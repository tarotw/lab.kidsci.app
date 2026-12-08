'use strict';
// 地心探險記：開鑽地船穿過洋蔥地球的四層，再用地震波幫神祕星球照 CT。規則和數字來自 earthcore-model.js。
(() => {
  const C = window.CONFIG, M = window.EarthcoreModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'dig';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const fmt = (n) => Math.round(n).toLocaleString(lang ? 'en-US' : 'zh-TW');
  const seeded = (s) => () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  function load(key, ok) { try { return JSON.parse(localStorage.getItem(key) || '[]').filter(ok); } catch { return []; } }
  function save(key, list) { try { localStorage.setItem(key, JSON.stringify(list)); } catch { /* 存不了也沒關係 */ } }

  // ---------- 文字：四層、五個樣本、五顆星球 ----------
  const LAYER = {
    crust: { ico: '🧩', name: ['地殼', 'Crust'], state: ['固體，又硬又脆', 'Solid and brittle'], intro: ['這是<b>地殼</b>：又硬又脆的石頭，像一片一片的<b>拼圖</b>，是地球薄薄的皮膚。繼續往下！', 'This is the <b>crust</b>: hard, brittle rock in pieces like a <b>jigsaw</b>. It is the thin skin of the Earth. Keep going!'] },
    mantle: { ico: '🍯', name: ['地函', 'Mantle'], state: ['固體，會慢慢流', 'Solid, slowly flows'], intro: ['進入<b>地函</b>了！這裡的石頭是固體，可是又熱又軟，會像<b>麥芽糖</b>一樣慢慢流。看，船後面的洞自己合起來了！', 'Into the <b>mantle</b>! The rock here is solid, but so hot and soft that it creeps like <b>thick toffee</b>. Look, the tunnel behind the ship is closing up by itself!'] },
    outer: { ico: '🌀', name: ['外核', 'Outer core'], state: ['液體：滾燙的鐵水', 'Liquid iron'], intro: ['這是<b>外核</b>：一大片滾燙的<b>液態鐵</b>！它不停流動，像一台<b>發電機</b>，造出地球的磁場。', 'This is the <b>outer core</b>: a sea of red-hot <b>liquid iron</b>! It never stops flowing, and like a <b>dynamo</b> it makes the Earth\'s magnetic field.'] },
    inner: { ico: '🔆', name: ['內核', 'Inner core'], state: ['固體：壓緊的鐵球', 'Solid iron'], intro: ['<b>內核</b>：一顆發亮的<b>固態鐵球</b>。這裡和太陽表面差不多熱，為什麼沒有融化？因為<b>壓力太大</b>，把鐵擠得緊緊的！', 'The <b>inner core</b>: a glowing ball of <b>solid iron</b>. It is about as hot as the surface of the Sun, so why has it not melted? Because the <b>pressure is so huge</b> that it squeezes the iron tight!'] },
  };
  const SAMPLE = {
    kola: {
      ico: '🚩', name: ['最深的洞', 'The deepest hole'],
      say: ['<b>人類真的鑽過最深的洞</b>只到這裡：大約 12 公里，洞底已經 180°C。離地心還有 6,000 多公里！', '<b>The deepest hole people have ever drilled</b> stops here: about 12 km down, and already 180 °C at the bottom. The centre is still more than 6,000 km away!'],
      card: ['科拉超深鑽孔：12,262 公尺（1989 年），洞底大約 180°C。它只走了到地心路程的大約五百分之一，連地殼都沒鑽穿。', 'The Kola Superdeep Borehole: 12,262 m (1989), about 180 °C at the bottom. That is only about 1/500 of the way to the centre. It never even got through the crust.'],
    },
    crust: {
      ico: '🧩', name: ['地殼樣本', 'Crust sample'],
      say: ['採到<b>地殼</b>樣本！硬硬的岩石。地殼只有大約 5 到 70 公里厚，是地球薄薄的皮膚。', 'Got a <b>crust</b> sample! Hard rock. The crust is only about 5 to 70 km thick, the thin skin of the Earth.'],
      card: ['地殼：固體。大約 5 到 70 公里厚（海底下最薄、高山下最厚）。又硬又脆，分成一片一片像拼圖的板塊。', 'Crust: solid. About 5 to 70 km thick (thinnest under the oceans, thickest under high mountains). Hard and brittle, broken into plates like jigsaw pieces.'],
    },
    mantle: {
      ico: '🍯', name: ['地函樣本', 'Mantle sample'],
      say: ['採到<b>地函</b>樣本！這一段叫<b>軟流圈</b>，像一條很慢很慢的<b>蜂蜜輸送帶</b>，載著上面的板塊，一年只移動幾公分。', 'Got a <b>mantle</b> sample! This part is the <b>asthenosphere</b>, a very slow <b>honey conveyor belt</b> that carries the plates above it just a few centimetres a year.'],
      card: ['地函：固體，可是會像麥芽糖一樣慢慢流。從地殼底下到大約 2,900 公里深，是地球最厚的一層。上面的軟流圈帶著板塊跑。', 'Mantle: solid, but it creeps like thick toffee. It runs from under the crust down to about 2,900 km and is the thickest layer of the Earth. Its upper part, the asthenosphere, carries the plates along.'],
    },
    outer: {
      ico: '🌀', name: ['外核樣本', 'Outer core sample'],
      say: ['採到<b>外核</b>樣本！會流動的鐵水，大約四、五千度。指南針會指北，就是靠它造出來的<b>磁場</b>。', 'Got an <b>outer core</b> sample! Flowing liquid iron at roughly four to five thousand degrees. A compass points north because of the <b>magnetic field</b> it makes.'],
      card: ['外核：液態的鐵，大約 2,200 公里厚。它流動的時候像發電機，造出地球的磁場。', 'Outer core: liquid iron, about 2,200 km thick. As it flows it works like a dynamo and makes the Earth\'s magnetic field.'],
    },
    inner: {
      ico: '🔆', name: ['內核樣本', 'Inner core sample'],
      say: ['採到<b>內核</b>樣本！一塊發燙的固態鐵。這裡的壓力是地面的<b>三百多萬倍</b>，鐵想融化也融化不了。', 'Got an <b>inner core</b> sample! A lump of scorching solid iron. The pressure here is <b>more than three million times</b> that at the surface, so the iron cannot melt even if it wants to.'],
      card: ['內核：固態的鐵球，半徑大約 1,200 多公里，大約 5,000 到 6,000°C，和太陽表面差不多熱。壓力太大，所以是固體。', 'Inner core: a ball of solid iron a bit over 1,200 km in radius, at about 5,000 to 6,000 °C, about as hot as the Sun\'s surface. The pressure is so great that it stays solid.'],
    },
  };
  const NOTE = {
    hot: ['<b>太燙了！</b>船被熱得往後退。越深越熱，船身快變紅的時候要<b>放開</b>，讓它涼一下。', '<b>Too hot!</b> The heat pushed the ship back. It gets hotter the deeper you go, so <b>let go</b> when the hull starts to turn red and let it cool.'],
    'gate-outer': ['噗通！前面是<b>液體</b>，鑽頭抓不住。換成<b>螺旋槳</b>游過去！', 'Splash! It is <b>liquid</b> ahead and the drill cannot grip. Switch to the <b>propeller</b> and swim!'],
    'gate-inner': ['咚！撞到<b>硬硬的東西</b>。這裡更熱，卻是<b>固體</b>！換回<b>鑽頭</b>。', 'Bonk! We hit something <b>hard</b>. It is even hotter here, yet it is <b>solid</b>! Switch back to the <b>drill</b>.'],
    'need-drill': ['螺旋槳在硬石頭裡轉不動！這一層是<b>固體</b>，要用<b>鑽頭</b>。', 'The propeller cannot turn in hard rock! This layer is <b>solid</b>, so use the <b>drill</b>.'],
    'need-prop': ['鑽頭在鐵水裡空轉！這一層是<b>液體</b>，要用<b>螺旋槳</b>。', 'The drill just spins in molten iron! This layer is <b>liquid</b>, so use the <b>propeller</b>.'],
  };
  for (const [id, s] of Object.entries(SAMPLE)) NOTE[`got-${id}`] = s.say;
  const PLANET = {
    pebble: {
      name: ['灰石星', 'Planet Pebble'], look: ['#c3c9d2', '#565d6c', '#8f939d'],
      end: ['從裡到外都是固體', 'Solid all the way through'],
      story: ['每一個測站都收到了 S 波，表示路上沒有液體擋住它。', 'Every station received the S wave, so there was no liquid in its way.'],
      fact: ['S 波是左右搖晃的波，要靠固體一個拉一個把搖晃傳下去。液體一搖就滑開，所以 S 波傳不過去。', 'An S wave shakes from side to side, and it needs a solid to pass the shake along. Liquid just slides apart, so S waves cannot get through.'],
    },
    bigheart: {
      name: ['胖心星', 'Planet Bigheart'], look: ['#f0aac8', '#7a3558', '#a96d88'],
      end: ['一顆超大的液態核心', 'A giant liquid core'],
      story: ['只有震央附近的測站收得到 S 波，影子區超級大，所以液態核心很大。', 'Only the stations near the quake got S waves. The shadow zone is huge, so the liquid core is very big.'],
      fact: ['影子區越大，液態的核心就越大。科學家就是用影子區的大小算出核心的大小。', 'The bigger the shadow zone, the bigger the liquid core. That is how scientists work out the size of a core.'],
    },
    sesame: {
      name: ['芝麻星', 'Planet Sesame'], look: ['#eadba8', '#7d6a35', '#a9925c'],
      end: ['一顆小小的液態核心', 'A tiny liquid core'],
      story: ['只有正對面附近的測站收不到 S 波，影子區很小，所以液態核心也很小。', 'Only the stations almost straight across missed the S wave. The shadow zone is small, so the liquid core is small too.'],
      fact: ['地震發生在不同的地方，波走的路就不一樣。測站越多、地震越多，核心的大小就量得越準。', 'Quakes in different places send waves along different paths. The more stations and quakes there are, the better the core can be measured.'],
    },
    tangerine: {
      name: ['橘子星', 'Planet Tangerine'], look: ['#ffbb6b', '#a14a12', '#c57c3d'],
      end: ['不大不小的液態核心', 'A medium-sized liquid core'],
      story: ['對面有一片測站收不到 S 波，液態核心大約是星球半徑的四成。', 'A patch of stations on the far side missed the S wave. The liquid core is about four tenths of the planet\'s radius.'],
      fact: ['真的地震波在星球裡面會轉彎，因為越深的地方波跑得越快。科學家要用電腦算出彎彎的路線。', 'Real seismic waves bend inside a planet, because waves travel faster the deeper they go. Scientists use computers to work out the curved paths.'],
    },
    earth: {
      name: ['藍色星球', 'The blue planet'], real: ['地球', 'Earth'], look: ['#74c8ff', '#184d9c', '#b9683c'],
      end: ['它就是地球！', 'It is the Earth!'],
      story: ['地球另一邊有一大片收不到 S 波的「影子區」。一百多年前，科學家就是這樣發現地球裡面有一層液態的<b>外核</b>，頂端大約在 2,900 公里深。', 'On the far side of the Earth there is a big “shadow zone” where no S waves arrive. Over a hundred years ago, that is how scientists found the liquid <b>outer core</b>, whose top is about 2,900 km down.'],
      fact: ['1936 年，丹麥科學家英格・萊曼又從 P 波發現：液態外核的中心，還藏著一顆固態的內核。', 'In 1936 the Danish scientist Inge Lehmann found from P waves that a solid inner core is hidden in the middle of the liquid outer core.'],
    },
  };

  // ---------- 狀態 ----------
  const EDGE = M.LAYERS.map((l) => M.yOf(l.bottom));           // 每一層的底在畫面上的位置
  const layerIndex = (y) => { const i = EDGE.findIndex((e) => y < e); return i < 0 ? M.LAYERS.length - 1 : i; };
  const dig = { y: 0, tool: 'drill', hold: false, auto: false, heat: 0, lock: 0, back: 0, pause: 0, started: false, done: false, note: '', noteT: 0, stuck: 0, bonk: 0, spin: 0, seen: [0], got: [], card: null, beep: 0, moving: false, overheats: 0, sway: 0 };
  const scan = { round: 0, id: null, stage: 'aim', back: 'think', quakes: [], aim: 18, guess: 0.08, misses: 0, note: '', knowsLiquid: false, reveal: 0, tick: 0 };
  let found = load('kidsci-earthcore-samples', (k) => SAMPLE[k]);
  let solved = load('kidsci-earthcore-planets', (k) => PLANET[k]);
  let fresh = null, freshPlanet = null;
  let parts = [];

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
  const RP = 150;                                             // 掃描畫面上星球的半徑
  const viewTarget = () => (tab === 'dig' ? { x0: -240, x1: 240, y0: dig.y - 200, y1: dig.y + 240 } : { x0: -230, x1: 230, y0: -215, y1: 215 });
  const view = viewTarget();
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
    narrow = cw < 360;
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
    el.textContent = text; el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 90, ch - 30)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };
  function spark(x, y, n, colors, speed = 120) {
    for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(speed * 0.3, speed); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0, life: rnd(0.5, 1.1), r: rnd(1.6, 3.6), c: colors[Math.floor(rnd(colors.length))] }); }
  }
  function stepParts(dt) {
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.life -= dt; }
    parts = parts.filter((p) => p.life > 0);
    if (parts.length > 240) parts.splice(0, parts.length - 240);
  }
  function drawParts() {
    for (const p of parts) { ctx.globalAlpha = clamp(p.life * 2, 0, 1); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }

  // ---------- 地心探險 ----------
  const Y = { kola: M.yOf(M.KOLA), crust: EDGE[0], a0: M.yOf(M.ASTHENO.top), a1: M.yOf(M.ASTHENO.bottom), mantle: EDGE[1], outer: EDGE[2], end: M.Y_END };
  const rr = seeded(11);
  const ROCKS = Array.from({ length: 64 }, () => ({ x: (rr() * 2 - 1) * 560, y: 18 + rr() * 206, r: 6 + rr() * 13, a: rr() * 6.28, c: rr() }));
  const BLOBS = Array.from({ length: 18 }, () => ({ x: (rr() * 2 - 1) * 520, off: rr() * 760, r: 20 + rr() * 30, sp: 5 + rr() * 6 }));
  const SWIRLS = [[-170, 1110], [165, 1215], [-110, 1395], [200, 1470], [-350, 1280], [370, 1090], [-380, 1480], [400, 1350]];
  const GLINT = Array.from({ length: 46 }, () => ({ x: (rr() * 2 - 1) * 560, y: 1010 + rr() * 540, p: rr() * 6.28 }));
  const curLayer = () => M.LAYERS[layerIndex(dig.y)];
  const digKm = () => (dig.done ? M.R : M.kmOf(dig.y));
  const CUTOFF = { crust: 320, mantle: 190, outer: 640, inner: 250 };
  function note(k, secs = 3) { dig.note = k; dig.noteT = secs; }
  function setTool(t) {
    if (dig.tool === t || dig.done) return;
    ac(); dig.tool = t; dig.stuck = 0; pop(t === 'drill' ? 300 : 620, 0.1);
    if (dig.note.startsWith('gate') || dig.note.startsWith('need')) dig.noteT = 0;
    updateDig();
  }
  function toggleAuto() { if (dig.done || dig.lock > 0) return; ac(); dig.auto = !dig.auto; pop(dig.auto ? 520 : 300, 0.1); updateDig(); }
  function hold(on) { if (on && (dig.done || dig.lock > 0)) return; if (on) ac(); dig.hold = !!on; }
  function resetDig() {
    Object.assign(dig, { y: 0, tool: 'drill', hold: false, auto: false, heat: 0, lock: 0, back: 0, pause: 0, started: false, done: false, note: '', noteT: 0, stuck: 0, bonk: 0, seen: [0], got: [], card: null, moving: false, overheats: 0 });
    fresh = null; parts = []; stopRoar(); renderPanel();
  }
  function collect(id) {
    if (dig.got.includes(id)) return;
    dig.got.push(id); dig.pause = 0.5; dig.card = id;
    if (!found.includes(id)) { found.push(id); fresh = id; save('kidsci-earthcore-samples', found); }
    ding(); note(`got-${id}`, 7.5);
    floatText(`${SAMPLE[id].ico} ${L(SAMPLE[id].name)}`, 0, dig.y + 96);
    spark(0, dig.y, 22, ['#fff3d6', '#f4c26f', '#94dfe1'], 150);
    renderPanel();
  }
  function enterLayer(i) {
    if (dig.seen.includes(i)) return;
    dig.seen.push(i); dig.noteT = 0;
    const id = M.LAYERS[i].id;
    tone('sine', 330, 660, 0.35, 0.14); tone('sine', 495, 990, 0.35, 0.1, 0.12);
    floatText(`${LAYER[id].ico} ${L(LAYER[id].name)}`, 0, dig.y + 96);
    if (dig.moving) setRoar(0.11, CUTOFF[id], 0.4);
  }
  function arrive() {
    dig.y = Y.end; dig.done = true; dig.auto = false; dig.hold = false; dig.noteT = 0; stopRoar();
    ding(); setTimeout(ding, 260); boom(0.3); if (!reduce) shake = 0.4;
    floatText(T('到地心了！', 'The centre!'), 0, Y.end - 130);
    spark(0, Y.end - 30, 70, ['#ffffff', '#ffe08a', '#ff8a3d', '#94dfe1'], 260);
    renderPanel();
  }
  function stepDig(dt) {
    dig.noteT = Math.max(0, dig.noteT - dt); dig.bonk = Math.max(0, dig.bonk - dt * 3); dig.pause = Math.max(0, dig.pause - dt); dig.stuck = Math.max(0, dig.stuck - dt);
    const i = layerIndex(dig.y), lay = M.LAYERS[i], top = i ? EDGE[i - 1] : 0;
    let moving = false, grinding = false;
    if (dig.lock > 0) {
      dig.lock -= dt;
      if (dig.back > 0) { const d = Math.min(dig.back, 70 * dt); dig.back -= d; dig.y = Math.max(top + 2, dig.y - d); }
      dig.heat = M.heatAfter(dig.heat, false, lay.id, dt);
    } else if ((dig.hold || dig.auto) && !dig.done && dig.pause <= 0) {
      dig.started = true;
      const next = M.LAYERS[i + 1];
      if (next && dig.y >= EDGE[i] - 3 && !M.toolWorks(dig.tool, lay.id) && M.toolWorks(dig.tool, next.id)) { dig.y = EDGE[i] + 0.01; moving = true; enterLayer(i + 1); }   // 在門口換對了工具：過去
      else if (M.toolWorks(dig.tool, lay.id)) {
        let ny = dig.y + M.SPEED[lay.id] * dt;
        if (next && ny >= EDGE[i] && !M.toolWorks(dig.tool, next.id)) { ny = EDGE[i] - 0.5; grinding = true; if (dig.stuck <= 0) gate(next.id); }   // 下一層要換工具
        if (ny > dig.y + 0.01 && !grinding) moving = true;
        for (const s of M.SAMPLES) { const yy = M.yOf(s.km); if (dig.y < yy && ny >= yy) collect(s.id); }
        dig.y = ny;
        if (dig.y >= Y.end) { arrive(); return; }
        const ni = layerIndex(dig.y); if (ni !== i) enterLayer(ni);
      } else {
        grinding = true;
        if (dig.stuck <= 0) { note(lay.state === 'solid' ? 'need-drill' : 'need-prop', 3); tone('square', 180, 120, 0.18, 0.12); if (!reduce) shake = 0.12; dig.stuck = 0.7; }
      }
      dig.heat = M.heatAfter(dig.heat, moving, lay.id, dt);
      if (moving && dig.heat >= 1) overheat(top);
    } else dig.heat = M.heatAfter(dig.heat, false, lay.id, dt);
    // 動畫和聲音
    if (moving || grinding) dig.spin += dt * (grinding ? 1.2 : 2.6);
    dig.sway += ((lay.state === 'liquid' ? Math.sin(time * 2.2) * 9 : 0) - dig.sway) * Math.min(1, dt * 4);
    if (moving) {
      if (lay.state === 'solid') { if (Math.random() < dt * 34) { const a = rnd(-2.6, -0.5), v = rnd(60, 150); parts.push({ x: dig.sway + rnd(-8, 8), y: dig.y - 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 260, life: rnd(0.4, 0.8), r: rnd(1.6, 3.4), c: lay.id === 'crust' ? '#c9a57a' : lay.id === 'mantle' ? '#ffb46a' : '#fff6cf' }); } }
      else if (Math.random() < dt * 22) parts.push({ x: dig.sway + rnd(-14, 14), y: dig.y - 70, vx: rnd(-14, 14), vy: -rnd(40, 90), g: 0, life: rnd(0.6, 1.2), r: rnd(2, 4.5), c: 'rgba(255,255,235,.8)' });
      if (dig.heat > M.HEAT_WARN) { dig.beep -= dt; if (dig.beep <= 0) { dig.beep = 0.42; tone('sine', 980, 760, 0.09, 0.09); } }
    }
    if (moving !== dig.moving) { dig.moving = moving; if (moving) setRoar(0.11, CUTOFF[lay.id], 0.3); else stopRoar(); }
    stepParts(dt);
    updateDig();
  }
  function gate(id) {
    dig.stuck = 0.75; note(`gate-${id}`, 4);
    if (id === 'inner') { dig.bonk = 1; tone('square', 150, 60, 0.28, 0.22); burst('lowpass', 500, 90, 0.3, 0.3); if (!reduce) shake = 0.3; try { navigator.vibrate?.(90); } catch { /* 沒有震動也沒關係 */ } }
    else { burst('bandpass', 900, 300, 0.35, 0.3); tone('sine', 420, 180, 0.3, 0.12); spark(dig.sway, EDGE[1], 16, ['#ffe98a', '#fff6cf'], 130); }
  }
  function overheat(top) {
    dig.overheats++; dig.lock = M.COOL_LOCK; dig.back = Math.min(M.PUSH_BACK, Math.max(0, dig.y - top - 2)); dig.auto = false; dig.hold = false;
    note('hot', 4.5); boom(0.32); if (!reduce) shake = 0.45;
    spark(dig.sway, dig.y - 30, 26, ['#ff5a3a', '#ffb347', '#fff3d6'], 190);
  }

  function band(y0, y1, c0, c1, x0, x1) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0 + 1); }
  function wavy(y, x0, x1, amp, freq, phase) { ctx.beginPath(); for (let x = x0; x <= x1 + 12; x += 12) ctx.lineTo(x, y + amp * Math.sin(x * freq + phase)); }
  function drawDig() {
    const vx0 = -cam.ox / cam.s - 8, vx1 = (cw - cam.ox) / cam.s + 8, vy0 = -cam.oy / cam.s - 8, vy1 = (ch - cam.oy) / cam.s + 8;
    const see = (a, b) => vy1 > a && vy0 < b;
    // 天空和地面
    if (see(-900, 0)) {
      band(vy0, 0, '#7cc6ec', '#e3f5fb', vx0, vx1);
      ctx.fillStyle = '#ffd95a'; ctx.beginPath(); ctx.arc(150, -150, 26, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      for (const [x, y, w] of [[-170, -130, 64], [60, -168, 50], [300, -110, 70]]) { const cx = ((x + time * 5 + 600) % 1200) - 600; for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 5, 0.7], [0.5, 4, 0.75]]) { ctx.beginPath(); ctx.ellipse(cx + dx * w, y + dy, w * 0.5 * k, 11 * k, 0, 0, 7); ctx.fill(); } }
      ctx.fillStyle = '#7fb76a'; for (const [x, w, h] of [[-330, 190, 54], [250, 230, 70], [-60, 150, 30]]) { ctx.beginPath(); ctx.ellipse(x, 2, w, h, 0, Math.PI, 0); ctx.fill(); }
      ctx.fillStyle = '#4f9a55'; ctx.fillRect(vx0, -7, vx1 - vx0, 9);
      for (const x of [-215, -196, 96, 196, 218]) { ctx.fillStyle = '#7a5433'; ctx.fillRect(x - 2, -24, 4, 18); ctx.fillStyle = '#3f8a4b'; ctx.beginPath(); ctx.arc(x, -32, 12, 0, 7); ctx.fill(); }
      // 科拉鑽井的鐵塔
      ctx.strokeStyle = '#5a6675'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-158, -6); ctx.lineTo(-146, -62); ctx.lineTo(-134, -62); ctx.lineTo(-122, -6); ctx.moveTo(-154, -24); ctx.lineTo(-126, -24); ctx.moveTo(-150, -44); ctx.lineTo(-130, -44); ctx.stroke();
      ctx.fillStyle = '#e24b3b'; ctx.beginPath(); ctx.moveTo(-140, -62); ctx.lineTo(-140, -80); ctx.lineTo(-124, -73); ctx.lineTo(-140, -68); ctx.fill();
    }
    // 地殼：一層一層的硬石頭，像拼圖一樣分成板塊
    if (see(0, Y.crust)) {
      band(0, Y.crust, '#9a7650', '#5d4634', vx0, vx1);
      ctx.fillStyle = 'rgba(40,24,14,.16)'; ctx.fillRect(176, 0, vx1 - 176, Y.crust);
      ctx.strokeStyle = 'rgba(40,24,14,.28)'; ctx.lineWidth = 2;
      for (let k = 1; k < 7; k++) { wavy(k * 34, vx0, vx1, 5, 0.018, k * 1.9); ctx.stroke(); }
      for (const r of ROCKS) {
        ctx.fillStyle = r.c < 0.5 ? 'rgba(255,225,185,.2)' : 'rgba(40,24,14,.24)';
        ctx.beginPath(); for (let j = 0; j < 6; j++) { const a = r.a + j * 1.047, q = r.r * (0.74 + 0.26 * Math.sin(j * 2.3 + r.a * 3)); ctx.lineTo(r.x + Math.cos(a) * q, r.y + Math.sin(a) * q * 0.72); } ctx.fill();
      }
      // 化石
      ctx.strokeStyle = 'rgba(255,240,215,.6)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath(); for (let a = 0; a < 15; a += 0.3) ctx.lineTo(118 + Math.cos(a) * (2 + a * 1.25), 176 + Math.sin(a) * (2 + a * 1.25)); ctx.stroke();
      ctx.save(); ctx.translate(86, 62); ctx.rotate(-0.4); ctx.fillStyle = 'rgba(255,240,215,.62)'; ctx.fillRect(-16, -3, 32, 6); for (const [bx, by] of [[-16, -4], [-16, 4], [16, -4], [16, 4]]) { ctx.beginPath(); ctx.arc(bx, by, 5, 0, 7); ctx.fill(); } ctx.restore();
      // 板塊的拼圖接縫
      ctx.strokeStyle = 'rgba(30,18,10,.62)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(176, 0); ctx.lineTo(176, 62); ctx.arc(176, 82, 20, -Math.PI / 2, Math.PI / 2); ctx.lineTo(176, 150); ctx.arc(176, 170, 20, -Math.PI / 2, Math.PI / 2, true); ctx.lineTo(176, Y.crust); ctx.stroke();
      // 人類最深的洞
      ctx.strokeStyle = '#1e140d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-140, -2); ctx.lineTo(-140, Y.kola); ctx.stroke();
      ctx.strokeStyle = '#aab4c0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-140, -2); ctx.lineTo(-140, Y.kola - 3); ctx.stroke();
      ctx.fillStyle = '#e24b3b'; ctx.beginPath(); ctx.moveTo(-140, Y.kola); ctx.lineTo(-146, Y.kola - 9); ctx.lineTo(-134, Y.kola - 9); ctx.fill();
      label(T('🚩 人類最深的洞', '🚩 Deepest hole ever'), -140, Y.kola + 18, { size: narrow ? 11.5 : 12.5 });
      label(T('約 12 公里', 'about 12 km'), -140, Y.kola + 36, { size: narrow ? 11.5 : 12.5, color: '#ffe08a' });
      label(T('拼圖一樣的板塊', 'Plates like a jigsaw'), 176, 26, { size: 12, color: '#ffe9cf' });
    }
    // 地函：又熱又軟的固體，像麥芽糖慢慢流
    if (see(Y.crust, Y.mantle)) {
      const g = ctx.createLinearGradient(0, Y.crust, 0, Y.mantle); g.addColorStop(0, '#7b2f1f'); g.addColorStop(0.35, '#b23f1c'); g.addColorStop(1, '#f08a2c');
      ctx.fillStyle = g; ctx.fillRect(vx0, Y.crust, vx1 - vx0, Y.mantle - Y.crust + 1);
      for (const b of BLOBS) {
        const yy = Y.mantle - ((time * (reduce ? 0 : b.sp) + b.off) % 720); if (yy < vy0 - 80 || yy > vy1 + 80) continue;
        const gr = ctx.createRadialGradient(b.x, yy, 0, b.x, yy, b.r * 1.7); gr.addColorStop(0, 'rgba(255,196,96,.34)'); gr.addColorStop(1, 'rgba(255,196,96,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(b.x, yy, b.r, b.r * 1.7, 0, 0, 7); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,210,140,.17)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (let k = 0; k < 14; k++) { const yy = Y.crust + 26 + k * 54; if (yy < vy0 - 30 || yy > vy1 + 30) continue; wavy(yy, vx0, vx1, 14, 0.011, k * 1.7 + time * 0.14); ctx.stroke(); }
      // 軟流圈：蜂蜜輸送帶
      if (see(Y.a0 - 20, Y.a1 + 20)) {
        const ag = ctx.createLinearGradient(0, Y.a0, 0, Y.a1); ag.addColorStop(0, 'rgba(255,205,96,0)'); ag.addColorStop(0.2, 'rgba(255,205,96,.3)'); ag.addColorStop(0.8, 'rgba(255,205,96,.3)'); ag.addColorStop(1, 'rgba(255,205,96,0)');
        ctx.fillStyle = ag; ctx.fillRect(vx0, Y.a0, vx1 - vx0, Y.a1 - Y.a0);
        ctx.strokeStyle = 'rgba(255,236,170,.75)'; ctx.fillStyle = 'rgba(255,236,170,.75)'; ctx.lineWidth = 3;
        for (let j = 0; j < 20; j++) {
          const x = ((j * 137 + time * (reduce ? 0 : 11)) % 1200) - 600, yy = Y.a0 + 28 + ((j * 53) % 140);
          ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + 40, yy); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x + 50, yy); ctx.lineTo(x + 38, yy - 6); ctx.lineTo(x + 38, yy + 6); ctx.fill();
        }
        label(T('軟流圈：蜂蜜輸送帶', 'Asthenosphere: honey conveyor'), -138, Y.a0 + 14, { size: 12.5, color: '#fff3d6' });
        label(T('帶著上面的板塊慢慢跑 →', 'carrying the plates above →'), -138, Y.a0 + 32, { size: 12, color: '#ffe08a' });
      }
    }
    // 外核：翻滾的液態鐵，像發電機
    if (see(Y.mantle, Y.outer)) {
      const g = ctx.createLinearGradient(0, Y.mantle, 0, Y.outer); g.addColorStop(0, '#ff9b24'); g.addColorStop(0.5, '#ffc93c'); g.addColorStop(1, '#ffe27a');
      ctx.fillStyle = g; ctx.fillRect(vx0, Y.mantle, vx1 - vx0, Y.outer - Y.mantle + 1);
      const tt = reduce ? 0 : time;
      ctx.lineCap = 'round';
      for (let k = 0; k < 11; k++) {
        const yy = Y.mantle + 24 + k * 52; if (yy < vy0 - 40 || yy > vy1 + 40) continue;
        ctx.strokeStyle = k % 2 ? 'rgba(255,255,225,.36)' : 'rgba(226,110,20,.3)'; ctx.lineWidth = k % 2 ? 4 : 7;
        ctx.beginPath(); for (let x = vx0; x <= vx1 + 10; x += 10) ctx.lineTo(x, yy + 12 * Math.sin(x * 0.021 + tt * 1.7 + k) + 6 * Math.sin(x * 0.052 - tt * 2.4 + k * 2)); ctx.stroke();
      }
      for (const [x, yy] of SWIRLS) {
        if (yy < vy0 - 60 || yy > vy1 + 60) continue;
        ctx.strokeStyle = 'rgba(255,255,235,.55)'; ctx.lineWidth = 3;
        ctx.beginPath(); for (let a = 0; a < 11; a += 0.3) ctx.lineTo(x + Math.cos(a + tt * 1.5) * (3 + a * 3.4), yy + Math.sin(a + tt * 1.5) * (3 + a * 3.4) * 0.8); ctx.stroke();
      }
      for (const s of GLINT) { if (s.y < vy0 || s.y > vy1) continue; const a = 0.5 + 0.5 * Math.sin(time * 4 + s.p); ctx.fillStyle = `rgba(255,255,255,${a * 0.9})`; ctx.beginPath(); ctx.arc(s.x, s.y, 1.2 + a * 1.6, 0, 7); ctx.fill(); }
      // 磁力線
      ctx.strokeStyle = 'rgba(70,150,255,.75)'; ctx.lineWidth = 2.6; ctx.setLineDash([12, 9]); ctx.lineDashOffset = -tt * 34;
      for (const [x, w] of [[-150, 60], [-190, 110], [150, 60], [190, 110]]) { ctx.beginPath(); ctx.ellipse(x, (Y.mantle + Y.outer) / 2, w, 232, 0, 0, 7); ctx.stroke(); }
      ctx.setLineDash([]);
      label(T('🧲 磁力線', '🧲 Magnetic field lines'), -150, Y.mantle + 34, { size: 12.5, color: '#d7ecff' });
    }
    // 內核：發亮的固態鐵球
    if (see(Y.outer, Y.end + 400)) {
      const g = ctx.createLinearGradient(0, Y.outer, 0, Y.end); g.addColorStop(0, '#ffcc55'); g.addColorStop(1, '#ffeaa6');
      ctx.fillStyle = g; ctx.fillRect(vx0, Y.outer, vx1 - vx0, Y.end + 500 - Y.outer);
      ctx.strokeStyle = 'rgba(196,112,22,.4)'; ctx.lineWidth = 1.8;
      const hs = 26, hh = hs * 0.866;
      for (let row = Math.floor((Math.max(vy0, Y.outer) - Y.outer) / (hh * 2)) - 1; Y.outer + row * hh * 2 < Math.min(vy1, Y.end + 400); row++) for (let col = Math.floor(vx0 / (hs * 3)) - 1; col * hs * 3 < vx1; col++) for (const [ox, oy] of [[0, 0], [hs * 1.5, hh]]) {
        const cx = col * hs * 3 + ox, cy = Y.outer + 20 + row * hh * 2 + oy; if (cy < Y.outer + 14) continue;
        ctx.beginPath(); for (let j = 0; j < 6; j++) ctx.lineTo(cx + Math.cos(j * 1.047) * hs, cy + Math.sin(j * 1.047) * hs); ctx.closePath(); ctx.stroke();
      }
      const pr = 210 + (reduce ? 0 : 14 * Math.sin(time * 2)), gl = ctx.createRadialGradient(0, Y.end, 0, 0, Y.end, pr); gl.addColorStop(0, 'rgba(255,255,255,.95)'); gl.addColorStop(0.4, 'rgba(255,246,200,.5)'); gl.addColorStop(1, 'rgba(255,246,200,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, Y.end, pr, 0, 7); ctx.fill();
      if (dig.done) { // 到地心了：放光芒
        ctx.fillStyle = 'rgba(255,255,255,.42)';
        for (let j = 0; j < 12; j++) { const a = j * 0.5236 + (reduce ? 0 : time * 0.35), w = 0.075; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 46, Y.end + Math.sin(a) * 46); ctx.lineTo(Math.cos(a - w) * 330, Y.end + Math.sin(a - w) * 330); ctx.lineTo(Math.cos(a + w) * 330, Y.end + Math.sin(a + w) * 330); ctx.fill(); }
      }
      ctx.strokeStyle = '#e2542a'; ctx.lineWidth = 2.5; ctx.setLineDash([8, 7]); ctx.beginPath(); ctx.moveTo(vx0, Y.end); ctx.lineTo(vx1, Y.end); ctx.stroke(); ctx.setLineDash([]);
      label(T('地心：深度 6,371 公里', 'The centre: 6,371 km down'), 0, Y.end + 26, { size: 14, color: '#fff3d6', outline: 'rgba(120,50,10,.9)' });
    }
    // 層和層的界線
    for (const [yy, km, id] of [[Y.crust, 35, 'mantle'], [Y.mantle, 2900, 'outer'], [Y.outer, 5150, 'inner']]) {
      if (!see(yy - 30, yy + 30)) continue;
      ctx.strokeStyle = 'rgba(20,10,6,.5)'; ctx.lineWidth = 4; wavy(yy, vx0, vx1, 3, 0.03, km); ctx.stroke();
      label(`↓ ${L(LAYER[id].name)} · ${T(`約 ${fmt(km)} 公里`, `about ${fmt(km)} km`)}`, vx1 - 14, yy + 17, { size: 12.5, align: 'right', color: '#fff3d6' });
    }
    // 船挖出來的洞：硬的地殼留得住，地函會慢慢合起來，鐵水裡留不住
    const tip = dig.y, x = dig.sway;
    if (tip > 2) {
      ctx.fillStyle = '#231710'; ctx.fillRect(-13, -2, 26, Math.max(0, Math.min(tip - 20, Y.crust) + 2));
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(-13, Math.min(tip - 20, Y.crust)); ctx.moveTo(13, 0); ctx.lineTo(13, Math.min(tip - 20, Y.crust)); ctx.stroke();
      const li = layerIndex(Math.min(tip, Y.end - 1));
      if (li === 1 || li === 3) { const a = Math.max(li === 1 ? Y.crust : Y.outer, tip - (li === 1 ? 190 : 120)); ctx.fillStyle = li === 1 ? 'rgba(45,12,6,.8)' : 'rgba(170,110,30,.5)'; ctx.beginPath(); ctx.moveTo(-1, a); ctx.lineTo(1, a); ctx.lineTo(13, tip - 30); ctx.lineTo(-13, tip - 30); ctx.fill(); }
    }
    drawParts();
    drawShip(x, tip);
    // 船旁邊的讀數
    const km = digKm();
    label(T(`深度 ${fmt(km)} 公里`, `${fmt(km)} km deep`), x + 30, tip - (narrow ? 66 : 62), { size: narrow ? 13 : 14, align: 'left' });
    label(tempText(km), x + 30, tip - (narrow ? 40 : 42), { size: narrow ? 12 : 13, align: 'left', color: '#ffd9a0' });
    if (!dig.started) {
      const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '44px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👇', -6, 50 + t * 26); ctx.globalAlpha = 1;
      const hintTxt = T('按住畫面往下鑽', 'Press and hold to drill');
      let tx = 0;
      if (narrow) {   // 窄螢幕：讓開左邊「人類最深的洞」（英文比較長，再往右推）
        ctx.font = `700 13px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
        const w = ctx.measureText(hintTxt).width;
        tx = (Math.min(Math.max(sx(34), 140 + w / 2), cw - 8 - w / 2) - cam.ox) / cam.s;
      }
      label(hintTxt, tx, 118, { size: narrow ? 13 : 15, color: '#fff3d6' });
    }
    drawHud();
  }
  function drawShip(x, y) {
    const jig = dig.stuck > 0 && !reduce ? rnd(-2, 2) : 0, bounce = dig.bonk > 0 ? -Math.sin(dig.bonk * Math.PI) * 14 : 0;
    ctx.save(); ctx.translate(x + jig, y + bounce);
    if (dig.tool === 'drill') {
      ctx.fillStyle = '#aab6c4'; ctx.beginPath(); ctx.moveTo(-13, -24); ctx.lineTo(13, -24); ctx.lineTo(0, 0); ctx.fill();
      ctx.strokeStyle = '#586676'; ctx.lineWidth = 2.4;
      for (let k = 0; k < 4; k++) { const u = (k / 4 + dig.spin) % 1, w = 13 * (1 - u), yy = -24 + 24 * u; ctx.beginPath(); ctx.moveTo(-w, yy - 2); ctx.lineTo(w, yy + 2); ctx.stroke(); }
    } else {
      ctx.strokeStyle = '#586676'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(0, -9); ctx.stroke();
      const w = 4 + 14 * Math.abs(Math.cos(dig.spin * 6.28));
      ctx.fillStyle = '#d8eeff'; ctx.strokeStyle = '#4f6e8c'; ctx.lineWidth = 1.5;
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * w * 0.55, -8, w * 0.55, 5, 0, 0, 7); ctx.fill(); ctx.stroke(); }
      ctx.fillStyle = '#586676'; ctx.beginPath(); ctx.arc(0, -8, 3.4, 0, 7); ctx.fill();
    }
    // 船身
    const body = () => { ctx.beginPath(); ctx.roundRect(-18, -80, 36, 58, [18, 18, 8, 8]); };
    ctx.fillStyle = '#f3f6fa'; body(); ctx.fill();
    ctx.fillStyle = '#e2542a'; ctx.fillRect(-18, -40, 36, 8);
    ctx.fillStyle = '#c8d2de'; ctx.fillRect(-24, -34, 6, 14); ctx.fillRect(18, -34, 6, 14);
    ctx.fillStyle = '#16324c'; ctx.beginPath(); ctx.arc(0, -58, 10.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#8fdcff'; ctx.beginPath(); ctx.arc(0, -58, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#16324c'; ctx.beginPath(); ctx.arc(-3, -59, 1.5, 0, 7); ctx.arc(3, -59, 1.5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#16324c'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(0, -56.5, 3.4, 0.3, Math.PI - 0.3); ctx.stroke();
    if (dig.heat > 0.05) { ctx.fillStyle = `rgba(255,56,24,${dig.heat * 0.62})`; body(); ctx.fill(); }
    ctx.strokeStyle = '#2a3b4e'; ctx.lineWidth = 2; body(); ctx.stroke();
    // 船頭上的熱度條
    ctx.fillStyle = 'rgba(8,20,36,.8)'; ctx.beginPath(); ctx.roundRect(-22, -96, 44, 8, 4); ctx.fill();
    const hot = dig.heat > M.HEAT_WARN; ctx.fillStyle = hot ? (Math.floor(time * 6) % 2 ? '#ff5a3a' : '#ffd95a') : '#7fe0b0';
    ctx.beginPath(); ctx.roundRect(-20.5, -94.5, 41 * clamp(dig.heat, 0.04, 1), 5, 2.5); ctx.fill();
    ctx.restore();
    // 重要的提醒直接寫在船旁邊（手機上對話泡泡可能被捲到畫面外）
    const swap = dig.noteT > 0 && (dig.note.startsWith('gate') || dig.note.startsWith('need'));
    if (dig.lock > 0) label(T('❄️ 散熱中……', '❄️ Cooling down…'), x, y - 114, { size: 13.5, color: '#bfeaff' });
    else if (swap) label(dig.note === 'gate-outer' || dig.note === 'need-prop' ? T('💧 是液體！換螺旋槳 🌀', '💧 Liquid! Use the propeller 🌀') : T('🪨 是固體！換鑽頭 ⛏️', '🪨 Solid! Use the drill ⛏️'), x, y - 114, { size: 14.5, color: '#ffe08a' });
    else if (hot && dig.moving) label(T('🔥 太燙了，快放開！', '🔥 Too hot, let go!'), x, y - 114, { size: 14.5, color: '#ffd0c0' });
  }
  /** 畫面上方：現在在哪一層；左上角：照真實比例的地球小圖。 */
  function drawHud() {
    screen();
    const lay = curLayer(), text = `${LAYER[lay.id].ico} ${L(LAYER[lay.id].name)}｜${L(LAYER[lay.id].state)}`;
    const r = clamp(ch * 0.105, 30, 46), cx = 12 + r, cy = 12 + r;
    const left = cx + r + 12, right = cw - 62;
    let size = 14; do { ctx.font = `700 ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; size -= 1; } while (ctx.measureText(text).width + 24 > right - left && size > 10);
    const w = ctx.measureText(text).width + 24, mid = clamp(cw / 2, left + w / 2, Math.max(left + w / 2, right - w / 2));
    ctx.fillStyle = 'rgba(8,20,36,.82)'; ctx.beginPath(); ctx.roundRect(mid - w / 2, 12, w, 30, 15); ctx.fill();
    ctx.fillStyle = '#fff3d6'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, mid, 27.5);
    // 小圖
    ctx.fillStyle = 'rgba(8,20,36,.82)'; ctx.beginPath(); ctx.roundRect(6, 6, r * 2 + 12, r * 2 + 30, 14); ctx.fill();
    ctx.fillStyle = '#c9512a'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffc93c'; ctx.beginPath(); ctx.arc(cx, cy, r * (1 - 2900 / M.R), 0, 7); ctx.fill();
    ctx.fillStyle = '#fffbe6'; ctx.beginPath(); ctx.arc(cx, cy, r * (1 - 5150 / M.R), 0, 7); ctx.fill();
    ctx.strokeStyle = '#7fb0d8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
    const py = cy - r + (digKm() / M.R) * r;
    ctx.strokeStyle = '#231710'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, py); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#e2542a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, py, 3.6 + (reduce ? 0 : Math.sin(time * 5) * 0.8), 0, 7); ctx.fill(); ctx.stroke();
    ctx.font = "700 11.5px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = '#c6d3e0';
    ctx.fillText(T('真的比例', 'True scale'), cx, cy + r + 13);
    world();
  }
  const round = (v, step) => Math.round(v / step) * step;
  function tempText(km) { const t = M.tempAt(km), v = fmt(t < 100 ? round(t, 5) : t < 1000 ? round(t, 10) : round(t, 100)); return T(`約 ${v}°C`, `about ${v} °C`); }
  function pressText(km) {
    const p = M.pressureAt(km);
    if (p < 2) return T('1 倍', '×1');
    if (p < 10000) return T(`約 ${fmt(round(p, 100) || 100)} 倍`, `about ×${fmt(round(p, 100) || 100)}`);
    if (lang) return p < 1e6 ? `about ×${fmt(round(p, 10000))}` : `about ×${(p / 1e6).toFixed(1)} million`;
    return `約 ${fmt(Math.round(p / 10000))} 萬倍`;
  }

  // ---------- 地震波掃描 ----------
  const P = () => M.planet(scan.id);
  const reads = () => scan.quakes.flatMap((q) => q.reads);
  const lastQuake = () => scan.quakes[scan.quakes.length - 1];
  const CRATER = {};
  for (const [n, p] of M.PLANETS.entries()) { const r = seeded(31 + n * 7); CRATER[p.id] = Array.from({ length: 13 }, () => { const a = r() * 6.28, d = Math.sqrt(r()) * 0.86; return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: 0.05 + r() * 0.11 }; }); }
  function newPlanet() {
    Object.assign(scan, { id: M.nextPlanet(solved, scan.round), stage: 'aim', back: 'think', quakes: [], aim: 18, guess: 0.08, misses: 0, note: '', knowsLiquid: false, reveal: 0 });
    freshPlanet = null; renderPanel();
  }
  function fire(k = scan.aim) {
    if (!['aim', 'think', 'size'].includes(scan.stage)) return;
    ac(); k = ((Math.round(k) % M.SOURCES) + M.SOURCES) % M.SOURCES;
    scan.quakes = scan.quakes.filter((q) => q.k !== k);
    scan.quakes.push({ k, t: 0, reads: M.readings(P(), k).map((r) => ({ ...r, pd: false, sd: false })) });
    if (scan.quakes.length > 3) scan.quakes.shift();
    scan.back = scan.knowsLiquid ? 'size' : 'think'; scan.stage = 'wave'; scan.aim = k; scan.note = '';
    boom(0.42); if (!reduce) shake = 0.4;
    const a = M.sourceAngle(k); spark(Math.cos(a) * RP, Math.sin(a) * RP, 26, ['#fff3d6', '#ffd75a', '#ff8a3d'], 170);
    renderPanel();
  }
  const another = () => fire(scan.aim + 7);
  function answer(liquid) {
    if (scan.stage !== 'think') return;
    ac();
    if (liquid === P().liquid) {
      scan.note = '';
      if (liquid) { scan.knowsLiquid = true; scan.stage = 'size'; ding(); } else startReveal();
    } else { scan.misses++; scan.note = liquid ? 'not-liquid' : 'not-solid'; tone('square', 200, 120, 0.25, 0.14); if (!reduce) shake = 0.2; }
    renderPanel();
  }
  function setGuess(g) {
    if (scan.stage !== 'size') return;
    const v = clamp(Math.round(g * 100) / 100, 0.06, 0.95); if (v === scan.guess) return;
    scan.guess = v; scan.note = '';
    if (time - scan.tick > 0.07) { scan.tick = time; tone('sine', 300 + v * 500, 300 + v * 500, 0.04, 0.035); }
    updateScan();
  }
  function confirm() {
    if (scan.stage !== 'size') return;
    ac(); const v = M.verdict(scan.guess, reads());
    if (v === 'ok') startReveal();
    else { scan.misses++; scan.note = v; tone('square', 200, 120, 0.25, 0.14); if (!reduce) shake = 0.2; renderPanel(); }
  }
  function startReveal() { scan.stage = 'reveal'; scan.reveal = 0; scan.note = ''; tone('sine', 260, 780, 1.3, 0.1); renderPanel(); }
  function stepScan(dt) {
    const q = lastQuake();
    if (q) q.t += dt;
    if (scan.stage === 'wave' && q) {
      let p = 0, s = 0, x = 0;
      for (const r of q.reads) { if (!r.pd && q.t >= r.tP) { r.pd = true; p++; } if (!r.sd && q.t >= r.tS) { r.sd = true; r.s ? s++ : x++; } }
      if (p) pop(760, 0.07); if (s) pop(430, 0.08); if (x) tone('square', 150, 110, 0.14, 0.07);
      if (q.t > 2 / M.VS + 0.45) { scan.stage = scan.back; if (scan.back === 'think' && !q.reads.every((r) => r.s)) tone('sine', 520, 390, 0.3, 0.1); renderPanel(); }
    }
    if (scan.stage === 'reveal') {
      scan.reveal += dt / (reduce ? 0.4 : 1.7);
      if (scan.reveal >= 1) {
        scan.reveal = 1; scan.stage = 'result';
        if (!solved.includes(scan.id)) { solved.push(scan.id); freshPlanet = scan.id; save('kidsci-earthcore-planets', solved); }
        ding(); setTimeout(ding, 240); floatText(T('破解了！', 'Solved!'), 0, -120);
        spark(0, 0, 50, ['#ffffff', '#ffe08a', '#94dfe1', '#ed9fba'], 240);
        renderPanel();
      }
    }
    stepParts(dt);
  }
  const pt = (a, r = RP) => [Math.cos(a) * r, Math.sin(a) * r];
  function drawScan() {
    // 太空
    screen();
    const bg = ctx.createRadialGradient(cw / 2, ch / 2, 20, cw / 2, ch / 2, Math.max(cw, ch) * 0.7); bg.addColorStop(0, '#16284a'); bg.addColorStop(1, '#050b18');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
    const sr = seeded(5);
    for (let i = 0; i < 70; i++) { const x = sr() * cw, y = sr() * ch, a = 0.35 + 0.65 * Math.abs(Math.sin(time * (0.5 + sr()) + i)); ctx.fillStyle = `rgba(255,255,255,${a * 0.8})`; ctx.beginPath(); ctx.arc(x, y, 0.6 + sr() * 1.2, 0, 7); ctx.fill(); }
    world();
    const p = P(), info = PLANET[p.id], [c0, c1, rock] = info.look, open = scan.stage === 'reveal' || scan.stage === 'result' ? ease(clamp(scan.reveal, 0, 1)) : 0;
    const q = lastQuake(), all = reads();
    // 星球的外表
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, RP, 0, 7); ctx.clip();
    const g = ctx.createRadialGradient(-RP * 0.35, -RP * 0.4, RP * 0.1, 0, 0, RP * 1.1); g.addColorStop(0, c0); g.addColorStop(1, c1);
    ctx.fillStyle = g; ctx.fillRect(-RP, -RP, RP * 2, RP * 2);
    for (const c of CRATER[p.id]) { ctx.fillStyle = p.id === 'earth' ? 'rgba(84,170,96,.85)' : 'rgba(0,0,0,.16)'; ctx.beginPath(); ctx.ellipse(c.x * RP, c.y * RP, c.r * RP * (p.id === 'earth' ? 1.7 : 1), c.r * RP, c.x * 3, 0, 7); ctx.fill(); }
    // 還沒切開：裡面是看不到的
    if (open < 1) { const fog = ctx.createRadialGradient(0, 0, 0, 0, 0, RP); fog.addColorStop(0, 'rgba(8,14,28,.82)'); fog.addColorStop(0.7, 'rgba(8,14,28,.55)'); fog.addColorStop(1, 'rgba(8,14,28,.12)'); ctx.globalAlpha = 1 - open; ctx.fillStyle = fog; ctx.fillRect(-RP, -RP, RP * 2, RP * 2); ctx.globalAlpha = 1; }
    // 切開之後
    if (open > 0) {
      ctx.globalAlpha = open;
      const ig = ctx.createRadialGradient(0, 0, 0, 0, 0, RP); ig.addColorStop(0, '#f0a060'); ig.addColorStop(1, rock);
      ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(0, 0, RP - 5, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.14)'; ctx.lineWidth = 2; for (const k of [0.82, 0.66]) { if (k * RP > p.core * RP + 8) { ctx.beginPath(); ctx.arc(0, 0, k * RP, 0, 7); ctx.stroke(); } }
      if (p.liquid) {
        const cr = p.core * RP, cg = ctx.createRadialGradient(0, 0, 0, 0, 0, cr); cg.addColorStop(0, '#fff3a8'); cg.addColorStop(1, '#ffab2a');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, cr, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,235,.7)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
        for (let k = 0; k < 3; k++) { const rr2 = cr * (0.42 + k * 0.22), a0 = (reduce ? 0 : time) * (1.3 - k * 0.3) + k * 2; ctx.beginPath(); ctx.arc(0, 0, rr2, a0, a0 + 1.7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, rr2, a0 + 3.14, a0 + 4.84); ctx.stroke(); }
        if (p.inner) { const ir = p.inner * RP, ic = ctx.createRadialGradient(0, 0, 0, 0, 0, ir); ic.addColorStop(0, '#ffffff'); ic.addColorStop(1, '#ffe9a6'); ctx.fillStyle = ic; ctx.beginPath(); ctx.arc(0, 0, ir, 0, 7); ctx.fill(); ctx.strokeStyle = '#e8a032'; ctx.lineWidth = 1.5; ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
    }
    // P 波的波紋：哪裡都到得了
    if (scan.stage === 'wave' && q) {
      const [qx, qy] = pt(M.sourceAngle(q.k));
      for (const lag of [0, 0.16, 0.32]) { const r = (q.t - lag) * M.VP * RP; if (r <= 0 || r > RP * 2.05) continue; ctx.strokeStyle = `rgba(127,214,255,${0.6 - lag})`; ctx.lineWidth = 4 - lag * 6; ctx.beginPath(); ctx.arc(qx, qy, r, 0, 7); ctx.stroke(); }
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, RP, 0, 7); ctx.stroke();
    // 猜的核心
    const fitNow = scan.stage === 'size' ? M.fitOf(scan.guess, all) : null;
    if (scan.stage === 'size') {
      const gr = scan.guess * RP;
      ctx.fillStyle = 'rgba(255,205,90,.3)'; ctx.beginPath(); ctx.arc(0, 0, gr, 0, 7); ctx.fill();
      ctx.strokeStyle = '#ffd75a'; ctx.lineWidth = 3; ctx.setLineDash([9, 7]); ctx.lineDashOffset = -time * 14; ctx.beginPath(); ctx.arc(0, 0, gr, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      const [hx, hy] = pt(0.6, gr); ctx.fillStyle = '#ffd75a'; ctx.strokeStyle = '#3a2a06'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(hx, hy, 9, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#3a2a06'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hx - 4, hy - 3); ctx.lineTo(hx + 4, hy + 3); ctx.stroke();
    }
    // 波走過的路：綠色＝S 波有到，紅色虛線＝S 波不見了
    const showPaths = scan.stage !== 'aim';
    if (showPaths) for (const qq of scan.quakes) {
      const waving = scan.stage === 'wave' && qq === q, [ax, ay] = pt(M.sourceAngle(qq.k));
      for (const r of qq.reads) {
        if (waving && !r.sd) continue;
        if (r.delta < 0.01) continue;
        let [bx, by] = pt(M.stationAngle(r.i));
        if (r.s) {
          const hit = fitNow && r.rmin < scan.guess - M.EPS;
          ctx.strokeStyle = hit ? (Math.floor(time * 6) % 2 ? '#ffb347' : '#ffffff') : 'rgba(125,255,176,.5)'; ctx.lineWidth = hit ? 3.5 : 1.6; ctx.setLineDash([]);
        } else {
          const cov = fitNow && r.rmin < scan.guess + M.EPS;
          ctx.strokeStyle = cov ? '#ff9a8c' : '#ff4a36'; ctx.lineWidth = cov ? 2 : 3.2; ctx.setLineDash([7, 6]);
          if (open > 0.5 && p.liquid) { // 切開之後看得到：S 波到液體就停了
            const dx = bx - ax, dy = by - ay, A = dx * dx + dy * dy, B = 2 * (ax * dx + ay * dy), Cq = ax * ax + ay * ay - (p.core * RP) ** 2, disc = B * B - 4 * A * Cq;
            if (disc > 0) { const t = (-B - Math.sqrt(disc)) / (2 * A); bx = ax + dx * t; by = ay + dy * t; ctx.setLineDash([]); }
          }
        }
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]);
        if (!r.s && open > 0.5 && p.liquid) { ctx.strokeStyle = '#ff3b2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx - 5, by - 5); ctx.lineTo(bx + 5, by + 5); ctx.moveTo(bx + 5, by - 5); ctx.lineTo(bx - 5, by + 5); ctx.stroke(); }
      }
    }
    // 測站：左邊的燈是 P 波，右邊的燈是 S 波
    for (let i = 0; i < M.STATIONS; i++) {
      const a = M.stationAngle(i), r = q && q.reads[i];
      ctx.strokeStyle = '#c6d3e0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(...pt(a, RP)); ctx.lineTo(...pt(a, RP + 8)); ctx.stroke();
      ctx.save(); ctx.translate(...pt(a, RP + 16)); ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = '#0b1626'; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(-15, -8.5, 30, 17, 8.5); ctx.fill(); ctx.stroke();
      const pOn = r && r.pd, sOn = r && r.sd && r.s, sMiss = r && r.sd && !r.s;
      ctx.fillStyle = pOn ? '#7fd6ff' : '#24384d'; ctx.beginPath(); ctx.arc(-7, 0, 5, 0, 7); ctx.fill();
      ctx.fillStyle = sOn ? '#ff8fc0' : sMiss ? '#4a1a1a' : '#24384d'; ctx.beginPath(); ctx.arc(7, 0, 5, 0, 7); ctx.fill();
      if (sMiss) { ctx.strokeStyle = '#ff6b5a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(4, -3); ctx.lineTo(10, 3); ctx.moveTo(10, -3); ctx.lineTo(4, 3); ctx.stroke(); }
      ctx.restore();
    }
    // 震央
    for (const qq of scan.quakes) {
      const [x, y] = pt(M.sourceAngle(qq.k)), pulse = qq === q && scan.stage === 'wave' ? 1 + 0.25 * Math.sin(time * 20) : 1;
      ctx.fillStyle = '#ffd75a'; ctx.strokeStyle = '#b2401c'; ctx.lineWidth = 2;
      ctx.beginPath(); for (let j = 0; j < 16; j++) { const rr2 = (j % 2 ? 6 : 14) * pulse, a = j * Math.PI / 8 + time * 0.5; ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // 瞄準的位置
    if (scan.stage === 'aim' || (scan.stage === 'think' && document.activeElement === canvas)) {
      const [x, y] = pt(M.sourceAngle(scan.aim)), k = reduce ? 0.5 : (time * 1.1) % 1;
      ctx.strokeStyle = `rgba(255,215,90,${1 - k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 10 + k * 18, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#ffd75a'; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      if (scan.stage === 'aim') { const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '40px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', x + 4, y + 52 - t * 14); ctx.globalAlpha = 1; }
    }
    drawParts();
    // 中間的字
    if (scan.stage === 'aim') { label('?', 0, 0, { size: 64, color: 'rgba(255,255,255,.85)' }); label(T('裡面看不到', 'Cannot see inside'), 0, 46, { size: 13, color: '#c6d3e0' }); }
    if (scan.stage === 'result') {
      if (p.liquid) { label(T('液態核心', 'Liquid core'), 0, p.inner ? p.core * RP - 16 : 0, { size: 13, color: '#3a2206', outline: 'rgba(255,255,255,.85)' }); if (p.inner) label(T('固態內核', 'Solid inner core'), 0, 0, { size: 11.5, color: '#3a2206', outline: 'rgba(255,255,255,.85)' }); }
      else label(T('全部是固體', 'Solid all through'), 0, 0, { size: 14 });
    }
    label(`● ${T('P 波', 'P wave')}`, lang ? -112 : -100, -203, { size: 12.5, color: '#7fd6ff' });
    label(`● ${T('S 波', 'S wave')}`, lang ? -30 : -34, -203, { size: 12.5, color: '#ff8fc0' });
    label(`✗ ${T('沒收到 S 波', 'no S wave')}`, lang ? 62 : 54, -203, { size: 12.5, color: '#ff8f7d' });
  }

  // ---------- 版面 ----------
  function digTalk() {
    if (dig.done) return T('<b>到地心了！</b>深度 6,371 公里。其實沒有任何機器到得了這裡，那科學家怎麼知道地球裡面的樣子？用<b>地震波</b>幫地球照 CT！', '<b>You reached the centre!</b> 6,371 km down. In real life no machine can ever get here, so how do scientists know what is inside the Earth? They scan it with <b>earthquake waves</b>!');
    if (dig.noteT > 0 && NOTE[dig.note]) return L(NOTE[dig.note]);
    if (!dig.started) return T('我們要坐<b>想像的鑽地船</b>去地心！<b>按住畫面</b>（或按下面的按鈕）往下鑽。船身變紅就放開，讓它涼一下。', 'We are off to the centre of the Earth in an <b>imaginary drill ship</b>! <b>Press and hold the picture</b> (or use the button below) to drill down. Let go when the hull turns red so it can cool.');
    return L(LAYER[curLayer().id].intro);
  }
  function scanTalk() {
    const p = P(), info = PLANET[p.id], q = lastQuake(), miss = q ? q.reads.filter((r) => !r.s).length : 0, f = M.fitOf(scan.guess, reads());
    switch (scan.stage) {
      case 'aim': return T('這顆<b>神祕星球</b>沒辦法切開來看。那就幫它照 CT：<b>點星球的邊邊</b>製造一個地震，看 12 個測站收到什麼波！', 'We cannot cut this <b>mystery planet</b> open, so let us scan it instead. <b>Tap the edge of the planet</b> to set off a quake and see which waves the 12 stations pick up!');
      case 'wave': return T('地震波出發了！跑得快的 <b>P 波</b>（藍燈）先到，跑得慢的 <b>S 波</b>（粉紅燈）晚一點到……', 'The waves are off! The fast <b>P wave</b> (blue light) arrives first and the slower <b>S wave</b> (pink light) a little later…');
      case 'think':
        if (scan.note === 'not-solid') return T('再看一次：紅色虛線那幾條路，S 波<b>不見了</b>。固體擋不住 S 波，只有<b>液體</b>會。', 'Look again: along the red dashed paths the S wave <b>vanished</b>. A solid cannot stop S waves. Only a <b>liquid</b> can.');
        if (scan.note === 'not-liquid') return T('再看一次：這次每個測站的 S 波都到了，路上<b>沒有液體</b>擋住它。不放心的話，換個地方再發一次地震。', 'Look again: this time the S wave reached every station, so <b>no liquid</b> was in its way. To be sure, set off another quake somewhere else.');
        return miss ? T(`咦！對面有 <b>${miss} 個測站收不到 S 波</b>（紅色虛線）。記得嗎？<b>S 波過不了液體</b>。這顆星球的中心是什麼？`, `Look! <b>${miss} stations on the far side got no S wave</b> (red dashed lines). Remember, <b>S waves cannot cross liquid</b>. What is in the middle of this planet?`)
          : T('每一個測站都收到了 P 波和 S 波（綠線）。<b>S 波過不了液體</b>，可是這裡每條路都通。這顆星球裡面是什麼？', 'Every station got both the P wave and the S wave (green lines). <b>S waves cannot cross liquid</b>, yet every path here is clear. What is inside this planet?');
      case 'size':
        if (scan.note === 'big') return T('<b>太大了！</b>綠線是 S 波走得過去的路，液體不可能擋在那裡。把圓圈縮小一點。', '<b>Too big!</b> The S wave got through along the green lines, so no liquid can be there. Make the circle smaller.');
        if (scan.note === 'small') return T('<b>太小了！</b>還有紅線沒被蓋住，那條路上一定有液體。把圓圈放大一點。', '<b>Too small!</b> Some red lines are not covered, and there must be liquid on those paths. Make the circle bigger.');
        return f.ok ? T('對上了！想量得更準，可以<b>換個地方再發一次地震</b>；準備好了就按「就是這麼大」。', 'It fits! For a sharper answer, <b>set off another quake somewhere else</b>. When you are ready, press “This big”.')
          : T('答對了，中心有<b>液體</b>！它有多大呢？<b>拖動金色圓圈</b>：要蓋住每一條紅線，可是不能碰到綠線。', 'Right, there is <b>liquid</b> in the middle! How big is it? <b>Drag the golden circle</b>: it must cover every red line but must not touch a green one.');
      case 'reveal': return T('把星球切開來看看……', 'Cutting the planet open to check…');
      default: return solved.length >= M.PLANETS.length && freshPlanet !== p.id ? T(`又破解一次<b>${L(info.real || info.name)}</b>！五顆星球你都掃描過了，你是地震波偵探！`, `<b>${L(info.real || info.name)}</b> solved again! You have scanned all five planets. You are a seismic detective!`)
        : p.id === 'earth' ? T('等一下……這個大小，<b>它就是我們的地球</b>！科學家沒有切開地球，就是用這個方法知道外核是液體的。', 'Wait… with a core this size, <b>it is our own Earth</b>! Scientists never cut the Earth open. This is how they learned that the outer core is liquid.')
          : T(`破解了！<b>${L(info.name)}</b>：${L(info.end)}。${scan.misses ? '' : '而且一次就答對！'}`, `Solved! <b>${L(info.name)}</b>: ${L(info.end).toLowerCase()}.${scan.misses ? '' : ' And right first time!'}`);
    }
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'dig') {
      const card = dig.card && SAMPLE[dig.card];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${dig.done ? `<button class="cta next" id="next" type="button">${T('下一步：用地震波掃描神祕星球 →', 'Next: scan a mystery planet with quake waves →')}</button><button class="ghost" id="dig-again" type="button">⟲ ${T('再鑽一次', 'Drill again')}</button>`
    : `<button class="cta" id="dig" type="button"></button>
        <fieldset class="pick"><legend>${T('工具：固體用鑽頭，液體用螺旋槳', 'Tool: drill for solid, propeller for liquid')}</legend><div class="row two">
          <button type="button" id="tool-drill" data-tool="drill"><span class="ico">⛏️</span>${T('鑽頭', 'Drill')}</button>
          <button type="button" id="tool-prop" data-tool="prop"><span class="ico">🌀</span>${T('螺旋槳', 'Propeller')}</button>
        </div></fieldset>`}
        <div class="meters">
          <div class="meter"><span>${T('深度', 'Depth')}</span><b id="m-depth"></b></div>
          <div class="meter"><span>🌡️ ${T('溫度', 'Temperature')}</span><b id="m-temp"></b></div>
          <div class="meter"><span>${T('壓力（地面的幾倍）', 'Pressure (× surface)')}</span><b id="m-press"></b></div>
          <div class="meter"><span>🔥 ${T('船身熱度', 'Hull heat')}</span><b id="m-heat"></b><span class="bar"><i id="m-heatbar"></i></span></div>
        </div>
        <div class="dex"><h3>${T('我的地心相簿', 'My deep-Earth album')}<span>${found.length} / ${M.SAMPLES.length}</span></h3>
          <div class="row">${M.SAMPLES.map((s) => `<button type="button" data-sample="${s.id}" class="${found.includes(s.id) ? 'got' : 'locked'}${fresh === s.id ? ' fresh' : ''}" aria-pressed="${dig.card === s.id}" ${found.includes(s.id) ? '' : 'disabled'}><span class="big">${found.includes(s.id) ? SAMPLE[s.id].ico : '❔'}</span><span>${found.includes(s.id) ? L(SAMPLE[s.id].name) : '？'}</span></button>`).join('')}</div>
          <p class="dex-hint">${card && found.includes(dig.card) ? `${card.ico} ${L(card.card)}` : T('一路往下，會收集到最深的洞和四層的樣本。點一下收集到的可以再看一次。', 'On the way down you will collect the deepest hole and a sample from each of the four layers. Tap one you have collected to read about it again.')}</p></div>`;
      $('#dig')?.addEventListener('click', toggleAuto);
      $('#next')?.addEventListener('click', () => setTab('scan'));
      $('#dig-again')?.addEventListener('click', resetDig);
      panel.querySelectorAll('[data-tool]').forEach((b) => { b.onclick = () => setTool(b.dataset.tool); });
      panel.querySelectorAll('[data-sample]').forEach((b) => { b.onclick = () => { dig.card = b.dataset.sample; fresh = null; pop(560, 0.08); renderPanel(); }; });
      digKey = ''; updateDig();
    } else {
      const p = P(), info = PLANET[p.id], q = lastQuake(), result = scan.stage === 'result', all = solved.length >= M.PLANETS.length;
      const got = q ? q.reads.filter((r) => r.s).length : 0, busy = scan.stage === 'wave' || scan.stage === 'reveal';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${scanTalk()}</p></div>
        ${scan.stage === 'aim' ? `<button class="cta" id="quake" type="button">💥 ${T('製造地震', 'Set off a quake')}</button>` : ''}
        ${busy ? `<button class="cta" type="button" disabled>${scan.stage === 'wave' ? T('地震波傳遞中……', 'Waves on their way…') : T('切開來看……', 'Cutting it open…')}</button>` : ''}
        ${scan.stage === 'think' ? `<div class="pair choice" role="group" aria-label="${T('這顆星球的中心是什麼？', 'What is in the middle of this planet?')}">
            <button type="button" id="ans-solid"><span class="ico">🪨</span>${T('裡面全是固體', 'Solid all through')}</button>
            <button type="button" id="ans-liquid"><span class="ico">💧</span>${T('中心有液體', 'Liquid in the middle')}</button></div>` : ''}
        ${scan.stage === 'size' ? `<ul class="missions" aria-label="${T('核心要符合的條件', 'What the core must fit')}"><li id="fit-red"></li><li id="fit-green"></li></ul>
          <div class="pair"><button class="ghost" id="smaller" type="button">－ ${T('小一點', 'Smaller')}</button><button class="ghost" id="bigger" type="button">＋ ${T('大一點', 'Bigger')}</button></div>
          <button class="cta" id="confirm" type="button">✔ ${T('核心就是這麼大', 'This big')}</button>` : ''}
        ${scan.stage === 'think' || scan.stage === 'size' ? `<button class="ghost" id="another" type="button">💥 ${T('換個地方再發一次地震', 'Another quake somewhere else')}</button>` : ''}
        ${result ? `<div class="result"><div class="head"><span class="big">${p.id === 'earth' ? '🌍' : p.liquid ? '🪐' : '🌑'}</span><h3>${L(info.end)}${freshPlanet === p.id ? `<span class="new">${T('新破解！', 'New!')}</span>` : ''}<small>${L(info.real || info.name)}${p.liquid ? T(`｜液態核心大約是半徑的 ${Math.round(p.core * 100)}%，你猜 ${Math.round(scan.guess * 100)}%`, ` | liquid core about ${Math.round(p.core * 100)}% of the radius, you said ${Math.round(scan.guess * 100)}%`) : ''}</small></h3></div>
          <p>${L(info.story)}</p><p class="real">📍 ${L(info.fact)}</p></div>
          <button class="cta" id="again" type="button">🔭 ${all ? T('再掃描一顆', 'Scan another') : T('下一顆神祕星球', 'Next mystery planet')}</button>` : ''}
        ${q ? `<div class="meters">
          <div class="meter"><span>${T('收到 S 波的測站', 'Stations with S wave')}</span><b style="color:#ffb3d4">${scan.stage === 'wave' ? '…' : got} <small>/ ${M.STATIONS}</small></b></div>
          <div class="meter"><span>${T('收不到 S 波', 'No S wave')}</span><b style="color:#ff9d8f">${scan.stage === 'wave' ? '…' : M.STATIONS - got} <small>${T('個', '')}</small></b></div></div>` : ''}
        <div class="dex"><h3>${T('我破解的星球', "Planets I've solved")}<span>${solved.length} / ${M.PLANETS.length}</span></h3>
          <div class="row">${M.PLANETS.map((x) => { const ok = solved.includes(x.id), i = PLANET[x.id]; return `<div class="${ok ? 'got' : 'locked'}${freshPlanet === x.id ? ' fresh' : ''}"><span class="big">${ok ? (x.id === 'earth' ? '🌍' : x.liquid ? '🪐' : '🌑') : '❔'}</span><span>${ok ? L(i.real || i.name) : '？'}</span></div>`; }).join('')}</div>
          <p class="dex-hint">${T('前四顆星球是為了這個遊戲編出來的，第五顆用的是地球的比例。', 'The first four planets were made up for this game. The fifth uses the proportions of the Earth.')}</p></div>`;
      $('#quake')?.addEventListener('click', () => fire());
      $('#ans-solid')?.addEventListener('click', () => answer(false));
      $('#ans-liquid')?.addEventListener('click', () => answer(true));
      $('#smaller')?.addEventListener('click', () => setGuess(scan.guess - 0.02));
      $('#bigger')?.addEventListener('click', () => setGuess(scan.guess + 0.02));
      $('#confirm')?.addEventListener('click', confirm);
      $('#another')?.addEventListener('click', another);
      $('#again')?.addEventListener('click', () => { scan.round++; newPlanet(); });
      updateScan();
      const name = L(info.name);
      canvas?.setAttribute('aria-label', result ? T(`切開的${L(info.real || info.name)}：${L(info.end)}。`, `${L(info.real || info.name)} cut open: ${L(info.end)}.`)
        : q ? T(`${name}：${M.STATIONS} 個測站裡有 ${got} 個收到 S 波，${M.STATIONS - got} 個收不到。`, `${name}: ${got} of ${M.STATIONS} stations got the S wave and ${M.STATIONS - got} did not.`)
          : T(`${name}，表面有 ${M.STATIONS} 個地震測站。按方向鍵選位置，按 Enter 製造地震。`, `${name} with ${M.STATIONS} seismic stations around it. Use the arrow keys to aim and Enter to set off a quake.`));
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let digKey = '';
  function updateDig() {
    if (tab !== 'dig' || !$('#m-depth')) return;
    const km = digKm(), talk = digTalk(), going = dig.auto || dig.hold, hot = dig.heat > M.HEAT_WARN;
    const key = `${talk}|${Math.round(km)}|${Math.round(dig.heat * 25)}|${going}|${dig.tool}|${dig.lock > 0}|${lang}`;
    if (key === digKey) return; digKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#m-depth').innerHTML = `${fmt(km)} <small>${T('公里', 'km')}</small>`;
    $('#m-temp').textContent = tempText(km);
    $('#m-press').textContent = pressText(km);
    $('#m-heat').textContent = dig.lock > 0 ? T('散熱中', 'Cooling') : hot ? T('太燙了！', 'Too hot!') : dig.heat > 0.4 ? T('有點燙', 'Warm') : T('涼涼的', 'Cool');
    $('#m-heatbar').style.width = `${dig.heat * 100}%`;
    $('#m-heatbar').style.background = hot ? '#ff6b5a' : dig.heat > 0.4 ? '#f4c26f' : '';
    const b = $('#dig');
    if (b) {
      b.textContent = dig.lock > 0 ? T('❄️ 散熱中……', '❄️ Cooling down…') : dig.auto ? T('✋ 停下來散熱', '✋ Stop and cool') : T('⬇️ 往下鑽', '⬇️ Drill down');
      b.disabled = dig.lock > 0; b.setAttribute('aria-pressed', dig.auto); b.classList.toggle('alert', hot && going);
    }
    document.querySelectorAll('[data-tool]').forEach((t) => { const on = t.dataset.tool === dig.tool; t.setAttribute('aria-pressed', on); t.classList.toggle('want', !on && dig.noteT > 0 && (dig.note.startsWith('gate') || dig.note.startsWith('need'))); });
    const lay = curLayer();
    canvas?.setAttribute('aria-label', T(`鑽地船在${L(LAYER[lay.id].name)}（${L(LAYER[lay.id].state)}），深度 ${fmt(km)} 公里，${tempText(km)}。按住空白鍵往下鑽，按 1 用鑽頭、2 用螺旋槳。`, `The drill ship is in the ${L(LAYER[lay.id].name).toLowerCase()} (${L(LAYER[lay.id].state).toLowerCase()}), ${fmt(km)} km deep, ${tempText(km)}. Hold Space to drill, press 1 for the drill and 2 for the propeller.`));
  }
  function updateScan() {
    if (tab !== 'scan' || scan.stage !== 'size' || !$('#fit-red')) return;
    const f = M.fitOf(scan.guess, reads());
    $('#fit-red').textContent = T(`蓋住每一條紅線（${f.covered} / ${f.blocked}）`, `Cover every red line (${f.covered} / ${f.blocked})`);
    $('#fit-red').classList.toggle('done', f.covered === f.blocked);
    $('#fit-green').textContent = f.touched ? T(`不要碰到綠線（碰到 ${f.touched} 條）`, `Do not touch a green line (${f.touched} touched)`) : T('不要碰到綠線', 'Do not touch a green line');
    $('#fit-green').classList.toggle('done', f.touched === 0);
    $('#confirm')?.classList.toggle('ready', f.ok);
    const talk = scanTalk(); if ($('#talk') && $('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); dig.hold = false; dig.auto = false; dig.moving = false; parts = []; $('#float').replaceChildren();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    $('.stage-note').textContent = stageNote();
    if (tab === 'scan' && !scan.id) newPlanet(); else renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  const stageNote = () => (tab === 'dig' ? T('示意圖，深度沒有照比例', 'Illustration, depth not to scale') : T('示意圖：波走直線', 'Illustration: waves drawn as straight lines'));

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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('洋蔥地球的內心戲', 'The inner drama of our onion planet')}</p>
          <h1>${T('鑽到<em>地心</em>，切開<em>洋蔥地球</em>', 'Drill to the <em>centre</em> of the <em>onion Earth</em>')}</h1>
          <p class="sub">${T('人類最深的洞只有大約 12 公里，地心卻在 6,371 公里深。科學家怎麼知道裡面有什麼？', 'The deepest hole ever drilled is only about 12 km, but the centre is 6,371 km down. So how do scientists know what is inside?')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="dig" aria-selected="${tab === 'dig'}"><span class="n">1</span><span class="t">🚀 ${T('地心探險', 'Journey to the centre')}<small>${T('按住往下鑽，收集四層樣本', 'Hold to drill and collect four layers')}</small></span></button>
          <button type="button" role="tab" data-tab="scan" aria-selected="${tab === 'scan'}"><span class="n">2</span><span class="t">📡 ${T('地震波掃描', 'Earthquake scan')}<small>${T('用 S 波看穿神祕星球', 'See inside mystery planets with S waves')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('實驗畫面', 'Lab view')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${stageNote()}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('地球肚子裡的三個祕密', 'Three secrets from inside the Earth')}</h2>
          <div class="steps">
            <article><div class="ico">🕳️</div><h3>${T('最深的洞只刮破地球的皮', 'The deepest hole only scratches the skin')}</h3><p>${T('人類鑽過最深的洞是科拉超深鑽孔：12,262 公尺，洞底已經大約 180°C。地球的半徑大約 6,371 公里，這個洞只走了五百分之一的路，連地殼都沒鑽穿。所以科學家要靠地震波來「看」地球裡面。', 'The deepest hole ever drilled is the Kola Superdeep Borehole: 12,262 m, and already about 180 °C at the bottom. The Earth\'s radius is about 6,371 km, so the hole went only 1/500 of the way and never got through the crust. That is why scientists use earthquake waves to “see” inside the Earth.')}</p></article>
            <article><div class="ico">☀️</div><h3>${T('和太陽表面一樣熱，卻是固體', 'As hot as the Sun, yet solid')}</h3><p>${T('內核大約有五、六千度，和太陽表面（大約 5,500°C）差不多熱。它沒有融化，是因為地心的壓力是地面的三百多萬倍，把鐵原子擠得緊緊的、動不了。外核的壓力小一點，鐵就融成了液體。', 'The inner core is about five to six thousand degrees, about as hot as the Sun\'s surface (about 5,500 °C). It has not melted because the pressure at the centre is more than three million times that at the surface, squeezing the iron atoms so tightly that they cannot move. In the outer core the pressure is a bit lower, so the iron is liquid.')}</p></article>
            <article><div class="ico">🧲</div><h3>${T('地球肚子裡的發電機', 'The dynamo inside the Earth')}</h3><p>${T('外核是一大片會流動的液態鐵。鐵水不停翻滾，就像一台發電機，造出包住整個地球的磁場。指南針會指北，就是因為這個磁場。', 'The outer core is a huge sea of flowing liquid iron. As it churns, it works like a dynamo and makes the magnetic field that wraps around the whole Earth. That field is why a compass points north.')}</p></article>
          </div>
          <p class="more">${T('想再當一次地震偵探嗎？', 'Want more earthquake detective work?')} <a href="../seisloc/">${T('地震偵探：用 P 波和 S 波找出震央', 'Earthquake detective: find the epicenter with P and S waves')}</a></p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：地震波掃描儀、洋蔥地球的四層、蜂蜜輸送帶，還有和太陽表面一樣熱的鐵球。', 'This experiment game goes with this episode of Science Good Listen: the earthquake-wave scanner, the four layers of the onion Earth, the honey conveyor belt and an iron ball as hot as the Sun\'s surface.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); digKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; dig.moving = false; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    let dragging = false;
    const aimAt = (x, y) => Math.round(Math.atan2(y, x) / (Math.PI / 12));
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e), r = Math.hypot(x, y) / RP;
      if (tab === 'dig') { if (!dig.done) { try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒有也沒關係 */ } hold(true); } }
      else if (scan.stage === 'size') { dragging = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒有也沒關係 */ } ac(); setGuess(r); }
      else if ((scan.stage === 'aim' && r > 0.25) || (scan.stage === 'think' && r > 0.6)) fire(aimAt(x, y));
    };
    canvas.onpointermove = (e) => { if (dragging && tab === 'scan') { const [x, y] = toWorld(e); setGuess(Math.hypot(x, y) / RP); } };
    canvas.onpointerup = canvas.onpointercancel = () => { dragging = false; hold(false); };
    canvas.oncontextmenu = (e) => e.preventDefault();
    canvas.onkeydown = (e) => {
      const k = e.key;
      if (tab === 'dig') {
        if (k === ' ' || k === 'ArrowDown') { if (!e.repeat) hold(true); e.preventDefault(); }
        else if (k === 'Enter') { toggleAuto(); e.preventDefault(); }
        else if (k === '1') setTool('drill'); else if (k === '2') setTool('prop');
      } else if (scan.stage === 'size') {
        if (k === 'ArrowUp' || k === 'ArrowRight') { setGuess(scan.guess + 0.02); e.preventDefault(); }
        else if (k === 'ArrowDown' || k === 'ArrowLeft') { setGuess(scan.guess - 0.02); e.preventDefault(); }
        else if (k === 'Enter' || k === ' ') { confirm(); e.preventDefault(); }
      } else if (scan.stage === 'aim' || scan.stage === 'think') {
        if (k === 'ArrowRight' || k === 'ArrowDown') { scan.aim = (scan.aim + 1) % M.SOURCES; e.preventDefault(); }
        else if (k === 'ArrowLeft' || k === 'ArrowUp') { scan.aim = (scan.aim + M.SOURCES - 1) % M.SOURCES; e.preventDefault(); }
        else if (k === 'Enter' || k === ' ') { fire(); e.preventDefault(); }
      }
    };
    canvas.onkeyup = (e) => { if (e.key === ' ' || e.key === 'ArrowDown') hold(false); };
    canvas.onblur = () => hold(false);
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    requestAnimationFrame(frame); // 先排好下一格：這一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      if (tab === 'dig') stepDig(dt); else stepScan(dt);
      const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'dig') drawDig(); else drawScan();
      screen();
    }
  }
  window.addEventListener('blur', () => hold(false));
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__earthcore = { dig, scan, M, setTab, setTool, hold, toggleAuto, resetDig, collect, fire, another, answer, setGuess, confirm, newPlanet, RP, get found() { return found; }, get solved() { return solved; }, get cam() { return cam; }, get tab() { return tab; } };
})();
