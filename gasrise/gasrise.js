'use strict';
// 火山為什麼會爆炸？——畫面、拖曳和噴發動畫。數字都來自 gasrise-model.js。
(() => {
  const C = window.CONFIG, M = window.GasriseModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'lift';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));

  // ---------- 文字 ----------
  const GAS = [
    { ico: '🫧', name: ['一點點', 'A little'] },
    { ico: '🫧🫧', name: ['普通', 'Some'] },
    { ico: '🫧🫧🫧', name: ['超多', 'Lots'] },
  ];
  const VISC = [
    { ico: '💧', name: ['稀稀的', 'Runny'], note: ['像糖水一樣稀，泡泡很容易溜走。', 'Thin like sugar water: bubbles slip away easily.'] },
    { ico: '🍯', name: ['黏黏的', 'Sticky'], note: ['像蜂蜜一樣黏，泡泡要用力才擠得出去。', 'Sticky like honey: bubbles have to push hard to get out.'] },
    { ico: '🥜', name: ['超級稠', 'Very thick'], note: ['像花生醬一樣稠，泡泡被困在裡面。', 'Thick like peanut butter: bubbles are trapped inside.'] },
  ];
  const TYPE = {
    flow: {
      name: ['熔岩河', 'Lava river'], sci: ['科學家叫它「溢流式噴發」', 'Scientists call it an effusive eruption'],
      why: ['氣體很少，泡泡輕輕鬆鬆就溜走了，岩漿只是安靜地流出來。', 'There is little gas and the bubbles slip away easily, so the magma just flows out quietly.'],
      real: ['夏威夷的基拉韋厄火山常常這樣流。', 'Kīlauea in Hawaii often erupts this way.'],
      hint: ['提示：氣體很少、岩漿不太稠。', 'Hint: very little gas, and magma that is not too thick.'],
    },
    dome: {
      name: ['熔岩圓頂', 'Lava dome'], sci: ['科學家叫它「熔岩穹丘」', 'Scientists call it a lava dome'],
      why: ['岩漿太稠、氣體又少，擠不遠，只能在火山口慢慢堆高，像擠不動的牙膏。', 'The magma is too thick and has little gas, so it cannot go far. It piles up at the vent like stiff toothpaste.'],
      real: ['美國聖海倫斯火山在 2004 到 2008 年擠出一座新的熔岩圓頂。', 'Mount St. Helens in the USA squeezed out a new lava dome from 2004 to 2008.'],
      hint: ['提示：氣體很少，岩漿卻稠得像花生醬。', 'Hint: very little gas, but magma as thick as peanut butter.'],
    },
    fountain: {
      name: ['火噴泉', 'Lava fountain'], sci: ['科學家叫它「夏威夷式噴發」', 'Scientists call it a Hawaiian eruption'],
      why: ['岩漿稀稀的，很多泡泡一路膨脹衝上來，把岩漿像噴泉一樣噴上天。', 'The magma is runny. Lots of bubbles swell as they rush up and spray the magma into the sky like a fountain.'],
      real: ['1959 年夏威夷基拉韋厄伊基火山口的火噴泉高達約 580 公尺，比台北 101 還高。', 'In 1959 a lava fountain at Kīlauea Iki in Hawaii reached about 580 m, taller than Taipei 101.'],
      hint: ['提示：稀稀的岩漿，加上不少氣體。', 'Hint: runny magma with a good amount of gas.'],
    },
    strombolian: {
      name: ['砰砰小爆炸', 'Popping bursts'], sci: ['科學家叫它「斯通波利式噴發」', 'Scientists call it a Strombolian eruption'],
      why: ['小泡泡在黏黏的岩漿裡合成大泡泡，每隔一會兒在火山口「砰」地破掉，把岩漿塊拋出去。', 'Small bubbles join into big ones in the sticky magma. Every little while one bursts at the vent and throws out lumps of magma.'],
      real: ['義大利的斯通波利火山這樣噴了兩千多年，晚上遠遠就看得到，被叫做「地中海的燈塔」。', 'Stromboli in Italy has done this for more than two thousand years. It glows at night and is called the “lighthouse of the Mediterranean”.'],
      hint: ['提示：氣體和黏度都選中間。', 'Hint: pick the middle for both gas and stickiness.'],
    },
    explosive: {
      name: ['超級大爆炸', 'Giant blast'], sci: ['科學家叫它「爆炸式噴發」', 'Scientists call it an explosive eruption'],
      why: ['岩漿太稠，泡泡逃不掉，在最後一段路瘋狂膨脹，把岩漿炸成碎片。這些碎片就是火山灰。', 'The magma is too thick for bubbles to escape. They swell wildly near the top and blow the magma to bits. Those bits are volcanic ash.'],
      real: [
        ['日本的櫻島火山常常有這種火山灰爆炸。', 'Sakurajima in Japan often has ash blasts like this.'],
        ['1991 年菲律賓皮納土波火山把火山灰噴到大約 35 公里高。2022 年東加海底火山的火山雲更衝到 57 公里，是量過最高的。', 'In 1991 Pinatubo in the Philippines sent ash about 35 km up. In 2022 the plume from the undersea Tonga volcano reached 57 km, the highest ever measured.'],
      ],
      hint: ['提示：很稠的岩漿，加上很多氣體。', 'Hint: very thick magma with lots of gas.'],
    },
  };
  function tallText(o) {
    if (o.type === 'flow') return o.size ? T('沒有噴上天。熔岩比較黏，流得更慢、更厚。', 'Nothing shoots up. This lava is stickier, so it flows slower and thicker.') : T('沒有噴上天，熔岩安靜地流下山。', 'Nothing shoots up. Lava flows quietly down the mountain.');
    if (o.type === 'dome') return T('沒有噴上天，在火山口慢慢堆高。', 'Nothing shoots up. It slowly piles higher at the vent.');
    if (o.type === 'fountain') return o.size ? T('噴到大約 500 公尺高，跟台北 101 差不多！', 'It sprays about 500 m high, about as tall as Taipei 101!') : T('噴到大約 50 公尺高，差不多 15 層樓。', 'It sprays about 50 m high, like a 15-storey building.');
    if (o.type === 'strombolian') return T('每一次把岩漿塊拋到大約 200 公尺高，差不多 60 層樓。', 'Each burst throws lumps about 200 m high, like a 60-storey building.');
    return o.size ? T('火山灰衝到大約 30 公里高，是聖母峰的三倍多！', 'Ash shoots about 30 km high, more than three times the height of Mount Everest!') : T('火山灰衝到大約 10 公里高，跟客機飛的高度差不多。', 'Ash shoots about 10 km high, about where passenger jets fly.');
  }
  function typeIcon(type) {
    const mountain = '<path d="M5 55 L24 27 Q32 22 40 27 L59 55 Z" fill="#54435a"/><path d="M24 27 Q32 22 40 27 L37 30 Q32 27.5 27 30 Z" fill="#2a2030"/>';
    const art = {
      flow: `${mountain}<path d="M29 28 Q24 40 15 55 h7 Q27 42 32 30 Q37 42 43 55 h6 Q40 40 35 28 Z" fill="#ff8a3d"/><ellipse cx="32" cy="27.5" rx="5.5" ry="2.2" fill="#ffd27a"/>`,
      dome: `${mountain}<path d="M21 29 Q32 6 43 29 Z" fill="#7a6468"/><path d="M27 25 l3 -7 M34 26 l2 -8 M31 28 l0 -6 M38 27 l1 -4" stroke="#ff9a4a" stroke-width="1.7" stroke-linecap="round"/>`,
      fountain: `${mountain}<g stroke="#ffb14e" stroke-width="2.8" fill="none" stroke-linecap="round"><path d="M32 27 Q30 4 20 17"/><path d="M32 27 Q34 4 44 17"/><path d="M32 27 V7"/></g><circle cx="19" cy="19" r="2.2" fill="#ff8a3d"/><circle cx="45" cy="19" r="2.2" fill="#ff8a3d"/><circle cx="32" cy="6" r="2.4" fill="#ffe08a"/>`,
      strombolian: `${mountain}<g fill="#ffb14e"><circle cx="32" cy="9" r="2.6"/><circle cx="22" cy="13" r="2.2"/><circle cx="42" cy="13" r="2.2"/><circle cx="16" cy="21" r="1.8"/><circle cx="48" cy="21" r="1.8"/><circle cx="27" cy="19" r="1.6"/><circle cx="37" cy="19" r="1.6"/></g><path d="M32 26 l-4 -5 M32 26 l4 -5 M32 26 v-7" stroke="#ffe08a" stroke-width="2" stroke-linecap="round"/>`,
      explosive: `<g fill="#a79aa3"><rect x="27" y="14" width="10" height="16"/><circle cx="32" cy="12" r="10"/><circle cx="20" cy="15" r="7.5"/><circle cx="44" cy="15" r="7.5"/><circle cx="12" cy="18" r="5"/><circle cx="52" cy="18" r="5"/></g><g fill="#d5ccd2"><circle cx="29" cy="9" r="5"/><circle cx="41" cy="12" r="3.5"/></g>${mountain}<path d="M28 28 h8 l-1.5 -5 h-5 Z" fill="#ff8a3d"/>`,
    }[type];
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="#0f2033"/><clipPath id="c-${type}"><circle cx="32" cy="32" r="31"/></clipPath><g clip-path="url(#c-${type})">${art}</g></svg>`;
  }

  // ---------- 狀態 ----------
  const lift = { depth: M.MAX_DEPTH, minDepth: M.MAX_DEPTH, touched: false, popped: false, missions: [false, false, false], dragging: false, grab: 0 };
  const recipe = { gas: 1, visc: 1 };
  const run = { phase: 'idle', t: 0, out: null, front: 3.4, shown: false, burstT: 0, flowP: 0, domeR: 0, acc: {}, runs: 0 };
  let found = [];
  try { found = JSON.parse(localStorage.getItem('kidsci-gasrise-dex') || '[]').filter((t) => M.TYPES.includes(t)); } catch { found = []; }
  let freshType = null, dexNote = '';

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

  // ---------- 火山的形狀（世界座標：地面 y=0，往上是負的） ----------
  const VENT_Y = -205, RIM_Y = -234, RIM_X = 48, BASE_X = 350, CH_TOP = 330, PIPE = 26;
  const KM = (CH_TOP - VENT_Y) / M.MAX_DEPTH;
  const depthY = (km) => VENT_Y + km * KM;
  function coneY(x) {
    const a = Math.abs(x);
    if (a >= BASE_X) return 0;
    if (a >= RIM_X) return RIM_Y * (1 - (a - RIM_X) / (BASE_X - RIM_X)) ** 1.7;
    const t = Math.max(0, (a - PIPE) / (RIM_X - PIPE));
    return VENT_Y + (RIM_Y - VENT_Y) * t * t;
  }

  // ---------- 畫布、鏡頭 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0;
  const view = { x0: -255, x1: 255, y0: -335, y1: 525 };
  let cam = { s: 1, ox: 0, oy: 0 }, shake = 0, glow = 0;
  const rect = (x0, x1, y0, y1) => ({ x0, x1, y0, y1 });
  function viewTarget() {
    if (tab === 'lift') return rect(-255, 255, -370, 525);
    if (run.phase !== 'erupting') return rect(-480, 480, -470, 450);
    const o = run.out;
    if (o.type === 'fountain') return o.size ? rect(-640, 640, -960, 400) : rect(-480, 480, -500, 440);
    if (o.type === 'strombolian') return rect(-470, 470, -640, 330);
    if (o.type === 'explosive') return o.size ? rect(-1150, 1150, -1780, 430) : rect(-860, 860, -1200, 430);
    if (o.type === 'dome') return rect(-330, 330, -430, 250);
    return rect(-430, 430, -400, 330);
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

  // 預先畫好的光暈和煙團（比每一顆都畫漸層快很多）
  function sprite(stops, size = 96) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'), grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    stops.forEach(([p, col]) => grad.addColorStop(p, col));
    g.fillStyle = grad; g.fillRect(0, 0, size, size);
    return c;
  }
  const SPR = {
    glow: sprite([[0, 'rgba(255,190,90,.9)'], [0.4, 'rgba(255,120,40,.35)'], [1, 'rgba(255,90,20,0)']]),
    ash: sprite([[0, 'rgba(150,140,150,1)'], [0.55, 'rgba(112,104,116,.95)'], [0.85, 'rgba(84,78,92,.5)'], [1, 'rgba(70,66,80,0)']]),
    ashLight: sprite([[0, 'rgba(196,186,192,1)'], [0.55, 'rgba(150,140,150,.9)'], [0.85, 'rgba(110,102,114,.45)'], [1, 'rgba(90,84,98,0)']]),
    hot: sprite([[0, 'rgba(255,200,110,1)'], [0.5, 'rgba(240,110,50,.8)'], [1, 'rgba(160,50,20,0)']]),
    steam: sprite([[0, 'rgba(255,255,255,.75)'], [0.6, 'rgba(230,240,250,.35)'], [1, 'rgba(220,235,250,0)']]),
  };
  const stars = Array.from({ length: 90 }, (_, i) => ({ u: (i * 0.618 + Math.sin(i * 12.9) * 0.2 + 1) % 1, v: ((i * 0.377 + Math.cos(i * 4.7) * 0.15 + 1) % 1) * 0.92, r: 0.5 + ((i * 7) % 5) / 4, p: i * 1.7 }));

  // ---------- 粒子 ----------
  let lava = [], puffs = [], bubbles = [], bolts = [];
  const G = 900;
  function spawnLava(x, y, vx, vy, r) { if (lava.length < 420) lava.push({ x, y, vx, vy, r, age: 0 }); }
  function spawnPuff(p) { if (puffs.length < 380) puffs.push({ age: 0, vx: 0, vy: 0, gr: 0, rmax: 999, ...p }); }
  function clearFx() { lava = []; puffs = []; bubbles = []; bolts = []; }
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(sx(x), 70, cw - 70)}px`; el.style.top = `${Math.max(64, sy(y))}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }

  // ---------- 每一格：更新 ----------
  function step(dt) {
    const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 3.4);
    for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
    fit();
    shake = Math.max(0, shake - dt);
    const wantGlow = tab === 'erupt' && run.phase === 'erupting' ? ({ flow: 0.5, dome: 0.25, fountain: 0.8, strombolian: 0.55, explosive: 1 })[run.out.type] : 0.12;
    glow += (wantGlow - glow) * (1 - Math.exp(-dt * 2));
    if (tab === 'erupt') stepRun(dt);

    for (const p of lava) { p.age += dt; p.vy += G * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    lava = lava.filter((p) => p.age < 6 && !(p.vy > 0 && p.y > coneY(p.x) - 1));
    for (const p of puffs) {
      p.age += dt;
      if (p.kind === 'ash') {
        const h = (VENT_Y - p.y) / p.top;
        p.vy = -p.v * Math.max(0.05, 1 - h ** 1.6);
        if (h > 0.78) p.vx += p.dir * 150 * dt; else p.vx *= 0.985;
        p.vx = clamp(p.vx, -230, 230);
      } else if (p.kind === 'pdc') {
        p.speed *= 1 - 0.28 * dt; p.x += p.dir * p.speed * dt; p.y = coneY(p.x) - p.r * 0.45;
      }
      if (p.kind !== 'pdc') { p.x += p.vx * dt; p.y += p.vy * dt; }
      p.r = Math.min(p.rmax, p.r + p.gr * dt);
    }
    puffs = puffs.filter((p) => p.age < p.life);
    for (const b of bolts) b.t -= dt;
    bolts = bolts.filter((b) => b.t > 0);
  }

  // ---------- 噴發實驗 ----------
  const every = (name, rate, dt, fn) => { run.acc[name] = (run.acc[name] || 0) + rate * dt; while (run.acc[name] >= 1) { run.acc[name] -= 1; fn(); } };
  function startRun() {
    run.out = M.outcome(recipe.gas, recipe.visc);
    Object.assign(run, { phase: 'rising', t: 0, front: 3.4, shown: false, calm: false, burstT: 0.5, flowP: 0, domeR: 0, acc: {} });
    clearFx(); freshType = null; dexNote = '';
    setRoar(0.16 + recipe.gas * 0.07, 110, 2.4);
    renderPanel();
  }
  function resetRun() { stopRoar(); Object.assign(run, { phase: 'idle', t: 0, out: null, front: 3.4, shown: false, flowP: 0, domeR: 0, acc: {} }); clearFx(); }
  function stepRun(dt) {
    if (run.phase === 'idle') return;
    run.t += dt;
    const { gas, visc } = recipe, start = M.bubbleStartDepth(gas);
    const riseTime = [2.3, 3, 3.8][visc];
    if (run.phase === 'rising') {
      const p = Math.min(1, run.t / riseTime);
      run.front = 3.4 * (1 - p ** 1.7);
      if (p >= 1) beginEruption();
    }
    // 管道裡的泡泡：過了某個深度才冒出來，越往上越大；岩漿越稀，泡泡跑得比岩漿快
    if (run.front < start) every('bub', [6, 15, 28][gas], dt, () => { if (bubbles.length < 110) bubbles.push({ d: start - rnd(0.25), x: rnd(-PIPE + 5, PIPE - 5), r0: rnd(2.3, 3.5), w: rnd(6.28) }); });
    const speed = [0.95, 0.6, 0.42][visc] + [0.9, 0.3, 0][visc];
    for (const b of bubbles) b.d -= speed * dt * (0.7 + 0.5 * (1 - b.d / M.MAX_DEPTH));
    bubbles = bubbles.filter((b) => {
      if (b.d > run.front + 0.02) return true;
      if (run.phase === 'rising' && visc === 2) { b.d = run.front + rnd(0.02, 0.12); return true; }
      if (run.phase === 'rising' && Math.random() < 0.5) spawnLava(b.x, depthY(run.front), rnd(-25, 25), rnd(-110, -50), 1.6);
      return false;
    });
    if (run.phase !== 'erupting') return;

    const o = run.out, ease = run.t < 9 ? 1 : Math.max(0.45, 1 - (run.t - 9) * 0.12);
    if (run.t > 9 && !run.calm) { run.calm = true; setRoar(o.type === 'explosive' ? 0.2 : 0.08, 180, 3); }
    const jet = (speed0, spread, r) => { const a = rnd(-spread, spread), v = speed0 * rnd(0.72, 1); spawnLava(rnd(-8, 8), VENT_Y - 2, Math.sin(a) * v, -Math.cos(a) * v, r); };
    if (o.type === 'flow') {
      run.flowP = Math.min(1, run.flowP + dt / (o.size ? 9 : 5));
      every('spit', 5, dt, () => jet(rnd(90, 190), 0.5, rnd(1.5, 3)));
    } else if (o.type === 'dome') {
      run.domeR = Math.min(84, run.domeR + dt * 13);
      every('steam', 3, dt, () => spawnPuff({ kind: 'steam', x: rnd(-40, 40), y: RIM_Y - run.domeR * 0.7, vx: rnd(-12, 12), vy: rnd(-50, -25), r: rnd(8, 14), gr: 14, life: rnd(2.2, 3.4) }));
    } else if (o.type === 'fountain') {
      run.flowP = Math.min(0.62, run.flowP + dt / 9);
      every('jet', (o.size ? 150 : 75) * ease, dt, () => jet(o.size ? 1060 : 520, 0.2, rnd(2.2, o.size ? 6.5 : 5)));
    } else if (o.type === 'strombolian') {
      run.burstT -= dt;
      if (run.burstT <= 0) {
        run.burstT = rnd(1.2, 1.7);
        for (let i = 0; i < 46; i++) jet(rnd(260, 800), 0.55, rnd(2, 5.5));
        for (let i = 0; i < 4; i++) spawnPuff({ kind: 'smoke', x: rnd(-14, 14), y: VENT_Y - 10, vx: rnd(-25, 25), vy: rnd(-120, -70), r: rnd(12, 20), gr: 22, life: rnd(1.6, 2.4) });
        floatText(T('砰！', 'POP!'), rnd(-60, 60), RIM_Y - 110);
        boom(0.38);
        if (!reduce) shake = 0.18;
      }
    } else {
      const top = o.size ? 1430 : 900, v = o.size ? 720 : 540;
      every('ash', (o.size ? 42 : 28) * ease, dt, () => spawnPuff({ kind: 'ash', x: rnd(-12, 12), y: VENT_Y - 6, vx: rnd(-28, 28), dir: Math.random() < 0.5 ? -1 : 1, v: v * rnd(0.8, 1.1), top: top * rnd(0.9, 1.05), r: rnd(14, 22), gr: o.size ? 56 : 40, rmax: o.size ? 150 : 100, life: o.size ? rnd(6, 7.5) : rnd(5, 6.2), light: Math.random() < 0.35 }));
      every('bomb', 18 * ease, dt, () => jet(rnd(300, 700), 0.45, rnd(1.6, 3.4)));
      if (o.size && run.t > 1.2) every('pdc', 18 * ease, dt, () => { const dir = Math.random() < 0.5 ? -1 : 1; spawnPuff({ kind: 'pdc', dir, x: dir * RIM_X, y: RIM_Y, speed: rnd(140, 230), r: rnd(20, 34), gr: 17, rmax: 78, life: rnd(3.6, 5), light: Math.random() < 0.5 }); });
      if (o.size && run.t > 1) every('bolt', 1.1, dt, () => {
        const pts = []; let x = rnd(-70, 70), y = VENT_Y - rnd(0.3, 0.75) * top;
        for (let i = 0; i < 7; i++) { pts.push([x, y]); x += rnd(-55, 55); y += rnd(40, 85); }
        bolts.push({ pts, t: 0.13 }); burst('highpass', 3000, 900, 0.22, 0.28, 0.05, 0.4); burst('lowpass', 300, 60, 1.2, 0.3, 0.25);
      });
    }
    if (!run.shown && run.t > 1.3) { run.shown = true; finishRun(); }
  }
  function beginEruption() {
    const o = run.out;
    run.phase = 'erupting'; run.t = 0; run.front = 0;
    if (o.type === 'explosive') { if (!reduce) shake = o.size ? 2.2 : 1.3; boom(o.size ? 1 : 0.7); setRoar(o.size ? 0.6 : 0.42, o.size ? 240 : 200, 0.4); floatText(T('轟！！', 'BOOM!!'), 0, RIM_Y - 160); }
    else if (o.type === 'fountain') { boom(o.size ? 0.45 : 0.3); setRoar(o.size ? 0.34 : 0.22, o.size ? 900 : 700, 0.5); }
    else if (o.type === 'strombolian') { setRoar(0.1, 140, 0.5); }
    else if (o.type === 'flow') { pop(240, 0.1); setRoar(0.09, 320, 0.8); }
    else if (o.type === 'dome') { burst('lowpass', 260, 60, 1.6, 0.35); setRoar(0.07, 90, 0.8); }
  }
  function finishRun() {
    const t = run.out.type;
    run.runs++;
    if (!found.includes(t)) {
      found.push(t); freshType = t; ding();
      try { localStorage.setItem('kidsci-gasrise-dex', JSON.stringify(found)); } catch { /* 存不了也沒關係 */ }
    }
    renderPanel();
  }

  // ---------- 畫 ----------
  function world() {
    const jx = shake > 0 ? rnd(-1, 1) * 7 * Math.min(1, shake) : 0, jy = shake > 0 ? rnd(-1, 1) * 7 * Math.min(1, shake) : 0;
    ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + jx), dpr * (cam.oy + jy));
  }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function label(text, x, y, { size = 13, color = '#f1f5f4', align = 'center', weight = 600, outline = 'rgba(8,14,26,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.lineJoin = 'round';
    ctx.strokeText(text, sx(x), sy(y)); ctx.fillStyle = color; ctx.fillText(text, sx(x), sy(y));
    world();
  }
  function conePath() {
    ctx.beginPath(); ctx.moveTo(-BASE_X, 0);
    for (let x = -BASE_X; x <= BASE_X; x += 6) ctx.lineTo(x, coneY(x));
    ctx.lineTo(BASE_X, 0); ctx.closePath();
  }
  function magmaShape() {
    ctx.beginPath();
    ctx.rect(-PIPE, VENT_Y - 5, PIPE * 2, CH_TOP - VENT_Y + 25);
    ctx.moveTo(-PIPE, 296); ctx.quadraticCurveTo(-PIPE, 332, -PIPE - 40, 338); ctx.lineTo(PIPE + 40, 338); ctx.quadraticCurveTo(PIPE, 332, PIPE, 296); ctx.closePath();
    ctx.ellipse(0, 422, 262, 94, 0, 0, Math.PI * 2);
  }
  function drawScene() {
    const visc = tab === 'erupt' ? recipe.visc : 1, gas = tab === 'erupt' ? recipe.gas : 1;
    screen();
    const sky = ctx.createLinearGradient(0, 0, 0, ch);
    sky.addColorStop(0, '#040915'); sky.addColorStop(0.65, '#0d2039'); sky.addColorStop(1, '#2b3357');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, cw, ch);
    const horizon = sy(0);
    for (const s of stars) {
      const y = s.v * ch; if (y > horizon - 8) continue;
      ctx.globalAlpha = 0.35 + 0.4 * Math.sin(time * 1.4 + s.p) ** 2;
      ctx.fillStyle = '#e8f1ff'; ctx.beginPath(); ctx.arc(s.u * cw, y, s.r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (glow > 0.01) {
      const gx = sx(0), gy = sy(RIM_Y), gr = 520 * cam.s * (0.6 + glow);
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
      g.addColorStop(0, `rgba(255,130,50,${0.42 * glow})`); g.addColorStop(1, 'rgba(255,110,40,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    }
    world();
    // 遠山、地面
    ctx.fillStyle = '#0d1b30'; ctx.beginPath(); ctx.moveTo(-3200, 0);
    for (let x = -3200; x <= 3200; x += 60) ctx.lineTo(x, -(22 + 16 * Math.sin(x * 0.011) + 11 * Math.sin(x * 0.023 + 1)));
    ctx.lineTo(3200, 0); ctx.fill();
    // 煙柱畫在山的後面一點點
    drawPuffs((p) => p.kind === 'ash');
    const strata = [['#2e2337', 0], ['#291f32', 78], ['#241b2d', 178], ['#1f1728', 296], ['#1a1322', 470]];
    strata.forEach(([col, y], i) => { ctx.fillStyle = col; ctx.fillRect(-4000, y, 8000, (strata[i + 1]?.[1] ?? 4000) - y + 1); });
    ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1.5;
    for (const [, y] of strata.slice(1)) { ctx.beginPath(); for (let x = -1400; x <= 1400; x += 40) ctx.lineTo(x, y + 5 * Math.sin(x * 0.02 + y)); ctx.stroke(); }
    ctx.fillStyle = '#23423a'; ctx.fillRect(-4000, 0, 8000, 7);
    // 小樹和觀測小屋（讓山看起來很大）
    ctx.fillStyle = '#17332f';
    for (const [x, h] of [[395, 20], [414, 28], [436, 22], [470, 30], [-398, 24], [-560, 26], [545, 24]]) { ctx.beginPath(); ctx.moveTo(x - h * 0.32, 0); ctx.lineTo(x, -h); ctx.lineTo(x + h * 0.32, 0); ctx.fill(); }
    ctx.fillStyle = '#2b3a52'; ctx.fillRect(-470, -17, 26, 17); ctx.beginPath(); ctx.moveTo(-475, -17); ctx.lineTo(-457, -30); ctx.lineTo(-439, -17); ctx.fill();
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(-462, -12, 7, 7);
    // 山（切開來看）
    const rock = ctx.createLinearGradient(0, RIM_Y, 0, 0);
    rock.addColorStop(0, '#665468'); rock.addColorStop(1, '#3d3046');
    conePath(); ctx.fillStyle = rock; ctx.fill();
    ctx.save(); conePath(); ctx.clip();
    ctx.strokeStyle = 'rgba(20,12,26,.35)'; ctx.lineWidth = 3;
    for (const k of [0.82, 0.64, 0.46, 0.28]) { ctx.beginPath(); for (let x = -BASE_X; x <= BASE_X; x += 8) ctx.lineTo(x * k, coneY(x) * k); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.beginPath(); ctx.moveTo(-BASE_X, 0); for (let x = -BASE_X; x <= 0; x += 8) ctx.lineTo(x, coneY(x)); ctx.lineTo(0, 0); ctx.fill();
    ctx.restore();
    // 岩漿庫和管道
    magmaShape(); ctx.fillStyle = '#1d1424'; ctx.fill();
    const level = tab === 'lift' ? VENT_Y - 3 : depthY(run.front);
    ctx.save(); magmaShape(); ctx.clip();
    const pipe = ctx.createLinearGradient(-PIPE, 0, PIPE, 0);
    pipe.addColorStop(0, '#b3371c'); pipe.addColorStop(0.5, '#ffc45c'); pipe.addColorStop(1, '#b3371c');
    const pool = ctx.createRadialGradient(0, 418, 10, 0, 422, 270);
    pool.addColorStop(0, '#fff0b0'); pool.addColorStop(0.35, '#ffb347'); pool.addColorStop(0.72, '#ee5f29'); pool.addColorStop(1, '#9d2318');
    ctx.fillStyle = pool; ctx.fillRect(-270, Math.max(level, 290), 540, 240);
    if (level < 312) { ctx.fillStyle = pipe; ctx.fillRect(-PIPE, level, PIPE * 2, 312 - level); }
    ctx.fillStyle = 'rgba(255,244,190,.16)';
    for (let i = 0; i < 6; i++) { const a = time * (0.25 - visc * 0.07) + i * 1.05; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 150, 424 + Math.sin(a * 1.3) * 38, 46, 15, a * 0.3, 0, 7); ctx.fill(); }
    ctx.fillStyle = `rgba(90,12,10,${[0, 0.17, 0.34][visc]})`; ctx.fillRect(-270, level, 540, 800);
    if (tab === 'erupt' && run.phase !== 'idle') {
      // 岩漿往上流：越黏流得越慢
      ctx.fillStyle = 'rgba(255,240,190,.22)';
      for (let i = 0; i < 9; i++) { const yy = 320 - ((time * (150 - visc * 45) + i * 61) % (320 - VENT_Y)); if (yy > level + 6) { ctx.beginPath(); ctx.ellipse(((i * 13) % 30) - 15, yy, 3.5, 13, 0, 0, 7); ctx.fill(); } }
    }
    // 岩漿庫裡溶著的氣體：小亮點
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < [5, 13, 26][gas]; i++) { const a = i * 2.4 + time * 0.3, rr = 0.25 + ((i * 37) % 60) / 100; ctx.beginPath(); ctx.arc(Math.cos(a) * 235 * rr, 424 + Math.sin(a * 1.7 + i) * 70 * rr, 1.6 + (i % 3) * 0.5, 0, 7); ctx.fill(); }
    // 管道裡的泡泡
    if (tab === 'erupt') {
      const start = M.bubbleStartDepth(gas);
      for (const b of bubbles) {
        const r = Math.min(PIPE * 0.9, b.r0 * Math.cbrt(M.growth(Math.max(0, b.d), start)));
        ctx.beginPath(); ctx.arc(b.x * Math.max(0.15, 1 - r / PIPE) + Math.sin(time * 5 + b.w) * 1.5, depthY(b.d), r, 0, 7);
        ctx.fillStyle = 'rgba(255,247,220,.5)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1; ctx.stroke();
      }
    }
    ctx.restore();
    if (level > VENT_Y + 4) { ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.ellipse(0, level, PIPE, 4, 0, 0, 7); ctx.fill(); }

    if (tab === 'lift') drawLift(); else drawEruption();
    drawPuffs((p) => p.kind !== 'ash');
    // 熔岩塊
    for (const p of lava) {
      const hot = p.age < 0.5 ? '#fff3c4' : p.age < 1.3 ? '#ffb347' : p.age < 2.4 ? '#f0622a' : '#8a2a1a';
      ctx.fillStyle = hot; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
    }
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5;
    for (const p of lava) if (p.r > 2.4 && p.age < 2) ctx.drawImage(SPR.glow, p.x - p.r * 4, p.y - p.r * 4, p.r * 8, p.r * 8);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    // 火山閃電
    for (const b of bolts) {
      ctx.lineJoin = 'round';
      for (const [w, col] of [[9, 'rgba(190,210,255,.35)'], [2.5, '#ffffff']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); b.pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.stroke(); }
    }
    label(T('岩漿庫', 'Magma chamber'), 0, 456, { size: 13, color: '#4a1608', weight: 800, outline: 'rgba(255,236,170,.55)' });
    screen();
  }
  function drawPuffs(test) {
    for (const p of puffs) {
      if (!test(p)) continue;
      const f = p.age / p.life, a = Math.min(1, p.age / 0.25) * (f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1);
      const img = p.kind === 'steam' ? SPR.steam : p.light ? SPR.ashLight : SPR.ash;
      ctx.globalAlpha = a * (p.kind === 'steam' ? 0.55 : 0.92);
      ctx.drawImage(img, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      if (p.kind === 'ash' && p.age < 0.7) { ctx.globalAlpha = (1 - p.age / 0.7) * 0.85; ctx.drawImage(SPR.hot, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
    }
    ctx.globalAlpha = 1;
  }

  // 泡泡電梯
  const MARKS = [4, 3, 2, 1, 0.5, 0.1];
  const R0 = 6.5;
  function bubbleR(depth) { return R0 * Math.cbrt(M.growth(depth)); }
  function drawLift() {
    const y = depthY(lift.depth), r = bubbleR(lift.depth);
    // 深度刻度
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.5;
    for (let km = 0; km <= 4; km++) {
      ctx.beginPath(); ctx.moveTo(-PIPE - 4, depthY(km)); ctx.lineTo(-PIPE - 16, depthY(km)); ctx.stroke();
      label(km ? T(`${km} 公里`, `${km} km`) : T('火山口', 'Vent'), -PIPE - 22, depthY(km), { align: 'right', size: 12.5, color: '#d7e2ee' });
    }
    // 走過的地方留下大小記號
    for (const d of MARKS) {
      if (lift.minDepth > d + 0.005 || (!lift.popped && Math.abs(d - lift.depth) < 0.2 + r / KM)) continue;
      const mr = bubbleR(d), mx = PIPE + 26 + mr, my = depthY(d);
      ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(255,225,170,.75)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      const g = M.growth(d);
      label(`×${g < 10 ? (Math.round(g * 10) / 10).toString() : Math.round(g)}`, mx + mr + 8, my, { align: 'left', size: 13, color: '#f4c26f', weight: 800 });
    }
    // 壓在泡泡上面的岩漿
    if (!lift.popped && lift.depth > 0.05) {
      ctx.fillStyle = 'rgba(60,10,20,.28)'; ctx.fillRect(-PIPE, VENT_Y, PIPE * 2, y - r - VENT_Y);
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      const n = Math.max(1, Math.round(lift.depth * 2.2)), span = y - r - VENT_Y - 14;
      for (let i = 0; i < n; i++) { const ay = VENT_Y + 10 + ((i / n + time * 0.18) % 1) * Math.max(0, span); ctx.beginPath(); ctx.moveTo(-7, ay - 5); ctx.lineTo(0, ay + 2); ctx.lineTo(7, ay - 5); ctx.stroke(); }
    }
    if (lift.popped) {
      const fr = bubbleR(0);
      ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,225,170,.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, VENT_Y - fr - 4, fr, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      label(`×${fmtTimes(M.growth(0))}`, 0, VENT_Y - fr - 4, { size: 20, color: '#ffe08a', weight: 900 });
      return;
    }
    label(`×${fmtTimes(M.growth(lift.depth))}`, Math.max(PIPE, r) + 12, y, { align: 'left', size: 17, color: '#ffe08a', weight: 900 });
    // 泡泡
    const wob = reduce ? 0 : Math.sin(time * 3) * 1.2;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55;
    ctx.drawImage(SPR.glow, wob - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    const g = ctx.createRadialGradient(wob - r * 0.3, y - r * 0.35, r * 0.1, wob, y, r);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.4, 'rgba(255,238,200,.6)'); g.addColorStop(1, 'rgba(255,190,110,.35)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(wob, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.2, 1.6 / cam.s * 0.7); ctx.stroke();
    if (r > 8) { ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(40,20,10,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(wob, y, R0, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    // 還沒拉過：提示往上
    if (!lift.touched) {
      const t = (time * 0.9) % 1;
      ctx.strokeStyle = `rgba(255,255,255,${0.9 * (1 - t)})`; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, y, r + 6 + t * 22, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let i = 0; i < 3; i++) { const ay = y - 26 - i * 16 - t * 10; ctx.globalAlpha = 1 - i * 0.28; ctx.beginPath(); ctx.moveTo(-10, ay); ctx.lineTo(0, ay - 10); ctx.lineTo(10, ay); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
  }
  function drawEruption() {
    if (run.phase !== 'erupting') return;
    const o = run.out;
    if (run.flowP > 0) {
      // 熔岩順著山坡流下來
      const reach = RIM_X + run.flowP * (BASE_X - RIM_X - 20), thick = o.size ? 15 : 11;
      for (const dir of [-1, 1]) {
        const grad = ctx.createLinearGradient(dir * RIM_X, 0, dir * reach, 0);
        grad.addColorStop(0, '#ffd27a'); grad.addColorStop(0.5, '#ff8a3d'); grad.addColorStop(1, o.size ? '#b3371c' : '#e2542a');
        ctx.strokeStyle = grad; ctx.lineWidth = thick; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); for (let a = PIPE; a <= reach; a += 5) ctx.lineTo(dir * a, coneY(dir * a) + thick * 0.2 + Math.sin(a * 0.09 + dir) * 1.6); ctx.stroke();
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(SPR.glow, dir * reach - 26, coneY(dir * reach) - 26, 52, 52); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      }
      ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.ellipse(0, VENT_Y - 3, PIPE + 6, 6, 0, 0, 7); ctx.fill();
    }
    if (run.domeR > 0) {
      const R = run.domeR;
      ctx.fillStyle = '#6f5b62'; ctx.beginPath(); ctx.ellipse(0, VENT_Y + 2, R * 0.86, R * 0.95, 0, Math.PI, 0); ctx.fill();
      for (const [dx, k] of [[-0.55, 0.5], [0.5, 0.58], [0.05, 0.42]]) { ctx.beginPath(); ctx.arc(dx * R, VENT_Y - R * (0.95 - Math.abs(dx)) * 0.72, R * k * 0.62, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.ellipse(-R * 0.25, VENT_Y + 2, R * 0.5, R * 0.8, 0, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#ff9a4a'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      for (let i = 0; i < 7; i++) { const a = Math.PI * (1.12 + i * 0.125), pulse = 0.55 + 0.15 * Math.sin(time * 2 + i); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 1.5 + i * 2) ** 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * 0.3, VENT_Y + Math.sin(a) * R * 0.3); ctx.lineTo(Math.cos(a) * R * 0.86 * pulse * 1.3, VENT_Y + Math.sin(a) * R * 0.95 * pulse * 1.3); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
  }

  // ---------- 版面 ----------
  const fmtDepth = (d) => (d <= 0.004 ? T('火山口', 'At the vent') : d >= 1 ? T(`${d.toFixed(1)} 公里`, `${d.toFixed(1)} km`) : T(`${Math.round(d * 100) * 10} 公尺`, `${Math.round(d * 100) * 10} m`));
  const fmtTimes = (g) => (g < 10 ? (Math.round(g * 10) / 10).toFixed(1) : g < 100 ? String(Math.round(g)) : String(Math.round(g / 10) * 10));
  function liftTalk() {
    const g = M.growth(lift.depth);
    if (!lift.touched) return T('岩漿裡藏著氣體泡泡。<b>抓住泡泡往上拉</b>，看看會發生什麼事！', 'Magma hides bubbles of gas. <b>Grab the bubble and pull it up</b> to see what happens!');
    if (lift.depth <= 0.004) return T('<b>啵！</b>到火山口時，泡泡比出發時大了將近<b>一千倍</b>。最後一小段路長得最快，火山爆炸的力氣就是從這裡來的！', '<b>Pop!</b> At the vent the bubble is almost <b>a thousand times</b> bigger than when it started. It grows fastest in the last little stretch. That is where a volcano gets its explosive power!');
    if (g >= 10) return T('快到地面了，泡泡開始<b>瘋狂長大</b>！再往上一點點就差很多。', 'Nearly at the surface, and the bubble is <b>growing like crazy</b>! Every little step up makes a big difference now.');
    if (g >= 2) return T('壓力剩一半，泡泡就變 <b>2 倍</b>大。可是才爬了一半的路呢！後面會越長越快。', 'With half the pressure, the bubble is <b>twice</b> as big. But that took half the climb! From here it grows faster and faster.');
    return T('越往上，壓在泡泡上面的岩漿越少，泡泡就能<b>撐得更大</b>。', 'The higher it goes, the less magma presses down on it, so the bubble can <b>swell bigger</b>.');
  }
  function eruptTalk() {
    if (run.phase === 'rising') return T('岩漿往上衝了！注意看<b>泡泡在哪裡冒出來</b>，又怎麼越變越大。', 'The magma is rising! Watch <b>where the bubbles appear</b> and how they keep growing.');
    if (run.phase === 'erupting' && !run.shown) return T('來了來了……', 'Here it comes…');
    if (found.length >= M.TYPES.length) return T('太厲害了！<b>5 種噴發</b>都被你找到了，你已經是火山泡泡專家！', 'Amazing! You found all <b>5 eruptions</b>. You are a volcano bubble expert!');
    if (run.runs) return T(`換一種配方再試試，還有 <b>${M.TYPES.length - found.length} 種</b>噴發沒找到！`, `Try another recipe. There are still <b>${M.TYPES.length - found.length}</b> eruptions to find!`);
    return T('調一鍋你的岩漿：選氣體、選黏度，再按<b>噴發</b>！一共有 <b>5 種</b>噴發等你找出來。', 'Mix your own magma: pick the gas, pick the stickiness, then press <b>Erupt</b>! There are <b>5 kinds</b> of eruption to find.');
  }
  function recipeText(type) {
    return M.recipesFor(type).map((r) => `${L(GAS[r.gas].name)} ＋ ${L(VISC[r.visc ?? r.viscosity].name)}`).join(T('、', ', '));
  }

  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'lift') {
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="meters">
          <div class="meter"><span>${T('泡泡在多深', 'Bubble depth')}</span><b id="m-depth"></b></div>
          <div class="meter"><span>${T('壓力是地面的', 'Pressure vs. surface')}</span><b id="m-press"></b><span class="bar"><i id="m-bar"></i></span></div>
          <div class="meter size"><div><span>${T('泡泡比出發時大', 'Bubble size vs. start')}</span><b id="m-size"></b></div><div class="size-dots" aria-hidden="true"><i class="was"></i><i class="now" id="m-dot"></i></div></div>
        </div>
        <div class="slider"><label for="depth">${T('拉這裡也可以移動泡泡', 'You can also move the bubble here')}</label>
          <input type="range" id="depth" min="0" max="${M.MAX_DEPTH}" step="0.01">
          <div class="ends"><span>🔥 ${T('4 公里深', '4 km deep')}</span><span>${T('火山口', 'Vent')} ⛰️</span></div></div>
        <ul class="missions" aria-label="${T('三個小任務', 'Three missions')}">
          <li id="ms-0">${T('把泡泡變成 2 倍大', 'Make the bubble 2 times bigger')}</li>
          <li id="ms-1">${T('把泡泡變成 10 倍大', 'Make the bubble 10 times bigger')}</li>
          <li id="ms-2">${T('讓泡泡衝出火山口', 'Send the bubble out of the vent')}</li>
        </ul>
        <button class="cta next" id="next" type="button" hidden>${T('下一步：自己做一次火山噴發 →', 'Next: make your own eruption →')}</button>
        <button class="ghost" id="lift-reset" type="button">⟲ ${T('把泡泡放回最深的地方', 'Put the bubble back at the bottom')}</button>`;
      $('#depth').oninput = (e) => setDepth(M.MAX_DEPTH - Number(e.target.value), true);
      $('#next').onclick = () => setTab('erupt');
      $('#lift-reset').onclick = () => { lift.minDepth = M.MAX_DEPTH; setDepth(M.MAX_DEPTH); };
      updateLift();
    } else {
      const busy = run.phase === 'rising' || (run.phase === 'erupting' && !run.shown);
      const o = run.shown ? run.out : null, info = o && TYPE[o.type];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${eruptTalk()}</p></div>
        <fieldset class="pick"><legend><i>1</i>${T('岩漿裡的氣體', 'Gas in the magma')}</legend><div class="row">${GAS.map((g, i) => `<button type="button" data-gas="${i}" aria-pressed="${recipe.gas === i}" ${busy ? 'disabled' : ''}><span class="ico">${g.ico}</span>${L(g.name)}</button>`).join('')}</div></fieldset>
        <fieldset class="pick"><legend><i>2</i>${T('岩漿有多黏', 'How sticky is the magma')}</legend><div class="row">${VISC.map((v, i) => `<button type="button" data-visc="${i}" aria-pressed="${recipe.visc === i}" ${busy ? 'disabled' : ''}><span class="ico">${v.ico}</span>${L(v.name)}</button>`).join('')}</div>
          <p class="pick-note">${L(VISC[recipe.visc].note)}</p></fieldset>
        <button class="cta" id="go" type="button" ${busy ? 'disabled' : ''}>${busy ? T('岩漿上升中…', 'Magma rising…') : run.shown ? T('🌋 再噴一次', '🌋 Erupt again') : T('🌋 噴發！', '🌋 Erupt!')}</button>
        ${info ? `<div class="result" id="result"><div class="head">${typeIcon(o.type)}<h3>${resultName(o)}${freshType === o.type ? `<span class="new">${T('新發現！', 'New!')}</span>` : ''}<small>${L(info.sci)}</small></h3></div>
          <p class="tall">${tallText(o)}</p><p>${L(info.why)}</p><p class="real">📍 ${o.type === 'explosive' ? L(info.real[o.size]) : L(info.real)}</p></div>` : ''}
        <div class="dex"><h3>${T('噴發圖鑑', 'Eruption album')}<span>${found.length} / ${M.TYPES.length}</span></h3>
          <div class="row">${M.TYPES.map((t) => `<button type="button" data-dex="${t}" class="${found.includes(t) ? 'got' : 'locked'}${freshType === t ? ' fresh' : ''}" aria-label="${found.includes(t) ? L(TYPE[t].name) : T('還沒找到的噴發', 'Eruption not found yet')}">${typeIcon(t)}<span>${found.includes(t) ? L(TYPE[t].name) : '？'}</span></button>`).join('')}</div>
          <p class="dex-hint" id="dex-hint" aria-live="polite">${dexNote}</p></div>`;
      panel.querySelectorAll('[data-gas]').forEach((b) => { b.onclick = () => pickRecipe('gas', Number(b.dataset.gas)); });
      panel.querySelectorAll('[data-visc]').forEach((b) => { b.onclick = () => pickRecipe('visc', Number(b.dataset.visc)); });
      panel.querySelectorAll('[data-dex]').forEach((b) => { b.onclick = () => { const t = b.dataset.dex; dexNote = found.includes(t) ? `${L(TYPE[t].name)}：${recipeText(t)}` : L(TYPE[t].hint); $('#dex-hint').textContent = dexNote; }; });
      $('#go').onclick = () => { ac(); startRun(); };
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    const banner = $('#banner'), o = tab === 'erupt' && run.shown ? run.out : null;
    banner.hidden = !o;
    if (o) banner.innerHTML = `${typeIcon(o.type)}<b>${resultName(o)}</b>${freshType === o.type ? `<i>${T('新發現！', 'New!')}</i>` : ''}`;
    describe();
  }
  function resultName(o) { return o.type === 'explosive' && !o.size ? T('火山灰大爆炸', 'Ash blast') : L(TYPE[o.type].name); }
  function pickRecipe(key, value) {
    if (recipe[key] === value && run.phase === 'idle') return;
    recipe[key] = value; pop(key === 'gas' ? 500 + value * 120 : 420 - value * 90, 0.08);
    resetRun(); renderPanel();
  }
  function setDepth(depth, fromSlider = false) {
    const before = lift.depth;
    lift.depth = clamp(depth, 0, M.MAX_DEPTH); lift.touched = lift.touched || lift.depth !== M.MAX_DEPTH;
    lift.minDepth = Math.min(lift.minDepth, lift.depth);
    for (const d of MARKS) if (before > d && lift.depth <= d && d < M.MAX_DEPTH) pop(380 + (M.MAX_DEPTH - d) * 110, 0.07);
    if (lift.depth <= 0.004 && !lift.popped) {
      lift.popped = true; lift.depth = 0;
      for (let i = 0; i < 34; i++) { const a = rnd(-1.1, 1.1), v = rnd(150, 520); spawnLava(rnd(-14, 14), VENT_Y - 6, Math.sin(a) * v, -Math.cos(a) * v, rnd(1.6, 4.2)); }
      for (let i = 0; i < 6; i++) spawnPuff({ kind: 'steam', x: rnd(-30, 30), y: VENT_Y - 20, vx: rnd(-40, 40), vy: rnd(-90, -40), r: rnd(14, 26), gr: 26, life: rnd(1.4, 2.2) });
      floatText(`×${fmtTimes(M.growth(0))}！`, 0, RIM_Y - 90); pop(300, 0.25); boom(0.3);
      if (!reduce) shake = 0.25;
    } else if (lift.depth > 0.03) lift.popped = false;
    updateLift(fromSlider);
  }
  function updateLift(fromSlider = false) {
    if (tab !== 'lift' || !$('#m-depth')) return;
    const g = M.growth(lift.depth), pt = M.pressureTimes(lift.depth);
    $('#m-depth').textContent = fmtDepth(lift.depth);
    $('#m-press').innerHTML = `${fmtTimes(pt)} <small>${T('倍', '×')}</small>`;
    $('#m-bar').style.width = `${Math.max(1.5, (M.pressure(lift.depth) / M.pressure(M.MAX_DEPTH)) * 100)}%`;
    $('#m-size').textContent = `×${fmtTimes(g)}`;
    const dot = 6 * Math.cbrt(g); $('#m-dot').style.width = $('#m-dot').style.height = `${dot}px`;
    const slider = $('#depth');
    if (!fromSlider) slider.value = M.MAX_DEPTH - lift.depth;
    slider.setAttribute('aria-valuetext', `${fmtDepth(lift.depth)}，${T('泡泡', 'bubble')} ×${fmtTimes(g)}`);
    const done = [g >= 2, g >= 10, lift.depth <= 0.004];
    done.forEach((ok, i) => {
      if (ok && !lift.missions[i]) { lift.missions[i] = true; ding(); }
      $(`#ms-${i}`).classList.toggle('done', lift.missions[i]);
    });
    $('#next').hidden = !lift.missions.every(Boolean);
    const talk = liftTalk(); if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    describe();
  }
  function describe() {
    if (!canvas) return;
    const g = M.growth(lift.depth);
    canvas.setAttribute('aria-label', tab === 'lift'
      ? T(`火山剖面圖：泡泡在${fmtDepth(lift.depth)}，體積是出發時的 ${fmtTimes(g)} 倍。`, `Volcano cross-section: the bubble is at ${fmtDepth(lift.depth)} and ${fmtTimes(g)} times its starting volume.`)
      : T(`火山剖面圖：氣體${L(GAS[recipe.gas].name)}、岩漿${L(VISC[recipe.visc].name)}。${run.shown ? `噴發結果：${L(TYPE[run.out.type].name)}。` : ''}`, `Volcano cross-section: gas ${L(GAS[recipe.gas].name)}, magma ${L(VISC[recipe.visc].name)}. ${run.shown ? `Result: ${L(TYPE[run.out.type].name)}.` : ''}`));
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; clearFx(); resetRun(); $('#float').replaceChildren();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    $('#lift-track').hidden = tab !== 'lift';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('火山三兄弟', 'The volcano brothers')}</p>
          <h1>${T('火山為什麼會<em>爆炸</em>？', 'Why do volcanoes <em>explode</em>?')}</h1>
          <p class="sub">${T('秘密藏在岩漿的小泡泡裡。', 'The secret hides in the tiny bubbles inside magma.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="lift" aria-selected="${tab === 'lift'}"><span class="n">1</span><span class="t">🫧 ${T('泡泡電梯', 'Bubble elevator')}<small>${T('把泡泡往上拉', 'Pull a bubble up')}</small></span></button>
          <button type="button" role="tab" data-tab="erupt" aria-selected="${tab === 'erupt'}"><span class="n">2</span><span class="t">🌋 ${T('噴發實驗', 'Eruption lab')}<small>${T('調岩漿、收集 5 種噴發', 'Mix magma, collect 5 eruptions')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('火山', 'Volcano')}">
            <canvas id="scene" role="img"></canvas>
            <div id="lift-track" aria-hidden="true" ${tab === 'lift' ? '' : 'hidden'}></div>
            <div id="float" aria-hidden="true"></div>
            <div id="banner" aria-hidden="true" hidden></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('為什麼會這樣？', 'Why does this happen?')}</h2>
          <div class="steps">
            <article><div class="ico">🥤</div><h3>${T('岩漿像一瓶汽水', 'Magma is like a bottle of soda')}</h3><p>${T('在很深的地方，上面的石頭和岩漿壓得很緊，氣體只好乖乖溶在岩漿裡，就像還沒打開的汽水。', 'Deep underground, rock and magma press down hard, so the gas stays dissolved in the magma, just like soda in a closed bottle.')}</p></article>
            <article><div class="ico">🫧</div><h3>${T('往上升，泡泡冒出來', 'Going up, bubbles appear')}</h3><p>${T('岩漿往上升，壓力變小，氣體變成泡泡。壓力每少一半，泡泡就大一倍，所以越靠近地面長得越快。', 'As magma rises, the pressure drops and the gas forms bubbles. Each time the pressure halves, a bubble doubles, so it grows fastest near the surface.')}</p></article>
            <article><div class="ico">💥</div><h3>${T('逃不掉，就爆炸', 'No way out means a blast')}</h3><p>${T('岩漿稀，泡泡溜得掉，火山就安靜地流。岩漿稠，泡泡被困住，最後把岩漿炸成碎片，變成火山灰。', 'In runny magma the bubbles escape and the volcano flows quietly. In thick magma they are trapped, and in the end they blow the magma into bits of ash.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：火山三兄弟、衝上天的火山雲，還有神奇的火山灰。', 'This experiment game goes with this episode of Science Good Listen: three volcano brothers, sky-high volcanic clouds and amazing volcanic ash.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('聽這一集', 'Listen to the episode')}</a><a class="link-btn alt" href="${C.podcast.island}">${T('到宇宙島的火山島', 'Visit Volcano Island')}</a></div></div>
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
    bindDrag();
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  // 拖泡泡：只有管道那一條可以拖，其他地方照樣可以滑動頁面
  function bindDrag() {
    const track = $('#lift-track');
    const depthAt = (ev) => { const r = canvas.getBoundingClientRect(); return ((ev.clientY - r.top - cam.oy) / cam.s - VENT_Y) / KM; };
    track.onpointerdown = (ev) => {
      ac(); lift.dragging = true; track.setPointerCapture(ev.pointerId);
      const d = depthAt(ev); lift.grab = Math.abs(d - lift.depth) * KM * cam.s < 64 ? lift.depth - d : 0;
      setDepth(d + lift.grab); ev.preventDefault();
    };
    track.onpointermove = (ev) => { if (lift.dragging) setDepth(depthAt(ev) + lift.grab); };
    track.onpointerup = track.onpointercancel = () => { lift.dragging = false; };
  }
  function placeTrack() {
    const track = $('#lift-track'); if (!track || track.hidden) return;
    const top = sy(VENT_Y - 70), bottom = sy(CH_TOP + 40), w = Math.max(88, PIPE * 2 * cam.s + 56);
    track.style.cssText = `left:${sx(0) - w / 2}px;top:${top}px;width:${w}px;height:${bottom - top}px`;
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) { step(dt); drawScene(); placeTrack(); }
    requestAnimationFrame(frame);
  }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__gasrise = { lift, recipe, run, setDepth, setTab, startRun, get found() { return found; }, get cam() { return cam; }, depthY };
})();
