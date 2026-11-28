'use strict';
// 用筷子夾火箭的規則和數字：火箭往下掉、點火減速、左右對準、按「夾！」（筷子夾火箭），
// 再算算看火箭用一次就丟和回收再飛，飛 10 次各要花多少（丟掉還是回收）。純函式，可以用 node 測，畫面在 chopsticks.js。
(function (root) {
  // ---------- 筷子夾火箭 ----------
  // 單位是「遊戲格」和秒，不是公尺：重力、推力都是遊戲的設定，只保留「重力往下、推力往上、燃料有限」。
  const G = 10;            // 重力：每秒往下多 10 格的速度
  const THRUST = 22;       // 引擎點火時往上推的力量（比重力大，所以能減速）
  const SIDE = 34;         // 側邊小噴嘴：左右推的力量
  const SIDE_DAMP = 1.6;   // 放開左右鍵之後，橫向速度慢慢變小
  const BELLY_TERM = -40;  // 星艦躺著往下掉（「腹部朝下」）時，空氣擋住它，最快只會到這個速度
  const FLIP_TIME = 0.8;   // 星艦點火後翻成直立要幾秒
  const CATCH_Y = 22, CATCH_V = 14, CATCH_X = 16;   // 綠框：離筷子多高以內、速度多慢以內、左右偏多少以內才夾得住
  const LEVELS = [
    { id: 'booster', kind: 'booster', y0: 360, vy0: -45, x0: 0, wind: 0, fuel: 9 },
    { id: 'wind', kind: 'booster', y0: 360, vy0: -45, x0: -52, wind: 7, fuel: 8 },
    { id: 'ship', kind: 'ship', y0: 360, vy0: -40, x0: 34, wind: -5, fuel: 7 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  function start(i) {
    const l = level(i);
    return { x: l.x0, y: l.y0, vx: 0, vy: l.vy0, fuel: l.fuel, up: l.kind === 'ship' ? 0 : 1, t: 0, burn: false };
  }
  /** 往前算 dt 秒。input：burn（按住點火）、side（-1 左、0、1 右）。回傳新的狀態，不改舊的。 */
  function step(s, input, dt, lv) {
    const n = { ...s, t: s.t + dt };
    const burn = !!input.burn && s.fuel > 0;
    n.burn = burn;
    if (burn) n.fuel = Math.max(0, s.fuel - dt);
    // 星艦：一點火就開始翻身；翻好之前推力只有一部分往上
    if (lv.kind === 'ship' && n.up < 1 && (burn || n.up > 0)) n.up = Math.min(1, n.up + dt / FLIP_TIME);
    // 躺著的時候像一塊大板子，空氣讓它慢慢接近 BELLY_TERM；站直以後只剩重力
    const ay = (1 - n.up) * (BELLY_TERM - s.vy) * 1.5 + n.up * -G + (burn ? THRUST * n.up : 0);
    n.vy = s.vy + ay * dt;
    const ax = (input.side || 0) * SIDE + lv.wind - s.vx * SIDE_DAMP;
    n.vx = s.vx + ax * dt;
    n.y = s.y + n.vy * dt;
    n.x = s.x + n.vx * dt;
    return n;
  }
  const inBox = (s) => Math.abs(s.y) <= CATCH_Y;
  /** 按「夾！」的那一刻：ok 夾住；air 還太高、夾到空氣（不算失敗）；flat 星艦還躺著；miss 沒對準；fast 太快撞壞（燃料用完造成的就是 fuel）。 */
  function tryCatch(s) {
    if (s.y > CATCH_Y) return 'air';
    if (s.up < 0.98) return 'flat';
    if (Math.abs(s.x) > CATCH_X) return 'miss';
    if (Math.abs(s.vy) > CATCH_V) return s.fuel <= 0 ? 'fuel' : 'fast';
    return 'ok';
  }
  /** 沒按夾的時候，有沒有已經失敗：掉過筷子（太快／沒對準／錯過時機／燃料用完）、或飛回天上。 */
  function checkEnd(s, lv) {
    if (s.y > lv.y0 + 70) return 'away';
    if (s.y >= -CATCH_Y) return null;
    if (s.up < 0.98) return 'flat';
    if (Math.abs(s.vy) > CATCH_V) return s.fuel <= 0 ? 'fuel' : 'fast';
    if (Math.abs(s.x) > CATCH_X) return 'miss';
    return 'late';
  }
  /** 一直按住點火，最後會停在多高（速度變成 0 的地方）。 */
  function stopHeight(s, lv) {
    let k = { ...s }, guard = 0;
    while (guard++ < 4000) { k = step(k, { burn: true }, 0.01, { ...lv, wind: 0 }); if (k.up >= 1 && k.vy >= 0) return k.y; if (k.fuel <= 0) return -Infinity; }
    return -Infinity;
  }
  /** 「最晚的點火高度」：從這裡開始一直點火，剛好在筷子上方停下來。畫面上的提示線就畫在這裡。 */
  function ignitionHeight(i) {
    const lv = level(i);
    let lo = 0, hi = lv.y0;
    for (let it = 0; it < 30; it++) {
      const h = (lo + hi) / 2;
      let s = start(i), guard = 0;
      while (s.y > h && guard++ < 4000) s = step(s, {}, 0.01, { ...lv, wind: 0 });
      if (stopHeight(s, lv) > 8) hi = h; else lo = h;
    }
    return Math.ceil(hi);
  }
  /** 隊長示範：速度保持在「離筷子越近、越慢」，左右往正中間推，進綠框就夾。 */
  function autopilot(s, lv) {
    const want = -Math.max(5, Math.sqrt(2 * (THRUST - G) * Math.max(0, s.y - 6)) * 0.82);
    const burn = s.up < 1 ? s.y < 150 || s.up > 0 : s.vy < want;
    const aim = -s.x * 0.9 - s.vx * 0.9 - lv.wind / SIDE * 2.2;
    const side = Math.abs(aim) < 1.2 ? 0 : Math.sign(aim);
    const ready = inBox(s) && s.up >= 0.98 && Math.abs(s.x) < CATCH_X * 0.7 && Math.abs(s.vy) < CATCH_V * 0.8;
    return { burn, side, catch: ready };
  }
  /** 從頭到尾跑一次：policy(s) 回傳 {burn, side, catch}。回傳結果（ok 或失敗原因）和最後的狀態。 */
  function simulate(i, policy, dt = 1 / 60) {
    const lv = level(i);
    let s = start(i);
    for (let k = 0; k < 60 * 60; k++) {
      const inp = policy(s, lv);
      if (inp.catch) { const r = tryCatch(s); if (r !== 'air') return { result: r, s }; }
      s = step(s, inp, dt, lv);
      const end = checkEnd(s, lv);
      if (end) return { result: end, s };
    }
    return { result: 'timeout', s };
  }

  // ---------- 丟掉還是回收 ----------
  // 價錢是遊戲幣（🪙），只是讓孩子比大小用的示意數字，不是真的價錢。
  const BUILD = 100;   // 做一枚新的火箭
  const FUEL = 2;      // 加滿燃料
  const CHECK = 3;     // 回收之後檢查、整理
  const FLIGHTS = 10;
  const throwawayCost = (n) => n * (BUILD + FUEL);                     // 每次都做新的
  const reuseCost = (n, lost = 0) => (n > 0 ? (1 + lost) * BUILD + n * (FUEL + CHECK) : 0);   // 只做一枚，之後加燃料、檢查；沒夾到幾次就多做幾枚
  const rocketsBuilt = (mode, n, lost = 0) => (mode === 'throw' ? n : n > 0 ? 1 + lost : 0);
  const times = (n) => Math.round(throwawayCost(n) / reuseCost(n));

  // ---------- 試飛紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'f9', date: '2015-12-21' },     // 獵鷹九號第一節第一次從太空邊緣回到地面降落
    { id: 'ift1', date: '2023-04-20' },   // 星艦第一次整組試飛，起飛不到四分鐘在空中炸掉
    { id: 'booster', date: '2024-10-13' },// 第五次試飛：發射塔第一次用筷子夾住超重型助推器
    { id: 'ship', date: '2026-11-14' },   // 第十五次試飛：第一次夾住繞地球 14 圈回來的星艦
  ];

  const api = { G, THRUST, SIDE, SIDE_DAMP, BELLY_TERM, FLIP_TIME, CATCH_Y, CATCH_V, CATCH_X, LEVELS, level, start, step, inBox, tryCatch, checkEnd, stopHeight, ignitionHeight, autopilot, simulate, BUILD, FUEL, CHECK, FLIGHTS, throwawayCost, reuseCost, rocketsBuilt, times, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ChopsticksModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
