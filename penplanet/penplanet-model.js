'use strict';
// 用筆尖找行星的規則和數字：你來當那顆看不見的行星，用引力把天王星拉到觀測的位置（重力拔河），
// 再用望遠鏡在天亮前找到海王星；第二個玩法把兩顆星用線吊起來，在翻倒以前找到平衡點（親一下就抓住）。
// 純函式，畫面在 penplanet.js，可以用 node 測。
(function (root) {
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- 重力拔河 ----------
  // 距離用「天文單位」（太陽到地球的距離＝1），時間用「年」，方向用弧度（逆時針是正、也是行星前進的方向）。
  const URANUS_AU = 19.2, URANUS_YEARS = 84;      // 天王星：離太陽大約 19.2，繞一圈大約 84 年
  const NEPTUNE_AU = 30.1, NEPTUNE_YEARS = 165;   // 海王星：大約 30.1，繞一圈大約 165 年
  const NEPTUNE_EARTHS = 17;                      // 海王星大約是 17 個地球重
  const FOUND = 1781, SEARCH = 1846;              // 赫歇爾發現天王星（1781）；加勒找到海王星（1846）
  const CATCH_UP = 1821;                          // 天王星追上海王星：之前被往前拉、之後被往後拉
  const URANUS_1846 = 62 * DEG;                   // 畫面上 1846 年天王星的方向（不是真的星座方向）
  const NEPTUNE_1846 = URANUS_1846 - TAU * (SEARCH - CATCH_UP) * (1 / URANUS_YEARS - 1 / NEPTUNE_YEARS);
  const R_MIN = 22, R_MAX = 42;                   // 神祕行星可以放的距離

  /** 克卜勒第三定律：離太陽 r 天文單位的行星，繞一圈要 r^1.5 年。 */
  const years = (r) => Math.pow(r, 1.5);
  /** 天王星在 t 年的方向（只算太陽的引力＝時刻表）。 */
  const uranusAngle = (t) => URANUS_1846 + TAU * (t - SEARCH) / URANUS_YEARS;
  /** 真的海王星在 t 年的方向。 */
  const neptuneAngle = (t) => NEPTUNE_1846 + TAU * (t - SEARCH) / NEPTUNE_YEARS;
  /** 每年繞太陽轉多少（弧度）。 */
  const drift = (r) => TAU / years(r);
  /** 一顆在 t 年位於方向 a、距離 r 的行星，把天王星「順著走的方向」拉多少（沒有單位）：在前面往前拉（正）、在後面往後拉（負）。
   *  只算同一個平面、圓形軌道、和海王星一樣重。 */
  function rawPull(a, r, t) {
    const d = a - uranusAngle(t);
    const dist = Math.sqrt(URANUS_AU * URANUS_AU + r * r - 2 * URANUS_AU * r * Math.cos(d));
    return (r * Math.sin(d)) / (dist * dist * dist);
  }
  // 調整成「真的海王星最大的拉力＝1」
  const PEAK = (() => { let m = 0; for (let t = 1690; t <= SEARCH; t += 0.05) m = Math.max(m, Math.abs(rawPull(neptuneAngle(t), NEPTUNE_AU, t))); return m; })();
  const PULL_CAP = 4;                              // 拉力最多算到 4 倍（遊戲的設定：放太近時不會一下子就飛走）
  const pull = (a, r, t) => clamp(rawPull(a, r, t) / PEAK, -PULL_CAP, PULL_CAP);
  const truePull = (t) => pull(neptuneAngle(t), NEPTUNE_AU, t);
  const GAIN = 1.6;                                // 拉力 1 持續一年，天王星就超前 1.6 度（放大了很多很多倍，遊戲的設定）

  // 關卡：t0～t1 年、一秒走幾年、神祕行星一開始在哪（跟真的海王星差幾度、多遠）、能不能拖遠拖近、偏多少度就失敗、哪幾年有雲（沒有紀錄）
  const LEVELS = [
    { id: 'pull', t0: 1798, t1: 1821, speed: 0.75, off0: -38, r0: NEPTUNE_AU, radial: false, fail: 11, gaps: [], scope: false },
    { id: 'pass', t0: 1806, t1: 1846, speed: 1.05, off0: 40, r0: NEPTUNE_AU, radial: false, fail: 10, gaps: [], scope: false },
    { id: 'far', t0: 1781, t1: 1846, speed: 1.35, off0: 18, r0: 36, radial: true, fail: 11, gaps: [], scope: false },
    { id: 'galle', t0: 1781, t1: 1846, speed: 1.5, off0: -28, r0: 25, radial: true, fail: 10, gaps: [[1796, 1804], [1827, 1833]], scope: true },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const inGap = (lv, t) => lv.gaps.some(([a, b]) => t > a && t < b);
  /** 關卡開始的狀態：神祕行星的方向 p、距離 r；lead 是你的天王星比時刻表超前幾度，obs 是觀測的超前幾度。 */
  function start(i) {
    const lv = level(i);
    return { t: lv.t0, p: neptuneAngle(lv.t0) + lv.off0 * DEG, r: lv.r0, lead: 0, obs: 0, dev: 0, sum: 0, n: 0, worst: 0, pullNow: 0, trueNow: 0, end: null };
  }
  /** 往前走 dy 年。hold＝true 時行星被手抓著（不會自己繞），否則照克卜勒第三定律繞太陽。回傳新的狀態。 */
  function step(s, dy, lv, hold = false) {
    const n = { ...s };
    const t1 = Math.min(lv.t1, s.t + dy), h = t1 - s.t;
    if (h <= 0) return n;
    if (!hold) n.p = wrap(s.p + drift(s.r) * h);
    const mid = s.t + h / 2;
    n.pullNow = pull(n.p, n.r, mid); n.trueNow = truePull(mid);
    n.lead = s.lead + GAIN * n.pullNow * h;
    n.obs = s.obs + GAIN * n.trueNow * h;
    n.dev = n.lead - n.obs; n.t = t1;
    const gap = inGap(lv, n.t);
    if (!gap) { n.sum = s.sum + Math.abs(n.dev) * h; n.n = s.n + h; n.worst = Math.max(s.worst, Math.abs(n.dev)); }
    if (!gap && Math.abs(n.dev) > lv.fail) n.end = n.dev > 0 ? 'ahead' : 'behind';
    else if (n.t >= lv.t1) n.end = 'done';
    return n;
  }
  /** 隊長示範：行星就放在真的海王星的位置（勒維耶算出來的地方），天王星就會剛好走在紅點上。 */
  const autopilot = (t) => ({ p: neptuneAngle(t), r: NEPTUNE_AU });
  /** 平均偏幾成決定星星（遊戲的設定）。 */
  function rating(s, lv) { const m = s.n > 0 ? s.sum / s.n / lv.fail : 1; return m <= 0.22 ? 3 : m <= 0.42 ? 2 : 1; }
  /** 你的行星方向和真的海王星差幾度。 */
  const missDeg = (p, t = SEARCH) => Math.abs(wrap(p - neptuneAngle(t))) / DEG;
  /** 從頭跑一次（測試用）：policy(s, lv) 回傳 {p, r, hold}，或 null（放手讓它自己繞）。 */
  function simulate(i, policy, dt = 1 / 60) {
    const lv = level(i); let s = start(i), guard = 0;
    while (!s.end && guard++ < 100000) {
      const c = policy ? policy(s, lv) : null;
      if (c) { s = { ...s, p: c.p ?? s.p, r: clamp(c.r ?? s.r, R_MIN, R_MAX) }; }
      s = step(s, dt * lv.speed, lv, !!(c && c.hold));
    }
    return s;
  }

  // ---------- 望遠鏡：天亮以前找到會動的小點 ----------
  const NIGHT = 40;          // 一個晚上有幾秒（遊戲的設定）
  const WRONG_COST = 5;      // 點錯一顆星星要多花幾秒
  const FIELD = 16;          // 望遠鏡畫面半寬代表幾度（放大了很多，遊戲的設定）

  // ---------- 親一下就抓住：平衡點 ----------
  // 兩顆星一起繞著轉的點（質心）：重的那邊離它近。mass 用「小的那顆＝1」。
  const PAIRS = {
    earth: { big: 81.3, small: 1, bigR: 6371, smallR: 1737, gapKm: 384400 },          // 地球和月亮
    pluto: { big: 8.2, small: 1, bigR: 1188, smallR: 606, gapKm: 19600 },             // 冥王星和卡戎
    jupiter: { big: 1048, small: 1, bigR: 696000, smallR: 69911, gapKm: 778500000 },  // 太陽和木星
  };
  /** 平衡點離大的那顆中心多遠（公里）。 */
  const baryKm = (id) => { const p = PAIRS[id]; return (p.gapKm * p.small) / (p.big + p.small); };
  /** 平衡點在大的那顆裡面嗎？ */
  const inside = (id) => baryKm(id) < PAIRS[id].bigR;
  /** 平衡點在兩顆星中間的哪裡：0＝大的中心、1＝小的中心。 */
  const baryFrac = (id) => PAIRS[id].small / (PAIRS[id].big + PAIRS[id].small);
  // 吊起來的棒子：a 是傾斜角（正＝小的那邊往下），u 是吊環離平衡點幾個「容許範圍」（正＝偏向小的那顆）。
  // 吊環偏向哪邊，另一邊就比較重、往下掉；線本身有一點點把棒子拉回水平的力（遊戲的設定）。
  const TIP = 0.045, REST = 0.9, DAMP = 1.3, TIP_FAIL = 40 * DEG, LEVEL_OK = 4 * DEG, HOLD = 1.2, TIME_LIMIT = 20;
  function beamStep(b, u, dt) {
    const acc = -TIP * u * Math.cos(b.a) - REST * Math.sin(b.a) - DAMP * b.w;
    const w = b.w + acc * dt, a = b.a + w * dt;
    return { a, w };
  }
  const tipped = (b) => Math.abs(b.a) > TIP_FAIL;
  const steady = (b, u) => Math.abs(u) <= 1 && Math.abs(b.a) < LEVEL_OK && Math.abs(b.w) < 0.25;
  const beamStars = (sec) => (sec <= 4 ? 3 : sec <= 9 ? 2 : 1);
  const CHARON_DAYS = 6.4;

  const api = {
    DEG, TAU, wrap, rng, URANUS_AU, URANUS_YEARS, NEPTUNE_AU, NEPTUNE_YEARS, NEPTUNE_EARTHS, FOUND, SEARCH, CATCH_UP, URANUS_1846, NEPTUNE_1846, R_MIN, R_MAX,
    years, uranusAngle, neptuneAngle, drift, rawPull, PEAK, PULL_CAP, pull, truePull, GAIN, LEVELS, level, inGap, start, step, autopilot, rating, missDeg, simulate,
    NIGHT, WRONG_COST, FIELD,
    PAIRS, baryKm, inside, baryFrac, TIP, REST, DAMP, TIP_FAIL, LEVEL_OK, HOLD, TIME_LIMIT, beamStep, tipped, steady, beamStars, CHARON_DAYS,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PenplanetModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
