'use strict';
// 恐龍腳印偵探——拖尺量腳印、算出牠走多快，再幫一副骨頭過五關變成化石。規則和數字來自 dinotrack-model.js。
(() => {
  const C = window.CONFIG, M = window.DinoTrackModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'track';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const ss = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
  const num = (v, d = 1) => String(+v.toFixed(d));
  const rng = (seed) => () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lerpColor = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], t))).join(',')})`; };

  // ---------- 文字：四個案件 ----------
  const CASE = {
    highway: {
      ico: '🦖', color: '#7a9a52', dark: '#506b33', name: ['高速公路上的大腳印', 'Big tracks on the highway'], short: ['斑龍', 'Megalosaurus'],
      intro: ['偵探，歡迎來到<b>恐龍高速公路</b>！泥地上有一串大腳印（旁邊是小朋友的鞋印）。先看清楚：<b>這是誰的腳印？</b>', 'Welcome to the <b>dinosaur highway</b>, detective! A line of big footprints crosses the mud (a child’s shoe print is beside one). First look closely: <b>whose tracks are these?</b>'],
      end: ['斑龍在散步', 'A Megalosaurus out for a stroll'], hip: ['比籃球框矮一點', 'a bit lower than a basketball hoop'],
      fact: ['2024 年，英國牛津郡採石場的「恐龍高速公路」真的有一道斑龍的腳印：腳印長約 65 公分、步幅約 2.7 公尺，科學家估計牠時速大約 5 公里，跟大人走路差不多。', 'In 2024 the “dinosaur highway” in an Oxfordshire quarry in England really did include a Megalosaurus trackway: prints about 65 cm long and a stride of about 2.7 m. Scientists estimate it was moving at about 5 km/h, much like a grown-up walking.'],
    },
    giant: {
      ico: '🦕', color: '#93977c', dark: '#6b6f59', name: ['圓圓的超級大腳', 'Huge round feet'], short: ['大個子', 'The giant'],
      intro: ['新案件！這些腳印<b>又大又圓</b>，每個前面還有一個小小的半月形。<b>是誰留下的？</b>', 'A new case! These prints are <b>big and round</b>, each with a small half-moon in front. <b>Who left them?</b>'],
      end: ['大個子慢慢走', 'A giant taking its time'], hip: ['比房間的天花板還高', 'higher than the ceiling of a room'],
      fact: ['恐龍高速公路的五道腳印裡，有四道是長脖子的蜥腳類留下的，最長的一道超過 150 公尺。腿這麼長，步幅卻比腿高還短，所以牠是慢慢走。', 'Four of the five trackways on the dinosaur highway were made by long-necked sauropods, and the longest runs for more than 150 m. With legs this long and a stride shorter than its leg height, it was strolling slowly.'],
    },
    runner: {
      ico: '🐾', color: '#d3824a', dark: '#99562a', name: ['小腳印，離好遠', 'Small prints, far apart'], short: ['小獵人', 'Little hunter'],
      intro: ['這一串腳印<b>小小的</b>，可是彼此<b>離得好遠</b>。先認一認是誰的。', 'These prints are <b>small</b>, but they are <b>very far apart</b>. First, whose are they?'],
      end: ['小獵人小跑步', 'A little hunter at a trot'], hip: ['大約到大人的腰', 'about up to a grown-up’s waist'],
      fact: ['腳印小，表示牠的腿不長；腳印卻離得很開，表示每一步都跨得很大。步幅超過腿高的兩倍，就不是用走的了。', 'Small prints mean short legs, yet the prints are far apart, so every step was a big one. Once the stride is more than twice the leg height, the animal is no longer walking.'],
    },
    sprint: {
      ico: '💨', color: '#45a0a8', dark: '#2a6c74', name: ['越離越遠的腳印', 'Tracks that spread out'], short: ['加速', 'Speeding up'],
      intro: ['最後一個案件：泥地上的三趾腳印，<b>越往右邊離得越開</b>。先認一認是誰的。', 'The last case: three-toed prints that get <b>further apart towards the right</b>. First, whose are they?'],
      end: ['牠在加速！', 'It was speeding up!'], hip: ['跟小學一年級的小朋友差不多高', 'about as tall as a six-year-old'],
      fact: ['同一道腳印，步幅越來越大，就表示牠越跑越快。牠是在追獵物，還是在逃跑？腳印沒有說，偵探還要再找別的線索。', 'When the stride keeps growing along one trackway, the animal was getting faster. Was it chasing prey or running away? The tracks do not say, so a detective has to look for more clues.'],
    },
  };
  const MAKER = {
    theropod: { ico: '🦖', name: ['獸腳類', 'Theropod'], look: ['三根腳趾、有尖爪，用兩隻腳走，大多吃肉', 'Three toes with sharp claws, two legs, mostly meat-eaters'] },
    sauropod: { ico: '🦕', name: ['蜥腳類', 'Sauropod'], look: ['圓圓的大腳像大象，用四隻腳走，吃植物', 'Big round feet like an elephant, four legs, plant-eaters'] },
  };
  const GAIT = { walk: ['走', 'walking'], trot: ['小跑', 'trotting'], run: ['奔跑', 'running'] };
  const VS = {
    slower: ['比大人走路還慢。', 'slower than a grown-up walks.'], walk: ['跟大人走路差不多。', 'about as fast as a grown-up walks.'],
    between: ['比走路快，比腳踏車慢。', 'faster than walking, slower than a bicycle.'], bike: ['跟騎腳踏車差不多快，你用跑的追不上！', 'about as fast as riding a bike. You could not catch it on foot!'],
    faster: ['比騎腳踏車還快！', 'faster than a bicycle!'],
  };
  // ---------- 文字：骨頭變化石的五關和六種結局 ----------
  const STEP = [
    { name: ['很快被泥沙埋起來', 'Buried quickly in mud'], q: ['一隻恐龍倒在河邊，再也不動了。牠的骨頭有機會變成<b>化石</b>嗎？接下來發生什麼事，<b>你來選</b>！', 'A dinosaur has fallen by the river and will not get up again. Could its bones become a <b>fossil</b>? <b>You choose</b> what happens next!'] },
    { name: ['一層層壓成石頭', 'Pressed into rock, layer by layer'], q: ['泥沙蓋住了牠，吃腐肉的動物找不到。肉慢慢爛掉，只剩骨頭。可是上面只有<b>薄薄一層泥</b>……', 'Mud has covered it, so scavengers cannot find it. The flesh rots away and only bones are left. But there is just <b>one thin layer of mud</b> on top…'] },
    { name: ['礦物質讓骨頭變硬', 'Minerals turn the bones hard'], q: ['泥沙越堆越厚，下面的被壓得又緊又硬，<b>變成了石頭</b>。骨頭還是普通的骨頭，石頭的縫裡有<b>水</b>慢慢滲下來……', 'The mud piled up thick, and the layers underneath were squeezed until they <b>turned to rock</b>. The bones are still ordinary bones, and <b>water</b> is slowly seeping down through the rock…'] },
    { name: ['被推高、磨出來', 'Pushed up and worn open'], q: ['水裡的礦物質把骨頭裡的小洞填滿，骨頭變得像石頭一樣硬。<b>這就是化石！</b>可是它埋在好深好深的地底……', 'Minerals from the water filled the tiny holes in the bones until they were as hard as stone. <b>That is a fossil!</b> But it is buried deep, deep underground…'] },
    { name: ['被人發現', 'Found by someone'], q: ['過了好久好久，化石的<b>一角從地面露出來了</b>！可是風和雨還在繼續磨……', 'After a very, very long time, <b>a corner of the fossil is poking out of the ground</b>! But the wind and rain keep wearing away…'] },
  ];
  const PICK = {
    stay: { ico: '☀️', t: ['就這樣躺在岸邊', 'It just lies on the bank'], doing: ['糟糕，吃腐肉的動物聞到味道跑來了……', 'Uh-oh, the scavengers have smelled it and are on their way…'] },
    flood: { ico: '🌊', t: ['河水暴漲，泥沙很快把牠蓋住', 'The river floods and mud quickly covers it'], doing: ['大水帶來好多泥沙，一下子就把牠<b>蓋起來</b>了。', 'The flood brings lots of mud and <b>covers it</b> in no time.'] },
    thin: { ico: '🏞️', t: ['泥沙就只有這一層', 'That one thin layer is all'], doing: ['下一次大水來了，薄薄的泥擋不住……', 'The next flood arrives, and the thin mud cannot hold…'] },
    thick: { ico: '📚', t: ['泥沙一層一層越堆越厚', 'Mud piles up layer after layer'], doing: ['一年又一年，泥沙<b>一層一層</b>往上堆。下面的越壓越緊。', 'Year after year the mud piles up <b>layer by layer</b>, pressing harder on what lies below.'] },
    acid: { ico: '🧪', t: ['滲進來的水是酸的', 'The water seeping in is acidic'], doing: ['酸酸的水碰到骨頭，骨頭一點一點<b>溶掉</b>了……', 'The acidic water reaches the bones, and bit by bit they <b>dissolve</b>…'] },
    mineral: { ico: '💧', t: ['水裡帶著礦物質，慢慢滲進骨頭', 'Mineral-rich water slowly soaks into the bones'], doing: ['水把<b>礦物質</b>留在骨頭的小洞裡。骨頭慢慢變色、變硬……', 'The water leaves <b>minerals</b> in the tiny holes of the bones. They slowly change colour and harden…'] },
    deep: { ico: '😴', t: ['一直留在很深的地底', 'It stays deep underground'], doing: ['時間一直過，地面上的世界都變了，它還在下面……', 'Time goes by and the world above keeps changing, but it is still down there…'] },
    uplift: { ico: '⛰️', t: ['大地把岩層推高，風雨把上面磨掉', 'The land pushes the rock up, and wind and rain wear the top away'], doing: ['轟隆隆！大地把岩層<b>推高</b>，風和雨再把上面的石頭<b>一點一點磨掉</b>。', 'Rumble! The land <b>pushes the rock up</b>, and wind and rain <b>wear away</b> the stone on top, bit by bit.'] },
    nobody: { ico: '🌧️', t: ['沒有人經過這裡', 'Nobody comes this way'], doing: ['雨一直下，露出來的化石開始裂開……', 'The rain keeps falling, and the exposed fossil starts to crack…'] },
    find: { ico: '🔍', t: ['化石偵探剛好走過來', 'A fossil detective happens to walk by'], doing: ['咦？地上那個是什麼？', 'Hmm? What is that on the ground?'] },
  };
  const END = {
    eaten: { ico: '🍖', name: ['清道夫的大餐', 'A scavenger’s feast'], story: ['吃腐肉的動物把肉吃光，把骨頭拖得到處都是。剩下的骨頭被太陽曬、被雨淋，慢慢裂開、碎成粉。什麼都沒留下。', 'Scavengers ate the flesh and dragged the bones all over. Sun and rain cracked what was left and it crumbled to dust. Nothing remained.'], fact: ['絕大多數的動物死掉以後都是這樣消失的。很快被泥沙埋起來，是變成化石的第一關，也是最難的一關。', 'This is how the great majority of animals vanish after they die. Being buried quickly is the first step to becoming a fossil, and the hardest.'] },
    washed: { ico: '🌊', name: ['又被沖出來了', 'Washed out again'], story: ['只蓋了薄薄一層泥，下一次大水就把泥沖走。骨頭被捲進河裡，撞碎、散掉了。', 'With only a thin layer of mud on top, the next flood washed it away. The bones were swept into the river, broken up and scattered.'], fact: ['很多恐龍只找到幾塊碎骨頭或幾顆牙齒。完整的一副骨架非常、非常少見。', 'Many dinosaurs are known from just a few broken bones or teeth. A whole skeleton is very, very rare.'] },
    dissolved: { ico: '🧪', name: ['骨頭溶掉了', 'The bones dissolved'], story: ['酸酸的水滲進來，把骨頭一點一點溶掉，最後什麼都沒有了。', 'Acidic water seeped in and dissolved the bones little by little until nothing was left.'], fact: ['酸性的土壤和水會把骨頭溶掉，所以有些地方很難留下骨頭化石。', 'Acidic soil and water dissolve bone, so in some places bones hardly ever become fossils.'] },
    hidden: { ico: '😴', name: ['還在地底睡覺', 'Still asleep underground'], story: ['它真的變成化石了，可是一直埋在很深的地方。上面蓋了房子、種了樹，沒有人知道它在那裡。', 'It really did become a fossil, but it stayed buried deep down. Houses and trees stand above it and nobody knows it is there.'], fact: ['科學家找到的化石只是很小的一部分。一定還有很多埋在地底，等著被發現。', 'The fossils scientists have found are only a small part. Many more must still be buried, waiting to be found.'] },
    eroded: { ico: '🌧️', name: ['露出來，又被磨碎了', 'Uncovered, then worn to bits'], story: ['化石露出來了，可是沒有人看到。風吹雨打，它裂成小碎片，滾下山坡不見了。', 'The fossil came to the surface, but nobody saw it. Wind and rain cracked it into little pieces that tumbled away.'], fact: ['化石露出地面以後，風雨也會繼續把它弄壞。所以找化石要靠運氣，也要有人常常去看。', 'Once a fossil reaches the surface, the weather keeps damaging it too. Finding fossils takes luck, and people who keep going out to look.'] },
    found: { ico: '🏛️', name: ['被發現的化石！', 'A fossil is found!'], story: ['你把沙子輕輕刷掉，一整副恐龍骨頭出現了！要連過五關才行，少了哪一關都不會有這個化石。', 'You gently brushed the sand away and a whole dinosaur skeleton appeared! It took five lucky steps in a row. Miss any one and this fossil would not exist.'], fact: ['英國「恐龍高速公路」的腳印也是這樣留下來的：恐龍踩過泥地之後，腳印被泥蓋住，一直到 2024 年才被採石場的工人發現。', 'The footprints of Britain’s “dinosaur highway” survived the same way: after the dinosaurs walked across the mud, their prints were covered over, and nobody saw them until a quarry worker found them in 2024.'] },
  };

  // ---------- 狀態 ----------
  const TRACK_Y = -46, VT = { x0: -320, x1: 320, y0: -230, y1: 230 }, GRIP = 40;
  const FV = { x0: -300, x1: 300, y0: -250, y1: 215 }, FV0 = { x0: -250, x1: 210, y0: -130, y1: 200 }, DIG = { x0: -200, x1: 200, y0: -140, y1: 140 }, GY = 40, SK = { x: -30, y: 18 };
  const trk = { ci: 0, stage: 'who', note: '', t: 0, wait: 0, A: { x: 0, y: 0, key: null }, B: { x: 0, y: 0, key: null }, dragged: false, walking: false };
  const fos = { stage: 0, phase: 'choose', pick: null, t: 0, ending: null, order: [], cells: null, total: 1, cleared: 0, bx: 0, by: 0, brushing: false, fresh: null, cue: {}, dust: [] };
  let solved = {}, endings = [];
  try { const o = JSON.parse(localStorage.getItem('kidsci-dinotrack-cases') || '{}'); for (const c of M.CASES) if (Number.isFinite(o[c.id])) solved[c.id] = clamp(Math.round(o[c.id]), 0, 3); } catch { solved = {}; }
  try { endings = JSON.parse(localStorage.getItem('kidsci-dinotrack-endings') || '[]').filter((k) => M.ENDINGS.includes(k)); } catch { endings = []; }
  const save = (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* 存不了也沒關係 */ } };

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
  const view = { ...VT };
  let cam = { s: 1, ox: 0, oy: 0 };
  function viewTarget() {
    if (tab === 'track') {
      if (trk.stage === 'who' || trk.stage === 'foot' || trk.stage === 'footok') { const p = trk.focus, w = clamp(trk.L * 4.2, 130, 640), h = w * 0.72; return { x0: p.x - w / 2, x1: p.x + w / 2, y0: p.y - h * 0.46, y1: p.y + h * 0.54 }; }
      return VT;
    }
    return fos.phase === 'brush' || fos.ending === 'found' ? DIG : fos.stage >= 2 || fos.pick === 'thick' ? FV : FV0;
  }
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
    el.textContent = text; el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${Math.max(64, sy(y))}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  const nope = () => { tone('square', 220, 130, 0.22, 0.13); try { navigator.vibrate?.(60); } catch { /* 沒有震動也沒關係 */ } };

  // ---------- 量腳印：案件和尺 ----------
  function setupCase(ci) {
    const c = M.CASES[ci], ppm = 520 / M.coreLength(c), Lp = c.foot * ppm, tw = M.trackway(c);
    const prints = tw.map((p, j) => ({ ...p, j, m: p.x, x: -260 + p.x * ppm, y: TRACK_Y + p.side * c.half * ppm, landed: true, ml: true }));
    prints.forEach((p, j) => { const prev = prints[j - 1], next = prints[j + 1]; p.a = prev ? (p.x - prev.x) / 2 : (next.x - p.x) / 2; p.b = next ? (next.x - p.x) / 2 : p.a; });
    Object.assign(trk, { ci, c, ppm, L: Lp, tw, prints, focus: prints.find((p) => p.i === 2), stage: 'who', note: '', t: 0, wait: 0, whoTries: 0, wrongWho: null, helped: false, foot: 0, strides: [], keep: null, guess: null, guessOk: false, sol: null, puffs: [], fresh: false, got: 0, again: false, walking: false, hipX: -9999, rt: 0, v: 0 });
    placeRuler();
  }
  function startCase(ci) { ac(); setupCase(clamp(ci, 0, M.CASES.length - 1)); pop(560, 0.1); renderPanel(); }
  function placeRuler() {
    const p = trk.focus, Lp = trk.L;
    if (trk.stage === 'who' || trk.stage === 'foot') { trk.A = { x: p.x - 0.95 * Lp, y: p.y + 1.02 * Lp, key: null }; trk.B = { x: p.x + 0.25 * Lp, y: p.y + 1.02 * Lp, key: null }; }
    else if (trk.stage === 'stride2') { trk.A = { x: 60, y: 78, key: null }; trk.B = { x: 190, y: 78, key: null }; }
    else { trk.A = { x: -200, y: 78, key: null }; trk.B = { x: -70, y: 78, key: null }; }
  }
  function footTargets() {
    const p = trk.focus, Lp = trk.L, th = trk.c.maker === 'theropod';
    return [{ key: 'heel', x: p.x - Lp / 2, y: p.y }, { key: 'toe', x: p.x + Lp / 2, y: p.y }, { key: 'left', x: p.x + (th ? 0.22 : 0.02) * Lp, y: p.y - (th ? 0.3 : 0.39) * Lp }, { key: 'right', x: p.x + (th ? 0.22 : 0.02) * Lp, y: p.y + (th ? 0.3 : 0.39) * Lp }];
  }
  const strideTargets = () => trk.prints.filter((p) => sx(p.x) > 16 && sx(p.x) < cw - 16).map((p) => ({ key: p.j, x: p.x, y: p.y }));
  const measuring = () => tab === 'track' && (trk.stage === 'foot' || trk.stage === 'stride' || trk.stage === 'stride2');
  function snap(end) {
    const foot = trk.stage === 'foot', list = foot ? footTargets() : strideTargets();
    let best = null, bd = foot ? Math.max(26 / cam.s, 0.24 * trk.L) : Math.max(30 / cam.s, 0.55 * trk.L);
    for (const q of list) { const d = Math.hypot(q.x - end.x, q.y - end.y); if (d < bd) { bd = d; best = q; } }
    end.key = best ? best.key : null;
    if (best) { end.x = best.x; end.y = best.y; pop(720, 0.07); }
  }
  function moveEnd(which, x, y) {
    const end = trk[which];
    end.x = clamp(x, wx(14), wx(cw - 14)); end.y = clamp(y, wy(52), wy(ch - GRIP - 28)); end.key = null;
  }
  function dropEnd(which) {
    if (!measuring()) return;
    const end = trk[which], other = trk[which === 'A' ? 'B' : 'A'];
    snap(end);
    if (end.key === null) trk.note = 'aim'; else if (other.key === null) trk.note = 'one'; else judge();
    renderPanel();
  }
  function judge() {
    const { A, B, c } = trk;
    if (trk.stage === 'foot') {
      const v = M.judgeFoot(A.key, B.key);
      if (v !== 'length') { trk.note = v; if (v !== 'same') nope(); return; }
      trk.foot = c.foot; trk.note = ''; trk.stage = 'footok'; trk.wait = reduce ? 1.6 : 2.6; ding();
      floatText(T(`腿高 ${num(M.hipHeight(c.foot))} 公尺！`, `Legs ${num(M.hipHeight(c.foot))} m tall!`), trk.focus.x, trk.focus.y - trk.L);
      return;
    }
    const pa = trk.prints[A.key], pb = trk.prints[B.key], v = M.judgePair(pa.j, pb.j);
    if (v !== 'stride') { trk.note = v; if (v !== 'same') nope(); return; }
    if (c.accel) { const want = trk.stage === 'stride' ? 'start' : 'end'; if (M.regionOf(c, pa.i, pb.i) !== want) { trk.note = `not${want}`; nope(); return; } }
    trk.strides.push(M.round2(Math.abs(pa.m - pb.m))); trk.note = ''; ding();
    if (c.accel && trk.stage === 'stride') { trk.keep = { A: { ...A }, B: { ...B } }; trk.stage = 'stride2'; placeRuler(); }
    else { trk.sol = M.solve(trk.foot, trk.strides); trk.stage = 'guess'; }
  }
  /** 把尺的兩頭直接放到指定的地方（測試和「幫我量」用） */
  function measure(a, b) {
    if (!measuring()) return;
    const list = trk.stage === 'foot' ? footTargets() : trk.prints.map((p) => ({ key: p.i, x: p.x, y: p.y, j: p.j }));
    const qa = list.find((q) => q.key === a), qb = list.find((q) => q.key === b); if (!qa || !qb) return;
    trk.A = { x: qa.x, y: qa.y, key: qa.j ?? qa.key }; trk.B = { x: qb.x, y: qb.y, key: qb.j ?? qb.key }; trk.dragged = true;
    judge(); renderPanel();
  }
  function autoMeasure() {
    if (!measuring()) return;
    ac(); trk.helped = true;
    const n = trk.c.paces.length + 1;
    if (trk.stage === 'foot') measure('heel', 'toe'); else if (trk.stage === 'stride2') measure(n - 3, n - 1); else measure(trk.c.accel ? 0 : 1, trk.c.accel ? 2 : 3);
  }
  function pickWho(kind) {
    if (trk.stage !== 'who') return;
    ac();
    if (kind === trk.c.maker) { trk.stage = 'foot'; trk.note = ''; trk.wrongWho = null; ding(); placeRuler(); }
    else { trk.whoTries++; trk.wrongWho = kind; trk.note = 'who'; nope(); }
    renderPanel();
  }
  function guess(g) {
    if (trk.stage !== 'guess') return;
    ac(); trk.guess = g; trk.guessOk = g === (trk.c.accel ? 'faster' : trk.sol.parts[0].gait); trk.stage = 'ready';
    if (trk.guessOk) ding(); else tone('sine', 300, 200, 0.3, 0.14);
    renderPanel();
  }
  function replay() {
    if (trk.stage !== 'ready' && trk.stage !== 'solved') return;
    ac(); trk.again = trk.stage === 'solved'; trk.stage = 'replay'; trk.rt = 0; trk.startX = wx(0) - 20; trk.hipX = trk.startX; trk.walking = true; trk.puffs = [];
    for (const p of trk.prints) { p.landed = false; p.ml = false; }
    pop(440, 0.1); renderPanel();
  }
  const bodyD = () => 0.4 * M.hipHeight(trk.c.foot) * trk.ppm;   // 蜥腳類肩膀在臀部前面多遠
  function finishCase() {
    const id = trk.c.id, s = M.stars(trk.whoTries, trk.helped, trk.guessOk);
    trk.stage = 'solved';
    if (!trk.again) { trk.got = s; trk.fresh = !(id in solved); if (!(id in solved) || s > solved[id]) { solved[id] = s; save('kidsci-dinotrack-cases', solved); } }
    ding(); if (!trk.again) floatText(T('破案！', 'Case solved!'), 0, -150);
    renderPanel();
  }
  function stepTrack(dt) {
    trk.t += dt;
    if (trk.stage === 'footok') { trk.wait -= dt; if (trk.wait <= 0) { trk.stage = 'stride'; placeRuler(); renderPanel(); } }
    for (const p of trk.puffs) p.t += dt * 1.6;
    trk.puffs = trk.puffs.filter((p) => p.t < 1);
    if (!trk.walking) return;
    const c = trk.c, th = c.maker === 'theropod', hip = M.hipHeight(c.foot);
    trk.v = M.speed(M.localStride(trk.tw, (trk.hipX + 260) / trk.ppm), hip);
    trk.hipX += trk.v * trk.ppm * dt; trk.rt += dt;
    const land = (x, y, big) => {
      if (sx(x) < -40 || sx(x) > cw + 40) return;
      trk.puffs.push({ x, y, t: 0, r: trk.L * (big ? 0.7 : 0.5) });
      if (th) { tone('sine', 150, 60, 0.16, 0.22); burst('lowpass', 700, 200, 0.12, 0.12); } else { tone('sine', 82, 30, 0.42, big ? 0.7 : 0.4); burst('lowpass', 400, 80, 0.3, 0.3); if (!reduce && big) shake = 0.14; }
    };
    for (const p of trk.prints) {
      if (!p.landed && trk.hipX >= p.x - p.a) { p.landed = true; land(p.x, p.y, true); }
      if (!th && !p.ml && trk.hipX + bodyD() >= p.x + 0.95 * trk.L - p.a) { p.ml = true; land(p.x + 0.95 * trk.L, p.y, false); }
    }
    const core = trk.prints.filter((p) => p.core), end = core[core.length - 1];
    if (trk.stage === 'replay' && trk.hipX > end.x + end.b) finishCase();
    if (trk.hipX > wx(cw) + M.hipHeight(c.foot) * trk.ppm * 1.1) { trk.walking = false; for (const p of trk.prints) { p.landed = true; p.ml = true; } }
  }

  // ---------- 量腳印：畫面 ----------
  const DECOR = (() => {
    const r = rng(11), out = { pebbles: [], cracks: [], puddles: [], ripples: [] };
    for (let i = 0; i < 90; i++) out.pebbles.push({ x: r() * 1700 - 850, y: r() * 760 - 300, r: 1.4 + r() * 3.4, c: r() });
    for (let i = 0; i < 30; i++) { let x = r() * 1700 - 850, y = r() * 760 - 300; const pts = [[x, y]]; let a = r() * 6.28; for (let k = 0; k < 4 + r() * 3; k++) { a += r() * 1.6 - 0.8; x += Math.cos(a) * (14 + r() * 22); y += Math.sin(a) * (14 + r() * 22); pts.push([x, y]); } out.cracks.push(pts); }
    for (let i = 0; i < 9; i++) { const up = r() < 0.5; out.puddles.push({ x: r() * 1500 - 750, y: up ? -150 - r() * 40 : 140 + r() * 160, rx: 30 + r() * 46, ry: 9 + r() * 12 }); }
    for (let i = 0; i < 26; i++) out.ripples.push({ x: r() * 1700 - 850, y: r() * 700 - 280, w: 30 + r() * 50 });
    return out;
  })();
  function mud() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#c8ae8a'); g.addColorStop(1, '#a88b68');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 泥灘旁邊淺淺的水
    const wy0 = -206;
    ctx.fillStyle = '#b39876'; ctx.fillRect(-3000, -3000, 6000, 3000 + wy0 + 26);
    ctx.fillStyle = '#6db3c0'; ctx.beginPath(); ctx.moveTo(-3000, -3000); ctx.lineTo(3000, -3000); ctx.lineTo(3000, wy0);
    for (let x = 3000; x >= -3000; x -= 40) ctx.lineTo(x, wy0 + 7 * Math.sin(x * 0.012 + time * 0.8) + 4 * Math.sin(x * 0.03));
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2.4; ctx.beginPath();
    for (let x = -1200; x <= 1200; x += 30) ctx.lineTo(x, wy0 + 7 * Math.sin(x * 0.012 + time * 0.8) + 4 * Math.sin(x * 0.03));
    ctx.stroke();
    ctx.strokeStyle = 'rgba(120,96,68,.35)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (const p of DECOR.ripples) { ctx.beginPath(); ctx.moveTo(p.x - p.w / 2, p.y); ctx.quadraticCurveTo(p.x, p.y - 5, p.x + p.w / 2, p.y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(96,74,50,.4)'; ctx.lineWidth = 1.3; ctx.lineJoin = 'round';
    for (const pts of DECOR.cracks) { ctx.beginPath(); pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.stroke(); }
    for (const p of DECOR.puddles) { ctx.fillStyle = 'rgba(110,170,185,.55)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(p.x - p.rx * 0.3, p.y - p.ry * 0.3, p.rx * 0.3, p.ry * 0.2, 0, 0, 7); ctx.fill(); }
    for (const p of DECOR.pebbles) { ctx.fillStyle = p.c < 0.5 ? 'rgba(92,74,56,.55)' : 'rgba(226,210,184,.6)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.75, p.c * 3, 0, 7); ctx.fill(); }
  }
  function toe(path, ox, ang, len, w) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const q = [[0, -w * 0.75], [len * 0.3, -w * 1.2], [len * 0.72, -w], [len * 0.86, -w * 0.38], [len, 0], [len * 0.86, w * 0.38], [len * 0.72, w], [len * 0.3, w * 1.2], [0, w * 0.75]].map(([x, y]) => [ox + x * c - y * s, x * s + y * c]);
    path.moveTo(...q[0]); path.bezierCurveTo(...q[1], ...q[2], ...q[3]); path.lineTo(...q[4]); path.lineTo(...q[5]); path.bezierCurveTo(...q[6], ...q[7], ...q[8]); path.closePath();
  }
  const SHAPES = {};
  /** 腳印的輪廓，中心在原點、朝右，全長 Lp：獸腳類三根腳趾加尖爪，蜥腳類是圓圓的後腳加三個爪痕 */
  function printPath(maker, Lp, side = 1) {
    const key = `${maker}|${Lp.toFixed(2)}|${side}`; if (SHAPES[key]) return SHAPES[key];
    const p = new Path2D();
    if (maker === 'theropod') { const ox = -0.32 * Lp; toe(p, ox, 0, 0.82 * Lp, 0.115 * Lp); toe(p, ox, -0.5, 0.62 * Lp, 0.105 * Lp); toe(p, ox, 0.5, 0.62 * Lp, 0.105 * Lp); p.moveTo(ox + 0.18 * Lp, 0); p.arc(ox, 0, 0.18 * Lp, 0, 7); }
    else { p.ellipse(0, 0, 0.5 * Lp, 0.39 * Lp, 0, 0, 7); for (const [x, y] of [[0.4, 0.2], [0.46, 0.02], [0.28, 0.33]]) { p.moveTo((x + 0.085) * Lp, side * y * Lp); p.arc(x * Lp, side * y * Lp, 0.085 * Lp, 0, 7); } }
    return (SHAPES[key] = p);
  }
  function printAt(maker, x, y, Lp, side, alpha = 1) {
    const path = printPath(maker, Lp, side);
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = alpha; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#dfcba9'; ctx.lineWidth = 0.13 * Lp; ctx.stroke(path);                 // 被擠高的泥邊
    ctx.strokeStyle = 'rgba(90,68,44,.5)'; ctx.lineWidth = 0.03 * Lp; ctx.stroke(path);
    ctx.fillStyle = '#6c533b'; ctx.fill(path);
    ctx.save(); ctx.clip(path); ctx.translate(0.03 * Lp, 0.04 * Lp); ctx.strokeStyle = 'rgba(38,24,12,.6)'; ctx.lineWidth = 0.1 * Lp; ctx.stroke(path); ctx.restore();   // 凹下去的陰影
    ctx.fillStyle = 'rgba(150,200,215,.32)'; ctx.beginPath(); ctx.ellipse(maker === 'theropod' ? -0.3 * Lp : -0.08 * Lp, 0.02 * Lp, 0.1 * Lp, 0.07 * Lp, 0, 0, 7); ctx.fill();   // 積了一點水
    ctx.restore();
  }
  function manusAt(x, y, Lp, alpha = 1) {
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = alpha; ctx.lineCap = 'round';
    ctx.strokeStyle = '#dcc7a4'; ctx.lineWidth = 0.24 * Lp; ctx.beginPath(); ctx.arc(-0.06 * Lp, 0, 0.2 * Lp, -1.25, 1.25); ctx.stroke();
    ctx.strokeStyle = '#6f553d'; ctx.lineWidth = 0.15 * Lp; ctx.beginPath(); ctx.arc(-0.06 * Lp, 0, 0.2 * Lp, -1.25, 1.25); ctx.stroke();
    ctx.restore();
  }
  function shoeAt(x, y, len) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12); ctx.fillStyle = '#6a513b';
    ctx.beginPath(); ctx.roundRect(-len * 0.5, -len * 0.17, len * 0.3, len * 0.34, len * 0.12); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-len * 0.14, -len * 0.2, len * 0.64, len * 0.4, len * 0.18); ctx.fill();
    ctx.strokeStyle = '#c8ae8a'; ctx.lineWidth = len * 0.035; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-len * 0.04 + i * len * 0.13, -len * 0.14); ctx.lineTo(-len * 0.04 + i * len * 0.13, len * 0.14); ctx.stroke(); }
    ctx.restore();
  }
  function tape(A, B, { faded = false, cm = false, exact = false, lift = 0 } = {}) {
    screen();
    const px0 = sx(A.x), py0 = sy(A.y), px1 = sx(B.x), py1 = sy(B.y);
    let ax = px0, ay = py0, bx = px1, by = py1;
    const d = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / d, uy = (by - ay) / d;
    let nx = -uy, ny = ux; if (ny > 0) { nx = -nx; ny = -ny; }
    ax += nx * lift; ay += ny * lift; bx += nx * lift; by += ny * lift;
    const hw = 8, metres = Math.hypot(B.x - A.x, B.y - A.y) / trk.ppm, ppm = d / Math.max(0.001, metres);
    ctx.globalAlpha = faded ? 0.7 : 1;
    ctx.fillStyle = 'rgba(40,24,6,.35)'; ctx.beginPath(); ctx.moveTo(ax + nx * hw + 2, ay + ny * hw + 4); ctx.lineTo(bx + nx * hw + 2, by + ny * hw + 4); ctx.lineTo(bx - nx * hw + 2, by - ny * hw + 4); ctx.lineTo(ax - nx * hw + 2, ay - ny * hw + 4); ctx.fill();
    ctx.fillStyle = faded ? '#e9d48b' : '#ffd23f'; ctx.strokeStyle = '#3a2a08'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(ax + nx * hw, ay + ny * hw); ctx.lineTo(bx + nx * hw, by + ny * hw); ctx.lineTo(bx - nx * hw, by - ny * hw); ctx.lineTo(ax - nx * hw, ay - ny * hw); ctx.closePath(); ctx.fill(); ctx.stroke();
    const step = ppm * 0.1 >= 7 ? 0.1 : ppm * 0.5 >= 7 ? 0.5 : 1;
    ctx.lineWidth = 1.5; ctx.beginPath();
    for (let k = 1; k * step < metres - 0.001; k++) { const major = step === 0.1 ? k % 5 === 0 : step === 0.5 ? k % 2 === 0 : true, px = ax + ux * k * step * ppm, py = ay + uy * k * step * ppm, t = major ? hw * 1.5 : hw * 0.8; ctx.moveTo(px + nx * hw, py + ny * hw); ctx.lineTo(px + nx * (hw - t), py + ny * (hw - t)); }
    ctx.stroke();
    if (lift) { ctx.strokeStyle = '#3a2a08'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(ax, ay); ctx.moveTo(px1, py1); ctx.lineTo(bx, by); ctx.stroke(); }
    for (const [px, py] of [[px0, py0], [px1, py1]]) { ctx.fillStyle = '#e2452e'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, 5.5, 0, 7); ctx.fill(); ctx.stroke(); }
    const text = cm ? T(`${Math.round(metres * 100)} 公分`, `${Math.round(metres * 100)} cm`) : T(`${num(metres, exact ? 2 : 1)} 公尺`, `${num(metres, exact ? 2 : 1)} m`);
    ctx.font = "800 15px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const tw = ctx.measureText(text).width + 18, off = 30 + 36 * Math.abs(uy) * (lift ? 0 : 1), mx = clamp((ax + bx) / 2 + nx * off, tw / 2 + 6, cw - tw / 2 - 6), my = Math.max(18, (ay + by) / 2 + ny * off);
    ctx.fillStyle = '#10202e'; ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(mx - tw / 2, my - 14, tw, 28, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe58a'; ctx.fillText(text, mx, my + 1);
    ctx.globalAlpha = 1;
    world();
  }
  function footPos(list, ref) {
    for (let k = 0; k < list.length; k++) {
      const p = list[k];
      if (ref < p.x - p.a) {
        if (k === 0) return { x: p.x, y: p.y, lift: 0 };
        const q = list[k - 1], t = clamp((ref - (q.x + q.b)) / Math.max(1, p.x - p.a - (q.x + q.b)), 0, 1), e = ease(t);
        return { x: mix(q.x, p.x, e), y: mix(q.y, p.y, e), lift: Math.sin(Math.PI * t) };
      }
      if (ref <= p.x + p.b) return { x: p.x, y: p.y, lift: 0 };
    }
    const p = list[list.length - 1]; return { x: p.x, y: p.y, lift: 0 };
  }
  function drawDino() {
    const c = trk.c, info = CASE[c.id], Lp = trk.L, hx = trk.hipX, cy = TRACK_Y, th = c.maker === 'theropod';
    const left = trk.prints.filter((p) => p.side < 0), right = trk.prints.filter((p) => p.side > 0);
    const u = M.hipHeight(c.foot) * trk.ppm * (th ? 1 : 0.8), hw = th ? Math.max(c.half * trk.ppm * 1.1, 0.13 * u) : c.half * trk.ppm * 0.95;
    const sway = Math.sin(trk.rt * (th ? 2.2 + trk.v * 0.8 : 1.6));
    const leg = (jx, jy, f, big, shape) => {
      ctx.fillStyle = 'rgba(50,32,14,.22)'; ctx.save(); ctx.translate(f.x + 3, f.y + 4); shape(1); ctx.restore();
      ctx.strokeStyle = info.dark; ctx.lineWidth = big; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(jx, jy); ctx.lineTo(f.x - (th ? 0.2 * Lp : 0), f.y); ctx.stroke();
      ctx.fillStyle = info.dark; ctx.save(); ctx.translate(f.x, f.y - f.lift * 2); shape(1 + 0.16 * f.lift); ctx.restore();
    };
    ctx.fillStyle = 'rgba(50,32,14,.2)'; ctx.beginPath(); ctx.ellipse(hx + (th ? 0.1 : 0.25) * u + 6, cy + 9, (th ? 0.62 : 0.78) * u, hw * 1.3, 0, 0, 7); ctx.fill();
    if (th) {
      const fl = footPos(left, hx), fr = footPos(right, hx);
      const paw = (k) => { ctx.scale(0.9 * k * (trk.dl || Lp) / Lp, 0.9 * k * (trk.dl || Lp) / Lp); ctx.fill(printPath('theropod', Lp)); };
      leg(hx + 0.04 * u, cy - hw * 0.62, fl, hw * 0.5, paw); leg(hx + 0.04 * u, cy + hw * 0.62, fr, hw * 0.5, paw);
      ctx.fillStyle = info.color;
      ctx.beginPath(); ctx.moveTo(hx + 0.05 * u, cy - hw * 0.8); ctx.quadraticCurveTo(hx - 0.45 * u, cy - hw * 0.45 + sway * 0.05 * u, hx - 0.92 * u, cy + sway * 0.1 * u); ctx.quadraticCurveTo(hx - 0.45 * u, cy + hw * 0.45 + sway * 0.05 * u, hx + 0.05 * u, cy + hw * 0.8); ctx.fill();   // 尾巴
      ctx.strokeStyle = info.dark; ctx.lineWidth = hw * 0.22; ctx.lineCap = 'round';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx + 0.4 * u, cy + s * hw * 0.7); ctx.lineTo(hx + 0.49 * u, cy + s * hw * 1.05 + s * sway * 2); ctx.stroke(); }   // 小手
      ctx.fillStyle = info.color;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(hx + 0.05 * u, cy + s * hw * 0.78, 0.13 * u, hw * 0.4, s * 0.25, 0, 7); ctx.fill(); }   // 大腿
      ctx.beginPath(); ctx.ellipse(hx + 0.2 * u, cy, 0.34 * u, hw * 0.92, 0, 0, 7); ctx.fill();   // 身體
      ctx.beginPath(); ctx.ellipse(hx + 0.55 * u, cy - sway * 0.015 * u, 0.16 * u, hw * 0.5, 0, 0, 7); ctx.fill();   // 脖子
      ctx.beginPath(); ctx.ellipse(hx + 0.74 * u, cy - sway * 0.03 * u, 0.13 * u, hw * 0.6, 0, 0, 7); ctx.fill();   // 頭
      ctx.beginPath(); ctx.ellipse(hx + 0.86 * u, cy - sway * 0.03 * u, 0.085 * u, hw * 0.44, 0, 0, 7); ctx.fill();   // 嘴巴
      ctx.fillStyle = info.dark;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(hx + (0.44 - i * 0.13) * u, cy + (i > 3 ? sway * 0.02 * u * (i - 3) : 0), 0.022 * u, hw * (0.62 - i * 0.07), 0, 0, 7); ctx.fill(); }   // 背上的條紋
      for (const s of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx + 0.74 * u, cy - sway * 0.03 * u + s * hw * 0.4, Math.max(2, hw * 0.16), 0, 7); ctx.fill(); ctx.fillStyle = '#1b2530'; ctx.beginPath(); ctx.arc(hx + 0.755 * u, cy - sway * 0.03 * u + s * hw * 0.4, Math.max(1, hw * 0.08), 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(hx + 0.91 * u, cy - sway * 0.03 * u + s * hw * 0.16, Math.max(0.8, hw * 0.045), 0, 7); ctx.fill(); }
    } else {
      const D = bodyD(), mk = (list) => list.map((p) => ({ x: p.x + 0.95 * Lp, y: p.y, a: p.a, b: p.b }));
      const pes = (k) => { ctx.beginPath(); ctx.ellipse(0, 0, 0.46 * Lp * k, 0.36 * Lp * k, 0, 0, 7); ctx.fill(); }, man = (k) => { ctx.beginPath(); ctx.ellipse(0, 0, 0.24 * Lp * k, 0.22 * Lp * k, 0, 0, 7); ctx.fill(); };
      leg(hx, cy - hw * 0.6, footPos(left, hx), Lp * 0.5, pes); leg(hx, cy + hw * 0.6, footPos(right, hx), Lp * 0.5, pes);
      leg(hx + D, cy - hw * 0.55, footPos(mk(left), hx + D), Lp * 0.34, man); leg(hx + D, cy + hw * 0.55, footPos(mk(right), hx + D), Lp * 0.34, man);
      ctx.fillStyle = info.color;
      ctx.beginPath(); ctx.moveTo(hx, cy - hw * 0.62); ctx.quadraticCurveTo(hx - 0.4 * u, cy - hw * 0.3 + sway * 0.03 * u, hx - 0.85 * u, cy + sway * 0.08 * u); ctx.quadraticCurveTo(hx - 0.4 * u, cy + hw * 0.3 + sway * 0.03 * u, hx, cy + hw * 0.62); ctx.fill();   // 尾巴
      const nx0 = hx + D + 0.1 * u, nx1 = hx + D + 0.62 * u, ny1 = cy - sway * 0.035 * u;
      ctx.beginPath(); ctx.moveTo(nx0 - 0.1 * u, cy - hw * 0.42); ctx.quadraticCurveTo(nx0 + 0.2 * u, cy - hw * 0.2, nx1, ny1 - hw * 0.12); ctx.lineTo(nx1, ny1 + hw * 0.12); ctx.quadraticCurveTo(nx0 + 0.2 * u, cy + hw * 0.2, nx0 - 0.1 * u, cy + hw * 0.42); ctx.fill();   // 長脖子
      ctx.beginPath(); ctx.ellipse(hx + D / 2, cy, D / 2 + 0.2 * u, hw * 0.92, 0, 0, 7); ctx.fill();   // 身體
      ctx.beginPath(); ctx.ellipse(nx1 + 0.04 * u, ny1, 0.085 * u, hw * 0.2, 0, 0, 7); ctx.fill();   // 小小的頭
      ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.beginPath(); ctx.ellipse(hx + D / 2, cy, D / 2 + 0.08 * u, hw * 0.4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = info.dark; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(hx + D / 2 + (i - 3) * 0.085 * u, cy + (i % 2 ? 1 : -1) * hw * 0.5, hw * 0.07, 0, 7); ctx.fill(); }
      for (const s of [-1, 1]) { ctx.fillStyle = '#1b2530'; ctx.beginPath(); ctx.arc(nx1 + 0.06 * u, ny1 + s * hw * 0.11, Math.max(1.5, hw * 0.04), 0, 7); ctx.fill(); }
    }
    label(T(`時速大約 ${Math.round(M.kmh(trk.v))} 公里`, `About ${Math.round(M.kmh(trk.v))} km/h`), hx + 0.2 * u, cy - hw - (th ? 0.5 : 0.62) * Lp - 18 / cam.s, { size: 14, color: '#fff3d6' });
  }
  function drawRace() {
    // 走路的人和腳踏車：跟恐龍用同一個比例尺、同時出發
    screen();
    const y0 = ch - 104, lanes = [[M.WALK_KMH, '🚶', T('大人走路', 'Adult walking')], [M.BIKE_KMH, '🚲', T('騎腳踏車', 'Cycling')]];
    ctx.fillStyle = 'rgba(11,22,38,.78)'; ctx.fillRect(0, y0, cw, 104);
    ctx.font = "700 12.5px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textBaseline = 'middle'; ctx.fillStyle = '#dbe6f0';
    ctx.textAlign = 'left'; ctx.fillText(T(`🚶 ${lanes[0][2]}：時速 ${lanes[0][0]} 公里`, `🚶 ${lanes[0][2]}: ${lanes[0][0]} km/h`), 10, y0 + 14);
    ctx.textAlign = 'right'; ctx.fillText(T(`🚲 ${lanes[1][2]}：時速 ${lanes[1][0]} 公里`, `🚲 ${lanes[1][2]}: ${lanes[1][0]} km/h`), cw - 10, y0 + 14);
    lanes.forEach(([k, ico], i) => {
      const y = y0 + 40 + i * 27, x = sx(trk.startX + (k / 3.6) * trk.ppm * trk.rt);
      ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(0, y + 12); ctx.lineTo(cw, y + 12); ctx.stroke(); ctx.setLineDash([]);
      if (x < cw + 30) { ctx.save(); ctx.translate(Math.max(x, -30), y); ctx.scale(-1, 1); ctx.font = '24px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(ico, 0, 0); ctx.restore(); }
    });
    world();
  }
  function drawTrack() {
    mud();
    const c = trk.c, th = c.maker === 'theropod', Lp = trk.L, st = trk.stage, zoom = st === 'who' || st === 'foot' || st === 'footok';
    const dl = trk.dl = zoom ? Lp : Math.max(Lp, 20 / cam.s);   // 小螢幕上的小腳印畫大一點才看得清楚
    for (const p of trk.prints) {
      if (sx(p.x) < -Lp * cam.s - 40 || sx(p.x) > cw + Lp * cam.s + 40) continue;
      printAt(c.maker, p.x, p.y, dl, p.side, p.landed ? 1 : 0.2);
      if (!th) manusAt(p.x + 0.95 * Lp, p.y + p.side * 0.06 * Lp, Lp, p.ml ? 1 : 0.2);
    }
    for (const p of trk.puffs) { ctx.strokeStyle = `rgba(240,226,200,${1 - p.t})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * (1 + p.t), p.r * 0.8 * (1 + p.t), 0, 0, 7); ctx.stroke(); }
    if (zoom) {
      const f = trk.focus, s = M.SHOE * trk.ppm, zx = f.x - Math.max(1.35 * Lp, 0.5 * Lp + s * 0.9), zy = f.y - Math.max(0.75 * Lp, s * 0.9);
      shoeAt(zx, zy, s);
      label(T('小朋友的鞋印 20 公分', 'A child’s shoe print, 20 cm'), zx, zy - s * 0.3 - 16 / cam.s, { size: 12, color: '#fff3d6' });
      if (st === 'foot') for (const q of footTargets()) { screen(); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.fillStyle = 'rgba(20,30,40,.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx(q.x), sy(q.y), 6 + Math.sin(time * 4) * 1.2, 0, 7); ctx.fill(); ctx.stroke(); world(); }
      if (st === 'footok') { const hip = M.hipHeight(c.foot); label(T(`腳印 ${Math.round(c.foot * 100)} 公分 × 4 ＝ 腿高 ${num(hip)} 公尺`, `Print ${Math.round(c.foot * 100)} cm × 4 = legs ${num(hip)} m`), f.x, f.y - 1.25 * Lp, { size: 15, color: '#ffe58a' }); }
    } else if (st === 'stride' || st === 'stride2') {
      for (const p of trk.prints) {
        if (sx(p.x) < 16 || sx(p.x) > cw - 16) continue;
        screen(); ctx.strokeStyle = p.side < 0 ? '#7fe0ff' : '#ffb3a0'; ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), Math.max(15, dl * cam.s * 0.62), 0, 7); ctx.stroke(); ctx.setLineDash([]); world();
        label(p.side < 0 ? T('左', 'L') : T('右', 'R'), p.x, p.y + p.side * (Math.max(15, dl * cam.s * 0.62) + 13) / cam.s, { size: 13, color: p.side < 0 ? '#bdf0ff' : '#ffd9cf' });
      }
    }
    // 尺
    const lift = Math.round(dl * cam.s * 0.5 + 14);
    if (trk.keep && st !== 'who' && st !== 'foot') tape(trk.keep.A, trk.keep.B, { faded: true, exact: true, lift });
    if (st === 'foot' || st === 'footok') tape(trk.A, trk.B, { cm: true });
    else if (st !== 'who') tape(trk.A, trk.B, { exact: trk.A.key !== null && trk.B.key !== null, faded: st === 'replay' || trk.walking, lift });
    if (!zoom) {   // 比例尺
      const x1 = wx(cw - 16), x0 = x1 - trk.ppm, y = -172;
      ctx.strokeStyle = 'rgba(30,22,12,.8)'; ctx.lineWidth = 3 / cam.s; ctx.beginPath(); ctx.moveTo(x0, y - 5); ctx.lineTo(x0, y + 5); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.moveTo(x1, y - 5); ctx.lineTo(x1, y + 5); ctx.stroke();
      label(T('1 公尺', '1 m'), (x0 + x1) / 2, y - 12 / cam.s, { size: 12, color: '#fff3d6' });
    }
    if (measuring()) {
      screen();
      for (const e of [trk.A, trk.B]) { ctx.strokeStyle = '#3a2a08'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx(e.x), sy(e.y) + 6); ctx.lineTo(sx(e.x), sy(e.y) + GRIP - 20); ctx.stroke(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2; ctx.stroke(); }
      if (!trk.dragged) { const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '38px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', sx(trk.B.x) + 6, sy(trk.B.y) + GRIP + 52 - t * 14); ctx.globalAlpha = 1; }
      world();
    }
    // 步幅是幾個腿高
    if ((st === 'guess' || st === 'ready' || (st === 'solved' && !trk.walking)) && trk.sol) {
      const part = trk.sol.parts[trk.sol.parts.length - 1], hipPx = trk.sol.hip * trk.ppm, x0 = Math.min(trk.A.x, trk.B.x), x1 = Math.max(trk.A.x, trk.B.x), yb = TRACK_Y + c.half * trk.ppm + 0.5 * Lp + 30;
      ctx.save(); ctx.beginPath(); ctx.rect(x0, yb - 20, x1 - x0, 40); ctx.clip();
      for (let k = 0; k * hipPx < x1 - x0; k++) { ctx.fillStyle = k % 2 ? '#ffc58a' : '#ff9f43'; ctx.beginPath(); ctx.roundRect(x0 + k * hipPx + 1, yb - 9, hipPx - 2, 18, 6); ctx.fill(); ctx.strokeStyle = '#7a3b10'; ctx.lineWidth = 1.5; ctx.stroke(); }
      ctx.restore();
      label(T(`🦵 步幅 ＝ ${num(part.rel)} 個腿高`, `🦵 Stride = ${num(part.rel)} leg heights`), (x0 + x1) / 2, yb + 26, { size: 13.5, color: '#ffe0b8' });
    }
    if (trk.walking) { drawDino(); drawRace(); }
  }

  // ---------- 骨頭變化石：流程 ----------
  const DUR = { flood: 4.2, stay: 6.2, thin: 4.2, thick: 4.8, acid: 4.2, mineral: 4.4, deep: 3.6, uplift: 5.6, nobody: 5, find: 2.8 };
  function resetFossil(stage = 0) {
    Object.assign(fos, { stage, phase: 'choose', pick: null, t: 0, ending: null, cells: null, cleared: 0, fresh: null, cue: {}, dust: [], brushing: false });
    if (stage === 0 || fos.order.length !== M.STEPS.length) fos.order = M.STEPS.map(() => Math.random() < 0.5);
    stopRoar(); renderPanel();
  }
  function choose(pick) {
    if (tab !== 'fossil' || fos.phase !== 'choose') return;
    const s = M.STEPS[fos.stage]; if (pick !== s.good && pick !== s.bad) return;
    ac(); fos.pick = pick; fos.phase = 'anim'; fos.t = 0; fos.cue = {}; pop(520, 0.1); renderPanel();
  }
  function endFossil(id) {
    fos.phase = 'end'; fos.ending = id; stopRoar();
    if (!endings.includes(id)) { endings.push(id); fos.fresh = id; save('kidsci-dinotrack-endings', endings); }
    if (id === 'found') { ding(); boom(0.28); floatText(T('找到了！', 'Found it!'), 0, -90); } else tone('sine', 300, 150, 0.5, 0.16);
    renderPanel();
  }
  const cue = (name, at, fn) => { if (!fos.cue[name] && fos.t >= at) { fos.cue[name] = 1; fn(); } };
  function stepFossil(dt) {
    fos.t += dt;
    for (const d of fos.dust) { d.t += dt * 1.8; d.x += d.vx * dt; d.y += d.vy * dt; }
    fos.dust = fos.dust.filter((d) => d.t < 1);
    if (fos.phase !== 'anim') return;
    const p = fos.pick;
    if (p === 'flood' || p === 'thin') { cue('in', 0, () => setRoar(0.3, 420, 0.5)); cue('out', 2.5, stopRoar); }
    if (p === 'stay') for (let i = 0; i < 5; i++) cue(`c${i}`, 1.6 + i * 0.32, () => tone('square', 210, 90, 0.11, 0.13));
    if (p === 'thick') for (let i = 0; i < 5; i++) cue(`l${i}`, 0.1 + i * 0.64, () => { tone('sine', 120, 50, 0.25, 0.4); burst('lowpass', 500, 120, 0.2, 0.18); });
    if (p === 'acid') cue('f', 1.3, () => burst('highpass', 2600, 1400, 1.6, 0.1));
    if (p === 'mineral') for (let i = 0; i < 5; i++) cue(`s${i}`, 1.1 + i * 0.5, () => pop(900 + i * 130, 0.07));
    if (p === 'uplift') { cue('b', 0, () => { boom(0.45); setRoar(0.3, 130, 0.3); if (!reduce) shake = 1.4; }); cue('r', 1.9, () => setRoar(0.14, 1900, 0.5)); cue('o', 5.1, stopRoar); }
    if (p === 'nobody') { cue('r', 0, () => setRoar(0.14, 1900, 0.5)); cue('c', 2.6, () => burst('highpass', 1200, 300, 0.5, 0.2)); cue('o', 4.4, stopRoar); }
    if (p === 'find') cue('!', 1.8, () => { pop(1000, 0.12); setTimeout(() => pop(1400, 0.12), 120); });
    if (fos.t < DUR[p]) return;
    const o = M.outcome(fos.stage, p);
    stopRoar();
    if (o.next !== undefined) { fos.stage = o.next; fos.phase = 'choose'; fos.pick = null; fos.t = 0; ding(); floatText(T('過關！', 'Step passed!'), 0, -120); renderPanel(); }
    else if (o.dig) startBrush();
    else endFossil(o.ending);
  }
  // 挖出來：用刷子把沙子刷掉
  const GRID = { cols: 16, rows: 6, x0: -184, y0: -66, w: 23, h: 21 };
  function startBrush() {
    const r = rng(5);
    fos.cells = Array.from({ length: GRID.cols * GRID.rows }, () => ({ on: true, k: r() }));
    fos.total = fos.cells.length; fos.cleared = 0; fos.phase = 'brush'; fos.bx = -150; fos.by = 70; fos.t = 0;
    pop(700, 0.1); renderPanel();
  }
  let lastBrush = 0;
  function brushAt(x, y) {
    if (fos.phase !== 'brush') return;
    fos.bx = x; fos.by = y; let n = 0;
    fos.cells.forEach((cell, i) => {
      if (!cell.on) return;
      const cx = GRID.x0 + (i % GRID.cols + 0.5) * GRID.w, cy = GRID.y0 + (Math.floor(i / GRID.cols) + 0.5) * GRID.h;
      if (Math.hypot(cx - x, cy - y) < 30) { cell.on = false; n++; if (fos.dust.length < 60) fos.dust.push({ x: cx, y: cy, vx: rnd(-40, 40), vy: rnd(-50, -10), t: 0 }); }
    });
    if (!n) return;
    fos.cleared += n;
    if (time - lastBrush > 0.09) { lastBrush = time; burst('highpass', 2400, 1500, 0.09, 0.07); }
    if (fos.cleared / fos.total >= M.BRUSH_DONE) { for (const cell of fos.cells) cell.on = false; fos.cleared = fos.total; endFossil('found'); } else updateBrush();
  }
  function sweep() {
    if (fos.phase !== 'brush') return;
    ac();
    const i = fos.cells.findIndex((cell) => cell.on); if (i < 0) return;
    const col = i % GRID.cols;
    for (let r = 0; r < GRID.rows; r += 2) brushAt(GRID.x0 + (col + 1) * GRID.w, GRID.y0 + (r + 1) * GRID.h);
  }
  function updateBrush() {
    const f = fos.cleared / fos.total;
    if ($('#m-brush')) { $('#m-brush').textContent = `${Math.round(f * 100)}%`; $('#m-brushbar').style.width = `${f * 100}%`; }
  }
  function sceneVars() {
    const s = fos.stage, t = fos.t, p = fos.phase === 'anim' || fos.phase === 'end' ? fos.pick : null;
    const v = { water: 0, bury: s >= 1 ? 1 : 0, flesh: s >= 1 ? 0 : 1, layers: s >= 2 ? 1 : 0, rock: s >= 2 ? 1 : 0, mineral: s >= 3 ? 1 : 0, uplift: s >= 4 ? 1 : 0, erode: s >= 4 ? 1 : 0, erode2: 0, scatter: 0, drift: 0, fall: 0, alpha: 1, scav: -1, drops: 0, acid: false, modern: 0, rain: 0, walker: -1 };
    if (p === 'flood') { v.water = ss(t, 0, 1.2) * (1 - ss(t, 2.2, 3.4)); v.bury = ss(t, 1.0, 2.4); v.flesh = 1 - ss(t, 2.6, 3.8); }
    if (p === 'stay') { v.scav = t; v.flesh = 1 - ss(t, 1.5, 3.1); v.scatter = ss(t, 2.4, 3.6); v.rain = t > 3.9 && t < 5.5 ? 1 : 0; v.alpha = 1 - ss(t, 4.2, 5.9); }
    if (p === 'thin') { v.water = ss(t, 0, 1.2) * (1 - ss(t, 2.2, 3.4)); v.bury = 1 - ss(t, 0.8, 2.0); v.scatter = ss(t, 1.2, 2.8) * 0.5; v.drift = ss(t, 1.3, 3.8); v.alpha = 1 - ss(t, 2.6, 3.9); }
    if (p === 'thick') { v.layers = clamp(t / 3.2, 0, 1); v.rock = ss(t, 2.6, 4.4); }
    if (p === 'acid') { v.drops = t < 3.7 ? 1 : 0; v.acid = true; v.alpha = 1 - ss(t, 1.4, 3.8); }
    if (p === 'mineral') { v.drops = t < 4 ? 1 : 0; v.mineral = ss(t, 1.0, 3.9); }
    if (p === 'deep') v.modern = ss(t, 0.4, 2.8);
    if (p === 'uplift') { v.uplift = ss(t, 0, 1.8); v.erode = ss(t, 2.0, 5.1); v.rain = t > 1.9 && t < 5.2 ? 1 : 0; }
    if (p === 'nobody') { v.rain = t < 4.5 ? 1 : 0; v.erode2 = ss(t, 0, 3.2); v.scatter = ss(t, 1.0, 3.4) * 0.6; v.fall = ss(t, 1.6, 4.4); v.alpha = 1 - ss(t, 2.8, 4.7); }
    if (p === 'find') v.walker = t;
    return v;
  }

  // ---------- 骨頭變化石：畫面 ----------
  const BONES = (() => {
    const out = [], seg = (ax, ay, bx, by, w) => out.push({ ax, ay, bx, by, w });
    const line = (u) => (u < 0.42 ? [mix(-132, -46, u / 0.42), mix(20, -4, Math.pow(u / 0.42, 0.8))] : u < 0.8 ? [mix(-46, 40, (u - 0.42) / 0.38), -4 - 6 * Math.sin(((u - 0.42) / 0.38) * Math.PI)] : [mix(40, 76, (u - 0.8) / 0.2), mix(-4, 4, Math.pow((u - 0.8) / 0.2, 1.5))]);
    const N = 24; for (let i = 0; i < N; i++) { const a = line(i / N + 0.004), b = line((i + 0.7) / N); seg(a[0], a[1], b[0], b[1], 2.2 + 3.6 * Math.sin(Math.min(1, (i + 2) / N) * Math.PI * 0.92)); }
    for (const x of [-22, -10, 2, 14, 26]) { const y = line(0.42 + ((x + 46) / 86) * 0.38)[1]; seg(x, y + 3, x - 4, y + 13, 2.2); seg(x - 4, y + 13, x - 1, y + 20, 2); }   // 肋骨
    seg(-52, -2, -36, 3, 8);                                                               // 骨盆
    seg(-42, 2, -20, 15, 5); seg(-20, 15, -46, 20, 4); seg(-46, 20, -60, 17.5, 3);         // 後腿
    seg(-38, 3, -12, 11, 4.4); seg(-12, 11, -30, 20.5, 3.4);
    seg(30, 0, 39, 11, 3.2); seg(39, 11, 51, 14, 2.6);                                     // 前肢
    out.push({ skull: true, ax: 78, ay: 2, bx: 104, by: 10, w: 0 });
    const r = rng(23); for (const b of out) { b.dx = r() * 2 - 1; b.rot = r() * 2 - 1; b.k = r(); }
    return out;
  })();
  function skeleton(k, color, { scatter = 0, drift = 0, fall = 0, alpha = 1, glow = 0 } = {}) {
    if (alpha <= 0.01) return;
    ctx.globalAlpha = alpha; ctx.lineCap = 'round';
    for (const b of BONES) {
      const mx = (b.ax + b.bx) / 2, my = (b.ay + b.by) / 2;
      ctx.save();
      ctx.translate((mx + b.dx * scatter * 60 + drift * (140 + b.k * 190)) * k, (my + (21 - my) * scatter * 0.85 + fall * (16 + b.k * 46)) * k);
      ctx.rotate(b.rot * scatter * 1.7 + drift * b.rot * 3 + fall * b.rot * 2); ctx.scale(k, k);
      if (b.skull) {
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.moveTo(-14, -8); ctx.quadraticCurveTo(2, -13, 15, -4); ctx.lineTo(16, 1.5); ctx.quadraticCurveTo(4, 4.5, -10, 5.5); ctx.quadraticCurveTo(-18, 0, -14, -8); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-10, 7); ctx.quadraticCurveTo(4, 7.5, 14, 4); ctx.lineTo(13.5, 6.5); ctx.quadraticCurveTo(2, 11.5, -9, 10); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(30,20,12,.6)'; ctx.beginPath(); ctx.arc(-4.5, -3, 3.1, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(10.5, -2.5, 1.2, 0, 7); ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = 1.1; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-2 + i * 3, 4.2); ctx.lineTo(-1.4 + i * 3, 6.6); ctx.stroke(); }
      } else {
        ctx.strokeStyle = color; ctx.lineWidth = b.w; ctx.beginPath(); ctx.moveTo(b.ax - mx, b.ay - my); ctx.lineTo(b.bx - mx, b.by - my); ctx.stroke();
        if (glow > 0) { ctx.strokeStyle = `rgba(255,255,255,${0.35 * glow})`; ctx.lineWidth = b.w * 0.35; ctx.stroke(); }
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  function flesh(alpha) {
    if (alpha <= 0.01) return;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#4c8659'; ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-36, 6); ctx.lineTo(-12, 13); ctx.lineTo(-30, 19); ctx.stroke();
    ctx.fillStyle = '#5f9e6e';
    ctx.beginPath(); ctx.moveTo(-36, -15); ctx.quadraticCurveTo(-100, -2, -137, 21); ctx.quadraticCurveTo(-90, 22, -36, 15); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-2, 0, 50, 21, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(30, -17); ctx.quadraticCurveTo(62, -15, 82, -5); ctx.lineTo(82, 16); ctx.quadraticCurveTo(58, 15, 30, 14); ctx.fill();
    ctx.beginPath(); ctx.ellipse(93, 6, 18, 12, 0.1, 0, 7); ctx.fill();
    ctx.fillStyle = '#a8cf9a'; ctx.beginPath(); ctx.ellipse(-2, 12, 40, 8.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#3f7a4d'; for (const x of [-30, -12, 6, 24]) { ctx.beginPath(); ctx.ellipse(x, -13, 6, 4.5, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#4c8659'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-42, 4); ctx.lineTo(-20, 16); ctx.lineTo(-52, 20.5); ctx.stroke();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(30, 3); ctx.lineTo(40, 13); ctx.lineTo(52, 15.5); ctx.stroke();
    ctx.strokeStyle = '#1b2530'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(86, 0); ctx.lineTo(92, 5); ctx.moveTo(92, 0); ctx.lineTo(86, 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(100, 12); ctx.lineTo(109, 10); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  function miniDino(x, y, s, col, bob = 0, run = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, Math.abs(s));
    const sw = Math.sin(run) * 5;
    ctx.strokeStyle = col; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-2, -16); ctx.lineTo(-2 + sw, 0); ctx.moveTo(3, -16); ctx.lineTo(3 - sw, 0); ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(0, -20, 13, 7.5, -0.15, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-10, -24); ctx.quadraticCurveTo(-26, -25, -37, -15); ctx.quadraticCurveTo(-24, -18, -10, -16); ctx.fill();
    ctx.save(); ctx.translate(10, -23); ctx.rotate(bob);
    ctx.beginPath(); ctx.moveTo(-3, 3); ctx.quadraticCurveTo(4, -8, 9, -16); ctx.lineTo(15, -13); ctx.quadraticCurveTo(8, -3, 4, 6); ctx.fill();
    ctx.beginPath(); ctx.ellipse(16, -16, 8.5, 4.8, 0.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(15, -17.5, 1.8, 0, 7); ctx.fill(); ctx.fillStyle = '#1b2530'; ctx.beginPath(); ctx.arc(15.6, -17.5, 0.95, 0, 7); ctx.fill();
    ctx.restore(); ctx.restore();
  }
  function explorer(x, y, walk, cheer) {
    ctx.save(); ctx.translate(x, y);
    const sw = Math.sin(walk) * 6;
    ctx.strokeStyle = '#2c4a6e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-2, -18); ctx.lineTo(-2 + sw, 0); ctx.moveTo(2, -18); ctx.lineTo(2 - sw, 0); ctx.stroke();
    ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.roundRect(-13, -39, 8, 17, 3); ctx.fill();
    ctx.fillStyle = '#e8573f'; ctx.beginPath(); ctx.roundRect(-7, -41, 14, 25, 5); ctx.fill();
    ctx.strokeStyle = '#f2c9a0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(4, -35); ctx.lineTo(cheer ? 11 : 13, cheer ? -52 : -27); ctx.stroke();
    ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(0, -49, 8.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#d9b36a'; ctx.beginPath(); ctx.ellipse(0, -54, 13.5, 3.4, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(0, -55, 8, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#1b2530'; ctx.beginPath(); ctx.arc(4, -49, 1.3, 0, 7); ctx.fill();
    ctx.restore();
  }
  function fern(x, y, s = 1) { ctx.strokeStyle = '#3e8a4c'; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round'; for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.36 + Math.sin(time * 0.8 + x) * 0.03; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(a) * 16 * s, y + Math.sin(a) * 22 * s, x + Math.cos(a) * 30 * s, y + Math.sin(a) * 22 * s + 6 * s); ctx.stroke(); } }
  function conifer(x, y, s = 1) { ctx.fillStyle = '#6b4a2e'; ctx.fillRect(x - 3 * s, y - 20 * s, 6 * s, 20 * s); ctx.fillStyle = '#2f7a4b'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - (20 - i * 4) * s, y - (14 + i * 15) * s); ctx.lineTo(x, y - (40 + i * 16) * s); ctx.lineTo(x + (20 - i * 4) * s, y - (14 + i * 15) * s); ctx.fill(); } }
  function cycad(x, y, s = 1) { ctx.fillStyle = '#7a5a36'; ctx.beginPath(); ctx.roundRect(x - 6 * s, y - 18 * s, 12 * s, 18 * s, 4 * s); ctx.fill(); ctx.strokeStyle = '#4c9a4f'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round'; for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.42; ctx.beginPath(); ctx.moveTo(x, y - 17 * s); ctx.quadraticCurveTo(x + Math.cos(a) * 18 * s, y - 17 * s + Math.sin(a) * 26 * s, x + Math.cos(a) * 32 * s, y - 14 * s + Math.sin(a) * 18 * s); ctx.stroke(); } }
  function roundTree(x, y, s = 1) { ctx.fillStyle = '#6b4a2e'; ctx.fillRect(x - 3 * s, y - 22 * s, 6 * s, 22 * s); ctx.fillStyle = '#4c9a4f'; for (const [dx, dy, r] of [[0, -34, 15], [-11, -26, 11], [11, -26, 11]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill(); } }
  function house(x, y) { ctx.fillStyle = '#f2ede2'; ctx.fillRect(x - 20, y - 26, 40, 26); ctx.fillStyle = '#c9513f'; ctx.beginPath(); ctx.moveTo(x - 26, y - 26); ctx.lineTo(x, y - 46); ctx.lineTo(x + 26, y - 26); ctx.fill(); ctx.fillStyle = '#6b4a2e'; ctx.fillRect(x - 5, y - 15, 10, 15); ctx.fillStyle = '#7ec8ea'; ctx.fillRect(x + 8, y - 20, 8, 8); ctx.fillRect(x - 16, y - 20, 8, 8); }
  const LAYER = ['#c6a16b', '#b48a58', '#d2b380', '#a67d52', '#c29d6c'];
  function drawSection() {
    const v = sceneVars(), s = fos.stage;
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#8fd0ec'); g.addColorStop(0.6, '#e4f4f0');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#ffd95a'; ctx.beginPath(); ctx.arc(cw * 0.16, 78, 24, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    for (const [x, y, w] of [[0.3, 46, 70], [0.72, 64, 86]]) { const cx = ((x * cw + time * 6) % (cw + 200)) - 100; for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 4, 0.7], [0.5, 3, 0.75]]) { ctx.beginPath(); ctx.ellipse(cx + dx * w, y + dy, w * 0.5 * k, 11 * k, 0, 0, 7); ctx.fill(); } }
    world();
    const oy = -60 * v.uplift, mudTop = GY - 50 * v.bury, stackTop = mudTop - 140 * v.layers, cutY = mix(stackTop - 3, 16, v.erode) + 18 * v.erode2, surf = oy + (v.bury > 0 ? Math.max(stackTop, cutY) : GY);
    // 遠方的山（岩層被推高時長出來）
    if (v.uplift > 0.01) { ctx.fillStyle = '#9db6a8'; ctx.beginPath(); ctx.moveTo(-3000, 300); ctx.lineTo(-420, 30); ctx.lineTo(-250, 30 - 190 * v.uplift); ctx.lineTo(-140, 30 - 120 * v.uplift); ctx.lineTo(-10, 30 - 215 * v.uplift); ctx.lineTo(130, 30 - 110 * v.uplift); ctx.lineTo(260, 30 - 170 * v.uplift); ctx.lineTo(420, 30); ctx.lineTo(3000, 300); ctx.fill(); }
    ctx.save(); ctx.translate(0, oy);
    // 恐龍時代的植物（之後會被埋起來）
    if (v.layers < 1) { conifer(-262, GY, 1.1); conifer(-222, GY, 0.75); cycad(-186, GY, 1); fern(-150, GY, 0.8); cycad(92, GY, 0.7); fern(118, GY, 0.6); }
    ctx.save(); ctx.translate(SK.x, SK.y); flesh(v.flesh); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(-3000, cutY, 6000, 4000); ctx.clip();
    ctx.fillStyle = lerpColor('#8a6b4b', '#7d766b', v.rock * 0.75);
    ctx.beginPath(); ctx.moveTo(-3000, 3000); ctx.lineTo(-3000, GY); ctx.lineTo(120, GY); ctx.quadraticCurveTo(162, GY + 4, 190, GY + 46); ctx.lineTo(3000, GY + 50); ctx.lineTo(3000, 3000); ctx.fill();
    ctx.strokeStyle = 'rgba(40,28,16,.22)'; ctx.lineWidth = 2;
    for (const yy of [GY + 70, GY + 104, GY + 142]) { ctx.beginPath(); for (let x = -900; x <= 900; x += 60) ctx.lineTo(x, yy + 5 * Math.sin(x * 0.02 + yy)); ctx.stroke(); }
    if (v.bury < 1) { ctx.fillStyle = '#4aa3d8'; ctx.beginPath(); ctx.moveTo(146, GY + 14); ctx.lineTo(3000, GY + 14); ctx.lineTo(3000, GY + 50); ctx.lineTo(190, GY + 46); ctx.lineTo(166, GY + 22); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = 148; x <= 900; x += 14) ctx.lineTo(x, GY + 14 + 1.6 * Math.sin(x * 0.05 + time * 2.4)); ctx.stroke(); }
    if (v.bury > 0) {
      ctx.fillStyle = lerpColor('#b59263', '#8f877b', v.rock * 0.75);
      ctx.beginPath(); ctx.moveTo(-3000, GY + 1); ctx.lineTo(120, GY + 1); ctx.quadraticCurveTo(162, GY + 4, 190, GY + 47); ctx.lineTo(3000, GY + 51); ctx.lineTo(3000, mudTop);
      for (let x = 900; x >= -900; x -= 50) ctx.lineTo(x, mudTop + 2 * Math.sin(x * 0.03)); ctx.lineTo(-3000, mudTop); ctx.fill();
    }
    for (let i = 0; i < 5; i++) {
      const f = clamp(v.layers * 5 - i, 0, 1); if (f <= 0) break;
      const y1 = GY - 50 - 28 * i, y0 = y1 - 28 * f;
      ctx.fillStyle = lerpColor(LAYER[i], '#9a958a', v.rock * (i < 3 ? 0.55 : 0.3)); ctx.fillRect(-3000, y0, 6000, y1 - y0 + 0.6);
      ctx.fillStyle = 'rgba(60,40,20,.18)'; for (let k = 0; k < 26; k++) { const px = ((k * 137 + i * 53) % 660) - 330, py = y0 + ((k * 29 + i * 7) % 22) * f + 3; if (py < y1 - 2) ctx.fillRect(px, py, 5 + (k % 3) * 3, 1.6); }
    }
    ctx.restore();
    // 骨頭和肉
    ctx.save(); ctx.translate(SK.x, SK.y);
    skeleton(1, lerpColor('#f4ecd8', '#8a5730', v.mineral), { scatter: v.scatter, drift: v.drift, fall: v.fall, alpha: v.alpha * (1 - v.flesh), glow: v.mineral > 0.02 && v.mineral < 0.98 ? 1 : 0 });
    ctx.restore();
    // 滲下來的水
    if (v.drops) for (let i = 0; i < 12; i++) {
      const f = (fos.t * 0.42 + i / 12) % 1, x = SK.x - 122 + i * 21 + Math.sin(i * 5) * 8, y = mix(stackTop + 6, SK.y + 8, f);
      ctx.fillStyle = v.acid ? `rgba(176,226,60,${Math.sin(f * Math.PI)})` : `rgba(110,200,255,${Math.sin(f * Math.PI)})`;
      ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.quadraticCurveTo(x + 5, y + 1, x, y + 4); ctx.quadraticCurveTo(x - 5, y + 1, x, y - 7); ctx.fill();
      if (!v.acid) { ctx.fillStyle = `rgba(255,240,170,${Math.sin(f * Math.PI)})`; ctx.beginPath(); ctx.arc(x + 1, y, 1.4, 0, 7); ctx.fill(); }
    }
    if (v.mineral > 0.02 && v.mineral < 0.98) for (let i = 0; i < 7; i++) { const a = (time * 2 + i * 0.9) % 1, x = SK.x - 110 + i * 34, y = SK.y + 4 + Math.sin(i * 3) * 10; ctx.strokeStyle = `rgba(255,244,190,${Math.sin(a * Math.PI)})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5); ctx.stroke(); }
    ctx.restore();
    // 地面上的東西
    if (v.bury > 0) { ctx.strokeStyle = 'rgba(70,50,30,.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-3000, surf); ctx.lineTo(3000, surf); ctx.stroke(); }
    if (v.layers >= 1 && v.erode < 0.35) { ctx.globalAlpha = (1 - v.erode / 0.35) * v.rock; for (const [x, k] of [[-250, 0.8], [-170, 0.6], [80, 0.7], [226, 0.85]]) roundTree(x, surf, k); fern(-60, surf, 0.6); fern(150, surf, 0.6); ctx.globalAlpha = 1; }
    if (v.modern > 0) { ctx.globalAlpha = v.modern; house(-10, surf); house(64, surf); roundTree(120, surf, 0.9); explorer(-120 + Math.sin(time * 0.6) * 30, surf, time * 5, false); ctx.globalAlpha = 1; label('💤', SK.x + 60, oy + SK.y - 26 + Math.sin(time * 2) * 4, { size: 22 }); }
    if (v.erode > 0.9) { ctx.fillStyle = '#7d766b'; for (const [x, r] of [[-250, 9], [-190, 5], [150, 7], [230, 11]]) { ctx.beginPath(); ctx.ellipse(x, surf, r * 1.5, r, 0, Math.PI, 0); ctx.fill(); } }
    // 洪水
    if (v.water > 0.01) {
      const lv = mix(GY + 14, GY - 78, v.water);
      ctx.fillStyle = 'rgba(112,126,108,.9)'; ctx.beginPath(); ctx.moveTo(-3000, mudTop + 1); ctx.lineTo(120, mudTop + 1); ctx.lineTo(190, mix(GY + 46, mudTop + 1, Math.min(1, v.bury * 3))); ctx.lineTo(3000, mix(GY + 50, mudTop + 1, Math.min(1, v.bury * 3))); ctx.lineTo(3000, lv);
      for (let x = 900; x >= -900; x -= 24) ctx.lineTo(x, lv + 4 * Math.sin(x * 0.04 + time * 5)); ctx.lineTo(-3000, lv); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -900; x <= 900; x += 24) ctx.lineTo(x, lv + 4 * Math.sin(x * 0.04 + time * 5)); ctx.stroke();
    }
    // 角色
    if (s === 0 && fos.phase === 'choose') { miniDino(-236, GY, 0.9, '#b5653a', Math.sin(time * 2) * 0.12); const a = time * 0.7; ctx.strokeStyle = '#6a4a3a'; ctx.lineWidth = 3; ctx.lineCap = 'round'; const px = 40 + Math.cos(a) * 120, py = -150 + Math.sin(a * 2) * 12, fl = Math.sin(time * 6) * 7; ctx.beginPath(); ctx.moveTo(px - 16, py - fl); ctx.lineTo(px, py); ctx.lineTo(px + 16, py - fl); ctx.stroke(); }
    if (v.scav >= 0) {
      const t = v.scav, eat = t > 1.5 && t < 3.3;
      [[SK.x - 96, 0.95, '#b5653a'], [SK.x + 24, 0.8, '#8f6a3a'], [SK.x + 128, -0.85, '#b58a3a']].forEach(([tx, sc, col], i) => {
        const from = -380 - i * 40, x = t < 3.3 ? mix(from, tx, ss(t, 0.1 * i, 1.4)) : mix(tx, from, ss(t, 3.3, 4.6));
        miniDino(x, GY, t < 1.4 ? Math.abs(sc) : t < 3.3 ? sc : -Math.abs(sc), col, eat ? 0.55 + Math.sin(time * 14 + i) * 0.25 : 0, t < 1.4 || t > 3.3 ? time * 16 : 0);
      });
    }
    if (v.walker >= 0) { const x = mix(-360, SK.x - 148, ss(v.walker, 0, 1.8)); explorer(x, surf, v.walker < 1.8 ? time * 9 : 0, v.walker > 1.8); if (v.walker > 1.8) label('❗', x + 4, surf - 76, { size: 22 }); }
    if (s === 4 && fos.phase === 'choose') { const a = (time * 0.9) % 1; ctx.strokeStyle = `rgba(255,215,90,${1 - a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(SK.x - 2, surf - 4, 12 + a * 22, 0, 7); ctx.stroke(); }
    // 雨
    if (v.rain) { screen(); ctx.strokeStyle = 'rgba(210,235,255,.65)'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let i = 0; i < 46; i++) { const x = ((i * 97 + time * 260) % (cw + 80)) - 40, y = ((i * 53 + time * 620) % (ch * 0.7)); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 15); } ctx.stroke(); world(); }
    const cap = fos.phase === 'end' && fos.ending === 'hidden' ? T('🕰️ 今天', '🕰️ Today') : [T('🕰️ 恐龍時代', '🕰️ The age of dinosaurs'), T('🕰️ 過了幾個月', '🕰️ A few months later'), T('🕰️ 過了幾百萬年', '🕰️ Millions of years later'), T('🕰️ 又過了好久好久', '🕰️ A very long time later'), T('🕰️ 今天', '🕰️ Today')][s];
    label(cap, wx(12), wy(22), { size: 13.5, align: 'left' });
    if (s >= 1 || v.bury > 0.5) label(T('✂️ 地底的剖面', '✂️ A slice through the ground'), wx(cw - 12), wy(ch - 18), { size: 12, align: 'right', color: '#f1e3c8' });
  }
  function drawDig() {
    screen();
    ctx.fillStyle = '#8d7350'; ctx.fillRect(0, 0, cw, ch);
    world();
    ctx.fillStyle = '#c9ad82'; ctx.beginPath(); ctx.roundRect(-192, -122, 384, 244, 22); ctx.fill();
    ctx.strokeStyle = '#6f573a'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.2;
    for (let x = -96; x <= 96; x += 96) { ctx.beginPath(); ctx.moveTo(x, -122); ctx.lineTo(x, 122); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-192, 0); ctx.lineTo(192, 0); ctx.stroke();
    const r = rng(3); ctx.fillStyle = 'rgba(110,84,52,.35)'; for (let i = 0; i < 60; i++) { ctx.beginPath(); ctx.ellipse(r() * 360 - 180, r() * 220 - 110, 2 + r() * 3, 1.5 + r() * 2, 0, 0, 7); ctx.fill(); }
    const done = fos.ending === 'found';
    ctx.save(); ctx.translate(18, -8);
    ctx.save(); ctx.translate(3, 4); skeleton(1.34, 'rgba(60,40,20,.3)'); ctx.restore();
    skeleton(1.34, '#8a5730', { glow: done ? 0.6 + 0.4 * Math.sin(time * 4) : 0 });
    ctx.restore();
    if (fos.cells) fos.cells.forEach((cell, i) => {
      if (!cell.on) return;
      const x = GRID.x0 + (i % GRID.cols) * GRID.w, y = GRID.y0 + Math.floor(i / GRID.cols) * GRID.h;
      ctx.fillStyle = lerpColor('#a88558', '#bb9a6a', cell.k); ctx.beginPath(); ctx.roundRect(x - 3, y - 3, GRID.w + 6, GRID.h + 6, 8); ctx.fill();
      ctx.fillStyle = 'rgba(80,58,32,.3)'; ctx.beginPath(); ctx.arc(x + GRID.w * cell.k, y + GRID.h * (1 - cell.k), 2, 0, 7); ctx.fill();
    });
    for (const d of fos.dust) { ctx.fillStyle = `rgba(214,190,150,${1 - d.t})`; ctx.beginPath(); ctx.arc(d.x, d.y, 3 + d.t * 5, 0, 7); ctx.fill(); }
    if (done) {
      for (let i = 0; i < 9; i++) { const a = (time * 0.8 + i / 9) % 1, x = -160 + i * 40, y = -40 + Math.sin(i * 4) * 50; ctx.strokeStyle = `rgba(255,244,190,${Math.sin(a * Math.PI)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x + 7, y); ctx.moveTo(x, y - 7); ctx.lineTo(x, y + 7); ctx.stroke(); }
      explorer(-160, 112, 0, true);
      label(T('一整副恐龍化石！', 'A whole dinosaur fossil!'), 0, -98, { size: 16, color: '#ffe58a' });
    } else {
      // 刷子
      const wob = fos.brushing ? Math.sin(time * 30) * 0.2 : 0;
      ctx.save(); ctx.translate(fos.bx, fos.by); ctx.rotate(-0.5 + wob); ctx.translate(0, 26);
      ctx.fillStyle = '#b5653a'; ctx.beginPath(); ctx.roundRect(-5, -4, 10, 46, 5); ctx.fill();
      ctx.fillStyle = '#9aa3ad'; ctx.fillRect(-9, -10, 18, 8);
      ctx.fillStyle = '#f3e3b6'; ctx.beginPath(); ctx.moveTo(-9, -10); ctx.lineTo(-12, -28); ctx.lineTo(12, -28); ctx.lineTo(9, -10); ctx.fill();
      ctx.restore();
      if (fos.cleared === 0) { const t = (time * 0.7) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '40px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', mix(-110, 110, t), 20); ctx.globalAlpha = 1; }
      label(T('用刷子把沙子刷掉', 'Brush the sand away'), 0, -98, { size: 15, color: '#fff3d6' });
    }
  }

  // ---------- 版面 ----------
  const kph = (p) => Math.round(p.kmh);
  function trackTalk() {
    const c = trk.c, info = CASE[c.id], st = trk.stage, n = trk.note, th = c.maker === 'theropod', sol = trk.sol, hip = M.hipHeight(c.foot);
    if (st === 'who') return n === 'who' ? T('再看一次：數數看有<b>幾根腳趾</b>？有沒有尖尖的<b>爪子</b>？', 'Look again: <b>how many toes</b> can you count? Are there pointed <b>claws</b>?') : L(info.intro);
    if (st === 'foot') {
      if (n === 'width') return T('這樣量到的是腳印的<b>寬度</b>。要量<b>長度</b>：從最後面量到最前面。', 'That measures how <b>wide</b> the print is. We need its <b>length</b>: from the very back to the very front.');
      if (n === 'mixed') return T('差一點！尺的一頭放在腳印的<b>最後面</b>，另一頭放在<b>最前面</b>。', 'Nearly! Put one end of the tape at the <b>very back</b> of the print and the other at the <b>very front</b>.');
      if (n === 'aim') return T('把尺的圓鈕拖到腳印邊上的<b>白色小圈</b>，放開就會吸上去。', 'Drag a tape handle onto one of the <b>little white circles</b> on the print. Let go and it snaps on.');
      if (n === 'one') return T('一頭對好了！再把<b>另一頭</b>拖到對面的小圈。', 'One end is in place! Now drag <b>the other end</b> to the circle opposite.');
      return th ? T(`${L(MAKER[c.maker].name)}！牠的腿有多高？先量<b>腳印有多長</b>：拖動尺的兩個圓鈕，從<b>腳跟</b>量到<b>最長那根腳趾的尖端</b>。`, `A ${L(MAKER[c.maker].name).toLowerCase()}! How tall were its legs? First measure <b>how long the footprint is</b>: drag the two tape handles from the <b>heel</b> to the <b>tip of the longest toe</b>.`)
        : T(`${L(MAKER[c.maker].name)}！大的圓印是後腳，小的半月形是前腳。量<b>後腳印有多長</b>：從最後面量到最前面。`, `A ${L(MAKER[c.maker].name).toLowerCase()}! The big round prints are the back feet and the small half-moons are the front feet. Measure <b>how long a back footprint is</b>, from the very back to the very front.`);
    }
    if (st === 'footok') return T(`腳印長 ${Math.round(c.foot * 100)} 公分。科學家發現，恐龍的<b>腿高大約是腳印的 4 倍</b>，所以牠的腿大約 <b>${num(hip)} 公尺</b>高，${L(info.hip)}！`, `The print is ${Math.round(c.foot * 100)} cm long. Scientists found that a dinosaur’s <b>leg height is about 4 times its footprint</b>, so its legs were about <b>${num(hip)} m</b> tall, ${L(info.hip)}!`);
    if (st === 'stride' || st === 'stride2') {
      if (n === 'pace') return T('這是<b>一步</b>（左腳到右腳）。步幅要量<b>同一隻腳</b>：從「左」到下一個「左」，或從「右」到下一個「右」。', 'That is one <b>step</b> (left foot to right foot). A stride is measured on <b>the same foot</b>: from one L to the next L, or one R to the next R.');
      if (n === 'far') return T('跳過一個腳印了！要量<b>相鄰</b>的兩個「左」（或兩個「右」）。', 'You skipped a print! Measure two <b>neighbouring</b> L prints (or two R prints).');
      if (n === 'notstart') return T('先量<b>最左邊</b>、牠剛走進來時的步幅。', 'First measure the stride at the <b>far left</b>, where it came in.');
      if (n === 'notend') return T('這一次量<b>最右邊</b>的步幅，看看有沒有變。', 'This time measure the stride at the <b>far right</b> to see if it changed.');
      if (n === 'aim') return T('把尺的圓鈕拖到腳印的<b>圈圈</b>上，放開就會吸上去。', 'Drag a tape handle onto one of the <b>circled prints</b>. Let go and it snaps on.');
      if (n === 'one') return T('一頭對好了！另一頭拖到<b>同一隻腳的下一個腳印</b>。', 'One end is in place! Drag the other end to <b>the next print of the same foot</b>.');
      if (st === 'stride2') return T(`一開始的步幅是 ${num(trk.strides[0], 2)} 公尺。再量一次<b>最右邊</b>的步幅，看看有沒有變。`, `The stride at the start is ${num(trk.strides[0], 2)} m. Now measure the stride at the <b>far right</b> to see if it changed.`);
      return c.accel ? T('現在量<b>步幅</b>：同一隻腳、前後兩個腳印的距離。先量<b>最左邊</b>的兩個「左」。', 'Now measure the <b>stride</b>: the distance between two prints in a row from the same foot. Start with the two L prints at the <b>far left</b>.')
        : T('現在量<b>步幅</b>：同一隻腳、前後兩個腳印的距離。把尺的兩頭拖到<b>相鄰的兩個「左」</b>（或兩個「右」）上。', 'Now measure the <b>stride</b>: the distance between two prints in a row from the same foot. Drag the ends of the tape onto <b>two neighbouring L prints</b> (or two R prints).');
    }
    if (st === 'guess') return c.accel ? T(`一開始步幅 ${num(sol.parts[0].stride, 2)} 公尺，後來變成 <b>${num(sol.parts[1].stride, 2)} 公尺</b>！你覺得牠在做什麼？`, `The stride started at ${num(sol.parts[0].stride, 2)} m and grew to <b>${num(sol.parts[1].stride, 2)} m</b>! What do you think it was doing?`)
      : T(`步幅 ${num(sol.parts[0].stride, 2)} 公尺，是腿高的 <b>${num(sol.parts[0].rel)} 倍</b>。腿越長的動物，走路時一步本來就越大，所以要拿步幅跟腿高比。你覺得牠是用<b>走</b>的還是<b>跑</b>的？`, `The stride is ${num(sol.parts[0].stride, 2)} m, <b>${num(sol.parts[0].rel)} times</b> its leg height. Long-legged animals take bigger steps anyway, so we compare stride with leg height. Was it <b>walking</b> or <b>running</b>?`);
    const p0 = sol.parts[0], p1 = sol.parts[sol.parts.length - 1];
    const answer = c.accel ? T(`步幅越來越大，表示牠<b>越來越快</b>：從時速大約 ${kph(p0)} 公里加速到大約 <b>${kph(p1)} 公里</b>。`, `A growing stride means it was <b>getting faster</b>: from about ${kph(p0)} km/h up to about <b>${kph(p1)} km/h</b>.`)
      : T(`步幅是腿高的 ${num(p0.rel)} 倍，所以牠在<b>${L(GAIT[p0.gait])}</b>，時速大約 <b>${kph(p0)} 公里</b>。`, `Its stride is ${num(p0.rel)} times its leg height, so it was <b>${L(GAIT[p0.gait])}</b> at about <b>${kph(p0)} km/h</b>.`);
    if (st === 'ready') return `${trk.guessOk ? T('答對了！', 'Correct! ') : T('再想一下：', 'Think again: ')}${answer}${T('按按鈕，看牠照這個速度走一次！', ' Press the button to watch it go at that speed!')}`;
    if (st === 'replay') return T('看！牠每一步都踩在自己的腳印上。下面是<b>大人走路</b>和<b>騎腳踏車</b>的速度，比比看誰快。', 'Look! Every step lands in its own footprint. Below are a <b>grown-up walking</b> and <b>someone cycling</b>. Who is faster?');
    const all = M.CASES.every((x) => x.id in solved);
    return all ? T('四個案件都破了，你是真正的<b>腳印偵探</b>！腳印是怎麼留到今天的？下一步來看<b>骨頭怎麼變成化石</b>。', 'All four cases solved. You are a real <b>footprint detective</b>! How do tracks last until today? Next, see <b>how a bone becomes a fossil</b>.') : T(`破案！從幾個腳印，就知道一億多年前有一隻恐龍${c.accel ? '越跑越快' : `在${L(GAIT[p0.gait])}`}。還有別的案件等著你。`, `Case solved! A few footprints tell us that over a hundred million years ago a dinosaur was ${c.accel ? 'speeding up' : L(GAIT[p0.gait])}. More cases are waiting.`);
  }
  function fosTalk() {
    if (fos.phase === 'choose') return L(STEP[fos.stage].q);
    if (fos.phase === 'anim') return L(PICK[fos.pick].doing);
    if (fos.phase === 'brush') return T('挖到了！化石很脆弱，要用<b>刷子</b>輕輕把沙子刷掉。<b>在畫面上來回刷</b>！', 'You found it! Fossils are fragile, so the sand is cleared gently with a <b>brush</b>. <b>Rub back and forth on the picture</b>!');
    if (fos.ending === 'found') return endings.length >= M.ENDINGS.length ? T('六種結局你全都收集到了！現在你知道，每一個化石都要<b>連過五關</b>，真的非常難得。', 'You have collected all six endings! Now you know every fossil has to pass <b>five steps in a row</b>, which makes each one truly rare.') : T('成功了！連過五關，才有一個化石。<b>其他的路會怎麼樣？</b>再玩一次，試試別的選擇。', 'You did it! Five steps in a row for one fossil. <b>What happens on the other paths?</b> Play again and try different choices.');
    return T('化石沒有做成……<b>回到這一關</b>，試試另一條路吧。', 'No fossil this time… <b>go back to this step</b> and try the other path.');
  }
  const starsOf = (n) => `<span class="stars" aria-label="${T(`${n} 顆星`, `${n} stars`)}">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`;
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'track') {
      const c = trk.c, info = CASE[c.id], st = trk.stage, sol = trk.sol, hip = M.hipHeight(c.foot), all = M.CASES.every((x) => x.id in solved);
      const shown = st === 'ready' || st === 'replay' || st === 'solved', next = M.CASES.findIndex((x, i) => i !== trk.ci && !(x.id in solved));
      let ctl = '';
      if (st === 'who') ctl = `<div class="choices two" role="group" aria-label="${T('這是誰的腳印', 'Whose tracks are these')}">${['theropod', 'sauropod'].map((k) => `<button type="button" data-who="${k}" class="${trk.wrongWho === k ? 'wrong' : ''}" ${trk.wrongWho === k ? 'disabled' : ''}><span class="big">${MAKER[k].ico}</span><span>${L(MAKER[k].name)}</span><small>${L(MAKER[k].look)}</small></button>`).join('')}</div>`;
      else if (st === 'foot' || st === 'stride' || st === 'stride2') ctl = `<p class="tip">📏 ${T('拖動尺兩頭的黃色圓鈕；也可以用鍵盤的方向鍵移動，再按 Enter 放下。', 'Drag the yellow handles at the ends of the tape. You can also move them with the arrow keys and press Enter to set them down.')}</p><button class="ghost" id="auto" type="button">✨ ${T('幫我量', 'Measure it for me')}</button>`;
      else if (st === 'footok') ctl = `<p class="tip">🦵 ${T(`腿高 ≈ 腳印 × 4 ＝ ${num(hip)} 公尺`, `Leg height ≈ print × 4 = ${num(hip)} m`)}</p>`;
      else if (st === 'guess') ctl = `<div class="choices three" role="group" aria-label="${T('你的猜測', 'Your guess')}">${(c.accel ? [['slower', '🐢', T('越來越慢', 'Slowing down')], ['steady', '➡️', T('速度一樣', 'Same speed')], ['faster', '🚀', T('越來越快', 'Speeding up')]] : [['walk', '🚶', T('走', 'Walking')], ['trot', '🏃', T('小跑', 'Trotting')], ['run', '💨', T('奔跑', 'Running')]]).map(([k, ico, t]) => `<button type="button" data-guess="${k}"><span class="big">${ico}</span><span>${t}</span></button>`).join('')}</div>`;
      else if (st === 'ready') ctl = `<button class="cta" id="go" type="button">▶ ${T('看牠走一次', 'Watch it go')}</button>`;
      else if (st === 'replay') ctl = `<button class="cta" type="button" disabled>🐾 ${T('牠走過來了……', 'Here it comes…')}</button>`;
      else {
        const p0 = sol.parts[0], p1 = sol.parts[sol.parts.length - 1];
        const verdict = c.accel ? T(`牠從時速大約 ${kph(p0)} 公里（${L(GAIT[p0.gait])}）加速到大約 ${kph(p1)} 公里（${L(GAIT[p1.gait])}），最後${L(VS[p1.versus])}`, `It sped up from about ${kph(p0)} km/h (${L(GAIT[p0.gait])}) to about ${kph(p1)} km/h (${L(GAIT[p1.gait])}), ending up ${L(VS[p1.versus])}`) : T(`時速大約 ${kph(p0)} 公里，${L(VS[p0.versus])}`, `About ${kph(p0)} km/h, ${L(VS[p0.versus])}`);
        ctl = `<div class="result"><div class="head"><span class="big">${info.ico}</span><h3>${L(info.end)}${trk.fresh ? `<span class="new">${T('新檔案！', 'New file!')}</span>` : ''}<small>${starsOf(trk.again ? solved[c.id] : trk.got)}</small></h3></div>
          <p>${verdict}</p><p class="real">📍 ${L(info.fact)}</p></div>
          ${all ? `<button class="cta next" id="next" type="button">${T('下一步：骨頭怎麼變成化石 →', 'Next: how a bone becomes a fossil →')}</button>` : `<button class="cta" id="nextcase" type="button" data-next="${next}">🔎 ${T('下一個案件', 'Next case')}</button>`}
          <button class="ghost" id="go" type="button">⟲ ${T('再看牠走一次', 'Watch it again')}</button>`;
      }
      const row = (ico, name, val, extra = '') => `<p><span>${ico} ${name}</span><b>${val ?? '<i class="q">？</i>'}</b>${extra}</p>`;
      const gauge = sol ? `<span class="gauge" aria-hidden="true"><i class="walk" style="width:50%">${T('走', 'Walk')}</i><i class="trot" style="width:22.5%">${T('小跑', 'Trot')}</i><i class="run" style="width:27.5%">${T('奔跑', 'Run')}</i>${shown ? sol.parts.map((p, i) => `<s style="left:${Math.min(97, (p.rel / 4) * 100)}%">${sol.parts.length > 1 ? i + 1 : ''}</s>`).join('') : ''}</span><span class="ticks" aria-hidden="true"><u style="left:0">0</u><u style="left:50%">2</u><u style="left:72.5%">2.9</u></span>` : '';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${trackTalk()}</p></div>
        ${ctl}
        <div class="note"><h3>📓 ${T('偵探筆記本', 'Detective notebook')}<small>${T(`案件 ${trk.ci + 1}：`, `Case ${trk.ci + 1}: `)}${L(info.name)}</small></h3>
          ${row('🐾', T('誰的腳印', 'Whose tracks'), st !== 'who' ? L(MAKER[c.maker].name) : null)}
          ${row('📏', T('腳印長', 'Footprint length'), trk.foot ? T(`${Math.round(trk.foot * 100)} 公分`, `${Math.round(trk.foot * 100)} cm`) : null)}
          ${row('🦵', T('腿高 ≈ 腳印 × 4', 'Leg height ≈ print × 4'), trk.foot ? T(`${num(hip)} 公尺`, `${num(hip)} m`) : null)}
          ${row('👣', T('步幅', 'Stride'), trk.strides.length ? trk.strides.map((s) => num(s, 2)).join(' → ') + T(' 公尺', ' m') : null)}
          ${row('➗', T('步幅 ÷ 腿高', 'Stride ÷ leg height'), sol ? sol.parts.map((p) => num(p.rel)).join(' → ') + T(' 倍', '×') : null, gauge)}
          ${row('💨', T('速度', 'Speed'), shown ? T(`時速大約 ${sol.parts.map(kph).join(' → ')} 公里`, `About ${sol.parts.map(kph).join(' → ')} km/h`) : null)}
        </div>
        <div class="dex"><h3>${T('足跡檔案', 'Track files')}<span>${Object.keys(solved).length} / ${M.CASES.length}</span></h3>
          <div class="row four">${M.CASES.map((x, i) => `<button type="button" data-case="${i}" class="${x.id in solved ? 'got' : 'locked'}${i === trk.ci ? ' cur' : ''}${trk.fresh && st === 'solved' && i === trk.ci ? ' fresh' : ''}" ${st === 'replay' ? 'disabled' : ''} aria-label="${T(`案件 ${i + 1}：`, `Case ${i + 1}: `)}${L(CASE[x.id].name)}"><span class="big">${CASE[x.id].ico}</span><span>${L(CASE[x.id].short)}</span>${starsOf(solved[x.id] || 0)}</button>`).join('')}</div>
          <p class="dex-hint">${T('每個案件三顆星：一次認出是誰、自己量、猜對牠怎麼走。點圖示可以換案件。', 'Three stars per case: name the track maker first time, measure it yourself, and guess how it moved. Tap an icon to switch case.')}</p></div>`;
      panel.querySelectorAll('[data-who]').forEach((b) => { b.onclick = () => pickWho(b.dataset.who); });
      panel.querySelectorAll('[data-guess]').forEach((b) => { b.onclick = () => guess(b.dataset.guess); });
      panel.querySelectorAll('[data-case]').forEach((b) => { b.onclick = () => startCase(+b.dataset.case); });
      $('#auto')?.addEventListener('click', autoMeasure);
      $('#go')?.addEventListener('click', replay);
      $('#next')?.addEventListener('click', () => setTab('fossil'));
      $('#nextcase')?.addEventListener('click', (e) => startCase(+e.currentTarget.dataset.next));
      canvas?.setAttribute('aria-label', T(`從上面看的泥地，有一串${L(MAKER[c.maker].name)}的腳印。${trk.foot ? `腳印長 ${Math.round(trk.foot * 100)} 公分。` : ''}${trk.strides.length ? `步幅 ${trk.strides.join('、')} 公尺。` : ''}`, `A mud flat seen from above with a line of ${L(MAKER[c.maker].name).toLowerCase()} footprints. ${trk.foot ? `Print length ${Math.round(trk.foot * 100)} cm. ` : ''}${trk.strides.length ? `Stride ${trk.strides.join(', ')} m.` : ''}`));
    } else {
      const s = M.STEPS[fos.stage], end = fos.phase === 'end', info = end && END[fos.ending], won = fos.ending === 'found';
      const opts = fos.order[fos.stage] ? [s.good, s.bad] : [s.bad, s.good];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${fosTalk()}</p></div>
        ${fos.phase === 'choose' ? `<div class="choices two tall" role="group" aria-label="${T('接下來發生什麼事', 'What happens next')}">${opts.map((k) => `<button type="button" data-pick="${k}"><span class="big">${PICK[k].ico}</span><span>${L(PICK[k].t)}</span></button>`).join('')}</div>` : ''}
        ${fos.phase === 'anim' ? `<button class="cta" type="button" disabled>⏳ ${T('時間快轉中……', 'Time is flying by…')}</button>` : ''}
        ${fos.phase === 'brush' ? `<div class="meter"><span>🖌️ ${T('刷掉的沙子', 'Sand brushed away')}</span><b id="m-brush"></b><span class="bar"><i id="m-brushbar"></i></span></div><button class="cta" id="sweep" type="button">🖌️ ${T('刷一刷', 'Brush')}</button>` : ''}
        ${end ? `<div class="result"><div class="head"><span class="big">${info.ico}</span><h3>${L(info.name)}${fos.fresh === fos.ending ? `<span class="new">${T('新結局！', 'New ending!')}</span>` : ''}<small>${won ? T('五關全過', 'All five steps passed') : T(`停在第 ${fos.stage + 1} 關`, `Stopped at step ${fos.stage + 1}`)}</small></h3></div>
          <p>${L(info.story)}</p><p class="real">📍 ${L(info.fact)}</p></div>
          ${won ? `<button class="cta" id="restart" type="button">🦴 ${T('再做一次化石', 'Make another fossil')}</button>` : `<button class="cta" id="retry" type="button">↩ ${T('回到這一關，換一條路', 'Back to this step, other path')}</button><button class="ghost" id="restart" type="button">🦴 ${T('從頭再來', 'Start from the beginning')}</button>`}` : ''}
        <ul class="missions" aria-label="${T('變成化石的五關', 'Five steps to a fossil')}">${STEP.map((x, i) => `<li class="${fos.stage > i || won ? 'done' : ''}${fos.stage === i && !won ? ' now' : ''}">${i + 1}. ${L(x.name)}</li>`).join('')}</ul>
        <div class="dex"><h3>${T('六種結局', 'Six endings')}<span>${endings.length} / ${M.ENDINGS.length}</span></h3>
          <div class="row six">${M.ENDINGS.map((id) => `<div class="${endings.includes(id) ? 'got' : 'locked'}${fos.fresh === id ? ' fresh' : ''}"><span class="big">${endings.includes(id) ? END[id].ico : '❔'}</span><span>${endings.includes(id) ? L(END[id].name) : '？'}</span></div>`).join('')}</div></div>`;
      panel.querySelectorAll('[data-pick]').forEach((b) => { b.onclick = () => choose(b.dataset.pick); });
      $('#sweep')?.addEventListener('click', sweep);
      $('#retry')?.addEventListener('click', () => resetFossil(fos.stage));
      $('#restart')?.addEventListener('click', () => resetFossil(0));
      updateBrush();
      canvas?.setAttribute('aria-label', fos.phase === 'brush' || won ? T('挖掘現場：恐龍骨頭化石上面蓋著沙子。', 'A dig site: a dinosaur fossil skeleton covered in sand.') : T(`地底的剖面圖，第 ${fos.stage + 1} 關：${L(STEP[fos.stage].name)}。`, `A slice through the ground, step ${fos.stage + 1}: ${L(STEP[fos.stage].name)}.`));
    }
    if (canvas) canvas.style.touchAction = tab === 'fossil' && fos.phase === 'brush' ? 'none' : '';
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    placeKnobs();
  }
  function placeKnobs() {
    const on = measuring();
    for (const which of ['A', 'B']) {
      const el = $(`#k-${which}`); if (!el) continue;
      el.hidden = !on; if (!on) continue;
      el.style.left = `${sx(trk[which].x)}px`; el.style.top = `${sy(trk[which].y) + GRIP}px`;
      el.classList.toggle('set', trk[which].key !== null);
    }
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); $('#float').replaceChildren();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    $('.stage-note').textContent = stageNote();
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  const stageNote = () => (tab === 'track' ? T('示意圖：步幅照比例，恐龍畫得比真的短', 'Strides are to scale; dinosaurs are drawn shorter than life') : T('示意圖，沒有照真實比例', 'Illustration, not to scale'));
  function bindKnob(el, which) {
    let off = null;
    el.onpointerdown = (e) => { if (!measuring()) return; ac(); el.setPointerCapture(e.pointerId); const r = canvas.getBoundingClientRect(), end = trk[which]; off = { dx: sx(end.x) - (e.clientX - r.left), dy: sy(end.y) - (e.clientY - r.top) }; trk.dragged = true; e.preventDefault(); el.focus({ preventScroll: true }); };
    el.onpointermove = (e) => { if (!off) return; const r = canvas.getBoundingClientRect(); moveEnd(which, wx(e.clientX - r.left + off.dx), wy(e.clientY - r.top + off.dy)); placeKnobs(); };
    el.onpointerup = el.onpointercancel = () => { if (!off) return; off = null; dropEnd(which); };
    el.onkeydown = (e) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], step = (e.shiftKey ? 3 : 12) / cam.s;
      if (d) { moveEnd(which, trk[which].x + d[0] * step, trk[which].y + d[1] * step); trk.dragged = true; e.preventDefault(); }
      else if (e.key === 'Enter' || e.key === ' ') { dropEnd(which); e.preventDefault(); }
    };
  }
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [wx(e.clientX - r.left), wy(e.clientY - r.top)]; };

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
          <p class="eyebrow">🎧 ${T(C.podcast.ep, 'Curiosity · Dinosaurs 1')} · ${T('化石偵探營', 'Fossil detective camp')}</p>
          <h1>${T('恐龍<em>腳印</em>偵探', 'Dinosaur <em>footprint</em> detective')}</h1>
          <p class="sub">${T('量一量泥地上的腳印，就知道一億多年前的恐龍腿有多高、走多快。', 'Measure the tracks in the mud to learn how tall a dinosaur’s legs were, and how fast it moved, over a hundred million years ago.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="track" aria-selected="${tab === 'track'}"><span class="n">1</span><span class="t">🐾 ${T('量腳印', 'Measure the tracks')}<small>${T('四個案件：牠走多快？', 'Four cases: how fast was it?')}</small></span></button>
          <button type="button" role="tab" data-tab="fossil" aria-selected="${tab === 'fossil'}"><span class="n">2</span><span class="t">🦴 ${T('骨頭變化石', 'Bone to fossil')}<small>${T('連過五關，收集六種結局', 'Five steps, six endings')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('實驗畫面', 'Lab view')}">
            <canvas id="scene" role="img"></canvas>
            <button type="button" class="knob" id="k-A" aria-label="${T('尺的左端：用方向鍵移動，按 Enter 放下', 'Left end of the tape: move with arrow keys, press Enter to set down')}" hidden></button>
            <button type="button" class="knob" id="k-B" aria-label="${T('尺的右端：用方向鍵移動，按 Enter 放下', 'Right end of the tape: move with arrow keys, press Enter to set down')}" hidden></button>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${stageNote()}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('腳印和化石的三個祕密', 'Three secrets of tracks and fossils')}</h2>
          <div class="steps">
            <article><div class="ico">🐾</div><h3>${T('腳印會說話', 'Footprints can talk')}</h3><p>${T('腳印越長，腿就越高（大約是腳印的 4 倍）；腳印離得越開，牠就走得越快。1976 年，英國科學家亞歷山大觀察現在的動物怎麼走、怎麼跑，找出一條公式，從腳印就能估算恐龍的速度。', 'The longer the print, the taller the leg (about 4 times the print). The further apart the prints, the faster it was going. In 1976 the British scientist R. McNeill Alexander studied how living animals walk and run and found a formula that estimates a dinosaur’s speed from its tracks.')}</p></article>
            <article><div class="ico">🛣️</div><h3>${T('恐龍高速公路', 'The dinosaur highway')}</h3><p>${T('2024 年，英國牛津郡一位採石場工人覺得地面一凸一凸的，結果是大約 200 個、1 億 6600 萬年前的恐龍腳印！一共 5 道，最長的超過 150 公尺：四道是長脖子的蜥腳類，一道是吃肉的斑龍。斑龍還是 1824 年第一種被科學家取名的恐龍。', 'In 2024 a quarry worker in Oxfordshire, England, felt odd bumps in the ground. They turned out to be about 200 dinosaur footprints made 166 million years ago! There are 5 trackways, the longest over 150 m: four made by long-necked sauropods and one by the meat-eating Megalosaurus, which in 1824 became the first dinosaur ever given a scientific name.')}</p></article>
            <article><div class="ico">🐦</div><h3>${T('鳥是活著的恐龍', 'Birds are living dinosaurs')}</h3><p>${T('三根腳趾的腳印，像不像大鳥踩出來的？這不是巧合：鳥就是從獸腳類恐龍演化來的。所以有一群恐龍到今天都沒有滅絕，下次看到麻雀或雞的腳，仔細數數牠的腳趾吧！', 'Do those three-toed prints look like they were made by a big bird? That is no accident: birds evolved from theropod dinosaurs. So one group of dinosaurs never died out. Next time you see a sparrow or a chicken, take a good look at its toes!')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${T(C.podcast.ep, 'Curiosity · Dinosaurs 1')}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽：好奇號・宇宙大冒險》恐龍探險系列的第一集：小可和小博參加化石偵探營，看恐龍骨頭怎麼變成化石、到恐龍高速公路量腳印，還看了加拿大琥珀裡的羽毛。', 'This experiment game goes with the first dinosaur episode of Science Good Listen: Curiosity. Xiao Ke and Xiao Bo join a fossil detective camp, watch dinosaur bones turn into fossils, measure tracks on the dinosaur highway and look at feathers trapped in Canadian amber.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen to this episode on Universe Island')}</a><a class="link-btn alt" href="${C.podcast.island}">${T('逛逛宇宙島', 'Visit Universe Island')}</a></div></div>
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
    bindKnob($('#k-A'), 'A'); bindKnob($('#k-B'), 'B');
    canvas.onpointerdown = (e) => { if (tab !== 'fossil' || fos.phase !== 'brush') return; ac(); fos.brushing = true; canvas.setPointerCapture(e.pointerId); brushAt(...toWorld(e)); };
    canvas.onpointermove = (e) => { if (fos.brushing) brushAt(...toWorld(e)); };
    canvas.onpointerup = canvas.onpointercancel = () => { fos.brushing = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'track') { stepTrack(dt); drawTrack(); } else { stepFossil(dt); if (fos.phase === 'brush' || fos.ending === 'found') drawDig(); else drawSection(); }
      screen(); placeKnobs();
    }
    requestAnimationFrame(frame);
  }
  setupCase(Math.max(0, M.CASES.findIndex((c) => !(c.id in solved))));
  fos.order = M.STEPS.map(() => Math.random() < 0.5);
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__dinotrack = {
      trk, fos, M, setTab, startCase, pickWho, measure, autoMeasure, guess, replay, choose, sweep, brushAt, resetFossil, footTargets,
      /** 尺的某一頭、或某個目標在畫面上的位置（Playwright 拖曳用） */
      screenOf: (x, y) => { const r = canvas.getBoundingClientRect(); return [r.left + sx(x), r.top + sy(y)]; },
      /** 快轉：重播直接走完、化石動畫直接結束 */
      skip: () => { if (tab === 'track' && trk.stage === 'replay') trk.hipX = 1e5; else if (tab === 'fossil' && fos.phase === 'anim') fos.t = 99; },
      get tab() { return tab; }, get solved() { return solved; }, get endings() { return endings; }, get cam() { return cam; },
    };
  }
})();
