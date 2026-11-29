'use strict';
// 最熱的行星是誰？——行星實驗台（距離＋大氣毯子→白天／晚上的溫度、派著陸器），再到金星上空找回著陸器（飆車的雲）。規則和數字來自 hotplanet-model.js。
(() => {
  const C = window.CONFIG, M = window.HotplanetModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'heat';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const TAU = Math.PI * 2;
  const ease = (u) => (u < 0.5 ? 2 * u * u : 1 - ((-2 * u + 2) ** 2) / 2);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const PL = {
    mercury: {
      sym: '☿', name: ['水星', 'Mercury'], hint: ['離太陽最近、沒有毯子', 'closest to the Sun, no blanket'],
      made: ['<b>做出水星了！</b>離太陽最近，又沒有毯子：白天被曬到<b>四百多度</b>，太陽一下山，熱全部跑回太空，晚上變成<b>零下一百八十度</b>。一下烤箱、一下冰庫！', '<b>You made Mercury!</b> Closest to the Sun and no blanket: in the day it bakes at <b>over 400&nbsp;°C</b>, and once the Sun sets all the heat escapes to space and the night drops to <b>−180&nbsp;°C</b>. Oven, then freezer!'],
    },
    venus: {
      sym: '♀', name: ['金星', 'Venus'], hint: ['比水星遠、超厚的毯子', 'farther than Mercury, extra-thick blanket'],
      made: ['<b>做出金星了！</b>它比水星離太陽遠，可是厚厚的<b>二氧化碳毯子</b>把熱關在裡面跑不掉，白天晚上都是<b>四百六十多度</b>，比水星的白天還熱！這就是<b>溫室效應</b>。', '<b>You made Venus!</b> It is farther from the Sun than Mercury, but its thick <b>carbon-dioxide blanket</b> traps the heat, so day and night it is <b>over 460&nbsp;°C</b>, hotter than Mercury’s day! That is the <b>greenhouse effect</b>.'],
    },
    earth: {
      sym: '🜨', name: ['地球', 'Earth'], hint: ['距離和毯子都剛剛好', 'just-right distance and blanket'],
      made: ['<b>做出地球了！</b>距離剛好，毯子也剛好，平均大約 <b>15 度</b>，白天晚上差不多，水可以是液體。如果把地球的毯子拿掉，會變成零下 18 度喔！', '<b>You made Earth!</b> Just the right distance and a just-right blanket: about <b>15&nbsp;°C</b> on average, with day and night not too different, so water can stay liquid. Take Earth’s blanket away and it would be −18&nbsp;°C!'],
    },
    mars: {
      sym: '♂', name: ['火星', 'Mars'], hint: ['', ''],
      made: ['這是<b>火星</b>！離太陽比較遠，毯子又很薄，平均大約<b>零下 60 度</b>，晚上更冷。', 'This is <b>Mars</b>! Farther from the Sun with a very thin blanket, it averages about <b>−60&nbsp;°C</b>, and colder at night.'],
    },
  };
  const BLANKET = [['沒有', 'None'], ['很薄', 'Thin'], ['剛好', 'Just right'], ['很厚', 'Thick'], ['超厚', 'Extra thick']];
  // 金星地面上的三個著陸點（角度是跟著地面一起轉的位置）
  const SITES = [
    { id: 'volcano', ico: '🌋', name: ['大火山', 'the big volcano'], a: -2.25 },
    { id: 'mountain', ico: '⛰️', name: ['高山', 'the tall mountains'], a: -0.15 },
    { id: 'crater', ico: '🕳️', name: ['隕石坑', 'the crater'], a: 1.95 },
  ];
  const HEAT_KEYS = ['mercury', 'venus', 'earth', 'lander'], CLOUD_KEYS = ['volcano', 'mountain', 'crater', 'race'];

  // ---------- 狀態 ----------
  const saved = load('kidsci-hotplanet-stars', {});
  const stars = {
    heat: HEAT_KEYS.filter((k) => Array.isArray(saved?.heat) && saved.heat.includes(k)),
    cloud: CLOUD_KEYS.filter((k) => Array.isArray(saved?.cloud) && saved.cloud.includes(k)),
  };
  const has = (g, k) => stars[g].includes(k);
  function award(g, k) { if (has(g, k)) return false; stars[g].push(k); save('kidsci-hotplanet-stars', stars); return true; }
  const ht = { guess: null, d: 1.3, b: 1, px: 1.3, day: 0, night: 0, drag: false, moved: false, mode: 'lab', note: null, last: null, fresh: null };
  { const t = M.temps(ht.d, ht.b); ht.day = t.day; ht.night = t.night; }
  const ld = { stage: 'descend', t: 0, min: 0, photos: 0, send: 0, flash: 0, passed: false, snaps: [] };
  const cl = { stage: 'intro', round: 0, t: 0, t0: 0, flag: null, landT: 0, anim: null, guess: null, ok: null, raceGuess: null, raceFrom: 0, swirl: 0 };
  const clouds = [
    { r: 205, off: 0, s: 1.15, k: 0 }, { r: 150, off: 0, s: 0.95, k: 1 }, { r: 205, off: 0, s: 1.0, k: 2 },
    { r: 120, off: 0, s: 0.85, k: 3 }, { r: 175, off: 0, s: 1.05, k: 1 },
  ];
  const CLOUD_GAP = [0, 0.78, 2.3, 3.9, 5.4];
  const LANDER_R = 160, FEATURE_R = 92;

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
  const view = { x0: -500, x1: 500, y0: -290, y1: 290 };
  let cam = { s: 1, ox: 0, oy: 0 };
  const wide = () => cw / Math.max(1, ch) > 1.55;
  const viewTarget = () => (tab === 'cloud' ? { x0: -340, x1: 340, y0: -335, y1: 335 } : wide() ? { x0: -500, x1: 500, y0: -290, y1: 290 } : { x0: -305, x1: 305, y0: -290, y1: 265 });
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
    Object.assign(view, viewTarget()); fit();
  }
  function world() { const j = shake > 0 && !reduce ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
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
    el.textContent = text; el.style.left = `${clamp(sx(x), Math.min(cw / 2, 160), Math.max(cw / 2, cw - 160))}px`; el.style.top = `${clamp(sy(y), 64, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };
  const STARS = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(0.4, 1.5), w: rnd(TAU) }));
  function space(top = '#0a1430', bottom = '#04070f') {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, top); g.addColorStop(1, bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    for (const s of STARS) { ctx.globalAlpha = 0.45 + 0.4 * Math.sin(time * 1.3 + s.w); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * cw, s.y * ch, s.r, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1; world();
  }
  /** 畫面正中央一塊深色底，上面幾行字（用螢幕像素量，手機也不會超出去）。 */
  function pill(lines) {
    screen();
    let w = 0, h = 0;
    for (const [t, size] of lines) { ctx.font = `900 ${size}px system-ui, sans-serif`; w = Math.max(w, ctx.measureText(t).width); h += size * 1.35; }
    const cx = sx(0), cy = sy(0);
    ctx.fillStyle = 'rgba(11,18,40,.78)'; ctx.beginPath(); ctx.roundRect(cx - w / 2 - 16, cy - h / 2 - 10, w + 32, h + 20, 18); ctx.fill();
    world();
    let y = -h / 2 / cam.s;
    for (const [t, size, color] of lines) { y += (size * 1.35) / 2 / cam.s; label(t, 0, y, { size, weight: 900, color }); y += (size * 1.35) / 2 / cam.s; }
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  // ---------- 行星實驗台 ----------
  function lay() {
    return wide()
      ? { sunX: -610, sunR: 210, x0: -330, x1: 300, ty: -80, pr: 58, bx0: -420, bx1: 440, by: [128, 208], bh: 22, tick: 238 }
      : { sunX: -445, sunR: 155, x0: -235, x1: 272, ty: -140, pr: 44, bx0: -285, bx1: 285, by: [92, 172], bh: 22, tick: 202 };
  }
  const dToX = (d, Lo = lay()) => mix(Lo.x0, Lo.x1, (d - M.D_MIN) / (M.D_MAX - M.D_MIN));
  const xToD = (x, Lo = lay()) => mix(M.D_MIN, M.D_MAX, (x - Lo.x0) / (Lo.x1 - Lo.x0));
  const T_MIN = -200, T_MAX = 600;
  const face = (t) => (t < -40 ? '🥶' : t < 45 ? '🙂' : t < 150 ? '🥵' : '🔥');
  const planetColor = ['#a59d94', '#c4693d', '#2f7fc9', '#d9b273', '#f0d58c'];
  const haloColor = (b) => (b >= 3 ? '245,198,110' : '150,205,255');
  const TRAP = [0, 0.3, 0.55, 0.85, 1];

  function setD(d, snap) {
    if (ht.mode !== 'lab') return;
    const nd = snap ? M.snapD(d) : M.clampD(d);
    if (nd === ht.d) return;
    ht.d = nd; ht.moved = true;
    if (snap) check();
    updateHeat();
  }
  function setB(b) {
    if (ht.mode !== 'lab' || !ht.guess) return;
    b = M.clampB(b); if (b === ht.b) return;
    ac(); ht.b = b; ht.moved = true; pop(330 + b * 110, 0.1);
    check(); renderPanel();
  }
  function guess(id) {
    if (ht.guess) return;
    ac(); ht.guess = id; pop(620, 0.12);
    renderPanel();
  }
  /** 現在的設定像不像哪一顆行星，像的話就完成任務。 */
  function check() {
    const id = M.lookalike(ht.d, ht.b);
    if (id === ht.last) return;
    ht.last = id;
    if (!id) { ht.note = null; renderPanel(); return; }
    ht.note = id;
    const Lo = lay();
    if (id !== 'mars' && award('heat', id)) { ht.fresh = id; ding(); floatText(T(`做出${PL[id].name[0]}了！`, `You made ${PL[id].name[1]}!`), dToX(ht.d), Lo.ty - Lo.pr - 40); if (id === 'venus') boom(0.25); }
    else if (id === 'mars') { pop(700, 0.1); floatText(T('這是火星！', "That's Mars!"), dToX(ht.d), Lo.ty - Lo.pr - 40); }
    else pop(760, 0.08);
    renderPanel();
  }
  function drawPlanet(x, y, r, b) {
    // 毯子（大氣）：一層一層的光暈，越厚越多層
    const col = haloColor(b);
    for (let i = b; i >= 1; i--) { ctx.fillStyle = `rgba(${col},${0.1 + 0.05 * (b >= 4 ? 1 : 0)})`; ctx.beginPath(); ctx.arc(x, y, r + 7 * i + 2, 0, TAU); ctx.fill(); }
    if (b > 0) { ctx.strokeStyle = `rgba(${col},.55)`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 7 * b + 2, 0, TAU); ctx.stroke(); }
    // 二氧化碳小分子：O=C=O
    for (let i = 0; i < b * 3; i++) {
      const a = (i / (b * 3)) * TAU + time * (0.25 + (i % 3) * 0.05), rr = r + 4 + ((i * 7) % (7 * b));
      const mx = x + Math.cos(a) * rr, my = y + Math.sin(a) * rr, ta = a * 2 + time;
      ctx.fillStyle = '#ff7b6b'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(mx + Math.cos(ta) * 3.6 * s, my + Math.sin(ta) * 3.6 * s, 2.3, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#3b4250'; ctx.beginPath(); ctx.arc(mx, my, 2.5, 0, TAU); ctx.fill();
    }
    // 星球本體
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
    ctx.fillStyle = planetColor[b]; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    if (b <= 1) { ctx.fillStyle = b ? 'rgba(120,40,20,.35)' : 'rgba(60,55,50,.35)'; for (const [dx, dy, k] of [[-0.4, -0.3, 0.22], [0.25, 0.35, 0.17], [0.45, -0.4, 0.12], [-0.2, 0.5, 0.1], [0.05, -0.05, 0.14]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, k * r, 0, TAU); ctx.fill(); } }
    if (b === 2) { ctx.fillStyle = '#3f9d58'; for (const [dx, dy, kx, ky] of [[-0.35, -0.2, 0.32, 0.22], [0.3, 0.3, 0.28, 0.2], [0.4, -0.45, 0.16, 0.12]]) { ctx.beginPath(); ctx.ellipse(x + dx * r, y + dy * r, kx * r, ky * r, 0.4, 0, TAU); ctx.fill(); } ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = r * 0.09; ctx.lineCap = 'round'; for (const k of [-0.55, 0.05, 0.6]) { ctx.beginPath(); ctx.moveTo(x - r * 0.7 + Math.sin(time * 0.6 + k) * 6, y + k * r); ctx.lineTo(x + r * 0.2 + Math.sin(time * 0.6 + k) * 6, y + k * r - 4); ctx.stroke(); } }
    if (b >= 3) { ctx.strokeStyle = b === 4 ? 'rgba(255,250,225,.6)' : 'rgba(255,240,200,.35)'; ctx.lineWidth = r * 0.16; for (const k of [-0.6, -0.2, 0.2, 0.6]) { ctx.beginPath(); for (let u = -1.1; u <= 1.1; u += 0.1) ctx.lineTo(x + u * r, y + k * r + Math.sin(u * 3 + time * 0.8 + k * 4) * r * 0.06); ctx.stroke(); } }
    // 晚上那一面（右邊）比較暗
    const g = ctx.createLinearGradient(x - r * 0.15, 0, x + r, 0); g.addColorStop(0, 'rgba(4,8,22,0)'); g.addColorStop(0.35, 'rgba(4,8,22,.62)'); g.addColorStop(1, 'rgba(4,8,22,.8)');
    ctx.fillStyle = g; ctx.fillRect(x - r * 0.15, y - r, r * 1.2, 2 * r);
    const h = ctx.createRadialGradient(x - r * 0.5, y - r * 0.3, 0, x - r * 0.5, y - r * 0.3, r * 1.1); h.addColorStop(0, 'rgba(255,250,220,.35)'); h.addColorStop(1, 'rgba(255,250,220,0)');
    ctx.fillStyle = h; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    ctx.restore();
  }
  function heatArrows(x, y, r, b) {
    // 熱（紅外線）想跑回太空：沒有毯子就跑掉；有毯子的會被擋回來
    const out = r + 7 * b + 4, n = 7;
    for (let k = 0; k < n; k++) {
      const a = -1.05 + (k / (n - 1)) * 2.1, p = (time * 0.55 + k * 0.37) % 1, trapped = k / n < TRAP[b] - 0.01;
      let s0, s1, dir = 1, alpha;
      if (trapped) { const back = p > 0.5; const u = back ? (p - 0.5) * 2 : p * 2; const s = back ? mix(out, r, u) : mix(r, out, u); s0 = s; s1 = back ? s + 18 : s - 18; dir = back ? -1 : 1; alpha = 0.9; if (s1 < r) s1 = r; }
      else { s0 = r + 6 + p * 95; s1 = s0 - 20; alpha = 1 - p; }
      if (s1 < r && !trapped) continue;
      const ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
      ctx.strokeStyle = `rgba(255,110,80,${alpha})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i <= 8; i++) { const s = mix(s1, s0, i / 8), w = Math.sin(i * 1.6 + time * 9) * 3; ctx.lineTo(x + ca * s + nx * w, y + sa * s + ny * w); }
      ctx.stroke();
      const hx = x + ca * s0, hy = y + sa * s0;
      ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.moveTo(hx + ca * 7 * dir, hy + sa * 7 * dir); ctx.lineTo(hx + nx * 5 - ca * 3 * dir, hy + ny * 5 - sa * 3 * dir); ctx.lineTo(hx - nx * 5 - ca * 3 * dir, hy - ny * 5 - sa * 3 * dir); ctx.fill();
    }
  }
  function thermo(Lo, y, value, title, i) {
    const x0 = Lo.bx0, x1 = Lo.bx1, h = Lo.bh, bx = (t) => mix(x0 + 18, x1, (clamp(t, T_MIN, T_MAX) - T_MIN) / (T_MAX - T_MIN));
    label(title, x0, y - 34, { align: 'left', size: 14, color: i ? '#bfe6ff' : '#ffe2b8' });
    ctx.fillStyle = '#0b1626'; rrect(x0 + 6, y - h / 2, x1 - x0 - 6, h, h / 2); ctx.fill();
    ctx.strokeStyle = '#ffffff40'; ctx.lineWidth = 2; ctx.stroke();
    // 水是液體的範圍（0–100 度）
    ctx.fillStyle = 'rgba(110,220,160,.16)'; ctx.fillRect(bx(0), y - h / 2 + 2, bx(100) - bx(0), h - 4);
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, '#5aa9ff'); g.addColorStop((0 - T_MIN) / (T_MAX - T_MIN), '#bfe8ff'); g.addColorStop((60 - T_MIN) / (T_MAX - T_MIN), '#ffe08a'); g.addColorStop((300 - T_MIN) / (T_MAX - T_MIN), '#ff8a3d'); g.addColorStop(1, '#ff3d2e');
    ctx.fillStyle = g; rrect(x0 + 6, y - h / 2 + 4, Math.max(h, bx(value) - x0 - 6), h - 8, (h - 8) / 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x0 + 6, y, h * 0.8, 0, TAU); ctx.fillStyle = value > 100 ? '#ff6a3d' : value > 0 ? '#ffd27a' : '#5aa9ff'; ctx.fill(); ctx.strokeStyle = '#ffffff70'; ctx.stroke();
    for (const t of [0, 100, 327]) { ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx(t), y - h / 2 - 3); ctx.lineTo(bx(t), y + h / 2 + 3); ctx.stroke(); }
    // 數字泡泡
    const vx = bx(value), txt = `${Math.round(value)}°C ${face(value)}`;
    screen(); ctx.font = `900 ${Math.round(clamp(cam.s * 26, 16, 24))}px system-ui, sans-serif`; const tw = ctx.measureText(txt).width / cam.s + 22; world();
    let bxp = vx + 16; if (bxp + tw > x1 + 6) bxp = vx - 16 - tw;
    const byp = y - 16;
    ctx.fillStyle = 'rgba(11,22,38,.94)'; rrect(bxp, byp, tw, 32, 12); ctx.fill(); ctx.strokeStyle = value > 150 ? '#ff8a3d' : value < -40 ? '#7fd6e0' : '#f4c26f'; ctx.lineWidth = 2; ctx.stroke();
    label(txt, bxp + tw / 2, byp + 16, { size: clamp(cam.s * 26, 16, 24), weight: 900 });
  }
  function drawHeat() {
    const Lo = lay(), px = dToX(ht.px, Lo), y = Lo.ty, r = Lo.pr;
    space();
    // 太陽
    const sg = ctx.createRadialGradient(Lo.sunX, y, Lo.sunR * 0.6, Lo.sunX, y, Lo.sunR * 1.5); sg.addColorStop(0, 'rgba(255,200,80,.55)'); sg.addColorStop(1, 'rgba(255,160,40,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(Lo.sunX, y, Lo.sunR * 1.5, 0, TAU); ctx.fill();
    const sb = ctx.createRadialGradient(Lo.sunX + 30, y - 30, 10, Lo.sunX, y, Lo.sunR); sb.addColorStop(0, '#fff6c8'); sb.addColorStop(0.6, '#ffd35a'); sb.addColorStop(1, '#ff9d2e');
    ctx.fillStyle = sb; ctx.beginPath();
    for (let i = 0; i <= 90; i++) { const a = (i / 90) * TAU, rr = Lo.sunR + Math.sin(a * 9 + time * 2) * 4; ctx.lineTo(Lo.sunX + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.fill();
    label(T('太陽', 'Sun'), Lo.sunX + Lo.sunR - 40, y + Lo.sunR * 0.55, { size: 15, color: '#2a1206', outline: 'rgba(255,230,160,.9)' });
    // 軌道
    for (const p of M.PLANETS) {
      const R = dToX(p.d, Lo) - Lo.sunX, on = Math.abs(ht.d - p.d) < 0.001;
      ctx.strokeStyle = on ? 'rgba(244,194,111,.8)' : 'rgba(180,210,240,.28)'; ctx.lineWidth = on ? 2.5 : 1.5; ctx.setLineDash([6, 8]);
      ctx.beginPath(); ctx.arc(Lo.sunX, y, R, -0.42, 0.42); ctx.stroke(); ctx.setLineDash([]);
      label(PL[p.id].name[lang], Lo.sunX + R, y + r + 52, { size: 13, color: on ? '#f4c26f' : '#a9c3dc' });
    }
    // 陽光
    const sun = M.sunlight(ht.px), sx0 = Lo.sunX + Lo.sunR + 6, sx1 = px - r - 4;
    if (sx1 > sx0 + 6) {
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const yy = y + (i - 2.5) * r * 0.3;
        ctx.strokeStyle = `rgba(255,224,120,${clamp(0.18 + sun * 0.09, 0.2, 0.85)})`; ctx.lineWidth = clamp(1 + sun * 0.7, 1.5, 6);
        ctx.setLineDash([14, 12]); ctx.lineDashOffset = -time * 70 - i * 9; ctx.beginPath(); ctx.moveTo(sx0, yy); ctx.lineTo(sx1, yy); ctx.stroke();
      }
      ctx.setLineDash([]); ctx.lineDashOffset = 0;
    }
    heatArrows(px, y, r, ht.b);
    drawPlanet(px, y, r, ht.b);
    label('☀️', px - r - 7 * ht.b - 14, y - r * 0.55, { size: 15 });
    label('🌙', px + r + 7 * ht.b + 14, y - r * 0.55, { size: 15 });
    const like = M.lookalike(ht.d, ht.b);
    if (like) label(T(`像${PL[like].name[0]}！`, `Like ${PL[like].name[1]}!`), px, y - r - 7 * ht.b - 22, { size: 17, color: '#f4c26f', weight: 900 });
    // 還沒拖過：手指提示
    if (!ht.moved && ht.guess) { const u = (time * 0.7) % 1; ctx.globalAlpha = Math.sin(u * Math.PI); ctx.font = '40px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', px + mix(-50, 50, u), y + r + 10); ctx.globalAlpha = 1; label(T('← 拖動行星 →', '← drag the planet →'), px, y - r - 7 * ht.b - 22, { size: 14 }); }
    thermo(Lo, Lo.by[0], ht.day, T('☀️ 白天那一面', '☀️ Day side'), 0);
    thermo(Lo, Lo.by[1], ht.night, T('🌙 晚上那一面', '🌙 Night side'), 1);
    const bx = (t) => mix(Lo.bx0 + 18, Lo.bx1, (t - T_MIN) / (T_MAX - T_MIN));
    label(T('0° 結冰', '0° ice'), bx(0), Lo.tick, { size: 11.5, color: '#bfe8ff' });
    label(T('100° 水滾', '100° boils'), bx(100), Lo.tick + (wide() ? 0 : 16), { size: 11.5, color: '#9fe3b4' });
    label(T('327° 鉛熔化', '327° lead melts'), bx(327), Lo.tick, { size: 11.5, color: '#ffc58a' });
  }

  // ---------- 金星著陸器 ----------
  function startLander() {
    ac(); ht.mode = 'lander'; ht.drag = false;
    Object.assign(ld, { stage: 'descend', t: 0, min: 0, photos: 0, send: 0, flash: 0, passed: false, snaps: [] });
    tone('sine', 1200, 300, 1.6, 0.08); burst('lowpass', 1400, 200, 2.2, 0.25);
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.stage').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  function backToLab() { ht.mode = 'lab'; stopRoar(); renderPanel(); }
  function takePhoto() {
    if (ht.mode !== 'lander' || ld.stage !== 'alive' || ld.send > 0) return;
    ac(); ld.photos++; ld.send = M.PHOTO_MIN; ld.flash = 1;
    ld.snaps.push({ t: 0, x: rnd(-40, 40) });
    burst('highpass', 5000, 2500, 0.07, 0.35); tone('square', 1400, 1400, 0.04, 0.04, 0.05);
    tone('sine', 900, 1500, 0.5, 0.05, 0.12);
    renderPanel();
  }
  function stepLander(dt) {
    ld.t += dt; ld.flash = Math.max(0, ld.flash - dt * 3);
    for (const s of ld.snaps) s.t += dt;
    if (ld.stage === 'descend' && ld.t > 2.6) { ld.stage = 'alive'; ld.t = 0; boom(0.3); if (!reduce) shake = 0.25; setRoar(0.12, 200); renderPanel(); }
    else if (ld.stage === 'alive') {
      ld.min += dt * M.MIN_PER_SEC;
      const was = ld.send; ld.send = Math.max(0, ld.send - dt * M.MIN_PER_SEC);
      if (was > 0 && ld.send === 0) { pop(980, 0.08); renderPanel(); }
      setRoar(0.1 + 0.25 * M.heatOf(ld.min), 160 + 300 * M.heatOf(ld.min));
      if (!ld.passed && ld.min >= M.DESIGN_MIN) { ld.passed = true; ding(); floatText(T('超過設計的 32 分鐘了！', 'Past its 32-minute design life!'), 0, -120); renderPanel(); }
      if (!M.alive(ld.min)) {
        ld.min = M.LANDER_MIN; ld.stage = 'dead'; ld.t = 0; stopRoar();
        burst('bandpass', 2400, 300, 0.9, 0.3, 0, 2); tone('sawtooth', 300, 60, 1.1, 0.1);
        if (ld.photos >= M.PHOTO_GOAL && award('heat', 'lander')) { ht.fresh = 'lander'; setTimeout(ding, 600); }
        renderPanel();
      }
      updateLander();
    }
  }
  const fmtMin = (m) => { m = Math.floor(m); const h = Math.floor(m / 60), mm = m % 60; return h ? T(`${h} 小時 ${mm} 分`, `${h} h ${mm} min`) : T(`${mm} 分鐘`, `${mm} min`); };
  function drawLander() {
    const w = wide(), gy = 140, top = w ? -232 : -205, half = w ? 330 : 222;
    // 黃橘色的天空和地面（金星 13 號拍到的樣子）
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#d98a2e'); g.addColorStop(0.55, '#f3c46e'); g.addColorStop(1, '#f7d891');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    ctx.fillStyle = 'rgba(255,240,200,.18)'; for (let i = 0; i < 5; i++) { const x = ((i * 260 + time * 14) % 1400) - 700; ctx.beginPath(); ctx.ellipse(x, top + 40 + i * 22, 200, 14, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#a7672e'; ctx.beginPath(); ctx.moveTo(-900, 600); ctx.lineTo(-900, gy); for (let x = -900; x <= 900; x += 40) ctx.lineTo(x, gy + Math.sin(x * 0.013) * 6); ctx.lineTo(900, 600); ctx.fill();
    // 一片一片扁扁的石板
    for (const [x, y, rw] of [[-420, 30, 120], [-250, 70, 90], [-90, 120, 140], [170, 40, 110], [330, 95, 130], [460, 20, 80], [-480, 140, 100], [80, 180, 120]]) {
      ctx.fillStyle = '#8c5524'; ctx.beginPath(); ctx.ellipse(x, gy + y, rw, rw * 0.16, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#b9783a'; ctx.beginPath(); ctx.ellipse(x - 6, gy + y - 5, rw * 0.92, rw * 0.12, 0, 0, TAU); ctx.fill();
    }
    // 著陸器
    const heat = ld.stage === 'descend' ? 0 : M.heatOf(ld.min), down = ld.stage === 'descend' ? ease(clamp(ld.t / 2.6, 0, 1)) : 1;
    const lx = 0, ly = mix(top - 160, gy - 10, down) + (ld.stage === 'descend' ? Math.sin(ld.t * 5) * 6 : 0);
    if (ld.stage === 'descend') { ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(lx - 50 + i * 33, ly - 140 - i * 6); ctx.lineTo(lx - 50 + i * 33, ly - 90); ctx.stroke(); } }
    ctx.save(); ctx.translate(lx, ly); ctx.scale(w ? 1.3 : 1.05, w ? 1.3 : 1.05);
    ctx.fillStyle = '#5f6470'; ctx.beginPath(); ctx.ellipse(0, 0, 70, 16, 0, 0, TAU); ctx.fill();                 // 著陸環
    ctx.fillStyle = '#8b919c'; ctx.fillRect(-10, -36, 20, 30);
    const body = ctx.createRadialGradient(-14, -76, 4, 0, -64, 48); body.addColorStop(0, '#f2f4f7'); body.addColorStop(1, '#9aa1ad');
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(0, -66, 42, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c7ccd4'; ctx.beginPath(); ctx.ellipse(0, -112, 62, 11, 0, 0, TAU); ctx.fill();              // 上面的圓盤
    ctx.fillStyle = '#7d838e'; ctx.fillRect(-4, -150, 8, 34); ctx.beginPath(); ctx.arc(0, -152, 7, 0, TAU); ctx.fill(); // 天線
    ctx.fillStyle = '#26303f'; ctx.beginPath(); ctx.arc(-18, -58, 9, 0, TAU); ctx.fill(); ctx.fillStyle = '#7fd6e0'; ctx.beginPath(); ctx.arc(-20, -60, 3.5, 0, TAU); ctx.fill(); // 相機
    if (heat > 0) { ctx.fillStyle = `rgba(255,${Math.round(110 - heat * 80)},40,${heat * 0.55})`; ctx.beginPath(); ctx.arc(0, -66, 43, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -112, 63, 12, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    // 熱浪
    if (ld.stage !== 'descend') {
      ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) { const x = -300 + i * 120, p = (time * 0.5 + i * 0.3) % 1; ctx.beginPath(); for (let k = 0; k < 10; k++) ctx.lineTo(x + Math.sin(k + time * 4) * 5, gy - 10 - p * 120 - k * 8); ctx.stroke(); }
    }
    if (ld.stage === 'dead') { for (let i = 0; i < 6; i++) { const p = (ld.t * 0.4 + i / 6) % 1; ctx.fillStyle = `rgba(70,60,60,${0.5 * (1 - p)})`; ctx.beginPath(); ctx.arc(lx + Math.sin(i * 2 + p * 4) * 22, ly - 120 - p * 160, 16 + p * 30, 0, TAU); ctx.fill(); } }
    // 照片飛回地球
    for (const s of ld.snaps) { if (s.t > 1.6) continue; const u = s.t / 1.6; ctx.save(); ctx.translate(mix(lx - 20, half - 40, u) + s.x * (1 - u), mix(ly - 90, top + 10, u)); ctx.rotate(-0.3 + u); ctx.globalAlpha = 1 - u * 0.6; ctx.fillStyle = '#f6efe2'; ctx.fillRect(-22, -16, 44, 32); ctx.fillStyle = '#f0b45a'; ctx.fillRect(-18, -12, 36, 12); ctx.fillStyle = '#9a5a2a'; ctx.fillRect(-18, 0, 36, 12); ctx.restore(); }
    ctx.globalAlpha = 1;
    // 時間條：設計的 32 分鐘、真的 127 分鐘
    const tx = (m) => mix(-half + 20, half - 20, m / (M.LANDER_MIN + 8));
    ctx.fillStyle = 'rgba(11,22,38,.7)'; rrect(-half + 10, top - 14, half * 2 - 20, 28, 14); ctx.fill();
    ctx.fillStyle = '#ff8a3d'; rrect(-half + 14, top - 10, Math.max(20, tx(ld.min) - (-half + 14)), 20, 10); ctx.fill();
    for (const [m, txt] of [[M.DESIGN_MIN, T('設計 32 分', 'designed: 32 min')], [M.LANDER_MIN, T('真的 127 分', 'real: 127 min')]]) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx(m), top - 18); ctx.lineTo(tx(m), top + 18); ctx.stroke(); label(txt, tx(m), top + 32, { size: 12 }); }
    label(`⏱ ${fmtMin(ld.min)}`, 0, top - 36, { size: 20, weight: 900 });
    if (ld.stage === 'descend') label(T('穿過硫酸雲，往下降……', 'Falling through sulfuric-acid clouds…'), 0, gy + 60, { size: 15 });
    if (ld.stage === 'dead') label(T('📡 訊號中斷', '📡 Signal lost'), 0, gy + 60, { size: 20, weight: 900, color: '#ffe2b8' });
    if (ld.stage === 'alive' && ld.send <= 0 && ld.photos < 2) { const u = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(u * Math.PI); ctx.font = '42px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', lx + 70, ly - 40 + u * 14); ctx.globalAlpha = 1; }
    if (ld.flash > 0) { screen(); ctx.fillStyle = `rgba(255,255,255,${ld.flash * 0.7})`; ctx.fillRect(0, 0, cw, ch); world(); }
  }

  // ---------- 飆車的雲 ----------
  const site = () => SITES[Math.min(cl.round, SITES.length - 1)];
  const landerA = (t = cl.t) => M.groundAngle(t, site().a);
  const polar = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
  const cloudPos = (c, t = cl.t) => polar(c.r, M.cloudAngle(t, c.off));
  function placeClouds() {
    const la = landerA(), base = la - M.cloudAngle(cl.t, 0);
    clouds.forEach((c, i) => { c.off = base + CLOUD_GAP[i]; });
  }
  function startRound() {
    ac(); placeClouds();
    Object.assign(cl, { stage: 'land', landT: 0, flag: null, guess: null, ok: null, t0: cl.t, anim: null });
    tone('sine', 1300, 500, 1.8, 0.07);
    renderPanel();
  }
  function pickLandmark(kind) {
    if (cl.stage !== 'pick') return;
    ac(); cl.flag = kind; cl.stage = 'wait'; pop(kind === 'cloud' ? 760 : 520, 0.12);
    renderPanel();
  }
  function passDays() {
    if (cl.stage !== 'wait') return;
    ac(); const n = M.ROUND_DAYS[cl.round];
    cl.stage = 'passing'; cl.anim = { from: cl.t, to: cl.t + n, start: time, dur: reduce ? 0.6 : 1.3 * n };
    for (let i = 0; i < n; i++) burst('bandpass', 500, 1600, 1.2, 0.18, i * 1.3, 1.5);
    renderPanel();
  }
  function guessSpot(k) {
    if (cl.stage !== 'find') return;
    ac(); cl.guess = k; cl.ok = k === 0; cl.stage = 'reveal';
    if (cl.ok) { if (award('cloud', site().id)) cl.fresh = site().id; ding(); floatText(T('找到了！', 'Found it!'), ...polar(LANDER_R, landerA())); }
    else { tone('sine', 320, 160, 0.45, 0.16); if (!reduce) shake = 0.2; floatText(T('這裡沒有……', 'Not here…'), ...polar(LANDER_R, landerA() + (k * Math.PI) / 2)); }
    renderPanel();
  }
  function nextRound() {
    if (cl.stage !== 'reveal') return;
    if (cl.ok) cl.round++;
    if (cl.round >= SITES.length) { cl.stage = 'raceQ'; cl.fresh = null; ac(); pop(600, 0.1); renderPanel(); }
    else startRound();
  }
  function raceGuess(n) {
    if (cl.stage !== 'raceQ') return;
    ac(); cl.raceGuess = n; cl.stage = 'race'; cl.raceFrom = cl.t;
    cl.anim = { from: cl.t, to: cl.t + M.SPIN_DAYS, start: time, dur: reduce ? 2 : 9 };
    setRoar(0.12, 180); renderPanel();
  }
  function cloudAgain() { Object.assign(cl, { stage: 'intro', round: 0, flag: null, guess: null, ok: null, raceGuess: null, anim: null, fresh: null }); stopRoar(); renderPanel(); }
  function stepCloud(dt) {
    cl.swirl += dt * (cl.anim ? 0 : 0.05);
    if (cl.stage === 'land') { cl.landT += dt; if (cl.landT > 2.2) { cl.stage = 'pick'; boom(0.2); renderPanel(); } }
    if (cl.anim) {
      const u = clamp((time - cl.anim.start) / cl.anim.dur, 0, 1);
      cl.t = mix(cl.anim.from, cl.anim.to, cl.stage === 'race' ? u * u * (3 - 2 * u) : ease(u));
      if (cl.stage === 'race') { const lapsNow = M.cloudLaps(cl.t - cl.raceFrom); if (lapsNow !== cl.lastLap) { cl.lastLap = lapsNow; if (lapsNow % 5 === 0) pop(500 + lapsNow * 8, 0.05); } setRoar(0.1 + 0.2 * Math.sin(u * Math.PI), 200 + 900 * Math.sin(u * Math.PI)); }
      if (u >= 1) {
        cl.t = cl.anim.to; cl.anim = null;
        if (cl.stage === 'passing') { cl.stage = 'find'; pop(880, 0.1); }
        else if (cl.stage === 'race') { cl.stage = 'done'; stopRoar(); if (award('cloud', 'race')) cl.fresh = 'race'; cl.raceGuess === M.raceAnswer() ? ding() : pop(500, 0.12); boom(0.3); }
        renderPanel();
      }
      updateCloud();
    }
  }
  function drawCloudPuff(x, y, s, k, alpha = 0.92, flagged = false) {
    const P = [[[-16, 4, 13], [0, -6, 17], [17, 3, 12], [4, 8, 13]], [[-12, 0, 12], [6, -4, 14], [20, 4, 9], [-2, 8, 11]], [[-20, 6, 10], [-6, -4, 14], [10, -2, 13], [22, 6, 9], [2, 9, 12]], [[-10, 2, 11], [6, -2, 12], [0, 8, 10]]][k % 4];
    ctx.fillStyle = `rgba(150,110,50,${alpha * 0.25})`; for (const [dx, dy, r] of P) { ctx.beginPath(); ctx.arc(x + dx * s + 3, y + dy * s + 5, r * s, 0, TAU); ctx.fill(); }
    ctx.fillStyle = flagged ? `rgba(255,255,240,${alpha})` : `rgba(255,243,205,${alpha})`; for (const [dx, dy, r] of P) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fill(); }
    if (flagged) {
      ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y - 6 * s); ctx.lineTo(x, y - 40 * s); ctx.stroke();
      ctx.fillStyle = '#ff4d4d'; ctx.beginPath(); ctx.moveTo(x, y - 40 * s); ctx.lineTo(x + 22 * s, y - 33 * s); ctx.lineTo(x, y - 26 * s); ctx.fill();
    }
  }
  function drawFeature(id, x, y, flagged) {
    if (id === 'volcano') {
      ctx.fillStyle = '#7a3f22'; ctx.beginPath(); ctx.moveTo(x - 30, y + 16); ctx.lineTo(x - 9, y - 16); ctx.lineTo(x + 9, y - 16); ctx.lineTo(x + 30, y + 16); ctx.fill();
      ctx.fillStyle = '#ff7a2e'; ctx.beginPath(); ctx.ellipse(x, y - 16, 9, 3.5, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#ff9a3d'; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + k * 4, y - 14); ctx.quadraticCurveTo(x + k * 10, y - 2, x + k * 14, y + 8); ctx.stroke(); }
    } else if (id === 'mountain') {
      for (const [dx, h, w, c] of [[-14, 30, 20, '#6e4a2c'], [10, 38, 24, '#81583a'], [26, 22, 15, '#6e4a2c']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x + dx - w, y + 14); ctx.lineTo(x + dx, y + 14 - h); ctx.lineTo(x + dx + w, y + 14); ctx.fill(); ctx.fillStyle = '#e9e4dc'; ctx.beginPath(); ctx.moveTo(x + dx - w * 0.28, y + 14 - h * 0.72); ctx.lineTo(x + dx, y + 14 - h); ctx.lineTo(x + dx + w * 0.28, y + 14 - h * 0.72); ctx.fill(); }
    } else {
      ctx.fillStyle = '#e2a868'; ctx.beginPath(); ctx.ellipse(x, y, 30, 22, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#6a3a1e'; ctx.beginPath(); ctx.ellipse(x + 2, y + 2, 22, 15, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#8a5230'; ctx.beginPath(); ctx.ellipse(x + 5, y + 5, 12, 7, 0, 0, TAU); ctx.fill();
    }
    if (flagged) { ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + 24, y + 4); ctx.lineTo(x + 24, y - 34); ctx.stroke(); ctx.fillStyle = '#ff4d4d'; ctx.beginPath(); ctx.moveTo(x + 24, y - 34); ctx.lineTo(x + 46, y - 27); ctx.lineTo(x + 24, y - 20); ctx.fill(); }
  }
  function drawMiniLander(x, y, s = 1, ring = false) {
    if (ring) { ctx.strokeStyle = cl.ok ? '#7ee08a' : '#f4c26f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 22 + Math.sin(time * 5) * 3, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = '#5f6470'; ctx.beginPath(); ctx.ellipse(x, y + 6 * s, 12 * s, 4 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e6e9ee'; ctx.beginPath(); ctx.arc(x, y - 2 * s, 7.5 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c7ccd4'; ctx.beginPath(); ctx.ellipse(x, y - 10 * s, 11 * s, 2.6 * s, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y - 2 * s, 7.5 * s, 0, TAU); ctx.stroke();
  }
  function drawShip(x, y) {
    ctx.save(); ctx.translate(x, y + Math.sin(time * 1.6) * 5); ctx.rotate(-0.5);
    ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.moveTo(-8, 30); ctx.lineTo(0, 46 + Math.sin(time * 20) * 4); ctx.lineTo(8, 30); ctx.fill();
    ctx.fillStyle = '#e8eef5'; ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(20, -14, 16, 30); ctx.lineTo(-16, 30); ctx.quadraticCurveTo(-20, -14, 0, -40); ctx.fill();
    ctx.fillStyle = '#e2542a'; ctx.beginPath(); ctx.moveTo(-16, 14); ctx.lineTo(-28, 34); ctx.lineTo(-14, 30); ctx.fill(); ctx.beginPath(); ctx.moveTo(16, 14); ctx.lineTo(28, 34); ctx.lineTo(14, 30); ctx.fill();
    ctx.fillStyle = '#3fa9de'; ctx.beginPath(); ctx.arc(0, -8, 8, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    label(T('好奇號', 'Curiosity'), x, y + 50, { size: 12.5, color: '#d4fffa' });
  }
  const PLAINS = [[60, 0.4, 40, 22], [200, 1.2, 30, 18], [140, 2.7, 46, 26], [215, 3.6, 26, 16], [90, 4.3, 36, 20], [190, 5.4, 34, 20], [40, 3.2, 24, 14], [220, 0.2, 22, 12]];
  function drawCloud() {
    const R = 232, sA = M.sunAngle(cl.t, -2.6), showLander = cl.stage === 'land' || cl.stage === 'pick' || cl.stage === 'wait' || cl.stage === 'reveal';
    space('#0b1230', '#05070f');
    // 太陽的方向
    const [sxp, syp] = polar(300, sA);
    const sg = ctx.createRadialGradient(sxp, syp, 6, sxp, syp, 70); sg.addColorStop(0, 'rgba(255,220,120,.9)'); sg.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sxp, syp, 70, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(sxp, syp, 22, 0, TAU); ctx.fill();
    // 金星
    const glow = ctx.createRadialGradient(0, 0, R * 0.9, 0, 0, R * 1.12); glow.addColorStop(0, 'rgba(255,220,150,.35)'); glow.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, R * 1.12, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.clip();
    const base = ctx.createRadialGradient(-40, -40, 20, 0, 0, R); base.addColorStop(0, '#e2a865'); base.addColorStop(1, '#a8622f');
    ctx.fillStyle = base; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    for (const [r, a, w, h] of PLAINS) { const [x, y] = polar(r, M.groundAngle(cl.t, a)); ctx.fillStyle = 'rgba(120,60,25,.35)'; ctx.beginPath(); ctx.ellipse(x, y, w, h, a, 0, TAU); ctx.fill(); }
    SITES.forEach((s, i) => { const [x, y] = polar(FEATURE_R, M.groundAngle(cl.t, s.a)); drawFeature(s.id, x, y, cl.flag === 'ground' && i === cl.round && cl.stage !== 'intro'); });
    // 著陸器
    if (cl.stage === 'land') { const u = ease(clamp(cl.landT / 2.2, 0, 1)), [lx, ly] = polar(LANDER_R, landerA()); const x = mix(255, lx, u), y = mix(235, ly, u); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(255, 235); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]); drawMiniLander(x, y, mix(1.8, 1, u)); }
    else if (showLander && cl.stage !== 'reveal') { const [lx, ly] = polar(LANDER_R, landerA()); ctx.globalAlpha = cl.stage === 'wait' ? 1 : 1; drawMiniLander(lx, ly); ctx.globalAlpha = 1; }
    else if (cl.stage === 'passing') { const u = clamp((time - cl.anim.start) / 0.8, 0, 1), [lx, ly] = polar(LANDER_R, landerA()); ctx.globalAlpha = 1 - u; drawMiniLander(lx, ly); ctx.globalAlpha = 1; }
    // 雲：大片的漩渦，加上幾朵看得出形狀的雲
    const cA = M.cloudAngle(cl.t, cl.swirl);
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = 'rgba(255,240,205,.16)'; ctx.lineWidth = 16; ctx.beginPath();
      for (let u = 0; u <= 1.0001; u += 0.05) { const r = mix(30, R + 10, u), a = cA + (i * TAU) / 6 + u * 2.3; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.stroke();
    }
    const fast = cl.anim && cl.stage === 'race' ? Math.sin(clamp((time - cl.anim.start) / cl.anim.dur, 0, 1) * Math.PI) : 0;
    const flagC = cl.flag === 'cloud' && cl.stage !== 'intro';
    clouds.forEach((c, i) => { if (i === 0 && flagC) return; const [x, y] = cloudPos(c); drawCloudPuff(x, y, c.s, c.k, 0.92 - fast * 0.5); });
    if (fast > 0.2) { ctx.strokeStyle = `rgba(255,243,205,${fast * 0.35})`; for (const c of clouds) { ctx.lineWidth = 22 * c.s; ctx.beginPath(); ctx.arc(0, 0, c.r, 0, TAU); ctx.stroke(); } }
    // 晚上那一半
    const ng = ctx.createLinearGradient(Math.cos(sA) * R, Math.sin(sA) * R, -Math.cos(sA) * R, -Math.sin(sA) * R);
    ng.addColorStop(0, 'rgba(5,8,20,0)'); ng.addColorStop(0.48, 'rgba(5,8,20,0)'); ng.addColorStop(0.6, 'rgba(5,8,20,.5)'); ng.addColorStop(1, 'rgba(5,8,20,.7)');
    ctx.fillStyle = ng; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    if (flagC) { const [x, y] = cloudPos(clouds[0]); ctx.fillStyle = 'rgba(255,90,80,.22)'; ctx.beginPath(); ctx.arc(x, y, 36, 0, TAU); ctx.fill(); drawCloudPuff(x, y, clouds[0].s * 1.1, clouds[0].k, 0.98, true); }
    if (cl.stage === 'reveal') { const [lx, ly] = polar(LANDER_R, landerA()); drawMiniLander(lx, ly, 1.25, true); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,230,170,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
    // 賽跑：地面轉了多少（金色弧線）
    if (cl.stage === 'race' || cl.stage === 'done') {
      const turned = Math.min(1, (cl.t - cl.raceFrom) / M.SPIN_DAYS), a0 = M.groundAngle(cl.raceFrom, site().a);
      ctx.strokeStyle = '#f4c26f'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, R + 14, a0, a0 + turned * TAU); ctx.stroke();
      const laps = M.cloudLaps(cl.t - cl.raceFrom);
      const big = clamp(cam.s * 34, 17, 26);
      pill([[T(`☁️ 雲：${laps} 圈`, `☁️ Clouds: ${laps} laps`), big, '#fff3d6'], [T(`🪨 地面：${turned >= 0.999 ? 1 : turned.toFixed(2)} 圈`, `🪨 Ground: ${turned >= 0.999 ? 1 : turned.toFixed(2)} turn`), big * 0.78, '#f4c26f']]);
    }
    if (cl.stage === 'passing') { const d = cl.t - cl.t0; label(T(`📅 第 ${Math.min(M.ROUND_DAYS[cl.round], Math.floor(d) + 1)} 天`, `📅 Day ${Math.min(M.ROUND_DAYS[cl.round], Math.floor(d) + 1)}`), 0, 0, { size: 28, weight: 900, color: '#fff3d6' }); }
    // 旋轉方向的小箭頭
    if (cl.stage === 'intro' || cl.stage === 'pick') {
      ctx.strokeStyle = 'rgba(212,255,250,.7)'; ctx.lineWidth = 3; const a1 = -0.4, a2 = 0.5, rr = R + 22;
      ctx.beginPath(); ctx.arc(0, 0, rr, a1, a2); ctx.stroke();
      ctx.fillStyle = 'rgba(212,255,250,.9)'; const [ax, ay] = polar(rr, a2); ctx.beginPath(); ctx.moveTo(ax - 9, ay - 4); ctx.lineTo(ax + 6, ay + 12); ctx.lineTo(ax + 9, ay - 8); ctx.fill();
      label(T('雲和地面都往這邊轉', 'Clouds and ground both turn this way'), ...polar(rr + 30, 0.05), { size: 12, color: '#d4fffa' });
    }
    drawShip(262, 250);
    label(T('從金星北極的上空往下看', 'Looking down on Venus from above its north pole'), 0, -318, { size: 13, color: '#cfe3f1' });
    label(T('☀️ 太陽', '☀️ Sun'), ...polar(300, sA).map((v, i) => v + (i ? 36 : 0)), { size: 12.5, color: '#ffe27a' });
    if (cl.stage === 'land' || cl.stage === 'pick') { const [lx, ly] = polar(LANDER_R, landerA()); label(T('著陸器', 'Lander'), lx, ly + 26, { size: 12.5 }); }
  }

  // ---------- 版面 ----------
  const ball = (id) => `<i class="ball ${id}" aria-hidden="true"></i>`;
  const layers = (b) => `<span class="layers" aria-hidden="true">${b ? '<i></i>'.repeat(b) : '<i class="no"></i>'}</span>`;
  const nextHeat = () => ['mercury', 'venus', 'earth'].find((k) => !has('heat', k));
  function heatTalk() {
    if (ht.mode === 'lander') {
      if (ld.stage === 'descend') return T('著陸器穿過<b>硫酸做的雲</b>往下降……金星的空氣好濃好重，降落傘只用一下子，後面像沉進水裡一樣慢慢落下。', 'The lander falls through clouds made of <b>sulfuric acid</b>… Venus’s air is so thick and heavy that the parachute is used only briefly, and then it sinks slowly, as if through water.');
      if (ld.stage === 'dead') return ld.photos >= M.PHOTO_GOAL ? T(`訊號中斷了。你傳回了 <b>${ld.photos} 張照片</b>！真的<b>金星 13 號</b>（1982 年）在地面上撐了大約 <b>127 分鐘</b>，差不多<b>一部電影</b>那麼久，傳回了金星地面的彩色照片。`, `Signal lost. You sent back <b>${ld.photos} photos</b>! The real <b>Venera 13</b> (1982) lasted about <b>127 minutes</b> on the ground, about as long as <b>a movie</b>, and sent back colour pictures of the surface.`)
        : T(`訊號中斷了，只傳回 <b>${ld.photos} 張</b>照片。真的金星 13 號只撐了大約 127 分鐘，要把握時間！<b>再派一台</b>，這次一傳完就馬上拍下一張。`, `Signal lost, and only <b>${ld.photos}</b> photo${ld.photos === 1 ? '' : 's'} got home. The real Venera 13 lasted only about 127 minutes, so make every minute count! <b>Send another</b> and snap the next photo as soon as one is sent.`);
      if (ld.send > 0) return T('📡 照片傳送中……熱度一直往上升！', '📡 Sending the photo… and the heat keeps rising!');
      if (ld.passed) return T('已經超過原本設計的 <b>32 分鐘</b>了，它還在撐！地面大約 460 度，空氣壓力是地球的 <b>90 倍</b>。<b>繼續拍！</b>', 'It has passed its <b>32-minute</b> design life and is still going! The ground is about 460 °C and the air presses <b>90 times</b> harder than on Earth. <b>Keep snapping!</b>');
      return T('落地了！這裡大約 <b>460 度</b>，比烤披薩的烤箱還燙。<b>趁著陸器還沒被烤壞，快拍照傳回地球！</b>（按按鈕或點畫面）', 'Touchdown! It is about <b>460 °C</b> here, hotter than a pizza oven. <b>Snap photos and beam them home before the lander cooks!</b> (press the button or tap the picture)');
    }
    if (!ht.guess) return T('好奇號要去拜訪<b>水星</b>和<b>金星</b>！先猜猜看：太陽系裡<b>哪一顆行星最熱？</b>', 'The Curiosity is off to visit <b>Mercury</b> and <b>Venus</b>! First, a guess: <b>which planet in the solar system is the hottest?</b>');
    const like = M.lookalike(ht.d, ht.b);
    if (ht.note && like === ht.note) {
      let s = L(PL[like].made);
      if (like === 'venus' && ht.guess) s += ht.guess === 'venus' ? T(' 你一開始就猜對了！', ' You guessed right from the start!') : ht.guess === 'mercury' ? T(' 你猜水星？大部分的人都這樣猜！', ' You guessed Mercury? Most people do!') : '';
      return s;
    }
    if (!ht.moved) return T('我們來做實驗！<b>左右拖動行星</b>，讓它離太陽近一點或遠一點；再用下面的按鈕幫它<b>蓋上二氧化碳毯子</b>（大氣）。看看白天和晚上的溫度計！', 'Let’s experiment! <b>Drag the planet</b> closer to or farther from the Sun, then use the buttons below to <b>tuck it under a carbon-dioxide blanket</b> (air). Watch the day and night thermometers!');
    const t = M.temps(ht.d, ht.b);
    if (HEAT_KEYS.every((k) => has('heat', k))) return T('四個任務都完成了！<b>離太陽近不一定最熱</b>，大氣毯子才是關鍵。接下來，去看金星上<b>飆車的雲</b>！', 'All four missions done! <b>Closest is not always hottest</b>; the blanket of air is the key. Next, go and see Venus’s <b>racing clouds</b>!');
    if (ht.b === 0 && t.day - t.night > 250) return T('沒有毯子：白天被曬得好燙，太陽下山以後熱全部跑回太空，<b>晚上冷得要命</b>！看那些紅色的箭頭一直往外跑。', 'No blanket: the day bakes, but after sunset all the heat escapes to space and <b>the night is freezing</b>! See the red arrows flying away.');
    if (ht.b >= 3) return T('毯子好厚！紅色的熱箭頭<b>被擋回來</b>，熱跑不掉，白天和晚上差不多一樣熱。', 'What a thick blanket! The red heat arrows <b>bounce back</b>, so the heat cannot escape and day and night are almost equally hot.');
    const n = nextHeat();
    if (n) return T(`下一個任務：<b>做出${PL[n].name[0]}</b>（${PL[n].hint[0]}）。`, `Next mission: <b>make ${PL[n].name[1]}</b> (${PL[n].hint[1]}).`);
    return T('三顆行星都做出來了！金星的溫度最高，就去<b>派一台著陸器</b>下去看看吧。', 'All three planets made! Venus is the hottest, so <b>send a lander</b> down to see it.');
  }
  const SPOT_NAME = (s) => L(s.name);
  function cloudTalk() {
    const s = site(), n = M.ROUND_DAYS[Math.min(cl.round, 2)];
    switch (cl.stage) {
      case 'intro': return T('我們到了金星上空！金星整顆被<b>厚厚的雲</b>包住。小博要放一台著陸器下去，再用<b>地標</b>記住它在哪裡。按「放下著陸器」！', 'We have reached Venus! The whole planet is wrapped in <b>thick cloud</b>. Bo will drop a lander and use a <b>landmark</b> to remember where it is. Press “Drop the lander”!');
      case 'land': return T('著陸器降落中……', 'The lander is going down…');
      case 'pick': return T(`著陸器降落在<b>${SPOT_NAME(s)}</b>旁邊，正上方剛好有一朵雲。小博要記住這個地方：<b>你選哪一個當地標？</b>`, `The lander touched down next to <b>${SPOT_NAME(s)}</b>, with a cloud right above it. Bo needs to remember this place: <b>which one will you use as a landmark?</b>`);
      case 'wait': return cl.flag === 'cloud' ? T(`好，小博記住了<b>那朵雲</b>（插紅旗的）！好奇號要先繞去別的地方 ${n} 天，按「過 ${n} 天」。`, `OK, Bo is remembering <b>that cloud</b> (with the red flag)! The Curiosity will fly off for ${n} day${n > 1 ? 's' : ''}. Press “${n} day${n > 1 ? 's' : ''} later”.`) : T(`好，小博記住了<b>${SPOT_NAME(s)}</b>（插紅旗的）！好奇號要先繞去別的地方 ${n} 天，按「過 ${n} 天」。`, `OK, Bo is remembering <b>${SPOT_NAME(s)}</b> (with the red flag)! The Curiosity will fly off for ${n} day${n > 1 ? 's' : ''}. Press “${n} day${n > 1 ? 's' : ''} later”.`);
      case 'passing': return T('時間在跑……看看<b>雲</b>和<b>地面</b>，誰跑得快？', 'Time is flying… watch the <b>clouds</b> and the <b>ground</b>: which is faster?');
      case 'find': return T(`回來了！雲太厚，從太空看不到小小的著陸器。<b>它在哪一個圓圈下面？</b>${cl.flag === 'cloud' ? '（紅旗的雲在哪裡呢？）' : ''}`, `We are back! The clouds are too thick to see the tiny lander from space. <b>Which circle is it under?</b>${cl.flag === 'cloud' ? ' (Where is the red-flag cloud now?)' : ''}`);
      case 'reveal': {
        const deg = Math.round(((n * 360) / M.SPIN_DAYS) * 10) / 10;
        if (cl.ok) return cl.flag === 'cloud' ? T(`找到了！咦，你沒有跟著紅旗的雲走？對！雲 ${n} 天就跑了 ${n === 1 ? '¼' : n === 2 ? '½' : '¾'} 圈，地面卻只轉了大約 ${deg} 度，著陸器還在${SPOT_NAME(s)}旁邊。`, `Found it! You didn’t follow the red-flag cloud? Right! In ${n} day${n > 1 ? 's' : ''} the cloud went ${n === 1 ? '¼' : n === 2 ? '½' : '¾'} of the way round, but the ground turned only about ${deg}°, so the lander is still by ${SPOT_NAME(s)}.`)
          : T(`找到了！地面轉得超慢，${n} 天才轉了大約 ${deg} 度，著陸器還乖乖待在${SPOT_NAME(s)}旁邊。<b>不會動的東西</b>才是好地標！`, `Found it! The ground turns very slowly, only about ${deg}° in ${n} day${n > 1 ? 's' : ''}, so the lander is still sitting by ${SPOT_NAME(s)}. <b>Things that stay put</b> make good landmarks!`);
        return cl.flag === 'cloud' ? T(`這裡沒有！你跟著的雲<b>飆車跑掉了</b>：${n} 天就跑了 ${n === 1 ? '¼' : n === 2 ? '½' : '¾'} 圈。著陸器還在<b>${SPOT_NAME(s)}</b>旁邊（綠色圓圈）。地標要選<b>不會跑的東西</b>，再試一次！`, `Not here! The cloud you followed <b>raced away</b>: ${n === 1 ? '¼' : n === 2 ? '½' : '¾'} of the way round in ${n} day${n > 1 ? 's' : ''}. The lander is still by <b>${SPOT_NAME(s)}</b> (the green circle). Choose a landmark that <b>stays put</b>, and try again!`)
          : T(`這裡沒有！著陸器還在<b>${SPOT_NAME(s)}</b>旁邊（綠色圓圈）。看插紅旗的地標找，再試一次！`, `Not here! The lander is still by <b>${SPOT_NAME(s)}</b> (the green circle). Look for the red-flag landmark and try again!`);
      }
      case 'raceQ': return T('三台著陸器都找到了！最後挑戰：金星的地面要 <b>243 天</b>才轉一圈。<b>這段時間，雲會跑幾圈？</b>', 'All three landers found! Final challenge: the ground of Venus takes <b>243 days</b> to turn once. <b>How many laps do the clouds run in that time?</b>');
      case 'race': return T('賽跑開始！雲一圈又一圈……地面還在慢慢轉……', 'And they’re off! The clouds lap again and again… the ground is still slowly turning…');
      case 'done': return (cl.raceGuess === M.raceAnswer() ? T('猜對了！', 'You got it! ') : T(`你猜 ${cl.raceGuess} 圈，比真的少好多！`, `You guessed ${cl.raceGuess}, far fewer than the real answer! `)) + T('地面轉一圈的時間，雲已經跑了<b>大約 60 圈</b>！這叫做<b>超級旋轉</b>，雲比地面快 60 倍，科學家到現在還在研究為什麼。', 'While the ground turns once, the clouds run <b>about 60 laps</b>! This is called <b>super-rotation</b>: the clouds go 60 times faster than the ground, and scientists are still working out why.');
      default: return '';
    }
  }
  function fmtTurns(x) {
    if (x < 0.005) return T('0 圈', '0 laps');
    const q = Math.round(x * 4);
    if (Math.abs(x * 4 - q) < 0.03 && x < 4) { const w = Math.floor(q / 4), r = ['', '¼', '½', '¾'][q % 4]; return `${w || ''}${w && r ? ' ' : ''}${r} ${T('圈', w > 1 || (w === 1 && r) ? 'laps' : 'lap')}`; }
    return T(`${x.toFixed(x < 10 ? 1 : 0)} 圈`, `${x.toFixed(x < 10 ? 1 : 0)} laps`);
  }
  function missionList(group) {
    if (group === 'heat') {
      return `<ul class="missions" aria-label="${T('任務', 'Missions')}">
        ${['mercury', 'venus', 'earth'].map((k) => `<li id="ms-${k}" class="${has('heat', k) ? 'done' : ''}">${T(`做出${PL[k].name[0]}`, `Make ${PL[k].name[1]}`)}<small>${L(PL[k].hint)}</small></li>`).join('')}
        <li id="ms-lander" class="${has('heat', 'lander') ? 'done' : ''}">${T('派著陸器去金星', 'Send a lander to Venus')}<small>${T(`傳回 ${M.PHOTO_GOAL} 張照片`, `send back ${M.PHOTO_GOAL} photos`)}</small></li></ul>`;
    }
    return `<ul class="missions" aria-label="${T('任務', 'Missions')}">
      ${SITES.map((s) => `<li class="${has('cloud', s.id) ? 'done' : ''}">${T(`找回${s.name[0]}旁的著陸器`, `Find the lander by ${s.name[1]}`)}</li>`).join('')}
      <li class="${has('cloud', 'race') ? 'done' : ''}">${T('看雲和地面賽跑', 'Watch the clouds race the ground')}</li></ul>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const talk = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>`;
    if (tab === 'heat' && ht.mode === 'lander') {
      const slots = Math.max(M.PHOTO_GOAL, ld.photos);
      panel.innerHTML = `${talk}
        ${ld.stage === 'dead' ? `<div class="result${ld.photos >= M.PHOTO_GOAL ? '' : ' fail'}"><div class="head"><span class="big">${ld.photos >= M.PHOTO_GOAL ? '🏆' : '📡'}</span><h3>${ld.photos >= M.PHOTO_GOAL ? T('任務成功！', 'Mission accomplished!') : T('照片不夠……', 'Not enough photos…')}${ht.fresh === 'lander' ? `<span class="new">${T('新星星！', 'New star!')}</span>` : ''}<small>${T(`撐了 ${M.LANDER_MIN} 分鐘，傳回 ${ld.photos} 張照片`, `Lasted ${M.LANDER_MIN} minutes and sent ${ld.photos} photos`)}</small></h3></div>
            <p class="real">📍 ${T('金星 13 號原本只設計撐大約 32 分鐘，最後撐了大約 127 分鐘，是到現在在金星地面撐最久的紀錄。', 'Venera 13 was designed to last about 32 minutes but kept going for about 127, still the record for the longest time on the surface of Venus.')}</p></div>
            <button class="cta" id="relaunch" type="button">🛰️ ${T('再派一台', 'Send another')}</button>
            <button class="ghost" id="tolab" type="button">↩ ${T('回到行星實驗台', 'Back to the planet bench')}</button>`
    : `<button class="cta" id="snap" type="button" ${ld.stage !== 'alive' || ld.send > 0 ? 'disabled' : ''}>${ld.stage !== 'alive' ? T('🪂 降落中…', '🪂 Landing…') : ld.send > 0 ? T('📡 傳送中…', '📡 Sending…') : T('📸 拍照傳回地球', '📸 Snap a photo for Earth')}</button>`}
        <div class="meters">
          <div class="meter"><span>⏱ ${T('在地面上撐了', 'Time on the ground')}</span><b id="m-min"></b></div>
          <div class="meter"><span>🔥 ${T('被烤了幾成', 'How cooked')}</span><b id="m-heat"></b><span class="bar"><i id="m-heatbar" class="heat"></i></span></div>
        </div>
        <div class="photos" aria-label="${T('傳回的照片', 'Photos sent')}">${Array.from({ length: slots }, (_, i) => `<i class="${i < ld.photos ? '' : 'empty'}"></i>`).join('')}<span>${ld.photos >= M.PHOTO_GOAL ? `✓ ${ld.photos}` : `${ld.photos} / ${M.PHOTO_GOAL}`}</span></div>`;
      $('#snap')?.addEventListener('click', takePhoto);
      $('#relaunch')?.addEventListener('click', startLander);
      $('#tolab')?.addEventListener('click', backToLab);
      updateLander();
    } else if (tab === 'heat') {
      const like = M.lookalike(ht.d, ht.b), allDone = HEAT_KEYS.every((k) => has('heat', k));
      panel.innerHTML = `${talk}
        ${!ht.guess ? `<fieldset class="pick"><legend><i>?</i>${T('你猜，哪一顆行星最熱？', 'Your guess: which planet is hottest?')}</legend>
            <div class="row four">${M.PLANETS.map((p) => `<button type="button" data-guess="${p.id}">${ball(p.id)}<span>${L(PL[p.id].name)}</span></button>`).join('')}</div></fieldset>`
    : `<p class="like${like ? ' yes' : ''}" id="like">${like ? `${ball(like)} ${T(`像${PL[like].name[0]}！`, `Just like ${PL[like].name[1]}!`)}` : T('🔭 還不像哪一顆行星，繼續調調看', '🔭 Not like any planet yet, keep adjusting')}</p>
          <div class="meters">
            <div class="meter hot"><span>☀️ ${T('白天那一面', 'Day side')}</span><b class="big" id="m-day"></b></div>
            <div class="meter cold"><span>🌙 ${T('晚上那一面', 'Night side')}</span><b class="big" id="m-night"></b></div>
          </div>
          <fieldset class="pick"><legend><i>🧣</i>${T('二氧化碳毯子（大氣）', 'Carbon-dioxide blanket (air)')}</legend>
            <div class="row five">${BLANKET.map((n, b) => `<button type="button" id="bk-${b}" data-blanket="${b}" aria-pressed="${ht.b === b}">${layers(b)}<span>${L(n)}</span></button>`).join('')}</div></fieldset>
          ${has('heat', 'venus') ? `<button class="cta${has('heat', 'lander') ? ' next' : ''}" id="lander" type="button">🛰️ ${T('派著陸器去金星', 'Send a lander to Venus')}</button>` : ''}
          ${missionList('heat')}
          ${allDone ? `<button class="cta next" id="next" type="button">${T('下一個玩法：飆車的雲 →', 'Next: the racing clouds →')}</button>` : ''}`}`;
      panel.querySelectorAll('[data-guess]').forEach((b) => { b.onclick = () => guess(b.dataset.guess); });
      panel.querySelectorAll('[data-blanket]').forEach((b) => { b.onclick = () => setB(+b.dataset.blanket); });
      $('#lander')?.addEventListener('click', startLander);
      $('#next')?.addEventListener('click', () => setTab('cloud'));
      ht.fresh = null;
      updateHeat(true);
    } else {
      const s = site(), n = M.ROUND_DAYS[Math.min(cl.round, 2)];
      let body = '';
      if (cl.stage === 'intro') body = `<button class="cta" id="drop" type="button">🛰️ ${T('放下著陸器', 'Drop the lander')}</button>`;
      else if (cl.stage === 'land') body = `<button class="cta" type="button" disabled>🪂 ${T('降落中…', 'Landing…')}</button>`;
      else if (cl.stage === 'pick') body = `<fieldset class="pick"><legend><i>🚩</i>${T('選一個地標', 'Choose a landmark')}</legend><div class="row two">
          <button type="button" id="pk-cloud-b" data-pick="cloud"><span class="ico">☁️</span>${T('正上方那朵雲', 'The cloud right above')}</button>
          <button type="button" id="pk-ground-b" data-pick="ground"><span class="ico">${s.ico}</span>${T(`旁邊的${s.name[0]}`, `${s.name[1].replace(/^the /, 'The ')} next to it`)}</button></div></fieldset>`;
      else if (cl.stage === 'wait') body = `<button class="cta" id="pass" type="button">⏩ ${T(`過 ${n} 天`, `${n} day${n > 1 ? 's' : ''} later`)}</button>`;
      else if (cl.stage === 'passing') body = `<button class="cta" type="button" disabled>⏳ ${T('時間在跑…', 'Time is flying…')}</button>`;
      else if (cl.stage === 'find') body = `<p class="like yes">❓ ${T('點畫面上的一個圓圈', 'Tap one of the circles on the picture')}</p>`;
      else if (cl.stage === 'reveal') body = `<div class="result${cl.ok ? '' : ' fail'}"><div class="head"><span class="big">${cl.ok ? s.ico : '☁️'}</span><h3>${cl.ok ? T('找到著陸器了！', 'Lander found!') : T('雲跑掉了！', 'The cloud ran away!')}${cl.ok && cl.fresh === s.id ? `<span class="new">${T('新星星！', 'New star!')}</span>` : ''}<small>${T(`過了 ${n} 天`, `${n} day${n > 1 ? 's' : ''} later`)}</small></h3></div></div>
          <button class="cta${cl.ok ? ' next' : ''}" id="nextround" type="button">${cl.ok ? (cl.round >= 2 ? T('最後挑戰 →', 'Final challenge →') : T('下一個著陸點 →', 'Next landing site →')) : T('🔁 再試一次', '🔁 Try again')}</button>`;
      else if (cl.stage === 'raceQ') body = `<fieldset class="pick"><legend><i>🏁</i>${T('地面轉一圈，雲會跑幾圈？', 'One turn of the ground: how many cloud laps?')}</legend><div class="row">${M.RACE_CHOICES.map((c) => `<button type="button" data-race="${c}"><span class="ico">☁️</span>${T(`${c} 圈`, `${c} lap${c > 1 ? 's' : ''}`)}</button>`).join('')}</div></fieldset>`;
      else if (cl.stage === 'race') body = `<button class="cta" type="button" disabled>🏁 ${T('賽跑中…', 'Racing…')}</button>`;
      else if (cl.stage === 'done') body = `<div class="result"><div class="head"><span class="big">🏆</span><h3>${T('雲大約跑了 60 圈！', 'About 60 cloud laps!')}${cl.fresh === 'race' ? `<span class="new">${T('新星星！', 'New star!')}</span>` : ''}<small>${T('地面才轉 1 圈（243 天）', 'while the ground turned once (243 days)')}</small></h3></div>
          <p class="real">📍 ${T('金星的地面倒著轉，所以在金星上，太陽是從西邊升起、東邊落下；從日出到下一次日出大約要 117 個地球日。', 'Venus’s ground spins backwards, so on Venus the Sun rises in the west and sets in the east, and sunrise to sunrise takes about 117 Earth days.')}</p></div>
          <button class="ghost" id="cloudagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`;
      panel.innerHTML = `${talk}${body}
        <div class="days"><div class="meter"><span>📅 ${T('過了', 'Days')}</span><b id="m-days"></b></div><div class="meter"><span>☁️ ${T('雲跑了', 'Clouds')}</span><b id="m-claps"></b></div><div class="meter"><span>🪨 ${T('地面轉了', 'Ground')}</span><b id="m-glaps"></b></div></div>
        ${missionList('cloud')}`;
      $('#drop')?.addEventListener('click', startRound);
      $('#pass')?.addEventListener('click', passDays);
      $('#nextround')?.addEventListener('click', nextRound);
      $('#cloudagain')?.addEventListener('click', cloudAgain);
      panel.querySelectorAll('[data-pick]').forEach((b) => { b.onclick = () => pickLandmark(b.dataset.pick); });
      panel.querySelectorAll('[data-race]').forEach((b) => { b.onclick = () => raceGuess(+b.dataset.race); });
      updateCloud(true);
    }
    $('#talk').innerHTML = tab === 'heat' ? heatTalk() : cloudTalk();
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    placeSpots();
  }
  let heatKey = '';
  function updateHeat(force) {
    if (tab !== 'heat' || ht.mode !== 'lab' || !$('#talk')) return;
    const talk = heatTalk(), key = `${talk}|${Math.round(ht.day)}|${Math.round(ht.night)}`;
    if (key === heatKey && !force) return; heatKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const d = $('#m-day'), n = $('#m-night');
    if (d) d.innerHTML = `${Math.round(ht.day)}°C<span class="face">${face(ht.day)}</span>`;
    if (n) n.innerHTML = `${Math.round(ht.night)}°C<span class="face">${face(ht.night)}</span>`;
    const like = M.lookalike(ht.d, ht.b), el = $('#like');
    if (el) { el.classList.toggle('yes', !!like); const h = like ? `${ball(like)} ${T(`像${PL[like].name[0]}！`, `Just like ${PL[like].name[1]}!`)}` : T('🔭 還不像哪一顆行星，繼續調調看', '🔭 Not like any planet yet, keep adjusting'); if (el.innerHTML !== h) el.innerHTML = h; }
    canvas?.setAttribute('aria-label', T(`行星實驗台：行星離太陽是地球的 ${ht.d.toFixed(2)} 倍遠，毯子${BLANKET[ht.b][0]}，白天 ${Math.round(ht.day)} 度、晚上 ${Math.round(ht.night)} 度。`, `Planet bench: the planet is ${ht.d.toFixed(2)} times Earth's distance from the Sun with a ${BLANKET[ht.b][1].toLowerCase()} blanket; day ${Math.round(ht.day)} °C, night ${Math.round(ht.night)} °C.`));
  }
  let landerKey = '';
  function updateLander() {
    if (!$('#m-min')) return;
    const key = `${Math.floor(ld.min)}|${ld.stage}`; if (key === landerKey) return; landerKey = key;
    $('#m-min').textContent = fmtMin(ld.min);
    const h = M.heatOf(ld.min); $('#m-heat').textContent = `${Math.round(h * 100)}%`; $('#m-heatbar').style.width = `${h * 100}%`;
    canvas?.setAttribute('aria-label', T(`金星地面上的著陸器，已經撐了 ${fmtMin(ld.min)}，傳回 ${ld.photos} 張照片。`, `A lander on the surface of Venus, ${fmtMin(ld.min)} so far, ${ld.photos} photos sent.`));
  }
  let cloudKey = '';
  function updateCloud(force) {
    if (!$('#m-days')) return;
    const from = cl.stage === 'race' || cl.stage === 'done' ? cl.raceFrom : cl.t0, d = cl.stage === 'intro' ? 0 : cl.t - from;
    const key = `${Math.floor(d * 10)}`; if (key === cloudKey && !force) return; cloudKey = key;
    $('#m-days').textContent = T(`${Math.floor(d + 1e-6)} 天`, `${Math.floor(d + 1e-6)}`);
    $('#m-claps').textContent = fmtTurns(d / M.CLOUD_DAYS);
    const g = d / M.SPIN_DAYS; $('#m-glaps').textContent = g < 0.05 ? T('幾乎沒動', 'Barely moved') : fmtTurns(g);
    canvas?.setAttribute('aria-label', T(`從北極上空看金星：雲 4 天繞一圈，地面 243 天才轉一圈。現在過了 ${Math.floor(d)} 天。`, `Venus seen from above the north pole: the clouds go round in 4 days, the ground in 243. ${Math.floor(d)} days have passed.`));
  }
  function placeSpots() {
    const find = tab === 'cloud' && (cl.stage === 'find' || cl.stage === 'reveal'), pick = tab === 'cloud' && cl.stage === 'pick';
    for (let k = 0; k < 4; k++) {
      const el = $(`#sp-${k}`); if (!el) continue;
      el.hidden = !find; if (!find) continue;
      const [x, y] = polar(LANDER_R, landerA() + (k * Math.PI) / 2);
      el.style.left = `${sx(x)}px`; el.style.top = `${sy(y)}px`;
      el.disabled = cl.stage === 'reveal';
      el.classList.toggle('good', cl.stage === 'reveal' && k === 0);
      el.classList.toggle('bad', cl.stage === 'reveal' && k === cl.guess && !cl.ok);
      el.firstElementChild.textContent = cl.stage === 'reveal' ? (k === 0 ? '✓' : k === cl.guess ? '✗' : '?') : '?';
    }
    const pc = $('#pk-cloud'), pg = $('#pk-ground');
    if (pc && pg) {
      pc.hidden = pg.hidden = !pick;
      if (pick) {
        const [cx, cy] = cloudPos(clouds[0]), [gx, gy] = polar(FEATURE_R, M.groundAngle(cl.t, site().a));
        pc.style.left = `${sx(cx * 1.02)}px`; pc.style.top = `${sy(cy * 1.02)}px`;
        pg.style.left = `${sx(gx)}px`; pg.style.top = `${sy(gy)}px`;
        pg.firstElementChild.textContent = site().ico;
      }
    }
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); $('#float').replaceChildren();
    if (tab === 'cloud' && ht.mode === 'lander' && ld.stage !== 'dead') ht.mode = 'lab';
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.classList.toggle('grab', tab === 'heat');
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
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
          <p class="eyebrow">🎧 ${T('好奇號・太陽系 4・5', 'Curiosity · Solar System 4 & 5')} · ${T('水星和金星', 'Mercury and Venus')}</p>
          <h1>${T('最熱的行星<em>是誰？</em>', 'Which planet is <em>the hottest?</em>')}</h1>
          <p class="sub">${T('水星離太陽最近，可是最熱的不是它！動手做出水星、金星和地球，再去追金星上飆車的雲。', 'Mercury is closest to the Sun, but it is not the hottest! Build Mercury, Venus and Earth yourself, then chase the racing clouds of Venus.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="heat" aria-selected="${tab === 'heat'}"><span class="n">1</span><span class="t">🌡️ ${T('行星實驗台', 'Planet bench')}<small>${T('做出水星、金星和地球', 'Make Mercury, Venus and Earth')}</small></span></button>
          <button type="button" role="tab" data-tab="cloud" aria-selected="${tab === 'cloud'}"><span class="n">2</span><span class="t">☁️ ${T('飆車的雲', 'Racing clouds')}<small>${T('幫小博找回著陸器', 'Help Bo find the lander')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('實驗畫面', 'Experiment')}">
            <canvas id="scene" role="img" tabindex="0" class="${tab === 'heat' ? 'grab' : ''}"></canvas>
            ${[0, 1, 2, 3].map((k) => `<button type="button" class="spot ring" id="sp-${k}" aria-label="${T(`第 ${k + 1} 個圓圈`, `Circle ${k + 1}`)}" hidden><span>?</span></button>`).join('')}
            <button type="button" class="spot ring" id="pk-cloud" aria-label="${T('正上方那朵雲', 'The cloud right above')}" hidden><span>☁️</span></button>
            <button type="button" class="spot ring" id="pk-ground" aria-label="${T('旁邊的地形', 'The landform next to it')}" hidden><span>🌋</span></button>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('水星和金星的三個祕密', 'Three secrets of Mercury and Venus')}</h2>
          <div class="steps">
            <article><div class="ico">🔥</div><h3>${T('最熱的不是最近的', 'Closest is not hottest')}</h3><p>${T('水星離太陽最近，白天大約 430 度，晚上卻掉到大約零下 180 度。金星比較遠，可是二氧化碳大氣把熱關住，表面大約 460 多度，白天晚上都一樣，是太陽系最熱的行星。', 'Mercury is closest to the Sun: about 430 °C by day but about −180 °C at night. Venus is farther away, yet its carbon-dioxide air traps the heat, keeping the surface at over 460 °C day and night. It is the hottest planet in the solar system.')}</p></article>
            <article><div class="ico">🧊</div><h3>${T('烤箱星球藏著冰', 'Ice on the oven planet')}</h3><p>${T('水星的南北極附近，有些隕石坑的坑底永遠曬不到太陽，冷到可以把冰保存好幾億年。信使號太空船在那裡找到了水結成的冰。', 'Near Mercury’s poles, the floors of some craters never see the Sun and stay cold enough to keep ice for hundreds of millions of years. The MESSENGER spacecraft found water ice there.')}</p></article>
            <article><div class="ico">🌅</div><h3>${T('太陽從西邊升起', 'The Sun rises in the west')}</h3><p>${T('金星倒著轉，所以太陽從西邊出來。它轉得超慢：自轉一圈 243 天，比繞太陽一圈的 225 天還久。可是它的雲大約 4 天就繞一圈！', 'Venus spins backwards, so the Sun comes up in the west. It spins very slowly: one turn takes 243 days, longer than its 225-day trip around the Sun. Yet its clouds race round in about 4 days!')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${T(C.podcast.ep, 'Curiosity · Solar System 5')}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽：好奇號・宇宙大冒險》的兩集：小可和小博先闖水星（第 4 集）——最近卻最難到的小不點，再探金星（第 5 集）——硫酸做的雲、四百六十多度的地面，還有飆車的雲。', 'This experiment game goes with two episodes of Curiosity’s Space Adventure: Ke and Bo dash to Mercury (episode 4), the closest planet yet the hardest to reach, then explore Venus (episode 5), with clouds of sulfuric acid, ground at over 460 °C and racing clouds.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的行星島聽故事', 'Listen on Planet Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/hs4/">${T('水星那一集（第 4 集）', 'The Mercury episode (4)')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); heatKey = landerKey = cloudKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    for (let k = 0; k < 4; k++) $(`#sp-${k}`).onclick = () => guessSpot(k);
    $('#pk-cloud').onclick = () => pickLandmark('cloud');
    $('#pk-ground').onclick = () => pickLandmark('ground');
    canvas.onpointerdown = (e) => {
      if (tab !== 'heat') return;
      if (ht.mode === 'lander') { takePhoto(); return; }
      if (!ht.guess) { ac(); pop(300, 0.08); $('#talk')?.animate?.([{ transform: 'scale(1.04)' }, { transform: 'none' }], { duration: 300 }); return; }
      const [x, y] = toWorld(e), Lo = lay();
      if (Math.abs(y - Lo.ty) > Lo.pr + 80) return;
      ac(); ht.drag = true; canvas.setPointerCapture?.(e.pointerId); setD(xToD(x, Lo), false);
    };
    canvas.onpointermove = (e) => { if (!ht.drag || tab !== 'heat' || ht.mode !== 'lab') return; const [x] = toWorld(e); setD(xToD(x), false); };
    canvas.onpointerup = canvas.onpointercancel = () => { if (!ht.drag) return; ht.drag = false; setD(M.snapD(ht.d), true); check(); updateHeat(); };
    canvas.onkeydown = (e) => {
      if (tab !== 'heat') return;
      if (ht.mode === 'lander') { if (e.key === ' ' || e.key === 'Enter') { takePhoto(); e.preventDefault(); } return; }
      if (!ht.guess) return;
      const k = { ArrowLeft: -0.03, ArrowRight: 0.03 }[e.key];
      if (k) { const near = M.orbitNear(ht.d); let d = ht.d + k; if (near && ht.d === near.d && Math.abs(d - near.d) < M.SNAP) d = near.d + Math.sign(k) * (M.SNAP + 0.001); setD(d, true); check(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { setB(ht.b + 1); e.preventDefault(); } else if (e.key === 'ArrowDown') { setB(ht.b - 1); e.preventDefault(); }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'heat') {
        if (ht.mode === 'lander') { stepLander(dt); drawLander(); }
        else {
          const t = M.temps(ht.d, ht.b), e = reduce ? 1 : Math.min(1, dt * 5);
          ht.day += (t.day - ht.day) * e; ht.night += (t.night - ht.night) * e;
          ht.px += (ht.d - ht.px) * (ht.drag || reduce ? 1 : Math.min(1, dt * 12));
          drawHeat(); updateHeat();
        }
      } else { stepCloud(dt); drawCloud(); }
      screen(); placeSpots();
    }
    requestAnimationFrame(frame);
  }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__hotplanet = {
      ht, ld, cl, clouds, stars, guess, setD: (d) => { setD(d, true); check(); }, setB, startLander, takePhoto, backToLab,
      startRound, pickLandmark, passDays, guessSpot, nextRound, raceGuess, cloudAgain, setTab,
      /** 快轉：讓動畫立刻跑完（測試用）。 */
      finish() { if (cl.anim) cl.anim.start = -1e9; if (cl.stage === 'land') cl.landT = 99; if (ht.mode === 'lander' && ld.stage === 'descend') ld.t = 99; },
      skipLander(min) { if (ld.stage === 'alive') ld.min = min; },
      get tab() { return tab; }, get cam() { return cam; },
    };
  }
})();
