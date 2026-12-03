'use strict';
// 雷射假星星——推變形鏡把被空氣推歪的星星拉回來、發射雷射點假星星（幫星星戴眼鏡），
// 再讓四座望遠鏡的光在地下隧道走一樣長的路（地下合體遊戲）。規則和數字來自 laserstar-model.js。
(() => {
  const C = window.CONFIG, M = window.LaserstarModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'ao';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const mobile = () => matchMedia('(max-width: 860px)').matches;

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    double: { ico: '⭐', name: ['第一顆星', 'The first star'], short: ['第一顆星', 'First star'] },
    windy: { ico: '💨', name: ['亂流變強了', 'Stronger turbulence'], short: ['強亂流', 'Windy'] },
    galaxy: { ico: '🔦', name: ['太暗了：雷射假星星', 'Too faint: a laser star'], short: ['雷射', 'Laser'] },
    neptune: { ico: '🪐', name: ['海王星：四道雷射', 'Neptune: four lasers'], short: ['海王星', 'Neptune'] },
  };
  const READY = {
    double: ['看！目鏡裡的星星被<b>空氣推來推去</b>，糊糊的一直晃。按「開始觀測」，再<b>用手指在畫面上拖</b>，推動會變形的鏡子，把星星拉回<b>綠色圈圈</b>。', 'Look! The air keeps <b>pushing the star around</b>, so it wobbles and blurs. Press “Start”, then <b>drag on the picture</b> to push the bendy mirror and pull the star back into the <b>green ring</b>.'],
    windy: ['今晚風很大，高空的<b>亂流更強、更快</b>。手要跟得上！', 'It is windy tonight, and the <b>turbulence high up is stronger and faster</b>. Keep up!'],
    galaxy: ['這個星系<b>太暗了</b>，看不清楚它怎麼晃，鏡子就不知道往哪推。先<b>發射雷射</b>，在高空點一顆亮亮的<b>假星星</b>當參考！', 'This galaxy is <b>too faint</b> to see how it wobbles, so the mirror does not know which way to push. First <b>fire the laser</b> to light a bright <b>fake star</b> high up as a guide!'],
    neptune: ['最後一關：拍下<b>海王星</b>！要先打出<b>四道雷射</b>圍住它，再撐住 10 秒清楚的照片。2018 年甚大望遠鏡真的這樣做！', 'Last level: photograph <b>Neptune</b>! Fire <b>four lasers</b> around it first, then hold a sharp picture for 10 seconds. The VLT really did this in 2018!'],
  };
  const FAIL = {
    blur: ['<b>照片糊掉了！</b>星星跑出圈圈太久，照片上只剩一團模糊。', '<b>The photo is blurry!</b> The star spent too long outside the ring, so the picture is just a smudge.'],
    time: ['<b>天快亮了！</b>時間用完，照片還沒拍好。', '<b>Dawn is coming!</b> Time ran out before the photo was done.'],
    laser: ['<b>雷射打歪了！</b>假星星離目標太遠，它跟目標隔著不一樣的空氣，晃的方向也不一樣，鏡子就修錯了。', '<b>The laser missed!</b> The fake star is too far from the target. It shines through different air and wobbles a different way, so the mirror would fix the wrong thing.'],
  };
  const FIX = {
    blur: ['改進：星星一跑走就<b>馬上拖回來</b>，跟著它晃的方向反過來推。', 'Fix: as soon as the star drifts, <b>drag it straight back</b>, pushing against the way it wobbles.'],
    time: ['改進：一開始就<b>把星星拖進圈圈</b>，雷射也別等太久。', 'Fix: <b>drag the star into the ring</b> right away, and do not wait too long to fire.'],
    laser: ['改進：看雷射在鈉原子層上左右掃，等它<b>正好掃進黃色圈圈</b>再按發射。', 'Fix: watch the laser sweep along the sodium layer and fire <b>just as it enters the yellow ring</b>.'],
  };
  const CLEAR = {
    double: ['<b>拍到了！</b>糊糊的一顆星，清楚了才看出是<b>兩顆星</b>手牽手。望遠鏡的鏡子一修正，細節就出來了。', '<b>Got it!</b> The blurry blob turns out to be <b>two stars</b> side by side. Once the mirror corrects the light, the details appear.'],
    windy: ['<b>亂流再強也不怕！</b>真的變形鏡由電腦控制，每秒最多可以變形<b>大約一千次</b>，比手指快多了。', '<b>No turbulence can stop you!</b> The real bendy mirror is run by a computer and can change shape up to <b>about a thousand times a second</b>, much faster than a finger.'],
    galaxy: ['<b>假星星立大功！</b>雷射把大約 <b>90 公里</b>高的<b>鈉原子</b>照亮，變成一顆星。鏡子看著它晃，就知道怎麼修正旁邊的星系。', '<b>The fake star saved the day!</b> The laser lights up <b>sodium atoms</b> about <b>90 km</b> up, making a star. The mirror watches it wobble and knows how to fix the galaxy next to it.'],
    neptune: ['<b>你拍到海王星了！</b>2018 年 7 月，甚大望遠鏡用四道雷射和變形鏡，拍到<b>比哈伯太空望遠鏡還清楚</b>的海王星。接下來，到地下隧道讓四座望遠鏡合體！', '<b>You photographed Neptune!</b> In July 2018 the VLT used four lasers and its bendy mirror to take a Neptune picture <b>sharper than the Hubble Space Telescope’s</b>. Next, go underground and join the four telescopes!'],
  };
  const REC = {
    yepun: { ico: '🌟', name: ['Yepun 是金星', 'Yepun means Venus'], text: ['1999 年 3 月，智利的學生寫作文比賽，替四座望遠鏡取了馬普切語名字。Yepun 一開始被翻成「天狼星」，後來查清楚，才知道是傍晚的「金星」。弄錯了，就查清楚、改過來！', 'In March 1999, an essay contest for Chilean schoolchildren gave the four telescopes Mapuche names. Yepun was first translated as “Sirius”, but a closer look showed it means Venus, the evening star. When you get it wrong, check and fix it!'], how: ['失敗一次', 'Fail once'] },
    laser: { ico: '🔦', name: ['第一道雷射亮了', 'The first laser shines'], text: ['甚大望遠鏡「四雷射導星系統」的第一道 22 瓦雷射點亮，之後四道一起往天上打。', 'The first 22-watt laser of the VLT’s four-laser guide star system was switched on. Later all four shone into the sky together.'], how: ['過第 3 關', 'Clear level 3'] },
    neptune: { ico: '🪐', name: ['比哈伯還清楚的海王星', 'Neptune, sharper than Hubble'], text: ['歐洲南方天文台發表：甚大望遠鏡用四道雷射和變形鏡，從地面拍到比哈伯太空望遠鏡還清楚的海王星。', 'ESO announced that the VLT, using four lasers and its bendy mirror, took a picture of Neptune from the ground that was sharper than the Hubble Space Telescope’s.'], how: ['過第 4 關', 'Clear level 4'] },
    gravity: { ico: '🕳️', name: ['四座合體看黑洞', 'Four telescopes, one black hole'], text: ['GRAVITY 儀器把四座主望遠鏡的光合在一起，看著一顆叫 S2 的星星高速飛過銀河中心的超大黑洞，證實了愛因斯坦的預測。2011 年 3 月 17 日，四座主望遠鏡第一次合體。', 'The GRAVITY instrument combined the light of all four Unit Telescopes to watch a star called S2 race past the giant black hole at the centre of our galaxy, confirming Einstein’s prediction. The four Unit Telescopes were first joined on 17 March 2011.'], how: ['完成合體任務 3', 'Finish joining mission 3'] },
  };
  const SCOPE_TEXT = {
    antu: { ico: '☀️', mean: ['太陽', 'Sun'], col: '#ffd34d', rgb: '255,211,77' },
    kueyen: { ico: '🌙', mean: ['月亮', 'Moon'], col: '#8fd3ff', rgb: '143,211,255' },
    melipal: { ico: '✨', mean: ['南十字', 'S. Cross'], col: '#f39ac0', rgb: '243,154,192' },
    yepun: { ico: '🌟', mean: ['金星', 'Venus'], col: '#9fe8a8', rgb: '159,232,168' },
  };
  const NAME = (i) => M.SCOPES[i].id[0].toUpperCase() + M.SCOPES[i].id.slice(1);
  const MISSION_TEXT = {
    two: { name: ['兩座合體', 'Join two'], start: ['星光斜斜地照下來，<b>先到 Antu、晚一點才到 Kueyen</b>。推動 Kueyen 的<b>小車</b>，讓兩邊的光走一樣長的路，<b>條紋</b>就會出現！', 'Starlight arrives at a slant: it reaches <b>Antu first and Kueyen a little later</b>. Slide Kueyen’s <b>cart</b> so both beams travel the same distance, and <b>fringes</b> will appear!'], done: ['<b>合體成功！</b>兩座望遠鏡的光疊在一起，出現了亮暗相間的<b>條紋</b>。這表示光走的路一樣長。', '<b>Joined!</b> The light from two telescopes overlaps and makes bright and dark <b>fringes</b>. That means both paths are the same length.'] },
    three: { name: ['三座合體', 'Join three'], start: ['這次星星在<b>另一邊</b>，光先到 Melipal！把 Kueyen 和 Melipal 的小車都調好。', 'This time the star is on the <b>other side</b>, so the light reaches Melipal first! Set the carts for both Kueyen and Melipal.'], done: ['<b>三座合體！</b>合在一起的望遠鏡越多、距離越遠，看到的細節就越清楚。', '<b>Three joined!</b> The more telescopes you join, and the farther apart they are, the finer the detail you can see.'] },
    four: { name: ['四座全合體', 'Join all four'], start: ['最後一個任務：<b>四座全合體</b>，看銀河中心！<b>地球在轉</b>，星星會慢慢移動。鎖住的小車電腦會自己跟，還沒鎖住的要你追！', 'Last mission: <b>join all four</b> and look at the centre of the galaxy! <b>The Earth is turning</b>, so the star slowly moves. Locked carts are moved by the computer; the others you must chase!'], done: ['<b>四座全合體！</b>就像一座最遠 <b>130 公尺</b>寬的望遠鏡。你看到了：星星繞著<b>銀河中心的黑洞</b>飛！', '<b>All four joined!</b> It is like a telescope up to <b>130 metres</b> across. Look: stars racing around the <b>black hole at the centre of our galaxy</b>!'] },
  };
  const QUIZ = [
    { q: ['甚大望遠鏡一面 8.2 公尺的主鏡，大約有多重？', 'About how heavy is one 8.2-metre VLT main mirror?'],
      a: [['🐕 一隻大狗那麼重', '🐕 As heavy as a big dog'], ['🐘 差不多 4 隻大象（大約 23 公噸）', '🐘 About 4 elephants (about 23 tonnes)'], ['🐋 100 隻藍鯨', '🐋 100 blue whales']],
      ok: 1, why: [['太輕了！那面鏡子比一輛大卡車還重。', 'Far too light! That mirror is heavier than a big truck.'], ['沒錯！鏡子大約 23 公噸，可是只有 17.5 公分厚。背後有 150 個推桿像小手一樣，隨時把它扶成對的形狀。', 'Right! The mirror weighs about 23 tonnes but is only 17.5 cm thick. 150 pushers behind it act like little hands, keeping it in exactly the right shape.'], ['太重了！100 隻藍鯨的望遠鏡，山都會被壓垮。', 'Far too heavy! A telescope weighing 100 blue whales would squash the mountain.']] },
    { q: ['四座望遠鏡用智利原住民的馬普切語取名字。Antu 是什麼意思？', 'The four telescopes have names in the Mapuche language of Chile. What does Antu mean?'],
      a: [['🌙 月亮', '🌙 The Moon'], ['🌟 金星', '🌟 Venus'], ['☀️ 太陽', '☀️ The Sun']],
      ok: 2, why: [['月亮是 Kueyen 喔。', 'The Moon is Kueyen.'], ['金星是 Yepun 喔（一開始還被翻成天狼星呢）。', 'Venus is Yepun (it was first translated as Sirius!).'], ['對！Antu 太陽、Kueyen 月亮、Melipal 南十字、Yepun 金星。名字是智利學生寫作文比賽選出來的。', 'Yes! Antu the Sun, Kueyen the Moon, Melipal the Southern Cross and Yepun Venus. The names came from an essay contest for Chilean schoolchildren.']] },
    { q: ['地下隧道的小車，為什麼要把每一道光的路調成一樣長？', 'Why do the carts in the tunnel make every beam’s path the same length?'],
      a: [['🤝 光要同時到，才能疊出條紋，合成一座大望遠鏡', '🤝 The light must arrive together to make fringes and act like one big telescope'], ['🔥 讓光變熱', '🔥 To warm the light up'], ['🎨 讓光變顏色', '🎨 To change the light’s colour']],
      ok: 0, why: [['就是這樣！差一點點都不行，所以真的小車要對到比頭髮還細很多。', 'Exactly! Even a tiny difference ruins it, so the real carts must be set far more finely than a hair.'], ['光不會因為走得遠就變熱喔。', 'Light does not get hotter by travelling farther.'], ['顏色不會變。重點是讓光同時到達。', 'The colour stays the same. The point is for the light to arrive together.']] },
  ];

  // ---------- 狀態 ----------
  let records = load('kidsci-laserstar-records', []).filter((k) => REC[k]);
  let best = load('kidsci-laserstar-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let missionsDone = load('kidsci-laserstar-missions', []).filter((k) => M.MISSIONS.some((m) => m.id === k));
  let quizDone = !!load('kidsci-laserstar-quiz', false);
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => best[i] > 0);
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared().length ? Math.max(...cleared()) + 1 : 0);
  const ob = { lv: 0, s: null, stage: 'ready', seed: 1, demo: false, auto: false, result: null, tries: 1, fails: 0, endT: 0, since: 9, shot: null, keys: { x: 0, y: 0 }, drag: null, corr: { x: 0, y: 0 }, bl: 1, fresh: null, showRec: null, stars: 0, newBest: false, acc: 0, flash: 0, tick: 0, buzz: 0, preT: 0 };
  const hints = {};
  const uf = { m: 0, t: 0, carts: [], locked: [], hold: [], sel: 1, stage: 'play', idle: 0, drag: null, held: 0, keys: 0, q: 0, picked: null, wrong: null, flash: 0, revealT: 0, fresh: null };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); save('kidsci-laserstar-records', records);
    return true;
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
  let narrow = false;
  const VIEW = { ao: { x0: -320, x1: 320, y0: -300, y1: 300 }, join: { x0: -388, x1: 388, y0: -330, y1: 226 } };
  const view = { ...VIEW.ao };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 380;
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
  /** 螢幕座標的字（HUD 用）。 */
  function slabel(text, px, py, opt = {}) { label(text, wx(px), wy(py), opt); }
  /** 飄出來的字：一樣的字合併（重新飄一次），不一樣的字往下錯開，不會疊在一起。 */
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    for (const el of [...box.children]) if (el.textContent === text) el.remove();
    const el = document.createElement('span');
    const n = box.children.length;
    el.textContent = text; el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y) + n * 40, 70, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  const STARS = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(0.5, 1.6), w: rnd(6.28) }));
  function starfield(alpha, ymax = 1) {
    screen();
    for (const s of STARS) { if (s.y > ymax) continue; ctx.globalAlpha = alpha * (0.4 + 0.6 * Math.abs(Math.sin(time * 1.6 + s.w))); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * cw, s.y * ch, s.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; world();
  }

  // ---------- 粒子：彩帶、火花 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; } else if (p.kind === 'spark') { p.vx *= 1 - dt * 2.5; p.vy *= 1 - dt * 2.5; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else { ctx.fillStyle = `rgba(${p.col || '255,214,120'},${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.5 + a), 0, 7); ctx.fill(); }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 80; i++) { const a = rnd(-Math.PI, 0), v = rnd(90, 300); puff(x + rnd(-40, 40), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function sparks(x, y, col = '255,200,90', n = 26) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 180); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3.5), rnd(0.3, 0.8), col); } }

  // ---------- 畫天體（目鏡、照片、側面圖都用這個） ----------
  /** blur 0＝清楚、1＝完全糊掉；twinkle：要不要加會閃的斑點（照片上不要）。 */
  function drawTarget(g, id, x, y, k = 1, blur = 0, alpha = 1, twinkle = false) {
    g.save(); g.translate(x, y); g.globalAlpha *= alpha;
    if (blur > 0.02) {
      const base = id === 'neptune' ? 24 : id === 'galaxy' ? 30 : id === 'windy' ? 22 : 13;
      const r = base * k * (1 + blur * 1.5), col = id === 'neptune' ? '110,160,255' : id === 'galaxy' ? '210,190,255' : id === 'laser' ? '255,190,80' : '230,240,255';
      const strength = (id === 'galaxy' ? 0.42 : 0.9) * (1 - blur * 0.35);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, `rgba(${col},${strength * blur})`); gr.addColorStop(0.45, `rgba(${col},${strength * 0.45 * blur})`); gr.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
      if (twinkle) { g.fillStyle = `rgba(${col},${0.8 * blur})`; for (let i = 0; i < 6; i++) { const a = rnd(6.28), d = rnd(r * 0.55); g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, rnd(1, 2.6) * k, 0, 7); g.fill(); } }
    }
    const c = 1 - blur;
    if (c > 0.02) {
      g.globalAlpha *= c;
      const star = (px, py, r, col) => { const gr = g.createRadialGradient(px, py, 0, px, py, r * 3.2); gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(px, py, r * 3.2, 0, 7); g.fill(); };
      if (id === 'double') { star(-8 * k, 0, 2.8 * k, 'rgba(150,200,255,.9)'); star(8 * k, 1 * k, 2.4 * k, 'rgba(255,200,110,.9)'); }
      else if (id === 'windy') { for (const [px, py, r] of [[0, 0, 2.6], [-12, -6, 1.8], [10, -10, 2], [14, 7, 1.6], [-7, 12, 1.9], [-16, 4, 1.4], [4, 15, 1.5]]) star(px * k, py * k, r * k, 'rgba(200,225,255,.9)'); }
      else if (id === 'galaxy') {
        g.rotate(-0.45);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30 * k); gr.addColorStop(0, 'rgba(255,245,220,.95)'); gr.addColorStop(0.25, 'rgba(220,200,255,.55)'); gr.addColorStop(1, 'rgba(160,140,255,0)');
        g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 30 * k, 13 * k, 0, 0, 7); g.fill();
        g.strokeStyle = 'rgba(200,190,255,.6)'; g.lineWidth = 2.2 * k;
        for (const d of [0, Math.PI]) { g.beginPath(); for (let a = 0; a < 3.4; a += 0.2) { const r = (5 + a * 7) * k; g.lineTo(Math.cos(a + d) * r, Math.sin(a + d) * r * 0.45); } g.stroke(); }
      } else if (id === 'neptune') {
        const r = 20 * k, gr = g.createRadialGradient(-6 * k, -6 * k, 2, 0, 0, r); gr.addColorStop(0, '#9cc8ff'); gr.addColorStop(0.7, '#3d6fd6'); gr.addColorStop(1, '#1f3d8a');
        g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
        g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip();
        g.strokeStyle = 'rgba(190,220,255,.35)'; g.lineWidth = 2 * k; for (const yy of [-9, -2, 6, 12]) { g.beginPath(); g.moveTo(-r, yy * k); g.quadraticCurveTo(0, yy * k + 3 * k, r, yy * k); g.stroke(); }
        g.fillStyle = 'rgba(20,35,90,.75)'; g.beginPath(); g.ellipse(-5 * k, 3 * k, 5 * k, 3 * k, 0, 0, 7); g.fill();
        g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(6 * k, -8 * k, 5 * k, 1.4 * k, -0.2, 0, 7); g.fill(); g.beginPath(); g.ellipse(-3 * k, 10 * k, 4 * k, 1.1 * k, 0.1, 0, 7); g.fill();
        g.restore();
      } else if (id === 'laser') star(0, 0, 2.6 * k, 'rgba(255,190,80,.95)');
    }
    g.restore();
  }

  // ---------- 玩法一：幫星星戴眼鏡 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(ob.lv);
  const EYE_R = 230, DOME_Y = 226;
  // 側面圖的高度：畫布很矮（iPhone SE）時，天體和鈉層往下移，不要被上面的關卡名稱蓋住
  let TARGET_Y = -200, SODIUM_Y = -128;
  function sideLayout() { TARGET_Y = Math.max(-200, wy(70)); SODIUM_Y = TARGET_Y + 72; }
  // 雷射假星星在目鏡裡的位置（跟著目標一起晃）
  const laserSpots = (lv) => (lv.lasers === 4 ? [[-72, -66], [72, -66], [-72, 66], [72, 66]] : lv.lasers ? [[70, -56]] : []);
  const PH = 240, photo = document.createElement('canvas'); photo.width = photo.height = PH;
  const pg = photo.getContext('2d');
  function clearPhoto() { pg.globalCompositeOperation = 'source-over'; pg.fillStyle = '#03050d'; pg.fillRect(0, 0, PH, PH); }
  function resetObs() {
    ob.seed = 1 + Math.floor(Math.random() * 1e6);
    Object.assign(ob, { s: M.startObs(ob.lv, ob.seed), stage: 'ready', result: null, endT: 0, since: 9, shot: null, demo: false, auto: false, corr: { x: 0, y: 0 }, bl: 1, drag: null, acc: 0, flash: 0, tick: 0, buzz: 0, preT: 0, stars: 0, newBest: false });
    ob.keys = { x: 0, y: 0 }; parts.length = 0; placed.length = 0; clearPhoto(); stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || ob.stage === 'fly' || !M.LEVELS[i]) return;
    ac(); ob.lv = i; ob.tries = 1; ob.showRec = null; resetObs(); pop(560, 0.1); renderPanel();
  }
  function startObs(demo = false) {
    if (ob.stage === 'fly') return;
    ac(); if (ob.stage !== 'ready') resetObs();
    ob.demo = !!demo; ob.stage = 'fly'; ob.showRec = null; ob.fresh = null;
    tone('sine', 300, 760, 0.35, 0.1); renderPanel();
    if (mobile()) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (ob.stage === 'fly') return; ob.tries++; resetObs(); startObs(); }
  function demo() { if (ob.stage === 'fly') return; resetObs(); startObs(true); }
  /** 按下發射雷射。 */
  function fire() {
    const s = ob.s, lv = lvNow();
    if (ob.stage !== 'fly' || s.phase !== 'laser' || ob.shot) return;
    ac();
    const x = M.laserX(s.t, s.shots, lv);
    ob.shot = { t: 0, x, k: s.shots, hit: M.laserHit(x, s.shots, lv) };
    ob.since = 0;
    tone('sawtooth', 1500, 380, 0.4, 0.07); burst('highpass', 4000, 1500, 0.3, 0.08);
    renderPanel();
  }
  const placed = []; // 已經點亮的雷射位置（鈉層上的 x）
  function finish(r) {
    const lv = lvNow(); ob.result = r; ob.endT = 0; stopRoar(); ob.drag = null;
    if (r === 'ok') {
      ob.stage = 'clear'; ob.stars = M.starsFor(ob.s, lv);
      confetti(0, -80); ding(); setTimeout(() => ding(), 240); tone('triangle', 520, 1040, 0.5, 0.1, 0.1);
      if (!ob.demo) {
        if ((best[ob.lv] || 0) < ob.stars) { ob.newBest = true; best[ob.lv] = ob.stars; save('kidsci-laserstar-stars', best); }
        if (lv.id === 'galaxy' && unlock('laser')) ob.fresh = 'laser';
        if (lv.id === 'neptune' && unlock('neptune')) ob.fresh = 'neptune';
      }
    } else {
      ob.stage = 'fail'; ob.fails++;
      if (!ob.demo) { hints[ob.lv] = true; if (unlock('yepun')) ob.fresh = 'yepun'; }
      tone('sawtooth', 300, 90, 0.6, 0.12); burst('lowpass', 600, 80, 0.7, 0.3);
      if (!reduce) shake = 0.35;
      try { if (!reduce) navigator.vibrate?.([90, 50, 90]); } catch { /* 沒有震動也沒關係 */ }
      if (r === 'laser') floatText(T('打歪了！', 'Missed!'), 0, 40);
    }
    renderPanel();
  }
  /** 長時間曝光的照片：每 1/30 秒疊一層。清楚的時候疊在正中間，糊掉的時候疊在星星跑去的地方，就會拖出一條模糊。 */
  let stampN = 0;
  function stampPhoto(off, isSharp, dt, lv) {
    if (++stampN % 4) return;
    const a = Math.min(0.35, (dt * 4 * 3) / lv.need), c = PH / 2;
    if (isSharp) drawTarget(pg, lv.id, c + off.x * 0.15, c + off.y * 0.15, 2.6, 0, a);
    else drawTarget(pg, lv.id, c + off.x * 1.1, c + off.y * 1.1, 2.6, 1, a * 0.8);
  }
  function stepAO(dt) {
    stepParts(dt);
    ob.flash = Math.max(0, ob.flash - dt * 2);
    const lv = lvNow();
    if (ob.stage === 'ready') { ob.preT += dt; return; }
    if (ob.stage !== 'fly') { ob.endT += dt; return; }
    let s = ob.s;
    // 發射中的雷射：光往上跑 0.55 秒，到了才知道有沒有打中
    if (ob.shot) {
      ob.shot.t += dt;
      if (ob.shot.t >= 0.55) {
        const sh = ob.shot; ob.shot = null;
        if (!sh.hit) { placed.push({ x: sh.x, bad: true }); finish('laser'); return; }
        placed.push({ x: sh.x }); s = { ...s, shots: s.shots + 1 };
        ding(); sparks(sh.x, SODIUM_Y, '255,190,80', 30);
        floatText(T(`✨ 假星星 ${s.shots}/${lv.lasers}`, `✨ Fake star ${s.shots}/${lv.lasers}`), sh.x, SODIUM_Y + 40);
        if (s.shots >= lv.lasers) { s = { ...s, phase: 'expose' }; ob.flash = 1; tone('sine', 400, 900, 0.5, 0.1, 0.15); }
        ob.s = s; renderPanel();
      }
    }
    ob.since += dt;
    if ((ob.demo || ob.auto) && s.phase === 'laser' && !ob.shot && M.autopilot(s, lv, ob.since).fire) fire();
    ob.acc += dt;
    while (ob.acc >= DT && ob.stage === 'fly') {
      ob.acc -= DT;
      s = ob.s;
      if (s.phase === 'expose') {
        if (ob.demo || ob.auto) { const want = M.autopilot(s, lv).corr; ob.corr.x += (want.x - ob.corr.x) * Math.min(1, DT * 16); ob.corr.y += (want.y - ob.corr.y) * Math.min(1, DT * 16); }
        else if (ob.keys.x || ob.keys.y) { ob.corr.x += ob.keys.x * 150 * DT; ob.corr.y += ob.keys.y * 150 * DT; }
        ob.corr.x = clamp(ob.corr.x, -260, 260); ob.corr.y = clamp(ob.corr.y, -260, 260);
      }
      const before = s;
      ob.s = s = M.stepObs(s, ob.corr, DT, lv);
      if (s.phase === 'expose') {
        const off = M.offset(s.t, ob.corr, lv, s.ph), ok = M.sharp(off, lv);
        stampPhoto(off, ok, DT, lv);
        if (Math.floor(s.sharp) > Math.floor(before.sharp)) pop(880 + Math.floor(s.sharp) * 60, 0.07);
        if (Math.floor(s.smear * 2) > Math.floor(before.smear * 2)) tone('square', 150, 110, 0.12, 0.05);
      }
      if (Math.ceil(lv.time - s.t) <= 5 && Math.ceil(lv.time - s.t) < Math.ceil(lv.time - before.t)) tone('sine', 1200, 1200, 0.08, 0.06);
      const end = M.checkObs(s, lv);
      if (end) { finish(end); break; }
    }
    if (ob.stage === 'fly' && ob.s.phase === 'expose') {
      const off = M.offset(ob.s.t, ob.corr, lv, ob.s.ph), d = Math.hypot(off.x, off.y);
      const want = d <= lv.R ? 0 : clamp(0.35 + (d - lv.R) / (lv.R * 1.6), 0.35, 1);
      ob.bl += (want - ob.bl) * Math.min(1, dt * 12);
    }
    updateAO();
  }
  function eyepieceBg(lv) {
    screen(); ctx.fillStyle = '#060a18'; ctx.fillRect(0, 0, cw, ch); world();
    // 望遠鏡筒的邊
    ctx.fillStyle = '#1a2236'; ctx.beginPath(); ctx.arc(0, 0, EYE_R + 16, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, EYE_R, 0, 7); ctx.clip();
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, EYE_R); g.addColorStop(0, '#0d1533'); g.addColorStop(1, '#03050d'); ctx.fillStyle = g; ctx.fillRect(-EYE_R, -EYE_R, EYE_R * 2, EYE_R * 2);
    for (const st of STARS) { if (st.x > 0.9) continue; const x = (st.x - 0.45) * 2 * EYE_R, y = (st.y - 0.5) * 2 * EYE_R; ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(time * 2 + st.w)); ctx.fillStyle = '#cfe0ff'; ctx.beginPath(); ctx.arc(x, y, st.r * 0.9, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    // 會流動的空氣（亂流）：一團一團透明的熱空氣飄過
    const n = 9, sp = 26 * lv.spd;
    for (let i = 0; i < n; i++) {
      const x = ((i * 137 + time * sp * (1 + (i % 3) * 0.4)) % 640) - 320, y = -200 + i * 48 + Math.sin(time * 0.7 + i) * 12;
      ctx.fillStyle = `rgba(${i % 2 ? '120,170,255' : '255,180,140'},${0.035 + 0.02 * lv.spd})`; ctx.beginPath(); ctx.ellipse(x, y, 90, 26, Math.sin(i) * 0.4, 0, 7); ctx.fill();
    }
  }
  function drawEye() {
    const lv = lvNow(), s = ob.s, flying = ob.stage === 'fly' && s.phase === 'expose';
    eyepieceBg(lv);
    const t = ob.stage === 'ready' ? ob.preT : s.t;
    const off = M.offset(t, ob.stage === 'ready' ? { x: 0, y: 0 } : ob.corr, lv, s.ph);
    const isSharp = M.sharp(off, lv) && ob.stage !== 'ready';
    const done = ob.stage === 'clear';
    const blur = done ? 0 : ob.stage === 'ready' ? 0.85 : ob.bl;
    // 目標圈
    const ok = isSharp && (flying || done);
    ctx.setLineDash([9, 7]); ctx.lineWidth = ok ? 4 : 2.5; ctx.strokeStyle = ok ? '#6dff9c' : 'rgba(140,240,170,.8)';
    ctx.beginPath(); ctx.arc(0, 0, lv.R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    if (ok) { ctx.fillStyle = 'rgba(90,230,140,.12)'; ctx.beginPath(); ctx.arc(0, 0, lv.R, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(140,240,170,.45)'; ctx.lineWidth = 1.5;
    for (const [a, b] of [[[0, -lv.R - 6], [0, -lv.R - 18]], [[0, lv.R + 6], [0, lv.R + 18]], [[-lv.R - 6, 0], [-lv.R - 18, 0]], [[lv.R + 6, 0], [lv.R + 18, 0]]]) { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); }
    // 雷射假星星（只有雷射關卡，點亮之後才看得到）
    const spots = laserSpots(lv), lit = lv.lasers && (s.phase === 'expose' || done) ? spots.length : 0;
    for (let i = 0; i < spots.length; i++) {
      const [lx, ly] = spots[i];
      ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(255,200,90,.5)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(lx, ly, 16, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      if (i < lit) drawTarget(ctx, 'laser', lx + (done ? 0 : off.x), ly + (done ? 0 : off.y), 1.4, done ? 0 : blur, 1, !done);
    }
    // 目標本身（暗的星系在沒有修正時幾乎看不到）
    const dim = lv.id === 'galaxy' && !isSharp && !done ? 0.55 : 1;
    drawTarget(ctx, lv.id, done ? 0 : off.x, done ? 0 : off.y, lv.id === 'neptune' ? 1.5 : 2, blur, dim, true);
    // 提示：往圈圈拖的箭頭
    const showArrow = flying && !isSharp && !ob.demo && (hints[ob.lv] || (ob.lv === 0 && ob.s.eT < 6));
    if (showArrow) {
      const d = Math.hypot(off.x, off.y), ux = -off.x / d, uy = -off.y / d, k = 0.5 + 0.5 * Math.sin(time * 6);
      const x0 = off.x + ux * 26, y0 = off.y + uy * 26, x1 = off.x + ux * Math.max(30, d - lv.R + 6), y1 = off.y + uy * Math.max(30, d - lv.R + 6);
      ctx.strokeStyle = `rgba(255,214,110,${0.6 + 0.4 * k})`; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - ux * 14 + uy * 9, y1 - uy * 14 - ux * 9); ctx.moveTo(x1, y1); ctx.lineTo(x1 - ux * 14 - uy * 9, y1 - uy * 14 + ux * 9); ctx.stroke();
      label(T('👆 拖回來', '👆 Drag back'), off.x + ux * 20, off.y - 34, { size: 13, color: '#ffe3a1' });
    }
    ctx.restore(); // 目鏡的 clip
    if (ob.flash > 0) { ctx.fillStyle = `rgba(255,220,150,${ob.flash * 0.35})`; ctx.beginPath(); ctx.arc(0, 0, EYE_R, 0, 7); ctx.fill(); }
    drawParts();
    hudAO(off, isSharp);
    if (ob.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🔭 開始觀測」', 'Press “🔭 Start”'), 0, 150, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (done || (ob.stage === 'fail' && ob.result !== 'laser')) photoCard();
  }
  /** 鏡子的小圖：一格一格的小推桿，跟著修正量高低起伏。 */
  function mirrorWidget(px, py, r) {
    screen();
    ctx.fillStyle = 'rgba(7,14,28,.75)'; ctx.beginPath(); ctx.arc(px, py, r + 6, 0, 7); ctx.fill();
    const g = ctx.createRadialGradient(px - r * 0.3, py - r * 0.3, 2, px, py, r); g.addColorStop(0, '#e9eef5'); g.addColorStop(1, '#7c8796');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill();
    const c = ob.corr, n = 7, act = ob.stage === 'fly' && ob.s.phase === 'expose';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const dx = (i - 3) / 3, dy = (j - 3) / 3; if (dx * dx + dy * dy > 1.05) continue;
      const h = clamp((dx * c.x + dy * c.y) / 120 + (act ? 0.18 * Math.sin(time * 23 + i * 1.7 + j * 2.3) * Math.min(1, ob.bl + 0.3) : 0), -1, 1);
      ctx.fillStyle = h > 0 ? `rgba(255,${150 - h * 60},60,${0.35 + 0.6 * h})` : `rgba(70,140,255,${0.35 - 0.6 * h})`;
      ctx.beginPath(); ctx.arc(px + dx * r * 0.78, py + dy * r * 0.78, r * 0.085 * (1 + Math.abs(h) * 0.6), 0, 7); ctx.fill();
    }
    world();
    slabel(T('變形鏡', 'Bendy mirror'), px, py + r + 14, { size: narrow ? 10.5 : 12, color: '#d7e6f5' });
  }
  function bar(x, y, w, h, frac, col, text) {
    screen();
    ctx.fillStyle = 'rgba(7,14,28,.8)'; ctx.beginPath(); ctx.roundRect(x - 3, y - 3, w + 6, h + 6, 8); ctx.fill();
    ctx.fillStyle = '#0b1626'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, Math.max(0.01, w * clamp(frac, 0, 1)), h, 6); ctx.fill();
    ctx.font = `800 ${narrow ? 11 : 12.5}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(8,20,36,.9)'; ctx.strokeText(text, x + 6, y + h / 2 + 0.5); ctx.fillStyle = '#fff'; ctx.fillText(text, x + 6, y + h / 2 + 0.5);
    world();
  }
  function hudAO(off, isSharp) {
    const lv = lvNow(), s = ob.s;
    slabel(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${ob.lv + 1} 關：`, `Level ${ob.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, cw / 2, 16, { size: narrow ? 13 : 15 });
    if (ob.stage === 'fly' || ob.stage === 'fail') slabel(`⏱ ${Math.max(0, Math.ceil(lv.time - s.t))} ${T('秒', 's')}`, cw / 2, 36, { size: narrow ? 12 : 13.5, color: lv.time - s.t < 6 ? '#ff9a8a' : '#ffd9a8' });
    // 照片（長時間曝光，一直累積）
    const ps = clamp(Math.min(cw, ch) * 0.2, 50, 104), px = 10, py = 50;
    screen();
    ctx.fillStyle = '#f4efe3'; ctx.fillRect(px - 4, py - 4, ps + 8, ps + 20);
    ctx.drawImage(photo, px, py, ps, ps);
    world();
    slabel(T('📷 照片', '📷 Photo'), px + ps / 2, py + ps + 8, { size: narrow ? 10 : 11, color: '#2a2016', outline: 'rgba(244,239,227,.9)' });
    mirrorWidget(cw - clamp(ch * 0.09, 20, 42) - 14, ch - 54 - clamp(ch * 0.09, 20, 42), clamp(ch * 0.09, 20, 42));
    // 下面兩條：清楚、糊掉
    const y = ch - 24, w = (cw - 30) / 2;
    bar(10, y, w, 16, s.sharp / lv.need, '#5be28a', `✅ ${T('清楚', 'Sharp')} ${s.sharp.toFixed(1)}/${lv.need}`);
    bar(20 + w, y, w, 16, s.smear / lv.smear, s.smear / lv.smear > 0.66 ? '#ff6b5a' : '#ffb45c', `💨 ${T('糊掉', 'Blurry')} ${s.smear.toFixed(1)}/${lv.smear}`);
    if (ob.stage === 'fly' && s.phase === 'expose') slabel(isSharp ? T('清楚！撐住！', 'Sharp! Hold it!') : T('跑掉了！', 'It slipped!'), cw / 2, ch - 42, { size: narrow ? 13 : 15, color: isSharp ? '#8dffb0' : '#ffb19f' });
  }
  /** 結束時把照片放大給大家看。 */
  function photoCard() {
    const lv = lvNow(), ok = ob.stage === 'clear', k = Math.min(1, ob.endT * 2.5), size = Math.min(cw * 0.52, ch * 0.52) * (0.6 + 0.4 * k);
    screen();
    const x = cw / 2 - size / 2, y = ch / 2 - size / 2 - 6;
    ctx.save(); ctx.translate(cw / 2, ch / 2); ctx.rotate((ok ? -0.04 : 0.05) * k); ctx.translate(-cw / 2, -ch / 2);
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x + 6, y + 8, size + 12, size + 40);
    ctx.fillStyle = '#f7f2e6'; ctx.fillRect(x - 6, y - 6, size + 12, size + 40);
    ctx.drawImage(photo, x, y, size, size);
    if (ok) { ctx.globalCompositeOperation = 'lighter'; ctx.save(); ctx.translate(x + size / 2, y + size / 2); drawTarget(ctx, lv.id, 0, 0, (size / PH) * 2.6, 0, 0.3); ctx.restore(); ctx.globalCompositeOperation = 'source-over'; }
    ctx.font = `800 ${Math.round(size * 0.1)}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#2a2016'; ctx.fillText(ok ? `${'★'.repeat(ob.stars)}${'☆'.repeat(3 - ob.stars)}` : ob.result === 'time' ? T('⏰ 沒拍完', '⏰ Unfinished') : T('糊掉了', 'Blurry'), x + size / 2, y + size + 17);
    if (!ok) { ctx.strokeStyle = 'rgba(220,50,40,.85)'; ctx.lineWidth = Math.max(3, size * 0.03); ctx.strokeRect(x + size * 0.18, y + size * 0.36, size * 0.64, size * 0.24); ctx.fillStyle = 'rgba(220,50,40,.9)'; ctx.font = `900 ${Math.round(size * 0.12)}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; ctx.fillText(ob.result === 'time' ? T('時間到', 'TIME UP') : T('失敗', 'FAILED'), x + size / 2, y + size * 0.48); }
    ctx.restore(); world();
  }
  /** 側面圖：雷射從圓頂打到 90 公里高的鈉原子層。 */
  function drawSide() {
    sideLayout();
    const lv = lvNow(), s = ob.s, targets = M.laserTargets(lv);
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#03040f'); g.addColorStop(0.6, '#0b1640'); g.addColorStop(1, '#2a2a5a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    starfield(0.8, 0.5);
    // 要看的天體
    drawTarget(ctx, lv.id, 0, TARGET_Y, 1.1, 0.5, 0.9, true);
    label(lv.id === 'neptune' ? T('海王星', 'Neptune') : T('暗暗的星系', 'Faint galaxy'), 46, TARGET_Y, { size: 12.5, color: '#d9d2ff', align: 'left' });
    // 鈉原子層
    const sg = ctx.createLinearGradient(0, SODIUM_Y - 14, 0, SODIUM_Y + 14); sg.addColorStop(0, 'rgba(255,170,60,0)'); sg.addColorStop(0.5, `rgba(255,170,60,${0.28 + 0.06 * Math.sin(time * 2)})`); sg.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = sg; ctx.fillRect(-2000, SODIUM_Y - 14, 4000, 28);
    label(T(`鈉原子層・約 ${M.SODIUM_KM} 公里高`, `Sodium layer · about ${M.SODIUM_KM} km up`), -300, SODIUM_Y - 26, { size: narrow ? 11 : 12.5, color: '#ffcf8a', align: 'left' });
    // 從天體到望遠鏡的看線
    ctx.setLineDash([4, 8]); ctx.strokeStyle = 'rgba(200,210,255,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, TARGET_Y + 26); ctx.lineTo(0, DOME_Y - 10); ctx.stroke(); ctx.setLineDash([]);
    // 亂流層
    for (let k = 0; k < 3; k++) { ctx.strokeStyle = `rgba(150,190,255,${0.18 - k * 0.04})`; ctx.lineWidth = 6; ctx.beginPath(); for (let x = -340; x <= 340; x += 12) ctx.lineTo(x, 120 + k * 16 + 6 * Math.sin(x * 0.03 + time * (1.5 + k) * lv.spd)); ctx.stroke(); }
    label(T('亂流（離地幾公里）', 'Turbulence (a few km up)'), -300, 104, { size: narrow ? 11 : 12, color: '#b9d2ff', align: 'left' });
    // 山和圓頂
    ctx.fillStyle = '#2b2236'; ctx.beginPath(); ctx.moveTo(-400, 320); ctx.lineTo(-400, 268); ctx.quadraticCurveTo(-160, 250, -60, DOME_Y + 14); ctx.lineTo(60, DOME_Y + 14); ctx.quadraticCurveTo(160, 250, 400, 262); ctx.lineTo(400, 320); ctx.fill();
    ctx.fillStyle = '#c9cfd8'; ctx.beginPath(); ctx.moveTo(-34, DOME_Y + 14); ctx.lineTo(-34, DOME_Y); ctx.arc(0, DOME_Y, 34, Math.PI, 0); ctx.lineTo(34, DOME_Y + 14); ctx.fill();
    ctx.fillStyle = '#3a4150'; ctx.fillRect(-6, DOME_Y - 34, 12, 30);
    // 目標點（每一道雷射要打的地方）
    const hint = hints[ob.lv] || ob.demo;
    targets.forEach((tx, k) => {
      const done = k < s.shots, cur = k === s.shots && ob.stage === 'fly';
      const aligned = cur && !ob.shot && M.laserHit(M.laserX(s.t, k, lv), k, lv);
      ctx.setLineDash(done ? [] : [6, 5]); ctx.lineWidth = cur ? 3 : 2;
      ctx.strokeStyle = done ? 'rgba(255,200,90,.5)' : cur ? (aligned && hint ? '#6dff9c' : '#ffd34d') : 'rgba(255,211,77,.4)';
      ctx.beginPath(); ctx.ellipse(tx, SODIUM_Y, lv.tol, 14, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      if (cur && hint) { ctx.fillStyle = aligned ? 'rgba(90,230,140,.25)' : 'rgba(255,211,77,.12)'; ctx.beginPath(); ctx.ellipse(tx, SODIUM_Y, lv.tol, 14, 0, 0, 7); ctx.fill(); }
    });
    // 已經點亮的雷射
    for (const p of placed) {
      ctx.strokeStyle = p.bad ? 'rgba(255,110,90,.55)' : 'rgba(255,190,80,.45)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, DOME_Y - 30); ctx.lineTo(p.x, SODIUM_Y); ctx.stroke();
      drawTarget(ctx, 'laser', p.x, SODIUM_Y, 1.6, 0, 1);
      if (p.bad) { ctx.strokeStyle = '#ff5a4a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(p.x - 14, SODIUM_Y - 14); ctx.lineTo(p.x + 14, SODIUM_Y + 14); ctx.moveTo(p.x + 14, SODIUM_Y - 14); ctx.lineTo(p.x - 14, SODIUM_Y + 14); ctx.stroke(); }
    }
    // 正在掃的雷射
    if (ob.stage === 'fly' && s.phase === 'laser') {
      const x = ob.shot ? ob.shot.x : M.laserX(s.t, s.shots, lv);
      for (const [w, a] of [[10, 0.12], [4, ob.shot ? 0.9 : 0.45 + 0.15 * Math.sin(time * 20)]]) { ctx.strokeStyle = `rgba(255,190,80,${a})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, DOME_Y - 30); ctx.lineTo(x, SODIUM_Y); ctx.stroke(); }
      if (ob.shot) { const u = Math.min(1, ob.shot.t / 0.55); ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(mix(0, x, u), mix(DOME_Y - 30, SODIUM_Y, u), 7, 0, 7); ctx.fill(); }
      else { ctx.fillStyle = 'rgba(255,214,120,.9)'; ctx.beginPath(); ctx.arc(x, SODIUM_Y, 5, 0, 7); ctx.fill(); }
      if (hint && !ob.shot && M.laserHit(x, s.shots, lv)) label(T('現在！', 'Now!'), targets[s.shots], SODIUM_Y + 36, { size: 17, color: '#8dffb0' });
    }
    drawParts();
    const lvl = lvNow();
    slabel(`${LEVEL_TEXT[lvl.id].ico} ${T(`第 ${ob.lv + 1} 關：`, `Level ${ob.lv + 1}: `)}${L(LEVEL_TEXT[lvl.id].name)}`, cw / 2, 16, { size: narrow ? 13 : 15 });
    slabel(`⏱ ${Math.max(0, Math.ceil(lvl.time - s.t))} ${T('秒', 's')}　🔦 ${s.shots}/${lvl.lasers}`, cw / 2, 36, { size: narrow ? 12 : 13.5, color: '#ffd9a8' });
    if (ob.stage === 'fly' && !ob.shot) slabel(T('👆 雷射掃進黃圈時，按發射！', '👆 Fire as the laser sweeps into the yellow ring!'), cw / 2, ch - 18, { size: narrow ? 12 : 14, color: '#fff3d6' });
  }
  const sideView = () => { const s = ob.s, lv = lvNow(); return lv.lasers > 0 && ((ob.stage === 'fly' && s.phase === 'laser') || (ob.stage === 'fail' && ob.result === 'laser')); };
  function drawAO() { if (sideView()) drawSide(); else drawEye(); }

  // ---------- 玩法二：地下合體遊戲 ----------
  const misNow = () => M.mission(uf.m);
  const active = (i) => misNow().scopes.includes(i);
  function startMission(i) {
    uf.m = i; uf.t = 0; uf.stage = 'play'; uf.idle = 0; uf.flash = 0; uf.revealT = 0; uf.fresh = null; uf.q = 0; uf.picked = null; uf.wrong = null;
    const m = misNow();
    uf.carts = M.SCOPES.map((_, k) => {
      if (k === 0) return M.REF_CART;
      if (!m.scopes.includes(k)) return M.CART_MAX - 20;
      const tgt = M.targetCart(k, M.REF_CART, m, 0);
      let c; let guard = 0;
      do { c = rnd(M.CART_MIN + 10, M.CART_MAX - 10); } while (Math.abs(c - tgt) < 70 && guard++ < 50);
      return c;
    });
    uf.locked = M.SCOPES.map((_, k) => k === 0);
    uf.hold = M.SCOPES.map(() => 0);
    uf.sel = m.scopes.find((k) => k > 0);
  }
  function selectMission(i) {
    if (i > missionsDone.length || !M.MISSIONS[i]) return;
    ac(); startMission(i); pop(560, 0.1); renderPanel();
  }
  function selectScope(k) { if (!active(k) || k === 0 || uf.locked[k] || uf.stage !== 'play') return; uf.sel = k; pop(640, 0.06); renderPanel(); }
  function moveCart(k, d) { if (uf.stage !== 'play' || uf.locked[k] || k === 0) return; uf.carts[k] = clamp(uf.carts[k] + d, M.CART_MIN, M.CART_MAX); uf.idle = 0; }
  function lockScope(k) {
    const m = misNow();
    uf.locked[k] = true; uf.carts[k] = M.targetCart(k, M.REF_CART, m, uf.t); uf.flash = 1;
    ding(); setTimeout(() => pop(1320, 0.08), 180);
    sparks(uf.carts[k], M.ROW_Y[k], SCOPE_TEXT[M.SCOPES[k].id].rgb, 30);
    floatText(`${SCOPE_TEXT[M.SCOPES[k].id].ico} ${NAME(k)} ${T('合體！', 'joined!')}`, uf.carts[k], M.ROW_Y[k] - 40);
    const left = m.scopes.filter((i) => !uf.locked[i]);
    if (!left.length) missionDone(); else uf.sel = left[0];
    renderPanel();
  }
  function missionDone() {
    const m = misNow();
    uf.stage = 'done'; uf.revealT = 0;
    if (!missionsDone.includes(m.id)) { missionsDone.push(m.id); save('kidsci-laserstar-missions', missionsDone); }
    confetti(0, -200); tone('triangle', 520, 1040, 0.5, 0.1, 0.1);
    if (m.id === 'four') { if (unlock('gravity')) uf.fresh = 'gravity'; boom(0.3); uf.stage = quizDone ? 'badge' : 'quiz'; }
  }
  function answer(i) {
    const Q = QUIZ[uf.q]; if (uf.picked === Q.ok) return;
    ac(); uf.picked = i;
    if (i === Q.ok) { ding(); uf.wrong = null; } else { uf.wrong = i; tone('square', 220, 160, 0.18, 0.08); }
    renderPanel();
  }
  function nextQuestion() {
    if (uf.q < QUIZ.length - 1) { uf.q++; uf.picked = null; uf.wrong = null; pop(600, 0.08); }
    else { uf.stage = 'badge'; quizDone = true; save('kidsci-laserstar-quiz', true); confetti(0, -200); ding(); }
    renderPanel();
  }
  function stepJoin(dt) {
    stepParts(dt);
    uf.flash = Math.max(0, uf.flash - dt * 1.5);
    const m = misNow();
    uf.t += dt; uf.revealT += dt;
    for (const k of m.scopes) if (uf.locked[k] && k > 0) uf.carts[k] = M.targetCart(k, M.REF_CART, m, uf.t);
    if (uf.stage !== 'play') return;
    uf.idle += dt;
    const dir = clamp(uf.held + uf.keys, -1, 1);
    if (dir) moveCart(uf.sel, dir * 42 * dt);
    for (const k of m.scopes) {
      if (k === 0 || uf.locked[k]) continue;
      const d = M.opd(k, uf.carts[k], M.REF_CART, m, uf.t);
      if (Math.abs(d) <= M.LOCK) { uf.hold[k] += dt; if (uf.hold[k] >= M.LOCK_HOLD) lockScope(k); } else uf.hold[k] = 0;
    }
    updateJoin();
  }
  /** 沿著一條折線走到第 u 格的位置。 */
  function along(pts, u) {
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], l = Math.hypot(x1 - x0, y1 - y0); if (u <= l) return [mix(x0, x1, u / l), mix(y0, y1, u / l)]; u -= l; }
    return null;
  }
  const pathPts = (k) => { const x = M.SCOPES[k].x, y = M.ROW_Y[k], c = uf.carts[k]; return [[x, M.GROUND + 10], [x, y - 8], [c - 14, y - 8], [c - 14, y + 8], [M.LAB_X, y + 8]]; };
  function drawJoin() {
    const m = misNow(), th = (M.deg(m, uf.t) * Math.PI) / 180;
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, sy(M.GROUND)); g.addColorStop(0, '#03040f'); g.addColorStop(1, '#1d2a5c');
    ctx.fillStyle = '#21160f'; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, Math.max(0, sy(M.GROUND)));
    world();
    starfield(0.7, clamp(sy(M.GROUND) / ch, 0, 1) * 0.95);
    // 星星和斜斜照下來的光（波前）
    const starX = clamp(-Math.tan(th) * 200, -190, 150), starY = -296;
    drawTarget(ctx, 'double', starX, starY, 0.9, 0.2, 1);
    ctx.save(); ctx.beginPath(); ctx.rect(-600, -340, 1200, M.GROUND + 340); ctx.clip();
    const dx = Math.sin(th), dy = Math.cos(th), px = Math.cos(th), py = -Math.sin(th);
    ctx.strokeStyle = 'rgba(255,240,190,.28)'; ctx.lineWidth = 2;
    for (let k = -4; k < 12; k++) { const c = ((time * 60) % 50) + k * 50, ox = starX + dx * c, oy = starY + dy * c; ctx.beginPath(); ctx.moveTo(ox - px * 900, oy - py * 900); ctx.lineTo(ox + px * 900, oy + py * 900); ctx.stroke(); }
    ctx.restore();
    // 地面和四座圓頂
    ctx.fillStyle = '#a7845a'; ctx.fillRect(-700, M.GROUND, 1400, 22);
    ctx.fillStyle = '#4a3527'; ctx.fillRect(-700, M.GROUND + 22, 1400, 400);
    ctx.fillStyle = '#6b5a4c'; ctx.fillRect(-400, -92, 800, 300);
    M.SCOPES.forEach((p, k) => {
      const on = active(k), S = SCOPE_TEXT[p.id];
      ctx.globalAlpha = on ? 1 : 0.4;
      ctx.fillStyle = '#d7dce4'; ctx.beginPath(); ctx.moveTo(p.x - 30, M.GROUND); ctx.lineTo(p.x - 30, M.GROUND - 14); ctx.arc(p.x, M.GROUND - 14, 30, Math.PI, 0); ctx.lineTo(p.x + 30, M.GROUND); ctx.fill();
      ctx.fillStyle = '#2b3140'; ctx.fillRect(p.x - 5, M.GROUND - 44, 10, 30);
      ctx.globalAlpha = 1;
      label(cam.s < 0.75 ? `${S.ico}${NAME(k)}` : `${S.ico} ${NAME(k)}`, p.x, M.GROUND - 58 - (cam.s < 0.75 && k % 2 ? 22 : 0), { size: cam.s < 0.75 ? 11 : 12.5, color: on ? S.col : '#7d8796' });
    });
    // 隧道裡的軌道、光、小車
    M.SCOPES.forEach((p, k) => {
      const y = M.ROW_Y[k], on = active(k), S = SCOPE_TEXT[p.id];
      ctx.strokeStyle = on ? 'rgba(220,220,230,.35)' : 'rgba(220,220,230,.12)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-300, y + 22); ctx.lineTo(380, y + 22); ctx.stroke();
      if (!on) return;
      const pts = pathPts(k), lockd = uf.locked[k];
      ctx.strokeStyle = `rgba(${S.rgb},${lockd ? 0.85 : 0.5})`; ctx.lineWidth = lockd ? 3.5 : 2.5;
      ctx.beginPath(); pts.forEach(([x, yy], i) => (i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy))); ctx.stroke();
      // 光的小點：從同一道波前出發，一起往前跑；路一樣長，到實驗室時就排得整整齊齊
      let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      const sp = 70, ph = (time * 150 - M.skyDelay(k, m, uf.t)) % sp;
      ctx.fillStyle = `rgba(${S.rgb},.95)`;
      for (let u = (ph + sp) % sp; u < len; u += sp) { const q = along(pts, u); if (q) { ctx.beginPath(); ctx.arc(q[0], q[1], 4.5, 0, 7); ctx.fill(); } }
      // 小車
      const c = uf.carts[k], sel = k === uf.sel && uf.stage === 'play' && !lockd;
      ctx.fillStyle = k === 0 ? '#8b95a6' : lockd ? '#3fbf6f' : '#c77d3a';
      ctx.beginPath(); ctx.roundRect(c - 16, y - 16, 40, 32, 6); ctx.fill();
      ctx.fillStyle = '#e9eef5'; ctx.fillRect(c - 16, y - 13, 5, 26);
      ctx.fillStyle = '#1b1f27'; for (const wx2 of [c - 8, c + 16]) { ctx.beginPath(); ctx.arc(wx2, y + 18, 5, 0, 7); ctx.fill(); }
      if (sel) { ctx.strokeStyle = `rgba(255,255,255,${0.55 + 0.45 * Math.sin(time * 6)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(c - 21, y - 21, 50, 42, 9); ctx.stroke(); }
      if (lockd) label(k === 0 ? T('基準', 'Ref') : '🔒', c + 4, y - 26, { size: 11, color: '#c9ffd9' });
    });
    // 實驗室：光在這裡合在一起；每一排有一個到達錶（太早到在左邊、太晚到在右邊、正中間就對了）
    ctx.fillStyle = '#26303d'; ctx.beginPath(); ctx.roundRect(-386, -96, 110, 306, 10); ctx.fill();
    ctx.strokeStyle = `rgba(255,240,200,${0.25 + 0.6 * uf.flash})`; ctx.lineWidth = 2; ctx.stroke();
    M.SCOPES.forEach((p, k) => {
      const y = M.ROW_Y[k], S = SCOPE_TEXT[p.id], c = uf.carts[k], lockd = uf.locked[k], sel = k === uf.sel && uf.stage === 'play' && !lockd;
      if (!active(k)) return;
      if (k === 0) { label(`${S.ico} ${T('基準', 'Ref')}`, -331, y, { size: 11, color: S.col }); return; }
      {
        const d = M.opd(k, c, M.REF_CART, m, uf.t), gx = -331, gw = 42;
        ctx.fillStyle = 'rgba(7,14,28,.75)'; ctx.beginPath(); ctx.roundRect(gx - gw - 8, y - 12, gw * 2 + 16, 24, 10); ctx.fill();
        ctx.fillStyle = 'rgba(90,230,140,.35)'; ctx.fillRect(gx - (M.LOCK / 80) * gw, y - 9, (2 * M.LOCK / 80) * gw, 18);
        ctx.strokeStyle = '#8dffb0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, y - 10); ctx.lineTo(gx, y + 10); ctx.stroke();
        const mk = gx + clamp(d / 80, -1, 1) * gw;
        ctx.fillStyle = lockd ? '#5be28a' : S.col; ctx.beginPath(); ctx.arc(mk, y, 7, 0, 7); ctx.fill();
        if (sel && Math.abs(d) > M.LOCK && (uf.idle > 6 || uf.m > 0 || missionsDone.length)) {
          const right = d < 0; // 太早到＝路太短，小車往右推
          label(right ? T('多走一點 ▶', 'Longer ▶') : T('◀ 少走一點', '◀ Shorter'), c + 4 + (right ? 52 : -52), y - 30, { size: 12, color: '#ffe3a1' });
        }
      }
    });
    label(T('⏱ 光到達', '⏱ Arrival'), -331, -82, { size: 11, color: '#d7e6f5' });
    label('🐇', -368, M.ROW_Y[0] + 28, { size: 12 }); label('🐢', -294, M.ROW_Y[0] + 28, { size: 12 });
    label(T('🔬 實驗室', '🔬 Lab'), -331, 198, { size: 11, color: '#d7e6f5' });
    // 合體畫面：條紋和看到的影像
    joinScreen(m);
    drawParts();
    slabel(`🚇 ${T(`任務 ${uf.m + 1}：`, `Mission ${uf.m + 1}: `)}${L(MISSION_TEXT[m.id].name)}`, cw / 2, 16, { size: narrow ? 13 : 15 });
    if (m.rate && uf.stage === 'play') slabel(T('🌍 地球在轉，星星慢慢移動', '🌍 The Earth turns; the star drifts'), cw / 2, 36, { size: narrow ? 11 : 12.5, color: '#ffd9a8' });
    if (uf.stage !== 'play' && m.id === 'four') blackHole();
  }
  function joinScreen(m) {
    const bx = -384, by = -318, bw = 134, bh = 112;
    ctx.fillStyle = 'rgba(5,8,18,.9)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(148,223,225,.5)'; ctx.lineWidth = 2; ctx.stroke();
    // 條紋：還沒鎖住的那座跟 Antu 疊在一起的樣子
    const k = uf.sel, d = uf.stage === 'play' && !uf.locked[k] ? M.opd(k, uf.carts[k], M.REF_CART, m, uf.t) : 0;
    const v = uf.stage === 'play' ? M.fringe(d) : 1, fy = by + bh - 34;
    for (let i = 0; i < 24; i++) { const x = bx + 8 + i * ((bw - 16) / 24), b = 0.5 + 0.5 * v * Math.cos(i * 1.3 + d * 0.5 + time * 3 * (1 - v)); ctx.fillStyle = `rgba(255,236,190,${0.12 + 0.8 * b * (0.25 + 0.75 * v)})`; ctx.fillRect(x, fy, (bw - 16) / 24 + 0.5, 26); }
    // 影像：合體的越多越清楚
    const n = m.scopes.filter((i) => uf.locked[i]).length, sh = M.sharpness(uf.stage === 'play' ? n : 4);
    const cx = bx + bw / 2, cy = by + 52;
    ctx.save(); ctx.beginPath(); ctx.rect(bx + 4, by + 24, bw - 8, bh - 62); ctx.clip();
    for (const [ox, oy, r] of [[-24, -4, 1], [12, 8, 0.8], [28, -8, 0.7], [-6, 12, 0.6]]) drawTarget(ctx, 'double', cx + ox, cy + oy, 0.45 * r + 0.25, 1 - sh, 1);
    ctx.restore();
    label(v > 0.35 && uf.stage === 'play' ? T('條紋出來了！', 'Fringes!') : T('合體畫面', 'View'), cx, by + 13, { size: cam.s < 0.75 ? 10.5 : 11.5, color: v > 0.35 ? '#8dffb0' : '#cfe3f1' });
  }
  /** 四座合體之後：銀河中心的黑洞和繞著它飛的星星（示意）。 */
  function blackHole() {
    const k = Math.min(1, uf.revealT * 1.5), w = 500 * (0.7 + 0.3 * k), h = 250 * (0.7 + 0.3 * k), x = -w / 2 + 40, y = -95;
    ctx.globalAlpha = k;
    ctx.fillStyle = 'rgba(3,4,12,.94)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
    ctx.strokeStyle = '#f4c26f'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.roundRect(x + 3, y + 3, w - 6, h - 6, 14); ctx.clip();
    const cx = x + w / 2, cy = y + h / 2 + 14;
    const gl = ctx.createRadialGradient(cx, cy, 2, cx, cy, 40); gl.addColorStop(0, 'rgba(0,0,0,1)'); gl.addColorStop(0.35, 'rgba(0,0,0,1)'); gl.addColorStop(0.5, 'rgba(255,170,80,.6)'); gl.addColorStop(1, 'rgba(255,120,60,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, cy, 40, 0, 7); ctx.fill();
    const orbits = [[92, 38, 0.25, 0.9, 'rgba(150,200,255,.95)'], [62, 44, -0.6, 1.4, 'rgba(255,220,150,.95)'], [118, 30, 0.12, 0.6, 'rgba(255,255,255,.9)'], [46, 26, 1.8, 2.1, 'rgba(255,160,200,.9)']];
    orbits.forEach(([a, b, rot, spd, col], i) => {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(a * 0.55, 0, a, b, 0, 0, 7); ctx.stroke();
      const ang = time * spd + i * 2, px = a * 0.55 + Math.cos(ang) * a, py = Math.sin(ang) * b;
      const gr = ctx.createRadialGradient(px, py, 0, px, py, 9); gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(px, py, 9, 0, 7); ctx.fill();
      if (i === 0) { ctx.restore(); label('S2', cx + Math.cos(rot) * px - Math.sin(rot) * py + 16, cy + Math.sin(rot) * px + Math.cos(rot) * py - 14, { size: 12, color: '#cfe3ff' }); return; }
      ctx.restore();
    });
    ctx.restore();
    label(T('🕳️ 銀河中心的黑洞（示意圖）', '🕳️ Our galaxy’s central black hole'), cx, y + 22, { size: narrow ? 13 : 15, color: '#ffe7b0' });
    ctx.globalAlpha = 1;
  }

  // ---------- 版面 ----------
  function aoTalk() {
    const lv = lvNow(), s = ob.s;
    if (ob.stage === 'ready') return L(READY[lv.id]) + (hints[ob.lv] ? T(' 畫面上的<b>黃色箭頭</b>會幫你。', ' The <b>yellow arrows</b> on the picture will help.') : '');
    if (ob.stage === 'clear') return ob.demo ? T('看到了嗎？<b>星星往哪邊跑，鏡子就往反方向推</b>，一直跟著修正。<b>換你試試看！</b>', 'See? <b>Whichever way the star slips, the mirror pushes the other way</b>, correcting all the time. <b>Your turn!</b>') : L(CLEAR[lv.id]);
    if (ob.stage === 'fail') return `${L(FAIL[ob.result])} ${L(FIX[ob.result])}${ob.fresh === 'yepun' ? T(' 科學家也會弄錯再改正，你拿到一張<b>紀錄卡</b>！', ' Scientists get things wrong and fix them too. You got a <b>record card</b>!') : ''}`;
    if (s.phase === 'laser') {
      if (ob.shot) return T('雷射光往上衝……', 'The laser beam races upward…');
      if (ob.demo) return T('看隊長：等雷射<b>正好掃進黃圈</b>，馬上發射！', 'Watch the Captain: wait until the laser <b>sweeps right into the yellow ring</b>, then fire!');
      return T(`雷射在鈉原子層上左右掃。等它<b>掃進黃色圈圈</b>，按<b>🔦 發射</b>！還要 ${lv.lasers - s.shots} 道。`, `The laser sweeps along the sodium layer. When it <b>enters the yellow ring</b>, press <b>🔦 Fire</b>! ${lv.lasers - s.shots} to go.`);
    }
    if (ob.demo) return T('看隊長：星星往哪裡跑，鏡子就<b>往反方向推</b>。真的變形鏡由電腦控制，每秒最多可以變形<b>一千次</b>！', 'Watch the Captain: whichever way the star runs, the mirror <b>pushes the other way</b>. The real bendy mirror is computer-controlled and can reshape up to <b>a thousand times a second</b>!');
    const off = M.offset(s.t, ob.corr, lv, s.ph);
    if (M.sharp(off, lv)) return lv.lasers ? T('<b>清楚了！</b>你看著<b>雷射假星星</b>修正，旁邊暗暗的天體也一起變清楚了。撐住！', '<b>Sharp!</b> You correct using the <b>laser star</b>, and the faint object beside it sharpens too. Hold it!') : T('<b>清楚了！</b>照片正在累積，撐住！', '<b>Sharp!</b> The photo is building up. Hold it!');
    if (s.smear > lv.smear * 0.66) return T('<b>快糊掉了！</b>快把星星拖回圈圈！', '<b>Almost blurry!</b> Drag the star back into the ring!');
    if (s.eT < 2.5 && ob.lv === 0) return T('<b>用手指在畫面上拖</b>，推變形鏡，把星星拉進綠色圈圈！', '<b>Drag on the picture</b> to push the bendy mirror and pull the star into the green ring!');
    return T('星星被空氣推走了！<b>拖回圈圈</b>。', 'The air pushed the star away! <b>Drag it back into the ring.</b>');
  }
  function joinTalk() {
    const m = misNow(), MT = MISSION_TEXT[m.id];
    if (uf.stage === 'quiz') {
      const Q = QUIZ[uf.q];
      if (uf.picked === Q.ok) return L(Q.why[Q.ok]);
      if (uf.wrong !== null) return L(Q.why[uf.wrong]);
      return uf.q === 0 ? `${L(MT.done)} ${T('最後來答三題。', 'Now three questions.')}` : T('下一題！', 'Next question!');
    }
    if (uf.stage === 'badge') return T('<b>你是合體工程師了！</b>四座望遠鏡、一個超級大眼睛。智利的天空又乾又晴，最適合看星星。', '<b>You are a joining engineer!</b> Four telescopes, one giant eye. Chile’s dry, clear sky is one of the best places to watch the stars.');
    if (uf.stage === 'done') return L(MT.done);
    const k = uf.sel, d = M.opd(k, uf.carts[k], M.REF_CART, m, uf.t), nm = NAME(k);
    if (M.fringe(d) > 0.35) return T(`<b>條紋出來了！</b>${nm} 的小車再慢慢推，停在綠色那一格。`, `<b>Fringes!</b> Nudge ${nm}’s cart slowly and stop on the green mark.`);
    if (uf.idle < 3 && uf.t < 4) return L(MT.start);
    return d < 0 ? T(`${nm} 的光<b>太早到</b>了。小車<b>往右推</b>，讓它多走一點路。`, `${nm}’s light arrives <b>too early</b>. <b>Push the cart right</b> so it travels a bit farther.`) : T(`${nm} 的光<b>太晚到</b>了。小車<b>往左拉</b>，讓它少走一點路。`, `${nm}’s light arrives <b>too late</b>. <b>Pull the cart left</b> so it travels a bit less.`);
  }
  function dexHtml() {
    const fresh = tab === 'ao' ? ob.fresh : uf.fresh;
    return `<div class="dex"><h3>${T('真實事件紀錄卡', 'Real-event record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id), d = r.date.split('-'); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${fresh === r.id ? ' fresh' : ''}${ob.showRec === r.id ? ' on' : ''}" aria-pressed="${ob.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${d[0]}${d[1] ? `/${+d[1]}` : ''}${d[2] ? `/${+d[2]}` : ''}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${ob.showRec ? `<p class="fact">${REC[ob.showRec].ico} ${records.includes(ob.showRec) ? L(REC[ob.showRec].text) : T(`還沒拿到。${L(REC[ob.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[ob.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starStr = (n) => `${'★'.repeat(n)}${'☆'.repeat(3 - n)}`;
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'ao') {
      const lv = lvNow(), top = unlockedLevel(), st = ob.stage, s = ob.s;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🔭 ${T('開始觀測！', 'Start observing!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'fly' && s.phase === 'laser' ? `<button class="cta fire" id="fire" type="button" ${ob.demo || ob.shot ? 'disabled' : ''}>🔦 ${T(`發射雷射！（${s.shots + 1}/${lv.lasers}）`, `Fire the laser! (${s.shots + 1}/${lv.lasers})`)}</button>
          <p class="keys">${T('鍵盤：空白鍵或 Enter 發射', 'Keyboard: Space or Enter to fire')}</p>` : ''}
        ${st === 'fly' && s.phase === 'expose' ? `<p class="howto"><span class="big">👆</span><span>${ob.demo ? T('隊長正在示範：鏡子一直跟著亂流變形。', 'The Captain is showing you: the mirror keeps reshaping against the turbulence.') : T('<b>在畫面上拖動</b>推變形鏡，把星星留在綠色圈圈裡。', '<b>Drag on the picture</b> to push the bendy mirror and keep the star in the green ring.')}</span></p>
          <p class="keys">${T('鍵盤：方向鍵或 WASD 推鏡子', 'Keyboard: arrow keys or WASD push the mirror')}</p>` : ''}
        ${st === 'clear' ? `<div class="result"><div class="head"><span class="big">📸</span><h3>${ob.demo ? T('隊長拍到了！', 'The Captain got it!') : T('照片拍好了！', 'Photo taken!')}<small class="stars">${'★'.repeat(ob.stars)}<i>${'★'.repeat(3 - ob.stars)}</i>${ob.newBest && !ob.demo ? ` <span class="new">${T('新紀錄！', 'New best!')}</span>` : ''}</small></h3></div>
            <p class="real">${T(`糊掉 ${ob.s.smear.toFixed(1)} 秒（越少星星越多）`, `Blurry for ${ob.s.smear.toFixed(1)} s (less blur, more stars)`)}</p></div>
          ${ob.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : ob.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[ob.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[ob.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再拍一次', 'Shoot again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：地下合體遊戲 →', 'Next: the underground joining game →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再拍一次', 'Shoot again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔧 ${T('改好了，再觀測一次', 'Fixed it, observe again')}</button>${ob.fails >= 1 && !ob.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" aria-pressed="${ob.lv === i}" ${i > top || st === 'fly' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><span class="st">${best[i] ? starStr(best[i]) : ''}</span></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startObs());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#fire')?.addEventListener('click', fire);
      $('#nextlv')?.addEventListener('click', () => selectLevel(ob.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('join'));
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      aoKey = ''; updateAO();
    } else {
      const m = misNow(), st = uf.stage, Q = QUIZ[uf.q];
      const lockedN = m.scopes.filter((i) => uf.locked[i]).length;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${joinTalk()}</p></div>
        ${st === 'play' ? `<div class="scopes" role="group" aria-label="${T('選一座望遠鏡的小車', 'Pick a telescope’s cart')}">${M.SCOPES.map((p, k) => { const S = SCOPE_TEXT[p.id], on = active(k), lk = uf.locked[k] && on; return `<button type="button" data-scope="${k}" class="${lk ? 'lock' : ''}" aria-pressed="${uf.sel === k && !lk}" ${!on || lk ? 'disabled' : ''}><span class="big">${S.ico}</span>${NAME(k)}<small>${k === 0 && on ? T('基準', 'reference') : lk ? T('🔒 合體了', '🔒 joined') : on ? L(S.mean) : T('休息中', 'resting')}</small></button>`; }).join('')}</div>
          <div class="pad"><button class="pm" id="pull" type="button">◀ ${T('少走一點', 'Shorter')}</button><button class="pm" id="push" type="button">${T('多走一點', 'Longer')} ▶</button></div>
          <p class="legend">${T('⏱ 實驗室的到達錶：🐇 光太早到、🐢 光太晚到，停在中間綠色那格就對了。也可以在畫面上左右拖小車。', '⏱ The arrival meters in the lab: 🐇 light too early, 🐢 too late. Stop on the green middle mark. You can also drag a cart left and right on the picture.')}</p>
          <p class="keys">${T('鍵盤：← → 移動小車、↑ ↓ 換一台', 'Keyboard: ← → move the cart, ↑ ↓ switch cart')}</p>` : ''}
        ${st === 'done' && m.id !== 'four' ? `<div class="result"><div class="head"><span class="big">🤝</span><h3>${T(`${lockedN} 座合體成功！`, `${lockedN} telescopes joined!`)}<small>${L(MT2(m))}</small></h3></div></div>
          <button class="cta next" id="nextm" type="button">${T(`下一個任務：${L(MISSION_TEXT[M.MISSIONS[uf.m + 1].id].name)} →`, `Next mission: ${L(MISSION_TEXT[M.MISSIONS[uf.m + 1].id].name)} →`)}</button><button class="ghost" id="again" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        ${st === 'quiz' || st === 'badge' ? `<div class="result"><div class="head"><span class="big">🕳️</span><h3>${T('四座全合體！', 'All four joined!')}<small>${T('像一座最遠 130 公尺寬的望遠鏡', 'Like a telescope up to 130 metres across')}</small></h3></div>
          <p class="real">🔭 ${T('真的甚大望遠鏡用 GRAVITY 儀器這樣合體，看著 S2 星星繞著銀河中心的黑洞飛。', 'The real VLT joins its telescopes like this with the GRAVITY instrument to watch the star S2 fly around the black hole at the centre of our galaxy.')}</p></div>` : ''}
        ${st === 'quiz' ? `<fieldset class="quiz"><legend><i>${uf.q + 1}</i>${L(Q.q)}</legend>${Q.a.map((a, i) => `<button type="button" data-ans="${i}" class="${uf.picked === i ? (i === Q.ok ? 'right' : 'wrong') : uf.wrong !== null && i === uf.wrong ? 'wrong' : ''}" ${uf.picked === Q.ok ? 'disabled' : ''}>${L(a)}</button>`).join('')}</fieldset>
          ${uf.picked === Q.ok ? `<button class="cta next" id="nextq" type="button">${uf.q < QUIZ.length - 1 ? T('下一題 →', 'Next question →') : T('完成！ →', 'Finish! →')}</button>` : ''}` : ''}
        ${st === 'badge' ? `<div class="badge"><span class="big">🏅</span><span><b>${T('合體工程師', 'Joining engineer')}</b><span>${T('三個任務和三題都完成了！', 'All three missions and questions done!')}</span></span></div><button class="ghost" id="again" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">${M.MISSIONS.map((mm, i) => `<li class="${missionsDone.includes(mm.id) ? 'done' : ''}">${T(`任務 ${i + 1}：`, `Mission ${i + 1}: `)}${L(MISSION_TEXT[mm.id].name)}${i === uf.m && st === 'play' ? `<em>${lockedN} / ${mm.scopes.length}</em>` : i > missionsDone.length ? '<em>🔒</em>' : ''}</li>`).join('')}<li class="${quizDone ? 'done' : ''}">${T('答對三題（主鏡有多重？）', 'Answer three questions (how heavy is a mirror?)')}</li></ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-scope]').forEach((b) => { b.onclick = () => selectScope(+b.dataset.scope); });
      bindHold($('#pull'), (on) => { uf.held = on ? -1 : uf.held === -1 ? 0 : uf.held; });
      bindHold($('#push'), (on) => { uf.held = on ? 1 : uf.held === 1 ? 0 : uf.held; });
      panel.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => answer(+b.dataset.ans); });
      $('#nextm')?.addEventListener('click', () => selectMission(uf.m + 1));
      $('#again')?.addEventListener('click', () => { ac(); startMission(st === 'badge' ? 0 : uf.m); renderPanel(); });
      $('#nextq')?.addEventListener('click', nextQuestion);
      joinKey = ''; updateJoin();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { ob.showRec = ob.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    $('.stage')?.classList.toggle('free', tab === 'ao' ? ob.stage !== 'fly' : uf.stage !== 'play');
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  const MT2 = (m) => (m.id === 'two' ? ['兩道光一樣長，條紋就出來了', 'Equal paths make fringes'] : ['合體越多，看得越清楚', 'More telescopes, sharper view']);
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
  let aoKey = '', joinKey = '';
  function updateAO() {
    if (tab !== 'ao' || !$('#talk')) return;
    const s = ob.s, lv = lvNow(), talk = aoTalk();
    const aligned = ob.stage === 'fly' && s.phase === 'laser' && !ob.shot && M.laserHit(M.laserX(s.t, s.shots, lv), s.shots, lv) && (hints[ob.lv] || ob.demo);
    const key = `${talk}|${aligned}|${ob.stage}`;
    if (key === aoKey) return; aoKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#fire')?.classList.toggle('alert', !!aligned);
    canvas?.setAttribute('aria-label', T(`望遠鏡的目鏡。${L(LEVEL_TEXT[lv.id].name)}：清楚 ${s.sharp.toFixed(1)} 秒、糊掉 ${s.smear.toFixed(1)} 秒。`, `Telescope eyepiece. ${L(LEVEL_TEXT[lv.id].name)}: sharp ${s.sharp.toFixed(1)} s, blurry ${s.smear.toFixed(1)} s.`));
  }
  function updateJoin() {
    if (tab !== 'join' || !$('#talk')) return;
    const talk = joinTalk(), key = `${talk}|${uf.stage}`;
    if (key === joinKey) return; joinKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T('四座望遠鏡和地下隧道：每一道光經過一台小車，再到實驗室合在一起。', 'Four telescopes and the underground tunnel: each beam passes a cart and then meets the others in the lab.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (ob.stage === 'fly') resetObs();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    renderPanel();
    if (mobile()) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('宇宙大眼睛的超強眼鏡', 'Super glasses for a giant eye')}</p>
          <h1>${T('雷射<em>假星星</em>', 'The laser <em>fake star</em>')}</h1>
          <p class="sub">${T('星星眨眼睛，是空氣在搗蛋！智利的甚大望遠鏡用會變形的鏡子、雷射假星星和地下隧道，把宇宙看得清清楚楚。', 'Twinkling stars are the air playing tricks! Chile’s Very Large Telescope uses a bendy mirror, laser fake stars and an underground tunnel to see the universe sharply.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="ao" aria-selected="${tab === 'ao'}"><span class="n">1</span><span class="t">👓 ${T('幫星星戴眼鏡', 'Glasses for a star')}<small>${T('推鏡子、射雷射、拍照片', 'Push the mirror, fire the laser')}</small></span></button>
          <button type="button" role="tab" data-tab="join" aria-selected="${tab === 'join'}"><span class="n">2</span><span class="t">🚇 ${T('地下合體遊戲', 'Underground joining')}<small>${T('讓四道光走一樣長的路', 'Make four paths equal')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('甚大望遠鏡', 'Very Large Telescope')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('宇宙大眼睛的三個祕密', 'Three secrets of the giant eyes')}</h2>
          <div class="steps">
            <article><div class="ico">💨</div><h3>${T('星星為什麼眨眼', 'Why stars twinkle')}</h3><p>${T('星光穿過一層一層忽冷忽熱、一直流動的空氣，被推來推去，看起來就一閃一閃。到了沒有空氣的太空，星星就不會眨眼了。對望遠鏡來說，眨眼會讓照片糊掉！', 'Starlight passes through layer after layer of moving air, some warm and some cool, and gets pushed around, so it seems to flicker. Out in space, with no air, stars do not twinkle. For a telescope, twinkling makes photos blurry!')}</p></article>
            <article><div class="ico">🔦</div><h3>${T('會變形的鏡子和雷射假星星', 'A bendy mirror and a laser star')}</h3><p>${T('甚大望遠鏡有一面只有 2 毫米厚的變形鏡，背後有 1170 個小推桿，每秒最多可以變形一千次，把晃動抵消掉。天空沒有夠亮的星星當參考時，就用雷射把大約 90 公里高的鈉原子照亮，變成一顆假星星。', 'The VLT has a bendy mirror just 2 mm thick with 1170 tiny pushers behind it. It can change shape up to a thousand times a second to cancel the wobble. When there is no bright enough star to follow, a laser lights up sodium atoms about 90 km up to make a fake star.')}</p></article>
            <article><div class="ico">🚇</div><h3>${T('地下合體', 'Joining underground')}</h3><p>${T('四座 8.2 公尺的主望遠鏡叫 Antu（太陽）、Kueyen（月亮）、Melipal（南十字）、Yepun（金星），是智利原住民的馬普切語。它們的光在地下隧道裡經過會移動的小車，調到一樣長再合起來，看細節的能力最遠像一座 130 公尺的望遠鏡！', 'The four 8.2-metre Unit Telescopes are called Antu (Sun), Kueyen (Moon), Melipal (Southern Cross) and Yepun (Venus) in the Mapuche language of Chile. Their light passes moving carts in an underground tunnel and is combined once the paths are equal, seeing detail like a telescope up to 130 metres across!')}</p></article>
          </div>
          <p class="more">${T(`每一面主鏡直徑 8.2 公尺，卻只有 17.5 公分厚，大約 23 公噸重，差不多 ${M.elephants()} 隻大象！背後有 150 個推桿像小手一樣隨時把它扶好。想知道更多甚大望遠鏡的寶藏，也聽聽 EP.83。`, `Each main mirror is 8.2 metres across but only 17.5 cm thick, and weighs about 23 tonnes, about ${M.elephants()} elephants! 150 pushers behind it act like little hands to keep it in shape. For more VLT treasures, listen to EP.83 too.`)}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：星星為什麼眨眼、雷射假星星、地下合體，還有看見行星斑點和黑洞動靜的大發現。前一集 EP.83 介紹甚大望遠鏡團隊和它的宇宙寶藏。', 'This experiment game goes with this episode of Science Good Listen: why stars twinkle, laser fake stars, underground joining, and big discoveries like spots on planets and the goings-on around a black hole. The episode before, EP.83, introduces the VLT team and its cosmic treasures.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的星星天文台島聽故事', 'Listen on Star Observatory Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/83/">🎧 EP.83 ${T('甚大望遠鏡尋寶記', 'VLT treasure hunt')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); aoKey = ''; joinKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (tab === 'ao') {
        if (ob.stage === 'ready') { startObs(); return; }
        if (ob.stage !== 'fly' || ob.demo) return;
        if (ob.s.phase === 'laser') { fire(); return; }
        ac(); ob.drag = { id: e.pointerId, x: px, y: py }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      } else if (uf.stage === 'play') {
        const y = wy(py), m = misNow();
        let k = m.scopes.filter((i) => i > 0 && !uf.locked[i]).sort((a, b) => Math.abs(M.ROW_Y[a] - y) - Math.abs(M.ROW_Y[b] - y))[0];
        if (k === undefined) return;
        if (Math.abs(M.ROW_Y[k] - y) > 60 && uf.sel && !uf.locked[uf.sel]) k = uf.sel;
        ac(); if (uf.sel !== k) { uf.sel = k; renderPanel(); }
        uf.drag = { id: e.pointerId, x: px }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      }
    };
    canvas.onpointermove = (e) => {
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (tab === 'ao' && ob.drag && ob.drag.id === e.pointerId && ob.stage === 'fly' && ob.s.phase === 'expose') {
        ob.corr.x = clamp(ob.corr.x + (px - ob.drag.x) / cam.s, -260, 260); ob.corr.y = clamp(ob.corr.y + (py - ob.drag.y) / cam.s, -260, 260);
        ob.drag.x = px; ob.drag.y = py;
      } else if (tab === 'join' && uf.drag && uf.drag.id === e.pointerId) {
        moveCart(uf.sel, ((px - uf.drag.x) / cam.s) * 0.45); uf.drag.x = px;
      }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { ob.drag = null; uf.drag = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：玩法一 方向鍵推鏡子、空白鍵發射；玩法二 ← → 移動小車、↑ ↓ 換一台
  const K = { up: ['ArrowUp', 'w', 'W'], down: ['ArrowDown', 's', 'S'], left: ['ArrowLeft', 'a', 'A'], right: ['ArrowRight', 'd', 'D'] };
  const isKey = (e, list) => list.includes(e.key);
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], [data-ans], [data-scope], .pm, .cta')) return;
    if (tab === 'ao') {
      if (ob.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startObs(); e.preventDefault(); return; }
      if (ob.stage !== 'fly' || ob.demo) return;
      if (ob.s.phase === 'laser') { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { fire(); e.preventDefault(); } return; }
      if (isKey(e, K.left)) ob.keys.x = -1; else if (isKey(e, K.right)) ob.keys.x = 1; else if (isKey(e, K.up)) ob.keys.y = -1; else if (isKey(e, K.down)) ob.keys.y = 1; else return;
      e.preventDefault();
    } else if (uf.stage === 'play') {
      if (isKey(e, K.left)) uf.keys = -1; else if (isKey(e, K.right)) uf.keys = 1;
      else if (isKey(e, K.up) || isKey(e, K.down)) {
        if (e.repeat) { e.preventDefault(); return; }
        const list = misNow().scopes.filter((i) => i > 0 && !uf.locked[i]); if (!list.length) return;
        const j = list.indexOf(uf.sel), n = list[(j + (isKey(e, K.down) ? 1 : list.length - 1)) % list.length]; selectScope(n);
      } else return;
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => {
    if (isKey(e, K.left) || isKey(e, K.right)) { ob.keys.x = 0; uf.keys = 0; }
    if (isKey(e, K.up) || isKey(e, K.down)) ob.keys.y = 0;
  });
  window.addEventListener('blur', () => { ob.keys = { x: 0, y: 0 }; uf.keys = 0; uf.held = 0; ob.drag = null; uf.drag = null; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'ao') { stepAO(dt); drawAO(); } else { stepJoin(dt); drawJoin(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) ob.lv = unlockedLevel();
  resetObs();
  startMission(Math.min(missionsDone.length, M.MISSIONS.length - 1));
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__laserstar = { ob, uf, M, startObs, retry, demo, fire, selectLevel, setTab, startMission, selectMission, selectScope, moveCart, lockScope, answer, nextQuestion, QUIZ, hints, play(i) { if (i !== undefined) ob.lv = i; resetObs(); ob.auto = true; startObs(); }, solve(k) { const m = misNow(); uf.carts[k] = M.targetCart(k, M.REF_CART, m, uf.t); }, get records() { return records; }, get best() { return best; }, get cam() { return cam; } };
})();
