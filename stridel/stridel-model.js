// 鴕鳥快跑——規則、物理、計分（純函式，可以用 node 測）。
// 速度＝步幅 × 步頻：左右腳輪流踩，前腳擺到前面（綠色區）再踩下一步，步子最大又不會太慢；
// 踩太快會腳打結跌倒、一直衝最快會累；獅子跳起來的時候用翅膀急轉彎；守巢時把自己的蛋放中間、看準了再踢。
// 數字是遊戲設定（公尺、秒），不是測量值；真實的數字寫在 config.js 的 formula／limit。
(function (root) {
  'use strict';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;

  // ---------- 跑步 ----------
  const DT = 1 / 120;
  const TSW = 0.3;           // 前腳從後面擺到最前面要 0.3 秒
  const SMAX = 4.4;          // 腳擺到最前面時的一步（公尺）；連續好節奏最多 5.3 公尺
  const FAST = 0.45;         // 比 0.45 × TSW 還快就踩下一步＝腳打結（大約每秒 7.4 步以上）
  const GOOD0 = 0.6, GOOD1 = 1.0;   // 好節奏：0.6～1.0 × TSW（每秒大約 3.3～5.5 步）
  const SLOW = 1.4;          // 比 1.4 × TSW 還慢＝節奏斷掉
  const CMAX = 5, COMBO_K = 0.04;   // 連續好節奏：步幅最多多 20%（身體順了，腿伸得更開）
  const FAST_BAL = 0.42, SAME_BAL = 0.55, BAL_DECAY = 0.55, FALL_T = 1.3;
  const TAU = 0.32;          // 速度跟上「步幅 × 步頻」的時間
  const ACC = 5.5, DEC = 14; // 加速最多每秒快 5.5 m/s（大約 4 秒從站著到最快）
  const VMAX = 20.3;         // 大約時速 73 公里
  const VEASY = 13.9;        // 時速 50 公里：比這個慢不會累（San Diego Zoo：可以一直用時速 50 公里跑）
  const DRAIN0 = 0.05, DRAIN1 = 0.2, REGEN = 0.07, TIRED_K = 0.72, TIRED_OFF = 0.35;
  const SAND_OK = 3.0, SAND_K = 0.3; // 沙地：一步超過 3 公尺的部分只有 30% 有用（大步會陷下去、往後滑）
  const START_STRIDE = 1.4;  // 站著起跑的第一步
  // 翅膀急轉彎
  const SWERVE_T = 0.7, WING_CD = 1.1, WING_SLOW = 0.88;
  // 獅子
  const POUNCE_D = 7, CROUCH_T = 0.45, LEAP_T = 0.5, LAND_D = 1.6, CATCH_D = 1.0, TUMBLE_T = 1.3, POUNCE_CD = 1.6;
  const AMBUSH_GAP = 12;

  const LEVELS = [
    { id: 'run', dist: 250, par: 24, wing: false, spot: false, sand: [], lion: { v: 10, delay: 1.2, gap: 28, burst: Infinity, tiredV: 10, pounce: false, giveUp: 60 } },
    { id: 'wing', dist: 320, par: 30, wing: true, spot: false, sand: [], lion: { v: 18.5, v0: 16, delay: 0.8, gap: 15, burst: 8, tiredV: 7, pounce: true, giveUp: 40 } },
    { id: 'eyes', dist: 340, par: 32, wing: true, spot: true, sand: [[70, 125], [200, 255]], hide: { gap: 56, v: 2.0, period: 2.8, on: 0.9, first: 1.6 }, lion: { v: 16.5, delay: 0, gap: 0, burst: 9, tiredV: 8, pounce: true, giveUp: 45 } },
    { id: 'nest', nest: true },
    { id: 'record', dist: 900, par: 75, wing: true, spot: true, sand: [[150, 205], [470, 525], [700, 740]], hide: { gap: 60, v: 2.2, period: 3.3, on: 0.65, first: 2.2 }, lion: { v: 17.5, delay: 0, gap: 0, burst: 9, tiredV: 11.5, pounce: true, giveUp: 70 } },
  ];
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];
  const ease = (p) => (1 - Math.cos(Math.PI * clamp(p, 0, 1))) / 2;
  /** 這一步有多長：前腳擺了 D 秒。 */
  function strideOf(D, combo = 0, tired = false, sand = false) {
    let s = SMAX * ease(D / TSW) * (1 + COMBO_K * clamp(combo, 0, CMAX));
    if (tired) s *= TIRED_K;
    if (sand) s = sandEff(s);
    return s;
  }
  const sandEff = (s) => (s <= SAND_OK ? s : SAND_OK + (s - SAND_OK) * SAND_K);
  const sandAt = (Lv, x) => !!(Lv.sand && Lv.sand.some(([a, b]) => x >= a && x <= b));
  /** 節奏好不好：fast（太快，腳打結）、quick（小步快跑）、good（好節奏）、long（大步慢一點）、slow（太慢）。 */
  function rhythm(D) {
    const p = D / TSW;
    if (p < FAST) return 'fast';
    if (p < GOOD0) return 'quick';
    if (p <= GOOD1) return 'good';
    if (p <= SLOW) return 'long';
    return 'slow';
  }
  const kmh = (v) => v * 3.6;
  /** 獅子的耳朵什麼時候從草裡冒出來。 */
  function peeking(Lv, t) {
    const h = Lv.hide; if (!h) return false;
    if (t < h.first) return false;
    return ((t - h.first) % h.period) < h.on;
  }

  function start(lv) {
    const Lv = level(lv);
    if (Lv.nest) return nestStart(lv);
    return {
      lv, t: 0, runT: 0, phase: Lv.spot ? 'graze' : 'run', x: 0, v: 0, vmax: 0, stam: 1, tired: false, bal: 0, falls: 0, fallT: 0, lastFall: -9,
      last: null, lastT: -9, lastD: 1, stride: 0, freq: 0, combo: 0, u: 0, rh: null, swerve: 0, wingCd: 0, steps: 0, dodges: 0, falseN: 0,
      plant: { L: 0.35, R: -0.45 }, prints: [], spotGap: null,
      lion: Lv.spot ? { x: -Lv.hide.gap, v: 0, mode: 'hide', t: 0, chaseT: 0, cd: 0, from: 0, to: 0 } : { x: -Lv.lion.gap, v: 0, mode: 'wait', t: 0, chaseT: 0, cd: 0, from: 0, to: 0 },
      res: null, why: null, ev: [],
    };
  }

  /** 前進一小步。inp＝{ step: 'L'|'R'|null, wing, spot }（都是「剛按下去」）。會直接改 s。 */
  function step(s, inp, dt = DT, lvArg) {
    if (s.nest) return nestStep(s, inp, dt);
    s.ev = [];
    if (s.res) return s;
    const Lv = level(lvArg ?? s.lv), L = s.lion;
    s.t += dt;
    s.wingCd = Math.max(0, s.wingCd - dt); s.swerve = Math.max(0, s.swerve - dt); s.bal = Math.max(0, s.bal - BAL_DECAY * dt);
    if (s.phase === 'graze') {
      L.t += dt; L.x += Lv.hide.v * dt;
      if (inp.spot) {
        if (peeking(Lv, s.t) || peeking(Lv, s.t - 0.25)) { s.phase = 'run'; s.spotGap = -L.x; L.mode = 'chase'; L.t = 0; L.v = 4; s.ev.push('spot'); }
        else { s.falseN++; s.ev.push('false'); }
      }
      if (s.phase === 'graze' && -L.x <= AMBUSH_GAP) { s.phase = 'run'; s.spotGap = 0; L.mode = 'chase'; L.t = 0; L.v = 8; s.ev.push('ambush'); }
      return s;
    }
    s.runT += dt;
    // 腳
    if (s.fallT > 0) {
      s.fallT -= dt;
      if (s.fallT <= 0) { s.ev.push('up'); s.last = null; }
    } else if (inp.step) {
      const since = s.t - s.lastT;
      if (s.last === inp.step && since < 1.2) { s.bal += SAME_BAL; s.combo = 0; s.ev.push('same'); }
      else {
        const sand = sandAt(Lv, s.x);
        let D, st;
        if (s.last === null || since > 1.2) { D = 0.4; st = START_STRIDE; s.rh = 'start'; }
        else {
          D = since; s.rh = rhythm(D);
          if (s.rh === 'fast') { s.bal += FAST_BAL; s.combo = 0; s.ev.push('fast'); }
          else if (s.rh === 'good') { s.combo = Math.min(CMAX, s.combo + 1); s.ev.push('good'); }
          else if (s.rh === 'slow') s.combo = 0;
          st = strideOf(D, s.combo, s.tired, sand);
        }
        s.stride = st; s.lastD = D; s.freq = 1 / D; s.u = st / D;
        s.last = inp.step; s.lastT = s.t; s.steps++;
        s.plant[inp.step] = s.x + 0.45;
        s.prints.push({ x: s.x + 0.45, f: inp.step, sand, st }); if (s.prints.length > 24) s.prints.shift();
        s.ev.push('step'); if (sand) s.ev.push('sand');
      }
      if (s.bal >= 1) { s.fallT = FALL_T; s.falls++; s.lastFall = s.t; s.bal = 0; s.combo = 0; s.ev.push('fall'); }
    }
    // 速度：跟著「步幅 × 現在的步頻」走；不踩了就慢慢停下來
    const since = s.t - s.lastT;
    const target = s.fallT > 0 || s.last === null ? 0 : Math.min(VMAX, s.stride / Math.max(s.lastD, since));
    s.v += clamp((target - s.v) * (1 - Math.exp(-dt / (s.fallT > 0 ? 0.18 : TAU))), -DEC * dt, ACC * dt);
    s.x += s.v * dt; s.vmax = Math.max(s.vmax, s.v);
    // 體力：比時速 50 公里快就會累
    if (s.v > VEASY) s.stam -= (DRAIN0 + DRAIN1 * (s.v - VEASY) / (VMAX - VEASY)) * dt; else s.stam += REGEN * dt;
    s.stam = clamp(s.stam, 0, 1);
    if (!s.tired && s.stam <= 0) { s.tired = true; s.ev.push('tired'); }
    else if (s.tired && s.stam >= TIRED_OFF) { s.tired = false; s.ev.push('rested'); }
    // 翅膀急轉彎
    if (inp.wing && Lv.wing && s.wingCd <= 0 && s.fallT <= 0) { s.swerve = SWERVE_T; s.wingCd = WING_CD; s.v *= WING_SLOW; s.ev.push('wing'); }
    lionStep(s, Lv, dt);
    if (!s.res && s.x >= Lv.dist) { s.res = 'done'; s.ev.push('goal'); }
    return s;
  }
  function caught(s, why) {
    s.res = 'caught';
    if (s.spotGap === 0 && s.runT < 6) s.why = 'ambush';
    else if (why === 'pounce') s.why = 'pounce';
    else if (s.fallT > 0 || s.t - s.lastFall < 2.5) s.why = 'fall';
    else if (s.tired) s.why = 'tired';
    else s.why = 'slow';
    s.ev.push('caught');
  }
  function lionStep(s, Lv, dt) {
    const L = s.lion, P = Lv.lion; L.t += dt;
    const gap = s.x - L.x;
    if (L.mode === 'wait') { if (s.t >= P.delay) { L.mode = 'chase'; L.t = 0; L.v = P.v0 || 0; s.ev.push('roar'); } return; }
    if (L.mode === 'gone') { L.v = Math.max(0, L.v - 6 * dt); L.x += L.v * dt; return; }
    if (L.mode === 'chase') {
      L.chaseT += dt; L.cd -= dt;
      const tired = L.chaseT >= P.burst;
      if (tired && !L.said) { L.said = true; s.ev.push('liontired'); }
      const vt = tired ? P.tiredV : P.v;
      L.v += (vt - L.v) * (1 - Math.exp(-dt / 0.6)); L.x += L.v * dt;
      const g = s.x - L.x;
      if (P.pounce && !tired && g < POUNCE_D && L.cd <= 0) { L.mode = 'crouch'; L.t = 0; s.ev.push('crouch'); }
      else if (g <= CATCH_D) caught(s, 'run');
      else if (tired && g > P.giveUp) { L.mode = 'gone'; s.ev.push('giveup'); }
      return;
    }
    if (L.mode === 'crouch') {
      L.x += L.v * 0.6 * dt;
      if (s.x - L.x <= CATCH_D) { caught(s, 'run'); return; }
      if (L.t >= CROUCH_T) { L.mode = 'leap'; L.t = 0; L.from = L.x; L.to = s.x + s.v * LEAP_T; s.ev.push('leap'); }
      return;
    }
    if (L.mode === 'leap') {
      const k = Math.min(1, L.t / LEAP_T); L.x = lerp(L.from, L.to, k);
      if (k >= 1) {
        if (s.swerve > 0) { L.mode = 'tumble'; L.t = 0; L.v = 0; L.cd = POUNCE_CD; s.dodges++; s.ev.push('miss'); }
        else if (s.x - L.x < LAND_D) caught(s, 'pounce');
        else { L.mode = 'chase'; L.cd = POUNCE_CD; s.ev.push('short'); }
      }
      return;
    }
    if (L.mode === 'tumble') { L.x += Math.max(0, 6 - L.t * 8) * dt; if (L.t >= TUMBLE_T) { L.mode = 'chase'; L.t = 0; } }
    void gap;
  }

  /** 示範／自動過關用：好節奏、沙地小步快跑、累了先慢下來、獅子跳起來才轉彎。 */
  function autopilot(s) {
    if (s.nest) return nestAuto(s);
    const Lv = level(s.lv), L = s.lion, out = { step: null, wing: false, spot: false };
    if (s.phase === 'graze') { if (s.t > Lv.hide.first + 0.15 && peeking(Lv, s.t) && peeking(Lv, s.t - 0.15)) out.spot = true; return out; }
    if (s.fallT > 0) return out;
    const since = s.t - s.lastT, gap = s.x - L.x;
    const lionTired = L.mode === 'gone' || L.chaseT >= Lv.lion.burst;
    let D = 0.22;
    if (sandAt(Lv, s.x + 0.5)) D = 0.16;
    if ((s.tired || s.stam < 0.25) && (lionTired ? gap > 6 : gap > 22)) D = s.tired ? 0.25 : 0.36;
    if (s.last === null || since >= D) out.step = s.last === 'L' ? 'R' : 'L';
    if (L.mode === 'leap' && L.t >= 0.12 && s.swerve <= 0 && s.wingCd <= 0) out.wing = true;
    return out;
  }

  // ---------- 守巢 ----------
  const N_CENTER = 5, N_OUTER = 7, ARRANGE_T = 16, GUARD_T = 24;
  const NEST_R = 2.2, KMIN = 2.7, KMAX = 4.2, KMID = 3.45, KPERF = 0.35, KICK_CD = 1.1;
  const FOES = { jackal: { v: 3.2 }, hyena: { v: 4.0, feint: 6.2, wait: 0.9, dash: 6.5 } };
  const WAVES = [[1.0, 'L', 'jackal'], [3.6, 'R', 'jackal'], [6.4, 'L', 'jackal'], [7.6, 'R', 'jackal'], [10.6, 'L', 'hyena'], [13.4, 'R', 'jackal'], [14.1, 'L', 'jackal'], [16.8, 'R', 'hyena'], [19.6, 'L', 'jackal'], [20.3, 'R', 'jackal']];
  // 一開始：中間 5 顆（自己的 2 顆）、外圈 7 顆（自己的 2 顆）
  const EGG_START = [['c', 1], ['c', 0], ['c', 0], ['c', 1], ['c', 0], ['o', 0], ['o', 1], ['o', 0], ['o', 0], ['o', 0], ['o', 1], ['o', 0]];
  function nestStart(lv) {
    const slots = { c: 0, o: 0 };
    return {
      lv, nest: true, t: 0, gt: 0, phase: 'arrange', eggs: EGG_START.map(([ring, own], i) => ({ id: i, own: !!own, ring, slot: slots[ring]++, gone: false, wob: 0 })),
      foes: [], wave: 0, kickCd: 0, kick: null, kicks: 0, perfect: 0, whiffs: 0, lost: 0, ownLost: 0, swaps: 0, wrongTaps: 0, perfectStart: false,
      res: null, why: null, ev: [],
    };
  }
  const misplaced = (s) => s.eggs.filter((e) => !e.gone && ((e.own && e.ring === 'o') || (!e.own && e.ring === 'c' && s.eggs.some((o) => o.own && !o.gone && o.ring === 'o'))));
  const ownInCenter = (s) => s.eggs.filter((e) => e.own && !e.gone).every((e) => e.ring === 'c');
  /** 點一顆蛋：自己的蛋在外圈＝跟中間一顆別人的蛋交換；別人的蛋在中間＝跟外圈一顆自己的蛋交換。 */
  function nestTap(s, id) {
    if (s.phase !== 'arrange' || s.res) return 'no';
    const e = s.eggs.find((q) => q.id === id && !q.gone); if (!e) return 'no';
    let other = null;
    if (e.own && e.ring === 'o') other = s.eggs.find((q) => !q.gone && !q.own && q.ring === 'c');
    else if (!e.own && e.ring === 'c') other = s.eggs.find((q) => !q.gone && q.own && q.ring === 'o');
    if (!other) { s.wrongTaps++; e.wob = 0.4; return e.own ? 'already' : 'notmine'; }
    [e.ring, other.ring] = [other.ring, e.ring]; [e.slot, other.slot] = [other.slot, e.slot];
    s.swaps++;
    return ownInCenter(s) ? 'allset' : 'swap';
  }
  function nestStep(s, inp, dt) {
    s.ev = [];
    if (s.res) return s;
    s.t += dt;
    for (const e of s.eggs) e.wob = Math.max(0, e.wob - dt);
    if (s.phase === 'arrange') {
      if (inp.tap !== undefined && inp.tap !== null) s.ev.push(`tap:${nestTap(s, inp.tap)}`);
      if (inp.ready || s.t >= ARRANGE_T) { s.phase = 'guard'; s.gt = 0; s.perfectStart = ownInCenter(s); s.ev.push('guard'); }
      return s;
    }
    s.gt += dt; s.kickCd = Math.max(0, s.kickCd - dt);
    if (s.kick) { s.kick.t += dt; if (s.kick.t > 0.35) s.kick = null; }
    while (s.wave < WAVES.length && s.gt >= WAVES[s.wave][0]) {
      const [, side, kind] = WAVES[s.wave++];
      s.foes.push({ side, kind, d: 13, v: FOES[kind].v, mode: 'walk', t: 0, egg: null, y: 0, vy: 0 }); s.ev.push(kind === 'hyena' ? 'hyena' : 'jackal');
    }
    for (const f of s.foes) {
      f.t += dt;
      if (f.mode === 'walk') {
        f.d -= f.v * dt;
        if (f.kind === 'hyena' && !f.feinted && f.d <= FOES.hyena.feint) { f.feinted = true; f.mode = 'feint'; f.t = 0; s.ev.push('growl'); }
        else if (f.d <= NEST_R) grab(s, f);
      } else if (f.mode === 'feint') { if (f.t >= FOES.hyena.wait) { f.mode = 'walk'; f.v = FOES.hyena.dash; } }
      else if (f.mode === 'kicked') { f.d += 14 * dt; f.vy -= 30 * dt; f.y += f.vy * dt; }
      else if (f.mode === 'flee') { f.d += 7 * dt; }
    }
    s.foes = s.foes.filter((f) => !((f.mode === 'kicked' || f.mode === 'flee') && f.d > 16));
    if (inp.kick && s.kickCd <= 0 && !s.res) {
      const side = inp.kick;
      s.kick = { side, t: 0 };
      const cand = s.foes.filter((f) => f.side === side && (f.mode === 'walk' || f.mode === 'feint') && f.d >= KMIN && f.d <= KMAX).sort((a, b) => a.d - b.d)[0];
      if (cand) {
        const perf = Math.abs(cand.d - KMID) <= KPERF;
        cand.mode = 'kicked'; cand.vy = 9; cand.t = 0; s.kicks++; if (perf) s.perfect++;
        s.ev.push(perf ? 'perfect' : 'kick');
      } else { s.whiffs++; s.kickCd = KICK_CD; s.ev.push('whiff'); }
    }
    if (!s.res && s.wave >= WAVES.length && s.gt >= GUARD_T && !s.foes.some((f) => f.mode === 'walk' || f.mode === 'feint')) { s.res = 'done'; s.ev.push('goal'); }
    return s;
  }
  function grab(s, f) {
    const live = s.eggs.filter((e) => !e.gone);
    const outer = live.filter((e) => e.ring === 'o').sort((a, b) => (f.side === 'L' ? a.slot - b.slot : b.slot - a.slot));
    const pick = outer[0] || live.filter((e) => e.ring === 'c').sort((a, b) => (f.side === 'L' ? a.slot - b.slot : b.slot - a.slot))[0];
    f.mode = 'flee'; f.t = 0;
    if (!pick) return;
    pick.gone = true; f.egg = pick.own ? 'own' : 'other'; s.lost++;
    s.ev.push(pick.own ? 'grabown' : 'grab');
    if (pick.own) { s.ownLost++; s.res = 'caught'; s.why = 'egg'; }
  }
  function nestAuto(s) {
    if (s.phase === 'arrange') {
      if (s.t < 0.8) return {};
      const m = s.eggs.find((e) => e.own && e.ring === 'o' && !e.gone);
      if (m && (s.t % 0.5) < DT * 1.5) return { tap: m.id };
      if (!m && s.t > 1) return { ready: true };
      return {};
    }
    for (const f of s.foes) if ((f.mode === 'walk' || f.mode === 'feint') && Math.abs(f.d - KMID) <= 0.2 && s.kickCd <= 0) return { kick: f.side };
    return {};
  }

  // ---------- 星星 ----------
  /** 跑步：過關、沒有跌倒、標準時間內。最後一關：過關、衝到時速 70 公里、沒有跌倒。守巢：過關、一顆蛋都沒少、一開始就把自己的蛋都放中間。 */
  function starList(s) {
    const Lv = level(s.lv);
    if (s.res !== 'done') return [false, false, false];
    if (Lv.nest) return [true, s.lost === 0, s.perfectStart];
    if (Lv.id === 'record') return [true, kmh(s.vmax) >= 69.5, s.falls === 0];
    return [true, s.falls === 0, s.runT <= Lv.par];
  }
  const stars = (s) => starList(s).filter(Boolean).length;

  // ---------- 研究站 ----------
  // 步幅 × 步頻（舊實驗「鴕鳥快跑：兩腳的節奏」）
  const GAIT = { s: [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5], f: [1, 1.5, 2, 2.5, 3, 3.5, 4] };
  const GAIT_TARGETS = [{ id: 'jog', v: 10 }, { id: 'cruise', v: 14 }, { id: 'sprint', v: 20 }];
  /** 每隻腳接地的時間占一整圈的多少（腳在地上踩住大約 LC 公尺）：步幅越大越短；小於 0.5 就會兩腳都離地（騰空）。 */
  // 步幅 s（公尺）：每隻腳在地上大約踩住 LC＝2.2 公尺的一段，步子比這長就會騰空
  const LC = 2.2;
  const duty = (s) => clamp(LC / (2 * s), 0, 1);
  const aerial = (s) => Math.max(0, 1 - LC / s);
  const gaitHit = (s, f, target) => Math.abs(s * f - target) < 0.01;
  // 抗體口罩的步驟
  const MASK_STEPS = ['vaccine', 'egg', 'extract', 'filter', 'glow'];
  const MASK_FILTERS = [{ id: 'a', virus: false }, { id: 'b', virus: true }, { id: 'c', virus: false }];
  // 頭埋沙？對或錯
  const MYTH = [{ id: 'bury', truth: false }, { id: 'turn', truth: true }, { id: 'run', truth: true }];
  // 普通鴕鳥還是索馬利鴕鳥：neck＝脖子和腿的顏色、ring＝脖子下面的白色圈圈
  const BIRDS = [{ id: 1, sp: 'somali', neck: '#7f93ad', ring: false }, { id: 2, sp: 'common', neck: '#e59aa2', ring: true }, { id: 3, sp: 'somali', neck: '#6d84a8', ring: false }, { id: 4, sp: 'common', neck: '#f0a7a0', ring: true }, { id: 5, sp: 'common', neck: '#d98f99', ring: true }, { id: 6, sp: 'somali', neck: '#8aa0bd', ring: false }];

  const RECORDS = [{ id: 'run' }, { id: 'wing' }, { id: 'eyes' }, { id: 'nest' }, { id: 'record' }, { id: 'oops' }, { id: 'gait' }, { id: 'mask' }, { id: 'myth' }, { id: 'somali' }];

  const api = {
    DT, TSW, SMAX, ACC, DEC, FAST, GOOD0, GOOD1, SLOW, CMAX, COMBO_K, VMAX, VEASY, TIRED_K, TIRED_OFF, SAND_OK, SAND_K, START_STRIDE, FALL_T,
    SWERVE_T, WING_CD, POUNCE_D, CROUCH_T, LEAP_T, LAND_D, CATCH_D, TUMBLE_T, AMBUSH_GAP,
    LEVELS, level, ease, strideOf, sandEff, sandAt, rhythm, kmh, peeking, start, step, autopilot, caught,
    N_CENTER, N_OUTER, ARRANGE_T, GUARD_T, NEST_R, KMIN, KMAX, KMID, KPERF, FOES, WAVES, nestStart, nestTap, nestStep, misplaced, ownInCenter,
    starList, stars, GAIT, GAIT_TARGETS, duty, aerial, gaitHit, MASK_STEPS, MASK_FILTERS, MYTH, BIRDS, RECORDS, clamp, lerp,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.StridelModel = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
