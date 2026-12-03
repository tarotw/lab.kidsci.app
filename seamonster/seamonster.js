'use strict';
// 史前海洋霸主——輪流當滄龍、巨齒鯊、梅爾維爾鯨去獵食（史前海洋霸主），再挖化石、認牙齒、比大小（牙齒偵探）。規則和數字來自 seamonster-model.js。
(() => {
  const C = window.CONFIG, M = window.SeamonsterModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'hunt';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const SP = {
    mosa: { ico: '🦎', name: ['滄龍', 'Mosasaur'], era: ['白堊紀・大約 7000 萬年前', 'Cretaceous · about 70 million years ago'],
      rules: [['🫁', '用肺呼吸：要上去換氣', 'Lungs: come up for air'], ['🦷', '雙排牙：咬到就不放', 'Double teeth: never lets go']] },
    meg: { ico: '🦈', name: ['巨齒鯊', 'Megalodon'], era: ['中新世・大約 1000 萬年前', 'Miocene · about 10 million years ago'],
      rules: [['🔥', '溫血：肚子餓得特別快', 'Warm body: gets hungry fast'], ['🐟', '用鰓呼吸：不用換氣', 'Gills: no need for air']] },
    livy: { ico: '🐋', name: ['梅爾維爾鯨', 'Livyatan'], era: ['中新世・大約 1000 萬年前', 'Miocene · about 10 million years ago'],
      rules: [['📡', '聲納：在黑暗中找獵物', 'Sonar: finds prey in the dark'], ['🫁', '用肺呼吸：要上去換氣', 'Lungs: come up for air']] },
  };
  const LEVEL_TEXT = {
    cretaceous: { ico: '🦎', name: ['滄龍的大海', "The mosasaur's sea"], short: ['滄龍', 'Mosa'] },
    miocene: { ico: '🦈', name: ['巨齒鯊獵鯨魚', 'Megalodon hunts whales'], short: ['巨齒鯊', 'Meg'] },
    night: { ico: '📡', name: ['黑夜裡的聲納', 'Sonar at night'], short: ['聲納', 'Sonar'] },
    rival: { ico: '⚔️', name: ['鯨鯊搶食', 'Whale vs shark race'], short: ['搶食', 'Race'] },
    cold: { ico: '🥶', name: ['海水變冷了', 'The sea turns cold'], short: ['冷海', 'Cold'], era: ['上新世・大約 360 萬年前', 'Pliocene · about 3.6 million years ago'] },
  };
  const GOAL = {
    cretaceous: ['吃到 6 隻獵物', 'Eat 6 prey'], miocene: ['吃到 2 隻鯨魚', 'Eat 2 whales'], night: ['在黑夜裡吃到 2 隻鯨魚', 'Eat 2 whales in the dark'],
    rival: ['比巨齒鯊先吃到 2 隻鯨魚', 'Eat 2 whales before the megalodon takes 3'], cold: ['在冷海撐過 25 秒', 'Survive 25 seconds in the cold sea'],
  };
  const READY = {
    cretaceous: ['你是<b>滄龍</b>！牠不是恐龍，是<b>游回大海的大蜥蜴</b>。用手指<b>指哪裡，牠就游去哪裡</b>，吃 6 隻獵物。牠用<b>肺</b>呼吸，左上角的<b>空氣</b>快沒了就要<b>浮上海面</b>！', 'You are a <b>mosasaur</b>! Not a dinosaur, but a <b>giant lizard that went back to the sea</b>. <b>Point with your finger</b> and it swims there. Eat 6 prey. It breathes with <b>lungs</b>, so when the <b>air</b> bar runs low, <b>swim up to the surface</b>!'],
    miocene: ['你是<b>巨齒鯊</b>！牠是<b>溫血</b>的，游得快，可是<b>肚子餓得超快</b>，小魚又滑溜溜，要吃<b>大鯨魚</b>才夠。鯨魚看得到<b>紅色扇形</b>裡的東西：從牠的<b>後面或下面</b>偷偷靠近！', 'You are a <b>megalodon</b>! It is <b>warm-bodied</b> and fast, but it <b>gets hungry very quickly</b>, and small fish are slippery. It needs <b>big whales</b>. A whale can see inside its <b>red fan</b>: sneak up from <b>behind or below</b>!'],
    night: ['你是<b>梅爾維爾鯨</b>！現在是<b>黑夜</b>，什麼都看不到。按 <b>📡 聲納</b>放出聲音，聲音碰到獵物會<b>彈回來</b>，牠就會亮起來。吃到 2 隻鯨魚，也別忘了<b>換氣</b>！', 'You are <b>Livyatan</b>! It is <b>night</b> and you can see nothing. Press <b>📡 Sonar</b> to send out sound. When the sound hits prey it <b>bounces back</b> and the prey lights up. Eat 2 whales, and do not forget to <b>breathe</b>!'],
    rival: ['梅爾維爾鯨和巨齒鯊住在<b>同一片海</b>，都愛吃鯨魚！比牠先吃到 <b>2 隻鯨魚</b>，被牠吃掉 3 隻你就輸了。牠用<b>鰓</b>呼吸不用換氣，你可要算好時間浮上去。（沒有化石證明牠們打過架，這是想像的比賽！）', 'Livyatan and the megalodon lived in <b>the same seas</b> and both loved whales! Eat <b>2 whales</b> before it eats 3. It breathes with <b>gills</b> and never needs air, so time your trips to the surface. (No fossil shows they ever fought: this race is imagined!)'],
    cold: ['真實事件：大約 <b>360 萬年前</b>，海水越來越冷。鯨魚都跑到<b>冷水</b>那一邊，<b>大白鯊和虎鯨</b>也來搶食物。溫血的巨齒鯊在冷水裡要花更多力氣保暖。<b>撐過 25 秒</b>！', 'A real event: about <b>3.6 million years ago</b> the sea got colder and colder. The whales all moved to the <b>cold water</b>, and <b>great whites and orcas</b> came for the food too. Keeping warm in cold water costs the warm-bodied megalodon even more. <b>Survive 25 seconds</b>!'],
  };
  const FAIL = {
    hungry: ['<b>餓昏了！</b>肚子空空，游不動了。', '<b>Fainted from hunger!</b> The belly is empty and it cannot swim any more.'],
    air: ['<b>沒氣了！</b>咕嚕咕嚕……用肺呼吸的動物在水裡憋不了那麼久。', '<b>Out of air!</b> Glug glug… animals with lungs cannot hold their breath forever.'],
    stolen: ['<b>鯨魚被搶光了！</b>巨齒鯊不用換氣，一直在找食物。', '<b>The whales are all gone!</b> The megalodon never has to come up for air, so it kept on hunting.'],
    cold: ['<b>太冷又太餓！</b>在冷水裡保暖要花好多力氣，肚子一下就空了。', '<b>Too cold and too hungry!</b> Keeping warm in cold water takes so much energy that the belly empties fast.'],
  };
  const FIX = {
    hungry: { mosa: ['改進：別追一直逃的獵物，<b>挑近的</b>吃。', 'Fix: do not chase prey that keeps fleeing. <b>Pick the close ones</b>.'],
      meg: ['改進：小魚太滑又不夠吃，去找<b>鯨魚</b>；從牠的<b>後面或下面</b>靠近，近了再<b>衝刺</b>。', 'Fix: small fish are slippery and not enough. Go for <b>whales</b>, come from <b>behind or below</b>, and only <b>dash</b> when close.'],
      livy: ['改進：多按 <b>📡 聲納</b>找鯨魚，看到亮起來的再游過去。', 'Fix: press <b>📡 Sonar</b> often, and swim to whatever lights up.'] },
    air: ['改進：<b>空氣</b>剩一半就開始往上游，吃飽了再下去。', 'Fix: start swimming up when the <b>air</b> is half gone, then dive again.'],
    stolen: ['改進：鯨魚一出現就去追，<b>換氣</b>要快去快回。', 'Fix: go for each whale as soon as it appears, and make <b>air trips</b> quick.'],
    cold: ['改進：<b>暖水</b>那邊比較不耗力氣，等鯨魚出現再衝進冷水吃一口就回來。', 'Fix: the <b>warm water</b> costs less. Wait there, then dash into the cold for a whale and come straight back.'],
  };
  const WIN = {
    cretaceous: ['<b>過關！</b>滄龍上顎還有<b>第二排牙</b>（翼骨齒），像輸送帶一樣把獵物往喉嚨送，滑溜溜的魚也逃不掉。', '<b>Level clear!</b> The mosasaur had a <b>second row of teeth</b> on the roof of its mouth that worked like a conveyor belt, so even slippery fish could not escape.'],
    miocene: ['<b>吃飽了！</b>巨齒鯊的身體比海水暖大約 <b>7°C</b>，游得快，可是要一直吃大餐。偷襲比追著跑省力多了！', '<b>Full!</b> A megalodon was about <b>7°C</b> warmer than the water. That made it fast, but it needed big meals all the time. Sneaking up costs far less than a chase!'],
    night: ['<b>找到了！</b>聲音碰到東西會反彈回來，聽回聲就知道獵物在哪——這叫<b>回聲定位</b>。牠的親戚抹香鯨今天還在用。', '<b>Found them!</b> Sound bounces back off things, and the echo tells you where the prey is. This is called <b>echolocation</b>, and its relative the sperm whale still uses it today.'],
    rival: ['<b>你贏了這場想像的比賽！</b>梅爾維爾鯨的牙齒超過 <b>36 公分</b>，是已知最大的咬東西用的牙齒。最後一關：海水變冷了……', '<b>You won this imagined race!</b> Livyatan had teeth over <b>36 cm</b> long, the biggest biting teeth known. Last level: the sea is getting colder…'],
    cold: ['<b>你撐過來了！</b>可是真實的巨齒鯊，要在冷冷的海裡撐<b>好幾百萬年</b>，最後在大約 <b>360 萬年前</b>消失了。海洋的新霸主換成了<b>虎鯨和大白鯊</b>。', '<b>You made it!</b> But the real megalodon had to keep going for <b>millions of years</b> in cooling seas, and it disappeared about <b>3.6 million years ago</b>. <b>Orcas and great whites</b> became the new rulers of the ocean.'],
  };
  const REC = {
    mosa: { ico: '☄️', name: ['滄龍最後的一天', "The mosasaur's last day"], text: ['大約 6600 萬年前，一顆小行星撞上地球，稱霸白堊紀大海的滄龍和恐龍一起消失了。', 'About 66 million years ago an asteroid hit the Earth, and the mosasaurs that ruled the Cretaceous seas died out along with the dinosaurs.'], how: ['過第 1 關', 'Clear level 1'] },
    meg: { ico: '🌡️', name: ['溫血的巨齒鯊', 'A warm-bodied shark'], text: ['2023 年，科學家分析巨齒鯊牙齒化石裡的化學成分，發現牠的體溫比海水高大約 7°C。', 'In 2023 scientists studied the chemistry inside megalodon fossil teeth and found its body was about 7°C warmer than the water.'], how: ['過第 2 關', 'Clear level 2'] },
    livy: { ico: '📖', name: ['白鯨記的名字', 'Named after Moby-Dick'], text: ['2008 年在祕魯的沙漠找到牠的頭骨，2010 年用《白鯨記》作者梅爾維爾的名字命名。那片沙漠以前是海！', 'Its skull was found in a desert in Peru in 2008, and in 2010 it was named after Herman Melville, who wrote Moby-Dick. That desert used to be sea!'], how: ['過第 3 關', 'Clear level 3'] },
    cold: { ico: '🥶', name: ['巨齒鯊消失了', 'The megalodon disappears'], text: ['大約 360 萬年前，海水變冷、獵物變少或搬家、對手也變多，巨齒鯊從海洋裡消失了。', 'About 3.6 million years ago, with cooling seas, fewer or faraway prey and more rivals, the megalodon vanished from the oceans.'], how: ['過第 5 關', 'Clear level 5'] },
    tooth: { ico: '🦷', name: ['只剩下牙齒', 'Only the teeth are left'], text: ['鯊魚的骨架是軟骨，不容易變成化石。巨齒鯊留下來的幾乎只有牙齒，和很少的脊椎骨。', "A shark's skeleton is cartilage, which rarely becomes a fossil. Almost all that is left of the megalodon is teeth and a few backbones."], how: ['失敗一次', 'Fail once'] },
    trench: { ico: '🌊', name: ['海溝裡沒有巨齒鯊', 'No megalodon in the trench'], text: ['有人說巨齒鯊躲在馬里亞納海溝。不可能：那裡又冷又黑、食物太少，溫血又要吃很多的巨齒鯊活不下去。', 'Some say the megalodon is hiding in the Mariana Trench. Impossible: it is cold and dark with too little food for a warm-bodied shark that needed so much.'], how: ['完成牙齒偵探', 'Finish the tooth detective'] },
  };
  const PREY_NAME = { fish: ['魚', 'fish'], ammonite: ['菊石', 'ammonite'], squid: ['魷魚', 'squid'], whale: ['鯨魚', 'whale'] };
  const RIVAL_NAME = { meg: ['巨齒鯊', 'Megalodon'], white: ['大白鯊', 'Great white'], orca: ['虎鯨', 'Orca'] };
  const FOSSIL_TEXT = {
    megtooth: { name: ['三角形的大牙', 'A big triangle tooth'], why: ['三角形、邊緣有<b>鋸齒</b>，像切肉的刀——是<b>巨齒鯊</b>的牙！大的可以長到大約 18 公分，比大人的手掌還大。', 'A triangle with <b>serrated</b> edges like a meat knife: a <b>megalodon</b> tooth! The biggest are about 18 cm, larger than a grown-up’s hand.'] },
    livytooth: { name: ['又長又彎的牙', 'A long curved tooth'], why: ['又長又粗、還有很長的牙根——是<b>梅爾維爾鯨</b>的牙，超過 36 公分！牠上下兩排都有大牙，像攻城槌。', 'Long, thick and with a long root: a <b>Livyatan</b> tooth, over 36 cm! It had huge teeth in both jaws, like battering rams.'] },
    mosajaw: { name: ['一段有牙的骨頭', 'A bone with teeth'], why: ['一排尖尖的圓錐牙，旁邊還有一小排——是<b>滄龍</b>！上顎多出來的那排叫<b>翼骨齒</b>。', 'A row of pointed cone teeth with a smaller row beside it: a <b>mosasaur</b>! The extra row on the roof of the mouth is called <b>pterygoid teeth</b>.'] },
    vert: { name: ['圓圓的石餅', 'A round stone disc'], why: ['圓圓一片，中間有一圈一圈的紋路——是<b>巨齒鯊的脊椎骨</b>！鯊魚的骨頭大多是軟骨，只有牙齒和少數脊椎會變成化石。', 'Round with rings inside: a <b>megalodon backbone</b>! Most shark bones are cartilage, so only teeth and a few backbones become fossils.'] },
  };
  const WRONG = {
    mosa: ['滄龍的牙是<b>圓錐形</b>的，上顎還有第二排小牙。再看看形狀？', 'Mosasaur teeth were <b>cone-shaped</b>, with a second row of small teeth on the roof of the mouth. Look at the shape again?'],
    meg: ['鯊魚的牙是<b>扁扁的三角形</b>、邊緣有鋸齒。再看看？', 'Shark teeth are <b>flat triangles</b> with serrated edges. Look again?'],
    livy: ['鯨魚的牙<b>又長又粗</b>、有很長的牙根。再看看？', 'Whale teeth are <b>long and thick</b> with long roots. Look again?'],
  };
  const QUIZ = [
    { view: 'teeth', q: ['誰的牙齒最長？', 'Whose teeth were longest?'], a: [['🐋 梅爾維爾鯨', '🐋 Livyatan'], ['🦈 巨齒鯊', '🦈 Megalodon'], ['🦎 滄龍', '🦎 Mosasaur']], ok: 0,
      why: [['對！梅爾維爾鯨的牙超過 36 公分，大約是巨齒鯊最大的牙的兩倍長。', 'Yes! Livyatan’s teeth were over 36 cm, about twice as long as the biggest megalodon teeth.'], ['巨齒鯊的牙最大大約 18 公分。看看畫面，旁邊那顆更長！', 'The biggest megalodon teeth were about 18 cm. Look at the screen: the other one is longer!'], ['滄龍的牙比較小，牠靠的是兩排牙一起咬。', 'Mosasaur teeth were smaller. It relied on two rows biting together.']] },
    { view: 'size', q: ['誰的身體「可能」最長？', 'Whose body may have been longest?'], a: [['🦈 巨齒鯊', '🦈 Megalodon'], ['🐋 梅爾維爾鯨', '🐋 Livyatan'], ['🦎 滄龍', '🦎 Mosasaur']], ok: 0,
      why: [['對！巨齒鯊常見的估計是 15–20 公尺，有研究說最長可能到 24 公尺。可是只有牙齒和幾節脊椎，所以每個研究算出來都不一樣。', 'Right! Megalodon is usually estimated at 15–20 m, and one study says the longest may have reached 24 m. With only teeth and a few backbones, every study gets a different answer.'], ['梅爾維爾鯨大約 13.5–17.5 公尺，看看畫面上的長條。', 'Livyatan was about 13.5–17.5 m. Look at the bars on the screen.'], ['滄龍最長的估計大約 17 公尺，也有研究覺得比較短。', 'The longest mosasaur estimate is about 17 m, and some studies think it was shorter.']] },
    { view: 'size', q: ['滄龍是恐龍嗎？', 'Was the mosasaur a dinosaur?'], a: [['🦎 不是，是蜥蜴和蛇的親戚', '🦎 No, a relative of lizards and snakes'], ['🦖 是，會游泳的恐龍', '🦖 Yes, a swimming dinosaur'], ['🐟 是一種大魚', '🐟 It was a big fish']], ok: 0,
      why: [['對！滄龍是從陸地回到大海的大蜥蜴，和今天的蜥蜴、蛇是親戚。', 'Yes! Mosasaurs were giant lizards that went back to the sea, related to today’s lizards and snakes.'], ['牠和恐龍住在同一個時代，可是不是恐龍喔。', 'It lived at the same time as the dinosaurs, but it was not one.'], ['牠用肺呼吸，是爬蟲類，不是魚。', 'It breathed with lungs. It was a reptile, not a fish.']] },
    { view: 'tails', q: ['滄龍游泳的時候，尾巴怎麼擺？', 'How did a mosasaur move its tail to swim?'], a: [['↔️ 左右擺，像蜥蜴', '↔️ Side to side, like a lizard'], ['↕️ 上下擺，像鯨魚', '↕️ Up and down, like a whale'], ['🙅 不擺尾巴，用腳划', '🙅 No tail, it paddled with its feet']], ok: 0,
      why: [['對！滄龍長得有點像鯨魚，游泳卻像蜥蜴——身體和尾巴左右擺（鯊魚也是左右擺）。', 'Yes! It looked a bit like a whale but swam like a lizard, swinging its body and tail side to side (sharks do that too).'], ['上下擺的是鯨魚。滄龍是蜥蜴的親戚，是左右擺。', 'Whales swing up and down. The mosasaur, a lizard relative, swung side to side.'], ['牠有鰭狀的腳，可是主要靠尾巴推。', 'It had flippers, but its tail did most of the pushing.']] },
    { view: 'trench', q: ['巨齒鯊會躲在馬里亞納海溝，活到今天嗎？', 'Could a megalodon be hiding in the Mariana Trench today?'], a: [['🙅 不會：那裡太冷、食物太少', '🙅 No: it is too cold, with too little food'], ['😱 會，所以才沒人找到', '😱 Yes, that is why nobody has found one'], ['😴 會，牠在那裡冬眠', '😴 Yes, it is hibernating there']], ok: 0,
      why: [['對！溫血的巨齒鯊要吃好多大鯨魚，又冷又黑的深海溝養不活牠。而且化石告訴我們，牠在大約 360 萬年前就消失了。', 'Right! A warm-bodied megalodon needed lots of big whales, and a cold, dark trench could never feed it. Fossils also tell us it vanished about 3.6 million years ago.'], ['海溝又冷又黑、食物很少，溫血、超會吃的巨齒鯊在那裡會餓昏的！', 'The trench is cold and dark with little food. A warm-bodied, hungry megalodon would faint from hunger there!'], ['鯊魚不會冬眠喔，巨齒鯊要一直吃東西。', 'Sharks do not hibernate. A megalodon had to keep eating.']] },
  ];

  // ---------- 狀態 ----------
  let records = load('kidsci-seamonster-records', []).filter((k) => REC[k]);
  let best = load('kidsci-seamonster-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let digDone = !!load('kidsci-seamonster-dig', false);
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => best[i] > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const hg = { lv: 0, w: null, stage: 'ready', target: null, keys: { x: 0, y: 0, sprint: false }, held: { sprint: false }, ping: false, demo: false, auto: false, tries: 1, fails: 0, hints: {}, result: null, endT: 0, fresh: null, showRec: null, chomp: 0, slow: 0, stars: 0, notes: {}, note: '', noteT: 0, scale: 1, acc: 0 };
  const COLS = 40, ROWS = 24;
  const dig = { stage: 'dig', grid: new Uint8Array(COLS * ROWS).fill(1), found: [], matched: [], cur: null, wrong: null, q: 0, picked: null, qwrong: null, show: null, brushing: false, last: null };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); hg.fresh = id; save('kidsci-seamonster-records', records);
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
  // 海怪的聲音
  function chompSnd(big) { burst('bandpass', big ? 500 : 900, big ? 160 : 300, 0.16, big ? 0.5 : 0.3, 0, 1.2); tone('square', big ? 120 : 200, big ? 60 : 110, 0.12, big ? 0.16 : 0.1); try { if (!reduce && navigator.vibrate) navigator.vibrate(big ? 60 : 25); } catch { /* 沒關係 */ } }
  function bubbleSnd() { for (let k = 0; k < 4; k++) tone('sine', rnd(300, 600), rnd(700, 1100), 0.08, 0.05, k * 0.06); }
  function pingSnd() { tone('sine', 2200, 1900, 0.18, 0.08); tone('sine', 2200, 1900, 0.3, 0.03, 0.12); }
  function echoSnd() { tone('sine', 1700, 1500, 0.1, 0.04); }
  function sadSnd() { tone('triangle', 420, 140, 0.9, 0.16); tone('triangle', 300, 100, 1.1, 0.12, 0.25); }
  function alertSnd() { tone('sine', 900, 1500, 0.12, 0.05); }
  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小、換位置
  const view = { x0: -410, x1: 410, y0: -64, y1: M.H + 34 };
  let cam = { s: 1, ox: 0, oy: 0 };
  function huntView(W) { return { x0: -W - 6, x1: W + 6, y0: W < 400 ? -84 : -64, y1: M.H + 34 }; } // 窄螢幕：天空多留一點，放一排小表
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  const arenaW = () => (cw / Math.max(1, ch) < 1.3 ? 280 : 400);
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    if (hg.stage === 'ready' && hg.w && hg.w.W !== arenaW()) newWorld();
    if (hg.w) Object.assign(view, huntView(hg.w.W));
    fit();
  }
  function world() { const j = shake > 0 ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(sx(x), lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, sy(y));
    ctx.fillStyle = color; ctx.fillText(text, px, sy(y));
    world();
  }
  /** 螢幕座標的字（HUD、牙齒偵探用） */
  function stext(text, x, y, { size = 13, color = '#fff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, x, y); }
    ctx.fillStyle = color; ctx.fillText(text, x, y);
  }
  // 飄字：同樣的字還在飄就不重複；同一時間的飄字往下錯開，不會疊在一起
  const floats = [];
  function floatText(text, x, y, scr = false) {
    const box = $('#float'); if (!box) return;
    const now = performance.now();
    for (let i = floats.length - 1; i >= 0; i--) if (now - floats[i].t > 1100 || !floats[i].el.isConnected) floats.splice(i, 1);
    if (floats.some(f => f.text === text)) return;
    const left = clamp(scr ? x : sx(x), 90, cw - 90);
    let top = clamp(scr ? y : sy(y), 110, ch - 40);
    for (let k = 0; k < 6 && floats.some(f => Math.abs(f.top - top) < 40 && Math.abs(f.left - left) < 180); k++) top += 42;
    top = Math.min(top, ch - 30);
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${left}px`; el.style.top = `${top}px`;
    box.append(el); floats.push({ el, text, t: now, left, top }); setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子：泡泡、閃光、彩帶 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'bubble') { p.vy -= 60 * dt; p.vx *= 1 - dt; p.x += Math.sin(p.life * 9 + p.rot) * 12 * dt; if (p.y < 0) p.life = 0; }
      else if (p.kind === 'confetti') { p.vy += 90 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; }
      else if (p.kind === 'snow') { p.vy = 14; p.x += Math.sin(p.life * 2 + p.rot) * 8 * dt; }
      else if (p.kind === 'crumb') { p.vy += 60 * dt; p.vx *= 1 - dt * 2; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'bubble') { ctx.strokeStyle = `rgba(220,245,255,${0.8 * Math.min(1, a * 2)})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); ctx.fillStyle = `rgba(255,255,255,${0.5 * a})`; ctx.beginPath(); ctx.arc(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.3, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col || `rgba(255,236,150,${a})`; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (p.kind === 'snow') { ctx.fillStyle = `rgba(235,248,255,${0.7 * Math.min(1, a * 3)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'crumb') { ctx.fillStyle = p.col; ctx.globalAlpha = Math.min(1, a * 2); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    }
  }
  function bubbles(x, y, n = 8, spread = 14) { for (let i = 0; i < n; i++) puff(x + rnd(-spread, spread), y + rnd(-spread, spread), rnd(-20, 20), rnd(-40, -10), 'bubble', rnd(2, 5), rnd(0.8, 1.8)); }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 80; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 260); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function sparkle(x, y, col, n = 14) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 160); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3.5), rnd(0.3, 0.7), col); } }

  // ---------- 畫海怪 ----------
  // 身體：從鼻子（s=0，x=+L/2）到尾巴（s=1，x=-L/2），prof(s) 回傳 [上半高, 下半高]，wave 是上下擺的大小（鯨魚）
  function bodyPath(L, prof, wave, ph) {
    const N = 22, up = [], dn = [];
    for (let i = 0; i <= N; i++) {
      const s = i / N, x = L / 2 - s * L, dy = wave * s * s * Math.sin(ph - s * 3.2), [a, b] = prof(s);
      up.push([x, dy - a]); dn.push([x, dy + b]);
    }
    ctx.beginPath(); ctx.moveTo(up[0][0], up[0][1]);
    for (const [x, y] of up) ctx.lineTo(x, y);
    for (let i = dn.length - 1; i >= 0; i--) ctx.lineTo(dn[i][0], dn[i][1]);
    ctx.closePath();
    return (s) => wave * s * s * Math.sin(ph - s * 3.2);
  }
  function grad(top, bottom, h) { const g = ctx.createLinearGradient(0, -h, 0, h); g.addColorStop(0, top); g.addColorStop(0.55, top); g.addColorStop(0.6, bottom); g.addColorStop(1, bottom); return g; }
  function eye(x, y, r = 3.2, mad = false) {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#10161f'; ctx.beginPath(); ctx.arc(x + r * 0.25, y, r * 0.6, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + r * 0.4, y - r * 0.3, r * 0.22, 0, 7); ctx.fill();
    if (mad) { ctx.strokeStyle = '#10161f'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - r * 1.3, y - r * 1.5); ctx.lineTo(x + r * 1.2, y - r * 0.9); ctx.stroke(); }
  }
  function dizzy(x, y) { ctx.strokeStyle = '#10161f'; ctx.lineWidth = 1.8; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x - 3, y - 3 * d); ctx.lineTo(x + 3, y + 3 * d); ctx.stroke(); } }
  /** 滄龍：長長的鱷魚嘴、四片鰭、往下彎的尾鰭；尾巴左右擺（從旁邊看，尾鰭一下寬一下窄） */
  function drawMosa(L, ph, open, dead) {
    const fl = Math.sin(ph * 1.3);
    // 尾鰭（往下的大片）：左右擺，看起來寬窄在變
    const k = 0.45 + 0.55 * Math.abs(Math.cos(ph));
    ctx.fillStyle = '#4c6b5a';
    ctx.beginPath(); ctx.moveTo(-L * 0.42, -2); ctx.quadraticCurveTo(-L * 0.56, -10 * k, -L * 0.6, -14 * k); ctx.lineTo(-L * 0.52, 2); ctx.quadraticCurveTo(-L * 0.58, 22 * k, -L * 0.52, 30 * k); ctx.quadraticCurveTo(-L * 0.44, 12, -L * 0.4, 4); ctx.fill();
    // 後面的鰭
    for (const [x, d] of [[L * 0.2, 1], [-L * 0.12, 0.8]]) { ctx.fillStyle = '#3f5a4c'; ctx.beginPath(); ctx.ellipse(x - 8, 10 + 4 * fl * d, 14 * d, 5, 0.6 + fl * 0.3, 0, 7); ctx.fill(); }
    bodyPath(L * 0.86, (s) => { const h = s < 0.12 ? mix(3, 9, s / 0.12) : s < 0.3 ? mix(9, 13, (s - 0.12) / 0.18) : s < 0.55 ? 13 : mix(13, 3, (s - 0.55) / 0.45); return [h, h * 1.05]; }, 0, ph);
    ctx.fillStyle = grad('#6f9a7e', '#e3dcb5', 14); ctx.fill();
    ctx.strokeStyle = 'rgba(30,50,40,.35)'; ctx.lineWidth = 1; ctx.stroke();
    // 背上的斑紋
    ctx.fillStyle = 'rgba(40,70,55,.35)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(L * 0.1 - i * 13, -9 + i * 0.8, 4, 2, 0, 0, 7); ctx.fill(); }
    // 嘴：上顎和下巴（張開時下巴往下轉）
    const hx = L * 0.43, a = open * 0.42;
    ctx.save(); ctx.translate(hx - 30, 3); ctx.rotate(a);
    ctx.fillStyle = '#d9d1a8'; ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(34, 0); ctx.lineTo(30, 5); ctx.lineTo(0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(4 + i * 5, -1); ctx.lineTo(6.5 + i * 5, -5 * (open > 0.1 ? 1 : 0.4)); ctx.lineTo(9 + i * 5, -1); ctx.fill(); }
    ctx.restore();
    if (open > 0.1) { // 張開嘴：看到上顎的兩排牙
      ctx.fillStyle = '#7a2e36'; ctx.beginPath(); ctx.moveTo(hx - 30, 2); ctx.lineTo(hx + 4, 1); ctx.lineTo(hx - 30 + 34 * Math.cos(a), 3 + 34 * Math.sin(a)); ctx.fill();
      ctx.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(hx - 26 + i * 5, 1); ctx.lineTo(hx - 23.5 + i * 5, 6); ctx.lineTo(hx - 21 + i * 5, 1); ctx.fill(); }
      ctx.fillStyle = '#ffe9a8'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(hx - 36 + i * 4, 3); ctx.lineTo(hx - 34 + i * 4, 7); ctx.lineTo(hx - 32 + i * 4, 3); ctx.fill(); }
    }
    if (dead) dizzy(hx - 20, -5); else eye(hx - 20, -5, 3.2);
    // 前面的鰭
    ctx.fillStyle = '#4c6b5a'; ctx.beginPath(); ctx.ellipse(L * 0.22, 12 + 3 * fl, 16, 5.5, 0.7 - fl * 0.3, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-L * 0.1, 11 - 3 * fl, 12, 4.5, 0.7 + fl * 0.3, 0, 7); ctx.fill();
  }
  /** 鯊魚（巨齒鯊、大白鯊）：上灰下白、背鰭、半月形尾巴左右擺 */
  function drawShark(L, ph, open, dead, pal = { top: '#7f8c99', belly: '#eef1f2', fin: '#6b7784' }) {
    const k = 0.35 + 0.65 * Math.abs(Math.cos(ph * 1.2));
    ctx.fillStyle = pal.fin;
    ctx.beginPath(); ctx.moveTo(-L * 0.42, 0); ctx.quadraticCurveTo(-L * 0.5, -14 * k, -L * 0.56, -28 * k); ctx.lineTo(-L * 0.5, -2); ctx.lineTo(-L * 0.56, 22 * k); ctx.quadraticCurveTo(-L * 0.48, 10 * k, -L * 0.42, 4); ctx.fill();
    bodyPath(L * 0.86, (s) => { const h = s < 0.18 ? mix(4, 15, Math.sqrt(s / 0.18)) : s < 0.5 ? mix(15, 13, (s - 0.18) / 0.32) : mix(13, 3, (s - 0.5) / 0.5); return [h, h * 0.95]; }, 0, ph);
    ctx.fillStyle = grad(pal.top, pal.belly, 15); ctx.fill();
    // 背鰭、胸鰭
    ctx.fillStyle = pal.fin;
    ctx.beginPath(); ctx.moveTo(L * 0.08, -13); ctx.lineTo(-L * 0.04, -32); ctx.quadraticCurveTo(-L * 0.08, -18, -L * 0.14, -11); ctx.fill();
    ctx.beginPath(); ctx.moveTo(L * 0.14, 8); ctx.lineTo(L * 0.0, 26 + 2 * Math.sin(ph)); ctx.lineTo(L * 0.02, 10); ctx.fill();
    // 鰓裂
    ctx.strokeStyle = 'rgba(40,50,60,.45)'; ctx.lineWidth = 1.2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(L * 0.22 - i * 4, -5); ctx.lineTo(L * 0.21 - i * 4, 6); ctx.stroke(); }
    const hx = L * 0.43;
    if (open > 0.1) {
      const a = open * 0.5;
      ctx.fillStyle = '#6a2430'; ctx.beginPath(); ctx.moveTo(hx - 22, 4); ctx.lineTo(hx - 2, 3); ctx.lineTo(hx - 22 + 24 * Math.cos(a), 4 + 24 * Math.sin(a)); ctx.fill();
      ctx.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(hx - 20 + i * 4, 3); ctx.lineTo(hx - 18 + i * 4, 8); ctx.lineTo(hx - 16 + i * 4, 3); ctx.fill(); }
      for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5, x = hx - 22 + 22 * t * Math.cos(a), y = 4 + 22 * t * Math.sin(a); ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.lineTo(x, y - 4); ctx.lineTo(x + 2, y); ctx.fill(); }
    } else { ctx.strokeStyle = 'rgba(40,30,40,.6)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(hx - 22, 5); ctx.quadraticCurveTo(hx - 10, 7, hx - 2, 3); ctx.stroke(); }
    if (dead) dizzy(hx - 12, -4); else eye(hx - 12, -4, 2.6, true);
  }
  /** 梅爾維爾鯨：方方的大頭、上下都有大牙、水平的尾鰭上下擺 */
  function drawLivy(L, ph, open, dead) {
    const fy = 16 * Math.sin(ph);
    const yOf = bodyPath(L * 0.9, (s) => { const h = s < 0.05 ? mix(10, 17, s / 0.05) : s < 0.4 ? 17 : s < 0.75 ? mix(17, 9, (s - 0.4) / 0.35) : mix(9, 3, (s - 0.75) / 0.25); return [h, h]; }, 10, ph);
    ctx.fillStyle = grad('#5b5a67', '#b7b2ba', 17); ctx.fill();
    // 尾鰭（水平）：上下擺
    const tx = -L * 0.45, ty = yOf(1);
    ctx.fillStyle = '#4b4a56'; ctx.beginPath(); ctx.moveTo(tx + 4, ty); ctx.quadraticCurveTo(tx - 10, ty - 4 + fy * 0.2, tx - 20, ty - 12 + fy * 0.3); ctx.quadraticCurveTo(tx - 12, ty + fy * 0.1, tx - 20, ty + 12 + fy * 0.3); ctx.quadraticCurveTo(tx - 8, ty + 4, tx + 4, ty); ctx.fill();
    // 鰭
    ctx.beginPath(); ctx.ellipse(L * 0.14, 15, 12, 4, 0.5 + 0.2 * Math.sin(ph), 0, 7); ctx.fill();
    // 皺皺的皮膚
    ctx.strokeStyle = 'rgba(30,30,40,.25)'; ctx.lineWidth = 1; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-L * 0.05 - i * 9, -12 + i); ctx.lineTo(-L * 0.08 - i * 9, -5 + i); ctx.stroke(); }
    const hx = L * 0.45, a = open * 0.5;
    // 下巴和大牙
    ctx.save(); ctx.translate(hx - 40, 7); ctx.rotate(a);
    ctx.fillStyle = '#9d97a2'; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(42, -1); ctx.quadraticCurveTo(44, 6, 36, 8); ctx.lineTo(0, 8); ctx.fill();
    ctx.fillStyle = '#fff8e6'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(8 + i * 7, -1); ctx.quadraticCurveTo(10 + i * 7, -10, 13 + i * 7, -11); ctx.lineTo(13 + i * 7, -1); ctx.fill(); }
    ctx.restore();
    if (open > 0.1) {
      ctx.fillStyle = '#5c2230'; ctx.beginPath(); ctx.moveTo(hx - 40, 6); ctx.lineTo(hx + 2, 6); ctx.lineTo(hx - 40 + 42 * Math.cos(a), 7 + 42 * Math.sin(a)); ctx.fill();
      ctx.fillStyle = '#fff8e6'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(hx - 34 + i * 7, 6); ctx.quadraticCurveTo(hx - 32 + i * 7, 15, hx - 29 + i * 7, 16); ctx.lineTo(hx - 29 + i * 7, 6); ctx.fill(); }
    }
    if (dead) dizzy(hx - 30, -4); else eye(hx - 30, -4, 2.8);
    // 噴氣孔
    ctx.fillStyle = '#3a3944'; ctx.beginPath(); ctx.ellipse(hx - 6, -15, 3, 1.5, 0, 0, 7); ctx.fill();
  }
  /** 虎鯨（對手）：黑白、高高的背鰭、尾鰭上下擺 */
  function drawOrca(L, ph) {
    const fy = 10 * Math.sin(ph);
    const yOf = bodyPath(L * 0.9, (s) => { const h = s < 0.15 ? mix(5, 13, Math.sqrt(s / 0.15)) : s < 0.55 ? 13 : mix(13, 3, (s - 0.55) / 0.45); return [h, h]; }, 6, ph);
    ctx.fillStyle = grad('#15171d', '#f2f2f2', 13); ctx.fill();
    ctx.fillStyle = '#15171d'; ctx.beginPath(); ctx.moveTo(L * 0.02, -12); ctx.lineTo(-L * 0.06, -36); ctx.quadraticCurveTo(-L * 0.1, -20, -L * 0.16, -11); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(L * 0.3, -5, 6, 3, 0, 0, 7); ctx.fill();
    const tx = -L * 0.45, ty = yOf(1);
    ctx.fillStyle = '#15171d'; ctx.beginPath(); ctx.moveTo(tx + 4, ty); ctx.lineTo(tx - 14, ty - 9 + fy * 0.3); ctx.lineTo(tx - 9, ty + fy * 0.2); ctx.lineTo(tx - 14, ty + 9 + fy * 0.3); ctx.fill();
    eye(L * 0.36, -2, 1.8);
  }

  // ---------- 畫獵物 ----------
  function drawFish(r, ph, col = '#b9d4e6') {
    const k = Math.sin(ph * 9) * 4;
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.3, r * 0.6, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-r * 1.1, 0); ctx.lineTo(-r * 2, -r * 0.7 + k); ctx.lineTo(-r * 2, r * 0.7 + k); ctx.fill();
    ctx.fillStyle = 'rgba(60,90,120,.5)'; ctx.beginPath(); ctx.ellipse(0, -r * 0.2, r * 1.1, r * 0.25, 0, 0, 7); ctx.fill();
    eye(r * 0.75, -r * 0.1, r * 0.22);
  }
  function drawAmmonite(r, ph) {
    ctx.fillStyle = '#e8b56c'; ctx.beginPath(); ctx.arc(-r * 0.2, 0, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#9b6a2b'; ctx.lineWidth = 1.4; ctx.beginPath();
    for (let a = 0; a < 12; a += 0.2) { const rr = r * Math.pow(0.82, a); ctx.lineTo(-r * 0.2 + Math.cos(-a) * rr, Math.sin(-a) * rr); } ctx.stroke();
    for (let i = 0; i < 8; i++) { const a = i * 0.8; ctx.beginPath(); ctx.moveTo(-r * 0.2 + Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55); ctx.lineTo(-r * 0.2 + Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); }
    ctx.strokeStyle = '#c9876f'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(r * 0.7, -3 + i * 2); ctx.quadraticCurveTo(r * 1.3, -4 + i * 3 + Math.sin(ph * 4 + i) * 3, r * 1.8, -2 + i * 3); ctx.stroke(); }
    eye(r * 0.65, -r * 0.45, r * 0.2);
  }
  function drawSquid(r, ph) {
    ctx.fillStyle = '#e99aa8'; ctx.beginPath(); ctx.moveTo(r * 1.6, 0); ctx.quadraticCurveTo(r * 0.6, -r * 0.8, -r * 0.4, -r * 0.5); ctx.lineTo(-r * 0.4, r * 0.5); ctx.quadraticCurveTo(r * 0.6, r * 0.8, r * 1.6, 0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(r * 1.6, 0); ctx.lineTo(r * 1.1, -r * 0.8); ctx.lineTo(r * 1.0, 0); ctx.lineTo(r * 1.1, r * 0.8); ctx.fill();
    ctx.strokeStyle = '#d27d8e'; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-r * 0.4, -3 + i * 1.5); ctx.quadraticCurveTo(-r * 1.2, -4 + i * 2 + Math.sin(ph * 6 + i) * 3, -r * 2, -5 + i * 2.5); ctx.stroke(); }
    eye(-r * 0.1, -r * 0.1, r * 0.22);
  }
  /** 鬚鯨（獵物）：藍灰色、喉嚨有一條一條的褶皺、尾鰭上下擺 */
  function drawWhale(r, ph) {
    const L = r * 3.4, fy = 9 * Math.sin(ph * 1.6);
    const yOf = bodyPath(L, (s) => { const h = s < 0.1 ? mix(5, 12, Math.sqrt(s / 0.1)) : s < 0.5 ? mix(12, 13, (s - 0.1) / 0.4) : mix(13, 3, (s - 0.5) / 0.5); return [h * r / 34, h * 1.1 * r / 34]; }, 5, ph * 1.6);
    ctx.fillStyle = grad('#5b7896', '#c9d7e2', 13); ctx.fill();
    ctx.strokeStyle = 'rgba(80,100,120,.5)'; ctx.lineWidth = 1; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(L * 0.44 - 4, 4 + i * 2); ctx.lineTo(L * 0.1, 6 + i * 2); ctx.stroke(); }
    ctx.fillStyle = '#4d6782'; ctx.beginPath(); ctx.moveTo(-L * 0.18, -11); ctx.lineTo(-L * 0.24, -18); ctx.lineTo(-L * 0.26, -10); ctx.fill();
    ctx.beginPath(); ctx.ellipse(L * 0.14, 11, 12, 3.5, 0.5, 0, 7); ctx.fill();
    const tx = -L / 2, ty = yOf(1);
    ctx.beginPath(); ctx.moveTo(tx + 4, ty); ctx.lineTo(tx - 14, ty - 9 + fy * 0.4); ctx.lineTo(tx - 9, ty + fy * 0.3); ctx.lineTo(tx - 14, ty + 9 + fy * 0.4); ctx.fill();
    eye(L * 0.32, 1, 2);
  }
  function drawPrey(q, alpha = 1) {
    const P = M.PREY[q.kind];
    ctx.save(); ctx.translate(q.x, q.y); ctx.scale(q.dir, 1); ctx.globalAlpha = alpha;
    if (q.kind === 'fish') drawFish(P.r, q.ph); else if (q.kind === 'ammonite') drawAmmonite(P.r, q.ph); else if (q.kind === 'squid') drawSquid(P.r, q.ph); else drawWhale(P.r, q.ph);
    ctx.restore(); ctx.globalAlpha = 1;
  }

  // ---------- 玩法一：史前海洋霸主 ----------
  const DT = 1 / 60; // 和模型的 simulate 一樣
  const lvNow = () => M.level(hg.lv);
  const spNow = () => lvNow().sp;
  let demoSeed = null;
  function newWorld(seed) { hg.w = M.createWorld(hg.lv, { W: arenaW(), seed: seed ?? Math.floor(Math.random() * 1e9) }); Object.assign(view, huntView(hg.w.W)); fit(); }
  function resetHunt() {
    Object.assign(hg, { stage: 'ready', result: null, endT: 0, demo: false, auto: false, target: null, chomp: 0, slow: 0, acc: 0, noteT: 0, ping: false });
    hg.keys = { x: 0, y: 0, sprint: false }; hg.held = { sprint: false };
    parts.length = 0; stopRoar(); newWorld();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || hg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); hg.lv = i; hg.tries = 1; hg.fails = 0; hg.showRec = null; hg.notes = {}; resetHunt(); pop(560, 0.1); renderPanel();
  }
  /** 示範要一定成功：先在模型裡試幾個種子，挑一個隊長會過關的 */
  function goodSeed() {
    for (let s = 1; s < 40; s++) { const r = M.simulate(hg.lv, M.autopilot, { W: arenaW(), seed: s }); if (r.result === 'ok') return s; }
    return 1;
  }
  function startHunt(demo = false) {
    if (hg.stage === 'play') return;
    ac(); if (hg.stage !== 'ready' || demo) { const keepDemo = demo; resetHunt(); if (keepDemo) newWorld(goodSeed()); }
    hg.demo = !!demo; hg.stage = 'play'; hg.showRec = null; hg.fresh = null;
    tone('sine', 300, 700, 0.35, 0.1); bubbles(hg.w.p.x, hg.w.p.y, 12, 30);
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (hg.stage === 'play') return; hg.tries++; resetHunt(); startHunt(); }
  function demo() { if (hg.stage === 'play') return; startHunt(true); }
  function ping() { if (hg.stage !== 'play' || hg.demo || !M.SPECIES[spNow()].sonar) return; ac(); hg.ping = true; }
  function finish(r) {
    hg.result = r; hg.endT = 0; stopRoar(); hg.held = { sprint: false }; hg.keys = { x: 0, y: 0, sprint: false };
    const w = hg.w, p = w.p;
    if (r === 'ok') {
      hg.stage = 'win';
      confetti(p.x, p.y - 30); ding(); setTimeout(ding, 260); setTimeout(() => tone('sine', 660, 990, 0.4, 0.1), 520);
      floatText(T('過關！', 'Level clear!'), p.x, p.y - 60);
      hg.stars = M.stars(hg.lv, w.t, p.energy);
      if (!hg.demo) {
        if (!best[hg.lv] || hg.stars > best[hg.lv]) { best[hg.lv] = hg.stars; save('kidsci-seamonster-stars', best); }
        const id = { cretaceous: 'mosa', miocene: 'meg', night: 'livy', cold: 'cold' }[lvNow().id];
        if (id) unlock(id);
      }
    } else {
      hg.stage = 'fail'; hg.fails++;
      if (!hg.demo) { hg.hints[hg.lv] = true; unlock('tooth'); }
      sadSnd(); if (r === 'air') { bubbles(p.x, p.y, 26, 30); bubbleSnd(); }
      if (r === 'stolen') boom(0.3);
      floatText({ hungry: T('餓昏了！', 'Fainted!'), air: T('沒氣了！', 'Out of air!'), stolen: T('被搶光了！', 'All gone!'), cold: T('好冷好餓！', 'Too cold!') }[r], p.x, p.y - 50);
    }
    renderPanel();
  }
  function handleEvents(ev) {
    const w = hg.w, S = M.SPECIES[spNow()];
    for (const e of ev) {
      if (e.type === 'eat') {
        hg.chomp = 0.35; chompSnd(e.kind === 'whale'); sparkle(e.x, e.y, e.kind === 'whale' ? '#ffd34d' : '#fff3c4', e.kind === 'whale' ? 22 : 12);
        for (let i = 0; i < 6; i++) puff(e.x, e.y, rnd(-50, 50), rnd(-60, 10), 'crumb', rnd(1.5, 3), rnd(0.5, 1), '#f2c9a0');
        bubbles(e.x, e.y, 6);
        if (e.kind === 'whale') { if (!reduce) { shake = 0.3; hg.slow = 0.55; } floatText(T(`🐋 +${Math.round(e.gain * 100)}%`, `🐋 +${Math.round(e.gain * 100)}%`), e.x, e.y - 30); }
        else if (e.grip && !hg.notes.grip) { hg.notes.grip = true; floatText(T('雙排牙咬住！', 'Double teeth grip!'), e.x, e.y - 30); }
        else floatText(`+${Math.round(e.gain * 100)}%`, e.x, e.y - 20);
      } else if (e.type === 'slip') {
        tone('sine', 700, 300, 0.25, 0.08); floatText(T('溜走了！', 'Slipped away!'), e.x, e.y - 20); hg.note = 'slip'; hg.noteT = 2.6;
      } else if (e.type === 'spotted') {
        if (e.kind === 'whale' || hg.lv <= 1) alertSnd();
        if (e.kind === 'whale') { hg.note = 'spotted'; hg.noteT = 2.4; }
      } else if (e.type === 'breathe') { bubbleSnd(); bubbles(w.p.x + w.p.face * S.len * 0.3, 4, 10, 10); for (let i = 0; i < 10; i++) puff(w.p.x + w.p.face * 30 + rnd(-6, 6), -2, rnd(-30, 30), rnd(-120, -60), 'spark', rnd(1.5, 3), rnd(0.5, 0.9), 'rgba(230,248,255,.9)'); }
      else if (e.type === 'ping') pingSnd();
      else if (e.type === 'echo') { echoSnd(); }
      else if (e.type === 'stolen') { tone('sawtooth', 220, 110, 0.3, 0.06); if (e.kind === 'whale') { floatText(T(`${L(RIVAL_NAME[e.by])}搶走了！`, `${L(RIVAL_NAME[e.by])} took it!`), e.x, e.y - 30); hg.note = 'stolen'; hg.noteT = 2.6; } sparkle(e.x, e.y, '#ff9a8a', 10); }
      else if (e.type === 'end') finish(e.result);
    }
  }
  function huntInput() {
    const w = hg.w, p = w.p;
    let tx = null, ty = null;
    if (hg.keys.x || hg.keys.y) { const d = Math.hypot(hg.keys.x, hg.keys.y); tx = p.x + (hg.keys.x / d) * 120; ty = p.y + (hg.keys.y / d) * 120; hg.target = null; }
    else if (hg.target) { tx = hg.target.x; ty = hg.target.y; }
    const out = { tx, ty, sprint: hg.held.sprint || hg.keys.sprint, ping: hg.ping };
    hg.ping = false;
    return out;
  }
  let airBeep = 0;
  function stepHunt(dtReal) {
    stepParts(dtReal);
    hg.chomp = Math.max(0, hg.chomp - dtReal); hg.noteT = Math.max(0, hg.noteT - dtReal);
    let dt = dtReal * hg.scale;
    if (hg.slow > 0) { hg.slow -= dtReal; dt *= 0.35; }
    const w = hg.w; if (!w) return;
    if (hg.stage === 'play') {
      const auto = hg.demo || hg.auto, user = auto ? null : huntInput();
      hg.acc += dt;
      while (hg.acc >= DT && hg.stage === 'play') {
        hg.acc -= DT;
        // 示範：每一步都問隊長（和模型裡的 simulate 一樣，所以挑好的種子一定會過關）
        const inp = auto ? M.autopilot(w) : user;
        const ev = M.step(w, inp, DT); if (user) user.ping = false;
        handleEvents(ev);
      }
      if (hg.stage === 'play') {
        const p = w.p, S = M.SPECIES[spNow()];
        if (p.sprint) { setRoar(0.22, 380); if (Math.random() < dtReal * 30) puff(p.x - p.face * S.len * 0.5, p.y + rnd(-6, 6), -p.face * rnd(20, 60), rnd(-10, 10), 'bubble', rnd(1.5, 3), rnd(0.4, 0.9)); }
        else setRoar(0, 200, 0.25);
        if (S.air && p.air < 0.3 && p.y > M.SURFACE) { airBeep -= dtReal; if (airBeep <= 0) { airBeep = 0.9; tone('sine', 520, 520, 0.08, 0.05); } if (Math.random() < dtReal * 6) puff(p.x + p.face * S.len * 0.4, p.y - 6, 0, -30, 'bubble', rnd(1.5, 2.5), rnd(0.6, 1)); }
        if (lvNow().cold !== undefined && Math.random() < dtReal * 14) puff(rnd(lvNow().cold, w.W), rnd(-10, M.H), 0, 14, 'snow', rnd(1, 2.2), rnd(3, 6));
        if (Math.random() < dtReal * 3) puff(rnd(-w.W, w.W), M.H - 10, 0, -30, 'bubble', rnd(1, 2), rnd(2, 4));
      }
    } else if (hg.stage === 'win' || hg.stage === 'fail') {
      hg.endT += dtReal;
      const p = w.p;
      if (hg.result === 'hungry' || hg.result === 'cold') { p.y = Math.min(M.H - 20, p.y + 22 * dtReal); }
      if (hg.result === 'air') { p.y = Math.max(-4, p.y - 40 * dtReal); }
      // 獵物和對手繼續游
      for (const q of w.prey) { q.ph += dtReal; q.x += q.dir * q.v * 0.5 * dtReal; }
      for (const r of w.rivals) { r.x += r.vx * 0.3 * dtReal; }
    }
    updateHunt();
  }
  function drawSea() {
    const lv = lvNow(), w = hg.w, W = w.W;
    const night = !!lv.dark;
    // 天空
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, Math.max(1, sy(0)));
    if (night) { g.addColorStop(0, '#020613'); g.addColorStop(1, '#0e1a38'); }
    else if (lv.id === 'cretaceous') { g.addColorStop(0, '#f6b77a'); g.addColorStop(1, '#ffe1b0'); }
    else if (lv.cold !== undefined) { g.addColorStop(0, '#9fb9d4'); g.addColorStop(1, '#e4eef6'); }
    else { g.addColorStop(0, '#5fa6dc'); g.addColorStop(1, '#bfe3f4'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, Math.max(0, sy(0)) + 2);
    // 海水
    const sea = ctx.createLinearGradient(0, sy(0), 0, sy(M.H));
    if (night) { sea.addColorStop(0, '#0d2442'); sea.addColorStop(1, '#030914'); }
    else if (lv.id === 'cretaceous') { sea.addColorStop(0, '#2fa6a0'); sea.addColorStop(0.6, '#13586e'); sea.addColorStop(1, '#0a2b40'); }
    else { sea.addColorStop(0, '#2a8fc4'); sea.addColorStop(0.6, '#145079'); sea.addColorStop(1, '#08233d'); }
    ctx.fillStyle = sea; ctx.fillRect(0, sy(0), cw, ch - sy(0));
    world();
    if (night) { // 月亮和星星
      ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(W * 0.6, -36, 12, 0, 7); ctx.fill();
      ctx.fillStyle = '#0a1430'; ctx.beginPath(); ctx.arc(W * 0.6 + 5, -39, 10, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 18; i++) { const x = ((i * 137) % (2 * W)) - W, y = -12 - ((i * 53) % 46); ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(time + i)); ctx.fillRect(x, y, 1.5, 1.5); } ctx.globalAlpha = 1;
    } else if (lv.id === 'cretaceous') { // 遠方的火山島和翼龍
      ctx.fillStyle = '#b77d5e'; ctx.beginPath(); ctx.moveTo(-W * 0.9, 0); ctx.lineTo(-W * 0.7, -40); ctx.lineTo(-W * 0.62, -36); ctx.lineTo(-W * 0.45, 0); ctx.fill();
      ctx.strokeStyle = '#5b3a2e'; ctx.lineWidth = 2; for (const [x, y] of [[W * 0.3, -40], [W * 0.42, -30]]) { const fx = x + Math.sin(time * 0.4) * 30, f = Math.sin(time * 6) * 5; ctx.beginPath(); ctx.moveTo(fx - 10, y - f); ctx.lineTo(fx, y); ctx.lineTo(fx + 10, y - f); ctx.stroke(); }
    } else { // 雲
      ctx.fillStyle = 'rgba(255,255,255,.75)'; for (const [x, y, r] of [[-W * 0.5, -36, 18], [W * 0.2, -44, 14], [W * 0.7, -30, 16]]) { const cx = ((x + time * 6 + W + 60) % (2 * W + 120)) - W - 60; ctx.beginPath(); ctx.arc(cx, y, r, 0, 7); ctx.arc(cx + r, y + 4, r * 0.7, 0, 7); ctx.arc(cx - r, y + 4, r * 0.7, 0, 7); ctx.fill(); }
    }
    // 冷海：右邊是冷水
    if (lv.cold !== undefined) {
      ctx.fillStyle = 'rgba(200,235,255,.16)'; ctx.fillRect(lv.cold, 0, W - lv.cold + 10, M.H);
      ctx.fillStyle = 'rgba(255,200,120,.08)'; ctx.fillRect(-W - 10, 0, lv.cold + W + 10, M.H);
      ctx.fillStyle = '#eef7ff'; for (const [x, w2] of [[lv.cold + 60, 50], [lv.cold + 170, 70], [W - 40, 40]]) { ctx.beginPath(); ctx.moveTo(x - w2 / 2, 0); ctx.lineTo(x - w2 / 2 + 6, -8); ctx.lineTo(x + w2 / 2 - 4, -6); ctx.lineTo(x + w2 / 2, 0); ctx.lineTo(x + w2 / 2 - 8, 8); ctx.lineTo(x - w2 / 2 + 8, 7); ctx.fill(); }
      ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(220,240,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lv.cold, 10); ctx.lineTo(lv.cold, M.H); ctx.stroke(); ctx.setLineDash([]);
    }
    // 陽光
    if (!night) { ctx.fillStyle = 'rgba(255,255,230,.06)'; for (let i = 0; i < 6; i++) { const x = -W + ((i * 170 + time * 12) % (2 * W + 200)) - 100; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 40, 0); ctx.lineTo(x + 140, M.H * 0.8); ctx.lineTo(x + 70, M.H * 0.8); ctx.fill(); } }
    // 海面的波浪
    ctx.strokeStyle = night ? 'rgba(180,210,255,.45)' : 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.2; ctx.beginPath();
    for (let x = -W - 10; x <= W + 10; x += 8) ctx.lineTo(x, Math.sin(x * 0.05 + time * 2) * 2.2); ctx.stroke();
    // 海底
    ctx.fillStyle = night ? '#0c1220' : lv.id === 'cretaceous' ? '#7d6a4a' : '#5d5a4c';
    ctx.beginPath(); ctx.moveTo(-W - 20, M.H + 60); for (let x = -W - 20; x <= W + 20; x += 20) ctx.lineTo(x, M.H + 4 + 5 * Math.sin(x * 0.03)); ctx.lineTo(W + 20, M.H + 60); ctx.fill();
    ctx.fillStyle = night ? '#121a2c' : '#4a4436'; for (const [x, r] of [[-W * 0.7, 16], [-W * 0.1, 11], [W * 0.5, 20]]) { ctx.beginPath(); ctx.ellipse(x, M.H + 6, r, r * 0.6, 0, Math.PI, 0); ctx.fill(); }
    ctx.strokeStyle = night ? '#1d3a2e' : '#3f8a52'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const x of [-W * 0.82, -W * 0.35, W * 0.12, W * 0.78]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x + k * 6, M.H + 6); ctx.quadraticCurveTo(x + k * 6 + Math.sin(time * 1.5 + k) * 10, M.H - 20, x + k * 6 + Math.sin(time * 1.2 + k) * 6, M.H - 40 - k * 8); ctx.stroke(); }
    ctx.lineCap = 'butt';
  }
  function drawCone(q) { // 鯨魚看得到的地方（紅色扇形）：前面那一半圓，到「牠下面 45 格」為止（再下面是暗水，看不到）
    const P = M.PREY[q.kind], R = P.sight * (lvNow().dark ? 0.5 : 1);
    ctx.save();
    ctx.beginPath(); ctx.rect(q.dir > 0 ? q.x - 12 : q.x - R - 2, q.y - R - 2, R + 14, R + 47); ctx.clip();
    ctx.fillStyle = q.alert > 0 ? 'rgba(255,90,70,.24)' : 'rgba(255,120,90,.13)';
    ctx.strokeStyle = q.alert > 0 ? 'rgba(255,120,100,.8)' : 'rgba(255,160,130,.45)'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.arc(q.x, q.y, R, 0, 7); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }
  function drawMonster(p, sp, dead, open) {
    const S = M.SPECIES[sp];
    ctx.save(); ctx.translate(p.x, p.y);
    const tilt = clamp(p.vy / 300, -0.5, 0.5) * (dead ? 0 : 1);
    ctx.scale(p.face, 1); ctx.rotate(tilt * 1);
    if (dead) { ctx.rotate(Math.min(Math.PI, hg.endT * 2.4) * (hg.result === 'air' ? 0.15 : 1)); }
    const ph = time * (p.sprint ? 11 : 6);
    if (sp === 'mosa') drawMosa(S.len, ph, open, dead);
    else if (sp === 'meg') drawShark(S.len, ph, open, dead);
    else drawLivy(S.len, ph, open, dead);
    ctx.restore();
  }
  function drawRival(r, below) {
    const Rv = M.RIVALS[r.kind];
    ctx.save(); ctx.translate(r.x, r.y); ctx.scale(r.face, 1); ctx.rotate(clamp(r.vy / 300, -0.4, 0.4));
    const ph = time * 7 + r.x * 0.01;
    if (r.kind === 'orca') drawOrca(Rv.len, ph);
    else if (r.kind === 'white') drawShark(Rv.len, ph, 0, false, { top: '#8b98a5', belly: '#f4f6f7', fin: '#76838f' });
    else drawShark(Rv.len, ph, r.rest > 2.5 ? 0.4 : 0, false, { top: '#596473', belly: '#d9dde0', fin: '#4b5563' });
    ctx.restore();
    label(L(RIVAL_NAME[r.kind]), r.x, below ? r.y + 30 : r.y - 34, { size: narrow ? 11 : 12, color: '#ffc9bd' });
  }
  function openAmount(w, sp) {
    if (hg.chomp > 0) return hg.chomp > 0.2 ? 0.1 : 1;
    const m = M.mouthOf(w); let d = Infinity;
    for (const q of w.prey) d = Math.min(d, Math.hypot(q.x - m.x, q.y - m.y));
    return clamp(1 - (d - 30) / 70, 0, 1) * (hg.stage === 'play' ? 1 : 0);
  }
  function drawHunt() {
    const w = hg.w, lv = lvNow(), sp = lv.sp, S = M.SPECIES[sp], p = w.p;
    drawSea();
    // 獵物（夜裡畫在暗色上面的另外處理）
    const showCones = (lv.cones || hg.hints[hg.lv] || hg.demo) && !lv.dark;
    if (showCones && hg.stage !== 'ready') for (const q of w.prey) if (q.kind === 'whale') drawCone(q);
    for (const q of w.prey) drawPrey(q);
    w.rivals.forEach((r, i) => drawRival(r, w.rivals.slice(0, i).some(o => Math.abs(o.x - r.x) < 90 && Math.abs(o.y - r.y) < 40)));
    // 手指的目標
    if (hg.target && hg.stage === 'play' && !hg.demo) { ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(hg.target.x, hg.target.y, 9 + 2 * Math.sin(time * 6), 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    const dead = hg.stage === 'fail' && hg.result !== 'stolen';
    drawMonster(p, sp, dead, openAmount(w, sp));
    drawParts();
    // 夜裡：只有身邊一小圈看得到
    if (lv.dark) {
      const g = ctx.createRadialGradient(p.x, p.y, 50, p.x, p.y, 120);
      g.addColorStop(0, 'rgba(1,4,14,0)'); g.addColorStop(1, 'rgba(1,4,14,.93)');
      ctx.fillStyle = g; ctx.fillRect(-w.W - 20, 0, 2 * w.W + 40, M.H + 60);
      // 聲納：一圈一圈
      for (const g2 of w.pings) { ctx.strokeStyle = `rgba(130,240,255,${clamp(1 - g2.r / (2 * w.W), 0, 1) * 0.8})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(g2.x, g2.y, g2.r, 0, 7); ctx.stroke(); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(g2.x, g2.y, Math.max(0, g2.r - 14), 0, 7); ctx.stroke(); }
      // 回聲照亮的獵物
      for (const q of w.prey) if (q.reveal > 0) {
        const a = Math.min(1, q.reveal / 1.2);
        ctx.save(); ctx.shadowColor = '#7ff3ff'; ctx.shadowBlur = 14; drawPrey(q, 0.45 + 0.55 * a); ctx.restore();
        ctx.strokeStyle = `rgba(130,240,255,${a})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(q.x, q.y, M.PREY[q.kind].r + 14 + 4 * Math.sin(time * 8), 0, 7); ctx.stroke();
      }
    } else if (sp === 'livy') {
      for (const g2 of w.pings) { ctx.strokeStyle = `rgba(130,240,255,${clamp(1 - g2.r / (2 * w.W), 0, 1) * 0.6})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(g2.x, g2.y, g2.r, 0, 7); ctx.stroke(); }
    }
    // 被發現的獵物頭上出現「！」
    for (const q of w.prey) if (q.alert > 0 && (!lv.dark || q.reveal > 0)) label('❗', q.x, q.y - M.PREY[q.kind].r - 12, { size: q.kind === 'whale' ? 18 : 13 });
    // 換氣提示
    if (S.air && hg.stage === 'play' && p.air < 0.35 && p.y > M.SURFACE) {
      const k = 0.5 + 0.5 * Math.sin(time * 8);
      ctx.strokeStyle = `rgba(255,255,255,${0.5 + 0.5 * k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.x, p.y - 30); ctx.lineTo(p.x, Math.max(6, p.y - 80)); ctx.moveTo(p.x - 8, Math.max(6, p.y - 80) + 10); ctx.lineTo(p.x, Math.max(6, p.y - 80)); ctx.lineTo(p.x + 8, Math.max(6, p.y - 80) + 10); ctx.stroke();
      label(T('⬆ 換氣！', '⬆ Breathe!'), p.x, Math.max(14, p.y - 96), { size: narrow ? 14 : 16, color: '#fff3d6' });
    }
    if (lv.cold !== undefined) { label(T('☀ 暖水', '☀ Warm'), mix(-w.W, lv.cold, 0.5), w.W < 400 ? 40 : 26, { size: 12, color: '#ffe2b8' }); label(w.W < 400 ? T('❄ 冷水', '❄ Cold') : T('❄ 冷水（鯨魚在這裡）', '❄ Cold (whales here)'), mix(lv.cold, w.W, 0.5), w.W < 400 ? 40 : 26, { size: 12, color: '#e6f6ff' }); }
    if (hg.stage === 'ready') {
      label(`${SP[sp].ico} ${L(SP[sp].name)}`, p.x, p.y - 46, { size: 15, color: '#fff3d6' });
      const k = 0.5 + 0.5 * Math.sin(time * 4);
      label(T('👆 指哪裡，就游去哪裡', '👆 Point and it swims there'), 0, M.H * 0.55, { size: narrow ? 14 : 17, color: `rgba(255,243,214,${0.55 + 0.45 * k})` });
    }
    hud();
  }
  function bar(x, y, w, h, f, col, warn) {
    ctx.fillStyle = 'rgba(3,10,22,.8)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
    ctx.fillStyle = warn && Math.sin(time * 10) > 0 ? '#ff6b5a' : col; ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * clamp(f, 0, 1)), h, h / 2); ctx.fill();
  }
  function hud() {
    screen();
    const w = hg.w, lv = lvNow(), S = M.SPECIES[lv.sp], p = w.p, pr = M.progress(w);
    const gi = lv.goal.survive ? '⏱️' : lv.goal.whales ? '🐋' : '🎯';
    const goalTxt = `${gi} ${pr.n} / ${pr.of}${lv.goal.survive ? T(' 秒', 's') : ''}`;
    if (w.W < 400) {
      // 窄螢幕：一排小表放在天空那一條
      const y = 8, h = 26, bw = Math.max(40, Math.min(70, (cw - 230) / 2 + 40));
      ctx.fillStyle = 'rgba(5,14,30,.62)'; ctx.beginPath(); ctx.roundRect(6, y, cw - 64, h, 10); ctx.fill();
      let x = 12;
      stext('🍖', x + 7, y + h / 2, { size: 13, outline: null }); bar(x + 17, y + 8, bw, 10, p.energy, p.energy > 0.3 ? '#ffb45c' : '#ff6b5a', p.energy < 0.2 && hg.stage === 'play'); x += bw + 24;
      if (S.air) { stext('🫧', x + 7, y + h / 2, { size: 13, outline: null }); bar(x + 17, y + 8, bw, 10, p.air, p.air > 0.3 ? '#8fe3ff' : '#ff6b5a', p.air < 0.25 && hg.stage === 'play'); x += bw + 24; }
      else { stext(T('🐟 用鰓', '🐟 Gills'), x, y + h / 2, { size: 11, align: 'left', color: '#cfe9f1', outline: null, weight: 600 }); x += lang ? 54 : 50; }
      stext(goalTxt, x, y + h / 2, { size: 12, align: 'left', color: '#fff3d6', outline: null });
      if (lv.stealMax) stext(`🦈${w.stolen}/${lv.stealMax}`, cw - 64, y + h / 2, { size: 11, align: 'right', color: '#ffb3a6', outline: null });
      world(); return;
    }
    const x0 = 8, y0 = 8, bw = 116, fs = 13;
    const bh = 10 + 3 * 22;
    ctx.fillStyle = 'rgba(5,14,30,.62)'; ctx.beginPath(); ctx.roundRect(x0, y0, bw + 44, bh, 12); ctx.fill();
    const lx = x0 + 8, bx = x0 + 34;
    stext('🍖', lx + 6, y0 + 17, { size: fs + 2, outline: null });
    bar(bx, y0 + 12, bw, 10, p.energy, p.energy > 0.3 ? '#ffb45c' : '#ff6b5a', p.energy < 0.2 && hg.stage === 'play');
    if (S.air) { stext('🫧', lx + 6, y0 + 39, { size: fs + 2, outline: null }); bar(bx, y0 + 34, bw, 10, p.air, p.air > 0.3 ? '#8fe3ff' : '#ff6b5a', p.air < 0.25 && hg.stage === 'play'); }
    else stext(T('🐟 用鰓，不用換氣', '🐟 Gills: no air needed'), bx - 2, y0 + 39, { size: 11.5, align: 'left', color: '#cfe9f1', outline: null, weight: 600 });
    stext(goalTxt, lx, y0 + 61, { size: fs + 1, align: 'left', color: '#fff3d6', outline: null });
    if (lv.stealMax) stext(`🦈 ${w.stolen} / ${lv.stealMax}`, bx + bw - 2, y0 + 61, { size: fs, align: 'right', color: '#ffb3a6', outline: null });
    if (cw > 560) { stext(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${hg.lv + 1} 關：`, `Level ${hg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, cw / 2, 20, { size: 15 }); stext(L(LEVEL_TEXT[lv.id].era || SP[lv.sp].era), cw / 2, 39, { size: 12, color: '#ffe2b8' }); }
    world();
  }

  // ---------- 玩法二：牙齒偵探 ----------
  function digRect() { const m = 10, top = 10; return { x: m, y: top, w: cw - 2 * m, h: ch - top - 30 }; }
  function fossilBox(f) { const r = digRect(); const cx = r.x + ((f.x + 1) / 2) * r.w, cy = r.y + f.y * r.h; return { cx, cy, w: f.w * r.w, h: f.h * r.h }; }
  function drawFossil(f, glow) {
    const b = fossilBox(f), s = Math.min(b.w, b.h * 2.2);
    ctx.save(); ctx.translate(b.cx, b.cy);
    if (glow) { ctx.shadowColor = '#ffd34d'; ctx.shadowBlur = 22; }
    if (f.id === 'megtooth') { // 三角形、鋸齒、黑色的根
      const h = b.h * 0.9, ww = b.w * 0.8;
      ctx.fillStyle = '#3d3a40'; ctx.beginPath(); ctx.moveTo(-ww / 2, h * 0.28); ctx.quadraticCurveTo(0, h * 0.5, ww / 2, h * 0.28); ctx.lineTo(ww * 0.4, h * 0.12); ctx.lineTo(-ww * 0.4, h * 0.12); ctx.fill();
      ctx.fillStyle = '#6d6a70'; ctx.beginPath(); ctx.moveTo(-ww * 0.42, h * 0.16); ctx.lineTo(0, -h / 2); ctx.lineTo(ww * 0.42, h * 0.16); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#2a282c'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i <= 14; i++) { const t = i / 14, x = mix(-ww * 0.42, 0, t), y = mix(h * 0.16, -h / 2, t); ctx.lineTo(x - (i % 2) * 2, y); } for (let i = 0; i <= 14; i++) { const t = i / 14, x = mix(0, ww * 0.42, t), y = mix(-h / 2, h * 0.16, t); ctx.lineTo(x + (i % 2) * 2, y); } ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.moveTo(-ww * 0.2, h * 0.05); ctx.lineTo(-ww * 0.02, -h * 0.35); ctx.lineTo(0, h * 0.05); ctx.fill();
    } else if (f.id === 'livytooth') { // 又長又彎、有長牙根
      const ww = b.w * 0.95, h = b.h * 0.7;
      ctx.fillStyle = '#d8c9a4'; ctx.beginPath(); ctx.moveTo(-ww / 2, -h * 0.25); ctx.quadraticCurveTo(0, -h * 0.55, ww * 0.28, -h * 0.3); ctx.quadraticCurveTo(ww * 0.48, -h * 0.2, ww / 2, -h * 0.55); ctx.quadraticCurveTo(ww * 0.46, h * 0.25, ww * 0.25, h * 0.35); ctx.quadraticCurveTo(0, h * 0.5, -ww / 2, h * 0.3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f3ead4'; ctx.beginPath(); ctx.moveTo(ww * 0.16, -h * 0.33); ctx.quadraticCurveTo(ww * 0.46, -h * 0.2, ww / 2, -h * 0.55); ctx.quadraticCurveTo(ww * 0.46, h * 0.2, ww * 0.18, h * 0.36); ctx.fill();
      ctx.strokeStyle = 'rgba(120,100,70,.5)'; ctx.lineWidth = 1; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-ww / 2 + i * ww * 0.1, -h * 0.3); ctx.lineTo(-ww / 2 + i * ww * 0.1, h * 0.3); ctx.stroke(); }
    } else if (f.id === 'mosajaw') { // 一段下巴骨，上面一排圓錐牙＋旁邊一小排
      const ww = b.w * 0.95, h = b.h * 0.5;
      ctx.fillStyle = '#b79b74'; ctx.beginPath(); ctx.moveTo(-ww / 2, 0); ctx.lineTo(ww / 2, -h * 0.1); ctx.lineTo(ww / 2, h * 0.5); ctx.quadraticCurveTo(0, h * 0.9, -ww / 2, h * 0.5); ctx.fill();
      ctx.fillStyle = '#efe3c6'; for (let i = 0; i < 7; i++) { const x = -ww / 2 + 8 + i * (ww - 16) / 6.5; ctx.beginPath(); ctx.moveTo(x - 5, 0); ctx.quadraticCurveTo(x, -h * 1.3, x + 2, -h * 1.5); ctx.lineTo(x + 5, -0.5); ctx.fill(); }
      ctx.fillStyle = '#f7d98c'; for (let i = 0; i < 4; i++) { const x = -ww * 0.25 + i * 10; ctx.beginPath(); ctx.moveTo(x - 3, h * 0.42); ctx.lineTo(x, h * 0.05); ctx.lineTo(x + 3, h * 0.42); ctx.fill(); }
    } else { // 脊椎骨：圓餅，一圈一圈
      const r = Math.min(b.w, b.h) * 0.45;
      ctx.fillStyle = '#8a8070'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
      ctx.strokeStyle = '#5e5547'; ctx.lineWidth = 1.4; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.arc(0, 0, r * k / 5, 0, 7); ctx.stroke(); }
    }
    ctx.restore();
  }
  function drawDigSand() {
    const r = digRect(), cwid = r.w / COLS, chei = r.h / ROWS;
    // 下面的岩層
    ctx.fillStyle = '#8a6c48'; ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = 'rgba(70,50,30,.35)'; ctx.lineWidth = 2; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(r.x, r.y + r.h * k / 5); for (let x = 0; x <= r.w; x += 20) ctx.lineTo(r.x + x, r.y + r.h * k / 5 + 3 * Math.sin(x * 0.05 + k)); ctx.stroke(); }
    for (const f of M.FOSSILS) drawFossil(f, dig.cur === f.id);
    // 沙子（還沒刷掉的格子）
    for (let rr = 0; rr < ROWS; rr++) for (let c = 0; c < COLS; c++) {
      if (!dig.grid[rr * COLS + c]) continue;
      const shade = (((c * 7 + rr * 13) % 5) + ((c * 3 + rr * 5) % 3)) * 1.6;
      ctx.fillStyle = `rgb(${226 - shade},${196 - shade},${140 - shade})`;
      ctx.fillRect(r.x + c * cwid - 0.5, r.y + rr * chei - 0.5, cwid + 1, chei + 1);
    }
    // 沙子的小顆粒
    ctx.fillStyle = 'rgba(150,110,60,.35)';
    for (let i = 0; i < 160; i++) { const c = (i * 37) % COLS, rr = (i * 53) % ROWS; if (dig.grid[rr * COLS + c]) ctx.fillRect(r.x + (c + ((i * 0.37) % 1)) * cwid, r.y + (rr + ((i * 0.61) % 1)) * chei, 2, 2); }
    ctx.strokeStyle = '#5a4128'; ctx.lineWidth = 3; ctx.strokeRect(r.x, r.y, r.w, r.h);
    // 找到的化石：名字
    for (const f of M.FOSSILS) if (dig.found.includes(f.id)) { const b = fossilBox(f); stext(dig.matched.includes(f.id) ? `✅ ${L(FOSSIL_TEXT[f.id].name)}` : `❓ ${L(FOSSIL_TEXT[f.id].name)}`, clamp(b.cx, 70, cw - 70), b.cy + b.h / 2 + 10, { size: narrow ? 11 : 13 }); }
    // 刷子
    if (dig.last && dig.brushing) { ctx.font = '26px serif'; ctx.textAlign = 'center'; ctx.fillText('🖌️', dig.last[0] + 10, dig.last[1] - 12); }
    if (dig.stage === 'dig' && !dig.found.length) { const k = 0.5 + 0.5 * Math.sin(time * 4); stext(T('👆 用手指刷開沙子！', '👆 Brush away the sand!'), cw / 2, r.y + r.h * 0.5, { size: narrow ? 15 : 19, color: `rgba(255,243,214,${0.6 + 0.4 * k})` }); }
    stext(T('祕魯沙漠的化石坑（示意）', 'A fossil pit in the Peruvian desert (illustration)'), cw / 2, ch - 12, { size: 11.5, color: '#e9d9b8' });
  }
  /** 比牙齒：照真實比例（梅爾維爾鯨超過 36 公分、巨齒鯊最大大約 18 公分），都平放在同一把尺上 */
  function drawTeeth() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#1a2a40'); g.addColorStop(1, '#0d1626'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    const x0 = 24, unit = Math.min((cw - 2 * x0) / 40, (ch - 110) / 30); // 每公分幾點
    const ruler = ch - 62, row1 = ruler - unit * 22, row2 = ruler - unit * 7;
    // 尺
    ctx.fillStyle = '#f4c26f'; ctx.fillRect(x0, ruler, 40 * unit, 14);
    ctx.fillStyle = '#2a1a06'; for (let c = 0; c <= 40; c++) ctx.fillRect(x0 + c * unit, ruler, 1.2, c % 10 === 0 ? 13 : c % 5 === 0 ? 9 : 5);
    for (let c = 0; c <= 40; c += 10) stext(`${c}`, x0 + c * unit, ruler + 24, { size: 11, color: '#f4c26f', outline: null });
    stext(T('公分', 'cm'), x0 + 40 * unit, ruler + 38, { size: 11, color: '#f4c26f', outline: null, align: 'right' });
    for (const [x, y] of [[x0, row1], [x0 + 36 * unit, row1], [x0, row2], [x0 + 18 * unit, row2]]) { ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.setLineDash([3, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, ruler); ctx.stroke(); ctx.setLineDash([]); }
    // 梅爾維爾鯨的牙：36 公分長、最粗大約 12 公分，彎彎的；尖端是牙冠
    const lt = 36 * unit, lw = 11 * unit;
    ctx.save(); ctx.translate(x0, row1);
    ctx.fillStyle = '#d9c9a2';
    ctx.beginPath(); ctx.moveTo(0, -lw * 0.32); ctx.quadraticCurveTo(lt * 0.35, -lw * 0.62, lt * 0.62, -lw * 0.45); ctx.quadraticCurveTo(lt * 0.9, -lw * 0.3, lt, -lw * 0.62);
    ctx.quadraticCurveTo(lt * 0.93, lw * 0.25, lt * 0.62, lw * 0.42); ctx.quadraticCurveTo(lt * 0.3, lw * 0.55, 0, lw * 0.3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f6efdc'; ctx.beginPath(); ctx.moveTo(lt * 0.66, -lw * 0.45); ctx.quadraticCurveTo(lt * 0.9, -lw * 0.3, lt, -lw * 0.62); ctx.quadraticCurveTo(lt * 0.93, lw * 0.25, lt * 0.64, lw * 0.41); ctx.quadraticCurveTo(lt * 0.7, 0, lt * 0.66, -lw * 0.45); ctx.fill();
    ctx.restore();
    stext(T('🐋 梅爾維爾鯨的牙：超過 36 公分', '🐋 Livyatan tooth: over 36 cm'), x0, row1 - lw * 0.62 - 12, { size: narrow ? 12 : 14, align: 'left' });
    // 巨齒鯊的牙：三角形，從牙根到牙尖大約 18 公分，橫躺著
    const mt = 18 * unit, mw = 14 * unit;
    ctx.save(); ctx.translate(x0, row2);
    ctx.fillStyle = '#3d3a40'; ctx.beginPath(); ctx.moveTo(0, -mw / 2); ctx.quadraticCurveTo(-mt * 0.12, 0, 0, mw / 2); ctx.lineTo(mt * 0.16, mw * 0.42); ctx.lineTo(mt * 0.16, -mw * 0.42); ctx.fill();
    ctx.fillStyle = '#6d6a70'; ctx.beginPath(); ctx.moveTo(mt * 0.14, -mw * 0.44); ctx.lineTo(mt, 0); ctx.lineTo(mt * 0.14, mw * 0.44); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.beginPath(); ctx.moveTo(mt * 0.2, -mw * 0.25); ctx.lineTo(mt * 0.8, -mw * 0.02); ctx.lineTo(mt * 0.2, 0); ctx.fill();
    ctx.restore();
    stext(T('🦈 巨齒鯊最大的牙：大約 18 公分', '🦈 Biggest megalodon tooth: about 18 cm'), x0 + mt + 10, row2, { size: narrow ? 11 : 13, align: 'left' });
    stext(T('照真實的比例畫', 'Drawn to real scale'), cw / 2, 18, { size: 12, color: '#a9bacb', outline: null });
  }
  /** 比身長：範圍用長條，深色是常見估計、淺色是比較大的估計 */
  function drawSizes() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#1d5d8a'); g.addColorStop(1, '#0b2440'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    const x0 = narrow ? 78 : 112, maxM = 25, unit = (cw - x0 - 18) / maxM, rows = M.SIZES.slice().reverse(), top = cw < 520 ? 34 : 6, rh = (ch - 56 - top) / rows.length;
    const NAME = { kid: ['🧒 小朋友', '🧒 Kid'], bus: ['🚌 校車', '🚌 School bus'], mosa: ['🦎 滄龍', '🦎 Mosasaur'], livy: ['🐋 梅爾維爾鯨', '🐋 Livyatan'], meg: ['🦈 巨齒鯊', '🦈 Megalodon'] };
    ctx.strokeStyle = 'rgba(255,255,255,.15)'; ctx.lineWidth = 1;
    for (let m = 0; m <= maxM; m += 5) { const x = x0 + m * unit; ctx.beginPath(); ctx.moveTo(x, top + 6); ctx.lineTo(x, ch - 34); ctx.stroke(); stext(`${m}`, x, ch - 26, { size: 10.5, color: '#cfe3f1', outline: null }); }
    rows.forEach((s, i) => {
      const y = top + 18 + i * rh + rh * 0.6, hh = Math.min(22, rh * 0.42);
      stext(L(NAME[s.id]), x0 - 6, y, { size: narrow ? 11 : 13, align: 'right' });
      const col = { kid: '#ffd34d', bus: '#f4c26f', mosa: '#7fc29b', livy: '#b0a8c4', meg: '#9fb3c8' }[s.id];
      ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x0, y - hh / 2, Math.max(4, s.len[0] * unit), hh, 6); ctx.fill();
      if (s.len[1] > s.len[0]) { ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.roundRect(x0, y - hh / 2, s.len[1] * unit, hh, 6); ctx.fill(); ctx.globalAlpha = 1; }
      if (s.max) { ctx.setLineDash([5, 4]); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.strokeRect(x0 + s.len[1] * unit, y - hh / 2, (s.max - s.len[1]) * unit, hh); ctx.setLineDash([]); }
      const txt = s.len[0] === s.len[1] ? `${s.len[0]} ${T('公尺', 'm')}` : `${s.len[0]}–${s.len[1]} ${T('公尺', 'm')}${s.max ? T(`（也許到 ${Math.round(s.max)}）`, ` (maybe ${Math.round(s.max)})`) : ''}`;
      stext(txt, x0 + 2, y - hh / 2 - 9, { size: narrow ? 10.5 : 12, align: 'left', color: '#fff3d6' });
    });
    stext(T('單位：公尺。深色是常見估計，淺色和虛線是比較大的估計', 'Metres. Dark: common estimate; light and dashed: bigger estimates'), cw / 2, ch - 9, { size: 10.5, color: '#a9bacb', outline: null });
  }
  /** 尾巴怎麼擺：從上面看滄龍左右擺、從旁邊看鯨魚上下擺 */
  function drawTails() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#1b6c8c'); g.addColorStop(1, '#0b2a44'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    const half = cw / 2, k = Math.sin(time * 4);
    stext(T('🦎 滄龍（從上面看）', '🦎 Mosasaur (from above)'), half / 2, 22, { size: narrow ? 12 : 14 });
    stext(T('🐋 鯨魚（從旁邊看）', '🐋 Whale (from the side)'), half + half / 2, 22, { size: narrow ? 12 : 14 });
    // 滄龍從上面看：身體左右彎
    ctx.save(); ctx.translate(half / 2, ch * 0.55);
    const len = Math.min(half * 0.8, ch * 0.7);
    ctx.fillStyle = '#6f9a7e'; ctx.beginPath();
    const pts = []; for (let i = 0; i <= 20; i++) { const s = i / 20, y = -len / 2 + s * len, x = Math.sin(time * 4 - s * 4) * 16 * s, w = (s < 0.15 ? s / 0.15 : s < 0.5 ? 1 : 1 - (s - 0.5) / 0.55) * len * 0.07 + 1; pts.push([x, y, w]); }
    // 四片鰭
    ctx.fillStyle = '#4c6b5a';
    for (const [i, sz] of [[5, 1], [11, 0.8]]) for (const d of [-1, 1]) { const [x, y, w] = pts[i]; ctx.beginPath(); ctx.ellipse(x + d * (w + 9 * sz), y + 6, 12 * sz, 4.5 * sz, d * (0.5 + 0.25 * Math.sin(time * 4 + i)), 0, 7); ctx.fill(); }
    ctx.fillStyle = '#6f9a7e'; ctx.beginPath();
    ctx.moveTo(pts[0][0] - pts[0][2], pts[0][1]); for (const [x, y, w] of pts) ctx.lineTo(x - w, y); for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i][0] + pts[i][2], pts[i][1]); ctx.fill();
    ctx.fillStyle = '#10161f'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(pts[2][0] + d * pts[2][2] * 0.6, pts[2][1], 2.2, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2.5; const tx = pts[20][0], ty = pts[20][1] + 8; ctx.beginPath(); ctx.moveTo(tx - 22, ty); ctx.lineTo(tx + 22, ty); ctx.moveTo(tx - 22, ty); ctx.lineTo(tx - 15, ty - 6); ctx.moveTo(tx + 22, ty); ctx.lineTo(tx + 15, ty - 6); ctx.stroke();
    ctx.restore();
    // 鯨魚從旁邊看：尾巴上下擺
    ctx.save(); ctx.translate(half + half / 2, ch * 0.5); const sc = Math.min(1.6, half / 160); ctx.scale(sc, sc); drawWhale(30, time * 2.5); ctx.restore();
    ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2.5; const ax = half + half / 2 - 60 * Math.min(1.6, half / 160), ay = ch * 0.5; ctx.beginPath(); ctx.moveTo(ax, ay - 24); ctx.lineTo(ax, ay + 24); ctx.moveTo(ax, ay - 24); ctx.lineTo(ax - 6, ay - 17); ctx.moveTo(ax, ay + 24); ctx.lineTo(ax - 6, ay + 17); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.moveTo(half, 40); ctx.lineTo(half, ch - 20); ctx.stroke();
    void k;
  }
  function drawTrench() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#2a8fc4'); g.addColorStop(0.35, '#0f3458'); g.addColorStop(1, '#010309'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#0a0d14'; ctx.beginPath(); ctx.moveTo(0, ch * 0.3); ctx.lineTo(cw * 0.38, ch * 0.4); ctx.lineTo(cw * 0.46, ch); ctx.lineTo(cw * 0.56, ch); ctx.lineTo(cw * 0.64, ch * 0.42); ctx.lineTo(cw, ch * 0.32); ctx.lineTo(cw, ch); ctx.lineTo(0, ch); ctx.fill();
    stext(T('馬里亞納海溝：大約 1 萬 1000 公尺深', 'Mariana Trench: about 11,000 m deep'), cw / 2, 24, { size: narrow ? 12 : 14 });
    stext(T('🥶 又冷又黑', '🥶 Cold and dark'), cw * 0.22, ch * 0.62, { size: narrow ? 13 : 15, color: '#cfe9f1' });
    stext(T('🍽️ 食物很少', '🍽️ Little food'), cw * 0.78, ch * 0.62, { size: narrow ? 13 : 15, color: '#cfe9f1' });
    ctx.save(); ctx.translate(cw / 2, ch * 0.78); ctx.scale(0.55, 0.55); ctx.globalAlpha = 0.5; drawShark(124, time * 3, 0, false); ctx.restore(); ctx.globalAlpha = 1;
    stext('❓', cw / 2, ch * 0.66, { size: 22 });
  }
  function drawDig() {
    const v = dig.stage === 'quiz' || dig.stage === 'done' ? (QUIZ[Math.min(dig.q, QUIZ.length - 1)].view) : null;
    screen();
    if (v === 'teeth') drawTeeth(); else if (v === 'size') drawSizes(); else if (v === 'tails') drawTails(); else if (v === 'trench' && dig.stage !== 'done') drawTrench(); else if (dig.stage === 'done') drawSizes(); else drawDigSand();
    screen();
    drawPartsScreen();
  }
  function drawPartsScreen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); drawParts(); }
  function brushAt(px, py) {
    if (dig.stage !== 'dig') return;
    const r = digRect(), u = (px - r.x) / r.w, v = (py - r.y) / r.h;
    if (u < -0.05 || u > 1.05 || v < -0.05 || v > 1.05) return;
    const n = M.brush(dig.grid, COLS, ROWS, u, v, narrow ? 0.07 : 0.05);
    if (n) { if (Math.random() < 0.5) burst('highpass', 3000, 1800, 0.06, 0.03); for (let i = 0; i < Math.min(4, n); i++) puff(px + rnd(-8, 8), py + rnd(-8, 8), rnd(-60, 60), rnd(-60, -10), 'crumb', rnd(1.2, 2.4), rnd(0.3, 0.6), '#e2c48c'); }
    checkFound();
  }
  function autoBrush() { // 給用鍵盤的人：幫忙刷一下還沒找到的化石
    if (dig.stage !== 'dig') return;
    ac(); const f = M.FOSSILS.find((x) => !dig.found.includes(x.id)); if (!f) return;
    const b = fossilBox(f);
    for (let k = 0; k < 10; k++) brushAt(b.cx + rnd(-b.w / 2, b.w / 2), b.cy + rnd(-b.h / 2, b.h / 2));
  }
  function checkFound() {
    for (const f of M.FOSSILS) {
      if (dig.found.includes(f.id)) continue;
      if (M.uncovered(dig.grid, COLS, ROWS, f) >= M.FOUND_AT) {
        dig.found.push(f.id); dig.cur = f.id; dig.stage = 'match'; dig.wrong = null; dig.brushing = false;
        ding(); const b = fossilBox(f); sparkle(b.cx, b.cy, '#ffd34d', 20); floatText(T('找到了！', 'Found it!'), b.cx, b.cy - 30, true);
        renderPanel(); return;
      }
    }
  }
  function matchOwner(o) {
    if (dig.stage !== 'match' || !dig.cur) return;
    ac(); const f = M.FOSSILS.find((x) => x.id === dig.cur);
    if (o === f.owner) {
      dig.matched.push(f.id); dig.wrong = null; dig.show = f.id; ding();
      dig.stage = dig.found.length >= M.FOSSILS.length ? 'quiz' : 'dig'; dig.cur = dig.stage === 'dig' ? null : dig.cur;
      if (dig.stage === 'quiz') { dig.q = 0; dig.picked = null; dig.qwrong = null; confetti(cw / 2, ch / 2); tone('sine', 660, 990, 0.4, 0.1); }
    } else { dig.wrong = o; tone('sine', 300, 180, 0.3, 0.14); }
    renderPanel();
  }
  function answer(i) {
    if (dig.stage !== 'quiz' || dig.picked === QUIZ[dig.q].ok) return;
    ac(); dig.picked = i;
    if (i === QUIZ[dig.q].ok) { ding(); dig.qwrong = null; } else { dig.qwrong = i; tone('sine', 300, 180, 0.3, 0.14); }
    renderPanel();
  }
  function nextQuestion() {
    if (dig.stage !== 'quiz' || dig.picked !== QUIZ[dig.q].ok) return;
    dig.q++; dig.picked = null; dig.qwrong = null;
    if (dig.q >= QUIZ.length) { dig.q = QUIZ.length - 1; dig.stage = 'done'; digDone = true; save('kidsci-seamonster-dig', true); hg.fresh = null; unlock('trench'); boom(0.25); ding(); confetti(cw / 2, ch / 3); }
    pop(600, 0.08); renderPanel();
  }
  function resetDig() { Object.assign(dig, { stage: 'dig', found: [], matched: [], cur: null, wrong: null, q: 0, picked: null, qwrong: null, show: null, brushing: false, last: null }); dig.grid.fill(1); parts.length = 0; renderPanel(); }

  // ---------- 版面 ----------
  function huntTalk() {
    const lv = lvNow(), w = hg.w, p = w.p, S = M.SPECIES[lv.sp];
    if (hg.stage === 'ready') return L(READY[lv.id]) + (hg.hints[hg.lv] && !lv.cones && !lv.dark ? T(' 這次會畫出鯨魚看得到的<b>紅色扇形</b>。', ' This time the whales’ <b>red view fans</b> are shown.') : '');
    if (hg.stage === 'win') return hg.demo ? T('看到了嗎？<b>先換氣、挑近的、從後面或下面偷偷靠近</b>，近了才衝刺。<b>換你試試看！</b>', 'See? <b>Breathe first, pick a close one, sneak in from behind or below</b>, and only dash when close. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (hg.stage === 'fail') {
      const fx = hg.result === 'hungry' ? FIX.hungry[lv.sp] : FIX[hg.result];
      return `${L(FAIL[hg.result])} ${L(fx)}${hg.fresh === 'tooth' ? T(' 你拿到一張<b>紀錄卡</b>：「只剩下牙齒」！', ' You got a <b>record card</b>: “Only the teeth are left”!') : ''}`;
    }
    if (hg.demo) return T('看隊長示範：<b>空氣不夠先換氣</b>，然後挑最划算的獵物，<b>從後面或下面</b>靠近。', 'Watch the Captain: <b>breathe when air is low</b>, pick the best prey and come from <b>behind or below</b>.');
    if (S.air && p.air < 0.3) return T('<b>空氣快沒了！快往上游換氣！</b>', '<b>Air is running out! Swim up and breathe!</b>');
    if (p.energy < 0.2) return lv.sp === 'meg' ? T('<b>肚子好餓！</b>溫血的身體一直在燒能量，快找鯨魚！', '<b>So hungry!</b> A warm body keeps burning energy. Find a whale!') : T('<b>肚子好餓！</b>快吃東西！', '<b>So hungry!</b> Eat something!');
    if (hg.noteT > 0 && hg.note === 'slip') return T('<b>溜走了！</b>巨齒鯊的牙像切肉的大刀，不擅長抓滑溜溜的小魚。去找<b>鯨魚</b>吧！', '<b>It slipped away!</b> Megalodon teeth were like big meat knives, not good at holding slippery little fish. Go for <b>whales</b>!');
    if (hg.noteT > 0 && hg.note === 'spotted') return T('<b>被發現了！</b>鯨魚看到你就逃。下次從牠的<b>後面或下面</b>的暗水靠近。', '<b>Spotted!</b> The whale saw you and fled. Next time, come from <b>behind it or from the dark water below</b>.');
    if (hg.noteT > 0 && hg.note === 'stolen') return T('<b>被搶走了！</b>對手不用換氣，一直在找食物。快一點！', '<b>Stolen!</b> Your rival never needs air and keeps on hunting. Hurry!');
    if (lv.cold !== undefined && p.x <= lv.cold) return T('撐住！<b>暖水</b>比較省力氣；冷水裡出現鯨魚，再從<b>後面或下面</b>衝過去吃。', 'Hold on! The <b>warm water</b> costs less energy. When a whale shows up in the cold, dash in from <b>behind or below</b>.');
    if (lv.cold !== undefined && p.x > lv.cold) return T('<b>冷水好冷！</b>溫血的身體要花更多力氣保暖，肚子掉得特別快。', '<b>The cold water is freezing!</b> Keeping a warm body warm costs extra, so the belly empties fast.');
    if (lv.dark) return T('按 <b>📡 聲納</b>，看看聲音碰到了誰！', 'Press <b>📡 Sonar</b> and see what the sound bounces off!');
    if (lv.sp === 'mosa' && p.eaten === 0) return T('用手指指著獵物，游過去<b>咬</b>！嘴巴碰到就咬到了。', 'Point at some prey and swim over to <b>bite</b>! Touch it with your mouth.');
    if (lv.sp === 'meg') return T('看<b>紅色扇形</b>：那是鯨魚看得到的地方。繞到<b>後面或下面</b>，近了再<b>衝刺</b>！', 'Watch the <b>red fans</b>: that is where the whales can see. Go round <b>behind or below</b>, then <b>dash</b> when close!');
    return T('左上角：🍖 是肚子，🫧 是空氣。', 'Top left: 🍖 is the belly and 🫧 is air.');
  }
  function digTalk() {
    if (dig.stage === 'dig') return dig.show ? L(FOSSIL_TEXT[dig.show].why) + T(' <b>繼續刷！</b>', ' <b>Keep brushing!</b>') : T('這裡是祕魯的沙漠，很久以前是一片海。<b>用手指刷開沙子</b>，找出 4 件化石！', 'This desert in Peru was a sea long ago. <b>Brush away the sand with your finger</b> and find 4 fossils!');
    if (dig.stage === 'match') return dig.wrong ? L(WRONG[dig.wrong]) : T(`找到<b>${L(FOSSIL_TEXT[dig.cur].name)}</b>！這是誰的？`, `You found <b>${L(FOSSIL_TEXT[dig.cur].name)}</b>! Whose is it?`);
    if (dig.stage === 'quiz') {
      const Q = QUIZ[dig.q];
      if (dig.picked === Q.ok) return L(Q.why[Q.ok]);
      if (dig.qwrong !== null) return L(Q.why[dig.qwrong]);
      return dig.q === 0 ? T('4 件都認出來了！現在來<b>比一比</b>，看畫面回答。', 'All 4 identified! Now let’s <b>compare</b>. Look at the screen and answer.') : T('下一題！看看畫面。', 'Next question! Look at the screen.');
    }
    return T('<b>你是牙齒偵探了！</b>只有幾顆牙齒和幾節骨頭，科學家就能推算出這些海怪有多大、吃什麼、怎麼游泳。', '<b>You are a tooth detective!</b> From just a few teeth and bones, scientists work out how big these monsters were, what they ate and how they swam.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('紀錄卡', 'Record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row six">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${hg.fresh === r.id ? ' fresh' : ''}${hg.showRec === r.id ? ' on' : ''}" aria-pressed="${hg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(r.when)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${hg.showRec ? `<p class="fact">${REC[hg.showRec].ico} ${records.includes(hg.showRec) ? L(REC[hg.showRec].text) : T(`還沒拿到。${L(REC[hg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[hg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starStr = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'hunt') {
      const lv = lvNow(), top = unlockedLevel(), st = hg.stage, S = M.SPECIES[lv.sp];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<div class="goal"><span class="big">${SP[lv.sp].ico}</span><div><b>${T(`第 ${hg.lv + 1} 關`, `Level ${hg.lv + 1}`)}・${L(SP[lv.sp].name)}</b><span>🎯 ${L(GOAL[lv.id])}</span></div></div>
          <ul class="rules">${SP[lv.sp].rules.map((r) => `<li><span>${r[0]}</span>${lang ? r[2] : r[1]}</li>`).join('')}</ul>
          <button class="cta" id="go" type="button">▶ ${T('開始獵食！', 'Start hunting!')}</button>` : ''}
        ${st === 'play' ? `<div class="pad${S.sonar ? ' two' : ''}">
            <button class="cta hold dash" id="dash" type="button" ${hg.demo ? 'disabled' : ''}>⚡ ${T('按住衝刺', 'Hold to dash')}</button>
            ${S.sonar ? `<button class="cta sonar" id="sonar" type="button" ${hg.demo ? 'disabled' : ''}>📡 ${T('聲納', 'Sonar')}</button>` : ''}
          </div>
          <p class="keys">${T(`手指在畫面上指方向；鍵盤：方向鍵游泳、空白鍵衝刺${S.sonar ? '、Enter 聲納' : ''}`, `Point on the screen to steer. Keyboard: arrows to swim, Space to dash${S.sonar ? ', Enter for sonar' : ''}`)}</p>` : ''}
        ${st === 'win' ? `${hg.demo ? '' : `<div class="badge"><span class="big">${SP[lv.sp].ico}</span><b>${starStr(hg.stars)}</b><span>${T(`用了 ${Math.round(hg.w.t)} 秒`, `${Math.round(hg.w.t)} seconds`)}${lv.goal.survive ? T(`，肚子還剩 ${Math.round(hg.w.p.energy * 100)}%`, `, belly ${Math.round(hg.w.p.energy * 100)}% full`) : ''}</span></div>`}
          ${hg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : hg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[hg.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[hg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：牙齒偵探 →', 'Next: tooth detective →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${hg.fails >= 2 && !hg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels five" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${hg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><em>${best[i] ? starStr(best[i]) : ''}</em></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startHunt());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(hg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('dig'));
      $('#sonar')?.addEventListener('click', ping);
      bindHold($('#dash'), (on) => { hg.held.sprint = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      huntKey = ''; updateHunt();
    } else {
      const st = dig.stage, Q = QUIZ[dig.q];
      const OWN = { mosa: ['🦎', ['滄龍', 'Mosasaur']], meg: ['🦈', ['巨齒鯊', 'Megalodon']], livy: ['🐋', ['梅爾維爾鯨', 'Livyatan']] };
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${digTalk()}</p></div>
        ${st === 'dig' ? `<button class="ghost wide" id="autobrush" type="button">🖌️ ${T('幫我刷一下（鍵盤也可以）', 'Brush for me (works with the keyboard)')}</button>` : ''}
        ${st === 'match' ? `<div class="choices">${M.OWNERS.map((o) => `<button type="button" data-owner="${o}" class="${dig.wrong === o ? 'wrong' : ''}"><span class="big">${OWN[o][0]}</span>${L(OWN[o][1])}</button>`).join('')}</div>` : ''}
        ${st === 'quiz' ? `<fieldset class="quiz"><legend><i>${dig.q + 1}</i>${L(Q.q)}</legend>${Q.a.map((a, i) => `<button type="button" data-ans="${i}" class="${dig.picked === i ? (i === Q.ok ? 'right' : 'wrong') : dig.qwrong !== null && i === dig.qwrong ? 'wrong' : ''}" ${dig.picked === Q.ok ? 'disabled' : ''}>${L(a)}</button>`).join('')}</fieldset>
          ${dig.picked === Q.ok ? `<button class="cta next" id="nextq" type="button">${dig.q < QUIZ.length - 1 ? T('下一題 →', 'Next question →') : T('完成！ →', 'Finish! →')}</button>` : ''}` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🦷</span><b>${T('牙齒偵探', 'Tooth detective')}</b><span>${T('4 件化石、5 題都完成了！', '4 fossils and 5 questions done!')}</span></div><button class="ghost" id="digagain" type="button">⟲ ${T('再挖一次', 'Dig again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${dig.found.length >= M.FOSSILS.length || digDone ? 'done' : ''}">${T('刷開沙子，挖出化石', 'Brush away the sand and dig up the fossils')}<em>${dig.found.length} / ${M.FOSSILS.length}</em></li>
          <li class="${dig.matched.length >= M.FOSSILS.length || digDone ? 'done' : ''}">${T('認出每一件化石的主人', 'Work out who each fossil belonged to')}<em>${dig.matched.length} / ${M.FOSSILS.length}</em></li>
          <li class="${st === 'done' || digDone ? 'done' : ''}">${T('比一比、答答看', 'Compare and answer')}<em>${st === 'done' ? QUIZ.length : st === 'quiz' ? dig.q : 0} / ${QUIZ.length}</em></li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-owner]').forEach((b) => { b.onclick = () => matchOwner(b.dataset.owner); });
      panel.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => answer(+b.dataset.ans); });
      $('#autobrush')?.addEventListener('click', autoBrush);
      $('#nextq')?.addEventListener('click', nextQuestion);
      $('#digagain')?.addEventListener('click', resetDig);
      updateDig();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { hg.showRec = hg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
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
  let huntKey = '';
  function updateHunt() {
    if (tab !== 'hunt' || !$('#talk') || !hg.w) return;
    const talk = huntTalk(), sprint = hg.stage === 'play' && hg.w.p.sprint;
    const key = `${talk}|${sprint}|${hg.stage}`;
    if (key === huntKey) return; huntKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#dash')?.classList.toggle('on', sprint);
    const p = hg.w.p, pr = M.progress(hg.w);
    canvas?.setAttribute('aria-label', T(`${L(SP[spNow()].name)}在海裡。肚子 ${Math.round(p.energy * 100)}%、空氣 ${Math.round(p.air * 100)}%、目標 ${pr.n} / ${pr.of}。`, `${L(SP[spNow()].name)} in the sea. Belly ${Math.round(p.energy * 100)}%, air ${Math.round(p.air * 100)}%, goal ${pr.n} / ${pr.of}.`));
  }
  function updateDig() {
    if (tab !== 'dig') return;
    canvas?.setAttribute('aria-label', T(`化石坑：找到 ${dig.found.length} 件化石，認出 ${dig.matched.length} 件。`, `Fossil pit: ${dig.found.length} fossils found, ${dig.matched.length} identified.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (hg.stage === 'play') resetHunt();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    $('.stage-note').hidden = tab === 'dig';
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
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
          <p class="eyebrow">🎧 ${C.podcast.ep}・EP.171・EP.172 · ${T('史前海怪三部曲', 'The prehistoric sea monster trilogy')}</p>
          <h1>${T('史前<em>海洋霸主</em>', 'Kings of the <em>prehistoric sea</em>')}</h1>
          <p class="sub">${T('滄龍、巨齒鯊、梅爾維爾鯨：誰最厲害？其實牠們的身體各有「規則」——輪流當一次就知道了！', 'Mosasaur, megalodon, Livyatan: who was the greatest? Each body came with its own “rules”. Take turns being each one and find out!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="hunt" aria-selected="${tab === 'hunt'}"><span class="n">1</span><span class="t">🦈 ${T('史前海洋霸主', 'Sea monster hunt')}<small>${T('當海怪去獵食！', 'Hunt as a sea monster!')}</small></span></button>
          <button type="button" role="tab" data-tab="dig" aria-selected="${tab === 'dig'}"><span class="n">2</span><span class="t">🦷 ${T('牙齒偵探', 'Tooth detective')}<small>${T('挖化石、比大小', 'Dig and compare')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('史前的海', 'The prehistoric sea')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('史前海怪的三個祕密', 'Three secrets of the prehistoric sea monsters')}</h2>
          <div class="steps">
            <article><div class="ico">🦎</div><h3>${T('滄龍不是恐龍', 'The mosasaur was not a dinosaur')}</h3><p>${T('滄龍是游回大海的巨大蜥蜴，和今天的蜥蜴、蛇是親戚。牠長得有點像鯨魚，游泳卻像蜥蜴一樣左右擺；上顎還有第二排牙，咬到的獵物逃不掉。大約 6600 萬年前，牠和恐龍一起因為小行星撞地球而消失。', 'Mosasaurs were giant lizards that went back to the sea, relatives of today’s lizards and snakes. They looked a bit like whales but swam side to side like lizards, and a second row of teeth on the roof of the mouth meant prey could not escape. About 66 million years ago, they vanished with the dinosaurs when an asteroid hit the Earth.')}</p></article>
            <article><div class="ico">🔥</div><h3>${T('溫血的巨齒鯊', 'A warm-bodied megalodon')}</h3><p>${T('巨齒鯊的體溫比海水高大約 7°C，游得快、到哪裡都能獵食，可是要吃很多很多。海水變冷、獵物變少、大白鯊和虎鯨也來搶，大約 360 萬年前牠消失了。', 'A megalodon was about 7°C warmer than the water around it. It was fast and could hunt almost anywhere, but it had to eat a huge amount. As the seas cooled, prey grew scarce and great whites and orcas competed for food, it vanished about 3.6 million years ago.')}</p></article>
            <article><div class="ico">🦷</div><h3>${T('只剩牙齒也能當偵探', 'Detectives with only teeth')}</h3><p>${T('鯊魚的骨頭是軟骨，很少變成化石，巨齒鯊幾乎只留下牙齒和幾節脊椎，所以牠有多長，各研究估計差很多。梅爾維爾鯨的牙超過 36 公分，是已知最大的咬東西用的牙齒。', 'Shark bones are cartilage and rarely fossilise, so the megalodon left behind almost only teeth and a few backbones. That is why estimates of its length differ so much. Livyatan’s teeth were over 36 cm long, the biggest biting teeth known.')}</p></article>
          </div>
          <p class="more">${T('梅爾維爾鯨和巨齒鯊住在同一個時代的海裡，都吃鯨魚，可是沒有化石證明牠們打過架；滄龍住在更早的白堊紀，從來沒遇過牠們。巨齒鯊也不可能躲在馬里亞納海溝：那裡又冷又黑，食物太少。', 'Livyatan and the megalodon lived in the same seas at the same time and both ate whales, but no fossil shows they ever fought. The mosasaur lived much earlier, in the Cretaceous, and never met them. And the megalodon cannot be hiding in the Mariana Trench: it is cold and dark there, with too little food.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》的史前海怪三集：EP.170 巨齒鯊、EP.171 敢和巨齒鯊單挑的梅爾維爾鯨、EP.172 一口吞下鯊魚的滄龍（蒼龍）。', 'This experiment game goes with three episodes of Science Good Listen about prehistoric sea monsters: EP.170 the megalodon, EP.171 Livyatan, the whale that dared face the megalodon, and EP.172 the mosasaur that could swallow a shark.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的恐龍化石島聽故事', 'Listen on Dinosaur Fossil Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/171/">EP.171</a><a class="link-btn alt" href="https://play.kidsci.app/ep/172/">EP.172</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    $('.stage-note').hidden = tab === 'dig';
    canvas = $('#scene'); ctx = canvas.getContext('2d'); huntKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.onpointerdown = (e) => {
      ac(); const [px, py] = local(e);
      if (tab === 'hunt') {
        if (hg.stage === 'ready') { startHunt(); }
        if (hg.stage === 'play' && !hg.demo) { hg.target = { x: wx(px), y: clamp(wy(py), 0, M.H) }; hg.pointer = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else if (dig.stage === 'dig') { dig.brushing = true; dig.last = [px, py]; brushAt(px, py); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
    };
    canvas.onpointermove = (e) => {
      const [px, py] = local(e);
      if (tab === 'hunt') { if (hg.pointer && hg.stage === 'play') hg.target = { x: wx(px), y: clamp(wy(py), 0, M.H) }; }
      else if (dig.brushing) {
        const [lx, ly] = dig.last || [px, py], n = Math.ceil(Math.hypot(px - lx, py - ly) / 6);
        for (let k = 1; k <= n; k++) brushAt(mix(lx, px, k / n), mix(ly, py, k / n));
        dig.last = [px, py];
      }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { hg.pointer = false; dig.brushing = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：方向鍵或 WASD 游泳、空白鍵衝刺、Enter 聲納
  const KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1], A: [-1, 0], D: [1, 0], W: [0, -1], S: [0, 1] };
  const down = new Set();
  function keyVec() { let x = 0, y = 0; for (const k of down) { const v = KEYS[k]; if (v) { x += v[0]; y += v[1]; } } hg.keys.x = clamp(x, -1, 1); hg.keys.y = clamp(y, -1, 1); }
  window.addEventListener('keydown', (e) => {
    if (tab !== 'hunt' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (hg.stage === 'play' && !hg.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], #sonar')) return;
      if (KEYS[e.key]) { down.add(e.key); keyVec(); e.preventDefault(); }
      else if (e.key === ' ') { hg.keys.sprint = true; e.preventDefault(); }
      else if (e.key === 'Enter' && !e.repeat) { ping(); e.preventDefault(); }
    } else if (hg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startHunt(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (KEYS[e.key]) { down.delete(e.key); keyVec(); } if (e.key === ' ') hg.keys.sprint = false; });
  window.addEventListener('blur', () => { down.clear(); keyVec(); hg.keys.sprint = false; hg.held = { sprint: false }; hg.pointer = false; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      if (tab === 'hunt') { if (hg.w) { Object.assign(view, huntView(hg.w.W)); fit(); } world(); stepHunt(dt); ctx.clearRect(-1e4, -1e4, 2e4, 2e4); drawHunt(); }
      else { stepParts(dt); drawDig(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  hg.lv = unlockedLevel();
  render();
  newWorld();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__seamonster = { hg, dig, M, QUIZ, startHunt, retry, demo, ping, selectLevel, setTab, matchOwner, answer, nextQuestion, resetDig, autoBrush, brushAt, fossilBox,
    play(i, scale = 1) { if (i !== undefined) { hg.lv = i; } hg.scale = scale; resetHunt(); hg.auto = true; startHunt(); },
    digAll() { for (const f of M.FOSSILS) { const b = fossilBox(f); for (let y = -b.h / 2; y <= b.h / 2; y += 4) for (let x = -b.w / 2; x <= b.w / 2; x += 4) { if (dig.stage !== 'dig') return; brushAt(b.cx + x, b.cy + y); } if (dig.stage !== 'dig') return; } },
    get records() { return records; }, get best() { return best; }, get cam() { return cam; } };
})();
