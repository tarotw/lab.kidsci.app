'use strict';
// 遙控毅力號——排好指令、等訊號飛到火星（遙控毅力號），再到火星上大喊、看夕陽（在火星上喊喊看）。規則和數字來自 marsrover-model.js。
(() => {
  const C = window.CONFIG, M = window.MarsroverModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'drive';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- 文字 ----------
  const LEVEL_TXT = [
    { name: ['很近', 'Close'], when: ['火星離地球最近的時候', 'Mars at its closest to Earth'] },
    { name: ['中間', 'Middle'], when: ['火星跑到太陽旁邊', 'Mars off to the side of the Sun'] },
    { name: ['最遠', 'Farthest'], when: ['火星跑到太陽的另一邊', 'Mars on the far side of the Sun'] },
  ];
  const TARGET = {
    layers: {
      name: ['一層一層的石頭', 'Layered rock'],
      fact: ['這塊石頭一層一層的，是很久很久以前水底的泥沙慢慢堆起來的。毅力號降落的傑澤羅隕石坑，以前是一座湖！', 'This rock is layered because mud and sand settled under water long, long ago. Jezero Crater, where Perseverance landed, was once a lake!'],
    },
    pebbles: {
      name: ['圓滾滾的石頭', 'Rounded pebbles'],
      fact: ['石頭要被水推著滾來滾去，角角才會磨圓。火星上以前有河流流進這座湖！', 'Stones only get rounded when water rolls them along. Long ago, rivers flowed into this lake on Mars!'],
    },
    leopard: {
      name: ['豹紋石頭', 'Leopard-spot rock'],
      fact: ['這是真的石頭「夏瓦瀑布」！2024 年 7 月，毅力號在一條古老河谷的旁邊找到它。上面有一圈一圈像豹紋的小斑點，毅力號還鑽了一管樣本收起來。', 'This is a real rock called Cheyava Falls! In July 2024 Perseverance found it beside an ancient river valley. It is covered in little ringed spots like a leopard, and the rover drilled out a core sample to keep.'],
    },
  };
  const HEADLINES = [
    { id: 'life', ok: false, text: ['火星上有外星生物！', 'Aliens found on Mars!'], why: ['<b>退件！</b>還不能這樣說。斑點可能是很久以前的小小微生物留下的，可是沒有生命的化學反應，也可能做出類似的斑點。', '<b>Rejected!</b> We can’t say that yet. Tiny microbes long ago might have made the spots, but chemistry without any life might make similar ones too.'] },
    { id: 'leopard', ok: false, text: ['火星石頭上有豹紋，所以火星有豹！', 'Leopard spots on a Mars rock, so Mars has leopards!'], why: ['<b>退件！</b>哈哈，那只是石頭上長得像豹紋的小斑點，跟豹一點關係也沒有。', '<b>Rejected!</b> Ha ha, they are just little spots on a rock that look like a leopard’s. No leopards at all.'] },
    { id: 'maybe', ok: true, text: ['毅力號找到豹紋石頭：可能是古代生命留下的線索', 'Perseverance finds a leopard-spot rock: a possible clue to ancient life'], why: ['<b>通過！</b>「可能是」是最誠實的說法。科學家說這是「可能的生命跡象」，要把樣本帶回地球、用更厲害的儀器檢查，才能確定。', '<b>Approved!</b> “Possible” is the honest word. Scientists call it a “potential biosignature”: the sample must come back to Earth and be checked with better instruments before anyone can be sure.'] },
  ];
  const SOUND_TXT = {
    voice: { ico: '📣', name: ['大喊', 'Shout'], say: ['小博是臭雞蛋——！', 'Xiao Bo is a stinky egg!'] },
    whistle: { ico: '🎺', name: ['吹哨子', 'Whistle'], say: ['嗶——！', 'Wheeeee!'], tag: ['高音', 'high'] },
    drum: { ico: '🥁', name: ['打大鼓', 'Drum'], say: ['咚！咚！', 'Boom! Boom!'], tag: ['低音', 'low'] },
  };
  const SOUND_MISSIONS = [
    ['earthFar', ['地球：30 公尺外也聽得到', 'Earth: heard from 30 m away']],
    ['marsSilent', ['火星：喊了，小博卻沒聽到', 'Mars: you called but Bo heard nothing']],
    ['marsNear', ['火星：走近才聽到，聲音又小又悶', 'Mars: heard up close, quiet and muffled']],
    ['marsDrum', ['火星：大鼓傳得比哨子遠', 'Mars: the drum carries farther than the whistle']],
    ['earthSunset', ['地球的夕陽：紅橙色', "Earth's sunset: orange and red"]],
    ['marsSunset', ['火星的夕陽：藍色！', "Mars's sunset: blue!"]],
  ];

  // ---------- 狀態 ----------
  let best = load('kidsci-marsrover-stars', [0, 0, 0]);
  if (!Array.isArray(best) || best.length !== 3) best = [0, 0, 0];
  best = best.map((n) => (Number.isInteger(n) ? clamp(n, 0, 3) : 0));
  let headlineDone = load('kidsci-marsrover-headline', false) === true;
  let soundDone = load('kidsci-marsrover-sound', []).filter((k) => SOUND_MISSIONS.some((m) => m[0] === k));
  const drv = { lv: 0, pos: null, shown: null, prog: [], sent: [], phase: 'plan', t: 0, sends: 0, waited: 0, result: null, step: 0, from: null, trail: [], note: 'intro', hl: null, photo: 0, speed: 1, everSent: false, fx: 0, fresh: false };
  const snd = { planet: 'earth', d: 40, alt: 0.85, wave: null, reply: null, note: 'start', fresh: null, drag: null };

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
  const VIEW = { drive: { x0: -8, x1: 608, y0: -6, y1: 540 }, sound: { x0: -300, x1: 300, y0: -262, y1: 262 } };
  const view = { ...VIEW.drive };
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
  function world() { const j = shake > 0 ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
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
  /** 對話泡泡（畫面座標，不會跑出畫布） */
  function bubble(text, x, y, { bg = '#fffdf6', ink = '#1d2433', size = 14, alpha = 1 } = {}) {
    screen();
    ctx.globalAlpha = alpha;
    ctx.font = `800 ${size}px ${FONT}`;
    const w = ctx.measureText(text).width + 22, h = size + 16, ax = sx(x), ay = sy(y);
    const px = clamp(ax - w / 2, 6, Math.max(6, cw - w - 6)), py = ay - h - 10;
    ctx.fillStyle = bg; ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(px, py, w, h, 12); ctx.fill(); ctx.stroke();
    const tx = clamp(ax, px + 14, px + w - 14);
    ctx.beginPath(); ctx.moveTo(tx - 7, py + h - 1); ctx.lineTo(tx, py + h + 9); ctx.lineTo(tx + 7, py + h - 1); ctx.fill();
    ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, px + w / 2, py + h / 2 + 1);
    ctx.globalAlpha = 1;
    world();
  }

  // ---------- 遙控毅力號：地圖 ----------
  const CELL = 60, MAP_Y = 112, MAP_H = M.ROWS * CELL;
  const cx = (x) => 30 + x * CELL, cy = (y) => MAP_Y + 30 + y * CELL;
  let tex = null;
  function buildTexture() {
    const r = rng(7 + drv.lv * 31), l = M.level(drv.lv);
    const free = (x, y) => { const gx = Math.floor(x / CELL), gy = Math.floor((y - MAP_Y) / CELL); return M.cell(l, gx, gy) === '.'; };
    const specks = Array.from({ length: 360 }, () => ({ x: r() * 600, y: MAP_Y + r() * MAP_H, s: 0.6 + r() * 2.2, c: r() }));
    const pebbles = Array.from({ length: 60 }, () => ({ x: r() * 600, y: MAP_Y + r() * MAP_H, s: 1.6 + r() * 3.4, a: r() * 3 })).filter((p) => free(p.x, p.y));
    const rocks = [], craters = [], seen = new Set();
    for (let y = 0; y < M.ROWS; y++) for (let x = 0; x < M.COLS; x++) {
      const c = l.map[y][x];
      if (c === 'R') { const n = 9, base = 20 + r() * 4; rocks.push({ x, y, pts: Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + r() * 0.3, rr = base * (0.82 + r() * 0.3); return [Math.cos(a) * rr, Math.sin(a) * rr * 0.86]; }) }); }
      if (c === 'C' && !seen.has(`${x},${y}`)) {
        const stack = [[x, y]], g = { x0: x, y0: y, x1: x, y1: y };
        while (stack.length) { const [a, b] = stack.pop(); const k = `${a},${b}`; if (seen.has(k) || M.cell(l, a, b) !== 'C') continue; seen.add(k); g.x0 = Math.min(g.x0, a); g.x1 = Math.max(g.x1, a); g.y0 = Math.min(g.y0, b); g.y1 = Math.max(g.y1, b); stack.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); }
        craters.push(g);
      }
    }
    const stars = Array.from({ length: 46 }, () => ({ x: r() * 600, y: r() * 100, s: r(), p: r() * 6 }));
    tex = { specks, pebbles, rocks, craters, stars };
  }
  const orbit = (rx, ry, a) => ({ x: 300 + rx * Math.cos(a), y: 50 - ry * Math.sin(a) });
  function drawStrip() {
    const l = M.level(drv.lv), oneWay = l.delay * M.SEC_PER_MIN;
    ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, 600, 100, 14); ctx.clip();
    const g = ctx.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, '#050a1c'); g.addColorStop(1, '#101c3c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 600, 100);
    for (const s of tex.stars) { ctx.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(time * 0.8 + s.p)); ctx.fillStyle = '#fff'; ctx.fillRect(s.x, s.y, 1.2 + s.s, 1.2 + s.s); }
    ctx.globalAlpha = 1;
    ctx.setLineDash([3, 5]); ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1;
    for (const [rx, ry] of [[105, 30], [175, 44]]) { ctx.beginPath(); ctx.ellipse(300, 50, rx, ry, 0, 0, 7); ctx.stroke(); }
    ctx.setLineDash([]);
    const sun = ctx.createRadialGradient(300, 50, 2, 300, 50, 34); sun.addColorStop(0, 'rgba(255,230,140,.9)'); sun.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(300, 50, 34, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd45a'; ctx.beginPath(); ctx.arc(300, 50, 11, 0, 7); ctx.fill();
    const E = orbit(105, 30, 0), Mp = orbit(175, 44, l.marsAngle);
    ctx.strokeStyle = 'rgba(127,214,224,.35)'; ctx.setLineDash([2, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(E.x, E.y); ctx.lineTo(Mp.x, Mp.y); ctx.stroke(); ctx.setLineDash([]);
    // 地球和火星
    ctx.fillStyle = '#3c8ee6'; ctx.beginPath(); ctx.arc(E.x, E.y, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#58c46c'; ctx.beginPath(); ctx.ellipse(E.x - 2, E.y - 2, 4, 3, 0.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(E.x + 4, E.y + 3, 2.5, 2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#d0603a'; ctx.beginPath(); ctx.arc(Mp.x, Mp.y, 7.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#a8432a'; ctx.beginPath(); ctx.arc(Mp.x + 2, Mp.y + 1, 2.4, 0, 7); ctx.fill();
    if (drv.phase === 'drive') { const k = (time * 1.6) % 1; ctx.strokeStyle = `rgba(255,220,150,${1 - k})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(Mp.x, Mp.y, 9 + k * 16, 0, 7); ctx.stroke(); }
    // 訊號
    const sig = (from, to, f, col) => {
      const x = mix(from.x, to.x, f), y = mix(from.y, to.y, f);
      for (let i = 1; i <= 6; i++) { const ff = Math.max(0, f - i * 0.025); ctx.fillStyle = col.replace('A', String(0.5 - i * 0.07)); ctx.beginPath(); ctx.arc(mix(from.x, to.x, ff), mix(from.y, to.y, ff), 4 - i * 0.4, 0, 7); ctx.fill(); }
      const gl = ctx.createRadialGradient(x, y, 1, x, y, 14); gl.addColorStop(0, col.replace('A', '1')); gl.addColorStop(1, col.replace('A', '0'));
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fill();
    };
    if (drv.phase === 'up') sig(E, Mp, clamp(drv.t / oneWay, 0, 1), 'rgba(127,236,245,A)');
    if (drv.phase === 'down') sig(Mp, E, clamp(drv.t / oneWay, 0, 1), 'rgba(255,214,110,A)');
    ctx.restore();
    label(T('地球', 'Earth'), E.x, E.y + 19, { size: 11.5, color: '#bfe3ff' });
    label(T('火星', 'Mars'), Mp.x, Mp.y + 18, { size: 11.5, color: '#ffc3a8' });
    label(T('太陽', 'Sun'), 300 + 16, 50 - 14, { size: 10.5, color: '#ffe7a0', align: 'left' });
    const left = Math.max(0, Math.ceil(l.delay - drv.t / M.SEC_PER_MIN));
    const status = drv.phase === 'up' ? T(`📡 指令飛往火星：還要 ${left} 分鐘`, `📡 Commands flying to Mars: ${left} min to go`)
      : drv.phase === 'drive' ? T('🤖 毅力號正在火星上開車……', '🤖 Perseverance is driving on Mars…')
        : drv.phase === 'down' ? T(`📷 照片飛回地球：還要 ${left} 分鐘`, `📷 Pictures flying back to Earth: ${left} min to go`)
          : T(`📡 訊號單程 ${l.delay} 分鐘`, `📡 Signal takes ${l.delay} min one way`);
    label(status, 12, 88, { size: 13, align: 'left', color: drv.phase === 'down' ? '#ffe3a0' : '#c8f6fa' });
  }

  function drawRock(r) {
    ctx.save(); ctx.translate(cx(r.x), cy(r.y));
    ctx.fillStyle = 'rgba(70,25,12,.35)'; ctx.beginPath(); ctx.ellipse(5, 9, 25, 15, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#6b4536'; ctx.beginPath(); r.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#93644f'; ctx.beginPath(); r.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * 0.7 - 4, y * 0.7 - 5) : ctx.moveTo(x * 0.7 - 4, y * 0.7 - 5))); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,230,210,.25)'; ctx.beginPath(); ctx.ellipse(-8, -9, 6, 3.5, -0.5, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawCrater(g) {
    const x0 = cx(g.x0) - 30, x1 = cx(g.x1) + 30, y0 = cy(g.y0) - 30, y1 = cy(g.y1) + 30, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, rx = (x1 - x0) / 2 - 4, ry = (y1 - y0) / 2 - 4;
    ctx.fillStyle = '#d78252'; ctx.beginPath(); ctx.ellipse(mx, my, rx + 6, ry + 6, 0, 0, 7); ctx.fill();
    const gr = ctx.createRadialGradient(mx + rx * 0.25, my + ry * 0.25, 4, mx, my, Math.max(rx, ry));
    gr.addColorStop(0, '#9a4a2b'); gr.addColorStop(0.7, '#6e3019'); gr.addColorStop(1, '#4e1f10');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(mx, my, rx, ry, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,210,170,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(mx, my, rx, ry, 0, 0.2, 1.9); ctx.stroke();
    label(T('隕石坑', 'Crater'), mx, my, { size: 11.5, color: '#ffd9c2' });
  }
  function drawSand(x, y) {
    const px = cx(x) - 30, py = cy(y) - 30;
    ctx.fillStyle = '#e8b47c'; ctx.beginPath(); ctx.roundRect(px + 1, py + 1, CELL - 2, CELL - 2, 14); ctx.fill();
    ctx.strokeStyle = '#c98c55'; ctx.lineWidth = 2;
    for (let k = 0; k < 4; k++) { ctx.beginPath(); for (let i = 0; i <= 10; i++) { const xx = px + 6 + i * 4.8, yy = py + 10 + k * 13 + Math.sin(i * 0.9 + k + x) * 2.6; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
  }
  function drawTarget(kind, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(70,25,12,.35)'; ctx.beginPath(); ctx.ellipse(4, 12, 26, 12, 0, 0, 7); ctx.fill();
    if (kind === 'layers') {
      ctx.beginPath(); ctx.moveTo(-26, 14); ctx.lineTo(-22, -10); ctx.quadraticCurveTo(-6, -22, 18, -14); ctx.lineTo(26, 12); ctx.closePath();
      ctx.save(); ctx.clip(); const cols = ['#c98d68', '#9a5a3f', '#e0a983', '#8a4f36', '#d39672', '#a7654a'];
      for (let i = 0; i < 9; i++) { ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-30, -24 + i * 5, 60, 5.2); }
      ctx.restore();
    } else if (kind === 'pebbles') {
      for (const [px, py, r, c] of [[-14, 4, 9, '#a98670'], [2, -4, 11, '#c49a7c'], [16, 6, 8, '#8e6b5a'], [-4, 12, 7, '#b88d6e'], [12, -14, 6, '#9c7b67'], [-18, -10, 6, '#c9a588']]) {
        ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.8, 0.3, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.ellipse(px - r * 0.3, py - r * 0.3, r * 0.35, r * 0.22, -0.5, 0, 7); ctx.fill();
      }
    } else {
      // 豹紋石頭：像箭頭的紅色石頭，白色的條紋和一圈黑邊的白色斑點
      ctx.beginPath(); ctx.moveTo(-28, 12); ctx.lineTo(-20, -12); ctx.lineTo(6, -22); ctx.lineTo(30, -4); ctx.lineTo(18, 16); ctx.closePath();
      ctx.fillStyle = '#b4543a'; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.strokeStyle = '#efe2cc'; ctx.lineWidth = 2.4;
      for (const [a, b, c2, d] of [[-30, -6, 30, -16], [-30, 8, 30, 0]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c2, d); ctx.stroke(); }
      const sp = [[-14, 2], [-6, -8], [4, 4], [12, -8], [-20, 8], [16, 6], [-2, -14], [22, -2], [-10, 10], [8, 12]];
      for (const [px, py] of sp) { ctx.fillStyle = '#2b1a14'; ctx.beginPath(); ctx.ellipse(px, py, 3.4, 2.8, 0.4, 0, 7); ctx.fill(); ctx.fillStyle = '#f3e7cf'; ctx.beginPath(); ctx.ellipse(px, py, 2.1, 1.6, 0.4, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    ctx.restore();
  }
  function drawRover(px, py, a, { alpha = 1, sink = 0, arm = 0, ghost = false } = {}) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(px, py); ctx.rotate(a);
    if (!ghost) { ctx.fillStyle = 'rgba(60,20,10,.35)'; ctx.beginPath(); ctx.ellipse(4, 5, 24, 27, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#9097a1'; ctx.lineWidth = 2.6;
    for (const wx of [-19, 19]) { ctx.beginPath(); ctx.moveTo(wx, -15); ctx.lineTo(wx, 15); ctx.stroke(); }
    ctx.fillStyle = ghost ? '#7fe3ec' : '#26262c';
    for (const wy of [-15, 0, 15]) for (const wx of [-19, 19]) { ctx.beginPath(); ctx.roundRect(wx - 5, wy - 6.5, 10, 13, 3); ctx.fill(); }
    ctx.fillStyle = ghost ? 'rgba(127,227,236,.5)' : '#eeede8'; ctx.strokeStyle = ghost ? '#7fe3ec' : '#9ea3ab'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(-14, -17, 28, 32, 5); ctx.fill(); ctx.stroke();
    if (!ghost) {
      ctx.fillStyle = '#d6aa4c'; ctx.beginPath(); ctx.roundRect(-9, -7, 18, 11, 2); ctx.fill();
      ctx.fillStyle = '#585c64'; ctx.beginPath(); ctx.roundRect(-6, 14, 12, 9, 2); ctx.fill();
      ctx.strokeStyle = '#3c3f45'; ctx.lineWidth = 1; for (const fx of [-3, 0, 3]) { ctx.beginPath(); ctx.moveTo(fx, 15); ctx.lineTo(fx, 22); ctx.stroke(); }
      if (arm > 0) { ctx.strokeStyle = '#d9d9d9'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(9, -15); ctx.lineTo(9 + 6 * arm, -15 - 26 * arm); ctx.stroke(); ctx.fillStyle = '#bfc4cc'; ctx.beginPath(); ctx.arc(9 + 6 * arm, -17 - 26 * arm, 5, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#f7f6f1'; ctx.beginPath(); ctx.roundRect(-8, -26, 16, 9, 3); ctx.fill();
      ctx.fillStyle = '#1d2a3a'; for (const ex of [-3.8, 3.8]) { ctx.beginPath(); ctx.arc(ex, -22, 2.3, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(127,236,245,.95)'; ctx.beginPath(); ctx.moveTo(0, -39); ctx.lineTo(-6.5, -30); ctx.lineTo(6.5, -30); ctx.closePath(); ctx.fill();
    } else { ctx.fillStyle = '#7fe3ec'; ctx.beginPath(); ctx.moveTo(0, -36); ctx.lineTo(-6, -27); ctx.lineTo(6, -27); ctx.closePath(); ctx.fill(); }
    if (sink > 0) { ctx.fillStyle = `rgba(232,180,124,${0.95 * sink})`; for (const wy of [-15, 0, 15]) for (const wx of [-19, 19]) { ctx.beginPath(); ctx.ellipse(wx, wy, 9, 9, 0, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
  function ghostPath() {
    let { x, y, d } = drv.pos; const pts = [{ x, y }];
    for (const c of M.expand(drv.prog)) { if (c === 'L') d = (d + 3) % 4; else if (c === 'R') d = (d + 1) % 4; else if (c === 'F') { x += M.DIRS[d][0]; y += M.DIRS[d][1]; pts.push({ x, y }); } }
    return { pts, end: { x, y, d } };
  }
  function drawMap() {
    const l = M.level(drv.lv), g = M.goal(l), rk = M.rock(l);
    ctx.save(); ctx.beginPath(); ctx.roundRect(0, MAP_Y, 600, MAP_H, 14); ctx.clip();
    const gr = ctx.createLinearGradient(0, MAP_Y, 600, MAP_Y + MAP_H); gr.addColorStop(0, '#c9703f'); gr.addColorStop(1, '#a9532e');
    ctx.fillStyle = gr; ctx.fillRect(0, MAP_Y, 600, MAP_H);
    for (const s of tex.specks) { ctx.fillStyle = s.c < 0.5 ? 'rgba(90,30,12,.22)' : 'rgba(255,200,150,.18)'; ctx.beginPath(); ctx.arc(s.x, s.y, s.s, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,235,215,.09)'; ctx.lineWidth = 1;
    for (let x = 1; x < M.COLS; x++) { ctx.beginPath(); ctx.moveTo(x * CELL, MAP_Y); ctx.lineTo(x * CELL, MAP_Y + MAP_H); ctx.stroke(); }
    for (let y = 1; y < M.ROWS; y++) { ctx.beginPath(); ctx.moveTo(0, MAP_Y + y * CELL); ctx.lineTo(600, MAP_Y + y * CELL); ctx.stroke(); }
    for (let y = 0; y < M.ROWS; y++) for (let x = 0; x < M.COLS; x++) if (l.map[y][x] === 'S') drawSand(x, y);
    for (const p of tex.pebbles) { ctx.fillStyle = '#7a4430'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.s, p.s * 0.7, p.a, 0, 7); ctx.fill(); }
    tex.craters.forEach(drawCrater);
    // 輪胎痕
    if (drv.trail.length) {
      const pts = [...drv.trail.map((p) => [cx(p.x), cy(p.y)]), [cx(drv.shown.x), cy(drv.shown.y)]];
      ctx.strokeStyle = 'rgba(110,40,18,.45)'; ctx.lineWidth = 5; ctx.setLineDash([3, 4]);
      for (const off of [-13, 13]) {
        ctx.beginPath();
        pts.forEach(([x, y], i) => { const n = pts[i + 1] || pts[i - 1] || [x, y + 1], dx = n[0] - x, dy = n[1] - y, len = Math.hypot(dx, dy) || 1, s = i + 1 < pts.length ? 1 : -1; const ox = (-dy / len) * off * s, oy = (dx / len) * off * s; i ? ctx.lineTo(x + ox, y + oy) : ctx.moveTo(x + ox, y + oy); });
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    // 要停的圓圈和要看的石頭
    if (drv.phase !== 'done') {
      const k = (time * 0.8) % 1;
      ctx.strokeStyle = `rgba(127,236,245,${0.9 - k * 0.7})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx(g.x), cy(g.y), 16 + k * 12, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(127,236,245,.95)'; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(cx(g.x), cy(g.y), 24, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    tex.rocks.forEach(drawRock);
    drawTarget(l.target, cx(rk.x), cy(rk.y));
    // 排好的路線（虛線，不管會不會撞到）
    if (drv.phase === 'plan' && drv.prog.length) {
      const gp = ghostPath();
      ctx.strokeStyle = 'rgba(160,245,255,.95)'; ctx.lineWidth = 4; ctx.setLineDash([2, 8]); ctx.lineCap = 'round';
      ctx.beginPath(); gp.pts.forEach((p, i) => (i ? ctx.lineTo(cx(p.x), cy(p.y)) : ctx.moveTo(cx(p.x), cy(p.y)))); ctx.stroke(); ctx.setLineDash([]);
      drawRover(cx(gp.end.x), cy(gp.end.y), (gp.end.d * Math.PI) / 2, { alpha: 0.55, ghost: true });
    }
    const sh = drv.shown;
    drawRover(cx(sh.x), cy(sh.y), sh.a, { sink: sh.sink || 0, arm: sh.arm || 0 });
    if (drv.bump && drv.bump.t > 0) { const b = drv.bump; label('❗', cx(b.x), cy(b.y) - 6 - (1 - b.t) * 10, { size: 26, outline: 'rgba(0,0,0,0)' }); }
    if (drv.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${drv.flash * 0.8})`; ctx.fillRect(0, MAP_Y, 600, MAP_H); }
    // 等照片的時候：畫面是「最後一張傳回來的照片」
    const waiting = drv.phase === 'up' || drv.phase === 'drive' || drv.phase === 'down';
    if (waiting) {
      ctx.fillStyle = 'rgba(8,12,28,.42)'; ctx.fillRect(0, MAP_Y, 600, MAP_H);
      const k = (time * 0.7) % 1;
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, MAP_Y + k * MAP_H); ctx.lineTo(600, MAP_Y + k * MAP_H); ctx.stroke();
    }
    if (drv.phase === 'stuck') { ctx.fillStyle = 'rgba(60,10,0,.25)'; ctx.fillRect(0, MAP_Y, 600, MAP_H); }
    ctx.restore();
    if (waiting) {
      label(T('🕒 這是最後一張傳回來的照片', '🕒 This is the last picture that came back'), 300, MAP_Y + MAP_H / 2 - 14, { size: 15, color: '#fff3d6' });
      label(drv.phase === 'down' ? T('新的照片正在路上……', 'New pictures are on their way…') : T('火星上發生的事，地球要等一下才看得到', 'What happens on Mars reaches Earth only later'), 300, MAP_Y + MAP_H / 2 + 12, { size: 12.5, color: '#d8e6f2' });
    }
    if (drv.phase === 'replay') label(T('📷 照片傳回來了！', '📷 The pictures are back!'), 300, MAP_Y + 18, { size: 14, color: '#ffe3a0' });
    if (drv.phase === 'stuck') label(T('卡住了！', 'Stuck!'), cx(drv.shown.x), cy(drv.shown.y) - 40, { size: 20, color: '#ffb199' });
    label(L(TARGET[l.target].name), cx(rk.x), cy(rk.y) - 36, { size: 12, color: '#fff3d6' });
    if (drv.phase === 'plan' && !drv.prog.length && !drv.everSent) {
      const tip = T('👇 用右邊（手機在下面）的按鈕排指令', '👇 Plan commands with the buttons beside (or below) the map');
      ctx.font = `700 12.5px ${FONT}`;
      const sp = tip.indexOf(' ', tip.length / 2);
      if (ctx.measureText(tip).width > cw - 16 && sp > 0) {   // 畫布太窄（英文、iPhone SE）放不下：拆成兩行
        const lh = 15 / cam.s;
        label(tip.slice(0, sp), 300, MAP_Y + MAP_H - 18 - lh, { size: 12.5, color: '#fff' });
        label(tip.slice(sp + 1), 300, MAP_Y + MAP_H - 18, { size: 12.5, color: '#fff' });
      } else label(tip, 300, MAP_Y + MAP_H - 18, { size: 12.5, color: '#fff' });
    }
    if (drv.phase === 'done') drawPhoto(l.target);
  }
  /** 過關時傳回來的特寫照片 */
  function drawPhoto(kind) {
    const a = drv.photo, e = 1 - (1 - a) ** 3; if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.5);
    ctx.fillStyle = 'rgba(8,12,28,.45)'; ctx.fillRect(0, MAP_Y, 600, MAP_H);
    ctx.translate(300, MAP_Y + MAP_H / 2); ctx.rotate(-0.05 * e); ctx.scale(0.7 + 0.3 * e, 0.7 + 0.3 * e);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-124, -126, 256, 262);
    ctx.fillStyle = '#fbf8f0'; ctx.fillRect(-130, -132, 260, 262);
    ctx.save(); ctx.beginPath(); ctx.rect(-116, -118, 232, 200); ctx.clip();
    const bg = ctx.createLinearGradient(0, -118, 0, 82); bg.addColorStop(0, '#d78a5a'); bg.addColorStop(1, '#a24e2c'); ctx.fillStyle = bg; ctx.fillRect(-116, -118, 232, 200);
    drawTarget(kind, 0, -14, 3.4);
    ctx.restore();
    ctx.restore();
    const stars = '★'.repeat(M.stars(drv.sends)) + '☆'.repeat(3 - M.stars(drv.sends));
    label(`📷 ${L(TARGET[kind].name)}  ${stars}`, 300, MAP_Y + MAP_H / 2 + 104 * (0.7 + 0.3 * e), { size: 15, color: '#3a2516', outline: 'rgba(251,248,240,.9)' });
  }

  // ---------- 遙控毅力號：規則 ----------
  const lvl = () => M.level(drv.lv);
  const pose = (p) => ({ x: p.x, y: p.y, a: (p.d * Math.PI) / 2, sink: 0, arm: 0 });
  const unlocked = (i) => i === 0 || best[i - 1] > 0;
  function resetLevel(i = drv.lv) {
    const l = M.level(i);
    Object.assign(drv, { lv: i, pos: M.start(l), prog: [], sent: [], phase: 'plan', t: 0, sends: 0, waited: 0, result: null, step: 0, trail: [], hl: null, photo: 0, bump: null, flash: 0, fresh: false });
    drv.shown = pose(drv.pos); drv.trail = [{ x: drv.pos.x, y: drv.pos.y }];
    drv.note = i === 0 && !drv.everSent ? 'intro' : 'level';
    $('#float')?.replaceChildren(); buildTexture(); renderPanel();
  }
  function pickLevel(i) {
    if (!unlocked(i) || (drv.phase !== 'plan' && drv.phase !== 'done' && drv.phase !== 'stuck')) return;
    ac(); pop(560, 0.08); resetLevel(i);
  }
  function addCmd(c) {
    if (drv.phase !== 'plan') return;
    ac(); const before = drv.prog; drv.prog = M.add(drv.prog, c);
    if (drv.prog === before) { drv.note = 'full'; tone('sine', 300, 220, 0.18, 0.1); } else { drv.note = ''; pop(c === 'F' ? 640 : c === 'S' ? 820 : 520, 0.08); }
    renderPanel();
  }
  function undoCmd() { if (drv.phase !== 'plan' || !drv.prog.length) return; ac(); drv.prog = M.undo(drv.prog); drv.note = ''; pop(380, 0.07); renderPanel(); }
  function clearCmd() { if (drv.phase !== 'plan') return; drv.prog = []; drv.note = ''; renderPanel(); }
  function send() {
    if (drv.phase !== 'plan' || !drv.prog.length) return;
    ac();
    drv.result = M.run(lvl(), drv.pos, drv.prog);
    drv.sent = drv.prog; drv.prog = []; drv.sends++; drv.waited += M.roundTripMin(lvl());
    drv.phase = 'up'; drv.t = 0; drv.everSent = true; drv.note = '';
    tone('sine', 520, 1500, 0.3, 0.1); tone('sine', 780, 2000, 0.3, 0.07, 0.14);
    renderPanel();
  }
  const STEP_DUR = { F: 0.5, L: 0.34, R: 0.34, S: 1.4 };
  function stepFx(st) {
    if (st.ev === 'blocked') { drv.bump = { ...st.at, t: 1 }; tone('square', 200, 120, 0.22, 0.12); if (!reduce) shake = 0.22; return; }
    if (st.ev === 'stuck') { burst('lowpass', 700, 120, 1.2, 0.35); tone('sawtooth', 180, 70, 0.9, 0.08, 0.5); if (!reduce) shake = 0.35; return; }
    if (st.c === 'F') burst('bandpass', 260, 180, 0.42, 0.12, 0, 1.2);
    else if (st.c === 'L' || st.c === 'R') tone('triangle', 300, 360, 0.2, 0.05);
    else if (st.ev === 'sample') { tone('sine', 700, 900, 0.5, 0.06); setTimeout(() => { burst('highpass', 3000, 1600, 0.12, 0.3); drv.flash = 1; }, 650); }
    else pop(300, 0.08);
  }
  function stepReplay(dt) {
    const steps = drv.result.steps;
    if (drv.step >= steps.length) { finish(); return; }
    const st = steps[drv.step], dur = STEP_DUR[st.c] * (st.ev === 'blocked' ? 1.5 : st.ev === 'stuck' ? 2.4 : 1);
    if (drv.fxStep !== drv.step) { drv.fxStep = drv.step; stepFx(st); }
    drv.t += dt * drv.speed;
    const k = clamp(drv.t / dur, 0, 1), e = k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2, f = drv.from;
    let x = mix(f.x, st.x, st.ev === 'stuck' ? Math.min(1, e * 2) : e), y = mix(f.y, st.y, st.ev === 'stuck' ? Math.min(1, e * 2) : e);
    let da = st.d - f.d; if (da > 2) da -= 4; if (da < -2) da += 4;
    if (st.ev === 'blocked') { const b = Math.sin(k * Math.PI) * 0.16; x += M.DIRS[st.d][0] * b; y += M.DIRS[st.d][1] * b; }
    drv.shown = { x, y, a: ((f.d + da * e) * Math.PI) / 2, sink: st.ev === 'stuck' ? clamp((k - 0.45) / 0.5, 0, 1) : 0, arm: st.c === 'S' ? Math.sin(Math.min(1, k * 1.15) * Math.PI) : 0 };
    if (k >= 1) {
      if (st.c === 'F' && st.ev !== 'blocked') drv.trail.push({ x: st.x, y: st.y });
      drv.from = { x: st.x, y: st.y, d: st.d }; drv.step++; drv.t = 0;
    }
  }
  function finish() {
    const r = drv.result, g = M.goal(lvl());
    drv.pos = { ...r.end };
    drv.shown = { ...pose(r.end), sink: r.outcome === 'stuck' ? 1 : 0 };
    if (r.outcome === 'done') {
      drv.phase = 'done'; drv.photo = 0;
      const st = M.stars(drv.sends); drv.fresh = st > best[drv.lv];
      best[drv.lv] = Math.max(best[drv.lv], st); save('kidsci-marsrover-stars', best);
      ding(); setTimeout(ding, 260); boom(0.25);
      floatText(T('採樣成功！', 'Sample collected!'), cx(g.x), cy(g.y) - 40);
    } else if (r.outcome === 'stuck') {
      drv.phase = 'stuck'; tone('sine', 300, 150, 0.6, 0.14);
    } else {
      drv.phase = 'plan'; drv.note = r.outcome === 'blocked' ? `blocked-${r.by}` : r.outcome;
      if (r.outcome === 'blocked' || r.outcome === 'miss') tone('sine', 420, 300, 0.25, 0.1); else pop(700, 0.08);
    }
    renderPanel();
  }
  function stepDrive(dt) {
    const oneWay = lvl().delay * M.SEC_PER_MIN, s = dt * drv.speed;
    if (drv.phase === 'up') { drv.t += s; if (drv.t >= oneWay) { drv.phase = 'drive'; drv.t = 0; tone('sine', 1300, 1000, 0.12, 0.06); renderPanel(); } }
    else if (drv.phase === 'drive') { drv.t += s; if (drv.t >= 1.4) { drv.phase = 'down'; drv.t = 0; tone('sine', 900, 1300, 0.15, 0.05); renderPanel(); } }
    else if (drv.phase === 'down') { drv.t += s; if (drv.t >= oneWay) { drv.phase = 'replay'; drv.t = 0; drv.step = 0; drv.fxStep = -1; drv.from = { ...drv.pos }; ding(); renderPanel(); } }
    else if (drv.phase === 'replay') stepReplay(dt);
    if (drv.phase === 'done') drv.photo = Math.min(1, drv.photo + dt * 1.6);
    if (drv.bump) { drv.bump.t -= dt * 0.8; if (drv.bump.t <= 0) drv.bump = null; }
    drv.flash = Math.max(0, (drv.flash || 0) - dt * 2.5);
    updateDrive();
  }
  function pickHeadline(id) {
    if (drv.phase !== 'done' || drv.lv !== 2) return;
    ac(); drv.hl = id; const h = HEADLINES.find((x) => x.id === id);
    if (h.ok) { const first = !headlineDone; headlineDone = true; save('kidsci-marsrover-headline', true); ding(); setTimeout(ding, 220); if (first) boom(0.3); floatText(T('通過！', 'Approved!'), 300, 280); }
    else { tone('square', 260, 140, 0.25, 0.12); burst('highpass', 900, 400, 0.15, 0.2); }
    renderPanel();
  }

  // ---------- 在火星上喊喊看 ----------
  const HORIZON = 112, KX = -246, PX = 8.6, FOOT = 196;   // PX：1 公尺是畫面上幾個單位
  const boX = () => KX + snd.d * PX;
  const sunPos = () => ({ x: 150, y: HORIZON - snd.alt * 330 });
  const visSpeed = (planet) => 280 * (planet === 'mars' ? M.SPEED.mars.mid / M.SPEED.earth.mid : 1);   // 畫面上放慢的聲音
  function muffled(type, f0, f1, dur, gain, delay, cutoff) {
    const a = ac(); if (!a) return;
    const o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    f.type = 'lowpass'; f.frequency.value = cutoff; f.Q.value = 0.7;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f).connect(g).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  /** 小博聽到的聲音：火星上又小又悶（把高音濾掉） */
  function playHeard(id, planet, loud) {
    const mars = planet === 'mars', cut = mars ? 520 : 7000, g = Math.max(0.03, loud);
    if (id === 'voice') [[330, 300], [300, 280], [390, 350], [300, 260], [270, 200]].forEach(([a, b], i) => { muffled('sawtooth', a, b, 0.17, 0.2 * g, i * 0.18, cut); muffled('square', a * 2, b * 2, 0.15, 0.05 * g, i * 0.18, cut); });
    if (id === 'whistle') { muffled('sine', 2300, 2700, 0.75, 0.2 * g, 0, mars ? 3000 : 9000); muffled('sine', 2700, 2400, 0.3, 0.12 * g, 0.75, mars ? 3000 : 9000); }
    if (id === 'drum') for (const dl of [0, 0.34]) { muffled('sine', 130, 45, 0.6, 0.55 * g, dl, cut); muffled('triangle', 90, 40, 0.5, 0.3 * g, dl, cut); }
  }
  function shout(id) {
    if (tab !== 'sound') return;
    ac(); snd.wave = { id, t: 0, planet: snd.planet, d: snd.d, done: false }; snd.reply = null; snd.say = { id, t: 0 };
    pop(id === 'whistle' ? 1200 : id === 'drum' ? 240 : 520, 0.04);
    renderPanel();
  }
  function complete(key) {
    if (soundDone.includes(key)) return;
    soundDone.push(key); snd.fresh = key; save('kidsci-marsrover-sound', soundDone);
    ding();
    if (soundDone.length === SOUND_MISSIONS.length) { boom(0.3); floatText(T('全部完成！', 'All done!'), 0, -120); } else floatText('★', 0, -150);
  }
  function resolve(w) {
    w.done = true;
    const ok = M.heard(w.planet, w.id, w.d);
    snd.reply = { ok, t: 0, id: w.id, planet: w.planet };
    if (ok) playHeard(w.id, w.planet, M.loudness(w.planet, w.id, w.d));
    if (w.planet === 'earth') {
      if (ok && w.d >= 30) complete('earthFar');
      snd.note = w.d >= 30 ? 'earth-far' : 'earth-near';
    } else {
      if (!ok) complete('marsSilent');
      if (ok && w.id === 'voice') complete('marsNear');
      const far = w.d > M.SOUNDS.whistle.range.mars;
      if (ok && w.id === 'drum' && far) complete('marsDrum');
      snd.note = `mars-${w.id}-${ok ? (w.id === 'drum' && far ? 'far' : 'heard') : 'silent'}`;
    }
    if (soundDone.length === SOUND_MISSIONS.length) snd.note = 'all';
    renderPanel();
  }
  function setPlanet(p) {
    if (snd.planet === p) return;
    ac(); snd.planet = p; snd.wave = null; snd.reply = null; snd.say = null; snd.wasSunset = false;
    snd.note = p === 'mars' ? 'mars-day' : 'earth-day';
    tone('sine', p === 'mars' ? 400 : 600, p === 'mars' ? 250 : 900, 0.3, 0.08);
    checkSunset(); renderPanel();
  }
  let tick = 0;
  function setDist(d) {
    const v = clamp(Math.round(d), M.FIELD.min, M.FIELD.max);
    if (v === snd.d) return;
    snd.d = v; snd.moved = true; snd.reply = null;
    if (performance.now() - tick > 70) { tick = performance.now(); tone('triangle', 500 + v * 6, 480 + v * 6, 0.05, 0.03); }
    updateSound();
  }
  function setAlt(a) { snd.alt = clamp(a, -0.2, 1); snd.sunMoved = true; checkSunset(); updateSound(); }
  function checkSunset() {
    const now = M.isSunset(snd.alt);
    if (now && !snd.wasSunset) { complete(`${snd.planet}Sunset`); snd.note = soundDone.length === SOUND_MISSIONS.length ? 'all' : `${snd.planet}-sunset`; renderPanel(); }
    snd.wasSunset = now;
  }
  function stepSound(dt) {
    const w = snd.wave;
    if (w) { w.t += dt; const r = w.t * visSpeed(w.planet); if (!w.done && r >= w.d * PX) resolve(w); if (r > 720) snd.wave = null; }
    if (snd.reply) snd.reply.t += dt;
    if (snd.say) { snd.say.t += dt; if (snd.say.t > 2.2) snd.say = null; }
  }
  function kid(x, y, who, mars, mood) {
    const ke = who === 'ke', suit = ke ? '#ff8fb8' : '#6fb3ff', dark = ke ? '#c9567f' : '#3b78c4', dir = ke ? 1 : -1;
    const bob = mood === 'jump' && !reduce ? -Math.abs(Math.sin(time * 9)) * 9 : 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(1.2, 1.2);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 2, 20, 5, 0, 0, 7); ctx.fill();
    ctx.translate(0, bob);
    ctx.fillStyle = dark; ctx.beginPath(); ctx.roundRect(-11, -26, 9, 26, 3); ctx.roundRect(2, -26, 9, 26, 3); ctx.fill();
    ctx.fillStyle = '#3a3f4a'; ctx.beginPath(); ctx.roundRect(-13, -6, 12, 7, 3); ctx.roundRect(1, -6, 12, 7, 3); ctx.fill();
    ctx.fillStyle = suit; ctx.beginPath(); ctx.roundRect(-16, -60, 32, 40, 11); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.roundRect(-8, -52, 16, 10, 4); ctx.fill();
    ctx.strokeStyle = suit; ctx.lineWidth = 8; ctx.lineCap = 'round';
    const armUp = mood === 'shout' || mood === 'ear';
    ctx.beginPath(); ctx.moveTo(-dir * 13, -52); ctx.lineTo(-dir * 20, -30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(dir * 13, -52); armUp ? ctx.lineTo(dir * (mood === 'ear' ? 8 : 16), -74) : ctx.lineTo(dir * 21, -30); ctx.stroke();
    ctx.fillStyle = '#f6cfa6'; ctx.beginPath(); ctx.arc(0, -78, 16, 0, 7); ctx.fill();
    ctx.fillStyle = ke ? '#3b2418' : '#2a2018';
    if (ke) { ctx.beginPath(); ctx.arc(0, -82, 16, Math.PI * 1.05, Math.PI * 1.95); ctx.fill(); ctx.beginPath(); ctx.arc(-15, -90, 6.5, 0, 7); ctx.arc(15, -90, 6.5, 0, 7); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(-16, -80); for (let i = 0; i <= 6; i++) ctx.lineTo(-16 + i * 5.3, -96 + (i % 2) * 6); ctx.lineTo(16, -80); ctx.quadraticCurveTo(0, -88, -16, -80); ctx.fill(); }
    ctx.fillStyle = '#1d2433';
    for (const ex of [-5, 5]) { ctx.beginPath(); ctx.arc(ex + dir * 3, -79, 2, 0, 7); ctx.fill(); }
    if (!ke) { ctx.strokeStyle = '#1d2433'; ctx.lineWidth = 1.4; for (const ex of [-5, 5]) { ctx.beginPath(); ctx.arc(ex + dir * 3, -79, 4.6, 0, 7); ctx.stroke(); } }
    ctx.fillStyle = '#b3473a';
    if (mood === 'shout') { ctx.beginPath(); ctx.ellipse(dir * 5, -70, 4.2, 4.8, 0, 0, 7); ctx.fill(); }
    else if (mood === 'ear') { ctx.beginPath(); ctx.arc(dir * 4, -70, 2.2, 0, 7); ctx.fill(); }
    else { ctx.strokeStyle = '#b3473a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(dir * 3, -73, 4.5, 0.2, Math.PI - 0.2); ctx.stroke(); }
    if (mars) {
      ctx.fillStyle = 'rgba(190,225,255,.16)'; ctx.strokeStyle = 'rgba(225,240,255,.85)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, -80, 24, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -80, 18, 3.6, 4.3); ctx.stroke();
    }
    ctx.restore();
  }
  function drawSound() {
    const P = snd.planet, mars = P === 'mars', s = M.sky(P, snd.alt), sp = sunPos();
    screen(); ctx.fillStyle = s.top; ctx.fillRect(0, 0, cw, ch); world();
    const g = ctx.createLinearGradient(0, -300, 0, HORIZON); g.addColorStop(0, s.top); g.addColorStop(1, s.horizon);
    ctx.fillStyle = g; ctx.fillRect(-400, -320, 800, HORIZON + 330);
    // 星星
    const night = clamp((0.05 - snd.alt) / 0.2, 0, 1);
    if (night > 0) { const r = rng(5); ctx.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { ctx.globalAlpha = night * (0.4 + 0.6 * Math.abs(Math.sin(time + i))); ctx.fillRect(r() * 600 - 300, r() * 340 - 270, 2, 2); } ctx.globalAlpha = 1; }
    // 太陽旁邊的光：夕陽時地球紅橙色、火星藍色
    const dusk = 1 - clamp(Math.abs(snd.alt - 0.02) / 0.32, 0, 1);
    const R = 90 + 190 * dusk, gl = ctx.createRadialGradient(sp.x, Math.min(sp.y, HORIZON), 4, sp.x, Math.min(sp.y, HORIZON), R);
    gl.addColorStop(0, s.glow); gl.addColorStop(1, s.glow + '00');
    ctx.globalAlpha = 0.35 + 0.6 * dusk; ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(sp.x, Math.min(sp.y, HORIZON), R, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    // 太陽（從火星看比較小）
    const sr = mars ? 15 : 22;
    ctx.fillStyle = snd.alt > 0.25 ? '#fffbe8' : mars ? '#f1f6ff' : '#ffc27a';
    ctx.beginPath(); ctx.arc(sp.x, sp.y, sr, 0, 7); ctx.fill();
    // 雲（地球白天）
    if (!mars && snd.alt > 0.1) { ctx.fillStyle = `rgba(255,255,255,${0.75 * clamp((snd.alt - 0.1) / 0.3, 0, 1)})`; for (const [x, y, w] of [[-190, -180, 70], [40, -205, 86], [230, -150, 60]]) { const xx = ((x + time * 5 + 400) % 800) - 400; for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 5, 0.7], [0.5, 4, 0.75]]) { ctx.beginPath(); ctx.ellipse(xx + dx * w, y + dy, w * 0.5 * k, 13 * k, 0, 0, 7); ctx.fill(); } } }
    // 遠山
    ctx.fillStyle = M.mixHex(s.ground, s.horizon, 0.45);
    ctx.beginPath(); ctx.moveTo(-320, HORIZON + 2);
    for (let x = -320; x <= 320; x += 20) ctx.lineTo(x, HORIZON - (mars ? 9 + 6 * Math.sin(x * 0.012 + 1) + 3 * Math.sin(x * 0.05) : 11 + 8 * Math.sin(x * 0.009 + 2)));
    ctx.lineTo(320, HORIZON + 2); ctx.fill();
    // 地面
    ctx.fillStyle = s.ground; ctx.fillRect(-400, HORIZON, 800, 300);
    const r = rng(mars ? 3 : 9);
    for (let i = 0; i < 40; i++) {
      const x = r() * 640 - 320, y = HORIZON + 8 + r() ** 1.6 * 140, k = 0.4 + (y - HORIZON) / 140;
      if (mars) { ctx.fillStyle = M.mixHex(s.ground, '#000000', 0.3); ctx.beginPath(); ctx.ellipse(x, y, 7 * k, 4 * k, 0, 0, 7); ctx.fill(); }
      else { ctx.strokeStyle = M.mixHex(s.ground, '#ffffff', 0.18); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3 * k, y - 7 * k); ctx.moveTo(x, y); ctx.lineTo(x + 3 * k, y - 8 * k); ctx.stroke(); }
    }
    // 尺
    const RY = 226;
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(KX, RY); ctx.lineTo(KX + 60 * PX, RY); ctx.stroke();
    for (let m = 0; m <= 60; m += 10) { ctx.beginPath(); ctx.moveTo(KX + m * PX, RY - 6); ctx.lineTo(KX + m * PX, RY + 6); ctx.stroke(); label(m === 60 ? `60 ${T('公尺', 'm')}` : String(m), KX + m * PX, RY + 18, { size: 11, color: '#fff' }); }
    if (mars) { const wr = M.SOUNDS.whistle.range.mars * PX; ctx.fillStyle = 'rgba(159,227,255,.22)'; ctx.fillRect(KX, RY - 5, wr, 10); }
    // 聲波
    const w = snd.wave;
    if (w) {
      const front = w.t * visSpeed(w.planet), meta = { voice: [4, 22, '#ffffff'], whistle: [2.2, 12, '#9fe3ff'], drum: [7, 34, '#ffcf6b'] }[w.id];
      for (let i = 0; i < 4; i++) {
        const rr = front - i * meta[1]; if (rr <= 4) continue;
        const loud = M.loudness(w.planet, w.id, rr / PX); if (loud <= 0) continue;
        ctx.strokeStyle = meta[2]; ctx.globalAlpha = clamp(loud * 1.6, 0, 1) * (1 - i * 0.2); ctx.lineWidth = meta[0] * (0.6 + loud);
        ctx.beginPath(); ctx.arc(KX + 12, FOOT - 88, rr, -0.55, 0.55); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // 小可和小博
    const listening = snd.reply && !snd.reply.ok;
    kid(KX, FOOT, 'ke', mars, snd.say ? 'shout' : 'idle');
    kid(boX(), FOOT, 'bo', mars, snd.reply ? (snd.reply.ok ? (snd.reply.t < 1.2 ? 'jump' : 'idle') : 'ear') : 'idle');
    if ((boX() - KX) * cam.s > 110) label(T('小可', 'Xiao Ke'), KX, FOOT + 12, { size: 12, color: '#ffd6e6' });
    label(T(`小博（${snd.d} 公尺）`, `Xiao Bo (${snd.d} m)`), boX(), FOOT + 12, { size: 12, color: '#d6ecff' });
    if (snd.say) bubble(L(SOUND_TXT[snd.say.id].say), KX + 16, FOOT - 130, { bg: '#fff2f7' });
    if (snd.reply) {
      const rp = snd.reply, t = REPLY[rp.ok ? `${rp.planet}-${rp.id}` : 'none'];
      bubble(L(t), boX(), FOOT - ((boX() - KX) * cam.s < 230 && snd.say ? 178 : 130), { bg: rp.ok ? (rp.planet === 'mars' ? '#dfe6ee' : '#eaf6ff') : '#f2f2f2', ink: rp.ok && rp.planet === 'mars' ? '#5b6573' : '#1d2433', size: rp.planet === 'mars' && rp.ok ? 13 : 14 });
    }
    // 提示：可以拖
    if (!snd.moved && !snd.drag) { const k = Math.sin(time * 4) * 8; label(`⟵ ${T('拖我', 'drag')} ⟶`, boX() + k * 0.3, FOOT - 162 + (snd.reply ? -36 : 0), { size: 12.5, color: '#fff3d6' }); }
    if (!snd.sunMoved && !snd.drag) label(T('↕ 拖太陽', '↕ drag the Sun'), sp.x, sp.y + sr + 16, { size: 12.5, color: '#fff3d6' });
    label(mars ? T('🔴 火星', '🔴 Mars') : T('🌍 地球', '🌍 Earth'), 0, -244, { size: 15 });
  }
  const REPLY = {
    'earth-voice': ['聽到了！你才是臭雞蛋！', 'Heard you! YOU are a stinky egg!'],
    'earth-whistle': ['嗶！好刺耳！', 'Wheee! So shrill!'],
    'earth-drum': ['咚咚！聽到了！', 'Boom boom! Heard it!'],
    'mars-voice': ['……臭……蛋……？好小聲', '…stinky… egg…? so quiet'],
    'mars-whistle': ['嗶……？好小聲', 'wheee…? so quiet'],
    'mars-drum': ['咚……咚……我聽到了！', 'boom… boom… I heard it!'],
    none: ['？？？（什麼也沒聽到）', '??? (heard nothing)'],
  };

  // ---------- 版面 ----------
  const CMD = { F: ['⬆️', '前進', 'Forward'], L: ['↰', '左轉', 'Left'], R: ['↱', '右轉', 'Right'], S: ['🦾', '採樣', 'Sample'] };
  const starText = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  function chips(prog, sent) {
    if (!prog.length) return `<span class="empty">${T('還沒有指令：按下面的按鈕排一串', 'No commands yet: tap the buttons below')}</span>`;
    return prog.map((p) => `<span class="chip${sent ? ' sent' : ''} c-${p.c}"><b>${CMD[p.c][0]}</b>${T(CMD[p.c][1], CMD[p.c][2])}${p.c === 'F' ? `<i>×${p.n}</i>` : ''}</span>`).join('');
  }
  function driveTalk() {
    const l = lvl(), d = l.delay;
    switch (drv.phase) {
      case 'up': return T(`📡 訊號用光的速度飛向火星，可是火星太遠了，要飛 <b>${d} 分鐘</b>！先耐心等一等。`, `📡 The signal flies at the speed of light, but Mars is so far that it takes <b>${d} minutes</b>! Be patient.`);
      case 'drive': return T('訊號到了！毅力號正在照著指令開車。可是我們在地球上，<b>還看不到</b>……', 'The signal has arrived! Perseverance is following your commands. But here on Earth we <b>can’t see it yet</b>…');
      case 'down': return T(`毅力號拍好照片傳回來，又要飛 <b>${d} 分鐘</b>。地球上看到的，永遠是「好幾分鐘以前」的火星！`, `Perseverance sends its pictures home, another <b>${d} minutes</b>. On Earth we always see Mars as it was minutes ago!`);
      case 'replay': return T('照片到了！看看毅力號剛剛做了什麼。', 'The pictures are here! Let’s see what Perseverance just did.');
      case 'stuck': return T('<b>卡進軟沙裡了！</b>2009 年，勇氣號探測車真的陷在火星的軟沙裡，再也出不來。所以駕駛員最怕沙坑！', '<b>Stuck in soft sand!</b> In 2009 the Spirit rover really did sink into soft sand on Mars and never got out. That’s why drivers fear sand traps most!');
      case 'done':
        if (drv.lv < 2) return T(`採樣成功！你只送了 <b>${drv.sends} 次</b>指令，一共等了 <b>${drv.waited} 分鐘</b>。真正的駕駛員也是一次排好一大串指令。`, `Sample collected! You sent commands <b>${drv.sends} time${drv.sends > 1 ? 's' : ''}</b> and waited <b>${drv.waited} minutes</b>. Real drivers also plan a long list at once.`);
        if (!drv.hl) return T('找到豹紋石頭了！小可好興奮，想把這件事寫成<b>新聞頭條</b>。幫她選一個<b>不會被退件</b>的標題！', 'You found the leopard-spot rock! Xiao Ke is so excited she wants to write a <b>headline</b>. Help her pick one that <b>won’t be rejected</b>!');
        return L(HEADLINES.find((h) => h.id === drv.hl).why);
      default: break;
    }
    const n = drv.note;
    if (n === 'intro') return T('你是毅力號的駕駛員！火星太遠了，不能用搖桿一邊看一邊開。先<b>排好一串指令</b>，再按<b>📡 送出</b>。開到<b>發光的圓圈</b>，最後按<b>🦾 採樣</b>。', 'You are Perseverance’s driver! Mars is too far to steer with a joystick while you watch. First <b>plan a list of commands</b>, then press <b>📡 Send</b>. Drive to the <b>glowing ring</b> and finish with <b>🦾 Sample</b>.');
    if (n === 'level' && drv.lv === 1) return T(`火星跑遠了，訊號要飛 <b>${d} 分鐘</b>。小心淺色、有波紋的<b>軟沙坑</b>，開進去會卡住！`, `Mars has moved away; the signal takes <b>${d} minutes</b>. Watch out for the pale, rippled <b>sand traps</b>. Drive in and you’ll get stuck!`);
    if (n === 'level' && drv.lv === 2) return T(`火星跑到太陽的另一邊，訊號要飛 <b>${d} 分鐘</b>！有大石頭、隕石坑和沙坑。豹紋石頭在右上角，最好一次就排好整條路。`, `Mars is on the far side of the Sun: <b>${d} minutes</b> each way! Boulders, a crater and sand traps. The leopard-spot rock is top right. Try to plan the whole route at once.`);
    if (n === 'level') return T('排好指令，按<b>📡 送出</b>。只送一次就到，就有三顆星！', 'Plan your commands and press <b>📡 Send</b>. Get there in one send for three stars!');
    if (n === 'blocked-rock') return T('毅力號的相機看到前面有<b>大石頭</b>，自己停下來了，後面的指令都取消。從這裡再排一次！', 'Perseverance’s cameras saw a <b>boulder</b> ahead, so it stopped by itself and cancelled the rest. Plan again from here!');
    if (n === 'blocked-crater') return T('前面是<b>隕石坑</b>的邊緣，毅力號不敢往下開，停下來了。繞過去吧！', 'That’s the edge of a <b>crater</b>. Perseverance won’t drive down, so it stopped. Go around!');
    if (n === 'blocked-edge') return T('再過去是還沒探勘過的地方，毅力號停下來了。', 'Beyond here is unexplored ground, so Perseverance stopped.');
    if (n === 'miss') return T('這裡沒有要找的石頭。要停在<b>發光的圓圈</b>上才能採樣喔！', 'The rock you want isn’t here. Stop on the <b>glowing ring</b> to sample!');
    if (n === 'ok') return T('指令做完了，可是還沒到圓圈。看看新照片，再排下一串！', 'Commands done, but you’re not at the ring yet. Look at the new picture and plan the next list!');
    if (n === 'full') return T('指令卡片滿了！先送出這一串吧。', 'The command list is full! Send this one first.');
    if (drv.prog.length) return T('虛線是你排的路線。看清楚有沒有穿過<b>大石頭</b>或<b>沙坑</b>，再按<b>送出</b>！', 'The dotted line is your planned route. Check it doesn’t cross a <b>boulder</b> or <b>sand</b>, then press <b>Send</b>!');
    return T('排好指令，按<b>📡 送出</b>。', 'Plan commands, then press <b>📡 Send</b>.');
  }
  const SOUND_NOTES = {
    start: ['這裡是地球。小博站在 40 公尺外，按<b>📣 大喊</b>叫他看看！你也可以<b>拖動小博</b>，或把<b>太陽往下拖</b>。', 'This is Earth. Xiao Bo is 40 m away. Press <b>📣 Shout</b> to call him! You can also <b>drag Xiao Bo</b> or <b>drag the Sun down</b>.'],
    'earth-far': ['小博聽到了！地球的空氣很厚，聲音可以傳很遠。現在<b>換到火星</b>，站一樣遠再喊一次！', 'Xiao Bo heard you! Earth’s air is thick, so sound travels far. Now <b>switch to Mars</b> and shout from the same spot!'],
    'earth-near': ['聽到了！把小博<b>拖到 30 公尺以外</b>再喊喊看。', 'He heard! <b>Drag Xiao Bo past 30 m</b> and try again.'],
    'earth-day': ['回到地球了：藍藍的天空、厚厚的空氣。', 'Back on Earth: blue sky and thick air.'],
    'mars-day': ['這裡是火星！天空是黃褐色的，因為空氣裡飄著好多紅色的細灰塵。大家都要穿太空衣。', 'This is Mars! The sky is butterscotch because fine red dust floats in the air. Everyone needs a spacesuit.'],
    'mars-voice-silent': ['小博<b>什麼都沒聽到</b>！火星的空氣大約只有地球的 1%，聲音又小、又傳不遠。<b>把小博拖近一點</b>再喊。', 'Xiao Bo <b>heard nothing</b>! Mars’s air is only about 1% as thick as Earth’s, so sound is weak and doesn’t carry. <b>Drag him closer</b> and shout again.'],
    'mars-voice-heard': ['聽到了，可是<b>又小又悶</b>，尖尖的高音都不見了。換<b>🎺 哨子</b>和<b>🥁 大鼓</b>比一比，哪一個在火星上傳得比較遠？', 'He heard, but it was <b>quiet and muffled</b>: the high sounds were gone. Compare the <b>🎺 whistle</b> and the <b>🥁 drum</b>. Which carries farther on Mars?'],
    'mars-whistle-silent': ['尖尖的哨聲在火星上很快就不見了！毅力號的麥克風發現，火星上的高音大約 8 公尺就聽不到了。', 'The shrill whistle fades fast on Mars! Perseverance’s microphone found that high sounds there are lost after about 8 m.'],
    'mars-whistle-heard': ['站很近才聽得到哨子。把小博<b>退到 8 公尺以外</b>，再比比看大鼓！', 'You have to be very close to hear the whistle. Move Xiao Bo <b>past 8 m</b> and try the drum!'],
    'mars-drum-heard': ['聽到大鼓了！把小博<b>退到 8 公尺以外</b>（哨子聽不到的地方），再打一次鼓。', 'He heard the drum! Move Xiao Bo <b>past 8 m</b>, where the whistle can’t reach, and drum again.'],
    'mars-drum-far': ['咚咚！<b>低沉的鼓聲比尖尖的哨聲傳得遠</b>。火星上的聲音也比較慢：每秒大約 240 公尺，地球是 343 公尺。', 'Boom boom! <b>Low drum beats carry farther than a shrill whistle.</b> Sound is slower on Mars too: about 240 m per second, against 343 on Earth.'],
    'mars-drum-silent': ['太遠了，連大鼓都聽不到！走近一點再打。', 'Too far, even the drum can’t reach! Move closer and drum again.'],
    'earth-sunset': ['地球的夕陽紅紅橘橘的：陽光穿過厚厚的空氣，藍光被散掉了。<b>換到火星</b>再看一次夕陽！', 'Earth’s sunset is red and orange: sunlight crosses thick air and the blue gets scattered away. <b>Switch to Mars</b> and watch again!'],
    'mars-sunset': ['<b>火星的夕陽是藍色的！</b>火星的細灰塵讓藍光比較容易穿過來。從火星看，太陽也比較小。', '<b>Mars has blue sunsets!</b> The fine dust there lets blue light through more easily. And from Mars the Sun looks smaller.'],
    all: ['六個任務都完成了！你聽過火星悶悶的聲音，也看過藍色的夕陽。', 'All six done! You’ve heard Mars’s muffled sounds and seen its blue sunset.'],
  };
  function soundTalk() {
    const n = SOUND_NOTES[snd.note] ? snd.note : 'start';
    if (n === 'start' && soundDone.length === SOUND_MISSIONS.length) return L(SOUND_NOTES.all);
    return L(SOUND_NOTES[n]);
  }
  function talkBox(html) { return `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${html}</p></div>`; }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id || (document.activeElement?.dataset?.cmd ? `cmd-${document.activeElement.dataset.cmd}` : '');
    if (tab === 'drive') {
      const ph = drv.phase, l = lvl(), waiting = ph === 'up' || ph === 'drive' || ph === 'down' || ph === 'replay';
      const levels = `<div class="levels" role="group" aria-label="${T('三個關卡', 'Three levels')}">${M.LEVELS.map((lv, i) => `<button type="button" data-lv="${i}" aria-pressed="${i === drv.lv}" ${unlocked(i) && !waiting ? '' : 'disabled'}><b>${unlocked(i) ? i + 1 : '🔒'}</b><span>${L(LEVEL_TXT[i].name)}<small>📡 ${T(`${lv.delay} 分鐘`, `${lv.delay} min`)}</small></span><i>${best[i] ? starText(best[i]) : ''}</i></button>`).join('')}</div>`;
      let body;
      if (ph === 'done') {
        const t = TARGET[l.target], st = M.stars(drv.sends);
        body = `<div class="result"><div class="head"><span class="big">📸</span><h3>${L(t.name)}${drv.fresh ? `<span class="new">${T('新紀錄！', 'New best!')}</span>` : ''}<small class="stars">${starText(st)}</small></h3></div>
          <p>${L(t.fact)}</p><p class="real">📡 ${T(`送出 ${drv.sends} 次、一共等了 ${drv.waited} 分鐘（只送一次就有三顆星）`, `Sent ${drv.sends} time${drv.sends > 1 ? 's' : ''}, waited ${drv.waited} minutes (one send = three stars)`)}</p></div>`;
        if (drv.lv < 2) body += `<button class="cta" id="nextlv" type="button">${T(`下一關：火星${drv.lv ? '跑到太陽另一邊' : '跑遠了'} →`, `Next level: Mars ${drv.lv ? 'behind the Sun' : 'moves away'} →`)}</button>`;
        else {
          body += `<fieldset class="news"><legend>📰 ${T('小可的頭條：選一個不會被退件的', 'Xiao Ke’s headline: pick one that won’t be rejected')}</legend>
            ${HEADLINES.map((h) => `<button type="button" data-hl="${h.id}" class="${drv.hl === h.id ? (h.ok ? 'pass' : 'fail') : ''}" aria-pressed="${drv.hl === h.id}">${L(h.text)}${drv.hl === h.id ? `<em>${h.ok ? T('通過', 'APPROVED') : T('退件', 'REJECTED')}</em>` : ''}</button>`).join('')}</fieldset>`;
          if (headlineDone) body += `<button class="cta next" id="next" type="button">${T('下一個玩法：到火星上喊喊看 →', 'Next: shout on Mars →')}</button>`;
        }
        body += `<button class="ghost" id="again" type="button">⟲ ${T('再開一次這一關', 'Play this level again')}</button>`;
      } else if (ph === 'stuck') {
        body = `<div class="result bad"><div class="head"><span class="big">🏜️</span><h3>${T('卡在沙坑裡了', 'Stuck in the sand')}<small>${T('探測車沒辦法自己爬出來', 'The rover can’t climb out')}</small></h3></div><p>${T('軟沙看起來和一般的地面差不多，輪子一壓就陷下去。下次要繞過淺色、有波紋的地方！', 'Soft sand looks a lot like ordinary ground, but the wheels sink right in. Next time steer around the pale, rippled patches!')}</p></div>
          <button class="cta" id="again" type="button">⟲ ${T('時光倒轉，重來這一關', 'Rewind time and try again')}</button>`;
      } else {
        const sending = ph !== 'plan';
        body = `<div class="prog${sending ? ' busy' : ''}" id="prog" aria-label="${T('指令', 'Commands')}">${sending ? chips(drv.sent, true) : chips(drv.prog)}</div>
          <div class="pad" role="group" aria-label="${T('排指令', 'Add commands')}">${['L', 'F', 'R', 'S'].map((c) => `<button type="button" id="cmd-${c}" data-cmd="${c}" ${sending ? 'disabled' : ''}><b>${CMD[c][0]}</b>${T(CMD[c][1], CMD[c][2])}</button>`).join('')}<button type="button" id="undo" ${sending || !drv.prog.length ? 'disabled' : ''} aria-label="${T('刪掉最後一個', 'Delete the last one')}"><b>⌫</b>${T('刪掉', 'Delete')}</button></div>
          <button class="cta" id="send" type="button" ${sending || !drv.prog.length ? 'disabled' : ''}></button>`;
      }
      panel.innerHTML = `${talkBox(driveTalk())}${body}${levels}
        <div class="meters">
          <div class="meter"><span>📡 ${T('送出指令', 'Sends')}</span><b id="m-sends"></b></div>
          <div class="meter"><span>⏳ ${T('一共等了', 'Time waited')}</span><b id="m-wait"></b></div>
        </div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          ${M.LEVELS.map((lv, i) => `<li class="${best[i] ? 'done' : ''}">${T(`第 ${i + 1} 關：${L(TARGET[lv.target].name)}`, `Level ${i + 1}: ${L(TARGET[lv.target].name)}`)}${best[i] ? ` <span class="st">${starText(best[i])}</span>` : ''}</li>`).join('')}
          <li class="${headlineDone ? 'done' : ''}">${T('幫小可寫一個不會被退件的頭條', 'Help Xiao Ke write a headline that won’t be rejected')}</li>
        </ul>`;
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => pickLevel(Number(b.dataset.lv)); });
      panel.querySelectorAll('[data-cmd]').forEach((b) => { b.onclick = () => addCmd(b.dataset.cmd); });
      panel.querySelectorAll('[data-hl]').forEach((b) => { b.onclick = () => pickHeadline(b.dataset.hl); });
      $('#undo')?.addEventListener('click', undoCmd);
      $('#send')?.addEventListener('click', send);
      $('#nextlv')?.addEventListener('click', () => pickLevel(drv.lv + 1));
      $('#again')?.addEventListener('click', () => { ac(); resetLevel(); });
      $('#next')?.addEventListener('click', () => setTab('sound'));
      driveKey = ''; updateDrive();
    } else {
      const all = soundDone.length === SOUND_MISSIONS.length;
      panel.innerHTML = `${talkBox(soundTalk())}
        <div class="planets" role="group" aria-label="${T('在哪裡', 'Where')}">
          <button type="button" id="p-earth" data-planet="earth" aria-pressed="${snd.planet === 'earth'}">🌍 ${T('地球', 'Earth')}</button>
          <button type="button" id="p-mars" data-planet="mars" aria-pressed="${snd.planet === 'mars'}">🔴 ${T('火星', 'Mars')}</button>
        </div>
        <div class="noises" role="group" aria-label="${T('發出聲音', 'Make a sound')}">${Object.keys(SOUND_TXT).map((k) => `<button type="button" id="n-${k}" data-noise="${k}"><b>${SOUND_TXT[k].ico}</b>${L(SOUND_TXT[k].name)}${SOUND_TXT[k].tag ? `<small>${L(SOUND_TXT[k].tag)}</small>` : ''}</button>`).join('')}</div>
        <div class="nudge">
          <button type="button" id="closer">👣 ${T('走近', 'Closer')}</button><button type="button" id="farther">${T('走遠', 'Farther')} 👣</button>
          <button type="button" id="sundown">🌇 ${T('太陽下山', 'Sun down')}</button><button type="button" id="sunup">☀️ ${T('太陽上升', 'Sun up')}</button>
        </div>
        <div class="meters">
          <div class="meter"><span>🧍 ${T('小博站在', 'Xiao Bo is')}</span><b id="m-dist"></b></div>
          <div class="meter"><span>🔊 ${T('聲音的速度', 'Speed of sound')}</span><b id="m-speed"></b></div>
        </div>
        ${all ? `<div class="result"><div class="head"><span class="big">🏆</span><h3>${T('火星探險完成！', 'Mars adventure complete!')}<small>${T('聲音和夕陽', 'Sound and sunsets')}</small></h3></div><p>${T('火星的空氣很稀薄：聲音小小的、悶悶的，高音傳不遠；細灰塵讓夕陽變成藍色。下次聽到「火星」，你就知道那裡聽起來、看起來是什麼樣子了！', 'The air on Mars is thin: sounds are small and muffled and high notes don’t carry, while fine dust turns the sunset blue. Next time someone says “Mars”, you’ll know how it sounds and looks!')}</p></div>` : ''}
        <ul class="missions" aria-label="${T('六個任務', 'Six missions')}">${SOUND_MISSIONS.map(([k, t]) => `<li class="${soundDone.includes(k) ? 'done' : ''}">${L(t)}</li>`).join('')}</ul>
        ${all ? `<button class="ghost" id="reset-sound" type="button">⟲ ${T('清除紀錄，從頭再玩', 'Clear and play again')}</button>` : ''}`;
      panel.querySelectorAll('[data-planet]').forEach((b) => { b.onclick = () => setPlanet(b.dataset.planet); });
      panel.querySelectorAll('[data-noise]').forEach((b) => { b.onclick = () => shout(b.dataset.noise); });
      $('#closer').onclick = () => { ac(); setDist(snd.d - 5); };
      $('#farther').onclick = () => { ac(); setDist(snd.d + 5); };
      $('#sundown').onclick = () => { ac(); setAlt(snd.alt - 0.1); };
      $('#sunup').onclick = () => { ac(); setAlt(snd.alt + 0.1); };
      $('#reset-sound')?.addEventListener('click', () => { soundDone = []; save('kidsci-marsrover-sound', []); Object.assign(snd, { planet: 'earth', d: 40, alt: 0.85, wave: null, reply: null, say: null, note: 'start', wasSunset: false }); renderPanel(); });
      soundKey = ''; updateSound();
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let driveKey = '', soundKey = '';
  function updateDrive() {
    if (tab !== 'drive' || !$('#m-sends')) return;
    const l = lvl(), left = Math.max(0, Math.ceil(l.delay - drv.t / M.SEC_PER_MIN)), ph = drv.phase;
    const label2 = ph === 'up' ? T(`📡 指令飛往火星……還要 ${left} 分鐘`, `📡 Flying to Mars… ${left} min`) : ph === 'drive' ? T('🤖 毅力號開車中……', '🤖 Rover driving…') : ph === 'down' ? T(`📷 照片飛回來……還要 ${left} 分鐘`, `📷 Pictures coming… ${left} min`) : ph === 'replay' ? T('📷 看照片', '📷 Watching pictures') : drv.prog.length ? T(`📡 送出指令（要飛 ${l.delay} 分鐘）`, `📡 Send (${l.delay} min to Mars)`) : T('📡 先排指令再送出', '📡 Plan commands first');
    const key = `${lang}|${label2}|${drv.sends}|${drv.waited}`;
    if (key === driveKey) return; driveKey = key;
    const s = $('#send'); if (s) s.textContent = label2;
    $('#m-sends').innerHTML = `${drv.sends} <small>${T('次', drv.sends === 1 ? 'time' : 'times')}</small>`;
    $('#m-wait').innerHTML = `${drv.waited} <small>${T('分鐘', 'min')}</small>`;
    canvas?.setAttribute('aria-label', T(`火星地圖：毅力號在第 ${drv.pos.x + 1} 欄、第 ${drv.pos.y + 1} 列，要開到發光的圓圈，在${L(TARGET[l.target].name)}旁邊採樣。訊號單程 ${l.delay} 分鐘。`, `Map of Mars: Perseverance is in column ${drv.pos.x + 1}, row ${drv.pos.y + 1}. Drive to the glowing ring and sample beside the ${L(TARGET[l.target].name)}. The signal takes ${l.delay} minutes one way.`));
  }
  function updateSound() {
    if (tab !== 'sound' || !$('#m-dist')) return;
    const key = `${lang}|${snd.d}|${snd.planet}|${Math.round(snd.alt * 20)}`;
    if (key === soundKey) return; soundKey = key;
    $('#m-dist').innerHTML = `${snd.d} <small>${T('公尺外', 'm away')}</small>`;
    $('#m-speed').innerHTML = snd.planet === 'mars' ? `240–250 <small>${T('公尺／秒', 'm/s')}</small>` : `343 <small>${T('公尺／秒', 'm/s')}</small>`;
    $('#closer').disabled = snd.d <= M.FIELD.min; $('#farther').disabled = snd.d >= M.FIELD.max;
    $('#sundown').disabled = snd.alt <= -0.2; $('#sunup').disabled = snd.alt >= 1;
    canvas?.setAttribute('aria-label', T(`${snd.planet === 'mars' ? '火星' : '地球'}上：小可和小博，小博站在 ${snd.d} 公尺外。太陽${M.isSunset(snd.alt) ? '正在下山' : snd.alt < 0 ? '已經下山' : '在天上'}。`, `On ${snd.planet === 'mars' ? 'Mars' : 'Earth'}: Xiao Ke and Xiao Bo, who is ${snd.d} m away. The Sun is ${M.isSunset(snd.alt) ? 'setting' : snd.alt < 0 ? 'down' : 'up'}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); $('#float').replaceChildren();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'sound' ? 'none' : '';
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  // ---------- 拖曳和鍵盤 ----------
  function toWorld(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left - cam.ox) / cam.s, y: (e.clientY - r.top - cam.oy) / cam.s }; }
  function dragTo(p) { if (snd.drag === 'sun') setAlt((HORIZON - p.y) / 330); else if (snd.drag === 'bo') setDist((p.x - KX) / PX); }
  function onDown(e) {
    if (tab !== 'sound') return;
    const p = toWorld(e), sp = sunPos();
    if (Math.abs(p.x - KX) < 30 && p.y > FOOT - 125 && p.y < FOOT + 10 && Math.abs(p.x - boX()) > 30) { shout('voice'); return; }
    if (Math.abs(p.x - boX()) < 36 && p.y > FOOT - 135) snd.drag = 'bo';
    else if (Math.hypot(p.x - sp.x, p.y - sp.y) < 60 || p.y < HORIZON) snd.drag = 'sun';
    else snd.drag = 'bo';
    ac(); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
    dragTo(p); e.preventDefault();
  }
  function onKey(e) {
    const k = e.key;
    if (tab === 'drive') {
      const map = { ArrowUp: 'F', ArrowLeft: 'L', ArrowRight: 'R', s: 'S', S: 'S' };
      if (map[k]) addCmd(map[k]); else if (k === 'Backspace') undoCmd(); else if (k === 'Enter') send(); else return;
    } else {
      if (k === 'ArrowLeft') setDist(snd.d - 2); else if (k === 'ArrowRight') setDist(snd.d + 2);
      else if (k === 'ArrowUp') setAlt(snd.alt + 0.05); else if (k === 'ArrowDown') setAlt(snd.alt - 0.05);
      else if (k === ' ' || k === 'Enter') shout('voice'); else return;
    }
    e.preventDefault();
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
          <p class="eyebrow">🎧 ${T(C.podcast.ep, 'Curiosity · Solar System 6')} · ${T('好奇號登火星！', 'Landing on Mars!')}</p>
          <h1>${T('遙控<em>毅力號</em>：火星上的豹紋石頭', 'Drive <em>Perseverance</em> to the leopard-spot rock')}</h1>
          <p class="sub">${T('訊號要飛好幾分鐘才到火星。排好指令、送出去，然後……耐心等！', 'A signal takes minutes to reach Mars. Plan your commands, send them, and then… wait!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="drive" aria-selected="${tab === 'drive'}"><span class="n">1</span><span class="t">🤖 ${T('遙控毅力號', 'Drive the rover')}<small>${T('排指令、等訊號', 'Plan commands, wait for the signal')}</small></span></button>
          <button type="button" role="tab" data-tab="sound" aria-selected="${tab === 'sound'}"><span class="n">2</span><span class="t">📣 ${T('在火星上喊喊看', 'Shout on Mars')}<small>${T('聲音和藍色夕陽', 'Sound and the blue sunset')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('火星', 'Mars')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('火星的三個祕密', 'Three secrets of Mars')}</h2>
          <div class="steps">
            <article><div class="ico">🔩</div><h3>${T('火星是生鏽的星球', 'Mars is a rusty planet')}</h3><p>${T('火星的石頭、沙子和灰塵裡有很多鐵。鐵生鏽了會變成紅褐色，所以整顆火星看起來紅紅的。', 'The rocks, sand and dust on Mars contain lots of iron. Rusty iron turns reddish-brown, which is why the whole planet looks red.')}</p></article>
            <article><div class="ico">🔇</div><h3>${T('在火星大喊，別人也聽不太到', 'Shout on Mars and hardly anyone hears')}</h3><p>${T('火星的空氣大約只有地球的 1%。毅力號的麥克風發現，火星上的聲音比較小、比較慢，尖尖的高音大約 8 公尺就聽不到了。', 'The air on Mars is only about 1% as thick as Earth’s. Perseverance’s microphone found that sound there is quieter and slower, and high notes are lost after about 8 m.')}</p></article>
            <article><div class="ico">🌅</div><h3>${T('火星的夕陽是藍色的', 'Sunsets on Mars are blue')}</h3><p>${T('2015 年，好奇號探測車拍到火星的夕陽：太陽旁邊是藍色的。火星的細灰塵讓藍光比較容易穿過來；白天的天空反而是黃褐色。', 'In 2015 the Curiosity rover photographed a Martian sunset, blue around the Sun. The fine dust lets blue light through more easily, while the daytime sky is butterscotch.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${T(C.podcast.ep, 'Curiosity · Solar System 6')}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽：好奇號・宇宙大冒險》太陽系系列第 6 集：小可和小博用想像力登上火星，聽到又小又悶的聲音、看到藍色的夕陽，還有毅力號找到的豹紋石頭。', 'This experiment game goes with episode 6 of the solar system series of Science Good Listen: Curiosity. Xiao Ke and Xiao Bo imagine landing on Mars, hear its quiet, muffled sounds, see a blue sunset and learn about the leopard-spot rock Perseverance found.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的行星島聽故事', 'Listen on Planet Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); driveKey = ''; soundKey = '';
    canvas.style.touchAction = tab === 'sound' ? 'none' : '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', (e) => { if (snd.drag) dragTo(toWorld(e)); });
    const up = () => { if (snd.drag) { snd.drag = null; renderPanel(); } };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('keydown', onKey);
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    requestAnimationFrame(frame);   // 先排好下一格：這一格就算出錯，遊戲也不會停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 8);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      stepDrive(dt); stepSound(dt);
      world();
      if (tab === 'drive') { screen(); ctx.fillStyle = '#050b18'; ctx.fillRect(0, 0, cw, ch); world(); drawStrip(); drawMap(); } else drawSound();
      screen();
    }
  }
  drv.pos = M.start(M.level(0)); drv.shown = pose(drv.pos); drv.trail = [{ x: drv.pos.x, y: drv.pos.y }]; buildTexture();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__marsrover = {
      drv, snd, addCmd, undoCmd, clearCmd, send, pickLevel, resetLevel, pickHeadline, setTab, shout, setPlanet, setDist, setAlt,
      program(cmds) { for (const c of cmds) addCmd(c); },
      fast(k = 20) { drv.speed = k; },
      get best() { return best; }, get headlineDone() { return headlineDone; }, get soundDone() { return soundDone; }, get tab() { return tab; },
    };
  }
})();
