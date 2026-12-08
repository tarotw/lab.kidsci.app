'use strict';
// 陽光擠出迷宮——帶一顆光子從太陽中心擠出來（陽光迷宮），再用太陽望遠鏡看大廚的表面（大廚的表面）。規則和數字來自 sunmaze-model.js。
(() => {
  const C = window.CONFIG, M = window.SunmazeModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'maze';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const fmt = (n) => Math.round(n).toLocaleString(lang ? 'en-US' : 'zh-TW');
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  /** 「9.4 萬年」／「94,000 years」 */
  const yearsText = (y) => (lang ? `${fmt(y)} years` : y >= 10000 ? `${(Math.round(y / 1000) / 10).toString()} 萬年` : `${fmt(y)} 年`);
  const clockText = (s) => (lang ? `${Math.floor(s / 60)} min ${Math.floor(s % 60)} s` : `${Math.floor(s / 60)} 分 ${Math.floor(s % 60)} 秒`);

  // ---------- 文字：大廚表面的五樣東西 ----------
  const FEAT = {
    granule: {
      name: ['米粒組織', 'Granules'], nick: ['米粒粥', 'Rice porridge'],
      say: ['<b>米粒組織</b>！每一粒都是一團從下面冒上來的熱氣，冷了就從旁邊的暗縫沉下去，像一鍋煮滾的米粒粥。一粒大約 <b>1000 多公里寬</b>，比整個台灣大好幾倍！', '<b>Granules</b>! Each one is a blob of hot gas bubbling up from below. As it cools it sinks back down the dark cracks, like a pot of boiling rice porridge. One grain is about <b>1,000 km or more across</b>, several times the length of Taiwan!'],
    },
    spot: {
      name: ['黑子', 'Sunspot'], nick: ['雀斑', 'Freckles'],
      say: ['<b>黑子</b>，太陽的雀斑！它大約 <b>4000 度</b>，其實燙得要命，只是比旁邊的 5500 度冷一些，看起來才暗暗的。', 'A <b>sunspot</b>, one of the Sun\'s freckles! It is about <b>4,000 °C</b>, still blazing hot, but cooler than the 5,500 °C around it, so it looks dark.'],
    },
    spicule: {
      name: ['針狀體', 'Spicules'], nick: ['頭髮', 'Hair'],
      say: ['太陽邊邊長了一大片<b>針狀體</b>，像頭髮一樣一根根往上噴，幾分鐘就換一批。整個太陽同時有好幾百萬根！', 'The Sun\'s edge is covered in <b>spicules</b>, jets that shoot up like hair and are replaced every few minutes. There are millions of them on the Sun at once!'],
    },
    prom: {
      name: ['日珥', 'Prominence'], nick: ['大拱門', 'Giant arch'],
      say: ['<b>日珥</b>！一大條發亮的氣體被磁力拉成拱門，飄在太陽邊上，大小可以裝下好幾個地球。', 'A <b>prominence</b>! A huge ribbon of glowing gas held up by magnetism into an arch at the Sun\'s edge, big enough to hold several Earths.'],
    },
    flare: {
      name: ['閃焰', 'Solar flare'], nick: ['噴嚏', 'Sneeze'],
      say: ['<b>閃焰</b>！黑子附近扭成一團的磁力突然「啪」地鬆開，一下子放出超多能量。', 'A <b>solar flare</b>! The tangled magnetism near the sunspots suddenly snaps loose and lets out a huge burst of energy.'],
    },
  };
  const FEAT_SVG = {
    granule: '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="2" width="36" height="36" rx="9" fill="#a3400f"/><g fill="#ffb04a"><circle cx="11" cy="11" r="6.5"/><circle cx="25" cy="9" r="6"/><circle cx="33" cy="20" r="5"/><circle cx="18" cy="21" r="6.5"/><circle cx="8" cy="27" r="5.5"/><circle cx="29" cy="31" r="6"/><circle cx="17" cy="33" r="4.5"/></g><g fill="#ffd98a"><circle cx="11" cy="10" r="3"/><circle cx="18" cy="20" r="3"/><circle cx="29" cy="30" r="2.6"/></g></svg>',
    spot: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#ff9a3c"/><ellipse cx="20" cy="21" rx="11" ry="8" fill="#8a3a12"/><ellipse cx="20" cy="21" rx="5" ry="3.6" fill="#2a0d05"/><circle cx="31" cy="11" r="2.4" fill="#6a2a0c"/></svg>',
    spicule: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M0 40 Q20 24 40 40Z" fill="#ff9a3c"/><g stroke="#ff7a5a" stroke-width="2" stroke-linecap="round"><path d="M5 37 3 25"/><path d="M10 34 9 20"/><path d="M15 32 16 17"/><path d="M20 31 20 15"/><path d="M25 32 27 18"/><path d="M30 34 32 21"/><path d="M35 37 37 26"/></g></svg>',
    prom: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M0 40 Q20 28 40 40Z" fill="#ff9a3c"/><path d="M9 35 C8 10 32 8 31 34" fill="none" stroke="#ff5a7a" stroke-width="5" stroke-linecap="round"/><path d="M9 35 C8 10 32 8 31 34" fill="none" stroke="#ffc0cc" stroke-width="1.6" stroke-linecap="round"/></svg>',
    flare: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#ff9a3c"/><path d="M20 4 23 16 36 12 25 21 34 32 21 25 17 37 16 24 4 30 13 19 5 9 18 15Z" fill="#fffbe6"/></svg>',
  };

  // ---------- 狀態 ----------
  const mz = { stage: 'fuse', fuseT: 0, x: 0, y: 0, trail: [], anim: null, years: 0, shown: 0, hits: 0, hops: 0, note: '', noteT: 0, aim: null, convT: 0, fails: 0, ride: 0, fly: 0, fresh: false };
  const sf = { stage: 'scan', lens: { x: -40, y: 70 }, goal: { x: -40, y: 70 }, over: null, hold: 0, got: [], last: null, day: 0, shown: 0, quiz: null, flareT: 0, wasOn: false, note: '', cme: 0, moved: false };
  let best = load('kidsci-sunmaze-best', null); if (!(Number.isFinite(best) && best > 0)) best = null;
  let dex = load('kidsci-sunmaze-dex', []).filter((k) => M.FEATURES.includes(k));
  let fresh = null;
  const sparks = [];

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
  const view = { x0: -130, x1: 130, y0: -130, y1: 130, rot: 0 };
  let cam = { s: 1, ox: 0, oy: 0, cos: 1, sin: 0 };
  const EARTH_X = 1300;
  const SUN2 = { x: 0, y: 670, r: 760 };     // 大廚表面：很大的太陽，畫面上只看得到上面一小段
  const DISK = { r: 180 };                   // 黑子日記：整個太陽
  const box = (cx, cy, w, h) => ({ x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 });
  function viewTarget() {
    if (tab === 'maze') {
      if (mz.stage === 'fuse') return box(0, 0, 250, 250);
      if (mz.stage === 'rad') return box(mz.x * 0.7, mz.y * 0.7, 290, 290);
      // 對流層：把畫面轉一下，讓表面在上面，「往上冒」就真的是往上
      if (mz.stage === 'conv' || mz.stage === 'ride') { const a = Math.atan2(mz.y, mz.x); return { ...box(Math.cos(a) * 236, Math.sin(a) * 236, 250, 250), rot: -Math.PI / 2 - a }; }
      return { x0: -330, x1: 1400, y0: -280, y1: 280 };
    }
    if (sf.stage === 'scan') return { x0: -300, x1: 300, y0: -215, y1: 225 };
    if (sf.stage === 'cme' || sf.stage === 'done') return { x0: -330, x1: 330, y0: -210, y1: 210 };
    return { x0: -235, x1: 235, y0: -240, y1: 225 };
  }
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h), c = Math.cos(view.rot), n = Math.sin(view.rot);
    const cx = view.x0 + w / 2, cy = view.y0 + h / 2;
    cam = { s, cos: c, sin: n, ox: cw / 2 - s * (c * cx - n * cy), oy: ch / 2 - s * (n * cx + c * cy) };
  }
  /** 世界座標 → 螢幕座標（畫面可能有轉）。 */
  const toS = (x, y) => [cam.ox + cam.s * (cam.cos * x - cam.sin * y), cam.oy + cam.s * (cam.sin * x + cam.cos * y)];
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, { rot: 0 }, viewTarget()); fit();
  }
  function world() { const j = shake > 0 ? 5 * Math.min(1, shake * 3) : 0, k = dpr * cam.s; ctx.setTransform(k * cam.cos, k * cam.sin, -k * cam.sin, k * cam.cos, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const [X, Y] = toS(x, y), px = clamp(X, lo, Math.max(lo, hi)), py = clamp(Y, size, ch - size);
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, py);
    ctx.fillStyle = color; ctx.fillText(text, px, py);
    world();
  }
  function floatText(text, x, y) {
    const el0 = $('#float'); if (!el0) return;
    const el = document.createElement('span');
    const [X, Y] = toS(x, y);
    el.textContent = text; el.style.left = `${clamp(X, 90, cw - 90)}px`; el.style.top = `${clamp(Y, 64, ch - 40)}px`;
    el0.append(el); setTimeout(() => el.remove(), 1600);
  }
  const px = (n) => n / cam.s;   // 螢幕上 n 個像素等於世界裡多長
  // 星空背景
  const STARS = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(0.4, 1.5), w: rnd(6.28) }));
  function space(tint = '#0a0f24') {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#04060f'); g.addColorStop(1, tint);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    for (const s of STARS) { ctx.globalAlpha = 0.45 + 0.4 * Math.sin(time * 1.5 + s.w); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * cw, s.y * ch, s.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    world();
  }
  function glow(x, y, r, inner, outer = 'rgba(255,200,80,0)') {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, inner); g.addColorStop(1, outer);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  /** 小光子：會發光、有眼睛。 */
  function photon(x, y, r) {
    glow(x, y, r * 3.2, 'rgba(255,255,220,.85)', 'rgba(255,220,120,0)');
    ctx.save(); ctx.translate(x, y); ctx.rotate(time * 1.5);
    ctx.fillStyle = '#fffbe0'; ctx.beginPath();
    for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, rr = i % 2 ? r * 0.62 : r * 1.35; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.fill(); ctx.restore();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, r * 0.78, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a2a10'; const bl = Math.sin(time * 2.3) > 0.97 ? 0.2 : 1;
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + d * r * 0.3, y - r * 0.1, r * 0.12, r * 0.18 * bl, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#3a2a10'; ctx.lineWidth = r * 0.1; ctx.beginPath(); ctx.arc(x, y + r * 0.12, r * 0.25, 0.3, Math.PI - 0.3); ctx.stroke();
  }

  // ---------- 陽光迷宮：太陽剖面 ----------
  const RAD_DOTS = Array.from({ length: 900 }, () => { const a = rnd(6.283), r = Math.sqrt(rnd(M.CORE_R ** 2 + 40, M.RAD_R ** 2 - 30)); return { x: Math.cos(a) * r, y: Math.sin(a) * r, w: rnd(6.28), k: Math.random() < 0.5 }; });
  const CORE_H = Array.from({ length: 26 }, () => { const a = rnd(6.283), r = rnd(8, M.CORE_R - 8); return { x: Math.cos(a) * r, y: Math.sin(a) * r, w: rnd(6.28) }; });
  const CELLS = 18;
  function inView(x, y, pad = 20) { return x > view.x0 - pad && x < view.x1 + pad && y > view.y0 - pad && y < view.y1 + pad; }
  function drawSunCut() {
    const S = M.SURF_R, Rr = M.RAD_R, Cr = M.CORE_R;
    // 日冕的光暈
    glow(0, 0, S * 1.45, 'rgba(255,170,70,.55)', 'rgba(255,120,40,0)');
    // 表面和對流層
    let g = ctx.createRadialGradient(0, 0, Rr, 0, 0, S); g.addColorStop(0, '#e8581f'); g.addColorStop(1, '#ff9b3d');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, S, 0, 7); ctx.fill();
    // 對流層的湯：一格一格翻滾，往上冒的是黃色、往下沉的是暗紅色
    const dotR = Math.max(2.2, px(2.4));
    for (let c = 0; c < CELLS; c++) {
      const a0 = (c / CELLS) * Math.PI * 2, half = (Math.PI / CELLS) * 0.82, dir = c % 2 ? 1 : -1, rm = (Rr + S) / 2, rh = (S - Rr) / 2 - 7;
      const cx = Math.cos(a0) * rm, cy = Math.sin(a0) * rm; if (!inView(cx, cy, 60)) continue;
      ctx.strokeStyle = 'rgba(120,30,0,.25)'; ctx.lineWidth = px(1.2);
      ctx.beginPath(); ctx.arc(0, 0, rm, a0 + half, a0 + half + 0.04); ctx.stroke();
      for (let k = 0; k < 12; k++) {
        const s = (k / 12 + time * 0.07 * dir + 10) % 1, th = s * Math.PI * 2;
        const ang = a0 + Math.cos(th) * half, r = rm + Math.sin(th) * rh, vr = Math.cos(th) * dir;   // vr > 0：往外冒
        ctx.fillStyle = vr > 0 ? `rgba(255,${200 + 40 * vr | 0},90,.9)` : `rgba(${150 - 40 * vr | 0},40,20,.75)`;
        ctx.beginPath(); ctx.arc(Math.cos(ang) * r, Math.sin(ang) * r, dotR * (vr > 0 ? 1.15 : 0.9), 0, 7); ctx.fill();
      }
    }
    // 表面的一圈亮邊
    ctx.strokeStyle = '#ffd27a'; ctx.lineWidth = Math.max(3, px(3)); ctx.beginPath(); ctx.arc(0, 0, S - 1, 0, 7); ctx.stroke();
    // 輻射層：擠滿了會撞到光的小東西
    g = ctx.createRadialGradient(0, 0, Cr, 0, 0, Rr); g.addColorStop(0, '#ffe38a'); g.addColorStop(1, '#ffa647');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, Rr, 0, 7); ctx.fill();
    const dr = Math.max(1.6, px(1.8));
    for (const d of RAD_DOTS) {
      if (!inView(d.x, d.y)) continue;
      const jx = Math.sin(time * 5 + d.w) * 1.4, jy = Math.cos(time * 4.3 + d.w * 1.7) * 1.4;
      ctx.fillStyle = d.k ? 'rgba(190,70,30,.55)' : 'rgba(120,60,140,.45)';
      ctx.beginPath(); ctx.arc(d.x + jx, d.y + jy, dr, 0, 7); ctx.fill();
    }
    ctx.setLineDash([px(6), px(6)]); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = px(1.6);
    ctx.beginPath(); ctx.arc(0, 0, Rr, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    // 核心
    glow(0, 0, Cr * 1.35, 'rgba(255,255,255,.95)', 'rgba(255,240,170,0)');
    g = ctx.createRadialGradient(0, 0, 0, 0, 0, Cr); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#fff6c8'); g.addColorStop(1, '#ffd862');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, Cr, 0, 7); ctx.fill();
    if (mz.stage !== 'fuse') for (const h of CORE_H) { ctx.fillStyle = 'rgba(230,80,60,.55)'; ctx.beginPath(); ctx.arc(h.x + Math.sin(time * 6 + h.w) * 2, h.y + Math.cos(time * 5 + h.w) * 2, Math.max(1.8, px(2.2)), 0, 7); ctx.fill(); }
  }
  // 核融合：四顆氫擠成一顆氦
  const FUSE_DUR = 1.6;
  function drawFuse() {
    const t = mz.stage === 'fuse' ? mz.fuseT : 2, k = clamp(t / FUSE_DUR, 0, 1), e = ease(k);
    const starts = [[-62, -40], [58, -48], [-50, 54], [64, 44]];
    if (k < 0.82) {
      starts.forEach(([x, y], i) => {
        const wob = (1 - e) * 6, hx = mix(x, (i % 2 ? 6 : -6), e) + Math.sin(time * 7 + i) * wob, hy = mix(y, (i < 2 ? -6 : 6), e) + Math.cos(time * 6 + i * 2) * wob;
        glow(hx, hy, 22, 'rgba(255,120,90,.45)', 'rgba(255,120,90,0)');
        ctx.fillStyle = '#e8473a'; ctx.beginPath(); ctx.arc(hx, hy, 11, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '800 13px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('+', hx, hy + 1);
        if (t === 0 || mz.fuseT === 0) label(T('氫', 'H'), hx, hy - 20, { size: 13, color: '#ffe2d6' });
      });
    } else if (k < 1) {
      glow(0, 0, 120 * (k - 0.82) / 0.18 + 20, 'rgba(255,255,255,1)', 'rgba(255,255,200,0)');
    }
    if (k >= 0.82) {
      // 一顆氦（兩個質子、兩個中子）
      const hx = mix(0, -46, ease(clamp((k - 0.82) / 0.18, 0, 1))), hy = mix(0, 30, ease(clamp((k - 0.82) / 0.18, 0, 1)));
      for (const [dx, dy, c] of [[-6, -6, '#e8473a'], [6, 6, '#e8473a'], [6, -6, '#8b95a6'], [-6, 6, '#8b95a6']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(hx + dx, hy + dy, 8, 0, 7); ctx.fill(); }
      label(T('氦', 'He'), hx, hy + 24, { size: 13, color: '#e8f0ff' });
    }
  }

  function spark(x, y) { sparks.push({ x, y, t: 0 }); if (sparks.length > 30) sparks.shift(); }
  function drawSparks(dt) {
    for (const s of sparks) {
      s.t += dt; const k = s.t / 0.5; if (k > 1) continue;
      ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = px(2);
      ctx.beginPath(); ctx.arc(s.x, s.y, px(4 + 14 * k), 0, 7); ctx.stroke();
      ctx.fillStyle = `rgba(160,40,120,${1 - k})`; ctx.beginPath(); ctx.arc(s.x + px(5), s.y - px(4), px(3.2), 0, 7); ctx.fill();
    }
    while (sparks.length && sparks[0].t > 0.6) sparks.shift();
  }

  // ---------- 陽光迷宮：動作 ----------
  const SPEED = 150;
  function fuse() {
    if (mz.stage !== 'fuse' || mz.fuseT > 0) return;
    ac(); mz.fuseT = 0.001; tone('sine', 200, 700, FUSE_DUR * 0.8, 0.12);
    renderPanel();
  }
  function doHop(aim) {
    if (mz.stage !== 'rad' || mz.anim) return;
    ac();
    const h = M.hop(Math.random, mz.x, mz.y, aim);
    mz.anim = { pts: h.pts, i: 0, out: h.out, r0: M.radius(mz.x, mz.y), pause: 0 };
    mz.hops++; mz.aim = aim; mz.note = '';
    tone('triangle', 520, 900, 0.09, 0.06);
  }
  const hopOut = () => doHop(mz.x || mz.y ? M.outward(mz.x, mz.y) : rnd(6.283));
  function finishHop(a) {
    const r1 = M.radius(mz.x, mz.y);
    if (a.out) {
      mz.stage = 'conv'; mz.convT = M.CONV_PERIOD / 2; mz.note = ''; ding(); floatText(T('擠出來了！', 'Out!'), mz.x, mz.y - 30);
      renderPanel(); return;
    }
    if (r1 < M.CORE_R && a.r0 >= M.CORE_R) { mz.note = 'core'; tone('square', 240, 110, 0.25, 0.1); if (!reduce) shake = 0.2; }
    else if (r1 < a.r0 - 6) { mz.note = 'back'; tone('sine', 320, 160, 0.22, 0.12); if (!reduce) shake = 0.12; }
    else if (r1 > a.r0 + 6) mz.note = 'fwd';
    else mz.note = 'stuck';
    mz.noteT = 3.5;
    updateMaze(true);
  }
  function jump() {
    if (mz.stage !== 'conv') return;
    ac();
    if (M.convPhase(mz.convT) === 'up') { mz.stage = 'ride'; mz.ride = 0; mz.note = ''; ding(); setRoar(0.22, 260); renderPanel(); }
    else { mz.fails++; mz.note = 'cold'; mz.noteT = 3; tone('square', 230, 120, 0.25, 0.12); if (!reduce) shake = 0.18; updateMaze(true); }
  }
  function resetMaze() { Object.assign(mz, { stage: 'fuse', fuseT: 0, x: 0, y: 0, trail: [], anim: null, years: 0, shown: 0, hits: 0, hops: 0, note: '', noteT: 0, aim: null, convT: 0, fails: 0, ride: 0, fly: 0, fresh: false }); sparks.length = 0; renderPanel(); }
  function stepMaze(dt) {
    if (mz.stage === 'fuse' && mz.fuseT > 0) {
      mz.fuseT += dt * (reduce ? 4 : 1);
      if (mz.fuseT >= FUSE_DUR * 0.82 && !mz.boomed) { mz.boomed = true; boom(0.3); }
      if (mz.fuseT >= FUSE_DUR + 0.5) { mz.stage = 'rad'; mz.x = 0; mz.y = 0; mz.trail = [{ x: 0, y: 0 }]; mz.boomed = false; floatText(T('光子誕生！', 'A photon is born!'), 0, -60); renderPanel(); }
    }
    if (mz.stage === 'rad' && mz.anim) {
      const a = mz.anim; let move = dt * (reduce ? 3000 : SPEED);
      if (a.pause > 0) { a.pause -= dt; move = a.pause > 0 ? 0 : move; }
      while (move > 0 && a.i < a.pts.length) {
        const p = a.pts[a.i], d = Math.hypot(p.x - mz.x, p.y - mz.y);
        if (d <= move) {
          mz.x = p.x; mz.y = p.y; move -= d; mz.trail.push({ x: p.x, y: p.y }); if (mz.trail.length > 700) mz.trail.shift();
          if (!(a.i === a.pts.length - 1 && a.out)) { mz.hits++; mz.years += M.YEARS_PER_HIT; spark(p.x, p.y); pop(rnd(620, 1150), 0.05); a.pause = reduce ? 0 : 0.08; move = 0; }
          a.i++;
        } else { mz.x += ((p.x - mz.x) / d) * move; mz.y += ((p.y - mz.y) / d) * move; move = 0; }
      }
      if (a.i >= a.pts.length && a.pause <= 0) { mz.anim = null; finishHop(a); }
    }
    if (mz.stage === 'conv') mz.convT += dt;
    if (mz.stage === 'ride') {
      mz.ride += dt / (reduce ? 0.4 : 2.0);
      const ang = Math.atan2(mz.y, mz.x), r = mix(M.RAD_R + 2, M.SURF_R + 4, ease(clamp(mz.ride, 0, 1)));
      mz.x = Math.cos(ang) * r; mz.y = Math.sin(ang) * r;
      if (mz.ride >= 1) { mz.stage = 'fly'; mz.fly = 0; stopRoar(); burst('highpass', 600, 3000, 0.5, 0.15); tone('sine', 500, 1400, 1.2, 0.08); floatText(T('衝出表面！', 'Through the surface!'), mz.x, mz.y - 40); renderPanel(); }
    }
    if (mz.stage === 'fly') {
      mz.fly += dt / (reduce ? 1 : 4.5);
      if (mz.fly >= 1) {
        mz.fly = 1; mz.stage = 'done';
        mz.fresh = best === null || mz.years < best; if (mz.fresh) { best = mz.years; save('kidsci-sunmaze-best', best); }
        ding(); boom(0.25); floatText(T('抵達地球！', 'Reached Earth!'), EARTH_X, -60); renderPanel();
      }
    }
    mz.noteT = Math.max(0, mz.noteT - dt);
    if (mz.shown < mz.years) mz.shown = Math.min(mz.years, mz.shown + Math.max(dt * 30000, (mz.years - mz.shown) * dt * 8));
    updateMaze();
  }
  function drawMaze(dt) {
    space('#1a0d14');
    if (mz.stage === 'fly' || mz.stage === 'done') { drawTrip(); return; }
    drawSunCut();
    if (mz.stage === 'fuse') { drawFuse(); label(T('核心：大約 1500 萬度', 'Core: about 15 million °C'), 0, -105, { size: 14, color: '#fff3d6' }); if (!mz.fuseT) hand(0, 10); return; }
    // 走過的路：彎彎曲曲的迷宮
    if (mz.trail.length > 1) {
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = px(1.6); ctx.lineJoin = 'round';
      ctx.beginPath(); mz.trail.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.lineTo(mz.x, mz.y); ctx.stroke();
    }
    drawSparks(dt);
    const pr = Math.max(7, px(9));
    if (mz.stage === 'rad') {
      const ang = M.outward(mz.x, mz.y) || -Math.PI / 2, ex = Math.cos(ang) * M.RAD_R, ey = Math.sin(ang) * M.RAD_R;
      label(T('虛線外面就是出口（對流層）', 'Exit: past the dashed line (convection zone)'), ex + Math.cos(ang) * px(22), ey + Math.sin(ang) * px(22), { size: 13.5, color: '#ffe9a8' });
      label(T('輻射層', 'Radiative zone'), mz.x * 0.4 + Math.cos(ang + 2.2) * 120, mz.y * 0.4 + Math.sin(ang + 2.2) * 120, { size: 12.5, color: 'rgba(255,255,255,.85)', weight: 600 });
      // 瞄準的方向
      if (!mz.anim && mz.aim !== null) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.setLineDash([px(4), px(5)]); ctx.lineWidth = px(2); ctx.beginPath(); ctx.moveTo(mz.x, mz.y); ctx.lineTo(mz.x + Math.cos(mz.aim) * px(46), mz.y + Math.sin(mz.aim) * px(46)); ctx.stroke(); ctx.setLineDash([]); }
      if (!mz.hops) hand(mz.x + Math.cos(-0.9) * px(60), mz.y + Math.sin(-0.9) * px(60));
    }
    if (mz.stage === 'conv') {
      const ang = Math.atan2(mz.y, mz.x), ph = M.convPhase(mz.convT), k = M.convProgress(mz.convT), ca = Math.cos(ang), sa = Math.sin(ang);
      const r = ph === 'up' ? mix(M.RAD_R - 30, M.RAD_R + 46, k) : mix(M.RAD_R + 46, M.RAD_R - 30, k), bx = ca * r + Math.cos(ang + Math.PI / 2) * 22, by = sa * r + Math.sin(ang + Math.PI / 2) * 22;
      if (ph === 'up') { glow(bx, by, 34, 'rgba(255,240,140,.95)', 'rgba(255,190,60,0)'); ctx.fillStyle = '#ffe06a'; } else { glow(bx, by, 30, 'rgba(120,20,10,.9)', 'rgba(120,20,10,0)'); ctx.fillStyle = '#7a1e10'; }
      ctx.beginPath(); ctx.arc(bx, by, 17, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(bx, by); ctx.rotate(ang + (ph === 'up' ? -Math.PI / 2 : Math.PI / 2));
      ctx.fillStyle = ph === 'up' ? '#7a3a00' : '#ffb39a'; ctx.beginPath(); ctx.moveTo(0, 11); ctx.lineTo(-8, -1); ctx.lineTo(-3, -1); ctx.lineTo(-3, -10); ctx.lineTo(3, -10); ctx.lineTo(3, -1); ctx.lineTo(8, -1); ctx.closePath(); ctx.fill(); ctx.restore();
      label(ph === 'up' ? T('熱湯往上冒', 'Hot soup rising') : T('冷湯往下沉', 'Cool soup sinking'), bx + Math.cos(ang + Math.PI / 2) * 34 + ca * 26, by + Math.sin(ang + Math.PI / 2) * 34 + sa * 26, { size: 14, color: ph === 'up' ? '#fff1a8' : '#ffb0a0' });
      label(T('對流層', 'Convection zone'), ca * 262 - Math.cos(ang + Math.PI / 2) * 70, sa * 262 - Math.sin(ang + Math.PI / 2) * 70, { size: 13, color: '#fff3d6' });
    }
    if (mz.stage === 'ride') {
      const ang = Math.atan2(mz.y, mz.x);
      glow(mz.x - Math.cos(ang) * 6, mz.y - Math.sin(ang) * 6, 40, 'rgba(255,240,140,.95)', 'rgba(255,190,60,0)');
      label(T('搭熱湯電梯 ↑', 'Riding the hot-soup lift ↑'), mz.x + Math.cos(ang + Math.PI / 2) * 60, mz.y + Math.sin(ang + Math.PI / 2) * 60, { size: 14, color: '#fff1a8' });
    }
    photon(mz.x, mz.y, pr);
  }
  function hand(x, y) {
    if (reduce) return;
    const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI);
    ctx.font = `${px(40)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', x, y + px(t * 14)); ctx.globalAlpha = 1;
  }
  /** 從太陽到地球的那一段。 */
  function drawTrip() {
    glow(0, 0, 430, 'rgba(255,170,70,.6)', 'rgba(255,120,40,0)');
    const g = ctx.createRadialGradient(-60, -60, 20, 0, 0, M.SURF_R); g.addColorStop(0, '#fff6c8'); g.addColorStop(0.7, '#ffb347'); g.addColorStop(1, '#ff8a2a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, M.SURF_R, 0, 7); ctx.fill();
    label(T('太陽', 'Sun'), 0, 0, { size: 18, color: '#7a3000', outline: 'rgba(255,240,200,.7)' });
    // 地球
    const ex = EARTH_X, er = 26, done = mz.stage === 'done';
    if (done) glow(ex, 0, 70, 'rgba(255,240,170,.55)', 'rgba(255,240,170,0)');
    const eg = ctx.createRadialGradient(ex - 8, -8, 2, ex, 0, er); eg.addColorStop(0, '#9ad8ff'); eg.addColorStop(1, '#1f5fa8');
    ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, 0, er, 0, 7); ctx.fill();
    ctx.fillStyle = '#5fbf6a'; ctx.beginPath(); ctx.ellipse(ex - 6, -6, 9, 6, 0.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(ex + 8, 9, 7, 5, -0.3, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(0,10,30,.45)'; ctx.beginPath(); ctx.arc(ex, 0, er, -Math.PI / 2, Math.PI / 2); ctx.fill();
    label(T('地球', 'Earth'), ex, er + px(22), { size: 15 });
    // 距離
    ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = px(1.5); ctx.setLineDash([px(5), px(6)]); const dy = Math.max(120, px(84));
    ctx.beginPath(); ctx.moveTo(M.SURF_R + 20, dy); ctx.lineTo(ex - 10, dy); ctx.stroke(); ctx.setLineDash([]);
    label(T('大約 1 億 5 千萬公里（沒有照比例）', 'About 150 million km (not to scale)'), (M.SURF_R + ex) / 2, dy + px(18), { size: 13, color: '#cfe3f1', weight: 600 });
    // 光子飛過去
    const k = ease(mz.fly), x = mix(M.SURF_R + 6, ex - er - 10, k), clk = M.LIGHT_TO_EARTH_S * mz.fly;
    ctx.strokeStyle = 'rgba(255,245,200,.8)'; ctx.lineWidth = px(3); ctx.beginPath(); ctx.moveTo(Math.max(M.SURF_R + 6, x - 260), 0); ctx.lineTo(x, 0); ctx.stroke();
    if (!done) photon(x, 0, Math.max(10, px(11)));
    label(`⏱ ${M.fmtClock(clk)}`, x, -er - px(26), { size: 22, color: '#fff3d6' });
    label(T(`在太陽裡擠了 ${yearsText(mz.years)}`, `Squeezed inside the Sun for ${yearsText(mz.years)}`), 0, -M.SURF_R - 30, { size: 15, color: '#ffe9a8' });
  }

  // ---------- 大廚的表面 ----------
  const limbY = (x) => SUN2.y - Math.sqrt(SUN2.r ** 2 - x * x);
  const SPOT_AT = { x: -120, y: 52 }, PROM_X = 170, PROM_C = { x: 170, y: limbY(170) - 48 }, SPIC_HINT = { x: -215, y: limbY(-215) }, GRAN_HINT = { x: 70, y: 120 };
  const GRANULES = (() => {
    const out = [], step = 21;
    for (let y = -120; y < 260; y += step * 0.86) for (let x = -340; x < 340; x += step) {
      const gx = x + ((Math.round(y / step) % 2) * step) / 2 + rnd(-5, 5), gy = y + rnd(-4, 4);
      if (gy < limbY(gx) + 6) continue;
      const sd = Math.hypot((gx - SPOT_AT.x) / 52, (gy - SPOT_AT.y) / 36); if (sd < 1) continue;
      out.push({ x: gx, y: gy, r: rnd(7, 10.5), w: rnd(6.28), s: rnd(0.5, 1.1) });
    }
    return out;
  })();
  const SPICULES = Array.from({ length: 190 }, (_, i) => ({ x: -340 + (i / 189) * 680 + rnd(-2, 2), len: rnd(9, 20), w: rnd(6.28), tilt: rnd(-0.35, 0.35) }));
  const LENS_R = 62, HOLD = 1.0;
  function overWhat(x, y) {
    if (Math.hypot(x - PROM_C.x, y - PROM_C.y) < 56) return 'prom';
    if (Math.hypot((x - SPOT_AT.x) / 1.2, y - SPOT_AT.y) < 42) return 'spot';
    const d = Math.hypot(x - SUN2.x, y - SUN2.y) - SUN2.r;
    if (Math.abs(d) < 26) return 'spicule';
    if (d < -40 && Math.hypot(x - SPOT_AT.x, y - SPOT_AT.y) > 70) return 'granule';
    return null;
  }
  function drawSurface(lx, ly) {
    // 太陽表面的底色（暗縫）和一粒一粒的米粒
    ctx.save(); ctx.beginPath(); ctx.arc(SUN2.x, SUN2.y, SUN2.r, 0, 7); ctx.clip();
    ctx.fillStyle = '#a3400f'; ctx.fillRect(-400, -200, 800, 500);
    const near = (g) => lx === null || Math.hypot(g.x - lx, g.y - ly) < LENS_R + 14;
    for (const g of GRANULES) {
      if (!near(g)) continue;
      const k = 0.5 + 0.5 * Math.sin(time * g.s + g.w), r = g.r * (0.84 + 0.18 * k);
      ctx.fillStyle = `rgb(255,${150 + 40 * k | 0},${60 + 20 * k | 0})`; ctx.beginPath(); ctx.arc(g.x, g.y, r, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(255,236,170,${0.35 + 0.45 * k})`; ctx.beginPath(); ctx.arc(g.x - r * 0.15, g.y - r * 0.15, r * 0.45, 0, 7); ctx.fill();
    }
    // 黑子：中間最暗（本影），外面一圈放射狀的半影
    ctx.save(); ctx.translate(SPOT_AT.x, SPOT_AT.y);
    ctx.fillStyle = '#7f3412'; ctx.beginPath(); ctx.ellipse(0, 0, 50, 34, 0.1, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(200,100,40,.6)'; ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 22, Math.sin(a) * 15); ctx.lineTo(Math.cos(a) * 48, Math.sin(a) * 32); ctx.stroke(); }
    ctx.fillStyle = '#2a0d05'; ctx.beginPath(); ctx.ellipse(2, 1, 22, 15, 0.1, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a200a'; ctx.beginPath(); ctx.ellipse(68, -22, 9, 7, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#2a0d05'; ctx.beginPath(); ctx.ellipse(68, -22, 4, 3, 0, 0, 7); ctx.fill();
    ctx.restore();
    // 越靠近邊邊越暗（臨邊昏暗）
    const lg = ctx.createRadialGradient(SUN2.x, SUN2.y, SUN2.r - 160, SUN2.x, SUN2.y, SUN2.r); lg.addColorStop(0, 'rgba(120,30,0,0)'); lg.addColorStop(1, 'rgba(120,30,0,.55)');
    ctx.fillStyle = lg; ctx.fillRect(-400, -200, 800, 500);
    ctx.restore();
    // 針狀體：邊邊的頭髮
    ctx.lineCap = 'round';
    for (const s of SPICULES) {
      if (lx !== null && Math.abs(s.x - lx) > LENS_R + 20) continue;
      const y0 = limbY(s.x), nx = (s.x - SUN2.x) / SUN2.r, ny = (y0 - SUN2.y) / SUN2.r, len = s.len * (0.6 + 0.4 * Math.sin(time * 1.3 + s.w));
      ctx.strokeStyle = `rgba(255,${110 + (s.w * 20 | 0)},90,.85)`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(s.x, y0 + 2); ctx.lineTo(s.x + (nx + s.tilt) * len, y0 + ny * len); ctx.stroke();
    }
    // 日珥：飄在邊上的發亮拱門
    const fx0 = PROM_X - 44, fx1 = PROM_X + 46, fy0 = limbY(fx0), fy1 = limbY(fx1);
    for (let i = 0; i < 4; i++) {
      const lift = 92 + i * 9 + Math.sin(time * 0.8 + i) * 5;
      ctx.strokeStyle = i ? `rgba(255,${90 + i * 30},${120 + i * 20},.55)` : 'rgba(255,80,110,.9)'; ctx.lineWidth = i ? 5 : 9;
      ctx.beginPath(); ctx.moveTo(fx0 + i * 3, fy0); ctx.bezierCurveTo(fx0 - 14 + i * 4, fy0 - lift, fx1 + 14 - i * 4, fy1 - lift, fx1 - i * 3, fy1); ctx.stroke();
    }
    for (let i = 0; i < 6; i++) {   // 沿著拱門流下來的小團氣體
      const u = (time * 0.12 + i / 6) % 1, b = (q) => (1 - q) ** 3 * fx0 + 3 * (1 - q) ** 2 * q * (fx0 - 14) + 3 * (1 - q) * q * q * (fx1 + 14) + q ** 3 * fx1;
      const by = (q) => (1 - q) ** 3 * fy0 + 3 * (1 - q) ** 2 * q * (fy0 - 92) + 3 * (1 - q) * q * q * (fy1 - 92) + q ** 3 * fy1;
      ctx.fillStyle = 'rgba(255,220,230,.9)'; ctx.beginPath(); ctx.arc(b(u), by(u), 3.2, 0, 7); ctx.fill();
    }
  }
  function drawScan() {
    space('#160b10');
    // 刺眼的太陽：沒有濾鏡什麼都看不清楚
    const cg = ctx.createRadialGradient(SUN2.x, SUN2.y, SUN2.r - 10, SUN2.x, SUN2.y, SUN2.r + 150); cg.addColorStop(0, 'rgba(255,236,170,.95)'); cg.addColorStop(0.3, 'rgba(255,190,90,.45)'); cg.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(SUN2.x, SUN2.y, SUN2.r + 150, 0, 7); ctx.fill();
    const sg = ctx.createRadialGradient(SUN2.x, SUN2.y - 420, 60, SUN2.x, SUN2.y, SUN2.r); sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.75, '#fff8de'); sg.addColorStop(1, '#ffe7a0');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(SUN2.x, SUN2.y, SUN2.r, 0, 7); ctx.fill();
    // 刺眼的光芒
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.2; ctx.strokeStyle = '#ffc860'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (i - 5.5) * 0.17 + Math.sin(time * 0.4 + i) * 0.02, r0 = SUN2.r + 6, r1 = SUN2.r + 70 + 30 * Math.sin(time * 1.1 + i * 2); ctx.beginPath(); ctx.moveTo(SUN2.x + Math.cos(a) * r0, SUN2.y + Math.sin(a) * r0); ctx.lineTo(SUN2.x + Math.cos(a) * r1, SUN2.y + Math.sin(a) * r1); ctx.stroke(); }
    ctx.restore();
    if (Math.abs(sf.lens.y - 185) > 95 || Math.abs(sf.lens.x) > 200) label(T('沒有濾鏡：太亮了，什麼都看不清楚', 'No filter: far too bright to see anything'), 0, 190, { size: 13, color: '#a35a10', outline: 'rgba(255,250,230,.9)' });
    // 找東西的提示：一閃一閃的問號
    for (const [id, p] of [['granule', GRAN_HINT], ['spot', SPOT_AT], ['spicule', SPIC_HINT], ['prom', PROM_C]]) {
      const got = sf.got.includes(id);
      if (got) { label(`✓ ${L(FEAT[id].name)}`, p.x, p.y + (id === 'prom' ? -62 : id === 'spicule' ? -34 : 0), { size: 13, color: '#7a3000', outline: 'rgba(255,250,230,.9)' }); continue; }
      ctx.globalAlpha = 0.35 + 0.3 * Math.sin(time * 3 + p.x); ctx.strokeStyle = '#d98a3a'; ctx.lineWidth = px(2); ctx.setLineDash([px(4), px(4)]);
      ctx.beginPath(); ctx.arc(p.x, p.y, 20, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#d98a3a'; ctx.font = `800 ${px(16)}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', p.x, p.y + 1); ctx.globalAlpha = 1;
    }
    // 鏡頭裡面：加了濾鏡，細節都看得到
    const { x: lx, y: ly } = sf.lens;
    ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, LENS_R, 0, 7); ctx.clip();
    ctx.fillStyle = '#0a0508'; ctx.fillRect(lx - LENS_R, ly - LENS_R, LENS_R * 2, LENS_R * 2);
    drawSurface(lx, ly);
    ctx.restore();
    // 鏡筒、十字線、拍照進度
    ctx.strokeStyle = '#22262e'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(lx, ly, LENS_R + 4, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#6b7385'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(lx, ly, LENS_R + 9, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = px(1);
    ctx.beginPath(); ctx.moveTo(lx - 12, ly); ctx.lineTo(lx + 12, ly); ctx.moveTo(lx, ly - 12); ctx.lineTo(lx, ly + 12); ctx.stroke();
    if (sf.hold > 0) { ctx.strokeStyle = '#7dffb0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(lx, ly, LENS_R + 4, -Math.PI / 2, -Math.PI / 2 + (sf.hold / HOLD) * Math.PI * 2); ctx.stroke(); }
    label(T('🛡️ 太陽濾鏡', '🛡️ Solar filter'), lx, ly + LENS_R + 22, { size: 12.5, color: '#ffe9a8' });
    if (sf.over) label(sf.got.includes(sf.over) ? `✓ ${L(FEAT[sf.over].name)}` : T('📸 對準中…', '📸 Focusing…'), lx, ly - LENS_R - 20, { size: 14, color: sf.got.includes(sf.over) ? '#ffe9a8' : '#7dffb0' });
    if (!sf.moved) hand(lx + 70, ly + 40);
  }
  function snap(id) {
    if (!sf.got.includes(id)) sf.got.push(id);
    sf.last = id; sf.hold = 0;
    const isNew = !dex.includes(id); if (isNew) { dex.push(id); save('kidsci-sunmaze-dex', dex); }
    fresh = id;
    burst('highpass', 3000, 1200, 0.08, 0.2); ding();
    const p = id === 'flare' ? diskPos(M.SPOTS[0], sf.shown) : sf.lens;
    floatText(`📸 ${L(FEAT[id].name)}`, p.x, p.y - 60);
    renderPanel();
  }
  function stepScan(dt) {
    const l = sf.lens, k = 1 - Math.exp(-dt * (reduce ? 40 : 14));
    l.x += (sf.goal.x - l.x) * k; l.y += (sf.goal.y - l.y) * k;
    const over = overWhat(l.x, l.y);
    if (over !== sf.over) { sf.over = over; sf.hold = 0; }
    if (over && sf.moved && !sf.got.includes(over) && Math.hypot(sf.goal.x - l.x, sf.goal.y - l.y) < 12) { sf.hold += dt; if (sf.hold >= HOLD) snap(over); } else sf.hold = 0;
  }
  function lensTo(x, y) { sf.goal.x = clamp(x, -290, 290); sf.goal.y = clamp(y, -200, 215); sf.moved = true; }

  // 黑子日記：整個太陽
  const DISK_DOTS = Array.from({ length: 420 }, () => { const a = rnd(6.283), r = Math.sqrt(Math.random()) * (DISK.r - 4); return { x: Math.cos(a) * r, y: Math.sin(a) * r, r: rnd(1.5, 3.2), w: rnd(6.28) }; });
  function diskPos(s, day) { const p = M.diskXY(s.lat, M.spotLon(s, day)); return { x: p.x * DISK.r, y: p.y * DISK.r, z: p.z }; }
  function drawSpotOnDisk(s, day, big, alpha = 1) {
    const p = diskPos(s, day); if (p.z <= 0.02) return p;
    const sz = big ? 1.6 : 1.1;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#7f3412'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 15 * sz * p.z + 1, 11 * sz, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a0d05'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 7 * sz * p.z + 0.5, 5 * sz, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a200a'; ctx.beginPath(); ctx.ellipse(p.x + 18 * sz * p.z, p.y - 6, 4 * sz * p.z + 0.5, 3.5 * sz, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
    return p;
  }
  function drawDisk() {
    space('#160b10');
    glow(0, 0, DISK.r * 1.6, 'rgba(255,150,60,.5)', 'rgba(255,120,40,0)');
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, DISK.r); g.addColorStop(0, '#ffb347'); g.addColorStop(0.75, '#ff8f33'); g.addColorStop(1, '#d4561a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, DISK.r, 0, 7); ctx.fill();
    for (const d of DISK_DOTS) { ctx.fillStyle = `rgba(255,220,150,${0.18 + 0.14 * Math.sin(time * 0.9 + d.w)})`; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill(); }
    // 赤道和轉的方向
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = px(1.2); ctx.setLineDash([px(5), px(5)]); ctx.beginPath(); ctx.moveTo(-DISK.r, 0); ctx.lineTo(DISK.r, 0); ctx.stroke(); ctx.setLineDash([]);
    label(T('赤道', 'Equator'), DISK.r + 26, 0, { size: 12, color: 'rgba(255,255,255,.75)', weight: 600 });
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = px(2.5); ctx.beginPath(); ctx.ellipse(0, -DISK.r - 18, 70, 12, 0, Math.PI * 0.15, Math.PI * 0.85, true); ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.moveTo(60, -DISK.r - 26); ctx.lineTo(74, -DISK.r - 18); ctx.lineTo(58, -DISK.r - 12); ctx.fill();
    label(T('太陽轉的方向', 'Spin direction'), 0, -DISK.r - 40, { size: 12.5, color: '#ffe9a8' });
    const A = M.SPOTS[0], B = M.SPOTS[1];
    // 日記：赤道黑子每一天的位置
    if (sf.stage !== 'sneeze') {
      const start = diskPos(A, 0);
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = px(1.5); ctx.setLineDash([px(3), px(4)]); ctx.beginPath(); ctx.ellipse(start.x, start.y, 22, 18, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      label(T('第 0 天', 'Day 0'), start.x, start.y + 32, { size: 12, color: '#fff' });
      for (let d = 1; d <= Math.floor(sf.shown); d++) { const p = diskPos(A, d); if (p.z > 0.05) { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(p.x, p.y + 20, px(2.6), 0, 7); ctx.fill(); } }
    }
    const pa = drawSpotOnDisk(A, sf.shown, true), pb = drawSpotOnDisk(B, sf.shown, false);
    if (pa.z > 0.15 && sf.stage !== 'sneeze') label(T('赤道的黑子', 'Equator spot'), pa.x, pa.y - 24, { size: 12, color: '#fff3d6' });
    if (pb.z > 0.15 && sf.stage !== 'sneeze') label(T('南邊的黑子', 'Southern spot'), pb.x, pb.y + 24, { size: 12, color: '#fff3d6' });
    if (sf.stage === 'sneeze') drawFlare(pa);
    label(T(`第 ${Math.round(sf.shown)} 天`, `Day ${Math.round(sf.shown)}`), 0, DISK.r + 30, { size: 20, color: '#fff3d6' });
  }
  function drawFlare(p) {
    const t = sf.flareT % M.FLARE_PERIOD, on = M.flareOn(sf.flareT), pre = clamp((t - (M.FLARE_PERIOD - 1)) / 1, 0, 1);
    if (on) {
      const k = t / M.FLARE_ON, a = Math.sin(k * Math.PI);
      glow(p.x, p.y, 40 + 60 * a, `rgba(255,255,255,${0.95 * a + 0.05})`, 'rgba(255,240,200,0)');
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(time * 0.7); ctx.strokeStyle = `rgba(255,255,230,${a})`; ctx.lineWidth = px(3);
      for (let i = 0; i < 10; i++) { const ang = (i / 10) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(ang) * 16, Math.sin(ang) * 16); ctx.lineTo(Math.cos(ang) * (30 + 40 * a), Math.sin(ang) * (30 + 40 * a)); ctx.stroke(); }
      ctx.restore();
      label(T('閃！', 'Flash!'), p.x, p.y - 60, { size: 18, color: '#ffffff' });
    } else {
      // 快要閃的時候，磁力扭成一團的樣子
      ctx.strokeStyle = `rgba(255,120,150,${0.3 + 0.6 * pre})`; ctx.lineWidth = px(2.5);
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(p.x, p.y - 10, 18 + i * 6 + pre * 4, 10 + i * 5, Math.sin(time * 3 + i) * 0.5, Math.PI, 0); ctx.stroke(); }
    }
  }
  function addDay(n = 1) {
    if (sf.stage !== 'spin') return;
    ac(); sf.day = Math.min(M.P_EQ, sf.day + n); pop(500 + sf.day * 18, 0.08);
    if (sf.day >= M.HIDE_DAY && !sf.quiz) { sf.stage = 'quiz'; sf.quiz = { tries: [] }; }
    renderPanel();
  }
  function answer(v) {
    if (sf.stage !== 'quiz' || sf.quiz.ok) return;
    ac();
    if (v === M.QUIZ_ANSWER) { sf.quiz.ok = true; sf.stage = 'spin'; ding(); floatText(T('猜對了！', 'Right!'), 0, -60); }
    else { sf.quiz.tries.push(v); tone('square', 240, 140, 0.2, 0.1); if (!reduce) shake = 0.12; }
    renderPanel();
  }
  function startSneeze() { if (sf.stage !== 'spun') return; ac(); sf.stage = 'sneeze'; sf.flareT = 0; sf.note = ''; sf.wasOn = false; renderPanel(); }
  function trySnap() {
    if (sf.stage !== 'sneeze') return;
    ac();
    if (M.flareCatch(sf.flareT)) { snap('flare'); sf.stage = 'cme'; sf.cme = 0; boom(0.6); sf.note = ''; renderPanel(); }
    else { sf.note = 'early'; tone('sine', 300, 200, 0.18, 0.1); if (!reduce) shake = 0.1; renderTalk(); }
  }
  function stepSurf(dt) {
    if (sf.stage === 'scan') stepScan(dt);
    if (sf.stage === 'spin' || sf.stage === 'quiz' || sf.stage === 'spun') {
      sf.shown += (sf.day - sf.shown) * Math.min(1, dt * (reduce ? 30 : 4));
      if (Math.abs(sf.day - sf.shown) < 0.003) sf.shown = sf.day;
      if (sf.stage === 'spin' && sf.day >= M.P_EQ && sf.shown >= M.P_EQ - 0.05) { sf.stage = 'spun'; ding(); floatText(T('轉一圈了！', 'One full turn!'), 0, -80); renderPanel(); }
    }
    if (sf.stage === 'sneeze') {
      sf.flareT += dt; const on = M.flareOn(sf.flareT);
      if (on && !sf.wasOn) tone('sine', 900, 1500, 0.25, 0.06);
      if (!on && sf.wasOn) { sf.note = 'missed'; renderTalk(); }
      sf.wasOn = on;
    }
    if (sf.stage === 'cme') {
      sf.cme += dt / (reduce ? 1 : 5);
      if (sf.cme >= 1) { sf.cme = 1; sf.stage = 'done'; ding(); renderPanel(); }
    }
  }
  /** 噴嚏一路飛到地球，變成極光。 */
  function drawCme() {
    space('#0b0f24');
    const sxp = -235, er = 28, ex = 222, k = sf.cme;
    glow(sxp, 0, 210, 'rgba(255,170,70,.6)', 'rgba(255,120,40,0)');
    const g = ctx.createRadialGradient(sxp - 20, -20, 10, sxp, 0, 105); g.addColorStop(0, '#fff2c0'); g.addColorStop(0.7, '#ffa840'); g.addColorStop(1, '#ff7a2a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sxp, 0, 105, 0, 7); ctx.fill();
    label(T('太陽', 'Sun'), sxp, 128, { size: 14 });
    // 地球和看不見的磁力斗篷
    ctx.strokeStyle = 'rgba(140,200,255,.28)'; ctx.lineWidth = px(1.5);
    for (const s of [1.8, 2.6]) { ctx.beginPath(); ctx.ellipse(ex + 8, 0, er * s * 1.3, er * s, 0, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke(); }
    const eg = ctx.createRadialGradient(ex - 7, -7, 2, ex, 0, er); eg.addColorStop(0, '#9ad8ff'); eg.addColorStop(1, '#1f5fa8');
    ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, 0, er, 0, 7); ctx.fill();
    ctx.fillStyle = '#5fbf6a'; ctx.beginPath(); ctx.ellipse(ex - 5, -5, 8, 5, 0.5, 0, 7); ctx.fill();
    label(T('地球', 'Earth'), ex, er + 22, { size: 14 });
    // 噴出來的一大團
    const tr = clamp(k / 0.65, 0, 1), cx = mix(sxp + 100, ex - 30, ease(tr)), rad = mix(20, 70, tr);
    if (k < 0.75) {
      ctx.globalAlpha = 1 - clamp((k - 0.62) / 0.13, 0, 1);
      ctx.fillStyle = 'rgba(255,170,90,.18)'; ctx.strokeStyle = 'rgba(255,200,140,.85)'; ctx.lineWidth = px(3);
      ctx.beginPath(); ctx.arc(cx - rad * 0.6, 0, rad, -1.2, 1.2); ctx.fill(); ctx.stroke();
      for (let i = 0; i < 14; i++) { const a = -1.1 + (i / 13) * 2.2; ctx.fillStyle = 'rgba(255,230,190,.9)'; ctx.beginPath(); ctx.arc(cx - rad * 0.6 + Math.cos(a) * rad * rnd(0.85, 1), Math.sin(a) * rad * rnd(0.85, 1), px(2.2), 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      label(T('哈啾！', 'Achoo!'), mix(sxp + 120, cx, 0.4), -90, { size: 20, color: '#fff3d6' });
    }
    // 極光
    const au = clamp((k - 0.6) / 0.3, 0, 1);
    if (au > 0) {
      for (const pole of [-1, 1]) for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i === 2 ? `rgba(255,110,190,${0.55 * au})` : `rgba(110,255,160,${(0.85 - i * 0.25) * au})`; ctx.lineWidth = px(4 - i);
        ctx.beginPath(); ctx.ellipse(ex, pole * (er - 3), 13 + i * 3 + Math.sin(time * 3 + i) * 1.5, 4 + i * 1.5, 0, 0, 7); ctx.stroke();
      }
      glow(ex, -er, 26 * au, `rgba(110,255,160,${0.45 * au})`, 'rgba(110,255,160,0)'); glow(ex, er, 26 * au, `rgba(110,255,160,${0.45 * au})`, 'rgba(110,255,160,0)');
      label(T('極光！', 'Auroras!'), ex, -er - 34, { size: 16, color: '#b8ffd0' });
    }
  }

  // ---------- 版面 ----------
  function mazeTalk() {
    const s = mz.stage;
    if (s === 'done') return T(`在太陽裡擠了 <b>${yearsText(mz.years)}</b>，出來之後只花 <b>8 分 19 秒</b>就到地球！你今天曬到的陽光，好幾萬年前就從太陽中心出發了，那時候人類還沒發明文字呢。接下來，拿太陽望遠鏡看看<b>大廚的表面</b>吧。`, `It squeezed around inside the Sun for <b>${yearsText(mz.years)}</b>, then reached Earth in just <b>8 min 19 s</b>! The sunshine on you today set off from the Sun's centre tens of thousands of years ago, before people had even invented writing. Next, take a solar telescope to look at the <b>chef's surface</b>.`);
    if (s === 'fly') return T('衝出表面了！太空裡沒有東西擋路，光一秒跑 <b>30 萬公里</b>，大約 <b>8 分 20 秒</b>就到地球。', 'Through the surface! Nothing gets in the way in space, so light races <b>300,000 km every second</b> and reaches Earth in about <b>8 min 20 s</b>.');
    if (s === 'ride') return T('搭上<b>熱湯電梯</b>，一路翻到太陽表面！對流層是靠一團團熱氣體翻上翻下，把熱帶出去的。', 'You are on the <b>hot-soup lift</b>, rolling up to the surface! In the convection zone, heat is carried out by blobs of hot gas churning up and down.');
    if (s === 'conv') {
      if (mz.noteT > 0 && mz.note === 'cold') return T('這團是<b>比較冷的湯，正在往下沉</b>！等<b>黃色、往上冒</b>的那團再跳。', 'That blob is <b>cooler soup, sinking down</b>! Wait for a <b>yellow, rising</b> blob and jump then.');
      return T('擠出輻射層了！這裡是<b>對流層</b>，像一鍋滾燙的湯：<b>熱的冒上來、冷的沉下去</b>。等<b>黃色的熱湯</b>冒上來時，按「跳上去」！', 'You are out of the radiative zone! This is the <b>convection zone</b>, like a pot of boiling soup: <b>hot soup rises, cool soup sinks</b>. When a <b>yellow blob of hot soup</b> comes up, press "Jump on"!');
    }
    if (s === 'rad') {
      if (mz.noteT > 0 && mz.note === 'core') return T('<b>又掉回核心了！</b>在太陽裡，光真的會被撞來撞去、找不到路。別灰心，再跳！', '<b>Back in the core!</b> Inside the Sun, light really does get knocked about and lost. Don\'t give up, jump again!');
      if (mz.noteT > 0 && mz.note === 'back') return T('哎呀，<b>被撞回來了</b>！你選了方向，可是一撞到東西方向就全亂了。再跳一次！', 'Oops, <b>knocked backwards</b>! You chose a direction, but every hit sends it somewhere random. Jump again!');
      if (mz.noteT > 0 && mz.note === 'stuck') return T('撞來撞去，<b>還在原地附近</b>……可是時間已經過了好幾千年！', 'Bump, bump, bump, and <b>still about where it started</b>… but thousands of years have gone by!');
      if (mz.noteT > 0 && mz.note === 'fwd') return T('往外前進了一點！看計時器：<b>才走這麼一小段，就過了好幾千年</b>。', 'A little further out! Look at the clock: <b>such a short way, and thousands of years have passed</b>.');
      if (!mz.hops) return T('光子誕生了！它想出去，可是<b>輻射層</b>擠滿了東西。<b>點畫面</b>選一個方向跳（或按「往外跳」），看看會怎樣。', 'A photon is born! It wants to get out, but the <b>radiative zone</b> is packed with stuff. <b>Tap the picture</b> to choose a direction to jump (or press "Jump outwards") and see what happens.');
      return T(`每撞一下，遊戲裡就過了 <b>${fmt(M.YEARS_PER_HIT)} 年</b>。繼續跳，擠到虛線外面的<b>對流層</b>就出去了！`, `Every hit counts as <b>${fmt(M.YEARS_PER_HIT)} years</b> in the game. Keep jumping: squeeze past the dashed line into the <b>convection zone</b> and you are out!`);
    }
    if (mz.fuseT > 0) return T('砰！四個<b>氫</b>擠成一個<b>氦</b>，多出來的能量變成<b>光和熱</b>。這就是太陽發光的祕密。', 'Bang! Four <b>hydrogen</b> nuclei squeeze into one <b>helium</b>, and the leftover energy becomes <b>light and heat</b>. That is the secret of sunshine.');
    return T('好奇號隔著超級防護罩鑽進太陽的<b>核心</b>：這裡大約 <b>1500 萬度</b>，氫原子核擠來擠去。按「擠在一起」，讓氫<b>融合</b>成氦、放出光！', 'Curiosity dives behind its super shield into the Sun\'s <b>core</b>: about <b>15 million °C</b>, with hydrogen nuclei jostling everywhere. Press "Squeeze together" to <b>fuse</b> hydrogen into helium and make light!');
  }
  function surfTalk() {
    const s = sf.stage;
    if (s === 'done') return T('噴出來的粒子衝到地球，被磁力斗篷帶到南北極，點亮了<b>極光</b>！太陽的壞脾氣，地球也感覺得到。', 'The particles it sneezed out reach Earth, get steered to the poles by its magnetic shield and light up the <b>auroras</b>! When the Sun loses its temper, Earth feels it too.');
    if (s === 'cme') return T('<b>哈啾！</b>閃焰常常伴隨一個大噴嚏：一大團帶電的氣體被甩出太陽，一路飛向地球……', '<b>Achoo!</b> A flare often comes with a giant sneeze: a huge cloud of electrically charged gas is flung off the Sun and flies towards Earth…');
    if (s === 'sneeze') {
      if (sf.note === 'early') return T('<b>還沒亮！</b>等它「閃」一下再按。看到粉紅色的線扭得越來越緊，就快了！', '<b>Not lit yet!</b> Wait for the flash before you press. When the pink loops twist tighter, it is coming!');
      if (sf.note === 'missed') return T('<b>錯過了！</b>別擔心，扭成一團的磁力還會再閃，準備好！', '<b>Missed it!</b> Don\'t worry, the tangled magnetism will flash again. Get ready!');
      return T('糟糕，黑子附近的磁力扭成一團……太陽要<b>打噴嚏</b>了！等它<b>亮起來</b>的那一下，按「拍下來」！', 'Uh-oh, the magnetism near the sunspots is all tangled… the Sun is about to <b>sneeze</b>! The moment it <b>flashes</b>, press "Snap it"!');
    }
    if (s === 'spun') return T(`第 ${M.P_EQ} 天，赤道的黑子回到原來的地方了！太陽大約 <b>${M.P_EQ} 天轉一圈</b>。咦，南邊的黑子還沒回到原位——太陽不是硬梆梆的球，<b>赤道轉得比兩極快</b>。`, `Day ${M.P_EQ}, and the equator spot is back where it started! The Sun turns once in about <b>${M.P_EQ} days</b>. But the southern spot is not back yet: the Sun is not a solid ball, and <b>its equator turns faster than its poles</b>.`);
    if (s === 'quiz') {
      const tr = sf.quiz.tries, lastTry = tr[tr.length - 1];
      if (lastTry === 1) return T(`1 天太快了！看看日記：光是走到背面，就花了 ${sf.day} 天喔。再猜一次！`, `One day is far too fast! Look at the diary: just reaching the far side took ${sf.day} days. Guess again!`);
      if (lastTry === 365) return T('365 天是<b>地球繞太陽</b>一圈的時間。太陽自己轉快多了，再猜一次！', '365 days is how long <b>Earth takes to go round the Sun</b>. The Sun spins much faster than that. Guess again!');
      return T(`黑子轉到太陽<b>背面</b>，看不見了！走到這裡花了 ${sf.day} 天。猜猜看：太陽轉一整圈，大約要幾天？`, `The spot has turned to the <b>far side</b> and vanished! Getting there took ${sf.day} days. Guess: about how many days does the Sun take to turn all the way round?`);
    }
    if (s === 'spin') {
      if (sf.quiz?.ok) return T('猜對了！繼續一天一天看，黑子會不會從左邊轉回來？', 'Right! Keep going day by day. Will the spot come back round from the left?');
      if (sf.day === 0) return T('這是太陽的全身照（加了濾鏡）。記住<b>黑子</b>現在的位置，按「過一天」，看看它跑去哪裡。', 'This is the whole Sun (through a filter). Remember where the <b>sunspots</b> are now, then press "Next day" and see where they go.');
      return T('黑子每天往右邊走一點點。不是黑子自己在跑，是<b>太陽在轉</b>！', 'Each day the spots move a little to the right. They are not running away: <b>the Sun is turning</b>!');
    }
    if (sf.got.length >= 4) return T('四樣都拍到了！接下來寫<b>黑子日記</b>：每天看一次太陽，黑子會跑到哪裡？', 'All four snapped! Next, keep a <b>sunspot diary</b>: look at the Sun once a day. Where will the spots go?');
    if (sf.last) return L(FEAT[sf.last].say);
    return T('這是<b>裝了太陽濾鏡</b>的望遠鏡：濾掉刺眼的光，才看得到細節。用手指<b>拖著鏡頭</b>到處看，停在一樣東西上 1 秒就會拍下來。找出四樣東西！', 'This telescope has a <b>solar filter</b> that blocks the glare so you can see the details. <b>Drag the lens</b> around with your finger and hold it on something for 1 second to snap it. Find four things!');
  }
  const WARN = () => `<p class="warn">⚠️ ${T('真的太陽千萬<b>不能直接用眼睛、相機、望遠鏡或雙筒望遠鏡看</b>，一下子就會傷到眼睛！', 'Never look at the real Sun <b>with your eyes, a camera, a telescope or binoculars</b>. It can hurt your eyes in an instant!')}</p>`;
  const talkBox = (html) => `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${html}</p></div>`;
  function renderTalk() { const p = $('#talk'); if (p) p.innerHTML = tab === 'maze' ? mazeTalk() : surfTalk(); }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'maze') {
      const s = mz.stage, stageN = { fuse: 0, rad: 1, conv: 2, ride: 2, fly: 3, done: 4 }[s];
      panel.innerHTML = `
        ${talkBox(mazeTalk())}
        ${s === 'fuse' ? `${WARN()}<button class="cta" id="fuse" type="button" ${mz.fuseT ? 'disabled' : ''}>💥 ${T('把氫擠在一起', 'Squeeze the hydrogen together')}</button>` : ''}
        ${s === 'rad' ? `<button class="cta" id="jump" type="button">✨ ${T('往外跳', 'Jump outwards')}</button><p class="hint">${T('也可以點畫面，選一個方向跳；鍵盤用方向鍵。', 'Or tap the picture to choose a direction. On a keyboard use the arrow keys.')}</p>` : ''}
        ${s === 'conv' ? `<button class="cta" id="ride" type="button">🛗 ${T('跳上去！', 'Jump on!')}</button>` : ''}
        ${s === 'done' ? `<div class="result"><div class="head"><span class="big">🌏</span><h3>${T('陽光抵達地球！', 'Sunlight reaches Earth!')}${mz.fresh ? `<span class="new">${T('新紀錄！', 'New record!')}</span>` : ''}<small>${T(`跳了 ${mz.hops} 次、撞了 ${mz.hits} 次`, `${mz.hops} jumps, ${mz.hits} hits`)}</small></h3></div>
            <div class="compare"><p><span>🌀 ${T('在太陽裡擠出來', 'Squeezing out of the Sun')}</span><b>${yearsText(mz.years)}</b></p><p><span>🚀 ${T('從太陽飛到地球', 'Flying from the Sun to Earth')}</span><b>${clockText(M.LIGHT_TO_EARTH_S)}</b></p></div>
            <p class="real">💡 ${T(`如果沒有東西擋路，光從太陽中心直直跑到表面，只要 ${M.STRAIGHT_S.toFixed(1)} 秒！是一路被撞來撞去，才拖了這麼久。`, `With nothing in the way, light would dash from the Sun's centre to its surface in just ${M.STRAIGHT_S.toFixed(1)} seconds! All the bumping is what makes it take so long.`)}</p></div>
          <button class="cta next" id="next" type="button">${T('下一步：看看宇宙大廚的表面 →', "Next: look at the cosmic chef's surface →")}</button><button class="ghost" id="again" type="button">⟲ ${T('再帶一顆光子', 'Guide another photon')}</button>` : ''}
        <div class="meters">
          <div class="meter"><span>⏳ ${T('在太陽裡過了', 'Time inside the Sun')}</span><b id="m-years">${yearsText(mz.shown)}</b></div>
          <div class="meter"><span>💥 ${T('撞了幾次', 'Hits')}</span><b id="m-hits">${mz.hits}</b></div>
          <div class="meter wide"><span>📍 ${T('光子在', 'Photon is in the')}</span><b id="m-where"></b><span class="bar"><i id="m-bar"></i></span></div>
        </div>
        <ul class="missions" aria-label="${T('陽光的旅程', "Sunlight's journey")}">
          <li class="${stageN > 0 || mz.fuseT > FUSE_DUR ? 'done' : ''}">${T('讓氫融合，生出一顆光子', 'Fuse hydrogen to make a photon')}</li>
          <li class="${stageN > 1 ? 'done' : ''}">${T('擠出彈來彈去的輻射層', 'Squeeze out of the bouncing radiative zone')}</li>
          <li class="${stageN > 2 ? 'done' : ''}">${T('搭熱湯電梯到表面', 'Ride the hot-soup lift to the surface')}</li>
          <li class="${stageN > 3 ? 'done' : ''}">${T('8 分 20 秒飛到地球', 'Fly to Earth in 8 min 20 s')}</li>
        </ul>
        <p class="dex-hint">🏆 ${T('最快紀錄', 'Fastest so far')}：${best === null ? T('還沒有', 'none yet') : yearsText(best)}${T('（每一次的路都不一樣）', ' (every trip is different)')}</p>`;
      $('#fuse')?.addEventListener('click', fuse);
      $('#jump')?.addEventListener('click', hopOut);
      $('#ride')?.addEventListener('click', jump);
      $('#next')?.addEventListener('click', () => setTab('surf'));
      $('#again')?.addEventListener('click', resetMaze);
      mazeKey = ''; updateMaze(true);
    } else {
      const s = sf.stage, scanDone = sf.got.length >= 4, rot = ['spun', 'sneeze', 'cme', 'done'].includes(s), sneezed = ['cme', 'done'].includes(s);
      panel.innerHTML = `
        ${talkBox(surfTalk())}
        ${s === 'scan' ? `${WARN()}${scanDone ? `<button class="cta next" id="to-spin" type="button">📅 ${T('下一步：寫黑子日記 →', 'Next: keep a sunspot diary →')}</button>` : `<div class="pad" role="group" aria-label="${T('移動鏡頭', 'Move the lens')}">${[['←', -1, 0, T('左', 'Left')], ['↑', 0, -1, T('上', 'Up')], ['↓', 0, 1, T('下', 'Down')], ['→', 1, 0, T('右', 'Right')]].map(([a, dx, dy, n]) => `<button type="button" class="ghost" data-dx="${dx}" data-dy="${dy}" aria-label="${n}">${a}</button>`).join('')}</div>`}` : ''}
        ${s === 'spin' ? `<div class="pair"><button class="cta" id="day1" type="button">☀️ ${T('過一天', 'Next day')}</button><button class="ghost big" id="day5" type="button">⏩ ${T('過 5 天', '5 days')}</button></div>` : ''}
        ${s === 'quiz' ? `<div class="quiz" role="group" aria-label="${T('太陽轉一圈要幾天？', 'How many days for one turn?')}">${M.QUIZ.map((v) => `<button type="button" class="ghost${sf.quiz.tries.includes(v) ? ' wrong' : ''}" id="q-${v}" data-q="${v}" ${sf.quiz.tries.includes(v) ? 'disabled' : ''}>${T(`${v} 天`, `${v} day${v > 1 ? 's' : ''}`)}</button>`).join('')}</div>` : ''}
        ${s === 'spun' ? `<button class="cta alert" id="to-sneeze" type="button">🤧 ${T('咦？太陽好像要打噴嚏……', 'Hmm? The Sun is about to sneeze…')}</button>` : ''}
        ${s === 'sneeze' ? `<button class="cta" id="snap" type="button">📸 ${T('拍下來！', 'Snap it!')}</button>` : ''}
        ${s === 'done' ? `<div class="result"><div class="head"><span class="big">🌌</span><h3>${T('太陽的噴嚏變成了極光', "The Sun's sneeze became auroras")}<small>${T('閃焰＋一大團帶電的氣體', 'A flare plus a huge cloud of charged gas')}</small></h3></div>
            <p class="real">🧲 ${T('地球有一件看不見的磁力斗篷，把大部分帶電粒子擋在外面，只讓一些從南北極溜進來，撞到空氣發光。', 'Earth has an invisible magnetic shield that keeps most of the charged particles out and lets a few slip in near the poles, where they hit the air and make it glow.')}</p>
            <p class="more">${T('想親手保護地球？', 'Want to protect Earth yourself?')} <a href="../magshield/">${T('去玩「地球的隱形斗篷」', "Play Earth's invisible shield")}</a></p></div>
          <button class="ghost" id="surf-again" type="button">⟲ ${T('再看一次太陽表面', 'Look at the surface again')}</button>` : ''}
        <ul class="missions" aria-label="${T('三個任務', 'Three missions')}">
          <li class="${scanDone ? 'done' : ''}">${T(`用望遠鏡拍下四樣東西（${Math.min(4, sf.got.filter((k) => k !== 'flare').length)}/4）`, `Snap four things with the telescope (${Math.min(4, sf.got.filter((k) => k !== 'flare').length)}/4)`)}</li>
          <li class="${rot ? 'done' : ''}">${T('看黑子跟著太陽轉一圈', 'Watch the sunspots go all the way round')}</li>
          <li class="${sneezed ? 'done' : ''}">${T('拍下太陽的噴嚏', "Snap the Sun's sneeze")}</li>
        </ul>
        <div class="dex"><h3>${T('太陽圖鑑', 'Sun field guide')}<span>${dex.length} / ${M.FEATURES.length}</span></h3>
          <div class="row">${M.FEATURES.map((id) => `<button type="button" data-feat="${id}" class="${dex.includes(id) ? 'got' : 'locked'}${fresh === id ? ' fresh' : ''}" ${dex.includes(id) ? '' : 'disabled'} aria-label="${dex.includes(id) ? L(FEAT[id].name) : T('還沒拍到', 'Not found yet')}">${FEAT_SVG[id]}<span>${dex.includes(id) ? L(FEAT[id].name) : '？'}</span><small>${dex.includes(id) ? L(FEAT[id].nick) : ''}</small></button>`).join('')}</div>
          <p class="dex-hint" id="dex-hint">${T('拍到的東西會留在圖鑑裡，點一下可以再看說明。', 'Everything you snap stays in the guide. Tap one to read about it again.')}</p></div>`;
      panel.querySelectorAll('[data-dx]').forEach((b) => { b.onclick = () => { ac(); lensTo(sf.goal.x + 40 * b.dataset.dx, sf.goal.y + 40 * b.dataset.dy); }; });
      panel.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => answer(+b.dataset.q); });
      panel.querySelectorAll('[data-feat]').forEach((b) => { b.onclick = () => { $('#dex-hint').innerHTML = `${FEAT_SVG[b.dataset.feat].replace('<svg', '<svg class="mini"')} ${L(FEAT[b.dataset.feat].say)}`; }; });
      $('#to-spin')?.addEventListener('click', () => { ac(); sf.stage = 'spin'; sf.day = 0; sf.shown = 0; sf.quiz = null; pop(600, 0.1); renderPanel(); });
      $('#day1')?.addEventListener('click', () => addDay(1));
      $('#day5')?.addEventListener('click', () => addDay(5));
      $('#to-sneeze')?.addEventListener('click', startSneeze);
      $('#snap')?.addEventListener('click', trySnap);
      $('#surf-again')?.addEventListener('click', resetSurf);
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    canvas?.setAttribute('aria-label', sceneText());
    if (canvas) canvas.style.touchAction = tab === 'surf' && sf.stage === 'scan' ? 'none' : 'manipulation';
    const n = $('#note'); if (n) n.textContent = noteText();
  }
  function resetSurf() { Object.assign(sf, { stage: 'scan', over: null, hold: 0, got: [], last: null, day: 0, shown: 0, quiz: null, flareT: 0, wasOn: false, note: '', cme: 0 }); fresh = null; renderPanel(); }
  function sceneText() {
    if (tab === 'maze') {
      if (mz.stage === 'fly' || mz.stage === 'done') return T('光子離開太陽，往右邊的地球飛去，計時器數到 8 分 19 秒。', 'The photon leaves the Sun and flies right towards Earth while the clock counts to 8 min 19 s.');
      return T(`太陽的剖面：中間是核心，外面是擠滿小東西的輻射層，再外面是像滾湯一樣翻滾的對流層。光子現在在${placeName()}。`, `A cut-away Sun: the core in the middle, the crowded radiative zone around it and the churning convection zone outside. The photon is in the ${placeName()}.`);
    }
    if (sf.stage === 'scan') return T('從很近的地方看太陽表面：沒有濾鏡的地方一片刺眼，鏡頭裡看得到米粒組織、黑子、邊緣的針狀體和日珥。', 'A close-up of the Sun: without a filter it is all glare, but inside the lens you can see granules, a sunspot, spicules on the edge and a prominence.');
    if (sf.stage === 'cme' || sf.stage === 'done') return T('太陽噴出一大團帶電的氣體，飛到地球，在南北極變成極光。', 'The Sun throws out a huge cloud of charged gas that flies to Earth and becomes auroras at the poles.');
    return T(`整個太陽，上面有兩群黑子；現在是第 ${sf.day} 天。`, `The whole Sun with two groups of sunspots; it is day ${sf.day}.`);
  }
  const noteText = () => T('示意圖，沒有照真實比例', 'Illustration, not to scale');
  function placeName() { const l = M.layerAt(M.radius(mz.x, mz.y)); return mz.stage === 'fuse' ? T('核心', 'core') : l === 'core' ? T('核心', 'core') : l === 'rad' ? T('輻射層', 'radiative zone') : T('對流層', 'convection zone'); }
  let mazeKey = '';
  function updateMaze(force) {
    if (tab !== 'maze' || !$('#m-years')) return;
    const r = M.radius(mz.x, mz.y), prog = mz.stage === 'fuse' ? 0 : mz.stage === 'rad' ? clamp(r / M.RAD_R, 0, 1) * 0.7 : mz.stage === 'conv' ? 0.72 : mz.stage === 'ride' ? mix(0.72, 1, mz.ride) : 1;
    const where = mz.stage === 'fly' || mz.stage === 'done' ? T('太空', 'space') : placeName();
    const key = `${Math.round(mz.shown / 1000)}|${mz.hits}|${where}|${Math.round(prog * 50)}|${mz.note}|${mz.noteT > 0}|${lang}`;
    if (key === mazeKey && !force) return; mazeKey = key;
    $('#m-years').textContent = yearsText(Math.round(mz.shown / 1000) * 1000);
    $('#m-hits').textContent = String(mz.hits);
    $('#m-where').textContent = where;
    $('#m-bar').style.width = `${prog * 100}%`;
    const t = mazeTalk(); if ($('#talk').innerHTML !== t) $('#talk').innerHTML = t;
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); $('#float').replaceChildren();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(), X = (e.clientX - r.left - cam.ox) / cam.s, Y = (e.clientY - r.top - cam.oy) / cam.s; return [cam.cos * X + cam.sin * Y, -cam.sin * X + cam.cos * Y]; };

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
          <p class="eyebrow">🚀 ${T(C.podcast.ep, 'Curiosity · Solar System 3')} · ${T('宇宙大廚的火熱廚房', "The cosmic chef's fiery kitchen")}</p>
          <h1>${T('陽光擠出<em>十萬年</em>迷宮', 'Sunlight\'s <em>100,000-year</em> maze')}</h1>
          <p class="sub">${T('太陽中心做出來的光，要在太陽裡擠好幾萬年，出來之後只要 8 分鐘就到地球。', "Light made in the Sun's centre squeezes around inside for tens of thousands of years, then reaches Earth in just 8 minutes.")}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="maze" aria-selected="${tab === 'maze'}"><span class="n">1</span><span class="t">🌀 ${T('陽光擠出迷宮', "Sunlight's maze")}<small>${T('帶一顆光子從核心闖出去', 'Guide a photon out from the core')}</small></span></button>
          <button type="button" role="tab" data-tab="surf" aria-selected="${tab === 'surf'}"><span class="n">2</span><span class="t">🔭 ${T('宇宙大廚的表面', "The chef's surface")}<small>${T('米粒粥、雀斑和頭髮', 'Porridge, freckles and hair')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('太陽', 'The Sun')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note" id="note"></p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('太陽的三個祕密', 'Three secrets of the Sun')}</h2>
          <div class="steps">
            <article><div class="ico">⭐</div><h3>${T('太陽是一顆普通的星星', 'The Sun is an ordinary star')}</h3><p>${T('晚上看到的星星，很多都是像太陽一樣的大火球，只是離我們太遠了。太陽也一樣靠核心把氫融合成氦來發光，它只是剛好離地球最近的那一顆。', 'Many of the stars you see at night are giant balls of fire like the Sun, only much farther away. The Sun shines the same way, by fusing hydrogen into helium in its core. It just happens to be the star closest to Earth.')}</p></article>
            <article><div class="ico">🌀</div><h3>${T('陽光擠了十萬年才出來', 'Sunlight took 100,000 years to get out')}</h3><p>${T('光在太陽裡一直撞到東西、被彈來彈去，要好幾萬年（常說大約 10 萬年）才擠到表面；一出來，只要 8 分 20 秒左右就到地球。', 'Inside the Sun, light keeps hitting things and bouncing around, so it takes tens of thousands of years (often said to be about 100,000) to reach the surface. Once out, it reaches Earth in about 8 minutes 20 seconds.')}</p></article>
            <article><div class="ico">🔥</div><h3>${T('黑子其實很熱', 'Sunspots are really hot')}</h3><p>${T('黑子大約 4000 度，比烤箱熱多了！它只是比旁邊 5500 度的表面冷一點，被比下去才看起來黑黑的。', 'A sunspot is about 4,000 °C, far hotter than any oven! It is just a bit cooler than the 5,500 °C surface around it, so it looks dark by comparison.')}</p></article>
          </div>
          <p class="safety">⚠️ ${T('<b>千萬不要直接看太陽！</b>不管用眼睛、太陽眼鏡、相機、望遠鏡還是雙筒望遠鏡都不行，一下子就會傷到眼睛。科學家看太陽，用的是專門的太陽濾鏡和儀器；想看日食，一定要有大人陪、戴合格的日食眼鏡。', '<b>Never look straight at the Sun!</b> Not with your eyes, sunglasses, a camera, a telescope or binoculars: it can hurt your eyes in an instant. Scientists use special solar filters and instruments. To watch an eclipse, always have a grown-up with you and wear proper eclipse glasses.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${T(C.podcast.ep, 'Curiosity · Solar System 3')}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽：好奇號・宇宙大冒險》：小可和小博搭著好奇號直擊太陽，鑽進超級大烤箱、看陽光擠出迷宮，還追著太陽的噴嚏回到地球看極光。', 'This experiment game goes with an episode of Science Good Listen: Curiosity\'s Space Adventures. Ko and Bo fly Curiosity right up to the Sun, dive into its giant oven, watch sunlight squeeze out of a maze and chase the Sun\'s sneeze back to Earth to see the auroras.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的行星島聽故事', 'Listen on Planet Island')}</a></div></div>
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
    let drag = false;
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e);
      if (tab === 'maze') {
        if (mz.stage === 'fuse') fuse();
        else if (mz.stage === 'rad') { const a = Math.atan2(y - mz.y, x - mz.x); doHop(Math.hypot(x - mz.x, y - mz.y) < 4 ? M.outward(mz.x, mz.y) : a); }
        else if (mz.stage === 'conv') jump();
        return;
      }
      if (sf.stage === 'scan') { ac(); drag = true; lensTo(x, y); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      else if (sf.stage === 'sneeze') trySnap();
      else if (sf.stage === 'spin') addDay(1);
    };
    canvas.onpointermove = (e) => { if (tab !== 'surf' || sf.stage !== 'scan') return; if (!drag && e.pointerType !== 'mouse') return; const [x, y] = toWorld(e); lensTo(x, y); };
    canvas.onpointerup = canvas.onpointercancel = () => { drag = false; };
    canvas.onkeydown = (e) => {
      const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], act = e.key === ' ' || e.key === 'Enter';
      if (!dir && !act) return; e.preventDefault();
      if (tab === 'maze') {
        if (mz.stage === 'fuse' && act) fuse();
        else if (mz.stage === 'rad') doHop(dir ? Math.atan2(dir[1], dir[0]) : M.outward(mz.x, mz.y));
        else if (mz.stage === 'conv' && act) jump();
      } else if (sf.stage === 'scan' && dir) lensTo(sf.goal.x + dir[0] * 16, sf.goal.y + dir[1] * 16);
      else if (sf.stage === 'sneeze' && act) trySnap();
      else if (sf.stage === 'spin' && (act || e.key === 'ArrowRight')) addDay(1);
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = { rot: 0, ...viewTarget() }, k = reduce ? 1 : 1 - Math.exp(-dt * 5);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      view.rot += Math.atan2(Math.sin(target.rot - view.rot), Math.cos(target.rot - view.rot)) * k;
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'maze') { stepMaze(dt); drawMaze(dt); }
      else { stepSurf(dt); if (sf.stage === 'scan') drawScan(); else if (sf.stage === 'cme' || sf.stage === 'done') drawCme(); else drawDisk(); }
      screen();
    }
  }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__sunmaze = { mz, sf, M, fuse, doHop, hopOut, jump, resetMaze, setTab, lensTo, addDay, answer, startSneeze, trySnap, resetSurf, overWhat, SPOT_AT, PROM_C, SPIC_HINT, GRAN_HINT, diskPos, get best() { return best; }, get dex() { return dex; }, get cam() { return cam; } };
})();
