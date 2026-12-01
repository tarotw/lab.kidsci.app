'use strict';
// 最熱的行星是誰？——冰火探測車（水星黃昏線三關＋金星 13 號），再到金星上空找回著陸器（飆車的雲）。規則和數字來自 hotplanet-model.js。
(() => {
  const C = window.CONFIG, M = window.HotplanetModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'heat';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const TAU = Math.PI * 2;
  const ease = (u) => (u < 0.5 ? 2 * u * u : 1 - ((-2 * u + 2) ** 2) / 2);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字：冰火探測車 ----------
  const LV_TEXT = {
    dusk: { ico: '🌅', name: ['跟著黃昏走', 'Follow the sunset'], short: ['黃昏線', 'Sunset'] },
    wrinkle: { ico: '🪨', name: ['縮小的皺紋', 'Shrinking wrinkles'], short: ['懸崖和坑', 'Cliffs'] },
    backward: { ico: '↩️', name: ['太陽倒退了', 'The Sun backs up'], short: ['太陽倒退', 'Sun reverses'] },
    venera: { ico: '🌋', name: ['金星 13 號', 'Venera 13'], short: ['金星', 'Venus'] },
  };
  const READY = {
    dusk: ['探測車在水星的<b>黃昏線</b>上。前面是<b>白天</b>：430 度！後面是<b>黑夜</b>：零下 180 度！<b>按住 ▶ 前進</b>跟著黃昏線走，待在<b>綠色帶</b>裡，開到 🏁。', 'The rover is on Mercury’s <b>sunset line</b>. Ahead is <b>day</b>: 430&nbsp;°C! Behind is <b>night</b>: −180&nbsp;°C! <b>Hold ▶ Drive</b> to keep up with the sunset line, stay in the <b>green band</b> and reach 🏁.'],
    wrinkle: ['水星在<b>縮小</b>，地面皺出一道道<b>懸崖</b>，還有<b>隕石坑</b>。靠近時按 <b>⤒ 跳</b>！掉進坑會卡住，黑夜就追上來了。', 'Mercury is <b>shrinking</b>, and its ground has wrinkled into <b>cliffs</b>, with <b>craters</b> too. Press <b>⤒ Jump</b> as you get close! Fall into a crater and you get stuck while the night catches up.'],
    backward: ['小心！在水星的某些地方，太陽會<b>停下來、倒退</b>，再往前走。黃昏線倒退的時候，你也要<b>按住 ◀ 倒車</b>！', 'Careful! From some places on Mercury the Sun <b>stops and goes backwards</b>, then moves on again. When the sunset line backs up, you must <b>hold ◀ to reverse</b> too!'],
    venera: ['最後一關：飛到<b>金星</b>，當 1982 年的<b>金星 13 號</b>！這裡<b>白天晚上都是四百六十多度</b>，沒有黃昏線可以躲。落地後趁還沒被烤壞，<b>拍 3 張照片、鑽一份土</b>！', 'Last level: fly to <b>Venus</b> as <b>Venera 13</b> in 1982! Here it is <b>over 460&nbsp;°C day and night</b>, with no sunset line to hide in. Once you land, <b>take 3 photos and drill a soil sample</b> before you cook!'],
  };
  const FAIL = {
    hot: ['<b>烤焦了！</b>你跑太前面，進到<b>白天</b>那一邊，水星的地面被太陽曬到 430 度。', '<b>Fried!</b> You raced ahead into the <b>day side</b>, where the Sun bakes Mercury’s ground to 430&nbsp;°C.'],
    cold: ['<b>凍成冰棒了！</b>黑夜追上你。水星沒有大氣當<b>毯子</b>，太陽一下山，熱就全部跑回太空。', '<b>Frozen solid!</b> The night caught you. Mercury has no air to act as a <b>blanket</b>, so once the Sun sets all the heat escapes to space.'],
    cooked: ['<b>訊號中斷！</b>著陸器被四百六十多度烤壞了，任務還沒做完。金星的<b>二氧化碳毯子</b>把熱關住，連晚上也一樣燙。', '<b>Signal lost!</b> The lander cooked at over 460&nbsp;°C before the job was done. Venus’s <b>carbon-dioxide blanket</b> traps the heat, so even the night is just as hot.'],
  };
  const FIX = {
    hot: ['改進：看到溫度變紅就<b>放開 ▶</b>，讓黃昏線追上來，待在綠色帶裡。', 'Fix: when the thermometer turns red, <b>let go of ▶</b> so the sunset line catches up, and stay in the green band.'],
    hotBack: ['改進：太陽倒退的時候，<b>按住 ◀ 倒車</b>跟著它退。', 'Fix: when the Sun goes backwards, <b>hold ◀</b> and back up with it.'],
    cold: ['改進：<b>按住 ▶</b> 跟上黃昏線，溫度變藍就要加速。', 'Fix: <b>hold ▶</b> to keep up with the sunset line, and speed up when the thermometer turns blue.'],
    coldBump: ['改進：掉進坑、撞到懸崖都會耽誤時間，<b>靠近時先按 ⤒ 跳</b>（看橘色的跳躍提示）。', 'Fix: falling into craters and bumping into cliffs wastes time, so <b>press ⤒ Jump as you get close</b> (follow the orange jump hints).'],
    cooked: ['改進：等<b>綠色方框</b>框住目標再按 📸，拍糊了也要花 15 分鐘傳；有空檔就<b>按住 🔩 鑽土</b>。', 'Fix: wait until the <b>green frame</b> is on a target before pressing 📸, since a blurry photo still takes 15 minutes to send, and <b>hold 🔩 to drill</b> whenever you can.'],
  };
  const CLEAR = {
    dusk: ['<b>到終點了！</b>真的有科學家（2026 年，夏威夷大學）想讓水星探測車這樣<b>跟著黃昏線走</b>：不太熱、不太冷，還有一點陽光可以發電。黃昏線在赤道大約是<b>走路的速度</b>。', '<b>You made it!</b> Real scientists (University of Hawaiʻi, 2026) want a Mercury rover to <b>follow the sunset line</b> just like this: not too hot, not too cold, with a little sunlight for power. On the equator the line moves at about <b>walking speed</b>.'],
    wrinkle: ['<b>闖過皺紋了！</b>水星的肚子慢慢變冷、縮小，表皮就像放久的蘋果一樣皺起來，皺出<b>好幾千條懸崖</b>，有的比 3 公里還高。', '<b>Through the wrinkles!</b> Mercury’s insides are slowly cooling and shrinking, so its skin wrinkles like an old apple, into <b>thousands of cliffs</b>, some more than 3&nbsp;km high.'],
    backward: ['<b>太陽倒退也難不倒你！</b>水星自轉很慢，靠近太陽時又跑得特別快，所以有些地方會看到太陽升起一點、退回去、再升起來。水星的一天（日出到日出）要 <b>176 個地球日</b>，比它的一年 <b>88 天</b>還長！', '<b>Even a backwards Sun can’t stop you!</b> Mercury spins slowly and speeds up when it swings close to the Sun, so from some places the Sun rises a little, slips back, then rises again. A Mercury day (sunrise to sunrise) lasts <b>176 Earth days</b>, longer than its <b>88-day</b> year!'],
    venera: ['<b>任務完成！</b>1982 年 3 月 1 日，金星 13 號落地。它原本只設計撐 <b>32 分鐘</b>，結果撐了 <b>127 分鐘</b>，差不多一部電影那麼久，傳回第一批金星地面的<b>彩色照片</b>，還鑽了一份土來分析。', '<b>Mission accomplished!</b> Venera 13 landed on 1 March 1982. Built to last <b>32 minutes</b>, it kept going for <b>127</b>, about as long as a movie, sent back the first <b>colour pictures</b> of Venus’s surface and drilled a soil sample to analyse.'],
  };
  const REC = {
    venera12: { ico: '📷', name: ['金星 12 號', 'Venera 12'], text: ['1978 年 12 月 21 日落地，可是相機的鏡頭蓋打不開，一張地面照片也沒拍到。工程師找出問題、改好，四年後的金星 13 號就拍到了彩色照片。失敗也是功課！', 'It landed on 21 December 1978, but its camera lens covers would not come off, so it took no pictures of the ground. The engineers worked out why and fixed it, and four years later Venera 13 took colour photos. Failing is homework too!'], how: ['失敗一次', 'Fail once'] },
    venera13: { ico: '🛰️', name: ['金星 13 號', 'Venera 13'], text: ['1982 年 3 月 1 日落在金星上，設計撐 32 分鐘，實際撐了 127 分鐘，傳回第一批金星地面的彩色照片，還鑽了一份土來分析。', 'It landed on Venus on 1 March 1982. Built for 32 minutes, it lasted 127, sent the first colour pictures of the surface of Venus and drilled a soil sample to analyse.'], how: ['過第 4 關', 'Clear level 4'] },
    messenger: { ico: '🛸', name: ['信使號到水星', 'MESSENGER at Mercury'], text: ['第一艘繞著水星轉的太空船（2011 年 3 月 18 日進入軌道）。它拍遍整顆水星，還在南北極永遠照不到太陽的坑底找到冰。', 'The first spacecraft to orbit Mercury (it arrived on 18 March 2011). It mapped the whole planet and found ice on crater floors near the poles that never see the Sun.'], how: ['過第 3 關', 'Clear level 3'] },
    scarp: { ico: '🍎', name: ['水星在縮小', 'Mercury is shrinking'], text: ['2014 年，科學家用信使號的照片數出好幾千條懸崖和皺紋，發現水星縮小得比以前想的還多，就像放久了變皺的蘋果。', 'In 2014 scientists counted thousands of cliffs and wrinkles in MESSENGER’s pictures and found Mercury has shrunk more than anyone thought, like an apple wrinkling as it dries.'], how: ['過第 2 關', 'Clear level 2'] },
    rover: { ico: '🚙', name: ['黃昏線探測車', 'Sunset-line rover'], text: ['2026 年，夏威夷大學的科學家提出：水星探測車可以一直跟著黃昏線走，待在不冷不熱、還有陽光發電的地方。現在還只是構想！', 'In 2026, scientists at the University of Hawaiʻi suggested a Mercury rover could keep following the sunset line, staying where it is neither too hot nor too cold and there is sunlight for power. For now it is just an idea!'], how: ['過第 1 關', 'Clear level 1'] },
  };
  const LEVEL_REC = { dusk: 'rover', wrinkle: 'scarp', backward: 'messenger', venera: 'venera13' };
  const TGT_TEXT = { rock: { ico: '🪨', name: ['石板', 'Rock slab'] }, soil: { ico: '🟤', name: ['土壤', 'Soil'] }, horizon: { ico: '🌄', name: ['地平線', 'Horizon'] } };
  // 金星地面上的三個著陸點（角度是跟著地面一起轉的位置）
  const SITES = [
    { id: 'volcano', ico: '🌋', name: ['大火山', 'the big volcano'], a: -2.25 },
    { id: 'mountain', ico: '⛰️', name: ['高山', 'the tall mountains'], a: -0.15 },
    { id: 'crater', ico: '🕳️', name: ['隕石坑', 'the crater'], a: 1.95 },
  ];
  const CLOUD_KEYS = ['volcano', 'mountain', 'crater', 'race'];

  // ---------- 狀態 ----------
  const saved = load('kidsci-hotplanet-stars', {});
  const stars = { cloud: CLOUD_KEYS.filter((k) => Array.isArray(saved?.cloud) && saved.cloud.includes(k)) };
  const has = (g, k) => stars[g].includes(k);
  function award(g, k) { if (has(g, k)) return false; stars[g].push(k); save('kidsci-hotplanet-stars', stars); return true; }
  let records = load('kidsci-hotplanet-records', []); if (!Array.isArray(records)) records = []; records = records.filter((k) => REC[k]);
  let cleared = load('kidsci-hotplanet-levels', []); if (!Array.isArray(cleared)) cleared = []; cleared = cleared.filter((i) => Number.isInteger(i) && M.LEVELS[i]);
  let best = load('kidsci-hotplanet-best', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  function unlock(id) { if (records.includes(id)) return false; records.push(id); rv.fresh = id; save('kidsci-hotplanet-records', records); return true; }
  const rv = { lv: 0, s: M.start(0), stage: 'ready', result: null, tries: 1, fails: 0, demo: false, auto: false, keys: { fwd: false, back: false }, held: { fwd: false, back: false, cv: false }, jumpQ: false, input: { drive: 0 }, endT: 0, showRec: null, fresh: null, camX: 0, acc: 0, stars: 0, newBest: false, warnT: 0, note: '', noteT: 0 };
  const vn = { stage: 'descend', t: 0, min: 0, scanT: 0, photos: [], blurry: 0, send: 0, drill: 0, drilling: false, flash: 0, snaps: [], passed: false, keyDrill: false };
  const hints = {};
  const cl = { stage: 'intro', round: 0, t: 0, t0: 0, flag: null, landT: 0, anim: null, guess: null, ok: null, raceGuess: null, raceFrom: 0, swirl: 0 };
  const clouds = [
    { r: 205, off: 0, s: 1.15, k: 0 }, { r: 150, off: 0, s: 0.95, k: 1 }, { r: 205, off: 0, s: 1.0, k: 2 },
    { r: 120, off: 0, s: 0.85, k: 3 }, { r: 175, off: 0, s: 1.05, k: 1 },
  ];
  const CLOUD_GAP = [0, 0.78, 2.3, 3.9, 5.4];
  const LANDER_R = 160, FEATURE_R = 92;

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
  const view = { x0: -500, x1: 500, y0: -290, y1: 290 };
  let cam = { s: 1, ox: 0, oy: 0 };
  const wide = () => cw / Math.max(1, ch) > 1.55;
  const viewTarget = () => (tab === 'cloud' ? { x0: -340, x1: 340, y0: -335, y1: 335 } : M.level(rv.lv).planet === 'venus' ? (wide() ? { x0: -330, x1: 330, y0: -235, y1: 185 } : { x0: -305, x1: 305, y0: -250, y1: 185 }) : wide() ? { x0: -300, x1: 300, y0: -232, y1: 112 } : { x0: -215, x1: 215, y0: -250, y1: 112 });
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, viewTarget()); fit();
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
    el.textContent = text; el.style.left = `${clamp(sx(x), Math.min(cw / 2, 160), Math.max(cw / 2, cw - 160))}px`; el.style.top = `${clamp(sy(y), 64, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };
  const STARS = Array.from({ length: 110 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(0.4, 1.5), w: rnd(TAU) }));
  function space(top = '#0a1430', bottom = '#04070f') {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, top); g.addColorStop(1, bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    for (const s of STARS) { ctx.globalAlpha = 0.45 + 0.4 * Math.sin(time * 1.3 + s.w); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * cw, s.y * ch, s.r, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1; world();
  }
  /** 畫面正中央一塊深色底，上面幾行字（用螢幕像素量，手機也不會超出去）。 */
  function pill(lines) {
    screen();
    let w = 0, h = 0;
    for (const [t, size] of lines) { ctx.font = `900 ${size}px system-ui, sans-serif`; w = Math.max(w, ctx.measureText(t).width); h += size * 1.35; }
    const cx = sx(0), cy = sy(0);
    ctx.fillStyle = 'rgba(11,18,40,.78)'; ctx.beginPath(); ctx.roundRect(cx - w / 2 - 16, cy - h / 2 - 10, w + 32, h + 20, 18); ctx.fill();
    world();
    let y = -h / 2 / cam.s;
    for (const [t, size, color] of lines) { y += (size * 1.35) / 2 / cam.s; label(t, 0, y, { size, weight: 900, color }); y += (size * 1.35) / 2 / cam.s; }
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  // ---------- 粒子：火、煙、冰晶、彩帶、火花、灰塵 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'smoke') { p.vy -= 14 * dt; p.vx *= 1 - dt * 0.8; p.r += dt * 14; }
      else if (p.kind === 'fire') { p.vx *= 1 - dt * 2; p.vy -= 40 * dt; p.r += dt * 6; }
      else if (p.kind === 'ice' || p.kind === 'dust') { p.vy += 260 * dt; }
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vy += 160 * dt; }
    }
  }
  function drawParts(ox = 0) {
    for (const p of parts) {
      const a = p.life / p.max, x = p.x - ox;
      if (p.kind === 'smoke') { ctx.fillStyle = `rgba(${p.col || '90,84,90'},${0.5 * a})`; ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, TAU); ctx.fill(); }
      else if (p.kind === 'fire') { ctx.fillStyle = a > 0.6 ? `rgba(255,244,190,${a})` : a > 0.3 ? `rgba(255,170,60,${a})` : `rgba(220,70,40,${a})`; ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, TAU); ctx.fill(); }
      else if (p.kind === 'ice') { ctx.save(); ctx.translate(x, p.y); ctx.rotate(p.rot); ctx.fillStyle = `rgba(200,240,255,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.moveTo(0, -p.r); ctx.lineTo(p.r * 0.5, 0); ctx.lineTo(0, p.r); ctx.lineTo(-p.r * 0.5, 0); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'dust') { ctx.fillStyle = `rgba(${p.col || '190,170,140'},${Math.min(1, a * 1.5) * 0.8})`; ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, TAU); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(${p.col || '255,230,120'},${a})`; ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, TAU); ctx.fill(); }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 80; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 300); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function sparkle(x, y, col) { for (let i = 0; i < 16; i++) { const a = rnd(TAU), v = rnd(40, 140); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.7), col); } }

  // ---------- 玩法一：冰火探測車 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(rv.lv);
  const isVenus = () => lvNow().planet === 'venus';
  let motorT = 0, beepT = 0;
  function resetRun() {
    Object.assign(rv, { s: M.start(rv.lv), stage: 'ready', result: null, demo: false, auto: false, endT: 0, acc: 0, stars: 0, newBest: false, jumpQ: false, noteT: 0, note: '' });
    rv.keys = { fwd: false, back: false }; rv.held = { fwd: false, back: false, cv: false }; rv.input = { drive: 0 };
    rv.camX = rv.s.x + 30;
    Object.assign(vn, { stage: 'descend', t: 0, min: 0, scanT: 0, photos: [], blurry: 0, send: 0, drill: 0, drilling: false, flash: 0, snaps: [], passed: false, keyDrill: false });
    parts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || rv.stage === 'drive' || !M.LEVELS[i]) return;
    ac(); rv.lv = i; rv.tries = 1; rv.fails = 0; rv.showRec = null; resetRun(); pop(560, 0.1); renderPanel();
  }
  function startRun(demo = false) {
    if (rv.stage === 'drive') return;
    ac(); if (rv.stage !== 'ready') resetRun();
    rv.demo = !!demo; rv.stage = 'drive'; rv.showRec = null; rv.fresh = null;
    if (isVenus()) { tone('sine', 1200, 300, 1.6, 0.08); burst('lowpass', 1400, 200, 2.4, 0.3); }
    else tone('sine', 300, 700, 0.35, 0.1);
    renderPanel();
    // 手機：讓畫面和按鈕同時看得到
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (rv.stage === 'drive') return; rv.tries++; resetRun(); startRun(); }
  function demo() { if (rv.stage === 'drive') return; resetRun(); startRun(true); }
  function jump() { if (rv.stage !== 'drive' || rv.demo || isVenus()) return; ac(); rv.jumpQ = true; }
  function finish(r) {
    const lv = lvNow(); rv.result = r; rv.endT = 0; stopRoar();
    rv.held = { fwd: false, back: false, cv: false }; rv.keys = { fwd: false, back: false }; vn.drilling = false; vn.keyDrill = false;
    if (r === 'win') {
      rv.stage = 'win';
      rv.stars = lv.planet === 'venus' ? M.veneraStars(vn.min, vn.blurry) : M.roverStars(rv.s, lv);
      const by = lv.planet === 'venus' ? -60 : -rv.s.y - 30;
      confetti(lv.planet === 'venus' ? 0 : rv.s.x, by); ding(); setTimeout(ding, 260); setTimeout(() => pop(1560, 0.08), 520);
      floatText(T('過關！', 'Cleared!'), 0, -150);
      if (!rv.demo) {
        if (!cleared.includes(rv.lv)) { cleared.push(rv.lv); save('kidsci-hotplanet-levels', cleared); }
        if ((best[rv.lv] || 0) < rv.stars) { best[rv.lv] = rv.stars; rv.newBest = true; save('kidsci-hotplanet-best', best); }
        unlock(LEVEL_REC[lv.id]);
      }
    } else {
      rv.stage = 'fail'; rv.fails++;
      if (!rv.demo) { hints[rv.lv] = true; unlock('venera12'); }
      if (r === 'hot') {
        const x = rv.s.x, y = -rv.s.y - 22;
        for (let i = 0; i < 50; i++) { const a = rnd(-Math.PI, 0), v = rnd(30, 170); puff(x + rnd(-20, 20), y, Math.cos(a) * v, Math.sin(a) * v, 'fire', rnd(4, 10), rnd(0.5, 1.1)); }
        for (let i = 0; i < 26; i++) puff(x + rnd(-20, 20), y - 10, rnd(-20, 20), rnd(-60, -20), 'smoke', rnd(8, 16), rnd(1.4, 2.8));
        boom(0.5); if (!reduce) shake = 0.45;
      } else if (r === 'cold') {
        const x = rv.s.x, y = -rv.s.y - 22;
        for (let i = 0; i < 40; i++) { const a = rnd(-Math.PI, 0), v = rnd(40, 200); puff(x + rnd(-20, 20), y, Math.cos(a) * v, Math.sin(a) * v, 'ice', rnd(3, 7), rnd(0.8, 1.6)); }
        burst('highpass', 6000, 2500, 0.35, 0.3, 0, 3); tone('triangle', 1800, 900, 0.5, 0.08); tone('sine', 220, 90, 0.7, 0.2, 0.08);
        try { if (!reduce && navigator.vibrate) navigator.vibrate([60, 40, 60]); } catch { /* 沒有震動也沒關係 */ }
        if (!reduce) shake = 0.25;
      } else {
        for (let i = 0; i < 30; i++) puff(rnd(-30, 30), 40, rnd(-20, 20), rnd(-70, -30), 'smoke', rnd(10, 20), rnd(1.6, 3.2), '70,60,60');
        burst('bandpass', 2400, 300, 0.9, 0.3, 0, 2); tone('sawtooth', 300, 60, 1.1, 0.1);
      }
    }
    renderPanel();
  }
  function stepRover(dt) {
    stepParts(dt);
    rv.noteT = Math.max(0, rv.noteT - dt);
    if (isVenus()) { stepVenera(dt); updateRover(); return; }
    const lv = lvNow();
    if (rv.stage === 'drive') {
      const man = { drive: (rv.held.fwd || rv.held.cv || rv.keys.fwd ? 1 : 0) - (rv.held.back || rv.keys.back ? 1 : 0), jump: false };
      const auto = rv.demo || rv.auto;
      rv.acc += dt;
      while (rv.acc >= DT && rv.stage === 'drive') {
        rv.acc -= DT;
        const inp = auto ? M.autopilot(rv.s, lv) : { drive: man.drive, jump: rv.jumpQ };
        rv.jumpQ = false; rv.input = inp;
        rv.s = M.step(rv.s, inp, DT, lv);
        for (const e of rv.s.ev) roverEvent(e);
        const end = M.checkEnd(rv.s, lv);
        if (end) { finish(end); break; }
      }
      if (rv.stage === 'drive') {
        const s = rv.s, sp = Math.abs(s.v) / M.V_FWD;
        setRoar(0.05 + 0.12 * sp, 140 + 260 * sp, 0.3);
        if (!s.air && s.stuck === 0 && sp > 0.3 && Math.random() < dt * 20 * sp) puff(s.x - Math.sign(s.v) * 26, -s.y - 4, -s.v * 0.3 + rnd(-10, 10), rnd(-40, -10), 'dust', rnd(2, 4), rnd(0.4, 0.8), '170,160,150');
        if (s.R > M.WARM || s.R < M.CHILL) { beepT -= dt; if (beepT <= 0) { beepT = 0.45; tone('square', s.R > 0 ? 1320 : 520, s.R > 0 ? 1320 : 520, 0.08, 0.05); } } else beepT = 0;
        if (s.R > M.WARM && Math.random() < dt * 14) puff(s.x + rnd(-16, 16), -s.y - 34, rnd(-8, 8), rnd(-50, -30), 'smoke', rnd(3, 6), rnd(0.6, 1), '120,110,110');
        if (s.R < M.CHILL && Math.random() < dt * 12) puff(s.x + rnd(-22, 22), -s.y - 30, rnd(-14, 14), rnd(-30, 0), 'ice', rnd(1.5, 3), rnd(0.5, 0.9));
      }
    } else if (rv.stage === 'win' || rv.stage === 'fail') rv.endT += dt;
    const target = rv.s.x + (wide() ? 40 : 10);
    rv.camX += (target - rv.camX) * (reduce ? 1 : Math.min(1, dt * 5));
    updateRover();
  }
  function roverEvent(e) {
    const s = rv.s;
    if (e === 'jump') tone('sine', 300, 760, 0.25, 0.1);
    else if (e === 'land') { tone('sine', 140, 70, 0.15, 0.12); for (let i = 0; i < 8; i++) puff(s.x + rnd(-20, 20), -s.y - 2, rnd(-60, 60), rnd(-50, -10), 'dust', rnd(2, 4), rnd(0.4, 0.8)); }
    else if (e === 'fall') { tone('sine', 420, 90, 0.5, 0.18); burst('lowpass', 700, 100, 0.4, 0.3); if (!reduce) shake = 0.2; hints[rv.lv] = true; rv.note = 'fall'; rv.noteT = 2; floatText(T('卡住了！', 'Stuck!'), s.x - rv.camX, -60); }
    else if (e === 'bump') { tone('square', 160, 80, 0.15, 0.12); hints[rv.lv] = true; rv.note = 'bump'; rv.noteT = 1.6; }
    else if (e === 'out') pop(700, 0.08);
    else if (e.startsWith('sample')) { const k = +e.slice(6), [x, y] = lvNow().samples[k]; ding(); sparkle(x, -y - 16); floatText(T(`🪨 樣本 ${s.got.length} / 3`, `🪨 Sample ${s.got.length} / 3`), x - rv.camX, -60); }
  }

  // ---------- 金星 13 號 ----------
  const DESCEND_SEC = 2.8;
  const vBusy = () => vn.send > 0;
  function snap() {
    if (rv.stage !== 'drive' || !isVenus() || vn.stage !== 'alive' || vBusy()) return;
    ac(); const hit = M.aimed(vn.scanT, vn.photos);
    vn.send = M.PHOTO_MIN; vn.flash = 1;
    burst('highpass', 5000, 2500, 0.07, 0.35); tone('square', 1400, 1400, 0.04, 0.04, 0.05);
    if (hit) { vn.photos.push(hit); vn.snaps.push({ t: 0, id: hit }); tone('sine', 900, 1500, 0.5, 0.06, 0.12); floatText(`${TGT_TEXT[hit].ico} ${T('拍到了！', 'Got it!')}`, tgtX(hit), -40); }
    else { vn.blurry++; vn.snaps.push({ t: 0, id: null }); tone('sine', 320, 160, 0.4, 0.14, 0.08); floatText(T('拍糊了……', 'Blurry…'), tgtX(null), -40); }
    renderPanel();
  }
  const tgtX = (id) => { const g = M.TARGETS.find((t) => t.id === id); return (g ? g.p : M.scanPos(vn.scanT)) * 270; };
  function stepVenera(dt) {
    vn.flash = Math.max(0, vn.flash - dt * 3);
    for (const s of vn.snaps) s.t += dt;
    if (rv.stage !== 'drive') return;
    vn.t += dt;
    if (vn.stage === 'descend') {
      if (Math.random() < dt * 20) puff(rnd(-360, 360), 140, 0, rnd(-260, -160), 'smoke', rnd(18, 34), rnd(1, 1.6), '250,225,150');
      if (vn.t > DESCEND_SEC) { vn.stage = 'alive'; vn.t = 0; boom(0.3); if (!reduce) shake = 0.25; for (let i = 0; i < 30; i++) puff(rnd(-60, 60), 110, rnd(-90, 90), rnd(-90, -20), 'dust', rnd(3, 6), rnd(0.6, 1.2), '170,110,60'); renderPanel(); }
      return;
    }
    const auto = rv.demo || rv.auto;
    vn.min += dt * M.MIN_PER_SEC; vn.scanT += dt;
    if (auto && !vBusy()) {
      if (M.aimed(vn.scanT, vn.photos) && Math.abs(M.scanPos(vn.scanT) - M.TARGETS.find((g) => g.id === M.aimed(vn.scanT, vn.photos)).p) < M.AIM * 0.5) snap();
      vn.drilling = vn.drill < M.DRILL_MIN && !M.TARGETS.some((g) => !vn.photos.includes(g.id) && Math.abs(g.p - M.scanPos(vn.scanT + 0.3)) < M.AIM);
    }
    const was = vn.send; vn.send = Math.max(0, vn.send - dt * M.MIN_PER_SEC);
    if (was > 0 && vn.send === 0) { pop(980, 0.08); renderPanel(); }
    const drilling = (vn.drilling || vn.keyDrill) && !vBusy() && vn.drill < M.DRILL_MIN;
    if (drilling) {
      vn.drill = Math.min(M.DRILL_MIN, vn.drill + dt * M.MIN_PER_SEC);
      if (Math.random() < dt * 30) puff(DRILL_X + rnd(-6, 6), GY_V - 2, rnd(-60, 60), rnd(-80, -20), 'dust', rnd(2, 4), rnd(0.4, 0.8), '160,100,50');
      setRoar(0.2, 600, 0.15);
      if (vn.drill >= M.DRILL_MIN) { ding(); floatText(T('🟤 土壤拿到了！', '🟤 Soil sample in!'), DRILL_X, -20); renderPanel(); }
    } else setRoar(0.06 + 0.2 * M.heatOf(vn.min), 160 + 300 * M.heatOf(vn.min), 0.4);
    if (!vn.passed && vn.min >= M.DESIGN_MIN) { vn.passed = true; ding(); floatText(T('超過設計的 32 分鐘了！', 'Past its 32-minute design life!'), 0, -120); renderPanel(); }
    if (vn.photos.length >= M.TARGETS.length && vn.drill >= M.DRILL_MIN && !vBusy()) { finish('win'); return; }
    if (!M.alive(vn.min)) { vn.min = M.LANDER_MIN; finish('cooked'); }
  }
  const fmtMin = (m) => { m = Math.floor(m); const h = Math.floor(m / 60), mm = m % 60; return h ? T(`${h} 小時 ${mm} 分`, `${h} h ${mm} min`) : T(`${mm} 分鐘`, `${mm} min`); };

  // ---------- 畫水星 ----------
  const cold = [52, 72, 120], mid = [128, 120, 108], hot = [236, 190, 120];
  const tcol = (T0) => { const u = clamp((T0 - M.MERC_NIGHT) / (M.MERC_DAY - M.MERC_NIGHT), 0, 1), k = M.LINE_T; const a = u < 0.33 ? cold : mid, b = u < 0.33 ? mid : hot, f = u < 0.33 ? u / 0.33 : (u - 0.33) / 0.67; void k; return `rgb(${a.map((c, i) => Math.round(mix(c, b[i], f))).join(',')})`; };
  function groundGrad(ox, tx, band, y0, y1) {
    const g = ctx.createLinearGradient(tx - band * 1.1 - ox, 0, tx + band * 1.1 - ox, 0);
    for (let k = 0; k <= 10; k++) { const d = mix(-band * 1.1, band * 1.1, k / 10); g.addColorStop(k / 10, tcol(M.groundTemp(d, band))); }
    void y0; void y1; return g;
  }
  function drawRover(x, y, s, state) {
    // (x, y) 是探測車底部中間；state：hot、cold、stuck、ok
    ctx.save(); ctx.translate(x, y);
    if (state === 'stuck') ctx.rotate(-0.35 + Math.sin(time * 18) * 0.05);
    else if (s.air) ctx.rotate(clamp(-s.vy / 900, -0.25, 0.25) * Math.sign(s.v || 1));
    const heat = clamp((s.R - M.LINE_T) / (M.FRY - M.LINE_T), 0, 1), chill = clamp((M.LINE_T - s.R) / (M.LINE_T - M.FREEZE), 0, 1);
    const spin = (rv.s.x / 9) % TAU;
    // 輪子
    for (const wx of [-22, 0, 22]) {
      ctx.fillStyle = '#23262d'; ctx.beginPath(); ctx.arc(wx, -8, 8.5, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#6b717c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(wx + Math.cos(spin) * 6, -8 + Math.sin(spin) * 6); ctx.lineTo(wx - Math.cos(spin) * 6, -8 - Math.sin(spin) * 6); ctx.stroke();
    }
    ctx.fillStyle = '#7b828e'; ctx.fillRect(-26, -16, 52, 4);
    // 車身
    const body = ctx.createLinearGradient(0, -36, 0, -16); body.addColorStop(0, '#f2f4f7'); body.addColorStop(1, '#b8bec8');
    ctx.fillStyle = body; ctx.beginPath(); ctx.roundRect(-28, -36, 56, 22, 6); ctx.fill();
    ctx.fillStyle = '#ff8a3d'; ctx.fillRect(-28, -22, 56, 4);
    // 太陽能板
    ctx.fillStyle = '#2c5aa0'; ctx.beginPath(); ctx.moveTo(-34, -40); ctx.lineTo(30, -40); ctx.lineTo(24, -36); ctx.lineTo(-30, -36); ctx.fill();
    ctx.strokeStyle = '#7fb2ff'; ctx.lineWidth = 0.8; for (let k = -26; k < 26; k += 8) { ctx.beginPath(); ctx.moveTo(k, -40); ctx.lineTo(k - 1, -36); ctx.stroke(); }
    // 桅杆和相機眼睛
    ctx.fillStyle = '#8b919c'; ctx.fillRect(14, -58, 4, 18);
    ctx.fillStyle = '#e6e9ee'; ctx.beginPath(); ctx.roundRect(6, -70, 22, 13, 5); ctx.fill();
    const look = state === 'hot' || state === 'cold' ? 0 : clamp(s.v / 60, -1, 1) * 2;
    for (const ex of [12, 22]) {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex, -63.5, 4, 0, TAU); ctx.fill();
      ctx.fillStyle = '#1b2230';
      if (rv.stage === 'fail' && rv.result === 'hot') { ctx.strokeStyle = '#1b2230'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(ex - 2.5, -66); ctx.lineTo(ex + 2.5, -61); ctx.moveTo(ex + 2.5, -66); ctx.lineTo(ex - 2.5, -61); ctx.stroke(); }
      else { const big = heat > 0.4 || chill > 0.4 ? 2.6 : 1.8; ctx.beginPath(); ctx.arc(ex + look, -63.5 + (chill > 0.4 ? 1 : 0), big, 0, TAU); ctx.fill(); }
    }
    // 熱和冷的顏色
    if (heat > 0.05) { ctx.fillStyle = `rgba(255,${Math.round(120 - heat * 90)},40,${heat * 0.6})`; ctx.beginPath(); ctx.roundRect(-30, -42, 60, 30, 7); ctx.fill(); }
    if (chill > 0.05) {
      ctx.fillStyle = `rgba(150,215,255,${chill * 0.5})`; ctx.beginPath(); ctx.roundRect(-30, -42, 60, 30, 7); ctx.fill();
      ctx.fillStyle = `rgba(230,250,255,${chill})`; for (const ix of [-22, -10, 4, 18]) { ctx.beginPath(); ctx.moveTo(ix - 3, -14); ctx.lineTo(ix + 3, -14); ctx.lineTo(ix, -14 + 6 + chill * 6); ctx.fill(); }
    }
    if (state === 'cold') { ctx.fillStyle = 'rgba(190,235,255,.45)'; ctx.strokeStyle = 'rgba(240,252,255,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(-38, -80, 76, 82, 8); ctx.fill(); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.moveTo(-28, -70); ctx.lineTo(-12, -54); ctx.moveTo(20, -20); ctx.lineTo(30, -8); ctx.stroke(); }
    if (state === 'hot') { ctx.fillStyle = 'rgba(30,20,20,.55)'; ctx.beginPath(); ctx.roundRect(-30, -42, 60, 30, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawSample(x, y, k) {
    const bob = Math.sin(time * 3 + k) * 3;
    const g = ctx.createRadialGradient(x, y + bob, 2, x, y + bob, 22); g.addColorStop(0, 'rgba(255,240,170,.75)'); g.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y + bob, 22, 0, TAU); ctx.fill();
    ctx.fillStyle = '#9c8f84'; ctx.beginPath(); ctx.moveTo(x - 9, y + 6 + bob); ctx.lineTo(x - 6, y - 5 + bob); ctx.lineTo(x + 3, y - 8 + bob); ctx.lineTo(x + 10, y - 1 + bob); ctx.lineTo(x + 7, y + 7 + bob); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe58a'; ctx.beginPath(); ctx.arc(x + 1, y - 2 + bob, 2.4, 0, TAU); ctx.fill();
    const tw = 0.5 + 0.5 * Math.sin(time * 6 + k * 2); ctx.fillStyle = `rgba(255,255,255,${tw})`; ctx.fillRect(x + 8, y - 12 + bob, 2, 6); ctx.fillRect(x + 6, y - 10 + bob, 6, 2);
  }
  function drawMercury() {
    const lv = lvNow(), s = rv.s, ox = rv.camX, tx = s.tx, band = lv.band, lineX = tx - ox;
    const L0 = view.x0 - 60, L1 = view.x1 + 60, cz = M.comfortZone(band);
    space('#04060e', '#0a0d18');
    // 太陽：低低的掛在白天那一邊的地平線上
    const sunX = clamp(lineX + band * 1.5, view.x0 + 60, view.x1 - 40), sunY = -72;
    const dayVis = clamp((view.x1 - lineX) / (band * 1.2), 0, 1);
    const sg = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 120); sg.addColorStop(0, `rgba(255,236,170,${0.6 * dayVis})`); sg.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sunX, sunY, 120, 0, TAU); ctx.fill();
    ctx.fillStyle = `rgba(255,246,214,${0.3 + 0.7 * dayVis})`; ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, TAU); ctx.fill();
    // 地面
    ctx.fillStyle = groundGrad(ox, tx, band);
    ctx.beginPath(); ctx.moveTo(L0, 400); ctx.lineTo(L0, 0);
    const ridges = lv.ridges.map(([rx, w, h]) => [rx - ox, w, h]).sort((a, b) => a[0] - b[0]);
    for (const [rx, w, h] of ridges) { if (rx + w < L0 || rx > L1) continue; ctx.lineTo(rx, 0); ctx.lineTo(rx + 2, -h); for (let k = 1; k < 6; k++) ctx.lineTo(rx + (w * k) / 6, -h + (k % 2 ? -3 : 1)); ctx.lineTo(rx + w, -h); ctx.lineTo(rx + w + 10, 0); }
    ctx.lineTo(L1, 0); ctx.lineTo(L1, 400); ctx.closePath(); ctx.fill();
    // 地面上的小石頭和小坑（跟著地面捲動）
    const step0 = Math.floor((ox + L0) / 70) * 70;
    for (let wx = step0; wx < ox + L1; wx += 70) { const h = Math.abs(Math.sin(wx * 12.9898) * 43758.5453) % 1, px = wx - ox + h * 40; if (M.groundAt(px + ox, lv) !== 0) continue; ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(px, 10 + h * 50, 10 + h * 16, 3 + h * 3, 0, 0, TAU); ctx.fill(); }
    // 懸崖的陰影線
    for (const [rx, w, h] of ridges) { ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(rx + 1, 0); ctx.lineTo(rx + 2, -h); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.15)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(rx + 2, -h); ctx.lineTo(rx + w, -h); ctx.stroke(); void w; }
    // 坑
    for (const [hx, w] of lv.holes) {
      const x = hx - ox; if (x + w < L0 || x > L1) continue;
      ctx.fillStyle = '#07080d'; ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + w / 2, 70, x + w, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x - 2, -1, w + 4, 3);
      ctx.fillStyle = 'rgba(160,150,140,.8)'; for (const ex of [x - 8, x + w + 8]) { ctx.beginPath(); ctx.ellipse(ex, -2, 9, 4, 0, Math.PI, TAU); ctx.fill(); }
    }
    // 黑夜那一邊變暗
    const ng = ctx.createLinearGradient(lineX - band, 0, lineX + band * 0.2, 0); ng.addColorStop(0, 'rgba(4,8,24,.55)'); ng.addColorStop(1, 'rgba(4,8,24,0)');
    ctx.fillStyle = ng; ctx.fillRect(L0, -400, Math.max(0, lineX + band * 0.2 - L0), 800);
    // 白天那一邊的熱浪
    ctx.strokeStyle = 'rgba(255,230,180,.2)'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) { const x = lineX + band * 0.6 + i * 46; if (x > L1) break; const p = (time * 0.6 + i * 0.37) % 1; ctx.globalAlpha = Math.sin(p * Math.PI); ctx.beginPath(); for (let k = 0; k < 6; k++) ctx.lineTo(x + Math.sin(k + time * 5) * 4, -6 - p * 40 - k * 5); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // 夜裡的霜
    for (let i = 0; i < 14; i++) { const x = lineX - band * 0.7 - i * 31; if (x < L0) break; ctx.fillStyle = `rgba(210,240,255,${0.3 + 0.3 * Math.sin(time * 3 + i)})`; ctx.fillRect(x, 6 + (i % 3) * 7, 2, 2); }
    // 綠色帶和黃昏線
    const gy = (x) => { const g = M.groundAt(x + ox, lv); return g === null ? 0 : -g; };
    ctx.fillStyle = 'rgba(90,230,140,.22)'; ctx.fillRect(lineX + cz[0], -6, cz[1] - cz[0], 14);
    ctx.strokeStyle = '#6dff9c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(lineX + cz[0], gy(lineX + cz[0]) + 4); ctx.lineTo(lineX + cz[1], gy(lineX + cz[1]) + 4); ctx.stroke();
    ctx.setLineDash([8, 7]); ctx.strokeStyle = 'rgba(255,200,120,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lineX, -138); ctx.lineTo(lineX, 6); ctx.stroke(); ctx.setLineDash([]);
    // 終點旗子
    const fx = lv.len - ox;
    if (fx < L1 + 40) { ctx.fillStyle = '#d7dde6'; ctx.fillRect(fx, -78, 4, 78); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { ctx.fillStyle = (r + c) % 2 ? '#111' : '#fff'; ctx.fillRect(fx + 4 + c * 9, -78 + r * 8 + Math.sin(time * 4 + c) * 1.5, 9, 8); } }
    // 跳躍提示（失敗或掉坑過一次就出現）
    if (hints[rv.lv] || rv.demo) {
      ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,150,60,.95)'; ctx.lineWidth = 2.5;
      const marks = [...lv.holes.map(([hx, w]) => [hx, w, 0]), ...lv.ridges.map(([rx, w, h]) => [rx, 0, h])];
      for (const [hx, w, h] of marks) { const x0 = hx - ox - 34, x1 = hx - ox + Math.max(w, 30) + 12; ctx.beginPath(); ctx.moveTo(x0, -h - 2); ctx.quadraticCurveTo((x0 + x1) / 2, -h - 95, x1, -h - 2); ctx.stroke(); }
      ctx.setLineDash([]);
      for (const [hx, , h] of marks) label(T('⤒ 跳', '⤒ Jump'), hx - ox - 34, -h - 18, { size: 12, color: '#ffc58a' });
    }
    // 樣本
    lv.samples.forEach(([x, y], k) => { if (!s.got.includes(k)) drawSample(x - ox, -y - 16, k); });
    // 探測車
    const state = rv.stage === 'fail' ? rv.result : s.stuck > 0 ? 'stuck' : 'ok';
    drawRover(s.x - ox, -s.y, s, state);
    drawParts(ox);
    // 文字
    const wxs = (px) => (px - cam.ox) / cam.s;
    label(T('🌅 黃昏線', '🌅 Sunset line'), lineX, narrow ? Math.max(-150, (76 - cam.oy) / cam.s) : -150, { size: 13, color: '#ffd9a8' });
    if (narrow) {
      // 窄螢幕：黑夜靠右對齊在黃昏線左邊、白天靠左對齊在右邊，兩個不會疊在一起
      const mid = clamp(sx(lineX), 166, cw - 94);
      label(T('🌙 黑夜 −180°C', '🌙 Night −180 °C'), wxs(mid - 3), -112, { size: 12, color: '#b9dcff', align: 'right' });
      label(T('☀️ 白天 430°C', '☀️ Day 430 °C'), wxs(mid + 3), -112, { size: 12, color: '#ffe2a8', align: 'left' });
    } else {
      label(T('🌙 黑夜 −180°C', '🌙 Night −180 °C'), Math.max(lineX - band - 30, wxs(150)), -112, { size: 14, color: '#b9dcff' });
      label(T('☀️ 白天 430°C', '☀️ Day 430 °C'), Math.min(lineX + band + 30, wxs(cw - 80)), -112, { size: 14, color: '#ffe2a8' });
    }
    label(T('不冷不熱', 'Just right'), lineX + (cz[0] + cz[1]) / 2, 26, { size: 12.5, color: '#9dffbf' });
    if (fx < view.x1 + 20) label('🏁', fx + 14, -96, { size: 18 });
    if (M.sunReversing(s.t, lv) && rv.stage === 'drive') { const k = 0.6 + 0.4 * Math.sin(time * 8); label(T('☀️ 太陽倒退了！按住 ◀', '☀️ The Sun is going back! Hold ◀'), 0, -186, { size: 18, weight: 900, color: `rgba(255,214,120,${k})` }); }
    if (rv.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🚙 出發！」', 'Press “🚙 Go!”'), narrow ? 20 : 0, narrow ? -70 : -78, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (rv.stage === 'drive' && s.stuck > 0) label(T('爬出隕石坑……', 'Climbing out…'), s.x - ox, -96, { size: 13, color: '#ffd9a8' });
    if (rv.demo && rv.stage === 'drive') label(T('👀 隊長示範中', '👀 Captain’s demo'), 0, -160, { size: 14, color: '#d4fffa' });
    hud();
  }
  /** 左邊的溫度計和上面的進度條（螢幕座標）。 */
  function hud() {
    screen();
    const lv = lvNow(), s = rv.s, top = 46;
    // 進度條
    const bw = Math.min(cw - 140, 420), bx = (cw - bw) / 2, by = 14;
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(bx - 10, by - 6, bw + 20, 22, 11); ctx.fill();
    ctx.fillStyle = '#24384d'; ctx.beginPath(); ctx.roundRect(bx, by + 2, bw, 6, 3); ctx.fill();
    const prog = clamp(s.x / lv.len, 0, 1);
    ctx.fillStyle = '#ffc46b'; ctx.beginPath(); ctx.roundRect(bx, by + 2, Math.max(6, bw * prog), 6, 3); ctx.fill();
    lv.samples.forEach(([x], k) => { ctx.fillStyle = s.got.includes(k) ? '#ffe58a' : '#6b7f94'; ctx.beginPath(); ctx.arc(bx + bw * clamp(x / lv.len, 0, 1), by + 5, 3.5, 0, TAU); ctx.fill(); });
    ctx.font = '15px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🚙', bx + bw * prog, by + 4); ctx.fillText('🏁', bx + bw + 2, by + 3);
    // 溫度計
    const h = clamp(ch * 0.4, 100, 220), x0 = 10, w = 62, ty = top + 22;
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, top, w, h + 66, 12); ctx.fill();
    const lo = -100, hi = 160, Y = (v) => ty + h - ((clamp(v, lo, hi) - lo) / (hi - lo)) * h, tx0 = x0 + 22, tw = 18;
    ctx.fillStyle = '#5aa8ff'; ctx.fillRect(tx0, Y(M.CHILL), tw, Y(lo) - Y(M.CHILL));
    ctx.fillStyle = '#5be28a'; ctx.fillRect(tx0, Y(M.WARM), tw, Y(M.CHILL) - Y(M.WARM));
    ctx.fillStyle = '#ff6b5a'; ctx.fillRect(tx0, Y(hi), tw, Y(M.WARM) - Y(hi));
    ctx.fillStyle = 'rgba(7,14,28,.45)'; ctx.fillRect(tx0, Y(hi), tw, Y(lo) - Y(hi));
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.strokeRect(tx0 - 0.5, Y(hi) - 0.5, tw + 1, Y(lo) - Y(hi) + 1);
    for (const [v, c] of [[M.FRY, '#ff6b5a'], [M.FREEZE, '#5aa8ff']]) { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx0 - 5, Y(v)); ctx.lineTo(tx0 + tw + 5, Y(v)); ctx.stroke(); }
    const yR = Y(s.R), warn = s.R > M.WARM || s.R < M.CHILL;
    ctx.fillStyle = warn && Math.sin(time * 14) > 0 ? '#fff' : '#ffe58a'; ctx.beginPath(); ctx.moveTo(tx0 - 9, yR - 6); ctx.lineTo(tx0 - 1, yR); ctx.lineTo(tx0 - 9, yR + 6); ctx.fill();
    ctx.beginPath(); ctx.moveTo(tx0 + tw + 9, yR - 6); ctx.lineTo(tx0 + tw + 1, yR); ctx.lineTo(tx0 + tw + 9, yR + 6); ctx.fill();
    ctx.font = '22px system-ui'; ctx.fillText(rv.stage === 'fail' ? (rv.result === 'hot' ? '😵' : '🥶') : s.R > M.WARM ? '🥵' : s.R < M.CHILL ? '🥶' : '🙂', x0 + w / 2, top + 12);
    ctx.font = "800 14px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = warn ? (s.R > 0 ? '#ffb0a3' : '#b9dcff') : '#fff';
    ctx.fillText(`${Math.round(s.R)}°C`, x0 + w / 2, ty + h + 16);
    ctx.font = "700 11.5px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = '#c6d3e0';
    ctx.fillText(T('探測車', 'Rover'), x0 + w / 2, ty + h + 34);
    world();
    label(`${LV_TEXT[lv.id].ico} ${T(`第 ${rv.lv + 1} 關：`, `Level ${rv.lv + 1}: `)}${L(LV_TEXT[lv.id].name)}`, 0, (44 - cam.oy) / cam.s, { size: narrow ? 14 : 15 });
    label(T(`第 ${rv.tries} 次`, `Try ${rv.tries}`), 0, ((narrow ? 60 : 64) - cam.oy) / cam.s, { size: narrow ? 11.5 : 12.5, color: '#ffd9a8' });
  }

  // ---------- 畫金星 13 號 ----------
  const GY_V = 120, DRILL_X = 0.3 * 270;
  function drawVenera() {
    const top = view.y0 + 42, half = Math.min(view.x1, 330);
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#c9772a'); g.addColorStop(0.5, '#f0b65e'); g.addColorStop(1, '#f7d891');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    ctx.fillStyle = 'rgba(255,240,200,.18)'; for (let i = 0; i < 5; i++) { const x = ((i * 260 + time * 14) % 1400) - 700; ctx.beginPath(); ctx.ellipse(x, top + 30 + i * 20, 200, 12, 0, 0, TAU); ctx.fill(); }
    // 地平線、地面
    ctx.fillStyle = '#c98a45'; ctx.beginPath(); ctx.moveTo(-900, 600); ctx.lineTo(-900, 10); for (let x = -900; x <= 900; x += 30) ctx.lineTo(x, 10 + Math.sin(x * 0.02) * 3); ctx.lineTo(900, 600); ctx.fill();
    ctx.fillStyle = '#a7672e'; ctx.beginPath(); ctx.moveTo(-900, 600); ctx.lineTo(-900, GY_V - 30); for (let x = -900; x <= 900; x += 40) ctx.lineTo(x, GY_V - 30 + Math.sin(x * 0.013) * 6); ctx.lineTo(900, 600); ctx.fill();
    for (const [x, y, rw] of [[-300, -6, 80], [-90, 20, 110], [220, -8, 90], [-420, 60, 100], [80, 70, 120], [360, 40, 110]]) {
      ctx.fillStyle = '#8c5524'; ctx.beginPath(); ctx.ellipse(x, GY_V + y, rw, rw * 0.15, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#b9783a'; ctx.beginPath(); ctx.ellipse(x - 6, GY_V + y - 5, rw * 0.92, rw * 0.11, 0, 0, TAU); ctx.fill();
    }
    // 拍照目標
    const alive = vn.stage === 'alive' && rv.stage === 'drive', scanP = M.scanPos(vn.scanT), aim = alive && !vBusy() ? M.aimed(vn.scanT, vn.photos) : null;
    const TG = { rock: [-0.6 * 270, GY_V - 18], soil: [DRILL_X, GY_V + 6], horizon: [0.78 * 270, 4] };
    if (vn.stage === 'alive' || rv.stage !== 'drive') {
      // 大石板
      ctx.fillStyle = '#7d4a20'; ctx.beginPath(); ctx.moveTo(TG.rock[0] - 54, GY_V - 4); ctx.lineTo(TG.rock[0] - 40, GY_V - 30); ctx.lineTo(TG.rock[0] + 30, GY_V - 36); ctx.lineTo(TG.rock[0] + 56, GY_V - 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c08048'; ctx.beginPath(); ctx.moveTo(TG.rock[0] - 40, GY_V - 30); ctx.lineTo(TG.rock[0] + 30, GY_V - 36); ctx.lineTo(TG.rock[0] + 40, GY_V - 26); ctx.lineTo(TG.rock[0] - 30, GY_V - 22); ctx.closePath(); ctx.fill();
      // 鑽的地方
      ctx.fillStyle = '#6b3a18'; ctx.beginPath(); ctx.ellipse(DRILL_X, GY_V + 6, 20, 5, 0, 0, TAU); ctx.fill();
      for (const t of M.TARGETS) {
        const [x, y] = TG[t.id], done = vn.photos.includes(t.id), on = aim === t.id;
        ctx.setLineDash(done ? [] : [6, 5]); ctx.strokeStyle = done ? '#7ee08a' : on ? '#6dff9c' : 'rgba(255,255,255,.8)'; ctx.lineWidth = on ? 4 : 2.5;
        ctx.strokeRect(x - 40, y - 34, 80, 56); ctx.setLineDash([]);
        label(`${done ? '✅' : TGT_TEXT[t.id].ico} ${L(TGT_TEXT[t.id].name)}`, x, y - 46, { size: 12.5, color: done ? '#d6ffd9' : '#fff3d6' });
      }
    }
    // 著陸器
    const down = vn.stage === 'descend' && rv.stage === 'drive' ? ease(clamp(vn.t / DESCEND_SEC, 0, 1)) : rv.stage === 'ready' ? 0 : 1;
    const lx = -60, ly = mix(top - 120, GY_V - 6, down) + (down < 1 ? Math.sin(vn.t * 5) * 6 : 0);
    const heat = M.heatOf(vn.min);
    if (down < 1 && rv.stage === 'drive' && vn.t < DESCEND_SEC * 0.45) { // 降落傘（只用一下子）
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.5; for (const d of [-40, -14, 14, 40]) { ctx.beginPath(); ctx.moveTo(lx + d, ly - 170); ctx.lineTo(lx, ly - 120); ctx.stroke(); }
      ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.ellipse(lx, ly - 172, 58, 24, 0, Math.PI, TAU); ctx.fill();
    }
    ctx.save(); ctx.translate(lx, ly); ctx.scale(0.78, 0.78);
    ctx.fillStyle = '#5f6470'; ctx.beginPath(); ctx.ellipse(0, 0, 70, 16, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8b919c'; ctx.fillRect(-10, -36, 20, 30);
    const body = ctx.createRadialGradient(-14, -76, 4, 0, -64, 48); body.addColorStop(0, '#f2f4f7'); body.addColorStop(1, '#9aa1ad');
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(0, -66, 42, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c7ccd4'; ctx.beginPath(); ctx.ellipse(0, -112, 62, 11, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7d838e'; ctx.fillRect(-4, -150, 8, 34); ctx.beginPath(); ctx.arc(0, -152, 7, 0, TAU); ctx.fill();
    ctx.fillStyle = '#26303f'; ctx.beginPath(); ctx.arc(18, -58, 9, 0, TAU); ctx.fill(); ctx.fillStyle = '#7fd6e0'; ctx.beginPath(); ctx.arc(20, -60, 3.5, 0, TAU); ctx.fill();
    if (heat > 0) { ctx.fillStyle = `rgba(255,${Math.round(110 - heat * 80)},40,${heat * 0.55})`; ctx.beginPath(); ctx.arc(0, -66, 43, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -112, 63, 12, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
    // 鑽土的手臂
    if (down >= 1) {
      const drilling = (vn.drilling || vn.keyDrill) && !vBusy() && vn.drill < M.DRILL_MIN && rv.stage === 'drive', ext = vn.drill >= M.DRILL_MIN ? 0.3 : 1;
      ctx.strokeStyle = '#8b919c'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lx + 32, ly - 12); ctx.lineTo(mix(lx + 32, DRILL_X - 6, ext), mix(ly - 12, GY_V - 30, ext)); ctx.stroke();
      ctx.save(); ctx.translate(mix(lx + 32, DRILL_X - 6, ext), mix(ly - 12, GY_V - 30, ext)); ctx.rotate(drilling ? time * 30 : 0);
      ctx.fillStyle = '#d7dde6'; ctx.fillRect(-4, -4, 8, 8); ctx.restore();
      ctx.fillStyle = '#5f6470'; ctx.fillRect(DRILL_X - 8, GY_V - 30, 4, drilling ? 30 + Math.sin(time * 40) * 2 : 18);
      // 鑽土進度圈
      if (vn.drill > 0 && vn.drill < M.DRILL_MIN) { ctx.strokeStyle = '#ffe58a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(DRILL_X, GY_V + 34, 12, -Math.PI / 2, -Math.PI / 2 + TAU * vn.drill / M.DRILL_MIN); ctx.stroke(); }
    }
    // 相機掃描的光束和方框
    if (alive) {
      const px = scanP * 270, py = GY_V - 20, cx = lx + 14, cy = ly - 45;
      ctx.fillStyle = aim ? 'rgba(110,255,160,.16)' : 'rgba(170,230,255,.14)';
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px - 34, py - 40); ctx.lineTo(px + 34, py + 30); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = aim ? '#6dff9c' : vBusy() ? 'rgba(255,255,255,.35)' : '#bfefff'; ctx.lineWidth = aim ? 4 : 2.5;
      const fy = aim ? TG[aim][1] - 6 : py - 6;
      for (const [sxp, syp] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = px + sxp * 34, y = fy + syp * 26; ctx.beginPath(); ctx.moveTo(x - sxp * 12, y); ctx.lineTo(x, y); ctx.lineTo(x, y - syp * 12); ctx.stroke(); }
      if (aim) label(T('📸 按！', '📸 Now!'), px, fy + 44, { size: 15, weight: 900, color: '#9dffbf' });
    }
    // 熱浪
    if (down >= 1) { ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { const x = -300 + i * 120, p = (time * 0.5 + i * 0.3) % 1; ctx.beginPath(); for (let k = 0; k < 10; k++) ctx.lineTo(x + Math.sin(k + time * 4) * 5, GY_V - 10 - p * 120 - k * 8); ctx.stroke(); } }
    if (rv.stage === 'fail') { for (let i = 0; i < 6; i++) { const p = (rv.endT * 0.4 + i / 6) % 1; ctx.fillStyle = `rgba(70,60,60,${0.5 * (1 - p)})`; ctx.beginPath(); ctx.arc(lx + Math.sin(i * 2 + p * 4) * 22, ly - 120 - p * 160, 16 + p * 30, 0, TAU); ctx.fill(); } }
    // 照片飛回地球
    for (const sp of vn.snaps) { if (sp.t > 1.5) continue; const u = sp.t / 1.5; ctx.save(); ctx.translate(mix(lx, half - 40, u), mix(ly - 90, top - 10, u)); ctx.rotate(-0.3 + u); ctx.globalAlpha = 1 - u * 0.6; ctx.fillStyle = '#f6efe2'; ctx.fillRect(-22, -16, 44, 32); ctx.fillStyle = sp.id ? '#f0b45a' : '#b9a58a'; ctx.fillRect(-18, -12, 36, 12); ctx.fillStyle = sp.id ? '#9a5a2a' : '#a8977e'; ctx.fillRect(-18, 0, 36, 12); if (!sp.id) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-18, -12, 36, 24); } ctx.restore(); }
    ctx.globalAlpha = 1;
    drawParts();
    // 時間條：設計的 32 分鐘、真的 127 分鐘
    const bar = top + 4, tx = (m) => mix(-half + 24, half - 24, m / (M.LANDER_MIN + 6));
    ctx.fillStyle = 'rgba(11,22,38,.72)'; rrect(-half + 12, bar - 13, half * 2 - 24, 26, 13); ctx.fill();
    ctx.fillStyle = '#ff8a3d'; rrect(-half + 16, bar - 9, Math.max(18, tx(vn.min) - (-half + 16)), 18, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx(M.STAR3_MIN), bar - 9); ctx.lineTo(tx(M.STAR3_MIN), bar + 9); ctx.stroke();
    for (const [m, txt] of [[M.DESIGN_MIN, T('設計 32 分', 'design: 32 min')], [M.LANDER_MIN, T('真的 127 分', 'real: 127 min')]]) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(tx(m), bar - 16); ctx.lineTo(tx(m), bar + 16); ctx.stroke(); label(txt, tx(m), bar + 28, { size: 12 }); }
    label(`⏱ ${fmtMin(vn.min)}`, 0, bar - 28, { size: 19, weight: 900 });
    label(T('☀️ 白天 467°C　🌙 晚上 467°C', '☀️ Day 467 °C   🌙 Night 467 °C'), 0, bar + 60, { size: 13, color: '#4a2508', outline: 'rgba(255,236,200,.8)' });
    if (rv.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🛰️ 降落金星！」', 'Press “🛰️ Land on Venus!”'), 0, -60, { size: 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (vn.stage === 'descend' && rv.stage === 'drive') label(T('穿過硫酸雲，往下降……', 'Falling through sulfuric-acid clouds…'), 0, -30, { size: 16 });
    if (rv.stage === 'fail') label(T('📡 訊號中斷', '📡 Signal lost'), 0, -40, { size: 22, weight: 900, color: '#ffe2b8' });
    if (rv.demo && rv.stage === 'drive') label(T('👀 隊長示範中', '👀 Captain’s demo'), 0, -80, { size: 14, color: '#fff3d6' });
    if (vn.flash > 0) { screen(); ctx.fillStyle = `rgba(255,255,255,${vn.flash * 0.6})`; ctx.fillRect(0, 0, cw, ch); world(); }
    label(`${LV_TEXT.venera.ico} ${T('第 4 關：金星 13 號（1982）', 'Level 4: Venera 13 (1982)')}`, 0, bar + 84, { size: 14, color: '#fff3d6' });
  }

  // ---------- 飆車的雲 ----------
  const site = () => SITES[Math.min(cl.round, SITES.length - 1)];
  const landerA = (t = cl.t) => M.groundAngle(t, site().a);
  const polar = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
  const cloudPos = (c, t = cl.t) => polar(c.r, M.cloudAngle(t, c.off));
  function placeClouds() {
    const la = landerA(), base = la - M.cloudAngle(cl.t, 0);
    clouds.forEach((c, i) => { c.off = base + CLOUD_GAP[i]; });
  }
  function startRound() {
    ac(); placeClouds();
    Object.assign(cl, { stage: 'land', landT: 0, flag: null, guess: null, ok: null, t0: cl.t, anim: null });
    tone('sine', 1300, 500, 1.8, 0.07);
    renderPanel();
  }
  function pickLandmark(kind) {
    if (cl.stage !== 'pick') return;
    ac(); cl.flag = kind; cl.stage = 'wait'; pop(kind === 'cloud' ? 760 : 520, 0.12);
    renderPanel();
  }
  function passDays() {
    if (cl.stage !== 'wait') return;
    ac(); const n = M.ROUND_DAYS[cl.round];
    cl.stage = 'passing'; cl.anim = { from: cl.t, to: cl.t + n, start: time, dur: reduce ? 0.6 : 1.3 * n };
    for (let i = 0; i < n; i++) burst('bandpass', 500, 1600, 1.2, 0.18, i * 1.3, 1.5);
    renderPanel();
  }
  function guessSpot(k) {
    if (cl.stage !== 'find') return;
    ac(); cl.guess = k; cl.ok = k === 0; cl.stage = 'reveal';
    if (cl.ok) { if (award('cloud', site().id)) cl.fresh = site().id; ding(); floatText(T('找到了！', 'Found it!'), ...polar(LANDER_R, landerA())); }
    else { tone('sine', 320, 160, 0.45, 0.16); if (!reduce) shake = 0.2; floatText(T('這裡沒有……', 'Not here…'), ...polar(LANDER_R, landerA() + (k * Math.PI) / 2)); }
    renderPanel();
  }
  function nextRound() {
    if (cl.stage !== 'reveal') return;
    if (cl.ok) cl.round++;
    if (cl.round >= SITES.length) { cl.stage = 'raceQ'; cl.fresh = null; ac(); pop(600, 0.1); renderPanel(); }
    else startRound();
  }
  function raceGuess(n) {
    if (cl.stage !== 'raceQ') return;
    ac(); cl.raceGuess = n; cl.stage = 'race'; cl.raceFrom = cl.t;
    cl.anim = { from: cl.t, to: cl.t + M.SPIN_DAYS, start: time, dur: reduce ? 2 : 9 };
    setRoar(0.12, 180); renderPanel();
  }
  function cloudAgain() { Object.assign(cl, { stage: 'intro', round: 0, flag: null, guess: null, ok: null, raceGuess: null, anim: null, fresh: null }); stopRoar(); renderPanel(); }
  function stepCloud(dt) {
    cl.swirl += dt * (cl.anim ? 0 : 0.05);
    if (cl.stage === 'land') { cl.landT += dt; if (cl.landT > 2.2) { cl.stage = 'pick'; boom(0.2); renderPanel(); } }
    if (cl.anim) {
      const u = clamp((time - cl.anim.start) / cl.anim.dur, 0, 1);
      cl.t = mix(cl.anim.from, cl.anim.to, cl.stage === 'race' ? u * u * (3 - 2 * u) : ease(u));
      if (cl.stage === 'race') { const lapsNow = M.cloudLaps(cl.t - cl.raceFrom); if (lapsNow !== cl.lastLap) { cl.lastLap = lapsNow; if (lapsNow % 5 === 0) pop(500 + lapsNow * 8, 0.05); } setRoar(0.1 + 0.2 * Math.sin(u * Math.PI), 200 + 900 * Math.sin(u * Math.PI)); }
      if (u >= 1) {
        cl.t = cl.anim.to; cl.anim = null;
        if (cl.stage === 'passing') { cl.stage = 'find'; pop(880, 0.1); }
        else if (cl.stage === 'race') { cl.stage = 'done'; stopRoar(); if (award('cloud', 'race')) cl.fresh = 'race'; cl.raceGuess === M.raceAnswer() ? ding() : pop(500, 0.12); boom(0.3); }
        renderPanel();
      }
      updateCloud();
    }
  }
  function drawCloudPuff(x, y, s, k, alpha = 0.92, flagged = false) {
    const P = [[[-16, 4, 13], [0, -6, 17], [17, 3, 12], [4, 8, 13]], [[-12, 0, 12], [6, -4, 14], [20, 4, 9], [-2, 8, 11]], [[-20, 6, 10], [-6, -4, 14], [10, -2, 13], [22, 6, 9], [2, 9, 12]], [[-10, 2, 11], [6, -2, 12], [0, 8, 10]]][k % 4];
    ctx.fillStyle = `rgba(150,110,50,${alpha * 0.25})`; for (const [dx, dy, r] of P) { ctx.beginPath(); ctx.arc(x + dx * s + 3, y + dy * s + 5, r * s, 0, TAU); ctx.fill(); }
    ctx.fillStyle = flagged ? `rgba(255,255,240,${alpha})` : `rgba(255,243,205,${alpha})`; for (const [dx, dy, r] of P) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fill(); }
    if (flagged) {
      ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y - 6 * s); ctx.lineTo(x, y - 40 * s); ctx.stroke();
      ctx.fillStyle = '#ff4d4d'; ctx.beginPath(); ctx.moveTo(x, y - 40 * s); ctx.lineTo(x + 22 * s, y - 33 * s); ctx.lineTo(x, y - 26 * s); ctx.fill();
    }
  }
  function drawFeature(id, x, y, flagged) {
    if (id === 'volcano') {
      ctx.fillStyle = '#7a3f22'; ctx.beginPath(); ctx.moveTo(x - 30, y + 16); ctx.lineTo(x - 9, y - 16); ctx.lineTo(x + 9, y - 16); ctx.lineTo(x + 30, y + 16); ctx.fill();
      ctx.fillStyle = '#ff7a2e'; ctx.beginPath(); ctx.ellipse(x, y - 16, 9, 3.5, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#ff9a3d'; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + k * 4, y - 14); ctx.quadraticCurveTo(x + k * 10, y - 2, x + k * 14, y + 8); ctx.stroke(); }
    } else if (id === 'mountain') {
      for (const [dx, h, w, c] of [[-14, 30, 20, '#6e4a2c'], [10, 38, 24, '#81583a'], [26, 22, 15, '#6e4a2c']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x + dx - w, y + 14); ctx.lineTo(x + dx, y + 14 - h); ctx.lineTo(x + dx + w, y + 14); ctx.fill(); ctx.fillStyle = '#e9e4dc'; ctx.beginPath(); ctx.moveTo(x + dx - w * 0.28, y + 14 - h * 0.72); ctx.lineTo(x + dx, y + 14 - h); ctx.lineTo(x + dx + w * 0.28, y + 14 - h * 0.72); ctx.fill(); }
    } else {
      ctx.fillStyle = '#e2a868'; ctx.beginPath(); ctx.ellipse(x, y, 30, 22, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#6a3a1e'; ctx.beginPath(); ctx.ellipse(x + 2, y + 2, 22, 15, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#8a5230'; ctx.beginPath(); ctx.ellipse(x + 5, y + 5, 12, 7, 0, 0, TAU); ctx.fill();
    }
    if (flagged) { ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + 24, y + 4); ctx.lineTo(x + 24, y - 34); ctx.stroke(); ctx.fillStyle = '#ff4d4d'; ctx.beginPath(); ctx.moveTo(x + 24, y - 34); ctx.lineTo(x + 46, y - 27); ctx.lineTo(x + 24, y - 20); ctx.fill(); }
  }
  function drawMiniLander(x, y, s = 1, ring = false) {
    if (ring) { ctx.strokeStyle = cl.ok ? '#7ee08a' : '#f4c26f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 22 + Math.sin(time * 5) * 3, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = '#5f6470'; ctx.beginPath(); ctx.ellipse(x, y + 6 * s, 12 * s, 4 * s, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e6e9ee'; ctx.beginPath(); ctx.arc(x, y - 2 * s, 7.5 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c7ccd4'; ctx.beginPath(); ctx.ellipse(x, y - 10 * s, 11 * s, 2.6 * s, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y - 2 * s, 7.5 * s, 0, TAU); ctx.stroke();
  }
  function drawShip(x, y) {
    ctx.save(); ctx.translate(x, y + Math.sin(time * 1.6) * 5); ctx.rotate(-0.5);
    ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.moveTo(-8, 30); ctx.lineTo(0, 46 + Math.sin(time * 20) * 4); ctx.lineTo(8, 30); ctx.fill();
    ctx.fillStyle = '#e8eef5'; ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(20, -14, 16, 30); ctx.lineTo(-16, 30); ctx.quadraticCurveTo(-20, -14, 0, -40); ctx.fill();
    ctx.fillStyle = '#e2542a'; ctx.beginPath(); ctx.moveTo(-16, 14); ctx.lineTo(-28, 34); ctx.lineTo(-14, 30); ctx.fill(); ctx.beginPath(); ctx.moveTo(16, 14); ctx.lineTo(28, 34); ctx.lineTo(14, 30); ctx.fill();
    ctx.fillStyle = '#3fa9de'; ctx.beginPath(); ctx.arc(0, -8, 8, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    label(T('好奇號', 'Curiosity'), x, y + 50, { size: 12.5, color: '#d4fffa' });
  }
  const PLAINS = [[60, 0.4, 40, 22], [200, 1.2, 30, 18], [140, 2.7, 46, 26], [215, 3.6, 26, 16], [90, 4.3, 36, 20], [190, 5.4, 34, 20], [40, 3.2, 24, 14], [220, 0.2, 22, 12]];
  function drawCloud() {
    const R = 232, sA = M.sunAngle(cl.t, -2.6), showLander = cl.stage === 'land' || cl.stage === 'pick' || cl.stage === 'wait' || cl.stage === 'reveal';
    space('#0b1230', '#05070f');
    // 太陽的方向
    const [sxp, syp] = polar(300, sA);
    const sg = ctx.createRadialGradient(sxp, syp, 6, sxp, syp, 70); sg.addColorStop(0, 'rgba(255,220,120,.9)'); sg.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sxp, syp, 70, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(sxp, syp, 22, 0, TAU); ctx.fill();
    // 金星
    const glow = ctx.createRadialGradient(0, 0, R * 0.9, 0, 0, R * 1.12); glow.addColorStop(0, 'rgba(255,220,150,.35)'); glow.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, R * 1.12, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.clip();
    const base = ctx.createRadialGradient(-40, -40, 20, 0, 0, R); base.addColorStop(0, '#e2a865'); base.addColorStop(1, '#a8622f');
    ctx.fillStyle = base; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    for (const [r, a, w, h] of PLAINS) { const [x, y] = polar(r, M.groundAngle(cl.t, a)); ctx.fillStyle = 'rgba(120,60,25,.35)'; ctx.beginPath(); ctx.ellipse(x, y, w, h, a, 0, TAU); ctx.fill(); }
    SITES.forEach((s, i) => { const [x, y] = polar(FEATURE_R, M.groundAngle(cl.t, s.a)); drawFeature(s.id, x, y, cl.flag === 'ground' && i === cl.round && cl.stage !== 'intro'); });
    // 著陸器
    if (cl.stage === 'land') { const u = ease(clamp(cl.landT / 2.2, 0, 1)), [lx, ly] = polar(LANDER_R, landerA()); const x = mix(255, lx, u), y = mix(235, ly, u); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(255, 235); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]); drawMiniLander(x, y, mix(1.8, 1, u)); }
    else if (showLander && cl.stage !== 'reveal') { const [lx, ly] = polar(LANDER_R, landerA()); ctx.globalAlpha = cl.stage === 'wait' ? 1 : 1; drawMiniLander(lx, ly); ctx.globalAlpha = 1; }
    else if (cl.stage === 'passing') { const u = clamp((time - cl.anim.start) / 0.8, 0, 1), [lx, ly] = polar(LANDER_R, landerA()); ctx.globalAlpha = 1 - u; drawMiniLander(lx, ly); ctx.globalAlpha = 1; }
    // 雲：大片的漩渦，加上幾朵看得出形狀的雲
    const cA = M.cloudAngle(cl.t, cl.swirl);
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = 'rgba(255,240,205,.16)'; ctx.lineWidth = 16; ctx.beginPath();
      for (let u = 0; u <= 1.0001; u += 0.05) { const r = mix(30, R + 10, u), a = cA + (i * TAU) / 6 + u * 2.3; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.stroke();
    }
    const fast = cl.anim && cl.stage === 'race' ? Math.sin(clamp((time - cl.anim.start) / cl.anim.dur, 0, 1) * Math.PI) : 0;
    const flagC = cl.flag === 'cloud' && cl.stage !== 'intro';
    clouds.forEach((c, i) => { if (i === 0 && flagC) return; const [x, y] = cloudPos(c); drawCloudPuff(x, y, c.s, c.k, 0.92 - fast * 0.5); });
    if (fast > 0.2) { ctx.strokeStyle = `rgba(255,243,205,${fast * 0.35})`; for (const c of clouds) { ctx.lineWidth = 22 * c.s; ctx.beginPath(); ctx.arc(0, 0, c.r, 0, TAU); ctx.stroke(); } }
    // 晚上那一半
    const ng = ctx.createLinearGradient(Math.cos(sA) * R, Math.sin(sA) * R, -Math.cos(sA) * R, -Math.sin(sA) * R);
    ng.addColorStop(0, 'rgba(5,8,20,0)'); ng.addColorStop(0.48, 'rgba(5,8,20,0)'); ng.addColorStop(0.6, 'rgba(5,8,20,.5)'); ng.addColorStop(1, 'rgba(5,8,20,.7)');
    ctx.fillStyle = ng; ctx.fillRect(-R, -R, 2 * R, 2 * R);
    if (flagC) { const [x, y] = cloudPos(clouds[0]); ctx.fillStyle = 'rgba(255,90,80,.22)'; ctx.beginPath(); ctx.arc(x, y, 36, 0, TAU); ctx.fill(); drawCloudPuff(x, y, clouds[0].s * 1.1, clouds[0].k, 0.98, true); }
    if (cl.stage === 'reveal') { const [lx, ly] = polar(LANDER_R, landerA()); drawMiniLander(lx, ly, 1.25, true); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,230,170,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
    // 賽跑：地面轉了多少（金色弧線）
    if (cl.stage === 'race' || cl.stage === 'done') {
      const turned = Math.min(1, (cl.t - cl.raceFrom) / M.SPIN_DAYS), a0 = M.groundAngle(cl.raceFrom, site().a);
      ctx.strokeStyle = '#f4c26f'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, R + 14, a0, a0 + turned * TAU); ctx.stroke();
      const laps = M.cloudLaps(cl.t - cl.raceFrom);
      const big = clamp(cam.s * 34, 17, 26);
      pill([[T(`☁️ 雲：${laps} 圈`, `☁️ Clouds: ${laps} laps`), big, '#fff3d6'], [T(`🪨 地面：${turned >= 0.999 ? 1 : turned.toFixed(2)} 圈`, `🪨 Ground: ${turned >= 0.999 ? 1 : turned.toFixed(2)} turn`), big * 0.78, '#f4c26f']]);
    }
    if (cl.stage === 'passing') { const d = cl.t - cl.t0; label(T(`📅 第 ${Math.min(M.ROUND_DAYS[cl.round], Math.floor(d) + 1)} 天`, `📅 Day ${Math.min(M.ROUND_DAYS[cl.round], Math.floor(d) + 1)}`), 0, 0, { size: 28, weight: 900, color: '#fff3d6' }); }
    // 旋轉方向的小箭頭
    if (cl.stage === 'intro' || cl.stage === 'pick') {
      ctx.strokeStyle = 'rgba(212,255,250,.7)'; ctx.lineWidth = 3; const a1 = -0.4, a2 = 0.5, rr = R + 22;
      ctx.beginPath(); ctx.arc(0, 0, rr, a1, a2); ctx.stroke();
      ctx.fillStyle = 'rgba(212,255,250,.9)'; const [ax, ay] = polar(rr, a2); ctx.beginPath(); ctx.moveTo(ax - 9, ay - 4); ctx.lineTo(ax + 6, ay + 12); ctx.lineTo(ax + 9, ay - 8); ctx.fill();
      label(T('雲和地面都往這邊轉', 'Clouds and ground both turn this way'), ...polar(rr + 30, 0.05), { size: 12, color: '#d4fffa' });
    }
    drawShip(262, 250);
    label(T('從金星北極的上空往下看', 'Looking down on Venus from above its north pole'), 0, -318, { size: 13, color: '#cfe3f1' });
    label(T('☀️ 太陽', '☀️ Sun'), ...polar(300, sA).map((v, i) => v + (i ? 36 : 0)), { size: 12.5, color: '#ffe27a' });
    if (cl.stage === 'land' || cl.stage === 'pick') { const [lx, ly] = polar(LANDER_R, landerA()); label(T('著陸器', 'Lander'), lx, ly + 26, { size: 12.5 }); }
  }


  // ---------- 版面 ----------
  const starRow = (n, max = 3) => `<span class="stars" aria-label="${T(`${n} 顆星`, `${n} star${n === 1 ? '' : 's'}`)}">${'★'.repeat(n)}<i>${'★'.repeat(max - n)}</i></span>`;
  function roverTalk() {
    const lv = lvNow(), s = rv.s;
    if (rv.stage === 'ready') return L(READY[lv.id]) + (hints[rv.lv] && lv.planet !== 'venus' && (lv.holes.length || lv.ridges.length) ? T(' 橘色的<b>跳躍提示</b>會幫你。', ' The orange <b>jump hints</b> will help you.') : '');
    if (rv.stage === 'win') return rv.demo ? (lv.planet === 'venus' ? T('看到了嗎？<b>等綠框框住目標再拍</b>，相機掃到別的地方時就<b>按住鑽土</b>。<b>換你試試看！</b>', 'See? <b>Wait for the green frame before snapping</b>, and <b>hold Drill</b> while the camera is pointing elsewhere. <b>Your turn!</b>') : T('看到了嗎？<b>跟著黃昏線的速度走</b>，不要衝太快，也不要停下來；坑和懸崖前面先跳。<b>換你試試看！</b>', 'See? <b>Match the speed of the sunset line</b>: don’t rush ahead and don’t stop, and jump before craters and cliffs. <b>Your turn!</b>')) : L(CLEAR[lv.id]);
    if (rv.stage === 'fail') {
      let fix = FIX[rv.result];
      if (rv.result === 'hot' && lv.reverse && s.t > lv.reverse.t0 && s.t < lv.reverse.t0 + lv.reverse.hold + 2 * lv.reverse.ramp + 1.5) fix = FIX.hotBack;
      if (rv.result === 'cold' && s.bumps > 0) fix = FIX.coldBump;
      return `${L(FAIL[rv.result])} ${L(fix)}${rv.fresh === 'venera12' ? T(' 真的金星 12 號也失敗過，你拿到一張<b>紀錄卡</b>！', ' The real Venera 12 failed too. You got a <b>record card</b>!') : ''}`;
    }
    if (lv.planet === 'venus') {
      if (vn.stage === 'descend') return T('著陸器穿過<b>硫酸做的雲</b>往下降……金星的空氣又濃又重，降落傘只用一下子，後面像沉進水裡一樣慢慢落下。', 'The lander falls through clouds of <b>sulfuric acid</b>… Venus’s air is so thick and heavy that the parachute is used only briefly, and then it sinks slowly, as if through water.');
      if (rv.demo) return T('看隊長示範：<b>等綠框框住目標再拍</b>，有空檔就鑽土。', 'Watch the Captain: <b>wait for the green frame before snapping</b>, and drill in between.');
      if (vBusy()) return T('📡 照片傳送中……熱度一直往上升！', '📡 Sending the photo… and the heat keeps rising!');
      if (M.aimed(vn.scanT, vn.photos)) return T('<b>就是現在！按 📸</b>', '<b>Now! Press 📸</b>');
      if (vn.photos.length >= M.TARGETS.length && vn.drill < M.DRILL_MIN) return T('照片都拍好了！<b>按住 🔩 鑽土</b>，快！', 'All photos done! <b>Hold 🔩 to drill</b>, quick!');
      if (vn.passed) return T('已經超過原本設計的 <b>32 分鐘</b>了，它還在撐！空氣壓力是地球的 <b>90 倍</b>。<b>繼續！</b>', 'It has passed its <b>32-minute</b> design life and is still going! The air presses <b>90 times</b> harder than on Earth. <b>Keep going!</b>');
      return T('落地了！這裡白天晚上都是<b>四百六十多度</b>，比烤披薩的烤箱還燙。相機在左右掃，<b>綠框框住目標就按 📸</b>；相機掃到別處時<b>按住 🔩 鑽土</b>。', 'Touchdown! It is over <b>460&nbsp;°C</b> here day and night, hotter than a pizza oven. The camera is sweeping: <b>press 📸 when the green frame is on a target</b>, and <b>hold 🔩 to drill</b> while it points elsewhere.');
    }
    if (rv.demo) return T('看隊長示範：<b>跟著黃昏線的速度走</b>，待在綠色帶裡；坑和懸崖前面先跳。', 'Watch the Captain: <b>match the speed of the sunset line</b> and stay in the green band; jump before craters and cliffs.');
    if (s.stuck > 0) return T('<b>卡在隕石坑裡了！</b>爬出來要一點時間……黑夜追上來了！', '<b>Stuck in a crater!</b> Climbing out takes time… and the night is catching up!');
    if (rv.noteT > 0 && rv.note === 'bump') return T('<b>咚！撞到懸崖了。</b>按 <b>⤒ 跳</b> 跳上去！', '<b>Bonk! You hit a cliff.</b> Press <b>⤒ Jump</b> to get up it!');
    if (M.sunReversing(s.t, lv)) return T('☀️ <b>太陽倒退了！</b>黃昏線往回走，快<b>按住 ◀ 倒車</b>，不然會跑進白天！', '☀️ <b>The Sun is going backwards!</b> The sunset line is moving back, so <b>hold ◀ to reverse</b> or you will end up in the day!');
    if (s.R > M.WARM) return T('<b>好燙！</b>你跑進白天了，<b>放開 ▶</b> 等黃昏線追上來！', '<b>Too hot!</b> You are in the day. <b>Let go of ▶</b> and let the sunset line catch up!');
    if (s.R < M.CHILL) return T('<b>好冷！</b>黑夜追上你了，<b>按住 ▶</b> 往前追！', '<b>Too cold!</b> The night has caught you. <b>Hold ▶</b> and catch up!');
    const d = s.x - s.tx, cz = M.comfortZone(lv.band);
    const next = [...lv.holes.map(([x]) => ['hole', x]), ...lv.ridges.map(([x, , h]) => ['ridge', x, h])].filter(([, x]) => x > s.x && x - s.x < 130).sort((a, b) => a[1] - b[1])[0];
    if (next && !(next[0] === 'ridge' && s.y >= next[2])) return next[0] === 'hole' ? T('前面有<b>隕石坑</b>！靠近時按 <b>⤒ 跳</b>。', 'A <b>crater</b> ahead! Press <b>⤒ Jump</b> as you get close.') : T('前面有<b>懸崖</b>，是水星縮小皺出來的！按 <b>⤒ 跳</b> 上去。', 'A <b>cliff</b> ahead, a wrinkle from Mercury shrinking! Press <b>⤒ Jump</b> to get up it.');
    if (d > cz[1]) return T('有點熱了，<b>慢一點</b>。', 'Getting warm: <b>slow down</b>.');
    if (d < cz[0]) return T('有點冷了，<b>往前一點</b>。', 'Getting chilly: <b>move forward</b>.');
    return s.got.length < lv.samples.length ? T('很好！待在<b>綠色帶</b>，不冷也不熱。順路撿發亮的<b>岩石樣本</b>！', 'Great! Stay in the <b>green band</b>, not too hot and not too cold. Grab the glowing <b>rock samples</b> on the way!') : T('很好！待在<b>綠色帶</b>，不冷也不熱。', 'Great! Stay in the <b>green band</b>, not too hot and not too cold.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('探測紀錄卡', 'Exploration record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id), d = r.date.split('-'); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${rv.fresh === r.id ? ' fresh' : ''}${rv.showRec === r.id ? ' on' : ''}" aria-pressed="${rv.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${d.map((v, i) => (i ? +v : v)).join('/')}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${rv.showRec ? `<p class="fact">${REC[rv.showRec].ico} ${records.includes(rv.showRec) ? L(REC[rv.showRec].text) : T(`還沒拿到。${L(REC[rv.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[rv.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function venusTasks() {
    return `<div class="tasks" aria-label="${T('任務', 'Mission')}">${M.TARGETS.map((g) => `<span class="${vn.photos.includes(g.id) ? 'done' : ''}">${TGT_TEXT[g.id].ico}<small>${L(TGT_TEXT[g.id].name)}</small></span>`).join('')}<span class="${vn.drill >= M.DRILL_MIN ? 'done' : ''}">🔩<small>${T('鑽土', 'Drill')} ${Math.round((vn.drill / M.DRILL_MIN) * 100)}%</small></span></div>`;
  }
  function renderHeat(panel, talk) {
    const lv = lvNow(), top = unlockedLevel(), st = rv.stage, venus = lv.planet === 'venus';
    let body = '';
    if (st === 'ready') body = `<button class="cta" id="go" type="button">${venus ? `🛰️ ${T('降落金星！', 'Land on Venus!')}` : `🚙 ${T('出發！', 'Go!')}`}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>`;
    else if (st === 'drive' && !venus) body = `<div class="pad drive">
        <button class="pm hold" id="back" type="button" aria-label="${T('倒車', 'Reverse')}" ${rv.demo ? 'disabled' : ''}>◀</button>
        <button class="cta hold burn" id="fwd" type="button" ${rv.demo ? 'disabled' : ''}>▶ ${T('按住前進', 'Hold to drive')}</button>
      </div>
      <button class="cta grab" id="jump" type="button" ${rv.demo ? 'disabled' : ''}>⤒ ${T('跳！', 'Jump!')}</button>
      <p class="keys">${T('鍵盤：→ 前進、← 倒車、空白鍵或 ↑ 跳', 'Keyboard: → drive, ← reverse, Space or ↑ jump')}</p>`;
    else if (st === 'drive') body = `<button class="cta grab" id="snap" type="button" ${rv.demo || vn.stage !== 'alive' || vBusy() ? 'disabled' : ''}>${vn.stage !== 'alive' ? T('🪂 降落中…', '🪂 Landing…') : vBusy() ? T('📡 傳送中…', '📡 Sending…') : T('📸 拍照！', '📸 Snap!')}</button>
      <button class="cta hold burn" id="drill" type="button" ${rv.demo || vn.stage !== 'alive' || vn.drill >= M.DRILL_MIN ? 'disabled' : ''}>🔩 ${vn.drill >= M.DRILL_MIN ? T('土壤拿到了', 'Soil collected') : T('按住鑽土', 'Hold to drill')}</button>
      ${venusTasks()}
      <p class="keys">${T('鍵盤：空白鍵拍照、按住 ↓ 鑽土', 'Keyboard: Space to snap, hold ↓ to drill')}</p>`;
    else if (st === 'win') {
      const nextBtn = rv.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LV_TEXT[M.LEVELS[rv.lv + 1].id].name)} →`, `Next level: ${L(LV_TEXT[M.LEVELS[rv.lv + 1].id].name)} →`)}</button>` : `<button class="cta next" id="next" type="button">${T('下一個玩法：飆車的雲 →', 'Next: the racing clouds →')}</button>`;
      body = rv.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
        : `<div class="result"><div class="head"><span class="big">${venus ? '🏆' : '🏁'}</span><h3>${T('過關了！', 'Level cleared!')} ${starRow(rv.stars)}${rv.newBest ? `<span class="new">${T('新紀錄！', 'New best!')}</span>` : ''}<small>${venus ? T(`${fmtMin(vn.min)}完成，拍糊 ${vn.blurry} 張`, `Done in ${fmtMin(vn.min)}, ${vn.blurry} blurry`) : T(`樣本 ${rv.s.got.length} / 3${rv.s.warned ? '，亮過警告' : '，一直沒亮警告'}`, `Samples ${rv.s.got.length} / 3${rv.s.warned ? ', warning lit' : ', no warnings'}`)}</small></h3></div>
          <p class="real">⭐ ${venus ? T(`星星：完成、沒有拍糊、${M.STAR3_MIN} 分鐘以內完成`, `Stars: finish, no blurry photos, done within ${M.STAR3_MIN} minutes`) : T('星星：到終點、3 個樣本全撿、一直沒亮警告', 'Stars: reach the flag, grab all 3 samples, never set off a warning')}</p></div>
          ${nextBtn}<button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`;
    } else if (st === 'fail') body = `<div class="result fail"><div class="head"><span class="big">${rv.result === 'hot' ? '🔥' : rv.result === 'cold' ? '🧊' : '📡'}</span><h3>${rv.result === 'hot' ? T('烤焦了！', 'Fried!') : rv.result === 'cold' ? T('結冰了！', 'Frozen!') : T('訊號中斷！', 'Signal lost!')}<small>${venus ? T(`照片 ${vn.photos.length} / 3、鑽土 ${Math.round((vn.drill / M.DRILL_MIN) * 100)}%`, `Photos ${vn.photos.length} / 3, drilling ${Math.round((vn.drill / M.DRILL_MIN) * 100)}%`) : T(`開了 ${Math.round((clamp(rv.s.x, 0, lv.len) / lv.len) * 100)}% 的路`, `${Math.round((clamp(rv.s.x, 0, lv.len) / lv.len) * 100)}% of the way`)}</small></h3></div></div>
        <button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${!rv.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}`;
    panel.innerHTML = `${talk}${body}
      <div class="levels four" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${rv.lv === i}" ${i > top || st === 'drive' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LV_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LV_TEXT[l.id].short)}</span>${best[i] ? `<i>${'★'.repeat(best[i])}</i>` : ''}</button>`).join('')}</div>
      ${dexHtml()}`;
    $('#go')?.addEventListener('click', () => startRun());
    $('#retry')?.addEventListener('click', retry);
    $('#demo')?.addEventListener('click', demo);
    $('#nextlv')?.addEventListener('click', () => selectLevel(rv.lv + 1));
    $('#next')?.addEventListener('click', () => setTab('cloud'));
    $('#jump')?.addEventListener('pointerdown', (e) => { e.preventDefault(); jump(); });
    $('#jump')?.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); jump(); } });
    $('#snap')?.addEventListener('click', snap);
    bindHold($('#fwd'), (on) => { rv.held.fwd = on; });
    bindHold($('#back'), (on) => { rv.held.back = on; });
    bindHold($('#drill'), (on) => { vn.drilling = on; });
    panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { rv.showRec = rv.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    roverKey = ''; updateRover();
  }
  function bindHold(el, set) {
    if (!el) return;
    const on = (e) => { if (el.disabled) return; ac(); e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } set(true); el.classList.add('down'); };
    const off = () => { set(false); el.classList.remove('down'); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); set(true); el.classList.add('down'); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); off(); } });
  }
  let roverKey = '';
  function updateRover() {
    if (tab !== 'heat' || !$('#talk')) return;
    const talk = roverTalk(), s = rv.s;
    const aim = isVenus() && vn.stage === 'alive' && !vBusy() && !!M.aimed(vn.scanT, vn.photos);
    const key = `${talk}|${aim}|${rv.input.drive}|${rv.stage}|${vn.photos.length}|${Math.round(vn.drill)}|${vBusy()}`;
    if (key === roverKey) return; roverKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#snap')?.classList.toggle('alert', aim);
    $('#fwd')?.classList.toggle('on', rv.stage === 'drive' && rv.input.drive > 0);
    $('#back')?.classList.toggle('down', rv.stage === 'drive' && rv.input.drive < 0);
    if (isVenus() && rv.stage === 'drive') {
      const tk = $('.tasks'); if (tk) { const h = venusTasks(); if (tk.outerHTML !== h) tk.outerHTML = h; }
      const sn = $('#snap'); if (sn) { sn.disabled = rv.demo || vn.stage !== 'alive' || vBusy(); sn.textContent = vn.stage !== 'alive' ? T('🪂 降落中…', '🪂 Landing…') : vBusy() ? T('📡 傳送中…', '📡 Sending…') : T('📸 拍照！', '📸 Snap!'); }
      const dr = $('#drill'); if (dr) { dr.disabled = rv.demo || vn.stage !== 'alive' || vn.drill >= M.DRILL_MIN; dr.classList.toggle('on', (vn.drilling || vn.keyDrill) && !vBusy() && vn.drill < M.DRILL_MIN); if (vn.drill >= M.DRILL_MIN) dr.textContent = `🔩 ${T('土壤拿到了', 'Soil collected')}`; }
    }
    canvas?.setAttribute('aria-label', isVenus()
      ? T(`金星地面上的金星 13 號，已經撐了 ${fmtMin(vn.min)}，拍了 ${vn.photos.length} 張照片。`, `Venera 13 on the surface of Venus, ${fmtMin(vn.min)} so far, ${vn.photos.length} photos taken.`)
      : T(`水星的黃昏線。${L(LV_TEXT[lvNow().id].name)}：探測車 ${Math.round(s.R)} 度，開了 ${Math.round((clamp(s.x, 0, lvNow().len) / lvNow().len) * 100)}% 的路。`, `Mercury’s sunset line. ${L(LV_TEXT[lvNow().id].name)}: rover at ${Math.round(s.R)} °C, ${Math.round((clamp(s.x, 0, lvNow().len) / lvNow().len) * 100)}% of the way.`));
  }
  function missionList() {
    return `<ul class="missions" aria-label="${T('任務', 'Missions')}">
      ${SITES.map((s) => `<li class="${has('cloud', s.id) ? 'done' : ''}">${T(`找回${s.name[0]}旁的著陸器`, `Find the lander by ${s.name[1]}`)}</li>`).join('')}
      <li class="${has('cloud', 'race') ? 'done' : ''}">${T('看雲和地面賽跑', 'Watch the clouds race the ground')}</li></ul>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const talk = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>`;
    if (tab === 'heat') renderHeat(panel, talk);
    else { renderCloud(panel, talk); $('#talk').innerHTML = cloudTalk(); }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    placeSpots();
  }
  const SPOT_NAME = (s) => L(s.name);
  function cloudTalk() {
    const s = site(), n = M.ROUND_DAYS[Math.min(cl.round, 2)];
    switch (cl.stage) {
      case 'intro': return T('我們到了金星上空！金星整顆被<b>厚厚的雲</b>包住。小博要放一台著陸器下去，再用<b>地標</b>記住它在哪裡。按「放下著陸器」！', 'We have reached Venus! The whole planet is wrapped in <b>thick cloud</b>. Bo will drop a lander and use a <b>landmark</b> to remember where it is. Press “Drop the lander”!');
      case 'land': return T('著陸器降落中……', 'The lander is going down…');
      case 'pick': return T(`著陸器降落在<b>${SPOT_NAME(s)}</b>旁邊，正上方剛好有一朵雲。小博要記住這個地方：<b>你選哪一個當地標？</b>`, `The lander touched down next to <b>${SPOT_NAME(s)}</b>, with a cloud right above it. Bo needs to remember this place: <b>which one will you use as a landmark?</b>`);
      case 'wait': return cl.flag === 'cloud' ? T(`好，小博記住了<b>那朵雲</b>（插紅旗的）！好奇號要先繞去別的地方 ${n} 天，按「過 ${n} 天」。`, `OK, Bo is remembering <b>that cloud</b> (with the red flag)! The Curiosity will fly off for ${n} day${n > 1 ? 's' : ''}. Press “${n} day${n > 1 ? 's' : ''} later”.`) : T(`好，小博記住了<b>${SPOT_NAME(s)}</b>（插紅旗的）！好奇號要先繞去別的地方 ${n} 天，按「過 ${n} 天」。`, `OK, Bo is remembering <b>${SPOT_NAME(s)}</b> (with the red flag)! The Curiosity will fly off for ${n} day${n > 1 ? 's' : ''}. Press “${n} day${n > 1 ? 's' : ''} later”.`);
      case 'passing': return T('時間在跑……看看<b>雲</b>和<b>地面</b>，誰跑得快？', 'Time is flying… watch the <b>clouds</b> and the <b>ground</b>: which is faster?');
      case 'find': return T(`回來了！雲太厚，從太空看不到小小的著陸器。<b>它在哪一個圓圈下面？</b>${cl.flag === 'cloud' ? '（紅旗的雲在哪裡呢？）' : ''}`, `We are back! The clouds are too thick to see the tiny lander from space. <b>Which circle is it under?</b>${cl.flag === 'cloud' ? ' (Where is the red-flag cloud now?)' : ''}`);
      case 'reveal': {
        const deg = Math.round(((n * 360) / M.SPIN_DAYS) * 10) / 10;
        if (cl.ok) return cl.flag === 'cloud' ? T(`找到了！咦，你沒有跟著紅旗的雲走？對！雲 ${n} 天就跑了 ${n === 1 ? '¼' : n === 2 ? '½' : '¾'} 圈，地面卻只轉了大約 ${deg} 度，著陸器還在${SPOT_NAME(s)}旁邊。`, `Found it! You didn’t follow the red-flag cloud? Right! In ${n} day${n > 1 ? 's' : ''} the cloud went ${n === 1 ? '¼' : n === 2 ? '½' : '¾'} of the way round, but the ground turned only about ${deg}°, so the lander is still by ${SPOT_NAME(s)}.`)
          : T(`找到了！地面轉得超慢，${n} 天才轉了大約 ${deg} 度，著陸器還乖乖待在${SPOT_NAME(s)}旁邊。<b>不會動的東西</b>才是好地標！`, `Found it! The ground turns very slowly, only about ${deg}° in ${n} day${n > 1 ? 's' : ''}, so the lander is still sitting by ${SPOT_NAME(s)}. <b>Things that stay put</b> make good landmarks!`);
        return cl.flag === 'cloud' ? T(`這裡沒有！你跟著的雲<b>飆車跑掉了</b>：${n} 天就跑了 ${n === 1 ? '¼' : n === 2 ? '½' : '¾'} 圈。著陸器還在<b>${SPOT_NAME(s)}</b>旁邊（綠色圓圈）。地標要選<b>不會跑的東西</b>，再試一次！`, `Not here! The cloud you followed <b>raced away</b>: ${n === 1 ? '¼' : n === 2 ? '½' : '¾'} of the way round in ${n} day${n > 1 ? 's' : ''}. The lander is still by <b>${SPOT_NAME(s)}</b> (the green circle). Choose a landmark that <b>stays put</b>, and try again!`)
          : T(`這裡沒有！著陸器還在<b>${SPOT_NAME(s)}</b>旁邊（綠色圓圈）。看插紅旗的地標找，再試一次！`, `Not here! The lander is still by <b>${SPOT_NAME(s)}</b> (the green circle). Look for the red-flag landmark and try again!`);
      }
      case 'raceQ': return T('三台著陸器都找到了！最後挑戰：金星的地面要 <b>243 天</b>才轉一圈。<b>這段時間，雲會跑幾圈？</b>', 'All three landers found! Final challenge: the ground of Venus takes <b>243 days</b> to turn once. <b>How many laps do the clouds run in that time?</b>');
      case 'race': return T('賽跑開始！雲一圈又一圈……地面還在慢慢轉……', 'And they’re off! The clouds lap again and again… the ground is still slowly turning…');
      case 'done': return (cl.raceGuess === M.raceAnswer() ? T('猜對了！', 'You got it! ') : T(`你猜 ${cl.raceGuess} 圈，比真的少好多！`, `You guessed ${cl.raceGuess}, far fewer than the real answer! `)) + T('地面轉一圈的時間，雲已經跑了<b>大約 60 圈</b>！這叫做<b>超級旋轉</b>，雲比地面快 60 倍，科學家到現在還在研究為什麼。', 'While the ground turns once, the clouds run <b>about 60 laps</b>! This is called <b>super-rotation</b>: the clouds go 60 times faster than the ground, and scientists are still working out why.');
      default: return '';
    }
  }
  function fmtTurns(x) {
    if (x < 0.005) return T('0 圈', '0 laps');
    const q = Math.round(x * 4);
    if (Math.abs(x * 4 - q) < 0.03 && x < 4) { const w = Math.floor(q / 4), r = ['', '¼', '½', '¾'][q % 4]; return `${w || ''}${w && r ? ' ' : ''}${r} ${T('圈', w > 1 || (w === 1 && r) ? 'laps' : 'lap')}`; }
    { const v = x < 10 ? x.toFixed(1) : Math.floor(x + 1e-6); return T(`${v} 圈`, `${v} laps`); }
  }
  function renderCloud(panel, talk) {
      const s = site(), n = M.ROUND_DAYS[Math.min(cl.round, 2)];
      let body = '';
      if (cl.stage === 'intro') body = `<button class="cta" id="drop" type="button">🛰️ ${T('放下著陸器', 'Drop the lander')}</button>`;
      else if (cl.stage === 'land') body = `<button class="cta" type="button" disabled>🪂 ${T('降落中…', 'Landing…')}</button>`;
      else if (cl.stage === 'pick') body = `<fieldset class="pick"><legend><i>🚩</i>${T('選一個地標', 'Choose a landmark')}</legend><div class="row two">
          <button type="button" id="pk-cloud-b" data-pick="cloud"><span class="ico">☁️</span>${T('正上方那朵雲', 'The cloud right above')}</button>
          <button type="button" id="pk-ground-b" data-pick="ground"><span class="ico">${s.ico}</span>${T(`旁邊的${s.name[0]}`, `${s.name[1].replace(/^the /, 'The ')} next to it`)}</button></div></fieldset>`;
      else if (cl.stage === 'wait') body = `<button class="cta" id="pass" type="button">⏩ ${T(`過 ${n} 天`, `${n} day${n > 1 ? 's' : ''} later`)}</button>`;
      else if (cl.stage === 'passing') body = `<button class="cta" type="button" disabled>⏳ ${T('時間在跑…', 'Time is flying…')}</button>`;
      else if (cl.stage === 'find') body = `<p class="like yes">❓ ${T('點畫面上的一個圓圈', 'Tap one of the circles on the picture')}</p>`;
      else if (cl.stage === 'reveal') body = `<div class="result${cl.ok ? '' : ' fail'}"><div class="head"><span class="big">${cl.ok ? s.ico : '☁️'}</span><h3>${cl.ok ? T('找到著陸器了！', 'Lander found!') : T('雲跑掉了！', 'The cloud ran away!')}${cl.ok && cl.fresh === s.id ? `<span class="new">${T('新星星！', 'New star!')}</span>` : ''}<small>${T(`過了 ${n} 天`, `${n} day${n > 1 ? 's' : ''} later`)}</small></h3></div></div>
          <button class="cta${cl.ok ? ' next' : ''}" id="nextround" type="button">${cl.ok ? (cl.round >= 2 ? T('最後挑戰 →', 'Final challenge →') : T('下一個著陸點 →', 'Next landing site →')) : T('🔁 再試一次', '🔁 Try again')}</button>`;
      else if (cl.stage === 'raceQ') body = `<fieldset class="pick"><legend><i>🏁</i>${T('地面轉一圈，雲會跑幾圈？', 'One turn of the ground: how many cloud laps?')}</legend><div class="row">${M.RACE_CHOICES.map((c) => `<button type="button" data-race="${c}"><span class="ico">☁️</span>${T(`${c} 圈`, `${c} lap${c > 1 ? 's' : ''}`)}</button>`).join('')}</div></fieldset>`;
      else if (cl.stage === 'race') body = `<button class="cta" type="button" disabled>🏁 ${T('賽跑中…', 'Racing…')}</button>`;
      else if (cl.stage === 'done') body = `<div class="result"><div class="head"><span class="big">🏆</span><h3>${T('雲大約跑了 60 圈！', 'About 60 cloud laps!')}${cl.fresh === 'race' ? `<span class="new">${T('新星星！', 'New star!')}</span>` : ''}<small>${T('地面才轉 1 圈（243 天）', 'while the ground turned once (243 days)')}</small></h3></div>
          <p class="real">📍 ${T('金星的地面倒著轉，所以在金星上，太陽是從西邊升起、東邊落下；從日出到下一次日出大約要 117 個地球日。', 'Venus’s ground spins backwards, so on Venus the Sun rises in the west and sets in the east, and sunrise to sunrise takes about 117 Earth days.')}</p></div>
          <button class="ghost" id="cloudagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`;
      panel.innerHTML = `${talk}${body}
        <div class="days"><div class="meter"><span>📅 ${T('過了', 'Days')}</span><b id="m-days"></b></div><div class="meter"><span>☁️ ${T('雲跑了', 'Clouds')}</span><b id="m-claps"></b></div><div class="meter"><span>🪨 ${T('地面轉了', 'Ground')}</span><b id="m-glaps"></b></div></div>
        ${missionList('cloud')}`;
      $('#drop')?.addEventListener('click', startRound);
      $('#pass')?.addEventListener('click', passDays);
      $('#nextround')?.addEventListener('click', nextRound);
      $('#cloudagain')?.addEventListener('click', cloudAgain);
      panel.querySelectorAll('[data-pick]').forEach((b) => { b.onclick = () => pickLandmark(b.dataset.pick); });
      panel.querySelectorAll('[data-race]').forEach((b) => { b.onclick = () => raceGuess(+b.dataset.race); });
      updateCloud(true);
  }
  let cloudKey = '';
  function updateCloud(force) {
    if (!$('#m-days')) return;
    const from = cl.stage === 'race' || cl.stage === 'done' ? cl.raceFrom : cl.t0, d = cl.stage === 'intro' ? 0 : cl.t - from;
    const key = `${Math.floor(d * 10)}`; if (key === cloudKey && !force) return; cloudKey = key;
    $('#m-days').textContent = T(`${Math.floor(d + 1e-6)} 天`, `${Math.floor(d + 1e-6)}`);
    $('#m-claps').textContent = fmtTurns(d / M.CLOUD_DAYS);
    const g = d / M.SPIN_DAYS; $('#m-glaps').textContent = g < 0.05 ? T('幾乎沒動', 'Barely moved') : fmtTurns(g);
    canvas?.setAttribute('aria-label', T(`從北極上空看金星：雲 4 天繞一圈，地面 243 天才轉一圈。現在過了 ${Math.floor(d)} 天。`, `Venus seen from above the north pole: the clouds go round in 4 days, the ground in 243. ${Math.floor(d)} days have passed.`));
  }
  function placeSpots() {
    const find = tab === 'cloud' && (cl.stage === 'find' || cl.stage === 'reveal'), pick = tab === 'cloud' && cl.stage === 'pick';
    for (let k = 0; k < 4; k++) {
      const el = $(`#sp-${k}`); if (!el) continue;
      el.hidden = !find; if (!find) continue;
      const [x, y] = polar(LANDER_R, landerA() + (k * Math.PI) / 2);
      el.style.left = `${sx(x)}px`; el.style.top = `${sy(y)}px`;
      el.disabled = cl.stage === 'reveal';
      el.classList.toggle('good', cl.stage === 'reveal' && k === 0);
      el.classList.toggle('bad', cl.stage === 'reveal' && k === cl.guess && !cl.ok);
      el.firstElementChild.textContent = cl.stage === 'reveal' ? (k === 0 ? '✓' : k === cl.guess ? '✗' : '?') : '?';
    }
    const pc = $('#pk-cloud'), pg = $('#pk-ground');
    if (pc && pg) {
      pc.hidden = pg.hidden = !pick;
      if (pick) {
        const [cx, cy] = cloudPos(clouds[0]), [gx, gy] = polar(FEATURE_R, M.groundAngle(cl.t, site().a));
        pc.style.left = `${sx(cx * 1.02)}px`; pc.style.top = `${sy(cy * 1.02)}px`;
        pg.style.left = `${sx(gx)}px`; pg.style.top = `${sy(gy)}px`;
        pg.firstElementChild.textContent = site().ico;
      }
    }
  }
  function setTab(next) {
    if (tab === next) return;
    if (rv.stage === 'drive') resetRun();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'heat' ? 'none' : 'manipulation';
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
          <p class="eyebrow">🎧 ${T('好奇號・太陽系 4・5', 'Curiosity · Solar System 4 & 5')} · ${T('水星和金星', 'Mercury and Venus')}</p>
          <h1>${T('最熱的行星<em>是誰？</em>', 'Which planet is <em>the hottest?</em>')}</h1>
          <p class="sub">${T('水星離太陽最近，可是最熱的不是它！開探測車闖水星的黃昏線，再當金星 13 號，跟四百六十多度的高溫搶時間。', 'Mercury is closest to the Sun, but it is not the hottest! Drive a rover along Mercury’s sunset line, then become Venera 13 and race the 460 °C heat.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="heat" aria-selected="${tab === 'heat'}"><span class="n">1</span><span class="t">🚙 ${T('冰火探測車', 'Fire & ice rover')}<small>${T('太前面烤焦、太後面結冰', 'Too far ahead fries, too far behind freezes')}</small></span></button>
          <button type="button" role="tab" data-tab="cloud" aria-selected="${tab === 'cloud'}"><span class="n">2</span><span class="t">☁️ ${T('飆車的雲', 'Racing clouds')}<small>${T('幫小博找回著陸器', 'Help Bo find the lander')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('實驗畫面', 'Experiment')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            ${[0, 1, 2, 3].map((k) => `<button type="button" class="spot ring" id="sp-${k}" aria-label="${T(`第 ${k + 1} 個圓圈`, `Circle ${k + 1}`)}" hidden><span>?</span></button>`).join('')}
            <button type="button" class="spot ring" id="pk-cloud" aria-label="${T('正上方那朵雲', 'The cloud right above')}" hidden><span>☁️</span></button>
            <button type="button" class="spot ring" id="pk-ground" aria-label="${T('旁邊的地形', 'The landform next to it')}" hidden><span>🌋</span></button>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('水星和金星的三個祕密', 'Three secrets of Mercury and Venus')}</h2>
          <div class="steps">
            <article><div class="ico">🔥</div><h3>${T('最熱的不是最近的', 'Closest is not hottest')}</h3><p>${T('水星離太陽最近，白天大約 430 度，晚上卻掉到大約零下 180 度，因為它沒有大氣當毯子。金星比較遠，可是厚厚的二氧化碳大氣把熱關住，表面大約 460 多度，白天晚上都一樣，是太陽系最熱的行星。', 'Mercury is closest to the Sun: about 430 °C by day but about −180 °C at night, because it has no air to act as a blanket. Venus is farther away, yet its thick carbon-dioxide air traps the heat, keeping the surface at over 460 °C day and night. It is the hottest planet in the solar system.')}</p></article>
            <article><div class="ico">🧊</div><h3>${T('烤箱星球藏著冰', 'Ice on the oven planet')}</h3><p>${T('水星的南北極附近，有些隕石坑的坑底永遠曬不到太陽，冷到可以把冰保存好幾億年。信使號太空船在那裡找到了水結成的冰。', 'Near Mercury’s poles, the floors of some craters never see the Sun and stay cold enough to keep ice for hundreds of millions of years. The MESSENGER spacecraft found water ice there.')}</p></article>
            <article><div class="ico">🌅</div><h3>${T('一天比一年還長', 'A day longer than a year')}</h3><p>${T('水星轉得很慢，從日出到下一次日出要 176 個地球日，比它繞太陽一圈的 88 天還長，所以黃昏線走得像散步一樣慢。金星更奇怪：它倒著轉，太陽從西邊升起，可是它的雲大約 4 天就繞一圈！', 'Mercury spins slowly: sunrise to sunrise takes 176 Earth days, longer than its 88-day trip around the Sun, so its sunset line moves at strolling speed. Venus is even stranger: it spins backwards, so the Sun rises in the west, yet its clouds race round in about 4 days!')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${T(C.podcast.ep, 'Curiosity · Solar System 5')}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽：好奇號・宇宙大冒險》的兩集：小可和小博先闖水星（第 4 集）——一天比一年還長、地上有縮小留下的皺紋，再探金星（第 5 集）——硫酸做的雲、四百六十多度的地面，連機器人都只撐一部電影的時間。', 'This experiment game goes with two episodes of Curiosity’s Space Adventure: Ke and Bo dash to Mercury (episode 4), where a day is longer than a year and the ground is wrinkled from shrinking, then explore Venus (episode 5), with clouds of sulfuric acid and ground at over 460 °C, where even robots last only as long as a movie.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的行星島聽故事', 'Listen on Planet Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/hs4/">${T('水星那一集（第 4 集）', 'The Mercury episode (4)')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); roverKey = cloudKey = '';
    canvas.style.touchAction = tab === 'heat' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    for (let k = 0; k < 4; k++) $(`#sp-${k}`).onclick = () => guessSpot(k);
    $('#pk-cloud').onclick = () => pickLandmark('cloud');
    $('#pk-ground').onclick = () => pickLandmark('ground');
    canvas.onpointerdown = (e) => {
      if (tab !== 'heat') return;
      if (rv.stage === 'ready') { startRun(); return; }
      if (rv.stage !== 'drive' || rv.demo) return;
      ac();
      if (isVenus()) { snap(); return; }
      rv.held.cv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { rv.held.cv = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：→ 前進、← 倒車、空白鍵或 ↑ 跳；金星：空白鍵拍照、↓ 鑽土
  const isKey = (e, list) => list.includes(e.key);
  const K_FWD = ['ArrowRight', 'd', 'D'], K_BACK = ['ArrowLeft', 'a', 'A'], K_JUMP = [' ', 'ArrowUp', 'w', 'W'], K_DRILL = ['ArrowDown', 's', 'S'];
  window.addEventListener('keydown', (e) => {
    if (tab !== 'heat' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (rv.stage === 'drive' && !rv.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec]')) return;
      if (isVenus()) {
        if (e.key === ' ' || e.key === 'Enter') { if (!e.repeat) snap(); e.preventDefault(); }
        else if (isKey(e, K_DRILL)) { vn.keyDrill = true; e.preventDefault(); }
        return;
      }
      if (isKey(e, K_FWD)) { rv.keys.fwd = true; e.preventDefault(); }
      else if (isKey(e, K_BACK)) { rv.keys.back = true; e.preventDefault(); }
      else if (isKey(e, K_JUMP)) { if (!e.repeat) jump(); e.preventDefault(); }
    } else if (rv.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startRun(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (isKey(e, K_FWD)) rv.keys.fwd = false;
    if (isKey(e, K_BACK)) rv.keys.back = false;
    if (isKey(e, K_DRILL)) vn.keyDrill = false;
  });
  window.addEventListener('blur', () => { rv.keys = { fwd: false, back: false }; rv.held = { fwd: false, back: false, cv: false }; vn.keyDrill = false; vn.drilling = false; });

  let tscale = 1;   // 測試用：快轉
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0) * tscale; last = now; time += dt;
    if (ctx && cw > 1) {
      const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'heat') { stepRover(dt); if (isVenus()) drawVenera(); else drawMercury(); }
      else { stepCloud(dt); drawCloud(); }
      screen(); placeSpots();
    }
    requestAnimationFrame(frame);
  }
  if (cleared.length) { rv.lv = unlockedLevel(); resetRun(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__hotplanet = {
      rv, vn, cl, clouds, stars, M, hints, startRun, retry, demo, jump, snap, selectLevel, setTab,
      startRound, pickLandmark, passDays, guessSpot, nextRound, raceGuess, cloudAgain,
      /** 讓隊長自動玩這一關（測試用，會算成績）。 */
      play(i) { if (i !== undefined) rv.lv = i; resetRun(); rv.auto = true; startRun(); },
      /** 快轉：讓動畫立刻跑完（測試用）。 */
      finish() { if (cl.anim) cl.anim.start = -1e9; if (cl.stage === 'land') cl.landT = 99; if (vn.stage === 'descend') vn.t = 99; },
      skipMin(min) { if (vn.stage === 'alive') vn.min = min; },
      get records() { return records; }, get cleared() { return cleared; }, get best() { return best; },
      get tab() { return tab; }, get cam() { return cam; },
      set speed(v) { tscale = clamp(+v || 1, 0.1, 6); },
    };
  }
})();
