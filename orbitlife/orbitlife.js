'use strict';
// 太空站過一天，衛星住幾樓？——在太空站裡推牆飄浮、完成六個任務；再把衛星放到對的軌道、幫太空站閃開太空垃圾。規則和數字來自 orbitlife-model.js。
(() => {
  const C = window.CONFIG, M = window.OrbitlifeModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'day';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const TAU = Math.PI * 2;

  // ---------- 文字：太空站的六個任務 ----------
  const TASK = {
    drink: {
      ico: '🥤', name: ['喝水', 'Drink'], wall: 'top', x: -280,
      ask: ['口渴了！在太空要怎麼喝水？', 'Thirsty! How do you drink in space?'],
      opt: { cup: ['💧 倒進杯子喝', '💧 Pour it into a cup'], shake: ['🍼 打開瓶子用力擠', '🍼 Open a bottle and squeeze'], pouch: ['🥤 從水袋用吸管喝', '🥤 Sip from a pouch with a straw'] },
      oops: {
        cup: ['水不會乖乖待在杯子裡，縮成一顆<b>大水球</b>飄走了！沒有重力把水往下拉，水會變成圓圓的球。', 'The water will not stay in the cup. It pulls into a <b>big wobbly ball</b> and floats away! With no gravity pulling it down, water forms round balls.'],
        shake: ['擠出來的水變成<b>一大堆小水珠</b>到處飄，飄進機器裡就糟了！', 'The water squirts out as <b>lots of little droplets</b> floating everywhere. Bad news if they drift into the machines!'],
      },
      yes: ['對！太空人用<b>有吸管的水袋</b>，不喝的時候把吸管夾起來，水就不會跑出來。', 'Right! Astronauts drink from <b>pouches with straws</b>, and clip the straw shut between sips so no water escapes.'],
    },
    wash: {
      ico: '🧴', name: ['洗頭', 'Wash hair'], wall: 'top', x: 70,
      ask: ['頭髮油油的，要怎麼洗頭？', 'Greasy hair! How do you wash it?'],
      opt: { shower: ['🚿 打開蓮蓬頭沖水', '🚿 Turn on a shower'], noRinse: ['🧴 免沖洗洗髮精＋毛巾', '🧴 No-rinse shampoo and a towel'] },
      oops: {
        shower: ['水珠<b>黏在頭上、到處亂飄</b>，頭髮也炸開了！太空站沒有淋浴間，水也很珍貴。', 'Water <b>clings to your head and floats everywhere</b>, and your hair goes wild! There is no shower on the station, and water is precious.'],
      },
      yes: ['擠一點點水和<b>免沖洗洗髮精</b>，搓一搓、再用毛巾擦乾。頭髮還是會一直往上飄喔！', 'Squeeze on a little water and <b>no-rinse shampoo</b>, rub it in, then dry with a towel. Your hair still floats straight up!'],
    },
    toilet: {
      ico: '🚽', name: ['上廁所', 'Toilet'], wall: 'bottom', x: -290,
      ask: ['想上廁所！要怎麼辦？', 'Need the toilet! What now?'],
      opt: { flush: ['🚽 像在地球一樣沖水', '🚽 Flush like on Earth'], fan: ['🌀 用會「吸」的太空馬桶', '🌀 Use the space toilet that sucks'] },
      oops: {
        flush: ['噁！沒有重力，東西<b>不會往下掉</b>，反而飄起來了！', 'Yuck! With no gravity, things <b>do not fall down</b>. They float up instead!'],
      },
      yes: ['太空馬桶用<b>風扇把東西吸走</b>，就像吸塵器。尿還會送去回收！', 'The space toilet uses <b>a fan to suck everything away</b>, like a vacuum cleaner. The urine even gets recycled!'],
    },
    exercise: {
      ico: '🏃', name: ['運動', 'Exercise'], wall: 'bottom', x: -10,
      ask: ['在太空也要運動嗎？要怎麼運動？', 'Do you need exercise in space? How?'],
      opt: { skip: ['😴 不用，在太空又不用出力', '😴 No, nothing takes effort in space'], loose: ['🏃 直接上跑步機跑', '🏃 Just hop on the treadmill'], strapped: ['🎽 綁上彈力帶再跑', '🎽 Strap in with bungees, then run'] },
      oops: {
        skip: ['在太空不用撐起身體，<b>骨頭和肌肉會越來越弱</b>。看看身體報告：住半年都不運動，回地球會站不穩！', 'In space your body holds up no weight, so <b>bones and muscles get weaker</b>. Look at the body report: half a year with no exercise and you could hardly stand back on Earth!'],
        loose: ['一跑就<b>飄離跑步機</b>了！沒有重力把你拉回來，要用彈力帶把身體往下拉。', 'One step and you <b>float off the treadmill</b>! Nothing pulls you back down, so bungee straps have to do it.'],
      },
      yes: ['綁好了！現在<b>連按「跑！」</b>。太空站的人每天平均要運動<b>大約 2 小時</b>。', 'Strapped in! Now <b>keep tapping “Run!”</b>. Station crews exercise for <b>about 2 hours a day</b> on average.'],
    },
    recycle: {
      ico: '♻️', name: ['水回收', 'Recycle water'], wall: 'bottom', x: 260,
      ask: ['尿、汗和呼出來的水氣，要怎麼處理？', 'What do you do with urine, sweat and the water in your breath?'],
      opt: { dump: ['🗑️ 通通丟掉', '🗑️ Throw it all away'], recycle: ['♻️ 送進回收機', '♻️ Into the recycling machine'] },
      oops: {
        dump: ['水全部要從地球用火箭送上來，<b>又重又貴</b>！丟掉的話，水很快就不夠用了。', 'All water has to come up from Earth on rockets, and it is <b>heavy and costly</b>! Throw it away and you soon run short.'],
      },
      yes: ['回收機把尿、汗和呼出來的水氣變回<b>乾淨的飲用水</b>，100 杯可以拿回大約 <b>98 杯</b>！', 'The machine turns urine, sweat and breath back into <b>clean drinking water</b>: about <b>98 cups</b> back from every 100!'],
    },
    sleep: {
      ico: '😴', name: ['睡覺', 'Sleep'], wall: 'right', y: -10,
      ask: ['好睏！要怎麼睡？', 'So sleepy! How do you sleep?'],
      opt: { float: ['☁️ 就這樣飄著睡', '☁️ Just float and doze'], bag: ['🛏️ 鑽進綁在牆上的睡袋', '🛏️ Zip into a sleeping bag tied to the wall'] },
      oops: {
        float: ['睡著以後<b>到處飄、撞到東西</b>了！而且呼出來的氣會堆在臉旁邊，所以睡覺的小房間要有風扇。', 'Once asleep you <b>drift around and bump into things</b>! And breathed-out air piles up around your face, so sleeping cabins need a fan.'],
      },
      yes: ['鑽進<b>綁在牆上的睡袋</b>。站著睡、倒著睡都可以，在太空根本沒有上下！晚安！', 'Zip into a <b>sleeping bag tied to the wall</b>. Standing up or upside down, it does not matter: in space there is no up or down! Good night!'],
    },
  };
  // ---------- 文字：五顆衛星 ----------
  const RING_NAME = { leo: ['低軌道', 'Low orbit'], meo: ['中軌道', 'Medium orbit'], geo: ['地球同步軌道', 'Geostationary orbit'] };
  const RING_INFO = { leo: ['約 400 公里 · 90 分鐘一圈', '~400 km · 90 min a lap'], meo: ['約 2 萬公里 · 12 小時一圈', '~20,000 km · 12 h a lap'], geo: ['約 3 萬 6 千公里 · 1 天一圈', '~36,000 km · 1 day a lap'] };
  const SAT = {
    iss: {
      ico: '🏠', name: ['國際太空站', 'Space station'], short: ['太空站', 'Station'],
      job: ['太空人住在裡面，補給火箭要常常送東西上來，所以要離地球近一點。', 'Astronauts live inside and supply rockets visit often, so it must stay close to Earth.'],
      ok: ['對！太空站在大約 <b>400 公里</b>高的低軌道，<b>90 分鐘</b>就繞地球一圈，快得不得了！', 'Right! The station flies in low orbit about <b>400 km</b> up and goes round Earth every <b>90 minutes</b>. Super fast!'],
      no: { meo: ['太遠了！補給火箭和太空人要飛好久才到得了。太空站住在大約 400 公里高的地方。', 'Too far! Supply rockets and crews would take ages to get there. The station lives about 400 km up.'], geo: ['太——遠——了！那裡比太空站真正的家遠了快 90 倍。', 'Waaay too far! That is nearly 90 times farther than the station really is.'] },
    },
    camera: {
      ico: '📷', name: ['拍地球的衛星', 'Earth camera satellite'], short: ['拍照衛星', 'Camera'],
      job: ['要把地上的森林、冰山和城市拍得很清楚。', 'It must take sharp pictures of forests, ice and cities.'],
      ok: ['對！離地球越近，照片拍得越清楚。很多拍地球的科學衛星都住在低軌道。', 'Right! The closer it is, the sharper the pictures. Lots of science satellites that photograph Earth live in low orbit.'],
      no: { meo: ['太遠了，拍出來的照片小小糊糊的！', 'Too far away: the photos come out tiny and blurry!'], geo: ['太遠了，拍出來的照片小小糊糊的！', 'Too far away: the photos come out tiny and blurry!'] },
    },
    gps: {
      ico: '🧭', name: ['GPS 導航衛星', 'GPS satellite'], short: ['GPS', 'GPS'],
      job: ['全世界的手機和車子都要隨時看得到好幾顆，才算得出自己在哪裡。', 'Phones and cars all over the world must see several at once to work out where they are.'],
      ok: ['對！GPS 在大約 <b>2 萬公里</b>高的中軌道，大約 <b>12 小時</b>繞一圈，至少 24 顆一起合作。', 'Right! GPS flies in medium orbit about <b>20,000 km</b> up, once round every <b>12 hours</b> or so, with at least 24 working together.'],
      no: { leo: ['太低了，每顆只看得到地球一小塊，一下就飛走，要非常非常多顆才夠。', 'Too low: each one sees only a small patch of Earth and zooms past, so you would need a huge number of them.'], geo: ['同步軌道只在赤道上空，北極和南極附近的人看它太斜了，會收不到。', 'Geostationary satellites sit only above the equator, so people near the poles see them too low in the sky to pick up.'] },
    },
    weather: {
      ico: '⛅', name: ['氣象衛星', 'Weather satellite'], short: ['氣象衛星', 'Weather'],
      job: ['要一直盯著台灣這一片地球，看颱風和雲怎麼走。', 'It must keep watching our part of the world to follow typhoons and clouds.'],
      ok: ['對！同步軌道繞一圈剛好一天，<b>跟地球轉得一樣快</b>，所以一直停在同一片天空上。', 'Right! A geostationary orbit takes exactly one day, <b>as long as Earth takes to turn</b>, so it stays over the same patch of sky.'],
      no: { leo: ['繞太快了！一下子就飛過台灣，沒辦法一直盯著颱風。', 'Far too fast! It whizzes past Taiwan and cannot keep watching the typhoon.'], meo: ['12 小時就繞一圈，比地球轉得快，會慢慢跑掉，盯不住台灣。', 'It laps every 12 hours, faster than Earth turns, so it drifts away and loses sight of Taiwan.'] },
    },
    tv: {
      ico: '📡', name: ['電視衛星', 'TV satellite'], short: ['電視衛星', 'TV'],
      job: ['屋頂上的碟形天線固定不動，要一直對準它。', 'The dish on the roof is fixed in place, so it must always point at the satellite.'],
      ok: ['對！同步衛星從地上看好像不動，天線<b>對準一次就好</b>。', 'Right! From the ground a geostationary satellite seems to stand still, so the dish only needs <b>pointing once</b>.'],
      no: { leo: ['飛太快了，屋頂的天線要一直轉才追得到！', 'Far too fast: the dish on the roof would have to keep turning to follow it!'], meo: ['它還是會在天空裡移動，固定的天線對不準。', 'It still moves across the sky, so a fixed dish cannot stay pointed at it.'] },
    },
  };
  const BADGES = [...M.TASKS.map((t) => [t.id, TASK[t.id].ico]), ['orbits', '🛰️'], ['junk', '🛡️']];

  // ---------- 狀態 ----------
  const START = { x: -358, y: 0, wall: 'left' };
  const day = { x: START.x, y: START.y, vx: 0, vy: 0, ang: Math.PI / 2, at: 'wall', wall: 'left', station: null, aim: null, done: [], tried: {}, oops: null, yay: null, ex: false, taps: 0, skipped: false, min: 0, minTo: 0, finished: false, note: '', noteT: 0, tank: 0.6, bonk: 0, started: false };
  const orb = { phase: 'place', placed: {}, ang: {}, sel: null, drag: null, hover: null, trial: null, last: null, earth: 0, ghosts: [], junk: null };
  let badges = [];
  try { badges = JSON.parse(localStorage.getItem('kidsci-orbitlife-badges') || '[]').filter((k) => BADGES.some((b) => b[0] === k)); } catch { badges = []; }
  let freshBadge = null;
  function earn(id) {
    if (badges.includes(id)) return;
    badges.push(id); freshBadge = id;
    try { localStorage.setItem('kidsci-orbitlife-badges', JSON.stringify(badges)); } catch { /* 存不了也沒關係 */ }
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
  function buzz() { tone('square', 200, 120, 0.22, 0.12); tone('square', 150, 90, 0.26, 0.1, 0.16); }
  function whoosh(p = 1) { burst('bandpass', 500, 1400, 0.35, 0.18 * p, 0, 1.2); }
  function bonk() { tone('sine', 180, 60, 0.3, 0.3); burst('lowpass', 600, 120, 0.2, 0.25); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  const view = { x0: -450, x1: 450, y0: -285, y1: 285 };
  let cam = { s: 1, ox: 0, oy: 0 };
  const portrait = () => cw / Math.max(1, ch) < 1.25;
  function orbitLayout() {
    return portrait()
      ? { cx: 0, cy: -34, tray: (i) => [-236 + i * 118, 268], view: { x0: -300, x1: 300, y0: -302, y1: 330 } }
      : { cx: 110, cy: 0, tray: (i) => [-372, -220 + i * 110], view: { x0: -460, x1: 380, y0: -285, y1: 285 } };
  }
  const viewTarget = () => (tab === 'day' ? { x0: -450, x1: 450, y0: -285, y1: 285 } : orb.phase === 'junk' ? { x0: -420, x1: 420, y0: -260, y1: 260 } : orbitLayout().view);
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
    Object.assign(view, viewTarget()); fit();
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
    el.textContent = text; el.style.left = `${clamp(sx(x), 70, cw - 70)}px`; el.style.top = `${clamp(sy(y), 64, ch - 30)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  let bannerT = 0;
  function banner(text) {
    const b = $('#banner'); if (!b) return;
    b.innerHTML = `<b>${text}</b>`; b.hidden = false; bannerT = 3.2;
  }
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };
  const STARS = Array.from({ length: 90 }, () => [rnd(-1, 1), rnd(-1, 1), rnd(0.6, 1.8), rnd(TAU)]);
  function stars(drift = 0) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#050a1c'); g.addColorStop(1, '#0d1638');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    for (const [x, y, r, p] of STARS) {
      const px = ((((x + 1) / 2) * cw - drift * r * 0.6) % cw + cw) % cw;
      ctx.globalAlpha = 0.45 + 0.4 * Math.sin(time * 1.5 + p); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, ((y + 1) / 2) * ch, r * 0.8, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1; world();
  }

  // ---------- 太空人 ----------
  /** 畫一個太空人。ang 是身體轉的角度（0＝頭朝上）。 */
  function astro(x, y, ang, o = {}) {
    const puff = o.puff || 0, wild = o.wild || 0, run = o.run || 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const w = Math.sin(time * 2.2);
    if (o.bag) {
      ctx.fillStyle = '#3d8a5f'; ctx.beginPath(); ctx.roundRect(-27, -22, 54, 96, 24); ctx.fill();
      ctx.fillStyle = '#4fa874'; ctx.beginPath(); ctx.roundRect(-20, -14, 40, 80, 18); ctx.fill();
      ctx.strokeStyle = '#f4c26f'; ctx.lineWidth = 3; for (const yy of [6, 44]) { ctx.beginPath(); ctx.moveTo(-30, yy); ctx.lineTo(30, yy); ctx.stroke(); }
    } else {
      // 腳：跑步時一前一後
      const legs = run ? [Math.sin(time * 15) * 0.7, -Math.sin(time * 15) * 0.7] : [0.3 + w * 0.08, -0.2 - w * 0.08];
      for (const [k, a] of [[-7, legs[0]], [7, legs[1]]]) {
        const kx = k + Math.sin(a) * 22, ky = 20 + Math.cos(a) * 22, fx = kx - Math.sin(a * 0.6) * 6, fy = ky + 22;
        ctx.strokeStyle = '#7d6f52'; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(k, 16); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
        ctx.fillStyle = '#2a2f3a'; ctx.beginPath(); ctx.ellipse(fx + 4, fy + 4, 9, 5.5, 0, 0, TAU); ctx.fill();
      }
      // 身體和手
      ctx.fillStyle = '#34558f'; ctx.beginPath(); ctx.roundRect(-18, -24, 36, 46, 11); ctx.fill();
      ctx.fillStyle = '#f4c26f'; ctx.beginPath(); ctx.arc(-8, -10, 4.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#d8e4f2'; ctx.beginPath(); ctx.moveTo(-7, -24); ctx.lineTo(0, -15); ctx.lineTo(7, -24); ctx.fill();
      const arm = o.arms === 'down' ? [[-24, 14], [24, 14]] : o.arms === 'face' ? [[-6, -36], [24, 0]] : [[-38, -32 + w * 5], [38, -30 - w * 5]];
      for (const [dir, [hx, hy]] of [[-1, arm[0]], [1, arm[1]]]) {
        ctx.strokeStyle = '#34558f'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(dir * 15, -16); ctx.quadraticCurveTo(dir * 30, -12, hx, hy); ctx.stroke();
        ctx.fillStyle = '#f2c29a'; ctx.beginPath(); ctx.arc(hx, hy, 6.5, 0, TAU); ctx.fill();
      }
    }
    // 頭：臉會變圓，頭髮往上飄
    const hx = 0, hy = -44, rx = 19 * (1 + 0.16 * puff), ry = 19 * (1 + 0.04 * puff);
    ctx.strokeStyle = '#5a3a24'; ctx.lineWidth = 4;
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i - (n - 1) / 2) * (0.3 + wild * 0.12), len = 12 + wild * 16 + Math.sin(i * 2.1) * 3;
      const bx = hx + Math.cos(a) * ry * 0.85, by = hy + Math.sin(a) * ry * 0.85, wob = Math.sin(time * (2 + wild * 6) + i) * (3 + wild * 5);
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + Math.cos(a) * len * 0.5 + wob, by + Math.sin(a) * len * 0.5, bx + Math.cos(a) * len, by + Math.sin(a) * len - wob * 0.3); ctx.stroke();
    }
    ctx.fillStyle = '#5a3a24'; ctx.beginPath(); ctx.ellipse(hx, hy - 4, rx * 0.98, ry * 0.9, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = '#f2c29a'; ctx.beginPath(); ctx.ellipse(hx, hy + 2, rx, ry, 0, 0, TAU); ctx.fill();
    if (puff > 0.3) { ctx.fillStyle = 'rgba(240,120,120,.35)'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(hx + d * rx * 0.55, hy + 8, 5 + puff * 2, 3.5, 0, 0, TAU); ctx.fill(); } }
    ctx.fillStyle = '#1b2530'; ctx.strokeStyle = '#1b2530'; ctx.lineWidth = 2.2;
    if (o.face === 'sleep') { for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + d * 7, hy, 4, 0.2, Math.PI - 0.2); ctx.stroke(); } }
    else { for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + d * 7, hy - 1, 2.6, 0, TAU); ctx.fill(); } }
    if (o.face === 'oops') { ctx.beginPath(); ctx.ellipse(hx, hy + 10, 4, 5, 0, 0, TAU); ctx.fill(); }
    else if (o.face !== 'sleep') { ctx.beginPath(); ctx.arc(hx, hy + 6, 6, 0.25, Math.PI - 0.25); ctx.stroke(); }
    ctx.restore();
  }

  // ---------- 太空站的一天 ----------
  const WX = 420, WY = 225, PAD = 62;  // 艙壁的位置；太空人抓著牆時身體中心離牆 62
  const WALL_ANG = { bottom: 0, top: Math.PI, left: Math.PI / 2, right: -Math.PI / 2 };
  function dock(id) {
    const t = TASK[id];
    if (t.wall === 'top') return [t.x, -WY + PAD];
    if (t.wall === 'bottom') return [t.x, WY - PAD];
    return [WX - PAD, t.y];
  }
  let blobs = [];
  const busy = () => !!(day.oops || day.yay || day.ex || day.finished);
  const puff = () => Math.min(1, 0.25 + day.done.length * 0.13);
  function say(note) { day.note = note; day.noteT = 3.2; renderPanel(); }
  /** 推牆：手指拉開 (dx,dy)，身體往反方向飄。 */
  function push(dx, dy) {
    if (tab !== 'day' || busy()) return false;
    if (!day.at) { say('midair'); return false; }
    const [vx, vy] = M.pushVelocity(dx, dy);
    if (!vx && !vy) return false;
    ac(); day.leaving = day.station; day.vx = vx; day.vy = vy; day.at = null; day.station = null; day.started = true; day.aim = null; day.target = null;
    whoosh(Math.hypot(vx, vy) / M.PUSH_MAX);
    renderPanel(); return true;
  }
  /** 直接飄去某個任務（點任務按鈕或畫面上的任務）。 */
  function go(id) {
    if (tab !== 'day' || busy() || !day.at || day.station === id) return false;
    const [tx, ty] = dock(id), d = Math.hypot(tx - day.x, ty - day.y) || 1, sp = 230;
    const ok = push(-(tx - day.x) / d * (sp / 2.2), -(ty - day.y) / d * (sp / 2.2));
    if (ok) day.target = id;
    return ok;
  }
  function attach(wall, station) {
    const sp = Math.hypot(day.vx, day.vy);
    day.leaving = null; day.vx = 0; day.vy = 0; day.at = station ? 'station' : 'wall'; day.wall = wall; day.station = station || null;
    if (sp > M.BONK_SPEED) { day.bonk = 1; bonk(); floatText(T('咚！', 'Bonk!'), day.x, day.y - 60); if (!reduce) shake = 0.25; say('bonk'); }
    else pop(station ? 700 : 420, 0.1);
    if (station === 'sleep' && !M.canDo('sleep', day.done)) say('locked');
    renderPanel();
  }
  function stepDay(dt) {
    day.noteT = Math.max(0, day.noteT - dt); if (day.noteT === 0 && day.note) { day.note = ''; renderPanel(); }
    day.bonk = Math.max(0, day.bonk - dt * 1.5);
    // 飄：沒有東西擋就一直往前，碰到任務或牆才停
    if (!day.at) {
      const steps = 3;
      for (let i = 0; i < steps && !day.at; i++) {
        day.x += (day.vx * dt) / steps; day.y += (day.vy * dt) / steps;
        for (const t of M.TASKS) {
          if (day.target && day.target !== t.id) continue;
          const [tx, ty] = dock(t.id), dd = Math.hypot(tx - day.x, ty - day.y);
          if (t.id === day.leaving) { if (dd > 70) day.leaving = null; continue; }   // 剛推離的任務：先飄遠一點，才不會一推又黏回去
          if (dd < 66) { const wall = TASK[t.id].wall; day.x = tx; day.y = ty; attach(wall, t.id); break; } }
        if (day.at) break;
        const lim = WX - PAD, limY = WY - PAD;
        let wall = null;
        if (day.x <= -lim && day.vx < 0) { day.x = -lim; wall = 'left'; } else if (day.x >= lim && day.vx > 0) { day.x = lim; wall = 'right'; }
        if (day.y <= -limY && day.vy < 0) { day.y = -limY; wall = 'top'; } else if (day.y >= limY && day.vy > 0) { day.y = limY; wall = 'bottom'; }
        if (wall) attach(wall, null);
      }
    }
    // 身體慢慢轉：飄的時候翻滾，抓牆的時候腳朝牆
    const target = day.at ? WALL_ANG[day.station === 'sleep' && day.done.includes('sleep') ? 'right' : day.wall] : day.ang + dt * 1.2;
    let d = target - day.ang; d = Math.atan2(Math.sin(d), Math.cos(d));
    day.ang += day.at ? d * Math.min(1, dt * 6) : dt * 1.2;
    // 時鐘：醒著的時候慢慢走，做完任務快轉
    if (!day.finished && day.started) day.minTo = Math.min(day.done.includes('sleep') ? M.DAY_MIN : 930, day.minTo + dt * 3);
    if (day.min < day.minTo) day.min = reduce ? day.minTo : Math.min(day.minTo, day.min + dt * (day.done.includes('sleep') ? 420 : 150));
    // 好笑的事和成功動畫
    if (day.oops) { day.oops.t += dt; if (day.oops.t > 2.8) { day.oops = null; renderPanel(); } }
    if (day.yay) {
      day.yay.t += dt;
      const end = day.yay.key === 'sleep' ? 3.6 : 2;
      if (day.yay.t > end) {
        const k = day.yay.key; day.yay = null;
        if (k === 'sleep') { day.finished = true; day.min = M.DAY_MIN; earnDay(); }
        renderPanel();
      }
    }
    day.tank += ((day.oops?.key === 'recycle:dump' ? 0.12 : day.done.includes('recycle') ? M.WATER_RECOVERY : 0.6) - day.tank) * Math.min(1, dt * 2);
    for (const b of blobs) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.t += dt;
      if (Math.abs(b.x) > WX - b.r) { b.vx *= -1; b.x = clamp(b.x, -WX + b.r, WX - b.r); }
      if (Math.abs(b.y) > WY - b.r) { b.vy *= -1; b.y = clamp(b.y, -WY + b.r, WY - b.r); }
    }
    blobs = blobs.filter((b) => !b.life || b.t < b.life);
    updateDay();
  }
  function earnDay() { banner(T('🌙 過完太空站的一天！', '🌙 A whole day on the station!')); ding(); }
  function spawnBlobs(n, x, y, big, col = 'rgba(140,210,255,.75)') {
    for (let i = 0; i < n; i++) { const a = rnd(TAU), v = big ? rnd(20, 34) : rnd(30, 90); blobs.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (big ? 18 : 0), r: big ? 24 : rnd(4, 9), t: 0, col, ph: rnd(TAU) }); }
  }
  /** 在任務前選一個做法。 */
  function choose(opt) {
    const id = day.station;
    if (tab !== 'day' || !id || day.oops || day.yay || day.ex || day.done.includes(id) || !TASK[id].opt[opt]) return false;
    if (!M.canDo(id, day.done)) { say('locked'); return false; }
    ac();
    if (!M.isRight(id, opt)) {
      day.oops = { key: `${id}:${opt}`, t: 0 }; (day.tried[id] ||= []).includes(opt) || day.tried[id].push(opt);
      buzz(); if (!reduce) shake = 0.15;
      const [x, y] = [day.x, day.y];
      if (opt === 'cup') spawnBlobs(1, x + 30, y + 20, true);
      if (opt === 'shake') spawnBlobs(14, x + 30, y + 20, false);
      if (opt === 'shower') spawnBlobs(22, x, y + 30, false);
      if (opt === 'flush') blobs.push({ x, y: y - 30, vx: rnd(-14, 14), vy: -26, r: 16, t: 0, life: 6, poop: true, ph: 0 });
      if (opt === 'skip') { day.skipped = true; floatText(T('半年後……', 'Six months later…'), x, y - 90); }
      if (opt === 'float') floatText(T('呼……', 'Zzz…'), x, y - 80);
      renderPanel(); return false;
    }
    if (id === 'exercise') { day.ex = true; day.taps = 0; ding(); renderPanel(); return true; }
    complete(id); return true;
  }
  /** 運動：按一下＝跑 15 分鐘。 */
  function run() {
    if (!day.ex) return;
    ac(); day.taps++; pop(500 + day.taps * 60, 0.1);
    if (day.taps >= M.EXERCISE_TAPS) { day.ex = false; day.skipped = false; complete('exercise'); } else updateDay(true);
  }
  function complete(id) {
    day.done.push(id); earn(id); day.yay = { key: id, t: 0 }; ding();
    floatText(T('完成！', 'Done!'), day.x, day.y - 90);
    if (id === 'drink' || id === 'wash') blobs = blobs.filter((b) => b.poop);
    if (id === 'toilet') blobs = blobs.filter((b) => !b.poop);
    if (id !== 'sleep') day.minTo = Math.min(930, day.minTo + 150);
    else day.minTo = M.DAY_MIN;
    renderPanel();
  }
  function resetDay() {
    Object.assign(day, { x: START.x, y: START.y, vx: 0, vy: 0, ang: Math.PI / 2, at: 'wall', wall: 'left', station: null, aim: null, done: [], tried: {}, oops: null, yay: null, ex: false, taps: 0, skipped: false, min: 0, minTo: 0, finished: false, note: '', noteT: 0, tank: 0.6, started: false });
    blobs = []; freshBadge = null; renderPanel();
  }
  const clock = (min) => { const m = (6 * 60 + Math.round(min)) % (24 * 60); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };

  function drawDay() {
    stars();
    // 艙壁：後面的牆、天花板、地板
    const g = ctx.createLinearGradient(0, -WY, 0, WY); g.addColorStop(0, '#d9dee6'); g.addColorStop(0.5, '#eef1f5'); g.addColorStop(1, '#cfd5de');
    ctx.fillStyle = g; ctx.fillRect(-WX, -WY, WX * 2, WY * 2);
    ctx.strokeStyle = 'rgba(120,135,155,.35)'; ctx.lineWidth = 2;
    for (let x = -WX + 105; x < WX; x += 105) { ctx.beginPath(); ctx.moveTo(x, -WY); ctx.lineTo(x, WY); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-WX, -WY + 90); ctx.lineTo(WX, -WY + 90); ctx.moveTo(-WX, WY - 90); ctx.lineTo(WX, WY - 90); ctx.stroke();
    for (const [x, y, c] of [[-370, -60, '#7fb2e5'], [-180, 70, '#f4c26f'], [180, -80, '#9fe3b4'], [370, 90, '#ed9fba']]) { ctx.fillStyle = c; ctx.globalAlpha = 0.55; ctx.fillRect(x - 14, y - 9, 28, 18); ctx.globalAlpha = 1; }
    ctx.fillStyle = '#2a3346'; ctx.beginPath(); ctx.roundRect(150, 30, 64, 42, 4); ctx.fill(); ctx.fillStyle = '#5fb3e8'; ctx.fillRect(155, 35, 54, 30);   // 筆電
    ctx.strokeStyle = '#4a7bc4'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (const [x0, x1, y] of [[-410, -330, -150], [-200, -120, -150], [300, 380, 150], [-120, -50, 150]]) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }   // 扶手
    // 窗戶：外面是地球，每 90 分鐘一次日出
    const ph = (day.min % M.ORBIT_MIN) / M.ORBIT_MIN, light = ph < 0.6 ? Math.min(1, ph / 0.06, (0.6 - ph) / 0.06) : 0;
    ctx.save(); ctx.beginPath(); ctx.arc(-110, -30, 58, 0, TAU); ctx.clip();
    ctx.fillStyle = light > 0 ? `rgb(${mix(3, 20, light)},${mix(6, 30, light)},${mix(18, 60, light)})` : '#03060f'; ctx.fillRect(-170, -90, 120, 120);
    ctx.fillStyle = light > 0 ? `rgb(${mix(10, 40, light)},${mix(25, 110, light)},${mix(60, 200, light)})` : '#081428';
    ctx.beginPath(); ctx.arc(-110, 150, 150, 0, TAU); ctx.fill();
    if (light > 0) { ctx.fillStyle = `rgba(255,255,255,${0.5 * light})`; for (let i = 0; i < 4; i++) { const cx = ((i * 50 - ph * 400) % 200 + 200) % 200 - 210; ctx.beginPath(); ctx.ellipse(cx, 12 + i * 6, 18, 5, 0, 0, TAU); ctx.fill(); } }
    else { ctx.fillStyle = '#ffd96a'; for (let i = 0; i < 9; i++) { const cx = ((i * 27 - ph * 300) % 160 + 160) % 160 - 190; ctx.beginPath(); ctx.arc(cx, 14 + (i % 3) * 5, 1.6, 0, TAU); ctx.fill(); } }
    if (ph < 0.08 || ph > 0.97) { const f = ph < 0.08 ? 1 - ph / 0.08 : (ph - 0.97) / 0.03; ctx.fillStyle = `rgba(255,170,60,${0.8 * f})`; ctx.beginPath(); ctx.ellipse(-140, 4, 60, 12, 0, 0, TAU); ctx.fill(); ctx.fillStyle = `rgba(255,240,200,${f})`; ctx.beginPath(); ctx.arc(-140, -2, 7, 0, TAU); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = '#8d97a8'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(-110, -30, 60, 0, TAU); ctx.stroke();
    // 地板、天花板和兩頭的艙門
    ctx.fillStyle = '#b9c1cd'; ctx.beginPath(); ctx.moveTo(-WX, WY); ctx.lineTo(WX, WY); ctx.lineTo(WX + 30, WY + 60); ctx.lineTo(-WX - 30, WY + 60); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-WX, -WY); ctx.lineTo(WX, -WY); ctx.lineTo(WX + 30, -WY - 60); ctx.lineTo(-WX - 30, -WY - 60); ctx.fill();
    ctx.fillStyle = '#a5aebc'; ctx.fillRect(-WX - 40, -WY - 60, 40, WY * 2 + 120); ctx.fillRect(WX, -WY - 60, 40, WY * 2 + 120);
    ctx.strokeStyle = '#7d8798'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-WX - 6, 0, 70, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    drawStations();
    // 飄浮的水球和其他東西
    for (const b of blobs) {
      if (b.poop) { ctx.font = '34px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💩', b.x, b.y); ctx.strokeStyle = 'rgba(120,160,60,.7)'; ctx.lineWidth = 2; for (const d of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(b.x + d, b.y - 22); ctx.quadraticCurveTo(b.x + d + 6 * Math.sin(time * 4 + d), b.y - 32, b.x + d, b.y - 42); ctx.stroke(); } continue; }
      const wob = Math.sin(time * 5 + b.ph) * 0.12;
      ctx.fillStyle = b.col; ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r * (1 + wob), b.r * (1 - wob), 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.25, 0, TAU); ctx.fill();
    }
    // 太空人（做錯的時候會有好笑的樣子）
    const ok = day.oops?.key, ot = day.oops?.t || 0;
    let ax = day.x, ay = day.y, aang = day.ang;
    const inBag = (day.yay?.key === 'sleep') || day.finished || (day.station === 'sleep' && day.done.includes('sleep'));
    if (inBag) { ax = WX - 36; aang = 0; }
    if (ok === 'exercise:loose') { ay -= Math.sin(Math.min(1, ot / 1.2) * Math.PI / 2) * 120; aang += Math.sin(ot * 3) * 0.6; }
    if (ok === 'sleep:float') { ax -= Math.sin(ot * 1.2) * 200; ay += Math.sin(ot * 2.2) * 40; aang += ot * 1.5; }
    const sleeping = inBag;
    const opts = {
      puff: puff(),
      wild: ok === 'wash:shower' ? 1 : day.yay?.key === 'wash' ? 0.6 : 0.15,
      run: day.ex || ok === 'exercise:loose' || day.yay?.key === 'exercise',
      face: sleeping || ok === 'sleep:float' ? 'sleep' : ok ? 'oops' : 'happy',
      bag: sleeping,
      arms: day.ex || day.yay?.key === 'exercise' ? 'down' : day.yay?.key === 'drink' ? 'face' : null,
    };
    if (day.ex || day.yay?.key === 'exercise' || ok === 'exercise:loose') {   // 彈力帶
      ctx.strokeStyle = ok === 'exercise:loose' ? 'rgba(0,0,0,0)' : '#e2542a'; ctx.lineWidth = 3;
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(day.x + d * 15, day.y - 10); ctx.lineTo(day.x + d * 48, WY - 8); ctx.stroke(); }
    }
    astro(ax, ay, aang, opts);
    if (day.bonk > 0) { ctx.fillStyle = '#ffd95a'; ctx.font = '22px system-ui'; ctx.textAlign = 'center'; for (let i = 0; i < 3; i++) { const a = time * 4 + i * 2.1; ctx.fillText('⭐', day.x + Math.cos(a) * 32, day.y - 62 + Math.sin(a) * 10); } }
    if (opts.face === 'sleep') { ctx.font = '700 22px system-ui'; ctx.fillStyle = '#5b6b8c'; ctx.textAlign = 'center'; for (let i = 0; i < 3; i++) { const f = (time * 0.5 + i / 3) % 1; ctx.globalAlpha = 1 - f; ctx.fillText('Z', ax - 50 - f * 40, ay - 60 - f * 60 - i * 4); } ctx.globalAlpha = 1; }
    if (day.yay?.key === 'drink' || (day.station === 'drink' && day.done.includes('drink'))) drinkPouch();
    if (day.yay?.key === 'wash') for (let i = 0; i < 8; i++) { const a = time * 2 + i * 0.8; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(day.x + Math.cos(a) * 30, day.y + 50 + Math.sin(a) * 18, 5 + (i % 3) * 2, 0, TAU); ctx.fill(); }
    if (ok === 'exercise:skip') weakBone(day.x + 80, day.y - 90, ot);
    // 推牆的瞄準：手推的那一邊，和飄過去的方向
    if (day.aim && day.at) {
      const [dx, dy] = day.aim, len = Math.hypot(dx, dy);
      if (len > 6) {
        const [vx, vy] = M.pushVelocity(dx, dy), v = Math.hypot(vx, vy), ux = vx / v, uy = vy / v, L2 = 40 + v * 0.45;
        ctx.setLineDash([12, 10]); ctx.strokeStyle = '#ffd95a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(day.x, day.y); ctx.lineTo(day.x + ux * L2, day.y + uy * L2); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#ffd95a'; ctx.beginPath(); ctx.moveTo(day.x + ux * (L2 + 22), day.y + uy * (L2 + 22)); ctx.lineTo(day.x + ux * L2 - uy * 14, day.y + uy * L2 + ux * 14); ctx.lineTo(day.x + ux * L2 + uy * 14, day.y + uy * L2 - ux * 14); ctx.fill();
        ctx.font = '34px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✋', day.x - ux * 58, day.y - uy * 58);
        label(T('飄過去', 'Float'), day.x + ux * (L2 + 40), day.y + uy * (L2 + 40), { size: 13, color: '#ffe9a8' });
        label(T('推牆', 'Push'), day.x - ux * 92, day.y - uy * 92, { size: 13, color: '#ffe9a8' });
      }
    }
    if (!day.started && !day.aim) { const t = (time * 0.8) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '42px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', day.x + 20 + t * 50, day.y + 40); ctx.globalAlpha = 1; }
    // 上面的時鐘和日出次數
    label(`🕖 ${clock(day.min)} GMT   🌅 × ${M.sunrisesIn(day.min)}`, 0, -WY - 34, { size: 14, color: '#fff3d6' });
  }
  function drinkPouch() {
    const x = day.x + 24, y = day.y - 40;
    ctx.fillStyle = '#c9e6ff'; ctx.strokeStyle = '#5a8fc8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, y, 22, 30, 5); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#e2542a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + 4, y + 2); ctx.lineTo(x - 12, y - 4); ctx.stroke();
  }
  function weakBone(x, y, t) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.4); ctx.globalAlpha = Math.min(1, t * 2);
    ctx.fillStyle = '#f3ecd8'; ctx.strokeStyle = '#c9603f'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(-30, -6, 60, 12, 6); ctx.fill();
    for (const [a, b] of [[-30, -7], [-30, 7], [30, -7], [30, 7]]) { ctx.beginPath(); ctx.arc(a, b, 8, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(120,90,70,.45)'; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(-20 + i * 7, (i % 2 ? 2 : -2), 2, 0, TAU); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(2, 0); ctx.lineTo(-2, 3); ctx.lineTo(4, 9); ctx.stroke();
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function drawStations() {
    for (const t of M.TASKS) {
      const id = t.id, info = TASK[id], [dx, dy] = dock(id), done = day.done.includes(id), here = day.station === id;
      if (info.wall === 'top') {
        const x = info.x, y = -WY;
        if (id === 'drink') { ctx.fillStyle = '#9aa6b8'; ctx.fillRect(x - 40, y, 80, 46); ctx.fillStyle = '#5fb3e8'; ctx.fillRect(x - 28, y + 10, 18, 26); ctx.fillStyle = '#c9e6ff'; for (const k of [0, 1, 2]) ctx.fillRect(x + 2 + k * 12, y + 14, 9, 20); }
        else { ctx.fillStyle = '#f4f0e6'; ctx.fillRect(x - 46, y, 30, 60); ctx.fillStyle = '#ed9fba'; ctx.beginPath(); ctx.roundRect(x - 6, y + 6, 18, 38, 5); ctx.fill(); ctx.fillStyle = '#7fb2e5'; ctx.fillRect(x + 20, y + 4, 8, 40); ctx.fillStyle = '#c0c8d4'; ctx.fillRect(x - 50, y, 84, 6); }
      } else if (info.wall === 'bottom') {
        const x = info.x, y = WY;
        if (id === 'toilet') {
          ctx.fillStyle = '#c4cbd6'; ctx.fillRect(x - 58, y - 150, 116, 150); ctx.fillStyle = '#e8ecf1'; ctx.fillRect(x - 50, y - 140, 100, 140);
          ctx.fillStyle = '#9aa6b8'; ctx.beginPath(); ctx.roundRect(x - 28, y - 34, 56, 34, 8); ctx.fill(); ctx.fillStyle = '#3e4a5e'; ctx.beginPath(); ctx.ellipse(x, y - 34, 18, 5, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = '#f4c26f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 30, y - 20); ctx.quadraticCurveTo(x + 46, y - 60, x + 36, y - 92); ctx.stroke();
          ctx.fillStyle = '#f4c26f'; ctx.beginPath(); ctx.moveTo(x + 28, y - 92); ctx.lineTo(x + 44, y - 92); ctx.lineTo(x + 40, y - 106); ctx.lineTo(x + 32, y - 106); ctx.fill();
          const spin = (day.yay?.key === 'toilet' ? 12 : 1.5) * time;
          ctx.strokeStyle = '#5a6a80'; ctx.lineWidth = 2.5; for (let i = 0; i < 3; i++) { const a = spin + i * TAU / 3; ctx.beginPath(); ctx.arc(x - 30, y - 110, 12, a, a + 1.2); ctx.stroke(); }
        } else if (id === 'exercise') {
          ctx.fillStyle = '#4a5468'; ctx.beginPath(); ctx.roundRect(x - 70, y - 18, 140, 18, 6); ctx.fill();
          ctx.strokeStyle = '#7d8798'; ctx.lineWidth = 2; const sh = (time * (day.ex ? 120 : 10)) % 18;
          for (let k = -70 + sh; k < 70; k += 18) { ctx.beginPath(); ctx.moveTo(x + k, y - 16); ctx.lineTo(x + k, y - 3); ctx.stroke(); }
          ctx.fillStyle = '#9aa6b8'; ctx.fillRect(x + 64, y - 70, 8, 56); ctx.fillRect(x + 50, y - 76, 30, 10);
        } else {
          ctx.fillStyle = '#9aa6b8'; ctx.fillRect(x - 54, y - 160, 108, 160); ctx.fillStyle = '#dfe5ec'; ctx.fillRect(x - 46, y - 150, 92, 140);
          ctx.fillStyle = '#20304a'; ctx.fillRect(x - 32, y - 136, 22, 110); ctx.fillStyle = '#5fb3e8'; ctx.fillRect(x - 32, y - 26 - 110 * day.tank, 22, 110 * day.tank);
          if (day.oops?.key === 'recycle:dump' && Math.sin(time * 12) > 0) { ctx.strokeStyle = '#ff6b5a'; ctx.lineWidth = 3; ctx.strokeRect(x - 35, y - 139, 28, 116); }
          ctx.strokeStyle = '#f4c26f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + 4, y - 120); ctx.bezierCurveTo(x + 40, y - 120, x + 4, y - 70, x + 36, y - 60); ctx.stroke();
          ctx.strokeStyle = '#7fd6e0'; ctx.beginPath(); ctx.moveTo(x + 4, y - 40); ctx.lineTo(x + 36, y - 40); ctx.stroke();
          if (day.yay?.key === 'recycle') for (let i = 0; i < 5; i++) { const f = (time * 0.9 + i / 5) % 1; ctx.fillStyle = f < 0.5 ? '#f4d35e' : '#7fd6e0'; ctx.beginPath(); ctx.arc(x + 4 + f * 34, y - 120 + f * 80, 4, 0, TAU); ctx.fill(); }
          label(`💧 ${Math.round(day.tank * 100)}%`, x, y + 26, { size: 12.5, color: '#bfeeff' });
        }
      } else {
        // 睡袋綁在右邊的牆上
        const y = info.y;
        ctx.fillStyle = '#c4cbd6'; ctx.fillRect(WX - 34, y - 110, 34, 220);
        if (!(day.station === 'sleep' && (day.done.includes('sleep') || day.yay?.key === 'sleep'))) { ctx.fillStyle = '#3d8a5f'; ctx.beginPath(); ctx.roundRect(WX - 30, y - 70, 26, 140, 12); ctx.fill(); }
        ctx.strokeStyle = '#f4c26f'; ctx.lineWidth = 3; for (const yy of [y - 40, y + 40]) { ctx.beginPath(); ctx.moveTo(WX - 34, yy); ctx.lineTo(WX, yy); ctx.stroke(); }
      }
      // 任務的標示圓圈
      const locked = !M.canDo(id, day.done), lx = info.wall === 'right' ? dx - 30 : dx, ly = info.wall === 'top' ? -WY + 122 : info.wall === 'bottom' ? WY - 122 : dy - 110;
      if (!here && !done && !busy()) { ctx.strokeStyle = locked ? 'rgba(120,130,150,.6)' : '#ff8a3d'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.lineDashOffset = -time * 20; ctx.beginPath(); ctx.arc(dx, dy, 52 + Math.sin(time * 3) * 3, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
      label(`${done ? '✅' : locked ? '🔒' : info.ico} ${L(info.name)}`, lx, ly, { size: 13, color: done ? '#fff3d6' : '#ffffff' });
    }
  }

  // ---------- 衛星住幾樓 ----------
  const RING = { leo: 92, meo: 170, geo: 252 }, R_EARTH = 60, TW0 = -0.4;
  const twAng = () => orb.earth + TW0;
  const unplaced = () => M.SATS.filter((s) => !orb.placed[s.id] && orb.trial?.id !== s.id).map((s) => s.id);
  const trayPos = (id) => orbitLayout().tray(M.SATS.findIndex((s) => s.id === id));
  function nearRing(x, y) {
    const { cx, cy } = orbitLayout(), d = Math.hypot(x - cx, y - cy);
    let best = null, bd = 40;
    for (const o of M.ORBITS) { const k = Math.abs(d - RING[o.id]); if (k < bd) { bd = k; best = o.id; } }
    return best;
  }
  function select(id) {
    if (tab !== 'orbit' || orb.phase !== 'place' || orb.placed[id] || orb.trial) return;
    ac(); orb.sel = orb.sel === id ? null : id; pop(560, 0.08); renderPanel();
  }
  /** 把衛星放到一層軌道上。放對就留下來繞，放錯會飄一下再回來。 */
  function place(id, ring, angle) {
    if (tab !== 'orbit' || orb.phase !== 'place' || orb.placed[id] || orb.trial || !RING[ring]) return false;
    ac(); orb.sel = null; orb.hover = null;
    const ok = M.fits(id, ring);
    const a = angle ?? (id === 'weather' ? twAng() : rnd(TAU));
    orb.ang[id] = (id === 'weather' && ring === 'geo') ? twAng() : a;
    orb.last = { id, ring, ok };
    if (ok) {
      orb.placed[id] = ring; ding(); floatText('✓', ...satXY(id));
      if (id === 'gps') orb.ghosts = [1, 2, 3, 4, 5].map((k) => orb.ang.gps + k * TAU / 6);
      if (M.SATS.every((s) => orb.placed[s.id])) { earn('orbits'); banner(T('🛰️ 五顆衛星都住對了！', '🛰️ All five satellites in place!')); boom(0.25); }
    } else {
      orb.trial = { id, ring, t: 0 }; buzz(); floatText(T('放錯層了！', 'Wrong floor!'), ...satXY(id));
    }
    renderPanel(); return ok;
  }
  function satXY(id) {
    const { cx, cy } = orbitLayout(), ring = orb.placed[id] || (orb.trial?.id === id ? orb.trial.ring : null);
    if (!ring) return trayPos(id);
    return [cx + Math.cos(orb.ang[id]) * RING[ring], cy + Math.sin(orb.ang[id]) * RING[ring]];
  }
  function stepOrbit(dt) {
    const w = (TAU / M.DAY_SEC) * dt;
    orb.earth -= w;   // 從北極上面看，地球是逆時針轉
    for (const s of M.SATS) {
      const ring = orb.placed[s.id] || (orb.trial?.id === s.id ? orb.trial.ring : null);
      if (ring) orb.ang[s.id] -= (TAU / M.periodSec(ring)) * dt;
    }
    orb.ghosts = orb.ghosts.map((a) => a - (TAU / M.periodSec('meo')) * dt);
    if (orb.trial) { orb.trial.t += dt; if (orb.trial.t > 3.8) { orb.trial = null; pop(300, 0.08); renderPanel(); } }
    if (orb.phase === 'junk' && orb.junk) stepJunk(dt);
  }
  function drawSat(id, x, y, s = 1, glow = null) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (glow) { ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 36, 0, TAU); ctx.fill(); }
    if (id === 'iss') {
      ctx.fillStyle = '#c9cfd8'; ctx.fillRect(-34, -2.5, 68, 5);
      ctx.fillStyle = '#b8862e'; for (const k of [-30, -20, 20, 30]) { ctx.fillRect(k - 4, -22, 8, 18); ctx.fillRect(k - 4, 4, 8, 18); }
      ctx.fillStyle = '#f2f4f7'; ctx.beginPath(); ctx.roundRect(-9, -7, 18, 14, 4); ctx.fill(); ctx.fillRect(-3, -16, 6, 32);
    } else {
      const body = { camera: '#e8e2d0', gps: '#f4c26f', weather: '#dfe7ef', tv: '#e7d3f5' }[id];
      ctx.fillStyle = '#2f5fa8'; ctx.strokeStyle = '#8fb7f0'; ctx.lineWidth = 1;
      for (const d of [-1, 1]) { ctx.fillRect(d > 0 ? 12 : -32, -7, 20, 14); ctx.strokeRect(d > 0 ? 12 : -32, -7, 20, 14); ctx.beginPath(); ctx.moveTo(d * 6, 0); ctx.lineTo(d * 12, 0); ctx.stroke(); }
      ctx.fillStyle = body; ctx.beginPath(); ctx.roundRect(-11, -11, 22, 22, 4); ctx.fill();
      if (id === 'camera') { ctx.fillStyle = '#1b2530'; ctx.beginPath(); ctx.arc(0, 6, 7, 0, TAU); ctx.fill(); ctx.fillStyle = '#7fd6e0'; ctx.beginPath(); ctx.arc(-2, 4, 2.5, 0, TAU); ctx.fill(); }
      if (id === 'gps') { ctx.strokeStyle = '#7a4f10'; ctx.lineWidth = 2; for (const k of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(k, 11); ctx.lineTo(k, 18); ctx.stroke(); } }
      if (id === 'weather') { ctx.fillStyle = '#5a6a80'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-2, -2, 2.5, 0, TAU); ctx.fill(); }
      if (id === 'tv') { ctx.fillStyle = '#f2f4f7'; ctx.beginPath(); ctx.ellipse(0, -15, 12, 6, 0, Math.PI, TAU); ctx.fill(); ctx.strokeStyle = '#8d97a8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(0, -19); ctx.stroke(); }
    }
    ctx.restore();
  }
  function drawEarth(cx, cy, r, rot) {
    const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r);
    g.addColorStop(0, '#5fb3e8'); g.addColorStop(1, '#1d5aa8');
    ctx.fillStyle = 'rgba(127,214,224,.18)'; ctx.beginPath(); ctx.arc(cx, cy, r + 8, 0, TAU); ctx.fill();
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip();
    ctx.fillStyle = '#5fa860';
    for (const [a, d, s] of [[0, 0.62, 0.32], [1.3, 0.7, 0.26], [2.4, 0.55, 0.3], [3.6, 0.72, 0.22], [4.6, 0.6, 0.28], [5.5, 0.75, 0.2]]) { const aa = a + rot; ctx.beginPath(); ctx.ellipse(cx + Math.cos(aa) * r * d, cy + Math.sin(aa) * r * d, r * s, r * s * 0.6, aa, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#f4f8fb'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.24, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(3,8,24,.5)'; ctx.fillRect(cx, cy - r, r, r * 2);   // 太陽在左邊，右半邊是晚上
    ctx.restore();
  }
  function drawOrbit() {
    if (orb.phase !== 'place') { drawJunk(); return; }
    stars();
    const lay = orbitLayout(), { cx, cy } = lay;
    // 三層軌道
    for (const o of M.ORBITS) {
      const r = RING[o.id], hot = orb.hover === o.id || (orb.sel && !orb.drag);
      ctx.strokeStyle = orb.hover === o.id ? '#ffd95a' : { leo: '#7fd6e0', meo: '#9fe3b4', geo: '#ed9fba' }[o.id];
      ctx.globalAlpha = hot ? 0.95 : 0.55; ctx.lineWidth = orb.hover === o.id ? 6 : 3; ctx.setLineDash([10, 9]);
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    drawEarth(cx, cy, R_EARTH, orb.earth);
    // 台灣
    const ta = twAng(), tx = cx + Math.cos(ta) * R_EARTH * 0.62, ty = cy + Math.sin(ta) * R_EARTH * 0.62;
    ctx.fillStyle = '#ff5a4a'; ctx.beginPath(); ctx.arc(tx, ty, 5.5, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    if (orb.placed.weather) {
      const [wx, wy] = satXY('weather');
      ctx.strokeStyle = 'rgba(255,217,90,.8)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(wx, wy); ctx.stroke(); ctx.setLineDash([]);
    }
    // GPS 的同伴
    ctx.globalAlpha = 0.4; for (const a of orb.ghosts) drawSat('gps', cx + Math.cos(a) * RING.meo, cy + Math.sin(a) * RING.meo, 0.7); ctx.globalAlpha = 1;
    // 軌道上的衛星
    for (const s of M.SATS) {
      const ring = orb.placed[s.id] || (orb.trial?.id === s.id ? orb.trial.ring : null); if (!ring) continue;
      const [x, y] = satXY(s.id), trial = orb.trial?.id === s.id;
      if (ring === 'leo') { ctx.strokeStyle = 'rgba(127,214,224,.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, RING.leo, orb.ang[s.id], orb.ang[s.id] + 0.9); ctx.stroke(); }
      drawSat(s.id, x, y, 1.05, trial ? 'rgba(255,90,74,.35)' : null);
      if (trial) label('✗ ' + L(SAT[s.id].name), x, y - 34, { size: 12.5, color: '#ffb3a8' });
    }
    if (orb.placed.weather) { const [wx, wy] = satXY('weather'); label(T('從台灣看：不會動！', 'Seen from Taiwan: not moving!'), wx, wy + (wy > cy ? 36 : -34), { size: 12.5, color: '#ffe9a8' }); }
    label(T('台灣', 'Taiwan'), tx, ty - 14, { size: 11.5, color: '#ffd9d4' });
    // 軌道名稱
    for (const o of M.ORBITS) {
      const r = RING[o.id], a = portrait() ? -Math.PI / 2 : -Math.PI / 2 - 0.62;
      label(`${L(RING_NAME[o.id])} · ${L(RING_INFO[o.id])}`, cx + Math.cos(a) * r, cy + Math.sin(a) * r - 2, { size: portrait() ? 11 : 12, color: { leo: '#bff4f8', meo: '#c8f5d5', geo: '#ffd3e2' }[o.id] });
    }
    // 托盤上還沒放的衛星
    for (const id of unplaced()) {
      if (orb.drag?.id === id) continue;
      const [x, y] = trayPos(id), b = Math.sin(time * 2 + x * 0.01) * 3, sel = orb.sel === id;
      ctx.fillStyle = sel ? 'rgba(244,194,111,.35)' : 'rgba(255,255,255,.08)'; ctx.strokeStyle = sel ? '#f4c26f' : 'rgba(255,255,255,.25)'; ctx.lineWidth = sel ? 3 : 1.5;
      ctx.beginPath(); ctx.arc(x, y + b, 40, 0, TAU); ctx.fill(); ctx.stroke();
      drawSat(id, x, y + b - 4, 1.2);
      label(L(portrait() ? SAT[id].short : SAT[id].name), x, y + 50, { size: 11.5, color: sel ? '#ffe9a8' : '#dbe6f2' });
    }
    if (orb.drag) { drawSat(orb.drag.id, orb.drag.x, orb.drag.y, 1.3, 'rgba(255,217,90,.25)'); }
    if (orb.phase === 'place' && !orb.last && !orb.drag && unplaced().length === M.SATS.length) {
      const [x, y] = trayPos('iss'), t = (time * 0.7) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '40px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('👆', x + 30 + t * 60, y + 20 - (portrait() ? t * 60 : 0)); ctx.globalAlpha = 1;
    }
  }

  // ---------- 太空垃圾 ----------
  const ISSX = -250, LANE_Y = [-150, -55, 40];
  function startJunk() {
    ac(); orb.phase = 'junk'; orb.junkView = true;
    orb.junk = { lane: 1, y: LANE_Y[1], items: [], wave: 0, waveT: 1.4, speckT: 2.4, dodged: 0, shields: M.SHIELDS, over: 0, won: false, note: 'start', noteT: 0, fire: 0, drift: 0 };
    renderPanel();
  }
  function move(dir) {
    const j = orb.junk; if (tab !== 'orbit' || orb.phase !== 'junk' || !j || j.over || j.lost || j.won) return;
    const n = clamp(j.lane + dir, 0, M.LANES - 1); if (n === j.lane) return;
    ac(); j.lane = n; j.fire = 0.5; burst('lowpass', 700, 200, 0.4, 0.22); updateJunk(true);
  }
  function spawnWave(j) {
    const pair = j.wave >= 3 && j.wave % 3 === 0;
    let lanes;
    if (j.wave === 0) lanes = [j.lane];
    else if (pair) { const free = Math.floor(rnd(M.LANES)); lanes = [0, 1, 2].filter((k) => k !== free); }
    else lanes = [Math.floor(rnd(M.LANES))];
    for (const lane of lanes) j.items.push({ big: true, lane, x: 560, rot: rnd(TAU), spin: rnd(-2, 2), pts: Array.from({ length: 8 }, (_, i) => [i * TAU / 8, rnd(0.6, 1.1)]), done: false });
    j.wave++;
  }
  // 防護罩撞光了：停下來讓隊長說為什麼，按「再閃一次」才重來
  function retryJunk() {
    const j = orb.junk; if (!j) return;
    ac(); Object.assign(j, { items: j.items.filter((it) => !it.big), dodged: 0, shields: M.SHIELDS, over: 0, lost: false, wave: 0, waveT: 1.4, note: 'again', noteT: 3 });
    renderPanel();
  }
  function stepJunk(dt) {
    const j = orb.junk;
    j.y += (LANE_Y[j.lane] - j.y) * Math.min(1, dt * 9); j.fire = Math.max(0, j.fire - dt); j.drift += dt * 160; j.noteT = Math.max(0, j.noteT - dt);
    if (j.won) { for (const it of j.items) { it.x -= (it.big ? 280 : 330) * dt; if (it.big) it.rot += it.spin * dt; } return; }
    if (j.lost) return;
    if (j.over) { j.over -= dt; if (j.over <= 0) { j.over = 0; j.lost = true; renderPanel(); } return; }
    j.waveT -= dt; if (j.waveT <= 0) { spawnWave(j); j.waveT = j.wave % 3 === 0 ? 2.6 : 2.1; }
    j.speckT -= dt; if (j.speckT <= 0) { const lane = Math.floor(rnd(M.LANES)); for (let i = 0; i < 4; i++) j.items.push({ big: false, lane, x: 520 + i * 18, dy: rnd(-14, 14) }); j.speckT = rnd(1.4, 2.4); }
    const near = LANE_Y.reduce((b, y, k) => (Math.abs(y - j.y) < Math.abs(LANE_Y[b] - j.y) ? k : b), 0);
    for (const it of j.items) {
      it.x -= (it.big ? 280 : 330) * dt; if (it.big) it.rot += it.spin * dt;
      if (it.hit || it.done) continue;
      if (M.hits(near, it.lane, it.x - ISSX)) {
        it.hit = true;
        if (it.big) {
          j.shields--; boom(0.45); if (!reduce) shake = 0.4; floatText(T('砰！', 'Crash!'), ISSX, j.y - 40);
          for (let i = 0; i < 6; i++) j.items.push({ big: false, lane: it.lane, x: it.x + rnd(-10, 30), dy: rnd(-30, 30), frag: true, vy: rnd(-60, 60), hit: true });
          j.note = 'hit'; j.noteT = 3;
          if (j.shields <= 0) { j.over = 1.8; j.note = 'over'; j.noteT = 3; tone('sine', 300, 120, 0.6, 0.18); }
          renderPanel();
        } else { tone('sine', 1500, 1200, 0.08, 0.05); j.note = j.note === 'start' || j.noteT <= 0 ? 'speck' : j.note; if (j.note === 'speck') j.noteT = 2.2; it.spark = 0.3; }
      } else if (it.big && it.x < ISSX - 60) {
        it.done = true; j.dodged++; pop(820, 0.1);
        if (j.dodged >= M.DODGE_GOAL) { j.won = true; orb.phase = 'done'; earn('junk'); ding(); boom(0.3); banner(T('🛡️ 太空站安全了！', '🛡️ The station is safe!')); renderPanel(); }
        else updateJunk(true);
      }
      if (it.frag) it.dy += it.vy * dt;
      if (it.spark) it.spark = Math.max(0, it.spark - dt);
    }
    j.items = j.items.filter((it) => it.x > -520);
    updateJunk();
  }
  function drawISSBig(x, y) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#c9cfd8'; ctx.fillRect(-80, -4, 160, 8);
    ctx.fillStyle = '#b8862e'; ctx.strokeStyle = '#7a5a1e'; ctx.lineWidth = 1.5;
    for (const k of [-70, -48, 48, 70]) for (const d of [-1, 1]) { ctx.fillRect(k - 8, d > 0 ? 6 : -50, 16, 44); ctx.strokeRect(k - 8, d > 0 ? 6 : -50, 16, 44); }
    ctx.fillStyle = '#f2f4f7'; ctx.beginPath(); ctx.roundRect(-30, -11, 60, 22, 8); ctx.fill(); ctx.fillRect(-8, -30, 16, 60);
    ctx.fillStyle = '#e8ecf1'; ctx.fillRect(-26, 16, 14, 26); ctx.fillRect(12, 16, 14, 26);
    ctx.restore();
  }
  function drawJunk() {
    const j = orb.junk || { y: LANE_Y[1], items: [], fire: 0, drift: 0, lane: 1 };
    stars(j.drift);
    // 地球的邊
    const g = ctx.createRadialGradient(0, 1500, 1200, 0, 1500, 1380); g.addColorStop(0, '#1d5aa8'); g.addColorStop(0.92, '#5fb3e8'); g.addColorStop(1, 'rgba(127,214,224,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 1500, 1380, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 8; i++) { const x = ((i * 140 - j.drift * 0.5) % 1120 + 1120) % 1120 - 560; ctx.beginPath(); ctx.ellipse(x, 160 + Math.abs(x) * 0.06, 50, 9, 0, 0, TAU); ctx.fill(); }
    // 三條路
    LANE_Y.forEach((y, k) => { ctx.strokeStyle = k === j.lane ? 'rgba(255,217,90,.45)' : 'rgba(255,255,255,.14)'; ctx.lineWidth = 2; ctx.setLineDash([14, 14]); ctx.lineDashOffset = j.drift * 0.3; ctx.beginPath(); ctx.moveTo(-420, y); ctx.lineTo(420, y); ctx.stroke(); ctx.setLineDash([]); });
    // 垃圾
    for (const it of j.items) {
      const y = LANE_Y[it.lane] + (it.dy || 0);
      if (it.big) {
        if (it.hit) continue;
        if (it.x > 400) { if (Math.sin(time * 10) > -0.2) label(T('⚠️ 雷達：大垃圾！', '⚠️ Radar: big junk!'), 360, y, { size: 13, color: '#ffb3a8', align: 'right' }); continue; }
        ctx.save(); ctx.translate(it.x, y); ctx.rotate(it.rot);
        ctx.fillStyle = '#9aa3b0'; ctx.strokeStyle = '#4a5468'; ctx.lineWidth = 2; ctx.beginPath(); it.pts.forEach(([a, r], i) => { const px = Math.cos(a) * 30 * r, py = Math.sin(a) * 30 * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2f5fa8'; ctx.fillRect(4, -6, 22, 10);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,90,74,.85)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(it.x, y, 40 + Math.sin(time * 6) * 3, 0, TAU); ctx.stroke();
      } else if (!it.hit || it.frag) {
        ctx.fillStyle = it.frag ? '#c9cfd8' : '#8d97a8'; ctx.beginPath(); ctx.arc(it.x, y, it.frag ? 4 : 3.2, 0, TAU); ctx.fill();
      }
      if (it.spark) { ctx.strokeStyle = `rgba(127,214,224,${it.spark * 3})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(ISSX + 30, j.y, 60, -0.9, 0.9); ctx.stroke(); }
    }
    // 太空站
    if (j.fire > 0) { ctx.fillStyle = `rgba(255,170,60,${j.fire * 1.6})`; const up = LANE_Y[j.lane] < j.y; ctx.beginPath(); ctx.moveTo(ISSX - 6, j.y + (up ? 30 : -30)); ctx.lineTo(ISSX + 6, j.y + (up ? 30 : -30)); ctx.lineTo(ISSX, j.y + (up ? 70 : -70)); ctx.fill(); }
    drawISSBig(ISSX, j.y);
    if (j.over) { ctx.fillStyle = `rgba(255,90,74,${0.25 + 0.15 * Math.sin(time * 10)})`; ctx.beginPath(); ctx.arc(ISSX, j.y, 90, 0, TAU); ctx.fill(); }
    label(T('國際太空站', 'Space station'), ISSX, j.y + 62, { size: 12.5, color: '#fff3d6' });
    if (orb.phase === 'junk' && j.dodged === 0 && j.wave <= 1 && !j.over) { const t = (time * 0.8) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '38px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', ISSX + 40, j.y - 90 - t * 30); ctx.globalAlpha = 1; }
  }

  // ---------- 版面 ----------
  function dayTalk() {
    if (day.finished) return T(`晚安！睡一覺起來，太空站已經繞地球一整天、<b>看了 ${M.sunrisesIn(M.DAY_MIN)} 次日出</b>。接下來，看看外面的人造衛星住在<b>哪一層樓</b>！`, `Good night! By the time you wake up the station has gone round Earth for a whole day and <b>seen ${M.sunrisesIn(M.DAY_MIN)} sunrises</b>. Next, find out which <b>floor</b> each satellite lives on!`);
    if (day.oops) { const [id, opt] = day.oops.key.split(':'); return `<b>${T('哎呀！', 'Oops!')}</b> ${L(TASK[id].oops[opt])}`; }
    if (day.yay) return L(TASK[day.yay.key].yes);
    if (day.ex) return T(`跑起來了！彈力帶把你拉在跑步機上。<b>再按 ${M.EXERCISE_TAPS - day.taps} 下</b>。`, `Running! The bungees hold you on the treadmill. <b>${M.EXERCISE_TAPS - day.taps} more taps</b>.`);
    if (day.noteT > 0 && day.note === 'midair') return T('飄在半空中，<b>沒有東西可以推</b>！只能等身體飄到牆邊，抓住了才能再推。', 'You are floating in mid-air with <b>nothing to push against</b>! Wait until you reach a wall, grab on, then push again.');
    if (day.noteT > 0 && day.note === 'bonk') return T('咚！<b>推太大力，撞到頭了</b>。在太空，一推就會一直飄，輕輕推就夠了。', 'Bonk! <b>You pushed too hard and bumped your head</b>. In space one push keeps you going, so a gentle push is enough.');
    if (day.noteT > 0 && day.note === 'locked') return T('還有任務沒做完，<b>先別睡</b>！做完另外五個任務再回來。', 'There are still jobs to do, <b>no sleeping yet</b>! Come back after the other five.');
    if (day.noteT > 0 && day.note === 'pull') return T('要<b>按住、往後拉、再放手</b>才推得動喔！也可以直接點一個任務。', 'You need to <b>press, pull back and let go</b> to push! Or just tap a job.');
    if (!day.at) return T('咻——手往一邊推，<b>身體就往另一邊飄</b>！在太空沒有東西擋你，會一直飄到牆邊。', 'Whoosh! Push one way and <b>your body floats the other way</b>! Nothing stops you in space, so you keep going until you reach a wall.');
    if (day.station && !day.done.includes(day.station) && M.canDo(day.station, day.done)) return T(`到了「${L(TASK[day.station].name)}」！${L(TASK[day.station].ask)}選一個做法。`, `You reached “${L(TASK[day.station].name)}”! ${L(TASK[day.station].ask)} Pick a way.`);
    if (!day.started) return T('歡迎來到國際太空站！這裡什麼都會飄。<b>按住太空人往後拉，放手</b>，就會推牆飄出去——往一邊推，身體就往另一邊飄。', 'Welcome to the International Space Station! Everything floats here. <b>Press on the astronaut, pull back and let go</b> to push off the wall. Push one way and you float the other way.');
    if (day.done.length === M.TASKS.length - 1) return T('五個任務都做完了！好睏……推牆飄到<b>右邊牆上的睡袋</b>。', 'Five jobs done! So sleepy… push off and float to the <b>sleeping bag on the right wall</b>.');
    return T('抓住牆了。下一個任務在哪裡？<b>拉開、放手</b>推牆飄過去，或點下面的任務。', 'Holding on to the wall. Where is the next job? <b>Pull back and let go</b> to push off, or tap a job below.');
  }
  function orbitTalk() {
    if (orb.phase === 'done') return T(`太空站安全了！真的太空站大約<b>一年要閃一次</b>太空垃圾：地面雷達算出危險，太空站就點火把軌道升高一點點。`, `The station is safe! The real station dodges space junk <b>about once a year</b>: radar on the ground spots the danger and the station fires its thrusters to climb a little.`);
    if (orb.phase === 'junk') {
      const j = orb.junk;
      if (j.lost) return T('防護罩撐不住了！大垃圾<b>一塊接一塊撞上來</b>。雷達的紅圈一出現就<b>早一點按上、下換路</b>，兩塊一起來的時候，找中間空出來的那條路。', 'The shields gave out! Big pieces <b>kept crashing in</b>. As soon as a red radar ring appears, <b>press Up or Down early</b> to change lanes, and when two come at once, take the empty lane.');
      if (j.noteT > 0 && j.note === 'hit') return T('砰！被大垃圾撞到，還<b>撞出更多小碎片</b>。太空垃圾撞來撞去，會越來越多！', 'Crash! A big piece hit us and <b>broke into even more bits</b>. Space junk crashing into space junk makes more and more of it!');
      if (j.noteT > 0 && j.note === 'over') return T('防護罩撐不住了！<b>重來一次</b>，看到雷達警告就早一點換路。', 'The shields gave out! <b>Try again</b>, and change lanes as soon as the radar warns you.');
      if (j.noteT > 0 && j.note === 'speck') return T('叮！很小的碎屑打到<b>防護罩</b>，擋住了。太小的雷達看不到，只能靠防護罩。', 'Ping! A tiny speck hit the <b>shield</b> and was stopped. Bits that small are invisible to radar, so the shield has to do the job.');
      return T('軌道上有好多太空垃圾！大塊的<b>雷達追蹤得到</b>（紅圈）。<b>按上、下</b>讓太空站點火換一條路，閃開它們！', 'Orbit is full of space junk! Radar can <b>track the big pieces</b> (red rings). <b>Tap up or down</b> to fire the thrusters, change lanes and dodge them!');
    }
    if (orb.trial) { const s = SAT[orb.trial.id]; return `<b>${T('放錯層了！', 'Wrong floor!')}</b> ${L(s.no[orb.trial.ring])}`; }
    if (M.SATS.every((s) => orb.placed[s.id])) return T('五顆衛星都住進對的樓層了！看那顆氣象衛星：它和台灣<b>一起轉</b>，從地上看好像不動。下一關：<b>太空垃圾</b>！', 'All five satellites are on the right floor! Look at the weather satellite: it turns <b>together with Taiwan</b>, so from the ground it seems to stand still. Next level: <b>space junk</b>!');
    if (orb.sel) return T(`「${L(SAT[orb.sel].name)}」的工作：${L(SAT[orb.sel].job)}要住哪一層？`, `The ${L(SAT[orb.sel].name)}'s job: ${L(SAT[orb.sel].job)} Which floor?`);
    if (orb.last?.ok) return L(SAT[orb.last.id].ok);
    return T('地球外面像一棟大樓，有<b>三層</b>：低軌道、中軌道和地球同步軌道。把衛星<b>拖到</b>最適合它工作的那一層！（點衛星可以先看它的工作）', 'Space around Earth is like a building with <b>three floors</b>: low, medium and geostationary orbit. <b>Drag</b> each satellite to the floor that suits its job! (Tap one first to read its job.)');
  }
  const badgeRow = () => `<div class="dex"><h3>${T('徽章冊', 'Badge book')}<span>${badges.length} / ${BADGES.length}</span></h3>
    <div class="row badges">${BADGES.map(([id, ico]) => `<div class="${badges.includes(id) ? 'got' : 'locked'}${freshBadge === id ? ' fresh' : ''}" title="${id === 'orbits' ? T('衛星住對樓層', 'Satellites placed') : id === 'junk' ? T('閃開太空垃圾', 'Junk dodged') : L(TASK[id].name)}"><span class="big">${ico}</span></div>`).join('')}</div></div>`;
  function bodyReport() {
    const ex = day.done.includes('exercise'), bad = day.skipped && !ex;
    const pct = ex ? 88 : bad ? 22 : 60, col = ex ? '#7ee0a0' : bad ? '#ff6b5a' : '#f4c26f';
    return `<div class="report body"><h3>🩺 ${T('身體報告', 'Body report')}</h3>
      <p><span>📏 ${T('身高', 'Height')}</span><b>${T(`住久了最多 +${Math.round(M.growCm(180))} 公分`, `up to +${Math.round(M.growCm(180))} cm over time`)}</b><small>${T('脊椎沒有被重力壓著，會鬆開一點（180 公分的人）', 'No gravity squeezes your spine, so it stretches a bit (for a 180 cm person)')}</small></p>
      <p><span>🎈 ${T('臉', 'Face')}</span><b>${T('變圓圓的', 'Puffy and round')}</b><small>${T('血液和水不再被拉到腳，跑到頭上來', 'Blood and water are no longer pulled to your feet, so they move up to your head')}</small></p>
      <p><span>🦴 ${T('骨頭和肌肉', 'Bones & muscles')}</span><b style="color:${col}">${ex ? T('有運動，保住大部分', 'Exercised: mostly kept') : bad ? T('半年不運動：變很弱！', 'Six months, no exercise: very weak!') : T('今天還沒運動', 'No exercise yet today')}</b><i class="bar"><em style="width:${pct}%;background:${col}"></em></i></p></div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const stage = $('.stage'); if (stage) stage.dataset.tab = tab;
    if (tab === 'day') {
      const id = day.station, info = id && TASK[id], open = info && !day.done.includes(id) && M.canDo(id, day.done) && day.at;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${dayTalk()}</p></div>
        ${day.finished ? `<div class="result"><div class="head"><span class="big">🌙</span><h3>${T('過完太空站的一天！', 'A whole day on the station!')}<small>${T(`6 個任務 · ${M.sunrisesIn(M.DAY_MIN)} 次日出`, `6 jobs · ${M.sunrisesIn(M.DAY_MIN)} sunrises`)}</small></h3></div></div>
          <button class="cta next" id="next" type="button">${T('下一步：衛星住幾樓？ →', 'Next: which floor for each satellite? →')}</button>
          <button class="ghost" id="day-again" type="button">⟲ ${T('再過一天', 'Live another day')}</button>` : ''}
        ${open && !day.ex ? `<div class="taskcard"><h3>${info.ico} ${L(info.name)}</h3><p>${L(info.ask)}</p><div class="opts">${Object.entries(info.opt).map(([k, v]) => `<button type="button" id="o-${k}" data-opt="${k}" class="${(day.tried[id] || []).includes(k) ? 'tried' : ''}" ${day.oops || day.yay ? 'disabled' : ''}>${L(v)}</button>`).join('')}</div></div>` : ''}
        ${day.ex ? `<button class="cta run" id="run" type="button">🏃 ${T('跑！', 'Run!')} <small>${T(`${day.taps * 15} 分鐘 / ${M.EXERCISE_HOURS} 小時`, `${day.taps * 15} min / ${M.EXERCISE_HOURS} h`)}</small></button><div class="meter"><span class="bar"><i id="m-run" style="width:${(day.taps / M.EXERCISE_TAPS) * 100}%"></i></span></div>` : ''}
        ${day.finished ? '' : `<div class="jobs" role="group" aria-label="${T('六個任務', 'Six jobs')}">${M.TASKS.map((t) => { const d = day.done.includes(t.id), lk = !M.canDo(t.id, day.done); return `<button type="button" id="g-${t.id}" data-go="${t.id}" class="${d ? 'done' : ''}${day.station === t.id ? ' here' : ''}" ${busy() || !day.at || day.station === t.id ? 'disabled' : ''}><span class="big">${d ? '✅' : lk ? '🔒' : TASK[t.id].ico}</span><span>${L(TASK[t.id].name)}</span></button>`; }).join('')}</div>`}
        ${bodyReport()}
        ${badgeRow()}`;
      panel.querySelectorAll('[data-opt]').forEach((b) => { b.onclick = () => choose(b.dataset.opt); });
      panel.querySelectorAll('[data-go]').forEach((b) => { b.onclick = () => go(b.dataset.go); });
      $('#run')?.addEventListener('click', run);
      $('#next')?.addEventListener('click', () => setTab('orbit'));
      $('#day-again')?.addEventListener('click', resetDay);
    } else if (orb.phase === 'place') {
      const all = M.SATS.every((s) => orb.placed[s.id]);
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${orbitTalk()}</p></div>
        ${all ? `<button class="cta next" id="junk" type="button">${T('下一關：閃開太空垃圾 →', 'Next level: dodge the space junk →')}</button>` : `
        <div class="sats" role="group" aria-label="${T('五顆衛星', 'Five satellites')}">${M.SATS.map((s) => `<button type="button" id="s-${s.id}" data-sat="${s.id}" aria-pressed="${orb.sel === s.id}" class="${orb.placed[s.id] ? 'done' : ''}" ${orb.placed[s.id] || orb.trial ? 'disabled' : ''}><span class="big">${orb.placed[s.id] ? '✅' : SAT[s.id].ico}</span><span>${L(SAT[s.id].name)}</span></button>`).join('')}</div>
        <div class="rings">${M.ORBITS.map((o) => `<button type="button" id="r-${o.id}" data-ring="${o.id}" ${orb.sel && !orb.trial ? '' : 'disabled'}><b>${L(RING_NAME[o.id])}</b><small>${L(RING_INFO[o.id])}</small></button>`).join('')}</div>`}
        ${!all && badges.includes('orbits') ? `<button class="ghost" id="skip-junk" type="button">🛡️ ${T('上次放對過了：直接去閃太空垃圾 →', 'Done this before: skip to dodging space junk →')}</button>` : ''}
        <div class="report"><h3>🏢 ${T('衛星住哪一層', 'Who lives on which floor')}</h3>${M.ORBITS.map((o) => `<p><span>${L(RING_NAME[o.id])}</span><b>${M.SATS.filter((s) => orb.placed[s.id] === o.id).map((s) => SAT[s.id].ico).join(' ') || '—'}</b></p>`).join('')}</div>
        ${badgeRow()}`;
      panel.querySelectorAll('[data-sat]').forEach((b) => { b.onclick = () => select(b.dataset.sat); });
      panel.querySelectorAll('[data-ring]').forEach((b) => { b.onclick = () => orb.sel && place(orb.sel, b.dataset.ring); });
      $('#junk')?.addEventListener('click', startJunk);
      $('#skip-junk')?.addEventListener('click', startJunk);   // 重新整理後衛星要重放；放對過（有徽章）的可以直接玩下一關
    } else {
      const j = orb.junk, done = orb.phase === 'done';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${orbitTalk()}</p></div>
        ${done ? `<div class="result"><div class="head"><span class="big">🛡️</span><h3>${T('太空站安全了！', 'The station is safe!')}<small>${T(`閃過 ${M.DODGE_GOAL} 塊大垃圾`, `${M.DODGE_GOAL} big pieces dodged`)}</small></h3></div></div>
          <button class="ghost" id="junk-again" type="button">⟲ ${T('再閃一次', 'Dodge again')}</button><button class="ghost" id="orbit-again" type="button">🛰️ ${T('重新放衛星', 'Place the satellites again')}</button>`
    : j && j.lost ? `<div class="result"><div class="head"><span class="big">💥</span><h3>${T('防護罩撞光了', 'Shields gone')}<small>${T(`閃過 ${j.dodged} / ${M.DODGE_GOAL} 塊`, `${j.dodged} / ${M.DODGE_GOAL} dodged`)}</small></h3></div></div>
          <button class="cta" id="junk-retry" type="button">🔧 ${T('再閃一次', 'Dodge again')}</button>`
    : `<div class="pad"><button class="cta" id="up" type="button">⬆️ ${T('往上', 'Up')}</button><button class="cta" id="down" type="button">⬇️ ${T('往下', 'Down')}</button></div>
        <div class="meters"><div class="meter"><span>${T('閃過的大垃圾', 'Big pieces dodged')}</span><b id="m-dodge"></b><span class="bar"><i id="m-dodgebar"></i></span></div>
          <div class="meter"><span>🛡️ ${T('防護罩', 'Shields')}</span><b id="m-shield"></b></div></div>`}
        <p class="fact">🛰️ ${T(`雷達追蹤得到的大垃圾（壘球大小以上）至少 <b>${M.DEBRIS_TRACKED.toLocaleString()}</b> 件；彈珠大小以上超過 <b>${(M.DEBRIS_MARBLE / 10000)} 萬</b>件；更小的有好幾百萬件。`, `Radar tracks at least <b>${M.DEBRIS_TRACKED.toLocaleString()}</b> big pieces (softball size or larger). Over <b>${M.DEBRIS_MARBLE.toLocaleString()}</b> are marble-sized or bigger, and there are millions of smaller bits.`)}</p>
        ${badgeRow()}`;
      $('#up')?.addEventListener('click', () => move(-1));
      $('#down')?.addEventListener('click', () => move(1));
      $('#junk-again')?.addEventListener('click', startJunk);
      $('#junk-retry')?.addEventListener('click', retryJunk);
      $('#orbit-again')?.addEventListener('click', resetOrbit);
      junkKey = ''; updateJunk(true);
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    updateDay(true);
  }
  function resetOrbit() { Object.assign(orb, { phase: 'place', placed: {}, ang: {}, sel: null, drag: null, hover: null, trial: null, last: null, ghosts: [], junk: null, junkView: false }); freshBadge = null; renderPanel(); }
  let dayKey = '', junkKey = '';
  function updateDay(force) {
    if (tab !== 'day' || !canvas) return;
    const key = `${day.done.length}|${day.station}|${day.at}|${Math.floor(day.min / 30)}`;
    if (key === dayKey && !force) return; dayKey = key;
    const talk = $('#talk'); if (talk) { const t = dayTalk(); if (talk.innerHTML !== t) talk.innerHTML = t; }
    const r = $('#run'); if (r) r.querySelector('small').textContent = T(`${day.taps * 15} 分鐘 / ${M.EXERCISE_HOURS} 小時`, `${day.taps * 15} min / ${M.EXERCISE_HOURS} h`);
    const m = $('#m-run'); if (m) m.style.width = `${(day.taps / M.EXERCISE_TAPS) * 100}%`;
    canvas.setAttribute('aria-label', T(`太空站裡面：太空人${day.at ? '抓著牆' : '正在飄'}，完成 ${day.done.length} / 6 個任務，時間 ${clock(day.min)}，看過 ${M.sunrisesIn(day.min)} 次日出。`, `Inside the space station: the astronaut is ${day.at ? 'holding a wall' : 'floating'}, ${day.done.length} of 6 jobs done, time ${clock(day.min)}, ${M.sunrisesIn(day.min)} sunrises seen.`));
  }
  function updateJunk(force) {
    const j = orb.junk; if (tab !== 'orbit' || !j || !$('#m-dodge')) return;
    const key = `${j.dodged}|${j.shields}|${j.note}|${j.noteT > 0}|${!!j.lost}`;
    if (key === junkKey && !force) return; junkKey = key;
    $('#talk').innerHTML = orbitTalk();
    $('#m-dodge').innerHTML = `${j.dodged} <small>/ ${M.DODGE_GOAL}</small>`;
    $('#m-dodgebar').style.width = `${(j.dodged / M.DODGE_GOAL) * 100}%`;
    $('#m-shield').innerHTML = '🛡️'.repeat(Math.max(0, j.shields)) + '<span class="lost">🛡️</span>'.repeat(M.SHIELDS - Math.max(0, j.shields));
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; $('#float').replaceChildren(); day.aim = null; orb.drag = null;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('太空軌道生活指南', 'A guide to life in orbit')}</p>
          <h1>${T('太空站過一天，衛星住<em>幾樓</em>？', 'A day on the space station: which <em>floor</em> for each satellite?')}</h1>
          <p class="sub">${T('在太空，喝水、洗頭、上廁所都要重新學；地球外面還有三層樓的衛星，和一大堆太空垃圾。', 'In space you have to relearn drinking, washing and using the toilet, and outside there are three floors of satellites and loads of space junk.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="day" aria-selected="${tab === 'day'}"><span class="n">1</span><span class="t">🧑‍🚀 ${T('太空站的一天', 'A day on the station')}<small>${T('推牆飄浮、六個任務', 'Push off, float, six jobs')}</small></span></button>
          <button type="button" role="tab" data-tab="orbit" aria-selected="${tab === 'orbit'}"><span class="n">2</span><span class="t">🛰️ ${T('衛星住幾樓？', 'Which floor?')}<small>${T('三層軌道＋太空垃圾', 'Three orbits + space junk')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" data-tab="${tab}" aria-label="${T('太空', 'Space')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div id="banner" hidden></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('太空生活的三個祕密', 'Three secrets of life in orbit')}</h2>
          <div class="steps">
            <article><div class="ico">📏</div><h3>${T('在太空會長高', 'You grow taller in space')}</h3><p>${T('少了重力把脊椎壓緊，住久了最多會長高身高的 3% 左右，180 公分的人大約高 5 公分。回到地球幾個月，又會慢慢變回來。', 'With no gravity squeezing the spine, you can grow up to about 3% taller over time: about 5 cm for a 180 cm person. A few months back on Earth and you shrink back again.')}</p></article>
            <article><div class="ico">🌅</div><h3>${T('一天看 16 次日出', '16 sunrises a day')}</h3><p>${T('太空站每秒大約飛 8 公里，大約 90 分鐘就繞地球一圈，所以太空人一天可以看到大約 16 次日出、16 次日落。', 'The station flies about 8 km every second and goes round Earth about every 90 minutes, so astronauts can see about 16 sunrises and 16 sunsets a day.')}</p></article>
            <article><div class="ico">🛰️</div><h3>${T('不會動的衛星', 'The satellite that stands still')}</h3><p>${T('在赤道上空 35,786 公里，衛星繞一圈剛好和地球轉一圈一樣久，從地上看，它好像一直停在天空同一個地方。', 'At 35,786 km above the equator, a satellite takes exactly as long to go round as Earth takes to turn, so from the ground it seems to stay in the same spot in the sky.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：太空人怎麼在無重力裡生活、人造衛星的三種軌道，還有五十萬件太空垃圾的大麻煩。想認識機器人探險家和最強火箭，再聽 EP.113〈太空先鋒部隊〉！', 'This experiment game goes with this episode of Science Good Listen: how astronauts live without weight, the three kinds of satellite orbit and the big problem of half a million pieces of space junk. To meet robot explorers and the mightiest rocket, listen to EP.113, “Space pioneers”, too!')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的月亮島聽故事', 'Listen on Moon Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/113/">${T('EP.113 太空先鋒部隊', 'EP.113 Space pioneers')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); dayKey = ''; junkKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    // 手指：太空站裡拉開放手推牆；衛星用拖的；太空垃圾點上半或下半
    let press = null;
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e); ac();
      if (tab === 'day') {
        if (busy()) return;
        if (!day.at) { say('midair'); return; }
        press = { x, y, moved: false }; canvas.setPointerCapture(e.pointerId);
      } else if (orb.phase === 'place') {
        if (orb.trial) return;
        const hit = unplaced().find((id) => { const [tx, ty] = trayPos(id); return Math.hypot(tx - x, ty - y) < 48; });
        if (hit) { orb.drag = { id: hit, x, y, x0: x, y0: y, moved: false }; canvas.setPointerCapture(e.pointerId); }
        else if (orb.sel) { const r = nearRing(x, y); if (r) { const { cx, cy } = orbitLayout(); place(orb.sel, r, Math.atan2(y - cy, x - cx)); } }
      } else if (orb.phase === 'junk' && orb.junk) move(y < orb.junk.y ? -1 : 1);
    };
    canvas.onpointermove = (e) => {
      const [x, y] = toWorld(e);
      if (tab === 'day' && press) { const dx = x - press.x, dy = y - press.y; if (Math.hypot(dx, dy) > 8) press.moved = true; day.aim = press.moved ? [dx, dy] : null; }
      if (tab === 'orbit' && orb.drag) { orb.drag.x = x; orb.drag.y = y; if (Math.hypot(x - orb.drag.x0, y - orb.drag.y0) > 10) orb.drag.moved = true; orb.hover = orb.drag.moved ? nearRing(x, y) : null; }
    };
    canvas.onpointerup = (e) => {
      const [x, y] = toWorld(e);
      if (tab === 'day' && press) {
        if (press.moved && day.aim) push(...day.aim);
        else { const t = M.TASKS.find((k) => { const [tx, ty] = dock(k.id); return Math.hypot(tx - x, ty - y) < 70; }); if (t) go(t.id); else if (!day.started) say('pull'); }
        press = null; day.aim = null;
      }
      if (tab === 'orbit' && orb.drag) {
        const d = orb.drag; orb.drag = null;
        if (d.moved && orb.hover) { const { cx, cy } = orbitLayout(); place(d.id, orb.hover, Math.atan2(y - cy, x - cx)); }
        else if (!d.moved) select(d.id);
        orb.hover = null;
      }
    };
    canvas.onpointercancel = () => { press = null; day.aim = null; orb.drag = null; orb.hover = null; };
    canvas.onkeydown = (e) => {
      const dir = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (!dir) return;
      e.preventDefault();
      if (tab === 'day') push(dir[0] * 70, dir[1] * 70);
      else if (orb.phase === 'junk') move(e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0);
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
      if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $('#banner').hidden = true; }
      stepOrbit(tab === 'orbit' ? dt : 0);
      if (tab === 'day') { stepDay(dt); drawDay(); } else drawOrbit();
      screen();
    }
  }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__orbitlife = { day, orb, M, push, go, choose, run, resetDay, select, place, startJunk, move, resetOrbit, setTab, dock, satXY, trayPos, orbitLayout, get badges() { return badges; }, get cam() { return cam; }, get blobs() { return blobs; } };
})();
