'use strict';
// 用筆尖找行星——用計算找出拉著天王星的看不見的行星，再找冥王星和卡戎一起轉的平衡點。規則和數字來自 penplanet-model.js。
(() => {
  const C = window.CONFIG, M = window.PenplanetModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'pen';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const fmt = (n) => Math.round(n).toLocaleString(lang ? 'en-US' : 'zh-TW');
  const D = M.DEG, TAU = Math.PI * 2;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字：五張歷史卡片 ----------
  const CARDS = [
    { id: 'galileo', ico: '👀', year: '1612', name: ['伽利略看過', 'Galileo saw it'],
      text: ['1612 年底到 1613 年初，伽利略在望遠鏡裡看過海王星，還把它畫了下來，可是他以為那只是一顆星星。', 'Around the turn of 1612–1613, Galileo saw Neptune in his telescope and even drew it, but he thought it was just a star.'] },
    { id: 'herschel', ico: '🎻', year: '1781', name: ['音樂家發現天王星', 'A musician finds Uranus'],
      text: ['赫歇爾本來是在英國巴斯彈管風琴、教音樂的音樂家。他用自己做的望遠鏡，發現一顆會動的「星星」，就是天王星。', 'William Herschel was an organist and music teacher in Bath, England. With a telescope he built himself, he spotted a “star” that moved: Uranus.'] },
    { id: 'tables', ico: '📜', year: '1821', name: ['天王星不聽話', 'Uranus misbehaves'],
      text: ['天文學家照太陽的引力替天王星排了「時刻表」，可是怎麼樣都對不上：1821 年以前它跑太快，之後又跑太慢。', 'Astronomers used the Sun’s pull to make a timetable for Uranus, but it never matched: it ran too fast before 1821 and too slow after.'] },
    { id: 'leverrier', ico: '✍️', year: '1846', name: ['用筆算出來', 'Found with a pen'],
      text: ['法國的勒維耶（英國的亞當斯也算過）只用紙和筆，算出外面一定有一顆看不見的行星在拉天王星，還算出它在天空的哪裡。', 'In France, Le Verrier (and Adams in England) used only paper and pen to work out that an unseen planet must be tugging Uranus, and where in the sky it should be.'] },
    { id: 'galle', ico: '🔭', year: '1846', name: ['加勒看到了', 'Galle sees it'],
      text: ['1846 年 9 月 23 日晚上，柏林天文台的加勒和學生達雷斯特對照星圖，找到一顆星圖上沒有的「星星」，離勒維耶算的地方大約只差 1 度。', 'On the night of 23 September 1846, Galle and his student d’Arrest at the Berlin Observatory compared the sky with a star chart and found a “star” that was not on it, only about 1 degree from where Le Verrier said.'] },
  ];
  const card = (id) => CARDS.find((c) => c.id === id);
  const PAIR = {
    earth: { ico: '🌍', name: ['地球和月亮', 'Earth and Moon'], big: ['地球', 'Earth'], small: ['月亮', 'Moon'],
      ratio: ['地球比月亮重大約 81 倍', 'Earth is about 81 times heavier than the Moon'],
      scale: ['距離縮短了：真的要排大約 30 個地球那麼遠', 'Distance shortened: really about 30 Earths apart'],
      where: [`平衡點在<b>地球裡面</b>，離地球中心大約 ${fmtKm(4700, 0)} 公里（地球半徑大約 6,371 公里）。所以看起來像月亮繞著地球轉，地球只是輕輕晃。`, `The balance point is <b>inside Earth</b>, about ${fmtKm(4700, 1)} km from its centre (Earth’s radius is about 6,371 km). So it looks as if the Moon circles Earth while Earth only wobbles a little.`] },
    pluto: { ico: '💗', name: ['冥王星和卡戎', 'Pluto and Charon'], big: ['冥王星', 'Pluto'], small: ['卡戎', 'Charon'],
      ratio: ['冥王星只比卡戎重大約 8 倍', 'Pluto is only about 8 times heavier than Charon'],
      scale: ['大小和距離大致照比例', 'Sizes and distance roughly to scale'],
      where: ['平衡點在<b>兩顆星中間的太空裡</b>，在冥王星表面外面大約 900 多公里。所以冥王星和卡戎是手牽手、一起繞著中間轉圈，而且永遠臉對著臉！', 'The balance point is <b>out in space between them</b>, roughly 900-odd km above Pluto’s surface. So Pluto and Charon circle around the middle together, hand in hand, always face to face!'] },
  };
  function fmtKm(n, en) { return n.toLocaleString(en ? 'en-US' : 'zh-TW'); }

  // ---------- 狀態 ----------
  let cards = load('kidsci-penplanet-cards', []); if (!Array.isArray(cards)) cards = []; cards = cards.filter((k) => card(k));
  let pairs = load('kidsci-penplanet-pairs', []); if (!Array.isArray(pairs)) pairs = []; pairs = pairs.filter((k) => PAIR[k]);
  let freshCard = null, toastT = 0;
  const pen = { stage: 'intro', year: M.OLD, angle: 140 * D, r: 36, res: null, hint: null, tries: 0, best: 0, k: 0, note: '', scope: null };
  const kiss = { level: 'earth', stage: 'balance', pin: 0, a: 0, v: 0, spin: 0, ok: false, note: '', trail: [], fresh: false, hold: 0 };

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
  const view = { x0: -260, x1: 260, y0: -260, y1: 260 };
  let cam = { s: 1, ox: 0, oy: 0 };
  const K = 5.25;            // 一個天文單位在畫面上多長
  const LV = { earth: { L: 480, bigR: 58, smallR: 16, tol: 10 }, pluto: { L: 560, bigR: 34, smallR: 17.3, tol: 11 } };
  LV.earth.bary = (M.baryKm('earth') / M.PAIRS.earth.bigR) * LV.earth.bigR;   // 地球縮短了距離，平衡點照「在地球半徑的幾成」畫
  LV.pluto.bary = LV.pluto.L * M.baryFrac('pluto');                             // 冥王星照比例
  const bigX = () => -LV[kiss.level].L / 2;
  function viewTarget() {
    if (tab === 'pen') return pen.stage === 'intro' || pen.stage === 'watch' ? { x0: -158, x1: 158, y0: -158, y1: 158 } : { x0: -262, x1: 262, y0: -262, y1: 262 };
    const lv = LV[kiss.level];
    if (kiss.stage === 'spin' || kiss.stage === 'done') {
      const bx = bigX() + lv.bary, reach = Math.max(lv.L - lv.bary + lv.smallR, lv.bary + lv.bigR) + 26;
      return { x0: bx - reach, x1: bx + reach, y0: -reach * 1.05, y1: reach * 0.42 + 50 };
    }
    return { x0: -340, x1: 340, y0: -235, y1: 200 };
  }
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
  // 星空背景（螢幕座標，整張畫布都鋪滿）
  const SKY = (() => { const r = M.rng(9); return Array.from({ length: 170 }, () => ({ x: r(), y: r(), s: 0.4 + r() * 1.3, p: r() * 6.28 })); })();
  function space(tint = '#0a1430') {
    screen();
    const g = ctx.createRadialGradient(cw * 0.5, ch * 0.45, 0, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.75);
    g.addColorStop(0, tint); g.addColorStop(1, '#03060f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    for (const s of SKY) { ctx.globalAlpha = 0.35 + 0.35 * Math.sin(time * 1.3 + s.p); ctx.fillStyle = '#fff'; ctx.fillRect(s.x * cw, s.y * ch, s.s, s.s); }
    ctx.globalAlpha = 1;
    world();
  }
  function ball(x, y, r, c0, c1, glow) {
    if (glow) { const g = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 2.4); g.addColorStop(0, glow); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, 7); ctx.fill(); }
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, c0); g.addColorStop(1, c1);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  function arrowHead(x, y, a, s) { ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * s, y + Math.sin(a) * s); ctx.lineTo(x + Math.cos(a + 2.5) * s, y + Math.sin(a + 2.5) * s); ctx.lineTo(x + Math.cos(a - 2.5) * s, y + Math.sin(a - 2.5) * s); ctx.closePath(); ctx.fill(); }
  /** 在半徑 rad 的圓上，從角度 a0 畫到 a1 的彎箭頭（角度用數學方向：逆時針是正）。 */
  function arcArrow(rad, a0, a1, color, w = 4) {
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, rad, -a0, -a1, a1 > a0); ctx.stroke();
    const ex = rad * Math.cos(a1), ey = -rad * Math.sin(a1), dir = a1 > a0 ? -a1 - Math.PI / 2 : -a1 + Math.PI / 2;
    arrowHead(ex, ey, dir, w * 2.6);
  }
  const at = (a, rAU) => [K * rAU * Math.cos(a), -K * rAU * Math.sin(a)];

  function toast(ico, text) {
    const el = $('#toast'); if (!el) return;
    el.innerHTML = `<span>${ico}</span>${text}`; el.hidden = false; toastT = 3.2;
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  }
  function unlock(id) {
    if (cards.includes(id)) return;
    cards.push(id); freshCard = id; save('kidsci-penplanet-cards', cards);
    const c = card(id); toast(c.ico, `${T('新卡片', 'New card')}：${L(c.name)}`); ding();
  }

  // ---------- 用筆尖找行星 ----------
  const SPEED = 24;   // 動畫裡一秒走幾年
  const kidSpeed = (t) => pen.k * M.pull(pen.angle, pen.r, t);
  function watch() {
    if (pen.stage !== 'intro' && pen.stage !== 'guess' && pen.stage !== 'result') return;
    ac(); pen.stage = 'watch'; pen.year = M.OLD; pen.res = null; unlock('herschel');
    tone('sine', 300, 520, 0.5, 0.1); renderPanel(); showChart();
    if (reduce) finishAnim();
  }
  function place(angleDeg, r) {
    if (pen.stage !== 'guess' && pen.stage !== 'result') return;
    if (pen.stage === 'result' && pen.res && pen.res.match >= M.PASS) return;
    pen.angle = M.wrap(angleDeg * D); pen.r = M.clampR(r);
    if (pen.stage === 'result') { pen.stage = 'guess'; renderPanel(); } else updatePen();
  }
  function nudge(id) {
    if (pen.stage !== 'guess' && pen.stage !== 'result') return;
    if (pen.res && pen.res.match >= M.PASS && pen.stage === 'result') return;
    ac(); pop(id === 'ahead' || id === 'farther' ? 640 : 480, 0.07);
    const a = pen.angle / D;
    if (id === 'ahead') place(a + 2, pen.r); else if (id === 'back') place(a - 2, pen.r);
    else if (id === 'farther') place(a, pen.r + 1); else place(a, pen.r - 1);
  }
  function compute() {
    if (pen.stage !== 'guess' && pen.stage !== 'result') return;
    ac(); pen.res = M.compare(pen.angle, pen.r); pen.k = pen.res.earths / (M.NEPTUNE_EARTHS * M.TRUE_PEAK);
    pen.stage = 'calc'; pen.year = M.OLD; pen.tries++; pen.hint = null;
    tone('triangle', 260, 520, 0.4, 0.08); setRoar(0.05, 400);
    renderPanel(); showChart();
    if (reduce) finishAnim();
  }
  function showChart() {
    if (!matchMedia('(max-width: 860px)').matches) return;
    requestAnimationFrame(() => $('.chartbox')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }));
  }
  function finishAnim() {
    if (pen.stage === 'watch') {
      pen.year = M.SEARCH; pen.stage = 'guess'; stopRoar(); unlock('tables'); pop(700, 0.1); renderPanel();
    } else if (pen.stage === 'calc') {
      pen.year = M.SEARCH; pen.stage = 'result'; stopRoar();
      const ok = pen.res.match >= M.PASS;
      pen.best = Math.max(pen.best, pen.res.match);
      if (ok) { unlock('leverrier'); boom(0.3); floatText(T('算對了！', 'It fits!'), 0, -150); }
      else { pen.hint = M.hint(pen.angle, pen.r); tone('sine', 320, 200, 0.4, 0.14); if (!reduce) shake = 0.18; }
      renderPanel();
    } else if (pen.scope && pen.scope.stage === 'confirm') {
      foundIt();
    }
  }
  function stepPen(dt) {
    if (pen.stage === 'watch' || pen.stage === 'calc') {
      pen.year = Math.min(M.SEARCH, pen.year + dt * SPEED);
      if (pen.stage === 'calc') setRoar(0.04 + 0.08 * Math.min(1, Math.abs(kidSpeed(pen.year))), 300 + 500 * Math.abs(kidSpeed(pen.year)));
      if (pen.year >= M.SEARCH) finishAnim();
    }
    if (pen.scope) {
      const s = pen.scope;
      if (s.blink) { s.blinkT += dt; if (s.blinkT > 0.7) { s.blinkT = 0; s.night = 1 - s.night; pop(s.night ? 900 : 700, 0.03); } }
      if (s.stage === 'confirm') { s.t += dt; s.night = s.t > 0.8 ? 1 : 0; if (s.t > 2.6) finishAnim(); }
      s.flash = Math.max(0, s.flash - dt);
    }
  }
  // 望遠鏡：對準你算的方向。畫面寬度被放大很多（遊戲的設定）
  const FIELD = 18, EYE = 225;
  function openScope() {
    if (pen.stage !== 'result' || !pen.res || pen.res.match < M.PASS) return;
    ac(); pen.stage = 'scope';
    const off = M.wrap(M.NEPTUNE_1846 - pen.angle) / D;          // 海王星在你算的地方的哪一邊
    const nx = clamp(-off / FIELD * EYE, -EYE * 0.75, EYE * 0.75), ny = 34;
    const r = M.rng(77), stars = [], nep = [{ x: nx, y: ny }, { x: nx + 22, y: ny + 4 }];
    let guard = 0;
    while (stars.length < 46 && guard++ < 4000) {
      const a = r() * TAU, d = Math.sqrt(r()) * (EYE - 14), p = { x: Math.cos(a) * d, y: Math.sin(a) * d, s: 1.3 + r() * r() * 3.2, c: r() };
      if (stars.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 24) && nep.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 30)) stars.push(p);
    }
    pen.scope = { stage: 'look', stars, nep, night: 0, map: false, blink: false, blinkT: 0, wrong: 0, note: '', t: 0, flash: 0, tap: null, off };
    tone('sine', 200, 120, 0.6, 0.12); burst('lowpass', 600, 120, 0.8, 0.12);
    unlock('galileo'); renderPanel();
  }
  const nepAt = () => pen.scope.nep[pen.scope.night];
  function tapSky(x, y) {
    const s = pen.scope; if (!s || s.stage !== 'look') return;
    ac();
    const n = nepAt(), hitR = Math.max(18, 26 / cam.s);
    if (Math.hypot(x - n.x, y - n.y) < hitR) { s.stage = 'confirm'; s.t = 0; s.blink = false; s.night = 0; s.tap = { x: n.x, y: n.y }; tone('sine', 500, 900, 0.5, 0.12); renderPanel(); if (reduce) finishAnim(); return; }
    let best = null, bd = hitR;
    for (const p of s.stars) { const d = Math.hypot(x - p.x, y - p.y); if (d < bd) { bd = d; best = p; } }
    if (!best) return;
    s.wrong++; s.tap = { x: best.x, y: best.y }; s.flash = 0.8;
    s.note = s.map ? 'onmap' : 'star';
    tone('square', 240, 160, 0.18, 0.08); renderPanel();
  }
  function tapNeptune() { const n = nepAt(); tapSky(n.x, n.y); }
  function tapStar(i = 0) { const p = pen.scope.stars[i]; tapSky(p.x, p.y); }
  function toggleMap() { const s = pen.scope; if (!s || s.stage !== 'look') return; ac(); s.map = !s.map; s.note = ''; pop(s.map ? 760 : 520, 0.08); renderPanel(); }
  function toggleBlink() { const s = pen.scope; if (!s || s.stage !== 'look') return; ac(); s.blink = !s.blink; s.blinkT = 0; if (!s.blink) s.night = 0; s.note = ''; pop(620, 0.08); renderPanel(); }
  function foundIt() {
    pen.stage = 'found'; pen.scope.stage = 'done';
    unlock('galle'); boom(0.55); floatText(T('海王星！', 'Neptune!'), 0, -170);
    renderPanel();
  }
  function againPen() { Object.assign(pen, { stage: 'guess', year: M.SEARCH, res: null, hint: null, scope: null, k: 0 }); renderPanel(); }

  function drawUranus(x, y, r) {
    ball(x, y, r, '#d9fbff', '#4fb9c9', 'rgba(120,220,235,.25)');
    // 躺著的環：幾乎是直的
    ctx.strokeStyle = 'rgba(210,250,255,.75)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.45, r * 1.75, 0.12, 0, 7); ctx.stroke();
  }
  function drawPen() {
    if (pen.stage === 'scope') { drawScope(); return; }
    if (pen.stage === 'found') { drawNeptune(); return; }
    space();
    const yr = pen.year;
    // 太陽、木星、土星
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1;
    for (const r of [5.2, 9.5]) { ctx.beginPath(); ctx.arc(0, 0, K * r, 0, 7); ctx.stroke(); }
    const jA = 0.8 + TAU * (yr - M.SEARCH) / 11.9, sA = 2.4 + TAU * (yr - M.SEARCH) / 29.5;
    const [jx, jy] = at(jA, 5.2), [sx2, sy2] = at(sA, 9.5);
    ball(jx, jy, 5.5, '#ffe3c2', '#c98b55'); ball(sx2, sy2, 4.8, '#fff1c9', '#cfae6c');
    ctx.strokeStyle = 'rgba(255,240,200,.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(sx2, sy2, 9, 2.6, -0.3, 0, 7); ctx.stroke();
    ball(0, 0, 12, '#fffbe0', '#ffb320', 'rgba(255,190,60,.45)');
    // 可以放神祕行星的地方
    const placing = pen.stage === 'guess' || pen.stage === 'result' || pen.stage === 'calc';
    if (placing) {
      ctx.fillStyle = 'rgba(160,120,255,.07)'; ctx.beginPath(); ctx.arc(0, 0, K * M.R_MAX, 0, TAU); ctx.moveTo(K * M.R_MIN, 0); ctx.arc(0, 0, K * M.R_MIN, 0, TAU, true); ctx.fill();
    }
    // 天王星的軌道和行進方向
    ctx.strokeStyle = 'rgba(140,230,240,.38)'; ctx.lineWidth = 1.6; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.arc(0, 0, K * M.URANUS_AU, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    arcArrow(34, 200 * D, 280 * D, 'rgba(255,255,255,.45)', 2.4);
    // 預測表的位置（只算太陽）和真的位置
    const ua = M.uranusAngle(yr), real = ua + M.lead(yr) * 11 * D, active = pen.stage !== 'intro';
    const [gx, gy] = at(ua, M.URANUS_AU), [ux, uy] = at(real, M.URANUS_AU);
    if (active) {
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(gx, gy, 12, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    // 神祕行星和它的拉力
    if (placing) {
      const pa = pen.stage === 'calc' ? M.planetAngle(pen.angle, pen.r, yr) : pen.angle;
      const [px, py] = at(pa, pen.r);
      ctx.strokeStyle = 'rgba(190,160,255,.35)'; ctx.lineWidth = 1.4; ctx.setLineDash([3, 7]);
      ctx.beginPath(); ctx.arc(0, 0, K * pen.r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      if (pen.stage === 'calc') {
        const sp = kidSpeed(yr), col = sp >= 0 ? '120,240,150' : '255,110,110';
        ctx.strokeStyle = `rgba(${col},${0.25 + 0.6 * Math.min(1, Math.abs(sp))})`; ctx.lineWidth = 1.5 + 5 * Math.min(1, Math.abs(sp));
        ctx.beginPath(); ctx.moveTo(ux, uy); ctx.lineTo(px, py); ctx.stroke();
      }
      const pr = 11 + Math.sin(time * 3) * (pen.stage === 'guess' ? 1.2 : 0);
      ball(px, py, pr, '#e7dcff', '#7a55d8', 'rgba(170,130,255,.35)');
      ctx.fillStyle = '#fff'; ctx.font = '900 15px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', px, py + 1);
      // 提示箭頭
      if (pen.stage === 'result' && pen.hint) {
        const h = pen.hint.id, rr = K * pen.r, blinkA = 0.55 + 0.45 * Math.sin(time * 6);
        ctx.globalAlpha = blinkA;
        if (h === 'ahead' || h === 'back') { const span = clamp((pen.hint.years || 4) * M.degPerYear(pen.r), 8, 60) * D * (h === 'ahead' ? 1 : -1); arcArrow(rr, pa + (h === 'ahead' ? 0.12 : -0.12), pa + span, '#ffd35a', 4); }
        else { const dir = h === 'farther' ? 1 : -1, [x1, y1] = at(pa, pen.r + dir * 1.2), [x2, y2] = at(pa, pen.r + dir * 4.2); ctx.strokeStyle = ctx.fillStyle = '#ffd35a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); arrowHead(x2, y2, Math.atan2(y2 - y1, x2 - x1), 10); }
        ctx.globalAlpha = 1;
      }
      if (pen.stage === 'guess' && !pen.tries) { const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '40px system-ui'; ctx.fillText('👆', px + 12, py + 30 + t * 10); ctx.globalAlpha = 1; }
    }
    drawUranus(ux, uy, 9);
    // 快慢箭頭
    if (active) {
      const sp = pen.stage === 'calc' ? kidSpeed(yr) : M.trueSpeed(yr), dirA = real + Math.PI / 2;
      if (Math.abs(sp) > 0.12 && pen.stage !== 'intro') {
        const len = 14 + 36 * Math.min(1.2, Math.abs(sp)), sgn = Math.sign(sp), ex = ux + Math.cos(dirA) * len * sgn, ey = uy - Math.sin(dirA) * len * sgn;
        ctx.strokeStyle = ctx.fillStyle = sp > 0 ? '#79f29a' : '#ff7a7a'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(ux + Math.cos(dirA) * 12 * sgn, uy - Math.sin(dirA) * 12 * sgn); ctx.lineTo(ex, ey); ctx.stroke();
        arrowHead(ex, ey, Math.atan2(ey - uy, ex - ux), 9);
        if (pen.stage === 'watch' || pen.stage === 'calc') label(sp > 0 ? T('天王星被往前拉：變快！', 'Uranus is pulled forward: faster!') : T('天王星被往後拉：變慢！', 'Uranus is pulled back: slower!'), 0, viewTarget().y1 - 26, { size: 15, color: sp > 0 ? '#9ff7b5' : '#ffb0b0' });
      }
      label(T('預測', 'Timetable'), gx, gy - 22, { size: 11.5, color: '#e8eef5' });
    }
    label(T('天王星', 'Uranus'), ux, uy + 24, { size: 13, color: '#bff4fa' });
    label(T('太陽', 'Sun'), 0, 24, { size: 12, color: '#ffe7a8' });
    label(T('土星', 'Saturn'), sx2, sy2 + 14, { size: 10.5, color: '#cdbf9a' });
    if (placing) { const [px, py] = at(pen.stage === 'calc' ? M.planetAngle(pen.angle, pen.r, yr) : pen.angle, pen.r); label(T('神祕行星', 'Mystery planet'), px, py - 22, { size: 12.5, color: '#d9ccff' }); }
    // 年份
    label(`${Math.floor(yr)}${T(' 年', '')}`, 0, viewTarget().y0 + 24, { size: 22, color: '#fff3d6', weight: 900 });
    if (active && yr < M.FOUND && (pen.stage === 'watch' || pen.stage === 'calc')) label(T('（天王星還被當成星星的舊紀錄）', '(old records, when Uranus was taken for a star)'), 0, viewTarget().y0 + 48, { size: 12, color: '#c6d3e0' });
    if (pen.stage === 'intro') label(T('按「觀測」開始', 'Press “Observe” to start'), 0, 128, { size: 14, color: '#fff3d6' });
  }
  function drawScope() {
    const s = pen.scope;
    screen(); ctx.fillStyle = '#020409'; ctx.fillRect(0, 0, cw, ch); world();
    // 鏡筒
    ctx.fillStyle = '#1a2233'; ctx.beginPath(); ctx.arc(0, 0, EYE + 22, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3a4a66'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, EYE + 20, 0, 7); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, EYE, 0, 7); ctx.clip();
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, EYE); g.addColorStop(0, '#0d1a36'); g.addColorStop(1, '#050913');
    ctx.fillStyle = g; ctx.fillRect(-EYE, -EYE, EYE * 2, EYE * 2);
    for (const p of s.stars) {
      const tw = 0.8 + 0.2 * Math.sin(time * 2 + p.c * 9);
      ctx.fillStyle = p.c > 0.8 ? `rgba(255,220,190,${tw})` : `rgba(235,242,255,${tw})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill();
      if (s.map) { ctx.strokeStyle = 'rgba(255,211,90,.75)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(p.x, p.y, p.s + 6, 0, 7); ctx.stroke(); }
    }
    // 海王星：一個小小、有點藍的點，兩個晚上的位置不一樣
    const n = s.stage === 'confirm' ? { x: mix(s.nep[0].x, s.nep[1].x, clamp((s.t - 0.6) / 1.2, 0, 1)), y: mix(s.nep[0].y, s.nep[1].y, clamp((s.t - 0.6) / 1.2, 0, 1)) } : nepAt();
    if (s.stage === 'confirm' && s.t > 0.6) { ctx.fillStyle = 'rgba(159,211,255,.35)'; ctx.beginPath(); ctx.arc(s.nep[0].x, s.nep[0].y, 2.8, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(159,211,255,.6)'; ctx.setLineDash([3, 4]); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(s.nep[0].x, s.nep[0].y); ctx.lineTo(n.x, n.y); ctx.stroke(); ctx.setLineDash([]); }
    ctx.fillStyle = '#a9d8ff'; ctx.beginPath(); ctx.arc(n.x, n.y, 3, 0, 7); ctx.fill();
    if (s.stage === 'confirm') { ctx.strokeStyle = '#79f29a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(n.x, n.y, 16 + Math.sin(time * 8) * 2, 0, 7); ctx.stroke(); }
    if (s.tap && s.flash > 0) { ctx.strokeStyle = `rgba(255,110,110,${s.flash})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(s.tap.x, s.tap.y, 15, 0, 7); ctx.stroke(); }
    // 十字線
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-EYE, 0); ctx.lineTo(EYE, 0); ctx.moveTo(0, -EYE); ctx.lineTo(0, EYE); ctx.stroke();
    ctx.restore();
    label(s.stage === 'confirm' && s.t > 0.8 ? T('🌙 第二天晚上：它動了！', '🌙 Next night: it moved!') : s.night ? T('🌙 第二天晚上', '🌙 Next night') : T('🌙 1846 年 9 月 23 日晚上', '🌙 Night of 23 September 1846'), 0, -EYE - 2, { size: 14, color: '#fff3d6' });
    if (s.map) label(T('黃圈＝星圖上有的星星', 'Yellow ring = on the star chart'), 0, EYE + 4, { size: 12.5, color: '#ffd35a' });
    else label(T('＋ 你算出來的方向', '+ the direction you worked out'), 0, EYE + 4, { size: 12.5, color: '#c6d3e0' });
  }
  function drawNeptune() {
    space('#0b1d44');
    const R = 104;
    // 崔頓的軌道（後半圈）
    const ta = -time * 0.55, tx = Math.cos(ta) * 200, ty = Math.sin(ta) * 62 - 10, back = Math.sin(ta) < 0;
    ctx.strokeStyle = 'rgba(220,230,255,.35)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.ellipse(0, -10, 200, 62, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    const triton = () => { ball(tx, ty, 13, '#fff3f0', '#b89a96'); };
    if (back) triton();
    ball(0, 0, R, '#9fd0ff', '#1f4fb8', 'rgba(80,140,255,.3)');
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.clip();
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? 'rgba(40,90,200,.35)' : 'rgba(150,200,255,.18)'; ctx.fillRect(-R, -R + i * 42 + 6, R * 2, 18); }
    // 大暗斑和飛快的白雲（風）
    const spotX = ((time * 26) % 300) - 150;
    ctx.fillStyle = 'rgba(15,35,110,.75)'; ctx.beginPath(); ctx.ellipse(spotX, 26, 26, 14, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const x = ((time * (150 + i * 20) + i * 97) % 320) - 160, y = -70 + i * 26; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 26 - i * 3, y + 2); ctx.stroke(); }
    ctx.restore();
    if (!back) triton();
    // 轉的方向：海王星往右轉，崔頓倒著往左走
    ctx.fillStyle = ctx.strokeStyle = '#ffd35a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, R + 16, 20, 0, 0.2, Math.PI - 0.2); ctx.stroke(); arrowHead(R + 14, 6, -1.2, 9);
    label(T('海王星這樣轉 →', 'Neptune spins this way →'), 0, R + 34, { size: 13, color: '#ffd35a' });
    label(T('← 崔頓倒退走', '← Triton goes backwards'), tx, ty - 26, { size: 13, color: '#ffd6d0' });
    label(T('風：每小時超過 2,000 公里！', 'Winds: over 2,000 km an hour!'), 0, -R - 34, { size: 14, color: '#fff' });
  }

  // ---------- 親一下就抓住 ----------
  function chooseLevel(id) {
    if (!PAIR[id] || kiss.stage === 'spin') return;
    ac(); Object.assign(kiss, { level: id, stage: 'balance', pin: 0, a: 0, v: 0, spin: 0, ok: false, note: '', trail: [], fresh: false, hold: 0 });
    pop(560, 0.08); renderPanel();
  }
  const pinMin = () => -LV[kiss.level].L / 2 + 6, pinMax = () => LV[kiss.level].L / 2 - 6;
  function setPin(x) { if (kiss.stage !== 'balance') return; kiss.pin = clamp(x, pinMin(), pinMax()); kiss.note = ''; kiss.trail = []; }
  const off = () => kiss.pin - (bigX() + LV[kiss.level].bary);   // 正＝吊環偏向小的那顆
  const isBalanced = () => Math.abs(off()) <= LV[kiss.level].tol;
  function spin() {
    if (kiss.stage !== 'balance') return;
    ac(); kiss.ok = isBalanced(); kiss.stage = 'spin'; kiss.spin = 0; kiss.trail = []; kiss.note = '';
    if (kiss.ok) kiss.pin = bigX() + LV[kiss.level].bary;
    burst('bandpass', 300, 900, 1.2, 0.12, 0, 2); tone('sine', 220, 440, 0.8, 0.08);
    renderPanel();
    if (reduce) finishSpin();
  }
  function finishSpin() {
    if (kiss.stage !== 'spin') return;
    if (kiss.ok) {
      kiss.stage = 'done';
      if (!pairs.includes(kiss.level)) { pairs.push(kiss.level); kiss.fresh = true; save('kidsci-penplanet-pairs', pairs); }
      ding(); floatText(kiss.level === 'pluto' ? T('親一下就抓住！', 'A kiss that holds on!') : T('找到平衡點！', 'Balance found!'), bigX() + LV[kiss.level].bary, -80);
    } else {
      kiss.stage = 'balance'; kiss.note = 'wobble'; tone('sine', 320, 180, 0.4, 0.14); if (!reduce) shake = 0.2;
    }
    renderPanel();
  }
  function stepKiss(dt) {
    const lv = LV[kiss.level];
    if (kiss.stage === 'balance') {
      const target = isBalanced() ? 0 : clamp(-off() * 0.011, -0.42, 0.42);
      kiss.v += ((target - kiss.a) * 40 - kiss.v * 7) * dt; kiss.a += kiss.v * dt;
      if (reduce) { kiss.a = target; kiss.v = 0; }
      if (isBalanced()) { kiss.hold += dt; } else kiss.hold = 0;
    } else {
      kiss.a += (0 - kiss.a) * Math.min(1, dt * 6);
      if (kiss.stage === 'spin') {
        kiss.spin += dt * TAU / 4.6;
        const bx = bigX() + lv.bary, rel = kiss.pin - bx;
        kiss.trail.push([bx + Math.cos(kiss.spin) * rel, Math.sin(kiss.spin) * rel * 0.42]); if (kiss.trail.length > 400) kiss.trail.shift();
        if (kiss.spin >= TAU) finishSpin();
      } else kiss.spin += dt * TAU / 4.6;
    }
  }
  function face(x, y, r, tx, ty, blush) {
    // 小臉：眼睛看著 (tx, ty) 那個方向
    const a = Math.atan2(ty - y, tx - x), ex = Math.cos(a) * r * 0.32, ey = Math.sin(a) * r * 0.32 * 0.8;
    ctx.fillStyle = '#1b2530';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + ex + Math.sin(a) * s * r * 0.24, y + ey - Math.cos(a) * s * r * 0.2 - r * 0.08, Math.max(1.3, r * 0.1), 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#1b2530'; ctx.lineWidth = Math.max(1, r * 0.07); ctx.beginPath(); ctx.arc(x + ex * 1.25, y + ey * 1.25 + r * 0.14, r * 0.16, 0.2, Math.PI - 0.2); ctx.stroke();
    if (blush) { ctx.fillStyle = 'rgba(255,120,150,.45)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + ex + Math.sin(a) * s * r * 0.42, y + ey + r * 0.12, r * 0.13, r * 0.08, 0, 0, 7); ctx.fill(); } }
  }
  function drawBody(id, which, x, y, r, tx, ty) {
    if (id === 'earth' && which === 'big') {
      ball(x, y, r, '#bfe6ff', '#1e5fb8', 'rgba(90,160,255,.25)');
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
      ctx.fillStyle = '#4fae5b';
      for (let i = 0; i < 4; i++) { const cx = x + (((time * 22 + i * 60) % 240) - 120) * (r / 60); ctx.beginPath(); ctx.ellipse(cx, y + (i % 2 ? -0.3 : 0.25) * r, r * 0.28, r * 0.2, 0.4, 0, 7); ctx.fill(); }
      ctx.restore();
    } else if (id === 'earth') { ball(x, y, r, '#f3f3f3', '#8f9096'); face(x, y, r, tx, ty, false); }
    else if (which === 'big') {
      ball(x, y, r, '#f6e2cf', '#a36b4c', 'rgba(255,200,170,.2)');
      // 大愛心在背對卡戎的那一面
      const a = Math.atan2(ty - y, tx - x), hx = x - Math.cos(a) * r * 0.42, hy = y - Math.sin(a) * r * 0.3 + r * 0.1, hs = r * 0.32;
      ctx.fillStyle = 'rgba(255,250,240,.8)'; ctx.beginPath(); ctx.moveTo(hx, hy + hs * 0.9);
      ctx.bezierCurveTo(hx - hs * 1.4, hy - hs * 0.2, hx - hs * 0.6, hy - hs * 1.2, hx, hy - hs * 0.4);
      ctx.bezierCurveTo(hx + hs * 0.6, hy - hs * 1.2, hx + hs * 1.4, hy - hs * 0.2, hx, hy + hs * 0.9); ctx.fill();
      face(x, y, r, tx, ty, true);
    } else { ball(x, y, r, '#e4e1de', '#7d7572'); ctx.fillStyle = 'rgba(120,60,50,.5)'; ctx.beginPath(); ctx.ellipse(x, y - r * 0.7, r * 0.5, r * 0.22, 0, 0, 7); ctx.fill(); face(x, y, r, tx, ty, true); }
  }
  function drawKiss() {
    space('#1a1236');
    const id = kiss.level, lv = LV[id], bx = bigX() + lv.bary, P = PAIR[id];
    if (kiss.stage === 'balance') {
      const a = kiss.a, c = Math.cos(a), s = Math.sin(a), pin = kiss.pin, rot = (x) => [pin + (x - pin) * c, (x - pin) * s];
      const [x1, y1] = rot(bigX()), [x2, y2] = rot(-bigX()), bal = isBalanced();
      // 吊線
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(pin, -240); ctx.lineTo(pin, 0); ctx.stroke();
      // 「看不見的引力」棒子
      ctx.strokeStyle = bal ? 'rgba(140,255,170,.8)' : 'rgba(200,190,255,.55)'; ctx.lineWidth = 3; ctx.setLineDash([10, 7]);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]);
      drawBody(id, 'big', x1, y1, lv.bigR, x2, y2);
      drawBody(id, 'small', x2, y2, lv.smallR, x1, y1);
      // 真的平衡點的提示（平衡時才出現）
      if (bal && kiss.hold > 0.3) { const [qx, qy] = rot(bx); ctx.strokeStyle = 'rgba(140,255,170,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(qx, qy, 16 + Math.sin(time * 5) * 3, 0, 7); ctx.stroke(); }
      // 吊環
      ctx.strokeStyle = bal ? '#79f29a' : '#fff'; ctx.lineWidth = 3.4; ctx.fillStyle = bal ? 'rgba(121,242,154,.3)' : 'rgba(255,255,255,.18)';
      ctx.beginPath(); ctx.arc(pin, 0, 9, 0, 7); ctx.fill(); ctx.stroke();
      if (!kiss.trail.length && !pairs.includes(id) && Math.abs(kiss.pin) < 1) { const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '40px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', pin + 14, 44 + t * 12); ctx.globalAlpha = 1; }
      label(L(P.big), x1, y1 + lv.bigR + 18, { size: 14, color: '#fff3d6' });
      label(L(P.small), x2, y2 + lv.smallR + 18, { size: 14, color: '#fff3d6' });
      label(bal ? T('平衡了！', 'Balanced!') : off() > 0 ? T(`${L(P.big)}那邊往下掉了`, `${L(P.big)} side drops`) : T(`${L(P.small)}那邊往下掉了`, `${L(P.small)} side drops`), pin, -196, { size: 15, color: bal ? '#9ff7b5' : '#ffd0a0' });
      label(L(P.scale), 0, 182, { size: 12, color: '#c6d3e0' });
    } else {
      const rel1 = -lv.bary, rel2 = lv.L - lv.bary, th = kiss.spin, c = Math.cos(th), s = Math.sin(th) * 0.42;
      // 兩顆星的軌道
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.4; ctx.setLineDash([5, 6]);
      for (const r of [lv.bary, rel2]) { ctx.beginPath(); ctx.ellipse(bx, 0, r, r * 0.42, 0, 0, 7); ctx.stroke(); }
      ctx.setLineDash([]);
      const p1 = [bx + c * rel1, s * rel1], p2 = [bx + c * rel2, s * rel2];
      const draw1 = () => drawBody(id, 'big', p1[0], p1[1], lv.bigR, p2[0], p2[1]), draw2 = () => drawBody(id, 'small', p2[0], p2[1], lv.smallR, p1[0], p1[1]);
      // 平衡點
      const mark = () => { ctx.fillStyle = kiss.ok ? '#79f29a' : '#fff'; ctx.beginPath(); ctx.arc(bx, 0, 4.5, 0, 7); ctx.fill(); };
      if (Math.sin(th) < 0) { draw2(); mark(); draw1(); } else { draw1(); mark(); draw2(); }
      if (!kiss.ok && kiss.trail.length) {
        ctx.strokeStyle = 'rgba(255,110,110,.85)'; ctx.lineWidth = 2.5; ctx.beginPath(); kiss.trail.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
        const [lx, ly] = kiss.trail[kiss.trail.length - 1]; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(lx, ly, 8, 0, 7); ctx.stroke();
        label(T('你的吊環在畫圈圈……', 'Your ring is going round in circles…'), bx, -lv.L * 0.42 - 34, { size: 14, color: '#ffb0b0' });
      }
      if (kiss.ok) {
        if (id === 'pluto') for (let i = 0; i < 3; i++) { const f = (time * 0.5 + i / 3) % 1, mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2 - f * 60; ctx.globalAlpha = 1 - f; ctx.font = `${14 + f * 8}px system-ui`; ctx.textAlign = 'center'; ctx.fillText('💗', mx + Math.sin(f * 6 + i) * 10, my); ctx.globalAlpha = 1; }
      }
      label(L(P.big), p1[0], p1[1] + lv.bigR + 16, { size: 13, color: '#fff3d6' });
      label(L(P.small), p2[0], p2[1] + lv.smallR + 16, { size: 13, color: '#fff3d6' });
      if (kiss.ok) drawInset(id, lv, bx, th);
    }
  }

  /** 放大鏡：從正上方放大看大的那顆怎麼繞著平衡點轉。 */
  function drawInset(id, lv, bx, th) {
    screen();
    const Rs = clamp(Math.min(cw, ch) * 0.18, 58, 104), cx = Rs + 12, cy = Rs + 12, z = Rs / (lv.bary + lv.bigR + 14);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, Rs, 0, 7); ctx.fillStyle = '#0a0f24'; ctx.fill(); ctx.clip();
    ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * (cx - bx * z), dpr * cy);
    ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.5 / z; ctx.setLineDash([4 / z, 4 / z]); ctx.beginPath(); ctx.arc(bx, 0, lv.bary, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    const x = bx - Math.cos(th) * lv.bary, y = -Math.sin(th) * lv.bary;
    drawBody(id, 'big', x, y, lv.bigR, bx + Math.cos(th) * 1000, Math.sin(th) * 1000);
    ctx.strokeStyle = '#79f29a'; ctx.lineWidth = 3 / z; ctx.beginPath(); ctx.moveTo(bx - 9 / z, 0); ctx.lineTo(bx + 9 / z, 0); ctx.moveTo(bx, -9 / z); ctx.lineTo(bx, 9 / z); ctx.stroke();
    ctx.restore(); screen();
    ctx.strokeStyle = '#79f29a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, Rs, 0, 7); ctx.stroke();
    ctx.font = "800 12.5px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const t1 = T('🔍 放大看：＋是平衡點', '🔍 Zoom: + is the balance point');
    ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(8,20,36,.9)'; ctx.strokeText(t1, Math.max(cx, ctx.measureText(t1).width / 2 + 8), cy + Rs + 12); ctx.fillStyle = '#9ff7b5'; ctx.fillText(t1, Math.max(cx, ctx.measureText(t1).width / 2 + 8), cy + Rs + 12);
    world();
  }
  // ---------- 圖表：預測表（快還是慢） ----------
  function drawChart() {
    const cv = $('#chart'); if (!cv) return;
    const r = cv.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height), d = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    const padL = 6, padR = 6, top = 8, bot = 18, X = (t) => padL + ((t - M.OLD) / (M.SEARCH - M.OLD)) * (w - padL - padR), Y = (v) => top + (1 - (clamp(v, -1.3, 1.3) + 1.3) / 2.6) * (h - top - bot);
    g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(X(M.OLD), top, X(M.FOUND) - X(M.OLD), h - top - bot);
    g.fillStyle = 'rgba(121,242,154,.07)'; g.fillRect(padL, top, w - padL - padR, Y(0) - top);
    g.fillStyle = 'rgba(255,110,110,.07)'; g.fillRect(padL, Y(0), w - padL - padR, h - bot - Y(0));
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(padL, Y(0)); g.lineTo(w - padR, Y(0)); g.stroke();
    g.font = '600 11px system-ui, sans-serif'; g.textBaseline = 'middle';
    g.fillStyle = '#9ff7b5'; g.textAlign = 'left'; g.fillText(T('▲ 比預測快', '▲ faster than timetable'), padL + 4, top + 7);
    g.fillStyle = '#ffb0b0'; g.fillText(T('▼ 比預測慢', '▼ slower than timetable'), padL + 4, h - bot - 7);
    g.fillStyle = '#a9bacb'; g.textAlign = 'center';
    for (const t of [1700, 1750, 1781, 1821, 1846]) { g.fillText(String(t), clamp(X(t), 16, w - 16), h - 7); g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(X(t), top); g.lineTo(X(t), h - bot); g.stroke(); }
    const shownTo = pen.stage === 'intro' ? M.OLD - 1 : pen.stage === 'watch' ? pen.year : M.SEARCH;
    M.OBS_YEARS.forEach((t, i) => {
      if (t > shownTo) return;
      const old = t < M.FOUND, x = X(t), y = Y(M.OBSERVED[i]);
      g.beginPath(); g.arc(x, y, 3.2, 0, 7);
      if (old) { g.strokeStyle = '#ff9f9f'; g.lineWidth = 1.5; g.stroke(); } else { g.fillStyle = '#ff6b6b'; g.fill(); }
    });
    if (pen.res && (pen.stage === 'calc' || pen.stage === 'result')) {
      const to = pen.stage === 'calc' ? pen.year : M.SEARCH;
      g.strokeStyle = '#ffd35a'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath();
      let first = true;
      for (let t = M.OLD; t <= to; t += 1) { const v = kidSpeed(t); if (first) { g.moveTo(X(t), Y(v)); first = false; } else g.lineTo(X(t), Y(v)); }
      g.stroke();
    }
    if (pen.stage === 'watch' || pen.stage === 'calc') { g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(pen.year), top); g.lineTo(X(pen.year), h - bot); g.stroke(); }
  }

  // ---------- 版面 ----------
  function penTalk() {
    const s = pen.scope;
    switch (pen.stage) {
      case 'intro': return T('1781 年，音樂家<b>赫歇爾</b>發現了天王星。天文學家用太陽的引力替它排了一張「時刻表」，算它每一年應該走到哪裡。按<b>「觀測」</b>，看看天王星有沒有乖乖照著走！', 'In 1781 the musician <b>William Herschel</b> discovered Uranus. Astronomers used the Sun’s pull to make a “timetable” of where it should be each year. Press <b>“Observe”</b> to see whether Uranus keeps to it!');
      case 'watch': return pen.year < M.FOUND ? T('這些是更早的<b>舊紀錄</b>：天王星被發現以前，有人看過它、卻把它當成星星記下來。', 'These are <b>old records</b>: before Uranus was discovered, people saw it and wrote it down as a star.') : pen.year < M.CATCH_UP ? T('看！天王星<b>跑得比預測快</b>，好像有東西在前面<b>拉</b>它……', 'Look! Uranus is <b>running ahead of the timetable</b>, as if something in front were <b>pulling</b> it…') : T('過了 1821 年，它又<b>變慢</b>了，好像被往後拉！', 'After 1821 it <b>slows down</b>, as if it were being pulled back!');
      case 'guess': return pen.tries ? T('換個地方再算一次！把<b>「？」</b>拖到新的位置，或用下面的按鈕慢慢挪。', 'Try another spot! Drag the <b>“?”</b> somewhere new, or nudge it with the buttons below.') : T('天王星<b>先變快、再變慢</b>，像是外面有一顆<b>看不見的行星</b>：天王星追上它以前被往前拉，超過它以後被往後拉。把<b>「？」拖到</b>你覺得它在的地方，再按<b>「用筆算算看」</b>。', 'Uranus <b>sped up, then slowed down</b>. Maybe an <b>unseen planet</b> lies outside it: pulling Uranus forward while Uranus catches up, and back once it has passed. <b>Drag the “?”</b> to where you think it is, then press <b>“Work it out”</b>.');
      case 'calc': return T('算算看：神祕行星在天王星<b>前面</b>時把它<b>往前拉</b>（綠色），被超過以後<b>往後拉</b>（紅色）。金色的線就是算出來的快慢。', 'Working it out: when the mystery planet is <b>ahead</b> of Uranus it pulls it <b>forward</b> (green); once passed, it pulls it <b>back</b> (red). The gold line is the result.');
      case 'result': {
        if (pen.res.match >= M.PASS) return T(`<b>金色的線和紅點對上了！</b>勒維耶在 1846 年也是這樣用紙和筆算的。而且要符合，這顆行星大約要有 <b>${Math.round(pen.res.earths)} 個地球</b>那麼重。快把望遠鏡對準這裡！`, `<b>The gold line matches the red dots!</b> Le Verrier did this with paper and pen in 1846. To fit, this planet must weigh about <b>${Math.round(pen.res.earths)} Earths</b>. Point the telescope here!`);
        const h = pen.hint?.id;
        if (h === 'ahead') return T('金色的線<b>太早</b>轉彎了：天王星太早追上你的行星。把「？」順著箭頭<b>往前挪</b>（行星走的方向）。', 'The gold line turns <b>too early</b>: Uranus catches your planet too soon. Move the “?” <b>forward</b> along the arrow (the way the planets go).');
        if (h === 'back') return T('金色的線<b>太晚</b>轉彎了：天王星太晚追上你的行星。把「？」順著箭頭<b>往後挪</b>。', 'The gold line turns <b>too late</b>: Uranus catches your planet too late. Move the “?” <b>back</b> along the arrow.');
        if (h === 'farther') return T('轉彎的時間差不多了！可是形狀太尖，試試把它放<b>遠一點</b>（記得轉彎的時間也會跟著變）。', 'The timing is nearly right! But the shape is too sharp. Try putting it <b>farther out</b> (the timing will shift a little too).');
        return T('轉彎的時間差不多了！可是形狀太平，試試把它放<b>近一點</b>（記得轉彎的時間也會跟著變）。', 'The timing is nearly right! But the shape is too flat. Try putting it <b>closer in</b> (the timing will shift a little too).');
      }
      case 'scope':
        if (s.stage === 'confirm') return T('你點了一顆小點……等一下，看看<b>第二天晚上</b>它在哪裡！', 'You picked a dot… wait, let’s see where it is <b>the next night</b>!');
        if (s.note === 'onmap') return T('這顆在<b>星圖上有</b>，是一直待在那裡的星星。找星圖上<b>沒有</b>的那一顆！', 'This one is <b>on the star chart</b>, so it’s a star that never moves. Find the one that is <b>not</b> on the chart!');
        if (s.note === 'star') return T('嗯……光看分不出來，每一顆都像星星。<b>伽利略</b>當年就是這樣把海王星當成星星了！打開<b>星圖</b>對照看看。', 'Hmm… you can’t tell just by looking; they all look like stars. That’s how <b>Galileo</b> mistook Neptune for a star! Open the <b>star chart</b> to compare.');
        return T('望遠鏡對準你算的方向了。這些小點裡，有一顆<b>不是星星</b>。加勒和達雷斯特是<b>對照星圖</b>找到的；你也可以<b>比較兩個晚上</b>，看哪一顆會動。', 'The telescope is pointing where you worked out. One of these dots is <b>not a star</b>. Galle and d’Arrest found it by <b>checking a star chart</b>; you can also <b>compare two nights</b> to see which one moves.');
      case 'found': return T(`<b>找到了！</b>它第二天晚上換了位置，所以是行星，不是星星——這就是<b>海王星</b>！你算的方向差 ${M.missDeg(pen.angle).toFixed(1)} 度，勒維耶當年大約差 1 度。`, `<b>Found it!</b> It moved by the next night, so it is a planet, not a star: <b>Neptune</b>! Your direction was ${M.missDeg(pen.angle).toFixed(1)}° off; Le Verrier was about 1° off.`);
    }
    return '';
  }
  function kissTalk() {
    const P = PAIR[kiss.level], id = kiss.level;
    if (kiss.stage === 'done') return P.where[lang];
    if (kiss.stage === 'spin') return kiss.ok ? T('轉起來了！吊環一動也不動，因為兩顆星真的就是繞著這一點轉。', 'Round they go! The ring stays perfectly still, because this really is the point both of them circle.') : T('看吊環……它跟著轉、一直在畫圈圈！', 'Watch the ring… it is swinging round in circles!');
    if (kiss.note === 'wobble') return T('吊環在<b>畫圈圈</b>，表示它<b>不是</b>真正的平衡點：兩顆星其實是繞著另一個點轉。再把吊環挪一挪，讓它們不會歪！', 'The ring went <b>round in circles</b>, so it is <b>not</b> the real balance point: the two of them really circle another spot. Move the ring until they stay level!');
    if (isBalanced()) return T('<b>平衡了！</b>不會往哪一邊倒。按<b>「轉起來」</b>，看看它們怎麼繞。', '<b>Balanced!</b> It doesn’t tip either way. Press <b>“Spin them”</b> to see how they circle.');
    if (id === 'pluto' && !kiss.trail.length && Math.abs(kiss.pin) < 1) return T('冥王星比月亮還小，它的衛星<b>卡戎</b>卻有它一半那麼大。冥王星只比卡戎重大約 8 倍，平衡點會在哪裡？<b>拖動吊環</b>找找看！', 'Pluto is smaller than our Moon, yet its moon <b>Charon</b> is about half its size. Pluto is only about 8 times heavier than Charon. Where will the balance point be? <b>Drag the ring</b> to find it!');
    if (!kiss.trail.length && Math.abs(kiss.pin) < 1) return T('兩顆星互相拉著轉的時候，是一起繞著中間一個<b>平衡點</b>轉。把它們用線吊起來，<b>拖動白色的吊環</b>，找出不會歪的那一點！', 'When two worlds pull on each other, they circle together around a <b>balance point</b> between them. Hang them from a string and <b>drag the white ring</b> to find the spot where they stay level!');
    return off() > 0 ? T(`<b>${L(P.big)}</b>比較重，那邊往下掉了！把吊環往<b>${L(P.big)}</b>那邊挪一點。`, `<b>${L(P.big)}</b> is heavier, so that side drops! Move the ring towards <b>${L(P.big)}</b>.`) : T(`<b>${L(P.small)}</b>那邊往下掉了！把吊環往<b>${L(P.small)}</b>那邊挪回來一點。`, `The <b>${L(P.small)}</b> side drops! Move the ring back towards <b>${L(P.small)}</b>.`);
  }
  function dexCards() {
    return `<div class="dex"><h3>${T('筆尖探案卡', 'Pen-and-paper case cards')}<span>${cards.length} / ${CARDS.length}</span></h3>
      <div class="row five">${CARDS.map((c) => `<button type="button" data-card="${c.id}" class="${cards.includes(c.id) ? 'got' : 'locked'}${freshCard === c.id ? ' fresh' : ''}${openCard === c.id ? ' on' : ''}" ${cards.includes(c.id) ? '' : 'disabled'} aria-label="${cards.includes(c.id) ? L(c.name) : T('還沒收集', 'Not collected yet')}"><span class="big">${cards.includes(c.id) ? c.ico : '❔'}</span><small>${c.year}</small><span>${cards.includes(c.id) ? L(c.name) : '？'}</span></button>`).join('')}</div>
      ${openCard && cards.includes(openCard) ? `<p class="card" style="margin-top:8px"><b>${card(openCard).ico} ${card(openCard).year}｜${L(card(openCard).name)}</b><br>${L(card(openCard).text)}</p>` : `<p class="dex-hint">${T('收集到的卡片可以點開來看。', 'Tap a collected card to read it.')}</p>`}</div>`;
  }
  let openCard = null;
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    penKey = ''; kissKey = '';
    const focus = document.activeElement?.id;
    if (tab === 'pen') {
      const st = pen.stage, res = pen.res, passed = res && res.match >= M.PASS && st === 'result';
      const chart = st !== 'scope' && st !== 'found';
      const h = st === 'result' && !passed ? pen.hint?.id : null;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${penTalk()}</p></div>
        ${chart ? `<div class="chartbox"><h3>${T('📈 天王星的快慢紀錄', '📈 Uranus speed record')}<span>${T('跟「時刻表」比', 'compared with the timetable')}</span></h3>
          <canvas id="chart" role="img" aria-label="${T('圖表：天王星每年比預測快還是慢。紅點是觀測，金線是你算的。', 'Chart: each year, whether Uranus ran faster or slower than the timetable. Red dots are observations, the gold line is your calculation.')}"></canvas>
          <ul class="legend"><li><i class="old"></i>${T('舊紀錄（當成星星）', 'Old records (taken for a star)')}</li><li><i class="obs"></i>${T('觀測', 'Observed')}</li><li><i class="fit"></i>${T('你算的', 'Your calculation')}</li></ul></div>` : ''}
        ${st === 'intro' ? `<button class="cta" id="watch" type="button">▶ ${T('觀測天王星（1690–1846）', 'Observe Uranus (1690–1846)')}</button>` : ''}
        ${st === 'watch' ? `<button class="cta" type="button" disabled>🔭 ${T('觀測中……', 'Observing…')}</button>` : ''}
        ${st === 'guess' || st === 'result' || st === 'calc' ? `
          <div class="meters">
            <div class="meter"><span>${T('相符度', 'Match')}</span><b id="m-match" class="${passed ? 'good' : ''}">${res && st !== 'calc' ? `${Math.round(res.match * 100)}%` : '—'}</b><span class="bar"><i style="width:${res && st !== 'calc' ? res.match * 100 : 0}%"></i><span class="goal" style="left:${M.PASS * 100}%"></span></span></div>
            <div class="meter"><span>${T('神祕行星', 'Mystery planet')}</span><b id="m-dist"></b><span id="m-year" style="font-size:12.5px;color:var(--muted)"></span></div>
          </div>
          ${passed ? '' : `<div class="nudge" role="group" aria-label="${T('挪動神祕行星', 'Move the mystery planet')}">
            <button type="button" id="n-back" class="${h === 'back' ? 'hinted' : ''}" ${st === 'calc' ? 'disabled' : ''}>↻ ${T('往後', 'Back')}</button>
            <button type="button" id="n-ahead" class="${h === 'ahead' ? 'hinted' : ''}" ${st === 'calc' ? 'disabled' : ''}>↺ ${T('往前', 'Forward')}</button>
            <button type="button" id="n-closer" class="${h === 'closer' ? 'hinted' : ''}" ${st === 'calc' ? 'disabled' : ''}>⬋ ${T('近一點', 'Closer')}</button>
            <button type="button" id="n-farther" class="${h === 'farther' ? 'hinted' : ''}" ${st === 'calc' ? 'disabled' : ''}>⬈ ${T('遠一點', 'Farther')}</button></div>`}
          ${passed ? `<button class="cta next" id="scope" type="button">🔭 ${T('把望遠鏡對準這裡 →', 'Point the telescope here →')}</button>`
    : `<button class="cta" id="calc" type="button" ${st === 'calc' ? 'disabled' : ''}>✍️ ${st === 'calc' ? T('計算中……', 'Working it out…') : T('用筆算算看', 'Work it out')}</button>`}
          ${st === 'result' && !passed ? `<button class="ghost" id="rewatch" type="button">⟲ ${T('再看一次觀測', 'Watch the observations again')}</button>` : ''}` : ''}
        ${st === 'scope' ? `<div class="nudge two">
            <button type="button" id="map" aria-pressed="${pen.scope.map}" class="${pen.scope.note === 'star' ? 'hinted' : ''}" ${pen.scope.stage !== 'look' ? 'disabled' : ''}>🗺️ ${pen.scope.map ? T('收起星圖', 'Hide star chart') : T('對照星圖', 'Check the star chart')}</button>
            <button type="button" id="blink" aria-pressed="${pen.scope.blink}" ${pen.scope.stage !== 'look' ? 'disabled' : ''}>🌙 ${pen.scope.blink ? T('停止比較', 'Stop comparing') : T('比較兩個晚上', 'Compare two nights')}</button></div>
          <p class="card">${T('👆 在望遠鏡畫面裡<b>點那顆不是星星的小點</b>。', '👆 In the telescope view, <b>tap the dot that is not a star</b>.')}</p>` : ''}
        ${st === 'found' ? `<div class="result blue"><div class="head"><span class="big">🔵</span><h3>${T('你找到海王星了！', 'You found Neptune!')}<small>${T('第一顆先用數學算出來、才看到的行星', 'The first planet worked out with maths before it was seen')}</small></h3></div>
            <ul><li>${T(`你算的方向差 <b>${M.missDeg(pen.angle).toFixed(1)} 度</b>（勒維耶大約 1 度）`, `Your direction was <b>${M.missDeg(pen.angle).toFixed(1)}°</b> off (Le Verrier: about 1°)`)}</li>
              <li>${T(`你算出它要有 <b>${Math.round(pen.res.earths)} 個地球</b>重；真的海王星大約 17 個`, `You worked out <b>${Math.round(pen.res.earths)} Earths</b> of mass; the real Neptune is about 17`)}</li>
              <li>${T('繞太陽一圈大約 <b>165 年</b>：1846 年被發現，到 2011 年才繞完第一圈', 'One trip round the Sun takes about <b>165 years</b>: found in 1846, it finished its first lap in 2011')}</li>
              <li>${T('風每小時超過 <b>2,000 公里</b>；最大的衛星<b>崔頓</b>倒著繞圈圈', 'Winds of over <b>2,000 km an hour</b>; its biggest moon, <b>Triton</b>, goes round backwards')}</li></ul></div>
          <button class="cta next" id="next" type="button">${T('下一步：親一下就抓住 →', 'Next: a kiss that holds on →')}</button>
          <button class="ghost" id="pen-again" type="button">⟲ ${T('再算一次', 'Work it out again')}</button>` : ''}
        ${dexCards()}`;
      $('#watch')?.addEventListener('click', watch);
      $('#rewatch')?.addEventListener('click', watch);
      $('#calc')?.addEventListener('click', compute);
      $('#scope')?.addEventListener('click', openScope);
      $('#map')?.addEventListener('click', toggleMap);
      $('#blink')?.addEventListener('click', toggleBlink);
      $('#next')?.addEventListener('click', () => setTab('kiss'));
      $('#pen-again')?.addEventListener('click', againPen);
      for (const id of ['back', 'ahead', 'closer', 'farther']) $(`#n-${id}`)?.addEventListener('click', () => nudge(id));
      updatePen();
    } else {
      const P = PAIR[kiss.level], lv = kiss.level, all = pairs.length >= 2;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${kissTalk()}</p></div>
        <div class="levels" role="group" aria-label="${T('選一對', 'Choose a pair')}">${Object.keys(PAIR).map((k) => `<button type="button" data-level="${k}" aria-pressed="${k === lv}" class="${pairs.includes(k) ? 'got' : ''}" ${kiss.stage === 'spin' ? 'disabled' : ''}><span class="big">${PAIR[k].ico}</span>${L(PAIR[k].name)}</button>`).join('')}</div>
        <p class="card">⚖️ ${L(P.ratio)}${T('。', '. ')}${T('重的那一顆離平衡點比較近。', 'The heavier one sits closer to the balance point.')}</p>
        ${kiss.stage === 'balance' ? `<div class="nudge two"><button type="button" id="p-big">◀ ${T(`往${L(P.big)}`, `Towards ${L(P.big)}`)}</button><button type="button" id="p-small">${T(`往${L(P.small)}`, `Towards ${L(P.small)}`)} ▶</button></div>
          <button class="cta${isBalanced() ? ' alert' : ''}" id="spin" type="button">🌀 ${T('轉起來！', 'Spin them!')}</button>` : ''}
        ${kiss.stage === 'spin' ? `<button class="cta" type="button" disabled>🌀 ${T('轉呀轉……', 'Spinning…')}</button>` : ''}
        ${kiss.stage === 'done' ? `<div class="result blue"><div class="head"><span class="big">${P.ico}</span><h3>${lv === 'pluto' ? T('親一下就抓住！', 'A kiss that holds on!') : T('平衡點在地球裡面', 'The balance point is inside Earth')}${kiss.fresh ? `<span class="new">${T('新星星！', 'New star!')}</span>` : ''}<small>${L(P.name)}</small></h3></div>
            <p>${lv === 'pluto' ? T(`冥王星和卡戎大約每 ${M.CHARON_DAYS} 天一起轉一圈，兩個都<b>一直用同一面對著對方</b>，像親了一下就黏住了。冥王星的大愛心在背對卡戎的那一面。`, `Pluto and Charon go round together about every ${M.CHARON_DAYS} days, and each <b>always keeps the same face towards the other</b>, as if a kiss had stuck them together. Pluto’s big heart is on the side facing away from Charon.`) : T('月亮也一直用同一面對著地球，可是地球自己還在轉，所以只有月亮「黏住」了。', 'The Moon also keeps the same face towards Earth, but Earth keeps spinning, so only the Moon is “stuck”.')}</p></div>
          ${lv === 'earth' && !pairs.includes('pluto') ? `<button class="cta next" id="go-pluto" type="button">💗 ${T('換冥王星和卡戎 →', 'Now try Pluto and Charon →')}</button>` : ''}
          ${all ? `<p class="card">🏆 ${T('兩對都找到了！地球和月亮的平衡點在<b>地球裡面</b>；冥王星和卡戎的平衡點在<b>外面的太空</b>，所以天文學家常說它們像一對「雙星」。', 'Both pairs done! Earth and Moon balance at a point <b>inside Earth</b>; Pluto and Charon balance <b>out in space</b>, which is why astronomers often call them a “double” pair.')}</p>` : ''}
          <button class="ghost" id="kiss-again" type="button">⟲ ${T('再找一次', 'Find it again')}</button>` : ''}
        <div class="dex"><h3>${T('找到的平衡點', 'Balance points found')}<span>${pairs.length} / 2</span></h3>
          <div class="row two">${Object.keys(PAIR).map((k) => `<button type="button" data-level="${k}" class="${pairs.includes(k) ? 'got' : 'locked'}${kiss.fresh && k === lv ? ' fresh' : ''}" ${kiss.stage === 'spin' ? 'disabled' : ''}><span class="big">${PAIR[k].ico}</span><span>${L(PAIR[k].name)}</span><small>${pairs.includes(k) ? (k === 'earth' ? T('在地球裡面', 'inside Earth') : T('在太空裡', 'out in space')) : '？'}</small></button>`).join('')}</div></div>`;
      panel.querySelectorAll('[data-level]').forEach((b) => { b.onclick = () => chooseLevel(b.dataset.level); });
      $('#p-big')?.addEventListener('click', () => { ac(); setPin(kiss.pin - 4); pop(480, 0.06); updateKiss(); });
      $('#p-small')?.addEventListener('click', () => { ac(); setPin(kiss.pin + 4); pop(620, 0.06); updateKiss(); });
      $('#spin')?.addEventListener('click', spin);
      $('#go-pluto')?.addEventListener('click', () => chooseLevel('pluto'));
      $('#kiss-again')?.addEventListener('click', () => chooseLevel(kiss.level));
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    if (freshCard || kiss.fresh) setTimeout(() => { freshCard = null; kiss.fresh = false; }, 900);
    panel.querySelectorAll('[data-card]').forEach((b) => { b.onclick = () => { openCard = openCard === b.dataset.card ? null : b.dataset.card; renderPanel(); }; });
    setTouch();
    const note = $('.stage-note'); if (note) note.hidden = tab === 'pen' && pen.stage === 'scope';
  }
  let penKey = '';
  function updatePen() {
    if (tab !== 'pen') return;
    const dist = $('#m-dist');
    if (dist) {
      const key = `${pen.angle.toFixed(3)}|${pen.r}|${lang}`;
      if (key !== penKey) {
        penKey = key;
        dist.innerHTML = `${T(`${pen.r.toFixed(0)} <small>倍</small>`, `${pen.r.toFixed(0)} <small>AU</small>`)}`;
        $('#m-year').textContent = T(`離太陽是地球的 ${pen.r.toFixed(0)} 倍遠，${Math.round(M.years(pen.r))} 年繞一圈`, `${pen.r.toFixed(0)}× Earth’s distance, ${Math.round(M.years(pen.r))} years per orbit`);
      }
    }
    canvas?.setAttribute('aria-label', pen.stage === 'scope' ? T('望遠鏡畫面：很多星星和一個會動的小點。', 'Telescope view: many stars and one dot that moves.') : pen.stage === 'found' ? T('海王星的特寫：飛快的白雲，還有倒著繞圈的衛星崔頓。', 'Close-up of Neptune: racing white clouds and its moon Triton circling backwards.') : T(`外太陽系俯視圖，${Math.floor(pen.year)} 年：太陽、天王星和一顆神祕行星。`, `Outer Solar System seen from above, year ${Math.floor(pen.year)}: the Sun, Uranus and a mystery planet.`));
  }
  let kissKey = '';
  function updateKiss() {
    if (tab !== 'kiss' || kiss.stage !== 'balance') return;
    const key = `${kissTalk()}|${isBalanced()}`;
    if (key === kissKey) return; kissKey = key;
    const t = $('#talk'); if (t) t.innerHTML = kissTalk();
    $('#spin')?.classList.toggle('alert', isBalanced());
    canvas?.setAttribute('aria-label', T(`${L(PAIR[kiss.level].name)}用線吊起來，${isBalanced() ? '平衡了' : '歪向一邊'}。`, `${L(PAIR[kiss.level].name)} hanging from a string, ${isBalanced() ? 'balanced' : 'tipping to one side'}.`));
  }
  function setTouch() {
    if (!canvas) return;
    const drag = (tab === 'pen' && (pen.stage === 'guess' || pen.stage === 'result')) || (tab === 'kiss' && kiss.stage === 'balance');
    canvas.style.touchAction = drag ? 'none' : 'pan-y pinch-zoom';
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); $('#float').replaceChildren(); kissKey = ''; penKey = '';
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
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
          <p class="eyebrow">🎧 ${T('好奇號・太陽系 9–11 · 天王星、海王星、冥王星', 'Curiosity · Solar System 9–11 · Uranus, Neptune, Pluto')}</p>
          <h1>${T('用<em>筆尖</em>找行星', 'Finding a planet with a <em>pen</em>')}</h1>
          <p class="sub">${T('天王星走得一下快、一下慢，是誰在拉它？用計算找出看不見的行星，再看冥王星和卡戎親一下就抓住。', 'Uranus keeps speeding up and slowing down. Who is tugging it? Work out where an unseen planet is, then watch Pluto and Charon hold on with a kiss.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="pen" aria-selected="${tab === 'pen'}"><span class="n">1</span><span class="t">✍️ ${T('用筆尖找行星', 'Find it with a pen')}<small>${T('算出看不見的行星在哪', 'Work out where the unseen planet is')}</small></span></button>
          <button type="button" role="tab" data-tab="kiss" aria-selected="${tab === 'kiss'}"><span class="n">2</span><span class="t">💗 ${T('親一下就抓住', 'A kiss that holds on')}<small>${T('找出兩顆星的平衡點', 'Find where two worlds balance')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('太空', 'Space')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div id="toast" role="status" hidden></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('遙遠行星的三個祕密', 'Three secrets of the far planets')}</h2>
          <div class="steps">
            <article><div class="ico">🛏️</div><h3>${T('躺著走路的天王星', 'Uranus walks lying down')}</h3><p>${T('天王星的自轉軸倒了大約 98 度，好像躺著繞太陽。它繞一圈要 84 年，所以北極會有大約 42 年一直是白天、42 年一直是黑夜。發現它的赫歇爾是一位音樂家；到現在只有航海家 2 號在 1986 年飛過去拜訪過它。', 'Uranus’s axis is tipped over by about 98 degrees, so it rolls round the Sun lying on its side. One orbit takes 84 years, so its north pole gets about 42 years of daylight and then 42 years of night. Herschel, who found it, was a musician; only Voyager 2 has ever visited, in 1986.')}</p></article>
            <article><div class="ico">✍️</div><h3>${T('用數學找到的行星', 'A planet found with maths')}</h3><p>${T('海王星是第一顆先用數學算出來、才用望遠鏡找到的行星。它繞太陽一圈大約 165 年，1846 年被發現，到 2011 年才繞完第一圈。伽利略早在 1612 年就看過它，卻以為是星星。', 'Neptune was the first planet worked out with maths before anyone spotted it. It takes about 165 years to go round the Sun: found in 1846, it only finished its first lap in 2011. Galileo saw it back in 1612 but thought it was a star.')}</p></article>
            <article><div class="ico">🐢</div><h3>${T('冥王星還沒繞完一圈', 'Pluto hasn’t finished one lap')}</h3><p>${T('冥王星比月亮還小，1930 年被發現。它繞太陽一圈大約要 248 年，所以從被發現到現在，連一圈都還沒繞完，要等到 2178 年左右。', 'Pluto is smaller than our Moon and was found in 1930. One trip round the Sun takes about 248 years, so it has not even finished one lap since it was discovered. That will take until around 2178.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${T(C.podcast.ep, 'Curiosity · Solar System 10')}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽：好奇號・宇宙大冒險》太陽系系列的最後三集：躺著走路的天王星、用筆尖發現的海王星，還有親一下就抓住的冥王星和卡戎。', 'This experiment game goes with the last three Solar System episodes of Science Good Listen: Curiosity’s Space Adventure: Uranus walking lying down, Neptune found with a pen, and Pluto and Charon holding on with a kiss.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的行星島聽故事', 'Listen on Planet Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/hs9/">${T('天王星（第 9 集）', 'Uranus (episode 9)')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/hs11/">${T('冥王星（第 11 集）', 'Pluto (episode 11)')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); penKey = ''; kissKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    // 拖、點
    const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };
    let drag = null;
    const movePlanet = (x, y) => place(Math.atan2(-y, x) / D, Math.round(Math.hypot(x, y) / K * 2) / 2);
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e);
      if (tab === 'pen') {
        if (pen.stage === 'intro') { watch(); return; }
        if (pen.stage === 'scope') { tapSky(x, y); return; }
        if ((pen.stage === 'guess' || pen.stage === 'result') && Math.hypot(x, y) > K * (M.URANUS_AU + 1.5)) { ac(); drag = 'planet'; movePlanet(x, y); canvas.setPointerCapture(e.pointerId); }
      } else if (kiss.stage === 'balance') { ac(); drag = 'pin'; setPin(x); updateKiss(); canvas.setPointerCapture(e.pointerId); }
    };
    canvas.onpointermove = (e) => {
      if (!drag) return; const [x, y] = toWorld(e);
      if (drag === 'planet') movePlanet(x, y); else { setPin(x); updateKiss(); }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { if (drag) pop(drag === 'pin' ? 560 : 660, 0.07); drag = null; };
    canvas.onkeydown = (e) => {
      const k = e.key; let used = true;
      if (tab === 'pen' && (pen.stage === 'guess' || pen.stage === 'result')) {
        if (k === 'ArrowLeft') nudge('ahead'); else if (k === 'ArrowRight') nudge('back'); else if (k === 'ArrowUp') nudge('farther'); else if (k === 'ArrowDown') nudge('closer'); else if (k === 'Enter' || k === ' ') compute(); else used = false;
      } else if (tab === 'pen' && pen.stage === 'intro' && (k === 'Enter' || k === ' ')) watch();
      else if (tab === 'kiss' && kiss.stage === 'balance') {
        if (k === 'ArrowLeft') { setPin(kiss.pin - 3); updateKiss(); } else if (k === 'ArrowRight') { setPin(kiss.pin + 3); updateKiss(); } else if (k === 'Enter' || k === ' ') spin(); else used = false;
      } else used = false;
      if (used) e.preventDefault();
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 5);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'pen') { stepPen(dt); drawPen(); drawChart(); } else { stepKiss(dt); drawKiss(); updateKiss(); }
      screen();
      if (toastT > 0) { toastT -= dt; if (toastT <= 0) { const el = $('#toast'); if (el) el.hidden = true; } }
    }
    requestAnimationFrame(frame);
  }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__penplanet = { pen, kiss, M, watch, place, nudge, compute, finish: finishAnim, openScope, tapNeptune, tapStar, toggleMap, toggleBlink, againPen, setTab, chooseLevel, setPin, spin, finishSpin, LV, get bary() { return bigX() + LV[kiss.level].bary; }, get cards() { return cards; }, get pairs() { return pairs; }, get cam() { return cam; } };
})();
