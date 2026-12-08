'use strict';
// 口渴的海蛇找淡水——吐舌頭嚐鹹度找到溪口（淡水雷達），再到海上喝雨後浮在上面的淡水（淡水透鏡）。規則和數字來自 seasnake-model.js。
(() => {
  const C = window.CONFIG, M = window.SeasnakeModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'radar';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const fmt1 = (n) => n.toFixed(1);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字：三張地圖 ----------
  const MAPTXT = {
    rain: { ico: '🌧️', name: ['大雨過後', 'After a big rain'],
      intro: ['昨天下了一場大雨，溪水嘩啦啦流進海裡。', 'It poured yesterday, and the stream is gushing into the sea.'],
      fact: ['大雨過後，溪水把很多淡水帶進海裡，淡水散得又寬又遠，最好找。', 'After heavy rain a stream carries lots of fresh water into the sea, and it spreads wide and far. That makes it the easiest to find.'] },
    coves: { ico: '🏝️', name: ['三個海灣', 'Three coves'],
      intro: ['海岸有三個海灣，可是只有一個有溪水流出來。', 'There are three coves on this shore, but only one has a stream flowing out.'],
      fact: ['離你最近的海灣不一定有淡水！用舌頭比一比哪邊比較淡，比用眼睛猜更準。', 'The nearest cove does not always have fresh water! Comparing tastes with your tongue works better than guessing by eye.'] },
    drought: { ico: '☀️', name: ['乾旱的季節', 'Dry season'],
      intro: ['好幾個月沒下雨了，原本的小溪乾掉了，只剩遠方一條細細的溪。', 'It has not rained for months. The usual stream has dried up, and only a thin trickle is left far away.'],
      fact: ['乾旱的時候溪水很少，淡水只散開一點點，海蛇要游更遠、嚐更多次才找得到。', 'In a drought there is little stream water and it barely spreads, so a sea krait must swim farther and taste more often to find it.'] },
  };

  // ---------- 狀態 ----------
  const N = 22, SEG = 6;
  const newBody = (x, y, ang) => Array.from({ length: N }, (_, i) => ({ x: x - Math.cos(ang) * SEG * i, y: y - Math.sin(ang) * SEG * i }));
  let cleared = load('kidsci-seasnake-maps', []).filter((k) => MAPTXT[k]);
  let lensDone = !!load('kidsci-seasnake-lens', false);
  const rd = { scale: 1.6, map: 'rain', body: [], ang: -1.2, target: null, keys: {}, water: 1, stage: 'play', marks: [], trail: [], trailT: 0, last: null, trendV: 0, flicks: 0, flickT: 0, tongue: 0, note: '', noteT: 0, reveal: 0, drinking: false, moved: false, nearDry: false, fresh: false, t: 0, spit: 0 };
  const ln = { scale: 1.25, lens: { F: 0, D: 0 }, rainT: 0, water: M.LENS_WATER0, stage: 'play', body: [], ang: 0, target: null, keys: {}, everLens: false, wasDrinkable: false, lost: false, drinking: false, tongue: 0, flickT: 0, seen: { wet: false, dry: false }, year: null, flash: 0, drops: [], splash: [] };
  function startMap(id) {
    const m = M.map(id), [x, y] = m.start;
    Object.assign(rd, { map: id, body: newBody(x, y, -1.2), ang: -1.2, target: null, water: m.water0, stage: 'play', marks: [], trail: [], trailT: 0, last: null, trendV: 0, flicks: 0, flickT: 0, tongue: 0, noteT: 0, reveal: 0, drinking: false, moved: false, nearDry: false, fresh: false, t: 0, spit: 0 });
    heat = null;
  }
  function startLens() {
    Object.assign(ln, { lens: { F: 0, D: 0 }, rainT: 0, water: M.LENS_WATER0, stage: 'play', body: newBody(-120, 190, 0), ang: 0, target: null, everLens: false, wasDrinkable: false, lost: false, drinking: false, tongue: 0, flickT: 0, seen: { wet: false, dry: false }, year: null, flash: 0, drops: [], splash: [] });
  }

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
  const VIEW = { radar: { x0: -505, x1: 505, y0: -330, y1: 330 }, lens: { x0: -360, x1: 360, y0: -175, y1: 335 } };
  const view = { ...VIEW.radar };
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
  function world() { const j = shake > 0 ? 4 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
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
    el.textContent = text; el.style.left = `${clamp(sx(x), 80, cw - 80)}px`; el.style.top = `${clamp(sy(y), 64, ch - 30)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  // 鹹度的顏色：鹹＝橘紅，越淡越綠、越藍
  const STOPS = [[0, [143, 233, 255]], [7, [110, 240, 200]], [18, [190, 240, 120]], [27, [255, 214, 92]], [32, [255, 160, 80]], [35, [240, 96, 80]]];
  function salRGB(s) {
    for (let i = 1; i < STOPS.length; i++) if (s <= STOPS[i][0]) { const [a, ca] = STOPS[i - 1], [b, cb] = STOPS[i], k = clamp((s - a) / (b - a), 0, 1); return ca.map((v, j) => Math.round(mix(v, cb[j], k))); }
    return STOPS[STOPS.length - 1][1];
  }
  const salColor = (s, a = 1) => { const [r, g, b] = salRGB(s); return `rgba(${r},${g},${b},${a})`; };

  // ---------- 海蛇（兩個玩法共用） ----------
  function follow(body) {
    for (let i = 1; i < body.length; i++) {
      const a = body[i - 1], b = body[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d > SEG) { b.x = a.x + (dx / d) * SEG; b.y = a.y + (dy / d) * SEG; }
    }
  }
  /** 海蛇的頭往 target 游；回傳有沒有在動。 */
  function steer(s, dt, speed, ok) {
    const h = s.body[0];
    let tx = null, ty = null;
    const kx = (s.keys.ArrowRight ? 1 : 0) - (s.keys.ArrowLeft ? 1 : 0), ky = (s.keys.ArrowDown ? 1 : 0) - (s.keys.ArrowUp ? 1 : 0);
    if (kx || ky) { tx = h.x + kx * 80; ty = h.y + ky * 80; s.target = null; } else if (s.target) { [tx, ty] = s.target; }
    if (tx === null) return false;
    const d = Math.hypot(tx - h.x, ty - h.y);
    if (d < 8) { s.target = null; return false; }
    const want = Math.atan2(ty - h.y, tx - h.x);
    let da = Math.atan2(Math.sin(want - s.ang), Math.cos(want - s.ang));
    s.ang += clamp(da, -5 * dt, 5 * dt) + (reduce ? 0 : Math.sin(time * 7) * 0.9 * dt);
    const v = speed * Math.min(1, d / 40) * (Math.abs(da) > 1.6 ? 0.5 : 1);
    const nx = h.x + Math.cos(s.ang) * v * dt, ny = h.y + Math.sin(s.ang) * v * dt;
    const [cx, cy] = ok(nx, ny); h.x = cx; h.y = cy;
    follow(s.body);
    return true;
  }
  const tipOf = (s) => [s.body[0].x + Math.cos(s.ang) * 30 * (s.scale || 1), s.body[0].y + Math.sin(s.ang) * 30 * (s.scale || 1)];
  function drawSnake(s, { grey = false } = {}) {
    const scale = s.scale || 1;
    const b = s.body;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // 影子
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 12 * scale;
    ctx.beginPath(); b.forEach((p, i) => (i ? ctx.lineTo(p.x + 3, p.y + 4) : ctx.moveTo(p.x + 3, p.y + 4))); ctx.stroke();
    for (let i = b.length - 1; i > 0; i--) {
      const p = b[i], q = b[i - 1], k = i / (b.length - 1);
      const w = (i > b.length - 4 ? mix(11, 7, (i - (b.length - 4)) / 3) : 11) * scale;   // 尾巴像船槳，畫成扁一點
      const band = Math.floor(i / 2) % 2 === 0;
      ctx.strokeStyle = grey ? (band ? '#3b3f46' : '#8b9096') : band ? '#14161d' : k > 0.9 ? '#a9c4dc' : '#8fb4d6';
      ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
    }
    const h = b[0];
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(s.ang); ctx.scale(scale, scale);
    // 舌頭：分岔的紅色舌頭
    if (s.tongue > 0) {
      const e = Math.sin(Math.min(1, s.tongue) * Math.PI), len = 8 + 16 * e;
      ctx.strokeStyle = '#ff4b6e'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(10 + len, 0); ctx.lineTo(14 + len, -4 - 2 * e); ctx.moveTo(10 + len, 0); ctx.lineTo(14 + len, 4 + 2 * e); ctx.stroke();
    }
    ctx.fillStyle = grey ? '#8b9096' : '#8fb4d6'; ctx.beginPath(); ctx.ellipse(1, 0, 11, 7.6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = grey ? '#c9c3a8' : '#ffd84a'; ctx.beginPath(); ctx.ellipse(7, 0, 5.4, 6.2, 0, -Math.PI / 2, Math.PI / 2); ctx.fill();   // 黃色的嘴唇
    ctx.fillStyle = '#14161d'; ctx.beginPath(); ctx.arc(3, -4.4, 1.9, 0, 7); ctx.arc(3, 4.4, 1.9, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(3.6, -4.9, 0.7, 0, 7); ctx.arc(3.6, 3.9, 0.7, 0, 7); ctx.fill();
    ctx.restore();
  }

  // ---------- 玩法一：淡水雷達 ----------
  let heat = null;   // 鹹度地圖（過關時才給你看）
  function heatMap() {
    if (heat && heat.id === rd.map) return heat.cv;
    const m = M.map(rd.map), W = 140, H = 122, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c2 = cv.getContext('2d'), img = c2.createImageData(W, H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = mix(-640, 640, (i + 0.5) / W), y = mix(-560, 560, (j + 0.5) / H), [r, g, b] = salRGB(M.salinityAt(m, x, y)), o = (j * W + i) * 4;
      img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = 255;
    }
    c2.putImageData(img, 0, 0); heat = { id: rd.map, cv };
    return cv;
  }
  const inSea = (m) => (x, y) => [clamp(x, -490, 490), clamp(y, Math.max(M.coastY(m, x) + 9, -320), 318)];
  function flick() {
    if (tab !== 'radar' || rd.stage !== 'play' || rd.flickT > 0) return;
    ac(); rd.flickT = 0.45; rd.tongue = 0.01; rd.flicks++;
    const m = M.map(rd.map), [x, y] = tipOf(rd), s = M.salinityAt(m, x, y);
    rd.trendV = M.trend(rd.last, s); rd.last = s; rd.marks.push({ x, y, s, t: time });
    if (rd.marks.length > 60) rd.marks.shift();
    rd.nearDry = m.dry.some((dx) => Math.hypot(x - dx, y - M.coastY(m, dx)) < 110);
    tone('sine', 260 + (M.SEA - s) * 22, 320 + (M.SEA - s) * 26, 0.16, 0.12);
    tone('triangle', 1400, 1900, 0.06, 0.04);
    rd.note = rd.trendV < 0 ? 'fresher' : rd.trendV > 0 ? 'saltier' : rd.flicks === 1 ? 'first' : 'same'; rd.noteT = 4;
    if (rd.nearDry && rd.trendV >= 0) rd.note = 'dry';
    updateRadar(true);
  }
  function sip() {
    if (tab !== 'radar' || rd.stage !== 'play') return;
    ac(); flick();
    const m = M.map(rd.map), s = M.salinityAt(m, rd.body[0].x, rd.body[0].y);
    if (M.canDrink(s)) return;
    const [tx, ty] = tipOf(rd);
    if (M.canDrink(M.salinityAt(m, tx, ty))) { rd.target = [tx, ty]; return; }   // 舌頭前面就夠淡了：往前游一點點再喝，不要呸
    rd.spit = 0.8; rd.note = 'spit'; rd.noteT = 4.5;
    burst('bandpass', 2600, 900, 0.22, 0.2, 0.05, 1.4); tone('square', 300, 150, 0.18, 0.08, 0.05);
    floatText(T('呸！太鹹了', 'Ptooey! Too salty'), rd.body[0].x, rd.body[0].y - 40);
    updateRadar(true);
  }
  function stepRadar(dt) {
    const m = M.map(rd.map), h = rd.body[0];
    rd.flickT = Math.max(0, rd.flickT - dt); rd.spit = Math.max(0, rd.spit - dt); rd.noteT = Math.max(0, rd.noteT - dt);
    if (rd.tongue > 0) { rd.tongue += dt / 0.4; if (rd.tongue >= 1) rd.tongue = 0; }
    if (rd.stage === 'win') { rd.reveal = Math.min(1, rd.reveal + dt * 0.7); return; }
    if (rd.stage !== 'play') return;
    rd.t += dt;
    if (steer(rd, dt, 125, inSea(m))) { rd.moved = true; rd.trailT -= dt; if (rd.trailT <= 0) { rd.trailT = 0.18; rd.trail.push([h.x, h.y]); if (rd.trail.length > 400) rd.trail.shift(); } }
    const s = M.salinityAt(m, h.x, h.y), drink = M.canDrink(s);
    if (drink && !rd.drinking) { rd.drinking = true; ding(); rd.note = 'drink'; rd.noteT = 99; rd.target = null; rd.last = s; rd.tongue = 0.01; rd.marks.push({ x: h.x, y: h.y, s, t: time }); }
    if (!drink && rd.drinking) { rd.drinking = false; rd.noteT = 0; }
    if (rd.drinking && Math.random() < dt * 4) pop(420 + rnd(160), 0.07);
    rd.water = M.waterAfter(rd.water, dt, m.drain, rd.drinking);
    if (rd.water >= 1) {
      rd.stage = 'win'; rd.drinking = false; rd.fresh = !cleared.includes(rd.map);
      if (rd.fresh) { cleared.push(rd.map); save('kidsci-seasnake-maps', cleared); }
      ding(); setTimeout(ding, 260); boom(0.22); floatText(T('喝飽了！', 'All full!'), h.x, h.y - 50);
      renderPanel();
    } else if (rd.water <= 0) {
      rd.stage = 'fail'; rd.target = null; tone('sine', 420, 160, 0.7, 0.16); if (!reduce) shake = 0.3;
      renderPanel();
    }
    updateRadar();
  }
  function drawRadar() {
    const m = M.map(rd.map), win = rd.stage === 'win', h = rd.body[0];
    screen(); ctx.fillStyle = '#04101f'; ctx.fillRect(0, 0, cw, ch); world();
    // 海
    const g = ctx.createLinearGradient(0, -330, 0, 330); g.addColorStop(0, '#0f3a5c'); g.addColorStop(1, '#0a2440');
    ctx.fillStyle = g; ctx.fillRect(-900, -600, 1800, 1200);
    if (rd.reveal > 0) { ctx.globalAlpha = rd.reveal * 0.8; ctx.imageSmoothingEnabled = true; ctx.drawImage(heatMap(), -640, -560, 1280, 1120); ctx.globalAlpha = 1; }
    // 月光下的水波
    ctx.strokeStyle = 'rgba(180,220,255,.13)'; ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) { const x = ((i * 137) % 1000) - 500, y = ((i * 89) % 560) - 230 + Math.sin(time * 0.6 + i) * 4; ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.quadraticCurveTo(x, y - 5, x + 16, y); ctx.stroke(); }
    // 礁石
    for (const [x, y, r] of [[-120, 120, 20], [300, 60, 16], [-420, 40, 14], [60, 260, 18], [430, 200, 15]]) { ctx.fillStyle = '#2b3a4a'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.7, 0.3, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.25, r * 0.45, r * 0.25, 0.3, 0, 7); ctx.fill(); }
    // 陸地、沙灘和森林
    const coast = (dy = 0) => { ctx.beginPath(); ctx.moveTo(-620, -500); for (let x = -620; x <= 620; x += 10) ctx.lineTo(x, M.coastY(m, x) + dy); ctx.lineTo(620, -500); ctx.closePath(); };
    ctx.fillStyle = '#d8c28a'; coast(4); ctx.fill();
    ctx.fillStyle = rd.map === 'drought' ? '#6b6a3a' : '#2f6b3d'; coast(-12); ctx.fill();
    for (let i = 0; i < 46; i++) { const x = -520 + i * 23.5, y = M.coastY(m, x) - 40 - (i * 37 % 120); if (y > M.coastY(m, x) - 26) continue; ctx.fillStyle = rd.map === 'drought' ? (i % 2 ? '#7d7a44' : '#5e5d33') : i % 2 ? '#3d8a4c' : '#26583a'; ctx.beginPath(); ctx.arc(x, y, 20 + (i % 3) * 5, 0, 7); ctx.fill(); }
    // 溪流（有水的）和乾掉的溪
    const stream = (x0, wet) => {
      const y0 = M.coastY(m, x0), near = clamp(1 - (Math.hypot(h.x - x0, h.y - y0) - 110) / 90, 0, 1);
      ctx.globalAlpha = Math.max(rd.reveal, near); if (ctx.globalAlpha < 0.02) { ctx.globalAlpha = 1; return; }
      ctx.beginPath(); ctx.moveTo(x0, y0 + 6);
      for (let k = 1; k <= 12; k++) ctx.lineTo(x0 + Math.sin(k * 0.9 + x0) * 18, y0 - k * 18);
      ctx.strokeStyle = wet ? '#5fc6f2' : '#8a7550'; ctx.lineWidth = wet ? 13 : 10; ctx.stroke();
      if (wet) { ctx.setLineDash([6, 12]); ctx.lineDashOffset = -time * 30; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]); }
      else { ctx.fillStyle = '#b9a477'; for (let k = 2; k < 12; k += 2) { ctx.beginPath(); ctx.arc(x0 + Math.sin(k * 0.9 + x0) * 18 + 3, y0 - k * 18, 3, 0, 7); ctx.fill(); } }
      ctx.globalAlpha = 1;
    };
    for (const mo of m.mouths) stream(mo.x, true);
    for (const x of m.dry) stream(x, false);
    // 游過的路
    if (rd.trail.length > 1) { ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2.5; ctx.setLineDash([3, 7]); ctx.beginPath(); rd.trail.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]); }
    // 喝水的漣漪
    if (rd.drinking || win) for (let i = 0; i < 3; i++) { const f = (time * 0.9 + i / 3) % 1; ctx.strokeStyle = `rgba(160,240,255,${(1 - f) * 0.8})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(h.x + Math.cos(rd.ang) * 10, h.y + Math.sin(rd.ang) * 10, 8 + f * 34, 0, 7); ctx.stroke(); }
    drawSnake(rd, { grey: rd.stage === 'fail' });
    // 夜晚：只看得到海蛇身邊
    const dark = (1 - rd.reveal) * 0.92;
    if (dark > 0.01) {
      const rg = ctx.createRadialGradient(h.x, h.y, 60, h.x, h.y, 175);
      rg.addColorStop(0, 'rgba(2,7,18,0)'); rg.addColorStop(1, `rgba(2,7,18,${dark})`);
      ctx.fillStyle = rg; ctx.fillRect(-900, -600, 1800, 1200);
      // 月光照出的海岸線，看得到形狀，看不到溪
      ctx.strokeStyle = 'rgba(220,235,255,.32)'; ctx.lineWidth = 2.2; ctx.beginPath(); for (let x = -520; x <= 520; x += 10) (x === -520 ? ctx.moveTo(x, M.coastY(m, x) + 4) : ctx.lineTo(x, M.coastY(m, x) + 4)); ctx.stroke();
      ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.arc(430, -290, 16, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(2,7,18,.92)'; ctx.beginPath(); ctx.arc(437, -294, 14, 0, 7); ctx.fill();
    }
    // 舌頭嚐過的點（自己畫出來的鹹度地圖）
    const labeled = rd.marks.slice(-10);
    for (const k of rd.marks) {
      const age = time - k.t, pulse = age < 0.6 ? 1 + (0.6 - age) * 1.5 : 1;
      ctx.fillStyle = salColor(k.s, 0.95); ctx.strokeStyle = 'rgba(4,16,31,.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(k.x, k.y, 6.5 * pulse, 0, 7); ctx.fill(); ctx.stroke();
    }
    for (const k of labeled) label(fmt1(k.s), k.x, k.y - 15, { size: 11.5, color: salColor(k.s) });
    if (rd.target && rd.stage === 'play') { const [tx, ty] = rd.target; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(tx, ty, 10 + Math.sin(time * 6) * 2, 0, 7); ctx.stroke(); }
    if (win) { for (const mo of m.mouths) { const [mx, my] = M.mouthAt(m, mo); label(T('🏞️ 溪水出海口', '🏞️ Stream mouth'), mx, my - 22, { size: 13.5, color: '#e9fbff' }); } for (const x of m.dry) label(T('乾掉的溪', 'Dried-up stream'), x, M.coastY(m, x) - 22, { size: 12.5, color: '#f3dfb4' }); }
    if (!rd.moved && rd.flicks === 0 && rd.stage === 'play') { const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '40px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', h.x + 10, h.y + 50 - t * 14); ctx.globalAlpha = 1; label(T('點海蛇的頭：吐舌頭', 'Tap its head to flick the tongue'), h.x, cw < 360 ? Math.min(h.y + 82, (ch - 34 - cam.oy) / cam.s) : h.y + 82, { size: 13 }); } // 很窄（iPhone SE）：不要壓到下面的說明字
    label(`${MAPTXT[rd.map].ico} ${L(MAPTXT[rd.map].name)}`, -500, -312, { size: 14, align: 'left', color: '#fff3d6' });
  }

  // ---------- 玩法二：海上的淡水透鏡 ----------
  const inWater = (x, y) => [clamp(x, -340, 340), clamp(y, 7, 300)];
  function rain() {
    if (tab !== 'lens' || ln.stage === 'fail' || ln.stage === 'lanyu') return;
    ac(); ln.rainT = Math.min(5, ln.rainT + 2.4); ln.flash = 0.35;
    boom(0.3); burst('lowpass', 3000, 1500, 2.4, 0.18, 0.05, 0.4);
    renderPanel();
  }
  function lensFlick() { if (ln.flickT > 0) return; ln.flickT = 0.9; ln.tongue = 0.01; }
  function stepLens(dt) {
    ln.flash = Math.max(0, ln.flash - dt); ln.flickT = Math.max(0, ln.flickT - dt);
    if (ln.tongue > 0) { ln.tongue += dt / 0.4; if (ln.tongue >= 1) ln.tongue = 0; }
    const raining = ln.rainT > 0; ln.rainT = Math.max(0, ln.rainT - dt);
    ln.lens = M.lensAfter(ln.lens, raining, dt);
    if (raining) for (let i = 0; i < dt * 90; i++) ln.drops.push({ x: rnd(-380, 380), y: rnd(-200, -150), v: rnd(380, 460) });
    for (const d of ln.drops) d.y += d.v * dt;
    for (const d of ln.drops) if (d.y >= 0 && !d.hit) { d.hit = true; if (Math.random() < 0.35) ln.splash.push({ x: d.x, t: 0 }); }
    ln.drops = ln.drops.filter((d) => d.y < 0);
    for (const s of ln.splash) s.t += dt; ln.splash = ln.splash.filter((s) => s.t < 0.4);
    if (ln.stage === 'lanyu') return;
    const dd = M.drinkDepth(ln.lens);
    if (dd > 0) { if (!ln.everLens) { ln.everLens = true; renderPanel(); } ln.wasDrinkable = true; ln.lost = false; } else if (ln.wasDrinkable && !raining) { ln.wasDrinkable = false; ln.lost = true; tone('sine', 500, 300, 0.4, 0.1); }
    if (ln.stage !== 'play') { if (ln.stage === 'full') steer(ln, dt, 90, inWater); else ln.target = null; return; }
    if (!steer(ln, dt, 150, inWater) && !ln.target && !reduce) {   // 沒人拖的時候，在原本的深度慢慢游
      const h = ln.body[0]; if (Math.abs(h.x) > 300) ln.ang = h.x > 0 ? Math.PI : 0;
      ln.target = [h.x + Math.cos(ln.ang) * 120, h.y];
    }
    if (Math.random() < dt * 1.3) lensFlick();
    const h = ln.body[0], s = M.lensSalinity(ln.lens, h.y), drink = M.canDrink(s);
    if (drink && !ln.drinking) { ln.drinking = true; ding(); }
    ln.drinking = drink;
    if (drink && Math.random() < dt * 4) pop(440 + rnd(160), 0.07);
    ln.water = clamp(ln.water + (drink ? M.LENS_DRINK : -M.LENS_DRAIN) * dt, 0, 1);
    if (ln.water >= 1) { ln.stage = 'full'; ln.drinking = false; ding(); setTimeout(ding, 260); floatText(T('喝飽了！', 'All full!'), h.x, h.y - 40); renderPanel(); }
    else if (ln.water <= 0) { ln.stage = 'fail'; tone('sine', 420, 160, 0.7, 0.16); if (!reduce) shake = 0.3; renderPanel(); }
    updateLens();
  }
  function viewYear(y) {
    if (tab !== 'lens' || (ln.stage !== 'full' && ln.stage !== 'lanyu')) return;
    ac(); ln.stage = 'lanyu'; ln.year = y; ln.seen[y] = true; pop(y === 'wet' ? 700 : 380, 0.12);
    if (ln.seen.wet && ln.seen.dry && !lensDone) { lensDone = true; save('kidsci-seasnake-lens', true); ding(); }
    renderPanel();
  }
  function drawLens() {
    const raining = ln.rainT > 0;
    if (ln.stage === 'lanyu') { drawLanyu(); return; }
    screen();
    const sky = ctx.createLinearGradient(0, 0, 0, ch);
    sky.addColorStop(0, raining ? '#3d4b5e' : '#7cc4ea'); sky.addColorStop(1, raining ? '#6a7a8c' : '#d9f1fb');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, cw, ch);
    if (ln.flash > 0.2) { ctx.fillStyle = `rgba(255,255,255,${(ln.flash - 0.2) * 3})`; ctx.fillRect(0, 0, cw, ch); }
    world();
    // 太陽或烏雲
    if (!raining) { ctx.fillStyle = '#ffd95a'; ctx.beginPath(); ctx.arc(260, -120, 26, 0, 7); ctx.fill(); }
    for (const [x, y, w] of [[-250, -130, 90], [40, -145, 110], [250, -125, 80]]) {
      const cx = x + Math.sin(time * 0.2 + x) * 14;
      ctx.fillStyle = raining ? 'rgba(70,80,96,.95)' : 'rgba(255,255,255,.9)';
      for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 6, 0.75], [0.5, 5, 0.8], [0.1, -10, 0.7]]) { ctx.beginPath(); ctx.ellipse(cx + dx * w, y + dy, w * 0.5 * k, 20 * k, 0, 0, 7); ctx.fill(); }
    }
    // 雨
    ctx.strokeStyle = 'rgba(210,235,255,.8)'; ctx.lineWidth = 1.6; ctx.beginPath();
    for (const d of ln.drops) { ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - 2, d.y + 12); } ctx.stroke();
    // 海水：一層一層照鹹度上色
    const Z = 330;
    for (let z = 0; z < Z; z += 3) {
      if (z === 0) { ctx.fillStyle = '#123a66'; ctx.fillRect(-900, 0, 1800, 400); }
      const s = M.lensSalinity(ln.lens, z), deep = z / Z;
      const [r, g, b] = s > 34.9 ? [0, 0, 0] : salRGB(s), f = (M.SEA - s) / M.SEA;
      const br = [mix(31, 12, deep), mix(110, 46, deep), mix(176, 96, deep)];
      ctx.fillStyle = `rgb(${Math.round(mix(br[0], r, f * 0.95))},${Math.round(mix(br[1], g, f * 0.95))},${Math.round(mix(br[2], b, f * 0.95))})`;
      ctx.fillRect(-900, z, 1800, 3.4);
    }
    // 能喝的那一層
    const dd = M.drinkDepth(ln.lens);
    if (dd > 0 && ln.stage !== 'lanyu') {
      ctx.setLineDash([8, 6]); ctx.strokeStyle = 'rgba(20,60,70,.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-400, dd); ctx.lineTo(400, dd); ctx.stroke(); ctx.setLineDash([]);
    }
    // 海浪和雨滴濺起
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.4; ctx.beginPath();
    for (let x = -400; x <= 400; x += 10) ctx.lineTo(x, 2 * Math.sin(x * 0.05 + time * 2.2) + 1.2 * Math.sin(x * 0.13 - time * 3));
    ctx.stroke();
    for (const s of ln.splash) { ctx.strokeStyle = `rgba(255,255,255,${1 - s.t / 0.4})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(s.x, 0, 3 + s.t * 18, 1.5 + s.t * 4, 0, Math.PI, 0); ctx.stroke(); }
    // 海底
    ctx.fillStyle = '#c9b27a'; ctx.beginPath(); ctx.moveTo(-900, 900); ctx.lineTo(-900, 312); for (let x = -400; x <= 400; x += 20) ctx.lineTo(x, 312 + 7 * Math.sin(x * 0.03)); ctx.lineTo(900, 312); ctx.lineTo(900, 900); ctx.fill();
    for (const x of [-300, -180, 120, 260]) { ctx.strokeStyle = '#2f8f5b'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, 316); ctx.quadraticCurveTo(x + 10 * Math.sin(time + x), 290, x + 6 * Math.sin(time * 1.3 + x), 262); ctx.stroke(); }
    // 海蛇
    const h = ln.body[0];
    if (ln.drinking) for (let i = 0; i < 3; i++) { const f = (time * 1.4 + i / 3) % 1; ctx.fillStyle = `rgba(255,255,255,${(1 - f) * 0.8})`; ctx.beginPath(); ctx.arc(h.x + Math.cos(ln.ang) * 14 + Math.sin(i * 3) * 4, h.y - f * 18, 2.5, 0, 7); ctx.fill(); }
    drawSnake(ln, { grey: ln.stage === 'fail' });
    // 標籤
    const s = M.lensSalinity(ln.lens, h.y);
    label(`👅 ${fmt1(s)}`, h.x, h.y - 30, { size: 14, color: salColor(s) });
    if (dd > 0) label(T('↑ 這一層夠淡，可以喝', '↑ This layer is fresh enough to drink'), -340, dd + 14, { size: 12.5, align: 'left', color: '#0b3a40', outline: 'rgba(230,255,250,.85)' });
    if (ln.lens.F > 1) label(T('↓ 雨水比較輕，浮在上面', '↓ Rainwater is lighter and floats on top'), 340, -16, { size: 12.5, align: 'right', color: '#06343a', outline: 'rgba(230,255,250,.9)' });
    label(T('海水比較重，在下面', 'Heavier seawater stays below'), 340, 290, { size: 12, align: 'right', color: '#e8f3ff' });
    if (!ln.everLens && !raining && ln.stage === 'play') label(T('旱季：好幾個月沒下雨了', 'Dry season: no rain for months'), 0, -60, { size: 15, color: '#2a1a06', outline: 'rgba(255,240,200,.9)' });
  }
  function drawLanyu() {
    const wet = ln.year === 'wet';
    // 晚上的蘭嶼海岸（側面）：天空、星星、月亮
    screen();
    const sky = ctx.createLinearGradient(0, 0, 0, ch);
    sky.addColorStop(0, '#0a1430'); sky.addColorStop(1, '#1d2d55');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, cw, ch);
    world();
    for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.35 * Math.sin(time * 2 + i * 1.7)})`; ctx.fillRect(((i * 173) % 720) - 360, -170 + ((i * 61) % 110), 2.2, 2.2); }
    ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.arc(250, -125, 16, 0, 7); ctx.fill();
    if (wet) for (const [x, y, w] of [[-220, -140, 80], [60, -150, 100]]) { ctx.fillStyle = 'rgba(70,84,110,.9)'; for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 6, 0.75], [0.5, 5, 0.8]]) { ctx.beginPath(); ctx.ellipse(x + dx * w, y + dy, w * 0.5 * k, 18 * k, 0, 0, 7); ctx.fill(); } }
    // 海
    const sea = ctx.createLinearGradient(0, 40, 0, 340); sea.addColorStop(0, '#173a63'); sea.addColorStop(1, '#0a1c36');
    ctx.fillStyle = sea; ctx.fillRect(-900, 40, 1800, 900);
    ctx.fillStyle = 'rgba(255,246,208,.25)'; for (let i = 0; i < 6; i++) ctx.fillRect(250 - 30 + Math.sin(time * 2 + i) * 8, 60 + i * 14, 60 - i * 7, 3);
    // 山
    ctx.fillStyle = wet ? '#1f5a37' : '#6a5d34';
    ctx.beginPath(); ctx.moveTo(-900, 40); ctx.lineTo(-360, 20); ctx.quadraticCurveTo(-200, -140, -40, -50); ctx.quadraticCurveTo(70, -110, 170, -30); ctx.quadraticCurveTo(260, 10, 900, 30); ctx.lineTo(900, 60); ctx.lineTo(-900, 60); ctx.fill();
    ctx.fillStyle = wet ? '#2c7347' : '#80703f';
    for (let i = 0; i < 14; i++) { const x = -300 + i * 36, y = -40 + Math.abs(Math.sin(i * 1.3)) * 30 + (Math.abs(x + 40) * 0.12); if (y < 20) { ctx.beginPath(); ctx.arc(x, y, 12, 0, 7); ctx.fill(); } }
    // 溪：雨多的年有水，乾旱的年乾掉
    ctx.lineCap = 'round';
    if (wet) { ctx.strokeStyle = '#6fd0f5'; ctx.lineWidth = 6; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -time * 30; }
    else { ctx.strokeStyle = '#9a8558'; ctx.lineWidth = 5; ctx.setLineDash([4, 6]); }
    ctx.beginPath(); ctx.moveTo(-60, -60); ctx.quadraticCurveTo(-20, -20, -70, 40); ctx.stroke(); ctx.setLineDash([]);
    if (wet) { ctx.strokeStyle = '#6fd0f5'; ctx.lineWidth = 6; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(-60, -60); ctx.quadraticCurveTo(-20, -20, -70, 40); ctx.stroke(); ctx.globalAlpha = 1; }
    // 岸邊的礁岩
    const rocks = [[-300, 64, 62], [-170, 70, 52], [-40, 64, 66], [95, 70, 56], [225, 64, 62], [330, 70, 40]];
    for (const [x, y, w] of rocks) { ctx.fillStyle = '#3a3f4a'; ctx.beginPath(); ctx.ellipse(x, y, w, 30, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.ellipse(x - w * 0.3, y - 18, w * 0.35, 6, 0, 0, 7); ctx.fill(); }
    if (wet) for (const [x, y] of [[-170, 44], [95, 44], [-300, 38]]) { ctx.fillStyle = 'rgba(140,220,255,.7)'; ctx.beginPath(); ctx.ellipse(x + 10, y, 16, 4, 0, 0, 7); ctx.fill(); }
    // 數到的海蛇
    const n = wet ? M.LANYU.wet : M.LANYU.dry, order = [2, 0, 4, 1, 3, 5];
    for (let i = 0; i < n; i++) {
      const [x, y, w] = rocks[order[i % rocks.length]], k = Math.floor(i / rocks.length);
      const px = x + (k - 1) * w * 0.5, py = y - 34 + k * 6, wig = (j) => Math.sin(j * 1.1 + time * 2.5 + i) * 3.5;
      ctx.lineCap = 'round';
      for (let j = 0; j < 8; j++) { ctx.strokeStyle = j % 2 ? '#8fb4d6' : '#14161d'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(px - 22 + j * 5.5, py + wig(j)); ctx.lineTo(px - 16.5 + j * 5.5, py + wig(j + 1)); ctx.stroke(); }
      ctx.fillStyle = '#8fb4d6'; ctx.beginPath(); ctx.ellipse(px + 24, py + wig(8), 6, 4.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.ellipse(px + 27, py + wig(8), 3.2, 4, 0, 0, 7); ctx.fill();
    }
    label(wet ? T('🌧️ 雨多的一年', '🌧️ A rainy year') : T('☀️ 乾旱的一年', '☀️ A dry year'), 0, -150, { size: 18, color: '#fff3d6' });
    label(T(`這一晚在岸邊數到 ${n} 條海蛇`, `${n} sea kraits counted on the shore tonight`), 0, 150, { size: 16, color: '#e8f6ff' });
    label(T('（示意，比例照研究）', '(illustration; ratio from the study)'), 0, 178, { size: 12, color: '#b9cadb' });
    label(wet ? T('溪水流個不停', 'Streams keep flowing') : T('溪乾掉了', 'The stream has dried up'), -40, -82, { size: 12.5, color: wet ? '#bfefff' : '#f3dfb4' });
  }
  // ---------- 版面 ----------
  function radarTalk() {
    const m = MAPTXT[rd.map];
    if (rd.stage === 'win') return `${T('<b>找到淡水，喝飽了！</b>', '<b>Fresh water found, all full!</b>')}${L(m.fact)}`;
    if (rd.stage === 'fail') return T('身體裡的水<b>用光了</b>……真的海蛇撐不住時會躲到石縫裡。再試一次，記得<b>邊游邊嚐</b>，跟著越來越淡的方向。', 'Its body water <b>ran out</b>… A real sea krait would hide in a rock crack. Try again, and remember to <b>taste as you swim</b>, following the water that gets less salty.');
    if (rd.drinking) return T('<b>找到了！</b>這裡是溪水流進海裡的地方，水夠淡，咕嚕咕嚕……', '<b>Found it!</b> This is where the stream flows into the sea. The water is fresh enough: gulp, gulp…');
    if (rd.noteT > 0) {
      const s = rd.last == null ? '' : fmt1(rd.last);
      if (rd.note === 'spit') return T('<b>呸！太鹹了。</b>海蛇<b>不喝海水</b>，就算很渴也一樣。鹽腺能把多的鹽排掉，可是沒辦法把海水變成能喝的水。', '<b>Ptooey! Too salty.</b> Sea kraits <b>do not drink seawater</b>, even when very thirsty. Salt glands get rid of extra salt but cannot turn seawater into drinking water.');
      if (rd.note === 'dry') return T('這個海灣的味道<b>沒有變淡</b>……仔細看，那條溪<b>乾掉了</b>，沒有水流出來。換個方向找！', 'The taste here is <b>not getting fresher</b>… Look closely: that stream has <b>dried up</b>, with no water coming out. Try another way!');
      if (rd.note === 'first') return T(`舌頭嚐到 <b>${s}</b>，這是很鹹的海水。<b>點一下海面</b>讓海蛇游過去，再嚐一次，比比看哪邊比較淡。`, `The tongue tastes <b>${s}</b>: very salty seawater. <b>Tap the sea</b> to swim somewhere, then taste again and compare which way is fresher.`);
      if (rd.note === 'fresher') return T(`<b>變淡了！</b>（${s}）淡水就在這個方向，繼續往這邊游、邊游邊嚐。`, `<b>Fresher!</b> (${s}) Fresh water lies this way. Keep swimming this way and keep tasting.`);
      if (rd.note === 'saltier') return T(`<b>變鹹了……</b>（${s}）離淡水更遠了，掉頭換個方向試試。`, `<b>Saltier…</b> (${s}) You moved away from fresh water. Turn around and try another way.`);
      if (rd.note === 'same') return T(`差不多一樣鹹（${s}）。<b>游遠一點</b>再嚐，才比得出差別。`, `About the same (${s}). <b>Swim a bit farther</b> before tasting again so you can tell the difference.`);
    }
    if (rd.water < 0.25) return T('身體裡的水<b>快用完了</b>，加油！跟著越來越淡的方向游。', 'Its body water is <b>nearly gone</b>. Hurry! Follow the water that gets less salty.');
    if (rd.flicks === 0) return T(`${L(m.intro)}晚上太黑看不到溪在哪。黃唇青斑海蛇<b>不喝海水</b>，要靠舌頭找淡水：<b>點海蛇的頭</b>或按「吐舌頭」，嚐嚐看這裡有多鹹。`, `${L(m.intro)} At night it is too dark to see the stream. A yellow-lipped sea krait <b>won't drink seawater</b>, so it finds fresh water with its tongue: <b>tap its head</b> or press “Flick tongue” to taste how salty it is here.`);
    return T('點海面讓海蛇游過去，游一段就<b>吐舌頭嚐一次</b>。越來越淡，就表示快到了。', 'Tap the sea to swim, and <b>taste with the tongue</b> every so often. Getting fresher means you are close.');
  }
  function lensTalk() {
    if (ln.stage === 'lanyu') return ln.seen.wet && ln.seen.dry
      ? T('在蘭嶼，科學家連續好幾年在晚上數海蛇。<b>雨多的年，看到的海蛇差不多是乾旱年的三倍！</b>淡水對海蛇來說就是這麼重要。', 'On Orchid Island, scientists counted sea kraits at night for several years. <b>In rainy years they saw nearly three times as many as in dry years!</b> That is how much fresh water matters to sea kraits.')
      : ln.year === 'wet' ? T('雨多的一年：溪水流個不停，岸邊好多海蛇。再看看<b>乾旱的一年</b>。', 'A rainy year: streams keep flowing and lots of sea kraits are on the shore. Now look at <b>a dry year</b>.') : T('乾旱的一年：溪水乾了，岸邊的海蛇少了好多。再看看<b>雨多的一年</b>。', 'A dry year: the streams have dried up and far fewer sea kraits are on the shore. Now look at <b>a rainy year</b>.');
    if (ln.stage === 'full') return T('<b>喝飽了！</b>大雨過後的淡水透鏡，是海蛇在海上的救命水。那下雨多、下雨少，對海蛇有什麼影響？按下面的按鈕看<b>蘭嶼的紀錄</b>。', '<b>All full!</b> A freshwater lens after heavy rain is a lifesaver for sea snakes out at sea. So what does lots of rain, or very little, mean for them? Press the buttons below to see <b>the Orchid Island records</b>.');
    if (ln.stage === 'fail') return T('身體裡的水<b>用光了</b>……旱季太長，對海蛇很危險。再試一次：<b>下雨</b>之後，趕快游到最上面那層淡水去喝。', 'Its body water <b>ran out</b>… A long dry season is dangerous for sea snakes. Try again: after <b>rain</b>, swim up into the fresh top layer quickly and drink.');
    if (ln.rainT > 0) return T('<b>下大雨了！</b>雨水比海水輕，不會馬上混進海裡，而是浮在海面，變成一層薄薄的<b>「淡水透鏡」</b>。', '<b>Heavy rain!</b> Rainwater is lighter than seawater, so instead of mixing in right away it floats on top as a thin <b>“freshwater lens”</b>.');
    if (ln.drinking) return T('<b>咕嚕咕嚕！</b>海蛇的嘴巴剛好在淡水那一層。只要往下一點點，就又是鹹鹹的海水了。', '<b>Gulp, gulp!</b> Its mouth is right in the fresh layer. Just a little deeper, and it is salty seawater again.');
    if (ln.lost) return T('<b>又變鹹了！</b>海浪把淡水一點一點攪進大海裡。趕快再<b>下一場雨</b>！', '<b>Salty again!</b> The waves stirred the fresh water down into the sea bit by bit. Quick, <b>bring more rain</b>!');
    if (ln.everLens) return T('看到最上面那層淡淡的顏色了嗎？<b>把海蛇拖上去</b>，讓嘴巴待在虛線上面那一層喝水。浪會慢慢把它攪散，要快！', 'See the pale layer on top? <b>Drag the sea krait up</b> so its mouth stays above the dashed line and drinks. The waves slowly stir it away, so hurry!');
    return T('旱季已經好久沒下雨，海蛇好渴，可是<b>牠不喝海水</b>。按<b>「下一場大雨」</b>看看海面會發生什麼事。', 'It has not rained for ages in the dry season. The sea krait is thirsty, but <b>it won’t drink seawater</b>. Press <b>“Bring a big rain”</b> and see what happens at the surface.');
  }
  function waterMeter(id) { return `<div class="meter"><span>💧 ${T('身體裡的水', 'Body water')}</span><b id="${id}"></b><span class="bar"><i id="${id}bar"></i></span></div>`; }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'radar') {
      const m = MAPTXT[rd.map], idx = M.MAPS.findIndex((x) => x.id === rd.map), nextMap = M.MAPS.find((x) => !cleared.includes(x.id) && x.id !== rd.map) || (idx < M.MAPS.length - 1 ? M.MAPS[idx + 1] : null);
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${rd.stage === 'play' ? `<div class="pair"><button class="cta" id="flick" type="button">👅 ${T('吐舌頭嚐一嚐', 'Flick tongue')}</button><button class="cta sip" id="sip" type="button">💧 ${T('在這裡喝', 'Drink here')}</button></div>` : ''}
        ${rd.stage === 'fail' ? `<button class="cta" id="retry" type="button">⟲ ${T('再找一次', 'Search again')}</button>` : ''}
        ${rd.stage === 'win' ? `<div class="result"><div class="head"><span class="big">${m.ico}</span><h3>${T('找到淡水了！', 'Fresh water found!')}${rd.fresh ? `<span class="new">${T('新地圖！', 'New map!')}</span>` : ''}<small>${L(m.name)} · ${T(`嚐了 ${rd.flicks} 次`, `${rd.flicks} tastes`)}</small></h3></div>
          <p>${T('黑漆漆的海，現在用顏色畫出鹹度：<b class="tall">越綠越淡</b>，越紅越鹹。淡水從溪口像扇子一樣散開，所以越靠近溪口越淡。', 'The dark sea is now coloured by saltiness: <b class="tall">greener is fresher</b>, redder is saltier. Fresh water fans out from the stream mouth, so it gets fresher the closer you are.')}</p></div>
          ${nextMap ? `<button class="cta" id="next-map" type="button">${MAPTXT[nextMap.id].ico} ${T('下一張地圖：', 'Next map: ')}${L(MAPTXT[nextMap.id].name)}</button>` : ''}
          <button class="cta next" id="go-lens" type="button">${T('下一步：海上的淡水透鏡 →', 'Next: the freshwater lens at sea →')}</button>` : ''}
        <div class="meters">
          <div class="meter"><span>👅 ${T('舌頭嚐到的鹹度', 'Saltiness tasted')}</span><b id="m-sal"></b><span class="salbar"><i id="m-salpin"></i></span><span class="ends"><em>${T('淡', 'Fresh')}</em><em>${T('海水', 'Sea')}</em></span></div>
          ${waterMeter('m-water')}
        </div>
        <div class="dex"><h3>${T('找到淡水的地圖', 'Maps solved')}<span>${cleared.length} / ${M.MAPS.length}</span></h3>
          <div class="row maps">${M.MAPS.map((x) => `<button type="button" id="map-${x.id}" data-map="${x.id}" aria-pressed="${rd.map === x.id}" class="${cleared.includes(x.id) ? 'got' : 'locked'}${rd.fresh && rd.map === x.id ? ' fresh' : ''}"><span class="big">${MAPTXT[x.id].ico}</span><span>${L(MAPTXT[x.id].name)}${cleared.includes(x.id) ? ' ✓' : ''}</span></button>`).join('')}</div></div>`;
      $('#flick')?.addEventListener('click', flick);
      $('#sip')?.addEventListener('click', sip);
      $('#retry')?.addEventListener('click', () => { startMap(rd.map); renderPanel(); });
      $('#next-map')?.addEventListener('click', () => setMap(nextMap.id));
      $('#go-lens')?.addEventListener('click', () => setTab('lens'));
      panel.querySelectorAll('[data-map]').forEach((b) => { b.onclick = () => setMap(b.dataset.map); });
      radarKey = ''; updateRadar(true);
    } else {
      const ms = [ln.everLens, ln.stage === 'full' || ln.stage === 'lanyu' || lensDone, (ln.seen.wet && ln.seen.dry) || lensDone];
      const showYears = ln.stage === 'full' || ln.stage === 'lanyu';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${ln.stage === 'play' ? `<button class="cta" id="rain" type="button">☔ ${T('下一場大雨', 'Bring a big rain')}</button>` : ''}
        ${ln.stage === 'fail' ? `<button class="cta" id="retry2" type="button">⟲ ${T('再試一次', 'Try again')}</button>` : ''}
        ${showYears ? `<div class="pair years"><button class="cta${ln.year === 'wet' ? ' on' : ''}" id="y-wet" type="button" aria-pressed="${ln.year === 'wet'}">🌧️ ${T('雨多的一年', 'A rainy year')}${ln.seen.wet ? ' ✓' : ''}</button><button class="cta${ln.year === 'dry' ? ' on' : ''}" id="y-dry" type="button" aria-pressed="${ln.year === 'dry'}">☀️ ${T('乾旱的一年', 'A dry year')}${ln.seen.dry ? ' ✓' : ''}</button></div>` : ''}
        ${ln.stage === 'lanyu' && ln.seen.wet && ln.seen.dry ? `<div class="result"><div class="head"><span class="big">🐍</span><h3>${T('蘭嶼的海蛇日記', 'The Orchid Island sea krait diary')}<small>${T('雨多 vs 乾旱', 'Rainy vs dry')}</small></h3></div>
          <div class="bars"><p><span>🌧️ ${T('雨多', 'Rainy')}</span><i style="width:100%"></i><b>${M.LANYU.wet}</b></p><p><span>☀️ ${T('乾旱', 'Dry')}</span><i style="width:${(M.LANYU.dry / M.LANYU.wet) * 100}%"></i><b>${M.LANYU.dry}</b></p></div>
          <p class="real">📍 ${T('真的研究：科學家在蘭嶼連續六年晚上數海蛇，發現數量跟前半年下了多少雨很有關係。如果乾旱越來越常發生，海蛇就會越來越辛苦。', 'The real study: scientists counted sea kraits at night on Orchid Island for six years and found the numbers closely followed how much rain fell in the six months before. If droughts become more common, life will get harder for sea kraits.')}</p></div>
          <button class="ghost" id="again2" type="button">⟲ ${T('再玩一次淡水透鏡', 'Play the freshwater lens again')}</button>` : ''}
        <div class="meters">
          <div class="meter"><span>👅 ${T('嘴巴旁邊的鹹度', 'Saltiness at the mouth')}</span><b id="m-sal2"></b><span class="salbar"><i id="m-salpin2"></i></span><span class="ends"><em>${T('淡', 'Fresh')}</em><em>${T('海水', 'Sea')}</em></span></div>
          ${waterMeter('m-water2')}
        </div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${ms[0] ? 'done' : ''}">${T('下一場雨，做出淡水透鏡', 'Make rain and form a freshwater lens')}</li>
          <li class="${ms[1] ? 'done' : ''}">${T('游到淡水那一層，喝飽', 'Swim into the fresh layer and drink your fill')}</li>
          <li class="${ms[2] ? 'done' : ''}">${T('比較蘭嶼雨多和乾旱的年', 'Compare rainy and dry years on Orchid Island')}</li>
        </ul>`;
      $('#rain')?.addEventListener('click', rain);
      $('#retry2')?.addEventListener('click', () => { startLens(); renderPanel(); });
      $('#again2')?.addEventListener('click', () => { startLens(); renderPanel(); });
      $('#y-wet')?.addEventListener('click', () => viewYear('wet'));
      $('#y-dry')?.addEventListener('click', () => viewYear('dry'));
      lensKey = ''; updateLens(true);
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  function salMeter(id, s, known) {
    const b = $(`#${id}`), pin = $(`#${id.replace('m-sal', 'm-salpin')}`); if (!b) return;
    b.innerHTML = known ? `${fmt1(s)} <small>${T('克鹽／公升', 'g salt / L')}</small>` : '–';
    b.style.color = known ? salColor(s) : '';
    if (pin) { pin.style.left = `${(s / M.SEA) * 100}%`; pin.hidden = !known; }
  }
  function setWater(id, w) {
    const b = $(`#${id}`); if (!b) return;
    b.textContent = `${Math.round(w * 100)}%`;
    const bar = $(`#${id}bar`); bar.style.width = `${w * 100}%`; bar.style.background = w > 0.25 ? '' : '#ff6b5a';
  }
  let radarKey = '';
  function updateRadar(force) {
    if (tab !== 'radar' || !$('#talk')) return;
    const talk = radarTalk(), key = `${talk}|${Math.round(rd.water * 100)}|${rd.last}`;
    if (key === radarKey && !force) return; radarKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    salMeter('m-sal', rd.last ?? M.SEA, rd.last != null);
    setWater('m-water', rd.water);
    canvas?.setAttribute('aria-label', T(`晚上的海岸，從上面往下看。海蛇在找溪水出海口。身體裡的水 ${Math.round(rd.water * 100)}%。${rd.last != null ? `剛剛嚐到的鹹度 ${fmt1(rd.last)}。` : ''}`, `A night-time shore seen from above. The sea krait is searching for a stream mouth. Body water ${Math.round(rd.water * 100)}%. ${rd.last != null ? `Last taste: ${fmt1(rd.last)}.` : ''}`));
  }
  let lensKey = '';
  function updateLens(force) {
    if (tab !== 'lens' || !$('#talk')) return;
    const s = M.lensSalinity(ln.lens, ln.body[0].y), talk = lensTalk(), key = `${talk}|${Math.round(ln.water * 100)}|${fmt1(s)}`;
    if (key === lensKey && !force) return; lensKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    salMeter('m-sal2', s, true);
    setWater('m-water2', ln.water);
    canvas?.setAttribute('aria-label', T(`海的側面圖：雨水浮在海面上，越下面越鹹。海蛇的嘴巴旁邊鹹度 ${fmt1(s)}，身體裡的水 ${Math.round(ln.water * 100)}%。`, `Side view of the sea: rainwater floats on top and it gets saltier lower down. Saltiness at the sea krait's mouth ${fmt1(s)}, body water ${Math.round(ln.water * 100)}%.`));
  }
  function setMap(id) { if (!MAPTXT[id]) return; startMap(id); pop(560, 0.1); renderPanel(); }
  const noteText = () => (tab === 'radar' ? T('示意圖，沒有照真實比例；鹹度的數字是遊戲設定', 'Illustration, not to scale; the saltiness numbers are game settings') : T('示意圖：真的淡水和海水看起來一樣透明，顏色是畫出來的', 'Illustration: real fresh water looks as clear as seawater; the colours are added'));
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); $('#float').replaceChildren();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    $('#note').textContent = noteText();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('尋水特種部隊', 'The water-hunting special squad')}</p>
          <h1>${T('口渴的<em>海蛇</em>找淡水', 'The thirsty <em>sea krait</em> hunts for fresh water')}</h1>
          <p class="sub">${T('住在海裡，卻不喝海水！跟著黃唇青斑海蛇用舌頭找溪口，再到海上喝雨後浮起來的淡水。', 'It lives in the sea but won’t drink seawater! Help a yellow-lipped sea krait find a stream mouth with its tongue, then drink the rainwater floating on the sea.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="radar" aria-selected="${tab === 'radar'}"><span class="n">1</span><span class="t">👅 ${T('淡水雷達', 'Freshwater radar')}<small>${T('吐舌頭嚐鹹度，找到溪口', 'Taste the water, find the stream')}</small></span></button>
          <button type="button" role="tab" data-tab="lens" aria-selected="${tab === 'lens'}"><span class="n">2</span><span class="t">🌧️ ${T('海上的淡水透鏡', 'The freshwater lens')}<small>${T('下一場雨，喝最上面那層', 'Make rain, drink the top layer')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('海', 'The sea')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note" id="note"></p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('海蛇喝水的三個祕密', 'Three secrets of how sea kraits drink')}</h2>
          <div class="steps">
            <article><div class="ico">🚱</div><h3>${T('海蛇不喝海水', 'Sea kraits don’t drink seawater')}</h3><p>${T('科學家在蘭嶼做實驗：口渴的海蛇不肯喝海水，只喝淡水或很淡很淡的水。鹽腺能把多的鹽排掉，可是沒辦法讓牠靠喝海水解渴。', 'In experiments on Orchid Island, thirsty sea kraits refused seawater and drank only fresh or very watered-down water. Salt glands get rid of extra salt, but they can’t let a snake quench its thirst with seawater.')}</p></article>
            <article><div class="ico">🌧️</div><h3>${T('淡水會浮在海水上面', 'Fresh water floats on seawater')}</h3><p>${T('雨水比海水輕。大雨過後，海面會浮著一層薄薄的淡水，叫做「淡水透鏡」。海蛇很可能就是趁下雨的時候和雨剛停時，在海上喝這層水。', 'Rainwater is lighter than seawater. After heavy rain a thin layer of fresh water, called a “freshwater lens”, floats on the sea. Sea snakes probably drink from it during and just after the rain.')}</p></article>
            <article><div class="ico">🪨</div><h3>${T('下雨了，一起出來喝水', 'Rain! Everyone out for a drink')}</h3><p>${T('乾旱的時候，研究人員看到海蛇躲在岸上，不下海抓魚；一下雨就一起爬出來，喝石頭上積的雨水。', 'In dry spells, researchers have seen sea kraits stop hunting and hide on land. When the rain comes they crawl out together to drink rainwater pooled on the rocks.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：黃唇青斑海蛇的雙重生活、鹽腺的迷思、淡水雷達、海上的淡水透鏡，還有蘭嶼海蛇和雨的關係。', 'This experiment game goes with this episode of Science Good Listen: the double life of the yellow-lipped sea krait, the salt-gland myth, the freshwater radar, the freshwater lens at sea and how Orchid Island’s sea kraits depend on rain.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的深海島聽故事', 'Listen on Deep Sea Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); $('#note').textContent = noteText();
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    let drag = false;
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e); ac();
      if (tab === 'radar') {
        if (rd.stage !== 'play') return;
        const h = rd.body[0];
        if (Math.hypot(x - h.x, y - h.y) < 18 + 8 / cam.s) { flick(); return; }   // 只有點在頭上才是吐舌頭；點頭前面一點點的海面也要能游過去
        rd.target = [x, y]; drag = true;
      } else {
        if (ln.stage !== 'play' && ln.stage !== 'full') return;
        if (y < -10) { if (ln.stage === 'play') rain(); return; }   // 點天空也會下雨
        ln.target = [x, y]; drag = true;
      }
      try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
    };
    canvas.onpointermove = (e) => { if (!drag) return; const p = toWorld(e); if (tab === 'radar') rd.target = p; else ln.target = p; };
    canvas.onpointerup = canvas.onpointercancel = () => { drag = false; };
    canvas.onkeydown = (e) => {
      const s = tab === 'radar' ? rd : ln;
      if (e.key.startsWith('Arrow')) { s.keys[e.key] = true; e.preventDefault(); }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (tab === 'radar') flick(); else rain(); }
    };
    canvas.onkeyup = (e) => { (tab === 'radar' ? rd : ln).keys[e.key] = false; };
    canvas.onblur = () => { rd.keys = {}; ln.keys = {}; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'radar') { stepRadar(dt); drawRadar(); } else { stepLens(dt); drawLens(); }
      screen();
    }
  }
  startMap(M.MAPS.find((m) => !cleared.includes(m.id))?.id || 'rain');
  startLens();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__seasnake = {
    rd, ln, M, flick, sip, rain, viewYear, setTab, setMap, startMap, startLens,
    moveTo(x, y) { (tab === 'radar' ? rd : ln).target = [x, y]; },
    teleport(x, y) { const s = tab === 'radar' ? rd : ln; s.body = newBody(x, y, s.ang); s.target = null; },
    get cleared() { return cleared; }, get lensDone() { return lensDone; }, get cam() { return cam; },
  };
})();
