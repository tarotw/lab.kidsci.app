'use strict';
// 獨角鯨的長牙與深潛：慢慢靠近、用長牙敲暈鱈魚再吸進嘴裡；算好氧氣，留一份給回程（游得越快，每一公尺花的氧氣越多）；
// 冰縫換氣、1500 公尺的黑暗深海、虎鯨來了的「心跳悖論」、船的噪音（深潛獵人）。再到長牙研究室（長牙研究室）。
// 純函式和規則，可以用 node 測，畫面在 diveoxy.js。
(function (root) {
  // 單位：「格」和秒。深度 1 格＝遊戲的 10 公尺（畫面不是真實比例）；氧氣 0–100 是遊戲數字。
  const CRUISE = 10;          // 平常游的速度（格／秒）
  const SPRINT = 18;          // 衝刺的速度
  const SLOW_ZONE = 10;       // 頭離手指的點越近游得越慢：速度＝平常 × (距離 − 0.5) ÷ 10（最多 1 倍）
  const ACCEL = 6;            // 速度跟上去的快慢（每秒）
  const BODY = 2.6;           // 身體中心到頭的距離
  const TUSK = 4.6;           // 長牙的長度
  const ICE = 1.6;            // 冰層厚度（有冰的地方浮不上去）
  const SURF = 1.3;           // 頭離水面這麼近、上面沒有冰，就能換氣
  const REFILL = 45;          // 換氣：每秒氧氣回來多少
  const HIT_R = 2.4;          // 長牙敲得到的距離（魚離長牙這條線多近）
  const TAP_CD = 0.45;        // 敲一下之後要等多久
  const STUN = 5;             // 鱈魚被敲暈幾秒
  const EAT_R = 2.3;          // 頭離魚這麼近就吸進嘴裡
  /** 耗氧（每秒）＝ k × (0.5 + 0.7 × u³)，u＝速度 ÷ 平常速度。停著 0.5k、平常 1.2k、衝刺 4.6k。
   *  每一格（距離）要花的氧氣：平常 0.12k、衝刺 0.25k，衝刺每一格貴了一倍。 */
  const o2Rate = (speed, k) => { const u = Math.min(SPRINT / CRUISE, speed / CRUISE); return k * (0.5 + 0.7 * u * u * u); };
  // 魚：鱈魚（cod）一定要先敲暈；比目魚（halibut）趴在海底，慢慢靠近就能吸進嘴裡。
  const FISH = {
    cod: { tap: true, scareR: 4.6, scareV: 0.72, flee: 22, wander: 2.4 },
    halibut: { tap: false, scareR: 5, scareV: 0.55, flee: 9, wander: 0.5 },
  };
  // 關卡
  // W 世界寬、floor 海底深度（[x, 深度] 的折線）、holes 冰縫（沒有就是整片開放的水面）、goal 要吃幾條、k 耗氧倍率、
  // dark 深海很暗、orca 虎鯨來的時間、safeX 淺灘浮冰區（虎鯨進不來）、ship 船（噪音）、start 出發點
  const LEVELS = [
    { id: 'cod', W: 72, floor: [[0, 16], [20, 20], [44, 24], [72, 18]], goal: 6, k: 1.6, start: [10, 0.4],
      fish: [['cod', 30, 8, 4, 3], ['cod', 54, 13, 5, 3]] },
    { id: 'ice', W: 90, floor: [[0, 34], [30, 58], [60, 66], [90, 56]], holes: [[7, 15], [70, 77]], goal: 8, k: 3.4, start: [11, 0.4],
      fish: [['cod', 36, 30, 5, 3.5], ['cod', 56, 46, 5, 3.5]] },
    { id: 'deep', W: 80, floor: [[0, 120], [18, 150], [80, 152]], holes: [[6, 13]], goal: 4, k: 1.75, dark: true, start: [9.5, 0.4],
      fish: [['halibut', 32, 0, 1], ['halibut', 40, 0, 1], ['halibut', 49, 0, 1], ['halibut', 58, 0, 1], ['halibut', 66, 0, 1], ['halibut', 74, 0, 1]] },
    { id: 'orca', W: 100, floor: [[0, 6], [14, 9], [22, 36], [100, 44]], goal: 8, k: 2, safeX: 17, orca: [[9, 15], [40, 14]], start: [9, 0.4],
      fish: [['cod', 50, 14, 5, 3.5], ['cod', 80, 22, 5, 3.5]] },
    { id: 'fjord', W: 108, floor: [[0, 40], [20, 95], [50, 110], [108, 105]], goal: 6, k: 1.8, dark: true, start: [12, 0.4],
      ship: { x0: 118, v: -3.2, R: 42 },
      fish: [['cod', 28, 16, 4, 3.5], ['cod', 82, 20, 4, 3.5], ['halibut', 34, 0, 1], ['halibut', 48, 0, 1], ['halibut', 70, 0, 1], ['halibut', 90, 0, 1]] },
  ];
  const PAR = [24, 36, 52, 58, 72];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };
  /** 海底在 x 的深度。 */
  function floorAt(i, x) {
    const F = level(i).floor;
    if (x <= F[0][0]) return F[0][1];
    for (let k = 1; k < F.length; k++) if (x <= F[k][0]) { const [a, da] = F[k - 1], [b, db] = F[k]; return da + (db - da) * (x - a) / (b - a); }
    return F[F.length - 1][1];
  }
  /** x 這裡的水面是不是開的（沒有冰）。 */
  const openAt = (i, x) => { const H = level(i).holes; return !H || H.some(([a, b]) => x >= a && x <= b); };
  /** 最近的換氣點（水面上開的地方）。 */
  function nearestAir(i, x) {
    const H = level(i).holes;
    if (!H) return { x, d: 0 };
    let best = null;
    for (const [a, b] of H) { const px = Math.min(b - 1, Math.max(a + 1, x)); if (!best || Math.abs(px - x) < Math.abs(best.x - x)) best = { x: px, d: 0 }; }
    return best;
  }
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function makeFish(i) {
    const r = rng(777 + i * 131), out = [];
    for (const [kind, x, d, n, spread] of level(i).fish) {
      for (let k = 0; k < n; k++) {
        const fx = kind === 'halibut' ? x + (r() - 0.5) * 2 : x + (r() - 0.5) * 2 * spread;
        const fd = kind === 'halibut' ? floorAt(i, fx) - 0.7 : d + (r() - 0.5) * 2 * spread * 0.6;
        out.push({ kind, x: fx, d: fd, ax: fx, ad: fd, ph: r() * 6.28, sp: 0.6 + r() * 0.8, stun: 0, flee: 0, fx: 0, fd: 0, eaten: false });
      }
    }
    return out;
  }
  function start(i) {
    const l = level(i);
    return {
      lv: i, t: 0, x: l.start[0], d: l.start[1], vx: 0, vd: 0, head: 0, o2: 100, minO2: 100, fear: 0, panic: 0, panics: 0,
      eaten: 0, fish: makeFish(i), tapT: 0, swing: 0, taps: 0, hits: 0, scares: 0, res: null, air: true, loud: false,
      orca: l.orca ? { x: l.W + 30, d: 10, vx: 0, vd: 0, on: false, warn: false, k: 0, gone: true } : null,
      ship: l.ship ? { x: l.ship.x0 } : null, ev: [], ap: { breathe: false },
    };
  }
  const speedOf = (s) => Math.hypot(s.vx, s.vd);
  const headPos = (s) => ({ x: s.x + Math.cos(s.head) * BODY, d: s.d + Math.sin(s.head) * BODY });
  const tipPos = (s) => ({ x: s.x + Math.cos(s.head) * (BODY + TUSK), d: s.d + Math.sin(s.head) * (BODY + TUSK) });
  /** 點到線段的距離。 */
  function segDist(px, py, ax, ay, bx, by) {
    const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy || 1;
    const t = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / L));
    return Math.hypot(px - ax - vx * t, py - ay - vy * t);
  }
  /** 魚在不在長牙敲得到的地方。 */
  const inReach = (s, f) => { const h = headPos(s), p = tipPos(s); return segDist(f.x, f.d, h.x, h.d, p.x, p.d) < HIT_R; };
  /** 從這裡回到最近的換氣點，用平常的速度要花多少氧氣（返程線）。 */
  function returnNeed(s, i) {
    const a = nearestAir(i, s.x), l = level(i);
    const h = headPos(s);
    const dist = Math.hypot(a.x - h.x, a.d - h.d);
    return dist / CRUISE * o2Rate(CRUISE, l.k);
  }
  /** 船（噪音）到獨角鯨的距離；沒有船就是很遠。 */
  const shipDist = (s) => (s.ship ? Math.hypot(s.ship.x - s.x, s.d) : 1e9);
  /** 心跳（每分鐘，顯示用）：水面 60；潛水時 20 → 越深越慢（最慢 10）；嚇到（害怕 > 60 或驚慌）只剩 4 下。 */
  function heart(s) {
    if (s.panic > 0 || s.fear > 60) return 4;
    if (s.air) return 60;
    return Math.max(10, 20 - s.d / 15);
  }
  /** 往前算 dt 秒（會改 s，也回傳 s）。input：tx、td（手指點的地方，頭會游過去；沒有就慢慢滑行停下）、sprint（按住衝刺）、tap（按一下敲）。 */
  function step(s, input, dt, i) {
    if (s.res) return s;
    const l = level(i), inp = input || {};
    s.ev = [];
    s.t += dt;
    // ---- 害怕：虎鯨靠近、船的噪音 ----
    let threat = null, scare = 0;
    if (s.orca && s.orca.on) {
      const od = Math.hypot(s.orca.x - s.x, s.orca.d - s.d);
      if (od < 40) { scare += 110 * (1 - od / 40); threat = { x: s.orca.x, d: s.orca.d }; }
    }
    if (s.ship) {
      s.ship.x = l.ship.x0 + l.ship.v * s.t;
      const sd = shipDist(s);
      s.loud = sd < l.ship.R;
      if (s.loud) { scare += 34 * (1 - sd / l.ship.R) + 8; if (!threat) threat = { x: s.ship.x, d: -2 }; }
    }
    const safe = l.safeX && s.x < l.safeX;
    if (scare > 0 && !(safe && !s.loud)) s.fear = Math.min(100, s.fear + scare * dt);
    else s.fear = Math.max(0, s.fear - (safe ? 45 : 18) * dt);
    if (s.fear >= 100 && s.panic <= 0) { s.panic = 2.4; s.panics++; s.ev.push('panic'); s.panicFrom = threat || { x: s.x + 10, d: s.d }; }
    if (s.panic > 0) { s.panic -= dt; if (s.panic <= 0) { s.panic = 0; s.fear = 62; } }
    // ---- 游泳 ----
    const h = headPos(s);
    let dx = 0, dd = 0, want = 0;
    if (inp.tx != null) {
      dx = inp.tx - h.x; dd = inp.td - h.d;
      const dist = Math.hypot(dx, dd);
      if (dist > 1e-6) { dx /= dist; dd /= dist; }
      want = CRUISE * Math.max(0, Math.min(1, (dist - 0.5) / SLOW_ZONE));
      if (inp.sprint && dist > 1.2) want = SPRINT;
    }
    if (s.panic > 0) {
      // 嚇到了：拚命游、停不下來（往威脅的反方向，手指可以帶一點方向）
      let ax = s.x - s.panicFrom.x, ad = s.d - s.panicFrom.d; const al = Math.hypot(ax, ad) || 1; ax /= al; ad /= al;
      const bx = ax * 0.55 + dx * 0.45, bd = ad * 0.55 + dd * 0.45, bl = Math.hypot(bx, bd) || 1;
      dx = bx / bl; dd = bd / bl; want = SPRINT;
    }
    const k = Math.min(1, dt * (inp.tx != null || s.panic > 0 ? ACCEL : 1.6));
    s.vx += (dx * want - s.vx) * k; s.vd += (dd * want - s.vd) * k;
    s.x += s.vx * dt; s.d += s.vd * dt;
    // 牆、冰、海底
    s.x = Math.max(2, Math.min(l.W - 2, s.x));
    const top = openAt(i, s.x) ? 0.2 : ICE + 0.8;
    if (s.d < top) { s.d = top; if (s.vd < 0) s.vd *= 0.2; }
    const bot = floorAt(i, s.x) - 1.1;
    if (s.d > bot) { s.d = bot; if (s.vd > 0) s.vd *= 0.2; }
    // 頭的方向：跟著游的方向轉
    const sp = speedOf(s);
    if (sp > 0.8) {
      const a = Math.atan2(s.vd, s.vx);
      let diff = a - s.head; while (diff > Math.PI) diff -= 2 * Math.PI; while (diff < -Math.PI) diff += 2 * Math.PI;
      s.head += diff * Math.min(1, dt * 7);
    } else if (Math.abs(Math.sin(s.head)) > 0.2) {
      // 停下來時慢慢擺平
      const flat = Math.cos(s.head) >= 0 ? 0 : Math.PI;
      let diff = flat - s.head; while (diff > Math.PI) diff -= 2 * Math.PI; while (diff < -Math.PI) diff += 2 * Math.PI;
      s.head += diff * Math.min(1, dt * 1.2);
    }
    // ---- 氧氣 ----
    const hh = headPos(s);
    const wasAir = s.air;
    s.air = hh.d < SURF && openAt(i, hh.x) && s.d < SURF + 1.2;
    if (s.air) { s.o2 = Math.min(100, s.o2 + REFILL * dt); if (!wasAir) s.ev.push('breath'); }
    else {
      s.o2 -= o2Rate(s.panic > 0 ? SPRINT : sp, l.k) * dt;
      s.minO2 = Math.min(s.minO2, s.o2);
      if (wasAir) s.ev.push('dive');
    }
    if (s.o2 <= 0) { s.o2 = 0; s.res = 'o2'; return s; }
    // ---- 敲 ----
    s.tapT = Math.max(0, s.tapT - dt); s.swing = Math.max(0, s.swing - dt * 3.2);
    if (inp.tap && s.tapT <= 0) {
      if (s.loud) s.ev.push('noisy');
      else if (s.panic > 0) s.ev.push('nopanic');
      else {
        s.tapT = TAP_CD; s.swing = 1; s.taps++;
        let hit = 0;
        for (const f of s.fish) if (!f.eaten && f.flee <= 0 && inReach(s, f)) { f.stun = STUN; hit++; }
        s.hits += hit; s.ev.push(hit ? 'hit' : 'tap');
      }
    }
    // ---- 魚 ----
    const v = speedOf(s);
    for (const f of s.fish) {
      if (f.eaten) continue;
      const F = FISH[f.kind];
      const fh = Math.hypot(f.x - hh.x, f.d - hh.d);
      if (f.stun > 0) {
        f.stun -= dt; f.ph += dt * 9;
        if (f.kind === 'cod') f.d += 0.5 * dt;
      } else if (f.flee > 0) {
        f.flee -= dt; f.x += f.fx * dt; f.d += f.fd * dt;
      } else {
        f.ph += dt * f.sp;
        const tx = f.ax + Math.cos(f.ph) * (f.kind === 'cod' ? 2.2 : 0.8), td = f.ad + Math.sin(f.ph * 1.3) * (f.kind === 'cod' ? 1.2 : 0);
        f.x += (tx - f.x) * Math.min(1, dt * F.wander * 0.5); f.d += (td - f.d) * Math.min(1, dt * F.wander * 0.5);
        if (fh < F.scareR && v > F.scareV * CRUISE) {
          let ax = f.x - s.x, ad = f.d - s.d; const al = Math.hypot(ax, ad) || 1;
          f.fx = ax / al * F.flee; f.fd = f.kind === 'halibut' ? 0 : ad / al * F.flee * 0.6; f.flee = 0.9; s.scares++; s.ev.push('scare');
          // 逃開之後，在新的地方停下來
          f.ax = Math.max(4, Math.min(l.W - 4, f.x + f.fx * 0.9)); f.ad = f.kind === 'halibut' ? f.d : Math.max(3, f.d + f.fd * 0.9);
        }
      }
      // 不能游出世界、不能穿過海底
      f.x = Math.max(3, Math.min(l.W - 3, f.x));
      const fb = floorAt(i, f.x) - 0.6;
      if (f.kind === 'halibut') f.d = fb - 0.1; else f.d = Math.max(3, Math.min(fb, f.d));
      if (f.flee <= 0 && f.kind === 'halibut') f.ad = f.d;
      const canEat = f.stun > 0 || (!F.tap && v < F.scareV * CRUISE);
      if (canEat && !s.loud && Math.hypot(f.x - hh.x, f.d - hh.d) < EAT_R) { f.eaten = true; s.eaten++; s.ev.push('eat'); }
    }
    // ---- 虎鯨 ----
    if (s.orca) {
      const o = s.orca, sched = l.orca;
      const visit = sched.find(([at, dur]) => s.t >= at - 3 && s.t < at + dur);
      o.warn = !!visit && s.t < visit[0];
      const active = !!visit && s.t >= visit[0];
      if (active && !o.on) { o.on = true; o.x = l.W + 14; o.d = Math.max(6, Math.min(30, s.d)); s.ev.push('orca'); }
      if (!active && o.on) { o.on = false; s.ev.push('orcagone'); }
      let tx, td, osp;
      if (o.on) { tx = s.x; td = s.d; osp = 14.5; }
      else { tx = l.W + 30; td = 10; osp = 16; }
      const minX = l.safeX + 3.5;
      let ox = tx - o.x, od = td - o.d; const ol = Math.hypot(ox, od) || 1;
      o.vx += (ox / ol * osp - o.vx) * Math.min(1, dt * 2.5); o.vd += (od / ol * osp - o.vd) * Math.min(1, dt * 2.5);
      o.x += o.vx * dt; o.d += o.vd * dt;
      if (o.x < minX) { o.x = minX; if (o.vx < 0) o.vx = 0; }
      o.d = Math.max(1.2, Math.min(floorAt(i, o.x) - 2, o.d));
      if (o.on && Math.hypot(o.x - s.x, o.d - s.d) < 3.4) { s.res = 'orca'; return s; }
    }
    // ---- 過關：吃夠了，回到水面換氣 ----
    if (s.eaten >= l.goal && s.air) s.res = 'win';
    return s;
  }
  /** 星星：過關 1 顆；在標準時間內 1 顆；氧氣一直留 25 以上（留一份給回程）1 顆。 */
  function stars(s, i) {
    if (s.res !== 'win') return 0;
    return 1 + (s.t <= PAR[i] ? 1 : 0) + (s.minO2 >= 25 ? 1 : 0);
  }
  /** 自動駕駛（隊長示範、自動過關用）：回傳 input。 */
  function autopilot(s, i) {
    const l = level(i), h = headPos(s), ap = s.ap;
    const air = nearestAir(i, h.x);
    const goAir = (sprint = false) => ({ tx: air.x, td: -1, sprint });
    // 虎鯨：一聽到就躲進淺灘浮冰區
    if (s.orca && (s.orca.on || s.orca.warn)) {
      const od = Math.hypot(s.orca.x - s.x, s.orca.d - s.d);
      if (s.x > l.safeX - 6 || od < 20) return { tx: Math.max(4, l.safeX - 9), td: 1.5, sprint: s.x > l.safeX - 4 };
      return { tx: Math.max(4, l.safeX - 9), td: -1 };
    }
    if (s.eaten >= l.goal) return goAir();
    const need = returnNeed(s, i);
    if (ap.breathe) { if (s.o2 >= 98) ap.breathe = false; else return goAir(); }
    if (!s.air && s.o2 < need + 14) { ap.breathe = true; return goAir(); }
    // 船：離船太近就先躲遠一點
    const R = l.ship ? l.ship.R + 3 : 0;
    const quiet = (f) => !s.ship || Math.hypot(s.ship.x - f.x, f.d) > R;
    const alive = s.fish.filter((f) => !f.eaten && f.flee <= 0 && quiet(f));
    if (s.ship && (s.loud || !alive.length)) {
      const away = s.ship.x > l.W / 2 ? 8 : l.W - 8;
      return { tx: away, td: Math.min(floorAt(i, away) - 4, 60) };
    }
    if (!alive.length) return { tx: h.x, td: h.d };
    const score = (f) => Math.hypot(f.x - h.x, f.d - h.d) - (f.stun > 0 ? 30 : 0);
    const f = alive.reduce((a, b) => (score(b) < score(a) ? b : a));
    // 吃了這條還回得來嗎？（這條魚到換氣點的距離）
    const back = Math.hypot(air.x - f.x, air.d - f.d) / CRUISE * o2Rate(CRUISE, l.k);
    const go = Math.hypot(f.x - h.x, f.d - h.d) / CRUISE * o2Rate(CRUISE, l.k);
    if (!s.air && s.o2 < back + go + 10) { ap.breathe = true; return goAir(); }
    if (f.stun > 0 || !FISH[f.kind].tap) return { tx: f.x, td: f.d };
    return { tx: f.x, td: f.d, tap: inReach(s, f) };
  }
  // ---------- 紀錄卡 ----------
  const RECORDS = [
    { id: 'myth' }, { id: 'tooth' }, { id: 'drone' }, { id: 'breath' },
    { id: 'deep' }, { id: 'heart' }, { id: 'ship' }, { id: 'narluga' },
  ];
  // ---------- 長牙研究室 ----------
  // Nweeia 等人（2014）：在長牙外面套一個裝水的套子，換成鹹水和淡水時，量到的平均心跳（每分鐘）。
  const TUSK_HR = { fresh: 52.56, salt: 60.42, rest: 56 };
  /** 「這根角其實是……」：第一題答案 tooth（牙齒）、第二題答案 left（左邊）。 */
  const TOOTH_Q = [
    { id: 'what', opts: ['horn', 'tooth', 'bone'], ans: 'tooth' },
    { id: 'side', opts: ['left', 'right'], ans: 'left' },
  ];
  /** 「傳說還是真的？」 */
  const MYTHS = [
    { id: 'unicorn', ans: true },
    { id: 'skewer', ans: false },
    { id: 'females', ans: true },
    { id: 'two', ans: true },
    { id: 'narluga', ans: true },
  ];
  /** 感測實驗：兩杯都試過、而且選對「鹹水心跳比較快」才算完成。 */
  const sensorDone = (tried, pick) => !!(tried.fresh && tried.salt && pick === 'salt');
  const api = {
    CRUISE, SPRINT, BODY, TUSK, ICE, SURF, HIT_R, EAT_R, STUN, FISH, LEVELS, PAR, RECORDS, TUSK_HR, TOOTH_Q, MYTHS,
    level, floorAt, openAt, nearestAir, start, step, stars, autopilot, o2Rate, returnNeed, heart, headPos, tipPos, inReach, speedOf, shipDist, sensorDone,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DiveoxyModel = api;
})(typeof self !== 'undefined' ? self : this);
