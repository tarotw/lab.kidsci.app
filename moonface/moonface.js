'use strict';
// 月亮變臉秀——拖著月亮繞地球收集月相，再用轉盤讓月亮自轉、守住永遠看不到的背面。規則和數字來自 moonface-model.js。
(() => {
  const C = window.CONFIG, M = window.MoonfaceModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'phase';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const TAU = Math.PI * 2, D = M.D;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const fmt1 = (n) => (Math.round(n * 10) / 10).toFixed(1);

  // ---------- 文字：八種月相 ----------
  const PH = {
    new: { name: ['新月', 'New Moon'], fact: ['亮的那一半整個背對地球，所以<b>幾乎看不到</b>。這時候月亮和太陽一起待在白天的天空。', 'The lit half faces completely away from Earth, so we <b>can hardly see it</b>. It is up in the daytime sky with the Sun.'] },
    wxc: { name: ['眉月', 'Waxing crescent'], fact: ['彎彎細細的，<b>亮在右邊</b>（台灣看到的樣子）。太陽下山後，在西邊的天空找得到它。', 'Thin and curved, <b>lit on the right</b> (as seen from Taiwan). Look for it in the western sky after sunset.'] },
    fq: { name: ['上弦月', 'First quarter'], fact: ['<b>右邊一半亮</b>。月亮已經繞了大約四分之一圈，差不多是第 7 天。', '<b>The right half is lit.</b> The Moon has gone about a quarter of the way round, around day 7.'] },
    wxg: { name: ['盈凸月', 'Waxing gibbous'], fact: ['比一半還胖！朝著地球的那一半，亮的地方<b>一天比一天多</b>。', 'Fatter than half! <b>More and more</b> of the half facing Earth is lit each day.'] },
    full: { name: ['滿月', 'Full Moon'], fact: ['月亮和太陽在地球的<b>兩邊</b>，亮的那一半整個朝著我們。太陽下山時，它剛好從東邊升起。', 'The Moon and the Sun are on <b>opposite sides</b> of Earth, so the whole lit half faces us. It rises in the east just as the Sun sets.'] },
    wng: { name: ['虧凸月', 'Waning gibbous'], fact: ['開始變瘦了，<b>亮的那邊換到左邊</b>。', 'It starts to shrink, and <b>the bright side moves to the left</b>.'] },
    lq: { name: ['下弦月', 'Last quarter'], fact: ['<b>左邊一半亮</b>。它常常半夜才升起，早上上學時還掛在天上。', '<b>The left half is lit.</b> It often rises around midnight and is still up in the morning.'] },
    wnc: { name: ['殘月', 'Waning crescent'], fact: ['細細的，<b>亮在左邊</b>。清晨太陽出來以前，在東邊的天空。再過幾天又是新月了！', 'Thin and <b>lit on the left</b>, in the eastern sky before sunrise. In a few days it will be a new Moon again!'] },
  };
  const QUIZ = [0, 90, 180, 270];

  // ---------- 狀態 ----------
  let album = load('kidsci-moonface-album', []); if (!Array.isArray(album)) album = []; album = album.filter((k) => PH[k]);
  let guessed = load('kidsci-moonface-guess', false) === true;
  let results = load('kidsci-moonface-spins', []); if (!Array.isArray(results)) results = []; results = results.filter((k) => ['slow', 'fast', 'lock'].includes(k));
  const ph = { e: 30 * D, anim: null, wrong: [], lastMove: -9, note: '', noteT: 0, fresh: null, flash: 0, touched: false, tick: 0 };
  const sp = { stage: 'ready', e: 0, spin: 0, out: null, view: 'face', hold: 0, touched: false, fresh: null, minSpin: 0 };
  const allMain = () => M.PHASES.filter((p) => p.main).every((p) => album.includes(p.id));
  const phaseDone = () => album.length >= M.PHASES.length;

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
  function shutter() { burst('highpass', 4000, 2500, 0.05, 0.22); burst('highpass', 3000, 1800, 0.07, 0.18, 0.09); }
  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  // 寬的畫面（桌機）和接近正方形的畫面（手機）各一種排法；太陽一律在左邊
  const GEO = {
    phase: {
      wide: { view: { x0: -340, x1: 340, y0: -235, y1: 235 }, E: [-80, 0], R: 150, MR: 20, IN: { x: 228, y: -14, r: 98 } },
      tall: { view: { x0: -250, x1: 250, y0: -262, y1: 262 }, E: [-40, 34], R: 136, MR: 18, IN: { x: 150, y: -158, r: 72 } },
    },
    spin: {
      wide: { view: { x0: -340, x1: 340, y0: -235, y1: 235 }, E: [-80, 0], R: 150, MR: 22, IN: { x: 228, y: -78, r: 82 }, W: { x: 228, y: 146, r: 56 } },
      tall: { view: { x0: -250, x1: 250, y0: -262, y1: 262 }, E: [-40, 28], R: 136, MR: 20, IN: { x: 150, y: -164, r: 68 }, W: { x: 168, y: 186, r: 50 } },
    },
  };
  let mode = 'wide';
  const geo = () => GEO[tab][mode];
  const view = { ...GEO.phase.wide.view };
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
    mode = cw / ch >= 1.2 ? 'wide' : 'tall';
    Object.assign(view, geo().view); fit(); placeSpots(true);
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
    el.textContent = text; el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${Math.max(64, sy(y))}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }

  // ---------- 共用的畫：太空、太陽、地球、月亮 ----------
  const STARS = Array.from({ length: 150 }, () => ({ x: rnd(-420, 420), y: rnd(-300, 300), r: rnd(0.5, 1.7), w: rnd(TAU), s: rnd(0.6, 2) }));
  function space() {
    screen();
    const g = ctx.createLinearGradient(0, 0, cw, ch);
    g.addColorStop(0, '#0d1838'); g.addColorStop(0.6, '#070d22'); g.addColorStop(1, '#120a26');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    for (const s of STARS) { ctx.globalAlpha = 0.45 + 0.4 * Math.sin(time * s.s + s.w); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    // 太陽在左邊，光一路往右照
    const v = geo().view, edge = v.x0 + (mode === 'wide' ? 52 : 34), sxC = edge - 320;
    const glow = ctx.createRadialGradient(sxC, 0, 280, sxC, 0, 470);
    glow.addColorStop(0, 'rgba(255,200,90,.55)'); glow.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sxC, 0, 470, 0, TAU); ctx.fill();
    ctx.save(); ctx.setLineDash([14, 30]); ctx.lineDashOffset = reduce ? 0 : -time * 46; ctx.strokeStyle = 'rgba(255,226,140,.1)'; ctx.lineWidth = 3;
    for (let y = -240; y <= 240; y += 36) { ctx.beginPath(); ctx.moveTo(edge, y); ctx.lineTo(v.x1, y); ctx.stroke(); }
    ctx.restore();
    const sg = ctx.createRadialGradient(sxC + 120, -60, 40, sxC, 0, 320);
    sg.addColorStop(0, '#fffbe6'); sg.addColorStop(0.55, '#ffd75a'); sg.addColorStop(1, '#ff9d2e');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sxC, 0, 320, 0, TAU); ctx.fill();
    label(T('☀️ 太陽', '☀️ Sun'), edge - 26, v.y0 + 22, { size: 14, color: '#fff3c4', outline: 'rgba(120,60,0,.7)' });
  }
  function earth(x, y, r) {
    const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, '#6cc4ff'); g.addColorStop(1, '#1f5fb8');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
    ctx.fillStyle = '#5cbf6a';
    for (const [dx, dy, a, b, t] of [[-0.35, -0.3, 0.38, 0.26, 0.4], [0.3, 0.2, 0.32, 0.42, -0.3], [-0.1, 0.55, 0.3, 0.16, 0], [0.45, -0.5, 0.2, 0.14, 0.6]]) { ctx.beginPath(); ctx.ellipse(x + dx * r, y + dy * r, a * r, b * r, t, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = r * 0.08; ctx.lineCap = 'round';
    for (const [dx, dy, a0] of [[-0.1, -0.05, 0.4], [0.2, 0.62, 2.4]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, r * 0.45, a0, a0 + 1.1); ctx.stroke(); }
    ctx.fillStyle = 'rgba(4,10,30,.6)'; ctx.fillRect(x, y - r, r, 2 * r);   // 背對太陽的那一半是晚上
    ctx.restore();
    ctx.strokeStyle = 'rgba(150,210,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 1, 0, TAU); ctx.stroke();
  }
  /** 從上面往下看的月亮：朝太陽（左邊）的一半亮；face 是臉朝的方向（畫面角度）。 */
  function moonTop(x, y, r, face, showFace = true) {
    ctx.fillStyle = '#5d6170'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f3efe2'; ctx.beginPath(); ctx.arc(x, y, r, Math.PI / 2, Math.PI * 1.5); ctx.fill();
    if (showFace) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(face);
      // 正面：兩個眼睛和笑臉（朝 +x 的那一側）
      ctx.fillStyle = '#3a3550';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(r * 0.5, s * r * 0.32, r * 0.13, r * 0.11, 0, 0, TAU); ctx.fill(); }
      ctx.strokeStyle = '#3a3550'; ctx.lineWidth = r * 0.1; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(r * 0.42, 0, r * 0.4, -0.75, 0.75); ctx.stroke();
      // 背面：坑洞
      ctx.strokeStyle = 'rgba(30,30,45,.55)'; ctx.lineWidth = r * 0.07;
      for (const [a, b, s] of [[-0.55, 0.3, 0.16], [-0.6, -0.35, 0.12], [-0.25, 0.02, 0.1]]) { ctx.beginPath(); ctx.arc(a * r, b * r, s * r, 0, TAU); ctx.stroke(); }
      ctx.restore();
    }
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  }
  // 月亮表面的東西：lon／lat 是度，size 也是度。正面畫成一張臉（暗暗的「海」），背面是坑洞和另一張驚訝的臉。
  const FEATURES = [
    { lon: -24, lat: 26, s: 13, k: 'eye' }, { lon: 22, lat: 26, s: 13, k: 'eye' },
    { lon: -48, lat: 2, s: 9, k: 'blush' }, { lon: 48, lat: 2, s: 9, k: 'blush' },
    { lon: 31, lat: 8, s: 4, k: 'flag' },
    { lon: 4, lat: -50, s: 5, k: 'crater' }, { lon: -60, lat: 40, s: 5, k: 'crater' }, { lon: 62, lat: -38, s: 4.5, k: 'crater' },
    { lon: 158, lat: 22, s: 10, k: 'crater' }, { lon: 202, lat: 22, s: 10, k: 'crater' }, { lon: 180, lat: -20, s: 13, k: 'mouth' },
    { lon: 128, lat: -28, s: 8, k: 'crater' }, { lon: 232, lat: -30, s: 9, k: 'crater' }, { lon: 140, lat: 48, s: 7, k: 'crater' }, { lon: 222, lat: 50, s: 6, k: 'crater' },
    { lon: 180, lat: 55, s: 6, k: 'crater' }, { lon: 112, lat: 10, s: 6, k: 'crater' }, { lon: 248, lat: 4, s: 7, k: 'crater' }, { lon: 196, lat: -52, s: 6, k: 'crater' }, { lon: 165, lat: -48, s: 4, k: 'crater' }, { lon: 100, lat: -55, s: 5, k: 'crater' },
  ];
  /** 從地球看到的月亮（g 是畫布，可以是小相簿）。turn：臉偏了多少（弧度，正的＝轉太多）；shade：月相角度 e 或 null（整個照亮）。 */
  function moonDisc(g, x, y, r, turn = 0, shade = null) {
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    const base = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
    base.addColorStop(0, '#fbf8ee'); base.addColorStop(1, '#c9c2b2');
    g.fillStyle = base; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    for (const f of FEATURES) {
      const rel = f.lon * D + turn, cl = Math.cos(f.lat * D), z = cl * Math.cos(rel);
      if (z <= 0.02) continue;
      const px = x + r * cl * Math.sin(rel), py = y - r * Math.sin(f.lat * D), size = r * f.s * D, fx = Math.max(0.05, Math.cos(rel));
      if (f.k === 'flag') {
        g.strokeStyle = '#5a5a66'; g.lineWidth = Math.max(1, r * 0.018); g.beginPath(); g.moveTo(px, py + size * 1.6); g.lineTo(px, py - size * 1.4); g.stroke();
        g.fillStyle = '#ff5a4f'; g.fillRect(px, py - size * 1.4, size * 1.7 * fx, size); g.fillStyle = '#fff'; g.fillRect(px, py - size * 1.05, size * 1.7 * fx, size * 0.28);
        continue;
      }
      g.beginPath(); g.ellipse(px, py, size * fx, size, 0, 0, TAU);
      if (f.k === 'eye' || f.k === 'mare') { g.fillStyle = 'rgba(96,96,118,.62)'; g.fill(); }
      if (f.k === 'eye') { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(px + size * 0.32 * fx, py - size * 0.32, size * 0.26 * fx, size * 0.26, 0, 0, TAU); g.fill(); }
      if (f.k === 'blush') { g.fillStyle = 'rgba(255,130,150,.32)'; g.fill(); }
      if (f.k === 'crater' || f.k === 'mouth') {
        g.fillStyle = f.k === 'mouth' ? 'rgba(90,86,100,.55)' : 'rgba(150,142,128,.45)'; g.fill();
        g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = Math.max(1, size * 0.18); g.beginPath(); g.ellipse(px, py, size * fx, size, 0, Math.PI * 0.9, Math.PI * 1.9); g.stroke();
        g.strokeStyle = 'rgba(80,76,70,.4)'; g.beginPath(); g.ellipse(px, py, size * fx, size, 0, -0.1, Math.PI * 0.9); g.stroke();
      }
    }
    // 笑嘴：一條彎彎的暗帶
    g.strokeStyle = 'rgba(96,96,118,.62)'; g.lineWidth = r * 0.1; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
    let pen = false;
    for (let i = 0; i <= 24; i++) {
      const u = i / 12 - 1, lon = u * 34 * D + turn, lat = (-12 - 15 * (1 - u * u)) * D, cl = Math.cos(lat);
      if (cl * Math.cos(lon) <= 0.02) { pen = false; continue; }
      const px = x + r * cl * Math.sin(lon), py = y - r * Math.sin(lat);
      if (pen) g.lineTo(px, py); else { g.moveTo(px, py); pen = true; }
    }
    g.stroke();
    if (shade !== null) {
      // 沒被太陽照到的地方：一邊是半圓，一邊是明暗交界線
      const s = M.waxing(shade) ? 1 : -1, N = 40;
      g.beginPath();
      for (let i = 0; i <= N; i++) { const yy = -r + (2 * r * i) / N; g.lineTo(x - s * Math.sqrt(Math.max(0, r * r - yy * yy)), y + yy); }
      for (let i = N; i >= 0; i--) { const yy = -r + (2 * r * i) / N; g.lineTo(x + M.terminatorX(shade, yy, r), y + yy); }
      g.closePath(); g.fillStyle = 'rgba(8,12,30,.92)'; g.fill();
    }
    const limb = g.createRadialGradient(x, y, r * 0.7, x, y, r);
    limb.addColorStop(0, 'rgba(0,0,0,0)'); limb.addColorStop(1, 'rgba(20,20,40,.28)');
    g.fillStyle = limb; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    g.restore();
  }
  /** 望遠鏡的圓窗：裡面是地球上看出去的夜空。 */
  function scope(I, draw, title) {
    ctx.save(); ctx.beginPath(); ctx.arc(I.x, I.y, I.r, 0, TAU); ctx.clip();
    const g = ctx.createLinearGradient(0, I.y - I.r, 0, I.y + I.r); g.addColorStop(0, '#0b1433'); g.addColorStop(1, '#1d2a55');
    ctx.fillStyle = g; ctx.fillRect(I.x - I.r, I.y - I.r, 2 * I.r, 2 * I.r);
    for (let i = 0; i < 14; i++) { const a = i * 2.39, d = I.r * (0.35 + ((i * 37) % 60) / 100); ctx.globalAlpha = 0.5 + 0.4 * Math.sin(time * 1.3 + i); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(I.x + Math.cos(a) * d, I.y + Math.sin(a) * d, 1.1, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    draw();
    ctx.fillStyle = '#16213f'; ctx.beginPath(); ctx.moveTo(I.x - I.r, I.y + I.r);
    for (let k = 0; k <= 10; k++) ctx.lineTo(I.x - I.r + (2 * I.r * k) / 10, I.y + I.r * (0.84 - 0.06 * Math.sin(k * 1.7)));
    ctx.lineTo(I.x + I.r, I.y + I.r); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#f4c26f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(I.x, I.y, I.r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(I.x, I.y, I.r - 5, 0, TAU); ctx.stroke();
    if (mode === 'wide') label(title, I.x, I.y - I.r * 0.8, { size: 12.5, color: '#fff3d6' });
    else label(title, I.x, I.y + I.r + 13, { size: 11, color: '#fff3d6' });
  }
  function sightLine(E, mx, my) {
    ctx.save(); ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(148,223,225,.45)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(E[0], E[1]); ctx.lineTo(mx, my); ctx.stroke(); ctx.restore();
  }
  function kid(E, er, a) {
    // 站在地球上、朝著月亮看的小朋友
    const x = E[0] + Math.cos(a) * (er + 7), y = E[1] + Math.sin(a) * (er + 7);
    ctx.font = `${mode === 'wide' ? 17 : 15}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🧒', x, y);
  }
  function orbitRing(E, R) {
    ctx.save(); ctx.setLineDash([3, 7]); ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(E[0], E[1], R, 0, TAU); ctx.stroke(); ctx.restore();
    // 逆時針的小箭頭
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    for (const e of [0.55, 2.12, 3.69, 5.26]) {
      const [dx, dy] = M.moonPos(e, R), t = Math.atan2(R * Math.cos(e), R * Math.sin(e));
      ctx.save(); ctx.translate(E[0] + dx, E[1] + dy); ctx.rotate(t); ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -5); ctx.lineTo(-4, 5); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  function hand(x, y) {
    const t = (time * 0.8) % 1; ctx.globalAlpha = Math.sin(t * Math.PI);
    ctx.font = '38px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', x, y + 26 - t * 14); ctx.globalAlpha = 1;
  }

  // ---------- 玩法一：月亮變臉秀 ----------
  function moveMoon(e) {
    const before = ph.e; ph.e = M.norm(e); ph.lastMove = time; ph.touched = true;
    const step = 15 * D; if (Math.floor(before / step) !== Math.floor(ph.e / step)) tone('sine', 640 + 260 * M.litFraction(ph.e), 500, 0.05, 0.035);
  }
  function guess(deg) {
    if (guessed || ph.anim || ph.wrong.includes(deg)) return;
    ac(); pop(520, 0.1);
    ph.anim = { from: ph.e, to: deg * D, t: 0, deg };
    renderPanel();
  }
  function settleGuess(deg) {
    if (M.guessRight(deg)) {
      guessed = true; save('kidsci-moonface-guess', true); ph.note = 'right'; ph.noteT = 6;
      ding(); floatText(T('答對了！🌕', 'Correct! 🌕'), geo().E[0], geo().E[1] - geo().R * 0.5);
    } else {
      ph.wrong.push(deg); ph.note = `wrong:${deg}`; ph.noteT = 99;
      tone('sine', 330, 200, 0.35, 0.14); if (!reduce) shake = 0.15;
    }
    renderPanel();
  }
  function snap(p) {
    album.push(p.id); save('kidsci-moonface-album', album);
    ph.fresh = p.id; ph.note = 'snap'; ph.noteT = 5; ph.flash = 1;
    shutter(); floatText(`📸 ${L(PH[p.id].name)}`, geo().E[0], geo().E[1] - geo().R * 0.5);
    if (phaseDone()) { setTimeout(() => { ding(); boom(0.28); }, 250); }
    else if (allMain() && M.PHASES.filter((q) => q.main).some((q) => q.id === p.id)) setTimeout(ding, 250);
    renderPanel();
  }
  function nudge(dir) { if (!guessed) return; ac(); moveMoon(ph.e + dir * 15 * D); }
  function resetAlbum() { album = []; save('kidsci-moonface-album', album); ph.fresh = null; ph.note = ''; ph.noteT = 0; renderPanel(); }
  function stepPhase(dt) {
    ph.noteT = Math.max(0, ph.noteT - dt); ph.flash = Math.max(0, ph.flash - dt * 2.5);
    if (ph.anim) {
      const a = ph.anim; a.t += dt / (reduce ? 0.25 : 1.1);
      const k = Math.min(1, a.t), ease = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      ph.e = M.norm(a.from + M.wrap(a.to - a.from) * ease);
      if (k >= 1) { ph.anim = null; ph.e = M.norm(a.to); settleGuess(a.deg); }
    } else if (guessed && !phaseDone()) {
      const p = M.phaseAt(ph.e);
      if (p && !album.includes(p.id) && time - ph.lastMove > 0.4) snap(p);   // 停在月相附近一下下就拍照
    }
    updatePhase();
  }
  function drawPhase() {
    space();
    const G = geo(), [ex, ey] = G.E, [dx, dy] = M.moonPos(ph.e, G.R), mx = ex + dx, my = ey + dy;
    orbitRing(G.E, G.R);
    // 收進相簿的月相，貼在軌道內側（從地球看的樣子）
    for (const p of M.PHASES) {
      if (!album.includes(p.id)) continue;
      const [qx, qy] = M.moonPos(p.deg * D, G.R - (mode === 'wide' ? 46 : 42)), rr = mode === 'wide' ? 11 : 10;
      ctx.fillStyle = 'rgba(244,194,111,.25)'; ctx.beginPath(); ctx.arc(ex + qx, ey + qy, rr + 3, 0, TAU); ctx.fill();
      moonDisc(ctx, ex + qx, ey + qy, rr, 0, p.deg * D);
    }
    sightLine(G.E, mx, my);
    earth(ex, ey, mode === 'wide' ? 32 : 28);
    kid(G.E, mode === 'wide' ? 32 : 28, Math.atan2(dy, dx));
    // 地球看得到的那一半：藍色虛線
    const toE = Math.atan2(-dy, -dx);
    ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = '#7fe0ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mx, my, G.MR + 6, toE - Math.PI / 2, toE + Math.PI / 2); ctx.stroke(); ctx.restore();
    moonTop(mx, my, G.MR, toE);
    if (drag && tab === 'phase') { ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mx, my, G.MR + 12 + Math.sin(time * 8) * 2, 0, TAU); ctx.stroke(); }
    // 望遠鏡
    const I = G.IN, p = M.nearest(ph.e), exact = M.phaseAt(ph.e);
    scope(I, () => {
      moonDisc(ctx, I.x, I.y + I.r * 0.02, I.r * 0.62, 0, ph.e);
      if (ph.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${ph.flash * 0.8})`; ctx.fillRect(I.x - I.r, I.y - I.r, 2 * I.r, 2 * I.r); }
    }, T('🔭 從地球看到的月亮', '🔭 Seen from Earth'));
    const pct = Math.round(M.litFraction(ph.e) * 100);
    const below = mode === 'wide' ? 16 : 31;
    label(exact ? L(PH[exact.id].name) : T(`快到${PH[p.id].name[0]}了`, `Nearly ${PH[p.id].name[1].toLowerCase()}`), I.x, I.y + I.r + below, { size: mode === 'wide' ? 17 : 14, color: exact ? '#ffe9a8' : '#ffffff' });
    label(T(`看到亮的 ${pct}%`, `${pct}% lit`), I.x, I.y + I.r + below + (mode === 'wide' ? 20 : 16), { size: mode === 'wide' ? 12 : 11, color: '#cfe3f1' });
    label(T('☀️ 亮的一半永遠朝著太陽　┅ 藍線：地球看得到的一半', '☀️ Lit half always faces the Sun  ┅ Blue: the half Earth can see'), G.E[0] + (mode === 'wide' ? 40 : 30), G.view.y1 - (mode === 'wide' ? 14 : 44), { size: mode === 'wide' ? 12.5 : 10.5, color: '#d9e6f2', weight: 600 });
    if (guessed && !ph.touched && !phaseDone()) hand(mx + 24, my + 4);
  }

  // ---------- 玩法二：永遠看不到的背面 ----------
  const HOLD_RATE = (TAU / M.ORBIT_SEC) * 1.5;
  function start() {
    if (sp.stage === 'run') return;
    ac(); Object.assign(sp, { stage: 'run', e: 0, spin: 0, out: null, view: 'face', fresh: null, minSpin: 0 });
    tone('sine', 300, 620, 0.4, 0.12); renderPanel();
  }
  function twist(a) {
    if (sp.stage === 'win' || sp.stage === 'fail' || sp.stage === 'real') return;
    if (sp.stage === 'ready') start();
    sp.spin += a; sp.touched = true;
  }
  function record(k) {
    sp.fresh = results.includes(k) ? null : k;
    if (sp.fresh) { results.push(k); save('kidsci-moonface-spins', results); }
  }
  function fail() {
    sp.stage = 'fail'; sp.out = M.outcome(sp.spin, sp.e); sp.hold = 0; record(sp.out);
    tone('sawtooth', 260, 90, 0.5, 0.14); burst('lowpass', 600, 120, 0.5, 0.25);
    if (!reduce) shake = 0.3;
    floatText(T('被看到背面了！', 'The far side shows!'), geo().E[0], geo().E[1] - geo().R * 0.5);
    renderPanel();
  }
  function win() {
    sp.e = TAU; sp.stage = 'win'; sp.hold = 0; record('lock');
    ding(); boom(0.3); floatText(T('一直是正面！', 'Face the whole way!'), geo().E[0], geo().E[1] - geo().R * 0.5);
    renderPanel();
  }
  function real(on = sp.stage !== 'real') {
    if (on) { ac(); Object.assign(sp, { stage: 'real', e: 0, spin: 0, hold: 0 }); pop(600, 0.1); } else { Object.assign(sp, { stage: 'win', e: TAU, spin: TAU }); }
    renderPanel();
  }
  function retry() { Object.assign(sp, { stage: 'ready', e: 0, spin: 0, out: null, view: 'face', fresh: null, hold: 0 }); renderPanel(); }
  function stepSpin(dt) {
    if (sp.hold) twist(sp.hold * HOLD_RATE * dt);
    if (sp.stage === 'run') {
      sp.e += (TAU / M.ORBIT_SEC) * dt;
      const v = M.view(sp.spin, sp.e);
      if (v === 'edge' && sp.view === 'face') tone('triangle', 520, 420, 0.12, 0.08);
      sp.view = v;
      if (v === 'back') fail(); else if (sp.e >= TAU) win();
    } else if (sp.stage === 'real') {
      sp.e += (TAU / M.ORBIT_SEC) * dt; sp.spin = sp.e;
      const box = $('#m-days'); if (box) box.innerHTML = realText();
    } else sp.view = M.view(sp.spin, sp.e);
    updateSpin();
  }
  const realText = () => { const n = sp.e / TAU, d = (n % 1) * M.SIDEREAL_DAYS; return T(`第 ${fmt1(d)} 天｜繞地球 ${Math.floor(n)} 圈・自轉 ${Math.floor(n)} 圈`, `Day ${fmt1(d)} | ${Math.floor(n)} orbits, ${Math.floor(n)} spins`); };
  function drawSpin() {
    space();
    const G = geo(), [ex, ey] = G.E, e = sp.stage === 'win' ? 0 : sp.e % TAU, [dx, dy] = M.moonPos(e, G.R), mx = ex + dx, my = ey + dy;
    orbitRing(G.E, G.R);
    // 走過的路：金色
    if (sp.stage === 'run' || sp.stage === 'win' || sp.stage === 'fail') {
      const done = sp.stage === 'win' ? TAU : sp.e;
      ctx.strokeStyle = sp.stage === 'fail' ? 'rgba(255,107,90,.8)' : '#ffd75a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); for (let k = 0; k <= 60; k++) { const [px, py] = M.moonPos((done * k) / 60, G.R); ctx.lineTo(ex + px, ey + py); } ctx.stroke();
    }
    sightLine(G.E, mx, my);
    earth(ex, ey, mode === 'wide' ? 32 : 28);
    kid(G.E, mode === 'wide' ? 32 : 28, Math.atan2(dy, dx));
    const face = -sp.spin, toE = Math.atan2(-dy, -dx), v = sp.stage === 'real' ? 'face' : M.view(sp.spin, sp.stage === 'win' ? TAU : sp.e);
    const col = v === 'face' ? '#7dffb0' : v === 'edge' ? '#ffb347' : '#ff6b5a';
    ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = '#7fe0ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mx, my, G.MR + 6, toE - Math.PI / 2, toE + Math.PI / 2); ctx.stroke(); ctx.restore();
    moonTop(mx, my, G.MR, face);
    // 臉朝的方向：小箭頭
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round';
    const ax = mx + Math.cos(face) * (G.MR + 4), ay = my + Math.sin(face) * (G.MR + 4), bx = mx + Math.cos(face) * (G.MR + 20), by = my + Math.sin(face) * (G.MR + 20);
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.save(); ctx.translate(bx, by); ctx.rotate(face); ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -6); ctx.lineTo(-4, 6); ctx.closePath(); ctx.fill(); ctx.restore();
    // 望遠鏡：整個照亮，看臉朝哪裡
    const I = G.IN, turn = sp.stage === 'real' ? 0 : M.misalign(sp.spin, sp.stage === 'win' ? TAU : sp.e);
    scope(I, () => {
      moonDisc(ctx, I.x, I.y + I.r * 0.02, I.r * 0.62, turn, null);
      if (sp.stage === 'fail') { ctx.fillStyle = `rgba(255,70,60,${0.18 + 0.1 * Math.sin(time * 8)})`; ctx.fillRect(I.x - I.r, I.y - I.r, 2 * I.r, 2 * I.r); }
    }, T('🔭 地球上的人看到', '🔭 Seen from Earth'));
    const vt = v === 'face' ? T('😊 正面', '😊 Front face') : v === 'edge' ? T('⚠️ 臉快不見了', '⚠️ Face slipping away') : T('😱 背面！', '😱 Far side!');
    label(vt, I.x, I.y + I.r + (mode === 'wide' ? 15 : 30), { size: mode === 'wide' ? 16 : 13.5, color: col });
    // 轉盤
    const W = G.W;
    ctx.fillStyle = '#16233d'; ctx.beginPath(); ctx.arc(W.x, W.y, W.r, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(W.x, W.y, W.r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(148,223,225,.45)'; ctx.lineWidth = 2;
    for (let k = 0; k < 12; k++) { const a = face + (k * TAU) / 12; ctx.beginPath(); ctx.moveTo(W.x + Math.cos(a) * W.r * 0.8, W.y + Math.sin(a) * W.r * 0.8); ctx.lineTo(W.x + Math.cos(a) * W.r * 0.93, W.y + Math.sin(a) * W.r * 0.93); ctx.stroke(); }
    moonTop(W.x, W.y, W.r * 0.5, face);
    const kx = W.x + Math.cos(face) * W.r, ky = W.y + Math.sin(face) * W.r;
    ctx.fillStyle = '#ffd75a'; ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(kx, ky, mode === 'wide' ? 13 : 12, 0, TAU); ctx.fill(); ctx.stroke();
    label(T('⟲ 轉盤：讓月亮自己轉', '⟲ Wheel: spin the Moon'), W.x, W.y + W.r + 15, { size: mode === 'wide' ? 12.5 : 11, color: '#d9f6f7' });
    const pct = Math.min(100, Math.round((sp.e / TAU) * 100));
    const topY = G.view.y0 + (mode === 'wide' ? 22 : 20);
    if (sp.stage === 'run') label(T(`🛰️ 繞地球 ${pct}%`, `🛰️ Orbit ${pct}%`), ex, topY, { size: mode === 'wide' ? 15 : 13, color: '#ffe9a8' });
    if (sp.stage === 'real') label(T(`第 ${fmt1(((sp.e / TAU) % 1) * M.SIDEREAL_DAYS)} 天`, `Day ${fmt1(((sp.e / TAU) % 1) * M.SIDEREAL_DAYS)}`), ex, topY, { size: mode === 'wide' ? 15 : 13, color: '#ffe9a8' });
    if (!sp.touched && (sp.stage === 'ready' || sp.stage === 'run')) hand(kx, ky + 8);
  }

  // ---------- 版面 ----------
  function phaseTalk() {
    if (!guessed) {
      if (ph.anim) return T('月亮出發囉……看看望遠鏡裡會變成什麼樣子！', 'Off goes the Moon… watch what happens in the telescope!');
      if (ph.note.startsWith('wrong:')) {
        const deg = +ph.note.slice(6), id = M.nearest(deg * D).id;
        const why = id === 'new' ? T('月亮跑到太陽和地球<b>中間</b>，亮的那一半背對著我們，<b>幾乎看不到</b>！', 'The Moon is <b>between</b> the Sun and Earth, so its lit half faces away and we <b>can hardly see it</b>!')
          : T('從地球只看得到亮的那一半的<b>一半</b>，像切開的月餅。', 'From Earth we see only <b>half</b> of the lit half, like a mooncake cut in two.');
        return T(`這裡看到的是<b>${PH[id].name[0]}</b>。${why}再猜一次：哪裡才是滿月？`, `From here it is a <b>${PH[id].name[1].toLowerCase()}</b>. ${why} Guess again: where is the full Moon?`);
      }
      return T('從太空往下看：<b>太陽在左邊</b>，月亮繞著地球走。先猜猜看，月亮走到哪一個 <b>❓</b>，地球上的小朋友會看到<b>圓圓的滿月</b>？', 'Looking down from space: <b>the Sun is on the left</b> and the Moon goes round the Earth. First, guess: at which <b>❓</b> will the child on Earth see a <b>round full Moon</b>?');
    }
    if (phaseDone()) return T('八種月相都收齊了！月亮自己不會發光，<b>永遠是朝著太陽的那一半亮</b>；我們看到的形狀，是那一半有多少朝著地球。新月到下一次新月大約 <b>29.5 天</b>。下一關：為什麼我們永遠看不到月亮的<b>背面</b>？', 'All eight phases collected! The Moon makes no light of its own: <b>the half facing the Sun is always lit</b>, and the shape we see is how much of that half faces Earth. New Moon to new Moon takes about <b>29.5 days</b>. Next: why do we never see the Moon\'s <b>far side</b>?');
    if (ph.noteT > 0 && ph.note === 'right') return T('答對了！月亮跑到地球的另一邊，<b>亮的那一半整個朝著地球</b>，就是滿月。現在<b>用手指拖著月亮</b>繞地球走，停一下就會拍照，把 8 種月相收進相簿！', 'Correct! On the far side of Earth, <b>the whole lit half faces us</b>, and that is a full Moon. Now <b>drag the Moon</b> around the Earth. Pause for a moment to take a photo, and collect all 8 phases!');
    if (ph.noteT > 0 && ph.note === 'snap' && ph.fresh) return T(`📸 拍到<b>${PH[ph.fresh].name[0]}</b>！`, `📸 Got the <b>${PH[ph.fresh].name[1].toLowerCase()}</b>!`) + ' ' + L(PH[ph.fresh].fact);
    const left = M.PHASES.length - album.length;
    return T(`拖著月亮慢慢走，<b>停一下</b>就會自動拍照。注意看：月亮被照亮的永遠是<b>左邊（朝太陽）</b>那一半。還差 <b>${left}</b> 種。`, `Drag the Moon slowly and <b>pause</b> to take a photo. Notice that the lit half always faces <b>left, toward the Sun</b>. <b>${left}</b> to go.`);
  }
  function spinTalk() {
    const d = M.misalign(sp.spin, sp.e);
    if (sp.stage === 'real') return T(`這是真的月亮：大約 <b>${M.SIDEREAL_DAYS} 天</b>繞地球一圈，也剛好自己轉一圈。地球的引力在很久很久以前，就把月亮「鎖」成這樣了，所以叫<b>潮汐鎖定</b>。`, `This is the real Moon: it goes round the Earth in about <b>${M.SIDEREAL_DAYS} days</b> and spins exactly once in that time. Long, long ago Earth's gravity “locked” it this way, which is called <b>tidal locking</b>.`);
    if (sp.stage === 'win') return T('<b>過關！</b>月亮繞地球一圈，自己也剛好轉一圈，所以地球上的人<b>永遠只看到同一面</b>。原來月亮不是不轉，是轉得<b>剛剛好</b>！', '<b>You did it!</b> The Moon went round once and spun once, so people on Earth <b>only ever see one side</b>. The Moon does spin. It just spins at <b>exactly the right speed</b>!');
    if (sp.stage === 'fail') {
      if (sp.out === 'fast') return T('<b>轉太快了！</b>臉轉過了頭，背面跑到前面來了。轉盤要<b>慢慢的</b>，跟著月亮走的速度。', '<b>Too fast!</b> The face spun past Earth and the far side came round. Turn the wheel <b>slowly</b>, at the speed the Moon travels.');
      return Math.abs(sp.spin) < 0.2 ? T('<b>被看到背面了！</b>月亮如果都<b>不轉</b>，走到一半，地球上的人就看到它的後腦勺了。所以月亮<b>一定有在轉</b>！這次用轉盤試試看。', '<b>The far side shows!</b> If the Moon <b>does not spin</b>, people on Earth see the back of its head halfway round. So the Moon <b>must be spinning</b>! Try the wheel this time.')
        : T('<b>轉太慢了！</b>月亮往前走，臉被甩在後面，背面就露出來了。月亮走多少，臉就要<b>跟著轉多少</b>。', '<b>Too slow!</b> The Moon moved on and left its face behind, so the far side showed. Turn the face <b>as much as the Moon moves</b>.');
    }
    if (sp.stage === 'ready') return results.length ? T('按「出發」，一邊看月亮走，一邊<b>慢慢轉轉盤</b>（⟲ 逆時針），讓臉<b>一直看著地球</b>，繞完一整圈！', 'Press Go, watch the Moon travel and <b>turn the wheel slowly</b> (⟲ anticlockwise) to keep its face <b>looking at Earth</b> all the way round!')
      : T('月亮會自己<b>繞著地球走</b>，你用<b>轉盤</b>讓月亮自己轉。任務：繞一整圈，都只能讓地球看到<b>笑臉</b>。想先看看<b>不轉</b>會怎樣嗎？按「出發」，什麼都不要動！', 'The Moon will travel <b>round the Earth</b> by itself, and you spin it with the <b>wheel</b>. Mission: for a whole trip, Earth must only see the <b>smiling face</b>. Want to see what happens if it <b>does not spin</b>? Press Go and touch nothing!');
    if (sp.view === 'edge') return d < 0 ? T('<b>臉快轉走了！</b>月亮往前走了，臉也要<b>往同一個方向轉</b>（⟲ 逆時針）。', '<b>The face is slipping away!</b> The Moon moved on, so turn the face <b>the same way</b> (⟲ anticlockwise).') : T('<b>轉過頭了！</b>往回轉一點（⟳）。', '<b>Too far!</b> Turn back a little (⟳).');
    return T('很好，臉朝著地球！月亮走多少，就<b>跟著轉多少</b>。', 'Good, the face is towards Earth! Turn it <b>as much as the Moon moves</b>.');
  }
  const OUTS = { slow: ['🐢', ['不轉或轉太慢', 'No spin or too slow']], fast: ['🌀', ['轉太快', 'Too fast']], lock: ['🌕', ['剛剛好：只看到正面', 'Just right: face only']] };
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const talk = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>`;
    if (tab === 'phase') {
      const done = phaseDone();
      panel.innerHTML = `${talk}
        ${!guessed ? `<div class="quiz" role="group" aria-label="${T('滿月在哪裡？', 'Where is the full Moon?')}">${QUIZ.map((deg, i) => `<button type="button" id="q-${deg}" data-q="${deg}" ${ph.wrong.includes(deg) || ph.anim ? 'disabled' : ''} class="${ph.wrong.includes(deg) ? 'no' : ''}">${ph.wrong.includes(deg) ? '✗' : '❓'} ${T(`位置 ${i + 1}`, `Spot ${i + 1}`)}</button>`).join('')}</div>`
    : done ? `<button class="cta next" id="next" type="button">${T('下一關：永遠看不到的背面 →', 'Next: the hidden far side →')}</button><button class="ghost" id="reset" type="button">⟲ ${T('清空相簿，再收集一次', 'Empty the album and collect again')}</button>`
      : `<div class="pair"><button class="ghost big" id="back" type="button">◀ ${T('往回走', 'Back')}</button><button class="ghost big" id="fwd" type="button">${T('往前走', 'Forward')} ▶</button></div>`}
        <div class="meter"><span>${T('從地球看到亮的部分', 'Lit part seen from Earth')}</span><b id="m-lit"></b><span class="bar"><i id="m-litbar"></i></span></div>
        <div class="dex"><h3>${T('月相相簿', 'Moon phase album')}<span>${album.length} / ${M.PHASES.length}</span></h3>
          <div class="row album">${M.PHASES.map((p) => `<div class="${album.includes(p.id) ? 'got' : 'locked'}${ph.fresh === p.id ? ' fresh' : ''}"><canvas width="96" height="96" data-ph="${p.id}" aria-hidden="true"></canvas><b>${album.includes(p.id) ? L(PH[p.id].name) : '？'}</b><small>${T(`約第 ${Math.round((p.deg / 360) * M.SYNODIC_DAYS)} 天`, `≈ day ${Math.round((p.deg / 360) * M.SYNODIC_DAYS)}`)}</small></div>`).join('')}</div>
          <p class="dex-hint">${T('灰色的格子：先看看形狀，再去找月亮要走到哪裡才會變成這樣。', 'Grey boxes: look at the shape, then find where the Moon must go to look like that.')}</p></div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li id="ms-0">${T('猜對：滿月時月亮在哪裡', 'Guess where the Moon is at full Moon')}</li><li id="ms-1">${T('拍到新月、上弦月、滿月、下弦月', 'Photograph new, first quarter, full and last quarter')}</li><li id="ms-2">${T('8 種月相全部收齊', 'Collect all 8 phases')}</li>
        </ul>`;
      panel.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => guess(+b.dataset.q); });
      panel.querySelectorAll('[data-ph]').forEach((cv) => { const g = cv.getContext('2d'); g.clearRect(0, 0, 96, 96); moonDisc(g, 48, 48, 42, 0, M.phase(cv.dataset.ph).deg * D); });
      $('#next')?.addEventListener('click', () => setTab('spin'));
      $('#reset')?.addEventListener('click', resetAlbum);
      for (const [id, dir] of [['back', -1], ['fwd', 1]]) $(`#${id}`)?.addEventListener('click', () => nudge(dir));
      $('#ms-0').classList.toggle('done', guessed); $('#ms-1').classList.toggle('done', allMain()); $('#ms-2').classList.toggle('done', done);
      phaseKey = ''; updatePhase();
    } else {
      const st = sp.stage, turnsNow = fmt1(Math.abs(M.turns(sp.spin)));
      panel.innerHTML = `${talk}
        ${st === 'ready' ? `<button class="cta" id="go" type="button">▶ ${T('出發！', 'Go!')}</button>` : ''}
        ${st === 'run' ? `<div class="pair spin"><button class="ghost big" id="ccw" type="button" aria-label="${T('逆時針轉', 'Spin anticlockwise')}">⟲ ${T('轉', 'Spin')}</button><button class="ghost big" id="cw" type="button" aria-label="${T('順時針轉', 'Spin clockwise')}">⟳ ${T('轉回來', 'Back')}</button></div><p class="tip">${T('按住按鈕會一直轉；也可以直接轉畫面上的轉盤，或用鍵盤 ← →。', 'Hold a button to keep turning, or turn the wheel on the picture, or use ← → on a keyboard.')}</p>` : ''}
        ${st === 'fail' ? `<div class="result bad"><div class="head"><span class="big">${OUTS[sp.out][0]}</span><h3>${T('被看到背面了！', 'The far side showed!')}${sp.fresh ? `<span class="new">${T('新紀錄', 'New result')}</span>` : ''}<small>${L(OUTS[sp.out][1])}・${T(`月亮自己轉了 ${turnsNow} 圈`, `the Moon spun ${turnsNow} times`)}</small></h3></div></div>
          <button class="cta" id="retry" type="button">⟲ ${T('再試一次', 'Try again')}</button>` : ''}
        ${st === 'win' || st === 'real' ? `<div class="result"><div class="head"><span class="big">🌕</span><h3>${T('繞一整圈，只露出正面！', 'A whole trip, face only!')}${sp.fresh === 'lock' ? `<span class="new">${T('過關！', 'Cleared!')}</span>` : ''}<small>${T('月亮的同步自轉', "The Moon's matched spin")}</small></h3></div>
          <p>${T(`月亮繞地球 <b class="tall">1 圈</b>，自己也轉了差不多 <b class="tall">1 圈</b>。真的月亮：繞地球一圈大約 ${M.SIDEREAL_DAYS} 天，自轉一圈也是大約 ${M.SIDEREAL_DAYS} 天，所以我們<b>永遠只看到同一面</b>。`, `The Moon went round <b class="tall">once</b> and spun about <b class="tall">once</b> too. The real Moon takes about ${M.SIDEREAL_DAYS} days to go round the Earth and about ${M.SIDEREAL_DAYS} days to spin once, so we <b>always see the same side</b>.`)}</p>
          <p class="real">🏃 ${T(`<b>離家出走的祕密：</b>月亮每年離地球遠大約 <b>${M.RECEDE_CM} 公分</b>，差不多是你的指甲一年長的長度。科學家用雷射打到阿波羅太空人留在月亮上的鏡子，量出來的。`, `<b>The leaving-home secret:</b> the Moon moves about <b>${M.RECEDE_CM} cm</b> farther from Earth every year, about as much as your fingernails grow in a year. Scientists measured it by bouncing lasers off mirrors left on the Moon by Apollo astronauts.`)}</p>
          ${st === 'real' ? `<p class="days" id="m-days">${realText()}</p>` : ''}</div>
          <button class="cta next" id="real" type="button">${st === 'real' ? `■ ${T('停下來', 'Stop')}` : `🌙 ${T('看真的月亮怎麼轉', 'Watch the real Moon')}`}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <div class="dex"><h3>${T('實驗紀錄', 'Results')}<span>${results.length} / 3</span></h3>
          <div class="row three">${['slow', 'fast', 'lock'].map((k) => `<div class="${results.includes(k) ? 'got' : 'locked'}${sp.fresh === k ? ' fresh' : ''}"><span class="big">${results.includes(k) ? OUTS[k][0] : '❔'}</span><span>${L(OUTS[k][1])}</span></div>`).join('')}</div>
          <p class="dex-hint">${T('三種都試試看：不轉、轉太快，還有剛剛好。', 'Try all three: no spin, too fast and just right.')}</p></div>`;
      $('#go')?.addEventListener('click', start);
      $('#retry')?.addEventListener('click', retry);
      $('#real')?.addEventListener('click', () => real());
      for (const [id, dir] of [['ccw', 1], ['cw', -1]]) {
        const b = $(`#${id}`); if (!b) continue;
        b.onpointerdown = (e) => { e.preventDefault(); ac(); sp.hold = dir; b.setPointerCapture?.(e.pointerId); };
        b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { sp.hold = 0; };
        b.onclick = (e) => { if (e.detail === 0) twist(dir * 8 * D); };
        b.oncontextmenu = (e) => e.preventDefault();
      }
      spinKey = ''; updateSpin();
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    placeSpots(true);
  }
  let phaseKey = '', spinKey = '';
  function updatePhase() {
    if (tab !== 'phase' || !$('#m-lit')) return;
    const talk = phaseTalk(), pct = Math.round(M.litFraction(ph.e) * 100), key = `${talk}|${pct}`;
    if (key === phaseKey) return; phaseKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#m-lit').innerHTML = `${pct}<small>%</small>`;
    $('#m-litbar').style.width = `${pct}%`;
    const p = M.nearest(ph.e);
    canvas?.setAttribute('aria-label', T(`從太空往下看：太陽在左邊，月亮在地球的${['左邊（太陽那邊）', '下面', '右邊（背對太陽）', '上面'][Math.round(ph.e / (Math.PI / 2)) % 4]}。從地球看是${PH[p.id].name[0]}，亮的部分 ${pct}%。`, `Seen from space: the Sun is on the left and the Moon is ${['left of Earth, toward the Sun', 'below Earth', 'right of Earth, away from the Sun', 'above Earth'][Math.round(ph.e / (Math.PI / 2)) % 4]}. From Earth it is a ${PH[p.id].name[1].toLowerCase()}, ${pct}% lit.`));
  }
  function updateSpin() {
    if (tab !== 'spin' || !$('#talk')) return;
    const talk = spinTalk();
    if (talk === spinKey) return; spinKey = talk;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T('從太空往下看：月亮繞著地球走，箭頭是月亮的臉朝的方向；右邊的望遠鏡是地球上的人看到的月亮，下面是控制月亮自轉的轉盤。', "Seen from space: the Moon goes round the Earth and the arrow shows where its face points. The telescope shows the Moon as seen from Earth, and the wheel below spins the Moon."));
  }
  function placeSpots(force) {
    QUIZ.forEach((deg) => {
      const el = $(`#s-${deg}`); if (!el) return;
      el.hidden = tab !== 'phase' || guessed || ph.wrong.includes(deg) || !!ph.anim;
      if (el.hidden && !force) return;
      const G = geo(), [dx, dy] = M.moonPos(deg * D, G.R);
      el.style.left = `${sx(G.E[0] + dx)}px`; el.style.top = `${sy(G.E[1] + dy)}px`;
    });
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); sp.hold = 0; drag = null; $('#float').replaceChildren();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };
  let drag = null;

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
          <p class="eyebrow">🎧 ${T(C.podcast.ep, 'Curiosity · Solar System 2')} · ${T('好奇號登月', 'The Curiosity lands on the Moon')}</p>
          <h1>${T('月亮的<em>變臉秀</em>和<em>看不到的背面</em>', "The Moon's <em>changing face</em> and its <em>hidden side</em>")}</h1>
          <p class="sub">${T('拖著月亮繞地球走，看它怎麼一下圓、一下彎；再讓它一邊繞、一邊轉，守住永遠看不到的背面。', 'Walk the Moon around the Earth to see why it changes shape, then make it spin as it goes and keep its far side hidden.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="phase" aria-selected="${tab === 'phase'}"><span class="n">1</span><span class="t">🌗 ${T('月亮變臉秀', 'Moon face show')}<small>${T('收集八種月相', 'Collect eight phases')}</small></span></button>
          <button type="button" role="tab" data-tab="spin" aria-selected="${tab === 'spin'}"><span class="n">2</span><span class="t">🙈 ${T('看不到的背面', 'The hidden side')}<small>${T('一邊繞、一邊轉', 'Orbit and spin')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('太陽、地球和月亮', 'Sun, Earth and Moon')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            ${QUIZ.map((deg, i) => `<button type="button" class="spot" id="s-${deg}" aria-label="${T(`猜位置 ${i + 1}`, `Guess spot ${i + 1}`)}" hidden><span>❓</span></button>`).join('')}
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，大小和距離沒有照比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('月亮的三個祕密', 'Three Moon secrets')}</h2>
          <div class="steps">
            <article><div class="ico">💡</div><h3>${T('月亮自己不會發光', 'The Moon makes no light')}</h3><p>${T('月光其實是月亮反射的太陽光。月亮永遠有一半被太陽照亮，我們看到它「變臉」，只是那亮的一半有多少朝著地球。', 'Moonlight is really sunlight bouncing off the Moon. Half of the Moon is always lit by the Sun; its “changing face” is just how much of that lit half is turned toward Earth.')}</p></article>
            <article><div class="ico">🙈</div><h3>${T('永遠看不到的背面', 'The side we never see')}</h3><p>${T(`月亮繞地球一圈大約 ${M.SIDEREAL_DAYS} 天，自己轉一圈也是大約 ${M.SIDEREAL_DAYS} 天，所以永遠同一面朝著地球。背面直到 1959 年才第一次被太空船拍到：那裡坑坑洞洞，幾乎沒有暗暗的「海」。`, `The Moon takes about ${M.SIDEREAL_DAYS} days to go round the Earth and about ${M.SIDEREAL_DAYS} days to spin once, so the same side always faces us. The far side was first photographed by a spacecraft in 1959: it is covered in craters, with hardly any dark “seas”.`)}</p></article>
            <article><div class="ico">🏃</div><h3>${T('每年離家出走一點點', 'Leaving home, bit by bit')}</h3><p>${T(`月亮每年離地球遠大約 ${M.RECEDE_CM} 公分，差不多是指甲一年長的長度。阿波羅 11 號的太空人在月亮上放了反射鏡，科學家從地球打雷射過去，量光來回的時間，就知道月亮有多遠。`, `The Moon drifts about ${M.RECEDE_CM} cm farther from Earth each year, about as much as a fingernail grows. Apollo 11 astronauts left a mirror on the Moon; scientists fire lasers at it from Earth and time the light's round trip to measure the distance.`)}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${T(C.podcast.ep, 'Curiosity · Solar System 2')}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽：好奇號・宇宙大冒險》這一集：小可和小博繞到月球背面、降落在寧靜海、在黑色的白天看星星，還用掃描器發現月亮肚子裡藏著一顆大鐵球！', 'This experiment game goes with this episode of Science Good Listen: Curiosity Space Adventures. Xiaoke and Xiaobo fly round the far side, land on the Sea of Tranquility, see stars in a black daytime sky and scan a big iron ball hidden inside the Moon!')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的月亮島聽故事', 'Listen on Moon Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); phaseKey = ''; spinKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    QUIZ.forEach((deg) => { $(`#s-${deg}`).onclick = () => guess(deg); });
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e), G = geo();
      if (tab === 'phase') {
        if (!guessed) { if (!ph.anim) tone('sine', 300, 240, 0.12, 0.08); return; }   // 先猜，才能拖
        if (phaseDone()) return;
        ac(); drag = { tab }; canvas.setPointerCapture(e.pointerId); moveMoon(M.angleOf(x - G.E[0], y - G.E[1]));
      } else {
        if (sp.stage === 'win' || sp.stage === 'fail' || sp.stage === 'real') return;
        ac(); drag = { tab, a: Math.atan2(y - G.W.y, x - G.W.x) }; canvas.setPointerCapture(e.pointerId);
      }
    };
    canvas.onpointermove = (e) => {
      if (!drag || drag.tab !== tab) return;
      const [x, y] = toWorld(e), G = geo();
      if (tab === 'phase') moveMoon(M.angleOf(x - G.E[0], y - G.E[1]));
      else { const a = Math.atan2(y - G.W.y, x - G.W.x); twist(-M.wrap(a - drag.a)); drag.a = a; }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { drag = null; if (tab === 'phase') ph.lastMove = Math.min(ph.lastMove, time); };
    canvas.onkeydown = (e) => {
      const k = e.key;
      if (tab === 'phase') { if (k === 'ArrowRight' || k === 'ArrowUp') { nudge(1 / 3); e.preventDefault(); } else if (k === 'ArrowLeft' || k === 'ArrowDown') { nudge(-1 / 3); e.preventDefault(); } }
      else if (k === 'ArrowLeft') { twist(8 * D); e.preventDefault(); } else if (k === 'ArrowRight') { twist(-8 * D); e.preventDefault(); } else if ((k === ' ' || k === 'Enter') && sp.stage === 'ready') { start(); e.preventDefault(); }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = geo().view, k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'phase') { stepPhase(dt); drawPhase(); } else { stepSpin(dt); drawSpin(); }
      screen(); placeSpots();
    }
    requestAnimationFrame(frame);
  }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__moonface = { ph, sp, M, guess, moveMoon, nudge, snap, resetAlbum, start, twist, retry, real, setTab, geo, get album() { return album; }, get guessed() { return guessed; }, get results() { return results; }, get cam() { return cam; }, get mode() { return mode; } };
})();
