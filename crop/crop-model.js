// 臭臭鳥麝雉求生記——規則、數字、計分（純函式，可以用 node 測）。
// 玩法一「求生記」：
//   第 1、2 關當麝雉寶寶：蛇或猴子來了就跳進河裡，用翅膀划水（像蛙式），再用翅膀上的爪子和腳輪流爬回巢。
//   第 3–5 關當長大的麝雉（爪子不見了）：按住吃葉子，把嗉囊裝滿慢慢發酵；發酵給能量也帶來臭味，
//   可是嗉囊太滿就飛不起來。最後一關是化石告訴我們的真實大旅行：坐著漂流的植物筏橫渡大西洋。
// 玩法二「研究站」：牛和麝雉比一比、嗉囊和飛行肌搶空間、演化樹上的孤兒、化石地圖。
// 數字都是遊戲設定，不是實測值；真實研究寫在 config.js 的 limit。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- 關卡 ----------
  // 寶寶關：pred 掠食者、predT 幾秒爬到巢、log 漂流木（period 幾秒漂過一次、w 擋住的寬度 0–1）、
  //   swimD 要游多遠、current 水流把你往回推（每秒）、airDrain 每秒少多少氣、climb 要爬幾步、slick 濕滑的那幾步、par 標準時間
  // 大鳥關：dur 秒數、events 掠食者什麼時候來、storms 暴風雨、raft 植物筏（supply 筏上的葉子）、land 幾秒看到陸地
  const LEVELS = [
    { id: 'snake', kind: 'chick', pred: 'snake', predT: 6, log: null, swimD: 110, current: 0, airDrain: 8, climb: 8, slick: null, par: 12 },
    { id: 'monkey', kind: 'chick', pred: 'monkey', predT: 5, log: { period: 3.2, w: 0.3 }, swimD: 150, current: 16, airDrain: 10, climb: 12, slick: [4, 8], par: 20 },
    { id: 'hawk', kind: 'adult', dur: 40, C0: 30, E0: 55, events: [{ t: 15, k: 'hawk' }, { t: 31, k: 'hawk' }], storms: [] },
    { id: 'tayra', kind: 'adult', dur: 52, C0: 35, E0: 55, events: [{ t: 14, k: 'tayra' }, { t: 28, k: 'hawk' }, { t: 43, k: 'tayra' }], storms: [] },
    { id: 'raft', kind: 'adult', dur: 60, C0: 30, E0: 60, events: [], storms: [[16, 25], [35, 43]], raft: true, supply: 220, land: 53 },
  ];
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];

  // ---------- 寶寶：跳水、划水、爬樹 ----------
  const STROKE = 40;        // 划一下，往前的速度
  const STROKE_CD = 0.3;    // 一下划完要多久（划完才能再划）
  const WATER_DRAG = 2.5;   // 水的阻力
  const VMAX = 90;
  const GRIP = 0.28;        // 爪子／腳抓牢要多久，抓牢了才能換另一隻
  const GRIP_SLICK = 0.5;   // 濕滑的樹皮要抓比較久
  const STAMINA_DRAIN = 2.5;
  const SLIP_COST = 14;
  const FALL_T = 0.7;       // 從巢掉進水裡要多久
  function startChick() { return { kind: 'chick', t: 0, phase: 'nest', p: 0, x: 0, v: 0, air: 100, cd: 0, h: 0, last: null, grip: 0, stamina: 100, slips: 0, wasted: 0, fallT: 0, res: null, logAtJump: false }; }
  /** 漂流木在畫面上的位置（0–1），巢正下方是 0.5。 */
  function logPos(L, t) { return L.log ? ((t / L.log.period) + 0.15) % 1 : -1; }
  function logUnder(L, t) { return !!L.log && Math.abs(logPos(L, t) - 0.5) < L.log.w / 2; }
  function isSlick(L, h) { return !!L.slick && h >= L.slick[0] && h < L.slick[1]; }
  /** 寶寶的一小步。input：{ jump, stroke, limb: 'claw' | 'foot' }（都是「這一下按了」） */
  function stepChick(s0, input, dt, L) {
    if (s0.res) return s0;
    const s = { ...s0, ev: null };
    s.t += dt;
    if (s.phase === 'nest') {
      s.p += dt / L.predT;
      if (input.jump) {
        if (logUnder(L, s.t)) { s.res = 'log'; s.logAtJump = true; return s; }
        s.phase = 'fall'; s.fallT = 0; s.ev = 'jump';
      } else if (s.p >= 1) { s.res = 'caught'; return s; }
    } else if (s.phase === 'fall') {
      s.fallT += dt;
      if (s.fallT >= FALL_T) { s.phase = 'swim'; s.ev = 'splash'; }
    } else if (s.phase === 'swim') {
      s.cd = Math.max(0, s.cd - dt);
      if (input.stroke) { if (s.cd <= 0) { s.v = Math.min(VMAX, s.v + STROKE); s.cd = STROKE_CD; s.ev = 'stroke'; } else { s.wasted++; s.ev = 'wasted'; } }
      s.v *= Math.exp(-WATER_DRAG * dt);
      s.x = Math.max(0, s.x + (s.v - L.current) * dt);
      s.air -= L.airDrain * dt;
      if (s.x >= L.swimD) { s.x = L.swimD; s.phase = 'climb'; s.ev = 'roots'; }
      else if (s.air <= 0) { s.air = 0; s.res = 'air'; }
    } else if (s.phase === 'climb') {
      s.grip += dt;
      s.stamina -= STAMINA_DRAIN * dt;
      if (input.limb) {
        const need = isSlick(L, s.h) ? GRIP_SLICK : GRIP;
        if (input.limb === s.last) { s.h = Math.max(0, s.h - 1); s.stamina -= SLIP_COST; s.slips++; s.ev = 'same'; s.grip = 0; }
        else if (s.last && s.grip < need) { s.h = Math.max(0, s.h - 1); s.stamina -= SLIP_COST; s.slips++; s.ev = 'rush'; s.grip = 0; s.last = null; }
        else { s.h++; s.last = input.limb; s.grip = 0; s.ev = 'step'; }
      }
      if (s.h >= L.climb) { s.res = 'done'; s.phase = 'home'; }
      else if (s.stamina <= 0) { s.stamina = 0; s.res = 'fall'; }
    }
    return s;
  }
  /** 隊長示範（也是 play(i) 自動過關）：水面沒有木頭就跳；划完一下馬上再划；抓牢了才換另一隻。 */
  function autoChick(s, L) {
    const inp = {};
    if (s.phase === 'nest') inp.jump = s.t > 0.8 && !logUnder(L, s.t) && !logUnder(L, s.t + 0.15) && (!L.log || Math.abs(logPos(L, s.t) - 0.5) > 0.24);
    else if (s.phase === 'swim') inp.stroke = s.cd <= 0;
    else if (s.phase === 'climb') { const need = isSlick(L, s.h) ? GRIP_SLICK : GRIP; if (!s.last || s.grip >= need + 0.04) inp.limb = s.last === 'claw' ? 'foot' : 'claw'; }
    return inp;
  }
  function chickStars(s, L) {
    if (s.res !== 'done') return 0;
    return 1 + (s.t <= L.par ? 1 : 0) + (s.slips === 0 ? 1 : 0);
  }

  // ---------- 長大的麝雉：吃葉子、發酵、飛 ----------
  const EAT = 24;          // 按住吃葉子：嗉囊每秒多裝 24 格
  const TAU = 3.5;         // 微生物要花時間才發酵得起來：發酵的程度慢慢跟上嗉囊裡的葉子
  const KF = 0.1;          // 發酵速度：每秒分解 10% 的葉子
  const YIELD = 1;         // 分解 1 格葉子 = 1 點能量
  const DRAIN = 3;         // 每秒用掉的能量
  const STORM = 1.5;       // 暴風雨：又濕又冷，用掉的能量 × 1.5
  const FLY_MAX = 50;      // 嗉囊超過 50 格：太重，飛不起來（嗉囊擠到飛行肌）
  const FLY_E = 15;        // 能量少於 15：沒力氣飛
  const FLY_COST = 12;     // 飛一次用掉的能量
  const FLY_T = 1.4;       // 飛一次多久
  const WARN = 3;          // 掠食者出現前 3 秒就看得到（影子、樹枝在動）
  const SMELL_OK = 55;     // 臭味到 55：狐鼬聞了就不想吃（遊戲設定；科學家還沒證實）
  const SIT = 60;          // 嗉囊超過 60：用胸前的厚皮墊坐在樹枝上
  function startAdult(L) { return { kind: 'adult', t: 0, C: L.C0, A: L.C0, E: L.E0, supply: L.raft ? L.supply : Infinity, fly: 0, flewAt: -99, flights: 0, done: {}, deterred: 0, minE: L.E0, maxC: L.C0, ate: 0, res: null, landed: false, ev: null, eating: false };
  }
  function stormAt(L, t) { for (const [a, b] of L.storms) if (t >= a && t < b) return true; return false; }
  /** 下一個要注意的事（掠食者或陸地）。 */
  function nextEvent(L, s) {
    for (const e of L.events) if (!s.done[e.t]) return e;
    if (L.raft && !s.landed) return { t: L.land, k: 'land' };
    return null;
  }
  /** 想飛：太重就噗通掉下去，太餓就飛不動。 */
  function tryFly(s, L) {
    if (s.fly > 0 || s.res) return s;
    if (s.C > FLY_MAX) return { ...s, res: 'heavy' };
    if (s.E < FLY_E) return { ...s, res: 'weak' };
    const n = { ...s, fly: FLY_T, E: s.E - FLY_COST, flewAt: s.t, flights: s.flights + 1, ev: 'fly' };
    if (L.raft && s.t >= L.land) n.landing = true;
    return n;
  }
  /** 一小步。input：{ eat: 按住吃, fly: 這一下按了飛 }。 */
  function stepAdult(s0, input, dt, L) {
    if (s0.res) return s0;
    let s = { ...s0, done: { ...s0.done }, ev: null };
    if (input.fly) { s = tryFly(s, L); if (s.res) return s; }
    s.t += dt;
    if (s.fly > 0) { s.fly -= dt; if (s.fly <= 0) { s.fly = 0; s.ev = 'land'; if (s.landing) { s.landed = true; s.res = 'done'; return s; } } }
    s.eating = !!input.eat && s.fly <= 0 && s.C < 100 && s.supply > 0;
    if (s.eating) { const d = Math.min(EAT * dt, 100 - s.C, s.supply); s.C += d; s.supply -= d; s.ate += d; }
    s.A += (s.C - s.A) * Math.min(1, dt / TAU);
    const f = KF * Math.min(s.A, s.C);
    s.C = Math.max(0, s.C - f * dt);
    s.E = Math.min(100, s.E + f * YIELD * dt - DRAIN * (stormAt(L, s.t) ? STORM : 1) * dt);
    s.minE = Math.min(s.minE, s.E); s.maxC = Math.max(s.maxC, s.C);
    if (s.E <= 0) { s.E = 0; s.res = 'hungry'; return s; }
    for (const e of L.events) {
      if (s.done[e.t] || s.t < e.t) continue;
      s.done[e.t] = true;
      if (e.k === 'tayra' && s.A >= SMELL_OK && !(s.fly > 0)) { s.deterred++; s.ev = 'stink'; continue; }
      if (s.flewAt >= e.t - WARN) { s.ev = 'dodge'; continue; }
      s.res = e.k; return s;
    }
    if (L.raft) { if (s.t >= L.dur && !s.landed && !(s.fly > 0 && s.landing)) s.res = 'drift'; }
    else if (s.t >= L.dur && !(s.fly > 0)) s.res = 'done';
    return s;
  }
  /** 隊長示範：看下一個掠食者決定吃多少。老鷹要輕（飛得起來），狐鼬要臭（不想吃你）。 */
  function autoAdult(s, L) {
    const n = nextEvent(L, s), inp = { eat: false, fly: false };
    let target = L.raft ? (stormAt(L, s.t + 2) ? 55 : 42) : 42;
    if (n) {
      const dtn = n.t - s.t;
      if ((n.k === "hawk" || n.k === "land") && dtn < 7) target = 36;
      if (n.k === 'tayra' && dtn < 9) target = 80;
      if (n.k === 'tayra' && dtn < 2.5) target = 60;
      if ((n.k === 'hawk' && dtn <= 2.2 && dtn > 0 && s.flewAt < n.t - WARN) || (n.k === 'land' && s.t >= L.land + 0.6)) inp.fly = s.fly <= 0 && s.C <= FLY_MAX && s.E >= FLY_E;
      if (n.k === 'tayra' && dtn <= 1.2 && dtn > 0 && s.A < SMELL_OK + 1 && s.flewAt < n.t - WARN) inp.fly = s.fly <= 0 && s.C <= FLY_MAX;
    }
    if (s.E < 22 && !(n && (n.k === 'hawk' || n.k === 'land') && n.t - s.t < 3.5)) target = Math.max(target, 40);
    inp.eat = s.C < target && s.E < 97;
    return inp;
  }
  function adultStars(s, L) {
    if (s.res !== 'done') return 0;
    let third;
    if (L.id === 'hawk') third = s.maxC <= 80;
    else if (L.id === 'tayra') third = s.deterred >= L.events.filter((e) => e.k === 'tayra').length;
    else third = s.E >= 35;
    return 1 + (s.minE >= 25 ? 1 : 0) + (third ? 1 : 0);
  }
  const start = (lv) => (level(lv).kind === 'chick' ? startChick() : startAdult(level(lv)));
  const step = (s, input, dt, lv) => (level(lv).kind === 'chick' ? stepChick(s, input, dt, level(lv)) : stepAdult(s, input, dt, level(lv)));
  const autopilot = (s, lv) => (level(lv).kind === 'chick' ? autoChick(s, level(lv)) : autoAdult(s, level(lv)));
  const stars = (s, lv) => (level(lv).kind === 'chick' ? chickStars(s, level(lv)) : adultStars(s, level(lv)));

  // ---------- 玩法二：研究站 ----------
  // 牛和麝雉比一比：cow 只有牛、bird 只有麝雉、both 兩個都是
  const COMPARE = [
    { id: 'microbe', a: 'both' }, { id: 'cud', a: 'cow' }, { id: 'crop', a: 'bird' },
    { id: 'leaves', a: 'both' }, { id: 'four', a: 'cow' }, { id: 'flies', a: 'bird' },
  ];
  // 嗉囊和飛行肌搶空間（舊實驗「麝雉的食物工廠」）：胸前固定 100 格，其他構造 25 格，嗉囊 P、飛行肌 M = 75 − P
  const SPACE = { total: 100, other: 25, min: 0, max: 60, step: 5, fiber: 100, needU: 45, needM: 40 };
  const muscle = (P) => SPACE.total - SPACE.other - P;
  const yieldFrac = (P) => 0.7 * (1 - Math.exp(-P / 25));
  const used = (P) => SPACE.fiber * yieldFrac(P);
  const spaceOk = (P) => used(P) >= SPACE.needU && muscle(P) >= SPACE.needM;
  // 演化樹：麝雉的那一支大約 6400 萬年前分出來（2015 年的研究）；停在 60–68 之間算對
  const TREE = { split: 64, tol: 4, max: 100, dino: 66 };
  const treeOk = (ma) => Math.abs(ma - TREE.split) <= TREE.tol;
  // 化石地圖：哪裡挖到麝雉的化石、大約幾百萬年前
  const FOSSILS = [
    { id: 'france', ma: 34 }, { id: 'brazil', ma: 23 }, { id: 'namibia', ma: 17 }, { id: 'kenya', ma: 15 },
  ];
  const oldest = () => FOSSILS.reduce((a, b) => (b.ma > a.ma ? b : a)).id;
  const CROSS = [{ id: 'walk', ok: false }, { id: 'raft', ok: true }, { id: 'flyover', ok: false }];

  // ---------- 收集卡 ----------
  const RECORDS = [
    { id: 'snake' }, { id: 'monkey' }, { id: 'hawk' }, { id: 'tayra' }, { id: 'raft' },
    { id: 'oops' }, { id: 'cow' }, { id: 'muscle' }, { id: 'orphan' }, { id: 'fossil' },
  ];

  const api = { LEVELS, level, start, step, autopilot, stars,
    STROKE, STROKE_CD, WATER_DRAG, VMAX, GRIP, GRIP_SLICK, STAMINA_DRAIN, SLIP_COST, FALL_T, startChick, stepChick, autoChick, chickStars, logPos, logUnder, isSlick,
    EAT, TAU, KF, YIELD, DRAIN, STORM, FLY_MAX, FLY_E, FLY_COST, FLY_T, WARN, SMELL_OK, SIT, startAdult, stepAdult, autoAdult, adultStars, tryFly, stormAt, nextEvent,
    COMPARE, SPACE, muscle, yieldFrac, used, spaceOk, TREE, treeOk, FOSSILS, oldest, CROSS, RECORDS, clamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CropModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
