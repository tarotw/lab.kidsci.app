// 長頸鹿的血壓挑戰——規則和數字（純函式，可以用 node 測）。
// 單位：公尺、秒、mmHg（毫米汞柱）；「頭暈」「腦脹」是 0–1 的遊戲數字。
// 核心：腦的血壓 B = 心臟的血壓 H − ρgh（h＝頭比心臟高幾公尺，往上為正）− 護腦網。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const G = 9.81, MMHG = 133.322;
  const RHO = 1050, RHO_W = 1000;          // 血液、水的密度（kg/m³，代表值）
  /** 頭比心臟高 h 公尺時，液柱讓頭那裡的壓力改變多少（mmHg；頭高＝負、頭低＝正）。 */
  const colMmHg = (h, rho = RHO) => -rho * G * h / MMHG;
  /** 同上，單位 kPa（舊實驗用的單位）。 */
  const colKPa = (h, rho = RHO) => -rho * G * h / 1000;
  const K = RHO * G / MMHG;                 // 每公尺 ≈ 77 mmHg

  // ---------- 身體（遊戲設定） ----------
  const BRAIN_SET = 100;   // 心臟想讓腦得到的血壓
  const HMIN = 110, HMAX = 300;  // 心臟的血壓最低、最高
  const RATE = 60;         // 心臟每秒最多改變 60 mmHg（跟不上太快的動作）
  const GAIN = 3;          // 心臟往目標靠近的快慢
  const SHIELD = 70;       // 護腦網（奇蹟網＋頸靜脈瓣膜＋小動脈收緊）最多擋 70 mmHg
  const SHIELD_T = 0.2;    // 開關要 0.2 秒
  const LO = 60, HI = 170; // 腦的安全範圍
  const STAND = 1.6, TOP = 2.3, BOTTOM = -1.5, WATER = -1.3;   // 頭比心臟高幾公尺
  const HEAD_V = 1.3;      // 按鈕／鍵盤移動頭的速度（m/s）
  const DRAG_V = 3.6;      // 用手指拖，最快 3.2 m/s（太快會出事）
  const DECAY = 0.45;      // 回到安全範圍，頭暈／腦脹每秒消退
  const HUMAN = 93;        // 人的平均動脈血壓（約，mmHg）
  const LOOK = 1.2, BLIND = 0.6;  // 頭高過 1.2 m 看得到獅子；低於 0.6 m 看不到
  const SWING_LOW = -0.2, SWING_DOWN = 3.5, SWING_UP = 2.6;
  const RUN_V = 7, RUN_A = 5;
  const OK_T = 1;          // 抬頭後站穩 1 秒才算喝完
  const LEG = 1.9;         // 蹄比心臟低 1.9 m

  // ---------- 關卡 ----------
  const LEVELS = [
    { id: 'leaves', T: 40, leaves: [2.0, 0.3, 2.2, -0.5, 2.1], cap: 1.0, shield: false, par: 24, star3: 'fast' },
    { id: 'drink', T: 45, drink: 4, cap: 1.2, shield: true, par: 18, star3: 'fast' },
    { id: 'lion', T: 60, drink: 9, cap: 1.2, shield: true, lion: 0.15, star3: 'calm' },
    { id: 'neck', T: 40, cap: 1.2, shield: true, neck: { hits: 3, rivalP: 3.8, wind: 0.9 }, star3: 'clean' },
    { id: 'study', T: 80, run: 45, drink: 8, cap: 1.2, shield: true, lion: 0.18, gulp: 25, star3: 'green' },
  ];
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];
  /** 心臟想要的血壓（受最低／最高限制；喝水的時候研究發現血壓又會升回來）。 */
  function heartTarget(h, extra = 0) { return clamp(BRAIN_SET - colMmHg(h), HMIN, HMAX) + extra; }
  /** 對手有沒有站在打得到的地方（來回走動）。 */
  const inRange = (t) => Math.sin(t * 2 * Math.PI / 2.6) > 0.35;

  function start(lvI) {
    const L = level(lvI), h = L.run ? STAND : STAND;
    const H = heartTarget(h);
    return {
      t: 0, h, v: 0, H, sh: 0, B: H + colMmHg(h), dz: 0, fl: 0, maxDz: 0, maxFl: 0, outT: 0,
      leaf: 0, chew: 0, okT: 0, water: 0, gulpT: 0, drinking: false, lion: 0, maxLion: 0, lionWarn: false,
      sw: null, score: 0, rival: 0, rivalT: 0, rivalPh: 'idle', rivalWind: 0,
      ph: L.run ? 'run' : 'play', x: 0, spd: 0, leg: H + K * LEG,
      trace: [], traceT: 0, res: null, why: null, ev: [],
    };
  }
  /** 一步。inp：{ head: -1|0|1, drag: 目標 h 或 null, shield, swing, run } */
  function step(s0, inp, dt, lvI) {
    const s = { ...s0, ev: [] }, L = level(lvI);
    if (s.res) return s;
    s.t += dt;
    // ---- 跑到遠方的水塘（乾季） ----
    if (s.ph === 'run') {
      s.spd = inp.run ? Math.min(RUN_V, s.spd + RUN_A * dt) : Math.max(0, s.spd - RUN_A * 1.6 * dt);
      const before = s.x; s.x += s.spd * dt;
      if (Math.floor(s.x / 2.2) !== Math.floor(before / 2.2)) s.ev.push('stride');
      if (s.x >= L.run) { s.x = L.run; s.ph = 'play'; s.spd = 0; s.ev.push('arrive'); }
    }
    // ---- 頭 ----
    let v = 0;
    if (s.sw) {
      const w = s.sw;
      if (w.ph === 'down') { v = -SWING_DOWN; if (s.h + v * dt <= SWING_LOW) { v = (SWING_LOW - s.h) / dt; w.ph = 'up'; const hit = inRange(s.t); if (hit) { s.score++; s.ev.push('whack'); if (s.rivalPh === 'wind') { s.rivalPh = 'idle'; s.rivalT = 0; s.ev.push('block'); } } else { s.ev.push('miss'); s.rival++; } } }
      else { v = SWING_UP; if (s.h + v * dt >= STAND) { v = (STAND - s.h) / dt; s.sw = null; } }
    } else if (s.ph === 'run') {
      v = clamp((STAND - 0.15 - s.h) * 4, -HEAD_V, HEAD_V);
    } else if (inp.drag !== null && inp.drag !== undefined) {
      v = clamp((clamp(inp.drag, BOTTOM, TOP) - s.h) * 6, -DRAG_V, DRAG_V);
    } else {
      v = (inp.head || 0) * HEAD_V;
    }
    s.v = v; s.h = clamp(s.h + v * dt, BOTTOM, TOP);
    if (L.neck && !s.sw && inp.swing && s.h >= 1.0 && s.ph === 'play' && s.score < L.neck.hits) { s.sw = { ph: 'down' }; s.ev.push('swing'); }
    // ---- 護腦網 ----
    const want = L.shield && inp.shield ? 1 : 0;
    s.sh = want > s.sh ? Math.min(want, s.sh + dt / SHIELD_T) : Math.max(want, s.sh - dt / SHIELD_T);
    // ---- 喝水 ----
    s.drinking = !!L.drink && s.ph === 'play' && s.h <= WATER + 0.12 && s.water < L.drink;
    if (s.drinking) {
      s.water = Math.min(L.drink, s.water + dt);
      s.gulpT += dt; if (s.gulpT >= 0.8) { s.gulpT = 0; s.ev.push('gulp'); }
      if (s.water >= L.drink) s.ev.push('full');
    }
    // ---- 心臟 ----
    const T = heartTarget(s.h, L.gulp && s.drinking ? L.gulp : 0);
    s.H += clamp((T - s.H) * GAIN, -RATE, RATE) * dt;
    s.B = s.H + colMmHg(s.h) - SHIELD * s.sh;
    s.leg = s.H + K * LEG + (s.ph === 'run' ? 40 * Math.abs(Math.sin(s.x * 1.4)) * (s.spd / RUN_V) : 0);
    // ---- 腦的安全範圍 ----
    if (s.B < LO) { s.dz += (LO - s.B) / (40 * L.cap) * dt; s.outT += dt; } else s.dz = Math.max(0, s.dz - DECAY * dt);
    if (s.B > HI) { s.fl += (s.B - HI) / (40 * L.cap) * dt; s.outT += dt; } else s.fl = Math.max(0, s.fl - DECAY * dt);
    if (s.B < LO && s0.B >= LO) s.ev.push('dizzy');
    if (s.B > HI && s0.B <= HI) s.ev.push('flood');
    if ((s.h < 0) !== (s0.h < 0)) s.ev.push(s.h < 0 ? 'below' : 'above');
    s.maxDz = Math.max(s.maxDz, s.dz); s.maxFl = Math.max(s.maxFl, s.fl);
    // ---- 記錄（像研究用的感測器） ----
    s.traceT += dt; if (s.traceT >= 0.25) { s.traceT = 0; s.trace = s.trace.length > 600 ? s.trace : [...s.trace, [Math.round(s.t * 100) / 100, Math.round(s.H), Math.round(s.B), Math.round(s.h * 100) / 100]]; }
    // ---- 喝飽後要把頭抬回來、站穩（腦在安全範圍）1 秒 ----
    s.okT = L.drink && s.water >= L.drink && s.h >= 1.3 && s.B >= LO && s.B <= HI ? s.okT + dt : 0;
    // ---- 關卡規則 ----
    if (L.leaves && s.leaf < L.leaves.length) {
      if (Math.abs(s.h - L.leaves[s.leaf]) < 0.18) { s.chew += dt; if (s.chew >= 0.6) { s.leaf++; s.chew = 0; s.ev.push('eat'); } }
      else s.chew = Math.max(0, s.chew - dt);
    }
    if (L.lion && s.ph === 'play') {
      if (s.h < BLIND) s.lion += L.lion * dt;
      else if (s.h >= LOOK) s.lion = Math.max(0, s.lion - 0.35 * dt);
      if (s.lion > 0.6 && !s.lionWarn) { s.lionWarn = true; s.ev.push('rustle'); }
      if (s.lion < 0.3 && s.lionWarn) { s.lionWarn = false; s.ev.push('lionback'); }
      s.maxLion = Math.max(s.maxLion, s.lion);
    }
    if (L.neck && s.ph === 'play') {
      s.rivalT += dt;
      if (s.rivalPh === 'idle' && s.rivalT >= L.neck.rivalP) { s.rivalPh = 'wind'; s.rivalWind = 0; s.ev.push('rivalwind'); }
      if (s.rivalPh === 'wind') { s.rivalWind += dt; if (s.rivalWind >= L.neck.wind) { s.rivalPh = 'idle'; s.rivalT = 0; s.rival++; s.ev.push('rivalhit'); } }
    }
    // ---- 結果 ----
    if (s.dz >= 1) { s.res = 'faint'; s.why = 'faint'; return s; }
    if (s.fl >= 1) { s.res = 'flood'; s.why = 'flood'; return s; }
    if (L.lion && s.lion >= 1) { s.res = 'lion'; s.why = 'lion'; return s; }
    if (L.neck && s.rival >= L.neck.hits) { s.res = 'rival'; s.why = 'rival'; return s; }
    if (done(s, L)) { s.res = 'done'; return s; }
    if (s.t >= L.T) { s.res = L.leaves ? 'hungry' : L.neck ? 'rival' : 'thirsty'; s.why = s.res; }
    return s;
  }
  function done(s, L) {
    if (s.sw) return false;
    if (L.leaves) return s.leaf >= L.leaves.length;
    if (L.neck) return s.score >= L.neck.hits;
    if (L.drink) return s.ph === 'play' && s.water >= L.drink && s.okT >= OK_T;
    return false;
  }
  const goalDone = (s, lvI) => done(s, level(lvI));

  // ---------- 隊長示範／自動過關 ----------
  /** 沒有護腦網時腦會得到多少。 */
  const bareB = (s) => s.H + colMmHg(s.h);
  function autopilot(s, lvI) {
    const L = level(lvI), inp = { head: 0, drag: null, shield: false, swing: false, run: false };
    if (s.ph === 'run') { inp.run = true; return inp; }
    let goal = STAND;
    if (L.leaves) goal = L.leaves[Math.min(s.leaf, L.leaves.length - 1)];
    if (L.drink) {
      const rest = s.fl > 0.4 || (s.h > WATER + 0.3 && s.fl > 0.08 && s.v >= 0);
      const looking = rest || (L.lion && ((s.lion > 0.5) || (s.h > BLIND && s.lion > 0.04 && s.v >= 0 && !(s.h < 1.25 && s.v < 0))));
      if (s.water >= L.drink) goal = STAND;
      else if (looking) goal = LOOK + 0.1;
      else goal = WATER - 0.08;
    }
    const d = goal - s.h, B = s.B;
    if (d > 0.04) inp.head = B > 78 ? 1 : 0;
    else if (d < -0.04) inp.head = B < 148 ? -1 : 0;
    const bb = bareB(s), lowering = d < -0.04 && s.h < 0.5;
    inp.shield = L.shield && bb > (lowering ? 135 : d > 0.04 ? 160 : s.sh > 0.5 ? 150 : 165);
    if (L.neck) {
      inp.head = 0;
      if (s.sw) inp.shield = s.sw.ph === 'down' || bb > 165;
      else if (Math.abs(s.h - STAND) < 0.05 && B > 85 && B < 145 && Math.abs(heartTarget(s.h) - s.H) < 20 && inRange(s.t + 0.5)) inp.swing = true;
      if (!s.sw && Math.abs(s.h - STAND) >= 0.05) inp.head = s.h < STAND ? 1 : -1;
    }
    return inp;
  }
  function stars(s, lvI) {
    if (s.res !== 'done') return 0;
    const L = level(lvI);
    let n = 1;
    if (Math.max(s.maxDz, s.maxFl) < 0.5) n++;
    const k = L.star3;
    if ((k === 'fast' && s.t <= L.par) || (k === 'calm' && s.maxLion < 0.6) || (k === 'clean' && s.rival <= 1) || (k === 'green' && s.outT <= 1.5)) n++;
    return n;
  }

  // ---------- 研究站 ----------
  // 液柱壓力（舊實驗「長頸鹿低頭的壓力」）：三題，頭要移到指定高度
  const COLUMN = [{ h: 1.5, ans: 'lower' }, { h: 0, ans: 'same' }, { h: -1.5, ans: 'higher' }];
  // 抗荷服：三條腿站 5 秒（腳的血壓 ≈ 心臟 + 77 × 1.9 m）
  const LEGS = [{ id: 'loose', squeeze: 0.1 }, { id: 'giraffe', squeeze: 0.92 }, { id: 'gsuit', squeeze: 0.9 }];
  const legSwell = (leg, t) => clamp((1 - leg.squeeze) * t / 5, 0, 1);
  // 舌頭：樹枝上的葉子和刺（1000×640 畫面的座標）
  const TONGUE = { leaves: [[560, 210], [700, 330], [820, 200], [640, 450], [860, 420]], thorns: [[610, 270], [760, 250], [700, 400], [800, 330], [580, 380], [900, 300]] };
  // 四種長頸鹿（IUCN 2025）：斑紋的畫法參數
  const SPECIES = [
    { id: 'northern', latin: 'Giraffa camelopardalis', seed: 3, style: 'pale' },
    { id: 'reticulated', latin: 'Giraffa reticulata', seed: 7, style: 'net' },
    { id: 'masai', latin: 'Giraffa tippelskirchi', seed: 11, style: 'star' },
    { id: 'southern', latin: 'Giraffa giraffa', seed: 19, style: 'blotch' },
  ];
  const SP_ORDER = ['reticulated', 'masai', 'southern', 'northern'];
  // 侏儒長頸鹿：哪裡變短
  const DWARF = { parts: ['neck', 'legs', 'tail'], ans: 'legs' };
  // 沉默的滅絕：會幫助還是傷害長頸鹿
  const SILENT = [{ id: 'habitat', help: false }, { id: 'park', help: true }, { id: 'poach', help: false }, { id: 'move', help: true }, { id: 'drought', help: false }, { id: 'count', help: true }];
  const POP = [{ y: 1985, n: 155000 }, { y: 2015, n: 97500 }, { y: 2025, n: 140000 }];
  function rng(seed) { let x = (seed * 2654435761) >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

  const RECORDS = [{ id: 'heart' }, { id: 'rete' }, { id: 'lion' }, { id: 'neck' }, { id: 'study' }, { id: 'oops' }, { id: 'column' }, { id: 'tongue' }, { id: 'gsuit' }, { id: 'species' }, { id: 'dwarf' }, { id: 'silent' }];

  const api = { G, MMHG, RHO, RHO_W, K, colMmHg, colKPa, BRAIN_SET, HMIN, HMAX, RATE, GAIN, SHIELD, SHIELD_T, LO, HI, STAND, TOP, BOTTOM, WATER, HEAD_V, DRAG_V, DECAY, HUMAN, LOOK, BLIND,
    OK_T, SWING_LOW, SWING_DOWN, SWING_UP, RUN_V, LEG, LEVELS, level, heartTarget, inRange, start, step, goalDone, bareB, autopilot, stars,
    COLUMN, LEGS, legSwell, TONGUE, SPECIES, SP_ORDER, DWARF, SILENT, POP, rng, RECORDS, clamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HeadpresModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
