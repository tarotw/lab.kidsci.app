'use strict';
// 鯨鯊偵探的規則和數字：在鯨鯊游走前拍下「身分證區域」（水下快拍），把照片轉一轉對上資料庫的斑點，
// 再把牠出現過的地方連起來算距離（旅行地圖）。純函式，可以用 node 測，畫面在 spotid.js。
(function (root) {
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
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
  // 前七隻和舊版一樣；第八隻「安妮」是最後一關才第一次被拍到的新面孔
  const NAMES = [['小星', 'Star'], ['豆豆', 'Bean'], ['阿斑', 'Dot'], ['月光', 'Moon'], ['大吉', 'Lucky'], ['海寶', 'Pearl'], ['新面孔', 'Newcomer'], ['安妮', 'Anne']];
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
  const DATABASE = ['ws1', 'ws2', 'ws3', 'ws4', 'ws5', 'ws6'];   // 一開始資料庫裡有的六隻；ws7、ws8 是還沒登記的新面孔

  // ---------- 比對：把照片轉回去，斑點掉進資料庫的圈圈 ----------
  const SIZES = [0.8, 1, 1.25];
  const TOL = 0.075, MATCH = 0.85;         // 一顆斑點離多近算對上；對上幾成算同一隻
  // 照片＝資料庫的圖樣轉一個角度、放大或縮小；糊掉的照片會少幾顆小斑點
  function photo(id, { rot = 0, scale = 1, drop = 0 } = {}) {
    const c = Math.cos(rot), s = Math.sin(rot);
    return shark(id).spots.map((p, i) => ({ x: (p.x * c - p.y * s) * scale, y: (p.x * s + p.y * c) * scale, r: p.r * scale, i })).filter((p) => p.i < 3 || p.i >= 3 + drop);
  }
  function placed(photoSpots, angle, size) {
    const c = Math.cos(angle), s = Math.sin(angle);
    return photoSpots.map((p) => ({ x: (p.x * c - p.y * s) * size, y: (p.x * s + p.y * c) * size, r: p.r * size, i: p.i }));
  }
  function hits(photoSpots, candId, angle, size = 1) {
    const cand = shark(candId).spots;
    return placed(photoSpots, angle, size).map((p) => cand.some((q) => dist(p, q) < TOL));
  }
  const score = (photoSpots, candId, angle, size = 1) => { const h = hits(photoSpots, candId, angle, size); return h.filter(Boolean).length / h.length; };
  function bestAngle(photoSpots, candId, size = 1) {
    let best = { angle: 0, score: -1 };
    for (let d = 0; d < 360; d += 1.5) { const a = (d * Math.PI) / 180, sc = score(photoSpots, candId, a, size); if (sc > best.score) best = { angle: a, score: sc }; }
    return best;
  }
  const bestOverall = (photoSpots, candId) => SIZES.map((k) => ({ size: 1 / k, ...bestAngle(photoSpots, candId, 1 / k) })).sort((a, b) => b.score - a.score)[0];
  const inDatabase = (photoSpots, db = DATABASE) => db.some((id) => bestOverall(photoSpots, id).score >= MATCH);
  /** 像真的電腦一樣：比一比最大三顆斑點排成的三角形形狀，挑出最像的三隻（轉了、放大了，三角形的形狀都不變） */
  function rankCandidates(photoSpots, db = DATABASE, n = 3) {
    const sh = shape(big3(photoSpots));
    return db.map((id) => ({ id, gap: shapeGap(shape(big3(shark(id).spots)), sh) })).sort((a, b) => a.gap - b.gap).slice(0, n).map((c) => c.id);
  }

  // ---------- 水下快拍 ----------
  // 單位是「遊戲格」和秒。鯨鯊身長 BODY 格（scale 1 的時候）；頭在 +x，尾巴在 -x。
  const BODY = 250;
  const PATCH = { x: 0.2, y: -0.016, r: 0.11 };   // 身分證區域：左邊、鰓的後面、胸鰭上方（用身長當單位）
  const FRAME = 56;                                // 取景框的一半寬
  const FAR = 0.3;                                 // 身分證區域比取景框的 30% 還小 → 太遠、看不清楚
  const AIM = 0.72;                                // 身分證區域的中心離取景框中心多遠以內才算拍到
  const SHAKE = 900;                               // 按下快門時取景框移動得比這快 → 手晃了
  const GOOD = 0.5;                                // 照片分數到這裡才能用
  const SHARP = 0.72;                              // 照片分數低於這個，小斑點會糊掉幾顆
  const COOLDOWN = 0.5;
  const HINT_COST = 5, WRONG_COST = 5;             // 請隊長幫忙轉、或選錯候選，扣幾秒氧氣
  // 關卡：sharks 裡每隻都有好幾次「游過去」（pass），dir -1 往左游（給我們看左邊）、+1 往右游（看到的是右邊）
  const P = (dir, y, sMin, sMax, dur, delay, o = {}) => ({ dir, y, sMin, sMax, dur, delay, amp: 12, waves: 1, ph: 0, tilt: 0, ...o });
  const LEVELS = [
    { id: 'one', place: 'ningaloo', year: 2019, murk: 0.08, oxygen: 60, shots: 8, need: 1, plankton: 0.25,
      sharks: [{ id: 'ws1', roll: 0.6, start: 1.2, passes: [P(-1, 12, 0.55, 1.12, 10.5, 0), P(1, -24, 0.55, 0.95, 9, 2.5), P(-1, 30, 0.6, 1.05, 10, 2.5, { tilt: -0.12 })] }],
      bubbles: [] },
    { id: 'many', place: 'donsol', year: 2022, murk: 0.14, oxygen: 80, shots: 10, need: 2, plankton: 0.45,
      sharks: [
        { id: 'ws2', roll: -1.1, start: 0.6, passes: [P(1, -40, 0.5, 1.0, 9, 0), P(-1, 26, 0.6, 1.12, 10, 3.5), P(1, 60, 0.55, 0.9, 9, 3)] },
        { id: 'ws3', roll: 2.0, start: 3.2, passes: [P(-1, -70, 0.42, 0.66, 11, 0, { amp: 8 }), P(-1, 40, 0.6, 1.15, 9.5, 4), P(1, -30, 0.5, 1.0, 9, 3)] },
        { id: 'ws4', roll: -2.4, start: 8.5, passes: [P(1, 70, 0.55, 1.05, 9, 0), P(-1, -40, 0.62, 1.08, 9.5, 3.5, { tilt: 0.1 })] },
      ],
      bubbles: [{ x: -130, speed: 52, gap: 34, wob: 10, r: 11 }, { x: 150, speed: 60, gap: 40, wob: 8, r: 10 }] },
    { id: 'murky', place: 'cenderawasih', year: 2023, murk: 0.62, oxygen: 90, shots: 10, need: 2, plankton: 1,
      sharks: [
        { id: 'ws6', roll: 1.4, start: 0.8, passes: [P(-1, -20, 0.5, 0.86, 10.5, 0), P(1, 50, 0.55, 1.05, 9.5, 3), P(-1, 30, 0.6, 1.22, 10.5, 3)] },
        { id: 'ws7', roll: -0.9, start: 6, passes: [P(-1, 60, 0.6, 1.2, 10, 0, { tilt: -0.08 }), P(1, -50, 0.5, 0.9, 9.5, 3.5), P(-1, -10, 0.55, 1.18, 10, 3)] },
      ],
      bubbles: [{ x: 40, speed: 48, gap: 44, wob: 12, r: 12 }] },
    { id: 'anne', place: 'coiba', year: 2011, murk: 0.3, oxygen: 105, shots: 12, need: 3, plankton: 0.55,
      sharks: [
        { id: 'ws5', roll: 2.6, start: 0.5, passes: [P(-1, -30, 0.55, 1.1, 8.5, 0, { tilt: 0.28, waves: 1.5 }), P(1, 40, 0.5, 1.0, 8, 3), P(-1, 50, 0.6, 1.12, 8.5, 3, { tilt: -0.3 })] },
        { id: 'ws8', roll: -1.8, start: 4, passes: [P(1, -60, 0.5, 1.0, 8, 0, { tilt: 0.2 }), P(-1, 20, 0.62, 1.15, 8.5, 3, { tilt: -0.32, waves: 1.5 }), P(1, 70, 0.5, 0.95, 8, 3)] },
        { id: 'ws3', roll: 1.1, start: 9, passes: [P(-1, 70, 0.55, 1.1, 8.5, 0, { tilt: 0.34 }), P(1, -40, 0.5, 1.0, 8, 3), P(-1, -40, 0.6, 1.12, 8.5, 3, { tilt: 0.25 })] },
      ],
      bubbles: [{ x: -170, speed: 58, gap: 36, wob: 9, r: 11 }, { x: 60, speed: 54, gap: 40, wob: 11, r: 12 }, { x: 210, speed: 64, gap: 34, wob: 8, r: 10 }] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const SPAN = 460;   // 從畫面外 x = ±SPAN 游進來、游出去
  /** 第 t 秒，這隻鯨鯊在哪裡：x、y、scale（越大越近）、a（身體的角度）、dir（往哪邊游）、on（在不在畫面裡） */
  function pose(sh, t) {
    const total = sh.passes.reduce((k, p) => k + p.delay + p.dur, 0);
    let u = t - sh.start;
    if (u < 0) return { on: false };
    u %= total;
    for (let k = 0; k < sh.passes.length; k++) {
      const p = sh.passes[k];
      if (u < p.delay) return { on: false };
      u -= p.delay;
      if (u < p.dur) {
        const f = u / p.dur, w = 2 * Math.PI * p.waves;
        const s = p.sMin + (p.sMax - p.sMin) * Math.sin(Math.PI * f);
        const x = p.dir * (-SPAN + 2 * SPAN * f);
        const y = p.y + p.amp * Math.sin(w * f + p.ph) + p.tilt * (f - 0.5) * -2 * SPAN * p.dir;
        const vx = p.dir * 2 * SPAN, vy = p.amp * w * Math.cos(w * f + p.ph) - p.tilt * 2 * SPAN * p.dir;
        const a = Math.atan2(p.dir * vy, p.dir * vx);
        return { on: true, x, y, s, a, dir: p.dir, pass: k, f };
      }
      u -= p.dur;
    }
    return { on: false };
  }
  /** 鯨鯊身上的一點（用身長當單位）在畫面上的位置 */
  function toWorld(ps, lx, ly) {
    const L = BODY * ps.s, c = Math.cos(ps.a), sn = Math.sin(ps.a), u = ps.dir * lx * L, v = ly * L;
    return { x: ps.x + u * c - v * sn, y: ps.y + u * sn + v * c };
  }
  function toLocal(ps, X, Y) {
    const L = BODY * ps.s, c = Math.cos(ps.a), sn = Math.sin(ps.a), dx = X - ps.x, dy = Y - ps.y;
    const u = dx * c + dy * sn, v = -dx * sn + dy * c;
    return { x: u / (ps.dir * L), y: v / L };
  }
  const patchAt = (ps) => ({ ...toWorld(ps, PATCH.x, PATCH.y), r: PATCH.r * BODY * ps.s });
  /** 水越混、鯨鯊越遠，照片越看不清楚（1 = 很清楚） */
  const clarity = (s, murk) => clamp(1 - murk * (1.15 / s - 1), 0, 1);
  /** 其他潛水客吐出來的氣泡：一串一串往上飄 */
  function bubblesAt(lv, t) {
    const out = [];
    lv.bubbles.forEach((b, c) => {
      const H = 460;
      for (let k = 0; k * b.gap < H; k++) {
        const y = 230 - (((t * b.speed + k * b.gap) % H) + H) % H;
        const x = b.x + b.wob * Math.sin(t * 2.1 + k * 1.7 + c);
        out.push({ x, y, r: b.r * (0.55 + 0.45 * ((k * 7 + c * 3) % 5) / 4) * (1 + (230 - y) / 900) });
      }
    });
    return out;
  }
  /**
   * 按下快門：取景框的中心 (fx, fy)、移動速度 speed。done＝這次已經認出的鯨鯊。
   * 回傳 { ok, q, reason, id, part, clear }。reason：empty 只拍到海水、head/tail/fin/back 拍到別的地方、
   * right 右邊、bubble 氣泡擋住、shake 手晃、far 太遠、murky 水太混、aim 沒對準中間、again 剛剛認過了。
   */
  function grade(lv, t, fx, fy, speed = 0, done = []) {
    const poses = lv.sharks.map((sh) => ({ id: sh.id, sh, ps: pose(sh, t) })).filter((o) => o.ps.on);
    // 先找身分證區域在取景框裡的鯨鯊（近的擋住遠的）
    let pick = null;
    for (const o of poses) {
      const pa = patchAt(o.ps), e = Math.hypot(pa.x - fx, pa.y - fy) / FRAME;
      if (e <= AIM && (!pick || o.ps.s > pick.ps.s)) pick = { ...o, pa, e };
    }
    if (!pick) {
      let front = null;
      for (const o of poses) {
        const l = toLocal(o.ps, fx, fy), pad = (FRAME / (BODY * o.ps.s)) * 0.6;
        const inBody = (l.x / (0.56 + pad)) ** 2 + (l.y / (0.12 + pad)) ** 2 <= 1;
        if (inBody && (!front || o.ps.s > front.ps.s)) front = { ...o, l };
      }
      if (!front) return { ok: false, q: 0, reason: 'empty' };
      const l = front.l;
      const part = l.x > 0.34 ? 'head' : l.x < -0.12 ? 'tail' : l.y > 0.06 ? 'fin' : l.y < -0.1 ? 'back' : 'tail';
      return { ok: false, q: 0, reason: part, id: front.id };
    }
    const { ps, pa, e, id } = pick;
    if (ps.dir > 0) return { ok: false, q: 0, reason: 'right', id };
    const bub = bubblesAt(lv, t).some((b) => Math.hypot(b.x - pa.x, b.y - pa.y) < pa.r * 0.7 + b.r);
    if (bub) return { ok: false, q: 0, reason: 'bubble', id };
    if (speed > SHAKE) return { ok: false, q: 0, reason: 'shake', id };
    const ratio = pa.r / FRAME;
    const aim = clamp(1.15 - 0.9 * e, 0, 1);
    const size = clamp((ratio - 0.24) / 0.18, 0, 1);
    const clear = clarity(ps.s, lv.murk);
    const q = aim * size * clear;
    if (ratio < FAR) return { ok: false, q, reason: 'far', id };
    if (q < GOOD) { const low = Math.min(aim, size, clear); return { ok: false, q, reason: low === clear ? 'murky' : low === size ? 'far' : 'aim', id }; }
    if (done.includes(id)) return { ok: false, q, reason: 'again', id };
    return { ok: true, q, reason: 'ok', id, clear, drop: q < SHARP ? 4 : 0, rot: ps.a + (lv.sharks.find((s) => s.id === id).roll || 0) };
  }
  /** 三顆星：照片清楚（平均分數）、比對快（平均每張幾秒）、氧氣剩很多 */
  const STAR = { clear: 0.75, fast: 12, air: 0.3 };
  function stars({ avgQ = 0, avgMatch = 99, airLeft = 0 } = {}) {
    const got = { clear: avgQ >= STAR.clear, fast: avgMatch <= STAR.fast, air: airLeft >= STAR.air };
    return { ...got, n: Object.values(got).filter(Boolean).length };
  }
  /** 隊長示範：盯著還沒認出的、往左游的鯨鯊，把取景框移到牠的身分證區域，夠清楚就按快門 */
  function autopilot(lv, t, fx, fy, done = []) {
    let target = null, best = -1;
    for (const sh of lv.sharks) {
      if (done.includes(sh.id)) continue;
      const ps = pose(sh, t); if (!ps.on || ps.dir > 0) continue;
      const pa = patchAt(ps), k = clarity(ps.s, lv.murk) * ps.s;
      if (k > best) { best = k; target = pa; }
    }
    if (!target) return { tx: fx * 0.98, ty: fy * 0.98, snap: false };
    const g = grade(lv, t, target.x, target.y, 0, done);
    const near = Math.hypot(target.x - fx, target.y - fy) < 6;
    return { tx: target.x, ty: target.y, snap: near && g.ok && g.q >= 0.78 };
  }
  /** 從頭到尾跑一次（比對每張照片假設花 matchSec 秒）。回傳結果、剩的氧氣、用了幾張。 */
  function simulate(i, { matchSec = 4, dt = 1 / 30, speed = 520 } = {}) {
    const lv = level(i);
    let t = 0, air = lv.oxygen, shots = lv.shots, fx = 0, fy = 0, cool = 0;
    const done = [], qs = [];
    while (air > 0) {
      const ap = autopilot(lv, t, fx, fy, done);
      const dx = ap.tx - fx, dy = ap.ty - fy, d = Math.hypot(dx, dy), step = Math.min(d, speed * dt);
      if (d > 0) { fx += (dx / d) * step; fy += (dy / d) * step; }
      cool -= dt;
      if (ap.snap && cool <= 0) {
        cool = COOLDOWN; shots--;
        const g = grade(lv, t, fx, fy, 0, done);
        if (g.ok) { qs.push(g.q); done.push(g.id); t += matchSec; air -= matchSec; if (done.length >= lv.need) return { result: 'ok', air, airLeft: air / lv.oxygen, shots, done, avgQ: qs.reduce((a, b) => a + b, 0) / qs.length }; }
        if (shots <= 0) return { result: 'card', air, shots, done };
      }
      t += dt; air -= dt;
    }
    return { result: 'air', air: 0, shots, done };
  }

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
  const ANNE_KM = 20142, ANNE_DAYS = 841;   // 真的鯨鯊「安妮」：2011 年 9 月 16 日在巴拿馬科伊巴島裝上追蹤器，841 天游了約 20,142 公里（Guzman 等，2018）

  // ---------- 紀錄卡（都查證過） ----------
  const RECORDS = [
    { id: 'astro', tag: '2005' },        // 借用天文學比對星星的方法認鯨鯊（Arzoumanian 等）
    { id: 'code', tag: 'Ningaloo' },     // 寧格魯礁和鯨鯊游泳的規定：頭和身體 3 公尺、尾巴 4 公尺、不能用閃光燈
    { id: 'left', tag: 'Sharkbook' },    // 新的編號只從左邊的照片開
    { id: 'anne', tag: '2011-09-16' },   // 安妮在科伊巴島裝上衛星追蹤器
    { id: 'oblique', tag: '30°' },       // 斜著拍超過 30 度，電腦最常認不出來
  ];

  const api = { rng, clamp, big3, shape, shapeGap, SHARKS, shark, DATABASE, SIZES, TOL, MATCH, photo, placed, hits, score, bestAngle, bestOverall, inDatabase, rankCandidates,
    BODY, PATCH, FRAME, FAR, AIM, SHAKE, GOOD, SHARP, COOLDOWN, HINT_COST, WRONG_COST, LEVELS, level, SPAN, pose, toWorld, toLocal, patchAt, clarity, bubblesAt, grade, STAR, stars, autopilot, simulate,
    PLACES, EARTH_ROUND, km, JOURNEYS, journey, legs, totalKm, roundTo, ANNE_KM, ANNE_DAYS, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SpotidModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
