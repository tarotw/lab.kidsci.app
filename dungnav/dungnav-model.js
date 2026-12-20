// 糞金龜的星空導航——規則、數字、計分（純函式，可以用 node 測）。
// 玩法一「滾球回家」：糞金龜倒著推球，看不到前面；只能看天上的太陽、月光偏振、銀河，把天空對準跳舞時拍下的「天空快照」，滾直線離開糞堆。
// 玩法二「糞金龜研究站」：寶石光（結構色）、清道夫（100 個氮點搬家）、無人機（銀河光帶不怕晃）、角從哪裡來（翅膀的基因）。
// 數字都是遊戲設定，不是實測值；真實研究的數字寫在 config.js 的 limit。
(function (root) {
  'use strict';
  const TAU = Math.PI * 2, D2R = Math.PI / 180;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  // ---------- 亂數（固定種子，可以重做） ----------
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /** 一次抽一個數：把種子狀態放在 state 裡，step 才是純函式。 */
  function draw(s) { s.seed = (s.seed + 0x6D2B79F5) >>> 0; let t = s.seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

  // ---------- 玩法一：滾球回家 ----------
  const V = 1.2;            // 滾球速度（格／秒）
  const TURN = 1.9;         // 按住轉彎：每秒轉幾弧度（約 109°）
  const CATCH = 0.55;       // 小偷碰到你多近就搶走球
  const DANCE = 1.3;        // 跳舞（爬到球上看天空）要幾秒
  // cue：天上的線索。drift：球不圓、地不平，每秒亂轉最多幾度。thief：小偷（speed 格／秒，every 秒出來一隻，max 同時最多幾隻）。
  // rocks：小石頭（撞到會歪 35°–65°）；big：大石頭（撞到會從球上摔下來，要再跳一次舞）；clouds：雲遮住天空；dome：天文館換星空；limit：時間限制。
  const LEVELS = [
    { id: 'sun', cue: 'sun', R: 9, drift: 26, az: 300, thief: { speed: 0.72, every: 3.5, max: 2, from: 2.2 }, rocks: 4, big: 0, par: 11 },
    { id: 'moon', cue: 'pol', R: 10, drift: 38, az: 40, thief: { speed: 0.86, every: 3, max: 3, from: 2 }, rocks: 7, big: 0, par: 12 },
    { id: 'milky', cue: 'mw', R: 11, drift: 38, az: 130, thief: { speed: 0.88, every: 2.6, max: 3, from: 2 }, rocks: 6, big: 3, par: 14 },
    { id: 'cloud', cue: 'mw', R: 11, drift: 34, az: 220, thief: { speed: 0.88, every: 2.6, max: 3, from: 2 }, rocks: 6, big: 2, clouds: true, par: 15 },
    { id: 'dome', cue: 'mw', R: 12, drift: 40, az: 75, thief: null, rocks: 6, big: 2, dome: true, par: 15, limit: 30 },
  ];
  const PAR = LEVELS.map((l) => l.par);
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];
  /** 雲：每 7 秒有 2.6 秒遮住天空（第 3 秒開始）。 */
  function cloudCover(t) { if (t < 3) return 0; const k = (t - 3) % 7; return k < 0.5 ? k / 0.5 : k < 2.6 ? 1 : k < 3.1 ? 1 - (k - 2.6) / 0.5 : 0; }
  /** 天文館（Dacke 2013 南非約翰尼斯堡）：先放整片星空，再只留銀河，再只留 18 顆亮星（很難認），再回到只有銀河。 */
  const DOME = [[0, 'full'], [5, 'mw'], [11, 'stars'], [17, 'mw']];
  function domeShow(t) { let k = DOME[0][1]; for (const [t0, v] of DOME) if (t >= t0) k = v; return k; }
  /** 現在天上看得到什麼：kind = sun / pol / mw / full / stars；see 0–1（被雲遮住就變小）。 */
  function cue(lv, t) {
    const L = level(lv);
    if (L.dome) { const k = domeShow(t); return { kind: k, see: k === 'stars' ? 0.55 : 1 }; }
    const see = L.clouds ? 1 - cloudCover(t) : 1;
    return { kind: L.cue, see };
  }
  /** 小石頭、大石頭的位置（固定種子）：放在糞堆和終點之間，不會擋在起點。 */
  function world(lv) {
    const L = level(lv), r = rng(1000 + lv * 37), rocks = [];
    const n = L.rocks + L.big;
    for (let i = 0; i < n; i++) {
      const big = i >= L.rocks;
      let x = 0, y = 0;
      for (let k = 0; k < 30; k++) {
        const a = r() * TAU, d = 2.4 + r() * (L.R - 3.4);
        x = Math.sin(a) * d; y = Math.cos(a) * d;
        if (rocks.every((o) => Math.hypot(o.x - x, o.y - y) > 1.6)) break;
      }
      rocks.push({ x, y, r: big ? 0.5 : 0.28, big });
    }
    return rocks;
  }
  const WORLDS = LEVELS.map((_, i) => world(i));
  /** 開始：在糞堆旁邊做好球，先爬上球跳舞、拍天空快照（h0），然後往外滾。 */
  function start(lv, seed) {
    const L = level(lv), r = rng(seed ?? (lv * 7919 + 11));
    // 起點的方向：避開剛好正對大石頭的方向
    const a0 = r() * TAU;
    const x = Math.sin(a0) * 0.9, y = Math.cos(a0) * 0.9;
    return { lv, t: 0, x, y, x0: x, y0: y, h: a0, h0: a0, w: 0, wT: 0, wNext: 0, bias: 0, bNext: 0, len: 0, dance: DANCE, danceN: 1, slow: 0, hits: 0, bigHits: 0, cool: {}, thieves: [], nextThief: L.thief ? L.thief.from : 1e9, res: null, seed: (seed ?? (lv * 7919 + 11)) >>> 0, maxOff: 0, offSum: 0, steer: 0, path: [[x, y]] };
  }
  const radius = (s) => Math.hypot(s.x, s.y);
  /** 安全出口：只有朝天空快照的方向（左右 30° 內）滾出去才算安全；完全沒操作、被風吹出去的不算。 */
  const EXIT = 30;
  function exitOk(s) { return Math.abs(wrap(Math.atan2(s.x - s.x0, s.y - s.y0) - s.h0)) <= EXIT * D2R && s.steer >= 0.25; }
  /** 直直度：起點到現在的直線距離 ÷ 走過的路（1 = 完全直）。 */
  const straightness = (s) => (s.len > 0.05 ? Math.hypot(s.x - s.x0, s.y - s.y0) / s.len : 1);
  /** 偏了幾度（跟天空快照比）。 */
  const offDeg = (s) => Math.abs(wrap(s.h - s.h0)) / D2R;
  /**
   * 前進一小步。inp：turn（-1 往左、+1 往右，按住）、drag（拖天空轉了幾弧度，這一步用掉）。
   * 回傳新的狀態（path 陣列共用，只往後加）。
   */
  function step(prev, inp, dt, lv) {
    if (prev.res) return prev;
    const L = level(lv), s = { ...prev, cool: { ...prev.cool }, thieves: prev.thieves.map((o) => ({ ...o })) };
    s.t += dt;
    const turn = clamp(inp.turn || 0, -1, 1), drag = clamp(inp.drag || 0, -1, 1);
    if (s.dance > 0) {
      s.dance = Math.max(0, s.dance - dt);
      // 跳舞的時候可以轉身（爬在球上轉圈），決定要往哪裡滾
      s.h += turn * TURN * dt + drag;
      if (s.dance === 0 && s.danceN === 1) s.h0 = s.h;   // 第一次跳舞：拍下天空快照
    } else {
      // 球不圓、地不平：每 0.7 秒換一個亂轉的速度
      // 球不圓、地有坡：每 3.5 秒換一個「一直往同一邊歪」的偏向，再加上小小的亂晃
      if (s.t >= s.bNext) { s.bias = (draw(s) < 0.5 ? -1 : 1) * (0.6 + draw(s) * 0.4) * L.drift * D2R; s.bNext = s.t + 3.5; }
      if (s.t >= s.wNext) { s.wT = s.bias + (draw(s) * 2 - 1) * 0.5 * L.drift * D2R; s.wNext = s.t + 0.7; }
      s.w += (s.wT - s.w) * Math.min(1, dt * 3);
      s.h += s.w * dt + turn * TURN * dt + drag;
      s.steer += Math.abs(turn) * dt + Math.abs(drag) * 0.4;
      const v = V * (s.slow > 0 ? 0.45 : 1);
      s.slow = Math.max(0, s.slow - dt);
      const nx = s.x + Math.sin(s.h) * v * dt, ny = s.y + Math.cos(s.h) * v * dt;
      s.len += Math.hypot(nx - s.x, ny - s.y); s.x = nx; s.y = ny;
      // 撞到石頭
      const rocks = WORLDS[lv];
      for (let i = 0; i < rocks.length; i++) {
        const o = rocks[i], d = Math.hypot(s.x - o.x, s.y - o.y), reach = o.r + 0.4;
        if (d < reach && !(s.cool[i] > s.t)) {
          const sign = draw(s) < 0.5 ? -1 : 1;
          s.h += sign * (o.big ? 0.9 + draw(s) * 0.6 : 0.6 + draw(s) * 0.5);
          s.cool[i] = s.t + 1.2; s.hits++; s.slow = 0.5;
          const k = (reach - d) + 0.05; s.x += (s.x - o.x) / (d || 1) * k; s.y += (s.y - o.y) / (d || 1) * k;
          if (o.big) { s.dance = 0.9; s.danceN++; s.bigHits++; }
          s.lastHit = { t: s.t, big: o.big, i };
        }
      }
      if (s.path.length === 0 || Math.hypot(s.path[s.path.length - 1][0] - s.x, s.path[s.path.length - 1][1] - s.y) > 0.12) s.path.push([s.x, s.y]);
    }
    const off = offDeg(s); s.maxOff = Math.max(s.maxOff, s.dance > 0 ? 0 : off); s.offSum += off * dt;
    // 小偷：從糞堆出來，直直朝你的球跑過來
    if (L.thief) {
      const T = L.thief;
      if (s.t >= s.nextThief) {
        s.nextThief += T.every;
        if (s.thieves.filter((o) => !o.quit).length < T.max) { const a = draw(s) * TAU; s.thieves.push({ x: Math.sin(a) * 0.6, y: Math.cos(a) * 0.6, h: a, quit: false, id: Math.round(s.t * 100) }); }
      }
      const bx = s.x + Math.sin(s.h) * 0.42, by = s.y + Math.cos(s.h) * 0.42;
      for (const o of s.thieves) {
        if (o.quit) { // 追不到就回糞堆
          const d0 = Math.hypot(o.x, o.y); if (d0 > 0.3) { o.x -= o.x / d0 * 0.6 * dt; o.y -= o.y / d0 * 0.6 * dt; }
          continue;
        }
        const dx = bx - o.x, dy = by - o.y, d = Math.hypot(dx, dy);
        if (d < CATCH) { s.res = 'thief'; s.thief = o.id; break; }
        o.h = Math.atan2(dx, dy);
        o.x += dx / d * T.speed * dt; o.y += dy / d * T.speed * dt;
        if (d > 6.5) o.quit = true;
      }
    }
    if (!s.res && radius(s) >= L.R) s.res = exitOk(s) ? 'top' : 'lost';
    if (!s.res && L.limit && s.t >= L.limit) s.res = 'time';
    return s;
  }
  /** 隊長示範／自動過關：只看天空——看得到天空就把天空對回快照；看不到（雲）就不轉。 */
  function autopilot(s, lv) {
    const c = cue(lv, s.t);
    // 看得到前面的石頭就繞過去（石頭在右邊就往左轉）
    const fx = Math.sin(s.h), fy = Math.cos(s.h);
    for (const o of WORLDS[lv]) {
      const dx = o.x - s.x, dy = o.y - s.y, ahead = dx * fx + dy * fy, side = dx * fy - dy * fx;
      if (ahead > 0 && ahead < 1.7 && Math.abs(side) < o.r + 0.6) return { turn: side > 0 ? -1 : 1 };
    }
    if (c.see < 0.3) return { turn: 0 };
    return { turn: clamp(wrap(s.h0 - s.h) * 3.2, -1, 1) };
  }
  /** 星星：滾到安全的地方 1 顆；標準時間內 1 顆；直直度 80% 以上 1 顆。 */
  function stars(s, lv) {
    if (s.res !== 'top') return 0;
    return 1 + (s.t <= PAR[lv] ? 1 : 0) + (straightness(s) >= 0.8 ? 1 : 0);
  }

  // ---------- 玩法二之一：寶石光（結構色） ----------
  // 薄膜干涉的簡化：外殼裡一層一層透明的薄片（厚度 d、折射率 n），反射最強的波長 λ = 2 n d cos θt。
  const FILM = { n: 1.56, d: 186 };
  function lambdaAt(tiltDeg) {
    const st = Math.sin(clamp(tiltDeg, 0, 85) * D2R) / FILM.n;
    return 2 * FILM.n * FILM.d * Math.sqrt(1 - st * st);
  }
  /** 波長（奈米）變成顏色名稱：gold 金、green 綠、blue 藍。 */
  function colorName(lam) { return lam >= 545 ? 'gold' : lam >= 500 ? 'green' : 'blue'; }

  // ---------- 玩法二之二：清道夫（100 個氮點搬家，來自「養分搬運站」） ----------
  // 五個地方：S 地上的糞、B 埋進洞裡、M 土裡植物可以用、P 長進植物、L 被雨沖走（離開這塊地）。
  const N_TOTAL = 100, N_DAYS = 14, RAIN = [4, 5, 6, 10, 11];
  const N_RATE = { s2m: 0.04, rainS: 0.2, b2m: 0.3, m2p: 0.18, rainM: 0.06 };
  function uniform(seed, round, id) { let x = (Math.imul(seed, 0x9e3779b1) ^ Math.imul(round, 0x85ebca6b) ^ Math.imul(id + 1, 0xc2b2ae35)) >>> 0; x ^= x >>> 16; x = Math.imul(x, 0x7feb352d); x ^= x >>> 15; x = Math.imul(x, 0x846ca68b); x ^= x >>> 16; return (x >>> 0) / 4294967296; }
  function nStart(seed = 246) { return { day: 0, loc: Array(N_TOTAL).fill(0), seed, buried: 0, moved: [] }; }
  const nCount = (st) => [0, 1, 2, 3, 4].map((p) => st.loc.reduce((n, v) => n + (v === p), 0));
  /** 糞金龜把一塊糞埋進洞：地上的氮點最多 k 個搬進洞裡。 */
  function nBury(st, k = 4) {
    const loc = st.loc.slice(), moved = []; let n = 0;
    for (let id = 0; id < N_TOTAL && n < k; id++) if (loc[id] === 0) { loc[id] = 1; moved.push(id); n++; }
    return { ...st, loc, buried: st.buried + n, moved };
  }
  /** 過一天：分解、植物吸收；下雨天地上的糞和土裡的養分會被沖走一些。氮點只會搬家，不會變多變少。 */
  function nDay(st) {
    const day = st.day + 1, rain = RAIN.includes(day), loc = st.loc.slice(), moved = [];
    for (let id = 0; id < N_TOTAL; id++) {
      const u = uniform(st.seed, day, id), from = loc[id]; let to = from;
      if (from === 0) { if (rain && u < N_RATE.rainS) to = 4; else if (u > 1 - N_RATE.s2m) to = 2; }
      else if (from === 1) { if (u < N_RATE.b2m) to = 2; }
      else if (from === 2) { if (u < N_RATE.m2p) to = 3; else if (rain && u > 1 - N_RATE.rainM) to = 4; }
      if (to !== from) { loc[id] = to; moved.push({ id, from, to }); }
    }
    return { ...st, day, loc, moved, rain };
  }
  /** 同一批、同樣的天氣，只是沒有糞金龜埋糞：拿來比一比。 */
  function nRunNoBeetles(seed = 246) { let st = nStart(seed); for (let d = 0; d < N_DAYS; d++) st = nDay(st); return nCount(st); }
  const N_GOAL = 30;   // 植物要長到 30 個氮點以上才算過關

  // ---------- 收集卡 ----------
  const RECORDS = [
    { id: 'sun' }, { id: 'moon' }, { id: 'dance' }, { id: 'cap' }, { id: 'milky' },
    { id: 'fight' }, { id: 'gold' }, { id: 'clean' }, { id: 'drone' }, { id: 'horn' },
  ];

  const api = { EXIT, exitOk, LEVELS, PAR, V, TURN, CATCH, DANCE, DOME, level, cue, cloudCover, domeShow, world, WORLDS, start, step, autopilot, stars, straightness, offDeg, radius, wrap, rng,
    FILM, lambdaAt, colorName, N_TOTAL, N_DAYS, RAIN, N_RATE, N_GOAL, nStart, nBury, nDay, nCount, nRunNoBeetles, uniform, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DungnavModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
