'use strict';
// 用筆尖找行星——你來當看不見的行星，用引力把天王星拉到觀測的紅圈裡（重力拔河），再在天亮前用望遠鏡找到海王星；
// 第二個玩法把兩顆星吊起來，在翻倒以前找到平衡點（親一下就抓住）。規則和數字來自 penplanet-model.js。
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
  const D = M.DEG, TAU = Math.PI * 2;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const starStr = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);

  // ---------- 文字 ----------
  const CARDS = [
    { id: 'herschel', ico: '🎻', year: '1781', how: ['開始玩', 'Start playing'], name: ['音樂家發現天王星', 'A musician finds Uranus'],
      text: ['赫歇爾本來是在英國巴斯彈管風琴、教音樂的音樂家。他用自己做的望遠鏡，發現一顆會動的「星星」，就是天王星。', 'William Herschel was an organist and music teacher in Bath, England. With a telescope he built himself, he spotted a “star” that moved: Uranus.'] },
    { id: 'galileo', ico: '👀', year: '1612', how: ['失敗一次', 'Fail once'], name: ['伽利略也錯過了', 'Galileo missed it too'],
      text: ['1612 年底到 1613 年初，伽利略在望遠鏡裡看過海王星，還把它畫了下來，可是他以為那只是一顆星星。偉大的科學家也會錯過，沒關係！', 'Around the turn of 1612–1613, Galileo saw Neptune in his telescope and even drew it, but he thought it was just a star. Even great scientists miss things. That’s OK!'] },
    { id: 'tables', ico: '📜', year: '1821', how: ['過第 2 關', 'Clear level 2'], name: ['天王星不聽話', 'Uranus misbehaves'],
      text: ['天文學家照太陽的引力替天王星排了「時刻表」，可是怎麼樣都對不上：1821 年以前它跑太快，之後又跑太慢。', 'Astronomers used the Sun’s pull to make a timetable for Uranus, but it never matched: it ran too fast before 1821 and too slow after.'] },
    { id: 'leverrier', ico: '✍️', year: '1846', how: ['過第 3 關', 'Clear level 3'], name: ['用筆算出來', 'Found with a pen'],
      text: ['法國的勒維耶（英國的亞當斯也算過）只用紙和筆，算出外面一定有一顆看不見的行星在拉天王星，還算出它在天空的哪裡。', 'In France, Le Verrier (and Adams in England) used only paper and pen to work out that an unseen planet must be tugging Uranus, and where in the sky it should be.'] },
    { id: 'galle', ico: '🔭', year: '1846', how: ['過第 4 關', 'Clear level 4'], name: ['加勒看到了', 'Galle sees it'],
      text: ['1846 年 9 月 23 日晚上，柏林天文台的加勒和學生達雷斯特對照星圖，找到一顆星圖上沒有的「星星」，離勒維耶算的地方大約只差 1 度。', 'On the night of 23 September 1846, Galle and his student d’Arrest at the Berlin Observatory compared the sky with a star chart and found a “star” that was not on it, only about 1 degree from where Le Verrier said.'] },
  ];
  const card = (id) => CARDS.find((c) => c.id === id);
  const LEVEL_TEXT = {
    pull: { ico: '🧲', name: ['往前拉', 'Pull it ahead'] },
    pass: { ico: '🏁', name: ['超車', 'Overtake'] },
    far: { ico: '📏', name: ['多遠呢？', 'How far?'] },
    galle: { ico: '🔭', name: ['1846 找到它', '1846: find it'] },
  };
  const READY = {
    pull: ['天王星跑得比<b>時刻表</b>快，一定有東西在<b>前面</b>拉它！你就是那顆<b>看不見的行星</b>：用手指<b>拖著「？」</b>繞圈，讓天王星一直待在<b>綠色的觀測區</b>裡，直到 1821 年。', 'Uranus is running ahead of its <b>timetable</b>, so something must be pulling it from <b>in front</b>! You are that <b>unseen planet</b>: <b>drag the “?”</b> around to keep Uranus inside the <b>green observed zone</b> until 1821.'],
    pass: ['這次會經過 <b>1821 年</b>：天王星會<b>追上你、超過你</b>。超過以後，你的引力會把它往哪邊拉？放手的話，行星會自己繞太陽喔！', 'This time you go past <b>1821</b>: Uranus will <b>catch up with you and overtake</b>. Once it has passed, which way will your pull drag it? If you let go, your planet orbits the Sun by itself!'],
    far: ['現在連<b>距離</b>都不知道！往外拖是<b>變遠</b>、往太陽拖是<b>變近</b>。太遠拉不動天王星，太近又拉太大力；而且越遠的行星繞得越慢。', 'Now you don’t even know the <b>distance</b>! Drag outwards to go <b>farther</b>, towards the Sun to come <b>closer</b>. Too far and you can’t move Uranus, too close and you tug too hard; and farther planets orbit more slowly.'],
    galle: ['真正的考驗：1781 到 1846 年，中間有<b>雲遮住、沒有紀錄</b>的年份，只能憑感覺繼續拉。算好以後，還要在<b>天亮以前</b>用望遠鏡找到它！', 'The real test: 1781 to 1846, with <b>cloudy years and no records</b> where you must keep pulling by feel. Then you must find the planet with a telescope <b>before dawn</b>!'],
  };
  const FAIL = {
    ahead: ['<b>拉太大力，天王星衝過頭了！</b>它跑到觀測紅點的前面去了。', '<b>Too strong a tug: Uranus shot ahead!</b> It ran past the observed red dot.'],
    behind: ['<b>天王星落後了！</b>拉力不夠，或是把它往後拉了，跟不上紅點。', '<b>Uranus fell behind!</b> Your pull was too weak, or pulled it backwards, so it lagged behind the red dot.'],
    dawn: ['<b>天亮了！</b>太陽出來，星星全都看不見了。', '<b>Dawn!</b> The Sun came up and all the stars faded away.'],
  };
  const FIX = {
    ahead: ['改進：行星在天王星<b>前面</b>會往前拉，<b>離得越近越大力</b>。把行星<b>拖遠一點</b>，或<b>往後</b>挪，拉力就變小。', 'Fix: a planet <b>ahead</b> of Uranus pulls it forward, and <b>the closer it is, the harder it pulls</b>. Drag your planet <b>farther away</b> or <b>back</b> to pull less.'],
    behind: ['改進：想讓天王星變快，行星要在它<b>前面</b>、而且<b>不能太遠</b>。跟著<b>橘色箭頭</b>拖！', 'Fix: to speed Uranus up, your planet must be <b>ahead</b> of it and <b>not too far away</b>. Follow the <b>orange arrow</b>!'],
    dawn: ['改進：每顆點看起來都像星星。打開<b>星圖</b>對照，或<b>比較兩個晚上</b>，找出<b>會動</b>的那一顆。', 'Fix: every dot looks like a star. Open the <b>star chart</b> or <b>compare two nights</b> to find the one that <b>moves</b>.'],
  };
  const CLEAR = {
    pull: ['<b>拉住了！</b>行星在天王星<b>前面</b>，就把它往前拉，讓它跑得比時刻表快——就像 1821 年以前的天王星。', '<b>Got it!</b> A planet <b>ahead</b> of Uranus pulls it forward so it runs ahead of the timetable, just like Uranus before 1821.'],
    pass: ['<b>超車成功！</b>1821 年天王星追上你的行星，超過以後就被<b>往後拉、變慢</b>——跟真的紀錄一模一樣！', '<b>Overtake complete!</b> In 1821 Uranus caught up with your planet, and once past it was <b>pulled back and slowed down</b>, exactly like the real records!'],
    far: ['<b>距離也找到了！</b>太遠拉不動、太近拉太大力。勒維耶就是這樣用紙和筆，一點一點算出看不見的行星。', '<b>You found the distance too!</b> Too far can’t pull, too close pulls too hard. That is how Le Verrier worked out the unseen planet with paper and pen.'],
  };
  const PAIR = {
    earth: { ico: '🌍', name: ['地球和月亮', 'Earth and Moon'], big: ['地球', 'Earth'], small: ['月亮', 'Moon'],
      ratio: ['地球比月亮重大約 81 倍', 'Earth is about 81 times heavier than the Moon'],
      scale: ['距離縮短了：真的要排大約 30 個地球那麼遠', 'Distance shortened: really about 30 Earths apart'],
      ready: ['地球比月亮重大約 <b>81 倍</b>。重的那顆離平衡點比較近！<b>先把白色吊環拖到</b>你覺得會平衡的地方，再按<b>「放手」</b>。', 'Earth is about <b>81 times</b> heavier than the Moon, and the heavier one sits closer to the balance point! <b>Drag the white ring</b> to where you think it balances, then press <b>“Let go”</b>.'],
      where: ['平衡點在<b>地球裡面</b>，離地球中心大約 4,700 公里（地球半徑大約 6,371 公里）。所以看起來像月亮繞著地球轉，地球只是輕輕晃。', 'The balance point is <b>inside Earth</b>, about 4,700 km from its centre (Earth’s radius is about 6,371 km). So it looks as if the Moon circles Earth while Earth only wobbles a little.'] },
    pluto: { ico: '💗', name: ['冥王星和卡戎', 'Pluto and Charon'], big: ['冥王星', 'Pluto'], small: ['卡戎', 'Charon'],
      ratio: ['冥王星只比卡戎重大約 8 倍', 'Pluto is only about 8 times heavier than Charon'],
      scale: ['大小和距離大致照比例', 'Sizes and distance roughly to scale'],
      ready: ['冥王星比月亮還小，它的衛星<b>卡戎</b>卻有它一半那麼大，冥王星只比卡戎重大約 <b>8 倍</b>。平衡點會在哪裡？先放好吊環再放手！', 'Pluto is smaller than our Moon, yet its moon <b>Charon</b> is about half its size, and Pluto is only about <b>8 times</b> heavier. Where is the balance point? Place the ring, then let go!'],
      where: ['平衡點在<b>兩顆星中間的太空裡</b>，在冥王星表面外面大約 900 多公里。所以冥王星和卡戎是手牽手、一起繞著中間轉圈，而且永遠臉對著臉！', 'The balance point is <b>out in space between them</b>, roughly 900-odd km above Pluto’s surface. So Pluto and Charon circle around the middle together, hand in hand, always face to face!'] },
    jupiter: { ico: '☀️', name: ['太陽和木星', 'Sun and Jupiter'], big: ['太陽', 'Sun'], small: ['木星', 'Jupiter'],
      ratio: ['太陽比木星重大約 1,000 倍', 'The Sun is about 1,000 times heavier than Jupiter'],
      scale: ['距離縮短了很多很多：真的要排大約 1,100 個太陽', 'Distance hugely shortened: really about 1,100 Suns apart'],
      ready: ['太陽比木星重大約 <b>1,000 倍</b>！可是木星離太陽很遠很遠，平衡點會在太陽的哪裡？這次要放得<b>超準</b>，綠色範圍很小喔！', 'The Sun is about <b>1,000 times</b> heavier than Jupiter! But Jupiter is very, very far away. Where will the balance point be? You must be <b>super precise</b> this time: the green zone is tiny!'],
      where: ['平衡點在<b>太陽表面外面一點點</b>，離太陽中心大約 1.07 個太陽半徑。連太陽都會被木星拉著，繞著這一點輕輕晃！天文學家就是靠這種「晃」，找到別的恆星旁邊的行星。', 'The balance point is <b>just outside the Sun’s surface</b>, about 1.07 Sun radii from its centre. Even the Sun gets tugged round this point by Jupiter! Astronomers use this kind of wobble to find planets around other stars.'] },
  };
  const BEAM_FAIL = {
    big: ['<b>翻倒了！</b>${big}那邊比較重，一下子就掉下去了。', '<b>It tipped over!</b> The ${big} side is heavier and dropped straight down.'],
    small: ['<b>翻倒了！</b>吊環太靠近${big}，換${small}那邊掉下去。', '<b>It tipped over!</b> The ring was too close to ${big}, so the ${small} side dropped.'],
    slow: ['<b>時間到！</b>棒子一直歪歪的，沒有停在水平。', '<b>Time’s up!</b> The bar kept tilting and never settled level.'],
  };
  const BEAM_FIX = {
    big: ['改進：重的那顆離平衡點<b>比較近</b>。放手以前，先把吊環移到<b>靠近${big}</b>的地方。', 'Fix: the heavier one sits <b>closer</b> to the balance point. Before letting go, move the ring <b>near ${big}</b>.'],
    small: ['改進：吊環往<b>${small}</b>那邊挪回來一點。', 'Fix: move the ring back a little towards <b>${small}</b>.'],
    slow: ['改進：看棒子往哪邊掉，就把吊環往<b>掉下去的那一邊</b>挪一點點。', 'Fix: watch which side drops, and nudge the ring a little <b>towards the side that drops</b>.'],
  };
  const fill = (s, P) => s.replace(/\$\{big\}/g, L(P.big)).replace(/\$\{small\}/g, L(P.small));
  const PAIR_IDS = Object.keys(PAIR);

  // ---------- 狀態 ----------
  let cards = load('kidsci-penplanet-cards', []); if (!Array.isArray(cards)) cards = []; cards = cards.filter((k) => card(k));
  const best = obj(load('kidsci-penplanet-track', {}));
  const beamBest = obj(load('kidsci-penplanet-beam', {}));
  let freshCard = null, toastT = 0, openCard = null;
  const tg = { lv: 0, s: M.start(0), stage: 'ready', demo: false, auto: false, drag: null, keys: { a: 0, r: 0 }, held: { a: 0, r: 0 }, tries: 1, fails: {}, result: null, endT: 0, rating: 0, trail: [], lastDot: 0, acc: 0, scope: null, newBest: false, warnT: 0, fx: 0 };
  const kiss = { level: 'earth', stage: 'ready', pin: 0, b: { a: 0, w: 0 }, t: 0, hold: 0, spin: 0, result: null, rating: 0, fresh: false, fails: 0, endT: 0, demo: false, held: 0, settle: 0 };
  const unlockedTrack = () => { let i = 0; while (i < M.LEVELS.length - 1 && best[M.LEVELS[i].id]) i++; return i; };
  const unlockedPair = () => { let i = 0; while (i < PAIR_IDS.length - 1 && beamBest[PAIR_IDS[i]]) i++; return i; };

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
  const view = { x0: -260, x1: 260, y0: -260, y1: 260 };
  let cam = { s: 1, ox: 0, oy: 0 };
  const K = 5.25;            // 一個天文單位在畫面上多長
  const EYE = 225;           // 望遠鏡畫面的半徑
  const LV = {
    earth: { L: 480, bigR: 58, smallR: 16, tol: 10 },
    pluto: { L: 560, bigR: 34, smallR: 17.3, tol: 11 },
    jupiter: { L: 600, bigR: 84, smallR: 22, tol: 6 },
  };
  LV.earth.bary = (M.baryKm('earth') / M.PAIRS.earth.bigR) * LV.earth.bigR;        // 地球縮短了距離，平衡點照「在地球半徑的幾成」畫
  LV.pluto.bary = LV.pluto.L * M.baryFrac('pluto');                                  // 冥王星照比例
  LV.jupiter.bary = (M.baryKm('jupiter') / M.PAIRS.jupiter.bigR) * LV.jupiter.bigR;  // 太陽：照「在太陽半徑的幾倍」畫
  const bigX = () => -LV[kiss.level].L / 2;
  const baryX = () => bigX() + LV[kiss.level].bary;
  const lvNow = () => M.level(tg.lv);
  function viewTarget() {
    if (tab === 'pen') {
      if (tg.stage === 'scope' || (tg.stage === 'fail' && tg.result === 'dawn')) return { x0: -EYE - 30, x1: EYE + 30, y0: -EYE - 70, y1: EYE + 34 };
      if (tg.stage === 'found') return { x0: -235, x1: 235, y0: -190, y1: 160 };
      // 鏡頭跟著太陽、天王星、紅點和你的行星，畫面才夠大
      const s = tg.s, ua = M.uranusAngle(s.t), pts = [[0, 0], at(ua + s.lead * D, M.URANUS_AU), at(ua + s.obs * D, M.URANUS_AU), at(ua, M.URANUS_AU), at(s.p, s.r)];
      if ((tg.fails[tg.lv] || 0) >= 2) pts.push(at(M.neptuneAngle(s.t), M.NEPTUNE_AU));
      let x0 = Math.min(...pts.map((q) => q[0])) - 48, x1 = Math.max(...pts.map((q) => q[0])) + 48, y0 = Math.min(...pts.map((q) => q[1])) - 46, y1 = Math.max(...pts.map((q) => q[1])) + 42;
      const need = 260;
      if (x1 - x0 < need) { const c = (x0 + x1) / 2; x0 = c - need / 2; x1 = c + need / 2; }
      if (y1 - y0 < need) { const c = (y0 + y1) / 2; y0 = c - need / 2; y1 = c + need / 2; }
      const sc = Math.min(cw / (x1 - x0), ch / (y1 - y0)) || 1;
      return { x0, x1, y0: y0 - 92 / sc, y1: y1 + 16 / sc };
    }
    const lv = LV[kiss.level];
    if (kiss.stage === 'spin' || kiss.stage === 'done') {
      const bx = baryX(), reach = Math.max(lv.L - lv.bary + lv.smallR, lv.bary + lv.bigR) + 26;
      return { x0: bx - reach, x1: bx + reach, y0: -reach * 1.05, y1: reach * 0.42 + 50 };
    }
    return { x0: -lv.L / 2 - lv.bigR - 16, x1: lv.L / 2 + lv.smallR + 34, y0: -262, y1: kiss.stage === 'fail' ? 300 : 226 };
  }
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, viewTarget()); fit();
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
  /** 螢幕座標的字（畫面上方的計分板用） */
  function hud(text, px, py, { size = 13, color = '#fff', align = 'center', weight = 800 } = {}) {
    ctx.font = `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(8,20,36,.85)'; ctx.strokeText(text, px, py);
    ctx.fillStyle = color; ctx.fillText(text, px, py);
  }
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(sx(x), 80, cw - 80)}px`; el.style.top = `${clamp(sy(y), 70, ch - 40)}px`;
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

  // ---------- 粒子：彩帶、火花、碎片 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; } else if (p.kind === 'spark') { p.vx *= 1 - dt * 1.8; p.vy *= 1 - dt * 1.8; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else { ctx.fillStyle = `rgba(${p.col || '255,230,120'},${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.5 + a * 0.5), 0, 7); ctx.fill(); }
    }
  }
  function confetti(x, y, n = 70) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff', '#b9a4ff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(70, 240); puff(x + rnd(-24, 24), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(2.5, 5), rnd(1.4, 2.4), cols[i % cols.length]); }
  }
  function sparks(x, y, col = '255,190,120', n = 40) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 190); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 5), rnd(0.5, 1.1), col); } }

  function toast(ico, text) {
    const el = $('#toast'); if (!el) return;
    el.innerHTML = `<span>${ico}</span>${text}`; el.hidden = false; toastT = 3.2;
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  }
  function unlock(id) {
    if (cards.includes(id)) return false;
    cards.push(id); freshCard = id; save('kidsci-penplanet-cards', cards);
    const c = card(id); toast(c.ico, `${T('新卡片', 'New card')}：${L(c.name)}`); ding();
    return true;
  }

  // ---------- 玩法一：重力拔河 ----------
  const DT = 1 / 120;
  function resetTrack() {
    Object.assign(tg, { s: M.start(tg.lv), stage: 'ready', demo: false, auto: false, drag: null, result: null, endT: 0, rating: 0, trail: [], lastDot: lvNow().t0, acc: 0, scope: null, newBest: false, warnT: 0 });
    tg.keys = { a: 0, r: 0 }; tg.held = { a: 0, r: 0 };
    parts.length = 0; stopRoar(); $('#float')?.replaceChildren();
  }
  function selectLevel(i) {
    if (i > unlockedTrack() || tg.stage === 'fly' || !M.LEVELS[i]) return;
    ac(); tg.lv = i; tg.tries = 1; resetTrack(); pop(560, 0.1); renderPanel();
  }
  function startTrack(demo = false) {
    if (tg.stage === 'fly') return;
    ac(); if (tg.stage !== 'ready') resetTrack();
    tg.demo = !!demo; tg.stage = 'fly'; tg.drag = null;
    tone('sine', 300, 700, 0.35, 0.1);
    if (!demo) unlock('herschel');
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retryTrack() {
    if (tg.stage === 'fly') return;
    tg.tries++;
    if (tg.result === 'dawn') { openScope(); return; }
    resetTrack(); startTrack();
  }
  function demoTrack() { if (tg.stage === 'fly') return; resetTrack(); startTrack(true); }
  /** 要讓天王星回到紅圈，行星該往哪裡挪：fwd 往前、back 往後、in 近一點、out 遠一點。 */
  /** 第 1、2 關一直有橘色箭頭；第 3、4 關失敗過一次才出現。 */
  const showHint = () => tg.lv < 2 || (tg.fails[tg.lv] || 0) >= 1;
  function hintDir() {
    const s = tg.s, lv = lvNow();
    const want = -(s.dev + 2 * M.GAIN * (s.pullNow - s.trueNow));
    if (Math.abs(want) < lv.fail * 0.25) return null;
    const base = M.pull(s.p, s.r, s.t), opts = [['fwd', s.p + 4 * D, s.r], ['back', s.p - 4 * D, s.r]];
    if (lv.radial) opts.push(['in', s.p, Math.max(M.R_MIN, s.r - 2)], ['out', s.p, Math.min(M.R_MAX, s.r + 2)]);
    let bestId = null, bv = 0.002;
    for (const [id, p, r] of opts) { const v = (M.pull(p, r, s.t) - base) * Math.sign(want); if (v > bv) { bv = v; bestId = id; } }
    return bestId;
  }
  function stepTrack(dt) {
    stepParts(dt);
    if (tg.stage === 'fly') {
      const lv = lvNow();
      tg.acc += dt;
      while (tg.acc >= DT && tg.stage === 'fly') {
        tg.acc -= DT;
        let s = tg.s, hold = false;
        if (tg.demo || tg.auto) { const a = M.autopilot(s.t); s = { ...s, p: a.p, r: a.r }; hold = true; }
        else {
          const ka = clamp(tg.keys.a + tg.held.a, -1, 1), kr = clamp(tg.keys.r + tg.held.r, -1, 1);
          if (tg.drag) {
            const da = M.wrap(tg.drag.a - s.p), mx = 170 * D * DT;
            s = { ...s, p: s.p + clamp(da, -mx, mx) };
            if (lv.radial) s.r = clamp(s.r + clamp(tg.drag.r - s.r, -40 * DT, 40 * DT), M.R_MIN, M.R_MAX);
            hold = true;
          } else if (ka || kr) {
            s = { ...s, p: s.p + ka * 45 * D * DT };
            if (lv.radial) s.r = clamp(s.r + kr * 9 * DT, M.R_MIN, M.R_MAX);
            hold = true;
          }
        }
        s = M.step(s, DT * lv.speed, lv, hold);
        if (s.t - tg.lastDot >= 2) { tg.lastDot = s.t; if (!M.inGap(lv, s.t)) tg.trail.push([s.t, s.obs]); }
        tg.s = s;
        if (s.end) { finishTrack(s.end); break; }
      }
      if (tg.stage === 'fly') {
        const s = tg.s, danger = Math.abs(s.dev) / lv.fail;
        setRoar(0.03 + 0.05 * Math.min(1, Math.abs(s.pullNow)), 200 + 300 * Math.min(1, Math.abs(s.pullNow)));
        tg.warnT -= dt;
        if (danger > 0.6 && !M.inGap(lv, s.t) && tg.warnT <= 0) { tg.warnT = 0.55 - danger * 0.25; tone('square', 880, 660, 0.08, 0.05); }
        const gapNow = M.inGap(lv, s.t);
        if (gapNow !== tg.wasGap) { tg.wasGap = gapNow; if (gapNow) burst('lowpass', 500, 200, 0.9, 0.12); else pop(760, 0.08); }
      }
    } else if (tg.stage === 'win' || tg.stage === 'fail') tg.endT += dt;
    if (tg.scope) stepScope(dt);
    updatePen();
  }
  function finishTrack(end) {
    const lv = lvNow(); tg.endT = 0; stopRoar(); tg.drag = null; tg.keys = { a: 0, r: 0 }; tg.held = { a: 0, r: 0 };
    const [ux, uy] = at(M.uranusAngle(tg.s.t) + tg.s.lead * D, M.URANUS_AU);
    if (end === 'done') {
      tg.rating = M.rating(tg.s, lv);
      if (lv.scope) { ding(); floatText(T('算好了！', 'Worked out!'), 0, -120); setTimeout(() => { if (tg.stage === 'fly' || tg.stage === 'aim') openScope(); }, reduce ? 0 : 1300); tg.stage = 'aim'; renderPanel(); return; }
      tg.stage = 'win'; tg.result = 'done';
      confetti(ux, uy); ding(); setTimeout(() => ding(), 240); boom(0.25);
      floatText(starStr(tg.rating), ux, uy - 40);
      if (!tg.demo) {
        tg.newBest = !(best[lv.id] >= tg.rating); if (tg.newBest) { best[lv.id] = tg.rating; save('kidsci-penplanet-track', best); }
        if (lv.id === 'pass') unlock('tables');
        if (lv.id === 'far') unlock('leverrier');
      }
    } else {
      tg.stage = 'fail'; tg.result = end;
      if (!tg.demo) tg.fails[tg.lv] = (tg.fails[tg.lv] || 0) + 1;
      sparks(ux, uy, end === 'ahead' ? '255,190,120' : '150,200,255'); boom(0.45); if (!reduce) shake = 0.45;
      tone('sawtooth', 500, 90, 0.6, 0.06);
      if (!tg.demo) unlock('galileo');
    }
    renderPanel();
  }
  // 望遠鏡：對準你的行星最後在的方向。畫面寬度被放大很多（遊戲的設定）
  function openScope() {
    ac(); tg.stage = 'scope'; tg.result = null; tg.endT = 0;
    const off = M.wrap(M.neptuneAngle(M.SEARCH) - tg.s.p) / D;
    const nx = clamp(-off / M.FIELD * EYE, -EYE * 0.72, EYE * 0.72), ny = 30 + rnd(-20, 20);
    const r = M.rng(77 + tg.tries * 13), stars = [], nep = [{ x: nx, y: ny }, { x: nx + 22, y: ny + 5 }];
    let guard = 0;
    while (stars.length < 52 && guard++ < 5000) {
      const a = r() * TAU, d = Math.sqrt(r()) * (EYE - 14), p = { x: Math.cos(a) * d, y: Math.sin(a) * d, s: 1.3 + r() * r() * 3.2, c: r() };
      if (stars.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 23) && nep.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 30)) stars.push(p);
    }
    tg.scope = { stage: 'look', stars, nep, night: 0, map: false, blink: false, blinkT: 0, left: M.NIGHT, wrong: 0, note: '', t: 0, flash: 0, tap: null, miss: Math.abs(off) };
    tone('sine', 200, 120, 0.6, 0.12); burst('lowpass', 600, 120, 0.8, 0.12);
    renderPanel();
  }
  function stepScope(dt) {
    const s = tg.scope;
    if (tg.stage === 'scope' && s.stage === 'look') {
      s.left -= dt;
      if (s.blink) { s.blinkT += dt; if (s.blinkT > 0.7) { s.blinkT = 0; s.night = 1 - s.night; pop(s.night ? 900 : 700, 0.03); } }
      if (s.left <= 0) { s.left = 0; scopeFail(); return; }
      if (s.left < 8 && Math.floor(s.left * 2) !== Math.floor((s.left + dt) * 2)) tone('sine', 520, 520, 0.06, 0.04);
    }
    if (s.stage === 'confirm') { s.t += dt; s.night = s.t > 0.8 ? 1 : 0; if (s.t > 2.6 || reduce) foundIt(); }
    s.flash = Math.max(0, s.flash - dt);
  }
  function scopeFail() {
    tg.stage = 'fail'; tg.result = 'dawn'; tg.endT = 0; tg.scope.blink = false;
    tg.fails[tg.lv] = (tg.fails[tg.lv] || 0) + 1;
    tone('sine', 400, 900, 0.9, 0.1); burst('highpass', 2000, 4000, 1.2, 0.05);
    unlock('galileo'); renderPanel();
  }
  const nepAt = () => tg.scope.nep[tg.scope.night];
  function tapSky(x, y) {
    const s = tg.scope; if (!s || tg.stage !== 'scope' || s.stage !== 'look') return;
    ac();
    const n = nepAt(), hitR = Math.max(18, 26 / cam.s);
    if (Math.hypot(x - n.x, y - n.y) < hitR) { s.stage = 'confirm'; s.t = 0; s.blink = false; s.night = 0; s.tap = { x: n.x, y: n.y }; tone('sine', 500, 900, 0.5, 0.12); renderPanel(); return; }
    let hit = null, bd = hitR;
    for (const p of s.stars) { const d = Math.hypot(x - p.x, y - p.y); if (d < bd) { bd = d; hit = p; } }
    if (!hit) return;
    s.wrong++; s.tap = { x: hit.x, y: hit.y }; s.flash = 0.9; s.left = Math.max(0.01, s.left - M.WRONG_COST);
    s.note = s.map ? 'onmap' : 'star';
    tone('square', 240, 160, 0.18, 0.08); if (!reduce) shake = 0.15; renderPanel();
  }
  function tapNeptune() { const n = nepAt(); tapSky(n.x, n.y); }
  function tapStar(i = 0) { const p = tg.scope.stars[i]; tapSky(p.x, p.y); }
  function toggleMap() { const s = tg.scope; if (!s || tg.stage !== 'scope' || s.stage !== 'look') return; ac(); s.map = !s.map; s.note = ''; pop(s.map ? 760 : 520, 0.08); renderPanel(); }
  function toggleBlink() { const s = tg.scope; if (!s || tg.stage !== 'scope' || s.stage !== 'look') return; ac(); s.blink = !s.blink; s.blinkT = 0; if (!s.blink) s.night = 0; s.note = ''; pop(620, 0.08); renderPanel(); }
  function foundIt() {
    const s = tg.scope; if (tg.stage !== 'scope') return;
    tg.stage = 'found'; s.stage = 'done'; tg.result = 'done';
    tg.rating = Math.max(1, tg.rating - (s.wrong >= 3 ? 1 : 0));
    if (!tg.demo) { const id = lvNow().id; tg.newBest = !(best[id] >= tg.rating); if (tg.newBest) { best[id] = tg.rating; save('kidsci-penplanet-track', best); } unlock('galle'); }
    boom(0.55); confetti(0, -120, 90); floatText(T('海王星！', 'Neptune!'), 0, -150);
    renderPanel();
  }

  function drawUranus(x, y, r, mood = 'ok') {
    ball(x, y, r, '#d9fbff', '#4fb9c9', 'rgba(120,220,235,.25)');
    // 躺著的環：幾乎是直的
    ctx.strokeStyle = 'rgba(210,250,255,.75)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.45, r * 1.75, 0.12, 0, 7); ctx.stroke();
    // 小臉
    ctx.fillStyle = ctx.strokeStyle = '#123844'; ctx.lineWidth = Math.max(1, r * 0.12); ctx.lineCap = 'round';
    if (mood === 'dizzy') {
      for (const s of [-1, 1]) { const ex = x + s * r * 0.35, ey = y - r * 0.15, k = r * 0.16; ctx.beginPath(); ctx.moveTo(ex - k, ey - k); ctx.lineTo(ex + k, ey + k); ctx.moveTo(ex + k, ey - k); ctx.lineTo(ex - k, ey + k); ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(x, y + r * 0.35, r * 0.2, r * 0.14, 0, 0, 7); ctx.stroke();
    } else {
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * r * 0.35, y - r * 0.15, Math.max(1.2, r * 0.12), 0, 7); ctx.fill(); }
      ctx.beginPath();
      if (mood === 'worry') { ctx.moveTo(x - r * 0.25, y + r * 0.38); ctx.lineTo(x + r * 0.25, y + r * 0.32); }
      else ctx.arc(x, y + r * 0.12, r * 0.3, 0.3, Math.PI - 0.3);
      ctx.stroke();
      if (mood === 'worry') { ctx.fillStyle = '#8fd8ff'; ctx.beginPath(); ctx.ellipse(x + r * 0.85, y - r * 0.4, r * 0.15, r * 0.24, 0, 0, 7); ctx.fill(); }
    }
  }
  function cloud(x, y, s) {
    ctx.fillStyle = 'rgba(200,210,228,.88)';
    for (const [dx, dy, k] of [[0, 0, 1], [-0.8, 0.25, 0.75], [0.8, 0.2, 0.8], [-0.35, -0.45, 0.7], [0.4, -0.4, 0.65]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, s * 0.62 * k, 0, 7); ctx.fill(); }
  }
  function drawTrack() {
    space();
    const lv = lvNow(), s = tg.s, yr = s.t, st = tg.stage;
    // 太陽、木星、土星
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1;
    for (const r of [5.2, 9.5]) { ctx.beginPath(); ctx.arc(0, 0, K * r, 0, 7); ctx.stroke(); }
    const [jx, jy] = at(0.8 + TAU * (yr - M.SEARCH) / 11.9, 5.2), [sx2, sy2] = at(2.4 + TAU * (yr - M.SEARCH) / 29.5, 9.5);
    ball(jx, jy, 5.5, '#ffe3c2', '#c98b55'); ball(sx2, sy2, 4.8, '#fff1c9', '#cfae6c');
    ctx.strokeStyle = 'rgba(255,240,200,.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(sx2, sy2, 9, 2.6, -0.3, 0, 7); ctx.stroke();
    ball(0, 0, 12, '#fffbe0', '#ffb320', 'rgba(255,190,60,.45)');
    // 神祕行星可以去的地方
    if (lv.radial) { ctx.fillStyle = 'rgba(160,120,255,.07)'; ctx.beginPath(); ctx.arc(0, 0, K * M.R_MAX, 0, TAU); ctx.moveTo(K * M.R_MIN, 0); ctx.arc(0, 0, K * M.R_MIN, 0, TAU, true); ctx.fill(); }
    ctx.strokeStyle = 'rgba(190,160,255,.38)'; ctx.lineWidth = 1.4; ctx.setLineDash([3, 7]);
    ctx.beginPath(); ctx.arc(0, 0, K * s.r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    // 天王星的軌道
    const RU = K * M.URANUS_AU;
    ctx.strokeStyle = 'rgba(140,230,240,.35)'; ctx.lineWidth = 1.6; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.arc(0, 0, RU, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    const ua = M.uranusAngle(yr), target = ua + s.obs * D, gap = M.inGap(lv, yr) && st === 'fly';
    const failing = st === 'fail' && tg.result !== 'dawn';
    // 觀測紀錄：留下的紅點
    for (const [t, o] of tg.trail) { const [x, y] = at(M.uranusAngle(t) + o * D, M.URANUS_AU); ctx.fillStyle = 'rgba(255,110,110,.55)'; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 7); ctx.fill(); }
    // 時刻表（只算太陽）的位置
    const [gx, gy] = at(ua, M.URANUS_AU);
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.6; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(gx, gy, 10, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    // 觀測區（綠色）：天王星要待在這裡面
    const danger = Math.abs(s.dev) / lv.fail;
    if (!gap) {
      const band = lv.fail * D;
      ctx.lineCap = 'butt'; ctx.lineWidth = 20;
      ctx.strokeStyle = danger > 0.7 && st === 'fly' ? `rgba(255,120,90,${0.38 + 0.2 * Math.sin(time * 14)})` : 'rgba(110,240,150,.36)';
      ctx.beginPath(); ctx.arc(0, 0, RU, -(target + band), -(target - band)); ctx.stroke();
      ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(150,255,180,.7)';
      for (const e of [-10, 10]) { ctx.beginPath(); ctx.arc(0, 0, RU + e, -(target + band), -(target - band)); ctx.stroke(); }
      for (const e of [-1, 1]) { const [x1, y1] = at(target + e * band, M.URANUS_AU - 1.6), [x2, y2] = at(target + e * band, M.URANUS_AU + 1.6); ctx.strokeStyle = 'rgba(255,120,100,.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
      const [tx, ty] = at(target, M.URANUS_AU);
      ctx.strokeStyle = '#ff6b6b'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(tx, ty, 13 + Math.sin(time * 5) * 1.5, 0, 7); ctx.stroke();
      ctx.fillStyle = '#ff6b6b'; ctx.beginPath(); ctx.arc(tx, ty, 3.2, 0, 7); ctx.fill();
    }
    // 神祕行星和它的引力繩
    const [px, py] = at(s.p, s.r);
    let ulead = s.lead, umood = danger > 0.6 ? 'worry' : 'ok', uspin = 0;
    if (failing) { const k = Math.min(1.6, tg.endT); ulead += (tg.result === 'ahead' ? 1 : -1) * 28 * k * k; umood = 'dizzy'; uspin = tg.endT * 9; }
    if (st === 'win') umood = 'ok';
    const [ux, uy] = at(ua + ulead * D, M.URANUS_AU);
    if (st === 'fly' || st === 'ready' || failing || st === 'win' || st === 'aim') {
      const pw = st === 'ready' ? M.pull(s.p, s.r, s.t) : s.pullNow, mag = Math.min(1.5, Math.abs(pw)), col = pw >= 0 ? '120,240,150' : '255,120,120';
      ctx.strokeStyle = `rgba(${col},${0.25 + 0.5 * Math.min(1, mag)})`; ctx.lineWidth = 1.2 + 4 * mag; ctx.setLineDash([8, 6]); ctx.lineDashOffset = -time * 30;
      ctx.beginPath(); ctx.moveTo(ux, uy); ctx.lineTo(px, py); ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0;
      // 天王星被往前（綠）或往後（紅）拉的箭頭
      if (mag > 0.12 && !failing) {
        const dirA = ua + s.lead * D + Math.PI / 2, len = 12 + 26 * Math.min(1.3, mag), sg = Math.sign(pw);
        const ex = ux + Math.cos(dirA) * len * sg, ey = uy - Math.sin(dirA) * len * sg;
        ctx.strokeStyle = ctx.fillStyle = pw > 0 ? '#79f29a' : '#ff7a7a'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ux + Math.cos(dirA) * 11 * sg, uy - Math.sin(dirA) * 11 * sg); ctx.lineTo(ex, ey); ctx.stroke();
        arrowHead(ex, ey, Math.atan2(ey - uy, ex - ux), 8);
      }
    }
    // 勒維耶的鉛筆記號：失敗兩次以後，畫出真的海王星在哪
    if ((tg.fails[tg.lv] || 0) >= 2 && (st === 'fly' || st === 'ready') && !tg.demo) {
      const [nx, ny] = at(M.neptuneAngle(yr), M.NEPTUNE_AU);
      ctx.strokeStyle = 'rgba(255,230,160,.55)'; ctx.lineWidth = 1.6; ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.arc(nx, ny, 15, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      label(T('✏️ 勒維耶的記號', '✏️ Le Verrier’s mark'), nx, ny + 26, { size: 11.5, color: '#ffe6a6' });
    }
    // 雲：這幾年沒有紀錄
    if (gap) { const [cx, cy] = at(target, M.URANUS_AU); cloud(cx, cy, 26 + Math.sin(time * 2) * 2); }
    // 行星
    const grabbed = !!tg.drag || tg.keys.a || tg.held.a || tg.keys.r || tg.held.r;
    const pr = 11 + (grabbed ? 3 : 0) + Math.sin(time * 3) * (st === 'ready' ? 1.4 : 0);
    ball(px, py, pr, '#e7dcff', '#7a55d8', grabbed ? 'rgba(200,170,255,.6)' : 'rgba(170,130,255,.35)');
    ctx.fillStyle = '#fff'; ctx.font = '900 15px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', px, py + 1);
    // 操作提示：橘色箭頭
    const h = st === 'fly' && !tg.demo && showHint() ? hintDir() : st === 'ready' && tg.lv === 0 ? 'fwd' : null;
    if (h) {
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 8);
      if (h === 'fwd' || h === 'back') { const sg = h === 'fwd' ? 1 : -1; arcArrow(K * s.r, s.p + sg * 0.1, s.p + sg * 0.42, '#ffa04d', 5); }
      else { const sg = h === 'out' ? 1 : -1, [x1, y1] = at(s.p, s.r + sg * 2.4), [x2, y2] = at(s.p, s.r + sg * 6.5); ctx.strokeStyle = ctx.fillStyle = '#ffa04d'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); arrowHead(x2, y2, Math.atan2(y2 - y1, x2 - x1), 12); }
      ctx.globalAlpha = 1;
    }
    if (st === 'ready' && !tg.demo) { const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '36px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', px + 12, py + 30 + t * 10); ctx.globalAlpha = 1; }
    // 天王星
    ctx.save(); ctx.translate(ux, uy); ctx.rotate(uspin); drawUranus(0, 0, 10, umood); ctx.restore();
    if (failing) { ctx.font = '20px system-ui'; ctx.textAlign = 'center'; ctx.fillText('💫', ux + 14, uy - 18); }
    drawParts();
    // 名字
    { const [lx, ly] = at(ua + ulead * D, M.URANUS_AU - 4.2); label(T('天王星', 'Uranus'), lx, ly, { size: 13, color: '#bff4fa' }); }
    if (gap) { const [cx, cy] = at(target, M.URANUS_AU); label(T('☁️ 雲來了，沒有紀錄', '☁️ Cloudy: no records'), cx, cy - 40, { size: 12.5, color: '#e8eef8' }); }
    else { const [lx, ly] = at(ua, M.URANUS_AU + 3.8); label(T('時刻表', 'Timetable'), lx, ly, { size: 11, color: '#dfe7ef' }); }
    label(T('太陽', 'Sun'), 0, 23, { size: 12, color: '#ffe7a8' });
    { const [lx, ly] = at(s.p, s.r + 4.4); label(T('神祕行星', 'Mystery planet'), lx, ly, { size: 12.5, color: '#d9ccff' }); }
    if (tg.demo && st === 'fly') label(T('👀 隊長示範中', '👀 Captain’s demo'), 0, -K * 12, { size: 14, color: '#ffe6a6' });
    if (st === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🚀 開始」', 'Press “🚀 Start”'), 0, narrow ? Math.max(-K * 13, wy(100)) : -K * 13, { size: narrow ? 15 : 17, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    trackHud();
  }
  /** 畫面上方：年份、進度、天王星偏多少的表 */
  function trackHud() {
    screen();
    const lv = lvNow(), s = tg.s, w = clamp(cw - 130, 180, 330), x0 = (cw - w) / 2, top = 10;
    ctx.fillStyle = 'rgba(7,14,28,.74)'; ctx.beginPath(); ctx.roundRect(x0 - 10, top, w + 20, 66, 12); ctx.fill();
    const prog = clamp((s.t - lv.t0) / (lv.t1 - lv.t0), 0, 1);
    // 窄螢幕：年份和關卡字小一點，中間的進度條才不會被擠掉
    const px0 = x0 + (narrow ? 62 : 74), pw = w - (narrow ? 122 : 160);
    hud(`${Math.floor(s.t)}${T(' 年', '')}`, x0 + 2, top + 15, { size: narrow ? 14 : 17, align: 'left', color: '#fff3d6', weight: 900 });
    hud(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${tg.lv + 1} 關`, `Level ${tg.lv + 1}`)}`, x0 + w - 2, top + 15, { size: narrow ? 11.5 : 13, align: 'right', color: '#d9ccff' });
    ctx.fillStyle = '#16233a'; ctx.fillRect(px0, top + 12, pw, 6);
    ctx.fillStyle = '#ffd35a'; ctx.fillRect(px0, top + 12, pw * prog, 6);
    for (const [a, b] of lv.gaps) { const f0 = (a - lv.t0) / (lv.t1 - lv.t0), f1 = (b - lv.t0) / (lv.t1 - lv.t0); ctx.fillStyle = 'rgba(200,210,228,.55)'; ctx.fillRect(px0 + pw * f0, top + 9, pw * (f1 - f0), 12); }
    // 偏多少：中間是紅點，兩邊紅色是失敗
    const my = top + 44, mw = w - 96, mx0 = x0 + 48, dev = clamp(s.dev / lv.fail, -1.15, 1.15);
    ctx.fillStyle = '#0b1626'; ctx.fillRect(mx0, my - 7, mw, 14);
    ctx.fillStyle = 'rgba(110,240,150,.32)'; ctx.fillRect(mx0 + mw * 0.2, my - 7, mw * 0.6, 14);
    ctx.fillStyle = 'rgba(255,100,80,.5)'; ctx.fillRect(mx0, my - 7, mw * 0.06, 14); ctx.fillRect(mx0 + mw * 0.94, my - 7, mw * 0.06, 14);
    ctx.fillStyle = '#ff6b6b'; ctx.fillRect(mx0 + mw / 2 - 1, my - 9, 2, 18);
    const gap = M.inGap(lv, s.t) && tg.stage === 'fly';
    const mxp = mx0 + mw / 2 + dev * mw * 0.44;
    ctx.fillStyle = gap ? 'rgba(200,210,228,.5)' : Math.abs(dev) > 0.6 ? '#ff8a5a' : '#8ff0ff';
    ctx.beginPath(); ctx.arc(mxp, my, 7.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#06202a'; ctx.lineWidth = 1.5; ctx.stroke();
    if (gap) hud('?', mxp, my, { size: 11, color: '#fff' });
    hud(T('慢', 'Slow'), mx0 - 6, my, { size: 12.5, align: 'right', color: '#ffb0b0' });
    hud(T('快', 'Fast'), mx0 + mw + 6, my, { size: 12.5, align: 'left', color: '#9ff7b5' });
    hud(T('天王星和紅點差多少', 'Uranus vs the red dot'), cw / 2, top + 62 + 10, { size: 11.5, color: '#c6d3e0', weight: 700 });
    world();
  }
  function drawScope() {
    const s = tg.scope, dawn = clamp(1 - s.left / 14, 0, 1), lost = tg.stage === 'fail';
    screen();
    const sky = ctx.createLinearGradient(0, 0, 0, ch);
    sky.addColorStop(0, `rgb(${mix(2, 110, dawn)},${mix(4, 150, dawn)},${mix(9, 205, dawn)})`); sky.addColorStop(1, `rgb(${mix(2, 255, dawn * dawn)},${mix(4, 190, dawn * dawn)},${mix(9, 140, dawn * dawn)})`);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, cw, ch); world();
    // 鏡筒
    ctx.fillStyle = '#1a2233'; ctx.beginPath(); ctx.arc(0, 0, EYE + 22, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3a4a66'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, EYE + 20, 0, 7); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, EYE, 0, 7); ctx.clip();
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, EYE);
    g.addColorStop(0, `rgb(${mix(13, 120, dawn)},${mix(26, 150, dawn)},${mix(54, 200, dawn)})`); g.addColorStop(1, `rgb(${mix(5, 90, dawn)},${mix(9, 120, dawn)},${mix(19, 170, dawn)})`);
    ctx.fillStyle = g; ctx.fillRect(-EYE, -EYE, EYE * 2, EYE * 2);
    const fade = 1 - dawn * 0.85;
    for (const p of s.stars) {
      const tw = (0.8 + 0.2 * Math.sin(time * 2 + p.c * 9)) * fade;
      ctx.fillStyle = p.c > 0.8 ? `rgba(255,220,190,${tw})` : `rgba(235,242,255,${tw})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill();
      if (s.map && !lost) { ctx.strokeStyle = 'rgba(255,211,90,.75)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(p.x, p.y, p.s + 6, 0, 7); ctx.stroke(); }
    }
    // 海王星：一個小小、有點藍的點，兩個晚上的位置不一樣
    const k = clamp((s.t - 0.6) / 1.2, 0, 1), n = s.stage === 'confirm' || s.stage === 'done' ? { x: mix(s.nep[0].x, s.nep[1].x, k), y: mix(s.nep[0].y, s.nep[1].y, k) } : nepAt();
    if ((s.stage === 'confirm' || s.stage === 'done') && s.t > 0.6) { ctx.fillStyle = 'rgba(159,211,255,.35)'; ctx.beginPath(); ctx.arc(s.nep[0].x, s.nep[0].y, 2.8, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(159,211,255,.6)'; ctx.setLineDash([3, 4]); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(s.nep[0].x, s.nep[0].y); ctx.lineTo(n.x, n.y); ctx.stroke(); ctx.setLineDash([]); }
    ctx.fillStyle = `rgba(169,216,255,${fade})`; ctx.beginPath(); ctx.arc(n.x, n.y, 3, 0, 7); ctx.fill();
    if (s.stage === 'confirm') { ctx.strokeStyle = '#79f29a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(n.x, n.y, 16 + Math.sin(time * 8) * 2, 0, 7); ctx.stroke(); }
    if (lost) { ctx.strokeStyle = 'rgba(255,211,90,.9)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(n.x, n.y, 16, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    if (s.tap && s.flash > 0) { ctx.strokeStyle = `rgba(255,110,110,${s.flash})`; ctx.lineWidth = 3; const r = 10; ctx.beginPath(); ctx.moveTo(s.tap.x - r, s.tap.y - r); ctx.lineTo(s.tap.x + r, s.tap.y + r); ctx.moveTo(s.tap.x + r, s.tap.y - r); ctx.lineTo(s.tap.x - r, s.tap.y + r); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-EYE, 0); ctx.lineTo(EYE, 0); ctx.moveTo(0, -EYE); ctx.lineTo(0, EYE); ctx.stroke();
    ctx.restore();
    if (dawn > 0.3) { ctx.globalAlpha = dawn; ball(EYE * 0.95, EYE + 40, 34, '#fff8d0', '#ffb320', 'rgba(255,200,80,.5)'); ctx.globalAlpha = 1; }
    if (lost) label(T('黃色虛線圈＝海王星剛才在這裡', 'Dashed ring = where Neptune was'), 0, EYE + 6, { size: 12.5, color: '#ffe6a6' });
    else if (s.map) label(T('黃圈＝星圖上有的星星', 'Yellow ring = on the star chart'), 0, EYE + 6, { size: 12.5, color: '#ffd35a' });
    else label(T('＋ 你的行星的方向', '+ the direction of your planet'), 0, EYE + 6, { size: 12.5, color: '#c6d3e0' });
    // 計分板：夜晚還剩多少
    screen();
    const w = clamp(cw - 130, 180, 330), x0 = (cw - w) / 2, top = 10, f = s.left / M.NIGHT;
    ctx.fillStyle = 'rgba(7,14,28,.74)'; ctx.beginPath(); ctx.roundRect(x0 - 10, top, w + 20, 50, 12); ctx.fill();
    hud(s.stage === 'confirm' && s.t > 0.8 ? T('🌙 第二天晚上：它動了！', '🌙 Next night: it moved!') : s.night ? T('🌙 第二天晚上', '🌙 Next night') : T('🌙 1846 年 9 月 23 日晚上', '🌙 Night of 23 Sep 1846'), cw / 2, top + 14, { size: 14, color: '#fff3d6' });
    ctx.fillStyle = '#16233a'; ctx.fillRect(x0 + 24, top + 32, w - 48, 9);
    ctx.fillStyle = f > 0.3 ? '#7fb8ff' : '#ffb04d'; ctx.fillRect(x0 + 24, top + 32, (w - 48) * f, 9);
    hud('🌙', x0 + 10, top + 36, { size: 13 }); hud('☀️', x0 + w - 10, top + 36, { size: 13 });
    world();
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
    drawParts();
    label(T('海王星這樣轉 →', 'Neptune spins this way →'), 0, R + 34, { size: 13, color: '#ffd35a' });
    label(T('← 崔頓倒退走', '← Triton goes backwards'), tx, ty - 26, { size: 13, color: '#ffd6d0' });
    label(T('風：每小時超過 2,000 公里！', 'Winds: over 2,000 km an hour!'), 0, -R - 34, { size: 14, color: '#fff' });
    label(starStr(tg.rating), 0, -R - 62, { size: 24, color: '#ffd35a' });
  }
  function drawPen() {
    if (tg.stage === 'scope' || (tg.stage === 'fail' && tg.result === 'dawn')) drawScope();
    else if (tg.stage === 'found') drawNeptune();
    else drawTrack();
  }

  // ---------- 玩法二：親一下就抓住 ----------
  function chooseLevel(id) {
    if (!PAIR[id] || PAIR_IDS.indexOf(id) > unlockedPair() || kiss.stage === 'swing' || kiss.stage === 'spin') return;
    ac(); if (id !== kiss.level) kiss.fails = 0;
    Object.assign(kiss, { level: id, stage: 'ready', pin: 0, b: { a: 0, w: 0 }, t: 0, hold: 0, spin: 0, result: null, rating: 0, fresh: false, endT: 0, demo: false, held: 0, settle: 0 });
    parts.length = 0; $('#float')?.replaceChildren(); pop(560, 0.08); renderPanel();
  }
  const pinMin = () => -LV[kiss.level].L / 2 + 4, pinMax = () => LV[kiss.level].L / 2 - 4;
  function setPin(x) { if (kiss.demo || (kiss.stage !== 'ready' && kiss.stage !== 'swing')) return; kiss.pin = clamp(x, pinMin(), pinMax()); }
  const off = () => kiss.pin - baryX();   // 正＝吊環偏向小的那顆
  const uNow = () => off() / LV[kiss.level].tol;
  function release(demo = false) {
    if (kiss.stage !== 'ready') return;
    ac(); kiss.demo = !!demo;
    if (demo) { kiss.pin = 0; kiss.settle = 0; renderPanel(); return; }   // 示範：先移吊環，再放手
    kiss.stage = 'swing'; kiss.t = 0; kiss.hold = 0; kiss.b = { a: 0, w: 0 };
    tone('triangle', 420, 260, 0.25, 0.1); burst('bandpass', 900, 300, 0.4, 0.08, 0, 2);
    renderPanel();
  }
  function demoBeam() { if (kiss.stage === 'swing' || kiss.stage === 'spin') return; chooseLevel(kiss.level); release(true); }
  function retryBeam() { if (kiss.stage !== 'fail') return; const keep = kiss.fails; chooseLevel(kiss.level); kiss.fails = keep; renderPanel(); }
  function beamWin() {
    const id = kiss.level, sec = Math.max(0, kiss.t - kiss.hold);
    kiss.stage = 'spin'; kiss.spin = 0; kiss.rating = M.beamStars(sec);
    if (!kiss.demo) { kiss.fresh = !(beamBest[id] >= kiss.rating); if (kiss.fresh) { beamBest[id] = kiss.rating; save('kidsci-penplanet-beam', beamBest); } }
    ding(); setTimeout(() => ding(), 220); confetti(baryX(), -20, 60);
    floatText(id === 'pluto' ? T('親一下就抓住！', 'A kiss that holds on!') : T('平衡了！', 'Balanced!'), baryX(), -90);
    renderPanel();
    if (reduce) finishSpin();
  }
  function finishSpin() { if (kiss.stage !== 'spin') return; kiss.stage = 'done'; renderPanel(); }
  function beamFail(why) {
    kiss.stage = 'fail'; kiss.result = why; kiss.endT = 0; if (!kiss.demo) kiss.fails++;
    if (why === 'slow') { tone('sine', 420, 200, 0.5, 0.12); }
    else { boom(0.4); if (!reduce) shake = 0.4; tone('sawtooth', 300, 70, 0.5, 0.06); }
    renderPanel();
  }
  function stepKiss(dt) {
    stepParts(dt);
    const lv = LV[kiss.level];
    if (kiss.stage === 'ready' && kiss.demo) {
      // 隊長示範：把吊環移到平衡點，再放手
      const d = baryX() - kiss.pin; kiss.pin += clamp(d, -220 * dt, 220 * dt);
      if (Math.abs(d) < 0.5) { kiss.settle += dt; if (kiss.settle > 0.5) { kiss.stage = 'swing'; kiss.t = 0; kiss.hold = 0; kiss.b = { a: 0, w: 0 }; renderPanel(); } }
    } else if (kiss.stage === 'swing') {
      kiss.held = Math.max(-1, Math.min(1, kiss.held));
      if (kiss.held) kiss.pin = clamp(kiss.pin + kiss.held * 70 * dt, pinMin(), pinMax());
      const n = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / n;
      for (let i = 0; i < n; i++) kiss.b = M.beamStep(kiss.b, uNow(), h);
      if (reduce && !M.tipped(kiss.b)) { const eq = Math.asin(clamp(-M.TIP * uNow() / M.REST, -1, 1)); if (Math.abs(eq) < M.TIP_FAIL) kiss.b = { a: eq, w: 0 }; }
      kiss.t += dt;
      if (M.tipped(kiss.b)) { beamFail(kiss.b.a < 0 ? 'big' : 'small'); return; }
      if (M.steady(kiss.b, uNow())) { kiss.hold += dt; if (kiss.hold >= M.HOLD) { beamWin(); return; } } else kiss.hold = 0;
      if (kiss.t > M.TIME_LIMIT) { beamFail('slow'); return; }
      const tilt = Math.abs(kiss.b.a) / M.TIP_FAIL;
      setRoar(tilt > 0.35 ? 0.02 + 0.05 * tilt : 0, 300 + 400 * tilt);
      if (tilt > 0.55 && Math.random() < dt * 3) tone('sine', 300 + 200 * tilt, 260, 0.1, 0.04);
    } else if (kiss.stage === 'fail') {
      kiss.endT += dt; setRoar(0);
      if (kiss.result !== 'slow') { const target = Math.sign(kiss.b.a || 1) * 50 * D; kiss.b.w += ((target - kiss.b.a) * 30 - kiss.b.w * 4) * dt; kiss.b.a += kiss.b.w * dt; }
    } else if (kiss.stage === 'spin' || kiss.stage === 'done') {
      setRoar(0);
      kiss.b.a += (0 - kiss.b.a) * Math.min(1, dt * 6);
      kiss.spin += dt * TAU / 4.6;
      if (kiss.stage === 'spin' && kiss.spin >= TAU) finishSpin();
    }
    updateKiss();
  }
  function face(x, y, r, tx, ty, blush, mood = 'ok') {
    // 小臉：眼睛看著 (tx, ty) 那個方向
    const a = Math.atan2(ty - y, tx - x), ex = Math.cos(a) * r * 0.32, ey = Math.sin(a) * r * 0.32 * 0.8;
    ctx.fillStyle = ctx.strokeStyle = '#1b2530'; ctx.lineWidth = Math.max(1, r * 0.07); ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      const cx = x + ex + Math.sin(a) * s * r * 0.24, cy = y + ey - Math.cos(a) * s * r * 0.2 - r * 0.08, k = Math.max(1.3, r * 0.1);
      if (mood === 'dizzy') { ctx.beginPath(); ctx.moveTo(cx - k, cy - k); ctx.lineTo(cx + k, cy + k); ctx.moveTo(cx + k, cy - k); ctx.lineTo(cx - k, cy + k); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(cx, cy, k, 0, 7); ctx.fill(); }
    }
    ctx.beginPath();
    if (mood === 'dizzy') ctx.ellipse(x + ex * 1.25, y + ey * 1.25 + r * 0.2, r * 0.12, r * 0.09, 0, 0, 7);
    else if (mood === 'worry') { ctx.moveTo(x + ex * 1.25 - r * 0.14, y + ey * 1.25 + r * 0.24); ctx.lineTo(x + ex * 1.25 + r * 0.14, y + ey * 1.25 + r * 0.2); }
    else ctx.arc(x + ex * 1.25, y + ey * 1.25 + r * 0.14, r * 0.16, 0.2, Math.PI - 0.2);
    ctx.stroke();
    if (blush) { ctx.fillStyle = 'rgba(255,120,150,.45)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + ex + Math.sin(a) * s * r * 0.42, y + ey + r * 0.12, r * 0.13, r * 0.08, 0, 0, 7); ctx.fill(); } }
  }
  function drawBody(id, which, x, y, r, tx, ty, mood = 'ok') {
    if (id === 'earth' && which === 'big') {
      ball(x, y, r, '#bfe6ff', '#1e5fb8', 'rgba(90,160,255,.25)');
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
      ctx.fillStyle = '#4fae5b';
      for (let i = 0; i < 4; i++) { const cx = x + (((time * 22 + i * 60) % 240) - 120) * (r / 60); ctx.beginPath(); ctx.ellipse(cx, y + (i % 2 ? -0.3 : 0.25) * r, r * 0.28, r * 0.2, 0.4, 0, 7); ctx.fill(); }
      ctx.restore();
      if (mood !== 'ok') face(x, y, r * 0.8, tx, ty, false, mood);
    } else if (id === 'earth') { ball(x, y, r, '#f3f3f3', '#8f9096'); face(x, y, r, tx, ty, false, mood); }
    else if (id === 'jupiter' && which === 'big') {
      ball(x, y, r, '#fffbe0', '#ffa412', 'rgba(255,190,60,.4)');
      face(x, y, r, tx, ty, true, mood);
    } else if (id === 'jupiter') {
      ball(x, y, r, '#ffe9c9', '#c4844c');
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
      ctx.fillStyle = 'rgba(150,80,40,.45)'; for (const k of [-0.45, 0.05, 0.5]) ctx.fillRect(x - r, y + k * r, r * 2, r * 0.18);
      ctx.fillStyle = 'rgba(200,70,50,.75)'; ctx.beginPath(); ctx.ellipse(x + r * 0.3, y + r * 0.3, r * 0.2, r * 0.12, 0, 0, 7); ctx.fill();
      ctx.restore();
      face(x, y, r, tx, ty, false, mood);
    } else if (which === 'big') {
      ball(x, y, r, '#f6e2cf', '#a36b4c', 'rgba(255,200,170,.2)');
      // 大愛心在背對卡戎的那一面
      const a = Math.atan2(ty - y, tx - x), hx = x - Math.cos(a) * r * 0.42, hy = y - Math.sin(a) * r * 0.3 + r * 0.1, hs = r * 0.32;
      ctx.fillStyle = 'rgba(255,250,240,.8)'; ctx.beginPath(); ctx.moveTo(hx, hy + hs * 0.9);
      ctx.bezierCurveTo(hx - hs * 1.4, hy - hs * 0.2, hx - hs * 0.6, hy - hs * 1.2, hx, hy - hs * 0.4);
      ctx.bezierCurveTo(hx + hs * 0.6, hy - hs * 1.2, hx + hs * 1.4, hy - hs * 0.2, hx, hy + hs * 0.9); ctx.fill();
      face(x, y, r, tx, ty, true, mood);
    } else { ball(x, y, r, '#e4e1de', '#7d7572'); ctx.fillStyle = 'rgba(120,60,50,.5)'; ctx.beginPath(); ctx.ellipse(x, y - r * 0.7, r * 0.5, r * 0.22, 0, 0, 7); ctx.fill(); face(x, y, r, tx, ty, true, mood); }
  }
  function drawKiss() {
    space('#1a1236');
    const id = kiss.level, lv = LV[id], bx = baryX(), P = PAIR[id], st = kiss.stage;
    if (st === 'ready' || st === 'swing' || st === 'fail') {
      const a = kiss.b.a, c = Math.cos(a), s = Math.sin(a), pin = kiss.pin, rot = (x) => [pin + (x - pin) * c, (x - pin) * s];
      const [x1, y1] = rot(bigX()), [x2, y2] = rot(-bigX()), u = uNow(), ok = Math.abs(u) <= 1;
      const mood = st === 'fail' && kiss.result !== 'slow' ? 'dizzy' : Math.abs(a) > M.TIP_FAIL * 0.5 ? 'worry' : 'ok';
      // 吊線
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(pin, -262); ctx.lineTo(pin, 0); ctx.stroke();
      // 放手以前：兩個支架撐著
      if (st === 'ready') {
        for (const [x, y, r] of [[x1, y1, lv.bigR], [x2, y2, lv.smallR]]) { ctx.fillStyle = '#4a5468'; ctx.fillRect(x - 6, y + r, 12, 220 - y - r); ctx.fillStyle = '#6b7890'; ctx.fillRect(x - 16, y + r - 3, 32, 6); }
        label(T('✋ 支架先撐著', '✋ Held up for now'), (x1 + x2) / 2, 150, { size: 12.5, color: '#c6d3e0' });
      }
      // 「看不見的引力」棒子
      ctx.strokeStyle = ok && st === 'swing' ? 'rgba(140,255,170,.8)' : 'rgba(200,190,255,.55)'; ctx.lineWidth = 3; ctx.setLineDash([10, 7]);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]);
      drawBody(id, 'big', x1, y1, lv.bigR, x2, y2, mood);
      drawBody(id, 'small', x2, y2, lv.smallR, x1, y1, mood);
      // 抓住的進度
      if (st === 'swing' && kiss.hold > 0) { ctx.strokeStyle = '#79f29a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(pin, 0, 17, -Math.PI / 2, -Math.PI / 2 + TAU * kiss.hold / M.HOLD); ctx.stroke(); }
      // 示範：平衡點的位置
      if (kiss.demo || (st === 'fail' && kiss.endT > 0.6)) { const [qx, qy] = rot(bx); ctx.strokeStyle = 'rgba(140,255,170,.75)'; ctx.lineWidth = 2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(qx, qy, 12 + Math.sin(time * 5) * 2, 0, 7); ctx.stroke(); ctx.setLineDash([]); label(T('平衡點', 'Balance point'), qx, qy + 26, { size: 12, color: '#9ff7b5' }); }
      // 吊環
      ctx.strokeStyle = ok && st === 'swing' ? '#79f29a' : '#fff'; ctx.lineWidth = 3.4; ctx.fillStyle = ok && st === 'swing' ? 'rgba(121,242,154,.3)' : 'rgba(255,255,255,.18)';
      ctx.beginPath(); ctx.arc(pin, 0, 9, 0, 7); ctx.fill(); ctx.stroke();
      if (st === 'ready' && !kiss.demo && !beamBest[id] && Math.abs(kiss.pin) < 1) { const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '38px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', pin + 14, 44 + t * 12); ctx.globalAlpha = 1; }
      if (st === 'swing' && !kiss.demo && Math.abs(a) > 5 * D) { const d = Math.sign(a), ax = pin + d * 50; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 8); ctx.fillStyle = ctx.strokeStyle = '#ffa04d'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(pin + d * 16, 36); ctx.lineTo(ax, 36); ctx.stroke(); arrowHead(ax, 36, d > 0 ? 0 : Math.PI, 11); ctx.globalAlpha = 1; }
      drawParts();
      label(L(P.big), x1, y1 + lv.bigR + 18, { size: 14, color: '#fff3d6' });
      label(L(P.small), x2, y2 + lv.smallR + 18, { size: 14, color: '#fff3d6' });
      if (st !== 'fail') label(L(P.scale), 0, 214, { size: 12, color: '#c6d3e0' });
      kissHud(a, ok, P);
    } else {
      const rel1 = -lv.bary, rel2 = lv.L - lv.bary, th = kiss.spin, c = Math.cos(th), s = Math.sin(th) * 0.42;
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.4; ctx.setLineDash([5, 6]);
      for (const r of [lv.bary, rel2]) { ctx.beginPath(); ctx.ellipse(bx, 0, r, r * 0.42, 0, 0, 7); ctx.stroke(); }
      ctx.setLineDash([]);
      const p1 = [bx + c * rel1, s * rel1], p2 = [bx + c * rel2, s * rel2];
      const draw1 = () => drawBody(id, 'big', p1[0], p1[1], lv.bigR, p2[0], p2[1]), draw2 = () => drawBody(id, 'small', p2[0], p2[1], lv.smallR, p1[0], p1[1]);
      const mark = () => { ctx.fillStyle = '#79f29a'; ctx.beginPath(); ctx.arc(bx, 0, 4.5, 0, 7); ctx.fill(); };
      if (Math.sin(th) < 0) { draw2(); mark(); draw1(); } else { draw1(); mark(); draw2(); }
      if (id === 'pluto') for (let i = 0; i < 3; i++) { const f = (time * 0.5 + i / 3) % 1, mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2 - f * 60; ctx.globalAlpha = 1 - f; ctx.font = `${14 + f * 8}px system-ui`; ctx.textAlign = 'center'; ctx.fillText('💗', mx + Math.sin(f * 6 + i) * 10, my); ctx.globalAlpha = 1; }
      drawParts();
      label(L(P.big), p1[0], p1[1] + lv.bigR + 16, { size: 13, color: '#fff3d6' });
      label(L(P.small), p2[0], p2[1] + lv.smallR + 16, { size: 13, color: '#fff3d6' });
      drawInset(id, lv, bx, th);
    }
  }
  /** 畫面上方：水平儀、狀態、倒數 */
  function kissHud(a, ok, P) {
    const st = kiss.stage; if (st !== 'ready' && st !== 'swing') return;
    screen();
    const w = clamp(cw - 130, 180, 320), x0 = (cw - w) / 2, top = 10;
    ctx.fillStyle = 'rgba(7,14,28,.74)'; ctx.beginPath(); ctx.roundRect(x0 - 10, top, w + 20, st === 'swing' ? 58 : 34, 12); ctx.fill();
    if (st === 'ready') { hud(kiss.demo ? T('👀 隊長示範中', '👀 Captain’s demo') : T('拖白色吊環，再按「放手」', 'Drag the white ring, then “Let go”'), cw / 2, top + 17, { size: 14, color: '#fff3d6' }); world(); return; }
    const level = ok && Math.abs(a) < M.LEVEL_OK;
    hud(level ? T('穩住……', 'Hold it…') : a < 0 ? T(`${L(P.big)}那邊往下掉！`, `${L(P.big)} side drops!`) : T(`${L(P.small)}那邊往下掉！`, `${L(P.small)} side drops!`), x0 + 2, top + 15, { size: 14, align: 'left', color: level ? '#9ff7b5' : '#ffd0a0' });
    hud(`⏱ ${Math.max(0, Math.ceil(M.TIME_LIMIT - kiss.t))}`, x0 + w - 2, top + 15, { size: 14, align: 'right', color: kiss.t > M.TIME_LIMIT - 5 ? '#ffb0b0' : '#dfe7ef' });
    const my = top + 41, mw = w - 40, mx0 = x0 + 20, lvl = clamp(a / M.TIP_FAIL, -1, 1);
    ctx.fillStyle = '#0b1626'; ctx.fillRect(mx0, my - 7, mw, 14);
    ctx.fillStyle = 'rgba(110,240,150,.4)'; ctx.fillRect(mx0 + mw / 2 - mw * 0.05, my - 7, mw * 0.1, 14);
    ctx.fillStyle = 'rgba(255,100,80,.55)'; ctx.fillRect(mx0, my - 7, mw * 0.06, 14); ctx.fillRect(mx0 + mw * 0.94, my - 7, mw * 0.06, 14);
    ctx.fillStyle = Math.abs(lvl) > 0.6 ? '#ff8a5a' : '#8ff0ff'; ctx.beginPath(); ctx.arc(mx0 + mw / 2 + lvl * mw * 0.47, my, 7.5, 0, 7); ctx.fill();
    hud(L(P.big), mx0 - 4, my, { size: 11, align: 'right', color: '#c6d3e0', weight: 700 });
    world();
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
    const t1 = T('🔍 放大看：＋是平衡點', '🔍 Zoom: + is the balance point');
    ctx.font = "800 12.5px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
    hud(t1, Math.max(cx, ctx.measureText(t1).width / 2 + 8), cy + Rs + 12, { size: 12.5, color: '#9ff7b5' });
    world();
  }

  // ---------- 版面 ----------
  function penTalk() {
    const lv = lvNow(), s = tg.s, st = tg.stage, sc = tg.scope;
    if (st === 'ready') return L(READY[lv.id]) + ((tg.fails[tg.lv] || 0) >= 2 ? T(' 黃色的<b>✏️ 勒維耶的記號</b>會告訴你真的行星在哪。', ' The yellow <b>✏️ Le Verrier’s mark</b> shows where the real planet is.') : '');
    if (st === 'fly') {
      if (tg.demo) return T('看隊長示範：行星就放在<b>勒維耶算出來的地方</b>，然後<b>放手</b>讓它自己繞太陽。天王星追上它以前被往前拉，超過以後被往後拉。', 'Watch the Captain: the planet sits <b>where Le Verrier worked out</b>, then <b>lets go</b> so it orbits by itself. Uranus is pulled forward until it catches up, then pulled back once it has passed.');
      if (M.inGap(lv, s.t)) return T('☁️ <b>雲來了</b>，這幾年沒有紀錄！照剛才的感覺繼續拉，雲散了就會對答案。', '☁️ <b>Clouds!</b> No records for these years. Keep pulling the way you were; when the clouds clear we check the answer.');
      const danger = s.dev / lv.fail, h = showHint() ? hintDir() : 'think';
      const how = { fwd: T('把行星<b>往前</b>拖（跟著橘色箭頭）。', 'Drag your planet <b>forward</b> (follow the orange arrow).'), back: T('把行星<b>往後</b>拖（跟著橘色箭頭）。', 'Drag your planet <b>back</b> (follow the orange arrow).'), in: T('把行星拖<b>近一點</b>（往太陽）！', 'Drag your planet <b>closer</b> (towards the Sun)!'), out: T('把行星拖<b>遠一點</b>！', 'Drag your planet <b>farther out</b>!'), think: T('想想看：在前面會往前拉、在後面會往後拉，<b>越近越大力</b>。', 'Think: ahead pulls forward, behind pulls back, and <b>closer pulls harder</b>.') }[h] || '';
      if (danger > 0.35) return T('天王星<b>跑太快</b>了，拉太大力！', 'Uranus is <b>running too fast</b>: you’re tugging too hard! ') + how;
      if (danger < -0.35) return T('天王星<b>落後</b>了，拉力不夠！', 'Uranus is <b>falling behind</b>: not enough pull! ') + how;
      if (s.pullNow > 0.15) return T('很好！你在天王星<b>前面</b>，把它<b>往前拉</b>（綠色），它就比時刻表快。', 'Good! You are <b>ahead</b> of Uranus, pulling it <b>forward</b> (green), so it runs ahead of the timetable.');
      if (s.pullNow < -0.15) return T('天王星超過你了！現在你在它<b>後面</b>，把它<b>往後拉</b>（紅色），它就變慢。', 'Uranus has passed you! Now you are <b>behind</b> it, pulling it <b>back</b> (red), so it slows down.');
      return T('天王星在綠色觀測區裡。<b>放手</b>的話，行星會自己繞太陽喔。', 'Uranus is in the green zone. If you <b>let go</b>, your planet orbits the Sun by itself.');
    }
    if (st === 'aim') return T('<b>算好了！</b>你的行星最後停在哪裡，就是要找的方向。把望遠鏡轉過去……', '<b>Worked out!</b> Wherever your planet ended up is where to look. Swinging the telescope round…');
    if (st === 'win') return tg.demo ? T('看到了嗎？行星放對地方以後，<b>放手讓它自己繞</b>，天王星就乖乖走在紅點上。<b>換你試試看！</b>', 'See? Once the planet is in the right place, <b>let it orbit by itself</b> and Uranus follows the red dots. <b>Your turn!</b>') : L(CLEAR[lv.id]);
    if (st === 'fail') return `${L(FAIL[tg.result])} ${L(FIX[tg.result])}${freshCard === 'galileo' ? T(' 伽利略也曾經把海王星當成星星——你拿到一張<b>卡片</b>！', ' Galileo once mistook Neptune for a star too. You got a <b>card</b>!') : ''}`;
    if (st === 'scope') {
      if (sc.stage === 'confirm') return T('你點了一顆小點……等一下，看看<b>第二天晚上</b>它在哪裡！', 'You picked a dot… wait, let’s see where it is <b>the next night</b>!');
      if (sc.note === 'onmap') return T('這顆在<b>星圖上有</b>，是一直待在那裡的星星。找星圖上<b>沒有</b>的那一顆！<b>點錯會浪費時間</b>喔。', 'This one is <b>on the star chart</b>, so it’s a star that never moves. Find the one that is <b>not</b> on the chart! <b>Wrong taps waste time</b>.');
      if (sc.note === 'star') return T('嗯……光看分不出來，每一顆都像星星。<b>伽利略</b>當年就是這樣把海王星當成星星了！打開<b>星圖</b>對照看看。', 'Hmm… you can’t tell just by looking; they all look like stars. That’s how <b>Galileo</b> mistook Neptune for a star! Open the <b>star chart</b> to compare.');
      return T('望遠鏡對準你的行星的方向了。這些小點裡，有一顆<b>不是星星</b>。<b>天亮以前</b>找到它！加勒和達雷斯特是<b>對照星圖</b>找到的；也可以<b>比較兩個晚上</b>，看哪一顆會動。', 'The telescope points where your planet is. One of these dots is <b>not a star</b>. Find it <b>before dawn</b>! Galle and d’Arrest found it by <b>checking a star chart</b>; you can also <b>compare two nights</b> to see which one moves.');
    }
    if (st === 'found') return T(`<b>找到了！</b>它第二天晚上換了位置，所以是行星，不是星星——這就是<b>海王星</b>！你的方向差 ${tg.scope.miss.toFixed(0)} 度，勒維耶當年大約差 1 度。`, `<b>Found it!</b> It moved by the next night, so it is a planet, not a star: <b>Neptune</b>! Your direction was ${tg.scope.miss.toFixed(0)}° off; Le Verrier was about 1° off.`);
    return '';
  }
  function kissTalk() {
    const P = PAIR[kiss.level], st = kiss.stage;
    if (st === 'ready') return kiss.demo ? T('看隊長示範：重的那顆離平衡點<b>比較近</b>，所以吊環要放在<b>很靠近重的那顆</b>的地方，再放手。', 'Watch the Captain: the heavier one is <b>closer</b> to the balance point, so the ring goes <b>very near the heavy one</b>. Then let go.') : L(P.ready);
    if (st === 'swing') {
      if (kiss.demo) return T('放手了！吊環剛好在平衡點，棒子<b>一動也不動</b>。', 'Let go! The ring is right on the balance point, so the bar <b>stays perfectly still</b>.');
      if (Math.abs(uNow()) <= 1 && Math.abs(kiss.b.a) < M.LEVEL_OK) return T('<b>就是這裡！</b>穩住、別動……', '<b>Right there!</b> Hold still…');
      return kiss.b.a < 0 ? T(`<b>${L(P.big)}</b>那邊往下掉了！把吊環往<b>${L(P.big)}</b>那邊挪（跟著橘色箭頭）。`, `The <b>${L(P.big)}</b> side is dropping! Move the ring towards <b>${L(P.big)}</b> (follow the orange arrow).`) : T(`<b>${L(P.small)}</b>那邊往下掉了！把吊環往<b>${L(P.small)}</b>那邊挪回來一點。`, `The <b>${L(P.small)}</b> side is dropping! Move the ring back towards <b>${L(P.small)}</b>.`);
    }
    if (st === 'fail') return `${fill(L(BEAM_FAIL[kiss.result]), P)} ${fill(L(BEAM_FIX[kiss.result]), P)}`;
    if (st === 'spin') return T('轉起來了！吊環一動也不動，因為兩顆星真的就是繞著這一點轉。', 'Round they go! The ring stays perfectly still, because this really is the point both of them circle.');
    return L(P.where);
  }
  function dexCards() {
    return `<div class="dex"><h3>${T('筆尖探案卡', 'Pen-and-paper case cards')}<span>${cards.length} / ${CARDS.length}</span></h3>
      <div class="row five">${CARDS.map((c) => { const got = cards.includes(c.id); return `<button type="button" data-card="${c.id}" class="${got ? 'got' : 'locked'}${freshCard === c.id ? ' fresh' : ''}${openCard === c.id ? ' on' : ''}" aria-pressed="${openCard === c.id}" aria-label="${got ? L(c.name) : `${T('還沒收集', 'Not collected yet')}：${L(c.how)}`}"><span class="big">${got ? c.ico : '❔'}</span><small>${c.year}</small><span>${got ? L(c.name) : L(c.how)}</span></button>`; }).join('')}</div>
      ${openCard ? `<p class="card" style="margin-top:8px">${cards.includes(openCard) ? `<b>${card(openCard).ico} ${card(openCard).year}｜${L(card(openCard).name)}</b><br>${L(card(openCard).text)}` : T(`還沒拿到。<b>${L(card(openCard).how)}</b>就會得到這張卡。`, `Not yet. <b>${L(card(openCard).how)}</b> to get this card.`)}</p>` : `<p class="dex-hint">${T('點卡片看看裡面寫什麼。', 'Tap a card to read it.')}</p>`}</div>`;
  }
  function levelRow() {
    const top = unlockedTrack(), busy = tg.stage === 'fly' || tg.stage === 'aim' || tg.stage === 'scope';
    return `<div class="levels four" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" aria-pressed="${tg.lv === i}" ${i > top || busy ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].name)}</span><i class="stars">${best[l.id] ? starStr(best[l.id]) : '☆☆☆'}</i></button>`).join('')}</div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    penKey = ''; kissKey = '';
    const focus = document.activeElement?.id;
    if (tab === 'pen') {
      const lv = lvNow(), st = tg.stage, sc = tg.scope, fails = tg.fails[tg.lv] || 0;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${penTalk()}</p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🚀 ${T('開始！', 'Start!')}</button>${tg.lv === 0 || fails >= 2 ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${st === 'fly' ? `<div class="pad${lv.radial ? ' radial' : ''}">
            <button class="pm hold" id="k-back" type="button" ${tg.demo ? 'disabled' : ''}>↻ ${T('往後', 'Back')}</button>
            <button class="pm hold" id="k-fwd" type="button" ${tg.demo ? 'disabled' : ''}>${T('往前', 'Forward')} ↺</button>
            ${lv.radial ? `<button class="pm hold" id="k-in" type="button" ${tg.demo ? 'disabled' : ''}>⬋ ${T('近一點', 'Closer')}</button><button class="pm hold" id="k-out" type="button" ${tg.demo ? 'disabled' : ''}>${T('遠一點', 'Farther')} ⬈</button>` : ''}
          </div>
          <p class="keys">${T(`在畫面上<b>拖著「？」</b>最好玩！也可以按住按鈕，或用鍵盤 ← →${lv.radial ? '、↑ ↓' : ''}。放開，行星就自己繞太陽。`, `<b>Drag the “?”</b> on the picture: it’s the most fun! You can also hold the buttons or use ← →${lv.radial ? ' and ↑ ↓' : ''}. Let go and your planet orbits by itself.`)}</p>
          <div class="meters"><div class="meter"><span>${T('神祕行星', 'Mystery planet')}</span><b id="m-dist"></b><span id="m-year" class="small"></span></div></div>` : ''}
        ${st === 'aim' ? `<button class="cta" type="button" disabled>🔭 ${T('轉動望遠鏡……', 'Turning the telescope…')}</button>` : ''}
        ${st === 'win' ? `<div class="result blue"><div class="head"><span class="big">${LEVEL_TEXT[lv.id].ico}</span><h3>${tg.demo ? T('隊長示範完畢', 'Demo complete') : T(`第 ${tg.lv + 1} 關過關！`, `Level ${tg.lv + 1} cleared!`)}${tg.newBest && !tg.demo ? `<span class="new">${T('新紀錄！', 'New best!')}</span>` : ''}<small class="stars">${starStr(tg.rating)}</small></h3></div>
            <p>${T('星星看天王星平均離紅點多近：越貼近，星星越多。', 'Stars show how closely Uranus stayed on the red dots on average.')}</p></div>
          ${tg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>` : `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[tg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[tg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次，拿更多星星', 'Play again for more stars')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">${tg.result === 'dawn' ? `🌙 ${T('再等一個晚上', 'Try another night')}` : `🔧 ${T('改好了，再試一次', 'Fixed it, try again')}`}</button>${fails >= 2 && tg.result !== 'dawn' && !tg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${st === 'scope' ? `<div class="nudge two">
            <button type="button" id="map" aria-pressed="${sc.map}" class="${sc.note === 'star' ? 'hinted' : ''}" ${sc.stage !== 'look' ? 'disabled' : ''}>🗺️ ${sc.map ? T('收起星圖', 'Hide star chart') : T('對照星圖', 'Check the star chart')}</button>
            <button type="button" id="blink" aria-pressed="${sc.blink}" ${sc.stage !== 'look' ? 'disabled' : ''}>🌙 ${sc.blink ? T('停止比較', 'Stop comparing') : T('比較兩個晚上', 'Compare two nights')}</button></div>
          <p class="card">${T(`👆 在望遠鏡畫面裡<b>點那顆不是星星的小點</b>。點錯一次，夜晚少 ${M.WRONG_COST} 秒。`, `👆 In the telescope view, <b>tap the dot that is not a star</b>. Each wrong tap costs ${M.WRONG_COST} seconds of night.`)}</p>` : ''}
        ${st === 'found' ? `<div class="result blue"><div class="head"><span class="big">🔵</span><h3>${T('你找到海王星了！', 'You found Neptune!')}${tg.newBest && !tg.demo ? `<span class="new">${T('新紀錄！', 'New best!')}</span>` : ''}<small class="stars">${starStr(tg.rating)}</small><small>${T('第一顆先用數學算出來、才看到的行星', 'The first planet worked out with maths before it was seen')}</small></h3></div>
            <ul><li>${T(`你的方向差 <b>${sc.miss.toFixed(0)} 度</b>（勒維耶大約 1 度）`, `Your direction was <b>${sc.miss.toFixed(0)}°</b> off (Le Verrier: about 1°)`)}</li>
              <li>${T('繞太陽一圈大約 <b>165 年</b>：1846 年被發現，到 2011 年才繞完第一圈', 'One trip round the Sun takes about <b>165 years</b>: found in 1846, it finished its first lap in 2011')}</li>
              <li>${T('風每小時超過 <b>2,000 公里</b>；最大的衛星<b>崔頓</b>倒著繞圈圈', 'Winds of over <b>2,000 km an hour</b>; its biggest moon, <b>Triton</b>, goes round backwards')}</li></ul></div>
          <button class="cta next" id="next" type="button">${T('下一個玩法：親一下就抓住 →', 'Next game: a kiss that holds on →')}</button>
          <button class="ghost" id="retry2" type="button">⟲ ${T('再玩一次，拿更多星星', 'Play again for more stars')}</button>` : ''}
        ${levelRow()}
        ${dexCards()}`;
      $('#go')?.addEventListener('click', () => startTrack());
      $('#demo')?.addEventListener('click', demoTrack);
      $('#retry')?.addEventListener('click', () => { if (tg.stage === 'win') { tg.tries++; resetTrack(); startTrack(); } else retryTrack(); });
      $('#retry2')?.addEventListener('click', () => { tg.tries++; resetTrack(); startTrack(); });
      $('#nextlv')?.addEventListener('click', () => selectLevel(tg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('kiss'));
      $('#map')?.addEventListener('click', toggleMap);
      $('#blink')?.addEventListener('click', toggleBlink);
      bindHold($('#k-back'), (on) => { tg.held.a = on ? -1 : tg.held.a === -1 ? 0 : tg.held.a; });
      bindHold($('#k-fwd'), (on) => { tg.held.a = on ? 1 : tg.held.a === 1 ? 0 : tg.held.a; });
      bindHold($('#k-in'), (on) => { tg.held.r = on ? -1 : tg.held.r === -1 ? 0 : tg.held.r; });
      bindHold($('#k-out'), (on) => { tg.held.r = on ? 1 : tg.held.r === 1 ? 0 : tg.held.r; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      updatePen();
    } else {
      const P = PAIR[kiss.level], lv = kiss.level, st = kiss.stage, top = unlockedPair(), busy = st === 'swing' || st === 'spin';
      const nextId = PAIR_IDS[PAIR_IDS.indexOf(lv) + 1];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${kissTalk()}</p></div>
        ${st === 'ready' && !kiss.demo ? `<div class="nudge two"><button type="button" class="hold" id="p-big">◀ ${T(`往${L(P.big)}`, `Towards ${L(P.big)}`)}</button><button type="button" class="hold" id="p-small">${T(`往${L(P.small)}`, `Towards ${L(P.small)}`)} ▶</button></div>
          <button class="cta" id="release" type="button">🖐️ ${T('放手！', 'Let go!')}</button>${kiss.fails >= 1 ? `<button class="ghost wide" id="kdemo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${st === 'ready' && kiss.demo ? `<button class="cta" type="button" disabled>👀 ${T('隊長示範中……', 'Captain’s demo…')}</button>` : ''}
        ${st === 'swing' ? `<div class="nudge two"><button type="button" class="hold" id="p-big" ${kiss.demo ? 'disabled' : ''}>◀ ${T(`往${L(P.big)}`, `Towards ${L(P.big)}`)}</button><button type="button" class="hold" id="p-small" ${kiss.demo ? 'disabled' : ''}>${T(`往${L(P.small)}`, `Towards ${L(P.small)}`)} ▶</button></div>
          <p class="keys">${T('在畫面上拖吊環，或按住按鈕、用鍵盤 ← →。讓棒子停在水平 1 秒多就成功！', 'Drag the ring on the picture, hold the buttons or use ← →. Keep the bar level for just over a second to win!')}</p>` : ''}
        ${st === 'fail' ? `<button class="cta" id="kretry" type="button">🔧 ${T('改好了，再試一次', 'Fixed it, try again')}</button><button class="ghost wide" id="kdemo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'spin' ? `<button class="cta" type="button" disabled>🌀 ${T('轉呀轉……', 'Spinning…')}</button>` : ''}
        ${st === 'done' ? `<div class="result blue"><div class="head"><span class="big">${P.ico}</span><h3>${lv === 'pluto' ? T('親一下就抓住！', 'A kiss that holds on!') : lv === 'earth' ? T('平衡點在地球裡面', 'The balance point is inside Earth') : T('平衡點在太陽外面一點點', 'Just outside the Sun')}${kiss.fresh ? `<span class="new">${T('新紀錄！', 'New best!')}</span>` : ''}<small class="stars">${kiss.demo ? '' : starStr(kiss.rating)}</small><small>${L(P.name)}</small></h3></div>
            <p>${lv === 'pluto' ? T(`冥王星和卡戎大約每 ${M.CHARON_DAYS} 天一起轉一圈，兩個都<b>一直用同一面對著對方</b>，像親了一下就黏住了。`, `Pluto and Charon go round together about every ${M.CHARON_DAYS} days, and each <b>always keeps the same face towards the other</b>, as if a kiss had stuck them together.`) : lv === 'earth' ? T('月亮也一直用同一面對著地球，可是地球自己還在轉，所以只有月亮「黏住」了。', 'The Moon also keeps the same face towards Earth, but Earth keeps spinning, so only the Moon is “stuck”.') : T('星星看你放手以後多快找到平衡。', 'Stars show how fast you found the balance after letting go.')}</p></div>
          ${nextId ? (PAIR_IDS.indexOf(nextId) <= top ? `<button class="cta next" id="go-next" type="button">${PAIR[nextId].ico} ${T(`下一對：${L(PAIR[nextId].name)} →`, `Next pair: ${L(PAIR[nextId].name)} →`)}</button>` : '') : PAIR_IDS.every((k) => beamBest[k]) ? `<p class="card">🏆 ${T('三對都找到了！地球和月亮在<b>地球裡面</b>，冥王星和卡戎在<b>外面的太空</b>，太陽和木星在<b>太陽表面外面一點點</b>。', 'All three done! Earth and Moon balance <b>inside Earth</b>, Pluto and Charon <b>out in space</b>, and the Sun and Jupiter <b>just outside the Sun</b>.')}</p>` : ''}
          <button class="ghost" id="kiss-again" type="button">⟲ ${T('再玩一次，拿更多星星', 'Play again for more stars')}</button>` : ''}
        <div class="levels three" role="group" aria-label="${T('選一對', 'Choose a pair')}">${PAIR_IDS.map((k, i) => `<button type="button" data-pair="${k}" aria-pressed="${k === lv}" ${i > top || busy ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : PAIR[k].ico}</span><span>${i + 1}. ${L(PAIR[k].name)}</span><i class="stars">${beamBest[k] ? starStr(beamBest[k]) : '☆☆☆'}</i></button>`).join('')}</div>
        <p class="card">⚖️ ${L(P.ratio)}${T('。重的那一顆離平衡點比較近。', '. The heavier one sits closer to the balance point.')}</p>
        <div class="dex"><h3>${T('找到的平衡點', 'Balance points found')}<span>${PAIR_IDS.filter((k) => beamBest[k]).length} / ${PAIR_IDS.length}</span></h3>
          <div class="row three">${PAIR_IDS.map((k) => `<div class="${beamBest[k] ? 'got' : 'locked'}${kiss.fresh && k === lv ? ' fresh' : ''}"><span class="big">${beamBest[k] ? PAIR[k].ico : '❔'}</span><span>${L(PAIR[k].name)}</span><small>${beamBest[k] ? (k === 'earth' ? T('在地球裡面', 'inside Earth') : k === 'pluto' ? T('在太空裡', 'out in space') : T('在太陽外面', 'just outside the Sun')) : '？'}</small></div>`).join('')}</div></div>`;
      panel.querySelectorAll('[data-pair]').forEach((b) => { b.onclick = () => chooseLevel(b.dataset.pair); });
      const nudgeRing = (d) => { ac(); if (kiss.stage === 'ready') { setPin(kiss.pin + d * 3); } else kiss.held = d; pop(d < 0 ? 480 : 620, 0.05); };
      bindHold($('#p-big'), (on) => { if (on) nudgeRing(-1); else kiss.held = 0; });
      bindHold($('#p-small'), (on) => { if (on) nudgeRing(1); else kiss.held = 0; });
      $('#release')?.addEventListener('click', () => release());
      $('#kdemo')?.addEventListener('click', demoBeam);
      $('#kretry')?.addEventListener('click', retryBeam);
      $('#go-next')?.addEventListener('click', () => chooseLevel(nextId));
      $('#kiss-again')?.addEventListener('click', () => chooseLevel(kiss.level));
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    if (freshCard || kiss.fresh) setTimeout(() => { freshCard = null; }, 900);
    panel.querySelectorAll('[data-card]').forEach((b) => { b.onclick = () => { openCard = openCard === b.dataset.card ? null : b.dataset.card; pop(700, 0.06); renderPanel(); }; });
    setTouch();
    const note = $('.stage-note'); if (note) note.hidden = tab === 'pen' && (tg.stage === 'scope' || tg.stage === 'fail');
  }
  function bindHold(el, set) {
    if (!el) return;
    const on = (e) => { if (el.disabled) return; ac(); e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } set(true); el.classList.add('down'); };
    const offH = () => { set(false); el.classList.remove('down'); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', offH); el.addEventListener('pointercancel', offH); el.addEventListener('lostpointercapture', offH);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); set(true); el.classList.add('down'); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); offH(); } });
  }
  let penKey = '';
  function updatePen() {
    if (tab !== 'pen') return;
    const s = tg.s, talk = $('#talk');
    const key = `${penTalk()}|${s.r.toFixed(1)}|${lang}`;
    if (key === penKey) return; penKey = key;
    if (talk && talk.innerHTML !== penTalk()) talk.innerHTML = penTalk();
    const dist = $('#m-dist');
    if (dist) {
      dist.innerHTML = T(`${s.r.toFixed(0)} <small>倍</small>`, `${s.r.toFixed(0)} <small>AU</small>`);
      $('#m-year').textContent = T(`離太陽是地球的 ${s.r.toFixed(0)} 倍遠，${Math.round(M.years(s.r))} 年繞一圈`, `${s.r.toFixed(0)}× Earth’s distance, ${Math.round(M.years(s.r))} years per orbit`);
    }
    canvas?.setAttribute('aria-label', tg.stage === 'scope' ? T('望遠鏡畫面：很多星星和一個會動的小點。', 'Telescope view: many stars and one dot that moves.') : tg.stage === 'found' ? T('海王星的特寫：飛快的白雲，還有倒著繞圈的衛星崔頓。', 'Close-up of Neptune: racing white clouds and its moon Triton circling backwards.') : T(`外太陽系俯視圖，${Math.floor(s.t)} 年：太陽、天王星、觀測的紅點和你的神祕行星。`, `Outer Solar System seen from above, year ${Math.floor(s.t)}: the Sun, Uranus, the observed red dot and your mystery planet.`));
  }
  let kissKey = '';
  function updateKiss() {
    if (tab !== 'kiss') return;
    const key = `${kissTalk()}`;
    if (key === kissKey) return; kissKey = key;
    const t = $('#talk'); if (t) t.innerHTML = kissTalk();
    canvas?.setAttribute('aria-label', T(`${L(PAIR[kiss.level].name)}用線吊起來。`, `${L(PAIR[kiss.level].name)} hanging from a string.`));
  }
  function setTouch() {
    if (!canvas) return;
    const drag = (tab === 'pen' && (tg.stage === 'ready' || tg.stage === 'fly')) || (tab === 'kiss' && (kiss.stage === 'ready' || kiss.stage === 'swing'));
    canvas.style.touchAction = drag ? 'none' : 'pan-y pinch-zoom';
  }
  function setTab(next) {
    if (tab === next) return;
    if (tg.stage === 'fly' || tg.stage === 'aim') resetTrack();
    if (kiss.stage === 'swing' || (kiss.stage === 'ready' && kiss.demo)) chooseLevel(kiss.level);
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0; kissKey = ''; penKey = '';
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
          <p class="sub">${T('天王星走得一下快、一下慢，是誰在拉它？你來當那顆看不見的行星，用引力把天王星拉到觀測的位置，再在天亮前用望遠鏡找到它！', 'Uranus keeps speeding up and slowing down. Who is tugging it? Be the unseen planet, pull Uranus onto the observed track with your gravity, then find it with a telescope before dawn!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="pen" aria-selected="${tab === 'pen'}"><span class="n">1</span><span class="t">🧲 ${T('重力拔河', 'Gravity tug-of-war')}<small>${T('拉住天王星、找到海王星', 'Steer Uranus, find Neptune')}</small></span></button>
          <button type="button" role="tab" data-tab="kiss" aria-selected="${tab === 'kiss'}"><span class="n">2</span><span class="t">💗 ${T('親一下就抓住', 'A kiss that holds on')}<small>${T('翻倒以前找到平衡點', 'Balance them before they tip')}</small></span></button>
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
    const aimPlanet = (x, y) => {
      const a = Math.atan2(-y, x), r = clamp(Math.hypot(x, y) / K, M.R_MIN, M.R_MAX);
      if (tg.stage === 'ready') { tg.s = { ...tg.s, p: a, r: lvNow().radial ? r : tg.s.r }; return; }
      tg.drag = { a, r };
    };
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e);
      if (tab === 'pen') {
        if (tg.stage === 'scope') { tapSky(x, y); return; }
        if ((tg.stage === 'ready' || tg.stage === 'fly') && !tg.demo) { ac(); drag = 'planet'; aimPlanet(x, y); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else if ((kiss.stage === 'ready' || kiss.stage === 'swing') && !kiss.demo) { ac(); drag = 'pin'; setPin(x); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
    };
    canvas.onpointermove = (e) => {
      if (!drag) return; const [x, y] = toWorld(e);
      if (drag === 'planet') aimPlanet(x, y); else setPin(x);
    };
    canvas.onpointerup = canvas.onpointercancel = () => { if (drag) pop(drag === 'pin' ? 560 : 660, 0.05); drag = null; tg.drag = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：← → 行星往後／往前（或吊環左右），↑ ↓ 遠一點／近一點，Enter 開始／放手
  const KEYS = { ArrowLeft: ['a', -1], a: ['a', -1], A: ['a', -1], ArrowRight: ['a', 1], d: ['a', 1], D: ['a', 1], ArrowUp: ['r', 1], w: ['r', 1], W: ['r', 1], ArrowDown: ['r', -1], s: ['r', -1], S: ['r', -1] };
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas, k = KEYS[e.key];
    if (t.closest && t.closest('a, summary, input, [role=tab], .switch, [data-lv], [data-card], [data-pair]')) return;
    if (tab === 'pen') {
      if (tg.stage === 'fly' && !tg.demo && k) { tg.keys[k[0]] = k[1]; e.preventDefault(); }
      else if (tg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startTrack(); e.preventDefault(); }
    } else if (k && k[0] === 'a' && (kiss.stage === 'ready' || kiss.stage === 'swing') && !kiss.demo) {
      if (kiss.stage === 'ready') setPin(kiss.pin + k[1] * 3); else kiss.held = k[1];
      e.preventDefault();
    } else if (kiss.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { release(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    const k = KEYS[e.key]; if (!k) return;
    if (tg.keys[k[0]] === k[1]) tg.keys[k[0]] = 0;
    if (k[0] === 'a' && kiss.held === k[1]) kiss.held = 0;
  });
  window.addEventListener('blur', () => { tg.keys = { a: 0, r: 0 }; tg.held = { a: 0, r: 0 }; tg.drag = null; kiss.held = 0; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * (tab === 'pen' ? 3 : 5));
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'pen') { stepTrack(dt); drawPen(); } else { stepKiss(dt); drawKiss(); }
      screen();
      if (toastT > 0) { toastT -= dt; if (toastT <= 0) { const el = $('#toast'); if (el) el.hidden = true; } }
    }
    requestAnimationFrame(frame);
  }
  tg.lv = unlockedTrack(); tg.s = M.start(tg.lv); tg.lastDot = lvNow().t0;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__penplanet = {
      tg, kiss, M, LV, best, beamBest, startTrack, demoTrack, retryTrack, selectLevel, openScope, tapNeptune, tapStar, toggleMap, toggleBlink, setTab, chooseLevel, setPin, release, demoBeam, retryBeam, hintDir,
      /** 讓電腦照真的海王星走完這一關（測試和拍圖用） */
      play(i) { if (i !== undefined) { tg.lv = i; } resetTrack(); tg.auto = true; startTrack(); },
      /** 把時間快轉 sec 秒（測試用） */
      skip(sec) { const n = Math.round(sec * 60); for (let i = 0; i < n; i++) { if (tab === 'pen') stepTrack(1 / 60); else stepKiss(1 / 60); } },
      get bary() { return baryX(); }, get cards() { return cards; }, get cam() { return cam; },
    };
  }
})();
