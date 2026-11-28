'use strict';
// 用筆尖找行星的教學模型：天王星被外面一顆行星拉得一下快、一下慢（用筆尖找行星），
// 再找冥王星和卡戎一起繞著轉的平衡點（親一下就抓住）。純函式，畫面在 penplanet.js，可以用 node 測。
(function (root) {
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- 用筆尖找行星 ----------
  // 距離用「天文單位」（太陽到地球的距離＝1），時間用「年」。
  const URANUS_AU = 19.2, URANUS_YEARS = 84;      // 天王星：離太陽大約 19.2，繞一圈大約 84 年
  const NEPTUNE_AU = 30.1, NEPTUNE_YEARS = 165;   // 海王星：大約 30.1，繞一圈大約 165 年
  const NEPTUNE_EARTHS = 17;                      // 海王星大約是 17 個地球重
  const FOUND = 1781, SEARCH = 1846;              // 赫歇爾發現天王星；加勒找到海王星
  const CATCH_UP = 1821;                          // 天王星追上海王星（在那之前被往前拉，之後被往後拉）
  const URANUS_1846 = 62 * DEG;                   // 畫面上 1846 年天王星的方向（逆時針、從右邊算）
  const NEPTUNE_1846 = URANUS_1846 - TAU * (SEARCH - CATCH_UP) * (1 / URANUS_YEARS - 1 / NEPTUNE_YEARS);
  const R_MIN = 22, R_MAX = 42;                   // 神祕行星可以放的距離
  const OLD = 1690;                               // 最早一筆被當成星星的舊紀錄
  const OBS_YEARS = Array.from({ length: 52 }, (_, i) => OLD + i * 3);   // 1690、1693……1843：每三年一筆（1781 以前是舊紀錄）
  const PASS = 0.86, GREAT = 0.93;                // 相符幾成算算對、算得超準（遊戲的設定）

  /** 克卜勒第三定律：離太陽 r 天文單位的行星，繞一圈要 r^1.5 年。 */
  const years = (r) => Math.pow(r, 1.5);
  /** 天王星在 t 年的方向（只算太陽的引力＝預測表）。 */
  const uranusAngle = (t) => URANUS_1846 + TAU * (t - SEARCH) / URANUS_YEARS;
  /** 一顆在 1846 年位於 angle、距離 r 的行星，在 t 年的方向。 */
  const planetAngle = (angle, r, t) => angle + TAU * (t - SEARCH) / years(r);
  /** 那顆行星把天王星「順著走的方向」拉多少：在前面就往前拉（正），在後面就往後拉（負）。
   *  只算兩顆星在同一個平面、圓形軌道，質量一樣時的直接拉力（沒有單位，只比大小和形狀）。 */
  function pull(angle, r, t) {
    const d = planetAngle(angle, r, t) - uranusAngle(t);
    const dist = Math.sqrt(URANUS_AU * URANUS_AU + r * r - 2 * URANUS_AU * r * Math.cos(d));
    return (r * Math.sin(d)) / (dist * dist * dist);
  }
  const curve = (angle, r) => OBS_YEARS.map((t) => pull(angle, r, t));
  // 「觀測紀錄」：真的海王星造成的快慢，調整成最大是 1，再加上一點點量測誤差（固定的亂數）
  const TRUE_CURVE = curve(NEPTUNE_1846, NEPTUNE_AU);
  const TRUE_PEAK = Math.max(...TRUE_CURVE.map(Math.abs));
  const OBSERVED = (() => { const r = rng(1846); return TRUE_CURVE.map((v) => v / TRUE_PEAK + (r() - 0.5) * 0.06); })();
  /** 天王星在 t 年比預測快多少（-1～1 左右）：觀測紀錄用的就是這個。 */
  const trueSpeed = (t) => pull(NEPTUNE_1846, NEPTUNE_AU, t) / TRUE_PEAK;

  /** 比對：像勒維耶一樣，先算出這顆行星要多重才最符合，再看形狀對不對。
   *  回傳 match 0～1、需要幾個地球重 earths、算出來的曲線 fit（跟觀測同一個尺）。 */
  function compare(angle, r) {
    const m = curve(angle, r);
    let mo = 0, mm = 0, oo = 0;
    for (let i = 0; i < m.length; i++) { mo += m[i] * OBSERVED[i]; mm += m[i] * m[i]; oo += OBSERVED[i] * OBSERVED[i]; }
    const k = mm > 0 ? Math.max(0, mo / mm) : 0;
    let err = 0;
    for (let i = 0; i < m.length; i++) err += (k * m[i] - OBSERVED[i]) ** 2;
    const match = Math.max(0, 1 - Math.sqrt(err / oo));
    const earths = (k / (1 / TRUE_PEAK)) * NEPTUNE_EARTHS;   // 真的海王星的位置剛好得到 17 個地球重
    return { match, earths, fit: m.map((v) => v * k) };
  }
  const clampR = (r) => Math.min(R_MAX, Math.max(R_MIN, r));
  /** 天王星哪一年追上這顆行星（離 1821 最近的那一次）。 */
  function catchUp(angle, r) {
    const rate = TAU * (1 / years(r) - 1 / URANUS_YEARS);   // 兩顆星的方向差每年變多少（負的：天王星比較快）
    const d0 = angle - URANUS_1846;
    const n = Math.round((d0 + rate * (CATCH_UP - SEARCH)) / TAU);
    return SEARCH + (TAU * n - d0) / rate;
  }
  /** 沒算對時給一個提示：先看「追上的那一年」對不對，再看要放遠一點還是近一點。 */
  function hint(angle, r) {
    const t = catchUp(angle, r);
    if (t < CATCH_UP - 2.5) return { id: 'ahead', years: CATCH_UP - t };   // 太早被追上：行星要再往前一點
    if (t > CATCH_UP + 2.5) return { id: 'back', years: t - CATCH_UP };
    // 時間對了：沿著「同一年被追上」的線試試看放遠或放近
    const along = (rr) => { const rate = TAU * (1 / years(rr) - 1 / URANUS_YEARS); return compare(URANUS_1846 - rate * (CATCH_UP - SEARCH), rr).match; };
    const here = compare(angle, r).match, far = along(clampR(r + 1.5)), near = along(clampR(r - 1.5));
    if (Math.max(far, near) > here + 0.003) return { id: far >= near ? 'farther' : 'closer', years: 0 };
    return { id: t < CATCH_UP ? 'ahead' : 'back', years: Math.abs(CATCH_UP - t) };
  }
  /** 方向每差一年「追上的時間」，要挪幾度（距離 r 時）。 */
  const degPerYear = (r) => Math.abs(360 * (1 / years(r) - 1 / URANUS_YEARS));
  /** 示意圖用：天王星比預測表超前（正）或落後（負）多少，-1～1。 */
  const LEAD = (() => {
    const out = [], step = 0.5; let s = 0;
    for (let t = OLD; t <= SEARCH + 0.01; t += step) { out.push(s); s += trueSpeed(t) * step; }
    const mean = out.reduce((a, b) => a + b, 0) / out.length, top = Math.max(...out.map((v) => Math.abs(v - mean)));
    return out.map((v) => (v - mean) / top);
  })();
  const lead = (t) => { const i = Math.min(LEAD.length - 1, Math.max(0, Math.round((t - OLD) / 0.5))); return LEAD[i]; };
  /** 你算的方向和真的海王星差幾度。 */
  const missDeg = (angle) => Math.abs(wrap(angle - NEPTUNE_1846)) / DEG;
  const stars = (match) => (match >= GREAT ? 3 : match >= PASS ? 2 : match >= 0.55 ? 1 : 0);

  // ---------- 親一下就抓住：平衡點 ----------
  // 兩顆星一起繞著轉的點（質心）：重的那邊離它近。mass 用「小的那顆＝1」。
  const PAIRS = {
    earth: { big: 81.3, small: 1, bigR: 6371, smallR: 1737, gapKm: 384400 },     // 地球和月亮
    pluto: { big: 8.2, small: 1, bigR: 1188, smallR: 606, gapKm: 19600 },        // 冥王星和卡戎（卡戎大約是冥王星的 12%）
  };
  /** 平衡點離大的那顆中心多遠（公里）。 */
  const baryKm = (id) => { const p = PAIRS[id]; return (p.gapKm * p.small) / (p.big + p.small); };
  /** 平衡點在大的那顆裡面嗎？ */
  const inside = (id) => baryKm(id) < PAIRS[id].bigR;
  /** 平衡點在兩顆星中間的哪裡：0＝大的中心、1＝小的中心。 */
  const baryFrac = (id) => PAIRS[id].small / (PAIRS[id].big + PAIRS[id].small);
  /** 蹺蹺板：支點放在 x（同上的比例）時往哪邊倒：正＝小的那邊往下，負＝大的那邊往下，0＝平衡。 */
  const tilt = (x, bary) => x - bary;
  /** 支點離平衡點夠近嗎？tol 用同樣的比例（遊戲的設定）。 */
  const balanced = (x, bary, tol) => Math.abs(x - bary) <= tol;
  const PLUTO_YEARS = 248, PLUTO_FOUND = 1930, CHARON_DAYS = 6.4;

  const api = {
    DEG, wrap, rng, URANUS_AU, URANUS_YEARS, NEPTUNE_AU, NEPTUNE_YEARS, NEPTUNE_EARTHS, FOUND, SEARCH, CATCH_UP, URANUS_1846, NEPTUNE_1846,
    R_MIN, R_MAX, OLD, OBS_YEARS, PASS, GREAT, years, uranusAngle, planetAngle, pull, curve, OBSERVED, TRUE_PEAK, trueSpeed, compare, clampR, catchUp, hint, degPerYear, lead, missDeg, stars,
    PAIRS, baryKm, inside, tilt, balanced, baryFrac, PLUTO_YEARS, PLUTO_FOUND, CHARON_DAYS,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PenplanetModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
