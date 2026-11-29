'use strict';
// 星光偵探——戴上四副「宇宙眼鏡」找出看不見的光，再打開星星的時光膠囊。規則和數字來自 starlight-model.js。
(() => {
  const C = window.CONFIG, M = window.StarlightModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'glass';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- 文字 ----------
  const BAND = {
    visible: { ico: '👁️', name: ['可見光', 'Visible light'], scope: ['哈伯太空望遠鏡', 'Hubble Space Telescope'], color: '#ffd75a', key: '1' },
    infrared: { ico: '🔴', name: ['紅外線', 'Infrared'], scope: ['史匹哲太空望遠鏡', 'Spitzer Space Telescope'], color: '#ff6a4d', key: '2' },
    xray: { ico: '🔵', name: ['X 射線', 'X-rays'], scope: ['錢卓拉 X 射線天文台', 'Chandra X-ray Observatory'], color: '#5ab8ff', key: '3' },
    radio: { ico: '📻', name: ['無線電波', 'Radio waves'], scope: ['電波望遠鏡', 'Radio telescope'], color: '#c38cff', key: '4' },
  };
  const GROUND_SAY = {
    visible: ['<b>可見光</b>穿得過大氣層，所以地面上也有很多望遠鏡。可是<b>雲飄過來就看不到</b>了，白天太陽也太亮。', '<b>Visible light</b> gets through the air, so there are lots of telescopes on the ground. But <b>a passing cloud blocks the view</b>, and in the daytime the Sun is far too bright.'],
    infrared: ['<b>紅外線</b>大部分被空氣裡的<b>水氣</b>吸掉了，只剩一點點，糊糊的看不清楚。', 'Most <b>infrared</b> is soaked up by the <b>water vapour</b> in the air. Only a little gets through, all faint and fuzzy.'],
    xray: ['什麼都看不到！<b>X 射線完全被大氣層擋住了</b>。大氣層像一條厚棉被，也保護了地上的我們。', 'Nothing at all! <b>X-rays are completely blocked by the atmosphere</b>. The air is like a thick blanket that also protects us on the ground.'],
    radio: ['<b>無線電波</b>穿得過大氣層，連雲也擋不住，所以<b>電波望遠鏡可以蓋在地面上</b>。', '<b>Radio waves</b> pass right through the air, even through clouds, so <b>radio telescopes can be built on the ground</b>.'],
  };
  const TARGET = {
    r1: { name: ['跑得超快的小粒子', 'Super-fast particles'], what: ['衝擊波把小粒子推得快得不得了，它們在磁場裡繞圈圈，發出無線電波。', 'The shock wave flings tiny particles to enormous speeds. They spiral around in magnetic fields and give off radio waves.'] },
    v1: { name: ['撞上濃氣體的衝擊波', 'Shock wave hitting thick gas'], what: ['爆炸的衝擊波撞上比較濃的氣體，發出我們眼睛看得到的光。哈伯拍到的就是這些亮亮的地方。', 'Where the blast wave slams into thicker gas, it glows with light our eyes can see. These bright spots are what Hubble photographed.'] },
    v2: { name: ['發光的氣體細絲', 'Glowing threads of gas'], what: ['細細的發光氣體，像煙火留下的煙。可見光只看得到這一點點。', 'Thin threads of glowing gas, like smoke left by fireworks. In visible light this is about all you can see.'] },
    i1: { name: ['被烤熱的宇宙灰塵', 'Heated space dust'], what: ['小小的灰塵被衝擊波掃過、烤熱，發出紅外線。眼睛看不到，史匹哲看得到。', 'Tiny dust grains swept up and heated by the shock wave give off infrared. Our eyes miss it, but Spitzer could see it.'] },
    i2: { name: ['溫溫的塵埃雲', 'A warm dust cloud'], what: ['熱熱的塵埃在紅外線裡發亮，像用熱像儀看暖暖的東西。', 'Warm dust shines in infrared, like a warm object seen with a heat camera.'] },
    x1: { name: ['超高溫的衝擊波', 'A super-hot shock wave'], what: ['衝擊波後面的氣體有好幾百萬度，熱到發出 X 射線！', 'The gas just behind the shock wave is millions of degrees, hot enough to give off X-rays!'] },
    x2: { name: ['爆炸丟出來的熱氣團', 'A hot clump from the blast'], what: ['星星爆炸時丟出來的東西，被加熱到發出 X 射線。錢卓拉專門看這種超熱的東西。', 'Material thrown out by the exploding star, heated until it gives off X-rays. Chandra is built to see super-hot things like this.'] },
    b1: { name: ['星星寶寶', 'A baby star'], what: ['藏在塵埃裡、正在長大的星星。可見光被塵埃擋住，紅外線穿得過來。', 'A star growing up inside the dust. Dust blocks visible light, but infrared gets through.'] },
    b2: { name: ['星星寶寶', 'A baby star'], what: ['又一顆！它周圍的塵埃被它暖暖的光照亮了。', 'Another one! Its warm glow lights up the dust around it.'] },
    b3: { name: ['星星寶寶', 'A baby star'], what: ['第三顆！韋伯太空望遠鏡就是用紅外線看塵埃裡的星星和最遙遠的星系。', 'The third! The Webb Space Telescope uses infrared to see stars inside dust and the most distant galaxies.'] },
  };
  const OBJ = {
    moon: { ico: '🌙', name: ['月亮', 'The Moon'], dist: ['大約 38 萬公里', 'About 384,000 km'], then: ['你剛剛眨了一下眼睛。月光只走 1 秒多，幾乎就是「現在」。', 'You just blinked. Moonlight takes only a little over a second, so it is almost “now”.'] },
    sun: { ico: '☀️', name: ['太陽（剛下山）', 'The Sun (just set)'], dist: ['大約 1.5 億公里', 'About 150 million km'], then: ['大約 8 分鐘前。就算太陽突然熄掉，我們也要過 8 分多鐘才會發現！（千萬不要直接看太陽）', 'About 8 minutes ago. If the Sun suddenly went out, we would not know for over 8 minutes! (Never look straight at the Sun.)'] },
    proxima: { ico: '🔴', name: ['比鄰星', 'Proxima Centauri'], dist: ['4.24 光年，離太陽最近的恆星', '4.24 light-years, the nearest star to the Sun'], then: ['這道光出發的時候，你比現在小 4 歲多，可能還是個小寶寶！它很暗，要用望遠鏡才看得到。', 'When this light set off, you were over 4 years younger, maybe still a baby! It is faint, so you need a telescope to see it.'] },
    polaris: { ico: '⭐', name: ['北極星', 'Polaris, the North Star'], dist: ['大約 430 光年（量出來的數字從 320 到 450 都有）', 'About 430 light-years (measurements range from 320 to 450)'], then: ['大約 400 多年前，差不多是克卜勒看到超新星（1604 年）、伽利略把望遠鏡對準天空（1609 年）的年代。', 'Over 400 years ago, around the time Kepler saw his supernova (1604) and Galileo pointed a telescope at the sky (1609).'] },
    andromeda: { ico: '🌌', name: ['仙女座星系', 'Andromeda Galaxy'], dist: ['250 萬光年，眼睛能看到最遠的東西', '2.5 million light-years, the farthest thing your eyes can see'], then: ['那時候世界上還沒有我們這種人（現代人大約 30 萬年前才出現）。恐龍更早，6,600 萬年前就滅絕了。', 'There were no people like us yet (modern humans appeared only about 300,000 years ago). The dinosaurs had died out much earlier, 66 million years ago.'] },
    jades: { ico: '🔭', name: ['韋伯找到的遙遠星系', 'A faraway galaxy found by Webb'], dist: ['光走了大約 135 億年', 'Its light has travelled for about 13.5 billion years'], then: ['那時候太陽和地球都還沒誕生（地球大約 45 億年前才形成），宇宙才 3 億歲左右。只有韋伯用紅外線才看得到它。', 'The Sun and Earth did not exist yet (Earth formed about 4.5 billion years ago), and the universe was only about 300 million years old. Only Webb, using infrared, can see it.'] },
  };
  const EVENT = {
    telescope: { ico: '🔭', name: ['望遠鏡看星星（1609）', 'Telescope (1609)'] },
    humans: { ico: '🧍', name: ['現代人出現', 'Modern humans'] },
    dinos: { ico: '🦖', name: ['恐龍滅絕', 'Dinosaurs die out'] },
    earth: { ico: '🌍', name: ['地球誕生', 'Earth forms'] },
    bigbang: { ico: '💥', name: ['宇宙誕生', 'Universe begins'] },
  };
  const EPS = [
    ['EP.116', '隱形的光芒：用神奇的太空望遠鏡，看見「看不見」的宇宙', 'Invisible light: amazing space telescopes see the “unseeable” universe', 'https://play.kidsci.app/ep/116/'],
    ['EP.119', '穿越光年的對話：從哥白尼到哈伯，揭開宇宙的「時光膠囊」', 'A conversation across light-years: from Copernicus to Hubble, opening the universe’s “time capsules”', 'https://play.kidsci.app/ep/119/'],
    ['EP.120', '宇宙透視眼：從「W」女王到不可見光的彩色秘密', 'Cosmic X-ray eyes: from the “W” queen to the colourful secrets of invisible light', 'https://play.kidsci.app/ep/120/'],
  ];
  function ago(id, long = false) {
    const r = M.readable(M.object(id).seconds);
    if (r.unit === 's') return T(`${r.n} 秒`, `${r.n} seconds`);
    if (r.unit === 'min') { const s = Math.round(r.s / 10) * 10; return T(`${r.n} 分 ${s} 秒`, `${r.n} min ${s} s`); }
    if (r.unit === 'yr') return r.n >= 100 ? T(`大約 ${Math.round(r.n / 10) * 10} 年`, `about ${Math.round(r.n / 10) * 10} years`) : T(`${r.n} 年`, `${r.n} years`);
    if (r.unit === 'wan') return T(`${r.n} 萬年`, `${(r.n / 100).toLocaleString('en-US')} million years`);
    return T(`${r.n} 億年`, `${r.n / 10} billion years`) + (long ? '' : '');
  }

  // ---------- 狀態 ----------
  let album = load('kidsci-starlight-album', []).filter((k) => k === 'kepler' || k === 'nursery');
  let capsules = load('kidsci-starlight-capsules', []).filter((k) => OBJ[k]);
  const LENS0 = { x: -60, y: 20 };
  const gl = { stage: 'ground', band: 'visible', lens: { ...LENS0 }, tried: [], found: [], babies: [], dwell: 0, dwellId: null, launchT: 0, stack: [], stackT: [], note: '', noteId: null, noteT: 0, idle: 0, fresh: null, clouds: [] };
  const tm = { step: 'pointers', lip: [], ruler: 0, dragging: false, polaris: false, spin: null, spun: false, w: [], open: null, photon: null, tl: null, note: '', noteT: 0, missP: null, done: false, hint: null, angle: 0, idle: 0 };
  function resetClouds() { gl.clouds = [{ x: -420, y: -40, w: 150, h: 60, v: 26 }, { x: 160, y: 90, w: 120, h: 48, v: 20 }]; }
  resetClouds();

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
  const VIEW = { glass: { x0: -300, x1: 300, y0: -222, y1: 222 }, time: { x0: -320, x1: 320, y0: -234, y1: 234 } };
  const view = { ...VIEW.glass };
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
  function emoji(ch1, x, y, size) { ctx.font = `${size}px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch1, x, y); }
  function glow(c, x, y, r, rgb, a = 1) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.45, `rgba(${rgb},${a * 0.45})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  function spikes(c, x, y, len, rgb, a = 1, n = 6) {
    c.strokeStyle = `rgba(${rgb},${a})`; c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const ang = (i * Math.PI * 2) / n + Math.PI / 2; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); c.stroke(); }
  }

  // ---------- 預先畫好的「照片」：同一片天空，四種光看到的樣子 ----------
  const LX0 = -320, LY0 = -240, LW = 640, LH = 480, LS = 1.5;
  const STARS = (() => { const r = rng(7); return Array.from({ length: 170 }, () => ({ x: LX0 + r() * LW, y: LY0 + r() * LH, s: 0.5 + r() ** 3 * 2.2, tw: r() * 6.28, red: r() })); })();
  function makeLayer(draw) {
    const c = document.createElement('canvas'); c.width = LW * LS; c.height = LH * LS;
    const x = c.getContext('2d'); x.setTransform(LS, 0, 0, LS, -LX0 * LS, -LY0 * LS); draw(x, rng(99)); return c;
  }
  function bg(x, top, bottom) { const g = x.createLinearGradient(0, LY0, 0, LY0 + LH); g.addColorStop(0, top); g.addColorStop(1, bottom); x.fillStyle = g; x.fillRect(LX0, LY0, LW, LH); }
  function starsOn(x, rgbFn, k = 1) { for (const s of STARS) { const c = rgbFn(s); if (!c) continue; x.fillStyle = `rgba(${c},${Math.min(1, 0.35 + s.s * 0.3) * k})`; x.beginPath(); x.arc(s.x, s.y, s.s * 0.8, 0, 7); x.fill(); } }
  const ring = (r, inner, outer, north = 0) => { let a = r() * Math.PI * 2; if (north && r() < north) a = -Math.PI * (0.05 + r() * 0.9); const d = M.SHELL * (inner + r() * (outer - inner)); return [Math.cos(a) * d, Math.sin(a) * d, a]; };
  const tgt = (list, id) => list.find((t) => t.id === id);
  const KT = M.KEPLER_TARGETS, NT = M.NURSERY_TARGETS;
  const LAYERS = {};
  function buildLayers() {
    LAYERS.kepler = {
      visible: makeLayer((x, r) => {
        bg(x, '#04060f', '#070a18'); starsOn(x, () => '255,250,235');
        x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 30; i++) { const [, , a] = ring(r, 0.9, 1, 0.8); const d = M.SHELL * (0.86 + r() * 0.16); x.strokeStyle = `rgba(255,215,120,${0.18 + r() * 0.3})`; x.lineWidth = 1 + r() * 2.2; x.beginPath(); x.arc(0, 0, d, a, a + 0.08 + r() * 0.3); x.stroke(); }
        for (let i = 0; i < 16; i++) { const [px, py] = ring(r, 0.85, 1.02, 0.85); glow(x, px, py, 8 + r() * 10, '255,210,120', 0.18); }
        for (const id of ['v1', 'v2']) { const t = tgt(KT, id); glow(x, t.x, t.y, 30, '255,220,130', 0.85); glow(x, t.x, t.y, 9, '255,255,235', 1); for (let k = 0; k < 4; k++) { x.strokeStyle = 'rgba(255,230,160,.7)'; x.lineWidth = 1.4; x.beginPath(); x.arc(0, 0, Math.hypot(t.x, t.y) + (k - 1.5) * 5, Math.atan2(t.y, t.x) - 0.2, Math.atan2(t.y, t.x) + 0.2); x.stroke(); } }
      }),
      infrared: makeLayer((x, r) => {
        bg(x, '#0d0405', '#120606'); starsOn(x, (s) => (s.red > 0.3 ? '255,170,140' : null), 0.8);
        x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 26; i++) { const px = (r() - 0.5) * 200, py = (r() - 0.5) * 200; glow(x, px, py, 14 + r() * 20, '160,40,30', 0.12); }
        for (let i = 0; i < 80; i++) { const [px, py] = ring(r, 0.8, 1.06, 0.55); glow(x, px, py, 10 + r() * 16, `255,${90 + Math.floor(r() * 60)},60`, 0.22 + r() * 0.2); }
        for (const id of ['i1', 'i2']) { const t = tgt(KT, id); glow(x, t.x, t.y, 38, '255,100,60', 0.9); glow(x, t.x, t.y, 14, '255,210,170', 0.9); }
      }),
      xray: makeLayer((x, r) => {
        bg(x, '#02040c', '#030716');
        for (let i = 0; i < 7; i++) glow(x, LX0 + r() * LW, LY0 + r() * LH, 4, '140,200,255', 0.8);
        x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 60; i++) { const a = r() * 6.28, d = r() * M.SHELL * 0.82; glow(x, Math.cos(a) * d, Math.sin(a) * d, 14 + r() * 22, r() < 0.5 ? '70,220,160' : '60,140,255', 0.13 + r() * 0.15); }
        for (let i = 0; i < 110; i++) { const [px, py] = ring(r, 0.9, 1.04); glow(x, px, py, 8 + r() * 12, '90,170,255', 0.3 + r() * 0.2); }
        x.strokeStyle = 'rgba(170,225,255,.55)'; x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, M.SHELL * 1.02, 0, 7); x.stroke();
        const t1 = tgt(KT, 'x1'), a1 = Math.atan2(t1.y, t1.x); glow(x, t1.x, t1.y, 36, '150,215,255', 0.95); x.strokeStyle = 'rgba(235,248,255,.95)'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, Math.hypot(t1.x, t1.y), a1 - 0.22, a1 + 0.22); x.stroke();
        const t2 = tgt(KT, 'x2'); glow(x, t2.x, t2.y, 36, '110,255,180', 0.9); glow(x, t2.x, t2.y, 12, '230,255,240', 1);
      }),
      radio: makeLayer((x, r) => {
        bg(x, '#07030d', '#0b0416');
        x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 160; i++) { const a = (i / 160) * Math.PI * 2; glow(x, Math.cos(a) * M.SHELL * 0.97, Math.sin(a) * M.SHELL * 0.97, 26, '170,100,255', 0.09 + 0.05 * Math.sin(a * 3)); }
        for (const [px, py] of [[-230, -150], [220, 160], [250, -170]]) { glow(x, px - 9, py, 8, '200,140,255', 0.7); glow(x, px + 9, py, 8, '200,140,255', 0.7); glow(x, px, py, 2.5, '255,255,255', 1); }
        const t = tgt(KT, 'r1'); glow(x, t.x, t.y, 38, '255,110,230', 0.95); glow(x, t.x, t.y, 12, '255,220,250', 1);
        void r;
      }),
    };
    // 塵埃雲：一根像柱子的塵埃，裡面藏著星星寶寶
    const pillar = (x, fill, edge) => {
      x.beginPath(); x.moveTo(-95, 250);
      for (let y = 250; y >= -140; y -= 10) x.lineTo(-62 - 18 * Math.sin(y * 0.02) - (y < -60 ? (y + 60) * 0.3 : 0), y);
      x.quadraticCurveTo(-60, -190, -12, -188); x.quadraticCurveTo(48, -186, 46, -128);
      for (let y = -128; y <= 250; y += 10) x.lineTo(46 + 16 * Math.sin(y * 0.025 + 1) + (y > 120 ? (y - 120) * 0.25 : 0), y);
      x.closePath(); x.fillStyle = fill; x.fill(); if (edge) { x.strokeStyle = edge; x.lineWidth = 4; x.stroke(); }
    };
    LAYERS.nursery = {
      visible: makeLayer((x, r) => {
        bg(x, '#06101c', '#0b1424'); x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 70; i++) glow(x, LX0 + r() * LW, LY0 + r() * LH, 40 + r() * 70, r() < 0.55 ? '50,170,190' : '230,140,80', 0.14 + r() * 0.14);
        starsOn(x, () => '235,245,255', 0.7);
        x.globalCompositeOperation = 'source-over'; pillar(x, '#2b1c16', 'rgba(255,190,130,.55)');
        for (let i = 0; i < 30; i++) { x.fillStyle = `rgba(70,45,35,${0.3 + r() * 0.4})`; x.beginPath(); x.ellipse(-30 + (r() - 0.5) * 80, -150 + r() * 380, 8 + r() * 14, 5 + r() * 9, r() * 3, 0, 7); x.fill(); }
      }),
      infrared: makeLayer((x, r) => {
        bg(x, '#0e0608', '#140708'); x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 60; i++) glow(x, LX0 + r() * LW, LY0 + r() * LH, 40 + r() * 60, '170,70,40', 0.06 + r() * 0.06);
        for (const s of STARS) { glow(x, s.x, s.y, 2 + s.s * 1.6, '255,220,200', 0.85); }
        for (let i = 0; i < 90; i++) glow(x, LX0 + r() * LW, LY0 + r() * LH, 1.5 + r() * 2, '255,235,220', 0.8);
        x.globalCompositeOperation = 'source-over'; pillar(x, 'rgba(120,55,40,.28)', 'rgba(255,150,100,.35)');
        x.globalCompositeOperation = 'lighter';
        for (const t of NT) { glow(x, t.x, t.y, 34, '255,120,80', 0.75); glow(x, t.x, t.y, 9, '255,250,235', 1); spikes(x, t.x, t.y, 30, '255,230,210', 0.8); }
      }),
      xray: makeLayer((x, r) => { bg(x, '#02040c', '#030716'); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) glow(x, LX0 + r() * LW, LY0 + r() * LH, 4, '140,200,255', 0.6); }),
      radio: makeLayer((x, r) => { bg(x, '#07030d', '#0b0416'); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) glow(x, -10 + (r() - 0.5) * 120, -150 + r() * 380, 30 + r() * 30, '150,90,230', 0.05); }),
    };
  }
  function drawLayer(c, at = { x: 0, y: 0, s: 1 }) { ctx.drawImage(c, at.x + LX0 * at.s, at.y + LY0 * at.s, LW * at.s, LH * at.s); }

  // ---------- 宇宙眼鏡 ----------
  const LR = 74;
  const inSpace = () => gl.stage !== 'ground' && gl.stage !== 'launch';
  const targets = () => (gl.stage === 'nursery' || gl.stage === 'done' ? NT : KT);
  const foundList = () => (gl.stage === 'nursery' || gl.stage === 'done' ? gl.babies : gl.found);
  const lensOn = () => ['ground', 'kepler', 'nursery'].includes(gl.stage);
  const layerSet = () => (gl.stage === 'nursery' || gl.stage === 'done' ? LAYERS.nursery : LAYERS.kepler);
  function cloudAt(x, y) {
    if (inSpace()) return 0;
    let c = 0; for (const k of gl.clouds) { const d = Math.hypot((x - k.x) / k.w, (y - k.y) / k.h); c = Math.max(c, clamp(1.25 - d, 0, 1)); }
    return c;
  }
  function gsay(text) { gl.note = text; gl.noteT = 4; }
  function setBand(id) {
    if (!BAND[id] || !lensOn()) return;
    ac(); gl.band = id; gl.dwell = 0; gl.idle = 0;
    pop({ visible: 660, infrared: 440, xray: 990, radio: 330 }[id], 0.1);
    if (gl.stage === 'ground') {
      if (!gl.tried.includes(id)) gl.tried.push(id);
      gsay('ground'); if (!M.clear(id, false)) { tone('square', 180, 120, 0.25, 0.08); if (!reduce) shake = 0.12; }
    } else gl.note = '';
    renderPanel();
  }
  function moveLens(x, y) {
    if (!lensOn()) return;
    gl.lens.x = clamp(x, -280, 280); gl.lens.y = clamp(y, -205, 205); gl.idle = 0;
    if (gl.stage === 'ground' && !gl.tried.includes(gl.band)) { gl.tried.push(gl.band); renderPanel(); }
  }
  function launch() {
    if (gl.stage !== 'ground' || gl.tried.length < 4) return;
    ac(); gl.stage = 'launch'; gl.launchT = 0; gl.note = ''; boom(0.55); setRoar(0.5, 180);
    if (!reduce) shake = 0.6; renderPanel();
  }
  function find(t) {
    const list = foundList(); if (list.includes(t.id)) return;
    list.push(t.id); gl.dwell = 0; gl.fresh = t.id; gl.noteId = t.id; gsay('found');
    ding(); tone('sine', 1200, 1800, 0.25, 0.05, 0.15); floatText(T('找到了！', 'Found it!'), t.x, t.y - 40);
    if (gl.stage === 'kepler' && gl.found.length >= KT.length) { gl.stage = 'stack'; gl.stack = []; gl.stackT = []; gl.note = ''; setTimeout(() => ding(), 300); }
    if (gl.stage === 'nursery' && gl.babies.length >= NT.length) { gl.stage = 'done'; gl.revealT = 0; gl.note = ''; addAlbum('nursery'); boom(0.3); }
    renderPanel();
  }
  function addAlbum(id) { if (!album.includes(id)) { album.push(id); save('kidsci-starlight-album', album); } }
  function stackLayer(id) {
    if (gl.stage !== 'stack' || gl.stack.includes(id) || !M.COMPOSITE.includes(id)) return;
    ac(); gl.stack.push(id); gl.stackT.push(0); burst('bandpass', 400, 2400, 0.5, 0.25, 0, 2); pop(500 + gl.stack.length * 160, 0.1);
    if (gl.stack.length === M.COMPOSITE.length) { addAlbum('kepler'); setTimeout(() => { ding(); setTimeout(ding, 220); }, 700); floatText(T('完整的合照！', 'The full picture!'), 0, -150); }
    renderPanel();
  }
  function goNursery() {
    if (gl.stage !== 'stack' || gl.stack.length < M.COMPOSITE.length) return;
    ac(); gl.stage = 'nursery'; gl.band = 'visible'; gl.lens = { x: 110, y: -60 }; gl.babies = []; gl.note = ''; gl.idle = 0; pop(600, 0.1); renderPanel();
  }
  function replayGlass() {
    Object.assign(gl, { stage: 'ground', band: 'visible', lens: { ...LENS0 }, tried: [], found: [], babies: [], dwell: 0, dwellId: null, launchT: 0, stack: [], stackT: [], note: '', noteId: null, noteT: 0, idle: 0, fresh: null });
    resetClouds(); renderPanel();
  }
  function stepGlass(dt) {
    gl.noteT = Math.max(0, gl.noteT - dt); gl.idle += dt;
    for (const k of gl.clouds) { k.x += k.v * dt; if (k.x > 460) k.x = -460; }
    if (gl.stage === 'launch') {
      gl.launchT += dt / (reduce ? 0.6 : 3);
      setRoar(gl.launchT < 0.75 ? 0.5 : Math.max(0, 0.5 * (1 - (gl.launchT - 0.75) * 4)), 180);
      if (gl.launchT >= 1) { gl.stage = 'kepler'; gl.band = 'visible'; stopRoar(); ding(); floatText(T('到太空了！', 'In space!'), 0, -120); renderPanel(); }
      return;
    }
    if (gl.stage === 'done') gl.revealT = Math.min(1, (gl.revealT || 0) + dt / (reduce ? 0.2 : 1.5));
    if (gl.stage === 'stack') gl.stackT = gl.stackT.map((t) => Math.min(1, t + dt / (reduce ? 0.2 : 0.9)));
    if (!lensOn()) return;
    const { x, y } = gl.lens, list = targets(), done = foundList(), cloud = cloudAt(x, y);
    const ok = M.clear(gl.band, inSpace(), cloud);
    const t = ok ? M.under(list, x, y, gl.band, done) : null;
    if (t) { if (gl.dwellId !== t.id) { gl.dwellId = t.id; gl.dwell = 0; } gl.dwell += dt; if (gl.dwell >= M.DWELL) find(t); } else { gl.dwell = 0; gl.dwellId = null; }
    // 戴錯眼鏡、或被雲擋住：隊長提醒一下
    const wrong = !t && M.wrongBand(list, x, y, gl.band, done), blocked = !t && !ok && M.under(list, x, y, gl.band, done);
    const key = blocked ? (cloud > M.CLOUD_BLOCK && gl.band === 'visible' ? 'cloud' : 'blocked') : wrong ? 'wrong' : '';
    if (key && gl.note !== key && !((gl.note === 'found' || gl.note === 'ground') && gl.noteT > 0)) { gsay(key); updateTalk(); } else if (key && gl.note === key) gl.noteT = Math.max(gl.noteT, 1);
  }
  function drawSkyBase() {
    screen(); ctx.fillStyle = '#03050d'; ctx.fillRect(0, 0, cw, ch); world();
    const ls = layerSet();
    ctx.globalAlpha = gl.stage === 'nursery' ? 0.45 : 0.2; drawLayer(ls.visible);
    if (gl.stage === 'done') { ctx.globalAlpha = 0.45; drawLayer(ls.visible); ctx.globalAlpha = 0.9 * clamp(gl.revealT || 0, 0, 1); drawLayer(ls.infrared); }
    ctx.globalAlpha = 1;
    for (const s of STARS) { if (s.s < 1.4) continue; ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.3 * Math.sin(time * 2 + s.tw)})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.s * 0.7, 0, 7); ctx.fill(); }
  }
  function drawGround(off) {
    // 地面：山、天文台的圓頂和電波望遠鏡
    ctx.save(); ctx.translate(0, off);
    const g = ctx.createLinearGradient(0, 120, 0, 230); g.addColorStop(0, 'rgba(70,110,190,0)'); g.addColorStop(1, 'rgba(70,110,190,.45)'); ctx.fillStyle = g; ctx.fillRect(-400, 120, 800, 120);
    ctx.fillStyle = '#10182a'; ctx.beginPath(); ctx.moveTo(-400, 260); for (let x = -400; x <= 400; x += 20) ctx.lineTo(x, 196 - 16 * Math.sin(x * 0.012) - 9 * Math.sin(x * 0.037 + 1)); ctx.lineTo(400, 260); ctx.fill();
    ctx.fillStyle = '#c9d2e0'; ctx.beginPath(); ctx.arc(-232, 196, 22, Math.PI, 0); ctx.fill(); ctx.fillRect(-254, 196, 44, 16);
    ctx.fillStyle = '#26324a'; ctx.fillRect(-236, 174, 8, 22);
    ctx.strokeStyle = '#c9d2e0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(236, 214); ctx.lineTo(236, 190); ctx.stroke();
    ctx.fillStyle = '#dfe6ef'; ctx.beginPath(); ctx.ellipse(236, 184, 22, 9, -0.5, 0, Math.PI); ctx.fill();
    ctx.restore();
  }
  function drawEarthBelow(a) {
    if (a <= 0) return;
    ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(0, 980, 760, 0, 980, 830); g.addColorStop(0, '#2b6fd0'); g.addColorStop(0.9, '#7fd0ff'); g.addColorStop(1, 'rgba(127,208,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 980, 830, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; for (const [x, w] of [[-160, 60], [40, 90], [210, 50]]) { ctx.beginPath(); ctx.ellipse(x, 214, w, 5, 0, 0, 7); ctx.fill(); }
    // 太空望遠鏡
    ctx.save(); ctx.translate(-238, 170 + Math.sin(time) * 3); ctx.rotate(-0.25);
    ctx.fillStyle = '#4a6da8'; ctx.fillRect(-44, -9, 22, 18); ctx.fillRect(22, -9, 22, 18);
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1; for (const x0 of [-44, 22]) for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x0 + k * 5.5, -9); ctx.lineTo(x0 + k * 5.5, 9); ctx.stroke(); }
    ctx.fillStyle = '#d6dce6'; ctx.beginPath(); ctx.roundRect(-20, -12, 40, 24, 6); ctx.fill(); ctx.fillStyle = '#26324a'; ctx.beginPath(); ctx.ellipse(-20, 0, 4, 11, 0, 0, 7); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function drawClouds(a = 1) {
    for (const k of gl.clouds) for (const [dx, dy, s] of [[0, 0, 1], [-0.5, 0.15, 0.7], [0.5, 0.1, 0.75], [0.15, -0.35, 0.6]]) {
      ctx.fillStyle = `rgba(120,132,160,${0.82 * a})`; ctx.beginPath(); ctx.ellipse(k.x + dx * k.w, k.y + dy * k.h, k.w * 0.55 * s, k.h * 0.6 * s, 0, 0, 7); ctx.fill();
    }
  }
  function drawLens() {
    const { x, y } = gl.lens, b = BAND[gl.band], space = inSpace(), cloud = cloudAt(x, y), list = targets(), done = foundList();
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, LR, 0, 7); ctx.clip();
    ctx.fillStyle = '#000'; ctx.fillRect(x - LR, y - LR, LR * 2, LR * 2);
    const light = space ? 1 : M.groundLight(gl.band, cloud);
    if (light > 0.01) { ctx.globalAlpha = light; const j = space ? 0 : Math.sin(time * 23) * 0.6; drawLayer(layerSet()[gl.band], { x: j, y: -j, s: 1 }); ctx.globalAlpha = 1; }
    if (!space && !M.clear(gl.band, false)) {
      ctx.fillStyle = 'rgba(60,80,120,.62)'; ctx.fillRect(x - LR, y - LR, LR * 2, LR * 2);
      for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(200,215,240,${rnd(0.05, 0.18)})`; ctx.fillRect(x - LR + rnd(LR * 2), y - LR + rnd(LR * 2), 3, 3); }
    }
    ctx.restore();
    if (!space && !M.clear(gl.band, false)) { emoji('🚫', x, y - 6, 30); label(gl.band === 'xray' ? T('被大氣層擋住', 'Blocked by air') : T('水氣吸掉大部分', 'Soaked up by water vapour'), x, y + 26, { size: 12.5 }); }
    // 找到一半的進度圈
    if (gl.dwell > 0) { ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, LR - 9, -Math.PI / 2, -Math.PI / 2 + (gl.dwell / M.DWELL) * Math.PI * 2); ctx.stroke(); }
    // 鏡框和把手
    ctx.strokeStyle = '#5a4222'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + LR * 0.74, y + LR * 0.74); ctx.lineTo(x + LR * 1.28, y + LR * 1.28); ctx.stroke();
    ctx.strokeStyle = '#8a6a3c'; ctx.lineWidth = 8; ctx.stroke();
    ctx.strokeStyle = b.color; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y, LR, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, LR - 4, -2.6, -1.4); ctx.stroke();
    label(`${b.ico} ${L(b.name)}`, x, y - LR - 15, { size: 13.5, color: b.color });
    void list; void done;
  }
  function drawMarks() {
    const list = targets(), done = foundList();
    for (const t of list) {
      if (!done.includes(t.id)) continue;
      const c = BAND[t.band].color, p = gl.fresh === t.id ? 1 + 0.15 * Math.sin(time * 8) : 1;
      ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(t.x, t.y, 13 * p, 0, 7); ctx.stroke();
      ctx.fillStyle = c; ctx.font = '800 15px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✓', t.x, t.y + 1);
    }
    // 太久沒找到：在一個還沒找到的地方閃一下
    if (gl.idle > 9 && lensOn()) {
      const t = list.find((q) => !done.includes(q.id) && q.band === gl.band && (inSpace() || M.clear(q.band, false))) || list.find((q) => !done.includes(q.id) && (inSpace() || M.clear(q.band, false)));
      if (t) { const k = (time * 0.8) % 1; ctx.strokeStyle = `rgba(255,243,176,${1 - k})`; ctx.lineWidth = 3; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.arc(t.x, t.y, 16 + k * 30, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    }
  }
  function drawStack() {
    screen(); ctx.fillStyle = '#03050d'; ctx.fillRect(0, 0, cw, ch); world();
    for (const s of STARS) { ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.2 * Math.sin(time * 2 + s.tw)})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.s * 0.6, 0, 7); ctx.fill(); }
    const R = 170, full = gl.stack.length === M.COMPOSITE.length, from = { visible: [-250, -150], infrared: [250, -150], xray: [0, 210] };
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    if (!gl.stack.length) { label(T('把三張照片疊在這裡', 'Stack the three pictures here'), 0, 0, { size: 16 }); label(T('👉 按右邊的按鈕', '👉 Use the buttons'), 0, 26, { size: 13, color: '#cfe3f1' }); }
    const grow = full ? 1 + 0.025 * Math.sin(time * 1.6) : 1;
    gl.stack.forEach((id, i) => {
      const k = ease(gl.stackT[i] || 0), [fx, fy] = from[id], s = mix(0.35, 1, k) * grow, cx = mix(fx, 0, k), cy = mix(fy, 0, k);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.beginPath(); ctx.arc(cx, cy, R * s, 0, 7); ctx.clip();
      drawLayer(LAYERS.kepler[id], { x: cx, y: cy, s }); ctx.restore();
    });
    if (full) {
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2.5;
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.4, r0 = M.SHELL * grow + 8, r1 = r0 + 22 + 6 * Math.sin(time * 3); ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); ctx.beginPath(); ctx.arc(Math.cos(a) * r1, Math.sin(a) * r1, 3, 0, 7); ctx.fill(); }
      label(T('每秒 2,000 公里，還在變大！', '2,000 km every second, still growing!'), 0, -200, { size: 15, color: '#fff3b0' });
    }
    const legend = M.COMPOSITE.map((id) => `${gl.stack.includes(id) ? '■' : '□'} ${L(BAND[id].scope).replace('太空望遠鏡', '').replace(' Space Telescope', '').replace(' X 射線天文台', '').replace(' X-ray Observatory', '')}・${L(BAND[id].name)}`);
    M.COMPOSITE.forEach((id, i) => label(legend[i], -180 + i * 180, 205, { size: 12.5, color: BAND[id].color }));
  }
  function drawGlass() {
    if (gl.stage === 'stack') return drawStack();
    const space = inSpace(), lt = gl.stage === 'launch' ? ease(gl.launchT) : space ? 1 : 0;
    drawSkyBase();
    const ts = gl.stage === 'nursery' || gl.stage === 'done' ? 1 : 0;
    // 目標的虛線圈
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.arc(0, ts ? 20 : 0, ts ? 190 : M.SHELL + 26, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    label(ts ? T('🎯 塵埃雲：星星的育嬰室', '🎯 A dust cloud: a star nursery') : T('🎯 克卜勒超新星殘骸（1604 年爆炸）', "🎯 Kepler's supernova remnant (exploded in 1604)"), 0, -205, { size: 13.5, color: '#e8f0ff' });
    if (lt < 1) { ctx.fillStyle = `rgba(60,95,160,${0.22 * (1 - lt)})`; ctx.fillRect(-400, -300, 800, 600); }
    drawMarks();
    if (lensOn()) drawLens();
    if (lt < 1) { drawClouds(1 - lt); drawGround(lt * 300); }
    drawEarthBelow(gl.stage === 'launch' ? clamp((gl.launchT - 0.55) * 2.5, 0, 1) : space ? 1 : 0);
    if (gl.stage === 'launch') {
      const k = ease(gl.launchT), rx = -232 + k * 120, ry = 170 - k * 460;
      for (let i = 0; i < 14; i++) { const f = i / 14; ctx.fillStyle = `rgba(220,225,235,${0.35 * (1 - f)})`; ctx.beginPath(); ctx.arc(rx - f * 30 * k - 1, ry + 30 + f * 120, 8 + f * 18, 0, 7); ctx.fill(); }
      ctx.save(); ctx.translate(rx, ry); ctx.rotate(0.25);
      glow(ctx, 0, 34, 22, '255,170,60', 0.9);
      ctx.fillStyle = '#eef2f8'; ctx.beginPath(); ctx.moveTo(0, -36); ctx.quadraticCurveTo(13, -18, 11, 22); ctx.lineTo(-11, 22); ctx.quadraticCurveTo(-13, -18, 0, -36); ctx.fill();
      ctx.fillStyle = '#e24b3b'; ctx.beginPath(); ctx.moveTo(-11, 10); ctx.lineTo(-20, 28); ctx.lineTo(-10, 22); ctx.fill(); ctx.beginPath(); ctx.moveTo(11, 10); ctx.lineTo(20, 28); ctx.lineTo(10, 22); ctx.fill();
      ctx.fillStyle = '#5ab8ff'; ctx.beginPath(); ctx.arc(0, -10, 5, 0, 7); ctx.fill();
      ctx.restore();
    }
    label(space ? T('🛰️ 望遠鏡在太空', '🛰️ Telescope in space') : T('🏔️ 望遠鏡在地面', '🏔️ Telescope on the ground'), -232, space ? 128 : 150, { size: 12.5, color: '#cfe3f1' });
    if (lensOn() && gl.idle > 2.5 && !gl.found.length && gl.stage === 'ground' && gl.tried.length < 2) { const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); emoji('👆', gl.lens.x + 30 + t * 30, gl.lens.y + 40, 40); ctx.globalAlpha = 1; }
  }

  // ---------- 星星時光機 ----------
  const P = M.POLARIS, KID = { x: 6, y: 146 };
  const BG = (() => { const r = rng(21); return Array.from({ length: 150 }, () => ({ x: -340 + r() * 680, y: -250 + r() * 400, s: 0.4 + r() ** 3 * 1.6, tw: r() * 6.28 })); })();
  const EXTRA = [ // 用來混淆的星星：指針線上 3 倍和 7 倍的地方，還有小熊座比較亮的帝星
    { id: 'd3', ...M.pointerAt(3.1), mag: 1.2 }, { id: 'd7', ...M.pointerAt(7.2), mag: 1.3 }, { id: 'kochab', x: P.x + 40, y: P.y + 48, mag: 1.9 },
    { id: 'u1', x: P.x + 16, y: P.y + 16, mag: 0.9 }, { id: 'u2', x: P.x + 22, y: P.y + 34, mag: 0.9 }, { id: 'u3', x: P.x + 62, y: P.y + 44, mag: 1.2 }, { id: 'u4', x: P.x + 58, y: P.y + 26, mag: 1 },
  ];
  const CAP = { moon: { x: 232, y: 34 }, proxima: { x: 150, y: 118 }, andromeda: { x: 222, y: -98 }, jades: { x: -40, y: 72 } };
  const SUN = { x: -298, y: 176 };
  const rot = (p) => (tm.angle ? M.spin(p, tm.angle) : p);
  const lipDone = () => tm.lip.length >= 2;
  function things() {
    const out = [];
    for (const s of M.DIPPER) out.push({ kind: 'dipper', id: s.id, ...rot(s) });
    M.CASSIOPEIA.forEach((s, i) => out.push({ kind: 'w', id: s.id, i, ...rot(s) }));
    out.push({ kind: 'polaris', id: 'polaris', ...rot(P) });
    for (const s of EXTRA) out.push({ kind: 'plain', id: s.id, ...rot(s) });
    for (const id of Object.keys(CAP)) out.push({ kind: 'cap', id, ...rot(CAP[id]), big: id === 'moon' ? 22 : 14 });
    out.push({ kind: 'cap', id: 'sun', x: SUN.x + 10, y: SUN.y - 22, big: 26 });
    return out;
  }
  function pickAt(x, y) {
    const r = Math.max(16, 24 / cam.s);
    let best = null, bd = Infinity;
    for (const t of things()) { const d = Math.hypot(t.x - x, t.y - y) - (t.big || 0); if (d < r && d < bd) { best = t; bd = d; } }
    return best;
  }
  function tsay(k) { tm.note = k; tm.noteT = 5; }
  function tap(t) {
    if (!t || tm.spin) return;
    ac(); tm.idle = 0;
    if (t.kind === 'cap') return openCapsule(t.id);
    if (t.kind === 'polaris') { if (tm.polaris) return openCapsule('polaris'); tsay(lipDone() ? 'measure' : 'guess'); pop(420, 0.08); return renderPanel(); }
    if (tm.step === 'pointers' && t.kind === 'dipper') {
      if ((t.id === 'merak' || t.id === 'dubhe') && !tm.lip.includes(t.id)) {
        tm.lip.push(t.id); pop(600 + tm.lip.length * 160, 0.12); tm.note = '';
        if (lipDone()) { tm.step = 'ruler'; tm.ruler = 0; floatText(T('勺口！', 'The pointers!'), t.x, t.y - 30); }
      } else if (!tm.lip.includes(t.id)) { tsay('notlip'); tone('square', 230, 160, 0.16, 0.08); }
      return renderPanel();
    }
    if (tm.step === 'w' && t.kind === 'w') return tapW(t.i);
    if (t.kind === 'w' && !tm.polaris) { tsay('wlater'); pop(420, 0.08); return renderPanel(); }
    tsay(t.kind === 'dipper' ? 'dipper' : t.kind === 'w' ? 'wdone' : t.id === 'kochab' ? 'kochab' : 'plain'); pop(420, 0.08); renderPanel();
  }
  function setRuler(r) {
    if (tm.step !== 'ruler') return;
    const before = Math.floor(tm.ruler); tm.ruler = clamp(r, 0, 8.5); tm.idle = 0;
    if (Math.floor(tm.ruler) !== before && Math.floor(tm.ruler) > 0) pop(380 + Math.floor(tm.ruler) * 70, 0.07);
    updateRuler();
  }
  function release() {
    if (tm.step !== 'ruler') return;
    ac(); tm.dragging = false; const j = M.judge(tm.ruler);
    if (j === 'ok') {
      tm.ruler = M.POINTER_RATIO; tm.polaris = true; tm.step = 'spin'; tm.missP = null; tm.note = 'found';
      ding(); setTimeout(() => pop(1560, 0.08), 260); floatText(T('北極星！', 'Polaris!'), P.x, P.y - 30);
      setTimeout(() => spinNight(), reduce ? 200 : 900);
    } else { tm.missP = M.pointerAt(tm.ruler); tsay(j); tone('square', 220, 150, 0.2, 0.1); if (!reduce) shake = 0.12; }
    renderPanel();
  }
  function spinNight() {
    if (!tm.polaris || tm.spin) return;
    ac(); tm.spin = { t: 0 }; tm.note = 'spin'; tone('sine', 300, 900, reduce ? 0.6 : 5, 0.05); renderPanel();
  }
  function tapW(i) {
    if (tm.step !== 'w') return;
    ac();
    if (!M.wOk(tm.w, i)) { tsay(tm.w.includes(i) ? 'wsame' : 'wbad'); tone('square', 230, 160, 0.16, 0.08); return renderPanel(); }
    tm.w.push(i); pop(560 + tm.w.length * 120, 0.12); tm.note = '';
    if (M.wDone(tm.w)) { tm.step = 'free'; tm.note = 'wdone'; ding(); floatText(T('仙后座的 W！', "Cassiopeia's W!"), M.CASSIOPEIA[2].x, M.CASSIOPEIA[2].y - 36); checkTimeDone(); }
    renderPanel();
  }
  function openCapsule(id) {
    if (!OBJ[id] || (id === 'polaris' && !tm.polaris) || tm.spin) return;
    ac(); tm.idle = 0;
    const from = id === 'sun' ? { x: SUN.x + 14, y: SUN.y - 26 } : rot(id === 'polaris' ? P : CAP[id]);
    tm.open = id; tm.photon = { t: 0, from }; tm.tl = { from: tm.tl ? tm.tl.to : 0, to: M.timelinePos(M.object(id).seconds), t: 0 }; tm.note = 'cap';
    tone('sine', 1500, 300, 1.2, 0.07); burst('bandpass', 3000, 600, 1, 0.08, 0, 3);
    if (!capsules.includes(id)) { capsules.push(id); save('kidsci-starlight-capsules', capsules); tm.freshCap = id; } else tm.freshCap = null;
    checkTimeDone(); renderPanel();
  }
  function checkTimeDone() {
    if (tm.done || !tm.polaris || !tm.spun || !M.wDone(tm.w) || capsules.length < M.OBJECTS.length) return;
    tm.done = true; setTimeout(() => { boom(0.3); ding(); floatText(T('星光偵探出任務成功！', 'Mission complete, starlight detective!'), 0, -60); renderPanel(); }, 1300);
  }
  function replayTime() { Object.assign(tm, { step: 'pointers', lip: [], ruler: 0, dragging: false, polaris: false, spin: null, spun: false, w: [], open: null, photon: null, tl: null, note: '', noteT: 0, missP: null, done: false, angle: 0, idle: 0 }); renderPanel(); }
  function stepTime(dt) {
    tm.noteT = Math.max(0, tm.noteT - dt); tm.idle += dt;
    if (tm.spin) {
      tm.spin.t += dt / (reduce ? 1.2 : 6);
      tm.angle = -Math.PI * 2 * ease(Math.min(1, tm.spin.t));
      if (tm.spin.t >= 1) { tm.spin = null; tm.angle = 0; tm.spun = true; if (tm.step === 'spin') tm.step = 'w'; tm.note = 'spun'; pop(880, 0.08); checkTimeDone(); renderPanel(); }
    }
    if (tm.photon) { tm.photon.t += dt / (reduce ? 0.3 : 1.2); if (tm.photon.t >= 1) { tm.photon = null; ding(); } }
    if (tm.tl && !tm.photon) tm.tl.t = Math.min(1, tm.tl.t + dt / (reduce ? 0.2 : 1.1));
  }
  function star(x, y, mag, col = '255,250,235') {
    const r = 1.2 + mag * 1.5;
    glow(ctx, x, y, r * 3.2, col, 0.35); ctx.fillStyle = `rgb(${col})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  function ring2(x, y, r, col, dash = true) { ctx.strokeStyle = col; ctx.lineWidth = 2.5; if (dash) ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  function drawTime() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#040818'); g.addColorStop(0.7, '#13204a'); g.addColorStop(1, '#2c3b6e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    glow(ctx, SUN.x, SUN.y + 30, 190, '255,140,80', 0.45); glow(ctx, SUN.x, SUN.y + 10, 90, '255,210,120', 0.6);
    // 星軌（快轉的時候）
    if (tm.spin || tm.spun) {
      const span = tm.spin ? tm.angle : 0;
      if (span) {
        const trail = (p, col, w) => { const d = Math.hypot(p.x - P.x, p.y - P.y), a0 = Math.atan2(p.y - P.y, p.x - P.x); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(P.x, P.y, d, a0 + span, a0, false); ctx.stroke(); };
        for (const s of BG) if (s.s > 1) trail(s, 'rgba(190,210,255,.25)', 1);
        for (const s of [...M.DIPPER, ...M.CASSIOPEIA]) trail(s, 'rgba(255,240,200,.45)', 1.6);
        trail(CAP.andromeda, 'rgba(200,180,255,.35)', 2); trail(CAP.moon, 'rgba(255,250,220,.3)', 4);
      }
    }
    for (const s of BG) { const p = rot(s); ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.3 * Math.sin(time * 2 + s.tw)})`; ctx.beginPath(); ctx.arc(p.x, p.y, s.s, 0, 7); ctx.fill(); }
    // 北斗七星的勺子（淡淡的線幫忙看出形狀）
    const dp = M.DIPPER.map(rot), dd = (i) => dp[i];
    ctx.strokeStyle = 'rgba(180,210,255,.3)'; ctx.lineWidth = 1.6; ctx.beginPath();
    [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]].forEach(([a, b]) => { ctx.moveTo(dd(a).x, dd(a).y); ctx.lineTo(dd(b).x, dd(b).y); }); ctx.stroke();
    // 量尺：從天璇經過天樞，一段一段延長
    if (tm.step === 'ruler' || tm.polaris) {
      const m = rot(M.star('merak')), d = rot(M.star('dubhe')), ux = (d.x - m.x) / M.POINTER_GAP, uy = (d.y - m.y) / M.POINTER_GAP, len = (tm.polaris ? M.POINTER_RATIO : tm.ruler) * M.POINTER_GAP;
      const ex = d.x + ux * len, ey = d.y + uy * len;
      ctx.strokeStyle = tm.polaris ? 'rgba(255,243,176,.55)' : '#fff3b0'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]);
      if (!tm.polaris) {
        for (let k = 1; k <= Math.floor(tm.ruler + 1e-6); k++) { const qx = d.x + ux * k * M.POINTER_GAP, qy = d.y + uy * k * M.POINTER_GAP; ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(qx, qy, 3.5, 0, 7); ctx.fill(); label(String(k), qx - uy * 14, qy + ux * 14, { size: 12, color: '#fff3b0' }); }
        glow(ctx, ex, ey, 22, '255,243,176', 0.6); ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(ex, ey, 7, 0, 7); ctx.fill();
        if (tm.ruler < 0.3) { const t = (time * 0.8) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); emoji('👆', d.x + ux * (8 + t * 60), d.y + uy * (8 + t * 60) + 26, 34); ctx.globalAlpha = 1; }
      }
    }
    if (tm.missP) { const q = rot(tm.missP); ctx.strokeStyle = '#ff8a7a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(q.x - 9, q.y - 9); ctx.lineTo(q.x + 9, q.y + 9); ctx.moveTo(q.x + 9, q.y - 9); ctx.lineTo(q.x - 9, q.y + 9); ctx.stroke(); }
    dp.forEach((p, i) => { const lip = i < 2 && tm.lip.includes(M.DIPPER[i].id); star(p.x, p.y, 1.7, lip ? '255,230,140' : '250,250,255'); if (lip) ring2(p.x, p.y, 13 + Math.sin(time * 5), '#ffd75a', false); });
    for (const s of EXTRA) { const p = rot(s); star(p.x, p.y, s.mag); }
    // 仙后座
    const wp = M.CASSIOPEIA.map(rot);
    if (tm.w.length > 1) { ctx.strokeStyle = '#ffd75a'; ctx.lineWidth = 3; ctx.beginPath(); tm.w.forEach((i, k) => (k ? ctx.lineTo(wp[i].x, wp[i].y) : ctx.moveTo(wp[i].x, wp[i].y))); ctx.stroke(); }
    wp.forEach((p, i) => { star(p.x, p.y, 1.6); if (tm.w.includes(i)) ring2(p.x, p.y, 11, '#ffd75a', false); });
    if (tm.step === 'w' && !tm.w.length && !tm.spin) { const k = (time * 0.9) % 1; for (const i of [0, 4]) ring2(wp[i].x, wp[i].y, 10 + k * 14, `rgba(255,215,90,${1 - k})`); }
    // 北極星：跟其他星星差不多亮，找到之後才發光
    const pp = rot(P);
    if (tm.polaris) { glow(ctx, pp.x, pp.y, 34 + 4 * Math.sin(time * 3), '255,240,170', 0.55); }
    star(pp.x, pp.y, 1.4, tm.polaris ? '255,245,200' : '250,250,255');
    if (tm.polaris) label(T('北極星', 'Polaris'), pp.x, pp.y - 24, { size: 14, color: '#fff3b0' });
    // 月亮、仙女座、比鄰星、遙遠星系
    const mp = rot(CAP.moon);
    ctx.fillStyle = '#fff6dc'; ctx.beginPath(); ctx.arc(mp.x, mp.y, 20, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a2650'; ctx.beginPath(); ctx.arc(mp.x - 9, mp.y - 4, 18, 0, 7); ctx.fill();
    glow(ctx, mp.x, mp.y, 44, '255,246,220', 0.18);
    const ap = rot(CAP.andromeda);
    ctx.save(); ctx.translate(ap.x, ap.y); ctx.rotate(-0.6); ctx.scale(1, 0.35); glow(ctx, 0, 0, 30, '210,200,255', 0.55); glow(ctx, 0, 0, 9, '255,250,240', 0.9); ctx.restore();
    const xp = rot(CAP.proxima); star(xp.x, xp.y, 0.5, '255,120,90');
    const jp = rot(CAP.jades); glow(ctx, jp.x, jp.y, 7, '255,90,70', 0.9);
    if (!tm.spin) {
      for (const id of ['proxima', 'jades']) { const p = rot(CAP[id]); ring2(p.x, p.y, 14 + 2 * Math.sin(time * 3), capsules.includes(id) ? 'rgba(255,215,90,.8)' : 'rgba(200,220,255,.6)'); label('🔭', p.x + 20, p.y - 14, { size: 13 }); }
      const ids = ['moon', 'andromeda', 'proxima', 'jades', 'sun'];
      for (const id of ids) { if (!capsules.includes(id)) continue; const p = id === 'sun' ? { x: SUN.x + 30, y: SUN.y - 34 } : rot(CAP[id]); label('✓', p.x + 18, p.y + 16, { size: 13, color: '#ffd75a' }); }
      if (tm.polaris && capsules.includes('polaris')) label('✓', pp.x + 14, pp.y + 14, { size: 13, color: '#ffd75a' });
    }
    // 地平線、小朋友和望遠鏡
    ctx.fillStyle = '#0b1226'; ctx.beginPath(); ctx.moveTo(-400, 300); for (let x = -400; x <= 400; x += 16) ctx.lineTo(x, 156 - 10 * Math.sin(x * 0.011 + 2) - 6 * Math.sin(x * 0.04)); ctx.lineTo(400, 300); ctx.fill();
    ctx.fillStyle = '#16213d'; ctx.fillRect(-400, 172, 800, 80);
    ctx.save(); ctx.translate(KID.x, KID.y);
    ctx.fillStyle = '#26345c'; ctx.beginPath(); ctx.arc(-10, -14, 7, 0, 7); ctx.fill(); ctx.fillRect(-15, -8, 10, 16);
    ctx.strokeStyle = '#9fb4e0'; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-4, -12); ctx.lineTo(16, -26); ctx.stroke();
    ctx.strokeStyle = '#26345c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(6, -18); ctx.lineTo(0, 6); ctx.moveTo(6, -18); ctx.lineTo(14, 6); ctx.stroke();
    ctx.restore();
    // 光子飛過來
    if (tm.photon) {
      const k = ease(tm.photon.t), f = tm.photon.from, px = mix(f.x, KID.x + 16, k), py = mix(f.y, KID.y - 26, k);
      ctx.strokeStyle = 'rgba(255,243,176,.5)'; ctx.lineWidth = 3; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(px, py); ctx.stroke(); ctx.setLineDash([]);
      glow(ctx, px, py, 20, '255,243,176', 1); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, 4, 0, 7); ctx.fill();
    }
    drawTimeline();
    if (tm.step === 'pointers' && !tm.lip.length && tm.idle > 3 && !tm.spin) { const k = (time * 0.9) % 1; for (const i of [0, 1]) ring2(dp[i].x, dp[i].y, 10 + k * 16, `rgba(255,215,90,${1 - k})`); }
    if (tm.hint) { const q = tm.hint; const k = (time * 1.2) % 1; ring2(q.x, q.y, 12 + k * 22, `rgba(255,243,176,${1 - k})`); }
  }
  function drawTimeline() {
    const x0 = -290, x1 = 290, y = 204, X = (p) => mix(x0, x1, p);
    ctx.strokeStyle = 'rgba(200,215,255,.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    label(T('現在', 'Now'), x0 + 4, y - 16, { size: 11.5, color: '#cfe3f1' });
    M.EVENTS.forEach((e, i) => {
      const p = M.timelinePos(e.years * M.YEAR_S), x = X(p), up = i % 2 === 0;
      ctx.strokeStyle = 'rgba(200,215,255,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5); ctx.stroke();
      emoji(EVENT[e.id].ico, x, up ? y - 15 : y + 15, 15);
    });
    for (const id of capsules) { const x = X(M.timelinePos(M.object(id).seconds)); ctx.fillStyle = '#ffd75a'; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fill(); }
    if (tm.tl && tm.open) {
      const p = mix(tm.tl.from, tm.tl.to, ease(tm.tl.t)), x = X(p);
      ctx.fillStyle = 'rgba(255,215,90,.25)'; ctx.fillRect(x0, y - 4, x - x0, 8);
      glow(ctx, x, y, 16, '255,215,90', 0.9); ctx.fillStyle = '#ffd75a'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
      if (tm.tl.t >= 1) label(`${OBJ[tm.open].ico} ${T(`${ago(tm.open)}前`, `${ago(tm.open)} ago`)}`, x, y - 30, { size: 13.5, color: '#ffd75a' });
    }
  }

  // ---------- 版面 ----------
  function glassTalk() {
    const n = gl.note && gl.noteT > 0 ? gl.note : '';
    if (gl.stage === 'launch') return T('<b>3、2、1，發射！</b>火箭把望遠鏡送到大氣層外面。', '<b>3, 2, 1, lift-off!</b> The rocket carries the telescope beyond the atmosphere.');
    if (n === 'found' && gl.noteId) { const t = TARGET[gl.noteId]; return T(`找到了：<b>${t.name[0]}</b>！${t.what[0]}`, `Found: <b>${t.name[1]}</b>! ${t.what[1]}`); }
    if (gl.stage === 'stack') return gl.stack.length === M.COMPOSITE.length
      ? T(`這就是三台望遠鏡的<b>合照</b>！只用一種光，故事都不完整。克卜勒超新星 ${M.KEPLER.year} 年爆炸，到現在還以<b>每秒大約 2,000 公里</b>的速度一直變大。`, `This is the three telescopes’ <b>team photo</b>! With only one kind of light, the story is never complete. Kepler’s supernova exploded in ${M.KEPLER.year} and is still growing at <b>about 2,000 km every second</b>.`)
      : T('七個祕密都找到了！科學家會把不同望遠鏡拍的照片<b>疊在一起</b>，每一種光塗上一個顏色。把三張照片疊起來吧！', 'All seven secrets found! Scientists <b>stack</b> pictures from different telescopes, giving each kind of light its own colour. Stack the three pictures!');
    if (n === 'cloud') return T('<b>雲飄過來了！</b>可見光被雲擋住，等雲飄走，或是……把望遠鏡搬到雲上面去？', '<b>A cloud drifted over!</b> Clouds block visible light. Wait for it to pass, or… move the telescope above the clouds?');
    if (n === 'blocked') return T('這裡好像有東西，可是在地面上<b>穿不過大氣層</b>，看不到。', 'Something seems to be here, but from the ground it <b>cannot get through the air</b>.');
    if (n === 'wrong') return T('放大鏡底下好像<b>藏著東西</b>，可是這副眼鏡看不到。<b>換一副眼鏡</b>試試！', 'Something is <b>hiding</b> under the lens, but these glasses cannot see it. <b>Try another pair</b>!');
    if (gl.stage === 'ground') {
      if (n === 'ground') return L(GROUND_SAY[gl.band]);
      if (gl.tried.length >= 4) return T('X 射線和紅外線在地面上幾乎看不到。只好<b>把望遠鏡送上太空</b>！按下發射吧。', 'From the ground you can hardly see X-rays or infrared. The only way is to <b>send the telescope into space</b>! Press launch.');
      return T('天文學家有四副<b>宇宙眼鏡</b>，每一副看得到一種光。我們先在<b>地面上</b>試試看：<b>拖著放大鏡</b>，四副眼鏡都戴戴看！', 'Astronomers have four pairs of <b>cosmic glasses</b>, each seeing a different kind of light. Let’s try them <b>on the ground</b> first: <b>drag the magnifier</b> and try on all four pairs!');
    }
    if (gl.stage === 'nursery') return T('這團塵埃雲裡藏著<b>正在誕生的星星</b>。用可見光看，只有黑黑的塵埃……換<b>紅外線</b>試試！韋伯太空望遠鏡就是用紅外線看穿塵埃的。', 'Stars are <b>being born</b> inside this dust cloud. In visible light you only see dark dust… try <b>infrared</b>! The Webb Space Telescope uses infrared to see through dust.');
    if (gl.stage === 'done') return T('三顆星星寶寶都找到了！<b>光也有我們看不見的顏色</b>，換一副眼鏡，宇宙就說出不一樣的故事。下一步：打開<b>星星的時光膠囊</b>！', 'All three baby stars found! <b>Light comes in colours we cannot see</b>, and every pair of glasses tells a different story. Next: open the <b>stars’ time capsules</b>!');
    return T('到太空了！這裡沒有空氣、沒有雲，四副眼鏡都看得清楚。<b>拖著放大鏡、換眼鏡</b>，找出克卜勒超新星藏的 7 個祕密。', 'We’re in space! No air and no clouds, so all four pairs of glasses work. <b>Drag the magnifier and swap glasses</b> to find the 7 secrets hidden in Kepler’s supernova.');
  }
  function timeTalk() {
    const n = tm.note && (tm.noteT > 0 || ['found', 'spin', 'spun', 'wdone', 'cap'].includes(tm.note)) ? tm.note : '';
    if (tm.done && n !== 'cap') return T('任務完成！看星星就是<b>看過去</b>：月光是 1 秒前的，仙女座的光是 250 萬年前出發的。你已經是<b>星光偵探</b>了！', 'Mission complete! Looking at stars means <b>looking into the past</b>: moonlight is a second old, Andromeda’s light set off 2.5 million years ago. You are a real <b>starlight detective</b>!');
    if (n === 'cap' && tm.open) { const o = OBJ[tm.open]; return T(`你現在看到的${o.name[0]}，是<b>${ago(tm.open)}前</b>出發的光！`, `The ${o.name[1].replace(/^The /, '')} you see now is light that set off <b>${ago(tm.open)} ago</b>!`); }
    if (n === 'guess') return T('你猜它是北極星？先用<b>北斗七星的勺口</b>量量看，才知道對不對！', 'You think that is Polaris? Measure with the <b>Big Dipper’s pointer stars</b> first to be sure!');
    if (n === 'measure') return T('用量尺量量看：從勺口往外<b>拉 5 段</b>，就知道北極星在哪裡。', 'Use the ruler: <b>pull it out 5 lengths</b> from the pointer stars to find Polaris.');
    if (n === 'notlip') return T('那顆不是勺口。<b>勺口</b>是勺子最外邊、裝東西會倒出來的那兩顆星。', 'That is not a pointer star. The <b>pointers</b> are the two stars on the outer edge of the scoop, where things would pour out.');
    if (n === 'short') return T('<b>還不夠遠！</b>那裡只量了 ' + Math.round(tm.ruler * 10) / 10 + ' 段。北極星大約在 <b>5 段</b>的地方。', '<b>Not far enough!</b> That is only ' + Math.round(tm.ruler * 10) / 10 + ' lengths. Polaris is about <b>5 lengths</b> away.');
    if (n === 'long') return T('<b>太遠了，超過了！</b>那裡量了 ' + Math.round(tm.ruler * 10) / 10 + ' 段。往回收一點，大約 <b>5 段</b>。', '<b>Too far, you overshot!</b> That is ' + Math.round(tm.ruler * 10) / 10 + ' lengths. Bring it back to about <b>5 lengths</b>.');
    if (n === 'found' || n === 'spin') return T('找到<b>北極星</b>了！它不是最亮的星喔。看好：我們讓時間<b>快轉一整天</b>……', 'You found <b>Polaris</b>! It is not the brightest star. Now watch: let’s <b>fast-forward a whole day</b>…');
    if (n === 'spun') return T('全部的星星都繞著北極星轉了一圈，<b>只有北極星幾乎不動</b>！因為它就在地球自轉軸指的方向。接下來，在北極星的另一邊找<b>仙后座的 W</b>：從 W 的一端開始，一顆一顆點。', 'Every star circled around Polaris, <b>but Polaris hardly moved</b>! It sits right where Earth’s spin axis points. Next, find <b>Cassiopeia’s W</b> on the other side of Polaris: start at one end and tap the stars in order.');
    if (n === 'wbad') return T('要<b>從 W 的一端開始</b>，然後一顆接著旁邊那一顆，連成 W。', '<b>Start at one end of the W</b>, then tap the star next to it each time to draw the W.');
    if (n === 'wsame') return T('這顆已經連過了，點<b>下一顆</b>。', 'You already joined that one. Tap the <b>next star</b>.');
    if (n === 'wlater') return T('這是仙后座。先用北斗七星找到北極星，等一下再來連它。', 'That is Cassiopeia. Find Polaris with the Big Dipper first, then come back to it.');
    if (n === 'wdone') return T('連好了，這就是<b>仙后座的 W</b>！北斗七星落下去的時候，W 正好升起來，也可以用它找北極星。旁邊模模糊糊的那團光是<b>仙女座星系</b>，點點看！', 'There it is, <b>Cassiopeia’s W</b>! When the Big Dipper is low, the W is high, so it can lead you to Polaris too. The fuzzy patch nearby is the <b>Andromeda Galaxy</b>. Tap it!');
    if (n === 'dipper') return T('這是<b>北斗七星</b>，七顆星排成一支勺子。', 'This is the <b>Big Dipper</b>: seven stars in the shape of a scoop.');
    if (n === 'kochab') return T('這顆比北極星還亮一點，可是<b>它不是北極星</b>！北極星其實不算特別亮。', 'This one is a bit brighter than Polaris, but <b>it is not Polaris</b>! Polaris is not especially bright.');
    if (n === 'plain') return T('這是一顆普通的星星。', 'Just an ordinary star.');
    if (tm.step === 'pointers') return T('看星星就是<b>看過去</b>！先來學找方向：點一點<b>北斗七星勺口</b>的兩顆星。', 'Looking at stars means <b>looking into the past</b>! But first, learn to find north: tap the two <b>pointer stars</b> on the Big Dipper’s scoop.');
    if (tm.step === 'ruler') return T('從勺口畫一條線，<b>拖著黃色的點往外拉</b>，每一段都跟勺口一樣長。拉到差不多 <b>5 段</b>就放手！', 'A line runs out from the pointers. <b>Drag the yellow dot outwards</b>; each length is as long as the gap between the pointers. Let go at about <b>5 lengths</b>!');
    if (tm.step === 'w') return T('在北極星的另一邊，找<b>仙后座的 W</b>：從 W 的一端開始，一顆一顆點。', 'On the other side of Polaris, find <b>Cassiopeia’s W</b>: start at one end and tap the stars in order.');
    return T(`天上每一個亮點都是一顆<b>時光膠囊</b>。點月亮、太陽、星星和星系，看看它們的光是多久以前出發的！（${capsules.length} / ${M.OBJECTS.length}）`, `Every point of light in the sky is a <b>time capsule</b>. Tap the Moon, the Sun, stars and galaxies to see how long ago their light set off! (${capsules.length} / ${M.OBJECTS.length})`);
  }
  const talkHTML = () => (tab === 'glass' ? glassTalk() : timeTalk());
  function updateTalk() { const p = $('#talk'); if (p) { const h = talkHTML(); if (p.innerHTML !== h) p.innerHTML = h; } }
  function updateRuler() { const b = $('#m-ruler'); if (b) b.textContent = T(`${(Math.round(tm.ruler * 10) / 10).toFixed(1)} 段`, `${(Math.round(tm.ruler * 10) / 10).toFixed(1)} lengths`); }
  const CAPS = ['moon', 'sun', 'proxima', 'polaris', 'andromeda', 'jades'];
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const talk = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${talkHTML()}</p></div>`;
    if (tab === 'glass') {
      const nurs = gl.stage === 'nursery' || gl.stage === 'done', list = nurs ? NT : KT, done = nurs ? gl.babies : gl.found;
      const glasses = lensOn() ? `<div class="glasses" role="group" aria-label="${T('四副宇宙眼鏡', 'Four pairs of cosmic glasses')}">${M.BANDS.map((b) => {
        const B = BAND[b.id], tried = gl.stage === 'ground' && gl.tried.includes(b.id), pass = M.clear(b.id, false);
        return `<button type="button" id="g-${b.id}" data-band="${b.id}" aria-pressed="${gl.band === b.id}" style="--c:${B.color}"><span class="ico">${B.ico}</span><span>${L(B.name)}</span>${tried ? `<i class="${pass ? 'ok' : 'no'}">${pass ? T('看得到', 'Gets through') : T('被擋住', 'Blocked')}</i>` : `<i class="key">${B.key}</i>`}</button>`;
      }).join('')}</div><p class="scope">🔭 ${nurs && gl.band === 'infrared' ? T('韋伯太空望遠鏡（紅外線）', 'Webb Space Telescope (infrared)') : gl.stage === 'ground' ? T(`地面上的望遠鏡・${L(BAND[gl.band].name)}`, `Telescope on the ground · ${L(BAND[gl.band].name)}`) : L(BAND[gl.band].scope)}</p>` : '';
      const counts = `<div class="meter"><span>${nurs ? T('找到的星星寶寶', 'Baby stars found') : T('找到的祕密', 'Secrets found')}</span><b>${done.length} <small>/ ${list.length}</small></b><span class="bands">${M.BANDS.filter((b) => list.some((t) => t.band === b.id)).map((b) => { const all = list.filter((t) => t.band === b.id), got = all.filter((t) => done.includes(t.id)).length; return `<em style="--c:${BAND[b.id].color}" class="${got === all.length ? 'full' : ''}">${BAND[b.id].ico} ${got}/${all.length}</em>`; }).join('')}</span></div>`;
      let box = '';
      if (gl.stage === 'ground') box = `${glasses}<button class="cta" id="launch" type="button" ${gl.tried.length < 4 ? 'disabled' : ''}>🚀 ${gl.tried.length < 4 ? T(`先把四副眼鏡都試一下（${gl.tried.length}/4）`, `Try all four pairs first (${gl.tried.length}/4)`) : T('把望遠鏡送上太空！', 'Send the telescope into space!')}</button>${counts}`;
      if (gl.stage === 'launch') box = `<button class="cta" type="button" disabled>🚀 ${T('發射中……', 'Launching…')}</button>`;
      if (gl.stage === 'kepler' || gl.stage === 'nursery') box = `${glasses}${counts}`;
      if (gl.stage === 'stack') {
        const full = gl.stack.length === M.COMPOSITE.length;
        box = `<div class="layers" role="group" aria-label="${T('三張照片', 'Three pictures')}">${M.COMPOSITE.map((id) => `<button type="button" id="l-${id}" data-layer="${id}" style="--c:${BAND[id].color}" ${gl.stack.includes(id) ? 'disabled aria-pressed="true"' : 'aria-pressed="false"'}><span class="ico">${BAND[id].ico}</span><b>${L(BAND[id].scope)}</b><small>${L(BAND[id].name)}</small></button>`).join('')}</div>
          ${full ? `<div class="result"><div class="head"><span class="big">💥</span><h3>${T('克卜勒超新星的合照', "Kepler's supernova team photo")}<small>${T('哈伯＋史匹哲＋錢卓拉', 'Hubble + Spitzer + Chandra')}</small></h3></div><p class="real">📍 ${T(`1604 年，克卜勒在天上看到一顆突然出現的「新星」，其實是一顆星星爆炸了。真的照片是 2000 到 2004 年三台望遠鏡分別拍的，再疊在一起。`, 'In 1604 Kepler saw a “new star” suddenly appear. It was really a star exploding. The real picture was taken by the three telescopes between 2000 and 2004 and then stacked together.')}</p></div>
            <button class="cta next" id="nursery" type="button">${T('下一個目標：塵埃雲裡的星星寶寶 →', 'Next target: baby stars in a dust cloud →')}</button>` : ''}`;
      }
      if (gl.stage === 'done') box = `<div class="result"><div class="head"><span class="big">🌟</span><h3>${T('找到三顆星星寶寶！', 'Three baby stars found!')}<small>${T('紅外線看穿了塵埃', 'Infrared saw through the dust')}</small></h3></div><p class="real">📍 ${T('2021 年發射的韋伯太空望遠鏡，用紅外線看塵埃裡的星星，也看宇宙剛誕生不久時的第一批星系。', 'Launched in 2021, the Webb Space Telescope uses infrared to see stars inside dust, and the very first galaxies from soon after the universe began.')}</p></div>
        <button class="cta next" id="next" type="button">${T('下一步：打開星星的時光膠囊 →', 'Next: open the stars’ time capsules →')}</button><button class="ghost" id="replay" type="button">⟲ ${T('從地面再玩一次', 'Play again from the ground')}</button>`;
      const ms = [gl.tried.length >= 4, inSpace(), gl.found.length >= KT.length, (gl.stage === 'stack' && gl.stack.length === M.COMPOSITE.length) || ['nursery', 'done'].includes(gl.stage), gl.stage === 'done'];
      panel.innerHTML = `${talk}${box}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          ${[T('在地面上試戴四副眼鏡', 'Try all four pairs on the ground'), T('把望遠鏡送上太空', 'Send the telescope into space'), T(`找出超新星的 ${KT.length} 個祕密`, `Find the supernova’s ${KT.length} secrets`), T('把三張照片疊成合照', 'Stack three pictures into one'), T('用紅外線找到 3 顆星星寶寶', 'Find 3 baby stars with infrared')].map((t, i) => `<li class="${ms[i] ? 'done' : ''}">${t}</li>`).join('')}
        </ul>
        <div class="dex"><h3>${T('我的宇宙相簿', 'My space album')}<span>${album.length} / 2</span></h3>
          <div class="row two">${[['kepler', '💥', T('超新星合照', 'Supernova photo')], ['nursery', '🌟', T('星星寶寶', 'Baby stars')]].map(([id, ico, nm]) => `<div class="${album.includes(id) ? 'got' : 'locked'}"><span class="big">${album.includes(id) ? ico : '❔'}</span><span>${nm}</span></div>`).join('')}</div></div>`;
      panel.querySelectorAll('[data-band]').forEach((b) => { b.onclick = () => setBand(b.dataset.band); });
      panel.querySelectorAll('[data-layer]').forEach((b) => { b.onclick = () => stackLayer(b.dataset.layer); });
      $('#launch')?.addEventListener('click', launch);
      $('#nursery')?.addEventListener('click', goNursery);
      $('#next')?.addEventListener('click', () => setTab('time'));
      $('#replay')?.addEventListener('click', replayGlass);
    } else {
      const o = tm.open && OBJ[tm.open];
      let box = '';
      if (tm.step === 'pointers') box = `<button class="ghost" id="hint" type="button">💡 ${T('勺口在哪裡？', 'Where are the pointers?')}</button>`;
      if (tm.step === 'ruler') box = `<div class="meter ruler"><span>📏 ${T('量尺拉到', 'Ruler length')}</span><b id="m-ruler"></b></div>
        <div class="pair"><button class="ghost" id="r-less" type="button">➖ ${T('縮短', 'Shorter')}</button><button class="ghost" id="r-more" type="button">➕ ${T('延長一段', 'One more length')}</button></div>
        <button class="cta" id="r-go" type="button">⭐ ${T('就是這裡！', 'Right here!')}</button>`;
      if (tm.spun) box = `<button class="ghost" id="spin" type="button" ${tm.spin ? 'disabled' : ''}>⏩ ${T('再快轉一天', 'Fast-forward another day')}</button>`;
      const card = o ? `<div class="result capsule"><div class="head"><span class="big">${o.ico}</span><h3>${L(o.name)}${tm.freshCap === tm.open ? `<span class="new">${T('新膠囊！', 'New capsule!')}</span>` : ''}<small>${L(o.dist)}</small></h3></div>
          <p class="tall">⏳ ${T(`光走了 ${ago(tm.open)}`, `Light travel time: ${ago(tm.open)}`)}</p><p>${L(o.then)}</p></div>` : '';
      const ms = [tm.polaris, tm.spun, M.wDone(tm.w), capsules.length >= M.OBJECTS.length];
      panel.innerHTML = `${talk}${box}${card}
        ${tm.done ? `<button class="ghost" id="replay-t" type="button">⟲ ${T('重新找一次北極星', 'Find Polaris again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          ${[T('用北斗七星找到北極星', 'Find Polaris with the Big Dipper'), T('快轉一天：誰不會動？', 'Fast-forward a day: who stays still?'), T('連出仙后座的 W', "Join up Cassiopeia's W"), T(`打開 ${M.OBJECTS.length} 個星光時光膠囊（${capsules.length}/${M.OBJECTS.length}）`, `Open ${M.OBJECTS.length} starlight time capsules (${capsules.length}/${M.OBJECTS.length})`)].map((t, i) => `<li class="${ms[i] ? 'done' : ''}">${t}</li>`).join('')}
        </ul>
        <div class="dex"><h3>${T('星光時光膠囊', 'Starlight time capsules')}<span>${capsules.length} / ${M.OBJECTS.length}</span></h3>
          <div class="row six">${CAPS.map((id) => { const got = capsules.includes(id), lock = id === 'polaris' && !tm.polaris; return `<button type="button" id="c-${id}" data-cap="${id}" class="${got ? 'got' : 'locked'}${tm.freshCap === id && tm.open === id ? ' fresh' : ''}" ${lock || tm.spin ? 'disabled' : ''}><span class="big">${OBJ[id].ico}</span><span>${L(OBJ[id].name).replace('（剛下山）', '').replace(' (just set)', '')}</span><small>${got ? ago(id) : lock ? T('先找到它', 'Find it first') : '？'}</small></button>`; }).join('')}</div>
          <p class="dex-hint">${T('時間軸上：🔭 望遠鏡　🧍 現代人　🦖 恐龍滅絕　🌍 地球誕生　💥 宇宙誕生', 'On the timeline: 🔭 telescope  🧍 modern humans  🦖 dinosaurs die out  🌍 Earth forms  💥 the universe begins')}</p></div>`;
      $('#hint')?.addEventListener('click', () => { ac(); const id = tm.lip.includes('merak') ? 'dubhe' : 'merak'; tm.hint = M.star(id); pop(700, 0.08); });
      $('#r-less')?.addEventListener('click', () => { ac(); setRuler(Math.ceil(tm.ruler) - 1); });
      $('#r-more')?.addEventListener('click', () => { ac(); setRuler(Math.floor(tm.ruler + 1e-6) + 1); });
      $('#r-go')?.addEventListener('click', release);
      $('#spin')?.addEventListener('click', spinNight);
      $('#replay-t')?.addEventListener('click', replayTime);
      panel.querySelectorAll('[data-cap]').forEach((b) => { b.onclick = () => openCapsule(b.dataset.cap); });
      updateRuler();
      if (tm.step !== 'pointers') tm.hint = null;
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    canvas?.setAttribute('aria-label', tab === 'glass'
      ? T(`宇宙眼鏡：${inSpace() ? '望遠鏡在太空' : '望遠鏡在地面'}，現在戴的是${L(BAND[gl.band].name)}眼鏡。用方向鍵移動放大鏡，數字鍵 1 到 4 換眼鏡。`, `Cosmic glasses: the telescope is ${inSpace() ? 'in space' : 'on the ground'}, wearing the ${L(BAND[gl.band].name)} glasses. Arrow keys move the magnifier, number keys 1 to 4 swap glasses.`)
      : T('北邊的夜空：北斗七星、北極星、仙后座、月亮和仙女座星系，下面是時間軸。量尺用方向鍵調整，Enter 確定。', 'The northern night sky: the Big Dipper, Polaris, Cassiopeia, the Moon and the Andromeda Galaxy, with a timeline below. Adjust the ruler with the arrow keys and press Enter.'));
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); $('#float').replaceChildren(); drag = null;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'glass' ? 'none' : 'manipulation';
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  let drag = null;
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };
  function rulerFrom(x, y) {
    const m = M.star('merak'), d = M.star('dubhe'), ux = (d.x - m.x) / M.POINTER_GAP, uy = (d.y - m.y) / M.POINTER_GAP;
    return ((x - d.x) * ux + (y - d.y) * uy) / M.POINTER_GAP;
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
          <p class="eyebrow">🎧 EP.116・EP.119・EP.120 · ${T('星星天文台島', 'Star Observatory Island')}</p>
          <h1>${T('星光<em>偵探</em>：看見看不見的宇宙', 'Starlight <em>detective</em>: seeing the unseen universe')}</h1>
          <p class="sub">${T('光有我們看不見的顏色，而且每一道星光都是從過去寄來的信。', 'Light comes in colours we cannot see, and every beam of starlight is a letter from the past.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="glass" aria-selected="${tab === 'glass'}"><span class="n">1</span><span class="t">🕶️ ${T('宇宙眼鏡', 'Cosmic glasses')}<small>${T('四種光，找出藏起來的東西', 'Four kinds of light, hidden secrets')}</small></span></button>
          <button type="button" role="tab" data-tab="time" aria-selected="${tab === 'time'}"><span class="n">2</span><span class="t">⏳ ${T('星光時光機', 'Starlight time machine')}<small>${T('看星星就是看過去', 'Stargazing is looking into the past')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('望遠鏡的畫面', 'Telescope view')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖：顏色、位置和大小是畫出來的', 'Illustration: colours, positions and sizes are drawn for fun')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('星光的三個祕密', 'Three starlight secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🌈</div><h3>${T('光也有看不見的顏色', 'Light has colours we cannot see')}</h3><p>${T('彩虹紅色的外面還有紅外線、無線電波，紫色的外面還有紫外線、X 射線。眼睛只看得到中間一小段，所以天文學家要用好多種望遠鏡，有些還得送上太空，因為大氣層會擋住 X 射線和大部分的紅外線。', 'Beyond the red end of a rainbow are infrared and radio waves; beyond the violet are ultraviolet and X-rays. Our eyes see only a small slice in the middle, so astronomers use many kinds of telescope, and some must go to space because the air blocks X-rays and most infrared.')}</p></article>
            <article><div class="ico">⏳</div><h3>${T('看星星就是看過去', 'Stargazing is looking into the past')}</h3><p>${T('光一秒鐘可以跑大約 30 萬公里，可是宇宙太大了：月光要 1 秒多、陽光要 8 分多鐘，比鄰星的光要跑 4 年多，仙女座星系的光要跑 250 萬年才到你的眼睛。', 'Light travels about 300,000 km every second, but space is enormous: moonlight takes just over a second, sunlight over 8 minutes, light from Proxima Centauri over 4 years and light from the Andromeda Galaxy 2.5 million years to reach your eyes.')}</p></article>
            <article><div class="ico">⭐</div><h3>${T('北極星幾乎不會動', 'Polaris barely moves')}</h3><p>${T('北極星剛好在地球自轉軸指的方向附近，整片星空繞著它轉，它卻幾乎待在原地，所以古時候的人用它認北方。它不是最亮的星喔！從北斗七星的勺口往外延長大約 5 倍就找得到。', 'Polaris sits almost exactly where Earth’s spin axis points, so the whole sky turns around it while it stays nearly still. That is why people have long used it to find north. It is not the brightest star! Go about 5 times the pointer gap out from the Big Dipper to find it.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${T('這個實驗遊戲來自三集節目', 'This experiment game goes with three episodes')}</h2>
            <ul class="eps">${EPS.map((e) => `<li><a href="${e[3]}"><b>${e[0]}</b> ${lang ? e[2] : e[1]}</a></li>`).join('')}</ul>
            <p>${T('隱形的光、克卜勒超新星的合照、從哥白尼到哈伯的天文故事，還有北斗七星和仙后座。', "Invisible light, Kepler's supernova team photo, the story of astronomy from Copernicus to Hubble, and the Big Dipper and Cassiopeia.")}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的星星天文台島聽故事', 'Listen on Star Observatory Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d');
    canvas.style.touchAction = tab === 'glass' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e);
      if (tab === 'glass') {
        if (!lensOn()) return; ac();
        const off = e.pointerType === 'touch' ? 46 / cam.s : 0;
        drag = { off }; moveLens(x, y - off); canvas.setPointerCapture(e.pointerId); return;
      }
      if (tm.step === 'ruler' && !tm.spin) {
        const r = rulerFrom(x, y), m = M.star('merak'), d = M.star('dubhe'), ux = (d.x - m.x) / M.POINTER_GAP, uy = (d.y - m.y) / M.POINTER_GAP;
        const off = Math.abs((x - d.x) * -uy + (y - d.y) * ux);   // 離量尺的線多遠
        if (off < Math.max(28, 34 / cam.s) && r > -1.5 && r < 9) { ac(); drag = { ruler: true }; tm.dragging = true; setRuler(r); canvas.setPointerCapture(e.pointerId); return; }
      }
      tap(pickAt(x, y));
    };
    canvas.onpointermove = (e) => {
      if (!drag) return; const [x, y] = toWorld(e);
      if (tab === 'glass') moveLens(x, y - drag.off); else if (drag.ruler) setRuler(rulerFrom(x, y));
    };
    canvas.onpointerup = canvas.onpointercancel = () => { if (drag?.ruler) release(); drag = null; };
    canvas.onkeydown = (e) => {
      const k = e.key;
      if (tab === 'glass') {
        const dx = k === 'ArrowLeft' ? -12 : k === 'ArrowRight' ? 12 : 0, dy = k === 'ArrowUp' ? -12 : k === 'ArrowDown' ? 12 : 0;
        if (dx || dy) { ac(); moveLens(gl.lens.x + dx, gl.lens.y + dy); e.preventDefault(); return; }
        const b = Object.keys(BAND).find((id) => BAND[id].key === k); if (b) { setBand(b); e.preventDefault(); }
        return;
      }
      if (tm.step === 'ruler') {
        if (k === 'ArrowRight' || k === 'ArrowUp') { ac(); setRuler(tm.ruler + 0.25); e.preventDefault(); }
        else if (k === 'ArrowLeft' || k === 'ArrowDown') { ac(); setRuler(tm.ruler - 0.25); e.preventDefault(); }
        else if (k === 'Enter' || k === ' ') { release(); e.preventDefault(); }
      } else if ((k === 'Enter' || k === ' ') && tm.hint) { const h = tm.hint; tm.hint = null; tap(things().find((t) => t.id === h.id)); e.preventDefault(); }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  let panelKey = '';
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'glass') { stepGlass(dt); drawGlass(); } else { stepTime(dt); drawTime(); }
      screen();
      // 隊長的話到時間就換回一般的提示
      const key = `${tab}|${gl.noteT > 0}|${tm.noteT > 0}`;
      if (key !== panelKey) { panelKey = key; updateTalk(); }
    }
    requestAnimationFrame(frame);
  }
  buildLayers();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__starlight = { gl, tm, setTab, setBand, moveLens, launch, stackLayer, goNursery, replayGlass, tap: (id) => tap(things().find((t) => t.id === id)), setRuler, release, spinNight, tapW, openCapsule, replayTime, get album() { return album; }, get capsules() { return capsules; }, get cam() { return cam; }, get lang() { return lang; } };
})();
