'use strict';
// 地球的隱形斗篷——攪動地心撐開磁場防護罩，再用手指把地球轉扁。規則和數字來自 magshield-model.js。
(() => {
  const C = window.CONFIG, M = window.MagshieldModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'shield';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const fmt = (n) => Math.round(n).toLocaleString(lang ? 'en-US' : 'zh-TW');
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const blend = (a, b, t) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], t))).join(',')})`; };

  // ---------- 文字：四種轉法 ----------
  const SPIN = {
    still: {
      ico: '⚪', goal: ['不轉', 'No spin'], name: ['圓滾滾的球', 'A perfect ball'],
      story: ['不轉的時候，重力把每個地方都往中心拉得一樣緊，地球就會是一顆正圓的球。', 'With no spin, gravity pulls every part towards the centre just as hard, so the Earth would be a perfect ball.'],
      fact: ['金星轉得非常慢，轉一圈要兩百多個地球日，所以它幾乎是正圓的。', 'Venus spins very slowly, taking more than two hundred Earth days to turn once, so it is almost perfectly round.'],
    },
    earth: {
      ico: '🌍', goal: ['一天 24 小時', '24-hour day'], name: ['真的地球：有一點點扁', 'The real Earth: a little squashed'],
      story: [`一天轉一圈，赤道那一圈被往外甩，鼓出來一點點：赤道直徑大約 ${M.EQ_KM.toLocaleString('en-US')} 公里，兩極大約 ${M.POLE_KM.toLocaleString('en-US')} 公里，差了大約 43 公里。這種形狀叫「扁球體」。`, `Turning once a day flings the equator outwards a little: the Earth is about ${M.EQ_KM.toLocaleString('en-US')} km across the equator and about ${M.POLE_KM.toLocaleString('en-US')} km from pole to pole, a difference of about 43 km. This shape is called an “oblate spheroid”.`],
      fact: [`畫面誇張了很多！43 公里只有地球直徑的千分之三。如果地球是一顆籃球，赤道只比兩極多不到 1 毫米。按「看真實比例」試試。`, `The picture exaggerates a lot! 43 km is only three thousandths of the Earth's width. If the Earth were a basketball, the equator would be less than 1 mm wider than the poles. Try “true scale”.`],
    },
    double: {
      ico: '💨', goal: ['一天 12 小時', '12-hour day'], name: ['兩倍快：更扁了', 'Twice as fast: flatter still'],
      story: ['轉速變成兩倍，往外甩的效果大約變成四倍：赤道會比兩極多出大約 170 公里（簡化的估計）。', 'At twice the spin, the outward fling is about four times as strong: the equator would be about 170 km wider than the poles (a simplified estimate).'],
      fact: ['木星大約 10 小時就轉一圈，又是氣體做的大行星，所以它的赤道直徑比兩極多了九千多公里，扁得連照片上都看得出來。', 'Jupiter turns once in about 10 hours and is a giant ball of gas, so it is more than nine thousand km wider at the equator than at the poles. It is squashed enough to see in a photo.'],
    },
    fly: {
      ico: '🚀', goal: ['超級快', 'Super fast'], name: ['太快了！東西飄起來了', 'Too fast! Things float away'],
      story: ['如果一天只剩大約 1.4 小時（84 分鐘），赤道上「往外甩」的效果就和重力一樣大，東西會站不住、飄起來！', 'If a day lasted only about 1.4 hours (84 minutes), the outward fling at the equator would be as strong as gravity, and things would lift off and float!'],
      fact: ['別擔心，這只是想像。真的地球轉得很穩，一天的長度幾乎不會變。', 'Do not worry, this is only pretend. The real Earth spins very steadily and the length of a day hardly changes.'],
    },
  };

  // ---------- 狀態 ----------
  const E = { x: 55, y: 0 }, R = 46;          // 第一個玩法：地球的位置和大小
  const G = { x: 0, y: -8, r: 108 };          // 第二個玩法：地球的位置和大小
  const sh = { power: 0, shown: 0, air: 1, t: 0, started: false, done: false, failed: false, phase: 'calm', k: 0, passed: 0, aurora: 0, glow: 0, wide: 0, everUp: false, r0: 0, flash: 0, pulse: 0, note: '', noteT: 0 };
  const sp = { spin: 0, rot: 0.6, sq: 0, hold: 0, zone: null, last: null, show: null, fresh: null, real: false, fly: 0, started: false };
  let wind = [], puffs = [], sparks = [], trail = [], flyers = [], drops = [], windAcc = 0, coreRot = 0, stirSound = 0, lastPop = 0;
  let found = [], best = 0;
  try { found = JSON.parse(localStorage.getItem('kidsci-magshield-spins') || '[]').filter((k) => SPIN[k]); } catch { found = []; }
  try { best = clamp(Number(localStorage.getItem('kidsci-magshield-best')) || 0, 0, 1); } catch { best = 0; }
  /** 分頁上的數字：撐過三次太陽風暴、四種轉法都找到，就變成綠色的 ✓（存在 localStorage，重新整理也還在）。 */
  function tabMarks() {
    const done = { shield: best > 0, spin: found.length >= M.FINDS.length };
    document.querySelectorAll('.tabs [role=tab]').forEach((b, i) => { const n = b.querySelector('.n'); if (!n) return; const ok = done[b.dataset.tab]; n.classList.toggle('done', ok); n.textContent = ok ? '✓' : String(i + 1); });
  }
  const STARS = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(0.8, 2.1), tw: rnd(0.6, 2.4), ph: rnd(6.28), b: rnd(0.5, 1) }));
  // 大陸（很粗略）：經度、緯度、寬、高，單位是度
  const LAND = [[-100, 46, 30, 19], [-88, 20, 10, 9], [-60, -10, 17, 20], [-66, -38, 7, 13], [18, 14, 23, 15], [25, -14, 13, 18], [14, 50, 17, 9], [82, 52, 44, 15], [102, 28, 23, 12], [78, 17, 7, 9], [134, -25, 15, 10], [-40, 72, 11, 7]];
  const CLOUD = [[-150, 30, 20, 5], [-30, 12, 24, 5], [60, -30, 26, 5], [150, 44, 22, 5], [-90, -48, 22, 4], [40, 62, 18, 4], [170, -8, 18, 4]];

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
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, drag = null;
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小、換位置
  const VIEW = { shield: { x0: -235, x1: 235, y0: -215, y1: 215 }, spin: { x0: -240, x1: 240, y0: -222, y1: 222 } };
  const view = { ...VIEW.shield };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  const vis = () => ({ l: wx(0), r: wx(cw), t: wy(0), b: wy(ch) });
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 360;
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
  /** 用螢幕上的位置（像素）寫字。 */
  const textAt = (text, px, py, opt) => label(text, wx(px), wy(py), opt);
  function emoji(ch1, x, y, size, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.font = `${size}px system-ui, 'Apple Color Emoji', 'Noto Color Emoji', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
    ctx.fillText(ch1, 0, 0); ctx.restore();
  }
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(sx(x), 70, cw - 70)}px`; el.style.top = `${Math.max(64, sy(y))}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  function space() {
    screen();
    const g = ctx.createLinearGradient(0, 0, cw, ch);
    g.addColorStop(0, '#0d1638'); g.addColorStop(0.6, '#070c22'); g.addColorStop(1, '#04060f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    for (const s of STARS) { ctx.fillStyle = `rgba(255,255,255,${(0.45 + 0.4 * Math.sin(time * s.tw + s.ph)) * s.b})`; ctx.fillRect(s.x * cw, s.y * ch, s.r, s.r); }
    world();
  }
  /** 地球：a＝赤道半徑、c＝兩極半徑（畫面上的），rot＝轉到哪裡，dry＝大氣被吹掉多少（變得像火星）。 */
  function globe(cx, cy, a, c, rot, dry = 0) {
    const D = Math.PI / 180;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(cx, cy, a, c, 0, 0, 7); ctx.clip();
    const g = ctx.createRadialGradient(cx - a * 0.45, cy - c * 0.4, a * 0.1, cx, cy, a * 1.15);
    g.addColorStop(0, blend('#6fd0ff', '#d9a57c', dry)); g.addColorStop(1, blend('#1a62b8', '#7a4a34', dry));
    ctx.fillStyle = g; ctx.fillRect(cx - a - 2, cy - c - 2, a * 2 + 4, c * 2 + 4);
    const blob = (list, spin, fill) => {
      ctx.fillStyle = fill;
      for (const [lon, lat, w, h] of list) {
        const l = lon * D + spin, x = Math.cos(lat * D) * Math.sin(l), z = Math.cos(lat * D) * Math.cos(l);
        if (z < -0.2) continue;
        ctx.beginPath(); ctx.ellipse(cx + a * x, cy - c * Math.sin(lat * D), Math.max(0.5, a * w * D * clamp(z + 0.15, 0.06, 1)), c * h * D, 0, 0, 7); ctx.fill();
      }
    };
    blob(LAND, rot, blend('#5fbf6c', '#b06a45', dry));
    ctx.fillStyle = blend('#f4fbff', '#e6c9b4', dry * 0.8);
    ctx.beginPath(); ctx.ellipse(cx, cy - c, a * 0.46, c * 0.13, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, cy + c, a * 0.5, c * 0.15, 0, 0, 7); ctx.fill();
    if (dry < 0.85) blob(CLOUD, rot * 1.18 + 1, `rgba(255,255,255,${0.62 * (1 - dry)})`);
    const n = ctx.createLinearGradient(cx - a, 0, cx + a, 0);
    n.addColorStop(0, 'rgba(255,255,220,.12)'); n.addColorStop(0.45, 'rgba(3,8,25,0)'); n.addColorStop(1, 'rgba(3,8,25,.62)');
    ctx.fillStyle = n; ctx.fillRect(cx - a - 2, cy - c - 2, a * 2 + 4, c * 2 + 4);
    ctx.restore();
    ctx.strokeStyle = 'rgba(190,230,255,.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(cx, cy, a, c, 0, 0, 7); ctx.stroke();
  }
  function halo(cx, cy, a, c, thick, alpha) {
    if (alpha <= 0.01) return;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, c / a);
    const g = ctx.createRadialGradient(0, 0, a * 0.96, 0, 0, a + thick);
    g.addColorStop(0, `rgba(130,205,255,${0.75 * alpha})`); g.addColorStop(1, 'rgba(130,205,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, a + thick, 0, 7); ctx.fill(); ctx.restore();
  }

  // ---------- 隱形斗篷 ----------
  const storming = () => sh.phase === 'storm';
  const airR = () => R + 4 + 12 * sh.air;
  const mp = (c) => sh.r0 * Math.pow(2 / (1 + c), 0.6);                    // 防護罩的形狀：朝太陽那面最近，兩邊往後張開
  const mpPoint = (th, side, off = 0) => { const rm = mp(Math.cos(th)) + off; return [E.x - rm * Math.cos(th), E.y + side * rm * Math.sin(th)]; };
  function begin() { if (!sh.started) { sh.started = true; sh.t = 0; renderPanel(); } }
  function stir(rad) {
    if (sh.done || sh.failed) return;
    ac(); begin();
    sh.power = M.stir(sh.power, rad);
    if (time - stirSound > 0.11) { stirSound = time; tone('sine', 150 + sh.power * 300, 170 + sh.power * 340, 0.12, 0.05); }
    updateShield();
  }
  function tapStir() { if (sh.done || sh.failed) return; ac(); begin(); sh.power = M.tap(sh.power); pop(260 + sh.power * 420, 0.1); updateShield(); }
  function dynamoOff() { if (sh.done || sh.failed) return; ac(); begin(); sh.power = 0; sh.note = 'off'; sh.noteT = 6; tone('sawtooth', 260, 60, 0.6, 0.12); updateShield(); }
  function start(power = 0.9) { begin(); sh.power = power; updateShield(); }
  function again() {
    Object.assign(sh, { power: 0, shown: 0, air: 1, t: 0, started: false, done: false, failed: false, phase: 'calm', k: 0, passed: 0, aurora: 0, glow: 0, wide: 0, everUp: false, flash: 0, note: '', noteT: 0 });
    puffs = []; stopRoar(); renderPanel();
  }
  function stepShield(dt) {
    sh.noteT = Math.max(0, sh.noteT - dt); sh.flash = Math.max(0, sh.flash - dt * 1.6); sh.pulse = Math.max(0, sh.pulse - dt * 3);
    coreRot += dt * (0.5 + 7 * sh.shown);
    if (sh.started && !sh.done && !sh.failed) {
      sh.t += dt;
      const ph = M.stormPhase(sh.t);
      if (ph.phase !== sh.phase) {
        if (ph.phase === 'warn') { tone('square', 660, 640, 0.14, 0.08); tone('square', 880, 860, 0.2, 0.08, 0.18); }
        if (ph.phase === 'storm') { boom(0.5); sh.flash = 1; if (!reduce) shake = 0.5; floatText(T('哈——啾！', 'A-choo!'), vis().l + 110, -70); setRoar(0.14, 300, 0.4); }
        if (sh.phase === 'storm') { stopRoar(); if (sh.air > 0) { ding(); floatText(T(`撐過了！${ph.passed} / ${M.STORMS}`, `Made it! ${ph.passed} / ${M.STORMS}`), E.x, E.y - 110); } }
      }
      sh.phase = ph.phase; sh.k = ph.k; sh.passed = ph.passed;
      sh.power = M.decay(sh.power, dt);
      if (sh.power >= 0.5) sh.everUp = true;
      sh.air = Math.max(0, sh.air - M.airLoss(sh.power, storming(), dt));
      if (sh.air <= 0) { sh.failed = true; sh.power = 0; sh.phase = 'calm'; stopRoar(); tone('sawtooth', 300, 70, 0.9, 0.16); if (!reduce) shake = 0.4; renderPanel(); }
      else if (ph.phase === 'done') {
        sh.done = true; sh.phase = 'calm'; sh.power = Math.max(sh.power, 0.8);
        if (sh.air > best) { best = sh.air; try { localStorage.setItem('kidsci-magshield-best', String(Math.round(best * 100) / 100)); } catch { /* 存不了也沒關係 */ } }
        setTimeout(ding, 500); floatText(T('保住大氣了！', 'The air is safe!'), E.x, E.y - 130); renderPanel(); tabMarks();
      }
    }
    const storm = storming();
    sh.shown += (sh.power - sh.shown) * Math.min(1, dt * 6);
    const size = M.shieldSize(sh.shown, storm), want = size > 0.02 ? 30 + 120 * size : 0;
    sh.r0 += (want - sh.r0) * Math.min(1, dt * 5);
    const live = sh.started && !sh.failed;
    sh.glow += ((live ? M.auroraLevel(sh.power, storm) : 0) - sh.glow) * Math.min(1, dt * 2.5);
    sh.wide += ((storm ? 1 : 0) - sh.wide) * Math.min(1, dt * 2.5);
    stepWind(dt, storm, M.leak(size));
    for (const p of puffs) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx += 60 * dt; p.a -= dt * 0.6; }
    puffs = puffs.filter((p) => p.a > 0);
    for (const s of sparks) s.a -= dt * 3.5;
    sparks = sparks.filter((s) => s.a > 0);
    for (const s of trail) s.a -= dt * 2.2;
    trail = trail.filter((s) => s.a > 0);
    updateShield();
  }
  function ride(p, x, y, side, tail) {
    // 被磁力線抓住：沿著磁力線滑進南極或北極
    p.st = 2; p.u = 0; p.dur = tail ? 1.1 : 0.85; p.side = side;
    p.b = tail ? [x, y, E.x + R * 2.6, E.y + side * R * 0.35, E.x + R * 0.3, E.y + side * R * 0.9] : [x, y, E.x - sh.r0 * 0.5, E.y + side * sh.r0 * 0.72, E.x - R * 0.28, E.y + side * R * 0.9];
  }
  function stepWind(dt, storm, leakF) {
    const v = vis(), speed = storm ? 300 : 170;
    windAcc += dt * (storm ? 80 : 34);
    while (windAcc > 1) { windAcc--; wind.push({ x: v.l - 12, y: rnd(v.t, v.b), sp: speed * rnd(0.85, 1.15), vx: 1, vy: 0, pen: Math.random(), st: 0, hot: storm, off: rnd(1, 15) }); }
    const ra = airR(), shield = sh.r0 > 34;
    for (const p of wind) {
      if (p.st === 2) {
        p.u += dt / p.dur;
        if (p.u >= 1) { p.gone = true; sh.aurora++; sh.pulse = 1; if (time - lastPop > 0.16) { lastPop = time; pop(880 + rnd(500), 0.03); } continue; }
        const u = p.u, k = 1 - u, b = p.b, wig = Math.sin(u * 34) * 4 * k;
        p.x = k * k * b[0] + 2 * k * u * b[2] + u * u * b[4] + wig; p.y = k * k * b[1] + 2 * k * u * b[3] + u * u * b[5];
        continue;
      }
      if (p.st === 1) { p.vx += (1 - p.vx) * dt * 2.2; p.vy += (0 - p.vy) * dt * 2.2; const n = Math.hypot(p.vx, p.vy) || 1; p.vx /= n; p.vy /= n; }
      let nx = p.x + p.vx * p.sp * dt, ny = p.y + p.vy * p.sp * dt;
      const dx = nx - E.x, dy = ny - E.y, r = Math.hypot(dx, dy) || 1;
      if (shield && p.pen >= leakF) {
        const c = clamp(-dx / r, -1, 1);
        if (c > -0.86 && r < mp(c) + p.off) {
          const th = Math.acos(c), side = Math.abs(dy) > 1 ? Math.sign(dy) : (p.pen > 0.5 ? 1 : -1);
          const [ax, ay] = mpPoint(th, side, p.off), [bx, by] = mpPoint(th + 0.05, side, p.off), tl = Math.hypot(bx - ax, by - ay) || 1;
          p.vx = (bx - ax) / tl; p.vy = (by - ay) / tl; nx = ax; ny = ay;
          if (p.st === 0) {
            p.st = 1; if (sparks.length < 40) sparks.push({ x: ax, y: ay, a: 1 });
            if (th > 0.3 && th < 1.5 && Math.random() < (storm ? 0.3 : 0.17) && sh.started && !sh.failed) ride(p, ax, ay, side, false);
          }
        }
        if (p.st === 1 && !p.rolled && nx > E.x + 95) { p.rolled = true; if (Math.abs(dy) < sh.r0 * 1.6 && Math.random() < (storm ? 0.16 : 0.08) && sh.started && !sh.failed) ride(p, nx, ny, Math.sign(dy) || 1, true); }
      } else if (r < ra) {
        p.gone = true;
        if (sh.air > 0.01 && puffs.length < 70) puffs.push({ x: nx, y: ny, vx: rnd(30, 70), vy: (dy / r) * rnd(20, 50), a: 1, r: rnd(2.5, 5) });
      }
      if (r < R) p.gone = true;
      p.x = nx; p.y = ny;
      if (p.x > v.r + 30 || p.y < v.t - 60 || p.y > v.b + 60) p.gone = true;
    }
    wind = wind.filter((p) => !p.gone);
  }
  function drawSun() {
    const v = vis(), r = 150, cx = v.l - 92, cy = 0, warn = sh.phase === 'warn', storm = storming();
    const puff = warn ? 1 + 0.035 * sh.k * (reduce ? 0 : Math.sin(time * 16)) + 0.03 * sh.k : storm ? 1.05 - 0.05 * sh.k : 1 + (reduce ? 0 : 0.01 * Math.sin(time * 2));
    let g = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, r * 2.1);
    g.addColorStop(0, `rgba(255,${storm ? 150 : 190},70,${storm ? 0.75 : 0.5})`); g.addColorStop(1, 'rgba(255,150,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 2.1, 0, 7); ctx.fill();
    g = ctx.createRadialGradient(cx + 60, cy - 30, 10, cx, cy, r * puff);
    g.addColorStop(0, '#fff6c0'); g.addColorStop(0.6, '#ffc233'); g.addColorStop(1, storm || warn ? '#f2601c' : '#f78a1c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * puff, 0, 7); ctx.fill();
    // 太陽的臉：平常笑笑的，快打噴嚏時瞇眼張嘴
    const fx = cx + 122, ink = '#7a3206';
    ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    if (warn || storm) {
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(fx + d * 16, cy - 21); ctx.lineTo(fx + d * 7, cy - 16); ctx.lineTo(fx + d * 16, cy - 11); ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(fx + 2, cy + 8, storm ? 9 : 4 + 4 * sh.k, storm ? 11 : 4 + 5 * sh.k, 0, 0, 7); ctx.fill();
      if (storm) { ctx.strokeStyle = 'rgba(255,240,190,.9)'; ctx.lineWidth = 2; for (let i = -3; i <= 3; i++) { const f = (time * 2.2 + (i + 3) / 7) % 1; ctx.globalAlpha = 1 - f; ctx.beginPath(); ctx.moveTo(fx + 16 + f * 60, cy + 8 + i * (3 + f * 12)); ctx.lineTo(fx + 30 + f * 70, cy + 8 + i * (4 + f * 14)); ctx.stroke(); } ctx.globalAlpha = 1; }
    } else {
      for (const d of [-11, 11]) { ctx.beginPath(); ctx.arc(fx + d, cy - 16, 3.6, 0, 7); ctx.fill(); }
      ctx.beginPath(); ctx.arc(fx, cy + 2, 9, 0.25, Math.PI - 0.25); ctx.stroke();
    }
  }
  function fieldLines() {
    if (sh.r0 < 36) return;
    const a = clamp(sh.shown * 2, 0, 1) * (M.leak(M.shieldSize(sh.shown, storming())) > 0 ? 0.45 : 1), far = vis().r + 30;
    ctx.strokeStyle = `rgba(170,225,255,${0.5 * a})`; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    ctx.setLineDash([7, 7]); ctx.lineDashOffset = reduce ? 0 : -time * 16;
    for (const f of [0.44, 0.68, 0.92]) {
      const Lr = Math.max(R * 1.3, sh.r0 * f), lam0 = Math.acos(Math.sqrt(R / Lr));
      for (const side of [-1, 1]) {
        const st = side < 0 ? 1 : 1 + 1.3 * f * (sh.r0 / 150);
        ctx.beginPath();
        for (let i = 0; i <= 30; i++) { const lam = -lam0 + (2 * lam0 * i) / 30, rr = Lr * Math.cos(lam) ** 2, x = E.x + side * rr * Math.cos(lam) * st, y = E.y + rr * Math.sin(lam); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        ctx.stroke();
      }
    }
    for (const s of [-1, 1]) for (const k of [0.6, 1]) {
      ctx.beginPath(); ctx.moveTo(E.x + R * 0.14 * k, E.y + s * R * 0.97);
      ctx.bezierCurveTo(E.x + R * 0.5, E.y + s * (R + sh.r0 * 0.5 * k), E.x + sh.r0 * 1.3, E.y + s * sh.r0 * 0.95 * k, far, E.y + s * sh.r0 * 1.0 * k); ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  function shieldPath() { ctx.beginPath(); for (let i = -44; i <= 44; i++) { const th = (Math.abs(i) / 44) * 2.5, [x, y] = mpPoint(th, Math.sign(i) || 1); if (i === -44) ctx.moveTo(x, y); else ctx.lineTo(x, y); } }
  function drawShield() {
    space(); drawSun();
    const storm = storming(), size = M.shieldSize(sh.shown, storm), leaking = M.leak(size) > 0, has = sh.r0 > 36;
    if (storm) { screen(); ctx.fillStyle = 'rgba(255,130,40,.07)'; ctx.fillRect(0, 0, cw, ch); world(); }
    if (has) {
      shieldPath(); ctx.lineTo(vis().r + 60, E.y); ctx.closePath();
      const g = ctx.createRadialGradient(E.x, E.y, R, E.x, E.y, sh.r0 * 2.4);
      g.addColorStop(0, `rgba(90,170,255,${leaking ? 0.05 : 0.17})`); g.addColorStop(1, 'rgba(90,170,255,.02)');
      ctx.fillStyle = g; ctx.fill();
      fieldLines();
    }
    // 大氣、地球、地心
    halo(E.x, E.y, R, R, 4 + 13 * sh.air, 0.25 + 0.75 * sh.air);
    globe(E.x, E.y, R, R, time * 0.25, clamp(1 - sh.air * 1.15, 0, 1));
    const cr = R * 0.55;
    ctx.fillStyle = '#2a0f08'; ctx.beginPath(); ctx.arc(E.x, E.y, cr + 2.5, 0, 7); ctx.fill();
    let g = ctx.createRadialGradient(E.x, E.y, 2, E.x, E.y, cr);
    g.addColorStop(0, blend('#b45a1e', '#ffd46a', sh.shown)); g.addColorStop(1, blend('#7c2d12', '#ff7a1a', sh.shown));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(E.x, E.y, cr, 0, 7); ctx.fill();
    ctx.strokeStyle = `rgba(255,236,170,${0.35 + 0.6 * sh.shown})`; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const a0 = (reduce ? 0 : coreRot) + (i * Math.PI * 2) / 3; ctx.beginPath(); for (let j = 0; j <= 12; j++) { const u = j / 12, rr = mix(cr * 0.36, cr * 0.9, u), an = a0 + u * 2.1; if (j) ctx.lineTo(E.x + rr * Math.cos(an), E.y + rr * Math.sin(an)); else ctx.moveTo(E.x + rr * Math.cos(an), E.y + rr * Math.sin(an)); } ctx.stroke(); }
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(E.x, E.y, R * 0.19, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(E.x, E.y, cr + 2.5, 0, 7); ctx.stroke();
    // 兩極的極光
    if (sh.glow > 0.02) for (const s of [-1, 1]) {
      const y = E.y + s * R * 0.9, rx = R * (0.5 + 0.28 * sh.wide), ry = R * (0.26 + 0.12 * sh.wide), al = sh.glow * (0.8 + 0.2 * sh.pulse);
      g = ctx.createRadialGradient(E.x, y, 2, E.x, y, rx);
      g.addColorStop(0, `rgba(140,255,180,${0.95 * al})`); g.addColorStop(0.5, `rgba(80,255,190,${0.5 * al})`); g.addColorStop(1, 'rgba(80,255,190,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(E.x, y, rx, ry, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(180,255,210,${0.75 * al})`; ctx.lineWidth = 1.7;
      for (let i = -3; i <= 3; i++) { const x = E.x + i * R * 0.12 * (1 + 0.5 * sh.wide), h = (7 + 4 * Math.sin(time * 5 + i * 1.7)) * (1 + sh.wide); ctx.beginPath(); ctx.moveTo(x, y + s * 1); ctx.lineTo(x + i * 0.8, y + s * h); ctx.stroke(); }
    }
    // 太陽風、被吹走的空氣
    ctx.lineCap = 'round';
    for (const p of wind) {
      if (p.st === 2) { ctx.fillStyle = 'rgba(170,255,200,.95)'; ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, 7); ctx.fill(); continue; }
      ctx.strokeStyle = p.hot ? 'rgba(255,170,80,.95)' : p.st === 1 ? 'rgba(255,240,200,.95)' : 'rgba(255,224,150,.9)'; ctx.lineWidth = p.hot ? 2.6 : 2.2;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * (p.hot ? 13 : 8), p.y - p.vy * (p.hot ? 13 : 8)); ctx.stroke();
    }
    for (const p of puffs) { ctx.fillStyle = `rgba(170,220,255,${0.75 * p.a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1.6 - 0.6 * p.a), 0, 7); ctx.fill(); }
    if (has) {
      shieldPath();
      ctx.strokeStyle = leaking ? `rgba(255,120,100,${0.5 + 0.4 * Math.sin(time * 18)})` : storm ? 'rgba(255,210,150,.95)' : 'rgba(150,215,255,.9)';
      ctx.lineWidth = 2.6; ctx.shadowColor = leaking ? '#ff6a5a' : '#6fc6ff'; ctx.shadowBlur = 12 * cam.s * dpr; if (leaking) ctx.setLineDash([9, 9]);
      ctx.stroke(); ctx.shadowBlur = 0; ctx.setLineDash([]);
      for (const s of sparks) { ctx.fillStyle = `rgba(210,240,255,${s.a})`; ctx.beginPath(); ctx.arc(s.x, s.y, 5.5 * (1.3 - s.a), 0, 7); ctx.fill(); }
    }
    for (const s of trail) { ctx.fillStyle = `rgba(255,220,130,${0.8 * s.a})`; ctx.beginPath(); ctx.arc(s.x, s.y, 3.2 * s.a + 1, 0, 7); ctx.fill(); }
    // 還沒開始：手指繞著地球轉的提示
    if (!sh.started) {
      const a = time * 2.2, hr = R * 1.5;
      ctx.strokeStyle = 'rgba(255,220,130,.8)'; ctx.lineWidth = 2.4; ctx.setLineDash([6, 7]); ctx.beginPath(); ctx.arc(E.x, E.y, hr, a - 2.4, a - 0.25); ctx.stroke(); ctx.setLineDash([]);
      emoji('👆', E.x + hr * Math.cos(a), E.y + hr * Math.sin(a) + 12, 34);
    }
    // 標示
    const v = vis();
    label(T('太陽風 ➜', 'Solar wind ➜'), v.l + 62, wy(narrow ? 110 : Math.min(ch * 0.33, 128)), { size: 12.5, color: '#ffe3a0' }); // 窄螢幕：放低一點，讓開左上角「北極的夜空」
    if (has && !leaking) { const [lx, ly] = mpPoint(1.15, -1); label(T('隱形斗篷（磁場）', 'Invisible shield (magnetic field)'), lx + 58, Math.max(ly + 12, wy(54)), { size: 12.5, color: '#bfe6ff' }); }
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.3; ctx.beginPath();
    if (narrow) {   // 窄螢幕：寫在地球左下，不要和下面「火星」那行疊在一起
      ctx.moveTo(E.x - 6, E.y + cr * 0.6); ctx.lineTo(E.x - R - 2, E.y + R * 0.7); ctx.stroke();
      const dyn = T('地心發電機：滾燙的鐵水', 'The dynamo: churning liquid iron'), cut = dyn.search(/[：:]/);
      ctx.font = `700 11px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
      if (ctx.measureText(dyn).width > sx(E.x - R - 6) - 8 && cut > 0) {   // 放不下（英文）：分兩行
        label(dyn.slice(0, cut + 1), E.x - R - 6, E.y + R * 0.7 - 7 / cam.s, { size: 11, color: '#ffd9a0', align: 'right' });
        label(dyn.slice(cut + 1).trim(), E.x - R - 6, E.y + R * 0.7 + 7 / cam.s, { size: 11, color: '#ffd9a0', align: 'right' });
      } else label(dyn, E.x - R - 6, E.y + R * 0.7, { size: 11, color: '#ffd9a0', align: 'right' });
    } else {
      ctx.moveTo(E.x + 6, E.y + cr * 0.6); ctx.lineTo(E.x + 22, E.y + R + 26); ctx.stroke();
      label(T('地心發電機：滾燙的鐵水', 'The dynamo: churning liquid iron'), E.x + 26, E.y + R + 36, { size: 12, color: '#ffd9a0' });
    }
    if (sh.glow > 0.25) label(T('極光', 'Aurora'), E.x + R * 0.95 + 14, E.y - R * 1.02, { size: 12, color: '#a8ffc8' });
    drawSky(); drawMars();
    const mid = (cw + (cw < 480 ? 114 : 142) - 54) / 2 + 2;
    if (sh.phase === 'warn') textAt(T('☀️ 太陽要打噴嚏了！', '☀️ Sneeze coming!'), mid, 26, { size: 15, color: '#ffe08a' });
    else if (storm) textAt(T('💥 太陽風暴！', '💥 Solar storm!'), mid, 26, { size: 16, color: '#ffb27a' });
    else if (sh.started && !sh.done && !sh.failed) textAt(T(`太陽風暴 ${sh.passed} / ${M.STORMS}`, `Storms ${sh.passed} / ${M.STORMS}`), mid, 26, { size: 13, color: '#c6d3e0' });
    if (sh.flash > 0) { screen(); ctx.fillStyle = `rgba(255,236,190,${0.5 * sh.flash})`; ctx.fillRect(0, 0, cw, ch); world(); }
  }
  /** 左上角的小畫面：從北極的地面往上看，有沒有極光。 */
  function drawSky() {
    const small = cw < 480, w = small ? 104 : 132, h = small ? 66 : 84, x0 = 10, y0 = 10, al = Math.min(1, sh.glow * 1.7);
    screen(); ctx.save();
    ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.clip();
    const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, '#040b22'); g.addColorStop(1, '#10305a');
    ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 12; i++) ctx.fillRect(x0 + ((i * 37) % w), y0 + ((i * 23) % (h * 0.6)), 1.3, 1.3);
    if (al > 0.02) for (let j = 0; j < 3; j++) {
      const top = y0 + 6 + j * 5, hh = h * (0.42 + 0.2 * sh.wide) + j * 4;
      const cg = ctx.createLinearGradient(0, top, 0, top + hh);
      cg.addColorStop(0, `rgba(255,110,200,${0.75 * al * sh.wide})`); cg.addColorStop(0.35, `rgba(90,255,170,${0.85 * al})`); cg.addColorStop(1, 'rgba(90,255,170,0)');
      ctx.fillStyle = cg; ctx.beginPath();
      const wave = (px, k) => Math.sin(px * 0.07 + (reduce ? 0 : time * 1.3) + j * 2.1) * 5 * k;
      for (let px = 0; px <= w; px += 6) { const yy = top + wave(px, 1); if (px) ctx.lineTo(x0 + px, yy); else ctx.moveTo(x0 + px, yy); }
      for (let px = w; px >= 0; px -= 6) ctx.lineTo(x0 + px, top + hh + wave(px + 30, 1.6));
      ctx.fill();
    }
    ctx.fillStyle = '#e9f4ff'; ctx.beginPath(); ctx.ellipse(x0 + w * 0.4, y0 + h + 6, w * 0.8, 20, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#17324f'; ctx.beginPath(); ctx.moveTo(x0 + w * 0.78, y0 + h - 12); ctx.lineTo(x0 + w * 0.84, y0 + h - 30); ctx.lineTo(x0 + w * 0.9, y0 + h - 12); ctx.fill();
    ctx.fillStyle = '#5a3a2a'; ctx.fillRect(x0 + w * 0.2, y0 + h - 21, 18, 10); ctx.fillStyle = '#7c4a32'; ctx.beginPath(); ctx.moveTo(x0 + w * 0.2 - 3, y0 + h - 21); ctx.lineTo(x0 + w * 0.2 + 9, y0 + h - 29); ctx.lineTo(x0 + w * 0.2 + 21, y0 + h - 21); ctx.fill();
    ctx.fillStyle = '#ffd86a'; ctx.fillRect(x0 + w * 0.2 + 6, y0 + h - 18, 5, 5);
    ctx.restore();
    ctx.strokeStyle = al > 0.3 ? 'rgba(140,255,190,.8)' : 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.stroke();
    textAt(al > 0.3 ? T('✨ 北極的夜空：極光！', '✨ Arctic sky: aurora!') : T('北極的夜空', 'Arctic night sky'), x0 + 2, y0 + h + 13, { size: 11.5, align: 'left', color: al > 0.3 ? '#a8ffc8' : '#c6d3e0' });
  }
  /** 右下角的小畫面：沒有全球磁場的火星。 */
  function drawMars() {
    const w = 168, h = 46, x0 = cw - w - 8, y0 = ch - h - 26, mx = x0 + 30, my = y0 + h / 2;
    screen();
    ctx.fillStyle = 'rgba(8,14,32,.96)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.clip();
    ctx.strokeStyle = 'rgba(255,224,150,.8)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const f = (time * 1.1 + i * 0.37) % 1, yy = y0 + 6 + ((i * 9) % (h - 12)), xx = x0 + f * (w + 20) - 10; if (Math.hypot(xx - mx, yy - my) > 17) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - 6, yy); ctx.stroke(); } }
    for (let i = 0; i < 9; i++) { const f = (time * 0.45 + i / 9) % 1; ctx.fillStyle = `rgba(255,196,170,${0.7 * (1 - f)})`; ctx.beginPath(); ctx.arc(mx + 14 + f * (w - 50), my + Math.sin(i * 2.3) * 11 * (0.25 + f), 1.5 + 3 * f, 0, 7); ctx.fill(); }
    const g = ctx.createRadialGradient(mx - 5, my - 5, 2, mx, my, 15); g.addColorStop(0, '#f09a66'); g.addColorStop(1, '#a8482a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(mx, my, 14, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(110,40,20,.5)'; for (const [dx, dy, rr] of [[-4, 3, 3.4], [5, -4, 2.4], [3, 6, 2]]) { ctx.beginPath(); ctx.arc(mx + dx, my + dy, rr, 0, 7); ctx.fill(); }
    ctx.restore();
    textAt(T('火星：沒有全球磁場，空氣被吹走', 'Mars: no global magnetic field, air blown away'), cw - 8, y0 - 10, { size: 11.5, align: 'right', color: '#ffc9a8' });
  }

  // ---------- 扁扁的地球 ----------
  const dayText = (spin) => {
    if (spin < 0.02) return T('不轉', 'not spinning');
    const h = M.dayHours(spin);
    if (h >= 96) return T(`${Math.round(h / 24)} 天`, `${Math.round(h / 24)} days`);
    if (h >= 10) return T(`${Math.round(h)} 小時`, `${Math.round(h)} hours`);
    if (h >= 2) return T(`${h.toFixed(1)} 小時`, `${h.toFixed(1)} hours`);
    return T(`${Math.round(h * 60)} 分鐘`, `${Math.round(h * 60)} minutes`);
  };
  const bulgeText = (spin) => {
    if (spin < 0.02) return T('0 公里', '0 km');
    if (spin > M.ESTIMATE_MAX) return T('好幾百公里以上', 'many hundreds of km');
    const km = M.bulgeKm(spin), shown = km < 100 ? Math.max(1, Math.round(km)) : Math.round(km / 10) * 10;
    return T(`大約 ${fmt(shown)} 公里`, `about ${fmt(shown)} km`);
  };
  function touchSpin() { ac(); if (!sp.started) { sp.started = true; renderPanel(); } }
  function flickSpin(amount) { if (sp.fly > 0) return; touchSpin(); const before = sp.spin; sp.spin = M.flick(sp.spin, amount); if (Math.abs(sp.spin - before) > 0.02 && time - stirSound > 0.09) { stirSound = time; burst('bandpass', 500 + sp.spin * 120, 300 + sp.spin * 80, 0.12, 0.05); } }
  function push() { if (sp.fly > 0) return; touchSpin(); sp.spin = M.push(sp.spin); pop(300 + Math.min(900, sp.spin * 90), 0.09); updateSpin(); }
  function brake() { if (sp.fly > 0) return; touchSpin(); sp.spin = M.brake(sp.spin); tone('triangle', 240, 120, 0.16, 0.09); updateSpin(); }
  function setSpin(v) { touchSpin(); sp.spin = clamp(v, 0, M.FLY_SPIN * 1.15); }
  function toggleReal() { ac(); sp.real = !sp.real; pop(sp.real ? 700 : 480, 0.09); renderPanel(); }
  function discover(id) {
    sp.last = id; sp.show = id; sp.fresh = null;
    if (!found.includes(id)) { found.push(id); sp.fresh = id; try { localStorage.setItem('kidsci-magshield-spins', JSON.stringify(found)); } catch { /* 存不了也沒關係 */ } tabMarks(); }
    if (id === 'fly') {
      sp.fly = 3.4; boom(0.6); if (!reduce) shake = 0.6;
      flyers = ['🏠', '🌴', '🐘', '🚗', '🐄', '⛵', '🏠', '🌴'].map((e, i) => { const side = i % 2 ? 1 : -1; return { e, x: G.x + side * G.r * 1.1, y: G.y + rnd(-18, 18), vx: side * rnd(60, 150), vy: rnd(-150, -40), rot: 0, vr: rnd(-4, 4) }; });
      floatText(T('飛出去了！', 'Whoa, lift-off!'), G.x, G.y - 60);
    } else { ding(); floatText(T('找到了！', 'Found it!'), G.x, G.y - 60); }
    renderPanel();
  }
  function stepSpin(dt) {
    if (sp.fly > 0) {
      sp.fly -= dt;
      for (const f of flyers) { f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; }
      if (sp.fly <= 0) { sp.spin = 0; sp.started = false; sp.zone = null; sp.hold = 0; flyers = []; stopRoar(); renderPanel(); }
    } else {
      // 靠近目標速度時會自動對準，讀數才會剛好是 24 或 12 小時
      const at = !drag && (sp.zone === 'earth' || sp.zone === 'double') ? M.find(sp.zone) : null;
      sp.spin = at ? sp.spin + ((at.lo + at.hi) / 2 - sp.spin) * Math.min(1, dt * 3) : M.slow(sp.spin, dt);
    }
    sp.rot += dt * Math.min(9, sp.spin * 0.8);
    const z = sp.fly > 0 ? 'fly' : M.zoneOf(sp.spin);
    if (z !== sp.zone) { sp.zone = z; sp.hold = 0; if (!z) sp.last = null; }
    if (z === 'fly') { if (sp.fly <= 0) discover('fly'); }
    else if (z && sp.started && sp.last !== z) { sp.hold += dt; if (sp.hold >= M.HOLD_S) discover(z); }
    sp.sq += ((sp.real ? M.trueSquash(sp.spin) : M.squash(sp.spin)) - sp.sq) * Math.min(1, dt * 8);
    // 轉很快時，赤道甩出水珠
    if (sp.spin > 6 && drops.length < 60 && Math.random() < dt * sp.spin * 2) { const side = Math.random() < 0.5 ? -1 : 1; drops.push({ x: G.x + side * G.r * 1.15, y: G.y + rnd(-10, 10), vx: side * rnd(40, 120), vy: rnd(-60, 20), a: 1 }); }
    for (const d of drops) { d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 30 * dt; d.a -= dt * 1.3; }
    drops = drops.filter((d) => d.a > 0);
    if (sp.spin > 1.3 && sp.fly <= 0) setRoar(clamp((sp.spin - 1.3) * 0.012, 0, 0.11), 220 + sp.spin * 50, 0.4); else if (sp.fly <= 0) stopRoar();
    updateSpin();
  }
  function drawSpin() {
    space();
    const v = vis(), s = sp.sq, a = G.r * (1 + s * 0.38), c = G.r * (1 - s * 0.62);
    // 太陽光從左邊來
    let g = ctx.createRadialGradient(v.l - 40, G.y, 10, v.l - 40, G.y, 190);
    g.addColorStop(0, 'rgba(255,210,110,.55)'); g.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(v.l - 40, G.y, 190, 0, 7); ctx.fill();
    // 轉得快時的速度線
    if (sp.spin > 2.5 && !reduce) { ctx.strokeStyle = `rgba(255,255,255,${clamp((sp.spin - 2.5) * 0.05, 0, 0.4)})`; ctx.lineWidth = 2; ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const yy = G.y - c * 0.8 + i * c * 0.32, ph = (time * 3 + i * 0.37) % 1, ex = a * Math.sqrt(Math.max(0, 1 - ((yy - G.y) / c) ** 2)); ctx.beginPath(); ctx.moveTo(G.x + ex + 10 + ph * 26, yy); ctx.lineTo(G.x + ex + 30 + ph * 40, yy); ctx.stroke(); ctx.beginPath(); ctx.moveTo(G.x - ex - 30 - (1 - ph) * 40, yy); ctx.lineTo(G.x - ex - 10 - (1 - ph) * 26, yy); ctx.stroke(); } }
    // 地軸
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(G.x, G.y - c - 26); ctx.lineTo(G.x, G.y + c + 20); ctx.stroke();
    halo(G.x, G.y, a, c, 16, 0.9);
    globe(G.x, G.y, a, c, sp.rot);
    // 赤道
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.4; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.moveTo(G.x - a, G.y); ctx.lineTo(G.x + a, G.y); ctx.stroke();
    // 正圓的虛線，用來比較
    ctx.strokeStyle = 'rgba(255,230,150,.75)'; ctx.lineWidth = 1.6; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.arc(G.x, G.y, G.r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    // 赤道上的小房子、北極的旗子、南極的企鵝
    if (sp.fly <= 0) {
      const lx = Math.sin(sp.rot + 0.4), lz = Math.cos(sp.rot + 0.4);
      if (lz > 0.1) emoji('🏠', G.x + a * lx, G.y - 9, 13 + 7 * lz);
      emoji('🐧', G.x + 15, G.y + c - 11, 16);
    }
    emoji('🚩', G.x + 7, G.y - c - 22, 17);
    // 轉的方向
    if (sp.spin > 0.02) { ctx.strokeStyle = '#ffe08a'; ctx.fillStyle = '#ffe08a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(G.x, G.y - c - 12, 24, 7, 0, Math.PI * 0.15, Math.PI * 0.95); ctx.stroke(); ctx.beginPath(); ctx.moveTo(G.x + 28, G.y - c - 12); ctx.lineTo(G.x + 17, G.y - c - 13); ctx.lineTo(G.x + 23, G.y - c - 3); ctx.fill(); }
    for (const d of drops) { ctx.fillStyle = `rgba(150,215,255,${d.a})`; ctx.beginPath(); ctx.arc(d.x, d.y, 3, 0, 7); ctx.fill(); }
    for (const f of flyers) emoji(f.e, f.x, f.y, 24, f.rot);
    // 兩支量尺
    const tick = (x1, y1, x2, y2, col) => {
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      const an = Math.atan2(y2 - y1, x2 - x1);
      for (const [x, y, d] of [[x1, y1, 0], [x2, y2, Math.PI]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 8 * Math.cos(an + d + 0.5), y + 8 * Math.sin(an + d + 0.5)); ctx.lineTo(x + 8 * Math.cos(an + d - 0.5), y + 8 * Math.sin(an + d - 0.5)); ctx.fill(); }
    };
    const ey = G.y + G.r + 16, px = G.x + G.r * 1.19 + 24;
    tick(G.x - a, ey, G.x + a, ey, '#7fe0ff'); tick(px, G.y - c, px, G.y + c, '#ffb3d1');
    label(T('赤道', 'Equator'), G.x - a - 6, ey, { size: 12.5, color: '#7fe0ff', align: 'right' });
    label(T('兩極', 'Poles'), px, G.y - c - 14, { size: 12.5, color: '#ffb3d1' });
    // 上面的讀數
    textAt(T(`一天 = ${dayText(sp.spin)}`, `One day = ${dayText(sp.spin)}`), cw / 2, 24, { size: 17 });
    textAt(sp.spin < 0.02 ? T('赤道和兩極一樣寬', 'Equator and poles are the same width') : T(`赤道比兩極寬${bulgeText(sp.spin)}`, `Equator wider than poles by ${bulgeText(sp.spin)}`), cw / 2, 47, { size: 13, color: '#ffe08a' });
    textAt(sp.real ? T('🔍 真實比例：幾乎看不出來', '🔍 True scale: hard to tell') : T('畫面把「扁」誇張了很多', 'Squash is exaggerated'), cw - 10, ch - 15, { size: 11.5, align: 'right', color: sp.real ? '#ffe08a' : '#c6d3e0', weight: 600 });
    // 下面的轉速量尺
    const gx0 = -190, gw = 380, gy = G.y + G.r + 52, gp = (u) => gx0 + gw * u;
    ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(gp(0), gy); ctx.lineTo(gp(1), gy); ctx.stroke();
    g = ctx.createLinearGradient(gp(0.72), 0, gp(1), 0); g.addColorStop(0, 'rgba(255,90,70,0)'); g.addColorStop(1, 'rgba(255,90,70,.9)');
    ctx.strokeStyle = g; ctx.beginPath(); ctx.moveTo(gp(0.72), gy); ctx.lineTo(gp(1), gy); ctx.stroke();
    for (const f of M.FINDS) {
      const u = M.gauge(f.id === 'fly' ? M.FLY_SPIN : (f.lo + f.hi) / 2), got = found.includes(f.id), x = f.id === 'still' ? gp(0) : gp(u);
      if (f.id === 'earth' || f.id === 'double') { ctx.strokeStyle = got ? 'rgba(244,194,111,.95)' : 'rgba(127,224,255,.9)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(gp(M.gauge(f.lo)), gy); ctx.lineTo(gp(M.gauge(f.hi)), gy); ctx.stroke(); }
      ctx.fillStyle = got ? '#f4c26f' : '#22344e'; ctx.strokeStyle = got ? '#fff3d6' : 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, gy, 7, 0, 7); ctx.fill(); ctx.stroke();
      label((got ? '★ ' : '') + (f.id === 'fly' ? T('⚠ 84 分鐘', '⚠ 84 min') : f.id === 'still' ? T('不轉', 'Still') : T(`${Math.round(M.DAY_H / ((f.lo + f.hi) / 2))} 小時`, `${Math.round(M.DAY_H / ((f.lo + f.hi) / 2))} h`)), x, gy + 19, { size: 11.5, color: got ? '#f4c26f' : '#d3dde8', align: f.id === 'still' ? 'left' : f.id === 'fly' ? 'right' : 'center' });
    }
    const pu = gp(M.gauge(sp.spin));
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(pu, gy - 8); ctx.lineTo(pu - 7, gy - 21); ctx.lineTo(pu + 7, gy - 21); ctx.fill();
    if (sp.zone && sp.zone !== 'fly' && sp.started && sp.last !== sp.zone) { ctx.strokeStyle = '#7dffb0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(pu, gy, 13, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * sp.hold) / M.HOLD_S); ctx.stroke(); }
    // 還沒開始：手指往右撥的提示
    if (!sp.started && sp.fly <= 0) { const t = (time * 0.7) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); emoji('👉', G.x - 60 + t * 120, G.y + 28, 42); ctx.globalAlpha = 1; }
  }

  // ---------- 版面 ----------
  function shieldTalk() {
    const storm = storming(), size = M.shieldSize(sh.power, storm), leaking = M.leak(size) > 0;
    if (sh.failed) return T('大氣被吹光了……<b>火星</b>就是這樣：它很久以前失去了全球磁場，太陽風把空氣一點一點帶走。再試一次，別讓發電機停下來！', 'The air has all blown away… That is what happened to <b>Mars</b>: it lost its global magnetic field long ago, and the solar wind carried its air off bit by bit. Try again, and keep the dynamo going!');
    if (sh.done) return T(`撐過三次太陽風暴，保住了 <b>${Math.round(sh.air * 100)}%</b> 的大氣！地球的磁場就像一件<b>隱形斗篷</b>。接下來看看地球另一個祕密：它其實<b>有點扁</b>。`, `Three solar storms, and <b>${Math.round(sh.air * 100)}%</b> of the air is safe! Earth's magnetic field is like an <b>invisible shield</b>. Next, another Earth secret: it is actually <b>a little squashed</b>.`);
    if (!sh.started) return T(`太陽不停往外吹<b>太陽風</b>：一大堆帶電的小粒子，每秒飛大約 ${M.WIND_KM_S} 公里！<b>用手指繞著地球轉圈圈</b>，攪動地心的鐵水，啟動發電機。`, `The Sun never stops blowing out the <b>solar wind</b>: swarms of tiny charged particles flying about ${M.WIND_KM_S} km every second! <b>Circle your finger around the Earth</b> to stir the liquid iron in its core and start the dynamo.`);
    if (storm && leaking) return T('<b>防護罩被壓破了！</b>太陽風直接打在大氣上，把空氣吹走。快攪動地心！', '<b>The shield has been crushed!</b> The solar wind is hitting the air and blowing it away. Stir the core, quick!');
    if (storm) return T('太陽風暴把防護罩<b>壓扁</b>了，可是它撐住了！更多粒子滑進兩極，<b>極光變大了</b>。', 'The solar storm has <b>squeezed</b> the shield, but it is holding! More particles slide into the poles and <b>the aurora grows</b>.');
    if (sh.phase === 'warn') return sh.power >= M.NEED_STORM ? T('<b>太陽要打噴嚏了</b>（太陽風暴）！發電機夠強，防護罩應該撐得住。', '<b>The Sun is about to sneeze</b> (a solar storm)! The dynamo is strong enough, so the shield should hold.') : T('<b>太陽要打噴嚏了</b>（太陽風暴）！快把發電機攪到<b>一半以上</b>，防護罩才撐得住。', '<b>The Sun is about to sneeze</b> (a solar storm)! Stir the dynamo <b>past halfway</b> or the shield will not hold.');
    if (sh.power <= 0.01) return T('發電機停了，磁場不見了。太陽風直接撞上大氣，把空氣一點一點吹走。<b>快攪動地心！</b>', 'The dynamo has stopped and the magnetic field is gone. The solar wind hits the air and blows it away bit by bit. <b>Stir the core!</b>');
    if (leaking) return T('防護罩太小，擋不住！<b>再多繞幾圈</b>，讓地心的鐵水轉得更快。', 'The shield is too small to hold the wind back! <b>Circle a few more times</b> to get the liquid iron moving faster.');
    return T('看！粒子撞到磁場就<b>繞過去</b>了。有一些順著磁力線滑進南北極，撞到空氣就發光，那就是<b>極光</b>。', 'Look! Particles hit the magnetic field and <b>go around</b>. A few slide along the field lines to the poles and make the air glow. That is the <b>aurora</b>.');
  }
  function spinTalk() {
    if (sp.fly > 0) return T('<b>太快了！</b>赤道上的房子、大象和海水都被甩出去了！', '<b>Too fast!</b> Houses, elephants and the sea are being flung off the equator!');
    if (found.length >= M.FINDS.length && !sp.zone) return T('四種轉法你都找到了！轉得越快，赤道越鼓。真的地球只鼓出一點點，可是量得出來。', 'You found all four! The faster a planet spins, the more its equator bulges. The real Earth bulges only a tiny bit, but it can be measured.');
    if (!sp.started) return T('地球每天自己轉一圈。<b>用手指往右撥</b>地球，讓它轉起來！轉得越快，赤道那一圈就被甩得越鼓，像師傅甩披薩麵團。', 'The Earth turns once every day. <b>Flick it to the right</b> to make it spin! The faster it goes, the more the equator is flung outwards, like a chef spinning pizza dough.');
    if (sp.zone && sp.last !== sp.zone) return T('就是這個速度！<b>保持住</b>……', 'That is the speed! <b>Hold it there</b>…');
    if (sp.zone) return T('找到了！再試試別的速度：<b>往右撥</b>變快，<b>往左撥</b>煞車。', 'Found it! Now try another speed: <b>flick right</b> to go faster, <b>flick left</b> to brake.');
    const next = M.FINDS.find((f) => !found.includes(f.id));
    if (next && next.id === 'still') return T('<b>往左撥</b>或按「煞車」，讓地球完全停下來，看看它變成什麼形狀。', '<b>Flick left</b> or press “Brake” to stop the Earth completely and see what shape it takes.');
    if (next && next.id === 'earth') return sp.spin > 1.1 ? T('太快了一點。<b>往左撥</b>慢下來，目標是<b>一天 24 小時</b>。', 'A bit too fast. <b>Flick left</b> to slow down. Aim for a <b>24-hour day</b>.') : T('再快一點！目標是<b>一天 24 小時</b>，就是真的地球。', 'A little faster! Aim for a <b>24-hour day</b>, like the real Earth.');
    if (next && next.id === 'double') return sp.spin > 2.2 ? T('太快了。<b>往左撥</b>慢一點，目標是<b>一天 12 小時</b>。', 'Too fast. <b>Flick left</b> to slow down. Aim for a <b>12-hour day</b>.') : T('再快一點！目標是<b>一天 12 小時</b>，看看會多扁。', 'Faster! Aim for a <b>12-hour day</b> and see how flat it gets.');
    if (next) return T('敢不敢轉到<b>最快</b>？一直往右撥，看看量尺最右邊紅色的地方會發生什麼事。', 'Dare to spin it as <b>fast as it goes</b>? Keep flicking right and see what happens at the red end of the scale.');
    return T('<b>往右撥</b>變快，<b>往左撥</b>煞車。', '<b>Flick right</b> to go faster, <b>flick left</b> to brake.');
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'shield') {
      const st = M.stars(sh.air);
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${sh.done ? `<div class="result"><div class="head"><span class="big">🛡️</span><h3>${T('保住大氣了！', 'The air is safe!')}<small>${'⭐'.repeat(st)}${'☆'.repeat(3 - st)} · ${T(`最好紀錄 ${Math.round(best * 100)}%`, `Best so far ${Math.round(best * 100)}%`)}</small></h3></div>
          <p class="real">📍 ${T('朝太陽那一面，地球的防護罩平常大約伸到 10 個地球半徑那麼遠；太陽風暴時會被壓到大約 6 個。背對太陽那一面則被拉成一條長長的尾巴。', 'On the side facing the Sun, Earth’s shield usually reaches about 10 Earth radii out. A solar storm squeezes it to about 6. On the far side it is pulled out into a long tail.')}</p></div>
          <button class="cta next" id="next" type="button">${T('下一步：把地球轉扁 →', 'Next: spin the Earth flat →')}</button><button class="ghost" id="again" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
    : sh.failed ? `<div class="result bad"><div class="head"><span class="big">🔴</span><h3>${T('大氣被吹光了', 'The air has blown away')}<small>${T(`撐過 ${sh.passed} 次太陽風暴`, `Storms survived: ${sh.passed}`)}</small></h3></div>
          <p class="real">📍 ${T(`NASA 的 MAVEN 探測器量到：太陽風現在每秒還在從火星帶走大約 ${M.MARS_LOSS_G} 公克的氣體，太陽風暴來的時候更多。`, `NASA’s MAVEN spacecraft found that the solar wind still strips about ${M.MARS_LOSS_G} grams of gas from Mars every second, and more during solar storms.`)}</p></div>
          <button class="cta" id="again" type="button">🌍 ${T('再試一次', 'Try again')}</button>`
    : `<button class="cta" id="stir" type="button">🌀 ${T('攪動地心的鐵水', 'Stir the liquid iron')}</button><button class="ghost" id="off" type="button">🔌 ${T('把發電機關掉會怎樣？', 'What if the dynamo stops?')}</button>`}
        <div class="meters">
          <div class="meter"><span>🧲 ${T('地心發電機', 'Core dynamo')}</span><b id="m-power"></b><span class="bar need"><i id="m-powerbar"></i><em style="left:${M.NEED_STORM * 100}%"></em></span></div>
          <div class="meter"><span>🌬️ ${T('地球的大氣', "Earth's air")}</span><b id="m-air"></b><span class="bar"><i id="m-airbar"></i></span></div>
        </div>
        <ul class="missions" aria-label="${T('三個任務', 'Three missions')}">
          <li id="ms-0">${T('攪動地心，撐開防護罩', 'Stir the core and raise the shield')}</li><li id="ms-1">${T('讓粒子滑進兩極，點亮極光', 'Send particles to the poles to light the aurora')}</li><li id="ms-2"></li>
        </ul>`;
      $('#stir')?.addEventListener('click', tapStir);
      $('#off')?.addEventListener('click', dynamoOff);
      $('#again')?.addEventListener('click', again);
      $('#next')?.addEventListener('click', () => setTab('spin'));
      shKey = ''; updateShield();
    } else {
      const info = sp.show && SPIN[sp.show], next = M.FINDS.find((f) => !found.includes(f.id));
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="pair"><button class="cta" id="push" type="button">👉 ${T('推一下', 'Push')}</button><button class="cta cool" id="brake" type="button">✋ ${T('煞車', 'Brake')}</button></div>
        <button class="ghost toggle" id="real" type="button" aria-pressed="${sp.real}">🔍 ${sp.real ? T('回到誇張的畫法', 'Back to the exaggerated view') : T('看真實比例', 'Show true scale')}</button>
        ${info ? `<div class="result"><div class="head"><span class="big">${info.ico}</span><h3>${L(info.name)}${sp.fresh === sp.show ? `<span class="new">${T('新發現！', 'New find!')}</span>` : ''}<small>${L(info.goal)}</small></h3></div>
          <p>${L(info.story)}</p><p class="real">📍 ${L(info.fact)}</p></div>` : ''}
        <div class="meters">
          <div class="meter"><span>${T('一天有多長', 'Length of a day')}</span><b id="m-day"></b></div>
          <div class="meter"><span>${T('赤道比兩極寬', 'Equator wider by')}</span><b id="m-bulge"></b></div>
        </div>
        <div class="dex"><h3>${T('我找到的轉法', 'Spins I have found')}<span>${found.length} / ${M.FINDS.length}</span></h3>
          <div class="row four">${M.FINDS.map((f) => `<div class="${found.includes(f.id) ? 'got' : 'locked'}${sp.fresh === f.id ? ' fresh' : ''}"><span class="big">${found.includes(f.id) ? SPIN[f.id].ico : '❔'}</span><span>${L(SPIN[f.id].goal)}</span></div>`).join('')}</div>
          <p class="dex-hint">${next ? T('在量尺上的目標停 2 秒就算找到。', 'Hold a target on the scale for 2 seconds to find it.') : T('全部找到了！', 'All found!')}</p></div>`;
      $('#push')?.addEventListener('click', push);
      $('#brake')?.addEventListener('click', brake);
      $('#real')?.addEventListener('click', toggleReal);
      spKey = ''; updateSpin();
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let shKey = '', spKey = '';
  function updateShield() {
    if (tab !== 'shield' || !$('#m-power')) return;
    const storm = storming(), talk = shieldTalk(), auroraOk = sh.aurora >= M.AURORA_GOAL;
    const key = `${talk}|${Math.round(sh.power * 50)}|${Math.round(sh.air * 100)}|${sh.passed}|${auroraOk}|${sh.everUp}|${sh.phase}`;
    if (key === shKey) return; shKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const need = storm || sh.phase === 'warn' ? M.NEED_STORM : M.NEED_CALM, weak = sh.power < need;
    $('#m-power').textContent = sh.power <= 0.01 ? T('停了', 'Stopped') : weak ? T('太弱', 'Too weak') : sh.power < 0.75 ? T('夠用', 'Enough') : T('很強', 'Strong');
    $('#m-powerbar').style.width = `${sh.power * 100}%`;
    $('#m-powerbar').style.background = weak ? '#ff6b5a' : '';
    $('#m-air').textContent = `${Math.round(sh.air * 100)}%`;
    $('#m-airbar').style.width = `${sh.air * 100}%`;
    $('#m-airbar').style.background = sh.air > 0.4 ? 'linear-gradient(90deg,#3fa9de,#9fe3f5)' : '#ff6b5a';
    $('#ms-0').classList.toggle('done', sh.everUp);
    $('#ms-1').classList.toggle('done', auroraOk);
    $('#ms-2').textContent = T(`撐過三次太陽風暴（${sh.passed}／${M.STORMS}）`, `Ride out three solar storms (${sh.passed}/${M.STORMS})`);
    $('#ms-2').classList.toggle('done', sh.done);
    $('#stir')?.classList.toggle('alert', sh.started && weak);
    canvas?.setAttribute('aria-label', T(`太空的圖：太陽在左邊吹出太陽風，地球的防護罩${M.holds(sh.power, storm) ? '把它擋開了' : '沒有擋住'}，${storm ? '太陽風暴中，' : ''}大氣剩 ${Math.round(sh.air * 100)}%。右下角是沒有全球磁場的火星。`, `Space picture: the Sun on the left blows the solar wind, and Earth's shield is ${M.holds(sh.power, storm) ? 'turning it aside' : 'not holding it back'}${storm ? ' during a solar storm' : ''}. Air left: ${Math.round(sh.air * 100)}%. Bottom right: Mars, with no global magnetic field.`));
  }
  function updateSpin() {
    if (tab !== 'spin' || !$('#m-day')) return;
    const talk = spinTalk(), day = dayText(sp.spin), bulge = bulgeText(sp.spin), key = `${talk}|${day}|${bulge}`;
    if (key === spKey) return; spKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#m-day').textContent = day; $('#m-bulge').textContent = bulge;
    canvas?.setAttribute('aria-label', T(`會轉的地球：一天 ${day}，赤道比兩極寬${bulge}。`, `A spinning Earth: one day is ${day}, and the equator is wider than the poles by ${bulge}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); drag = null; $('#float').replaceChildren();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'shield' ? 'none' : 'pan-y';
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [wx(e.clientX - r.left), wy(e.clientY - r.top)]; };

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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('地球的超能力', "Earth's superpowers")}</p>
          <h1>${T('地球的<em>隱形斗篷</em>', "Earth's <em>invisible shield</em>")}</h1>
          <p class="sub">${T('地球肚子裡有一台發電機，撐開看不見的磁場擋住太陽風。還有，地球其實有點扁！', 'A dynamo deep inside the Earth holds up an unseen magnetic field against the solar wind. And the Earth is actually a little squashed!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="shield" aria-selected="${tab === 'shield'}"><span class="n">1</span><span class="t">🧲 ${T('隱形斗篷', 'Invisible shield')}<small>${T('擋住太陽風、點亮極光', 'Block the solar wind, light the aurora')}</small></span></button>
          <button type="button" role="tab" data-tab="spin" aria-selected="${tab === 'spin'}"><span class="n">2</span><span class="t">🌍 ${T('扁扁的地球', 'Squashed Earth')}<small>${T('用手指把地球轉扁', 'Spin the Earth flat')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('太空', 'Space')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('地球的三個祕密', 'Three Earth secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🌀</div><h3>${T('肚子裡有一台發電機', 'A dynamo in its belly')}</h3><p>${T('地球的外核是一大圈滾燙的液態鐵。它一邊翻滾、一邊跟著地球自轉，就像發電機一樣產生磁場。磁場伸到太空裡，變成一件看不見的斗篷，把太陽風擋開；滑進兩極的粒子撞到空氣，就變成極光。', 'Earth’s outer core is a deep layer of scorching liquid iron. As it churns and turns with the spinning planet, it works like a dynamo and makes a magnetic field. The field reaches out into space as an unseen shield that turns the solar wind aside. Particles that slide in at the poles hit the air and become the aurora.')}</p></article>
            <article><div class="ico">🔴</div><h3>${T('火星的空氣被吹走了', 'Mars had its air blown away')}</h3><p>${T(`火星很久以前失去了全球磁場。NASA 的 MAVEN 探測器量到，太陽風現在每秒還在從火星帶走大約 ${M.MARS_LOSS_G} 公克的氣體，太陽風暴時更多。幾十億年下來，火星的空氣就變得很稀薄。`, `Mars lost its global magnetic field long ago. NASA’s MAVEN spacecraft found that the solar wind still strips about ${M.MARS_LOSS_G} grams of gas from Mars every second, and more during solar storms. Over billions of years that left Mars with very thin air.`)}</p></article>
            <article><div class="ico">🏀</div><h3>${T('地球其實有點扁', 'The Earth is a little squashed')}</h3><p>${T(`地球一直在轉，赤道那一圈被往外甩，所以赤道直徑比兩極多了大約 43 公里，是個「扁球體」。不過只差千分之三：如果地球是一顆籃球，只差不到 1 毫米，用眼睛根本看不出來。`, `The Earth is always spinning, which flings its equator outwards. So it is about 43 km wider across the equator than from pole to pole: an “oblate spheroid”. That is only three parts in a thousand. If the Earth were a basketball the difference would be under 1 mm, far too small to see.`)}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：地球的隱形斗篷、會搬家的磁極、胖胖的扁球體，還有偷偷賽跑的大陸。', 'This experiment game goes with this episode of Science Good Listen: Earth’s invisible cloak, magnetic poles that wander, its plump squashed shape and continents in a slow race.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的火山島聽故事', 'Listen on Volcano Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); shKey = ''; spKey = '';
    canvas.style.touchAction = tab === 'shield' ? 'none' : 'pan-y';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e); ac();
      drag = { px: e.clientX, a: Math.atan2(y - E.y, x - E.x) };
      try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒抓到也沒關係 */ }
      if (tab === 'shield') { stir(0.5); trail.push({ x, y, a: 1 }); } else touchSpin();
    };
    canvas.onpointermove = (e) => {
      if (!drag) return;
      const [x, y] = toWorld(e);
      if (tab === 'shield') {
        if (Math.hypot(x - E.x, y - E.y) < 10) return;
        const a = Math.atan2(y - E.y, x - E.x); let d = a - drag.a;
        if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
        drag.a = a; stir(Math.min(0.7, Math.abs(d))); if (trail.length < 50) trail.push({ x, y, a: 1 });
      } else { const dx = (e.clientX - drag.px) / cam.s; drag.px = e.clientX; flickSpin(dx / G.r); }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { drag = null; };
    canvas.onkeydown = (e) => {
      if (tab === 'shield') { if (e.key === ' ' || e.key === 'Enter') { tapStir(); e.preventDefault(); } }
      else if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') { push(); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { brake(); e.preventDefault(); }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel(); tabMarks();
  }

  function frame(now) {
    requestAnimationFrame(frame);   // 先排好下一格：這一格就算出錯，遊戲也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'shield') { stepShield(dt); drawShield(); } else { stepSpin(dt); drawSpin(); }
      screen();
    }
  }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__magshield = { sh, sp, E, G, M, start, stir, tapStir, dynamoOff, again, setTab, push, brake, flickSpin, setSpin, toggleReal, get found() { return found; }, get best() { return best; }, get cam() { return cam; }, get wind() { return wind; } };
})();
