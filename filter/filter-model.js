'use strict';
// 鯨鯊實驗的規則和數字：濾食（大嘴吸塵器）和用斑點認身分（星空密碼）。純函式，可以直接用 node 測。
(function (root) {
  // ---------- 大嘴吸塵器 ----------
  const FLOW_LPS = 170;        // 一隻 6.2 公尺的鯨鯊在海面濾食，一小時約濾過 614 立方公尺海水 ≈ 每秒 170 公升（Motta 等，2010）
  const POOL_LITRES = 2500000; // 一座標準奧運泳池
  const TARGET = 60;           // 吃到幾份浮游生物算吃飽
  const SHIP_HIT = 8;          // 被船撞到掉幾份
  const SURFACE = 0, DEEP = 1; // 深度 0＝海面、1＝畫面最深
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // 浮游生物在靠近海面的地方最多，越深越少
  const planktonDensity = (depth) => 1 - 0.8 * clamp(depth, 0, 1);
  // 鯨鯊離海面太近時，會被經過的船撞到
  const shipDanger = (depth) => depth < 0.2;
  const litres = (openSeconds) => Math.round(FLOW_LPS * openSeconds);
  const poolHours = () => POOL_LITRES / (FLOW_LPS * 3600);
  function plasticNote(n) { return n === 0 ? 'none' : n <= 4 ? 'some' : 'many'; }

  // ---------- 星空密碼 ----------
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const big3 = (spots) => [...spots].sort((a, b) => b.r - a.r).slice(0, 3);
  // 三角形的「形狀」：三個邊由短到長，除以最長邊。旋轉、放大縮小都不會變
  function shape(tri) {
    const s = [dist(tri[0], tri[1]), dist(tri[1], tri[2]), dist(tri[2], tri[0])].sort((a, b) => a - b);
    return [s[0] / s[2], s[1] / s[2]];
  }
  const shapeGap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function makePattern(seed) {
    const r = rng(seed), spots = [];
    const far = (p, d) => spots.every((q) => dist(p, q) > d);
    let guard = 0;
    while (spots.length < 3 && guard++ < 500) { const p = { x: (r() * 2 - 1) * 0.58, y: (r() * 2 - 1) * 0.58, r: 0.1 + r() * 0.015 }; if (far(p, 0.42)) spots.push(p); }
    while (spots.length < 17 && guard++ < 4000) { const p = { x: (r() * 2 - 1) * 0.95, y: (r() * 2 - 1) * 0.95, r: 0.034 + r() * 0.022 }; if (far(p, 0.2)) spots.push(p); }
    return spots;
  }
  const NAMES = [['小星', 'Star'], ['豆豆', 'Bean'], ['阿斑', 'Dot'], ['月光', 'Moon'], ['大吉', 'Lucky']];
  // 挑種子：每隻的三角形形狀都要和別隻差得夠多，也不能太扁
  const SHARKS = (() => {
    const out = []; let seed = 11;
    while (out.length < NAMES.length) {
      const spots = makePattern(seed++); if (spots.length < 17) continue;
      const sh = shape(big3(spots));
      if (sh[0] < 0.38 || sh[1] > 0.93 || sh[1] - sh[0] < 0.1) continue;
      if (out.some((o) => shapeGap(o.shape, sh) < 0.17)) continue;
      out.push({ id: 'ws' + (out.length + 1), name: NAMES[out.length], spots, shape: sh });
    }
    return out;
  })();
  const shark = (id) => SHARKS.find((s) => s.id === id);
  // 把資料庫裡的圖樣轉成「照片」：轉一個角度、放大或縮小；糊掉的照片會少幾顆小斑點
  function photo(id, { rot = 0, scale = 1, drop = 0 } = {}) {
    const c = Math.cos(rot), s = Math.sin(rot), src = shark(id).spots;
    return src.map((p, i) => ({ x: (p.x * c - p.y * s) * scale, y: (p.x * s + p.y * c) * scale, r: p.r * scale, i })).filter((p) => p.i < 3 || p.i >= 3 + drop);
  }
  // 第幾回合的難度：先只旋轉，再加上遠近不同，最後照片還有點糊
  function round(n, r = Math.random, seen = []) {
    const pool = SHARKS.filter((s) => !seen.includes(s.id)), target = (pool.length ? pool : SHARKS)[Math.floor(r() * (pool.length || SHARKS.length))];
    const others = SHARKS.filter((s) => s.id !== target.id).sort(() => r() - 0.5).slice(0, 3);
    const candidates = [target, ...others].sort(() => r() - 0.5).map((s) => s.id);
    const rot = (0.6 + r() * 1.1) * (r() < 0.5 ? -1 : 1);
    return { target: target.id, candidates, rot, scale: n >= 1 ? (r() < 0.5 ? 0.72 : 1.18) : 1, drop: n >= 2 ? 4 : 0 };
  }
  // 把候選的三角形疊到照片的三角形上：最長邊對最長邊，回傳疊好後三個頂點和誤差
  function fit(candTri, photoTri) {
    const order = (t) => { const e = [[0, 1, 2], [1, 2, 0], [2, 0, 1]].map(([a, b, c]) => ({ a: t[a], b: t[b], c: t[c], d: dist(t[a], t[b]) })).sort((x, y) => y.d - x.d)[0]; return dist(e.a, e.c) < dist(e.b, e.c) ? [e.a, e.b, e.c] : [e.b, e.a, e.c]; };
    const A = order(candTri), B = order(photoTri);
    const k = dist(B[0], B[1]) / dist(A[0], A[1]), ang = Math.atan2(B[1].y - B[0].y, B[1].x - B[0].x) - Math.atan2(A[1].y - A[0].y, A[1].x - A[0].x);
    const c = Math.cos(ang), s = Math.sin(ang);
    const map = (p) => ({ x: B[0].x + ((p.x - A[0].x) * c - (p.y - A[0].y) * s) * k, y: B[0].y + ((p.x - A[0].x) * s + (p.y - A[0].y) * c) * k });
    return { scale: k, rot: ang, map, error: dist(map(A[2]), B[2]) / dist(B[0], B[1]) };
  }
  const sameShark = (candId, photoSpots) => fit(big3(shark(candId).spots), big3(photoSpots)).error < 0.06;

  const api = { FLOW_LPS, POOL_LITRES, TARGET, SHIP_HIT, SURFACE, DEEP, planktonDensity, shipDanger, litres, poolHours, plasticNote, rng, big3, shape, shapeGap, SHARKS, shark, photo, round, fit, sameShark };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FilterModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
