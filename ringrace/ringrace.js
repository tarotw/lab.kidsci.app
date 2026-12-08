'use strict';
// 閃不到的小行星帶和排隊跑步的土星環——開好奇號穿過小行星帶、撞歪小衛星、量大紅斑，再到土星環看冰塊賽跑、並排拍照、接住環雨。規則和數字來自 ringrace-model.js。
(() => {
  const C = window.CONFIG, M = window.RingraceModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'belt';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const fmt = (n, d = 0) => Number(n).toLocaleString(lang ? 'en-US' : 'zh-TW', { minimumFractionDigits: d, maximumFractionDigits: d });
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const TAU = Math.PI * 2;

  // ---------- 任務和收集 ----------
  const MISSIONS = [
    { id: 'belt', tab: 'belt', ico: '🪨', name: ['穿過小行星帶', 'Cross the asteroid belt'] },
    { id: 'dart', tab: 'belt', ico: '💥', name: ['撞歪小衛星', 'Nudge a moonlet'] },
    { id: 'spot', tab: 'belt', ico: '🔴', name: ['量一量大紅斑', 'Measure the Great Red Spot'] },
    { id: 'race', tab: 'ring', ico: '🏁', name: ['冰塊賽跑', 'The ice race'] },
    { id: 'photo', tab: 'ring', ico: '📸', name: ['並排拍照', 'Side-by-side photos'] },
    { id: 'rain', tab: 'ring', ico: '🌧️', name: ['接住環雨', 'Catch the ring rain'] },
  ];
  let stars = load('kidsci-ringrace-stars', []);
  if (!Array.isArray(stars)) stars = [];
  stars = stars.filter((id) => MISSIONS.some((m) => m.id === id));
  let freshStar = null;
  function earn(id) { if (!stars.includes(id)) { stars.push(id); freshStar = id; save('kidsci-ringrace-stars', stars); } }

  const LANE = {
    in: { name: ['小紅', 'Red'], col: '#ff7b6b', where: ['內圈（C 環）', 'inner lane (C ring)'] },
    mid: { name: ['小藍', 'Blue'], col: '#62c6ff', where: ['中圈（B 環）', 'middle lane (B ring)'] },
    out: { name: ['小紫', 'Purple'], col: '#c79bff', where: ['外圈（A 環）', 'outer lane (A ring)'] },
  };
  const speedOf = (id) => M.orbitSpeed(M.lane(id).r);

  // ---------- 狀態 ----------
  const belt = { stage: 'dodge', started: false, t: 0, shipX: 0, aimX: 0, rocks: [], spawn: 0, hits: 0, dodged: 0, scroll: 0, zoom: 0, km: 0, boost: false, nextAt: M.BELT_GAP_KM, seen: null, missed: 0, photoKm: 0, note: '', noteT: 0, keyDir: 0, flash: 0 };
  const dart = { a: -Math.PI / 2 + 2.6, R: 140, period: M.PERIOD_BEFORE, shown: M.PERIOD_BEFORE, shot: null, tries: 0, hit: false, t: 0, note: '', noteT: 0 };
  const R1 = 140 - (140 - M.radiusForPeriod(140, M.PERIOD_BEFORE, M.PERIOD_AFTER)) * 3;   // 撞完之後畫面上的軌道（變化放大三倍才看得到）
  const spot = { ex: -170, ey: -110, drag: null, anim: null, placed: false, side: false, cut: 0, note: '', noteT: 0 };
  const race = { stage: 'pick', pick: null, t: 0, count: 0, done: {}, order: [], tries: 0 };
  const photo = { k: 0, shipV: 15, iceA: 0, shipA: 0, hold: 0, flash: 0, album: [], done: false };
  const PHOTO_ORDER = ['in', 'mid', 'out'];
  const rain = { caught: 0, fell: 0, grains: [], spawn: 0.4, done: false, note: '', noteT: 0 };
  let ringStage = 'race';
  let fx = [];

  // ---------- 聲音（可以關）：低頻的「轟」、爆裂聲，加上噴發時持續的隆隆聲 ----------
  const audio = { on: true, ctx: null, out: null, noise: null, roar: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor();
        comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.3;
        audio.out = a.createGain(); audio.out.gain.value = 0.62;
        audio.out.connect(comp).connect(a.destination);
        // 兩秒的雜訊，循環播放當作隆隆聲的原料
        const n = a.sampleRate * 2, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < n; i++) { const white = Math.random() * 2 - 1; lastOut = (lastOut + 0.02 * white) / 1.02; d[i] = lastOut * 3.2 + white * 0.25; }
        audio.noise = buf;
      }
      if (audio.ctx.state === 'suspended') audio.ctx.resume();
      return audio.ctx;
    } catch { return null; }
  }
  function tone(type, f0, f1, dur, gain, delay = 0) {
    const a = ac(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(type, f0, f1, dur, gain, delay = 0, q = 0.7) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true; src.loopStart = Math.random();
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  function pop(freq = 520, gain = 0.16) { tone('sine', freq, freq * 0.35, 0.2, gain); }
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  /** 爆炸：先「啪」的一聲裂開，接著胸口會震的低頻，最後是拖很長的隆隆聲。power 0.3（小砰）到 1（超級大爆炸）。 */
  function boom(power = 1) {
    burst('highpass', 1800, 500, 0.16, 0.5 * power, 0, 0.5);          // 裂開
    tone('sine', 130, 30, 1.1 + power * 1.3, 1.1 * power);              // 低頻衝擊
    tone('triangle', 75, 26, 0.9 + power, 0.6 * power, 0.02);
    burst('lowpass', 900, 70, 1.6 + power * 2.6, 1.0 * power, 0.01);    // 隆隆
    if (power > 0.7) { tone('sine', 62, 24, 2.6, 0.7, 0.28); burst('lowpass', 500, 60, 3.4, 0.6, 0.35); } // 回音
    try { if (!reduce && navigator.vibrate) navigator.vibrate(power > 0.7 ? [220, 60, 160, 60, 320] : power > 0.4 ? [140, 50, 120] : 70); } catch { /* 沒有震動也沒關係 */ }
  }
  /** 持續的隆隆聲：level 0 就慢慢關掉。 */
  function setRoar(level, cutoff = 160, ramp = 0.6) {
    const a = level > 0 ? ac() : audio.ctx; if (!a || !audio.noise) return;
    const t = a.currentTime;
    if (!audio.roar) {
      if (level <= 0) return;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), depth = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'lowpass'; g.gain.value = 0.0001;
      lfo.frequency.value = 5.5; depth.gain.value = 0; lfo.connect(depth).connect(g.gain);
      src.connect(f).connect(g).connect(audio.out); src.start(); lfo.start();
      audio.roar = { src, f, g, lfo, depth };
    }
    const r = audio.roar;
    r.g.gain.cancelScheduledValues(t); r.g.gain.setTargetAtTime(Math.max(0.0001, level), t, ramp / 3);
    r.depth.gain.setTargetAtTime(level * 0.25, t, ramp / 3);
    r.f.frequency.setTargetAtTime(cutoff, t, ramp / 3);
  }
  function stopRoar() { setRoar(0, 100, 0.25); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopRoar(); });
  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  const VIEW = { belt: { x0: -300, x1: 300, y0: -220, y1: 220 }, ring: { x0: -240, x1: 240, y0: -236, y1: 236 } };
  const view = { ...VIEW.belt };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, VIEW[tab]); fit();
  }
  function world() { const j = shake > 0 ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(sx(x), lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, sy(y));
    ctx.fillStyle = color; ctx.fillText(text, px, sy(y));
    world();
  }
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(sx(x), 70, cw - 70)}px`; el.style.top = `${Math.max(64, sy(y))}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  const STARS = Array.from({ length: 150 }, () => ({ x: Math.random(), y: Math.random(), d: rnd(0.25, 1), r: rnd(0.5, 1.6), w: rnd(TAU) }));
  /** 太空背景：flow 是星星往下流的距離（螢幕上的像素）。 */
  function space(flow = 0, top = '#0b1636', bottom = '#04070f') {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(1, bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    for (const s of STARS) {
      const y = (((s.y * ch + flow * s.d) % ch) + ch) % ch, tw = 0.55 + 0.45 * Math.sin(time * 2 + s.w);
      ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.5 * s.d * tw})`;
      const streak = Math.min(30, Math.abs(belt.boost && tab === 'belt' ? 22 * s.d : 0));
      if (streak > 1) { ctx.fillRect(s.x * cw - s.r / 2, y - streak, s.r, streak); } else { ctx.beginPath(); ctx.arc(s.x * cw, y, s.r, 0, TAU); ctx.fill(); }
    }
    world();
  }
  /** 一顆凹凸不平的石頭。 */
  function rock(x, y, r, rot, shape, col = '#8b7d6f') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = col; ctx.beginPath();
    shape.forEach((k, i) => { const a = (i / shape.length) * TAU; ctx.lineTo(Math.cos(a) * r * k, Math.sin(a) * r * k); });
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.arc(r * 0.25, r * 0.2, r * 0.26, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(-r * 0.35, -r * 0.1, r * 0.14, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.4, r * 0.3, 0, TAU); ctx.fill();
    ctx.restore();
  }
  const SHAPES = Array.from({ length: 6 }, () => Array.from({ length: 10 }, () => rnd(0.78, 1.12)));
  /** 好奇號：圓圓的太空船，窗戶裡是小可和小博。rot＝0 時船頭朝上。 */
  function ship(x, y, s = 1, flame = 0, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    if (flame > 0) {
      const f = 14 + flame * (14 + 6 * Math.sin(time * 40));
      const g = ctx.createLinearGradient(0, 16, 0, 16 + f); g.addColorStop(0, '#fff3b0'); g.addColorStop(0.4, '#ffa24f'); g.addColorStop(1, 'rgba(255,90,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-8, 16); ctx.quadraticCurveTo(0, 16 + f * 1.2, 8, 16); ctx.fill();
    }
    ctx.fillStyle = '#e24b3b'; ctx.beginPath(); ctx.moveTo(-10, 4); ctx.lineTo(-22, 20); ctx.lineTo(-9, 16); ctx.fill(); ctx.beginPath(); ctx.moveTo(10, 4); ctx.lineTo(22, 20); ctx.lineTo(9, 16); ctx.fill();
    const g = ctx.createLinearGradient(-14, 0, 14, 0); g.addColorStop(0, '#d9e3ee'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, '#b7c4d3');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -26); ctx.bezierCurveTo(16, -18, 15, 8, 11, 18); ctx.lineTo(-11, 18); ctx.bezierCurveTo(-15, 8, -16, -18, 0, -26); ctx.fill();
    ctx.fillStyle = '#e24b3b'; ctx.beginPath(); ctx.moveTo(0, -26); ctx.bezierCurveTo(8, -22, 11, -16, 12, -13); ctx.lineTo(-12, -13); ctx.bezierCurveTo(-11, -16, -8, -22, 0, -26); ctx.fill();
    ctx.fillStyle = '#2b6aa3'; ctx.strokeStyle = '#f4c26f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -1, 7.5, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd9b0'; ctx.beginPath(); ctx.arc(-2.8, 0.5, 2.4, 0, TAU); ctx.arc(2.8, 0.5, 2.4, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(-3, -4, 2, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function stepFx(dt) { for (const p of fx) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; } fx = fx.filter((p) => p.life > 0); }
  function drawFx() { for (const p of fx) { ctx.globalAlpha = clamp(p.life / p.max, 0, 1); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
  function sparks(x, y, n, col, speed = 160, dir = null) {
    if (reduce) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) { const a = dir === null ? rnd(TAU) : dir + rnd(-0.6, 0.6), v = rnd(0.3, 1) * speed, life = rnd(0.4, 1.1); fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, r: rnd(1.5, 3.5), col }); }
  }

  // ---------- 玩法一：閃不到的小行星帶 ----------
  const SHIP_Y = 150;
  function startDodge() {
    if (belt.stage !== 'dodge' || belt.started) return;
    ac(); belt.started = true; belt.t = 0; belt.hits = 0; belt.dodged = 0; tone('sawtooth', 120, 260, 0.6, 0.08); setRoar(0.18, 260);
    renderPanel();
  }
  function goReal() {
    if (belt.stage !== 'myth') return;
    ac(); belt.stage = 'real'; belt.zoom = 0; belt.km = 0; belt.nextAt = M.BELT_GAP_KM; belt.seen = null; belt.missed = 0; belt.note = '';
    tone('sine', 700, 160, 1.3, 0.12); renderPanel();
  }
  function setBoost(on) {
    if (belt.stage !== 'real' || belt.zoom < 1) { belt.boost = false; return; }
    if (on && !belt.boost) { ac(); tone('sawtooth', 90, 220, 0.4, 0.06); }
    belt.boost = on; setRoar(on ? 0.3 : 0.08, on ? 420 : 200, 0.4);
  }
  function snapAsteroid() {
    if (belt.stage !== 'real' || !belt.seen) return false;
    ac(); belt.photoKm = belt.km; belt.stage = 'beltDone'; belt.flash = 1; belt.boost = false; stopRoar();
    burst('highpass', 4000, 1500, 0.08, 0.3); ding(); earn('belt'); floatText(T('拍到了！', 'Got it!'), belt.seen.x, belt.seen.y);
    renderPanel(); return true;
  }
  function stepBelt(dt) {
    belt.noteT = Math.max(0, belt.noteT - dt); belt.flash = Math.max(0, belt.flash - dt * 1.5);
    if (belt.stage === 'dodge' || belt.stage === 'myth') {
      const fast = belt.started && belt.stage === 'dodge';
      if (belt.keyDir) belt.aimX = clamp(belt.aimX + belt.keyDir * 420 * dt, -270, 270);
      belt.shipX += clamp(belt.aimX - belt.shipX, -560 * dt, 560 * dt);
      belt.scroll += dt * (fast ? 260 : 40);
      if (belt.stage === 'dodge') {
        belt.spawn -= dt;
        if (belt.spawn <= 0) {
          belt.spawn = fast ? rnd(0.13, 0.26) : rnd(0.5, 0.9);
          belt.rocks.push({ x: rnd(-290, 290), y: -250, r: rnd(12, 32), rot: rnd(TAU), vr: rnd(-2, 2), v: fast ? rnd(210, 300) : rnd(35, 60), shape: SHAPES[Math.floor(rnd(SHAPES.length))], col: ['#8b7d6f', '#9a8a78', '#7a6e66', '#a3907c'][Math.floor(rnd(4))], hit: false });
        }
      }
      for (const r of belt.rocks) {
        r.y += r.v * dt * (belt.stage === 'myth' ? 0.6 : 1); r.rot += r.vr * dt;
        if (fast && !r.hit && M.touching(r.x, r.y, r.r * 0.85, belt.shipX, SHIP_Y, M.SHIP_R)) {
          r.hit = true; belt.hits++; sparks(r.x, r.y, 16, '#ffcf8a'); burst('lowpass', 900, 120, 0.35, 0.4); tone('square', 160, 70, 0.18, 0.12);
          if (!reduce) shake = 0.22; belt.note = 'bump'; belt.noteT = 1.4;
        } else if (fast && !r.hit && !r.passed && r.y > SHIP_Y + 30) { r.passed = true; belt.dodged++; }
      }
      belt.rocks = belt.rocks.filter((r) => r.y < 270 && !r.hit);
      if (fast) {
        belt.t += dt;
        if (belt.t >= M.DODGE_TIME) { belt.stage = 'myth'; stopRoar(); ding(); floatText(T('衝出來了！', 'Made it through!'), 0, -60); renderPanel(); }
      }
    } else if (belt.stage === 'real') {
      if (belt.zoom < 1) { belt.zoom = Math.min(1, belt.zoom + dt / (reduce ? 0.3 : 1.6)); if (belt.zoom >= 1) { belt.rocks = []; renderPanel(); } }
      else {
        belt.km += M.cruiseKmPerSec(belt.boost) * dt;
        belt.scroll += dt * (belt.boost ? 900 : 90);
        if (!belt.seen && belt.km >= belt.nextAt) { const side = Math.random() < 0.5 ? -1 : 1; belt.seen = { x: side * rnd(130, 230), y: -240, rot: 0, side }; pop(1200, 0.08); setTimeout(() => pop(1500, 0.07), 120); renderPanel(); }
        if (belt.seen) {
          belt.seen.y += dt * (belt.boost ? 190 : 120); belt.seen.rot += dt;
          if (belt.seen.y > 240) { belt.seen = null; belt.missed++; belt.nextAt = belt.km + M.BELT_GAP_KM; belt.note = 'missed'; belt.noteT = 3.5; tone('sine', 400, 200, 0.4, 0.12); renderPanel(); }
        }
      }
    }
    updateBelt();
  }
  function drawBelt() {
    if (belt.stage === 'dart' || belt.stage === 'dartDone') { drawDart(); return; }
    if (belt.stage === 'spot' || belt.stage === 'spotDone') { drawSpot(); return; }
    space(belt.scroll * cam.s);
    const z = belt.stage === 'real' ? belt.zoom : 0;
    for (const r of belt.rocks) {
      if (z > 0) { const k = 1 + z * z * 7, rr = r.r * (1 - z); if (rr > 0.4) rock(r.x * k, (r.y - 0) * k, rr, r.rot, r.shape, r.col); }
      else rock(r.x, r.y, r.r, r.rot, r.shape, r.col);
    }
    drawFx();
    if (belt.stage === 'dodge' || belt.stage === 'myth') {
      ship(belt.shipX, SHIP_Y, 1.25, belt.started && belt.stage === 'dodge' ? 1 : 0.3, (belt.aimX - belt.shipX) * 0.004);
      if (belt.stage === 'dodge' && belt.started) label(T(`電影裡的小行星帶：閃開石頭！ ${Math.max(0, Math.ceil(M.DODGE_TIME - belt.t))}`, `Movie asteroid belt: dodge! ${Math.max(0, Math.ceil(M.DODGE_TIME - belt.t))}`), cw < 360 ? (10 - cam.ox) / cam.s : 0, -196, { size: cw < 360 ? 12.5 : 15, color: '#ffe9a8', align: cw < 360 ? 'left' : 'center' }); // 很窄（iPhone SE）：靠左，讓開喇叭按鈕
      else if (belt.stage === 'myth') label(T('🎬 電影版的小行星帶', '🎬 The movie version'), 0, -196, { size: 15, color: '#ffe9a8' });
      if (!belt.started) { const t = (time * 0.8) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '40px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', belt.shipX + mix(-70, 70, (Math.sin(time * 1.6) + 1) / 2), SHIP_Y + 48); ctx.globalAlpha = 1; }
    } else {
      // 真實比例：空空的太空
      ship(0, SHIP_Y, 1.25, belt.boost ? 1.4 : 0.5);
      if (belt.seen && belt.stage === 'real') {
        const s = belt.seen, pulse = 14 + 6 * Math.sin(time * 6);
        ctx.strokeStyle = '#ffd75a'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(s.x, s.y, pulse + 8, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        rock(s.x, s.y, 3.2, s.rot, SHAPES[0], '#d8c8b4');
        label(T('小行星！快點它', 'Asteroid! Tap it'), s.x, s.y - 34, { size: 13.5, color: '#ffe9a8' });
      }
      if (belt.stage === 'beltDone') {
        // 拍到的照片
        ctx.save(); ctx.translate(0, -40); ctx.rotate(-0.05);
        ctx.fillStyle = '#f6efe2'; ctx.fillRect(-92, -84, 184, 190); ctx.fillStyle = '#0b1230'; ctx.fillRect(-80, -72, 160, 140);
        rock(0, -2, 44, time * 0.15, SHAPES[2], '#a3907c');
        ctx.fillStyle = '#1d2433'; ctx.font = `700 13px system-ui, 'PingFang TC', 'Noto Sans TC', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(T('真的小行星！（放大了很多）', 'A real asteroid! (zoomed in)'), 0, 88);
        ctx.restore();
      }
      if (belt.zoom >= 1 && belt.stage === 'real') {
        label(T(`飛了 ${fmt(Math.floor(belt.km / 10000))} 萬公里`, `${fmt(Math.floor(belt.km / 1000))} thousand km flown`), 0, -196, { size: 16, color: '#ffe9a8' });
        label(T('真實的距離：窗外幾乎什麼都沒有', 'Real distances: almost nothing out there'), 0, -172, { size: 12.5, color: '#cfe3f1' });
        if (!belt.boost && belt.km < 120000) { const t = (time * 0.8) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '38px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', 60, SHIP_Y - 4 + t * 10); ctx.globalAlpha = 1; label(T('按住加速', 'Hold to speed up'), 60, SHIP_Y - 44, { size: 12.5 }); }
      }
    }
    if (belt.flash > 0) { screen(); ctx.fillStyle = `rgba(255,255,255,${belt.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); world(); }
  }

  // DART：撞歪小衛星
  const DX = 0, DY = 34, SHOT_X = 330, SHOT_V = 400;
  const moonPos = () => [DX + Math.cos(dart.a) * dart.R, DY + Math.sin(dart.a) * dart.R];
  const dartOmega = () => (TAU / (6 * (dart.period / M.PERIOD_BEFORE))) * (dart.tries >= 2 && !dart.hit ? 0.55 : 1);
  const hitY = () => DY - 140;
  /** 現在發射會不會剛好撞到（給畫面上的提示用）。 */
  function goodWindow() { const tArr = SHOT_X / SHOT_V, pred = dart.a + dartOmega() * tArr; return Math.abs(wrap(pred + Math.PI / 2)) < 0.17; }
  function startDart() { Object.assign(dart, { a: -Math.PI / 2 + 2.6, R: 140, period: M.PERIOD_BEFORE, shown: M.PERIOD_BEFORE, shot: null, tries: 0, hit: false, t: 0, note: '', noteT: 0 }); belt.stage = 'dart'; fx = []; renderPanel(); }
  function fire() {
    if (belt.stage !== 'dart' || dart.shot || dart.hit) return;
    ac(); dart.shot = { x: SHOT_X, y: hitY() }; tone('sawtooth', 300, 900, 0.5, 0.07); burst('bandpass', 2000, 600, 0.5, 0.12);
    updateBelt(true);
  }
  function stepDart(dt) {
    dart.noteT = Math.max(0, dart.noteT - dt);
    dart.a += dartOmega() * dt;
    if (dart.shot) {
      dart.shot.x -= SHOT_V * dt;
      const [mx, my] = moonPos();
      if (M.touching(mx, my, 12, dart.shot.x, dart.shot.y, 14)) {
        dart.shot = null; dart.hit = true; dart.t = 0; dart.tries++;
        sparks(mx, my, 40, '#ffe3a1', 220); sparks(mx, my, 50, '#c9b8a4', 170, 0); boom(0.55); if (!reduce) shake = 0.4;
        floatText(T('撞到了！', 'Direct hit!'), mx, my - 30); renderPanel();
      } else if (dart.shot.x < -340) { dart.shot = null; dart.tries++; dart.note = 'miss'; dart.noteT = 3; tone('sine', 380, 190, 0.35, 0.12); renderPanel(); }
    }
    if (dart.hit && belt.stage === 'dart') {
      dart.t += dt;
      const k = clamp((dart.t - 0.6) / (reduce ? 0.2 : 2), 0, 1), e = k * k * (3 - 2 * k);
      dart.R = mix(140, R1, e); dart.period = mix(M.PERIOD_BEFORE, M.PERIOD_AFTER, e); dart.shown = dart.period;
      if (k >= 1) { belt.stage = 'dartDone'; earn('dart'); ding(); renderPanel(); }
    }
    updateBelt();
  }
  function drawDart() {
    space(0, '#0d1226', '#04060d');
    const [mx, my] = moonPos();
    // 撞之前的軌道（虛線）和現在的軌道
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 7]); ctx.beginPath(); ctx.arc(DX, DY, 140, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    if (dart.R < 139.5) { ctx.strokeStyle = 'rgba(127,224,255,.75)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(DX, DY, dart.R, 0, TAU); ctx.stroke(); }
    // 大的迪迪莫斯：像陀螺
    ctx.save(); ctx.translate(DX, DY);
    const g = ctx.createRadialGradient(-14, -14, 6, 0, 0, 48); g.addColorStop(0, '#b9a995'); g.addColorStop(1, '#5f5348');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-48, 0); ctx.quadraticCurveTo(-36, -40, 0, -44); ctx.quadraticCurveTo(36, -40, 48, 0); ctx.quadraticCurveTo(36, 40, 0, 44); ctx.quadraticCurveTo(-36, 40, -48, 0); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.2)'; for (const [x, y, r] of [[-12, 10, 8], [16, -8, 6], [6, 22, 5], [-22, -16, 5]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    ctx.restore();
    label(T('迪迪莫斯（大約 780 公尺）', 'Didymos (about 780 m)'), DX, DY + 64, { size: 12.5, color: '#e6dccf' });
    // 小衛星迪莫弗斯
    if (!dart.hit || dart.t > 0.25) { rock(mx, my, 12, dart.a * 2, SHAPES[3], '#b8a48d'); label(T('迪莫弗斯', 'Dimorphos'), mx, my - 24, { size: 12, color: '#ffe9a8' }); }
    // 瞄準點和發射提示
    const good = goodWindow() && !dart.shot && !dart.hit;
    if (!dart.hit) {
      ctx.strokeStyle = good ? '#7dffb0' : 'rgba(255,255,255,.45)'; ctx.lineWidth = good ? 3 : 1.8;
      ctx.beginPath(); ctx.arc(DX, hitY(), 20, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(DX - 28, hitY()); ctx.lineTo(DX - 12, hitY()); ctx.moveTo(DX + 12, hitY()); ctx.lineTo(DX + 28, hitY()); ctx.stroke();
      ctx.setLineDash([3, 8]); ctx.strokeStyle = 'rgba(255,215,90,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(DX + 30, hitY()); ctx.lineTo(300, hitY()); ctx.stroke(); ctx.setLineDash([]);
    }
    // DART 太空船：方盒子＋兩片長長的太陽能板
    const drawDartCraft = (x, y) => { ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#6b86c7'; ctx.fillRect(-4, -30, 8, 22); ctx.fillRect(-4, 8, 8, 22); ctx.fillStyle = '#e7e9ee'; ctx.fillRect(-8, -8, 16, 16); ctx.fillStyle = '#f4c26f'; ctx.fillRect(-11, -3, 4, 6); ctx.restore(); };
    if (dart.shot) { drawDartCraft(dart.shot.x, dart.shot.y); ctx.strokeStyle = 'rgba(255,210,140,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(dart.shot.x + 12, dart.shot.y); ctx.lineTo(dart.shot.x + 60, dart.shot.y); ctx.stroke(); }
    else if (!dart.hit) drawDartCraft(282 + Math.sin(time * 2) * 2, hitY());
    drawFx();
    const [h, m] = M.hm(dart.shown);
    label(T(`迪莫弗斯繞一圈：${h} 小時 ${m} 分`, `Dimorphos goes round in: ${h} h ${m} min`), 0, -198, { size: 16, color: dart.hit ? '#7dffb0' : '#ffe9a8' });
    if (belt.stage === 'dartDone') label(T(`快了 ${M.PERIOD_CUT} 分鐘！`, `${M.PERIOD_CUT} minutes faster!`), 0, -174, { size: 14.5, color: '#7dffb0' });
    else if (dart.tries >= 2 && !dart.hit) label(T('慢動作幫忙中', 'Slow motion on'), 0, -174, { size: 12.5, color: '#cfe3f1' });
    if (good) label(T('就是現在！', 'Now!'), 236, hitY() - 34, { size: 15, color: '#7dffb0' });
  }

  // 大紅斑
  const JX = 200, JY = -30, JR = 520, GX = 90, GY = 110;
  const GRS_W = (M.GRS_KM / M.JUPITER_KM) * JR * 2, EARTH_R = (M.EARTH_KM / M.JUPITER_KM) * JR;
  function startSpot() { Object.assign(spot, { ex: -170, ey: -110, drag: null, anim: null, placed: false, side: false, cut: 0, note: '', noteT: 0 }); belt.stage = 'spot'; fx = []; renderPanel(); }
  function placeEarth(auto) {
    if (belt.stage !== 'spot' || spot.placed) return;
    ac(); spot.placed = true; spot.drag = null; if (auto) { spot.anim = { x: spot.ex, y: spot.ey, t: 0 }; } else { spot.ex = GX; spot.ey = GY; }
    ding(); floatText(T('比地球還寬！', 'Wider than Earth!'), GX, GY - 70); renderPanel();
  }
  function dropEarth() {
    if (spot.placed) return;
    if (Math.hypot(spot.ex - GX, spot.ey - GY) < 38) placeEarth(false);
    else { spot.note = 'notthere'; spot.noteT = 3; tone('sine', 330, 220, 0.25, 0.1); renderPanel(); }
  }
  function cutSide() { if (belt.stage !== 'spot' || !spot.placed || spot.side) return; ac(); spot.side = true; burst('highpass', 3000, 800, 0.3, 0.2); tone('sine', 500, 900, 0.3, 0.08); renderPanel(); }
  function stepSpot(dt) {
    spot.noteT = Math.max(0, spot.noteT - dt);
    if (spot.anim) { spot.anim.t = Math.min(1, spot.anim.t + dt / (reduce ? 0.1 : 0.8)); const e = 1 - (1 - spot.anim.t) ** 3; spot.ex = mix(spot.anim.x, GX, e); spot.ey = mix(spot.anim.y, GY, e); if (spot.anim.t >= 1) spot.anim = null; }
    if (spot.side && spot.cut < 1) { spot.cut = Math.min(1, spot.cut + dt / (reduce ? 0.1 : 1.1)); if (spot.cut >= 1 && belt.stage === 'spot') { belt.stage = 'spotDone'; earn('spot'); ding(); renderPanel(); } }
    updateBelt();
  }
  function earth(x, y, r) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#2c7bd6'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
    ctx.fillStyle = '#4caf62'; for (const [px, py, a, b, rot] of [[-0.35, -0.25, 0.32, 0.22, 0.5], [0.3, 0.15, 0.28, 0.36, -0.3], [-0.1, 0.5, 0.2, 0.12, 0]]) { ctx.beginPath(); ctx.ellipse(px * r, py * r, a * r, b * r, rot, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.75)'; for (const [px, py, a] of [[0.1, -0.55, 0.3], [-0.5, 0.3, 0.22], [0.5, -0.1, 0.18]]) { ctx.beginPath(); ctx.ellipse(px * r, py * r, a * r, a * r * 0.3, 0.2, 0, TAU); ctx.fill(); }
    const sh = ctx.createRadialGradient(-r * 0.4, -r * 0.4, r * 0.2, 0, 0, r * 1.05); sh.addColorStop(0, 'rgba(255,255,255,.18)'); sh.addColorStop(1, 'rgba(0,0,30,.45)'); ctx.fillStyle = sh; ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore(); ctx.restore();
  }
  function drawSpot() {
    space(0);
    // 木星
    ctx.save(); ctx.beginPath(); ctx.arc(JX, JY, JR, 0, TAU); ctx.clip();
    const bands = ['#efe3cf', '#d9b58e', '#f3e7d3', '#c9925f', '#ead8bb', '#b97a4c', '#f1e2c9', '#d4a676', '#eddcc0', '#c48a5a', '#f0e1c6', '#d8b088'];
    const bh = (JR * 2) / bands.length;
    bands.forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); const y0 = JY - JR + i * bh; ctx.moveTo(JX - JR, y0); for (let x = JX - JR; x <= JX + JR; x += 24) ctx.lineTo(x, y0 + 4 * Math.sin(x * 0.03 + time * 0.4 + i)); ctx.lineTo(JX + JR, y0 + bh + 6); ctx.lineTo(JX - JR, y0 + bh + 6); ctx.fill(); });
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { const y = JY - 240 + i * 120; ctx.beginPath(); for (let x = -320; x <= 400; x += 16) ctx.lineTo(x, y + 6 * Math.sin(x * 0.05 + time * 0.8 + i * 2)); ctx.stroke(); }
    // 大紅斑：逆時針轉的大風暴
    ctx.save(); ctx.translate(GX, GY);
    ctx.fillStyle = '#f2e2c6'; ctx.beginPath(); ctx.ellipse(0, 0, GRS_W / 2 + 12, GRS_W * 0.37 + 10, 0, 0, TAU); ctx.fill();
    const rg = ctx.createRadialGradient(0, 0, 6, 0, 0, GRS_W / 2); rg.addColorStop(0, '#d9673f'); rg.addColorStop(0.7, '#c4472d'); rg.addColorStop(1, '#a8402c');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(0, 0, GRS_W / 2, GRS_W * 0.37, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,180,.5)'; ctx.lineWidth = 2.2;
    for (let i = 0; i < 4; i++) { const k = 0.3 + i * 0.17, a0 = -time * (1.6 - i * 0.25) + i * 1.7; ctx.beginPath(); ctx.ellipse(0, 0, (GRS_W / 2) * k, GRS_W * 0.39 * k, 0, a0, a0 + 2.2); ctx.stroke(); }
    ctx.restore();
    const sh = ctx.createRadialGradient(JX - 200, JY - 200, 100, JX, JY, JR); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.8, 'rgba(0,0,20,.1)'); sh.addColorStop(1, 'rgba(0,0,20,.55)'); ctx.fillStyle = sh; ctx.fillRect(JX - JR, JY - JR, JR * 2, JR * 2);
    ctx.restore();
    label(T('木星', 'Jupiter'), -232, -186, { size: 15, color: '#ffe9a8' });
    if (!spot.placed) label(T('大紅斑', 'Great Red Spot'), GX, GY + GRS_W * 0.39 + 22, { size: 14, color: '#fff3d6' });
    // 地球（一樣的比例）
    if (spot.placed) { ctx.globalAlpha = 0.9; }
    earth(spot.ex, spot.ey, EARTH_R);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(spot.ex, spot.ey, EARTH_R + 3, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    if (!spot.placed) {
      label(T('地球（一樣的比例）', 'Earth (same scale)'), spot.ex, spot.ey - EARTH_R - 16, { size: 13, color: '#cfe8ff' });
      if (!spot.drag) { const t = (time * 0.6) % 1, x = mix(spot.ex, GX, t), y = mix(spot.ey, GY, t); ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '38px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', x + 10, y + 20); ctx.globalAlpha = 1; }
    } else {
      // 量一量
      const y1 = GY - GRS_W * 0.39 - 26, y2 = GY + EARTH_R + 12;
      ctx.strokeStyle = '#ffd75a'; ctx.lineWidth = 2;
      const ruler = (x0, x1, y) => { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.moveTo(x0, y - 6); ctx.lineTo(x0, y + 6); ctx.moveTo(x1, y - 6); ctx.lineTo(x1, y + 6); ctx.stroke(); };
      ruler(GX - GRS_W / 2, GX + GRS_W / 2, y1); label(T(`大紅斑 大約 ${fmt(M.GRS_KM)} 公里寬`, `Great Red Spot: about ${fmt(M.GRS_KM)} km wide`), GX, y1 - 14, { size: 13, color: '#ffe9a8' });
      ctx.strokeStyle = '#9fd8ff'; ruler(GX - EARTH_R, GX + EARTH_R, y2); label(T(`地球 大約 ${fmt(12700)} 公里`, `Earth: about ${fmt(12700)} km`), GX, y2 + 14, { size: 13, color: '#cfe8ff' });
    }
    // 從側面切開看：比鬆餅還扁
    if (spot.side) {
      const k = spot.cut, e = 1 - (1 - k) ** 3, W = 500 * e, D = (M.GRS_DEPTH_KM[1] / M.GRS_KM) * 500;
      ctx.fillStyle = 'rgba(6,12,28,.88)'; ctx.strokeStyle = '#ffffff33'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(-285, -214, 570, 132, 18); ctx.fill(); ctx.stroke();
      label(T('🔪 從側面切開看大紅斑', '🔪 The Great Red Spot, cut open from the side'), 0, -194, { size: 14.5, color: '#ffe9a8' });
      ctx.fillStyle = '#e4cfa8'; ctx.fillRect(-250, -150, 500, 3);
      const sg = ctx.createLinearGradient(0, -150, 0, -150 + D); sg.addColorStop(0, '#e06a42'); sg.addColorStop(1, '#9c3a26');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.roundRect(-W / 2, -150, W, D, 4); ctx.fill();
      if (k > 0.6) {
        label(T(`寬：大約 ${fmt(M.GRS_KM)} 公里`, `Wide: about ${fmt(M.GRS_KM)} km`), 0, -164, { size: 12.5, color: '#fff3d6' });
        label(T(`深：大約 ${M.GRS_DEPTH_KM[0]}–${M.GRS_DEPTH_KM[1]} 公里`, `Deep: about ${M.GRS_DEPTH_KM[0]}–${M.GRS_DEPTH_KM[1]} km`), -150, -112, { size: 12.5, color: '#ffc8b0' });
        label(T('🥞 比一片鬆餅還要扁！', '🥞 Flatter than a pancake!'), 130, -106, { size: 14, color: '#ffe9a8' });
      }
    }
  }

  // ---------- 玩法二：排隊跑步的土星環 ----------
  const U = 650;               // 畫面上 1 單位＝650 公里
  const rw = (km) => km / U;
  const SAT_R = rw(M.SATURN_KM);
  const DOTS = [];
  for (let i = 0; i < 420; i++) {
    let k; do { k = rnd(M.RING_IN_KM, M.RING_OUT_KM); } while (k > 117580 && k < 122170);
    DOTS.push({ k, a: rnd(TAU), s: rnd(0.8, 2.2), w: M.screenOmega(M.orbitSpeed(k), k), c: k < 92000 ? 0.45 : k < 117580 ? 0.9 : 0.7 });
  }
  const laneA = (id) => (race.done[id] !== undefined ? -Math.PI / 2 + TAU : -Math.PI / 2 + M.screenOmega(speedOf(id), M.lane(id).r) * race.t);
  const atLane = (id, a, extra = 0) => { const r = rw(M.lane(id).r) + extra; return [Math.cos(a) * r, Math.sin(a) * r]; };
  function iceChunk(x, y, r, col, rot = 0, sticker = false) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = '#eef6ff'; ctx.beginPath(); SHAPES[1].forEach((k, i) => { const a = (i / 10) * TAU; ctx.lineTo(Math.cos(a) * r * k, Math.sin(a) * r * k); }); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.stroke();
    ctx.fillStyle = 'rgba(160,200,240,.6)'; ctx.beginPath(); ctx.arc(r * 0.2, r * 0.25, r * 0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.3, r * 0.22, 0, TAU); ctx.fill();
    if (sticker) { ctx.fillStyle = '#ffd75a'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.25 : r * 0.6; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.fill(); }
    ctx.restore();
  }
  function saturnTop() {
    space(0, '#0a1230', '#03050c');
    // 環
    const band = (r0, r1, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, rw(r1), 0, TAU); ctx.arc(0, 0, rw(r0), 0, TAU, true); ctx.fill(); };
    band(M.RING_IN_KM, 92000, 'rgba(190,170,140,.28)'); band(92000, 117580, 'rgba(236,214,172,.55)'); band(122170, M.RING_OUT_KM, 'rgba(222,200,160,.42)');
    ctx.strokeStyle = 'rgba(255,240,210,.12)'; ctx.lineWidth = 1; for (let k = 76000; k < 136000; k += 2300) { ctx.beginPath(); ctx.arc(0, 0, rw(k), 0, TAU); ctx.stroke(); }
    for (const d of DOTS) { const a = d.a + d.w * time; ctx.fillStyle = `rgba(250,244,230,${d.c})`; ctx.fillRect(Math.cos(a) * rw(d.k) - d.s / 2, Math.sin(a) * rw(d.k) - d.s / 2, d.s, d.s); }
    // 土星（從北極往下看）
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, SAT_R);
    g.addColorStop(0, '#8fa7c4'); g.addColorStop(0.28, '#c9b48c'); g.addColorStop(0.5, '#e6d2a4'); g.addColorStop(0.7, '#d8bb85'); g.addColorStop(0.86, '#ecdcb6'); g.addColorStop(1, '#b8996a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, SAT_R, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(120,150,190,.85)'; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let i = 0; i <= 6; i++) { const a = time * 0.05 + (i * TAU) / 6; ctx.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); } ctx.stroke();
    ctx.fillStyle = 'rgba(70,100,150,.7)'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fill();
  }
  function lanes(hl) {
    for (const l of M.LANES) {
      ctx.strokeStyle = hl === l.id ? `${LANE[l.id].col}` : 'rgba(255,255,255,.28)'; ctx.lineWidth = hl === l.id ? 2.5 : 1.4; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.arc(0, 0, rw(l.r), 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // 冰塊賽跑
  function pickRacer(id) {
    if (ringStage !== 'race' || race.stage !== 'pick') return;
    ac(); race.pick = id; race.stage = 'count'; race.count = 3; race.t = 0; race.done = {}; race.order = [];
    pop(600, 0.1); renderPanel();
  }
  function againRace() { Object.assign(race, { stage: 'pick', pick: null, t: 0, count: 0, done: {}, order: [] }); renderPanel(); }
  function stepRace(dt) {
    if (race.stage === 'count') {
      const before = Math.ceil(race.count); race.count -= dt * (reduce ? 3 : 1.4);
      if (Math.ceil(race.count) !== before && race.count > 0) pop(660, 0.12);
      if (race.count <= 0) { race.stage = 'run'; tone('square', 880, 880, 0.3, 0.1); renderPanel(); }
    } else if (race.stage === 'run') {
      race.t += dt;
      for (const l of M.LANES) {
        if (race.done[l.id] !== undefined) continue;
        if (M.screenOmega(speedOf(l.id), l.r) * race.t >= TAU) {
          race.done[l.id] = race.t; race.order.push(l.id); pop(700 + 200 * (3 - race.order.length), 0.12);
          floatText(T(`${['第一名', '第二名', '第三名'][race.order.length - 1]}！`, ['1st!', '2nd!', '3rd!'][race.order.length - 1]), ...atLane(l.id, -Math.PI / 2, -10));
        }
      }
      if (race.order.length === M.LANES.length) {
        race.stage = 'end'; race.tries++;
        if (race.pick === race.order[0]) { earn('race'); ding(); } else tone('sine', 330, 200, 0.4, 0.12);
        renderPanel();
      }
    }
  }
  function drawRace() {
    saturnTop(); lanes(race.pick);
    // 起跑線
    ctx.save(); for (let k = rw(M.RING_IN_KM) - 6, i = 0; k < rw(M.RING_OUT_KM) + 6; k += 6, i++) { ctx.fillStyle = i % 2 ? '#ffffff' : '#1d2433'; ctx.fillRect(-3, -k - 6, 6, 6); ctx.fillStyle = i % 2 ? '#1d2433' : '#ffffff'; ctx.fillRect(3, -k - 6, 6, 6); } ctx.restore();
    for (const l of M.LANES) {
      const a = laneA(l.id), [x, y] = atLane(l.id, a), col = LANE[l.id].col;
      // 尾巴：跑過的路
      if (race.stage === 'run' || race.stage === 'end') { ctx.strokeStyle = col; ctx.globalAlpha = 0.5; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, rw(l.r), -Math.PI / 2, a); ctx.stroke(); ctx.globalAlpha = 1; }
      iceChunk(x, y, 11, col, a * 3, race.pick === l.id);
      if (race.stage === 'run' && race.done[l.id] === undefined) label(`${fmt(speedOf(l.id), 1)} km/s`, x + Math.cos(a) * 26, y + Math.sin(a) * 26, { size: 12, color: col });
      if (race.stage === 'pick') label(L(LANE[l.id].name), x + 26, y - 4, { size: 13, color: col, align: 'left' });
      const place = race.order.indexOf(l.id);
      if (place >= 0) label(T(`第 ${place + 1} 名・${fmt(M.orbitHours(l.r), 1)} 小時`, `#${place + 1} · ${fmt(M.orbitHours(l.r), 1)} h`), x + 20, y - 4, { size: 12.5, color: col, align: 'left' });
    }
    if (race.stage === 'count') label(String(Math.max(1, Math.ceil(race.count))), 0, 0, { size: 46, color: '#ffe9a8' });
    if (race.stage === 'run') { label(T('土星上過了', 'Saturn time'), 0, -14, { size: 12.5, color: '#fff3d6' }); label(T(`${fmt(race.t / M.HOUR_SEC, 1)} 小時`, `${fmt(race.t / M.HOUR_SEC, 1)} hours`), 0, 10, { size: 17, color: '#ffe9a8' }); }
    if (race.stage === 'pick') { label(T('誰會先跑完一圈？', 'Who laps first?'), 0, -12, { size: 14, color: '#ffe9a8' }); label(T('點一顆冰塊猜猜看', 'Tap an ice chunk'), 0, 12, { size: 12.5, color: '#fff3d6' }); }
  }
  // 並排拍照
  const curLane = () => PHOTO_ORDER[Math.min(photo.k, 2)];
  function loadPhoto() { photo.iceA = -Math.PI / 2 + 0.9; photo.shipA = -Math.PI / 2; photo.hold = 0; }
  function startPhoto() { ringStage = 'photo'; Object.assign(photo, { k: 0, shipV: 15, album: [], done: false, flash: 0 }); loadPhoto(); renderPanel(); }
  function throttle(d) { if (ringStage !== 'photo' || photo.done) return; ac(); photo.shipV = M.clampSpeed(photo.shipV + d * M.SPEED_STEP); tone('triangle', 300 + photo.shipV * 20, 300 + photo.shipV * 20, 0.06, 0.06); updateRing(true); }
  function stepPhoto(dt) {
    photo.flash = Math.max(0, photo.flash - dt * 2);
    if (photo.done) return;
    const id = curLane(), r = M.lane(id).r, iceV = speedOf(id);
    photo.iceA += M.screenOmega(iceV, r) * dt;
    photo.shipA += M.screenOmega(photo.shipV, r) * dt;
    const gap = wrap(photo.iceA - photo.shipA);
    if (M.canSnap(photo.shipV, iceV, gap)) {
      photo.hold += dt;
      if (photo.hold >= M.HOLD) {
        photo.album.push({ id, v: iceV }); photo.flash = 1; photo.hold = 0;
        burst('highpass', 5000, 2000, 0.06, 0.35); tone('square', 1800, 1200, 0.05, 0.05, 0.05); ding();
        floatText(T('喀嚓！', 'Click!'), ...atLane(id, photo.iceA, 20));
        photo.k++;
        if (photo.k >= PHOTO_ORDER.length) { photo.done = true; earn('photo'); } else loadPhoto();
        renderPanel();
      }
    } else photo.hold = Math.max(0, photo.hold - dt * 2);
  }
  function drawPhoto() {
    saturnTop();
    const id = curLane(), col = LANE[id].col;
    lanes(photo.done ? null : id);
    if (!photo.done) {
      const [ix, iy] = atLane(id, photo.iceA), gap = wrap(photo.iceA - photo.shipA), iceV = speedOf(id);
      iceChunk(ix, iy, 9, col, photo.iceA * 2, true);
      const [px, py] = atLane(id, photo.shipA, 16);
      ship(px, py, 0.62, 0.6 + (photo.shipV - 10) / 20, photo.shipA + Math.PI);
      // 取景框
      if (Math.abs(gap) < 0.5) {
        const ok = M.canSnap(photo.shipV, iceV, gap), s = 22;
        ctx.strokeStyle = ok ? '#7dffb0' : 'rgba(255,255,255,.75)'; ctx.lineWidth = 2.5;
        for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.moveTo(ix + dx * s, iy + dy * (s - 8)); ctx.lineTo(ix + dx * s, iy + dy * s); ctx.lineTo(ix + dx * (s - 8), iy + dy * s); ctx.stroke(); }
        if (ok) { ctx.fillStyle = '#7dffb0'; ctx.fillRect(ix - s, iy + s + 6, 2 * s * clamp(photo.hold / M.HOLD, 0, 1), 4); }
      }
      const dv = photo.shipV - iceV;
      const tip = Math.abs(dv) <= M.MATCH_DV ? (Math.abs(gap) <= M.MATCH_GAP ? T('穩住……', 'Hold steady…') : gap > 0 ? T('速度一樣，可是追不上', 'Same speed, but not catching up') : T('速度一樣，可是在前面', 'Same speed, but ahead')) : dv > 0 ? T('比冰塊快', 'Faster than the ice') : T('比冰塊慢', 'Slower than the ice');
      label(tip, 0, 0, { size: 14, color: Math.abs(dv) <= M.MATCH_DV ? '#7dffb0' : '#ffe9a8' });
      label(T(`目標：${L(LANE[id].where)}的冰塊`, `Target: ice in the ${L(LANE[id].where)}`), 0, -222, { size: 13.5, color: col });
    } else {
      // 三張照片排一排
      photo.album.forEach((p, i) => {
        const x = (i - 1) * 118, y = 0;
        ctx.save(); ctx.translate(x, y); ctx.rotate((i - 1) * 0.06);
        ctx.fillStyle = '#f6efe2'; ctx.fillRect(-52, -58, 104, 122); ctx.fillStyle = '#0b1230'; ctx.fillRect(-44, -50, 88, 86);
        ctx.restore();
        iceChunk(x, y - 7, 22, LANE[p.id].col, i, true);
        label(`${fmt(p.v, 1)} km/s`, x, y + 48, { size: 13, color: '#1d2433', outline: 'rgba(246,239,226,.9)' });
      });
      label(T('越外圈，跑得越慢！', 'The farther out, the slower!'), 0, -110, { size: 18, color: '#ffe9a8' });
    }
    if (photo.flash > 0) { screen(); ctx.fillStyle = `rgba(255,255,255,${photo.flash * 0.7})`; ctx.fillRect(0, 0, cw, ch); world(); }
  }
  // 環在下雨（從旁邊看）
  const RX = 216, RY = 30;    // 從旁邊斜斜看過去的環
  function startRain() { ringStage = 'rain'; Object.assign(rain, { caught: 0, fell: 0, grains: [], spawn: 0.4, done: false, note: '', noteT: 0 }); renderPanel(); }
  function spawnGrain() {
    const side = Math.random() < 0.5 ? -1 : 1, h = Math.random() < 0.5 ? -1 : 1;
    const x0 = side * rnd(118, 140), y0 = rnd(-3, 3) + (h > 0 ? 2 : -2);
    const ex = side * rnd(40, 66), ey = h * Math.sqrt(SAT_R * SAT_R - ex * ex);
    rain.grains.push({ p0: [x0, y0], c: [side * rnd(118, 138), h * rnd(80, 110)], p1: [ex, ey], t: 0, d: rnd(2.6, 3.4) });
  }
  const grainAt = (g) => { const t = g.t, u = 1 - t; return [u * u * g.p0[0] + 2 * u * t * g.c[0] + t * t * g.p1[0], u * u * g.p0[1] + 2 * u * t * g.c[1] + t * t * g.p1[1]]; };
  function catchGrain(x, y) {
    if (ringStage !== 'rain' || rain.done) return false;
    let best = null, bd = 30;
    for (const g of rain.grains) { const [gx, gy] = grainAt(g), d = Math.hypot(gx - x, gy - y); if (d < bd) { bd = d; best = g; } }
    if (!best) { rain.note = 'whiff'; rain.noteT = 1.6; tone('sine', 260, 200, 0.12, 0.06); renderPanel(); return false; }
    const [gx, gy] = grainAt(best); rain.grains = rain.grains.filter((g) => g !== best); rain.caught++;
    sparks(gx, gy, 10, '#bfe8ff', 90); pop(900 + rain.caught * 80, 0.12); rain.note = ''; rain.noteT = 0;
    if (rain.caught >= 5) { rain.done = true; earn('rain'); ding(); floatText(T('接到 5 顆了！', 'Caught 5!'), 0, -120); }
    renderPanel(); return true;
  }
  /** 給測試用：接住最靠近的一顆。 */
  function catchNearest() { const g = rain.grains[0]; if (!g) return false; const [x, y] = grainAt(g); return catchGrain(x, y); }
  function stepRain(dt) {
    rain.noteT = Math.max(0, rain.noteT - dt);
    rain.spawn -= dt; if (rain.spawn <= 0 && rain.grains.length < 6) { rain.spawn = rnd(0.5, 1.1); spawnGrain(); }
    for (const g of rain.grains) { g.t += dt / (g.d * (reduce ? 1.4 : 1)); if (g.t >= 1) { g.gone = true; rain.fell++; const [x, y] = grainAt({ ...g, t: 1 }); sparks(x, y, 4, '#ffe3a1', 30); } }
    rain.grains = rain.grains.filter((g) => !g.gone);
    updateRing();
  }
  function ringsHalf(front) {
    // 環的前半（front）或後半，從旁邊斜斜看
    const a0 = front ? 0 : Math.PI, a1 = front ? Math.PI : TAU;
    for (const [r0, r1, col] of [[M.RING_IN_KM, 92000, 'rgba(190,170,140,.45)'], [92000, 117580, 'rgba(236,214,172,.85)'], [122170, M.RING_OUT_KM, 'rgba(222,200,160,.7)']]) {
      const k0 = r0 / M.RING_OUT_KM, k1 = r1 / M.RING_OUT_KM;
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, RX * k1, RY * k1, 0, a0, a1); ctx.ellipse(0, 0, RX * k0, RY * k0, 0, a1, a0, true); ctx.closePath(); ctx.fill();
    }
  }
  function drawRain() {
    space(0, '#0a1230', '#03050c');
    ringsHalf(false);
    // 土星（旁邊看）
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, SAT_R, 0, TAU); ctx.clip();
    const cols = ['#d9c08f', '#e9d6aa', '#cfae78', '#efe0bd', '#d6b885', '#e4cc9c', '#c9a46f', '#ecdbb5'];
    cols.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(-SAT_R, -SAT_R + i * (SAT_R * 2) / cols.length, SAT_R * 2, (SAT_R * 2) / cols.length + 1); });
    const sh = ctx.createRadialGradient(-30, -30, 10, 0, 0, SAT_R); sh.addColorStop(0, 'rgba(255,255,255,.12)'); sh.addColorStop(1, 'rgba(0,0,20,.5)'); ctx.fillStyle = sh; ctx.fillRect(-SAT_R, -SAT_R, SAT_R * 2, SAT_R * 2);
    ctx.restore();
    // 環雨：沿著磁力線彎彎地掉進土星
    ctx.strokeStyle = 'rgba(140,200,255,.13)'; ctx.lineWidth = 1.2;
    for (const side of [-1, 1]) for (const h of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side * 128, 0); ctx.quadraticCurveTo(side * 128, h * 96, side * 54, h * Math.sqrt(SAT_R * SAT_R - 54 * 54)); ctx.stroke(); }
    for (const g of rain.grains) { const [x, y] = grainAt(g); ctx.fillStyle = '#d8f1ff'; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(160,220,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 9 + 2 * Math.sin(time * 8 + g.d * 9), 0, TAU); ctx.stroke(); }
    ringsHalf(true);
    drawFx();
    // 放大鏡：環有多厚
    const mx = 150, my = -158, mr = 54;
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(176, 8); ctx.lineTo(mx + 30, my + mr + 40); ctx.stroke(); ctx.setLineDash([]);
    ctx.save(); ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.clip();
    ctx.fillStyle = '#0b1230'; ctx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
    for (let i = 0; i < 26; i++) { const x = mx - mr + ((i * 37 + time * 14) % (mr * 2)), y = my + 6 + ((i * 13) % 17) - 8, r = 1.5 + (i % 4); ctx.fillStyle = '#eef6ff'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    // 三層樓高的小房子
    ctx.fillStyle = '#f4c26f'; ctx.fillRect(mx - 40, my - 10, 12, 22); ctx.fillStyle = '#e24b3b'; ctx.beginPath(); ctx.moveTo(mx - 43, my - 10); ctx.lineTo(mx - 34, my - 18); ctx.lineTo(mx - 25, my - 10); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mx, my, mr, 0, TAU); ctx.stroke();
    label(T('環只有大約 10 公尺厚', 'Rings: only about 10 m thick'), mx, my + mr + 14, { size: 12.5, color: '#ffe9a8' });
    label(T('（大約三層樓高）', '(about three storeys)'), mx, my + mr + 31, { size: 12, color: '#cfe3f1' });
    label(T(`接住 ${rain.caught} / 5`, `Caught ${rain.caught} / 5`), -200, -202, { size: 16, color: '#bfe8ff', align: 'left' });
    if (!rain.done && rain.caught === 0 && rain.grains[0]) { const [x, y] = grainAt(rain.grains[0]); const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '34px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', x + 8, y + 22); ctx.globalAlpha = 1; }
    label(T('🌧️ 環在下雨', '🌧️ Ring rain'), -200, -176, { size: 13, color: '#ffe9a8', align: 'left' });
  }
  function stepRing(dt) {
    if (ringStage === 'race') stepRace(dt); else if (ringStage === 'photo') stepPhoto(dt); else stepRain(dt);
    updateRing();
  }
  function drawRing() { if (ringStage === 'race') drawRace(); else if (ringStage === 'photo') drawPhoto(); else drawRain(); drawFx(); }

  // ---------- 版面 ----------
  function beltTalk() {
    const s = belt.stage;
    if (s === 'dodge') {
      if (!belt.started) return T('小博抓緊方向盤：「前面就是<b>小行星帶</b>，準備左閃右躲！」用手指<b>左右拖動好奇號</b>（或按 ← →），閃開石頭。', 'Xiao Bo grips the wheel: “The <b>asteroid belt</b> is ahead, get ready to dodge!” <b>Drag the Curiosity left and right</b> (or press ← →) to miss the rocks.');
      if (belt.noteT > 0 && belt.note === 'bump') return T('<b>砰！</b>撞到了！在電影裡，小行星帶就是這麼擠……繼續閃！', '<b>Bang!</b> A hit! In the movies, the asteroid belt is this crowded… keep dodging!');
      return T('左閃、右躲！石頭好多啊！', 'Dodge left, dodge right! So many rocks!');
    }
    if (s === 'myth') return T(`衝出來了，撞到 <b>${belt.hits} 次</b>。可是等一下……<b>真的小行星帶是這樣嗎？</b>我們把距離換成<b>真實的比例</b>看看。`, `Through, with <b>${belt.hits} hits</b>. But wait… <b>is the real asteroid belt like this?</b> Let's switch to <b>real distances</b>.`);
    if (s === 'real') {
      if (belt.zoom < 1) return T('把石頭之間的距離換成真的……咦？石頭都跑到好遠好遠的地方去了！', 'Making the gaps between rocks real… huh? The rocks are flying far, far away!');
      if (belt.seen) return T('<b>看到一顆了！</b>快<b>點它</b>拍下來，不然就飛過去了！', '<b>There is one!</b> <b>Tap it</b> to take a photo before it slips past!');
      if (belt.noteT > 0 && belt.note === 'missed') return T('哎呀，<b>錯過了</b>！下一顆又要再飛大約 100 萬公里……<b>按住加速</b>吧！', 'Oops, <b>missed it</b>! The next one is about another million kilometres away… <b>hold to speed up</b>!');
      return T('窗外空空的！小行星之間平均相隔大約 <b>100 萬公里</b>，比地球到月亮還遠。<b>按住畫面加速</b>，找找看第一顆。', 'Nothing out the window! Asteroids are about <b>a million kilometres</b> apart on average, farther than Earth to the Moon. <b>Hold the picture to speed up</b> and look for the first one.');
    }
    if (s === 'beltDone') return T(`一共飛了大約 <b>${fmt(Math.round(belt.photoKm / 10000))} 萬公里</b>，是地球到月亮的 <b>${fmt(M.moonTrips(belt.photoKm), 1)} 倍</b>，一路上只遇到 <b>${belt.missed + 1} 顆</b>小行星。所以人類不是在閃石頭，而是<b>想撞還不容易撞到</b>！`, `You flew about <b>${fmt(Math.round(belt.photoKm / 1000))} thousand km</b>, <b>${fmt(M.moonTrips(belt.photoKm), 1)} times</b> the Earth–Moon distance, and met only <b>${belt.missed + 1}</b> asteroid${belt.missed ? 's' : ''} on the way. So people do not dodge rocks: <b>hitting one on purpose is the hard part</b>!`);
    if (s === 'dart') {
      if (dart.hit) return T('<b>撞到了！</b>看迪莫弗斯的軌道……慢慢變小，繞一圈的時間也變短了！', '<b>Hit!</b> Watch the orbit of Dimorphos… it shrinks, and each lap gets shorter!');
      if (dart.noteT > 0 && dart.note === 'miss') return dart.tries >= 2 ? T('<b>沒撞到！</b>我把小衛星放慢一點。等瞄準圈<b>變綠色</b>就按發射！', '<b>Missed!</b> I have slowed the moonlet down. Fire when the target ring <b>turns green</b>!') : T('<b>沒撞到！</b>小衛星一直在繞圈。要<b>提早一點</b>發射，等它跑到瞄準圈。', '<b>Missed!</b> The moonlet keeps circling. Fire <b>a little early</b> so it arrives at the target ring.');
      return T(`2022 年，NASA 的 <b>DART</b> 太空船故意撞上小衛星<b>迪莫弗斯</b>。它繞著大哥迪迪莫斯轉，等它跑到<b>瞄準圈</b>就<b>按發射</b>！`, `In 2022 NASA's <b>DART</b> spacecraft crashed into the moonlet <b>Dimorphos</b> on purpose. It circles its big brother Didymos. <b>Fire</b> so you meet it at the <b>target ring</b>!`);
    }
    if (s === 'dartDone') return T(`成功！迪莫弗斯繞一圈從 11 小時 55 分變成 <b>11 小時 23 分</b>，<b>快了 ${M.PERIOD_CUT} 分鐘</b>。這是人類第一次故意推動一顆小行星，改變它的路線。`, `Success! Dimorphos went from 11 h 55 min a lap to <b>11 h 23 min</b>, <b>${M.PERIOD_CUT} minutes faster</b>. It was the first time people ever moved an asteroid's path on purpose.`);
    if (s === 'spot') {
      if (spot.side) return T('切開來看……', 'Cutting it open…');
      if (spot.placed) return T(`左右量一量：大紅斑大約 <b>${fmt(M.GRS_KM)} 公里寬</b>，比整顆地球還寬！小可說它不是颱風，而是……<b>從側面切開</b>看看！`, `Measure side to side: the Great Red Spot is about <b>${fmt(M.GRS_KM)} km wide</b>, wider than the whole Earth! Xiao Ke says it is not a typhoon but… <b>cut it open from the side</b> and see!`);
      if (spot.noteT > 0 && spot.note === 'notthere') return T('那裡只是木星的雲帶。把地球拖到那個<b>紅紅的大圓斑</b>上面！', 'That is just one of Jupiter\'s cloud bands. Drag the Earth onto the <b>big red oval</b>!');
      return T('到了<b>行星之王：木星</b>！那個紅紅的就是<b>大紅斑</b>。把<b>地球拖過去</b>比比看，誰比較寬？（地球和木星照一樣的比例畫）', 'Here is <b>Jupiter, king of the planets</b>! The red patch is the <b>Great Red Spot</b>. <b>Drag the Earth over</b> to compare. Which is wider? (Earth and Jupiter are drawn to the same scale.)');
    }
    return T(`大紅斑是一場比地球還寬的風暴，可是只有大約 ${M.GRS_DEPTH_KM[0]}–${M.GRS_DEPTH_KM[1]} 公里深，<b>寬是深的 30 倍以上</b>，比一片鬆餅還扁！下一站：<b>土星</b>。`, `The Great Red Spot is a storm wider than the Earth, but only about ${M.GRS_DEPTH_KM[0]}–${M.GRS_DEPTH_KM[1]} km deep. It is <b>more than 30 times wider than it is deep</b>, flatter than a pancake! Next stop: <b>Saturn</b>.`);
  }
  function ringTalk() {
    if (ringStage === 'race') {
      if (race.stage === 'pick') return race.tries ? T('再比一次！這次猜<b>哪一圈</b>最快？', 'Race again! Which <b>lane</b> wins this time?') : T('土星的呼拉圈其實是<b>一大群冰塊</b>，排隊繞著土星跑。三顆冰塊從同一條線出發，<b>誰會先跑完一圈？</b>點一顆來猜！', 'Saturn\'s hula hoop is really <b>a huge crowd of ice chunks</b> racing round the planet. Three chunks start on the same line. <b>Who finishes a lap first?</b> Tap one to guess!');
      if (race.stage === 'count') return T(`你猜<b>${L(LANE[race.pick].name)}</b>！預備……`, `You picked <b>${L(LANE[race.pick].name)}</b>! Ready…`);
      if (race.stage === 'run') return T('看速度！<b>內圈跑得最快</b>，路又最短。越外面，土星拉得越小力，就跑得越慢。', 'Watch the speeds! <b>The inner lane is fastest</b> and has the shortest path too. Farther out, Saturn pulls more gently, so the ice moves more slowly.');
      const won = race.pick === race.order[0];
      return won ? T(`猜對了！<b>內圈的小紅</b>只要 ${fmt(M.orbitHours(M.lane('in').r), 1)} 小時，外圈的小紫要 ${fmt(M.orbitHours(M.lane('out').r), 1)} 小時。<b>越裡面跑得越快</b>，就像操場的內圈。`, `Right! <b>Red, on the inside</b>, takes only ${fmt(M.orbitHours(M.lane('in').r), 1)} hours and Purple, on the outside, takes ${fmt(M.orbitHours(M.lane('out').r), 1)}. <b>The closer in, the faster</b>, like the inside lane of a track.`) : T('<b>猜錯了！</b>內圈的小紅最快：它離土星最近，被拉得最用力，所以跑得最快，路又最短。再比一次！', '<b>Not this time!</b> Red, on the inside, is fastest: it is closest to Saturn and pulled hardest, so it moves fastest along the shortest path. Race again!');
    }
    if (ringStage === 'photo') {
      if (photo.done) return T(`三張都拍到了！內圈 ${fmt(speedOf('in'), 1)}、中圈 ${fmt(speedOf('mid'), 1)}、外圈 ${fmt(speedOf('out'), 1)} 公里／秒：<b>越外圈越慢</b>。最後，從旁邊看看土星環……`, `All three photos! Inner ${fmt(speedOf('in'), 1)}, middle ${fmt(speedOf('mid'), 1)}, outer ${fmt(speedOf('out'), 1)} km/s: <b>the farther out, the slower</b>. Finally, let's look at the rings from the side…`);
      const id = curLane(), iceV = speedOf(id), dv = photo.shipV - iceV, gap = wrap(photo.iceA - photo.shipA);
      if (photo.k === 0 && Math.abs(dv) > 2) return T(`要跟貼星星的冰塊<b>並排飛</b>才拍得清楚。它每秒跑 <b>${fmt(iceV, 1)} 公里</b>！先<b>加速追上</b>，再把速度調到一樣。`, `To get a sharp photo you must <b>fly side by side</b> with the starred chunk. It does <b>${fmt(iceV, 1)} km a second</b>! <b>Speed up to catch it</b>, then match its speed.`);
      if (Math.abs(dv) <= M.MATCH_DV && Math.abs(gap) > M.MATCH_GAP) return gap > 0 ? T('速度一樣了，可是<b>還在後面</b>。先快一點追上，再慢下來。', 'Same speed, but <b>still behind</b>. Speed up to catch it, then slow down again.') : T('速度一樣了，可是<b>跑到前面</b>了。先慢一點讓它追上來。', 'Same speed, but <b>you are ahead</b>. Slow down a little and let it catch up.');
      return T(`這顆在<b>${L(LANE[id].where)}</b>，每秒跑 <b>${fmt(iceV, 1)} 公里</b>。把好奇號調到<b>一樣快</b>，跟它並排！`, `This one is in the <b>${L(LANE[id].where)}</b>, doing <b>${fmt(iceV, 1)} km a second</b>. Set the Curiosity to <b>the same speed</b> and fly alongside!`);
    }
    if (rain.done) return T(`接到了！2017 年<b>卡西尼號</b>在最後幾圈真的飛進土星和環中間，接到了掉下來的冰粒。NASA 估計，大約每半小時就掉下<b>一座奧運游泳池</b>那麼多的水，土星環可能 3 億年內就會不見。`, `Caught! In 2017 the <b>Cassini</b> probe really flew between Saturn and its rings on its last orbits and caught falling grains. NASA estimates about <b>an Olympic swimming pool</b> of water falls every half hour, so the rings could be gone within 300 million years.`);
    if (rain.noteT > 0 && rain.note === 'whiff') return T('沒點到。等藍藍的小冰粒<b>掉下來</b>的時候點它！', 'Missed. Tap a blue grain <b>while it is falling</b>!');
    return T('從旁邊看，土星環薄得像一張紙！而且最裡面的冰粒會<b>慢慢掉進土星</b>，像在下雨。像卡西尼號一樣，<b>點掉下來的冰粒</b>，接住 5 顆！', 'From the side, the rings are as thin as paper! And the innermost ice grains <b>slowly fall into Saturn</b> like rain. Like the Cassini probe, <b>tap the falling grains</b> and catch 5!');
  }
  const missionsHtml = (t) => `<ul class="missions" aria-label="${T('任務', 'Missions')}">${MISSIONS.filter((m) => m.tab === t).map((m) => `<li class="${stars.includes(m.id) ? 'done' : ''}">${m.ico} ${L(m.name)}</li>`).join('')}</ul>`;
  const dexHtml = () => `<div class="dex"><h3>${T('太空護照：蓋到的章', 'Space passport stamps')}<span>${stars.length} / ${MISSIONS.length}</span></h3>
    <div class="row six">${MISSIONS.map((m) => `<div class="${stars.includes(m.id) ? 'got' : 'locked'}${freshStar === m.id ? ' fresh' : ''}"><span class="big">${stars.includes(m.id) ? m.ico : '❔'}</span><span>${L(m.name)}</span></div>`).join('')}</div></div>`;
  // 按著的按鈕在手指還沒放開時被換掉（過關、失敗、下一步），放開的那一下不要變成按到剛好出現在同一個位置的新按鈕
  let heldEl = null, swallowT = null;
  document.addEventListener('pointerup', (e) => { if (heldEl && !heldEl.isConnected) swallowT = { t: performance.now(), x: e.clientX, y: e.clientY }; heldEl = null; }, true);
  document.addEventListener('pointercancel', () => { heldEl = null; }, true);
  document.addEventListener('click', (e) => { const s = swallowT; swallowT = null; if (s && performance.now() - s.t < 150 && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 12) { e.preventDefault(); e.stopPropagation(); } }, true);
  function holdButton(el, fn) {
    if (!el) return;
    let timer = null, rep = null;
    const stop = () => { clearTimeout(timer); clearInterval(rep); timer = rep = null; };
    el.onpointerdown = (e) => { e.preventDefault(); heldEl = el; fn(); stop(); timer = setTimeout(() => { rep = setInterval(() => { if (el.isConnected) fn(); else stop(); }, 110); }, 330); }; // 按鈕被重畫掉了就停，不然會一直重複
    el.onpointerup = el.onpointerleave = el.onpointercancel = stop;
    el.onclick = (e) => { if (e.detail === 0) fn(); };
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const talk = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${tab === 'belt' ? beltTalk() : ringTalk()}</p></div>`;
    let body = '';
    if (tab === 'belt') {
      const s = belt.stage;
      if (s === 'dodge') body = belt.started
        ? `<div class="meters"><div class="meter"><span>${T('穿越進度', 'Progress')}</span><b id="m-prog"></b><span class="bar"><i id="m-progbar"></i></span></div><div class="meter"><span>💥 ${T('撞到幾次', 'Hits')}</span><b id="m-hits"></b></div></div>
           <div class="pair steer"><button class="ghost big" id="left" type="button" aria-label="${T('往左', 'Left')}">⬅️ ${T('往左', 'Left')}</button><button class="ghost big" id="right" type="button" aria-label="${T('往右', 'Right')}">${T('往右', 'Right')} ➡️</button></div>`
        : `<button class="cta" id="go" type="button">🚀 ${T('出發！穿過小行星帶', 'Go! Into the asteroid belt')}</button>`;
      else if (s === 'myth') body = `<button class="cta" id="real" type="button">🔭 ${T('換成真實的距離', 'Switch to real distances')}</button>`;
      else if (s === 'real') body = `<div class="meters"><div class="meter"><span>${T('飛了多遠', 'Distance flown')}</span><b id="m-km"></b></div><div class="meter"><span>🌙 ${T('地球到月亮', 'Earth–Moon trips')}</span><b id="m-moon"></b></div></div>
           <div class="pair"><button class="cta" id="boost" type="button">🚀 ${T('按住加速', 'Hold to speed up')}</button><button class="cta snap" id="snap" type="button" ${belt.seen ? '' : 'disabled'}>📸 ${T('拍下來', 'Take a photo')}</button></div>`;
      else if (s === 'beltDone') body = `<div class="result"><div class="head"><span class="big">🪨</span><h3>${T('小行星帶其實空空的', 'The asteroid belt is mostly empty')}${freshStar === 'belt' ? `<span class="new">${T('蓋章！', 'Stamped!')}</span>` : ''}<small>${T(`電影版撞到 ${belt.hits} 次；真實的距離飛了 ${fmt(Math.round(belt.photoKm / 10000))} 萬公里，只遇到 ${belt.missed + 1} 顆`, `${belt.hits} hits in the movie version; ${fmt(Math.round(belt.photoKm / 1000))} thousand km at real distances and only ${belt.missed + 1} asteroid${belt.missed ? 's' : ''}`)}</small></h3></div>
           <p class="real">📍 ${T('小行星帶有上百萬顆小行星，可是全部加起來還沒有月亮重。飛過小行星帶的太空船，從來都不用左閃右躲。', 'The belt holds millions of asteroids, yet all together they weigh less than our Moon. Spacecraft that cross the belt have never needed to dodge.')}</p></div>
           <button class="cta next" id="to-dart" type="button">${T('下一個任務：撞歪小衛星 →', 'Next mission: nudge a moonlet →')}</button>`;
      else if (s === 'dart') { const [h, m] = M.hm(dart.shown); body = `<div class="meters"><div class="meter"><span>${T('繞一圈的時間', 'Time for one lap')}</span><b id="m-period">${h}<small>${T(' 小時 ', ' h ')}</small>${m}<small>${T(' 分', ' min')}</small></b></div><div class="meter"><span>${T('發射了幾次', 'Shots')}</span><b id="m-tries">${dart.tries}</b></div></div>
           <button class="cta" id="fire" type="button" ${dart.hit ? 'disabled' : ''}>💥 ${T('發射 DART', 'Launch DART')}</button>`; }
      else if (s === 'dartDone') body = `<div class="result"><div class="head"><span class="big">💥</span><h3>${T(`繞一圈快了 ${M.PERIOD_CUT} 分鐘`, `A lap ${M.PERIOD_CUT} minutes faster`)}${freshStar === 'dart' ? `<span class="new">${T('蓋章！', 'Stamped!')}</span>` : ''}<small>${T('2022 年 9 月 26 日，DART 撞上迪莫弗斯', 'DART hit Dimorphos on 26 September 2022')}</small></h3></div>
           <p>${T('撞之前：<b class="tall">11 小時 55 分</b>　撞之後：<b class="tall">11 小時 23 分</b>', 'Before: <b class="tall">11 h 55 min</b>　After: <b class="tall">11 h 23 min</b>')}</p>
           <p class="real">📍 ${T('撞飛出去的碎石像火箭往後噴，把小衛星推得比只靠太空船撞還要多。這是在練習：萬一有小行星要撞地球，可以先把它推開。畫面上軌道縮小的樣子放大了很多。', 'The rubble blasted out behind acted like a rocket and pushed the moonlet more than the spacecraft alone could. This was practice for pushing away an asteroid that might one day head for Earth. The shrinking orbit on screen is greatly exaggerated.')}</p></div>
           <button class="cta next" id="to-spot" type="button">${T('繼續飛向木星 →', 'On to Jupiter →')}</button>`;
      else if (s === 'spot') body = spot.placed ? `<button class="cta" id="cut" type="button" ${spot.side ? 'disabled' : ''}>🔪 ${T('從側面切開看', 'Cut it open from the side')}</button>` : `<div class="meters"><div class="meter"><span>🔴 ${T('大紅斑', 'Great Red Spot')}</span><b>${T(`約 ${fmt(M.GRS_KM)}`, `~${fmt(M.GRS_KM)}`)} <small>${T('公里寬', 'km wide')}</small></b></div><div class="meter"><span>🌍 ${T('地球', 'Earth')}</span><b>${T(`約 ${fmt(12700)}`, `~${fmt(12700)}`)} <small>${T('公里寬', 'km wide')}</small></b></div></div>
           <button class="ghost" id="place" type="button">🌍 ${T('幫我把地球放進大紅斑', 'Put the Earth in the spot for me')}</button>`;
      else if (s === 'spotDone') body = `<div class="result"><div class="head"><span class="big">🥞</span><h3>${T('一片比地球還寬的鬆餅', 'A pancake wider than the Earth')}${freshStar === 'spot' ? `<span class="new">${T('蓋章！', 'Stamped!')}</span>` : ''}<small>${T('大紅斑：寬大約 1 萬 6 千公里，深大約 300–500 公里', 'Great Red Spot: about 16,000 km wide, 300–500 km deep')}</small></h3></div>
           <p class="real">📍 ${T('大紅斑是一個超大的旋轉風暴，人類已經看了一百多年。它正在慢慢變小：一百多年前量到的寬度，是現在的兩倍以上。', 'The Great Red Spot is a giant spinning storm that people have watched for well over a hundred years. It is slowly shrinking: more than a century ago it measured over twice as wide as it does today.')}</p></div>
           <button class="cta next" id="to-ring" type="button">${T('下一站：土星 →', 'Next stop: Saturn →')}</button><button class="ghost" id="belt-again" type="button">⟲ ${T('從小行星帶再飛一次', 'Fly the asteroid belt again')}</button>`;
      panel.innerHTML = `${talk}${body}${missionsHtml('belt')}${dexHtml()}`;
      $('#go')?.addEventListener('click', startDodge);
      $('#real')?.addEventListener('click', goReal);
      $('#to-dart')?.addEventListener('click', startDart);
      $('#to-spot')?.addEventListener('click', startSpot);
      $('#fire')?.addEventListener('click', fire);
      $('#place')?.addEventListener('click', () => placeEarth(true));
      $('#cut')?.addEventListener('click', cutSide);
      $('#to-ring')?.addEventListener('click', () => setTab('ring'));
      $('#belt-again')?.addEventListener('click', resetBelt);
      $('#snap')?.addEventListener('click', snapAsteroid);
      const b = $('#boost');
      if (b) { b.onpointerdown = (e) => { e.preventDefault(); heldEl = b; setBoost(true); }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => setBoost(false); b.onkeydown = (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); setBoost(true); } }; b.onkeyup = () => setBoost(false); }
      holdButton($('#left'), () => { belt.aimX = clamp(belt.aimX - 60, -270, 270); });
      holdButton($('#right'), () => { belt.aimX = clamp(belt.aimX + 60, -270, 270); });
      beltKey = ''; updateBelt(true);
    } else {
      if (ringStage === 'race') {
        if (race.stage === 'pick') body = `<div class="lanes" role="group" aria-label="${T('猜誰先跑完一圈', 'Guess who finishes first')}">${M.LANES.map((l) => `<button type="button" id="r-${l.id}" data-racer="${l.id}" style="--c:${LANE[l.id].col}"><i></i><b>${L(LANE[l.id].name)}</b><span>${L(LANE[l.id].where)}</span></button>`).join('')}</div>`;
        else if (race.stage === 'end') {
          const won = race.pick === race.order[0];
          body = `<div class="result"><div class="head"><span class="big">${won ? '🏁' : '🤔'}</span><h3>${won ? T('猜對了！', 'You got it!') : T('第一名是小紅', 'Red came first')}${won && freshStar === 'race' ? `<span class="new">${T('蓋章！', 'Stamped!')}</span>` : ''}<small>${T('繞土星一圈要多久', 'Time for one lap of Saturn')}</small></h3></div>
            <ul class="times">${M.LANES.map((l) => `<li style="--c:${LANE[l.id].col}"><i></i><span>${L(LANE[l.id].name)}・${L(LANE[l.id].where)}</span><b>${fmt(M.orbitHours(l.r), 1)} ${T('小時', 'h')}</b><em>${fmt(speedOf(l.id), 1)} km/s</em></li>`).join('')}</ul></div>
            ${won ? `<button class="cta next" id="to-photo" type="button">${T('下一步：跟冰塊並排拍照 →', 'Next: fly alongside and take photos →')}</button><button class="ghost" id="race-again" type="button">⟲ ${T('再比一次', 'Race again')}</button>` : `<button class="cta" id="race-again" type="button">🏁 ${T('再比一次', 'Race again')}</button>`}`;
        } else body = `<div class="meters"><div class="meter"><span>${T('你猜', 'Your pick')}</span><b style="color:${LANE[race.pick].col}">${L(LANE[race.pick].name)}</b></div><div class="meter"><span>${T('土星上過了', 'Hours gone')}</span><b id="m-hours">0</b></div></div>`;
      } else if (ringStage === 'photo') {
        body = photo.done ? `<div class="result"><div class="head"><span class="big">📸</span><h3>${T('三張都拍到了！', 'All three photos!')}${freshStar === 'photo' ? `<span class="new">${T('蓋章！', 'Stamped!')}</span>` : ''}<small>${T('越外圈，跑得越慢', 'The farther out, the slower')}</small></h3></div>
            <p class="real">📍 ${T('每一顆冰塊都在自己的圈上繞土星，跑的速度由它離土星多遠決定。所以要跟哪一顆並排，就得配合那一圈的速度。', 'Every chunk circles Saturn in its own lane, and its speed is set by how far it is from Saturn. To fly beside one, you must match that lane\'s speed.')}</p></div>
            <button class="cta next" id="to-rain" type="button">${T('下一步：從旁邊看土星環 →', 'Next: see the rings from the side →')}</button>`
          : `<div class="meters"><div class="meter"><span>🚀 ${T('好奇號', 'Curiosity')}</span><b id="m-ship"></b></div><div class="meter"><span>🧊 ${T('冰塊', 'Ice chunk')}</span><b id="m-ice"></b></div></div>
            <div class="pair steer"><button class="ghost big" id="slow" type="button">⏪ ${T('慢一點', 'Slower')}</button><button class="ghost big" id="fast" type="button">${T('快一點', 'Faster')} ⏩</button></div>`;
        body += `<div class="album" aria-label="${T('相簿', 'Album')}">${PHOTO_ORDER.map((id, i) => { const p = photo.album[i]; return `<div class="${p ? 'got' : ''}" style="--c:${LANE[id].col}"><span class="big">${p ? '🧊' : '📷'}</span><span>${L(LANE[id].where)}</span><b>${p ? `${fmt(p.v, 1)} km/s` : '?'}</b></div>`; }).join('')}</div>`;
      } else {
        body = `<div class="meters"><div class="meter"><span>🧊 ${T('接住的冰粒', 'Grains caught')}</span><b id="m-caught"></b><span class="bar"><i id="m-caughtbar"></i></span></div><div class="meter"><span>🌧️ ${T('掉進土星', 'Fell into Saturn')}</span><b id="m-fell"></b></div></div>
          ${rain.done ? `<div class="result"><div class="head"><span class="big">🌧️</span><h3>${T('土星環在下雨', 'Saturn\'s rings are raining')}${freshStar === 'rain' ? `<span class="new">${T('蓋章！', 'Stamped!')}</span>` : ''}<small>${T('大約每半小時一座奧運游泳池的水', 'About an Olympic pool of water every half hour')}</small></h3></div>
            <p class="real">📍 ${T('土星環主要是水結成的冰，小的像沙子，大的像房子。主環大約 6 萬公里寬，卻大多只有大約 10 公尺厚。', 'The rings are mostly water ice, from grains like sand to chunks as big as houses. The main rings are about 60,000 km wide but mostly only about 10 m thick.')}</p></div>
            <button class="ghost" id="ring-again" type="button">⟲ ${T('土星環再玩一次', 'Play the rings again')}</button>` : ''}`;
      }
      panel.innerHTML = `${talk}${body}${missionsHtml('ring')}${dexHtml()}`;
      panel.querySelectorAll('[data-racer]').forEach((b) => { b.onclick = () => pickRacer(b.dataset.racer); });
      $('#race-again')?.addEventListener('click', againRace);
      $('#to-photo')?.addEventListener('click', startPhoto);
      $('#to-rain')?.addEventListener('click', startRain);
      $('#ring-again')?.addEventListener('click', () => { ringStage = 'race'; againRace(); race.tries = 0; renderPanel(); });
      holdButton($('#slow'), () => throttle(-1));
      holdButton($('#fast'), () => throttle(1));
      ringKey = ''; updateRing(true);
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    canvasLabel();
  }
  function resetBelt() {
    Object.assign(belt, { stage: 'dodge', started: false, t: 0, shipX: 0, aimX: 0, rocks: [], spawn: 0, hits: 0, dodged: 0, zoom: 0, km: 0, boost: false, seen: null, missed: 0, note: '', noteT: 0 });
    fx = []; renderPanel();
  }
  let beltKey = '', ringKey = '';
  function updateBelt(force) {
    if (tab !== 'belt' || !$('#talk')) return;
    const talk = beltTalk(), key = `${talk}|${Math.floor(belt.t * 4)}|${belt.hits}|${Math.floor(belt.km / 10000)}|${!!belt.seen}|${Math.round(dart.shown)}|${dart.tries}|${goodWindow()}`;
    if (key === beltKey && !force) return; beltKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    if ($('#m-prog')) { const p = clamp(belt.t / M.DODGE_TIME, 0, 1); $('#m-prog').textContent = `${Math.round(p * 100)}%`; $('#m-progbar').style.width = `${p * 100}%`; }
    if ($('#m-hits')) $('#m-hits').textContent = belt.hits;
    if ($('#m-km')) $('#m-km').innerHTML = T(`${fmt(Math.floor(belt.km / 10000))} <small>萬公里</small>`, `${fmt(Math.floor(belt.km / 1000))} <small>thousand km</small>`);
    if ($('#m-moon')) $('#m-moon').innerHTML = `× ${fmt(M.moonTrips(belt.km), 1)}`;
    const snap = $('#snap'); if (snap) { snap.disabled = !belt.seen; snap.classList.toggle('alert', !!belt.seen); }
    if ($('#m-period')) { const [h, m] = M.hm(dart.shown); $('#m-period').innerHTML = `${h}<small>${T(' 小時 ', ' h ')}</small>${m}<small>${T(' 分', ' min')}</small>`; }
    if ($('#m-tries')) $('#m-tries').textContent = dart.tries;
    const f = $('#fire'); if (f) { f.classList.toggle('alert', goodWindow() && !dart.shot && !dart.hit); f.disabled = dart.hit || !!dart.shot; }
  }
  function updateRing(force) {
    if (tab !== 'ring' || !$('#talk')) return;
    const talk = ringTalk(), key = `${talk}|${Math.floor(race.t * 5)}|${photo.shipV}|${rain.caught}|${rain.fell}`;
    if (key === ringKey && !force) return; ringKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    if ($('#m-hours')) $('#m-hours').innerHTML = `${fmt(race.t / M.HOUR_SEC, 1)} <small>${T('小時', 'h')}</small>`;
    if ($('#m-ship')) { const iceV = speedOf(curLane()), ok = Math.abs(photo.shipV - iceV) <= M.MATCH_DV; $('#m-ship').innerHTML = `${fmt(photo.shipV, 1)} <small>km/s</small>`; $('#m-ship').style.color = ok ? '#7dffb0' : ''; $('#m-ice').innerHTML = `${fmt(iceV, 1)} <small>km/s</small>`; }
    if ($('#m-caught')) { $('#m-caught').innerHTML = `${rain.caught} <small>/ 5</small>`; $('#m-caughtbar').style.width = `${(rain.caught / 5) * 100}%`; $('#m-fell').textContent = rain.fell; }
  }
  function canvasLabel() {
    if (!canvas) return;
    const s = belt.stage;
    canvas.style.touchAction = tab === 'belt' && ['dodge', 'real', 'spot'].includes(s) ? 'none' : 'manipulation';
    canvas.setAttribute('aria-label', tab === 'belt'
      ? (s === 'dart' || s === 'dartDone' ? T('小行星迪迪莫斯和繞著它轉的小衛星迪莫弗斯，右邊是準備撞上去的 DART 太空船。', 'The asteroid Didymos with its moonlet Dimorphos circling it, and the DART spacecraft on the right ready to hit it.')
        : s === 'spot' || s === 'spotDone' ? T('木星的雲帶和大紅斑，旁邊是照同樣比例畫的地球。', 'Jupiter\'s cloud bands and the Great Red Spot, with the Earth drawn at the same scale.')
          : T('好奇號在太空裡往前飛，前面是小行星帶。', 'The Curiosity flying through space towards the asteroid belt.'))
      : ringStage === 'rain' ? T('從旁邊看土星和很薄的環，冰粒從環的內側沿著彎彎的線掉進土星。', 'Saturn and its thin rings seen from the side, with ice grains falling along curved lines into the planet.')
        : T('從土星北極上方往下看：中間是土星和六邊形的雲，外面是一圈一圈的環，冰塊在不同的圈上繞著跑。', 'Looking down on Saturn from above its north pole: the planet and its hexagon cloud in the middle, the rings around it, and ice chunks circling in different lanes.'));
  }
  const noteText = () => {
    if (tab === 'belt') {
      if (belt.stage === 'real' || belt.stage === 'beltDone') return T('真實的距離；小行星和太空船都放大了很多才看得到', 'Real distances; the asteroid and ship are drawn much bigger so you can see them');
      if (belt.stage === 'spot' || belt.stage === 'spotDone') return T('地球、木星和大紅斑照同樣的比例畫', 'Earth, Jupiter and the Great Red Spot are drawn to the same scale');
      if (belt.stage === 'dart' || belt.stage === 'dartDone') return T('示意圖；軌道的變化放大了很多', 'Illustration; the change in the orbit is greatly exaggerated');
      return T('示意圖：電影裡的小行星帶，不是真的', 'Illustration: a movie asteroid belt, not the real thing');
    }
    return ringStage === 'rain' ? T('示意圖，沒有照真實比例', 'Illustration, not to scale') : T('冰塊和太空船放大了很多；速度照真實比例', 'Ice and ship drawn much bigger; the speeds are true to scale');
  };
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); belt.boost = false; $('#float').replaceChildren(); fx = [];
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };

  function render() {
    document.documentElement.lang = lang ? 'en' : 'zh-Hant';
    document.title = `${L(C.title)}｜${T('科學好好聽實驗遊戲', 'Science Good Listen experiment game')}`;
    const open = $('#grown')?.open;
    $('#app').innerHTML = `
      <header class="topbar">
        <a class="brand" href="../catalog/" aria-label="${T('全部實驗遊戲', 'All experiment games')}"><img src="logo.png" alt="${T('科學好好聽', 'Science Good Listen')}" width="116" height="46"></a><span class="gamepill">🎮 ${T('實驗遊戲', 'Experiment game')}</span>
        <div class="switch" role="group" aria-label="${T('語言', 'Language')}"><button type="button" id="zh" aria-pressed="${!lang}">中文</button><button type="button" id="en" aria-pressed="${!!lang}">EN</button></div>
      </header>
      <main class="wrap">
        <section class="hero">
          <p class="eyebrow">🎧 ${T('好奇號・太陽系 7、8 · 木星和土星', 'Curiosity · Solar System 7 & 8 · Jupiter and Saturn')}</p>
          <h1>${T('閃不到的<em>小行星帶</em>，排隊跑步的<em>土星環</em>', 'The <em>asteroid belt</em> you can\'t dodge, and Saturn\'s <em>racing rings</em>')}</h1>
          <p class="sub">${T('開好奇號穿過小行星帶、撞歪一顆小衛星、量一量大紅斑，再到土星環看冰塊賽跑！', 'Fly the Curiosity through the asteroid belt, nudge a moonlet, measure the Great Red Spot, then watch the ice race round Saturn!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="belt" aria-selected="${tab === 'belt'}"><span class="n">1</span><span class="t">🪨 ${T('閃不到的小行星帶', 'The belt you can\'t dodge')}<small>${T('小行星帶、DART、大紅斑', 'Asteroids, DART, the Great Red Spot')}</small></span></button>
          <button type="button" role="tab" data-tab="ring" aria-selected="${tab === 'ring'}"><span class="n">2</span><span class="t">🪐 ${T('排隊跑步的土星環', 'Saturn\'s racing rings')}<small>${T('冰塊賽跑、並排拍照、環在下雨', 'Ice race, photos, ring rain')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('太空', 'Space')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note" id="note"></p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('木星和土星的三個祕密', 'Three secrets of Jupiter and Saturn')}</h2>
          <div class="steps">
            <article><div class="ico">🪨</div><h3>${T('小行星帶其實空空的', 'The asteroid belt is mostly empty')}</h3><p>${T('小行星帶有上百萬顆小行星，可是它們平均相隔大約一百萬公里，比地球到月亮還遠；全部加起來還沒有月亮重。所以 2022 年人類不是在閃石頭，而是故意讓 DART 撞上一顆。', 'The belt holds millions of asteroids, but on average they are about a million kilometres apart, farther than the Earth is from the Moon, and all together they weigh less than the Moon. So in 2022 people did not dodge a rock: they crashed DART into one on purpose.')}</p></article>
            <article><div class="ico">🔴</div><h3>${T('大紅斑是比地球還寬的風暴', 'A storm wider than the Earth')}</h3><p>${T('木星的大紅斑是一個轉了一百多年的大風暴，大約 1 萬 6 千公里寬，比整顆地球還寬。可是它只有大約 300–500 公里深，比一片鬆餅還要扁。', 'Jupiter\'s Great Red Spot is a giant storm that has been spinning for well over a century. It is about 16,000 km wide, wider than the whole Earth, yet only about 300–500 km deep: flatter than a pancake.')}</p></article>
            <article><div class="ico">🧊</div><h3>${T('土星環是一大群冰塊', 'Saturn\'s rings are a crowd of ice')}</h3><p>${T('土星環不是一整片，而是數不清的冰塊，各自繞著土星跑：越裡面跑得越快。最裡面的冰粒還會慢慢掉進土星，像在下雨，所以土星環有一天可能會不見。', 'The rings are not one solid sheet but countless chunks of ice, each circling Saturn on its own: the closer in, the faster. The innermost grains slowly fall into Saturn like rain, so one day the rings may disappear.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${T('好奇號・太陽系 第 7、8 集', 'Curiosity · Solar System episodes 7 and 8')}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽：好奇號・宇宙大冒險》這兩集：第 7 集〈好奇號闖木星！窗外空空的小行星帶，和一片鬆餅大紅斑〉，第 8 集〈好奇號訪土星！會下雨的呼拉圈，降落甲烷湖邊的泰坦〉。小可和小博還去看了木衛埃歐的火山、土星北極的六邊形雲、噴水的恩克拉多斯和泰坦的甲烷湖。', 'This experiment game goes with two episodes of Science Good Listen: Curiosity\'s Space Adventures. Episode 7, “The Curiosity storms Jupiter! An empty asteroid belt and a pancake Great Red Spot”, and episode 8, “The Curiosity visits Saturn! A hula hoop that rains, and landing by Titan\'s methane lakes”. Xiao Ke and Xiao Bo also visit the volcanoes of Io, the hexagon cloud over Saturn\'s north pole, spraying Enceladus and Titan\'s methane lakes.')}</p>
            <div class="links"><a class="link-btn" href="https://play.kidsci.app/ep/hs7/">${T('到宇宙島的行星島聽第 7 集', 'Listen to episode 7 on Planet Island')}</a><a class="link-btn alt" href="${C.podcast.url}">${T('到宇宙島的行星島聽第 8 集', 'Listen to episode 8 on Planet Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d');
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    let dragging = false;
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e);
      if (tab === 'belt') {
        const s = belt.stage;
        if (s === 'dodge') { if (!belt.started) startDodge(); dragging = true; belt.aimX = clamp(x, -270, 270); canvas.setPointerCapture(e.pointerId); }
        else if (s === 'real') { if (belt.seen && Math.hypot(belt.seen.x - x, belt.seen.y - y) < 70) snapAsteroid(); else { setBoost(true); canvas.setPointerCapture(e.pointerId); } }
        else if (s === 'dart') fire();
        else if (s === 'spot' && !spot.placed && Math.hypot(spot.ex - x, spot.ey - y) < EARTH_R + 24) { ac(); spot.drag = { dx: spot.ex - x, dy: spot.ey - y }; canvas.setPointerCapture(e.pointerId); pop(500, 0.08); }
      } else if (ringStage === 'race' && race.stage === 'pick') {
        let best = null, bd = 34; for (const l of M.LANES) { const [px, py] = atLane(l.id, -Math.PI / 2), d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = l.id; } }
        if (best) pickRacer(best);
      } else if (ringStage === 'rain') catchGrain(x, y);
    };
    canvas.onpointermove = (e) => {
      const [x, y] = toWorld(e);
      if (tab === 'belt' && belt.stage === 'dodge' && dragging) belt.aimX = clamp(x, -270, 270);
      if (tab === 'belt' && spot.drag) { spot.ex = clamp(x + spot.drag.dx, -280, 280); spot.ey = clamp(y + spot.drag.dy, -200, 200); }
    };
    canvas.onpointerup = canvas.onpointercancel = () => {
      dragging = false;
      if (tab === 'belt' && belt.stage === 'real') setBoost(false);
      if (tab === 'belt' && spot.drag) { spot.drag = null; dropEarth(); }
    };
    canvas.onkeydown = (e) => {
      const k = e.key;
      if (tab === 'belt') {
        if (belt.stage === 'dodge' && (k === 'ArrowLeft' || k === 'ArrowRight')) { if (!belt.started) startDodge(); belt.keyDir = k === 'ArrowLeft' ? -1 : 1; e.preventDefault(); }
        else if (belt.stage === 'real' && (k === ' ' || k === 'Enter')) { e.preventDefault(); if (belt.seen) snapAsteroid(); else if (!e.repeat) setBoost(true); }
        else if (belt.stage === 'dart' && (k === ' ' || k === 'Enter')) { e.preventDefault(); fire(); }
        else if (belt.stage === 'spot' && (k === ' ' || k === 'Enter')) { e.preventDefault(); if (!spot.placed) placeEarth(true); else cutSide(); }
      } else if (ringStage === 'photo' && (k === 'ArrowLeft' || k === 'ArrowRight')) { e.preventDefault(); throttle(k === 'ArrowLeft' ? -1 : 1); }
      else if (ringStage === 'rain' && (k === ' ' || k === 'Enter')) { e.preventDefault(); catchNearest(); }
    };
    canvas.onkeyup = (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') belt.keyDir = 0; if (e.key === ' ' || e.key === 'Enter') setBoost(false); };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  let noteKey = '';
  function frame(now) {
    requestAnimationFrame(frame); // 先排好下一格：這一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      stepFx(dt);
      if (tab === 'belt') {
        if (belt.stage === 'dart' || belt.stage === 'dartDone') stepDart(dt); else if (belt.stage === 'spot' || belt.stage === 'spotDone') stepSpot(dt); else stepBelt(dt);
        world(); drawBelt();
      } else { stepRing(dt); world(); drawRing(); }
      screen();
      const nt = noteText(); if (nt !== noteKey) { noteKey = nt; const n = $('#note'); if (n) n.textContent = nt; canvasLabel(); }
    }
  }
  photo.iceA = -Math.PI / 2 + 0.9; photo.shipA = -Math.PI / 2;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__ringrace = {
      belt, dart, spot, race, photo, rain, M,
      get ringStage() { return ringStage; }, get stars() { return stars; }, get tab() { return tab; }, get cam() { return cam; },
      setTab, startDodge, goReal, setBoost, snapAsteroid, startDart, fire, goodWindow, startSpot, placeEarth, cutSide, resetBelt,
      pickRacer, againRace, startPhoto, throttle, startRain, catchGrain, catchNearest, grainAt,
      /** 直接跳到某一段（拍分享圖、測試用）。 */
      skipDodge() { if (belt.stage === 'dodge') { belt.started = true; belt.t = M.DODGE_TIME; } },
      fly(km) { belt.km += km; },
      matchSpeed() { photo.shipV = M.clampSpeed(speedOf(curLane())); photo.shipA = photo.iceA - 0.05; },
      speedOf,
    };
  }
})();
