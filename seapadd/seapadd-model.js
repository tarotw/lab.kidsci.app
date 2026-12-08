'use strict';
// 海蛇獵殺聯盟的規則（純函式，可以用 node 測）：
// 船槳尾巴游泳（游越快、用的氧氣越多）、用肺呼吸要浮上去換氣（肺也像浮力背心）、
// 鑽進岩縫找鰻魚（只有一個洞＝海蛇咬到；有後門＝鰻魚從後門溜走，鰺魚在後門等著才接得到）、
// 頭鑽進深洞時鯊魚會偷襲尾巴：跟著呼吸的節奏擺「假頭」把牠嚇走。
// 所有數字都是遊戲設定（單位：畫面上的點、秒），不是真的測量值。
(function (root) {
  const W = 640, H = 560, SURF = 44, FLOOR = 540;
  const VMAX = 190;            // 最快的游速（點／秒）
  const SEG = 9, NSEG = 16;    // 身體：16 節，每節 9 點
  const BUOY = 16;             // 肺吸飽時，往上浮的速度（點／秒）
  const AIR_BASE = 1.6, AIR_FAST = 3.6, AIR_PROBE = 2.2, AIR_IN = 40;   // 氧氣：每秒用掉／換氣每秒補回
  const BEAT = 0.6, WIN = 0.2, NEED = 3;   // 假頭：跟著 0.6 秒一拍的節奏，差 0.2 秒以內算「像呼吸」，要 3 下
  const HOLE_R = 15;
  const PI = Math.PI;
  const ROCKS = [
    { x: 130, y: 470, rx: 70, ry: 80 },
    { x: 320, y: 420, rx: 70, ry: 130 },
    { x: 510, y: 470, rx: 70, ry: 80 },
  ];
  // dens：一個獵物的窩。a＝洞口在岩石上的角度（0 右、π 左、-π/2 上）；兩個角度＝前門和後門。deep＝深洞，頭要鑽很久。
  const LEVELS = [
    { id: 'paddle', goal: 4, par: 30, air0: 45, fish: false, shark: false, maxEsc: 0, probe: 1.0, prey: 3,
      dens: [{ r: 0, a: [-0.75] }, { r: 1, a: [PI] }, { r: 1, a: [-0.3] }, { r: 2, a: [-2.35] }], prey0: [0, 1, 3] },
    { id: 'team', goal: 4, par: 42, fish: true, shark: false, maxEsc: 3, probe: 1.0, prey: 2,
      dens: [{ r: 0, a: [PI, 0] }, { r: 1, a: [PI, 0] }, { r: 2, a: [PI, 0] }], prey0: [0, 2] },
    { id: 'fake', goal: 3, par: 45, fish: false, shark: true, maxEsc: 0, probe: 1.0, deepProbe: 2.8, arrive: 2.6, prey: 2,
      dens: [{ r: 0, a: [-0.8], deep: true }, { r: 1, a: [-PI / 2], deep: true }, { r: 2, a: [-2.35], deep: true }], prey0: [0, 2] },
    { id: 'lombok', goal: 6, par: 80, fish: true, shark: true, maxEsc: 3, probe: 1.0, deepProbe: 2.8, arrive: 2.4, prey: 2,
      dens: [{ r: 0, a: [PI, 0] }, { r: 1, a: [-PI / 2], deep: true }, { r: 2, a: [PI, 0] }], prey0: [0, 1] },
  ];
  const RECORDS = [{ id: 'paddle' }, { id: 'team' }, { id: 'fake' }, { id: 'lombok' }, { id: 'land' }, { id: 'mimic' }];
  // 海蛇偵探：6 隻有條紋的動物（真的海蛇或冒牌貨）
  const SPECIMENS = ['krait', 'eel', 'eel', 'krait', 'eel', 'krait'];
  const CLUES = ['head', 'back', 'tail'];
  const SENSE = [{ id: 'water', answer: 0 }, { id: 'land', answer: 0 }, { id: 'genes', answer: 0 }];

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const hyp = Math.hypot;
  function rng(seed) { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  const level = (i) => LEVELS[clamp(i | 0, 0, LEVELS.length - 1)];

  /** 洞口的位置和往外的方向。 */
  function hole(rockIndex, ang) {
    const r = ROCKS[rockIndex], c = Math.cos(ang), s = Math.sin(ang);
    const nx = c / r.rx, ny = s / r.ry, n = hyp(nx, ny);
    return { x: r.x + r.rx * c, y: r.y + r.ry * s, nx: nx / n, ny: ny / n };
  }
  function holesOf(lv) { return level(lv).dens.map((d) => d.a.map((a) => hole(d.r, a))); }

  function start(lv) {
    const L = level(lv), body = [];
    for (let i = 0; i < NSEG; i++) body.push({ x: 300 - i * SEG, y: 110 });
    return {
      lv, t: 0, air: L.air0 || 100, minAir: L.air0 || 100, apUp: false, body, ang: 0, speed: 0, beat: 0, breathing: false,
      catches: 0, snakeC: 0, fishC: 0, esc: 0, res: null, probe: null, leaveT: 0, spawnT: 0, fakeT: 0,
      dens: L.dens.map((d, i) => ({ prey: L.prey0.includes(i), cool: 0 })),
      fish: L.fish ? { x: 560, y: 150, den: -1, side: 0, ready: false } : null,
      shark: { on: false, fled: false, t: 0, x: -80, y: 300, x0: -80, y0: 300, good: 0, used: {}, cool: 0, dir: 1 },
      rnd: rng(1234 + lv * 97), ev: [],
    };
  }
  const tail = (s) => s.body[s.body.length - 1];
  const head = (s) => s.body[0];
  function follow(body) {
    for (let i = 1; i < body.length; i++) {
      const a = body[i - 1], b = body[i], dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy);
      if (d > SEG) { b.x = a.x + (dx / d) * SEG; b.y = a.y + (dy / d) * SEG; }
    }
  }
  /** 撞到岩石就推回岩石表面（沿著岩石滑過去）。 */
  function pushOut(p) {
    for (const r of ROCKS) {
      const dx = (p.x - r.x) / r.rx, dy = (p.y - r.y) / r.ry, q = hyp(dx, dy);
      if (q < 1 && q > 1e-6) { p.x = r.x + (dx / q) * r.rx; p.y = r.y + (dy / q) * r.ry; }
    }
    p.x = clamp(p.x, 8, W - 8); p.y = clamp(p.y, SURF - 10, FLOOR - 6);
  }
  /** 呼吸節奏的第幾拍、離那一拍差幾秒。 */
  function beatAt(t) { const k = Math.round(t / BEAT); return { k, off: Math.abs(t - k * BEAT) }; }
  /** 游泳時每秒用掉的氧氣：尾巴擺得越快（游越快）用越多。 */
  const airUse = (speed) => AIR_BASE + AIR_FAST * (speed / VMAX) ** 2;

  function startProbe(s, di, hi) {
    const L = level(s.lv), d = L.dens[di], H0 = hole(d.r, d.a[hi]), den = s.dens[di];
    const deep = !!d.deep && den.prey;
    s.probe = { den: di, hole: hi, t: 0, dur: !den.prey ? 0.6 : deep ? L.deepProbe : L.probe, x: H0.x, y: H0.y, nx: H0.nx, ny: H0.ny, deep };
    const h = head(s); h.x = H0.x; h.y = H0.y; s.speed = 0; s.ang = Math.atan2(-H0.ny, -H0.nx);
    s.ev.push({ k: 'probe', x: H0.x, y: H0.y });
    if (L.shark && deep) {
      const tl = tail(s), dir = tl.x < h.x ? -1 : tl.x > h.x ? 1 : (h.x < W / 2 ? -1 : 1);
      const x0 = dir < 0 ? -90 : W + 90, y0 = clamp(tl.y - 60, SURF + 40, FLOOR - 120);
      Object.assign(s.shark, { on: true, fled: false, t: 0, x0, y0, x: x0, y: y0, good: 0, used: {}, dir });
      s.ev.push({ k: 'shark', x: x0, y: y0 });
    }
  }
  function spawnPrey(s) {
    const L = level(s.lv), have = s.dens.filter((d) => d.prey).length;
    if (have >= L.prey) return;
    const free = s.dens.map((d, i) => i).filter((i) => !s.dens[i].prey && s.dens[i].cool <= 0 && !(s.probe && s.probe.den === i));
    if (!free.length) return;
    const i = free[Math.floor(s.rnd() * free.length)];
    s.dens[i].prey = true; s.ev.push({ k: 'spawn', den: i });
  }
  function resolveProbe(s) {
    const L = level(s.lv), p = s.probe, d = L.dens[p.den], den = s.dens[p.den];
    if (!den.prey) s.ev.push({ k: 'empty', x: p.x, y: p.y });
    else if (d.a.length === 1) { den.prey = false; s.catches++; s.snakeC++; s.ev.push({ k: 'catch', x: p.x, y: p.y }); }
    else {
      const other = 1 - p.hole, O = hole(d.r, d.a[other]);
      den.prey = false;
      const f = s.fish;
      if (f && f.den === p.den && f.side === other && f.ready) { s.catches++; s.fishC++; s.ev.push({ k: 'fishcatch', x: O.x, y: O.y, nx: O.nx, ny: O.ny }); }
      else { s.esc++; s.ev.push({ k: 'escape', x: O.x, y: O.y, nx: O.nx, ny: O.ny, blocked: !!(f && f.den === p.den && f.side === p.hole) }); }
    }
    den.cool = 1.3; s.spawnT = 1.2;
    const h = head(s); h.x = p.x + p.nx * 16; h.y = p.y + p.ny * 16; s.ang = Math.atan2(p.ny, p.nx);
    s.probe = null; s.leaveT = 0.6;
    if (s.catches >= L.goal) { s.res = 'win'; s.ev.push({ k: 'win' }); }
    else if (L.maxEsc && s.esc >= L.maxEsc) { s.res = 'escape'; s.ev.push({ k: 'lose', why: 'escape' }); }
  }
  /** 擺一下假頭（點一下）。 */
  function fake(s) {
    s.fakeT = 0.45;
    const sh = s.shark;
    if (!s.probe || !sh.on || sh.fled) { s.ev.push({ k: 'wiggle' }); return; }
    const { k, off } = beatAt(s.probe.t);
    if (k >= 1 && off <= WIN && !sh.used[k]) {
      sh.used[k] = true; sh.good++;
      s.ev.push({ k: 'good', n: sh.good });
      if (sh.good >= NEED) { sh.fled = true; sh.t = 0; s.ev.push({ k: 'fooled', x: sh.x, y: sh.y }); }
    } else { sh.good = Math.max(0, sh.good - 1); s.ev.push({ k: 'bad', n: sh.good }); }
  }

  /** 走一小步。inp：{tx,ty}（手指的位置）或 {kx,ky}（方向鍵），fake：這一格點了「假頭」。 */
  function step(s, inp, dt) {
    if (s.res) return s;
    const L = level(s.lv), h = head(s);
    inp = inp || {};
    s.t += dt; s.fakeT = Math.max(0, s.fakeT - dt); s.leaveT = Math.max(0, s.leaveT - dt);
    for (const d of s.dens) d.cool = Math.max(0, d.cool - dt);
    if (s.spawnT > 0) { s.spawnT -= dt; if (s.spawnT <= 0) spawnPrey(s); }
    if (inp.fake) fake(s);
    const sh = s.shark;
    if (s.probe) {
      s.probe.t += dt; s.air -= AIR_PROBE * dt; s.breathing = false;
      s.beat += dt * 2;
      if (sh.on && !sh.fled) {
        sh.t += dt;
        const tl = tail(s), k = clamp(sh.t / L.arrive, 0, 1), e = k * k * (3 - 2 * k);
        sh.x = sh.x0 + (tl.x - sh.x0) * e; sh.y = sh.y0 + (tl.y - 6 - sh.y0) * e;
        if (sh.t >= L.arrive) { s.res = 'bite'; s.ev.push({ k: 'chomp', x: tl.x, y: tl.y }); s.ev.push({ k: 'lose', why: 'bite' }); return s; }
      }
      if (s.probe.t >= s.probe.dur) resolveProbe(s);
    } else {
      // 往手指（或方向鍵）游
      let tx = null, ty = null, keys = false;
      if (inp.kx || inp.ky) { tx = h.x + inp.kx * 100; ty = h.y + inp.ky * 100; keys = true; }
      else if (inp.tx != null) { tx = inp.tx; ty = inp.ty; }
      let want = 0;
      if (tx !== null) {
        const dx = tx - h.x, dy = ty - h.y, d = hyp(dx, dy);
        if (d > 5) {
          const goal = Math.atan2(dy, dx);
          let diff = goal - s.ang; while (diff > PI) diff -= 2 * PI; while (diff < -PI) diff += 2 * PI;
          const turn = 7 * dt; s.ang += clamp(diff, -turn, turn);
          want = (keys ? VMAX * 0.85 : Math.min(VMAX, d * 2.6)) * Math.max(0.3, Math.cos(diff));
        }
      }
      s.speed += (want - s.speed) * Math.min(1, dt * 5);
      h.x += Math.cos(s.ang) * s.speed * dt; h.y += Math.sin(s.ang) * s.speed * dt;
      h.y -= BUOY * (s.air / 100) * dt * (tx === null ? 1 : 0.5);   // 肺裡有空氣會往上浮
      pushOut(h);
      s.beat += dt * (2 + 9 * s.speed / VMAX);
      s.breathing = h.y < SURF + 6;
      if (s.breathing) s.air = Math.min(100, s.air + AIR_IN * dt);
      else s.air -= airUse(s.speed) * dt;
      // 碰到洞口就鑽進去
      if (s.leaveT <= 0) {
        const HS = holesOf(s.lv);
        outer: for (let i = 0; i < HS.length; i++) {
          if (s.dens[i].cool > 0) continue;
          for (let j = 0; j < HS[i].length; j++) if (hyp(HS[i][j].x - h.x, HS[i][j].y - h.y) < HOLE_R) { startProbe(s, i, j); break outer; }
        }
      }
    }
    follow(s.body);
    for (let i = 1; i < s.body.length; i++) pushOut(s.body[i]);
    // 鯊魚被騙走了：游走
    if (sh.on && sh.fled) { sh.t += dt; sh.x += sh.dir * 260 * dt; sh.y -= 30 * dt; if (sh.t > 1.6) { sh.on = false; sh.fled = false; } }
    // 鰺魚：找有鰻魚、有後門的窩，在其中一個門口等
    const f = s.fish;
    if (f) {
      const busy = s.probe && f.den === s.probe.den;
      if (!busy && (f.den < 0 || !s.dens[f.den].prey)) {
        const ok = L.dens.map((d, i) => i).filter((i) => L.dens[i].a.length === 2 && s.dens[i].prey);
        if (ok.length) { ok.sort((a, b) => hyp(ROCKS[L.dens[a].r].x - f.x, ROCKS[L.dens[a].r].y - f.y) - hyp(ROCKS[L.dens[b].r].x - f.x, ROCKS[L.dens[b].r].y - f.y)); f.den = ok[0]; f.side = s.rnd() < 0.5 ? 0 : 1; }
        else f.den = -1;
        f.ready = false;
      }
      let gx, gy;
      if (f.den >= 0) { const d = L.dens[f.den], O = hole(d.r, d.a[f.side]); gx = O.x + O.nx * 24; gy = O.y + O.ny * 24 - 4; }
      else { gx = clamp(h.x + 40, 40, W - 40); gy = clamp(h.y - 60, SURF + 30, 320); }
      const dx = gx - f.x, dy = gy - f.y, d = hyp(dx, dy), v = Math.min(170 * dt, d);
      if (d > 0.01) { f.x += (dx / d) * v; f.y += (dy / d) * v; }
      f.ready = f.den >= 0 && d < 10;
    }
    s.minAir = Math.min(s.minAir, s.air);
    if (s.air <= 0 && !s.res) { s.air = 0; s.res = 'air'; s.ev.push({ k: 'lose', why: 'air' }); }
    return s;
  }

  /** 隊長示範／自動過關：看氧氣、看鰺魚在哪個門口、鯊魚來了就跟著節奏擺假頭。 */
  function autopilot(s) {
    const L = level(s.lv), h = head(s);
    if (s.res) return {};
    if (s.probe) {
      const sh = s.shark;
      if (sh.on && !sh.fled) { const { k, off } = beatAt(s.probe.t); if (k >= 1 && off < 0.03 && !sh.used[k]) return { fake: true }; }
      return {};
    }
    const depth = Math.max(0, h.y - SURF);
    if (s.air < 24 + depth / 9) s.apUp = true;      // 自動駕駛的小記憶：決定要上去換氣，就一直上去到吸飽
    if (s.air >= 97) s.apUp = false;
    if (s.apUp) return s.breathing ? { tx: h.x, ty: SURF - 8 } : { tx: clamp(h.x, 60, W - 60), ty: SURF - 10 };
    const HS = holesOf(s.lv);
    let best = null, bd = 1e9;
    L.dens.forEach((d, i) => {
      if (!s.dens[i].prey || s.dens[i].cool > 0) return;
      let j = 0;
      if (d.a.length === 2) { const f = s.fish; if (!f || f.den !== i || !f.ready) return; j = 1 - f.side; }
      const P = HS[i][j], dd = hyp(P.x - h.x, P.y - h.y);
      if (dd < bd) { bd = dd; best = P; }
    });
    if (!best) return { tx: W / 2, ty: 230 };
    const ax = best.x + best.nx * 42, ay = best.y + best.ny * 42;
    if (hyp(ax - h.x, ay - h.y) > 16 && bd > 40) return { tx: ax, ty: ay };
    return { tx: best.x - best.nx * 3, ty: best.y - best.ny * 3 };
  }

  const stars = (s) => (s.res !== 'win' ? 0 : 1 + (s.t <= level(s.lv).par ? 1 : 0) + (s.minAir >= 25 ? 1 : 0));

  const api = { W, H, SURF, FLOOR, VMAX, SEG, NSEG, BEAT, WIN, NEED, HOLE_R, ROCKS, LEVELS, RECORDS, SPECIMENS, CLUES, SENSE, level, hole, holesOf, start, step, autopilot, stars, fake, beatAt, airUse, head, tail };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SeapaddModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
