'use strict';
// 鯊魚劍不是鯊魚！拿著鋸子的魟魚——先分清楚鯊魚和魟魚，再當鋸鰩用電鼻子找晚餐。規則和數字來自 sawfish-model.js。
(() => {
  const C = window.CONFIG, M = window.SawfishModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'sort';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;

  // ---------- 文字：認一認的六位 ----------
  const ORDER = ['stingray', 'shark', 'sawshark', 'sawfish', 'guitarfish', 'sword'];
  const WHO = {
    stingray: {
      name: ['赤土魟', 'Whiptail stingray'],
      intro: ['第 1 位：圓圓扁扁的身體，拖著一條長尾巴。', 'Guest 1: a flat, round body with a long tail.'],
      fact: ['魟魚的<b>鰓開在肚子下面</b>，眼睛長在背上。', 'A ray has its <b>gill openings under its belly</b> and its eyes on top.'],
    },
    shark: {
      name: ['真鯊', 'Requiem shark'],
      intro: ['第 2 位：身體圓滾滾，背上有一片尖尖的鰭。', 'Guest 2: a round, chunky body with a pointy fin on its back.'],
      fact: ['鯊魚的<b>鰓開在身體兩側</b>，胸鰭和頭是分開的。', 'A shark has its <b>gill openings on its sides</b>, and its side fins are separate from its head.'],
    },
    sawshark: {
      name: ['日本鋸鯊', 'Japanese sawshark'],
      intro: ['第 3 位：咦，鼻子是一把鋸子！牠是鯊魚還是魟魚？', 'Guest 3: whoa, its nose is a saw! Is it a shark or a ray?'],
      fact: ['鋸鯊是真的鯊魚：身體圓、鰓在兩側，鋸子上有<b>兩根長鬚</b>，鋸齒一大一小，掉了會再長。', 'A sawshark is a true shark: round body, gills on the sides, <b>two long whiskers</b> on its saw and big-small teeth that grow back if lost.'],
    },
    sawfish: {
      name: ['小齒鋸鰩', 'Smalltooth sawfish'],
      intro: ['第 4 位：也有一把鋸子，而且更大把！翻過來看看肚子吧。', 'Guest 4: another saw, and an even bigger one! Turn it over and look at its belly.'],
      fact: ['牠就是今天的主角<b>鋸鰩</b>！長得像鯊魚，可是鰓開在肚子下面，是魟魚的一種。', "This is today's star, the <b>sawfish</b>! It looks like a shark, but its gills are underneath, so it is a kind of ray."],
    },
    guitarfish: {
      name: ['犁頭鰩', 'Guitarfish'],
      intro: ['第 5 位：尾巴像鯊魚，頭卻扁扁平平的……', 'Guest 5: a tail like a shark, but a flat, flat head…'],
      fact: ['犁頭鰩的鰓也在肚子下面，是魟魚家族。科學家認為鋸鰩的祖先，就長得有點像牠。', "A guitarfish has its gills underneath too, so it is in the ray family. Scientists think the sawfish's ancestors looked a bit like it."],
    },
    sword: {
      name: ['廟會的鯊魚劍', 'Temple “shark sword”'],
      intro: ['最後一位：廟會裡的<b>鯊魚劍</b>！只剩鋸子，看不到鰓了。看看鋸子上<b>有沒有長鬚</b>、鋸齒長得怎樣。', 'Last one: the <b>shark sword</b> from a temple fair! Only the saw is left, so you cannot see gills. Check the saw for <b>long whiskers</b> and look at the teeth.'],
      fact: ['沒有鬚、鋸齒大小差不多——鯊魚劍大多是<b>鋸鰩的鼻子</b>（吻部），根本不是鯊魚！', 'No whiskers and teeth all about the same size: a shark sword is usually the <b>nose of a sawfish</b> (its rostrum), not a shark at all!'],
    },
  };
  // 每個角度要標出來的記號
  const NOTE = {
    top: {
      stingray: ['眼睛長在背上', 'Eyes on top'], shark: ['胸鰭和頭分開', 'Side fins apart from the head'], sawshark: ['鋸子上有兩根長鬚', 'Two long whiskers on the saw'],
      sawfish: ['鋸子上沒有鬚', 'No whiskers on the saw'], guitarfish: ['頭和胸鰭連成一片', 'Head and side fins joined'], sword: ['沒有鬚，鋸齒一樣大', 'No whiskers, same-size teeth'],
    },
    belly: { ray: ['鰓開在肚子下面（5 對）', 'Gills open under the belly (5 pairs)'], shark: ['肚子下面沒有鰓', 'No gills under the belly'] },
    side: { ray: ['身體扁扁的，側面看不到鰓', 'Flat body, no gills on the side'], shark: ['身體圓圓的，鰓開在側面', 'Round body, gills on the side'] },
  };

  // ---------- 文字：電鼻子獵人的六張祕密武器卡 ----------
  const CARDS = {
    sense: { ico: '📡', name: ['電鼻子', 'Electric nose'], text: ['鋸子上有幾千個小孔（羅倫氏壺腹），感覺得到魚身體發出的微弱電。鋸子上面的孔比較多，最會找游在水裡的魚。', 'The saw has thousands of tiny pores (ampullae of Lorenzini) that feel the faint electricity from a fish’s body. There are more on the top side, which is best for finding fish swimming in the water.'] },
    swipe: { ico: '⚔️', name: ['劍客揮砍', 'Sword swipe'], text: ['2012 年科學家拍到年輕的鋸鰩，一秒鐘左右揮好幾下，把魚打昏，有時還串在鋸齒上。', 'In 2012 scientists filmed young sawfish swiping several times a second, stunning fish and sometimes spearing them on the teeth.'] },
    pin: { ico: '⬇️', name: ['壓住再吃', 'Pin, then eat'], text: ['鋸鰩的嘴巴在頭的下面，所以牠把魚打到水底，用身體壓住再吃。以前大家以為鋸子是用來耙沙的，其實主要是用來感應和揮砍。', 'A sawfish’s mouth is under its head, so it knocks fish to the bottom and pins them with its body to eat. People used to think the saw was a sand rake, but it is mainly for sensing and swiping.'] },
    scale: { ico: '🦷', name: ['鋸齒是鱗片', 'Teeth are scales'], text: ['鋸子上的「牙齒」其實是特化的鱗片，會從根部一直長。缺角會慢慢長回來，可是整顆掉了就不會再長。', 'The “teeth” on the saw are really special scales that keep growing from the base. A chipped one keeps growing, but one that falls out never grows back.'] },
    net: { ico: '🕸️', name: ['小心漁網', 'Beware of nets'], text: ['鋸子很容易纏住漁網，這是鋸鰩變少的大原因之一。紅樹林被破壞、鋸子被拿去收藏，也讓牠們越來越少。', 'Saws tangle very easily in fishing nets, one of the main reasons sawfish are disappearing. Losing mangroves and people collecting saws make it worse.'] },
    pup: { ico: '🍼', name: ['刀套寶寶', 'Sheathed babies'], text: ['鋸鰩直接生寶寶。寶寶的鋸子出生時包著一層「刀套」，不會刮傷媽媽，幾天後才脫掉。小鋸鰩在紅樹林的淺水裡長大。', 'Sawfish give birth to live babies. A baby’s saw is wrapped in a “sheath” so it does not hurt its mother, and the sheath comes off a few days later. Young sawfish grow up in shallow mangrove water.'] },
  };
  const CARD_IDS = Object.keys(CARDS);

  // ---------- 狀態 ----------
  const HOME = { x: 0, y: -44 }, BIG = 0.92;
  const sort = { idx: 0, view: 'top', shown: 'top', prev: 'top', flipT: 1, pos: { ...HOME }, scale: BIG, drag: null, anim: null, enter: 0, placed: [], miss: 0, note: '', done: false, flash: 0, touched: false };
  const hunt = { x: -150, y: 10, h: 0, v: 0, tx: -150, ty: 10, steer: false, keys: {}, swingT: -1, swingA: 0, hitThis: false, chipThis: false, prey: [], eaten: 0, chipped: [], tangled: false, done: false, note: '', noteT: 0, beepT: 0, signal: 0, ready: false, moved: false, misses: 0, flash: 0, pores: [], net: { x: 290, phase: 0 } };
  const ROCKS = [{ x: -40, y: -200, r: 34 }, { x: 150, y: 175, r: 40 }, { x: -230, y: 205, r: 28 }];
  let seen = [], cards = [];
  try { seen = JSON.parse(localStorage.getItem('kidsci-sawfish-sorted') || '[]').filter((k) => WHO[k]); } catch { seen = []; }
  try { cards = JSON.parse(localStorage.getItem('kidsci-sawfish-cards') || '[]').filter((k) => CARDS[k]); } catch { cards = []; }
  let freshCard = null, showCard = null;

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
  const viewTarget = () => (tab === 'sort' ? { x0: -380, x1: 380, y0: -270, y1: 270 } : { x0: -430, x1: 430, y0: -300, y1: 300 });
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
    el.textContent = text; el.style.left = `${clamp(sx(x), 70, cw - 70)}px`; el.style.top = `${Math.max(64, sy(y))}px`;
    box.append(el); const w = el.offsetWidth / 2 + 8; el.style.left = `${clamp(sx(x), w, Math.max(w, cw - w))}px`;
    setTimeout(() => el.remove(), 1600);
  }
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };

  // ---------- 畫魚（頭朝右，x 越大越前面） ----------
  const LOOK = {
    stingray: { top: '#8d6b4b', dark: '#6b4f37', belly: '#f3e7d6', span: [-255, 96] },
    shark: { top: '#71879c', dark: '#53677a', belly: '#eef2f5', span: [-190, 150] },
    sawshark: { top: '#b38c5c', dark: '#87683f', belly: '#f4eadb', span: [-172, 212] },
    sawfish: { top: '#8f8a5c', dark: '#6c6842', belly: '#f2eee0', span: [-196, 204] },
    guitarfish: { top: '#b99d6d', dark: '#8f7650', belly: '#f4ecdf', span: [-205, 150] },
    sword: { top: '#e3d7b8', dark: '#b3a582', belly: '#e3d7b8', span: [-200, 196] },
  };
  const P = (pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
  /** 鯊魚形的身體（上面看或肚子看）：nose 鼻尖、tail 尾巴根、w 寬度倍數 */
  function torso(nose, tail, w, wide = 36) {
    ctx.beginPath(); ctx.moveTo(nose, 0);
    ctx.bezierCurveTo(nose - 6, -wide * 0.62 * w, nose - 50, -wide * w, nose - 100, -wide * w);
    ctx.bezierCurveTo(nose - 170, -wide * 0.9 * w, tail + 40, -10 * w, tail, -6 * w);
    ctx.lineTo(tail, 6 * w);
    ctx.bezierCurveTo(tail + 40, 10 * w, nose - 170, wide * 0.9 * w, nose - 100, wide * w);
    ctx.bezierCurveTo(nose - 50, wide * w, nose - 6, wide * 0.62 * w, nose, 0);
    ctx.closePath();
  }
  function fin(s, pts) { P(pts.map(([x, y]) => [x, y * s])); ctx.fill(); }
  function caudalTop(tail, k = 1) { P([[tail + 4, -6 * k], [tail - 56 * k, -17 * k], [tail - 42 * k, 0], [tail - 56 * k, 17 * k], [tail + 4, 6 * k]]); ctx.fill(); }
  /** 鋸子：從 x0 到 x1，根部半寬 w0、尖端半寬 w1；teeth：'even' 或 'alt'；sheath：寶寶的刀套 */
  function sawBlade(x0, x1, w0, w1, { teeth = 'even', n = 18, col = '#b4ae82', tooth = '#fff6dc', chipped = null, sheath = false, toothLen = 8 } = {}) {
    if (!sheath) {
      ctx.fillStyle = tooth;
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n, x = mix(x0 + 8, x1 - 6, u), hw = mix(w0, w1, (x - x0) / (x1 - x0));
        const len = teeth === 'alt' ? (i % 2 ? toothLen * 0.45 : toothLen * 1.15) : toothLen;
        for (const s of [-1, 1]) {
          if (chipped && chipped.includes(s * 100 + i)) { ctx.fillStyle = '#5b5740'; ctx.beginPath(); ctx.arc(x, s * hw, 1.6, 0, 7); ctx.fill(); ctx.fillStyle = tooth; continue; }
          P([[x - 2.6, s * (hw - 1)], [x + 1.2, s * (hw - 1)], [x - 2.4, s * (hw + len)]]); ctx.fill();
        }
      }
    }
    ctx.fillStyle = sheath ? '#f1ead6' : col;
    P([[x0, -w0], [x1 - 4, -w1], [x1 + 3, 0], [x1 - 4, w1], [x0, w0]]); ctx.fill();
    if (sheath) { ctx.strokeStyle = 'rgba(160,140,110,.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x0 + 6, 0); ctx.lineTo(x1 - 6, 0); ctx.stroke(); return; }
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x0 + 4, 0); ctx.lineTo(x1 - 8, 0); ctx.stroke();
  }
  const SAWFISH_SAW = [74, 200, 12, 7];   // 鋸鰩鋸子的根部、尖端、半寬（電鼻子獵人也用這個比例）
  function poreXY(i, row, n = 12) { const [x0, x1, w0, w1] = SAWFISH_SAW, u = (i + 0.5) / n, x = mix(x0 + 6, x1 - 8, u); return [x, row * mix(w0, w1, u) * 0.5]; }
  function eye(x, y, r = 3.4) { ctx.fillStyle = '#1b2530'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(x + r * 0.3, y - r * 0.3, r * 0.35, 0, 7); ctx.fill(); }
  function gillPairs(x, y0, n = 5, gap = 8.5, len = 8) {
    ctx.strokeStyle = '#9a5d4a'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    for (let k = 0; k < n; k++) for (const s of [-1, 1]) { const gx = x - k * gap, gy = s * (y0 + k * 1.2); ctx.beginPath(); ctx.moveTo(gx - len * 0.2, gy - s * len * 0.5); ctx.quadraticCurveTo(gx + 2.5, gy, gx - len * 0.2, gy + s * len * 0.5); ctx.stroke(); }
  }
  /** 從上面看（top）或翻過來看肚子（belly） */
  function drawFlat(id, belly, o = {}) {
    const K = LOOK[id], col = belly ? K.belly : K.top, dark = belly ? '#d9cbb6' : K.dark;
    ctx.lineJoin = 'round';
    if (id === 'stingray') {
      ctx.fillStyle = col;
      P([[-88, -6], [-258, 0], [-88, 6]]); ctx.fill();
      ctx.beginPath(); ctx.moveTo(96, 0); ctx.bezierCurveTo(92, -46, 52, -90, 0, -93); ctx.bezierCurveTo(-52, -90, -92, -50, -94, 0); ctx.bezierCurveTo(-92, 50, -52, 90, 0, 93); ctx.bezierCurveTo(52, 90, 92, 46, 96, 0); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 2; ctx.stroke();
      if (!belly) {
        ctx.fillStyle = dark; for (const [x, y, r] of [[20, -40, 6], [-30, 30, 7], [-10, -60, 4], [30, 50, 5], [-50, -20, 5], [0, 10, 4]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
        ctx.fillStyle = '#7a5b40'; ctx.beginPath(); ctx.ellipse(52, -18, 8, 6, 0, 0, 7); ctx.ellipse(52, 18, 8, 6, 0, 0, 7); ctx.fill();
        eye(54, -18); eye(54, 18);
        ctx.fillStyle = '#e8d5b8'; P([[-150, -2], [-176, 0], [-150, 2]]); ctx.fill();   // 尾巴上的刺
      } else {
        ctx.strokeStyle = '#a97c6a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(58, -14); ctx.quadraticCurveTo(64, 0, 58, 14); ctx.stroke();
        gillPairs(36, 22, 5, 10, 13);
      }
      return;
    }
    if (id === 'guitarfish') {
      ctx.fillStyle = col;
      caudalTop(-150, 0.9);
      torso(-10, -150, 0.55, 30); ctx.fill();
      ctx.beginPath(); ctx.moveTo(150, 0); ctx.quadraticCurveTo(110, -26, 40, -64); ctx.quadraticCurveTo(-8, -80, -30, -46); ctx.lineTo(-38, -14); ctx.lineTo(-38, 14); ctx.lineTo(-30, 46); ctx.quadraticCurveTo(-8, 80, 40, 64); ctx.quadraticCurveTo(110, 26, 150, 0); ctx.fill();
      fin(1, [[-60, 10], [-84, 30], [-80, 8]]); fin(-1, [[-60, 10], [-84, 30], [-80, 8]]);
      if (!belly) {
        ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(-70, 0, 12, 4, 0, 0, 7); ctx.ellipse(-112, 0, 10, 3.5, 0, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.35)'; for (const [x, y] of [[20, -30], [30, 34], [-10, -50], [-14, 44], [60, -12], [70, 20]]) { ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill(); }
        eye(66, -12); eye(66, 12);
      } else {
        ctx.strokeStyle = '#a97c6a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(84, -10); ctx.quadraticCurveTo(90, 0, 84, 10); ctx.stroke();
        gillPairs(64, 18, 5, 9, 11);
      }
      return;
    }
    if (id === 'shark') {
      ctx.fillStyle = col;
      caudalTop(-130, 1.1);
      fin(1, [[55, 32], [-24, 100], [-6, 60], [8, 32]]); fin(-1, [[55, 32], [-24, 100], [-6, 60], [8, 32]]);
      fin(1, [[-60, 16], [-90, 38], [-84, 14]]); fin(-1, [[-60, 16], [-90, 38], [-84, 14]]);
      torso(150, -130, 1); ctx.fill();
      if (!belly) { ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(-4, 0, 34, 5, 0, 0, 7); ctx.fill(); eye(112, -21); eye(112, 21); }
      else {
        ctx.strokeStyle = '#a97c6a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(108, -16); ctx.quadraticCurveTo(122, 0, 108, 16); ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = 2; torso(150, -130, 1); ctx.stroke();
      }
      return;
    }
    if (id === 'sawshark') {
      ctx.fillStyle = col;
      caudalTop(-125, 0.8);
      fin(1, [[40, 20], [-6, 62], [8, 22]]); fin(-1, [[40, 20], [-6, 62], [8, 22]]);
      fin(1, [[-56, 10], [-78, 26], [-74, 9]]); fin(-1, [[-56, 10], [-78, 26], [-74, 9]]);
      torso(70, -125, 0.62, 32); ctx.fill();
      sawBlade(62, 208, 9, 4, { teeth: 'alt', n: 16, col: belly ? '#efe2cb' : '#c49c68', toothLen: 8 });
      ctx.strokeStyle = belly ? '#d4bf9c' : '#7d5f3a'; ctx.lineWidth = 3; ctx.lineCap = 'round';   // 兩根長鬚
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(140, s * 5); ctx.quadraticCurveTo(132, s * 22, 112, s * 34); ctx.stroke(); }
      if (!belly) { ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(-20, 0, 16, 3.5, 0, 0, 7); ctx.ellipse(-70, 0, 12, 3, 0, 0, 7); ctx.fill(); for (const x of [10, -40, -90]) { ctx.fillRect(x, -10, 8, 20); } eye(50, -12, 3); eye(50, 12, 3); }
      else { ctx.strokeStyle = '#a97c6a'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(42, -10); ctx.quadraticCurveTo(50, 0, 42, 10); ctx.stroke(); }
      return;
    }
    if (id === 'sawfish') {
      const sw = o.swing || 0;
      ctx.fillStyle = col;
      caudalTop(-138, 1);
      fin(1, [[-66, 14], [-92, 34], [-88, 12]]); fin(-1, [[-66, 14], [-92, 34], [-88, 12]]);
      torso(84, -138, 0.82, 34); ctx.fill();
      ctx.beginPath(); ctx.moveTo(72, -16); ctx.quadraticCurveTo(44, -28, 14, -66); ctx.quadraticCurveTo(-6, -64, -26, -24); ctx.lineTo(-26, 24); ctx.quadraticCurveTo(-6, 64, 14, 66); ctx.quadraticCurveTo(44, 28, 72, 16); ctx.fill();
      ctx.save(); ctx.translate(SAWFISH_SAW[0], 0); ctx.rotate(sw); ctx.translate(-SAWFISH_SAW[0], 0);
      sawBlade(SAWFISH_SAW[0] - 6, SAWFISH_SAW[1], SAWFISH_SAW[2], SAWFISH_SAW[3], { teeth: 'even', n: 18, col: belly ? '#eee6cf' : '#aaa47a', chipped: o.chipped, sheath: o.sheath, toothLen: 7 });
      if (o.pores && !belly) for (let i = 0; i < 12; i++) for (const row of [-1, 1]) {
        const b = o.pores[(row > 0 ? 12 : 0) + i] || 0, [px, py] = poreXY(i, row);
        ctx.fillStyle = b > 0.02 ? `rgba(140,255,250,${0.35 + 0.65 * b})` : 'rgba(60,56,36,.55)';
        ctx.beginPath(); ctx.arc(px, py, 2 + b * 3, 0, 7); ctx.fill();
        if (b > 0.15) { ctx.fillStyle = `rgba(140,255,250,${b * 0.3})`; ctx.beginPath(); ctx.arc(px, py, 11 * b + 3, 0, 7); ctx.fill(); }
      }
      ctx.restore();
      if (!belly) { ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(-6, 0, 16, 5, 0, 0, 7); ctx.ellipse(-84, 0, 13, 4, 0, 0, 7); ctx.fill(); eye(58, -11, 3); eye(58, 11, 3); }
      else { ctx.strokeStyle = '#a97c6a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(50, -11); ctx.quadraticCurveTo(57, 0, 50, 11); ctx.stroke(); gillPairs(32, 17, 5, 9, 11); }
      return;
    }
    if (id === 'sword') {
      sawBlade(-150, 196, 27, 16, { teeth: 'even', n: 22, col: '#e3d7b8', tooth: '#fffaf0', toothLen: 14 });
      ctx.strokeStyle = 'rgba(120,100,70,.25)'; ctx.lineWidth = 2; for (const x of [-60, 30, 120]) { ctx.beginPath(); ctx.moveTo(x, -18); ctx.lineTo(x + 6, 18); ctx.stroke(); }
      // 握把：紅布和金色繩子
      ctx.fillStyle = '#c62a22'; ctx.beginPath(); ctx.roundRect(-205, -30, 62, 60, 8); ctx.fill();
      ctx.fillStyle = '#f2c14e'; for (const x of [-196, -168]) ctx.fillRect(x, -30, 7, 60);
      ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-175, 30); ctx.quadraticCurveTo(-182, 52 + Math.sin(time * 2) * 3, -170, 70); ctx.stroke();
      ctx.fillStyle = '#d33a2c'; ctx.beginPath(); ctx.ellipse(-170, 78, 7, 12, 0, 0, 7); ctx.fill();
    }
  }
  /** 從側面看（頭朝右，背在上面） */
  function drawSide(id) {
    const K = LOOK[id], g = ctx;
    g.fillStyle = K.top; g.lineJoin = 'round';
    const body = (nose, tail, H, hump = 1) => {
      g.beginPath(); g.moveTo(nose, 0);
      g.bezierCurveTo(nose - 12, -H * 0.8, nose - 70, -H * hump, (nose + tail) / 2, -H * 0.85);
      g.bezierCurveTo(tail + 50, -H * 0.6, tail + 20, -H * 0.3, tail, -H * 0.18);
      g.lineTo(tail, H * 0.14);
      g.bezierCurveTo(tail + 30, H * 0.4, nose - 90, H * 0.75, nose - 30, H * 0.5);
      g.quadraticCurveTo(nose - 6, H * 0.3, nose, 0);
      g.closePath(); g.fill();
      g.fillStyle = K.belly; g.globalAlpha = 0.55; g.beginPath(); g.moveTo(nose - 20, H * 0.25); g.bezierCurveTo(nose - 90, H * 0.7, tail + 60, H * 0.45, tail + 10, H * 0.12); g.lineTo(nose - 40, H * 0.3); g.fill(); g.globalAlpha = 1; g.fillStyle = K.top;
    };
    const caud = (tail, H, k = 1) => { P([[tail + 4, -H * 0.2], [tail - 34 * k, -H * 1.6 * k], [tail - 22 * k, -H * 0.2], [tail - 30 * k, H * 0.9 * k], [tail + 4, H * 0.16]]); g.fill(); };
    const dors = (x, h, w = 34) => { P([[x + w * 0.5, -1], [x - w * 0.2, -h], [x - w * 0.55, -1]]); g.fill(); };
    const slits = (x, H, n = 5) => { g.strokeStyle = '#3e4b58'; g.lineWidth = 2.4; g.lineCap = 'round'; for (let k = 0; k < n; k++) { g.beginPath(); g.moveTo(x - k * 8, -H * 0.42); g.quadraticCurveTo(x - k * 8 + 3, -H * 0.1, x - k * 8 - 1, H * 0.22); g.stroke(); } };
    if (id === 'stingray') {
      g.beginPath(); g.moveTo(96, 0); g.quadraticCurveTo(40, -16, -94, -3); g.quadraticCurveTo(-30, 10, 96, 0); g.fill();
      g.strokeStyle = K.top; g.lineWidth = 4; g.beginPath(); g.moveTo(-90, -2); g.quadraticCurveTo(-170, -6, -258, 2); g.stroke();
      g.fillStyle = '#7a5b40'; g.beginPath(); g.ellipse(52, -10, 8, 5, 0, 0, 7); g.fill(); eye(54, -11, 3);
      return;
    }
    if (id === 'shark') { caud(-130, 34, 1.1); dors(10, 54, 48); dors(-88, 16, 18); body(150, -130, 34, 1.05); P([[60, 14], [10, 52], [30, 16]]); g.fill(); slits(92, 34); eye(122, -10, 4); return; }
    if (id === 'sawshark') {
      caud(-125, 26, 0.85); dors(-8, 34, 30); dors(-62, 26, 26); body(70, -125, 26); P([[44, 8], [16, 30], [26, 8]]); g.fill();
      g.fillStyle = '#c49c68'; P([[62, -6], [208, -2], [212, 0], [208, 2], [62, 6]]); g.fill();
      g.strokeStyle = '#7d5f3a'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(140, 2); g.quadraticCurveTo(138, 22, 128, 36); g.stroke();
      slits(34, 26); eye(52, -9, 3); return;
    }
    if (id === 'sawfish') {
      caud(-138, 22, 1); dors(0, 40, 38); dors(-82, 32, 32); body(84, -138, 18, 1.25); P([[56, 6], [6, 26], [-26, 8]]); g.fill();
      g.fillStyle = '#aaa47a'; P([[70, -5], [200, -3], [204, 0], [200, 3], [70, 5]]); g.fill();
      eye(60, -8, 3); return;
    }
    if (id === 'guitarfish') {
      caud(-150, 18, 0.9); dors(-70, 26, 28); dors(-112, 22, 24);
      g.beginPath(); g.moveTo(150, 0); g.quadraticCurveTo(60, -12, -30, -16); g.bezierCurveTo(-90, -16, -130, -8, -150, -4); g.lineTo(-150, 3); g.bezierCurveTo(-110, 8, -40, 8, 40, 6); g.quadraticCurveTo(110, 4, 150, 0); g.fill();
      eye(70, -7, 3); return;
    }
  }
  /** 畫一隻：view 是 top／belly／side；o 給電鼻子獵人用（鋸子揮動、斷掉的鋸齒、感應孔亮度、刀套） */
  function drawCreature(id, v, o = {}) {
    if (v === 'side' && id !== 'sword') drawSide(id); else drawFlat(id, v === 'belly' && id !== 'sword', o);
  }
  const centerOf = (id) => -(LOOK[id].span[0] + LOOK[id].span[1]) / 2;

  // ---------- 認一認 ----------
  const cur = () => ORDER[Math.min(sort.idx, ORDER.length - 1)];
  const PEN = { ray: { x0: -372, x1: -14, cx: -193 }, shark: { x0: 14, x1: 372, cx: 193 }, y0: 128, y1: 260, cy: 205 };
  function setView(v) {
    if (sort.done || sort.anim || v === sort.view) return;
    ac(); sort.prev = sort.shown; sort.view = v; sort.flipT = reduce ? 1 : 0; sort.touched = true;
    burst('bandpass', 900, 1800, 0.18, 0.12, 0, 1.5);
    renderPanel();
  }
  function answer(side) {
    if (sort.done || sort.anim || sort.enter > 0) return;
    ac(); const j = M.judge(cur(), side);
    sort.anim = { kind: j.right ? 'right' : 'wrong', t: 0, side, from: { ...sort.pos }, clue: j.clue }; sort.drag = null;
    if (j.right) { ding(); sort.note = 'right'; }
    else { sort.miss++; sort.note = 'wrong'; tone('square', 240, 110, 0.28, 0.14); if (!reduce) shake = 0.25; sort.flash = 1; try { navigator.vibrate?.(90); } catch { /* 沒有震動也沒關係 */ } }
    renderPanel();
  }
  function finishAnswer() {
    const a = sort.anim; sort.anim = null;
    if (a.kind === 'wrong') { sort.pos = { ...HOME }; sort.scale = BIG; setView(a.clue === 'belly' ? 'belly' : 'teeth'); renderPanel(); return; }
    const id = cur(); sort.placed.push(id); sort.last = id; sort.note = '';
    if (!seen.includes(id)) { seen.push(id); try { localStorage.setItem('kidsci-sawfish-sorted', JSON.stringify(seen)); } catch { /* 存不了也沒關係 */ } }
    sort.idx++;
    Object.assign(sort, { view: 'top', shown: 'top', prev: 'top', flipT: 1, pos: { x: 560, y: HOME.y }, scale: BIG, touched: false });
    if (sort.idx >= ORDER.length) { sort.done = true; sort.idx = ORDER.length; boom(0.3); setTimeout(ding, 260); }
    else { sort.enter = reduce ? 0 : 1; if (cur() === 'sword') { pop(330, 0.12); setTimeout(() => pop(440, 0.12), 140); setTimeout(() => pop(660, 0.12), 280); } else pop(700, 0.08); }
    renderPanel();
  }
  function resetSort() { Object.assign(sort, { last: null, idx: 0, view: 'top', shown: 'top', prev: 'top', flipT: 1, pos: { ...HOME }, scale: BIG, drag: null, anim: null, enter: 0, placed: [], miss: 0, note: '', done: false, touched: false }); renderPanel(); }
  function stepSort(dt) {
    sort.flipT = Math.min(1, sort.flipT + dt * 3.2);
    sort.shown = sort.flipT < 0.5 ? sort.prev : sort.view;
    sort.flash = Math.max(0, sort.flash - dt * 2);
    if (sort.enter > 0) { sort.enter = Math.max(0, sort.enter - dt * 2.2); const e = sort.enter * sort.enter; sort.pos = { x: HOME.x + 560 * e, y: HOME.y }; if (!sort.enter) renderPanel(); }
    const a = sort.anim;
    if (a) {
      a.t += dt * (reduce ? 3 : 1);
      const pen = PEN[a.side], tgt = { x: pen.cx, y: PEN.cy };
      if (a.kind === 'right') {
        const u = Math.min(1, a.t / 0.65), e = 1 - (1 - u) ** 3;
        sort.pos = { x: mix(a.from.x, tgt.x, e), y: mix(a.from.y, tgt.y, e) }; sort.scale = mix(BIG, 0.2, e);
        if (u >= 1) finishAnswer();
      } else {
        if (a.t < 0.35) { const e = a.t / 0.35; sort.pos = { x: mix(a.from.x, tgt.x, e), y: mix(a.from.y, tgt.y, e) }; sort.scale = mix(BIG, 0.45, e); }
        else { const u = Math.min(1, (a.t - 0.35) / 0.55), e = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; sort.pos = { x: mix(tgt.x, HOME.x, e), y: mix(tgt.y, HOME.y, e) }; sort.scale = mix(0.45, BIG, Math.min(1, e)); if (u >= 1) finishAnswer(); }
      }
    } else if (!sort.drag && !sort.enter) { sort.pos.x += (HOME.x - sort.pos.x) * Math.min(1, dt * 8); sort.pos.y += (HOME.y - sort.pos.y) * Math.min(1, dt * 8); }
  }
  function drawSortBg(temple) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    if (temple) { g.addColorStop(0, '#4a1512'); g.addColorStop(1, '#1d0a10'); } else { g.addColorStop(0, '#0f5a7d'); g.addColorStop(1, '#06243b'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    if (temple) {
      // 廟會：紅牆上的燈籠
      ctx.fillStyle = 'rgba(255,190,90,.06)'; for (let x = -420; x < 420; x += 70) ctx.fillRect(x, -300, 34, 600);
      ctx.strokeStyle = 'rgba(255,220,160,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-420, -250); ctx.quadraticCurveTo(0, -200, 420, -250); ctx.stroke();
      for (const x of [-300, -150, 150, 300]) {
        const y = -250 + 50 * (1 - (x / 420) ** 2) + Math.sin(time * 1.5 + x) * 3;
        ctx.fillStyle = '#e0362a'; ctx.beginPath(); ctx.ellipse(x, y + 20, 24, 20, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#ffcf5a'; ctx.fillRect(x - 10, y - 2, 20, 5); ctx.fillRect(x - 10, y + 37, 20, 5);
        ctx.fillStyle = `rgba(255,200,90,${0.12 + 0.05 * Math.sin(time * 3 + x)})`; ctx.beginPath(); ctx.arc(x, y + 20, 48, 0, 7); ctx.fill();
      }
      return;
    }
    ctx.fillStyle = 'rgba(190,240,255,.06)';
    for (let i = 0; i < 5; i++) { const x = -360 + i * 170 + Math.sin(time * 0.3 + i) * 20; P([[x, -300], [x + 60, -300], [x + 150, 300], [x + 40, 300]]); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    for (let i = 0; i < 16; i++) { const x = ((i * 97) % 760) - 380 + Math.sin(time + i) * 6, y = 280 - ((time * 30 + i * 61) % 600); ctx.beginPath(); ctx.arc(x, y, 2 + (i % 3), 0, 7); ctx.fill(); }
  }
  function drawPen(side) {
    const p = PEN[side], col = side === 'ray' ? '255,159,67' : '99,176,255';
    const target = sort.drag && sort.pos.y > 100 && (side === 'ray' ? sort.pos.x < 0 : sort.pos.x >= 0);
    ctx.fillStyle = `rgba(${col},${target ? 0.32 : 0.14})`; ctx.strokeStyle = `rgba(${col},${target ? 1 : 0.75})`; ctx.lineWidth = target ? 4 : 2.5;
    ctx.setLineDash([10, 7]); ctx.beginPath(); ctx.roundRect(p.x0, PEN.y0, p.x1 - p.x0, PEN.y1 - PEN.y0, 22); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
    label(side === 'ray' ? T('🟠 魟魚家族', '🟠 Ray family') : T('🔵 鯊魚家族', '🔵 Shark family'), p.cx, PEN.y0 + 18, { size: 15, color: side === 'ray' ? '#ffd2a6' : '#cfe6ff' });
    const mine = sort.placed.filter((id) => M.creature(id).group === side);
    mine.forEach((id, i) => { const n = mine.length, x = p.cx + (i - (n - 1) / 2) * Math.min(108, 320 / Math.max(1, n)); ctx.save(); ctx.translate(x, PEN.cy + 12 + Math.sin(time * 2 + i) * 3); ctx.scale(0.2, 0.2); ctx.translate(centerOf(id), 0); drawCreature(id, 'top'); ctx.restore(); });
  }
  function drawSort() {
    const id = cur(), temple = !sort.done && id === 'sword';
    drawSortBg(temple);
    drawPen('ray'); drawPen('shark');
    if (sort.done) {
      // 鯊魚劍放回鋸鰩的鼻子上
      const by = -60 + Math.sin(time * 1.2) * 6, k = 0.9, c0 = centerOf('sawfish');
      ctx.save(); ctx.translate(0, by); ctx.scale(k, k); ctx.translate(c0, 0); drawCreature('sawfish', 'top'); ctx.restore();
      const x0 = (SAWFISH_SAW[0] - 4 + c0) * k, x1 = (SAWFISH_SAW[1] + 8 + c0) * k, glow = 0.55 + 0.45 * Math.sin(time * 4);
      ctx.strokeStyle = `rgba(255,214,110,${glow})`; ctx.lineWidth = 4; ctx.setLineDash([10, 7]); ctx.beginPath(); ctx.roundRect(x0, by - 34, x1 - x0, 68, 22); ctx.stroke(); ctx.setLineDash([]);
      label(T('🪚 鯊魚劍 ＝ 鋸鰩的鼻子（吻部）', '🪚 Shark sword = a sawfish nose (rostrum)'), 0, -195, { size: 20, color: '#ffe7a8' });
      label(T('鋸鰩是魟魚，不是鯊魚！', 'A sawfish is a ray, not a shark!'), 0, 62, { size: 16, color: '#ffd2a6' });
      return;
    }
    const v = sort.shown, sq = reduce || id === 'sword' ? 1 : Math.max(0.04, Math.abs(Math.cos(sort.flipT * Math.PI)));
    const bob = sort.drag || sort.anim ? 0 : Math.sin(time * 1.6) * 5;
    ctx.save(); ctx.translate(sort.pos.x, sort.pos.y + bob); ctx.scale(sort.scale, sort.scale * sq);
    if (id === 'sword') ctx.rotate(-0.05);
    ctx.translate(centerOf(id), 0);
    if (sort.flash > 0) { ctx.shadowColor = '#ff5a4a'; ctx.shadowBlur = 30 * sort.flash; }
    drawCreature(id, v);
    ctx.restore();
    // 標出這一面要看的記號
    if (!sort.anim && !sort.drag && !sort.enter && sort.flipT >= 1) {
      const c = M.creature(id), grp = c.group, k = BIG, at = (x) => HOME.x + (x + centerOf(id)) * k;
      const arrow = (x0, y0, x1, y1) => { ctx.strokeStyle = 'rgba(255,240,180,.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.fillStyle = 'rgba(255,240,180,.9)'; ctx.beginPath(); ctx.arc(x1, y1, 4, 0, 7); ctx.fill(); };
      let text = '';
      if (id === 'sword') {
        if (v === 'whisk') { text = T('鋸子上沒有長鬚（鋸鯊才有兩根）', 'No long whiskers (a sawshark has two)'); for (const x of [-40, 60, 150]) { ctx.strokeStyle = 'rgba(255,240,180,.9)'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(at(x), HOME.y + 2, 30, 0, 7); ctx.stroke(); ctx.setLineDash([]); label('✗', at(x), HOME.y + 48, { size: 18, color: '#ffd2a6' }); } }
        else if (v === 'teeth') { text = T('鋸齒大小差不多，排得很整齊', 'Teeth all about the same size, evenly spaced'); ctx.strokeStyle = 'rgba(255,240,180,.95)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(at(-20), HOME.y - 52, at(120) - at(-20), 104, 16); ctx.stroke(); label(T('一樣大、一樣大、一樣大', 'same, same, same'), at(50), HOME.y + 68, { size: 14, color: '#fff3c4' }); }
        else text = T('找一找：有沒有長鬚？鋸齒一樣大嗎？', 'Check: any whiskers? Are the teeth the same size?');
      } else if (v === 'top') {
        text = L(NOTE.top[id]);
        if (id === 'sawshark') arrow(at(130), -170, at(122), HOME.y - 26 * k);
        if (id === 'sawfish') arrow(at(140), -170, at(140), HOME.y - 12 * k);
      } else if (v === 'belly') {
        text = L(NOTE.belly[grp]);
        const gx = { stingray: 22, sawfish: 14, guitarfish: 48 }[id];
        if (gx !== undefined) arrow(at(gx), -170, at(gx), HOME.y - 44 * k);
        else { arrow(at(60), -150, at(60), HOME.y - 30 * k); label(T('鰓在兩側 ↔', 'Gills on the sides ↔'), at(60), HOME.y + 98, { size: 13, color: '#cfe6ff' }); }
      } else {
        text = L(NOTE.side[grp]);
        if (grp === 'shark') { const gx = id === 'shark' ? 76 : 22; arrow(at(gx), -170, at(gx), HOME.y - 4 * k); }
        else label(T('鰓在肚子下面 ↓', 'Gills underneath ↓'), at(20), HOME.y + 44, { size: 13, color: '#ffd2a6' });
      }
      label(text, 0, -183, { size: 16, color: '#fff3c4' });
    }
    if (!sort.touched && !sort.anim && !sort.enter && sort.idx === 0) {
      const t = (time * 0.6) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '44px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('👆', mix(30, -170, t), mix(-20, 170, t)); ctx.globalAlpha = 1;
    }
    label(T(`第 ${sort.idx + 1} / ${ORDER.length} 位`, `${sort.idx + 1} of ${ORDER.length}`), -360, -250, { size: 13, align: 'left', color: '#d6ecff' });
  }

  // ---------- 電鼻子獵人 ----------
  const ARENA = { x0: -400, x1: 410, y0: -275, y1: 275 };
  const K_SAW = M.SAW_LEN / (SAWFISH_SAW[1] - SAWFISH_SAW[0]);   // 把鋸鰩的圖縮放成鋸子剛好 SAW_LEN 長
  let silt = [];
  function netLine() { const x = hunt.net.x + Math.sin(hunt.net.phase) * 34; return { a: { x: x - 14, y: -292 }, b: { x: x + 10, y: -40 } }; }
  function freeSpot() {
    for (let k = 0; k < 60; k++) {
      const p = { x: rnd(-330, 380), y: rnd(-245, 245) }, n = netLine();
      if (Math.hypot(p.x - hunt.x, p.y - hunt.y) < 210 || (p.x > 270 && p.y > 160)) continue;   // 右下角有揮砍按鈕
      if (ROCKS.some((r) => Math.hypot(p.x - r.x, p.y - r.y) < r.r + 36)) continue;
      if (M.segDist(p.x, p.y, n.a.x, n.a.y, n.b.x, n.b.y) < 70) continue;
      if (hunt.prey.some((q) => q.state !== 'gone' && Math.hypot(p.x - q.x, p.y - q.y) < 90)) continue;
      return p;
    }
    return { x: rnd(-200, 300), y: rnd(-200, 200) };
  }
  let preyCount = 0;
  function addPrey(at) {
    const kind = preyCount++ % 2 ? 'bed' : 'swim', p = at || freeSpot();
    hunt.prey.push({ x: p.x, y: p.y, kind, state: 'hide', vx: 0, vy: 0, h: rnd(6.28), t: 0, sense: 0, flee: 0, seed: rnd(100) });
  }
  function resetHunt() {
    Object.assign(hunt, { x: -150, y: 10, h: 0, v: 0, tx: -150, ty: 10, steer: false, swingT: -1, swingA: 0, prey: [], eaten: 0, chipped: [], tangled: false, done: false, note: '', noteT: 0, signal: 0, ready: false, moved: false, misses: 0, flash: 0 });
    preyCount = 0; for (let i = 0; i < 3; i++) addPrey();
    renderPanel();
  }
  function unlock(id) {
    if (cards.includes(id)) return;
    cards.push(id); freshCard = id; showCard = id;
    try { localStorage.setItem('kidsci-sawfish-cards', JSON.stringify(cards)); } catch { /* 存不了也沒關係 */ }
    setTimeout(ding, 120); renderPanel();
  }
  function huntSay(note) { hunt.note = note; hunt.noteT = 3.6; updateHunt(true); }
  function swing() {
    if (tab !== 'hunt' || hunt.tangled || hunt.swingT >= 0) return;
    ac(); hunt.swingT = 0; hunt.swingA = 0; hunt.hitThis = false; hunt.chipThis = false; hunt.moved = true;
    burst('bandpass', 700, 2600, 0.12, 0.3, 0, 2); burst('bandpass', 2600, 700, 0.12, 0.26, 0.13, 2); burst('bandpass', 800, 2200, 0.11, 0.2, 0.26, 2);
  }
  function steerTo(x, y) { hunt.tx = clamp(x, ARENA.x0, ARENA.x1); hunt.ty = clamp(y, ARENA.y0, ARENA.y1); hunt.moved = true; }
  function stun(p) {
    p.state = 'stun'; p.t = 0; hunt.hitThis = true;
    tone('square', 190, 80, 0.16, 0.18); burst('lowpass', 1200, 200, 0.2, 0.3);
    if (!reduce) shake = 0.15;
    floatText(T('打昏了！', 'Stunned!'), p.x, p.y - 30);
    unlock('swipe'); huntSay('stun');
  }
  function chip(rock) {
    hunt.chipThis = true;
    const side = M.wrap(Math.atan2(rock.y - hunt.y, rock.x - hunt.x) - hunt.h) > 0 ? 1 : -1;
    const free = Array.from({ length: 18 }, (_, i) => side * 100 + i).filter((k) => !hunt.chipped.includes(k));
    if (free.length) hunt.chipped.push(free[Math.floor(rnd(free.length))]);
    burst('highpass', 3200, 1200, 0.1, 0.4); tone('triangle', 1400, 500, 0.12, 0.12);
    if (!reduce) shake = 0.25;
    floatText(T('喀！鋸齒斷了', 'Crack! A tooth broke'), rock.x, rock.y - 40);
    unlock('scale'); huntSay('chip');
  }
  function tangle() {
    if (hunt.tangled) return;
    hunt.tangled = true; hunt.swingT = -1; hunt.swingA = 0; hunt.v = 0; hunt.steer = false;
    const lost = hunt.eaten > 0; hunt.eaten = Math.max(0, hunt.eaten - 1);
    tone('sawtooth', 300, 120, 0.5, 0.12); burst('lowpass', 600, 150, 0.5, 0.25);
    if (!reduce) shake = 0.3;
    floatText(lost ? T('被漁網纏住了！－1 🐟', 'Tangled in a net! −1 🐟') : T('被漁網纏住了！', 'Tangled in a net!'), hunt.x, hunt.y - 50);
    unlock('net'); huntSay('net'); renderPanel();
  }
  function untangle() {
    if (!hunt.tangled) return;
    ac(); hunt.tangled = false; pop(600, 0.12); setTimeout(() => pop(800, 0.1), 120);
    hunt.x = clamp(hunt.x - 110, ARENA.x0, ARENA.x1); hunt.h = Math.PI; hunt.tx = hunt.x - 60; hunt.ty = hunt.y;
    hunt.net.phase += Math.PI;
    huntSay('free'); renderPanel();
  }
  function eat(p) {
    p.state = 'gone'; hunt.eaten++;
    tone('sine', 300, 120, 0.22, 0.2); setTimeout(() => pop(700, 0.1), 140);
    floatText(`🐟 ${hunt.eaten} / ${M.GOAL}`, hunt.x, hunt.y - 40);
    unlock('pin');
    if (hunt.eaten >= M.GOAL) { hunt.done = true; boom(0.3); setTimeout(ding, 300); unlock('pup'); huntSay('done'); }
    else { huntSay('ate'); setTimeout(() => { if (!hunt.done && tab === 'hunt') addPrey(); }, 900); }
    renderPanel();
  }
  function stepHunt(dt) {
    hunt.noteT = Math.max(0, hunt.noteT - dt); hunt.flash = Math.max(0, hunt.flash - dt);
    hunt.net.phase += dt * 0.35;
    for (const s of silt) { s.x += s.vx * dt; s.y += s.vy * dt; if (s.x > 440) s.x = -440; if (s.x < -440) s.x = 440; if (s.y > 310) s.y = -310; if (s.y < -310) s.y = 310; }
    // 游泳
    if (!hunt.tangled) {
      const k = hunt.keys, kx = (k.ArrowRight ? 1 : 0) - (k.ArrowLeft ? 1 : 0), ky = (k.ArrowDown ? 1 : 0) - (k.ArrowUp ? 1 : 0);
      if (kx || ky) { const n = Math.hypot(kx, ky); steerTo(hunt.x + (kx / n) * 110, hunt.y + (ky / n) * 110); }
      const dx = hunt.tx - hunt.x, dy = hunt.ty - hunt.y, d = Math.hypot(dx, dy);
      let vt = 0;
      if (d > 14) { const want = Math.atan2(dy, dx), turn = M.wrap(want - hunt.h); hunt.h += clamp(turn, -2.8 * dt, 2.8 * dt); vt = Math.min(175, d * 1.7) * Math.max(0.25, Math.cos(turn)); }
      if (hunt.swingT >= 0) vt *= 0.4;
      hunt.v += (vt - hunt.v) * Math.min(1, dt * 4);
      hunt.x = clamp(hunt.x + Math.cos(hunt.h) * hunt.v * dt, ARENA.x0, ARENA.x1); hunt.y = clamp(hunt.y + Math.sin(hunt.h) * hunt.v * dt, ARENA.y0, ARENA.y1);
      for (const r of ROCKS) { const d2 = Math.hypot(hunt.x - r.x, hunt.y - r.y), min = r.r + 14; if (d2 < min) { const a = Math.atan2(hunt.y - r.y, hunt.x - r.x); hunt.x = r.x + Math.cos(a) * min; hunt.y = r.y + Math.sin(a) * min; } }
    }
    // 揮砍
    if (hunt.swingT >= 0) {
      const prev = hunt.swingA; hunt.swingT += dt; const a = M.swingAngle(hunt.swingT);
      for (const p of hunt.prey) if (p.state === 'hide' && M.swept(hunt.x, hunt.y, hunt.h, prev, a, p.x, p.y)) stun(p);
      if (!hunt.chipThis) for (const r of ROCKS) if (M.swept(hunt.x, hunt.y, hunt.h, prev, a, r.x, r.y, r.r)) { chip(r); break; }
      hunt.swingA = a;
      if (hunt.swingT >= M.SWING_TIME) {
        hunt.swingT = -1; hunt.swingA = 0;
        if (!hunt.hitThis) {
          hunt.misses++;
          let scared = 0;
          for (const p of hunt.prey) if (p.state === 'hide' && Math.hypot(p.x - hunt.x, p.y - hunt.y) < 230) { const ang = Math.atan2(p.y - hunt.y, p.x - hunt.x); p.vx = Math.cos(ang) * 230; p.vy = Math.sin(ang) * 230; p.flee = 1.1; scared++; }
          if (!hunt.chipThis) huntSay(scared ? 'scared' : 'miss');
        }
      }
    }
    const s = M.saw(hunt.x, hunt.y, hunt.h, hunt.swingA);
    // 漁網
    const n = netLine();
    if (!hunt.tangled && (M.segCross({ x: s.ax, y: s.ay }, { x: s.bx, y: s.by }, n.a, n.b) || M.segDist(s.bx, s.by, n.a.x, n.a.y, n.b.x, n.b.y) < 6)) tangle();
    // 魚：游動、感應、打昏後沉到底、被吃掉
    let best = 0, ready = false;
    for (const p of hunt.prey) {
      p.t += dt;
      if (p.state === 'hide') {
        if (p.flee > 0) { p.flee -= dt; p.vx *= 1 - dt * 1.5; p.vy *= 1 - dt * 1.5; }
        else if (p.kind === 'swim') { p.h += Math.sin(time * 0.7 + p.seed) * dt * 0.9; p.vx += (Math.cos(p.h) * 26 - p.vx) * dt; p.vy += (Math.sin(p.h) * 26 - p.vy) * dt; }
        else { p.vx *= 0.9; p.vy *= 0.9; }
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < ARENA.x0 + 40 || p.x > ARENA.x1 - 20) { p.vx *= -1; p.h = Math.PI - p.h; p.x = clamp(p.x, ARENA.x0 + 40, ARENA.x1 - 20); }
        if (p.y < ARENA.y0 || p.y > ARENA.y1) { p.vy *= -1; p.h = -p.h; p.y = clamp(p.y, ARENA.y0, ARENA.y1); }
        for (const r of ROCKS) { const d2 = Math.hypot(p.x - r.x, p.y - r.y); if (d2 < r.r + 16) { const a = Math.atan2(p.y - r.y, p.x - r.x); p.x = r.x + Math.cos(a) * (r.r + 16); p.y = r.y + Math.sin(a) * (r.r + 16); p.h = a; } }
        const sig = M.signal(p.x, p.y, p.kind, s);
        p.sense += (sig - p.sense) * Math.min(1, dt * 8);
        if (sig > best) best = sig;
        if (sig > 0 && M.inReach(hunt.x, hunt.y, hunt.h, p.x, p.y)) ready = true;
        if (sig > 0.2 && !cards.includes('sense')) { unlock('sense'); huntSay('sense'); }
      } else if (p.state === 'stun') {
        p.sense = Math.max(0, p.sense - dt);
        const m = M.mouth(hunt.x, hunt.y, hunt.h);   // 頭到嘴巴這一段身體壓到魚就能吃
        if (p.t > 0.5 && !hunt.tangled && M.segDist(p.x, p.y, hunt.x, hunt.y, m.x, m.y) < M.MOUTH) eat(p);
      }
    }
    hunt.prey = hunt.prey.filter((p) => p.state !== 'gone');
    // 鋸子上的感應孔：離魚越近越亮
    const pores = [], ca = Math.cos(hunt.h + hunt.swingA), sa = Math.sin(hunt.h + hunt.swingA);
    for (const row of [-1, 1]) for (let i = 0; i < 12; i++) {
      const [lx, ly] = poreXY(i, row), along = (lx - SAWFISH_SAW[0]) * K_SAW, off = ly * K_SAW;
      const wx = hunt.x + ca * along - sa * off, wy = hunt.y + sa * along + ca * off;
      let b = 0; for (const p of hunt.prey) if (p.state === 'hide') b = Math.max(b, clamp(1 - Math.hypot(p.x - wx, p.y - wy) / M.SENSE[p.kind], 0, 1));
      pores.push(b);
    }
    hunt.pores = pores; hunt.signal = best; hunt.ready = ready && !hunt.tangled;
    // 像金屬探測器一樣嗶嗶叫：越近越快
    hunt.beepT -= dt;
    if (best > 0.04 && hunt.beepT <= 0 && !hunt.tangled) { tone('sine', 620 + 520 * best, 600 + 520 * best, 0.06, 0.04 + 0.06 * best); hunt.beepT = mix(0.62, 0.1, best); }
    updateHunt();
  }
  function fishShape(kind, stunned) {
    if (kind === 'swim') {
      ctx.fillStyle = stunned ? '#b9c4cc' : '#cfe0ea'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 7, 0, 0, 7); ctx.fill();
      P([[-18, 0], [-32, -9], [-29, 0], [-32, 9]]); ctx.fill();
      ctx.fillStyle = '#8fa6b8'; ctx.beginPath(); ctx.ellipse(2, 0, 14, 2.2, 0, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = stunned ? '#b59d7f' : '#9c8263'; ctx.beginPath(); ctx.ellipse(0, 0, 17, 11, 0, 0, 7); ctx.fill();
      P([[-14, 0], [-24, -7], [-24, 7]]); ctx.fill();
      ctx.fillStyle = 'rgba(70,50,30,.5)'; for (const [x, y] of [[-4, -4], [5, 3], [-6, 5]]) { ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 7); ctx.fill(); }
    }
    if (stunned) { ctx.strokeStyle = '#1b2530'; ctx.lineWidth = 1.6; for (const [a, b] of [[-3, -3], [3, 3], [-3, 3], [3, -3]]) { ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(12 + a, -2 + b); ctx.stroke(); } }
    else { ctx.fillStyle = '#1b2530'; ctx.beginPath(); ctx.arc(kind === 'swim' ? 13 : 9, -2.5, 1.8, 0, 7); ctx.fill(); }
  }
  function drawHunt() {
    screen();
    ctx.fillStyle = '#4b4426'; ctx.fillRect(0, 0, cw, ch);
    world();
    // 泥底的紋路和貝殼
    ctx.fillStyle = '#6b6036'; ctx.fillRect(-1400, -1000, 2800, 2000);
    ctx.strokeStyle = 'rgba(40,34,14,.35)'; ctx.lineWidth = 3;
    for (let y = -596; y < 600; y += 34) { ctx.beginPath(); for (let x = -900; x <= 900; x += 20) ctx.lineTo(x, y + 6 * Math.sin(x * 0.03 + y)); ctx.stroke(); }
    ctx.fillStyle = 'rgba(230,220,190,.35)'; for (const [x, y] of [[-120, 80], [60, -110], [250, -200], [320, 230], [-300, -40], [20, 240]]) { ctx.beginPath(); ctx.ellipse(x, y, 6, 4, x, 0, 7); ctx.fill(); }
    // 紅樹林的根（左邊）
    for (let i = 0; i < 15; i++) {
      const y = -500 + i * 70, x = -430;
      ctx.strokeStyle = '#3b2c1c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      for (const k of [0, 1, 2]) { ctx.beginPath(); ctx.moveTo(x - 20, y + k * 18); ctx.quadraticCurveTo(x + 40 + k * 10, y - 20 + k * 22, x + 70 + k * 14, y + 30 + k * 12); ctx.stroke(); }
    }
    ctx.fillStyle = 'rgba(46,120,60,.55)'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.ellipse(-450, -500 + i * 92, 44, 30, 0.4, 0, 7); ctx.fill(); }
    // 石頭
    for (const r of ROCKS) {
      ctx.fillStyle = '#4a4a50'; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.86, 0.3, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.ellipse(r.x - r.r * 0.25, r.y - r.r * 0.3, r.r * 0.45, r.r * 0.28, 0.3, 0, 7); ctx.fill();
    }
    // 混濁的水：蓋住一切
    ctx.fillStyle = 'rgba(92,88,46,.6)'; ctx.fillRect(-1400, -1000, 2800, 2000);
    for (let i = 0; i < 7; i++) { const x = ((i * 173 + time * (8 + i)) % 1100) - 550, y = -260 + i * 86 + Math.sin(time * 0.3 + i) * 20; const g = ctx.createRadialGradient(x, y, 10, x, y, 150); g.addColorStop(0, 'rgba(120,112,64,.45)'); g.addColorStop(1, 'rgba(120,112,64,0)'); ctx.fillStyle = g; ctx.fillRect(x - 150, y - 150, 300, 300); }
    // 刀套寶寶（吃飽以後出現在紅樹林）
    if (hunt.done) {
      for (const [x, y, ph] of [[-330, -150, 0], [-350, 40, 2], [-320, 190, 4]]) {
        ctx.save(); ctx.translate(x + Math.sin(time * 0.8 + ph) * 12, y + Math.cos(time * 0.6 + ph) * 8); ctx.rotate(Math.sin(time * 0.5 + ph) * 0.3); ctx.scale(0.32, 0.32); ctx.translate(-SAWFISH_SAW[0], 0);
        drawCreature('sawfish', 'top', { sheath: true }); ctx.restore();
      }
      label(T('刀套寶寶', 'Sheathed babies'), -320, -205, { size: 13, color: '#fff3c4' });
    }
    // 魚（看不太到）和電波圈圈
    const head = { x: hunt.x, y: hunt.y };
    for (const p of hunt.prey) {
      const near = clamp(1 - Math.hypot(p.x - head.x, p.y - head.y) / 80, 0, 1) * 0.5;
      const vis = p.state === 'stun' ? 0.95 : Math.max(0.06, near, p.sense * 1.1);
      if (p.state === 'hide' && p.sense > 0.02) {
        for (let k = 0; k < 3; k++) { const r = 12 + ((time * 38 + k * 16) % 48); ctx.strokeStyle = `rgba(140,255,250,${p.sense * (1 - r / 62)})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.stroke(); }
      }
      ctx.save(); ctx.globalAlpha = Math.min(1, vis); ctx.translate(p.x, p.y);
      if (p.state === 'stun') { ctx.rotate(p.t * 3); ctx.scale(Math.max(0.75, 1 - p.t * 0.3), Math.max(0.75, 1 - p.t * 0.3)); }
      else ctx.rotate(p.kind === 'swim' ? Math.atan2(p.vy, p.vx) : p.h);
      fishShape(p.kind, p.state === 'stun');
      ctx.restore();
      if (p.kind === 'bed' && p.state === 'hide') { ctx.fillStyle = `rgba(120,108,62,${0.75 - 0.4 * Math.min(1, vis)})`; for (const [dx, dy] of [[-10, 6], [6, 8], [12, -6], [-6, -9]]) { ctx.beginPath(); ctx.ellipse(p.x + dx, p.y + dy, 9, 5, dx, 0, 7); ctx.fill(); } }
      if (p.state === 'stun') { for (let k = 0; k < 3; k++) { const a = time * 4 + k * 2.1; ctx.fillStyle = '#ffe66b'; ctx.font = '14px system-ui'; ctx.textAlign = 'center'; ctx.fillText('★', p.x + Math.cos(a) * 22, p.y - 16 + Math.sin(a) * 7); } }
    }
    // 漁網：浮球和網子
    const n = netLine();
    ctx.strokeStyle = 'rgba(235,235,220,.55)'; ctx.lineWidth = 1.2;
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(n.a.x + k * 6, n.a.y); ctx.lineTo(n.b.x + k * 6, n.b.y); ctx.stroke(); }
    for (let u = 0; u <= 1.0001; u += 0.07) { const x = mix(n.a.x, n.b.x, u), y = mix(n.a.y, n.b.y, u); ctx.beginPath(); ctx.moveTo(x - 12, y - 5); ctx.lineTo(x + 12, y + 5); ctx.moveTo(x - 12, y + 5); ctx.lineTo(x + 12, y - 5); ctx.stroke(); }
    ctx.fillStyle = '#ff8a3d'; for (let u = 0; u <= 1.0001; u += 0.25) { ctx.beginPath(); ctx.arc(mix(n.a.x, n.b.x, u) + 14, mix(n.a.y, n.b.y, u), 6, 0, 7); ctx.fill(); }
    label(T('漁網', 'Fishing net'), n.b.x + 10, n.b.y + 18, { size: 12, color: '#ffd2a6' });
    // 鋸鰩（先畫水底的影子）
    ctx.save(); ctx.translate(hunt.x + 10, hunt.y + 14); ctx.rotate(hunt.h); ctx.scale(K_SAW, K_SAW); ctx.translate(-SAWFISH_SAW[0], 0); ctx.globalAlpha = 0.25; ctx.filter = 'blur(3px)'; ctx.fillStyle = '#1c1a0c'; torso(84, -138, 0.82, 34); ctx.fill(); ctx.filter = 'none'; ctx.globalAlpha = 1; ctx.restore();
    ctx.save(); ctx.translate(hunt.x, hunt.y); ctx.rotate(hunt.h + (hunt.tangled ? Math.sin(time * 18) * 0.05 : 0)); ctx.scale(K_SAW, K_SAW); ctx.translate(-SAWFISH_SAW[0], 0);
    drawCreature('sawfish', 'top', { swing: hunt.swingA, chipped: hunt.chipped, pores: hunt.pores });
    ctx.restore();
    if (hunt.tangled) {
      const s = M.saw(hunt.x, hunt.y, hunt.h); ctx.strokeStyle = 'rgba(240,240,225,.85)'; ctx.lineWidth = 1.6;
      for (let k = 0; k < 7; k++) { const u = 0.3 + k * 0.1, x = mix(s.ax, s.bx, u), y = mix(s.ay, s.by, u); ctx.beginPath(); ctx.moveTo(x - 10, y - 12); ctx.lineTo(x + 8, y + 12); ctx.moveTo(x + 10, y - 12); ctx.lineTo(x - 8, y + 12); ctx.stroke(); }
    }
    // 漂浮的泥沙
    ctx.fillStyle = 'rgba(210,190,130,.35)'; for (const s of silt) { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); }
    // 提示
    if (hunt.ready && hunt.swingT < 0) { const s = M.saw(hunt.x, hunt.y, hunt.h); label(T('⚔️ 揮砍！', '⚔️ Swipe!'), s.bx, s.by - 26, { size: 16, color: '#fff3c4' }); }
    if (!hunt.moved) {
      const t = (time * 0.7) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '44px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('👆', mix(-60, 120, t), mix(40, -20, t)); ctx.globalAlpha = 1;
    }
    label(T('混濁的河口：眼睛幾乎看不見', 'Muddy river mouth: you can hardly see'), 0, -283, { size: 13, color: '#f4ead0' });
  }

  // ---------- 版面 ----------
  function sortTalk() {
    const id = cur(), w = WHO[id];
    if (sort.done) return T(`全部分好了！${sort.miss ? `（答錯 ${sort.miss} 次也沒關係）` : '一次都沒錯！'}鯊魚劍大多是<b>鋸鰩的鼻子</b>，鋸鰩是長得像鯊魚的魟魚。`, `All sorted! ${sort.miss ? `(${sort.miss} wrong tries is fine.)` : 'Not a single mistake!'} A shark sword is usually a <b>sawfish nose</b>, and a sawfish is a ray that looks like a shark.`);
    if (sort.anim?.kind === 'right') return T(`答對了！牠是<b>${WHO[id].name[0]}</b>。`, `Right! It is a <b>${WHO[id].name[1]}</b>.`);
    if (sort.note === 'wrong') {
      if (id === 'sword') return T('再看一次：鋸子上<b>沒有長鬚</b>，鋸齒大小也差不多。有兩根長鬚、鋸齒一大一小的才是鋸鯊。', 'Look again: the saw has <b>no long whiskers</b>, and the teeth are all about the same size. Only a sawshark has two whiskers and big-small teeth.');
      return M.creature(id).group === 'ray'
        ? T('翻過來看肚子：<b>鰓開在肚子下面</b>，所以牠是魟魚家族！長得像鯊魚不算數喔。', 'Turn it over: its <b>gills open under the belly</b>, so it is in the ray family! Looking like a shark does not count.')
        : T('翻過來看，肚子下面<b>沒有鰓</b>。牠的鰓開在身體兩側，所以是鯊魚！', 'Turn it over: there are <b>no gills under the belly</b>. Its gills open on its sides, so it is a shark!');
    }
    if (sort.idx === 0 && !sort.touched) return T('這些海裡的朋友，有的是鯊魚，有的是魟魚。<b>翻過來看看肚子</b>，再把牠<b>拖到下面對的那一邊</b>！', 'Some of these sea creatures are sharks and some are rays. <b>Turn each one over to see its belly</b>, then <b>drag it into the right family below</b>!');
    return L(w.intro);
  }
  function huntTalk() {
    if (hunt.tangled) return T('<b>糟糕，鋸子被漁網纏住了！</b>鋸齒卡進網子，越掙扎纏得越緊。這是鋸鰩變少最大的原因之一。請保育員幫忙剪開吧。', '<b>Oh no, the saw is caught in a net!</b> The teeth snag the mesh, and struggling only makes it tighter. This is one of the biggest reasons sawfish are disappearing. Ask a ranger to cut it free.');
    if (hunt.done) return T('吃飽了！你用<b>電鼻子</b>找到魚、像劍客一樣<b>揮砍</b>、再<b>壓住吃掉</b>。看，紅樹林裡還有包著<b>刀套</b>的鋸鰩寶寶！', 'Full! You found fish with your <b>electric nose</b>, <b>swiped</b> like a swordfighter and <b>pinned</b> them to eat. Look, there are sawfish babies with <b>sheathed saws</b> in the mangroves!');
    if (hunt.noteT > 0) {
      const n = hunt.note;
      if (n === 'sense') return T('鋸子上的<b>小孔亮了</b>！附近有魚的身體在放出微弱的電。越靠近，嗶嗶聲越快。', 'The <b>pores on the saw lit up</b>! A fish nearby is giving off faint electricity. The closer you get, the faster the beeps.');
      if (n === 'stun') return T('打昏了！鋸鰩的嘴巴在頭的下面，<b>游過去用身體壓住</b>，就能吃掉。', 'Stunned! A sawfish’s mouth is under its head, so <b>swim over the fish and pin it</b> to eat it.');
      if (n === 'ate') return T('好吃！再去找下一條。', 'Yum! Go and find the next one.');
      if (n === 'scared') return T('揮空了，<b>魚被嚇跑了</b>！先讓鋸子感應到魚，等「揮砍！」出現再揮。', 'A miss, and <b>the fish got scared away</b>! Let the saw sense a fish first, and swipe when “Swipe!” shows up.');
      if (n === 'miss') return T('揮空了。在混濁的水裡亂揮沒有用，先用鋸子去<b>感應</b>。', 'Missed. Swiping blindly in muddy water does not work: <b>sense</b> with your saw first.');
      if (n === 'chip') return T('喀！鋸子撞到石頭，<b>斷了一顆鋸齒</b>。鋸齒是鱗片變的，缺角會再長，整顆掉了就不會再長回來。', 'Crack! The saw hit a rock and <b>a tooth broke off</b>. Saw teeth are special scales: a chipped one keeps growing, but a lost one never grows back.');
      if (n === 'free') return T('保育員剪開了漁網，鋸鰩自由了！小心，網子還在那邊。', 'A ranger cut the net and the sawfish is free! Careful, the net is still there.');
    }
    if (hunt.ready) return T('<b>就是現在！按「揮砍」</b>，像劍客一樣左右甩鋸子！', '<b>Now! Press “Swipe”</b> and flick your saw from side to side like a swordfighter!');
    if (hunt.signal > 0.02) return T('感應到了⋯⋯<b>把鋸子對準亮的那一邊</b>，慢慢靠近。', 'Something’s there… <b>point the saw toward the glowing side</b> and move in slowly.');
    if (!hunt.moved) return T('這裡是混濁的河口，眼睛幾乎看不見。<b>用手指拖著鋸鰩游</b>，讓鋸子去「感覺」藏起來的魚。', 'This muddy river mouth is almost too murky to see. <b>Drag your finger to steer the sawfish</b> and let the saw “feel” for hidden fish.');
    return T(`找到 ${M.GOAL} 條魚就吃飽了。游來游去，聽聽有沒有<b>嗶嗶聲</b>。小心石頭和漁網！`, `Eat ${M.GOAL} fish to be full. Swim around and listen for <b>beeps</b>. Watch out for rocks and nets!`);
  }
  function miniCreature(el, id) {
    const c = el.getContext('2d'), w = el.width, h = el.height, save = ctx;
    ctx = c; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
    const span = LOOK[id].span[1] - LOOK[id].span[0], s = (w * 0.9) / span;
    c.setTransform(s, 0, 0, s, w / 2, h / 2); c.translate(centerOf(id), 0);
    if (id === 'sword') { c.rotate(0); }
    drawCreature(id, 'top'); ctx = save;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    $('.stage')?.classList.toggle('hunting', tab === 'hunt');
    const sb = $('#swing-btn'); if (sb) sb.hidden = tab !== 'hunt' || hunt.tangled;
    if (tab === 'sort') {
      const id = cur(), sword = id === 'sword', busy = !!sort.anim || sort.enter > 0;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${sortTalk()}</p></div>
        ${sort.done ? `<div class="result"><div class="head"><span class="big">🪚</span><h3>${T('鯊魚劍大多是鋸鰩的鼻子！', 'A shark sword is usually a sawfish nose!')}<small>${T('鋸鰩＝長得像鯊魚的魟魚', 'Sawfish = a ray that looks like a shark')}</small></h3></div>
          <p>${T('鋸鰩曾經住在世界上 90 個國家的海岸，現在大約 46 個國家已經找不到了；台灣海域只有三筆確認的紀錄。廟裡的鯊魚劍大多是很久以前留下來的，現在<b>買賣真的鯊魚劍是違法的</b>，也有用金屬或木頭做的鯊魚劍。', 'Sawfish once lived along the coasts of 90 countries, and they are now gone from about 46 of them; Taiwan has only three confirmed records. Temple shark swords are mostly very old, <b>buying or selling a real one is now illegal</b>, and there are shark swords made of metal or wood instead.')}</p>
          <p class="real">🙏 ${T('鯊魚劍是廟會儀式用的，小朋友不要模仿揮舞喔。', 'Shark swords are for temple rituals, so please do not copy swinging them.')}</p></div>
          <button class="cta next" id="next" type="button">${T('下一步：當一隻鋸鰩去找晚餐 →', 'Next: be a sawfish hunting for dinner →')}</button>
          <button class="ghost" id="sort-again" type="button">⟲ ${T('再分一次', 'Sort again')}</button>`
    : `<div class="case">${sword ? T('🏮 廟會的神秘寶物', '🏮 A mystery from the temple fair') : T(`🔍 神秘嘉賓 #${sort.idx + 1}：牠是誰？`, `🔍 Mystery guest #${sort.idx + 1}: who is it?`)}</div>
          <div class="views${sword ? ' two' : ''}" role="group" aria-label="${T('換個角度看', 'Look from another side')}">
            ${sword ? `<button type="button" id="v-whisk" data-view="whisk" aria-pressed="${sort.view === 'whisk'}" ${busy ? 'disabled' : ''}>〰️ ${T('有沒有長鬚？', 'Any whiskers?')}</button>
            <button type="button" id="v-teeth" data-view="teeth" aria-pressed="${sort.view === 'teeth'}" ${busy ? 'disabled' : ''}>🦷 ${T('鋸齒一樣大嗎？', 'Same-size teeth?')}</button>` : `<button type="button" id="v-top" data-view="top" aria-pressed="${sort.view === 'top'}" ${busy ? 'disabled' : ''}>🐟 ${T('看背面', 'Top')}</button>
            <button type="button" id="v-belly" data-view="belly" aria-pressed="${sort.view === 'belly'}" ${busy ? 'disabled' : ''}>🔄 ${T('翻過來看肚子', 'Turn over: belly')}</button>
            <button type="button" id="v-side" data-view="side" aria-pressed="${sort.view === 'side'}" ${busy ? 'disabled' : ''}>👀 ${T('從側面看', 'Side view')}</button>`}
          </div>
          <div class="answers">
            <button type="button" class="ans ray" id="a-ray" ${busy ? 'disabled' : ''}>🟠 ${sword ? T('魟魚（鋸鰩）的鼻子', 'A ray (sawfish) nose') : T('魟魚家族', 'Ray family')}</button>
            <button type="button" class="ans shark" id="a-shark" ${busy ? 'disabled' : ''}>🔵 ${sword ? T('鯊魚（鋸鯊）的鼻子', 'A shark (sawshark) nose') : T('鯊魚家族', 'Shark family')}</button>
          </div>
          ${sort.last ? `<p class="fact">✅ <b>${L(WHO[sort.last].name)}</b>：${L(WHO[sort.last].fact)}</p>` : ''}
          <p class="hint">${T('也可以直接把畫面上的牠拖到下面的框框裡。', 'You can also drag it into a box at the bottom of the picture.')}</p>`}
        <div class="dex"><h3>${T('我認識的海洋朋友', 'Sea creatures I know')}<span>${seen.length} / ${ORDER.length}</span></h3>
          <div class="row six">${ORDER.map((k) => `<div class="${seen.includes(k) ? 'got' : 'locked'}"><canvas width="120" height="56" data-mini="${k}" aria-hidden="true"></canvas><span>${seen.includes(k) ? L(WHO[k].name) : '？'}</span></div>`).join('')}</div></div>`;
      panel.querySelectorAll('[data-view]').forEach((b) => { b.onclick = () => setView(b.dataset.view); });
      $('#a-ray')?.addEventListener('click', () => answer('ray'));
      $('#a-shark')?.addEventListener('click', () => answer('shark'));
      $('#next')?.addEventListener('click', () => setTab('hunt'));
      $('#sort-again')?.addEventListener('click', resetSort);
      panel.querySelectorAll('[data-mini]').forEach((c) => miniCreature(c, c.dataset.mini));
      canvas?.setAttribute('aria-label', sort.done ? T('鋸鰩的圖：鯊魚劍就是牠的鼻子。', 'A sawfish: the shark sword is its nose.') : T(`第 ${sort.idx + 1} 位海洋朋友，現在看的是${{ top: '背面', belly: '肚子', side: '側面' }[sort.view]}。下面左邊是魟魚家族，右邊是鯊魚家族。`, `Sea creature ${sort.idx + 1}, seen from the ${{ top: 'top', belly: 'belly', side: 'side' }[sort.view]}. The ray family box is bottom left, the shark family box bottom right.`));
    } else {
      const c = showCard && CARDS[showCard];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${hunt.tangled ? `<button class="cta alert" id="untangle" type="button">✂️ ${T('請保育員剪開漁網', 'Ask a ranger to cut the net')}</button>`
    : hunt.done ? `<button class="cta next" id="hunt-again" type="button">⟲ ${T('再找一次晚餐', 'Hunt again')}</button>`
      : `<button class="cta" id="swing" type="button">⚔️ ${T('揮砍！', 'Swipe!')} <small>${T('（空白鍵）', '(Space)')}</small></button>`}
        <div class="meters">
          <div class="meter"><span>${T('吃了幾條魚', 'Fish eaten')}</span><b id="m-eat"></b><span class="fishes" id="m-fishes"></span></div>
          <div class="meter"><span>⚡ ${T('鋸子感應到的電', 'Electricity on the saw')}</span><b id="m-sig"></b><span class="bar"><i id="m-sigbar"></i></span></div>
        </div>
        <div class="dex"><h3>${T('祕密武器卡', 'Secret-weapon cards')}<span>${cards.length} / ${CARD_IDS.length}</span></h3>
          <div class="row six">${CARD_IDS.map((k) => `<button type="button" id="c-${k}" data-card="${k}" class="${cards.includes(k) ? 'got' : 'locked'}${freshCard === k ? ' fresh' : ''}" aria-pressed="${showCard === k}"><span class="big">${CARDS[k].ico}</span><span>${cards.includes(k) ? L(CARDS[k].name) : '？'}</span></button>`).join('')}</div>
          <p class="dex-hint" id="card-text">${c && cards.includes(showCard) ? `<b>${c.ico} ${L(c.name)}</b>：${L(c.text)}` : T('點一張卡看看。還沒拿到的卡，要在河口裡自己發現喔（石頭和漁網附近也有）。', 'Tap a card to read it. Cards you have not found yet are waiting in the river mouth (try near the rocks and the net, too).')}</p></div>`;
      $('#swing')?.addEventListener('click', swing);
      $('#untangle')?.addEventListener('click', untangle);
      $('#hunt-again')?.addEventListener('click', resetHunt);
      panel.querySelectorAll('[data-card]').forEach((b) => { b.onclick = () => { showCard = b.dataset.card; freshCard = null; renderPanel(); }; });
      updateHunt(true);
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let huntKey = '';
  function updateHunt(force) {
    if (tab !== 'hunt' || !$('#m-eat')) return;
    const talk = huntTalk(), key = `${talk}|${hunt.eaten}|${Math.round(hunt.signal * 10)}|${hunt.ready}`;
    if (key === huntKey && !force) return; huntKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#m-eat').innerHTML = `${hunt.eaten} <small>/ ${M.GOAL}</small>`;
    $('#m-fishes').innerHTML = Array.from({ length: M.GOAL }, (_, i) => `<i class="${i < hunt.eaten ? 'on' : ''}">🐟</i>`).join('');
    $('#m-sig').textContent = hunt.signal > 0.6 ? T('好強！', 'Strong!') : hunt.signal > 0.25 ? T('有感覺', 'Something') : hunt.signal > 0.02 ? T('一點點', 'Faint') : T('沒有', 'None');
    $('#m-sigbar').style.width = `${hunt.signal * 100}%`;
    $('#swing')?.classList.toggle('alert', hunt.ready);
    $('#swing-btn')?.classList.toggle('ready', hunt.ready);
    canvas?.setAttribute('aria-label', T(`混濁的河口，從上面往下看。鋸鰩吃了 ${hunt.eaten} 條魚，鋸子${hunt.signal > 0.02 ? '感應到附近有魚' : '還沒感應到魚'}${hunt.ready ? '，可以揮砍了' : ''}。`, `A muddy river mouth seen from above. The sawfish has eaten ${hunt.eaten} fish, and its saw ${hunt.signal > 0.02 ? 'senses a fish nearby' : 'senses nothing yet'}${hunt.ready ? '; time to swipe' : ''}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); $('#float').replaceChildren(); hunt.keys = {};
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    if (tab === 'hunt' && !hunt.prey.length && !hunt.done) resetHunt();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('廟會裡的鯊魚劍', 'The temple-fair shark sword')}</p>
          <h1>${T('鯊魚劍不是鯊魚！拿著鋸子的<em>魟魚</em>', 'The shark sword that isn’t a shark: a <em>ray</em> with a saw')}</h1>
          <p class="sub">${T('先分清楚誰是鯊魚、誰是魟魚，再當一隻鋸鰩，用會感應電的鋸子找晚餐。', 'First sort the sharks from the rays, then become a sawfish and hunt with a saw that can feel electricity.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="sort" aria-selected="${tab === 'sort'}"><span class="n">1</span><span class="t">🔍 ${T('誰是真的鯊魚？', 'Who is the real shark?')}<small>${T('翻過來看肚子，分成兩家', 'Check the belly, sort into two families')}</small></span></button>
          <button type="button" role="tab" data-tab="hunt" aria-selected="${tab === 'hunt'}"><span class="n">2</span><span class="t">⚡ ${T('電鼻子獵人', 'Electric-nose hunter')}<small>${T('感應、揮砍、壓住吃掉', 'Sense, swipe, pin and eat')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('海裡', 'In the sea')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <button type="button" class="swing-btn" id="swing-btn" aria-label="${T('揮砍', 'Swipe')}" hidden>⚔️</button>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('鋸鰩的三個祕密', 'Three sawfish secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🪚</div><h3>${T('牠是魟魚，不是鯊魚', 'A ray, not a shark')}</h3><p>${T('鋸鰩的鰓開在肚子下面、胸鰭和頭連在一起，是長得像鯊魚的魟魚。全世界有 5 種，最大的大齒鋸鰩可以長到 7 公尺多。廟會的鯊魚劍，大多就是牠的鼻子。', 'A sawfish has its gills underneath and its side fins joined to its head: it is a ray that looks like a shark. There are 5 species, and the biggest, the largetooth sawfish, can grow over 7 metres long. Temple “shark swords” are usually its nose.')}</p></article>
            <article><div class="ico">⚡</div><h3>${T('會感應電的劍', 'A sword that feels electricity')}</h3><p>${T('鋸子上有幾千個小孔，在看不清楚的混濁水裡也能感覺到魚發出的微弱電。2012 年澳洲科學家拍到鋸鰩像劍客一樣左右揮砍，把魚打昏再吃。', 'The saw has thousands of tiny pores that feel the faint electricity from fish, even in murky water. In 2012 Australian scientists filmed sawfish swiping from side to side like swordfighters to stun fish before eating them.')}</p></article>
            <article><div class="ico">🌏</div><h3>${T('越來越難找到', 'Harder and harder to find')}</h3><p>${T('鋸鰩曾經住在 90 個國家的海岸，現在大約 46 個國家已經找不到了。台灣只有三筆確認的紀錄。看到有人賣真的鯊魚劍或鋸齒，不要買，那是違法的。', 'Sawfish once lived along the coasts of 90 countries and are now gone from about 46 of them. Taiwan has only three confirmed records. If you see someone selling a real shark sword or saw teeth, do not buy it: it is illegal.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：鯊魚劍的祕密、鋸鰩的三大祕密武器，還有鋸鰩和保育的故事。', 'This experiment game goes with this episode of Science Good Listen: the secret of the shark sword, the sawfish’s three secret weapons and the story of saving sawfish.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽故事', 'Listen on Universe Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); huntKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    $('#swing-btn').onclick = swing;
    let down = null;
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e); ac();
      if (tab === 'sort') {
        if (sort.done || sort.anim || sort.enter > 0) return;
        if (Math.abs(x - sort.pos.x) < 200 && Math.abs(y - sort.pos.y) < 110) { sort.drag = { dx: x - sort.pos.x, dy: y - sort.pos.y }; sort.touched = true; canvas.setPointerCapture(e.pointerId); pop(500, 0.06); }
        else if (y > PEN.y0) answer(x < 0 ? 'ray' : 'shark');
      } else {
        if (hunt.tangled) return;
        down = { x: e.clientX, y: e.clientY, t: performance.now() }; hunt.steer = true; steerTo(x, y); canvas.setPointerCapture(e.pointerId);
      }
    };
    canvas.onpointermove = (e) => {
      const [x, y] = toWorld(e);
      if (tab === 'sort' && sort.drag) sort.pos = { x: clamp(x - sort.drag.dx, -380, 380), y: clamp(y - sort.drag.dy, -260, 260) };
      else if (tab === 'hunt' && hunt.steer) steerTo(x, y);
    };
    canvas.onpointerup = canvas.onpointercancel = (e) => {
      if (tab === 'sort' && sort.drag) { sort.drag = null; if (sort.pos.y > 100) answer(sort.pos.x < 0 ? 'ray' : 'shark'); }
      if (tab === 'hunt') {
        hunt.steer = false;
        // 輕輕點一下鋸鰩自己＝揮砍
        if (down && e.type === 'pointerup' && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 && performance.now() - down.t < 300) { const [x, y] = toWorld(e); if (Math.hypot(x - hunt.x, y - hunt.y) < 60) { hunt.tx = hunt.x; hunt.ty = hunt.y; swing(); } }
        down = null;
      }
    };
    canvas.onkeydown = (e) => {
      if (tab === 'sort') {
        if (e.key === 'ArrowLeft') { answer('ray'); e.preventDefault(); } else if (e.key === 'ArrowRight') { answer('shark'); e.preventDefault(); }
        else if (e.key === ' ' || e.key === 'Enter') { setView({ top: 'belly', belly: 'side', side: 'top' }[sort.view] || 'top'); e.preventDefault(); }
        return;
      }
      if (e.key.startsWith('Arrow')) { hunt.keys[e.key] = true; e.preventDefault(); }
      else if (e.key === ' ' || e.key === 'Enter') { swing(); e.preventDefault(); }
    };
    canvas.onkeyup = (e) => { delete hunt.keys[e.key]; if (tab === 'hunt' && e.key.startsWith('Arrow') && !Object.keys(hunt.keys).length) { hunt.tx = hunt.x + Math.cos(hunt.h) * 20; hunt.ty = hunt.y + Math.sin(hunt.h) * 20; } };
    canvas.onblur = () => { hunt.keys = {}; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 頁面上任何地方按空白鍵（焦點不在按鈕上時）也能揮砍
  document.addEventListener('keydown', (e) => { if (tab === 'hunt' && e.key === ' ' && document.activeElement === document.body) { swing(); e.preventDefault(); } });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'sort') { stepSort(dt); drawSort(); } else { stepHunt(dt); drawHunt(); }
      screen();
    }
  }
  silt = Array.from({ length: 70 }, () => ({ x: rnd(-440, 440), y: rnd(-310, 310), vx: rnd(-8, 14), vy: rnd(-5, 5), r: rnd(1.2, 3.4) }));
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__sawfish = {
      sort, hunt, ROCKS, setTab, setView, answer, resetSort, swing, steerTo, untangle, resetHunt, addPrey,
      cur, get seen() { return seen; }, get cards() { return cards; }, get cam() { return cam; },
      /** 測試用：把鋸鰩擺到第 i 條魚旁邊，讓鋸子正對著牠 */
      aim(i = 0, dist = 60) { const p = hunt.prey[i]; if (!p) return false; const a = Math.atan2(p.y - hunt.y, p.x - hunt.x); hunt.h = a; hunt.x = p.x - Math.cos(a) * dist; hunt.y = p.y - Math.sin(a) * dist; hunt.tx = hunt.x; hunt.ty = hunt.y; hunt.v = 0; p.vx = p.vy = 0; p.flee = 0; p.kind = 'bed'; return true; },
      place(x, y, h) { Object.assign(hunt, { x, y, h, tx: x, ty: y, v: 0 }); },
    };
  }
})();
