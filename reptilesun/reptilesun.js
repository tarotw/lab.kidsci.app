'use strict';
// 曬太陽的蜥蜴——在太陽、石頭、樹叢和洞之間走來走去調體溫（蜥蜴的一天），再把動物放到爬行動物家族樹上（家族大點名）。規則和數字來自 reptilesun-model.js。
(() => {
  const C = window.CONFIG, M = window.ReptileSunModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'day';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    dawn: { ico: '🌅', name: ['早上曬太陽', 'Morning sunbath'], short: ['早上', 'Morning'] },
    noon: { ico: '☀️', name: ['中午好燙', 'Scorching noon'], short: ['中午', 'Noon'] },
    hawk: { ico: '🦅', name: ['老鷹巡邏', 'Hawk patrol'], short: ['老鷹', 'Hawk'] },
    egg: { ico: '🥚', name: ['沙漠生蛋', 'Egg day in the desert'], short: ['生蛋', 'Eggs'] },
    mate: { ico: '💕', name: ['真實事件：松果蜥找伴侶', 'Real event: the shingleback reunion'], short: ['找伴侶', 'Reunion'] },
  };
  const SEG = {
    sun: { ico: '☀️', name: ['沙地', 'Open sand'] },
    rock: { ico: '🪨', name: ['石頭', 'Rock'] },
    bush: { ico: '🌳', name: ['樹叢的陰影', 'Bush shade'] },
    burrow: { ico: '🕳️', name: ['洞', 'Burrow'] },
  };
  const READY = {
    dawn: ['早安！你在<b>洞裡</b>睡了一晚，身體<b>冷冰冰</b>（看左邊的溫度計）。太冷就<b>跑不快、抓不到蟲</b>。按住 <b>▶</b> 到 <b>🪨 石頭</b>上曬太陽，體溫到<b>綠色</b>再去抓 3 隻蟲！', 'Good morning! You spent the night in your <b>burrow</b> and your body is <b>cold</b> (see the thermometer on the left). Too cold means <b>slow legs and no bugs</b>. Hold <b>▶</b> to reach a <b>🪨 rock</b> and bask; when you are in the <b>green</b>, go and catch 3 bugs!'],
    noon: ['中午了！<b>☀️ 沙子好燙</b>，體溫升得很快。體溫一變<b>紅色</b>就躲進 <b>🌳 樹叢</b>或 <b>🕳️ 洞</b>裡涼一下，<b>45 °C 會熱昏</b>。抓 4 隻蟲！', 'It is noon! <b>☀️ The sand is scorching</b> and you heat up fast. As soon as you turn <b>red</b>, cool off under a <b>🌳 bush</b> or in a <b>🕳️ burrow</b>: <b>at 45 °C you overheat</b>. Catch 4 bugs!'],
    hawk: ['小心！今天有<b>🦅 老鷹</b>在天上巡邏。看到地上的<b>影子</b>，要在 3 秒內躲進 <b>🌳 樹叢</b>或 <b>🕳️ 洞</b>。身體先曬暖，才<b>跑得快</b>！抓 4 隻蟲。', 'Careful! A <b>🦅 hawk</b> is patrolling today. When its <b>shadow</b> appears, you have 3 seconds to hide under a <b>🌳 bush</b> or in a <b>🕳️ burrow</b>. Warm up first so you can <b>run fast</b>! Catch 4 bugs.'],
    egg: ['今天要<b>生蛋</b>！先抓 4 隻蟲吃飽（蟲也會補<b>💧 水分</b>），再到 <b>🌳 樹叢下</b>溫溫、有一點濕的沙子<b>按住「🥚 挖洞」</b>。沙漠很乾，<b>鱗片</b>幫你把水分留在身體裡。', 'Today you lay your <b>eggs</b>! First eat 4 bugs (bugs also give you <b>💧 water</b>), then <b>hold “🥚 Dig”</b> in the warm, slightly damp sand <b>under a 🌳 bush</b>. The desert is dry, and your <b>scales</b> help keep water in your body.'],
    mate: ['真實事件！你是南澳的<b>松果蜥</b>，春天到了，要找回<b>去年的伴侶</b>。他在很遠的地方，左邊還是右邊？按<b>「👅 吐舌頭」</b>聞他留下的<b>氣味路線</b>，太陽下山前找到他！', 'A real event! You are a <b>shingleback lizard</b> in South Australia. Spring is here and you want to find <b>last year’s partner</b>. He is far away, but left or right? Press <b>“👅 Tongue”</b> to smell his <b>scent trail</b> and find him before sunset!'],
  };
  const FAIL = {
    hot: ['<b>熱昏了！</b>體溫到了 45 °C，頭暈眼花，趴在沙子上動不了。', '<b>You overheated!</b> Your body reached 45 °C and you flopped dizzily on the sand.'],
    hawk: ['<b>老鷹撲下來了！</b>你在空地上被看得一清二楚。還好你<b>斷尾逃跑</b>，尾巴在地上扭來扭去，引開了老鷹！', '<b>The hawk swooped!</b> Out in the open it saw you clearly. Luckily you <b>dropped your tail</b> and ran: the wriggling tail distracted the hawk!'],
    dry: ['<b>太乾了！</b>在大太陽下待太久，身體的水分用完了。', '<b>You dried out!</b> Too long in the hot sun used up all your water.'],
    night: ['<b>太陽下山了！</b>天變冷，你冷到動不了，今天的任務還沒完成。', '<b>The sun has set!</b> It is getting cold, you are too stiff to move, and today’s job is not done.'],
  };
  const FIX = {
    hot: ['改進：溫度計變<b>紅色</b>就馬上躲進 <b>🌳 樹叢</b>或 <b>🕳️ 洞</b>，涼到綠色再出去。畫面上有每個地方的溫度！', 'Fix: when the thermometer turns <b>red</b>, dash under a <b>🌳 bush</b> or into a <b>🕳️ burrow</b>, and go out again once you are green. Each place shows its temperature on screen!'],
    hawk: ['改進：一看到<b>🦅 影子</b>就跑進 <b>🌳</b> 或 <b>🕳️</b>。體溫在<b>綠色</b>才跑得快，太冷會來不及。', 'Fix: the moment you see the <b>🦅 shadow</b>, run into a <b>🌳</b> or a <b>🕳️</b>. You only run fast when you are <b>green</b>; too cold and you will be late.'],
    dry: ['改進：少在大太陽下停留，多抓蟲（<b>蟲的身體有水分</b>），在樹叢下休息。', 'Fix: spend less time in the blazing sun, catch more bugs (<b>bugs are full of water</b>) and rest under bushes.'],
    night: ['改進：先到 <b>🪨 石頭</b>上把體溫曬到<b>綠色</b>，跑得快，蟲才抓得到。', 'Fix: first bask on a <b>🪨 rock</b> until you are <b>green</b>, so you are fast enough to catch the bugs.'],
    nightMate: ['改進：先按 <b>👅 吐舌頭</b>，看紫色的氣味路線往哪邊，就一路往那邊走。', 'Fix: press <b>👅 Tongue</b> first, see which way the purple scent trail goes, and keep heading that way.'],
  };
  const CLEAR = {
    dawn: ['<b>吃飽了！</b>爬行動物是<b>外溫動物</b>：要靠太陽把身體曬暖，肌肉才有力、跑得快。「冷血」只是俗稱，曬過太陽的蜥蜴，體溫可能跟你差不多！', '<b>Full!</b> Reptiles are <b>ectotherms</b>: they need the sun to warm their bodies before their muscles work well. “Cold-blooded” is just a nickname: a lizard that has basked can be about as warm as you!'],
    noon: ['<b>太厲害了！</b>在太陽和陰影之間<b>走進走出</b>，就是蜥蜴調體溫的方法。沙漠的蜥蜴中午常常躲在陰影裡。', '<b>Brilliant!</b> Moving <b>in and out</b> of sun and shade is how lizards control their temperature. Desert lizards often hide in the shade at noon.'],
    hawk: ['<b>躲過老鷹了！</b>身體暖暖的才跑得快。很多蜥蜴被抓到時還會<b>斷尾</b>逃跑。', '<b>You dodged the hawk!</b> A warm body is a fast body. Many lizards can even <b>drop their tails</b> to escape.'],
    egg: ['<b>生蛋了！</b>爬行動物的蛋裡有<b>羊膜</b>，外面有殼，不用生在水裡。很多是<b>革質（像皮革）</b>的軟殼，要埋在溫溫、有一點濕的沙土裡。', '<b>Eggs laid!</b> A reptile egg has an <b>amnion</b> inside and a shell outside, so it does not need water. Many are <b>leathery</b> and soft, and must be buried in warm, slightly damp soil.'],
    mate: ['<b>找到了！💕</b>南澳的松果蜥會跟同一個伴侶在一起好多年。科學家追蹤了 31 年，很多對在一起超過 10 年，最久的一對 27 年！', '<b>Found him! 💕</b> South Australian shinglebacks stay with the same partner for years. Scientists followed them for 31 years: many pairs lasted over 10 years, and the longest 27 years!'],
  };
  const REC = {
    hylo: { ico: '🦴', name: ['林蜥', 'Hylonomus'], date: ['3.12 億年前', '312 million yrs ago'], how: ['過第 1 關', 'Clear level 1'], text: ['在加拿大新斯科細亞的化石樹幹裡，找到大約 3.12 億年前的林蜥（Hylonomus）：大約 20 公分長，像一隻小蜥蜴，吃小蟲，是最早的爬行動物之一。', 'In a fossil tree stump in Nova Scotia, Canada, scientists found Hylonomus, which lived about 312 million years ago. About 20 cm long and lizard-like, it ate small bugs and is one of the earliest known reptiles.'] },
    tail: { ico: '🦎', name: ['斷尾求生', 'Dropping the tail'], date: ['逃命絕招', 'Escape trick'], how: ['被老鷹撲一次', 'Get caught by the hawk once'], text: ['很多蜥蜴遇到危險會把尾巴斷掉，掉下來的尾巴還會扭來扭去，引開敵人。尾巴之後會再長出來，但跟原本的不完全一樣。', 'Many lizards can drop their tail when in danger, and the dropped tail keeps wriggling to distract the predator. The tail grows back later, though not exactly the same.'] },
    pit: { ico: '🐍', name: ['頰窩熱感應', 'Heat-sensing pits'], date: ['2010 研究', '2010 study'], how: ['過第 3 關', 'Clear level 3'], text: ['響尾蛇的眼睛和鼻孔之間有小窩，能感覺動物身上的熱（紅外線），像熱像儀，黑暗裡也找得到老鼠。2010 年科學家發現，它靠的是一種叫 TRPA1 的蛋白質。', 'A rattlesnake has small pits between its eyes and nostrils that sense the heat (infrared) given off by animals, like a thermal camera, so it can find a mouse in the dark. In 2010 scientists found that it works with a protein called TRPA1.'] },
    croc: { ico: '🐊', name: ['鱷魚媽媽', 'Crocodile mum'], date: ['尼羅鱷', 'Nile crocodile'], how: ['過第 4 關', 'Clear level 4'], text: ['尼羅鱷媽媽會守在巢旁邊。寶寶快孵出來時會在蛋裡叫，媽媽就把巢挖開，用嘴巴一次含好幾隻，輕輕送到水裡。', 'A Nile crocodile mother guards her nest. When the babies call from inside their eggs, she digs them out and carries several at a time in her mouth, gently, to the water.'] },
    pair: { ico: '💕', name: ['松果蜥夫妻', 'Shingleback pair'], date: ['31 年研究', '31-year study'], how: ['過第 5 關', 'Clear level 5'], text: ['南澳的松果蜥每年春天會回到同一個伴侶身邊。科學家追蹤了 31 年：很多對在一起超過 10 年，最久 27 年。研究也發現，母的比較會沿著伴侶走過的路線走。', 'Every spring, South Australian shinglebacks return to the same partner. Scientists followed them for 31 years: many pairs lasted over 10 years, the longest 27. Females also tend to follow the trail their partner took.'] },
    tuatara: { ico: '⏳', name: ['楔齒蜥', 'Tuatara'], date: ['時光旅人', 'Time traveller'], how: ['家族大點名全部分好', 'Finish the family roll call'], text: ['楔齒蜥只住在紐西蘭。牠看起來像蜥蜴，其實是另一支很古老的家族「喙頭目」，現在只剩牠還活著。', 'The tuatara lives only in New Zealand. It looks like a lizard but belongs to a very old, separate group, the Rhynchocephalia, and it is the only one left alive.'] },
  };
  const BR = {
    tuatara: { ico: '⏳', name: ['楔齒蜥', 'Tuatara'] },
    lizard: { ico: '🦎', name: ['蜥蜴', 'Lizards'] },
    snake: { ico: '🐍', name: ['蛇', 'Snakes'] },
    turtle: { ico: '🐢', name: ['龜鱉', 'Turtles'] },
    croc: { ico: '🐊', name: ['鱷魚', 'Crocodiles'] },
    bird: { ico: '🐦', name: ['鳥', 'Birds'] },
    amph: { ico: '🐸', name: ['不是爬行動物', 'Not a reptile'] },
  };
  const CARD = {
    gecko: { ico: '🦎', name: ['壁虎', 'Gecko'], fact: ['壁虎是<b>蜥蜴</b>。腳趾底下有好多超細的毛，可以在牆壁和天花板上走。', 'Geckos are <b>lizards</b>. Their toes are covered in super-fine hairs, so they can walk on walls and ceilings.'] },
    rattle: { ico: '🐍', name: ['響尾蛇', 'Rattlesnake'], fact: ['響尾蛇的<b>頰窩</b>能感覺獵物身上的熱（紅外線），像熱像儀，黑暗裡也找得到老鼠。', 'A rattlesnake’s <b>pits</b> sense the heat (infrared) of its prey, like a thermal camera, so it finds mice in the dark.'] },
    seaturtle: { ico: '🐢', name: ['綠蠵龜', 'Green sea turtle'], fact: ['綠蠵龜一輩子在海裡游，但媽媽一定回到<b>沙灘上</b>挖洞生蛋。台灣的澎湖望安、蘭嶼都看得到。', 'Green sea turtles live in the sea, but mothers always come back to a <b>beach</b> to dig a nest. You can see them in Penghu and Orchid Island, Taiwan.'] },
    nile: { ico: '🐊', name: ['尼羅鱷', 'Nile crocodile'], fact: ['尼羅鱷媽媽守著巢，再用<b>嘴巴</b>把剛孵出來的寶寶送到水裡。', 'A Nile crocodile mother guards her nest, then carries her new babies to the water in her <b>mouth</b>.'] },
    chameleon: { ico: '🦎', name: ['變色龍', 'Chameleon'], fact: ['變色龍是<b>蜥蜴</b>，舌頭可以像彈弓一樣射出去黏住蟲。', 'Chameleons are <b>lizards</b>. Their tongue shoots out like a slingshot to grab bugs.'] },
    frog: { ico: '🐸', name: ['青蛙', 'Frog'], fact: ['青蛙<b>不是</b>爬行動物，是兩生類：皮膚濕濕的、沒有鱗片，大部分的蛋要生在水裡。', 'Frogs are <b>not</b> reptiles but amphibians: moist skin with no scales, and most lay their eggs in water.'] },
    python: { ico: '🐍', name: ['蟒蛇', 'Python'], fact: ['蛇的舌頭<b>分叉</b>，一次可以聞左右兩個點，就像「立體嗅覺」，幫牠沿著氣味走。蟒蛇也有感覺熱的小窩。', 'A snake’s <b>forked</b> tongue samples two points at once, like smelling in stereo, to follow a scent trail. Pythons also have heat-sensing pits.'] },
    tortoise: { ico: '🐢', name: ['象龜', 'Giant tortoise'], fact: ['象龜是<b>龜</b>，很長壽，有的可以活超過 100 歲。', 'Giant tortoises are <b>turtles</b> and live a very long time; some live over 100 years.'] },
    glass: { ico: '🐍', name: ['蛇蜥', 'Glass lizard'], fact: ['騙到你了嗎？蛇蜥沒有腳，但會<b>眨眼睛</b>、有<b>耳孔</b>，是<b>蜥蜴</b>！蛇沒有可以眨的眼皮。', 'Fooled you? A glass lizard has no legs, but it can <b>blink</b> and has <b>ear openings</b>: it is a <b>lizard</b>! Snakes have no eyelids to blink with.'] },
    tuatara: { ico: '🦎', name: ['楔齒蜥', 'Tuatara'], fact: ['長得像蜥蜴，卻是另一支很老的家族（喙頭目）唯一活下來的，只住在紐西蘭，所以叫「時光旅人」。', 'It looks like a lizard, but it is the last survivor of a separate, very old group (the Rhynchocephalia), found only in New Zealand: a “time traveller”.'] },
    newt: { ico: '🦎', name: ['蠑螈', 'Newt'], fact: ['蠑螈長得像蜥蜴，但皮膚濕滑、<b>沒有鱗片</b>，蛋生在水裡，是<b>兩生類</b>，不是爬行動物。', 'A newt looks like a lizard, but its skin is moist with <b>no scales</b> and it lays eggs in water: an <b>amphibian</b>, not a reptile.'] },
    sparrow: { ico: '🐦', name: ['麻雀', 'Sparrow'], fact: ['鳥是恐龍的後代！在家族樹上，<b>鱷魚最近的親戚是鳥</b>，所以科學家常把鳥也算在爬行動物這一大支裡。', 'Birds are descendants of dinosaurs! On the family tree, <b>crocodiles’ closest living relatives are birds</b>, so scientists often count birds in the big reptile branch.'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-reptilesun-records', []).filter((k) => REC[k]);
  let best = load('kidsci-reptilesun-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let famDone = !!load('kidsci-reptilesun-fam', false);
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', held: { l: false, r: false, dig: false }, keys: { l: false, r: false, dig: false }, cvX: null, tongueReq: false, tries: 1, demo: false, auto: false, endT: 0, acc: 0, stars: 0, newBest: false, camX: 4, result: null, fresh: null, showRec: null, lastEsc: -9, lastMiss: -9, lastBad: -9, lizY: 0, hops: {}, tail: null };
  const fam = { q: 0, step: 0, wrong: null, placed: {}, tricks: [], fly: null, order: M.CARDS.map((c) => c.id) };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-reptilesun-records', records);
    return true;
  }

  // ---------- 聲音 ----------
  const audio = { on: true, ctx: null, out: null, noise: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
        audio.out = a.createGain(); audio.out.gain.value = 0.6; audio.out.connect(comp).connect(a.destination);
        const n = a.sampleRate * 2, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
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
  function burst(type, f0, f1, dur, gain, delay = 0) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true; f.type = type; f.Q.value = 0.8;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.35, 0.2, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  function screech() { tone('sawtooth', 1900, 1300, 0.5, 0.05); tone('sawtooth', 1700, 1100, 0.6, 0.04, 0.12); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  let U = 60, GY = 300, flash = 0, flashCol = '255,255,255';
  const VIEW = { x0: -500, x1: 500, y0: -330, y1: 330 };   // 家族大點名用的虛擬畫面
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    U = clamp(Math.min(cw / 9, ch / 4.6), 34, 92);
    GY = Math.round(ch * 0.74);
    const w = VIEW.x1 - VIEW.x0, h = VIEW.y1 - VIEW.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (VIEW.x0 + w / 2) * s, oy: ch / 2 - (VIEW.y0 + h / 2) * s };
  }
  // 蜥蜴畫面：世界的 x（格）→ 螢幕；y 是離地面多高（格）
  const X = (x) => cw / 2 + (x - cg.camX) * U;
  const Y = (y) => GY - y * U;
  // 家族樹畫面：虛擬座標 → 螢幕
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
  }
  function screen() { const j = shake > 0 && !reduce ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr, 0, 0, dpr, dpr * rnd(-j, j), dpr * rnd(-j, j)); }
  function vworld() { ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * cam.ox, dpr * cam.oy); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  /** 螢幕座標的字（不會超出畫面）。 */
  function text(str, px, py, { size = 13, color = '#fff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(str).width, lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = cw - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    const x = clamp(px, lo, Math.max(lo, hi));
    if (outline) { ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(str, x, py); }
    ctx.fillStyle = color; ctx.fillText(str, x, py);
    ctx.restore();
  }
  /** 虛擬座標的字（家族樹用）。 */
  const vtext = (str, x, y, o) => text(str, sx(x), sy(y), o);
  function floatText(str, px, py, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span');
    el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(px, 100, cw - 100)}px`; el.style.top = `${clamp(py, 80, ch - 50) + live.length * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子（螢幕座標，會跟著鏡頭移動：用世界座標存） ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 400) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  /** g：重力的方向和大小（蜥蜴畫面 y 往上是 1；家族樹 y 往下、單位比較小是 -40）。 */
  function stepParts(dt, g = 1) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy -= 3 * g * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'sand') p.vy -= 9 * g * dt;
      else if (p.kind === 'heart') { p.vx *= 1 - dt; }
    }
  }
  /** 粒子在蜥蜴畫面用格（y 往上），在家族樹用虛擬座標（y 往下）。 */
  function drawParts(tree = false) {
    for (const p of parts) {
      const a = p.life / p.max, px = tree ? sx(p.x) : X(p.x), py = tree ? sy(p.y) : Y(p.y), r = Math.max(1, p.r * (tree ? cam.s : U));
      ctx.globalAlpha = Math.min(1, a * 2);
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(px, py); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-r, -r * 0.5, r * 2, r); ctx.restore(); }
      else if (p.kind === 'sand') { ctx.fillStyle = '#e8c88c'; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col || '#fff3a8'; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); }
      else if (p.kind === 'heart') { ctx.font = `${Math.round(r * 2.4)}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💕', px, py); }
      else if (p.kind === 'drop') { ctx.fillStyle = '#8fd3ff'; ctx.beginPath(); ctx.ellipse(px, py, r * 0.7, r, 0, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y, k = 1, tree = false) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    const up = tree ? -1 : 1;
    for (let i = 0; i < 80; i++) { const a = rnd(0.2, Math.PI - 0.2), v = rnd(2, 6.5) * k; puff(x + rnd(-0.5, 0.5) * k, y, Math.cos(a) * v, Math.sin(a) * v * up, 'confetti', rnd(0.05, 0.1) * k, rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 20; i++) { const a = rnd(6.28), v = rnd(1, 3) * k; puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(0.03, 0.05) * k, rnd(0.3, 0.7)); }
  }

  // ---------- 玩法一：蜥蜴的一天 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  const segNow = () => M.segAt(cg.lv, cg.s.x);
  const pNow = () => cg.s.t / lvNow().dur;
  function resetDay() {
    Object.assign(cg, { s: M.start(cg.lv, { seed: (Math.random() * 1e9) >>> 0 }), stage: 'ready', endT: 0, demo: false, auto: false, acc: 0, stars: 0, newBest: false, result: null, cvX: null, tongueReq: false, lastEsc: -9, lastMiss: -9, lastBad: -9, hops: {}, tail: null });
    cg.held = { l: false, r: false, dig: false }; cg.keys = { l: false, r: false, dig: false };
    cg.camX = camTarget(); cg.lizY = liftAt(cg.s.x);
    parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetDay(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startDay(demo = false) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetDay();
    cg.demo = !!demo; cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetDay(); startDay(); }
  function demo() { if (cg.stage === 'play') return; resetDay(); startDay(true); }
  function tongue() { if (cg.stage !== 'play' || cg.demo || cg.auto || !lvNow().partner) return; ac(); cg.tongueReq = true; }
  function finish(res) {
    const s = cg.s; cg.endT = 0;
    cg.held = { l: false, r: false, dig: false }; cg.keys = { l: false, r: false, dig: false }; cg.cvX = null;
    if (res === 'top') {
      cg.stage = 'top'; cg.stars = M.stars(s, cg.lv);
      confetti(s.x, 1.2, 1); ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1560, 0.1), 480); buzz([40, 40, 80]);
      floatText(lvNow().partner ? T('找到了！💕', 'Found him! 💕') : T('過關！', 'Cleared!'), X(s.x), Y(2.2), true);
      if (lvNow().partner) for (let i = 0; i < 7; i++) puff(s.x + rnd(-0.8, 0.8), 0.8, rnd(-0.7, 0.7), rnd(0.8, 1.8), 'heart', rnd(0.09, 0.14), rnd(1.4, 2.4));
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-reptilesun-stars', best); }
        const id = lvNow().id;
        if (id === 'dawn') unlock('hylo'); if (id === 'hawk') unlock('pit'); if (id === 'egg') unlock('croc'); if (id === 'mate') unlock('pair');
      }
    } else {
      cg.stage = 'fail'; cg.result = res;
      if (res === 'hawk') { screech(); shake = 0.5; flash = 0.6; flashCol = '255,255,255'; cg.tail = { x: s.x - s.face * 0.7, face: s.face }; buzz([80, 40, 160]); if (!cg.demo) unlock('tail'); }
      else if (res === 'hot') { tone('sine', 700, 200, 0.7, 0.12); flash = 0.5; flashCol = '255,120,60'; buzz([60, 40, 120]); }
      else if (res === 'dry') { tone('triangle', 500, 160, 0.6, 0.12); buzz(120); }
      else { tone('sine', 420, 120, 0.9, 0.12); buzz(100); }
    }
    cg.result = res; renderPanel();
  }
  function handleEvents(s) {
    for (const e of s.ev) {
      if (e.k === 'catch') {
        pop(980, 0.12); setTimeout(() => pop(1300, 0.08), 70); buzz(25);
        for (let i = 0; i < 10; i++) puff(e.x, 0.2 + cg.lizY, rnd(-1.5, 1.5), rnd(0.5, 2.2), 'spark', rnd(0.03, 0.05), rnd(0.3, 0.6), '#ffe27a');
        const L = lvNow(); floatText(L.bugs ? `🦗 ${Math.min(s.eaten, L.bugs)} / ${L.bugs}` : '🦗 +💧', X(e.x), Y(1.9));
      } else if (e.k === 'escape') {
        tone('triangle', 300, 220, 0.18, 0.08); cg.lastEsc = s.t;
        floatText(T('🥶 太慢了，蟲跳走了！', '🥶 Too slow, it hopped away!'), X(s.x), Y(2.4));
      } else if (e.k === 'hop') cg.hops[e.id] = time;
      else if (e.k === 'warn') { screech(); buzz([30, 30, 30]); }
      else if (e.k === 'miss') { cg.lastMiss = s.t; pop(700, 0.1); floatText(T('🦅 撲空了！', '🦅 Missed you!'), X(s.x), Y(2.4)); }
      else if (e.k === 'eggs') { ding(); for (let i = 0; i < 16; i++) puff(s.x + rnd(-0.4, 0.4), 0.1, rnd(-1.5, 1.5), rnd(1, 3), 'sand', rnd(0.03, 0.06), rnd(0.5, 0.9)); }
      else if (e.k === 'badnest') { if (s.t - cg.lastBad > 1.2) { tone('sine', 300, 200, 0.2, 0.08); floatText(e.ty === 'sun' ? T('🔥 太燙又太乾！', '🔥 Too hot and dry!') : T('挖不動！', 'Cannot dig here!'), X(s.x), Y(2.4)); } cg.lastBad = s.t; }
      else if (e.k === 'scent') { tone('sine', 520, 760, 0.25, 0.06); tone('sine', 760, 520, 0.25, 0.05, 0.12); }
      else if (e.k === 'seg' && e.ty === 'rock') tone('triangle', 260, 200, 0.06, 0.05);
    }
    if (cg.lv >= 0 && lvNow().nest && s.dig > 0 && s.dig < 1 && Math.random() < 0.4) puff(s.x + s.face * 0.3, 0.05, rnd(-1.2, 1.2), rnd(1, 2.4), 'sand', rnd(0.025, 0.05), rnd(0.4, 0.7));
  }
  /** 蜥蜴站的高度：在石頭上高一點、在洞裡低一點。 */
  function liftAt(x) { const ty = M.segAt(cg.lv, x); return ty === 'rock' ? 0.5 : ty === 'burrow' ? -0.12 : 0; }
  function camTarget() {
    const view = cw / U, W = lvNow().W, pad = (hudW() + 14) / U;
    return clamp(cg.s.x, view / 2 - pad, Math.max(view / 2 - pad, W - view / 2 + 0.6));
  }
  function inputDir() {
    const s = cg.s;
    let d = (cg.held.r || cg.keys.r ? 1 : 0) - (cg.held.l || cg.keys.l ? 1 : 0);
    if (!d && cg.cvX !== null && Math.abs(cg.cvX - s.x) > 0.15) d = cg.cvX > s.x ? 1 : -1;
    return d;
  }
  function stepDay(dt) {
    stepParts(dt);
    flash = Math.max(0, flash - dt * 1.6); shake = Math.max(0, shake - dt);
    if (cg.stage === 'play') {
      const inp = cg.demo || cg.auto ? M.autopilot(cg.s, cg.lv) : { dir: inputDir(), dig: cg.held.dig || cg.keys.dig, tongue: cg.tongueReq };
      cg.tongueReq = false;
      cg.acc += dt; let first = true;
      while (cg.acc >= DT && cg.stage === 'play') {
        cg.acc -= DT;
        cg.s = M.step(cg.s, first ? inp : { ...inp, tongue: false }, DT, cg.lv); first = false;
        handleEvents(cg.s);
        if (cg.s.res) { finish(cg.s.res); break; }
      }
      cg.input = inp;
    } else if (cg.stage === 'fail' || cg.stage === 'top') {
      cg.endT += dt;
      // 被老鷹撲：斷尾逃到最近的樹叢或洞
      if (cg.result === 'hawk') { const tx = M.nearest(cg.lv, cg.s.x, ['bush', 'burrow']); if (tx !== null) cg.s = { ...cg.s, x: cg.s.x + clamp(tx - cg.s.x, -dt * 3, dt * 3), face: tx >= cg.s.x ? 1 : -1, moving: Math.abs(tx - cg.s.x) > 0.05 }; }
    }
    cg.camX += (camTarget() - cg.camX) * (reduce ? 1 : Math.min(1, dt * 5));
    cg.lizY += (liftAt(cg.s.x) - cg.lizY) * Math.min(1, dt * 12);
    updateDay();
  }

  // ---------- 畫蜥蜴的一天 ----------
  // 天空的顏色跟著時間變：清晨、白天、中午、傍晚
  const SKY = [[5.5, '#1d2a52', '#f29a63'], [7, '#3e6aa6', '#f7c58c'], [9, '#4a9fdc', '#cbe8f6'], [12, '#69b7ea', '#fff1cf'], [15, '#4a9fdc', '#d6ecf5'], [17, '#4b5c9e', '#ffb47a'], [18.5, '#1f2450', '#ff7a5a']];
  function hexMix(a, b, t) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], t))).join(',')})`; }
  function skyAt(h) {
    for (let i = 0; i < SKY.length - 1; i++) if (h <= SKY[i + 1][0]) { const t = clamp((h - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0]), 0, 1); return [hexMix(SKY[i][1], SKY[i + 1][1], t), hexMix(SKY[i][2], SKY[i + 1][2], t)]; }
    return [SKY[SKY.length - 1][1], SKY[SKY.length - 1][2]];
  }
  const tempCol = (t) => (t >= 42 ? '#ff6b5a' : t >= M.T_LO ? '#5be28a' : '#7cc4ff');
  function drawSky(h, hot) {
    screen();
    const [top, low] = skyAt(h), g = ctx.createLinearGradient(0, 0, 0, GY);
    g.addColorStop(0, top); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, GY + 2);
    // 太陽：早上在左邊低處，中午最高，傍晚在右邊
    const a = clamp((h - 6) / 12, 0, 1), sxp = mix(cw * 0.12, cw * 0.88, a), syp = GY - Math.sin(Math.PI * a) * GY * 0.78 + 10;
    const r = clamp(U * 0.55, 18, 44), glow = ctx.createRadialGradient(sxp, syp, r * 0.3, sxp, syp, r * (3 + hot * 2));
    glow.addColorStop(0, `rgba(255,240,180,${0.6 + hot * 0.3})`); glow.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sxp, syp, r * (3 + hot * 2), 0, 7); ctx.fill();
    ctx.fillStyle = hot > 0.6 ? '#fffbe8' : '#ffe08a'; ctx.beginPath(); ctx.arc(sxp, syp, r, 0, 7); ctx.fill();
    // 遠方的沙丘和山（慢慢跟著動）
    const off = cg.camX * U * 0.25;
    ctx.fillStyle = hexMix('#b98a5e', '#d9a873', clamp(hot, 0, 1)); ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.moveTo(0, GY); for (let x = 0; x <= cw; x += 16) ctx.lineTo(x, GY - 34 - 22 * Math.sin((x + off) * 0.011) - 12 * Math.sin((x + off) * 0.027 + 1)); ctx.lineTo(cw, GY); ctx.fill();
    ctx.globalAlpha = 1;
  }
  function drawGround(Tm) {
    const Lv = lvNow(), hot = clamp((Tm.sun - 30) / 22, 0, 1);
    const g = ctx.createLinearGradient(0, GY, 0, ch);
    g.addColorStop(0, hexMix('#d9b27a', '#f2cf8f', hot)); g.addColorStop(1, hexMix('#a9814f', '#c99c5f', hot));
    ctx.fillStyle = g; ctx.fillRect(0, GY, cw, ch - GY);
    // 世界的邊界：仙人掌
    for (const ex of [-1, Lv.W + 1]) if (X(ex) > hudW() + 30 && X(ex) < cw + 40) cactus(X(ex), GY);
    // 熱浪（太陽下的沙地很燙的時候）
    if (Tm.sun > 44 && !reduce) {
      ctx.strokeStyle = `rgba(255,250,230,${0.18 + 0.2 * hot})`; ctx.lineWidth = 1.5;
      for (let i = 0; i < 9; i++) { const xx = ((i * 97 + time * 30) % (cw + 60)) - 30, yy = GY - 10 - (i % 3) * 12; if (M.segAt(cg.lv, cg.camX + (xx - cw / 2) / U) !== 'sun') continue; ctx.beginPath(); for (let k = 0; k < 40; k += 4) ctx.lineTo(xx + k, yy + 3 * Math.sin(k * 0.3 + time * 6)); ctx.stroke(); }
    }
    // 小石子
    ctx.fillStyle = 'rgba(120,90,50,.35)';
    for (let i = Math.floor(cg.camX - 8); i < cg.camX + 8; i++) { const px = X(i + ((i * 37) % 10) / 10); ctx.beginPath(); ctx.ellipse(px, GY + 8 + ((i * 13) % 5) * 6, 3, 1.6, 0, 0, 7); ctx.fill(); }
  }
  function cactus(px, py) {
    const k = U / 60;
    ctx.fillStyle = '#4f8a4a'; ctx.strokeStyle = '#2f5d2d'; ctx.lineWidth = 2;
    const part = (x, y, w, h) => { ctx.beginPath(); ctx.roundRect(px + x * k, py - (y + h) * k, w * k, h * k, w * k / 2); ctx.fill(); ctx.stroke(); };
    part(-9, 0, 18, 90); part(-34, 30, 14, 38); part(-28, 30, 22, 12); part(20, 44, 14, 32); part(6, 44, 22, 12);
  }
  function drawTerrain() {
    const Lv = lvNow();
    for (const [ty, a, b] of Lv.terrain) {
      const x0 = X(a), x1 = X(b), w = x1 - x0, c = (x0 + x1) / 2;
      if (x1 < -80 || x0 > cw + 80) continue;
      if (ty === 'rock') {
        const h = 0.5 * U;
        ctx.fillStyle = '#8c7a6a'; ctx.beginPath(); ctx.moveTo(x0 - 4, GY); ctx.quadraticCurveTo(x0, GY - h * 1.1, c, GY - h); ctx.quadraticCurveTo(x1, GY - h * 1.05, x1 + 4, GY); ctx.fill();
        ctx.fillStyle = 'rgba(255,230,200,.25)'; ctx.beginPath(); ctx.ellipse(c - w * 0.12, GY - h * 0.85, w * 0.3, h * 0.12, 0, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(60,40,30,.25)'; ctx.fillRect(x0, GY - 3, w, 3);
      } else if (ty === 'bush') {
        // 陰影
        ctx.fillStyle = 'rgba(40,30,20,.32)'; ctx.beginPath(); ctx.ellipse(c, GY + 4, w * 0.56, U * 0.16, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = '#6b4f2c'; ctx.lineWidth = Math.max(2, U * 0.05);
        for (const d of [-0.25, 0, 0.25]) { ctx.beginPath(); ctx.moveTo(c + d * w * 0.3, GY); ctx.lineTo(c + d * w * 0.9, GY - U * 1.05); ctx.stroke(); }
        const sway = reduce ? 0 : Math.sin(time * 1.3 + a) * U * 0.03;
        for (const [dx, dy, r, col] of [[-0.32, 1.15, 0.34, '#5f8f3e'], [0.3, 1.2, 0.36, '#5f8f3e'], [0, 1.45, 0.42, '#6fa64a'], [-0.18, 1.6, 0.3, '#7cb655'], [0.22, 1.55, 0.3, '#7cb655']]) {
          ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(c + dx * w + sway, Y(dy), r * U * (w / U / 2.4 + 0.5) * 0.9, r * U * 0.75, 0, 0, 7); ctx.fill();
        }
      } else if (ty === 'burrow') {
        ctx.fillStyle = '#a27b48'; ctx.beginPath(); ctx.ellipse(c, GY + 2, w * 0.62, U * 0.28, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#2a1c10'; ctx.beginPath(); ctx.ellipse(c, GY + 4, w * 0.36, U * 0.16, 0, 0, 7); ctx.fill();
      }
    }
  }
  /** 每個地方的溫度牌子：讓小朋友看得到「哪裡熱、哪裡涼」。 */
  function drawChips(Tm) {
    const Lv = lvNow(), pts = [];
    let prev = 0.4;
    const segs = [...Lv.terrain].sort((p, q) => p[1] - q[1]);
    for (const [ty, a, b] of segs) { if (a - prev > 2.4) pts.push(['sun', (prev + a) / 2]); pts.push([ty, (a + b) / 2]); prev = b; }
    if (Lv.W - prev > 2.4) pts.push(['sun', (prev + Lv.W) / 2]);
    const fs = narrow ? 10.5 : U > 60 ? 13 : 11.5, left = hudW() + 14;
    for (const [ty, x] of pts) {
      const px = X(x), py = Y(ty === 'bush' ? 2.25 : ty === 'rock' ? 1.35 : 1.15);
      if (px < left + 18 || px > cw + 30) continue;
      const t = Tm[ty], str = `${SEG[ty].ico}${Math.round(t)}°`;
      ctx.font = `800 ${fs}px ${FONT}`; const w = ctx.measureText(str).width + 12;
      ctx.fillStyle = 'rgba(8,16,30,.72)'; ctx.beginPath(); ctx.roundRect(px - w / 2, py - fs * 0.9, w, fs * 1.8, 8); ctx.fill();
      ctx.strokeStyle = tempCol(t); ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = tempCol(t); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, px, py + 0.5);
    }
  }
  function drawBug(b) {
    const ty = M.segAt(cg.lv, b.x), lift = ty === 'rock' ? 0.5 : 0, ht = time - (cg.hops[b.id] ?? -9), jump = ht < 0.35 ? Math.sin(ht / 0.35 * Math.PI) * 0.35 : 0;
    const px = X(b.x), py = Y(lift + 0.08 + jump), k = U / 48;
    if (px < -20 || px > cw + 20) return;
    ctx.save(); ctx.translate(px, py); ctx.scale(k, k);
    ctx.strokeStyle = '#3b2a14'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(-12, 8); ctx.moveTo(-2, 3); ctx.lineTo(-4, 9); ctx.moveTo(4, 3); ctx.lineTo(8, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-14, -8); ctx.lineTo(-18, 6); ctx.stroke();   // 後腳
    ctx.fillStyle = '#6b4a1e'; ctx.beginPath(); ctx.ellipse(0, -1, 9, 4.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a6328'; ctx.beginPath(); ctx.ellipse(8, -2, 4, 3.5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10, -4); ctx.quadraticCurveTo(18, -16, 26, -12); ctx.moveTo(10, -4); ctx.quadraticCurveTo(16, -18, 22, -18); ctx.stroke();
    ctx.restore();
  }
  function lizColor(tb) {
    if (tb >= 42) return hexMix('#e0a050', '#ff6a4a', clamp((tb - 42) / 3, 0, 1));
    return hexMix('#7a6e5c', '#dca056', clamp((tb - 16) / 16, 0, 1));
  }
  /** 蜥蜴（側面）。px、py：肚子在地上的位置（螢幕）；k：一格幾點。 */
  function lizard(px, py, k, o) {
    const { face = 1, tb = 30, moving = false, pose = 'ok', shingle = false, tongue = 0, tail = true, partner = false } = o;
    ctx.save(); ctx.translate(px, py); ctx.scale(face * k, k);
    const run = moving && pose === 'ok' ? Math.sin(time * 18) : 0, bob = !moving && pose === 'ok' && !reduce ? Math.max(0, Math.sin(time * 2.4)) ** 6 * 0.06 : 0;
    const col = partner ? '#5a3a26' : shingle ? hexMix('#3a2a20', '#7a5233', clamp((tb - 16) / 16, 0, 1)) : lizColor(tb);
    const flat = pose === 'hot' || pose === 'cold' ? 0.6 : 1;
    // 腳
    ctx.strokeStyle = col; ctx.lineWidth = 0.07; ctx.lineCap = 'round';
    const legs = shingle ? [[0.2, 1], [-0.22, -1]] : [[0.22, 1], [-0.2, -1]];
    for (const [lx, ph] of legs) { const sw = run * ph * 0.12; ctx.beginPath(); ctx.moveTo(lx, -0.12 * flat); ctx.lineTo(lx + 0.08 + sw, -0.04); ctx.lineTo(lx + 0.14 + sw * 1.4, 0); ctx.stroke(); }
    ctx.translate(0, -bob);
    // 尾巴
    if (tail) {
      ctx.fillStyle = col; ctx.beginPath();
      if (shingle || partner) { ctx.moveTo(-0.3, -0.24 * flat); ctx.quadraticCurveTo(-0.78, -0.24 * flat, -0.78, -0.12 * flat); ctx.quadraticCurveTo(-0.78, 0, -0.3, -0.02); }
      else { const wag = moving ? Math.sin(time * 9) * 0.05 : 0; ctx.moveTo(-0.3, -0.2 * flat); ctx.quadraticCurveTo(-0.8, -0.14 + wag, -1.15, -0.04 + wag); ctx.quadraticCurveTo(-0.8, -0.04, -0.3, -0.05); }
      ctx.fill();
    } else { ctx.fillStyle = '#e8b08a'; ctx.beginPath(); ctx.arc(-0.32, -0.12, 0.05, 0, 7); ctx.fill(); }
    // 身體
    const bw = shingle || partner ? 0.44 : 0.38, bh = (shingle || partner ? 0.16 : 0.12) * flat;
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, -0.15 * flat, bw, bh, 0, 0, 7); ctx.fill();
    // 花紋
    ctx.fillStyle = shingle || partner ? 'rgba(240,215,170,.55)' : 'rgba(255,240,200,.45)';
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(i * 0.14, -0.2 * flat, 0.04, 0.025, 0, 0, 7); ctx.fill(); }
    if (shingle || partner) for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(i * 0.16 + 0.06, -0.1 * flat, 0.03, 0, 7); ctx.fill(); }
    // 頭
    const hx = bw + 0.12, hy = -0.17 * flat;
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(hx, hy, shingle || partner ? 0.2 : 0.17, (shingle || partner ? 0.12 : 0.09) * flat, 0.1, 0, 7); ctx.fill();
    // 張嘴散熱（太熱的時候）
    if (tb > 40 && pose === 'ok') { ctx.fillStyle = '#c24a4a'; ctx.beginPath(); ctx.moveTo(hx + 0.02, hy + 0.01); ctx.lineTo(hx + 0.2, hy - 0.03); ctx.lineTo(hx + 0.2, hy + 0.06); ctx.fill(); }
    // 舌頭（松果蜥是藍色的）
    if (tongue > 0) { ctx.strokeStyle = shingle ? '#3d6bff' : '#e0507a'; ctx.lineWidth = 0.04; const L2 = 0.12 + 0.14 * Math.abs(Math.sin(tongue * 12)); ctx.beginPath(); ctx.moveTo(hx + 0.17, hy + 0.02); ctx.lineTo(hx + 0.17 + L2, hy + 0.02); ctx.stroke(); }
    // 眼睛
    const ex = hx + 0.06, ey = hy - 0.03 * flat;
    if (pose === 'hot') { ctx.strokeStyle = '#111'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.arc(ex, ey, 0.03, time * 8, time * 8 + 5); ctx.stroke(); }
    else if (pose === 'cold' || pose === 'sleep') { ctx.strokeStyle = '#111'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(ex - 0.03, ey); ctx.lineTo(ex + 0.03, ey); ctx.stroke(); }
    else { ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(ex, ey, 0.035, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(ex + 0.01, ey, 0.02, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function hawkDraw(px, py, k, flap) {
    ctx.save(); ctx.translate(px, py); ctx.scale(k, k);
    ctx.fillStyle = '#5a3d26';
    const f = Math.sin(flap) * 0.25;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-0.6, -0.3 - f, -1.2, -0.05 - f * 2); ctx.quadraticCurveTo(-0.6, 0.05, 0, 0.12); ctx.quadraticCurveTo(0.6, 0.05, 1.2, -0.05 - f * 2); ctx.quadraticCurveTo(0.6, -0.3 - f, 0, 0); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0.05, 0.16, 0.3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#efe2c8'; ctx.beginPath(); ctx.arc(0, -0.22, 0.1, 0, 7); ctx.fill();
    ctx.fillStyle = '#f0b400'; ctx.beginPath(); ctx.moveTo(-0.04, -0.15); ctx.lineTo(0.04, -0.15); ctx.lineTo(0, -0.08); ctx.fill();
    ctx.restore();
  }
  function hudW() { return lvNow().water ? (narrow ? 96 : 112) : (narrow ? 62 : 72); }
  function drawDay() {
    const s = cg.s, Lv = lvNow(), Tm = M.temps(cg.lv, pNow()), h = M.hourAt(cg.lv, s.t), hot = clamp((Tm.sun - 34) / 18, 0, 1);
    drawSky(h, hot);
    drawGround(Tm);
    drawTerrain();
    if (cg.stage === 'ready' || cg.stage === 'play') drawChips(Tm);
    // 蛋（第 4 關）
    if (Lv.nest && s.eggs) { const nx = X(s.x - s.face * 0.1); for (const d of [-0.12, 0, 0.12]) { ctx.fillStyle = '#f4ecd8'; ctx.strokeStyle = '#bfae88'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(nx + d * U, GY + U * 0.06, U * 0.06, U * 0.085, 0, 0, 7); ctx.fill(); ctx.stroke(); } }
    // 氣味路線（第 5 關）
    if (Lv.partner) {
      const dir = s.partnerX > s.x ? 1 : -1, a = s.scent > 0 ? Math.min(1, s.scent / 0.8) : 0;
      if (a > 0) {
        for (let i = 1; i <= 26; i++) { const x = s.x + dir * i * 0.55; if ((x - s.partnerX) * dir > 0) break; const px = X(x), py = Y(0.06 + 0.05 * Math.sin(i * 1.7 + time * 3)); ctx.fillStyle = `rgba(200,140,255,${a * (1 - i / 30)})`; ctx.beginPath(); ctx.arc(px, py, U * (0.06 + 0.02 * Math.sin(time * 6 + i)), 0, 7); ctx.fill(); }
        text(dir > 0 ? T('💜 氣味往右 →', '💜 Scent goes right →') : T('← 氣味往左 💜', '← Scent goes left 💜'), X(s.x + dir * 3.2), Y(1.9), { size: narrow ? 13 : 15, color: `rgba(235,210,255,${a})` });
      }
      const see = Math.abs(s.partnerX - s.x) < 5 || cg.stage === 'top', side = s.partnerX > Lv.x0 ? 1 : -1;
      if (see) { lizard(X(s.partnerX + side * 0.7), Y(liftAt(s.partnerX)), U * LIZ, { face: s.partnerX > s.x ? -1 : 1, tb: 33, partner: true, moving: false }); text('💕', X(s.partnerX + side * 0.7), Y(1.1 + 0.08 * Math.sin(time * 4)), { size: 18, outline: null }); }
    }
    for (const b of s.bugs) drawBug(b);
    // 掉下來的尾巴（扭來扭去）
    if (cg.tail) { const px = X(cg.tail.x), w = reduce ? 0 : Math.sin(time * 16) * 0.25; ctx.save(); ctx.translate(px, GY - 2); ctx.rotate(w); ctx.strokeStyle = lizColor(s.tb); ctx.lineWidth = U * 0.07; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-U * 0.3, 0); ctx.quadraticCurveTo(0, -U * 0.12 * Math.sin(time * 20), U * 0.3, 0); ctx.stroke(); ctx.restore(); }
    // 蜥蜴
    const pose = cg.stage === 'fail' ? (cg.result === 'hot' ? 'hot' : cg.result === 'night' ? 'sleep' : cg.result === 'dry' ? 'cold' : 'ok') : s.tb < 22 ? 'cold' : 'ok';
    const ly = Y(cg.lizY), inHole = M.segAt(cg.lv, s.x) === 'burrow';
    // 在洞裡：只露出上半身（從洞口探出頭）
    if (inHole) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, cw, GY + 2); ctx.clip(); }
    lizard(X(s.x), ly + (inHole ? U * 0.12 : 0), U * LIZ, { face: s.face, tb: s.tb, moving: s.moving, pose, shingle: !!Lv.partner, tongue: s.scent > SCENTSHOW ? s.scent : 0, tail: !cg.tail });
    if (inHole) ctx.restore();
    if (pose === 'hot') for (let i = 0; i < 3; i++) text('⭐', X(s.x) + Math.cos(time * 4 + i * 2.1) * U * 0.35, ly - U * 0.5 + Math.sin(time * 4 + i * 2.1) * U * 0.1, { size: 12, outline: null });
    if (pose === 'sleep' || (cg.stage === 'play' && s.tb < 22)) text('💤', X(s.x) + U * 0.5, ly - U * (0.7 + 0.1 * Math.sin(time * 2)), { size: 16, outline: null });
    if (cg.stage === 'play' && s.tb >= 42) text('🔥', X(s.x) + U * 0.3, ly - U * 0.65, { size: 16, outline: null });
    if (Lv.nest && s.dig > 0 && !s.eggs) { ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(X(s.x), ly - U * 0.9, U * 0.22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * s.dig); ctx.stroke(); text('🥚', X(s.x), ly - U * 0.9, { size: 14, outline: null }); }
    // 老鷹
    const hk = s.hawk;
    if (cg.stage === 'fail' && cg.result === 'hawk') {
      const t = Math.min(1, cg.endT / 0.45), px = X(hk.x), py = mix(Math.max(ch * 0.24, 96), ly - U * 0.4, t < 1 ? t : Math.max(0, 1 - (cg.endT - 0.45) * 0.8));
      hawkDraw(px + (cg.endT > 0.45 ? (cg.endT - 0.45) * U * 2 : 0), Math.min(py, ly - U * 0.4), U * 0.9, time * 14);
    } else if (hk.phase === 'warn' || hk.phase === 'leave') {
      const left = Math.max(0, (Lv.warn || 3) - hk.t), shx = X(hk.x), k = hk.phase === 'leave' ? Math.max(0, 1 - hk.t / 1.6) : Math.min(1, hk.t / 0.6);
      ctx.fillStyle = `rgba(20,14,10,${0.35 * k})`; ctx.beginPath(); ctx.ellipse(shx, GY + 6, U * 0.9, U * 0.16, 0, 0, 7); ctx.fill();
      hawkDraw(shx + Math.sin(time * 1.6) * U * 0.6, Math.max(ch * 0.24, 96) + (hk.phase === 'leave' ? -hk.t * ch * 0.25 : 0), U * 0.7, time * 7);
      if (hk.phase === 'warn' && cg.stage === 'play') {
        const safe = M.SHELTER[M.segAt(cg.lv, s.x)];
        text(safe ? `${SEG[M.segAt(cg.lv, s.x)].ico} ${T('躲好了！', 'Hidden!')}` : T(`🦅 快躲起來！${left.toFixed(1)}`, `🦅 Hide! ${left.toFixed(1)}`), cw / 2, 64, { size: narrow ? 13 : cw < 520 ? 15 : 18, color: safe ? '#bff5d0' : `rgba(255,${180 + 60 * Math.sin(time * 12)},160,1)` });
        if (!safe) { const tx = M.nearest(cg.lv, s.x, ['bush', 'burrow']); if (tx !== null) { const d = tx > s.x ? 1 : -1; text(d > 0 ? '→ 🌳' : '🌳 ←', X(s.x) + d * U * 1.1, ly - U * 0.55, { size: 15, color: '#ffe08a' }); } }
      }
    }
    drawParts();
    // 夜晚、太熱的閃光
    if (cg.stage === 'fail' && cg.result === 'night') { screen(); ctx.fillStyle = `rgba(10,14,40,${Math.min(0.55, cg.endT * 0.5)})`; ctx.fillRect(0, 0, cw, ch); }
    if (flash > 0) { screen(); ctx.fillStyle = `rgba(${flashCol},${flash * 0.6})`; ctx.fillRect(0, 0, cw, ch); }
    // 畫面外的蟲：邊邊的小箭頭
    if (cg.stage === 'play') for (const b of s.bugs) { const px = X(b.x); if (px < hudW() + 10) text('◀🦗', hudW() + 34, GY - 16, { size: 13, color: '#ffe8a8' }); else if (px > cw) text('🦗▶', cw - 26, GY - 16, { size: 13, color: '#ffe8a8' }); }
    // 文字
    screen();
    text(`${LEVEL_TEXT[Lv.id].ico} ${T(`第 ${cg.lv + 1} 關：`, `Level ${cg.lv + 1}: `)}${L(LEVEL_TEXT[Lv.id].name)}`, cw / 2, 18, { size: narrow ? 13 : cw < 520 ? 14 : 15.5 });
    text(cg.demo ? T('👀 隊長示範', '👀 Captain demo') : T(`第 ${cg.tries} 次`, `Try ${cg.tries}`), cw / 2, 38, { size: 12, color: '#fff3d6' });
    if (cg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); text(Lv.partner ? T('先按「👅 吐舌頭」', 'Press “👅 Tongue” first') : T('按住 ▶ 走出去', 'Hold ▶ to set off'), X(s.x) + U * 1.6, ly - U * 1.3, { size: narrow ? 14 : 17, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (cg.stage === 'fail' && cg.result === 'hawk' && cg.endT > 0.5) text(T('斷尾逃跑！', 'Tail dropped!'), Math.max(hudW() + 60, X(cg.tail.x)), GY - U * 0.6, { size: 14, color: '#ffe2cc' });
    hud(Tm);
  }
  const LIZ = 1.4;          // 蜥蜴畫大一點，比較看得清楚
  const SCENTSHOW = 2.6;   // 吐舌頭動畫只在前 0.9 秒
  /** 左上：體溫計（和水分）；右上：目標和時間。 */
  function hud(Tm) {
    screen();
    const s = cg.s, Lv = lvNow(), x0 = 8, y0 = 54, w = hudW(), h = clamp(ch * 0.4, 96, 210);
    ctx.fillStyle = 'rgba(7,14,28,.82)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 62, 12); ctx.fill();
    const by = y0 + 28, bw = narrow ? 16 : 20, b1 = Lv.water ? (narrow ? 12 : 16) : (w - bw) / 2;
    const tLo = 10, tHi = 50, yOf = (t) => by + h - ((clamp(t, tLo, tHi) - tLo) / (tHi - tLo)) * h;
    // 刻度：綠色活動範圍、紅色太熱
    ctx.fillStyle = '#0b1626'; ctx.fillRect(x0 + b1, by, bw, h);
    ctx.fillStyle = 'rgba(91,226,138,.28)'; ctx.fillRect(x0 + b1 - 4, yOf(M.T_HI + 1), bw + 8, yOf(M.T_LO) - yOf(M.T_HI + 1));
    ctx.fillStyle = 'rgba(255,90,70,.3)'; ctx.fillRect(x0 + b1 - 4, yOf(M.T_MAX), bw + 8, yOf(42) - yOf(M.T_MAX));
    ctx.fillStyle = '#ff5a4a'; ctx.fillRect(x0 + b1 - 5, yOf(M.T_MAX) - 1.5, bw + 10, 3);
    const tb = s.tb, ty = yOf(tb);
    ctx.fillStyle = tempCol(tb); ctx.fillRect(x0 + b1 + 3, ty, bw - 6, by + h - ty);
    ctx.beginPath(); ctx.arc(x0 + b1 + bw / 2, by + h + 8, bw * 0.62, 0, 7); ctx.fill();
    // 箭頭：體溫正在往哪裡走（這個地方的溫度）
    const te = Tm[M.segAt(cg.lv, s.x)], ay = yOf(te);
    ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.moveTo(x0 + b1 + bw + 2, ay); ctx.lineTo(x0 + b1 + bw + 9, ay - 5); ctx.lineTo(x0 + b1 + bw + 9, ay + 5); ctx.fill();
    ctx.font = `800 ${narrow ? 13 : 15}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = tempCol(tb); ctx.fillText(`${Math.round(tb)}°`, x0 + b1 + bw / 2, y0 + 14);
    ctx.font = `700 ${narrow ? 10.5 : 11.5}px ${FONT}`; ctx.fillStyle = '#c6d3e0';
    ctx.fillText(T('體溫', 'Body'), x0 + b1 + bw / 2, by + h + 34);
    if (Lv.water) {
      const b2 = b1 + bw + (narrow ? 22 : 28), wf = clamp(s.water ?? 0, 0, 100) / 100;
      ctx.fillStyle = '#0b1626'; ctx.fillRect(x0 + b2, by, bw, h);
      ctx.fillStyle = s.water < 30 ? '#ff9b6a' : '#6fc3ff'; ctx.fillRect(x0 + b2, by + h - wf * h, bw, wf * h);
      // 青蛙的濕皮膚：同樣的地方，水分少得快很多
      const ff = s.frog / 100; ctx.fillStyle = 'rgba(140,220,120,.9)'; ctx.fillRect(x0 + b2 + bw + 3, by + h - ff * h, 4, ff * h);
      ctx.font = `800 ${narrow ? 13 : 15}px ${FONT}`; ctx.fillStyle = s.water < 30 ? '#ff9b8a' : '#cfe9f1'; ctx.fillText(`${Math.round(s.water)}`, x0 + b2 + bw / 2, y0 + 14);
      ctx.font = `700 ${narrow ? 10.5 : 11.5}px ${FONT}`; ctx.fillStyle = '#c6d3e0'; ctx.fillText(T('水分', 'Water'), x0 + b2 + bw / 2, by + h + 34);
      if (s.frog <= 0 && cg.stage === 'play') { ctx.font = `14px ${FONT}`; ctx.fillText('🐸', x0 + b2 + bw + 5, by + h - 8); }
    }
    // 右上：目標和時間（在聲音按鈕下面）
    const gw = narrow ? 92 : 112, gx = cw - 8 - gw, gy = 60, lines = [];
    if (Lv.partner) lines.push(['💕', s.met ? '✓' : s.scent > 0 ? `${Math.round(Math.abs(s.partnerX - s.x))} ${T('格', 'm')}` : '?']);
    else lines.push(['🦗', `${Math.min(s.eaten, Lv.bugs)} / ${Lv.bugs}`]);
    if (Lv.nest) lines.push(['🥚', s.eggs ? '✓' : s.eaten >= Lv.bugs ? T('挖洞', 'dig') : '—']);
    const hh = Math.floor(M.hourAt(cg.lv, s.t)), mm = Math.floor((M.hourAt(cg.lv, s.t) % 1) * 60);
    lines.push(['🕐', `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`]);
    const gh = lines.length * 24 + 16;
    ctx.fillStyle = 'rgba(7,14,28,.82)'; ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, 12); ctx.fill();
    ctx.textAlign = 'left'; ctx.font = `800 ${narrow ? 13 : 15}px ${FONT}`;
    lines.forEach(([ic, v], i) => { ctx.fillStyle = '#fff'; ctx.fillText(ic, gx + 8, gy + 18 + i * 24); ctx.fillStyle = '#fff3d6'; ctx.fillText(v, gx + (narrow ? 32 : 36), gy + 18 + i * 24); });
    const left = 1 - clamp(s.t / Lv.dur, 0, 1);
    ctx.fillStyle = '#24384d'; ctx.fillRect(gx + 8, gy + gh - 8, gw - 16, 4);
    ctx.fillStyle = left < 0.2 ? '#ff8a6a' : '#ffd34d'; ctx.fillRect(gx + 8, gy + gh - 8, (gw - 16) * left, 4);
  }

  // ---------- 玩法二：家族大點名 ----------
  // 家族樹（虛擬座標）：最下面是根，往上分叉，葉子在上面
  const LEAF = { tuatara: [-410, -160], lizard: [-250, -160], snake: [-95, -160], turtle: [70, -160], croc: [235, -160], bird: [400, -160] };
  const NODE = { root: [-60, 262], A: [-60, 170], lep: [-260, 60], sq: [-175, -40], arch: [180, 60], ar: [315, -40] };
  const BIN = { x: 235, y: 190, w: 250, h: 96 };
  const cardNow = () => M.CARDS[Math.min(fam.q, M.CARDS.length - 1)];
  function pick(branch) {
    if (fam.step !== 0 || fam.q >= M.CARDS.length) return;
    ac(); const c = cardNow();
    if (M.isRight(c.id, branch)) {
      fam.step = 1; fam.wrong = null;
      (fam.placed[branch] = fam.placed[branch] || []).push(c.id);
      if (c.trick && !fam.tricks.includes(c.id)) fam.tricks.push(c.id);
      const to = branch === 'amph' ? [BIN.x + 40 - 60 + (fam.placed.amph.length - 1) * 50, BIN.y + 20] : LEAF[branch];
      fam.fly = { id: c.id, from: [0, -10], to, t: 0 };
      ding(); buzz(25);
    } else { fam.wrong = branch; tone('sine', 300, 180, 0.3, 0.12); buzz(60); shake = 0.25; }
    renderPanel();
  }
  function nextCard() {
    if (fam.step !== 1) return;
    fam.q++; fam.step = 0; fam.wrong = null; fam.fly = null;
    if (fam.q >= M.CARDS.length) { famDone = true; save('kidsci-reptilesun-fam', true); unlock('tuatara'); confetti(0, -60, 40, true); ding(); setTimeout(() => ding(), 220); setTimeout(() => pop(1560, 0.1), 440); }
    pop(600, 0.08); renderPanel();
  }
  function resetFam() { Object.assign(fam, { q: 0, step: 0, wrong: null, placed: {}, tricks: [], fly: null }); parts.length = 0; renderPanel(); }
  function stepFam(dt) { stepParts(dt, -40); shake = Math.max(0, shake - dt); if (fam.fly) fam.fly.t = Math.min(1, fam.fly.t + dt * 1.6); updateFam(); }
  function line(a, b, w = 10, col = '#a98559') { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  function drawFam() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#16304a'); g.addColorStop(1, '#2a2a3e'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    vworld();
    const j = shake > 0 && !reduce ? Math.sin(time * 60) * 6 * shake : 0;
    ctx.translate(j, 0);
    // 樹枝
    const N = NODE;
    line(N.root, N.A, 16); line(N.A, N.lep, 13); line(N.A, N.arch, 13);
    line(N.lep, LEAF.tuatara, 9); line(N.lep, N.sq, 11); line(N.sq, LEAF.lizard, 9); line([-212, -100], LEAF.snake, 7, '#b99566');
    line(N.arch, LEAF.turtle, 9); line(N.arch, N.ar, 11); line(N.ar, LEAF.croc, 9); line(N.ar, LEAF.bird, 9);
    // 小標：誰跟誰最近
    const fs = narrow ? 10 : 12;
    vtext(T('鱗龍類', 'Lepidosaurs'), N.lep[0] - 50, N.lep[1] + 34, { size: fs, color: '#d8c7a8' });
    vtext(T('主龍類', 'Archosaurs'), N.ar[0] + 72, N.ar[1] + 26, { size: fs, color: '#d8c7a8' });
    vtext(T('🦎 最早的爬行動物 · 約 3.12 億年前', '🦎 First reptiles · about 312 million years ago'), N.root[0], N.root[1] + 40, { size: narrow ? 11 : 13.5, color: '#fff3d6' });
    // 葉子
    const c = cardNow(), on = fam.step === 0 && fam.q < M.CARDS.length;
    for (const [id, [x, y]] of Object.entries(LEAF)) {
      const wrong = fam.wrong === id;
      ctx.fillStyle = wrong ? '#5a2020' : '#1d3046'; ctx.strokeStyle = wrong ? '#ff7a62' : on ? `rgba(255,211,77,${0.5 + 0.3 * Math.sin(time * 4)})` : '#56708a'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(x, y, 62, 0, 7); ctx.fill(); ctx.stroke();
      vtext(BR[id].ico, x, y, { size: clamp(cam.s * 52, 18, 34), outline: null });
      vtext(L(BR[id].name), x, y + 82, { size: cam.s < 0.5 ? 10.5 : 13, color: '#fff' });
      const got = (fam.placed[id] || []).filter((k) => !(fam.fly && fam.fly.id === k && fam.fly.t < 1));
      got.forEach((k, i) => { const a = -Math.PI / 2 + (i - (got.length - 1) / 2) * 0.55; vtext(CARD[k].ico, x + Math.cos(a) * 88, y + Math.sin(a) * 88, { size: narrow ? 14 : 19, outline: null }); });
    }
    // 不是爬行動物的籃子
    ctx.setLineDash([12, 8]); ctx.strokeStyle = fam.wrong === 'amph' ? '#ff7a62' : '#9fd8a8'; ctx.lineWidth = 4; ctx.fillStyle = 'rgba(30,60,40,.4)';
    ctx.beginPath(); ctx.roundRect(BIN.x - BIN.w / 2, BIN.y - BIN.h / 2, BIN.w, BIN.h, 20); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
    vtext(`🐸 ${L(BR.amph.name)}`, BIN.x, BIN.y - 22, { size: narrow ? 11 : 13.5, color: '#c8f5d6' });
    (fam.placed.amph || []).filter((k) => !(fam.fly && fam.fly.id === k && fam.fly.t < 1)).forEach((k, i) => vtext(CARD[k].ico, BIN.x - 30 + i * 60, BIN.y + 20, { size: narrow ? 16 : 22, outline: null }));
    // 現在這張卡（在中間），答對了就飛到葉子上
    if (fam.q < M.CARDS.length) {
      if (fam.fly) { const t = ease(fam.fly.t), x = mix(fam.fly.from[0], fam.fly.to[0], t), y = mix(fam.fly.from[1], fam.fly.to[1], t) - Math.sin(t * Math.PI) * 80; if (fam.fly.t < 1) vtext(CARD[fam.fly.id].ico, x, y, { size: narrow ? 26 : 38, outline: null }); }
      else {
        const bob = Math.sin(time * 3) * 6;
        ctx.fillStyle = 'rgba(246,239,226,.95)'; ctx.beginPath(); ctx.roundRect(-110, -70 + bob, 220, 120, 22); ctx.fill();
        vtext(CARD[c.id].ico, 0, -30 + bob, { size: narrow ? 28 : 42, outline: null });
        vtext(L(CARD[c.id].name), 0, 22 + bob, { size: narrow ? 13 : 17, color: '#1d2433', outline: null });
        vtext('❔', 92, -64 + bob, { size: narrow ? 16 : 22, outline: null });
      }
    } else vtext(T('🏅 全部點名完成！', '🏅 Roll call complete!'), 0, -10, { size: narrow ? 16 : 22, color: '#ffe08a' });
    drawParts(true);
    screen();
    text(T(`家族大點名 · ${Math.min(fam.q + (fam.step ? 1 : 0), M.CARDS.length)} / ${M.CARDS.length}`, `Family roll call · ${Math.min(fam.q + (fam.step ? 1 : 0), M.CARDS.length)} / ${M.CARDS.length}`), cw / 2, 18, { size: narrow ? 13 : 15 });
    text(T('點樹上的位置，或用右邊的按鈕', 'Tap a place on the tree, or use the buttons'), cw / 2, 38, { size: 11.5, color: '#c6d3e0' });
  }

  // ---------- 版面 ----------
  function dayTalk() {
    const Lv = lvNow(), s = cg.s, ty = segNow();
    if (cg.stage === 'ready') return L(READY[Lv.id]);
    if (cg.stage === 'top') return cg.demo ? T('看到了嗎？<b>冷了就曬石頭、熱了就躲陰影、看到老鷹的影子就躲好</b>。換你試試看！', 'See? <b>Bask on rocks when cold, hide in shade when hot, and take cover when the hawk’s shadow comes</b>. Your turn!') : L(CLEAR[Lv.id]);
    if (cg.stage === 'fail') { const fx = cg.result === 'night' && Lv.partner ? FIX.nightMate : FIX[cg.result]; return `${L(FAIL[cg.result])} ${L(fx)}${cg.fresh === 'tail' ? T(' 你拿到一張<b>紀錄卡</b>：斷尾求生！', ' You got a <b>record card</b>: dropping the tail!') : ''}`; }
    if (cg.demo) return T('看隊長示範：<b>冷了曬石頭、熱了躲陰影、老鷹來了躲進樹叢或洞</b>。', 'Watch the Captain: <b>bask when cold, shade when hot, hide from the hawk in a bush or burrow</b>.');
    if (s.hawk.phase === 'warn') return M.SHELTER[ty] ? T('<b>躲好了！</b>老鷹看不到你，等牠飛走……', '<b>Hidden!</b> The hawk cannot see you. Wait for it to leave…') : T('<b>🦅 老鷹的影子！快躲進 🌳 樹叢或 🕳️ 洞！</b>', '<b>🦅 The hawk’s shadow! Hide under a 🌳 bush or in a 🕳️ burrow!</b>');
    if (s.t - cg.lastMiss < 1.6) return T('<b>撲空了！</b>老鷹飛走了。可以出來了。', '<b>It missed!</b> The hawk has gone. Out you come.');
    if (s.tb >= 42) return T('<b>好燙！快去 🌳 陰影或 🕳️ 洞！</b>體溫快到 45 °C 了。', '<b>Too hot! Get to 🌳 shade or a 🕳️ burrow!</b> You are close to 45 °C.');
    if (s.tb >= 40) return T('體溫快變紅了，<b>張開嘴巴散熱</b>中……找 <b>🌳 陰影</b>涼一下。', 'Nearly red: you are <b>gaping to cool off</b>… find some <b>🌳 shade</b>.');
    if (s.water !== null && s.water < 30) return T('<b>💧 水分快沒了！</b>抓蟲補水，少待在大太陽下。綠色細條是青蛙的濕皮膚，早就乾了！', '<b>💧 Nearly out of water!</b> Eat bugs for water and stay out of the blazing sun. The thin green bar is a frog’s moist skin: it dried out long ago!');
    if (s.tb < M.T_LO && s.t - cg.lastEsc < 2) return T('<b>蟲跳走了！</b>太冷，動作太慢。先去 <b>🪨 石頭</b>曬到綠色。', '<b>The bug got away!</b> You are too cold and slow. Bask on a <b>🪨 rock</b> until you are green.');
    if (Lv.nest && s.eaten >= Lv.bugs && !s.eggs) {
      if (s.t - cg.lastBad < 1.5) return T('<b>這裡不行！</b>太陽下的沙子又燙又乾，蛋會乾掉。到 <b>🌳 樹叢下</b>挖！', '<b>Not here!</b> Sand in the sun is hot and dry and the eggs would dry out. Dig <b>under a 🌳 bush</b>!');
      if (s.dig > 0) return T('挖呀挖……<b>按住不要放</b>！', 'Dig, dig… <b>keep holding</b>!');
      return T('吃飽了！到 <b>🌳 樹叢下</b>，<b>按住「🥚 挖洞」</b>生蛋。', 'Full! Go <b>under a 🌳 bush</b> and <b>hold “🥚 Dig”</b> to lay your eggs.');
    }
    if (s.tb < M.T_LO) return ty === 'rock' || ty === 'sun' ? T('曬太陽中……體溫慢慢升高，<b>到綠色</b>就能抓蟲了。', 'Basking… your body is warming up. <b>Once green</b>, go hunting.') : T('<b>太冷了</b>，動作慢吞吞。去 <b>🪨 石頭</b>或 <b>☀️ 沙地</b>曬太陽！', '<b>Too cold</b>: you are sluggish. Bask on a <b>🪨 rock</b> or <b>☀️ open sand</b>!');
    if (Lv.partner) {
      const d = s.partnerX > s.x ? T('右', 'right') : T('左', 'left');
      if (!s.sniffs) return T('按 <b>👅 吐舌頭</b>，聞聞伴侶往哪邊走了。', 'Press <b>👅 Tongue</b> to smell which way your partner went.');
      if (s.scent > 0) return T(`聞到了！<b>紫色的氣味路線</b>往<b>${d}邊</b>。`, `Got it! The <b>purple scent trail</b> goes <b>${d}</b>.`);
      if (Math.abs(s.partnerX - s.x) < 5) return T('<b>看到他了！💕</b>快過去！', '<b>There he is! 💕</b> Go!');
      return T(`往<b>${d}邊</b>走！忘記了就再<b>吐一次舌頭</b>。`, `Head <b>${d}</b>! If you forget, <b>flick your tongue</b> again.`);
    }
    if (s.tb >= M.T_LO && s.eaten === 0 && cg.lv === 0) return T('<b>體溫剛好（綠色）！</b>現在跑得快了，去抓 <b>🦗 蟲</b>！', '<b>Just right (green)!</b> Now you are fast. Go and catch <b>🦗 bugs</b>!');
    return T('體溫在綠色，去抓 <b>🦗 蟲</b>！看畫面上每個地方的溫度。', 'You are green: go and catch <b>🦗 bugs</b>! Check the temperature of each place on screen.');
  }
  function famTalk() {
    if (fam.q >= M.CARDS.length) return T('<b>點名完成！</b>爬行動物的老祖先大約 3 億年前就出現了。蛇是從蜥蜴家族分出來的；鱷魚最近的親戚是鳥；楔齒蜥是另一支很老的家族，只剩牠還活著。', '<b>Roll call done!</b> The first reptiles appeared about 300 million years ago. Snakes branched off from within the lizards; crocodiles’ closest living relatives are birds; and the tuatara is the last of a very old separate group.');
    const c = cardNow();
    if (fam.step === 1) return L(CARD[c.id].fact);
    if (fam.wrong) {
      const hint = { glass: ['看看牠會不會<b>眨眼睛</b>、有沒有<b>耳孔</b>？', 'Check: can it <b>blink</b>? Does it have <b>ear openings</b>?'], tuatara: ['牠住在<b>紐西蘭</b>，是一支很老的家族，叫「時光旅人」。', 'It lives in <b>New Zealand</b> and belongs to a very old group: the “time traveller”.'], newt: ['摸起來<b>濕濕滑滑</b>、沒有鱗片，蛋生在水裡……', 'Its skin is <b>moist and slippery</b> with no scales, and it lays eggs in water…'], sparrow: ['鳥有自己的位置！看看<b>鱷魚旁邊</b>。', 'Birds have their own place! Look <b>next to the crocodiles</b>.'], frog: ['皮膚<b>濕濕的、沒有鱗片</b>……是爬行動物嗎？', 'Skin that is <b>moist with no scales</b>… is that a reptile?'] }[c.id];
      return hint ? L(hint) : T('再想想看！看看牠有沒有<b>鱗片</b>、長什麼樣子。', 'Think again! Look at its <b>scales</b> and its shape.');
    }
    if (fam.q === 0) return T('爬行動物家族來點名！把每一種動物放到<b>家族樹</b>上對的位置。小心，有幾個<b>長得很像、其實不是</b>！', 'Reptile family roll call! Put each animal in the right place on the <b>family tree</b>. Careful: some of them <b>look alike but are not</b>!');
    return T(`<b>${L(CARD[c.id].name)}</b>要放在哪裡？`, `Where does the <b>${L(CARD[c.id].name)}</b> go?`);
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('爬行動物紀錄卡', 'Reptile record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'day' ? cg.stage === 'play' || cg.stage === 'ready' : fam.q < M.CARDS.length; $('.lab')?.classList.toggle('free', !playing); }
  function actionBtn() {
    const Lv = lvNow();
    if (Lv.nest) return `<button class="pm hold act" id="dig" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">🥚</span><span>${T('按住挖洞', 'Hold: dig')}</span></button>`;
    if (Lv.partner) return `<button class="pm act" id="tongue" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">👅</span><span>${T('吐舌頭', 'Tongue')}</span></button>`;
    return '';
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'day') {
      const Lv = lvNow(), top = unlockedLevel(), st = cg.stage, act = actionBtn(), s = cg.s;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦎 ${T('開始這一天！', 'Start the day!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="pad${act ? ' three' : ''}">
            <button class="pm hold dir" id="left" type="button" aria-label="${T('往左走', 'Walk left')}" ${cg.demo ? 'disabled' : ''}><span class="big">◀</span><span>${T('按住走', 'Hold')}</span></button>
            ${act}
            <button class="pm hold dir" id="right" type="button" aria-label="${T('往右走', 'Walk right')}" ${cg.demo ? 'disabled' : ''}><span class="big">▶</span><span>${T('按住走', 'Hold')}</span></button>
          </div>
          <p class="keys">${T('也可以按住畫面，蜥蜴會走到你按的地方。鍵盤：← → 走', 'You can also hold on the picture and the lizard walks there. Keyboard: ← → to walk')}${Lv.nest ? T('、↓ 按住挖洞', ', hold ↓ to dig') : ''}${Lv.partner ? T('、空白鍵吐舌頭', ', Space to flick your tongue') : ''}</p>` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : Lv.partner ? '💕' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('過關了！', 'Level cleared!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 完成　★ ${M.PAR[cg.lv]} 秒內（你用了 ${s.t.toFixed(1)} 秒）　★ 體溫沒有到 42 °C（最高 ${Math.round(s.maxTb)} °C）`, `★ Finish　★ Within ${M.PAR[cg.lv]} s (you took ${s.t.toFixed(1)} s)　★ Never reached 42 °C (highest ${Math.round(s.maxTb)} °C)`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}
            ${!Lv.partner && s.eaten ? `<p class="eat">🦎 ${T(`你吃了 <b>${s.eaten}</b> 隻蟲`, `You ate <b>${s.eaten}</b> bugs`)}　🐭 ${T(`同樣大的老鼠：大約 <b>${s.eaten * M.MOUSE_X}</b> 隻`, `A mouse your size: about <b>${s.eaten * M.MOUSE_X}</b>`)}<small>${T('外溫動物不用一直燒食物保持體溫，吃得少很多。', 'Ectotherms do not burn food to keep warm, so they need far less.')}</small></p>` : ''}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：家族大點名 →', 'Next: family roll call →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startDay());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('fam'));
      $('#tongue')?.addEventListener('click', tongue);
      bindHold($('#left'), (on) => { cg.held.l = on; });
      bindHold($('#right'), (on) => { cg.held.r = on; });
      bindHold($('#dig'), (on) => { cg.held.dig = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      dayKey = ''; updateDay();
    } else {
      const done = fam.q >= M.CARDS.length, c = cardNow();
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${!done ? `<div class="case"><span class="big">${CARD[c.id].ico}</span><div><small>${T(`第 ${fam.q + 1} / ${M.CARDS.length} 張`, `Card ${fam.q + 1} / ${M.CARDS.length}`)}</small><b>${L(CARD[c.id].name)}</b></div></div>
          <div class="branches" role="group" aria-label="${T('放到哪裡？', 'Where does it go?')}">${M.BRANCHES.map((b) => `<button type="button" data-br="${b}" class="${fam.step === 1 && M.isRight(c.id, b) ? 'right' : fam.wrong === b ? 'wrong' : ''}${b === 'amph' ? ' amph' : ''}" ${fam.step === 1 ? 'disabled' : ''}><span class="big">${BR[b].ico}</span><span>${L(BR[b].name)}</span></button>`).join('')}</div>
          ${fam.step === 1 ? `<button class="cta next" id="nextcard" type="button">${fam.q < M.CARDS.length - 1 ? T('下一張 →', 'Next card →') : T('完成！ →', 'Finish! →')}</button>` : ''}` : `<div class="badge"><span class="big">🏅</span><b>${T('爬行動物點名大師', 'Reptile roll-call master')}</b><span>${T('12 種動物都放好了！', 'All 12 animals placed!')}</span></div>
          <button class="ghost" id="famagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done || famDone ? 'done' : ''}">${T('把 12 種動物放到家族樹上', 'Put 12 animals on the family tree')}<em>${done ? M.CARDS.length : fam.q + (fam.step ? 1 : 0)} / ${M.CARDS.length}</em></li>
          <li class="${fam.tricks.length >= 4 || famDone ? 'done' : ''}">${T('識破 4 個「長得很像、其實不是」', 'See through 4 look-alikes')}<em>${famDone && fam.tricks.length < 4 ? 4 : fam.tricks.length} / 4</em></li>
          <li class="${(fam.placed.bird || []).length || famDone ? 'done' : ''}">${T('找到鱷魚最近的親戚', 'Find the crocodile’s closest relative')}</li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-br]').forEach((b) => { b.onclick = () => pick(b.dataset.br); });
      $('#nextcard')?.addEventListener('click', nextCard);
      $('#famagain')?.addEventListener('click', resetFam);
      famKey = ''; updateFam();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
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
  let dayKey = '', famKey = '';
  function updateDay() {
    if (tab !== 'day' || !$('#talk')) return;
    const s = cg.s, talk = dayTalk(), Lv = lvNow();
    const key = `${talk}|${cg.stage}|${lang}|${s.eaten}|${s.eggs}`;
    if (key === dayKey) return; dayKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#dig')?.classList.toggle('alert', !!(Lv.nest && s.eaten >= Lv.bugs && !s.eggs && segNow() === 'bush'));
    $('#tongue')?.classList.toggle('alert', !!(Lv.partner && !s.sniffs));
    canvas?.setAttribute('aria-label', T(`沙漠裡的蜥蜴。${L(LEVEL_TEXT[Lv.id].name)}：在${L(SEG[segNow()].name)}，體溫 ${Math.round(s.tb)} 度，抓到 ${s.eaten} 隻蟲。`, `A lizard in the desert. ${L(LEVEL_TEXT[Lv.id].name)}: on ${L(SEG[segNow()].name)}, body ${Math.round(s.tb)} °C, ${s.eaten} bugs caught.`));
  }
  function updateFam() {
    if (tab !== 'fam' || !$('#talk')) return;
    const talk = famTalk(), key = `${talk}|${lang}`;
    if (key === famKey) return; famKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T('爬行動物家族樹：楔齒蜥、蜥蜴、蛇在一邊，龜鱉、鱷魚、鳥在另一邊，旁邊是「不是爬行動物」的籃子。', 'The reptile family tree: tuatara, lizards and snakes on one side; turtles, crocodiles and birds on the other; and a basket for animals that are not reptiles.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetDay();
    tab = next; $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'day' ? 'none' : 'manipulation';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('爬行動物的生存神技', 'Reptile survival skills')}</p>
          <h1>${T('曬太陽的<em>蜥蜴</em>', 'The sunbathing <em>lizard</em>')}</h1>
          <p class="sub">${T('「冷血動物」其實是<b>外溫動物</b>：體溫靠太陽和陰影調整。當一隻沙漠蜥蜴過一天，讓體溫剛剛好，才抓得到蟲、躲得過老鷹！', '“Cold-blooded” animals are really <b>ectotherms</b>: they warm up in the sun and cool down in the shade. Spend a day as a desert lizard and keep your body just right to catch bugs and escape the hawk!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="day" aria-selected="${tab === 'day'}"><span class="n">1</span><span class="t">🦎 ${T('蜥蜴的一天', 'A lizard’s day')}<small>${T('曬太陽、躲陰影、抓蟲', 'Bask, shade, hunt')}</small></span></button>
          <button type="button" role="tab" data-tab="fam" aria-selected="${tab === 'fam'}"><span class="n">2</span><span class="t">🌳 ${T('家族大點名', 'Family roll call')}<small>${T('蛇、蜥蜴、龜、鱷魚、鳥', 'Snakes, lizards, turtles, crocs, birds')}</small></span></button>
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
          <h2>${T('爬行動物的三個生存神技', 'Three reptile survival skills')}</h2>
          <div class="steps">
            <article><div class="ico">☀️</div><h3>${T('曬太陽充電', 'Charging up in the sun')}</h3><p>${T('爬行動物是<b>外溫動物</b>，體溫主要靠外面的熱。早上曬太陽暖身，中午躲進陰影，在太陽和陰影之間走來走去，讓體溫剛剛好。不用一直「燒食物」保持體溫，所以<b>吃得比同樣大小的哺乳動物少很多</b>。', 'Reptiles are <b>ectotherms</b>: their body heat comes mainly from outside. They bask in the morning, hide in the shade at noon and shuttle between sun and shade to stay just right. They do not burn food to keep warm, so they <b>eat far less than a mammal of the same size</b>.')}</p></article>
            <article><div class="ico">🥚</div><h3>${T('鱗片和陸地上的蛋', 'Scales and eggs on land')}</h3><p>${T('乾乾的<b>鱗片</b>皮膚讓水分不容易流失；蛋裡有<b>羊膜</b>、外面有殼，不用生在水裡。很多爬行動物的蛋是<b>革質</b>的軟殼，要埋在溫溫、有一點濕的土裡。這些本領讓爬行動物離開水邊，住進沙漠。', 'Dry, <b>scaly</b> skin keeps water in, and an egg with an <b>amnion</b> inside and a shell outside does not need water. Many reptile eggs are soft and <b>leathery</b> and are buried in warm, slightly damp soil. These skills let reptiles leave the water’s edge and live in deserts.')}</p></article>
            <article><div class="ico">👅</div><h3>${T('超感官和溫情', 'Super senses and family love')}</h3><p>${T('蛇用<b>分叉的舌頭</b>同時聞左右兩邊，響尾蛇的<b>頰窩</b>能感覺熱（紅外線）。鱷魚媽媽會用嘴巴把寶寶送到水裡；澳洲的松果蜥會跟同一個伴侶在一起好多年。', 'Snakes smell left and right at once with a <b>forked tongue</b>, and a rattlesnake’s <b>pits</b> sense heat (infrared). Crocodile mothers carry their babies to the water in their mouths, and Australian shinglebacks stay with the same partner for years.')}</p></article>
          </div>
          <p class="more">${T('最早的爬行動物之一「林蜥」大約 3.12 億年前就出現了。現在的爬行動物有蜥蜴、蛇、龜鱉、鱷魚和紐西蘭的楔齒蜥；從演化來看，鳥是恐龍的後代，跟鱷魚最近。', 'Hylonomus, one of the earliest reptiles, lived about 312 million years ago. Living reptiles include lizards, snakes, turtles, crocodiles and New Zealand’s tuatara; in evolutionary terms birds are descendants of dinosaurs and closest to the crocodiles.')}</p>
          <p class="safety" role="note">⚠️ ${T('在野外看到蛇和蜥蜴，要<b>保持距離、不要用手抓</b>，很多蛇有毒；也不要把野生的爬行動物帶回家養。', 'If you see a snake or lizard in the wild, <b>keep your distance and never pick it up</b>: many snakes are venomous. Do not take wild reptiles home as pets.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：鱗片和革質卵、家族大點名、冷血動物的真相、蛇的立體嗅覺和頰窩，還有鱷魚媽媽和蜥蜴夫妻。', 'This experiment game goes with this episode of Science Good Listen: scales and leathery eggs, the reptile family roll call, the truth about “cold-blooded” animals, snakes’ stereo smell and heat pits, crocodile mothers and lizard couples.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a><a class="link-btn alt" href="${C.podcast.island}">🏝️ ${T('動物大觀園島', 'Animal island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); dayKey = ''; famKey = '';
    canvas.style.touchAction = tab === 'day' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return cg.camX + (e.clientX - r.left - cw / 2) / U; };
    canvas.onpointerdown = (e) => {
      if (tab === 'day') {
        if (cg.stage === 'ready') { startDay(); return; }
        if (cg.stage === 'play' && !cg.demo) { ac(); cg.cvX = toWorld(e); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else if (fam.step === 0 && fam.q < M.CARDS.length) {
        const r = canvas.getBoundingClientRect(), x = wx(e.clientX - r.left), y = wy(e.clientY - r.top);
        for (const [id, [lx, ly]] of Object.entries(LEAF)) if (Math.hypot(lx - x, ly - y) < 75) { pick(id); return; }
        if (Math.abs(x - BIN.x) < BIN.w / 2 + 10 && Math.abs(y - BIN.y) < BIN.h / 2 + 10) pick('amph');
      }
    };
    canvas.onpointermove = (e) => { if (cg.cvX !== null && cg.stage === 'play') cg.cvX = toWorld(e); };
    canvas.onpointerup = canvas.onpointercancel = () => { cg.cvX = null; };
    new ResizeObserver(() => { resize(); cg.camX = camTarget(); }).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const isKey = (e, list) => list.includes(e.key);
  const K_L = ['ArrowLeft', 'a', 'A'], K_R = ['ArrowRight', 'd', 'D'], K_DIG = ['ArrowDown', 's', 'S'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], [data-br], .links')) return;
    if (tab !== 'day') return;
    if (cg.stage === 'play' && !cg.demo) {
      if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
      if (isKey(e, K_L)) { cg.keys.l = true; e.preventDefault(); }
      else if (isKey(e, K_R)) { cg.keys.r = true; e.preventDefault(); }
      else if (isKey(e, K_DIG) || (e.key === ' ' && lvNow().nest)) { cg.keys.dig = true; e.preventDefault(); }
      else if ((e.key === ' ' || e.key === 't' || e.key === 'T') && !e.repeat) { tongue(); e.preventDefault(); }
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter' || isKey(e, K_R))) { startDay(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (isKey(e, K_L)) cg.keys.l = false;
    if (isKey(e, K_R)) cg.keys.r = false;
    if (isKey(e, K_DIG) || e.key === ' ') cg.keys.dig = false;
  });
  window.addEventListener('blur', () => { cg.keys = { l: false, r: false, dig: false }; cg.held = { l: false, r: false, dig: false }; cg.cvX = null; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      if (tab === 'day') { stepDay(dt); drawDay(); } else { stepFam(dt); drawFam(); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { cg.lv = unlockedLevel(); }
  resetDay();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__reptilesun = { cg, fam, M, startDay, retry, demo, tongue, selectLevel, setTab, pick, nextCard, resetFam, play(i) { if (i !== undefined) cg.lv = i; resetDay(); cg.auto = true; startDay(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
