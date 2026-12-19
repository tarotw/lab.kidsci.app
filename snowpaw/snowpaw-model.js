// 雪山幽靈——雪豹潛行遊戲的規則和數字（純函式，可以用 node 測）。
// 單位：公尺、秒、公斤、kPa；「警覺」「腳步聲」是 0–100 的遊戲數字。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const G = 9.81;

  // ---------- 身體（遊戲設定，取自舊實驗「雪地靴」「找重心」） ----------
  const MASS = 40;          // 身體（kg）
  const TAIL = 6;           // 尾巴（kg）
  const AREA = 400;         // 平常四個腳掌一起踩在雪上的接觸面積（cm²）
  const SPREAD = 2;         // 張開大腳掌：面積 × 2
  const TAIL_L = 0.6;       // 尾巴的重心最多可以甩到身體旁邊 0.6 m
  /** 壓力 P = mg / A（kPa）。area：cm²；load：走路時腳上多出來的力（倍數）。 */
  function pressure(area, load = 1, mass = MASS) { return (mass * G) / (area / 10000) / 1000 * load; }
  /** 走越快，同時踩在地上的腳越少、踩得越用力：腳上的力 × (1 + 0.5 × 速度)。 */
  const gaitLoad = (spd) => 1 + 0.5 * clamp(spd, 0, 1);
  const THR = { snow: 7.5, loose: 5.8 };   // 雪撐得住的壓力（kPa，示範用）
  /** 身體＋尾巴的整體重心（左右，m）：xc = (40·xb + 6·(xb + 尾巴偏移)) / 46。 */
  const com = (b, u) => b + (TAIL / (MASS + TAIL)) * TAIL_L * u;
  const TAIL_K = (TAIL / (MASS + TAIL)) * TAIL_L;   // 尾巴最多把重心拉 0.078 m

  // ---------- 走路、聲音、被發現 ----------
  const VMAX = 3;           // 潛行最快 3 m/s（遊戲）
  const ACC = 1.5, DEC = 3.5;
  const SPREAD_CAP = 0.65;  // 張開腳掌走比較慢
  const LEDGE_CAP = 0.5;    // 窄岩脊上小心走
  const STALK = 0.6;        // 走進岩羊聽得到的範圍（再多 2 m），雪豹自動壓低身體，最快 60%
  const LOUD = 30;          // 腳步聲超過 30 就太大聲
  const STEP = 0.55;        // 一步 0.55 m
  const CAM_SLOW = 0.45;    // 走過自動相機時速度 ≤ 0.45 才拍得清楚
  const ALERT_FAIL = 100;
  const noiseOf = (spd, sink, moving) => 70 * spd * spd + (moving && sink > 0.05 ? 20 + 40 * sink : 0);

  // ---------- 撲 ----------
  const ANG = 25 * Math.PI / 180;   // 起跳角度
  const VMIN = 3, VLEAP = 9.5;      // 起跳速度 3–9.5 m/s
  const CHARGE_T = 1.3;             // 蓄力從 0 到滿要 1.3 秒，然後往回掉（來回）
  const CATCH = 0.9;                // 落點離岩羊 0.9 m 以內就抓到
  const BULL = 0.4;                 // 0.4 m 以內是「正中」
  const leapV = (p) => VMIN + clamp(p, 0, 1) * (VLEAP - VMIN);
  /** 從高度 H 往前上方 25° 跳出去，落到地面要多久、飛多遠。 */
  function flight(v, H) {
    const vx = v * Math.cos(ANG), vy = v * Math.sin(ANG);
    const t = (vy + Math.sqrt(vy * vy + 2 * G * Math.max(0, H))) / G;
    return { t, R: vx * t, vx, vy };
  }
  const maxRange = (H) => flight(VLEAP, H).R;
  /** 要跳 R 公尺，蓄力要到多少（0–1；跳不到就回傳 > 1）。 */
  function pFor(R, H) {
    if (flight(VLEAP, H).R < R) return 1.01;
    let lo = 0, hi = 1;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (flight(leapV(m), H).R < R) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  /** 蓄力來回：0→1→0… */
  const tri = (k) => { const f = k % 2; return f <= 1 ? f : 2 - f; };

  // ---------- 窄岩脊上的平衡（從後面看；+ 是懸崖那一邊） ----------
  const K_IN = 4, K_OUT = 10, K_WALL = 25, DAMP = 3, FALL_T = 1.0, FALL_B = 0.3;
  /** 刀鋒稜線：兩邊都是懸崖的那一段。 */
  const onRidge = (o, x) => !!(o.ridge && x >= o.ridge[0] && x < o.ridge[1]);
  /** 腳下岩面的寬度（cm）：稜線那一段是 rw。 */
  const widthAt = (o, x) => (onRidge(o, x) ? o.rw : o.w);
  const TAIL_RATE = 1.6, TAIL_BACK = 0.8;

  // ---------- 關卡 ----------
  // segs：[種類, 起點, 終點, 選項]；rock 岩石、snow 深雪、loose 鬆雪、ledge 窄岩脊、out 撲擊台（最後一段，可以撲）
  const LEVELS = [
    { id: 'first', segs: [['rock', 0, 30], ['out', 30, 36]], edge: 36, H: 2.5, sheep: 8.5, hear: 18, sight: 45,
      graze: [3.2, 4.6], warn: 1.0, look: [1.2, 1.8], arc: 1, star3: 'bull' },
    { id: 'snow', segs: [['rock', 0, 8], ['snow', 8, 20], ['rock', 20, 24], ['snow', 24, 33], ['out', 33, 39]], edge: 39, H: 3.5, sheep: 9.5, hear: 18, sight: 45,
      graze: [2.8, 4.2], warn: 0.9, look: [1.2, 2.0], arc: 1, star3: 'nosink' },
    { id: 'ledge', segs: [['rock', 0, 7], ['ledge', 7, 23, { w: 16, bias: 0.36, rocks: [12.5, 18.5] }], ['snow', 23, 29], ['out', 29, 35]], edge: 35, H: 4.5, sheep: 11, hear: 18, sight: 30,
      graze: [2.6, 4.0], warn: 0.8, look: [1.2, 2.0], arc: 0.75, star3: 'steady' },
    { id: 'storm', segs: [['loose', 0, 9], ['ledge', 9, 25, { w: 14, bias: 0.2, gust: 0.32, ridge: [19, 24], rw: 18 }], ['loose', 25, 31], ['out', 31, 38]], edge: 38, H: 6, sheep: 7, sv: 0.1, esc: 15, hear: 20, sight: 26,
      graze: [2.4, 3.8], warn: 0.75, look: [1.2, 2.2], arc: 0.5, wind: true, star3: 'bull' },
    { id: 'spiti', segs: [['rock', 0, 6], ['snow', 6, 14], ['ledge', 14, 30, { w: 12, bias: 0.22, gust: 0.28, ridge: [23, 29], rw: 18 }], ['loose', 30, 36], ['out', 36, 43]], edge: 43, H: 8, sheep: 9.5, sv: 0.06, esc: 16, hear: 20, sight: 26,
      graze: [2.4, 3.8], warn: 0.7, look: [1.2, 2.2], arc: 0.4, wind: true, cams: [10, 33], star3: 'photo' },
  ];
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];
  function segAt(L, x) { for (const s of L.segs) if (x >= s[1] && x < s[2]) return s; return L.segs[L.segs.length - 1]; }
  const zoneOf = (L) => L.segs[L.segs.length - 1][1];
  const sheepStart = (L) => L.edge + L.sheep;
  const escX = (L) => (L.esc ? L.edge + L.esc : Infinity);

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function start(lvI, seed = 1) {
    const L = level(lvI), r = rng(seed * 7919 + lvI * 104729 + 3);
    return {
      x: 0, spd: 0, sink: 0, noise: 0, alert: 0, maxAlert: 0, maxSink: 0, t: 0, ph: 'walk', res: null, ev: [],
      spread: false, stalk: false, stepAcc: 0, steps: 0,
      b: 0, bv: 0, u: 0, ridge: false, walled: false, outT: 0, outMax: 0, onLedge: false, rocksDone: [], gust: 0, gustDir: 0, gustT: 2.5, gustWarn: 0,
      sh: { x: sheepStart(L), ph: 'graze', t: L.graze[0] + r() * (L.graze[1] - L.graze[0]), run: 0 },
      ct: 0, p: 0, fly: null, landD: null, why: null, photos: 0, blur: 0, camsDone: [],
      _r: r,
    };
  }

  function sheepStep(s, L, dt) {
    const sh = s.sh, r = s._r;
    if (sh.ph === 'flee') { sh.run += dt; sh.x += 7 * dt; return; }
    sh.t -= dt;
    if (sh.ph === 'graze' && L.sv) sh.x += L.sv * dt;
    if (sh.t > 0) return;
    if (sh.ph === 'graze') { sh.ph = 'warn'; sh.t = L.warn; s.ev.push('warn'); }
    else if (sh.ph === 'warn') { sh.ph = 'look'; sh.t = L.look[0] + r() * (L.look[1] - L.look[0]); s.ev.push('look'); }
    else { sh.ph = 'graze'; sh.t = L.graze[0] + r() * (L.graze[1] - L.graze[0]); s.ev.push('graze'); }
  }

  /** 一小步。inp：{ go, spread, tail(-1/0/1), pounce }。會改 s 並回傳 s。 */
  function step(s, inp, dt, lvI) {
    s.ev = [];
    if (s.res) return s;
    const L = level(lvI);
    s.t += dt;
    sheepStep(s, L, dt);
    if (s.ph === 'walk') walk(s, L, inp, dt);
    else if (s.ph === 'charge') charge(s, L, inp, dt);
    else if (s.ph === 'fly') fly(s, L, dt);
    if (!s.res && s.ph !== 'fly' && s.sh.x >= escX(L)) { s.res = 'escape'; s.why = 'escape'; }
    return s;
  }

  function walk(s, L, inp, dt) {
    const seg = segAt(L, s.x), kind = seg[0], snowy = kind === 'snow' || kind === 'loose', ledge = kind === 'ledge';
    s.spread = !!inp.spread;
    const near = s.sh.x - s.x < L.hear + 2;
    if (near && !s.stalk) s.ev.push('stalk');
    s.stalk = near;
    const cap = Math.min(s.spread ? SPREAD_CAP : 1, ledge ? LEDGE_CAP : 1, near ? STALK : 1);
    const target = inp.go ? cap : 0;
    if (s.spd < target) s.spd = Math.min(target, s.spd + ACC * dt); else s.spd = Math.max(target, s.spd - DEC * dt);
    // 雪：壓力比雪撐得住的大，就往下陷
    if (snowy) {
      const P = pressure(AREA * (s.spread ? SPREAD : 1), gaitLoad(s.spd)), thr = THR[kind];
      if (P > thr) { const was = s.sink; s.sink = Math.min(1, s.sink + (P / thr - 1) * 0.6 * dt); if (was < 0.15 && s.sink >= 0.15) s.ev.push('sinking'); }
      else s.sink = Math.max(0, s.sink - 0.8 * dt);
    } else s.sink = Math.max(0, s.sink - 2 * dt);
    s.maxSink = Math.max(s.maxSink, s.sink);
    const v = s.spd * VMAX * (1 - 0.7 * s.sink);
    const x0 = s.x;
    s.x = Math.min(L.edge, s.x + v * dt);
    if (s.x >= L.edge && x0 < L.edge) s.ev.push('edge');
    const moved = s.x - x0;
    s.stepAcc += moved;
    let stepped = false;
    if (s.stepAcc >= STEP) { s.stepAcc -= STEP; s.steps++; stepped = true; s.ev.push(snowy ? (s.sink > 0.1 ? 'crunch' : 'stepsnow') : 'step'); }
    // 自動相機（最後一關）
    for (const c of L.cams || []) if (x0 < c && s.x >= c && !s.camsDone.includes(c)) { s.camsDone.push(c); if (s.spd <= CAM_SLOW + 1e-9) { s.photos++; s.ev.push('photo'); } else { s.blur++; s.ev.push('blur'); } }
    // 腳步聲、岩羊
    s.noise = noiseOf(s.spd, s.sink, v > 0.05);
    const d = s.sh.x - s.x, sh = s.sh;
    let add = 0;
    if (s.noise > LOUD && d < L.hear) add += (s.noise - LOUD) * 2.4;
    if (sh.ph === 'look' && s.spd > 0.06 && d < L.sight) add += 100 * s.spd * (0.6 + 0.4 * clamp(1 - d / 45, 0, 1));
    if (add > 0) s.alert = Math.min(ALERT_FAIL, s.alert + add * dt); else s.alert = Math.max(0, s.alert - 12 * dt);
    s.maxAlert = Math.max(s.maxAlert, s.alert);
    if (s.sink >= 1) { s.res = 'sink'; s.why = 'sink'; return; }
    if (s.alert >= ALERT_FAIL) { s.res = 'spooked'; s.why = 'spooked'; sh.ph = 'flee'; return; }
    // 窄岩脊上的平衡
    balance(s, L, seg, inp, dt, stepped);
    if (s.res) return;
    // 撲擊台：按住開始蓄力
    if (inp.pounce && s.x >= zoneOf(L)) { s.ph = 'charge'; s.ct = 0; s.p = 0; s.spd = 0; s.ev.push('crouch'); }
  }

  function balance(s, L, seg, inp, dt, stepped) {
    const ledge = seg[0] === 'ledge', o = seg[3] || {};
    // 尾巴：按住往左／右甩，放開慢慢回到中間
    const tgt = inp.tail || 0;
    if (tgt) s.u = clamp(s.u + tgt * TAIL_RATE * dt, -1, 1);
    else s.u = Math.sign(s.u) * Math.max(0, Math.abs(s.u) - TAIL_BACK * dt);
    if (!ledge) {
      if (s.onLedge) s.ev.push('offledge');
      s.onLedge = false; s.ridge = false; s.walled = false; s.b *= Math.max(0, 1 - 4 * dt); s.bv = 0; s.outT = 0; s.gust = 0; s.gustWarn = 0;
      return;
    }
    if (!s.onLedge) { s.onLedge = true; s.ev.push('ledge'); s.gustT = 2.2; }
    const hw = widthAt(o, s.x) / 200;
    // 鬆動的石頭：踩到時身體被往外推一下
    for (const rx of o.rocks || []) if (s.x >= rx && !s.rocksDone.includes(rx)) { s.rocksDone.push(rx); s.bv += 0.2; s.ev.push('rock'); }
    // 陣風：先看到雪煙（警告 1 秒），再吹 1.3 秒
    if (o.gust) {
      if (s.gust > 0) { s.gust -= dt; if (s.gust <= 0) s.gustDir = 0; }
      else if (s.gustWarn > 0) { s.gustWarn -= dt; if (s.gustWarn <= 0) { s.gust = 1.3; s.ev.push('gust'); } }
      else { s.gustT -= dt; if (s.gustT <= 0) { s.gustDir = s._r() < 0.6 ? 1 : -1; s.gustWarn = 1.0; s.gustT = 3.5 + s._r() * 2; s.ev.push('gustwarn'); } }
    }
    if (stepped) s.bv += (s._r() - 0.5) * 0.12 * (0.6 + s.spd);
    const ridge = onRidge(o, s.x);
    if (ridge !== s.ridge) { s.ridge = ridge; s.ev.push(ridge ? 'ridge' : 'wallback'); }
    const xc = com(s.b, s.u), inside = Math.abs(xc) <= hw, wall = !ridge && xc < -hw;
    let a = o.bias * (ridge ? 0.3 : 1) - DAMP * s.bv + (s.gust > 0 ? o.gust * s.gustDir : 0);
    // 靠山壁那一邊（左邊）有岩壁擋著：重心跑過去只會靠在牆上，被推回來；稜線上兩邊都是懸崖
    a += inside ? -K_IN * s.b : wall ? -K_WALL * (xc + hw) - K_IN * s.b : K_OUT * (xc - Math.sign(xc) * hw);
    s.bv += a * dt; s.b += s.bv * dt;
    if (wall && !s.walled) s.ev.push('wall');
    s.walled = wall;
    if (inside || wall) s.outT = Math.max(0, s.outT - 2 * dt);
    else { if (s.outT === 0) s.ev.push('wobble'); s.outT += dt; s.outMax = Math.max(s.outMax, s.outT); }
    if (s.outT >= FALL_T || s.b >= FALL_B || (ridge && s.b <= -FALL_B)) { s.res = 'fall'; s.why = com(s.b, s.u) > 0 ? 'fallOut' : 'fallIn'; }
  }

  function charge(s, L, inp, dt) {
    s.alert = Math.max(0, s.alert - 12 * dt); s.noise = 0;
    if (inp.pounce) { s.ct += dt; s.p = tri(s.ct / CHARGE_T); return; }
    if (s.p < 0.04) { s.ph = 'walk'; s.p = 0; return; }
    const v = leapV(s.p), f = flight(v, L.H);
    s.fly = { x0: s.x, vx: f.vx, vy: f.vy, T: f.t, t: 0, land: s.x + f.R, H: L.H, p: s.p };
    s.ph = 'fly'; s.ev.push('leap');
    if (s.sh.ph === 'look') { s.sh.ph = 'flee'; s.sh.run = 0; s.ev.push('bolt'); }
  }

  function fly(s, L, dt) {
    const f = s.fly; f.t = Math.min(f.T, f.t + dt);
    if (f.t < f.T) return;
    s.landD = f.land - s.sh.x; s.x = f.land;
    if (s.sh.ph === 'flee') { s.res = 'seen'; s.why = 'seen'; s.ev.push('land'); return; }
    if (Math.abs(s.landD) <= CATCH) { s.res = 'done'; s.ev.push('catch'); return; }
    s.res = s.landD < 0 ? 'short' : 'long'; s.why = s.res; s.sh.ph = 'flee'; s.sh.run = 0; s.ev.push('land');
  }
  /** 飛行中的位置（相對岩羊的地面高度）。 */
  function flyPos(f) { return { x: f.x0 + f.vx * f.t, y: f.H + f.vy * f.t - 0.5 * G * f.t * f.t }; }
  /** 預覽：用現在的蓄力跳，會落在哪裡。 */
  function preview(s, L, p = s.p) { const f = flight(leapV(p), L.H); return { land: s.x + f.R, T: f.t, vx: f.vx, vy: f.vy }; }

  // ---------- 隊長示範／自動過關 ----------
  function autopilot(s, lvI) {
    const L = level(lvI), seg = segAt(L, s.x), sh = s.sh, inp = { go: false, spread: false, tail: 0, pounce: false };
    if (s.ph === 'charge') {
      const need = needP(s, L);
      inp.pounce = !(Math.abs(s.p - need) < 0.012 || (need >= 0.995 && s.p > 0.985));
      return inp;
    }
    if (s.ph !== 'walk') return inp;
    const kind = seg[0], ahead = segAt(L, s.x + 0.8)[0];
    // 尾巴：把整體重心帶回腳底
    if (kind === 'ledge' || ahead === 'ledge') {
      const want = clamp(-(s.b + 0.35 * s.bv) / TAIL_K, -1, 1);
      if (Math.abs(want - s.u) > 0.08) inp.tail = Math.sign(want - s.u);
    }
    inp.spread = kind === 'snow' || kind === 'loose' || ahead === 'snow' || ahead === 'loose';
    const d = sh.x - s.x;
    let tgt = d < L.hear + 3 ? 0.6 : 1;
    if (kind === 'loose' || ahead === 'loose') tgt = 0.3;
    if (kind === 'ledge') tgt = Math.min(tgt, 0.45);
    for (const c of L.cams || []) if (c - s.x > -0.2 && c - s.x < 1.5) tgt = Math.min(tgt, 0.4);
    let go = s.spd < tgt;
    if (d < L.sight + 1.5 && (sh.ph !== 'graze' || (sh.t < 0.35 && s.spd > 0.15))) go = false;
    if (kind === 'ledge') { const hw = widthAt(seg[3], s.x) / 200; if (Math.abs(com(s.b, s.u)) > hw * 0.55 || Math.abs(s.bv) > 0.08 || s.gustWarn > 0 || s.gust > 0) go = false; }
    if (s.sink > 0.05 && !inp.spread) go = false;
    if (s.x >= L.edge - 0.02) {
      go = false;
      const need = needP(s, L);
      if (sh.ph === 'graze' && sh.t > need * CHARGE_T + 0.25 && need <= 1) inp.pounce = true;
    }
    inp.go = go;
    return inp;
  }
  /** 要剛好落在岩羊身上的蓄力（考慮岩羊在飛行時繼續往前吃草）。 */
  function needP(s, L) {
    let target = s.sh.x - s.x, p = 0.5;
    for (let i = 0; i < 4; i++) { p = pFor(target, L.H); const T = flight(leapV(Math.min(1, p)), L.H).t; target = s.sh.x + (L.sv || 0) * (T + Math.max(0, p * CHARGE_T - s.ct)) - s.x; }
    return p;
  }

  function stars(s, lvI) {
    if (s.res !== 'done') return 0;
    const L = level(lvI);
    let n = 1;
    if (s.maxAlert < 60) n++;
    const k = L.star3;
    if ((k === 'bull' && Math.abs(s.landD) <= BULL) || (k === 'nosink' && s.maxSink < 0.25) || (k === 'steady' && s.outMax === 0) || (k === 'photo' && s.photos >= 2)) n++;
    return n;
  }

  // ---------- 研究站 ----------
  // 雪地靴：同樣重 40 公斤（家貓除外），不同的腳踩在雪上（雪撐得住 7.5 kPa）
  const FEET = [
    { id: 'shoe', mass: 40, area: 320 },      // 小孩的運動鞋：兩隻腳各 160 cm²
    { id: 'paw', mass: 40, area: 400 },       // 雪豹平常的腳掌
    { id: 'spread', mass: 40, area: 800 },    // 雪豹張開的大腳掌
    { id: 'snowshoe', mass: 40, area: 2000 }, // 穿雪鞋的小孩
  ];
  const footP = (f) => pressure(f.area, 1, f.mass);
  const footSink = (f, thr = THR.snow) => clamp((footP(f) - thr) / thr, 0, 1);
  // 找重心：身體偏多少（cm）、岩面多寬（cm）
  const BAL = [{ body: 12, width: 12 }, { body: -10, width: 10 }, { body: 24, width: 12 }];
  /** 尾巴偏移 tail（cm，相對身體）時，整體重心（cm）和是否站得住。 */
  function balCheck(r, tail) { const xc = (40 * r.body + 6 * (r.body + tail)) / 46, h = Math.min(r.width, 20) / 2; return { xc, h, ok: Math.abs(xc) <= h + 1e-9 }; }
  const BAL_TAILS = [-60, -40, -20, 0, 20, 40, 60];
  // 聽聽誰在叫
  const VOICE = [{ id: 'roar', leopard: false }, { id: 'chuff', leopard: true }, { id: 'mew', leopard: true }, { id: 'yowl', leopard: true }];
  // 親戚樹
  const KIN = ['lion', 'tiger', 'cat'];
  const KIN_ANSWER = 'tiger';
  // AI 認斑紋：三隻認識的雪豹＋四張相機照片（其中一張是新的雪豹）
  const CATS = [{ id: 'A', seed: 11 }, { id: 'B', seed: 29 }, { id: 'C', seed: 47 }];
  const PHOTOS = [{ cat: 'B', dx: 4, dy: -3 }, { cat: 'A', dx: -5, dy: 2 }, { cat: 'new', seed: 83, dx: 0, dy: 0 }, { cat: 'C', dx: 3, dy: 4 }];
  /** 一隻雪豹身側的梅花斑（在 100×60 的範圍裡，同一隻雪豹每次都一樣）。 */
  function rosettes(seed) {
    const r = rng(seed * 131 + 7), out = [];
    let guard = 0;
    while (out.length < 11 && guard++ < 400) {
      const x = 8 + r() * 84, y = 8 + r() * 44, rad = 4 + r() * 4;
      if (out.every((o) => Math.hypot(o.x - x, o.y - y) > o.r + rad + 3)) out.push({ x, y, r: rad, open: r() < 0.7, k: Math.floor(r() * 4) + 3, rot: r() * 6.28 });
    }
    return out;
  }

  // ---------- 收集卡 ----------
  const RECORDS = [{ id: 'ghost' }, { id: 'boots' }, { id: 'tail' }, { id: 'leap' }, { id: 'spiti' }, { id: 'oops' }, { id: 'feet' }, { id: 'balance' }, { id: 'blanket' }, { id: 'voice' }, { id: 'kin' }, { id: 'ai' }];

  const api = { G, MASS, TAIL, AREA, SPREAD, TAIL_L, TAIL_K, THR, VMAX, ACC, DEC, SPREAD_CAP, LEDGE_CAP, STALK, LOUD, STEP, CAM_SLOW, ALERT_FAIL, ANG, VMIN, VLEAP, CHARGE_T, CATCH, BULL,
    K_IN, K_OUT, K_WALL, DAMP, onRidge, widthAt, FALL_T, FALL_B, TAIL_RATE, TAIL_BACK,
    pressure, gaitLoad, com, noiseOf, leapV, flight, maxRange, pFor, tri, LEVELS, level, segAt, zoneOf, sheepStart, escX, rng, start, step, flyPos, preview,
    autopilot, needP, stars, FEET, footP, footSink, BAL, balCheck, BAL_TAILS, VOICE, KIN, KIN_ANSWER, CATS, PHOTOS, rosettes, RECORDS, clamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SnowpawModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
