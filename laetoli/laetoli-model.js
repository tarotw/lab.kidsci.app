'use strict';
// 站起來走過火山灰的規則和數字：左右腳輪流踩、抓節奏（走路是「控制好的跌倒」），
// 四腳走比較穩，但手要撐地（東西會掉）、眼睛低（看不到草裡的獅子）、比較費力、曬到比較多太陽；
// 最後一關是 366 萬年前的雷托利火山灰（站起來走）。再到腳印偵探：認腳印、量腳印估身高、人類灌木叢（腳印偵探）。
// 純函式，可以用 node 測，畫面在 laetoli.js。
(function (root) {
  // ---------- 站起來走 ----------
  // 單位是公尺和秒，但數字都是遊戲的設定，不是真的測量值。
  const STRIDE_T = 0.9;            // 踩下一步之後，身體往前倒：0.9 秒倒到底（lean 0→1）
  const EARLY = 0.3, LATE = 0.8;   // lean 小於 0.3 就換腳＝太早（小碎步）；大於 0.8＝太晚（踉蹌）
  const PERFECT = [0.46, 0.7];     // 完美的時機
  const STEP = { first: 0.45, early: 0.3, good: 0.8, perfect: 0.9, late: 0.8 };   // 每一步走多遠（公尺）
  const WOB = { early: 22, late: 28, trip: 55, plant: 30, good: -6, perfect: -15 }; // 搖晃（平衡）會加多少
  const WOB_DECAY_STAND = 25, WOB_DECAY_WALK = 12;  // 搖晃每秒自己變小
  const FALL_T = 1.4;              // 跌倒後要 1.4 秒才爬得起來
  const MAX_FALLS = 3;             // 跌倒 3 次就今天先回家
  const QUAD_V = 1.0;              // 四腳走（像黑猩猩用指節走路）：很穩、不會跌倒，每秒 1 公尺
  const COST = { biped: 0.6, quad: 2.4 };   // 體力：每走 1 公尺用掉多少（四腳＝兩腳的 4 倍，參考 Sockol 等人 2007）
  const FALL_COST = 5;             // 跌倒一次用掉的體力
  const HEAT = { biped: 2.8, quad: 4.48, shade: -18 };   // 熱：在太陽下每秒多多少（四腳曬到的多 60%），在樹蔭下停下來休息每秒少 18（走過去不會變熱，也不會變涼）
  const SHADE_REST = 4;            // 在樹蔭下每秒回來的體力
  const PICK_R = 0.6;              // 經過果子多近可以撿起來
  const LOOK = { warn: 0.9, look: 2.0 };  // 獅子：豎耳朵（警告）0.9 秒、轉頭看 2 秒
  const LION_IDLE = [3.4, 4.4, 3.0, 4.8, 3.6, 4.0, 3.2];   // 每一次轉頭前，低頭休息幾秒（照順序輪流，每次都一樣）
  const KID_V = 1.2;               // 最後一關：小的那一個最快每秒走 1.2 公尺（腿比較短）
  const KID_WAIT = 2.5, KID_LOST = 5;   // 差 2.5 公尺就喊「等等我」；差 5 公尺就走散了
  const KID_ZONE = [0.65, 0.8];    // 配合小的步伐：在這個時機換腳，速度剛好

  const LEVELS = [
    { id: 'walk', len: 20 },
    { id: 'carry', len: 40, quad: true, fruit: [8, 18, 28], need: 2 },
    { id: 'lion', len: 45, quad: true, lion: 31, grass: true },
    { id: 'sun', len: 70, quad: true, stamina: true, heat: true, shade: [[23, 27], [47, 51]] },
    { id: 'laetoli', len: 27, quad: true, kid: true, limit: 34 },
  ];
  const PAR = [16, 31, 64, 62, 27];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  /** 獅子現在在做什麼：'idle' 低頭、'warn' 豎耳朵、'look' 轉頭看。t 是這一關的秒數。 */
  function lionPhase(t) {
    let at = 0;
    for (let k = 0; k < 400; k++) {
      const idle = LION_IDLE[k % LION_IDLE.length];
      if (t < at + idle) return 'idle';
      if (t < at + idle + LOOK.warn) return 'warn';
      if (t < at + idle + LOOK.warn + LOOK.look) return 'look';
      at += idle + LOOK.warn + LOOK.look;
    }
    return 'idle';
  }
  const inShade = (i, x) => (level(i).shade || []).some(([a, b]) => x >= a && x <= b);

  function start(i) {
    const l = level(i);
    return {
      x: 0, t: 0, phase: 'stand', lean: 0, foot: null, wobble: 0, falls: 0, fallT: 0, quad: false,
      stamina: 100, heat: 0, carry: 0, fruit: (l.fruit || []).map(() => true), dropped: 0,
      kidX: l.kid ? -0.6 : null, kidMax: 0, waitT: 0,
      steps: 0, perfect: 0, last: null, lastT: -1, prints: [], minStam: 100, maxHeat: 0, res: null,
    };
  }
  function addPrint(n, foot, q) { if (n.prints.length < 400) n.prints.push({ x: n.x, foot, q }); }
  function fall(n, i) {
    n.falls += 1; n.fallT = FALL_T; n.wobble = 0; n.phase = 'stand'; n.lean = 0; n.last = 'fall'; n.lastT = n.t;
    if (n.carry > 0) { n.carry -= 1; n.dropped += 1; }
    if (level(i).stamina) n.stamina = Math.max(0, n.stamina - FALL_COST);
    addPrint(n, 'fall', 'fall');
  }
  /** 換腳：回傳這一步的評價 'first'、'early'、'good'、'perfect'、'late'、'trip'（同一隻腳踩兩次）。 */
  function judge(s, foot) {
    if (s.phase === 'stand') return 'first';
    if (foot === s.foot) return 'trip';
    if (s.lean < EARLY) return 'early';
    if (s.lean > LATE) return 'late';
    return s.lean >= PERFECT[0] && s.lean <= PERFECT[1] ? 'perfect' : 'good';
  }
  /** 往前算 dt 秒。input：foot（這一刻踩下的腳 'L'／'R'，沒有就 null）、quad（按住四腳走）。 */
  function step(s, input, dt, i) {
    if (s.res) return s;
    const l = level(i), n = { ...s, t: s.t + dt, fruit: s.fruit.slice(), prints: s.prints };
    const lionLook = l.lion && lionPhase(n.t) === 'look';
    const x0 = s.x;
    let moved = false;
    if (n.fallT > 0) {
      n.fallT = Math.max(0, n.fallT - dt);
    } else {
      // 四腳走：放下兩隻手撐地，東西都會掉
      const wantQuad = !!input.quad && !!l.quad;
      if (wantQuad && !n.quad) { n.quad = true; n.phase = 'stand'; n.lean = 0; if (n.carry > 0) { n.dropped += n.carry; n.carry = 0; } }
      if (!wantQuad && n.quad) { n.quad = false; n.phase = 'stand'; n.lean = 0; n.foot = null; }
      if (n.quad) {
        n.x += QUAD_V * dt; moved = true;
        if (Math.floor(n.x / 0.7) !== Math.floor(x0 / 0.7)) addPrint(n, 'hand', 'quad');
      } else {
        if (n.phase === 'stride') {
          n.lean += dt / STRIDE_T;
          if (n.lean >= 1) { n.phase = 'stand'; n.lean = 0; n.wobble += WOB.plant; n.last = 'plant'; n.lastT = n.t; }
        }
        if (input.foot) {
          const j = judge(n, input.foot);
          n.last = j; n.lastT = n.t;
          if (j === 'trip') n.wobble += WOB.trip;
          else {
            n.x += STEP[j]; n.steps += 1; moved = true;
            if (j === 'perfect') n.perfect += 1;
            n.wobble = Math.max(0, n.wobble + (WOB[j] || 0));
            n.phase = 'stride'; n.lean = 0; n.foot = input.foot;
            addPrint(n, input.foot, j);
          }
          if (lionLook) moved = true;
        }
        n.wobble = Math.max(0, n.wobble - (n.phase === 'stand' ? WOB_DECAY_STAND : WOB_DECAY_WALK) * dt);
        if (n.wobble >= 100) { fall(n, i); moved = true; }
      }
    }
    // 撿果子（兩隻手空著才撿得起來）
    if (l.fruit && !n.quad && n.fallT <= 0) l.fruit.forEach((fx, k) => { if (n.fruit[k] && n.x >= fx - PICK_R) { n.fruit[k] = false; n.carry += 1; } });
    if (l.fruit && n.quad) l.fruit.forEach((fx, k) => { if (n.fruit[k] && n.x >= fx + PICK_R) n.fruit[k] = false; });   // 四腳走經過果子：手在撐地，撿不起來
    // 體力
    const dx = n.x - x0;
    const shade = inShade(i, n.x), resting = !n.quad && n.phase === 'stand';   // 站著不走＝休息
    if (l.stamina) {
      n.stamina = Math.max(0, n.stamina - dx * (n.quad ? COST.quad : COST.biped) + (shade && resting ? SHADE_REST * dt : 0));
      n.stamina = Math.min(100, n.stamina);
      n.minStam = Math.min(n.minStam, n.stamina);
    }
    // 太陽
    if (l.heat) {
      n.heat = Math.min(100, Math.max(0, n.heat + (shade ? (resting ? HEAT.shade : 0) : n.quad ? HEAT.quad : HEAT.biped) * dt));
      n.maxHeat = Math.max(n.maxHeat, n.heat);
    }
    // 小的那一個：跟在旁邊，最快每秒 1.2 公尺
    if (l.kid) {
      const target = n.x - 0.3;
      if (s.kidX < target) n.kidX = Math.min(target, s.kidX + KID_V * dt);
      const gap = n.x - n.kidX;
      n.kidMax = Math.max(n.kidMax, gap);
      if (gap > KID_WAIT) n.waitT += dt;
    }
    // 結果
    if (lionLook && moved) n.res = 'lion';
    else if (n.falls >= MAX_FALLS) n.res = 'fall';
    else if (l.kid && n.x - n.kidX >= KID_LOST) n.res = 'apart';
    else if (l.stamina && n.stamina <= 0) n.res = 'tired';
    else if (l.heat && n.heat >= 100) n.res = 'heat';
    else if (n.x >= l.len) {
      n.x = l.len;
      if (l.kid && n.x - n.kidX > 1.2) { /* 等小的走到 */ } else n.res = l.fruit && n.carry < l.need ? 'hungry' : 'win';
    }
    if (!n.res && l.limit && n.t >= l.limit) n.res = 'ash';
    return n;
  }
  /** 星星：走到 1 顆；在標準時間內 1 顆；一次都沒跌倒 1 顆（第 2 關還要三個果子都帶到）。 */
  function stars(s, i) {
    if (s.res !== 'win') return 0;
    const l = level(i);
    return 1 + (s.t <= PAR[i] ? 1 : 0) + (s.falls === 0 && (!l.fruit || s.carry >= l.fruit.length) ? 1 : 0);
  }
  /** 隊長示範（照對的做法）：抓好節奏、不用四腳走、獅子轉頭就停、太熱就到樹蔭休息、配合小的步伐。 */
  function autopilot(s, i) {
    const l = level(i), out = { foot: null, quad: false };
    if (s.res || s.fallT > 0) return out;
    if (l.lion) {
      const ph = lionPhase(s.t), soon = lionPhase(s.t + 0.25);
      if (ph !== 'idle' || soon !== 'idle') return out;
    }
    if (l.heat && inShade(i, s.x) && s.heat > 3) return out;   // 在樹蔭下涼一下再走
    if (l.kid && s.x - s.kidX > 1.6) return out;
    const target = l.kid ? 0.72 : 0.58;
    const next = s.foot === 'L' ? 'R' : 'L';
    if (s.phase === 'stand') { if (s.wobble < 30) out.foot = next; return out; }
    if (s.lean >= target) out.foot = next;
    return out;
  }
  /** 從頭到尾跑一次：policy(s, i, k) 回傳 {foot, quad}。 */
  function simulate(i, policy, dt = 1 / 60, limit = 240) {
    let s = start(i), k = 0;
    while (!s.res && s.t < limit) s = step(s, policy(s, i, k++), dt, i);
    return s.res ? s : { ...s, res: 'timeout' };
  }

  // ---------- 腳印偵探 ----------
  // 腳印上的地方（以腳印長度為 1 的座標：x 往右是腳的外側，y 從腳跟 0 到腳趾 1）。
  const SPOTS = {
    heel: { x: 0.5, y: 0.12, r: 0.16 },   // 腳跟：最深（腳跟先著地）
    arch: { x: 0.24, y: 0.45, r: 0.14 },  // 足弓：內側中間比較淺
    toe: { x: 0.28, y: 0.92, r: 0.12 },   // 大腳趾
  };
  const hitSpot = (id, x, y) => { const p = SPOTS[id]; return Math.hypot(x - p.x, (y - p.y) * 0.6) <= p.r; };
  // 量腳印：腳長大約是身高的 15%（現代人的經驗法則），所以身高 ≈ 腳長 ÷ 0.15
  const FOOT_RATIO = 0.15;
  const MEASURE = [
    { id: 'G1', cm: 18.0 },   // 雷托利 G 地點：小的那一個（Masao 等人 2016 的表）
    { id: 'G2', cm: 22.5 },   // 雷托利 G 地點：大的那一個
  ];
  const heightFromFoot = (cm) => Math.round(cm / FOOT_RATIO);
  // 人類灌木叢：每一種人族大約活在什麼時候（百萬年前，Ma）。年代取整數，不同資料會差一點。
  const BUSH = [
    { id: 'afarensis', from: 3.85, to: 2.95 },
    { id: 'siteA', from: 3.7, to: 3.62 },     // 雷托利 A 地點的腳印主人（還不知道是哪一種）
    { id: 'kenyan', from: 3.5, to: 3.2 },
    { id: 'deyiremeda', from: 3.5, to: 3.3 },
    { id: 'boisei', from: 2.3, to: 1.2 },
    { id: 'habilis', from: 2.4, to: 1.4 },
    { id: 'erectus', from: 1.89, to: 0.11 },
    { id: 'neander', from: 0.4, to: 0.04 },
    { id: 'naledi', from: 0.335, to: 0.236 },
    { id: 'flores', from: 0.1, to: 0.05 },
    { id: 'sapiens', from: 0.3, to: 0 },
  ];
  const T_MAX = 4;
  const alive = (t) => BUSH.filter((b) => t <= b.from + 1e-9 && t >= b.to - 1e-9).map((b) => b.id);
  /** 時間軸：越靠近現在拉得越開（平方根），最近幾十萬年的人才不會擠在一起。pos 0（400 萬年前）到 1（現在）。 */
  const tToPos = (t) => 1 - Math.sqrt(Math.max(0, Math.min(T_MAX, t)) / T_MAX);
  const posToT = (p) => T_MAX * Math.pow(1 - Math.max(0, Math.min(1, p)), 2);
  // 三個「腳印時刻」：同一個時間，有好幾種人
  const MOMENTS = [
    { id: 'laetoli', t: 3.66 },   // 雷托利：G 地點和 A 地點的腳印，至少兩種人族
    { id: 'koobi', t: 1.5 },      // 肯亞庫比福拉湖邊：直立人和鮑氏傍人的腳印，幾小時內踩出來
    { id: 'late', t: 0.06 },      // 大約 6 萬年前：智人、尼安德塔人、弗洛勒斯人
  ];
  const nearMoment = (t, tol = 0.035) => MOMENTS.find((m) => Math.abs(tToPos(t) - tToPos(m.t)) <= tol) || null;

  // ---------- 紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'baby', date: '' },          // 小寶寶大約 1 歲學走路，一開始也一直跌倒（第一次跌倒拿到）
    { id: 'lucy', date: '1974' },      // 露西：1974 年在衣索比亞找到的阿法南方古猿，大約 320 萬年前
    { id: 'siteS', date: '2015' },     // 雷托利 S 地點：2015 年發現的新腳印，有一個大約 165 公分
    { id: 'siteA', date: '1978/2021' },// 雷托利 A 地點：1978 年找到，一度被當成熊；2021 年研究說是另一種人族
    { id: 'siteG', date: '1978' },     // 雷托利 G 地點：1978 年找到，約 70 個腳印、將近 27 公尺，約 366 萬年前
  ];

  const api = { STRIDE_T, EARLY, LATE, PERFECT, STEP, WOB, WOB_DECAY_STAND, WOB_DECAY_WALK, FALL_T, MAX_FALLS, QUAD_V, COST, FALL_COST, HEAT, SHADE_REST, PICK_R, LOOK, LION_IDLE, KID_V, KID_WAIT, KID_LOST, KID_ZONE,
    LEVELS, PAR, level, lionPhase, inShade, start, judge, step, stars, autopilot, simulate,
    SPOTS, hitSpot, FOOT_RATIO, MEASURE, heightFromFoot, BUSH, T_MAX, alive, tToPos, posToT, MOMENTS, nearMoment, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LaetoliModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
