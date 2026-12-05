'use strict';
// GPS 偵探和太空傳聲筒的規則和數字：衛星的「逼」訊號跑到小狗的項圈要花時間，時間 × 光速 ＝ 距離，
// 每顆衛星畫一個圈圈，圈圈交在一點就是小狗在哪裡（三邊定位）；手機時鐘不準、大樓反射、相對論都會讓圈圈畫錯。
// 再用地球同步軌道的通訊衛星接力，把視訊送到地球另一邊。純函式，可以用 node 測，畫面在 gpsfind.js。
(function (root) {
  // ---------- 真的數字 ----------
  const C_KM = 299792.458;          // 光速（公里／秒）
  const US_M = 299.792458;          // 光走 1 微秒（百萬分之一秒）≈ 300 公尺
  const GPS_KM = 20200;             // GPS 衛星離地面大約 2 萬 200 公里
  const REL_US = 38;                // 相對論：沒修正的衛星時鐘每天快大約 38 微秒（重力 +45、速度 −7）
  const REL_GR = 45, REL_SR = 7;

  // ---------- GPS 偵探 ----------
  // 地圖單位是「格」：第 1–3 關 1 格 ＝ 10 公尺（一個小鎮），第 4 關 1 格 ＝ 50 公尺（一整座城市）。
  // 衛星真的在 2 萬公里外；畫面上把它們拉近，圈圈才看得出是圓的（示意，沒照比例）。
  const R_FIND = 30;     // 無人機的探照燈：落點離小狗 30 格以內就找得到
  const R_BULL = 10;     // 10 格以內：正中紅心
  const MEET = 4;        // 所有圈圈離同一點都不到 4 格，就算「交在一點」
  const polar = (deg, d) => ({ x: Math.round(d * Math.cos(deg * Math.PI / 180)), y: Math.round(d * Math.sin(deg * Math.PI / 180)) });
  const sats = (list) => list.map(([id, deg, d, extra = {}]) => ({ id, ...polar(deg, d), ...extra }));
  // 畫面座標往下是正的，所以角度 −90° 在地圖正上方
  const LEVELS = [
    { id: 'trio', unit: 10, bias: 0, time: 60, par: 25,
      sats: sats([['A', 180, 640], ['B', 0, 640], ['C', -90, 600]]),
      spots: [[-90, -60], [120, 70], [-30, 110], [150, -100]] },
    { id: 'clock', unit: 10, bias: 2.5, time: 75, par: 35, clock: true,
      sats: sats([['A', -168, 640], ['B', -122, 660], ['C', -62, 650], ['D', -12, 640]]),
      spots: [[40, 60], [-110, 20], [150, -40], [-40, 130]] },
    { id: 'city', unit: 10, bias: -1.5, time: 90, par: 45, clock: true, city: true,
      sats: sats([['A', 172, 650, { bounce: 80 }], ['B', -130, 660], ['C', -75, 640], ['D', -18, 650]]),
      spots: [[-20, 40], [110, 90], [-130, -30], [70, -90]] },
    { id: 'einstein', unit: 50, bias: 6, time: 100, par: 55, clock: true, rel: true,
      sats: sats([['A', -165, 900, { days: 1 }], ['B', -125, 920, { days: 2 }], ['C', -85, 900, { days: 3 }], ['D', -48, 920, { days: 1 }], ['E', -12, 900, { days: 2 }]]),
      spots: [[30, 50], [-120, -20], [140, 80], [-60, 120]] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const unitsPerUs = (lv) => US_M / lv.unit;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  /** 開始一回合：小狗躲在哪裡（第 try 次換一個地方）。 */
  function round(i, tryNo = 0) {
    const lv = level(i), [x, y] = lv.spots[((tryNo % lv.spots.length) + lv.spots.length) % lv.spots.length];
    return { lv: i, dog: { x, y } };
  }
  /** 衛星的時鐘在太空每天快 38 微秒；沒修正，量到的時間就短了 → 圈圈變小。 */
  const relUnits = (lv, s) => (lv.rel ? (s.days || 0) * REL_US * unitsPerUs(lv) : 0);
  /** 手機量到的距離（格）＝ 真的距離 ＋ 手機時鐘的錯 − 衛星時鐘的錯 ＋ 反射多走的路。 */
  function measured(r, k) {
    const lv = level(r.lv), s = lv.sats[k];
    return dist(s, r.dog) + lv.bias * unitsPerUs(lv) - relUnits(lv, s) + (s.bounce || 0);
  }
  /** 畫在地圖上的圈圈半徑：玩家把時鐘撥了 clock 微秒、打開相對論修正 rel。 */
  function ringR(r, k, adj = {}) {
    const lv = level(r.lv), s = lv.sats[k];
    return Math.max(4, measured(r, k) - (adj.clock || 0) * unitsPerUs(lv) + (adj.rel ? relUnits(lv, s) : 0));
  }
  /** 「逼」訊號跑了多久（秒），用真的距離算：大約 2 萬公里 ÷ 光速 ≈ 0.067 秒。 */
  function travelTime(r, k) {
    const lv = level(r.lv), km = GPS_KM + (measured(r, k) - 600) * lv.unit / 1000;
    return km / C_KM;
  }
  const kmOf = (t) => t * C_KM;
  /** 兩個圓的交點（0、1 或 2 個）。 */
  function cross(a, b) {
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    if (d < 1e-9 || d > a.r + b.r || d < Math.abs(a.r - b.r)) return [];
    const l = (a.r * a.r - b.r * b.r + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a.r * a.r - l * l));
    const mx = a.x + (b.x - a.x) * l / d, my = a.y + (b.y - a.y) * l / d;
    const ox = -(b.y - a.y) * h / d, oy = (b.x - a.x) * h / d;
    return h < 1e-9 ? [{ x: mx, y: my }] : [{ x: mx + ox, y: my + oy }, { x: mx - ox, y: my - oy }];
  }
  const residual = (rings, p) => Math.max(...rings.map((c) => Math.abs(Math.hypot(p.x - c.x, p.y - c.y) - c.r)));
  /** 找離所有圈圈最近的一點（最小平方法，從地圖上好幾個點出發）。回傳 {x, y, res}。 */
  function solve(rings) {
    if (rings.length < 2) return null;
    let best = null;
    for (let gx = -2; gx <= 2; gx++) for (let gy = -2; gy <= 2; gy++) {
      let x = gx * 110, y = gy * 90;
      for (let it = 0; it < 40; it++) {
        let a = 0, b = 0, c = 0, u = 0, v = 0;
        for (const q of rings) {
          const dx = x - q.x, dy = y - q.y, d = Math.hypot(dx, dy) || 1e-6, jx = dx / d, jy = dy / d, e = d - q.r;
          a += jx * jx; b += jx * jy; c += jy * jy; u += jx * e; v += jy * e;
        }
        const det = a * c - b * b; if (Math.abs(det) < 1e-9) break;
        const sx = (c * u - b * v) / det, sy = (a * v - b * u) / det;
        x -= sx; y -= sy;
        if (Math.hypot(sx, sy) < 1e-4) break;
      }
      const res = residual(rings, { x, y });
      const inMap = Math.abs(x) < 420 && Math.abs(y) < 360;
      if (inMap && (!best || res < best.res - 1e-6)) best = { x, y, res };
    }
    return best;
  }
  /** 現在畫出來的圈圈（聽過、沒有被丟掉的）。 */
  function rings(r, heard, adj = {}) {
    const lv = level(r.lv);
    return heard.filter((k) => !(adj.ignore || []).includes(k)).map((k) => ({ k, x: lv.sats[k].x, y: lv.sats[k].y, r: ringR(r, k, adj) }));
  }
  /** 圈圈交在一點嗎？ 至少 3 個圈圈、離同一點都不到 MEET 格。 */
  function meets(rs) { if (rs.length < 3) return null; const p = solve(rs); return p && p.res <= MEET ? p : null; }
  /** 放手時，落點會「吸」到附近的交點（2 個圈圈的交點，或 3 個以上交在一起的點）。 */
  function snapPoint(rs, p, within = 16) {
    let cand = [];
    if (rs.length === 2) cand = cross(rs[0], rs[1]);
    else if (rs.length >= 3) { const m = meets(rs); if (m) cand = [m]; }
    let best = null;
    for (const c of cand) { const d = dist(c, p); if (d <= within && (!best || d < best.d)) best = { x: c.x, y: c.y, d }; }
    return best;
  }
  /** 出動無人機：找到了沒有、差多遠、為什麼。state：{heard, adj:{clock, rel, ignore}, pin, t} */
  function judge(r, st) {
    const lv = level(r.lv), d = dist(st.pin, r.dog), ok = d <= R_FIND;
    const rs = rings(r, st.heard, st.adj);
    let why = 'aim';
    const badBounce = lv.sats.some((s, k) => s.bounce && st.heard.includes(k) && !(st.adj.ignore || []).includes(k));
    if (rs.length === 0) why = 'none';
    else if (rs.length === 1) why = 'one';
    else if (rs.length === 2) why = 'two';
    else if (lv.rel && !st.adj.rel) why = 'rel';
    else if (badBounce) why = 'bounce';
    else if (lv.clock && Math.abs((st.adj.clock || 0) - lv.bias) * unitsPerUs(lv) > MEET) why = 'clock';
    const stars = ok ? 1 + (st.t <= lv.par ? 1 : 0) + (d <= R_BULL ? 1 : 0) : 0;
    return { ok, d, meters: d * lv.unit, why: ok ? null : why, stars };
  }
  /** 隊長示範的步驟（秒、動作、參數）。 */
  function autoPlan(r) {
    const lv = level(r.lv), plan = [];
    let t = 0.5;
    lv.sats.forEach((s, k) => { plan.push({ t, act: 'listen', k }); t += 0.55; });
    t += 1.3;
    lv.sats.forEach((s, k) => { if (s.bounce) { plan.push({ t, act: 'ignore', k }); t += 0.9; } });
    if (lv.rel) { plan.push({ t, act: 'rel' }); t += 1.4; }
    if (lv.clock) { plan.push({ t, act: 'clock', to: lv.bias, dur: 1.6 }); t += 2.0; }
    plan.push({ t, act: 'pin', dur: 1.1 }); t += 1.5;
    plan.push({ t, act: 'go' });
    return plan;
  }

  // ---------- 太空傳聲筒：地球同步軌道的通訊衛星接力 ----------
  const EARTH_KM = 6371, GEO_ALT = 35786, GEO_R = EARTH_KM + GEO_ALT;
  const VIEW_DEG = 76;   // 衛星看得到的範圍：經度差 76 度以內（大約是仰角 5 度以上，簡化成只看經度）
  const PLACES = {
    taiwan: { lat: 23.7, lon: 121 },
    tokyo: { lat: 35.7, lon: 139.7 },
    london: { lat: 51.5, lon: -0.1 },
    station: { lat: 40.4, lon: -3.7 },     // 西班牙的地面站（示意）
    saopaulo: { lat: -23.5, lon: -46.6 },
  };
  const GEO = [{ id: 'pac', lon: 180 }, { id: 'ind', lon: 64 }, { id: 'atl', lon: -30 }];  // 太平洋、印度洋、大西洋上空（示意）
  const JOBS = [{ id: 'tokyo', to: 'tokyo' }, { id: 'london', to: 'london' }, { id: 'brazil', to: 'saopaulo' }];
  const dLon = (a, b) => { const d = Math.abs(((a - b) % 360 + 540) % 360 - 180); return d; };
  const sees = (place, sat) => dLon(PLACES[place].lon, GEO.find((g) => g.id === sat).lon) <= VIEW_DEG;
  /** 地面到同步衛星的直線距離（公里）。 */
  function slant(place, sat) {
    const p = PLACES[place], g = GEO.find((q) => q.id === sat), rad = Math.PI / 180;
    const cosg = Math.cos(p.lat * rad) * Math.cos((p.lon - g.lon) * rad);
    return Math.sqrt(EARTH_KM * EARTH_KM + GEO_R * GEO_R - 2 * EARTH_KM * GEO_R * cosg);
  }
  /** 一段「上去再下來」要幾秒。 */
  const hopTime = (from, sat, to) => (slant(from, sat) + slant(to, sat)) / C_KM;
  /** 最短也要：正下方上去再下來 2 × 35,786 公里。 */
  const MIN_HOP = 2 * GEO_ALT / C_KM;
  /** 一條路線：['taiwan', 'ind', 'station', 'atl', 'saopaulo']。檢查每一段看不看得到，算總時間。 */
  function route(path) {
    let t = 0;
    for (let i = 0; i + 2 < path.length; i += 2) {
      const [a, s, b] = [path[i], path[i + 1], path[i + 2]];
      if (!sees(a, s)) return { ok: false, at: i, why: 'up' };
      if (!sees(b, s)) return { ok: false, at: i + 1, why: 'down' };
      t += hopTime(a, s, b);
    }
    return { ok: true, t, hops: Math.floor((path.length - 1) / 2) };
  }
  const QUIZ = [{ ok: 0 }, { ok: 1 }, { ok: 2 }];

  // ---------- 紀錄卡（日期都查證過） ----------
  const RECORDS = [
    { id: 'sputnik', date: '1957-10-04' },   // 史普尼克一號：科學家聽它的訊號算出它在哪裡
    { id: 'earlybird', date: '1965-04-06' }, // 晨鳥衛星：第一顆商用同步通訊衛星，240 路電話
    { id: 'nts2', date: '1977-06-23' },      // NTS-2 帶原子鐘上太空，量到相對論讓時鐘變快
    { id: 'navstar7', date: '1981-12-18' },  // Navstar 7 發射失敗（失敗卡）
    { id: 'landsat', date: '1984-03-01' },   // Landsat 5 上太空，拍了 29 年、250 萬張以上
    { id: 'foc', date: '1995-04-27' },       // 24 顆 GPS 衛星到齊，宣布完全可用
    { id: 'sa', date: '2000-05-01' },        // 關掉故意加上的誤差
  ];

  const api = { C_KM, US_M, GPS_KM, REL_US, REL_GR, REL_SR, R_FIND, R_BULL, MEET, LEVELS, level, unitsPerUs, dist, round, relUnits, measured, ringR, travelTime, kmOf, cross, residual, solve, rings, meets, snapPoint, judge, autoPlan,
    EARTH_KM, GEO_ALT, GEO_R, VIEW_DEG, PLACES, GEO, JOBS, dLon, sees, slant, hopTime, MIN_HOP, route, QUIZ, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GpsfindModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
