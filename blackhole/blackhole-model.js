'use strict';
// 黑洞逃脫的規則和數字：太空船從越來越「重又小」的天體逃出去（逃出重力井），
// 再當黑洞偵探，從星星的軌道和 X 射線找出看不見的黑洞（黑洞偵探）。純函式，可以用 node 測，畫面在 blackhole.js。
(function (root) {
  // ---------- 逃出重力井 ----------
  // 單位是「遊戲格」和秒，不是公尺：重力用 mu／r²（mu 越大越重），引擎是遊戲裡的魔法引擎。
  // 只保留真的規則：越靠近、天體越重越小，逃離速度越大；速度超過逃離速度（總能量 ≥ 0）就逃得掉；
  // 往前噴的時候，跑得越快，加的能量越多（所以在最靠近、跑最快的地方點火最划算：彈弓效應）。
  const LEVELS = [
    // 地球：從發射台往上飛。超過逃離速度線就能放開，太早放開會掉回來。
    { id: 'earth', kind: 'planet', mu: 245000, R: 70, start: { x: 0, y: -79, vx: 0, vy: 0 }, A: 90, fuel: 3.5, fireR: 0, autoR: 0, winR: 360, laps: 0, idle: 7, star: [0.5, 0.3] },
    // 白矮星：太空船在橢圓軌道上繞；燃料只夠在跑得快的地方用（在最遠、最慢的地方點火會不夠）。
    { id: 'wd', kind: 'wd', mu: 1332000, R: 24, start: { x: -220, y: 0, vx: 0, vy: -56.825 }, A: 45, fuel: 0.8, fireR: 150, autoR: 125, winR: 380, laps: 2, idle: 0, star: [0.15, 0.05] },
    // 中子星：太空船幾乎直直往它掉，不點火會撞上去；往前噴會讓路線往外彎，又能在最近的地方加速逃走。
    { id: 'ns', kind: 'ns', mu: 523000, R: 12, start: { x: 235.22, y: -47.68, vx: 3.079, vy: 15.19 }, A: 40, fuel: 0.75, fireR: 160, autoR: 130, winR: 380, laps: 2, idle: 0, star: [0.2, 0.08] },
    // 黑洞（像天鵝座 X-1 那樣的恆星黑洞）：麵條區比事件視界大很多，不點火會被拉成麵條；太早點火燃料又不夠。
    { id: 'bh', kind: 'bh', mu: 201000, R: 14, tidal: 36, start: { x: -267.49, y: -82.75, vx: 3.376, vy: -10.914 }, A: 25, fuel: 0.55, fireR: 120, autoR: 112, winR: 390, laps: 2, idle: 0, star: [0.12, 0.05] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const SHIP = 7;   // 太空船的半徑：碰到表面就算撞上
  const len = (x, y) => Math.hypot(x, y);
  const escSpeed = (r, lv) => Math.sqrt((2 * lv.mu) / Math.max(1e-6, r));
  const energy = (s, lv) => (s.vx * s.vx + s.vy * s.vy) / 2 - lv.mu / Math.max(1e-6, len(s.x, s.y));
  /** 速度 ÷ 逃離速度：1 以上就逃得掉（畫面上的綠色逃離線） */
  const escRatio = (s, lv) => len(s.vx, s.vy) / escSpeed(len(s.x, s.y), lv);
  const danger = (lv) => (lv.kind === 'bh' ? lv.tidal : lv.R + SHIP);
  function start(i) {
    const l = level(i);
    return { ...l.start, fuel: l.fuel, t: 0, burn: false, laps: 0, vr: 0, minR: Infinity, freeAt: -1, outT: -1, used: 0, outFuel: -1, doom: false };
  }
  /** 往前算 dt 秒。input.burn：按住點火（往前進的方向噴；停在地上時往上噴）。回傳新的狀態，不改舊的。 */
  function step(s, input, dt, lv) {
    const n = { ...s, t: s.t + dt };
    const burn = !!input.burn && s.fuel > 0;
    n.burn = burn;
    let r = len(s.x, s.y);
    const onPad = lv.kind === 'planet' && r <= lv.R + SHIP + 2 && len(s.vx, s.vy) < 1;
    let ax = (-lv.mu * s.x) / (r * r * r), ay = (-lv.mu * s.y) / (r * r * r);
    if (burn) {
      const v = len(s.vx, s.vy);
      const dx = v > 2 ? s.vx / v : s.x / r, dy = v > 2 ? s.vy / v : s.y / r;
      ax += lv.A * dx; ay += lv.A * dy;
      n.fuel = Math.max(0, s.fuel - dt); n.used = s.used + Math.min(dt, s.fuel);
      if (n.fuel <= 0) n.outFuel = n.t;
    }
    if (onPad && !burn) { n.vx = 0; n.vy = 0; n.x = s.x; n.y = s.y; return n; }   // 還停在發射台上
    n.vx = s.vx + ax * dt; n.vy = s.vy + ay * dt;
    n.x = s.x + n.vx * dt; n.y = s.y + n.vy * dt;
    r = len(n.x, n.y);
    const vr = (n.x * n.vx + n.y * n.vy) / r;
    if (s.vr < 0 && vr >= 0) n.laps = s.laps + 1;          // 剛經過最靠近的點
    if (s.vr > 0 && vr <= 0 && s.t > 0.2) n.outT = n.t;    // 剛經過最遠的點
    n.vr = vr; n.minR = Math.min(s.minR, r);
    if (n.freeAt < 0 && energy(n, lv) >= 0) n.freeAt = n.t;
    if (burn && n.fuel <= 0 && !lv.noPredict) n.doom = predict(n, lv, 14, 1 / 120).end === 'hit';   // 燃料剛用完：之後會不會撞上去
    return n;
  }
  /** 有沒有結束：free 逃出去了；fall 掉回地球；crash 撞上白矮星或中子星；noodle 被拉成麵條（黑洞）；
   *  trapped 燃料用完還被抓著；stuck 一直沒點火、繞了好幾圈；idle 一直沒出發。 */
  function checkEnd(s, lv) {
    const r = len(s.x, s.y), E = energy(s, lv);
    if (lv.kind === 'bh' && r < lv.tidal) return 'noodle';
    if (lv.kind !== 'bh' && r < lv.R + SHIP - 0.5) return lv.kind === 'planet' ? 'fall' : 'crash';
    if (r > lv.winR && E >= 0) return 'free';
    if (lv.idle && s.used === 0 && s.t > lv.idle) return 'idle';
    if (s.fuel <= 0 && E < 0 && lv.kind !== 'planet' && s.t - s.outFuel >= (s.doom ? 16 : 1.2)) return 'trapped';
    if (lv.laps && s.laps >= lv.laps && E < 0 && s.vr > 0) return s.used > 0 ? 'trapped' : 'stuck';
    return null;
  }
  /** 不再點火的話，接下來會怎麼飛（畫面上的虛線）：回傳點的陣列和結果（free／hit／orbit）。 */
  function predict(s, lv, secs = 6, dt = 1 / 60) {
    let k = { ...s, fuel: 0 }; const pts = []; const lp = { ...lv, noPredict: true };
    for (let i = 0; i < secs / dt; i++) {
      k = step(k, {}, dt, lp);
      if (i % 3 === 0) pts.push([k.x, k.y]);
      const r = len(k.x, k.y);
      if (r < danger(lv)) return { pts, end: 'hit' };
      if (r > lv.winR + 60) return { pts, end: 'free' };
    }
    return { pts, end: energy(k, lv) >= 0 ? 'free' : 'orbit' };
  }
  /** 星星：逃出去的時候剩多少燃料 */
  function stars(s, lv) { const left = s.fuel / lv.fuel; return left >= lv.star[0] ? 3 : left >= lv.star[1] ? 2 : 1; }
  /** 隊長示範（也是「照對的做法」的自動駕駛）：
   *  地球：一直噴到超過逃離速度一點點就放開；其他：衝進點火圈一點點（autoR）就按住，噴到逃得掉再放開。 */
  function autopilot(s, lv) {
    const E = energy(s, lv), r = len(s.x, s.y);
    if (lv.kind === 'planet') return { burn: escRatio(s, lv) < 1.03 };
    return { burn: E < lv.mu * 0.0004 && (s.burn || (r < lv.autoR && s.vr < 0)) };
  }
  /** 從頭到尾跑一次：policy(s, lv, t) 回傳 {burn}。回傳結果和最後的狀態。 */
  function simulate(i, policy, dt = 1 / 240, maxT = 90) {
    const lv = level(i);
    let s = start(i);
    for (let k = 0; k < maxT / dt; k++) {
      s = step(s, policy(s, lv, s.t), dt, lv);
      const end = checkEnd(s, lv);
      if (end) return { result: end, s, stars: end === 'free' ? stars(s, lv) : 0 };
    }
    return { result: 'timeout', s, stars: 0 };
  }

  // ---------- 黑洞偵探 ----------
  // 克卜勒：星星沿著橢圓繞，看不見的黑洞在「焦點」上；離黑洞越近跑越快。
  /** 解克卜勒方程式：橢圓軌道（半長軸 a、離心率 e、週期 P、近點方向 w、經過近點的時間 tp）在時間 t 的位置（焦點在 0,0）。 */
  function kepler(o, t) {
    const M = (2 * Math.PI * (((t - o.tp) / o.P) % 1 + 1)) % (2 * Math.PI);
    let E = o.e < 0.8 ? M : Math.PI;
    for (let k = 0; k < 30; k++) E -= (E - o.e * Math.sin(E) - M) / (1 - o.e * Math.cos(E));
    const px = o.a * (Math.cos(E) - o.e), py = o.a * Math.sqrt(1 - o.e * o.e) * Math.sin(E);
    const c = Math.cos(o.w), sn = Math.sin(o.w);
    return [px * c - py * sn, px * sn + py * c];
  }
  /** 同樣的距離，繞得越快，中間的東西越重：質量和（速度的平方 × 距離）成正比。 */
  const massFromOrbit = (v, r) => v * v * r;
  // 三個案件
  const CASES = [
    { id: 'xray', spots: [[-150, -70], [130, 80], [60, -110]], tol: 26 },          // X 射線雙星：用 X 光鏡找
    { id: 'weigh', systems: [{ id: 'A', x: -210, y: 10, r: 62, v: 1.1, sun: 8 }, { id: 'B', x: 0, y: 10, r: 62, v: 2.2, sun: 30 }, { id: 'C', x: 210, y: 10, r: 62, v: 1.55, sun: 15 }], tol: 92 },
    { id: 'sgra', orbits: [
      { id: 'S2', a: 110, e: 0.88, P: 16, w: 2.2, tp: 2018.4 },
      { id: 'S1', a: 150, e: 0.5, P: 26, w: -0.6, tp: 2001 },
      { id: 'S3', a: 85, e: 0.4, P: 9, w: 4.1, tp: 1996 },
      { id: 'S4', a: 130, e: 0.7, P: 20, w: 0.9, tp: 2010 },
    ], at: [40, 10], tol: 24, year0: 1992 },
  ];
  const caseOf = (id) => CASES.find((c) => c.id === id);
  /** 黑洞偵探：在 (x,y) 找。回傳 {hit, d}：d 是離正確答案多遠（給「越來越近」的提示）。 */
  function probe(id, x, y, extra = {}) {
    const c = caseOf(id);
    if (id === 'xray') { const [bx, by] = c.spots[extra.spot || 0]; const d = len(x - bx, y - by); return { hit: d <= c.tol, d }; }
    if (id === 'sgra') { const d = len(x - c.at[0], y - c.at[1]); return { hit: d <= c.tol, d }; }
    if (id === 'weigh') {
      let best = null;
      for (const sys of c.systems) { const d = len(x - sys.x, y - sys.y); if (d <= c.tol && (!best || d < best.d)) best = { sys, d }; }
      const heavy = c.systems.reduce((m, q) => (massFromOrbit(q.v, q.r) > massFromOrbit(m.v, m.r) ? q : m));
      return { hit: !!best && best.sys.id === heavy.id, d: best ? best.d : Infinity, pick: best ? best.sys.id : null, heavy: heavy.id };
    }
    return { hit: false, d: Infinity };
  }
  const caseStars = (wrong) => (wrong <= 0 ? 3 : wrong === 1 ? 2 : 1);
  // 人馬座 A* 的質量：選項（太陽的幾倍）；諾貝爾獎新聞稿：大約 400 萬個太陽
  const SGRA_MASS = [4, 4000, 4000000];
  const SGRA_OK = 2;

  // ---------- 紀錄卡 ----------
  const RECORDS = ['earth', 'wd', 'ns', 'bh', 'noodle', 'cygx1', 'weigh', 'sgra'];

  const api = { LEVELS, level, SHIP, escSpeed, energy, escRatio, danger, start, step, checkEnd, predict, stars, autopilot, simulate, kepler, massFromOrbit, CASES, caseOf, probe, caseStars, SGRA_MASS, SGRA_OK, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BlackholeModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
