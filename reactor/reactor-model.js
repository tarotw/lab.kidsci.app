'use strict';
// 原子能量屋的規則和數字：發射中子撞鈾原子、看連鎖反應、拖控制棒讓功率留在綠色區（原子能量屋），
// 再讓兩束質子在 27 公里的甜甜圈跑道上加速、在偵測器正中間對撞（超級甜甜圈跑道）。
// 決定性的：同一個種子（seed）跑出來的結果都一樣，可以用 node 測；畫面在 reactor.js。
(function (root) {
  // ---------- 亂數（有種子，測試時每次都一樣） ----------
  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // ---------- 原子能量屋：場地（遊戲格，不是公尺） ----------
  const CORE = { x0: -310, x1: 40, y0: -140, y1: 160 };       // 反應爐心
  const COLS = [-280, -222, -164, -106, -48, 10], ROWS = [-108, -50, 8, 66, 124];
  const ROD_X = [-251, -193, -135, -77, -19];                 // 五根控制棒在每兩排原子中間
  const ROD_W = 10, ROD_LEN = CORE.y1 - CORE.y0;              // 控制棒全部插下去剛好到底
  const ATOM_R = 15;
  const SPEED = 170;          // 中子飛行速度（遊戲格／秒）
  const REFL = 0.5;          // 中子撞到爐壁時被水和石墨牆彈回來的機會
  const RECHARGE = 0.35;      // 原子分裂後，後面的鈾補上來要幾秒（每顆球代表一大群鈾原子）
  const ROD_SPEED = 0.75;     // 控制棒每秒最多移動全長的幾成（機器推得動的速度）
  const RATE_FULL = 50;       // 每秒分裂 50 次＝功率 100%
  const HEAT_T = 1.2;         // 熱慢慢跟上功率（秒）
  const SRC_T = 1.2;          // 啟動中子源：每 1.2 秒放出一顆中子
  const MAX_N = 320;          // 畫面上最多幾顆中子
  const GUN = { x: -330, y: 10 };
  const SRC = { x: -164, y: -21 };  // 啟動中子源的位置（在兩顆原子中間）

  // 第 1 關：打鈾原子（沒有控制棒）；第 2–4 關：用控制棒讓「熱」留在綠色區
  const LEVELS = [
    { id: 'shoot', kind: 'shoot', shots: 8, need: 5 },
    { id: 'chain', kind: 'rod', lo: 30, hi: 70, red: 86, hold: 8, limit: 45, rod0: 1 },
    { id: 'peak', kind: 'rod', lo: 25, hi: 55, red: 88, hold: 16, limit: 50, rod0: 0.62, peak: true },
    { id: 'cp1', kind: 'rod', lo: 12, hi: 34, red: 50, hold: 12, limit: 50, rod0: 1, insert: true },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  /** 用電高峰：綠色區會跟著時間移動（早上少、傍晚大家回家煮飯看電視最多）。t 是「點亮」以後累積的秒數。 */
  function band(lv, t = 0) {
    if (!lv.peak) return { lo: lv.lo, hi: lv.hi };
    // 0–5 秒早上、5–11 秒慢慢變多、11 秒後傍晚尖峰、14 秒後夜深慢慢變少
    const k = t < 4 ? 0 : t < 10 ? (t - 4) / 6 : t < 14 ? 1 : Math.max(0.4, 1 - (t - 14) / 5);
    const shift = 25 * k;
    return { lo: lv.lo + shift, hi: lv.hi + shift };
  }

  function startCore(i, seed = 1) {
    const lv = level(i), R = rng(seed);
    const atoms = [];
    if (lv.kind === 'shoot') {
      // 散得很開的大鈾原子，慢慢飄
      const spots = [[-230, -80], [-110, -95], [-20, 20], [-200, 90], [-80, 100], [-150, 10]];
      for (const [x, y] of spots) atoms.push({ x, y, r: 22, cool: 0, vx: (R() - 0.5) * 36, vy: (R() - 0.5) * 36, split: false });
    } else {
      for (const x of COLS) for (const y of ROWS) atoms.push({ x, y, r: ATOM_R, cool: 0, vx: 0, vy: 0 });
    }
    return {
      lv: i, R, t: 0, atoms, neutrons: [], events: [],
      rod: lv.rod0 ?? 0, rodTo: lv.rod0 ?? 0,
      rate: 0, P: 0, T: 0, over: 0, dark: 0, lit: false, prog: 0, litT: 0, src: 0,
      shots: lv.shots || 0, used: 0, splits: 0, fis: 0, maxOver: 0, darkWarn: 0, done: false, result: null,
    };
  }
  function addNeutron(s, x, y, ang, kind = 'n') {
    if (s.neutrons.length >= MAX_N) return false;
    s.neutrons.push({ x, y, vx: Math.cos(ang) * SPEED, vy: Math.sin(ang) * SPEED, age: 0, kind });
    return true;
  }
  /** 第 1 關：從左邊的中子槍朝 (x, y) 發射一顆中子。 */
  function fire(s, x, y) {
    if (level(s.lv).kind !== 'shoot' || s.shots <= 0 || s.result) return false;
    s.shots--; s.used++;
    addNeutron(s, GUN.x, GUN.y, Math.atan2(y - GUN.y, x - GUN.x), 'gun');
    return true;
  }
  const rodBottom = (s) => CORE.y0 + s.rod * ROD_LEN;
  /** 往前算 dt 秒（會改 s）。input.rod：想要的控制棒深度（0 全部拉出、1 全部插入）。 */
  function step(s, input, dt) {
    const lv = level(s.lv);
    if (s.result) return s;
    s.t += dt;
    const R = s.R;
    // 控制棒：機器慢慢推到想要的深度
    if (lv.kind === 'rod') {
      if (input && Number.isFinite(input.rod)) s.rodTo = Math.min(1, Math.max(0, input.rod));
      const d = s.rodTo - s.rod, m = ROD_SPEED * dt;
      s.rod += Math.abs(d) <= m ? d : Math.sign(d) * m;
      // 啟動中子源
      s.src += dt;
      while (s.src >= SRC_T) { s.src -= SRC_T; addNeutron(s, SRC.x, SRC.y, R() * Math.PI * 2, 'src'); }
    }
    // 原子：補燃料、第 1 關的原子會飄
    for (const a of s.atoms) {
      if (a.cool > 0) a.cool = Math.max(0, a.cool - dt);
      if (lv.kind === 'shoot' && !a.split) {
        a.x += a.vx * dt; a.y += a.vy * dt;
        if (a.x < CORE.x0 + 40 || a.x > CORE.x1 - 30) a.vx = -a.vx;
        if (a.y < CORE.y0 + 30 || a.y > CORE.y1 - 30) a.vy = -a.vy;
      }
    }
    // 中子
    let fissions = 0;
    const rb = rodBottom(s);
    const kept = [];
    const born = [];
    for (const n of s.neutrons) {
      n.age += dt; n.x += n.vx * dt; n.y += n.vy * dt;
      let alive = true;
      // 撞到控制棒：被吸走
      if (lv.kind === 'rod' && n.y < rb && n.y > CORE.y0) {
        for (const rx of ROD_X) if (Math.abs(n.x - rx) < ROD_W / 2) { alive = false; s.events.push({ type: 'absorb', x: n.x, y: n.y }); break; }
      }
      // 撞到鈾原子：分裂！
      if (alive) {
        for (const a of s.atoms) {
          if (a.cool > 0 || a.split) continue;
          const dx = n.x - a.x, dy = n.y - a.y;
          if (dx * dx + dy * dy < a.r * a.r) {
            alive = false; fissions++; s.fis++;
            const k = R() < 0.5 ? 2 : 3;   // 每次放出 2 或 3 顆新中子
            for (let j = 0; j < k; j++) { const ang = R() * Math.PI * 2; born.push([a.x + Math.cos(ang) * (a.r + 2), a.y + Math.sin(ang) * (a.r + 2), ang]); }
            s.events.push({ type: 'fission', x: a.x, y: a.y, k, r: a.r });
            if (lv.kind === 'shoot') { a.split = true; s.splits++; } else a.cool = RECHARGE;
            break;
          }
        }
      }
      // 爐壁：一部分彈回來，其他跑掉
      if (alive && lv.kind === 'rod') {
        if (n.x < CORE.x0 || n.x > CORE.x1) { if (R() < REFL) { n.vx = -n.vx; n.x = Math.min(CORE.x1, Math.max(CORE.x0, n.x)); } else alive = false; }
        if (alive && (n.y < CORE.y0 || n.y > CORE.y1)) { if (R() < REFL) { n.vy = -n.vy; n.y = Math.min(CORE.y1, Math.max(CORE.y0, n.y)); } else alive = false; }
      } else if (alive && (n.x < CORE.x0 - 40 || n.x > CORE.x1 + 30 || n.y < CORE.y0 - 30 || n.y > CORE.y1 + 30)) alive = false;
      if (alive && n.age > 5) alive = false;
      if (alive) kept.push(n);
    }
    s.neutrons = kept;
    for (const [x, y, a] of born) addNeutron(s, x, y, a);
    // 功率＝每秒分裂幾次（平滑），熱慢慢跟上
    s.rate += (fissions / dt - s.rate) * Math.min(1, dt / 0.5);
    s.P = (s.rate / RATE_FULL) * 100;
    s.T += (s.P - s.T) * Math.min(1, dt / HEAT_T);
    judge(s, lv, dt);
    return s;
  }
  function judge(s, lv, dt) {
    if (lv.kind === 'shoot') {
      if (s.splits >= lv.need) { s.result = 'ok'; return; }
      if (s.shots <= 0 && s.neutrons.length === 0 && s.atoms.filter((a) => !a.split).length) s.result = 'empty';
      return;
    }
    const b = band(lv, s.litT);
    // 太熱：蒸氣壓力上升，安全閥噴氣，滿了就自動停機
    if (s.T > lv.red) s.over += dt * (0.32 + (s.T - lv.red) / 40);
    else s.over = Math.max(0, s.over - dt * 0.12);
    s.maxOver = Math.max(s.maxOver, s.over);
    if (s.over >= 1) { s.result = 'scram'; return; }
    const inBand = s.T >= b.lo && s.T <= b.hi;
    if (inBand) s.lit = true;
    if (s.lit) {
      s.litT += dt;
      if (inBand) s.prog += dt;
      // 電不夠：城市的燈一盞一盞熄掉
      if (s.T < b.lo - 6) { s.dark += dt; s.darkWarn = Math.max(s.darkWarn, s.dark); } else s.dark = Math.max(0, s.dark - dt * 2);
      if (s.dark >= 3) { s.result = 'dark'; return; }
    } else if (s.t > lv.limit) { s.result = 'cold'; return; }
    if (s.prog >= lv.hold) {
      if (!lv.insert) { s.result = 'ok'; return; }
      s.done = true;   // 芝加哥一號堆：撐夠了，要把鎘棒全部插回去停下來
      if (s.rod >= 0.98) s.result = 'ok';
    }
  }
  /** 隊長示範：看熱和它的變化，把控制棒推進拉出。 */
  function autopilot(s) {
    const lv = level(s.lv);
    if (lv.kind === 'shoot') {
      // 瞄準還沒分裂、離槍最近的那一顆，算它會飄到哪裡
      const left = s.atoms.filter((a) => !a.split);
      if (!left.length || s.neutrons.some((n) => n.kind === 'gun')) return null;
      const a = left.reduce((p, q) => (Math.hypot(q.x - GUN.x, q.y - GUN.y) < Math.hypot(p.x - GUN.x, p.y - GUN.y) ? q : p));
      const t = Math.hypot(a.x - GUN.x, a.y - GUN.y) / SPEED;
      return { fire: [a.x + a.vx * t, a.y + a.vy * t] };
    }
    if (s.done) return { rod: 1 };
    const b = band(lv, s.litT), target = (b.lo + b.hi) / 2;
    const trend = s.P - s.T;          // 功率比熱高＝熱還會往上
    const err = s.T - target + trend * 1.4;
    let rod = s.rod + err * 0.01;
    if (!s.lit && s.T < b.lo - 10 && s.P < b.lo) rod = Math.min(rod, s.rod - 0.05);
    // 不要一下子插太深：插過「剛剛好」那一點太多，連鎖反應會整個停下來
    return { rod: Math.min(0.8, Math.max(0.25, rod)) };
  }
  /** 星星：第 1 關看用了幾顆中子；其他關看安全閥有沒有噴氣、燈有沒有快熄。 */
  function stars(s) {
    const lv = level(s.lv);
    if (s.result !== 'ok') return 0;
    if (lv.kind === 'shoot') return s.used <= lv.need ? 3 : s.used <= lv.need + 2 ? 2 : 1;
    return s.maxOver < 0.25 && s.darkWarn < 1 ? 3 : s.maxOver < 0.7 && s.darkWarn < 2 ? 2 : 1;
  }
  /** 從頭到尾跑一次（測試用）：policy(s) 回傳 {rod} 或 {fire:[x,y]}。 */
  function simulate(i, policy, seed = 1, dt = 1 / 60, maxT = 120) {
    const s = startCore(i, seed);
    while (!s.result && s.t < maxT) {
      const inp = policy(s) || {};
      if (inp.fire) fire(s, inp.fire[0], inp.fire[1]);
      step(s, inp, dt); s.events.length = 0;
    }
    return s;
  }

  // ---------- 超級甜甜圈跑道（大型強子對撞機） ----------
  // 真的數字（查證過）：周長大約 27 公里（精確是 26,659 公尺）、在地下大約 100 公尺、磁鐵冷到 1.9 K（攝氏零下 271.3 度，比外太空還冷）、
  // 滿能量時質子每秒繞 11,245 圈、速度是光速的 99.9999991%；四個大偵測器 ATLAS、CMS、ALICE、LHCb；2012 年 7 月 4 日宣布發現希格斯粒子。
  const RING_KM = 27, DEPTH_M = 100, COLD_K = 1.9, SPACE_K = 2.7, LAPS_PER_S = 11245;
  const SPEEDS = ['90%', '99%', '99.9%', '99.99%', '99.999%', '99.9999%', '99.9999991%'];   // 一格一格加速（遊戲的設定）
  const TOP = SPEEDS.length - 1;
  const LAP = [7, 6, 5.2, 4.5, 3.9, 3.4, 3.0];   // 畫面上繞一圈要幾秒（遊戲的設定；真的是一秒一萬多圈）
  const RF = -Math.PI * 0.75, RF_W = 0.36;        // 加速站在左上方，左右各 0.36 弧度（大約 ±21°）
  const MISS_MAX = 3;                              // 空按 3 次，光束就跑歪了
  const DETECTORS = [
    { id: 'atlas', ang: Math.PI / 2 },
    { id: 'alice', ang: Math.PI },
    { id: 'cms', ang: -Math.PI / 2 },
    { id: 'lhcb', ang: 0 },
  ];
  const HIT_W = 0.42;                              // 對撞：兩束都在偵測器左右 0.42 弧度內（大約 ±24°）
  const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  function startRing() {
    return { phase: 'accel', blue: { a: Math.PI / 2 + 0.6, lv: 0, done: 0 }, red: { a: Math.PI / 2 - 0.6, lv: 0, done: 0 }, miss: 0, target: null, t: 0, result: null, hits: 0 };
  }
  /** 藍色順時針、紅色逆時針（畫面上 y 往下，所以角度變大是順時針）。 */
  function stepRing(r, dt) {
    r.t += dt;
    r.blue.a = wrapA(r.blue.a + (Math.PI * 2 / LAP[r.blue.lv]) * dt);
    r.red.a = wrapA(r.red.a - (Math.PI * 2 / LAP[r.red.lv]) * dt);
    for (const b of [r.blue, r.red]) b.done = Math.max(0, b.done - dt);
    return r;
  }
  const inRF = (b) => Math.abs(wrapA(b.a - RF)) <= RF_W;
  /** 按「加速」：在加速站裡的那一束（還沒到最快、這一圈還沒加過）加一格。回傳加到的是哪幾束；空按算一次失誤。 */
  function boost(r) {
    if (r.phase !== 'accel' || r.result) return { got: [], miss: false };
    const got = [];
    for (const k of ['blue', 'red']) { const b = r[k]; if (inRF(b) && b.lv < TOP && b.done <= 0) { b.lv++; b.done = 0.9; got.push(k); } }
    if (!got.length) { r.miss++; if (r.miss >= MISS_MAX) r.result = 'dump'; return { got, miss: true }; }
    if (r.blue.lv >= TOP && r.red.lv >= TOP) r.phase = 'collide';
    return { got, miss: false };
  }
  /** 選一個偵測器：控制室調整兩束的位置，讓它們剛好在那裡交會（兩束對稱地排在偵測器的兩邊）。 */
  function aim(r, id) {
    const d = DETECTORS.find((x) => x.id === id); if (!d || r.phase !== 'collide') return false;
    r.target = id;
    const off = Math.PI * 0.55;
    r.blue.a = wrapA(d.ang - off); r.red.a = wrapA(d.ang + off);
    return true;
  }
  /** 按「對撞」：兩束都在偵測器旁邊才撞得到；early 還沒到、late 已經錯過。 */
  function collide(r) {
    if (r.phase !== 'collide' || !r.target) return 'none';
    const d = DETECTORS.find((x) => x.id === r.target);
    const db = wrapA(r.blue.a - d.ang), dr = wrapA(r.red.a - d.ang);
    if (Math.abs(db) <= HIT_W && Math.abs(dr) <= HIT_W) { r.hits++; return 'ok'; }
    // 藍色順時針：還沒到時 db < 0
    return db < 0 && db > -Math.PI * 0.6 ? 'early' : 'late';
  }
  /** 希格斯粒子很少見：這裡設定 ATLAS 或 CMS 每次對撞有 1/3 的機會看到，第 3 次一定看到（遊戲的設定）。 */
  const higgsChance = (tries) => (tries >= 3 ? 1 : 1 / 3);

  const api = { rng, CORE, COLS, ROWS, ROD_X, ROD_W, ROD_LEN, ATOM_R, SPEED, REFL, RECHARGE, ROD_SPEED, RATE_FULL, HEAT_T, SRC_T, MAX_N, GUN, SRC, LEVELS, level, band, startCore, addNeutron, fire, rodBottom, step, autopilot, stars, simulate,
    RING_KM, DEPTH_M, COLD_K, SPACE_K, LAPS_PER_S, SPEEDS, TOP, LAP, RF, RF_W, MISS_MAX, DETECTORS, HIT_W, wrapA, startRing, stepRing, inRF, boost, aim, collide, higgsChance };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ReactorModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
