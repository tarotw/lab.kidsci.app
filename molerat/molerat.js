'use strict';
// 裸鼴鼠地底王國：用門牙挖隧道、接力把土踢出去、吃塊莖留一半、果糖模式撐過缺氧、派兵鼠擋蛇（挖隧道接力），
// 再到王國大門分辨自己家的方言（王國方言）。規則和數字來自 molerat-model.js。
(() => {
  const C = window.CONFIG, M = window.MoleratModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'dig';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    first: { ico: '🥔', name: ['第一條隧道', 'The first tunnel'], short: ['第一條', 'First'] },
    treasure: { ico: '🍠', name: ['塊莖寶藏', 'Tuber treasure'], short: ['塊莖', 'Tubers'] },
    deep: { ico: '🫁', name: ['深處缺氧', 'Deep and airless'], short: ['缺氧', 'No air'] },
    snake: { ico: '🐍', name: ['蛇入侵', 'Snake attack'], short: ['蛇', 'Snake'] },
    kingdom: { ico: '👑', name: ['真實的地底王國', 'A real underground kingdom'], short: ['大王國', 'Kingdom'] },
  };
  const READY = {
    first: ['你是挖土隊最前面的裸鼴鼠！<b>按住畫面</b>，牠就往你手指的方向用門牙挖。背後的土滿了就按 <b>🦶 踢土</b>，大家一個傳一個，從洞口踢出去。找到<b>塊莖</b>就過關！', 'You are the mole-rat at the front of the digging team! <b>Hold the screen</b> and it digs with its front teeth towards your finger. When the soil behind you fills up, press <b>🦶 Kick</b>: the team passes it back, one to the next, and kicks it out of the hole. Find the <b>tuber</b> to win!'],
    treasure: ['王國肚子餓了，要吃飽 <b>2 個塊莖</b>。碰到塊莖<b>按住就會吃</b>，吃到<b>綠色</b>就放開。<b>不要吃過紅線</b>：留一點，塊莖才會再長大。', 'The kingdom is hungry: fill up on <b>2 tubers</b>. Touch a tuber and <b>keep holding to eat</b>, then let go in the <b>green</b>. <b>Never eat past the red line</b>: leave some so the tuber can grow back.'],
    deep: ['塊莖在很深的地方，中間有一片<b>空氣很少</b>的紫色地方。氧氣快沒了就按 <b>🍬 果糖模式</b>：心跳變慢、動作變慢，用果糖撐過去！', 'The tuber is very deep, past a purple patch where there is <b>hardly any air</b>. When oxygen runs low, press <b>🍬 Fructose mode</b>: your heart slows, you move slowly, and fructose gets you through!'],
    snake: ['每次把土踢出去，<b>洞口會開一下子</b>。地面上有<b>蛇</b>的時候要小心！蛇鑽進來就按 <b>🛡️ 派兵鼠</b>，不要讓牠爬到女王的巢。', 'Every time soil is kicked out, <b>the hole stays open for a moment</b>. Watch out when a <b>snake</b> is up on the ground! If it slips in, press <b>🛡️ Send a soldier</b> before it reaches the queen’s nest.'],
    kingdom: ['最後一關：真實的地底王國什麼都有！長長的隧道、2 個塊莖、缺氧的深處，還有好幾條蛇。在東非乾乾的草原底下，裸鼴鼠就是這樣過日子的。', 'Last level: a real underground kingdom has it all! A long tunnel, 2 tubers, an airless deep patch and several snakes. This is everyday life for naked mole-rats under the dry grasslands of East Africa.'],
  };
  const FAIL = {
    surface: ['<b>噗！頭鑽出地面了！</b>裸鼴鼠幾乎看不見，地面上又曬，還有老鷹。', '<b>Pop! Your head came out of the ground!</b> Naked mole-rats can hardly see, the sun is hot up there, and there are hawks.'],
    eatall: ['<b>塊莖被吃光光，死掉了！</b>它不會再長大，王國以後就沒東西吃了。', '<b>The tuber was eaten up and died!</b> It will never grow back, so the kingdom will run out of food.'],
    faint: ['<b>沒有氧氣，昏倒了！</b>同伴把你拖回巢裡休息。', '<b>Out of oxygen, you fainted!</b> Your friends dragged you back to the nest to rest.'],
    sugar: ['<b>果糖也用完了，昏倒了！</b>果糖模式只能撐一下子。', '<b>The fructose ran out too, and you fainted!</b> Fructose mode only lasts a short while.'],
    snake: ['<b>蛇鑽進女王的巢了！</b>大家嚇得到處跑。', '<b>The snake got into the queen’s nest!</b> Everyone is scattering in panic.'],
  };
  const FIX = {
    surface: ['改進：看地面下的<b>黃色虛線</b>，不要挖得比它還高。', 'Fix: watch the <b>yellow dashed line</b> under the ground and never dig above it.'],
    eatall: ['改進：吃到<b>綠色</b>就放開手指，不要碰到紅線。', 'Fix: let go as soon as you reach the <b>green</b>, before the red line.'],
    faint: ['改進：在紫色的地方，氧氣快沒了就按 <b>🍬 果糖模式</b>。', 'Fix: in the purple patch, press <b>🍬 Fructose mode</b> when oxygen runs low.'],
    sugar: ['改進：氧氣快沒了再開果糖，開了就<b>一直往前挖</b>，不要停。', 'Fix: switch on fructose when oxygen is nearly gone, then <b>keep digging forward</b> without stopping.'],
    snake: ['改進：地面上有蛇時先別踢土；蛇鑽進來就馬上按 <b>🛡️ 派兵鼠</b>。', 'Fix: do not kick soil while a snake is up top, and if one slips in, press <b>🛡️ Send a soldier</b> at once.'],
  };
  const WIN = {
    first: ['<b>找到塊莖了！</b>你用門牙挖、用腳往後踢，嘴唇在門牙後面關起來，所以一點土都沒吃到。', '<b>You found the tuber!</b> You dug with your teeth and kicked with your feet, and your lips closed behind your teeth, so you did not swallow any soil.'],
    treasure: ['<b>王國吃飽了！</b>真的裸鼴鼠也會留一部分塊莖，再用土蓋回去，讓它繼續長。', '<b>The kingdom is full!</b> Real naked mole-rats also leave part of a tuber and cover it with soil so it keeps growing.'],
    deep: ['<b>撐過去了！</b>2017 年的研究發現，裸鼴鼠在完全沒有氧氣的地方可以撐 18 分鐘，靠的就是果糖。', '<b>You made it through!</b> A 2017 study found that naked mole-rats can survive 18 minutes with no oxygen at all, thanks to fructose.'],
    snake: ['<b>王國安全了！</b>真的兵鼠會擋在隧道裡咬蛇，工鼠也會很快把洞口用土堵起來。', '<b>The kingdom is safe!</b> Real soldiers block the tunnel and bite snakes, and workers quickly plug the hole with soil.'],
    kingdom: ['<b>你是地底王國的英雄！</b>挖土、接力、分食物、撐過缺氧、打退蛇，一個王國就是這樣一起活下去的。', '<b>You are a hero of the underground kingdom!</b> Digging, passing soil, sharing food, surviving without air and fighting off snakes: this is how a whole kingdom stays alive together.'],
  };
  const REC = {
    colony: { ico: '👑', name: ['地底下的王國', 'An underground kingdom'], text: ['Jarvis 在肯亞研究後發表：一個王國只有一隻女王生寶寶，其他的幫忙挖土、照顧寶寶、保護家，就像螞蟻和蜜蜂，叫「真社會性」。', 'After fieldwork in Kenya, Jarvis reported that only one queen in a colony has babies, while the others dig, look after the pups and guard the home, like ants and bees. This is called “eusociality”.'], how: ['過第 1 關', 'Clear level 1'] },
    pain: { ico: '🌶️', name: ['不怕辣、不怕酸', 'No burn from chilli or acid'], text: ['研究發現，酸和辣椒素碰到裸鼴鼠的皮膚，牠們好像沒什麼感覺。皮膚裡的神經少了一種傳遞疼痛的物質（P 物質）。', 'A study found that acid and chilli’s capsaicin on their skin hardly seem to bother naked mole-rats. The nerves in their skin lack a pain-signalling substance called substance P.'], how: ['失敗一次', 'Fail once'] },
    cancer: { ico: '🧬', name: ['很少得癌症', 'Rarely gets cancer'], text: ['牠們的細胞外面有超大分子的玻尿酸，跟很少得癌症有關。不過 2016 年動物園也發現過得癌症的裸鼴鼠，所以是「很少」，不是「不會」。', 'Their cells are wrapped in extra-large hyaluronan, which is linked to their low cancer rate. But zoos reported naked mole-rats with cancer in 2016, so it is “rarely”, not “never”.'], how: ['過第 2 關', 'Clear level 2'] },
    fructose: { ico: '🍬', name: ['果糖模式', 'Fructose mode'], text: ['在完全沒有氧氣的地方，裸鼴鼠會昏過去、心跳變得很慢，改用果糖當能量，可以撐 18 分鐘，回到空氣裡又醒過來。科學家說這有點像植物。', 'With no oxygen at all, naked mole-rats pass out and their hearts slow right down. They switch to fructose for energy and can last 18 minutes, waking up again back in the air. Scientists say this is a little like a plant.'], how: ['過第 3 關', 'Clear level 3'] },
    ageless: { ico: '⏳', name: ['不會越老越危險', 'Age is not a danger'], text: ['研究了三千多隻裸鼴鼠的紀錄：牠們死亡的機率不會隨著年紀變大。有的活超過 37 年，老鼠大多只活 2、3 年。', 'Records of more than three thousand naked mole-rats showed that their chance of dying does not go up as they get older. Some live past 37 years, while mice mostly live 2 or 3.'], how: ['過第 5 關', 'Clear level 5'] },
    dialect: { ico: '🗣️', name: ['王國方言', 'Kingdom dialects'], text: ['科學家錄了 3 萬 6 千多個啾啾聲：每個王國都有自己的方言。從別的王國抱來的寶寶，長大會說新家的方言。', 'Scientists recorded more than 36,000 chirps: every colony has its own dialect. Pups moved to another colony grow up speaking their new home’s dialect.'], how: ['方言第 1 回合', 'Dialect round 1'] },
    queen: { ico: '👃', name: ['女王香水', 'The queen’s perfume'], text: ['以前用女王的尿和墊料做實驗都沒效，科學家以為是女王推擠、欺負其他雌鼠。2026 年的研究找到女王身上一種特別的氣味，讓其他雌鼠先不生寶寶。', 'Experiments with the queen’s urine and bedding did not work, so scientists thought she ruled by shoving and bullying. In 2026 a study found a special odour on the queen that stops other females from breeding.'], how: ['方言第 3 回合', 'Dialect round 3'] },
  };
  const DIALECT_NAME = { hill: ['山形', 'hill'], rise: ['往上', 'rising'], fall: ['往下', 'falling'], valley: ['山谷形', 'valley'], wave: ['波浪', 'wave'] };
  const ROUND_TEXT = [
    { ico: '🚪', name: ['守門', 'Guard the gate'], intro: ['你是守門的兵鼠！每個王國的<b>啾啾聲</b>都有自己的方言。先按 <b>🔊 聽我們家的</b>，記住右上角黃色的「聲音形狀」。', 'You are the soldier at the gate! Every kingdom’s <b>chirp</b> has its own dialect. First press <b>🔊 Hear our chirp</b> and remember the yellow “sound shape” at the top right.'] },
    { ico: '🍼', name: ['收養的寶寶', 'The adopted pup'], intro: ['這回合有一隻<b>從隔壁王國抱來</b>、在我們家長大的寶寶。牠說哪一種方言呢？聽聽看再決定！', 'This round there is a pup <b>brought from the next kingdom</b> and raised in ours. Which dialect will it speak? Listen before you decide!'] },
    { ico: '👑', name: ['新女王、新方言', 'New queen, new dialect'], intro: ['新女王上任了！大家的啾啾聲又變整齊，可是形狀<b>跟以前不一樣</b>了。先聽新的方言，再守門。', 'A new queen has taken over! Everyone’s chirps are neat again, but the shape is <b>different from before</b>. Listen to the new dialect, then guard the gate.'] },
  ];

  // ---------- 狀態 ----------
  let records = load('kidsci-molerat-records', []).filter((k) => REC[k]);
  let best = load('kidsci-molerat-best', {}); if (typeof best !== 'object' || !best) best = {};
  let talkDone = load('kidsci-molerat-talk', {}); if (typeof talkDone !== 'object' || !talkDone) talkDone = {};
  const cleared = () => Object.keys(best).map(Number).filter((i) => M.LEVELS[i] && best[i] > 0);
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared().length ? Math.max(...cleared()) + 1 : 0);
  const cg = { lv: 0, s: M.start(0), stage: 'ready', held: { cv: false, px: 0, py: 0 }, keys: { x: 0, y: 0, l: 0, r: 0, u: 0, d: 0 }, demo: false, auto: false, fails: 0, tries: 1, endT: 0, stars: 0, newBest: false, fresh: null, showRec: null, touched: false, camX: 0, warned: {} };
  const tk = { r: 0, stage: 'intro', i: 0, mistakes: 0, correct: 0, last: null, ref: null, cur: null, walk: 0, out: 0, heard: false, play: -1, playT: 0, seed: 1, messT: 0 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-molerat-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor();
        comp.threshold.value = -14; comp.ratio.value = 6;
        audio.out = a.createGain(); audio.out.gain.value = 0.6;
        audio.out.connect(comp).connect(a.destination);
        const n = a.sampleRate, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; lastOut = (lastOut + 0.02 * w) / 1.02; d[i] = lastOut * 3 + w * 0.3; }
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
  function burst(type, f0, f1, dur, gain, delay = 0, q = 0.8) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  }
  const pop = (f = 520, g = 0.14) => tone('sine', f, f * 0.4, 0.18, g);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  const crunch = () => burst('bandpass', 900 + rnd(500), 300, 0.07, 0.06, 0, 1.2);
  const thump = () => { tone('sine', 140, 60, 0.18, 0.22); burst('lowpass', 600, 120, 0.2, 0.18); };
  /** 啾啾聲：音高照著 5 個點的形狀走 */
  function playChirp(pts, delay = 0) {
    const a = ac(); if (!a) return;
    const n = 40, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) { const u = i / (n - 1) * 4, k = Math.min(3, Math.floor(u)), f = u - k; curve[i] = 1300 + 2300 * mix(pts[k], pts[k + 1], f * f * (3 - 2 * f)); }
    const t = a.currentTime + delay, dur = 0.55;
    for (const [type, mul, gain] of [['sine', 1, 0.16], ['triangle', 2, 0.025]]) {
      const o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueCurveAtTime(curve.map((v) => v * mul), t, dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.03); g.gain.setValueAtTime(gain, t + dur - 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
    }
  }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const SKY = 92, VIEW_H = 397;              // 世界的上面 92 格是天空（放計量條），一共看 397 格高
  let cam = { s: 1, ox: 0, oy: 0 };
  // 王國方言的版面：寬畫面和直的畫面（手機）不一樣
  const WIDE = { W: 600, H: 375, ref: [340, 14, 248, 112], vis: [12, 120, 248, 112], ty: 272, gate: 330, nest: 510, vStop: 268, vIn: 470, prog: [12, 24] };
  const TALL = { W: 400, H: 330, ref: [206, 30, 186, 104], vis: [8, 30, 186, 104], ty: 240, gate: 236, nest: 345, vStop: 172, vIn: 330, prog: [8, 12] };
  let TL = WIDE;
  function fit() {
    if (tab === 'dig') { const s = ch / VIEW_H; cam = { s, ox: -cg.camX * s, oy: SKY * s }; }
    else { TL = cw / ch < 1.25 ? TALL : WIDE; const s = Math.min(cw / TL.W, ch / TL.H); cam = { s, ox: (cw - TL.W * s) / 2, oy: (ch - TL.H * s) / 2 }; }
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  const viewW = () => cw / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 420;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
  }
  function world() { const j = shake > 0 ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  /** 在世界座標 (x, y) 寫字（字的大小用螢幕的點） */
  function label(text, x, y, { size = 13, color = '#fff', align = 'center', weight = 700, outline = 'rgba(30,16,8,.88)', scr = false } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = cw - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    const px = clamp(scr ? x : sx(x), lo, Math.max(lo, hi)), py = scr ? y : sy(y);
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, py);
    ctx.fillStyle = color; ctx.fillText(text, px, py);
    world();
  }
  function floatText(text, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; if (big) el.className = 'big';
    el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 60, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'dirt' || p.kind === 'confetti') p.vy += (p.kind === 'dirt' ? 300 : 110) * dt;
      if (p.kind === 'confetti') p.vx *= 1 - dt * 1.5;
      if (p.kind === 'dust') { p.r += dt * 10; p.vy -= 6 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = Math.min(1, (p.life / p.max) * 2);
      if (p.kind === 'dirt') { ctx.fillStyle = `rgba(${p.col || '120,78,44'},${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'dust') { ctx.fillStyle = `rgba(190,150,110,${0.35 * p.life / p.max})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = a; ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,236,140,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'heart') { ctx.globalAlpha = a; ctx.font = `${p.r}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(p.col, p.x, p.y); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#f2a7a0', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(70, 240); puff(x + rnd(-20, 20), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(2.5, 5), rnd(1.4, 2.4), cols[i % cols.length]); }
  }

  // ---------- 畫裸鼴鼠 ----------
  // (0,0) 是身體中間，面向 +x；門牙在 +19。o.chomp 0–1 門牙動、o.scale、o.pale 昏倒、o.glow 果糖模式、o.kickT 後腳踢
  function rat(x, y, ang, o = {}) {
    const sc = o.scale || 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); if (Math.cos(ang) < 0) ctx.scale(1, -1); ctx.scale(sc, sc);
    if (o.glow) { const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 30); g.addColorStop(0, `rgba(255,150,220,${o.glow})`); g.addColorStop(1, 'rgba(255,150,220,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fill(); }
    const body = o.pale ? '#e8d6d0' : o.col || '#f3aaa0', dark = o.pale ? '#bfa9a3' : '#d98479';
    // 尾巴、腳
    ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-14, 1); ctx.quadraticCurveTo(-20, 3 + Math.sin(time * 6) * 1.5, -24, 1); ctx.stroke();
    const k = o.kickT ? Math.sin(o.kickT * 30) * 5 : 0, w = o.walk ? Math.sin(time * 18) * 2 : 0;
    ctx.lineWidth = 2.6;
    for (const [lx, d] of [[-9, k - w], [7, w]]) { ctx.beginPath(); ctx.moveTo(lx, 5); ctx.lineTo(lx - 2 + d, 9.5); ctx.stroke(); }
    // 身體
    ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(-1, 0, 15, 7.6, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(12, -0.5, 7.5, 6.2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(160,80,72,.45)'; ctx.lineWidth = 0.9;
    for (const wx0 of [-8, -3, 2]) { ctx.beginPath(); ctx.arc(wx0, -2, 6, -1.2, -0.4); ctx.stroke(); }
    // 嘴唇（在門牙後面關起來）和門牙
    const c = (o.chomp || 0) * 2.2;
    ctx.fillStyle = '#fff4c8'; ctx.strokeStyle = '#b89b5a'; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.roundRect(17, -4.4 - c, 6, 2.6, 1); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(17, 1.8 + c, 5.5, 2.6, 1); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(17.6, -0.2, 1.8, 2.6, 0, 0, 7); ctx.fill();
    // 小眼睛、鬍鬚
    ctx.fillStyle = '#3a1d18'; ctx.beginPath(); ctx.arc(13, -3.4, o.pale ? 0.6 : 1, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 0.5;
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(15, d * 1.6); ctx.lineTo(23, d * 4.5); ctx.stroke(); }
    if (o.soldier) { ctx.strokeStyle = '#ffb45c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(-1, 0, 16.5, 9, 0, 0, 7); ctx.stroke(); }
    ctx.restore();
    if (o.crown) { ctx.font = `${12 * sc}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👑', x + 2 * sc, y - 11 * sc); }
  }

  // ---------- 地底的背景 ----------
  const PEBBLES = Array.from({ length: 260 }, () => ({ x: rnd(-40, 1300), y: rnd(8, 300), r: rnd(1, 3.2), c: Math.random() < 0.5 ? 'rgba(60,34,18,.45)' : 'rgba(190,140,90,.28)' }));
  const GRASS = Array.from({ length: 180 }, (_, i) => ({ x: i * 8 - 40 + rnd(4), h: rnd(4, 11) }));
  function ground(len, rain = false) {
    const x0 = -60, x1 = len + 120;
    // 天空和太陽
    let g = ctx.createLinearGradient(0, -SKY, 0, 0);
    g.addColorStop(0, '#8fc6e8'); g.addColorStop(1, '#f4ddb0');
    ctx.fillStyle = g; ctx.fillRect(x0 - 400, -SKY - 10, x1 - x0 + 800, SKY + 10);
    ctx.fillStyle = 'rgba(255,236,170,.9)'; ctx.beginPath(); ctx.arc(cg.camX + viewW() - 90, -46, 13, 0, 7); ctx.fill();
    // 金合歡樹
    for (const tx of [150, 520, 900]) { ctx.fillStyle = '#5b4a2e'; ctx.fillRect(tx - 2, -30, 4, 30); ctx.fillStyle = '#6f8a3c'; ctx.beginPath(); ctx.ellipse(tx, -32, 26, 7, 0, 0, 7); ctx.fill(); }
    // 土
    g = ctx.createLinearGradient(0, 0, 0, M.MAXY + 10);
    g.addColorStop(0, '#9b6b3e'); g.addColorStop(0.45, '#7b5030'); g.addColorStop(1, '#4b2d19');
    ctx.fillStyle = g; ctx.fillRect(x0 - 400, 0, x1 - x0 + 800, M.MAXY + 30);
    for (const p of PEBBLES) { if (p.x > len + 60) continue; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    // 草
    ctx.fillStyle = '#b9a35a'; ctx.fillRect(x0 - 400, -3, x1 - x0 + 800, 4);
    ctx.strokeStyle = '#8f8a3c'; ctx.lineWidth = 1.4;
    for (const gr of GRASS) { if (gr.x > len + 100) break; ctx.beginPath(); ctx.moveTo(gr.x, -1); ctx.lineTo(gr.x + 2, -1 - gr.h); ctx.stroke(); }
    if (rain) { /* 保留：之後可以加下雨 */ }
  }
  function rock(x, y, r) {
    ctx.fillStyle = '#6d6a66'; ctx.beginPath();
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283, rr = r * (0.9 + 0.1 * Math.sin(k * 2.7 + x)); ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.35, r * 0.45, r * 0.25, -0.4, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(30,24,20,.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - r * 0.2, y + r * 0.1); ctx.lineTo(x + r * 0.3, y + r * 0.4); ctx.stroke();
  }
  function plant(x, dead) {
    ctx.strokeStyle = dead ? '#8c7a5a' : '#5d8b35'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + 3, -12, x, -24); ctx.stroke();
    ctx.fillStyle = dead ? '#9c8a62' : '#79b046';
    for (const [dx, dy, a] of [[-7, -14, -0.5], [7, -18, 0.5], [-5, -24, -0.3], [5, -26, 0.4]]) { ctx.beginPath(); ctx.ellipse(x + dx, y0(dy, dead), 6, 2.6, a + (dead ? 0.9 * Math.sign(a) : 0), 0, 7); ctx.fill(); }
  }
  const y0 = (dy, dead) => (dead ? dy * 0.6 : dy);
  /** 塊莖：外皮紫褐色，裡面被吃掉的地方變成淺色的洞；旁邊有吃了多少的表（綠色區、紅線） */
  function tuber(tb, idx, showMeter) {
    const { x, y, r } = tb;
    ctx.strokeStyle = tb.dead ? '#7b6a55' : '#8a6a3a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, y - r * 0.8); ctx.lineTo(x, 0); ctx.stroke(); // 根連到地面上的植物
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r * 1.2);
    g.addColorStop(0, tb.dead ? '#a89c8c' : '#c58a6a'); g.addColorStop(1, tb.dead ? '#6f665c' : '#7a3f4a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, r * 1.15, r, 0.15, 0, 7); ctx.fill();
    if (tb.eat > 0) { ctx.fillStyle = tb.done ? 'rgba(120,78,44,.9)' : '#f4e3c0'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.0 * Math.sqrt(tb.eat), r * 0.85 * Math.sqrt(tb.eat), 0.15, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(60,20,30,.5)'; for (const [dx, dy] of [[-0.5, 0.3], [0.4, -0.4], [0.6, 0.5]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, 1.4, 0, 7); ctx.fill(); }
    if (tb.done) label('✅', x, y, { size: 18 });
    if (showMeter && !tb.done && !tb.dead && tb.eat > 0) {
      // 半圓的表：0 → 40%（黃）→ 75%（綠）→ 紅線
      const R = r + 13, a0 = Math.PI * 1.05, a1 = Math.PI * 1.95, at = (v) => a0 + (a1 - a0) * v;
      ctx.lineWidth = 6; ctx.lineCap = 'butt';
      ctx.strokeStyle = 'rgba(20,10,6,.6)'; ctx.beginPath(); ctx.arc(x, y, R, a0, a1); ctx.stroke();
      ctx.strokeStyle = 'rgba(110,230,140,.55)'; ctx.beginPath(); ctx.arc(x, y, R, at(M.EAT_OK), at(M.EAT_MAX)); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,90,70,.6)'; ctx.beginPath(); ctx.arc(x, y, R, at(M.EAT_MAX), a1); ctx.stroke();
      ctx.strokeStyle = tb.eat >= M.EAT_OK ? '#6dff9c' : '#ffd34d'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(x, y, R, a0, at(Math.min(1, tb.eat))); ctx.stroke();
      ctx.strokeStyle = '#ff5a46'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x + Math.cos(at(M.EAT_MAX)) * (R - 6), y + Math.sin(at(M.EAT_MAX)) * (R - 6)); ctx.lineTo(x + Math.cos(at(M.EAT_MAX)) * (R + 6), y + Math.sin(at(M.EAT_MAX)) * (R + 6)); ctx.stroke();
      if (tb.eat >= M.EAT_OK) label(T('放開！', 'Let go!'), x, y - r - 26, { size: 15, color: '#7dffa6' });
    }
    void idx;
  }

  // ---------- 玩法一：挖隧道接力 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  function resetDig() {
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', endT: 0, demo: false, auto: false, stars: 0, newBest: false, touched: false, acc: 0, warned: {} });
    cg.held = { cv: false, px: 0, py: 0 }; cg.keys = { l: 0, r: 0, u: 0, d: 0 };
    cg.camX = 0; parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'dig' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetDig(); pop(560, 0.1); renderPanel();
  }
  function startDig(demo = false) {
    if (cg.stage === 'dig') return;
    ac(); if (cg.stage !== 'ready') resetDig();
    cg.demo = !!demo; cg.stage = 'dig'; cg.showRec = null;
    tone('sine', 300, 620, 0.3, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (cg.stage === 'dig') return; cg.tries++; resetDig(); startDig(); }
  function demo() { if (cg.stage === 'dig') return; resetDig(); startDig(true); }
  function doKick() { if (cg.stage !== 'dig' || cg.demo || cg.auto) return; ac(); M.kick(cg.s); }
  function doFruct() { if (cg.stage !== 'dig' || cg.demo || cg.auto) return; ac(); M.toggleFruct(cg.s, lvNow()); renderPanel(); }
  function doSoldier() { if (cg.stage !== 'dig' || cg.demo || cg.auto) return; ac(); M.sendSoldier(cg.s, lvNow()); }
  function inputDir() {
    const s = cg.s;
    const kx = cg.keys.r - cg.keys.l, ky = cg.keys.d - cg.keys.u;
    if (kx || ky) return { x: kx, y: ky };
    if (cg.held.cv) {
      const tx = wx(cg.held.px), ty = wy(cg.held.py), dx = tx - s.x, dy = ty - s.y;
      if (Math.hypot(dx, dy) > 10) return { x: dx, y: dy };
    }
    return null;
  }
  function finish() {
    const s = cg.s, lv = lvNow(); cg.endT = 0; cg.fresh = null;
    cg.held.cv = false; cg.keys = { l: 0, r: 0, u: 0, d: 0 };
    if (s.end === 'win') {
      cg.stage = 'win'; cg.stars = M.stars(s, lv);
      const tb = s.tubers.reduce((a, t) => (Math.hypot(t.x - s.x, t.y - s.y) < Math.hypot(a.x - s.x, a.y - s.y) ? t : a));
      confetti(tb.x, tb.y - 20); ding(); setTimeout(ding, 260); buzz([40, 40, 80]);
      floatText(lv.goal === 'touch' ? T('找到了！', 'Found it!') : T('吃飽了！', 'Full up!'), tb.x, tb.y - 40, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-molerat-best', best); }
        const card = { first: 'colony', treasure: 'cancer', deep: 'fructose', kingdom: 'ageless' }[lv.id];
        if (card) unlock(card);
      }
    } else {
      cg.stage = 'fail'; cg.fails++;
      thump(); buzz(s.end === 'snake' ? [120, 60, 160] : 140); if (!reduce) shake = 0.5;
      if (s.end === 'surface') { for (let i = 0; i < 30; i++) puff(s.x + rnd(-6, 6), -2, rnd(-90, 90), rnd(-200, -60), 'dirt', rnd(1.5, 3.5), rnd(0.6, 1.2)); tone('sawtooth', 900, 1400, 0.4, 0.05, 0.3); }
      if (s.end === 'eatall') tone('sine', 400, 120, 0.7, 0.14);
      if (s.end === 'faint' || s.end === 'sugar') { tone('sine', 500, 90, 1.1, 0.14); }
      if (s.end === 'snake') { burst('highpass', 4000, 2500, 0.6, 0.12); tone('square', 300, 200, 0.3, 0.06, 0.1); }
      if (!cg.demo) unlock('pain');
    }
    renderPanel();
  }
  function handleEvents() {
    const s = cg.s;
    while (s.ev.length) {
      const e = s.ev.shift();
      if (e === 'kick') { burst('lowpass', 500, 120, 0.12, 0.2); for (let i = 0; i < 6; i++) puff(s.x - Math.cos(s.ang) * 16, s.y - Math.sin(s.ang) * 16 + 4, -Math.cos(s.ang) * rnd(30, 90) + rnd(-20, 20), rnd(-40, 10), 'dirt', rnd(1.2, 2.6), rnd(0.3, 0.5)); }
      else if (e === 'volcano') { tone('sine', 220, 110, 0.12, 0.1); burst('bandpass', 700, 300, 0.15, 0.1); for (let i = 0; i < 14; i++) puff(M.HOLE_X + rnd(-3, 3), -4, rnd(-50, 50), rnd(-190, -90), 'dirt', rnd(1.5, 3.2), rnd(0.6, 1.1)); }
      else if (e === 'fed') { ding(); buzz(40); const tb = s.tubers.filter((t) => t.done).reduce((a, t) => (!a || Math.hypot(t.x - s.x, t.y - s.y) < Math.hypot(a.x - s.x, a.y - s.y) ? t : a), null); if (tb) { floatText(T('吃飽 +1', 'Fed +1'), tb.x, tb.y - 30); for (let i = 0; i < 6; i++) puff(tb.x + rnd(-10, 10), tb.y - 10, rnd(-20, 20), rnd(-60, -30), 'heart', 12, 1.2, '💗'); } }
      else if (e === 'fructOn') { tone('sine', 300, 180, 0.5, 0.1); floatText(T('🍬 果糖模式！', '🍬 Fructose mode!'), s.x, s.y - 30); }
      else if (e === 'sugarOut') { tone('sine', 300, 120, 0.4, 0.12); }
      else if (e === 'snakeCome') { burst('highpass', 3800, 3000, 0.5, 0.06); if (!cg.warned.snake) { cg.warned.snake = 1; floatText(T('🐍 蛇來了！', '🐍 Snake!'), M.HOLE_X + 60, -20); } }
      else if (e === 'snakeIn') { burst('highpass', 4200, 2400, 0.7, 0.1); buzz([60, 40, 60]); floatText(T('🐍 鑽進來了！', '🐍 It got in!'), M.HOLE_X + 50, 60); }
      else if (e === 'soldier') { tone('square', 260, 380, 0.15, 0.08); }
      else if (e === 'bite') { const p = M.pointAt(s.trail, s.cum, s.sol ? s.sol.d : 70); thump(); tone('square', 600, 200, 0.12, 0.1); buzz(80); if (!reduce) shake = 0.3; for (let i = 0; i < 14; i++) puff(p.x, p.y, rnd(-90, 90), rnd(-90, 60), 'spark', rnd(1.2, 2.6), rnd(0.3, 0.6)); floatText(T('🛡️ 趕走了！', '🛡️ Chased off!'), p.x + 40, p.y - 20); }
      else if (e === 'snakeGone') { /* 洞口堵起來了，蛇走掉 */ }
    }
  }
  function stepDig(dt) {
    stepParts(dt);
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'dig') {
      let a;
      if (cg.demo || cg.auto) { a = M.autopilot(s, lv); if (a.kick) M.kick(s); if (a.fruct) M.toggleFruct(s, lv); if (a.soldier) M.sendSoldier(s, lv); }
      else { a = { dir: inputDir() }; if (a.dir) cg.touched = true; }
      cg.acc = (cg.acc || 0) + dt;
      while (cg.acc >= DT && !s.end) { cg.acc -= DT; M.step(s, a, DT, lv); }
      if (s.digging && Math.random() < dt * 20) { crunch(); puff(s.x + Math.cos(s.ang) * 18, s.y + Math.sin(s.ang) * 18, rnd(-30, 30), rnd(-40, 0), 'dirt', rnd(1, 2.2), rnd(0.25, 0.45)); }
      if (s.eating >= 0 && Math.random() < dt * 10) { tone('triangle', 500 + rnd(200), 300, 0.06, 0.05); }
      if (s.bonk && Math.random() < dt * 4) tone('sine', 160, 90, 0.08, 0.08);
      handleEvents();
      if (s.end) finish();
      updateDig();
    } else if (cg.stage !== 'ready') { cg.endT += dt; handleEvents(); }
    // 鏡頭跟著挖的那一隻
    const vw = viewW(), target = clamp((s.end === 'snake' ? M.NEST.x : s.x) - vw * 0.42, -30, Math.max(-30, lv.len + 50 - vw));
    cg.camX += (target - cg.camX) * (reduce ? 1 : Math.min(1, dt * 4));
  }
  function drawSnake(pts, open) {
    if (pts.length < 2) return;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#4a3418'; ctx.lineWidth = 8; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke();
    ctx.strokeStyle = '#b5793a'; ctx.lineWidth = 5.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(60,40,20,.6)'; ctx.lineWidth = 2; ctx.setLineDash([3, 5]); ctx.stroke(); ctx.setLineDash([]);
    const [hx, hy] = pts[0], [nx, ny] = pts[1], a = Math.atan2(hy - ny, hx - nx);
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
    ctx.fillStyle = '#9b5f2a'; ctx.beginPath(); ctx.ellipse(2, 0, 7, 5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c0703a'; ctx.beginPath(); ctx.moveTo(7, -2); ctx.lineTo(11, 0); ctx.lineTo(7, 2); ctx.fill(); // 尖尖的嘴
    ctx.fillStyle = '#1b1208'; ctx.beginPath(); ctx.arc(3, -2.6, 1.2, 0, 7); ctx.fill();
    if (open || Math.sin(time * 9) > 0.3) { ctx.strokeStyle = '#e0303a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(16, 0); ctx.lineTo(18, -2); ctx.moveTo(16, 0); ctx.lineTo(18, 2); ctx.stroke(); }
    ctx.restore();
  }
  function drawDig() {
    const lv = lvNow(), s = cg.s, hint = cg.fails > 0;
    ground(lv.len);
    // 缺氧區
    for (const [x0, y0z, x1, y1] of lv.zones) {
      ctx.fillStyle = `rgba(150,90,210,${0.28 + 0.05 * Math.sin(time * 2)})`; ctx.fillRect(x0, y0z, x1 - x0, y1 - y0z);
      ctx.strokeStyle = 'rgba(210,170,255,.7)'; ctx.setLineDash([6, 5]); ctx.lineWidth = 1.5; ctx.strokeRect(x0, y0z, x1 - x0, y1 - y0z); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(235,215,255,.35)'; for (let k = 0; k < 10; k++) { const bx = x0 + ((k * 53 + time * 12) % (x1 - x0)), by = y1 - ((k * 37 + time * 20) % (y1 - y0z)); ctx.beginPath(); ctx.arc(bx, by, 2 + (k % 3), 0, 7); ctx.fill(); }
      label(T('😵 空氣很少', '😵 Hardly any air'), (x0 + x1) / 2, y0z + 16, { size: narrow ? 12 : 13, color: '#f1e1ff' });
    }
    // 地面下的警戒線
    ctx.strokeStyle = hint ? 'rgba(255,220,80,.95)' : 'rgba(255,220,80,.45)'; ctx.lineWidth = hint ? 2 : 1.2; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(60, M.BREACH + 4); ctx.lineTo(lv.len + 40, M.BREACH + 4); ctx.stroke(); ctx.setLineDash([]);
    // 石頭、植物、塊莖
    for (const [x, y, r] of lv.rocks) rock(x, y, r);
    s.tubers.forEach((tb, i) => { plant(tb.x, tb.dead); tuber(tb, i, lv.goal === 'eat'); });
    // 隧道
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const path = () => { ctx.beginPath(); s.trail.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.lineTo(s.x, s.y); };
    ctx.strokeStyle = '#2b170c'; ctx.lineWidth = 2 * M.DIG_R + 1; path(); ctx.stroke();
    ctx.strokeStyle = '#3d2414'; ctx.lineWidth = 2 * M.DIG_R - 6; path(); ctx.stroke();
    // 巢
    const N = M.NEST;
    ctx.fillStyle = '#2b170c'; ctx.beginPath(); ctx.ellipse(N.x, N.y, 38, 20, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#a58b4f'; ctx.beginPath(); ctx.ellipse(N.x, N.y + 12, 34, 7, 0, 0, 7); ctx.fill();
    const panic = s.end === 'snake';
    rat(N.x - 14 + (panic ? Math.sin(time * 20) * 4 : 0), N.y + 2, 0.1, { scale: 1.25, crown: true, walk: panic });
    for (const [dx, dy, a] of [[12, 5, 3.0], [20, 2, 0.4], [5, 8, 2.6]]) rat(N.x + dx + (panic ? Math.sin(time * 25 + dx) * 6 : 0), N.y + dy, a, { scale: 0.55, walk: panic });
    // 洞口和土堆小火山
    const mh = 5 + Math.min(26, s.mound * 1.1), open = s.holeT > 0;
    ctx.fillStyle = '#8a5d36'; ctx.beginPath(); ctx.moveTo(M.HOLE_X - mh * 1.8, 0); ctx.quadraticCurveTo(M.HOLE_X - mh * 0.6, -mh, M.HOLE_X - 5, -mh); ctx.lineTo(M.HOLE_X + 5, -mh); ctx.quadraticCurveTo(M.HOLE_X + mh * 0.6, -mh, M.HOLE_X + mh * 1.8, 0); ctx.fill();
    ctx.fillStyle = open ? '#1a0d06' : '#6e4a2a'; ctx.beginPath(); ctx.ellipse(M.HOLE_X, -mh, 6, 2.6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = open ? '#1a0d06' : '#6e4a2a'; ctx.fillRect(M.HOLE_X - 6, -mh, 12, mh + 2);
    const meterOn = cg.stage === 'dig' && s.snakes.some((n) => n.st === 'in' || n.st === 'flee' || n.st === 'sniff' || (n.st === 'come' && n.x > M.HOLE_X - 150));
    if (lv.snakes.length && !meterOn) label(open ? T('洞口開著！', 'Hole open!') : T('洞口堵好了', 'Hole plugged'), M.HOLE_X + 44, -10, { size: 11.5, color: open ? '#ffb4a0' : '#d8f5d0' });
    // 土球往後傳
    for (const b of s.balls) { const p = M.pointAt(s.trail, s.cum, b.d); ctx.fillStyle = '#8a5d36'; ctx.beginPath(); ctx.arc(p.x, p.y, 4.6, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,220,170,.35)'; ctx.beginPath(); ctx.arc(p.x - 1.4, p.y - 1.4, 1.6, 0, 7); ctx.fill(); }
    // 挖土隊（跟在後面排成一列）
    const tot = s.cum[s.cum.length - 1] + Math.hypot(s.x - s.trail[s.trail.length - 1][0], s.y - s.trail[s.trail.length - 1][1]);
    for (let k = 1; k <= 4; k++) {
      const d = tot - 21 * k; if (d < M.NEST_D + 8) break;
      const p = M.pointAt(s.trail, s.cum, d), near = s.balls.some((b) => Math.abs(b.d - d) < 12);
      rat(p.x, p.y, p.a, { scale: 0.85, kickT: near ? time : 0, walk: s.moving });
    }
    // 兵鼠
    if (s.sol) { const p = M.pointAt(s.trail, s.cum, s.sol.d); rat(p.x, p.y, p.a + (s.sol.st === 'back' ? 0 : Math.PI), { scale: 1.15, soldier: true, walk: s.sol.st !== 'guard', chomp: s.sol.st === 'guard' ? 0.5 + 0.5 * Math.sin(time * 12) : 0 }); if (s.sol.st === 'guard') label('🛡️', p.x + 16, p.y - 14, { size: 14 }); }
    // 蛇
    for (const n of s.snakes) {
      if (n.st === 'come' || n.st === 'sniff' || n.st === 'leave') {
        const dirx = n.st === 'leave' ? -1 : 1, pts = [];
        for (let k = 0; k < 12; k++) pts.push([n.x - dirx * k * 6, -4 + Math.sin(time * 8 - k * 0.9) * (n.st === 'sniff' ? 1 : 2.4)]);
        drawSnake(pts, n.st === 'sniff');
        if (n.st === 'sniff') label(T('🐍 聞聞洞口……', '🐍 Sniffing the hole…'), n.x + 62, 24, { size: 12.5, color: '#ffd9a8' });
      } else if (n.st === 'in' || n.st === 'flee') {
        const pts = [];
        for (let k = 0; k < 12; k++) { const d = n.st === 'in' ? n.d - k * 6 : n.d + k * 6; if (d < -40) break; const p = d >= 0 ? M.pointAt(s.trail, s.cum, d) : { x: M.HOLE_X, y: d }; pts.push([p.x + Math.sin(time * 10 - k) * 1.6, p.y]); }
        drawSnake(pts, true);
      }
    }
    // 挖的那一隻
    const chomp = s.digging || s.eating >= 0 ? 0.5 + 0.5 * Math.sin(time * 28) : 0;
    const faint = s.end === 'faint' || s.end === 'sugar';
    if (s.end === 'surface') { // 頭鑽出地面
      rat(s.x, Math.min(s.y, 2), -Math.PI / 2, { chomp: 0 });
      const k = Math.min(1, cg.endT / 1.2);
      label('🦅', s.x + mix(160, 14, k), mix(-80, -24, k), { size: 30 });
    } else {
      ctx.fillStyle = 'rgba(255,240,200,.22)'; ctx.beginPath(); ctx.ellipse(s.x, s.y, 22, 14, s.ang, 0, 7); ctx.fill();
      rat(s.x, s.y, s.ang, { scale: 1.12, chomp, pale: faint, glow: s.fruct ? 0.45 + 0.25 * Math.sin(time * 3) : 0, kickT: s.kickT > 0 ? time : 0 });
      if (s.t < 3 && !s.end) label(T('你', 'You'), s.x, s.y - 20, { size: 13, color: '#fff3d6' });
    }
    if (s.fruct) { const beat = (Math.sin(time * Math.PI * 1.6) > 0.85) ? 1.25 : 1; label('💗', s.x + 4, s.y - 22, { size: 14 * beat }); }
    if (faint) label('😵💫', s.x, s.y - 22, { size: 18 });
    if (s.end === 'eatall') { const tb = s.tubers.find((t) => t.dead); if (tb) label(T('😢 塊莖死掉了', '😢 The tuber died'), tb.x, tb.y - tb.r - 22, { size: 14, color: '#ffd0c4' }); }
    // 嘴唇關門（第 1 關的提示）
    if (lv.id === 'first' && s.digging && s.t < 6) label(T('嘴唇在門牙後面關起來，不吃土', 'Lips close behind the teeth: no dirt in'), s.x, s.y + 26, { size: 11.5, color: '#fff3d6' });
    drawParts();
    // 「按住這裡挖」的提示
    if ((cg.stage === 'ready' || (cg.stage === 'dig' && !cg.touched && !cg.demo && !cg.auto))) {
      const tb = s.tubers[0], k = 0.5 + 0.5 * Math.sin(time * 4);
      const px = s.x + 46, py = s.y + (tb.y > s.y + 10 ? 30 : 0);
      ctx.strokeStyle = `rgba(255,243,214,${0.4 + 0.5 * k})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, 8 + 6 * k, 0, 7); ctx.stroke();
      label('👆', px + 4, py + 14, { size: 22 });
      label(T('按住畫面往那裡挖', 'Hold the screen to dig there'), px + 10, py + 38, { size: narrow ? 13 : 14, color: `rgba(255,243,214,${0.6 + 0.4 * k})` });
    }
    // 下一個塊莖在畫面外：右邊畫箭頭
    const goal = s.tubers.find((t) => !t.done && !t.dead);
    if (goal && sx(goal.x) > cw - 10) label(`${LEVEL_TEXT[lv.id].ico === '🥔' ? '🥔' : '🍠'} →`, wx(cw - 34), clamp(goal.y, 30, 280), { size: 18, color: '#fff3d6' });
    hud();
  }
  function bar(x, y, w, h, v, col, back = '#160c06') {
    ctx.fillStyle = back; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
    if (v > 0) { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * clamp(v, 0, 1)), h, h / 2); ctx.fill(); }
  }
  function hud() {
    screen();
    const lv = lvNow(), s = cg.s;
    // 上面中間：第幾關
    label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${cg.lv + 1} 關：`, `Level ${cg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, cw / 2, 17, { size: narrow ? 13.5 : 15, scr: true });
    screen();
    // 第二排：土、氧氣、果糖、時間、塊莖（排成一條，不要蓋住左邊的洞口和蛇）
    const tiny = cw < 360, fs = tiny ? 10.5 : narrow ? 11.5 : 13, bw = tiny ? 26 : narrow ? 36 : 62, gap = tiny ? 5 : narrow ? 7 : 12, yb = narrow ? 40 : 44;
    ctx.font = `800 ${fs}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    const nm = (zh, en, ico) => (tiny ? ico : T(zh, en));
    const items = [[nm('🟫土', '🟫Soil', '🟫'), s.soil / 100, s.soil >= 100 ? '#ff5a46' : s.soil >= 70 ? '#ffb43c' : '#c08a52', s.soil >= 100]];
    if (lv.o2) { items.push([nm('🫁氧', '🫁O₂', '🫁'), s.o2 / 100, s.o2 < 30 ? '#ff5a46' : '#8fd8ff', s.o2 < 30]); items.push([nm('🍬糖', '🍬Fru', '🍬'), s.fructose, s.fruct ? '#ff9ed8' : '#d07fb0', false]); }
    const tTxt = `⏱${s.t.toFixed(1)}`, fTxt = `${lv.goal === 'eat' ? '🍠' : '🥔'}${s.food}/${lv.food}`;
    let total = 0; for (const it of items) total += ctx.measureText(it[0]).width + 3 + bw + gap;
    total += ctx.measureText(tTxt).width + gap + ctx.measureText(fTxt).width;
    const x0 = 8;
    ctx.fillStyle = 'rgba(20,10,4,.74)'; ctx.beginPath(); ctx.roundRect(x0, yb - 11, total + 16, 22, 11); ctx.fill();
    let x = x0 + 8;
    for (const [name, v, col, bad] of items) { ctx.fillStyle = bad ? '#ffb4a0' : '#f3e6d6'; ctx.fillText(name, x, yb); x += ctx.measureText(name).width + 3; bar(x, yb - 4.5, bw, 9, v, col); x += bw + gap; }
    ctx.fillStyle = '#ffe3b0'; ctx.fillText(tTxt, x, yb); x += ctx.measureText(tTxt).width + gap; ctx.fillText(fTxt, x, yb);
    // 蛇的危險表：洞口 → 女王的巢（巢在畫面外也看得到蛇爬到哪裡）
    const sn = s.snakes.find((n) => n.st === 'in' || n.st === 'flee' || n.st === 'sniff' || (n.st === 'come' && n.x > M.HOLE_X - 150));
    if (sn && cg.stage === 'dig') {
      const my = yb + 26, mw = narrow ? 130 : 170, mx = 8;
      ctx.fillStyle = sn.st === 'in' ? `rgba(90,14,8,${0.8 + 0.15 * Math.sin(time * 10)})` : 'rgba(20,10,4,.74)'; ctx.beginPath(); ctx.roundRect(mx, my - 12, mw, 24, 12); ctx.fill();
      ctx.font = `800 ${fs}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (s.holeT > 0) { ctx.fillStyle = '#ff5a46'; ctx.beginPath(); ctx.arc(mx + 14, my, 9, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#fff'; ctx.fillText(s.holeT > 0 ? '🕳️' : '🟫', mx + 14, my); ctx.fillText('👑', mx + mw - 14, my);
      const b0 = mx + 28, b1 = mx + mw - 28; ctx.strokeStyle = '#7b5030'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(b0, my); ctx.lineTo(b1, my); ctx.stroke();
      const f = sn.st === 'in' || sn.st === 'flee' ? clamp(sn.d / M.NEST_D, 0, 1) : 0;
      if (s.sol) ctx.fillText('🛡️', mix(b0, b1, clamp(s.sol.d / M.NEST_D, 0, 1)), my);
      ctx.fillText('🐍', mix(b0, b1, f), my - 1);
    }
    // 下面中間：警告
    let warn = '', col = '#fff3d6';
    if (cg.stage === 'dig') {
      const snakeIn = s.snakes.some((n) => n.st === 'in'), snakeNear = s.snakes.some((n) => n.st === 'sniff' || (n.st === 'come' && n.x > M.HOLE_X - 120));
      if (snakeIn && !s.sol) { warn = T('🐍 蛇鑽進來了！按 🛡️ 派兵鼠', '🐍 A snake got in! Press 🛡️'); col = '#ffb4a0'; }
      else if (snakeNear && !s.sol) { warn = T('🐍 蛇在洞口！先別踢土', '🐍 Snake at the hole! Hold your kicks'); col = '#ffd9a8'; }
      else if (s.jam) { warn = T('🟫 塞住了！按 🦶 踢土', '🟫 Blocked! Press 🦶 Kick'); col = '#ffb4a0'; }
      else if (lv.o2 && s.o2 < 40 && !s.fruct && M.zoneAt(lv, s.x, s.y)) { warn = T('🫁 氧氣快沒了！按 🍬 果糖模式', '🫁 Oxygen low! Press 🍬 Fructose'); col = '#ffb4a0'; }
      else if (s.fruct) { warn = T('💗 果糖模式：心跳慢慢、動作慢慢', '💗 Fructose mode: slow heart, slow moves'); col = '#ffc8ea'; }
      else if (s.soil >= 75) { warn = T('🟫 土快滿了，踢出去！', '🟫 Soil nearly full: kick it out!'); }
      else if (s.eating >= 0) { const tb = s.tubers[s.eating]; warn = tb.eat >= M.EAT_OK ? T('😋 吃飽了，放開！', '😋 Full, let go!') : T('😋 吃吃吃……', '😋 Munch munch…'); }
      else if (s.bonk) warn = T('🪨 石頭挖不動，繞過去', '🪨 Too hard to dig: go around');
    }
    if (warn) { const k = 0.75 + 0.25 * Math.sin(time * 8); label(warn, cw / 2, ch - 40, { size: narrow ? 13.5 : 15, color: col, scr: true, outline: `rgba(20,8,4,${0.9 * k + 0.1})` }); }
    world();
  }

  // ---------- 玩法二：王國方言 ----------
  const round = () => M.ROUNDS[tk.r];
  function visitor() { const R = round(); return R.visitors[Math.min(tk.i, R.visitors.length - 1)]; }
  function setRef() { tk.ref = M.chirp(round().home, 7 + tk.r * 31); }
  function newVisitor() {
    const v = visitor(); tk.seed = (tk.seed * 9301 + 49297 + tk.i * 17) % 233280;
    tk.cur = M.chirp(v[0], tk.seed); tk.walk = 0; tk.out = 0; tk.last = null; tk.stage = 'judge'; tk.chirped = false;
  }
  function heardRef() {
    ac(); tk.heard = true; tk.play = 0; tk.playT = 0; playChirp(tk.ref);
    if (!talkDone.heard) { talkDone.heard = true; save('kidsci-molerat-talk', talkDone); }
    if (tk.stage === 'intro') { tk.i = 0; tk.mistakes = 0; tk.correct = 0; newVisitor(); }
    renderPanel();
  }
  function replay() { if (!tk.cur) return; ac(); tk.play = 1; tk.playT = 0; playChirp(tk.cur); }
  function answer(act) {
    if (tk.stage !== 'judge' || tk.walk < 1) return;
    ac(); const v = visitor(), fam = M.isFamily(round(), v), ok = (act === 'in') === fam;
    tk.last = { ok, fam, act, tag: v[1] || '' }; tk.stage = 'answered'; tk.out = 0;
    if (ok) { tk.correct++; ding(); buzz(30); } else { tk.mistakes++; tone('sine', 300, 160, 0.35, 0.14); buzz([60, 40, 60]); }
    if (act === 'block') thump();
    renderPanel();
  }
  function nextVisitor() {
    if (tk.stage !== 'answered') return;
    tk.i++;
    if (tk.i >= round().visitors.length) {
      tk.stage = 'roundEnd'; tk.pass = M.roundPass(tk.mistakes);
      if (tk.pass) {
        talkDone[`r${tk.r}`] = true; save('kidsci-molerat-talk', talkDone); cg.fresh = null;
        if (tk.r === 0) unlock('dialect');
        if (tk.r === 2) unlock('queen');
        confetti(TL.W / 2, 150); ding(); setTimeout(ding, 240);
        if (tk.r === M.ROUNDS.length - 1) tk.stage = 'done';
      } else tone('sine', 260, 140, 0.5, 0.12);
    } else { newVisitor(); pop(600, 0.08); }
    renderPanel();
  }
  function nextRound() {
    if (tk.stage !== 'roundEnd' || !tk.pass) return;
    tk.r++; tk.i = 0; tk.mistakes = 0; tk.correct = 0; tk.cur = null; tk.heard = false; tk.last = null;
    if (tk.r === 2) { tk.stage = 'anarchy'; tk.messT = 0; } else { tk.stage = 'intro'; setRef(); }
    pop(600, 0.1); renderPanel();
  }
  function retryRound() { tk.i = 0; tk.mistakes = 0; tk.correct = 0; tk.last = null; newVisitor(); pop(600, 0.08); renderPanel(); }
  function crown() { if (tk.stage !== 'anarchy') return; ac(); tk.stage = 'intro'; setRef(); tk.heard = false; tone('sine', 520, 1040, 0.4, 0.12); setTimeout(ding, 300); confetti(TL.ref[0] + 100, 60); renderPanel(); }
  function resetTalk() { Object.assign(tk, { r: 0, stage: 'intro', i: 0, mistakes: 0, correct: 0, last: null, cur: null, heard: false }); setRef(); renderPanel(); }
  function stepTalk(dt) {
    stepParts(dt);
    if (tk.play >= 0) { tk.playT += dt; if (tk.playT > 0.6) tk.play = -1; }
    if (tk.stage === 'judge' && tk.walk < 1) { tk.walk = Math.min(1, tk.walk + dt / (reduce ? 0.2 : 1.1)); if (tk.walk >= 1 && !tk.chirped) { tk.chirped = true; setTimeout(replay, 150); renderPanel(); } }
    if (tk.stage === 'answered') tk.out = Math.min(1, tk.out + dt / 1.2);
    if (tk.stage === 'anarchy') { tk.messT += dt; if (tk.messT > 0.7) { tk.messT = 0; tk.mess = M.messyChirp(Math.floor(time * 100)); if (audio.on && !document.hidden) playChirp(tk.mess); } }
  }
  /** 「聲音的形狀」框：x,y,w,h 世界座標；pts 啾啾聲；col 顏色；ghost 淡淡的對照 */
  function chirpBox(x, y, w, h, pts, col, title, playing, ghost) {
    ctx.fillStyle = 'rgba(14,8,4,.78)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1;
    const gx = x + 10, gy = y + 26, gw = w - 20, gh = h - 34;
    for (let k = 0; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(gx, gy + gh * k / 4); ctx.lineTo(gx + gw, gy + gh * k / 4); ctx.stroke(); }
    label(title, x + w / 2, y + 13, { size: narrow ? 11.5 : 13, color: col });
    const curve = (p, c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40 * 4, k = Math.min(3, Math.floor(u)), f = u - k, v = mix(p[k], p[k + 1], f * f * (3 - 2 * f)); const px = gx + gw * i / 40, py = gy + gh * (1 - v); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke(); };
    if (ghost) curve(ghost, 'rgba(255,211,77,.3)', 4);
    if (pts) {
      curve(pts, col, 5);
      if (playing >= 0) { const u = Math.min(1, playing / 0.55) * 4, k = Math.min(3, Math.floor(u)), f = u - k, v = mix(pts[k], pts[k + 1], f * f * (3 - 2 * f)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(gx + gw * u / 4, gy + gh * (1 - v), 5, 0, 7); ctx.fill(); }
    } else label('❓', x + w / 2, y + h / 2 + 8, { size: 26 });
  }
  function drawTalk() {
    const Lo = TL, ty = Lo.ty, gx = Lo.gate, nx = Lo.nest;
    // 背景：土、隧道、大門、巢
    ctx.fillStyle = '#7b5030'; ctx.fillRect(-400, -300, 1400, 1000);
    for (const p of PEBBLES) { if (p.x > Lo.W + 40) continue; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y + 40, p.r, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#2b170c'; ctx.beginPath(); ctx.roundRect(-400, ty - 20, 1400, 40, 20); ctx.fill();
    ctx.fillStyle = '#3d2414'; ctx.fillRect(-400, ty - 14, 1400, 28);
    ctx.fillStyle = '#2b170c'; ctx.beginPath(); ctx.ellipse(nx, ty + 28, 74, 38, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#a58b4f'; ctx.beginPath(); ctx.ellipse(nx, ty + 52, 66, 10, 0, 0, 7); ctx.fill();
    const queenGone = tk.stage === 'anarchy';
    if (!queenGone) rat(nx - 10, ty + 40, 0.05, { scale: 1.35, crown: true });
    else label(T('👑 女王不見了', '👑 No queen'), nx, ty + 28, { size: 13, color: '#ffd9a8' });
    for (const [dx, a] of [[-38, 3.1], [34, 0.2], [48, 2.9]]) rat(nx + dx, ty + 46, a, { scale: 0.7 });
    // 大門和守門的兵鼠
    const blocking = tk.stage === 'answered' && tk.last.act === 'block';
    ctx.fillStyle = '#5a3a20'; ctx.fillRect(gx - 12, ty - 36, 10, 16); ctx.fillRect(gx - 12, ty + 18, 10, 14);
    rat(gx + 22, blocking ? ty - 10 : ty, Math.PI, { scale: 1.1, soldier: true, chomp: blocking ? 0.5 + 0.5 * Math.sin(time * 14) : 0 });
    if (blocking) rat(gx + 22, ty + 10, Math.PI, { scale: 1.1, soldier: true, chomp: 0.5 + 0.5 * Math.cos(time * 14) });
    else rat(gx + 50, ty + 4, Math.PI, { scale: 1.05, soldier: true });
    label(T('🛡️ 你', '🛡️ You'), gx + 32, ty - 34, { size: 12.5, color: '#ffd9a8' });
    // 訪客
    if (tk.cur && (tk.stage === 'judge' || tk.stage === 'answered')) {
      const v = visitor(), pup = v[1] === 'pup';
      let x = mix(-40, Lo.vStop, tk.walk), a = 0;
      if (tk.stage === 'answered') {
        if (tk.last.act === 'in') x = mix(Lo.vStop, Lo.vIn, tk.out);
        else { x = mix(Lo.vStop, -60, tk.out); a = Math.PI; }
      }
      rat(x, ty + (pup ? 4 : 0), a, { scale: pup ? 0.7 : 1, walk: tk.walk < 1 || (tk.stage === 'answered' && tk.out < 1), col: '#f0b3a6' });
      if (pup) label(T('🍼 隔壁王國抱來的寶寶', '🍼 Pup from next door'), Math.max(x, 70), ty - 26, { size: 12, color: '#fff3d6' });
      if (tk.stage === 'answered') {
        const l = tk.last;
        label(l.ok ? (l.fam ? '💗' : '🛡️✨') : (l.fam ? '💧' : '😈'), x, ty - 24 - (pup ? 18 : 0), { size: 20 });
        if (!l.ok && !l.fam && l.act === 'in' && Math.sin(time * 10) > 0) label('❗', gx + 80, ty - 32, { size: 26, color: '#ff8a70' });
      }
    }
    // 聲音的形狀
    const refTitle = queenGone ? T('🏠 我們家：亂糟糟', '🏠 Ours: a mess') : T(`🏠 我們家（${L(DIALECT_NAME[round().home])}）`, `🏠 Ours (${L(DIALECT_NAME[round().home])})`);
    chirpBox(...Lo.ref, queenGone ? tk.mess : tk.ref, '#ffd34d', refTitle, tk.play === 0 ? tk.playT : -1);
    if (tk.cur && (tk.stage === 'judge' || tk.stage === 'answered') && tk.walk >= 1) chirpBox(...Lo.vis, tk.cur, '#94dfe1', T('🔊 牠的啾啾聲', '🔊 Its chirp'), tk.play === 1 ? tk.playT : -1, tk.r === 0 ? tk.ref : null);
    // 進度
    if (tk.stage !== 'anarchy' && tk.stage !== 'intro') label(T(`${L(ROUND_TEXT[tk.r].name)}：訪客 ${Math.min(tk.i + 1, round().visitors.length)} / ${round().visitors.length}`, `${L(ROUND_TEXT[tk.r].name)}: visitor ${Math.min(tk.i + 1, round().visitors.length)} / ${round().visitors.length}`), Lo.prog[0], Lo.prog[1], { size: narrow ? 12 : 13.5, align: 'left', color: '#fff3d6' });
    drawParts();
  }

  // ---------- 版面 ----------
  function digTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]) + (cg.fails ? '' : '');
    if (cg.stage === 'win') return cg.demo ? T('看到了嗎？<b>往塊莖挖、土滿了就踢、吃到綠色就放開</b>。<b>換你試試看！</b>', 'See? <b>Dig towards the tuber, kick when the soil fills, let go in the green.</b> <b>Your turn!</b>') : L(WIN[lv.id]);
    if (cg.stage === 'fail') return `${L(FAIL[s.end])}${T('', ' ')}${L(FIX[s.end])}${cg.fresh === 'pain' ? T('別難過，裸鼴鼠對某些痛也不太怕呢！你拿到一張<b>紀錄卡</b>。', ' Cheer up: naked mole-rats hardly feel some kinds of pain! You got a <b>record card</b>.') : ''}`;
    if (cg.demo) return T('看隊長示範：<b>往塊莖挖、土滿了就踢、吃到綠色就放開</b>。', 'Watch the Captain: <b>dig towards the tuber, kick when the soil fills, let go in the green</b>.');
    const snakeIn = s.snakes.some((n) => n.st === 'in'), snakeNear = s.snakes.some((n) => n.st === 'sniff' || n.st === 'come');
    if (snakeIn && !s.sol) return T('<b>蛇鑽進來了！快按 🛡️ 派兵鼠！</b>', '<b>A snake got in! Press 🛡️ Send a soldier!</b>');
    if (s.sol && s.sol.st === 'guard') return T('兵鼠守在洞口下面，<b>現在踢土比較安全</b>。', 'A soldier is guarding below the hole, so <b>kicking is safer now</b>.');
    if (snakeNear) return T('<b>地面上有蛇！</b>先別踢土，洞口堵著蛇就進不來。也可以先派兵鼠去守著。', '<b>There is a snake up top!</b> Hold your kicks: with the hole plugged it cannot get in. You can also send a soldier to guard.');
    if (s.jam) return T('<b>背後塞滿土了！</b>按 <b>🦶 踢土</b>，大家會一個傳一個，把土送到洞口踢出去。', '<b>The soil behind you is full!</b> Press <b>🦶 Kick</b>: the team passes it back, one to the next, and kicks it out of the hole.');
    if (lv.o2 && M.zoneAt(lv, s.x, s.y)) {
      if (s.fruct) return T('<b>果糖模式！</b>心跳變慢、動作變慢，不用氧氣。<b>一直往前挖</b>，果糖用完前離開紫色的地方！', '<b>Fructose mode!</b> Your heart and moves slow down and you need no oxygen. <b>Keep digging</b> and get out of the purple before the fructose runs out!');
      if (s.o2 < 40) return T('<b>氧氣快沒了！按 🍬 果糖模式！</b>', '<b>Oxygen is running out! Press 🍬 Fructose mode!</b>');
      return T('這裡<b>空氣很少</b>，氧氣一直往下掉……看左上角的 🫁。', 'There is <b>hardly any air</b> here and your oxygen keeps dropping… watch 🫁 at the top left.');
    }
    if (s.eating >= 0) { const tb = s.tubers[s.eating]; return tb.eat >= M.EAT_OK ? T('<b>吃飽了，放開手指！</b>不要吃過紅線。', '<b>Full! Let go now!</b> Do not go past the red line.') : T('<b>按住吃……</b>吃到綠色就放開。', '<b>Keep holding to eat…</b> let go in the green.'); }
    if (s.bonk) return T('<b>石頭太硬挖不動！</b>繞過去。', '<b>The rock is too hard!</b> Go around it.');
    if (s.y < 30) return T('<b>小心，快到地面了！</b>往下一點。', '<b>Careful, you are nearly at the surface!</b> Go a bit deeper.');
    if (s.soil >= 70) return T('土快滿了，按 <b>🦶 踢土</b>！', 'The soil is nearly full: press <b>🦶 Kick</b>!');
    return lv.goal === 'touch' ? T('<b>按住畫面</b>，往右邊的<b>塊莖</b>挖過去。', '<b>Hold the screen</b> and dig towards the <b>tuber</b> on the right.') : T(`還要吃飽 <b>${lv.food - s.food}</b> 個塊莖，往右邊挖！`, `<b>${lv.food - s.food}</b> more tuber${lv.food - s.food > 1 ? 's' : ''} to eat: dig to the right!`);
  }
  function talkTalk() {
    const R = ROUND_TEXT[tk.r];
    if (tk.stage === 'intro') return L(R.intro);
    if (tk.stage === 'anarchy') return T('糟糕，<b>女王不見了</b>！沒有女王，大家的啾啾聲變得<b>亂七八糟</b>，很難分辨誰是自己人。等新女王上任吧！', 'Oh no, <b>the queen is gone</b>! Without a queen everyone’s chirps become a <b>jumble</b> and it is hard to tell who belongs. Let’s wait for a new queen!');
    if (tk.stage === 'judge') {
      if (tk.walk < 1) return T('有訪客來了……', 'Someone is coming…');
      const v = visitor();
      if (v[1] === 'pup') return T('這隻寶寶是<b>從隔壁王國抱來</b>、在我們家長大的。<b>聽聽牠的啾啾聲</b>，跟黃色的一樣嗎？', 'This pup was <b>brought from the next kingdom</b> and raised in ours. <b>Listen to its chirp</b>: does it match the yellow one?');
      return T('<b>比一比：</b>藍色的啾啾聲跟黃色的「我們家方言」形狀一樣嗎？一樣就讓牠進來，不一樣就擋住！', '<b>Compare:</b> does the blue chirp have the same shape as our yellow dialect? Same: let it in. Different: block it!');
    }
    if (tk.stage === 'answered') {
      const l = tk.last;
      if (l.tag === 'pup' && l.ok) return T('<b>答對了！</b>2021 年的研究發現：寶寶在新家長大，會學會<b>新家的方言</b>。方言是學來的，不是天生的！', '<b>Right!</b> A 2021 study found that pups raised in a new home learn <b>that home’s dialect</b>. Dialects are learned, not inborn!');
      if (l.tag === 'pup') return T('<b>哎呀！</b>牠雖然在隔壁出生，卻在我們家長大，說的是<b>我們家的方言</b>，是自己人喔！', '<b>Oops!</b> It was born next door but grew up here and speaks <b>our dialect</b>, so it belongs!');
      if (l.ok && l.fam) return T('<b>答對了！</b>形狀一樣，是自己人，歡迎回家！', '<b>Right!</b> Same shape, so it is family. Welcome home!');
      if (l.ok) return T(`<b>擋得好！</b>牠的啾啾聲是「${L(DIALECT_NAME[visitor()[0]])}」，是別的王國的。`, `<b>Good block!</b> Its chirp is “${L(DIALECT_NAME[visitor()[0]])}”: it is from another kingdom.`);
      if (l.fam) return T('<b>哎呀，擋錯了！</b>牠是自己人，被擋在外面好傷心。再仔細看看形狀。', '<b>Oops, wrong block!</b> It was family and is sad to be shut out. Look more closely at the shape.');
      return T('<b>糟糕，讓外人進來了！</b>形狀不一樣的，要擋住。', '<b>Oh no, a stranger got in!</b> A different shape means: block it.');
    }
    if (tk.stage === 'roundEnd') return tk.pass ? (tk.r === 0 ? T(`<b>守門成功！</b>${tk.correct} 位都分對了。每個王國的啾啾聲都有自己的方言，靠聲音就知道誰是自己人。你拿到一張<b>紀錄卡</b>！`, `<b>Gate guarded!</b> You sorted ${tk.correct} right. Every kingdom’s chirp has its own dialect, so a voice tells you who belongs. You got a <b>record card</b>!`) : T('<b>守門成功！</b>下一回合，王國會發生大事……', '<b>Gate guarded!</b> Next round, something big happens in the kingdom…')) : T(`這回合錯了 ${tk.mistakes} 次。<b>最多錯 1 次</b>才算過關，再守一次！`, `You made ${tk.mistakes} mistakes this round. <b>At most 1</b> is allowed: guard the gate again!`);
    return T('<b>你是方言守門員！</b>研究發現，女王不見時大家的方言會變亂，新女王上任後又變整齊。女王真的是王國的中心！', '<b>You are a dialect gatekeeper!</b> Research found that dialects fall apart when the queen is lost and come together again under a new queen. The queen really is the heart of the kingdom!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('裸鼴鼠研究紀錄卡', 'Naked mole-rat research cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${r.date}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'dig') {
      const lv = lvNow(), top = unlockedLevel(), st = cg.stage, s = cg.s;
      const side = (lv.o2 ? 1 : 0) + (lv.snakes.length ? 1 : 0);
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦷 ${T('開始挖！', 'Start digging!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'dig' ? `<div class="pad n${side}">
            ${lv.o2 ? `<button class="pm" id="fruct" type="button" aria-pressed="${s.fruct}" ${cg.demo ? 'disabled' : ''}><span class="big">🍬</span><span>${T('果糖模式', 'Fructose')}</span></button>` : ''}
            <button class="cta kick" id="kick" type="button" ${cg.demo ? 'disabled' : ''}>🦶 ${T('踢土！', 'Kick!')}</button>
            ${lv.snakes.length ? `<button class="pm" id="soldier" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">🛡️</span><span>${T('派兵鼠', 'Soldier')}</span></button>` : ''}
          </div>
          <p class="keys">${T('按住畫面往那裡挖。鍵盤：方向鍵挖、空白鍵踢土', 'Hold the screen to dig there. Keyboard: arrows to dig, Space to kick')}${lv.o2 ? T('、F 果糖', ', F fructose') : ''}${lv.snakes.length ? T('、B 兵鼠', ', B soldier') : ''}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : lv.goal === 'touch' ? T('找到塊莖了！', 'You found the tuber!') : T('王國吃飽了！', 'The kingdom is fed!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 過關　★ ${lv.par} 秒內（你用了 ${s.t.toFixed(1)} 秒）　★ 隧道沒有塞住${s.jammed ? '（塞住過）' : ''}`, `★ Clear　★ Within ${lv.par} s (you took ${s.t.toFixed(1)} s)　★ Tunnel never blocked${s.jammed ? ' (it was)' : ''}`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再挖一次', 'Dig again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：王國方言 →', 'Next: kingdom dialects →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再挖一次', 'Dig again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再挖一次', 'Dig again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'dig' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startDig());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('talk'));
      for (const [id, fn] of [['kick', doKick], ['fruct', doFruct], ['soldier', doSoldier]]) {
        const b = $(`#${id}`); if (!b) continue;
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); fn(); b.classList.add('down'); });
        b.addEventListener('pointerup', () => b.classList.remove('down')); b.addEventListener('pointerleave', () => b.classList.remove('down'));
        b.addEventListener('click', (e) => { if (e.detail === 0) fn(); }); // 鍵盤按 Enter
        b.addEventListener('contextmenu', (e) => e.preventDefault());
      }
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      digKey = ''; updateDig();
    } else {
      const st = tk.stage, R = ROUND_TEXT[tk.r];
      const missions = [
        [talkDone.heard || tk.heard, T('聽我們家的啾啾聲', 'Hear our own chirp')],
        [talkDone.r0, T('第 1 回合：守門，分辨自己人和外人', 'Round 1: guard the gate, family or stranger'), tk.r === 0 && st !== 'intro' ? `${Math.min(tk.i, M.ROUNDS[0].visitors.length)} / ${M.ROUNDS[0].visitors.length}` : ''],
        [talkDone.r1, T('第 2 回合：收養的寶寶說哪種方言', 'Round 2: which dialect does the adopted pup speak'), tk.r === 1 && st !== 'intro' ? `${Math.min(tk.i, M.ROUNDS[1].visitors.length)} / ${M.ROUNDS[1].visitors.length}` : ''],
        [talkDone.r2, T('第 3 回合：新女王、新方言', 'Round 3: new queen, new dialect'), tk.r === 2 && st !== 'intro' && st !== 'anarchy' ? `${Math.min(tk.i, M.ROUNDS[2].visitors.length)} / ${M.ROUNDS[2].visitors.length}` : ''],
      ];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${talkTalk()}</p></div>
        ${st === 'intro' ? `<div class="case"><span class="big">${R.ico}</span><div><small>${T(`第 ${tk.r + 1} / ${M.ROUNDS.length} 回合`, `Round ${tk.r + 1} / ${M.ROUNDS.length}`)}</small><b>${L(R.name)}</b></div></div><button class="cta" id="hear" type="button">🔊 ${T('聽我們家的啾啾聲', 'Hear our chirp')}</button>` : ''}
        ${st === 'anarchy' ? `<button class="cta" id="crown" type="button">👑 ${T('新女王上任', 'Crown a new queen')}</button>` : ''}
        ${st === 'judge' ? `<div class="pad two"><button class="cta in" id="letin" type="button" ${tk.walk < 1 ? 'disabled' : ''}>🏠 ${T('讓牠進來', 'Let it in')}</button><button class="cta block" id="block" type="button" ${tk.walk < 1 ? 'disabled' : ''}>🛡️ ${T('擋住！', 'Block!')}</button></div>
          <div class="pad two"><button class="ghost" id="again" type="button">🔊 ${T('再聽牠一次', 'Hear it again')}</button><button class="ghost" id="ours" type="button">🏠 ${T('聽我們家的', 'Hear ours')}</button></div>` : ''}
        ${st === 'answered' ? `<button class="cta next" id="nextv" type="button">${tk.i < round().visitors.length - 1 ? T('下一位訪客 →', 'Next visitor →') : T('看結果 →', 'See the result →')}</button>` : ''}
        ${st === 'roundEnd' ? (tk.pass ? `<button class="cta next" id="nextr" type="button">${T(`第 ${tk.r + 2} 回合：${L(ROUND_TEXT[tk.r + 1].name)} →`, `Round ${tk.r + 2}: ${L(ROUND_TEXT[tk.r + 1].name)} →`)}</button>` : `<button class="cta" id="retryr" type="button">🔁 ${T('再守一次', 'Guard again')}</button>`) : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🗣️</span><b>${T('方言守門員', 'Dialect gatekeeper')}</b><span>${T('三個回合都守住了！', 'All three rounds guarded!')}</span></div><button class="ghost" id="talkagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">${missions.map(([done, txt, em]) => `<li class="${done ? 'done' : ''}">${txt}${em ? `<em>${em}</em>` : ''}</li>`).join('')}</ul>
        ${dexHtml()}`;
      $('#hear')?.addEventListener('click', heardRef);
      $('#crown')?.addEventListener('click', crown);
      $('#letin')?.addEventListener('click', () => answer('in'));
      $('#block')?.addEventListener('click', () => answer('block'));
      $('#again')?.addEventListener('click', replay);
      $('#ours')?.addEventListener('click', () => { ac(); tk.play = 0; tk.playT = 0; playChirp(tk.ref); });
      $('#nextv')?.addEventListener('click', nextVisitor);
      $('#nextr')?.addEventListener('click', nextRound);
      $('#retryr')?.addEventListener('click', retryRound);
      $('#talkagain')?.addEventListener('click', resetTalk);
      canvas?.setAttribute('aria-label', T('王國的大門：比較訪客的啾啾聲和我們家的方言。', 'The kingdom gate: compare each visitor’s chirp with our dialect.'));
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let digKey = '';
  function updateDig() {
    if (tab !== 'dig' || !$('#talk')) return;
    const s = cg.s, lv = lvNow(), talk = digTalk();
    const kickAlert = s.soil >= 70, fructAlert = lv.o2 && !s.fruct && s.o2 < 40 && M.zoneAt(lv, s.x, s.y), solAlert = lv.snakes.length && !s.sol && s.snakes.some((n) => n.st === 'in' || n.st === 'sniff');
    const key = `${talk}|${kickAlert}|${fructAlert}|${solAlert}|${s.fruct}|${!!s.sol}|${cg.stage}`;
    if (key === digKey) return; digKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#kick')?.classList.toggle('alert', kickAlert);
    $('#fruct')?.classList.toggle('alert', !!fructAlert); $('#fruct')?.classList.toggle('on', s.fruct); $('#fruct')?.setAttribute('aria-pressed', String(s.fruct));
    $('#soldier')?.classList.toggle('alert', !!solAlert); $('#soldier')?.classList.toggle('idle', !!s.sol);
    canvas?.setAttribute('aria-label', T(`地底的隧道。${L(LEVEL_TEXT[lv.id].name)}：土 ${Math.round(s.soil)}、${lv.o2 ? `氧氣 ${Math.round(s.o2)}、` : ''}吃飽 ${s.food} / ${lv.food}。`, `Underground tunnels. ${L(LEVEL_TEXT[lv.id].name)}: soil ${Math.round(s.soil)}, ${lv.o2 ? `oxygen ${Math.round(s.o2)}, ` : ''}fed ${s.food} / ${lv.food}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'dig') resetDig();
    tab = next; $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'dig' ? 'none' : 'manipulation';
    fit(); renderPanel();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('地底下的超級英雄', 'Superheroes underground')}</p>
          <h1>${T('裸鼴鼠<em>地底王國</em>', 'The naked mole-rat’s <em>underground kingdom</em>')}</h1>
          <p class="sub">${T('牠像一根粉紅色的熱狗、長著大門牙，住在東非的地底下：有女王、有兵鼠、有挖土隊。換你帶頭挖隧道、找塊莖、保護王國！', 'It looks like a pink hot dog with big front teeth and lives under the ground in East Africa, in a kingdom with a queen, soldiers and a digging team. Now you lead the dig, find tubers and protect the kingdom!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="dig" aria-selected="${tab === 'dig'}"><span class="n">1</span><span class="t">🦷 ${T('挖隧道接力', 'Tunnel relay')}<small>${T('挖、踢土、吃塊莖、擋蛇', 'Dig, kick, eat, fight snakes')}</small></span></button>
          <button type="button" role="tab" data-tab="talk" aria-selected="${tab === 'talk'}"><span class="n">2</span><span class="t">🗣️ ${T('王國方言', 'Kingdom dialects')}<small>${T('聽啾啾聲，分辨自己人', 'Tell family by their chirp')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('裸鼴鼠的三個超能力', 'Three naked mole-rat superpowers')}</h2>
          <div class="steps">
            <article><div class="ico">🦷</div><h3>${T('用門牙挖、嘴唇關門', 'Teeth that dig, lips that shut')}</h3><p>${T('裸鼴鼠用大門牙挖土，<b>嘴唇在門牙後面關起來</b>，所以不會吃進土。挖土隊排成一列：前面的挖，中間的把土往後推，最後一隻用後腳把土<b>踢出地面</b>，變成一座座小土堆。洞口很快會用土堵起來，免得<b>蛇</b>鑽進來。', 'Naked mole-rats dig with their big front teeth, and their <b>lips close behind the teeth</b>, so no soil gets in. The digging team works in a line: the front one digs, the middle ones push soil back, and the last one <b>kicks it out</b> with its back feet, making little mounds. The opening is quickly plugged with soil so <b>snakes</b> cannot get in.')}</p></article>
            <article><div class="ico">🍬</div><h3>${T('沒有氧氣也撐得住', 'Surviving without oxygen')}</h3><p>${T('地底下很多隻擠在一起，空氣很少。實驗發現，在<b>完全沒有氧氣</b>的地方，裸鼴鼠會昏過去、心跳變慢，改用<b>果糖</b>當能量，可以撐 <b>18 分鐘</b>（人只要幾分鐘就會有危險）。牠們也對<b>酸和辣椒的灼熱痛</b>不太有感覺。', 'Underground, lots of animals crowd together and air runs short. Experiments found that with <b>no oxygen at all</b>, naked mole-rats pass out, their hearts slow and they switch to <b>fructose</b> for energy, lasting <b>18 minutes</b> (a person is in danger within a few minutes). They also hardly feel the <b>burn of acid or chilli</b>.')}</p></article>
            <article><div class="ico">⏳</div><h3>${T('很少變老、很少得癌症', 'Barely ageing, rarely ill')}</h3><p>${T('一般動物越老越容易死，裸鼴鼠卻<b>不會越老越危險</b>，有的活超過 <b>37 年</b>，同樣大小的老鼠大多只活 2、3 年。牠們也<b>很少得癌症</b>，可能跟細胞外面超大分子的玻尿酸有關。不過動物園還是發現過幾隻得癌症，所以是「很少」，不是「不會」。', 'Most animals are more likely to die as they get old, but naked mole-rats <b>do not get riskier with age</b>, and some live past <b>37 years</b>, while mice of the same size mostly live 2 or 3. They also <b>rarely get cancer</b>, which may be linked to extra-large hyaluronan around their cells. Zoos have still found a few with cancer, so it is “rarely”, not “never”.')}</p></article>
          </div>
          <p class="more">${T('裸鼴鼠是哺乳動物裡少見的「真社會性」動物：一個王國只有一隻女王生寶寶，其他的當工鼠和兵鼠。2026 年的研究發現，女王身上有一種特別的氣味，讓其他雌鼠先不生寶寶。每個王國還有自己的<b>啾啾聲方言</b>。牠們的體溫會跟著周圍變，冷了就<b>擠在一起取暖</b>。', 'Naked mole-rats are one of the very few “eusocial” mammals: only one queen in a kingdom has babies, and the rest are workers and soldiers. A 2026 study found that the queen has a special odour that stops other females from breeding. Every kingdom also has its own <b>chirp dialect</b>. Their body temperature follows their surroundings, so when it is cold they <b>huddle together</b> to keep warm.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：地底下的奇幻王國、三大無敵超能力、長壽和冷血的祕密，還有這隻地底小怪物給我們的啟示。', 'This experiment game goes with this episode of Science Good Listen: a fantastic kingdom underground, three unbeatable superpowers, the secrets of long life and cold blood, and what this little underground monster can teach us.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽故事', 'Listen on Universe Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); digKey = '';
    canvas.style.touchAction = tab === 'dig' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const pos = (e) => { const r = canvas.getBoundingClientRect(); cg.held.px = e.clientX - r.left; cg.held.py = e.clientY - r.top; };
    canvas.onpointerdown = (e) => {
      if (tab !== 'dig') return;
      if (cg.stage === 'ready') { startDig(); }
      if (cg.stage === 'dig' && !cg.demo && !cg.auto) { ac(); pos(e); cg.held.cv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } e.preventDefault(); }
    };
    canvas.onpointermove = (e) => { if (cg.held.cv) pos(e); };
    canvas.onpointerup = canvas.onpointercancel = () => { cg.held.cv = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const DIRK = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd' };
  window.addEventListener('keydown', (e) => {
    if (tab !== 'dig' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (cg.stage === 'dig' && !cg.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], input')) return;
      if (DIRK[e.key]) { cg.keys[DIRK[e.key]] = 1; e.preventDefault(); }
      else if (e.key === ' ') { if (!e.repeat) doKick(); e.preventDefault(); }
      else if (e.key === 'f' || e.key === 'F') { if (!e.repeat) doFruct(); e.preventDefault(); }
      else if (e.key === 'b' || e.key === 'B') { if (!e.repeat) doSoldier(); e.preventDefault(); }
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startDig(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (DIRK[e.key]) cg.keys[DIRK[e.key]] = 0; });
  window.addEventListener('blur', () => { cg.keys = { l: 0, r: 0, u: 0, d: 0 }; cg.held.cv = false; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      if (tab === 'dig') { stepDig(dt); fit(); world(); drawDig(); } else { stepTalk(dt); fit(); world(); drawTalk(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  setRef();
  if (cleared().length) { cg.lv = unlockedLevel(); resetDig(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__molerat = { cg, tk, M, startDig, retry, demo, selectLevel, setTab, doKick, doFruct, doSoldier, heardRef, answer, nextVisitor, nextRound, retryRound, crown, resetTalk, play(i) { if (i !== undefined) cg.lv = i; resetDig(); cg.auto = true; startDig(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; }, get cam() { return cam; } };
})();
