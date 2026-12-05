'use strict';
// 牛頓抓偽幣的規則和數字：在皇家鑄幣廠用秤（重量）、放大鏡（邊緣齒痕）、水槽（排開多少水＝體積，阿基米德的方法）、敲敲聽（聲音）
// 分出真假硬幣（抓偽幣），再磨一面凹面鏡，做出不會有彩色邊的牛頓反射望遠鏡（磨鏡片）。純函式，可以用 node 測，畫面在 coinhunt.js。
(function (root) {
  // ---------- 抓偽幣 ----------
  // 標準硬幣：一先令銀幣（純度 92.5% 的銀，約 6.0 公克）、一基尼金幣（22K 金，約 8.4 公克）。密度單位 g/cm³。
  const STD = {
    shilling: { mass: 6.0, rho: 10.4 },
    guinea: { mass: 8.4, rho: 17.8 },
  };
  const vol0 = (kind) => STD[kind].mass / STD[kind].rho;
  // 假幣的材料（遊戲的設定，密度是常見的數字）
  const RHO = { pewter: 7.6, copper: 9.0, silver: 10.4, lead: 11.3 };
  // 允許的誤差：秤 ±4%，水槽 ±6%（真的硬幣每一枚本來就差一點點）
  const TOL = { scale: 0.04, tank: 0.06 };
  // 每一種檢查要花幾秒（硬幣放上去、指針或水面停下來）
  const TEST_TIME = { scale: 0.6, edge: 0.4, tank: 0.9, ring: 0.25 };
  const ARRIVE = 0.55;   // 下一枚硬幣從輸送帶滑進來要幾秒
  const HEARTS = 3;      // 信用：抓錯（放走假幣或冤枉真幣）3 次就失敗
  const TOOLS = ['scale', 'edge', 'tank', 'ring'];

  // 關卡：每一關多一種騙術、多一個工具；最後一關是 1698–1699 年的偽幣之王查洛納。
  // mix：[幣種, 類型, 幾枚]；patience：每一枚可以檢查幾秒（輸送帶會把它推走，沒分好就當作「放行」）；par：拿第三顆星的總時間。
  const LEVELS = [
    { id: 'clip', tools: ['scale'], patience: 9, par: 28, mix: [['shilling', 'real', 5], ['shilling', 'clip', 3]] },
    { id: 'edge', tools: ['scale', 'edge'], patience: 9, par: 40, mix: [['shilling', 'real', 5], ['shilling', 'clip', 2], ['shilling', 'shave', 3]] },
    { id: 'water', tools: ['scale', 'edge', 'tank'], patience: 9, par: 52, mix: [['shilling', 'real', 4], ['shilling', 'plated', 3], ['shilling', 'cast', 2], ['shilling', 'shave', 1]] },
    { id: 'rush', tools: ['scale', 'edge', 'tank', 'ring'], patience: 4.6, par: 44, mix: [['shilling', 'real', 5], ['shilling', 'clip', 1], ['shilling', 'shave', 2], ['shilling', 'plated', 2], ['shilling', 'cast', 2]] },
    { id: 'chaloner', tools: ['scale', 'edge', 'tank', 'ring'], patience: 4.6, par: 55, mix: [['shilling', 'real', 3], ['guinea', 'real', 3], ['guinea', 'gilt', 3], ['guinea', 'cast', 1], ['shilling', 'plated', 2], ['shilling', 'clip', 1], ['shilling', 'shave', 1]] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  // 每一種假幣：用什麼檢查抓得到（由 read() 算出來，這裡只是說明）
  // clip 剪邊：輕、邊被剪掉、體積小｜shave 輕輕磨邊：重量和體積都還在誤差內，只有齒痕被磨掉｜
  // cast 錫鉛鑄的：一樣大但輕很多，敲起來悶悶的｜plated 銅心鍍銀：重量對，但比較「胖」，排開的水比較多｜
  // gilt 鍍金的銀（假基尼）：重量對，體積大很多｜（基尼的 cast 是鍍金的鉛：一樣大但輕）

  /** 可以重來的亂數（mulberry32）。 */
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  /** 做一枚硬幣。mass 公克、vol 立方公分、edge 邊緣（reeded 齒痕完整／smooth 磨平／clipped 被剪）、ring 聲音（clear 清脆／dull 悶）、
   *  dia 直徑（和標準比）、thick 厚度（和標準比，畫圖用）、tint 顏色的小差別（畫圖用）。 */
  function makeCoin(kind, type, r) {
    const S = STD[kind], v0 = vol0(kind), wob = (k) => (r() - 0.5) * 2 * k;
    let mass, vol, edge = 'reeded', ring = 'clear', dia = 1, tint = 0;
    if (type === 'real') { mass = S.mass * (1 + wob(0.015)); vol = mass / S.rho; }
    else if (type === 'clip') { const f = 0.72 + r() * 0.12; mass = S.mass * f; vol = mass / S.rho; edge = 'clipped'; dia = Math.sqrt(f); }
    else if (type === 'shave') { const f = 0.968 + r() * 0.012; mass = S.mass * f; vol = mass / S.rho; edge = 'smooth'; dia = Math.sqrt(f); }
    else if (type === 'cast') { const rho = kind === 'guinea' ? RHO.lead : RHO.pewter; vol = v0 * (1 + wob(0.01)); mass = vol * rho; ring = 'dull'; tint = -1; }
    else if (type === 'plated') { mass = S.mass * (1 + wob(0.012)); vol = mass / RHO.copper; tint = 1; }
    else if (type === 'gilt') { mass = S.mass * (1 + wob(0.012)); vol = mass / RHO.silver; tint = 1; }
    else throw new RangeError('type');
    const thick = vol / v0 / (dia * dia);
    return { kind, type, mass, vol, edge, ring, dia, thick, tint };
  }
  /** 一關的硬幣，洗牌；第一枚一定是真的（先看看標準長什麼樣子），而且同一種假幣不會連續出現超過兩枚。 */
  function makeCoins(i, seed = 1) {
    const r = rng(seed * 9973 + i * 131 + 7), list = [];
    for (const [kind, type, n] of level(i).mix) for (let k = 0; k < n; k++) list.push([kind, type]);
    for (let tries = 0; tries < 200; tries++) {
      for (let k = list.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [list[k], list[j]] = [list[j], list[k]]; }
      const okFirst = list[0][1] === 'real';
      let okRun = true; for (let k = 2; k < list.length; k++) if (list[k][1] !== 'real' && list[k][1] === list[k - 1][1] && list[k][1] === list[k - 2][1]) okRun = false;
      if (okFirst && okRun) break;
    }
    return list.map(([kind, type], n) => ({ id: n, ...makeCoin(kind, type, r) }));
  }
  const isFake = (c) => c.type !== 'real';
  /** 用一種工具檢查一枚硬幣，回傳讀數和「在標準範圍內嗎」。 */
  function read(c, tool) {
    const S = STD[c.kind];
    if (tool === 'scale') { const dev = c.mass / S.mass - 1; return { tool, v: c.mass, std: S.mass, dev, ok: Math.abs(dev) <= TOL.scale }; }
    if (tool === 'tank') { const v0 = vol0(c.kind), dev = c.vol / v0 - 1; return { tool, v: c.vol, std: v0, dev, ok: Math.abs(dev) <= TOL.tank }; }
    if (tool === 'edge') return { tool, v: c.edge, ok: c.edge === 'reeded' };
    if (tool === 'ring') return { tool, v: c.ring, ok: c.ring === 'clear' };
    throw new RangeError('tool');
  }
  /** 密度＝重量 ÷ 體積（秤和水槽都量過才算得出來）。 */
  const density = (c) => c.mass / c.vol;
  /** 這一種假幣，哪些工具抓得到（給隊長解釋「應該用什麼」）。 */
  function catchers(c) { return TOOLS.filter((t) => !read(c, t).ok); }

  function start(i, seed = 1) {
    level(i);
    return { lv: i, seed, coins: makeCoins(i, seed), i: 0, t: 0, ct: 0, gap: ARRIVE, hearts: HEARTS, busy: null, tests: {}, res: null, reason: null, caught: 0, sorted: [], events: [] };
  }
  const coinNow = (s) => s.coins[Math.min(s.i, s.coins.length - 1)];
  const canAct = (s) => !s.res && s.gap <= 0;
  /** 往前算 dt 秒：硬幣滑進來、檢查做完、時間到就被輸送帶推走（當作放行）。 */
  function step(s, dt) {
    if (s.res) return s;
    s.t += dt;
    if (s.gap > 0) { s.gap -= dt; if (s.gap <= 0) { s.gap = 0; s.events.push({ e: 'arrive', coin: coinNow(s) }); } return s; }
    if (s.busy) {
      s.busy.t -= dt;
      if (s.busy.t <= 0) { const rd = read(coinNow(s), s.busy.tool); s.tests[s.busy.tool] = rd; s.events.push({ e: 'test', tool: s.busy.tool, read: rd }); s.busy = null; }
    }
    s.ct += dt;
    if (s.ct >= level(s.lv).patience) sortCoin(s, 'accept', true);
    return s;
  }
  /** 動作：{test: 'scale'|'edge'|'tank'|'ring'} 或 {sort: 'accept'|'reject'}。做得到就回傳 true。 */
  function act(s, a) {
    if (!canAct(s)) return false;
    if (a.test) {
      if (!level(s.lv).tools.includes(a.test) || s.busy || s.tests[a.test]) return false;
      s.busy = { tool: a.test, t: TEST_TIME[a.test], max: TEST_TIME[a.test] };
      s.events.push({ e: 'testStart', tool: a.test });
      return true;
    }
    if (a.sort === 'accept' || a.sort === 'reject') { sortCoin(s, a.sort, false); return true; }
    return false;
  }
  function sortCoin(s, choice, timeout) {
    const c = coinNow(s), fake = isFake(c), correct = (choice === 'reject') === fake;
    const rec = { id: c.id, type: c.type, kind: c.kind, choice, correct, timeout, tests: Object.keys(s.tests) };
    s.sorted.push(rec);
    if (!correct) { s.hearts--; s.reason = fake ? (timeout ? 'late' : 'pass') : 'wrong'; s.last = { coin: c, reason: s.reason }; }
    else if (fake) s.caught++;
    s.events.push({ e: 'sort', coin: c, choice, correct, timeout, fake });
    s.i++; s.tests = {}; s.busy = null; s.ct = 0; s.gap = ARRIVE;
    if (s.hearts <= 0) { s.res = 'fail'; s.events.push({ e: 'fail', reason: s.reason }); }
    else if (s.i >= s.coins.length) { s.res = 'win'; s.events.push({ e: 'win' }); }
  }
  const fakesIn = (s) => s.coins.filter(isFake).length;
  /** 星星：過關 1 顆；一次都沒抓錯 1 顆；在標準時間內 1 顆。 */
  function stars(s) {
    if (s.res !== 'win') return 0;
    return 1 + (s.hearts === HEARTS ? 1 : 0) + (s.t <= level(s.lv).par ? 1 : 0);
  }
  /** 隊長示範：只看讀數（不偷看答案）。有一項不對就沒收；要做的檢查都通過就放行。 */
  function plan(i) {
    const tools = level(i).tools;
    if (tools.includes('ring')) return ['ring', 'edge', 'tank'];
    if (tools.includes('tank')) return ['edge', 'scale', 'tank'];
    return tools.slice();
  }
  function autopilot(s) {
    if (!canAct(s) || s.busy) return null;
    for (const t in s.tests) if (!s.tests[t].ok) return { sort: 'reject' };
    const next = plan(s.lv).find((t) => !s.tests[t]);
    return next ? { test: next } : { sort: 'accept' };
  }

  // ---------- 磨鏡片：牛頓的反射望遠鏡 ----------
  // 單位是畫面上的「格」（1 格≈0.024 公分，鏡筒 630 格≈15 公分）；折射率故意放大顏色的差別，讓彩色的邊看得出來。
  const N = { r: 1.50, g: 1.52, b: 1.55 };
  const COLORS = ['r', 'g', 'b'];
  const LENS = { short: 450, long: 1600, D: 120 };
  const TUBE = { mirrorX: 380, flatX: -250, r: 60 };   // 主鏡在右邊，平面副鏡在鏡筒前面
  const FOCUS_TARGET = TUBE.mirrorX - TUBE.flatX;      // 630 格
  const FOCUS_TOL = 40;
  const CM_PER_UNIT = 15 / FOCUS_TARGET;
  const GRIND = { coarse: 0.0016, fine: 0.0005, switchAt: 1.1, holdCoarse: 0.35, holdFine: 0.1 };
  /** 玻璃透鏡：每種顏色的光折射得不一樣，焦點不在同一個地方（藍光比較近、紅光比較遠）。 */
  const lensFocus = (f0, c) => f0 * (N.g - 1) / (N[c] - 1);
  /** 在離透鏡 x 的地方，每種顏色的光糊成多大的圈圈（角度：除以焦距，鏡筒越長、彩色的邊看起來越小）。 */
  function lensBlur(x, f0, D = LENS.D) {
    const out = {};
    for (const c of COLORS) { const f = lensFocus(f0, c); out[c] = (D / 2) * Math.abs(x - f) / f / f0 * 1000; }
    return out;
  }
  const worst = (b) => Math.max(b.r, b.g, b.b);
  /** 找最清楚的位置（每個顏色的圈圈裡最大的那個最小）。 */
  function lensBest(f0, D = LENS.D) {
    let bx = f0, bw = Infinity;
    for (let x = f0 * 0.85; x <= f0 * 1.15; x += f0 / 2000) { const w = worst(lensBlur(x, f0, D)); if (w < bw) { bw = w; bx = x; } }
    return { x: bx, blur: bw };
  }
  /** 凹面鏡：反射時每種顏色的角度都一樣，所以焦點只有一個。sag＝鏡面中間磨下去多深（格），焦距 f＝r²／(4×sag)。 */
  const mirrorFocus = (sag, r = TUBE.r) => (sag > 0 ? (r * r) / (4 * sag) : Infinity);
  const sagFor = (f, r = TUBE.r) => (r * r) / (4 * f);
  /** 磨一下：dist＝摩擦的距離（格）。先粗磨、快到了換細砂（每格磨得比較少）。 */
  function grind(sag, dist) {
    let left = dist, s = sag;
    while (left > 0) {
      const rate = s < GRIND.switchAt ? GRIND.coarse : GRIND.fine, need = s < GRIND.switchAt ? (GRIND.switchAt - s) / rate : Infinity, d = Math.min(left, need);
      s += d * rate; left -= d; if (d === need) s = GRIND.switchAt + 1e-9;
    }
    return s;
  }
  /** 按住「磨」dt 秒（不能拖的時候用）。 */
  const grindHold = (sag, dt) => sag + dt * (sag < GRIND.switchAt ? GRIND.holdCoarse : GRIND.holdFine);
  /** 焦點落在平面副鏡上嗎：'far' 還沒磨夠（焦點在鏡筒外面）、'ok'、'over' 磨過頭（焦點太近）。 */
  function mirrorState(sag) {
    const f = mirrorFocus(sag);
    if (f > FOCUS_TARGET + FOCUS_TOL) return 'far';
    if (f < FOCUS_TARGET - FOCUS_TOL) return 'over';
    return 'ok';
  }
  /** 從副鏡看到的星星糊成多大（反射鏡：所有顏色一樣大）。 */
  function mirrorBlur(sag, D = TUBE.r * 2) {
    const f = mirrorFocus(sag);
    if (!isFinite(f)) return 60;
    return Math.min(60, (D / 2) * Math.abs(FOCUS_TARGET - f) / f / FOCUS_TARGET * 1000);
  }

  // 收集卡
  const RECORDS = [{ id: 'clippers' }, { id: 'recoin' }, { id: 'archimedes' }, { id: 'chaloner' }, { id: 'telescope' }];

  const api = {
    STD, RHO, TOL, TEST_TIME, ARRIVE, HEARTS, TOOLS, LEVELS, level, rng, makeCoin, makeCoins, isFake, read, density, catchers, vol0,
    start, coinNow, canAct, step, act, stars, plan, autopilot, fakesIn,
    N, COLORS, LENS, TUBE, FOCUS_TARGET, FOCUS_TOL, CM_PER_UNIT, GRIND, lensFocus, lensBlur, lensBest, worst, mirrorFocus, sagFor, grind, grindHold, mirrorState, mirrorBlur,
    RECORDS,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CoinhuntModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
