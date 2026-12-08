'use strict';
// 追彗星！——拖著 67P 彗星繞太陽、看它長出兩條尾巴，再到橡皮鴨彗星上跳一跳。規則和數字來自 cometchase-model.js。
(() => {
  const C = window.CONFIG, M = window.CometModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'tails';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const TAU = Math.PI * 2;

  // ---------- 文字：彗星的三個部分 ----------
  const PART = {
    coma: { ico: '🌫️', name: ['彗髮', 'Coma'], color: '#cfe9ff', desc: ['冰被太陽曬到，直接變成氣體噴出來，帶著灰塵把彗核包成一團霧。羅塞塔號聞到裡面有<b>臭雞蛋和馬廄</b>的味道！', 'Sunlight turns the ice straight into gas, which bursts out with dust and wraps the nucleus in a fuzzy cloud. Rosetta sniffed <b>rotten eggs and a horse stable</b> in it!'] },
    ion: { ico: '💙', name: ['離子尾', 'Ion tail'], color: '#7cc8ff', desc: ['藍色的這條是帶電的氣體，被太陽吹出來的<b>太陽風</b>吹走，所以永遠<b>直直的背對太陽</b>。', 'The blue one is electrically charged gas. The <b>solar wind</b> blowing out from the Sun sweeps it away, so it always points <b>straight away from the Sun</b>.'] },
    dust: { ico: '✨', name: ['塵埃尾', 'Dust tail'], color: '#ffe3a3', desc: ['黃白色的這條是灰塵。灰塵比較重，被陽光慢慢推開，所以<b>彎彎的、落在軌道後面</b>。', 'The yellow-white one is dust. Dust is heavier and sunlight pushes it away only slowly, so it <b>curves and lags behind along the orbit</b>.'] },
  };
  const PARTS = ['coma', 'ion', 'dust'];

  // ---------- 狀態 ----------
  const load = (key, def) => { try { return Object.assign(def, JSON.parse(localStorage.getItem(key) || '{}')); } catch { return def; } };
  const save = (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* 存不了也沒關係 */ } };
  const tm = load('kidsci-cometchase-tails', { woke: false, longest: false, front: false, parts: [] });
  tm.parts = Array.isArray(tm.parts) ? tm.parts.filter((p) => PART[p]) : [];
  const hm = load('kidsci-cometchase-hops', { back: false, t101: false, jade: false, philae: false, best: 0, lost: 0 });
  const orb = { u: 3.55, play: false, dragging: false, note: '', noteT: 0, part: null, partT: 0, fresh: null, flash: 0, wind: [], celebrated: false };
  const hop = { v: 0.2, stage: 'ready', t: 0, D: 1, T: 0, h: 0, r: M.R0, last: null, charge: false, note: '', noteT: 0, ph: null, squat: 0, puff: 0, ship: null, celebrated: false };
  const tailsDone = () => tm.woke && tm.longest && tm.front && tm.parts.length >= 3;
  const hopsDone = () => hm.back && hm.t101 && hm.jade && hm.philae;
  orb.celebrated = tailsDone(); hop.celebrated = hopsDone();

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
  const view = { x0: -6.1, x1: 3.0, y0: -3.55, y1: 3.55 };
  let cam = { s: 1, ox: 0, oy: 0 };
  function hopView() {
    let hv = 1200;
    if (hop.stage === 'ready') hv = Math.max(hv, Math.min(9000, M.escapes(hop.v) ? 9000 : M.apex(hop.v) * 1.05));
    else if (hop.stage === 'fly') hv = Math.max(hv, hop.h, Math.min(M.apex(hop.v), 2600));
    else if (hop.stage === 'lost' || hop.stage === 'rescue') hv = Math.max(hv, hop.h);
    else if (hop.stage === 'land' && hop.last) hv = Math.max(hv, Math.min(9000, hop.last.h));
    else if (hop.stage === 'philae') hv = 1300;
    const y0 = -(M.R0 + hv * 1.25) - 600, y1 = 1900 + hv * 0.04, half = (y1 - y0) * 0.72;
    return { x0: -250 - half, x1: -250 + half, y0, y1 };
  }
  const viewTarget = () => (tab === 'tails' ? { x0: -6.1, x1: 3.0, y0: -3.55, y1: 3.55 } : hopView());
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const px = (n) => n / cam.s;   // 螢幕上的 n 像素等於世界座標多少
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };
  const toScreen = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, viewTarget()); fit();
  }
  function world() { const j = shake > 0 && !reduce ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  /** 螢幕座標的標籤（label 是世界座標）。 */
  function labelS(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const p = clamp(x, lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, p, y);
    ctx.fillStyle = color; ctx.fillText(text, p, y);
    world();
  }
  const label = (text, x, y, opt) => labelS(text, sx(x), sy(y), opt);
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(sx(x), Math.min(cw / 2, 140), Math.max(cw / 2, cw - 140))}px`; el.style.top = `${clamp(sy(y), 64, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  const STARS = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(0.4, 1.5), w: rnd(TAU) }));
  function space(top = '#050a18', bottom = '#0d1733') {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, top); g.addColorStop(1, bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    for (const s of STARS) { ctx.globalAlpha = reduce ? 0.7 : 0.45 + 0.4 * Math.sin(time * 1.6 + s.w); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * cw, s.y * ch, s.r, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    world();
  }
  const fmtH = (h) => (h < 1000 ? T(`${Math.round(h)} 公尺`, `${Math.round(h)} m`) : T(`${(h / 1000).toFixed(1)} 公里`, `${(h / 1000).toFixed(1)} km`));
  function fmtT(s) {
    const m = Math.round(s / 60);
    if (m < 60) return T(`${Math.max(1, m)} 分鐘`, `${Math.max(1, m)} min`);
    const hh = Math.floor(m / 60), mm = m % 60;
    if (hh < 24) return T(`${hh} 小時 ${mm} 分`, `${hh} h ${mm} min`);
    return T(`${Math.floor(hh / 24)} 天 ${hh % 24} 小時`, `${Math.floor(hh / 24)} d ${hh % 24} h`);
  }
  const fmtV = (v) => T(`每秒 ${v.toFixed(2)} 公尺`, `${v.toFixed(2)} m/s`);

  // ---------- 長出兩條尾巴 ----------
  const PLANET = { earth: { name: ['地球', 'Earth'], col: '#5aa9ff', r: 5, yr: 1, ph: 2.2 }, mars: { name: ['火星', 'Mars'], col: '#ff7a52', r: 4, yr: 1.881, ph: 4.1 }, jupiter: { name: ['木星', 'Jupiter'], col: '#e3b98a', r: 8, yr: 11.86, ph: 2.75 } };
  for (let i = 0; i < 46; i++) orb.wind.push({ a: rnd(TAU), r: rnd(0.3, 6.5), v: rnd(0.9, 1.5) });
  const years = () => (orb.u - M.E * Math.sin(orb.u)) / TAU * M.PERIOD;
  /** 兩條尾巴在畫面上的位置（螢幕座標），畫圖和點擊都用這個。 */
  function tailGeom() {
    const u = orb.u, [cx, cy] = M.pos(u), act = M.activity(M.dist(u)), [ax, ay] = M.antiSun(u);
    const ion = 1.45 * act, dust = 1.1 * act;
    const dustPts = []; for (let i = 0; i <= 24; i++) { const s = i / 24, [dx, dy] = M.dustPoint(u, s, dust); dustPts.push([cx + dx, cy + dy, s]); }
    return { cx, cy, act, ax, ay, ion, dust, ionEnd: [cx + ax * ion, cy + ay * ion], dustPts };
  }
  function segDist(p, a, b) { const vx = b[0] - a[0], vy = b[1] - a[1], l = vx * vx + vy * vy || 1, t = clamp(((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / l, 0, 1); return Math.hypot(p[0] - a[0] - vx * t, p[1] - a[1] - vy * t); }
  function nearestU(x, y) {
    let best = orb.u, bd = Infinity;
    for (let i = 0; i < 720; i++) { const u = (i / 720) * TAU, [px2, py2] = M.pos(u), d = Math.hypot(px2 - x, py2 - y); if (d < bd) { bd = d; best = u; } }
    // 接在現在的 u 附近，讓時間連續（行星不會跳來跳去）
    const k = Math.round((orb.u - best) / TAU);
    return { u: best + k * TAU, d: bd };
  }
  function moveTo(u) {
    const du = u - orb.u;
    orb.u = u;
    if (Math.abs(du) > 0.002) orb.touched = true;
  }
  function togglePlay() { ac(); orb.play = !orb.play; orb.touched = true; pop(orb.play ? 640 : 360, 0.1); renderPanel(); }
  function nudge(du) { ac(); orb.play = false; moveTo(orb.u + du); }
  function say(n) { orb.note = n; orb.noteT = 4.5; }
  function collect(id) {
    if (!PART[id]) return;
    const g = tailGeom();
    if (g.act < 0.08) { say('sleep'); tone('sine', 300, 220, 0.25, 0.12); updateTails(true); return; }
    ac(); orb.part = id; orb.partT = 2.6; say(`part:${id}`);
    const at = id === 'coma' ? [g.cx, g.cy - 0.3] : id === 'ion' ? [g.cx + g.ax * g.ion * 0.6, g.cy + g.ay * g.ion * 0.6] : g.dustPts[14];
    if (!tm.parts.includes(id)) { tm.parts.push(id); orb.fresh = id; save('kidsci-cometchase-tails', tm); ding(); floatText(L(PART[id].name), at[0], at[1]); renderPanel(); } else { pop(700, 0.1); updateTails(true); }
  }
  function star(key, text) {
    if (tm[key]) return;
    tm[key] = true; save('kidsci-cometchase-tails', tm); ding(); floatText(text, M.pos(orb.u)[0], M.pos(orb.u)[1] - 0.4);
    say(key); updateTails(true);
  }
  let roarLevel = 0;
  function stepTails(dt) {
    if (orb.play && !orb.dragging) moveTo(M.advance(orb.u, (dt * M.PERIOD) / 26));
    for (const w of orb.wind) { w.r += w.v * dt; if (w.r > 6.6) { w.r = 0.25; w.a = rnd(TAU); } }
    orb.noteT = Math.max(0, orb.noteT - dt); orb.partT = Math.max(0, orb.partT - dt);
    const r = M.dist(orb.u), act = M.activity(r);
    if (act > 0.05) star('woke', T('醒過來了！', 'It woke up!'));
    if (act > 0 && M.nearPeri(orb.u)) star('longest', T('尾巴最長！', 'Longest tails!'));
    if (M.tailInFront(orb.u)) star('front', T('尾巴在前面！', 'Tails in front!'));
    if (tailsDone() && !orb.celebrated) { orb.celebrated = true; setTimeout(() => { boom(0.3); floatText(T('任務完成！', 'Mission complete!'), -2, -1.5); }, 1700); renderPanel(); }
    const want = act > 0.05 && (orb.play || orb.dragging) ? 0.025 + 0.05 * act : 0;
    if (Math.abs(want - roarLevel) > 0.008) { roarLevel = want; if (want) setRoar(want, 900, 0.5); else stopRoar(); }
    updateTails();
  }
  function drawNucleus(x, y, s, rot, sunAng, frost) {
    // 橡皮鴨形狀的彗核：大的身體＋小的頭，黑得像木炭
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const lit = ctx.createLinearGradient(Math.cos(sunAng - rot) * s, Math.sin(sunAng - rot) * s, -Math.cos(sunAng - rot) * s, -Math.sin(sunAng - rot) * s);
    lit.addColorStop(0, '#6b6670'); lit.addColorStop(0.45, '#353238'); lit.addColorStop(1, '#151417');
    ctx.fillStyle = lit;
    ctx.beginPath(); ctx.ellipse(0.15 * s, 0.18 * s, 0.95 * s, 0.68 * s, 0.1, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-0.55 * s, -0.5 * s, 0.55 * s, 0.45 * s, -0.4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-0.3 * s, -0.12 * s, 0.4 * s, 0.32 * s, -0.6, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    for (const [cx2, cy2, r2] of [[0.4, 0.3, 0.13], [-0.1, 0.45, 0.09], [0.65, -0.05, 0.08], [-0.6, -0.55, 0.08]]) { ctx.beginPath(); ctx.ellipse(cx2 * s, cy2 * s, r2 * s, r2 * s * 0.7, 0, 0, TAU); ctx.fill(); }
    if (frost) { ctx.fillStyle = '#e8f6ff'; for (const [fx, fy] of [[0.5, 0.1], [-0.2, 0.3], [-0.7, -0.6], [0.1, -0.15], [0.75, 0.4]]) { const k = reduce ? 0.8 : 0.5 + 0.5 * Math.sin(time * 3 + fx * 9); ctx.globalAlpha = k; ctx.beginPath(); ctx.arc(fx * s, fy * s, 0.05 * s, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }
    ctx.restore();
  }
  function drawInset(g) {
    screen();
    const R = clamp(Math.min(cw, ch) * 0.13, 38, 66), X = R + 12, Y = R + 12;
    const sunAng = Math.atan2(-g.cy, -g.cx);
    ctx.save(); ctx.beginPath(); ctx.arc(X, Y, R, 0, TAU); ctx.clip();
    ctx.fillStyle = '#060b17'; ctx.fillRect(X - R, Y - R, 2 * R, 2 * R);
    // 噴出來的氣體和灰塵：從被太陽照到的那一面噴，再被推到背對太陽的方向
    if (g.act > 0.03) {
      ctx.lineCap = 'round';
      for (let i = 0; i < 26; i++) {
        const f = (time * 0.6 + i / 26) % 1, a0 = sunAng + (((i * 37) % 13) / 13 - 0.5) * 1.6;
        const d = R * (0.3 + f * 0.9), bend = f * f * R * 0.7;
        const x1 = X + Math.cos(a0) * d - Math.cos(sunAng) * bend, y1 = Y + Math.sin(a0) * d - Math.sin(sunAng) * bend;
        ctx.globalAlpha = g.act * (1 - f) * 0.85; ctx.fillStyle = i % 3 ? '#cfe9ff' : '#ffe3a3';
        ctx.beginPath(); ctx.arc(x1, y1, 1.2 + f * 2.2, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    drawNucleus(X, Y, R * 0.48, 0.2, sunAng, g.act < 0.05);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X, Y, R, 0, TAU); ctx.stroke();
    // 太陽在哪個方向
    ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.arc(X + Math.cos(sunAng) * (R - 7), Y + Math.sin(sunAng) * (R - 7), 4, 0, TAU); ctx.fill();
    labelS(g.act < 0.05 ? T('❄️ 冰凍的髒雪球', '❄️ Frozen dirty snowball') : T('💨 冰變成氣體噴出來', '💨 Ice bursting into gas'), 12, Y + R + 13, { size: 11.5, align: 'left' });
    world();
  }
  function drawTails() {
    space();
    const g = tailGeom(), yr = years();
    // 冰會開始冒氣的範圍
    const warm = ctx.createRadialGradient(0, 0, 0, 0, 0, M.WAKE);
    warm.addColorStop(0, 'rgba(255,190,90,.2)'); warm.addColorStop(0.55, 'rgba(255,160,80,.07)'); warm.addColorStop(1, 'rgba(255,160,80,0)');
    ctx.fillStyle = warm; ctx.beginPath(); ctx.arc(0, 0, M.WAKE, 0, TAU); ctx.fill();
    ctx.setLineDash([px(5), px(6)]); ctx.lineWidth = px(1.4); ctx.strokeStyle = 'rgba(255,200,120,.38)'; ctx.beginPath(); ctx.arc(0, 0, M.WAKE, 0, TAU); ctx.stroke();
    // 行星的軌道
    ctx.strokeStyle = 'rgba(160,190,230,.28)'; ctx.lineWidth = px(1.2);
    for (const [id, a] of M.PLANETS) { ctx.beginPath(); ctx.arc(0, 0, a, 0, TAU); ctx.stroke(); }
    ctx.setLineDash([]);
    // 太陽風：一直往外吹
    ctx.lineWidth = px(1.3); ctx.lineCap = 'round';
    for (const w of orb.wind) { const c = Math.cos(w.a), s = Math.sin(w.a); ctx.strokeStyle = `rgba(255,226,150,${0.32 * (1 - w.r / 6.6)})`; ctx.beginPath(); ctx.moveTo(c * w.r, s * w.r); ctx.lineTo(c * (w.r + 0.22), s * (w.r + 0.22)); ctx.stroke(); }
    // 彗星的軌道
    ctx.setLineDash([px(3), px(5)]); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = px(1.6);
    ctx.beginPath(); ctx.ellipse(-M.A * M.E, 0, M.A, M.B, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    // 行星
    for (const [id, a] of M.PLANETS) {
      const p = PLANET[id], th = (TAU * yr) / p.yr + p.ph, x = a * Math.cos(th), y = -a * Math.sin(th);
      ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(x, y, px(p.r), 0, TAU); ctx.fill();
      if (id === 'jupiter') { ctx.strokeStyle = 'rgba(140,90,50,.7)'; ctx.lineWidth = px(1.2); for (const k of [-0.35, 0.3]) { ctx.beginPath(); ctx.moveTo(x - px(7), y + px(8 * k)); ctx.lineTo(x + px(7), y + px(8 * k)); ctx.stroke(); } }
      if (sy(y) > 8 && sy(y) < ch - 8 && sx(x) > 8 && sx(x) < cw - 8) label(L(p.name), x, y + px(p.r + 10), { size: 11.5, color: '#d8e6f5' });
    }
    // 太陽
    const sr = clamp(cam.s * 0.16, 11, 22);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, px(sr * 3.2)); glow.addColorStop(0, 'rgba(255,240,180,1)'); glow.addColorStop(0.3, 'rgba(255,200,90,.85)'); glow.addColorStop(1, 'rgba(255,150,50,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, px(sr * 3.2), 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(0, 0, px(sr), 0, TAU); ctx.fill();
    label(T('太陽', 'Sun'), 0, px(sr * 1.6 + 9), { size: 12.5, color: '#ffe7a8' });
    label(T('近日點', 'Closest'), M.PERI, px(-14), { size: 11, color: '#c9d6e2', align: 'left' });
    label(T('遠日點', 'Farthest'), -M.APHE, px(cw < 360 ? 14 : -14), { size: 11, color: '#c9d6e2' }); // 很窄（iPhone SE）：寫在下面，讓開左上角放大鏡的說明
    label(T('冰開始冒氣', 'Ice starts to fizz'), -M.WAKE * 0.62, M.WAKE * 0.62, { size: 11, color: '#ffd9a0' });
    // 彗星：塵埃尾 → 離子尾 → 彗髮 → 彗核
    const hl = (id) => (orb.partT > 0 && orb.part === id ? 0.5 + 0.5 * Math.sin(time * 10) : 0);
    if (g.act > 0.01) {
      const hd = hl('dust');
      for (let i = g.dustPts.length - 1; i >= 0; i--) {
        const [x, y, s] = g.dustPts[i], rad = (0.03 + 0.2 * s) * g.dust + px(2);
        ctx.fillStyle = `rgba(255,${226 - s * 20},${160 - s * 40},${g.act * (0.21 + hd * 0.2) * (1 - s * 0.75)})`;
        ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();
      }
      const hi = hl('ion'), [ex, ey] = g.ionEnd, nx = -g.ay, ny = g.ax;
      const lg = ctx.createLinearGradient(g.cx, g.cy, ex, ey); lg.addColorStop(0, `rgba(150,215,255,${0.95 * g.act})`); lg.addColorStop(1, 'rgba(80,150,255,0)');
      ctx.strokeStyle = lg; ctx.lineCap = 'round';
      for (const [off, wdt] of [[0, 5], [1, 2], [-1, 2], [2.2, 1.2], [-2.4, 1.2]]) {
        const wig = reduce ? 0 : Math.sin(time * 4 + off * 3) * 0.04 * g.ion;
        ctx.lineWidth = px(wdt + hi * 4); ctx.beginPath(); ctx.moveTo(g.cx, g.cy);
        ctx.quadraticCurveTo(g.cx + g.ax * g.ion * 0.5 + nx * (px(off * 3) + wig), g.cy + g.ay * g.ion * 0.5 + ny * (px(off * 3) + wig), ex + nx * px(off * 9), ey + ny * px(off * 9)); ctx.stroke();
      }
      const comaR = (0.05 + 0.2 * g.act) * (1 + hl('coma') * 0.25);
      const cg = ctx.createRadialGradient(g.cx, g.cy, 0, g.cx, g.cy, comaR); cg.addColorStop(0, `rgba(225,245,255,${0.9 * g.act})`); cg.addColorStop(0.4, `rgba(170,225,255,${0.45 * g.act})`); cg.addColorStop(1, 'rgba(150,210,255,0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(g.cx, g.cy, comaR, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#2d2a2f'; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = px(1.2);
    ctx.beginPath(); ctx.arc(g.cx, g.cy, px(5), 0, TAU); ctx.fill(); ctx.stroke();
    // 前進方向的箭頭
    const [hx, hy] = M.heading(orb.u), ar0 = px(14), ar1 = px(40), tx = g.cx + hx * ar1, ty = g.cy + hy * ar1;
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = px(2.4);
    ctx.beginPath(); ctx.moveTo(g.cx + hx * ar0, g.cy + hy * ar0); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx + hx * px(7), ty + hy * px(7)); ctx.lineTo(tx - hy * px(6), ty + hx * px(6)); ctx.lineTo(tx + hy * px(6), ty - hx * px(6)); ctx.fill();
    if (M.tailInFront(orb.u)) label(T('前進方向 →', 'Moving this way →'), tx + hx * px(26), ty + hy * px(26) - px(8), { size: 12, color: '#fff3d6' });
    if (g.act > 0.25 && !tm.parts.includes('ion')) label(T('離子尾', 'Ion tail'), g.ionEnd[0], g.ionEnd[1], { size: 12, color: '#bfe4ff' });
    if (g.act > 0.25 && !tm.parts.includes('dust')) { const [x, y] = g.dustPts[24]; label(T('塵埃尾', 'Dust tail'), x, y, { size: 12, color: '#ffe7b0' }); }
    if (g.act < 0.05) label('67P', g.cx, g.cy + px(18), { size: 12, color: '#e0e6ee' });
    if (!orb.touched) { const t = (time * 0.9) % 1; screen(); ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '34px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', sx(g.cx) + 10, sy(g.cy) + 30 - t * 12); ctx.globalAlpha = 1; world(); }
    labelS(T(`離太陽：地球距離的 ${M.dist(orb.u).toFixed(1)} 倍`, `Distance from the Sun: ${M.dist(orb.u).toFixed(1)} × Earth's`), cw < 360 ? 238 : cw / 2 + 30, cw < 360 ? 15 : 18, { size: cw < 360 ? 12 : 13.5, align: cw < 360 ? 'right' : 'center' }); // 很窄：靠右對齊在喇叭按鈕左邊
    drawInset(g);
  }

  // ---------- 在橡皮鴨上跳一跳 ----------
  const BL = { cx: 400, cy: -350, rx: 2600, ry: 1670, rot: 0 };     // 大的身體（小博站在最上面，離中心 2 公里）
  const NECK = { cx: -1700, cy: -1750, rx: 820, ry: 600, rot: -0.9 };
  const HEAD = { cx: -2150, cy: -2600, rx: 1250, ry: 1050, rot: -0.3 }; // 小的頭
  const PHX = 900, surfY = (x) => BL.cy - BL.ry * Math.sqrt(1 - ((x - BL.cx) / BL.rx) ** 2);
  function blob(L0, seed, guardTop) {
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const th = (i / 90) * TAU - Math.PI;
      let bump = 0.035 * Math.sin(5 * th + seed) + 0.025 * Math.sin(9 * th + seed * 2) + 0.015 * Math.sin(15 * th + seed * 3);
      if (guardTop) bump *= clamp((Math.abs(th + Math.PI / 2) - 0.45) / 0.3, 0, 1);
      const x = Math.cos(th) * L0.rx * (1 + bump), y = Math.sin(th) * L0.ry * (1 + bump);
      const c = Math.cos(L0.rot), s = Math.sin(L0.rot);
      ctx.lineTo(L0.cx + x * c - y * s, L0.cy + x * s + y * c);
    }
    ctx.closePath();
  }
  function drawDuck() {
    const g = ctx.createLinearGradient(1500, -3200, -2500, 1500); g.addColorStop(0, '#5b5760'); g.addColorStop(0.4, '#36333a'); g.addColorStop(1, '#17161a');
    ctx.fillStyle = g; ctx.strokeStyle = 'rgba(170,165,185,.35)'; ctx.lineWidth = px(2.5);
    for (const [L0, seed, guard] of [[HEAD, 1.3], [NECK, 2.1], [BL, 0.7, true]]) { blob(L0, seed, guard); ctx.stroke(); }
    for (const [L0, seed, guard] of [[HEAD, 1.3], [NECK, 2.1], [BL, 0.7, true]]) { blob(L0, seed, guard); ctx.fill(); }
    // 坑洞、大石頭、懸崖的影子、一點點冰
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    for (const [x, y, r] of [[1200, 100, 260], [-700, 200, 200], [1700, -900, 150], [-300, -1100, 120], [-2500, -2400, 180], [-1900, -3000, 110], [400, 700, 170]]) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.6, 0.2, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.08)';
    for (const [x, y, r] of [[1300, 50, 220], [-640, 150, 160], [-2450, -2460, 150]]) { ctx.beginPath(); ctx.ellipse(x - r * 0.25, y - r * 0.25, r * 0.5, r * 0.25, 0.2, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#2a282d'; for (const [x, w, h] of [[-420, 90, 70], [520, 70, 55], [1250, 120, 80]]) { const y = surfY(x); ctx.beginPath(); ctx.ellipse(x, y + h * 0.2, w, h, 0, Math.PI, TAU); ctx.fill(); }
    ctx.fillStyle = '#e8f6ff';
    for (const [x, y] of [[1900, -1000], [-900, -500], [-2700, -2900], [700, -1500], [-1700, -1800], [300, 200], [2400, -300]]) { ctx.globalAlpha = reduce ? 0.7 : 0.4 + 0.5 * Math.sin(time * 2.6 + x); ctx.beginPath(); ctx.arc(x, y, px(1.8), 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
    // 脖子噴出來的細細的氣體
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const bx = -1350 + i * 160, by = -2000 + i * 70, tx = bx + 700 + i * 250 + (reduce ? 0 : 60 * Math.sin(time * 1.3 + i)), ty = by - 1500, w = 110 + i * 40;
      const jg = ctx.createLinearGradient(bx, by, tx, ty); jg.addColorStop(0, 'rgba(205,232,255,.22)'); jg.addColorStop(1, 'rgba(205,232,255,0)');
      ctx.fillStyle = jg; ctx.beginPath(); ctx.moveTo(bx - 40, by); ctx.lineTo(tx - w, ty); ctx.lineTo(tx + w, ty); ctx.lineTo(bx + 40, by); ctx.fill();
    }
    label(T('67P 橡皮鴨彗星', '67P, the rubber-duck comet'), 600, BL.cy + BL.ry + px(14), { size: 12, color: '#c9d6e2' });
  }
  function drawBo(x, y, s, pose, rot = 0) {
    // 小博：穿白色太空衣，(x, y) 是腳底，s 是身高（像素）
    screen(); ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const k = pose === 'squat' ? 1 - 0.32 * hop.squat : 1, u = s / 40;
    ctx.scale(u, u * k);
    ctx.fillStyle = '#c9d2dc'; ctx.beginPath(); ctx.roundRect(-9, -15, 7, 15, 3); ctx.roundRect(2, -15, 7, 15, 3); ctx.fill();
    ctx.fillStyle = '#8a96a6'; ctx.beginPath(); ctx.roundRect(-12, -30, 24, 18, 5); ctx.fill();
    ctx.fillStyle = '#f4f7fa'; ctx.beginPath(); ctx.roundRect(-10, -31, 20, 19, 6); ctx.fill();
    ctx.fillStyle = '#ff8a3d'; ctx.fillRect(-4, -26, 8, 4);
    const armUp = pose === 'fly' || pose === 'tumble';
    ctx.strokeStyle = '#eef2f6'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-9, -27); ctx.lineTo(armUp ? -17 : -15, armUp ? -38 : -17); ctx.moveTo(9, -27); ctx.lineTo(armUp ? 17 : 15, armUp ? -38 : -17); ctx.stroke();
    ctx.fillStyle = '#f4f7fa'; ctx.beginPath(); ctx.arc(0, -38, 10, 0, TAU); ctx.fill();
    const vg = ctx.createLinearGradient(-6, -44, 6, -32); vg.addColorStop(0, '#7fd6ff'); vg.addColorStop(1, '#2b5d9e');
    ctx.fillStyle = vg; ctx.beginPath(); ctx.ellipse(1.5, -38, 6.5, 5.2, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(-0.5, -40.5, 2.2, 1.2, -0.4, 0, TAU); ctx.fill();
    ctx.restore(); world();
  }
  function drawPhilae(x, y, s, harpoon) {
    screen(); ctx.save(); ctx.translate(x, y); const u = s / 40; ctx.scale(u, u);
    ctx.strokeStyle = '#c9ced6'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(-17, 0); ctx.moveTo(8, -10); ctx.lineTo(17, 0); ctx.moveTo(0, -10); ctx.lineTo(0, 0); ctx.stroke();
    ctx.fillStyle = '#d8a93c'; ctx.beginPath(); ctx.moveTo(-14, -10); ctx.lineTo(14, -10); ctx.lineTo(11, -30); ctx.lineTo(-11, -30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1f3a6b'; ctx.fillRect(-12, -27, 9, 13); ctx.fillRect(3, -27, 9, 13);
    ctx.strokeStyle = '#6c8fc9'; ctx.lineWidth = 0.8; ctx.strokeRect(-12, -27, 9, 13); ctx.strokeRect(3, -27, 9, 13);
    if (harpoon > 0) { ctx.strokeStyle = '#e6e9ee'; ctx.lineWidth = 1.6; const d = 6 * harpoon; ctx.beginPath(); ctx.moveTo(-4, -10); ctx.quadraticCurveTo(-6, -4, -8 - d, -2 + d * 0.6); ctx.moveTo(4, -10); ctx.quadraticCurveTo(6, -4, 8 + d, -2 + d * 0.6); ctx.stroke(); }
    ctx.restore(); world();
  }
  function drawShip(x, y, s, flame) {
    screen(); ctx.save(); ctx.translate(x, y); const u = s / 40; ctx.scale(u, u); ctx.rotate(-0.15);
    if (flame) { ctx.fillStyle = `rgba(255,${150 + Math.random() * 80},60,.9)`; ctx.beginPath(); ctx.moveTo(-26, -4); ctx.lineTo(-40 - Math.random() * 10, 0); ctx.lineTo(-26, 4); ctx.fill(); }
    ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.moveTo(-22, -6); ctx.lineTo(-30, -16); ctx.lineTo(-14, -8); ctx.moveTo(-22, 6); ctx.lineTo(-30, 16); ctx.lineTo(-14, 8); ctx.fill();
    ctx.fillStyle = '#f2f5f8'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 11, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7fd6ff'; ctx.beginPath(); ctx.arc(11, -2, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ff8a3d'; ctx.fillRect(-12, -2, 14, 4);
    ctx.restore(); world();
  }
  const boSize = () => clamp(ch * 0.085, 26, 44);
  function gauge() {
    screen();
    const top = 64, bot = ch - 36, x = 16, w = 18, yv = (v) => bot - (v / M.V_MAX) * (bot - top);
    ctx.fillStyle = 'rgba(8,16,30,.75)'; ctx.beginPath(); ctx.roundRect(x - 6, top - 26, w + 12, bot - top + 34, 12); ctx.fill();
    const gg = ctx.createLinearGradient(0, bot, 0, yv(M.V_ESC)); gg.addColorStop(0, '#3fd28a'); gg.addColorStop(1, '#f4d35e');
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(x, top, w, bot - top);
    ctx.globalAlpha = 0.35; ctx.fillStyle = gg; ctx.fillRect(x, yv(M.V_ESC), w, bot - yv(M.V_ESC)); ctx.fillStyle = '#ff5a4a'; ctx.fillRect(x, top, w, yv(M.V_ESC) - top); ctx.globalAlpha = 1;
    const v = hop.stage === 'philae' ? M.PHILAE.bounce1 : hop.v, yy = yv(v);
    ctx.fillStyle = M.escapes(v) ? '#ff5a4a' : gg; ctx.fillRect(x, yy, w, bot - yy);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 4, yv(M.V_ESC)); ctx.lineTo(x + w + 4, yv(M.V_ESC)); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,255,255,.75)';
    for (const h of [M.TAIPEI101, M.JADE]) { const y = yv(M.speedFor(h)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x + w + 3, yy); ctx.lineTo(x + w + 11, yy - 6); ctx.lineTo(x + w + 11, yy + 6); ctx.fill();
    labelS(T('力氣', 'Power'), x + w / 2, top - 14, { size: 11.5 });
    labelS(T('飛走線', 'Escape line'), x + w + 6, yv(M.V_ESC) - 9, { size: 11, align: 'left', color: '#ffb3a8' });
    labelS('🏢 101', x + w + 14, yv(M.speedFor(M.TAIPEI101)), { size: 11, align: 'left', color: '#d8e6f5' });
    labelS(T('⛰️ 玉山', '⛰️ Jade Mtn'), x + w + 14, yv(M.speedFor(M.JADE)), { size: 11, align: 'left', color: '#d8e6f5' });
    world();
  }
  function heightLine(h, text) {
    const y = -(M.R0 + h); if (sy(y) < 40 || sy(y) > ch) return;
    ctx.setLineDash([px(6), px(6)]); ctx.strokeStyle = 'rgba(200,220,255,.45)'; ctx.lineWidth = px(1.3);
    ctx.beginPath(); ctx.moveTo(-1200, y); ctx.lineTo(2300, y); ctx.stroke(); ctx.setLineDash([]);
    if (hop.stage !== 'philae') labelS(text, sx(0) + boSize() * 0.75, sy(y) - 9, { size: 11.5, align: 'left', color: '#d8e6f5' });   // 標籤放在小博右邊，不會蓋到他
  }
  function jump() {
    if (hop.stage !== 'ready' || hop.v < 0.005) return;
    ac(); hop.t = 0; hop.h = 0; hop.charge = false; hop.squat = 0;
    if (M.escapes(hop.v)) { hop.stage = 'lost'; hop.r = M.R0; hop.real = 0; tone('sine', 300, 1400, 1.2, 0.16); burst('bandpass', 600, 2400, 0.8, 0.12); }
    else { hop.stage = 'fly'; hop.T = M.flightTime(hop.v); hop.D = clamp(1.7 + 1.15 * Math.log10(Math.max(60, hop.T) / 300), 1.6, 6.2); tone('sine', 260, 720, 0.35, 0.16); }
    hop.noteT = 0; renderPanel();
  }
  function setV(v) { if (hop.stage !== 'ready') return; hop.v = clamp(Math.round(v * 1000) / 1000, 0, M.V_MAX); updateHop(); }
  function landed(h, T) {
    hop.stage = 'land'; hop.t = 0; hop.h = 0; hop.puff = 1; hop.last = { v: hop.v, h, T };
    boom(0.18); if (!reduce) shake = 0.18;
    const before = [hm.back, hm.t101, hm.jade];
    hm.back = true; if (h >= M.TAIPEI101) hm.t101 = true; if (h >= M.JADE - 0.5) hm.jade = true; hm.best = Math.max(hm.best || 0, h);
    save('kidsci-cometchase-hops', hm);
    const got = [hm.back, hm.t101, hm.jade].some((x, i) => x && !before[i]);
    if (got) ding();
    floatText(fmtH(h), 0, -(M.R0 + 600));
    hop.note = 'land'; hop.noteT = 6;
    renderPanel();
  }
  function philae() {
    if (hop.stage !== 'ready') return;
    ac(); hop.stage = 'philae'; hop.ph = { phase: 'down', t: 0, h: 1300, clock: 15 * 60 + 34 - 22, harpoon: 0, shadow: 0 }; hop.noteT = 0;
    tone('sine', 520, 380, 0.4, 0.1); renderPanel();
  }
  function stepPhilae(dt) {
    const p = hop.ph; p.t += dt;
    const dur = (T1) => clamp(1.7 + 1.15 * Math.log10(Math.max(60, T1) / 300), 1.4, 6);
    if (p.phase === 'down') { p.h = mix(1300, 0, clamp(p.t / 2.4, 0, 1)); p.clock = 15 * 60 + 34 - 22 * (1 - clamp(p.t / 2.4, 0, 1)); if (p.t >= 2.4) { p.phase = 'harpoon'; p.t = 0; p.h = 0; boom(0.2); if (!reduce) shake = 0.25; } }
    else if (p.phase === 'harpoon') { p.harpoon = clamp(p.t / 1.2, 0, 1); if (p.t >= 2.4) { p.phase = 'b1'; p.t = 0; p.T = M.flightTime(M.PHILAE.bounce1); p.D = dur(p.T); tone('sine', 260, 520, 0.3, 0.12); } }
    else if (p.phase === 'b1') { const real = Math.min(p.T, (p.t / p.D) * p.T); p.h = M.heightAt(M.PHILAE.bounce1, real); p.clock = 15 * 60 + 34 + real / 60; if (p.t >= p.D) { p.phase = 'rest'; p.t = 0; p.h = 0; boom(0.12); } }
    else if (p.phase === 'rest') { if (p.t >= 1.6) { p.phase = 'b2'; p.t = 0; p.T2 = M.flightTime(M.PHILAE.bounce2); p.D = 1.6; p.c0 = p.clock; } }
    else if (p.phase === 'b2') { const real = Math.min(p.T2, (p.t / p.D) * p.T2); p.h = M.heightAt(M.PHILAE.bounce2, real); p.clock = p.c0 + real / 60; if (p.t >= p.D) { p.phase = 'shadow'; p.t = 0; p.h = 0; pop(300, 0.1); } }
    else if (p.phase === 'shadow') { p.shadow = clamp(p.t / 1.5, 0, 1); if (p.t >= 4.2) { hop.stage = 'ready'; hop.ph = null; if (!hm.philae) { hm.philae = true; save('kidsci-cometchase-hops', hm); ding(); } hop.note = 'philae'; hop.noteT = 7; renderPanel(); return; } }
    updateHop();
  }
  function stepHop(dt) {
    hop.noteT = Math.max(0, hop.noteT - dt); hop.puff = Math.max(0, hop.puff - dt * 1.2);
    if (hop.stage === 'fly') {
      hop.t += dt; const real = Math.min(hop.T, (hop.t / hop.D) * hop.T); hop.real = real;
      hop.h = M.heightAt(hop.v, real);
      if (hop.t >= hop.D) landed(M.apex(hop.v), hop.T);
    } else if (hop.stage === 'land') { hop.t += dt; if (hop.t > 1.3) { hop.stage = 'ready'; renderPanel(); } }
    else if (hop.stage === 'lost') {
      hop.t += dt; hop.real += dt * 3 * 3600; hop.r = M.escapeStep(hop.v, hop.r, dt * 3 * 3600); hop.h = hop.r - M.R0;
      if (hop.t >= 3.6) { hop.stage = 'rescue'; hop.t = 0; hop.hLost = hop.h; hm.lost = (hm.lost || 0) + 1; save('kidsci-cometchase-hops', hm); tone('triangle', 500, 250, 0.6, 0.14); floatText(T('飛進太空了！', 'Lost in space!'), 0, -(M.R0 + hop.h * 0.5)); hop.note = 'lost'; hop.noteT = 9; renderPanel(); }
    } else if (hop.stage === 'rescue') {
      hop.t += dt;
      const k = clamp((hop.t - 1.2) / 1.6, 0, 1); hop.h = hop.hLost * (1 - k * k * (3 - 2 * k));
      if (hop.t >= 3.1) { hop.stage = 'ready'; hop.h = 0; pop(500, 0.1); renderPanel(); }
    } else if (hop.stage === 'philae') stepPhilae(dt);
    if (hopsDone() && !hop.celebrated && hop.stage === 'ready') { hop.celebrated = true; boom(0.3); floatText(T('任務完成！', 'Mission complete!'), -700, -(M.R0 + 900)); renderPanel(); }
    updateHop();
  }
  function drawHop() {
    space('#03060f', '#0a1228');
    // 遠遠的太陽
    screen(); const sxp = cw - 90, syp = 44, sg = ctx.createRadialGradient(sxp, syp, 0, sxp, syp, 46); sg.addColorStop(0, 'rgba(255,245,200,1)'); sg.addColorStop(0.25, 'rgba(255,210,110,.7)'); sg.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sxp, syp, 46, 0, TAU); ctx.fill(); world();
    drawDuck();
    heightLine(M.TAIPEI101, T('🏢 台北 101', '🏢 Taipei 101'));
    heightLine(M.JADE, T('⛰️ 玉山', '⛰️ Jade Mtn'));
    const S = boSize(), bx = sx(0), feet = M.R0;
    // 預計最高點
    if (hop.stage === 'ready' && hop.v > 0.005) {
      if (M.escapes(hop.v)) { labelS(T('⬆ 這樣會飛走！', '⬆ That would fly away!'), cw / 2 + 20, 20, { size: 15, color: '#ff8a7a' }); }
      else {
        const ya = -(feet + M.apex(hop.v));
        if (M.apex(hop.v) * cam.s > S * 1.3) { ctx.strokeStyle = 'rgba(255,211,107,.85)'; ctx.lineWidth = px(2); ctx.setLineDash([px(3), px(4)]); ctx.beginPath(); ctx.moveTo(0, -feet - px(S + 6)); ctx.lineTo(0, ya); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(0, ya, px(5), 0, TAU); ctx.fillStyle = '#ffd36b'; ctx.fill(); }
        labelS(T(`預計跳 ${fmtH(M.apex(hop.v))} 高`, `Expected height: ${fmtH(M.apex(hop.v))}`), cw / 2 + 20, 20, { size: 13.5, color: '#ffe7a8' });
      }
    }
    // 菲萊
    if (hop.stage === 'philae' && hop.ph) {
      const p = hop.ph, gy = surfY(PHX), fx = sx(PHX), fy = sy(gy - p.h);
      if (p.shadow > 0) { const sh = ctx.createRadialGradient(PHX, gy, 0, PHX, gy, 900); sh.addColorStop(0, `rgba(0,0,0,${0.75 * p.shadow})`); sh.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(PHX, gy, 900, 0, TAU); ctx.fill(); ctx.fillStyle = '#1b1a1e'; ctx.beginPath(); ctx.moveTo(PHX + 120, gy + 40); ctx.lineTo(PHX + 260, gy - 420 * p.shadow); ctx.lineTo(PHX + 460, gy - 380 * p.shadow); ctx.lineTo(PHX + 520, gy + 60); ctx.fill(); }
      if (p.phase === 'b1' || p.phase === 'b2') { ctx.strokeStyle = 'rgba(255,211,107,.5)'; ctx.setLineDash([px(3), px(4)]); ctx.lineWidth = px(1.5); ctx.beginPath(); ctx.moveTo(PHX, gy); ctx.lineTo(PHX, gy - p.h); ctx.stroke(); ctx.setLineDash([]); }
      drawPhilae(fx, fy, S * 0.95, p.harpoon);
      const hh = Math.floor(p.clock / 60), mm = Math.floor(p.clock % 60);
      labelS(T('🛰️ 菲萊・2014 年 11 月 12 日', '🛰️ Philae · 12 Nov 2014'), cw / 2, 18, { size: 13 });
      labelS(T(`世界時間 ${hh}:${String(mm).padStart(2, '0')}`, `${hh}:${String(mm).padStart(2, '0')} UTC`), cw / 2, 38, { size: 13, color: '#ffe7a8' });
      if (p.phase === 'harpoon') labelS(T('魚叉沒射出去！', "The harpoons didn't fire!"), cw / 2, 62, { size: 16, color: '#ffb3a8' });
      if (p.phase === 'b1' && p.h > 30) labelS(fmtH(p.h), fx + 18, fy - S * 0.5, { size: 12, align: 'left', color: '#ffe7a8' });
    }
    // 小博
    let by = sy(-(feet + hop.h)), pose = 'stand', rot = 0;
    if (hop.stage === 'ready' && hop.charge) pose = 'squat';
    if (hop.stage === 'fly' || hop.stage === 'rescue') pose = 'fly';
    if (hop.stage === 'lost') { pose = 'tumble'; rot = time * 2.2; }
    const sizeK = hop.stage === 'lost' ? clamp(1 - hop.t / 5, 0.45, 1) : 1;
    if (hop.puff > 0) { ctx.fillStyle = `rgba(190,185,200,${hop.puff * 0.6})`; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * px(14 + (1 - hop.puff) * 26), -feet - px(4), px(7 + (1 - hop.puff) * 8), 0, TAU); ctx.fill(); } }
    drawBo(bx, by, S * sizeK, pose, rot);
    if (hop.stage === 'ready' && !hop.charge && !hm.back) { const t = (time * 0.9) % 1; screen(); ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '34px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👇', bx + S * 0.9, by - S * 0.4 + t * 18); ctx.globalAlpha = 1; world(); }
    if (hop.stage === 'ready' || hop.stage === 'land') labelS(T('小博', 'Bo'), bx, by + 12, { size: 12 });
    // 好奇號
    const shipS = clamp(ch * 0.08, 28, 44);
    let shx = cw - 48 + Math.sin(time * 0.8) * 5, shy = 104 + Math.sin(time * 1.3) * 5, flame = false;
    if (hop.stage === 'rescue') { const k = clamp(hop.t / 1.2, 0, 1); shx = mix(shx, bx - shipS * 0.2, k); shy = mix(shy, by - S * 1.5, k); flame = true; }
    if (tab === 'hop' && hop.stage !== 'philae') drawShip(shx, shy, shipS, flame);
    if (hop.stage === 'fly' || hop.stage === 'lost') labelS(T(`⏱ 已經飛了 ${fmtT(hop.real)}`, `⏱ In the air for ${fmtT(hop.real)}`), cw / 2 + 20, 20, { size: 13.5 });
    if (hop.stage === 'fly' && hop.h > 30) labelS(fmtH(hop.h), bx + S * 0.6, by - S * 0.6, { size: 12.5, align: 'left', color: '#ffe7a8' });
    if (hop.stage === 'rescue') labelS(T('好奇號來接你了！', 'Curiosity to the rescue!'), cw / 2 + 20, 20, { size: 14, color: '#ffe7a8' });
    gauge();
  }

  // ---------- 版面 ----------
  function tailsTalk() {
    const u = orb.u, r = M.dist(u), act = M.activity(r);
    if (tailsDone() && orb.noteT <= 0) return T('四個任務都完成了！記住：<b>離子尾永遠背對太陽</b>，塵埃尾彎彎的落在後面。接下來，我們<b>降落在這顆橡皮鴨彗星上</b>！', 'All four missions done! Remember: <b>the ion tail always points away from the Sun</b>, and the dust tail curves behind. Next, let\'s <b>land on this rubber-duck comet</b>!');
    if (orb.noteT > 0) {
      if (orb.note.startsWith('part:')) return `<b>${L(PART[orb.note.slice(5)].name)}</b>：${L(PART[orb.note.slice(5)].desc)}`;
      if (orb.note === 'sleep') return T('彗星還在睡覺，冰凍得硬硬的，<b>沒有彗髮也沒有尾巴</b>。先把它拖到太陽附近！', 'The comet is still asleep, frozen solid, with <b>no coma and no tails</b>. Drag it closer to the Sun first!');
      if (orb.note === 'woke') return T('醒過來了！太陽把冰曬熱，冰<b>直接變成氣體</b>噴出來，帶著灰塵包住彗核，這團霧叫<b>彗髮</b>。聞起來像臭雞蛋和馬廄！', 'It woke up! The Sun warms the ice and it turns <b>straight into gas</b>, bursting out with dust and wrapping the nucleus in a cloud called the <b>coma</b>. It smells of rotten eggs and a horse stable!');
      if (orb.note === 'longest') return T('<b>最靠近太陽了！</b>這裡最熱，冒出最多氣體和灰塵，所以尾巴最長。', '<b>Closest to the Sun!</b> It is hottest here, so the most gas and dust burst out and the tails are longest.');
      if (orb.note === 'front') return T('<b>你看！尾巴跑到前面去了！</b>彗星往外飛，可是尾巴不是拖在後面，而是<b>永遠背對太陽</b>，所以現在偏到前面。', '<b>Look! The tails are out in front!</b> The comet is flying outwards, but its tails do not trail behind: they <b>always point away from the Sun</b>, so now they lean ahead.');
    }
    if (act <= 0.01) {
      if (M.outbound(u) && tm.woke) return T('離太陽越來越遠，冰又凍起來，尾巴不見了。67P 大約 <b>6 年半</b>繞太陽一圈，還會再回來。', 'Farther and farther from the Sun, the ice freezes again and the tails vanish. 67P goes around the Sun about every <b>6½ years</b>, so it will be back.');
      if (!orb.touched) return T('這是 <b>67P 彗星</b>繞太陽的軌道，它現在在比木星還遠的地方，只是一顆冷冰冰、黑黑的<b>髒雪球</b>。<b>用手指拖著彗星</b>，往太陽靠近看看！', 'This is the orbit of <b>comet 67P</b> around the Sun. Right now it is out beyond Jupiter, just a cold, dark <b>dirty snowball</b>. <b>Drag the comet with your finger</b> towards the Sun!');
      return T('還好冷，冰凍得硬硬的，沒有尾巴。<b>再往太陽靠近</b>，進到橘色的範圍裡。', 'Still freezing, the ice is rock hard and there are no tails. <b>Move closer to the Sun</b>, into the orange zone.');
    }
    if (M.tailInFront(u)) return T('彗星正在往外飛，可是尾巴<b>跑在前面</b>！因為尾巴永遠背對太陽。', 'The comet is flying outwards, but its tails are <b>out in front</b>! That is because tails always point away from the Sun.');
    if (M.nearPeri(u)) return T('<b>最靠近太陽！</b>尾巴最長。藍色那條直直的背對太陽，黃白色那條彎彎的。', '<b>Closest to the Sun!</b> The tails are longest. The blue one points straight away from the Sun; the yellow-white one curves.');
    if (!M.outbound(u)) return T('長出<b>兩條尾巴</b>了，而且方向不一樣！<b>點點看</b>藍色的、黃白色的尾巴，還有彗星頭上那團霧。', 'It has grown <b>two tails</b>, pointing different ways! <b>Tap</b> the blue tail, the yellow-white tail and the fuzzy cloud round the head.');
    return T('繞過太陽了，彗星往外飛。注意看：尾巴現在指向哪裡？跟前進的箭頭比一比。', 'It has swung round the Sun and is heading out. Watch where the tails point now, and compare them with the arrow showing where it is going.');
  }
  function hopTalk() {
    if (hop.stage === 'philae' && hop.ph) {
      const p = hop.ph.phase;
      if (p === 'down') return T('2014 年，羅塞塔號放下<b>菲萊登陸器</b>，用大約走路的速度（每秒 1 公尺）慢慢落向彗星……', 'In 2014 the Rosetta spacecraft dropped the <b>Philae lander</b>, which drifted down towards the comet at about walking speed (1 metre a second)…');
      if (p === 'harpoon') return T('碰到地面了！應該射出<b>魚叉</b>把自己釘住，可是<b>魚叉沒射出去</b>……', 'Touchdown! It was meant to fire <b>harpoons</b> to pin itself down, but <b>the harpoons did not fire</b>…');
      if (p === 'b1' || p === 'rest') return T('菲萊用大約<b>每秒 0.38 公尺</b>彈了起來，比脫離速度慢一點點，好險沒有飛走！在太空中飄了將近 <b>2 小時</b>。', 'Philae bounced off at about <b>0.38 metres a second</b>, just under escape speed, so luckily it did not fly away! It floated for almost <b>2 hours</b>.');
      if (p === 'b2') return T('又輕輕彈了一下，飄了<b>幾分鐘</b>……', 'Another gentle bounce, floating for <b>a few minutes</b>…');
      return T('最後停在一個<b>陰暗的懸崖邊</b>。照不到太陽，電池用完就睡著了，但它已經傳回很多資料。', 'At last it stopped beside a <b>shady cliff</b>. With little sunlight its battery ran down and it fell asleep, but it had already sent back lots of data.');
    }
    if (hop.stage === 'fly') return T('慢慢飛……彗星的重力好小好小，小博要<b>好久好久</b>才會掉回來。', 'Floating up slowly… the comet\'s gravity is tiny, so it takes Bo <b>a long, long time</b> to fall back.');
    if (hop.stage === 'lost') return T('哎呀，跳太大力了！小博越飛越遠……', 'Oops, too hard! Bo is drifting farther and farther away…');
    if (hopsDone() && hop.noteT <= 0) return T('四個任務都完成了，你是<b>彗星跳高冠軍</b>！在彗星上走路要非常小心，一不小心就會飛進太空。', 'All four missions done: you are the <b>comet high-jump champion</b>! Walking on a comet takes great care, or you might float off into space.');
    if (hop.noteT > 0) {
      if (hop.note === 'lost') return T(`<b>飛進太空了！</b>起跳超過大約<b>每秒 0.82 公尺</b>（比走路還慢），彗星的重力就再也拉不回來，這叫<b>脫離速度</b>。在地球上隨便一跳都比這快好幾倍！`, '<b>Lost in space!</b> Jump faster than about <b>0.82 metres a second</b> (slower than walking) and the comet\'s gravity can never pull you back. That is its <b>escape speed</b>. Any jump on Earth is several times faster!');
      if (hop.note === 'philae') return T('菲萊的故事看完了！你發現了嗎？用這個遊戲的規則算，每秒 0.38 公尺會飛 <b>1 小時 45 分</b>，和真的菲萊（將近 2 小時）差不多。', 'That is Philae\'s story! Did you notice? With this game\'s rules, 0.38 metres a second gives a flight of <b>1 h 45 min</b>, close to the real Philae (almost 2 hours).');
      if (hop.note === 'land' && hop.last) {
        const cm = Math.max(1, Math.round(M.earthApex(hop.last.v) * 100));
        return T(`回來了！跳了 <b>${fmtH(hop.last.h)}</b> 高，在空中 <b>${fmtT(hop.last.T)}</b>。同樣的力氣在地球上只會跳 <b>${cm} 公分</b>！`, `Back down! Bo jumped <b>${fmtH(hop.last.h)}</b> high and stayed up for <b>${fmtT(hop.last.T)}</b>. The same jump on Earth would go just <b>${cm} cm</b>!`);
      }
    }
    if (hop.charge) {
      if (M.escapes(hop.v)) return T('<b>太大力了！</b>超過飛走線，會飛進太空回不來喔！', '<b>Too hard!</b> That is past the escape line: Bo would fly off and never come back!');
      return T(`這樣會跳到大約 <b>${fmtH(M.apex(hop.v))}</b> 高，要等 <b>${fmtT(M.flightTime(hop.v))}</b> 才落地。放開就跳！`, `That jump would reach about <b>${fmtH(M.apex(hop.v))}</b> and take <b>${fmtT(M.flightTime(hop.v))}</b> to come down. Let go to jump!`);
    }
    if (!hm.back) return T('降落在 <b>67P 橡皮鴨彗星</b>上了！它黑得像木炭，重力只有地球的<b>大約六萬分之一</b>。<b>在畫面上往下拉</b>讓小博蹲低，放開就跳。先輕輕跳一下！', 'We have landed on the <b>rubber-duck comet 67P</b>! It is as black as charcoal and its gravity is only <b>about 1/60,000 of Earth\'s</b>. <b>Pull down on the picture</b> to make Bo crouch, then let go to jump. Start with a gentle hop!');
    if (!hm.t101) return T('試試看跳得比<b>台北 101</b> 還高，但不要超過紅色的<b>飛走線</b>！', 'Try jumping higher than <b>Taipei 101</b>, but stay below the red <b>escape line</b>!');
    if (!hm.jade) return T('挑戰：跳得比<b>玉山</b>還高，還要掉得回來！用 <b>−</b> 和 <b>＋</b> 慢慢調。', 'Challenge: jump higher than <b>Jade Mountain</b> and still come back! Fine-tune with <b>−</b> and <b>+</b>.');
    if (!hm.philae) return T('真的有機器在這顆彗星上彈過兩次喔！按<b>「看菲萊怎麼降落」</b>。', 'A real robot once bounced twice on this comet! Tap <b>"Watch Philae land"</b>.');
    return T('再跳跳看！越接近飛走線，飛得越高、越久。', 'Jump again! The closer you get to the escape line, the higher and longer you fly.');
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const talk = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>`;
    if (tab === 'tails') {
      const done = tailsDone();
      panel.innerHTML = `${talk}
        ${done ? `<button class="cta next" id="next" type="button">${T('下一步：降落在橡皮鴨彗星上 →', 'Next: land on the rubber-duck comet →')}</button>` : ''}
        <div class="ctl"><button class="cta${done ? ' small' : ''}" id="play" type="button"></button>
          <div class="nudge"><button class="pm" id="back" type="button" aria-label="${T('往回一點', 'Back a little')}">◀</button><button class="pm" id="fwd" type="button" aria-label="${T('往前一點', 'Forward a little')}">▶</button></div></div>
        <div class="meters">
          <div class="meter"><span>☀️ ${T('離太陽（地球距離的幾倍）', "From the Sun (× Earth's distance)")}</span><b id="m-r"></b><span class="bar"><i id="m-rbar"></i></span></div>
          <div class="meter"><span>☄️ ${T('尾巴有多長', 'Tail length')}</span><b id="m-act"></b><span class="bar"><i id="m-actbar"></i></span></div>
        </div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li id="ms-woke">${T('讓彗星醒過來，長出彗髮', 'Wake the comet so it grows a coma')}</li>
          <li id="ms-parts">${T('點點看：彗髮和兩條尾巴', 'Tap the coma and both tails')} <em id="ms-pn"></em></li>
          <li id="ms-longest">${T('飛到最靠近太陽，尾巴最長', 'Reach the closest point: longest tails')}</li>
          <li id="ms-front">${T('找到「尾巴跑在前面」的時候', 'Catch the tails running out in front')}</li>
        </ul>
        <div class="dex"><h3>${T('彗星的三個部分', 'Three parts of a comet')}<span>${tm.parts.length} / 3</span></h3>
          <div class="row three">${PARTS.map((id) => `<button type="button" data-part="${id}" class="${tm.parts.includes(id) ? 'got' : 'locked'}${orb.fresh === id ? ' fresh' : ''}"><span class="big">${PART[id].ico}</span><span>${L(PART[id].name)}</span></button>`).join('')}</div></div>
        ${done ? `<button class="ghost" id="tails-again" type="button">⟲ ${T('重新開始這一關', 'Start this mission again')}</button>` : ''}`;
      $('#play').onclick = togglePlay;
      $('#back').onclick = () => nudge(-0.06); $('#fwd').onclick = () => nudge(0.06);
      $('#next')?.addEventListener('click', () => setTab('hop'));
      $('#tails-again')?.addEventListener('click', () => { Object.assign(tm, { woke: false, longest: false, front: false, parts: [] }); save('kidsci-cometchase-tails', tm); Object.assign(orb, { u: 3.55, play: false, touched: false, noteT: 0, fresh: null, celebrated: false }); renderPanel(); });
      panel.querySelectorAll('[data-part]').forEach((b) => { b.onclick = () => collect(b.dataset.part); });
      tailsKey = ''; updateTails(true);
    } else {
      const busy = hop.stage !== 'ready', done = hopsDone();
      panel.innerHTML = `${talk}
        <div class="power"><button class="pm" id="less" type="button" aria-label="${T('小力一點', 'Softer')}" ${busy ? 'disabled' : ''}>−</button>
          <button class="cta" id="jump" type="button" ${busy ? 'disabled' : ''}>🚀 ${T('跳！', 'Jump!')}<small id="vtxt"></small></button>
          <button class="pm" id="more" type="button" aria-label="${T('大力一點', 'Harder')}" ${busy ? 'disabled' : ''}>＋</button></div>
        <div class="meters">
          <div class="meter"><span>📏 ${T('這一跳多高', 'This jump')}</span><b id="m-h"></b></div>
          <div class="meter"><span>⏱ ${T('在空中多久', 'Time in the air')}</span><b id="m-t"></b></div>
        </div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li id="ms-back">${T('跳起來，再落回彗星', 'Jump and land back on the comet')}</li>
          <li id="ms-t101">${T('跳得比台北 101 還高（508 公尺）', 'Jump higher than Taipei 101 (508 m)')}</li>
          <li id="ms-jade">${T('比玉山還高（3952 公尺）又掉得回來', 'Higher than Jade Mountain (3,952 m) and back down')}</li>
          <li id="ms-philae">${T('看菲萊登陸器怎麼降落', 'Watch how the Philae lander landed')}</li>
        </ul>
        <button class="ghost wide" id="philae" type="button" ${busy ? 'disabled' : ''}>🛰️ ${T('看菲萊 2014 年怎麼降落', 'Watch Philae land in 2014')}</button>
        <p class="record" id="record"></p>
        ${done ? `<button class="ghost" id="hop-again" type="button">⟲ ${T('重新挑戰', 'Start the challenge again')}</button><button class="ghost" id="to-tails" type="button">☄️ ${T('回去看兩條尾巴', 'Back to the two tails')}</button>` : ''}`;
      $('#less').onclick = () => setV(hop.v - 0.01); $('#more').onclick = () => setV(hop.v + 0.01);
      $('#jump').onclick = jump; $('#philae').onclick = philae;
      $('#hop-again')?.addEventListener('click', () => { Object.assign(hm, { back: false, t101: false, jade: false, philae: false, best: 0, lost: 0 }); save('kidsci-cometchase-hops', hm); hop.v = 0.2; hop.noteT = 0; hop.last = null; renderPanel(); });
      $('#to-tails')?.addEventListener('click', () => setTab('tails'));
      hopKey = ''; updateHop(true);
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let tailsKey = '', hopKey = '';
  function updateTails(force) {
    if (tab !== 'tails' || !$('#m-r')) return;
    const r = M.dist(orb.u), act = M.activity(r), talk = tailsTalk();
    const key = `${talk}|${r.toFixed(1)}|${Math.round(act * 20)}|${orb.play}|${tm.parts.length}|${tm.woke}${tm.longest}${tm.front}`;
    if (key === tailsKey && !force) return; tailsKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#m-r').innerHTML = `${r.toFixed(1)} <small>${T('倍', '×')}</small>`;
    $('#m-rbar').style.width = `${clamp((M.APHE - r) / (M.APHE - M.PERI), 0, 1) * 100}%`;
    $('#m-act').textContent = act < 0.02 ? T('沒有尾巴', 'No tail') : act > 0.95 ? T('最長！', 'Longest!') : act > 0.5 ? T('很長', 'Long') : T('長出來了', 'Growing');
    $('#m-actbar').style.width = `${act * 100}%`;
    for (const k of ['woke', 'longest', 'front']) $(`#ms-${k}`).classList.toggle('done', !!tm[k]);
    $('#ms-parts').classList.toggle('done', tm.parts.length >= 3); $('#ms-pn').textContent = `${tm.parts.length}/3`;
    const play = $('#play'); play.textContent = orb.play ? T('⏸ 停下來', '⏸ Stop') : T('▶ 推一下，讓它自己飛', '▶ Give it a push'); play.setAttribute('aria-pressed', orb.play);
    canvas?.setAttribute('aria-label', T(`太陽系的俯視圖：67P 彗星離太陽是地球距離的 ${r.toFixed(1)} 倍，${act < 0.02 ? '冰凍著，沒有尾巴' : '有彗髮和兩條尾巴：藍色離子尾背對太陽，黃白色塵埃尾彎向後面'}。`, `Solar system seen from above: comet 67P is ${r.toFixed(1)} times Earth's distance from the Sun, ${act < 0.02 ? 'frozen with no tails' : 'with a coma and two tails: a blue ion tail pointing away from the Sun and a yellow-white dust tail curving behind'}.`));
  }
  function updateHop(force) {
    if (tab !== 'hop' || !$('#m-h')) return;
    const talk = hopTalk(), key = `${talk}|${hop.v}|${hop.stage}|${Math.round(hop.h / 50)}|${Math.round((hop.real || 0) / 120)}|${hm.best}`;
    if (key === hopKey && !force) return; hopKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#vtxt').textContent = fmtV(hop.v);
    $('#jump').classList.toggle('alert', M.escapes(hop.v) && hop.stage === 'ready');
    const flying = hop.stage === 'fly' || hop.stage === 'lost';
    $('#m-h').textContent = hop.stage === 'lost' || hop.stage === 'rescue' ? T('飛走了！', 'Gone!') : flying ? fmtH(hop.h) : hop.last ? fmtH(hop.last.h) : '—';
    $('#m-t').textContent = flying ? fmtT(hop.real || 0) : hop.stage === 'rescue' ? '∞' : hop.last ? fmtT(hop.last.T) : '—';
    for (const k of ['back', 't101', 'jade', 'philae']) $(`#ms-${k}`).classList.toggle('done', !!hm[k]);
    $('#record').textContent = hm.best > 0 ? T(`🏆 最高紀錄（回得來的）：${fmtH(hm.best)}${hm.lost ? `　🚀 飛走過 ${hm.lost} 次` : ''}`, `🏆 Best jump that came back: ${fmtH(hm.best)}${hm.lost ? ` · 🚀 lost in space ${hm.lost}×` : ''}`) : '';
    canvas?.setAttribute('aria-label', T(`67P 彗星的側面，像一隻黑色的橡皮鴨。小博站在上面，起跳速度每秒 ${hop.v.toFixed(2)} 公尺，${M.escapes(hop.v) ? '超過脫離速度，會飛走' : `預計跳 ${fmtH(M.apex(hop.v))}`}。`, `Side view of comet 67P, shaped like a black rubber duck. Bo stands on top; jump speed ${hop.v.toFixed(2)} m/s, ${M.escapes(hop.v) ? 'over escape speed, Bo would fly away' : `expected height ${fmtH(M.apex(hop.v))}`}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); roarLevel = 0; orb.play = false; $('#float').replaceChildren();
    Object.assign(view, viewTarget()); fit();   // 兩個玩法的座標單位不同（AU 和公尺），直接換過去
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = 'none';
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
          <p class="eyebrow">🚀 ${T(C.podcast.ep, 'Curiosity · Solar System 12')} · ${T('好奇號特別任務', 'Curiosity special mission')}</p>
          <h1>${T('追彗星！<em>兩條尾巴</em>和橡皮鴨', 'Comet chase! <em>Two tails</em> and a rubber duck')}</h1>
          <p class="sub">${T('彗星靠近太陽會長出兩條方向不同的尾巴；在橡皮鴨彗星上，輕輕一跳就可能飛進太空。', 'Near the Sun a comet grows two tails pointing different ways, and on the rubber-duck comet one little jump could send you into space.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="tails" aria-selected="${tab === 'tails'}"><span class="n">1</span><span class="t">☄️ ${T('長出兩條尾巴', 'Growing two tails')}<small>${T('拖著彗星繞太陽', 'Drag a comet round the Sun')}</small></span></button>
          <button type="button" role="tab" data-tab="hop" aria-selected="${tab === 'hop'}"><span class="n">2</span><span class="t">🦆 ${T('橡皮鴨跳一跳', 'Rubber-duck hop')}<small>${T('多輕才不會飛走？', 'How gently to stay?')}</small></span></button>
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
          <h2>${T('彗星的三個祕密', 'Three comet secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🥚</div><h3>${T('黑黑臭臭的髒雪球', 'A dark, smelly dirty snowball')}</h3><p>${T('彗核是冰、灰塵和石頭混在一起，表面黑得像木炭，只反射大約 5% 的光。2014 年羅塞塔號「聞」到 67P 的氣體裡有硫化氫和氨，就像臭雞蛋加上馬廄的味道。', 'A comet nucleus is ice mixed with dust and rock, and its surface is as black as charcoal, reflecting only about 5% of the light. In 2014 Rosetta “sniffed” hydrogen sulphide and ammonia in 67P\'s gas: rotten eggs plus a horse stable.')}</p></article>
            <article><div class="ico">🧭</div><h3>${T('兩條尾巴指向不同的地方', 'Two tails, two directions')}</h3><p>${T('藍色的離子尾被太陽風吹，永遠直直的背對太陽；黃白色的塵埃尾比較重，被陽光慢慢推開，彎彎的落在軌道後面。所以彗星離開太陽時，尾巴反而跑在前面。', 'The blue ion tail is blown by the solar wind and always points straight away from the Sun. The heavier yellow-white dust tail is pushed slowly by sunlight and curves behind along the orbit. So when a comet leaves the Sun, its tails run out in front.')}</p></article>
            <article><div class="ico">🔭</div><h3>${T('台灣發現的鹿林彗星', 'Comet Lulin, found in Taiwan')}</h3><p>${T('2007 年 7 月，林啟生用中央大學鹿林天文台的望遠鏡拍下照片，葉泉志從照片裡找到一顆新彗星，取名「鹿林彗星」，是台灣發現的第一顆彗星。', 'In July 2007 Lin Chi-Sheng took pictures with a telescope at National Central University\'s Lulin Observatory, and Ye Quanzhi spotted a new comet in them. Named Comet Lulin, it was the first comet discovered in Taiwan.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${T(C.podcast.ep, 'Curiosity · Solar System 12')}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽：好奇號・宇宙大冒險》這一集：臭臭的彗星、橡皮鴨彗星、兩條尾巴、從別的恆星飛來的外地客人，還有台灣發現的彗星。', 'This experiment game goes with this episode of Curiosity\'s Space Adventure: a smelly comet, the rubber-duck comet, two tails, a visitor from another star and a comet found in Taiwan.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的行星島聽故事', 'Listen on Planet Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); tailsKey = ''; hopKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) { stopRoar(); roarLevel = 0; } audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    let drag = null;
    canvas.onpointerdown = (e) => {
      ac();
      const [x, y] = toScreen(e);
      if (tab === 'tails') {
        const g = tailGeom(), c = [sx(g.cx), sy(g.cy)], dc = Math.hypot(x - c[0], y - c[1]);
        let tail = null;
        if (g.act > 0.08) {
          const di = segDist([x, y], c, [sx(g.ionEnd[0]), sy(g.ionEnd[1])]);
          let dd = Infinity; for (let i = 1; i < g.dustPts.length; i++) dd = Math.min(dd, segDist([x, y], [sx(g.dustPts[i - 1][0]), sy(g.dustPts[i - 1][1])], [sx(g.dustPts[i][0]), sy(g.dustPts[i][1])]) - (0.03 + 0.2 * g.dustPts[i][2]) * g.dust * cam.s * 0.6);
          if (Math.min(di, dd) < 16) tail = di <= dd ? 'ion' : 'dust';
        }
        // 手機上尾巴很短，大半落在彗星的抓取範圍裡：點在背對太陽那一邊、離彗核夠遠，放開時算點到尾巴（拖了還是拖彗星）
        const along = (x - c[0]) * g.ax + (y - c[1]) * g.ay;
        if (dc < 30) drag = { kind: 'comet', x, y, moved: false, tail: tail && dc >= 12 && along > 8 ? tail : null };
        else if (tail) { collect(tail); return; }
        if (!drag) { const [wx, wy] = toWorld(e), n = nearestU(wx, wy); if (n.d * cam.s < 34) { drag = { kind: 'comet', x, y, moved: true }; moveTo(n.u); } }
        if (drag) { orb.dragging = true; orb.play = false; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒抓到也沒關係 */ } updateTails(true); }
      } else if (hop.stage === 'ready') {
        drag = { kind: 'hop', y, moved: false, v0: hop.v }; hop.charge = true;
        try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒抓到也沒關係 */ }
      }
    };
    canvas.onpointermove = (e) => {
      if (!drag) return;
      const [x, y] = toScreen(e);
      if (drag.kind === 'comet') {
        if (Math.hypot(x - drag.x, y - drag.y) > 6) drag.moved = true;
        if (drag.moved) { const [wx, wy] = toWorld(e); moveTo(nearestU(wx, wy).u); }
      } else {
        const dy = y - drag.y;
        if (Math.abs(dy) > 6) drag.moved = true;
        if (drag.moved) { hop.v = clamp(Math.round((Math.max(0, dy) / (ch * 0.6)) * M.V_MAX * 1000) / 1000, 0, M.V_MAX); hop.squat = hop.v / M.V_MAX; updateHop(); }
      }
    };
    canvas.onpointerup = canvas.onpointercancel = (e) => {
      if (!drag) return;
      const d = drag; drag = null;
      if (d.kind === 'comet') { orb.dragging = false; if (!d.moved && e.type === 'pointerup') collect(d.tail || 'coma'); updateTails(true); }
      else { hop.charge = false; hop.squat = 0; if (e.type === 'pointerup' && (!d.moved || hop.v > 0.005)) jump(); else updateHop(true); }
    };
    canvas.onkeydown = (e) => {
      if (tab === 'tails') {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { nudge(0.05); e.preventDefault(); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { nudge(-0.05); e.preventDefault(); }
        else if (e.key === ' ' || e.key === 'Enter') { togglePlay(); e.preventDefault(); }
      } else {
        if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { setV(hop.v + 0.01); e.preventDefault(); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { setV(hop.v - 0.01); e.preventDefault(); }
        else if (e.key === ' ' || e.key === 'Enter') { jump(); e.preventDefault(); }
      }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    requestAnimationFrame(frame);   // 先排好下一格：這一格就算出錯，遊戲也不會停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'tails') { stepTails(dt); drawTails(); } else { stepHop(dt); drawHop(); }
      screen();
    }
  }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__cometchase = { orb, hop, tm, hm, M, setTab, togglePlay, nudge, moveTo, collect, jump, setV, philae, tailGeom, get cam() { return cam; }, get view() { return view; } };
})();
