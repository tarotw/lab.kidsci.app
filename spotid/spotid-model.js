'use strict';
// 鯨鯊偵探的規則和數字：把照片轉一轉對上斑點（照片偵探），再把牠出現過的地方連起來算距離（旅行地圖）。純函式，可以用 node 測。
(function (root) {
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const big3 = (spots) => [...spots].sort((a, b) => b.r - a.r).slice(0, 3);
  function shape(tri) { const s = [dist(tri[0], tri[1]), dist(tri[1], tri[2]), dist(tri[2], tri[0])].sort((a, b) => a - b); return [s[0] / s[2], s[1] / s[2]]; }
  const shapeGap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  // 和「鯨鯊的大嘴和星空密碼」（filter）用同一套產生方法，所以小星、豆豆、阿斑、月光、大吉的斑點在兩個實驗裡一模一樣
  function makePattern(seed) {
    const r = rng(seed), spots = [];
    const far = (p, d) => spots.every((q) => dist(p, q) > d);
    let guard = 0;
    while (spots.length < 3 && guard++ < 500) { const p = { x: (r() * 2 - 1) * 0.58, y: (r() * 2 - 1) * 0.58, r: 0.1 + r() * 0.015 }; if (far(p, 0.42)) spots.push(p); }
    while (spots.length < 17 && guard++ < 4000) { const p = { x: (r() * 2 - 1) * 0.95, y: (r() * 2 - 1) * 0.95, r: 0.034 + r() * 0.022 }; if (far(p, 0.2)) spots.push(p); }
    return spots;
  }
  const NAMES = [['小星', 'Star'], ['豆豆', 'Bean'], ['阿斑', 'Dot'], ['月光', 'Moon'], ['大吉', 'Lucky'], ['海寶', 'Pearl'], ['新面孔', 'Newcomer']];
  const SHARKS = (() => {
    const out = []; let seed = 11;
    while (out.length < NAMES.length) {
      const spots = makePattern(seed++); if (spots.length < 17) continue;
      const sh = shape(big3(spots));
      if (out.length < 5) { if (sh[0] < 0.38 || sh[1] > 0.93 || sh[1] - sh[0] < 0.1) continue; if (out.some((o) => shapeGap(o.shape, sh) < 0.17)) continue; }
      out.push({ id: 'ws' + (out.length + 1), name: NAMES[out.length], spots, shape: sh });
    }
    return out;
  })();
  const shark = (id) => SHARKS.find((s) => s.id === id);
  const DATABASE = ['ws1', 'ws2', 'ws3', 'ws4', 'ws5', 'ws6'];   // 一開始資料庫裡有的六隻；ws7 是還沒登記的新面孔

  // ---------- 照片偵探 ----------
  const SIZES = [0.8, 1, 1.25];            // 照片可能拍得遠（小）、剛好、拍得近（大）
  const TOL = 0.075, MATCH = 0.85;         // 一顆斑點離多近算對上；對上幾成算同一隻
  // 照片＝資料庫的圖樣轉一個角度、放大或縮小；糊掉的照片會少幾顆小斑點
  function photo(id, { rot = 0, scale = 1, drop = 0 } = {}) {
    const c = Math.cos(rot), s = Math.sin(rot);
    return shark(id).spots.map((p, i) => ({ x: (p.x * c - p.y * s) * scale, y: (p.x * s + p.y * c) * scale, r: p.r * scale, i })).filter((p) => p.i < 3 || p.i >= 3 + drop);
  }
  // 玩家把照片轉 angle、縮放 size 倍之後，每顆斑點的位置
  function placed(photoSpots, angle, size) {
    const c = Math.cos(angle), s = Math.sin(angle);
    return photoSpots.map((p) => ({ x: (p.x * c - p.y * s) * size, y: (p.x * s + p.y * c) * size, r: p.r * size, i: p.i }));
  }
  // 對上了幾顆：照片上的每顆斑點，旁邊有沒有資料庫的斑點
  function hits(photoSpots, candId, angle, size) {
    const cand = shark(candId).spots;
    return placed(photoSpots, angle, size).map((p) => cand.some((q) => dist(p, q) < TOL));
  }
  const score = (photoSpots, candId, angle, size) => { const h = hits(photoSpots, candId, angle, size); return h.filter(Boolean).length / h.length; };
  // 這個大小下，轉到哪個角度對上最多
  function bestAngle(photoSpots, candId, size) {
    let best = { angle: 0, score: -1 };
    for (let d = 0; d < 360; d += 1.5) { const a = (d * Math.PI) / 180, sc = score(photoSpots, candId, a, size); if (sc > best.score) best = { angle: a, score: sc }; }
    return best;
  }
  const bestOverall = (photoSpots, candId) => SIZES.map((k) => ({ size: 1 / k, ...bestAngle(photoSpots, candId, 1 / k) })).sort((a, b) => b.score - a.score)[0];
  const inDatabase = (photoSpots, db = DATABASE) => db.some((id) => bestOverall(photoSpots, id).score >= MATCH);
  // 五個案件：誰、照片轉了多少、拍得遠近、糊不糊，還有潛水客在哪裡、哪一年拍的
  const CASES = [
    { shark: 'ws1', rot: 0.7, scale: 1, drop: 0, place: 'hualien', year: 2019 },
    { shark: 'ws4', rot: -1.9, scale: 1.25, drop: 0, place: 'maldives', year: 2023 },
    { shark: 'ws5', rot: 2.8, scale: 0.8, drop: 0, place: 'galapagos', year: 2012 },
    { shark: 'ws7', rot: 1.2, scale: 1, drop: 0, place: 'donsol', year: 2024 },
    { shark: 'ws2', rot: -0.6, scale: 1.25, drop: 4, place: 'ningaloo', year: 2022 },
  ];

  // ---------- 旅行地圖 ----------
  // 真的有鯨鯊出沒的地方（緯度、經度）
  const PLACES = {
    hualien: { lat: 24.0, lon: 121.7, name: ['台灣花蓮外海', 'Off Hualien, Taiwan'] },
    donsol: { lat: 12.9, lon: 123.6, name: ['菲律賓東索', 'Donsol, Philippines'] },
    cenderawasih: { lat: -2.5, lon: 135.0, name: ['印尼鳥頭灣', 'Cenderawasih Bay, Indonesia'] },
    ningaloo: { lat: -22.5, lon: 113.7, name: ['澳洲寧格魯礁', 'Ningaloo Reef, Australia'] },
    tofo: { lat: -23.9, lon: 35.6, name: ['莫三比克托佛', 'Tofo, Mozambique'] },
    mafia: { lat: -7.9, lon: 39.8, name: ['坦尚尼亞馬菲亞島', 'Mafia Island, Tanzania'] },
    seychelles: { lat: -4.6, lon: 55.5, name: ['塞席爾', 'Seychelles'] },
    maldives: { lat: 3.6, lon: 72.9, name: ['馬爾地夫', 'Maldives'] },
    coiba: { lat: 7.5, lon: -81.8, name: ['巴拿馬科伊巴島', 'Coiba Island, Panama'] },
    galapagos: { lat: 1.4, lon: -91.8, name: ['加拉巴哥群島', 'Galápagos Islands'] },
    hawaii: { lat: 19.5, lon: -156.0, name: ['夏威夷', 'Hawaii'] },
    mariana: { lat: 13.0, lon: 145.5, name: ['馬里亞納海溝附近', 'Near the Mariana Trench'] },
  };
  const EARTH_R = 6371, EARTH_ROUND = 40075;
  function km(a, b) {
    const A = PLACES[a], B = PLACES[b], R = Math.PI / 180, dLat = (B.lat - A.lat) * R, dLon = (B.lon - A.lon) * R;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(A.lat * R) * Math.cos(B.lat * R) * Math.sin(dLon / 2) ** 2;
    return 2 * EARTH_R * Math.asin(Math.sqrt(h));
  }
  // 三本旅行紀錄：哪一年在哪裡被拍到（紀錄是為了這個實驗編的，地點是真的）
  const JOURNEYS = [
    { shark: 'ws1', stops: [['hualien', 2019], ['donsol', 2020], ['cenderawasih', 2022], ['ningaloo', 2024]] },
    { shark: 'ws4', stops: [['tofo', 2018], ['mafia', 2019], ['seychelles', 2021], ['maldives', 2023]] },
    { shark: 'ws5', stops: [['coiba', 2011], ['galapagos', 2012], ['hawaii', 2012], ['mariana', 2013]] },
  ];
  const journey = (id) => JOURNEYS.find((j) => j.shark === id);
  const legs = (id) => { const s = journey(id).stops; return s.slice(1).map((p, i) => km(s[i][0], p[0])); };
  const totalKm = (id) => legs(id).reduce((a, b) => a + b, 0);
  const roundTo = (n, step = 100) => Math.round(n / step) * step;
  const ANNE_KM = 20142, ANNE_DAYS = 841;   // 真的鯨鯊「安妮」：2011 年在巴拿馬裝上追蹤器，841 天游了約 20,142 公里（Guzman 等，2018）

  const api = { rng, big3, SHARKS, shark, DATABASE, SIZES, TOL, MATCH, photo, placed, hits, score, bestAngle, bestOverall, inDatabase, CASES, PLACES, EARTH_ROUND, km, JOURNEYS, journey, legs, totalKm, roundTo, ANNE_KM, ANNE_DAYS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SpotidModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
