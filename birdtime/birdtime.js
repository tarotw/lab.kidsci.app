'use strict';
// 候鳥的萬里長征——當一隻候鳥：起飛前點泥地裡的蟲吃胖（脂肪就是燃料），飛越大洋時按住拍翅膀往上、放開滑翔、往下俯衝；
// 搭順風、躲雷雨雲；海鳥抓魚、喝海水（鹽腺排鹽）、信天翁貼著浪滑翔；最重要的規則：抵達的日子要對上毛毛蟲高峰。
// 最後重現 2022 年斑尾鷸 B6 不停歇 11 天的紀錄。再到鳥類研究站：蛋的大小、梨形蛋、隱花色素、食物高峰配對。
// 規則和數字來自 birdtime-model.js。
(() => {
  const C = window.CONFIG, M = window.BirdtimeModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'game';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    plover: { ico: '🐛', name: ['金斑鴴：吃胖再出發', 'Golden plover: fatten up first'], short: ['吃胖', 'Fatten'] },
    tern: { ico: '🌬️', name: ['北極燕鷗：搭順風', 'Arctic tern: ride the wind'], short: ['順風', 'Tailwind'] },
    albatross: { ico: '🌊', name: ['信天翁：貼著浪飛、喝海水', 'Albatross: skim the waves, drink the sea'], short: ['信天翁', 'Albatross'] },
    flycatcher: { ico: '🌡️', name: ['斑姬鶲：毛毛蟲提早了！', 'Pied flycatcher: the caterpillars came early!'], short: ['提早了', 'Too warm'] },
    godwit: { ico: '🏆', name: ['2022 斑尾鷸 B6：11 天不停歇', '2022 godwit B6: 11 days nonstop'], short: ['B6 紀錄', 'B6 record'] },
  };
  const BIRD_NAME = { plover: ['太平洋金斑鴴', 'Pacific golden plover'], tern: ['北極燕鷗', 'Arctic tern'], albatross: ['漂泊信天翁', 'Wandering albatross'], flycatcher: ['斑姬鶲', 'Pied flycatcher'], godwit: ['斑尾鷸', 'Bar-tailed godwit'] };
  const ROUTE = {
    plover: [['夏威夷', 'Hawaii'], ['阿拉斯加', 'Alaska']], tern: [['南極海', 'Antarctic seas'], ['北極', 'the Arctic']],
    albatross: [['覓食的海', 'Feeding grounds'], ['孵蛋的小島', 'Nesting island']], flycatcher: [['西非', 'West Africa'], ['荷蘭的森林', 'Dutch woods']],
    godwit: [['阿拉斯加', 'Alaska'], ['塔斯馬尼亞', 'Tasmania']],
  };
  const READY = {
    plover: ['你是一隻<b>金斑鴴</b>，要從夏威夷飛到阿拉斯加生寶寶，中間是<b>沒辦法停下來的大海</b>！先<b>點泥地裡的蟲</b>吃胖：<b>脂肪就是飛行的燃料</b>。可是別吃太久——上面的月曆要看好：寶寶孵出來那天，<b>毛毛蟲要正多</b>！', 'You are a <b>Pacific golden plover</b> flying from Hawaii to Alaska to raise chicks, over <b>an ocean with nowhere to stop</b>! First <b>tap the bugs in the mud</b> to fatten up: <b>fat is flying fuel</b>. But do not eat too long: watch the calendar at the top. When your chicks hatch, <b>the bugs must be at their peak</b>!'],
    tern: ['<b>北極燕鷗</b>從南極飛回北極，是世界上遷徙最遠的鳥。天上有<b>藍色的順風</b>和<b>紅色的逆風</b>，換高度去搭順風，又快又省力！油不夠就<b>俯衝到海面抓魚</b>。要準時到北極！', 'The <b>Arctic tern</b> flies from Antarctica back to the Arctic: the longest migration of any bird. The sky has <b>blue tailwinds</b> and <b>red headwinds</b>; change height to ride the tailwind and fly faster for less effort! Low on fuel? <b>Dive to the sea to catch fish</b>. Get to the Arctic on time!'],
    albatross: ['<b>信天翁</b>的伴侶在小島上孵蛋，等你回去換班！高空是逆風；<b>貼著浪滑翔</b>，浪上的風會把你托起來，又快又不用拍翅膀。口渴就<b>俯衝碰一下海面喝海水</b>，可是別一直喝：<b>鹽腺</b>要時間把鹽排掉。', 'Your <b>albatross</b> partner is sitting on the egg, waiting for you to take a turn! High up there is a headwind; <b>glide low over the waves</b> and the wind off the waves lifts you, fast and with almost no flapping. Thirsty? <b>Dive and touch the sea to drink</b>, but not too much: your <b>salt glands</b> need time to get rid of the salt.'],
    flycatcher: ['<b>斑姬鶲</b>在非洲過冬。牠看<b>白天的長短</b>決定哪天出發，<b>不知道</b>歐洲的春天變暖了。現在荷蘭的<b>毛毛蟲高峰提早了</b>（灰色是以前）！先吃胖，白天一變長就出發，然後<b>一路搭順風、飛快一點</b>才追得上！', 'The <b>pied flycatcher</b> spends the winter in Africa. It uses <b>day length</b> to decide when to leave and <b>cannot know</b> that spring in Europe has warmed up. Now the Dutch <b>caterpillar peak comes earlier</b> (grey shows the past)! Fatten up, leave when the days get long, then <b>ride the tailwinds all the way</b> to catch up!'],
    godwit: ['真實紀錄！2022 年，一隻才 5 個月大的<b>斑尾鷸 B6</b>，從阿拉斯加<b>不停歇飛了 11 天</b>到澳洲塔斯馬尼亞。先吃胖，等<b>暴風（🌀）</b>來的那天出發，搭上強大的順風！鷸<b>不能停在海上</b>，飛低一點都不行。', 'A real record! In 2022 a <b>bar-tailed godwit called B6</b>, only five months old, flew from Alaska to Tasmania, Australia, <b>nonstop for 11 days</b>. Fatten up, then leave on a <b>storm day (🌀)</b> to catch its powerful tailwind! Godwits <b>cannot rest on the sea</b>, so do not fly too low.'],
  };
  const FAIL = {
    fuel: ['<b>沒油了！</b>身上的脂肪燒光，瘦巴巴的鳥飛不動了。長途飛行全靠起飛前存的脂肪。', '<b>Out of fuel!</b> All the fat is burned and the skinny bird cannot keep flying. Long flights run on the fat stored before take-off.'],
    sea: ['<b>撲通！</b>掉進海裡了！這種鳥<b>不是海鳥</b>，不能停在海上休息，只好拍著溼答答的翅膀……', '<b>Splash!</b> Into the sea! This bird is <b>not a seabird</b> and cannot rest on the water, so it flaps about with soggy wings…'],
    early: ['<b>太早到了！</b>地上還冷冰冰，寶寶孵出來的時候<b>毛毛蟲還沒出來</b>，沒東西吃。', '<b>Too early!</b> It is still cold, and when the chicks hatch <b>the caterpillars have not come out yet</b>. Nothing to eat.'],
    late: ['<b>太晚了！</b>寶寶孵出來的時候，毛毛蟲已經<b>長大變成蛾飛走了</b>，寶寶張著嘴巴等吃的。', '<b>Too late!</b> By the time the chicks hatch, the caterpillars have <b>turned into moths and flown away</b>, and the chicks are left with open mouths.'],
    deadline: ['<b>來不及了！</b>伴侶在蛋上等太久，肚子餓扁了，只好先離開去找東西吃。', '<b>Too late!</b> Your partner waited on the egg so long that it got too hungry and had to leave to find food.'],
    salt: ['<b>鹹死了！</b>一直喝海水，<b>鹽腺</b>來不及把鹽排出去，頭暈眼花。', '<b>Way too salty!</b> You kept drinking seawater and your <b>salt glands</b> could not get rid of the salt fast enough. Dizzy!'],
    thirst: ['<b>好渴！</b>太久沒喝水，飛不動了。信天翁可以喝海水，多的鹽再從鼻子排出去。', '<b>So thirsty!</b> Too long without a drink. Albatrosses can drink seawater and get rid of the extra salt through their nose.'],
  };
  const REC = {
    plover: { ico: '🐛', name: ['脂肪是燃料', 'Fat is fuel'], text: ['<b>太平洋金斑鴴</b>從夏威夷不停歇飛到阿拉斯加，大約 <b>3 天、4800 公里</b>（2011 年追蹤器研究）。海上沒地方停，全靠起飛前吃胖存下的<b>脂肪</b>。台灣冬天也看得到金斑鴴喔！', '<b>Pacific golden plovers</b> fly nonstop from Hawaii to Alaska, about <b>3 days and 4,800 km</b> (a 2011 tracking study). There is nowhere to stop at sea, so they rely on <b>fat</b> stored before take-off. You can see golden plovers in Taiwan in winter too!'], how: ['過第 1 關', 'Clear level 1'], date: ['3 天', '3 days'] },
    tern: { ico: '🌬️', name: ['最遠的遷徙', 'The longest migration'], text: ['<b>北極燕鷗</b>每年在北極和南極之間來回，2010 年的追蹤發現一年飛大約 <b>7 萬公里</b>！牠們不走直線，而是繞彎<b>搭順風</b>，路上還會停在大西洋中間吃東西。', '<b>Arctic terns</b> go back and forth between the Arctic and Antarctica every year. A 2010 tracking study found they fly about <b>70,000 km a year</b>! They do not fly straight: they curve along routes that <b>ride the winds</b>, and stop to feed in the middle of the Atlantic.'], how: ['過第 2 關', 'Clear level 2'], date: ['7 萬公里', '70,000 km'] },
    albatross: { ico: '🧂', name: ['喝海水的鳥', 'Seawater drinkers'], text: ['海鳥眼睛上方有一對<b>鹽腺</b>，像多一套小腎臟，把多的鹽變成很鹹的水，從<b>鼻孔滴出來</b>，所以能喝海水。信天翁用<b>動態滑翔</b>：利用海面上「越高風越大」的風，繞 S 形飛，幾乎不用拍翅膀。', 'Seabirds have a pair of <b>salt glands</b> above their eyes, like an extra set of tiny kidneys. They turn extra salt into very salty liquid that <b>drips out of the nostrils</b>, so the birds can drink seawater. Albatrosses use <b>dynamic soaring</b>: they fly S-shaped loops through the wind, which gets stronger with height above the sea, and hardly flap at all.'], how: ['過第 3 關', 'Clear level 3'], date: ['鹽腺', 'Salt gland'] },
    flycatcher: { ico: '🌡️', name: ['時間對不上', 'Out of step'], text: ['荷蘭的研究發現，春天變暖，<b>毛毛蟲高峰提早</b>，可是<b>斑姬鶲</b>在非洲看白天長短出發，到的日子沒怎麼變。在毛毛蟲高峰最早的地方，斑姬鶲<b>減少了大約九成</b>（2006 年）。不過科學家也提醒：鳥變少不一定只是因為時間對不上。', 'A Dutch study found that as springs got warmer the <b>caterpillar peak moved earlier</b>, but <b>pied flycatchers</b>, which leave Africa by day length, arrived on about the same dates. Where the caterpillar peak came earliest, flycatchers <b>declined by about 90%</b> (2006). Scientists also warn that mistiming is not always the only reason birds decline.'], how: ['過第 4 關', 'Clear level 4'], date: ['2006', '2006'] },
    b6: { ico: '🏆', name: ['B6：11 天不停歇', 'B6: 11 days nonstop'], text: ['2022 年 10 月，才 <b>5 個月大</b>的斑尾鷸 <b>B6</b>，從阿拉斯加不停歇飛到澳洲塔斯馬尼亞，大約 <b>13,560 公里、11 天</b>，是記錄到最長的不停歇飛行之一。斑尾鷸起飛前身體一半以上是<b>脂肪</b>，消化器官還會縮小，好讓身體變輕。', 'In October 2022 a bar-tailed godwit called <b>B6</b>, only <b>5 months old</b>, flew nonstop from Alaska to Tasmania, Australia: about <b>13,560 km in 11 days</b>, one of the longest nonstop flights ever recorded. Before take-off more than half of a godwit’s body can be <b>fat</b>, and its digestive organs shrink to save weight.'], how: ['過第 5 關', 'Clear level 5'], date: ['2022', '2022'] },
    oops: { ico: '🆘', name: ['遷徙的危險', 'Dangers on the way'], text: ['沒油、掉進海裡、遲到、太早……候鳥每一趟旅行都很危險。所以牠們要<b>吃胖</b>、會<b>看風出發</b>，還要算好時間。', 'Running out of fuel, falling into the sea, arriving too late or too early: every journey is risky for a migrating bird. That is why they <b>fatten up</b>, <b>pick the right wind</b> and time it just right.'], how: ['失敗一次（失敗也能拿到）', 'Fail once (you get this even for failing)'], date: ['危機', 'Danger'] },
    egg: { ico: '🥚', name: ['蛋的大小', 'Egg sizes'], text: ['世界上最小的鳥<b>吸蜜蜂鳥</b>，蛋只有咖啡豆那麼大；<b>鴕鳥蛋</b>長大約 15 公分、重大約 1.4 公斤，是現在的鳥裡最大的蛋。', 'The world’s smallest bird, the <b>bee hummingbird</b>, lays eggs the size of a coffee bean; an <b>ostrich egg</b> is about 15 cm long and weighs about 1.4 kg, the biggest egg of any living bird.'], how: ['研究站：蛋的大小', 'Lab: egg sizes'], date: ['蛋', 'Eggs'] },
    pear: { ico: '🍐', name: ['梨形蛋', 'Pear-shaped eggs'], text: ['<b>海鴉</b>把蛋直接下在懸崖的岩架上，沒有鳥巢！牠們的蛋一頭尖一頭圓，像梨子。研究發現，梨形蛋在<b>斜斜的岩架上比較穩</b>、比較不容易滾掉。以前大家說它會「繞小圈圈」，後來發現這不是最重要的原因。', '<b>Common murres</b> lay their egg straight onto a cliff ledge, with no nest! Their eggs are pointy at one end, like a pear. Research found that pear-shaped eggs are <b>more stable on sloping ledges</b> and less likely to roll off. People used to say they “roll in a small circle”, but that turned out not to be the main reason.'], how: ['研究站：梨形蛋', 'Lab: pear eggs'], date: ['海鴉', 'Murre'] },
    mag: { ico: '🧲', name: ['看見磁場？', 'Seeing magnetism?'], text: ['候鳥眼睛裡有一種蛋白質叫<b>隱花色素</b>（CRY4），2021 年實驗室發現，歐亞鴝的 CRY4 會被磁場影響，可能讓鳥「看見」地球磁場的方向。不過這還要在鳥的眼睛裡證實。想當候鳥找路？去玩「候鳥大遷徙」！', 'Migrating birds have a protein in their eyes called <b>cryptochrome</b> (CRY4). In 2021 a lab study found that the European robin’s CRY4 responds to magnetic fields, which might let birds “see” the direction of Earth’s magnetic field. This still has to be shown inside a bird’s eye. Want to navigate like a migrant? Play “The great bird migration”!'], how: ['研究站：隱花色素', 'Lab: cryptochrome'], date: ['CRY4', 'CRY4'] },
    peak: { ico: '📅', name: ['對上食物高峰', 'Hitting the food peak'], text: ['鳥寶寶要很多毛毛蟲。抵達以後還要築巢、下蛋、孵蛋，所以要<b>比毛毛蟲高峰早到</b>。春天變暖，高峰提早，鳥也要跟著提早。如果兩個一起晚 14 天，時間差沒變，<b>重疊也不變</b>。', 'Chicks need lots of caterpillars. After arriving, birds still have to build a nest, lay and incubate, so they must <b>arrive before the caterpillar peak</b>. When spring warms the peak comes earlier, and birds must come earlier too. If both shift 14 days later, the gap is the same, so <b>the overlap does not change</b>.'], how: ['研究站：食物高峰', 'Lab: food peak'], date: ['高峰', 'Peak'] },
  };
  const ST_TEXT = {
    egg: { ico: '🥚', name: ['蛋的大小', 'Egg sizes'] },
    pear: { ico: '🍐', name: ['梨形蛋', 'Pear eggs'] },
    mag: { ico: '🧲', name: ['看見磁場', 'Magnetic eyes'] },
    peak: { ico: '📅', name: ['食物高峰', 'Food peak'] },
  };
  const STATIONS = ['egg', 'pear', 'mag', 'peak'];
  const EGG_TEXT = { hummer: { ico: '🐦', name: ['吸蜜蜂鳥', 'Bee hummingbird'] }, sparrow: { ico: '🐤', name: ['麻雀', 'Sparrow'] }, hen: { ico: '🐔', name: ['雞', 'Chicken'] }, ostrich: { ico: '🦤', name: ['鴕鳥', 'Ostrich'] } };
  const EGG_SHUFFLE = ['hen', 'hummer', 'ostrich', 'sparrow'];

  // ---------- 狀態 ----------
  let records = load('kidsci-birdtime-records', []).filter((k) => REC[k]);
  let best = load('kidsci-birdtime-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-birdtime-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', flapIn: false, diveIn: false, kFlap: false, kDive: false, cv: 0, peckQ: null, goReq: false, demo: false, auto: false, autoUnlock: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, result: null, flash: 0, warnT: 0, birdX: 0.5, peckT: 0, wingPh: 0, splashes: [] };
  const rs = { st: 'egg', eggI: 0, eggWrong: null, shape: 'round', tried: {}, egg: null, magR: 0, magA: 0, magHold: 0, magDrag: null, magTurn: 0, arr: 25, temp: 0, pkTask: 0, pq: null };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-birdtime-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
        audio.out = a.createGain(); audio.out.gain.value = 0.6; audio.out.connect(comp).connect(a.destination);
        const n = a.sampleRate, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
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
  function hiss(f0, f1, dur, gain, delay = 0) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.Q.value = 0.8;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.4, 0.18, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); setTimeout(() => ding(), 520); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }
  const gulp = () => { tone('sine', 300, 600, 0.1, 0.12); tone('sine', 280, 520, 0.1, 0.1, 0.12); };
  const chirp = () => { tone('sine', 2200, 3200, 0.07, 0.06); tone('sine', 2600, 3600, 0.06, 0.05, 0.09); };
  const splash = () => { hiss(2400, 300, 0.45, 0.14); tone('sine', 220, 80, 0.3, 0.12); };
  const whoosh = () => hiss(600, 2400, 0.5, 0.1);
  const thunder = () => { hiss(180, 60, 1.1, 0.25); tone('sawtooth', 70, 40, 0.6, 0.06); };
  const flapSnd = () => hiss(900, 500, 0.08, 0.035);
  const beat = () => { tone('sine', 70, 50, 0.12, 0.25); tone('sine', 65, 45, 0.12, 0.2, 0.16); };

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 460;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function text(str, x, y, { size = 14, color = '#fff', align = 'center', weight = 800, outline = 'rgba(8,14,24,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = Math.max(3, size / 4); ctx.strokeStyle = outline; ctx.strokeText(str, x, y); }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  function rrect(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function chip(str, x, y, { align = 'left', size = 13, color = '#fff', bg = 'rgba(8,14,24,.72)' } = {}) {
    ctx.font = `800 ${size}px ${FONT}`; const w = ctx.measureText(str).width + 16, h = size + 10;
    const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    ctx.fillStyle = bg; rrect(x0, y, w, h, h / 2); ctx.fill();
    text(str, x0 + w / 2, y + h / 2 + 0.5, { size, color, outline: null });
    return w;
  }
  function floatText(str, px, py, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    if (live.length > 3) live[0].remove();
    const el = document.createElement('span'); el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(px, 110, cw - 110)}px`; el.style.top = `${clamp(py, 110, Math.max(110, ch - 50)) + Math.min(2, live.length) * 32}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.2; } else if (p.kind === 'drop') { p.vy += 500 * dt; } else if (p.kind === 'feather') { p.vy += 40 * dt; p.vx = Math.sin(p.rot) * 30; }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'drop') { ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col || '#bfe8ff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'feather') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col || '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.35, 0, 0, 7); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'ring') { ctx.globalAlpha = a; ctx.strokeStyle = p.col || '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * (2 - a), p.r * 0.35 * (2 - a), 0, 0, 7); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd56a', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }
  function splashAt(x, y, n = 18) { for (let i = 0; i < n; i++) { const a = rnd(-Math.PI * 0.9, -Math.PI * 0.1), v = rnd(80, 260); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'drop', rnd(2, 4), rnd(0.5, 1), '#cfeeff'); } puff(x, y + 2, 0, 0, 'ring', 22, 0.8, '#e6f7ff'); }
  function mix(a, b, k) { const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], clamp(k, 0, 1)))).join(',')})`; }

  // ---------- 畫一隻鳥（側面、朝右；單位：身體長大約 40） ----------
  const PAL = {
    plover: { body: '#d6ad3e', belly: '#1c1c1c', back: '#7f6320', spot: '#f5d76e', wing: '#6e5519', beak: '#1e1e1e', beakLen: 8, wingLen: 36, tail: '#5a4514', stripe: '#f4f1e6' },
    tern: { body: '#f4f6f8', belly: '#ffffff', back: '#c3ced8', wing: '#b6c2cd', beak: '#e8432e', cap: '#141414', beakLen: 12, wingLen: 44, tail: '#dfe6ec', fork: true },
    albatross: { body: '#fbfbf7', belly: '#ffffff', back: '#ecebe4', wing: '#3a3d44', beak: '#f1b49d', beakLen: 15, wingLen: 70, tail: '#3a3d44', hook: true },
    flycatcher: { body: '#1d1d20', belly: '#fafafa', back: '#1d1d20', wing: '#26262a', patch: '#fafafa', beak: '#111', beakLen: 6, wingLen: 30, tail: '#1d1d20', forehead: '#fff' },
    godwit: { body: '#b98a5a', belly: '#dcbf95', back: '#7d5a38', spot: '#e6cda3', wing: '#6e5134', beak: '#d58aa0', beakTip: '#2a2018', beakLen: 27, wingLen: 42, tail: '#5e4128', up: true },
  };
  /** o：kind、wing（翅膀角度）、fat 0–1、stand 站著、tuck 收翅膀、peck 低頭啄、tilt、drip 鹽水、dizzy */
  function bird(x, y, s, o = {}) {
    const P = PAL[o.kind] || PAL.plover, fat = clamp(o.fat ?? 0.5, 0, 1);
    const rx = 15 * (0.85 + fat * 0.45), ry = 10 * (0.8 + fat * 0.55);
    ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s); if (o.tilt) ctx.rotate(o.tilt);
    const wa = o.wing ?? 0, wl = P.wingLen * (o.tuck ? 0.55 : 1);
    // 後面的翅膀
    const wingPath = (ang, col, back) => {
      ctx.save(); ctx.translate(-2, -ry * 0.45); ctx.rotate(-ang - (back ? 0.25 : 0));
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-wl * 0.4, -10, -wl, -2); ctx.quadraticCurveTo(-wl * 0.55, 6, -6, 6); ctx.closePath(); ctx.fill();
      if (P.patch && !back) { ctx.fillStyle = P.patch; ctx.fillRect(-wl * 0.45, -1, wl * 0.22, 4); }
      ctx.restore();
    };
    if (!o.stand) wingPath(wa * 0.8, mix(P.wing.length === 7 ? P.wing : '#555555', '#000000', 0.25), true);
    // 腳
    if (o.stand) {
      ctx.strokeStyle = o.kind === 'tern' ? '#e8432e' : '#3a3a3a'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      for (const k of [-3, 4]) { ctx.beginPath(); ctx.moveTo(k, ry * 0.7); ctx.lineTo(k + (o.peck ? 2 : 0), ry + 12); ctx.lineTo(k + 6, ry + 12); ctx.stroke(); }
    }
    // 尾巴
    ctx.fillStyle = P.tail; ctx.beginPath();
    if (P.fork) { ctx.moveTo(-rx + 4, -2); ctx.lineTo(-rx - 20, -8); ctx.lineTo(-rx - 10, 0); ctx.lineTo(-rx - 20, 6); ctx.lineTo(-rx + 4, 3); }
    else { ctx.moveTo(-rx + 4, -3); ctx.lineTo(-rx - 11, -5); ctx.lineTo(-rx - 11, 3); ctx.lineTo(-rx + 4, 4); }
    ctx.closePath(); ctx.fill();
    // 身體
    ctx.fillStyle = P.body; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 7); ctx.fill();
    ctx.fillStyle = P.belly; ctx.beginPath(); ctx.ellipse(2, ry * 0.35, rx * 0.85, ry * 0.62, 0, 0, Math.PI); ctx.fill();
    if (P.spot) { ctx.fillStyle = P.spot; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-rx * 0.6 + (i % 5) * rx * 0.28, -ry * 0.55 + Math.floor(i / 5) * ry * 0.3, 1.6, 0, 7); ctx.fill(); } }
    if (P.stripe) { ctx.strokeStyle = P.stripe; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(rx * 0.95, -ry * 0.3); ctx.quadraticCurveTo(rx * 0.3, ry * 0.05, -rx * 0.6, ry * 0.15); ctx.stroke(); }
    // 頭
    const hx = rx * 0.92, hy = -ry * 0.55 + (o.peck ? 10 : 0), hr = 7.2;
    ctx.fillStyle = P.body; ctx.beginPath(); ctx.arc(hx, hy, hr, 0, 7); ctx.fill();
    if (P.cap) { ctx.fillStyle = P.cap; ctx.beginPath(); ctx.arc(hx, hy, hr, Math.PI * 0.95, Math.PI * 2.1); ctx.fill(); }
    if (P.forehead) { ctx.fillStyle = P.forehead; ctx.beginPath(); ctx.arc(hx + 4.5, hy - 3, 2, 0, 7); ctx.fill(); }
    if (o.kind === 'plover') { ctx.fillStyle = P.belly; ctx.beginPath(); ctx.arc(hx + 1, hy + 2.5, hr * 0.75, 0.1, Math.PI * 0.9); ctx.fill(); }
    // 嘴
    const bl = P.beakLen, by = hy + 1;
    ctx.fillStyle = P.beak; ctx.beginPath(); ctx.moveTo(hx + hr - 1.5, by - 2.2);
    if (P.up) { ctx.quadraticCurveTo(hx + hr + bl * 0.6, by - 1, hx + hr + bl, by - 4.5); ctx.lineTo(hx + hr + bl, by - 3); ctx.quadraticCurveTo(hx + hr + bl * 0.6, by + 1.2, hx + hr - 1.5, by + 2); }
    else if (P.hook) { ctx.lineTo(hx + hr + bl, by - 1.2); ctx.quadraticCurveTo(hx + hr + bl + 3, by + 0.5, hx + hr + bl - 1, by + 3); ctx.lineTo(hx + hr - 1.5, by + 2.4); }
    else { ctx.lineTo(hx + hr + bl, by); ctx.lineTo(hx + hr - 1.5, by + 2.2); }
    ctx.closePath(); ctx.fill();
    if (P.beakTip) { ctx.fillStyle = P.beakTip; ctx.beginPath(); ctx.arc(hx + hr + bl - 2, by - 3.6, 1.6, 0, 7); ctx.fill(); }
    if (P.hook) { ctx.fillStyle = '#c9a08a'; ctx.fillRect(hx + hr + 1, by - 3.2, 4, 1.6); }
    // 眼睛
    if (o.dizzy) { text('✕', hx + 2, hy - 1.5, { size: 7, color: '#222', outline: null }); }
    else { ctx.fillStyle = (P.cap || o.kind === 'flycatcher') ? '#fff' : '#111'; ctx.beginPath(); ctx.arc(hx + 2.5, hy - 1.5, 2, 0, 7); ctx.fill(); ctx.fillStyle = (P.cap || o.kind === 'flycatcher') ? '#111' : '#fff'; ctx.beginPath(); ctx.arc(hx + 3, hy - 2, (P.cap || o.kind === 'flycatcher') ? 1.2 : 0.7, 0, 7); ctx.fill(); }
    // 前面的翅膀
    if (!o.stand) wingPath(wa, P.wing, false);
    else { ctx.fillStyle = P.wing; ctx.beginPath(); ctx.ellipse(-3, -1, rx * 0.75, ry * 0.5, -0.12, 0, 7); ctx.fill(); if (P.patch) { ctx.fillStyle = P.patch; ctx.fillRect(-6, -2, 7, 3); } }
    ctx.restore();
  }

  // ---------- 玩法一：萬里長征 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv, (Math.random() * 1e9) | 0), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, flapIn: false, diveIn: false, kFlap: false, kDive: false, cv: 0, peckQ: null, goReq: false, demo: false, auto: false, flash: 0, warnT: 0, result: null, birdX: 0.5, peckT: 0 });
    parts.length = 0;
  }
  function selectLevel(i) {
    if ((i > unlockedLevel() && !(cg.autoUnlock && i === cg.lv + 1)) || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; cg.autoUnlock = false; resetGame(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startGame(mode) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetGame();
    cg.auto = mode === 'auto'; cg.demo = mode === 'demo';
    cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); chirp(); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame(); }
  function demo() { if (cg.stage === 'play') return; resetGame(); startGame('demo'); }
  function depart() { if (cg.stage === 'play' && cg.s.phase === 'fat' && !cg.demo && !cg.auto && !lvNow().fat.cue) cg.goReq = true; }
  function finish(res) {
    const s = cg.s; cg.endT = 0; cg.flapIn = cg.diveIn = cg.kFlap = cg.kDive = false; cg.cv = 0; cg.result = res;
    document.querySelectorAll('.hold.down').forEach((b) => b.classList.remove('down'));
    if (res === 'done') {
      cg.stage = 'top'; cg.stars = M.stars(s, cg.lv);
      confetti(cw / 2, ch * 0.45); fanfare(); cg.flash = 0.5;
      floatText(lvNow().timing === 'record' ? T('🏆 抵達塔斯馬尼亞！', '🏆 Tasmania!') : lvNow().timing === 'deadline' ? T('💞 準時回來換班！', '💞 Back in time!') : T('🐣 寶寶吃飽飽！', '🐣 Well-fed chicks!'), cw / 2, ch * 0.32, true);
      if (cg.auto) cg.autoUnlock = true;
      if (!cg.demo && !cg.auto) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-birdtime-stars', best); }
        unlock(['plover', 'tern', 'albatross', 'flycatcher', 'b6'][cg.lv]);
      }
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.45;
      if (res === 'sea') { splash(); splashAt(W.bx, W.yS(0)); }
      floatText({ fuel: T('🪫 沒油了！', '🪫 Out of fuel!'), sea: T('🌊 撲通！', '🌊 Splash!'), early: T('🥶 太早了！', '🥶 Too early!'), late: T('🦋 太晚了！', '🦋 Too late!'), deadline: T('⏰ 來不及了！', '⏰ Too late!'), salt: T('🧂 鹹死了！', '🧂 Too salty!'), thirst: T('💧 好渴！', '💧 So thirsty!') }[res], cw / 2, ch * 0.32, true);
      if (!cg.demo && !cg.auto) unlock('oops');
    }
    renderPanel();
  }
  function stepGame(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt);
    cg.peckT = Math.max(0, cg.peckT - dt);
    if (cg.stage !== 'play') { if (cg.stage !== 'ready') cg.endT += dt; return; }
    const auto = cg.demo || cg.auto, Lv = lvNow();
    let inp;
    if (auto) inp = M.autopilot(cg.s, cg.lv);
    else inp = { flap: cg.flapIn || cg.kFlap || cg.cv > 0, dive: cg.diveIn || cg.kDive || cg.cv < 0, peck: cg.peckQ ? cg.peckQ.x : null, peckY: cg.peckQ ? cg.peckQ.y : null, go: cg.goReq };
    cg.peckQ = null; cg.goReq = false;
    if (inp.peck != null) { cg.peckT = 0.25; cg.birdX = clamp(inp.peck, 0.08, 0.92); }
    const flapping = inp.flap && !inp.dive;
    cg.wingPh += dt * (flapping ? 16 : 0);
    if (flapping && Math.floor(cg.wingPh / Math.PI) !== Math.floor((cg.wingPh - dt * 16) / Math.PI)) flapSnd();
    cg.acc += dt * (cg.auto ? 2 : 1);
    let first = true;
    while (cg.acc >= DT && cg.stage === 'play') {
      cg.acc -= DT;
      const b = cg.s;
      cg.s = M.step(b, first ? inp : { ...inp, peck: null, go: false }, DT, cg.lv); first = false;
      const s = cg.s;
      if (s.eaten > b.eaten) { chirp(); const x = W.fx(s.lastBite), y = W.groundY; floatText(`+${Lv.fat.bite} 🛢️`, x, y - 60); for (let i = 0; i < 6; i++) puff(x, y, rnd(-60, 60), rnd(-120, -40), 'spark', 3, 0.5, '#ffd56a'); buzz(12); }
      if (s.phase === 'fat' && Lv.fat && s.F >= Lv.fat.need && b.F < Lv.fat.need) { ding(); floatText(T('⛽ 油夠了！', '⛽ Enough fuel!'), cw * 0.6, ch * 0.35); }
      if (s.phase === 'fat' && Lv.timing === 'peak' && !Lv.fat.cue) { const w = M.goodWindow(Lv), a0 = M.predictArrival(Lv, b), a1 = M.predictArrival(Lv, s); if (a0 < w[0] && a1 >= w[0]) { ding(); floatText(T('🎯 現在出發剛剛好！', '🎯 Leave now: just right!'), cw / 2, ch * 0.3, true); } if (a0 < w[1] && a1 >= w[1]) { beat(); floatText(T('⏰ 再不走就太晚了！', '⏰ Leave now or be late!'), cw / 2, ch * 0.3, true); } }
      if (s.phase === 'fat' && Lv.fat && Lv.fat.storms && M.stormGoAt(Lv, s.day) && !M.stormGoAt(Lv, b.day)) { thunder(); floatText(T('🌀 暴風來了！順風出發！', '🌀 Storm! Tailwind time!'), cw / 2, ch * 0.3, true); }
      if (s.phase === 'fly' && b.phase === 'fat') {
        whoosh(); buzz(30);
        floatText(s.cueGo ? T('☀️ 白天變長了：出發！', '☀️ Days are long: go!') : s.stormGo ? T('🌀 搭著暴風的順風出發！', '🌀 Off on the storm’s tailwind!') : T('🛫 出發！', '🛫 Take-off!'), cw / 2, ch * 0.3, true);
        renderPanel();
      }
      if (s.phase === 'fly' && b.phase === 'fly') {
        if (s.gotFish > b.gotFish) { ding(); splash(); splashAt(W.bx, W.yS(0), 10); floatText(`🐟 +${M.FISH_E}`, W.bx + 40, W.yS(0) - 60); }
        if (s.inStorm && !b.inStorm) { thunder(); cg.flash = 0.35; shake = 0.35; buzz([30, 30, 60]); floatText(T('⛈️ 雷雨雲！快離開', '⛈️ Storm cloud! Get out'), cw / 2, ch * 0.3, true); }
        if (s.drinking && !b.drinking) { gulp(); splashAt(W.bx + 10, W.yS(0), 8); }
        if (s.wet && !b.wet && !Lv.salt && !Lv.fish) splash();
        if (Math.sign(Math.round(s.w * 10)) !== Math.sign(Math.round(b.w * 10)) && !s.inStorm && !b.inStorm) {
          if (s.w > 0.25 && !Lv.wave) floatText(T('💨 順風！好快', '💨 Tailwind! Zoom'), W.bx + 30, W.yS(s.y) - 50);
          else if (s.w < 0) floatText(T('😣 逆風，好慢', '😣 Headwind: slow'), W.bx + 30, W.yS(s.y) - 50);
        }
        if (Lv.salt && s.S >= 60 && b.S < 60) { beat(); floatText(T('🧂 太鹹了！先別喝', '🧂 Too salty! Stop drinking'), cw / 2, ch * 0.3); }
        if (Lv.salt && s.S > 2 && Math.random() < DT * 6) puff(W.bx + 22 * W.U, W.yS(s.y) - 4 * W.U, rnd(-10, 10), 20, 'drop', 2, 0.6, '#e8f6ff');
      }
      if (s.res) { finish(s.res); break; }
    }
    const s = cg.s;
    cg.warnT -= dt;
    if (s.phase === 'fly' && (s.F < 12 || (Lv.salt && (s.S > 75 || s.W < 18)) || (!Lv.seabird && s.y < 0.1 && !M.onLand(Lv, s.p))) && cg.warnT <= 0 && cg.stage === 'play') { beat(); cg.warnT = 0.9; buzz(30); }
    if (s.phase === 'fly' && s.w > 0.3 && Math.random() < dt * 8) puff(W.bx - 30, W.yS(s.y) + rnd(-14, 14), -rnd(200, 320), 0, 'spark', 1.4, 0.4, '#d8f4ff');
    updatePlay();
  }

  // ---------- 畫「萬里長征」 ----------
  const W = { bx: 0, topY: 0, seaY: 0, groundY: 0, U: 1, PX: 60, yS: (y) => y, xS: (p) => p, fx: (x) => x };
  function layout() {
    W.U = clamp(Math.min(cw / 520, ch / 420), 0.7, 1.5);
    W.topY = narrow ? 110 : 100; W.seaY = ch - 34; W.bx = cw * 0.3; W.PX = clamp(cw / 11, 36, 110);
    W.yS = (y) => W.seaY - 6 - y * (W.seaY - 6 - W.topY - 12);
    W.xS = (p) => W.bx + (p - cg.s.p) * W.PX;
    W.groundY = ch * 0.62; W.fx = (x) => 30 + x * (cw - 60);
  }
  const SKY = {
    plover: ['#7fc6ee', '#cdeefb'], tern: ['#9fc4dd', '#e8f2f7'], albatross: ['#7f9fb8', '#cfdde6'], flycatcher: ['#f0c07a', '#fbe7c2'], godwit: ['#8fb2cf', '#dbe7ee'],
  };
  function drawSky(L0) {
    const [a, b] = SKY[L0.id];
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, a); g.addColorStop(1, b);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 雲（慢慢往後飄）
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < 6; i++) { const x = ((i * 233 - cg.s.p * W.PX * 0.3) % (cw + 200) + cw + 200) % (cw + 200) - 100, y = W.topY + 20 + (i * 71) % Math.max(40, (W.seaY - W.topY) * 0.6); for (const [dx, r] of [[-22, 16], [0, 22], [24, 15]]) { ctx.beginPath(); ctx.arc(x + dx, y, r * W.U, 0, 7); ctx.fill(); } }
  }
  function drawSea(L0) {
    const sy = W.seaY;
    const deep = L0.id === 'tern' || L0.id === 'albatross' ? '#2c5d86' : '#2d72a8';
    ctx.fillStyle = deep; ctx.fillRect(0, sy, cw, ch - sy);
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
    const off = (cg.s.p * W.PX) % 40;
    for (let row = 0; row < 3; row++) { ctx.beginPath(); for (let x = -40; x <= cw + 40; x += 8) { const yy = sy + 4 + row * 9 + Math.sin((x + off + row * 13) * 0.16 + time * 2) * (L0.wave ? 3.5 : 2); if (x === -40) ctx.moveTo(x, yy); else ctx.lineTo(x, yy); } ctx.globalAlpha = 0.7 - row * 0.2; ctx.stroke(); }
    ctx.globalAlpha = 1;
    // 陸地
    for (const [a, b] of L0.land) {
      const x0 = W.xS(a), x1 = W.xS(b); if (x1 < -20 || x0 > cw + 20) continue;
      const col = L0.id === 'flycatcher' ? (a < 10 ? '#c9a15c' : '#5f9a4a') : L0.id === 'tern' && a > 10 ? '#e8eef2' : '#4f8d45';
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, ch); ctx.lineTo(x0, sy + 2); ctx.quadraticCurveTo(x0 + 20, sy - 10, x0 + 40, sy - 8); ctx.lineTo(x1 - 40, sy - 8); ctx.quadraticCurveTo(x1 - 20, sy - 10, x1, sy + 2); ctx.lineTo(x1, ch); ctx.closePath(); ctx.fill();
      // 終點的樹和鳥巢
      if (a > 5 && x0 < cw) {
        const tx = W.xS(L0.L) + 30;
        if (L0.id === 'albatross') { ctx.fillStyle = '#7da35a'; ctx.beginPath(); ctx.ellipse(tx, sy - 10, 46, 14, 0, Math.PI, 0); ctx.fill(); bird(tx, sy - 20, 0.75 * W.U, { kind: 'albatross', stand: true, fat: 0.4 }); text('🥚', tx + 22, sy - 12, { size: 14, outline: null }); }
        else if (L0.id === 'godwit') { text('🏁', tx, sy - 30, { size: 26, outline: null }); }
        else {
          ctx.fillStyle = '#6b4a2b'; ctx.fillRect(tx - 5, sy - 70 * W.U, 10, 70 * W.U);
          ctx.fillStyle = L0.id === 'tern' ? '#9fb7a2' : '#3f8a3e'; ctx.beginPath(); ctx.arc(tx, sy - 78 * W.U, 30 * W.U, 0, 7); ctx.fill();
          text('🪺', tx + 6, sy - 66 * W.U, { size: 18, outline: null });
        }
      }
    }
  }
  function drawWinds(L0) {
    const s = cg.s;
    for (const b of L0.winds) {
      if (b.storm && !s.stormGo) continue; if (b.calm && s.stormGo) continue;
      if (Math.abs(b.w) < 0.15) continue;
      const x0 = Math.max(0, W.xS(b.p[0])), x1 = Math.min(cw, W.xS(b.p[1])); if (x1 <= x0) continue;
      const y0 = W.yS(b.y[1]), y1 = W.yS(b.y[0]), tail = b.w > 0;
      ctx.fillStyle = tail ? 'rgba(110,190,255,.2)' : 'rgba(255,120,90,.16)'; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      ctx.strokeStyle = tail ? 'rgba(235,250,255,.75)' : 'rgba(255,215,200,.6)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      const sp = 70, off = ((time * b.w * 260) % sp + sp) % sp;
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
      for (let yy = y0 + 10; yy < y1 - 4; yy += 22) for (let xx = x0 - sp + off + ((yy * 7) % sp); xx < x1; xx += sp) {
        ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + (tail ? 18 : -18), yy); ctx.stroke();
        ctx.beginPath(); const hx = xx + (tail ? 18 : -18), d = tail ? -5 : 5; ctx.moveTo(hx + d, yy - 4); ctx.lineTo(hx, yy); ctx.lineTo(hx + d, yy + 4); ctx.stroke();
      }
      ctx.restore();
      const lx = clamp(x0 + 8, lvNow().salt ? 70 : 8, cw - 90);
      if (y1 - y0 > 26) chip(tail ? T('💨 順風', '💨 Tailwind') : T('逆風', 'Headwind'), lx, y0 + 4, { size: 11, color: tail ? '#e9f8ff' : '#ffd9cc', bg: tail ? 'rgba(20,80,140,.7)' : 'rgba(140,40,20,.7)' });
    }
    if (L0.heat) {
      const x0 = Math.max(0, W.xS(L0.heat[0])), x1 = Math.min(cw, W.xS(L0.heat[1]));
      if (x1 > x0) { ctx.fillStyle = `rgba(255,140,40,${0.16 + 0.05 * Math.sin(time * 6)})`; ctx.fillRect(x0, W.yS(0.3), x1 - x0, W.yS(0) - W.yS(0.3)); chip(T('🔥 沙漠好熱', '🔥 Hot desert'), clamp(x0 + 8, 8, cw - 110), W.yS(0.3) + 4, { size: 11, color: '#fff1dc', bg: 'rgba(150,70,10,.7)' }); }
    }
    if (L0.wave) {
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2;
      for (let i = 0; i < 9; i++) { const x = ((i * 97 - (cg.s.p * W.PX) % 97) + cw) % (cw + 60) - 30, yy = W.yS(0.04) - ((time * 30 + i * 13) % 34); ctx.beginPath(); ctx.moveTo(x, yy + 6); ctx.lineTo(x, yy - 6); ctx.moveTo(x - 4, yy - 2); ctx.lineTo(x, yy - 6); ctx.lineTo(x + 4, yy - 2); ctx.stroke(); }
      ctx.setLineDash([5, 6]); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.beginPath(); ctx.moveTo(0, W.yS(M.WAVE_BAND)); ctx.lineTo(cw, W.yS(M.WAVE_BAND)); ctx.stroke(); ctx.setLineDash([]);
      text(T('🌊 貼著浪：被托起來、加速', '🌊 Skim the waves: lift + speed'), cw - 10, W.yS(M.WAVE_BAND) - 9, { size: narrow ? 10.5 : 12, align: 'right', color: '#f0fbff' });
    }
  }
  function drawStorms(L0) {
    for (const c of L0.storms) {
      const x = W.xS(c.p), y = W.yS(c.y), r = c.r * (W.seaY - W.topY);
      if (x < -r * 3 || x > cw + r * 3) continue;
      ctx.fillStyle = '#4a5160';
      for (const [dx, dy, k] of [[-1.1, 0.1, 0.7], [0, -0.2, 1], [1.1, 0.1, 0.75], [0.5, 0.35, 0.7], [-0.5, 0.35, 0.7]]) { ctx.beginPath(); ctx.arc(x + dx * r * 1.6, y + dy * r, r * k, 0, 7); ctx.fill(); }
      if (Math.sin(time * 7 + c.p) > 0.85) { ctx.strokeStyle = '#ffe66a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y + r * 0.5); ctx.lineTo(x - 8, y + r * 1.1); ctx.lineTo(x + 4, y + r * 1.1); ctx.lineTo(x - 6, y + r * 1.8); ctx.stroke(); }
      ctx.fillStyle = 'rgba(160,190,230,.5)'; for (let i = 0; i < 8; i++) { const rx = x + (i - 4) * 9, ry = y + r * 0.7 + ((time * 160 + i * 23) % (r * 1.4)); ctx.fillRect(rx, ry, 1.5, 7); }
    }
  }
  function drawFish(L0) {
    if (!L0.fish) return;
    for (const f of cg.s.fish) {
      if (f.got) continue; const x = W.xS(f.p); if (x < -30 || x > cw + 30) continue;
      const y = W.yS(0) + 4, j = Math.max(0, Math.sin(time * 4 + f.p * 3)) * 14;
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y + 4, 26, 6, 0, 0, 7); ctx.stroke();
      for (const dx of [-10, 6]) { ctx.save(); ctx.translate(x + dx, y - j * (dx < 0 ? 1 : 0.6)); ctx.rotate(-0.4); ctx.fillStyle = '#d7e6f2'; ctx.beginPath(); ctx.ellipse(0, 0, 8, 3.5, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-12, -4); ctx.lineTo(-12, 4); ctx.fill(); ctx.restore(); }
      if (cg.stage === 'play' && x > W.bx && x - W.bx < W.PX * 3) text('🐟', x, y - 26, { size: 15, outline: null });
    }
  }
  function drawFlyBird() {
    const s = cg.s, L0 = lvNow(), fail = cg.stage === 'fail' ? cg.result : null;
    let y = W.yS(s.y), tilt = clamp(-s.vy * 0.6, -0.45, 0.6), wing = 0, tuck = false;
    const flapping = cg.stage === 'play' && (cg.flapIn || cg.kFlap || cg.cv > 0 || ((cg.demo || cg.auto) && M.autopilot(s, cg.lv).flap));
    const diving = cg.stage === 'play' && (cg.diveIn || cg.kDive || cg.cv < 0 || ((cg.demo || cg.auto) && M.autopilot(s, cg.lv).dive));
    if (flapping) wing = Math.sin(cg.wingPh) * 0.9; else if (diving) { tuck = true; wing = 0.35; } else wing = -0.08 + Math.sin(time * 2) * 0.04;
    if (fail === 'fuel') { y = lerp(y, W.yS(0), clamp(cg.endT, 0, 1)); tilt = 0.8; wing = Math.sin(time * 18) * 0.5; }
    if (fail === 'sea') { y = W.yS(0) + 4 + Math.sin(time * 3) * 2; tilt = 0; wing = Math.sin(time * 10) * 0.6; }
    if (s.wet && cg.stage === 'play') y = W.yS(0) - 2;
    let bx = W.bx;
    if (s.phase === 'end' && !fail) { const k = clamp(cg.endT / 1.4, 0, 1), tx = W.xS(L0.L) + 30 - 18 * W.U, ty = L0.id === 'albatross' || L0.id === 'godwit' ? W.seaY - 24 * W.U : W.seaY - 92 * W.U; bx = lerp(bx, tx, k); y = lerp(y, ty, k); tilt = lerp(tilt, 0, k); wing = k < 1 ? Math.sin(time * 14) * 0.7 : -0.1; }
    bird(bx, y, 1.05 * W.U, { kind: L0.bird, wing, tuck, fat: s.F / 100, tilt, dizzy: fail === 'salt' || fail === 'fuel' });
    if (fail === 'salt') text('💫', W.bx + 10, y - 30, { size: 20, outline: null });
    if (s.inStorm && cg.stage === 'play') text('😵', W.bx + 24, y - 26, { size: 16, outline: null });
  }
  // 上面的月曆：毛毛蟲高峰、該到的日子、預計到的日子
  function dayLabel(d) { const L0 = lvNow(); if (L0.timing === 'deadline') return T(`第 ${Math.floor(d) + 1} 天`, `Day ${Math.floor(d) + 1}`); const [m, dd] = M.md(d); return `${m}/${dd}`; }
  function calRange(L0) {
    if (L0.timing === 'deadline') return [0, 16];
    if (L0.timing === 'record') return [L0.d0, L0.d0 + 30];
    return [L0.d0, L0.peak + 14];
  }
  function drawCalendar() {
    const s = cg.s, L0 = lvNow(), [dA, dB] = calRange(L0);
    const x0 = 12, x1 = cw - 12, y0 = narrow ? 60 : 46, h = narrow ? 40 : 42, Wd = x1 - x0, X = (d) => x0 + (clamp(d, dA, dB) - dA) / (dB - dA) * Wd;
    ctx.fillStyle = 'rgba(8,14,24,.72)'; rrect(x0 - 4, y0 - 4, Wd + 8, h + 8, 10); ctx.fill();
    const base = y0 + h - 12;
    // 刻度
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x0, base, Wd, 1.5);
    if (L0.timing === 'deadline') { for (let d = 0; d <= dB; d += 2) if (X(d) > x0 + 8 && X(d) < x1 - 8) text(`${d + 1}`, X(d), base + 7, { size: 9, color: '#9fb2c5', outline: null }); }
    else { for (let d = Math.ceil(dA); d <= dB; d++) { const [, dd] = M.md(d); if ((dd === 1 || dd === 15) && X(d) > x0 + 16 && X(d) < x1 - 16) { ctx.fillRect(X(d), base - 3, 1, 6); text(dayLabel(d), X(d), base + 7, { size: 9, color: '#9fb2c5', outline: null }); } } }
    if (L0.timing === 'peak') {
      const hill = (pk, col, alpha) => { ctx.fillStyle = col; ctx.globalAlpha = alpha; ctx.beginPath(); ctx.moveTo(X(pk - L0.wd * 1.6), base); ctx.quadraticCurveTo(X(pk), base - (h - 14) * 2, X(pk + L0.wd * 1.6), base); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; };
      if (L0.peakOld) { hill(L0.peakOld, '#8b95a3', 0.55); text(T('以前', 'past'), X(L0.peakOld), base - 18, { size: 9.5, color: '#d0d6de', outline: null }); }
      hill(L0.peak, '#58c46a', 0.9); text('🐛', X(L0.peak), base - 17, { size: 12, outline: null });
      const w = M.goodWindow(L0);
      ctx.strokeStyle = '#ffd56a'; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.5; rrect(X(w[0]), y0, X(w[1]) - X(w[0]), base - y0, 4); ctx.stroke(); ctx.setLineDash([]);
      text(T('🎯 該到', '🎯 arrive'), (X(w[0]) + X(w[1])) / 2, y0 + 6, { size: 9.5, color: '#ffd56a', outline: 'rgba(8,14,24,.9)' });
      const arr = s.arr ?? M.predictArrival(L0, s), hatch = arr + L0.lag;
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(arr), base - 6); ctx.quadraticCurveTo((X(arr) + X(hatch)) / 2, y0 - 2, X(hatch), base - 8); ctx.stroke(); ctx.setLineDash([]);
      text('🐣', X(hatch), base - 6, { size: 13, outline: null });
      text(s.arr != null ? '🪺' : '🐦', X(arr), base - 6, { size: 13, outline: null });
    } else if (L0.timing === 'deadline') {
      ctx.fillStyle = 'rgba(255,90,90,.25)'; ctx.fillRect(X(L0.deadline), y0, x1 - X(L0.deadline), base - y0);
      text(T('❤️ 伴侶在等', '❤️ partner waits'), X(L0.deadline) - 4, y0 + 8, { size: 9.5, color: '#ffc2c2', align: 'right', outline: 'rgba(8,14,24,.9)' });
      const arr = s.arr ?? M.predictArrival(L0, s); text('🐦', X(arr), base - 6, { size: 13, outline: null });
    } else {
      for (const [a, b] of L0.fat.storms) { ctx.fillStyle = 'rgba(120,170,255,.35)'; ctx.fillRect(X(a), y0, X(b) - X(a), base - y0); text('🌀', (X(a) + X(b)) / 2, y0 + 9, { size: 11, outline: null }); }
      if (s.departDay != null) { const rec = s.departDay + L0.record; ctx.fillStyle = '#ffd56a'; ctx.fillRect(X(rec) - 1, y0, 2, base - y0); text(T('B6', 'B6'), X(rec) + 2, y0 + 8, { size: 9.5, color: '#ffd56a', align: 'left' }); const arr = s.arr ?? M.predictArrival(L0, s); text('🐦', X(arr), base - 6, { size: 13, outline: null }); }
      else text('🐦', X(M.predictArrival(L0, s)), base - 6, { size: 13, outline: null });
    }
    // 今天
    ctx.fillStyle = '#fff'; ctx.fillRect(X(s.day) - 1, y0 - 2, 2, base - y0 + 4);
  }
  function drawHud() {
    const s = cg.s, L0 = lvNow(), bw = Math.min(narrow ? 168 : 240, cw * 0.46), x = 10, y = 8;
    ctx.fillStyle = 'rgba(8,14,24,.75)'; rrect(x, y, bw, 30, 15); ctx.fill();
    text('🛢️', x + 15, y + 15.5, { size: 14, outline: null });
    const bx = x + 30, bwi = bw - 70, e = clamp(s.F / 100, 0, 1);
    ctx.fillStyle = '#1b2738'; rrect(bx, y + 9, bwi, 12, 6); ctx.fill();
    ctx.fillStyle = s.F < 15 ? '#ff5a3d' : s.F < 35 ? '#ffd34d' : '#ffb24a'; rrect(bx, y + 9, Math.max(6, bwi * e), 12, 6); ctx.fill();
    if (s.phase === 'fat' && L0.fat) { const nx = bx + bwi * L0.fat.need / 100; ctx.fillStyle = '#fff'; ctx.fillRect(nx - 1, y + 5, 2, 20); }
    text(`${Math.round(s.F)}`, x + bw - 20, y + 15.5, { size: 13, outline: null, color: s.F < 15 ? '#ffb4a8' : '#fff' });
    let dstr;
    if (L0.timing === 'record' && s.departDay != null) dstr = T(`🕐 飛了 ${(s.day - s.departDay).toFixed(1)} 天`, `🕐 ${(s.day - s.departDay).toFixed(1)} days`);
    else dstr = `📅 ${dayLabel(s.day)}`;
    chip(dstr, cw - 62, y + 2, { align: 'right', size: 13 });
    // 航程
    if (s.phase === 'fly' || s.phase === 'end') {
      const k = clamp(s.p / L0.L, 0, 1), r0 = narrow ? 18 : 24;
      ctx.fillStyle = 'rgba(8,14,24,.55)'; rrect(r0, W.topY - 10, cw - r0 * 2, 6, 3); ctx.fill();
      ctx.fillStyle = '#94dfe1'; rrect(r0, W.topY - 10, (cw - r0 * 2) * k, 6, 3); ctx.fill();
      text(L(ROUTE[L0.id][0]), r0, W.topY + 4, { size: 10, color: '#fff', align: 'left' });
      text(L(ROUTE[L0.id][1]), cw - r0, W.topY + 4, { size: 10, color: '#fff', align: 'right' });
    }
  }
  function drawSaltMeters() {
    const L0 = lvNow(); if (!L0.salt) return;
    const s = cg.s, y0 = W.topY + 42, y1 = W.seaY - 50, w = 18;
    [['💧', s.W, '#5fb6ff', 10, T('水', 'Water')], ['🧂', s.S, '#f2f2f2', 10 + w + 10, T('鹽', 'Salt')]].forEach(([ico, v, col, x, nm]) => {
      ctx.fillStyle = 'rgba(8,14,24,.7)'; rrect(x - 3, y0 - 18, w + 6, y1 - y0 + 40, 9); ctx.fill();
      text(nm, x + w / 2, y0 - 9, { size: 9.5, color: '#cfe3f1', outline: null });
      ctx.fillStyle = '#0b1220'; rrect(x, y0, w, y1 - y0, 6); ctx.fill();
      const k = clamp(v / 100, 0, 1); ctx.fillStyle = ico === '🧂' && v > 60 ? '#ff7a62' : ico === '💧' && v < 25 ? '#ffb24a' : col;
      rrect(x + 2, y1 - (y1 - y0) * k, w - 4, (y1 - y0) * k, 4); ctx.fill();
      text(ico, x + w / 2, y1 + 11, { size: 12, outline: null });
    });
  }
  // 吃胖的畫面：泥地、蟲、鳥
  function drawFat() {
    const s = cg.s, L0 = lvNow(), gy = W.groundY;
    const sky = ctx.createLinearGradient(0, 0, 0, gy); const [a, b] = SKY[L0.id]; sky.addColorStop(0, a); sky.addColorStop(1, b); ctx.fillStyle = sky; ctx.fillRect(0, 0, cw, gy);
    // 暴風來的日子（第 5 關）：天變暗、雲跑很快
    const storm = L0.fat.storms && M.stormGoAt(L0, s.day);
    if (storm) { ctx.fillStyle = 'rgba(40,60,90,.45)'; ctx.fillRect(0, 0, cw, gy); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { const yy = W.topY + 10 + (i * 37) % Math.max(30, gy - W.topY - 40), xx = ((time * 420 + i * 131) % (cw + 80)) - 40; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 26, yy); ctx.stroke(); } }
    // 白天的長短（第 4 關）
    if (L0.fat.cue) {
      const k = clamp((s.day - L0.d0) / (L0.fat.cue - L0.d0), 0, 1), cx = cw - 60, cy = W.topY + 46, r = 30;
      ctx.fillStyle = 'rgba(8,14,24,.7)'; ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, 7); ctx.fill();
      ctx.fillStyle = '#2a3a7a'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd56a'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (0.45 + 0.1 * k) * Math.PI * 2); ctx.closePath(); ctx.fill();
      text('☀️', cx, cy, { size: 16, outline: null });
      text(T('白天長度', 'Day length'), cx, cy + r + 16, { size: 11, color: '#fff' });
    }
    // 地面
    ctx.fillStyle = L0.id === 'flycatcher' ? '#b9905a' : '#7d6a52'; ctx.fillRect(0, gy, cw, ch - gy);
    ctx.fillStyle = L0.id === 'plover' ? '#5da34e' : L0.id === 'flycatcher' ? '#8a9a4a' : '#5d8a72';
    for (let x = 0; x < cw; x += 22) { ctx.beginPath(); ctx.ellipse(x + 6, gy + 2, 14, 7, 0, Math.PI, 0); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 30; i++) { ctx.beginPath(); ctx.ellipse((i * 113) % cw, gy + 20 + (i * 47) % Math.max(20, ch - gy - 30), 12, 3, 0, 0, 7); ctx.fill(); }
    if (L0.id === 'godwit') { ctx.fillStyle = 'rgba(120,170,210,.35)'; ctx.fillRect(0, ch - 30, cw, 30); }
    // 蟲
    for (const bug of s.bugs) {
      const x = W.fx(bug.x), y = gy + 22 + bug.y * Math.max(30, ch - gy - 56), up = clamp(bug.age / 0.25, 0, 1), down = clamp((M.BUG_LIFE - bug.age) / 0.3, 0, 1), k = Math.min(up, down);
      ctx.fillStyle = 'rgba(40,25,10,.45)'; ctx.beginPath(); ctx.ellipse(x, y + 4, 13, 4, 0, 0, 7); ctx.fill();
      const col = L0.id === 'godwit' ? '#e98aa0' : L0.id === 'plover' ? '#7bc94b' : '#9bd24a';
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
      for (let i = 0; i < 5; i++) { ctx.fillStyle = i === 4 ? mix(col.length === 7 ? col : '#88cc44', '#000000', 0.2) : col; ctx.beginPath(); ctx.arc(-8 + i * 4, -6 - Math.abs(Math.sin(time * 8 + i + bug.id)) * 4 - i * 1.2, 4, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(9, -12 - Math.abs(Math.sin(time * 8 + 4 + bug.id)) * 4, 1.2, 0, 7); ctx.fill();
      ctx.restore();
      if (cg.stage === 'play') { ctx.strokeStyle = 'rgba(255,240,150,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - 6, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - bug.age / M.BUG_LIFE)); ctx.stroke(); }
    }
    // 鳥（站在泥地上，跑去啄）
    const tx = W.fx(cg.birdX), bxNow = (cg.bxNow = lerp(cg.bxNow ?? tx, tx, 0.25)), by = gy + 4;
    bird(bxNow - 14 * W.U, by - 14 * W.U, 1.5 * W.U, { kind: L0.bird, stand: true, fat: s.F / 100, peck: cg.peckT > 0 });
    // 油箱說明
    if (cg.stage === 'play') {
      const ok = s.F >= L0.fat.need;
      chip(ok ? T('⛽ 油夠了', '⛽ Fuel OK') : T(`⛽ 還要 ${Math.ceil((L0.fat.need - s.F) / L0.fat.bite)} 隻蟲`, `⛽ ${Math.ceil((L0.fat.need - s.F) / L0.fat.bite)} more bugs`), 10, W.topY - 2, { size: narrow ? 12 : 13, color: ok ? '#bff5c9' : '#ffe2b0' });
    }
  }
  /** 抵達之後：鳥巢、寶寶和毛毛蟲（或飛走的蛾）。 */
  function drawEnd() {
    const s = cg.s, L0 = lvNow(), v = s.verdict; if (!v || cg.endT < 0.3) return;
    const a = clamp((cg.endT - 0.3) * 2, 0, 1), w = Math.min(cw - 30, 340), h = 120, x = (cw - w) / 2, y = W.topY + 24;
    ctx.globalAlpha = a; ctx.fillStyle = 'rgba(8,14,24,.82)'; rrect(x, y, w, h, 16); ctx.fill();
    if (L0.timing === 'peak') {
      const n = Math.round(v.match * 8);
      // 鳥巢和寶寶
      ctx.fillStyle = '#8a6438'; ctx.beginPath(); ctx.ellipse(x + 70, y + 84, 46, 16, 0, 0, Math.PI); ctx.fill();
      for (let i = 0; i < 3; i++) { const cx = x + 46 + i * 24, cy = y + 76 - (v.match < 0.5 ? Math.abs(Math.sin(time * 10 + i)) * 6 : 0); ctx.fillStyle = '#ffd86b'; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, 7); ctx.fill(); ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.moveTo(cx - 4, cy - 8); ctx.lineTo(cx + 4, cy - 8); ctx.lineTo(cx, cy - 16 - (v.match < 0.5 ? 4 : 0)); ctx.fill(); }
      if (v.gap > 0 && v.match < 0.5) for (let i = 0; i < 4; i++) text('🦋', x + 160 + i * 40 + Math.sin(time * 2 + i) * 6, y + 40 - ((cg.endT * 30 + i * 12) % 40), { size: 18, outline: null });
      else if (v.gap < 0 && v.match < 0.5) { text('❄️', x + 190, y + 50, { size: 22, outline: null }); text('🌱', x + 250, y + 74, { size: 18, outline: null }); }
      for (let i = 0; i < n; i++) text('🐛', x + 150 + (i % 4) * 44, y + 46 + Math.floor(i / 4) * 30, { size: 18, outline: null });
      text(T(`寶寶吃到 ${Math.round(v.match * 100)}%`, `Chicks fed ${Math.round(v.match * 100)}%`), x + w / 2, y + 18, { size: 16, color: v.match >= M.PASS ? '#bff5c9' : '#ffb4a8' });
    } else if (L0.timing === 'deadline') {
      bird(x + 90, y + 82, 1.1, { kind: 'albatross', stand: true, fat: 0.3 }); bird(x + w - 90, y + 82, 1.1, { kind: 'albatross', stand: true, fat: 0.6, flip: true });
      text(v.res === 'done' ? '💞' : '💔', x + w / 2, y + 60, { size: 28, outline: null });
      text(v.res === 'done' ? T('換班孵蛋！', 'Shift change!') : T('伴侶等不及了', 'Partner gave up'), x + w / 2, y + 18, { size: 16, color: v.res === 'done' ? '#bff5c9' : '#ffb4a8' });
    } else {
      text(T(`飛了 ${v.days.toFixed(1)} 天`, `${v.days.toFixed(1)} days`), x + w / 2, y + 30, { size: 22, color: '#fff3d6' });
      text(v.days <= L0.record ? T('🏆 比 B6 還快！', '🏆 Faster than B6!') : T(`B6：${L0.record.toFixed(1)} 天`, `B6: ${L0.record.toFixed(1)} days`), x + w / 2, y + 68, { size: 17, color: '#ffd56a' });
      text(T('不停歇、沒吃沒喝', 'No stops, no food, no drink'), x + w / 2, y + 98, { size: 13, color: '#cfe3f1', outline: null });
    }
    ctx.globalAlpha = 1;
  }
  function drawHint() {
    const s = cg.s, L0 = lvNow(), bottom = ch - 14;
    if (cg.stage === 'ready') {
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 4);
      if (s.phase === 'fat') text(T('👆 點泥地裡的蟲，吃胖再出發', '👆 Tap the bugs to fatten up'), cw / 2, W.groundY + 40, { size: narrow ? 14 : 17, color: '#ffd56a' });
      else { text(T('👆 按住上面：拍翅膀往上', '👆 Hold above: flap up'), W.bx + 40, Math.max(W.topY + 24, W.yS(s.y) - 60), { size: narrow ? 13 : 16, color: '#ffd56a', align: 'left' }); text(T('👇 按住下面：俯衝', '👇 Hold below: dive'), W.bx + 40, Math.min(ch - 50, W.yS(s.y) + 56), { size: narrow ? 13 : 16, color: '#ffd56a', align: 'left' }); }
      ctx.globalAlpha = 1; return;
    }
    if (cg.stage !== 'play' || s.phase !== 'fly') return;
    let msg = null, col = '#ffd56a';
    const overSea = !M.onLand(L0, s.p);
    if (s.inStorm) { msg = T('⛈️ 在雷雨雲裡！又慢又耗油', '⛈️ In the storm! Slow and costly'); col = '#ff9a6a'; }
    else if (!L0.seabird && overSea && s.y < 0.12) { msg = T('🌊 太低了！不能碰海面', '🌊 Too low! Don’t touch the sea'); col = '#ff9a6a'; }
    else if (L0.salt && s.S > 60) { msg = T('🧂 太鹹了！別碰海面', '🧂 Too salty! Stay off the water'); col = '#ff9a6a'; }
    else if (L0.salt && s.W < 30) { msg = T('💧 口渴了！俯衝碰一下海面', '💧 Thirsty! Dive and touch the sea'); col = '#9fd0ff'; }
    else if (L0.fish && s.fish.some((f) => !f.got && f.p - s.p > 0.3 && f.p - s.p < 3) && s.F < 85) msg = T('🐟 前面有魚！俯衝抓魚', '🐟 Fish ahead! Dive for it');
    else if (s.w < 0) { msg = T('😣 逆風！換個高度找藍色順風', '😣 Headwind! Find a blue tailwind'); col = '#ffb49a'; }
    else if (s.hot) { msg = T('🔥 低空好熱！飛高一點', '🔥 Too hot down low! Climb'); col = '#ffb49a'; }
    else if (L0.wave && s.y > M.WAVE_BAND) msg = T('🌊 飛低一點，貼著浪滑翔', '🌊 Fly lower and skim the waves');
    if (msg) text(msg, cw / 2, bottom - 4, { size: narrow ? 13 : 16, color: col });
  }
  function drawGame() {
    screen(); layout();
    const s = cg.s, L0 = lvNow();
    const sx = shake > 0 ? rnd(-6, 6) * shake : 0, shy = shake > 0 ? rnd(-6, 6) * shake : 0;
    ctx.save(); ctx.translate(sx, shy);
    if (s.phase === 'fat') drawFat();
    else { drawSky(L0); drawWinds(L0); drawStorms(L0); drawSea(L0); drawFish(L0); drawFlyBird(); }
    ctx.restore();
    drawParts();
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${cg.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); }
    drawHud(); drawCalendar(); if (s.phase !== 'fat') drawSaltMeters(); drawHint();
    if (cg.stage !== 'ready' && cg.stage !== 'play') drawEnd();
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(8,14,24,.35)'; ctx.fillRect(0, 0, cw, ch);
      text(L(LEVEL_TEXT[L0.id].name), cw / 2, ch * 0.42, { size: narrow ? 18 : 27, color: '#fff3d6' });
      text(T('按「出發」或點畫面開始', 'Press Go or tap the screen'), cw / 2, ch * 0.42 + (narrow ? 28 : 36), { size: narrow ? 13 : 16, color: '#cfe3f1' });
    }
  }

  // ---------- 玩法二：鳥類研究站（畫面用 1000×640 的座標） ----------
  const VIEW = { w: 1000, h: 640 }; let vs = 1, vx = 0, vy = 0;
  const NV = () => VIEW.w < 900;
  function fitView() { VIEW.w = cw < 560 ? 620 : 1000; vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  function vtext(str, x, y, o = {}) { text(str, x, y, { size: 18, ...o }); }
  const toView = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - vx) / vs, (e.clientY - r.top - vy) / vs]; };
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; parts.length = 0; pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-birdtime-lab', labDone); } unlock(id); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  function wrong() { tone('square', 220, 160, 0.2, 0.05); buzz(30); }
  // 蛋的大小：由小排到大
  const EGG_SCALE = (n) => (n ? 17 : 20);   // 每公分多少點
  function eggPos(n) { return EGG_SHUFFLE.map((id, i) => [n ? 90 + i * 150 : 140 + i * 240, 420]); }
  function eggPick(id) {
    rs.poke = { id, t: performance.now() }; tone('sine', 520, 640, 0.12, 0.06);
    if (rs.eggI >= M.EGGS.length) { renderPanel(); return; }
    if (M.EGGS.findIndex((q) => q.id === id) < rs.eggI) { renderPanel(); return; }
    if (id === M.EGGS[rs.eggI].id) { rs.eggI++; rs.eggWrong = null; pop(400 + rs.eggI * 160, 0.12); if (rs.eggI >= M.EGGS.length) setTimeout(() => labCard('egg'), 400); }
    else { rs.eggWrong = id; wrong(); }
    renderPanel();
  }
  function drawEggShape(x, y, len, col, pear = 0, rot = 0) {
    const w = len * 0.78;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; ctx.beginPath();
    // 一頭比較尖：pear 越大越尖
    const a = len / 2, b = w / 2;
    for (let i = 0; i <= 40; i++) { const t = i / 40 * Math.PI * 2, c = Math.cos(t), sx = a * c, k = 1 - pear * 0.35 * (1 + c) - 0.08 * (1 + c); const sy = b * Math.sin(t) * k; if (i) ctx.lineTo(sx, sy); else ctx.moveTo(sx, sy); }
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }
  function drawEgg() {
    view();
    const n = NV(), W0 = VIEW.w, g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, '#2c3e58'); g.addColorStop(1, '#18263a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W0, VIEW.h);
    ctx.fillStyle = '#6b4f33'; ctx.fillRect(0, 520, W0, 120);
    const sc = EGG_SCALE(n), cols = { hummer: '#f7f4ec', sparrow: '#d9cfb8', hen: '#e8c9a0', ostrich: '#f1ead8' };
    eggPos(n).forEach(([x, y], i) => {
      const id = EGG_SHUFFLE[i], e = M.EGGS.find((q) => q.id === id), got = M.EGGS.findIndex((q) => q.id === id) < rs.eggI, len = e.cm * sc;
      const yy = 520 - len * 0.39;
      const pk = rs.poke && rs.poke.id === id ? (performance.now() - rs.poke.t) / 1000 : 9, wob = pk < 0.9 ? Math.sin(pk * 28) * 0.22 * (1 - pk / 0.9) : 0;
      drawEggShape(x, yy, len, cols[id], 0.15, -Math.PI / 2 + wob);
      if (pk < 1.8 && !got) { vtext(L(EGG_TEXT[id].name), x, yy - len * 0.55 - 46, { size: n ? 18 : 20, color: '#ffd56a' }); vtext(T(`約 ${e.cm} 公分`, `about ${e.cm} cm`), x, yy - len * 0.55 - 20, { size: n ? 18 : 20, color: '#fff3d6' }); }
      if (id === 'sparrow' || id === 'hen') { ctx.fillStyle = 'rgba(120,90,60,.35)'; if (id === 'sparrow') for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(x - 6 + (k * 5) % 12, yy - 10 + k * 4, 1.6, 0, 7); ctx.fill(); } }
      if (id === 'hummer') { ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, yy, 28, 0, 7); ctx.stroke(); vtext('🔍', x + 30, yy - 30, { size: 26, outline: null }); }
      if (rs.eggWrong === id) { ctx.strokeStyle = '#ff7a62'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, yy, Math.max(30, len * 0.6), 0, 7); ctx.stroke(); }
      vtext(got ? `${M.EGGS.findIndex((q) => q.id === id) + 1}` : '?', x, 560, { size: 30, color: got ? '#ffd56a' : '#cfe3f1' });
      if (got) { vtext(L(EGG_TEXT[id].name), x, 600, { size: n ? 19 : 21, color: '#fff' }); vtext(T(`約 ${e.cm} 公分`, `about ${e.cm} cm`), x, yy - len * 0.55 - 20, { size: n ? 18 : 20, color: '#fff3d6' }); }
    });
    if (rs.eggI >= M.EGGS.length) vtext(T('🎉 一顆鴕鳥蛋大約有 20 多顆雞蛋那麼重！', '🎉 One ostrich egg weighs about as much as 20-plus hen’s eggs!'), W0 / 2, 60, { size: n ? 22 : 28, color: '#fff3d6' });
    else vtext(T(`點第 ${rs.eggI + 1} 小的蛋`, `Tap the egg that is number ${rs.eggI + 1} smallest`), W0 / 2, 60, { size: n ? 26 : 28, color: '#ffd56a' });
  }
  // 梨形蛋：斜斜的岩架
  const LEDGE = { x0: 180, y0: 300, len: 360 };
  function gust() {
    if (rs.egg && rs.egg.t < 2.2) return;
    rs.egg = { shape: rs.shape, t: 0, d: 0, v: 0, fell: false, done: false };
    hiss(500, 1500, 0.6, 0.12); buzz(20); renderPanel();
  }
  function stepEgg(dt) {
    const e = rs.egg; if (!e || e.done) return;
    e.t += dt;
    const target = M.rollOff(e.shape, 1) * LEDGE.len * 0.55;
    if (!e.fell) {
      e.d = lerp(e.d, target, Math.min(1, dt * (e.shape === 'round' ? 1.6 : 3)));
      if (e.shape === 'round' && e.d > LEDGE.len - 80) { e.fell = true; e.vy = 0; e.fx = 0; splash(); }
    } else { e.vy = (e.vy || 0) + 900 * dt; e.fx += 120 * dt; e.fy = (e.fy || 0) + e.vy * dt; }
    if (e.t > 2) {
      e.done = true;
      rs.tried[e.shape] = e.shape === 'round' ? 'fell' : 'stayed';
      if (e.shape === 'pear') { ding(); floatText(T('🍐 穩穩的！', '🍐 Steady!'), cw / 2, ch * 0.3, true); } else { sadTrombone(); floatText(T('⚪ 滾下去了！', '⚪ Over the edge!'), cw / 2, ch * 0.3, true); }
      if (rs.tried.round && rs.tried.pear === 'stayed' && !labDone.pear) setTimeout(() => labCard('pear'), 500); else renderPanel();
    }
  }
  function drawPear() {
    view();
    const n = NV(), W0 = VIEW.w, Hh = VIEW.h;
    const g = ctx.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#9cc4dd'); g.addColorStop(1, '#2f6b94'); ctx.fillStyle = g; ctx.fillRect(0, 0, W0, Hh);
    ctx.fillStyle = '#2a5f85'; ctx.fillRect(0, 560, W0, 80);
    const ang = M.PEAR_SLOPE * Math.PI / 180, x0 = n ? 50 : LEDGE.x0, y0 = LEDGE.y0, len = LEDGE.len;
    const ex = x0 + Math.cos(ang) * len, ey = y0 + Math.sin(ang) * len;
    // 懸崖
    ctx.fillStyle = '#5b5148'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(x0 - 40, 0); ctx.lineTo(x0 - 40, y0); ctx.lineTo(ex, ey); ctx.lineTo(ex - 30, ey + 40); ctx.lineTo(x0 - 80, Hh); ctx.lineTo(0, Hh); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d9d2c4'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0 - 40, y0); ctx.lineTo(ex, ey); ctx.stroke();
    // 海鴉
    ctx.fillStyle = '#1e1e22'; ctx.beginPath(); ctx.ellipse(x0, y0 - 46, 22, 34, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x0 + 6, y0 - 38, 13, 24, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#1e1e22'; ctx.beginPath(); ctx.arc(x0 + 2, y0 - 86, 14, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x0 + 12, y0 - 88); ctx.lineTo(x0 + 34, y0 - 84); ctx.lineTo(x0 + 12, y0 - 82); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x0 + 6, y0 - 89, 2.5, 0, 7); ctx.fill();
    vtext(T('海鴉', 'Murre'), x0, y0 + 24, { size: 18, color: '#fff' });
    // 蛋
    const e = rs.egg, shape = e ? e.shape : rs.shape, d = e ? e.d : 0, eggLen = 64;
    let px = x0 + 70 + Math.cos(ang) * d, py = y0 + 70 * Math.tan(ang) + Math.sin(ang) * d - 22, rot = ang;
    if (shape === 'round') rot += d / 22; else rot += Math.sin((e ? e.t : 0) * 9) * 0.15 * Math.max(0, 1 - (e ? e.t : 0) / 1.2) + Math.PI;
    if (e && e.fell) { px += e.fx; py += e.fy; }
    if (py < 600) drawEggShape(px, py, eggLen, shape === 'round' ? '#f2efe6' : '#cfe7d6', shape === 'round' ? 0 : 0.55, rot);
    if (shape === 'pear') { ctx.fillStyle = 'rgba(40,60,40,.4)'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(px - 14 + k * 6, py - 6 + (k % 3) * 5, 2.4, 0, 7); ctx.fill(); } }
    // 風
    if (e && e.t < 1.2) { ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 4; for (let i = 0; i < 4; i++) { const xx = x0 - 80 + ((e.t * 500 + i * 60) % 300), yy = y0 - 40 + i * 18; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 50, yy); ctx.stroke(); } }
    vtext(T(`斜 ${M.PEAR_SLOPE}° 的岩架`, `${M.PEAR_SLOPE}° sloping ledge`), (x0 + ex) / 2 + 40, (y0 + ey) / 2 + 60, { size: 18, color: '#f0ece4' });
    const res = (k) => rs.tried[k] === 'fell' ? T('滾下去了', 'fell') : rs.tried[k] === 'stayed' ? T('穩穩的', 'stayed') : T('還沒試', 'not tried');
    vtext(T(`⚪ 圓蛋：${res('round')}　🍐 梨形蛋：${res('pear')}`, `⚪ Round egg: ${res('round')}　🍐 Pear egg: ${res('pear')}`), W0 / 2, 48, { size: n ? 22 : 26, color: '#fff' });
  }
  // 隱花色素：轉頭對準磁場
  function stepMag(dt) {
    if (rs.magR >= M.MAG_ROUNDS.length) return;
    rs.magA += rs.magTurn * 70 * dt;
    const diff = Math.abs(((rs.magA - M.MAG_ROUNDS[rs.magR]) % 360 + 540) % 360 - 180);
    if (diff < M.MAG_TOL) { rs.magHold += dt; if (rs.magHold > 0.7) { rs.magHold = 0; rs.magR++; ding(); floatText(T('🧲 對準了！', '🧲 Lined up!'), cw / 2, ch * 0.3, true); if (rs.magR >= M.MAG_ROUNDS.length) setTimeout(() => labCard('mag'), 400); else renderPanel(); } }
    else rs.magHold = 0;
  }
  function drawMag() {
    view();
    const n = NV(), W0 = VIEW.w, Hh = VIEW.h, cx = W0 / 2, cy = 330, R = n ? 230 : 250;
    ctx.fillStyle = '#0d1a33'; ctx.fillRect(0, 0, W0, Hh);
    for (let i = 0; i < 60; i++) { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect((i * 151) % W0, (i * 97) % Hh, 2, 2); }
    const done = rs.magR >= M.MAG_ROUNDS.length, target = M.MAG_ROUNDS[Math.min(rs.magR, M.MAG_ROUNDS.length - 1)];
    // 鳥看到的「磁場圖案」：頭的方向跟磁場差越多，暗斑越偏
    const off = ((rs.magA - target) % 360 + 540) % 360 - 180;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
    ctx.fillStyle = '#5b86b8'; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    const sx = cx + Math.sin(off * Math.PI / 180) * R * 0.8, sy = cy - Math.cos(off * Math.PI / 180) * R * 0.25;
    const gr = ctx.createRadialGradient(sx, sy, 10, sx, sy, R * 0.8); gr.addColorStop(0, 'rgba(10,20,60,.85)'); gr.addColorStop(1, 'rgba(10,20,60,0)');
    ctx.fillStyle = gr; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
    ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    // 中間的準星
    const ok = Math.abs(off) < M.MAG_TOL;
    ctx.strokeStyle = ok ? '#7cf0a4' : 'rgba(255,255,255,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 36, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx - 52, cy); ctx.lineTo(cx - 40, cy); ctx.moveTo(cx + 40, cy); ctx.lineTo(cx + 52, cy); ctx.stroke();
    // 小鳥的頭（從上面看）
    ctx.save(); ctx.translate(cx, cy + R + (n ? 40 : 46)); ctx.rotate(off * Math.PI / 180 * 0.4);
    ctx.fillStyle = '#c98a4a'; ctx.beginPath(); ctx.arc(0, 0, 24, 0, 7); ctx.fill(); ctx.fillStyle = '#e07a3a'; ctx.beginPath(); ctx.arc(0, -4, 16, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#333'; ctx.beginPath(); ctx.moveTo(-5, -22); ctx.lineTo(5, -22); ctx.lineTo(0, -36); ctx.fill();
    ctx.restore();
    if (done) vtext(T('🎉 三次都對準了！', '🎉 Lined up three times!'), cx, 50, { size: 30, color: '#fff3d6' });
    else { vtext(T(`把暗暗的圖案轉到正中間（${rs.magR + 1}/3）`, `Turn the dark patch to the centre (${rs.magR + 1}/3)`), cx, 46, { size: n ? 24 : 28, color: '#ffd56a' }); }
    vtext(T('想像：隱花色素讓鳥「看見」磁場', 'Imagine: cryptochrome lets a bird “see” the magnetic field'), cx, n ? 612 : 620, { size: n ? 17 : 19, color: '#cfe3f1', outline: null });
  }
  // 食物高峰配對（舊實驗）
  function peakMove(dd) {
    if (rs.pkTask >= M.PEAK_TASKS.length) return;
    rs.arr = clamp(rs.arr + dd, 10, 70); pop(500 + rs.arr * 4, 0.05); checkPeak(); renderPanel();
  }
  function peakNow() { const tk = M.PEAK_TASKS[Math.min(rs.pkTask, M.PEAK_TASKS.length - 1)]; const F = M.foodPeak(tk.temp), N = M.needPeak(rs.arr); return { F, N, pct: M.overlap(N - F) / M.PK.total, tk }; }
  function checkPeak() {
    if (rs.pkTask >= M.PEAK_TASKS.length) return;
    const { pct, tk } = peakNow();
    if (pct >= tk.goal) {
      ding(); floatText(T(`🐛 吃到 ${Math.round(pct * 100)}%！`, `🐛 ${Math.round(pct * 100)}% fed!`), cw / 2, ch * 0.3, true);
      rs.pkTask++; if (rs.pkTask < M.PEAK_TASKS.length) { rs.temp = M.PEAK_TASKS[rs.pkTask].temp; setTimeout(() => { floatText(T('🌡️ 春天變暖 3°C！', '🌡️ Spring is 3°C warmer!'), cw / 2, ch * 0.3, true); }, 700); }
    }
  }
  function peakAnswer(i) { if (rs.pq === 0) return; rs.pq = i; if (i === 0) setTimeout(() => labCard('peak'), 400); else wrong(); renderPanel(); }
  const PK_X = (n) => (d) => (n ? 50 : 80) + d / 120 * (n ? 520 : 840);
  function drawPeak() {
    view();
    const n = NV(), W0 = VIEW.w, X = PK_X(n), base = 470, Y = (v) => base - v * 26;
    ctx.fillStyle = '#132538'; ctx.fillRect(0, 0, W0, VIEW.h);
    const tk = M.PEAK_TASKS[Math.min(rs.pkTask, M.PEAK_TASKS.length - 1)], temp = rs.pkTask >= M.PEAK_TASKS.length ? M.PEAK_TASKS.at(-1).temp : tk.temp;
    const F = M.foodPeak(temp), N = M.needPeak(rs.arr);
    ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(0), base); ctx.lineTo(X(120), base); ctx.stroke();
    for (let d = 0; d <= 120; d += 20) vtext(`${d}`, X(d), base + 24, { size: 16, color: '#9fb2c5', outline: null });
    vtext(T('春天的第幾天（示意）', 'Day of spring (illustration)'), X(60), base + 56, { size: 17, color: '#9fb2c5', outline: null });
    // 重疊（紫色）
    ctx.fillStyle = 'rgba(180,140,230,.6)'; ctx.beginPath(); ctx.moveTo(X(0), base);
    for (let d = 0; d <= 120; d += 0.5) ctx.lineTo(X(d), Y(Math.min(M.rate(d, F), M.rate(d, N))));
    ctx.lineTo(X(120), base); ctx.closePath(); ctx.fill();
    // 兩條曲線
    for (const [c, col, dash] of [[F, '#7cf08f', []], [N, '#ffb24a', [10, 6]]]) { ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.setLineDash(dash); ctx.beginPath(); for (let d = 0; d <= 120; d += 0.5) { const yy = Y(M.rate(d, c)); if (d) ctx.lineTo(X(d), yy); else ctx.moveTo(X(d), yy); } ctx.stroke(); ctx.setLineDash([]); }
    if (temp > 0) { ctx.strokeStyle = 'rgba(124,240,143,.35)'; ctx.lineWidth = 3; ctx.setLineDash([4, 6]); ctx.beginPath(); for (let d = 0; d <= 120; d += 1) { const yy = Y(M.rate(d, M.foodPeak(0))); if (d) ctx.lineTo(X(d), yy); else ctx.moveTo(X(d), yy); } ctx.stroke(); ctx.setLineDash([]); vtext(T('以前', 'before'), X(M.foodPeak(0)), Y(10) - 20, { size: 15, color: '#9fd9a8', outline: null }); }
    vtext(T('🐛 毛毛蟲', '🐛 Caterpillars'), X(F), Y(10) - 22, { size: n ? 18 : 20, color: '#7cf08f' });
    vtext(T('🐣 寶寶要吃', '🐣 Chicks need'), X(N), Y(10) - (Math.abs(N - F) < 14 ? 50 : 22), { size: n ? 18 : 20, color: '#ffb24a' });
    // 抵達的旗子
    const ax = X(rs.arr); ctx.fillStyle = '#ed9fba'; ctx.fillRect(ax - 2, base - 90, 4, 90); ctx.beginPath(); ctx.moveTo(ax + 2, base - 90); ctx.lineTo(ax + 34, base - 80); ctx.lineTo(ax + 2, base - 70); ctx.fill();
    vtext(T('🐦 抵達', '🐦 Arrive'), ax, base - 108, { size: 17, color: '#ed9fba' });
    ctx.strokeStyle = 'rgba(237,159,186,.6)'; ctx.setLineDash([4, 5]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax, base - 60); ctx.lineTo(X(N), base - 60); ctx.stroke(); ctx.setLineDash([]);
    vtext(T('築巢、下蛋、孵蛋 20 天', '20 days to nest, lay, hatch'), (ax + X(N)) / 2, base - 44, { size: 14, color: '#f4c9d6', outline: null });
    const pct = M.overlap(N - F) / M.PK.total;
    vtext(T(`寶寶吃到 ${Math.round(pct * 100)}%`, `Chicks fed: ${Math.round(pct * 100)}%`), W0 / 2, 60, { size: n ? 28 : 32, color: pct >= 0.9 ? '#7cf0a4' : '#fff3d6' });
    if (temp > 0) vtext(T('🌡️ 春天變暖 3°C：毛毛蟲提早 12 天', '🌡️ Spring 3°C warmer: caterpillars 12 days earlier'), W0 / 2, 100, { size: n ? 18 : 20, color: '#ffd56a' });
  }

  // ---------- 版面 ----------
  function gameTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'top') return cg.demo ? T('看到了嗎？<b>吃胖</b>、算好<b>日子</b>再出發；飛的時候找<b>藍色順風</b>，按一下就放開，讓鳥滑翔省油。換你！', 'See? <b>Fatten up</b>, pick the right <b>day</b> to leave, then find the <b>blue tailwinds</b> and tap briefly so the bird glides and saves fuel. Your turn!') : clearTalk(lv.id);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${fixTalk()}${cg.fresh === 'oops' ? T(' 你拿到一張<b>收集卡</b>：遷徙的危險！', ' You got a <b>collector card</b>: dangers on the way!') : ''}`;
    if (cg.demo) return T('看隊長示範：先吃胖，在<b>對的日子</b>出發；飛的時候<b>按一下放一下</b>，跟著藍色順風走。', 'Watch the Captain: fatten up and leave on <b>the right day</b>; in the air <b>tap and release</b> and follow the blue tailwinds.');
    if (s.phase === 'fat') {
      const need = lv.fat.need, arr = M.predictArrival(lv, s);
      if (lv.fat.cue) return s.F < need ? T('<b>點蟲吃胖！</b>斑姬鶲看<b>白天的長短</b>出發，右上角的太陽鐘一滿就會自己飛走，等不了你。', '<b>Tap bugs to fatten up!</b> The flycatcher leaves by <b>day length</b>: when the sun clock at the top right fills up it will go, ready or not.') : T('<b>油夠了！</b>再多吃一點也好。白天一變長就出發，可是荷蘭的毛毛蟲已經提早了……', '<b>Enough fuel!</b> A bit more will not hurt. You leave as soon as the days are long, but the Dutch caterpillars have already moved earlier…');
      if (lv.fat.storms) return s.F < need ? T('<b>點蟲吃胖！</b>斑尾鷸起飛前，身體一半以上是脂肪。油箱的白線就是夠飛的油量。', '<b>Tap bugs to fatten up!</b> Before take-off over half of a godwit’s body is fat. The white line on the fuel bar shows enough fuel.') : M.stormGoAt(lv, s.day) ? T('<b>暴風來了！</b>現在出發，就能搭上強大的順風！按「🛫 出發」！', '<b>A storm is here!</b> Leave now to catch its powerful tailwind! Press “🛫 Take off”!') : T('<b>油夠了。</b>等月曆上的<b>🌀 暴風日</b>再出發，順風會推你一把。', '<b>Fuel is enough.</b> Wait for a <b>🌀 storm day</b> on the calendar: its tailwind will give you a push.');
      const w = M.goodWindow(lv);
      if (s.F < need) return T('<b>點泥地裡的蟲！</b>每吃一隻，油箱（脂肪）就多一點。白線是<b>飛過大海要的油</b>。', '<b>Tap the bugs in the mud!</b> Each one adds fuel (fat). The white line is <b>the fuel you need to cross the ocean</b>.');
      if (arr < w[0]) return T('<b>油夠了，可是還太早！</b>看月曆：現在出發，寶寶孵出來（🐣）時毛毛蟲（🐛）還沒出來。再吃一下，等 🐦 走進黃色框框。', '<b>Fuel is enough, but it is too early!</b> Look at the calendar: leave now and the chicks (🐣) hatch before the caterpillars (🐛) come out. Eat a bit more and wait until 🐦 is inside the yellow box.');
      if (arr <= w[1]) return T('<b>就是現在！</b>🐦 在黃色框框裡：寶寶孵出來剛好毛毛蟲最多。按「🛫 出發」！', '<b>Now is the time!</b> 🐦 is inside the yellow box: the chicks will hatch just as the caterpillars peak. Press “🛫 Take off”!');
      return T('<b>快出發！</b>再拖下去，寶寶孵出來時毛毛蟲都變成蛾了！', '<b>Go now!</b> Any later and the caterpillars will have turned into moths when your chicks hatch!');
    }
    if (s.inStorm) return T('<b>闖進雷雨雲了！</b>又是逆風又顛簸，好耗油。快往上或往下飛出去。', '<b>You are in a storm cloud!</b> Headwind and bumps burn fuel fast. Climb or dive out of it.');
    if (!lv.seabird && !M.onLand(lv, s.p) && s.y < 0.14) return T('<b>太低了！</b>這種鳥不能停在海上，碰到海面就完了。拍翅膀往上！', '<b>Too low!</b> This bird cannot land on the sea. Flap up!');
    if (lv.salt && s.S > 60) return T('<b>太鹹了！</b>先別喝。眼睛上方的<b>鹽腺</b>正在把鹽變成鹹鹹的水，從鼻孔滴出來。', '<b>Too salty!</b> Stop drinking for now. The <b>salt glands</b> above your eyes are turning the salt into salty drops that drip from your nostrils.');
    if (lv.salt && s.W < 30) return T('<b>口渴了！</b>按住俯衝，<b>碰一下海面</b>喝海水，喝一點就好。', '<b>Thirsty!</b> Hold dive and <b>touch the sea</b> to drink, just a sip.');
    if (s.F < 15) return T('<b>油快沒了！</b>少拍翅膀，多滑翔；找順風，飛得快就省油。', '<b>Almost out of fuel!</b> Flap less and glide more; a tailwind gets you there faster on less fuel.');
    if (lv.wave && s.y > M.WAVE_BAND) return T('高空是逆風。飛到<b>虛線下面</b>貼著浪滑翔，浪上的風會把你托起來，還會加速！', 'High up it is a headwind. Get <b>below the dashed line</b> and skim the waves: the wind off the waves lifts you and speeds you up!');
    if (lv.wave) return T('<b>動態滑翔！</b>信天翁幾乎不用拍翅膀，靠海面上的風飛好遠。放開就好。', '<b>Dynamic soaring!</b> Albatrosses barely flap; the wind over the sea carries them far. Just let go.');
    if (s.w < 0) return T('<b>逆風！</b>又慢又累，到的日子會變晚。換個高度，找<b>藍色的順風</b>。', '<b>Headwind!</b> Slow and tiring, so you will arrive later. Change height and find a <b>blue tailwind</b>.');
    if (s.hot) return T('撒哈拉沙漠的低空<b>好熱</b>，會多花能量。飛高一點！', 'Low over the Sahara it is <b>very hot</b> and costs extra energy. Fly higher!');
    if (lv.fish && s.F < 85 && s.fish.some((f) => !f.got && f.p - s.p > 0.3 && f.p - s.p < 3)) return T('前面海面有<b>魚群</b>！北極燕鷗路上會吃東西：按住俯衝去抓。', '<b>Fish</b> ahead! Arctic terns feed on the way: hold dive to catch them.');
    if (s.w > 0.25) return T('<b>順風！</b>風推著你走，飛得快、油花得少，也會早一點到。', '<b>Tailwind!</b> The wind pushes you along: faster, cheaper and you arrive sooner.');
    const arr = M.predictArrival(lv, s);
    if (lv.timing === 'peak') { const w = M.goodWindow(lv); if (arr > w[1]) return T('照現在的速度<b>會遲到</b>！找順風，飛快一點。', 'At this speed you will <b>be late</b>! Find a tailwind and speed up.'); }
    if (lv.timing === 'deadline' && arr > lv.deadline) return T('照現在的速度<b>會遲到</b>！貼著浪飛才快。', 'At this speed you will <b>be late</b>! Skim the waves to go faster.');
    return T('<b>按一下放一下</b>：拍翅膀往上、放開滑翔。看上面的月曆，🐦 是預計抵達的日子。', '<b>Tap and release</b>: flap to climb, let go to glide. On the calendar at the top, 🐦 shows when you will arrive.');
  }
  function clearTalk(id) {
    const s = cg.s, v = s.verdict || {};
    return {
      plover: T(`<b>準時到了！</b>寶寶孵出來，毛毛蟲正多，吃到 ${Math.round((v.match || 0) * 100)}%。真的金斑鴴從夏威夷飛到阿拉斯加大約 <b>3 天</b>，中間不吃不喝，全靠<b>脂肪</b>。`, `<b>Right on time!</b> The chicks hatched at the caterpillar peak and got ${Math.round((v.match || 0) * 100)}% of their food. Real golden plovers fly Hawaii to Alaska in about <b>3 days</b>, with no food or water, running on <b>fat</b>.`),
      tern: T('<b>到北極了！</b>北極燕鷗一年飛大約 <b>7 萬公里</b>，不走直線，而是繞彎搭順風。順風讓牠飛得快又省力。', '<b>The Arctic!</b> Arctic terns fly about <b>70,000 km a year</b>, not in straight lines but curving to ride the winds, which make them fast and efficient.'),
      albatross: T('<b>準時換班！</b>信天翁貼著浪<b>動態滑翔</b>，幾乎不用拍翅膀；喝海水時，<b>鹽腺</b>把多的鹽從鼻孔排出去。', '<b>Back in time!</b> Albatrosses use <b>dynamic soaring</b> over the waves and hardly flap; when they drink seawater their <b>salt glands</b> push the extra salt out through the nostrils.'),
      flycatcher: T(`<b>追上了！</b>寶寶吃到 ${Math.round((v.match || 0) * 100)}%。真實的斑姬鶲看白天長短出發，不知道歐洲變暖了；毛毛蟲高峰最早的地方，斑姬鶲<b>少了大約九成</b>。`, `<b>You caught up!</b> Chicks fed: ${Math.round((v.match || 0) * 100)}%. Real flycatchers leave by day length and cannot know Europe has warmed; where the caterpillar peak came earliest, they <b>declined by about 90%</b>.`),
      godwit: T(`<b>抵達塔斯馬尼亞！</b>你飛了 ${(v.days || 0).toFixed(1)} 天。2022 年，才 5 個月大的斑尾鷸 <b>B6</b> 不停歇飛了大約 <b>13,560 公里、11 天</b>！`, `<b>Tasmania!</b> You flew ${(v.days || 0).toFixed(1)} days. In 2022 a 5-month-old godwit called <b>B6</b> flew about <b>13,560 km nonstop in 11 days</b>!`),
    }[id];
  }
  function fixTalk() {
    const r = cg.result, lv = lvNow();
    if (r === 'fuel') return lv.fat ? T('改進：起飛前<b>多吃幾隻蟲</b>（油箱過白線）；飛的時候<b>少拍翅膀、多滑翔</b>，跟著藍色順風走。', 'Fix: <b>eat more bugs</b> before take-off (past the white line), then <b>flap less, glide more</b> and follow the blue tailwinds.') : T('改進：<b>少拍翅膀、多滑翔</b>，搭順風；油不夠就<b>俯衝抓魚</b>。', 'Fix: <b>flap less, glide more</b> and ride the tailwinds; low on fuel? <b>Dive for fish</b>.');
    if (r === 'sea') return T('改進：飛在半空中，<b>快碰到海面時就拍翅膀</b>往上。', 'Fix: stay up in the sky and <b>flap as soon as you get near the sea</b>.');
    if (r === 'early') return T('改進：<b>晚一點再出發</b>，等月曆上的 🐦 走進黃色框框（可以順便多吃幾隻蟲）。', 'Fix: <b>leave a little later</b>, when 🐦 on the calendar is inside the yellow box (eat a few more bugs while you wait).');
    if (r === 'late') return lv.fat && !lv.fat.cue ? T('改進：<b>早一點出發</b>，🐦 一走進黃色框框就飛；路上找順風。', 'Fix: <b>leave earlier</b>, as soon as 🐦 is inside the yellow box, and find tailwinds on the way.') : T('改進：<b>一路跟著藍色順風</b>，躲開逆風和雷雨雲，就會早幾天到。', 'Fix: <b>stay in the blue tailwinds</b> and avoid headwinds and storm clouds to arrive days earlier.');
    if (r === 'deadline') return T('改進：<b>飛低一點，貼著浪</b>（虛線下面），又快又不累。', 'Fix: <b>fly low over the waves</b> (below the dashed line): faster and easier.');
    if (r === 'salt') return T('改進：<b>碰一下海面就起來</b>，等鹽腺把鹽排掉再喝。', 'Fix: <b>just touch the sea and lift off</b>, and wait for the salt glands to clear the salt before drinking again.');
    return T('改進：藍色的水快沒了就<b>俯衝碰一下海面</b>喝水。', 'Fix: when the blue water bar gets low, <b>dive and touch the sea</b> to drink.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'egg') {
      if (rs.eggI >= M.EGGS.length) return T('<b>排好了！</b>吸蜜蜂鳥的蛋只有<b>咖啡豆</b>那麼大，鴕鳥蛋長大約 15 公分、重大約 1.4 公斤，是現在的鳥裡最大的蛋。蛋越大，寶寶在裡面就能長得越大。', '<b>All in order!</b> A bee hummingbird egg is the size of a <b>coffee bean</b>; an ostrich egg is about 15 cm long and weighs about 1.4 kg, the biggest egg of any living bird. A bigger egg lets the chick grow bigger inside.');
      if (rs.eggWrong) return T('還有更小的喔！找找看哪一顆最小？（有一顆小到要用放大鏡！）', 'There is a smaller one! Which egg is the smallest? (One is so tiny you need the magnifying glass!)');
      return T('這四顆蛋是<b>照真的大小比例</b>畫的。從<b>最小的</b>開始，一顆一顆點，排出大小順序！', 'These four eggs are drawn <b>to real scale</b>. Tap them from <b>the smallest</b> to the biggest!');
    }
    if (st === 'pear') {
      if (labDone.pear) return T('<b>梨形蛋比較穩！</b>海鴉沒有鳥巢，蛋直接下在斜斜的懸崖岩架上。研究發現，梨形蛋在斜坡上接觸面比較大、比較不容易滾掉。', '<b>Pear-shaped eggs are steadier!</b> Murres have no nest and lay straight onto sloping cliff ledges. Research found a pear-shaped egg touches more of the slope and is less likely to roll off.');
      if (rs.tried.round && !rs.tried.pear) return T('圓蛋滾下去了！換成<b>🍐 梨形蛋</b>再颳一次風試試看。', 'The round egg rolled off! Switch to the <b>🍐 pear egg</b> and try the wind again.');
      return T('<b>海鴉</b>把蛋下在懸崖的岩架上，風好大！選一種蛋，按「💨 颳風」，看哪一種會滾下去。', '<b>Murres</b> lay their egg on a windy cliff ledge! Pick an egg shape and press “💨 Gust” to see which one rolls off.');
    }
    if (st === 'mag') {
      if (rs.magR >= M.MAG_ROUNDS.length) return T('<b>對準了！</b>科學家發現候鳥眼睛裡的<b>隱花色素（CRY4）</b>會被磁場影響，可能讓鳥「看見」磁場的方向。想實際當候鳥找路？去玩<a href="../birdnav/">「候鳥大遷徙」</a>！', '<b>Lined up!</b> Scientists found that <b>cryptochrome (CRY4)</b> in migrating birds’ eyes responds to magnetic fields, which might let birds “see” the field’s direction. Want to navigate like a migrant? Play <a href="../birdnav/">“The great bird migration”</a>!');
      return T('候鳥眼睛裡可能「看得到」磁場！用 ◀ ▶（或在畫面上左右拖）轉動鳥頭，把<b>暗暗的圖案</b>轉到正中間。', 'Migrating birds might “see” the magnetic field! Use ◀ ▶ (or drag left and right on the screen) to turn the bird’s head until <b>the dark patch</b> is in the centre.');
    }
    if (rs.pq === 0) return T('<b>答對了！</b>兩條曲線一起晚 14 天，<b>時間差</b>沒變，重疊也不變。重要的是<b>鳥和毛毛蟲對不對得上</b>，不是日子早或晚。', '<b>Right!</b> If both curves move 14 days later the <b>gap</b> stays the same, so the overlap does not change. What matters is whether <b>birds and caterpillars line up</b>, not whether the date is early or late.');
    if (rs.pq !== null) return T('再想想：兩條曲線<b>一起</b>移動，它們之間差幾天有沒有變？', 'Think again: if both curves move <b>together</b>, does the number of days between them change?');
    if (rs.pkTask >= M.PEAK_TASKS.length) return T('<b>又對上了！</b>春天變暖，毛毛蟲提早，鳥也要<b>早到</b>。最後一題：', '<b>Lined up again!</b> Warmer spring, earlier caterpillars: birds must <b>arrive earlier</b> too. Last question:');
    if (rs.pkTask === 1) return T('<b>春天變暖 3°C！</b>綠色的毛毛蟲高峰提早了 12 天，紫色變少了。把 🐦 抵達日<b>往前移</b>，讓寶寶又吃到 90% 以上！', '<b>Spring is 3°C warmer!</b> The green caterpillar peak moved 12 days earlier and the purple shrank. Move the 🐦 arrival <b>earlier</b> so the chicks get 90% or more again!');
    return T('這是舊實驗「候鳥與食物高峰」：綠色是<b>毛毛蟲</b>，橘色是<b>寶寶要吃的</b>（抵達後 20 天），紫色是吃得到的。用 ◀ ▶ 移動 🐦 抵達日，讓寶寶吃到 <b>90%</b> 以上！', 'This is the old “Birds and the food peak” experiment: green is the <b>caterpillars</b>, orange is <b>what the chicks need</b> (20 days after arrival), purple is what they get. Use ◀ ▶ to move 🐦 arrival so the chicks get <b>90%</b> or more!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('候鳥收集卡', 'Bird cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'game' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function starRule(lv) {
    return { plover: T('寶寶吃到 85% 以上', 'chicks fed 85% or more'), tern: T('寶寶吃到 85% 以上', 'chicks fed 85% or more'), albatross: T('鹽一直沒超過 70%', 'salt never above 70%'), flycatcher: T('寶寶吃到 60% 以上', 'chicks fed 60% or more'), godwit: T('比 B6 的 11 天還快', 'faster than B6’s 11 days') }[M.level(lv).id];
  }
  function verdictHtml() {
    const s = cg.s, L0 = lvNow(), v = s.verdict; if (!v) return '';
    if (L0.timing === 'peak') return `<p class="small">${T(`🐦 抵達 ${dayLabel(s.arr)} → 🐣 寶寶 ${dayLabel(v.hatch)} 孵出 · 🐛 毛毛蟲最多 ${dayLabel(L0.peak)}：吃到 <b>${Math.round(v.match * 100)}%</b>`, `🐦 Arrived ${dayLabel(s.arr)} → 🐣 hatched ${dayLabel(v.hatch)} · 🐛 caterpillar peak ${dayLabel(L0.peak)}: fed <b>${Math.round(v.match * 100)}%</b>`)}</p>`;
    if (L0.timing === 'deadline') return `<p class="small">${T(`🐦 第 ${Math.floor(s.arr) + 1} 天回到小島（伴侶等到第 ${L0.deadline} 天）`, `🐦 Home on day ${Math.floor(s.arr) + 1} (partner waits until day ${L0.deadline})`)}</p>`;
    return `<p class="small">${T(`🕐 不停歇 ${v.days.toFixed(1)} 天（B6：${L0.record.toFixed(2)} 天）`, `🕐 ${v.days.toFixed(1)} days nonstop (B6: ${L0.record.toFixed(2)} days)`)}</p>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const note = $('#stnote'); if (note) note.textContent = tab === 'lab' && rs.st === 'egg' ? T('蛋的大小：照真實比例畫（1 公分 = 固定長度）', 'Egg sizes: drawn to real scale') : T('示意圖，沒有照真實比例', 'Illustration, not to scale');
    const focus = document.activeElement?.id;
    if (tab === 'game') {
      const top = unlockedLevel(), st = cg.stage, auto = cg.demo || cg.auto, Lv = lvNow(), s = cg.s, fat = st === 'play' && s.phase === 'fat';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐦 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="meters">
            <div class="meter"><span>🛢️ ${T('脂肪（油）', 'Fat (fuel)')}</span><b id="m-f">0</b></div>
            <div class="meter"><span>📅 ${T('今天', 'Today')}</span><b id="m-d">-</b></div>
            ${Lv.salt ? `<div class="meter"><span>💧 ${T('水', 'Water')} · 🧂 ${T('鹽', 'Salt')}</span><b id="m-w">-</b></div>` : `<div class="meter"><span>💨 ${T('風', 'Wind')}</span><b id="m-w">-</b></div>`}
            <div class="meter"><span>🎯 ${T('預計抵達', 'Arrival')}</span><b id="m-a" class="goal">-</b></div>
          </div>
          ${fat ? `<button class="cta go2" id="depart" type="button" ${auto || Lv.fat.cue ? 'disabled' : ''}>${Lv.fat.cue ? T('⏳ 白天變長就會出發', '⏳ You leave when days are long') : `🛫 ${T('出發！', 'Take off!')}`}</button>
            <p class="keys">${T('點畫面上冒出來的蟲吃掉。鍵盤：空白鍵吃最近的蟲', 'Tap the bugs that pop up. Keyboard: Space eats the nearest bug')}${Lv.fat.cue ? '' : T('，Enter 出發', ', Enter to take off')}</p>`
    : `<div class="pad2">
            <button class="cta hold mv" id="dive" type="button" ${auto ? 'disabled' : ''}>⬇️ ${T('按住俯衝', 'Hold: dive')}</button>
            <button class="cta hold mv" id="flap" type="button" ${auto ? 'disabled' : ''}>⬆️ ${T('按住拍翅膀', 'Hold: flap')}</button>
          </div>
          <p class="keys">${T('也可以按住畫面（鳥上面＝拍翅膀、下面＝俯衝）。放開就滑翔。鍵盤：↑ ↓', 'You can also hold the screen (above the bird = flap, below = dive). Let go to glide. Keyboard: ↑ ↓')}</p>`}` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : Lv.timing === 'record' ? T('不停歇抵達！', 'Nonstop arrival!') : T('準時抵達！', 'Right on time!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${verdictHtml()}
            ${cg.demo ? '' : `<p class="small">${T(`★ 抵達　★ 油剩 ${M.STAR_F[cg.lv]} 以上（你剩 ${Math.round(s.F)}）　★ ${starRule(cg.lv)}`, `★ Arrive　★ At least ${M.STAR_F[cg.lv]} fuel left (you had ${Math.round(s.F)})　★ ${starRule(cg.lv)}`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：鳥類研究站 →', 'Next: the bird lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `${verdictHtml()}<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#depart')?.addEventListener('click', depart);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      bindHold($('#flap'), (on) => { cg.flapIn = on; });
      bindHold($('#dive'), (on) => { cg.diveIn = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; updatePlay();
    } else {
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'egg') {
        body = rs.eggI < M.EGGS.length ? `<div class="scenes four" role="group" aria-label="${T('蛋', 'Eggs')}">${EGG_SHUFFLE.map((id) => { const used = M.EGGS.findIndex((q) => q.id === id) < rs.eggI; return `<button type="button" data-egg="${id}" class="${used ? 'done' : rs.eggWrong === id ? 'bad' : ''}" ${used ? 'disabled' : ''}><span class="big">🥚</span><span>${used ? L(EGG_TEXT[id].name) : T('這一顆', 'This one')}</span></button>`; }).join('')}</div>` : '';
      } else if (st === 'pear') {
        body = `<div class="scenes two-col" role="group" aria-label="${T('蛋的形狀', 'Egg shape')}">${[['round', '⚪', T('圓圓的蛋', 'Round egg')], ['pear', '🍐', T('梨形蛋', 'Pear-shaped egg')]].map(([k, ico, nm]) => `<button type="button" data-shape="${k}" aria-pressed="${rs.shape === k}" class="${rs.tried[k] ? 'done' : ''}"><span class="big">${ico}</span><span>${nm}</span></button>`).join('')}</div>
          <button class="cta small" id="gust" type="button">💨 ${T('颳一陣風', 'Gust of wind')}</button>`;
      } else if (st === 'mag') {
        body = rs.magR < M.MAG_ROUNDS.length ? `<div class="two-btn"><button class="cta small hold" id="magl" type="button">◀ ${T('往左轉', 'Turn left')}</button><button class="cta small hold" id="magr" type="button">${T('往右轉', 'Turn right')} ▶</button></div>` : `<a class="link-btn" href="../birdnav/">🧭 ${T('去玩「候鳥大遷徙」', 'Play “The great bird migration”')}</a>`;
      } else {
        body = rs.pkTask < M.PEAK_TASKS.length ? `<div class="two-btn"><button class="cta small" id="arrl" type="button">◀ ${T('早一點到', 'Arrive earlier')}</button><button class="cta small" id="arrr" type="button">${T('晚一點到', 'Arrive later')} ▶</button></div>`
          : `<fieldset class="quiz"><legend><i>?</i>${T('毛毛蟲和寶寶的曲線一起晚 14 天，重疊會改變嗎？', 'If the caterpillar curve and the chick curve both move 14 days later, does the overlap change?')}</legend>
            ${[[0, T('不變：它們之間差幾天沒有變', 'No: the gap between them stays the same')], [1, T('一定變少：晚就是比較差', 'Yes: later is always worse')]].map(([i, tx]) => `<button type="button" data-pq="${i}" class="${rs.pq === i ? (i === 0 ? 'right' : 'wrong') : ''}" ${rs.pq === 0 ? 'disabled' : ''}>${tx}</button>`).join('')}</fieldset>`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('egg') ? 'done' : ''}">${T('把四顆蛋從小排到大', 'Put four eggs in order of size')}</li>
          <li class="${done('pear') ? 'done' : ''}">${T('在懸崖上試試圓蛋和梨形蛋', 'Test a round egg and a pear egg on the cliff')}</li>
          <li class="${done('mag') ? 'done' : ''}">${T('轉頭對準磁場三次', 'Line up with the magnetic field three times')}</li>
          <li class="${done('peak') ? 'done' : ''}">${T('讓寶寶對上毛毛蟲高峰（正常和變暖）', 'Match chicks to the caterpillar peak (normal and warm)')}</li>
        </ul>
        ${STATIONS.every(done) ? `<p class="fact">🎧 ${T(`四站都完成了！你是<b>候鳥博士</b>。<a href="${C.podcast.url}">聽 ${C.podcast.ep}</a> 聽更多鳥類的生活史。`, `All four stations done! You are a <b>bird doctor</b>. <a href="${C.podcast.url}">Listen to ${C.podcast.ep}</a> for more.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-egg]').forEach((b) => { b.onclick = () => eggPick(b.dataset.egg); });
      panel.querySelectorAll('[data-shape]').forEach((b) => { b.onclick = () => { if (rs.egg && !rs.egg.done) return; rs.shape = b.dataset.shape; rs.egg = null; pop(600, 0.08); renderPanel(); }; });
      panel.querySelectorAll('[data-pq]').forEach((b) => { b.onclick = () => peakAnswer(+b.dataset.pq); });
      $('#gust')?.addEventListener('click', gust);
      $('#arrl')?.addEventListener('click', () => peakMove(-2));
      $('#arrr')?.addEventListener('click', () => peakMove(2));
      bindHold($('#magl'), (on) => { rs.magTurn = on ? -1 : 0; });
      bindHold($('#magr'), (on) => { rs.magTurn = on ? 1 : 0; });
      labKey = ''; updateLab();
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
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); if (el.disabled) return; set(true); el.classList.add('down'); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); off(); } });
  }
  let gameKey = '', labKey = '';
  function windWord(w) { return w > 0.25 ? T('💨 順風', '💨 Tailwind') : w < 0 ? T('😣 逆風', '😣 Headwind') : T('普通', 'Calm'); }
  function updatePlay() {
    if (tab !== 'game' || !$('#talk')) return;
    const s = cg.s, Lv = lvNow();
    const set = (id, v, cls) => { const el = $(id); if (!el) return; if (el.textContent !== v) el.textContent = v; if (cls !== undefined && el.className !== cls) el.className = cls; };
    set('#m-f', `${Math.round(s.F)}%`, s.F < 15 ? 'hot' : (s.phase === 'fat' && Lv.fat && s.F >= Lv.fat.need) || s.F >= 40 ? 'ok' : '');
    set('#m-d', Lv.timing === 'record' && s.departDay != null ? T(`第 ${(s.day - s.departDay).toFixed(1)} 天`, `day ${(s.day - s.departDay).toFixed(1)}`) : dayLabel(s.day));
    if (Lv.salt) set('#m-w', `${Math.round(s.W)} · ${Math.round(s.S)}`, s.S > 60 || s.W < 25 ? 'hot' : '');
    else set('#m-w', s.phase === 'fat' ? '-' : windWord(s.w), s.w > 0.25 ? 'ok' : s.w < 0 ? 'hot' : '');
    const arr = s.arr ?? M.predictArrival(Lv, s);
    let aTxt = dayLabel(arr), cls = 'goal';
    if (Lv.timing === 'peak') { const w = M.goodWindow(Lv); const ok = arr >= w[0] && arr <= w[1]; aTxt += ok ? ' ✓' : arr < w[0] ? T(' 太早', ' early') : T(' 太晚', ' late'); cls = ok ? 'goal ok' : 'goal hot'; }
    else if (Lv.timing === 'deadline') { const ok = arr <= Lv.deadline; aTxt += ok ? ' ✓' : T(' 太晚', ' late'); cls = ok ? 'goal ok' : 'goal hot'; }
    else if (s.departDay != null) { const d = arr - s.departDay; aTxt = T(`約 ${d.toFixed(1)} 天`, `~${d.toFixed(1)} days`); cls = d <= Lv.record ? 'goal ok' : 'goal'; }
    else aTxt = M.stormGoAt(Lv, s.day) ? T('🌀 暴風來了！', '🌀 Storm now!') : T('等 🌀 暴風', 'wait for 🌀');
    set('#m-a', aTxt, cls);
    const pb = $('#depart'); if (pb && !Lv.fat?.cue) pb.classList.toggle('alert', s.phase === 'fat' && M.readyToGo(Lv, s));
    const fl = $('#flap'); if (fl) fl.classList.toggle('warn', !Lv.seabird && !M.onLand(Lv, s.p) && s.y < 0.14);
    const talk = gameTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[Lv.id].name)}：脂肪 ${Math.round(s.F)}%，今天 ${dayLabel(s.day)}，預計 ${dayLabel(arr)} 抵達。`, `${L(LEVEL_TEXT[Lv.id].name)}: fat ${Math.round(s.F)}%, today ${dayLabel(s.day)}, arriving about ${dayLabel(arr)}.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`鳥類研究站：${L(ST_TEXT[rs.st].name)}`, `Bird lab: ${L(ST_TEXT[rs.st].name)}`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetGame();
    tab = next; $('#float').replaceChildren(); parts.length = 0;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('鳥類的生活史', 'The life of birds')}</p>
          <h1>${T('候鳥的<em>萬里長征</em>', 'The bird’s <em>epic journey</em>')}</h1>
          <p class="sub">${T('換你當一隻候鳥：吃胖存油、搭順風飛越大海，還要算好日子——寶寶孵出來那天，毛毛蟲要正多！', 'Be a migrating bird: fatten up, ride the winds across the ocean and get the timing right, so the caterpillars are at their peak when your chicks hatch!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="game" aria-selected="${tab === 'game'}"><span class="n">1</span><span class="t">🐦 ${T('萬里長征', 'Epic journey')}<small>${T('吃胖、順風、喝海水、對上食物高峰', 'Fat, tailwinds, seawater, the food peak')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('鳥類研究站', 'Bird lab')}<small>${T('蛋的大小、梨形蛋、看見磁場、食物高峰', 'Eggs, pear eggs, magnetism, food peak')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note" id="stnote"></p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('候鳥長征的三個祕密', 'Three secrets of the long journey')}</h2>
          <div class="steps">
            <article><div class="ico">🛢️</div><h3>${T('脂肪是燃料', 'Fat is fuel')}</h3><p>${T('飛越大海沒地方停，候鳥起飛前拚命吃，把食物存成<b>脂肪</b>。斑尾鷸起飛時，身體一半以上是脂肪，連消化器官都縮小了；2022 年的 <b>B6</b> 不停歇飛了 11 天、大約 13,560 公里。', 'With nowhere to stop over the ocean, migrants eat and eat before take-off, storing food as <b>fat</b>. At take-off more than half of a godwit’s body can be fat, and its digestive organs even shrink; in 2022 <b>B6</b> flew about 13,560 km nonstop in 11 days.')}</p></article>
            <article><div class="ico">🌬️</div><h3>${T('會用風', 'Using the wind')}</h3><p>${T('候鳥會挑<b>順風</b>的日子出發、換高度找順風。北極燕鷗一年飛大約 7 萬公里，繞彎搭風；信天翁貼著浪<b>動態滑翔</b>，幾乎不拍翅膀，還能喝海水，多的鹽由<b>鹽腺</b>從鼻孔排出去。', 'Migrants leave on days with <b>tailwinds</b> and change height to find them. Arctic terns fly about 70,000 km a year on curving, wind-riding routes; albatrosses use <b>dynamic soaring</b> over the waves, barely flapping, and drink seawater, getting rid of the salt through <b>salt glands</b> in the nose.')}</p></article>
            <article><div class="ico">📅</div><h3>${T('時間要對', 'Timing is everything')}</h3><p>${T('寶寶孵出來那天，<b>毛毛蟲要正多</b>。春天變暖，毛毛蟲提早，可是在非洲看白天長短出發的斑姬鶲沒辦法知道，結果<b>錯過食物高峰</b>，這叫食物網脫節。', 'When the chicks hatch, <b>the caterpillars need to be at their peak</b>. As springs warm, the caterpillars come earlier, but flycatchers that leave Africa by day length cannot know, so they <b>miss the food peak</b>: a food-web mismatch.')}</p></article>
          </div>
          <p class="more">${T('看到候鳥在泥灘、海邊休息吃東西，請離遠一點、不要追趕：牠們正在為下一段長征存油。', 'If you see migrating birds resting and feeding on mudflats or beaches, keep your distance and do not chase them: they are storing fuel for the next long flight.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：從豌豆大的蜂鳥蛋到巨大的鴕鳥蛋、懸崖上的梨形蛋、會喝海水的海鳥、看見磁場的候鳥，還有氣候變遷讓鳥和毛毛蟲對不上時間。', 'This experiment game goes with this episode of Science Good Listen: from pea-sized hummingbird eggs to giant ostrich eggs, pear-shaped eggs on cliffs, seabirds that drink seawater, birds that may see magnetism, and how climate change knocks birds and caterpillars out of step.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的天空冰原島聽故事', 'Listen on Sky & Ice Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); gameKey = ''; labKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const cvDir = (e) => { const r = canvas.getBoundingClientRect(); return e.clientY - r.top < W.yS(cg.s.y) ? 1 : -1; };
    canvas.onpointerdown = (e) => {
      ac();
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (tab === 'game') {
        if (cg.stage === 'ready') { startGame(); return; }
        if (cg.stage !== 'play' || cg.demo || cg.auto) return;
        if (cg.s.phase === 'fat') { cg.peckQ = { x: (px - 30) / (cw - 60), y: (py - (W.groundY + 22)) / Math.max(30, ch - W.groundY - 56) }; return; }
        cg.cv = cvDir(e); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      } else if (rs.st === 'egg' && rs.eggI < M.EGGS.length) {
        const [x, y] = toView(e); const n = NV();
        eggPos(n).forEach(([ex], i) => { if (Math.abs(x - ex) < (n ? 70 : 110) && y > 200 && y < 600) eggPick(EGG_SHUFFLE[i]); });
      } else if (rs.st === 'pear') gust();
      else if (rs.st === 'mag') { rs.magDrag = e.clientX; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      else if (rs.st === 'peak' && rs.pkTask < M.PEAK_TASKS.length) { rs.pkDrag = true; const [x] = toView(e); const X = PK_X(NV()); rs.arr = clamp(Math.round((x - X(0)) / (X(120) - X(0)) * 120), 10, 70); checkPeak(); renderPanel(); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
    };
    canvas.onpointermove = (e) => {
      if (tab === 'game') { if (cg.cv && cg.stage === 'play') cg.cv = cvDir(e); return; }
      if (rs.st === 'mag' && rs.magDrag != null && rs.magR < M.MAG_ROUNDS.length) { rs.magA += (e.clientX - rs.magDrag) * 0.6; rs.magDrag = e.clientX; }
      if (rs.st === 'peak' && rs.pkDrag && rs.pkTask < M.PEAK_TASKS.length) { const [x] = toView(e); const X = PK_X(NV()), a = clamp(Math.round((x - X(0)) / (X(120) - X(0)) * 120), 10, 70); if (a !== rs.arr) { rs.arr = a; checkPeak(); if (rs.pkTask >= M.PEAK_TASKS.length) rs.pkDrag = false; renderPanel(); } }
    };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => { cg.cv = 0; rs.magDrag = null; rs.pkDrag = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：↑／W 拍翅膀，↓／S 俯衝；吃胖時空白鍵吃最近的蟲、Enter 出發
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations, .scenes, .two-btn, #depart')) return;
    if (tab !== 'game') return;
    if (cg.stage === 'play' && !cg.demo && !cg.auto) {
      if (cg.s.phase === 'fat') {
        if (e.key === ' ' && onBody) { const b = cg.s.bugs.filter((x) => x.age > 0.15).sort((a, c) => Math.abs(a.x - cg.birdX) - Math.abs(c.x - cg.birdX))[0]; if (b) cg.peckQ = { x: b.x, y: b.y }; e.preventDefault(); }
        else if (e.key === 'Enter' && onBody) { depart(); e.preventDefault(); }
        return;
      }
      if (['ArrowUp', 'w', 'W'].includes(e.key) || (e.key === ' ' && onBody)) { cg.kFlap = true; e.preventDefault(); }
      else if (['ArrowDown', 's', 'S'].includes(e.key)) { cg.kDive = true; e.preventDefault(); }
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (['ArrowUp', 'w', 'W', ' '].includes(e.key)) cg.kFlap = false;
    if (['ArrowDown', 's', 'S'].includes(e.key)) cg.kDive = false;
  });
  window.addEventListener('blur', () => { cg.kFlap = cg.kDive = cg.flapIn = cg.diveIn = false; cg.cv = 0; rs.magTurn = 0; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'game') { layout(); stepGame(dt); drawGame(); }
    else {
      stepParts(dt); if (rs.st === 'pear') stepEgg(dt); if (rs.st === 'mag') stepMag(dt);
      fitView(); screen(); ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch);
      if (rs.st === 'egg') drawEgg(); else if (rs.st === 'pear') drawPear(); else if (rs.st === 'mag') drawMag(); else drawPeak();
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__birdtime = { cg, rs, M, startGame, retry, demo, depart, selectLevel, setTab, setStation, eggPick, gust, peakMove, peakAnswer, play(i) { if (tab !== 'game') setTab('game'); if (cg.stage === 'play') resetGame(); if (i !== undefined && M.LEVELS[i]) cg.lv = i; resetGame(); startGame('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
