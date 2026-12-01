'use strict';
// 原子能量屋——發射中子、看連鎖反應、拖控制棒點亮城市（原子能量屋），再讓兩束質子在 27 公里的甜甜圈跑道加速、對撞、找希格斯粒子（超級甜甜圈跑道）。
// 規則和數字來自 reactor-model.js。
(() => {
  const C = window.CONFIG, M = window.ReactorModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'core';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const fmt = (n) => Math.round(n).toLocaleString(lang ? 'en-US' : 'zh-TW');
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    shoot: { ico: '🎯', name: ['發射中子', 'Fire a neutron'], short: ['發射中子', 'Neutrons'] },
    chain: { ico: '🔗', name: ['連鎖反應', 'Chain reaction'], short: ['連鎖反應', 'Chain'] },
    peak: { ico: '🌆', name: ['傍晚用電高峰', 'Evening rush for power'], short: ['用電高峰', 'Rush hour'] },
    cp1: { ico: '🏛️', name: ['真實事件：第一座反應爐 1942', 'True story: the first reactor, 1942'], short: ['1942', '1942'] },
  };
  const READY = {
    shoot: ['這些綠色的球是<b>鈾原子</b>。用左邊的中子槍<b>點一下原子</b>發射<b>中子</b>，把 5 顆鈾原子撞開！只有 8 顆中子喔。', 'These green balls are <b>uranium atoms</b>. <b>Tap an atom</b> to fire a <b>neutron</b> at it from the neutron gun on the left and split 5 of them! You only have 8 neutrons.'],
    chain: ['鈾原子擠在一起了！灰色的是<b>控制棒</b>，會把中子吸走。<b>在畫面上往上拖</b>（或按 ⬆）把控制棒拉出來，連鎖反應就會開始。讓<b>熱</b>留在<b>綠色區</b>，點亮城市！', 'Now the uranium atoms are packed together! The grey bars are <b>control rods</b>, and they soak up neutrons. <b>Drag up on the picture</b> (or press ⬆) to pull them out and the chain reaction starts. Keep the <b>heat</b> in the <b>green zone</b> to light up the city!'],
    peak: ['天黑了，大家回家<b>煮飯、開燈、看電視</b>，用電越來越多，<b>綠色區會往上移</b>！跟著它調控制棒。', 'It is getting dark. Everyone goes home to <b>cook, switch on the lights and watch TV</b>, so the city needs more and more power and <b>the green zone moves up</b>! Follow it with the control rods.'],
    cp1: ['<b>真實事件！</b>1942 年 12 月 2 日，芝加哥大學的壁球場。費米和同事用石墨磚和鈾堆出<b>第一座核反應爐</b>，用<b>鎘棒</b>當控制棒。它沒有冷卻、也沒有防護罩，所以只能<b>小小的</b>：讓連鎖反應<b>自己撐下去</b>，最後把鎘棒<b>全部插回去</b>。', '<b>True story!</b> 2 December 1942, a squash court at the University of Chicago. Fermi and his team stacked graphite bricks and uranium into the <b>first nuclear reactor</b>, with <b>cadmium rods</b> as control rods. It had no cooling and no shield, so it had to stay <b>tiny</b>: keep the chain reaction <b>going on its own</b>, then push the cadmium rods <b>all the way back in</b>.'],
  };
  const FAIL = {
    empty: ['<b>中子用完了！</b>有些中子從原子旁邊飛過去了。', '<b>Out of neutrons!</b> Some of them flew right past the atoms.'],
    scram: ['<b>太熱了，自動停機！</b>中子越來越多、熱越來越多，蒸氣壓力太高，安全閥「噗——」地噴氣，控制棒自己全部掉下去，反應停了。很安全，可是城市沒電了。', '<b>Too hot, automatic shutdown!</b> More and more neutrons made more and more heat, the steam pressure got too high, the safety valve went “pfffff”, and all the control rods dropped in by themselves. Everything is safe, but the city has no power.'],
    dark: ['<b>電不夠，城市的燈熄了！</b>控制棒插太深，中子都被吸走，連鎖反應快要停了。', '<b>Not enough power, the city went dark!</b> The control rods were in too deep, they soaked up the neutrons and the chain reaction nearly stopped.'],
    cold: ['<b>城市等太久了！</b>控制棒一直插著，中子都被吸走，連鎖反應開始不了。', '<b>The city waited too long!</b> The control rods stayed in, soaked up the neutrons, and the chain reaction never got going.'],
  };
  const FIX = {
    empty: ['改進：等原子<b>飄過來</b>，瞄準它的<b>正中間</b>再發射。', 'Fix: wait for an atom to <b>drift closer</b> and aim at its <b>middle</b>.'],
    scram: ['改進：熱的柱子<b>快到紅線</b>時，就把控制棒<b>往下推</b>，讓它多吸一些中子。', 'Fix: when the heat bar gets <b>close to the red line</b>, push the rods <b>down</b> so they soak up more neutrons.'],
    dark: ['改進：熱往下掉的時候，把控制棒<b>往上拉一點點</b>就好。', 'Fix: when the heat drops, pull the rods <b>up just a little</b>.'],
    cold: ['改進：先把控制棒<b>往上拉</b>，看到中子變多再慢慢推回來。', 'Fix: pull the rods <b>up</b> first, and push them back slowly once the neutrons multiply.'],
  };
  const WIN = {
    shoot: ['<b>撞開了！</b>中子撞上鈾原子，鈾就<b>分成兩半</b>，放出熱，還多跑出 <b>2 或 3 顆新的中子</b>。如果原子擠在一起，新中子會再去撞別人……', '<b>Split!</b> When a neutron hits a uranium atom, it <b>breaks in two</b>, gives off heat and sends out <b>2 or 3 new neutrons</b>. If the atoms were packed together, those new neutrons would hit more atoms…'],
    chain: ['<b>城市亮了！</b>一顆中子變兩三顆、再變更多，這就是<b>連鎖反應</b>。控制棒把多的中子吸走，讓它不多也不少。核電廠用這些熱把水煮成蒸氣，推動渦輪發電。', '<b>The city is lit!</b> One neutron becomes two or three, then more and more: that is a <b>chain reaction</b>. The control rods soak up the extra neutrons so it is neither too much nor too little. A power plant uses the heat to boil water into steam that spins a turbine to make electricity.'],
    peak: ['<b>撐過用電高峰了！</b>真的電廠也要跟著大家用電多、用電少，一直調整發電。', '<b>You made it through the rush!</b> Real power plants also keep adjusting as people use more or less electricity.'],
    cp1: ['<b>你做到費米做到的事了！</b>1942 年 12 月 2 日，人類第一次讓連鎖反應<b>自己撐下去</b>、又安全地停下來。那時只有大約<b>半瓦</b>，連一顆小燈泡都點不亮！', '<b>You did what Fermi did!</b> On 2 December 1942, people kept a chain reaction <b>going on its own</b> for the first time and then stopped it safely. It made only about <b>half a watt</b>, not even enough to light a small bulb!'],
  };
  const REC = {
    fission: { ico: '⚛️', tag: ['核分裂', 'Fission'], name: ['原子分成兩半', 'An atom splits'], text: ['中子撞上鈾-235，鈾原子分成兩個比較小的原子，放出熱，還放出 2 或 3 顆新中子。', 'When a neutron hits uranium-235, the atom splits into two smaller atoms, gives off heat and sends out 2 or 3 new neutrons.'], how: ['過第 1 關', 'Clear level 1'] },
    rods: { ico: '🎚️', tag: ['控制棒', 'Control rods'], name: ['吸中子的棒子', 'Neutron sponges'], text: ['控制棒用鎘或硼這些會吸中子的材料做的。插深一點，被吸走的中子多，反應變慢；拉出來，反應變快。', 'Control rods are made of materials that soak up neutrons, such as cadmium or boron. Push them in and more neutrons are caught, so the reaction slows; pull them out and it speeds up.'], how: ['過第 2 關', 'Clear level 2'] },
    sun: { ico: '☀️', tag: ['核融合', 'Fusion'], name: ['太陽的絕招', "The Sun's trick"], text: ['太陽中心大約 1,500 萬度，把氫原子擠在一起變成氦，放出光和熱，這叫核融合。核電廠用的是相反的方法：把大原子分開。', 'The centre of the Sun is about 15 million degrees. It squeezes hydrogen atoms together into helium and gives off light and heat: that is nuclear fusion. Power plants do the opposite and split big atoms apart.'], how: ['過第 3 關', 'Clear level 3'] },
    cp1: { ico: '🏛️', tag: ['1942/12/2', '2 Dec 1942'], name: ['芝加哥一號堆', 'Chicago Pile-1'], text: ['第一座核反應爐蓋在芝加哥大學的壁球場，用石墨磚和鈾堆成，用鎘棒控制。它讓連鎖反應自己撐下去，只有大約半瓦。', 'The first nuclear reactor was built on a squash court at the University of Chicago from graphite bricks and uranium, controlled with cadmium rods. It kept a chain reaction going on its own, at only about half a watt.'], how: ['過第 4 關', 'Clear level 4'] },
    banana: { ico: '🍌', tag: ['鉀-40', 'Potassium-40'], name: ['香蕉也會「變身」', 'Bananas change too'], text: ['香蕉裡的鉀，有一點點是會慢慢「變身」的鉀-40，所以香蕉有一點點放射性。吃香蕉很安全：身體會把多的鉀排出去。', 'A tiny part of the potassium in a banana is potassium-40, which slowly changes, so bananas are a tiny bit radioactive. Eating bananas is perfectly safe: your body gets rid of the extra potassium.'], how: ['失敗一次', 'Fail once'] },
    ring: { ico: '🍩', tag: ['27 km', '27 km'], name: ['地底的甜甜圈', 'The underground donut'], text: ['大型強子對撞機在瑞士和法國交界的地底大約 100 公尺，一圈大約 27 公里。磁鐵冷到 1.9 K（攝氏零下 271.3 度），比外太空還冷。', 'The Large Hadron Collider lies about 100 m under the border of Switzerland and France, and one lap is about 27 km. Its magnets are cooled to 1.9 K (−271.3 °C), colder than outer space.'], how: ['加速到最快', 'Reach top speed'] },
    higgs: { ico: '✨', tag: ['2012/7/4', '4 Jul 2012'], name: ['找到希格斯粒子', 'Higgs found'], text: ['2012 年 7 月 4 日，ATLAS 和 CMS 兩個偵測器一起宣布：找到一個新粒子，就是大家找了很久的希格斯粒子。', 'On 4 July 2012 the ATLAS and CMS detectors announced together that they had found a new particle: the long-sought Higgs boson.'], how: ['找到希格斯', 'Find the Higgs'] },
  };
  const REC_ORDER = ['fission', 'rods', 'sun', 'cp1', 'banana', 'ring', 'higgs'];
  const LEVEL_REC = { shoot: 'fission', chain: 'rods', peak: 'sun', cp1: 'cp1' };
  const DET = {
    atlas: { name: 'ATLAS', col: '#ff9f45', text: ['什麼都看的大偵測器。和 CMS 一起找到了希格斯粒子。', 'A detector that looks at everything. Together with CMS it found the Higgs boson.'] },
    cms: { name: 'CMS', col: '#ff6b7d', text: ['另一個什麼都看的大偵測器。兩個不一樣的偵測器都看到，才確定不是看錯。', 'The other detector that looks at everything. When two different detectors both see it, you know it is not a mistake.'] },
    alice: { name: 'ALICE', col: '#b48cff', text: ['專門看<b>鉛原子核</b>對撞，煮出宇宙剛誕生時的<b>「粒子濃湯」</b>。', 'It watches <b>lead nuclei</b> crash together, cooking up the <b>“particle soup”</b> from just after the Universe began.'] },
    lhcb: { name: 'LHCb', col: '#5be2a0', text: ['專門研究<b>物質和反物質</b>為什麼不一樣。碎片大多往同一邊飛，所以它長得像一個長長的漏斗。', 'It studies why <b>matter and antimatter</b> are different. Most of the pieces fly off to one side, so it is shaped like a long funnel.'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-reactor-records', []); records = Array.isArray(records) ? records.filter((k) => REC[k]) : [];
  let cleared = load('kidsci-reactor-levels', []); cleared = Array.isArray(cleared) ? cleared.filter((i) => Number.isInteger(i) && M.LEVELS[i]) : [];
  let best = load('kidsci-reactor-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let ringDone = load('kidsci-reactor-ring', {}); if (typeof ringDone !== 'object' || !ringDone || Array.isArray(ringDone)) ringDone = {};
  if (!Array.isArray(ringDone.dets)) ringDone.dets = [];
  let seedN = Math.floor(Math.random() * 1e6);
  const rc = { lv: 0, s: M.startCore(0, seedN), stage: 'ready', demo: false, auto: false, tries: 1, fails: 0, acc: 0, hold: 0, drag: null, aim: 0, aimPt: null, demoT: 0, endT: 0, hist: [], histT: 0, fresh: null, showRec: null, stars: 0, last: null, tick: 0 };
  const rg = { r: M.startRing(), stage: 'ready', higgsNow: false, auto: false, autoT: 0, ev: null, note: '', noteT: 0, higgsTries: 0, dumps: 0, flash: 0 };
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); rc.fresh = id; save('kidsci-reactor-records', records);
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
  const VIEW = { core: { x0: -348, x1: 342, y0: -262, y1: 202 }, ring: { x0: -300, x1: 300, y0: -258, y1: 252 } };
  const view = { ...VIEW.core };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wy = (py) => (py - cam.oy) / cam.s;
  function toWorld(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; }
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, VIEW[tab]); fit();
  }
  function world() { const j = shake > 0 ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const fs = () => clamp(0.55 + cam.s * 0.5, 0.74, 1);   // 小螢幕：字小一點，才不會擠在一起
  const narrow = () => cw < 520;
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    screen(); size *= fs();
    ctx.font = `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(sx(x), lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, sy(y));
    ctx.fillStyle = color; ctx.fillText(text, px, sy(y));
    world();
  }
  function floatText(text, x, y, cls = '') {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span'); if (cls) el.className = cls;
    el.textContent = text; el.style.left = `${clamp(sx(x), 80, cw - 80)}px`; el.style.top = `${clamp(sy(y), 70, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  const STARS = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(0.6, 1.6), w: rnd(6.28) }));
  function sky(top, mid, low) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
  }
  function stars(alpha) {
    screen();
    for (const s of STARS) { ctx.globalAlpha = alpha * (0.45 + 0.55 * Math.abs(Math.sin(time * 1.3 + s.w))); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * cw, s.y * ch, s.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; world();
  }

  // ---------- 粒子：閃光、碎片、蒸氣、彩帶 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 700) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'steam') { p.vy -= 20 * dt; p.vx *= 1 - dt * 0.8; p.r += dt * 18; }
      else if (p.kind === 'frag') { p.vx *= 1 - dt * 1.6; p.vy *= 1 - dt * 1.6; }
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vy += 160 * dt; }
      else if (p.kind === 'ring') p.r += dt * 90;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'steam') { ctx.fillStyle = `rgba(236,242,250,${0.55 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'frag') { ctx.fillStyle = p.col; ctx.globalAlpha = Math.min(1, a * 1.6); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (p.kind === 'ring') { ctx.strokeStyle = `rgba(255,236,150,${0.9 * a})`; ctx.lineWidth = 3 * a + 0.5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'glow') { const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); g.addColorStop(0, `rgba(255,250,210,${a})`); g.addColorStop(0.4, `rgba(255,190,80,${0.6 * a})`); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col || `rgba(255,230,120,${a})`; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y, n = 70) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function steamPuff(x, y, n = 6) { for (let i = 0; i < n; i++) puff(x + rnd(-4, 4), y, rnd(-26, 26), rnd(-110, -60), 'steam', rnd(5, 9), rnd(0.8, 1.5)); }

  // ---------- 玩法一：原子能量屋 ----------
  const DT = 1 / 60;
  const lvNow = () => M.level(rc.lv);
  const isShoot = () => lvNow().kind === 'shoot';
  const BUILD = [[104, 34, 78], [142, 44, 118], [190, 36, 92], [230, 48, 140], [282, 30, 84], [314, 26, 110]];
  let turb = 0, hissT = 0, tickN = 0;
  function newSeed() { seedN = (seedN * 1103515245 + 12345) % 2147483647; return seedN; }
  function resetCore() {
    rc.s = M.startCore(rc.lv, newSeed());
    Object.assign(rc, { stage: 'ready', demo: false, auto: false, acc: 0, hold: 0, drag: null, demoT: 0, endT: 0, hist: [], histT: 0, stars: 0, aimPt: null, aim: 0 });
    parts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || rc.stage === 'play' || !M.LEVELS[i]) return;
    ac(); rc.lv = i; rc.tries = 1; rc.fails = 0; rc.showRec = null; resetCore(); pop(560, 0.1); renderPanel();
  }
  function startCore(demo = false) {
    if (rc.stage === 'play') return;
    ac(); if (rc.stage !== 'ready') resetCore();
    rc.demo = !!demo; rc.stage = 'play'; rc.showRec = null; rc.fresh = null;
    tone('sine', 300, 700, 0.35, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (rc.stage === 'play') return; rc.tries++; resetCore(); startCore(); }
  function demo() { if (rc.stage === 'play') return; resetCore(); startCore(true); }
  /** 第 1 關：朝世界座標 (x, y) 發射中子。 */
  function fireAt(x, y) {
    if (rc.stage === 'ready') startCore();
    if (rc.stage !== 'play' || !isShoot()) return false;
    const ok = M.fire(rc.s, x, y);
    if (ok) { rc.aim = Math.atan2(y - M.GUN.y, x - M.GUN.x); tone('triangle', 900, 300, 0.18, 0.12); burst('highpass', 3000, 1500, 0.12, 0.08); renderPanel(); }
    return ok;
  }
  function fireAim() { return fireAt(M.GUN.x + Math.cos(rc.aim) * 300, M.GUN.y + Math.sin(rc.aim) * 300); }
  function setRod(v) { if (rc.stage !== 'play' || isShoot() || rc.demo) return; rc.s.rodTo = clamp(v, 0, 1); }
  function finishCore(r) {
    const lv = lvNow(); stopRoar();
    rc.endT = 0; rc.drag = null; rc.hold = 0;
    if (r === 'ok') {
      rc.stage = 'win';
      rc.stars = M.stars(rc.s);
      confetti(200, -60); ding(); setTimeout(() => ding(), 260);
      floatText(lv.kind === 'shoot' ? T('撞開了！', 'Split!') : lv.id === 'cp1' ? T('安全停下來！', 'Safely stopped!') : T('城市亮了！', 'City lit!'), 0, -120);
      if (!rc.demo) {
        if (!cleared.includes(rc.lv)) { cleared.push(rc.lv); save('kidsci-reactor-levels', cleared); }
        if ((best[lv.id] || 0) < rc.stars) { best[lv.id] = rc.stars; save('kidsci-reactor-stars', best); }
        unlock(LEVEL_REC[lv.id]);
      }
    } else {
      rc.stage = 'fail'; rc.fails++;
      if (r === 'scram') { steamPuff(102, -212, 26); burst('highpass', 2600, 900, 1.4, 0.32); tone('sine', 660, 660, 0.18, 0.08); tone('sine', 520, 520, 0.22, 0.08, 0.25); if (!reduce) shake = 0.35; }
      else if (r === 'dark') { tone('sine', 400, 120, 0.8, 0.14); }
      else { tone('sine', 300, 180, 0.4, 0.12); }
      if (!rc.demo) unlock('banana');
    }
    renderPanel();
  }
  function onEvents() {
    const s = rc.s, shoot = isShoot();
    for (const e of s.events) {
      if (e.type === 'fission') {
        const big = shoot ? 1 : 0.55;
        puff(e.x, e.y, 0, 0, 'glow', e.r * (shoot ? 3.2 : 2.2), shoot ? 0.6 : 0.35);
        if (parts.length < 520 || shoot) {
          const a = rnd(6.28);
          for (const d of [0, Math.PI]) puff(e.x, e.y, Math.cos(a + d) * 90 * big, Math.sin(a + d) * 90 * big, 'frag', e.r * 0.55, shoot ? 1.1 : 0.45, d ? '#7fd36a' : '#c3e86a');
          if (shoot) { puff(e.x, e.y, 0, 0, 'ring', e.r, 0.7); for (let i = 0; i < 12; i++) { const b = rnd(6.28); puff(e.x, e.y, Math.cos(b) * rnd(40, 120), Math.sin(b) * rnd(40, 120), 'spark', rnd(1.5, 3), rnd(0.4, 0.8), '#ffb347'); } }
        }
        if (shoot) { pop(rnd(380, 520), 0.18); burst('lowpass', 900, 120, 0.35, 0.22); floatText(T(`+${e.k} 顆中子`, `+${e.k} neutrons`), e.x, e.y - 34, 'small'); }
        else if (tickN < 3) { tickN++; tone('square', rnd(1500, 2300), 700, 0.025, 0.035); }
      }
    }
    s.events.length = 0;
  }
  function stepCoreGame(dt) {
    stepParts(dt);
    const s = rc.s, lv = lvNow();
    tickN = 0;
    if (rc.stage === 'play') {
      // 按住 ⬆⬇ 或鍵盤：控制棒慢慢移動
      if (rc.hold && !rc.demo) s.rodTo = clamp(s.rodTo + rc.hold * 0.55 * dt, 0, 1);
      rc.acc += dt;
      while (rc.acc >= DT && rc.stage === 'play') {
        rc.acc -= DT;
        let inp = { rod: s.rodTo };
        if (rc.demo || rc.auto) {
          const a = M.autopilot(s);
          if (lv.kind === 'shoot') { rc.demoT -= DT; if (a && a.fire && rc.demoT <= 0) { M.fire(s, a.fire[0], a.fire[1]); rc.aim = Math.atan2(a.fire[1] - M.GUN.y, a.fire[0] - M.GUN.x); rc.demoT = 0.7; tone('triangle', 900, 300, 0.18, 0.1); } }
          else if (a) inp = a;
        }
        M.step(s, inp, DT);
        onEvents();
        if (s.result) { finishCore(s.result); break; }
      }
      if (lv.kind === 'rod') {
        setRoar(0.04 + clamp(s.T, 0, 120) / 100 * 0.16, 110 + s.T * 3);
        if (s.over > 0.12) { hissT -= dt; if (hissT <= 0) { hissT = 0.5 - s.over * 0.3; steamPuff(102, -212, 3 + Math.round(s.over * 6)); burst('highpass', 3400, 2400, 0.3, 0.04 + s.over * 0.1); } }
      }
    } else if (rc.stage !== 'ready') {
      rc.endT += dt;
      // 結束後：中子慢慢散掉；自動停機時控制棒全部掉下去
      if (rc.s.result === 'scram') s.rod = Math.min(1, s.rod + dt * 2.4);
      if (rc.s.result !== 'ok' || lv.kind === 'rod') {
        for (const n of s.neutrons) { n.x += n.vx * dt; n.y += n.vy * dt; }
        if (s.neutrons.length) s.neutrons.splice(0, Math.max(1, Math.ceil(s.neutrons.length * dt * 3)));
      }
      s.T += ((s.result === 'ok' && lv.id !== 'cp1' ? s.T : 0) - s.T) * Math.min(1, dt * 0.8);
      if (rc.stage === 'win' && lv.id !== 'cp1' && Math.random() < dt * 3) confetti(rnd(110, 320), rnd(-120, 0), 8);
    }
    turb += dt * (isShoot() ? s.splits * 0.8 : clamp(s.T, 0, 130) * 0.12);
    rc.histT += dt;
    if (rc.histT > 0.1) { rc.histT = 0; rc.hist.push(s.T); if (rc.hist.length > 130) rc.hist.shift(); }
    updateCore();
  }

  // ----- 畫原子能量屋 -----
  function atomBall(x, y, r, alpha = 1, face = false) {
    ctx.globalAlpha = alpha;
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, '#f4ffb8'); g.addColorStop(0.45, '#a8e05a'); g.addColorStop(1, '#3f8a3a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(20,60,20,.6)'; ctx.lineWidth = 1.2; ctx.stroke();
    // 小顆粒：質子和中子擠在一起
    ctx.fillStyle = 'rgba(40,110,40,.35)';
    for (const [dx, dy] of [[-0.35, 0.1], [0.3, -0.2], [0.05, 0.42], [0.38, 0.3], [-0.2, -0.38]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, r * 0.16, 0, 7); ctx.fill(); }
    if (face) {
      ctx.fillStyle = '#1c3a1a'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(x + d * r * 0.3, y - r * 0.08, r * 0.1, 0, 7); ctx.fill(); }
      ctx.strokeStyle = '#1c3a1a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y + r * 0.12, r * 0.25, 0.2, Math.PI - 0.2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function neutronDot(n) {
    const len = 0.05;
    ctx.strokeStyle = n.kind === 'gun' ? 'rgba(200,180,255,.7)' : 'rgba(170,220,255,.55)'; ctx.lineWidth = n.kind === 'gun' ? 4 : 2.4;
    ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(n.x - n.vx * len, n.y - n.vy * len); ctx.stroke();
    ctx.fillStyle = n.kind === 'gun' ? '#efe6ff' : '#eaf6ff'; ctx.beginPath(); ctx.arc(n.x, n.y, n.kind === 'gun' ? 5 : 3.2, 0, 7); ctx.fill();
  }
  function drawRods(s, cp) {
    const { x0, x1, y0, y1 } = M.CORE, rb = M.rodBottom(s);
    ctx.save(); ctx.beginPath(); ctx.rect(x0 - 4, y0 - 48, x1 - x0 + 8, y1 - y0 + 50); ctx.clip();
    for (const rx of M.ROD_X) {
      const w = M.ROD_W;
      const g = ctx.createLinearGradient(rx - w / 2, 0, rx + w / 2, 0);
      if (cp) { g.addColorStop(0, '#7a5a34'); g.addColorStop(0.5, '#b78a52'); g.addColorStop(1, '#6a4c2a'); }
      else { g.addColorStop(0, '#3b414b'); g.addColorStop(0.5, '#7d8694'); g.addColorStop(1, '#353a43'); }
      ctx.fillStyle = g; ctx.fillRect(rx - w / 2, y0 - 48, w, rb - y0 + 48);
      if (cp) { ctx.fillStyle = '#d9dee6'; ctx.fillRect(rx - w / 2, rb - 70, w, 62); }   // 鎘片
      ctx.fillStyle = '#ffd34d'; ctx.fillRect(rx - w / 2, rb - 6, w, 6);
      ctx.fillStyle = '#2a2e35'; for (let k = 0; k < 3; k++) ctx.fillRect(rx - w / 2 + k * 4 + 1, rb - 6, 2, 6);
    }
    ctx.restore();
    // 上面的驅動機構
    ctx.fillStyle = '#2b313c'; ctx.beginPath(); ctx.roundRect(x0 - 14, y0 - 64, x1 - x0 + 28, 34, 8); ctx.fill();
    ctx.fillStyle = '#ffcf4a'; for (let x = x0 - 6; x < x1 + 6; x += 26) { ctx.save(); ctx.beginPath(); ctx.rect(x0 - 14, y0 - 36, x1 - x0 + 28, 6); ctx.clip(); ctx.beginPath(); ctx.moveTo(x, y0 - 30); ctx.lineTo(x + 12, y0 - 36); ctx.lineTo(x + 22, y0 - 36); ctx.lineTo(x + 10, y0 - 30); ctx.fill(); ctx.restore(); }
    for (const rx of M.ROD_X) { ctx.fillStyle = '#4a5260'; ctx.beginPath(); ctx.arc(rx, y0 - 48, 9, 0, 7); ctx.fill(); ctx.fillStyle = s.rod > s.rodTo + 0.01 || s.rod < s.rodTo - 0.01 ? '#7dffa6' : '#8b94a3'; ctx.beginPath(); ctx.arc(rx, y0 - 48, 3.5, 0, 7); ctx.fill(); }
    // 左邊的把手：拖這裡（整個畫面都可以拖）
    const kx = -330;
    ctx.fillStyle = '#121a28'; ctx.beginPath(); ctx.roundRect(kx - 5, y0, 10, y1 - y0, 5); ctx.fill();
    ctx.fillStyle = '#ffd34d55'; ctx.fillRect(kx - 3, y0, 6, rb - y0);
    const ky = rb, act = rc.drag || rc.hold;
    ctx.fillStyle = act ? '#ffe27a' : '#ffcf4a'; ctx.strokeStyle = '#7a5a0a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(kx, ky, 15, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5a3d06'; ctx.beginPath(); ctx.moveTo(kx, ky - 10); ctx.lineTo(kx - 6, ky - 3); ctx.lineTo(kx + 6, ky - 3); ctx.fill(); ctx.beginPath(); ctx.moveTo(kx, ky + 10); ctx.lineTo(kx - 6, ky + 3); ctx.lineTo(kx + 6, ky + 3); ctx.fill();
    // 目標深度（還沒推到的地方）
    if (Math.abs(s.rodTo - s.rod) > 0.02 && rc.stage === 'play') { const ty = M.CORE.y0 + s.rodTo * M.ROD_LEN; ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(255,211,77,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(kx + 16, ty); ctx.lineTo(M.CORE.x0 - 4, ty); ctx.stroke(); ctx.setLineDash([]); }
  }
  function drawMeter(s, lv) {
    const x = 64, w = 24, top = M.CORE.y0, bot = M.CORE.y1, H = bot - top;
    const yv = (v) => bot - clamp(v, 0, 110) / 110 * H;
    ctx.fillStyle = '#0b1220'; ctx.beginPath(); ctx.roundRect(x - 4, top - 4, w + 8, H + 8, 8); ctx.fill();
    const b = M.band(lv, rc.s.litT);
    ctx.fillStyle = 'rgba(255,80,70,.28)'; ctx.fillRect(x, yv(110), w, yv(lv.red) - yv(110));
    ctx.fillStyle = 'rgba(90,230,140,.32)'; ctx.fillRect(x, yv(b.hi), w, yv(b.lo) - yv(b.hi));
    const v = clamp(s.T, 0, 110), inBand = s.T >= b.lo && s.T <= b.hi;
    const g = ctx.createLinearGradient(0, bot, 0, top); g.addColorStop(0, '#ffb04d'); g.addColorStop(0.7, '#ff7a3d'); g.addColorStop(1, '#ff4d4d');
    ctx.fillStyle = inBand ? '#5be28a' : g; ctx.fillRect(x + 5, yv(v), w - 10, bot - yv(v));
    ctx.strokeStyle = '#ff6b5a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 4, yv(lv.red)); ctx.lineTo(x + w + 4, yv(lv.red)); ctx.stroke();
    ctx.strokeStyle = '#6dff9c'; ctx.lineWidth = 1.5; ctx.strokeRect(x, yv(b.hi), w, yv(b.lo) - yv(b.hi));
    label(`${Math.round(s.T)}`, x + w / 2, top - 16, { size: 14, color: inBand ? '#7dffa6' : s.T > lv.red ? '#ff8f80' : '#fff' });
    label(T('🔥 熱', '🔥 Heat'), x + w / 2, bot + 16, { size: 12, color: '#ffd9a8' });
  }
  function drawCity(s, lv) {
    const ground = M.CORE.y1;
    let litK;
    if (lv.kind === 'shoot') litK = s.splits / lv.need;
    else litK = clamp(rc.s.prog / lv.hold, 0, 1);
    const b = lv.kind === 'rod' ? M.band(lv, s.litT) : null;
    const dim = lv.kind === 'rod' && s.lit && s.T < b.lo - 6 ? 0.35 + 0.35 * Math.abs(Math.sin(time * 9)) : 1;
    const dead = rc.stage === 'fail' && (s.result === 'dark' || s.result === 'scram');
    const winLit = rc.stage === 'win';
    BUILD.forEach(([x, w, h], i) => {
      const on = winLit || (!dead && litK * BUILD.length > i + 0.001);
      ctx.fillStyle = on ? '#2c3c63' : '#1a2238'; ctx.fillRect(x, ground - h, w, h);
      ctx.fillStyle = on ? '#3b5080' : '#222c46'; ctx.fillRect(x, ground - h, w, 5);
      for (let yy = ground - h + 12; yy < ground - 8; yy += 15) for (let xx = x + 5; xx < x + w - 6; xx += 10) {
        const k = ((xx * 7 + yy * 13) % 10) / 10;
        if (on && k < 0.85) { ctx.fillStyle = `rgba(255,${210 + k * 30},${100 + k * 60},${dim})`; ctx.shadowColor = '#ffcf6b'; ctx.shadowBlur = 6 * dim; }
        else { ctx.fillStyle = '#10182a'; ctx.shadowBlur = 0; }
        ctx.fillRect(xx, yy, 6, 8);
      }
      ctx.shadowBlur = 0;
    });
    // 電線
    ctx.strokeStyle = litK > 0 && !dead ? 'rgba(255,214,107,.8)' : '#4a5468'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(232, -148); ctx.quadraticCurveTo(262, -60, 252, ground - 140); ctx.stroke();
  }
  function drawPlant(s, lv) {
    const { x1, y0 } = M.CORE;
    // 蒸氣管
    ctx.strokeStyle = '#7d8694'; ctx.lineWidth = 9; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x1 + 14, -178); ctx.lineTo(140, -178); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1 + 14, -181); ctx.lineTo(138, -181); ctx.stroke();
    // 安全閥
    const vOn = s.over > 0.12 || (rc.stage === 'fail' && s.result === 'scram' && rc.endT < 1.4);
    ctx.fillStyle = '#7d8694'; ctx.fillRect(98, -196, 8, 16);
    ctx.fillStyle = vOn ? '#ff7a62' : '#c84a3a'; ctx.beginPath(); ctx.roundRect(94, -210, 16, 16, 4); ctx.fill();
    if (!narrow()) label(T('安全閥', 'Valve'), 102, -224, { size: 11, color: '#c6d3e0' });
    // 渦輪
    const tx = 168, ty = -170;
    ctx.fillStyle = '#4c5666'; ctx.beginPath(); ctx.arc(tx, ty, 30, 0, 7); ctx.fill();
    ctx.fillStyle = '#1b2230'; ctx.beginPath(); ctx.arc(tx, ty, 24, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(turb);
    ctx.fillStyle = '#b8c4d4'; for (let k = 0; k < 6; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.ellipse(11, 0, 11, 4, 0.4, 0, 7); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(tx, ty, 4, 0, 7); ctx.fill();
    // 發電機
    ctx.fillStyle = '#3a4a6a'; ctx.beginPath(); ctx.roundRect(206, -192, 50, 44, 8); ctx.fill();
    ctx.strokeStyle = '#8b94a3'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(198, ty); ctx.lineTo(206, ty); ctx.stroke();
    const glow = clamp(lv.kind === 'shoot' ? s.splits / lv.need : s.T / 60, 0, 1);
    label('⚡', 231, -170, { size: 20, color: `rgba(255,214,107,${0.35 + 0.65 * glow})` });
    // 壓力表
    const gx = 300, gy = -170, r = 24;
    ctx.fillStyle = '#e8edf2'; ctx.beginPath(); ctx.arc(gx, gy, r, 0, 7); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#5be28a'; ctx.beginPath(); ctx.arc(gx, gy, r - 6, Math.PI * 0.8, Math.PI * 1.55); ctx.stroke();
    ctx.strokeStyle = '#ffc34d'; ctx.beginPath(); ctx.arc(gx, gy, r - 6, Math.PI * 1.55, Math.PI * 1.95); ctx.stroke();
    ctx.strokeStyle = '#ff5a4a'; ctx.beginPath(); ctx.arc(gx, gy, r - 6, Math.PI * 1.95, Math.PI * 2.2); ctx.stroke();
    const p = lv.kind === 'rod' ? clamp(0.35 * clamp(s.T / lv.red, 0, 1.2) + 0.65 * s.over, 0, 1) : 0;
    const ang = Math.PI * 0.8 + p * Math.PI * 1.4 + (p > 0.8 && !reduce ? Math.sin(time * 40) * 0.04 : 0);
    ctx.strokeStyle = '#1d2433'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(ang) * (r - 5), gy + Math.sin(ang) * (r - 5)); ctx.stroke();
    ctx.fillStyle = '#1d2433'; ctx.beginPath(); ctx.arc(gx, gy, 3, 0, 7); ctx.fill();
    label(T('蒸氣壓力', 'Steam'), gx, gy + 36, { size: 11, color: '#c6d3e0' });
    label(T('渦輪', 'Turbine'), tx, ty + 42, { size: 11, color: '#c6d3e0' });
  }
  function drawCP1(s, lv) {
    // 芝加哥大學的壁球場：陽台上的科學家、記錄器、點不亮的小燈泡
    const ground = M.CORE.y1;
    ctx.fillStyle = '#3a2a20'; ctx.fillRect(96, -14, 244, 10);
    ctx.fillStyle = '#5a4030'; for (let x = 100; x < 340; x += 14) ctx.fillRect(x, -4, 4, 30);
    ctx.fillStyle = '#5a4030'; ctx.fillRect(96, 26, 244, 6);
    for (const [x, c] of [[130, '#1e2433'], [170, '#2a2f3d'], [210, '#22293a'], [250, '#1e2433'], [292, '#2a2f3d']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, -32, 9, 0, 7); ctx.fill(); ctx.beginPath(); ctx.roundRect(x - 11, -22, 22, 10, 4); ctx.fill(); }
    // 記錄器：紙上畫出「熱」的曲線
    const rx = 112, ry = -196, rw = 200, rh = 92;
    ctx.fillStyle = '#2a2018'; ctx.beginPath(); ctx.roundRect(rx - 8, ry - 8, rw + 16, rh + 16, 10); ctx.fill();
    ctx.fillStyle = '#f3ead2'; ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeStyle = 'rgba(120,90,60,.25)'; ctx.lineWidth = 1; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(rx, ry + k * rh / 5); ctx.lineTo(rx + rw, ry + k * rh / 5); ctx.stroke(); }
    const yv = (v) => ry + rh - clamp(v, 0, 70) / 70 * rh;
    const b = M.band(lv, 0);
    ctx.fillStyle = 'rgba(60,180,100,.22)'; ctx.fillRect(rx, yv(b.hi), rw, yv(b.lo) - yv(b.hi));
    ctx.strokeStyle = 'rgba(220,60,50,.6)'; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(rx, yv(lv.red)); ctx.lineTo(rx + rw, yv(lv.red)); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#7a1f1a'; ctx.lineWidth = 2; ctx.beginPath();
    rc.hist.forEach((v, i) => { const x = rx + rw - (rc.hist.length - 1 - i) * (rw / 130); if (i) ctx.lineTo(x, yv(v)); else ctx.moveTo(x, yv(v)); }); ctx.stroke();
    if (!narrow()) label(T('📈 記錄器', '📈 Chart recorder'), rx + rw / 2, ry - 18, { size: 12, color: '#f3ead2' });
    // 小燈泡
    const bx = 296, by = 84;
    ctx.fillStyle = '#5a6272'; ctx.fillRect(bx - 7, by + 12, 14, 12);
    ctx.fillStyle = 'rgba(230,235,245,.35)'; ctx.beginPath(); ctx.arc(bx, by, 15, 0, 7); ctx.fill(); ctx.strokeStyle = '#aab3c2'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = '#8a6a3a'; ctx.beginPath(); ctx.moveTo(bx - 5, by + 8); ctx.lineTo(bx - 3, by - 2); ctx.lineTo(bx + 3, by - 2); ctx.lineTo(bx + 5, by + 8); ctx.stroke();
    label(T('半瓦點不亮', '½ W: too dim'), bx - 12, by + 40, { size: 11, color: '#e8d9bf' });
    ctx.fillStyle = '#2b1f18'; ctx.fillRect(96, ground - 8, 244, 8);
  }
  function drawCore() {
    const lv = lvNow(), s = rc.s, cp = lv.id === 'cp1', shoot = lv.kind === 'shoot';
    const { x0, x1, y0, y1 } = M.CORE;
    if (cp) {
      sky('#2d1f17', '#3a291f', '#1f160f');
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.5;
      for (let y = -262, r = 0; y < 210; y += 22, r++) { ctx.beginPath(); ctx.moveTo(-360, y); ctx.lineTo(360, y); ctx.stroke(); for (let x = -360 + (r % 2) * 24; x < 360; x += 48) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 22); ctx.stroke(); } }
    } else {
      sky('#081022', '#10204a', '#0a1430');
      stars(0.4);
      ctx.fillStyle = '#121a2c'; ctx.fillRect(-400, y1 + 8, 800, 100);
    }
    // 爐心外殼
    ctx.fillStyle = cp ? '#2b2b2e' : '#596374'; ctx.beginPath(); ctx.roundRect(x0 - 14, y0 - 14, x1 - x0 + 28, y1 - y0 + 28, 18); ctx.fill();
    if (cp) {
      ctx.fillStyle = '#1c1d20'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1.2;
      for (let y = y0, r = 0; y < y1; y += 20, r++) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); for (let x = x0 + (r % 2) * 22; x < x1; x += 44) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 20); ctx.stroke(); } }
    } else {
      const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#0e3f74'); g.addColorStop(1, '#072345');
      ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      const k = clamp((shoot ? s.splits / 6 : s.T / 90), 0, 1);
      const cg = ctx.createRadialGradient((x0 + x1) / 2, (y0 + y1) / 2, 10, (x0 + x1) / 2, (y0 + y1) / 2, 240);
      cg.addColorStop(0, `rgba(120,200,255,${0.55 * k})`); cg.addColorStop(1, 'rgba(60,140,255,0)');
      ctx.fillStyle = cg; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) { const yy = y0 + 30 + i * 58 + Math.sin(time * 1.4 + i) * 4; ctx.beginPath(); ctx.moveTo(x0, yy); for (let x = x0; x <= x1; x += 20) ctx.lineTo(x, yy + Math.sin(x * 0.04 + time * 2 + i) * 3); ctx.stroke(); }
    }
    // 中子源
    if (!shoot) { const pulse = 0.6 + 0.4 * Math.sin(time * 6); ctx.fillStyle = `rgba(200,160,255,${pulse})`; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, rr = k % 2 ? 3 : 8; ctx.lineTo(M.SRC.x + Math.cos(a) * rr, M.SRC.y + Math.sin(a) * rr); } ctx.fill(); }
    // 原子
    for (const a of s.atoms) {
      if (a.split) continue;
      if (a.cool > 0) { const k = 1 - a.cool / M.RECHARGE; ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(190,240,140,.45)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 7); ctx.stroke(); ctx.setLineDash([]); atomBall(a.x, a.y, a.r * k, k * 0.8); }
      else atomBall(a.x, a.y, a.r, 1, shoot);
    }
    for (const n of s.neutrons) neutronDot(n);
    drawParts();
    if (!shoot) drawRods(s, cp);
    else {
      // 中子槍
      const g = M.GUN, ang = rc.aim;
      if (rc.aimPt && rc.stage !== 'win') { ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(210,190,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.lineTo(rc.aimPt[0], rc.aimPt[1]); ctx.stroke(); ctx.setLineDash([]); }
      ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(ang);
      ctx.fillStyle = '#6b4fb8'; ctx.beginPath(); ctx.roundRect(-6, -9, 34, 18, 7); ctx.fill();
      ctx.fillStyle = '#b9a2ff'; ctx.fillRect(22, -6, 8, 12);
      ctx.restore();
      ctx.fillStyle = '#3a2b6e'; ctx.beginPath(); ctx.arc(g.x, g.y, 13, 0, 7); ctx.fill();
      for (let i = 0; i < lvNow().shots; i++) { ctx.fillStyle = i < s.shots ? '#efe6ff' : 'rgba(239,230,255,.18)'; ctx.beginPath(); ctx.arc(g.x - 8 + (i % 2) * 14, g.y + 30 + Math.floor(i / 2) * 13, 4.5, 0, 7); ctx.fill(); }
      label(T('中子槍', 'Neutron gun'), g.x + 8, g.y - 28, { size: 12, color: '#d9ccff' });
    }
    // 右邊：渦輪、城市（或 1942 年的壁球場）
    if (cp) drawCP1(s, lv); else { drawPlant(s, lv); drawCity(s, lv); }
    if (!shoot) drawMeter(s, lv);
    // 文字
    label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${rc.lv + 1} 關：`, `Level ${rc.lv + 1}: `)}${L(LEVEL_TEXT[lv.id][narrow() ? 'short' : 'name'])}`, 0, wy(18), { size: 15 });
    label(T(`第 ${rc.tries} 次`, `Try ${rc.tries}`), 0, wy(38), { size: 12.5, color: '#ffd9a8' });
    // 進度條：點亮城市
    const px0 = 110, px1 = 336, py = -88;
    const prog = shoot ? s.splits / lv.need : clamp(s.prog / lv.hold, 0, 1);
    if (!cp) {
      ctx.fillStyle = '#0b1220'; ctx.beginPath(); ctx.roundRect(px0, py - 7, px1 - px0, 14, 7); ctx.fill();
      ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.roundRect(px0, py - 7, Math.max(14, (px1 - px0) * prog), 14, 7); ctx.fill();
      label(shoot ? T(`撞開 ${s.splits} / ${lv.need} 顆`, `Split ${s.splits} / ${lv.need}`) : narrow() ? T(`🏙️ ${Math.floor(s.prog)} / ${lv.hold} 秒`, `🏙️ ${Math.floor(s.prog)} / ${lv.hold} s`) : T(`🏙️ 點亮城市 ${Math.floor(s.prog)} / ${lv.hold} 秒`, `🏙️ Light the city ${Math.floor(s.prog)} / ${lv.hold} s`), (px0 + px1) / 2 + 8, py + 20, { size: 12.5, color: '#fff3d6' });
    } else {
      label(s.done ? T('⬇ 鎘棒全部插回去！', '⬇ Rods all the way in!') : T(`⏱️ 自己撐 ${Math.floor(s.prog)} / ${lv.hold} 秒`, `⏱️ Keep going ${Math.floor(s.prog)} / ${lv.hold} s`), 214, -64, { size: 13, color: s.done ? '#7dffa6' : '#fff3d6' });
    }
    // 圖例
    if (!shoot) label(narrow() ? T(`● 鈾  • 中子 ×${s.neutrons.length}  ▮ ${cp ? '鎘棒' : '控制棒'}`, `● U  • n ×${s.neutrons.length}  ▮ rods`) : T(`● 鈾原子  • 中子 ×${s.neutrons.length}  ▮ ${cp ? '鎘棒' : '控制棒'}`, `● uranium  • neutrons ×${s.neutrons.length}  ▮ ${cp ? 'cadmium rods' : 'control rods'}`), (x0 + x1) / 2 - 10, y1 + 26, { size: 12, color: '#c6d3e0' });
    if (rc.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(shoot ? T('👆 點一顆鈾原子', '👆 Tap a uranium atom') : T('👆 往上拖，拉出控制棒', '👆 Drag up to pull out the rods'), (x0 + x1) / 2, 20, { size: 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (rc.stage === 'fail' && s.result === 'scram' && rc.endT < 3) label(T('🛑 自動停機', '🛑 Automatic shutdown'), (x0 + x1) / 2, 0, { size: 22, color: '#ffd0c8' });
    if (rc.stage === 'play' && lv.kind === 'rod' && s.over > 0.3) label(T('💨 安全閥噴氣！', '💨 Safety valve!'), 150, -240, { size: 13, color: '#ffd0c8' });
  }

  // ---------- 玩法二：超級甜甜圈跑道 ----------
  const RING_R = 182;
  const DET_ORDER = ['atlas', 'cms', 'alice', 'lhcb'];
  const nextDet = () => DET_ORDER.find((d) => !ringDone.dets.includes(d)) || 'atlas';
  function resetRing() {
    rg.r = M.startRing(); rg.stage = 'ready'; rg.ev = null; rg.note = ''; rg.noteT = 0; rg.flash = 0; rg.auto = false; parts.length = 0; stopRoar();
  }
  function startRing(auto = false) {
    if (rg.stage === 'accel') return;
    ac(); if (rg.stage !== 'ready') resetRing();
    rg.stage = 'accel'; rg.auto = !!auto; tone('sine', 200, 600, 0.4, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function boost() {
    if (rg.stage === 'ready') { startRing(); return; }
    if (rg.stage !== 'accel') return;
    ac();
    const res = M.boost(rg.r);
    if (res.got.length) {
      for (const k of res.got) { const b = rg.r[k]; tone('sawtooth', 300 + b.lv * 120, 600 + b.lv * 180, 0.25, 0.08); pop(700 + b.lv * 90, 0.1); const x = Math.cos(b.a) * RING_R, y = Math.sin(b.a) * RING_R; for (let i = 0; i < 12; i++) { const a = rnd(6.28); puff(x, y, Math.cos(a) * rnd(40, 120), Math.sin(a) * rnd(40, 120), 'spark', rnd(1.5, 3), rnd(0.3, 0.6), k === 'blue' ? '#8fd0ff' : '#ff9aa8'); } }
      floatText(T(`光速的 ${M.SPEEDS[Math.max(...res.got.map((k) => rg.r[k].lv))]}！`, `${M.SPEEDS[Math.max(...res.got.map((k) => rg.r[k].lv))]} of light speed!`), 0, -60);
      rg.note = 'good'; rg.noteT = 1.6;
      if (rg.r.phase === 'collide') toCollide();
    } else {
      tone('sine', 260, 150, 0.3, 0.12); rg.note = 'miss'; rg.noteT = 2.2;
      if (!reduce) shake = 0.15;
      if (rg.r.result === 'dump') dump();
    }
    renderPanel();
  }
  function dump() {
    rg.stage = 'dump'; rg.dumps++; stopRoar();
    boom(0.35); if (!reduce) shake = 0.4;
    unlock('banana');
    renderPanel();
  }
  function toCollide() {
    rg.stage = 'collide';
    if (!ringDone.accel) { ringDone.accel = true; save('kidsci-reactor-ring', ringDone); }
    rc.fresh = null; unlock('ring');
    ding(); setTimeout(() => ding(), 240); confetti(0, -40, 50);
    aimDet(nextDet());
  }
  function aimDet(id) {
    if (rg.stage !== 'collide' && rg.stage !== 'event') return;
    if (rg.stage === 'event') { rg.stage = 'collide'; rg.ev = null; Object.assign(view, VIEW.ring); }
    M.aim(rg.r, id); rg.note = 'aim'; rg.noteT = 2; pop(620, 0.08); renderPanel();
  }
  function collideNow() {
    if (rg.stage !== 'collide') return;
    ac();
    const res = M.collide(rg.r);
    if (res !== 'ok') { rg.note = res; rg.noteT = 2.2; tone('sine', 300, 200, 0.25, 0.1); renderPanel(); return; }
    const id = rg.r.target;
    boom(0.45); if (!reduce) shake = 0.3; rg.flash = 1;
    const higgsPossible = (id === 'atlas' || id === 'cms') && !rg.higgsNow;
    let higgs = false;
    if (higgsPossible) { rg.higgsTries++; higgs = Math.random() < M.higgsChance(rg.higgsTries); }
    rg.ev = makeEvent(id, higgs);
    rg.stage = 'event';
    if (!ringDone.dets.includes(id)) { ringDone.dets.push(id); save('kidsci-reactor-ring', ringDone); }
    renderPanel();
  }
  function makeEvent(id, higgs) {
    const tracks = [], n = id === 'alice' ? 80 : id === 'lhcb' ? 16 : 16;
    const cols = ['#8fe8ff', '#ff9ad5', '#b8ff8a', '#ffffff', '#ffd08a'];
    for (let i = 0; i < n; i++) {
      const ang = id === 'lhcb' ? rnd(-0.55, 0.55) : rnd(6.28);
      tracks.push({ ang, curv: (Math.random() < 0.5 ? -1 : 1) * rnd(0.002, 0.012), len: id === 'alice' ? rnd(60, 190) : rnd(90, 190), col: cols[i % cols.length] });
    }
    if (id !== 'alice') for (let i = 0; i < 2; i++) tracks.push({ ang: rnd(6.28), curv: rnd(-0.002, 0.002), len: 205, col: '#ff6b6b', muon: true });
    let photons = null;
    if (higgs) { const a = rnd(6.28); photons = [a, a + Math.PI + rnd(-0.5, 0.5)]; }
    return { id, t: 0, tracks, photons, found: [false, false], wrong: 0 };
  }
  function tapEvent(x, y) {
    const ev = rg.ev; if (!ev || !ev.photons || ev.t < 0.8 || (ev.found[0] && ev.found[1])) return;
    const r = Math.hypot(x, y); if (r < 20 || r > 215) return;
    const a = Math.atan2(y, x);
    const i = ev.photons.findIndex((p, k) => !ev.found[k] && Math.abs(M.wrapA(a - p)) < 0.24);
    if (i >= 0) {
      ev.found[i] = true; ding();
      for (let k = 0; k < 14; k++) { const b = rnd(6.28); puff(Math.cos(ev.photons[i]) * 108, Math.sin(ev.photons[i]) * 108, Math.cos(b) * rnd(30, 100), Math.sin(b) * rnd(30, 100), 'spark', rnd(1.5, 3), rnd(0.4, 0.8), '#ffe27a'); }
      if (ev.found[0] && ev.found[1]) higgsFound();
    } else { ev.wrong++; rg.note = 'curved'; rg.noteT = 2.6; tone('sine', 300, 200, 0.25, 0.1); }
    renderPanel();
  }
  function higgsFound() {
    rg.higgsNow = true;
    if (!ringDone.higgs) { ringDone.higgs = true; }
    save('kidsci-reactor-ring', ringDone);
    rc.fresh = null; unlock('higgs');
    confetti(0, -40, 90); boom(0.25); setTimeout(() => ding(), 200); setTimeout(() => ding(), 420);
    floatText(T('找到希格斯粒子！', 'Higgs found!'), 0, -120);
  }
  const ringMissionsDone = () => ringDone.accel && DET_ORDER.every((d) => ringDone.dets.includes(d)) && ringDone.higgs;
  function stepRingGame(dt) {
    stepParts(dt);
    rg.noteT = Math.max(0, rg.noteT - dt); rg.flash = Math.max(0, rg.flash - dt * 1.6);
    if (rg.stage === 'accel' || rg.stage === 'collide' || rg.stage === 'ready') {
      if (rg.stage !== 'ready') M.stepRing(rg.r, dt);
      const lvAvg = (rg.r.blue.lv + rg.r.red.lv) / 2;
      if (rg.stage !== 'ready') setRoar(0.05 + lvAvg * 0.025, 140 + lvAvg * 90); else stopRoar();
      if (rg.auto && rg.stage === 'accel') {
        rg.autoT -= dt;
        const can = ['blue', 'red'].some((k) => M.inRF(rg.r[k]) && rg.r[k].lv < M.TOP && rg.r[k].done <= 0);
        if (can && rg.autoT <= 0) { rg.autoT = 0.2; boost(); }
      } else if (rg.auto && rg.stage === 'collide') {
        if (M.collide({ ...rg.r, hits: 0 }) === 'ok') collideNow();
      }
    } else if (rg.stage === 'event') {
      rg.ev.t += dt; stopRoar();
      if (rg.auto && rg.ev.t > 1.2) {
        if (rg.ev.photons && !(rg.ev.found[0] && rg.ev.found[1])) { const k = rg.ev.found[0] ? 1 : 0; tapEvent(Math.cos(rg.ev.photons[k]) * 80, Math.sin(rg.ev.photons[k]) * 80); }
        else if (rg.ev.t > 2) { const nd = DET_ORDER.find((d) => !ringDone.dets.includes(d)); if (nd) aimDet(nd); else if (!ringDone.higgs) aimDet('atlas'); else rg.auto = false; }
      }
    } else stopRoar();
    updateRing();
  }
  function drawBunch(b, dir, col, glow) {
    const a = b.a, trail = 0.12 + b.lv * 0.07;
    for (let k = 0; k < 10; k++) {
      const a0 = a - dir * trail * (k / 10), a1 = a - dir * trail * ((k + 1) / 10);
      ctx.strokeStyle = col.replace('A', String(0.8 * (1 - k / 10))); ctx.lineWidth = 7 - k * 0.5;
      ctx.beginPath(); ctx.arc(0, 0, RING_R, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
    }
    const x = Math.cos(a) * RING_R, y = Math.sin(a) * RING_R;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 16); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, glow); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fill();
  }
  function drawRing() {
    const r = rg.r;
    // 地面：瑞士和法國交界（變暗表示在地底下）
    sky('#3d6b3a', '#4f7d44', '#5c8a4e');
    ctx.fillStyle = '#2f5a2f'; ctx.beginPath(); ctx.moveTo(-320, -260); ctx.lineTo(-320, 60); for (let x = -320; x < 0; x += 30) ctx.lineTo(x, -40 - (x + 320) * 0.7 + Math.sin(x * 0.08) * 16); ctx.lineTo(0, -260); ctx.fill();
    ctx.fillStyle = '#4a8fc9'; ctx.beginPath(); ctx.ellipse(250, 230, 160, 54, -0.25, 0, 7); ctx.fill();
    ctx.fillStyle = '#d8c9a8'; for (const [x, y] of [[-40, 250], [60, 205], [120, 225], [-130, 140], [210, -150], [160, -60]]) { ctx.fillRect(x, y, 10, 8); ctx.fillRect(x + 14, y + 3, 8, 6); }
    screen(); ctx.fillStyle = 'rgba(4,8,22,.62)'; ctx.fillRect(0, 0, cw, ch); world();
    // 隧道
    ctx.strokeStyle = '#111c30'; ctx.lineWidth = 30; ctx.beginPath(); ctx.arc(0, 0, RING_R, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#2a3f62'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, RING_R, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(148,223,225,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, RING_R - 3, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, RING_R + 3, 0, 7); ctx.stroke();
    // 磁鐵：一格一格
    ctx.strokeStyle = 'rgba(80,140,220,.35)'; ctx.lineWidth = 2; for (let k = 0; k < 48; k++) { const a = k * Math.PI / 24; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (RING_R - 9), Math.sin(a) * (RING_R - 9)); ctx.lineTo(Math.cos(a) * (RING_R + 9), Math.sin(a) * (RING_R + 9)); ctx.stroke(); }
    // 加速站
    if (rg.stage !== 'collide') {
      const busy = ['blue', 'red'].some((k) => M.inRF(r[k]) && r[k].lv < M.TOP && r[k].done <= 0);
      const p = 0.45 + 0.35 * Math.sin(time * 6);
      ctx.strokeStyle = busy && rg.stage === 'accel' ? `rgba(120,255,160,${0.75 + 0.25 * Math.sin(time * 20)})` : `rgba(255,211,77,${p})`; ctx.lineWidth = 30;
      ctx.beginPath(); ctx.arc(0, 0, RING_R, M.RF - M.RF_W, M.RF + M.RF_W); ctx.stroke();
      label(T('⚡ 加速站', '⚡ Booster'), Math.cos(M.RF) * (RING_R + 40), Math.sin(M.RF) * (RING_R + 40) - 4, { size: 14, color: '#ffe08a' });
    }
    // 偵測器
    for (const d of M.DETECTORS) {
      const D = DET[d.id], x = Math.cos(d.ang) * RING_R, y = Math.sin(d.ang) * RING_R, tgt = rg.stage === 'collide' && r.target === d.id;
      if (tgt) {
        ctx.strokeStyle = 'rgba(110,255,160,.35)'; ctx.lineWidth = 30; ctx.beginPath(); ctx.arc(0, 0, RING_R, d.ang - M.HIT_W, d.ang + M.HIT_W); ctx.stroke();
        ctx.strokeStyle = `rgba(110,255,160,${0.5 + 0.5 * Math.sin(time * 6)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.stroke();
      }
      ctx.fillStyle = '#1b2333'; ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.fill();
      ctx.strokeStyle = D.col; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 22, 0, 7); ctx.stroke();
      ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.stroke();
      ctx.fillStyle = D.col; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
      const side = Math.abs(Math.cos(d.ang)) < 0.5;   // 上下的偵測器：名字寫在右邊，才不會壓到標題
      const lx = side ? x + 34 : Math.cos(d.ang) * (RING_R + 52), ly = side ? y : Math.sin(d.ang) * (RING_R + 46);
      label(`${ringDone.dets.includes(d.id) ? '⭐ ' : ''}${D.name}`, lx, ly, { size: 14, color: D.col, align: side ? 'left' : 'center' });
    }
    // 兩束質子
    if (rg.stage !== 'ready' && rg.stage !== 'dump') {
      drawBunch(r.blue, 1, 'rgba(110,190,255,A)', 'rgba(110,190,255,.9)');
      drawBunch(r.red, -1, 'rgba(255,120,140,A)', 'rgba(255,120,140,.9)');
    }
    drawParts();
    // 中間：速度和穩定度
    const sp = (b) => T(`光速的 ${M.SPEEDS[b.lv]}`, `${M.SPEEDS[b.lv]} of light`);
    const cy = (px) => wy(sy(0) + px * fs());   // 用螢幕上的距離排，小螢幕才不會疊在一起
    if (rg.stage === 'accel' || rg.stage === 'collide') {
      label(`🔵 ${sp(r.blue)}`, 0, cy(-52), { size: 16, color: '#bfe3ff' });
      label(`🔴 ${sp(r.red)}`, 0, cy(-28), { size: 16, color: '#ffc6cf' });
      if (rg.stage === 'accel') label('❤️'.repeat(M.MISS_MAX - r.miss) + '🤍'.repeat(r.miss), 0, cy(0), { size: 16 });
    }
    label(T(`❄️ ${M.COLD_K} K：比外太空還冷`, `❄️ ${M.COLD_K} K: colder than space`), 0, cy(34), { size: 12.5, color: '#cfe9f1' });
    label(T(`地底 ${M.DEPTH_M} 公尺・一圈 ${M.RING_KM} 公里`, `${M.DEPTH_M} m deep · ${M.RING_KM} km around`), 0, cy(54), { size: 12, color: '#c6d3e0' });
    label(T('🍩 超級甜甜圈跑道', '🍩 The super donut racetrack'), 0, wy(18), { size: 15 });
    if (rg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🚀 注入質子」', 'Press “🚀 Inject protons”'), 0, 100, { size: 17, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (rg.stage === 'dump') label(T('💫 光束跑歪了', '💫 The beam went off course'), 0, 0, { size: 20, color: '#ffd0c8' });
    if (rg.flash > 0) { screen(); ctx.fillStyle = `rgba(255,255,255,${rg.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); world(); }
  }
  function drawEvent() {
    const ev = rg.ev, D = DET[ev.id];
    sky('#04060e', '#070b18', '#04060e');
    // 偵測器的一層一層（從裡到外：追蹤、電磁、強子、緲子）
    const layers = [[18, 70, 'rgba(160,170,190,.10)'], [86, 122, 'rgba(90,220,140,.16)'], [126, 166, 'rgba(255,140,70,.14)'], [172, 212, 'rgba(110,150,255,.12)']];
    for (const [r0, r1, c] of layers) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, r1, 0, Math.PI * 2); ctx.moveTo(r0, 0); ctx.arc(0, 0, r0, 0, Math.PI * 2, true); ctx.fill(); }
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 172, Math.sin(a) * 172); ctx.lineTo(Math.cos(a) * 212, Math.sin(a) * 212); ctx.stroke(); }
    ctx.strokeStyle = D.col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 214, 0, 7); ctx.stroke();
    const grow = clamp(ev.t / 0.8, 0, 1);
    if (ev.id === 'alice') { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 70); g.addColorStop(0, `rgba(255,200,120,${0.9 - grow * 0.5})`); g.addColorStop(1, 'rgba(255,120,60,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 40 + grow * 40, 0, 7); ctx.fill(); }
    // 帶電的粒子在磁鐵裡會轉彎
    for (const tk of ev.tracks) {
      ctx.strokeStyle = tk.col; ctx.lineWidth = tk.muon ? 2.4 : 1.6; ctx.globalAlpha = 0.9;
      ctx.beginPath(); let x = 0, y = 0, a = tk.ang; ctx.moveTo(0, 0);
      const L2 = tk.len * grow;
      for (let d = 0; d < L2; d += 6) { a += tk.curv * 6; x += Math.cos(a) * 6; y += Math.sin(a) * 6; ctx.lineTo(x, y); }
      ctx.stroke(); ctx.globalAlpha = 1;
    }
    // 光子不帶電：直直的金色線，停在電磁層
    if (ev.photons) ev.photons.forEach((p, i) => {
      const len = 108 * grow, x = Math.cos(p) * len, y = Math.sin(p) * len;
      ctx.strokeStyle = ev.found[i] ? '#fff27a' : '#ffd34d'; ctx.lineWidth = ev.found[i] ? 5 : 3.2; ctx.setLineDash(ev.found[i] ? [] : [10, 5]);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
      if (grow >= 1) { ctx.fillStyle = ev.found[i] ? '#fff27a' : 'rgba(255,211,77,.8)'; ctx.save(); ctx.translate(Math.cos(p) * 104, Math.sin(p) * 104); ctx.rotate(p); ctx.fillRect(-6, -10, 16, 20); ctx.restore(); }
      if (ev.found[i]) label('γ', Math.cos(p) * 140, Math.sin(p) * 140, { size: 18, color: '#fff27a' });
    });
    drawParts();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, 7); ctx.fill();
    label(`${D.name}`, 0, wy(18), { size: 16, color: D.col });
    if (ev.photons && !(ev.found[0] && ev.found[1]) && ev.t > 0.8) { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('👆 點兩條直直的金色線', '👆 Tap the two straight gold lines'), 0, wy(ch - 22), { size: 15, color: `rgba(255,236,160,${0.6 + 0.4 * k})` }); }
    if (ev.photons && ev.found[0] && ev.found[1]) label(T('✨ 希格斯粒子 → 2 個光子', '✨ Higgs → 2 photons'), 0, wy(ch - 22), { size: 16, color: '#fff27a' });
    if (ev.id === 'alice' && ev.t > 0.8) label(T('🍲 粒子濃湯！', '🍲 Particle soup!'), 0, wy(ch - 22), { size: 16, color: '#ffd08a' });
    if (rg.flash > 0) { screen(); ctx.fillStyle = `rgba(255,255,255,${rg.flash * 0.9})`; ctx.fillRect(0, 0, cw, ch); world(); }
  }

  // ---------- 版面 ----------
  function coreTalk() {
    const lv = lvNow(), s = rc.s;
    if (rc.stage === 'ready') return L(READY[lv.id]);
    if (rc.stage === 'win') return rc.demo ? T('看到了嗎？<b>熱往上衝就往下推、熱往下掉就往上拉一點點</b>，讓它一直待在綠色區。<b>換你試試看！</b>', 'See? <b>Push down when the heat shoots up, pull up a little when it drops</b>, and keep it in the green zone. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (rc.stage === 'fail') return `${L(FAIL[s.result])} ${L(FIX[s.result])}${rc.fresh === 'banana' ? T(' 別難過，你拿到一張<b>香蕉卡</b>！', ' Never mind, you got a <b>banana card</b>!') : ''}`;
    if (rc.demo) return lv.kind === 'shoot' ? T('看隊長示範：等原子飄過來，<b>瞄準正中間</b>再發射。', 'Watch the Captain: wait for an atom to drift closer and <b>aim at its middle</b>.') : T('看隊長示範：盯著<b>熱</b>的柱子，<b>快到上面就推、快到下面就拉</b>。', 'Watch the Captain: keep an eye on the <b>heat</b> bar, <b>push when it nears the top, pull when it nears the bottom</b>.');
    if (lv.kind === 'shoot') {
      if (s.splits > 0 && s.splits < lv.need) return T(`撞開 ${s.splits} 顆了！每顆都放出<b>熱</b>和 <b>2、3 顆新中子</b>。原子離得遠，新中子大多飛走了。`, `${s.splits} split! Each one gives off <b>heat</b> and <b>2 or 3 new neutrons</b>. The atoms are far apart, so most new neutrons fly away.`);
      return T('<b>點一顆綠色的鈾原子</b>，中子槍就會朝那裡發射！', '<b>Tap a green uranium atom</b> and the neutron gun fires at it!');
    }
    const b = M.band(lv, s.litT);
    if (s.done) return T('撐夠了！像費米一樣，<b>把鎘棒全部插回去</b>（往下拖到底或按住 ⬇），讓反應安全停下來。', 'That is long enough! Like Fermi, <b>push the cadmium rods all the way in</b> (drag right down or hold ⬇) to stop it safely.');
    if (s.over > 0.3) return T('<b>壓力太高了！快把控制棒往下推！</b>安全閥在噴氣了。', '<b>The pressure is too high! Push the rods down!</b> The safety valve is letting off steam.');
    if (s.T > lv.red - 6 && s.P > s.T) return T('熱快到<b>紅線</b>了，<b>往下推</b>一點！', 'The heat is nearly at the <b>red line</b>. <b>Push down</b> a little!');
    if (s.lit && s.T < b.lo - 4) return T('熱掉下來了，城市的燈在閃！<b>往上拉一點點</b>。', 'The heat is falling and the city lights are flickering! <b>Pull up a little</b>.');
    if (!s.lit && s.rod > 0.7) return T('控制棒插太深，中子都被吸走了。<b>往上拖</b>，把它拉出來！', 'The rods are in too deep and soak up every neutron. <b>Drag up</b> to pull them out!');
    if (!s.lit) return s.P > s.T + 4 ? T('中子越來越多了！一變二、二變四……<b>熱</b>快進綠色區了。', 'More and more neutrons! One becomes two, two become four… the <b>heat</b> is almost in the green zone.') : T('連鎖反應開始了嗎？看中子有沒有變多。', 'Has the chain reaction started? Watch whether the neutrons multiply.');
    if (lv.peak && s.litT > 3 && s.litT < 14) return T('大家回家<b>開燈、煮飯</b>，綠色區往上移了！跟著它<b>拉高一點</b>。', 'People are home <b>switching on lights and cooking</b>, and the green zone is moving up! <b>Pull up a bit</b> to follow it.');
    if (lv.id === 'cp1') return T('<b>很好！</b>連鎖反應<b>自己撐住了</b>，記錄器的線平平的，不往上衝也不往下掉。', '<b>Great!</b> The chain reaction is <b>keeping itself going</b>. The line on the chart recorder stays level, neither shooting up nor dropping.');
    return T('<b>很好，就是這樣！</b>熱在綠色區，城市越來越亮。', '<b>Great, keep it there!</b> The heat is in the green zone and the city is getting brighter.');
  }
  function ringTalk() {
    const r = rg.r;
    if (rg.stage === 'ready') return T(`地底 ${M.DEPTH_M} 公尺有一個一圈 ${M.RING_KM} 公里的<b>超級甜甜圈</b>！兩束質子會往<b>相反方向</b>跑。每次經過<b>黃色的加速站</b>就按<b>⚡ 加速</b>，把它們推到接近光速！`, `${M.DEPTH_M} m underground there is a <b>super donut</b> ${M.RING_KM} km around! Two beams of protons race in <b>opposite directions</b>. Every time one passes the <b>yellow booster</b>, press <b>⚡ Boost</b> to push it close to the speed of light!`);
    if (rg.stage === 'dump') return T('<b>光束跑歪了！</b>沒有質子在加速站的時候亂按，力氣推到空氣，光束就晃歪了。控制室把它安全地倒進<b>吸收塊</b>。改進：<b>等藍點或紅點進了黃色區</b>再按。', '<b>The beam went off course!</b> Pressing when no protons were in the booster pushed on thin air and made the beam wobble, so the control room safely dumped it into the <b>beam stop</b>. Fix: <b>wait until a blue or red dot is in the yellow zone</b> before pressing.');
    if (rg.stage === 'accel') {
      if (rg.noteT > 0 && rg.note === 'miss') return T(`<b>按空了！</b>加速站裡沒有質子。還剩 ${M.MISS_MAX - r.miss} 次機會。`, `<b>Nothing there!</b> No protons in the booster. ${M.MISS_MAX - r.miss} chance${M.MISS_MAX - r.miss === 1 ? '' : 's'} left.`);
      if (rg.auto) return T('看隊長示範：<b>點進了黃色區才按</b>，不急。', 'Watch the Captain: <b>press only when a dot is in the yellow zone</b>. No rush.');
      if (Math.max(r.blue.lv, r.red.lv) >= 3) return T('越跑越快，時機越難抓！<b>看準了再按</b>。最後是光速的 <b>99.9999991%</b>！', 'The faster they go, the harder the timing! <b>Look carefully, then press</b>. The goal is <b>99.9999991%</b> of light speed!');
      return T('等<b>藍點或紅點進到黃色的加速站</b>（會變綠色），就按 <b>⚡ 加速</b>！', 'When a <b>blue or red dot enters the yellow booster</b> (it turns green), press <b>⚡ Boost</b>!');
    }
    if (rg.stage === 'collide') {
      const D = DET[r.target];
      if (rg.noteT > 0 && rg.note === 'early') return T(`<b>太早了！</b>兩束還沒到 ${D.name}。等它們都進了<b>綠色區</b>再按。`, `<b>Too early!</b> The beams have not reached ${D.name} yet. Wait until both are in the <b>green zone</b>.`);
      if (rg.noteT > 0 && rg.note === 'late') return T('<b>太晚了，錯過了！</b>它們已經擦身而過。再等下一圈。', '<b>Too late, they have passed!</b> Wait for the next lap.');
      if (!ringDone.dets.length) return T(`<b>兩束都到光速的 99.9999991% 了！</b>每秒繞 ${fmt(M.LAPS_PER_S)} 圈。控制室把它們對準 <b>${D.name}</b>，等藍點和紅點都進了<b>綠色區</b>，按 <b>💥 對撞</b>！`, `<b>Both beams are at 99.9999991% of light speed!</b> That is ${fmt(M.LAPS_PER_S)} laps every second. The control room has lined them up on <b>${D.name}</b>. When the blue and red dots are both in the <b>green zone</b>, press <b>💥 Collide</b>!`);
      return T(`對準 <b>${D.name}</b> 了。兩點都進<b>綠色區</b>就撞！`, `Lined up on <b>${D.name}</b>. Collide when both dots are in the <b>green zone</b>!`);
    }
    if (rg.stage === 'event') {
      const ev = rg.ev, D = DET[ev.id];
      if (ev.photons && ev.found[0] && ev.found[1]) return T('<b>找到希格斯粒子了！</b>它一出現就馬上變成別的粒子，例如<b>兩個光子</b>。光子不帶電，在磁鐵裡<b>直直走</b>。2012 年 7 月 4 日，ATLAS 和 CMS 就是這樣找到它的！', '<b>You found the Higgs boson!</b> It turns into other particles straight away, for example <b>two photons</b>. Photons have no electric charge, so they go <b>straight</b> through the magnets. That is how ATLAS and CMS found it, announced on 4 July 2012!');
      if (ev.photons && rg.noteT > 0 && rg.note === 'curved') return T('這條線是<b>彎的</b>，是帶電的粒子，被磁鐵拐彎了。光子不帶電，要找<b>直直的金色線</b>。', 'That line is <b>curved</b>, so it is a charged particle bent by the magnets. Photons have no charge: look for the <b>straight gold lines</b>.');
      if (ev.photons) return T('<b>碰！</b>好多碎片噴出來。彎彎的線是帶電的粒子；有兩條<b>直直的金色線</b>是光子……<b>點它們！</b>', '<b>Bang!</b> Pieces spray out everywhere. Curved lines are charged particles, but two <b>straight gold lines</b> are photons… <b>tap them!</b>');
      if (ev.id === 'atlas' || ev.id === 'cms') return T(`<b>碰！</b>${D.name}：${L(D.text)} 這次沒有希格斯粒子，它<b>非常非常少見</b>。再撞一次試試！`, `<b>Bang!</b> ${D.name}: ${L(D.text)} No Higgs this time: it is <b>very, very rare</b>. Collide again!`);
      return T(`<b>碰！</b>${D.name}：${L(D.text)}`, `<b>Bang!</b> ${D.name}: ${L(D.text)}`);
    }
    return '';
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('原子收集卡', 'Atom cards')}<span>${records.length} / ${REC_ORDER.length}</span></h3>
      <div class="row recs">${REC_ORDER.map((id) => { const R = REC[id], got = records.includes(id); return `<button type="button" data-rec="${id}" class="${got ? 'got' : 'locked'}${rc.fresh === id ? ' fresh' : ''}${rc.showRec === id ? ' on' : ''}" aria-pressed="${rc.showRec === id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.tag)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${rc.showRec ? `<p class="fact">${REC[rc.showRec].ico} ${records.includes(rc.showRec) ? L(REC[rc.showRec].text) : T(`還沒拿到。${L(REC[rc.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[rc.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starStr = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'core') {
      const lv = lvNow(), top = unlockedLevel(), st = rc.stage, s = rc.s, shoot = lv.kind === 'shoot';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">${shoot ? `🎯 ${T('開始發射中子！', 'Start firing!')}` : `▶ ${T('開始！', 'Start!')}`}</button>` : ''}
        ${st === 'play' && shoot ? `<button class="cta" id="fire" type="button" ${rc.demo ? 'disabled' : ''}>🎯 ${T(`發射中子（剩 ${s.shots} 顆）`, `Fire a neutron (${s.shots} left)`)}</button>
          <p class="keys">${T('點畫面上的原子最快！鍵盤：← → 瞄準、空白鍵發射', 'Tapping an atom is quickest! Keyboard: ← → to aim, Space to fire')}</p>` : ''}
        ${st === 'play' && !shoot ? `<div class="rodpad">
            <button class="pm hold" id="rup" type="button" ${rc.demo ? 'disabled' : ''}><span>⬆</span>${T('拉出', 'Pull out')}<small>${T('反應變快', 'Faster')}</small></button>
            <button class="pm hold" id="rdown" type="button" ${rc.demo ? 'disabled' : ''}><span>⬇</span>${lv.id === 'cp1' ? T('插入鎘棒', 'Push in') : T('插入', 'Push in')}<small>${T('反應變慢', 'Slower')}</small></button>
          </div>
          <p class="keys">${T('在畫面上往上、往下拖最快！鍵盤：↑ ↓', 'Dragging up and down on the picture is quickest! Keyboard: ↑ ↓')}</p>` : ''}
        ${st === 'win' ? `<div class="result"><div class="head"><span class="big">${LEVEL_TEXT[lv.id].ico}</span><h3>${rc.demo ? T('隊長示範完成', 'Demo complete') : T(`過關！`, 'Cleared!')}<small class="stars" aria-label="${T(`${rc.stars} 顆星`, `${rc.stars} stars`)}">${rc.demo ? '' : starStr(rc.stars)}</small></h3></div>
            ${rc.demo ? '' : `<p class="real">${shoot ? T(`用了 ${s.used} 顆中子（5 顆以內 3 顆星）`, `${s.used} neutrons used (5 or fewer for 3 stars)`) : T('安全閥沒噴氣、燈沒閃就有 3 顆星', 'No safety-valve steam and no flickering lights for 3 stars')}</p>`}</div>
          ${rc.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : rc.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[rc.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[rc.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一個玩法：超級甜甜圈跑道 →', 'Next: the super donut racetrack →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔧 ${T('改好了，再試一次', 'Fixed it, try again')}</button>${rc.fails >= 2 && !rc.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${st === 'play' && !shoot ? `<div class="meters"><div class="meter"><span>🔥 ${T('熱', 'Heat')}</span><b id="m-heat">${Math.round(s.T)}</b></div><div class="meter"><span>• ${T('中子', 'Neutrons')}</span><b id="m-n">${s.neutrons.length}</b></div></div>` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${rc.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><i class="st">${best[l.id] ? starStr(best[l.id]) : ''}</i></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startCore());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(rc.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('ring'));
      $('#fire')?.addEventListener('click', () => { const t = M.autopilot(rc.s); if (rc.aimPt || !t) fireAim(); else fireAt(t.fire[0], t.fire[1]); });
      bindHold($('#rup'), (on) => { rc.hold = on ? -1 : rc.hold === -1 ? 0 : rc.hold; });
      bindHold($('#rdown'), (on) => { rc.hold = on ? 1 : rc.hold === 1 ? 0 : rc.hold; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      coreKey = ''; updateCore();
    } else {
      const st = rg.stage, r = rg.r, ev = rg.ev;
      const allDone = ringMissionsDone();
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${ringTalk()}</p></div>
        ${st === 'ready' ? `<button class="cta" id="inject" type="button">🚀 ${T('注入質子，開始加速！', 'Inject protons and speed up!')}</button>` : ''}
        ${st === 'accel' ? `<button class="cta boost" id="boost" type="button" ${rg.auto ? 'disabled' : ''}>⚡ ${T('加速！', 'Boost!')}</button><p class="keys">${T('也可以點畫面，或按空白鍵', 'You can also tap the picture or press Space')}</p>` : ''}
        ${st === 'dump' ? `<button class="cta" id="inject" type="button">🔧 ${T('重新注入質子', 'Inject new protons')}</button>${rg.dumps >= 2 ? `<button class="ghost wide" id="rdemo" type="button">👀 ${T('看隊長示範加速', 'Watch the Captain speed up')}</button>` : ''}` : ''}
        ${st === 'collide' || st === 'event' ? `<div class="dets" role="group" aria-label="${T('四個偵測器', 'Four detectors')}">${DET_ORDER.map((id) => `<button type="button" data-det="${id}" aria-pressed="${r.target === id && st === 'collide'}" style="--c:${DET[id].col}"><b>${DET[id].name}</b><span>${ringDone.dets.includes(id) ? '⭐' : '☆'}</span></button>`).join('')}</div>` : ''}
        ${st === 'collide' ? `<button class="cta grab" id="smash" type="button" ${rg.auto ? 'disabled' : ''}>💥 ${T(`在 ${DET[r.target].name} 對撞！`, `Collide at ${DET[r.target].name}!`)}</button>` : ''}
        ${st === 'event' ? `<p class="detinfo"><b style="color:${DET[ev.id].col}">${DET[ev.id].name}</b>　${L(DET[ev.id].text)}</p>
          <button class="cta next" id="again" type="button">🔁 ${(ev.id === 'atlas' || ev.id === 'cms') && !rg.higgsNow ? T(`在 ${DET[ev.id].name} 再撞一次`, `Collide again at ${DET[ev.id].name}`) : T('回到跑道，換一個偵測器', 'Back to the ring, pick another detector')}</button>` : ''}
        ${st === 'accel' || st === 'collide' ? `<div class="meters"><div class="meter"><span>🔵 ${T('藍色質子', 'Blue beam')}</span><b>${M.SPEEDS[r.blue.lv]}</b><span class="pips">${'●'.repeat(r.blue.lv)}${'○'.repeat(M.TOP - r.blue.lv)}</span></div><div class="meter"><span>🔴 ${T('紅色質子', 'Red beam')}</span><b>${M.SPEEDS[r.red.lv]}</b><span class="pips">${'●'.repeat(r.red.lv)}${'○'.repeat(M.TOP - r.red.lv)}</span></div></div>` : ''}
        ${allDone ? `<div class="badge"><span class="big">🏅</span><b>${T('粒子偵探', 'Particle detective')}</b><span>${T('三個任務都完成了！', 'All three missions done!')}</span></div>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${ringDone.accel ? 'done' : ''}">${T('把兩束質子加速到光速的 99.9999991%', 'Speed both beams up to 99.9999991% of light speed')}</li>
          <li class="${DET_ORDER.every((d) => ringDone.dets.includes(d)) ? 'done' : ''}">${T('在四個偵測器各撞一次', 'Collide once in each of the four detectors')}<em>${ringDone.dets.length} / 4</em></li>
          <li class="${ringDone.higgs ? 'done' : ''}">${T('找出希格斯粒子', 'Find the Higgs boson')}</li>
        </ul>
        ${allDone || ringDone.accel ? `<button class="ghost" id="ringagain" type="button">⟲ ${T('從頭再加速一次', 'Start the speed-up again')}</button>` : ''}
        ${dexHtml()}`;
      $('#inject')?.addEventListener('click', () => { resetRing(); startRing(); });
      $('#rdemo')?.addEventListener('click', () => { resetRing(); startRing(true); });
      $('#boost')?.addEventListener('click', boost);
      $('#smash')?.addEventListener('click', collideNow);
      $('#ringagain')?.addEventListener('click', () => { rg.higgsNow = false; resetRing(); renderPanel(); });
      $('#again')?.addEventListener('click', () => { const id = (ev.id === 'atlas' || ev.id === 'cms') && !rg.higgsNow ? ev.id : nextDet(); aimDet(id); });
      panel.querySelectorAll('[data-det]').forEach((b) => { b.onclick = () => aimDet(b.dataset.det); });
      updateRing();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { rc.showRec = rc.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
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
  let coreKey = '';
  function updateCore() {
    if (tab !== 'core' || !$('#talk')) return;
    const s = rc.s, talk = coreTalk();
    const key = `${talk}|${rc.stage}|${s.shots}`;
    const h = $('#m-heat'), n = $('#m-n');
    if (h) h.textContent = Math.round(s.T);
    if (n) n.textContent = s.neutrons.length;
    $('#rdown')?.classList.toggle('alert', !!s.done || s.over > 0.3);
    $('#rup')?.classList.toggle('alert', !s.lit && s.rod > 0.7 && rc.stage === 'play');
    if (key === coreKey) return; coreKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const f = $('#fire'); if (f) f.textContent = `🎯 ${T(`發射中子（剩 ${s.shots} 顆）`, `Fire a neutron (${s.shots} left)`)}`;
    canvas?.setAttribute('aria-label', isShoot() ? T(`原子能量屋：撞開 ${s.splits} 顆鈾原子，還剩 ${s.shots} 顆中子。`, `Atom power house: ${s.splits} uranium atoms split, ${s.shots} neutrons left.`) : T(`原子能量屋：控制棒插入 ${Math.round(s.rod * 100)}%、熱 ${Math.round(s.T)}、中子 ${s.neutrons.length} 顆。`, `Atom power house: control rods ${Math.round(s.rod * 100)}% in, heat ${Math.round(s.T)}, ${s.neutrons.length} neutrons.`));
  }
  let ringKey = '';
  function updateRing() {
    if (tab !== 'ring' || !$('#talk')) return;
    const talk = ringTalk(), busy = rg.stage === 'accel' && ['blue', 'red'].some((k) => M.inRF(rg.r[k]) && rg.r[k].lv < M.TOP && rg.r[k].done <= 0);
    const ok = rg.stage === 'collide' && M.collide({ ...rg.r }) === 'ok';
    $('#boost')?.classList.toggle('alert', busy);
    $('#smash')?.classList.toggle('alert', ok);
    const key = `${talk}|${rg.stage}`;
    if (key === ringKey) return; ringKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`大型強子對撞機：藍色質子光速的 ${M.SPEEDS[rg.r.blue.lv]}、紅色質子光速的 ${M.SPEEDS[rg.r.red.lv]}。`, `Large Hadron Collider: blue beam at ${M.SPEEDS[rg.r.blue.lv]} and red beam at ${M.SPEEDS[rg.r.red.lv]} of light speed.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (rc.stage === 'play') resetCore();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0; coreKey = ''; ringKey = '';
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'core' ? 'none' : 'manipulation';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('原子小積木的變身秀', 'The atom building blocks’ magic show')}</p>
          <h1>${T('原子<em>能量屋</em>和<em>甜甜圈</em>跑道', 'The atom <em>power house</em> and the <em>donut</em> racetrack')}</h1>
          <p class="sub">${T('一顆小小的中子撞上鈾原子，竟然能點亮整座城市！拖動控制棒讓連鎖反應不多也不少，再到地底的超級甜甜圈讓質子對撞，找出希格斯粒子。', 'One tiny neutron hits a uranium atom, and a whole city lights up! Drag the control rods to keep the chain reaction just right, then head to the super donut underground to smash protons together and find the Higgs boson.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="core" aria-selected="${tab === 'core'}"><span class="n">1</span><span class="t">⚡ ${T('原子能量屋', 'Atom power house')}<small>${T('拖控制棒，點亮城市', 'Drag the rods, light the city')}</small></span></button>
          <button type="button" role="tab" data-tab="ring" aria-selected="${tab === 'ring'}"><span class="n">2</span><span class="t">🍩 ${T('超級甜甜圈跑道', 'Super donut racetrack')}<small>${T('加速、對撞、找希格斯', 'Speed up, collide, find the Higgs')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('原子能量屋和甜甜圈跑道', 'The atom power house and the donut racetrack')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('原子能量的三個祕密', 'Three secrets of atomic energy')}</h2>
          <div class="steps">
            <article><div class="ico">🔗</div><h3>${T('一變二、二變四', 'One becomes two, two become four')}</h3><p>${T('中子撞上鈾-235，鈾分成兩半，放出熱，還放出 2 或 3 顆新中子；新中子再去撞別的鈾，這就是連鎖反應。控制棒用鎘或硼這些會吸中子的材料做，插深一點反應就變慢。核電廠用這些熱把水煮成蒸氣，推動渦輪發電。', 'When a neutron hits uranium-235, the atom splits in two, gives off heat and sends out 2 or 3 new neutrons, which go on to hit more uranium: a chain reaction. Control rods are made of neutron-soaking materials such as cadmium or boron, and pushing them deeper slows the reaction. A power plant boils water with the heat, and the steam spins a turbine to make electricity.')}</p></article>
            <article><div class="ico">🍌</div><h3>${T('香蕉也有一點點放射性', 'Bananas are a tiny bit radioactive')}</h3><p>${T('有些原子積木疊得不穩，會慢慢「變身」放出輻射，這叫放射性。香蕉裡的鉀，有很少很少一部分是會變身的鉀-40。吃香蕉很安全：身體會把多的鉀排出去。我們身邊到處都有一點點天然的放射性。', 'Some atoms are a bit wobbly and slowly change, giving off radiation: that is radioactivity. A tiny part of the potassium in bananas is potassium-40, which does this. Eating bananas is perfectly safe, because your body gets rid of the extra potassium. There is a little natural radioactivity all around us.')}</p></article>
            <article><div class="ico">🍩</div><h3>${T('地底的超級甜甜圈', 'The super donut underground')}</h3><p>${T(`大型強子對撞機在瑞士和法國交界的地底大約 ${M.DEPTH_M} 公尺，一圈大約 ${M.RING_KM} 公里。磁鐵冷到 ${M.COLD_K} K（攝氏零下 271.3 度），比外太空還冷。質子跑到光速的 99.9999991%，每秒繞 ${fmt(M.LAPS_PER_S)} 圈，在 ATLAS、CMS、ALICE、LHCb 四個大偵測器裡對撞。`, `The Large Hadron Collider lies about ${M.DEPTH_M} m under the border of Switzerland and France, and one lap is about ${M.RING_KM} km. Its magnets are cooled to ${M.COLD_K} K (−271.3 °C), colder than outer space. Protons reach 99.9999991% of the speed of light, go round ${fmt(M.LAPS_PER_S)} times a second and collide inside four big detectors: ATLAS, CMS, ALICE and LHCb.`)}</p></article>
          </div>
          <p class="more">${T('太陽公公也用原子的能量發光：它的中心大約 1,500 萬度，把氫原子擠在一起變成氦，這叫「核融合」。1942 年 12 月 2 日，費米和同事在芝加哥大學的壁球場做出第一座核反應爐，那時只有大約半瓦，連一顆小燈泡都點不亮！', 'The Sun shines with atomic energy too: its centre is about 15 million degrees, and it squeezes hydrogen atoms together into helium. That is called nuclear fusion. On 2 December 1942 Fermi and his team built the first nuclear reactor on a squash court at the University of Chicago. It made only about half a watt, not even enough to light a small bulb!')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：原子小積木、放射性變身秀、香蕉的秘密、鈾原子的連鎖反應，還有太陽的核融合。地底甜甜圈的故事在 EP.56。', 'This experiment game goes with this episode of Science Good Listen: atom building blocks, the radioactive magic show, the banana secret, the uranium chain reaction and the fusion that powers the Sun. The underground donut story is in EP.56.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的原子實驗島聽故事', 'Listen on Atom Lab Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/56/">🍩 EP.56 ${T('地心深處的超級跑道', 'The super racetrack deep underground')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); coreKey = ''; ringKey = '';
    canvas.style.touchAction = tab === 'core' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e);
      if (tab === 'core') {
        if (isShoot()) { if (rc.stage === 'ready' || rc.stage === 'play') { rc.aimPt = [x, y]; fireAt(x, y); } return; }
        if (rc.stage === 'ready') startCore();
        if (rc.stage === 'play' && !rc.demo) { ac(); rc.drag = { y, rod: rc.s.rodTo }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else if (rg.stage === 'event') tapEvent(x, y);
      else if (rg.stage === 'accel' && !rg.auto) boost();
      else if (rg.stage === 'collide' && !rg.auto) collideNow();
      else if (rg.stage === 'ready') startRing();
    };
    canvas.onpointermove = (e) => {
      const [x, y] = toWorld(e);
      if (tab === 'core' && isShoot() && e.pointerType === 'mouse' && rc.stage !== 'win') { rc.aimPt = [x, y]; rc.aim = Math.atan2(y - M.GUN.y, x - M.GUN.x); }
      if (rc.drag && tab === 'core') setRod(rc.drag.rod + (y - rc.drag.y) / M.ROD_LEN * 1.25);
    };
    canvas.onpointerup = canvas.onpointercancel = () => { rc.drag = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：原子能量屋 ↑ ↓ 拉出／插入控制棒、← → 瞄準、空白鍵發射；甜甜圈跑道 空白鍵或 Enter 加速／對撞
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], [data-det], button')) return;
    if (tab === 'core') {
      if (rc.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startCore(); e.preventDefault(); return; }
      if (rc.stage !== 'play' || rc.demo) return;
      if (isShoot()) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { rc.aim -= 0.06; rc.aimPt = [M.GUN.x + Math.cos(rc.aim) * 300, M.GUN.y + Math.sin(rc.aim) * 300]; e.preventDefault(); }
        else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { rc.aim += 0.06; rc.aimPt = [M.GUN.x + Math.cos(rc.aim) * 300, M.GUN.y + Math.sin(rc.aim) * 300]; e.preventDefault(); }
        else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { fireAim(); e.preventDefault(); }
      } else if (['ArrowUp', 'w', 'W'].includes(e.key)) { rc.hold = -1; e.preventDefault(); }
      else if (['ArrowDown', 's', 'S'].includes(e.key)) { rc.hold = 1; e.preventDefault(); }
    } else if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && onBody) {
      if (rg.stage === 'accel' || rg.stage === 'ready') { boost(); e.preventDefault(); }
      else if (rg.stage === 'collide') { collideNow(); e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => {
    if (['ArrowUp', 'w', 'W'].includes(e.key) && rc.hold === -1) rc.hold = 0;
    if (['ArrowDown', 's', 'S'].includes(e.key) && rc.hold === 1) rc.hold = 0;
  });
  window.addEventListener('blur', () => { rc.hold = 0; rc.drag = null; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'core') { stepCoreGame(dt); drawCore(); } else { stepRingGame(dt); if (rg.stage === 'event') drawEvent(); else drawRing(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared.length) { rc.lv = unlockedLevel(); rc.s = M.startCore(rc.lv, newSeed()); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__reactor = { rc, rg, M, startCore, retry, demo, selectLevel, setTab, fireAt, fireAim, setRod, boost, aimDet, collideNow, tapEvent, startRing, resetRing, get ringDone() { return ringDone; }, get records() { return records; }, get cleared() { return cleared; }, get best() { return best; }, get cam() { return cam; },
    play(i) { if (i !== undefined) rc.lv = i; resetCore(); rc.auto = true; startCore(); },
    autoRing() { resetRing(); startRing(true); },
    findHiggs() { if (rg.ev && rg.ev.photons) { rg.ev.t = 1; rg.ev.photons.forEach((p, k) => { if (!rg.ev.found[k]) tapEvent(Math.cos(p) * 80, Math.sin(p) * 80); }); } } };
})();
