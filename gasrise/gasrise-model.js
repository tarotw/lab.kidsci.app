'use strict';
// 火山為什麼會爆炸？的規則和數字（純函式／純資料，可以用 node 測；畫面在 gasrise.js）。
// 玩法一「泡泡快逃！」：岩漿往火山口爬，裡面一直冒出氣體泡泡；把泡泡吸在一起變大泡泡，大泡泡跑得快，
// 趕在岩漿到火山口之前逃出去。困住的氣體超過「爆表線」就大爆炸。
// 玩法二「噴發實驗」：氣體多寡 × 岩漿黏度 → 五種噴發。
(function (root) {
  const ATM = 0.101325;      // 地面的空氣壓力（MPa）
  const DENSITY = 2500;      // 岩漿和石頭的密度（kg/m³）
  const GRAVITY = 9.81;      // m/s²
  const MAX_DEPTH = 4;       // 岩漿庫的深度（公里，從火山口往下算）

  const clampDepth = (km) => Math.min(MAX_DEPTH, Math.max(0, km));
  /** 這個深度的壓力（MPa）：上面空氣加上整根石頭和岩漿柱的重量。 */
  function pressure(km) { return ATM + DENSITY * GRAVITY * clampDepth(km) * 1000 / 1e6; }
  /** 壓力是地面的幾倍。 */
  function pressureTimes(km) { return pressure(km) / ATM; }
  /** 同一顆泡泡（氣體一樣多、溫度一樣）從 from 升到 km，體積變成幾倍：波以耳定律 V ∝ 1/P。 */
  function growth(km, from = MAX_DEPTH) { return pressure(from) / pressure(km); }

  // =====================================================================
  // 玩法一：泡泡快逃！（單位是「遊戲公里」和秒；畫面沒有照真實比例）
  // =====================================================================
  const HALF = 0.62;        // 火山管道（岩漿的高速公路）一半的寬度
  const R0 = 0.075;         // 一顆小泡泡（1 份氣體）在 4 公里深的半徑
  const K_RISE = 100;       // 泡泡往上浮的速度 = K_RISE × 半徑² ÷ 黏度（斯托克斯定律的形狀：大泡泡、稀岩漿，跑得快）
  const MAX_RISE = 1.4;     // 再大也只能這麼快（公里／秒）
  const F_PULL = 0.12;     // 手指拉泡泡的速度 = F_PULL ÷（黏度 × 半徑）：越黏、越大，越拉不動
  const GATHER = 0.6;       // 手指吸得到多遠的泡泡
  const D0 = 3.6;           // 岩漿頂端出發的深度（剛離開岩漿庫）
  const FLOOR = 0.3;        // 到火山口時爆表線剩下一開始的多少（真的會更低，遊戲留一點空間）
  const NUC = 0.9;          // 泡泡在岩漿頂端下面多深以內冒出來
  const BIG = 12;           // 一次逃出 12 份以上的氣體＝斯通波利式的「砰！」大泡泡
  const LEVELS = [
    { id: 'kilauea', visc: 1, rate: 4.2, T: 30, N0: 30, shape: 'shield', evac: 0 },
    { id: 'sticky', visc: 8, rate: 4.2, T: 34, N0: 30, shape: 'strato', evac: 0 },
    { id: 'thick', visc: 16, rate: 3.3, T: 36, N0: 38, shape: 'strato', evac: 0 },
    { id: 'pinatubo', visc: 16, rate: 5.5, T: 46, N0: 46, shape: 'strato', evac: 26 },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  /** 可以重來的亂數（同一個種子，每次都一樣），讓 node 測試和示範每次一樣。 */
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  /** n 份氣體的泡泡在 km 深的半徑：體積 ∝ n × 壓力變小的倍數，半徑是體積開立方。 */
  function radius(n, km) { return R0 * Math.cbrt(n * growth(km)); }
  /** 管子裡畫得下、跑起來用的半徑（最大差不多跟管子一樣寬，變成「氣柱」）。 */
  const capR = (r) => Math.min(r, HALF * 0.96);
  /** 往上浮的速度（公里／秒）。 */
  function riseSpeed(r, visc) { return Math.min(MAX_RISE, K_RISE * capR(r) * capR(r) / visc); }
  /** 手指拉泡泡的速度。 */
  function pullSpeed(r, visc) { return Math.min(2.4, F_PULL / (Math.sqrt(visc) * capR(r))); }
  /** 爆表線：岩漿頂端在 df 深的時候，岩漿裡最多藏得住幾份氣體。越靠近地面，泡泡越大，藏得越少（和壓力成正比）。 */
  function lineAt(lv, df) { return lv.N0 * (FLOOR + (1 - FLOOR) * (pressure(df) - ATM) / (pressure(D0) - ATM)); }

  function start(i, seed = 1) {
    const lv = level(i);
    return { lv: i, t: 0, df: D0, bubs: [], id: 1, acc: 0, rand: rng(seed * 7919 + i * 31 + 1), escaped: 0, best: 0, trapped: 0, line: lineAt(lv, D0), evac: 0, events: [], ap: { phase: 'lift', t: 0, x: 0, s: 0.3, s0: 0.3 } };
  }
  /** 冒出一顆新泡泡：在岩漿頂端下面 0.05～1.4 公里之間（壓力變小，溶在岩漿裡的氣體跑出來）。 */
  function nucleate(s) {
    const col = Math.min(NUC, MAX_DEPTH - s.df);
    if (col < 0.08) return;
    s.bubs.push({ id: s.id++, n: 1, x: (s.rand() * 2 - 1) * (HALF - R0 * 1.4), s: 0.05 + s.rand() * (col - 0.05), w: s.rand() * 6.28 });
  }
  /**
   * 往前算 dt 秒（會直接改 s）。input：{ hold, x, d }＝手指按著的位置（x 公里，d 是深度公里）。
   * 回傳結果：null 還在玩；'gentle' 溫和噴發過關；'evac' 村民疏散完成（最後一關）；'deep' 在地底就爆表；'top' 最後一段爆表；'early' 疏散完成前爆表（最後一關）。
   */
  function step(s, input, dt, lvIn) {
    const lv = lvIn || level(s.lv);
    s.t += dt; s.events.length = 0;
    s.df = Math.max(0, D0 * (1 - s.t / lv.T));
    // 越往上壓力越小，冒出來的泡泡越多
    s.acc += lv.rate * (1 + 0.5 * (1 - s.df / D0)) * dt;
    while (s.acc >= 1) { s.acc -= 1; nucleate(s); }
    const hold = !!(input && input.hold), fx = hold ? input.x : 0, fs = hold ? input.d - s.df : 0;
    for (const b of s.bubs) {
      const r = radius(b.n, s.df + Math.max(0, b.s));
      b.s -= riseSpeed(r, lv.visc) * dt;
      b.x += Math.sin(s.t * 1.7 + b.w) * 0.03 * dt;
      if (hold) {
        const dx = fx - b.x, ds = fs - b.s, dist = Math.hypot(dx, ds);
        if (dist < GATHER + capR(r) && dist > 1e-6) { const k = Math.min(dist, pullSpeed(r, lv.visc) * dt) / dist; b.x += dx * k; b.s += ds * k; }
      }
      const lim = Math.max(0, HALF - capR(r));
      b.x = Math.max(-lim, Math.min(lim, b.x));
      b.s = Math.min(b.s, MAX_DEPTH - s.df);
    }
    // 碰在一起的泡泡合成一顆（氣體份數相加）
    for (let i = 0; i < s.bubs.length; i++) {
      const a = s.bubs[i]; if (!a.n) continue;
      for (let j = i + 1; j < s.bubs.length; j++) {
        const b = s.bubs[j]; if (!b.n) continue;
        const ra = capR(radius(a.n, s.df + Math.max(0, a.s))), rb = capR(radius(b.n, s.df + Math.max(0, b.s)));
        if (Math.hypot(a.x - b.x, a.s - b.s) < (ra + rb) * 0.8) {
          const n = a.n + b.n; a.x = (a.x * a.n + b.x * b.n) / n; a.s = (a.s * a.n + b.s * b.n) / n; a.n = n; b.n = 0;
          s.events.push({ type: 'merge', x: a.x, s: a.s, n });
        }
      }
    }
    // 跑到岩漿頂端的泡泡就逃出去了
    s.bubs = s.bubs.filter((b) => {
      if (!b.n) return false;
      if (b.s > 0) return true;
      s.escaped += b.n; s.best = Math.max(s.best, b.n);
      s.events.push({ type: 'pop', x: b.x, n: b.n });
      return false;
    });
    s.trapped = s.bubs.reduce((sum, b) => sum + b.n, 0);
    s.line = lineAt(lv, s.df);
    if (lv.evac) s.evac = Math.min(1, s.t / lv.evac);
    if (s.trapped >= s.line) return lv.evac ? 'early' : s.df > 1 ? 'deep' : 'top';
    if (lv.evac && s.evac >= 1) return 'evac';
    if (s.df <= 0) return 'gentle';
    return null;
  }
  /** 星星：到終點時困住的氣體離爆表線還有多遠。 */
  function stars(s) { const k = s.trapped / s.line; return k < 0.45 ? 3 : k < 0.75 ? 2 : 1; }
  /** 隊長示範：在泡泡最多的地方按住，把泡泡吸成一顆大泡泡，再往上拉到岩漿頂端外面，大泡泡就衝出去；再換下一群。 */
  function autopilot(s, lv, dt = 1 / 60) {
    const ap = s.ap, G = 0.6, L = 0.6;
    ap.t -= dt;
    if (ap.t <= 0) {
      if (ap.phase === 'gather') { ap.phase = 'lift'; ap.t = L; ap.s0 = ap.s; }
      else {
        ap.phase = 'gather'; ap.t = G;
        let best = null, bestN = -Infinity;
        for (const c of s.bubs) {
          let n = 0; for (const b of s.bubs) if (Math.hypot(b.x - c.x, b.s - c.s) < GATHER) n += b.n;
          n -= c.s * 8;   // 靠近岩漿頂端的優先
          if (n > bestN) { bestN = n; best = c; }
        }
        ap.x = best ? best.x : 0; ap.s = best ? best.s : 0.3;
      }
    }
    if (ap.phase === 'lift') { const k = 1 - Math.max(0, ap.t) / L; return { hold: true, x: ap.x, d: s.df + ap.s0 * (1 - k) - 0.1 * k }; }
    return { hold: true, x: ap.x, d: s.df + ap.s };
  }
  /** 從頭跑到尾：policy(s, lv) 回傳 input。 */
  function simulate(i, policy, seed = 1, dt = 1 / 60) {
    const lv = level(i), s = start(i, seed);
    for (let k = 0; k < 60 * 120; k++) { const r = step(s, policy ? policy(s, lv, dt) : null, dt, lv); if (r) return { result: r, s }; }
    return { result: 'timeout', s };
  }

  // 紀錄卡（日期和數字都查證過，見 config.js 的 sources）
  const RECORDS = [
    { id: 'kilauea', date: '' },        // 夏威夷基拉韋厄：稀岩漿，安靜流出，堆成盾狀火山
    { id: 'stromboli', date: '' },      // 斯通波利：泡泡合成大氣泡，到頂端「砰」
    { id: 'helens1980', date: '1980-05-18' }, // 聖海倫斯火山大爆炸，山頂少了大約 400 公尺
    { id: 'dome', date: '2004-10' },    // 聖海倫斯 2004 年 10 月到 2008 年 1 月慢慢擠出熔岩圓頂
    { id: 'pinatubo', date: '1991-06-15' }, // 皮納土波大爆發；提早預報、疏散，至少救了 5,000 人
  ];

  // =====================================================================
  // 玩法二：噴發實驗
  // =====================================================================
  // 噴發類型：氣體 0 少 1 普通 2 超多；黏度 0 稀 1 黏 2 超稠。height 是大約的噴發高度（公尺）。
  const TYPES = ['flow', 'dome', 'fountain', 'strombolian', 'explosive'];
  const TABLE = [
    // 稀                               黏                                  超稠
    [{ type: 'flow', height: 0, size: 0 }, { type: 'flow', height: 0, size: 1 }, { type: 'dome', height: 0, size: 0 }],              // 氣體少
    [{ type: 'fountain', height: 50, size: 0 }, { type: 'strombolian', height: 200, size: 0 }, { type: 'explosive', height: 10000, size: 0 }], // 普通
    [{ type: 'fountain', height: 500, size: 1 }, { type: 'explosive', height: 10000, size: 0 }, { type: 'explosive', height: 30000, size: 1 }], // 超多
  ];
  function outcome(gas, viscosity) {
    if (![0, 1, 2].includes(gas) || ![0, 1, 2].includes(viscosity)) throw new RangeError('recipe');
    return { gas, viscosity, ...TABLE[gas][viscosity] };
  }
  /** 氣體越多，泡泡在越深的地方就開始冒出來（公里）。 */
  function bubbleStartDepth(gas) { return [0.6, 1.6, 3][gas]; }
  /** 哪些配方會做出這一種噴發（給圖鑑提示用）。 */
  function recipesFor(type) {
    const out = [];
    TABLE.forEach((row, gas) => row.forEach((cell, viscosity) => { if (cell.type === type) out.push({ gas, viscosity }); }));
    return out;
  }

  const api = { ATM, DENSITY, GRAVITY, MAX_DEPTH, pressure, pressureTimes, growth,
    HALF, R0, K_RISE, MAX_RISE, F_PULL, GATHER, D0, FLOOR, BIG, LEVELS, level, rng, radius, capR, riseSpeed, pullSpeed, lineAt, start, step, stars, autopilot, simulate, RECORDS,
    TYPES, outcome, bubbleStartDepth, recipesFor };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GasriseModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
