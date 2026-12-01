'use strict';
// 原子積木工廠——左右拖動原子，接住質子、中子、電子，照訂單做出元素（原子積木工廠）；
// 再把新住客放進週期表的房間（元素宿舍）。規則和數字來自 atomlab-model.js。
(() => {
  const C = window.CONFIG, M = window.AtomlabModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'factory';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const EL = (z) => M.element(z);
  const elName = (z) => { const e = EL(z); return e ? `${L(e.name)} ${e.sym}` : '?'; };

  // ---------- 文字 ----------
  const PART = {
    p: { ico: '🔴', name: ['質子', 'Proton'], col: '#ff6b4a', dark: '#a8301c', sign: '+' },
    n: { ico: '⚪', name: ['中子', 'Neutron'], col: '#c9c3d9', dark: '#6f6885', sign: '' },
    e: { ico: '🔵', name: ['電子', 'Electron'], col: '#58d2ff', dark: '#1a6f96', sign: '−' },
  };
  const FAM = {
    metal: { col: '#f4c26f', ink: '#3a2606', name: ['金屬', 'Metal'] },
    semi: { col: '#a9dd9b', ink: '#163a12', name: ['半金屬', 'Metalloid'] },
    non: { col: '#7fd6e0', ink: '#082a30', name: ['非金屬', 'Non-metal'] },
    noble: { col: '#c8a8ff', ink: '#2a1452', name: ['惰性氣體', 'Noble gas'] },
  };
  const LEVEL_TEXT = {
    h: { ico: '⭐', who: ['星星工廠', 'The star factory'], short: ['氫', 'Hydrogen'] },
    he: { ico: '🎈', who: ['氣球店', 'The balloon shop'], short: ['氦', 'Helium'] },
    c: { ico: '✏️', who: ['鉛筆工廠', 'The pencil factory'], short: ['碳', 'Carbon'] },
    o: { ico: '🫁', who: ['你的身體', 'Your body'], short: ['氧', 'Oxygen'] },
  };
  const READY = {
    h: ['第一張訂單：<b>氫</b>！只要 <b>1 個質子🔴</b>和 <b>1 個電子🔵</b>。<b>左右拖動原子</b>去接積木。小心：多接一個質子，就會<b>變成別的元素</b>！', 'First order: <b>hydrogen</b>! It needs just <b>1 proton🔴</b> and <b>1 electron🔵</b>. <b>Drag the atom left and right</b> to catch the blocks. Careful: one proton too many and it <b>turns into a different element</b>!'],
    he: ['<b>氣球店</b>要<b>氦</b>：2 個質子、2 個<b>中子⚪</b>、2 個電子。中子不帶電，像膠水把原子核黏在一起；可是中子<b>太多</b>，原子核會散掉！', 'The <b>balloon shop</b> wants <b>helium</b>: 2 protons, 2 <b>neutrons⚪</b> and 2 electrons. Neutrons have no charge and hold the nucleus together like glue, but <b>too many</b> and the nucleus falls apart!'],
    c: ['<b>鉛筆工廠</b>要<b>碳</b>：6、6、6！新規則：原子帶<b>正電</b>會把電子<b>吸過來</b>、把質子推開；帶<b>負電</b>剛好相反。', 'The <b>pencil factory</b> wants <b>carbon</b>: 6, 6 and 6! New rule: a <b>positive</b> atom <b>pulls electrons in</b> and pushes protons away. A <b>negative</b> one does the opposite.'],
    o: ['<b>最後一張訂單：你的身體！</b>以重量算，你身體裡最多的元素是<b>氧</b>：8 個質子、8 個中子、8 個電子。積木會<b>一串一串</b>掉下來，要更快！', '<b>Last order: your own body!</b> By weight, the element your body has most of is <b>oxygen</b>: 8 protons, 8 neutrons and 8 electrons. The blocks come down <b>in bunches</b>, so be quick!'],
  };
  const WIN = {
    h: ['<b>氫做好了！</b>1 個質子就是氫。宇宙裡最多的元素就是它，星星大部分都是氫做的。', '<b>Hydrogen done!</b> One proton means hydrogen. It is the most common element in the universe, and stars are mostly made of it.'],
    he: ['<b>氦做好了！</b>2 個質子就是氦。太陽一直把氫變成氦，放出光和熱；氦比空氣輕，所以氣球會飄。', '<b>Helium done!</b> Two protons means helium. The Sun keeps turning hydrogen into helium, giving off light and heat, and helium is lighter than air, so balloons float.'],
    c: ['<b>碳做好了！</b>都是 6 個質子的碳，排的方法不一樣，就變成軟軟的鉛筆芯或硬硬的鑽石。', '<b>Carbon done!</b> Atoms with 6 protons are all carbon. Arranged in different ways, they become soft pencil lead or hard diamond.'],
    o: [`<b>你做出了氧！</b>以重量算，你的身體大約 ${M.DATES.bodyO}% 是氧，大部分藏在水裡。氧、碳、氫、氮加起來大約 ${M.DATES.bodyFour}%！`, `<b>You made oxygen!</b> By weight your body is about ${M.DATES.bodyO}% oxygen, mostly hidden in water. Oxygen, carbon, hydrogen and nitrogen together make up about ${M.DATES.bodyFour}%!`],
  };
  const FAIL = {
    wrong: (lv, z) => T(`<b>變身了！</b>多接了 1 個質子，${L(EL(lv.z).name)}變成了<b>${L(EL(z).name)}</b>！質子有幾個，就是哪一種元素。`, `<b>It transformed!</b> One proton too many turned ${L(EL(lv.z).name).toLowerCase()} into <b>${L(EL(z).name).toLowerCase()}</b>! The number of protons decides which element it is.`),
    ion: () => T('<b>電子太多，原子生氣跑掉了！</b>電子比質子多，原子就帶<b>負電</b>，變成「離子」。', '<b>Too many electrons, the atom stormed off!</b> With more electrons than protons the atom has a <b>negative charge</b> and becomes an “ion”.'),
    decay: () => T('<b>噗！原子核散掉了！</b>中子太多，原子核就不穩定，會自己壞掉（這叫「衰變」）。', '<b>Pop! The nucleus fell apart!</b> With too many neutrons a nucleus is unstable and breaks down by itself (this is called “decay”).'),
    time: () => T('<b>時間到，客人等不及了！</b>', '<b>Time is up, the customer could not wait!</b>'),
  };
  const FIX = {
    wrong: ['改進：質子夠了以後，<b>閃開紅色的🔴</b>。', 'Fix: once you have enough protons, <b>dodge the red 🔴</b>.'],
    ion: ['改進：電子和質子<b>一樣多</b>就好，多的🔵要閃開。', 'Fix: electrons should <b>match the protons</b>, so dodge any extra 🔵.'],
    decay: ['改進：中子夠了就<b>閃開灰色的⚪</b>。', 'Fix: once you have enough neutrons, <b>dodge the grey ⚪</b>.'],
    time: ['改進：看上面還缺什麼，<b>主動跑過去接</b>。', 'Fix: check what is still missing at the top and <b>go and catch it</b>.'],
  };
  const REC = {
    pea: { ico: '🏟️', name: ['空空的足球場', 'The empty stadium'], text: ['如果原子像足球場那麼大，原子核只有中間一顆豌豆那麼大，電子像蚊子在看台邊飛。原子核的大小大約只有原子的十萬分之一，原子裡幾乎都是空的！', 'If an atom were as big as a football stadium, its nucleus would be a pea in the middle and the electrons would be like mosquitoes up by the stands. The nucleus is only about a hundred-thousandth of the atom across, so an atom is almost all empty space!'], how: ['用放大鏡看原子', 'Use the magnifier'] },
    gold: { ico: '🪙', name: ['鉛變成金', 'Lead into gold'], text: ['鉛有 82 個質子，金有 79 個。古時候的人想把鉛變成金卻做不到。2025 年，歐洲核子研究組織（CERN）的 ALICE 實驗量到：鉛原子核擦身而過時，偶爾會被打掉 3 個質子，變成金！只是少到看不見，而且一下子就壞了。', 'Lead has 82 protons and gold has 79. People long ago tried and failed to turn lead into gold. In 2025 the ALICE experiment at CERN measured lead nuclei that, when they brushed past each other, sometimes lost 3 protons and became gold! But far too little to see, and it vanished almost at once.'], how: ['做錯一次元素', 'Make the wrong element once'] },
    body: { ico: '🫁', name: ['身體裡最多的元素', "Your body's top element"], text: [`以重量算，你的身體大約 ${M.DATES.bodyO}% 是氧，大部分在水裡；氧、碳、氫、氮加起來大約 ${M.DATES.bodyFour}%。可是如果一個一個數原子，最多的是又小又輕的氫！`, `By weight your body is about ${M.DATES.bodyO}% oxygen, mostly in water, and oxygen, carbon, hydrogen and nitrogen make up about ${M.DATES.bodyFour}%. But if you count the atoms one by one, the most common is tiny, light hydrogen!`], how: ['過第 4 關', 'Clear level 4'] },
    mendel: { ico: '🔮', name: ['門得列夫的預言', "Mendeleev's prediction"], text: [`${M.DATES.mendeleev} 年，門得列夫把元素排成一張表，還故意留下空格，說「這裡會有還沒找到的元素」。${M.DATES.gallium} 年找到鎵、${M.DATES.germanium} 年找到鍺，真的住進了他留的空房間！`, `In ${M.DATES.mendeleev} Mendeleev arranged the elements in a table and left gaps on purpose, saying “there are elements here no one has found yet”. Gallium was found in ${M.DATES.gallium} and germanium in ${M.DATES.germanium}, and they fitted his empty rooms!`], how: ['完成元素宿舍', 'Finish the dormitory'] },
  };
  const ZOOM_LINES = [
    ['如果把原子放大到像足球場那麼大……', 'If an atom were blown up to the size of a football stadium…'],
    ['原子核只有中間一顆豌豆那麼大！', 'its nucleus would be just a pea in the middle!'],
    ['電子像蚊子，在看台邊飛來飛去。', 'The electrons would be like mosquitoes buzzing round the stands.'],
    ['其他地方，全部都是空的！', 'Everything else is empty space!'],
  ];

  // ---------- 狀態 ----------
  let records = load('kidsci-atomlab-records', []); records = Array.isArray(records) ? records.filter((k) => REC[k]) : [];
  let cleared = load('kidsci-atomlab-levels', []); cleared = Array.isArray(cleared) ? cleared.filter((i) => Number.isInteger(i) && M.LEVELS[i]) : [];
  let best = load('kidsci-atomlab-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let dormBest = load('kidsci-atomlab-dorm', 0); if (!Number.isInteger(dormBest)) dormBest = 0;
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  const fac = { lv: 0, stage: 'ready', c: { p: 0, n: 0, e: 0 }, order: [], x: 0, tx: 0, parts: [], t: 0, next: 0.4, result: null, wrongZ: 0, stars: null, tries: 1, fails: 0, demo: false, auto: false, endT: 0, note: '', noteT: 0, fresh: null, showRec: null, fly: null, keys: 0, held: 0, spin: 0, flash: 0, zoom: -1 };
  const dorm = { placed: [], queue: [], cur: null, phase: 'place', mistakes: 0, wrongs: 0, cursor: { row: 1, col: 1 }, pick: null, salt: false, refuse: false, anim: null, note: '', noteZ: 0, pos: { x: 0, y: 0 }, drag: null, hop: 0, shakeT: 0, done: false, stars: 0, last: null };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); fac.fresh = id; save('kidsci-atomlab-records', records);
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
  const VIEW = { factory: { x0: -262, x1: 262, y0: -478, y1: 52 }, dorm: { x0: -292, x1: 292, y0: -282, y1: 250 } };
  const view = { ...VIEW.factory };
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
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(sx(x), 80, cw - 80)}px`; el.style.top = `${clamp(sy(y), 80, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  const font = (size, weight = 800) => `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;

  // ---------- 粒子特效：彩帶、火花、碎片 ----------
  const fx = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (fx.length < 500) fx.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepFx(dt) {
    for (let i = fx.length - 1; i >= 0; i--) {
      const p = fx[i]; p.life -= dt;
      if (p.life <= 0) { fx.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; } else if (p.kind === 'ball') { p.vy += 260 * dt; } else { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; }
    }
  }
  function drawFx() {
    for (const p of fx) {
      const a = p.life / p.max;
      ctx.globalAlpha = Math.min(1, a * 2);
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'ball') ball(p.x, p.y, p.col, p.r);
      else { ctx.fillStyle = p.col || 'rgba(255,240,170,1)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.5 + a * 0.5), 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff', '#c8a8ff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 300); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function sparks(x, y, col, n = 16) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 160); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.6), col); } }

  // ---------- 積木和原子的畫法 ----------
  /** 一顆積木：質子紅色＋、中子灰色、電子藍色－ */
  function ball(x, y, type, r) {
    const P = PART[type] || PART.n;
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, P.col); g.addColorStop(1, P.dark);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    if (P.sign && r > 5) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.4, r * 0.2); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - r * 0.42, y); ctx.lineTo(x + r * 0.42, y); if (type === 'p') { ctx.moveTo(x, y - r * 0.42); ctx.lineTo(x, y + r * 0.42); } ctx.stroke(); }
  }
  /** 原子核裡的質子和中子，像向日葵種子一樣排起來 */
  function nucleus(x, y, list, r = 8) {
    const pos = list.map((t, i) => { const a = i * 2.39996, d = r * 0.78 * Math.sqrt(i); return { t, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d }; });
    for (let i = pos.length - 1; i >= 0; i--) ball(pos[i].x, pos[i].y, pos[i].t, r);
    return list.length ? r * 0.78 * Math.sqrt(list.length - 1) + r : 0;
  }
  function face(x, y, mood, k = 1) {
    // mood：happy、plus（帶正電，有點急）、minus（帶負電，生氣）、sad、wow
    const ey = y - 3 * k;
    for (const d of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x + d * 6 * k, ey, 3.6 * k, 4.2 * k, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#1b2530'; ctx.beginPath(); ctx.arc(x + d * 6 * k + (mood === 'wow' ? 0 : 0.6 * k), ey + 0.8 * k, 2 * k, 0, 7); ctx.fill(); }
    if (mood === 'minus') { ctx.strokeStyle = '#1b2530'; ctx.lineWidth = 1.8 * k; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + d * 9.5 * k, ey - 6 * k); ctx.lineTo(x + d * 3 * k, ey - 4 * k); ctx.stroke(); } }
    ctx.strokeStyle = '#1b2530'; ctx.lineWidth = 1.8 * k; ctx.lineCap = 'round'; ctx.beginPath();
    if (mood === 'happy') ctx.arc(x, y + 3 * k, 4.5 * k, 0.15 * Math.PI, 0.85 * Math.PI);
    else if (mood === 'wow') { ctx.ellipse(x, y + 6 * k, 2.6 * k, 3.2 * k, 0, 0, 7); }
    else if (mood === 'sad' || mood === 'minus') ctx.arc(x, y + 9 * k, 4.5 * k, 1.15 * Math.PI, 1.85 * Math.PI);
    else { ctx.moveTo(x - 4 * k, y + 6 * k); ctx.lineTo(x + 4 * k, y + 6 * k); }
    ctx.stroke();
  }
  const SHELL_R = [40, 60, 80, 100];
  /** 電子在殼層上轉圈圈。sh：每一層幾個電子（例如 [2, 4]）；ring：要畫出幾層軌道 */
  function shellsAt(x, y, sh, ring, k = 1, speed = 1, opts = {}) {
    const n = Math.max(ring, sh.length);
    for (let i = 0; i < n; i++) {
      const R = SHELL_R[i] * k;
      ctx.strokeStyle = opts.outer === i ? 'rgba(255,211,77,.85)' : 'rgba(150,220,255,.35)'; ctx.lineWidth = opts.outer === i ? 2.4 : 1.4; ctx.setLineDash(i < sh.length ? [] : [5, 6]);
      ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      const m = sh[i] || 0;
      for (let j = 0; j < m; j++) { const a = time * speed * (0.9 - i * 0.18) + (j / m) * Math.PI * 2 + i; ball(x + Math.cos(a) * R, y + Math.sin(a) * R, 'e', (opts.er || 7) * Math.min(1, k * 1.1)); }
    }
  }

  // ---------- 玩法一：原子積木工廠 ----------
  const lvNow = () => M.level(fac.lv);
  const hintRings = () => fac.lv < 2 || fac.fails > 0;
  function resetRun() {
    Object.assign(fac, { stage: 'ready', c: { p: 0, n: 0, e: 0 }, order: [], x: 0, tx: 0, parts: [], t: 0, next: 0.4, result: null, wrongZ: 0, stars: null, demo: false, auto: false, endT: 0, noteT: 0, fly: null, keys: 0, held: 0, spin: 0, flash: 0 });
    fx.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || fac.stage === 'play' || !M.LEVELS[i]) return;
    ac(); fac.lv = i; fac.tries = 1; fac.fails = 0; fac.showRec = null; resetRun(); pop(560, 0.1); renderPanel();
  }
  function start(demo = false) {
    if (fac.stage === 'play') return;
    ac(); if (fac.stage !== 'ready') resetRun();
    fac.zoom = -1; fac.demo = !!demo; fac.stage = 'play'; fac.showRec = null; fac.fresh = null;
    tone('sine', 300, 700, 0.3, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (fac.stage === 'play') return; fac.tries++; resetRun(); start(); }
  function demo() { if (fac.stage === 'play') return; resetRun(); start(true); }
  function spawn() {
    const lv = lvNow(), nd = M.need(fac.c, lv);
    const k = lv.clumps && Math.random() < 0.25 ? 3 : 1, px = rnd(-M.X_MAX, M.X_MAX);
    for (let j = 0; j < k; j++) {
      let type = M.pickType(fac.c, lv, Math.random());
      if (fac.demo && nd[type] <= 0 && Math.random() < 0.6) { const want = lv.types.filter((t) => nd[t] > 0); if (want.length) type = want[Math.floor(Math.random() * want.length)]; }
      fac.parts.push({ type, x: clamp(px + (j - 1) * 34, -M.X_MAX, M.X_MAX), y: M.SPAWN_Y - j * 40, vx: 0, vy: lv.speed * rnd(0.85, 1.15), w: rnd(6.28) });
    }
  }
  /** 直接把一顆積木放進原子（測試和接到積木時用）。 */
  function give(type) {
    if (fac.stage !== 'play') return null;
    const lv = lvNow(), before = M.need(fac.c, lv), r = M.add(fac.c, type, lv);
    fac.c = r.c; fac.order.push(type); fac.flash = 0.25;
    if (type === 'e') pop(1050, 0.07); else pop(type === 'p' ? 560 : 400, 0.1);
    sparks(fac.x, M.ATOM_Y, type === 'e' ? 'rgba(120,220,255,1)' : type === 'p' ? 'rgba(255,150,110,1)' : 'rgba(220,214,240,1)', 8);
    if (r.ev === 'done') finish('done');
    else if (r.ev === 'wrong' || r.ev === 'ion' || r.ev === 'decay') finish(r.ev);
    else if (r.ev === 'heavy') { fac.note = 'heavy'; fac.noteT = 3.2; tone('sine', 440, 330, 0.25, 0.1); }
    else if (before[type] === 1) { fac.note = `full-${type}`; fac.noteT = 2.8; ding(); }
    updateFactory();
    return r.ev;
  }
  function finish(r) {
    const lv = lvNow(); fac.result = r; fac.endT = 0; fac.held = 0; fac.keys = 0;
    if (r === 'done') {
      fac.stage = 'win'; fac.stars = M.stars(fac.c, lv, lv.time - fac.t);
      confetti(fac.x, M.ATOM_Y - 40); ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1560, 0.1), 480);
      floatText(T(`${L(EL(lv.z).name)}做好了！`, `${L(EL(lv.z).name)} done!`), fac.x, M.ATOM_Y - 140);
      if (!fac.demo) {
        if (!cleared.includes(fac.lv)) { cleared.push(fac.lv); save('kidsci-atomlab-levels', cleared); }
        if ((best[fac.lv] || 0) < fac.stars.n) { best[fac.lv] = fac.stars.n; save('kidsci-atomlab-stars', best); }
        if (lv.id === 'o') unlock('body');
      }
    } else {
      fac.stage = 'fail'; fac.fails++;
      if (r === 'wrong') {
        fac.wrongZ = fac.c.p; tone('sine', 700, 180, 0.5, 0.16); setTimeout(() => tone('sine', 300, 900, 0.35, 0.12), 380);
        floatText(T(`變成${L(EL(fac.c.p).name)}了！`, `It became ${L(EL(fac.c.p).name).toLowerCase()}!`), fac.x, M.ATOM_Y - 140);
        if (!reduce) shake = 0.35; if (!fac.demo) unlock('gold');
      } else if (r === 'ion') {
        fac.fly = { x: fac.x, y: M.ATOM_Y, vx: fac.x > 0 ? -60 : 60, vy: -40 };
        tone('sawtooth', 300, 1400, 0.6, 0.08); floatText(T('咻——跑掉了！', 'Whoosh, it ran off!'), fac.x, M.ATOM_Y - 140);
      } else if (r === 'decay') {
        fac.order.forEach((t) => { if (t !== 'e') { const a = rnd(6.28), v = rnd(120, 260); puff(fac.x, M.ATOM_Y, Math.cos(a) * v, Math.sin(a) * v - 80, 'ball', 8, rnd(1.2, 1.8), t); } });
        boom(0.45); if (!reduce) shake = 0.45; floatText(T('噗！', 'Pop!'), fac.x, M.ATOM_Y - 140);
      } else { tone('sine', 520, 260, 0.6, 0.14); floatText(T('時間到！', "Time's up!"), 0, -240); }
    }
    renderPanel();
  }
  function stepFactory(dt) {
    stepFx(dt);
    fac.noteT = Math.max(0, fac.noteT - dt); fac.flash = Math.max(0, fac.flash - dt);
    if (fac.zoom >= 0) { fac.zoom += dt; if (fac.zoom > 9) endZoom(); return; }
    const lv = lvNow();
    if (fac.stage === 'play') {
      fac.t += dt; fac.next -= dt;
      if (fac.t >= lv.time) { finish('time'); return; }
      if (fac.next <= 0) { fac.next = lv.every * rnd(0.8, 1.2); spawn(); }
      // 原子跟著手指（或鍵盤、按鈕、隊長示範）左右走
      if (fac.demo || fac.auto) fac.tx = M.autopilot(fac.x, fac.parts, fac.c, lv);
      else if (fac.keys || fac.held) fac.tx = clamp(fac.x + (fac.keys || fac.held) * 420 * dt * 4, -M.X_MAX, M.X_MAX);
      const maxV = (fac.demo || fac.auto ? M.SPEED : 1100) * dt;
      fac.x += clamp(fac.tx - fac.x, -maxV, maxV) * (fac.demo || fac.auto ? 1 : Math.min(1, dt * 16 + 0.25));
      const q = M.charge(fac.c);
      for (let j = fac.parts.length - 1; j >= 0 && fac.stage === 'play'; j--) {
        const p = fac.parts[j];
        p.vx += M.pull(p.type, q, fac.x - p.x, lv) * dt; p.vx *= 1 - dt * 1.2;
        p.x += p.vx * dt; p.y += p.vy * dt; p.w += dt * 6;
        if (Math.hypot(p.x - fac.x, p.y - M.ATOM_Y) < M.CATCH_R) { fac.parts.splice(j, 1); give(p.type); }
        else if (p.y > 70) fac.parts.splice(j, 1);
      }
    } else if (fac.stage === 'win') { fac.endT += dt; fac.spin += dt; }
    else if (fac.stage === 'fail') {
      fac.endT += dt;
      for (const p of fac.parts) { p.y += p.vy * dt * Math.max(0, 1 - fac.endT * 2); }
      if (fac.fly) { fac.fly.vx *= 1 + dt * 2.4; fac.fly.vy -= 260 * dt; fac.fly.x += fac.fly.vx * dt; fac.fly.y += fac.fly.vy * dt; if (Math.random() < dt * 40) puff(fac.fly.x, fac.fly.y, rnd(-20, 20), rnd(20, 60), 'spark', 3, 0.5, 'rgba(120,200,255,1)'); }
    }
    updateFactory();
  }
  function drawLab() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#10183a'); g.addColorStop(0.6, '#1b2350'); g.addColorStop(1, '#2a1f45');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 背景的格子和閃閃的小點：微觀世界
    ctx.strokeStyle = 'rgba(140,170,255,.07)'; ctx.lineWidth = 1;
    for (let x = -600; x <= 600; x += 40) { ctx.beginPath(); ctx.moveTo(x, -700); ctx.lineTo(x, 300); ctx.stroke(); }
    for (let y = -700; y <= 300; y += 40) { ctx.beginPath(); ctx.moveTo(-600, y); ctx.lineTo(600, y); ctx.stroke(); }
    for (let i = 0; i < 26; i++) { const x = ((i * 97) % 520) - 260, y = -440 + ((i * 53) % 470); ctx.fillStyle = `rgba(200,220,255,${0.12 + 0.1 * Math.sin(time * 2 + i)})`; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); }
    // 地板：輸送帶
    ctx.fillStyle = '#2b3155'; ctx.fillRect(-700, 18, 1400, 80);
    ctx.fillStyle = '#3c4475'; ctx.fillRect(-700, 18, 1400, 6);
    ctx.fillStyle = 'rgba(255,211,77,.5)'; for (let x = -700 + ((time * 30) % 40); x < 700; x += 40) ctx.fillRect(x, 30, 18, 4);
  }
  function drawFactory() {
    drawLab();
    if (fac.zoom >= 0) { drawZoom(); return; }
    const lv = lvNow(), c = fac.c, q = M.charge(c), nd = M.need(c, lv), tgt = M.electronShells(lv.z);
    // 掉下來的積木
    for (const p of fac.parts) {
      const r = p.type === 'e' ? 11 : 15, x = p.x + (p.type === 'e' ? Math.sin(p.w) * 3 : 0);
      if (p.type === 'e') { ctx.fillStyle = 'rgba(88,210,255,.18)'; ctx.beginPath(); ctx.ellipse(x, p.y - 14, 6, 16, 0, 0, 7); ctx.fill(); }
      ball(x, p.y, p.type, r);
      if (hintRings() && nd[p.type] <= 0 && fac.stage === 'play') { ctx.strokeStyle = 'rgba(255,90,70,.9)'; ctx.lineWidth = 2.2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(x, p.y, r + 6, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    }
    // 電荷的吸力和推力
    if (lv.charge && q && fac.stage === 'play') {
      ctx.strokeStyle = q > 0 ? 'rgba(255,120,100,.35)' : 'rgba(100,200,255,.35)'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) { const R = 60 + ((time * 50 * (q > 0 ? 1 : -1) + i * 30) % 90 + 90) % 90; ctx.beginPath(); ctx.arc(fac.x, M.ATOM_Y, R, 0, 7); ctx.stroke(); }
    }
    // 原子
    let ax = fac.x, ay = M.ATOM_Y, sc = 1;
    if (fac.fly) { ax = fac.fly.x; ay = fac.fly.y; }
    if (fac.stage === 'win') sc = 1 + 0.15 * Math.sin(Math.min(1, fac.endT * 2) * Math.PI);
    const gone = fac.stage === 'fail' && fac.result === 'decay';
    ctx.save(); ctx.translate(ax, ay); ctx.scale(sc, sc);
    // 接取的範圍
    if (fac.stage === 'play') { ctx.fillStyle = 'rgba(148,223,225,.07)'; ctx.beginPath(); ctx.arc(0, 0, M.CATCH_R, 0, 7); ctx.fill(); }
    const glow = q > 0 ? 'rgba(255,110,80,' : q < 0 ? 'rgba(90,190,255,' : 'rgba(255,240,180,';
    const gg = ctx.createRadialGradient(0, 0, 4, 0, 0, 64); gg.addColorStop(0, `${glow}${0.35 + fac.flash})`); gg.addColorStop(1, `${glow}0)`);
    ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, 64, 0, 7); ctx.fill();
    if (!gone) {
      shellsAt(0, 0, M.electronShells(c.e), tgt.length, 0.86, fac.stage === 'win' ? 4 : 1.4, { er: 7 });
      const nuc = fac.order.filter((t) => t !== 'e');
      const R = nucleus(0, 0, nuc, 8);
      const mood = fac.stage === 'fail' ? (fac.result === 'ion' ? 'minus' : fac.result === 'wrong' ? 'wow' : 'sad') : fac.stage === 'win' ? 'happy' : q > 0 ? 'plus' : q < 0 ? 'minus' : nuc.length ? 'happy' : 'plus';
      if (!nuc.length) { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill(); }
      face(0, Math.min(2, R * 0.1), mood, nuc.length > 6 ? 1.15 : 0.95);
    }
    ctx.restore();
    if (!gone) {
      // 電荷小徽章
      if (q) { ctx.fillStyle = q > 0 ? '#ff6b4a' : '#2fa7e0'; ctx.beginPath(); ctx.arc(ax + 46, ay - 44, 14, 0, 7); ctx.fill(); label(`${q > 0 ? '+' : '−'}${Math.abs(q)}`, ax + 46, ay - 44, { size: 13, outline: 'rgba(0,0,0,.4)' }); }
      // 現在是哪一種元素（只看質子數）
      const id = M.identity(c), ok = c.p === lv.z, over = c.p > lv.z;
      const txt = id ? `${T('現在是', 'Now:')} ${L(id.name)} ${id.sym}` : T('還不是任何元素', 'Not an element yet');
      label(txt, ax, ay - 82, { size: 16, color: over ? '#ff8a7a' : ok ? '#7dffa6' : '#fff3d6' });
    }
    drawFx();
    // 開始前的提示
    if (fac.stage === 'ready') {
      const k = 0.5 + 0.5 * Math.sin(time * 4), fx0 = Math.sin(time * 1.6) * 90;
      const ty = wy(Math.max(96, ch * 0.34));
      label(T('按「⚛️ 開工！」', 'Press “⚛️ Start!”'), 0, ty, { size: 19, color: `rgba(255,243,214,${0.55 + 0.45 * k})` });
      label(T('👆 左右拖動原子，接住積木', '👆 Drag the atom to catch blocks'), 0, ty + 30 / cam.s, { size: 14, color: '#cfe3f1' });
      ctx.globalAlpha = 0.8; ctx.font = '40px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', fac.x + fx0, M.ATOM_Y + 60); ctx.globalAlpha = 1;
    }
    if (fac.stage === 'win' && fac.stars && !fac.demo) label('★'.repeat(fac.stars.n) + '☆'.repeat(3 - fac.stars.n), ax, ay - 118, { size: 34, color: '#ffd34d' });
    hud();
  }
  /** 上方的訂單條：要做的元素、質子／中子／電子各還差幾個、剩下的時間 */
  function hud() {
    screen();
    const lv = lvNow(), el = EL(lv.z), F = FAM[el.f], c = fac.c, h = 50, w = cw - 62;
    ctx.fillStyle = 'rgba(7,12,30,.86)'; ctx.beginPath(); ctx.roundRect(6, 6, w, h, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,211,77,.4)'; ctx.lineWidth = 1.5; ctx.stroke();
    // 元素小方塊（像週期表的一格）
    ctx.fillStyle = F.col; ctx.beginPath(); ctx.roundRect(12, 11, 40, 40, 8); ctx.fill();
    ctx.fillStyle = F.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = font(19); ctx.fillText(el.sym, 32, 34); ctx.font = font(10, 700); ctx.fillText(String(el.z), 21, 19);
    let x = 60;
    const narrow = w < 330;
    if (!narrow) { ctx.textAlign = 'left'; ctx.fillStyle = '#ffd9a8'; ctx.font = font(11, 700); ctx.fillText(T('訂單', 'Order'), x, 21); ctx.fillStyle = '#fff'; ctx.font = font(15); ctx.fillText(L(el.name), x, 39); x += lang ? 76 : 50; }
    const types = ['p', 'n', 'e'], slot = (w + 6 - x - 44) / 3;
    types.forEach((t, i) => {
      const cx = x + slot * i + 10, has = c[t], want = t === 'n' ? lv.n : lv.z;
      if (!lv.types.includes(t)) return;
      ball(cx, 31, t, 9);
      ctx.textAlign = 'left'; ctx.font = font(narrow ? 13 : 15);
      ctx.fillStyle = has > want ? '#ff8a7a' : has === want ? '#7dffa6' : '#ffffff';
      ctx.fillText(`${has}/${want}${has === want && want > 0 ? '✓' : ''}`, cx + 13, 32);
    });
    // 時間條
    const left = clamp(1 - fac.t / lv.time, 0, 1), by = h + 10;
    ctx.fillStyle = 'rgba(7,12,30,.7)'; ctx.beginPath(); ctx.roundRect(6, by, w, 7, 4); ctx.fill();
    ctx.fillStyle = left > 0.3 ? '#5be28a' : left > 0.15 ? '#ffc34d' : '#ff6b5a'; ctx.beginPath(); ctx.roundRect(6, by, Math.max(4, w * left), 7, 4); ctx.fill();
    ctx.textAlign = 'right'; ctx.font = font(12, 700); ctx.fillStyle = '#e6f2ff'; ctx.fillText(`⏱ ${Math.ceil(lv.time - fac.t)}`, w + 2, by + 16);
    world();
  }

  // ---------- 放大鏡：原子裡面空蕩蕩 ----------
  function zoom() {
    if (fac.stage === 'play') return;
    ac(); fac.zoom = 0; tone('sine', 200, 900, 1.2, 0.08); renderPanel();
  }
  function endZoom() {
    if (fac.zoom < 0) return;
    fac.zoom = -1; if (unlock('pea')) { ding(); } renderPanel();
  }
  function drawZoom() {
    const t = fac.zoom, k = ease(clamp(t / 1.6, 0, 1));
    // 1. 一顆原子越變越大，變成足球場
    ctx.globalAlpha = 1 - k;
    shellsAt(0, -210, [2, 4], 2, 0.86 + k * 3, 1.2); nucleus(0, -210, ['p', 'n', 'p', 'n', 'p', 'n', 'p', 'n', 'p', 'n', 'p', 'n'], 8);
    ctx.globalAlpha = 1;
    if (k > 0) {
      ctx.globalAlpha = k;
      const cx = 0, cy = -210, W = 240, H = 150;
      ctx.fillStyle = '#5d6170'; ctx.beginPath(); ctx.ellipse(cx, cy, W, H, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#7a7f92'; ctx.beginPath(); ctx.ellipse(cx, cy, W - 14, H - 12, 0, 0, 7); ctx.fill();
      for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; ctx.fillStyle = ['#ff8a3d', '#94dfe1', '#ffd34d', '#ed9fba'][i % 4]; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (W - 7), cy + Math.sin(a) * (H - 6), 2.4, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#3f9a4e'; ctx.beginPath(); ctx.ellipse(cx, cy, W - 34, H - 30, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.strokeRect(cx - 150, cy - 82, 300, 164); ctx.beginPath(); ctx.moveTo(cx, cy - 82); ctx.lineTo(cx, cy + 82); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, 30, 0, 7); ctx.stroke();
      // 豌豆（原子核）
      const pea = 3 + 2 * Math.sin(time * 4) * 0.2;
      ctx.fillStyle = '#9be36a'; ctx.beginPath(); ctx.arc(cx, cy, pea, 0, 7); ctx.fill();
      if (t > 2.2) { ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx, cy, 12 + 4 * Math.sin(time * 5), 0, 7); ctx.stroke(); }
      // 蚊子（電子）在看台邊飛
      if (t > 3.6) for (let i = 0; i < 6; i++) { const a = time * (0.7 + i * 0.13) + i; const mx = cx + Math.cos(a) * (W - 22), my = cy + Math.sin(a * 1.3) * (H - 20); ctx.strokeStyle = '#1b2530'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx - 4, my); ctx.lineTo(mx + 4, my); ctx.stroke(); ctx.fillStyle = 'rgba(220,240,255,.8)'; ctx.beginPath(); ctx.ellipse(mx - 2, my - 3 - Math.abs(Math.sin(time * 40)) * 2, 3, 1.6, -0.5, 0, 7); ctx.ellipse(mx + 2, my - 3, 3, 1.6, 0.5, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    const step = t < 2.2 ? 0 : t < 3.6 ? 1 : t < 5.4 ? 2 : 3;
    for (let i = 0; i <= step; i++) label(L(ZOOM_LINES[i]), 0, -25 + i * 22 - step * 11 + 10, { size: i === step ? 16 : 13, color: i === step ? '#fff3d6' : '#b9c9d9' });
    if (step >= 1) label(T('🟢 原子核＝豌豆', '🟢 Nucleus = a pea'), 0, -255, { size: 13, color: '#d8ffc2' });
  }

  // ---------- 玩法二：元素宿舍 ----------
  const GX0 = -248, GY0 = -214, CW = 58, RH = 58, DOOR = { x: -150, y: 150 };
  const roomXY = (row, col) => ({ x: GX0 + (col - 0.5) * CW, y: GY0 + (row - 0.5) * RH });
  const exists = (row, col) => !(row === 1 && col > 1 && col < 8);
  const occupant = (row, col) => [...M.RESIDENTS, ...dorm.placed].find((z) => { const r = M.room(z); return r.row === row && r.col === col; }) || null;
  const isPredicted = (row, col) => M.PREDICTED.some((z) => { const r = M.room(z); return r.row === row && r.col === col; });
  function resetDorm() {
    Object.assign(dorm, { placed: [], queue: [...M.NEWCOMERS], cur: null, phase: 'place', mistakes: 0, wrongs: 0, pick: null, salt: false, refuse: false, anim: null, note: '', noteZ: 0, drag: null, hop: 0, shakeT: 0, done: false, stars: 0, last: null });
    nextGuest();
  }
  function nextGuest() {
    dorm.cur = dorm.queue.shift() ?? null; dorm.wrongs = 0; dorm.last = null; dorm.pos = { x: DOOR.x - 160, y: DOOR.y };
    if (dorm.cur) { dorm.hop = 0; }
  }
  /** 把現在的住客放進 (row, col)。回傳 ok／row／col／both／taken／none。 */
  function place(row, col) {
    if (!dorm.cur || dorm.anim?.kind === 'move' || (dorm.phase !== 'place' && dorm.phase !== 'predict')) return 'none';
    ac();
    if (!exists(row, col)) { wrongMove('both', row, col); return 'both'; }
    const occ = occupant(row, col);
    const r = occ ? 'taken' : M.checkRoom(dorm.cur, row, col);
    if (r === 'ok') {
      const z = dorm.cur, to = roomXY(row, col);
      dorm.anim = { kind: 'move', z, from: { ...dorm.pos }, to, t: 0 };
      dorm.last = null; dorm.note = 'ok'; dorm.noteZ = z;
      ding(); renderPanel();
      return 'ok';
    }
    wrongMove(r, row, col);
    return r;
  }
  function wrongMove(r, row, col) {
    dorm.mistakes++; dorm.wrongs++; dorm.last = { why: r, row, col }; dorm.note = 'wrong'; dorm.shakeT = 0.5;
    tone('square', 240, 120, 0.22, 0.12); try { if (!reduce) navigator.vibrate?.(60); } catch { /* 沒有震動也沒關係 */ }
    dorm.pos = { x: DOOR.x, y: DOOR.y }; renderPanel();
  }
  function settled(z) {
    dorm.placed.push(z); dorm.anim = null;
    const r = M.room(z), p = roomXY(r.row, r.col); confettiSmall(p.x, p.y);
    if (dorm.phase === 'place' && !dorm.queue.length) { dorm.cur = null; dorm.phase = 'bond'; dorm.note = 'bond'; tone('sine', 400, 800, 0.4, 0.1); }
    else if (dorm.phase === 'predict' && !dorm.queue.length) { dorm.cur = null; finishDorm(); }
    else nextGuest();
    renderPanel();
  }
  function confettiSmall(x, y) { const cols = ['#ffd34d', '#94dfe1', '#ed9fba', '#c8a8ff']; for (let i = 0; i < 18; i++) { const a = rnd(-Math.PI, 0), v = rnd(40, 140); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(2, 4), rnd(0.8, 1.3), cols[i % 4]); } }
  /** 牽手：先點一位，再點另一位。 */
  function tapBond(z) {
    if (dorm.phase !== 'bond' || !z || dorm.anim) return;
    ac();
    if (!dorm.pick || dorm.pick === z) { dorm.pick = dorm.pick === z ? null : z; pop(660, 0.08); renderPanel(); return; }
    const a = dorm.pick, b = z, r = M.bond(a, b);
    dorm.pick = null; dorm.anim = { kind: r, a, b, t: 0 }; dorm.note = `bond-${r}`; dorm.noteZ = [a, b];
    if (r === 'salt') { dorm.salt = true; ding(); setTimeout(() => ding(), 300); }
    else if (r === 'refuse') { dorm.refuse = true; tone('sine', 500, 300, 0.3, 0.12); setTimeout(() => tone('sine', 400, 250, 0.3, 0.12), 220); }
    else pop(500, 0.1);
    if (dorm.salt && dorm.refuse) setTimeout(() => { if (dorm.phase === 'bond') { dorm.phase = 'predict'; dorm.queue = [...M.PREDICTED]; nextGuest(); dorm.note = 'predict'; tone('sine', 300, 900, 0.8, 0.1); renderPanel(); } }, 2600);
    renderPanel();
  }
  function finishDorm() {
    dorm.done = true; dorm.phase = 'done'; dorm.stars = M.dormStars(dorm.mistakes); dorm.note = 'done';
    if (dorm.stars > dormBest) { dormBest = dorm.stars; save('kidsci-atomlab-dorm', dormBest); }
    confetti(0, -120); ding(); setTimeout(() => ding(), 260); setTimeout(() => pop(1560, 0.1), 520);
    unlock('mendel');
  }
  function stepDorm(dt) {
    stepFx(dt);
    dorm.shakeT = Math.max(0, dorm.shakeT - dt); dorm.hop += dt;
    const a = dorm.anim;
    if (a) {
      a.t += dt;
      if (a.kind === 'move') { const k = ease(clamp(a.t / 0.7, 0, 1)); dorm.pos = { x: mix(a.from.x, a.to.x, k), y: mix(a.from.y, a.to.y, k) - Math.sin(k * Math.PI) * 60 }; if (a.t >= 0.7) settled(a.z); }
      else if (a.t > 2.4) { dorm.anim = null; if (dorm.phase === 'bond') { dorm.note = ''; renderPanel(); } }
    } else if (dorm.cur && !dorm.drag) {
      // 新住客從大門走進來
      dorm.pos.x += (DOOR.x - dorm.pos.x) * Math.min(1, dt * 4); dorm.pos.y += (DOOR.y - dorm.pos.y) * Math.min(1, dt * 4);
    }
  }
  function drawDorm() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#1b2a5a'); g.addColorStop(1, '#3b2a55');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 宿舍大樓
    ctx.fillStyle = '#2a2f4f'; ctx.beginPath(); ctx.roundRect(GX0 - 10, GY0 - 34, CW * 8 + 20, RH * 4 + 44, 14); ctx.fill();
    ctx.fillStyle = '#c0504d'; ctx.beginPath(); ctx.moveTo(GX0 - 18, GY0 - 32); ctx.lineTo(GX0 + CW * 4, GY0 - 54); ctx.lineTo(GX0 + CW * 8 + 18, GY0 - 32); ctx.fill();
    // 欄、列的標示
    for (let col = 1; col <= 8; col++) label(col === 8 ? T('滿', 'Full') : String(col), roomXY(1, col).x, GY0 - 16, { size: 13, color: col === 8 ? '#e3d2ff' : '#ffe3a8' });
    for (let row = 1; row <= 4; row++) label(`${row}`, GX0 - 26, roomXY(row, 1).y, { size: 13, color: '#bfe8ff' });
    label(T('層↓', '↓'), GX0 - 26, GY0 - 16, { size: 10.5, color: '#bfe8ff' });
    const hint = dorm.cur && dorm.wrongs >= 2 ? M.room(dorm.cur) : null;
    const lastBad = dorm.last && dorm.shakeT > 0 ? dorm.last : null;
    for (let row = 1; row <= 4; row++) for (let col = 1; col <= 8; col++) {
      if (!exists(row, col)) continue;
      const { x, y } = roomXY(row, col), z = occupant(row, col), moving = dorm.anim?.kind === 'move' && dorm.anim.z === z;
      const cur = dorm.cursor.row === row && dorm.cursor.col === col && kbd;
      ctx.fillStyle = '#151a33'; ctx.beginPath(); ctx.roundRect(x - CW / 2 + 3, y - RH / 2 + 3, CW - 6, RH - 6, 8); ctx.fill();
      if (z && !moving) {
        const pre = M.RESIDENTS.includes(z);
        let ox = 0, oy = 0;
        const an = dorm.anim;
        if (an && an.kind === 'refuse' && M.isNoble(z) && (z === an.a || z === an.b)) ox = Math.sin(an.t * 30) * 3 * Math.max(0, 1 - an.t / 1.2);
        if (an && an.kind === 'salt' && (z === an.a || z === an.b)) oy = -Math.abs(Math.sin(an.t * 8)) * 6 * Math.max(0, 1 - an.t / 1.5);
        roomCard(x + ox, y + oy, z, pre ? 0.62 : 1, dorm.pick === z);
      } else if (dorm.phase !== 'predict' && dorm.phase !== 'done' && isPredicted(row, col)) {
        ctx.strokeStyle = 'rgba(200,168,255,.6)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5; ctx.strokeRect(x - CW / 2 + 6, y - RH / 2 + 6, CW - 12, RH - 12); ctx.setLineDash([]);
        label('?', x, y, { size: 20, color: '#c8a8ff' });
      } else {
        ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5; ctx.strokeRect(x - CW / 2 + 6, y - RH / 2 + 6, CW - 12, RH - 12); ctx.setLineDash([]);
        if (dorm.phase === 'predict' && isPredicted(row, col)) { ctx.strokeStyle = `rgba(200,168,255,${0.5 + 0.5 * Math.sin(time * 5)})`; ctx.lineWidth = 3; ctx.strokeRect(x - CW / 2 + 4, y - RH / 2 + 4, CW - 8, RH - 8); label('?', x, y, { size: 20, color: '#e3d2ff' }); }
      }
      if (hint && hint.row === row && hint.col === col) { ctx.strokeStyle = `rgba(125,255,166,${0.5 + 0.5 * Math.sin(time * 6)})`; ctx.lineWidth = 3.5; ctx.strokeRect(x - CW / 2 + 2, y - RH / 2 + 2, CW - 4, RH - 4); }
      if (lastBad && lastBad.row === row && lastBad.col === col) { ctx.strokeStyle = '#ff6b5a'; ctx.lineWidth = 3.5; ctx.strokeRect(x - CW / 2 + 2, y - RH / 2 + 2, CW - 4, RH - 4); }
      if (cur) { ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3; ctx.setLineDash([6, 4]); ctx.strokeRect(x - CW / 2 + 1, y - RH / 2 + 1, CW - 2, RH - 2); ctx.setLineDash([]); }
    }
    // 牽手動畫
    const an = dorm.anim;
    if (an && an.kind !== 'move') {
      const A = roomXY(M.room(an.a).row, M.room(an.a).col), B = roomXY(M.room(an.b).row, M.room(an.b).col);
      if (an.kind === 'salt') {
        const from = M.outer(an.a) === 1 ? A : B, to = from === A ? B : A, k = ease(clamp(an.t / 0.9, 0, 1));
        ball(mix(from.x, to.x, k), mix(from.y, to.y, k) - Math.sin(k * Math.PI) * 40, 'e', 7);
        if (an.t > 0.9) { ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(A.x, A.y + 18); ctx.quadraticCurveTo((A.x + B.x) / 2, A.y + 40, B.x, B.y + 18); ctx.stroke(); label(T('🧂 鹽巴！', '🧂 Salt!'), (A.x + B.x) / 2, A.y + 44, { size: 17, color: '#fff3d6' }); }
      } else if (an.kind === 'refuse') {
        const N = M.isNoble(an.a) ? A : B;
        label(T('🙅 我已經滿了！', '🙅 I’m already full!'), N.x, N.y - 40, { size: 14, color: '#e3d2ff' });
      } else {
        label(T('🤔 換一位試試', '🤔 Try someone else'), (A.x + B.x) / 2, (A.y + B.y) / 2 - 30, { size: 14, color: '#fff3d6' });
      }
    }
    // 大廳和新住客
    ctx.fillStyle = '#423a63'; ctx.fillRect(-700, 46, 1400, 400);
    ctx.fillStyle = '#54497c'; ctx.fillRect(-700, 46, 1400, 6);
    if (dorm.cur) {
      const z = dorm.cur, sh = M.shells(z), el = EL(z), moving = dorm.anim?.kind === 'move';
      const k = moving ? mix(0.62, 0.26, clamp(dorm.anim.t / 0.7, 0, 1)) : 0.62 + (sh.length <= 2 ? 0.12 : 0);
      const px = dorm.pos.x + (dorm.shakeT > 0 ? Math.sin(dorm.shakeT * 50) * 8 : 0), py = dorm.pos.y - (moving || dorm.drag ? 0 : Math.abs(Math.sin(dorm.hop * 3)) * 5);
      shellsAt(px, py, sh, sh.length, k, 0.9, { outer: moving ? -1 : sh.length - 1, er: 6.5 });
      const F = FAM[el.f];
      ctx.fillStyle = F.col; ctx.beginPath(); ctx.arc(px, py, 19, 0, 7); ctx.fill();
      ctx.fillStyle = F.ink; ctx.font = font(15); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(el.sym, px, py + 1);
      if (!moving) {
        // 新住客的名牌：一行一行用螢幕上的距離排，手機上才不會擠在一起
        const small = cw < 460, tx = -70, lines = [
          [elName(z), small ? 16 : 19, '#fff3d6'],
          ...(small ? [] : [[T(`${z} 個質子・${z} 個電子`, `${z} protons, ${z} electrons`), 13, '#cfe3f1']]),
          [T(`電子有 ${sh.length} 層 → 第 ${sh.length} 橫排`, `${sh.length} shell${sh.length > 1 ? 's' : ''} → row ${sh.length}`), small ? 13.5 : 15, '#bfe8ff'],
          [T(`最外層 ${sh[sh.length - 1]} 個${M.isNoble(z) ? '（滿了）' : ''}`, `${sh[sh.length - 1]} in outer shell${M.isNoble(z) ? ' (full)' : ''}`), small ? 13.5 : 15, '#ffe08a'],
        ];
        if (dorm.wrongs < 1) lines[lines.length - 2][0] = T(`電子有 ${sh.length} 層`, `${sh.length} electron shell${sh.length > 1 ? 's' : ''}`);
        let py0 = sy(small ? DOOR.y - 30 : DOOR.y) - lines.reduce((a, l) => a + l[1] * 1.45, 0) / 2 + lines[0][1] * 0.7;
        for (const [text, size, color] of lines) { label(text, tx, wy(py0), { size, color, align: 'left' }); py0 += size * 1.45; }
      }
    } else if (dorm.phase === 'bond') {
      label(T('🤝 牽手時間：先點一位，再點另一位', '🤝 Hand-holding time: tap one, then another'), 0, 110, { size: 15, color: '#fff3d6' });
      if (dorm.pick) label(T(`選了 ${elName(dorm.pick)}，再點一位`, `Picked ${elName(dorm.pick)}, now tap another`), 0, 140, { size: 13.5, color: '#ffe08a' });
    } else if (dorm.phase === 'done') {
      label(T('🏅 宿舍住滿了！', '🏅 The dormitory is full!'), 0, 110, { size: 20, color: '#ffd34d' });
      label('★'.repeat(dorm.stars) + '☆'.repeat(3 - dorm.stars), 0, 150, { size: 30, color: '#ffd34d' });
    }
    drawFx();
  }
  function roomCard(x, y, z, alpha, picked) {
    const el = EL(z), F = FAM[el.f];
    ctx.globalAlpha = alpha;
    ctx.fillStyle = F.col; ctx.beginPath(); ctx.roundRect(x - CW / 2 + 5, y - RH / 2 + 5, CW - 10, RH - 10, 7); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = F.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = font(18); ctx.fillText(el.sym, x, y - 2);
    ctx.font = font(9.5, 700); ctx.fillText(String(z), x - CW / 2 + 13, y - RH / 2 + 13);
    ctx.font = font(lang ? 8.5 : 10, 700); ctx.fillText(L(el.name), x, y + 16, CW - 12);
    if (picked) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.roundRect(x - CW / 2 + 3, y - RH / 2 + 3, CW - 6, RH - 6, 8); ctx.stroke(); }
    if (dorm.phase === 'bond' && !dorm.pick && z === 11 && !dorm.salt) { ctx.strokeStyle = `rgba(255,211,77,${0.5 + 0.5 * Math.sin(time * 6)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x - CW / 2 + 2, y - RH / 2 + 2, CW - 4, RH - 4, 9); ctx.stroke(); }
  }
  function roomAt(px, py) {
    const x = wx(px), y = wy(py), col = Math.floor((x - GX0) / CW) + 1, row = Math.floor((y - GY0) / RH) + 1;
    return row >= 1 && row <= 4 && col >= 1 && col <= 8 && exists(row, col) ? { row, col } : null;
  }

  // ---------- 版面 ----------
  const starHtml = (n) => `<span class="stars">${'★'.repeat(n)}<i>${'☆'.repeat(3 - n)}</i></span>`;
  function factoryTalk() {
    const lv = lvNow(), c = fac.c, nd = M.need(c, lv), q = M.charge(c);
    if (fac.zoom >= 0) return T('🔍 <b>放大看看原子裡面</b>……原子核在正中間，電子在很遠很遠的外面繞。', '🔍 <b>Zooming in on an atom</b>… the nucleus sits in the middle and the electrons whizz around far, far outside.');
    if (fac.stage === 'ready') return L(READY[lv.id]) + (fac.fails ? T(' 不需要的積木會有<b>紅色圈圈</b>。', ' Blocks you do not need get a <b>red ring</b>.') : '');
    if (fac.stage === 'win') return fac.demo ? T('看到了嗎？<b>需要的就跑過去接，夠了的就閃開</b>。換你試試看！', 'See? <b>Run to catch what you need and dodge what you have enough of.</b> Your turn!') : L(WIN[lv.id]) + (fac.fresh === 'body' ? T(' 你拿到一張<b>紀錄卡</b>！', ' You got a <b>record card</b>!') : '');
    if (fac.stage === 'fail') return `${FAIL[fac.result](lv, fac.wrongZ)} ${L(FIX[fac.result])}${fac.fresh === 'gold' ? T(' 古時候的人想把鉛變成金，其實就是要改質子的數量！你拿到一張<b>紀錄卡</b>。', ' People long ago wanted to turn lead into gold, and that really means changing the number of protons! You got a <b>record card</b>.') : ''}`;
    if (fac.noteT > 0 && fac.note === 'heavy') return T(`多了一個中子，還是<b>${L(EL(lv.z).name)}</b>喔！只是變成比較重的兄弟（叫「同位素」）。中子再多就危險了！`, `An extra neutron, and it is still <b>${L(EL(lv.z).name).toLowerCase()}</b>! Just a heavier sibling (an “isotope”). Any more neutrons would be risky!`);
    if (fac.noteT > 0 && fac.note.startsWith('full-')) {
      const t = fac.note.slice(5);
      return t === 'p' ? T(`<b>質子夠了！</b>這樣就是${L(EL(lv.z).name)}。現在要<b>閃開紅色的🔴</b>，不然會變身！`, `<b>Enough protons!</b> That makes it ${L(EL(lv.z).name).toLowerCase()}. Now <b>dodge the red 🔴</b> or it will transform!`)
        : t === 'e' ? T('<b>電子夠了！</b>跟訂單一樣多。多的<b>藍色🔵要閃開</b>。', '<b>Enough electrons!</b> Just what the order says. <b>Dodge any more blue 🔵</b>.')
          : T('<b>中子夠了！</b>原子核黏好了。小心<b>灰色的⚪</b>。', '<b>Enough neutrons!</b> The nucleus is held together. Watch out for the <b>grey ⚪</b>.');
    }
    if (fac.demo) return T('看隊長示範：<b>需要的跑過去接，夠了的閃開</b>。', 'Watch the Captain: <b>catch what you need, dodge what you have enough of</b>.');
    if (lv.charge && q > 0 && nd.e > 0) return T(`原子帶<b>正電 +${q}</b>，電子🔵會被<b>吸過來</b>！`, `The atom is <b>positive, +${q}</b>, so electrons 🔵 get <b>pulled in</b>!`);
    if (lv.charge && q < 0 && nd.p > 0) return T(`原子帶<b>負電 −${-q}</b>，質子🔴會被<b>吸過來</b>，電子會被推開。`, `The atom is <b>negative, −${-q}</b>, so protons 🔴 get <b>pulled in</b> and electrons get pushed away.`);
    const miss = ['p', 'n', 'e'].filter((t) => nd[t] > 0).map((t) => `${PART[t].ico}${nd[t]}`).join(' ');
    return T(`還差 ${miss}。左右拖動原子去接！`, `Still need ${miss}. Drag the atom to catch them!`);
  }
  function dormTalk() {
    const z = dorm.cur;
    if (dorm.phase === 'done') return T(`<b>宿舍住滿了！</b>你用的就是門得列夫的方法：照規律排好，就連還沒發現的元素都猜得到。現在週期表一共有 ${M.DATES.elements} 種元素。`, `<b>The dormitory is full!</b> You used Mendeleev’s method: arrange things by their pattern and you can even predict elements nobody has found yet. Today the periodic table has ${M.DATES.elements} elements.`);
    if (dorm.note === 'wrong' && z && dorm.last) {
      const r = M.room(z), sh = M.shells(z), why = dorm.last.why;
      if (why === 'taken') return T('那間<b>已經有人住了</b>！再數一次電子。', 'That room is <b>already taken</b>! Count the electrons again.');
      const rowMsg = T(`牠的電子有 <b>${r.row} 層</b>，要住<b>第 ${r.row} 橫排</b>。`, `Its electrons fill <b>${r.row} shell${r.row > 1 ? 's' : ''}</b>, so it lives in <b>row ${r.row}</b>.`);
      const colMsg = M.isNoble(z) ? T('牠<b>最外層已經住滿了</b>，是惰性氣體，要住<b>最右邊</b>那一排。', 'Its <b>outer shell is already full</b>, so it is a noble gas and lives in the <b>far-right</b> column.') : T(`牠最外層有 <b>${sh[sh.length - 1]} 個</b>電子，要住<b>第 ${r.col} 直排</b>。`, `It has <b>${sh[sh.length - 1]}</b> electron${sh[sh.length - 1] > 1 ? 's' : ''} in its outer shell, so it lives in <b>column ${r.col}</b>.`);
      return `${T('<b>住錯了！</b>', '<b>Wrong room!</b> ')}${why === 'row' ? rowMsg : why === 'col' ? colMsg : rowMsg + colMsg}${dorm.wrongs >= 2 ? T(' 綠色框框就是牠的房間。', ' The green box is its room.') : ''}`;
    }
    if (dorm.note === 'bond-salt') return T('<b>鈉把最外層的 1 個電子送給氯</b>，兩個都滿意了，緊緊牽在一起：這就是<b>鹽巴</b>（氯化鈉）！', '<b>Sodium gives its 1 outer electron to chlorine.</b> Both are happy and hold on tight: that is <b>salt</b> (sodium chloride)!');
    if (dorm.note === 'bond-refuse') return T('<b>惰性氣體不牽手！</b>牠最外層已經住滿了，什麼都不缺，所以很少跟別人變成分子。', '<b>Noble gases do not hold hands!</b> Their outer shell is already full and they need nothing, so they hardly ever join others in molecules.');
    if (dorm.note === 'bond-other') return T('牠們也有別的牽手方法（像一起分享電子），不過今天先找<b>鈉和氯</b>，還有試試<b>惰性氣體</b>。', 'They can join in other ways too (like sharing electrons), but today, find <b>sodium and chlorine</b>, and try a <b>noble gas</b>.');
    if (dorm.phase === 'bond') {
      if (!dorm.salt) return T('房間都住好了！<b>牽手時間</b>：鈉最外層只有 1 個電子，好想送給別人；氯差 1 個就滿了。<b>點鈉，再點氯</b>！', 'Everyone has a room! <b>Hand-holding time</b>: sodium has just 1 outer electron it wants to give away, and chlorine is 1 short of full. <b>Tap sodium, then chlorine</b>!');
      return T('再試試看：點一位住客，再點一位<b>惰性氣體</b>（最右邊那排），牠會願意牽手嗎？', 'Now try this: tap anyone, then a <b>noble gas</b> (the far-right column). Will it hold hands?');
    }
    if (dorm.phase === 'predict') return z === 31 ? T(`<b>${M.DATES.mendeleev} 年，門得列夫</b>排表的時候留了空房間，說「鋁的下面會有新元素」。<b>${M.DATES.gallium} 年</b>，真的找到了<b>鎵</b>！數數牠的電子，放進去。`, `<b>In ${M.DATES.mendeleev}, Mendeleev</b> left empty rooms in his table and said “a new element will go under aluminium”. <b>In ${M.DATES.gallium}</b> they really found <b>gallium</b>! Count its electrons and put it in.`)
      : T(`<b>${M.DATES.germanium} 年</b>又找到<b>鍺</b>，就是門得列夫說會在矽下面的元素！放進最後一間空房間。`, `<b>In ${M.DATES.germanium}</b> they found <b>germanium</b>, the element Mendeleev said would sit under silicon! Put it in the last empty room.`);
    if (dorm.note === 'ok' && dorm.placed.length) return T(`<b>住進去了！</b>${elName(dorm.noteZ)}找到房間。下一位：<b>${elName(z)}</b>。`, `<b>Moved in!</b> ${elName(dorm.noteZ)} has a room. Next: <b>${elName(z)}</b>.`);
    return T('這是<b>元素宿舍</b>（週期表）！<b>橫排</b>＝電子有幾層，<b>直排</b>＝最外層有幾個電子，最外層住滿的住<b>最右邊</b>。數數看新住客的電子，<b>點牠要住的房間</b>（也可以把牠拖過去）。', 'This is the <b>element dormitory</b> (the periodic table)! The <b>row</b> is how many electron shells it has, the <b>column</b> is how many electrons are in its outer shell, and atoms with a full outer shell live on the <b>far right</b>. Count the newcomer’s electrons and <b>tap its room</b> (or drag it there).');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('原子紀錄卡', 'Atom record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${fac.fresh === r.id ? ' fresh' : ''}${fac.showRec === r.id ? ' on' : ''}" aria-pressed="${fac.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${r.tag}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${fac.showRec ? `<p class="fact">${REC[fac.showRec].ico} ${records.includes(fac.showRec) ? L(REC[fac.showRec].text) : T(`還沒拿到。${L(REC[fac.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[fac.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'factory') {
      const lv = lvNow(), top = unlockedLevel(), st = fac.stage, z = fac.zoom >= 0;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${z ? `<button class="cta next" id="zoomdone" type="button">✅ ${T('看懂了！', 'Got it!')}</button>` : ''}
        ${!z && st === 'ready' ? `<button class="cta" id="go" type="button">⚛️ ${T(`開工！做出${L(EL(lv.z).name)}`, `Start! Make ${L(EL(lv.z).name).toLowerCase()}`)}</button>` : ''}
        ${!z && st === 'play' ? `<div class="pad">
            <button class="pm hold" id="left" type="button" aria-label="${T('往左', 'Move left')}" ${fac.demo ? 'disabled' : ''}>◀</button>
            <div class="order" id="order"></div>
            <button class="pm hold" id="right" type="button" aria-label="${T('往右', 'Move right')}" ${fac.demo ? 'disabled' : ''}>▶</button>
          </div>
          <p class="keys">${T('也可以在畫面上左右拖，或用鍵盤 ← →', 'You can also drag on the picture, or use the ← → keys')}</p>` : ''}
        ${!z && st === 'win' ? `<div class="result"><div class="head"><span class="big">${fac.demo ? '👀' : LEVEL_TEXT[lv.id].ico}</span><h3>${fac.demo ? T('隊長示範完成', 'Demo complete') : T(`第 ${fac.lv + 1} 關過關！`, `Level ${fac.lv + 1} cleared!`)}${fac.demo ? '' : starHtml(fac.stars.n)}<small>${L(LEVEL_TEXT[lv.id].who)}：${elName(lv.z)}</small></h3></div>
            ${fac.demo ? '' : `<ul class="crit"><li class="on">⚛️ ${T('做對元素', 'Right element')}</li><li class="${fac.stars.exact ? 'on' : ''}">⚪ ${T('中子剛好', 'Exact neutrons')}</li><li class="${fac.stars.quick ? 'on' : ''}">⏱ ${T('做得很快', 'Quick work')}</li></ul>`}</div>
          ${fac.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : fac.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[fac.lv + 1].id].who)}要${L(EL(M.LEVELS[fac.lv + 1].z).name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[fac.lv + 1].id].who)} wants ${L(EL(M.LEVELS[fac.lv + 1].z).name).toLowerCase()} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再做一次（拿更多星星）', 'Again (for more stars)')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：元素宿舍 →', 'Next: the element dormitory →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再做一次', 'Make it again')}</button>`}` : ''}
        ${!z && st === 'fail' ? `<button class="cta" id="retry" type="button">🔧 ${T('再做一次', 'Try again')}</button>${fac.fails >= 2 && !fac.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${!z && st !== 'play' ? `<button class="ghost wide" id="zoom" type="button">🔍 ${T('原子裡面有多空？用放大鏡看看', 'How empty is an atom? Use the magnifier')}</button>` : ''}
        <div class="levels four" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${fac.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${starHtml(best[i] || 0)}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => start());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#zoom')?.addEventListener('click', zoom);
      $('#zoomdone')?.addEventListener('click', endZoom);
      $('#nextlv')?.addEventListener('click', () => selectLevel(fac.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('dorm'));
      bindHold($('#left'), (on) => { fac.held = on ? -1 : fac.held === -1 ? 0 : fac.held; });
      bindHold($('#right'), (on) => { fac.held = on ? 1 : fac.held === 1 ? 0 : fac.held; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      facKey = ''; updateFactory();
    } else {
      const z = dorm.cur, st = dorm.phase, el = z && EL(z);
      const nPlaced = dorm.placed.filter((k) => M.NEWCOMERS.includes(k)).length, nPred = dorm.placed.filter((k) => M.PREDICTED.includes(k)).length;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${dormTalk()}</p></div>
        ${z ? `<div class="guest"><span class="tile" style="background:${FAM[el.f].col};color:${FAM[el.f].ink}"><small>${z}</small>${el.sym}</span>
            <div><b>${L(el.name)}</b><span>${L(FAM[el.f].name)}</span><span class="sh">${T('電子：', 'Electrons: ')}${M.shells(z).map((n, i, a) => (i === a.length - 1 ? `<em>${n}</em>` : n)).join(' · ')}</span></div></div>
          <div class="rule"><span>↔️ ${T('橫排＝電子有幾層', 'Row = number of shells')}</span><span>↕️ ${T('直排＝最外層幾個', 'Column = electrons in outer shell')}</span></div>` : ''}
        ${st === 'bond' ? `<div class="pairs">${[[11, 17], [11, 10], [17, 18]].map(([a, b]) => `<button type="button" class="ghost" data-pair="${a},${b}">🤝 ${elName(a)} + ${elName(b)}</button>`).join('')}</div>` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🏅</span><b>${T('元素宿舍管理員', 'Dormitory manager')}</b>${starHtml(dorm.stars)}<span>${T(`放錯 ${dorm.mistakes} 次`, `${dorm.mistakes} wrong move${dorm.mistakes === 1 ? '' : 's'}`)}</span></div><button class="ghost" id="dormagain" type="button">⟲ ${T('重新整理宿舍', 'Start the dormitory again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${nPlaced >= M.NEWCOMERS.length ? 'done' : ''}">🏠 ${T('幫新住客找到房間', 'Find rooms for the newcomers')}<em>${nPlaced} / ${M.NEWCOMERS.length}</em></li>
          <li class="${dorm.salt ? 'done' : ''}">🧂 ${T('讓鈉和氯牽手變成鹽巴', 'Get sodium and chlorine to make salt')}</li>
          <li class="${dorm.refuse ? 'done' : ''}">🙅 ${T('請惰性氣體牽手看看', 'Ask a noble gas to hold hands')}</li>
          <li class="${nPred >= 2 ? 'done' : ''}">🔮 ${T('門得列夫的空房間', "Mendeleev's empty rooms")}<em>${nPred} / 2</em></li>
        </ul>
        <div class="legend">${Object.values(FAM).map((f) => `<span><i style="background:${f.col}"></i>${L(f.name)}</span>`).join('')}</div>
        ${dexHtml()}`;
      $('#dormagain')?.addEventListener('click', () => { resetDorm(); pop(600, 0.1); renderPanel(); });
      panel.querySelectorAll('[data-pair]').forEach((b) => { b.onclick = () => { if (dorm.anim) return; const [a, c] = b.dataset.pair.split(',').map(Number); dorm.pick = a; tapBond(c); }; });
      canvas?.setAttribute('aria-label', z ? T(`元素宿舍（週期表）。新住客：${L(el.name)}，電子 ${M.shells(z).join('、')}。用方向鍵選房間，按 Enter 放進去。`, `Element dormitory (periodic table). Newcomer: ${L(el.name)}, electrons ${M.shells(z).join(', ')}. Use the arrow keys to choose a room and Enter to place it.`) : T('元素宿舍（週期表）', 'Element dormitory (periodic table)'));
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { fac.showRec = fac.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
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
  let facKey = '';
  function updateFactory() {
    if (tab !== 'factory' || !$('#talk')) return;
    const lv = lvNow(), c = fac.c, talk = factoryTalk();
    const key = `${talk}|${c.p},${c.n},${c.e}|${fac.stage}`;
    if (key === facKey) return; facKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const o = $('#order');
    if (o) o.innerHTML = ['p', 'n', 'e'].filter((t) => lv.types.includes(t)).map((t) => { const want = t === 'n' ? lv.n : lv.z; return `<span class="${c[t] === want ? 'ok' : c[t] > want ? 'over' : ''}">${PART[t].ico}<b>${c[t]}/${want}</b><small>${L(PART[t].name)}</small></span>`; }).join('');
    canvas?.setAttribute('aria-label', T(`原子積木工廠。訂單：${elName(lv.z)}。現在有 ${c.p} 個質子、${c.n} 個中子、${c.e} 個電子。用左右方向鍵移動原子。`, `Atom block factory. Order: ${elName(lv.z)}. Now ${c.p} protons, ${c.n} neutrons, ${c.e} electrons. Use the left and right arrow keys to move the atom.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (fac.stage === 'play') resetRun();
    fac.zoom = -1; dorm.drag = null;
    tab = next; stopRoar(); $('#float').replaceChildren(); fx.length = 0;
    $('.stage').classList.toggle('dormmode', tab === 'dorm');
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  let kbd = false;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('宇宙超級積木', "The universe's super building blocks")}</p>
          <h1>${T('<em>原子</em>積木工廠', 'The <em>atom</em> block factory')}</h1>
          <p class="sub">${T('世界上所有東西都是原子小積木拼成的。接住質子、中子、電子，照訂單做出元素，再幫它們住進週期表宿舍！', 'Everything in the world is built from tiny atom blocks. Catch protons, neutrons and electrons to make the elements on the order, then move them into the periodic table dormitory!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="factory" aria-selected="${tab === 'factory'}"><span class="n">1</span><span class="t">⚛️ ${T('原子積木工廠', 'Atom block factory')}<small>${T('接積木、做元素', 'Catch blocks, make elements')}</small></span></button>
          <button type="button" role="tab" data-tab="dorm" aria-selected="${tab === 'dorm'}"><span class="n">2</span><span class="t">🏠 ${T('元素宿舍', 'Element dormitory')}<small>${T('週期表的房間', 'Rooms in the periodic table')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage${tab === 'dorm' ? ' dormmode' : ''}" aria-label="${T('微觀世界', 'The tiny world')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('原子的三個祕密', 'Three atom secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🪪</div><h3>${T('質子是身分證', 'Protons are the ID card')}</h3><p>${T('原子中間的原子核有質子和中子，外面有電子在繞。質子有幾個，就決定是哪一種元素：6 個一定是碳、8 個一定是氧。中子多一個少一個，還是同一種元素。', 'In the middle of an atom is a nucleus of protons and neutrons, with electrons whizzing around outside. The number of protons decides the element: 6 is always carbon, 8 is always oxygen. One neutron more or less, and it is still the same element.')}</p></article>
            <article><div class="ico">🏟️</div><h3>${T('原子裡空蕩蕩', 'Atoms are mostly empty')}</h3><p>${T('如果原子像足球場那麼大，原子核只有一顆豌豆大，電子像在看台邊飛的蚊子。原子核的大小大約只有整個原子的十萬分之一，可是原子的重量幾乎都在它身上。', 'If an atom were the size of a football stadium, the nucleus would be a pea and the electrons would be like mosquitoes near the stands. The nucleus is only about a hundred-thousandth of the atom across, yet nearly all the weight is in it.')}</p></article>
            <article><div class="ico">🏠</div><h3>${T('週期表是元素宿舍', 'The periodic table is a dormitory')}</h3><p>${T(`${M.DATES.mendeleev} 年，門得列夫把元素排成表，還留下空格預言新元素，後來真的找到鎵和鍺。現在週期表有 ${M.DATES.elements} 種元素，最後面的都是科學家在實驗室裡做出來的。`, `In ${M.DATES.mendeleev} Mendeleev arranged the elements in a table and left gaps to predict new ones, and gallium and germanium really turned up. Today there are ${M.DATES.elements} elements, and the last ones were all made by scientists in laboratories.`)}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：元素的身分證、門得列夫的宿舍地圖、孤僻的惰性氣體，還有你身體裡最多的積木。也可以聽 EP.53〈萬物的小積木與宇宙隱形大力士〉和 EP.55〈原子積木與空空的足球場〉。', 'This experiment game goes with this episode of Science Good Listen: the ID card of an element, Mendeleev’s dormitory map, the loner noble gases and the building block your body has most of. Also try EP.53 (the tiny building blocks of everything) and EP.55 (atom blocks and the empty football stadium).')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的原子實驗島聽故事', 'Listen on Atom Lab Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/53/">EP.53</a><a class="link-btn alt" href="https://play.kidsci.app/ep/55/">EP.55</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); facKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const local = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    canvas.onpointerdown = (e) => {
      kbd = false;
      const p = local(e);
      if (tab === 'factory') {
        if (fac.zoom >= 0) { endZoom(); return; }
        if (fac.stage === 'ready') { start(); }
        if (fac.stage === 'play' && !fac.demo) { ac(); fac.tx = clamp(wx(p.x), -M.X_MAX, M.X_MAX); fac.drag = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
        return;
      }
      ac();
      if (dorm.phase === 'bond') { const r = roomAt(p.x, p.y); if (r) tapBond(occupant(r.row, r.col)); return; }
      if (!dorm.cur || dorm.anim?.kind === 'move') return;
      if (Math.hypot(wx(p.x) - dorm.pos.x, wy(p.y) - dorm.pos.y) < 70) { dorm.drag = { moved: false }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } return; }
      const r = roomAt(p.x, p.y); if (r) place(r.row, r.col);
    };
    canvas.onpointermove = (e) => {
      const p = local(e);
      if (tab === 'factory') { if (fac.drag && fac.stage === 'play' && !fac.demo) fac.tx = clamp(wx(p.x), -M.X_MAX, M.X_MAX); return; }
      if (dorm.drag) { dorm.drag.moved = true; dorm.pos = { x: wx(p.x), y: wy(p.y) }; }
    };
    canvas.onpointerup = canvas.onpointercancel = (e) => {
      fac.drag = false;
      if (tab === 'dorm' && dorm.drag) {
        const p = local(e), moved = dorm.drag.moved; dorm.drag = null;
        const r = roomAt(p.x, p.y);
        if (moved && r) place(r.row, r.col);
      }
    };
    canvas.onkeydown = (e) => {
      if (tab !== 'dorm') return;
      const cu = dorm.cursor, k = e.key;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) {
        e.preventDefault(); kbd = true;
        let { row, col } = cu;
        do {
          if (k === 'ArrowUp') row = row > 1 ? row - 1 : 4; else if (k === 'ArrowDown') row = row < 4 ? row + 1 : 1;
          else if (k === 'ArrowLeft') col = col > 1 ? col - 1 : 8; else col = col < 8 ? col + 1 : 1;
        } while (!exists(row, col));
        dorm.cursor = { row, col };
      } else if ((k === 'Enter' || k === ' ') && kbd) {
        e.preventDefault();
        if (dorm.phase === 'bond') tapBond(occupant(cu.row, cu.col)); else place(cu.row, cu.col);
      } else if (k === 'Enter' || k === ' ') { e.preventDefault(); kbd = true; }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：← → 移動原子；開始前按空白鍵或 Enter 開工
  const K_LEFT = ['ArrowLeft', 'a', 'A'], K_RIGHT = ['ArrowRight', 'd', 'D'];
  window.addEventListener('keydown', (e) => {
    if (tab !== 'factory' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (fac.stage === 'play' && !fac.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec]')) return;
      if (K_LEFT.includes(e.key)) { fac.keys = -1; e.preventDefault(); } else if (K_RIGHT.includes(e.key)) { fac.keys = 1; e.preventDefault(); }
    } else if (fac.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { start(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (K_LEFT.includes(e.key) && fac.keys === -1) fac.keys = 0;
    if (K_RIGHT.includes(e.key) && fac.keys === 1) fac.keys = 0;
  });
  window.addEventListener('blur', () => { fac.keys = 0; fac.held = 0; fac.drag = false; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'factory') { stepFactory(dt); drawFactory(); } else { stepDorm(dt); drawDorm(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared.length) { fac.lv = unlockedLevel(); }
  resetDorm();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__atomlab = { fac, dorm, M, start, retry, demo, give, zoom, endZoom, selectLevel, setTab, place, tapBond, resetDorm, play(i) { if (i !== undefined) { fac.lv = i; } resetRun(); fac.auto = true; start(); }, placeCur() { const r = M.room(dorm.cur); return place(r.row, r.col); }, get records() { return records; }, get cleared() { return cleared; }, get best() { return best; }, get cam() { return cam; } };
})();
