'use strict';
// 推一推板塊，山就長出來——畫面、拖曳和地震。哪種板塊配哪種動法會變成什麼，來自 plates-model.js。
(() => {
  const C = window.CONFIG, M = window.PlatesModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0;
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => { const u = clamp(t, 0, 1); return u * u * (3 - 2 * u); };
  const bump = (u) => Math.max(0, 1 - u * u) ** 1.5;

  // ---------- 文字 ----------
  const PAIR = {
    cc: { ico: '⛰️⛰️', name: ['兩塊大陸', 'Two continents'] },
    oc: { ico: '🌊⛰️', name: ['海洋＋大陸', 'Ocean + continent'] },
    oo: { ico: '🌊🌊', name: ['兩塊海洋', 'Two oceans'] },
  };
  const MOTION = {
    push: { ico: '➡️⬅️', name: ['推擠', 'Push together'], hold: ['用力推！', 'Push!'] },
    pull: { ico: '⬅️➡️', name: ['拉開', 'Pull apart'], hold: ['用力拉！', 'Pull!'] },
    slide: { ico: '⬆️⬇️', name: ['擦肩而過', 'Slide past'], hold: ['讓它們擦過去！', 'Slide!'] },
  };
  const TYPE = {
    mountain: {
      name: ['高山', 'High mountains'], sci: ['科學家叫它「大陸碰撞」', 'Scientists call it a continental collision'],
      mid: ['兩塊大陸撞在一起了！地殼開始皺起來……', 'Two continents have run into each other! The crust starts to crumple…'],
      why: ['兩塊大陸一樣輕，誰也鑽不下去，只好擠成一團往上拱，地殼皺起來就變成<b>高山</b>。', 'Two continents are equally light, so neither can sink. They crumple and pile up, and the wrinkled crust becomes <b>high mountains</b>.'],
      real: ['喜馬拉雅山就是印度撞上亞洲擠出來的，到現在還在慢慢長高。台灣的高山也是板塊推擠擠出來的。', 'The Himalayas rose when India ran into Asia, and they are still slowly growing. Taiwan\'s high mountains were squeezed up by colliding plates too.'],
      hint: ['提示：兩塊大陸，用力推擠。', 'Hint: two continents, pushed together.'],
    },
    arc: {
      name: ['海溝和火山山脈', 'Trench and volcano range'], sci: ['科學家叫這裡「隱沒帶」', 'Scientists call this a subduction zone'],
      mid: ['海洋板塊比較重，開始往大陸下面鑽，彎下去的地方出現<b>海溝</b>。', 'The ocean plate is heavier, so it starts to dive under the continent. A <b>trench</b> appears where it bends down.'],
      why: ['海洋板塊鑽到很深的地方，帶下去的水讓上面的岩石熔化，岩漿往上冒，就在大陸邊緣長出<b>一排火山</b>。', 'When the ocean plate dives deep, the water it carries melts the rock above. Magma rises and builds <b>a row of volcanoes</b> along the edge of the continent.'],
      real: ['南美洲的安地斯山脈就是這樣來的，旁邊的海溝大約有 8 公里深。', 'The Andes in South America formed this way, next to a trench about 8 km deep.'],
      hint: ['提示：一塊海洋、一塊大陸，推擠。', 'Hint: one ocean plate and one continent, pushed together.'],
    },
    island: {
      name: ['海溝和火山島', 'Trench and volcanic islands'], sci: ['科學家叫它「島弧」', 'Scientists call it an island arc'],
      mid: ['一塊海洋板塊往另一塊下面鑽，海溝越來越深。', 'One ocean plate dives under the other, and the trench gets deeper and deeper.'],
      why: ['比較老、比較重的那塊海洋板塊往下鑽。岩漿從海底一直往上堆，堆出海面就變成<b>一串火山島</b>。', 'The older, heavier ocean plate dives down. Magma piles up from the seafloor until it breaks the surface as <b>a chain of volcanic islands</b>.'],
      real: ['日本和馬里亞納群島都是這樣長出來的。馬里亞納海溝將近 11 公里深，是全世界最深的地方。', 'Japan and the Mariana Islands grew this way. The Mariana Trench is almost 11 km deep, the deepest place on Earth.'],
      hint: ['提示：兩塊海洋，推擠。', 'Hint: two ocean plates, pushed together.'],
    },
    ridge: {
      name: ['中洋脊', 'Mid-ocean ridge'], sci: ['科學家叫它「海底擴張」', 'Scientists call it seafloor spreading'],
      mid: ['板塊拉開了，熱熱的岩漿從裂縫冒上來！', 'The plates are pulling apart, and hot magma is rising into the gap!'],
      why: ['岩漿冒上來補滿裂縫，冷卻後變成<b>新的海底</b>。越靠近中間的海底越年輕。', 'Magma rises to fill the gap and cools into <b>brand-new seafloor</b>. The closer to the middle, the younger the seafloor.'],
      real: ['大西洋中間有一條長長的中洋脊。冰島就坐在上面，每年被拉開大約 2 公分。', 'A long ridge runs down the middle of the Atlantic. Iceland sits right on it and is pulled apart by about 2 cm every year.'],
      hint: ['提示：有海洋板塊，拉開。', 'Hint: at least one ocean plate, pulled apart.'],
    },
    rift: {
      name: ['大裂谷', 'Rift valley'], sci: ['科學家叫它「大陸裂谷」', 'Scientists call it a continental rift'],
      mid: ['大陸被拉開，地殼越來越薄，中間開始往下陷。', 'The continent is being pulled apart. The crust thins and the middle starts to sink.'],
      why: ['中間一塊一塊往下掉，變成又長又深的<b>裂谷</b>。繼續拉下去，海水會流進來，變成新的海。', 'Blocks drop down one by one to make a long, deep <b>rift valley</b>. Keep pulling and seawater flows in to make a new sea.'],
      real: ['非洲東邊的東非大裂谷正在慢慢裂開。紅海就是大陸裂開以後海水流進來的。', 'The East African Rift is slowly splitting Africa. The Red Sea formed when a continent split and seawater flowed in.'],
      hint: ['提示：兩塊大陸，拉開。', 'Hint: two continents, pulled apart.'],
    },
    fault: {
      name: ['斷層', 'Fault'], sci: ['科學家叫它「轉形斷層」', 'Scientists call it a transform fault'],
      mid: ['板塊邊緣很粗糙，卡住了……力量越積越多……', 'The plate edges are rough and stuck… the force keeps building…'],
      why: ['兩塊板塊擦肩而過，不長山也沒有火山。可是它們會卡住，等力量夠大才突然滑動，這一下就是<b>地震</b>！', 'Two plates slide past each other with no mountains and no volcanoes. But they stick, and when the force is big enough they slip suddenly. That jolt is an <b>earthquake</b>!'],
      real: ['美國加州的聖安地列斯斷層就是這樣，每年錯開幾公分，河流和道路都被它拉歪了。', 'The San Andreas Fault in California works like this. It shifts a few centimetres a year, bending rivers and roads.'],
      hint: ['提示：選「擦肩而過」。', 'Hint: choose “Slide past”.'],
    },
  };
  function typeIcon(type) {
    const sea = '<rect x="0" y="36" width="64" height="28" fill="#2f78b7"/>';
    const art = {
      mountain: '<path d="M0 52 L14 38 L22 44 L32 12 L42 40 L50 34 L64 52 V64 H0Z" fill="#b98a5e"/><path d="M32 12 L27 28 L32 25 L37 28Z" fill="#fff"/>',
      arc: `${sea}<path d="M30 64 V44 L40 38 L47 22 L54 38 L64 40 V64Z" fill="#b98a5e"/><path d="M0 46 H22 L36 64 H0Z" fill="#44546e"/><circle cx="47" cy="15" r="5" fill="#b9aeb4"/><path d="M45 22 h4 l-1 5 h-2Z" fill="#ff8a3d"/>`,
      island: `${sea}<path d="M0 48 H20 L34 64 H0Z" fill="#44546e"/><path d="M28 64 V50 H36 L44 26 L52 50 H64 V64Z" fill="#6f6a66"/><path d="M40.5 36 L44 26 L47.5 36Z" fill="#6fb35f"/><circle cx="44" cy="18" r="5" fill="#b9aeb4"/>`,
      ridge: `${sea}<path d="M0 50 H20 L30 42 L32 45 L34 42 L44 50 H64 V64 H0Z" fill="#44546e"/><path d="M26 64 L32 44 L38 64Z" fill="#ff8a3d"/><path d="M12 30 l-7 4 l7 4 M52 30 l7 4 l-7 4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
      rift: '<path d="M0 34 H18 L22 42 H27 L29 50 H35 L37 42 H42 L46 34 H64 V64 H0Z" fill="#b98a5e"/><rect x="28" y="46" width="8" height="4" fill="#4aa3df"/><path d="M12 22 l-7 4 l7 4 M52 22 l7 4 l-7 4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
      fault: '<rect x="0" y="0" width="64" height="32" fill="#78b565"/><rect x="0" y="32" width="64" height="32" fill="#6aa659"/><path d="M40 0 V32 M24 32 V64" stroke="#3f8fd0" stroke-width="6"/><path d="M0 32 H64" stroke="#3a2a22" stroke-width="2.5"/><path d="M8 24 h12 l-4 -4 M56 40 h-12 l4 4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    }[type];
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><clipPath id="p-${type}"><circle cx="32" cy="32" r="31"/></clipPath><g clip-path="url(#p-${type})"><rect width="64" height="64" fill="#9fd4ee"/>${art}</g><circle cx="32" cy="32" r="30.5" fill="none" stroke="#0f2033" stroke-width="1"/></svg>`;
  }

  // ---------- 狀態 ----------
  const state = { pair: 'oc', motion: 'push', p: 0, playing: false, touched: false, slips: 0, quakeAcc: 0, announced: false };
  let found = [];
  try { found = JSON.parse(localStorage.getItem('kidsci-plates-dex') || '[]').filter((t) => M.TYPES.includes(t)); } catch { found = []; }
  let freshType = null, dexNote = '';
  const kind = () => M.landform(state.pair, state.motion);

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

  // ---------- 畫布、鏡頭 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, moving = 0;
  const view = { x0: -430, x1: 430, y0: -280, y1: 330 };
  let cam = { s: 1, ox: 0, oy: 0 };
  const viewTarget = () => (state.motion === 'slide' ? { x0: -430, x1: 430, y0: -250, y1: 250 } : { x0: -430, x1: 430, y0: -285, y1: 330 });
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.max(cw / 1500, Math.min(cw / w, ch / h));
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
  function world() {
    const j = shake > 0 ? 6 * Math.min(1, shake * 2) : 0;
    ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j)));
  }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,14,26,.8)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, sx(x), sy(y));
    ctx.fillStyle = color; ctx.fillText(text, sx(x), sy(y));
    world();
  }

  // ---------- 粒子：煙、岩漿、地震的閃光 ----------
  let puffs = [], sparks = [], quakes = [];
  function puff(x, y, o = {}) { if (puffs.length < 160) puffs.push({ x, y, vx: rnd(-10, 10), vy: rnd(-46, -26), r: rnd(7, 12), gr: 13, life: rnd(2, 3.2), age: 0, col: '210,205,212', ...o }); }
  function quake(x, y, big = false) {
    quakes.push({ x, y, age: 0, big });
    tone('sine', big ? 95 : 70, 28, big ? 0.7 : 0.35, big ? 0.5 : 0.16);
    if (big) { burst('lowpass', 420, 60, 1.1, 0.5); if (!reduce) shake = Math.max(shake, 0.5); try { navigator.vibrate?.(120); } catch { /* 沒有震動也沒關係 */ } }
  }
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(sx(x), 70, cw - 70)}px`; el.style.top = `${Math.max(64, sy(y))}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }

  // ---------- 板塊的剖面（世界座標：海平面 y=0，往上是負的） ----------
  const OF = 46, OCR = 26, OL = 70, CT = -22, CCR = 96, LB = 170;
  const COL = { crustA: '#c79a6b', crustB: '#b68655', basalt: '#44546e', basaltHi: '#5b6d8a', litho: '#6d684f', lithoDark: '#58543f', grass: '#6fb35f', rock: '#7d6a5c' };
  function band(top, bottom, x0, x1, fill, step = 8) {
    if (x1 <= x0) return;
    ctx.beginPath();
    for (let x = x0; x < x1; x += step) ctx.lineTo(x, top(x)); ctx.lineTo(x1, top(x1));
    for (let x = x1; x > x0; x -= step) ctx.lineTo(x, bottom(x)); ctx.lineTo(x0, bottom(x0));
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }
  function line(fn, x0, x1, color, width, step = 8) {
    ctx.beginPath(); for (let x = x0; x <= x1; x += step) ctx.lineTo(x, fn(x));
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }
  function tree(x, y, s = 1) { ctx.fillStyle = '#2f6b45'; ctx.beginPath(); ctx.moveTo(x - 5 * s, y); ctx.lineTo(x, y - 15 * s); ctx.lineTo(x + 5 * s, y); ctx.fill(); }
  function house(x, y) { ctx.fillStyle = '#f3e3c8'; ctx.fillRect(x - 6, y - 8, 12, 8); ctx.fillStyle = '#c9523b'; ctx.beginPath(); ctx.moveTo(x - 8, y - 8); ctx.lineTo(x, y - 15); ctx.lineTo(x + 8, y - 8); ctx.fill(); }
  function arrow(x, y, dir, text) {
    // 板塊往哪裡動
    const nudge = moving > 0 ? Math.sin(time * 9) * 5 * dir : 0, len = 54;
    ctx.save(); ctx.translate(x + nudge, y); ctx.scale(dir, 1); ctx.globalAlpha = 0.88;
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-len / 2, -7); ctx.lineTo(len / 2 - 16, -7); ctx.lineTo(len / 2 - 16, -17); ctx.lineTo(len / 2 + 8, 0); ctx.lineTo(len / 2 - 16, 17); ctx.lineTo(len / 2 - 16, 7); ctx.lineTo(-len / 2, 7); ctx.closePath(); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
    if (text) label(text, x, y + 30, { size: 13 });
  }
  function drawSky() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#16467a'); g.addColorStop(0.55, '#6db7e0'); g.addColorStop(1, '#bfe6f5');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (const [x, y, w] of [[-330, -215, 70], [120, -245, 90], [360, -190, 60], [-60, -180, 50]]) {
      const cx = ((x + time * 5 + 700) % 1400) - 700;
      for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 6, 0.7], [0.5, 5, 0.75], [0.1, -8, 0.6]]) { ctx.beginPath(); ctx.ellipse(cx + dx * w, y + dy, w * 0.5 * k, 13 * k, 0, 0, 7); ctx.fill(); }
    }
  }
  function drawDeep(flow) {
    // 會慢慢流動的地函
    const g = ctx.createLinearGradient(0, 60, 0, 520);
    g.addColorStop(0, '#d9662a'); g.addColorStop(0.5, '#b33d1c'); g.addColorStop(1, '#6f1c14');
    ctx.fillStyle = g; ctx.fillRect(-1200, 40, 2400, 900);
    ctx.fillStyle = 'rgba(255,210,140,.16)';
    for (let i = 0; i < 12; i++) {
      const side = i % 2 ? 1 : -1, base = 60 + ((i * 97) % 520), drift = (time * 9 * (moving > 0 ? 2.4 : 1)) % 620;
      const x = side * (flow > 0 ? (base + 620 - drift) % 620 : flow < 0 ? (base + drift) % 620 : base + Math.sin(time * 0.3 + i) * 20);
      ctx.beginPath(); ctx.ellipse(x, 215 + ((i * 53) % 150), 34, 7, 0, 0, 7); ctx.fill();
    }
    // 海水先畫，後面的陸地和海底會把不該有水的地方蓋住
    const w = ctx.createLinearGradient(0, 0, 0, 130);
    w.addColorStop(0, '#4fb0e6'); w.addColorStop(1, '#1f5f9c');
    ctx.fillStyle = w; ctx.fillRect(-1200, 0, 2400, 140);
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); for (let x = -1200; x <= 1200; x += 12) ctx.lineTo(x, 1.5 * Math.sin(x * 0.05 + time * 2)); ctx.stroke();
  }
  const flatTop = (k) => (k === 'c' ? CT : OF), flatCrust = (k) => (k === 'c' ? CT + CCR : OF + OCR), flatLith = (k) => (k === 'c' ? LB : OF + OCR + OL);
  function grassLine(top, x0, x1, limit = -125) {
    ctx.beginPath(); let on = false;
    for (let x = x0; x <= x1; x += 6) { const y = top(x); if (y > limit && y < -2) { on ? ctx.lineTo(x, y + 2) : ctx.moveTo(x, y + 2); on = true; } else on = false; }
    ctx.strokeStyle = COL.grass; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
  }
  function magmaBlobs(x0, y0, x1, y1, n, strength) {
    for (let i = 0; i < n; i++) {
      const f = (time * 0.22 + i / n) % 1, a = Math.sin(f * Math.PI) * strength;
      ctx.globalAlpha = a; ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.arc(mix(x0, x1, f) + Math.sin(f * 9 + i) * 6, mix(y0, y1, f), 5 + (i % 3) * 2, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.arc(mix(x0, x1, f) + Math.sin(f * 9 + i) * 6, mix(y0, y1, f), 2.2, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // 高山：兩塊大陸擠在一起
  function drawMountain(p) {
    const H = p * 215, W = 170 + p * 120, d = p * 130;
    const shape = (u) => Math.max(0, 1 - Math.abs(u)) ** 1.25;
    const rough = (x) => 0.7 + 0.3 * Math.abs(Math.sin(x * 0.083 + 0.6)) * (0.6 + 0.4 * Math.cos(x * 0.21));
    const top = (x) => CT - H * shape(x / W) * rough(x);
    const root = (x) => CT + CCR + 0.55 * H * shape(x / (W * 1.15)) ** 1.4;
    const lith = (x) => LB + 0.3 * H * shape(x / (W * 1.3));
    band(root, lith, -1200, 1200, COL.litho);
    band(top, root, -1200, 0, COL.crustA); band(top, root, 0, 1200, COL.crustB);
    for (const k of [0.25, 0.5, 0.75]) line((x) => mix(top(x), root(x), k) + p * 15 * Math.sin(x * 0.07 + k * 9) * shape(x / W), -700, 700, 'rgba(70,40,20,.28)', 2);
    grassLine(top, -700, 700);
    ctx.save(); ctx.beginPath(); ctx.rect(-700, -600, 1400, 600 - 132); ctx.clip(); band(top, (x) => top(x) + 16, -300, 300, '#ffffff', 4); ctx.restore();
    ctx.strokeStyle = 'rgba(50,25,15,.6)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i <= 8; i++) ctx.lineTo((i % 2 ? 5 : -5) * p, mix(top(0), root(0), i / 8)); ctx.stroke();
    for (const x0 of [-420, -350, -290, -240, -200]) { const x = x0 + d; if (top(x) > -110) tree(x, top(x)); }
    for (const x0 of [420, 360, 300, 250, 205]) { const x = x0 - d; if (top(x) > -110) tree(x, top(x)); }
    house(-320 + d, top(-320 + d)); house(330 - d, top(330 - d));
    arrow(-270, 120, 1, T('大陸板塊', 'Continent')); arrow(270, 120, -1, T('大陸板塊', 'Continent'));
    if (p > 0.45) label(T('高山', 'Mountains'), 0, top(0) - 22, { size: 15 });
    return () => [rnd(-W * 0.6, W * 0.6), rnd(CT + 15, CT + CCR + H * 0.3)];
  }

  // 隱沒：海洋板塊（左）鑽到另一塊下面，長出火山
  function drawSubduction(p, upper) {
    const xt = -70, TD = 28 + p * 46, a = 0.62, Ls = 40 + p * 330, cx = xt - TD / Math.tan(a), xb = xt - 190;
    const pts = [];
    for (let x = -1200; x < xb; x += 20) pts.push([x, OF]);
    for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([(1 - u) ** 2 * xb + 2 * u * (1 - u) * cx + u * u * xt, OF + u * u * TD]); }
    for (let s = 16; s < Ls; s += 16) pts.push([xt + s * Math.cos(a), OF + TD + s * Math.sin(a)]);
    pts.push([xt + Ls * Math.cos(a), OF + TD + Ls * Math.sin(a)]);
    const offset = (dist) => pts.map((q, i) => { const A = pts[Math.max(0, i - 1)], B = pts[Math.min(pts.length - 1, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], n = Math.hypot(dx, dy) || 1; return [q[0] - dy / n * dist, q[1] + dx / n * dist]; });
    const fillBetween = (A, B, fill) => { ctx.beginPath(); A.forEach((q) => ctx.lineTo(q[0], q[1])); [...B].reverse().forEach((q) => ctx.lineTo(q[0], q[1])); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
    const end = pts[pts.length - 1], isC = upper === 'c';
    // 上面那塊板塊：只畫在隱沒板塊的上方
    const xv = xt + 125, Hv = Math.max(0, (p - 0.3) / 0.7) * (isC ? 104 : 128);
    const base = flatTop(upper), slope = isC ? 80 : 56;
    const top = (x) => (x < xt + slope ? mix(OF + TD, base, smooth((x - xt) / slope)) : base) - Hv * bump((x - xv) / (isC ? 98 : 84)) - (isC ? 0.3 * Hv * bump((x - xv - 95) / 60) + 6 * p * bump((x - xt - 95) / 40) : 0);
    const crust = (x) => Math.max(top(x) + 4, flatCrust(upper) + 0.25 * Hv * bump((x - xv) / 150));
    ctx.save();
    ctx.beginPath(); ctx.moveTo(xt - 2, -900); ctx.lineTo(1300, -900); ctx.lineTo(1300, 900); ctx.lineTo(end[0], 900);
    for (let i = pts.length - 1; i >= 0 && pts[i][0] >= xt - 1; i--) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); ctx.clip();
    band(crust, () => flatLith(upper), xt - 4, 1200, COL.litho);
    band(top, crust, xt - 4, 1200, isC ? COL.crustB : COL.basalt);
    if (isC) { for (const k of [0.35, 0.65]) line((x) => mix(top(x), crust(x), k), xt + 60, 900, 'rgba(70,40,20,.25)', 2); }
    if (Hv > 4) band(top, (x) => top(x) + Math.min(26, Hv * 0.32) * bump((x - xv) / 34), xv - 36, xv + 36, COL.rock, 3);
    ctx.restore();
    if (isC) { grassLine(top, xt + slope - 6, 900, -70); for (const x of [xt + 240, xt + 300, xt + 345, xt + 420]) if (top(x) > -60) tree(x, top(x)); house(xt + 275, top(xt + 275)); }
    else if (top(xv) < -4) { ctx.save(); ctx.beginPath(); ctx.rect(xv - 80, -400, 160, 400 - 3); ctx.clip(); band(top, (x) => top(x) + 9, xv - 70, xv + 70, COL.grass, 4); ctx.restore(); }
    // 往下鑽的海洋板塊
    fillBetween(offset(OCR), offset(OCR + OL), COL.lithoDark);
    fillBetween(pts, offset(OCR), COL.basalt);
    ctx.strokeStyle = COL.basaltHi; ctx.lineWidth = 2.5; ctx.beginPath(); pts.forEach((q) => ctx.lineTo(q[0], q[1])); ctx.stroke();
    // 海底的記號跟著板塊一起往海溝走
    const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const at = (s) => { let i = 1; while (i < len.length - 1 && len[i] < s) i++; const f = (s - len[i - 1]) / (len[i] - len[i - 1] || 1); return [mix(pts[i - 1][0], pts[i][0], f), mix(pts[i - 1][1], pts[i][1], f), Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])]; };
    const trenchS = len[pts.findIndex((q) => q[0] >= xt - 0.01)];
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 2;
    for (let i = -16; i < 12; i++) { const s = trenchS + i * 46 + (p * 330) % 46 - 46; if (s < 40 || s > len[len.length - 1] - 4) continue; const [x, y, an] = at(s); ctx.beginPath(); ctx.moveTo(x - Math.sin(an) * 3, y + Math.cos(an) * 3); ctx.lineTo(x - Math.sin(an) * (OCR - 3), y + Math.cos(an) * (OCR - 3)); ctx.stroke(); }
    const mount = trenchS - 300 + p * 330;
    if (mount < trenchS + 40) { const [x, y, an] = at(mount); ctx.save(); ctx.translate(x, y); ctx.rotate(an); ctx.fillStyle = COL.basaltHi; ctx.beginPath(); ctx.moveTo(-20, 1); ctx.quadraticCurveTo(0, -24, 20, 1); ctx.fill(); ctx.restore(); }
    // 岩漿從很深的地方往上冒，火山才開始長
    const srcY = OF + TD + (xv - xt) * Math.tan(a);
    if (end[0] > xv - 10) {
      const k = clamp((p - 0.3) / 0.15, 0, 1);
      ctx.fillStyle = `rgba(255,150,60,${0.5 * k})`; ctx.beginPath(); ctx.ellipse(xv - 6, srcY - 14, 26, 14, 0, 0, 7); ctx.fill();
      magmaBlobs(xv - 8, srcY - 16, xv, top(xv) + 8, 6, k);
      if (Hv > 20) { ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(xv, top(xv) + 3, 7, 3, 0, 0, 7); ctx.fill(); }
      if (p > 0.55 && Math.random() < 0.16) puff(xv + rnd(-4, 4), top(xv) - 2);
      if (p > 0.75 && Math.random() < 0.05) sparks.push({ x: xv, y: top(xv), vx: rnd(-40, 40), vy: rnd(-150, -80), age: 0 });
    }
    arrow(-290, OF + OCR + 36, 1, T('海洋板塊', 'Ocean plate')); arrow(300, isC ? 120 : 108, -1, isC ? T('大陸板塊', 'Continent') : T('海洋板塊', 'Ocean plate'));
    if (p > 0.2) label(T('海溝', 'Trench'), xt - 4, OF + TD - 30 - TD * 0.5, { size: 14 });
    if (Hv > 60) label(isC ? T('火山', 'Volcanoes') : T('火山島', 'Volcanic island'), xv, top(xv) - 40, { size: 15 });
    return () => { const [x, y] = at(rnd(trenchS + 10, len[len.length - 1])); return [x + rnd(-6, 6), y - rnd(2, 10)]; };
  }

  // 中洋脊：拉開以後長出新的海底
  function drawRidge(p, left, right) {
    const d = p * 175;
    const axis = (x) => 30 * Math.exp(-Math.abs(x) / 75) - 8 * Math.exp(-((x / 9) ** 2));
    const topO = (x) => OF - axis(x);
    const lithB = (x) => OF + OCR + OL - 60 * Math.exp(-Math.abs(x) / (45 + d * 0.55));
    ctx.fillStyle = '#d9662a'; ctx.fillRect(-1200, 52, 2400, 100);
    // 岩漿從下面湧上來
    const plume = ctx.createLinearGradient(0, 300, 0, 60);
    plume.addColorStop(0, 'rgba(255,170,70,0)'); plume.addColorStop(1, 'rgba(255,190,90,.75)');
    ctx.fillStyle = plume; ctx.beginPath(); ctx.moveTo(-90, 320); ctx.quadraticCurveTo(-20, 180, -12, 62); ctx.lineTo(12, 62); ctx.quadraticCurveTo(20, 180, 90, 320); ctx.fill();
    const side = (dir, k) => {
      const X0 = dir < 0 ? -1200 : d, X1 = dir < 0 ? -d : 1200;
      if (k === 'o') { band((x) => topO(x) + OCR, lithB, X0, X1, COL.litho); band(topO, (x) => topO(x) + OCR, X0, X1, COL.basalt); return; }
      const edge = (x) => smooth((Math.abs(x) - d) / 60);
      const top = (x) => mix(topO(x), CT, edge(x)), crust = (x) => mix(topO(x) + OCR, CT + CCR, edge(x)), lith = (x) => mix(lithB(x), LB, edge(x));
      band(crust, lith, X0, X1, COL.litho); band(top, crust, X0, X1, dir < 0 ? COL.crustA : COL.crustB);
      grassLine(top, Math.min(X0, X1), Math.max(X0, X1), -100);
      for (const off of [120, 170, 235, 300]) tree(dir * (d + off), top(dir * (d + off)));
      house(dir * (d + 200), CT);
    };
    side(-1, left); side(1, right);
    // 新的海底：中間最熱、最年輕，往兩邊越來越老
    if (d > 1) {
      band((x) => topO(x) + OCR, lithB, -d, d, COL.litho);
      for (let k = 0; k * 22 < d; k++) {
        const col = ['#ffb04a', '#e8733a', '#b0564a', '#84566a'][k] || (k % 2 ? '#6d6792' : '#585a84');
        for (const dir of [-1, 1]) { const a0 = k * 22, a1 = Math.min(d, a0 + 22.5); band(topO, (x) => topO(x) + OCR, dir < 0 ? -a1 : a0, dir < 0 ? -a0 : a1, col, 4); }
      }
      if (Math.random() < 0.2) puff(rnd(-6, 6), topO(0) - 2, { r: 2.5, gr: 2, vy: rnd(-40, -25), life: 1.6, col: '255,255,255' });
    }
    ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.ellipse(0, topO(0) + OCR + 10, 22 + p * 10, 12, 0, 0, 7); ctx.fill();
    magmaBlobs(0, 250, 0, topO(0) + OCR + 14, 5, 0.9);
    for (const dir of [-1, 1]) for (const off of [70, 150, 250]) { const x = dir * (d + off); if ((dir < 0 ? left : right) === 'o') { ctx.fillStyle = COL.basaltHi; ctx.beginPath(); ctx.ellipse(x, topO(x), 9, 4, 0, Math.PI, 0); ctx.fill(); } }
    arrow(-300, 110, -1, left === 'c' ? T('大陸板塊', 'Continent') : T('海洋板塊', 'Ocean plate')); arrow(300, 110, 1, right === 'c' ? T('大陸板塊', 'Continent') : T('海洋板塊', 'Ocean plate'));
    if (p > 0.2) label(T('中洋脊', 'Ridge'), 0, topO(0) - 24, { size: 14 });
    if (p > 0.5) label(T('新的海底', 'New seafloor'), 0, OF + OCR + 44, { size: 13, color: '#fff3d6' });
    return () => [rnd(-28, 28), OF + rnd(0, 34)];
  }

  // 大裂谷：大陸被拉開
  function drawRift(p) {
    const d = p * 150, V = p * 84, w1 = 26 + d * 0.35, w2 = w1 + 34 + d * 0.25, w3 = w2 + 34 + d * 0.2, xv = -(w3 + 78), hv = p * 58;
    const step = (a, w) => 1 - smooth((a - w + 4) / 8);
    const drop = (x) => { const a = Math.abs(x); return 0.38 * step(a, w1) + 0.34 * step(a, w2) + 0.28 * step(a, w3); };
    const top = (x) => CT + V * drop(x) - p * 13 * bump((Math.abs(x) - w3 - 55) / 70) - hv * bump((x - xv) / 42);
    const crust = (x) => Math.max(top(x) + 12, CT + CCR - p * 62 * Math.exp(-((x / (80 + d)) ** 2)));
    const lith = (x) => Math.max(crust(x) + 10, LB - p * 108 * Math.exp(-((x / (70 + d * 0.9)) ** 2)));
    ctx.fillStyle = '#d9662a'; ctx.fillRect(-1200, 0, 2400, 150);
    const plume = ctx.createLinearGradient(0, 320, 0, 70);
    plume.addColorStop(0, 'rgba(255,170,70,0)'); plume.addColorStop(1, `rgba(255,190,90,${0.7 * p})`);
    ctx.fillStyle = plume; ctx.beginPath(); ctx.moveTo(-110, 330); ctx.quadraticCurveTo(-30, 190, -18, 70); ctx.lineTo(18, 70); ctx.quadraticCurveTo(30, 190, 110, 330); ctx.fill();
    band(crust, lith, -1200, 1200, COL.litho);
    band(top, crust, -1200, 0, COL.crustA); band(top, crust, 0, 1200, COL.crustB);
    for (const k of [0.3, 0.6]) line((x) => mix(top(x), crust(x), k), -700, 700, 'rgba(70,40,20,.25)', 2, 4);
    ctx.strokeStyle = 'rgba(50,25,15,.55)'; ctx.lineWidth = 2;
    if (p > 0.05) for (const w of [w1, w2, w3]) for (const dir of [-1, 1]) { ctx.beginPath(); ctx.moveTo(dir * w, top(dir * (w + 6)) - 2); ctx.lineTo(dir * (w - 16), crust(dir * w)); ctx.stroke(); }
    const sea = Math.max(0, (p - 0.8) / 0.2);
    if (sea > 0) band(top, (x) => top(x) + 16, -sea * 30, sea * 30, '#ff9a4a', 3);
    if (p > 0.32) { const fill = clamp((p - 0.32) / 0.3, 0, 1), yl = CT + V - V * 0.3 * fill; band(() => yl, top, -w1 - 2, w1 + 2, '#4aa3df', 3); line((x) => yl + Math.sin(x * 0.3 + time * 2) * 0.6, -w1 + 2, w1 - 2, 'rgba(255,255,255,.8)', 1.5, 3); }
    grassLine(top, -700, 700, -200);
    if (hv > 6) band(top, (x) => top(x) + hv * 0.4 * bump((x - xv) / 22), xv - 24, xv + 24, COL.rock, 3);
    if (p > 0.55 && Math.random() < 0.12) puff(xv + rnd(-3, 3), top(xv) - 2);
    for (const off of [120, 170, 240, 320]) { for (const dir of [-1, 1]) { const x = dir * (w3 + off) + (dir < 0 ? -30 : 0); if (Math.abs(x - xv) > 50) tree(x, top(x)); } }
    house(w3 + 205, top(w3 + 205)); house(-(w3 + 250), top(-(w3 + 250)));
    magmaBlobs(0, 260, 0, crust(0) + 6, 5, p);
    arrow(-300, 125, -1, T('大陸板塊', 'Continent')); arrow(300, 125, 1, T('大陸板塊', 'Continent'));
    if (p > 0.3) label(T('裂谷', 'Rift valley'), 0, CT - 26, { size: 15 });
    return () => { const dir = Math.random() < 0.5 ? -1 : 1; return [dir * rnd(w1 * 0.6, w3), CT + V * 0.5 + rnd(10, 50)]; };
  }

  // 斷層：從天上往下看，兩塊板塊擦肩而過
  function drawFault(p) {
    const d = M.stickSlip(p).offset * 170, kinds = { cc: ['c', 'c'], oc: ['o', 'c'], oo: ['o', 'o'] }[state.pair];
    screen(); ctx.fillStyle = '#2b6ca3'; ctx.fillRect(0, 0, cw, ch); world();
    const half = (sign, k, shift) => {
      ctx.save(); ctx.beginPath(); ctx.rect(-1300, sign < 0 ? -700 : 0, 2600, 700); ctx.clip(); ctx.translate(shift, 0);
      if (k === 'c') {
        ctx.fillStyle = sign < 0 ? '#7dba69' : '#70ad5c'; ctx.fillRect(-1300, -700, 2600, 1400);
        for (let i = -12; i < 12; i++) { ctx.fillStyle = ['#8cc674', '#69a556', '#d9cf7a', '#7fb868'][(i + 24) % 4]; ctx.fillRect(i * 110 + 12, sign < 0 ? -205 + ((i * 37) % 60) : 40 + ((i * 53) % 70), 70, 56); }
        const river = (y) => -150 + 22 * Math.sin(y * 0.028);
        for (const [w, col] of [[20, '#3f8fd0'], [8, '#8fd0f5']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.beginPath(); for (let y = -320; y <= 320; y += 10) ctx.lineTo(river(y), y); ctx.stroke(); }
        ctx.strokeStyle = '#70757d'; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(140, -320); ctx.lineTo(140, 320); ctx.stroke();
        ctx.strokeStyle = '#f4f1e4'; ctx.lineWidth = 2.5; ctx.setLineDash([12, 12]); ctx.beginPath(); ctx.moveTo(140, -320); ctx.lineTo(140, 320); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#e24b3b'; ctx.fillRect(134, sign * 70 - 8, 9, 16);
        for (const [x, y] of [[-300, 110], [-262, 150], [-40, 90], [-10, 150], [20, 110], [270, 95], [310, 150], [-330, 190], [250, 185]]) { ctx.fillStyle = '#2f6b45'; ctx.beginPath(); ctx.arc(x, sign * y, 11, 0, 7); ctx.fill(); ctx.fillStyle = '#3f8757'; ctx.beginPath(); ctx.arc(x - 3, sign * y - 3, 6, 0, 7); ctx.fill(); }
        for (const [x, y] of [[60, 60], [-230, 70], [330, 60]]) { ctx.fillStyle = '#f3e3c8'; ctx.fillRect(x - 9, sign * y - 9, 18, 18); ctx.fillStyle = '#c9523b'; ctx.fillRect(x - 9, sign * y - 9, 18, 8); }
      } else {
        const g = ctx.createLinearGradient(0, -260, 0, 260); g.addColorStop(0, '#2f78b7'); g.addColorStop(1, '#245f97');
        ctx.fillStyle = g; ctx.fillRect(-1300, -700, 2600, 1400);
        for (let i = -9; i <= 9; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,20,60,.1)'; ctx.fillRect(40 + i * 44 - 22, -700, 44, 1400); }
        for (const [w, col] of [[30, 'rgba(255,170,90,.35)'], [9, '#ff8a3d'], [3, '#ffe08a']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(40, -700); ctx.lineTo(40, 700); ctx.stroke(); }
      }
      ctx.restore();
    };
    half(-1, kinds[0], d); half(1, kinds[1], -d);
    // 斷層線
    ctx.strokeStyle = 'rgba(40,28,22,.35)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-1300, 0); ctx.lineTo(1300, 0); ctx.stroke();
    ctx.strokeStyle = '#2f221c'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = -1300; x <= 1300; x += 14) ctx.lineTo(x, Math.sin(x * 0.9) * 2.4); ctx.stroke();
    arrow(-250, -150, 1, kinds[0] === 'c' ? T('大陸板塊', 'Continent') : T('海洋板塊', 'Ocean plate')); arrow(250, 160, -1, kinds[1] === 'c' ? T('大陸板塊', 'Continent') : T('海洋板塊', 'Ocean plate'));
    label(T('斷層', 'Fault'), 330, -16, { size: 14 });
    if (kinds.includes('c') && p > 0.2) label(T('河流和馬路被拉歪了', 'River and road pulled out of line'), 0, kinds[0] === 'c' ? -30 : 30, { size: 12.5 });
    if (kinds.includes('o')) label(T('中洋脊', 'Ridge'), 40 + (kinds[0] === 'o' ? d : -d) + 44, kinds[0] === 'o' ? -200 : 205, { size: 12.5 });
    return () => [rnd(-300, 300), 0];
  }

  let quakeAt = () => [0, 0];
  function drawScene() {
    const p = state.p, type = kind();
    if (state.motion === 'slide') quakeAt = drawFault(p);
    else {
      drawSky(); drawDeep(state.motion === 'push' ? 1 : -1);
      quakeAt = type === 'mountain' ? drawMountain(p) : type === 'rift' ? drawRift(p) : type === 'ridge' ? drawRidge(p, state.pair === 'cc' ? 'c' : 'o', state.pair === 'oc' ? 'c' : 'o') : drawSubduction(p, type === 'arc' ? 'c' : 'o');
      if (cam.s * 520 < ch - cam.oy + 40) label(T('會慢慢流動的地函', 'Slowly flowing mantle'), 0, 268, { size: 12.5, color: '#ffe6c4', outline: 'rgba(90,20,10,.6)' });
    }
    // 煙和岩漿
    for (const q of puffs) { const f = q.age / q.life; ctx.fillStyle = `rgba(${q.col},${0.75 * Math.min(1, q.age * 5) * (1 - f)})`; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 7); ctx.fill(); }
    for (const q of sparks) { ctx.fillStyle = q.age < 0.4 ? '#fff0b0' : '#ff8a3d'; ctx.beginPath(); ctx.arc(q.x, q.y, 2.6, 0, 7); ctx.fill(); }
    // 地震：一圈一圈往外擴
    for (const q of quakes) {
      const f = q.age / (q.big ? 1.3 : 0.9), R = (q.big ? 120 : 48) * f;
      for (const k of [1, 0.6]) { ctx.strokeStyle = `rgba(255,255,255,${(1 - f) * 0.9})`; ctx.lineWidth = q.big ? 4 : 2.5; ctx.beginPath(); ctx.arc(q.x, q.y, R * k + 3, 0, 7); ctx.stroke(); }
      ctx.fillStyle = `rgba(255,220,90,${1 - f})`; ctx.beginPath();
      for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, rr = i % 2 ? 4 : (q.big ? 15 : 10); ctx.lineTo(q.x + Math.cos(an) * rr, q.y + Math.sin(an) * rr); }
      ctx.fill();
    }
    // 還沒動過：提示可以用手指推
    if (!state.touched && state.p === 0) {
      const t = (time * 0.8) % 1;
      ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '44px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const dir of [-1, 1]) {
        if (state.motion === 'slide') ctx.fillText('👆', dir * (t * 130 - 65) * -1, dir * 95);
        else ctx.fillText('👆', dir * (state.motion === 'push' ? 215 - t * 75 : 140 + t * 75), -66);
      }
      ctx.globalAlpha = 1;
    }
    screen();
  }

  // ---------- 每一格：更新 ----------
  function step(dt) {
    const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 5);
    for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
    fit();
    shake = Math.max(0, shake - dt); moving = Math.max(0, moving - dt);
    if (moving <= 0 && audio.roar && !state.playing) stopRoar();
    if (state.playing) { setProgress(state.p + dt / 9); if (state.p >= 1) { state.playing = false; update(); } }
    for (const q of puffs) { q.age += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.gr * dt; }
    puffs = puffs.filter((q) => q.age < q.life);
    for (const q of sparks) { q.age += dt; q.vy += 380 * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
    sparks = sparks.filter((q) => q.age < 1.4);
    for (const q of quakes) q.age += dt;
    quakes = quakes.filter((q) => q.age < (q.big ? 1.3 : 0.9));
  }

  function setProgress(next) {
    const before = state.p; state.p = clamp(next, 0, 1);
    const dp = state.p - before; if (!dp) return;
    state.touched = true; moving = 0.25;
    setRoar(0.1, state.motion === 'slide' ? 150 : 110, 0.2);
    if (dp > 0) {
      if (state.motion === 'slide') {
        const { count } = M.stickSlip(state.p);
        if (count > state.slips) { state.slips = count; const [x, y] = quakeAt(); quake(x, y, true); floatText(T('地震！', 'Earthquake!'), x, y - 70); }
      } else {
        state.quakeAcc += dp;
        while (state.quakeAcc >= 0.1) { state.quakeAcc -= 0.1; const [x, y] = quakeAt(); quake(x, y, Math.random() < 0.18); }
      }
      if (state.p >= 0.6 && !state.announced) {
        state.announced = true; const t = kind();
        if (!found.includes(t)) { found.push(t); freshType = t; ding(); try { localStorage.setItem('kidsci-plates-dex', JSON.stringify(found)); } catch { /* 存不了也沒關係 */ } }
      }
    } else state.slips = M.stickSlip(state.p).count;
    update();
  }
  function restart() { Object.assign(state, { p: 0, playing: false, slips: 0, quakeAcc: 0, announced: false }); puffs = []; sparks = []; quakes = []; freshType = null; stopRoar(); }
  function choose(key, value) { if (state[key] === value) return; state[key] = value; pop(key === 'pair' ? 520 : 400, 0.08); restart(); renderPanel(); }

  // ---------- 版面 ----------
  function talkText() {
    const t = kind(), info = TYPE[t];
    if (state.p >= 0.6) return L(info.why);
    if (state.p > 0.03) return t === 'fault' && state.slips ? T('滑動了！每一次突然滑動就是一次<b>地震</b>。再推推看！', 'It slipped! Every sudden slip is an <b>earthquake</b>. Keep going!') : L(info.mid);
    if (found.length >= M.TYPES.length) return T('六種地形都被你找到了，你是<b>板塊小專家</b>！還可以倒退時間再看一次。', 'You found all six landforms. You are a <b>plate expert</b>! You can also wind time back and watch again.');
    return T('選好兩塊板塊和動法，然後<b>用手指在畫面上推推看</b>，或按下面的按鈕讓板塊動起來！', 'Pick two plates and a motion, then <b>push them on the picture with your finger</b>, or press the button below to set them moving!');
  }
  const recipeText = (type) => M.recipesFor(type).map((r) => `${L(PAIR[r.pair].name)} ＋ ${L(MOTION[r.motion].name)}`).join(T('、', ', '));
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    panel.innerHTML = `
      <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
      <fieldset class="pick"><legend><i>1</i>${T('選兩塊板塊', 'Pick two plates')}</legend><div class="row">${M.PAIRS.map((k) => `<button type="button" data-pair="${k}" aria-pressed="${state.pair === k}"><span class="ico">${PAIR[k].ico}</span>${L(PAIR[k].name)}</button>`).join('')}</div></fieldset>
      <fieldset class="pick"><legend><i>2</i>${T('讓它們怎麼動', 'How should they move')}</legend><div class="row">${M.MOTIONS.map((k) => `<button type="button" data-motion="${k}" aria-pressed="${state.motion === k}"><span class="ico">${MOTION[k].ico}</span>${L(MOTION[k].name)}</button>`).join('')}</div></fieldset>
      <div class="meters">
        <div class="meter"><span>${T('時間過了', 'Time passed')}</span><b id="m-time"></b></div>
        <div class="meter"><span>${T('板塊移動了', 'Plates moved')}</span><b id="m-dist"></b></div>
      </div>
      <div class="slider"><label for="time">${T('拉這裡可以讓時間前進或倒退。板塊每年只動 5 公分，跟指甲長得差不多快！', 'Drag here to move time forward or back. Plates move only about 5 cm a year, about as fast as fingernails grow!')}</label>
        <input type="range" id="time" min="0" max="1" step="0.005"></div>
      <button class="cta" id="go" type="button"></button>
      <div id="result"></div>
      <div class="dex"><h3>${T('地形圖鑑', 'Landform album')}<span id="dex-count"></span></h3>
        <div class="row six">${M.TYPES.map((t) => `<button type="button" data-dex="${t}">${typeIcon(t)}<span></span></button>`).join('')}</div>
        <p class="dex-hint" id="dex-hint" aria-live="polite">${dexNote}</p></div>`;
    panel.querySelectorAll('[data-pair]').forEach((b) => { b.onclick = () => choose('pair', b.dataset.pair); });
    panel.querySelectorAll('[data-motion]').forEach((b) => { b.onclick = () => choose('motion', b.dataset.motion); });
    panel.querySelectorAll('[data-dex]').forEach((b) => { b.onclick = () => { const t = b.dataset.dex; dexNote = found.includes(t) ? `${L(TYPE[t].name)}：${recipeText(t)}` : L(TYPE[t].hint); $('#dex-hint').textContent = dexNote; }; });
    $('#time').oninput = (e) => { ac(); state.playing = false; setProgress(Number(e.target.value)); };
    $('#go').onclick = () => { ac(); if (state.p >= 1) restart(); state.playing = !state.playing; update(); };
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    update();
  }
  let shownResult = '';
  function update() {
    if (!$('#m-time')) return;
    const myr = M.years(state.p), t = kind(), info = TYPE[t], done = state.p >= 0.6;
    $('#m-time').innerHTML = `${myr.toFixed(1)} <small>${T('百萬年', 'million years')}</small>`;
    $('#m-dist').innerHTML = `${Math.round(M.distanceKm(myr))} <small>${T('公里', 'km')}</small>`;
    const slider = $('#time');
    if (document.activeElement !== slider) slider.value = state.p;
    slider.setAttribute('aria-valuetext', T(`${myr.toFixed(1)} 百萬年`, `${myr.toFixed(1)} million years`));
    $('#go').textContent = state.playing ? T('⏸ 暫停', '⏸ Pause') : state.p >= 1 ? T('⟲ 從頭再看一次', '⟲ Watch again') : `▶ ${L(MOTION[state.motion].hold)}`;
    const talk = talkText(); if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const key = done ? `${t}|${lang}|${freshType === t}` : '';
    if (key !== shownResult) {
      shownResult = key;
      $('#result').innerHTML = done ? `<div class="result"><div class="head">${typeIcon(t)}<h3>${L(info.name)}${freshType === t ? `<span class="new">${T('新發現！', 'New!')}</span>` : ''}<small>${L(info.sci)}</small></h3></div><p class="real">📍 ${L(info.real)}</p></div>` : '';
      const banner = $('#banner'); banner.hidden = !done;
      if (done) banner.innerHTML = `${typeIcon(t)}<b>${L(info.name)}</b>${freshType === t ? `<i>${T('新發現！', 'New!')}</i>` : ''}`;
    }
    $('#dex-count').textContent = `${found.length} / ${M.TYPES.length}`;
    document.querySelectorAll('[data-dex]').forEach((b) => {
      const got = found.includes(b.dataset.dex);
      b.className = `${got ? 'got' : 'locked'}${freshType === b.dataset.dex ? ' fresh' : ''}`;
      b.querySelector('span').textContent = got ? L(TYPE[b.dataset.dex].name) : '？';
      b.setAttribute('aria-label', got ? L(TYPE[b.dataset.dex].name) : T('還沒找到的地形', 'Landform not found yet'));
    });
    canvas?.setAttribute('aria-label', T(`${L(PAIR[state.pair].name)}，${L(MOTION[state.motion].name)}，過了 ${myr.toFixed(1)} 百萬年。${done ? `形成了${L(info.name)}。` : ''}`, `${L(PAIR[state.pair].name)}, ${L(MOTION[state.motion].name)}, after ${myr.toFixed(1)} million years. ${done ? `It formed: ${L(info.name)}.` : ''}`));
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('地球大拼圖', "Earth's big puzzle")}</p>
          <h1>${T('推一推板塊，<em>山</em>就長出來', 'Push the plates and grow a <em>mountain</em>')}</h1>
          <p class="sub">${T('地球表面是一塊塊會動的大拼圖。推擠、拉開、擦肩而過，會發生什麼事？', "Earth's surface is a puzzle of moving plates. What happens when they push, pull or slide past?")}</p>
        </section>
        <div class="lab">
          <section class="stage" aria-label="${T('板塊', 'Plates')}">
            <canvas id="scene" role="img"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div id="banner" aria-hidden="true" hidden></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('板塊有三種動法', 'Plates move in three ways')}</h2>
          <div class="steps">
            <article><div class="ico">➡️⬅️</div><h3>${T('互相推擠', 'Pushing together')}</h3><p>${T('兩塊板塊撞在一起。重的往下鑽，變成海溝和火山；一樣輕的就擠成高山。', 'Two plates run into each other. A heavy one dives down to make a trench and volcanoes. Two light ones crumple into high mountains.')}</p></article>
            <article><div class="ico">⬅️➡️</div><h3>${T('互相告別', 'Pulling apart')}</h3><p>${T('兩塊板塊越離越遠，岩漿從裂縫冒上來。在海底會長出新的海底，在大陸會裂出大裂谷。', 'Two plates drift apart and magma rises into the gap. Under the sea it makes new seafloor. On land it splits open a great rift.')}</p></article>
            <article><div class="ico">⬆️⬇️</div><h3>${T('擦肩而過', 'Sliding past')}</h3><p>${T('兩塊板塊貼著對方滑過去。它們常常卡住，突然滑動的那一下，就是地震。', 'Two plates scrape past each other. They often get stuck, and the moment they suddenly slip is an earthquake.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：板塊怎麼互進、告別和擦肩而過。', 'This experiment game goes with this episode of Science Good Listen: how plates meet, part and slide past each other.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的火山島聽故事', 'Listen on Volcano Island')}</a><a class="link-btn alt" href="../gasrise/">${T('再玩：火山為什麼會爆炸？', 'Next: why do volcanoes explode?')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); shownResult = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    bindDrag();
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  // 用手指推：左右拖。推擠是往中間推，拉開是往外拉，擦肩是上半往右、下半往左。上下滑還是可以捲動頁面。
  function bindDrag() {
    let drag = null;
    canvas.onpointerdown = (ev) => {
      const r = canvas.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
      const sign = state.motion === 'slide' ? (y < sy(0) ? 1 : -1) : (x < sx(0) ? 1 : -1) * (state.motion === 'push' ? 1 : -1);
      drag = { x: ev.clientX, sign, id: ev.pointerId }; state.playing = false; ac();
      try { canvas.setPointerCapture(ev.pointerId); } catch { /* 沒關係 */ }
    };
    canvas.onpointermove = (ev) => {
      if (!drag || ev.pointerId !== drag.id) return;
      const dx = ev.clientX - drag.x; drag.x = ev.clientX;
      setProgress(state.p + (dx * drag.sign) / Math.max(220, cw * 0.62));
    };
    canvas.onpointerup = canvas.onpointercancel = () => { drag = null; };
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) { step(dt); drawScene(); }
    requestAnimationFrame(frame);
  }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__plates = { state, setProgress, choose, restart, get found() { return found; }, get cam() { return cam; } };
})();
