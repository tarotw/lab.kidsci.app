'use strict';
// 地震偵探：找出震央——地圖、地震儀、圈圈。速度和距離的算法來自 seisloc-model.js。
(() => {
  const C = window.CONFIG, M = window.SeislocModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0;
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const COLORS = ['#7fe0e3', '#f4c26f', '#f39ac0'];
  const SPEED = 3.2;   // 播放時，畫面上的 1 秒等於地震波跑 3.2 秒
  const AXIS = 26;     // 地震儀的紙帶一共記錄幾秒
  const RANKS = [['新手偵探', 'Rookie detective'], ['見習地震偵探', 'Junior quake detective'], ['地震偵探', 'Quake detective'], ['王牌地震偵探', 'Ace quake detective']];

  // ---------- 狀態 ----------
  const game = { src: { x: 58, y: 52 }, stage: 'idle', t: 0, radii: [14, 14, 14], locked: [false, false, false], readings: [], replay: -1, helping: false, caseNo: 1, flash: [0, 0, 0], flashKind: ['p', 'p', 'p'], touched: false };
  let solved = 0;
  try { solved = Math.max(0, Number(localStorage.getItem('kidsci-seisloc-solved')) || 0); } catch { solved = 0; }
  game.readings = M.readings(game.src);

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

  // ---------- 畫布（世界座標就是公里，y 往下） ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() { const s = Math.min(cw / 108, ch / 108); cam = { s, ox: cw / 2 - 50 * s, oy: ch / 2 - 50 * s }; }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); fit();
  }
  function world() { const j = shake > 0 ? 5 * Math.min(1, shake * 2) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 800, outline = 'rgba(8,14,26,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, sx(x), sy(y));
    ctx.fillStyle = color; ctx.fillText(text, sx(x), sy(y));
    world();
  }
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(sx(x), 80, cw - 80)}px`; el.style.top = `${Math.max(64, sy(y))}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }

  // 一座虛構的小島
  const COAST = [[10, 30], [16, 14], [32, 8], [50, 12], [66, 6], [84, 12], [94, 28], [90, 46], [96, 62], [88, 80], [72, 92], [52, 94], [36, 90], [20, 94], [8, 78], [12, 58], [6, 44]];
  function coastPath() {
    ctx.beginPath();
    const n = COAST.length, mid = (i) => [(COAST[i % n][0] + COAST[(i + 1) % n][0]) / 2, (COAST[i % n][1] + COAST[(i + 1) % n][1]) / 2];
    ctx.moveTo(...mid(0));
    for (let i = 1; i <= n; i++) ctx.quadraticCurveTo(COAST[i % n][0], COAST[i % n][1], ...mid(i));
    ctx.closePath();
  }
  function star(x, y, r, color) {
    ctx.fillStyle = color; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
  }
  function drawMap() {
    screen();
    const sea = ctx.createLinearGradient(0, 0, 0, ch);
    sea.addColorStop(0, '#1f66a8'); sea.addColorStop(1, '#16467c');
    ctx.fillStyle = sea; ctx.fillRect(0, 0, cw, ch);
    world();
    ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 0.35; ctx.lineCap = 'round';
    for (let i = 0; i < 46; i++) { const x = ((i * 37.7) % 150) - 25 + Math.sin(time * 0.6 + i) * 0.8, y = ((i * 23.3) % 130) - 15; ctx.beginPath(); ctx.arc(x, y, 1.6, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    coastPath(); ctx.strokeStyle = 'rgba(140,215,250,.35)'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke();
    coastPath(); ctx.fillStyle = '#86c16e'; ctx.fill(); ctx.strokeStyle = '#efe0a8'; ctx.lineWidth = 2; ctx.stroke();
    ctx.save(); coastPath(); ctx.clip();
    ctx.fillStyle = '#6fae5c'; for (const [x, y, rx, ry] of [[30, 40, 14, 9], [70, 66, 16, 11], [50, 22, 12, 6], [26, 72, 10, 8], [78, 32, 9, 7]]) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0.4, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#5aa9e0'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(58, 42); ctx.quadraticCurveTo(70, 52, 74, 66); ctx.quadraticCurveTo(76, 78, 90, 84); ctx.stroke();
    ctx.fillStyle = '#5aa9e0'; ctx.beginPath(); ctx.ellipse(34, 58, 5, 3, 0.2, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.13)'; ctx.lineWidth = 0.22;
    for (let k = 0; k <= 100; k += 20) { ctx.beginPath(); ctx.moveTo(k, -20); ctx.lineTo(k, 120); ctx.moveTo(-20, k); ctx.lineTo(120, k); ctx.stroke(); }
    ctx.restore();
    for (const [x, y, h] of [[55, 40, 8], [62, 44, 10], [68, 40, 7], [50, 46, 6]]) { ctx.fillStyle = '#8a8f8a'; ctx.beginPath(); ctx.moveTo(x - h * 0.7, y); ctx.lineTo(x, y - h); ctx.lineTo(x + h * 0.7, y); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - h * 0.22, y - h * 0.68); ctx.lineTo(x, y - h); ctx.lineTo(x + h * 0.22, y - h * 0.68); ctx.fill(); }
    for (const [x, y] of [[28, 34], [31, 37], [25, 38], [72, 70], [76, 67], [68, 72], [46, 24], [22, 70], [80, 50]]) { ctx.fillStyle = '#2f6b45'; ctx.beginPath(); ctx.moveTo(x - 1.2, y); ctx.lineTo(x, y - 3.4); ctx.lineTo(x + 1.2, y); ctx.fill(); }
    for (const [x, y] of [[40, 68], [43, 70], [64, 22], [86, 62], [20, 50]]) { ctx.fillStyle = '#f3e3c8'; ctx.fillRect(x - 1.2, y - 1.2, 2.4, 2.4); ctx.fillStyle = '#c9523b'; ctx.fillRect(x - 1.2, y - 1.2, 2.4, 1); }
    // 比例尺
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(76, 101); ctx.lineTo(96, 101); ctx.moveTo(76, 100); ctx.lineTo(76, 102); ctx.moveTo(96, 100); ctx.lineTo(96, 102); ctx.stroke();
    label(T('20 公里', '20 km'), 86, 98.3, { size: 11.5, weight: 700 });
  }

  function drawScene() {
    drawMap();
    const R = game.readings, measuring = game.stage === 'measure' || game.stage === 'solved';
    // 重播：P 波（藍）跑得快，S 波（紅）跑得慢
    if (game.replay >= 0) {
      for (const [v, col, w] of [[M.VP, 'rgba(120,200,255,', 0.9], [M.VS, 'rgba(255,120,110,', 1.3]]) {
        const r = v * game.replay;
        for (const k of [0, 3, 6]) if (r - k > 0) { ctx.strokeStyle = `${col}${0.9 - k * 0.12})`; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(game.src.x, game.src.y, r - k, 0, 7); ctx.stroke(); }
      }
      const rp = M.VP * game.replay, rs = M.VS * game.replay;
      if (rp < 150) label('P', clamp(game.src.x + rp * 0.7, 4, 96), clamp(game.src.y - rp * 0.7, 4, 96), { size: 15, color: '#bfe6ff' });
      if (rs < 150) label('S', clamp(game.src.x + rs * 0.7, 4, 96), clamp(game.src.y - rs * 0.7, 4, 96), { size: 15, color: '#ffb3ad' });
    }
    // 三個圈圈
    if (measuring) M.STATIONS.forEach((s, i) => {
      const r = game.radii[i], ok = game.locked[i];
      ctx.strokeStyle = COLORS[i]; ctx.lineWidth = ok ? 1.1 : 0.9; ctx.setLineDash(ok ? [] : [2.4, 1.8]); ctx.lineDashOffset = ok ? 0 : -time * 3;
      ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      if (ok) { ctx.fillStyle = `${COLORS[i]}22`; ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.fill(); }
      if (game.stage === 'solved') return;
      const [hx, hy] = handlePos(i, ok ? 1.15 : 0);
      label(ok ? `✓ ${R[i].kmShown} ${T('公里', 'km')}` : `${Math.round(r)} ${T('公里', 'km')}`, clamp(hx, 10, 90), clamp(hy + (ok ? 0 : hy > s.y ? 5.5 : -5.5), 4, 96), { size: 13, color: COLORS[i] });
    });
    const locked = game.locked.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
    if (game.stage === 'measure' && locked.length === 2) {
      // 兩個圈圈：剩下兩個可能的地方
      for (const q of M.crossings(M.STATIONS[locked[0]], game.radii[locked[0]], M.STATIONS[locked[1]], game.radii[locked[1]])) {
        const pulse = 2.6 + Math.sin(time * 5) * 0.5;
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(q.x, q.y, pulse, 0, 7); ctx.fill();
        if (q.x > 1 && q.x < 99 && q.y > 1 && q.y < 99) label('?', q.x, q.y, { size: 16, color: '#c2410c', outline: 'rgba(255,255,255,0)' });
      }
    }
    // 測站
    M.STATIONS.forEach((s, i) => {
      if (game.flash[i] > 0) { const f = game.flash[i]; ctx.strokeStyle = game.flashKind[i] === 'p' ? `rgba(120,200,255,${f})` : `rgba(255,120,110,${f})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(s.x, s.y, 3 + (1 - f) * 9, 0, 7); ctx.stroke(); }
      ctx.strokeStyle = '#1a2d44'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(s.x, s.y - 2); ctx.lineTo(s.x, s.y - 6.5); ctx.stroke();
      ctx.fillStyle = COLORS[i]; ctx.beginPath(); ctx.arc(s.x, s.y - 6.8, 1, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1a2d44'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.arc(s.x, s.y, 3.1, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = COLORS[i]; ctx.beginPath(); ctx.arc(s.x, s.y, 2.4, 0, 7); ctx.fill();
      label(s.id, s.x, s.y + 0.1, { size: Math.max(11, 2.6 * cam.s), color: '#10233a', outline: 'rgba(255,255,255,0)', weight: 900 });
    });
    if (game.stage === 'solved') {
      const pulse = 1 + Math.sin(time * 4) * 0.12;
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(game.src.x, game.src.y, 5.4 * pulse, 0, 7); ctx.stroke();
      star(game.src.x, game.src.y, 4.6 * pulse, '#ff5a3c'); star(game.src.x, game.src.y, 2.6 * pulse, '#ffe08a');
      label(T('震央', 'Epicenter'), game.src.x, game.src.y + 8.5, { size: 15 });
    }
    if (game.stage === 'idle' || game.stage === 'listen') label('？', 50, 50, { size: 54 + Math.sin(time * 3) * 4, color: 'rgba(255,255,255,.9)', outline: 'rgba(10,30,60,.5)' });
    screen();
  }

  // 地震儀紙帶
  function wiggle(t, r, i) {
    let y = Math.sin(t * 23 + i * 2) * 0.5 + Math.sin(t * 11.3 + i) * 0.45;
    if (t > r.tp) { const u = t - r.tp; y += 6 * Math.exp(-u * 0.7) * Math.sin(u * 13); }
    if (t > r.ts) { const u = t - r.ts; y += 17 * Math.exp(-u * 0.28) * Math.sin(u * 7.5 + 1); }
    return y;
  }
  function drawStrips() {
    const now = game.stage === 'idle' ? 0 : game.stage === 'listen' ? game.t : AXIS;
    M.STATIONS.forEach((s, i) => {
      const el = $(`#seis-${i}`); if (!el) return;
      const w = el.clientWidth, h = el.clientHeight; if (!w) return;
      if (el.width !== Math.round(w * dpr)) { el.width = Math.round(w * dpr); el.height = Math.round(h * dpr); }
      const g = el.getContext('2d'), r = game.readings[i], X = (t) => (t / AXIS) * w;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1;
      for (let t = 0; t <= AXIS; t += 2) { g.beginPath(); g.moveTo(X(t), 0); g.lineTo(X(t), h); g.stroke(); }
      if (now > 0) {
        g.strokeStyle = '#e9f3ff'; g.lineWidth = 1.6; g.lineJoin = 'round'; g.beginPath();
        for (let x = 0; x <= X(Math.min(now, AXIS)); x += 1) g.lineTo(x, h / 2 + wiggle((x / w) * AXIS, r, i) * (h / 46));
        g.stroke();
        g.font = "800 12px system-ui, 'PingFang TC', sans-serif"; g.textBaseline = 'top';
        for (const [t, name, col] of [[r.tp, 'P', '#8fd0ff'], [r.ts, 'S', '#ff8f86']]) {
          if (now < t) continue;
          g.strokeStyle = col; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(X(t), 0); g.lineTo(X(t), h); g.stroke(); g.setLineDash([]);
          g.fillStyle = col; g.textAlign = 'left'; g.fillText(name, X(t) + 3, 2);
        }
        if (now >= r.ts) {
          g.strokeStyle = '#ffe08a'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(r.tp), h - 6); g.lineTo(X(r.ts), h - 6); g.moveTo(X(r.tp), h - 10); g.lineTo(X(r.tp), h - 2); g.moveTo(X(r.ts), h - 10); g.lineTo(X(r.ts), h - 2); g.stroke();
          g.fillStyle = '#ffe08a'; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText(T(`${r.gapShown.toFixed(1)} 秒`, `${r.gapShown.toFixed(1)} s`), (X(r.tp) + X(r.ts)) / 2, h - 10);
        }
        if (game.stage === 'listen') { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(X(now), 0, 1.5, h); }
      }
    });
  }

  // ---------- 流程 ----------
  function handlePos(i, turn = 0) {
    const s = M.STATIONS[i], a = Math.atan2(50 - s.y, 50 - s.x) + [0.5, -0.5, 0.35][i] + turn * [1, -1, 1][i], r = game.radii[i];
    return [s.x + Math.cos(a) * r, s.y + Math.sin(a) * r];
  }
  function startCase(fresh) {
    if (fresh) { game.src = M.newCase(); game.caseNo++; }
    game.readings = M.readings(game.src);
    Object.assign(game, { stage: 'idle', t: 0, radii: [14, 14, 14], locked: [false, false, false], replay: -1, helping: false, flash: [0, 0, 0] });
    stopRoar(); renderPanel();
  }
  function listen() { ac(); Object.assign(game, { stage: 'listen', t: 0 }); setRoar(0.12, 120, 0.4); renderPanel(); }
  function setRadius(i, r) {
    if (game.stage !== 'measure' || game.locked[i]) return;
    game.touched = true; game.radii[i] = clamp(r, 4, 95);
    if (Math.abs(game.radii[i] - game.readings[i].d) <= M.TOLERANCE) {
      game.radii[i] = game.readings[i].d; game.locked[i] = true; ding();
      if (game.locked.every(Boolean)) solve();
    }
    update();
  }
  function solve() {
    game.stage = 'solved'; game.helping = false; game.replay = 0; solved++;
    try { localStorage.setItem('kidsci-seisloc-solved', String(solved)); } catch { /* 存不了也沒關係 */ }
    boom(0.4); if (!reduce) shake = 0.3;
    floatText(T('找到了！', 'Found it!'), game.src.x, game.src.y - 12);
    renderPanel();
  }
  function step(dt) {
    shake = Math.max(0, shake - dt);
    game.flash = game.flash.map((f) => Math.max(0, f - dt * 1.6));
    if (game.stage === 'listen') {
      const before = game.t; game.t += dt * SPEED;
      game.readings.forEach((r, i) => {
        if (before < r.tp && game.t >= r.tp) { game.flash[i] = 1; game.flashKind[i] = 'p'; pop(900 + i * 120, 0.09); }
        if (before < r.ts && game.t >= r.ts) { game.flash[i] = 1; game.flashKind[i] = 's'; tone('sine', 110, 40, 0.5, 0.4); burst('lowpass', 500, 80, 0.7, 0.35); if (!reduce) shake = Math.max(shake, 0.22); }
      });
      if (game.t >= Math.max(...game.readings.map((r) => r.ts)) + 2.5) { game.stage = 'measure'; stopRoar(); renderPanel(); }
      update();
    }
    if (game.helping && game.stage === 'measure') {
      const i = game.locked.indexOf(false);
      if (i >= 0) { const d = game.readings[i].d, dir = Math.sign(d - game.radii[i]) || 1, next = game.radii[i] + dir * dt * 32; setRadius(i, dir > 0 ? Math.min(d, next) : Math.max(d, next)); }
    }
    if (game.replay >= 0) {
      const before = game.replay; game.replay += dt * SPEED;
      game.readings.forEach((r, i) => {
        if (before < r.tp && game.replay >= r.tp) { game.flash[i] = 1; game.flashKind[i] = 'p'; pop(900 + i * 120, 0.06); }
        if (before < r.ts && game.replay >= r.ts) { game.flash[i] = 1; game.flashKind[i] = 's'; tone('sine', 110, 40, 0.4, 0.25); }
      });
      if (M.VS * game.replay > 150) game.replay = -1;
    }
  }

  // ---------- 版面 ----------
  function talkText() {
    const n = game.locked.filter(Boolean).length;
    if (game.stage === 'idle') return T('島上發生地震了！可是<b>震央</b>（地震開始的地方）在哪裡？按下<b>接收地震波</b>，看看三個測站收到什麼。', 'An earthquake just shook the island! But where is the <b>epicenter</b>, the place it started? Press <b>Record the waves</b> and see what the three stations pick up.');
    if (game.stage === 'listen') return T('地震波有兩種：跑得快的 <b>P 波</b>先到，跑得慢的 <b>S 波</b>後到。就像先看到閃電、後聽到雷聲。', 'There are two kinds of waves: the fast <b>P wave</b> arrives first and the slow <b>S wave</b> comes later, just like seeing lightning before you hear thunder.');
    if (game.stage === 'solved') return T('<b>破案！</b>三個圈圈只會在一個地方相遇，那裡就是震央。地震學家就是這樣找到地震的！', '<b>Case closed!</b> Three circles can only meet in one place, and that is the epicenter. This is how seismologists find earthquakes!');
    if (n === 0) return T('S 波晚到越久，震央就越遠：每晚 1 秒，就遠 <b>8 公里</b>。把每個測站的圈圈<b>拉到正確的距離</b>！', 'The later the S wave, the farther the epicenter: each second of delay means <b>8 km</b>. <b>Drag each station\'s circle</b> out to the right distance!');
    if (n === 1) return T('震央就在這個圈圈上的<b>某個地方</b>，可是一個圈圈只知道多遠，不知道方向。再畫下一個！', 'The epicenter is <b>somewhere on this circle</b>. One circle tells you how far, but not which way. Draw the next one!');
    return T('兩個圈圈交在<b>兩個地方</b>，震央是其中一個。第三個測站會告訴我們答案！', 'Two circles cross at <b>two places</b>, and the epicenter is one of them. The third station will tell us which!');
  }
  function lineText(i) {
    const r = game.readings[i];
    if (game.stage === 'idle') return T('還沒收到地震波', 'No waves yet');
    if (game.stage === 'listen') return game.t < r.tp ? T('等待中……', 'Waiting…') : game.t < r.ts ? T('<b style="color:#8fd0ff">P 波</b>到了！', 'The <b style="color:#8fd0ff">P wave</b> is here!') : T(`<b style="color:#ff8f86">S 波</b>晚了 <b>${r.gapShown.toFixed(1)} 秒</b>`, `The <b style="color:#ff8f86">S wave</b> came <b>${r.gapShown.toFixed(1)} s</b> later`);
    if (game.locked[i]) return T(`✓ 晚 ${r.gapShown.toFixed(1)} 秒 × 8 ＝ <b>${r.kmShown} 公里</b>`, `✓ ${r.gapShown.toFixed(1)} s × 8 = <b>${r.kmShown} km</b>`);
    return T(`晚 ${r.gapShown.toFixed(1)} 秒 × 8 ＝ <b>${r.kmShown} 公里</b>　你的圈圈：${Math.round(game.radii[i])} 公里`, `${r.gapShown.toFixed(1)} s × 8 = <b>${r.kmShown} km</b>   Your circle: ${Math.round(game.radii[i])} km`);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id, measure = game.stage === 'measure';
    panel.innerHTML = `
      <div class="case"><span>🔍 ${T(`案件 #${game.caseNo}`, `Case #${game.caseNo}`)}</span><span>${T('已經破了', 'Solved')} <b>${solved}</b> ${T('案', solved === 1 ? 'case' : 'cases')} · <b>${L(RANKS[M.rank(solved)])}</b></span></div>
      <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
      ${game.stage === 'idle' ? `<button class="cta" id="go" type="button">📡 ${T('接收地震波', 'Record the waves')}</button>` : ''}
      ${game.stage === 'listen' ? `<button class="cta" type="button" disabled>${T('地震波傳過來了……', 'The waves are arriving…')}</button>` : ''}
      ${M.STATIONS.map((s, i) => `<div class="st" style="--c:${COLORS[i]}"><b class="tag">${s.id}</b><canvas class="seis" id="seis-${i}" role="img" aria-label="${T(`測站 ${s.id} 的地震儀`, `Seismograph at station ${s.id}`)}"></canvas>
        <p class="st-line" id="line-${i}"></p>
        <input type="range" id="r-${i}" min="5" max="90" step="1" aria-label="${T(`測站 ${s.id} 的圈圈有多大`, `Circle size for station ${s.id}`)}" ${measure ? '' : 'hidden'}></div>`).join('')}
      ${measure ? `<button class="ghost" id="help" type="button">🪄 ${T('幫我畫圈圈', 'Draw the circles for me')}</button>` : ''}
      ${game.stage === 'solved' ? `<button class="cta" id="next" type="button">🔍 ${T('下一個案件', 'Next case')}</button><button class="ghost" id="replay" type="button">▶ ${T('再看一次地震波怎麼跑', 'Watch the waves travel again')}</button>` : ''}`;
    $('#go')?.addEventListener('click', listen);
    $('#help')?.addEventListener('click', () => { ac(); game.helping = true; });
    $('#next')?.addEventListener('click', () => { ac(); startCase(true); });
    $('#replay')?.addEventListener('click', () => { ac(); game.replay = 0; });
    M.STATIONS.forEach((s, i) => { $(`#r-${i}`).oninput = (e) => { ac(); game.helping = false; setRadius(i, Number(e.target.value)); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    update();
  }
  function update() {
    if (!$('#talk')) return;
    const talk = talkText(); if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    M.STATIONS.forEach((s, i) => {
      const line = lineText(i), el = $(`#line-${i}`); if (el.innerHTML !== line) el.innerHTML = line;
      const slider = $(`#r-${i}`);
      if (document.activeElement !== slider) slider.value = Math.round(game.radii[i]);
      slider.disabled = game.locked[i];
      slider.setAttribute('aria-valuetext', T(`${Math.round(game.radii[i])} 公里`, `${Math.round(game.radii[i])} km`));
    });
    canvas?.setAttribute('aria-label', game.stage === 'solved'
      ? T('島的地圖：三個圈圈交會在震央。', 'Island map: the three circles meet at the epicenter.')
      : T(`島的地圖，有 A、B、C 三個測站。已經畫好 ${game.locked.filter(Boolean).length} 個圈圈。`, `Island map with stations A, B and C. ${game.locked.filter(Boolean).length} circles are in place.`));
  }
  function placeHandles() {
    const show = game.stage === 'measure', first = game.locked.indexOf(false);
    M.STATIONS.forEach((s, i) => {
      const el = $(`#h-${i}`); if (!el) return;
      el.hidden = !show || game.locked[i];
      if (el.hidden) return;
      const [x, y] = handlePos(i);
      el.style.left = `${sx(x)}px`; el.style.top = `${sy(y)}px`;
      el.classList.toggle('hint', !game.touched && i === first);
    });
  }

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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('地底偵探隊', 'Underground detectives')}</p>
          <h1>${T('地震偵探：找出<em>震央</em>', 'Earthquake detective: find the <em>epicenter</em>')}</h1>
          <p class="sub">${T('地震波會偷偷告訴你它從哪裡來。三個測站、三個圈圈，就能破案！', 'Earthquake waves quietly tell you where they came from. Three stations and three circles crack the case!')}</p>
        </section>
        <div class="lab">
          <section class="stage" aria-label="${T('地圖', 'Map')}">
            <canvas id="scene" role="img"></canvas>
            ${M.STATIONS.map((s, i) => `<button type="button" class="ring-handle" id="h-${i}" style="--c:${COLORS[i]}" aria-hidden="true" tabindex="-1" hidden>↔</button>`).join('')}
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('虛構的小島，不是真的地震', 'An invented island, not a real earthquake')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('地震偵探的三個步驟', 'Three steps of an earthquake detective')}</h2>
          <div class="steps">
            <article><div class="ico">🏃</div><h3>${T('P 波和 S 波賽跑', 'P and S waves race')}</h3><p>${T('地震一發生，兩種波同時出發。P 波每秒大約跑 6 公里，S 波只有 3.4 公里，所以 P 波一定先到。', 'When an earthquake starts, two kinds of waves set off together. P waves travel about 6 km a second and S waves only 3.4, so the P wave always wins.')}</p></article>
            <article><div class="ico">⏱️</div><h3>${T('晚幾秒，就知道多遠', 'The delay tells the distance')}</h3><p>${T('跑得越遠，S 波落後越多。就像打雷：閃電和雷聲隔越久，雷就離你越遠。每晚 1 秒大約是 8 公里。', 'The farther they travel, the more the S wave falls behind. It is like thunder: the longer after the lightning, the farther away. Each second of delay is about 8 km.')}</p></article>
            <article><div class="ico">⭕</div><h3>${T('三個圈圈，一個答案', 'Three circles, one answer')}</h3><p>${T('一個測站只知道多遠，所以是一個圈。兩個圈交在兩個點，三個圈只會交在一個點，那就是震央。', 'One station only knows how far, so it gives a circle. Two circles cross at two points. Three circles meet at just one, and that is the epicenter.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：P 波和 S 波怎麼幫科學家找到地震。', 'This experiment game goes with this episode of Science Good Listen: how P and S waves help scientists find earthquakes.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的火山島聽故事', 'Listen on Volcano Island')}</a><a class="link-btn alt" href="../plates/">${T('再玩：推一推板塊', 'Next: push the plates')}</a></div></div>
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
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    // 拉圈圈：把手離測站多遠，圈圈就多大
    M.STATIONS.forEach((s, i) => {
      const el = $(`#h-${i}`); let on = false;
      el.onpointerdown = (ev) => { ac(); on = true; game.helping = false; el.setPointerCapture(ev.pointerId); ev.preventDefault(); };
      el.onpointermove = (ev) => { if (!on) return; const r = canvas.getBoundingClientRect(); setRadius(i, Math.hypot((ev.clientX - r.left - cam.ox) / cam.s - s.x, (ev.clientY - r.top - cam.oy) / cam.s - s.y)); };
      el.onpointerup = el.onpointercancel = () => { on = false; };
    });
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) { step(dt); drawScene(); drawStrips(); placeHandles(); }
    requestAnimationFrame(frame);
  }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__seisloc = { game, setRadius, listen, startCase, handlePos, get solved() { return solved; }, get cam() { return cam; } };
})();
