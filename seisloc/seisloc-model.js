'use strict';
// 地震偵探的規則和數字（純函式，可以用 node 測；畫面在 seisloc.js）。
// 玩法一「地震預警」：S 波正往城市跑，趕在它到之前用三個圈圈找出震央、按下警報。
// 玩法二「讀地震儀」：在地震儀的紙帶上找出 P 波和 S 波，圈圈自己長出來，再點出震央。
(function (root) {
  const VP = 6;                  // P 波每秒跑幾公里（地殼裡大約 6）
  const VS = 24 / 7;             // S 波每秒跑幾公里（約 3.43；這樣每晚 1 秒剛好是 8 公里）
  const KM_PER_SECOND = (VP * VS) / (VP - VS); // S 比 P 每晚 1 秒，震央就遠 8 公里
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const tP = (d) => d / VP, tS = (d) => d / VS;
  const round1 = (v) => Math.round(v * 10) / 10;

  /** 一個測站看到的東西：P、S 幾秒到，差幾秒，換算成多遠。bias：雜訊讓「P 波」看起來早到幾秒（卡車經過）。 */
  function reading(station, source, bias = 0) {
    const d = dist(station, source), tp = tP(d) - bias, ts = tS(d), gap = ts - tp;
    const gapShown = round1(gap);
    return { d, tp, ts, gap, gapShown, km: gap * KM_PER_SECOND, kmShown: Math.round(gapShown * KM_PER_SECOND) };
  }
  const distanceFromGap = (gap) => gap * KM_PER_SECOND;

  /** 兩個圈圈的交點（0、1 或 2 個）。 */
  function crossings(a, ra, b, rb) {
    const d = dist(a, b);
    if (d < 1e-9 || d > ra + rb || d < Math.abs(ra - rb)) return [];
    const v = (ra * ra - rb * rb + d * d) / (2 * d), h = Math.sqrt(Math.max(0, ra * ra - v * v)), ux = (b.x - a.x) / d, uy = (b.y - a.y) / d;
    const pts = [{ x: a.x + v * ux - h * uy, y: a.y + v * uy + h * ux }, { x: a.x + v * ux + h * uy, y: a.y + v * uy - h * ux }];
    return h < 1e-6 ? [pts[0]] : pts;
  }

  // =====================================================================
  // 玩法一：地震預警（遊戲的設定都寫在 config 的 formula／limit）
  // =====================================================================
  // 時間是「地震開始後的秒數」，用上面真的 P、S 速度算；speed 是畫面播放的快慢（1 = 跟真的一樣快）。
  // snap：圈圈拉到離正確距離幾公里以內就「喀」一聲對準；aim：📍 離真的震央幾公里以內才算警報對。
  const Q2_DELAY = 1.5;          // 第 3 關：第一個警報發出後，再過幾秒第二個地震開始
  const LEVELS = [
    // 1. 三個測站、一座城市。慢動作。
    { id: 'first', map: 'island', speed: 0.7, snap: 3, aim: 7,
      stations: [{ id: 'A', x: 22, y: 26 }, { id: 'B', x: 72, y: 20 }, { id: 'C', x: 50, y: 52 }],
      towns: [{ id: 'harbor', x: 64, y: 86 }],
      quakes: [{ pool: [[32, 18], [38, 22], [44, 26], [48, 20], [54, 22], [40, 30], [50, 30], [60, 18], [36, 26]], towns: ['harbor'] }] },
    // 2. 有一個測站被卡車吵到，讀數是錯的。四個測站要挑出不對的那一個。
    { id: 'noise', map: 'island', speed: 0.8, snap: 2.5, aim: 6, noisy: true,
      stations: [{ id: 'A', x: 24, y: 20 }, { id: 'B', x: 62, y: 14 }, { id: 'C', x: 82, y: 40 }, { id: 'D', x: 46, y: 50 }],
      towns: [{ id: 'west', x: 20, y: 80 }],
      quakes: [{ pool: [[52, 22], [56, 24], [60, 26], [70, 22], [74, 18], [64, 28], [50, 20], [78, 22]], towns: ['west'] }] },
    // 3. 兩個地震接著來：第一個警報發完，第二個馬上開始。
    { id: 'double', map: 'island', speed: 0.8, snap: 2.5, aim: 6,
      stations: [{ id: 'A', x: 30, y: 36 }, { id: 'B', x: 68, y: 18 }, { id: 'C', x: 50, y: 60 }, { id: 'D', x: 82, y: 50 }],
      towns: [{ id: 'harbor', x: 44, y: 84 }, { id: 'cape', x: 20, y: 22 }],
      quakes: [{ pool: [[34, 18], [38, 24], [42, 20], [42, 28], [36, 16], [40, 24]], towns: ['harbor'] },
        { pool: [[72, 46], [80, 62], [84, 66], [76, 58], [70, 44], [82, 40]], towns: ['cape'] }] },
    // 4. 真實事件：2024 年 4 月 3 日花蓮地震。真的速度、真的距離，還要把警報範圍拉夠大。
    { id: 'hualien', map: 'taiwan', speed: 1, snap: 5, aim: 12, zone: { r0: 90, min: 40, max: 260 },
      stations: [{ id: 'A', x: 172, y: 120 }, { id: 'B', x: 146, y: 194 }, { id: 'C', x: 133, y: 230 }],
      towns: [{ id: 'taipei', x: 159, y: 40 }, { id: 'yilan', x: 176, y: 72 }, { id: 'taichung', x: 69, y: 139 }, { id: 'hualien', x: 160, y: 157 }],
      quakes: [{ pool: [[170, 181]], towns: ['taipei', 'yilan', 'taichung', 'hualien'] }] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const town = (lv, id) => lv.towns.find((t) => t.id === id);

  /** 開始一關：從題庫抽震央，第 2 關再抽一個「被卡車吵到」的測站。rand 是 0 到 1 的亂數函式。 */
  function setup(i, rand = Math.random) {
    const lv = level(i);
    const srcs = lv.quakes.map((q) => { const p = q.pool[Math.floor(rand() * q.pool.length) % q.pool.length]; return { x: p[0], y: p[1] }; });
    const noisy = lv.noisy ? Math.floor(rand() * lv.stations.length) % lv.stations.length : -1;
    return { srcs, noisy, bias: lv.noisy ? 1.6 + Math.floor(rand() * 5) * 0.2 : 0 };
  }
  /** 這一個地震，每個測站看到什麼（雜訊測站的 P 波會「早到」bias 秒）。 */
  function readings(lv, src, noisy = -1, bias = 0) { return lv.stations.map((s, k) => reading(s, src, k === noisy ? bias : 0)); }
  /** 最早什麼時候能「誠實地」知道震央：三個沒被吵到的測站都收到 S 波的時間。 */
  function readyTime(lv, src, noisy = -1) {
    const ts = lv.stations.filter((_, k) => k !== noisy).map((s) => tS(dist(s, src))).sort((a, b) => a - b);
    return ts[Math.min(2, ts.length - 1)];
  }
  /** 這座城市在盲區嗎：S 波比「最早能知道震央的時間」還早到，誠實的警報一定來不及。 */
  const isBlind = (lv, src, noisy, t) => tS(dist(t, src)) <= readyTime(lv, src, noisy) + 0.5;
  /** 這個地震一定要警告到的城市（不在盲區的）。 */
  const needTowns = (lv, qi, src, noisy) => lv.quakes[qi].towns.map((id) => town(lv, id)).filter((t) => !isBlind(lv, src, noisy, t));
  /** 最多能提早幾秒：三個測站都收到 S 波就馬上發警報，最先被搖到的那座城市還有幾秒。 */
  function bestLead(lv, qi, src, noisy) {
    const need = needTowns(lv, qi, src, noisy), r = readyTime(lv, src, noisy);
    return Math.min(...need.map((t) => tS(dist(t, src)) - r));
  }
  /**
   * S 波到了這座城市（時間 t，從這個地震開始算），結果是：
   * ok 有收到警報；late 還沒發警報；wrong 警報說的震央差太遠；small 警報範圍沒有包到這座城市。
   * alarm：{ ta（從這個地震開始算幾秒發的）, x, y（📍）, r（警報範圍，只有第 4 關有）}
   */
  function judgeTown(lv, src, alarm, t) {
    const arrive = tS(dist(t, src));
    if (!alarm || alarm.ta > arrive) return 'late';
    if (dist(alarm, src) > lv.aim) return 'wrong';
    if (lv.zone && dist(alarm, t) > alarm.r) return 'small';
    return 'ok';
  }
  /** 星星：過關 1 顆；提早的秒數有「最多能提早」的 25% 再 1 顆；50% 以上而且 📍 很準（aim 的一半以內）再 1 顆。 */
  function stars(ratio, err, lv) {
    return 1 + (ratio >= 0.25 ? 1 : 0) + (ratio >= 0.5 && err <= lv.aim / 2 ? 1 : 0);
  }
  /**
   * 整關的結果（測試和隊長示範用）。alarms[qi] = { after, dx, dy, r }：
   * 三個測站都收到 S 波之後再過 after 秒按警報，📍 放在震央旁邊 (dx, dy)，第 4 關的警報範圍 r。
   */
  function evaluate(i, su, alarms) {
    const lv = level(i);
    let t0 = 0, worst = Infinity, errMax = 0;
    for (let qi = 0; qi < lv.quakes.length; qi++) {
      const src = su.srcs[qi], a = alarms[qi];
      const al = a ? { ta: readyTime(lv, src, su.noisy) + a.after, x: src.x + (a.dx || 0), y: src.y + (a.dy || 0), r: a.r ?? (lv.zone ? lv.zone.r0 : Infinity) } : null;
      const need = needTowns(lv, qi, src, su.noisy).sort((p, q) => dist(p, src) - dist(q, src));
      for (const t of need) { const r = judgeTown(lv, src, al, t); if (r !== 'ok') return { result: r, stars: 0, town: t.id, quake: qi }; }
      const lead = Math.min(...need.map((t) => tS(dist(t, src)) - al.ta));
      worst = Math.min(worst, lead / bestLead(lv, qi, src, su.noisy)); errMax = Math.max(errMax, dist(al, src));
      t0 += al.ta + Q2_DELAY;
    }
    return { result: 'ok', stars: stars(worst, errMax, lv), ratio: worst, err: errMax };
  }

  // =====================================================================
  // 玩法二：讀地震儀（虛構的小島，100 × 100 公里）
  // =====================================================================
  const SIZE = 100;
  const STATIONS = [{ id: 'A', x: 18, y: 24 }, { id: 'B', x: 84, y: 28 }, { id: 'C', x: 44, y: 86 }];
  const PICK_TOL = 0.9;          // 在紙帶上點 P、S 波，差幾秒以內就算點對
  const FIND_TOL = 5;            // 點震央，離真的震央幾公里以內就算找到
  const LENSES = 5;              // 每一案有 5 個放大鏡：點錯一次用掉一個
  const AXIS = 26;               // 紙帶一共記錄幾秒
  /** 這個位置可以當震央嗎：在地圖裡，離每個測站都不太近也不太遠，圈圈才好看。 */
  function goodSource(p) {
    if (!(p.x >= 14 && p.x <= 86 && p.y >= 14 && p.y <= 86)) return false;
    return STATIONS.every((s) => { const d = dist(s, p); return d >= 18 && d <= 76; });
  }
  function newCase(rand = Math.random) {
    for (let i = 0; i < 400; i++) { const p = { x: Math.round(14 + rand() * 72), y: Math.round(14 + rand() * 72) }; if (goodSource(p)) return p; }
    return { x: 58, y: 52 };
  }
  /** 在紙帶上點的時間 t 是 P 波、S 波，還是都不是。 */
  function pick(r, t, want) {
    const target = want === 'p' ? r.tp : r.ts;
    return Math.abs(t - target) <= PICK_TOL;
  }
  const rank = (solved) => (solved >= 5 ? 3 : solved >= 3 ? 2 : solved >= 1 ? 1 : 0);

  // ---------- 真實世界的紀錄卡（數字都查證過） ----------
  const RECORDS = [
    { id: 'speed', num: '6 : 3.4' },     // 地殼裡 P 波每秒大約 6 公里、S 波大約 3.4 公里
    { id: 'japan', num: '2007' },        // 2007 年 10 月 1 日，日本氣象廳開始對一般民眾發地震預警
    { id: 'miss', num: '6.2 → 7.2' },    // 0403 花蓮地震：預警第一報估規模 6.2、第二報 6.8，比正式的 7.2 小，台北等地沒收到國家級警報
    { id: 'hualien', num: '8 s' },       // 0403 花蓮地震：地震開始後大約 8 秒發出第一個國家級警報
  ];

  const api = { VP, VS, KM_PER_SECOND, dist, tP, tS, reading, distanceFromGap, crossings,
    Q2_DELAY, LEVELS, level, town, setup, readings, readyTime, isBlind, needTowns, bestLead, judgeTown, stars, evaluate,
    SIZE, STATIONS, PICK_TOL, FIND_TOL, LENSES, AXIS, goodSource, newCase, pick, rank, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SeislocModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
