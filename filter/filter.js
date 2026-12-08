'use strict';
// 鯨鯊：大嘴吸塵器（濾食）和星空密碼（用斑點認身分）。規則和數字來自 filter-model.js。
(() => {
  const C = window.CONFIG, M = window.FilterModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'feed';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const fmt = (n) => Math.round(n).toLocaleString(lang ? 'en-US' : 'zh-TW');

  // ---------- 狀態 ----------
  const YT = -108, YB = 168, SX = -70, SEA = -150;          // 鯨鯊能游的上下範圍、鯨鯊的位置、海面
  const feed = { y: 20, to: 20, open: false, jaw: 0, food: 0, plastic: 0, openT: 0, hits: 0, started: false, done: false, ship: null, shipIn: 9, note: '', noteT: 0, t: 0, flash: 0 };
  let bits = [], streams = [];
  const idg = { round: 0, stage: 'swim', r: null, photo: [], marks: [], cand: null, tried: [], t: 0, ok: false, swim: -300, note: '', wins: 0 };
  let found = [];
  try { found = JSON.parse(localStorage.getItem('kidsci-whaleshark-ids') || '[]').filter((k) => M.shark(k)); } catch { found = []; }
  let fresh = null;
  const FACTS = [
    ['斑點就像指紋：每一隻鯨鯊的圖樣都不一樣，長大了也不會變，所以一張照片就能認出牠。', 'Spots are like fingerprints: every whale shark has its own pattern and keeps it for life, so one photo is enough to know who it is.'],
    ['這個方法是跟天文學家借的！1986 年為了比對星空照片發明的演算法，2005 年被改來比對鯨鯊的斑點。', 'This method was borrowed from astronomers! An algorithm invented in 1986 to match photos of stars was adapted in 2005 to match whale shark spots.'],
    ['全世界的潛水客都可以上傳照片。靠著大家的照片，科學家已經認出好幾千隻鯨鯊，還知道牠們游去了哪裡。', 'Divers all over the world can upload photos. Thanks to them, scientists have identified thousands of whale sharks and learned where they travel.'],
    ['科學家拍的是左邊胸鰭上方、鰓後面那一塊。左右兩邊的圖樣不一樣，所以大家約好都拍同一邊。', 'Scientists photograph the patch behind the gills, above the left fin. The two sides have different patterns, so everyone agrees to use the same side.'],
    ['同一隻鯨鯊隔了好幾年、在幾千公里外又被拍到，科學家才知道牠們是環遊大海的旅行家。', 'When the same shark is photographed years later and thousands of kilometres away, scientists learn that whale sharks are ocean travellers.'],
  ];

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
  const VIEW = { feed: { x0: -300, x1: 300, y0: -215, y1: 215 }, id: { x0: -300, x1: 300, y0: -190, y1: 190 } };
  const view = { ...VIEW.feed };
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
  function world() { const j = shake > 0 ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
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
  function ocean(top) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#2f9bd6'); g.addColorStop(0.55, '#145a96'); g.addColorStop(1, '#0a2f5e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    if (top !== undefined) {
      ctx.fillStyle = '#bfe6f7'; ctx.fillRect(-2000, -2000, 4000, 2000 + top);
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      for (const [x, y, w] of [[-220, -196, 60], [120, -202, 76]]) { const cx = ((x + time * 5 + 500) % 1000) - 500; for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 4, 0.7], [0.5, 3, 0.75]]) { ctx.beginPath(); ctx.ellipse(cx + dx * w, y + dy, w * 0.5 * k, 9 * k, 0, 0, 7); ctx.fill(); } }
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); for (let x = -700; x <= 700; x += 12) ctx.lineTo(x, top + 2.2 * Math.sin(x * 0.045 + time * 2.2)); ctx.stroke();
    }
    // 陽光
    for (let i = 0; i < 5; i++) { const x = -260 + i * 130 + 30 * Math.sin(time * 0.3 + i); const gr = ctx.createLinearGradient(0, top ?? -200, 0, 200); gr.addColorStop(0, 'rgba(255,255,255,.13)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x - 14, top ?? -200); ctx.lineTo(x + 14, top ?? -200); ctx.lineTo(x - 30, 220); ctx.lineTo(x - 90, 220); ctx.fill(); }
  }
  // 鯨鯊（朝右，身長約 300）。jaw 0～1 是嘴巴張多大；mark 會框出科學家拍照的那一塊
  function shark(x, y, k, jaw, { mark = false } = {}) {
    const sway = Math.sin(time * 3.2) * 0.14;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    const body = () => { ctx.beginPath(); ctx.moveTo(150, -17); ctx.bezierCurveTo(120, -36, 70, -44, 10, -42); ctx.bezierCurveTo(-40, -40, -90, -22, -116, -9); ctx.lineTo(-116, 8); ctx.bezierCurveTo(-80, 24, -30, 36, 30, 36); ctx.bezierCurveTo(90, 36, 130, 28, 146, 12 + 15 * jaw); ctx.lineTo(126, 0); ctx.closePath(); };
    // 尾巴
    ctx.save(); ctx.translate(-110, 0); ctx.rotate(sway);
    ctx.fillStyle = '#3a5c7c'; ctx.beginPath(); ctx.moveTo(8, -9); ctx.quadraticCurveTo(-30, -30, -62, -76); ctx.quadraticCurveTo(-46, -22, -40, 0); ctx.quadraticCurveTo(-44, 22, -54, 44); ctx.quadraticCurveTo(-22, 22, 8, 8); ctx.fill();
    ctx.restore();
    // 鰭
    ctx.fillStyle = '#34536f';
    ctx.beginPath(); ctx.moveTo(18, -40); ctx.quadraticCurveTo(-8, -70, -34, -90); ctx.quadraticCurveTo(-34, -56, -44, -36); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-72, -24); ctx.lineTo(-92, -42); ctx.lineTo(-94, -18); ctx.fill();
    // 身體
    ctx.fillStyle = '#44688a'; body(); ctx.fill();
    ctx.save(); body(); ctx.clip();
    ctx.fillStyle = '#e9f0f4'; ctx.beginPath(); ctx.ellipse(30, 44, 150, 22, 0, 0, 7); ctx.fill();
    // 斑點和淡淡的直條紋
    ctx.fillStyle = 'rgba(226,238,246,.9)';
    for (let i = 0; i < 15; i++) for (let j = 0; j < 5; j++) { const px = 112 - i * 15 + (j % 2) * 7, py = -32 + j * 11 + 2 * Math.sin(i * 1.7 + j); if (py > 18 - Math.abs(px) * 0.02) continue; ctx.beginPath(); ctx.arc(px, py, 2.4 + ((i * 7 + j * 3) % 3) * 0.5, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(226,238,246,.28)'; ctx.lineWidth = 1.6; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.moveTo(104 - i * 15, -40); ctx.lineTo(100 - i * 15, 14); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(20,40,60,.35)'; ctx.lineWidth = 1.5; for (const yy of [-20, -6]) { ctx.beginPath(); ctx.moveTo(60, yy); ctx.quadraticCurveTo(-30, yy - 6, -112, yy * 0.3); ctx.stroke(); }
    ctx.restore();
    // 嘴巴：鯨鯊的嘴開在頭的最前面
    if (jaw > 0.03) { ctx.fillStyle = '#16283a'; ctx.beginPath(); ctx.moveTo(151, -16); ctx.lineTo(124, 0); ctx.lineTo(146, 12 + 15 * jaw); ctx.quadraticCurveTo(156, 0, 151, -16); ctx.fill(); ctx.strokeStyle = '#f2b6a8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(132, -3); ctx.lineTo(132, 6 + 8 * jaw); ctx.moveTo(138, -7); ctx.lineTo(138, 8 + 10 * jaw); ctx.stroke(); }
    else { ctx.strokeStyle = '#1d3145'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(150, -2); ctx.lineTo(128, 4); ctx.stroke(); }
    // 鰓裂、眼睛、胸鰭
    ctx.strokeStyle = '#1d3145'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(92 - i * 9, -16); ctx.quadraticCurveTo(86 - i * 9, 2, 92 - i * 9, 18); ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(120, -12, 4, 0, 7); ctx.fill(); ctx.fillStyle = '#0f1c2a'; ctx.beginPath(); ctx.arc(121, -12, 2.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#34536f'; ctx.beginPath(); ctx.moveTo(62, 24); ctx.quadraticCurveTo(40, 62, 14, 82); ctx.quadraticCurveTo(22, 46, 26, 28); ctx.fill();
    if (mark) { const a = 0.6 + 0.4 * Math.sin(time * 5); ctx.strokeStyle = `rgba(255,215,90,${a})`; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.strokeRect(2, -34, 50, 44); ctx.setLineDash([]); }
    ctx.restore();
  }

  // ---------- 大嘴吸塵器 ----------
  const depth = () => (feed.y - YT) / (YB - YT);
  const mouth = () => ({ x: SX + 148, y: feed.y + 3 });
  function spawn(x) {
    let y = 0; for (let i = 0; i < 12; i++) { y = rnd(SEA + 12, 210); if (Math.random() < M.planktonDensity((y - YT) / (YB - YT))) break; }
    const r = Math.random();
    bits.push({ x, y, w: rnd(6.28), kind: r < 0.075 ? 'x' : r < 0.3 ? 'k' : 'p', hue: Math.floor(rnd(4)) });
  }
  function seed() { bits = []; for (let i = 0; i < 46; i++) spawn(rnd(-320, 330)); }
  function toggleMouth() {
    if (feed.done) return;
    ac(); feed.open = !feed.open; feed.started = true;
    if (feed.open) { pop(240, 0.12); setRoar(0.1, 520, 0.3); } else { stopRoar(); pop(180, 0.08); }
    updateFeed();
  }
  const say = (k) => { feed.note = k; feed.noteT = 3.4; };
  function moveTo(y) { feed.to = clamp(y, YT, YB); feed.started = true; }
  function stepFeed(dt) {
    feed.t += dt; feed.noteT = Math.max(0, feed.noteT - dt); feed.flash = Math.max(0, feed.flash - dt * 2);
    feed.y += (feed.to - feed.y) * Math.min(1, dt * 3.2);
    feed.jaw += ((feed.open && !feed.done ? 1 : 0) - feed.jaw) * Math.min(1, dt * 9);
    const m = mouth(), sucking = feed.jaw > 0.5;
    if (sucking) { feed.openT += dt; if (Math.random() < dt * 26) streams.push({ x: SX + 92 - rnd(40), y: feed.y + rnd(-14, 16), a: 1 }); }
    for (const s of streams) { s.x -= 150 * dt; s.a -= dt * 1.5; }
    streams = streams.filter((s) => s.a > 0);
    if (Math.random() < dt * 7) spawn(330);
    for (const b of bits) {
      b.w += dt * 3; let vx = -95;
      const dx = b.x - m.x, dy = b.y - m.y;
      if (sucking && dx > -4 && dx < 90 && Math.abs(dy) < 16 + dx * 0.18) { b.y -= dy * Math.min(1, dt * 5); vx = -150; if (dx < 6 && Math.abs(dy) < 20) { b.gone = true; eat(b); } }
      b.x += vx * dt; if (b.x < -340) b.gone = true;
    }
    bits = bits.filter((b) => !b.gone);
    // 大船
    if (!feed.done && feed.started) {
      if (feed.ship) {
        const s = feed.ship; s.x -= 150 * dt;
        if (!s.hit && Math.abs(s.x - SX) < 150 && M.shipDanger(depth())) { s.hit = true; feed.hits++; feed.food = Math.max(0, feed.food - M.SHIP_HIT); feed.flash = 1; say('hit'); boom(0.55); if (!reduce) shake = 0.5; try { navigator.vibrate?.(120); } catch { /* 沒有震動也沒關係 */ } feed.to = Math.max(feed.to, YT + 90); }
        if (s.x < -520) feed.ship = null;
      } else { const before = feed.shipIn; feed.shipIn -= dt; if (before > 2.6 && feed.shipIn <= 2.6) { tone('sawtooth', 110, 104, 0.9, 0.16); say('ship'); } if (feed.shipIn <= 0) { feed.ship = { x: 520, hit: false }; feed.shipIn = rnd(11, 16); } }
    }
    updateFeed();
  }
  let lastPop = 0;
  function eat(b) {
    if (feed.done) return;
    if (b.kind === 'x') { feed.plastic++; say('plastic'); tone('square', 300, 200, 0.12, 0.1); return; }
    feed.food++; if (time - lastPop > 0.09) { lastPop = time; pop(520 + (feed.food % 6) * 55, 0.06); }
    if (feed.food >= M.TARGET) { feed.done = true; feed.open = false; stopRoar(); ding(); floatText(T('吃飽了！', 'Full!'), SX + 60, feed.y - 70); renderPanel(); }
  }
  function drawFeed() {
    ocean(SEA);
    // 浮游生物、小蝦、塑膠碎片
    for (const b of bits) {
      const y = b.y + Math.sin(b.w) * 2.5;
      if (b.kind === 'p') { ctx.fillStyle = 'rgba(205,255,190,.95)'; ctx.beginPath(); ctx.arc(b.x, y, 2.3, 0, 7); ctx.fill(); }
      else if (b.kind === 'k') { ctx.strokeStyle = '#ffb3a0'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(b.x, y, 3.4, 0.4, 3.6); ctx.stroke(); }
      else { ctx.save(); ctx.translate(b.x, y); ctx.rotate(b.w * 0.4); ctx.fillStyle = ['#ffffff', '#ff6b8a', '#ffd84a', '#7fe0ff'][b.hue]; ctx.fillRect(-3.4, -2.6, 6.8, 5.2); ctx.restore(); }
    }
    // 從鰓流出去的水
    ctx.strokeStyle = 'rgba(210,240,255,.7)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (const s of streams) { ctx.globalAlpha = s.a; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - 16, s.y + 1); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // 吸進嘴裡的水流
    if (feed.jaw > 0.5) { const m = mouth(); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.6; for (let i = 0; i < 5; i++) { const f = (time * 1.6 + i / 5) % 1, yy = (i - 2) * 16 * f; ctx.beginPath(); ctx.moveTo(m.x + 86 * f + 6, m.y + yy); ctx.lineTo(m.x + 86 * f - 8, m.y + yy * 0.8); ctx.stroke(); } }
    if (feed.flash > 0 && Math.floor(feed.flash * 10) % 2) ctx.globalAlpha = 0.45;
    shark(SX, feed.y, 1, feed.jaw);
    ctx.globalAlpha = 1;
    // 船
    if (feed.ship) {
      const x = feed.ship.x;
      ctx.fillStyle = '#b5352b'; ctx.beginPath(); ctx.moveTo(x - 170, SEA); ctx.lineTo(x - 150, SEA + 34); ctx.lineTo(x + 150, SEA + 34); ctx.lineTo(x + 168, SEA); ctx.fill();
      ctx.fillStyle = '#23344f'; ctx.fillRect(x - 176, SEA - 30, 350, 30); ctx.fillStyle = '#f2ede2'; ctx.fillRect(x - 20, SEA - 62, 110, 32);
      ctx.fillStyle = '#8b98a6'; ctx.beginPath(); ctx.arc(x + 158, SEA + 26, 9, 0, 7); ctx.fill();
    } else if (feed.shipIn < 2.6 && feed.started && !feed.done) label(T('🚢 大船要來了！往下潛', '🚢 Ship coming! Dive down'), 190, SEA + 22, { size: 14, color: '#ffe08a' });
    // 深度提示
    label(T('↓ 海面附近浮游生物最多', '↓ Most plankton is near the surface'), -292, SEA - 16, { size: 12.5, align: 'left', color: '#123a5c', outline: 'rgba(255,255,255,.8)' });
    label(T('越深越少', 'Fewer deeper down'), -292, cw < 360 ? Math.min(200, (ch - 36 - cam.oy) / cam.s) : 200, { size: 12.5, align: 'left', color: '#9fc3de' }); // 很窄（iPhone SE）：不要壓到下面的說明字
    if (feed.jaw > 0.5) { label(T('水從鰓流出去', 'Water leaves through the gills'), SX + 4, feed.y + 62, { size: 12.5 }); label(T('食物留在嘴裡', 'Food stays inside'), SX + 168, feed.y - 36, { size: 12.5 }); }
    if (!feed.started) { const t = (time * 0.8) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '40px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', SX + 30, feed.y - 60 + (t - 0.5) * 70); ctx.globalAlpha = 1; }
  }

  // ---------- 星空密碼 ----------
  const PL = { x: -150, y: 12 }, PR = { x: 150, y: 12 }, HALF = 118, U = 100;
  function newRound() {
    Object.assign(idg, { r: M.round(idg.round, Math.random, found), marks: [], cand: null, tried: [], t: 0, ok: false, note: '', stage: 'swim', swim: -300 });
    idg.photo = M.photo(idg.r.target, idg.r); fresh = null; renderPanel();
  }
  function snap() {
    if (idg.stage !== 'swim') return;
    ac(); burst('highpass', 3000, 1200, 0.12, 0.25); idg.flash = 1; idg.stage = 'mark'; renderPanel();
  }
  function markAt(wx, wy) {
    if (idg.stage !== 'mark') return;
    let best = null, bd = 26;
    idg.photo.forEach((p, k) => { const d = Math.hypot(PL.x + p.x * U - wx, PL.y + p.y * U - wy); if (d < bd) { bd = d; best = k; } });
    if (best === null) return;
    ac();
    if (idg.photo[best].i >= 3) { idg.note = 'small'; tone('sine', 300, 240, 0.15, 0.1); renderPanel(); return; }
    if (!idg.marks.includes(best)) { idg.marks.push(best); pop(600 + idg.marks.length * 120, 0.1); idg.note = ''; }
    if (idg.marks.length === 3) { idg.stage = 'pick'; ding(); }
    renderPanel();
  }
  function autoMark() { if (idg.stage !== 'mark') return; ac(); idg.marks = idg.photo.map((p, k) => (p.i < 3 ? k : -1)).filter((k) => k >= 0); idg.stage = 'pick'; ding(); renderPanel(); }
  function pick(id) { if (idg.stage !== 'pick' || idg.tried.includes(id)) return; ac(); idg.cand = id; pop(500, 0.08); renderPanel(); }
  function check() {
    if (idg.stage !== 'pick' || !idg.cand) return;
    ac(); idg.stage = 'check'; idg.t = 0; idg.ok = M.sameShark(idg.cand, idg.photo); tone('sine', 300, 700, 1.1, 0.1); renderPanel();
  }
  function stepId(dt) {
    idg.flash = Math.max(0, (idg.flash || 0) - dt * 2.5);
    if (idg.stage === 'swim') { idg.swim += 70 * dt; if (idg.swim > 470) idg.swim = -470; }
    if (idg.stage === 'check') {
      idg.t += dt / 1.5;
      if (idg.t >= 1.25) {
        if (idg.ok) {
          idg.stage = 'result'; idg.wins++;
          if (!found.includes(idg.cand)) { found.push(idg.cand); fresh = idg.cand; try { localStorage.setItem('kidsci-whaleshark-ids', JSON.stringify(found)); } catch { /* 存不了也沒關係 */ } }
          ding(); floatText(T('配對成功！', "It's a match!"), 0, -150);
        } else { idg.tried.push(idg.cand); idg.cand = null; idg.stage = 'pick'; idg.note = 'wrong'; tone('square', 200, 120, 0.25, 0.14); if (!reduce) shake = 0.2; }
        renderPanel();
      }
    }
  }
  function skin(c, spots, { tri = null, color = '#ffd75a', rot = 0, dim = false, blur = false } = {}) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(c.x - HALF, c.y - HALF, HALF * 2, HALF * 2, 18); ctx.clip();
    const g = ctx.createLinearGradient(c.x, c.y - HALF, c.x, c.y + HALF); g.addColorStop(0, '#3b5f80'); g.addColorStop(1, '#2c4a66'); ctx.fillStyle = g; ctx.fillRect(c.x - HALF, c.y - HALF, HALF * 2, HALF * 2);
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(rot); ctx.strokeStyle = 'rgba(226,238,246,.13)'; ctx.lineWidth = 3; for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(i * 36, -260); ctx.lineTo(i * 36, 260); ctx.stroke(); } ctx.restore();
    if (blur) ctx.filter = 'blur(1.2px)';
    for (const p of spots) { ctx.fillStyle = dim ? 'rgba(226,238,246,.55)' : '#e6f0f6'; ctx.beginPath(); ctx.arc(c.x + p.x * U, c.y + p.y * U, p.r * U, 0, 7); ctx.fill(); }
    ctx.filter = 'none';
    ctx.restore();
    ctx.strokeStyle = '#ffffff55'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(c.x - HALF, c.y - HALF, HALF * 2, HALF * 2, 18); ctx.stroke();
    if (tri && tri.length > 1) triangle(tri.map((p) => ({ x: c.x + p.x * U, y: c.y + p.y * U })), color, tri.length === 3);
  }
  function triangle(pts, color, closed, width = 3) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round';
    ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); if (closed) ctx.closePath(); ctx.stroke();
    for (const p of pts) { ctx.beginPath(); ctx.arc(p.x, p.y, 13, 0, 7); ctx.stroke(); }
  }
  function drawId() {
    ocean();
    if (idg.stage === 'swim') {
      shark(idg.swim, 10 + Math.sin(time * 0.9) * 10, 1.25, 0, { mark: true });
      label(T('每隻鯨鯊身上的斑點都不一樣', "Every whale shark's spots are different"), 0, -160, { size: 15 });
      label(T('黃色框框：科學家拍的就是這一塊', 'Yellow box: the patch scientists photograph'), 0, 165, { size: 13, color: '#ffe08a' });
    } else {
      const marked = idg.marks.map((k) => idg.photo[k]);
      skin(PL, idg.photo, { tri: marked, rot: idg.r.rot, blur: idg.r.drop > 0 });
      label(T('📸 你拍的照片', '📸 Your photo'), PL.x, PL.y - HALF - 16, { size: 14 });
      if (idg.r.drop > 0) label(T('（有點糊，少了幾顆小斑點）', '(a bit blurry, some small spots missing)'), PL.x, PL.y + HALF + 16, { size: 12, color: '#c6d3e0' });
      if (idg.stage === 'mark') for (const p of idg.photo) if (p.i < 3 && !marked.includes(p) && idg.note === 'small') { ctx.strokeStyle = `rgba(255,215,90,${0.5 + 0.5 * Math.sin(time * 6)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(PL.x + p.x * U, PL.y + p.y * U, p.r * U + 7, 0, 7); ctx.stroke(); }
      const cand = idg.cand && M.shark(idg.cand);
      if (cand) {
        const tri = M.big3(cand.spots);
        skin(PR, cand.spots, { tri: idg.stage === 'check' || idg.stage === 'result' ? null : tri, color: '#7fe0ff' });
        label(T(`🗂️ 資料庫：${cand.name[0]}`, `🗂️ Database: ${cand.name[1]}`), PR.x, PR.y - HALF - 16, { size: 14 });
        if (idg.stage === 'check' || idg.stage === 'result') {
          // 把資料庫的三角形轉一轉、縮一縮，疊到照片上
          const f = M.fit(tri, marked), t = idg.stage === 'result' ? 1 : ease(clamp(idg.t, 0, 1));
          const pts = tri.map((p) => { const q = f.map(p); return { x: mix(PR.x + p.x * U, PL.x + q.x * U, t), y: mix(PR.y + p.y * U, PL.y + q.y * U, t) }; });
          const end = idg.stage === 'result' || idg.t >= 1;
          triangle(pts, end ? (idg.ok ? '#7dffb0' : '#ff7a6b') : '#7fe0ff', true, end ? 5 : 3.5);
        }
      } else {
        ctx.strokeStyle = '#ffffff44'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.roundRect(PR.x - HALF, PR.y - HALF, HALF * 2, HALF * 2, 18); ctx.stroke(); ctx.setLineDash([]);
        label(idg.stage === 'mark' ? T('先圈出三顆最大的斑點', 'First circle the three biggest spots') : T('選一隻來比對', 'Choose one to compare'), PR.x, PR.y, { size: 14, color: '#c6d3e0' });
      }
    }
    if (idg.flash > 0) { screen(); ctx.fillStyle = `rgba(255,255,255,${idg.flash})`; ctx.fillRect(0, 0, cw, ch); world(); }
  }
  function thumb(cv, id) {
    const c = cv.getContext('2d'), s = cv.width, sp = M.shark(id).spots, u = s * 0.44;
    c.fillStyle = '#35587a'; c.fillRect(0, 0, s, s); c.fillStyle = '#e6f0f6';
    for (const p of sp) { c.beginPath(); c.arc(s / 2 + p.x * u, s / 2 + p.y * u, p.r * u, 0, 7); c.fill(); }
    c.strokeStyle = '#7fe0ff'; c.lineWidth = s / 40; c.lineJoin = 'round'; c.beginPath(); M.big3(sp).forEach((p, i) => (i ? c.lineTo(s / 2 + p.x * u, s / 2 + p.y * u) : c.moveTo(s / 2 + p.x * u, s / 2 + p.y * u))); c.closePath(); c.stroke();
  }

  // ---------- 版面 ----------
  function feedTalk() {
    if (feed.done) { const k = M.plasticNote(feed.plastic); return T(`吃飽了！你濾過了 <b>${fmt(M.litres(feed.openT))} 公升</b>海水。${k === 'none' ? '而且一片塑膠都沒吃到，太厲害了！' : `可是也吃進了 <b>${feed.plastic} 片塑膠</b>。鯨鯊沒辦法把塑膠挑出來，所以海裡的垃圾對牠們很危險。`}`, `Full! You filtered <b>${fmt(M.litres(feed.openT))} litres</b> of seawater. ${k === 'none' ? 'And not a single piece of plastic. Amazing!' : `But you also swallowed <b>${feed.plastic} pieces of plastic</b>. A whale shark cannot pick plastic out, so rubbish in the sea is dangerous for them.`}`); }
    if (feed.noteT > 0 && feed.note === 'hit') return T('<b>被大船撞到了！</b>鯨鯊常在海面吃東西，所以最怕大船。聽到汽笛聲就往下潛。', '<b>Hit by a ship!</b> Whale sharks often feed at the surface, so big ships are their worst danger. Dive when you hear the horn.');
    if (feed.noteT > 0 && feed.note === 'ship') return T('<b>大船要來了！</b>快往下潛，等船過了再上來。', '<b>A ship is coming!</b> Dive now and come back up when it has passed.');
    if (feed.noteT > 0 && feed.note === 'plastic') return T('糟糕，<b>吃到塑膠碎片</b>了。看到彩色的方塊，先把嘴巴閉上。', 'Oh no, <b>you swallowed a bit of plastic</b>. When you see coloured squares, shut your mouth first.');
    if (!feed.started) return T('鯨鯊是世界上最大的魚，可是牠不咬人，只吃小小的浮游生物。<b>在畫面上下拖動</b>讓牠游，再<b>張開大嘴</b>！', 'The whale shark is the biggest fish in the world, but it does not bite. It only eats tiny plankton. <b>Drag up and down</b> to swim, then <b>open wide</b>!');
    if (!feed.open) return T('<b>張開大嘴</b>，一邊游一邊把海水吸進來。', '<b>Open wide</b> and suck in seawater as you swim.');
    if (depth() > 0.62) return T('這裡好深，浮游生物很少。<b>往上游</b>一點，靠近海面才吃得飽。', 'It is deep here and there is little plankton. <b>Swim up</b> near the surface to eat well.');
    return T('看！海水從<b>鰓</b>流出去，小蝦和浮游生物被濾墊留下來。綠點和小蝦可以吃，<b>彩色方塊是塑膠</b>。', 'Look! The water flows out through the <b>gills</b>, and the filter pads keep the shrimp and plankton. Green dots and shrimp are food. <b>Coloured squares are plastic</b>.');
  }
  function idTalk() {
    const n = M.shark(idg.r.target).name;
    if (idg.stage === 'swim') return T('一隻鯨鯊游過來了！牠是誰呢？<b>拍下牠身上的斑點</b>，回去查資料庫。', 'A whale shark is swimming by! Who is it? <b>Photograph its spots</b> and check the database.');
    if (idg.stage === 'mark') return idg.note === 'small' ? T('那顆比較小。找<b>最大的三顆</b>斑點，像找最亮的星星一樣。', 'That one is small. Find the <b>three biggest</b> spots, like picking the brightest stars.') : T(`天文學家認星星的方法：找最亮的幾顆，連成<b>三角形</b>。在照片上<b>點三顆最大的斑點</b>（${idg.marks.length}／3）。`, `How astronomers know the stars: pick the brightest ones and join them into a <b>triangle</b>. <b>Tap the three biggest spots</b> on the photo (${idg.marks.length}/3).`);
    if (idg.stage === 'pick') return idg.note === 'wrong' ? T('<b>對不上！</b>最長的邊對齊了，第三個角卻跑到別的地方。換一隻試試。', '<b>No match!</b> The longest side lines up, but the third corner lands somewhere else. Try another one.') : T('照片可能<b>轉了方向</b>、拍得比較近或比較遠，可是三角形的<b>形狀不會變</b>。資料庫裡哪一隻的三角形形狀一樣？', 'The photo may be <b>turned</b>, or taken from nearer or farther away, but the triangle keeps its <b>shape</b>. Which shark in the database has the same triangle?');
    if (idg.stage === 'check') return T('把資料庫的三角形轉一轉、縮一縮，疊到照片上……', 'Turning and resizing the database triangle to lay it over the photo…');
    return found.length >= M.SHARKS.length ? T(`是<b>${n[0]}</b>！資料庫裡的五隻鯨鯊你全都認出來了，你是鯨鯊偵探！`, `It is <b>${n[1]}</b>! You have identified all five sharks in the database. You are a whale shark detective!`) : T(`三個角都對上了，牠是<b>${n[0]}</b>！`, `All three corners match. It is <b>${n[1]}</b>!`);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'feed') {
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${feed.done ? `<button class="cta next" id="next" type="button">${T('下一步：用斑點認出牠是誰 →', 'Next: tell who it is by its spots →')}</button><button class="ghost" id="feed-again" type="button">⟲ ${T('再吃一次', 'Feed again')}</button>`
    : `<button class="cta" id="mouth" type="button"></button><div class="pair"><button class="ghost" id="up" type="button">▲ ${T('往上游', 'Swim up')}</button><button class="ghost" id="down" type="button">▼ ${T('往下潛', 'Dive')}</button></div>`}
        <div class="meters">
          <div class="meter"><span>${T('吃到的食物', 'Food eaten')}</span><b id="m-food"></b><span class="bar"><i id="m-foodbar"></i></span></div>
          <div class="meter"><span>${T('濾過的海水', 'Seawater filtered')}</span><b id="m-water"></b></div>
          <div class="meter"><span>${T('吃到的塑膠', 'Plastic swallowed')}</span><b id="m-plastic"></b></div>
          <div class="meter"><span>${T('被船撞到', 'Ship hits')}</span><b id="m-hits"></b></div>
        </div>
        <p class="fact">💡 ${T(`真的鯨鯊（6 公尺長）吃東西時，每秒大約濾過 ${M.FLOW_LPS} 公升海水，大約 ${M.poolHours().toFixed(0)} 小時就能濾完一座奧運泳池。`, `A real whale shark (6 m long) filters about ${M.FLOW_LPS} litres of seawater every second while feeding, enough to filter an Olympic pool in about ${M.poolHours().toFixed(0)} hours.`)}</p>`;
      $('#mouth')?.addEventListener('click', toggleMouth);
      $('#up')?.addEventListener('click', () => moveTo(feed.to - 60));
      $('#down')?.addEventListener('click', () => moveTo(feed.to + 60));
      $('#next')?.addEventListener('click', () => setTab('id'));
      $('#feed-again')?.addEventListener('click', () => { Object.assign(feed, { food: 0, plastic: 0, openT: 0, hits: 0, started: false, done: false, ship: null, shipIn: 9, noteT: 0, open: false }); seed(); renderPanel(); });
      feedKey = ''; updateFeed();
    } else {
      const result = idg.stage === 'result', s = M.shark(idg.r.target), all = found.length >= M.SHARKS.length;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${idTalk()}</p></div>
        ${idg.stage === 'swim' ? `<button class="cta" id="snap" type="button">📸 ${T('拍下牠的斑點', 'Photograph its spots')}</button>` : ''}
        ${idg.stage === 'mark' ? `<button class="ghost" id="auto" type="button">✨ ${T('幫我圈出最大的三顆', 'Circle the three biggest for me')}</button>` : ''}
        ${idg.stage === 'pick' || idg.stage === 'check' ? `<div class="cands" role="group" aria-label="${T('資料庫裡的鯨鯊', 'Sharks in the database')}">${idg.r.candidates.map((id) => `<button type="button" data-cand="${id}" class="${idg.cand === id ? 'on' : ''}${idg.tried.includes(id) ? ' tried' : ''}" aria-pressed="${idg.cand === id}" ${idg.tried.includes(id) || idg.stage === 'check' ? 'disabled' : ''}><canvas width="160" height="160" aria-hidden="true"></canvas><span>${L(M.shark(id).name)}${idg.tried.includes(id) ? ' ✗' : ''}</span></button>`).join('')}</div>
          <button class="cta" id="check" type="button" ${idg.cand && idg.stage === 'pick' ? '' : 'disabled'}>${idg.stage === 'check' ? T('比對中……', 'Comparing…') : T('🔺 就是牠！把三角形疊上去', '🔺 This one! Lay the triangle over')}</button>` : ''}
        ${result ? `<div class="result"><div class="head"><span class="big">🦈</span><h3>${T(`牠是${s.name[0]}！`, `It is ${s.name[1]}!`)}${fresh === s.id ? `<span class="new">${T('新認識！', 'New friend!')}</span>` : ''}<small>${T('用三角形認出來的', 'Identified by its triangle')}</small></h3></div>
          <p class="real">📍 ${L(FACTS[(idg.wins - 1) % FACTS.length])}</p></div>
          <button class="cta" id="again" type="button">🤿 ${all ? T('再認一隻', 'Identify another') : T('下一隻鯨鯊', 'Next whale shark')}</button>` : ''}
        <div class="dex"><h3>${T('我認得的鯨鯊', 'Whale sharks I know')}<span>${found.length} / ${M.SHARKS.length}</span></h3>
          <div class="row five">${M.SHARKS.map((p) => `<div class="${found.includes(p.id) ? 'got' : 'locked'}${fresh === p.id ? ' fresh' : ''}"><span class="big">${found.includes(p.id) ? '🦈' : '❔'}</span><span>${found.includes(p.id) ? L(p.name) : '？'}</span></div>`).join('')}</div>
          <p class="dex-hint">${T('這五隻鯨鯊和牠們的名字是為了這個遊戲編出來的。', 'These five sharks and their names were made up for this game.')}</p></div>`;
      $('#snap')?.addEventListener('click', snap);
      $('#auto')?.addEventListener('click', autoMark);
      $('#check')?.addEventListener('click', check);
      $('#again')?.addEventListener('click', () => { idg.round++; newRound(); });
      panel.querySelectorAll('[data-cand]').forEach((b) => { thumb(b.querySelector('canvas'), b.dataset.cand); b.onclick = () => pick(b.dataset.cand); });
      canvas?.setAttribute('aria-label', idg.stage === 'swim' ? T('一隻鯨鯊游過，黃色框框標出要拍照的斑點。', 'A whale shark swims by, with a yellow box around the spots to photograph.') : T('左邊是你拍的斑點照片，右邊是資料庫裡選到的鯨鯊。', 'Left: your photo of the spots. Right: the shark chosen from the database.'));
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let feedKey = '';
  function updateFeed() {
    if (tab !== 'feed' || !$('#m-food')) return;
    const talk = feedTalk(), key = `${talk}|${feed.food}|${Math.floor(feed.openT * 4)}|${feed.plastic}|${feed.hits}|${feed.open}|${feed.shipIn < 2.6}`;
    if (key === feedKey) return; feedKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#m-food').innerHTML = `${feed.food} <small>/ ${M.TARGET}</small>`;
    $('#m-foodbar').style.width = `${(feed.food / M.TARGET) * 100}%`;
    $('#m-water').innerHTML = `${fmt(M.litres(feed.openT))} <small>${T('公升', 'L')}</small>`;
    $('#m-plastic').innerHTML = `${feed.plastic} <small>${T('片', 'pcs')}</small>`;
    $('#m-plastic').style.color = feed.plastic ? '#ff8f7d' : '';
    $('#m-hits').innerHTML = `${feed.hits} <small>${T('次', 'times')}</small>`;
    const b = $('#mouth');
    if (b) { b.textContent = feed.open ? T('😶 閉上嘴巴', '😶 Shut your mouth') : T('😮 張開大嘴', '😮 Open wide'); b.setAttribute('aria-pressed', feed.open); b.classList.toggle('alert', !feed.ship && feed.shipIn < 2.6 && M.shipDanger(depth())); }
    canvas?.setAttribute('aria-label', T(`鯨鯊在海裡游，嘴巴${feed.open ? '張開' : '閉著'}，吃到 ${feed.food} 份食物、${feed.plastic} 片塑膠。`, `A whale shark swimming with its mouth ${feed.open ? 'open' : 'shut'}: ${feed.food} food, ${feed.plastic} plastic.`));
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); feed.open = false; $('#float').replaceChildren();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'feed' ? 'none' : 'manipulation';
    if (tab === 'id' && !idg.r) newRound(); else renderPanel();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('海洋裡的溫柔巨人', 'The gentle giant of the sea')}</p>
          <h1>${T('鯨鯊的<em>大嘴</em>和<em>星空密碼</em>', "The whale shark's <em>giant mouth</em> and <em>star code</em>")}</h1>
          <p class="sub">${T('世界上最大的魚只吃小小的浮游生物，身上還有一片誰都不一樣的星空。', 'The biggest fish in the world eats only tiny plankton, and wears a starry sky that no other shark has.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="feed" aria-selected="${tab === 'feed'}"><span class="n">1</span><span class="t">😮 ${T('大嘴吸塵器', 'The giant vacuum')}<small>${T('張嘴濾海水、躲大船', 'Filter the sea, dodge the ships')}</small></span></button>
          <button type="button" role="tab" data-tab="id" aria-selected="${tab === 'id'}"><span class="n">2</span><span class="t">✨ ${T('星空密碼', 'The star code')}<small>${T('用斑點認出牠是誰', 'Tell who it is by its spots')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('海裡', 'Under the sea')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('鯨鯊的三個祕密', 'Three whale shark secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🚌</div><h3>${T('最大的魚，吃最小的東西', 'The biggest fish eats the smallest food')}</h3><p>${T('鯨鯊可以長得比公車還長，可是牠是鯊魚、不是鯨魚，也不咬人。牠張開大嘴，用 20 片濾墊把海水裡的浮游生物、小蝦和魚卵留下來。', 'A whale shark can grow longer than a bus, yet it is a shark, not a whale, and it does not bite. It opens wide and uses 20 filter pads to keep the plankton, shrimp and fish eggs from the seawater.')}</p></article>
            <article><div class="ico">✨</div><h3>${T('身上的星空就是身分證', 'Its starry skin is its ID card')}</h3><p>${T('每隻鯨鯊的斑點都不一樣。科學家借用天文學家比對星空的方法，把斑點連成三角形，就能從照片認出同一隻鯨鯊，知道牠游了多遠。', 'Every whale shark has different spots. Scientists borrowed the way astronomers match star photos: join the spots into triangles, and a photo tells you which shark it is and how far it has travelled.')}</p></article>
            <article><div class="ico">🛟</div><h3>${T('溫柔巨人需要保護', 'A gentle giant that needs protecting')}</h3><p>${T('鯨鯊常在海面吃東西，容易被大船撞到，也會把塑膠吃下肚。台灣以前叫牠「豆腐鯊」，2008 年起全面禁止捕捉。1995 年在台東發現一隻肚子裡有 304 隻寶寶的鯨鯊媽媽，大家才知道牠是在肚子裡孵蛋、直接生小鯊魚。', 'Whale sharks often feed at the surface, where ships can hit them, and they swallow plastic too. In Taiwan, where it was once called the “tofu shark”, catching them has been banned since 2008. In 1995 a mother carrying 304 babies was found off Taitung, which showed that whale shark eggs hatch inside the mother and the pups are born live.')}</p></article>
          </div>
          <p class="more">${T('想挑戰進階版嗎？', 'Want a harder challenge?')} <a href="../spotid/">${T('斑點配對工作台：照片歪了、糊了還認得出來嗎？', 'Spot matching workbench: can you still match a tilted or blurry photo?')}</a></p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：水下超級吸塵器、星空密碼、環遊世界的旅行，還有像金剛狼一樣的再生能力。', 'This experiment game goes with this episode of Science Good Listen: the underwater vacuum, the star code, round-the-world journeys and Wolverine-like healing.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的深海島聽故事', 'Listen on Deep Sea Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); feedKey = '';
    canvas.style.touchAction = tab === 'feed' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) { pop(600, 0.1); if (feed.open && tab === 'feed') setRoar(0.1, 520, 0.3); } };
    let dragging = false;
    canvas.onpointerdown = (e) => { const [x, y] = toWorld(e); if (tab === 'feed') { dragging = true; canvas.setPointerCapture(e.pointerId); ac(); moveTo(y); } else markAt(x, y); };
    canvas.onpointermove = (e) => { if (dragging && tab === 'feed') moveTo(toWorld(e)[1]); };
    canvas.onpointerup = canvas.onpointercancel = () => { dragging = false; };
    canvas.onkeydown = (e) => { if (tab !== 'feed') return; if (e.key === 'ArrowUp') { moveTo(feed.to - 40); e.preventDefault(); } else if (e.key === 'ArrowDown') { moveTo(feed.to + 40); e.preventDefault(); } else if (e.key === ' ' || e.key === 'Enter') { toggleMouth(); e.preventDefault(); } };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    requestAnimationFrame(frame);   // 先排好下一格：這一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'feed') { stepFeed(dt); drawFeed(); } else { stepId(dt); drawId(); }
      screen();
    }
  }
  seed();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__whaleshark = { feed, idg, toggleMouth, moveTo, setTab, snap, autoMark, markAt, pick, check, newRound, PL, U, get found() { return found; }, get cam() { return cam; }, depth };
})();
