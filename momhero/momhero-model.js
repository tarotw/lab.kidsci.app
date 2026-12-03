'use strict';
// 媽媽是超級英雄的規則和數字：懷孕時子宮一個月一個月長大，把胃和腸擠開、壓到膀胱和肺（肚子裡的大搬家），
// 再當一天新手爸媽，照顧每 2–3 小時就要喝奶的寶寶（24 小時不打烊）。純函式，可以用 node 測，畫面在 momhero.js。
(function (root) {
  // ---------- 肚子裡的大搬家 ----------
  // 肚子是 8 欄 × 9 列的格子（第 0 列在最上面，貼著橫膈膜和肺；第 8 列在最下面，膀胱在這裡）。
  // 格子、器官的形狀和每個月長多大都是示意，不是真的尺寸。
  const COLS = 8, ROWS = 9;
  const key = (r, c) => r * COLS + c;
  const BLADDER = { r: 8, c: 3, w: 2, h: 1 };
  // 每個月子宮佔幾格：{列: 寬度}，左右對稱放在正中間。第 1 個月像拳頭，第 9 個月頂到肋骨下面。
  const UTERUS = [null,
    { 7: 2 },
    { 7: 2, 6: 2 },
    { 7: 4, 6: 2 },
    { 7: 4, 6: 4, 5: 2 },
    { 7: 4, 6: 4, 5: 4, 4: 2 },
    { 7: 4, 6: 6, 5: 6, 4: 4 },
    { 7: 6, 6: 6, 5: 6, 4: 6, 3: 4 },
    { 7: 6, 6: 6, 5: 6, 4: 6, 3: 6, 2: 4 },
    { 7: 6, 6: 6, 5: 6, 4: 6, 3: 6, 2: 6, 1: 4 },
  ];
  const utCache = [];
  /** 第 m 個月子宮佔的格子（Set of key）。 */
  function uterusCells(m) {
    m = Math.max(1, Math.min(9, m));
    if (utCache[m]) return utCache[m];
    const set = new Set();
    for (const [r, w] of Object.entries(UTERUS[m])) for (let c = 4 - w / 2; c < 4 + w / 2; c++) set.add(key(+r, c));
    return (utCache[m] = set);
  }
  /** 子宮最上面那一列（越小越高）。 */
  const uterusTop = (m) => Math.min(...Object.keys(UTERUS[Math.max(1, Math.min(9, m))]).map(Number));
  // 可以拖的器官：胃（只能待在上面四列，因為連著食道）、四段腸子。膀胱固定在最下面，不能搬。
  const PIECES = {
    st: { w: 2, h: 2, kind: 'stomach', maxRow: 3 },
    i1: { w: 2, h: 2, kind: 'gut' },
    i2: { w: 2, h: 1, kind: 'gut' },
    i3: { w: 1, h: 2, kind: 'gut' },
    i4: { w: 1, h: 2, kind: 'gut' },
  };
  const IDS = Object.keys(PIECES);
  function cellsOf(id, r, c) { const p = PIECES[id], out = []; for (let dr = 0; dr < p.h; dr++) for (let dc = 0; dc < p.w; dc++) out.push(key(r + dr, c + dc)); return out; }
  // 沒懷孕時的位置：腸子塞在肚子中間和下面，胃在左上（畫面右上）。
  const HOME = { st: [1, 5], i1: [5, 3], i2: [4, 2], i3: [6, 1], i4: [2, 3] };
  // 每個月膀胱被壓的程度：懷孕初期和最後幾個月最常跑廁所，中期子宮往上長出骨盆，比較好一點。
  const BLADDER_PRESS = [0, 1.5, 1.7, 1.8, 1.0, 1.0, 1.1, 1.4, 1.7, 2.0];
  // 寶寶每秒從媽媽身上拿走多少鈣、鐵（遊戲單位）：越後面拿越多。真的鈣在懷孕後期送得最多。
  const CA_USE = [0, 0.8, 0.9, 1.0, 1.6, 2.0, 2.6, 3.4, 4.0, 4.6];
  const FE_USE = [0, 0.6, 0.7, 0.8, 1.6, 2.0, 2.4, 3.0, 3.4, 3.8];
  const FOODS = {
    milk: { ca: 28, fe: 0 },     // 🥛 牛奶
    fish: { ca: 22, fe: 6 },     // 🐟 帶骨小魚
    greens: { ca: 12, fe: 14 },  // 🥬 深綠色蔬菜
    meat: { ca: 0, fe: 28 },     // 🥩 紅肉
    candy: { ca: 0, fe: 0, junk: true }, // 🍭 糖果：沒有鈣也沒有鐵
  };
  const LANES = 6;     // 食物出現的位置：左邊三格、右邊三格
  const LEVELS = [
    { id: 'early', m0: 1, m1: 3, dur: 7, fe: false, foods: ['milk', 'fish', 'greens'], junk: 0, spawn: 2.4, life: 4.6, ca0: 80, fe0: 80, start: HOME },
    { id: 'middle', m0: 4, m1: 6, dur: 8, fe: true, foods: ['milk', 'fish', 'greens', 'meat'], junk: 0, spawn: 2.0, life: 4.4, ca0: 75, fe0: 75,
      start: { st: [1, 5], i1: [5, 0], i2: [4, 2], i3: [7, 6], i4: [2, 3] } },
    { id: 'late', m0: 7, m1: 9, dur: 9, fe: true, foods: ['milk', 'fish', 'greens', 'meat'], junk: 0.18, spawn: 1.7, life: 4.2, ca0: 75, fe0: 75,
      start: { st: [1, 5], i1: [2, 0], i2: [2, 3], i3: [4, 0], i4: [6, 7] } },
    { id: 'marathon', m0: 1, m1: 9, dur: 4.4, fe: true, foods: ['milk', 'fish', 'greens', 'meat'], junk: 0.2, spawn: 1.45, life: 3.8, ca0: 70, fe0: 70, start: HOME },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  const WARN = 2.2;           // 下個月要長到哪裡，提早幾秒閃給你看
  const TOILET = 0.9;         // 跑一趟廁所要幾秒
  // 舒服度每秒掉多少（遊戲的設定）
  const D = { gut: 4, stomach: 5.5, burnTop: 1.2, lungCell: 0.4, lungHigh: 0.6, bladder: 8, ca: 5, fe: 5, candy: 6, regen: 3, bladderFill: 3.2 };
  const SMALL = ['lung', 'stomachTop'];   // 小小的不舒服（喘、一點點胃灼熱）：沒有大問題時，媽媽還是會慢慢恢復

  // 簡單的亂數（同一個 seed 每次結果都一樣，方便測試）
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  function start(i, seed = 1) {
    const lv = level(i), pos = {};
    for (const id of IDS) pos[id] = [...lv.start[id]];
    return { lv: i, t: 0, month: lv.m0, comfort: 100, bl: 30, ca: lv.ca0, fe: lv.fe0, pos, foods: [], nextFood: 0.8, fid: 0, toilet: 0, trips: 0, eaten: 0, junk: 0, moves: 0, squeezed: {}, recent: {}, total: {}, done: null, rand: rng(seed), burned: false };
  }
  const total = (lv) => (lv.m1 - lv.m0 + 1) * lv.dur;
  const monthAt = (lv, t) => Math.min(lv.m1, lv.m0 + Math.floor(t / lv.dur));
  /** 離下個月還有幾秒（最後一個月回傳 Infinity）。 */
  function untilNext(s) { const lv = level(s.lv); if (s.month >= lv.m1) return Infinity; return (s.month - lv.m0 + 1) * lv.dur - s.t; }
  function occupied(s, except) {
    const set = new Set();
    for (const id of IDS) if (id !== except) for (const k of cellsOf(id, ...s.pos[id])) set.add(k);
    set.add(key(BLADDER.r, BLADDER.c)); set.add(key(BLADDER.r, BLADDER.c + 1));
    return set;
  }
  /** 器官被子宮壓到了沒有。 */
  function isSqueezed(s, id, month = s.month) { const u = uterusCells(month); return cellsOf(id, ...s.pos[id]).some((k) => u.has(k)); }
  /** 可不可以把器官放到 (r, c)（左上角）：不能超出肚子、不能疊在別的器官或子宮上；胃只能在上面四列。 */
  function canPlace(s, id, r, c) {
    const p = PIECES[id];
    if (r < 0 || c < 0 || r + p.h > ROWS || c + p.w > COLS) return 'out';
    if (p.maxRow !== undefined && r + p.h - 1 > p.maxRow) return 'low';
    const occ = occupied(s, id), u = uterusCells(s.month);
    for (const k of cellsOf(id, r, c)) { if (u.has(k)) return 'uterus'; if (occ.has(k)) return 'full'; }
    return 'ok';
  }
  function move(s, id, r, c) {
    const why = canPlace(s, id, r, c);
    if (why !== 'ok') return why;
    const was = s.pos[id];
    if (was[0] === r && was[1] === c) return 'same';
    s.pos[id] = [r, c]; s.moves++;
    return 'ok';
  }
  /** 有幾格器官頂在最上面一列（壓到橫膈膜和肺）。 */
  function topCells(s) { let n = 0; for (const id of IDS) for (const k of cellsOf(id, ...s.pos[id])) if (k < COLS) n++; return n; }
  /** 現在每秒掉多少舒服度，分成原因。 */
  function drains(s) {
    const lv = level(s.lv), d = {};
    for (const id of IDS) if (isSqueezed(s, id)) { const k = PIECES[id].kind; d[k] = (d[k] || 0) + D[k]; }
    if (s.pos.st[0] === 0 && !d.stomach) d.stomachTop = D.burnTop;         // 胃被推到最上面：有一點胃灼熱
    const lung = topCells(s) * D.lungCell + (uterusTop(s.month) <= 1 ? D.lungHigh : 0);
    if (lung) d.lung = lung;                                                 // 肺被往上頂：喘
    if (s.bl >= 100) d.bladder = D.bladder;
    if (s.ca <= 0) d.ca = D.ca;
    if (lv.fe && s.fe <= 0) d.fe = D.fe;
    return d;
  }
  /** 往前算 dt 秒，回傳這段時間發生的事情（events）。 */
  function step(s, dt) {
    const ev = [];
    if (s.done) return ev;
    const lv = level(s.lv);
    s.t += dt;
    const m = monthAt(lv, s.t);
    if (m !== s.month) {
      s.month = m; ev.push({ e: 'month', m });
      for (const id of IDS) if (isSqueezed(s, id)) { ev.push({ e: 'squeeze', id }); if (id === 'st') s.burned = true; }
    }
    // 膀胱：一直在裝尿，子宮壓得越用力裝得越快；去廁所就清空
    if (s.toilet > 0) { s.toilet = Math.max(0, s.toilet - dt); s.bl = Math.max(0, s.bl - dt * 120); }
    else s.bl = Math.min(100, s.bl + dt * D.bladderFill * BLADDER_PRESS[s.month]);
    // 寶寶從媽媽身上拿鈣和鐵
    s.ca = Math.max(0, s.ca - dt * CA_USE[s.month]);
    if (lv.fe) s.fe = Math.max(0, s.fe - dt * FE_USE[s.month]);
    // 舒服度
    const d = drains(s);
    let sum = 0, big = false;
    for (const [k, v] of Object.entries(d)) { sum += v; if (!SMALL.includes(k)) big = true; const c = k === 'stomachTop' ? 'stomach' : k; s.recent[c] = (s.recent[c] || 0) + v * dt; s.total[c] = (s.total[c] || 0) + v * dt; }
    for (const k of Object.keys(s.recent)) s.recent[k] *= Math.exp(-dt / 4);
    s.comfort = Math.min(100, s.comfort - sum * dt + (big ? 0 : D.regen * dt));
    if (d.stomach || d.stomachTop) s.burned = true;
    // 食物：一個一個出現，過一陣子沒吃就消失
    for (let i = s.foods.length - 1; i >= 0; i--) if (s.t - s.foods[i].t0 > lv.life) { ev.push({ e: 'gone', f: s.foods[i] }); s.foods.splice(i, 1); }
    s.nextFood -= dt;
    if (s.nextFood <= 0) {
      s.nextFood = lv.spawn * (0.8 + 0.4 * s.rand());
      if (s.foods.length < 3) {
        const used = new Set(s.foods.map((f) => f.lane));
        const free = Array.from({ length: LANES }, (_, i) => i).filter((i) => !used.has(i));
        const lane = free[Math.floor(s.rand() * free.length)];
        const kind = s.rand() < lv.junk ? 'candy' : pickFood(s, lv);
        const f = { id: ++s.fid, kind, lane, t0: s.t };
        s.foods.push(f); ev.push({ e: 'food', f });
      }
    }
    if (s.comfort <= 0) { s.comfort = 0; s.done = 'fail'; s.cause = mainCause(s); ev.push({ e: 'fail', cause: s.cause }); }
    else if (s.t >= total(lv)) { s.t = total(lv); s.done = 'win'; ev.push({ e: 'win', stars: stars(s) }); }
    return ev;
  }
  // 比較缺哪一種，就比較常出現能補那一種的食物（但還是有一點隨機）
  function pickFood(s, lv) {
    const list = lv.foods.filter((k) => lv.fe || FOODS[k].ca > 0);
    const want = !lv.fe || s.rand() < 0.5 ? 'ca' : 'fe';
    const good = list.filter((k) => FOODS[k][want] >= 12);
    const pool = s.rand() < 0.7 && good.length ? good : list;
    return pool[Math.floor(s.rand() * pool.length)];
  }
  /** 吃東西：ok、junk（糖果）、full（胃被擠扁，吃不下）、gone（已經不見了）。 */
  function eat(s, fid) {
    const i = s.foods.findIndex((f) => f.id === fid);
    if (i < 0 || s.done) return 'gone';
    const f = s.foods[i], F = FOODS[f.kind];
    if (isSqueezed(s, 'st')) return 'full';
    s.foods.splice(i, 1);
    if (F.junk) { s.junk++; s.comfort = Math.max(0.1, s.comfort - D.candy); s.recent.candy = (s.recent.candy || 0) + D.candy; s.total.candy = (s.total.candy || 0) + D.candy; return 'junk'; }
    s.ca = Math.min(100, s.ca + F.ca); s.fe = Math.min(100, s.fe + F.fe); s.eaten++;
    return 'ok';
  }
  function toilet(s) { if (s.toilet > 0 || s.done) return false; s.toilet = TOILET; s.trips++; return true; }
  function mainCause(s) { let best = 'gut', v = -1; for (const [k, x] of Object.entries(s.recent)) if (x > v) { v = x; best = k; } return best; }
  const stars = (s) => (s.comfort >= 60 ? 3 : s.comfort >= 30 ? 2 : 1);

  /** 器官最好的新位置：不能壓到現在和下個月的子宮、少頂到肺、胃別頂到最上面。找不到就回傳 null。 */
  function bestSpot(s, id, ahead = true) {
    const p = PIECES[id], lv = level(s.lv);
    const next = ahead && s.month < lv.m1 ? uterusCells(s.month + 1) : null;
    const next2 = ahead && s.month + 1 < lv.m1 ? uterusCells(s.month + 2) : null;
    let best = null, bs = Infinity;
    const [r0, c0] = s.pos[id];
    for (let r = 0; r + p.h <= ROWS; r++) for (let c = 0; c + p.w <= COLS; c++) {
      if (canPlace(s, id, r, c) !== 'ok') continue;
      const cells = cellsOf(id, r, c);
      let score = cells.filter((k) => k < COLS).length * 3 + (id === 'st' && r === 0 ? 4 : 0);
      if (next) score += cells.filter((k) => next.has(k)).length * 20;
      if (next2) score += cells.filter((k) => next2.has(k)).length * 4;
      score += (Math.abs(r - r0) + Math.abs(c - c0)) * 0.05;
      if (score < bs) { bs = score; best = [r, c]; }
    }
    return best;
  }
  /** 隊長的做法：先救被擠到（或下個月會被擠到）的器官，再吃有用的食物，膀胱七分滿就去廁所。回傳一個動作或 null。 */
  function autopilot(s) {
    if (s.done) return null;
    const lv = level(s.lv), soon = untilNext(s) < 3.5 && s.month < lv.m1;
    for (const id of IDS) {
      const now = isSqueezed(s, id), later = soon && isSqueezed(s, id, s.month + 1);
      if (!now && !later) continue;
      const to = bestSpot(s, id);
      if (to && (to[0] !== s.pos[id][0] || to[1] !== s.pos[id][1])) return { a: 'move', id, r: to[0], c: to[1] };
    }
    if (s.bl >= 70 && s.toilet <= 0) return { a: 'toilet' };
    if (!isSqueezed(s, 'st')) for (const f of s.foods) {
      const F = FOODS[f.kind];
      if (F.junk) continue;
      if ((F.ca >= 10 && s.ca < 82) || (lv.fe && F.fe >= 10 && s.fe < 82)) return { a: 'eat', fid: f.id };
    }
    return null;
  }
  function act(s, a) { if (!a) return null; if (a.a === 'move') return move(s, a.id, a.r, a.c); if (a.a === 'eat') return eat(s, a.fid); if (a.a === 'toilet') return toilet(s); return null; }
  /** 從頭玩到尾：policy(s, dt) 每一小步可以做 0 或 1 個動作。 */
  function simulate(i, policy, seed = 1, dt = 1 / 30) {
    const s = start(i, seed);
    for (let k = 0; k < 60 * 60 * 3 && !s.done; k++) { const a = policy(s, dt); if (a) act(s, a); step(s, dt); }
    return s;
  }

  // ---------- 24 小時不打烊 ----------
  // 單位是「遊戲小時」：寶寶大約每 2–3 小時餓一次（新生兒一天喝 8–12 次奶），會用暗號告訴你要什麼，太久沒人理就大哭。
  const DAY = { hours: 24, startHour: 8, hourSec: 2.8 };
  const B = {
    hungerRate: 28, cue: 60, cry: 85,          // 每小時餓多少；到 60 出現「找奶」暗號，到 85 大哭
    sleepyRate: 34, sleepyDown: 60,            // 醒著時每小時睏多少；睡著時每小時恢復多少
    wetCry: 0.7,                               // 尿布濕了多久（小時）沒換會大哭
    feedH: 0.5, diaperH: 0.2, rockH: 0.35, wrongH: 0.15,   // 每件事要花多少時間
    cost: { feed: 5, bottle: 4, diaper: 2, rock: 3, wrong: 3 },  // 每件事要花多少力氣
    awake: 2.5, night: 5, cryDuty: 7,           // 照顧的人每小時掉多少力氣；夜裡更累；寶寶哭更累
    sleep: { mom: 10, dad: 11 },                 // 去睡覺的人每小時恢復多少（媽媽身體還在恢復，慢一點）
    e0: { mom: 60, dad: 70 }, bottles: 2,      // 一開始的力氣；媽媽事先擠好、爸爸可以餵的奶瓶
  };
  const isNight = (h) => { const clock = (DAY.startHour + h) % 24; return clock >= 22 || clock < 6; };
  function dayStart(seed = 1) {
    const r = rng(seed);
    return { h: 0, hunger: 40, sleepy: 20, asleep: false, wet: false, wetAt: 0.6 + r(), wetT: 0, onDuty: 'mom', E: { ...B.e0 }, bottles: B.bottles, busy: null, feeds: 0, early: 0, swaps: 0, wrong: 0, cries: 0, crying: false, done: null, rand: r, log: [] };
  }
  /** 寶寶現在需要什麼：hungry、wet、sleepy 或 null（都很好）。餓了先餵，再換尿布，最後才哄睡。 */
  function need(d) {
    if (d.asleep) return null;
    if (d.hunger >= B.cue) return 'hungry';
    if (d.wet) return 'wet';
    if (d.sleepy >= B.cue) return 'sleepy';
    return null;
  }
  const cryingNow = (d) => !d.asleep && (d.hunger >= B.cry || d.sleepy >= B.cry || (d.wet && d.wetT >= B.wetCry));
  /** 照顧寶寶：feed、diaper、rock。回傳 ok、early（在大哭前就看懂暗號）、wrong（做錯了）、busy、nobottle。 */
  function care(d, what) {
    if (d.done) return 'done';
    if (d.busy) return 'busy';
    const who = d.onDuty, crying = cryingNow(d);
    let ok;
    if (what === 'feed') {
      if (who === 'dad' && d.bottles <= 0) return 'nobottle';
      ok = d.hunger >= 40;
    } else if (what === 'diaper') ok = d.wet;
    else if (what === 'rock') ok = !d.asleep && d.sleepy >= 50 && d.hunger < B.cue && !d.wet;
    else return 'bad';
    if (!ok) { d.busy = { what: 'wrong', left: B.wrongH, tried: what }; d.E[who] -= B.cost.wrong; d.wrong++; return 'wrong'; }
    const dur = what === 'feed' ? B.feedH : what === 'diaper' ? B.diaperH : B.rockH;
    const cost = what === 'feed' ? (who === 'dad' ? B.cost.bottle : B.cost.feed) : B.cost[what === 'diaper' ? 'diaper' : 'rock'];
    if (what === 'feed' && who === 'dad') d.bottles--;
    d.E[who] -= cost; d.busy = { what, left: dur };
    if (!crying) d.early++;
    return crying ? 'ok' : 'early';
  }
  function finishCare(d, what) {
    if (what === 'feed') { d.hunger = 0; d.feeds++; d.wet = false; d.wetAt = d.h + 0.4 + d.rand() * 1.0; d.sleepy = Math.max(d.sleepy, 45); }
    else if (what === 'diaper') { d.wet = false; d.wetT = 0; if (d.wetAt <= d.h) d.wetAt = d.h + 1.2 + d.rand(); }
    else if (what === 'rock') { d.asleep = true; }
  }
  function swap(d) { if (d.done || d.busy) return false; d.onDuty = d.onDuty === 'mom' ? 'dad' : 'mom'; d.swaps++; return true; }
  /** 往前算 hrs 個遊戲小時。 */
  function dayStep(d, hrs) {
    const ev = [];
    if (d.done) return ev;
    d.h += hrs;
    if (d.busy) { d.busy.left -= hrs; if (d.busy.left <= 0) { const w = d.busy.what; d.busy = null; if (w !== 'wrong') finishCare(d, w); ev.push({ e: 'did', what: w }); } }
    d.hunger = Math.min(100, d.hunger + hrs * B.hungerRate);
    if (d.asleep) { d.sleepy = Math.max(0, d.sleepy - hrs * B.sleepyDown); if (d.hunger >= B.cue || (d.wet && d.wetT > 0.3)) { d.asleep = false; ev.push({ e: 'wake' }); } }
    else if (!(d.busy && d.busy.what === 'feed')) d.sleepy = Math.min(100, d.sleepy + hrs * B.sleepyRate);
    if (!d.wet && d.h >= d.wetAt) { d.wet = true; d.wetT = 0; ev.push({ e: 'wet' }); }
    if (d.wet) d.wetT += hrs;
    const crying = cryingNow(d) && !d.busy;
    if (crying && !d.crying) { d.cries++; ev.push({ e: 'cry' }); }
    d.crying = crying;
    for (const who of ['mom', 'dad']) {
      if (who === d.onDuty) d.E[who] -= hrs * ((isNight(d.h) ? B.night : B.awake) + (crying ? B.cryDuty : 0));
      else d.E[who] = Math.min(100, d.E[who] + hrs * B.sleep[who] * (crying ? 0.3 : 1));   // 寶寶在哭，睡覺的人也睡不好
    }
    if (d.E[d.onDuty] <= 0) { d.E[d.onDuty] = 0; d.done = 'fail'; d.cause = d.swaps ? 'tired' : 'alone'; ev.push({ e: 'fail', cause: d.cause }); }
    else if (d.h >= DAY.hours) { d.h = DAY.hours; d.done = 'win'; ev.push({ e: 'win' }); }
    return ev;
  }
  /** 隊長的做法：看暗號做對的事；值班的人累了就換人；夜裡讓爸爸用奶瓶餵，媽媽多睡一點。 */
  function dayAuto(d) {
    if (d.done || d.busy) return null;
    const other = d.onDuty === 'mom' ? 'dad' : 'mom', n = need(d);
    if (d.E[d.onDuty] < 28 && d.E[other] > d.E[d.onDuty] + 12) return 'swap';
    if (n === 'hungry') { if (d.onDuty === 'dad' && d.bottles <= 0 && d.E.mom > 12) return 'swap'; return 'feed'; }
    if (n === 'wet') return 'diaper';
    if (n === 'sleepy') return 'rock';
    return null;
  }
  function daySim(policy, seed = 1, hrs = 1 / 60) {
    const d = dayStart(seed);
    for (let k = 0; k < 24 * 60 * 3 && !d.done; k++) { const a = policy(d); if (a === 'swap') swap(d); else if (a) care(d, a); dayStep(d, hrs); }
    return d;
  }

  // ---------- 紀錄卡 ----------
  const CARDS = ['grow', 'burn', 'pee', 'heart', 'brain', 'night'];

  const api = { SMALL, COLS, ROWS, key, BLADDER, UTERUS, uterusCells, uterusTop, PIECES, IDS, cellsOf, HOME, BLADDER_PRESS, CA_USE, FE_USE, FOODS, LANES, LEVELS, level, WARN, TOILET, D, rng, start, total, monthAt, untilNext, occupied, isSqueezed, canPlace, move, topCells, drains, step, eat, toilet, mainCause, stars, bestSpot, autopilot, act, simulate,
    DAY, B, isNight, dayStart, need, cryingNow, care, swap, dayStep, dayAuto, daySim, CARDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MomheroModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
