'use strict';
// 哺乳動物大爆發的規則和數字：當一隻小小的哺乳動物，在恐龍腳下找蟲吃（恆溫要一直吃）、晚上出來、躲進洞，
// 撐過 6,600 萬年前的小行星撞擊，再變成蝙蝠飛上天、變成龍王鯨回到海裡。純邏輯，可以用 node 測，畫面在 mammalboom.js。
(function (root) {
  // 世界座標：寬 600、高 460，y 往下是正的。單位是「遊戲格」和秒，不是真的公尺。
  const W = 600, H = 460;
  const GY = 360;                 // 地面
  const HOLE_R = 30;              // 站在洞口左右 30 格內，手指往下拉就鑽進洞
  const SKY_TOP = 46, AIR_FLOOR = 340; // 蝙蝠能飛的範圍
  const SURF = 96, SEABED = 438;  // 海面、海底
  const LOW = 30;
  const PING_R = 270;              // 回聲傳得到的距離                 // 第三顆星：能量（或空氣）一直在 30 以上

  const LEVELS = [
    // 1. 恐龍腳下（夜行）：恆溫要一直吃、晚上出來找蟲、天亮前回洞
    { id: 'night', medium: 'land', body: 'shrew', r: 14, speed: 250, dur: 30, e0: 35, drain: 1.6, rest: 0.6, goalE: 85,
      bugs: 2, bugE: 8, stomp: { first: 2.4, every: 2.6, warn: 1.1, w: 72 }, holes: [80, 520], star2: { eat: 11 } },
    // 2. 爬獸：身體大，要吃的總量多，小蟲不夠，要抓小鸚鵡嘴龍
    { id: 'repeno', medium: 'land', body: 'repeno', r: 22, speed: 232, dur: 32, e0: 40, drain: 2.2, rest: 0.8, goalE: 85,
      bugs: 2, bugE: 4, babies: 1, babyE: 20, babySpeed: 165, stomp: { first: 3, every: 3.0, warn: 1.15, w: 84 }, holes: [70, 530], star2: { big: 4 } },
    // 3. 小行星撞擊：閃光後躲進洞、熱浪、火球、又冷又暗的冬天，食物很少
    { id: 'impact', medium: 'land', body: 'shrew', r: 14, speed: 250, dur: 40, e0: 60, drain: 1.6, cold: 2.6, rest: 0.7,
      bugs: 3, winterBugs: 2, bugE: 8, impactT: 6, heatT: 11, heatEnd: 18, fireEnd: 28, sunT: 35,
      stomp: { first: 1.8, every: 2.3, warn: 1.1, w: 72 }, fire: { every: 1.5, warn: 1.0, w: 64 }, holes: [90, 310, 530], star2: { eat: 9 } },
    // 4. 蝙蝠：飛起來很耗能量；黑漆漆的，要用回聲找蟲、避開樹枝和貓頭鷹
    { id: 'bat', medium: 'air', body: 'bat', r: 13, speed: 300, dur: 40, e0: 60, drain: 3.0, goalEat: 12, moths: 4, mothE: 9,
      trees: [{ x: 160, y: 150, R: 44 }, { x: 300, y: 270, R: 50 }, { x: 450, y: 130, R: 42 }, { x: 520, y: 290, R: 36 }],
      owl: { first: 6, every: 5.5, warn: 1.3, speed: 430 }, star2: { time: 24 } },
    // 5. 龍王鯨：用肺呼吸，要浮到海面換氣；魚大多在深的地方
    { id: 'whale', medium: 'water', body: 'whale', r: 16, speed: 235, dur: 45, goalEat: 15, fish: 7, airDrain: [5, 10], airFill: 60, star2: { time: 30 } },
  ];
  const level = (i) => { const l = LEVELS[i]; if (!l) throw new RangeError('level'); return l; };

  // ---------- 亂數（有種子，示範和測試每次都一樣） ----------
  function rnd(s) {
    let t = (s.seed = (s.seed + 0x6D2B79F5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

  // ---------- 開始 ----------
  function start(i, seed = 1) {
    const L = level(i);
    const s = {
      lv: i, t: 0, seed: ((seed >>> 0) * 2654435761 + (i + 1) * 97) >>> 0, result: null, ev: [],
      x: 0, y: 0, vx: 0, vy: 0, face: 1, e: L.e0 ?? 100, air: 100, eaten: 0, big: 0, minE: L.e0 ?? 100, minAir: 100,
      hidden: false, hole: -1, dig: 0, sleepT: 0, slept: false, breathing: false, bonkT: 0, pingCd: 0,
      items: [], foes: [], pings: [], respawn: [], nextFoe: 0, nextFire: 0, phase: 'night',
    };
    if (L.medium === 'land') {
      s.x = L.holes[0] + 70; s.y = GY - L.r;
      s.nextFoe = L.stomp.first;
      for (let k = 0; k < L.bugs; k++) addBug(s, L);
      for (let k = 0; k < (L.babies || 0); k++) addBaby(s, L);
    } else if (L.medium === 'air') {
      s.x = 60; s.y = 230; s.nextFoe = L.owl.first;
      for (let k = 0; k < L.moths; k++) addMoth(s, L);
    } else {
      s.x = 80; s.y = SURF + 10;
      for (let k = 0; k < L.fish; k++) addFish(s, L);
    }
    return s;
  }
  // 新的食物放在離你遠一點的地方
  function farX(s, min = 130, lo = 30, hi = W - 30) {
    let x = 0;
    for (let k = 0; k < 12; k++) { x = lo + rnd(s) * (hi - lo); if (Math.abs(x - s.x) >= min) break; }
    return x;
  }
  function addBug(s, L, kind) {
    const k = kind || (s.phase === 'winter' && rnd(s) < 0.5 ? 'seed' : 'bug');
    s.items.push({ k, x: farX(s), y: GY - 7, vx: k === 'seed' ? 0 : (rnd(s) < 0.5 ? -1 : 1) * (14 + rnd(s) * 16), r: 9, lit: 0 });
  }
  function addBaby(s, L) {
    const x = farX(s, 160, 120, W - 120);
    s.items.push({ k: 'baby', x, y: GY - 13, vx: 0, r: 15, freeze: 0, dash: 0, dir: x > s.x ? 1 : -1, wander: 0 });
  }
  function addMoth(s) {
    let x = 0, y = 0;
    for (let k = 0; k < 12; k++) { x = 40 + rnd(s) * (W - 80); y = SKY_TOP + 30 + rnd(s) * (AIR_FLOOR - SKY_TOP - 50); if (dist(x, y, s.x, s.y) > 160) break; }
    s.items.push({ k: 'moth', x, y, vx: 0, vy: 0, r: 9, lit: 0, turn: 0 });
  }
  function addFish(s) {
    const u = rnd(s), y = SURF + 60 + (SEABED - SURF - 90) * (1 - u * u); // 大多在深的地方
    let x = 0; for (let k = 0; k < 12; k++) { x = 30 + rnd(s) * (W - 60); if (dist(x, y, s.x, s.y) > 150) break; }
    s.items.push({ k: 'fish', x, y, vx: (rnd(s) < 0.5 ? -1 : 1) * (25 + rnd(s) * 25), vy: 0, r: 10, flee: 0 });
  }

  // ---------- 規則 ----------
  const holeNear = (s, L) => L.holes.findIndex((h) => Math.abs(h - s.x) < HOLE_R);
  /** 第三關現在是哪一段：night 還有恐龍、warn 撞擊後火球雨要來了、heat 熱浪（一定要在洞裡）、winter 撞擊冬天 */
  function impactPhase(t, L) {
    if (L.id !== 'impact') return 'night';
    if (t < L.impactT) return 'night';
    if (t < L.heatT) return 'warn';
    if (t < L.heatEnd) return 'heat';
    return 'winter';
  }
  function end(s, r) { if (!s.result) { s.result = r; s.ev.push({ type: r === 'win' ? 'win' : 'fail', r }); } }

  /** 往前算 dt 秒（會改 s，也回傳 s）。inp：{ tx, ty } 手指要牠去的地方（沒有就停下來），ping：送出回聲（蝙蝠） */
  function step(s, inp, dt) {
    if (s.result) return s;
    const L = level(s.lv);
    inp = inp || {};
    s.t += dt;
    if (L.medium === 'land') stepLand(s, L, inp, dt);
    else if (L.medium === 'air') stepAir(s, L, inp, dt);
    else stepWater(s, L, inp, dt);
    s.minE = Math.min(s.minE, s.e); s.minAir = Math.min(s.minAir, s.air);
    return s;
  }

  function stepLand(s, L, inp, dt) {
    const prevPhase = s.phase;
    s.phase = impactPhase(s.t, L);
    if (s.phase !== prevPhase) {
      s.ev.push({ type: s.phase });
      if (s.phase === 'winter') { // 植物枯死，食物只剩一點點種子和蟲
        s.items = s.items.slice(0, L.winterBugs); s.respawn = []; s.nextFire = s.t + 1.2;
      }
    }
    // 鑽進洞／出來
    const ty = inp.ty, tx = inp.tx;
    if (!s.hidden) {
      if (ty != null && ty > GY + 12) { const h = holeNear(s, L); if (h >= 0) { s.hidden = true; s.hole = h; s.ev.push({ type: 'hide' }); } }
    } else if (ty != null && ty < GY - 6) { s.hidden = false; s.ev.push({ type: 'out' }); }
    // 移動：只能在地面左右跑
    if (s.hidden) {
      s.vx = 0; s.x += (L.holes[s.hole] - s.x) * Math.min(1, dt * 10); s.dig = Math.min(1, s.dig + dt * 5);
    } else {
      s.dig = Math.max(0, s.dig - dt * 5);
      const want = tx != null ? clamp((tx - s.x) * 6, -L.speed, L.speed) : 0;
      s.vx += (want - s.vx) * Math.min(1, dt * 12);
      s.x = clamp(s.x + s.vx * dt, L.r, W - L.r);
      if (Math.abs(s.vx) > 8) s.face = Math.sign(s.vx);
    }
    s.y = GY - L.r + s.dig * (L.r * 2 + 16);
    // 恆溫：身體一直在燒能量保持溫暖（躲在洞裡休息用得少，撞擊冬天在外面很冷用得多）
    const drain = s.hidden ? L.rest : s.phase === 'winter' ? L.cold : L.drain;
    s.e = Math.min(100, s.e - drain * dt);
    // 恐龍的腳（撞擊前才有）、火球（撞擊後一段時間）
    const ramp = 1 - 0.25 * Math.min(1, s.t / L.dur);
    if ((s.phase === 'night') && s.t >= s.nextFoe) {
      s.foes.push({ k: 'foot', x: clamp(s.x + (rnd(s) - 0.5) * 110, 46, W - 46), w: L.stomp.w, warn: L.stomp.warn, t: 0, hit: false });
      s.nextFoe = s.t + L.stomp.every * ramp * (0.75 + 0.5 * rnd(s));
    }
    if (L.fire && s.phase === 'winter' && s.t < L.fireEnd && s.t >= s.nextFire) {
      s.foes.push({ k: 'fire', x: clamp(s.x + (rnd(s) - 0.5) * 140, 40, W - 40), w: L.fire.w, warn: L.fire.warn, t: 0, hit: false });
      s.nextFire = s.t + L.fire.every * (0.75 + 0.5 * rnd(s));
    }
    for (let i = s.foes.length - 1; i >= 0; i--) {
      const f = s.foes[i], was = f.t; f.t += dt;
      if (was < f.warn && f.t >= f.warn) s.ev.push({ type: f.k === 'foot' ? 'stomp' : 'fireland', x: f.x });
      const down = f.t >= f.warn && f.t < f.warn + (f.k === 'foot' ? 0.45 : 0.35);
      if (down && !s.hidden && Math.abs(s.x - f.x) < f.w / 2 + L.r * 0.4) { f.hit = true; end(s, f.k === 'foot' ? 'stomp' : 'burn'); }
      if (f.t > f.warn + 1.1) s.foes.splice(i, 1);
    }
    if (s.phase === 'heat' && !s.hidden) end(s, 'burn');
    // 食物
    for (let i = s.items.length - 1; i >= 0; i--) {
      const it = s.items[i];
      if (it.k === 'baby') stepBaby(s, L, it, dt);
      else { it.x += it.vx * dt; if (it.x < 20 || it.x > W - 20) { it.vx *= -1; it.x = clamp(it.x, 20, W - 20); } }
      if (!s.hidden && !s.result && !(it.dash > 0) && Math.abs(it.x - s.x) < L.r + it.r * 0.8) {
        s.items.splice(i, 1);
        const big = it.k === 'baby';
        s.e = Math.min(100, s.e + (big ? L.babyE : L.bugE)); s.eaten++; if (big) s.big++;
        s.ev.push({ type: 'eat', k: it.k, x: it.x, y: it.y });
        s.respawn.push({ k: it.k, at: s.t + (big ? 2.5 : 1.2) });
      }
    }
    for (let i = s.respawn.length - 1; i >= 0; i--) {
      if (s.t >= s.respawn[i].at) { const k = s.respawn[i].k; s.respawn.splice(i, 1); if (k === 'baby') addBaby(s, L); else addBug(s, L); }
    }
    if (s.e <= 0) { s.e = 0; end(s, 'starve'); }
    // 時間到
    if (L.id === 'impact') { if (s.t >= L.dur) end(s, 'win'); }
    else {
      // 吃飽了、回到洞裡睡一下，就算過關（不用等到天亮）
      if (s.hidden && s.e >= L.goalE) { s.sleepT += dt; if (s.sleepT >= 1.2) { s.slept = true; end(s, 'win'); } } else s.sleepT = 0;
      if (s.t >= L.dur) end(s, s.hidden ? (s.e >= L.goalE ? 'win' : 'hungry') : 'day');
    }
  }
  /** 小鸚鵡嘴龍：你靠近就往另一邊跑；被逼到角落會嚇呆一下 */
  function stepBaby(s, L, b, dt) {
    const d = b.x - s.x;
    if (b.freeze > 0) { b.freeze -= dt; b.vx = 0; if (b.freeze <= 0) { b.dash = 0.75; b.dir = -b.dir; s.ev.push({ type: 'hop', x: b.x }); } }
    else if (b.dash > 0) { b.dash -= dt; b.vx = b.dir * L.babySpeed * 1.5; } // 跳過你的頭上逃走（跳起來的時候抓不到）
    else if (Math.abs(d) < 170 && !s.hidden) {
      b.dir = Math.sign(d) || 1; b.vx = b.dir * L.babySpeed;
      if ((b.x < 26 && b.dir < 0) || (b.x > W - 26 && b.dir > 0)) { b.freeze = 0.7; b.vx = 0; s.ev.push({ type: 'scared', x: b.x }); }
    } else {
      b.wander -= dt; if (b.wander <= 0) { b.wander = 1 + rnd(s) * 1.5; b.dir = rnd(s) < 0.5 ? -1 : 1; }
      b.vx = b.dir * 32;
    }
    b.x = clamp(b.x + b.vx * dt, 24, W - 24);
  }

  function steer(s, L, inp, dt, sp, accel) {
    let wx = 0, wy = 0;
    if (inp.tx != null && inp.ty != null) {
      const dx = inp.tx - s.x, dy = inp.ty - s.y, d = Math.hypot(dx, dy);
      if (d > 2) { const v = Math.min(sp, d * 4); wx = dx / d * v; wy = dy / d * v; }
    }
    s.vx += (wx - s.vx) * Math.min(1, dt * accel); s.vy += (wy - s.vy) * Math.min(1, dt * accel);
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (Math.abs(s.vx) > 10) s.face = Math.sign(s.vx);
  }

  function stepAir(s, L, inp, dt) {
    steer(s, L, inp, dt, L.speed, 6);
    s.x = clamp(s.x, L.r, W - L.r); s.y = clamp(s.y, SKY_TOP, AIR_FLOOR);
    // 撞到樹枝：彈開、掉能量
    s.bonkT = Math.max(0, s.bonkT - dt);
    for (const tr of L.trees) {
      const d = dist(s.x, s.y, tr.x, tr.y), min = tr.R + L.r;
      if (d < min) {
        const nx = (s.x - tr.x) / (d || 1), ny = (s.y - tr.y) / (d || 1);
        s.x = tr.x + nx * min; s.y = tr.y + ny * min;
        const dot = s.vx * nx + s.vy * ny; if (dot < 0) { s.vx -= 1.8 * dot * nx; s.vy -= 1.8 * dot * ny; }
        if (s.bonkT <= 0) { s.e -= 10; s.bonkT = 0.8; tr.lit = 1.5; s.ev.push({ type: 'bonk', x: s.x, y: s.y }); }
      }
      tr.lit = Math.max(0, (tr.lit || 0) - dt);
    }
    // 回聲：叫一聲，聲波碰到東西反彈回來，就「看」到它了
    s.pingCd = Math.max(0, s.pingCd - dt);
    if (inp.ping && s.pingCd <= 0) { s.pings.push({ x: s.x, y: s.y, r: 0 }); s.pingCd = 0.45; s.ev.push({ type: 'ping' }); }
    for (let i = s.pings.length - 1; i >= 0; i--) {
      const p = s.pings[i], r0 = p.r; p.r += 520 * dt;
      for (const it of s.items) { const d = dist(p.x, p.y, it.x, it.y); if (d >= r0 - 12 && d < p.r + 12) { if (it.lit <= 0.3) s.ev.push({ type: 'echo', x: it.x, y: it.y }); it.lit = 2; } }
      for (const tr of L.trees) { const d = dist(p.x, p.y, tr.x, tr.y) - tr.R; if (d >= r0 - 12 && d < p.r + 12) tr.lit = 2; }
      if (p.r > PING_R) s.pings.splice(i, 1);
    }
    // 蛾：亂飛
    for (const m of s.items) {
      m.turn -= dt; if (m.turn <= 0) { m.turn = 0.6 + rnd(s); const a = rnd(s) * Math.PI * 2; m.vx = Math.cos(a) * 70; m.vy = Math.sin(a) * 50; }
      m.x += m.vx * dt; m.y += m.vy * dt;
      if (m.x < 30 || m.x > W - 30) m.vx *= -1; if (m.y < SKY_TOP + 20 || m.y > AIR_FLOOR - 10) m.vy *= -1;
      m.x = clamp(m.x, 30, W - 30); m.y = clamp(m.y, SKY_TOP + 20, AIR_FLOOR - 10);
      for (const tr of L.trees) { const d = dist(m.x, m.y, tr.x, tr.y); if (d < tr.R + 12) { m.x = tr.x + (m.x - tr.x) / (d || 1) * (tr.R + 12); m.y = tr.y + (m.y - tr.y) / (d || 1) * (tr.R + 12); } }
      if (dist(m.x, m.y, s.x, s.y) < 62) m.lit = Math.max(m.lit, 0.35); // 很近的時候眼睛也看得到一點
      m.lit = Math.max(0, m.lit - dt);
    }
    for (let i = s.items.length - 1; i >= 0; i--) {
      const m = s.items[i];
      if (dist(m.x, m.y, s.x, s.y) < L.r + m.r) { s.items.splice(i, 1); s.eaten++; s.e = Math.min(100, s.e + L.mothE); s.ev.push({ type: 'eat', k: 'moth', x: m.x, y: m.y }); s.respawn.push({ k: 'moth', at: s.t + 0.5 }); }
    }
    for (let i = s.respawn.length - 1; i >= 0; i--) if (s.t >= s.respawn[i].at) { s.respawn.splice(i, 1); addMoth(s, L); }
    // 貓頭鷹：先在旁邊亮眼睛，再朝你剛剛的位置直直衝過來
    if (s.t >= s.nextFoe) {
      const fromRight = s.x < W / 2;
      s.foes.push({ k: 'owl', x: fromRight ? W + 30 : -30, y: clamp(s.y + (rnd(s) - 0.5) * 120, SKY_TOP + 20, AIR_FLOOR - 20), t: 0, warn: L.owl.warn, vx: 0, vy: 0, go: false });
      s.nextFoe = s.t + L.owl.every * (0.8 + 0.4 * rnd(s));
      s.ev.push({ type: 'hoot' });
    }
    for (let i = s.foes.length - 1; i >= 0; i--) {
      const o = s.foes[i]; o.t += dt;
      if (!o.go && o.t >= o.warn) { const dx = s.x - o.x, dy = s.y - o.y, d = Math.hypot(dx, dy) || 1; o.vx = dx / d * L.owl.speed; o.vy = dy / d * L.owl.speed; o.go = true; s.ev.push({ type: 'swoop' }); }
      if (o.go) { o.x += o.vx * dt; o.y += o.vy * dt; if (dist(o.x, o.y, s.x, s.y) < 20 + L.r) { o.hit = true; end(s, 'owl'); } }
      if (o.go && (o.x < -80 || o.x > W + 80 || o.y < -80 || o.y > H + 80)) s.foes.splice(i, 1);
    }
    s.e = Math.min(100, s.e - L.drain * dt);
    if (s.e <= 0) { s.e = 0; end(s, 'starve'); }
    if (s.eaten >= L.goalEat) end(s, 'win');
    if (s.t >= L.dur) end(s, 'dawn');
  }

  function stepWater(s, L, inp, dt) {
    steer(s, L, inp, dt, L.speed, 4);
    s.x = clamp(s.x, L.r + 4, W - L.r - 4); s.y = clamp(s.y, SURF + 6, SEABED - 14);
    // 鯨用肺呼吸：頭到海面才能換氣；在水裡越用力游，氧氣用得越快
    const was = s.breathing; s.breathing = s.y < SURF + 18;
    const f = Math.min(1, Math.hypot(s.vx, s.vy) / L.speed);
    if (s.breathing) { s.air = Math.min(100, s.air + L.airFill * dt); if (!was) s.ev.push({ type: 'blow', x: s.x }); }
    else s.air -= (L.airDrain[0] + (L.airDrain[1] - L.airDrain[0]) * f) * dt;
    for (const fi of s.items) {
      const d = dist(fi.x, fi.y, s.x, s.y);
      if (d < 100) { const dx = (fi.x - s.x) / (d || 1), dy = (fi.y - s.y) / (d || 1); fi.vx += dx * 260 * dt; fi.vy += dy * 200 * dt; }
      const sp = Math.hypot(fi.vx, fi.vy), max = d < 100 ? 150 : 50;
      if (sp > max) { fi.vx *= max / sp; fi.vy *= max / sp; }
      if (d >= 100) { fi.vy *= 1 - dt * 1.5; if (Math.abs(fi.vx) < 20) fi.vx = (fi.vx < 0 ? -1 : 1) * 30; }
      fi.x += fi.vx * dt; fi.y += fi.vy * dt;
      if (fi.x < 20 || fi.x > W - 20) fi.vx *= -1;
      fi.x = clamp(fi.x, 20, W - 20); fi.y = clamp(fi.y, SURF + 40, SEABED - 12);
    }
    for (let i = s.items.length - 1; i >= 0; i--) {
      const fi = s.items[i];
      if (dist(fi.x, fi.y, s.x, s.y) < L.r + fi.r) { s.items.splice(i, 1); s.eaten++; s.ev.push({ type: 'eat', k: 'fish', x: fi.x, y: fi.y }); s.respawn.push({ k: 'fish', at: s.t + 0.8 }); }
    }
    for (let i = s.respawn.length - 1; i >= 0; i--) if (s.t >= s.respawn[i].at) { s.respawn.splice(i, 1); addFish(s, L); }
    if (s.air <= 0) { s.air = 0; end(s, 'air'); }
    if (s.eaten >= L.goalEat) end(s, 'win');
    if (s.t >= L.dur) end(s, 'time');
  }

  // ---------- 星星 ----------
  /** 過關 1 顆；第二顆看每一關的 star2（吃到幾隻、抓到幾隻小恐龍、幾秒內）；第三顆：能量（鯨是空氣）一直在 30 以上 */
  function stars(s) {
    if (s.result !== 'win') return 0;
    const L = level(s.lv), q = L.star2;
    let n = 1;
    if ((q.eat && s.eaten >= q.eat) || (q.big && s.big >= q.big) || (q.time && s.t <= q.time)) n++;
    if (L.medium === 'water' ? s.minAir >= LOW : s.minE >= LOW) n++;
    return n;
  }

  // ---------- 隊長示範（自動駕駛） ----------
  function autopilot(s) {
    const L = level(s.lv);
    if (L.medium === 'land') return autoLand(s, L);
    if (L.medium === 'air') return autoAir(s, L);
    return autoWater(s, L);
  }
  const HIDE = (s, L, h) => ({ tx: L.holes[h], ty: GY + 40 });
  function autoLand(s, L) {
    const near = L.holes.reduce((b, h, i) => (Math.abs(h - s.x) < Math.abs(L.holes[b] - s.x) ? i : b), 0);
    const toHole = Math.abs(L.holes[near] - s.x) / L.speed;
    const ph = impactPhase(s.t, L);
    // 撞擊：閃光一出現就回洞，熱浪結束才出來
    if (L.id === 'impact' && ph !== 'night' && s.t < L.heatEnd + 0.3) return HIDE(s, L, s.hidden ? s.hole : near);
    if (L.id === 'impact' && ph === 'night' && s.t > L.impactT - toHole - 0.6 && s.t < L.impactT) return HIDE(s, L, near);
    // 天快亮了，或已經吃飽：回洞
    if (L.id !== 'impact' && (s.e >= L.goalE + 4 || s.t > L.dur - toHole - 1.4)) return HIDE(s, L, s.hidden ? s.hole : near);
    // 危險：腳或火球的影子
    const danger = s.foes.find((f) => f.t < f.warn + 0.5 && Math.abs(f.x - s.x) < f.w / 2 + L.r + 26);
    if (danger) {
      if (s.hidden) return { tx: s.x, ty: GY + 40 };
      const out = f => clamp(f.x + Math.sign(s.x - f.x || 1) * (f.w / 2 + L.r + 34), L.r, W - L.r);
      let tx = out(danger);
      if (Math.abs(tx - danger.x) < danger.w / 2 + L.r) tx = clamp(danger.x - Math.sign(s.x - danger.x || 1) * (danger.w / 2 + L.r + 34), L.r, W - L.r);
      // 洞口就在旁邊，而且逃不掉：鑽進去
      if (Math.abs(L.holes[near] - s.x) < HOLE_R - 4 && danger.t > danger.warn - 0.45) return HIDE(s, L, near);
      return { tx, ty: GY - 30 };
    }
    if (s.hidden) return { tx: s.x, ty: GY - 30 };
    // 找吃的：小恐龍優先，避開影子底下的
    const safe = (x) => !s.foes.some((f) => f.t < f.warn + 0.5 && Math.abs(f.x - x) < f.w / 2 + L.r + 10);
    const food = s.items.filter((it) => safe(it.x));
    const babies = food.filter((it) => it.k === 'baby');
    const pool = babies.length ? babies : food;
    if (!pool.length) return { tx: s.x, ty: GY - 30 };
    const best = pool.reduce((b, it) => (Math.abs(it.x - s.x) < Math.abs(b.x - s.x) ? it : b));
    return { tx: best.x, ty: GY - 30 };
  }
  function segHitsCircle(ax, ay, bx, by, cx, cy, R) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    const u = clamp(((cx - ax) * dx + (cy - ay) * dy) / l2, 0, 1);
    return dist(ax + u * dx, ay + u * dy, cx, cy) < R;
  }
  function autoAir(s, L) {
    const ping = s.pingCd <= 0 && (s.pings.length === 0 || s.pings[s.pings.length - 1].r > 200) && !s.items.some((m) => m.lit > 0.6);
    // 貓頭鷹衝過來了：往離牠路線遠的那一邊閃
    const owl = s.foes.find((o) => o.go && !o.hit && dist(o.x, o.y, s.x, s.y) < 300);
    if (owl) {
      const sp = Math.hypot(owl.vx, owl.vy) || 1, dx = owl.vx / sp, dy = owl.vy / sp;
      const cross = dx * (s.y - owl.y) - dy * (s.x - owl.x);
      let side = Math.sign(cross); if (Math.abs(cross) < 6) side = s.y < (SKY_TOP + AIR_FLOOR) / 2 ? (dx > 0 ? 1 : -1) : (dx > 0 ? -1 : 1);
      const nx = -dy * side, ny = dx * side;
      return { tx: clamp(s.x + nx * 140, 20, W - 20), ty: clamp(s.y + ny * 140, SKY_TOP, AIR_FLOOR), ping };
    }
    const seen = s.items.filter((m) => m.lit > 0);
    let tx = W / 2, ty = 190;
    if (seen.length) { const m = seen.reduce((b, it) => (dist(it.x, it.y, s.x, s.y) < dist(b.x, b.y, s.x, s.y) ? it : b)); tx = m.x; ty = m.y; }
    for (const tr of L.trees) {
      if (segHitsCircle(s.x, s.y, tx, ty, tr.x, tr.y, tr.R + L.r + 10) && dist(tx, ty, tr.x, tr.y) > tr.R + L.r) {
        const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy) || 1;
        let nx = -dy / d, ny = dx / d;
        if ((tr.x - s.x) * nx + (tr.y - s.y) * ny > 0) { nx = -nx; ny = -ny; }
        tx = tr.x + nx * (tr.R + L.r + 34); ty = tr.y + ny * (tr.R + L.r + 34); break;
      }
    }
    for (const tr of L.trees) { // 太靠近樹枝：往外推一點
      const d = dist(s.x, s.y, tr.x, tr.y);
      if (d < tr.R + L.r + 22) { tx += (s.x - tr.x) / (d || 1) * 80; ty += (s.y - tr.y) / (d || 1) * 80; }
    }
    return { tx, ty, ping };
  }
  function autoWater(s, L) {
    const depth = s.y - SURF;
    const need = (depth / L.speed) * L.airDrain[1] + 16;
    if (s.air < need || (s.breathing && s.air < 96)) return { tx: s.x + s.face * 30, ty: SURF };
    const f = s.items.reduce((b, it) => (!b || dist(it.x, it.y, s.x, s.y) < dist(b.x, b.y, s.x, s.y) ? it : b), null);
    if (!f) return { tx: s.x, ty: s.y };
    return { tx: f.x + (f.x - s.x) * 0.25, ty: f.y };
  }

  /** 從頭跑到結束：policy(s) 回傳輸入。回傳最後的狀態。 */
  function simulate(i, policy = autopilot, seed = 1, dt = 1 / 60) {
    const s = start(i, seed);
    for (let k = 0; k < 60 * 120 && !s.result; k++) { step(s, policy(s), dt); s.ev.length = 0; }
    return s;
  }

  // ---------- 生寶寶的三大流派 ----------
  // egg 下蛋（單孔類）、pouch 育兒袋（有袋類）、belly 在媽媽肚子裡長大（胎盤類）
  const ANIMALS = [
    { id: 'platypus', g: 'egg' }, { id: 'kangaroo', g: 'pouch' }, { id: 'elephant', g: 'belly' },
    { id: 'echidna', g: 'egg' }, { id: 'bat', g: 'belly' }, { id: 'wombat', g: 'pouch' },
    { id: 'whale', g: 'belly' }, { id: 'koala', g: 'pouch' }, { id: 'gibbon', g: 'belly' },
  ];
  const GROUPS = ['egg', 'pouch', 'belly'];
  const sortCheck = (id, g) => ANIMALS.find((a) => a.id === id)?.g === g;

  // ---------- 收集卡（年代都查證過） ----------
  const RECORDS = [
    { id: 'morgan', how: 0 },   // 摩爾根獸：最老的牙齒化石大約 2.05 億年前
    { id: 'repeno', how: 1 },   // 爬獸：肚子裡有小鸚鵡嘴龍（Hu 等人 2005）
    { id: 'impact', how: 2 },   // 6,600 萬年前的小行星撞擊
    { id: 'bat', how: 3 },      // 芬氏爪蝠：大約 5,250 萬年前，美國懷俄明州
    { id: 'whale', how: 4 },    // 龍王鯨的小後腳：1989 年在埃及鯨魚谷找到
    { id: 'fight', how: 'fail' },// 爬獸咬住鸚鵡嘴龍，一起被火山泥流埋住（Han 等人 2023）
    { id: 'platypus', how: 'sort' }, // 鴨嘴獸：會下蛋的哺乳動物
  ];

  const api = { W, H, GY, HOLE_R, PING_R, SKY_TOP, AIR_FLOOR, SURF, SEABED, LOW, LEVELS, level, start, step, impactPhase, holeNear, stars, autopilot, simulate, ANIMALS, GROUPS, sortCheck, RECORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MammalboomModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
