'use strict';
// 地球的五件空氣衣——搭氣球和火箭一路飛上太空，再丟石頭找出「流星終結者」。規則和數字來自 atmos-model.js。
(() => {
  const C = window.CONFIG, M = window.AtmosModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'fly';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const prand = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };   // 固定的亂數，星星和臭氧每次都在同一個位置
  const NUM = '①②③④⑤';

  // ---------- 文字：五件空氣衣 ----------
  const LAYER = {
    tropo: {
      name: ['對流層', 'Troposphere'], range: ['0–12 公里', '0–12 km'], col: '#7cc4f0',
      say: ['<b>第一件：對流層</b>。雲、雨、雷電，所有的天氣都在這一件裡。往上飛，看溫度計：<b>越高越冷</b>！', '<b>Coat 1: the troposphere.</b> Clouds, rain, lightning: all our weather happens in this one. Fly up and watch the thermometer: <b>the higher, the colder</b>!'],
    },
    strato: {
      name: ['平流層', 'Stratosphere'], range: ['12–50 公里', '12–50 km'], col: '#5b93e6',
      say: ['<b>第二件：平流層</b>。這裡沒有雲和雨，很平靜。咦，溫度計<b>往上升</b>了！是誰把空氣曬暖的？', '<b>Coat 2: the stratosphere.</b> No clouds or rain here, just calm air. Hey, the thermometer is <b>going up</b>! What is warming the air?'],
    },
    meso: {
      name: ['中氣層', 'Mesosphere'], range: ['50–85 公里', '50–85 km'], col: '#5566c8',
      say: ['<b>第三件：中氣層</b>。又開始變冷了，而且越高越冷。氣球和飛機都飛不到這裡。<b>最冷的地方在哪裡？</b>盯著溫度計找找看。', '<b>Coat 3: the mesosphere.</b> It is getting colder again, and colder the higher you go. Balloons and planes cannot fly this high. <b>Where is the coldest spot?</b> Keep an eye on the thermometer.'],
    },
    thermo: {
      name: ['增溫層', 'Thermosphere'], range: ['85–600 公里', '85–600 km'], col: '#8a5fd0',
      say: ['<b>第四件：增溫層</b>。溫度計衝到好幾百度！可是這裡空氣少得可憐，你不會覺得燙，反而會覺得冷。', '<b>Coat 4: the thermosphere.</b> The thermometer shoots up to hundreds of degrees! But there is so little air here that it would not feel hot. It would feel cold.'],
    },
    exo: {
      name: ['外氣層', 'Exosphere'], range: ['600 公里以上', 'above 600 km'], col: '#555a86',
      say: ['<b>第五件：外氣層</b>。空氣幾乎沒有了，溫度計也量不出來。再往外，就慢慢變成太空。', '<b>Coat 5: the exosphere.</b> There is almost no air left, too little for the thermometer to read. Farther out it slowly fades into space.'],
    },
  };
  // 沿途收集的六樣東西，加上「最冷的地方」
  const ITEM = {
    storm: {
      ico: '⛈️', name: ['雷雨雲', 'Thundercloud'],
      fact: ['風、雲、雨、雪、打雷閃電，幾乎所有的天氣都發生在最下面的對流層。', 'Wind, clouds, rain, snow, thunder and lightning: almost all weather happens in the lowest coat, the troposphere.'],
      hint: ['在最下面那一件找找看：一大朵黑黑的雲。', 'Look in the lowest coat for a big dark cloud.'],
    },
    plane: {
      ico: '✈️', name: ['客機', 'Airliner'],
      fact: ['客機大多飛在 9 到 13 公里高，差不多是對流層的頂端。飛在大部分的雲和風雨上面，比較平穩。', 'Airliners mostly cruise 9 to 13 km up, around the top of the troposphere. Above most clouds and storms the ride is smoother.'],
      hint: ['在對流層的頂端附近，大約 11 公里。', 'Near the top of the troposphere, about 11 km up.'],
    },
    ozone: {
      ico: '🧴', name: ['臭氧層', 'Ozone layer'],
      fact: ['臭氧層像地球的<b>防曬油</b>，把太陽大部分會曬傷皮膚的紫外線吸收掉。吸進來的能量把空氣變暖，所以溫度計往上升！', "The ozone layer is Earth's <b>sunscreen</b>. It soaks up most of the Sun's skin-burning ultraviolet rays. That energy warms the air, which is why the thermometer climbs!"],
      hint: ['在第二件裡，溫度計開始回升的地方。', 'In the second coat, where the thermometer starts to climb.'],
    },
    meteor: {
      ico: '☄️', name: ['流星', 'Meteor'],
      fact: ['流星是太空來的小石頭，很多只有沙粒那麼大。它們衝進來撞上空氣，熱到發光，大多在<b>中氣層</b>就燒光了。', 'A meteor is a little rock from space, often no bigger than a grain of sand. It slams into the air, glows with heat and mostly burns up in the <b>mesosphere</b>.'],
      hint: ['在第三件裡找一閃一閃的光。', 'Look for streaks of light in the third coat.'],
    },
    aurora: {
      ico: '🌌', name: ['極光', 'Aurora'],
      fact: ['極光出現在大約 100 公里以上。太空來的帶電小粒子撞到高空的氧，氧就發出綠色和紅色的光。', 'Auroras glow from about 100 km upward. Tiny charged particles from space hit oxygen high in the air and make it shine green and red.'],
      hint: ['過了 100 公里，找綠色的光幕。', 'Past 100 km, look for green curtains of light.'],
    },
    iss: {
      ico: '🛰️', name: ['國際太空站', 'Space Station'],
      fact: ['國際太空站在大約 400 公里高繞著地球飛，太空人就住在增溫層裡！這裡還有一點點空氣，會慢慢把太空站拖低，所以要定時把它推高。', 'The International Space Station circles Earth about 400 km up, so astronauts live inside the thermosphere! The trace of air here slowly drags the station down, so it gets a push back up now and then.'],
      hint: ['大約 400 公里高，有一個會動的大傢伙。', 'About 400 km up, something big is moving.'],
    },
    cold: {
      ico: '❄️', name: ['最冷的地方', 'Coldest spot'],
      fact: ['<b>找到了！</b>大約 85 公里高的中氣層頂，是整個大氣<b>最冷</b>的地方，大約零下 90 度。', '<b>Found it!</b> The top of the mesosphere, about 85 km up, is the <b>coldest</b> place in the whole atmosphere: about −90°C.'],
      hint: ['在第三件的最上面，溫度計掉到最低的地方停一下。', 'At the very top of the third coat, pause where the thermometer is lowest.'],
    },
  };
  // 流星終結者：四顆石頭和「沒穿空氣衣」
  const ROCK = {
    sand: {
      name: ['沙粒', 'Grain of sand'], short: ['沙粒', 'Sand grain'], size: ['約 1 公釐', 'about 1 mm'], ico: '🌠',
      end: ['在高高的中氣層就燒光了', 'Burned up high in the mesosphere'],
      story: ['它在大約 100 公里高開始發亮，還沒穿過中氣層就整顆燒成氣體了。這就是我們看到的流星！', 'It started to glow about 100 km up and turned completely to gas before it got through the mesosphere. That is a shooting star!'],
      fact: ['我們看到的流星，大部分原本只是沙粒大小的太空碎屑。', 'Most of the shooting stars we see start as bits of space dust about the size of a grain of sand.'],
    },
    pebble: {
      name: ['小石頭', 'Pebble'], short: ['小石頭', 'Pebble'], size: ['像彈珠', 'marble-sized'], ico: '🌠',
      end: ['變成很亮的流星，還是在中氣層燒光', 'A bright meteor, still gone in the mesosphere'],
      story: ['它比沙粒大，所以更亮、衝得更低一點，可是一樣過不了中氣層這一關。', 'It is bigger than a grain of sand, so it shines brighter and gets a little lower, but it still cannot make it through the mesosphere.'],
      fact: ['每天大約有四十多公噸的太空塵和小石頭掉向地球，幾乎全部在高空就燒成氣體了。', 'About 44 tonnes of space dust and small rocks fall toward Earth every day, and almost all of it turns to gas high in the air.'],
    },
    car: {
      name: ['汽車大的石頭', 'Car-sized rock'], short: ['汽車大', 'Car-sized'], size: ['好幾公尺', 'a few metres'], ico: '🔥',
      end: ['變成大火球，衝到更低才燒完', 'A huge fireball that burned out lower down'],
      story: ['它太大了，中氣層來不及把它燒完。它一路衝進平流層，變成非常亮的大火球，最後還是在空中燒光，沒有東西掉到地面。', 'It was too big for the mesosphere to finish off. It plunged on into the stratosphere as a brilliant fireball and still burned away in the air. Nothing reached the ground.'],
      fact: ['NASA 說，汽車大小的小行星大約每年撞進大氣層一次，變成壯觀的火球，還沒到地面就燒光了。', 'NASA says an asteroid the size of a car hits the atmosphere about once a year, makes an impressive fireball and burns up before reaching the ground.'],
    },
    house: {
      name: ['房子大的石頭', 'House-sized rock'], short: ['房子大', 'House-sized'], size: ['約 20 公尺', 'about 20 m'], ico: '💥',
      end: ['在空中炸開，碎片掉到地面', 'Blew apart in the air, and pieces reached the ground'],
      story: ['這麼大的石頭，空氣衣沒辦法全部擋住。它在二、三十公里高被空氣擠到炸開，震波一路傳到地面，沒燒完的小碎片掉下來，變成隕石。', 'A rock this big is too much for the coat of air to stop completely. About 20 to 30 km up, the air squeezed it until it blew apart. The shock wave travelled down to the ground, and small unburnt pieces fell as meteorites.'],
      fact: ['2013 年，一顆大約 17 到 20 公尺的小行星在俄羅斯車里雅賓斯克上空二、三十公里高炸開，震波震破了幾千扇窗戶，後來在雪地上找到許多隕石。', 'In 2013 an asteroid about 17 to 20 m across blew apart 20 to 30 km above Chelyabinsk, Russia. The shock wave broke thousands of windows, and many meteorites were later found on the snow.'],
    },
    moon: {
      name: ['沒穿空氣衣', 'No coat of air'], short: ['沒穿空氣衣', 'No coat'], size: ['', ''], ico: '🌙',
      end: ['直接撞上地面，砸出一個坑', 'Straight into the ground, leaving a crater'],
      story: ['沒有空氣，石頭不會發光，也不會變小。連最小的一粒沙，都會原封不動地撞上地面。', 'With no air, a rock does not glow and does not shrink. Even the tiniest grain of sand slams into the ground in one piece.'],
      fact: ['月球沒有空氣衣，所以連小小的太空塵都會在表面撞出小坑。地球有空氣衣，小石頭在半路就燒掉了。', "The Moon has no coat of air, so even tiny specks of space dust punch little craters into it. Earth's coat of air burns small rocks up on the way down."],
    },
  };
  const GUESS = {
    high: { ico: '🌠', name: ['在很高的地方就燒光', 'Burns up very high'] },
    low: { ico: '🔥', name: ['變成大火球，衝到更低才燒完', 'A fireball that burns out lower down'] },
    ground: { ico: '💥', name: ['在空中炸開，碎片掉到地面', 'Blows apart, and pieces reach the ground'] },
  };

  // ---------- 狀態 ----------
  const H0 = 14, HMAX = M.WORLD_H - 40, PX = 30;      // 起飛的高度、最高能飛到哪、探測器的左右位置
  const fly = { h: H0, to: H0, vy: 0, hold: 0, started: false, done: false, scan: null, scanT: 0, coldT: 0, note: '', noteT: 0, fastT: 0, rocket: false, rocketSeen: false, puff: 0, tip: null };
  const met = { rock: null, guess: null, air: true, airK: 1, stage: 'pick', r: null, last: null, flags: {}, craters: [], stones: [], shock: null, smoke: null, flash: null, win: 0 };
  let album = [], tests = [];
  try { album = JSON.parse(localStorage.getItem('kidsci-atmos-album') || '[]').filter((k) => ITEM[k]); } catch { album = []; }
  try { tests = JSON.parse(localStorage.getItem('kidsci-atmos-rocks') || '[]').filter((k) => ROCK[k]); } catch { tests = []; }
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  let freshItem = null, freshTest = null;
  fly.done = album.length >= M.ALBUM_SIZE;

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
  const view = { x0: -300, x1: 300, y0: -520, y1: 70 };
  let cam = { s: 1, ox: 0, oy: 0 };
  function viewTarget() {
    if (tab === 'met') return { x0: -300, x1: 300, y0: -566, y1: 64 };
    const cy = clamp(-fly.h - 60, 270 - M.WORLD_H - 46, 76 - 270);   // 鏡頭跟著探測器，不超出地面和畫面頂端
    return { x0: -300, x1: 300, y0: cy - 270, y1: cy + 270 };
  }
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
  /** 用畫面上的位置（不是世界座標）寫字：高度計、刻度這些固定在畫面上的東西。 */
  const hud = (text, px, py, opt) => label(text, (px - cam.ox) / cam.s, (py - cam.oy) / cam.s, opt);
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(sx(x), 70, cw - 70)}px`; el.style.top = `${clamp(sy(y), 64, ch - 30)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  function cloud(x, y, w, k = 1, col = 'rgba(255,255,255,.9)') {
    ctx.fillStyle = col;
    for (const [dx, dy, s] of [[0, 0, 1], [-0.45, 0.25, 0.7], [0.5, 0.2, 0.75], [0.1, -0.35, 0.6]]) { ctx.beginPath(); ctx.ellipse(x + dx * w, y + dy * w * 0.3 * k, w * 0.5 * s, w * 0.2 * s * k, 0, 0, 7); ctx.fill(); }
  }
  function house(x, y, w, wall, roof, win) {
    ctx.fillStyle = wall; ctx.fillRect(x - w / 2, y - w * 0.62, w, w * 0.62);
    ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(x - w * 0.62, y - w * 0.6); ctx.lineTo(x, y - w * 1.06); ctx.lineTo(x + w * 0.62, y - w * 0.6); ctx.fill();
    ctx.fillStyle = win; ctx.fillRect(x - w * 0.3, y - w * 0.46, w * 0.22, w * 0.22); ctx.fillRect(x + w * 0.08, y - w * 0.46, w * 0.22, w * 0.22);
  }
  function tree(x, y, s, col = '#2f7d46') {
    ctx.fillStyle = '#7a5433'; ctx.fillRect(x - 1.5 * s, y - 8 * s, 3 * s, 8 * s);
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - 13 * s, 7.5 * s, 0, 7); ctx.fill();
  }
  const STARS = Array.from({ length: 170 }, (_, i) => ({ x: prand(i) * 900 - 450, u: prand(i + 500), r: 0.6 + prand(i + 900) * 1.3, w: prand(i + 77) * 6.28 }));

  // ---------- 往上飛 ----------
  const SKY = [[-80, '#c4e8f8'], [0, '#a9dcf6'], [520, '#4f9be0'], [1000, '#1f3f92'], [1420, '#111b52'], [2060, '#080c26'], [2340, '#03040d']];
  let meteors = [], meteorIn = 0.6, bolt = 0, boltIn = 2.2;
  const planeX = () => ((time * 78) % 1000) - 500;
  const issX = () => 175 * Math.sin(time * 0.33);
  const ANCHOR = {
    storm: () => [-165, -260], plane: () => [planeX(), -476], ozone: () => [165, -652], meteor: () => [-120, -1335],
    aurora: () => [-140, -1570], iss: () => [issX(), -1824], cold: () => [-160, -1414],
  };
  const kmNow = () => M.kmAt(fly.h);
  function flyTo(h) { fly.to = clamp(h, H0, HMAX); if (Math.abs(fly.to - fly.h) > 1) fly.started = true; }
  const flyToKm = (km) => flyTo(M.heightOf(km));
  const nudge = (d) => flyTo(fly.to + d);
  function note(k, secs = 4) { fly.note = k; fly.noteT = secs; }
  function collect(id) {
    if (album.includes(id)) return;
    album.push(id); save('kidsci-atmos-album', album); freshItem = id; fly.tip = null;
    ding(); note(id, 9);
    const [x, y] = ANCHOR[id](); floatText(id === 'cold' ? T('最冷！', 'Coldest!') : T('拍到了！', 'Got it!'), x, y - 30);
    if (album.length >= M.ALBUM_SIZE && !fly.done) { fly.done = true; setTimeout(() => { if (tab === 'fly') boom(0.25); }, 500); }
    renderPanel();
  }
  function resetFly() {
    album = []; save('kidsci-atmos-album', album); freshItem = null;
    Object.assign(fly, { h: H0, to: H0, vy: 0, hold: 0, started: false, done: false, scan: null, scanT: 0, coldT: 0, note: '', noteT: 0, rocket: false, rocketSeen: false, tip: null });
    renderPanel();
  }
  function stepFly(dt) {
    if (fly.hold) flyTo(fly.to + fly.hold * 430 * dt);
    const before = fly.h; fly.h += (fly.to - fly.h) * Math.min(1, dt * 7); fly.vy = dt > 0 ? (fly.h - before) / dt : 0;
    const km = kmNow();
    fly.noteT = Math.max(0, fly.noteT - dt); fly.fastT = Math.max(0, fly.fastT - dt); fly.puff = Math.max(0, fly.puff - dt * 2.2);
    // 氣球飛不進中氣層：過了 50 公里換火箭
    const rocket = km >= M.BALLOON_MAX;
    if (rocket !== fly.rocket) {
      fly.rocket = rocket; fly.puff = 1;
      if (rocket) { burst('highpass', 2400, 600, 0.18, 0.3); tone('sawtooth', 120, 420, 0.5, 0.12, 0.08); if (!fly.rocketSeen) { fly.rocketSeen = true; note('rocket', 5); floatText(T('換火箭！', 'Rocket time!'), PX, -fly.h - 70); } } else pop(420, 0.1);
    }
    // 停在某樣東西附近夠久，才拍得清楚
    const it = M.itemAt(km), id = it && !album.includes(it.id) ? it.id : null;
    if (id !== fly.scan) {
      if (fly.scan && fly.scanT > 0.2 && !album.includes(fly.scan) && fly.fastT <= 0) { note('fast', 3.4); fly.fastT = 6; tone('sine', 320, 230, 0.2, 0.1); }
      fly.scan = id; fly.scanT = 0;
    }
    if (id) { const was = fly.scanT; fly.scanT += dt; if (Math.floor(was * 5) !== Math.floor(fly.scanT * 5)) pop(700 + fly.scanT * 500, 0.035); if (fly.scanT >= M.SCAN_TIME) { fly.scan = null; fly.scanT = 0; collect(id); } }
    if (!album.includes('cold') && M.isColdest(km)) { fly.coldT += dt; if (fly.coldT >= M.COLD_TIME) { fly.coldT = 0; collect('cold'); } } else fly.coldT = 0;
    // 流星、閃電
    meteorIn -= dt;
    if (meteorIn <= 0) { meteorIn = rnd(0.5, 1.5); meteors.push({ x: rnd(-240, 320), y: -1452, end: rnd(-1392, -1296), flash: 0 }); }
    for (const m of meteors) { if (m.flash > 0) m.flash -= dt * 3; else { m.x -= 150 * dt; m.y += 235 * dt; if (m.y >= m.end) m.flash = 1; } }
    meteors = meteors.filter((m) => !(m.y >= m.end && m.flash <= 0));
    bolt = Math.max(0, bolt - dt * 5); boltIn -= dt;
    if (boltIn <= 0) { boltIn = rnd(2, 4.5); bolt = 1; if (fly.started && km < 12 && !reduce) burst('lowpass', 320, 60, 0.9, 0.1, 0.25); }
    updateFly();
  }
  function drawGround() {
    // 遠山、有雪的高山、草地和小鎮
    ctx.fillStyle = '#8fc4a4'; ctx.beginPath(); ctx.moveTo(-3000, 700); for (let x = -3000; x <= 3000; x += 40) ctx.lineTo(x, -22 - 16 * Math.sin(x * 0.008 + 1) - 9 * Math.sin(x * 0.021)); ctx.lineTo(3000, 700); ctx.fill();
    ctx.fillStyle = '#8791a8'; ctx.beginPath(); ctx.moveTo(118, 0); ctx.lineTo(214, -152); ctx.lineTo(250, -100); ctx.lineTo(268, -118); ctx.lineTo(340, 0); ctx.fill();
    ctx.fillStyle = '#f4f8fb'; ctx.beginPath(); ctx.moveTo(190, -114); ctx.lineTo(214, -152); ctx.lineTo(236, -120); ctx.lineTo(224, -112); ctx.lineTo(212, -122); ctx.lineTo(202, -108); ctx.fill();
    ctx.fillStyle = '#5fb469'; ctx.beginPath(); ctx.moveTo(-3000, 700); for (let x = -3000; x <= 3000; x += 30) ctx.lineTo(x, 4 - 7 * Math.sin(x * 0.014 + 2) - 4 * Math.sin(x * 0.033)); ctx.lineTo(3000, 700); ctx.fill();
    ctx.fillStyle = '#4b9a57'; ctx.fillRect(-3000, 34, 6000, 700);
    house(-70, 6, 26, '#f6ead2', '#d5553f', '#7ec8ea'); house(-36, 8, 20, '#fff4e0', '#3f7fc4', '#7ec8ea'); house(96, 6, 24, '#f6ead2', '#e08a3c', '#7ec8ea');
    tree(-104, 6, 1.1); tree(-8, 8, 0.9, '#3a8f52'); tree(128, 6, 1.2); tree(-240, 8, 1.2, '#3a8f52'); tree(-268, 6, 0.9);
  }
  function drawStorm() {
    const x = -165, base = -66, top = -440;
    // 雨
    ctx.strokeStyle = 'rgba(190,225,255,.5)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const rx = x - 88 + prand(i) * 176, f = (time * 1.5 + prand(i + 40)) % 1, ry = mix(base + 14, -6, f); ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 12); ctx.stroke(); }
    const g = ctx.createLinearGradient(0, top, 0, base + 20);
    g.addColorStop(0, '#f1f5fa'); g.addColorStop(0.5, '#b8c2d2'); g.addColorStop(1, '#4b5668');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x + 14, top + 22, 138, 30, 0, 0, 7); ctx.fill();                       // 砧狀的雲頂
    for (let i = 0; i <= 6; i++) { const u = i / 6; ctx.beginPath(); ctx.ellipse(x + Math.sin(i * 1.9) * 22, mix(base - 24, top + 40, u), 78 - 16 * u + 10 * Math.sin(i * 2.3), 50, 0, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(x, base, 104, 24, 0, 0, 7); ctx.fill();
    if (bolt > 0) {
      ctx.fillStyle = `rgba(255,255,230,${0.35 * bolt})`; ctx.beginPath(); ctx.ellipse(x, base - 60, 90, 70, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(255,244,150,${bolt})`; ctx.lineWidth = 3.5; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x - 8, base + 12); ctx.lineTo(x - 26, base + 34); ctx.lineTo(x - 12, base + 38); ctx.lineTo(x - 34, base + 62); ctx.stroke();
    }
  }
  function drawPlane(x, y) {
    const g = ctx.createLinearGradient(x - 150, 0, x - 20, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.75)');
    ctx.strokeStyle = g; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 150, y + 2); ctx.lineTo(x - 22, y + 2); ctx.stroke();
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#c8d3df'; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-16, 15); ctx.lineTo(-7, 15); ctx.lineTo(8, 0); ctx.fill();                 // 機翼
    ctx.fillStyle = '#f7fafc'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 5.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#e2533f'; ctx.beginPath(); ctx.moveTo(-24, -2); ctx.lineTo(-31, -14); ctx.lineTo(-22, -14); ctx.lineTo(-14, -3); ctx.fill();          // 尾翼
    ctx.fillStyle = '#4a86c8'; for (let i = 0; i < 5; i++) ctx.fillRect(-8 + i * 5.5, -2.5, 3, 2.4);
    ctx.restore();
  }
  function drawOzone() {
    const y0 = -M.heightOf(15), y1 = -M.heightOf(35);
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, 'rgba(120,255,220,0)'); g.addColorStop(0.28, 'rgba(120,255,220,.26)'); g.addColorStop(0.5, 'rgba(120,255,220,.3)'); g.addColorStop(1, 'rgba(120,255,220,0)');
    ctx.fillStyle = g; ctx.fillRect(-3000, y1, 6000, y0 - y1);
    // 紫外線：從上面射下來，在臭氧層裡被吸收
    ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const x = -280 + i * 96 + 20 * prand(i + 3), stop = 640 + 80 * prand(i + 9);
      for (let h = 990; h > stop; h -= 7) {
        const a = clamp((h - stop) / 110, 0, 1) * clamp((1000 - h) / 70, 0, 1) * 0.85;
        ctx.strokeStyle = `rgba(214,130,255,${a})`;
        ctx.beginPath(); ctx.moveTo(x + 6 * Math.sin(h * 0.11 + time * 7 + i), -h); ctx.lineTo(x + 6 * Math.sin((h - 7) * 0.11 + time * 7 + i), -(h - 7)); ctx.stroke();
      }
      ctx.fillStyle = `rgba(214,130,255,${0.3 + 0.3 * Math.sin(time * 5 + i)})`; ctx.beginPath(); ctx.arc(x, -stop, 5, 0, 7); ctx.fill();
    }
    // 臭氧分子：三顆氧原子手牽手
    for (let i = 0; i < 26; i++) {
      const x = prand(i + 20) * 680 - 340 + 10 * Math.sin(time * 0.6 + i), y = -(590 + prand(i + 60) * 150) + 5 * Math.cos(time * 0.8 + i * 2), a = prand(i) * 6.28 + time * 0.3;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = 'rgba(205,255,240,.85)';
      for (const [dx, dy] of [[-5, 2], [0, -2.4], [5, 2]]) { ctx.beginPath(); ctx.arc(dx, dy, 3.3, 0, 7); ctx.fill(); }
      ctx.restore();
    }
  }
  function drawAurora() {
    const g = ctx.createLinearGradient(0, 0, 0, -1);
    g.addColorStop(0, 'rgba(90,255,150,0)'); g.addColorStop(0.08, 'rgba(90,255,150,1)'); g.addColorStop(0.45, 'rgba(60,230,170,.7)'); g.addColorStop(0.8, 'rgba(255,90,140,.45)'); g.addColorStop(1, 'rgba(255,60,120,0)');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g;
    for (let c = 0; c < 2; c++) for (let x = -470; x <= 470; x += 6) {
      const wob = Math.sin(x * 0.013 + time * 0.5 + c * 2.1) + 0.5 * Math.sin(x * 0.031 - time * 0.8 + c);
      const base = -1450 - c * 44 - 20 * wob, hgt = 150 + 55 * Math.sin(x * 0.02 + time * 0.7 + c * 1.3) + 34 * c;
      ctx.globalAlpha = 0.12 + 0.08 * Math.sin(x * 0.045 + time * 1.7 + c);
      ctx.save(); ctx.translate(x, base); ctx.scale(1, hgt); ctx.fillRect(0, -1, 7, 1); ctx.restore();
    }
    ctx.restore();
  }
  function drawStation(x, y, k = 1.35) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    for (const px of [-44, -31, 31, 44]) for (const py of [-27, 5]) {
      ctx.fillStyle = '#31569f'; ctx.fillRect(px - 5, py, 10, 22); ctx.strokeStyle = '#d9b560'; ctx.lineWidth = 0.8; ctx.strokeRect(px - 5, py, 10, 22);
      ctx.beginPath(); ctx.moveTo(px - 5, py + 11); ctx.lineTo(px + 5, py + 11); ctx.stroke();
    }
    ctx.fillStyle = '#b9c2cf'; ctx.fillRect(-50, -2, 100, 4);
    ctx.fillStyle = '#f2f5f8'; ctx.beginPath(); ctx.roundRect(-7, -14, 14, 32, 5); ctx.fill(); ctx.beginPath(); ctx.roundRect(-16, 9, 32, 9, 4); ctx.fill();
    ctx.fillStyle = '#7ec8ea'; ctx.beginPath(); ctx.arc(0, -6, 2.6, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawSat(x, y, k = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.3); ctx.scale(k, k);
    ctx.fillStyle = '#31569f'; ctx.fillRect(-22, -4, 14, 8); ctx.fillRect(8, -4, 14, 8);
    ctx.fillStyle = '#e8c56a'; ctx.fillRect(-7, -6, 14, 12); ctx.fillStyle = '#f2f5f8'; ctx.beginPath(); ctx.arc(0, 9, 4, 0, Math.PI); ctx.fill();
    ctx.restore();
  }
  function drawCraft(x, y, km) {
    if (fly.rocket) {
      const up = clamp(fly.vy / 260, -1, 1);
      if (up > 0.03 || fly.hold > 0) { const len = 16 + 30 * Math.max(up, 0.35) + rnd(6); const g = ctx.createLinearGradient(0, y + 22, 0, y + 22 + len); g.addColorStop(0, '#fff6c2'); g.addColorStop(0.4, '#ffb347'); g.addColorStop(1, 'rgba(255,90,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 7, y + 22); ctx.quadraticCurveTo(x, y + 22 + len * 1.3, x + 7, y + 22); ctx.fill(); }
      ctx.fillStyle = '#e2533f'; ctx.beginPath(); ctx.moveTo(x - 10, y + 10); ctx.lineTo(x - 20, y + 25); ctx.lineTo(x - 10, y + 22); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + 10, y + 10); ctx.lineTo(x + 20, y + 25); ctx.lineTo(x + 10, y + 22); ctx.fill();
      ctx.fillStyle = '#f4f7fa'; ctx.beginPath(); ctx.moveTo(x - 10, y + 22); ctx.lineTo(x - 10, y - 10); ctx.quadraticCurveTo(x - 9, y - 26, x, y - 34); ctx.quadraticCurveTo(x + 9, y - 26, x + 10, y - 10); ctx.lineTo(x + 10, y + 22); ctx.fill();
      ctx.fillStyle = '#e2533f'; ctx.beginPath(); ctx.moveTo(x - 9, y - 16); ctx.quadraticCurveTo(x - 7, y - 27, x, y - 34); ctx.quadraticCurveTo(x + 7, y - 27, x + 9, y - 16); ctx.fill();
      ctx.fillStyle = '#2b3d55'; ctx.beginPath(); ctx.arc(x, y - 2, 5.6, 0, 7); ctx.fill(); ctx.fillStyle = '#8fd8f5'; ctx.beginPath(); ctx.arc(x, y - 2, 3.8, 0, 7); ctx.fill();
    } else {
      // 氣球越高脹得越大，因為外面的空氣越來越稀薄
      const R = 21 + 15 * clamp(km / M.BALLOON_MAX, 0, 1), sway = reduce ? 0 : Math.sin(time * 1.6) * 2.5, by = y - 30 - R;
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - 6, y - 8); ctx.lineTo(x - R * 0.5 + sway, by + R * 0.8); ctx.moveTo(x + 6, y - 8); ctx.lineTo(x + R * 0.5 + sway, by + R * 0.8); ctx.stroke();
      const g = ctx.createRadialGradient(x + sway - R * 0.35, by - R * 0.35, R * 0.1, x + sway, by, R);
      g.addColorStop(0, '#ffd9a8'); g.addColorStop(0.35, '#ff7a4a'); g.addColorStop(1, '#d93c2c');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x + sway, by, R * 0.9, R, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#d93c2c'; ctx.beginPath(); ctx.moveTo(x + sway - 4, by + R - 1); ctx.lineTo(x + sway + 4, by + R - 1); ctx.lineTo(x + sway, by + R + 6); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x + sway, by, R * 0.38, R * 0.96, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = '#f4c26f'; ctx.beginPath(); ctx.roundRect(x - 10, y - 9, 20, 17, 4); ctx.fill();
      ctx.fillStyle = '#2b3d55'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#8fd8f5'; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill();
    }
    if (fly.puff > 0) { const f = 1 - fly.puff; ctx.strokeStyle = `rgba(255,255,255,${fly.puff})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - 30, 14 + 60 * f, 0, 7); ctx.stroke(); for (let i = 0; i < 8; i++) { const a = i * 0.785; ctx.fillStyle = `rgba(255,150,110,${fly.puff})`; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 70 * f, y - 30 + Math.sin(a) * 70 * f, 3.5, 0, 7); ctx.fill(); } }
  }
  const tempColor = (t) => (t === null ? '#c6d3e0' : t <= -60 ? '#8fd3ff' : t < 0 ? '#c6e8ff' : t < 40 ? '#ffffff' : t < 200 ? '#ffd08a' : '#ff9a6a');
  const fmtKm = (km) => (km < 20 ? (Math.round(km * 10) / 10).toFixed(1) : km < 100 ? String(Math.round(km)) : String(Math.round(km / 5) * 5));
  const fmtT = (t) => (t === null ? '—' : `${T('約 ', 'about ')}${String(Math.abs(t) >= 100 ? Math.round(t / 10) * 10 : Math.round(t)).replace('-', '−')}°C`);
  function drawFly() {
    const km = kmNow(), top = -cam.oy / cam.s, bot = (ch - cam.oy) / cam.s;
    const vis = (hLo, hHi) => -hHi < bot + 30 && -hLo > top - 30;   // 這一段高度現在看得到嗎
    world();
    const g = ctx.createLinearGradient(0, 80, 0, -2340);
    for (const [h, c] of SKY) g.addColorStop((h + 80) / 2420, c);
    ctx.fillStyle = g; ctx.fillRect(-3000, -2900, 6000, 3700);
    if (vis(950, 2400)) for (const s of STARS) { const h = 950 + s.u * 1400, a = clamp((h - 950) / 600, 0, 1) * (0.55 + 0.45 * Math.sin(time * 1.5 + s.w)); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(s.x, -h, s.r, 0, 7); ctx.fill(); }
    // 每一件的名字：貼在畫面右邊，跟著那一層走
    screen();
    M.LAYERS.forEach((l, i) => {
      const yt = Math.max(78, sy(-M.heightOf(l.top)) + 24), yb = sy(-M.heightOf(l.bottom)) - 24; if (yt > yb || yt > ch) return;
      ctx.font = `800 ${cw < 480 ? 20 : 26}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillText(`${NUM[i]} ${L(LAYER[l.id].name)}`, cw - 34, clamp(ch * 0.56, yt, yb));
    });
    world();
    if (vis(-200, 560)) {
      drawGround();
      for (const [x, h, w] of [[-320, 96, 70], [120, 150, 92], [330, 236, 64], [60, 330, 80]]) cloud(((x + time * 6 + 520) % 1040) - 520, -h, w);
      drawStorm(); drawPlane(planeX(), -476);
    }
    if (vis(540, 1010)) drawOzone();
    if (vis(1280, 1470)) {
      for (const m of meteors) {
        if (m.flash > 0) { ctx.fillStyle = `rgba(255,240,200,${m.flash})`; ctx.beginPath(); ctx.arc(m.x, m.y, 5 + 9 * (1 - m.flash), 0, 7); ctx.fill(); continue; }
        const tg = ctx.createLinearGradient(m.x, m.y, m.x + 30, m.y - 47); tg.addColorStop(0, '#ffffff'); tg.addColorStop(0.3, 'rgba(255,214,130,.8)'); tg.addColorStop(1, 'rgba(255,160,90,0)');
        ctx.strokeStyle = tg; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x + 30, m.y - 47); ctx.stroke();
      }
      // 最冷的地方：一閃一閃的小冰晶
      for (let i = 0; i < 18; i++) { const x = prand(i + 200) * 620 - 310, y = -(1394 + prand(i + 230) * 38), a = 0.25 + 0.4 * Math.abs(Math.sin(time * 1.3 + i)); ctx.strokeStyle = `rgba(170,225,255,${a})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y); ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 4); ctx.stroke(); }
    }
    if (vis(1420, 1760)) drawAurora();
    if (vis(1740, 2300)) { drawStation(issX(), -1824); drawSat(-190 + 12 * Math.sin(time * 0.4), -1996, 1); drawSat(150 - 16 * Math.sin(time * 0.3), -2188, 1.2); }
    // 每一件的邊界
    for (const l of M.LAYERS.slice(0, 4)) {
      const y = -M.heightOf(l.top); if (y < top - 20 || y > bot + 20) continue;
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.6; ctx.setLineDash([10, 9]); ctx.beginPath(); ctx.moveTo(-3000, y); ctx.lineTo(3000, y); ctx.stroke(); ctx.setLineDash([]);
      if (sy(y) > 110 || sx(120) > 260) label(T(`約 ${l.top} 公里`, `about ${l.top} km`), 120, y, { size: 12.5, color: '#fff3d6' });
    }
    if (vis(1425, 1450)) { const y = -M.heightOf(100); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 7]); ctx.beginPath(); ctx.moveTo(-3000, y); ctx.lineTo(3000, y); ctx.stroke(); ctx.setLineDash([]); label(T('100 公里：很多人說太空從這裡開始', '100 km: where many say space begins'), -120, y - 12, { size: 11.5, color: '#d7dcff' }); }
    if (vis(2260, 2340)) label(T('⬆ 再往外就是太空', '⬆ Farther out is space'), 110, -2318, { size: 13, color: '#d7dcff' });
    if (vis(900, 1000)) label(T('☀️ 紫外線', '☀️ Ultraviolet rays'), -170, -944, { size: 12.5, color: '#ecc6ff' });
    // 東西的名字：拍到的打勾
    for (const it of M.ITEMS) {
      if (!vis(M.heightOf(it.lo) - 60, M.heightOf(it.hi) + 60)) continue;
      const [x, y] = ANCHOR[it.id](), got = album.includes(it.id), dy = { storm: 150, plane: 22, ozone: 26, meteor: 30, aurora: -40, iss: 52 }[it.id];
      if (sy(y + dy) < 16 || (sy(y + dy) < 108 && sx(x) < 230)) continue;      // 不要被左上角的儀表蓋住
      label(`${got ? '✓ ' : ''}${L(ITEM[it.id].name)}`, x, y + dy, { size: 12.5, color: got ? '#ffe08a' : '#ffffff' });
    }
    if (album.includes('cold') && vis(1380, 1440)) label(T('❄️ 最冷！約 −90°C', '❄️ Coldest! About −90°C'), -160, -1398, { size: 12.5, color: '#bfe6ff' });
    // 正在拍：一條虛線連過去，圈圈轉滿就拍到
    const px = PX, py = -fly.h;
    if (fly.scan) {
      const [x, y] = ANCHOR[fly.scan](), f = clamp(fly.scanT / M.SCAN_TIME, 0, 1);
      ctx.strokeStyle = 'rgba(255,224,138,.7)'; ctx.lineWidth = 1.6; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 32, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#ffd75a'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, 32, -Math.PI / 2, -Math.PI / 2 + f * 6.283); ctx.stroke();
    }
    if (fly.coldT > 0) { const f = clamp(fly.coldT / M.COLD_TIME, 0, 1); ctx.strokeStyle = '#9fe0ff'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(px, py - 4, 44, -Math.PI / 2, -Math.PI / 2 + f * 6.283); ctx.stroke(); }
    drawCraft(px, py, km);
    if (!fly.started) { const t = (time * 0.8) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '44px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', px + 78, py - 40 - t * 70); ctx.globalAlpha = 1; }
    // ---- 固定在畫面上的東西 ----
    screen();
    // 左邊：高度刻度
    for (const k of [1, 3, 5, 8, 10, 15, 20, 25, 30, 40, 60, 70, 80, 150, 200, 250, 300, 400, 500, 800]) {
      const y = sy(-M.heightOf(k)); if (y < 108 || y > ch - 30) continue;
      screen(); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(0, y - 0.75, 9, 1.5);
      hud(lang ? `${k} km` : `${k} 公里`, 13, y, { size: 11, align: 'left', weight: 600, color: 'rgba(255,255,255,.82)', outline: 'rgba(8,20,36,.5)' });
    }
    // 右邊：整段路的小地圖
    screen();
    const my0 = 66, my1 = ch - 18, mh = (h) => mix(my1, my0, h / M.WORLD_H);
    M.LAYERS.forEach((l) => { ctx.fillStyle = LAYER[l.id].col; ctx.fillRect(cw - 19, mh(M.heightOf(l.top)), 10, mh(M.heightOf(l.bottom)) - mh(M.heightOf(l.top)) - 1); });
    for (const it of [...M.ITEMS, { id: 'cold', lo: 85, hi: 90 }]) { const y = mh(M.heightOf((it.lo + it.hi) / 2)), got = album.includes(it.id); ctx.beginPath(); ctx.arc(cw - 14, y, 3.2, 0, 7); ctx.fillStyle = got ? '#ffd75a' : 'rgba(8,20,36,.75)'; ctx.fill(); ctx.strokeStyle = got ? '#fff' : 'rgba(255,255,255,.9)'; ctx.lineWidth = 1; ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.beginPath(); const yy = mh(fly.h); ctx.moveTo(cw - 21, yy); ctx.lineTo(cw - 31, yy - 6); ctx.lineTo(cw - 31, yy + 6); ctx.fill();
    // 左上：現在在第幾件、高度計、溫度計
    const t = M.tempAt(km), li = M.layerIndex(km), lay = M.LAYERS[li];
    ctx.fillStyle = 'rgba(8,18,34,.78)'; ctx.beginPath(); ctx.roundRect(8, 8, lang ? 176 : 158, 88, 14); ctx.fill();
    ctx.strokeStyle = LAYER[lay.id].col; ctx.lineWidth = 2; ctx.stroke();
    const lv = t === null ? 0 : clamp((t + 100) / 300, 0.05, 1);
    ctx.fillStyle = '#ffffff22'; ctx.beginPath(); ctx.roundRect(19, 18, 8, 56, 4); ctx.fill();
    ctx.fillStyle = tempColor(t); ctx.beginPath(); ctx.roundRect(19, 18 + 56 * (1 - lv), 8, 56 * lv + 2, 4); ctx.fill(); ctx.beginPath(); ctx.arc(23, 80, 7.5, 0, 7); ctx.fill();
    hud(`${NUM[li]} ${L(LAYER[lay.id].name)}`, 40, 25, { size: 14, align: 'left', color: '#fff3d6', outline: 'rgba(8,20,36,0)' });
    hud(lang ? `${fmtKm(km)} km` : `${fmtKm(km)} 公里`, 40, 51, { size: 21, align: 'left', weight: 800, outline: 'rgba(8,20,36,0)' });
    hud(fmtT(t), 40, 78, { size: 15, align: 'left', color: tempColor(t), outline: 'rgba(8,20,36,0)' });
  }

  // ---------- 流星終結者 ----------
  const KY = 4.33, yKm = (km) => -km * KY;                   // 這一頁照比例：每公里 4.33 格
  const PATH = { x0: 196, y0: yKm(M.SKY_TOP), x1: -150, y1: 0 };
  const pathX = (y) => mix(PATH.x0, PATH.x1, (y - PATH.y0) / (PATH.y1 - PATH.y0));
  const PLEN = Math.hypot(PATH.x1 - PATH.x0, PATH.y1 - PATH.y0), DX = (PATH.x1 - PATH.x0) / PLEN, DY = (PATH.y1 - PATH.y0) / PLEN;
  let sparks = [];
  function spark(x, y, n, speed, col, life = 0.8) { if (reduce) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = rnd(6.283), v = rnd(0.3, 1) * speed; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, col, r: rnd(1.5, 3.6) }); } }
  function pickRock(id) { if (met.stage !== 'pick' || !ROCK[id] || id === 'moon') return; ac(); met.rock = id; pop(440 + M.ROCKS.findIndex((r) => r.id === id) * 60, 0.1); renderPanel(); }
  function pickGuess(g) { if (met.stage !== 'pick' || !GUESS[g]) return; ac(); met.guess = g; pop(620, 0.1); renderPanel(); }
  function toggleAir() {
    if (met.stage === 'fly') return;
    ac(); met.air = !met.air; met.stage = 'pick'; met.last = null; freshTest = null;
    met.air ? tone('sine', 300, 700, 0.5, 0.12) : tone('sine', 700, 200, 0.6, 0.12);
    floatText(met.air ? T('穿回空氣衣', 'Coat back on') : T('脫掉空氣衣！', 'Coat off!'), 0, -300);
    renderPanel();
  }
  const canLaunch = () => met.stage === 'pick' && !!met.rock && (!met.air || !!met.guess);
  function launch() {
    if (!canLaunch()) return;
    ac(); met.stage = 'fly'; met.last = null; freshTest = null; met.shock = null; met.smoke = null; met.flash = null;
    met.r = { id: met.rock, air: met.air, y: PATH.y0 - 24, ended: false, after: 0, frags: [], hit: false };
    tone('sine', 900, 500, 0.3, 0.1);
    renderPanel();
  }
  function again() { if (met.stage !== 'result') return; met.stage = 'pick'; met.last = null; met.guess = null; freshTest = null; renderPanel(); }
  function finish() {
    const r = met.r, right = r.air ? M.guessRight(r.id, met.guess) : true, key = r.air ? r.id : 'moon';
    met.last = { id: r.id, air: r.air, guess: met.guess, right };
    if (right && !tests.includes(key)) { tests.push(key); freshTest = key; save('kidsci-atmos-rocks', tests); }
    if (right) ding(); else { tone('square', 200, 120, 0.25, 0.14); if (!reduce) shake = 0.2; }
    if (right) floatText(r.air ? T('猜對了！', 'You got it!') : T('砸出一個坑！', 'A crater!'), 0, -330);
    met.stage = 'result'; met.r = null; stopRoar(); renderPanel();
  }
  function stepMet(dt) {
    met.airK += ((met.air ? 1 : 0) - met.airK) * Math.min(1, dt * 4);
    met.win = Math.max(0, met.win - dt);
    for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 40 * dt; s.life -= dt; }
    sparks = sparks.filter((s) => s.life > 0);
    if (met.shock) { met.shock.r += 210 * dt; if (!met.shock.hit && met.shock.r >= -met.shock.y) { met.shock.hit = true; met.win = 2.2; burst('highpass', 3200, 1500, 0.25, 0.2); floatText(T('砰！窗戶震破了', 'Bang! Windows shatter'), 150, -70); if (!reduce) shake = 0.35; } if (met.shock.r > 520) met.shock = null; }
    if (met.smoke) { met.smoke.a -= dt * 0.35; if (met.smoke.a <= 0) met.smoke = null; }
    if (met.flash) { met.flash.a -= dt * 1.5; if (met.flash.a <= 0) met.flash = null; }
    const r = met.r; if (!r) return;
    const def = M.rock(r.id), f = M.fall(r.id, r.air);
    if (!r.ended) {
      r.y += (r.air ? 105 : 150) * dt;
      const km = -r.y / KY, heat = M.heatAt(r.id, km, r.air);
      if (heat > 0) { setRoar(0.03 + 0.22 * heat * (0.3 + def.power), 240 + 500 * heat, 0.2); if (Math.random() < dt * (12 + 40 * def.power)) sparks.push({ x: pathX(r.y) - DX * 6 + rnd(-3, 3), y: r.y - DY * 6, vx: -DX * 30 + rnd(-14, 14), vy: -DY * 30 + rnd(-14, 14), life: 0.5, max: 0.5, col: '255,190,90', r: rnd(1, 2.4) }); }
      if (km <= f.endKm) {
        r.ended = true; r.y = yKm(f.endKm); stopRoar();
        const x = pathX(r.y), y = r.y;
        if (!r.air) {   // 沒有空氣：原封不動撞上地面
          met.craters.push({ x: x + rnd(-46, 46), r: 5 + def.r * 1.9 }); if (met.craters.length > 7) met.craters.shift();
          boom(0.22 + def.power * 0.78); spark(x, -4, 14 + def.r * 2, 60 + def.r * 9, '200,200,205', 1.1); met.flash = { x, y: -2, a: 0.9, R: 18 + def.r * 5 }; if (!reduce) shake = 0.2 + def.power * 0.6; r.after = 1.5;
        } else if (r.id === 'sand') { burst('highpass', 4200, 2200, 0.18, 0.07); spark(x, y, 6, 26, '255,235,170', 0.5); r.after = 1; }
        else if (r.id === 'pebble') { burst('highpass', 3000, 1200, 0.25, 0.14); pop(900, 0.08); spark(x, y, 14, 46, '255,220,140', 0.7); met.flash = { x, y, a: 0.8, R: 26 }; r.after = 1.1; }
        else if (r.id === 'car') { boom(0.5); spark(x, y, 34, 90, '255,190,100', 1.1); met.flash = { x, y, a: 1, R: 70 }; met.smoke = { y0: yKm(M.GLOW_KM), y1: y, a: 1 }; if (!reduce) shake = 0.3; r.after = 1.9; }
        else {
          boom(1); spark(x, y, 60, 130, '255,200,120', 1.4); met.flash = { x, y, a: 1, R: 130 }; met.smoke = { y0: yKm(M.GLOW_KM), y1: y, a: 1 }; met.shock = { x, y, r: 6, hit: false }; if (!reduce) shake = 0.7;
          for (let i = 0; i < 6; i++) r.frags.push({ x, y, vx: DX * 46 + rnd(-26, 26), vy: DY * 70 + rnd(-10, 20), on: true });
          r.after = 1.2;
        }
        met.flags[r.air ? r.id : 'moon'] = f.endKm;
      }
    } else {
      let flying = false;
      for (const p of r.frags) { if (!p.on) continue; p.vy += 60 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y >= -3) { p.on = false; met.stones.push({ x: p.x, r: rnd(2.6, 4.4) }); if (met.stones.length > 18) met.stones.shift(); pop(180, 0.12); spark(p.x, -3, 5, 30, '190,170,140', 0.6); } else flying = true; }
      if (!flying) { r.after -= dt; if (r.after <= 0) finish(); }
    }
  }
  function drawRock(x, y, rr, glow) {
    if (glow > 0) {
      const len = (40 + 150 * glow) * (0.6 + rr / 8), tg = ctx.createLinearGradient(x, y, x - DX * len, y - DY * len);
      tg.addColorStop(0, 'rgba(255,255,255,.95)'); tg.addColorStop(0.2, 'rgba(255,224,130,.85)'); tg.addColorStop(0.6, 'rgba(255,130,60,.45)'); tg.addColorStop(1, 'rgba(255,90,40,0)');
      ctx.strokeStyle = tg; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2.6, rr * 1.7 * (0.5 + glow)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - DX * len, y - DY * len); ctx.stroke();
      const R = (7 + rr * 2.2) * (0.8 + 1.8 * glow), hg = ctx.createRadialGradient(x, y, 0, x, y, R);
      hg.addColorStop(0, 'rgba(255,255,255,1)'); hg.addColorStop(0.35, 'rgba(255,226,140,.9)'); hg.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
    }
    ctx.fillStyle = glow > 0.5 ? '#5a3a2a' : '#6b5a4e'; ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3, q = rr * (0.82 + 0.26 * prand(i + 7)); ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    ctx.fill();
    if (rr > 5) { ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.arc(x + rr * 0.25, y + rr * 0.2, rr * 0.28, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x - rr * 0.35, y - rr * 0.2, rr * 0.18, 0, 7); ctx.fill(); }
  }
  function drawMet() {
    const k = met.airK;   // 1＝穿著空氣衣，0＝脫掉了
    screen(); ctx.fillStyle = '#04050d'; ctx.fillRect(0, 0, cw, ch);
    world();
    if (k > 0.01) {
      ctx.globalAlpha = k; const g = ctx.createLinearGradient(0, 40, 0, yKm(130));
      for (const [km, c] of [[-9, '#c4e8f8'], [0, '#a9dcf6'], [12, '#69b0ea'], [50, '#2a57a8'], [85, '#131f58'], [130, '#070b22']]) g.addColorStop((km + 9) / 139, c);
      ctx.fillStyle = g; ctx.fillRect(-3000, -3000, 6000, 3100); ctx.globalAlpha = 1;
    }
    for (const s of STARS) { const y = -s.u * 566, a = (1 - k + k * clamp((-y - 300) / 200, 0, 1)) * (0.55 + 0.45 * Math.sin(time * 1.5 + s.w)); if (a < 0.02) continue; ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(s.x, y, s.r, 0, 7); ctx.fill(); }
    // 各層的邊界和名字
    for (const l of M.LAYERS.slice(0, 4)) {
      const yb = yKm(l.bottom), yt = yKm(Math.min(l.top, M.SKY_TOP));
      if (l.top < M.SKY_TOP) { ctx.strokeStyle = `rgba(255,255,255,${0.15 + 0.4 * k})`; ctx.lineWidth = 1.4; ctx.setLineDash([9, 9]); ctx.beginPath(); ctx.moveTo(-3000, yt); ctx.lineTo(3000, yt); ctx.stroke(); ctx.setLineDash([]); }
      hud(`${L(LAYER[l.id].name)}　${l.id === 'thermo' ? T('85 公里以上', 'above 85 km') : L(LAYER[l.id].range)}`, 12, sy((yb + yt) / 2), { size: 12.5, align: 'left', color: k > 0.5 ? '#fff3d6' : 'rgba(255,243,214,.4)' });
    }
    if (k < 0.5) label(T('空氣衣脫掉了（像月球一樣）', 'Coat of air removed (like the Moon)'), 0, -412, { size: 15, color: '#ffe08a' });
    ctx.globalAlpha = k; for (const [x, km, w] of [[-250, 5, 44], [10, 7, 54], [230, 4, 40]]) cloud(((x + time * 5 + 380) % 760) - 380, yKm(km), w, 0.9); ctx.globalAlpha = 1;
    // 以前丟過的石頭在哪裡結束
    for (const id of Object.keys(met.flags)) {
      if (id === 'moon' || k < 0.5) continue; const y = yKm(met.flags[id]);
      ctx.strokeStyle = 'rgba(255,224,138,.85)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(pathX(y) + 10, y); ctx.lineTo(pathX(y) + 30, y); ctx.stroke();
      ctx.fillStyle = '#ffd75a'; ctx.beginPath(); ctx.arc(pathX(y), y, 3.5, 0, 7); ctx.fill();
      label(T(`${ROCK[id].short[0]}：約 ${met.flags[id]} 公里`, `${ROCK[id].short[1]}: about ${met.flags[id]} km`), pathX(y) + 36, y, { size: 12, align: 'left', color: '#ffe08a' });
    }
    // 地面和小鎮
    const grey = 1 - k, col = (a, b) => `rgb(${a.map((v, i) => Math.round(mix(b[i], v, k))).join(',')})`;
    ctx.fillStyle = col([95, 180, 105], [120, 120, 126]); ctx.beginPath(); ctx.moveTo(-3000, 700); for (let x = -3000; x <= 3000; x += 30) ctx.lineTo(x, 1 - 3 * Math.sin(x * 0.02 + 2)); ctx.lineTo(3000, 700); ctx.fill();
    ctx.fillStyle = col([75, 154, 87], [96, 96, 102]); ctx.fillRect(-3000, 22, 6000, 700);
    for (const c of met.craters) { ctx.fillStyle = 'rgba(40,40,46,.75)'; ctx.beginPath(); ctx.ellipse(c.x, 7, c.r, c.r * 0.3, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(215,215,220,.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(c.x, 7, c.r, c.r * 0.3, 0, Math.PI, 6.283); ctx.stroke(); }
    const broke = met.win > 0, winc = broke && Math.floor(met.win * 8) % 2 ? '#ffffff' : broke ? '#3a4658' : grey > 0.5 ? '#ffe9a0' : '#7ec8ea';
    house(74, 3, 26, '#f6ead2', '#d5553f', winc); house(118, 4, 20, '#fff4e0', '#3f7fc4', winc); house(170, 3, 28, '#f6ead2', '#e08a3c', winc); house(222, 4, 20, '#fff4e0', '#7a62c4', winc);
    tree(46, 4, 1, col([47, 125, 70], [110, 110, 114])); tree(146, 4, 0.9, col([58, 143, 82], [118, 118, 122])); tree(252, 4, 1.1, col([47, 125, 70], [110, 110, 114])); tree(-262, 4, 1.1, col([58, 143, 82], [118, 118, 122]));
    // 抬頭看的小朋友（沒有空氣的時候戴上頭盔）
    ctx.strokeStyle = '#2b3d55'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(14, -9); ctx.lineTo(14, 0); ctx.moveTo(14, 0); ctx.lineTo(10, 7); ctx.moveTo(14, 0); ctx.lineTo(18, 7); ctx.moveTo(14, -7); ctx.lineTo(8, -14 - 2 * Math.sin(time * 4)); ctx.moveTo(14, -7); ctx.lineTo(20, -3); ctx.stroke();
    ctx.fillStyle = '#ffd9b0'; ctx.beginPath(); ctx.arc(14, -14, 4.6, 0, 7); ctx.fill();
    if (grey > 0.4) { ctx.strokeStyle = `rgba(255,255,255,${grey})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(14, -14, 7, 0, 7); ctx.stroke(); }
    for (const s of met.stones) { ctx.fillStyle = '#3d332d'; ctx.beginPath(); ctx.ellipse(s.x, 2, s.r, s.r * 0.7, 0, 0, 7); ctx.fill(); }
    if (met.stones.length && k > 0.5) label(T('隕石', 'Meteorites'), met.stones.reduce((t, q) => t + q.x, 0) / met.stones.length, -13, { size: 12, color: '#ffe08a' });
    // 火球留下的煙、震波
    if (met.smoke) { ctx.strokeStyle = `rgba(225,225,235,${0.3 * met.smoke.a})`; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(pathX(met.smoke.y0), met.smoke.y0); ctx.lineTo(pathX(met.smoke.y1), met.smoke.y1); ctx.stroke(); }
    if (met.flash) { const f = met.flash, R = f.R * (1.25 - 0.45 * f.a), g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, R); g.addColorStop(0, `rgba(255,255,255,${f.a})`); g.addColorStop(0.3, `rgba(255,230,150,${0.85 * f.a})`); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, R, 0, 7); ctx.fill(); }
    if (met.shock) { const a = clamp(1 - met.shock.r / 520, 0, 1); ctx.strokeStyle = `rgba(255,255,255,${0.75 * a})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(met.shock.x, met.shock.y, met.shock.r, 0, 7); ctx.stroke(); }
    // 石頭
    const r = met.r;
    if (r) {
      const def = M.rock(r.id), km = Math.max(0, -r.y / KY);
      if (!r.ended) {
        const x = pathX(r.y), heat = M.heatAt(r.id, km, r.air), left = M.rockLeft(r.id, km, r.air);
        drawRock(x, r.y, Math.max(1.4, def.r * Math.sqrt(left)), heat);
        label(lang ? `${Math.round(km)} km` : `${Math.round(km)} 公里`, x + def.r + 14, r.y - 4, { size: 13, align: 'left' });
        if (!r.air) label(T('沒有空氣，不會發光', 'No air, no glow'), x + def.r + 14, r.y + 14, { size: 11.5, align: 'left', color: '#c6d3e0' });
      }
      for (const p of r.frags) if (p.on) { ctx.fillStyle = '#3d332d'; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fill(); }
    } else if (met.stage === 'pick') {
      // 準備丟的石頭和它的路線
      ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1.4; ctx.setLineDash([4, 9]); ctx.lineDashOffset = -time * 20; ctx.beginPath(); ctx.moveTo(PATH.x0, PATH.y0); ctx.lineTo(PATH.x1, PATH.y1); ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0;
      if (met.rock) { const def = M.rock(met.rock), y = PATH.y0 + 20 + 3 * Math.sin(time * 2); drawRock(pathX(y), y, def.r, 0); label(L(ROCK[met.rock].name), pathX(y) - def.r - 10, y, { size: 12.5, align: 'right' }); }
    }
    for (const s of sparks) { ctx.fillStyle = `rgba(${s.col},${clamp(s.life / s.max, 0, 1)})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); }
    hud(T('⬆ 太空', '⬆ Space'), 12, Math.max(20, sy(yKm(M.SKY_TOP) + 8)), { size: 12.5, align: 'left', color: '#d7dcff' });
  }

  // ---------- 版面 ----------
  function flyTalk() {
    if (fly.noteT > 0 && ITEM[fly.note]) return fly.note === 'cold' ? L(ITEM.cold.fact) : `📸 <b>${L(ITEM[fly.note].name)}</b>：${L(ITEM[fly.note].fact)}`;
    if (fly.noteT > 0 && fly.note === 'rocket') return T('<b>啪！</b>氣球到這裡就飛不上去了，因為空氣太稀薄，托不住它。換<b>火箭</b>繼續往上！', '<b>Pop!</b> The balloon cannot climb any higher. The air is too thin to hold it up. Switch to a <b>rocket</b> and keep going!');
    if (fly.noteT > 0 && fly.note === 'fast') return T('飛太快，<b>拍糊了</b>！回到剛剛那裡<b>停一下</b>，等圈圈轉滿。', 'Too fast, <b>the photo is blurry</b>! Go back and <b>hold still</b> until the ring fills up.');
    if (fly.done) return T('五件空氣衣都穿過了！溫度<b>先變冷、再變暖、又變冷、最後變很熱</b>，科學家就是照這個把大氣分成五層。接下來看看哪一件是<b>流星終結者</b>。', 'You have flown through all five coats! The temperature goes <b>colder, warmer, colder again, then very hot</b>, and that is exactly how scientists divide the air into five layers. Next, find out which coat is the <b>meteor terminator</b>.');
    if (!fly.started) return T('地球穿了五件看不見的<b>空氣衣</b>！<b>把氣球往上拖</b>，一件一件穿過去。遇到東西就<b>停下來拍照</b>，還要盯著溫度計喔。', 'Earth wears five invisible <b>coats of air</b>! <b>Drag the balloon upward</b> and fly through them one by one. <b>Stop to take a photo</b> when you meet something, and keep an eye on the thermometer.');
    if (fly.scan) return T(`停住別動！正在拍<b>${ITEM[fly.scan].name[0]}</b>……`, `Hold still! Photographing the <b>${ITEM[fly.scan].name[1].toLowerCase()}</b>…`);
    if (fly.coldT > 0) return T('溫度計掉到最低了！<b>停在這裡別動</b>……', 'The thermometer is at its lowest! <b>Hold still right here</b>…');
    return L(LAYER[M.layerAt(kmNow()).id].say);
  }
  function metTalk() {
    const all = tests.length >= M.TESTS.length, r = met.rock && ROCK[met.rock];
    if (met.stage === 'fly') return met.r?.air === false ? T('沒有空氣，石頭<b>不會發光、也不會變小</b>，直直掉下來！', 'With no air the rock <b>does not glow or shrink</b>. It just keeps falling!') : T('看！一碰到空氣就開始發亮。它衝得太快，把前面的空氣擠得又熱又亮，自己也一層一層燒掉。', 'Look! It lights up as soon as it meets the air. It is so fast that it squeezes the air ahead of it white-hot, and it burns away layer by layer.');
    if (met.stage === 'result' && met.last) {
      if (!met.last.air) return all ? T('五個實驗都完成了！有空氣衣，小石頭在半路就燒光；沒有空氣衣，連沙粒都會砸到地面。<b>謝謝你，空氣衣！</b>', 'All five tests done! With a coat of air, small rocks burn up on the way down. Without one, even a grain of sand hits the ground. <b>Thank you, coat of air!</b>') : T('<b>砰！</b>沒有空氣衣，再小的石頭都會砸到地面。把空氣衣<b>穿回去</b>，試試別顆石頭吧。', '<b>Bang!</b> With no coat of air, even the smallest rock hits the ground. Put the coat <b>back on</b> and try the other rocks.');
      if (!met.last.right) return T(`<b>猜錯了！</b>再看一次：它${ROCK[met.last.id].end[0]}。再丟一次，把答案改過來。`, `<b>Not quite!</b> Look again: ${ROCK[met.last.id].end[1].toLowerCase()}. Throw it again and change your answer.`);
      return all ? T('五個實驗都完成了！<b>石頭越大，衝得越低。</b>小石頭在中氣層就被「終結」，所以中氣層是<b>流星終結者</b>！', 'All five tests done! <b>The bigger the rock, the lower it gets.</b> Small ones are finished off in the mesosphere, which makes it the <b>meteor terminator</b>!') : T('<b>猜對了！</b>你發現了嗎？石頭越大，衝得越低。換一顆試試。', '<b>Correct!</b> Have you noticed? The bigger the rock, the lower it gets. Try another one.');
    }
    if (!met.air) return r ? T(`沒有空氣衣的地球，丟一顆<b>${r.name[0]}</b>會怎麼樣？丟丟看！`, `What happens to a <b>${r.name[1].toLowerCase()}</b> on an Earth with no coat of air? Throw it and see!`) : T('空氣衣<b>脫掉了</b>！現在的地球像月球一樣沒有空氣。選一顆最小的<b>沙粒</b>丟丟看。', 'The coat of air is <b>off</b>! Earth now has no air, just like the Moon. Pick the tiny <b>grain of sand</b> and throw it.');
    if (!r) return M.ROCKS.every((x) => tests.includes(x.id)) && !tests.includes('moon') ? T('四顆石頭都猜對了！最後一個實驗：按下面的按鈕<b>把空氣衣脫掉</b>，再丟一顆沙粒看看。', 'All four rocks solved! One last test: press the button below to <b>take the coat of air off</b>, then throw a grain of sand.') : T('太空的小石頭每天都在掉向地球。<b>選一顆石頭</b>，先猜它會怎麼樣，再把它丟向地球！', 'Little rocks from space fall toward Earth every day. <b>Pick a rock</b>, guess what will happen to it, then throw it at Earth!');
    if (!met.guess) return T(`這顆是<b>${r.name[0]}</b>（${r.size[0]}）。它衝進空氣衣以後會怎麼樣？<b>猜猜看！</b>`, `This one is a <b>${r.name[1].toLowerCase()}</b> (${r.size[1]}). What will happen when it hits the coat of air? <b>Take a guess!</b>`);
    return T('準備好了！按<b>丟向地球</b>，看看你猜得對不對。', 'Ready! Press <b>Throw at Earth</b> and see if you guessed right.');
  }
  const dot = (id) => (id === 'moon' ? '<span class="big">🌙</span>' : `<i class="rk rk-${id}"></i>`);
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    fly.hold = 0;
    const cap = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>`;
    if (tab === 'fly') {
      const tip = fly.tip && ITEM[fly.tip];
      panel.innerHTML = `${cap}
        ${fly.done ? `<button class="cta next" id="next" type="button">${T('下一步：找出流星終結者 →', 'Next: find the meteor terminator →')}</button>` : ''}
        <div class="pair"><button class="ghost fly" id="up" type="button">▲ ${T('往上飛', 'Fly up')}</button><button class="ghost fly" id="down" type="button">▼ ${T('往下降', 'Go down')}</button></div>
        <div class="meters">
          <div class="meter"><span>${T('高度', 'Height')}</span><b id="m-alt"></b></div>
          <div class="meter"><span>🌡 ${T('溫度', 'Temperature')}</span><b id="m-temp"></b></div>
          <div class="meter where"><span>${T('現在在第幾件空氣衣', 'Which coat you are in')}</span><b id="m-layer"></b><span class="coats" aria-hidden="true">${M.LAYERS.map((l) => `<i data-coat="${l.id}" style="--c:${LAYER[l.id].col}"></i>`).join('')}</span></div>
        </div>
        <ul class="missions" aria-label="${T('三個任務', 'Three missions')}">
          <li id="ms-ozone">${T('找到把空氣曬暖的臭氧層', 'Find the ozone layer that warms the air')}</li><li id="ms-cold">${T('找到最冷的地方', 'Find the coldest spot')}</li><li id="ms-iss">${T('飛到國際太空站', 'Fly up to the Space Station')}</li>
        </ul>
        <div class="dex"><h3>${T('高空相簿', 'Sky album')}<span>${album.filter((k) => k !== 'cold').length} / ${M.ITEMS.length}</span></h3>
          <div class="row six">${M.ITEMS.map((p) => `<button type="button" id="dex-${p.id}" data-item="${p.id}" class="${album.includes(p.id) ? 'got' : 'locked'}${freshItem === p.id ? ' fresh' : ''}" aria-pressed="${fly.tip === p.id}"><span class="big">${album.includes(p.id) ? ITEM[p.id].ico : '❔'}</span><span>${album.includes(p.id) ? L(ITEM[p.id].name) : '？'}</span></button>`).join('')}</div>
          <p class="dex-hint">${tip ? (album.includes(fly.tip) ? `${tip.ico} ${L(tip.fact)}` : `💡 ${L(tip.hint)}`) : T('點一張相片再看一次說明；還沒拍到的會給你提示。', 'Tap a photo to read about it again. Tap an empty one for a hint.')}</p></div>
        ${fly.done ? `<button class="ghost" id="fly-again" type="button">⟲ ${T('清空相簿，重新飛一次', 'Clear the album and fly again')}</button>` : ''}`;
      for (const [id, dir] of [['up', 1], ['down', -1]]) {
        const b = $(`#${id}`);
        b.onpointerdown = (e) => { ac(); fly.hold = dir; fly.started = true; try { b.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } };
        b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { fly.hold = 0; };
        b.onclick = (e) => { if (e.detail === 0) { ac(); nudge(dir * 46); } };       // 鍵盤按 Enter／空白鍵：走一小步
        b.oncontextmenu = (e) => e.preventDefault();
      }
      $('#next')?.addEventListener('click', () => setTab('met'));
      $('#fly-again')?.addEventListener('click', resetFly);
      panel.querySelectorAll('[data-item]').forEach((b) => { b.onclick = () => { fly.tip = fly.tip === b.dataset.item ? null : b.dataset.item; pop(520, 0.08); renderPanel(); }; });
      flyKey = ''; updateFly();
    } else {
      const res = met.stage === 'result' && met.last, key = res && (met.last.air ? met.last.id : 'moon'), info = res && ROCK[key], busy = met.stage === 'fly';
      const all = tests.length >= M.TESTS.length;
      panel.innerHTML = `${cap}
        ${res ? `<div class="result${met.last.right ? '' : ' miss'}"><div class="head"><span class="big">${info.ico}</span><h3>${L(info.end)}${freshTest === key ? `<span class="new">${T('新發現！', 'New find!')}</span>` : ''}<small>${L(ROCK[met.last.id].name)}${met.last.air ? T(`｜大約 ${M.rock(met.last.id).endKm} 公里高`, ` | about ${M.rock(met.last.id).endKm} km up`) : T('｜沒穿空氣衣', ' | no coat of air')}</small></h3></div>
          ${met.last.air ? `<p class="verdict ${met.last.right ? 'ok' : 'no'}">${met.last.right ? T('✓ 你猜對了！', '✓ You guessed right!') : T(`✗ 你猜的是「${GUESS[met.last.guess].name[0]}」`, `✗ You guessed “${GUESS[met.last.guess].name[1]}”`)}</p>` : ''}
          <p>${L(info.story)}</p><p class="real">📍 ${L(info.fact)}</p></div>
          <button class="cta" id="again" type="button">${met.last.right ? T('🪨 換一顆石頭', '🪨 Try another rock') : T('🪨 再丟一次', '🪨 Throw it again')}</button>` : `
          <div class="step"><h3><i>1</i>${T('選一顆石頭', 'Pick a rock')}</h3>
            <div class="rocks" role="group" aria-label="${T('石頭的大小', 'Rock sizes')}">${M.ROCKS.map((p) => `<button type="button" id="rock-${p.id}" data-rock="${p.id}" aria-pressed="${met.rock === p.id}" ${busy ? 'disabled' : ''}><span class="pic">${dot(p.id)}</span><b>${L(ROCK[p.id].short)}</b><small>${L(ROCK[p.id].size)}</small></button>`).join('')}</div></div>
          ${met.air ? `<div class="step"><h3><i>2</i>${T('猜猜看：它會怎麼樣？', 'Guess: what will happen to it?')}</h3>
            <div class="guess" role="group" aria-label="${T('你的猜測', 'Your guess')}">${M.OUTCOMES.map((g) => `<button type="button" id="guess-${g}" data-guess="${g}" aria-pressed="${met.guess === g}" ${busy || !met.rock ? 'disabled' : ''}><span>${GUESS[g].ico}</span>${L(GUESS[g].name)}</button>`).join('')}</div></div>` : ''}
          <button class="cta" id="launch" type="button" ${canLaunch() ? '' : 'disabled'}>${busy ? T('飛過去了……', 'Here it goes…') : T('☄️ 丟向地球！', '☄️ Throw at Earth!')}</button>`}
        <button class="ghost coat" id="air" type="button" aria-pressed="${!met.air}" ${busy ? 'disabled' : ''}>${met.air ? T('🧥 把空氣衣脫掉試試看', '🧥 Try taking the coat of air off') : T('🧥 把空氣衣穿回去', '🧥 Put the coat of air back on')}</button>
        <div class="dex"><h3>${T('我做過的實驗', 'Tests I have done')}<span>${tests.length} / ${M.TESTS.length}</span></h3>
          <div class="row five">${M.TESTS.map((id) => `<div class="${tests.includes(id) ? 'got' : 'locked'}${freshTest === id ? ' fresh' : ''}"><span class="pic">${dot(id)}</span><span>${tests.includes(id) ? L(ROCK[id].short) : '？'}</span></div>`).join('')}</div>
          <p class="dex-hint">${all ? T('全部完成！石頭越大，衝得越低。', 'All done! The bigger the rock, the lower it gets.') : T('猜對了才算完成。四顆石頭，加上一次「沒穿空氣衣」。', 'A test counts when you guess right. Four rocks, plus one go with no coat of air.')}</p></div>`;
      $('#talk').innerHTML = metTalk();
      panel.querySelectorAll('[data-rock]').forEach((b) => { b.onclick = () => pickRock(b.dataset.rock); });
      panel.querySelectorAll('[data-guess]').forEach((b) => { b.onclick = () => pickGuess(b.dataset.guess); });
      $('#launch')?.addEventListener('click', launch);
      $('#again')?.addEventListener('click', again);
      $('#air').onclick = toggleAir;
      canvas?.setAttribute('aria-label', T(`從地面到 125 公里高的剖面圖，標出對流層、平流層、中氣層和增溫層。${met.air ? '' : '空氣衣脫掉了。'}${Object.keys(met.flags).filter((k) => k !== 'moon').map((k) => `${ROCK[k].name[0]}在大約 ${met.flags[k]} 公里結束。`).join('')}`, `Cross-section from the ground to 125 km, showing the troposphere, stratosphere, mesosphere and thermosphere. ${met.air ? '' : 'The coat of air is off. '}${Object.keys(met.flags).filter((k) => k !== 'moon').map((k) => `${ROCK[k].name[1]} ended at about ${met.flags[k]} km. `).join('')}`));
    }
    const note = $('#stage-note');
    if (note) note.textContent = tab === 'fly' ? T('示意圖：每一層的高度壓縮過，不是真實比例', 'Illustration: each layer is squeezed, not to scale') : T('高度照比例畫；石頭和房子放大了，動作放慢了', 'Heights are to scale. Rocks and houses are enlarged, motion slowed');
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let flyKey = '';
  function updateFly() {
    if (tab !== 'fly' || !$('#m-alt')) return;
    const km = kmNow(), t = M.tempAt(km), li = M.layerIndex(km), lay = M.LAYERS[li];
    const talk = flyTalk(), key = `${talk}|${fmtKm(km)}|${fmtT(t)}|${li}|${album.length}`;
    if (key === flyKey) return; flyKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#m-alt').innerHTML = `${fmtKm(km)} <small>${T('公里', 'km')}</small>`;
    $('#m-temp').textContent = t === null ? T('量不出來', 'Too thin to read') : fmtT(t);
    $('#m-temp').style.color = tempColor(t);
    $('#m-temp').classList.toggle('long', t === null);
    $('#m-layer').textContent = T(`第 ${li + 1} 件：${LAYER[lay.id].name[0]}`, `Coat ${li + 1}: ${LAYER[lay.id].name[1]}`);
    document.querySelectorAll('[data-coat]').forEach((el, i) => el.classList.toggle('on', i === li));
    for (const id of ['ozone', 'cold', 'iss']) $(`#ms-${id}`).classList.toggle('done', album.includes(id));
    canvas?.setAttribute('aria-label', T(`從地面到太空的剖面圖。探測器在大約 ${fmtKm(km)} 公里高的${LAYER[lay.id].name[0]}，溫度${t === null ? '量不出來' : fmtT(t)}。相簿裡有 ${album.filter((k) => k !== 'cold').length} 張相片。`, `Cross-section from the ground to space. The probe is about ${fmtKm(km)} km up in the ${LAYER[lay.id].name[1].toLowerCase()}, temperature ${t === null ? 'too thin to read' : fmtT(t)}. ${album.filter((k) => k !== 'cold').length} photos in the album.`));
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); fly.hold = 0; $('#float').replaceChildren();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'fly' ? 'none' : 'manipulation';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('空氣衣與流星終結者', 'Coats of air and the meteor terminator')}</p>
          <h1>${T('地球穿了<em>五件</em>空氣衣', 'Earth wears <em>five</em> coats of air')}</h1>
          <p class="sub">${T('搭氣球和火箭從地面飛到太空，一件一件穿過去；再丟石頭，找出哪一件是「流星終結者」。', 'Ride a balloon and a rocket from the ground to space, one coat at a time. Then throw rocks to find the “meteor terminator”.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="fly" aria-selected="${tab === 'fly'}"><span class="n">1</span><span class="t">🎈 ${T('往上飛', 'Fly up')}<small>${T('穿過五件空氣衣', 'Through all five coats')}</small></span></button>
          <button type="button" role="tab" data-tab="met" aria-selected="${tab === 'met'}"><span class="n">2</span><span class="t">☄️ ${T('流星終結者', 'Meteor terminator')}<small>${T('石頭越大，衝得越低？', 'Bigger rock, lower down?')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('從地面到太空', 'From the ground to space')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note" id="stage-note"></p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('空氣衣的三個祕密', 'Three secrets of the coats of air')}</h2>
          <div class="steps">
            <article><div class="ico">⛈️</div><h3>${T('天氣只住在最下面那一件', 'Weather lives only in the bottom coat')}</h3><p>${T('對流層平均只有大約 12 公里厚（赤道比較厚、南北極比較薄），可是雲、雨、雪、颱風和雷電幾乎全都在這裡。客機飛在它的頂端附近，就是為了躲開風雨。', 'The troposphere is only about 12 km thick on average (thicker at the equator, thinner at the poles), yet nearly all clouds, rain, snow, typhoons and lightning happen in it. Airliners cruise near its top to stay clear of the weather.')}</p></article>
            <article><div class="ico">🧴</div><h3>${T('臭氧是地球的防曬油', 'Ozone is Earth’s sunscreen')}</h3><p>${T('平流層裡的臭氧把太陽大部分會曬傷皮膚的紫外線吸收掉。吸進來的能量把空氣變暖，所以平流層和別層不一樣：越高越暖。', 'Ozone in the stratosphere soaks up most of the Sun’s skin-burning ultraviolet rays. That energy warms the air, so the stratosphere is unusual: it gets warmer the higher you go.')}</p></article>
            <article><div class="ico">☄️</div><h3>${T('流星是燒掉的小石頭', 'A meteor is a little rock burning up')}</h3><p>${T('每天大約有四十多公噸的太空塵和小石頭掉向地球。它們撞上空氣、熱到發光，幾乎全部在中氣層附近就燒光了。沒燒完、掉到地面的才叫隕石。', 'About 44 tonnes of space dust and small rocks fall toward Earth every day. They slam into the air, glow with heat, and nearly all burn up around the mesosphere. A piece that survives to reach the ground is called a meteorite.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：地球的五件空氣衣、臭氧防曬油、中氣層的流星終結者，還有極光和太空站住的增溫層。', 'This experiment game goes with this episode of Science Good Listen: Earth’s five coats of air, the ozone sunscreen, the meteor terminator in the mesosphere, and the thermosphere where auroras and the Space Station live.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); flyKey = '';
    canvas.style.touchAction = tab === 'fly' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    // 拖動：手指往上移多少，探測器就往上飛多少（鏡頭會跟上去）
    let drag = null;
    canvas.onpointerdown = (e) => { if (tab !== 'fly') { if (canLaunch()) launch(); return; } ac(); drag = { y: e.clientY, h: fly.to }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } };
    canvas.onpointermove = (e) => { if (drag && tab === 'fly') flyTo(drag.h + ((drag.y - e.clientY) / cam.s) * 1.5); };
    canvas.onpointerup = canvas.onpointercancel = () => { drag = null; };
    canvas.onkeydown = (e) => {
      if (tab === 'fly') { const d = { ArrowUp: 34, ArrowDown: -34, PageUp: 170, PageDown: -170 }[e.key]; if (d) { ac(); nudge(d); e.preventDefault(); } } else if ((e.key === ' ' || e.key === 'Enter') && canLaunch()) { launch(); e.preventDefault(); }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      if (tab === 'fly') stepFly(dt); else stepMet(dt);
      const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'fly') drawFly(); else drawMet();
      screen();
    }
    requestAnimationFrame(frame);
  }
  window.addEventListener('pointerup', () => { fly.hold = 0; });
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__atmos = { fly, met, M, setTab, flyTo, flyToKm, nudge, collect, resetFly, pickRock, pickGuess, launch, again, toggleAir, kmNow, get album() { return album; }, get tests() { return tests; }, get cam() { return cam; }, get tab() { return tab; } };
})();
