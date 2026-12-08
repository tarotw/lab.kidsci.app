'use strict';
// 恐龍腳印偵探——潮水漲上來之前量好腳印，算出牠多快，再變成那隻恐龍，照這個速度踩進每一個腳印；
// 第二個玩法幫一副骨頭過五關變成化石。規則和數字來自 dinotrack-model.js。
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
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字：四關 ----------
  const LEVEL_TEXT = {
    giant: {
      ico: '🦕', color: '#93977c', dark: '#6b6f59', name: ['長脖子慢慢走', 'The slow giant'], short: ['長脖子', 'Giant'],
      intro: ['時光機把你送到一片<b>剛被踩過的泥灘</b>！大腳印還是新的，可是<b>潮水正在漲</b>。快！先認一認：<b>這是誰的腳印？</b>', 'The time machine has dropped you on a <b>freshly trampled mud flat</b>! The big prints are brand new, but <b>the tide is coming in</b>. Quick: <b>whose footprints are these?</b>'],
      hip: ['比房間的天花板還高', 'higher than the ceiling of a room'],
    },
    runner: {
      ico: '🐾', color: '#d3824a', dark: '#99562a', name: ['小獵人快快跑', 'The quick little hunter'], short: ['小獵人', 'Hunter'],
      intro: ['這串腳印<b>小小的</b>，卻<b>離得好遠</b>……潮水又來了，快認一認是誰的！', 'These prints are <b>small</b> but <b>very far apart</b>… and here comes the tide again. Quick, whose are they?'],
      hip: ['大約到大人的腰', 'about up to a grown-up’s waist'],
    },
    sprint: {
      ico: '💨', color: '#45a0a8', dark: '#2a6c74', name: ['越跑越快', 'Speeding up'], short: ['加速', 'Speed-up'],
      intro: ['這串三趾腳印<b>越往右邊離得越開</b>！這一關要量<b>兩次步幅</b>，變成牠的時候也要<b>越跑越快</b>。先認一認是誰的。', 'These three-toed prints get <b>further apart towards the right</b>! You will measure <b>two strides</b> this time, and when you become it you must <b>keep speeding up</b>. First, whose are they?'],
      hip: ['跟小學一年級的小朋友差不多高', 'about as tall as a six-year-old'],
    },
    highway: {
      ico: '🛣️', color: '#7a9a52', dark: '#506b33', name: ['恐龍高速公路', 'The dinosaur highway'], short: ['高速公路', 'Highway'],
      intro: ['最後一關是<b>真的地方</b>：英國牛津郡的<b>恐龍高速公路</b>，1 億 6600 萬年前。這裡有<b>兩道腳印交叉</b>！黃色箭頭指的那一道是誰的？', 'The last level is <b>a real place</b>: the <b>dinosaur highway</b> in Oxfordshire, England, 166 million years ago. <b>Two trackways cross</b> here! Whose is the one with the yellow arrow?'],
      hip: ['比籃球框矮一點', 'a bit lower than a basketball hoop'],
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
  const FAIL = {
    tide: ['<b>潮水淹過來了！</b>軟軟的新腳印被浪抹平，量不到了。', '<b>The tide got there first!</b> The waves smoothed out the soft new prints, so there is nothing left to measure.'],
    short: ['<b>噗嘰！步子太小，踩到腳印後面了！</b>走得太慢，每一步就跨得太短。', '<b>Splat! Steps too short, landing behind the prints!</b> Going too slowly makes every step too short.'],
    long: ['<b>噗嘰！步子太大，跨過頭了！</b>跑得太快，每一步就跨得太遠。', '<b>Splat! Steps too long, overshooting the prints!</b> Going too fast makes every step too long.'],
  };
  const FIX = {
    tide: ['改進：先量<b>腳跟到最長腳趾的尖端</b>，再量<b>左到下一個左</b>。量對了就不會浪費時間。', 'Fix: measure from the <b>heel to the tip of the longest toe</b>, then from <b>one L to the next L</b>. Getting it right first time saves a lot of time.'],
    short: ['改進：<b>按住久一點</b>跑快一點，讓速度表的指針停在<b>綠色</b>那一格。', 'Fix: <b>hold longer</b> to go faster, and keep the needle on the speed meter in the <b>green</b> zone.'],
    long: ['改進：指針跑到綠色<b>上面</b>就<b>放開</b>，讓牠慢下來。', 'Fix: when the needle goes <b>above</b> the green, <b>let go</b> so it slows down.'],
  };
  const REC = {
    alexander: { ico: '📐', name: ['從腳印算速度', 'Speed from footprints'], text: ['1976 年，英國科學家亞歷山大在《自然》期刊提出：量腳印的長度和步幅，就能估算恐龍走多快。他是看現在的動物怎麼走、怎麼跑，找出這條規則。', 'In 1976 the British scientist R. McNeill Alexander showed in the journal Nature that measuring footprint length and stride lets you estimate how fast a dinosaur moved. He worked out the rule by watching how living animals walk and run.'], how: ['過第 1 關', 'Clear level 1'] },
    drought: { ico: '🏜️', name: ['乾旱露出的腳印', 'Tracks revealed by drought'], text: ['2022 年夏天，美國德州恐龍谷州立公園的河水幾乎乾掉，露出 1 億 1300 萬年前的恐龍腳印，大多是吃肉的獸腳類留下的。公園說，下雨以後它們又會被泥沙和水蓋住。水也會把腳印藏起來！', 'In summer 2022 the river in Dinosaur Valley State Park, Texas, almost dried up and revealed 113-million-year-old dinosaur tracks, mostly made by a meat-eating theropod. The park said rain would cover them with sediment and water again. Water can hide footprints too!'], how: ['失敗一次', 'Fail once'] },
    rioja: { ico: '⚡', name: ['跑超快的腳印', 'Super-fast tracks'], text: ['2021 年，科學家研究西班牙拉里奧哈的獸腳類腳印：步幅好大，估計牠時速大約 31.7 到 44.6 公里，是用腳印算出來最快的恐龍之一。', 'In 2021 scientists studied theropod trackways in La Rioja, Spain. The strides were so long that the maker was estimated to be running at about 31.7 to 44.6 km/h, one of the fastest speeds ever worked out from dinosaur tracks.'], how: ['過第 3 關', 'Clear level 3'] },
    dewars: { ico: '🛣️', name: ['恐龍高速公路', 'The dinosaur highway'], text: ['2024 年，英國牛津郡採石場的工人覺得地面一凸一凸的，結果是大約 200 個、1 億 6600 萬年前的恐龍腳印，一共 5 道，最長的超過 150 公尺。有一段，吃肉的斑龍和長脖子恐龍的腳印還交叉在一起！', 'In 2024 a worker at a quarry in Oxfordshire, England, noticed odd bumps in the ground. They were about 200 dinosaur footprints made 166 million years ago, in 5 trackways, the longest over 150 m. In one place the tracks of a meat-eating Megalosaurus and a long-necked sauropod cross!'], how: ['過第 4 關', 'Clear level 4'] },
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
  const TRACK_Y = -46, X0 = -230, VW = 640, GRIP = 40;
  const VT = { x0: -320, x1: 320, y0: -230, y1: 230 };
  const FV = { x0: -300, x1: 300, y0: -250, y1: 215 }, FV0 = { x0: -250, x1: 210, y0: -130, y1: 200 }, DIG = { x0: -200, x1: 200, y0: -140, y1: 140 }, GY = 40, SK = { x: -30, y: 18 };
  const MEASURE = ['who', 'foot', 'footok', 'stride', 'stride2'];
  const trk = { lv: 0, stage: 'ready', note: '', t: 0, wait: 0, tide: 0, tideFrac: 0, A: { x: 0, y: 0, key: null }, B: { x: 0, y: 0, key: null }, dragged: false, held: { btn: false, cv: false, key: false }, prints: [], cross: [], puffs: [], marks: [], tries: 1, fails: 0, fresh: null, showRec: null, demo: false };
  const fos = { stage: 0, phase: 'choose', pick: null, t: 0, ending: null, order: [], cells: null, total: 1, cleared: 0, bx: 0, by: 0, brushing: false, fresh: null, cue: {}, dust: [] };
  let best = load('kidsci-dinotrack-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let records = load('kidsci-dinotrack-records', []); records = Array.isArray(records) ? records.filter((k) => REC[k]) : [];
  let endings = load('kidsci-dinotrack-endings', []); endings = Array.isArray(endings) ? endings.filter((k) => M.ENDINGS.includes(k)) : [];
  const unlockedLevel = () => { let i = 0; while (i < M.LEVELS.length - 1 && best[i] > 0) i++; return i; };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); trk.fresh = id; save('kidsci-dinotrack-records', records);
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
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, flash = 0;
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小、換位置
  const view = { ...VT };
  let cam = { s: 1, ox: 0, oy: 0 };
  const pr = (i) => trk.prints.find((p) => p.i === i);
  function hipNow() {
    const r = trk.run, lv = trk.L; if (!r) return pr(0).x;
    const paceW = (M.strideAt(r.v, M.hipHeight(lv.foot)) / 2) * trk.ppm;
    return X0 + r.x0 * trk.ppm + (r.phase - 0.5) * paceW + trk.hipOff;
  }
  function viewTarget() {
    if (tab === 'track') {
      const st = trk.stage, n = M.lastIndex(trk.L);
      if (st === 'who' || st === 'foot' || st === 'footok' || (st === 'fail' && trk.result === 'tide' && trk.zoomed)) { const p = trk.focus, w = clamp(trk.Lp * 4.2, 130, VW), h = w * 0.72; return { x0: p.x - w / 2, x1: p.x + w / 2, y0: p.y - h * 0.46, y1: p.y + h * 0.54 }; }
      if (st === 'run' || ((st === 'win' || st === 'fail') && trk.run)) {
        const lead = trk.run ? (M.strideAt(trk.run.v, M.hipHeight(trk.L.foot)) / 2) * trk.ppm : 100, w = Math.max(trk.L.maker === 'sauropod' ? VW : 500, lead * 4.4), c = hipNow() + lead * 1.1 - 30 / Math.max(0.3, cam.s);
        return { x0: c - w / 2, x1: c + w / 2, y0: VT.y0 * w / VW, y1: VT.y1 * w / VW };
      }
      const end = st === 'stride2' || (trk.L.accel && (st === 'calc' || (st === 'fail' && trk.strides.length)));
      const a = end ? pr(n - 2).x : pr(0).x, b = end ? pr(n).x : pr(4).x, w = Math.max(VW, b - a + 180), c = (a + b) / 2;
      return { x0: c - w / 2, x1: c + w / 2, y0: VT.y0 * w / VW, y1: VT.y1 * w / VW };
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
    el.textContent = text; el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${Math.max(64, sy(y))}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  const nope = () => { tone('square', 220, 130, 0.22, 0.13); try { navigator.vibrate?.(60); } catch { /* 沒有震動也沒關係 */ } };

  // ---------- 粒子：泥巴、水花、彩帶、星星 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const drag = 1 - dt * (p.kind === 'confetti' ? 1.2 : 2.6);
      p.vx *= drag; p.vy *= drag;
      if (p.kind === 'confetti') p.vy += 60 * dt;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'mud') { ctx.fillStyle = `rgba(${p.col || '96,72,46'},${Math.min(1, a * 1.6)})`; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.8, p.rot, 0, 7); ctx.fill(); }
      else if (p.kind === 'water') { ctx.fillStyle = `rgba(220,244,255,${Math.min(1, a * 1.6)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,236,130,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.5 + a), 0, 7); ctx.fill(); }
    }
  }
  const sc = () => 1 / Math.max(0.3, cam.s);
  function splash(x, y, n = 14, col) { const k = sc(); for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(30, 150) * k; puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'mud', rnd(2, 5) * k, rnd(0.4, 0.9), col); } }
  function sparkle(x, y, n = 12) { const k = sc(); for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 130) * k; puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3.2) * k, rnd(0.35, 0.7)); } }
  function confetti(x, y, n = 80) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'], k = sc();
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(90, 300) * k; puff(x + rnd(-40, 40) * k, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6) * k, rnd(1.6, 2.8), cols[i % cols.length]); }
  }

  // ---------- 腳印追蹤：關卡、量尺 ----------
  function setupLevel(i) {
    const lv = M.level(i), ppm = 210 / (2 * lv.paces[0]), Lp = lv.foot * ppm;
    const prints = M.trackway(lv).map((p) => ({ ...p, m: p.x, x: X0 + p.x * ppm, y: TRACK_Y + p.side * lv.half * ppm, res: null, glow: 0 }));
    const cross = [];
    if (lv.cross) {
      // 第 4 關：一道長脖子恐龍的腳印斜斜地穿過去（恐龍高速公路上真的有一段交叉）
      const p3 = prints.find((p) => p.i === 3), a = 1.12, step = 1.3 * ppm, cx = p3.x + 0.5 * lv.paces[0] * ppm, cy = TRACK_Y, cl = 0.85 * ppm;
      for (let k = -4; k <= 4; k++) {
        const side = k % 2 ? 1 : -1, x = cx + Math.cos(a) * k * step - Math.sin(a) * side * 0.45 * ppm, y = cy + Math.sin(a) * k * step + Math.cos(a) * side * 0.45 * ppm;
        if (prints.some((p) => Math.hypot(p.x - x, p.y - y) < 0.55 * (Lp + cl) + 14)) continue;
        cross.push({ key: `c${k}`, x, y, a, side, L: cl });
      }
    }
    Object.assign(trk, {
      lv: i, L: lv, ppm, Lp, prints, cross, focus: prints.find((p) => p.i === 2), stage: 'ready', note: '', t: 0, wait: 0, tide: 0, tideFrac: 0, flood: 0,
      mistakes: 0, stageMiss: 0, wrongWho: null, foot: 0, strides: [], keep: null, sol: null, run: null, result: null, stars: 0, endT: 0, hipOff: 0, slide: null,
      marks: [], puffs: [], dragged: false, dplan: null, demo: false, zoomed: false, showRec: null, dwho: 0,
    });
    trk.held = { btn: false, cv: false, key: false };
    parts.length = 0; placeRuler();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || trk.stage === 'run' || isMeasuring() || !M.LEVELS[i]) return;
    ac(); setupLevel(i); trk.tries = 1; pop(560, 0.1); renderPanel();
  }
  const isMeasuring = () => MEASURE.includes(trk.stage);
  function scrollToStage() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  /** 開始這一關：潮水開始漲，先認腳印 */
  function startLevel(demo = false) {
    if (trk.stage === 'run' || isMeasuring()) return;
    ac(); const tries = trk.tries; setupLevel(trk.lv); trk.tries = tries;
    trk.demo = !!demo; trk.stage = 'who'; trk.fresh = null;
    setRoar(0.07, 520, 1.2); tone('sine', 300, 600, 0.3, 0.1);
    renderPanel(); scrollToStage();
  }
  function demo() { if (trk.stage === 'run' || isMeasuring()) return; startLevel(true); }
  function retry() {
    if (trk.stage !== 'fail' && trk.stage !== 'win') return;
    trk.tries++;
    if (trk.stage === 'fail' && trk.result !== 'tide' && trk.sol && !trk.demo) { startChase(); return; }
    trk.stage = 'ready'; startLevel();
  }
  function placeRuler() {
    const p = trk.focus, Lp = trk.Lp, lv = trk.L, n = M.lastIndex(lv), y = Math.min(160, TRACK_Y + lv.half * trk.ppm + Math.max(Lp, 22) * 0.7 + 52);
    if (trk.stage === 'who' || trk.stage === 'foot' || trk.stage === 'ready') { trk.A = { x: p.x - 0.95 * Lp, y: p.y + 1.02 * Lp, key: null }; trk.B = { x: p.x + 0.25 * Lp, y: p.y + 1.02 * Lp, key: null }; }
    else if (trk.stage === 'stride2') { const a = pr(n - 2).x; trk.A = { x: a - 70, y, key: null }; trk.B = { x: a + 60, y, key: null }; }
    else { const a = pr(0).x; trk.A = { x: a - 40, y, key: null }; trk.B = { x: a + 90, y, key: null }; }
  }
  function footTargets() {
    const p = trk.focus, Lp = trk.Lp, th = trk.L.maker === 'theropod';
    return [{ key: 'heel', x: p.x - Lp / 2, y: p.y }, { key: 'toe', x: p.x + Lp / 2, y: p.y }, { key: 'left', x: p.x + (th ? 0.22 : 0.02) * Lp, y: p.y - (th ? 0.3 : 0.39) * Lp }, { key: 'right', x: p.x + (th ? 0.22 : 0.02) * Lp, y: p.y + (th ? 0.3 : 0.39) * Lp }];
  }
  const strideTargets = () => [...trk.prints.filter((p) => p.i >= 0 && sx(p.x) > 16 && sx(p.x) < cw - 16).map((p) => ({ key: p.i, x: p.x, y: p.y })), ...trk.cross.map((c) => ({ key: c.key, x: c.x, y: c.y }))];
  /** 正確答案在哪裡（示範和「量錯兩次」的提示用） */
  function rightTargets() {
    const n = M.lastIndex(trk.L);
    if (trk.stage === 'foot') { const f = footTargets(); return [f[0], f[1]]; }
    const [a, b] = trk.stage === 'stride2' ? [n - 2, n] : trk.L.accel ? [0, 2] : [1, 3];
    return [pr(a), pr(b)].map((p) => ({ key: p.i, x: p.x, y: p.y }));
  }
  const measuring = () => tab === 'track' && (trk.stage === 'foot' || trk.stage === 'stride' || trk.stage === 'stride2');
  function snap(end) {
    const foot = trk.stage === 'foot', list = foot ? footTargets() : strideTargets();
    let bestQ = null, bd = foot ? Math.max(26 / cam.s, 0.24 * trk.Lp) : Math.max(30 / cam.s, 0.55 * trk.Lp);
    for (const q of list) { const d = Math.hypot(q.x - end.x, q.y - end.y); if (d < bd) { bd = d; bestQ = q; } }
    end.key = bestQ ? bestQ.key : null;
    if (bestQ) { end.x = bestQ.x; end.y = bestQ.y; pop(720, 0.07); }
  }
  function moveEnd(which, x, y) {
    const end = trk[which];
    end.x = clamp(x, wx(14), wx(cw - 14)); end.y = clamp(y, wy(52), wy(ch - GRIP - 28)); end.key = null;
  }
  function dropEnd(which) {
    if (!measuring() || trk.demo) return;
    const end = trk[which], other = trk[which === 'A' ? 'B' : 'A'];
    snap(end);
    if (end.key === null) trk.note = 'aim'; else if (other.key === null) trk.note = 'one'; else judge();
    renderPanel();
  }
  function oops(note) {
    trk.note = note; trk.mistakes++; trk.stageMiss++; nope();
    const e = trk.B; splash(e.x, e.y, 8, '200,80,60');
  }
  function judge() {
    const { A, B, L: lv } = trk;
    if (trk.stage === 'foot') {
      const v = M.judgeFoot(A.key, B.key);
      if (v !== 'length') { if (v === 'same') trk.note = v; else oops(v); return; }
      trk.foot = lv.foot; trk.note = ''; trk.stage = 'footok'; trk.stageMiss = 0; trk.wait = reduce ? 1.3 : 1.8; ding();
      sparkle(trk.focus.x, trk.focus.y);
      floatText(T(`腿高 ${num(M.hipHeight(lv.foot))} 公尺！`, `Legs ${num(M.hipHeight(lv.foot))} m tall!`), trk.focus.x, trk.focus.y - trk.Lp);
      return;
    }
    if (typeof A.key === 'string' || typeof B.key === 'string') { oops('cross'); return; }
    const v = M.judgePair(A.key, B.key);
    if (v !== 'stride') { if (v === 'same') trk.note = v; else oops(v); return; }
    if (lv.accel) { const want = trk.stage === 'stride' ? 'start' : 'end'; if (M.regionOf(lv, A.key, B.key) !== want) { oops(`not${want}`); return; } }
    trk.strides.push(M.round2(Math.abs(pr(A.key).m - pr(B.key).m))); trk.note = ''; trk.stageMiss = 0; ding();
    sparkle((A.x + B.x) / 2, A.y);
    if (lv.accel && trk.stage === 'stride') { trk.keep = { A: { ...A }, B: { ...B } }; trk.stage = 'stride2'; placeRuler(); planDemo(); }
    else finishMeasure();
  }
  /** 把尺的兩頭直接放到指定的地方（測試用） */
  function measure(a, b) {
    if (!measuring()) return;
    const list = trk.stage === 'foot' ? footTargets() : [...trk.prints.map((p) => ({ key: p.i, x: p.x, y: p.y })), ...trk.cross.map((c) => ({ key: c.key, x: c.x, y: c.y }))];
    const qa = list.find((q) => q.key === a), qb = list.find((q) => q.key === b); if (!qa || !qb) return;
    trk.A = { x: qa.x, y: qa.y, key: qa.key }; trk.B = { x: qb.x, y: qb.y, key: qb.key }; trk.dragged = true;
    judge(); renderPanel();
  }
  function planDemo() {
    if (!trk.demo || !measuring()) { trk.dplan = null; return; }
    const [ta, tb] = rightTargets();
    trk.dplan = { t: 0, a0: { ...trk.A }, b0: { ...trk.B }, ta, tb };
  }
  function pickWho(kind) {
    if (trk.stage !== 'who') return;
    ac();
    if (kind === trk.L.maker) { trk.stage = 'foot'; trk.note = ''; trk.wrongWho = null; ding(); placeRuler(); planDemo(); }
    else { trk.mistakes++; trk.wrongWho = kind; trk.note = 'who'; nope(); }
    renderPanel();
  }
  function finishMeasure() {
    trk.sol = M.solve(trk.foot, trk.strides); trk.stage = 'calc'; trk.tideFrac = clamp(trk.tide / trk.L.tide, 0, 1); trk.wait = 2.2;
    stopRoar(); flash = 1; tone('square', 1800, 1200, 0.05, 0.08); setTimeout(() => ding(), 140);
    floatText(T('📸 量好了！', '📸 Got it!'), 0, -120);
    renderPanel();
  }
  function failMeasure() {
    trk.zoomed = trk.stage === 'who' || trk.stage === 'foot'; trk.stage = 'fail'; trk.result = 'tide'; trk.endT = 0; trk.fails++;
    stopRoar(); setRoar(0.35, 700, 0.2); setTimeout(stopRoar, 1300); burst('lowpass', 1500, 200, 1.6, 0.5);
    try { if (!reduce && navigator.vibrate) navigator.vibrate([90, 40, 90]); } catch { /* 沒有震動也沒關係 */ }
    if (!trk.demo) unlock('drought');
    renderPanel();
  }

  // ---------- 腳印追蹤：變成恐龍 ----------
  function startChase() {
    if (!trk.sol) return;
    ac(); trk.stage = 'run'; trk.run = M.startRun(trk.lv); trk.endT = 0; trk.hipOff = 0; trk.slide = null; trk.marks = []; trk.result = null; trk.fresh = null;
    for (const p of trk.prints) { p.res = null; p.glow = 0; }
    trk.held = { btn: false, cv: false, key: false };
    tone('sine', 220, 440, 0.25, 0.12); renderPanel(); scrollToStage();
  }
  const holding = () => trk.held.btn || trk.held.cv || trk.held.key;
  function onLand(l) {
    const lv = trk.L, p = pr(l.k), landW = X0 + l.land * trk.ppm, th = lv.maker === 'theropod';
    p.res = l.res; p.glow = 1;
    trk.hipOff += (l.land - l.target) * trk.ppm;
    if (l.res === 'short' || l.res === 'long') {
      trk.marks.push({ x: landW, y: p.y, side: p.side, res: l.res }); trk.slide = { from: landW, t: 0 };
      splash(landW, p.y, 16, '120,70,40'); tone('square', 200, 110, 0.2, 0.13); burst('lowpass', 900, 200, 0.25, 0.25);
      floatText(l.res === 'short' ? T('太近了！', 'Too short!') : T('跨過頭！', 'Too far!'), landW, p.y - 40);
      try { if (!reduce && navigator.vibrate) navigator.vibrate(80); } catch { /* 沒有震動也沒關係 */ }
    } else {
      trk.slide = null;
      if (th) { tone('sine', 150, 60, 0.16, 0.25); burst('lowpass', 700, 200, 0.12, 0.14); } else { tone('sine', 82, 30, 0.42, 0.75); burst('lowpass', 400, 80, 0.3, 0.32); if (!reduce) shake = 0.16; }
      splash(p.x, p.y, th ? 8 : 14);
      trk.puffs.push({ x: p.x, y: p.y, t: 0, r: Math.max(trk.Lp, 16 / cam.s) * 0.7 });
      if (l.res === 'perfect') { sparkle(p.x, p.y); pop(900 + Math.min(8, trk.run.combo) * 60, 0.06); }
      if (trk.run.combo >= 3 && trk.run.combo % 3 === 0) floatText(T(`連續 ${trk.run.combo} 步！`, `${trk.run.combo} in a row!`), p.x, p.y - 50);
      else if (l.res === 'perfect') floatText(T('完美！', 'Perfect!'), p.x, p.y - 40);
    }
  }
  function finishRun(res) {
    const r = trk.run, lv = trk.L; trk.endT = 0; trk.held = { btn: false, cv: false, key: false };
    if (res === 'win') {
      trk.stage = 'win'; trk.stars = M.stars(trk.mistakes, r.misses, trk.tideFrac);
      const hx = hipNow(); confetti(hx, TRACK_Y - 60); ding(); setTimeout(() => ding(), 260); boom(0.22);
      floatText(T('追蹤成功！', 'Tracked it!'), hx, -150);
      if (!trk.demo) {
        if ((best[trk.lv] || 0) < trk.stars) { best[trk.lv] = trk.stars; save('kidsci-dinotrack-stars', best); }
        if (lv.id === 'giant') unlock('alexander');
        if (lv.id === 'sprint') unlock('rioja');
        if (lv.id === 'highway') unlock('dewars');
      }
    } else {
      trk.stage = 'fail'; trk.result = res; trk.fails++;
      const hx = hipNow(); splash(hx, TRACK_Y, 34, '110,80,50'); boom(0.4); if (!reduce) shake = 0.5;
      floatText(T('噗嘰！', 'Splat!'), hx, TRACK_Y - 70);
      if (!trk.demo) unlock('drought');
    }
    renderPanel();
  }
  function stepTrack(dt) {
    trk.t += dt; stepParts(dt);
    for (const p of trk.puffs) p.t += dt * 1.6;
    trk.puffs = trk.puffs.filter((p) => p.t < 1);
    for (const p of trk.prints) p.glow = Math.max(0, p.glow - dt * 0.8);
    flash = Math.max(0, flash - dt * 2.5);
    trk.hipOff *= Math.exp(-dt * 7);
    if (trk.slide) trk.slide.t += dt;
    const st = trk.stage;
    if (MEASURE.includes(st)) {
      if (st !== 'footok') { trk.tide += dt * (trk.demo ? 0.5 : 1); trk.tideFrac = trk.tide / trk.L.tide; }
      if (trk.tideFrac >= 1) { failMeasure(); return; }
      setRoar(0.05 + 0.18 * trk.tideFrac ** 2, 380 + 700 * trk.tideFrac, 0.5);
    }
    if (st === 'footok') { trk.wait -= dt; if (trk.wait <= 0) { trk.stage = 'stride'; placeRuler(); planDemo(); renderPanel(); } }
    if (trk.demo && st === 'who' && trk.t > 0) { trk.dwho = (trk.dwho || 0) + dt; if (trk.dwho > 1.1) { trk.dwho = 0; pickWho(trk.L.maker); } }
    if (trk.dplan && measuring()) {
      const d = trk.dplan; d.t += dt;
      const ka = ss(d.t, 0.25, 0.85), kb = ss(d.t, 0.95, 1.55);
      trk.A.x = mix(d.a0.x, d.ta.x, ka); trk.A.y = mix(d.a0.y, d.ta.y, ka); trk.B.x = mix(d.b0.x, d.tb.x, kb); trk.B.y = mix(d.b0.y, d.tb.y, kb);
      if (d.t > 1.7) { trk.dplan = null; trk.A.key = d.ta.key; trk.B.key = d.tb.key; pop(720, 0.07); judge(); renderPanel(); }
    }
    if (st === 'calc' && trk.demo) { trk.wait -= dt; if (trk.wait <= 0) startChase(); }
    if (st === 'run') {
      const r = trk.run, lv = trk.L, land = M.stepRun(r, lv, trk.demo || trk.autoRun ? M.autopilot(r, lv) : holding(), dt);
      if (land) onLand(land);
      if (r.done) finishRun(r.done);
      else updateRun();
    }
    if (st === 'win' || st === 'fail') trk.endT += dt;
  }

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
    const wy0 = tideLine();
    ctx.fillStyle = 'rgba(150,120,88,.55)'; ctx.fillRect(-3000, -3000, 6000, 3000 + wy0 + 26);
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
  /** 腳印走到 (x, y)，可以轉一個角度（交叉的那道長脖子腳印） */
  function printRot(maker, x, y, Lp, side, ang, alpha = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); printAt(maker, 0, 0, Lp, side, alpha); ctx.restore(); }
  function tideLine() {
    const top = -206;
    if (tab !== 'track') return top;
    const lv = trk.L, end = TRACK_Y - lv.half * trk.ppm - Math.max(trk.Lp, 12) * 0.55;
    if (trk.stage === 'fail' && trk.result === 'tide') return mix(end, 400, ss(trk.endT, 0, 1.4));
    if (!MEASURE.includes(trk.stage)) return top;
    return mix(top, end, clamp(trk.tideFrac, 0, 1));
  }
  /** 恐龍：hx 是臀部，feet[-1] 左腳、feet[1] 右腳（{x, y, lift}） */
  function drawDino(hx, feet, kmhNow) {
    const lv = trk.L, info = LEVEL_TEXT[lv.id], Lp = trk.Lp, cy = TRACK_Y, th = lv.maker === 'theropod';
    const u = M.hipHeight(lv.foot) * trk.ppm * (th ? 1 : 0.8), hw = th ? Math.max(lv.half * trk.ppm * 1.1, 0.13 * u) : lv.half * trk.ppm * 0.95;
    const sway = Math.sin(time * (th ? 2.2 + (trk.run ? trk.run.v : 1) * 0.8 : 1.6));
    const dl = trk.dl || Lp;
    const leg = (jx, jy, f, big, shape) => {
      ctx.fillStyle = 'rgba(50,32,14,.22)'; ctx.save(); ctx.translate(f.x + 3, f.y + 4); shape(1); ctx.restore();
      ctx.strokeStyle = info.dark; ctx.lineWidth = big; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(jx, jy); ctx.lineTo(f.x - (th ? 0.2 * Lp : 0), f.y); ctx.stroke();
      ctx.fillStyle = info.dark; ctx.save(); ctx.translate(f.x, f.y - f.lift * 2); shape(1 + 0.16 * f.lift); ctx.restore();
    };
    ctx.fillStyle = 'rgba(50,32,14,.2)'; ctx.beginPath(); ctx.ellipse(hx + (th ? 0.1 : 0.25) * u + 6, cy + 9, (th ? 0.62 : 0.78) * u, hw * 1.3, 0, 0, 7); ctx.fill();
    const fl = feet[-1], fr = feet[1];
    if (th) {
      const paw = (k) => { ctx.scale(0.9 * k * dl / Lp, 0.9 * k * dl / Lp); ctx.fill(printPath('theropod', Lp)); };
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
      const D = 0.4 * M.hipHeight(lv.foot) * trk.ppm, fw = (f) => ({ x: f.x + 0.95 * Lp, y: f.y, lift: f.lift });
      const pes = (k) => { ctx.beginPath(); ctx.ellipse(0, 0, 0.46 * Lp * k, 0.36 * Lp * k, 0, 0, 7); ctx.fill(); }, man = (k) => { ctx.beginPath(); ctx.ellipse(0, 0, 0.24 * Lp * k, 0.22 * Lp * k, 0, 0, 7); ctx.fill(); };
      leg(hx, cy - hw * 0.6, fl, Lp * 0.5, pes); leg(hx, cy + hw * 0.6, fr, Lp * 0.5, pes);
      leg(hx + D, cy - hw * 0.55, fw(fr), Lp * 0.34, man); leg(hx + D, cy + hw * 0.55, fw(fl), Lp * 0.34, man);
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
    if (kmhNow !== undefined) label(T(`時速 ${Math.round(kmhNow)} 公里`, `${Math.round(kmhNow)} km/h`), hx + 0.2 * u, cy - hw - (th ? 0.5 : 0.62) * Lp - 20 / cam.s, { size: 14, color: '#fff3d6' });
  }
  /** 追蹤中恐龍的姿勢：站著的那隻腳在剛踩的腳印上，另一隻腳正往「這個速度會踩到的地方」跨過去 */
  function pose() {
    const r = trk.run, lv = trk.L, paceW = (M.strideAt(r.v, M.hipHeight(lv.foot)) / 2) * trk.ppm, P = pr(r.k), Q = pr(r.k - 1) || P;
    const plantX = trk.slide ? mix(trk.slide.from, P.x, ss(trk.slide.t, 0, 0.3)) : P.x;
    const ph = r.done ? 0 : r.phase, e = ease(ph), toX = X0 + r.x0 * trk.ppm + paceW, toY = TRACK_Y - P.side * lv.half * trk.ppm;
    const feet = { [P.side]: { x: plantX, y: P.y, lift: 0 }, [-P.side]: { x: mix(Q.x, toX, e), y: mix(Q.y, toY, e), lift: Math.sin(Math.PI * ph) } };
    return { hx: hipNow(), feet };
  }
  function drawTrack() {
    mud();
    const lv = trk.L, th = lv.maker === 'theropod', Lp = trk.Lp, st = trk.stage, zoom = st === 'who' || st === 'foot' || st === 'footok' || (st === 'fail' && trk.result === 'tide' && trk.zoomed);
    const dl = trk.dl = zoom ? Lp : Math.max(Lp, 20 / cam.s);   // 小螢幕上的小腳印畫大一點才看得清楚
    const washed = st === 'fail' && trk.result === 'tide' ? 1 - ss(trk.endT, 0.5, 1.6) : 1;
    for (const c of trk.cross) printRot('sauropod', c.x, c.y, Math.max(c.L, dl * 1.1), c.side, c.a, 0.85 * washed);
    for (const p of trk.prints) {
      if (sx(p.x) < -Lp * cam.s - 60 || sx(p.x) > cw + Lp * cam.s + 60) continue;
      printAt(lv.maker, p.x, p.y, dl, p.side, washed);
      if (!th) manusAt(p.x + 0.95 * Lp, p.y + p.side * 0.06 * Lp, Lp, washed);
      if (p.glow > 0 && p.res) { const ok = p.res === 'hit' || p.res === 'perfect'; ctx.strokeStyle = ok ? `rgba(110,255,150,${p.glow})` : `rgba(255,110,90,${p.glow})`; ctx.lineWidth = 4 / cam.s; ctx.beginPath(); ctx.arc(p.x, p.y, dl * 0.7 + (1 - p.glow) * 14 / cam.s, 0, 7); ctx.stroke(); }
      if (p.res === 'perfect' || p.res === 'hit') label(p.res === 'perfect' ? '★' : '✓', p.x, p.y, { size: 14, color: p.res === 'perfect' ? '#ffe27a' : '#b8ffcb' });
    }
    for (const m of trk.marks) { printAt(lv.maker, m.x, m.y, dl, m.side, 0.95); label('✗', m.x, m.y, { size: 18, color: '#ff8a7a' }); }
    for (const p of trk.puffs) { ctx.strokeStyle = `rgba(240,226,200,${1 - p.t})`; ctx.lineWidth = 3 / cam.s; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * (1 + p.t), p.r * 0.8 * (1 + p.t), 0, 0, 7); ctx.stroke(); }
    if (zoom) {
      const f = trk.focus, s = M.SHOE * trk.ppm, zx = f.x - Math.max(1.35 * Lp, 0.5 * Lp + s * 0.9);
      let zy = f.y - Math.max(0.75 * Lp, s * 0.9);
      if (narrow) zy = Math.max(zy, wy(70) + s * 0.32);   // 窄螢幕：鞋印不要躲到上面的潮水計時條下面
      shoeAt(zx, zy, s);
      if (narrow) {   // 窄螢幕：字分兩行寫在鞋印下面，不要壓到恐龍腳印
        const [l1, l2] = T('小朋友的鞋印|20 公分', 'A child’s shoe print,|20 cm').split('|');
        label(l1, zx, zy + s * 0.32 + 12 / cam.s, { size: 11, color: '#fff3d6' });
        label(l2, zx, zy + s * 0.32 + 26 / cam.s, { size: 11, color: '#fff3d6' });
      } else label(T('小朋友的鞋印 20 公分', 'A child’s shoe print, 20 cm'), zx, zy - s * 0.3 - 16 / cam.s, { size: 12, color: '#fff3d6' });
      if (st === 'foot') for (const q of footTargets()) { screen(); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.fillStyle = 'rgba(20,30,40,.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx(q.x), sy(q.y), 6 + Math.sin(time * 4) * 1.2, 0, 7); ctx.fill(); ctx.stroke(); world(); }
      if (st === 'footok') { const hip = M.hipHeight(lv.foot); label(T(`腳印 ${Math.round(lv.foot * 100)} 公分 × 4 ＝ 腿高 ${num(hip)} 公尺`, `Print ${Math.round(lv.foot * 100)} cm × 4 = legs ${num(hip)} m`), f.x, f.y - 1.25 * Lp, { size: 15, color: '#ffe58a' }); }
      if (st === 'who' && lv.cross) { const k = Math.sin(time * 5) * 4; label('⬇', f.x, f.y - Lp * 0.9 - (14 + k) / cam.s, { size: 30, color: '#ffd23f' }); }
    } else if (st === 'stride' || st === 'stride2') {
      for (const p of trk.prints) {
        if (p.i < 0 || sx(p.x) < 16 || sx(p.x) > cw - 16) continue;
        screen(); ctx.strokeStyle = p.side < 0 ? '#7fe0ff' : '#ffb3a0'; ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), Math.max(15, dl * cam.s * 0.62), 0, 7); ctx.stroke(); ctx.setLineDash([]); world();
        label(p.side < 0 ? T('左', 'L') : T('右', 'R'), p.x, p.y + p.side * (Math.max(15, dl * cam.s * 0.62) + 13) / cam.s, { size: 13, color: p.side < 0 ? '#bdf0ff' : '#ffd9cf' });
      }
    }
    // 量錯兩次：把正確的地方閃給你看
    if (measuring() && trk.stageMiss >= 2 && !trk.demo) for (const q of rightTargets()) { screen(); ctx.strokeStyle = `rgba(110,255,150,${0.6 + 0.4 * Math.sin(time * 6)})`; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(sx(q.x), sy(q.y), 13 + 3 * Math.sin(time * 6), 0, 7); ctx.stroke(); world(); }
    // 尺
    const lift = Math.round(dl * cam.s * 0.5 + 14);
    if (trk.keep && (st === 'stride2' || st === 'calc')) tape(trk.keep.A, trk.keep.B, { faded: true, exact: true, lift });
    if (st === 'foot' || st === 'footok') tape(trk.A, trk.B, { cm: true });
    else if (st === 'stride' || st === 'stride2' || st === 'calc') tape(trk.A, trk.B, { exact: trk.A.key !== null && trk.B.key !== null, lift });
    if (!zoom) {   // 比例尺
      const x1 = wx(cw - 16), x0 = x1 - trk.ppm, y = wy(ch - 40);
      ctx.strokeStyle = 'rgba(30,22,12,.8)'; ctx.lineWidth = 3 / cam.s; ctx.beginPath(); ctx.moveTo(x0, y - 5 / cam.s); ctx.lineTo(x0, y + 5 / cam.s); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.moveTo(x1, y - 5 / cam.s); ctx.lineTo(x1, y + 5 / cam.s); ctx.stroke();
      label(T('1 公尺', '1 m'), (x0 + x1) / 2, y - 12 / cam.s, { size: 12, color: '#fff3d6' });
    }
    if (measuring()) {
      screen();
      for (const e of [trk.A, trk.B]) { ctx.strokeStyle = '#3a2a08'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx(e.x), sy(e.y) + 6); ctx.lineTo(sx(e.x), sy(e.y) + GRIP - 20); ctx.stroke(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2; ctx.stroke(); }
      if (!trk.dragged && !trk.demo) { const t = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '38px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', sx(trk.B.x) + 6, sy(trk.B.y) + GRIP + 52 - t * 14); ctx.globalAlpha = 1; }
      world();
    }
    // 量好了：步幅是幾個腿高
    if (st === 'calc' && trk.sol) {
      const part = trk.sol.parts[trk.sol.parts.length - 1], hipPx = trk.sol.hip * trk.ppm, x0 = Math.min(trk.A.x, trk.B.x), x1 = Math.max(trk.A.x, trk.B.x), yb = TRACK_Y + lv.half * trk.ppm + 0.5 * dl + 34 / cam.s;
      ctx.save(); ctx.beginPath(); ctx.rect(x0, yb - 20, x1 - x0, 40); ctx.clip();
      for (let k = 0; k * hipPx < x1 - x0; k++) { ctx.fillStyle = k % 2 ? '#ffc58a' : '#ff9f43'; ctx.beginPath(); ctx.roundRect(x0 + k * hipPx + 1, yb - 9, hipPx - 2, 18, 6); ctx.fill(); ctx.strokeStyle = '#7a3b10'; ctx.lineWidth = 1.5; ctx.stroke(); }
      ctx.restore();
      label(T(`🦵 步幅 ＝ ${num(part.rel)} 個腿高`, `🦵 Stride = ${num(part.rel)} leg heights`), (x0 + x1) / 2, yb + 28 / cam.s, { size: 13.5, color: '#ffe0b8' });
    }
    // 變成恐龍
    if (trk.run && (st === 'run' || st === 'win' || st === 'fail')) {
      const r = trk.run, lastK = M.lastIndex(lv);
      if (st === 'run' && r.k < lastK) {
        const P = pr(r.k + 1), pace = M.paceOf(lv, r.k), tolW = M.tolerance(lv, pace) * trk.ppm;
        ctx.fillStyle = `rgba(120,255,160,${0.16 + 0.08 * Math.sin(time * 6)})`; ctx.strokeStyle = 'rgba(120,255,160,.75)'; ctx.lineWidth = 2 / cam.s;
        ctx.beginPath(); ctx.roundRect(P.x - tolW, P.y - dl * 0.62, tolW * 2, dl * 1.24, 8 / cam.s); ctx.fill(); ctx.stroke();
        if (lv.ghost || trk.demo) {
          const gx = X0 + M.predict(r, lv) * trk.ppm, ok = Math.abs(gx - P.x) <= tolW;
          ctx.save(); ctx.translate(gx, P.y); ctx.globalAlpha = 0.85; ctx.setLineDash([5 / cam.s, 4 / cam.s]); ctx.strokeStyle = ok ? '#7dffa6' : '#ffb14a'; ctx.lineWidth = 3 / cam.s; ctx.stroke(printPath(lv.maker, dl, P.side)); ctx.setLineDash([]); ctx.restore();
          label('👣', gx, P.y + P.side * (dl * 0.75 + 12 / cam.s), { size: 14, outline: 'rgba(0,0,0,.4)' });
        }
      }
      const { hx, feet } = pose(), fl = st === 'fail' ? ss(trk.endT, 0, 0.45) : 0;
      ctx.save();
      if (fl) { const d = trk.result === 'long' ? 1 : -1; ctx.translate(hx, TRACK_Y); ctx.rotate(0.55 * fl * d); ctx.scale(1 + 0.12 * fl, 1 - 0.3 * fl); ctx.translate(-hx, -TRACK_Y); }
      drawDino(hx, feet, st === 'run' ? M.kmh(r.v) : undefined);
      ctx.restore();
      if (fl) label('💫', hx + 30 / cam.s * Math.cos(time * 5), TRACK_Y - 40 / cam.s + 8 / cam.s * Math.sin(time * 5), { size: 26, outline: 'rgba(0,0,0,0)' });
    }
    if (st === 'fail' && trk.result === 'tide') {   // 浪蓋過來
      const yl = tideLine(); ctx.fillStyle = 'rgba(109,179,192,.88)'; ctx.beginPath(); ctx.moveTo(-3000, -3000); ctx.lineTo(3000, -3000); ctx.lineTo(3000, yl);
      for (let x = 3000; x >= -3000; x -= 30) ctx.lineTo(x, yl + 8 * Math.sin(x * 0.02 + time * 3)); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3 / cam.s; ctx.beginPath(); for (let x = -1500; x <= 1500; x += 30) ctx.lineTo(x, yl + 8 * Math.sin(x * 0.02 + time * 3)); ctx.stroke();
    }
    drawParts();
    trackHud();
    if (flash > 0) { screen(); ctx.fillStyle = `rgba(255,255,255,${flash * 0.7})`; ctx.fillRect(0, 0, cw, ch); world(); }
  }
  function trackHud() {
    const lv = trk.L, st = trk.stage, info = LEVEL_TEXT[lv.id];
    label(`${info.ico} ${T(`第 ${trk.lv + 1} 關：`, `Level ${trk.lv + 1}: `)}${L(info.name)}`, wx(cw / 2), wy(20), { size: 15 });
    if (st === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🌊 出發！」開始', 'Press “🌊 Go!” to start'), wx(narrow ? cw / 2 - 16 : cw / 2), wy(ch * 0.78), { size: narrow ? 16 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    screen();
    if (MEASURE.includes(st) || (st === 'fail' && trk.result === 'tide')) {
      // 潮水計時條：黃旗之前量好拿一顆星
      const x0 = 16, x1 = cw - 66, y = 50, w = x1 - x0, f = clamp(trk.tideFrac, 0, 1);
      ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0 - 6, y - 12, w + 12, 24, 12); ctx.fill();
      ctx.fillStyle = '#163049'; ctx.beginPath(); ctx.roundRect(x0, y - 6, w, 12, 6); ctx.fill();
      const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#6db3c0'); g.addColorStop(1, f > 0.8 ? '#ff6b5a' : '#3d8fd6');
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x0, y - 6, Math.max(12, w * f), 12, 6); ctx.fill();
      const fx = x0 + w * M.FLAG; ctx.fillStyle = '#ffd23f'; ctx.fillRect(fx - 1, y - 12, 2.5, 22); ctx.beginPath(); ctx.moveTo(fx + 1, y - 12); ctx.lineTo(fx + 13, y - 8); ctx.lineTo(fx + 1, y - 4); ctx.fill();
      ctx.font = "800 13px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(8,20,36,.9)';
      ctx.textAlign = 'right'; const tt = T('🌊 潮水來了', '🌊 Tide coming'); ctx.strokeText(tt, x1, y + 21); ctx.fillStyle = '#dff3ff'; ctx.fillText(tt, x1, y + 21);
    }
    if (trk.run && (st === 'run' || st === 'win' || st === 'fail')) {
      const r = trk.run, k = Math.min(r.k, M.lastIndex(lv) - 1), b = M.band(lv, k), vmax = M.kmh(b.hi) * 1.75;
      const h = clamp(ch * 0.42, 96, 230), x0 = 10, y0 = 54, w = 62, bx = x0 + 19, bw = 24, by = y0 + 28;
      ctx.fillStyle = 'rgba(7,14,28,.76)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 54, 12); ctx.fill();
      ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, by, bw, h);
      const yv = (v) => by + h - clamp(M.kmh(v) / vmax, 0, 1) * h;
      ctx.fillStyle = 'rgba(80,230,130,.45)'; ctx.fillRect(bx, yv(b.hi), bw, yv(b.lo) - yv(b.hi));
      ctx.strokeStyle = '#6dff9c'; ctx.lineWidth = 2; ctx.strokeRect(bx, yv(b.hi), bw, yv(b.lo) - yv(b.hi));
      const inBand = r.v >= b.lo && r.v <= b.hi, yn = yv(r.v);
      ctx.fillStyle = inBand ? '#7dffa6' : r.v < b.lo ? '#ffc34d' : '#ff6b5a';
      ctx.beginPath(); ctx.moveTo(bx - 8, yn - 7); ctx.lineTo(bx + 2, yn); ctx.lineTo(bx - 8, yn + 7); ctx.fill(); ctx.fillRect(bx, yn - 2, bw, 4);
      ctx.font = "800 15px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = inBand ? '#7dffa6' : '#fff'; ctx.fillText(`${Math.round(M.kmh(r.v))}`, x0 + w / 2, y0 + 14);
      ctx.font = "700 11.5px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = '#c6d3e0';
      ctx.fillText(T('時速', 'km/h'), x0 + w / 2, by + h + 13); ctx.fillText(T('公里', ''), x0 + w / 2, by + h + 27);
      // 上面：第幾個腳印、還能踩歪幾次、連續
      const lives = M.MAX_MISS - r.misses;
      ctx.font = "800 15px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'center';
      const info2 = `🐾 ${Math.min(r.k, M.lastIndex(lv))} / ${M.lastIndex(lv)}   ${'❤️'.repeat(Math.max(0, lives))}${'🖤'.repeat(M.MAX_MISS - Math.max(0, lives))}`;
      ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(8,20,36,.85)'; ctx.strokeText(info2, cw / 2, 44); ctx.fillStyle = '#fff3d6'; ctx.fillText(info2, cw / 2, 44);
      if (lv.scale < 1) { const s2 = T(`🐢 慢動作 ×${lv.scale}`, `🐢 Slow-mo ×${lv.scale}`); ctx.font = "700 12px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'right'; ctx.strokeText(s2, cw - 14, ch - 74); ctx.fillStyle = '#bfe6ff'; ctx.fillText(s2, cw - 14, ch - 74); }
      if (st === 'run' && !trk.demo && r.t < 3 && !holding()) {
        const kk = 0.5 + 0.5 * Math.sin(time * 6); ctx.font = "900 20px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'center';
        const s3 = T('👆 按住加速！', '👆 Hold to speed up!'); ctx.globalAlpha = 0.6 + 0.4 * kk; ctx.lineWidth = 4; ctx.strokeText(s3, cw / 2, ch - 58); ctx.fillStyle = '#ffe58a'; ctx.fillText(s3, cw / 2, ch - 58); ctx.globalAlpha = 1;
      }
      if (st === 'win' && !trk.demo) { ctx.font = "900 30px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'center'; const s4 = '★'.repeat(trk.stars) + '☆'.repeat(3 - trk.stars); ctx.lineWidth = 4; ctx.strokeText(s4, cw / 2, 76); ctx.fillStyle = '#ffd34d'; ctx.fillText(s4, cw / 2, 76); }
    }
    world();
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
    if (id === 'found') { ding(); setTimeout(() => ding(), 260); boom(0.28); confetti(0, -60, 110); flash = 0.6; floatText(T('找到了！', 'Found it!'), 0, -90); } else { tone('sine', 300, 150, 0.5, 0.16); tone('triangle', 200, 90, 0.6, 0.14, 0.18); if (!reduce) shake = 0.35; floatText(END[id].ico, 0, -40); }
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
    if (o.next !== undefined) { fos.stage = o.next; fos.phase = 'choose'; fos.pick = null; fos.t = 0; ding(); sparkle(SK.x, SK.y, 22); floatText(T(`第 ${o.next} 關過了！`, `Step ${o.next} passed!`), 0, -120); renderPanel(); }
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
  function measureTalk() {
    const lv = trk.L, info = LEVEL_TEXT[lv.id], st = trk.stage, n = trk.note, th = lv.maker === 'theropod', hip = M.hipHeight(lv.foot);
    if (trk.demo && st !== 'footok') return T('看隊長示範：先認腳印，再<b>從腳跟量到腳趾尖</b>，然後量<b>左到下一個左</b>。', 'Watch the Captain: name the track maker, measure <b>from heel to toe tip</b>, then from <b>one L to the next L</b>.');
    if (st === 'who') return n === 'who' ? T('再看一次：數數看有<b>幾根腳趾</b>？有沒有尖尖的<b>爪子</b>？', 'Look again: <b>how many toes</b> can you count? Are there pointed <b>claws</b>?') : L(info.intro);
    if (st === 'foot') {
      if (n === 'width') return T('這樣量到的是腳印的<b>寬度</b>。要量<b>長度</b>：從最後面量到最前面。', 'That measures how <b>wide</b> the print is. We need its <b>length</b>: from the very back to the very front.');
      if (n === 'mixed') return T('差一點！尺的一頭放在腳印的<b>最後面</b>，另一頭放在<b>最前面</b>。', 'Nearly! Put one end of the tape at the <b>very back</b> of the print and the other at the <b>very front</b>.');
      if (n === 'aim') return T('把尺的圓鈕拖到腳印邊上的<b>白色小圈</b>，放開就會吸上去。', 'Drag a tape handle onto one of the <b>little white circles</b> on the print. Let go and it snaps on.');
      if (n === 'one') return T('一頭對好了！再把<b>另一頭</b>拖到對面的小圈。', 'One end is in place! Now drag <b>the other end</b> to the circle opposite.');
      return th ? T(`${L(MAKER[lv.maker].name)}！牠的腿有多高？先量<b>腳印有多長</b>：拖動尺的兩個圓鈕，從<b>腳跟</b>量到<b>最長那根腳趾的尖端</b>。`, `A ${L(MAKER[lv.maker].name).toLowerCase()}! How tall were its legs? First measure <b>how long the footprint is</b>: drag the two tape handles from the <b>heel</b> to the <b>tip of the longest toe</b>.`)
        : T(`${L(MAKER[lv.maker].name)}！大的圓印是後腳，小的半月形是前腳。量<b>後腳印有多長</b>：從最後面量到最前面。`, `A ${L(MAKER[lv.maker].name).toLowerCase()}! The big round prints are the back feet and the small half-moons are the front feet. Measure <b>how long a back footprint is</b>, from the very back to the very front.`);
    }
    if (st === 'footok') return T(`腳印長 ${Math.round(lv.foot * 100)} 公分。恐龍的<b>腿高大約是腳印的 4 倍</b>，所以牠的腿大約 <b>${num(hip)} 公尺</b>高，${L(info.hip)}！`, `The print is ${Math.round(lv.foot * 100)} cm long. A dinosaur’s <b>leg height is about 4 times its footprint</b>, so its legs were about <b>${num(hip)} m</b> tall, ${L(info.hip)}!`);
    if (n === 'pace') return T('這是<b>一步</b>（左腳到右腳）。步幅要量<b>同一隻腳</b>：從「左」到下一個「左」，或從「右」到下一個「右」。', 'That is one <b>step</b> (left foot to right foot). A stride is measured on <b>the same foot</b>: from one L to the next L, or one R to the next R.');
    if (n === 'far') return T('跳過一個腳印了！要量<b>相鄰</b>的兩個「左」（或兩個「右」）。', 'You skipped a print! Measure two <b>neighbouring</b> L prints (or two R prints).');
    if (n === 'cross') return T('那是<b>長脖子恐龍</b>的圓腳印！我們要量的是<b>三根腳趾</b>的那一道。', 'That is a round <b>sauropod</b> print! We are measuring the <b>three-toed</b> trackway.');
    if (n === 'notstart') return T('先量<b>最左邊</b>、牠剛走進來時的步幅。', 'First measure the stride at the <b>far left</b>, where it came in.');
    if (n === 'notend') return T('這一次量<b>最右邊</b>的步幅，看看有沒有變。', 'This time measure the stride at the <b>far right</b> to see if it changed.');
    if (n === 'aim') return T('把尺的圓鈕拖到腳印的<b>圈圈</b>上，放開就會吸上去。', 'Drag a tape handle onto one of the <b>circled prints</b>. Let go and it snaps on.');
    if (n === 'one') return T('一頭對好了！另一頭拖到<b>同一隻腳的下一個腳印</b>。', 'One end is in place! Drag the other end to <b>the next print of the same foot</b>.');
    if (st === 'stride2') return T(`一開始的步幅是 ${num(trk.strides[0], 2)} 公尺。再量一次<b>最右邊</b>的步幅，看看有沒有變。`, `The stride at the start is ${num(trk.strides[0], 2)} m. Now measure the stride at the <b>far right</b> to see if it changed.`);
    return lv.accel ? T('現在量<b>步幅</b>：同一隻腳、前後兩個腳印的距離。先量<b>最左邊</b>的兩個「左」。', 'Now measure the <b>stride</b>: the distance between two prints in a row from the same foot. Start with the two L prints at the <b>far left</b>.')
      : T('現在量<b>步幅</b>：同一隻腳、前後兩個腳印的距離。把尺的兩頭拖到<b>相鄰的兩個「左」</b>（或兩個「右」）上。', 'Now measure the <b>stride</b>: the distance between two prints in a row from the same foot. Drag the ends of the tape onto <b>two neighbouring L prints</b> (or two R prints).');
  }
  function runTalk() {
    const r = trk.run, lv = trk.L;
    if (trk.demo) return T('看隊長：指針掉到<b>綠色下面</b>就按住，跑到<b>綠色上面</b>就放開。', 'Watch the Captain: when the needle drops <b>below the green</b>, hold; when it goes <b>above</b>, let go.');
    const b = M.band(lv, Math.min(r.k, M.lastIndex(lv) - 1));
    if (r.t < 2.5 && !holding() && r.v < b.lo) return T('你就是這隻恐龍！<b>按住「🦶 加速」</b>，讓速度表的指針爬到<b>綠色</b>。', 'You are this dinosaur! <b>Hold “🦶 Speed up”</b> until the needle on the speed meter reaches the <b>green</b>.');
    if (r.v < b.lo) return T('太慢了，步子會太小！<b>按住加速</b>！', 'Too slow, your steps will be too short! <b>Hold to speed up</b>!');
    if (r.v > b.hi) return T('太快了，會跨過頭！<b>放開</b>！', 'Too fast, you will overshoot! <b>Let go</b>!');
    return lv.accel ? T('很好！腳印越來越遠，所以要<b>越跑越快</b>，綠色會一直往上爬。', 'Good! The prints keep getting further apart, so you must <b>keep speeding up</b>. The green keeps climbing.') : T('很好！<b>保持在綠色</b>，每一步都會踩進腳印。', 'Good! <b>Stay in the green</b> and every step lands in a print.');
  }
  function winTalk() {
    const lv = trk.L, sol = trk.sol, p0 = sol.parts[0], p1 = sol.parts[sol.parts.length - 1];
    if (trk.demo) return T('看到了嗎？量好腳印，就知道該走多快；<b>速度對了，步子就剛好</b>。<b>換你試試看！</b>', 'See? Once you have measured the tracks you know how fast to go, and <b>at the right speed every step is just right</b>. <b>Your turn!</b>');
    const fresh = trk.fresh && REC[trk.fresh] ? T(` 你拿到一張<b>紀錄卡</b>：${L(REC[trk.fresh].name)}！`, ` You got a <b>record card</b>: ${L(REC[trk.fresh].name)}!`) : '';
    if (lv.id === 'giant') return T(`<b>每一步都踩進去了！</b>步幅只有腿高的 ${num(p0.rel)} 倍，所以長脖子是<b>慢慢走</b>，時速大約 ${kph(p0)} 公里，${L(VS[p0.versus])}`, `<b>Every step landed!</b> The stride is only ${num(p0.rel)} times the leg height, so the giant was <b>strolling</b> at about ${kph(p0)} km/h, ${L(VS[p0.versus])}`) + fresh;
    if (lv.id === 'runner') return T(`<b>追上了！</b>腳印離得跟長脖子差不多遠，可是小獵人的腿短很多：步幅是腿高的 ${num(p0.rel)} 倍，所以牠在<b>${L(GAIT[p0.gait])}</b>，時速大約 ${kph(p0)} 公里！要拿<b>步幅跟腿高比</b>才知道。`, `<b>You kept up!</b> The prints are about as far apart as the giant’s, but this hunter’s legs are much shorter: its stride is ${num(p0.rel)} times its leg height, so it was <b>${L(GAIT[p0.gait])}</b> at about ${kph(p0)} km/h! You have to <b>compare stride with leg height</b>.`) + fresh;
    if (lv.id === 'sprint') return T(`<b>越跑越快也跟上了！</b>步幅越來越大，表示越來越快：從時速大約 ${kph(p0)} 公里（${L(GAIT[p0.gait])}）加速到大約 ${kph(p1)} 公里（${L(GAIT[p1.gait])}）。`, `<b>You kept up as it sped up!</b> A growing stride means growing speed: from about ${kph(p0)} km/h (${L(GAIT[p0.gait])}) to about ${kph(p1)} km/h (${L(GAIT[p1.gait])}).`) + fresh;
    return T(`<b>你走完了恐龍高速公路！</b>斑龍的腳印長約 65 公分、步幅約 2.7 公尺，科學家估計牠時速大約 5 公里，跟大人走路差不多。你也算出了時速 ${kph(p0)} 公里！`, `<b>You walked the dinosaur highway!</b> The Megalosaurus prints are about 65 cm long with a stride of about 2.7 m, and scientists estimate it was walking at about 5 km/h, like a grown-up. You worked out ${kph(p0)} km/h too!`) + fresh;
  }
  function trackTalk() {
    const st = trk.stage, lv = trk.L, info = LEVEL_TEXT[lv.id];
    if (st === 'ready') return T(`<b>第 ${trk.lv + 1} 關：${L(info.name)}</b>。潮水漲上來之前，先<b>量好腳印</b>；再<b>變成這隻恐龍</b>，照你算出的速度，每一步都踩進腳印裡！`, `<b>Level ${trk.lv + 1}: ${L(info.name)}</b>. Before the tide comes in, <b>measure the tracks</b>. Then <b>become the dinosaur</b> and, at the speed you worked out, land every step in a footprint!`) + (lv.ghost ? '' : T(' 這一關<b>沒有腳的提示</b>，只能看速度表！', ' This level has <b>no landing hint</b>. Trust the speed meter!'));
    if (MEASURE.includes(st)) return measureTalk();
    if (st === 'calc') {
      const p0 = trk.sol.parts[0], p1 = trk.sol.parts[trk.sol.parts.length - 1];
      const what = lv.accel ? T(`步幅從 ${num(p0.stride, 2)} 公尺變成 <b>${num(p1.stride, 2)} 公尺</b>，表示牠<b>越來越快</b>：時速大約 ${kph(p0)} 公里加速到 ${kph(p1)} 公里。`, `The stride grows from ${num(p0.stride, 2)} m to <b>${num(p1.stride, 2)} m</b>, so it was <b>speeding up</b>: from about ${kph(p0)} to ${kph(p1)} km/h.`)
        : T(`步幅 ${num(p0.stride, 2)} 公尺，是腿高的 <b>${num(p0.rel)} 倍</b>，所以牠在<b>${L(GAIT[p0.gait])}</b>，時速大約 <b>${kph(p0)} 公里</b>。`, `The stride is ${num(p0.stride, 2)} m, <b>${num(p0.rel)} times</b> the leg height, so it was <b>${L(GAIT[p0.gait])}</b> at about <b>${kph(p0)} km/h</b>.`);
      return `${T('<b>拍照存證！</b>', '<b>Photo taken!</b> ')}${what}${T('現在<b>變成牠</b>：用這個速度走，腳才會剛好踩進腳印。', ' Now <b>become it</b>: only at this speed will your feet land in the prints.')}`;
    }
    if (st === 'run') return runTalk();
    if (st === 'win') return winTalk();
    const fresh = trk.fresh === 'drought' ? T(' 真的腳印也常常被水蓋住，你拿到一張<b>紀錄卡</b>！', ' Real footprints often end up under water too. You got a <b>record card</b>!') : '';
    return `${L(FAIL[trk.result])} ${L(FIX[trk.result])}${fresh}`;
  }
  function fosTalk() {
    if (fos.phase === 'choose') return L(STEP[fos.stage].q);
    if (fos.phase === 'anim') return L(PICK[fos.pick].doing);
    if (fos.phase === 'brush') return T('挖到了！化石很脆弱，要用<b>刷子</b>輕輕把沙子刷掉。<b>在畫面上來回刷</b>！', 'You found it! Fossils are fragile, so the sand is cleared gently with a <b>brush</b>. <b>Rub back and forth on the picture</b>!');
    if (fos.ending === 'found') return endings.length >= M.ENDINGS.length ? T('六種結局你全都收集到了！現在你知道，每一個化石都要<b>連過五關</b>，真的非常難得。', 'You have collected all six endings! Now you know every fossil has to pass <b>five steps in a row</b>, which makes each one truly rare.') : T('成功了！連過五關，才有一個化石。<b>其他的路會怎麼樣？</b>再玩一次，試試別的選擇。', 'You did it! Five steps in a row for one fossil. <b>What happens on the other paths?</b> Play again and try different choices.');
    return T('化石沒有做成……<b>回到這一關</b>，試試另一條路吧。', 'No fossil this time… <b>go back to this step</b> and try the other path.');
  }
  const starsOf = (n) => `<span class="stars" aria-label="${T(`${n} 顆星`, `${n} stars`)}">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></span>`;
  function dexHtml() {
    return `<div class="dex"><h3>${T('腳印紀錄卡', 'Track record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${trk.fresh === r.id ? ' fresh' : ''}${trk.showRec === r.id ? ' on' : ''}" aria-pressed="${trk.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${r.year}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${trk.showRec ? `<p class="fact">${REC[trk.showRec].ico} ${records.includes(trk.showRec) ? L(REC[trk.showRec].text) : T(`還沒拿到。${L(REC[trk.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[trk.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function noteHtml() {
    const lv = trk.L, st = trk.stage, sol = trk.sol, hip = M.hipHeight(lv.foot), known = !['ready', 'who'].includes(st);
    const row = (ico, name, val, extra = '') => `<p><span>${ico} ${name}</span><b>${val ?? '<i class="q">？</i>'}</b>${extra}</p>`;
    const gauge = sol ? `<span class="gauge" aria-hidden="true"><i class="walk" style="width:50%">${T('走', 'Walk')}</i><i class="trot" style="width:22.5%">${T('小跑', 'Trot')}</i><i class="run" style="width:27.5%">${T('奔跑', 'Run')}</i>${sol.parts.map((p, i) => `<s style="left:${Math.min(97, (p.rel / 4) * 100)}%">${sol.parts.length > 1 ? i + 1 : ''}</s>`).join('')}</span><span class="ticks" aria-hidden="true"><u style="left:0">0</u><u style="left:50%">2</u><u style="left:72.5%">2.9</u></span>` : '';
    return `<div class="note"><h3>📓 ${T('偵探筆記本', 'Detective notebook')}<small>${T(`第 ${trk.lv + 1} 關：`, `Level ${trk.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}</small></h3>
      ${row('🐾', T('誰的腳印', 'Whose tracks'), known ? L(MAKER[lv.maker].name) : null)}
      ${row('📏', T('腳印長', 'Footprint length'), trk.foot ? T(`${Math.round(trk.foot * 100)} 公分`, `${Math.round(trk.foot * 100)} cm`) : null)}
      ${row('🦵', T('腿高 ≈ 腳印 × 4', 'Leg height ≈ print × 4'), trk.foot ? T(`${num(hip)} 公尺`, `${num(hip)} m`) : null)}
      ${row('👣', T('步幅', 'Stride'), trk.strides.length ? trk.strides.map((s) => num(s, 2)).join(' → ') + T(' 公尺', ' m') : null)}
      ${row('➗', T('步幅 ÷ 腿高', 'Stride ÷ leg height'), sol ? sol.parts.map((p) => num(p.rel)).join(' → ') + T(' 倍', '×') : null, gauge)}
      ${row('💨', T('速度', 'Speed'), sol ? T(`時速大約 ${sol.parts.map(kph).join(' → ')} 公里`, `About ${sol.parts.map(kph).join(' → ')} km/h`) : null)}
    </div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'track') {
      const lv = trk.L, st = trk.stage, top = unlockedLevel(), busy = st === 'run' || MEASURE.includes(st), info = LEVEL_TEXT[lv.id];
      let ctl = '';
      if (st === 'ready') ctl = `<button class="cta" id="go" type="button">🌊 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>`;
      else if (st === 'who') ctl = trk.demo ? '' : `<div class="choices two" role="group" aria-label="${T('這是誰的腳印', 'Whose tracks are these')}">${['theropod', 'sauropod'].map((k) => `<button type="button" data-who="${k}" class="${trk.wrongWho === k ? 'wrong' : ''}" ${trk.wrongWho === k ? 'disabled' : ''}><span class="big">${MAKER[k].ico}</span><span>${L(MAKER[k].name)}</span><small>${L(MAKER[k].look)}</small></button>`).join('')}</div>`;
      else if (st === 'foot' || st === 'stride' || st === 'stride2') ctl = trk.demo ? '' : `<p class="tip">📏 ${T('拖動尺兩頭的黃色圓鈕，放到腳印上。也可以用 Tab 選圓鈕、方向鍵移動、Enter 放下。', 'Drag the yellow handles at the ends of the tape onto the prints. You can also Tab to a handle, move it with the arrow keys and press Enter.')}</p>`;
      else if (st === 'calc') ctl = trk.demo ? '' : `<button class="cta" id="chase" type="button">🦖 ${T('變成牠，照腳印走！', 'Become it and follow the tracks!')}</button>`;
      else if (st === 'run') ctl = `<button class="cta hold burn" id="hold" type="button" ${trk.demo ? 'disabled' : ''}>🦶 ${T('按住加速', 'Hold to speed up')}</button><p class="keys">${T('也可以按住畫面，或按住空白鍵／↑。', 'You can also hold the picture, or hold Space / ↑.')}</p>`;
      else if (st === 'win') {
        const r = trk.run;
        ctl = `<div class="result"><div class="head"><span class="big">${info.ico}</span><h3>${trk.demo ? T('隊長示範成功', 'The Captain made it') : T('追蹤成功！', 'Tracked it!')}<small>${T(`踩中 ${r.hits} 個腳印、踩歪 ${r.misses} 個，最多連續 ${r.best} 步`, `${r.hits} prints hit, ${r.misses} missed, best run ${r.best} in a row`)}</small></h3></div>
          ${trk.demo ? '' : `<ul class="starlist"><li class="${trk.mistakes === 0 ? 'on' : ''}">${trk.mistakes === 0 ? '★' : '☆'} ${T('量得準：沒有量錯', 'Measured right first time')}</li><li class="${r.misses === 0 ? 'on' : ''}">${r.misses === 0 ? '★' : '☆'} ${T('踩得準：一個都沒踩歪', 'Every step landed')}</li><li class="${trk.tideFrac <= M.FLAG ? 'on' : ''}">${trk.tideFrac <= M.FLAG ? '★' : '☆'} ${T('夠快：潮水過黃旗前量好', 'Fast: measured before the yellow flag')}</li></ul>`}</div>
          ${trk.demo ? `<button class="cta" id="mine" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : trk.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[trk.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[trk.lv + 1].id].name)} →`)}</button><button class="ghost" id="again" type="button">⟲ ${T('再玩一次，拿更多星星', 'Play again for more stars')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：骨頭怎麼變成化石 →', 'Next: how a bone becomes a fossil →')}</button><button class="ghost" id="again" type="button">⟲ ${T('再玩一次，拿更多星星', 'Play again for more stars')}</button>`}`;
      } else if (st === 'fail') ctl = `<button class="cta" id="retry" type="button">🔁 ${trk.result === 'tide' || trk.demo ? T('再量一次', 'Measure again') : T('再走一次（筆記本留著）', 'Walk it again (notes kept)')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>`;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${trackTalk()}</p></div>
        ${ctl}
        ${noteHtml()}
        <div class="levels four" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${trk.lv === i}" ${i > top || busy ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${best[i] ? starsOf(best[i]) : `<span class="stars"><i>★★★</i></span>`}</button>`).join('')}</div>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-who]').forEach((b) => { b.onclick = () => pickWho(b.dataset.who); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      $('#go')?.addEventListener('click', () => startLevel());
      $('#demo')?.addEventListener('click', demo);
      $('#retry')?.addEventListener('click', retry);
      $('#again')?.addEventListener('click', () => { trk.stage = 'ready'; startLevel(); });
      $('#mine')?.addEventListener('click', () => { trk.stage = 'ready'; startLevel(); });
      $('#chase')?.addEventListener('click', startChase);
      $('#nextlv')?.addEventListener('click', () => selectLevel(trk.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('fossil'));
      bindHold($('#hold'), (on) => { trk.held.btn = on; });
      runKey = '';
      canvas?.setAttribute('aria-label', T(`從上面看的泥灘，有一串${L(MAKER[lv.maker].name)}的腳印。${trk.foot ? `腳印長 ${Math.round(trk.foot * 100)} 公分。` : ''}${trk.strides.length ? `步幅 ${trk.strides.join('、')} 公尺。` : ''}`, `A mud flat seen from above with a line of ${L(MAKER[lv.maker].name).toLowerCase()} footprints. ${trk.foot ? `Print length ${Math.round(trk.foot * 100)} cm. ` : ''}${trk.strides.length ? `Stride ${trk.strides.join(', ')} m.` : ''}`));
    } else {
      const s = M.STEPS[fos.stage], end = fos.phase === 'end', info = end && END[fos.ending], won = fos.ending === 'found';
      const opts = fos.order[fos.stage] ? [s.good, s.bad] : [s.bad, s.good];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${fosTalk()}</p></div>
        ${fos.phase === 'choose' ? `<div class="choices two tall" role="group" aria-label="${T('接下來發生什麼事', 'What happens next')}">${opts.map((k) => `<button type="button" data-pick="${k}"><span class="big">${PICK[k].ico}</span><span>${L(PICK[k].t)}</span></button>`).join('')}</div>` : ''}
        ${fos.phase === 'anim' ? `<button class="cta" type="button" disabled>⏳ ${T('時間快轉中……', 'Time is flying by…')}</button>` : ''}
        ${fos.phase === 'brush' ? `<div class="meter"><span>🖌️ ${T('刷掉的沙子', 'Sand brushed away')}</span><b id="m-brush"></b><span class="bar"><i id="m-brushbar"></i></span></div><button class="cta" id="sweep" type="button">🖌️ ${T('刷一刷', 'Brush')}</button>` : ''}
        ${end ? `<div class="result${won ? '' : ' bad'}"><div class="head"><span class="big">${info.ico}</span><h3>${L(info.name)}${fos.fresh === fos.ending ? `<span class="new">${T('新結局！', 'New ending!')}</span>` : ''}<small>${won ? T('五關全過', 'All five steps passed') : T(`停在第 ${fos.stage + 1} 關`, `Stopped at step ${fos.stage + 1}`)}</small></h3></div>
          <p>${L(info.story)}</p><p class="real">📍 ${L(info.fact)}</p></div>
          ${won ? `<button class="cta" id="restart" type="button">🦴 ${T('再做一次化石', 'Make another fossil')}</button>` : `<button class="cta" id="retry" type="button">↩ ${T('回到這一關，換一條路', 'Back to this step, other path')}</button><button class="ghost" id="restart" type="button">🦴 ${T('從頭再來', 'Start from the beginning')}</button>`}` : ''}
        <ol class="fpath" aria-label="${T('變成化石的五關', 'Five steps to a fossil')}">${STEP.map((x, i) => `<li class="${fos.stage > i || won ? 'done' : ''}${fos.stage === i && !won ? (end ? ' broke' : ' now') : ''}"><span>${fos.stage > i || won ? '✓' : fos.stage === i && end ? '✗' : i + 1}</span>${L(x.name)}</li>`).join('')}</ol>
        <div class="dex"><h3>${T('六種結局', 'Six endings')}<span>${endings.length} / ${M.ENDINGS.length}</span></h3>
          <div class="row six">${M.ENDINGS.map((id) => `<div class="${endings.includes(id) ? 'got' : 'locked'}${fos.fresh === id ? ' fresh' : ''}"><span class="big">${endings.includes(id) ? END[id].ico : '❔'}</span><span>${endings.includes(id) ? L(END[id].name) : '？'}</span></div>`).join('')}</div></div>`;
      panel.querySelectorAll('[data-pick]').forEach((b) => { b.onclick = () => choose(b.dataset.pick); });
      $('#sweep')?.addEventListener('click', sweep);
      $('#retry')?.addEventListener('click', () => resetFossil(fos.stage));
      $('#restart')?.addEventListener('click', () => resetFossil(0));
      updateBrush();
      canvas?.setAttribute('aria-label', fos.phase === 'brush' || won ? T('挖掘現場：恐龍骨頭化石上面蓋著沙子。', 'A dig site: a dinosaur fossil skeleton covered in sand.') : T(`地底的剖面圖，第 ${fos.stage + 1} 關：${L(STEP[fos.stage].name)}。`, `A slice through the ground, step ${fos.stage + 1}: ${L(STEP[fos.stage].name)}.`));
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { trk.showRec = trk.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (canvas) canvas.style.touchAction = (tab === 'fossil' && fos.phase === 'brush') || (tab === 'track' && trk.stage === 'run') ? 'none' : '';
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    placeKnobs();
  }
  let runKey = '';
  function updateRun() {
    if (tab !== 'track' || !$('#talk')) return;
    const talk = runTalk(), on = holding() && !trk.demo, key = `${talk}|${on}`;
    if (key === runKey) return; runKey = key;
    $('#talk').innerHTML = talk;
    $('#hold')?.classList.toggle('on', on);
  }
  // 按著的按鈕在手指還沒放開時被換掉（過關、失敗、下一步），放開的那一下不要變成按到剛好出現在同一個位置的新按鈕
  let heldEl = null, swallowT = null;
  document.addEventListener('pointerup', (e) => { if (heldEl && !heldEl.isConnected) swallowT = { t: performance.now(), x: e.clientX, y: e.clientY }; heldEl = null; }, true);
  document.addEventListener('pointercancel', () => { heldEl = null; }, true);
  document.addEventListener('click', (e) => { const s = swallowT; swallowT = null; if (s && performance.now() - s.t < 150 && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 12) { e.preventDefault(); e.stopPropagation(); } }, true);
  function bindHold(el, set) {
    if (!el) return;
    const on = (e) => { if (el.disabled) return; ac(); e.preventDefault(); heldEl = el; try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } set(true); el.classList.add('down'); };
    const off = () => { set(false); el.classList.remove('down'); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); set(true); el.classList.add('down'); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); off(); } });
  }
  function placeKnobs() {
    const on = measuring();
    for (const which of ['A', 'B']) {
      const el = $(`#k-${which}`); if (!el) continue;
      el.hidden = !on; if (!on) continue;
      el.style.left = `${sx(trk[which].x)}px`; el.style.top = `${sy(trk[which].y) + GRIP}px`;
      el.classList.toggle('set', trk[which].key !== null);
      el.disabled = trk.demo;
    }
  }
  function setTab(next) {
    if (tab === next) return;
    if (tab === 'track' && (trk.stage === 'run' || MEASURE.includes(trk.stage))) { const keep = trk.tries; setupLevel(trk.lv); trk.tries = keep; }
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    $('.stage-note').textContent = stageNote();
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  const stageNote = () => (tab === 'track' ? T('示意圖：步幅照比例，恐龍畫得比真的短', 'Strides are to scale; dinosaurs are drawn shorter than life') : T('示意圖，沒有照真實比例', 'Illustration, not to scale'));
  function bindKnob(el, which) {
    let off = null;
    el.onpointerdown = (e) => { if (!measuring() || trk.demo) return; ac(); el.setPointerCapture(e.pointerId); const r = canvas.getBoundingClientRect(), end = trk[which]; off = { dx: sx(end.x) - (e.clientX - r.left), dy: sy(end.y) - (e.clientY - r.top) }; trk.dragged = true; e.preventDefault(); el.focus({ preventScroll: true }); };
    el.onpointermove = (e) => { if (!off) return; const r = canvas.getBoundingClientRect(); moveEnd(which, wx(e.clientX - r.left + off.dx), wy(e.clientY - r.top + off.dy)); placeKnobs(); };
    el.onpointerup = el.onpointercancel = () => { if (!off) return; off = null; dropEnd(which); };
    el.onkeydown = (e) => {
      if (trk.demo) return;
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], step = (e.shiftKey ? 3 : 12) / cam.s;
      if (d) { moveEnd(which, trk[which].x + d[0] * step, trk[which].y + d[1] * step); trk.dragged = true; e.preventDefault(); e.stopPropagation(); }
      else if (e.key === 'Enter' || e.key === ' ') { dropEnd(which); e.preventDefault(); e.stopPropagation(); }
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
          <p class="sub">${T('潮水漲上來之前量好腳印，算出恐龍走多快，再變成牠，一步一步踩進牠的腳印！', 'Measure the tracks before the tide comes in, work out how fast the dinosaur was going, then become it and step into every footprint!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="track" aria-selected="${tab === 'track'}"><span class="n">1</span><span class="t">🐾 ${T('腳印追蹤', 'Track chase')}<small>${T('量腳印、變成恐龍踩腳印', 'Measure, then step in the prints')}</small></span></button>
          <button type="button" role="tab" data-tab="fossil" aria-selected="${tab === 'fossil'}"><span class="n">2</span><span class="t">🦴 ${T('骨頭變化石', 'Bone to fossil')}<small>${T('連過五關，收集六種結局', 'Five steps, six endings')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('實驗畫面', 'Lab view')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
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
            <article><div class="ico">🐾</div><h3>${T('腳印會說話', 'Footprints can talk')}</h3><p>${T('腳印越長，腿就越高（大約是腳印的 4 倍）；腳印離得越開，牠就走得越快。可是要拿<b>步幅跟腿高比</b>：長腿的大恐龍慢慢走，一步也很大。1976 年，英國科學家亞歷山大觀察現在的動物怎麼走、怎麼跑，找出一條公式，從腳印就能估算恐龍的速度。', 'The longer the print, the taller the leg (about 4 times the print). The further apart the prints, the faster it was going. But you must <b>compare the stride with the leg height</b>: a long-legged giant takes big steps even when strolling. In 1976 the British scientist R. McNeill Alexander studied how living animals walk and run and found a formula that estimates a dinosaur’s speed from its tracks.')}</p></article>
            <article><div class="ico">🛣️</div><h3>${T('恐龍高速公路', 'The dinosaur highway')}</h3><p>${T('2024 年，英國牛津郡一位採石場工人覺得地面一凸一凸的，結果是大約 200 個、1 億 6600 萬年前的恐龍腳印！一共 5 道，最長的超過 150 公尺：四道是長脖子的蜥腳類，一道是吃肉的斑龍，有一段還交叉在一起。斑龍還是 1824 年第一種被科學家取名的恐龍。', 'In 2024 a quarry worker in Oxfordshire, England, felt odd bumps in the ground. They turned out to be about 200 dinosaur footprints made 166 million years ago! There are 5 trackways, the longest over 150 m: four made by long-necked sauropods and one by the meat-eating Megalosaurus, and in one place they cross. Megalosaurus, by the way, became the first dinosaur ever given a scientific name, in 1824.')}</p></article>
            <article><div class="ico">🐦</div><h3>${T('鳥是活著的恐龍', 'Birds are living dinosaurs')}</h3><p>${T('三根腳趾的腳印，像不像大鳥踩出來的？這不是巧合：鳥就是從獸腳類恐龍演化來的。所以有一群恐龍到今天都沒有滅絕，下次看到麻雀或雞的腳，仔細數數牠的腳趾吧！', 'Do those three-toed prints look like they were made by a big bird? That is no accident: birds evolved from theropod dinosaurs. So one group of dinosaurs never died out. Next time you see a sparrow or a chicken, take a good look at its toes!')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${T(C.podcast.ep, 'Curiosity · Dinosaurs 1')}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽：好奇號・宇宙大冒險》恐龍探險系列的第一集：小可和小博參加化石偵探營，看恐龍骨頭怎麼變成化石、到恐龍高速公路量腳印，還看了加拿大琥珀裡的羽毛。', 'This experiment game goes with the first dinosaur episode of Science Good Listen: Curiosity. Xiao Ke and Xiao Bo join a fossil detective camp, watch dinosaur bones turn into fossils, measure tracks on the dinosaur highway and look at feathers trapped in Canadian amber.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的恐龍化石島聽故事', 'Listen on Dinosaur Fossil Island')}</a><a class="link-btn alt" href="${C.podcast.island}">${T('逛逛宇宙島', 'Visit Universe Island')}</a></div></div>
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
    canvas.onpointerdown = (e) => {
      if (tab === 'track') {
        if (trk.stage === 'ready') { startLevel(); return; }
        if (trk.stage === 'calc' && !trk.demo) { startChase(); return; }
        if (trk.stage === 'run' && !trk.demo) { ac(); trk.held.cv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } e.preventDefault(); }
        return;
      }
      if (fos.phase !== 'brush') return; ac(); fos.brushing = true; canvas.setPointerCapture(e.pointerId); brushAt(...toWorld(e));
    };
    canvas.onpointermove = (e) => { if (fos.brushing) brushAt(...toWorld(e)); };
    canvas.onpointerup = canvas.onpointercancel = () => { fos.brushing = false; trk.held.cv = false; };
    canvas.oncontextmenu = (e) => { if (tab === 'track' && trk.stage === 'run') e.preventDefault(); };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：空白鍵或 ↑ 加速；準備好的時候 Enter／空白鍵開始
  const K_HOLD = [' ', 'ArrowUp', 'w', 'W'];
  window.addEventListener('keydown', (e) => {
    if (tab !== 'track' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (trk.stage === 'run' && !trk.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], #sound')) return;
      if (K_HOLD.includes(e.key)) { trk.held.key = true; e.preventDefault(); }
    } else if (onBody && (e.key === ' ' || e.key === 'Enter')) {
      if (trk.stage === 'ready') { startLevel(); e.preventDefault(); } else if (trk.stage === 'calc' && !trk.demo) { startChase(); e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => { if (K_HOLD.includes(e.key)) trk.held.key = false; });
  window.addEventListener('blur', () => { trk.held = { btn: false, cv: false, key: false }; });

  function frame(now) {
    requestAnimationFrame(frame); // 先排好下一格：這一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = viewTarget(), follow = tab === 'track' && (trk.stage === 'run' || ((trk.stage === 'win' || trk.stage === 'fail') && trk.run)), k = reduce ? 1 : 1 - Math.exp(-dt * (follow ? 9 : 6));
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'track') { stepTrack(dt); drawTrack(); } else { stepParts(dt); stepFossil(dt); if (fos.phase === 'brush' || fos.ending === 'found') drawDig(); else drawSection(); drawParts(); }
      screen(); placeKnobs();
    }
  }
  setupLevel(unlockedLevel());
  fos.order = M.STEPS.map(() => Math.random() < 0.5);
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__dinotrack = {
      trk, fos, M, setTab, selectLevel, startLevel, demo, retry, pickWho, measure, startChase, rightTargets, footTargets, choose, sweep, brushAt, resetFossil,
      /** 世界座標在畫面上的位置（Playwright 拖曳用） */
      screenOf: (x, y) => { const r = canvas.getBoundingClientRect(); return [r.left + sx(x), r.top + sy(y)]; },
      /** 一口氣量完這一關（a 和 b 是要放的目標）；auto＝true 時追蹤自動駕駛 */
      autoMeasure() { if (trk.stage === 'who') pickWho(trk.L.maker); let g = 0; while (measuring() && g++ < 5) { const [a, b] = rightTargets(); measure(a.key, b.key); if (trk.stage === 'footok') { trk.stage = 'stride'; placeRuler(); } } },
      set hold(v) { trk.held.key = !!v; },
      set autoRun(v) { trk.autoRun = !!v; },
      /** 快轉：化石動畫直接結束 */
      skip: () => { if (tab === 'fossil' && fos.phase === 'anim') fos.t = 99; },
      get tab() { return tab; }, get best() { return best; }, get records() { return records; }, get endings() { return endings; }, get cam() { return cam; },
    };
  }
})();
