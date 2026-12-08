'use strict';
// 翻車魚的深潛與曬太陽——按住往下潛吃水母、放開浮上海面側躺曬太陽回溫、讓海鳥啄寄生蟲、躲塑膠袋和流刺網、跨過赤道（深潛覓食），
// 再到身體大解密：舵鰭、大魚小魚誰先變冷、長大六千萬倍、真的假的。規則和數字來自 sunwarm-model.js。
(() => {
  const C = window.CONFIG, M = window.SunwarmModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'dive';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const KEY = 'kidsci-sunwarm';

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    snack: { ico: '🪼', name: ['第一口水母', 'Your first jellies'], short: ['水母', 'Jellies'] },
    deep: { ico: '🌊', name: ['冰冷的深海', 'The cold deep'], short: ['深海', 'Deep'] },
    clean: { ico: '🐦', name: ['海鳥清潔站', 'Seabird cleaners'], short: ['海鳥', 'Seabirds'] },
    trash: { ico: '🛍️', name: ['塑膠袋和流刺網', 'Bags and drift nets'], short: ['垃圾', 'Litter'] },
    trek: { ico: '🛰️', name: ['大挑戰：跨過赤道', 'Big challenge: cross the equator'], short: ['跨赤道', 'Equator'] },
  };
  const READY = {
    snack: ['你是一條小翻車魚！<b>按住「⬇ 往下潛」</b>游到深海，碰到<b>水母</b>就吃掉；<b>放開</b>就往上浮。深海很冷，<b>體溫</b>快碰到藍線，就浮到海面<b>曬太陽</b>！', 'You are a young ocean sunfish! <b>Hold “⬇ Dive”</b> to swim down and eat any <b>jelly</b> you touch; <b>let go</b> to float up. The deep is cold, so when your <b>body temperature</b> nears the blue line, float up and <b>sunbathe</b>!'],
    deep: ['你長大了，250 公斤！水母住在<b>很深很冷</b>的地方（6°C）。吃幾隻就要<b>浮上海面側躺曬太陽</b>，曬暖了再下去。大魚變冷比較慢喔！', 'You have grown to 250 kg! The jellies live <b>deep down where it is cold</b> (6 °C). After a few, <b>float up and lie on your side in the sun</b>, then dive again once you are warm. Bigger fish cool more slowly!'],
    clean: ['你身上長了<b>寄生蟲</b>，寄生蟲條滿了就輸。在海面<b>側躺曬太陽久一點</b>，<b>海鳥</b>就會飛來幫你啄掉！', 'You have <b>parasites</b>, and if the parasite bar fills up you lose. <b>Bask at the surface a little longer</b> and a <b>seabird</b> will fly down and peck them off!'],
    trash: ['海裡有人類的垃圾！<b>塑膠袋</b>很像水母，<b>不要吃</b>；看到<b>⚠️ 流刺網</b>，先曬暖，再<b>按住往下潛</b>，從網子下面游過去。', 'There is human litter in the sea! <b>Plastic bags</b> look like jellies, so <b>do not eat them</b>. When you see a <b>⚠️ drift net</b>, warm up first, then <b>hold Dive</b> and swim under it.'],
    trek: ['真實事件！2020 年在台灣東部外海，一條翻車魚背著<b>衛星標識器</b>游了 240 天，<b>跨過赤道</b>到南太平洋。每吃一隻水母，就有力氣再游一段。越接近赤道，表層的水越暖！', 'A real event! In 2020 a sunfish tagged off eastern Taiwan swam for 240 days with a <b>satellite tag</b> and <b>crossed the equator</b> to the South Pacific. Each jelly gives you the energy to swim the next stretch. The closer to the equator, the warmer the surface water!'],
  };
  const FAIL = {
    cold: ['<b>好冷，游不動了！</b>體溫掉到紅線下面，肌肉變慢，只好慢慢漂上去。', '<b>Too cold to swim!</b> Your body temperature fell below the red line, your muscles slowed down and you drift slowly upwards.'],
    hungry: ['<b>時間到，肚子還好餓！</b>水母大部分是水，熱量很低，翻車魚要吃好多好多隻。', '<b>Time is up and you are still hungry!</b> Jellies are mostly water with very little energy, so a sunfish has to eat lots and lots of them.'],
    para: ['<b>寄生蟲太多了！</b>翻車魚身上找得到 50 多種寄生蟲。', '<b>Too many parasites!</b> More than 50 kinds of parasites have been found on sunfish.'],
    bag: ['<b>吃到塑膠袋了！</b>在水裡，塑膠袋看起來好像水母，會塞住肚子。', '<b>You swallowed a plastic bag!</b> In the water a bag looks just like a jelly, and it can block a stomach.'],
    net: ['<b>被流刺網纏住了！</b>翻車魚常常被漁網意外捕到（混獲），這是牠們變少的大原因。（還好遊戲裡漁夫把你放回海裡了！）', '<b>Tangled in a drift net!</b> Sunfish are often caught by accident in fishing nets (bycatch), a big reason they are becoming rarer. (Luckily, in the game the fisher lets you go!)'],
  };
  const FIX = {
    cold: ['改進：體溫碰到<b>藍線</b>就<b>放開按鈕</b>浮上去，在海面<b>側躺曬太陽</b>，暖了再潛。越深越冷，太冷的時候連往上游都會變慢！', 'Fix: when your temperature touches the <b>blue line</b>, <b>let go</b> and float up to <b>sunbathe on your side</b>, then dive again. Deeper is colder, and when you are too cold even swimming up gets slow!'],
    hungry: ['改進：<b>曬暖了就馬上往下潛</b>，看準水母的深度，在牠前面上上下下對準。', 'Fix: <b>dive as soon as you are warm</b>, and line up with each jelly’s depth before you reach it.'],
    para: ['改進：寄生蟲條快滿時，浮上海面<b>側躺久一點</b>，等<b>海鳥</b>飛來啄乾淨。', 'Fix: when the parasite bar is nearly full, float up and <b>bask a little longer</b> until a <b>seabird</b> pecks you clean.'],
    bag: ['改進：塑膠袋<b>白白的、有提把</b>；水母<b>粉紅色、會發光、有觸手</b>。看到袋子，就在它上面或下面等它過去。', 'Fix: bags are <b>white with handles</b>; jellies are <b>pink, glowing and have tentacles</b>. When you see a bag, wait above or below it until it has passed.'],
    net: ['改進：看到<b>⚠️ 流刺網</b>，先曬暖身體，再<b>按住往下潛</b>，從網子下面游過去，過了網子才上來。', 'Fix: when you see a <b>⚠️ drift net</b>, warm up first, then <b>hold Dive</b> and swim underneath. Come up only after the net.'],
  };
  const CLEAR = {
    snack: ['<b>吃飽了！</b>水母住在比較深、比較冷的水裡，翻車魚就這樣<b>一下潛、一下浮</b>。', '<b>Full!</b> Jellies live in deeper, colder water, so a sunfish keeps <b>diving down and floating up</b>.'],
    deep: ['<b>深海吃飽、海面回暖！</b>科學家在翻車魚身上裝了相機和溫度計：牠潛到冷水抓<b>管水母</b>，再回到溫暖的表層讓體溫回來。', '<b>Fed in the deep, warmed at the top!</b> Scientists put cameras and thermometers on sunfish: they dive into cold water to catch <b>siphonophores</b>, then return to the warm surface to warm up again.'],
    clean: ['<b>乾乾淨淨！</b>翻車魚躺在海面時，海鳥（像信天翁）會來啄牠身上的寄生蟲；在海藻林附近，還有小魚幫忙清潔。', '<b>Squeaky clean!</b> When sunfish lie at the surface, seabirds such as albatrosses peck off their parasites; near kelp forests, small fish help clean them too.'],
    trash: ['<b>安全通過！</b>翻車魚被列為<b>易危物種</b>，常被漁網意外捕到，也可能誤吃塑膠袋。少用塑膠袋，就是在幫翻車魚！', '<b>Safely through!</b> Ocean sunfish are listed as <b>Vulnerable</b>: they are often caught by accident in nets and may swallow plastic bags. Using fewer plastic bags helps sunfish!'],
    trek: ['<b>你跨過赤道了！</b>水試所和夏威夷大學用衛星標識器，記錄到一條翻車魚 240 天游了大約 7,000 公里（直線距離 6,952 公里），從台灣東部外海穿過赤道到南太平洋。', '<b>You crossed the equator!</b> Using a satellite tag, Taiwan’s Fisheries Research Institute and the University of Hawaii recorded a sunfish swimming about 7,000 km in 240 days (6,952 km in a straight line), from eastern Taiwan across the equator to the South Pacific.'],
  };
  const REC = {
    study: { ico: '🌡️', name: ['深潛回溫', 'Dive and rewarm'], text: ['日本的科學家在翻車魚身上裝加速度計和相機，拍到牠在 50–200 公尺深、低於 12°C 的冷水裡抓管水母，再浮到溫暖的表層讓體溫回來。', 'Japanese scientists fitted sunfish with accelerometers and cameras. The fish caught siphonophores 50–200 m down in water below 12 °C, then rose to the warm surface to warm up again.'], how: ['失敗一次', 'Fail once'], date: ['2015', '2015'] },
    bird: { ico: '🐦', name: ['海鳥清潔員', 'Seabird cleaners'], text: ['有人拍到一群躺在海面的翻車魚，讓信天翁一隻一隻啄掉身上的寄生蟲。海鳥吃到點心，翻車魚變乾淨！', 'A group of sunfish lying at the surface was photographed letting albatrosses peck off their parasites one by one. The birds get a snack and the sunfish get clean!'], how: ['過第 3 關', 'Clear level 3'], date: ['信天翁', 'Albatross'] },
    trek: { ico: '🛰️', name: ['跨過赤道', 'Across the equator'], text: ['2020 年 1 月在台灣東部外海放流、9 月標識器脫落：240 天、直線距離 6,952 公里，第一次記錄到花紋翻車魨從台灣游過赤道到南半球。', 'Tagged off eastern Taiwan in January 2020, tag released in September: 240 days and 6,952 km in a straight line, the first record of this sunfish swimming from Taiwan across the equator to the southern hemisphere.'], how: ['過第 5 關', 'Clear level 5'], date: ['2020', '2020'] },
    giant: { ico: '⚖️', name: ['最重的硬骨魚', 'Heaviest bony fish'], text: ['2021 年 12 月在葡萄牙亞速爾群島發現的一條大頭翻車魚（拉氏翻車魨），重 2,744 公斤、長 3.25 公尺，是有紀錄以來最重的硬骨魚。', 'A bump-head sunfish found in the Azores, Portugal, in December 2021 weighed 2,744 kg and was 3.25 m long: the heaviest bony fish ever recorded.'], how: ['長到紀錄那麼大（第 2 分頁）', 'Grow to record size (tab 2)'], date: ['2021', '2021'] },
    hood: { ico: '🎭', name: ['蒙面翻車魚', 'Hoodwinker'], text: ['2017 年科學家發表新種「蒙面翻車魚」Mola tecta。牠一直「躲在大家眼前」，被當成別的翻車魚；tecta 的意思就是「躲起來的」。', 'In 2017 scientists described a new species, the hoodwinker sunfish, Mola tecta. It had been “hiding in plain sight”, mistaken for other sunfish; tecta means “hidden”.'], how: ['答完真的假的（第 2 分頁）', 'Finish true or false (tab 2)'], date: ['2017', '2017'] },
  };
  // 身體大解密
  const PART_TEXT = {
    clavus: { name: ['舵鰭', 'Clavus'], at: [-1.08, 0.12], text: ['翻車魚<b>沒有真正的尾鰭</b>！後面這一圈波浪邊叫<b>舵鰭</b>，是背鰭和臀鰭的一部分長在一起變成的，像船舵一樣控制方向。', 'A sunfish has <b>no real tail fin</b>! This wavy frill at the back is the <b>clavus</b>, made from parts of the dorsal and anal fins grown together. It steers like a rudder.'] },
    dorsal: { name: ['背鰭', 'Dorsal fin'], at: [-0.42, -1.72], text: ['高高的<b>背鰭</b>和下面的臀鰭<b>一起拍</b>，像一對直立的翅膀，把身體往前推。', 'The tall <b>dorsal fin</b> beats <b>together</b> with the anal fin below, like a pair of upright wings pushing the body forwards.'] },
    anal: { name: ['臀鰭', 'Anal fin'], at: [-0.42, 1.72], text: ['<b>臀鰭</b>和背鰭長得幾乎一樣，兩片一起拍。企鵝也是這樣拍一對翅膀游泳！', 'The <b>anal fin</b> is almost the same shape as the dorsal fin, and the two beat together. Penguins swim by beating a pair of flippers like this too!'] },
    organs: { name: ['內臟', 'Organs'], at: [0.42, 0.32], text: ['重要的<b>內臟都擠在身體前半部</b>。後半身被咬掉一塊，常常還能活下去。', 'The important <b>organs are packed into the front half</b>. A sunfish bitten on its back half can often survive.'] },
    skin: { name: ['厚厚的皮', 'Thick skin'], at: [-0.2, -0.62], text: ['皮下有一層<b>又厚又有彈性的膠質組織</b>，像盔甲一樣擋咬傷，也讓身體在水裡不沉也不浮。', 'Under the skin is a <b>thick, rubbery jelly-like layer</b> that works like armour against bites and keeps the fish from sinking or floating.'] },
  };
  const PART_ORDER = ['clavus', 'dorsal', 'organs', 'anal', 'skin'];   // 問的順序
  const MARK_ORDER = ['dorsal', 'skin', 'organs', 'clavus', 'anal'];   // 畫面上的編號 1–5
  const GROW_TEXT = {
    hatch: ['剛孵出來：大約 <b>2.5 毫米</b>，像一粒沙子！翻車魚媽媽一次可以產下大約 <b>3 億顆卵</b>。', 'Just hatched: about <b>2.5 mm</b>, like a grain of sand! A mother sunfish can release about <b>300 million eggs</b> at once.'],
    spiky: ['小時候身上長滿<b>刺</b>，看起來像小河豚。翻車魚和河豚是親戚！', 'Baby sunfish are covered in <b>spines</b> and look like tiny pufferfish. Sunfish and pufferfish are relatives!'],
    clavus: ['刺慢慢不見了，身體後面長出<b>舵鰭</b>，越來越像翻車魚。', 'The spines disappear and a <b>clavus</b> grows at the back. It looks more and more like a sunfish.'],
    kid: ['60 公分，跟小朋友的手臂差不多長。', '60 cm, about as long as a child’s arm.'],
    adult: ['<b>1.8 公尺</b>：常見的成年翻車魚差不多這麼長，比大人還高！', '<b>1.8 m</b>: about the size of a typical adult sunfish, longer than a grown-up is tall!'],
    record: ['<b>3.25 公尺、2,744 公斤！</b>最重的硬骨魚紀錄。從一粒沙長到這麼大，體重變成好幾千萬倍！', '<b>3.25 m and 2,744 kg!</b> The heaviest bony fish on record. From a grain of sand to this, its weight grew tens of millions of times!'],
  };
  const REFS = [   // 長大時旁邊比大小的東西（長度，公尺）
    { len: 0.002, ico: '⏺', name: ['沙粒', 'sand grain'] }, { len: 0.012, ico: '🐜', name: ['螞蟻', 'ant'] }, { len: 0.05, ico: '🍓', name: ['草莓', 'strawberry'] },
    { len: 0.45, ico: '🐈', name: ['貓', 'cat'] }, { len: 1.2, ico: '🧒', name: ['小朋友', 'child'] }, { len: 1.75, ico: '🧍', name: ['大人', 'grown-up'] }, { len: 3.6, ico: '🚗', name: ['小汽車', 'small car'] },
  ];
  const QUIZ_TEXT = {
    eggs: { ico: '🥚', q: ['翻車魚媽媽一次可以產下大約 3 億顆卵。', 'A mother sunfish can release about 300 million eggs at once.'], why: ['<b>真的！</b>是脊椎動物裡產卵最多的。不過大部分的卵和小魚都活不到長大。', '<b>True!</b> That is more than any other animal with a backbone. But most eggs and babies never grow up.'] },
    tail: { ico: '🐟', q: ['翻車魚靠大大的尾鰭左右擺動前進。', 'A sunfish swims by swinging a big tail fin.'], why: ['<b>假的！</b>牠沒有真正的尾鰭，是背鰭和臀鰭一起拍，再用舵鰭控制方向。', '<b>False!</b> It has no real tail fin. It beats its dorsal and anal fins together and steers with its clavus.'] },
    bite: { ico: '🦈', q: ['翻車魚只要被咬掉一塊肉，就一定活不了。', 'If a sunfish loses a bite of flesh, it will always die.'], why: ['<b>假的！</b>內臟集中在前半部，皮下又有厚厚的膠質組織，有些翻車魚被咬掉一塊還活得好好的。', '<b>False!</b> Its organs are packed at the front and it has a thick jelly-like layer under the skin, so some sunfish live on after losing a chunk.'] },
    bag: { ico: '🛍️', q: ['在水裡，塑膠袋看起來很像水母，翻車魚可能會誤吃。', 'In the water a plastic bag looks like a jelly, so a sunfish might swallow one.'], why: ['<b>真的！</b>所以少用塑膠袋、不亂丟垃圾，就是在保護翻車魚和海龜。', '<b>True!</b> So using fewer plastic bags and never littering protects sunfish and sea turtles.'] },
    hood: { ico: '🎭', q: ['2017 年，科學家發表了一種新的翻車魚：蒙面翻車魚。', 'In 2017 scientists described a new kind of sunfish: the hoodwinker.'], why: ['<b>真的！</b>牠一直「躲在大家眼前」，被當成別種翻車魚，學名 Mola tecta 的意思就是「躲起來的」。', '<b>True!</b> It had been “hiding in plain sight”, mistaken for other sunfish. Its name, Mola tecta, means “hidden”.'] },
  };
  const STATIONS = [
    { id: 'parts', ico: '🔍', name: ['身體解密', 'Body parts'] },
    { id: 'cmp', ico: '🌡️', name: ['大魚小魚', 'Big vs small'] },
    { id: 'grow', ico: '📏', name: ['長大長大', 'Grow up'] },
    { id: 'quiz', ico: '❓', name: ['真的假的', 'True or false'] },
  ];

  // ---------- 狀態 ----------
  let records = load(`${KEY}-records`, []); if (!Array.isArray(records)) records = []; records = records.filter((k) => REC[k]);
  let best = load(`${KEY}-stars`, {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let body = load(`${KEY}-body`, {}); if (typeof body !== 'object' || !body || Array.isArray(body)) body = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const DT = 1 / 120;
  const g = { lv: 0, s: M.start(0), stage: 'ready', held: { btn: false, cv: false, key: false }, demo: false, auto: false, acc: 0, endT: 0, slow: 0, flash: 0, stars: 0, newBest: false, tries: 1, fails: 0, showRec: null, fresh: null, seen: {}, result: null, autoWon: {} };
  const bd = { st: 'parts', q: 0, found: [], wrong: null, cmpPick: null, cmpRun: false, cmpT: 0, cmpDone: false, cmpQ2: null, grow: 0, growing: false, growSeen: [], quizQ: 0, quizPick: null, quizRight: [], lastTap: null };
  if (Array.isArray(body.found)) bd.found = body.found.filter((p) => PART_TEXT[p]);
  if (body.grow) { bd.grow = 1; bd.growSeen = M.GROW.map((m) => m.id); }
  if (Array.isArray(body.quiz)) bd.quizRight = body.quiz.filter((q) => QUIZ_TEXT[q]);
  bd.q = bd.found.length;
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const lvNow = () => M.level(g.lv);
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); g.fresh = id; save(`${KEY}-records`, records);
    return true;
  }
  const saveBody = () => save(`${KEY}-body`, { found: bd.found, grow: bd.grow >= 1, quiz: bd.quizRight, cmp: !!body.cmp, parts: !!body.parts });

  // ---------- 聲音（可以關）：泡泡、水花、咬一口、海鳥叫 ----------
  const audio = { on: true, ctx: null, out: null, noise: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor();
        comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.3;
        audio.out = a.createGain(); audio.out.gain.value = 0.62;
        audio.out.connect(comp).connect(a.destination);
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
    const o = a.createOscillator(), gn = a.createGain(), t = a.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(gain, t + 0.012); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(type, f0, f1, dur, gain, delay = 0, q = 0.7) {
    const a = ac(); if (!a || !audio.noise) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), gn = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(gain, t + 0.015); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(gn).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.16) => tone('sine', freq, freq * 0.35, 0.2, gain);
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  const bubble = () => tone('sine', rnd(500, 800), rnd(1100, 1500), 0.09, 0.05);
  const chomp = () => { burst('bandpass', 900, 300, 0.12, 0.25, 0, 2); tone('square', 220, 120, 0.08, 0.05, 0.02); setTimeout(() => pop(990, 0.07), 90); };
  const splash = (k = 1) => burst('highpass', 2400, 600, 0.5 * k, 0.18 * k, 0, 0.6);
  const gull = () => { tone('sawtooth', 1500, 1100, 0.16, 0.035); tone('sawtooth', 1600, 1150, 0.18, 0.03, 0.2); };
  const buzz = (ms = 70) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 420;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function text(str, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(6,18,34,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    const w = ctx.measureText(str).width;
    let px = x;
    if (align === 'center') px = clamp(x, w / 2 + 6, Math.max(w / 2 + 6, cw - w / 2 - 6));
    else if (align === 'left') px = clamp(x, 6, Math.max(6, cw - w - 6));
    else px = clamp(x, w + 6, cw - 6);
    if (outline) { ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(str, px, y); }
    ctx.fillStyle = color; ctx.fillText(str, px, y);
    return w;
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  /** 飄出來的字：一樣的字合併，不一樣的字往下錯開。 */
  function floatText(str, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span');
    el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(x, 100, cw - 100)}px`; el.style.top = `${clamp(y, 80, ch - 50) + live.length * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子（畫面座標） ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'bubble') { p.vy -= 40 * dt; p.vx += Math.sin(time * 6 + p.rot) * 20 * dt; }
      else if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'drop' || p.kind === 'bug') p.vy += 420 * dt;
      else if (p.kind === 'spark' || p.kind === 'bit') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      ctx.globalAlpha = Math.min(1, a * 2);
      if (p.kind === 'bubble') { ctx.strokeStyle = 'rgba(210,245,255,.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'drop') { ctx.fillStyle = '#d6f6ff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'bug') { ctx.fillStyle = '#c9722e'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.7, p.rot, 0, 7); ctx.fill(); }
      else if (p.kind === 'bit') { ctx.fillStyle = p.col || '#ffb6e1'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'ice') { ctx.strokeStyle = '#dff4ff'; ctx.lineWidth = 1.5; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-p.r, 0); ctx.lineTo(p.r, 0); ctx.stroke(); } ctx.restore(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(140, 420); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 24; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.8)); }
  }

  // ---------- 海的樣子 ----------
  let SY = 90, DS = 1, FX = 100, U = 100;   // 海面在哪、每公尺幾點、魚在畫面的 x、每一格幾點
  function layout() {
    SY = clamp(ch * 0.24, tab === 'dive' && lvNow().para ? 120 : 98, 160);   // 海面要在左上角的計量框下面，曬太陽的魚和海鳥才不會被擋住
    DS = (ch - SY - (tab === 'dive' && lvNow().route ? 78 : 44)) / M.MAXD;
    FX = cw * (narrow ? 0.27 : 0.3);
    U = clamp(cw / 6.2, 60, 150);
  }
  const dy = (d) => SY + d * DS;
  const wxs = (x) => FX + (x - g.s.x) * U;
  const SIZEK = [0.72, 0.84, 0.94, 1, 1.08];
  const fishR = () => clamp(ch * 0.058, 15, 28) * SIZEK[g.lv];
  /** 水溫對應的顏色：暖的是藍綠色、冷的是深藍色。 */
  function waterColor(t, k = 1) {
    const f = clamp((t - 4) / 25, 0, 1);
    const r = Math.round(mix(5, 34, f) * k), gg = Math.round(mix(22, 150, f) * k), b = Math.round(mix(58, 172, f) * k);
    return `rgb(${r},${gg},${b})`;
  }
  /** 體溫的顏色：暖紅、冷藍。 */
  const tempColor = (t) => (t < M.FAIL + 0.6 ? '#ff6b5a' : t < M.WARN ? '#7fb8ff' : t < M.OK ? '#9fe3e9' : '#ffc46b');
  function drawSky(sunUp = 1) {
    const gr = ctx.createLinearGradient(0, 0, 0, SY);
    gr.addColorStop(0, '#5fb6e6'); gr.addColorStop(1, '#bfe6f5');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, cw, SY + 2);
    // 太陽
    const sx = cw * 0.64, sy = SY * 0.42;
    ctx.globalAlpha = 0.35 * sunUp; ctx.fillStyle = '#fff6c8';
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28 + time * 0.15; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.arc(sx, sy, SY * 0.55, a, a + 0.18); ctx.fill(); }
    ctx.globalAlpha = 1;
    const sr = clamp(SY * 0.2, 12, 24);
    const sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr * 1.8);
    sg.addColorStop(0, '#fffbe0'); sg.addColorStop(0.5, '#ffe27a'); sg.addColorStop(1, 'rgba(255,226,122,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, sr * 1.8, 0, 7); ctx.fill();
    // 雲
    for (const [k, w] of [[0.12, 60], [0.85, 70], [0.45, 48]]) {
      const x = ((k * cw - (tab === 'dive' ? g.s.x * 14 : 0) + time * 6) % (cw + 120) + cw + 120) % (cw + 120) - 60;
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      for (const [ddx, ddy, kk] of [[0, 0, 1], [-0.45, 0.1, 0.7], [0.5, 0.08, 0.75], [0.15, -0.18, 0.6]]) { ctx.beginPath(); ctx.ellipse(x + ddx * w, SY * 0.3 + ddy * w * 0.4 + k * 14, w * 0.5 * kk, w * 0.2 * kk, 0, 0, 7); ctx.fill(); }
    }
  }
  function drawWater(tsurf, tdeep, fn) {
    const step = 6;
    for (let y = SY; y < ch; y += step) {
      const d = (y - SY) / DS;
      ctx.fillStyle = waterColor(fn ? fn(d) : (d <= M.MIX ? tsurf : d >= M.DEEP ? tdeep : mix(tsurf, tdeep, (d - M.MIX) / (M.DEEP - M.MIX))));
      ctx.fillRect(0, y, cw, step + 1);
    }
    // 陽光照進水裡
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const x0 = ((i * 0.19 + 0.05) * cw - (tab === 'dive' ? g.s.x * 30 : 0)) % (cw + 200);
      const xx = (x0 + cw + 200) % (cw + 200) - 100, w = 30 + 18 * Math.sin(time * 0.7 + i);
      const gr = ctx.createLinearGradient(0, SY, 0, SY + (ch - SY) * 0.55);
      gr.addColorStop(0, 'rgba(180,240,255,.12)'); gr.addColorStop(1, 'rgba(180,240,255,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(xx, SY); ctx.lineTo(xx + w, SY); ctx.lineTo(xx + w * 2.4 + 40, SY + (ch - SY) * 0.55); ctx.lineTo(xx + 40, SY + (ch - SY) * 0.55); ctx.fill();
    }
    ctx.restore();
  }
  function drawWaves(front = true) {
    ctx.strokeStyle = front ? 'rgba(235,252,255,.85)' : 'rgba(235,252,255,.35)'; ctx.lineWidth = front ? 2.5 : 1.5;
    ctx.beginPath();
    const off = tab === 'dive' ? g.s.x * U * 0.5 : time * 30;
    for (let x = 0; x <= cw; x += 8) ctx.lineTo(x, SY + Math.sin((x + off) * 0.045 + time * 2.2) * 2.2 + (front ? 0 : 3));
    ctx.stroke();
  }

  // ---------- 翻車魚 ----------
  /** 翻車魚（側面，面向右）。o：cold 0–1（變藍）、bask 0–1（側躺）、flap 拍鰭的相位、pitch 頭朝下的角度、para 寄生蟲 0–100、hide 部位高亮。 */
  function drawFish(x, y, R, o = {}) {
    const cold = o.cold || 0, bask = o.bask || 0, flap = Math.sin(o.flap ?? time * 3.4);
    ctx.save(); ctx.translate(x, y);
    if (o.shiver) ctx.translate(rnd(-1.5, 1.5), rnd(-1, 1));
    ctx.rotate((o.pitch || 0) * (1 - bask) + (o.spin || 0) - bask * 0.12);
    ctx.scale(o.flip ? -1 : 1, 1 - bask * 0.4);
    const base = [mix(160, 120, cold), mix(178, 170, cold), mix(192, 235, cold)];
    const skin = `rgb(${base.map(Math.round).join(',')})`;
    const dark = `rgb(${base.map((v) => Math.round(v * 0.68)).join(',')})`;
    // 背鰭和臀鰭（一起拍）
    const fx = flap * R * 0.32;
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.moveTo(-R * 0.15, -R * 0.82); ctx.quadraticCurveTo(-R * 0.2 + fx, -R * 1.7, -R * 0.42 + fx, -R * 2.05); ctx.quadraticCurveTo(-R * 0.62 + fx * 0.6, -R * 1.3, -R * 0.72, -R * 0.62); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-R * 0.15, R * 0.82); ctx.quadraticCurveTo(-R * 0.2 + fx, R * 1.7, -R * 0.42 + fx, R * 2.05); ctx.quadraticCurveTo(-R * 0.62 + fx * 0.6, R * 1.3, -R * 0.72, R * 0.62); ctx.fill();
    // 舵鰭（波浪邊）
    ctx.fillStyle = `rgb(${base.map((v) => Math.round(v * 0.85)).join(',')})`;
    ctx.beginPath(); ctx.moveTo(-R * 0.8, -R * 0.72);
    for (let k = 0; k <= 8; k++) { const a = -0.72 + (1.44 * k) / 8; ctx.quadraticCurveTo(-R * (1.2 + 0.06 * Math.sin(time * 4 + k)), R * (a - 0.09), -R * (k % 2 ? 1.06 : 1.14), R * a); }
    ctx.lineTo(-R * 0.8, R * 0.72); ctx.fill();
    // 身體
    const bg = ctx.createLinearGradient(0, -R, 0, R);
    bg.addColorStop(0, dark); bg.addColorStop(0.45, skin); bg.addColorStop(1, `rgb(${base.map((v) => Math.round(Math.min(255, v * 1.12))).join(',')})`);
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.ellipse(0, 0, R * 0.98, R * 0.92, 0, 0, 7); ctx.fill();
    ctx.fillRect(-R * 0.9, -R * 0.66, R * 0.3, R * 1.32);
    // 花紋
    ctx.globalAlpha = 0.18; ctx.fillStyle = '#ffffff';
    for (const [a, b, r] of [[0.1, -0.3, 0.12], [-0.3, 0.2, 0.1], [0.35, 0.45, 0.08], [-0.5, -0.4, 0.09]]) { ctx.beginPath(); ctx.arc(a * R, b * R, r * R, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    // 胸鰭、眼睛、嘴巴
    ctx.fillStyle = dark; ctx.beginPath(); ctx.ellipse(R * 0.18, R * 0.08, R * 0.1, R * 0.2, 0.3 + flap * 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(R * 0.52, -R * 0.22, R * 0.15, 0, 7); ctx.fill();
    ctx.fillStyle = '#0b1b2a'; ctx.beginPath(); ctx.arc(R * 0.56, -R * 0.21, R * 0.08, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(R * 0.58, -R * 0.24, R * 0.03, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a2b3a'; ctx.beginPath(); ctx.ellipse(R * 0.97, R * 0.08, R * 0.06, R * (o.mouth ? 0.11 : 0.05), 0, 0, 7); ctx.fill();
    if (o.happy) { ctx.strokeStyle = '#0b1b2a'; ctx.lineWidth = Math.max(1.5, R * 0.06); ctx.beginPath(); ctx.arc(R * 0.56, -R * 0.18, R * 0.09, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    if (cold > 0.3) { ctx.fillStyle = `rgba(230,245,255,${(cold - 0.3) * 0.7})`; for (const [a, b] of [[0.2, -0.6], [-0.4, 0.5], [0.6, 0.4], [-0.6, -0.2]]) { ctx.beginPath(); ctx.arc(a * R, b * R, R * 0.07, 0, 7); ctx.fill(); } }
    // 寄生蟲
    const nb = Math.round((o.para || 0) / 8);
    for (let k = 0; k < nb; k++) { const a = k * 2.399, rr = Math.sqrt((k + 0.5) / 13) * R * 0.8; ctx.fillStyle = k % 2 ? '#c9722e' : '#a85a26'; ctx.beginPath(); ctx.ellipse(Math.cos(a) * rr - R * 0.1, Math.sin(a) * rr, R * 0.07, R * 0.045, a, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  /** 海鳥：fly 0（停著）–1（飛），peck 啄的動作。 */
  function drawBird(x, y, s, fly = 1, peck = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const w = fly ? Math.sin(time * 10) * 0.8 : 0.15;
    ctx.fillStyle = '#f4f7fa'; ctx.beginPath(); ctx.ellipse(0, 0, 11, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7d8b99';
    ctx.beginPath(); ctx.moveTo(-3, -2); ctx.quadraticCurveTo(-10, -12 - w * 8, -20, -6 - w * 12); ctx.quadraticCurveTo(-10, -4, -1, 0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(3, -2); ctx.quadraticCurveTo(8, -12 - w * 8, 18, -7 - w * 12); ctx.quadraticCurveTo(9, -4, 2, 0); ctx.fill();
    ctx.fillStyle = '#f4f7fa'; ctx.beginPath(); ctx.arc(10, -4 + peck * 5, 5, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffb020'; ctx.beginPath(); ctx.moveTo(14, -4 + peck * 6); ctx.lineTo(21, -2 + peck * 9); ctx.lineTo(14, -1 + peck * 6); ctx.fill();
    ctx.fillStyle = '#16202b'; ctx.beginPath(); ctx.arc(11.5, -5.5 + peck * 5, 1.2, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawJelly(x, y, r, k) {
    const bob = Math.sin(time * 2.2 + k) * 0.12;
    const gl = ctx.createRadialGradient(x, y, 1, x, y, r * 2.2);
    gl.addColorStop(0, 'rgba(255,140,220,.35)'); gl.addColorStop(1, 'rgba(255,140,220,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,190,235,.85)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) { const tx = x - r * 0.6 + i * r * 0.4; ctx.beginPath(); ctx.moveTo(tx, y); for (let s = 1; s <= 4; s++) ctx.lineTo(tx + Math.sin(time * 3 + i + s) * r * 0.25, y + s * r * 0.45); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,150,215,.9)';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * (0.75 + bob), 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,235,250,.8)'; ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.4, r * 0.25, r * 0.15, -0.4, 0, 7); ctx.fill();
  }
  function drawBag(x, y, r, k) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(time * 1.6 + k) * 0.25);
    ctx.fillStyle = 'rgba(240,244,248,.78)'; ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-r * 0.8, -r * 0.6); ctx.lineTo(r * 0.8, -r * 0.6); ctx.lineTo(r * 0.95, r * 0.9); ctx.quadraticCurveTo(0, r * 1.15, -r * 0.95, r * 0.9); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(-r * 0.42, -r * 0.6, r * 0.3, Math.PI, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(r * 0.42, -r * 0.6, r * 0.3, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = 'rgba(160,175,190,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-r * 0.3, -r * 0.3); ctx.lineTo(-r * 0.1, r * 0.6); ctx.moveTo(r * 0.35, -r * 0.2); ctx.lineTo(r * 0.2, r * 0.7); ctx.stroke();
    ctx.restore();
  }
  function drawNet(n) {
    const x0 = wxs(n.x0), x1 = wxs(n.x1), y1 = dy(M.NET_D);
    if (x1 < -20 || x0 > cw + 20) return;
    ctx.fillStyle = 'rgba(255,90,60,.10)'; ctx.fillRect(x0, SY, x1 - x0, y1 - SY);
    ctx.strokeStyle = 'rgba(235,225,200,.55)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 10) { ctx.moveTo(x, SY); ctx.lineTo(x + Math.sin(time + x) * 2, y1); }
    for (let y = SY; y <= y1; y += 10) { ctx.moveTo(x0, y); ctx.lineTo(x1, y); }
    ctx.stroke();
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.fillStyle = '#ff7a2f';
    for (let x = x0; x <= x1; x += 24) { ctx.beginPath(); ctx.arc(x, SY - 1 + Math.sin(time * 2 + x) * 1.5, 4, 0, 7); ctx.fill(); }
    if (x0 > -40) text(T('⚠️ 流刺網', '⚠️ Drift net'), x0 + 4, SY - 12, { size: 12.5, color: '#ffe0b0', align: 'left' });
  }

  // ---------- 玩法一：深潛覓食 ----------
  function resetGame() {
    Object.assign(g, { s: M.start(g.lv), stage: 'ready', acc: 0, endT: 0, slow: 0, flash: 0, demo: false, auto: false, stars: 0, newBest: false, result: null, seen: {} });
    g.held = { btn: false, cv: false, key: false };
    parts.length = 0;
  }
  function selectLevel(i) {
    if (!M.LEVELS[i] || g.stage === 'swim') return;
    if (i > unlockedLevel() && !g.autoWon[i]) return;
    ac(); g.lv = i; g.tries = 1; g.showRec = null; resetGame(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startGame(demo = false) {
    if (g.stage === 'swim') return;
    ac(); if (g.stage !== 'ready') resetGame();
    g.demo = !!demo; g.stage = 'swim'; g.showRec = null; g.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); splash(0.6); renderPanel(); scrollToGame();
  }
  function retry() { if (g.stage === 'swim') return; g.tries++; resetGame(); startGame(); }
  function demo() { if (g.stage === 'swim') return; resetGame(); startGame(true); }
  const fishY = () => dy(g.s.d) - (g.s.bask > 0 ? fishR() * 0.2 : 0);
  function finish(res) {
    const s = g.s; g.endT = 0;
    g.held = { btn: false, cv: false, key: false };
    g.result = res;
    if (res === 'win') {
      g.stage = 'win'; g.stars = M.stars(s, g.lv); g.slow = 1; g.flash = 0.5;
      confetti(FX, fishY()); ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1560, 0.1), 480); buzz([40, 30, 80]);
      floatText(T('吃飽了！', 'Full!'), FX + 60, fishY() - 40, true);
      if (!g.demo) {
        if (g.auto) g.autoWon[g.lv + 1] = true;
        else {
          g.newBest = g.stars > (best[g.lv] || 0);
          if (g.newBest) { best[g.lv] = g.stars; save(`${KEY}-stars`, best); }
        }
        if (!g.auto && lvNow().id === 'clean') unlock('bird');
        if (!g.auto && lvNow().id === 'trek') unlock('trek');
      }
    } else {
      g.stage = 'fail'; g.fails++; shake = 0.4;
      tone('sine', 600, 160, 0.6, 0.14); buzz([60, 40, 90]);
      if (res === 'cold') { for (let i = 0; i < 16; i++) puff(FX + rnd(-30, 30), fishY() + rnd(-30, 30), rnd(-20, 20), rnd(-40, 0), 'ice', rnd(3, 6), rnd(1, 2)); tone('triangle', 900, 300, 0.8, 0.06, 0.2); }
      if (res === 'bag' || res === 'net') burst('lowpass', 600, 120, 0.5, 0.3);
      if (res === 'hungry') { tone('sawtooth', 110, 70, 0.5, 0.08, 0.1); tone('sawtooth', 95, 60, 0.5, 0.08, 0.6); }
      floatText({ cold: T('🥶 好冷！', '🥶 So cold!'), hungry: T('😵 好餓…', '😵 So hungry…'), para: T('😖 好癢！', '😖 So itchy!'), bag: T('🛍️ 噗！是塑膠袋', '🛍️ Pfft! A bag'), net: T('🕸️ 被網住了', '🕸️ Caught in a net') }[res], FX + 70, fishY() - 30, true);
      if (!g.demo && !g.auto) unlock('study');
    }
    renderPanel();
  }
  function stepGame(dt) {
    stepParts(dt);
    if (g.stage === 'swim') {
      const inp = g.demo || g.auto ? M.autopilot(g.s, g.lv) : { dive: g.held.btn || g.held.cv || g.held.key };
      g.acc += dt;
      while (g.acc >= DT && g.stage === 'swim') {
        g.acc -= DT;
        const b = g.s;
        g.s = M.step(b, inp, DT, g.lv);
        const s = g.s, y = fishY(), R = fishR();
        if (s.eaten > b.eaten) {
          chomp(); buzz(25);
          for (let i = 0; i < 10; i++) puff(FX + R, y, rnd(-60, 80), rnd(-70, 70), 'bit', rnd(1.5, 3.5), rnd(0.4, 0.8));
          if (!g.seen.eat) floatText(T('🪼 吃到水母！', '🪼 Got a jelly!'), FX + 80, y - 30); else floatText(`+1 🪼 ${s.eaten}/${lvNow().goal}`, FX + 80, y - 30);
          g.seen.eat = true;
        }
        if (b.d > 0.5 && s.d <= 0.5) { splash(0.6); for (let i = 0; i < 10; i++) puff(FX + rnd(-20, 20), SY, rnd(-60, 60), rnd(-160, -60), 'drop', rnd(1.5, 3), 0.7); }
        if (b.d <= 0.5 && s.d > 0.5) { splash(0.4); for (let i = 0; i < 6; i++) puff(FX + rnd(-10, 10), SY + 6, rnd(-30, 30), rnd(-20, 20), 'bubble', rnd(2, 4), rnd(0.6, 1)); }
        if (s.bask >= M.BASK_ON && b.bask < M.BASK_ON) { pop(700, 0.07); floatText(T('☀️ 側躺曬太陽', '☀️ Sunbathing'), FX + 60, SY - 10); }
        if (s.pecks > b.pecks) { tone('square', 1800, 1300, 0.04, 0.04); for (let i = 0; i < 2; i++) puff(FX + rnd(-R, R * 0.5), y - R * 0.2, rnd(-50, 50), rnd(-160, -80), 'bug', rnd(2, 3), 0.7); if (!g.seen.peck) { gull(); floatText(T('🐦 海鳥來啄寄生蟲了！', '🐦 A seabird pecks the parasites!'), FX + 70, SY - 6); } g.seen.peck = true; }
        if (b.tb >= M.WARN && s.tb < M.WARN) { tone('triangle', 880, 660, 0.18, 0.08); tone('triangle', 880, 660, 0.18, 0.08, 0.22); floatText(T('🥶 好冷！快上去曬太陽', '🥶 Cold! Go up and sunbathe'), FX + 70, y - 30); }
        if (Math.random() < DT * 3 && s.d > 2) puff(FX + R * 0.9, y - R * 0.1, rnd(-10, 10), rnd(-20, -5), 'bubble', rnd(1.5, 3), rnd(0.8, 1.4));
        if (s.res) { finish(s.res); break; }
      }
      // 第一次看到塑膠袋、流刺網
      const W = M.WORLDS[g.lv];
      if (!g.seen.bag && W.bags.some((bb) => bb.x - g.s.x < 3 && bb.x > g.s.x)) { g.seen.bag = true; floatText(T('🛍️ 塑膠袋！不是水母，別吃', '🛍️ A bag! Not a jelly, do not eat'), cw * 0.62, SY + 30); }
      if (!g.seen.net && W.nets.some((n) => n.x0 - g.s.x < 3.5 && n.x1 > g.s.x)) { g.seen.net = true; floatText(T('⚠️ 流刺網！從下面游過去', '⚠️ Drift net! Swim underneath'), cw * 0.62, SY + 30); tone('triangle', 520, 520, 0.12, 0.06); tone('triangle', 520, 520, 0.12, 0.06, 0.18); }
    } else if (g.stage === 'fail' || g.stage === 'win') g.endT += dt;
    updateGame();
  }
  function drawGame() {
    const s = g.s, l = lvNow(), u = M.progress(s, g.lv), R = fishR();
    const ts = M.surfaceT(g.lv, u);
    drawSky();
    // 天上的海鳥
    if (l.para) { const bx = ((time * 40) % (cw + 80)) - 40; if (!(s.bask >= M.BIRD_ON && g.stage === 'swim')) drawBird(bx, SY * 0.55 + Math.sin(time) * 6, 0.8); }
    drawWater(ts, l.td);
    drawWaves(false);
    // 水溫標籤、深度
    text(`☀️ ${T('表層', 'Surface')} ${Math.round(ts)}°C`, 8, SY + 14, { size: 12, align: 'left', color: '#fff3c4' });
    text(`❄️ ${T('深海', 'Deep')} ${l.td}°C`, 8, ch - 14, { size: 12, align: 'left', color: '#bfe0ff' });
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    for (const d of [100, 200]) { const y = dy(d); ctx.fillRect(0, y, 8, 1); text(`${d} m`, 12, y, { size: 10.5, align: 'left', color: 'rgba(220,240,255,.7)', outline: null }); }
    // 網子、水母、塑膠袋
    const W = M.WORLDS[g.lv];
    for (const n of W.nets) drawNet(n);
    const jr = clamp(R * 0.5, 7, 12);
    W.jellies.forEach((j, k) => { const x = wxs(j.x); if (x < -30 || x > cw + 30 || s.got.includes(k)) return; drawJelly(x, dy(j.d) + Math.sin(time * 2 + k) * 3, jr, k); });
    W.bags.forEach((b, k) => { const x = wxs(b.x); if (x < -30 || x > cw + 30) return; drawBag(x, dy(b.d) + Math.sin(time * 1.4 + k) * 3, jr * 1.05, k); });
    // 翻車魚
    const bk = clamp(s.bask / M.BASK_ON, 0, 1) * (g.stage === 'fail' && g.result !== 'hungry' ? 0 : 1);
    const cold = clamp((M.OK + 1 - s.tb) / (M.OK + 1 - M.FAIL), 0, 1);
    let y = fishY(), spin = 0, x = FX;
    if (g.stage === 'win') { spin = Math.min(1, g.endT * 1.2) * Math.PI * 2; y -= Math.sin(Math.min(1, g.endT) * Math.PI) * 18; }
    if (g.stage === 'fail' && g.result === 'cold') y -= Math.min(40, g.endT * 10);
    if (g.stage === 'fail' && g.result === 'para') x += Math.sin(time * 30) * 3;
    const pitch = g.stage === 'swim' ? clamp(s.vy / 75, -1, 1) * 0.45 : 0;
    drawFish(x, y, R, { cold, bask: bk, pitch, para: s.para, spin, happy: g.stage === 'win', mouth: g.stage === 'swim' && s.lastEat >= 0 && time % 1 < 0.15, shiver: s.tb < M.WARN && g.stage === 'swim', flap: time * (3 + 2 * (g.stage === 'swim' ? M.speedOf(s.tb) : 0.5)) });
    if (g.stage === 'fail' && g.result === 'bag') drawBag(x + R * 1.05, y + R * 0.15, jr * 0.9, 0);
    if (g.stage === 'fail' && g.result === 'net') { ctx.strokeStyle = 'rgba(235,225,200,.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let k = -2; k <= 2; k++) { ctx.moveTo(x + k * R * 0.5, y - R * 1.4); ctx.lineTo(x + k * R * 0.5 + R * 0.3, y + R * 1.4); ctx.moveTo(x - R * 1.3, y + k * R * 0.5); ctx.lineTo(x + R * 1.3, y + k * R * 0.5 + R * 0.2); } ctx.stroke(); }
    // 啄寄生蟲的海鳥
    if (l.para && s.bask >= M.BIRD_ON && (g.stage === 'swim' || g.stage === 'win')) { const land = clamp((s.bask - M.BIRD_ON) * 3, 0, 1); drawBird(x + R * 0.05 + (1 - land) * -80, y - R * 0.72 - (1 - land) * 60, clamp(R / 22, 0.7, 1.1), land < 1 ? 1 : 0, land >= 1 ? Math.max(0, Math.sin(time * 14)) : 0); }
    // 這裡的水溫
    if (g.stage === 'swim' && s.d > 6) text(T(`水 ${Math.round(M.waterT(g.lv, s.d, u))}°C`, `water ${Math.round(M.waterT(g.lv, s.d, u))}°C`), x, y + R * 1.25 + 14, { size: 11.5, color: '#d6f2ff' });
    drawParts();
    drawWaves(true);
    hints(x, y, R);
    hud();
    if (g.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${g.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); }
  }
  function hints(x, y, R) {
    const s = g.s;
    if (g.stage === 'ready' || (g.stage === 'swim' && g.lv === 0 && s.t < 2.5 && !g.demo && !g.auto)) {
      const hx = Math.min(cw - 80, x + R * 5.5), hy = SY + (ch - SY) * 0.45;
      ctx.globalAlpha = 0.85 + 0.15 * Math.sin(time * 4);
      ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.moveTo(hx, hy - 50); ctx.lineTo(hx, hy + 30); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.moveTo(hx - 9, hy + 26); ctx.lineTo(hx + 9, hy + 26); ctx.lineTo(hx, hy + 40); ctx.fill();
      ctx.beginPath(); ctx.moveTo(hx - 9, hy - 46); ctx.lineTo(hx + 9, hy - 46); ctx.lineTo(hx, hy - 60); ctx.fill();
      text(T('按住 ⬇ 往下潛', 'Hold ⬇ to dive'), hx, hy + 56, { size: 14, color: '#fff3c4' });
      text(T('放開 ⬆ 浮上來', 'Let go ⬆ to rise'), hx, hy - 74, { size: 14, color: '#fff3c4' });
      ctx.globalAlpha = 1;
    }
    if (g.stage !== 'swim') return;
    if (s.tb < M.WARN + 0.5 && s.d > 5) {
      ctx.globalAlpha = 0.6 + 0.4 * Math.abs(Math.sin(time * 5));
      ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(x + R * 1.6, y - R); ctx.lineTo(x + R * 1.6, SY + 12); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.moveTo(x + R * 1.6 - 8, SY + 18); ctx.lineTo(x + R * 1.6 + 8, SY + 18); ctx.lineTo(x + R * 1.6, SY + 5); ctx.fill();
      text(T('☀️ 上去曬太陽！', '☀️ Go up and sunbathe!'), x + R * 1.6 + 8, (y + SY) / 2, { size: 13.5, align: 'left', color: '#ffe27a' });
      ctx.globalAlpha = 1;
    }
    const net = M.WORLDS[g.lv].nets.find((n) => n.x0 - s.x < 2.5 && n.x1 > s.x);
    if (net && s.d < M.NET_D + 10) text(T('⬇ 按住，從網子下面過！', '⬇ Hold to pass under the net!'), cw * 0.6, dy(M.NET_D) + 22, { size: 13.5, color: '#ffd0a0' });
  }
  function bar(x, y, w, h, f, col) {
    ctx.fillStyle = 'rgba(255,255,255,.14)'; rrect(x, y, w, h, h / 2); ctx.fill();
    if (f > 0) { ctx.fillStyle = col; rrect(x, y, Math.max(h, w * clamp(f, 0, 1)), h, h / 2); ctx.fill(); }
  }
  function hud() {
    const s = g.s, l = lvNow();
    const bw = Math.min(200, cw * 0.44), bh = l.para ? 70 : 40;
    ctx.fillStyle = 'rgba(6,18,34,.9)'; rrect(8, 8, bw, bh, 12); ctx.fill();
    // 體溫
    const t0 = 8, t1 = 26, tf = (t) => (t - t0) / (t1 - t0);
    text(`🌡️ ${T('體溫', 'Body')}`, 16, 20, { size: 12.5, align: 'left', outline: null });
    text(`${s.tb.toFixed(1)}°C`, 8 + bw - 8, 20, { size: 13, align: 'right', outline: null, color: tempColor(s.tb) });
    const bx = 16, by = 30, bbw = bw - 16;
    bar(bx, by, bbw, 9, tf(s.tb), tempColor(s.tb));
    ctx.fillStyle = '#ff6b5a'; ctx.fillRect(bx + bbw * tf(M.FAIL) - 1, by - 3, 3, 15);
    ctx.fillStyle = '#7fb8ff'; ctx.fillRect(bx + bbw * tf(M.WARN) - 1, by - 3, 3, 15);
    if (l.para) {
      text(`🪱 ${T('寄生蟲', 'Parasites')}`, 16, 56, { size: 12.5, align: 'left', outline: null });
      text(`${Math.round(s.para)}`, 8 + bw - 8, 56, { size: 13, align: 'right', outline: null, color: s.para > 75 ? '#ff8a6a' : '#e8d3b0' });
      bar(16, 64, bbw, 7, s.para / 100, s.para > 75 ? '#ff7a5a' : '#c9884a');
    }
    // 右上：水母和時間（在聲音按鈕左邊）
    const rx = cw - 60, cwid = 82;
    ctx.fillStyle = 'rgba(6,18,34,.72)'; rrect(rx - cwid, 8, cwid, 26, 13); ctx.fill(); rrect(rx - cwid, 38, cwid, 26, 13); ctx.fill();
    text(`🪼 ${s.eaten}/${l.goal}`, rx - cwid / 2, 21.5, { size: 13.5, outline: null, color: '#ffc9ec' });
    const left = Math.max(0, l.time - s.t);
    text(`⏱ ${Math.ceil(left)}${T(' 秒', 's')}`, rx - cwid / 2, 51.5, { size: 13.5, outline: null, color: left < 10 ? '#ff8a6a' : '#e6f3ff' });
    // 最後一關：旅程
    if (l.route) {
      const u = M.progress(s, g.lv), y = ch - 40, x0 = 16, x1 = cw - 16;
      ctx.fillStyle = 'rgba(6,18,34,.66)'; rrect(x0 - 8, y - 22, x1 - x0 + 16, 38, 12); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
      ctx.strokeStyle = '#7fe3f0'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(mix(x0, x1, u), y); ctx.stroke();
      ctx.fillStyle = '#ffd34d'; ctx.fillRect(mix(x0, x1, 0.5) - 1, y - 7, 3, 14);
      text(T('台灣', 'Taiwan'), x0, y - 12, { size: 11, align: 'left', outline: null, color: '#cfe3f1' });
      text(T('赤道', 'Equator'), mix(x0, x1, 0.5), y - 12, { size: 11, outline: null, color: '#ffd34d' });
      text(T('南太平洋', 'S. Pacific'), x1, y - 12, { size: 11, align: 'right', outline: null, color: '#cfe3f1' });
      text('🐟', mix(x0, x1, u), y + 1, { size: 15, outline: null });
      text(T(`第 ${Math.round(u * M.ROUTE.days)} 天`, `Day ${Math.round(u * M.ROUTE.days)}`), mix(x0, x1, 0.25), y + 9, { size: 10.5, outline: null, color: '#cfe3f1' });
    }
  }

  // ---------- 玩法二：身體大解密 ----------
  let cmpPrev = 0;
  function setStation(id) { bd.st = id; bd.wrong = null; bd.lastTap = null; bd.growing = false; pop(620, 0.08); parts.length = 0; renderPanel(); }
  function partsLayout() {
    const R = Math.min(ch * 0.165, cw * 0.17), x = cw * 0.5, y = ch * 0.6;
    return { R, x, y, pos: (p) => ({ x: x + PART_TEXT[p].at[0] * R, y: y + PART_TEXT[p].at[1] * R }) };
  }
  function tapPart(p) {
    if (bd.st !== 'parts' || bd.q >= PART_ORDER.length) return;
    ac();
    const want = PART_ORDER[bd.q];
    if (p === want) {
      if (!bd.found.includes(p)) bd.found.push(p);
      bd.q++; bd.wrong = null; bd.lastTap = p; ding(); buzz(30);
      const L2 = partsLayout(), pp = L2.pos(p);
      for (let i = 0; i < 18; i++) { const a = rnd(6.28), v = rnd(40, 140); puff(pp.x, pp.y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.4, 0.8), '#9fffc0'); }
      if (bd.q >= PART_ORDER.length) { body.parts = true; confetti(cw / 2, ch * 0.4); setTimeout(ding, 200); }
      saveBody();
    } else { bd.wrong = p; tone('square', 220, 160, 0.15, 0.06); buzz(40); }
    renderPanel();
  }
  function cmpPick(v) {
    if (bd.cmpRun || bd.cmpPick) return;
    ac(); bd.cmpPick = v; bd.cmpRun = true; bd.cmpT = 0; cmpPrev = 0; splash(0.7); renderPanel();
  }
  function cmpQ2(v) {
    if (!bd.cmpDone || bd.cmpQ2 === 1) return;
    ac(); bd.cmpQ2 = v;
    if (v === 1) { ding(); body.cmp = true; saveBody(); confetti(cw / 2, ch * 0.4); } else { tone('square', 220, 160, 0.15, 0.06); buzz(40); }
    renderPanel();
  }
  function cmpReset() { Object.assign(bd, { cmpPick: null, cmpRun: false, cmpT: 0, cmpDone: false, cmpQ2: null }); renderPanel(); }
  function quizPick(ans) {
    const q = M.QUIZ[bd.quizQ]; if (!q || bd.quizPick !== null && bd.quizPick === q.ans) return;
    ac(); bd.quizPick = ans;
    if (ans === q.ans) { ding(); buzz(30); if (!bd.quizRight.includes(q.id)) bd.quizRight.push(q.id); saveBody(); if (bd.quizRight.length >= M.QUIZ.length && unlock('hood')) confetti(cw / 2, ch * 0.4); }
    else { tone('square', 220, 160, 0.15, 0.06); buzz(40); }
    renderPanel();
  }
  function quizNext() { bd.quizQ = (bd.quizQ + 1) % M.QUIZ.length; bd.quizPick = null; pop(600, 0.08); renderPanel(); }
  function stepBody(dt) {
    stepParts(dt);
    if (bd.st === 'cmp' && bd.cmpRun) {
      bd.cmpT += dt * 7;   // 遊戲的時間跑快一點
      if (Math.floor(bd.cmpT / 6) !== Math.floor(cmpPrev / 6)) bubble();
      cmpPrev = bd.cmpT;
      if (bd.cmpT >= 60) { bd.cmpT = 60; bd.cmpRun = false; bd.cmpDone = true; if (bd.cmpPick === 'small') ding(); else tone('triangle', 400, 300, 0.2, 0.06); renderPanel(); }
    }
    if (bd.st === 'grow' && bd.growing && bd.grow < 1) {
      if (!bd.growSeen.includes('hatch')) { bd.growSeen.push('hatch'); ding(); renderPanel(); }
      const before = bd.grow;
      bd.grow = Math.min(1, bd.grow + dt * 0.11);
      if (Math.random() < dt * 8) bubble();
      for (const m of M.GROW) {
        const gm = Math.log(m.len / 0.0025) / Math.log(3.25 / 0.0025);
        if (before < gm - 1e-9 && bd.grow >= gm - 1e-9 && !bd.growSeen.includes(m.id)) { bd.growSeen.push(m.id); ding(); renderPanel(); }
      }
      if (bd.grow >= 1 && before < 1) { confetti(cw / 2, ch * 0.4); if (unlock('giant')) { /* 拿到卡片 */ } saveBody(); bd.growing = false; renderPanel(); }
    }
    updateBody();
  }
  function drawBody() {
    // 背景：海
    SY = clamp(ch * 0.12, 40, 80); DS = (ch - SY - 20) / M.MAXD;
    drawSky(0.6);
    drawWater(22, 8, null);
    drawWaves(true);
    if (bd.st === 'parts') {
      const P = partsLayout();
      drawFish(P.x, P.y, P.R, { flap: time * 2.4 });
      MARK_ORDER.forEach((p, i) => {
        const pp = P.pos(p), got = bd.found.includes(p), wrong = bd.wrong === p;
        ctx.fillStyle = got ? '#2fb86a' : wrong ? '#e2542a' : '#ffd34d';
        ctx.strokeStyle = '#06121f'; ctx.lineWidth = 2.5;
        const r = clamp(P.R * 0.17, 12, 17) * (got || wrong ? 1 : 1 + 0.08 * Math.sin(time * 5 + i));
        ctx.beginPath(); ctx.arc(pp.x, pp.y, r, 0, 7); ctx.fill(); ctx.stroke();
        text(got ? '✓' : String(i + 1), pp.x, pp.y + 1, { size: r * 1.1, color: '#06121f', outline: null, weight: 900 });
        if (got) text(L(PART_TEXT[p].name), pp.x + (PART_TEXT[p].at[0] < -0.9 ? -r - 4 : r + 4), pp.y, { size: 13, align: PART_TEXT[p].at[0] < -0.9 ? 'right' : 'left', color: '#d9ffe6' });
      });
      const want = PART_ORDER[bd.q];
      text(want ? T(`點點看：${L(PART_TEXT[want].name)}在哪裡？`, `Tap it: where is the ${L(PART_TEXT[want].name).toLowerCase()}?`) : T('🎉 五個地方都找到了！', '🎉 You found all five!'), cw / 2, SY + 20, { size: 16, color: '#fff3c4' });
    } else if (bd.st === 'cmp') {
      const half = cw / 2, top = SY + 34, bot = ch - 26;
      ctx.fillStyle = waterColor(6); ctx.fillRect(10, top, half - 20, bot - top); ctx.fillRect(half + 10, top, half - 20, bot - top);
      ctx.strokeStyle = 'rgba(200,230,255,.5)'; ctx.lineWidth = 2; ctx.strokeRect(10, top, half - 20, bot - top); ctx.strokeRect(half + 10, top, half - 20, bot - top);
      text(T('❄️ 兩邊都是 6°C 的深海水', '❄️ Both tanks: 6 °C deep water'), cw / 2, SY + 16, { size: 14, color: '#d6f2ff' });
      M.PAIR.forEach((m, i) => {
        const cx = i ? half + half / 2 : half / 2, t = M.coolTo(m, bd.cmpT), R = (i ? 1 : 0.42) * Math.min((bot - top) * 0.2, half * 0.2);
        const cold = clamp((M.OK + 1 - t) / (M.OK + 1 - 6), 0, 1);
        drawFish(cx - 18, (top + bot) / 2, R, { cold, flap: time * (i ? 2 : 4), shiver: t < M.WARN });
        text(i ? T('大翻車魚 1000 公斤', 'Big sunfish 1,000 kg') : T('小翻車魚 20 公斤', 'Small sunfish 20 kg'), cx, top + 16, { size: narrow ? 11.5 : 13, color: '#fff' });
        // 溫度計
        const tx = i ? cw - 34 : half - 34, ty0 = top + 34, ty1 = bot - 16, tf = clamp((t - 4) / 16, 0, 1);
        ctx.fillStyle = 'rgba(255,255,255,.18)'; rrect(tx - 6, ty0, 12, ty1 - ty0, 6); ctx.fill();
        ctx.fillStyle = tempColor(t); rrect(tx - 4, mix(ty1, ty0, tf), 8, (ty1 - ty0) * tf, 4); ctx.fill();
        ctx.fillStyle = '#7fb8ff'; ctx.fillRect(tx - 9, mix(ty1, ty0, (M.WARN - 4) / 16) - 1, 18, 2);
        text(`${t.toFixed(1)}°C`, cx, bot - 12, { size: 14, color: tempColor(t) });
      });
      text(T(`經過 ${Math.round(bd.cmpT)} 秒`, `${Math.round(bd.cmpT)} s later`), cw / 2, bot + 12, { size: 12, color: '#cfe3f1', outline: null });
    } else if (bd.st === 'grow') {
      const len = M.lengthAt(bd.grow), R = Math.min(ch * 0.2, cw * 0.15);
      const fishLen = R * 2.3;   // 畫面上魚的長度（像素）
      const ref = [...REFS].reverse().find((r) => r.len <= len * 1.6) || REFS[0];
      const refPx = fishLen * (ref.len / len);
      const cx = cw * 0.42, cy = ch * 0.56;
      if (len < 0.03) { // 小時候有刺，像小河豚
        ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = '#c9d6c0'; ctx.strokeStyle = '#9fb091'; ctx.lineWidth = 2;
        for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.28; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.6); ctx.lineTo(Math.cos(a) * R * 1.05, Math.sin(a) * R * 1.05); ctx.stroke(); }
        ctx.beginPath(); ctx.arc(0, 0, R * 0.7, 0, 7); ctx.fill();
        ctx.fillStyle = '#0b1b2a'; ctx.beginPath(); ctx.arc(R * 0.3, -R * 0.15, R * 0.1, 0, 7); ctx.fill(); ctx.restore();
      } else drawFish(cx, cy, R, { flap: time * 2.5 });
      const rs = clamp(refPx, 4, R * 3);
      text(ref.ico, cw * 0.8, cy + R * 0.5 - rs / 2, { size: rs, outline: null });
      text(`${L(ref.name)}`, cw * 0.8, Math.min(ch - 14, cy + R * 0.5 + 16), { size: 12, color: '#cfe3f1' });
      const lenTxt = len < 0.01 ? `${(len * 1000).toFixed(1)} ${T('毫米', 'mm')}` : len < 1 ? `${(len * 100).toFixed(len < 0.1 ? 1 : 0)} ${T('公分', 'cm')}` : `${len.toFixed(2)} ${T('公尺', 'm')}`;
      text(lenTxt, cw / 2, SY + 24, { size: 24, color: '#fff3c4', weight: 900 });
      bar(cw * 0.25, SY + 46, cw * 0.5, 8, bd.grow, '#9fe39a');
    } else {
      const q = M.QUIZ[bd.quizQ], Q = QUIZ_TEXT[q.id];
      const R = Math.min(ch * 0.18, cw * 0.14);
      drawFish(cw * 0.3, ch * 0.58, R, { flap: time * 3, happy: bd.quizPick === q.ans });
      text(Q.ico, cw * 0.7, ch * 0.5, { size: Math.min(ch * 0.25, 90), outline: null });
      if (bd.quizPick !== null) text(bd.quizPick === q.ans ? '⭕' : '❌', cw * 0.7, ch * 0.5 - Math.min(ch * 0.2, 70), { size: 36, outline: null });
      text(T(`第 ${bd.quizQ + 1} / ${M.QUIZ.length} 題`, `Card ${bd.quizQ + 1} / ${M.QUIZ.length}`), cw / 2, SY + 18, { size: 14, color: '#fff3c4' });
    }
    drawParts();
  }

  // ---------- 隊長說話 ----------
  function gameTalk() {
    const l = lvNow(), s = g.s;
    if (g.stage === 'ready') return L(READY[l.id]);
    if (g.stage === 'win') return g.demo ? T('看到了嗎？<b>冷了就上去曬太陽、暖了就潛下去吃</b>，遇到塑膠袋在旁邊等、遇到網子從下面過。換你試試看！', 'See? <b>Sunbathe when cold, dive and eat when warm</b>, wait beside bags and pass under nets. Your turn!') : L(CLEAR[l.id]);
    if (g.stage === 'fail') return `${L(FAIL[g.result])} ${L(FIX[g.result])}${g.fresh === 'study' ? T(' 你拿到一張<b>紀錄卡</b>：科學家也是看到翻車魚變冷，才發現牠要回表層回溫！', ' You got a <b>record card</b>: scientists also watched sunfish cool down, and found out they rewarm at the surface!') : ''}`;
    if (g.demo) return T('看隊長示範：<b>冷了就浮上去曬太陽，暖了再潛下去追水母</b>。', 'Watch the Captain: <b>float up to sunbathe when cold, dive for jellies when warm</b>.');
    const net = M.WORLDS[g.lv].nets.find((n) => n.x0 - s.x < 3 && n.x1 > s.x);
    if (net) return T('<b>⚠️ 流刺網！</b>按住往下潛，待在黃線下面，等網子過去。', '<b>⚠️ Drift net!</b> Hold Dive and stay below the yellow line until the net has passed.');
    if (s.tb < M.WARN && s.d > 3) return T('<b>好冷！快放開按鈕浮上去！</b>太冷的時候，往上游也會變慢。', '<b>Cold! Let go and float up now!</b> When you are too cold, even swimming up gets slower.');
    if (l.para && s.para > 70 && s.bask < M.BASK_ON) return T('<b>寄生蟲快滿了！</b>浮上海面側躺，等海鳥來啄。', '<b>Parasites nearly full!</b> Float up, lie on your side and wait for a seabird.');
    if (s.bask >= M.BASK_ON) {
      if (l.para && s.para > 15 && s.bask >= M.BIRD_ON) return T('海鳥在幫你<b>啄寄生蟲</b>！好舒服～', 'A seabird is <b>pecking off your parasites</b>! Ahh, lovely~');
      if (s.tb < M.surfaceT(g.lv, M.progress(s, g.lv))) return T('<b>側躺曬太陽</b>，身體貼著溫暖的表層水，體溫往上升！', '<b>Lying in the sun</b> against the warm surface water, your temperature is rising!');
      return T('曬暖了！<b>按住往下潛</b>，去追水母。', 'Warm again! <b>Hold Dive</b> and chase the jellies.');
    }
    if (s.d > M.DEEP) return T('深海好冷，體溫在往下掉。<b>對準水母</b>，吃完就上去！', 'The deep is cold and your temperature is dropping. <b>Line up with the jellies</b>, then head up!');
    if (s.d > M.MIX) return T('穿過<b>斜溫層</b>：越往下，水越冷。', 'Through the <b>thermocline</b>: the deeper, the colder.');
    return T('<b>按住往下潛</b>，水母在深一點的地方。', '<b>Hold Dive</b>: the jellies are deeper down.');
  }
  function bodyTalk() {
    if (bd.st === 'parts') {
      if (bd.q >= PART_ORDER.length) return bd.lastTap ? `${L(PART_TEXT[bd.lastTap].text)} ${T('<b>五個地方都找到了！</b>', '<b>You found all five!</b>')}` : T('五個地方都找到了！點別的站繼續玩。', 'All five found! Try another station.');
      const want = PART_TEXT[PART_ORDER[bd.q]];
      const pre = bd.lastTap ? `${L(PART_TEXT[bd.lastTap].text)} ` : '';
      if (bd.wrong) return T(`那是<b>${L(PART_TEXT[bd.wrong].name)}</b>喔！再找找<b>${L(want.name)}</b>。`, `That is the <b>${L(PART_TEXT[bd.wrong].name).toLowerCase()}</b>! Look again for the <b>${L(want.name).toLowerCase()}</b>.`);
      return `${pre}${T(`<b>${L(want.name)}</b>在哪裡？點畫面上的黃色圓點（或下面的號碼）。`, `Where is the <b>${L(want.name).toLowerCase()}</b>? Tap a yellow dot on the picture (or a number below).`)}`;
    }
    if (bd.st === 'cmp') {
      if (!bd.cmpPick) return T('把 20 公斤的小翻車魚和 1000 公斤的大翻車魚，都從 18°C 放進 <b>6°C 的深海水</b>。<b>誰會先變冷？</b>', 'Put a 20 kg small sunfish and a 1,000 kg big sunfish, both at 18 °C, into <b>6 °C deep water</b>. <b>Which cools down first?</b>');
      if (bd.cmpRun) return T('看溫度計……', 'Watch the thermometers…');
      if (bd.cmpQ2 === 1) return T('<b>答對了！</b>熱只會從暖的地方跑到冷的地方。表層的水要比魚暖，魚才會變暖，所以翻車魚喜歡溫暖的表層，還會曬太陽。', '<b>Right!</b> Heat only flows from warm to cold. The surface water must be warmer than the fish to warm it, which is why sunfish like the warm surface and the sun.');
      if (bd.cmpQ2 === 0) return T('再想想：如果表層的水比魚還冷，熱會往哪邊跑？', 'Think again: if the surface water were colder than the fish, which way would the heat go?');
      return `${bd.cmpPick === 'small' ? T('<b>猜對了！</b>', '<b>You guessed right!</b>') : T('<b>其實是小魚先變冷！</b>', '<b>Actually the small fish cools first!</b>')} ${T('大魚身體裡的熱比較多，跟體重比起來皮膚面積比較小，熱跑得比較慢，所以大翻車魚可以在深海待比較久。下一題：', 'A big fish holds more heat, and for its weight it has less skin, so heat escapes more slowly and a big sunfish can stay deep for longer. Next question:')}`;
    }
    if (bd.st === 'grow') {
      const last = bd.growSeen[bd.growSeen.length - 1];
      if (bd.grow >= 1) return `${L(GROW_TEXT.record)}${g.fresh === 'giant' ? T(' 你拿到一張<b>紀錄卡</b>！', ' You got a <b>record card</b>!') : ''}`;
      if (last) return L(GROW_TEXT[last]);
      return T('翻車魚剛孵出來時只有一粒沙那麼大。<b>按住「🌱 長大」</b>，看牠可以長多大！', 'A newly hatched sunfish is the size of a grain of sand. <b>Hold “🌱 Grow”</b> to see how big it gets!');
    }
    const q = M.QUIZ[bd.quizQ], Q = QUIZ_TEXT[q.id];
    if (bd.quizPick === null) return T(`<b>真的還是假的？</b>${L(Q.q)}`, `<b>True or false?</b> ${L(Q.q)}`);
    if (bd.quizPick === q.ans) return `${L(Q.why)}${bd.quizRight.length >= M.QUIZ.length && g.fresh === 'hood' ? T(' 五題都答對了，你拿到一張<b>紀錄卡</b>！', ' All five right: you got a <b>record card</b>!') : ''}`;
    return T('不對喔，再想一想！', 'Not quite. Think again!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('翻車魚紀錄卡', 'Sunfish record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${g.fresh === r.id ? ' fresh' : ''}${g.showRec === r.id ? ' on' : ''}" aria-pressed="${g.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${g.showRec ? `<p class="fact">${REC[g.showRec].ico} ${records.includes(g.showRec) ? L(REC[g.showRec].text) : T(`還沒拿到。${L(REC[g.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[g.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() {
    const playing = tab === 'dive' ? g.stage === 'swim' || g.stage === 'ready' : true;
    $('.lab')?.classList.toggle('free', !playing);
  }
  const bodyDone = () => ({ parts: !!body.parts || bd.found.length >= PART_ORDER.length, cmp: !!body.cmp, grow: bd.grow >= 1, quiz: bd.quizRight.length >= M.QUIZ.length });
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'dive') {
      const l = lvNow(), top = unlockedLevel(), st = g.stage;
      const nextOk = g.lv < M.LEVELS.length - 1;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐟 ${T('出發！潛下去找水母', 'Go! Dive for jellies')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'swim' ? `<div class="pad"><button class="cta dive" id="dive" type="button" ${g.demo || g.auto ? 'disabled' : ''}>⬇ ${T('按住往下潛', 'Hold to dive')}<small>${T('放開就往上浮', 'Let go to float up')}</small></button></div>
          <p class="keys">${T('鍵盤：按住空白鍵或 ↓ 往下潛，放開往上浮', 'Keyboard: hold Space or ↓ to dive, let go to float up')}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${g.demo ? '👀' : '🏆'}</span><h3>${g.demo ? T('隊長示範完成', 'Captain demo done') : T('吃飽了！', 'Full!')}<small class="stars">${starsHtml(g.demo ? 0 : g.stars)}</small></h3></div>
            ${g.demo ? '' : `<p class="small">${T(`★ 吃到 ${l.goal} 隻水母　★ ${l.par} 秒內（你用了 ${g.s.t.toFixed(1)} 秒）　★ 體溫一直在藍線 ${M.WARN}°C 上面（最低 ${g.s.minTb.toFixed(1)}°C）`, `★ Eat ${l.goal} jellies　★ Within ${l.par} s (you took ${g.s.t.toFixed(1)} s)　★ Stay above the ${M.WARN} °C blue line (lowest ${g.s.minTb.toFixed(1)} °C)`)}${g.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${g.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : nextOk ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[g.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[g.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：身體大解密 →', 'Next: crack the body code →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!g.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((lv, i) => { const open = i <= top || g.autoWon[i]; return `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${g.lv === i}" ${!open || st === 'swim' ? 'disabled' : ''}><span class="big">${open ? LEVEL_TEXT[lv.id].ico : '🔒'}</span><span>${i + 1}. ${L(LEVEL_TEXT[lv.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`; }).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(g.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('body'));
      bindHold($('#dive'), (on) => { g.held.btn = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; updateGame();
    } else {
      const done = bodyDone(), st = bd.st;
      const q = M.QUIZ[bd.quizQ];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('四個站', 'Four stations')}">${STATIONS.map((x) => `<button type="button" id="st-${x.id}" data-st="${x.id}" class="${done[x.id] ? 'got' : ''}" aria-pressed="${st === x.id}"><span class="big">${x.ico}</span><span>${L(x.name)}</span></button>`).join('')}</div>
        ${st === 'parts' ? `<div class="marks" role="group" aria-label="${T('畫面上的號碼', 'Numbers on the picture')}">${MARK_ORDER.map((p, i) => `<button type="button" id="mk-${i + 1}" data-part="${p}" class="${bd.found.includes(p) ? 'right' : bd.wrong === p ? 'wrong' : ''}" ${bd.found.includes(p) || bd.q >= PART_ORDER.length ? 'disabled' : ''} aria-label="${T(`第 ${i + 1} 號`, `Number ${i + 1}`)}">${bd.found.includes(p) ? '✓' : i + 1}</button>`).join('')}</div>
          <ul class="found">${PART_ORDER.map((p) => `<li class="${bd.found.includes(p) ? 'got' : ''}">${L(PART_TEXT[p].name)}</li>`).join('')}</ul>
          ${bd.q >= PART_ORDER.length ? `<button class="ghost" id="partsagain" type="button">⟲ ${T('再找一次', 'Find them again')}</button>` : ''}` : ''}
        ${st === 'cmp' ? `${!bd.cmpPick ? `<fieldset class="quiz"><legend><i>1</i>${T('誰會先變冷？', 'Which cools first?')}</legend><div class="two">
            <button type="button" id="c-small" data-cmp="small">🐟 ${T('20 公斤小魚', '20 kg small fish')}</button><button type="button" id="c-big" data-cmp="big">🐋 ${T('1000 公斤大魚', '1,000 kg big fish')}</button></div>
            <button type="button" id="c-same" data-cmp="same">🤝 ${T('一樣快', 'Both the same')}</button></fieldset>` : ''}
          ${bd.cmpDone ? `<fieldset class="quiz"><legend><i>2</i>${T('回到表層，就一定會變暖嗎？', 'Does going back to the surface always warm a fish?')}</legend>
            <button type="button" id="q2-0" data-q2="0" class="${bd.cmpQ2 === 0 ? 'wrong' : ''}" ${bd.cmpQ2 === 1 ? 'disabled' : ''}>${T('一定會，表層永遠能讓魚變暖', 'Yes, the surface always warms a fish')}</button>
            <button type="button" id="q2-1" data-q2="1" class="${bd.cmpQ2 === 1 ? 'right' : ''}" ${bd.cmpQ2 === 1 ? 'disabled' : ''}>${T('要表層的水比魚暖才會', 'Only if the surface water is warmer than the fish')}</button></fieldset>` : ''}
          ${bd.cmpQ2 === 1 ? `<button class="ghost" id="cmpagain" type="button">⟲ ${T('再比一次', 'Compare again')}</button>` : ''}` : ''}
        ${st === 'grow' ? `<button class="cta grow" id="grow" type="button" ${bd.grow >= 1 ? 'disabled' : ''}>🌱 ${bd.grow >= 1 ? T('長到紀錄那麼大了！', 'Record size reached!') : T('按住長大', 'Hold to grow')}</button>
          ${bd.grow >= 1 ? `<button class="ghost" id="growagain" type="button">⟲ ${T('從一粒沙重新長', 'Start again from a grain of sand')}</button>` : ''}` : ''}
        ${st === 'quiz' ? `<div class="case"><span class="big">${QUIZ_TEXT[q.id].ico}</span><div><small>${T(`第 ${bd.quizQ + 1} / ${M.QUIZ.length} 題`, `Card ${bd.quizQ + 1} / ${M.QUIZ.length}`)}</small><b>${L(QUIZ_TEXT[q.id].q)}</b></div></div>
          <div class="tf"><button type="button" id="tf-yes" data-tf="1" class="${bd.quizPick === true ? (q.ans ? 'right' : 'wrong') : ''}" ${bd.quizPick === q.ans ? 'disabled' : ''}>⭕ ${T('真的', 'True')}</button><button type="button" id="tf-no" data-tf="0" class="${bd.quizPick === false ? (!q.ans ? 'right' : 'wrong') : ''}" ${bd.quizPick === q.ans ? 'disabled' : ''}>❌ ${T('假的', 'False')}</button></div>
          ${bd.quizPick === q.ans ? `<button class="cta next" id="quiznext" type="button">${T('下一題 →', 'Next card →')}</button>` : ''}` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done.parts ? 'done' : ''}">${T('在翻車魚身上找到 5 個地方', 'Find 5 parts on the sunfish')}<em>${Math.min(bd.found.length, 5)} / 5</em></li>
          <li class="${done.cmp ? 'done' : ''}">${T('大魚小魚：誰先變冷？', 'Big vs small: which cools first?')}</li>
          <li class="${done.grow ? 'done' : ''}">${T('從一粒沙長到 2,744 公斤', 'Grow from a grain of sand to 2,744 kg')}</li>
          <li class="${done.quiz ? 'done' : ''}">${T('真的假的：五題都答對', 'True or false: get all five right')}<em>${bd.quizRight.length} / ${M.QUIZ.length}</em></li>
        </ul>
        ${done.parts && done.cmp && done.grow && done.quiz ? `<div class="badge"><span class="big">🎓</span><b>${T('翻車魚博士', 'Sunfish expert')}</b><span>${T('四個站都完成了！', 'All four stations done!')}</span></div>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-part]').forEach((b) => { b.onclick = () => tapPart(b.dataset.part); });
      panel.querySelectorAll('[data-cmp]').forEach((b) => { b.onclick = () => cmpPick(b.dataset.cmp); });
      panel.querySelectorAll('[data-q2]').forEach((b) => { b.onclick = () => cmpQ2(+b.dataset.q2); });
      panel.querySelectorAll('[data-tf]').forEach((b) => { b.onclick = () => quizPick(b.dataset.tf === '1'); });
      $('#partsagain')?.addEventListener('click', () => { bd.q = 0; bd.found = []; bd.lastTap = null; bd.wrong = null; renderPanel(); });
      $('#cmpagain')?.addEventListener('click', cmpReset);
      $('#growagain')?.addEventListener('click', () => { bd.grow = 0; bd.growSeen = []; renderPanel(); });
      $('#quiznext')?.addEventListener('click', quizNext);
      bindHold($('#grow'), (on) => { bd.growing = on; if (on) ac(); });
      bodyKey = ''; updateBody();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { g.showRec = g.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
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
  let gameKey = '', bodyKey = '';
  function updateGame() {
    if (tab !== 'dive' || !$('#talk')) return;
    const s = g.s, talk = gameTalk();
    const alert = g.stage === 'swim' && s.tb >= M.WARN + 1.5 && s.bask >= M.BASK_ON && !(lvNow().para && s.para > 25);
    const key = `${talk}|${alert}|${g.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#dive')?.classList.toggle('alert', alert);
    canvas?.setAttribute('aria-label', T(`海的剖面圖。${L(LEVEL_TEXT[lvNow().id].name)}：深度 ${Math.round(s.d)} 公尺，體溫 ${s.tb.toFixed(1)}°C，吃了 ${s.eaten} / ${lvNow().goal} 隻水母。`, `A cross-section of the sea. ${L(LEVEL_TEXT[lvNow().id].name)}: depth ${Math.round(s.d)} m, body temperature ${s.tb.toFixed(1)} °C, ${s.eaten} of ${lvNow().goal} jellies eaten.`));
  }
  function updateBody() {
    if (tab !== 'body' || !$('#talk')) return;
    const talk = bodyTalk();
    const key = `${talk}|${bd.st}|${lang}`;
    if (key === bodyKey) return; bodyKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T('翻車魚身體大解密的畫面', 'The sunfish body-code picture'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (g.stage === 'swim') resetGame();
    tab = next; $('#float').replaceChildren(); parts.length = 0; bd.growing = false;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'dive' ? 'none' : 'manipulation';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('好奇號', 'Curiosity')} · ${T('海洋中的呆萌巨獸', 'The goofy giant of the ocean')}</p>
          <h1>${T('翻車魚的<em>深潛與曬太陽</em>', 'Sunfish: <em>deep dives and sunbathing</em>')}</h1>
          <p class="sub">${T('翻車魚為什麼常常躺在海面曬太陽？因為牠要潛到冰冷的深海吃水母，冷了就得回來把身體曬暖，順便請海鳥抓寄生蟲。當一條翻車魚試試看！', 'Why do ocean sunfish so often lie at the surface in the sun? They dive into the cold deep to eat jellies, then come back up to warm themselves, and seabirds peck off their parasites too. Try being a sunfish!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="dive" aria-selected="${tab === 'dive'}"><span class="n">1</span><span class="t">🐟 ${T('深潛覓食', 'Dive and feed')}<small>${T('吃水母、曬太陽、躲垃圾', 'Jellies, sunbathing, dodging litter')}</small></span></button>
          <button type="button" role="tab" data-tab="body" aria-selected="${tab === 'body'}"><span class="n">2</span><span class="t">🔍 ${T('身體大解密', 'Body code')}<small>${T('舵鰭、大魚小魚、長大', 'Clavus, big vs small, growing')}</small></span></button>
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
          <h2>${T('翻車魚的三個祕密', 'Three sunfish secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🌡️</div><h3>${T('深潛和曬太陽', 'Dive deep, then sunbathe')}</h3><p>${T('翻車魚潛到 50–200 公尺、低於 12°C 的冷水抓<b>管水母</b>，身體會越來越冷；再浮到溫暖的表層，<b>側躺</b>讓體溫回來。熱只會從暖的地方跑到冷的地方，而且<b>越大的魚變冷越慢</b>。', 'Sunfish dive to 50–200 m, into water colder than 12 °C, to catch <b>siphonophores</b>, and their bodies cool down; then they rise to the warm surface and <b>lie on their side</b> to warm up. Heat only flows from warm to cold, and <b>bigger fish cool more slowly</b>.')}</p></article>
            <article><div class="ico">🐦</div><h3>${T('海鳥清潔員', 'Seabird cleaners')}</h3><p>${T('翻車魚身上找得到 <b>50 多種寄生蟲</b>。牠躺在海面時，信天翁之類的海鳥會來啄寄生蟲吃。翻車魚為什麼浮在海面，可能不只一個原因：回溫、清寄生蟲都有可能。', 'More than <b>50 kinds of parasites</b> have been found on sunfish. When they lie at the surface, seabirds such as albatrosses peck the parasites off and eat them. Sunfish may bask for more than one reason: to warm up, to get cleaned, or both.')}</p></article>
            <article><div class="ico">🐟</div><h3>${T('沒有尾巴的大魚', 'A giant with no tail')}</h3><p>${T('翻車魚<b>沒有真正的尾鰭</b>，靠背鰭和臀鰭一起拍前進，後面的<b>舵鰭</b>控制方向。牠從 2.5 毫米長到 3 公尺多，最重的紀錄是 <b>2,744 公斤</b>；一隻媽媽一次可以產下大約 3 億顆卵。', 'Sunfish have <b>no real tail fin</b>: they beat their dorsal and anal fins together and steer with the <b>clavus</b> at the back. They grow from 2.5 mm to more than 3 m, and the heaviest on record weighed <b>2,744 kg</b>; a mother can release about 300 million eggs at once.')}</p></article>
          </div>
          <p class="more">${T('2020 年，水試所和美國夏威夷大學在台灣東部外海替翻車魚裝上衛星標識器，第一次記錄到牠游過赤道到南半球：240 天，直線距離 6,952 公里。翻車魚被列為<b>易危物種</b>，常被漁網意外捕到，也可能誤吃塑膠袋，少用塑膠袋就是在幫牠們。', 'In 2020 Taiwan’s Fisheries Research Institute and the University of Hawaii fitted sunfish off eastern Taiwan with satellite tags and recorded, for the first time, one swimming across the equator to the southern hemisphere: 240 days and 6,952 km in a straight line. Ocean sunfish are listed as <b>Vulnerable</b>: they are often caught by accident in nets and may swallow plastic bags, so using fewer bags helps them.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》好奇號這一集：沒有尾巴的「拼圖半成品」、2,744 公斤的世界紀錄、被咬掉一大塊還能活的祕密、曬太陽之謎、3 億顆卵，還有跨赤道的大旅行。', 'This experiment game goes with this Curiosity episode of Science Good Listen: the “unfinished jigsaw” with no tail, the 2,744 kg world record, how a sunfish survives a big bite, the mystery of sunbathing, 300 million eggs and the journey across the equator.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a><a class="link-btn alt" href="${C.podcast.island}">🏝️ ${T('去深海島逛逛', 'Visit Deep Sea Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); gameKey = ''; bodyKey = '';
    canvas.style.touchAction = tab === 'dive' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      if (tab === 'dive') {
        if (g.stage === 'ready') { startGame(); g.held.cv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } return; }
        if (g.stage === 'swim' && !g.demo && !g.auto) { ac(); g.held.cv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else if (bd.st === 'parts') {
        const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, P = partsLayout();
        let hit = null, bestD = 1e9;
        for (const p of PART_ORDER) { const pp = P.pos(p), d = Math.hypot(pp.x - x, pp.y - y); if (d < bestD) { bestD = d; hit = p; } }
        if (hit && bestD < Math.max(30, P.R * 0.32) && !bd.found.includes(hit)) tapPart(hit);
      } else if (bd.st === 'grow' && bd.grow < 1) { bd.growing = true; ac(); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { g.held.cv = false; if (tab === 'body' && !$('#grow')?.classList.contains('down')) bd.growing = false; };
    new ResizeObserver(() => { resize(); layout(); }).observe(canvas);
    resize(); layout(); renderPanel();
  }
  // 鍵盤
  const K_DIVE = [' ', 'ArrowDown', 's', 'S'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations, .marks, .tf, #retry, #nextlv, #next, #demo, #go')) return;
    if (tab === 'dive') {
      if (g.stage === 'swim' && !g.demo && !g.auto) {
        if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
        if (K_DIVE.includes(e.key)) { g.held.key = true; e.preventDefault(); }
      } else if (g.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
    } else if (bd.st === 'grow' && e.key === ' ' && onBody) { bd.growing = true; ac(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (K_DIVE.includes(e.key)) g.held.key = false;
    if (e.key === ' ' && tab === 'body') bd.growing = false;
  });
  window.addEventListener('blur', () => { g.held = { btn: false, cv: false, key: false }; bd.growing = false; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會讓遊戲停住
    let dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    if (g.slow > 0) { g.slow = Math.max(0, g.slow - dt); dt *= 0.3; }
    g.flash = Math.max(0, g.flash - dt * 1.5);
    time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (shake > 0 && !reduce) ctx.translate(rnd(-4, 4) * shake * 2, rnd(-4, 4) * shake * 2);
    if (tab === 'dive') { layout(); stepGame(dt); drawGame(); } else { stepBody(dt); drawBody(); }
  }
  if (cleared().length) { g.lv = unlockedLevel(); resetGame(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__sunwarm = { g, bd, M, startGame, retry, demo, selectLevel, setTab, setStation, tapPart, cmpPick, cmpQ2, quizPick, quizNext, play(i) { if (tab !== 'dive') setTab('dive'); if (g.stage === 'swim') resetGame(); if (i !== undefined && M.LEVELS[i]) { g.lv = i; g.autoWon[i] = true; } resetGame(); g.auto = true; startGame(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
