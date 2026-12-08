'use strict';
// 泰坦巨蟒——用一節脊椎骨推算整條蛇、再用溫度計破解古代的熱帶（化石溫度計），然後當一次沼澤裡的大蛇（沼澤生存）。規則和數字來自 titanoboa-model.js。
(() => {
  const C = window.CONFIG, M = window.TitanoboaModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'fossil';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const num = (n, d = 1) => (Math.round(n * 10 ** d) / 10 ** d).toLocaleString(lang ? 'en-US' : 'zh-TW', { maximumFractionDigits: d });
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 狀態 ----------
  const JAW_OPEN = 21;
  const fo = { stage: 'bone', jaw: JAW_OPEN, measured: false, guess: 4, guessed: null, reveal: 0, temp: 16, solved: false, tried: [], note: '', noteT: 0, drag: false, touched: false };
  const SW0 = () => ({ head: { x: 110, y: -70 }, target: { x: 110, y: -70 }, ang: Math.PI, pts: [], stamina: 1, stealth: 0, speed: 0, landT: 0, onLand: false, wasLand: false, tired: 0, fish: 0, croc: 0, creatures: [], spawnFish: 1.2, spawnTurtle: 7, crocWait: 0, lunge: null, coil: null, bulges: [], note: '', noteT: 0, started: false, done: false, missT: 0 });
  let sw = SW0();
  let progress = load('kidsci-titanoboa-progress', {}); if (typeof progress !== 'object' || !progress) progress = {};
  let dex = load('kidsci-titanoboa-dex', []); dex = Array.isArray(dex) ? dex.filter((k) => k in M.CREATURES) : [];
  let fresh = null;
  /** 分頁上的數字：破解過溫度、在沼澤生存成功過，就變成綠色的 ✓（存在 localStorage，重新整理也還在）。 */
  function tabMarks() {
    const done = { fossil: !!progress.thermo, swamp: !!progress.swamp };
    document.querySelectorAll('.tabs [role=tab]').forEach((b, i) => { const n = b.querySelector('.n'); if (!n) return; const ok = done[b.dataset.tab]; n.classList.toggle('done', ok); n.textContent = ok ? '✓' : String(i + 1); });
  }
  const DEX = {
    fish: { ico: '🐟', name: ['肺魚', 'Lungfish'] },
    croc: { ico: '🐊', name: ['塞雷洪鱷', 'Cerrejonisuchus'] },
    turtle: { ico: '🐢', name: ['巨型煤龜', 'Giant coal turtle'] },
  };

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
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小、換位置
  const VIEW = { x0: -340, x1: 340, y0: -300, y1: 300 };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = VIEW.x1 - VIEW.x0, h = VIEW.y1 - VIEW.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (VIEW.x0 + w / 2) * s, oy: ch / 2 - (VIEW.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const vis = () => ({ x0: -cam.ox / cam.s, x1: (cw - cam.ox) / cam.s, y0: -cam.oy / cam.s, y1: (ch - cam.oy) / cam.s });
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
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
    el.textContent = text; el.style.left = `${clamp(sx(x), 70, cw - 70)}px`; el.style.top = `${clamp(sy(y), 64, ch - 30)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };
  function hand(x, y) { if (reduce) return; const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '40px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', x, y + t * 14); ctx.globalAlpha = 1; }

  // ---------- 共用的畫：蛇 ----------
  const PAL = {
    titano: { body: '#5b8a3c', dark: '#2f4d22', belly: '#c9c46a' },
    python: { body: '#b8935a', dark: '#4a3622', belly: '#e9d7a8' },
    anaconda: { body: '#7c8a3a', dark: '#1f2614', belly: '#d8cf7a' },
    ghost: { body: 'rgba(255,255,255,.18)', dark: 'rgba(255,255,255,.35)', belly: 'rgba(255,255,255,.1)' },
  };
  /** 一條沿著點畫出來的蛇：pts[0] 是頭。width(i) 決定每一段多粗；alpha(i) 可以讓尾巴變淡。 */
  function drawBody(pts, width, pal, { alpha = () => 1, eye = true, tongue = 0, sleepy = false } = {}) {
    const n = pts.length; if (n < 2) return;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = n - 1; i > 0; i--) {
      const a = pts[i], b = pts[i - 1], w = width(i);
      ctx.globalAlpha = alpha(i);
      ctx.strokeStyle = pal.body; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.strokeStyle = pal.belly; ctx.lineWidth = w * 0.3; ctx.beginPath(); ctx.moveTo(a.x, a.y + w * 0.28); ctx.lineTo(b.x, b.y + w * 0.28); ctx.stroke();
      if (i % 3 === 0 && w > 4) { ctx.fillStyle = pal.dark; ctx.beginPath(); ctx.ellipse((a.x + b.x) / 2, (a.y + b.y) / 2 - w * 0.12, w * 0.32, w * 0.24, Math.atan2(b.y - a.y, b.x - a.x), 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = alpha(0);
    const h = pts[0], nx = pts[1], ang = Math.atan2(h.y - nx.y, h.x - nx.x), w = width(0) * 1.25;
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(ang);
    if (tongue > 0) { ctx.strokeStyle = '#e0455a'; ctx.lineWidth = Math.max(1.5, w * 0.08); ctx.beginPath(); ctx.moveTo(w * 0.7, 0); ctx.lineTo(w * (0.7 + tongue), 0); ctx.lineTo(w * (0.85 + tongue), -w * 0.12); ctx.moveTo(w * (0.7 + tongue), 0); ctx.lineTo(w * (0.85 + tongue), w * 0.12); ctx.stroke(); }
    ctx.fillStyle = pal.body; ctx.beginPath(); ctx.ellipse(w * 0.15, 0, w * 0.72, w * 0.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = pal.dark; ctx.beginPath(); ctx.ellipse(-w * 0.05, -w * 0.18, w * 0.35, w * 0.14, 0, 0, 7); ctx.fill();
    if (eye) {
      const flip = Math.cos(ang) < 0 ? 1 : -1;
      ctx.fillStyle = '#f4e27a'; ctx.beginPath(); ctx.arc(w * 0.38, -w * 0.2 * flip, w * 0.16, 0, 7); ctx.fill();
      ctx.fillStyle = '#121a10';
      if (sleepy) { ctx.fillRect(w * 0.26, -w * 0.2 * flip - 1, w * 0.24, 2); } else { ctx.beginPath(); ctx.ellipse(w * 0.4, -w * 0.2 * flip, w * 0.05, w * 0.12, 0, 0, 7); ctx.fill(); }
      ctx.beginPath(); ctx.arc(w * 0.78, -w * 0.12 * flip, w * 0.05, 0, 7); ctx.fill();
    }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  /** 一條往右伸直、微微擺動的蛇：頭在 x0（朝左），尾巴在 x1。 */
  function straightSnake(x0, x1, y, thick, pal, { speed = 1, amp = 6, fadeFrom = null, tongue = 0 } = {}) {
    const len = Math.max(2, x1 - x0), n = Math.max(6, Math.round(len / 9)), pts = [];
    for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + u * len; pts.push({ x, y: y + (reduce ? 0 : amp * Math.sin(x * 0.045 - time * 3 * speed) * Math.min(1, u * 4)) }); }
    const width = (i) => { const u = i / n; return Math.max(2, thick * (u < 0.1 ? 0.75 + u * 2.5 : u > 0.7 ? 1 - (u - 0.7) / 0.34 : 1)); };
    const alpha = fadeFrom === null ? () => 1 : (i) => { const x = pts[i].x; return x <= fadeFrom ? 1 : clamp(1 - (x - fadeFrom) / Math.max(10, x1 - fadeFrom), 0.12, 1); };
    drawBody(pts, width, pal, { alpha, tongue });
  }

  // ---------- 化石溫度計：場景 ----------
  const PXCM = 20, JAW0 = -230, BONE_W = M.VERTEBRA_CM * PXCM, BONE_X = JAW0 + BONE_W / 2, BONE_Y = -10, BEAM_Y = -182;
  const jawX = () => JAW0 + fo.jaw * PXCM;
  function mine() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#2b2320'); g.addColorStop(1, '#130f0d');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 一層一層的煤和砂岩
    const bands = [[-300, '#3a2f28'], [-240, '#191514'], [-190, '#4a3a2c'], [-120, '#201a18'], [-60, '#56463a'], [10, '#1c1715'], [70, '#4b3d31']];
    for (const [y, col] of bands) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-2000, y); for (let x = -2000; x <= 2000; x += 40) ctx.lineTo(x, y + 8 * Math.sin(x * 0.006 + y) + 4 * Math.sin(x * 0.021)); ctx.lineTo(2000, 400); ctx.lineTo(-2000, 400); ctx.fill(); }
    // 工作燈的光
    const lg = ctx.createRadialGradient(BONE_X, -40, 20, BONE_X, -40, 420); lg.addColorStop(0, 'rgba(255,224,160,.38)'); lg.addColorStop(1, 'rgba(255,224,160,0)');
    ctx.fillStyle = lg; ctx.fillRect(-2000, -400, 4000, 800);
    // 桌子
    ctx.fillStyle = '#6e4a2c'; ctx.fillRect(-2000, 120, 4000, 300); ctx.fillStyle = '#8a5f39'; ctx.fillRect(-2000, 120, 4000, 14);
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 2; for (let x = -2000; x < 2000; x += 90) { ctx.beginPath(); ctx.moveTo(x, 140); ctx.lineTo(x + 30, 400); ctx.stroke(); }
  }
  /** 從前面看的一節蛇脊椎骨：w 是兩邊突起之間的寬度。 */
  function vertebra(cx, cy, w, { base = '#c79a63', shade = '#8d6539', dark = '#3b2716' } = {}) {
    ctx.save(); ctx.translate(cx, cy);
    const P = (pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * w, y * w) : ctx.moveTo(x * w, y * w))); ctx.closePath(); };
    // 兩邊的突起（最寬的地方）
    ctx.fillStyle = shade; P([[0.1, -0.13], [0.42, -0.08], [0.5, -0.03], [0.47, 0.04], [0.14, 0.08]]); ctx.fill(); P([[-0.1, -0.13], [-0.42, -0.08], [-0.5, -0.03], [-0.47, 0.04], [-0.14, 0.08]]); ctx.fill();
    ctx.fillStyle = base; P([[0.1, -0.12], [0.41, -0.075], [0.48, -0.03], [0.45, 0.02], [0.14, 0.05]]); ctx.fill(); P([[-0.1, -0.12], [-0.41, -0.075], [-0.48, -0.03], [-0.45, 0.02], [-0.14, 0.05]]); ctx.fill();
    // 神經棘
    ctx.fillStyle = shade; P([[-0.06, -0.12], [-0.035, -0.36], [0.035, -0.36], [0.06, -0.12]]); ctx.fill();
    ctx.fillStyle = base; P([[-0.045, -0.13], [-0.025, -0.34], [0.02, -0.34], [0.04, -0.13]]); ctx.fill();
    // 神經弓和椎體
    ctx.fillStyle = base; P([[-0.18, 0.07], [-0.13, -0.14], [0.13, -0.14], [0.18, 0.07]]); ctx.fill();
    ctx.fillStyle = shade; ctx.beginPath(); ctx.ellipse(0, 0.2 * w, 0.2 * w, 0.17 * w, 0, 0, 7); ctx.fill();
    ctx.fillStyle = base; ctx.beginPath(); ctx.ellipse(0, 0.19 * w, 0.17 * w, 0.145 * w, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,210,.25)'; ctx.beginPath(); ctx.ellipse(-0.05 * w, 0.15 * w, 0.07 * w, 0.05 * w, -0.4, 0, 7); ctx.fill();
    ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(0, -0.045 * w, 0.065 * w, 0.055 * w, 0, 0, 7); ctx.fill();   // 脊髓通過的洞
    // 裂痕和斑點，看起來像化石
    ctx.strokeStyle = 'rgba(40,25,12,.55)'; ctx.lineWidth = Math.max(1, w * 0.008);
    for (const [a, b, c, d] of [[-0.3, -0.07, -0.22, 0.01], [0.25, -0.09, 0.31, -0.02], [0.05, 0.1, 0.1, 0.24], [-0.02, -0.25, 0.02, -0.18]]) { ctx.beginPath(); ctx.moveTo(a * w, b * w); ctx.lineTo(c * w, d * w); ctx.stroke(); }
    ctx.fillStyle = 'rgba(60,38,20,.35)'; for (const [a, b] of [[-0.38, -0.04], [0.36, -0.05], [0.08, 0.26], [-0.1, 0.22], [0.0, -0.3]]) { ctx.beginPath(); ctx.arc(a * w, b * w, w * 0.012, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function caliper() {
    const jx = jawX();
    ctx.fillStyle = '#c3ccd6'; ctx.fillRect(JAW0 - 30, BEAM_Y - 12, 560, 24);
    ctx.fillStyle = '#9aa6b3'; ctx.fillRect(JAW0 - 30, BEAM_Y + 6, 560, 6);
    ctx.strokeStyle = '#2b3440'; ctx.lineWidth = 1;
    for (let cm = 0; cm <= 25; cm += 0.5) { const x = JAW0 + cm * PXCM, big = cm % 5 === 0, mid = cm % 1 === 0; ctx.beginPath(); ctx.moveTo(x, BEAM_Y - 12); ctx.lineTo(x, BEAM_Y - 12 + (big ? 13 : mid ? 8 : 4)); ctx.stroke(); }
    // 固定的爪
    ctx.fillStyle = '#d8dee6'; ctx.beginPath(); ctx.moveTo(JAW0 - 30, BEAM_Y - 12); ctx.lineTo(JAW0, BEAM_Y - 12); ctx.lineTo(JAW0, BONE_Y - 0.03 * BONE_W + 6); ctx.lineTo(JAW0 - 12, BONE_Y - 0.03 * BONE_W + 14); ctx.lineTo(JAW0 - 30, BEAM_Y + 40); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6c7886'; ctx.lineWidth = 2; ctx.stroke();
    // 會動的爪
    const hot = fo.drag || (!fo.measured && Math.abs(jx - JAW0 - BONE_W) < 6);
    ctx.fillStyle = hot ? '#ffe2a8' : '#e7ecf2'; ctx.beginPath(); ctx.moveTo(jx, BEAM_Y - 22); ctx.lineTo(jx + 62, BEAM_Y - 22); ctx.lineTo(jx + 62, BEAM_Y + 22); ctx.lineTo(jx + 30, BEAM_Y + 40); ctx.lineTo(jx + 12, BONE_Y - 0.03 * BONE_W + 14); ctx.lineTo(jx, BONE_Y - 0.03 * BONE_W + 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6c7886'; ctx.lineWidth = 2; ctx.stroke();
    if (narrow) {   // 窄螢幕：讀數放在爪的左邊（尺上面），不要躲到右上角的喇叭按鈕下面
      const bw = 46 / cam.s, bh = 20 / cam.s, bx = jx - 4 - bw;
      ctx.fillStyle = '#1d2a36'; ctx.beginPath(); ctx.roundRect(bx, BEAM_Y - 6 - bh / 2, bw, bh, 5 / cam.s); ctx.fill();
      label(`${num(fo.jaw)} cm`, bx + bw / 2, BEAM_Y - 6, { size: 12, color: '#8ff7b0', outline: '#1d2a36' });
    } else {
      ctx.fillStyle = '#1d2a36'; ctx.beginPath(); ctx.roundRect(jx + 8, BEAM_Y - 17, 50, 22, 5); ctx.fill();
      label(`${num(fo.jaw)} cm`, jx + 33, BEAM_Y - 6, { size: 12.5, color: '#8ff7b0', outline: '#1d2a36' });
    }
    for (let k = 0; k < 3; k++) { ctx.strokeStyle = '#8a96a3'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(jx + 20 + k * 9, BEAM_Y + 10); ctx.lineTo(jx + 20 + k * 9, BEAM_Y + 18); ctx.stroke(); }
  }
  function drawBone() {
    mine();
    vertebra(BONE_X, BONE_Y, BONE_W);
    // 水蟒的脊椎放旁邊比
    const aw = M.ANACONDA_CM * PXCM;
    vertebra(222, 205, aw, { base: '#efe3cc', shade: '#c7b493', dark: '#5b4a35' });
    const ana = T(`現代水蟒的脊椎 大約 ${num(M.ANACONDA_CM)} 公分`, `Modern anaconda backbone ≈ ${num(M.ANACONDA_CM)} cm`);
    if (narrow) {   // 窄螢幕：靠右、小一點，不要壓到左下的說明字；放不下就分兩行
      const rx = (cw - 8 - cam.ox) / cam.s;
      ctx.font = `700 10.5px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
      const cut = ana.search(/ (大約|≈)/);
      if (ctx.measureText(ana).width > cw - 165 && cut > 0) { label(ana.slice(0, cut), rx, 268 - 13 / cam.s, { size: 10.5, color: '#fff3d6', align: 'right' }); label(ana.slice(cut + 1), rx, 268, { size: 10.5, color: '#fff3d6', align: 'right' }); }
      else label(ana, rx, 268, { size: 10.5, color: '#fff3d6', align: 'right' });
    } else label(ana, 222, 268, { size: 12.5, color: '#fff3d6' });
    label(T('泰坦巨蟒的脊椎骨化石（從前面看）', 'Titanoboa backbone fossil (front view)'), BONE_X, 110, { size: 13, color: '#fff3d6' });
    caliper();
    if (fo.measured) {
      ctx.strokeStyle = '#8ff7b0'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.moveTo(JAW0, BONE_Y + 40); ctx.lineTo(JAW0 + BONE_W, BONE_Y + 40); ctx.stroke(); ctx.setLineDash([]);
      label(T(`${num(M.VERTEBRA_CM)} 公分！是水蟒的兩倍多`, `${num(M.VERTEBRA_CM)} cm! More than twice the anaconda's`), BONE_X, BONE_Y + 62, { size: 15, color: '#8ff7b0' });
    } else if (!fo.touched) hand(jawX() + 34, BEAM_Y + 58);
    if (cw >= 560) label(T('🦴 第 1 步：用卡尺量脊椎骨有多寬', '🦴 Step 1: measure the backbone with callipers'), 0, -270, { size: 14.5 });
  }

  // 第 2 步：路邊比長短
  const RX0 = -300, PXM = 40, rx = (m) => RX0 + m * PXM;
  function road() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#8fd0ef'); g.addColorStop(1, '#e9f6fb');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    ctx.fillStyle = '#7fbf6a'; ctx.beginPath(); ctx.moveTo(-2000, 40); for (let x = -2000; x <= 2000; x += 40) ctx.lineTo(x, 50 + 30 * Math.sin(x * 0.004) + 14 * Math.sin(x * 0.013)); ctx.lineTo(2000, 400); ctx.lineTo(-2000, 400); ctx.fill();
    ctx.fillStyle = '#5b9f50'; ctx.beginPath(); ctx.moveTo(-2000, 130); for (let x = -2000; x <= 2000; x += 40) ctx.lineTo(x, 110 + 18 * Math.sin(x * 0.007 + 2)); ctx.lineTo(2000, 400); ctx.lineTo(-2000, 400); ctx.fill();
    ctx.fillStyle = '#4a4f58'; ctx.fillRect(-2000, 164, 4000, 300);
    ctx.fillStyle = '#f2d14b'; for (let x = -2000; x < 2000; x += 70) ctx.fillRect(x, 250, 36, 6);
  }
  function bus(x0, x1, yb) {
    const h = 3 * PXM * 0.95, y0 = yb - h;
    ctx.fillStyle = '#2f9e6a'; ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, h - 14, 16); ctx.fill();
    ctx.fillStyle = '#f2ede2'; ctx.fillRect(x0, y0 + h * 0.62, x1 - x0, 10);
    ctx.fillStyle = '#bfe6f5'; for (let x = x0 + 50; x < x1 - 40; x += 46) ctx.fillRect(x, y0 + 14, 36, 34);
    ctx.fillRect(x0 + 6, y0 + 14, 34, 50);
    ctx.fillStyle = '#1b2530'; for (const x of [x0 + 70, x1 - 80]) { ctx.beginPath(); ctx.arc(x, yb - 12, 17, 0, 7); ctx.fill(); ctx.fillStyle = '#9aa6b3'; ctx.beginPath(); ctx.arc(x, yb - 12, 7, 0, 7); ctx.fill(); ctx.fillStyle = '#1b2530'; }
    ctx.fillStyle = '#ffd95a'; ctx.beginPath(); ctx.arc(x0 + 6, yb - 34, 5, 0, 7); ctx.fill();
  }
  function kid(x, yb, s = 1) {
    const h = M.KID_M * PXM * s;
    ctx.fillStyle = '#ff7f6b'; ctx.beginPath(); ctx.roundRect(x - 7, yb - h * 0.62, 14, h * 0.36, 5); ctx.fill();
    ctx.strokeStyle = '#33415c'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 3, yb - h * 0.28); ctx.lineTo(x - 4, yb); ctx.moveTo(x + 3, yb - h * 0.28); ctx.lineTo(x + 4, yb); ctx.stroke();
    ctx.fillStyle = '#f3c9a0'; ctx.beginPath(); ctx.arc(x, yb - h * 0.78, h * 0.15, 0, 7); ctx.fill();
    ctx.fillStyle = '#4b2e1e'; ctx.beginPath(); ctx.arc(x, yb - h * 0.82, h * 0.15, Math.PI, 0); ctx.fill();
  }
  function ruler(x0, mmax, y, pxm, every = 1, labelEvery = 3) {
    ctx.fillStyle = '#f6efe2'; ctx.fillRect(x0 - 6, y - 4, mmax * pxm + 12, 22);
    ctx.strokeStyle = '#3a3226'; ctx.lineWidth = 1.5;
    for (let m = 0; m <= mmax; m += every) { const x = x0 + m * pxm; ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x, y + (m % labelEvery === 0 ? 10 : 5)); ctx.stroke(); }
    for (let m = 0; m <= mmax; m += labelEvery) label(T(`${m}`, `${m}`), x0 + m * pxm, y + 13, { size: 11, color: '#3a3226', outline: '#f6efe2' });
    label(T('公尺', 'm'), x0 + mmax * pxm + 22, y + 13, { size: 11, color: '#fff', align: 'left' });
  }
  function drawStretch() {
    road();
    const Y = { titano: -172, python: -108, anaconda: -62 };
    // 對照組
    straightSnake(rx(0), rx(M.PYTHON_M), Y.python, 15, PAL.python, { speed: 0.6, amp: 4 });
    label(T(`網紋蟒 大約 ${M.PYTHON_M} 公尺（現在最長的蛇）`, `Reticulated python ≈ ${M.PYTHON_M} m (longest snake today)`), rx(M.PYTHON_M) + 10, Y.python, { align: 'left', size: 12.5 });
    straightSnake(rx(0), rx(M.ANACONDA_M), Y.anaconda, 19, PAL.anaconda, { speed: 0.5, amp: 4 });
    label(T('綠水蟒 很少超過 6 公尺（最重的蛇）', 'Green anaconda: rarely over 6 m (heaviest snake)'), rx(M.ANACONDA_M) + 10, Y.anaconda, { align: 'left', size: 12.5 });
    bus(rx(0), rx(M.BUS_M), 158);
    label(T(`公車 大約 ${M.BUS_M} 公尺`, `Bus ≈ ${M.BUS_M} m`), rx(M.BUS_M / 2), 70, { size: 14, color: '#fff3d6' });
    kid(rx(M.BUS_M) + 40, 160); label(T('你', 'You'), rx(M.BUS_M) + 40, 104, { size: 12 });
    ruler(RX0, 15, 178, PXM);
    // 泰坦巨蟒那一排
    const real = M.lengthFromVertebra(M.VERTEBRA_CM);
    if (fo.guessed === null) {
      straightSnake(rx(0), rx(fo.guess), Y.titano, 30, PAL.ghost, { speed: 0.4, amp: 5 });
      ctx.strokeStyle = '#ffd95a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(rx(fo.guess), Y.titano - 34); ctx.lineTo(rx(fo.guess), 178); ctx.stroke();
      ctx.fillStyle = '#ffd95a'; ctx.beginPath(); ctx.moveTo(rx(fo.guess), Y.titano - 34); ctx.lineTo(rx(fo.guess) + 24, Y.titano - 26); ctx.lineTo(rx(fo.guess), Y.titano - 18); ctx.fill();
      label(T(`你猜：${num(fo.guess)} 公尺`, `Your guess: ${num(fo.guess)} m`), rx(fo.guess), Y.titano - 50, { size: 15, color: '#ffd95a' });
      if (!fo.touched) hand(rx(fo.guess) + 10, Y.titano + 40);
    } else {
      const now = real * fo.reveal;
      ctx.strokeStyle = 'rgba(255,217,90,.75)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(rx(fo.guessed), Y.titano + 20); ctx.lineTo(rx(fo.guessed), 178); ctx.stroke(); ctx.setLineDash([]);
      label(T(`你猜 ${num(fo.guessed)} 公尺`, `You guessed ${num(fo.guessed)} m`), rx(fo.guessed), 196 + 14, { size: 12.5, color: '#ffd95a' });
      straightSnake(rx(0), rx(Math.max(0.3, now)), Y.titano, 30, PAL.titano, { speed: 1, amp: 6, tongue: fo.reveal >= 1 ? Math.max(0, Math.sin(time * 6)) * 0.5 : 0 });
      if (fo.reveal >= 1) {
        ctx.strokeStyle = '#8ff7b0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(rx(real), Y.titano - 30); ctx.lineTo(rx(real), 178); ctx.stroke();
        label(T(`泰坦巨蟒 大約 ${M.TITANO_M} 公尺、${num(M.TITANO_KG, 0)} 公斤`, `Titanoboa ≈ ${M.TITANO_M} m, ${num(M.TITANO_KG, 0)} kg`), rx(real / 2), Y.titano - 46, { size: 15, color: '#8ff7b0' });
      } else label(`${num(now)} m`, rx(now) + 30, Y.titano, { size: 14, color: '#8ff7b0' });
    }
    if (cw >= 560) label(T('📏 第 2 步：脊椎 12.7 公分 × 100 ＝ 整條蛇多長？', '📏 Step 2: backbone 12.7 cm × 100 = how long is the snake?'), 0, -276, { size: 14.5 });
  }

  // 第 3 步：溫度計
  const TUBE_X = 288, TUBE_TOP = -206, PXC = 14, TRX0 = -312, TPXM = 26, TMAXM = 20;
  const tempY = (t) => TUBE_TOP + (M.T_MAX - t) * PXC;
  const trx = (m) => TRX0 + Math.min(TMAXM, m) * TPXM;
  function jungle(warm) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    const top = `rgb(${mix(150, 247, warm) | 0},${mix(184, 206, warm) | 0},${mix(214, 140, warm) | 0})`, bot = `rgb(${mix(206, 255, warm) | 0},${mix(222, 236, warm) | 0},${mix(232, 196, warm) | 0})`;
    g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 太陽
    ctx.fillStyle = `rgba(255,${mix(240, 200, warm) | 0},${mix(200, 90, warm) | 0},${mix(0.35, 0.9, warm)})`; ctx.beginPath(); ctx.arc(-230, -220, mix(22, 40, warm), 0, 7); ctx.fill();
    // 遠方的樹：越熱越茂密
    const leaf = `rgb(${mix(120, 40, warm) | 0},${mix(130, 128, warm) | 0},${mix(110, 60, warm) | 0})`, n = Math.round(mix(5, 16, warm));
    for (let i = 0; i < n; i++) {
      const x = -1100 + (i * 2200) / n + 40 * Math.sin(i * 7), y = 70 + 16 * Math.sin(i * 3.3), h = mix(60, 150, warm) * (0.8 + 0.3 * Math.sin(i * 5));
      ctx.strokeStyle = '#5a4128'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 10, y - h * 0.6, x + 4, y - h); ctx.stroke();
      ctx.fillStyle = leaf;
      if (warm > 0.35) for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.55 + (reduce ? 0 : 0.05 * Math.sin(time + i + k)); ctx.beginPath(); ctx.ellipse(x + 4 + Math.cos(a) * 30, y - h + Math.sin(a) * 18, 34 * warm + 8, 8, a, 0, 7); ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(x + 4, y - h - 30); ctx.lineTo(x - 22, y - h + 34); ctx.lineTo(x + 30, y - h + 34); ctx.fill(); }
    }
    // 地面和沼澤
    ctx.fillStyle = `rgb(${mix(140, 70, warm) | 0},${mix(140, 120, warm) | 0},${mix(120, 52, warm) | 0})`; ctx.beginPath(); ctx.moveTo(-2000, 80); for (let x = -2000; x <= 2000; x += 40) ctx.lineTo(x, 72 + 8 * Math.sin(x * 0.01)); ctx.lineTo(2000, 400); ctx.lineTo(-2000, 400); ctx.fill();
    ctx.fillStyle = `rgba(${mix(120, 50, warm) | 0},${mix(150, 110, warm) | 0},${mix(170, 90, warm) | 0},.85)`; ctx.fillRect(-2000, 120, 4000, 300);
    if (warm < 0.3) { ctx.fillStyle = `rgba(255,255,255,${(0.3 - warm) * 2})`; for (let i = 0; i < 40; i++) { const x = ((i * 97) % 1400) - 700, y = ((i * 53 + time * 30) % 420) - 300; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 7); ctx.fill(); } }
    if (warm > 0.6 && !reduce) { ctx.fillStyle = `rgba(255,255,255,${(warm - 0.6) * 0.45})`; for (let i = 0; i < 6; i++) { const x = ((i * 230 + time * 12) % 1400) - 700; ctx.beginPath(); ctx.ellipse(x, 100 - 20 * Math.sin(time * 0.5 + i), 120, 16, 0, 0, 7); ctx.fill(); } }
  }
  function thermometer() {
    const t = fo.temp, top = TUBE_TOP - 8, bot = tempY(M.T_MIN) + 14;
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.roundRect(TUBE_X - 15, top, 30, bot - top, 15); ctx.fill();
    ctx.beginPath(); ctx.arc(TUBE_X, bot + 18, 26, 0, 7); ctx.fill();
    // 古新世的答案區（破解後才亮）
    if (fo.solved) { ctx.fillStyle = 'rgba(255,200,70,.55)'; ctx.fillRect(TUBE_X - 30, tempY(M.T_HIGH), 60, (M.T_HIGH - M.T_LOW) * PXC); }
    ctx.fillStyle = 'rgba(126,200,234,.35)'; ctx.fillRect(TUBE_X - 30, tempY(27), 60, 2 * PXC);
    const col = t < 20 ? '#4fa3e0' : t < 28 ? '#f0a03a' : '#e2452a';
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(TUBE_X - 7, tempY(t), 14, bot - tempY(t) + 10, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(TUBE_X, bot + 18, 19, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2b3440'; ctx.lineWidth = 1.5;
    for (let d = M.T_MIN; d <= M.T_MAX; d += 2) { const y = tempY(d); ctx.beginPath(); ctx.moveTo(TUBE_X + 15, y); ctx.lineTo(TUBE_X + (d % 4 === 0 ? 27 : 21), y); ctx.stroke(); if (d % 4 === 0 && Math.abs(d - t) > 1.6) label(`${d}°`, TUBE_X + 40, y, { size: 11.5 }); }
    // 拉的把手
    ctx.fillStyle = '#fff'; ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(TUBE_X - 30, tempY(t) - 15, 60, 30, 15); ctx.fill(); ctx.stroke();
    label(`${num(t)}°`, TUBE_X, tempY(t), { size: 14, color: '#1d2433', outline: '#fff', weight: 800 });
    label(T('今天的熱帶雨林', "Today's rainforest"), TUBE_X - 34, tempY(26), { size: 11.5, align: 'right', color: '#cdeeff' });
    if (fo.solved) label(T('古新世 30–34°C', 'Palaeocene 30–34°C'), TUBE_X - 46, tempY(32), { size: 13, align: 'right', color: '#ffd95a' });
    if (!fo.touched) hand(TUBE_X, tempY(t) - 6);
  }
  function drawTemp() {
    const t = fo.temp, warm = clamp((t - M.T_MIN) / (M.T_MAX - M.T_MIN), 0, 1), L0 = M.maxLength(t), act = M.activity(t);
    jungle(warm);
    // 13 公尺的線
    const goal = trx(M.TITANO_M);
    ctx.strokeStyle = '#ffd95a'; ctx.lineWidth = 3; ctx.setLineDash([9, 7]); ctx.beginPath(); ctx.moveTo(goal, -8); ctx.lineTo(goal, 236); ctx.stroke(); ctx.setLineDash([]);
    label(T('泰坦巨蟒 13 公尺', 'Titanoboa 13 m'), goal, -22, { size: 14, color: '#ffd95a' });
    // 這個溫度能撐起的最大的蛇：實線到「保守」，淡淡的尾巴到「樂觀」
    const lo = Math.min(L0.lo, TMAXM), hi = Math.min(L0.hi, TMAXM), thick = clamp(6 + hi * 1.6, 6, 32);
    straightSnake(TRX0, trx(hi), 170, thick, PAL.titano, { speed: act, amp: clamp(3 + hi * 0.5, 3, 9), fadeFrom: trx(lo), tongue: act > 0.8 ? Math.max(0, Math.sin(time * 5 * act)) * 0.45 : 0 });
    if (t < 18) label('💤', TRX0 + 12, 146, { size: 20 });
    const reach = L0.hi >= M.TITANO_M - 1e-9;
    label(T(`這麼熱，冷血的蛇最長大約 ${num(L0.lo)}–${num(L0.hi)} 公尺`, `At this warmth a cold-blooded snake grows up to ≈ ${num(L0.lo)}–${num(L0.hi)} m`), TRX0, 118, { size: 14, color: reach ? '#8ff7b0' : '#fff', align: 'left' });
    ruler(TRX0, TMAXM, 222, TPXM, 1, 4);
    if (cw >= 560) label(T('🌡️ 第 3 步：多熱才養得出 13 公尺的冷血大蛇？', '🌡️ Step 3: how warm for a 13 m cold-blooded snake?'), -10, -282, { size: 14.5 });
    thermometer();
  }
  function drawFossil() { if (fo.stage === 'bone') drawBone(); else if (fo.stage === 'stretch') drawStretch(); else drawTemp(); }
  function stepFossil(dt) {
    fo.noteT = Math.max(0, fo.noteT - dt);
    if (fo.stage === 'stretch' && fo.guessed !== null && fo.reveal < 1) {
      const before = Math.floor(fo.reveal * 13); fo.reveal = Math.min(1, fo.reveal + dt / (reduce ? 0.3 : 1.8));
      if (Math.floor(fo.reveal * 13) > before) pop(400 + before * 40, 0.06);
      if (fo.reveal >= 1) revealDone();
    }
    updateDyn();
  }

  // ---------- 化石溫度計：動作 ----------
  function say(st, note) { st.note = note; st.noteT = 3.4; }
  function setJaw(cm) { fo.jaw = clamp(Math.round(cm * 10) / 10, M.VERTEBRA_CM, JAW_OPEN + 2); }
  function clampJaw() {
    if (fo.measured || fo.stage !== 'bone') return;
    if (fo.jaw - M.VERTEBRA_CM <= 0.25) {
      fo.jaw = M.VERTEBRA_CM; fo.measured = true; ding(); floatText(T(`${num(M.VERTEBRA_CM)} 公分！`, `${num(M.VERTEBRA_CM)} cm!`), BONE_X, -60); renderPanel();
    } else { say(fo, 'gap'); tone('sine', 360, 280, 0.18, 0.1); updateDyn(true); }
  }
  function squeezeJaw() { if (fo.stage !== 'bone' || fo.measured) return; ac(); fo.touched = true; fo.jaw = M.VERTEBRA_CM; clampJaw(); }
  function setGuess(m) { if (fo.guessed !== null) return; fo.guess = clamp(Math.round(m * 2) / 2, 1, 15); }
  function confirmGuess() {
    if (fo.stage !== 'stretch' || fo.guessed !== null) return;
    ac(); fo.guessed = fo.guess; fo.reveal = 0; tone('sine', 300, 700, 0.4, 0.12); renderPanel();
  }
  function revealDone() {
    const v = M.guessVerdict(fo.guessed);
    if (v === 'bull') { ding(); floatText(T('神準！', 'Bullseye!'), 0, -200); } else if (v === 'close') { ding(); floatText(T('很接近！', 'So close!'), 0, -200); } else boom(0.25);
    renderPanel();
  }
  function guessAgain() { fo.guessed = null; fo.reveal = 0; renderPanel(); }
  function setTemp(t) { if (fo.stage !== 'temp') return; const v = clamp(Math.round(t * 2) / 2, M.T_MIN, M.T_MAX); if (v !== fo.temp) { fo.temp = v; if (!reduce) tone('sine', 200 + v * 18, 200 + v * 18, 0.05, 0.03); } }
  function checkTemp() {
    if (fo.stage !== 'temp') return;
    const v = M.verdict(fo.temp);
    if (!fo.tried.includes(v)) fo.tried.push(v);
    if (v === 'ok') {
      if (!fo.solved) { fo.solved = true; progress.thermo = true; save('kidsci-titanoboa-progress', progress); tabMarks(); ding(); setTimeout(ding, 260); floatText(T('破解！', 'Cracked it!'), 0, -120); boom(0.3); }
      say(fo, 'ok');
    } else { say(fo, v); tone('sine', v === 'cold' ? 260 : 520, v === 'cold' ? 200 : 420, 0.25, 0.12); }
    renderPanel();
  }
  function nudgeTemp(d) { ac(); fo.touched = true; setTemp(fo.temp + d); checkTemp(); }
  function goStage(s) { fo.stage = s; fo.touched = false; fo.noteT = 0; renderPanel(); }
  function resetFossil() { Object.assign(fo, { stage: 'bone', jaw: JAW_OPEN, measured: false, guess: 4, guessed: null, reveal: 0, temp: 16, solved: false, tried: [], note: '', noteT: 0, drag: false, touched: false }); renderPanel(); }

  // ---------- 沼澤生存：場景 ----------
  const WATER_Y = -100, LAND_X = -140, N_PTS = 44, SEG = 12;
  function groundY(x) {
    if (x < -175) return -142 + 3 * Math.sin(x * 0.05);
    if (x < -95) return mix(-142, -50, (x + 175) / 80);
    if (x < -5) return mix(-50, 262, (x + 95) / 90);
    return 262 + 6 * Math.sin(x * 0.02);
  }
  const isLand = (x, y) => x < LAND_X && y < WATER_Y + 2;
  function initSnake() { sw.pts = Array.from({ length: N_PTS }, (_, i) => ({ x: sw.head.x + i * SEG, y: sw.head.y + 10 * Math.sin(i * 0.4) })); }
  function swamp() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#d9e7a6'); g.addColorStop(0.45, '#f3e2a2'); g.addColorStop(1, '#2d4a33');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 遠方的雨林
    for (const [y, col, k] of [[-150, '#9bb87a', 0.008], [-128, '#6f9a58', 0.013]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-2000, WATER_Y); for (let x = -2000; x <= 2000; x += 30) ctx.lineTo(x, y + 26 * Math.sin(x * k) + 14 * Math.sin(x * k * 3.1)); ctx.lineTo(2000, WATER_Y); ctx.fill(); }
    for (const x of [-60, 70, 190, 330, 470, -560, 620]) { const h = 120 + 30 * Math.sin(x); ctx.strokeStyle = '#4c3a24'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, WATER_Y); ctx.quadraticCurveTo(x + 14, WATER_Y - h * 0.5, x + 6, WATER_Y - h); ctx.stroke(); ctx.fillStyle = '#3f7a3b'; for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.6 + (reduce ? 0 : 0.06 * Math.sin(time * 0.8 + k + x)); ctx.beginPath(); ctx.ellipse(x + 6 + Math.cos(a) * 32, WATER_Y - h + Math.sin(a) * 18, 38, 9, a, 0, 7); ctx.fill(); } }
    // 熱氣
    if (!reduce) { ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 5; i++) { const x = ((i * 300 + time * 10) % 1600) - 800; ctx.beginPath(); ctx.ellipse(x, -170 - 10 * Math.sin(time * 0.4 + i), 150, 18, 0, 0, 7); ctx.fill(); } }
    // 水
    const wg = ctx.createLinearGradient(0, WATER_Y, 0, 300); wg.addColorStop(0, '#5b8a5a'); wg.addColorStop(1, '#1d3527');
    ctx.fillStyle = wg; ctx.fillRect(-2000, WATER_Y, 4000, 500);
    // 光線
    if (!reduce) { ctx.fillStyle = 'rgba(255,255,210,.06)'; for (let i = 0; i < 5; i++) { const x = -300 + i * 170 + 30 * Math.sin(time * 0.3 + i); ctx.beginPath(); ctx.moveTo(x, WATER_Y); ctx.lineTo(x + 50, WATER_Y); ctx.lineTo(x + 130, 300); ctx.lineTo(x + 40, 300); ctx.fill(); } }
    // 岸和泥底
    ctx.fillStyle = '#6b5436'; ctx.beginPath(); ctx.moveTo(-2000, 400); ctx.lineTo(-2000, groundY(-2000)); for (let x = -2000; x <= 2000; x += 10) ctx.lineTo(x, groundY(x)); ctx.lineTo(2000, 400); ctx.fill();
    ctx.fillStyle = '#7f9a45'; ctx.beginPath(); ctx.moveTo(-2000, -142); for (let x = -2000; x <= -150; x += 10) ctx.lineTo(x, groundY(x) - 2); ctx.lineTo(-150, groundY(-150) + 6); ctx.lineTo(-2000, -130); ctx.fill();
    for (const x of [-320, -270, -220, -420]) { ctx.fillStyle = '#3d7a37'; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.45; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 18, groundY(x) - 6 + Math.sin(a) * 18, 20, 5, a, 0, 7); ctx.fill(); } }
    for (const x of [40, 150, 260, 380, -500]) { ctx.strokeStyle = '#3f6b37'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, groundY(x)); ctx.quadraticCurveTo(x + 12 * Math.sin(time + x), groundY(x) - 40, x + 6 * Math.sin(time * 1.2 + x), groundY(x) - 80); ctx.stroke(); }
  }
  function waterTop() {
    // 水面蓋在牠身上：藏得越好，看起來越模糊
    ctx.fillStyle = `rgba(40,80,55,${0.22 + 0.3 * sw.stealth})`; ctx.fillRect(LAND_X, WATER_Y, 2400, 500);
    ctx.strokeStyle = 'rgba(235,255,220,.75)'; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let x = -120; x <= 2000; x += 12) ctx.lineTo(x, WATER_Y + 2 * Math.sin(x * 0.05 + time * 2));
    ctx.stroke();
    for (const [x, r] of [[60, 16], [230, 20], [300, 13], [-40, 12]]) { ctx.fillStyle = '#4f8f3c'; ctx.beginPath(); ctx.ellipse(x, WATER_Y + 1, r, r * 0.32, 0, 0.3, Math.PI * 2 - 0.1); ctx.fill(); }
  }
  function lungfish(x, y, dir, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
    ctx.fillStyle = '#7a6a45'; ctx.beginPath(); ctx.moveTo(32, 0); ctx.quadraticCurveTo(26, -11, 0, -10); ctx.quadraticCurveTo(-30, -8, -46, 0); ctx.quadraticCurveTo(-30, 8, 0, 10); ctx.quadraticCurveTo(26, 11, 32, 0); ctx.fill();
    ctx.fillStyle = '#5a4c30'; for (const [a, b] of [[-10, -3], [6, 2], [-24, 2]]) { ctx.beginPath(); ctx.arc(a, b, 2.4, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#a08a5a'; ctx.lineWidth = 3; ctx.lineCap = 'round'; const f = reduce ? 0 : Math.sin(time * 8) * 4;
    ctx.beginPath(); ctx.moveTo(12, 8); ctx.lineTo(6, 20 + f); ctx.moveTo(-14, 8); ctx.lineTo(-20, 19 - f); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(22, -3, 3.4, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(23, -3, 1.7, 0, 7); ctx.fill();
    ctx.restore();
  }
  function croc(x, y, dir, { sleep = false, s = 1 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
    ctx.fillStyle = '#5d6b3a'; ctx.beginPath(); ctx.moveTo(70, -2); ctx.lineTo(30, -8); ctx.quadraticCurveTo(0, -16, -30, -9); ctx.quadraticCurveTo(-60, -5, -80, 0); ctx.quadraticCurveTo(-60, 6, -30, 9); ctx.quadraticCurveTo(0, 14, 30, 6); ctx.lineTo(70, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4a5630'; for (let k = -24; k < 26; k += 10) { ctx.beginPath(); ctx.moveTo(k, -12); ctx.lineTo(k + 4, -18); ctx.lineTo(k + 8, -12); ctx.fill(); }
    ctx.strokeStyle = '#4a5630'; ctx.lineWidth = 4; ctx.lineCap = 'round'; const f = sleep || reduce ? 0 : Math.sin(time * 6) * 4;
    ctx.beginPath(); ctx.moveTo(14, 8); ctx.lineTo(8 + f, 18); ctx.moveTo(-18, 8); ctx.lineTo(-24 - f, 18); ctx.stroke();
    ctx.fillStyle = '#f3e27a'; ctx.beginPath(); ctx.arc(28, -10, 4, 0, 7); ctx.fill(); ctx.fillStyle = '#111';
    if (sleep) ctx.fillRect(25, -10.5, 7, 1.6); else { ctx.beginPath(); ctx.ellipse(28.5, -10, 1.2, 3, 0, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function turtle(x, y, dir) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
    ctx.fillStyle = '#6f7a52'; ctx.beginPath(); ctx.ellipse(72, 4, 16, 11, 0.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(78, 1, 2.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#5b6643'; for (const lx of [-40, 40]) { ctx.beginPath(); ctx.ellipse(lx, 22, 12, 7, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#4a4532'; ctx.beginPath(); ctx.ellipse(0, 0, 64, 30, 0, Math.PI, 0); ctx.lineTo(64, 12); ctx.lineTo(-64, 12); ctx.fill();
    ctx.strokeStyle = '#6e6748'; ctx.lineWidth = 2.5; for (const k of [-36, -12, 12, 36]) { ctx.beginPath(); ctx.moveTo(k, 10); ctx.lineTo(k * 0.8, -24); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0, 0, 56, 22, 0, Math.PI, 0); ctx.stroke();
    ctx.restore();
  }

  // ---------- 沼澤生存：規則 ----------
  function spawn(kind) {
    const v = vis(), far = Math.max(1, Math.max(v.x1, -v.x0) / 360), fromRight = true, dir = fromRight ? -1 : 1, x = fromRight ? v.x1 + 60 : v.x0 - 60;
    if (kind === 'fish') sw.creatures.push({ kind, x, y: rnd(WATER_Y + 50, 150), vx: dir * rnd(40, 56) * far, vy: 0, dir, state: 'swim', t: 0, wob: rnd(6) });
    if (kind === 'croc') sw.creatures.push({ kind, x: v.x1 + 90, y: WATER_Y + 7, vx: -34 * far, vy: 0, dir: -1, state: 'swim', t: 0, wob: 0 });
    if (kind === 'turtle') sw.creatures.push({ kind, x: v.x1 + 90, y: 262 - 18, vx: -16 * far, vy: 0, dir: -1, state: 'swim', t: 0, wob: 0 });
  }
  const nearest = (pred) => { let best = null, bd = Infinity; for (const c of sw.creatures) { if (c.state !== 'swim' || !pred(c)) continue; const d = Math.hypot(c.x - sw.head.x, c.y - sw.head.y); if (d < bd) { bd = d; best = c; } } return best ? { c: best, d: bd } : null; };
  function setTarget(x, y) {
    if (sw.done || sw.coil || sw.tired > 0) return;
    sw.started = true;
    if (x < LAND_X && y < WATER_Y + 30) { sw.target = { x: Math.max(x, -560), y: groundY(x) - 12 }; return; }
    sw.target = { x: clamp(x, LAND_X - 30, 1200), y: clamp(y, WATER_Y + 6, groundY(x) - 16) };
  }
  function strikeAt(c0) {
    if (sw.done || sw.coil || sw.lunge) return;
    ac(); sw.started = true;
    const pick = c0 ? { c: c0, d: Math.hypot(c0.x - sw.head.x, c0.y - sw.head.y) } : nearest(() => true);
    if (!pick) { say(sw, 'empty'); burst('lowpass', 900, 200, 0.3, 0.2); sw.lunge = { t: 0, x: sw.head.x + Math.cos(sw.ang) * 50, y: sw.head.y + Math.sin(sw.ang) * 50 }; return; }
    const { c, d } = pick, res = M.strike(c.kind, { dist: d, stealth: sw.stealth, onLand: sw.onLand });
    sw.lunge = { t: 0, x: mix(sw.head.x, c.x, Math.min(1, 80 / Math.max(1, d))), y: mix(sw.head.y, c.y, Math.min(1, 80 / Math.max(1, d))) };
    burst('bandpass', 1400, 300, 0.25, 0.25);
    if (res === 'catch' && c.kind === 'fish') {
      c.state = 'eaten'; c.t = 0; sw.fish++; sw.bulges.push({ i: 1, s: 0.35 }); addDex('fish'); ding(); floatText(T('抓到肺魚！', 'Lungfish!'), c.x, c.y - 30); say(sw, 'fish');
    } else if (res === 'catch' && c.kind === 'croc') {
      c.state = 'held'; c.t = 0; sw.coil = { c, grip: M.GRIP_PER_SQUEEZE, t: 0, done: 0 }; pop(300, 0.18); tone('sine', 160, 90, 0.4, 0.3); say(sw, 'coil');
    } else if (res === 'bonk') {
      addDex('turtle'); sw.stamina = Math.max(0, sw.stamina - 0.15); shake = 0.25; tone('square', 140, 70, 0.25, 0.2); floatText(T('咚！', 'Bonk!'), c.x, c.y - 40); say(sw, 'bonk');
    } else if (res === 'seen') { flee(c); say(sw, 'seen'); tone('sine', 700, 1100, 0.15, 0.08); }
    else if (res === 'far') say(sw, 'far');
    else say(sw, 'landstrike');
    renderPanel();
  }
  function flee(c) { if (c.state !== 'swim') return; c.state = 'flee'; const away = Math.sign(c.x - sw.head.x) || 1; c.vx = away * 190; c.dir = away; c.vy = c.kind === 'fish' ? rnd(30, 70) : 0; }
  function squeeze() {
    const k = sw.coil; if (!k || k.done) return;
    ac(); k.grip = Math.min(1, k.grip + M.GRIP_PER_SQUEEZE); pop(380 + k.grip * 300, 0.12); try { if (!reduce) navigator.vibrate?.(30); } catch { /* 沒有震動也沒關係 */ }
    if (k.grip >= 1 - 1e-9) { k.done = 1; k.c.state = 'sleep'; k.c.t = 0; ding(); floatText(T('鱷魚昏睡了', 'Fast asleep'), k.c.x, k.c.y - 40); say(sw, 'sleep'); renderPanel(); return; }
    updateDyn(true);
  }
  function addDex(k) { if (!dex.includes(k)) { dex.push(k); fresh = k; save('kidsci-titanoboa-dex', dex); } }
  function finishSwamp() {
    if (sw.done) return;
    sw.done = true; progress.swamp = true; save('kidsci-titanoboa-progress', progress); tabMarks(); boom(0.35); setTimeout(ding, 300); floatText(T('沼澤生存成功！', 'Swamp survivor!'), 0, -150); renderPanel();
  }
  function missionCheck() {
    const m = [sw.landT >= M.GOAL.land, sw.fish >= M.GOAL.fish, sw.croc >= M.GOAL.croc];
    if (m.every(Boolean)) finishSwamp();
    return m;
  }
  function stepSwamp(dt) {
    sw.noteT = Math.max(0, sw.noteT - dt);
    const h = sw.head, v = vis();
    // 頭往目標移動：陸地上慢很多
    if (sw.coil) { const c = sw.coil.c; sw.target = { x: c.x + 26 * c.dir, y: c.y - 14 }; }
    if (sw.tired > 0) { sw.tired -= dt; if (sw.tired <= 0 && !sw.onLand) sw.tired = 0; }
    const onLand = isLand(h.x, h.y), sp = sw.tired > 0 ? 140 : (onLand ? M.LAND_SPEED : 1) * 250 * (sw.coil ? 0.4 : 1);
    let tx = sw.target.x, ty = sw.target.y;
    if (sw.lunge) { sw.lunge.t += dt; if (sw.lunge.t < 0.16) { tx = sw.lunge.x; ty = sw.lunge.y; } else if (sw.lunge.t > 0.4) sw.lunge = null; }
    const dx = tx - h.x, dy = ty - h.y, d = Math.hypot(dx, dy), move = Math.min(d, (sw.lunge && sw.lunge.t < 0.16 ? 900 : sp) * dt);
    if (d > 0.5) { h.x += (dx / d) * move; h.y += (dy / d) * move; const a = Math.atan2(dy, dx); sw.ang += Math.atan2(Math.sin(a - sw.ang), Math.cos(a - sw.ang)) * Math.min(1, dt * 8); }
    if (isLand(h.x, h.y)) h.y = Math.min(h.y, groundY(h.x) - 10);
    h.y = Math.min(h.y, groundY(h.x) - 12);
    if (!isLand(h.x, h.y)) h.y = Math.max(h.y, WATER_Y + 3);
    sw.speed = mix(sw.speed, move / Math.max(dt, 1e-3), Math.min(1, dt * 10));
    // 身體跟著頭
    const P = sw.pts; P[0].x = h.x; P[0].y = h.y;
    for (let i = 1; i < P.length; i++) {
      const a = P[i], b = P[i - 1], ddx = a.x - b.x, ddy = a.y - b.y, dd = Math.hypot(ddx, ddy) || 1;
      a.x = b.x + (ddx / dd) * SEG; a.y = b.y + (ddy / dd) * SEG;
      if (a.x < LAND_X && a.y < WATER_Y + 4) a.y = groundY(a.x) - 10; else a.y = Math.max(a.y, a.x < LAND_X ? -1e9 : WATER_Y + 3);
      a.y = Math.min(a.y, groundY(a.x) - 10);
    }
    if (sw.coil) {   // 纏繞：身體繞成一圈圈
      const c = sw.coil.c, k = Math.min(1, dt * 6);
      for (let i = 4; i < 34; i++) { const a = i * 0.55 + time * (reduce ? 0 : 0.4), r = 36 + 3 * Math.sin(i), tx2 = c.x + Math.cos(a) * r * 1.6 - (i - 4) * 0.9 * c.dir, ty2 = c.y + Math.sin(a) * r * 0.7; P[i].x += (tx2 - P[i].x) * k; P[i].y += (ty2 - P[i].y) * k; }
    }
    sw.onLand = isLand(h.x, h.y);
    if (sw.onLand) { sw.landT += dt; if (!sw.wasLand) { sw.wasLand = true; say(sw, 'land'); tone('sine', 220, 160, 0.3, 0.12); } }
    else if (sw.wasLand) { sw.wasLand = false; sw.wasLandOnce = true; say(sw, 'back'); burst('lowpass', 800, 200, 0.5, 0.25); }
    sw.stamina = M.staminaAfter(sw.stamina, sw.onLand, dt);
    if (sw.stamina <= 0 && sw.onLand && sw.tired <= 0) { sw.tired = 2.5; sw.target = { x: -40, y: WATER_Y + 40 }; say(sw, 'tired'); tone('sine', 300, 120, 0.6, 0.15); }
    const nearSurface = !sw.onLand && h.y < WATER_Y + 38;
    const before = sw.stealth; sw.stealth = M.stealthAfter(sw.stealth, { inWater: !sw.onLand, nearSurface, speed: sw.speed }, dt);
    if (before < 0.65 && sw.stealth >= 0.65 && sw.started) pop(980, 0.04);
    // 肚子裡的鼓包往尾巴走
    for (const b of sw.bulges) b.i += dt * 9;
    sw.bulges = sw.bulges.filter((b) => b.i < N_PTS - 6);
    // 生物
    if (sw.started && !sw.done) {
      const fishN = sw.creatures.filter((c) => c.kind === 'fish' && c.state !== 'gone').length;
      sw.spawnFish -= dt; if (sw.spawnFish <= 0 && fishN < 2) { spawn('fish'); sw.spawnFish = rnd(3, 5.5); }
      sw.spawnTurtle -= dt; if (sw.spawnTurtle <= 0 && !sw.creatures.some((c) => c.kind === 'turtle')) { spawn('turtle'); sw.spawnTurtle = rnd(20, 28); }
      if (sw.croc < M.GOAL.croc && !sw.creatures.some((c) => c.kind === 'croc') && (sw.fish >= 2 || (sw.crocWait += dt) > 30)) { spawn('croc'); say(sw, 'crocin'); tone('sine', 520, 700, 0.2, 0.08); }
    }
    for (const c of sw.creatures) {
      c.t += dt;
      if (c.state === 'swim' || c.state === 'flee') {
        c.x += c.vx * dt; c.y += c.vy * dt;
        if (c.vx < 0 && (c.kind === 'turtle' ? c.x < 20 : c.x < LAND_X + 70 || groundY(c.x - 30) - 20 < c.y)) { c.vx = -c.vx; c.dir = 1; }   // 碰到岸邊就轉頭
        c.y = c.kind === 'turtle' ? groundY(c.x) - 18 : Math.max(WATER_Y + (c.kind === 'croc' ? 7 : 30), Math.min(c.y, groundY(c.x) - 18));
        if (c.kind === 'fish' && c.state === 'swim') c.y += Math.sin(c.t * 1.5 + c.wob) * 10 * dt;
        // 動作太大會嚇跑獵物
        if (c.state === 'swim' && M.CREATURES[c.kind].food) { const dd = Math.hypot(c.x - h.x, c.y - h.y); if (dd < (c.kind === 'croc' ? 200 : 150) && sw.speed > 90 && sw.stealth < M.CREATURES[c.kind].needStealth) { flee(c); if (sw.noteT <= 0) say(sw, 'spooked'); } }
        if (c.x < v.x0 - 200 || c.x > v.x1 + 220) c.state = 'gone';
      } else if (c.state === 'eaten') { c.x += (h.x - c.x) * Math.min(1, dt * 12); c.y += (h.y - c.y) * Math.min(1, dt * 12); if (c.t > 0.35) c.state = 'gone'; }
      else if (c.state === 'held') {
        const k = sw.coil; k.t += dt; c.x += Math.sin(time * 20) * (reduce ? 0 : 0.5) * (1 - k.grip);
        k.grip = M.gripAfter(k.grip, dt);
        if (k.grip <= 0) { sw.coil = null; c.state = 'swim'; flee(c); say(sw, 'slip'); tone('sine', 400, 200, 0.4, 0.15); renderPanel(); }
      } else if (c.state === 'sleep') {
        if (c.t > 1.3) { c.state = 'gone'; sw.coil = null; sw.croc++; sw.bulges.push({ i: 1, s: 0.75 }); addDex('croc'); tone('sine', 200, 80, 0.5, 0.25); say(sw, 'gulp'); renderPanel(); }
      }
    }
    sw.creatures = sw.creatures.filter((c) => c.state !== 'gone');
    missionCheck();
    updateDyn();
  }
  function drawSwamp() {
    swamp();
    for (const c of sw.creatures) if (c.kind === 'turtle') turtle(c.x, c.y, c.dir);
    for (const c of sw.creatures) if (c.kind === 'fish') lungfish(c.x, c.y, c.dir, c.state === 'eaten' ? Math.max(0.2, 1 - c.t * 2) : 1);
    for (const c of sw.creatures) if (c.kind === 'croc' && c.state !== 'held' && c.state !== 'sleep') croc(c.x, c.y, c.dir);
    const held = sw.coil?.c;
    if (held) croc(held.x, held.y, held.dir, { sleep: held.state === 'sleep' });
    // 蛇
    const P = sw.pts, W = 44;
    const width = (i) => { let w = W * (i < 3 ? 0.8 + i * 0.07 : i > N_PTS * 0.65 ? 1 - (i - N_PTS * 0.65) / (N_PTS * 0.4) : 1); for (const b of sw.bulges) w += W * b.s * Math.max(0, 1 - Math.abs(i - b.i) / 3); return Math.max(3, w); };
    const tongue = !sw.coil && !reduce ? Math.max(0, Math.sin(time * 2.3) * 3 - 2.4) : 0;
    drawBody(P, width, sw.onLand ? { body: '#6b7f3c', dark: '#34401f', belly: '#c9b97a' } : PAL.titano, { tongue, sleepy: sw.tired > 0 && sw.onLand });
    if (held) {   // 三圈纏在鱷魚身上，越纏越緊
      const g = sw.coil.grip;
      for (let k = -1; k <= 1; k++) {
        const x = held.x + k * 36 * held.dir, ry = mix(30, 17, g) + (reduce ? 0 : Math.sin(time * 6 + k) * (1 - g) * 2);
        ctx.lineCap = 'round'; ctx.strokeStyle = PAL.titano.body; ctx.lineWidth = W * 0.62; ctx.beginPath(); ctx.ellipse(x, held.y, 13, ry, 0.25, -Math.PI / 2, Math.PI / 2); ctx.stroke();
        ctx.strokeStyle = PAL.titano.dark; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, held.y, 13, ry, 0.25, -0.5, 0.5); ctx.stroke();
      }
    }
    waterTop();
    // 陸地上：喘氣
    if (sw.onLand) {
      const h = sw.head;
      if (!reduce) for (let k = 0; k < 3; k++) { const f = (time * 0.8 + k / 3) % 1; ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - f)})`; ctx.beginPath(); ctx.arc(h.x + Math.cos(sw.ang) * (24 + f * 30), h.y - 10 - f * 26, 5 + f * 6, 0, 7); ctx.fill(); }
      for (let i = 6; i < N_PTS; i += 8) { const a = P[i]; if (a.x < LAND_X) { ctx.strokeStyle = 'rgba(120,90,50,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a.x - 8, a.y + 14); ctx.lineTo(a.x - 16, a.y + 18); ctx.moveTo(a.x + 8, a.y + 14); ctx.lineTo(a.x + 16, a.y + 18); ctx.stroke(); } }
      label(T('好重！好喘！', 'So heavy! So puffed!'), h.x, h.y - 52, { size: 14, color: '#fff3d6' });
    } else if (!sw.coil) {
      // 浮力的箭頭
      if (sw.wasLandOnce && !reduce) { ctx.strokeStyle = 'rgba(200,240,255,.35)'; ctx.lineWidth = 2; for (let i = 10; i < N_PTS; i += 10) { const a = P[i]; if (a.y > WATER_Y + 10) { const y0 = a.y + 22 + 6 * Math.sin(time * 3 + i); ctx.beginPath(); ctx.moveTo(a.x, y0 + 14); ctx.lineTo(a.x, y0); ctx.lineTo(a.x - 4, y0 + 5); ctx.moveTo(a.x, y0); ctx.lineTo(a.x + 4, y0 + 5); ctx.stroke(); } } }
      if (sw.stealth > 0.6) label(T('🫥 藏好了', '🫥 Hidden'), sw.head.x, sw.head.y - 34, { size: 12.5, color: '#d7ffe0' });
    }
    // 獵物的名字
    for (const c of sw.creatures) {
      if (c.state !== 'swim') continue;
      const name = c.kind === 'fish' ? T('肺魚', 'Lungfish') : c.kind === 'croc' ? T('塞雷洪鱷（約 2 公尺）', 'Cerrejonisuchus (~2 m)') : T('巨型煤龜（殼約 1.7 公尺）', 'Giant coal turtle (shell ~1.7 m)');
      label(name, c.x, c.y + (c.kind === 'turtle' ? -46 : c.kind === 'croc' ? -26 : 24), { size: 11.5, color: c.kind === 'turtle' ? '#ffd6a0' : '#fff' });
    }
    // 纏繞時：血流的小圖
    if (sw.coil) {
      const k = sw.coil, c = k.c, flow = M.bloodFlow(k.grip);
      ctx.fillStyle = 'rgba(11,22,38,.7)'; ctx.beginPath(); ctx.roundRect(c.x - 58, c.y - 106, 116, 46, 12); ctx.fill();
      ctx.strokeStyle = 'rgba(255,120,130,.35)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(c.x - 18, c.y - 83, 26, 12, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = '#ff7b88'; for (let j = 0; j < 6; j++) { const a = j * 1.05 + time * 4 * flow; ctx.beginPath(); ctx.arc(c.x - 18 + Math.cos(a) * 26, c.y - 83 + Math.sin(a) * 12, 3, 0, 7); ctx.fill(); }
      label(`❤️ ${Math.round(flow * 100)}%`, c.x + 30, c.y - 83, { size: 12.5 });
      if (c.state === 'sleep') label('💤', c.x + 40, c.y - 30, { size: 22 });
    }
    if (cw >= 560) label(sw.onLand ? T('🏝️ 陸地：沒有水托著，身體好重', '🏝️ On land: no water to hold you up') : T('🌊 水裡：浮力托住一公噸的身體', '🌊 In water: buoyancy holds up a tonne of snake'), 0, -276, { size: 14.5 });
    if (!sw.started) hand(sw.head.x - 140, sw.head.y - 60);
  }

  // ---------- 版面 ----------
  function fossilTalk() {
    if (fo.stage === 'bone') {
      if (fo.measured) return T('量好了！這節脊椎骨大約 <b>12.7 公分</b>，比現代最大的水蟒的脊椎<b>寬兩倍多</b>。骨頭越大，蛇就越長！', 'Measured! This backbone is about <b>12.7 cm</b> wide, <b>more than twice</b> as wide as the biggest modern anaconda\'s. A bigger bone means a longer snake!');
      if (fo.noteT > 0 && fo.note === 'gap') return T('還有縫，<b>還沒夾到骨頭</b>！把卡尺的爪子再往左推，推到碰到骨頭兩邊最尖的地方。', 'There is still a gap, <b>it is not touching the bone</b>! Push the calliper jaw further left until it touches the tips on both sides.');
      return T('科學家在哥倫比亞的<b>塞雷洪煤礦</b>挖到好多節巨大的蛇脊椎骨，2009 年把牠取名叫<b>泰坦巨蟒</b>。<b>拖著卡尺的爪子往左推</b>，量量看這節骨頭有多寬！', 'Scientists dug up huge snake backbones in the <b>Cerrejón coal mine</b> in Colombia and in 2009 named the snake <b>Titanoboa</b>. <b>Drag the calliper jaw to the left</b> and measure how wide this bone is!');
    }
    if (fo.stage === 'stretch') {
      if (fo.guessed === null) return T('只有骨頭，沒有整條蛇。科學家用現代的蟒蛇和水蟒比一比，骨頭多大、身體就多長。先<b>拖著黃色旗子猜猜看</b>：整條泰坦巨蟒有多長？', 'There are only bones, not a whole snake. Scientists compared them with modern boas and pythons: the bigger the bone, the longer the body. First <b>drag the yellow flag to guess</b>: how long was the whole Titanoboa?');
      if (fo.reveal < 1) return T('照遊戲的規則：<b>12.7 公分 × 100 ＝ 1,270 公分</b>，也就是……', 'With the game rule: <b>12.7 cm × 100 = 1,270 cm</b>, which is…');
      const v = M.guessVerdict(fo.guessed);
      const head = v === 'bull' ? T('神準！', 'Bullseye!') : v === 'close' ? T('很接近！', 'So close!') : v === 'short' ? T('牠比你想的還要長！', 'It was longer than you thought!') : T('猜太長了一點！', 'A bit too long!');
      return T(`${head}泰坦巨蟒大約 <b>13 公尺，比公車還長</b>，重大約 <b>1.1 公噸</b>，差不多 15 個大人加起來那麼重。現在最長的網紋蟒也才大約 7 公尺。`, `${head} Titanoboa was about <b>13 m, longer than a bus</b>, and weighed about <b>1.1 tonnes</b>, roughly as much as 15 grown-ups together. The longest reticulated python today is only about 7 m.`);
    }
    if (fo.solved && (fo.noteT <= 0 || fo.note === 'ok')) return T('<b>破解了！</b>要養出 13 公尺的冷血大蛇，那時候南美洲的熱帶，一年平均至少要 <b>30–34°C</b>，比現在的熱帶雨林熱好幾度。蛇的骨頭變成了溫度計！', '<b>Cracked it!</b> To grow a 13 m cold-blooded snake, tropical South America must have averaged at least <b>30–34 °C</b> a year, several degrees hotter than rainforests today. The snake\'s bones became a thermometer!');
    if (fo.noteT > 0 && fo.note === 'cold') return T(`<b>還不夠熱！</b>${num(fo.temp)}°C 時，冷血的大蛇身體的「引擎」轉得太慢，最大只撐得起大約 ${num(M.maxLength(fo.temp).hi)} 公尺。往上拉！`, `<b>Not warm enough!</b> At ${num(fo.temp)} °C a cold-blooded snake's body “engine” runs too slowly to keep more than about ${num(M.maxLength(fo.temp).hi)} m going. Pull it up!`);
    if (fo.noteT > 0 && fo.note === 'hot') return T('這麼熱，當然撐得起 13 公尺！可是我們要找的是「<b>至少要多熱</b>」，往下拉一點，找出剛剛好的溫度。', 'This hot, 13 m is easy! But we are looking for the <b>lowest temperature</b> that works. Pull it down a little to find just enough.');
    return T('蛇是<b>冷血動物</b>（變溫動物），身體不會自己發熱，要靠外面的溫度。越熱，身體的化學反應越快，才養得起越大的身體。<b>拉溫度計</b>，讓蛇長到 13 公尺那條線！', 'Snakes are <b>cold-blooded</b>: their bodies don\'t make their own heat, so they rely on the outside temperature. The warmer it is, the faster their body chemistry runs and the bigger a body they can keep going. <b>Drag the thermometer</b> until the snake reaches the 13 m line!');
  }
  function swampTalk() {
    if (sw.done) return T('<b>沼澤生存成功！</b>泰坦巨蟒是<b>半水棲</b>的大蛇：在水裡靠浮力變得靈活，躲在水面下埋伏，抓魚、也可能抓小鱷魚。', '<b>You survived the swamp!</b> Titanoboa was a <b>semi-aquatic</b> giant: buoyancy made it nimble in water, where it lay in ambush catching fish, and maybe small crocodiles too.');
    if (sw.coil && sw.coil.done) return T('鱷魚<b>昏睡過去</b>了。蛇的下巴可以張得很開，接下來就整隻吞下去。', 'The crocodile has <b>passed out</b>. A snake\'s jaws open very wide, so next it swallows it whole.');
    if (sw.coil) return T('纏住了！快按<b>纏緊</b>！蟒蛇纏繞不是讓獵物慢慢悶住，而是讓牠的<b>血液流不動</b>，很快就昏睡過去。', 'Got it! Press <b>Squeeze</b> quickly! A constricting snake doesn\'t slowly smother its prey: it <b>stops its blood flowing</b>, so it passes out quickly.');
    const n = sw.noteT > 0 ? sw.note : '';
    const map = {
      land: T('<b>好重！</b>一公噸的身體全壓在地上，蛇又沒有幫忙呼吸的橫膈膜，在陸地上<b>爬得好慢、呼吸好累</b>。', '<b>So heavy!</b> A whole tonne of snake presses on the ground, and snakes have no diaphragm to help them breathe, so on land it <b>crawls slowly and breathes hard</b>.'),
      tired: T('<b>撐不住了</b>，滑回水裡！大蛇在陸地上走不遠。', '<b>Too tired</b>, sliding back into the water! A giant snake can\'t go far on land.'),
      back: T('回到水裡，<b>浮力把身體托起來</b>，馬上變靈活！現在<b>停在水面下別動</b>，像水蟒一樣只露出眼睛和鼻孔，等魚游過來。', 'Back in the water, <b>buoyancy holds the body up</b> and it is nimble again! Now <b>stay still just under the surface</b>, like an anaconda with only eyes and nostrils showing, and wait for fish.'),
      fish: T('抓到一條<b>肺魚</b>！科學家看泰坦巨蟒的頭骨和牙齒，覺得牠<b>可能主要吃魚</b>。', 'You caught a <b>lungfish</b>! From Titanoboa\'s skull and teeth, scientists think it <b>probably ate mostly fish</b>.'),
      gulp: T('吞下去了！肚子鼓一大包，接下來可以好幾天不用吃東西。', 'Swallowed! With a big bulge in its belly, it won\'t need to eat for days.'),
      bonk: T('<b>咚！</b>這是<b>巨型煤龜</b>，殼大約 1.7 公尺，又大又硬。咬不動，牠是<b>鄰居</b>，不是食物。', '<b>Bonk!</b> That is a <b>giant coal turtle</b>, with a shell about 1.7 m long, big and hard. You can\'t bite it: it is a <b>neighbour</b>, not food.'),
      seen: T('<b>被發現了！</b>你一直動，水波把獵物嚇跑了。要<b>先停住、藏好</b>，等牠游到嘴邊。', '<b>Spotted!</b> You kept moving and the ripples scared it away. <b>Stop and hide first</b>, then wait until it swims right up to you.'),
      spooked: T('游太快了，水波把獵物嚇跑了。慢慢來，<b>停在水面下等</b>。', 'Too fast! The ripples scared it off. Take it slow and <b>wait just under the surface</b>.'),
      far: T('太遠了，咬不到。<b>游到獵物前面等</b>，讓牠自己游過來。', 'Too far to reach. <b>Get ahead of it and wait</b> so it swims to you.'),
      landstrike: T('在陸地上身體太重，出擊不了。<b>回到水裡</b>才是泰坦巨蟒的主場。', 'On land the body is too heavy to strike. <b>Back in the water</b> is where Titanoboa rules.'),
      slip: T('<b>鬆掉了</b>，鱷魚溜走了！纏住之後要連續按<b>纏緊</b>。', '<b>It slipped away!</b> After grabbing, keep pressing <b>Squeeze</b>.'),
      sleep: T('鱷魚<b>昏睡過去</b>了。', 'The crocodile has <b>passed out</b>.'),
      empty: T('附近沒有東西可以咬。', 'There is nothing nearby to bite.'),
      crocin: T('看！一隻<b>塞雷洪鱷</b>，大約 2 公尺長，可能是泰坦巨蟒的獵物。牠很警覺，要<b>完全停住、藏好</b>，等牠游到嘴邊再出擊！', 'Look! A <b>Cerrejonisuchus</b>, about 2 m long, may have been Titanoboa\'s prey. It is very alert, so <b>keep completely still and hidden</b> until it swims right up, then strike!'),
    };
    if (map[n]) return map[n];
    if (sw.onLand) return map.land;
    if (!sw.started) return T('你就是<b>泰坦巨蟒</b>！在畫面上<b>按住拖動</b>，帶牠游。先試試<b>爬上左邊的岸</b>，看看會怎樣。', 'You are <b>Titanoboa</b>! <b>Press and drag</b> on the picture to swim. First try <b>crawling onto the bank on the left</b> and see what happens.');
    if (sw.landT < M.GOAL.land) return T('先拖著牠<b>爬上左邊的岸</b>試試看。', 'First drag it <b>onto the bank on the left</b> to try it out.');
    if (sw.stealth >= 0.6) return T('<b>藏好了！</b>獵物游到嘴邊時，按<b>出擊</b>或直接點獵物。', '<b>Well hidden!</b> When prey swims right up, press <b>Strike</b> or tap the prey.');
    return T('<b>停在水面下別動</b>，讓「隱身」變滿，等獵物游過來。小心：巨型煤龜咬不動！', '<b>Stay still just under the surface</b> to fill up “hidden”, and wait for prey. Careful: the giant coal turtle is too hard to bite!');
  }
  function notebook() {
    const row = (ico, name, val, ok) => `<p class="${ok ? 'got' : ''}"><span>${ico} ${name}</span><b>${ok ? val : '？'}</b></p>`;
    return `<div class="notebook"><h3>📓 ${T('破案筆記', 'Case notes')}</h3>
      ${row('🦴', T('脊椎骨寬', 'Backbone width'), T(`${num(M.VERTEBRA_CM)} 公分`, `${num(M.VERTEBRA_CM)} cm`), fo.measured)}
      ${row('📏', T('整條蛇', 'Whole snake'), T(`大約 ${M.TITANO_M} 公尺、1.1 公噸`, `≈ ${M.TITANO_M} m, 1.1 t`), fo.stage === 'temp' || (fo.guessed !== null && fo.reveal >= 1))}
      ${row('🌡️', T('古代熱帶年均溫', 'Ancient tropics, yearly average'), T('至少 30–34°C', 'at least 30–34 °C'), fo.solved)}</div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const talk = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>`;
    if (tab === 'fossil') {
      let act = '';
      if (fo.stage === 'bone') act = fo.measured ? `<button class="cta next" id="go-stretch" type="button">${T('下一步：整條蛇有多長？ →', 'Next: how long was the whole snake? →')}</button>` : `<button class="cta" id="clamp" type="button">🔧 ${T('夾緊卡尺', 'Close the callipers')}</button>`;
      if (fo.stage === 'stretch') act = fo.guessed === null
        ? `<div class="nudge"><button class="ghost" id="g-minus" type="button" aria-label="${T('短一點', 'Shorter')}">◀ ${T('短一點', 'Shorter')}</button><button class="ghost" id="g-plus" type="button" aria-label="${T('長一點', 'Longer')}">${T('長一點', 'Longer')} ▶</button></div><button class="cta" id="guess" type="button"></button>`
        : fo.reveal >= 1 ? `<button class="cta next" id="go-temp" type="button">${T('下一步：用溫度計破解古代的熱帶 →', 'Next: crack the ancient tropics with a thermometer →')}</button><button class="ghost" id="again-guess" type="button">⟲ ${T('再猜一次', 'Guess again')}</button>` : '';
      if (fo.stage === 'temp') act = `<div class="nudge"><button class="ghost" id="t-minus" type="button">❄️ ${T('冷一點', 'Cooler')}</button><button class="ghost" id="t-plus" type="button">🔥 ${T('熱一點', 'Warmer')}</button></div>
        <div class="meters"><div class="meter"><span>🌡️ ${T('一年平均溫度', 'Yearly average')}</span><b id="m-temp"></b></div><div class="meter"><span>⚙️ ${T('身體的引擎（代謝）', 'Body engine (metabolism)')}</span><b id="m-act"></b><span class="bar"><i id="m-actbar"></i></span></div></div>
        ${fo.solved ? `<button class="cta next" id="go-swamp" type="button">${T('下一步：變成泰坦巨蟒，到沼澤生存 →', 'Next: become Titanoboa and survive the swamp →')}</button><button class="ghost" id="fossil-again" type="button">⟲ ${T('從第 1 步再玩一次', 'Play again from step 1')}</button>` : ''}`;
      panel.innerHTML = `${talk}${act}${notebook()}
        <ul class="missions" aria-label="${T('三個步驟', 'Three steps')}">
          <li class="${fo.measured ? 'done' : ''}">${T('量出脊椎骨有多寬', 'Measure the backbone')}</li><li class="${fo.stage === 'temp' || (fo.guessed !== null && fo.reveal >= 1) ? 'done' : ''}">${T('猜猜整條蛇有多長', 'Guess the whole snake\'s length')}</li><li class="${fo.solved ? 'done' : ''}">${T('用溫度計破解古代的熱帶', 'Crack the ancient tropics with a thermometer')}</li>
        </ul>`;
      $('#clamp')?.addEventListener('click', squeezeJaw);
      $('#go-stretch')?.addEventListener('click', () => goStage('stretch'));
      $('#guess')?.addEventListener('click', confirmGuess);
      $('#g-minus')?.addEventListener('click', () => { fo.touched = true; setGuess(fo.guess - 0.5); updateDyn(true); });
      $('#g-plus')?.addEventListener('click', () => { fo.touched = true; setGuess(fo.guess + 0.5); updateDyn(true); });
      $('#again-guess')?.addEventListener('click', guessAgain);
      $('#go-temp')?.addEventListener('click', () => goStage('temp'));
      $('#t-minus')?.addEventListener('click', () => nudgeTemp(-1));
      $('#t-plus')?.addEventListener('click', () => nudgeTemp(1));
      $('#go-swamp')?.addEventListener('click', () => setTab('swamp'));
      $('#fossil-again')?.addEventListener('click', resetFossil);
    } else {
      const m = [sw.landT >= M.GOAL.land, sw.fish >= M.GOAL.fish, sw.croc >= M.GOAL.croc];
      panel.innerHTML = `${talk}
        ${sw.done ? `<div class="result"><div class="head"><span class="big">🐍</span><h3>${T('沼澤生存王', 'Swamp survivor')}<small>${T('上岸試過、抓到 3 條肺魚、纏住 1 隻塞雷洪鱷', 'Tried the land, caught 3 lungfish, squeezed 1 Cerrejonisuchus')}</small></h3></div>
            <p>${T('大蛇在陸地上又重又喘，回到水裡就變靈活。泰坦巨蟒大概就像今天的水蟒，大部分時間泡在溫暖的沼澤和河裡。', 'On land a giant snake is heavy and puffed out; in water it is nimble. Titanoboa probably lived like today\'s anacondas, spending most of its time in warm swamps and rivers.')}</p>
            <p class="real">📍 ${T('等到地球慢慢變冷，冷血的大蛇撐不起那麼大的身體，泰坦巨蟒就消失了。現在全球暖化太快，動物來不及變大，反而會有危險。', 'As the Earth slowly cooled, cold-blooded giants could no longer keep such big bodies going, and Titanoboa disappeared. Today\'s warming is far too fast for animals to grow bigger; it puts them in danger instead.')}</p></div>
            <button class="cta" id="swamp-again" type="button">🔁 ${T('再玩一次', 'Play again')}</button>`
    : sw.coil && !sw.coil.done ? `<button class="cta alert" id="squeeze" type="button">🤗 ${T('纏緊！', 'Squeeze!')}</button><div class="meters one"><div class="meter"><span>❤️ ${T('鱷魚的血流', "Crocodile's blood flow")}</span><b id="m-flow"></b><span class="bar"><i id="m-flowbar"></i></span></div></div>`
      : `<button class="cta" id="strike" type="button" ${sw.coil ? 'disabled' : ''}>⚡ ${T('出擊！', 'Strike!')}</button>`}
        ${sw.done ? '' : `<div class="meters"><div class="meter"><span>💪 ${T('力氣', 'Strength')}</span><b id="m-sta"></b><span class="bar"><i id="m-stabar"></i></span></div><div class="meter"><span>🫥 ${T('隱身', 'Hidden')}</span><b id="m-hide"></b><span class="bar"><i id="m-hidebar"></i></span></div></div>`}
        <ul class="missions" aria-label="${T('沼澤任務', 'Swamp missions')}">
          <li id="ms-0" class="${m[0] ? 'done' : ''}">${T('爬上岸試試看', 'Try crawling on land')}</li><li id="ms-1" class="${m[1] ? 'done' : ''}">${T('抓到 3 條肺魚', 'Catch 3 lungfish')} <span id="ms-fish">${Math.min(sw.fish, 3)}/3</span></li><li id="ms-2" class="${m[2] ? 'done' : ''}">${T('埋伏並纏住一隻塞雷洪鱷', 'Ambush and squeeze a Cerrejonisuchus')}</li>
        </ul>
        <div class="dex"><h3>${T('沼澤圖鑑', 'Swamp guide')}<span>${dex.length} / 3</span></h3>
          <div class="row three">${Object.keys(DEX).map((k) => `<div class="${dex.includes(k) ? 'got' : 'locked'}${fresh === k ? ' fresh' : ''}"><span class="big">${DEX[k].ico}</span><span>${L(DEX[k].name)}</span><small>${dex.includes(k) ? (M.CREATURES[k].food ? T('可以吃', 'Food') : T('鄰居', 'Neighbour')) : '？'}</small></div>`).join('')}</div></div>`;
      $('#strike')?.addEventListener('click', () => strikeAt(null));
      $('#squeeze')?.addEventListener('click', squeeze);
      $('#swamp-again')?.addEventListener('click', resetSwamp);
      fresh = null;
    }
    dynKey = '';
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    updateDyn(true);
  }
  let dynKey = '';
  function updateDyn(force) {
    const talkEl = $('#talk'); if (!talkEl) return;
    if (tab === 'fossil') {
      const t = fossilTalk(), key = `${t}|${fo.temp}|${fo.guess}|${fo.jaw}`;
      if (key === dynKey && !force) return; dynKey = key;
      if (talkEl.innerHTML !== t) talkEl.innerHTML = t;
      const g = $('#guess'); if (g) g.textContent = T(`✅ 我猜 ${num(fo.guess)} 公尺！`, `✅ I guess ${num(fo.guess)} m!`);
      if ($('#m-temp')) {
        const a = M.activity(fo.temp);
        $('#m-temp').textContent = `${num(fo.temp)}°C`;
        $('#m-act').textContent = a < 0.6 ? T('慢吞吞', 'Sluggish') : a < 0.9 ? T('普通', 'So-so') : T('很有活力', 'Full power');
        $('#m-actbar').style.width = `${clamp(a / 1.6, 0, 1) * 100}%`;
      }
      canvas?.setAttribute('aria-label', fo.stage === 'bone' ? T(`泰坦巨蟒的脊椎骨化石和卡尺，卡尺現在打開 ${num(fo.jaw)} 公分。`, `A Titanoboa backbone fossil and callipers, now open ${num(fo.jaw)} cm.`)
        : fo.stage === 'stretch' ? T(`路邊的公車、網紋蟒和綠水蟒排成一排比長短，你猜泰坦巨蟒有 ${num(fo.guessed ?? fo.guess)} 公尺。`, `A bus, a reticulated python and a green anaconda lined up by length; your Titanoboa guess is ${num(fo.guessed ?? fo.guess)} m.`)
          : T(`溫度計 ${num(fo.temp)}°C，冷血的大蛇最長大約 ${num(M.maxLength(fo.temp).lo)} 到 ${num(M.maxLength(fo.temp).hi)} 公尺。`, `Thermometer at ${num(fo.temp)} °C; the longest cold-blooded snake is about ${num(M.maxLength(fo.temp).lo)} to ${num(M.maxLength(fo.temp).hi)} m.`));
    } else {
      const t = swampTalk(), k = sw.coil, key = `${t}|${Math.round(sw.stamina * 20)}|${Math.round(sw.stealth * 20)}|${k ? Math.round(k.grip * 20) : -1}|${sw.fish}|${sw.croc}|${sw.landT >= M.GOAL.land}`;
      if (key === dynKey && !force) return; dynKey = key;
      if (talkEl.innerHTML !== t) talkEl.innerHTML = t;
      if ($('#m-sta')) {
        $('#m-sta').textContent = sw.stamina > 0.66 ? T('滿滿', 'Full') : sw.stamina > 0.3 ? T('變少了', 'Getting low') : T('快沒了！', 'Nearly gone!');
        $('#m-stabar').style.width = `${sw.stamina * 100}%`; $('#m-stabar').style.background = sw.stamina > 0.3 ? '' : '#ff6b5a';
        $('#m-hide').textContent = sw.onLand ? T('在岸上', 'On land') : sw.stealth >= M.CREATURES.croc.needStealth ? T('藏好了', 'Hidden') : sw.stealth >= M.CREATURES.fish.needStealth ? T('還好', 'Partly') : T('會被看到', 'Visible');
        $('#m-hidebar').style.width = `${sw.stealth * 100}%`;
      }
      if (k && $('#m-flow')) { const f = M.bloodFlow(k.grip); $('#m-flow').textContent = `${Math.round(f * 100)}%`; $('#m-flowbar').style.width = `${f * 100}%`; }
      const m = [sw.landT >= M.GOAL.land, sw.fish >= M.GOAL.fish, sw.croc >= M.GOAL.croc];
      m.forEach((v, i) => $(`#ms-${i}`)?.classList.toggle('done', v));
      if ($('#ms-fish')) $('#ms-fish').textContent = `${Math.min(sw.fish, 3)}/3`;
      canvas?.setAttribute('aria-label', T(`沼澤：泰坦巨蟒${sw.onLand ? '在岸上' : '在水裡'}，力氣 ${Math.round(sw.stamina * 100)}%，隱身 ${Math.round(sw.stealth * 100)}%，抓到 ${sw.fish} 條肺魚、${sw.croc} 隻鱷魚。`, `Swamp: Titanoboa is ${sw.onLand ? 'on land' : 'in the water'}, strength ${Math.round(sw.stamina * 100)}%, hidden ${Math.round(sw.stealth * 100)}%, ${sw.fish} lungfish and ${sw.croc} crocodiles caught.`));
    }
  }
  function resetSwamp() { sw = SW0(); initSnake(); renderPanel(); }
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); $('#float').replaceChildren();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  // ---------- 手指和鍵盤 ----------
  let drag = null;
  function onDown(e) {
    const [x, y] = toWorld(e); ac();
    if (tab === 'fossil') {
      if (fo.stage === 'bone' && !fo.measured) { fo.drag = true; fo.touched = true; drag = { dx: jawX() - x }; if (Math.abs(jawX() - x) > 90) drag.dx = 0; setJaw((x + drag.dx - JAW0) / PXCM); }
      else if (fo.stage === 'stretch' && fo.guessed === null) { fo.touched = true; drag = {}; setGuess((x - RX0) / PXM); updateDyn(true); }
      else if (fo.stage === 'temp') { fo.touched = true; drag = {}; setTemp(M.T_MAX - (y - TUBE_TOP) / PXC); }
      else return;
    } else {
      // 點到獵物就出擊，不然就往那裡游
      if (!sw.coil) { const hit = sw.creatures.find((c) => c.state === 'swim' && Math.hypot(c.x - x, c.y - y) < (c.kind === 'fish' ? 40 : 70)); if (hit && Math.hypot(hit.x - sw.head.x, hit.y - sw.head.y) < M.CREATURES[hit.kind].reach + 30) { strikeAt(hit); return; } }
      else { squeeze(); return; }
      drag = {}; setTarget(x, y);
    }
    try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
  }
  function onMove(e) {
    if (!drag) return;
    const [x, y] = toWorld(e);
    if (tab === 'fossil') {
      if (fo.stage === 'bone') setJaw((x + drag.dx - JAW0) / PXCM);
      else if (fo.stage === 'stretch') { setGuess((x - RX0) / PXM); updateDyn(true); }
      else if (fo.stage === 'temp') setTemp(M.T_MAX - (y - TUBE_TOP) / PXC);
    } else setTarget(x, y);
  }
  function onUp() {
    if (!drag) return; drag = null;
    if (tab === 'fossil') { if (fo.stage === 'bone') { fo.drag = false; clampJaw(); } else if (fo.stage === 'temp') checkTemp(); }
  }
  function onKey(e) {
    const k = e.key; let used = true;
    if (tab === 'fossil') {
      if (fo.stage === 'bone') { if (k === 'ArrowLeft') { fo.touched = true; setJaw(fo.jaw - 0.5); } else if (k === 'ArrowRight') setJaw(fo.jaw + 0.5); else if (k === 'Enter' || k === ' ') squeezeJaw(); else used = false; if (k === 'ArrowLeft' || k === 'ArrowRight') { if (fo.jaw - M.VERTEBRA_CM <= 0.25) clampJaw(); updateDyn(true); } }
      else if (fo.stage === 'stretch') { if (k === 'ArrowLeft') setGuess(fo.guess - 0.5); else if (k === 'ArrowRight') setGuess(fo.guess + 0.5); else if (k === 'Enter' || k === ' ') confirmGuess(); else used = false; fo.touched = true; updateDyn(true); }
      else if (k === 'ArrowUp' || k === 'ArrowRight') nudgeTemp(0.5); else if (k === 'ArrowDown' || k === 'ArrowLeft') nudgeTemp(-0.5); else used = false;
    } else {
      const s = 46, h = sw.target;
      if (k === 'ArrowLeft') setTarget(h.x - s, h.y); else if (k === 'ArrowRight') setTarget(h.x + s, h.y); else if (k === 'ArrowUp') setTarget(h.x, h.y - s); else if (k === 'ArrowDown') setTarget(h.x, h.y + s);
      else if (k === ' ' || k === 'Enter') { if (sw.coil) squeeze(); else strikeAt(null); } else used = false;
    }
    if (used) e.preventDefault();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('六千萬年前的綠色巨獸', 'A green giant from 60 million years ago')}</p>
          <h1>${T('<em>泰坦巨蟒</em>：比公車還長的化石溫度計', '<em>Titanoboa</em>: the bus-length fossil thermometer')}</h1>
          <p class="sub">${T('量一節骨頭，算出一條 13 公尺的蛇，再算出六千萬年前的熱帶有多熱。', 'Measure one bone, work out a 13-metre snake, then work out how hot the tropics were 60 million years ago.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="fossil" aria-selected="${tab === 'fossil'}"><span class="n">1</span><span class="t">🌡️ ${T('化石溫度計', 'Fossil thermometer')}<small>${T('量骨頭、算長度、破解溫度', 'Measure, estimate, crack the climate')}</small></span></button>
          <button type="button" role="tab" data-tab="swamp" aria-selected="${tab === 'swamp'}"><span class="n">2</span><span class="t">🐍 ${T('沼澤生存', 'Swamp survival')}<small>${T('大蛇怎麼生活', 'How a giant snake lived')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('實驗畫面', 'Lab scene')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('泰坦巨蟒的三個祕密', 'Three Titanoboa secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🚌</div><h3>${T('比公車還長的蛇', 'A snake longer than a bus')}</h3><p>${T('泰坦巨蟒大約 13 公尺長、1.1 公噸重，是目前知道最大的蛇。現在最長的網紋蟒大約 7 公尺，綠水蟒很少超過 6 公尺。', 'Titanoboa was about 13 m long and weighed about 1.1 tonnes, the biggest snake we know of. The longest reticulated pythons today are about 7 m, and green anacondas rarely pass 6 m.')}</p></article>
            <article><div class="ico">🌡️</div><h3>${T('蛇的大小變成溫度計', 'A snake as a thermometer')}</h3><p>${T('科學家從牠的大小倒推，六千萬年前南美洲的熱帶一年平均大約 30–34°C，比現在的熱帶雨林熱。這個算法還有科學家在討論。', 'Working back from its size, scientists estimated that tropical South America averaged about 30–34 °C a year sixty million years ago, hotter than rainforests today. Other scientists still debate the method.')}</p></article>
            <article><div class="ico">☀️</div><h3>${T('冷血動物要外面的熱', 'Cold-blooded means borrowed heat')}</h3><p>${T('蛇不會自己發熱，身體的溫度跟著環境走。天氣越熱，身體的化學反應越快，才養得起越大的身體；地球變冷以後，這麼大的蛇就撐不住了。', 'Snakes don\'t make their own heat, so their body temperature follows their surroundings. The warmer it is, the faster their body chemistry runs and the bigger a body they can keep going. When the Earth cooled, such giant snakes could not survive.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：泰坦巨蟒的絞殺神力、史前巨鱷，還有六千萬年前的超級溫室地球。', 'This experiment game goes with this episode of Science Good Listen: Titanoboa\'s squeezing power, ancient crocodiles and the super-greenhouse Earth of sixty million years ago.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的恐龍化石島聽故事', 'Listen on Dinosaur Fossil Island')}</a></div></div>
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
    canvas.onpointerdown = onDown; canvas.onpointermove = onMove; canvas.onpointerup = canvas.onpointercancel = onUp; canvas.onkeydown = onKey;
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel(); tabMarks();
  }

  function frame(now) {
    requestAnimationFrame(frame);   // 先排好下一格：這一格就算出錯，遊戲也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'fossil') { stepFossil(dt); world(); drawFossil(); } else { stepSwamp(dt); world(); drawSwamp(); }
      screen();
    }
  }
  initSnake();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__titanoboa = {
      fo, get sw() { return sw; }, M, setTab, setJaw, clampJaw, squeezeJaw, goStage, setGuess, confirmGuess, guessAgain, setTemp, checkTemp, nudgeTemp, resetFossil,
      setTarget, strikeAt, squeeze, spawn, resetSwamp, finishSwamp, groundY, WATER_Y,
      get progress() { return progress; }, get dex() { return dex; }, get cam() { return cam; }, get lang() { return lang; },
      skipReveal() { fo.reveal = 0.999; },
    };
  }
})();
