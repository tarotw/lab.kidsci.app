'use strict';
// 推一推板塊，山就長出來——規則和數字（純函式，可以用 node 測；畫面在 plates.js）。
// 玩法一「板塊任務」：按住推板塊，在時間用完前完成任務；雨會把山沖矮、斷層會累積力量變成地震。
// 玩法二「地形圖鑑」：兩塊板塊 × 三種動法 → 六種地形。
(function (root) {
  // ---------- 地形圖鑑（玩法二） ----------
  const SPEED_CM = 5;      // 兩塊板塊相對移動的速度（公分／年），跟指甲長的速度差不多
  const MAX_MYR = 20;      // 最多看 2000 萬年
  const PAIRS = ['cc', 'oc', 'oo'];          // 兩塊大陸、海洋＋大陸、兩塊海洋
  const MOTIONS = ['push', 'pull', 'slide']; // 推擠、拉開、擦肩
  const TYPES = ['mountain', 'arc', 'island', 'ridge', 'rift', 'fault'];
  const TABLE = {
    push: { cc: 'mountain', oc: 'arc', oo: 'island' },
    pull: { cc: 'rift', oc: 'ridge', oo: 'ridge' },
    slide: { cc: 'fault', oc: 'fault', oo: 'fault' },
  };
  function landform(pair, motion) {
    if (!PAIRS.includes(pair) || !MOTIONS.includes(motion)) throw new RangeError('recipe');
    return TABLE[motion][pair];
  }
  /** 過了幾百萬年（progress 0 到 1）。 */
  function years(progress) { return Math.min(1, Math.max(0, progress)) * MAX_MYR; }
  /** 這段時間板塊相對移動了幾公里：1 公分／年 × 100 萬年 = 10 公里。 */
  function distanceKm(myr) { return SPEED_CM * 10 * myr; }
  function recipesFor(type) {
    const out = [];
    for (const motion of MOTIONS) for (const pair of PAIRS) if (TABLE[motion][pair] === type) out.push({ pair, motion });
    return out;
  }
  /** 擦肩而過時板塊會卡住再突然滑動：回傳這時候實際錯開了多少（0 到 1）和已經滑了幾次。 */
  function stickSlip(progress, slips = 6) {
    const q = Math.min(1, Math.max(0, progress)) * slips, k = Math.min(slips, Math.floor(q)), f = q - k;
    const jump = f < 0.7 ? 0 : ((f - 0.7) / 0.3) ** 2;
    return { offset: Math.min(1, (k + jump) / slips), count: k + (f >= 0.7 ? 1 : 0) };
  }

  // ---------- 板塊任務（玩法一） ----------
  // 時間單位是「遊戲秒」，畫面上換成百萬年；長高、沖矮、力量累積的速度都是遊戲的設定，
  // 只保留真的規則：一直推山才會長高、雨一直把山沖矮（山越高沖得越快）、板塊一動斷層就累積力量，
  // 力量一定會變成地震放出來（擋不住），能做的是警報一響就趴下、掩護、穩住。
  const WARN = 1.6;        // 地震警報響了以後，幾秒強烈搖晃才到（遊戲設定；真的警報大約有幾秒到十幾秒）
  const SHAKE = 1.3;       // 強烈搖晃幾秒
  const DUCK = 2.0;        // 按一次「趴下」，村民趴多久
  const DUCK_CD = 3.0;     // 按完要等多久才能再按（不然一直按就不用看警報了）
  const LEVELS = [
    // 1. 兩塊大陸推擠長出一座山。新的難度：雨會把山沖矮，要一直推。
    { id: 'peak', goal: 'height', pair: 'cc', motion: 'push', time: 30, myr: 10, target: 3000, uplift: 290, erode: 0.06, rate: 1 / 26 },
    // 2. 一串火山島。新的難度：自己選板塊，要兩塊海洋板塊。
    { id: 'isles', goal: 'isles', pair: null, need: { pair: 'oo' }, motion: 'push', time: 28, myr: 10, rate: 1 / 16 },
    // 3. 把大陸撕開變成新的海。新的難度：自己選動法，要拉開。
    { id: 'ocean', goal: 'ocean', pair: 'cc', motion: null, need: { motion: 'pull' }, time: 30, myr: 20, rate: 1 / 18 },
    // 4. 斷層小鎮。新的難度：地震！斷層卡住、力量越積越多，一滑就是地震；警報響了要趴下。
    { id: 'fault', goal: 'slips', pair: 'cc', motion: 'slide', time: 38, myr: 0, stressRate: 0.2, slips: 3, hearts: 3 },
    // 5. 真實事件：台灣長出來。雨、颱風、地震全部來。
    { id: 'taiwan', goal: 'height', pair: 'tw', motion: 'push', time: 42, myr: 6, target: 3952, uplift: 360, erode: 0.05, rate: 1 / 30,
      typhoon: { every: 10, first: 7, dur: 3.6, k: 2.2 }, stressRate: 0.15, hearts: 3 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  /** 開始一關。setup 是小朋友選的 {pair, motion}（這一關有固定的就用固定的）。 */
  function start(i, setup = {}) {
    const lv = level(i);
    return {
      t: 0, prog: 0, h: 0, stress: 0, phase: 'calm', phaseT: 0, duck: 0, duckCd: 0,
      hearts: lv.hearts || 0, hits: 0, slips: 0, push: false, typhoon: false, ev: [],
      pair: lv.pair || setup.pair || null, motion: lv.motion || setup.motion || null,
    };
  }
  const isTyphoon = (t, lv) => !!lv.typhoon && t >= lv.typhoon.first && ((t - lv.typhoon.first) % lv.typhoon.every) < lv.typhoon.dur;
  const islands = (prog) => (prog >= 1 ? 3 : prog >= 0.78 ? 2 : prog >= 0.55 ? 1 : 0);
  /** 往前算 dt 秒。input：push（按住推）、duck（這一刻按了「趴下」）。回傳新的狀態（ev 是這一步發生的事），不改舊的。 */
  function step(s, input, dt, lv) {
    const n = { ...s, t: s.t + dt, ev: [] };
    const push = !!input.push;
    n.push = push;
    n.typhoon = isTyphoon(n.t, lv);
    if (push && lv.rate) n.prog = Math.min(1, s.prog + lv.rate * dt);
    if (lv.goal === 'height') {
      const k = lv.erode * (n.typhoon ? lv.typhoon.k : 1);
      n.h = Math.max(0, s.h + ((push ? lv.uplift : 0) - k * s.h) * dt);
    }
    // 趴下
    n.duck = Math.max(0, s.duck - dt); n.duckCd = Math.max(0, s.duckCd - dt);
    if (input.duck && s.duckCd <= 0 && lv.stressRate) { n.duck = DUCK; n.duckCd = DUCK_CD; n.ev.push('duck'); }
    // 斷層的力量和地震
    if (lv.stressRate) {
      if (s.phase === 'calm') {
        if (push) n.stress = Math.min(1, s.stress + lv.stressRate * dt);
        if (n.stress >= 1) { n.phase = 'warn'; n.phaseT = WARN; n.ev.push('warn'); }
      } else if (s.phase === 'warn') {
        n.phaseT = s.phaseT - dt;
        if (n.phaseT <= 0) {
          n.phase = 'shake'; n.phaseT = SHAKE; n.stress = 0; n.ev.push('quake');
          if (n.duck > 0) { n.duck = Math.max(n.duck, SHAKE); n.ev.push('safe'); } else { n.hearts = s.hearts - 1; n.hits = s.hits + 1; n.ev.push('hit'); }
          if (lv.goal === 'slips') { n.slips = s.slips + 1; n.ev.push('slip'); }
        }
      } else if (s.phase === 'shake') {
        n.phaseT = s.phaseT - dt;
        if (n.phaseT <= 0) { n.phase = 'calm'; n.phaseT = 0; }
      }
    }
    return n;
  }
  /** 這一關的地形對不對：回傳現在做出來的是什麼（mountain／arc／island／ridge／rift／fault，台灣是 taiwan）。 */
  function made(s) { return s.pair === 'tw' ? 'taiwan' : landform(s.pair, s.motion); }
  /** 結束了沒：null（還在玩）、'win'，或失敗的原因。 */
  function checkEnd(s, lv) {
    if (lv.hearts && s.hearts <= 0) return 'village';
    if (lv.need && s.prog >= 0.45) {
      if (lv.need.pair && s.pair !== lv.need.pair) return `pair-${s.pair}`;
      if (lv.need.motion && s.motion !== lv.need.motion) return `motion-${s.motion}`;
    }
    if (lv.goal === 'height' && s.h >= lv.target) return 'win';
    if ((lv.goal === 'isles' || lv.goal === 'ocean') && s.prog >= 1) return 'win';
    if (lv.goal === 'slips' && s.slips >= lv.slips && s.phase === 'calm') return 'win';
    if (s.t >= lv.time) return lv.goal === 'height' ? 'short' : lv.goal === 'slips' ? 'stuck' : 'slow';
    return null;
  }
  /** 星星：過關 1 顆；時間還剩兩成以上再 1 顆；剩三成五以上、村子一間都沒倒再 1 顆。 */
  function stars(s, lv) {
    const left = Math.max(0, lv.time - s.t) / lv.time;
    return 1 + (left >= 0.2 ? 1 : 0) + (left >= 0.35 && s.hits === 0 ? 1 : 0);
  }
  /** 隊長示範：一直推，警報響了一下下就趴下。 */
  function autopilot(s) { return { push: true, duck: s.phase === 'warn' && s.phaseT < WARN - 0.35 && s.duck <= 0 }; }
  /** 這一關正確的選擇。 */
  const answer = (i) => ({ pair: level(i).pair || level(i).need.pair, motion: level(i).motion || level(i).need.motion });
  /** 從頭到尾跑一次：policy(s, lv) 回傳 {push, duck}。回傳結果和最後的狀態。 */
  function simulate(i, policy, setup = answer(i), dt = 1 / 60) {
    const lv = level(i);
    let s = start(i, setup);
    for (let k = 0; k < 60 * 120; k++) {
      s = step(s, policy(s, lv), dt, lv);
      const end = checkEnd(s, lv);
      if (end) return { result: end, s, stars: end === 'win' ? stars(s, lv) : 0 };
    }
    return { result: 'timeout', s, stars: 0 };
  }
  /** 一直推，山最高會長到多高（長高 = 沖矮的地方）。 */
  const ceiling = (lv, typhoon = false) => lv.uplift / (lv.erode * (typhoon ? lv.typhoon.k : 1));

  // ---------- 真實世界的紀錄卡（數字都查證過） ----------
  const RECORDS = [
    { id: 'wegener', num: '1912' },      // 韋格納在法蘭克福提出大陸漂移，當時很多人不相信
    { id: 'himalaya', num: '8,849 m' },  // 聖母峰；印度大約四、五千萬年前撞上亞洲
    { id: 'mariana', num: '≈ 11 km' },   // 馬里亞納海溝最深的地方大約 11 公里
    { id: 'redsea', num: '1 → 2' },      // 一塊大陸被拉成兩塊（非洲和阿拉伯），中間變成紅海
    { id: 'sanandreas', num: '1906' },   // 1906 年 4 月 18 日舊金山大地震，聖安地列斯斷層一下子錯開好幾公尺
    { id: 'taiwan', num: '3,952 m' },    // 玉山；菲律賓海板塊上的火山島弧撞上歐亞大陸邊緣
  ];

  const api = { SPEED_CM, MAX_MYR, PAIRS, MOTIONS, TYPES, landform, years, distanceKm, recipesFor, stickSlip,
    WARN, SHAKE, DUCK, DUCK_CD, LEVELS, level, start, step, made, checkEnd, stars, autopilot, answer, simulate, islands, isTyphoon, ceiling, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PlatesModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
