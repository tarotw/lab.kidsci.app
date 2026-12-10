'use strict';
// 蝗蟲變身大作戰的規則和數字：擠在一起、碰到後腿 → 血清素 → 散居型（綠）變群居型（黑黃）、
// 群居型會放「聚會香水」4VA 把大家吸過來、黑黃色的聚到一群就變成停不下來的蝗蟲大軍（怕被後面的同伴咬），
// 玩家開無人機噴真菌（Metarhizium）在蝗群長翅膀前阻止牠們（守護農田）；
// 再到變身實驗室：摸後腿、阻斷血清素、蛻皮變色、比一比、剪掉 Or35 嗅覺基因（變身實驗室）。
// 純函式（step 會直接改傳進來的狀態，回傳同一個物件），可以用 node 測，畫面在 locust.js。
(function (root) {
  // ---------- 世界 ----------
  // 單位是「遊戲格」，時間是秒（畫面上一秒算一天），都不是真的尺寸。
  const W = 90, H = 72, FARM_Y = 60;           // 上面是沙漠，y ≥ 60 是農田
  // 碰觸與變身（遊戲的設定）：近鄰越多，血清素 s 漲得越快；s 會慢慢退。
  // s 超過門檻，變身度 g 慢慢往 1（群居）走；低於門檻，g 很慢很慢才退回 0。
  const R_TOUCH = 2.6, TOUCH_GAIN = 0.5, TOUCH_MAX = 4, S_TAU = 2.5, S_TH = 1;
  const G_RISE = 1.6, G_FALL = 20, G_GREG = 0.6;
  // 移動
  let REP = 1.2;
  const V_SOL = 1.5, V_GREG = 2.7, V_BAND = 3.2, BITE_BOOST = 1.35, SOCIAL_R = 7;
  // 4VA 聚會香水、誘捕瓶
  const PH_R = 15, LURE_R = 24, LURE_LIFE = 10;
  // 真菌：噴在地上的孢子留 8 秒；碰到就感染，6 秒後死掉，最後 3 秒變得慢吞吞
  const SPORE_R = 4.2, SPORE_LIFE = 8, SPRAY_USE = 12, INCUBATE = 6, SICK = 3;
  const DRONE_V = 45;
  // 大軍
  const BAND_LINK = 5.5, EAT = 0.8, BITE_RATE = 1.6, BITE_R = 1.9;
  const FENCE_Y = 54, FENCE_HP = 100, FENCE_PUSH = 7;
  // 預測與孵化
  const FORECAST = 7, HATCH = 3.5, FLY = 3;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function rng(s) { // mulberry32，狀態存在 s.seed
    s.seed = (s.seed + 0x6D2B79F5) >>> 0; let t = s.seed;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // ---------- 關卡 ----------
  // groups：一開始就在的蝗蟲；events：rain（下雨長草、之後孵化）、swarm（蝗群飛來產卵、之後孵化）、band（另一支大軍走進來）、refill（補給真菌）
  const LEVELS = [
    { id: 'crowd', days: 35, tank: 100, lures: 0, pher: false, fence: false, fog: false, bandN: 7, swarmN: 5, cropStar: 90, seed: 11,
      patches: [{ x: 27, y: 26, r0: 15, rmin: 5, shrink: 0.55 }, { x: 63, y: 30, r0: 14, rmin: 5, shrink: 0.5 }],
      groups: [{ x: 27, y: 26, r: 14, n: 9, g: 0 }, { x: 63, y: 30, r: 13, n: 8, g: 0 }], events: [] },
    { id: 'smell', days: 40, tank: 100, lures: 2, pher: true, fence: false, fog: false, bandN: 7, swarmN: 5, cropStar: 90, seed: 22,
      patches: [{ x: 20, y: 20, r0: 13, rmin: 5, shrink: 0.45 }, { x: 70, y: 20, r0: 13, rmin: 5, shrink: 0.45 }, { x: 45, y: 40, r0: 12, rmin: 5, shrink: 0.4 }],
      groups: [{ x: 20, y: 20, r: 13, n: 8, g: 0 }, { x: 70, y: 20, r: 13, n: 8, g: 0 }, { x: 45, y: 40, r: 12, n: 7, g: 0 }], events: [] },
    { id: 'march', days: 38, tank: 100, lures: 1, pher: true, fence: true, fog: false, bandN: 7, swarmN: 5, cropStar: 90, seed: 33,
      patches: [{ x: 22, y: 30, r0: 10, rmin: 5, shrink: 0.2 }, { x: 70, y: 34, r0: 10, rmin: 5, shrink: 0.2 }],
      groups: [{ x: 46, y: 12, r: 7, n: 20, g: 0.95, band: true }, { x: 22, y: 30, r: 8, n: 5, g: 0 }, { x: 70, y: 34, r: 8, n: 5, g: 0 }],
      events: [{ type: 'band', t: 13, x: 18, y: 5, r: 6, n: 16, g: 0.95 }] },
    { id: 'radar', days: 45, tank: 100, lures: 2, pher: true, fence: false, fog: true, bandN: 7, swarmN: 5, cropStar: 90, seed: 44,
      patches: [],
      groups: [{ x: 45, y: 25, r: 30, n: 6, g: 0 }],
      events: [{ type: 'rain', t: 5, x: 24, y: 20, r: 7, n: 10, g: 0.15, patch: { r0: 11, rmin: 4.5, shrink: 0.35 } },
        { type: 'rain', t: 15, x: 66, y: 16, r: 7, n: 10, g: 0.15, patch: { r0: 11, rmin: 4.5, shrink: 0.35 } },
        { type: 'rain', t: 26, x: 45, y: 38, r: 7, n: 11, g: 0.15, patch: { r0: 11, rmin: 4.5, shrink: 0.35 } }] },
    { id: 'africa', days: 60, tank: 100, lures: 2, pher: true, fence: false, fog: false, bandN: 7, swarmN: 6, cropStar: 75, seed: 55, map: true,
      patches: [{ x: 72, y: 22, r0: 9, rmin: 5, shrink: 0.15 }],
      groups: [{ x: 72, y: 22, r: 7, n: 6, g: 0.1 }],
      events: [{ type: 'swarm', t: 4, x: 74, y: 14, r: 6, n: 13, g: 0.45, from: [W + 8, -6], patch: { r0: 10, rmin: 5, shrink: 0.25 } },
        { type: 'rain', t: 10, x: 64, y: 36, r: 7, n: 13, g: 0.2, patch: { r0: 11, rmin: 5, shrink: 0.3 } },
        { type: 'swarm', t: 17, x: 22, y: 14, r: 6, n: 14, g: 0.45, from: [W + 8, 4], patch: { r0: 10, rmin: 5, shrink: 0.25 } },
        { type: 'refill', t: 22, amount: 40 },
        { type: 'swarm', t: 26, x: 44, y: 24, r: 6, n: 14, g: 0.5, from: [W + 8, 12], patch: { r0: 10, rmin: 5, shrink: 0.25 } },
        { type: 'rain', t: 31, x: 16, y: 40, r: 7, n: 13, g: 0.25, patch: { r0: 11, rmin: 5, shrink: 0.3 } },
        { type: 'swarm', t: 36, x: 70, y: 40, r: 6, n: 14, g: 0.5, from: [W + 8, 24], patch: { r0: 10, rmin: 5, shrink: 0.25 } },
        { type: 'refill', t: 40, amount: 40 },
        { type: 'swarm', t: 44, x: 40, y: 44, r: 6, n: 15, g: 0.55, from: [W + 8, 30], patch: { r0: 10, rmin: 5, shrink: 0.25 } }] },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  function makeLoc(s, x, y, g) {
    return { id: s.nextId++, x: clamp(x, 2, W - 2), y: clamp(y, 2, FARM_Y - 2.5), a: rng(s) * 6.283, w: rng(s) * 6.283, s: 0, g, inf: -1, dead: false, deadT: 0, how: '', band: 0, blocked: 0, ph: rng(s) * 6.283 };
  }
  function spawn(s, gr) {
    const out = [];
    for (let k = 0; k < gr.n; k++) {
      const r = gr.r * Math.sqrt(rng(s)), th = rng(s) * 6.283;
      const L = makeLoc(s, gr.x + r * Math.cos(th), gr.y + r * Math.sin(th) * 0.8, gr.g);
      if (gr.g >= G_GREG) L.s = 1.4;
      s.locs.push(L); out.push(L);
    }
    if (gr.band) newBand(s, out);
    return out;
  }
  function newBand(s, members) {
    const id = s.nextBand++;
    for (const L of members) L.band = id;
    const B = { id, hx: 0, hy: 1, cx: 0, cy: 0, n: members.length };
    center(s, B); s.bands.push(B);
    s.out.push({ type: 'band', x: B.cx, y: B.cy, n: B.n });
    return B;
  }
  function center(s, B) {
    let x = 0, y = 0, n = 0;
    for (const L of s.locs) if (!L.dead && L.band === B.id) { x += L.x; y += L.y; n++; }
    B.n = n; if (n) { B.cx = x / n; B.cy = y / n; }
    // 往農田中間走（一直往下，稍微往中間偏）
    const dx = (W / 2 - B.cx) * 0.012, d = Math.hypot(dx, 1);
    B.hx = dx / d; B.hy = 1 / d;
  }

  function start(i) {
    const lv = level(i);
    const s = { lv: i, t: 0, seed: lv.seed >>> 0, locs: [], bands: [], spores: [], lures: [], luresLeft: lv.lures, patches: [], events: lv.events.map((e) => ({ ...e, done: false, hatchAt: 0, landed: false })),
      tank: lv.tank, crop: 100, fence: lv.fence ? { hp: FENCE_HP, broke: false } : null, drone: { x: W / 2, y: FARM_Y - 4 }, res: null, out: [], clusterT: 0,
      nextId: 1, nextBand: 1, bites: 0, maxGreg: 0, sprayT: 0, spraying: false, wasted: 0 };
    for (const p of lv.patches) s.patches.push({ ...p, r: p.r0, t0: 0 });
    for (const g of lv.groups) spawn(s, g);
    s.out = [];
    return s;
  }
  const patchR = (p, t) => Math.max(p.rmin, p.r0 - p.shrink * Math.max(0, t - p.t0));
  const alive = (s) => s.locs.filter((L) => !L.dead);
  const isGreg = (L) => !L.dead && L.g >= G_GREG;
  const healthy = (L) => !L.dead && L.inf < 0;
  /** 現在有幾隻「健康的黑黃色群居蝗蟲」（長翅膀時會飛成蝗群的那些）。 */
  const gregCount = (s) => s.locs.reduce((n, L) => n + (isGreg(L) && L.inf < 0 ? 1 : 0), 0);
  function covered(s, x, y, minLife = 2) { for (const p of s.spores) if (p.life > minLife && (p.x - x) ** 2 + (p.y - y) ** 2 < (p.r * 0.75) ** 2) return true; return false; }

  function doEvents(s) {
    for (const e of s.events) {
      if (e.done) continue;
      if (e.type === 'refill') { if (s.t >= e.t) { s.tank = Math.min(100, s.tank + e.amount); e.done = true; s.out.push({ type: 'refill', amount: e.amount }); } continue; }
      if (e.type === 'band') { if (s.t >= e.t) { e.done = true; const g = spawn(s, { ...e, band: false }); for (const L of g) L.y = clamp(L.y, 2, 9); newBand(s, g); } continue; }
      // rain / swarm
      if (!e.landed && s.t >= e.t) {
        e.landed = true; e.hatchAt = e.t + HATCH;
        s.patches.push({ x: e.x, y: e.y, ...e.patch, r: e.patch.r0, t0: s.t });
        s.out.push({ type: e.type === 'rain' ? 'rain' : 'land', x: e.x, y: e.y });
      }
      if (e.landed && s.t >= e.hatchAt) {
        e.done = true; spawn(s, e);
        s.out.push({ type: 'hatch', x: e.x, y: e.y, n: e.n });
      }
    }
  }

  /** 往前算 dt 秒。inp：tx, ty（無人機要飛去的地方）、spray（噴真菌）、lure（放誘捕瓶，按一下）。 */
  function step(s, inp, dt) {
    if (s.res) return s;
    s.out = [];
    const lv = level(s.lv);
    s.t += dt;
    doEvents(s);
    // 無人機
    const D = s.drone, tx = clamp(inp.tx ?? D.x, 1, W - 1), ty = clamp(inp.ty ?? D.y, 1, H - 1);
    const dd = Math.hypot(tx - D.x, ty - D.y), mv = Math.min(dd, DRONE_V * dt);
    if (dd > 1e-6) { D.x += (tx - D.x) / dd * mv; D.y += (ty - D.y) / dd * mv; }
    s.spraying = false;
    if (inp.spray && s.tank > 0) {
      s.tank = Math.max(0, s.tank - SPRAY_USE * dt); s.spraying = true; s.sprayT += dt;
      const last = s.spores[s.spores.length - 1];
      if (last && (last.x - D.x) ** 2 + (last.y - D.y) ** 2 < 1) last.life = SPORE_LIFE;
      else { s.spores.push({ x: D.x, y: D.y, r: SPORE_R, life: SPORE_LIFE }); if (s.spores.length > 260) s.spores.shift(); }
    }
    if (inp.lure && s.luresLeft > 0) { s.lures.push({ x: D.x, y: Math.min(D.y, FARM_Y - 2), life: LURE_LIFE }); s.luresLeft--; s.out.push({ type: 'lure', x: D.x, y: D.y }); }
    for (let k = s.spores.length - 1; k >= 0; k--) { s.spores[k].life -= dt; if (s.spores[k].life <= 0) s.spores.splice(k, 1); }
    for (let k = s.lures.length - 1; k >= 0; k--) { s.lures[k].life -= dt; if (s.lures[k].life <= 0) s.lures.splice(k, 1); }
    for (const p of s.patches) p.r = patchR(p, s.t);

    const A = alive(s), n = A.length;
    // 近鄰：碰觸數、社交向量
    const touch = new Array(n).fill(0), sx = new Array(n).fill(0), sy = new Array(n).fill(0), px = new Array(n).fill(0), py = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      const a = A[i];
      for (let j = i + 1; j < n; j++) {
        const b = A[j], dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy;
        if (lv.pher && d2 < PH_R * PH_R) {   // 4VA：群居型放的香水，散居、群居都會被吸過去
          const d = Math.sqrt(d2) || 1e-3, w = 0.5 * (1 - d / PH_R);
          if (isGreg(b) && !b.band) { px[i] += dx / d * w; py[i] += dy / d * w; }
          if (isGreg(a) && !a.band) { px[j] -= dx / d * w; py[j] -= dy / d * w; }
        }
        if (d2 > SOCIAL_R * SOCIAL_R) continue;
        const d = Math.sqrt(d2) || 1e-3;
        if (d < R_TOUCH) { touch[i]++; touch[j]++; }
        const fa = a.g < 0.5 ? -(0.5 - a.g) * REP * (1 - d / SOCIAL_R) : (a.g - 0.5) * 0.5;
        const fb = b.g < 0.5 ? -(0.5 - b.g) * REP * (1 - d / SOCIAL_R) : (b.g - 0.5) * 0.5;
        sx[i] += dx / d * fa; sy[i] += dy / d * fa; sx[j] -= dx / d * fb; sy[j] -= dy / d * fb;
      }
    }
    // 碰觸 → 血清素 → 變身；真菌感染
    for (let i = 0; i < n; i++) {
      const L = A[i];
      L.s = Math.max(0, L.s + (TOUCH_GAIN * Math.min(TOUCH_MAX, touch[i]) - L.s / S_TAU) * dt);
      const was = L.g >= G_GREG;
      if (L.s >= S_TH) L.g += (1 - L.g) * dt / G_RISE; else L.g -= L.g * dt / G_FALL;
      if (!was && L.g >= G_GREG) s.out.push({ type: 'turn', x: L.x, y: L.y, id: L.id });
      if (L.inf < 0) {
        for (const p of s.spores) if ((p.x - L.x) ** 2 + (p.y - L.y) ** 2 < p.r * p.r) { L.inf = INCUBATE; s.out.push({ type: 'inf', x: L.x, y: L.y, greg: L.g >= 0.3 || !!L.band }); if (L.g < 0.3 && !L.band) s.wasted++; break; }
      } else {
        L.inf -= dt;
        if (L.inf <= 0) { L.dead = true; L.how = 'fungus'; s.out.push({ type: 'die', x: L.x, y: L.y }); }
      }
    }
    // 聚成大軍（每 0.4 秒檢查一次）
    s.clusterT -= dt;
    if (s.clusterT <= 0) {
      s.clusterT = 0.4;
      const C = s.locs.filter((L) => isGreg(L) && !L.band && L.inf < 0);
      const members = s.locs.filter((L) => !L.dead && L.band);
      for (const L of C) for (const M of members) if ((M.x - L.x) ** 2 + (M.y - L.y) ** 2 < 25) { L.band = M.band; break; }
      const free = C.filter((L) => !L.band), par = free.map((_, k) => k);
      const find = (k) => (par[k] === k ? k : (par[k] = find(par[k])));
      for (let a = 0; a < free.length; a++) for (let b = a + 1; b < free.length; b++) if ((free[a].x - free[b].x) ** 2 + (free[a].y - free[b].y) ** 2 < BAND_LINK * BAND_LINK) par[find(a)] = find(b);
      const groups = {};
      free.forEach((L, k) => { (groups[find(k)] ||= []).push(L); });
      for (const g of Object.values(groups)) if (g.length >= lv.bandN) newBand(s, g);
    }
    for (const B of s.bands) center(s, B);
    for (const B of s.bands) if (B.n > 0 && B.n < 3) { for (const L of s.locs) if (L.band === B.id) L.band = 0; B.n = 0; }
    s.bands = s.bands.filter((B) => B.n > 0);
    const bandOf = (id) => s.bands.find((B) => B.id === id);
    // 移動
    let blockedNow = 0;
    for (let i = 0; i < n; i++) {
      const L = A[i]; if (L.dead) continue;
      const sick = L.inf >= 0 && L.inf <= SICK ? 0.45 : 1;
      L.w += (rng(s) - 0.5) * 5 * dt;
      L.ph += dt * (L.band ? 14 : 6 + 4 * L.g);
      const B = L.band ? bandOf(L.band) : null;
      let vx, vy, sp;
      if (B && L.y < FARM_Y) {
        // 大軍：一直往前走；後面有同伴靠近（怕被咬）就跑更快
        let behind = 0, sepx = 0, sepy = 0;
        for (const M of A) {
          if (M === L || M.dead || M.band !== L.band) continue;
          const dx = M.x - L.x, dy = M.y - L.y, d2 = dx * dx + dy * dy;
          if (d2 > 9) continue;
          if (dx * B.hx + dy * B.hy < -0.4) behind++;
          if (d2 < 1.44) { const d = Math.sqrt(d2) || 1e-3; sepx -= dx / d * 0.6; sepy -= dy / d * 0.6; }
        }
        const cx = B.cx - L.x, cy = B.cy - L.y, cd = Math.hypot(cx, cy) || 1, cw = 0.35 * Math.min(1, cd / 5);
        vx = B.hx + cx / cd * cw + sepx + Math.cos(L.w) * 0.15; vy = B.hy + cy / cd * cw + sepy + Math.sin(L.w) * 0.15;
        sp = V_BAND * (behind ? BITE_BOOST : 1) * sick;
        L.scared = behind > 0;
      } else if (L.band && L.y >= FARM_Y) {
        vx = Math.cos(L.w); vy = Math.sin(L.w) * 0.6 + 0.15; sp = 1.2 * sick; L.scared = false;
      } else {
        vx = Math.cos(L.w) * 0.8 + sx[i] + px[i]; vy = Math.sin(L.w) * 0.8 + sy[i] + py[i];
        let best = null, bd = 1e9;
        for (const p of s.patches) { const d = Math.hypot(p.x - L.x, p.y - L.y) - p.r; if (d < bd) { bd = d; best = p; } }
        if (best) { const d = Math.hypot(best.x - L.x, best.y - L.y) || 1e-3; if (d > best.r * 0.55) { const pull = Math.min(2.4, (d - best.r * 0.55) / 3 + 0.9); vx += (best.x - L.x) / d * pull; vy += (best.y - L.y) / d * pull; } }
        for (const u of s.lures) { const d = Math.hypot(u.x - L.x, u.y - L.y); if (d < LURE_R && d > 1.2) { vx += (u.x - L.x) / d * 1.8; vy += (u.y - L.y) / d * 1.8; } }
        sp = (V_SOL + (V_GREG - V_SOL) * L.g) * sick; L.scared = false;
      }
      // 轉向
      const want = Math.atan2(vy, vx); let da = want - L.a;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      L.a += clamp(da, -5 * dt, 5 * dt);
      let nx = L.x + Math.cos(L.a) * sp * dt, ny = L.y + Math.sin(L.a) * sp * dt;
      if (B && s.fence && s.fence.hp > 0 && L.y < FENCE_Y && ny > FENCE_Y - 0.6) { ny = FENCE_Y - 0.6; L.blocked += dt; blockedNow++; } else L.blocked = 0;
      if (nx < 1.5 || nx > W - 1.5) { nx = clamp(nx, 1.5, W - 1.5); L.a = Math.PI - L.a; L.w = Math.PI - L.w; }
      const ymax = L.band ? H - 1.5 : FARM_Y - 2;
      if (ny < 1.5 || ny > ymax) { ny = clamp(ny, 1.5, ymax); L.a = -L.a; L.w = -L.w; }
      L.x = nx; L.y = ny;
    }
    // 圍籬：被後面一直擠，撐不住
    if (s.fence && s.fence.hp > 0 && blockedNow) {
      s.fence.hp = Math.max(0, s.fence.hp - FENCE_PUSH * blockedNow * dt);
      if (s.fence.hp <= 0) { s.fence.broke = true; s.out.push({ type: 'fence' }); }
    }
    // 同類相食：大軍裡停下來（生病變慢、被擋住）的，會被後面的同伴咬
    for (const L of A) {
      if (L.dead || !L.band) continue;
      const slow = (L.inf >= 0 && L.inf <= SICK) || L.blocked > 0.35;
      if (!slow) continue;
      const B = bandOf(L.band); if (!B) continue;
      for (const M of A) {
        if (M === L || M.dead || M.band !== L.band || (M.inf >= 0 && M.inf <= SICK)) continue;
        const dx = M.x - L.x, dy = M.y - L.y;
        if (dx * dx + dy * dy < BITE_R * BITE_R && dx * B.hx + dy * B.hy < 0 && rng(s) < BITE_RATE * dt) {
          L.dead = true; L.how = 'eaten'; s.bites++; s.out.push({ type: 'bite', x: L.x, y: L.y });
          break;
        }
      }
    }
    for (const L of s.locs) if (L.dead) L.deadT += dt;
    if (s.locs.length > 140) s.locs = s.locs.filter((L) => !L.dead || L.deadT < 4);
    // 吃農田
    let eating = 0;
    for (const L of s.locs) if (!L.dead && L.band && L.y >= FARM_Y) eating++;
    if (eating) { s.crop = Math.max(0, s.crop - EAT * eating * dt); s.eating = eating; } else s.eating = 0;
    s.maxGreg = Math.max(s.maxGreg, gregCount(s));
    // 結果
    if (s.crop <= 0) s.res = 'eaten';
    else if (s.t >= lv.days) s.res = gregCount(s) >= lv.swarmN ? 'swarm' : 'win';
    return s;
  }

  /** 星星：守住 1 顆；農田剩 cropStar% 以上 1 顆；真菌剩 25 以上 1 顆。 */
  function stars(s) { if (s.res !== 'win') return 0; const lv = level(s.lv); return 1 + (s.crop >= lv.cropStar ? 1 : 0) + (s.tank >= 25 ? 1 : 0); }

  /** 隊長示範／自動過關：先打大軍的最前面（噴在牠們要走的路上），再打快變色、擠在一起的，快孵化的地方先噴好。 */
  function autopilot(s) {
    const lv = level(s.lv), D = s.drone;
    let target = null, pri = -1;
    const consider = (x, y, p) => { if (p > pri && !covered(s, x, y)) { pri = p; target = { x, y }; } };
    for (const B of s.bands) {
      for (const L of s.locs) {
        if (L.dead || L.band !== B.id || L.inf >= 0) continue;
        const front = (L.x - B.cx) * B.hx + (L.y - B.cy) * B.hy;
        const lead = L.y < FARM_Y - 3 ? 2.5 : 0;
        consider(L.x + B.hx * lead, L.y + B.hy * lead, 100 + front + (L.y > 40 ? 20 : 0));
      }
    }
    for (const e of s.events) {
      if (e.done || !(e.type === 'rain' || e.type === 'swarm')) continue;
      const tl = (e.landed ? e.hatchAt : e.t + HATCH) - s.t;
      if (tl < 2.2) consider(e.x, e.y, 60 - tl);
    }
    const A = s.locs.filter((L) => !L.dead && L.inf < 0 && !L.band);
    for (const L of A) {
      let nb = 0; for (const M of A) if (M !== L && (M.x - L.x) ** 2 + (M.y - L.y) ** 2 < 16) nb++;
      const risk = L.g * 2 + Math.min(1.5, L.s) + nb * 0.25;
      if (L.g >= 0.3 || (L.s > 1 && nb >= 3)) consider(L.x, L.y, risk);
    }
    const inp = { tx: D.x, ty: D.y, spray: false, lure: false };
    // 誘捕瓶：把一片草地的蝗蟲吸到一起，再一次噴掉
    if (s.luresLeft > 0 && lv.lures && s.t > 3 && !s.lures.length && !s.bands.length) {
      let bp = null, bn = 0;
      for (const p of s.patches) { const k = A.filter((L) => Math.hypot(L.x - p.x, L.y - p.y) < p.r + 3).length; if (k > bn) { bn = k; bp = p; } }
      if (bp && bn >= 6) { inp.tx = bp.x; inp.ty = bp.y; if (Math.hypot(D.x - bp.x, D.y - bp.y) < 1) inp.lure = true; return inp; }
    }
    for (const u of s.lures) if (u.life < LURE_LIFE - 2.5) { const k = A.filter((L) => Math.hypot(L.x - u.x, L.y - u.y) < 5).length; if (k >= 3) consider(u.x, u.y, 90); }
    if (target) { inp.tx = target.x; inp.ty = target.y; inp.spray = Math.hypot(D.x - target.x, D.y - target.y) < 1.5; }
    else { inp.tx = W / 2; inp.ty = 30; inp.idle = true; }
    return inp;
  }
  function simulate(i, policy = autopilot, dt = 1 / 60) {
    const s = start(i); let k = 0;
    while (!s.res && k < 200000) { step(s, policy(s, k++), dt); }
    return s;
  }

  // ---------- 變身實驗室 ----------
  // 摸摸看：只有摸「後腿大腿的外側」才會讓血清素上升（Simpson 2001）；摸其他十個地方都沒用。
  const REGIONS = ['hind', 'antenna', 'head', 'eye', 'mouth', 'front', 'mid', 'back', 'belly', 'wing', 'tail'];
  const RUB_GAIN = 0.0012, LAB_TAU = 4, LAB_RISE = 1.2, LAB_FALL = 30, LAB_GREG = 0.85;
  function labStart() { return { sero: 0, g: 0, block: false, color: 0, molt: 0, rubs: 0, other: 0, flipped: false, blockedTry: 0, t: 0 }; }
  /** 摸了 region，移動了 dist（畫面單位，大約 0–1000）。 */
  function labRub(lab, region, dist) {
    const n = { ...lab };
    if (region === 'hind') { n.sero = Math.min(1.8, lab.sero + dist * RUB_GAIN); n.rubs = lab.rubs + dist; }
    else if (region) n.other = lab.other + dist;
    return n;
  }
  function labStep(lab, dt) {
    const n = { ...lab, t: lab.t + dt };
    n.sero = Math.max(0, lab.sero - lab.sero / LAB_TAU * dt);
    if (lab.sero >= S_TH && !lab.block) n.g = lab.g + (1 - lab.g) * dt / LAB_RISE;
    else { n.g = lab.g - lab.g * dt / LAB_FALL; if (lab.sero >= S_TH && lab.block) n.blockedTry = lab.blockedTry + dt; }
    if (n.g >= LAB_GREG) n.flipped = true;
    if (lab.molt > 0) { n.molt = Math.max(0, lab.molt - dt); if (lab.g >= LAB_GREG) n.color = Math.min(1, lab.color + dt / 1.6); }
    return n;
  }
  /** 快轉到下一次蛻皮：行為已經是群居型，顏色才會跟著變。 */
  const labMolt = (lab) => ({ ...lab, molt: 1.8 });

  // 比一比：散居型（sol）還是群居型（greg）？
  const TRAITS = [
    { id: 'green', ans: 'sol' }, { id: 'stripes', ans: 'greg' }, { id: 'avoid', ans: 'sol' },
    { id: 'crowd', ans: 'greg' }, { id: 'toxic', ans: 'greg' }, { id: 'night', ans: 'sol' },
  ];
  const traitOk = (id, pick) => TRAITS.find((t) => t.id === id)?.ans === pick;

  // 聞聞看（Guo 2020）：左邊放 4VA，右邊是乾淨的空氣。剪掉 Or35 嗅覺基因的蝗蟲聞不到 4VA。
  const ARENA = { va: { x: -260, y: -170 }, air: { x: 260, y: -170 }, start: { x: 0, y: 210 }, time: 6 };
  function smellStart(knock, run = 0) {
    const st = { knock, t: 0, seed: (knock ? 9001 : 4242) + run * 7, bugs: [], done: false };
    for (let k = 0; k < 8; k++) st.bugs.push({ x: (k - 3.5) * 22, y: ARENA.start.y, a: -Math.PI / 2 + (k - 3.5) * 0.12, w: 0 });
    return st;
  }
  function smellStep(st, dt) {
    if (st.done) return st;
    st.t += dt;
    for (const b of st.bugs) {
      b.w += (rng(st) - 0.5) * 7 * dt;
      let vx = Math.cos(-Math.PI / 2 + b.w), vy = Math.sin(-Math.PI / 2 + b.w);
      if (!st.knock) { const dx = ARENA.va.x - b.x, dy = ARENA.va.y - b.y, d = Math.hypot(dx, dy) || 1; vx += dx / d * 1.6; vy += dy / d * 1.6; }
      const want = Math.atan2(vy, vx); let da = Math.atan2(Math.sin(want - b.a), Math.cos(want - b.a));
      b.a += clamp(da, -4 * dt, 4 * dt);
      const sp = Math.hypot(b.x - ARENA.va.x, b.y - ARENA.va.y) < 40 && !st.knock ? 10 : 90;
      b.x = clamp(b.x + Math.cos(b.a) * sp * dt, -380, 380); b.y = clamp(b.y + Math.sin(b.a) * sp * dt, -240, 240);
      if (b.y <= -240 || Math.abs(b.x) >= 380) b.a += Math.PI * 0.6;
    }
    if (st.t >= ARENA.time) st.done = true;
    return st;
  }
  /** 有幾隻走到 4VA 那一邊（左半邊）。 */
  const smellCount = (st) => st.bugs.filter((b) => b.x < -40).length;

  // ---------- 紀錄卡 ----------
  const RECORDS = [
    { id: 'touch', date: '2001' },   // Simpson 等人：摸後腿就會讓沙漠蝗變群居
    { id: 'sero', date: '2009' },    // Anstey 等人：血清素是變身開關
    { id: 'va', date: '2020' },      // Guo 等人：4VA 是飛蝗的聚集費洛蒙，Or35 是聞它的受器
    { id: 'bite', date: '2008' },    // Bazazi 等人：怕被後面的同伴咬，所以一直往前走
    { id: 'eat', date: 'FAO' },      // 一隻蝗蟲一天吃掉跟自己差不多重的食物
    { id: 'africa', date: '2019–2020' }, // 東非沙漠蝗災
  ];

  const api = { W, H, FARM_Y, R_TOUCH, TOUCH_GAIN, TOUCH_MAX, S_TAU, S_TH, G_RISE, G_FALL, G_GREG, V_SOL, V_GREG, V_BAND, BITE_BOOST, PH_R, LURE_R, LURE_LIFE, SPORE_R, SPORE_LIFE, SPRAY_USE, INCUBATE, SICK, DRONE_V, BAND_LINK, EAT, BITE_RATE, BITE_R, FENCE_Y, FENCE_HP, FENCE_PUSH, FORECAST, HATCH, FLY,
    LEVELS, level, start, step, stars, autopilot, simulate, gregCount, covered, patchR, healthy,
    REGIONS, RUB_GAIN, LAB_GREG, labStart, labRub, labStep, labMolt, TRAITS, traitOk, ARENA, smellStart, smellStep, smellCount, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LocustModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
