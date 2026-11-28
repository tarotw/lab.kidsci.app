'use strict';
// 地震偵探的教學模型：P 波、S 波的到站時間，時間差換成距離，三個圈圈找震央（純函式，畫面在 seisloc.js）。
(function (root) {
  const VP = 6;                  // P 波每秒跑幾公里
  const VS = 24 / 7;             // S 波每秒跑幾公里（約 3.43；這樣每晚 1 秒剛好是 8 公里）
  const KM_PER_SECOND = (VP * VS) / (VP - VS); // S 比 P 每晚 1 秒，震央就遠 8 公里
  const SIZE = 100;              // 地圖是 100 × 100 公里
  const STATIONS = [{ id: 'A', x: 18, y: 24 }, { id: 'B', x: 84, y: 28 }, { id: 'C', x: 44, y: 86 }];
  const TOLERANCE = 1.6;         // 圈圈拉到差不多（公里）就算對

  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  /** 一個測站看到的東西：P、S 幾秒到，差幾秒，換算成多遠。 */
  function reading(station, source) {
    const d = dist(station, source), tp = d / VP, ts = d / VS, gap = ts - tp;
    const gapShown = Math.round(gap * 10) / 10;
    return { d, tp, ts, gap, gapShown, kmShown: Math.round(gapShown * KM_PER_SECOND) };
  }
  const readings = (source) => STATIONS.map((s) => reading(s, source));
  const distanceFromGap = (gap) => gap * KM_PER_SECOND;
  /** 這個位置可以當震央嗎：在地圖裡，離每個測站都不太近也不太遠，圈圈才好畫。 */
  function goodSource(p) {
    if (!(p.x >= 12 && p.x <= 88 && p.y >= 12 && p.y <= 88)) return false;
    return STATIONS.every((s) => { const d = dist(s, p); return d >= 16 && d <= 78; });
  }
  /** 出一個新案件：rand 是 0 到 1 的亂數函式。 */
  function newCase(rand = Math.random) {
    for (let i = 0; i < 400; i++) { const p = { x: Math.round(12 + rand() * 76), y: Math.round(12 + rand() * 76) }; if (goodSource(p)) return p; }
    return { x: 58, y: 52 };
  }
  /** 兩個圈圈的交點（0、1 或 2 個）。 */
  function crossings(a, ra, b, rb) {
    const d = dist(a, b);
    if (d < 1e-9 || d > ra + rb || d < Math.abs(ra - rb)) return [];
    const v = (ra * ra - rb * rb + d * d) / (2 * d), h = Math.sqrt(Math.max(0, ra * ra - v * v)), ux = (b.x - a.x) / d, uy = (b.y - a.y) / d;
    const pts = [{ x: a.x + v * ux - h * uy, y: a.y + v * uy + h * ux }, { x: a.x + v * ux + h * uy, y: a.y + v * uy - h * ux }];
    return h < 1e-6 ? [pts[0]] : pts;
  }
  const rank = (solved) => (solved >= 5 ? 3 : solved >= 3 ? 2 : solved >= 1 ? 1 : 0);

  const api = { VP, VS, KM_PER_SECOND, SIZE, STATIONS, TOLERANCE, dist, reading, readings, distanceFromGap, goodSource, newCase, crossings, rank };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SeislocModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
