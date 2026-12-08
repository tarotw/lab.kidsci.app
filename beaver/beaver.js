'use strict';
// 河狸：蓋水壩（把家門藏到水面下）和河狸的家（切開工寮做四個選擇）。規則和數字來自 beaver-model.js。
(() => {
  const C = window.CONFIG, M = window.BeaverModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'dam';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- 文字：工寮的四個選擇、五種結局 ----------
  const CHOICE = [
    { k: 'door', ico: '🚪', name: ['入口', 'Door'], short: ['入口', 'Door'], opts: [{ v: 'above', t: ['水面上', 'Above water'] }, { v: 'under', t: ['水面下', 'Under water'] }],
      say: { above: ['入口開在<b>水面上</b>，走路就能進門，很方便……可是誰都走得進來喔。', 'The door is <b>above the water</b>. Easy to walk in… but anyone can walk in.'], under: ['入口改到<b>水面下</b>了。想進門得先潛水，河狸一下子就游進來。', 'The door is now <b>under water</b>. You have to dive to get in, which is easy for a beaver.'] } },
    { k: 'bed', ico: '🛏️', name: ['睡覺的房間', 'Sleeping room'], short: ['房間', 'Room'], opts: [{ v: 'low', t: ['水面下', 'Below water'] }, { v: 'high', t: ['水面上', 'Above water'] }],
      say: { low: ['房間在<b>水面下</b>。水會順著通道流進來……', 'The room is <b>below the waterline</b>. Water will run in along the tunnel…'], high: ['房間搬到<b>水面上</b>，再鋪上咬碎的木屑，乾乾爽爽。', 'The room is now <b>above the water</b>, with a floor of shredded wood. Nice and dry.'] } },
    { k: 'vent', ico: '💨', name: ['屋頂通風口', 'Roof air vent'], short: ['通風口', 'Vent'], opts: [{ v: false, t: ['全部封死', 'Sealed shut'] }, { v: true, t: ['留一個', 'Leave one'] }],
      say: { false: ['屋頂<b>全部封死</b>。風吹不進來，可是空氣也進不來。', 'The roof is <b>sealed shut</b>. No wind gets in, but no air either.'], true: ['屋頂留了一個<b>通風口</b>，新鮮空氣可以從樹枝的縫進來。', 'There is now an <b>air vent</b> in the roof, so fresh air can slip in between the sticks.'] } },
    { k: 'mud', ico: '🟤', name: ['外牆', 'Outer wall'], short: ['外牆', 'Wall'], opts: [{ v: false, t: ['只有樹枝', 'Bare sticks'] }, { v: true, t: ['塗滿泥巴', 'Mud coat'] }],
      say: { false: ['外牆只有<b>樹枝</b>，鬆鬆的，風會鑽進來。', 'The wall is <b>only sticks</b>: loose, and the wind blows through.'], true: ['外牆<b>塗滿泥巴</b>，縫都補起來了。冬天一結冰，就會變成硬殼。', 'The wall is <b>plastered with mud</b> and every gap is filled. When it freezes in winter it becomes a hard shell.'] } },
  ];
  const END = {
    wet: { ico: '💦', name: ['濕答答的床', 'A soggy bed'],
      story: ['房間蓋在水面下，水順著通道一路灌進來。河狸一家泡在水裡發抖，根本沒辦法睡覺。', 'The room is below the waterline, so water pours in along the tunnel. The beaver family sits shivering in the water and cannot sleep at all.'],
      fact: ['真的工寮，睡覺的房間一定蓋在水面之上，地上還鋪著咬碎的木屑和乾草，保持乾爽。', 'In a real lodge the sleeping room is always above the water, with a floor of shredded wood and dry grass to keep it dry.'] },
    wolf: { ico: '🐺', name: ['狼走進來了', 'The wolf walks in'],
      story: ['入口開在水面上。晚上大野狼順著味道，直接走進門來，河狸一家嚇得跳進水裡逃走。', 'The door is above the water. At night the wolf follows its nose and walks straight in, and the beaver family leaps into the water to escape.'],
      fact: ['河狸在陸地上走得很慢，在水裡卻又快又靈活。所以牠把門藏在水面下，想進門得先潛水。', 'A beaver is slow on land but fast and nimble in water. So it hides its door under water, and anyone coming in has to dive first.'] },
    dig: { ico: '❄️', name: ['牆被挖開了', 'The wall is dug open'],
      story: ['冬天池塘結冰，狼踩著冰走到工寮旁邊。外牆只有鬆鬆的樹枝，沒幾下就被挖出一個洞。', 'In winter the pond freezes and the wolf walks across the ice to the lodge. The wall is only loose sticks, and it soon digs a hole.'],
      fact: ['天氣變冷以前，河狸會在工寮外面塗上一層泥巴。泥巴結冰以後變成硬殼，又擋風又很難挖開。', 'Before the cold comes, beavers plaster the outside of the lodge with mud. When the mud freezes it becomes a hard shell that keeps out the wind and is very hard to dig through.'] },
    stuffy: { ico: '😵', name: ['悶得喘不過氣', 'Too stuffy to breathe'],
      story: ['整間屋子都被泥巴封死，新鮮空氣進不來。一家人擠在裡面，越來越悶、越來越喘。', 'The whole lodge is sealed with mud and no fresh air can get in. With the family packed inside, the air grows staler and staler.'],
      fact: ['河狸會在屋頂最高的地方留一小塊不塗泥巴，讓空氣從樹枝的縫進出。很冷的早上，還看得到那裡冒出白白的水氣。', 'Beavers leave a small patch at the very top without mud so air can pass between the sticks. On a very cold morning you can see steam rising from it.'] },
    cozy: { ico: '🏠', name: ['暖呼呼的冬天', 'A cosy winter'], ok: true,
      story: ['狼找不到門，也挖不開結冰的泥巴牆。屋裡乾爽又通風，一家人擠在一起取暖，餓了就從冰下面游去拿秋天存好的樹枝。', 'The wolf cannot find the door or dig through the frozen mud. Inside it is dry and airy, the family huddles to keep warm, and when they are hungry they swim under the ice to fetch the branches they stored in autumn.'],
      fact: ['河狸是潛水高手：眼睛有一層透明的眼皮像蛙鏡，耳朵和鼻孔會關起來，一口氣能憋好幾分鐘。扁扁的尾巴在水裡當舵，遇到危險就大力拍水警告家人。', 'Beavers are expert divers: a see-through eyelid works like goggles, their ears and nostrils close, and they can hold their breath for several minutes. The flat tail steers like a rudder, and slaps the water to warn the family of danger.'] },
  };
  const STAGE_NAME = { move: ['🦫 搬進去', '🦫 Move in'], night: ['🌙 晚上', '🌙 Night'], winter: ['❄️ 冬天', '❄️ Winter'] };

  // ---------- 狀態 ----------
  const newDam = () => ({ cells: [0, 0, 0, 0, 0], wob: [0, 0, 0, 0, 0], pulse: [0, 0, 0, 0, 0], level: M.BASE, sticks: 0, chew: 0, chewT: 0, fall: 0, grow: 1, started: false, done: false, stars: [false, false, false],
    armed: false, wolf: 0, intro: 0, howled: false, scared: 0, scares: 0, storm: 'none', stormT: 0, stormIn: 0, hitI: 0, stormFail: false, dark: 0, lightning: 0, note: '', noteT: 0, bgo: 0, bu: 0, act: 0, t: 0, used: 0 });
  const dam = newDam();
  const lodge = { ...M.START, stage: 'build', t: 0, end: null, seq: [], si: 0, runs: 0, hint: '', slapped: false };
  let fx = [], drag = null;
  let found = [];
  try { found = JSON.parse(localStorage.getItem('kidsci-beaver-endings') || '[]').filter((k) => END[k]); } catch { found = []; }
  let fresh = null;
  let damDone = false;
  try { damDone = localStorage.getItem('kidsci-beaver-dam') === '1'; } catch { damDone = false; }
  /** 分頁上的數字：玩過的玩法變成綠色的 ✓（蓋好水壩、蓋出暖呼呼的家），重新整理也還在。 */
  function tabMarks() {
    const done = { dam: damDone, lodge: found.includes('cozy') };
    document.querySelectorAll('.tabs [role=tab]').forEach((b, i) => { const n = b.querySelector('.n'); if (!n) return; const ok = done[b.dataset.tab]; n.classList.toggle('done', ok); n.textContent = ok ? '✓' : String(i + 1); });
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
  const VIEW = { dam: { x0: -290, x1: 290, y0: -215, y1: 215 }, lodge: { x0: -272, x1: 328, y0: -210, y1: 220 } };
  const view = { ...VIEW.dam };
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
  /** 天空、遠山和雲。snow 0～1：冬天的顏色。 */
  function sky(horizon, snow = 0) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, snow > 0.5 ? '#b9c9d8' : '#8ed0ef'); g.addColorStop(1, snow > 0.5 ? '#eef3f7' : '#e6f6fb');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (const [x, y, w] of [[-260, -178, 70], [60, -196, 86], [330, -166, 60]]) { const cx = ((x + time * 4 + 800) % 1100) - 550; for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 5, 0.7], [0.5, 4, 0.75]]) { ctx.beginPath(); ctx.ellipse(cx + dx * w, y + dy, w * 0.5 * k, 11 * k, 0, 0, 7); ctx.fill(); } }
    ctx.fillStyle = snow > 0.5 ? '#dfe8ee' : '#a5cfae';
    ctx.beginPath(); ctx.moveTo(-600, horizon + 2); for (let x = -600; x <= 600; x += 20) ctx.lineTo(x, horizon - 46 - 26 * Math.sin(x * 0.011 + 1) - 12 * Math.sin(x * 0.027)); ctx.lineTo(600, horizon + 2); ctx.fill();
  }
  function pine(x, y, s, snow = 0) {
    ctx.fillStyle = '#5a4630'; ctx.fillRect(x - 2.5 * s, y - 12 * s, 5 * s, 12 * s);
    for (let i = 0; i < 3; i++) { const w = (20 - i * 5) * s, yy = y - (10 + i * 15) * s; ctx.fillStyle = ['#2f6b46', '#37794f', '#408859'][i]; ctx.beginPath(); ctx.moveTo(x - w, yy); ctx.lineTo(x, yy - 24 * s); ctx.lineTo(x + w, yy); ctx.fill(); if (snow > 0.5) { ctx.fillStyle = '#f6fafc'; ctx.beginPath(); ctx.moveTo(x - w * 0.55, yy - 11 * s); ctx.lineTo(x, yy - 24 * s); ctx.lineTo(x + w * 0.55, yy - 11 * s); ctx.fill(); } }
  }
  /** 白楊樹：notch 被咬了幾口，fall 0～1 倒下的進度。 */
  function aspen(x, y, k, notch, fall) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    if (fall > 0) { ctx.rotate(-ease(fall) * 1.5); ctx.globalAlpha = fall > 0.75 ? clamp((1 - fall) / 0.25, 0, 1) : 1; }
    ctx.fillStyle = '#ece7da'; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-5.5, -120); ctx.lineTo(5.5, -120); ctx.lineTo(8, 0); ctx.fill();
    ctx.fillStyle = '#4b463d'; for (const [yy, w, dx] of [[-30, 5, -2], [-56, 4, 2], [-82, 6, -1], [-102, 3, 1]]) { ctx.beginPath(); ctx.ellipse(dx, yy, w, 1.6, 0, 0, 7); ctx.fill(); }
    if (notch > 0) { const d = 4.5 * notch; ctx.fillStyle = '#f7d9a4'; ctx.beginPath(); ctx.moveTo(8.5, -7); ctx.lineTo(8.5 - d, -15); ctx.lineTo(8.5, -23); ctx.fill(); ctx.beginPath(); ctx.moveTo(-8.5, -9); ctx.lineTo(-8.5 + d * 0.5, -15); ctx.lineTo(-8.5, -21); ctx.fill(); }
    for (const [dx, dy, r, c] of [[0, -140, 34, '#8fcf62'], [-25, -120, 24, '#7dc055'], [25, -122, 26, '#9ad86c'], [-5, -162, 22, '#a8e07a'], [15, -148, 18, '#7dc055']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(dx + Math.sin(time * 1.3 + dx) * 1.2, dy, r, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  /** 河狸，腳底在 (x, y)，預設面向右。chew 0～1 往前咬；swim＝只露出水面上的部分；dive＝整隻橫著在水裡游。 */
  function beaver(x, y, k, { flip = false, chew = 0, swim = false, dive = false, slap = 0, shiver = false } = {}) {
    ctx.save(); ctx.translate(x + (shiver && !reduce ? Math.sin(time * 38) * 1.4 : 0), y); ctx.scale(flip ? -k : k, k);
    if (swim) { ctx.translate(0, 15); ctx.beginPath(); ctx.rect(-70, -90, 150, 75.5); ctx.clip(); }
    if (dive) ctx.rotate(0.12 * Math.sin(time * 5));
    // 尾巴：又扁又寬，像船槳
    ctx.save(); ctx.translate(-25, swim || dive ? -17 : -7); ctx.rotate((swim || dive ? 0.05 : 0.18) - slap * 1.1 + (dive ? Math.sin(time * 9) * 0.25 : 0));
    ctx.fillStyle = '#4a3a30'; ctx.beginPath(); ctx.ellipse(-17, 0, 19, 7.5, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 1; for (let i = -30; i <= -6; i += 6) { ctx.beginPath(); ctx.moveTo(i, -5); ctx.lineTo(i + 4, 5); ctx.moveTo(i + 4, -5); ctx.lineTo(i, 5); ctx.stroke(); }
    ctx.restore();
    // 身體
    ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.ellipse(-4, -17, 27, 17, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#a8744a'; ctx.beginPath(); ctx.ellipse(1, -10, 18, 8.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#4a3a30'; ctx.beginPath(); ctx.ellipse(-15, -1.5, 9, 3.5, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(9, -1.5, 7, 3, 0, 0, 7); ctx.fill();
    // 頭
    const hx = 20 + chew * 6, hy = -28 + chew * 4;
    ctx.fillStyle = '#6d4526'; ctx.beginPath(); ctx.arc(hx - 8, hy - 11, 4.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.ellipse(hx, hy, 15.5, 13, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#b58458'; ctx.beginPath(); ctx.ellipse(hx + 9, hy + 3.5, 8.5, 7, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a1c14'; ctx.beginPath(); ctx.ellipse(hx + 15.5, hy - 0.5, 3.3, 2.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#16100c'; ctx.beginPath(); ctx.arc(hx + 2.5, hy - 4, 2.5, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx + 3.3, hy - 4.8, 0.9, 0, 7); ctx.fill();
    // 橘色的大門牙
    ctx.fillStyle = '#ff8a1f'; ctx.beginPath(); ctx.roundRect(hx + 8.5, hy + 8, 6.5, 6 + chew * 2, 1.5); ctx.fill();
    ctx.strokeStyle = '#b85a0c'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(hx + 11.7, hy + 8); ctx.lineTo(hx + 11.7, hy + 14 + chew * 2); ctx.stroke();
    ctx.strokeStyle = '#6d4526'; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(9, -17); ctx.lineTo(19, -9 - chew * 5); ctx.stroke();
    ctx.restore();
  }
  /** 大野狼，腳底在 (x, y)，預設面向右。walk＝走路的相位；head＝頭的角度（正的往下聞）；howl＝仰頭叫。 */
  function wolf(x, y, k, { flip = false, walk = 0, head = 0, howl = false } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -k : k, k);
    const sw = Math.sin(walk) * 9, leg = (lx, s) => { ctx.beginPath(); ctx.moveTo(lx, -32); ctx.lineTo(lx + s * 0.45, -15); ctx.lineTo(lx + s, 0); ctx.stroke(); };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#6f7684'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-34, -42); ctx.quadraticCurveTo(-56, -38, -58, -18 + Math.sin(walk * 0.5) * 3); ctx.stroke();
    ctx.lineWidth = 7.5; ctx.strokeStyle = '#59606d'; leg(-24, -sw); leg(18, sw);
    ctx.strokeStyle = '#7d8593'; leg(-31, sw); leg(25, -sw);
    ctx.fillStyle = '#7d8593'; ctx.beginPath(); ctx.ellipse(-3, -42, 36, 16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c9ced6'; ctx.beginPath(); ctx.ellipse(0, -35, 26, 8, 0, 0, Math.PI); ctx.fill();
    ctx.save(); ctx.translate(26, -48); ctx.rotate(howl ? -0.95 : head);
    ctx.fillStyle = '#7d8593'; ctx.beginPath(); ctx.ellipse(8, -6, 15, 12, -0.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#59606d'; ctx.beginPath(); ctx.moveTo(12, -22); ctx.lineTo(14, -38); ctx.lineTo(23, -24); ctx.fill(); ctx.beginPath(); ctx.moveTo(21, -23); ctx.lineTo(27, -37); ctx.lineTo(32, -22); ctx.fill();
    ctx.fillStyle = '#7d8593'; ctx.beginPath(); ctx.ellipse(22, -14, 13.5, 11.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#a7aeb9'; ctx.beginPath(); ctx.moveTo(27, -19); ctx.lineTo(47, -12); ctx.lineTo(45, howl ? -3 : -6); ctx.lineTo(27, -5); ctx.fill();
    if (howl) { ctx.fillStyle = '#3a1418'; ctx.beginPath(); ctx.moveTo(31, -6.5); ctx.lineTo(44, -5); ctx.lineTo(33, -1); ctx.fill(); }
    ctx.fillStyle = '#1b1e25'; ctx.beginPath(); ctx.arc(46, -11.5, 2.8, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.ellipse(27, -16, 3, 2.3, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(27.7, -16, 1.2, 0, 7); ctx.fill();
    ctx.restore();
    ctx.restore();
  }
  function sticks(n, x0, y0, w, h, seed) {
    for (let i = 0; i < n; i++) { const x = x0 + hash(seed + i) * w, y = y0 + hash(seed + i + 100) * h, a = (hash(seed + i + 200) - 0.5) * 1.3, len = 15 + hash(seed + i + 300) * 22; ctx.strokeStyle = ['#5d3d22', '#96683c', '#b48a5a', '#6b4a2c'][i % 4]; ctx.lineWidth = 3 + (i % 3); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * len / 2, y - Math.sin(a) * len / 2); ctx.lineTo(x + Math.cos(a) * len / 2, y + Math.sin(a) * len / 2); ctx.stroke(); }
  }
  function earth(top) { const g = ctx.createLinearGradient(0, top, 0, top + 240); g.addColorStop(0, '#7b5b3d'); g.addColorStop(1, '#3f2e22'); return g; }

  // ---------- 蓋水壩 ----------
  const BED = 160, LH = 40, DAMX = 178, BANK = -62, HORIZON = -66;
  const TREE = { x: 72, y: -66, k: 0.78 };
  const LODGE = { x: -62, hw: 82, base: 115, top: -104 };
  const wolfX = (p) => mix(-244, -164, p);
  const ly = (level) => BED - level * LH;                    // 水位（幾層）→ 畫面上的高度
  const ground = (x) => (x <= -232 ? BANK : x <= -178 ? mix(BANK, 115, (x + 232) / 54) : x <= 38 ? 115 : x <= 62 ? mix(115, BED, (x - 38) / 24) : BED);
  const halfW = (i) => 56 - i * 5;                           // 水壩第 i 層底邊的半寬
  const layerAt = (y) => clamp(Math.floor((BED - y) / LH), 0, M.LAYERS - 1);
  const overDam = (x, y, pad = 0) => Math.abs(x - DAMX) < 72 + pad && y > ly(M.LAYERS) - 28 - pad && y < BED + 26 + pad;
  const say = (k, s = 3.4) => { dam.note = k; dam.noteT = s; };
  const nope = () => { tone('sine', 300, 220, 0.16, 0.1); };
  function puff(k, x, y, n, sp = 60) { for (let i = 0; i < n; i++) fx.push({ k, x, y, vx: rnd(-sp, sp), vy: rnd(-sp * 1.4, -sp * 0.2), life: rnd(0.5, 1), rot: rnd(6.28), vr: rnd(-8, 8) }); if (fx.length > 160) fx.splice(0, fx.length - 160); }
  function howl() { tone('sine', 310, 560, 0.5, 0.12); tone('sine', 560, 370, 1.0, 0.12, 0.45); }

  function chew() {
    if (dam.done || dam.fall > 0 || dam.grow < 1) return false;
    ac(); dam.started = true; dam.bgo = 0; dam.chew++; dam.chewT = 0.28;
    burst('highpass', 2400, 900, 0.09, 0.26, 0, 1.2); tone('square', 170, 90, 0.07, 0.07);
    puff('chip', TREE.x + 8, TREE.y - 12, 6, 70);
    if (dam.chew >= M.CHEWS) { dam.chew = 0; dam.fall = 0.001; tone('sawtooth', 240, 70, 0.7, 0.1); }
    updateDam(); return true;
  }
  function putStick() {
    if (dam.done) return false;
    ac();
    if (dam.sticks <= 0) { say('nostick'); nope(); updateDam(); return false; }
    const r = M.placeStick(dam.cells);
    if (!r) { say('full'); nope(); updateDam(); return false; }
    dam.cells = r.cells; dam.sticks--; dam.used++; dam.started = true; dam.bgo = 1; dam.act = 0.4; dam.pulse[r.at] = 1;
    pop(250 + r.at * 45, 0.16); burst('lowpass', 800, 200, 0.14, 0.22);
    puff('drop', DAMX - halfW(r.at), ly(r.at + 0.5), 7, 70);
    updateDam(); return true;
  }
  const wobbling = () => dam.wob.findIndex((w, i) => w > 0 && dam.cells[i] > 0);
  function putMud(i) {
    if (dam.done) return false;
    ac();
    const ok = (j) => j >= 0 && j < M.LAYERS && (dam.cells[j] === 1 || (dam.cells[j] === 2 && dam.wob[j] > 0));
    if (!ok(i)) { i = wobbling(); if (i < 0) i = dam.cells.indexOf(1); }
    if (!ok(i)) { say(dam.cells.some((c) => c) ? 'nomud' : 'needstick'); nope(); updateDam(); return false; }
    if (dam.cells[i] === 1) dam.cells = M.addMud(dam.cells, i);
    const saved = dam.wob[i] > 0; dam.wob[i] = 0; dam.started = true; dam.bgo = 1; dam.act = 0.4; dam.pulse[i] = 1;
    burst('lowpass', 520, 110, 0.2, 0.34); tone('sine', 170, 90, 0.13, 0.1);
    puff('mud', DAMX - halfW(i) * 0.4, ly(i + 0.5), 6, 50);
    if (saved) { pop(700, 0.1); say('saved', 2.2); }
    updateDam(); return true;
  }
  /** 點水壩的第 i 層：在搖就補、只有樹枝就糊泥巴、是缺口就放樹枝。 */
  function tapDam(i) {
    if (dam.done) return false;
    if (dam.wob[i] > 0 && dam.cells[i] > 0) return putMud(i);
    if (dam.cells[i] === 1) return putMud(i);
    if (dam.cells[i] === 0) return putStick();
    if (wobbling() >= 0) return putMud(wobbling());
    ac(); say('solid', 2); pop(380, 0.06); updateDam(); return false;
  }
  function startStorm() {
    if (dam.done || dam.storm === 'on') return;
    Object.assign(dam, { storm: 'on', stormT: 0, hitI: 0, stormFail: false, stormIn: 0 });
    boom(0.5); if (!reduce) dam.lightning = 1; updateDam();
  }
  function endStorm() {
    dam.storm = 'none';
    if (!dam.stormFail && M.doorHidden(dam.level)) { dam.stars[1] = true; ding(); floatText(T('撐過大雨了！', 'Made it through!'), 0, -120); say('passed', 4.5); }
    else { dam.stormIn = M.STORM.wait + 4; say('again', 4.5); tone('sine', 300, 180, 0.4, 0.14); }
    renderPanel();
  }
  let roarKey = '';
  function waterSound() {
    const hole = M.lowestHole(dam.cells), drain = dam.level > hole + 0.05 && hole > 0, storm = dam.storm === 'on', wob = wobbling() >= 0;
    const lvl = !dam.started || dam.done || tab !== 'dam' ? 0 : storm ? (wob || drain ? 0.2 : 0.13) : drain ? 0.1 : 0;
    const key = `${lvl}|${storm}`; if (key === roarKey) return; roarKey = key;
    if (lvl > 0) setRoar(lvl, storm ? 1500 : 1100, 0.4); else stopRoar();
  }
  function stepDam(dt) {
    const d = dam; d.t += dt;
    for (const k of ['noteT', 'chewT', 'scared', 'act']) d[k] = Math.max(0, d[k] - dt);
    d.lightning = Math.max(0, d.lightning - dt * 3);
    for (let i = 0; i < M.LAYERS; i++) d.pulse[i] = Math.max(0, d.pulse[i] - dt * 3);
    for (const p of fx) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.k === 'log') { p.vy = 0; p.y = BED - 14 + Math.sin(time * 6 + p.rot) * 2; } else p.vy += 420 * dt; }
    fx = fx.filter((p) => p.life > 0);
    // 樹：倒下來變成樹枝，旁邊再長一棵
    if (d.fall > 0) { d.fall += dt / 0.8; if (d.fall >= 1) { d.fall = 0; d.grow = 0; d.sticks = Math.min(9, d.sticks + M.STICKS_PER_TREE); boom(0.3); if (!reduce) shake = 0.3; floatText(`+${M.STICKS_PER_TREE} 🪵`, TREE.x - 70, -110); say('tree', 3); } }
    else if (d.grow < 1) d.grow = Math.min(1, d.grow + dt / 1.2);
    d.bu += (d.bgo - d.bu) * Math.min(1, dt * 5);
    const rain = d.storm === 'on';
    d.level = M.stepLevel(d.level, M.targetLevel(d.cells), rain, dt);
    d.dark += ((rain || (d.stormIn > 0 && d.stormIn < 2.5) ? 1 : 0) - d.dark) * Math.min(1, dt * 2);
    if (d.done) { waterSound(); updateDam(); return; }
    // 第一顆星：水位淹過入口
    if (!d.stars[0] && M.doorHidden(d.level)) { d.stars[0] = true; d.intro = 3.2; d.stormIn = M.STORM.wait; ding(); floatText(T('家門藏起來了！', 'Door hidden!'), LODGE.x, -30); say('hidden', 6); renderPanel(); }
    if (d.intro > 0) {   // 狼走到水邊看了看，叫一聲，只好回去
      d.intro -= dt; const u = 1 - d.intro / 3.2; d.wolf = 0.27 * Math.sin(Math.PI * clamp(u, 0, 1));
      if (u > 0.42 && !d.howled) { d.howled = true; howl(); }
      if (d.intro <= 0) { d.armed = true; d.wolf = 0; }
    } else if (d.armed) {
      const before = d.wolf; d.wolf = M.wolfStep(d.wolf, !M.doorHidden(d.level), dt);
      if (before === 0 && d.wolf > 0) { tone('sawtooth', 120, 90, 0.5, 0.1); say('wolf', 5); }
      if (d.wolf >= 1) {   // 狼到門口了：河狸用尾巴大力拍水
        d.wolf = 0.35; d.scared = 1.4; d.scares++; if (rain) d.stormFail = true;
        burst('highpass', 1500, 300, 0.25, 0.5); tone('sine', 150, 50, 0.35, 0.5); if (!reduce) shake = 0.4;
        try { navigator.vibrate?.(120); } catch { /* 沒有震動也沒關係 */ }
        floatText(T('啪！', 'SLAP!'), LODGE.x - 60, 30); say('caught', 5);
      }
    }
    // 大雨
    if (!rain && d.stormIn > 0 && d.intro <= 0) { const b = d.stormIn; d.stormIn -= dt; if (b > 2.5 && d.stormIn <= 2.5) { boom(0.35); if (!reduce) d.lightning = 0.8; say('warn', 3); } if (d.stormIn <= 0) startStorm(); }
    if (rain) {
      d.stormT += dt;
      while (d.hitI < M.STORM.hits.length && d.stormT >= M.STORM.hits[d.hitI]) {
        d.hitI++; const i = M.stormTarget(d.cells);
        if (i >= 0 && d.wob[i] <= 0) { d.wob[i] = M.STORM.wobble; tone('square', 740, 520, 0.14, 0.1); tone('square', 740, 520, 0.14, 0.1, 0.18); if (!reduce) d.lightning = 0.5; }
      }
      if (d.stormT >= M.STORM.seconds) endStorm();
    }
    for (let i = 0; i < M.LAYERS; i++) if (d.wob[i] > 0) {
      d.wob[i] -= dt;
      if (d.wob[i] <= 0) {
        d.wob[i] = 0; const r = M.stormResolve(d.cells, i); d.cells = r.cells;
        if (r.what === 'out') { fx.push({ k: 'log', x: DAMX + 30, y: BED - 14, vx: 110, vy: 0, life: 3, rot: i, vr: 0 }); puff('drop', DAMX, ly(i + 0.5), 12, 110); burst('lowpass', 1400, 200, 0.5, 0.4); if (!reduce) shake = 0.3; say('out', 4); }
        else if (r.what === 'mudoff') { puff('mud', DAMX, ly(i + 0.5), 8, 80); burst('lowpass', 900, 200, 0.3, 0.25); say('mudoff', 4); }
      }
    }
    // 第三顆星：大雨過後，五層都糊好泥巴、池塘蓄滿
    if (d.stars[1] && !d.stars[2] && M.allSealed(d.cells) && d.level >= M.LAYERS - 0.05) {
      d.stars[2] = true; d.done = true; d.wolf = 0; d.wob.fill(0); ding(); boom(0.22); floatText(T('池塘蓄滿了！', 'The pond is full!'), 0, -50);
      damDone = true; try { localStorage.setItem('kidsci-beaver-dam', '1'); } catch { /* 存不了也沒關係 */ }
      renderPanel(); tabMarks();
    }
    waterSound(); updateDam();
  }
  const damBody = () => { const u = dam.bu, wy = ly(dam.level), deep = dam.level > 0.9; return { x: mix(TREE.x + 38, DAMX - 88, u), y: mix(TREE.y, deep ? wy : BED, u) - Math.sin(u * Math.PI) * 26, swim: u > 0.55 && deep, flip: u < 0.5 }; };
  function trayPos() {
    if (cw < 360) { const y = ch - 32, cx = cw / 2 - 60; return { stick: { x: cx - 40, y, r: 24 }, mud: { x: cx + 40, y, r: 24 } }; }   // 很窄（iPhone SE）：小一點、低一點，不要蓋住「入口露在外面」
    const y = ch - 40, cx = cw / 2 - (cw < 480 ? 52 : 0); return { stick: { x: cx - 42, y, r: 30 }, mud: { x: cx + 42, y, r: 30 } };
  }
  function icon(kind, x, y, k) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    if (kind === 'stick') { ctx.rotate(-0.3); ctx.fillStyle = '#b98447'; ctx.beginPath(); ctx.roundRect(-20, -5.5, 40, 11, 5.5); ctx.fill(); ctx.fillStyle = '#e9c58c'; ctx.beginPath(); ctx.ellipse(18, 0, 3.4, 5, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#7a5226'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-13, -1); ctx.lineTo(4, -1); ctx.stroke(); }
    else { ctx.fillStyle = '#7a5a3c'; ctx.beginPath(); ctx.ellipse(0, 4, 18, 10, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(-3, -4, 12, 9, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#a07a55'; ctx.beginPath(); ctx.ellipse(-7, -7, 4.5, 2.6, -0.4, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function log(x, y, w, h, seed) {
    ctx.fillStyle = ['#9a6a3c', '#8a5c32', '#a87646'][seed % 3]; ctx.beginPath(); ctx.roundRect(x, y - h / 2, w, h, h / 2); ctx.fill();
    ctx.strokeStyle = 'rgba(60,36,16,.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + 8, y - 1.5); ctx.lineTo(x + w * (0.4 + 0.3 * hash(seed)), y - 1.5); ctx.moveTo(x + w * 0.55, y + 2); ctx.lineTo(x + w - 12, y + 2); ctx.stroke();
    ctx.fillStyle = '#e8c690'; ctx.beginPath(); ctx.ellipse(x + w - 3.5, y, 3, h / 2 - 1, 0, 0, 7); ctx.fill();
  }
  function drawLayer(i, hole, lv) {
    const c = dam.cells[i], y1 = BED - i * LH, y0 = y1 - LH, w1 = halfW(i), w0 = halfW(i + 1);
    if (c === 0) {
      if (i !== hole || dam.done || !(dam.sticks > 0 || drag?.kind === 'stick')) return;
      ctx.strokeStyle = `rgba(255,224,140,${0.55 + 0.4 * Math.sin(time * 5)})`; ctx.lineWidth = 2.5; ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.moveTo(DAMX - w1, y1 - 2); ctx.lineTo(DAMX - w0, y0 + 2); ctx.lineTo(DAMX + w0, y0 + 2); ctx.lineTo(DAMX + w1, y1 - 2); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
      return;
    }
    const wob = dam.wob[i] > 0, jx = wob && !reduce ? Math.sin(time * 42 + i) * 2.6 : 0, pu = dam.pulse[i];
    ctx.save(); ctx.translate(DAMX + jx, -pu * 4);
    for (let k = 0; k < 3; k++) { const hw = mix(w1, w0, (k + 0.5) / 3) + ((k + i) % 2 ? 4 : -1); log(-hw + ((k + i) % 2 ? -3 : 2), y1 - 6.8 - k * 13.2, hw * 2, 12, i * 3 + k); }
    if (c === 2) {   // 泥巴把縫糊起來
      ctx.fillStyle = '#6f5038'; ctx.beginPath(); ctx.moveTo(-w1 - 5, y1); ctx.lineTo(-w0 - 5, y0); ctx.lineTo(-w0 + 7, y0); ctx.lineTo(-w1 + 8, y1); ctx.fill();
      for (let k = 0; k < 5; k++) { const x = -w0 + 12 + k * ((w0 * 2 - 16) / 4), y = y0 + 13 + ((k * 7 + i * 3) % 2) * 13.2; ctx.fillStyle = k % 2 ? '#7a5a3c' : '#86654a'; ctx.beginPath(); ctx.ellipse(x, y, 10, 4.6, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#6fae5c'; for (const [x, y] of [[-w0 + 16, y0 + 6], [w0 - 20, y0 + 20]]) { ctx.beginPath(); ctx.ellipse(x, y, 5, 2.2, 0.5, 0, 7); ctx.fill(); }
    }
    if (wob) { ctx.strokeStyle = 'rgba(8,20,36,.8)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(-w1 - 7, y0 + 1, w1 * 2 + 14, LH - 2, 9); ctx.stroke(); ctx.strokeStyle = `rgba(255,${c === 2 ? 236 : 150},110,${0.7 + 0.3 * Math.sin(time * 14)})`; ctx.lineWidth = 4; ctx.stroke(); }
    ctx.restore();
    if ((c === 1 || wob) && i < lv) {   // 沒糊泥巴：水從縫裡滲出來
      ctx.fillStyle = 'rgba(190,232,250,.95)';
      for (let k = 0; k < (wob ? 5 : 2); k++) { const f = (time * (wob ? 2.6 : 1.5) + k * 0.37 + i * 0.2) % 1; ctx.beginPath(); ctx.ellipse(DAMX + w1 + 3 + f * (wob ? 22 : 8), y0 + 10 + k * 5 + f * f * (BED - y0 - 22), 2.2, 3.4, 0, 0, 7); ctx.fill(); }
    }
  }
  function drawDam() {
    const d = dam, lv = d.level, wy = ly(lv), hole = M.lowestHole(d.cells), target = M.targetLevel(d.cells);
    const draining = lv > hole + 0.03, q = hole === 0 ? 0.5 : draining ? clamp((lv - hole) * 1.2, 0.3, 1.6) : lv >= target - 0.04 ? 0.35 : 0.05;
    sky(HORIZON);
    // 對岸的山坡和樹
    const hg = ctx.createLinearGradient(0, HORIZON, 0, BED); hg.addColorStop(0, '#6fae5c'); hg.addColorStop(0.26, '#5d9650'); hg.addColorStop(0.5, '#8d9a62'); hg.addColorStop(1, '#a08f6a');
    ctx.fillStyle = hg; ctx.fillRect(-600, HORIZON, 1200, BED - HORIZON + 4);
    for (const [x, s] of [[-330, 1], [-282, 0.8], [-196, 1.05], [-150, 0.8], [8, 0.9], [138, 0.85], [236, 1.1], [286, 0.8], [350, 1]]) pine(x, HORIZON + 2, s);
    for (const [x, y, r] of [[-120, 40, 9], [40, 76, 12], [104, 44, 8], [240, 66, 11], [300, 120, 13], [-300, 10, 8], [130, 112, 10], [262, 20, 7]]) { ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.5, 0, 0, 7); ctx.fill(); }
    for (const dx of [-34, 150]) { ctx.fillStyle = '#d9d3c4'; ctx.fillRect(TREE.x + dx - 6, TREE.y - 9, 12, 10); ctx.fillStyle = '#f2d7a2'; ctx.beginPath(); ctx.moveTo(TREE.x + dx - 6, TREE.y - 9); ctx.lineTo(TREE.x + dx, TREE.y - 20); ctx.lineTo(TREE.x + dx + 6, TREE.y - 9); ctx.fill(); }   // 以前咬過的樹樁：像削尖的鉛筆
    if (d.fall > 0) aspen(TREE.x, TREE.y, TREE.k, M.CHEWS, d.fall);
    else { ctx.globalAlpha = d.grow; aspen(TREE.x, TREE.y, TREE.k * (0.6 + 0.4 * d.grow), d.chew, 0); ctx.globalAlpha = 1; }
    // 工寮
    const Lg = LODGE;
    ctx.save(); ctx.beginPath(); ctx.moveTo(Lg.x - Lg.hw, Lg.base); ctx.bezierCurveTo(Lg.x - Lg.hw + 2, -20, Lg.x - 58, Lg.top, Lg.x, Lg.top); ctx.bezierCurveTo(Lg.x + 58, Lg.top, Lg.x + Lg.hw - 2, -20, Lg.x + Lg.hw, Lg.base); ctx.closePath();
    ctx.fillStyle = '#7a5433'; ctx.fill(); ctx.clip(); sticks(95, Lg.x - Lg.hw, Lg.top, Lg.hw * 2, Lg.base - Lg.top, 7);
    ctx.fillStyle = 'rgba(111,80,56,.75)'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(Lg.x - Lg.hw + hash(i + 40) * Lg.hw * 2, Lg.top + 30 + hash(i + 60) * 170, 20, 9, hash(i) * 2, 0, 7); ctx.fill(); }
    ctx.restore();
    const dx0 = Lg.x - Lg.hw + 5; ctx.fillStyle = '#170f09'; ctx.beginPath(); ctx.moveTo(dx0, 115); ctx.lineTo(dx0, 82); ctx.quadraticCurveTo(dx0 + 18, 52, dx0 + 36, 82); ctx.lineTo(dx0 + 36, 115); ctx.fill();
    const hid = M.doorHidden(lv);
    // 狼
    {
      const wxp = wolfX(d.wolf), moving = d.armed && d.wolf > 0 && d.wolf < 1 && d.scared <= 0;
      wolf(wxp, ground(wxp) + 1, 0.74, { walk: moving || d.intro > 0 ? time * 9 : 0, howl: d.intro > 0 && d.intro < 1.9 && d.intro > 0.9, head: d.scared > 0 ? -0.5 : !d.started ? 0.12 * Math.sin(time * 1.5) : 0.1 });
    }
    // 池塘的水
    const wave = (x) => wy + 1.6 * Math.sin(x * 0.05 + time * 2);
    const wg = ctx.createLinearGradient(0, wy, 0, BED); wg.addColorStop(0, 'rgba(74,172,226,.8)'); wg.addColorStop(1, 'rgba(22,84,150,.9)');
    ctx.fillStyle = wg; ctx.beginPath(); ctx.moveTo(-620, BED + 40); for (let x = -620; x <= DAMX; x += 12) ctx.lineTo(x, wave(x)); ctx.lineTo(DAMX, wy); ctx.lineTo(DAMX, BED + 40); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -620; x <= DAMX; x += 12) ctx.lineTo(x, wave(x)); ctx.stroke();
    const dy = BED - 9 - q * 8;
    ctx.fillStyle = 'rgba(60,150,210,.85)'; ctx.beginPath(); ctx.moveTo(DAMX, BED + 40); for (let x = DAMX; x <= 620; x += 12) ctx.lineTo(x, dy + 1.4 * Math.sin(x * 0.08 - time * 5)); ctx.lineTo(620, BED + 40); ctx.fill();
    // 池塘裡的鄰居：水越深，搬來的越多
    const a3 = clamp((lv - 2.6) * 2, 0, 1), a4 = clamp((lv - 3.5) * 2, 0, 1), a5 = clamp((lv - 4.4) * 2.5, 0, 1);
    for (const [bx, by, ph, col, span, floor] of [[88, 0.62, 0, '#ffb84a', 16, BED], [-20, 0.5, 2, '#ff8f6b', 14, 115], [92, 0.3, 4, '#ffe08a', 14, BED]]) {
      if (a3 <= 0) break; const x = bx + Math.sin(time * 0.8 + ph) * span, y = mix(wy, floor, by), dir = Math.cos(time * 0.8 + ph) > 0 ? 1 : -1;
      ctx.globalAlpha = a3; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, 9, 4.5, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - dir * 7, y); ctx.lineTo(x - dir * 15, y - 5); ctx.lineTo(x - dir * 15, y + 5); ctx.fill(); ctx.fillStyle = '#1b2530'; ctx.beginPath(); ctx.arc(x + dir * 5, y - 1, 1.2, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // 地面：左邊的岸、工寮下面的平台、溪底
    ctx.fillStyle = earth(60); ctx.beginPath(); ctx.moveTo(-620, 700); ctx.lineTo(-620, BANK); for (const x of [-232, -178, 38, 62, 620]) ctx.lineTo(x, ground(x)); ctx.lineTo(620, 700); ctx.fill();
    ctx.fillStyle = '#6fae5c'; ctx.beginPath(); ctx.moveTo(-620, BANK - 3); ctx.lineTo(-232, BANK - 3); ctx.lineTo(-219, BANK + 26); ctx.lineTo(-232, BANK + 9); ctx.lineTo(-620, BANK + 9); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.14)'; for (const [x, y, r] of [[84, 168, 7], [108, 172, 5], [256, 170, 8], [286, 174, 5], [-60, 124, 6], [10, 128, 5], [330, 172, 6]]) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.55, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#8b8f96'; for (const [x, r] of [[DAMX - 62, 9], [DAMX + 64, 10], [DAMX + 82, 6]]) { ctx.beginPath(); ctx.ellipse(x, BED - 2, r, r * 0.7, 0, Math.PI, 0); ctx.fill(); }
    // 岸邊的香蒲
    for (const [x, h] of [[-226, 46], [-216, 60], [-206, 40]]) { const gy = ground(x); ctx.strokeStyle = '#3f8a4e'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, gy); ctx.quadraticCurveTo(x + Math.sin(time * 1.4 + x) * 3, gy - h * 0.6, x + Math.sin(time * 1.4 + x) * 5, gy - h); ctx.stroke(); ctx.fillStyle = '#6b4a2c'; ctx.beginPath(); ctx.ellipse(x + Math.sin(time * 1.4 + x) * 5, gy - h + 3, 3, 8, 0, 0, 7); ctx.fill(); }
    // 流出去的水：從最低的缺口（或壩頂）往下游流
    if (hole > 0 && q > 0.1) {
      const top = ly(hole), bw = halfW(hole), x0 = DAMX + bw - 2, x1 = x0 + 22 + 14 * q;
      ctx.strokeStyle = 'rgba(176,226,250,.95)'; ctx.lineWidth = 3 + 9 * q; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(DAMX - bw * 0.7, top - 2 - 3 * q); ctx.lineTo(x0, top - 2 - 2 * q); ctx.quadraticCurveTo(x1, top, x1 + 2, BED - 8); ctx.stroke();
      ctx.fillStyle = '#fff';
      for (let k = 0; k < 4; k++) { const f = (time * 2.2 + k / 4) % 1, u = 1 - f, px = u * u * x0 + 2 * u * f * x1 + f * f * (x1 + 2), py = u * u * (top - 2) + 2 * u * f * top + f * f * (BED - 8); ctx.beginPath(); ctx.arc(px, py, 1.6 + q, 0, 7); ctx.fill(); }
      for (let k = 0; k < 5; k++) { ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.arc(x1 + 2 + Math.sin(time * 9 + k * 2) * (8 + 6 * q), BED - 9 - Math.abs(Math.sin(time * 7 + k)) * (4 + 4 * q), 3 + q * 2, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    for (let i = 0; i < M.LAYERS; i++) drawLayer(i, hole, lv);
    // 水面上的鴨子、睡蓮和青蛙
    if (a4 > 0) { const x = -186 + Math.sin(time * 0.5) * 7, y = wy + Math.sin(time * 2) * 1.2, dir = Math.cos(time * 0.5) > 0 ? 1 : -1; ctx.globalAlpha = a4; ctx.fillStyle = '#8a6a4a'; ctx.beginPath(); ctx.ellipse(x, y - 5, 13, 7, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#2f8a5b'; ctx.beginPath(); ctx.arc(x + dir * 11, y - 13, 5.5, 0, 7); ctx.fill(); ctx.fillStyle = '#ffc93c'; ctx.beginPath(); ctx.moveTo(x + dir * 15, y - 14); ctx.lineTo(x + dir * 22, y - 12); ctx.lineTo(x + dir * 15, y - 10); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(x - 7, y - 9, 9, 2.2); ctx.globalAlpha = 1; }
    if (a5 > 0) { ctx.globalAlpha = a5; for (const [x, r] of [[-166, 9], [20, 12]]) { ctx.fillStyle = '#4f9f5a'; ctx.beginPath(); ctx.ellipse(x, wy, r, 3.2, 0, 0, 7); ctx.fill(); } ctx.fillStyle = '#ff9fc4'; ctx.beginPath(); ctx.arc(-166, wy - 3, 3.4, 0, 7); ctx.fill(); ctx.fillStyle = '#5fbf4a'; ctx.beginPath(); ctx.ellipse(20, wy - 6, 7, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(17, wy - 11, 2.4, 0, 7); ctx.arc(23, wy - 11, 2.4, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(17, wy - 11, 1.1, 0, 7); ctx.arc(23, wy - 11, 1.1, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    // 河狸
    const b = damBody(), chewing = d.chewT > 0 ? Math.sin((d.chewT / 0.28) * Math.PI) : d.act > 0 && d.bu > 0.6 ? Math.sin((d.act / 0.4) * Math.PI) * 0.7 : 0;
    if (b.swim) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(b.x, b.y + 1, 34 + Math.sin(time * 4) * 3, 3.5, 0, 0, 7); ctx.stroke(); }
    beaver(b.x, b.y, 0.86, { flip: b.flip, chew: chewing, swim: b.swim, slap: d.scared > 0 ? Math.abs(Math.sin(d.scared * 9)) * 0.6 : 0 });
    // 飛出來的木屑、水花、泥巴、被沖走的樹枝
    for (const p of fx) {
      ctx.globalAlpha = clamp(p.life * 2, 0, 1);
      if (p.k === 'log') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(time * 3 + p.rot) * 0.2); log(-22, 0, 44, 11, 1); ctx.restore(); }
      else if (p.k === 'chip') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = '#f2d7a2'; ctx.fillRect(-3.5, -1.6, 7, 3.2); ctx.restore(); }
      else { ctx.fillStyle = p.k === 'mud' ? '#7a5a3c' : '#cfeeff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.k === 'mud' ? 4 : 3, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    // 入口的高度線
    if (!d.done) {
      ctx.strokeStyle = hid ? 'rgba(125,255,176,.9)' : `rgba(255,215,90,${0.7 + 0.3 * Math.sin(time * 4)})`; ctx.lineWidth = 2; ctx.setLineDash([8, 7]);
      ctx.beginPath(); ctx.moveTo(Lg.x - Lg.hw, ly(M.DOOR)); ctx.lineTo(DAMX - 46, ly(M.DOOR)); ctx.stroke(); ctx.setLineDash([]);
    }
    // 下大雨：天色變暗、雨絲、閃電
    if (d.dark > 0.02) {
      screen(); ctx.fillStyle = `rgba(22,32,56,${0.42 * d.dark})`; ctx.fillRect(0, 0, cw, ch);
      if (d.storm === 'on') { ctx.strokeStyle = 'rgba(205,228,255,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 80; i++) { const x = ((hash(i) * (cw + 80) + time * 90) % (cw + 80)) - 40, y = (hash(i + 50) * ch + time * 640 * (0.8 + hash(i + 9) * 0.4)) % ch; ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 16); } ctx.stroke(); }
      if (d.lightning > 0) { ctx.fillStyle = `rgba(255,255,255,${d.lightning * 0.45})`; ctx.fillRect(0, 0, cw, ch); }
      world();
    }
    // 標示
    label(T('工寮（河狸的家）', "Lodge (the beaver's home)"), Lg.x, Lg.top - 16, { size: 12.5 });
    label(hid ? T('✓ 入口藏在水面下', '✓ Door hidden under water') : T('🚪 入口露在外面', '🚪 Door is showing'), Lg.x - Lg.hw + 26, cw < 360 ? Math.min(132, (ch - 78 - cam.oy) / cam.s) : 132, { size: 12.5, color: hid ? '#b9ffd2' : '#ffe08a' }); // 很窄（iPhone SE）：放在下面兩個材料圈的上方
    if (!d.done && !hid) label(T('水位要高過這條線', 'Water must rise above this line'), 62, ly(M.DOOR) - 13, { size: 12, color: '#ffe08a' });
    if (d.cells.some((c) => c)) label(T('水壩', 'Dam'), DAMX, BED + 16, { size: 12.5 });
    if (d.storm === 'on') label(T(`⛈️ 大雨！還有 ${Math.max(0, Math.ceil(M.STORM.seconds - d.stormT))} 秒`, `⛈️ Storm! ${Math.max(0, Math.ceil(M.STORM.seconds - d.stormT))} s left`), 0, -196, { size: 15, color: '#ffe08a' });
    for (let i = 0; i < M.LAYERS; i++) if (d.wob[i] > 0 && d.cells[i] > 0) label(T('💦 漏水！', '💦 Leak!'), DAMX - halfW(i) - 12, ly(i + 0.5), { size: 14 + 2 * Math.sin(time * 14), align: 'right', color: '#fff3a8' });
    if (d.armed && d.wolf > 0.02) { const wxp = wolfX(d.wolf); label(d.scared > 0 ? '💥' : T('🐺 狼來了！', '🐺 Wolf!'), wxp + 10, ground(wxp) - 76, { size: 14, color: '#ffb3a8' }); }
    if (!d.started) { const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '44px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', TREE.x + 4, TREE.y - 20 + t * 16); ctx.globalAlpha = 1; label(T('點樹，咬下去！', 'Tap the tree to bite!'), TREE.x + 6, TREE.y + 34, { size: 13, color: '#ffe08a' }); }
    // 樹枝和泥巴的工具盤（可以拖到水壩上）
    if (!d.done) {
      screen(); const tr = trayPos();
      for (const k of ['stick', 'mud']) { const p = tr[k], on = k === 'mud' ? d.cells.some((c) => c === 1) || wobbling() >= 0 : d.sticks > 0; ctx.fillStyle = 'rgba(11,22,38,.86)'; ctx.strokeStyle = drag?.kind === k ? '#f4c26f' : on ? '#ffffff' : '#ffffff55'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = on ? 1 : 0.45; icon(k, p.x, p.y, 1); ctx.globalAlpha = 1; }
      ctx.fillStyle = d.sticks > 0 ? '#f4c26f' : '#6b7f94'; ctx.beginPath(); ctx.arc(tr.stick.x + 22, tr.stick.y - 22, 11.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#2a1a06'; ctx.font = '800 14px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(d.sticks), tr.stick.x + 22, tr.stick.y - 21.5);
      if (drag?.moved) icon(drag.kind, drag.x, drag.y - 20, 1.3);
      world();
    }
  }

  // ---------- 河狸的家 ----------
  const WY = 40, FLOOR = 175;                                   // 水面、池底
  const DOORS = { above: [-154, 6], under: [226, 152] };
  const ROOM = { high: { cx: 25, fy: 12, rx: 95, ry: 98 }, low: { cx: 25, fy: 150, rx: 95, ry: 80 } };
  const SPOT = {
    door: () => (lodge.door === 'above' ? [-160, -4] : [222, 148]),
    bed: () => (lodge.bed === 'high' ? [-22, -34] : [-22, 112]),
    vent: () => [20, -150],
    mud: () => [128, -92],
  };
  const domePath = () => { ctx.beginPath(); ctx.moveTo(-195, FLOOR); ctx.bezierCurveTo(-170, 0, -90, -150, 20, -150); ctx.bezierCurveTo(130, -150, 210, 0, 235, FLOOR); ctx.closePath(); };
  function tunnelPath() {
    ctx.beginPath();
    if (lodge.door === 'under' && lodge.bed === 'high') { ctx.moveTo(96, 0); ctx.quadraticCurveTo(128, 138, 232, 153); }
    else if (lodge.door === 'under') { ctx.moveTo(100, 130); ctx.lineTo(232, 153); }
    else if (lodge.bed === 'high') { ctx.moveTo(-50, -6); ctx.lineTo(-155, 6); }
    else { ctx.moveTo(-50, 124); ctx.quadraticCurveTo(-136, 112, -155, 6); }
  }
  function cavity(col) {
    const r = ROOM[lodge.bed]; ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(r.cx, r.fy, r.rx, r.ry, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 34; ctx.lineCap = 'butt'; tunnelPath(); ctx.stroke();
  }
  function choose(k, v) {
    if (lodge.stage !== 'build' || lodge[k] === v) return;
    ac(); lodge[k] = v; lodge.hint = k; pop(v === M.BEST[k] ? 640 : 420, 0.1); renderPanel();
  }
  const flip = (k) => { const o = CHOICE.find((c) => c.k === k).opts; choose(k, lodge[k] === o[0].v ? o[1].v : o[0].v); };
  function moveIn() {
    if (lodge.stage !== 'build') return;
    ac(); lodge.end = M.lodgeResult(lodge); lodge.seq = M.stagesFor(lodge.end); lodge.si = 0; lodge.stage = lodge.seq[0]; lodge.t = 0; lodge.slapped = false; fresh = null;
    burst('lowpass', 900, 300, 0.3, 0.2); renderPanel();
  }
  function again() { Object.assign(lodge, { stage: 'build', t: 0, end: null, seq: [], si: 0, hint: '' }); fresh = null; fx = []; renderPanel(); }
  function finish() {
    const e = lodge.end; lodge.stage = 'result'; lodge.t = 0; lodge.runs++;
    if (!found.includes(e)) { found.push(e); fresh = e; try { localStorage.setItem('kidsci-beaver-endings', JSON.stringify(found)); } catch { /* 存不了也沒關係 */ } }
    if (END[e].ok) { ding(); boom(0.2); } else { tone('sine', 300, 170, 0.45, 0.16); if (!reduce && e !== 'stuffy') shake = 0.35; }
    floatText(`${END[e].ico} ${L(END[e].name)}`, 20, -120); renderPanel(); tabMarks();
  }
  function stepLodge(dt) {
    const g = lodge; if (g.stage === 'build') return;
    g.t += dt;
    if (g.stage === 'result') return;
    const st = g.stage, e = g.end;
    if (st === 'night') {
      if (e !== 'wolf' && !g.slapped && g.t > 2.6) { g.slapped = true; burst('highpass', 1500, 300, 0.25, 0.5); tone('sine', 150, 50, 0.35, 0.45); floatText(T('啪！', 'SLAP!'), 262, 20); }
      if (e === 'wolf' && !g.slapped && g.t > 1.6) { g.slapped = true; tone('sawtooth', 120, 80, 0.8, 0.12); }
    }
    if (st === 'winter' && g.t > 3 && g.t < 4.8 && Math.floor(g.t * 5) !== Math.floor((g.t - dt) * 5)) { if (g.mud) { tone('triangle', 1300, 900, 0.06, 0.12); } else { burst('highpass', 1600, 600, 0.1, 0.25); puff('chip', -128, -12, 4, 80); } }
    if (g.t >= M.stageSeconds(st, e)) {
      if (g.si + 1 < g.seq.length) { g.si++; g.stage = g.seq[g.si]; g.t = 0; g.slapped = false; if (g.stage === 'night') howl(); if (g.stage === 'winter') tone('sine', 900, 1400, 0.6, 0.06); renderPanel(); }
      else finish();
    }
  }
  function drawLodge() {
    const g = lodge, st = g.stage, e = g.end, res = st === 'result';
    const winter = st === 'winter' || (res && (e === 'dig' || e === 'stuffy' || e === 'cozy')), night = st === 'night' || (res && e === 'wolf');
    const ice = winter ? (res ? 1 : clamp(g.t / 1.2, 0, 1)) : 0, dusk = night ? (res ? 1 : clamp(g.t / 0.8, 0, 1) * (e === 'wolf' ? 1 : clamp((5 - g.t) / 0.8, 0, 1))) : 0;
    const r = ROOM[g.bed], dug = !g.mud && ((st === 'winter' && g.t > 4.2) || (res && e === 'dig'));
    sky(-70, winter ? 1 : 0);
    const hg = ctx.createLinearGradient(0, -70, 0, FLOOR); hg.addColorStop(0, winter ? '#e8eff3' : '#6fae5c'); hg.addColorStop(0.35, winter ? '#cbd8e0' : '#5d9650'); hg.addColorStop(1, winter ? '#8fa2b0' : '#5f6a48');
    ctx.fillStyle = hg; ctx.fillRect(-640, -70, 1280, FLOOR + 74);
    for (const [x, s] of [[-330, 1], [-270, 0.85], [-205, 1.1], [228, 0.9], [282, 1.1], [340, 0.85]]) pine(x, -68, s, winter ? 1 : 0);
    // 工寮：外面是樹枝，切開看裡面
    ctx.save(); domePath(); ctx.fillStyle = '#7a5433'; ctx.fill(); ctx.clip(); sticks(230, -200, -150, 440, 330, 3); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(-700, -700, 1400, 700 + WY); ctx.clip(); cavity('#35261b'); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(-700, WY, 1400, 700); ctx.clip(); cavity('#1f6aa3'); ctx.restore();
    if (g.bed === 'high') { ctx.fillStyle = '#e9c98a'; ctx.beginPath(); ctx.ellipse(r.cx + 8, r.fy - 1, r.rx - 16, 7, 0, Math.PI, 0); ctx.fill(); ctx.strokeStyle = '#c9a25c'; ctx.lineWidth = 1.5; for (let i = 0; i < 12; i++) { const x = r.cx - 60 + i * 13; ctx.beginPath(); ctx.moveTo(x, r.fy - 2); ctx.lineTo(x + 6, r.fy - 6); ctx.stroke(); } }
    ctx.strokeStyle = 'rgba(214,170,110,.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(r.cx, r.fy, r.rx, r.ry, 0, Math.PI, 0); ctx.stroke();
    if (g.vent) {   // 通風口：屋頂最上面只有鬆鬆的樹枝
      const y0 = r.fy - r.ry + 3; ctx.fillStyle = '#35261b'; ctx.fillRect(13, -152, 14, y0 + 152);
      ctx.strokeStyle = '#96683c'; ctx.lineWidth = 2.5; for (let y = -146; y < y0 - 4; y += 11) { ctx.beginPath(); ctx.moveTo(10, y); ctx.lineTo(30, y + 5); ctx.stroke(); }
      for (let k = 0; k < 3; k++) { const f = (time * 0.5 + k / 3) % 1; ctx.strokeStyle = `rgba(255,255,255,${(winter ? 0.75 : 0.4) * (1 - f)})`; ctx.lineWidth = winter ? 5 : 2.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(20 + Math.sin(f * 6 + k) * 7, -156 - f * 46, 5 + f * (winter ? 10 : 4), 3.6, 5.6); ctx.stroke(); }
    }
    if (dug) {   // 被挖開的洞：外面寬、裡面窄，邊緣是斷掉的樹枝
      ctx.fillStyle = '#dfe8ee'; ctx.beginPath(); ctx.moveTo(-136, -44); ctx.lineTo(-104, -40); ctx.lineTo(-88, -46); ctx.lineTo(-60, -40); ctx.lineTo(-58, -16); ctx.lineTo(-84, -10); ctx.lineTo(-100, -16); ctx.lineTo(-146, 6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#b48a5a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const [x1, y1, x2, y2] of [[-120, -46, -108, -34], [-92, -50, -84, -38], [-110, -8, -98, -20], [-76, -6, -70, -18], [-132, 2, -122, -10]]) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
    }
    // 屋子裡的河狸一家
    const fled = res && (e === 'wolf' || e === 'dig'), inAlpha = st === 'build' ? 0 : st === 'move' ? clamp((g.t - 1.2) / 0.6, 0, 1) : fled ? 0 : (st === 'night' && e === 'wolf') ? clamp((3.3 - g.t) / 0.3, 0, 1) : (st === 'winter' && dug) ? clamp((4.8 - g.t) / 0.4, 0, 1) : 1;
    if (inAlpha > 0) {
      const wet = g.bed === 'low', bad = res && e === 'stuffy';
      ctx.globalAlpha = inAlpha;
      beaver(r.cx + 18, r.fy - 2, 0.8, { shiver: wet }); beaver(r.cx + 78, r.fy - 2, 0.74, { flip: true, shiver: wet }); beaver(r.cx + 50, r.fy - 1, 0.46, { shiver: wet });
      ctx.globalAlpha = 1;
      if (wet && st !== 'build') { ctx.save(); ctx.beginPath(); ctx.ellipse(r.cx, r.fy, r.rx, r.ry, 0, Math.PI, 0); ctx.clip(); ctx.fillStyle = 'rgba(40,130,200,.55)'; ctx.fillRect(-100, WY, 260, 200); ctx.restore(); label('🥶', r.cx + 46, r.fy - 62, { size: 22 }); }
      if (bad) { ctx.save(); ctx.beginPath(); ctx.ellipse(r.cx, r.fy, r.rx, r.ry, 0, Math.PI, 0); ctx.clip(); ctx.fillStyle = `rgba(120,130,90,${0.35 + 0.12 * Math.sin(time * 2)})`; ctx.fillRect(-100, -100, 260, 120); ctx.restore(); label('😵‍💫', r.cx + 46, r.fy - 64 + Math.sin(time * 2) * 3, { size: 22 }); }
      if (res && e === 'cozy') label('💤', r.cx + 52, r.fy - 62 + Math.sin(time * 1.5) * 3, { size: 20 });
    }
    // 外牆的泥巴（屋頂最高的地方留給通風口）
    if (g.mud) {
      ctx.save(); ctx.beginPath(); ctx.rect(-700, -700, 1400, 700 + WY + 4); ctx.clip();
      if (g.vent) { ctx.beginPath(); ctx.rect(-700, -136, 1400, 900); ctx.rect(-700, -700, 704, 600); ctx.rect(36, -700, 700, 600); ctx.clip(); }
      domePath(); ctx.strokeStyle = winter ? '#b9b3a8' : '#8a6747'; ctx.lineWidth = 15; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.strokeStyle = winter ? 'rgba(255,255,255,.75)' : 'rgba(170,132,96,.9)'; ctx.lineWidth = 3; ctx.setLineDash([16, 22]); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
    }
    if (winter && ice > 0) { ctx.save(); ctx.globalAlpha = ice; ctx.beginPath(); ctx.rect(-700, -700, 1400, 640); ctx.clip(); if (g.vent) { ctx.beginPath(); ctx.rect(-700, -700, 704, 800); ctx.rect(36, -700, 700, 800); ctx.clip(); } domePath(); ctx.strokeStyle = '#f6fafc'; ctx.lineWidth = 9; ctx.stroke(); ctx.restore(); }
    // 池塘的水、岸和池底
    const wg = ctx.createLinearGradient(0, WY, 0, FLOOR); wg.addColorStop(0, 'rgba(74,172,226,.42)'); wg.addColorStop(1, 'rgba(22,84,150,.55)');
    ctx.fillStyle = wg; ctx.fillRect(-700, WY, 1400, 400);
    if (ice < 1) { ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - ice)})`; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -700; x <= 700; x += 12) ctx.lineTo(x, WY + 1.5 * Math.sin(x * 0.05 + time * 2)); ctx.stroke(); }
    ctx.fillStyle = earth(20); ctx.beginPath(); ctx.moveTo(-700, 700); ctx.lineTo(-700, 20); ctx.lineTo(-212, 20); ctx.lineTo(-186, FLOOR); ctx.lineTo(700, FLOOR); ctx.lineTo(700, 700); ctx.fill();
    ctx.fillStyle = winter ? '#f1f6f9' : '#6fae5c'; ctx.beginPath(); ctx.moveTo(-700, 16); ctx.lineTo(-212, 16); ctx.lineTo(-206, 34); ctx.lineTo(-222, 27); ctx.lineTo(-700, 27); ctx.fill();
    // 水底存的樹枝（冬天的食物）
    ctx.save(); ctx.beginPath(); ctx.rect(244, 120, 80, FLOOR - 120); ctx.clip(); sticks(16, 250, 146, 60, 28, 91); ctx.restore();
    if (g.door === 'above') { ctx.save(); ctx.translate(-186, 14); ctx.rotate(-0.06); log(-30, 0, 60, 11, 2); ctx.restore(); }
    if (ice > 0) { ctx.globalAlpha = ice; ctx.fillStyle = '#e4f3fa'; ctx.fillRect(-208, WY - 5, 45, 9); ctx.fillRect(203, WY - 5, 500, 9); ctx.strokeStyle = 'rgba(120,170,200,.7)'; ctx.lineWidth = 1.2; for (const x of [230, 262, 300, 340]) { ctx.beginPath(); ctx.moveTo(x, WY - 4); ctx.lineTo(x + 9, WY + 3); ctx.stroke(); } ctx.globalAlpha = 1; }
    // 屋子外面的河狸
    if (st === 'build' || (st === 'move' && g.t < 1.5)) {
      const u = st === 'move' ? ease(clamp(g.t / 1.5, 0, 1)) : 0, bob = Math.sin(time * 2) * 1.5;
      ctx.globalAlpha = 1 - u * u;
      for (const [x, k, ph] of [[262, 0.72, 0], [292, 0.4, 2]]) { const xx = mix(x, 226, u * 0.6), yy = WY + bob * (ph ? -1 : 1) + u * 26; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(xx, yy + 1, 30 * k / 0.72, 3, 0, 0, 7); ctx.stroke(); beaver(xx, yy, k, { flip: true, swim: true }); }
      ctx.globalAlpha = 1;
      if (st === 'build') label(T('等著搬家的河狸', 'Waiting to move in'), 322, WY - 34, { size: 12, align: 'right' });
    }
    if (st === 'night' && e !== 'wolf' && g.t > 2.3 && g.t < 3.4) { const f = (g.t - 2.3) / 1.1; beaver(262, WY, 0.72, { flip: true, swim: true, slap: Math.sin(f * Math.PI) }); ctx.strokeStyle = `rgba(255,255,255,${1 - f})`; ctx.lineWidth = 2; for (const rr of [18, 34]) { ctx.beginPath(); ctx.ellipse(288, WY, rr * (0.4 + f), 4 + f * 3, 0, 0, 7); ctx.stroke(); } }
    if (fled) { for (const [x, k, dly] of [[250, 0.72, 0], [286, 0.42, 1.4]]) { const bx = x + Math.sin(time * 1.2 + dly) * 6; if (e === 'dig') beaver(bx - 20, 118 + dly * 10, k, { dive: true }); else beaver(bx, WY + Math.sin(time * 3 + dly) * 1.5, k, { swim: true }); } label('❗', 262, e === 'dig' ? 84 : WY - 46, { size: 18 }); }
    if (res && e === 'cozy') { const f = (time * 0.16) % 1, u = f < 0.4 ? ease(f / 0.4) : f < 0.6 ? 1 : 1 - ease((f - 0.6) / 0.4); ctx.save(); ctx.globalAlpha = 0.95; beaver(mix(232, 266, u), mix(160, 148, u), 0.5, { flip: f > 0.6, dive: true }); ctx.restore(); }
    // 大野狼
    if (st === 'night' || (res && e === 'wolf')) {
      const t = res ? 9 : g.t; let x, flipW = false, hd = 0.1, walk = time * 9;
      if (t < 1.5) x = mix(-350, -238, t / 1.5);
      else if (e === 'wolf') { x = mix(-238, -196, clamp((t - 1.5) / 1.1, 0, 1)); hd = 0.25; if (t > 2.6) walk = 0; }
      else if (t < 3.4) { x = -238; hd = 0.45 + 0.2 * Math.sin(t * 7); walk = 0; }
      else { x = mix(-238, -360, (t - 3.4) / 1.6); flipW = true; }
      wolf(x, 20, 0.82, { flip: flipW, walk, head: hd });
      if (e !== 'wolf' && t > 1.7 && t < 3.4) label(T('門在哪裡？', "Where's the door?"), x + 34, -66, { size: 13, color: '#ffe08a' });
    }
    if (st === 'winter' || (res && e === 'dig')) {
      const t = res ? 4.8 : g.t; let x, y, hd = 0.1, walk = time * 9, flipW = false, show = true;
      if (t < 2.2) { x = mix(-350, -196, t / 2.2); y = x < -208 ? 20 : WY - 4; }
      else if (t < 4.8 || res) { x = -196; y = WY - 4; hd = (t < 3 ? 0.1 : -0.25 + 0.25 * Math.sin(time * 16)); walk = t < 3 ? 0 : Math.sin(time * 16) * 0.6; if (res) { hd = 0.05 + 0.08 * Math.sin(time * 3); walk = 0; } }
      else if (t < 6.4) { x = mix(-196, -360, (t - 4.8) / 1.6); y = x < -208 ? 20 : WY - 4; flipW = true; }
      else show = false;
      if (show) wolf(x, y, 0.82, { flip: flipW, walk, head: hd });
      if (!res && t > 3 && t < 4.8 && g.mud) label(T('叩！叩！好硬！', 'Clunk! Too hard!'), -150, -70, { size: 13, color: '#ffe08a' });
    }
    for (const p of fx) { ctx.globalAlpha = clamp(p.life * 2, 0, 1); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = '#b48a5a'; ctx.fillRect(-7, -2, 14, 4); ctx.restore(); }
    ctx.globalAlpha = 1;
    // 晚上
    if (dusk > 0) {
      screen(); ctx.fillStyle = `rgba(8,16,48,${0.5 * dusk})`; ctx.fillRect(0, 0, cw, ch); world();
      ctx.globalAlpha = dusk; ctx.fillStyle = '#fff6c9'; ctx.beginPath(); ctx.arc(190, -168, 22, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(8,16,48,.5)'; ctx.beginPath(); ctx.arc(200, -174, 19, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.arc(-290 + hash(i) * 580, -205 + hash(i + 30) * 90, 1.2 + hash(i + 7), 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    }
    // 冬天：下雪
    if (winter) { screen(); ctx.fillStyle = `rgba(255,255,255,${0.9 * ice})`; for (let i = 0; i < 60; i++) { const x = (hash(i) * cw + Math.sin(time + i) * 14 + cw) % cw, y = (hash(i + 40) * ch + time * (26 + hash(i + 3) * 30)) % ch; ctx.beginPath(); ctx.arc(x, y, 1.4 + hash(i + 5) * 1.8, 0, 7); ctx.fill(); } world(); }
    // 標示
    label(winter ? T('冰', 'Ice') : T('水面', 'Water level'), 322, WY + (winter ? -16 : 15), { size: 12, align: 'right', color: winter ? '#1f4a6a' : '#fff', outline: winter ? 'rgba(255,255,255,.85)' : 'rgba(8,20,36,.85)' });
    if (st === 'build') { for (const c of CHOICE) { const [x, y] = SPOT[c.k](); label(`${L(c.short)}${T('：', ': ')}${L(c.opts.find((o) => o.v === g[c.k]).t)}`, x, y + (c.k === 'vent' ? -38 : 38) / cam.s, { size: 12.5 }); } }
    
    if (winter && g.vent && (res || g.t > 6)) label(T('通風口冒出白白的水氣', 'Steam rises from the vent'), 20, -206, { size: 12.5, color: '#1f4a6a', outline: 'rgba(255,255,255,.85)' });
    if (res && e === 'cozy') label(T('秋天存的樹枝', 'Branches stored in autumn'), 290, FLOOR + 16, { size: 12, align: 'right' });
  }

  // ---------- 版面 ----------
  function damTalk() {
    const d = dam, hole = M.lowestHole(d.cells);
    if (d.done) return T(`太棒了！你用 <b>${d.used} 根樹枝</b>和泥巴，把小溪變成深深的池塘。家門藏在水面下，魚、青蛙和水鳥也搬來了。接下來，去看看<b>河狸的家</b>裡面長什麼樣子。`, `Brilliant! With <b>${d.used} sticks</b> and mud you turned a stream into a deep pond. The door is hidden under water, and fish, frogs and ducks have moved in. Next, take a look inside <b>the beaver's home</b>.`);
    if (d.noteT > 0) {
      if (d.note === 'caught') return T('<b>狼跑到門口了！</b>河狸用尾巴大力拍水警告全家。快把缺口補好，讓水位升回去！', '<b>The wolf reached the door!</b> The beaver slaps its tail on the water to warn the family. Patch the gap and get the water back up!');
      if (d.note === 'out') return T('<b>樹枝被大水沖走了！</b>水從缺口嘩啦嘩啦流掉。快<b>放一根新的樹枝</b>補起來。', '<b>The sticks washed away!</b> Water is pouring out through the gap. Quick, <b>put in a new stick</b>.');
      if (d.note === 'mudoff') return T('大水把<b>泥巴沖掉了</b>，那一層又開始滲水。再糊一次泥巴！', 'The flood <b>washed the mud off</b> and that layer is seeping again. Mud it once more!');
      if (d.note === 'saved') return T('<b>補得好！</b>真的河狸一聽到流水聲，也會馬上去補。', '<b>Nice fix!</b> A real beaver also hurries to patch the dam when it hears running water.');
      if (d.note === 'nostick') return T('沒有樹枝了。先去<b>咬樹</b>！', 'No sticks left. Go and <b>bite the tree</b> first!');
      if (d.note === 'needstick') return T('還沒有樹枝可以糊。先<b>咬樹</b>，把樹枝放到小溪上。', 'There are no sticks to mud yet. <b>Bite the tree</b> and put sticks across the stream first.');
      if (d.note === 'nomud') return T('每一層都糊好泥巴了，很牢！', 'Every layer is already packed with mud. Solid!');
      if (d.note === 'full') return T('水壩已經蓋到最高了。把樹枝都<b>糊上泥巴</b>吧。', 'The dam is as tall as it gets. Now <b>pack every layer with mud</b>.');
      if (d.note === 'solid') return T('這一層糊了泥巴，很牢。', 'This layer is packed with mud and solid.');
      if (d.note === 'warn') return T('<b>轟隆！</b>天黑了，大雨要來了。沒糊泥巴的樹枝會被沖走喔！', '<b>Rumble!</b> The sky is dark and a storm is coming. Sticks without mud will be washed away!');
      if (d.note === 'passed') return T('<b>大雨過去了，家門一直藏得好好的！</b>最後，把五層都蓋滿、糊上泥巴，讓池塘蓄滿水。', '<b>The storm has passed and the door stayed hidden!</b> Last job: build all five layers, mud them and fill the pond.');
      if (d.note === 'again') return T('雨停了，可是<b>家門露出來過</b>。把水壩補好、糊上泥巴，等一下還有一場雨。', 'The rain has stopped, but <b>the door was left showing</b>. Patch and mud the dam, because another storm is on its way.');
      if (d.note === 'tree' && !d.cells.some((c) => c)) return T('樹倒了，拿到 <b>3 根樹枝</b>！把畫面下面的樹枝<b>拖到小溪上</b>，或直接點「放樹枝」。', 'Timber! You got <b>3 sticks</b>. <b>Drag a stick</b> from the bottom of the picture onto the stream, or tap “Add a stick”.');
    }
    if (d.storm === 'on') return wobbling() >= 0 ? T('<b>聽！嘩啦嘩啦——有地方在漏水！</b>快點那一層，用泥巴補牢。', '<b>Listen! Whoosh, something is leaking!</b> Tap that layer and pack it with mud.') : T('下大雨了，水流變得好急。<b>注意聽流水聲</b>，哪一層在搖就點哪一層。', 'Heavy rain, and the stream is rushing. <b>Listen for running water</b> and tap any layer that wobbles.');
    if (d.armed && d.wolf > 0) return T('<b>入口露出來了，狼正走過來！</b>快把缺口補好，讓水位升回去。', '<b>The door is showing and the wolf is coming!</b> Patch the gap and get the water back up.');
    if (!d.started) return T('河狸的家叫「工寮」。現在<b>門口露在外面</b>，大野狼走得進去！我們來蓋水壩把水擋高。先<b>點那棵樹</b>，用橘色的大門牙把它咬倒。', "A beaver's home is called a lodge. Right now <b>its door is showing</b> and the wolf could walk in! Let's build a dam to raise the water. First <b>tap the tree</b> and gnaw it down with those big orange teeth.");
    if (d.intro > 0 || d.note === 'hidden' && d.noteT > 0) return T('<b>家門藏到水面下了！</b>狼只能在岸邊乾瞪眼。池塘就是河狸的<b>護城河</b>。', '<b>The door is under water now!</b> The wolf can only stare from the bank. The pond is the beaver\'s <b>moat</b>.');
    if (!d.cells.some((c) => c)) return d.sticks > 0 ? T('把樹枝<b>放到小溪上</b>，擋住流走的水。', '<b>Put sticks across the stream</b> to hold back the water.') : d.fall > 0 ? T('樹要倒了——', 'Timber…') : T(`再咬！還要 <b>${M.CHEWS - d.chew} 口</b>。河狸的門牙一輩子都在長，越咬越利。`, `Keep biting! <b>${M.CHEWS - d.chew} more</b>. A beaver's front teeth grow all its life and sharpen as they gnaw.`);
    if (!d.stars[0]) return M.leaky(d.cells) > 1 && hole >= 3 ? T('樹枝之間有縫，水一直滲走。<b>點水壩上的樹枝，糊上泥巴</b>，水位才會再升高。', 'There are gaps between the sticks and water keeps seeping out. <b>Tap the sticks on the dam to pack them with mud</b> and the water will rise higher.') : d.sticks > 0 ? T('水被擋住，開始變深了！<b>繼續往上疊</b>。水只會升到最低的缺口那麼高。', 'The water is held back and getting deeper! <b>Keep stacking</b>. Water only rises as high as the lowest gap.') : T('樹枝用完了，再去<b>咬一棵樹</b>。水位要高過黃色的線，入口才藏得住。', 'Out of sticks, so <b>bite another tree</b>. The water must rise above the yellow line to hide the door.');
    if (!d.stars[1]) return M.leaky(d.cells) ? T('大雨快來了！<b>只有樹枝的地方很容易被沖走</b>，趕快點它糊上泥巴。', 'A storm is coming! <b>Layers of bare sticks wash away easily</b>, so tap them and pack them with mud.') : T('泥巴都糊好了。再多蓋幾層，等大雨來。', 'The mud is all packed. Add more layers and wait for the storm.');
    if (hole < M.LAYERS) return d.sticks > 0 ? T('繼續<b>放樹枝</b>，把水壩蓋到五層。', 'Keep <b>adding sticks</b> until the dam has five layers.') : T('再去<b>咬一棵樹</b>，把水壩蓋到五層。', '<b>Bite another tree</b> and build the dam up to five layers.');
    return M.leaky(d.cells) ? T('只差一點點！把剩下的樹枝<b>都糊上泥巴</b>。', 'Almost there! <b>Pack mud</b> on the last bare sticks.') : T('水壩蓋好了，等池塘蓄滿水……', 'The dam is finished. Wait for the pond to fill…');
  }
  function lodgeTalk() {
    const g = lodge, e = g.end;
    if (g.stage === 'build') return g.hint ? L(CHOICE.find((c) => c.k === g.hint).say[String(g[g.hint])]) : T('這是切開來看的工寮。有<b>四個地方</b>可以改：點畫面上的圓圈，或下面的按鈕。改好了就讓河狸<b>住進去</b>試試看！', 'This is a lodge cut open. You can change <b>four things</b>: tap the circles on the picture or the buttons below. Then let the beavers <b>move in</b> and see what happens!');
    if (g.stage === 'move') return T('搬家囉！河狸一家游回來了……', 'Moving day! The beaver family swims home…');
    if (g.stage === 'night') return e === 'wolf' ? T('晚上了。大野狼聞到河狸的味道，沿著岸邊走過來……', 'Night falls. The wolf smells beaver and comes along the bank…') : T('晚上了。大野狼在岸邊繞來繞去，就是<b>找不到門</b>！河狸「啪」地用尾巴拍水，警告全家。', 'Night falls. The wolf prowls the bank but <b>cannot find a door</b>! A beaver slaps its tail on the water to warn the family.');
    if (g.stage === 'winter') return T('冬天來了，池塘結了一層冰。狼踩著冰走過來，開始挖牆……', 'Winter comes and the pond freezes over. The wolf walks across the ice and starts to dig at the wall…');
    return found.length >= M.ENDINGS.length ? T('<b>五種結局都收集到了！</b>你已經是河狸的小屋設計師了。', '<b>You have collected all five endings!</b> You are now a beaver lodge designer.') : END[e].ok ? T('<b>完美的家！</b>要不要故意蓋錯，看看別的結局？', '<b>A perfect home!</b> Want to build it wrong on purpose and see the other endings?') : T('這個家有點問題……<b>改一個地方</b>再試試看。', 'This home has a problem… <b>change one thing</b> and try again.');
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'dam') {
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${dam.done ? `<button class="cta next" id="next" type="button">${T('下一步：看看河狸的家 →', "Next: see the beaver's home →")}</button><button class="ghost" id="dam-again" type="button">⟲ ${T('再蓋一次', 'Build again')}</button>`
    : `<div class="tools" role="group" aria-label="${T('河狸的工作', "The beaver's jobs")}">
          <button type="button" id="t-chew"><span class="ico">🌳</span>${T('咬樹', 'Bite tree')}<small id="s-chew"></small></button>
          <button type="button" id="t-stick" class="stick"><span class="ico">🪵</span>${T('放樹枝', 'Add a stick')}<small id="s-stick"></small></button>
          <button type="button" id="t-mud" class="mud"><span class="ico">🟤</span>${T('糊泥巴', 'Pack mud')}<small id="s-mud"></small></button>
        </div>`}
        <div class="meters">
          <div class="meter"><span>🌊 ${T('池塘水位', 'Pond level')}</span><b id="m-level" class="small"></b><span class="bar"><i id="m-levelbar"></i><u style="left:${(M.DOOR / M.LAYERS) * 100}%" title="${T('入口的高度', 'Height of the door')}"></u></span></div>
          <div class="meter"><span>🚪 ${T('工寮的入口', 'Lodge door')}</span><b id="m-door" class="small"></b></div>
        </div>
        <ul class="missions" aria-label="${T('三個任務', 'Three missions')}">
          <li id="ms-0">${T('把水位升高，淹過工寮的入口', 'Raise the water over the lodge door')}</li><li id="ms-1">${T('撐過一場大雨，不讓狼到門口', 'Ride out a storm and keep the wolf away')}</li><li id="ms-2">${T('五層都糊上泥巴，池塘蓄滿水', 'Mud all five layers and fill the pond')}</li>
        </ul>`;
      $('#t-chew')?.addEventListener('click', chew);
      $('#t-stick')?.addEventListener('click', () => putStick());
      $('#t-mud')?.addEventListener('click', () => putMud());
      $('#next')?.addEventListener('click', () => setTab('lodge'));
      $('#dam-again')?.addEventListener('click', () => { Object.assign(dam, newDam()); fx = []; renderPanel(); });
      damKey = ''; updateDam();
    } else {
      const g = lodge, build = g.stage === 'build', res = g.stage === 'result', info = g.end && END[g.end];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${lodgeTalk()}</p></div>
        ${build ? `<div class="choices">${CHOICE.map((c) => `<div class="choice" role="group" aria-label="${L(c.name)}"><span>${c.ico} ${L(c.name)}</span><div class="seg">${c.opts.map((o) => `<button type="button" data-k="${c.k}" data-v="${o.v}" aria-pressed="${g[c.k] === o.v}">${L(o.t)}</button>`).join('')}</div></div>`).join('')}</div>
          <button class="cta" id="movein" type="button">🦫 ${T('住進去試試看！', 'Move in and see!')}</button>`
    : `<div class="progress" aria-label="${T('進度', 'Progress')}">${['move', 'night', 'winter'].map((s) => { const i = g.seq.indexOf(s), cls = i < 0 ? '' : res ? (i === g.seq.length - 1 && !info.ok ? 'now' : 'ok') : i < g.si ? 'ok' : i === g.si ? 'now' : ''; return `<span class="${cls}">${L(STAGE_NAME[s])}${cls === 'ok' ? ' ✓' : ''}</span>`; }).join('')}</div>`}
        ${res ? `<div class="result ${info.ok ? 'good' : 'bad'}"><div class="head"><span class="big">${info.ico}</span><h3>${L(info.name)}${fresh === g.end ? `<span class="new">${T('新結局！', 'New ending!')}</span>` : ''}<small>${T(`第 ${g.runs} 次蓋的家`, `Home no. ${g.runs}`)}</small></h3></div>
          <p>${L(info.story)}</p><p class="real">📍 ${L(info.fact)}</p></div>
          <button class="cta" id="again" type="button">🔨 ${T('改一改，再蓋一次', 'Change it and build again')}</button>` : ''}
        <div class="dex"><h3>${T('我收集到的結局', "Endings I've collected")}<span>${found.length} / ${M.ENDINGS.length}</span></h3>
          <div class="row five">${M.ENDINGS.map((k) => `<div class="${found.includes(k) ? 'got' : 'locked'}${fresh === k ? ' fresh' : ''}"><span class="big">${found.includes(k) ? END[k].ico : '❔'}</span><span>${found.includes(k) ? L(END[k].name) : '？'}</span></div>`).join('')}</div></div>`;
      panel.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => choose(b.dataset.k, b.dataset.k === 'vent' || b.dataset.k === 'mud' ? b.dataset.v === 'true' : b.dataset.v); });
      $('#movein')?.addEventListener('click', moveIn);
      $('#again')?.addEventListener('click', again);
      canvas?.setAttribute('aria-label', T(`切開的工寮：入口在${g.door === 'under' ? '水面下' : '水面上'}，房間在${g.bed === 'high' ? '水面上' : '水面下'}，${g.vent ? '有' : '沒有'}通風口，外牆${g.mud ? '塗了' : '沒塗'}泥巴。`, `A lodge cut open: door ${g.door === 'under' ? 'under' : 'above'} water, room ${g.bed === 'high' ? 'above' : 'below'} the waterline, ${g.vent ? 'with' : 'no'} air vent, ${g.mud ? 'with' : 'no'} mud coat.`));
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    placeSpots(true);
  }
  let damKey = '';
  function updateDam() {
    if (tab !== 'dam' || !$('#m-level')) return;
    const d = dam, hid = M.doorHidden(d.level), hole = M.lowestHole(d.cells), wob = wobbling() >= 0, canMud = wob || d.cells.includes(1);
    const talk = damTalk(), key = `${talk}|${Math.round(d.level * 10)}|${d.sticks}|${d.chew}|${d.fall > 0}|${d.grow < 1}|${d.stars}|${wob}|${canMud}|${hole}`;
    if (key === damKey) return; damKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#m-level').innerHTML = `${d.level.toFixed(1)} <small>/ ${M.LAYERS} ${T('層', 'layers')}</small>`;
    const bar = $('#m-levelbar'); bar.style.width = `${(d.level / M.LAYERS) * 100}%`; bar.className = hid ? 'safe' : 'low';
    $('#m-door').textContent = hid ? T('✓ 藏在水裡', '✓ Under water') : T('露在外面！', 'Showing!');
    $('#m-door').style.color = hid ? '#9df5bf' : '#ffb08a';
    for (let i = 0; i < 3; i++) $(`#ms-${i}`).classList.toggle('done', d.stars[i]);
    if ($('#t-chew')) {
      const busy = d.fall > 0 || d.grow < 1;
      $('#s-chew').textContent = busy ? T('樹倒了', 'Timber!') : `🦷 ${d.chew} / ${M.CHEWS}`;
      $('#s-stick').textContent = T(`還有 ${d.sticks} 根`, `${d.sticks} left`);
      $('#s-mud').textContent = wob ? T('快補漏水！', 'Fix the leak!') : T('把縫補起來', 'Seal the gaps');
      $('#t-chew').classList.toggle('dim', busy);
      $('#t-stick').classList.toggle('dim', d.sticks <= 0 || hole >= M.LAYERS);
      $('#t-mud').classList.toggle('dim', !canMud);
      $('#t-mud').classList.toggle('hot', wob);
      $('#t-stick').classList.toggle('hot', !wob && d.stars[0] && !hid && d.sticks > 0);
    }
    canvas?.setAttribute('aria-label', T(`小溪的側面圖：水壩蓋了 ${d.cells.filter((c) => c).length} 層，其中 ${d.cells.filter((c) => c === 2).length} 層糊了泥巴；水位 ${d.level.toFixed(1)} 層，工寮的入口${hid ? '藏在水面下' : '露在外面'}。${d.storm === 'on' ? '正在下大雨。' : ''}`, `Side view of a stream: the dam has ${d.cells.filter((c) => c).length} layers, ${d.cells.filter((c) => c === 2).length} packed with mud; water level ${d.level.toFixed(1)} layers, lodge door ${hid ? 'hidden under water' : 'showing'}.${d.storm === 'on' ? ' A storm is raging.' : ''}`));
  }
  function placeSpots(force) {
    for (const c of CHOICE) {
      const el = $(`#sp-${c.k}`); if (!el) continue;
      el.hidden = tab !== 'lodge' || lodge.stage !== 'build';
      if (el.hidden && !force) continue;
      const [x, y] = SPOT[c.k]();
      el.style.left = `${sx(x)}px`; el.style.top = `${sy(y)}px`;
      const o = c.opts.find((p) => p.v === lodge[c.k]);
      el.classList.toggle('good', lodge[c.k] === M.BEST[c.k] && found.includes('cozy'));
      el.setAttribute('aria-label', T(`${c.name[0]}：${o.t[0]}（點一下換）`, `${c.name[1]}: ${o.t[1]} (tap to change)`));
    }
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); roarKey = ''; drag = null; fx = []; $('#float').replaceChildren();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'dam' ? 'none' : 'manipulation';
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  const toWorld = (px, py) => [(px - cam.ox) / cam.s, (py - cam.oy) / cam.s];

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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('自然界的土木工程大師', "Nature's master engineer")}</p>
          <h1>${T('河狸的<em>水壩</em>和<em>祕密小屋</em>', "The beaver's <em>dam</em> and <em>secret lodge</em>")}</h1>
          <p class="sub">${T('河狸不住在水壩裡！蓋水壩，是為了把家門藏到水面下。', 'Beavers do not live in their dams! They build them to hide the front door under water.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="dam" aria-selected="${tab === 'dam'}"><span class="n">1</span><span class="t">🪵 ${T('蓋水壩', 'Build the dam')}<small>${T('把水擋高，藏住家門', 'Raise the water, hide the door')}</small></span></button>
          <button type="button" role="tab" data-tab="lodge" aria-selected="${tab === 'lodge'}"><span class="n">2</span><span class="t">🏠 ${T('河狸的家', "The beaver's home")}<small>${T('四個選擇、五種結局', 'Four choices, five endings')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('小溪和池塘', 'Stream and pond')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            ${CHOICE.map((c) => `<button type="button" class="spot" id="sp-${c.k}" hidden><span>${c.ico}</span></button>`).join('')}
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('河狸的三個祕密', 'Three beaver secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🦷</div><h3>${T('橘色的鐵門牙', 'Orange iron teeth')}</h3><p>${T('河狸的門牙前面有一層橘色的琺瑯質，裡面含有鐵，特別硬。後面那一層比較軟、磨得快，所以門牙越咬越利，而且一輩子都在長。', "The front of a beaver's incisors is coated in orange enamel that contains iron and is extra hard. The softer layer behind wears away faster, so the teeth sharpen as they gnaw, and they keep growing all its life.")}</p></article>
            <article><div class="ico">🛰️</div><h3>${T('太空看得到的水壩', 'A dam you can see from space')}</h3><p>${T('世界最長的河狸水壩在加拿大的木水牛國家公園，大約有 800 多公尺長，是好幾代河狸家族接力蓋出來的。科學家是在衛星影像上發現它的。', "The longest beaver dam in the world is in Canada's Wood Buffalo National Park. It is a little over 800 metres long and was built by several generations of beaver families. Scientists first spotted it in satellite images.")}</p></article>
            <article><div class="ico">🔥</div><h3>${T('濕地是綠色避難所', 'Wetlands are green shelters')}</h3><p>${T('水壩把水留下來，四周的土地變得濕濕的，乾旱時也有水。科學家比對衛星影像發現，野火燒過時，有河狸水壩的河岸常常還是綠的。所以美國和英國有些地方，正在把河狸請回野外。', 'A dam holds water back, soaking the land around it and keeping it wet through droughts. Comparing satellite images, scientists found that streamsides with beaver dams often stay green when wildfire sweeps through. That is why parts of the US and the UK are bringing beavers back to the wild.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：太空看得到的水壩、水面下的祕密入口、橘色的鐵門牙，還有能擋野火的濕地。', 'This experiment game goes with this episode of Science Good Listen: a dam you can see from space, a secret underwater door, orange iron teeth and wetlands that stand up to wildfire.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽故事', 'Listen on Universe Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); damKey = '';
    canvas.style.touchAction = tab === 'dam' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; roarKey = ''; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    for (const c of CHOICE) $(`#sp-${c.k}`).onclick = () => flip(c.k);
    const at = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.onpointerdown = (e) => {
      if (tab !== 'dam' || dam.done) return;
      const [px, py] = at(e), tr = trayPos();
      for (const k of ['stick', 'mud']) if (Math.hypot(px - tr[k].x, py - tr[k].y) < tr[k].r + 10) { drag = { kind: k, x: px, y: py, x0: px, y0: py, moved: false }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒抓到也沒關係 */ } ac(); return; }
      const [x, y] = toWorld(px, py), b = damBody();
      if (overDam(x, y)) tapDam(layerAt(y));
      else if ((Math.abs(x - TREE.x) < 50 && y < TREE.y + 14 && y > TREE.y - 160) || (dam.bu < 0.3 && Math.hypot(x - b.x, y - b.y + 20) < 44)) chew();
    };
    canvas.onpointermove = (e) => { if (!drag) return; const [px, py] = at(e); drag.x = px; drag.y = py; if (Math.hypot(px - drag.x0, py - drag.y0) > 12) drag.moved = true; };
    canvas.onpointerup = (e) => {
      if (!drag) return; const d = drag; drag = null;
      if (!d.moved) { if (d.kind === 'stick') putStick(); else putMud(); return; }
      const [x, y0] = toWorld(...at(e)), y = y0 - 20 / cam.s;
      if (overDam(x, y, 34)) { if (d.kind === 'stick') putStick(); else putMud(layerAt(y)); }
    };
    canvas.onpointercancel = () => { drag = null; };
    canvas.onkeydown = (e) => {
      if (tab !== 'dam' || dam.done) return;
      const k = e.key.toLowerCase();
      if (k === ' ' || k === 'enter') { if (wobbling() >= 0) putMud(); else if (dam.sticks > 0 && M.lowestHole(dam.cells) < M.LAYERS) putStick(); else if (dam.cells.includes(1)) putMud(); else chew(); e.preventDefault(); }
      else if (k === 'c' || k === '1') chew(); else if (k === 's' || k === '2') putStick(); else if (k === 'm' || k === '3') putMud();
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
      if (tab === 'dam') { stepDam(dt); drawDam(); } else { for (const p of fx) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.rot += p.vr * dt; } fx = fx.filter((p) => p.life > 0); stepLodge(dt); drawLodge(); }
      screen(); placeSpots();
    }
  }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__beaver = { dam, lodge, chew, putStick, putMud, tapDam, startStorm, setTab, choose, flip, moveIn, again, layerAt, trayPos, DAMX, BED, LH, TREE,
      /** 測試用：不畫圖，直接讓時間往前跑幾秒。 */
      fast(seconds, step = 0.05) { for (let t = 0; t < seconds; t += step) { if (tab === 'dam') stepDam(step); else stepLodge(step); } },
      get found() { return found; }, get cam() { return cam; }, get tab() { return tab; } };
  }
})();
