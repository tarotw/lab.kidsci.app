'use strict';
// 深海霸主帝王蟹——當假螃蟹偵探、幫牠脫殼長大，再到白令海找出百億雪蟹去哪裡了。規則和數字來自 kingcrab-model.js。
(() => {
  const C = window.CONFIG, M = window.KingcrabModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'king';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  // ---------- 文字 ----------
  const CARD = {
    swell: ['💧', ['吸水，把舊殼撐開', 'Gulp water to stretch the old shell']],
    backout: ['🔙', ['從背後的裂縫退出來', 'Back out through the crack']],
    hide: ['🪨', ['躲進石頭縫', 'Hide between the rocks']],
    wait: ['⏳', ['等新殼變硬', 'Wait for the new shell to harden']],
    roam: ['🍽️', ['出去找東西吃', 'Go out and find food']],
  };
  const REL = {
    crab: ['🦀', ['真螃蟹', 'True crabs'], ['真螃蟹看得到 <b>10 隻腳</b>，肚子左右一樣，不像喔！再想想。', 'True crabs show <b>10 legs</b> and a belly that is the same on both sides. Not a match! Think again.']],
    hermit: ['🐚', ['寄居蟹', 'Hermit crabs'], ['', '']],
    lobster: ['🦞', ['龍蝦', 'Lobsters'], ['龍蝦有一條<b>直直的長尾巴</b>，肚子不會歪一邊。再想想！', 'A lobster has a <b>long straight tail</b>, and its belly is not lopsided. Think again!']],
  };
  const SUS = {
    fishing: ['🎣', ['捕蟹船抓太多', 'Too much fishing'], ['抓蟹船只抓<b>大隻的公雪蟹</b>。科學家算過，捕撈和不小心抓到的加起來，都解釋不了這麼多雪蟹不見。', 'Crab boats only keep <b>big male snow crabs</b>. Scientists worked it out: fishing, even counting crabs caught by accident, cannot explain so many missing crabs.']],
    moved: ['🧭', ['搬家到北邊去了', 'They moved north'], ['調查船也到<b>北邊和西邊</b>找過，沒有找到那麼多雪蟹。牠們不是搬家了。', 'Survey ships searched <b>north and west</b> too and did not find that many crabs. They did not just move.']],
    cod: ['🐟', ['被大鱈魚吃光', 'Eaten by cod'], ['那幾年大鱈魚吃掉的雪蟹，<b>和平常差不多</b>，不夠解釋一百億隻。', 'In those years cod ate <b>about as many</b> snow crabs as usual. Not nearly enough to explain ten billion.']],
    warm: ['🌡️', ['海水變暖、雪蟹餓壞了', 'Warm water left them starving'], ['', '']],
  };
  const BADGES = [
    ['detective', '🔍', ['假螃蟹偵探', 'Fake-crab detective']],
    ['molt', '🦀', ['脫殼高手', 'Molting master']],
    ['cold', '❄️', ['冷水守護者', 'Cold-water keeper']],
    ['solved', '🕵️', ['雪蟹破案', 'Snow crab case solved']],
  ];

  // ---------- 狀態 ----------
  const KING = { x: 152, y: 4, s: 1.07 }, TRUE = { x: -236, y: 22, s: 1 };
  const det = { phase: 'count', tapped: [], trueN: 0, trueT: 0, lens: { x: -150, y: 190 }, lensMoved: false, found: false, flip: 0, belly: null, bellyWrong: 0, quiz: null, famT: 0, clues: [], noteT: 0 };
  const CENTER = { x: -170, y: 14 }, HIDE = { x: 262, y: 40 }, ROT = -Math.PI / 2, BACK = 165;
  const mo = { molts: 0, done: 0, act: null, pump: 0, pull: 0, hard: 0, danger: 0, cards: shuffle(M.ACTIONS), note: 'tight', fail: 0, eatT: 0, crab: { ...CENTER }, target: { ...CENTER }, shell: null, size: 0.72, grow: 0, fails: 0, nextT: 0, octo: { x: -560, y: -60, a: 0 }, shake: 0 };
  const sn = { stage: 'intro', year: 0, t: 0, crabs: [], food: [], foodIn: 1, saved: [null, null], sel: -1, kbd: false, wrong: [], picked: null, msg: '', msgT: 0, flakes: [] };
  let badges = [];
  try { badges = JSON.parse(localStorage.getItem('kidsci-kingcrab-badges') || '[]').filter((k) => BADGES.some((b) => b[0] === k)); } catch { badges = []; }
  let fresh = null, freshAnim = null, freshClue = null;
  function earn(id) {
    if (badges.includes(id)) return;
    badges.push(id); fresh = id; freshAnim = id; setTimeout(() => { freshAnim = null; }, 900);
    try { localStorage.setItem('kidsci-kingcrab-badges', JSON.stringify(badges)); } catch { /* 存不了也沒關係 */ }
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
  const VIEW = { x0: -400, x1: 400, y0: -300, y1: 300 };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = VIEW.x1 - VIEW.x0, h = VIEW.y1 - VIEW.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (VIEW.x0 + w / 2) * s, oy: ch / 2 - (VIEW.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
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
  /** 會上下動的手指提示（畫在螢幕座標，大小固定）。 */
  function hand(x, y) {
    if (reduce) return;
    const t = (time * 0.9) % 1; screen();
    ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '38px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText('👆', sx(x), sy(y) + 6 + t * 12); ctx.globalAlpha = 1; world();
  }
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  function lerpColor(a, b, t) { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], clamp(t, 0, 1)))).join(',')})`; }
  function segDist(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], u = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dy);
  }

  // ---------- 海底（從上面往下看） ----------
  const PEBBLES = Array.from({ length: 46 }, (_, i) => [((i * 197) % 860) - 430, ((i * 131) % 640) - 320, 4 + (i * 7) % 11, (i * 37) % 3]);
  const SNOWFLAKES = Array.from({ length: 34 }, (_, i) => ({ x: ((i * 173) % 820) - 410, y: ((i * 97) % 620) - 310, v: 6 + (i % 5) * 3 }));
  function seafloor() {
    screen();
    const g = ctx.createRadialGradient(cw * 0.45, ch * 0.3, 10, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.85);
    g.addColorStop(0, '#3d6f80'); g.addColorStop(0.55, '#24485d'); g.addColorStop(1, '#0e2236');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    for (const [x, y, r, k] of PEBBLES) { ctx.fillStyle = ['rgba(150,170,175,.22)', 'rgba(90,110,120,.3)', 'rgba(200,190,160,.16)'][k]; ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r, (x % 3) * 0.4, 0, 7); ctx.fill(); }
    // 水面透下來的光紋
    if (!reduce) {
      ctx.strokeStyle = 'rgba(190,240,255,.07)'; ctx.lineWidth = 6;
      for (let k = 0; k < 6; k++) { ctx.beginPath(); for (let x = -440; x <= 440; x += 20) ctx.lineTo(x, -280 + k * 110 + 14 * Math.sin(x * 0.02 + time * 0.8 + k)); ctx.stroke(); }
    }
    ctx.fillStyle = 'rgba(235,245,255,.5)';
    for (const p of SNOWFLAKES) { const y = ((p.y + time * p.v + 320) % 640) - 320; ctx.beginPath(); ctx.arc(p.x + Math.sin(time * 0.6 + p.y) * 6, y, 1.6, 0, 7); ctx.fill(); }
  }

  // ---------- 帝王蟹和真螃蟹（從上面看；belly＝翻過來看肚子） ----------
  function kingLegs() {
    const legs = [];
    for (const dir of [-1, 1]) legs.push({ dir, claw: true, big: dir > 0, pts: [[dir * 28, -40], [dir * 64, -80], [dir * 54, -122], [dir * 32, -146]] });
    for (let k = 0; k < 3; k++) for (const dir of [-1, 1]) {
      const b = [dir * 50, -24 + k * 21], p1 = [b[0] + dir * (96 - k * 6), b[1] - 44 + k * 30], p2 = [p1[0] + dir * 56, p1[1] + 40 + k * 18], p3 = [p2[0] + dir * 14, p2[1] + 44];
      legs.push({ dir, claw: false, pts: [b, p1, p2, p3] });
    }
    return legs;   // 順序：左螯、右螯、左 1、右 1、左 2、右 2、左 3、右 3
  }
  function trueLegs() {
    const legs = [];
    for (const dir of [-1, 1]) legs.push({ dir, claw: true, big: false, pts: [[dir * 40, -26], [dir * 74, -56], [dir * 64, -90], [dir * 44, -108]] });
    for (let k = 0; k < 4; k++) for (const dir of [-1, 1]) legs.push({ dir, claw: false, pts: [[dir * 60, -14 + k * 14], [dir * 112, -30 + k * 24], [dir * 146, -2 + k * 30], [dir * 154, 26 + k * 32]] });
    return legs;
  }
  const KLEGS = kingLegs(), TLEGS = trueLegs();
  function stretch(pts, k) { const b = pts[0]; return pts.map((p) => [b[0] + (p[0] - b[0]) * k, b[1] + (p[1] - b[1]) * k]); }
  function limb(pts, w, col, dark, spiky) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const pass of [0, 1]) for (let i = 0; i < pts.length - 1; i++) {
      const ww = w * (1 - i * 0.2); ctx.strokeStyle = pass ? col : dark; ctx.lineWidth = pass ? ww : ww + 4;
      ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); ctx.stroke();
    }
    if (spiky) { ctx.fillStyle = dark; for (let i = 0; i < pts.length - 2; i++) for (const u of [0.3, 0.65]) { ctx.beginPath(); ctx.arc(mix(pts[i][0], pts[i + 1][0], u), mix(pts[i][1], pts[i + 1][1], u), w * 0.17, 0, 7); ctx.fill(); } }
  }
  function pincer(p, q, size, col, dark) {
    const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(a);
    ctx.fillStyle = col; ctx.strokeStyle = dark; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, 0, size * 1.15, size * 0.72, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(size * 0.8, -size * 0.5); ctx.quadraticCurveTo(size * 2.2, -size * 0.75, size * 2.35, -size * 0.06); ctx.quadraticCurveTo(size * 1.6, -size * 0.22, size * 0.9, -size * 0.06); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(size * 0.8, size * 0.5); ctx.quadraticCurveTo(size * 2, size * 0.72, size * 2.1, size * 0.14); ctx.quadraticCurveTo(size * 1.5, size * 0.26, size * 0.9, size * 0.1); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function kingShellPath() {
    ctx.beginPath(); ctx.moveTo(0, -72);
    ctx.bezierCurveTo(22, -68, 52, -42, 62, -6); ctx.bezierCurveTo(70, 22, 54, 52, 0, 60);
    ctx.bezierCurveTo(-54, 52, -70, 22, -62, -6); ctx.bezierCurveTo(-52, -42, -22, -68, 0, -72); ctx.closePath();
  }
  const KSPIKES = [[0, -50], [-20, -30], [20, -30], [-38, -8], [38, -8], [0, -18], [-26, 12], [26, 12], [-46, 22], [46, 22], [-14, 32], [14, 32], [0, 46], [-34, 40], [34, 40]];
  function kingColors(o) {
    if (o.ghost) return { col: 'rgba(250,215,200,.42)', dark: 'rgba(255,236,226,.8)', hi: 'rgba(255,255,255,.18)', spike: 'rgba(255,240,230,.7)' };
    const h = o.soft === undefined ? 1 : 1 - o.soft;
    return { col: lerpColor('#f8b9a6', '#c9412f', h), dark: lerpColor('#c8806f', '#6e1f17', h), hi: lerpColor('#ffe2d6', '#ef7a5f', h), spike: lerpColor('#e99a86', '#8e2a1f', h) };
  }
  function drawKing(x, y, s, o = {}) {
    const c = kingColors(o), lk = o.lenK ?? 1;
    ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(s * (o.sw || 1), s * (o.sh || 1));
    if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
    if (o.belly) {
      const bc = '#f2d7bd', bd = '#a0624a';
      KLEGS.forEach((l) => { limb(stretch(l.pts, lk), l.claw ? (l.big ? 16 : 12) : 11, bc, bd, false); if (l.claw) pincer(l.pts[2], l.pts[3], l.big ? 15 : 11, bc, bd); });
      ctx.fillStyle = bc; ctx.strokeStyle = bd; ctx.lineWidth = 3; kingShellPath(); ctx.fill(); ctx.stroke();
      // 胸部的板子（左右對稱）
      ctx.fillStyle = '#e9c4a4'; for (const [px, py] of [[-22, -36], [22, -36], [-34, -12], [34, -12], [-38, 12], [38, 12]]) { ctx.beginPath(); ctx.ellipse(px, py, 13, 9, 0, 0, 7); ctx.fill(); }
      // 腹部：摺在身體下面、歪向一邊（左邊的板子大、右邊的小）
      ctx.fillStyle = '#e48d68'; ctx.strokeStyle = '#8e3d26'; ctx.lineWidth = 2.5;
      for (const [px, py, rx, ry, a] of [[-22, 4, 26, 19, -0.35], [-28, 30, 24, 16, -0.2], [-6, 44, 20, 13, 0.1], [14, 22, 11, 9, 0.3], [18, 4, 9, 8, 0.2]]) { ctx.beginPath(); ctx.ellipse(px, py, rx, ry, a, 0, 7); ctx.fill(); ctx.stroke(); }
      if (o.mid) { ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(0, 66); ctx.stroke(); ctx.setLineDash([]); }
      ctx.restore(); return;
    }
    KLEGS.forEach((l, i) => {
      const hot = o.tapped && o.tapped.includes(i);
      const pts = stretch(l.pts, lk);
      limb(pts, l.claw ? (l.big ? 17 : 12) : 12, hot ? '#ffd166' : c.col, c.dark, !o.ghost);
      if (l.claw) pincer(pts[2], pts[3], (l.big ? 16 : 11) * (0.6 + 0.4 * lk), hot ? '#ffd166' : c.col, c.dark);
    });
    // 觸角和眼睛
    ctx.strokeStyle = c.dark; ctx.lineWidth = 2;
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 6, -70); ctx.quadraticCurveTo(d * 30, -120, d * 22 + Math.sin(time * 2 + d) * 4, -170); ctx.stroke(); }
    for (const d of [-1, 1]) { ctx.fillStyle = c.col; ctx.beginPath(); ctx.ellipse(d * 11, -76, 5, 8, d * 0.3, 0, 7); ctx.fill(); ctx.fillStyle = o.ghost ? 'rgba(255,255,255,.6)' : '#151515'; ctx.beginPath(); ctx.arc(d * 12, -82, 4.2, 0, 7); ctx.fill(); }
    ctx.fillStyle = c.col; ctx.strokeStyle = c.dark; ctx.lineWidth = 3.5; kingShellPath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c.hi; ctx.beginPath(); ctx.ellipse(-16, -26, 20, 14, -0.5, 0, 7); ctx.fill();
    ctx.strokeStyle = c.dark; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-26, -6); ctx.quadraticCurveTo(0, 6, 26, -6); ctx.moveTo(0, 2); ctx.lineTo(0, 34); ctx.stroke();
    ctx.fillStyle = c.spike; for (const [px, py] of KSPIKES) { ctx.beginPath(); ctx.moveTo(px - 4.5, py + 4); ctx.lineTo(px, py - 6); ctx.lineTo(px + 4.5, py + 4); ctx.closePath(); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-5, -70); ctx.lineTo(0, -88); ctx.lineTo(5, -70); ctx.closePath(); ctx.fill();
    // 背後的裂縫（脫殼時從這裡退出來）
    if (o.crack > 0) {
      ctx.strokeStyle = o.ghost ? 'rgba(40,20,20,.7)' : '#2a0d08'; ctx.lineWidth = 3.4; ctx.beginPath();
      const n = 9, w = 50 * o.crack; for (let k = 0; k <= n; k++) { const px = -w + (2 * w * k) / n; ctx.lineTo(px, 50 - Math.abs(px) * 0.25 + (k % 2 ? 4 : -3)); } ctx.stroke();
    }
    ctx.restore();
  }
  function drawTrue(x, y, s, o = {}) {
    const col = '#3f86a8', dark = '#173f56', hi = '#79bcd7';
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.sw || 1), s * (o.sh || 1));
    if (o.belly) {
      const bc = '#eef0ea', bd = '#6d7f86';
      TLEGS.forEach((l) => { limb(l.pts, l.claw ? 12 : 9, bc, bd, false); if (l.claw) pincer(l.pts[2], l.pts[3], 11, bc, bd); });
      ctx.fillStyle = bc; ctx.strokeStyle = bd; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 80, 48, 0, 0, 7); ctx.fill(); ctx.stroke();
      // 腹部：窄窄的、左右一樣（對稱）
      ctx.fillStyle = '#dbe2dc'; ctx.strokeStyle = '#7b8b8f'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-15, -24); ctx.lineTo(15, -24); ctx.lineTo(22, 40); ctx.lineTo(-22, 40); ctx.closePath(); ctx.fill(); ctx.stroke();
      for (const yy of [-10, 4, 18, 30]) { ctx.beginPath(); ctx.moveTo(-17 - (yy + 24) * 0.08, yy); ctx.lineTo(17 + (yy + 24) * 0.08, yy); ctx.stroke(); }
      if (o.mid) { ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(40,60,70,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(0, 52); ctx.stroke(); ctx.setLineDash([]); }
      ctx.restore(); return;
    }
    TLEGS.forEach((l, i) => { const hot = o.count && i < o.count; limb(l.pts, l.claw ? 12 : 9, hot ? '#9be7ff' : col, dark, false); if (l.claw) pincer(l.pts[2], l.pts[3], 11, hot ? '#9be7ff' : col, dark); });
    ctx.fillStyle = col; ctx.strokeStyle = dark; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-82, -6);
    for (let k = 0; k <= 10; k++) { const a = Math.PI + (k / 10) * Math.PI; ctx.lineTo(Math.cos(a) * 82 + (k % 2 ? 0 : Math.cos(a) * 5), Math.sin(a) * 50 - (k % 2 ? 0 : 4)); }
    ctx.bezierCurveTo(80, 30, 40, 48, 0, 48); ctx.bezierCurveTo(-40, 48, -80, 30, -82, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = hi; ctx.beginPath(); ctx.ellipse(-24, -18, 24, 12, -0.3, 0, 7); ctx.fill();
    for (const d of [-1, 1]) { ctx.fillStyle = '#151515'; ctx.beginPath(); ctx.arc(d * 16, -50, 5, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  /** 放大鏡裡的 X 光：殼變透明，看得到鰓和藏在鰓室裡的第 5 對小腳。 */
  function drawXray(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = 'rgba(127,227,255,.8)'; ctx.lineWidth = 2.5; kingShellPath(); ctx.stroke();
    KLEGS.forEach((l) => { ctx.beginPath(); ctx.moveTo(...l.pts[0]); for (const p of l.pts.slice(1)) ctx.lineTo(...p); ctx.stroke(); });
    for (const d of [-1, 1]) {
      // 鰓：一片一片像羽毛
      ctx.strokeStyle = 'rgba(255,158,192,.85)'; ctx.lineWidth = 2;
      for (let k = 0; k < 8; k++) { const yy = -26 + k * 8; ctx.beginPath(); ctx.moveTo(d * 30, yy); ctx.lineTo(d * (52 - Math.abs(k - 3.5) * 2), yy + 3); ctx.stroke(); }
      // 第 5 對小腳：在鰓旁邊刷來刷去
      const w = reduce ? 0 : Math.sin(time * 7 + d) * 0.25;
      const pts = [[d * 22, 46], [d * 38, 36], [d * (44 + 6 * w), 16 + 10 * w]];
      limb(pts, 6, '#ffe58a', '#a8771c', false);
      ctx.strokeStyle = '#fff6c9'; ctx.lineWidth = 1.4; const tip = pts[2];
      for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.lineTo(tip[0] + d * 6 + k * 1.5, tip[1] - 7 + Math.abs(k)); ctx.stroke(); }
    }
    ctx.restore();
  }
  const XRAY_SPOTS = [-1, 1].map((d) => ({ x: KING.x + d * 42 * KING.s, y: KING.y + 26 * KING.s }));
  function hermit(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // 螺殼
    ctx.fillStyle = '#c99a63'; ctx.strokeStyle = '#6d4724'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(30, 10, 62, 54, 0.3, 0, 7); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); for (let a = 0; a < 14; a += 0.2) { const r = 50 - a * 3.4; ctx.lineTo(36 + Math.cos(a) * r, 8 + Math.sin(a) * r * 0.85); } ctx.stroke();
    // 寄居蟹的前半身
    const bob = reduce ? 0 : Math.sin(time * 2) * 3;
    for (const [px, py, k] of [[-20, -6, 0], [-22, 8, 1], [-18, 22, 2]]) limb([[px, py], [px - 40, py - 14 + k * 12], [px - 58, py + 12 + k * 8]], 8, '#e0603f', '#7a2614', false);
    limb([[-22, -16], [-52, -40 + bob], [-70, -30 + bob]], 11, '#e0603f', '#7a2614', false); pincer([-52, -40 + bob], [-70, -30 + bob], 12, '#e0603f', '#7a2614');
    ctx.fillStyle = '#e0603f'; ctx.strokeStyle = '#7a2614'; ctx.beginPath(); ctx.ellipse(-24, 0, 22, 18, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#151515'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(-40, d * 9 - 4, 4, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function octopus(x, y, a, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
    for (let k = 0; k < 8; k++) {
      const base = Math.PI * (0.55 + k * 0.128), wob = reduce ? 0 : Math.sin(time * 3 + k) * 0.35;
      ctx.strokeStyle = '#8f3463'; ctx.lineWidth = 14 - (k % 2) * 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-6, 0);
      const ex = Math.cos(base) * 110, ey = Math.sin(base) * 110, cx = Math.cos(base + 0.5 + wob) * 70, cy = Math.sin(base + 0.5 + wob) * 70;
      ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
      ctx.strokeStyle = '#c96a96'; ctx.lineWidth = 5; ctx.stroke();
    }
    ctx.fillStyle = '#b24f7e'; ctx.strokeStyle = '#6e2147'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(-12, 0, 42, 32, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d985ad'; ctx.beginPath(); ctx.ellipse(-22, -8, 16, 9, -0.3, 0, 7); ctx.fill();
    for (const d of [-1, 1]) { ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.ellipse(18, d * 14, 8, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#151515'; ctx.fillRect(16, d * 14 - 1.5, 7, 3); }
    ctx.restore();
  }
  function rocks(front) {
    const list = front ? [[318, 110, 92, 64, '#566270'], [372, 30, 70, 90, '#4b5664'], [214, 150, 58, 34, '#606c7a']] : [[300, -10, 110, 80, '#3e4855'], [200, 0, 60, 46, '#46505d']];
    for (const [x, y, rx, ry, col] of list) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0.2, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.ellipse(x - rx * 0.3, y - ry * 0.35, rx * 0.45, ry * 0.3, 0.2, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(80,160,110,.35)'; ctx.beginPath(); ctx.ellipse(x + rx * 0.2, y + ry * 0.5, rx * 0.4, ry * 0.18, 0, 0, 7); ctx.fill();
    }
  }

  // ---------- 1. 假螃蟹偵探 ----------
  function addClue(id) {
    if (det.clues.includes(id)) return;
    det.clues.push(id); ding(); freshClue = id; setTimeout(() => { freshClue = null; }, 900);
    renderPanel();
  }
  function tapLeg(i) {
    if (det.phase !== 'count' || det.tapped.includes(i) || i < 0 || i >= KLEGS.length) return;
    ac(); det.tapped.push(i); pop(500 + det.tapped.length * 70, 0.12);
    if (det.tapped.length === M.LEGS.kingSeen) { det.phase = 'compare'; det.trueN = 0; det.trueT = 0.6; }
    renderPanel();
  }
  function lensTo(x, y) {
    if (det.phase !== 'xray') return;
    det.lens.x = clamp(x, -380, 380); det.lens.y = clamp(y, -280, 280); det.lensMoved = true;
    if (!det.found) {
      const hit = XRAY_SPOTS.find((p) => Math.hypot(p.x - det.lens.x, p.y - det.lens.y) < 40);
      if (hit) { det.found = true; det.lens.x = hit.x; det.lens.y = hit.y; drag = null; addClue('hidden'); floatText(T('找到了！', 'Found them!'), hit.x, hit.y - 175); }
    }
  }
  function flipOver() {
    if (det.phase !== 'xray' || !det.found) return;
    ac(); det.phase = 'belly'; det.flip = 0; tone('sine', 300, 700, 0.35, 0.12); renderPanel();
  }
  function pickBelly(who) {
    if (det.phase !== 'belly' || det.flip < 1) return;
    ac(); det.belly = who;
    if (who === 'king') { det.phase = 'quiz'; addClue('belly'); }
    else { det.bellyWrong++; tone('square', 240, 140, 0.18, 0.12); renderPanel(); }
  }
  function answer(id) {
    if (det.phase !== 'quiz') return;
    ac(); det.quiz = id;
    if (M.relative(id).ok) { det.phase = 'family'; det.famT = 0; earn('detective'); ding(); setTimeout(ding, 260); floatText(T('破案！', 'Case solved!'), 0, -160); }
    else tone('square', 240, 140, 0.18, 0.12);
    renderPanel();
  }
  function stepDetect(dt) {
    if (det.phase === 'compare') {
      det.trueT -= dt;
      if (det.trueT <= 0 && det.trueN < M.LEGS.trueCrab) { det.trueN++; det.trueT = 0.2; pop(700 + det.trueN * 40, 0.08); }
      if (det.trueN >= M.LEGS.trueCrab && det.trueT <= -1.4) { det.phase = 'xray'; addClue('legs'); }
    }
    if (det.phase === 'belly' && det.flip < 1) { det.flip = Math.min(1, det.flip + dt * (reduce ? 10 : 1.3)); if (det.flip >= 1) renderPanel(); }
    if (det.phase === 'family') det.famT += dt;
  }
  function legBadges(legs, x, y, s, order, col) {
    order.forEach((i, n) => { const p = legs[i].pts[legs[i].claw ? 1 : 2], wx = x + p[0] * s, wy = y + p[1] * s - 18; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(wx, wy, 15, 0, 7); ctx.fill(); label(String(n + 1), wx, wy, { size: Math.max(12, 15 * cam.s * 1.6), color: '#1b1205', outline: 'rgba(255,255,255,.7)' }); });
  }
  function drawDetect() {
    seafloor();
    const ph = det.phase;
    if (ph === 'family' || ph === 'quiz') {
      if (ph === 'quiz') {
        drawKing(0, 20, 1.05, {});
        const b = reduce ? 0 : Math.sin(time * 3) * 6;
        ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(190, -170 + b, 40, 0, 7); ctx.fill();
        label('?', 190, -170 + b, { size: Math.max(26, 60 * cam.s), color: '#c2410c', outline: 'rgba(255,255,255,.4)' });
        label(T('我到底是誰的親戚？', 'Whose cousin am I?'), 0, 250, { size: 15 });
        return;
      }
      const k = clamp(det.famT / 1.2, 0, 1);
      ctx.globalAlpha = k; hermit(-200, 10, 1.3); ctx.globalAlpha = 1;
      drawKing(200, 10, 0.78, { alpha: clamp((det.famT - 0.8) / 1, 0, 1) });
      ctx.strokeStyle = `rgba(255,214,102,${clamp((det.famT - 0.4) / 1, 0, 1)})`; ctx.lineWidth = 6; ctx.setLineDash([14, 10]); ctx.lineDashOffset = reduce ? 0 : -time * 30;
      ctx.beginPath(); ctx.moveTo(-90, -120); ctx.quadraticCurveTo(0, -200, 90, -120); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(98, -110); ctx.lineTo(70, -116); ctx.lineTo(90, -138); ctx.fill();
      label(T('很久很久以前：寄居蟹', 'Long, long ago: hermit crab'), -210, 140, { size: 14, color: '#ffe2b0' });
      label(T('背著螺殼，肚子捲成一邊', 'Carries a shell, belly curled to one side'), -210, 165, { size: 12.5 });
      label(T('現在：帝王蟹', 'Today: king crab'), 200, 170, { size: 14, color: '#ffe2b0' });
      label(T('不背殼了，肚子還是歪一邊', 'No shell, but the belly is still lopsided'), 200, 195, { size: 12.5 });
      label(T('變成螃蟹的樣子', 'Grew a crab shape'), 0, -210, { size: 13, color: '#ffd166' });
      return;
    }
    const flipping = ph === 'belly';
    const f = flipping ? det.flip : 0, sh = flipping ? Math.max(0.04, Math.abs(Math.cos(f * Math.PI))) : 1, under = flipping && f > 0.5;
    drawTrue(TRUE.x, TRUE.y, TRUE.s, { count: ph === 'count' ? 0 : ph === 'compare' ? det.trueN : 10, belly: under, sh, mid: under && f >= 1 });
    drawKing(KING.x, KING.y, KING.s, { tapped: ph === 'count' || ph === 'compare' ? det.tapped : [], belly: under, sh, mid: under && f >= 1 });
    label(T('真螃蟹', 'True crab'), TRUE.x, TRUE.y + 170, { size: 15, color: '#bfeaff' });
    label(T('帝王蟹', 'King crab'), KING.x, KING.y + 222, { size: 15, color: '#ffc9b8' });
    if (ph === 'count' || ph === 'compare') {
      legBadges(KLEGS, KING.x, KING.y, KING.s, det.tapped, '#ffd166');
      if (ph === 'compare') legBadges(TLEGS, TRUE.x, TRUE.y, TRUE.s, Array.from({ length: det.trueN }, (_, i) => i), '#9be7ff');
      if (ph === 'count') { const next = KLEGS.findIndex((_, i) => !det.tapped.includes(i)); if (det.tapped.length < 2 && next >= 0) { const p = KLEGS[next].pts[2]; hand(KING.x + p[0] * KING.s, KING.y + p[1] * KING.s); } }
      label(T(`帝王蟹：${det.tapped.length} 隻`, `King crab: ${det.tapped.length}`), KING.x, -268, { size: 16, color: '#ffd166' });
      if (ph === 'compare') label(T(`真螃蟹：${det.trueN} 隻`, `True crab: ${det.trueN}`), TRUE.x, -268, { size: 16, color: '#9be7ff' });
    }
    if (ph === 'xray') {
      const { x, y } = det.lens, R = 86, Z = 1.8;
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.clip();
      ctx.fillStyle = '#04182a'; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
      ctx.translate(x, y); ctx.scale(Z, Z); ctx.translate(-x, -y);
      drawXray(KING.x, KING.y, KING.s);
      ctx.restore();
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + R * 0.72, y + R * 0.72); ctx.lineTo(x + R * 1.45, y + R * 1.45); ctx.stroke();
      ctx.strokeStyle = '#e3eef4'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke();
      if (det.found) { label(T('第 5 對小腳：幫鰓刷乾淨', '5th pair: gill brushes'), x, y + R + 24, { size: 14, color: '#ffe58a' }); }
      else {
        if (!det.lensMoved) hand(x, y + 30);
        label(T('拖動放大鏡', 'Drag the magnifier'), x, y + R + 30, { size: 13.5 });
        if (!reduce) for (const p of XRAY_SPOTS) { ctx.strokeStyle = `rgba(255,229,138,${0.25 + 0.25 * Math.sin(time * 4)})`; ctx.lineWidth = 3; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.arc(p.x, p.y, 26, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      }
    }
    if (ph === 'belly' && det.flip >= 1) {
      label(det.belly === 'true' ? T('左右一樣 ✓', 'Same on both sides ✓') : T('哪一個歪一邊？', 'Which one is lopsided?'), TRUE.x, -150, { size: 14, color: '#bfeaff' });
      label(T('點一下肚子', 'Tap a belly'), KING.x, -170, { size: 14, color: '#ffd166' });
    }
  }

  // ---------- 1b. 脫殼大冒險 ----------
  const baseSize = () => 0.8 * M.sizeAfter(mo.molts);
  const newSize = () => 0.8 * M.sizeAfter(mo.molts + 1);
  function startMolt() { det.phase = 'molt'; Object.assign(mo, { done: 0, act: null, pump: 0, pull: 0, hard: 0, danger: 0, cards: shuffle(M.ACTIONS), note: 'tight', eatT: 0, crab: { ...CENTER }, target: { ...CENTER }, shell: null, grow: 0, nextT: 0 }); renderPanel(); }
  function moltAction(a) {
    if (det.phase !== 'molt' || mo.eatT > 0 || mo.nextT > 0 || !M.ACTIONS.includes(a)) return;
    if (mo.act && !(mo.act === 'wait' && a === 'roam')) return;
    ac();
    const r = M.moltCheck(mo.done, a);
    if (r === 'ok') {
      mo.act = a; mo.note = a; pop(620, 0.1);
      if (a === 'hide') mo.target = { ...HIDE };
    } else if (r === 'eaten') {
      if (a === 'roam') mo.target = { x: mo.crab.x - 140, y: mo.crab.y - 60 };
      startEat();
    } else { mo.note = r; mo.fail = 1; tone('square', 240, 140, 0.18, 0.12); if (!reduce) shake = 0.15; }
    renderPanel();
  }
  function pump() {
    if (mo.act !== 'swell') return;
    ac(); mo.pump++; tone('sine', 240 + mo.pump * 60, 140 + mo.pump * 40, 0.18, 0.14);
    floatText('💧', mo.crab.x + rnd(-60, 60), mo.crab.y - 90);
    if (mo.pump >= M.PUMPS) { mo.done = 1; mo.act = null; mo.note = 'cracked'; burst('highpass', 2400, 700, 0.2, 0.35); if (!reduce) shake = 0.2; }
    renderPanel();
  }
  function pull() {
    if (mo.act !== 'backout') return;
    ac(); mo.pull = Math.min(1, mo.pull + 1 / M.PULLS + 1e-9); burst('bandpass', 900, 500, 0.15, 0.2, 0, 2);
    if (mo.pull >= 1) {
      mo.done = 2; mo.act = null; mo.note = 'out'; mo.danger = 0; mo.grow = 0;
      mo.shell = { x: CENTER.x, y: CENTER.y, s: baseSize() };
      mo.crab = { x: CENTER.x + BACK * baseSize(), y: CENTER.y }; mo.target = { ...mo.crab };
      ding();
    }
    renderPanel();
  }
  function startEat() {
    mo.eatT = 1.8; mo.act = null; mo.note = 'eaten'; mo.fails++;
    tone('sawtooth', 300, 80, 0.5, 0.16); burst('lowpass', 800, 100, 0.6, 0.4);
    if (!reduce) shake = 0.3; try { if (!reduce) navigator.vibrate?.(120); } catch { /* 沒有震動也沒關係 */ }
  }
  function resetMolt(note) {
    Object.assign(mo, { done: 0, act: null, pump: 0, pull: 0, hard: 0, danger: 0, cards: shuffle(M.ACTIONS), note, eatT: 0, shell: null, grow: 0, nextT: 0 });
    mo.crab = note === 'again' ? { x: CENTER.x, y: 420 } : { ...mo.crab }; mo.target = { ...CENTER };
    renderPanel();
  }
  function finishMolt() {
    mo.done = 4; mo.act = null; mo.molts++; mo.grow = 0; mo.hard = 1;
    ding(); setTimeout(ding, 220); floatText(T('長大一圈！', 'One size bigger!'), mo.crab.x - 120, mo.crab.y - 80);
    if (mo.molts >= M.MOLTS) { det.phase = 'grown'; earn('molt'); mo.note = 'grown'; mo.shell = null; mo.target = { x: -60, y: 14 }; }
    else { mo.note = 'grew'; mo.nextT = 2.4; }
    renderPanel();
  }
  function stepMolt(dt) {
    mo.fail = Math.max(0, mo.fail - dt * 2);
    const k = 1 - Math.exp(-dt * (mo.note === 'eaten' ? 2.5 : 3));
    mo.crab.x += (mo.target.x - mo.crab.x) * k; mo.crab.y += (mo.target.y - mo.crab.y) * k;
    if (mo.act === 'hide' && Math.hypot(mo.crab.x - HIDE.x, mo.crab.y - HIDE.y) < 8) { mo.done = 3; mo.act = null; mo.note = 'hidden'; pop(700, 0.1); renderPanel(); }
    if (mo.act === 'wait') { mo.hard = Math.min(1, mo.hard + dt / M.HARDEN); if (mo.hard >= 1) finishMolt(); }
    if (mo.done >= 2 && mo.done < 4 && mo.grow < 1) mo.grow = Math.min(1, mo.grow + dt * 1.1);
    if (mo.done === 2 && mo.act !== 'hide' && mo.eatT <= 0 && det.phase === 'molt') { mo.danger += dt; if (mo.danger >= M.DANGER) { startEat(); renderPanel(); } }
    if (mo.eatT > 0) { mo.eatT -= dt; if (mo.eatT <= 0) resetMolt('again'); }
    if (mo.nextT > 0) { mo.nextT -= dt; if (mo.nextT <= 0) { resetMolt('tight2'); } }
    // 章魚：平常躲在左上角；新殼軟軟的露在外面時游過來；躲好時游到石頭旁邊又走開
    const o = mo.octo; let tx = -380 + Math.sin(time * 0.5) * 16, ty = -250 + Math.cos(time * 0.4) * 12;
    if (mo.eatT > 0) { tx = mo.crab.x; ty = mo.crab.y; }
    else if (mo.done === 2 && det.phase === 'molt') { const u = clamp(mo.danger / M.DANGER, 0, 1); tx = mix(-380, mo.crab.x - 30, u * u); ty = mix(-250, mo.crab.y - 40, u * u); }
    else if (mo.done === 3) { tx = 120 + Math.sin(time * 0.8) * 40; ty = -60 + Math.cos(time * 0.6) * 30; }
    const ko = 1 - Math.exp(-dt * (mo.eatT > 0 ? 6 : 1.6));
    const nx = o.x + (tx - o.x) * ko, ny = o.y + (ty - o.y) * ko;
    if (Math.hypot(nx - o.x, ny - o.y) > 0.3) o.a = Math.atan2(ny - o.y, nx - o.x);
    o.x = nx; o.y = ny;
  }
  function drawMolt() {
    seafloor();
    rocks(false);
    const soft = mo.done >= 2 && mo.done < 4 ? 1 - mo.hard : 0;
    if (mo.shell) drawKing(mo.shell.x, mo.shell.y, mo.shell.s, { rot: ROT, ghost: true, crack: 1, alpha: mo.nextT > 0 ? clamp(mo.nextT / 2.4, 0, 1) : 1 });
    const eatenGone = mo.eatT > 0 && mo.eatT < 1.3;
    const sz = mo.done >= 2 && mo.done < 4 ? mix(baseSize(), newSize(), ease(mo.grow)) : baseSize();
    if (mo.act === 'backout') {
      // 新的軟蟹從舊殼背後慢慢退出來
      const u = ease(mo.pull);
      drawKing(CENTER.x + BACK * baseSize() * u, CENTER.y, baseSize(), { rot: ROT, soft: 1, lenK: 0.45 + 0.55 * u });
      drawKing(CENTER.x, CENTER.y, baseSize(), { rot: ROT, crack: 1, alpha: 0.92 });
    } else if (!eatenGone) {
      const pulse = mo.act === 'swell' ? 1 + 0.05 * (mo.pump / M.PUMPS) + (reduce ? 0 : 0.025 * Math.sin(time * 12)) : 1;
      const crack = mo.done >= 1 && mo.done < 2 ? 1 : mo.act === 'swell' ? (mo.pump / M.PUMPS) * 0.7 : 0;
      drawKing(mo.crab.x, mo.crab.y, sz, { rot: ROT, soft, crack, sw: pulse, sh: pulse });
    }
    rocks(true);
    octopus(mo.octo.x, mo.octo.y, mo.octo.a, mo.eatT > 0 ? 1.05 : mo.done === 2 ? 0.85 : 0.7);
    // 標示
    if (mo.shell && mo.nextT <= 0) label(T('脫下來的舊殼', 'The old shell'), mo.shell.x, mo.shell.y, { size: 13.5, color: '#ffe2d6' });
    let status = '';
    if (soft > 0.05 && !eatenGone) status = mo.done === 3 ? T('🪨 躲好了，新殼慢慢變硬', '🪨 Hidden, the shell is hardening') : T('🍮 新殼軟軟的！', '🍮 The new shell is soft!');
    if (mo.done === 2 && mo.act !== 'hide' && mo.eatT <= 0) { status = T('⚠️ 章魚來了！新殼還軟軟的', '⚠️ Octopus coming! The shell is still soft'); label('⚠️', mo.octo.x + 30, mo.octo.y - 60, { size: 22 }); }
    if (mo.done === 1 && !mo.act) status = T('💥 舊殼的背後裂開了', '💥 The old shell split at the back');
    if (mo.act === 'swell') status = T('💧 吸水、膨脹……', '💧 Gulping water, swelling…');
    if (mo.act === 'backout') status = T('🔙 往右邊（身體後面）退出來', '🔙 Backing out to the right (its rear)');
    if (mo.act === 'swell' || mo.act === 'backout') hand(mo.crab.x + 60, mo.crab.y + 20);
    if (det.phase === 'grown') {
      const h = 2 * 214 * sz, lx = mo.crab.x + 200 * sz;
      ctx.strokeStyle = 'rgba(255,214,102,.85)'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.moveTo(lx, mo.crab.y - h / 2); ctx.lineTo(lx, mo.crab.y + h / 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255,214,102,.85)'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(lx, mo.crab.y + d * h / 2); ctx.lineTo(lx - 9, mo.crab.y + d * (h / 2 - 14)); ctx.lineTo(lx + 9, mo.crab.y + d * (h / 2 - 14)); ctx.fill(); }
      label(T('腳張開', 'Leg span'), lx + 14, mo.crab.y - 14, { size: 15, color: '#ffd166', align: 'left' });
      label(T('真的最大大約 1.5 公尺', 'real ones: up to ~1.5 m'), lx + 14, mo.crab.y + 12, { size: 13.5, color: '#fff3d6', align: 'left' });
    }
    label(T(`長大了 ${mo.molts} / ${M.MOLTS} 次`, `Grown ${mo.molts} / ${M.MOLTS} times`), 0, -276, { size: 15, color: '#fff3d6' });
    if (status) label(status, 0, -276 + 24 / cam.s, { size: 14.5, color: '#ffd1c4' });
  }

  // ---------- 2. 百億雪蟹去哪裡了 ----------
  const FLOOR = 112, ROWS = [{ y: 162, sc: 1.2 }, { y: 262, sc: 1.45 }];   // 海底從 y=112 開始；後排和前排的雪蟹
  function startRound(year) {
    ac();
    Object.assign(sn, { stage: 'play', year, t: 0, foodIn: 0.4, sel: -1, msgT: 0 });
    sn.crabs = Array.from({ length: M.SNOW.CRABS }, (_, i) => { const row = ROWS[i < 5 ? 0 : 1], x = i < 5 ? -250 + i * 140 : -300 + (i - 5) * 152; return { e: M.SNOW.START, alive: true, x, hx: x, y: row.y, sc: row.sc, ph: rnd(6.28), munch: 0, fade: 0 }; });
    sn.food = [[-180, 0], [40, 1], [250, 0]].map(([x, r]) => ({ x, y: ROWS[r].y + 4, ly: ROWS[r].y + 4, vy: 0, landed: true, to: -1, ft: 0, kind: 0 }));
    pop(520, 0.1); renderPanel();
  }
  function feed(i) {
    if (sn.stage !== 'play') return;
    const c = sn.crabs[i]; if (!c || !c.alive) return;
    ac(); sn.sel = i;
    const free = sn.food.filter((f) => f.landed && f.to < 0);
    if (!free.length) { sn.msg = 'noFood'; sn.msgT = 2; tone('sine', 300, 240, 0.12, 0.08); return; }
    if (c.e > 0.92) { sn.msg = 'full'; sn.msgT = 1.6; tone('sine', 520, 420, 0.1, 0.06); return; }
    const f = free.reduce((a, b) => (Math.abs(b.x - c.x) < Math.abs(a.x - c.x) ? b : a));
    f.to = i; f.ft = 0; f.fx = f.x; f.fy = f.y;
  }
  function endRound() {
    const alive = sn.crabs.filter((c) => c.alive).length;
    sn.saved[sn.year] = alive; sn.food = [];
    if (sn.year === 0) { sn.stage = 'between'; if (alive >= M.SNOW.GOAL) { earn('cold'); ding(); } else tone('sine', 400, 300, 0.3, 0.12); }
    else { sn.stage = 'case'; sn.wrong = []; sn.picked = null; tone('sine', 330, 200, 0.5, 0.14); }
    renderPanel();
  }
  function pickSuspect(id) {
    if (sn.stage !== 'case') return;
    ac(); sn.picked = id;
    if (M.suspect(id).ok) { sn.stage = 'solved'; earn('solved'); ding(); setTimeout(ding, 240); floatText(T('破案！', 'Case solved!'), 0, -120); }
    else { if (!sn.wrong.includes(id)) sn.wrong.push(id); tone('square', 240, 140, 0.18, 0.12); }
    renderPanel();
  }
  function stepSnow(dt) {
    const warmT = sn.year === 1 && sn.stage !== 'intro' ? 1 : 0;
    sn.warm = (sn.warm ?? 0) + (warmT - (sn.warm ?? 0)) * Math.min(1, dt * 1.5);
    sn.msgT = Math.max(0, sn.msgT - dt);
    for (const c of sn.crabs) { c.ph += dt; c.munch = Math.max(0, c.munch - dt); if (!c.alive) c.fade = Math.min(1, c.fade + dt); else c.x = c.hx + Math.sin(c.ph * 0.7) * 10; }
    if (sn.stage !== 'play') return;
    const temp = M.YEARS[sn.year].temp;
    sn.t += dt;
    const died = M.snowStep(sn.crabs, dt, temp);
    if (died.length) { tone('sine', 360, 160, 0.5, 0.1); if (sn.sel >= 0 && !sn.crabs[sn.sel].alive) sn.sel = -1; }
    sn.foodIn -= dt;
    if (sn.foodIn <= 0) { sn.foodIn += M.SNOW.FOOD_EVERY; if (sn.food.length < M.SNOW.FOOD_MAX) { const ly = ROWS[Math.random() < 0.5 ? 0 : 1].y + 4 + rnd(-6, 6); sn.food.push({ x: rnd(-330, 330), y: -180, ly, vy: rnd(150, 180), landed: false, to: -1, ft: 0, kind: Math.random() < 0.5 ? 0 : 1 }); } }
    for (const f of sn.food) {
      if (f.to >= 0) { f.ft += dt / 0.35; const c = sn.crabs[f.to]; f.x = mix(f.fx, c.x, Math.min(1, f.ft)); f.y = mix(f.fy, c.y - 26 * c.sc, Math.min(1, f.ft)) - Math.sin(Math.min(1, f.ft) * Math.PI) * 50; if (f.ft >= 1) { f.gone = true; if (M.feedCrab(c)) { c.munch = 0.6; pop(780, 0.08); } } }
      else if (!f.landed) { f.y += f.vy * dt; f.x += Math.sin(time * 2 + f.vy) * 12 * dt; if (f.y >= f.ly) { f.y = f.ly; f.landed = true; } }
    }
    sn.food = sn.food.filter((f) => !f.gone);
    if (sn.t >= M.SNOW.ROUND) endRound();
  }
  function snowCrab(c, i) {
    const y = c.y - 22 * c.sc, dead = !c.alive, k = c.fade;
    ctx.save(); ctx.translate(c.x, y + (dead ? 8 * k * c.sc : 0)); ctx.scale(c.sc, c.sc * (dead ? 1 - 0.3 * k : 1));
    const hungry = c.alive && c.e < 0.3;
    const col = dead ? '#8d9196' : hungry ? lerpColor('#c99a7a', '#e7894f', c.e / 0.3) : '#e7894f', dark = dead ? '#55595e' : '#7d3a17';
    const step = dead || reduce ? 0 : Math.sin(c.ph * 6) * 2;
    for (const d of [-1, 1]) for (let k2 = 0; k2 < 4; k2++) {
      const bx = d * (8 + k2 * 6), kx = d * (30 + k2 * 9), tx = d * (40 + k2 * 11);
      limb([[bx, 2], [kx, dead ? 6 : -16 - k2 * 2 + (k2 % 2 ? step : -step)], [tx, dead ? 18 : 22]], 4.5, col, dark, false);
    }
    for (const d of [-1, 1]) { limb([[d * 14, -2], [d * 26, -14], [d * 20, -24]], 5, col, dark, false); }
    ctx.fillStyle = col; ctx.strokeStyle = dark; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, 24, 16, 0, Math.PI, 0); ctx.lineTo(24, 2); ctx.quadraticCurveTo(0, 10, -24, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dead ? '#55595e' : '#151515'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * 6, -18, 3, 0, 7); ctx.fill(); }
    if (c.munch > 0) { ctx.fillStyle = '#ffe58a'; ctx.beginPath(); ctx.arc(0, -4 + Math.sin(c.munch * 30) * 2, 4, 0, 7); ctx.fill(); }
    ctx.restore();
    if (c.alive) {
      const bw = 50, bx = c.x - bw / 2, by = y - 36 * c.sc - 10;
      ctx.fillStyle = 'rgba(4,16,28,.75)'; ctx.beginPath(); ctx.roundRect(bx - 2, by - 2, bw + 4, 11, 5); ctx.fill();
      ctx.fillStyle = c.e > 0.55 ? '#7ee081' : c.e > 0.3 ? '#ffd166' : '#ff6b5a'; ctx.beginPath(); ctx.roundRect(bx, by, Math.max(2, bw * c.e), 7, 4); ctx.fill();
      if (hungry && !reduce && Math.sin(time * 8) > -0.2) label('!', c.x, by - 16, { size: 18, color: '#ff6b5a' });
      if (sn.kbd && sn.sel === i) { ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(c.x, y, 56 * c.sc, 36 * c.sc, 0, 0, 7); ctx.stroke(); }
    } else label(T('餓壞了', 'Starved'), c.x, y - 26 * c.sc, { size: 12.5, color: '#dfe5ea' });
  }
  function drawSnow() {
    const w = sn.warm ?? 0, Y = M.YEARS[sn.year];
    screen();
    const g = ctx.createLinearGradient(0, sy(-300), 0, sy(300));
    g.addColorStop(0, lerpColor('#2b8fbf', '#3d9a8e', w)); g.addColorStop(0.55, lerpColor('#145083', '#1f5f63', w)); g.addColorStop(1, lerpColor('#0a2645', '#123a3c', w));
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 天空和水面
    ctx.fillStyle = lerpColor('#b8c8d6', '#f2c58f', w); ctx.fillRect(-2000, -2000, 4000, 1740);
    if (w > 0.02) { ctx.globalAlpha = w; ctx.fillStyle = '#ffd95a'; ctx.beginPath(); ctx.arc(300, -290, 24, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let x = -1200; x <= 1200; x += 14) ctx.lineTo(x, -260 + 2 * Math.sin(x * 0.04 + time * 2)); ctx.stroke();
    if (w < 0.98) {
      ctx.globalAlpha = 1 - w;
      for (const [x, wd] of [[-360, 120], [-190, 150], [-10, 110], [150, 170], [340, 130]]) {
        ctx.fillStyle = '#f4fbff'; ctx.beginPath(); ctx.roundRect(x - wd / 2, -272, wd, 22, 6); ctx.fill();
        ctx.fillStyle = 'rgba(140,200,120,.75)'; ctx.fillRect(x - wd / 2 + 6, -251, wd - 12, 5);   // 冰底下的藻類
      }
      ctx.globalAlpha = 1;
    }
    // 冷水池
    if (w < 0.98) {
      ctx.globalAlpha = 1 - w;
      const cg = ctx.createLinearGradient(0, FLOOR - 70, 0, FLOOR); cg.addColorStop(0, 'rgba(150,215,255,0)'); cg.addColorStop(1, 'rgba(150,215,255,.42)');
      ctx.fillStyle = cg; ctx.fillRect(-2000, FLOOR - 70, 4000, 70);
      ctx.globalAlpha = 1;
    }
    // 海底泥地（後面亮、前面暗）
    const mg = ctx.createLinearGradient(0, FLOOR, 0, 300); mg.addColorStop(0, '#6f6450'); mg.addColorStop(1, '#3f382c');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.moveTo(-2000, 900); for (let x = -900; x <= 900; x += 30) ctx.lineTo(x, FLOOR + 4 * Math.sin(x * 0.03)); ctx.lineTo(2000, 900); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.06)'; for (const [x, y] of [[-300, 190], [-120, 214], [90, 182], [260, 206], [-220, 290], [150, 292]]) { ctx.beginPath(); ctx.ellipse(x, y, 46, 8, 0, 0, 7); ctx.fill(); }
    if (w < 0.98) {
      ctx.globalAlpha = (1 - w) * 0.9; ctx.fillStyle = 'rgba(150,215,255,.16)'; ctx.fillRect(-2000, FLOOR, 4000, 400);
      label(T('❄️ 冷水池：低於 2°C 的海底冷水', '❄️ Cold pool: seafloor water below 2°C'), 40, FLOOR - 40, { size: 14, color: '#e2f6ff' });
      ctx.globalAlpha = 1;
    }
    // 溫度計
    const tx = -372, top = -196, bot = 20, temp = mix(M.YEARS[0].temp, M.YEARS[1].temp, w), fillTo = mix(bot, top, clamp((temp + 1) / 5, 0, 1));
    ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.beginPath(); ctx.roundRect(tx - 11, top - 10, 22, bot - top + 20, 11); ctx.fill(); ctx.beginPath(); ctx.arc(tx, bot + 18, 20, 0, 7); ctx.fill();
    const tc = lerpColor('#3fa9de', '#ff6b4a', w); ctx.fillStyle = tc; ctx.beginPath(); ctx.arc(tx, bot + 18, 14, 0, 7); ctx.fill(); ctx.fillRect(tx - 5, fillTo, 10, bot + 18 - fillTo);
    label(T(`海底大約 ${Math.round(temp)}°C`, `Seafloor about ${Math.round(temp)}°C`), tx - 10, top - 28, { size: 13.5, align: 'left', color: '#ffffff' });
    // 食物
    for (const f of sn.food) {
      ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1.4, 1.4);
      if (f.kind) { ctx.strokeStyle = '#ff9fb2'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-3, -8 + Math.sin(time * 6) * 3, 3, 0); ctx.quadraticCurveTo(7, 6, 11, -2); ctx.stroke(); }
      else { ctx.fillStyle = '#f6e3b4'; ctx.strokeStyle = '#9a7a45'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 10, 7, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(6, -2); ctx.stroke(); }
      if (f.landed && f.to < 0 && !reduce) { ctx.strokeStyle = `rgba(255,240,160,${0.35 + 0.3 * Math.sin(time * 5 + f.x)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 16, 0, 7); ctx.stroke(); }
      ctx.restore();
    }
    sn.crabs.forEach((c, i) => { if (i < 5) snowCrab(c, i); });
    sn.crabs.forEach((c, i) => { if (i >= 5) snowCrab(c, i); });
    if (sn.stage === 'play') {
      const left = Math.max(0, Math.ceil(M.SNOW.ROUND - sn.t));
      label(`${Y.year} · ${sn.year ? T('熱浪年', 'Heatwave year') : T('冷水年', 'Cold year')} · ⏱ ${left}`, 0, -226, { size: 16, color: '#fff3d6' });
      if (sn.t < 3 && !reduce) { const c = sn.crabs[7]; hand(c.x, c.y - 10); }
      if (sn.msgT > 0) label(sn.msg === 'noFood' ? T('等食物掉下來……', 'Wait for food to fall…') : T('牠吃飽了，餵別隻', 'This one is full, feed another'), 0, 20, { size: 15, color: '#ffe58a' });
    } else if (!sn.crabs.length) {
      label(T('白令海的海底', 'The Bering Sea floor'), 0, 0, { size: 18, color: '#fff3d6' });
    }
  }

  // ---------- 版面 ----------
  const CLUE_TXT = { legs: ['🦵', ['只看得到 8 隻腳', 'Only 8 legs show']], hidden: ['🔦', ['2 隻小腳藏在殼裡', '2 tiny legs hidden inside']], belly: ['↪️', ['肚子歪一邊', 'Lopsided belly']] };
  function detectTalk() {
    switch (det.phase) {
      case 'count': return T(`牠叫帝王蟹，可是科學家說牠是「<b>假螃蟹</b>」！當偵探找線索吧：<b>點帝王蟹的腳</b>，數數看有幾隻（大螯也算）。${det.tapped.length ? `已經數了 <b>${det.tapped.length}</b> 隻。` : ''}`, `It is called a king crab, but scientists say it is a <b>fake crab</b>! Be a detective: <b>tap the king crab's legs</b> to count them (claws count too).${det.tapped.length ? ` Counted <b>${det.tapped.length}</b> so far.` : ''}`);
      case 'compare': return T('帝王蟹看得到 <b>8 隻腳</b>。旁邊的真螃蟹呢？一起數……', 'The king crab shows <b>8 legs</b>. What about the true crab next to it? Count along…');
      case 'xray': return det.found
        ? T('找到了！第 5 對腳<b>小小的，藏在殼裡的鰓旁邊</b>，像牙刷一樣幫鰓刷乾淨。下一個線索要把牠們<b>翻過來</b>看！', 'Found them! The 5th pair is <b>tiny and tucked inside the shell next to the gills</b>, brushing them clean like toothbrushes. For the next clue, <b>flip them over</b>!')
        : T('真螃蟹有 <b>10 隻腳</b>，帝王蟹少了 2 隻！<b>拖動放大鏡</b>，照照帝王蟹殼的<b>後面兩側</b>，找找看少掉的腳。', 'The true crab has <b>10 legs</b>, the king crab is missing 2! <b>Drag the magnifier</b> over the <b>back sides</b> of the king crab\'s shell to find them.');
      case 'belly': return det.flip < 1 ? T('翻過來……', 'Flipping over…') : det.bellyWrong && det.belly === 'true'
        ? T('這個肚子<b>左右一樣</b>、很整齊，這是真螃蟹的肚子。看看另一隻！', 'This belly is <b>the same on both sides</b>, neat and tidy. That is a true crab. Look at the other one!')
        : T('翻過來了！哪一隻的<b>肚子歪一邊</b>、左右不一樣？點點看。', 'Flipped! Whose <b>belly is lopsided</b>, different on the left and right? Tap it.');
      case 'quiz': return det.quiz && !M.relative(det.quiz).ok ? L(REL[det.quiz][2]) : T('三個線索都到手了：<b>8 隻腳、藏起來的小腳、歪一邊的肚子</b>。帝王蟹其實是誰的親戚？', 'All three clues found: <b>8 legs, hidden tiny legs, a lopsided belly</b>. Whose cousin is the king crab really?');
      default: return T('答對了！帝王蟹是<b>寄居蟹的親戚</b>。很久很久以前，牠的祖先背著螺殼過日子，肚子捲成一邊；後來不背殼了，身體變得像螃蟹，可是<b>歪肚子留了下來</b>。', 'Correct! The king crab is a <b>cousin of hermit crabs</b>. Long, long ago its ancestors lived in snail shells with their bellies curled to one side. Later they gave up the shell and grew a crab shape, but <b>the lopsided belly stayed</b>.');
    }
  }
  const MOLT_TALK = {
    tight: ['帝王蟹長大了，可是盔甲<b>不會跟著長大</b>！舊殼底下已經長好一層<b>軟軟的新殼</b>。照順序幫牠脫殼：第一步是什麼？', 'The king crab has grown, but its armour <b>cannot grow with it</b>! A <b>soft new shell</b> has already formed underneath. Help it molt in the right order: what is the first step?'],
    tight2: ['又吃又長，殼<b>又變緊了</b>！再脫一次殼吧。（卡片換位置了喔）', 'Eating and growing, and the shell is <b>tight again</b>! Time for another molt. (The cards have moved!)'],
    again: ['再試一次！記得：剛脫完殼的帝王蟹軟軟的，<b>先躲好、再等殼變硬</b>。', 'Try again! Remember: a freshly molted king crab is soft, so <b>hide first, then wait for the shell to harden</b>.'],
    notCracked: ['舊殼還緊緊包著，<b>沒有裂縫</b>，退不出來！先想辦法把舊殼撐開。', 'The old shell is still wrapped tight with <b>no crack</b>, so it cannot get out! Find a way to stretch it open first.'],
    tooTight: ['牠還穿著舊殼，身體被卡得緊緊的，這樣<b>長不大</b>。先把舊殼脫掉！', 'It is still wearing the old shell and is squeezed tight, so it <b>cannot grow</b>. Get out of the old shell first!'],
    already: ['這一步已經做過了，想想<b>下一步</b>是什麼？', 'That step is done already. What comes <b>next</b>?'],
    swell: ['帝王蟹會<b>喝進很多海水</b>，讓身體膨脹，把舊殼從背後撐開。快按！', 'The king crab <b>gulps lots of seawater</b> to swell up and push the old shell open at the back. Tap fast!'],
    cracked: ['啪！舊殼的<b>背後裂開</b>了。下一步呢？', 'Crack! The old shell has <b>split at the back</b>. What next?'],
    backout: ['從裂縫<b>往後退</b>！八隻腳、大螯，連眼睛和觸角的外殼都要整個抽出來。', '<b>Back out</b> through the crack! All eight legs and the claws, even the coverings of the eyes and feelers, have to slide out.'],
    out: ['出來了，還一下子<b>吸水變大</b>！可是新殼<b>軟得像果凍</b>……章魚游過來了，快選下一步！', 'Out it comes, and it quickly <b>swells bigger with water</b>! But the new shell is <b>as soft as jelly</b>… An octopus is coming, pick the next step fast!'],
    hide: ['快爬進石頭縫……', 'Scuttle into the rocks…'],
    hidden: ['躲好了，章魚抓不到。接下來要做什麼？', 'Hidden, the octopus cannot reach. What now?'],
    wait: ['新殼慢慢變硬。真的帝王蟹要等<b>好幾天</b>，這段時間最危險，<b>忍住別出去</b>！', 'The new shell slowly hardens. A real king crab waits <b>several days</b>. This is the most dangerous time, so <b>stay put</b>!'],
    eaten: ['<b>哎呀，被章魚吃掉了！</b>剛脫完殼的帝王蟹軟軟的，像沒穿盔甲。', '<b>Oh no, the octopus ate it!</b> A freshly molted king crab is soft, like a knight without armour.'],
    grew: ['長大一圈了！留在原地的空殼，連腳、眼睛的形狀都有，是帝王蟹<b>脫下來的整套盔甲</b>。', 'One size bigger! The empty shell left behind even has the shape of the legs and eyes: a <b>whole suit of armour</b>.'],
    grown: ['脫了三次殼，長成大帝王蟹了！真的紅帝王蟹腳張開最大<b>大約 1.5 公尺</b>。小時候一年可以脫好幾次殼，越大脫得越少。下一關到白令海，看看牠的鄰居<b>雪蟹</b>！', 'Three molts and it is a big king crab! A real red king crab can have a leg span of up to <b>about 1.5 metres</b>. Young ones molt several times a year, big ones less often. Next, visit its neighbour the <b>snow crab</b> in the Bering Sea!'],
  };
  function snowTalk() {
    const Y = M.YEARS[sn.year];
    switch (sn.stage) {
      case 'intro': return T('這是阿拉斯加旁邊的<b>白令海</b>海底，住著帝王蟹的鄰居<b>雪蟹</b>。雪蟹最愛冰冰的水！海冰融化後，會在海底留下一池<b>冷水池</b>。', 'This is the floor of the <b>Bering Sea</b> by Alaska, home of the king crab\'s neighbour, the <b>snow crab</b>. Snow crabs love icy water! When sea ice melts it leaves a <b>cold pool</b> on the seafloor.');
      case 'play': {
        const hungry = sn.crabs.some((c) => c.alive && c.e < 0.25);
        if (sn.year === 1) return hungry ? T('好多雪蟹<b>餓得好快</b>！食物和去年一樣多，可是水變暖了，牠們用掉的能量<b>大約變兩倍</b>。', 'So many crabs are <b>getting hungry fast</b>! There is just as much food as last year, but in warmer water they burn <b>about twice</b> the energy.') : T(`${Y.year} 熱浪來了！海底大約 ${Y.temp}°C，<b>冷水池不見了</b>。繼續餵肚子餓的雪蟹……`, `${Y.year}: a heatwave! The seafloor is about ${Y.temp}°C and <b>the cold pool is gone</b>. Keep feeding the hungry crabs…`);
        return hungry ? T('有雪蟹<b>肚子餓了（紅色）</b>！點牠，把海底的食物送過去。', 'A crab is <b>getting hungry (red)</b>! Tap it to send it food from the seafloor.') : T('點<b>肚子餓的雪蟹</b>，牠會把最近的食物撿來吃。冷水裡，雪蟹慢慢用能量。', 'Tap a <b>hungry crab</b> and it will grab the nearest food. In cold water, crabs use energy slowly.');
      }
      case 'between': return sn.saved[0] >= M.SNOW.GOAL
        ? T(`太棒了，救到 <b>${sn.saved[0]}</b> 隻！冷水年，食物剛好夠大家吃。下一年，海水變暖了……`, `Great, you saved <b>${sn.saved[0]}</b>! In the cold year there was just enough food for everyone. Next year the water warms up…`)
        : T(`救到 <b>${sn.saved[0]}</b> 隻。冷水年的食物其實是夠的，再試一次能救到 ${M.SNOW.GOAL} 隻以上嗎？也可以直接去下一年。`, `You saved <b>${sn.saved[0]}</b>. There was actually enough food in the cold year. Can you save ${M.SNOW.GOAL} or more? Or go straight to the next year.`);
      case 'case': return sn.picked && !M.suspect(sn.picked).ok ? L(SUS[sn.picked][2]) : T(`熱浪年只救到 <b>${sn.saved[1]}</b> 隻——不是你不夠快！真的白令海，2018 到 2021 年大約有<b>一百億隻</b>雪蟹不見了。看看線索，誰是<b>主要原因</b>？`, `Only <b>${sn.saved[1]}</b> saved in the heatwave year, and not because you were slow! In the real Bering Sea, about <b>ten billion</b> snow crabs vanished between 2018 and 2021. Check the clues: what was the <b>main cause</b>?`);
      default: return T('破案！<b>海水變暖</b>，冷水池不見了，雪蟹需要的能量變多、食物卻不夠，科學家推估牠們大量<b>餓死</b>了。2022 年，阿拉斯加<b>第一次取消</b>白令海雪蟹的捕撈季。', 'Case solved! <b>The water warmed</b> and the cold pool vanished. Snow crabs needed more energy but food did not keep up, and scientists estimate huge numbers <b>starved</b>. In 2022 Alaska <b>cancelled</b> the Bering Sea snow crab season for the first time.');
    }
  }
  const starSeen = new Set();
  function missions(list) { return `<ul class="missions">${list.map(([ok, txt], i) => { const key = `${tab}${i}`, pop = ok && !starSeen.has(key); if (ok) starSeen.add(key); return `<li class="${ok ? 'done' : ''}${pop ? ' pop' : ''}">${txt}</li>`; }).join('')}</ul>`; }
  function dexHtml() {
    return `<div class="dex"><h3>${T('我的徽章', 'My badges')}<span>${badges.length} / ${BADGES.length}</span></h3>
      <div class="row four">${BADGES.map(([id, ico, name]) => `<div class="badge ${badges.includes(id) ? 'got' : 'locked'}${freshAnim === id ? ' fresh' : ''}"><span class="big">${ico}</span><span>${L(name)}</span></div>`).join('')}</div></div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const talk = (html) => `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${html}</p></div>`;
    let body = '';
    if (tab === 'king') {
      const ph = det.phase, moltPh = ph === 'molt' || ph === 'grown';
      const ms = missions([[det.clues.length >= 3, T('找到 3 個線索', 'Find 3 clues')], [det.phase === 'family' || moltPh, T('猜出帝王蟹是誰的親戚', "Work out the king crab's cousins")], [mo.molts >= M.MOLTS, T(`幫帝王蟹脫殼長大 ${M.MOLTS} 次`, `Help it molt and grow ${M.MOLTS} times`)]]);
      if (!moltPh) {
        const clues = `<div class="clues">${M.CLUES.map((id) => `<div class="clue ${det.clues.includes(id) ? 'got' : ''}${freshClue === id ? ' fresh' : ''}"><span class="big">${det.clues.includes(id) ? CLUE_TXT[id][0] : '❓'}</span><span>${det.clues.includes(id) ? L(CLUE_TXT[id][1]) : T('線索', 'Clue')}</span></div>`).join('')}</div>`;
        let act = '';
        if (ph === 'xray') act = det.found ? `<button class="cta" id="flip" type="button">🔄 ${T('翻過來看肚子', 'Flip them over')}</button>` : `<button class="ghost" id="lens-help" type="button">🔦 ${T('幫我照一下', 'Show me')}</button>`;
        if (ph === 'belly') act = `<div class="choice two">${[['true', '🔵', T('左邊：真螃蟹的肚子', 'Left: true crab belly')], ['king', '🔴', T('右邊：帝王蟹的肚子', 'Right: king crab belly')]].map(([id, ico, txt]) => `<button type="button" id="belly-${id}" data-belly="${id}" class="${det.belly === id ? 'no' : ''}" ${det.flip < 1 ? 'disabled' : ''}><span class="big">${ico}</span>${txt}</button>`).join('')}</div>`;
        if (ph === 'quiz') act = `<div class="choice">${M.RELATIVES.map((r) => `<button type="button" id="rel-${r.id}" data-rel="${r.id}" class="${det.quiz === r.id ? 'no' : ''}"><span class="big">${REL[r.id][0]}</span>${L(REL[r.id][1])}</button>`).join('')}</div>`;
        if (ph === 'family') act = `<button class="cta next" id="to-molt" type="button">${T('下一關：幫帝王蟹脫殼長大 →', 'Next: help the king crab molt and grow →')}</button>`;
        body = `${talk(detectTalk())}${act}${clues}${ms}`;
      } else {
        const chips = `<ol class="chips" aria-label="${T('脫殼的順序', 'Molting order')}">${M.ORDER.map((a, i) => `<li class="${mo.done > i ? 'done' : ''}"><span>${mo.done > i ? CARD[a][0] : i + 1}</span>${mo.done > i ? L(CARD[a][1]) : '？'}</li>`).join('')}</ol>`;
        let act = '';
        if (ph === 'grown') act = `<button class="cta next" id="to-snow" type="button">${T('下一關：百億雪蟹去哪裡了？ →', 'Next: where did billions of snow crabs go? →')}</button><button class="ghost" id="molt-again" type="button">⟲ ${T('再脫一次殼', 'Molt again')}</button>`;
        else if (mo.act === 'swell') act = `<button class="cta big" id="pump" type="button">💧 ${T('咕嚕！吸一口水', 'Gulp! Drink water')} <small>${mo.pump} / ${M.PUMPS}</small></button>`;
        else if (mo.act === 'backout') act = `<button class="cta big" id="pull" type="button">🔙 ${T('用力往後退！', 'Pull back hard!')} <small>${Math.round(mo.pull * M.PULLS)} / ${M.PULLS}</small></button>`;
        else {
          const lock = mo.eatT > 0 || mo.nextT > 0 || (mo.act && mo.act !== 'wait');
          act = `<div class="cards">${mo.cards.map((a) => `<button type="button" id="card-${a}" data-act="${a}" class="${a === 'roam' ? 'tempt' : ''}" ${lock || (mo.act === 'wait' && a !== 'roam') ? 'disabled' : ''}><span class="big">${CARD[a][0]}</span>${L(CARD[a][1])}</button>`).join('')}</div>`;
        }
        const meters = `<div class="meters"><div class="meter"><span>🛡️ ${T('新殼硬不硬', 'New shell hardness')}</span><b id="m-hard"></b><span class="bar"><i id="m-hardbar"></i></span></div>
          <div class="meter"><span>🐙 ${T('章魚多近', 'Octopus distance')}</span><b id="m-octo"></b><span class="bar"><i id="m-octobar"></i></span></div></div>`;
        body = `${talk(L(MOLT_TALK[mo.note] || MOLT_TALK.tight))}${act}${ph === 'molt' ? chips + meters : ''}${ms}`;
      }
    } else {
      const ms = missions([[sn.saved[0] !== null && sn.saved[0] >= M.SNOW.GOAL, T(`冷水年救到 ${M.SNOW.GOAL} 隻以上`, `Save ${M.SNOW.GOAL}+ in the cold year`)], [sn.saved[1] !== null, T('撐過熱浪年', 'Get through the heatwave year')], [sn.stage === 'solved', T('找出雪蟹消失的主要原因', 'Find the main cause')]]);
      const yearCard = (y) => { const Y = M.YEARS[y]; return `<div class="year ${y ? 'warm' : 'cold'}"><b>${y ? '🔥' : '❄️'} ${Y.year} ${y ? T('熱浪年', 'Heatwave year') : T('冷水年', 'Cold year')}</b><span>${T(`雪蟹住的海底大約 ${Y.temp}°C`, `Crab seafloor about ${Y.temp}°C`)} · ${Y.pool ? T('有冷水池', 'Cold pool: yes') : T('冷水池幾乎不見', 'Cold pool: almost gone')}</span></div>`; };
      let act = '';
      if (sn.stage === 'intro') act = `${yearCard(0)}<button class="cta" id="start-cold" type="button">🦀 ${T(`開始餵雪蟹（${M.SNOW.ROUND} 秒）`, `Start feeding (${M.SNOW.ROUND} s)`)}</button>`;
      if (sn.stage === 'play') act = `${yearCard(sn.year)}<div class="meters"><div class="meter"><span>🦀 ${T('還好好的雪蟹', 'Crabs doing fine')}</span><b id="m-alive"></b></div><div class="meter"><span>⚡ ${T('用掉能量的速度', 'Energy use')}</span><b>${T(`${M.need(M.YEARS[sn.year].temp)} 倍`, `${M.need(M.YEARS[sn.year].temp)}×`)}</b><span class="bar"><i style="width:${M.need(M.YEARS[sn.year].temp) * 50}%"></i></span></div></div>`;
      if (sn.stage === 'between') act = `<div class="result"><div class="head"><span class="big">${sn.saved[0] >= M.SNOW.GOAL ? '❄️' : '🦀'}</span><h3>${T(`救到 ${sn.saved[0]} / ${M.SNOW.CRABS} 隻`, `Saved ${sn.saved[0]} / ${M.SNOW.CRABS}`)}${fresh === 'cold' ? `<span class="new">${T('新徽章！', 'New badge!')}</span>` : ''}<small>${T('冷水年', 'Cold year')}</small></h3></div></div>
        ${yearCard(1)}<button class="cta" id="start-warm" type="button">🔥 ${T('下一年：熱浪來了 →', 'Next year: the heatwave →')}</button><button class="ghost" id="retry-cold" type="button">⟲ ${T('再玩一次冷水年', 'Replay the cold year')}</button>`;
      if (sn.stage === 'case' || sn.stage === 'solved') {
        const clues = [['🌡️', T('海底水溫：大約 0°C → 3°C', 'Seafloor: about 0°C → 3°C')], ['🧊', T('冷水池：2018、2019 年幾乎不見', 'Cold pool: almost gone in 2018 and 2019')], ['⚡', T('水溫 0→3°C，雪蟹需要的能量大約變兩倍', '0→3°C: crabs need about twice the energy')], ['🍽️', T('食物沒有變多，雪蟹又特別多', 'No extra food, and lots of crabs')]];
        act = `<div class="result"><div class="head"><span class="big">🔥</span><h3>${T(`熱浪年救到 ${sn.saved[1]} / ${M.SNOW.CRABS} 隻`, `Heatwave year: saved ${sn.saved[1]} / ${M.SNOW.CRABS}`)}<small>${T(`冷水年救到 ${sn.saved[0]} 隻`, `Cold year: saved ${sn.saved[0]}`)}</small></h3></div></div>
          <div class="clueboard"><h3>${T('🔎 線索板', '🔎 Clue board')}</h3>${clues.map(([i, t]) => `<p><span>${i}</span>${t}</p>`).join('')}</div>`;
        if (sn.stage === 'case') act += `<div class="choice two">${M.SUSPECTS.map((s) => `<button type="button" id="sus-${s.id}" data-sus="${s.id}" class="${sn.wrong.includes(s.id) ? 'no' : ''}"><span class="big">${SUS[s.id][0]}</span>${L(SUS[s.id][1])}</button>`).join('')}</div>`;
        else act += `<div class="result win"><h3>🕵️ ${T('主要原因：海水變暖，雪蟹餓壞了', 'Main cause: warm water, starving crabs')}${fresh === 'solved' ? `<span class="new">${T('新徽章！', 'New badge!')}</span>` : ''}</h3>
          <p class="real">🚢 ${T('白令海的捕蟹人在冰冷的大浪裡工作，甲板上的蟹籠結了冰會讓船變重、容易翻，是世界上很危險的工作之一。現在船出港前都要檢查載重，安全多了。', 'Bering Sea crab crews work in icy, giant waves. Ice on the crab pots stacked on deck can make a boat top-heavy and roll over, so it is one of the most dangerous jobs in the world. Today boats are checked before they leave port, which has made it much safer.')}</p></div>
          <button class="ghost" id="snow-again" type="button">⟲ ${T('從冷水年再玩一次', 'Play again from the cold year')}</button>`;
      }
      body = `${talk(snowTalk())}${act}${ms}`;
    }
    panel.innerHTML = body + dexHtml();
    panel.querySelectorAll('[data-belly]').forEach((b) => { b.onclick = () => pickBelly(b.dataset.belly); });
    panel.querySelectorAll('[data-rel]').forEach((b) => { b.onclick = () => answer(b.dataset.rel); });
    panel.querySelectorAll('[data-act]').forEach((b) => { b.onclick = () => moltAction(b.dataset.act); });
    panel.querySelectorAll('[data-sus]').forEach((b) => { b.onclick = () => pickSuspect(b.dataset.sus); });
    const on = (id, fn) => { const el = $(`#${id}`); if (el) el.onclick = fn; };
    on('flip', flipOver); on('lens-help', () => { ac(); const p = XRAY_SPOTS[1]; lensTo(p.x, p.y); });
    on('to-molt', startMolt); on('pump', pump); on('pull', pull);
    on('to-snow', () => setTab('snow'));
    on('molt-again', () => { mo.molts = 0; startMolt(); });
    on('start-cold', () => startRound(0)); on('retry-cold', () => startRound(0)); on('start-warm', () => startRound(1));
    on('snow-again', () => startRound(0));
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    if (canvas) canvas.style.touchAction = tab === 'king' && det.phase === 'xray' && !det.found ? 'none' : 'manipulation';
    liveKey = ''; updateLive();
  }
  let liveKey = '';
  function updateLive() {
    if (tab === 'king' && $('#m-hard')) {
      const soft = mo.done >= 2 && mo.done < 4, near = mo.done === 2 ? clamp(mo.danger / M.DANGER, 0, 1) : mo.eatT > 0 ? 1 : 0;
      const key = `${Math.round(mo.hard * 20)}|${Math.round(near * 20)}|${soft}|${lang}`; if (key === liveKey) return; liveKey = key;
      $('#m-hard').textContent = !soft && mo.done < 2 ? T('舊殼很硬', 'Old shell, hard') : mo.hard >= 1 ? T('變硬了！', 'Hard!') : soft ? `${Math.round(mo.hard * 100)}%` : '—';
      $('#m-hardbar').style.width = `${(mo.done < 2 ? 1 : mo.hard) * 100}%`;
      $('#m-octo').textContent = near > 0.66 ? T('好近！', 'So close!') : near > 0.2 ? T('靠近中', 'Coming') : T('很遠', 'Far away');
      $('#m-octobar').style.width = `${near * 100}%`; $('#m-octobar').style.background = near > 0.5 ? '#ff6b5a' : '';
    }
    if (tab === 'snow' && $('#m-alive')) {
      const alive = sn.crabs.filter((c) => c.alive).length, key = `${alive}|${lang}`; if (key === liveKey) return; liveKey = key;
      $('#m-alive').innerHTML = `${alive} <small>/ ${M.SNOW.CRABS}</small>`;
    }
    if (canvas) canvas.setAttribute('aria-label', tab === 'king'
      ? T('海底的圖：帝王蟹和真螃蟹。可以點帝王蟹的腳來數，或用 Enter 鍵。', 'Seafloor picture of a king crab and a true crab. Tap the king crab\'s legs to count them, or press Enter.')
      : T('白令海海底的剖面圖：雪蟹站在海底，食物從上面掉下來。點雪蟹或用左右鍵選、Enter 餵食。', 'Cross-section of the Bering Sea floor: snow crabs on the bottom and food falling from above. Tap a crab, or use the arrow keys and Enter to feed.'));
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); $('#float').replaceChildren(); fresh = null;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  // ---------- 手指和鍵盤 ----------
  let drag = null;
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };
  function nearestLeg(p) {
    let best = -1, bd = Infinity;
    KLEGS.forEach((l, i) => { const pts = l.pts.map(([x, y]) => [KING.x + x * KING.s, KING.y + y * KING.s]); for (let k = 0; k < pts.length - 1; k++) { const d = segDist(p, pts[k], pts[k + 1]); if (d < bd) { bd = d; best = i; } } });
    return bd < Math.max(24, 26 / cam.s) ? best : -1;
  }
  function onDown(e) {
    const p = toWorld(e);
    if (tab === 'king') {
      const ph = det.phase;
      if (ph === 'count') { const i = nearestLeg(p); if (i >= 0) { if (det.tapped.includes(i)) { tone('sine', 400, 380, 0.08, 0.06); } else tapLeg(i); } }
      else if (ph === 'xray' && !det.found) { ac(); drag = { lens: true }; canvas.setPointerCapture?.(e.pointerId); lensTo(p[0], p[1]); }
      else if (ph === 'belly') { if (Math.hypot(p[0] - KING.x, p[1] - KING.y) < 120) pickBelly('king'); else if (Math.hypot(p[0] - TRUE.x, p[1] - TRUE.y) < 110) pickBelly('true'); }
      else if (ph === 'molt') { if (mo.act === 'swell') pump(); else if (mo.act === 'backout') pull(); }
    } else if (sn.stage === 'play') {
      sn.kbd = false;
      let best = -1, bd = Math.max(60, 32 / cam.s);
      sn.crabs.forEach((c, i) => { const d = Math.hypot(p[0] - c.x, p[1] - (c.y - 24 * c.sc)); if (c.alive && d < bd) { bd = d; best = i; } });
      if (best >= 0) feed(best);
    }
  }
  function onMove(e) { if (drag && drag.lens) lensTo(...toWorld(e)); }
  function onKey(e) {
    const k = e.key;
    if (tab === 'king') {
      if (k !== 'Enter' && k !== ' ') return;
      e.preventDefault();
      if (det.phase === 'count') tapLeg(KLEGS.findIndex((_, i) => !det.tapped.includes(i)));
      else if (det.phase === 'xray') { const p = XRAY_SPOTS[1]; lensTo(p.x, p.y); }
      else if (mo.act === 'swell') pump(); else if (mo.act === 'backout') pull();
    } else if (sn.stage === 'play') {
      const alive = sn.crabs.map((c, i) => (c.alive ? i : -1)).filter((i) => i >= 0); if (!alive.length) return;
      if (k === 'ArrowRight' || k === 'ArrowLeft') {
        e.preventDefault(); sn.kbd = true;
        const at = alive.indexOf(sn.sel), d = k === 'ArrowRight' ? 1 : -1;
        sn.sel = alive[at < 0 ? 0 : (at + d + alive.length) % alive.length];
      } else if (k === 'Enter' || k === ' ') { e.preventDefault(); sn.kbd = true; if (sn.sel < 0 || !sn.crabs[sn.sel].alive) sn.sel = alive[0]; feed(sn.sel); }
    }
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
          <p class="eyebrow">🎧 C.35–C.36 · ${T('深海霸主帝王蟹', 'King crab, ruler of the cold sea')}</p>
          <h1>${T('帝王蟹偵探：<em>假螃蟹</em>與消失的雪蟹', 'King crab detectives: the <em>fake crab</em> and the missing snow crabs')}</h1>
          <p class="sub">${T('只看得到 8 隻腳、肚子歪一邊、長大要脫掉整套盔甲——還有上百億隻雪蟹的謎團等你破案。', 'Only 8 legs showing, a lopsided belly, a whole suit of armour to shed as it grows, and a mystery of billions of missing snow crabs to solve.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="king" aria-selected="${tab === 'king'}"><span class="n">1</span><span class="t">🔍 ${T('假螃蟹偵探', 'Fake-crab detective')}<small>${T('找線索、幫牠脫殼', 'Find clues, help it molt')}</small></span></button>
          <button type="button" role="tab" data-tab="snow" aria-selected="${tab === 'snow'}"><span class="n">2</span><span class="t">❄️ ${T('雪蟹去哪了', 'Missing snow crabs')}<small>${T('冷水年和熱浪年', 'Cold year, heatwave year')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('海底', 'Seafloor')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('帝王蟹的三個祕密', 'Three king crab secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🐚</div><h3>${T('牠是寄居蟹的親戚', 'A cousin of hermit crabs')}</h3><p>${T('1992 年科學家比對基因，發現帝王蟹是從寄居蟹演化來的。牠歪一邊的肚子，就是祖先把肚子捲進螺殼留下的痕跡。', 'In 1992 scientists compared genes and found that king crabs evolved from hermit crabs. Their lopsided belly is a leftover from ancestors that curled their bellies into snail shells.')}</p></article>
            <article><div class="ico">💙</div><h3>${T('淡藍色的血', 'Pale blue blood')}</h3><p>${T('帝王蟹的血裡，運送氧氣的是含<b>銅</b>的血藍素，帶著氧氣時是淡藍色。我們的血靠含<b>鐵</b>的血紅素，所以是紅色的。', 'In king crab blood, oxygen is carried by hemocyanin, which contains <b>copper</b> and looks pale blue when it carries oxygen. Our blood uses haemoglobin, which contains <b>iron</b>, so it is red.')}</p></article>
            <article><div class="ico">🌡️</div><h3>${T('雪蟹愛冰水', 'Snow crabs love icy water')}</h3><p>${T('雪蟹喜歡海底低於 2°C 的冷水池。2018、2019 年白令海變暖，冷水池幾乎不見，研究推估大約一百億隻雪蟹消失；2022 年阿拉斯加第一次取消雪蟹捕撈季。', 'Snow crabs like the seafloor cold pool, below 2°C. In 2018 and 2019 the Bering Sea warmed and the cold pool almost vanished. Researchers estimate about ten billion snow crabs disappeared, and in 2022 Alaska cancelled the snow crab season for the first time.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}–C.36｜${T('深海霸主帝王蟹（上）（下）', 'King crab, ruler of the deep (parts 1 and 2)')}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》的兩集：上集講披著鎧甲的「假螃蟹」、八隻腳和脫殼大冒險；下集講白令海的捕蟹人，和百億雪蟹消失之謎。', 'This experiment game goes with two episodes of Science Good Listen: part 1 is about the armoured "fake crab", its eight legs and its big molt; part 2 is about Bering Sea crab crews and the mystery of ten billion missing snow crabs.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的深海島聽上集', 'Listen to part 1 on Deep Sea Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/c36/">${T('聽下集', 'Listen to part 2')}</a></div></div>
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
    canvas.onpointerdown = onDown; canvas.onpointermove = onMove;
    canvas.onpointerup = canvas.onpointercancel = () => { drag = null; };
    canvas.onkeydown = onKey;
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'king') {
        stepDetect(dt);
        if (det.phase === 'molt' || det.phase === 'grown') { stepMolt(dt); drawMolt(); } else drawDetect();
      } else { stepSnow(dt); drawSnow(); }
      screen(); updateLive();
    }
    requestAnimationFrame(frame);
  }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__kingcrab = {
      det, mo, sn, setTab, tapLeg, lensTo, flipOver, pickBelly, answer, startMolt, moltAction, pump, pull, startRound, feed, pickSuspect,
      XRAY_SPOTS, KING, get badges() { return badges; }, get cam() { return cam; },
      /** 測試用：跳過偵探，直接到脫殼。 */
      skipToMolt() { det.clues = [...M.CLUES]; det.quiz = 'hermit'; earn('detective'); startMolt(); },
      /** 測試用：讓回合馬上結束。 */
      endRound() { if (sn.stage === 'play') { sn.t = M.SNOW.ROUND; } },
    };
  }
})();
