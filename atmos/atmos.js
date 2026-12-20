'use strict';
// 地球的五件空氣衣——玩法一「高空氣球任務」（丟沙包往上、放氦氣往下，躲雷雨雲和客機，別讓氣球脹破，拍到任務照片），
// 玩法二「流星終結者」（丟石頭找出哪一件空氣衣把流星燒掉）。規則和數字來自 atmos-model.js。
(() => {
  const C = window.CONFIG, M = window.AtmosModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'fly';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const prand = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };   // 固定的亂數，雲和星星每次都在同一個位置
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const NUM = '①②③④⑤';

  // ---------- 文字：五件空氣衣 ----------
  const LAYER = {
    tropo: { name: ['對流層', 'Troposphere'], range: ['0–12 公里', '0–12 km'], col: '#7cc4f0' },
    strato: { name: ['平流層', 'Stratosphere'], range: ['12–50 公里', '12–50 km'], col: '#5b93e6' },
    meso: { name: ['中氣層', 'Mesosphere'], range: ['50–85 公里', '50–85 km'], col: '#5566c8' },
    thermo: { name: ['增溫層', 'Thermosphere'], range: ['85–600 公里', '85–600 km'], col: '#8a5fd0' },
    exo: { name: ['外氣層', 'Exosphere'], range: ['600 公里以上', 'above 600 km'], col: '#555a86' },
  };

  // ---------- 玩法一的文字 ----------
  const LEVEL_TEXT = {
    first: { ico: '🎈', name: ['第一次升空', 'First flight'], short: ['升空', 'Lift-off'] },
    storm: { ico: '⛈️', name: ['雷雨雲擋路', 'Storms ahead'], short: ['雷雨', 'Storms'] },
    night: { ico: '🌠', name: ['流星雨之夜', 'Meteor-shower night'], short: ['流星夜', 'Meteors'] },
    stratos: { ico: '🪂', name: ['真實事件：平流層跳傘 2012', 'Real event: the 2012 stratosphere jump'], short: ['跳傘 2012', 'Jump 2012'] },
  };
  const READY = {
    first: ['這是一顆<b>探空氣球</b>，下面吊著相機。按住 <b>⬆ 丟沙包</b>：變輕，往上；按住 <b>⬇ 放氦氣</b>：變重，往下。飛進<b>虛線框</b>就按 <b>📸</b>，一定要拍到<b>客機</b>！小心：<b>越高，氣球脹得越大</b>。', 'This is a <b>weather balloon</b> with a camera hanging below. Hold <b>⬆ Drop sand</b> to get lighter and rise; hold <b>⬇ Let out helium</b> to get heavier and sink. Fly into a <b>dashed frame</b> and press <b>📸</b>. You must photograph the <b>airliner</b>! Careful: <b>the higher you go, the bigger the balloon swells</b>.'],
    storm: ['前面有<b>雷雨雲</b>！打雷下雨只發生在最下面的<b>對流層</b>，鑽進去會被閃電打到。趁它來之前<b>爬到它上面的平流層</b>，那裡很平靜。任務：拍到<b>臭氧層</b>。', 'There are <b>thunderstorms</b> ahead! Thunder and rain only happen in the lowest coat, the <b>troposphere</b>, and flying into one means lightning. Before it arrives, <b>climb above it into the stratosphere</b>, where the air is calm. Mission: photograph the <b>ozone layer</b>.'],
    night: ['今晚有<b>流星雨</b>！流星在你頭上很高很高的<b>中氣層</b>燒掉。先穿過<b>客機的航道</b>（看右邊的 ⚠，別撞到！），爬到高空，等流星一閃就按 📸。', 'There is a <b>meteor shower</b> tonight! Meteors burn up far above you, in the <b>mesosphere</b>. First get through the <b>airliner lanes</b> (watch the ⚠ on the right and do not crash!), climb high, and press 📸 the moment a meteor flashes.'],
    stratos: ['2012 年，有人從氣球上<b>跳下來</b>！帶著吊艙飛到 <b>38–40 公里</b>，<b>放氦氣讓速度變慢</b>、停穩，再按 <b>🪂 跳！</b>這顆超大的塑膠氣球可以脹得很大，可是太高一樣會破。', 'In 2012 someone <b>jumped</b> from a balloon! Carry the capsule up to <b>38–40 km</b>, <b>let out helium to slow down</b> and hold steady, then press <b>🪂 Jump!</b> This giant plastic balloon can swell a lot, but go too high and it still bursts.'],
  };
  const FAIL = {
    pop: ['<b>啪！氣球脹破了！</b>越高，空氣越稀薄、氣壓越低，外面壓住氣球的力量越小，裡面的氦氣就把它越撐越大。還好相機有降落傘 🪂。', '<b>POP! The balloon burst!</b> The higher you go, the thinner the air and the lower the pressure. Less air pushes on the outside, so the helium inside stretches the balloon bigger and bigger. Luckily the camera has a parachute 🪂.'],
    storm: ['<b>轟隆！撞進雷雨雲了！</b>雷雨雲裡有閃電、冰雹和很強的上下氣流，氣球被甩得亂七八糟。', '<b>KA-BOOM! Straight into a thunderstorm!</b> Inside there is lightning, hail and powerful up-and-down winds, and the balloon got thrown all over the place.'],
    plane: ['<b>叭——！差點撞到客機！</b>客機大多飛在 9 到 13 公里高，差不多是對流層的頂端。', '<b>HOOONK! Nearly hit an airliner!</b> Airliners mostly fly 9 to 13 km up, around the top of the troposphere.'],
    ground: ['<b>咚！掉回地面了！</b>氦氣放太多，氣球太重，沙包又不夠丟。', '<b>THUD! Back on the ground!</b> Too much helium was let out, the balloon got too heavy and there was not enough sand left to drop.'],
    missed: ['<b>時間到了，任務照片沒拍到！</b>', '<b>Time is up, and the mission photo was not taken!</b>'],
    nojump: ['<b>時間到了，還沒跳！</b>吊艙的氧氣和電池都是有限的。', '<b>Time is up, and nobody jumped!</b> The capsule only has so much oxygen and battery power.'],
  };
  const FIX = {
    pop: ['改進：看左邊的<b>膨脹表</b>，快到紅色就按 <b>⬇ 放氦氣</b>，讓氣球停下來、別再往上。', 'Fix: watch the <b>swell meter</b> on the left. When it nears red, press <b>⬇ Let out helium</b> so the balloon stops climbing.'],
    storm: ['改進：雷雨雲還沒到，就<b>先丟沙包</b>，爬到對流層上面（大約 12 公里以上）。', 'Fix: <b>drop sand early</b>, before the storm arrives, and climb above the troposphere (above about 12 km).'],
    plane: ['改進：看右邊的 <b>⚠ 紅色航道</b>，客機來的時候，不要停在那個高度。', 'Fix: watch the <b>⚠ red lane</b> on the right, and do not be at that height when the airliner comes.'],
    ground: ['改進：沙包要省著用，<b>放氦氣只要一下下</b>。', 'Fix: save your sand, and <b>only let out helium in short taps</b>.'],
    missed: ['改進：飛進<b>任務的虛線框</b>（有 ★ 的那個），框變綠就按 <b>📸</b>。', 'Fix: fly into the <b>mission frame</b> (the one with a ★) and press <b>📸</b> when it turns green.'],
    nojump: ['改進：到了 38–40 公里，<b>放一點氦氣</b>，等速度變<b>綠色</b>再按 🪂。', 'Fix: at 38–40 km, <b>let out a little helium</b> and wait for the speed to turn <b>green</b> before pressing 🪂.'],
  };
  const WIN = {
    first: ['<b>任務完成！</b>你拍到了飛在對流層頂附近的客機。雲、雨和風，全部住在這最下面的一件空氣衣裡。', '<b>Mission complete!</b> You photographed an airliner near the top of the troposphere. Clouds, rain and wind all live in this lowest coat of air.'],
    storm: ['<b>你飛到雷雨上面了！</b>對流層有天氣、有亂流；平流層沒有雲，很平靜。臭氧層就在這裡吸收紫外線，把空氣曬暖。', '<b>You flew over the storms!</b> The troposphere has weather and bumpy air; the stratosphere has no clouds and is calm. The ozone layer up here soaks up ultraviolet light and warms the air.'],
    night: ['<b>拍到流星了！</b>它在你頭上大約 80 公里以上的中氣層燒掉，那裡連氣球都飛不到。', '<b>You caught a meteor!</b> It burned up more than about 80 km above you, in the mesosphere, where not even balloons can go.'],
    stratos: ['<b>跳了！</b>2012 年 10 月 14 日，鮑姆加特納從 38,969 公尺高的氣球吊艙跳下來，最快大約每小時 1,358 公里，比聲音還快！', '<b>He jumped!</b> On 14 October 2012, Felix Baumgartner leapt from a balloon capsule 38,969 m up and reached about 1,358 km/h, faster than sound!'],
  };
  const SHOT = {
    cloud: { ico: '☁️', name: ['白雲', 'Cloud'], fact: ['雲是空氣裡好多好多的小水滴。雲、雨、雷電，幾乎所有的天氣都在對流層。', 'A cloud is a huge crowd of tiny water droplets. Clouds, rain and lightning: almost all weather happens in the troposphere.'] },
    everest: { ico: '🏔️', name: ['聖母峰', 'Mount Everest'], fact: ['世界最高的山大約 8.8 公里高，還在對流層裡。山頂的空氣只有地面的三分之一左右。', 'The highest mountain in the world is about 8.8 km tall, still inside the troposphere. At the top there is only about a third as much air as at sea level.'] },
    jet: { ico: '✈️', name: ['客機', 'Airliner'], fact: ['客機大多飛在 9 到 13 公里，對流層的頂端附近，躲開大部分的雲和風雨。', 'Airliners mostly cruise 9 to 13 km up, near the top of the troposphere, above most clouds and storms.'] },
    anvil: { ico: '⛈️', name: ['雷雨雲頂', 'Storm top'], fact: ['雷雨雲長到對流層頂就長不上去了，只好往旁邊攤開，像一個平平的鐵砧。', 'A thunderstorm grows up to the top of the troposphere and can grow no higher, so it spreads out sideways into a flat “anvil”.'] },
    ozone: { ico: '🧴', name: ['臭氧層', 'Ozone layer'], fact: ['臭氧層像地球的<b>防曬油</b>，把太陽大部分會曬傷皮膚的紫外線吸收掉，吸進來的能量把平流層變暖。', "The ozone layer is Earth's <b>sunscreen</b>. It soaks up most of the Sun's skin-burning ultraviolet rays, and that energy warms the stratosphere."] },
    blue: { ico: '🌍', name: ['藍色的薄衣', 'The thin blue coat'], fact: ['從這麼高往下看，地球邊緣有一圈薄薄的藍光，那就是空氣衣。頭上的天空已經變黑了。', 'From this high up, a thin glowing blue line hugs the edge of the Earth. That is the coat of air. The sky overhead has already turned black.'] },
    plane: { ico: '✈️', name: ['夜航客機', 'Night flight'], fact: ['你從上面拍到客機！它飛在對流層頂附近，你已經在平流層了。', 'You photographed an airliner from above! It flies near the top of the troposphere, and you are already in the stratosphere.'] },
    meteor: { ico: '☄️', name: ['流星', 'Meteor'], fact: ['流星是太空來的小石頭撞上空氣、熱到發光，大多在 80 公里以上的中氣層附近燒光。', 'A meteor is a little space rock that slams into the air and glows with heat. Most burn up more than 80 km up, around the mesosphere.'] },
    aurora: { ico: '🌌', name: ['極光', 'Aurora'], fact: ['極光在大約 100 公里以上的增溫層：太空來的帶電小粒子撞到高空的氧，發出綠色和紅色的光。', 'Auroras glow in the thermosphere, from about 100 km up: tiny charged particles from space hit oxygen high in the air and make it shine green and red.'] },
    ozone4: { ico: '🧴', name: ['臭氧層', 'Ozone layer'], fact: ['臭氧層在大約 15 到 35 公里，20 到 25 公里最濃，吸收紫外線，把平流層變暖。', 'The ozone layer sits about 15 to 35 km up, densest at 20 to 25 km. It soaks up ultraviolet light and warms the stratosphere.'] },
    curve: { ico: '🌐', name: ['彎彎的地平線', 'The curved horizon'], fact: ['飛得夠高，就看得到地平線是彎的：地球是圓的！', 'From high enough you can see the horizon curve: the Earth is round!'] },
    jump: { ico: '🪂', name: ['跳！', 'Jump!'], fact: ['', ''] },
  };
  const NOTE = {
    air: ['<b>喀嚓……拍到空氣了！</b>要先飛進虛線框裡，框變綠再按 📸。底片少了一張。', '<b>Click… a photo of thin air!</b> Fly into a dashed frame first and press 📸 when it turns green. One frame of film used up.'],
    wait: ['還沒有流星喔！<b>等它一閃</b>再按 📸。', 'No meteor yet! <b>Wait for the flash</b>, then press 📸.'],
    shaky: ['<b>還在晃！</b>速度太快不能跳。按一下 ⬇ 放氦氣，等速度變<b>綠色</b>。', '<b>Still moving too fast!</b> It is not safe to jump. Tap ⬇ to let out helium and wait for the speed to turn <b>green</b>.'],
    nofilm: ['<b>底片用完了！</b>下次省著點拍。', '<b>Out of film!</b> Save your shots next time.'],
  };
  const REC = {
    sonde: { ico: '🎈', when: ['每天兩次', 'Twice a day'], name: ['探空氣球', 'Weather balloons'], text: ['世界各地的氣象站每天放兩次探空氣球，量溫度、濕度和風。它越飛越大，大約到 29、30 公里就脹破，儀器掛著降落傘掉下來。破掉是正常的！', 'Weather stations around the world launch weather balloons twice a day to measure temperature, humidity and wind. The balloon swells as it rises and bursts at about 29 to 30 km, and the instruments float down on a parachute. Bursting is part of the plan!'], how: ['失敗一次', 'Fail once'] },
    montgolfier: { ico: '🔥', when: ['1783/11/21', '1783/11/21'], name: ['第一次搭氣球飛', 'First balloon riders'], text: ['兩個人搭著蒙哥菲耶兄弟做的熱氣球，從巴黎自由地飛了大約 25 分鐘，這是人第一次不綁繩子飛上天。', 'Two men flew freely over Paris for about 25 minutes in a hot-air balloon made by the Montgolfier brothers, the first time people flew without a tether.'], how: ['過第 1 關', 'Clear level 1'] },
    teisserenc: { ico: '🌡️', when: ['1902/4/28', '1902/4/28'], name: ['發現平流層', 'Stratosphere found'], text: ['法國的德博爾放了好多探空氣球，發現大約 11 公里以上，溫度不再往下降。他把下面那一層叫對流層，上面叫平流層。德國的阿斯曼也在同一年發現了。', 'In France, Léon Teisserenc de Bort sent up many weather balloons and found that above about 11 km the temperature stopped falling. He named the lower layer the troposphere and the upper one the stratosphere. Richard Assmann in Germany found it the same year.'], how: ['過第 2 關', 'Clear level 2'] },
    piccard: { ico: '🫧', when: ['1931/5/27', '1931/5/27'], name: ['第一次有人進入平流層', 'First people in the stratosphere'], text: ['皮卡德和基弗坐在密封的鋁製圓球吊艙裡，搭氣球飛到 15,781 公尺。密封艙的點子，後來的客機也用上了。', 'Auguste Piccard and Paul Kipfer rode a balloon to 15,781 m inside a sealed aluminium ball. Sealed, pressurized cabins like theirs were later used in airliners too.'], how: ['過第 3 關', 'Clear level 3'] },
    stratos: { ico: '🪂', when: ['2012/10/14', '2012/10/14'], name: ['平流層跳傘', 'The stratosphere jump'], text: ['鮑姆加特納搭超大的氦氣球飛到 38,969 公尺，再跳下來，最快大約每小時 1,358 公里，是第一個不靠引擎就比聲音快的人。', 'Felix Baumgartner rode a giant helium balloon to 38,969 m and jumped, reaching about 1,358 km/h: the first person to go faster than sound without an engine.'], how: ['過第 4 關', 'Clear level 4'] },
    chelyabinsk: { ico: '💥', when: ['2013/2/15', '2013/2/15'], name: ['車里雅賓斯克大火球', 'The Chelyabinsk fireball'], text: ['一顆大約 17 到 20 公尺的小行星在俄羅斯上空二、三十公里高炸開，震波震破了好幾千扇窗戶，雪地上找到很多隕石。', 'An asteroid about 17 to 20 m across blew apart 20 to 30 km above Russia. The shock wave broke thousands of windows, and many meteorites were found in the snow.'], how: ['做完五個流星實驗', 'Finish all five meteor tests'] },
  };
  const LEVEL_REC = { first: 'montgolfier', storm: 'teisserenc', night: 'piccard', stratos: 'stratos' };
  // 流星終結者：四顆石頭和「沒穿空氣衣」
  const ROCK = {
    sand: {
      name: ['沙粒', 'Grain of sand'], short: ['沙粒', 'Sand grain'], size: ['約 1 公釐', 'about 1 mm'], ico: '🌠',
      end: ['在高高的中氣層就燒光了', 'Burned up high in the mesosphere'],
      story: ['它在大約 100 公里高開始發亮，還沒穿過中氣層就整顆燒成氣體了。這就是我們看到的流星！', 'It started to glow about 100 km up and turned completely to gas before it got through the mesosphere. That is a shooting star!'],
      fact: ['我們看到的流星，大部分原本只是沙粒大小的太空碎屑。', 'Most of the shooting stars we see start as bits of space dust about the size of a grain of sand.'],
    },
    pebble: {
      name: ['小石頭', 'Pebble'], short: ['小石頭', 'Pebble'], size: ['像彈珠', 'marble-sized'], ico: '🌠',
      end: ['變成很亮的流星，還是在中氣層燒光', 'A bright meteor, still gone in the mesosphere'],
      story: ['它比沙粒大，所以更亮、衝得更低一點，可是一樣過不了中氣層這一關。', 'It is bigger than a grain of sand, so it shines brighter and gets a little lower, but it still cannot make it through the mesosphere.'],
      fact: ['每天大約有四十多公噸的太空塵和小石頭掉向地球，幾乎全部在高空就燒成氣體了。', 'About 44 tonnes of space dust and small rocks fall toward Earth every day, and almost all of it turns to gas high in the air.'],
    },
    car: {
      name: ['汽車大的石頭', 'Car-sized rock'], short: ['汽車大', 'Car-sized'], size: ['好幾公尺', 'a few metres'], ico: '🔥',
      end: ['變成大火球，衝到更低才燒完', 'A huge fireball that burned out lower down'],
      story: ['它太大了，中氣層來不及把它燒完。它一路衝進平流層，變成非常亮的大火球，最後還是在空中燒光，沒有東西掉到地面。', 'It was too big for the mesosphere to finish off. It plunged on into the stratosphere as a brilliant fireball and still burned away in the air. Nothing reached the ground.'],
      fact: ['NASA 說，汽車大小的小行星大約每年撞進大氣層一次，變成壯觀的火球，還沒到地面就燒光了。', 'NASA says an asteroid the size of a car hits the atmosphere about once a year, makes an impressive fireball and burns up before reaching the ground.'],
    },
    house: {
      name: ['房子大的石頭', 'House-sized rock'], short: ['房子大', 'House-sized'], size: ['約 20 公尺', 'about 20 m'], ico: '💥',
      end: ['在空中炸開，碎片掉到地面', 'Blew apart in the air, and pieces reached the ground'],
      story: ['這麼大的石頭，空氣衣沒辦法全部擋住。它在二、三十公里高被空氣擠到炸開，震波一路傳到地面，沒燒完的小碎片掉下來，變成隕石。', 'A rock this big is too much for the coat of air to stop completely. About 20 to 30 km up, the air squeezed it until it blew apart. The shock wave travelled down to the ground, and small unburnt pieces fell as meteorites.'],
      fact: ['2013 年，一顆大約 17 到 20 公尺的小行星在俄羅斯車里雅賓斯克上空二、三十公里高炸開，震波震破了幾千扇窗戶，後來在雪地上找到許多隕石。', 'In 2013 an asteroid about 17 to 20 m across blew apart 20 to 30 km above Chelyabinsk, Russia. The shock wave broke thousands of windows, and many meteorites were later found on the snow.'],
    },
    moon: {
      name: ['沒穿空氣衣', 'No coat of air'], short: ['沒穿空氣衣', 'No coat'], size: ['', ''], ico: '🌙',
      end: ['直接撞上地面，砸出一個坑', 'Straight into the ground, leaving a crater'],
      story: ['沒有空氣，石頭不會發光，也不會變小。連最小的一粒沙，都會原封不動地撞上地面。', 'With no air, a rock does not glow and does not shrink. Even the tiniest grain of sand slams into the ground in one piece.'],
      fact: ['月球沒有空氣衣，所以連小小的太空塵都會在表面撞出小坑。地球有空氣衣，小石頭在半路就燒掉了。', "The Moon has no coat of air, so even tiny specks of space dust punch little craters into it. Earth's coat of air burns small rocks up on the way down."],
    },
  };
  const GUESS = {
    high: { ico: '🌠', name: ['在很高的地方就燒光', 'Burns up very high'] },
    low: { ico: '🔥', name: ['變成大火球，衝到更低才燒完', 'A fireball that burns out lower down'] },
    ground: { ico: '💥', name: ['在空中炸開，碎片掉到地面', 'Blows apart, and pieces reach the ground'] },
  };


  // ---------- 狀態 ----------
  let records = load('kidsci-atmos-records', []); if (!Array.isArray(records)) records = []; records = records.filter((k) => REC[k]);
  let best = load('kidsci-atmos-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let tests = load('kidsci-atmos-rocks', []); if (!Array.isArray(tests)) tests = []; tests = tests.filter((k) => ROCK[k]);
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => best[i] > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const bg = {
    lv: 0, s: M.start(0), stage: 'ready', result: null, stars: 0, tries: 1, fails: 0, demo: false, auto: false, acc: 0, endT: 0,
    held: { upBtn: false, upCv: false, ventBtn: false, ventCv: false }, keys: { up: false, vent: false }, input: { up: false, vent: false },
    note: '', noteT: 0, flash: 0, zap: 0, speed: 1, showRec: null, fresh: null, drop: null, jumper: null, warned: {}, hissT: 0, newBest: false,
  };
  const met = { rock: null, guess: null, air: true, airK: 1, stage: 'pick', r: null, last: null, flags: {}, craters: [], stones: [], shock: null, smoke: null, flash: null, win: 0 };
  let freshTest = null;
  const hints = {};
  function unlock(id) {
    if (records.includes(id) || !REC[id]) return false;
    records.push(id); bg.fresh = id; save('kidsci-atmos-records', records);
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
  const view = { x0: -300, x1: 300, y0: -560, y1: 60 };
  let cam = { s: 1, ox: 0, oy: 0 };
  const BKY = 40, VX = 70;   // 氣球關卡：每公里 40 格；每秒往右飄 70 格
  let BX = -150;             // 氣球固定在畫面左邊一點，但不要被左邊的儀表蓋住（fit() 會重算）
  function viewTarget() {
    if (tab === 'met') return { x0: -300, x1: 300, y0: -566, y1: 64 };
    let km = bg.s.alt;
    if (bg.drop) km = -bg.drop.y / BKY; else if (bg.jumper) km = -bg.jumper.y / BKY;
    const cy = Math.min(-km * BKY - 40, 70 - 280);   // 鏡頭跟著氣球，地面不會飄到畫面中間
    return { x0: -300, x1: 300, y0: cy - 280, y1: cy + 280 };
  }
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
    BX = (Math.max(cw * 0.25, cw < 560 ? 150 : 175) - cam.ox) / s;
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wy = (py) => (py - cam.oy) / cam.s;
  const wx = (px) => (px - cam.ox) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, viewTarget()); fit();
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
  /** 用畫面上的位置（不是世界座標）寫字：儀表這些固定在畫面上的東西。 */
  const hud = (text, px, py, opt) => label(text, wx(px), wy(py), opt);
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(sx(x), 80, cw - 80)}px`; el.style.top = `${clamp(sy(y), 70, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  function cloud(x, y, w, k = 1, col = 'rgba(255,255,255,.9)') {
    ctx.fillStyle = col;
    for (const [dx, dy, s] of [[0, 0, 1], [-0.45, 0.25, 0.7], [0.5, 0.2, 0.75], [0.1, -0.35, 0.6]]) { ctx.beginPath(); ctx.ellipse(x + dx * w, y + dy * w * 0.3 * k, w * 0.5 * s, w * 0.2 * s * k, 0, 0, 7); ctx.fill(); }
  }
  function house(x, y, w, wall, roof, win) {
    ctx.fillStyle = wall; ctx.fillRect(x - w / 2, y - w * 0.62, w, w * 0.62);
    ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(x - w * 0.62, y - w * 0.6); ctx.lineTo(x, y - w * 1.06); ctx.lineTo(x + w * 0.62, y - w * 0.6); ctx.fill();
    ctx.fillStyle = win; ctx.fillRect(x - w * 0.3, y - w * 0.46, w * 0.22, w * 0.22); ctx.fillRect(x + w * 0.08, y - w * 0.46, w * 0.22, w * 0.22);
  }
  function tree(x, y, s, col = '#2f7d46') {
    ctx.fillStyle = '#7a5433'; ctx.fillRect(x - 1.5 * s, y - 8 * s, 3 * s, 8 * s);
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - 13 * s, 7.5 * s, 0, 7); ctx.fill();
  }
  const STARS = Array.from({ length: 170 }, (_, i) => ({ x: prand(i) * 900 - 450, u: prand(i + 500), r: 0.6 + prand(i + 900) * 1.3, w: prand(i + 77) * 6.28 }));

  // ---------- 粒子：沙子、氦氣、碎片、彩帶、火花 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 700) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'sand' || p.kind === 'shred') p.vy += (p.kind === 'sand' ? 260 : 120) * dt;
      else if (p.kind === 'gas') { p.vy -= 20 * dt; p.r += dt * 14; }
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') p.vy += 160 * dt;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'sand') { ctx.fillStyle = `rgba(226,196,130,${Math.min(1, a * 2)})`; ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); }
      else if (p.kind === 'gas') { ctx.fillStyle = `rgba(235,245,255,${0.45 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'shred') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.globalAlpha = Math.min(1, a * 2); ctx.beginPath(); ctx.moveTo(-p.r, -p.r * 0.3); ctx.quadraticCurveTo(0, -p.r, p.r, -p.r * 0.2); ctx.lineTo(p.r * 0.6, p.r * 0.4); ctx.quadraticCurveTo(0, 0, -p.r, p.r * 0.3); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(${p.col || '255,230,120'},${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < (reduce ? 30 : 80); i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  /** 相機閃光的「喀嚓」聲 */
  function shutter() { burst('highpass', 5200, 3000, 0.05, 0.22); burst('bandpass', 1800, 900, 0.08, 0.16, 0.06, 2); }

  // ---------- 玩法一：高空氣球任務 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(bg.lv);
  const X = (te) => BX + (te - bg.s.t) * VX;     // 路線上第 te 秒的位置
  const Y = (km) => -km * BKY;
  const isJumpLv = () => !!lvNow().jump;
  function resetFlight() {
    Object.assign(bg, { s: M.start(bg.lv), stage: 'ready', result: null, stars: 0, acc: 0, endT: 0, demo: false, auto: false, noteT: 0, flash: 0, zap: 0, drop: null, jumper: null, warned: {}, newBest: false });
    bg.held = { upBtn: false, upCv: false, ventBtn: false, ventCv: false }; bg.keys = { up: false, vent: false }; bg.input = { up: false, vent: false };
    parts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || bg.stage === 'fly' || !M.LEVELS[i]) return;
    ac(); bg.lv = i; bg.tries = 1; bg.fails = 0; bg.showRec = null; resetFlight(); pop(560, 0.1); renderPanel();
  }
  function startFlight(demo = false) {
    if (bg.stage === 'fly') return;
    ac(); if (bg.stage !== 'ready') resetFlight();
    bg.demo = !!demo; bg.stage = 'fly'; bg.showRec = null; bg.fresh = null;
    tone('sine', 300, 700, 0.35, 0.1); burst('lowpass', 600, 200, 0.6, 0.12);
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (bg.stage === 'fly') return; bg.tries++; resetFlight(); startFlight(); }
  function demo() { if (bg.stage === 'fly') return; resetFlight(); startFlight(true); }
  function note(k, secs = 4) { bg.note = k; bg.noteT = secs; }
  function shoot() {
    if (bg.stage !== 'fly') return;
    ac(); const lv = lvNow(), r = M.shoot(bg.s, lv);
    if (r.hit === 'wait' || r.hit === 'shaky') { note(r.hit, 2.4); tone('sine', 420, 300, 0.15, 0.08); updateBal(true); return; }
    if (r.hit === 'nofilm') { note('nofilm', 2.4); tone('square', 160, 120, 0.15, 0.08); updateBal(true); return; }
    bg.s = r.s;
    if (r.hit === 'jump') { bg.jumper = { y: Y(bg.s.alt), vy: 0, t: 0, boom: false }; tone('sine', 500, 900, 0.3, 0.12); finish('ok'); return; }
    shutter(); bg.flash = 1;
    if (r.hit === 'air') { note('air', 3); updateBal(true); return; }
    ding(); note(r.hit, 6);
    floatText(`📸 ${L(SHOT[r.hit].name)}`, BX + 40, Y(bg.s.alt) - 90);
    for (let i = 0; i < 16; i++) puff(BX + rnd(-10, 10), Y(bg.s.alt) - 10, rnd(-120, 120), rnd(-160, 20), 'spark', rnd(1.5, 3), rnd(0.4, 0.8));
    const end = M.checkEnd(bg.s, lv); if (end) finish(end);
    renderPanel();
  }
  function finish(r) {
    const lv = lvNow(), s = bg.s;
    if (r === 'missed' && lv.jump) r = 'nojump';
    bg.result = r; bg.endT = 0; stopRoar();
    bg.held = { upBtn: false, upCv: false, ventBtn: false, ventCv: false }; bg.keys = { up: false, vent: false };
    bg.fresh = null;
    const by = Y(s.alt);
    if (r === 'ok') {
      bg.stage = 'win'; bg.stars = M.stars(s, lv);
      confetti(BX, by - 60); ding(); setTimeout(() => ding(), 260); setTimeout(() => pop(1320, 0.1), 520);
      if (!bg.demo) {
        if ((best[bg.lv] || 0) < bg.stars) { bg.newBest = true; best[bg.lv] = bg.stars; save('kidsci-atmos-stars', best); }
        unlock(LEVEL_REC[lv.id]);
      }
    } else {
      bg.stage = 'fail'; bg.fails++;
      if (!bg.demo) { hints[bg.lv] = true; unlock('sonde'); }
      const R = balloonR(s, lv);
      if (r === 'pop') {
        boom(0.45); burst('highpass', 4000, 1200, 0.12, 0.5);
        for (let i = 0; i < (reduce ? 10 : 26); i++) { const a = rnd(6.28), v = rnd(60, 220); puff(BX, by - 24 - R, Math.cos(a) * v, Math.sin(a) * v - 40, 'shred', rnd(4, 9), rnd(1.2, 2.2), lv.id === 'stratos' ? '#e8eef6' : '#ff7a4a'); }
        bg.drop = { y: by, vy: 0, chute: true, spin: 0 }; if (!reduce) shake = 0.35;
      } else if (r === 'storm') {
        bg.zap = 1; boom(0.8); for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(40, 200); puff(BX, by - 30, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3.5), rnd(0.4, 1), '255,250,170'); }
        bg.drop = { y: by, vy: 30, chute: false, spin: 5 }; if (!reduce) shake = 0.6;
      } else if (r === 'plane') {
        tone('square', 330, 330, 0.45, 0.12); tone('square', 262, 262, 0.5, 0.1, 0.05); burst('lowpass', 1200, 200, 1.2, 0.35);
        bg.drop = { y: by, vy: 20, chute: false, spin: 4 }; if (!reduce) shake = 0.4;
      } else if (r === 'ground') {
        boom(0.3); for (let i = 0; i < 24; i++) puff(BX + rnd(-20, 20), -2, rnd(-90, 90), rnd(-80, -10), 'gas', rnd(4, 9), rnd(0.6, 1.2));
      } else { tone('sine', 520, 260, 0.6, 0.12); }
    }
    renderPanel();
  }
  const balloonR = (s, lv) => (lv.id === 'stratos' ? 8.5 : 13) * M.size(s);
  function stepBal(dt) {
    dt *= bg.speed;   // 測試用的快轉（平常是 1）
    stepParts(dt);
    bg.noteT = Math.max(0, bg.noteT - dt); bg.flash = Math.max(0, bg.flash - dt * 2.5); bg.zap = Math.max(0, bg.zap - dt * 1.5);
    const lv = lvNow();
    if (bg.stage === 'fly') {
      const auto = bg.demo || bg.auto;
      const inp = auto ? M.autopilot(bg.s, lv) : { up: bg.held.upBtn || bg.held.upCv || bg.keys.up, vent: bg.held.ventBtn || bg.held.ventCv || bg.keys.vent };
      if (inp.up && inp.vent) inp.vent = false;
      bg.input = inp;
      bg.acc += dt;
      if (auto && inp.shoot) shoot();
      while (bg.acc >= DT && bg.stage === 'fly') {
        bg.acc -= DT;
        bg.s = M.step(bg.s, inp, DT, lv);
        const end = M.checkEnd(bg.s, lv);
        if (end) { finish(end); break; }
      }
      if (bg.stage === 'fly') {
        const s = bg.s, by = Y(s.alt), R = balloonR(s, lv);
        if (s.up && Math.random() < dt * 40) puff(BX + rnd(-6, 6), by + 12, rnd(-14, 14), rnd(20, 60), 'sand', rnd(2, 3.4), rnd(0.6, 1));
        if (s.vent && Math.random() < dt * 22) puff(BX + rnd(-4, 4), by - 24 - 2 * R, rnd(-20, 20), rnd(-40, -10), 'gas', rnd(3, 6), rnd(0.6, 1));
        bg.hissT -= dt;
        if (bg.hissT <= 0 && (s.up || s.vent)) { bg.hissT = 0.15; s.up ? burst('bandpass', 2600, 1800, 0.09, 0.05, 0, 1.5) : burst('highpass', 3600, 2600, 0.12, 0.05); }
        // 客機快來了：嗶嗶
        for (const [k, p] of lv.planes.entries()) { const dtp = p.t - s.t; if (dtp > 0 && dtp < 3 && !bg.warned[k]) { bg.warned[k] = true; tone('square', 880, 880, 0.08, 0.06); tone('square', 880, 880, 0.08, 0.06, 0.16); } }
        // 快爆了：嘰嘰的拉長聲
        const k = M.stretch(s, lv); if (k > 0.82 && Math.random() < dt * 4) tone('sine', 900 + 600 * k, 1400 + 600 * k, 0.12, 0.04);
        setRoar(s.alt < M.TROPO && lv.gust ? 0.05 : 0.02, s.alt < M.TROPO ? 260 : 140, 1);
      }
    } else if (bg.stage === 'fail' || bg.stage === 'win') {
      bg.endT += dt;
      const d = bg.drop;
      if (d) { d.vy = d.chute && bg.endT > 0.5 ? Math.min(d.vy + 200 * dt, 70) : d.vy + 260 * dt; d.y = Math.min(-4, d.y + d.vy * dt); d.spin += dt; }
      const j = bg.jumper;
      if (j) {
        j.t += dt; const fall = j.t < 3.4;
        j.vy = fall ? Math.min(j.vy + 520 * dt, 900) : Math.max(60, j.vy - 900 * dt); j.y += j.vy * dt;
        if (!j.boom && j.t > 1.3) { j.boom = true; boom(0.55); floatText(T('💥 比聲音還快！', '💥 Faster than sound!'), BX, j.y); }
        if (fall && Math.random() < dt * 50) puff(BX + rnd(-3, 3), j.y - 10, 0, -rnd(10, 40), 'gas', rnd(2, 4), 0.5);
        if (j.y > -8) j.y = -8;
      }
    }
    updateBal();
  }

  // ---- 畫：天空、地面、雷雨雲、客機、任務框、氣球、儀表 ----
  const SKY_DAY = [[0, [158, 214, 246]], [6, [120, 189, 240]], [12, [70, 140, 220]], [20, [36, 86, 176]], [30, [20, 40, 112]], [40, [10, 18, 66]], [55, [5, 8, 30]]];
  const SKY_NIGHT = [[0, [30, 38, 84]], [12, [18, 26, 66]], [25, [10, 15, 46]], [45, [5, 8, 28]]];
  function skyCol(km, night) {
    const tb = night ? SKY_NIGHT : SKY_DAY;
    let i = 1; while (i < tb.length - 1 && km > tb[i][0]) i++;
    const [k0, c0] = tb[i - 1], [k1, c1] = tb[i], f = clamp((km - k0) / (k1 - k0), 0, 1);
    return `rgb(${c0.map((v, j) => Math.round(mix(v, c1[j], f))).join(',')})`;
  }
  function drawPlane(x, y, k = 1, dir = 1, trail = true) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k * dir, k);
    if (trail) { const g = ctx.createLinearGradient(-170, 0, -24, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.75)'); ctx.strokeStyle = g; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-170, 2); ctx.lineTo(-24, 2); ctx.stroke(); }
    ctx.fillStyle = '#c8d3df'; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-16, 15); ctx.lineTo(-7, 15); ctx.lineTo(8, 0); ctx.fill();
    ctx.fillStyle = '#f7fafc'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 5.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#e2533f'; ctx.beginPath(); ctx.moveTo(-24, -2); ctx.lineTo(-31, -14); ctx.lineTo(-22, -14); ctx.lineTo(-14, -3); ctx.fill();
    ctx.fillStyle = '#4a86c8'; for (let i = 0; i < 5; i++) ctx.fillRect(-8 + i * 5.5, -2.5, 3, 2.4);
    if (lvNow().night) { ctx.fillStyle = `rgba(255,60,60,${0.5 + 0.5 * Math.sin(time * 9)})`; ctx.beginPath(); ctx.arc(-30, -14, 2.4, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawStorm(st, i) {
    const x0 = X(st.t0), x1 = X(st.t1), top = Y(st.top), base = Y(1.2), w = x1 - x0, cx = (x0 + x1) / 2;
    if (x1 < wx(0) - 80 || x0 > wx(cw) + 80) return;
    // 雨
    ctx.strokeStyle = 'rgba(190,225,255,.45)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (let k = 0; k < 30; k++) { const rx = x0 + 10 + prand(k + i * 40) * (w - 20), f = (time * 1.6 + prand(k + 40)) % 1, ry = mix(base + 6, 0, f); ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 12); ctx.stroke(); }
    const g = ctx.createLinearGradient(0, top, 0, base);
    g.addColorStop(0, '#e4ebf4'); g.addColorStop(0.35, '#9aa6ba'); g.addColorStop(1, '#343d50');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(cx, top + 16, w * 0.62, 22, 0, 0, 7); ctx.fill();                       // 砧狀的雲頂
    for (let k = 0; k <= 8; k++) { const u = k / 8; ctx.beginPath(); ctx.ellipse(cx + Math.sin(k * 1.9 + i) * w * 0.12, mix(base - 20, top + 40, u), w * (0.42 - 0.1 * u) + 8 * Math.sin(k * 2.3), 42, 0, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(cx, base, w * 0.48, 22, 0, 0, 7); ctx.fill();
    // 閃電
    const fl = (Math.sin(time * 3.1 + i * 2) > 0.93) || bg.zap > 0.5;
    if (fl) {
      ctx.fillStyle = 'rgba(255,255,225,.28)'; ctx.beginPath(); ctx.ellipse(cx, mix(base, top, 0.5), w * 0.4, (base - top) * 0.4, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff59a'; ctx.lineWidth = 3.5; ctx.lineJoin = 'round';
      ctx.beginPath(); let yy = mix(base, top, 0.6), xx = cx; ctx.moveTo(xx, yy); while (yy < base + 30) { xx += rnd(-18, 18); yy += rnd(18, 34); ctx.lineTo(xx, yy); } ctx.stroke();
    }
    label(T('⚡ 雷雨雲', '⚡ Thunderstorm'), cx, Math.max(top - 14, wy(88)), { size: 13, color: '#fff0a8' });
  }
  function drawEverest() {
    const x = X(16.8), base = 0, peak = Y(8.85);
    if (x < wx(0) - 260 || x > wx(cw) + 260) return;
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#7d88a6'; ctx.beginPath(); ctx.moveTo(x - 260, base); ctx.lineTo(x - 70, peak + 90); ctx.lineTo(x, peak); ctx.lineTo(x + 50, peak + 60); ctx.lineTo(x + 250, base); ctx.fill();
    ctx.fillStyle = '#f1f5fb'; ctx.beginPath(); ctx.moveTo(x - 50, peak + 64); ctx.lineTo(x, peak); ctx.lineTo(x + 40, peak + 48); ctx.lineTo(x + 14, peak + 40); ctx.lineTo(x - 6, peak + 62); ctx.fill();
    ctx.globalAlpha = 1;
    label(T('聖母峰（遠遠的）', 'Mount Everest (far away)'), x + 70, peak + 30, { size: 12, color: '#f3f6ff' });
  }
  function drawOzone() {
    const y0 = Y(15), y1 = Y(35);
    if (y0 < wy(0) - 20 || y1 > wy(ch) + 20) return;
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, 'rgba(120,255,220,0)'); g.addColorStop(0.28, 'rgba(120,255,220,.2)'); g.addColorStop(0.5, 'rgba(120,255,220,.22)'); g.addColorStop(1, 'rgba(120,255,220,0)');
    ctx.fillStyle = g; ctx.fillRect(-3000, y1, 6000, y0 - y1);
    // 紫外線：一小段一小段從上面射下來，在臭氧層裡被吸收
    ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const x = -260 + i * 130 + 30 * prand(i + 3), stop = Y(20 + 4 * prand(i + 9)), top = Y(40), span = stop - top;
      for (let k = 0; k < 3; k++) {
        const f = ((time * 0.35 + k / 3 + prand(i)) % 1), y = top + f * span, a = 0.75 * Math.sin(f * Math.PI);
        ctx.strokeStyle = `rgba(214,130,255,${a})`; ctx.beginPath();
        for (let d = 0; d <= 40; d += 4) ctx.lineTo(x + 5 * Math.sin((y + d) * 0.25), y + d);
        ctx.stroke();
      }
      ctx.fillStyle = `rgba(214,130,255,${0.25 + 0.25 * Math.sin(time * 5 + i)})`; ctx.beginPath(); ctx.arc(x, stop + 40, 4, 0, 7); ctx.fill();
    }
    if (Y(30) > wy(0) && Y(30) < wy(ch)) label(T('☀️ 紫外線被臭氧吸收', '☀️ Ozone soaks up ultraviolet'), wx(cw * 0.66), Y(30), { size: 12, color: '#ecc6ff' });
    for (let i = 0; i < 18; i++) {
      const x = ((prand(i + 20) * 900 - (time * VX * 0.6) % 900 + 900) % 900) - 450, y = Y(18 + prand(i + 60) * 10) + 5 * Math.cos(time * 0.8 + i * 2), a = prand(i) * 6.28 + time * 0.3;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = 'rgba(205,255,240,.55)';
      for (const [dx, dy] of [[-4, 1.6], [0, -2], [4, 1.6]]) { ctx.beginPath(); ctx.arc(dx, dy, 2.6, 0, 7); ctx.fill(); }
      ctx.restore();
    }
  }
  function drawGround(lv) {
    const y0 = 0; if (y0 < wy(0) - 40) return;
    const off = (bg.s.t * VX * 0.5) % 600;
    ctx.fillStyle = lv.night ? '#2c3d52' : '#8fc4a4'; ctx.beginPath(); ctx.moveTo(-1200, 400); for (let x = -1200; x <= 1200; x += 40) ctx.lineTo(x, -22 - 16 * Math.sin((x + off) * 0.008 + 1) - 9 * Math.sin((x + off) * 0.021)); ctx.lineTo(1200, 400); ctx.fill();
    const off2 = (bg.s.t * VX) % 400;
    ctx.fillStyle = lv.night ? '#1f3142' : '#5fb469'; ctx.beginPath(); ctx.moveTo(-1200, 400); for (let x = -1200; x <= 1200; x += 30) ctx.lineTo(x, 4 - 6 * Math.sin((x + off2) * 0.014 + 2)); ctx.lineTo(1200, 400); ctx.fill();
    ctx.fillStyle = lv.night ? '#18283a' : '#4b9a57'; ctx.fillRect(-1200, 30, 2400, 400);
    for (let k = -3; k < 4; k++) {
      const x = k * 200 - off2 + 100;
      if (lv.night) { for (let j = 0; j < 6; j++) { ctx.fillStyle = `rgba(255,214,120,${0.5 + 0.5 * Math.sin(time * 2 + j + k)})`; ctx.fillRect(x + j * 9 - 20, 8 + (j % 2) * 4, 3, 3); } }
      else { house(x, 8, 22, '#f6ead2', k % 2 ? '#d5553f' : '#3f7fc4', '#7ec8ea'); tree(x + 30, 8, 1); tree(x - 34, 8, 0.8); }
    }
    // 出發的地方：氣象站和揮手的人
    const lx = X(0) - 40;
    if (lx > wx(0) - 80) {
      ctx.fillStyle = '#e8e2d4'; ctx.fillRect(lx - 30, -26, 40, 26); ctx.fillStyle = '#3f7fc4'; ctx.fillRect(lx - 30, -30, 40, 6);
      ctx.fillStyle = '#c9cfd8'; ctx.fillRect(lx - 14, -50, 3, 24); ctx.beginPath(); ctx.arc(lx - 12.5, -52, 5, 0, 7); ctx.fill();
      ctx.strokeStyle = '#2b3d55'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      const wave = Math.sin(time * 6) * 4;
      ctx.beginPath(); ctx.moveTo(lx + 24, -9); ctx.lineTo(lx + 24, 0); ctx.moveTo(lx + 24, -7); ctx.lineTo(lx + 30, -16 + wave); ctx.stroke();
      ctx.fillStyle = '#ffd9b0'; ctx.beginPath(); ctx.arc(lx + 24, -14, 4.4, 0, 7); ctx.fill();
    }
  }
  function drawBalloon(s, lv, x, y, opt = {}) {
    const R = balloonR(s, lv), k = M.stretch(s, lv), big = lv.id === 'stratos';
    const wob = !reduce && k > 0.8 ? 1 + 0.04 * Math.sin(time * 30) : 1, sway = reduce ? 0 : Math.sin(time * 1.6) * 2.5;
    const by = y - 26 - R;
    if (!opt.noBalloon) {
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x - 6, y - 8); ctx.lineTo(x + sway - R * 0.25, by + R * 0.9); ctx.moveTo(x + 6, y - 8); ctx.lineTo(x + sway + R * 0.25, by + R * 0.9); ctx.stroke();
      ctx.save(); ctx.translate(x + sway, by); ctx.scale(wob, 1 / wob);
      if (big) {
        // 超薄的塑膠氣球：一開始只有上面鼓起來，越高越圓
        const f = clamp((M.size(s) - 1) / (lv.burst - 1), 0, 1), w = R * (0.55 + 0.4 * f);
        const g = ctx.createRadialGradient(-w * 0.3, -R * 0.4, R * 0.1, 0, 0, R * 1.2);
        g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.6, `rgba(220,232,246,${0.85 - 0.2 * k})`); g.addColorStop(1, 'rgba(160,180,210,.8)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, R); ctx.bezierCurveTo(w * 0.3, R * 0.5, w * 1.1, -R * 0.1, w * 0.9, -R * 0.6); ctx.bezierCurveTo(w * 0.6, -R * 1.1, -w * 0.6, -R * 1.1, -w * 0.9, -R * 0.6); ctx.bezierCurveTo(-w * 1.1, -R * 0.1, -w * 0.3, R * 0.5, 0, R); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1; for (const d of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(0, R); ctx.quadraticCurveTo(d * w * 1.6, -R * 0.2, d * w * 0.6, -R * 0.95); ctx.stroke(); }
      } else {
        const g = ctx.createRadialGradient(-R * 0.35, -R * 0.35, R * 0.1, 0, 0, R);
        g.addColorStop(0, '#ffe3c4'); g.addColorStop(0.35, k > 0.75 ? '#ff9a7a' : '#ff7a4a'); g.addColorStop(1, k > 0.75 ? '#e0563c' : '#d93c2c');
        ctx.globalAlpha = 1 - 0.25 * k;   // 撐得越大，膜越薄
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, R * 0.92, R, 0, 0, 7); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#d93c2c'; ctx.beginPath(); ctx.moveTo(-4, R - 1); ctx.lineTo(4, R - 1); ctx.lineTo(0, R + 6); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(-R * 0.3, -R * 0.35, R * 0.18, R * 0.32, -0.5, 0, 7); ctx.stroke();
      }
      ctx.restore();
      if (k > 0.75 && !opt.ghost) { ctx.strokeStyle = `rgba(255,80,70,${0.4 + 0.5 * Math.abs(Math.sin(time * 8))})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + sway, by, R * 1.12 + 4, 0, 7); ctx.stroke(); }
    }
    // 吊籃：探空儀或跳傘吊艙
    if (big) {
      ctx.fillStyle = '#c9d2de'; ctx.beginPath(); ctx.arc(x, y - 1, 11, 0, 7); ctx.fill(); ctx.fillStyle = '#8b97a8'; ctx.fillRect(x - 13, y + 6, 26, 5);
      ctx.fillStyle = '#2b3d55'; ctx.beginPath(); ctx.roundRect(x - 5, y - 8, 10, 12, 3); ctx.fill(); ctx.fillStyle = '#8fd8f5'; ctx.beginPath(); ctx.roundRect(x - 3.5, y - 6.5, 7, 7, 2); ctx.fill();
    } else {
      ctx.fillStyle = '#f4c26f'; ctx.beginPath(); ctx.roundRect(x - 10, y - 9, 20, 17, 4); ctx.fill();
      ctx.fillStyle = '#2b3d55'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#8fd8f5'; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill();
    }
    // 沙包（剩越少越小）
    const sf = s.sand / lv.sand;
    if (sf > 0.01) { ctx.fillStyle = '#c9a46c'; ctx.beginPath(); ctx.roundRect(x - 7 * sf - 3, y + 10, 14 * sf + 6, 6 + 6 * sf, 3); ctx.fill(); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1; ctx.stroke(); }
  }
  function drawShots(lv) {
    const s = bg.s;
    for (const sh of lv.shots) {
      if (s.got.includes(sh.id)) continue;
      const x0 = X(sh.t0), x1 = X(sh.t1), y0 = Y(sh.hi), y1 = Y(sh.lo);
      if (x1 < wx(0) - 20 || x0 > wx(cw) + 20) continue;
      const inside = bg.stage === 'fly' && M.inShot(s, sh);
      const ok = inside && M.aim(s, lv) === sh.id;
      ctx.fillStyle = ok ? 'rgba(90,230,140,.22)' : inside ? 'rgba(255,214,90,.14)' : sh.main ? 'rgba(255,214,90,.08)' : 'rgba(255,255,255,.05)';
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      ctx.setLineDash([8, 6]); ctx.lineDashOffset = -time * 14; ctx.strokeStyle = ok ? '#6dff9c' : sh.main ? '#ffd75a' : 'rgba(255,255,255,.75)'; ctx.lineWidth = ok ? 3.4 : sh.main ? 2.6 : 2;
      ctx.strokeRect(x0, y0, x1 - x0, y1 - y0); ctx.setLineDash([]); ctx.lineDashOffset = 0;
      const info = SHOT[sh.id], tx = clamp((x0 + x1) / 2, Math.min(x1 - 50, wx(0) + 70), Math.max(x0 + 50, wx(cw) - 70));
      label(`${sh.main ? '★ ' : ''}${info.ico} ${sh.jump ? T('跳傘區 38–40 公里', 'Jump zone 38–40 km') : L(info.name)}`, tx, Math.max(y0 - 12, wy(88)), { size: 13, color: sh.main ? '#ffe08a' : '#ffffff' });
      // 框裡面的東西
      if (sh.id === 'cloud') cloud((x0 + x1) / 2, Y(3), 90, 1.1);
      if (sh.id === 'jet') drawPlane(mix(x0, x1, 0.25 + 0.5 * ((time * 0.15) % 1)), Y(10.5), 0.9, 1);
    }
  }
  function drawPlanes(lv) {
    const s = bg.s;
    for (const p of lv.planes) {
      const dtp = p.t - s.t, x = BX + dtp * VX * 2.4, y = Y(p.alt);
      if (dtp > 0 && dtp < 5) {
        // 危險航道：紅色的帶子，越近越紅
        const a = 0.1 + 0.25 * (1 - dtp / 5);
        ctx.fillStyle = `rgba(255,80,70,${a})`; ctx.fillRect(-3000, Y(p.alt + M.PLANE_DY), 6000, M.PLANE_DY * 2 * BKY);
        if (x > wx(cw) - 30) { const bl = Math.sin(time * 10) > 0; screen(); ctx.font = "800 18px system-ui, -apple-system, 'PingFang TC', sans-serif"; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = bl ? '#ff6b5a' : '#ffd0c8'; ctx.fillText('⚠✈️', cw - 8, sy(y)); world(); }
      }
      if (x > wx(0) - 260 && x < wx(cw) + 60) drawPlane(x, y, 1.3, -1, true);
    }
  }
  function drawRoute(lv) {
    const t = bg.s.t;
    ctx.setLineDash([6, 7]); ctx.strokeStyle = 'rgba(255,150,60,.85)'; ctx.lineWidth = 2.6; ctx.beginPath();
    for (let te = Math.max(0, t - 3); te <= Math.min(lv.len, t + 9); te += 0.2) { const x = X(te), y = Y(M.routeAt(lv, te)); te === Math.max(0, t - 3) ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.stroke(); ctx.setLineDash([]);
    const te = Math.min(lv.len, t + 4); label(T('隊長的路線', "Captain's route"), X(te), clamp(Y(M.routeAt(lv, te)) - 14, wy(88), wy(ch - 50)), { size: 12, color: '#ffc58a' });
  }
  function drawBal() {
    const lv = lvNow(), s = bg.s;
    const kmTop = -wy(0) / BKY, kmBot = -wy(ch) / BKY;
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, skyCol(mix(kmTop, kmBot, i / 6), lv.night));
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    const starA = lv.night ? 1 : clamp((kmTop - 22) / 14, 0, 1);
    if (starA > 0) for (const st of STARS) { ctx.globalAlpha = starA * (0.45 + 0.55 * Math.abs(Math.sin(time * 1.4 + st.w))); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(((st.x + 450 - s.t * 3) % 900 + 900) % 900 / 900 * cw, st.u * ch * 0.8, st.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    // 極光、流星（都在很高很高的地方，所以畫在畫面最上面）
    if (lv.night && kmTop > 8) {
      const aa = clamp((s.t - 24) / 4, 0, 1) * clamp((kmTop - 10) / 8, 0, 1);
      if (aa > 0) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let x = 0; x <= cw; x += 5) { const wob = Math.sin(x * 0.013 + time * 0.5) + 0.5 * Math.sin(x * 0.031 - time * 0.8), hgt = ch * (0.18 + 0.06 * Math.sin(x * 0.02 + time * 0.7)); const gg = ctx.createLinearGradient(0, ch * 0.04 + 10 * wob, 0, ch * 0.04 + 10 * wob + hgt); gg.addColorStop(0, 'rgba(255,70,130,0)'); gg.addColorStop(0.3, `rgba(80,255,160,${0.16 * aa})`); gg.addColorStop(1, 'rgba(60,230,170,0)'); ctx.fillStyle = gg; ctx.fillRect(x, ch * 0.04 + 10 * wob, 6, hgt); }
        ctx.restore();
      }
      if (lv.meteors && M.meteorOn(s.t)) {
        const ph = (((s.t - 0.4) % 2.3) + 2.3) % 2.3 / 0.95, n = Math.floor((s.t - 0.4) / 2.3), x0 = cw * (0.45 + 0.4 * prand(n)), y0 = ch * (0.05 + 0.1 * prand(n + 9));
        const hx = x0 - ph * cw * 0.25, hy = y0 + ph * ch * 0.12, tg = ctx.createLinearGradient(hx, hy, hx + 90, hy - 44);
        tg.addColorStop(0, 'rgba(255,255,255,1)'); tg.addColorStop(0.3, 'rgba(255,220,140,.8)'); tg.addColorStop(1, 'rgba(255,160,90,0)');
        ctx.strokeStyle = tg; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 90, hy - 44); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,230,.9)'; ctx.beginPath(); ctx.arc(hx, hy, 3, 0, 7); ctx.fill();
      }
      hud(T('☄️ 流星在頭上很高的中氣層（約 80 公里）', '☄️ Meteors are far above, in the mesosphere (about 80 km)'), cw / 2, ch * 0.2 + 20, { size: 11.5, color: 'rgba(255,240,200,.85)' });
    }
    // 彎彎的地平線和一圈藍光
    if (kmBot > 14) {
      const a = clamp((kmBot - 14) / 10, 0, 1), R = cw * (4.5 - 3 * clamp((kmBot - 14) / 26, 0, 1)), cy = ch + R - ch * 0.1;
      ctx.globalAlpha = a;
      const eg = ctx.createRadialGradient(cw / 2, cy, R - 20, cw / 2, cy, R + 26); eg.addColorStop(0, 'rgba(80,150,255,0)'); eg.addColorStop(0.42, 'rgba(110,190,255,.95)'); eg.addColorStop(0.55, 'rgba(160,220,255,.6)'); eg.addColorStop(1, 'rgba(80,150,255,0)');
      ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(cw / 2, cy, R + 26, 0, 7); ctx.fill();
      ctx.fillStyle = lv.night ? '#0f1a2e' : '#2f5a7c'; ctx.beginPath(); ctx.arc(cw / 2, cy, R, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(cw * prand(i + 3), ch - ch * 0.06 + 6 * prand(i), 40, 6, 0, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    world();
    // 對流層裡的小雲
    for (let i = 0; i < 40; i++) {
      const te = i * 2.6 + prand(i) * 2, km = 1.5 + prand(i + 30) * 5, x = X(te * 1.0) - 0, y = Y(km);
      if (x < wx(0) - 80 || x > wx(cw) + 80 || y < wy(0) - 40 || y > wy(ch) + 40) continue;
      cloud(x, y, 50 + 40 * prand(i + 60), 1, lv.night ? 'rgba(150,165,200,.35)' : 'rgba(255,255,255,.8)');
    }
    drawOzone();
    if (lv.id === 'first') drawEverest();
    drawGround(lv);
    // 對流層頂：上面平靜、下面有天氣
    const ty = Y(M.TROPO);
    if (ty > wy(0) - 20 && ty < wy(ch) + 20) {
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.6; ctx.setLineDash([10, 9]); ctx.beginPath(); ctx.moveTo(-3000, ty); ctx.lineTo(3000, ty); ctx.stroke(); ctx.setLineDash([]);
      if (sy(ty) > 76 && sy(ty) < ch - 60) {
        label(T('⬆ ② 平流層：沒有雲，很平靜', '⬆ ② Stratosphere: no clouds, calm'), 140, ty - 13, { size: 12, color: '#e6f2ff' });
        label(T('⬇ ① 對流層：天氣、亂流', '⬇ ① Troposphere: weather, bumps'), 140, ty + 14, { size: 12, color: '#e6f2ff' });
      }
    }
    if (lv.gust) { ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 2; for (let i = 0; i < 10; i++) { const x = ((i * 137 - time * 60) % 700 + 700) % 700 - 350, y = Y(2 + (i * 1.1) % 9), up = Math.sin(time * 1.9 + i) * 10; ctx.beginPath(); ctx.moveTo(x, y + up); ctx.quadraticCurveTo(x + 15, y - up, x + 30, y + up); ctx.stroke(); } }
    lv.storms.forEach(drawStorm);
    if ((hints[bg.lv] || bg.demo) && bg.stage !== 'win') drawRoute(lv);
    drawShots(lv);
    drawPlanes(lv);
    // 終點
    const fx = X(lv.len); if (fx < wx(cw) + 20 && !lv.jump) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(fx, wy(0)); ctx.lineTo(fx, wy(ch)); ctx.stroke(); ctx.setLineDash([]); label('🏁', fx, Y(s.alt) - 40, { size: 22 }); }
    // 氣球
    const by = Y(s.alt);
    if (bg.drop) {
      const d = bg.drop;
      ctx.save(); ctx.translate(BX, d.y); ctx.rotate(d.chute ? Math.sin(time * 2) * 0.12 : d.spin * 3);
      if (d.chute && bg.endT > 0.5) { ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.arc(0, -44, 26, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -44, 26, Math.PI * 1.33, Math.PI * 1.66); ctx.lineTo(0, -44); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-25, -44); ctx.lineTo(-6, -8); ctx.moveTo(25, -44); ctx.lineTo(6, -8); ctx.stroke(); }
      if (bg.result !== 'pop') drawBalloon(bg.s, lv, 0, 0, { ghost: true }); else drawBalloon(bg.s, lv, 0, 0, { noBalloon: true });
      ctx.restore();
    } else if (bg.jumper) {
      drawBalloon(s, lv, BX, by, {});
      const j = bg.jumper;
      if (j.t < 3.4) { ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(BX, j.y - 8); ctx.lineTo(BX, j.y - 8 - Math.min(160, j.vy * 0.3)); ctx.stroke(); }
      if (j.boom && j.t < 2.6) { const r = (j.t - 1.3) * 160; ctx.strokeStyle = `rgba(255,255,255,${clamp(1 - (j.t - 1.3) / 1.3, 0, 1)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(BX, j.y, r, 0, 7); ctx.stroke(); }
      if (j.t >= 3.4) { ctx.fillStyle = '#ff3b3b'; ctx.beginPath(); ctx.arc(BX, j.y - 34, 22, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(BX - 3, j.y - 56, 6, 22); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(BX - 21, j.y - 34); ctx.lineTo(BX, j.y - 6); ctx.moveTo(BX + 21, j.y - 34); ctx.lineTo(BX, j.y - 6); ctx.stroke(); }
      ctx.fillStyle = '#e8eef6'; ctx.beginPath(); ctx.arc(BX, j.y - 8, 4, 0, 7); ctx.fill(); ctx.fillRect(BX - 3, j.y - 4, 6, 10);
    } else drawBalloon(s, lv, BX, by, {});
    drawParts();
    if (bg.zap > 0) { screen(); ctx.fillStyle = `rgba(255,255,220,${0.5 * bg.zap})`; ctx.fillRect(0, 0, cw, ch); world(); }
    if (bg.flash > 0) { screen(); ctx.fillStyle = `rgba(255,255,255,${0.6 * bg.flash})`; ctx.fillRect(0, 0, cw, ch); world(); }
    // 開始畫面：告訴小朋友按哪裡
    if (bg.stage === 'ready') {
      const k = 0.5 + 0.5 * Math.sin(time * 4);
      label(T('⬆ 按住氣球上面：丟沙包', '⬆ Hold above the balloon: drop sand'), BX + 150, by - 110, { size: 15, color: `rgba(255,243,214,${0.6 + 0.4 * k})` });
      label(T('⬇ 按住下面：放氦氣', '⬇ Hold below it: let out helium'), BX + 150, by - 8, { size: 14, color: 'rgba(214,236,255,.9)' });
    }
    gauges(lv);
  }
  const fmtKm = (km) => (km < 20 ? (Math.round(km * 10) / 10).toFixed(1) : String(Math.round(km)));
  const fmtT = (t) => (t === null ? '—' : `${String(Math.round(t)).replace('-', '−')}°C`);
  function gauges(lv) {
    screen();
    const s = bg.s, k = M.stretch(s, lv), sf = s.sand / lv.sand, h = clamp(ch * 0.3, 70, 170), x0 = cw < 560 ? 6 : 10, y0 = 52, w = cw < 560 ? 90 : 104;
    ctx.fillStyle = 'rgba(7,14,28,.74)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 110, 12); ctx.fill();
    const li = M.layerIndex(s.alt), lay = M.LAYERS[li];
    ctx.strokeStyle = LAYER[lay.id].col; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = "800 19px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
    ctx.fillText(`${fmtKm(s.alt)} ${T('公里', 'km')}`, x0 + w / 2, y0 + 15);
    ctx.font = "700 12px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = '#fff3d6';
    const ln = `${NUM[li]} ${L(LAYER[lay.id].name)}`; if (ctx.measureText(ln).width > w - 8) ctx.font = "700 10.5px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
    ctx.fillText(ln, x0 + w / 2, y0 + 35); ctx.font = "700 12px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
    const tc = M.tempAt(s.alt); ctx.fillStyle = tc <= -40 ? '#8fd3ff' : tc < 0 ? '#c6e8ff' : '#fff'; ctx.fillText(`${T('氣溫', 'Temp')} ${fmtT(tc)}`, x0 + w / 2, y0 + 52);
    const by = y0 + 66, bw = 22;
    // 膨脹表：快爆了變紅
    ctx.fillStyle = '#0b1626'; ctx.fillRect(x0 + 16, by, bw, h);
    ctx.fillStyle = 'rgba(255,80,70,.35)'; ctx.fillRect(x0 + 16, by, bw, h * 0.2);
    ctx.fillStyle = k > 0.8 ? '#ff6b5a' : k > 0.6 ? '#ffc34d' : '#ff9a6a'; ctx.fillRect(x0 + 16, by + h - k * h, bw, k * h);
    ctx.strokeStyle = '#ff6b5a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + 12, by + 1); ctx.lineTo(x0 + 20 + bw, by + 1); ctx.stroke();
    // 沙包
    ctx.fillStyle = '#0b1626'; ctx.fillRect(x0 + w - 16 - bw, by, bw, h);
    ctx.fillStyle = sf > 0.25 ? '#e2c482' : '#ff6b5a'; ctx.fillRect(x0 + w - 16 - bw, by + h - sf * h, bw, sf * h);
    ctx.font = "700 12px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = '#c6d3e0';
    ctx.fillText(T('膨脹', 'Swell'), x0 + 16 + bw / 2, by + h + 13); ctx.fillText(T('沙包', 'Sand'), x0 + w - 16 - bw / 2, by + h + 13);
    // 速度
    const v = s.v, slow = Math.abs(v) <= M.JUMP_V;
    ctx.font = "800 14px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
    ctx.fillStyle = lv.jump && slow ? '#7dffa6' : '#fff';
    ctx.fillText(`${v > 0.05 ? '⬆' : v < -0.05 ? '⬇' : '•'} ${Math.abs(v).toFixed(1)}`, x0 + w / 2, by + h + 33);
    // 右上：底片
    ctx.textAlign = 'right'; ctx.font = "800 16px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = s.film > 1 ? '#fff' : '#ff8f7d';
    ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(8,20,36,.85)'; ctx.strokeText(`🎞️ ×${s.film}`, cw - 12, 66); ctx.fillText(`🎞️ ×${s.film}`, cw - 12, 66);
    // 下面：路程
    const px0 = 124, px1 = cw - 16, py = ch - 34, f = clamp(s.t / lv.len, 0, 1);
    if (px1 - px0 > 80) {
      ctx.fillStyle = 'rgba(7,14,28,.6)'; ctx.beginPath(); ctx.roundRect(px0, py - 4, px1 - px0, 8, 4); ctx.fill();
      for (const sh of lv.shots) { ctx.fillStyle = s.got.includes(sh.id) ? '#6dff9c' : sh.main ? '#ffd75a' : 'rgba(255,255,255,.55)'; ctx.fillRect(mix(px0, px1, sh.t0 / lv.len), py - 3, Math.max(3, (sh.t1 - sh.t0) / lv.len * (px1 - px0)), 6); }
      for (const st of lv.storms) { ctx.fillStyle = 'rgba(255,90,70,.8)'; ctx.fillRect(mix(px0, px1, st.t0 / lv.len), py + 4, (st.t1 - st.t0) / lv.len * (px1 - px0), 3); }
      ctx.font = '16px system-ui'; ctx.textAlign = 'center'; ctx.fillText(lv.id === 'stratos' ? '🪂' : '🎈', mix(px0, px1, f), py - 12);
    }
    // 上面：關卡名
    world();
    label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${bg.lv + 1} 關：`, `Level ${bg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, wx(cw / 2), wy(18), { size: cw < 440 ? 13.5 : 15 });
    label(bg.demo ? T('👀 隊長示範中', '👀 Captain demo') : T(`第 ${bg.tries} 次飛行`, `Flight ${bg.tries}`), wx(cw / 2), wy(38), { size: 12.5, color: '#ffd9a8' });
  }

  // ---------- 流星終結者 ----------
  const KY = 4.33, yKm = (km) => -km * KY;                   // 這一頁照比例：每公里 4.33 格
  const PATH = { x0: 196, y0: yKm(M.SKY_TOP), x1: -150, y1: 0 };
  const pathX = (y) => mix(PATH.x0, PATH.x1, (y - PATH.y0) / (PATH.y1 - PATH.y0));
  const PLEN = Math.hypot(PATH.x1 - PATH.x0, PATH.y1 - PATH.y0), DX = (PATH.x1 - PATH.x0) / PLEN, DY = (PATH.y1 - PATH.y0) / PLEN;
  let sparks = [];
  function spark(x, y, n, speed, col, life = 0.8) { if (reduce) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = rnd(6.283), v = rnd(0.3, 1) * speed; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, col, r: rnd(1.5, 3.6) }); } }
  function pickRock(id) { if (met.stage !== 'pick' || !ROCK[id] || id === 'moon') return; ac(); met.rock = id; pop(440 + M.ROCKS.findIndex((r) => r.id === id) * 60, 0.1); renderPanel(); revealLaunch(); }
  // 手機：按鈕在畫面下面時，選完就捲到看得見的地方
  function revealLaunch() { const b = $('#launch'); if (!b || b.disabled) return; const r = b.getBoundingClientRect(); if (r.bottom > innerHeight - 8 || r.top < 0) b.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'end' }); }
  function pickGuess(g) { if (met.stage !== 'pick' || !GUESS[g]) return; ac(); met.guess = g; pop(620, 0.1); renderPanel(); revealLaunch(); }
  function toggleAir() {
    if (met.stage === 'fly') return;
    ac(); met.air = !met.air; met.stage = 'pick'; met.last = null; freshTest = null;
    met.air ? tone('sine', 300, 700, 0.5, 0.12) : tone('sine', 700, 200, 0.6, 0.12);
    floatText(met.air ? T('穿回空氣衣', 'Coat back on') : T('脫掉空氣衣！', 'Coat off!'), 0, -300);
    renderPanel();
  }
  const canLaunch = () => met.stage === 'pick' && !!met.rock && (!met.air || !!met.guess);
  function launch() {
    if (!canLaunch()) return;
    ac(); met.stage = 'fly'; met.last = null; freshTest = null; met.shock = null; met.smoke = null; met.flash = null;
    met.r = { id: met.rock, air: met.air, y: PATH.y0 - 24, ended: false, after: 0, frags: [], hit: false };
    tone('sine', 900, 500, 0.3, 0.1);
    renderPanel();
  }
  function again() { if (met.stage !== 'result') return; met.stage = 'pick'; met.last = null; met.guess = null; freshTest = null; renderPanel(); }
  function metFinish() {
    const r = met.r, right = r.air ? M.guessRight(r.id, met.guess) : true, key = r.air ? r.id : 'moon';
    met.last = { id: r.id, air: r.air, guess: met.guess, right };
    if (right && !tests.includes(key)) { tests.push(key); freshTest = key; save('kidsci-atmos-rocks', tests); }
    if (right) ding(); else { tone('square', 200, 120, 0.25, 0.14); if (!reduce) shake = 0.2; }
    if (right) floatText(r.air ? T('猜對了！', 'You got it!') : T('砸出一個坑！', 'A crater!'), 0, -330);
    if (tests.length >= M.TESTS.length && unlock('chelyabinsk')) floatText(T('拿到紀錄卡！', 'Record card!'), 0, -260);
    met.stage = 'result'; met.r = null; stopRoar(); renderPanel();
  }
  function stepMet(dt) {
    met.airK += ((met.air ? 1 : 0) - met.airK) * Math.min(1, dt * 4);
    met.win = Math.max(0, met.win - dt);
    for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 40 * dt; s.life -= dt; }
    sparks = sparks.filter((s) => s.life > 0);
    if (met.shock) { met.shock.r += 210 * dt; if (!met.shock.hit && met.shock.r >= -met.shock.y) { met.shock.hit = true; met.win = 2.2; burst('highpass', 3200, 1500, 0.25, 0.2); floatText(T('砰！窗戶震破了', 'Bang! Windows shatter'), 150, -70); if (!reduce) shake = 0.35; } if (met.shock.r > 520) met.shock = null; }
    if (met.smoke) { met.smoke.a -= dt * 0.35; if (met.smoke.a <= 0) met.smoke = null; }
    if (met.flash) { met.flash.a -= dt * 1.5; if (met.flash.a <= 0) met.flash = null; }
    const r = met.r; if (!r) return;
    const def = M.rock(r.id), f = M.fall(r.id, r.air);
    if (!r.ended) {
      r.y += (r.air ? 105 : 150) * dt;
      const km = -r.y / KY, heat = M.heatAt(r.id, km, r.air);
      if (heat > 0) { setRoar(0.03 + 0.22 * heat * (0.3 + def.power), 240 + 500 * heat, 0.2); if (Math.random() < dt * (12 + 40 * def.power)) sparks.push({ x: pathX(r.y) - DX * 6 + rnd(-3, 3), y: r.y - DY * 6, vx: -DX * 30 + rnd(-14, 14), vy: -DY * 30 + rnd(-14, 14), life: 0.5, max: 0.5, col: '255,190,90', r: rnd(1, 2.4) }); }
      if (km <= f.endKm) {
        r.ended = true; r.y = yKm(f.endKm); stopRoar();
        const x = pathX(r.y), y = r.y;
        if (!r.air) {   // 沒有空氣：原封不動撞上地面
          met.craters.push({ x: x + rnd(-46, 46), r: 5 + def.r * 1.9 }); if (met.craters.length > 7) met.craters.shift();
          boom(0.22 + def.power * 0.78); spark(x, -4, 14 + def.r * 2, 60 + def.r * 9, '200,200,205', 1.1); met.flash = { x, y: -2, a: 0.9, R: 18 + def.r * 5 }; if (!reduce) shake = 0.2 + def.power * 0.6; r.after = 1.5;
        } else if (r.id === 'sand') { burst('highpass', 4200, 2200, 0.18, 0.07); spark(x, y, 6, 26, '255,235,170', 0.5); r.after = 1; }
        else if (r.id === 'pebble') { burst('highpass', 3000, 1200, 0.25, 0.14); pop(900, 0.08); spark(x, y, 14, 46, '255,220,140', 0.7); met.flash = { x, y, a: 0.8, R: 26 }; r.after = 1.1; }
        else if (r.id === 'car') { boom(0.5); spark(x, y, 34, 90, '255,190,100', 1.1); met.flash = { x, y, a: 1, R: 70 }; met.smoke = { y0: yKm(M.GLOW_KM), y1: y, a: 1 }; if (!reduce) shake = 0.3; r.after = 1.9; }
        else {
          boom(1); spark(x, y, 60, 130, '255,200,120', 1.4); met.flash = { x, y, a: 1, R: 130 }; met.smoke = { y0: yKm(M.GLOW_KM), y1: y, a: 1 }; met.shock = { x, y, r: 6, hit: false }; if (!reduce) shake = 0.7;
          for (let i = 0; i < 6; i++) r.frags.push({ x, y, vx: DX * 46 + rnd(-26, 26), vy: DY * 70 + rnd(-10, 20), on: true });
          r.after = 1.2;
        }
        met.flags[r.air ? r.id : 'moon'] = f.endKm;
      }
    } else {
      let flying = false;
      for (const p of r.frags) { if (!p.on) continue; p.vy += 60 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y >= -3) { p.on = false; met.stones.push({ x: p.x, r: rnd(2.6, 4.4) }); if (met.stones.length > 18) met.stones.shift(); pop(180, 0.12); spark(p.x, -3, 5, 30, '190,170,140', 0.6); } else flying = true; }
      if (!flying) { r.after -= dt; if (r.after <= 0) metFinish(); }
    }
  }
  function drawRock(x, y, rr, glow) {
    if (glow > 0) {
      const len = (40 + 150 * glow) * (0.6 + rr / 8), tg = ctx.createLinearGradient(x, y, x - DX * len, y - DY * len);
      tg.addColorStop(0, 'rgba(255,255,255,.95)'); tg.addColorStop(0.2, 'rgba(255,224,130,.85)'); tg.addColorStop(0.6, 'rgba(255,130,60,.45)'); tg.addColorStop(1, 'rgba(255,90,40,0)');
      ctx.strokeStyle = tg; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2.6, rr * 1.7 * (0.5 + glow)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - DX * len, y - DY * len); ctx.stroke();
      const R = (7 + rr * 2.2) * (0.8 + 1.8 * glow), hg = ctx.createRadialGradient(x, y, 0, x, y, R);
      hg.addColorStop(0, 'rgba(255,255,255,1)'); hg.addColorStop(0.35, 'rgba(255,226,140,.9)'); hg.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
    }
    ctx.fillStyle = glow > 0.5 ? '#5a3a2a' : '#6b5a4e'; ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3, q = rr * (0.82 + 0.26 * prand(i + 7)); ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    ctx.fill();
    if (rr > 5) { ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.arc(x + rr * 0.25, y + rr * 0.2, rr * 0.28, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x - rr * 0.35, y - rr * 0.2, rr * 0.18, 0, 7); ctx.fill(); }
  }
  function drawMet() {
    const k = met.airK;   // 1＝穿著空氣衣，0＝脫掉了
    screen(); ctx.fillStyle = '#04050d'; ctx.fillRect(0, 0, cw, ch);
    world();
    if (k > 0.01) {
      ctx.globalAlpha = k; const g = ctx.createLinearGradient(0, 40, 0, yKm(130));
      for (const [km, c] of [[-9, '#c4e8f8'], [0, '#a9dcf6'], [12, '#69b0ea'], [50, '#2a57a8'], [85, '#131f58'], [130, '#070b22']]) g.addColorStop((km + 9) / 139, c);
      ctx.fillStyle = g; ctx.fillRect(-3000, -3000, 6000, 3100); ctx.globalAlpha = 1;
    }
    for (const s of STARS) { const y = -s.u * 566, a = (1 - k + k * clamp((-y - 300) / 200, 0, 1)) * (0.55 + 0.45 * Math.sin(time * 1.5 + s.w)); if (a < 0.02) continue; ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(s.x, y, s.r, 0, 7); ctx.fill(); }
    // 各層的邊界和名字
    for (const l of M.LAYERS.slice(0, 4)) {
      const yb = yKm(l.bottom), yt = yKm(Math.min(l.top, M.SKY_TOP));
      if (l.top < M.SKY_TOP) { ctx.strokeStyle = `rgba(255,255,255,${0.15 + 0.4 * k})`; ctx.lineWidth = 1.4; ctx.setLineDash([9, 9]); ctx.beginPath(); ctx.moveTo(-3000, yt); ctx.lineTo(3000, yt); ctx.stroke(); ctx.setLineDash([]); }
      hud(`${L(LAYER[l.id].name)}　${l.id === 'thermo' ? T('85 公里以上', 'above 85 km') : L(LAYER[l.id].range)}`, 12, sy((yb + yt) / 2), { size: 12.5, align: 'left', color: k > 0.5 ? '#fff3d6' : 'rgba(255,243,214,.4)' });
    }
    if (k < 0.5) label(T('空氣衣脫掉了（像月球一樣）', 'Coat of air removed (like the Moon)'), 0, -412, { size: 15, color: '#ffe08a' });
    ctx.globalAlpha = k; for (const [x, km, w] of [[-250, 5, 44], [10, 7, 54], [230, 4, 40]]) cloud(((x + time * 5 + 380) % 760) - 380, yKm(km), w, 0.9); ctx.globalAlpha = 1;
    // 以前丟過的石頭在哪裡結束
    for (const id of Object.keys(met.flags)) {
      if (id === 'moon' || k < 0.5) continue; const y = yKm(met.flags[id]);
      ctx.strokeStyle = 'rgba(255,224,138,.85)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(pathX(y) + 10, y); ctx.lineTo(pathX(y) + 30, y); ctx.stroke();
      ctx.fillStyle = '#ffd75a'; ctx.beginPath(); ctx.arc(pathX(y), y, 3.5, 0, 7); ctx.fill();
      label(T(`${ROCK[id].short[0]}：約 ${met.flags[id]} 公里`, `${ROCK[id].short[1]}: about ${met.flags[id]} km`), pathX(y) + 36, y, { size: 12, align: 'left', color: '#ffe08a' });
    }
    // 地面和小鎮
    const grey = 1 - k, col = (a, b) => `rgb(${a.map((v, i) => Math.round(mix(b[i], v, k))).join(',')})`;
    ctx.fillStyle = col([95, 180, 105], [120, 120, 126]); ctx.beginPath(); ctx.moveTo(-3000, 700); for (let x = -3000; x <= 3000; x += 30) ctx.lineTo(x, 1 - 3 * Math.sin(x * 0.02 + 2)); ctx.lineTo(3000, 700); ctx.fill();
    ctx.fillStyle = col([75, 154, 87], [96, 96, 102]); ctx.fillRect(-3000, 22, 6000, 700);
    for (const c of met.craters) { ctx.fillStyle = 'rgba(40,40,46,.75)'; ctx.beginPath(); ctx.ellipse(c.x, 7, c.r, c.r * 0.3, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(215,215,220,.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(c.x, 7, c.r, c.r * 0.3, 0, Math.PI, 6.283); ctx.stroke(); }
    const broke = met.win > 0, winc = broke && Math.floor(met.win * 8) % 2 ? '#ffffff' : broke ? '#3a4658' : grey > 0.5 ? '#ffe9a0' : '#7ec8ea';
    house(74, 3, 26, '#f6ead2', '#d5553f', winc); house(118, 4, 20, '#fff4e0', '#3f7fc4', winc); house(170, 3, 28, '#f6ead2', '#e08a3c', winc); house(222, 4, 20, '#fff4e0', '#7a62c4', winc);
    tree(46, 4, 1, col([47, 125, 70], [110, 110, 114])); tree(146, 4, 0.9, col([58, 143, 82], [118, 118, 122])); tree(252, 4, 1.1, col([47, 125, 70], [110, 110, 114])); tree(-262, 4, 1.1, col([58, 143, 82], [118, 118, 122]));
    // 抬頭看的小朋友（沒有空氣的時候戴上頭盔）
    ctx.strokeStyle = '#2b3d55'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(14, -9); ctx.lineTo(14, 0); ctx.moveTo(14, 0); ctx.lineTo(10, 7); ctx.moveTo(14, 0); ctx.lineTo(18, 7); ctx.moveTo(14, -7); ctx.lineTo(8, -14 - 2 * Math.sin(time * 4)); ctx.moveTo(14, -7); ctx.lineTo(20, -3); ctx.stroke();
    ctx.fillStyle = '#ffd9b0'; ctx.beginPath(); ctx.arc(14, -14, 4.6, 0, 7); ctx.fill();
    if (grey > 0.4) { ctx.strokeStyle = `rgba(255,255,255,${grey})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(14, -14, 7, 0, 7); ctx.stroke(); }
    for (const s of met.stones) { ctx.fillStyle = '#3d332d'; ctx.beginPath(); ctx.ellipse(s.x, 2, s.r, s.r * 0.7, 0, 0, 7); ctx.fill(); }
    if (met.stones.length && k > 0.5) label(T('隕石', 'Meteorites'), met.stones.reduce((t, q) => t + q.x, 0) / met.stones.length, -13, { size: 12, color: '#ffe08a' });
    // 火球留下的煙、震波
    if (met.smoke) { ctx.strokeStyle = `rgba(225,225,235,${0.3 * met.smoke.a})`; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(pathX(met.smoke.y0), met.smoke.y0); ctx.lineTo(pathX(met.smoke.y1), met.smoke.y1); ctx.stroke(); }
    if (met.flash) { const f = met.flash, R = f.R * (1.25 - 0.45 * f.a), g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, R); g.addColorStop(0, `rgba(255,255,255,${f.a})`); g.addColorStop(0.3, `rgba(255,230,150,${0.85 * f.a})`); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, R, 0, 7); ctx.fill(); }
    if (met.shock) { const a = clamp(1 - met.shock.r / 520, 0, 1); ctx.strokeStyle = `rgba(255,255,255,${0.75 * a})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(met.shock.x, met.shock.y, met.shock.r, 0, 7); ctx.stroke(); }
    // 石頭
    const r = met.r;
    if (r) {
      const def = M.rock(r.id), km = Math.max(0, -r.y / KY);
      if (!r.ended) {
        const x = pathX(r.y), heat = M.heatAt(r.id, km, r.air), left = M.rockLeft(r.id, km, r.air);
        drawRock(x, r.y, Math.max(1.4, def.r * Math.sqrt(left)), heat);
        label(lang ? `${Math.round(km)} km` : `${Math.round(km)} 公里`, x + def.r + 14, r.y - 4, { size: 13, align: 'left' });
        if (!r.air) label(T('沒有空氣，不會發光', 'No air, no glow'), x + def.r + 14, r.y + 14, { size: 11.5, align: 'left', color: '#c6d3e0' });
      }
      for (const p of r.frags) if (p.on) { ctx.fillStyle = '#3d332d'; ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fill(); }
    } else if (met.stage === 'pick') {
      // 準備丟的石頭和它的路線
      ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1.4; ctx.setLineDash([4, 9]); ctx.lineDashOffset = -time * 20; ctx.beginPath(); ctx.moveTo(PATH.x0, PATH.y0); ctx.lineTo(PATH.x1, PATH.y1); ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0;
      if (met.rock) { const def = M.rock(met.rock), y = PATH.y0 + 20 + 3 * Math.sin(time * 2); drawRock(pathX(y), y, def.r, 0); label(L(ROCK[met.rock].name), pathX(y) - def.r - 10, y, { size: 12.5, align: 'right' }); }
    }
    for (const s of sparks) { ctx.fillStyle = `rgba(${s.col},${clamp(s.life / s.max, 0, 1)})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); }
    hud(T('⬆ 太空', '⬆ Space'), 12, Math.max(20, sy(yKm(M.SKY_TOP) + 8)), { size: 12.5, align: 'left', color: '#d7dcff' });
  }

  function metTalk() {
    const all = tests.length >= M.TESTS.length, r = met.rock && ROCK[met.rock];
    if (met.stage === 'fly') return met.r?.air === false ? T('沒有空氣，石頭<b>不會發光、也不會變小</b>，直直掉下來！', 'With no air the rock <b>does not glow or shrink</b>. It just keeps falling!') : T('看！一碰到空氣就開始發亮。它衝得太快，把前面的空氣擠得又熱又亮，自己也一層一層燒掉。', 'Look! It lights up as soon as it meets the air. It is so fast that it squeezes the air ahead of it white-hot, and it burns away layer by layer.');
    if (met.stage === 'result' && met.last) {
      if (!met.last.air) return all ? T('五個實驗都完成了！有空氣衣，小石頭在半路就燒光；沒有空氣衣，連沙粒都會砸到地面。<b>謝謝你，空氣衣！</b>', 'All five tests done! With a coat of air, small rocks burn up on the way down. Without one, even a grain of sand hits the ground. <b>Thank you, coat of air!</b>') : T('<b>砰！</b>沒有空氣衣，再小的石頭都會砸到地面。把空氣衣<b>穿回去</b>，試試別顆石頭吧。', '<b>Bang!</b> With no coat of air, even the smallest rock hits the ground. Put the coat <b>back on</b> and try the other rocks.');
      if (!met.last.right) return T(`<b>猜錯了！</b>再看一次：它${ROCK[met.last.id].end[0]}。再丟一次，把答案改過來。`, `<b>Not quite!</b> Look again: ${ROCK[met.last.id].end[1].toLowerCase()}. Throw it again and change your answer.`);
      return all ? T('五個實驗都完成了！<b>石頭越大，衝得越低。</b>小石頭在中氣層就被「終結」，所以中氣層是<b>流星終結者</b>！', 'All five tests done! <b>The bigger the rock, the lower it gets.</b> Small ones are finished off in the mesosphere, which makes it the <b>meteor terminator</b>!') : T('<b>猜對了！</b>你發現了嗎？石頭越大，衝得越低。換一顆試試。', '<b>Correct!</b> Have you noticed? The bigger the rock, the lower it gets. Try another one.');
    }
    if (!met.air) return r ? T(`沒有空氣衣的地球，丟一顆<b>${r.name[0]}</b>會怎麼樣？丟丟看！`, `What happens to a <b>${r.name[1].toLowerCase()}</b> on an Earth with no coat of air? Throw it and see!`) : T('空氣衣<b>脫掉了</b>！現在的地球像月球一樣沒有空氣。選一顆最小的<b>沙粒</b>丟丟看。', 'The coat of air is <b>off</b>! Earth now has no air, just like the Moon. Pick the tiny <b>grain of sand</b> and throw it.');
    if (!r) return M.ROCKS.every((x) => tests.includes(x.id)) && !tests.includes('moon') ? T('四顆石頭都猜對了！最後一個實驗：按下面的按鈕<b>把空氣衣脫掉</b>，再丟一顆沙粒看看。', 'All four rocks solved! One last test: press the button below to <b>take the coat of air off</b>, then throw a grain of sand.') : T('太空的小石頭每天都在掉向地球。<b>選一顆石頭</b>，先猜它會怎麼樣，再把它丟向地球！', 'Little rocks from space fall toward Earth every day. <b>Pick a rock</b>, guess what will happen to it, then throw it at Earth!');
    if (!met.guess) return T(`這顆是<b>${r.name[0]}</b>（${r.size[0]}）。它衝進空氣衣以後會怎麼樣？<b>猜猜看！</b>`, `This one is a <b>${r.name[1].toLowerCase()}</b> (${r.size[1]}). What will happen when it hits the coat of air? <b>Take a guess!</b>`);
    return T('準備好了！按<b>丟向地球</b>，看看你猜得對不對。', 'Ready! Press <b>Throw at Earth</b> and see if you guessed right.');
  }
  const dot = (id) => (id === 'moon' ? '<span class="big">🌙</span>' : `<i class="rk rk-${id}"></i>`);

  // ---------- 版面 ----------
  function balTalk() {
    const lv = lvNow(), s = bg.s;
    if (bg.stage === 'ready') return L(READY[lv.id]) + (hints[bg.lv] ? T(' 橘色的<b>隊長路線</b>會幫你。', ' The orange <b>Captain’s route</b> will help you.') : '');
    if (bg.stage === 'win') {
      if (bg.demo) return T('看到了嗎？<b>丟一點沙包、放一點氦氣</b>，讓氣球照著路線走，到了框裡再拍。<b>換你試試看！</b>', 'See? <b>Drop a little sand, let out a little helium</b>, follow the route and shoot when you are in a frame. <b>Your turn!</b>');
      return L(WIN[lv.id]) + (bg.stars < 3 ? T(` 還有 ${3 - bg.stars} 張照片沒拍到，再飛一次就能拿滿三顆星！`, ` ${3 - bg.stars} photo${3 - bg.stars > 1 ? 's' : ''} still to take: fly again for all three stars!`) : '');
    }
    if (bg.stage === 'fail') return `${L(FAIL[bg.result])} ${L(FIX[bg.result])}${bg.fresh === 'sonde' ? T(' 真的探空氣球每次都會脹破，你拿到一張<b>紀錄卡</b>！', ' Real weather balloons always burst in the end. You got a <b>record card</b>!') : ''}`;
    if (bg.noteT > 0 && NOTE[bg.note]) return L(NOTE[bg.note]);
    if (bg.noteT > 0 && SHOT[bg.note]) return `📸 <b>${L(SHOT[bg.note].name)}</b>！${L(SHOT[bg.note].fact)}`;
    if (bg.demo) return T('看隊長示範：<b>丟沙包、放氦氣</b>，照著橘色路線飛，到了框裡就拍。', 'Watch the Captain: <b>drop sand, let out helium</b>, follow the orange route and shoot inside the frames.');
    const k = M.stretch(s, lv);
    if (k > 0.8) return T('<b>氣球脹得好大，快爆了！</b>按住 <b>⬇ 放氦氣</b>，別再往上！', '<b>The balloon is huge and about to burst!</b> Hold <b>⬇ Let out helium</b> and stop climbing!');
    for (const st of lv.storms) if (st.t0 - s.t > 0 && st.t0 - s.t < 5 && s.alt < st.top + 0.3) return T(`⚡ <b>雷雨雲要來了！</b>快丟沙包，爬到 ${st.top} 公里以上！`, `⚡ <b>A thunderstorm is coming!</b> Drop sand and climb above ${st.top} km!`);
    for (const p of lv.planes) if (p.t - s.t > 0 && p.t - s.t < 4 && Math.abs(s.alt - p.alt) < M.PLANE_DY + 1) return T(`✈️ <b>客機要來了！</b>它在 ${p.alt} 公里，別停在紅色的航道上！`, `✈️ <b>An airliner is coming!</b> It is at ${p.alt} km. Stay out of the red lane!`);
    const hit = M.aim(s, lv);
    if (hit !== 'air' && hit !== 'shaky' && hit !== 'wait') return hit === 'jump' ? T('<b>停穩了！按「🪂 跳！」</b>', '<b>Steady! Press “🪂 Jump!”</b>') : T('<b>就是現在！按 📸</b>', '<b>Now! Press 📸</b>');
    if (hit === 'wait') return T('對準了！<b>等流星一閃</b>就按 📸。', 'In position! <b>Wait for a meteor to flash</b>, then press 📸.');
    if (hit === 'shaky') return T('到跳傘區了！可是<b>還在往上衝</b>，按一下 ⬇ 放氦氣，讓速度變綠色。', 'You are in the jump zone, but <b>still moving</b>. Tap ⬇ to let out helium until the speed turns green.');
    if (s.sand <= 0) return T('<b>沙包用完了！</b>現在只能往下，小心別放太多氦氣。', '<b>Out of sand!</b> You can only go down now, so go easy on the helium.');
    if (s.sand < lv.sand * 0.2) return T('<b>沙包快用完了！</b>省著點用。', '<b>Almost out of sand!</b> Use it carefully.');
    if (lv.gust && s.alt < M.TROPO && s.alt > 0.5) return T('對流層裡有<b>亂流</b>，氣球被推上推下。平流層就安靜多了。', 'There is <b>bumpy air</b> in the troposphere, pushing the balloon up and down. The stratosphere is much calmer.');
    if (k > 0.55) return T('看左邊的<b>膨脹表</b>：越高，外面的氣壓越低，氣球就越脹。', 'Watch the <b>swell meter</b> on the left: the higher you go, the lower the air pressure outside, so the balloon swells.');
    return T('飛進<b>虛線框</b>，框變綠就按 <b>📸</b>。有 ★ 的是一定要拍的任務照片。', 'Fly into a <b>dashed frame</b> and press <b>📸</b> when it turns green. The one with a ★ is the mission photo you must get.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('真實事件紀錄卡', 'Real-event record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${bg.fresh === r.id ? ' fresh' : ''}${bg.showRec === r.id ? ' on' : ''}" aria-pressed="${bg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.when)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${bg.showRec ? `<p class="fact">${REC[bg.showRec].ico} ${records.includes(bg.showRec) ? `<b>${L(REC[bg.showRec].name)}</b>：${L(REC[bg.showRec].text)}` : T(`還沒拿到。${L(REC[bg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[bg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starStr = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const cap = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>`;
    if (tab === 'fly') {
      const lv = lvNow(), top = unlockedLevel(), st = bg.stage, s = bg.s;
      panel.innerHTML = `${cap}
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🎈 ${T('放氣球升空！', 'Launch the balloon!')}</button>` : ''}
        ${st === 'fly' ? `<div class="pad two">
            <button class="pm hold vent" id="vent" type="button" ${bg.demo ? 'disabled' : ''}>⬇<small>${T('放氦氣', 'Helium out')}</small></button>
            <button class="cta hold burn" id="up" type="button" ${bg.demo ? 'disabled' : ''}>⬆ ${T('按住丟沙包', 'Hold: drop sand')}</button>
          </div>
          <button class="cta grab" id="shoot" type="button" ${bg.demo ? 'disabled' : ''}></button>
          <p class="keys">${T('鍵盤：↑ 或空白鍵丟沙包、↓ 放氦氣、Enter 拍照', 'Keyboard: ↑ or Space drops sand, ↓ lets out helium, Enter shoots')}</p>` : ''}
        ${st === 'win' ? `<div class="result"><div class="head"><span class="big">${bg.demo ? '👀' : LEVEL_TEXT[lv.id].ico}</span><h3>${bg.demo ? T('隊長示範完成', 'Demo complete') : T('任務完成！', 'Mission complete!')}${bg.newBest ? `<span class="new">${T('新紀錄！', 'New best!')}</span>` : ''}<small class="stars" aria-label="${T(`${bg.stars} 顆星`, `${bg.stars} stars`)}">${starStr(bg.stars)}</small></h3></div>
            <p>${T(`拍到 ${s.got.length} / ${lv.shots.length} 張，沙包剩 ${Math.round(s.sand / lv.sand * 100)}%。`, `${s.got.length} / ${lv.shots.length} photos, ${Math.round(s.sand / lv.sand * 100)}% of the sand left.`)}</p></div>
          ${bg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : bg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[bg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[bg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再飛一次', 'Fly again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：找出流星終結者 →', 'Next: find the meteor terminator →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再飛一次', 'Fly again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔧 ${T('改好了，再飛一次', 'Fixed it, fly again')}</button>${bg.fails >= 2 && !bg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <ul class="missions" aria-label="${T('這一關要拍的照片', 'Photos for this level')}">${lv.shots.map((sh) => `<li class="${s.got.includes(sh.id) ? 'done' : ''}">${SHOT[sh.id].ico} ${sh.jump ? T('在 38–40 公里停穩，跳！', 'Hold steady at 38–40 km and jump!') : L(SHOT[sh.id].name)}${sh.main ? `<em>${T('★ 任務', '★ Mission')}</em>` : `<em>${T(`${sh.lo}–${sh.hi} 公里`, `${sh.lo}–${sh.hi} km`)}</em>`}</li>`).join('')}</ul>
        <div class="levels four" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${bg.lv === i}" ${i > top || st === 'fly' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><i class="st">${best[i] ? starStr(best[i]) : ''}</i></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startFlight());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(bg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('met'));
      $('#shoot')?.addEventListener('click', shoot);
      bindHold($('#up'), (on) => { bg.held.upBtn = on; });
      bindHold($('#vent'), (on) => { bg.held.ventBtn = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      balKey = ''; updateBal(true);
    } else {
      const res = met.stage === 'result' && met.last, key = res && (met.last.air ? met.last.id : 'moon'), info = res && ROCK[key], busy = met.stage === 'fly';
      const all = tests.length >= M.TESTS.length;
      panel.innerHTML = `${cap}
        ${res ? `<div class="result${met.last.right ? '' : ' miss'}"><div class="head"><span class="big">${info.ico}</span><h3>${L(info.end)}${freshTest === key ? `<span class="new">${T('新發現！', 'New find!')}</span>` : ''}<small>${L(ROCK[met.last.id].name)}${met.last.air ? T(`｜大約 ${M.rock(met.last.id).endKm} 公里高`, ` | about ${M.rock(met.last.id).endKm} km up`) : T('｜沒穿空氣衣', ' | no coat of air')}</small></h3></div>
          ${met.last.air ? `<p class="verdict ${met.last.right ? 'ok' : 'no'}">${met.last.right ? T('✓ 你猜對了！', '✓ You guessed right!') : T(`✗ 你猜的是「${GUESS[met.last.guess].name[0]}」`, `✗ You guessed “${GUESS[met.last.guess].name[1]}”`)}</p>` : ''}
          <p>${L(info.story)}</p><p class="real">📍 ${L(info.fact)}</p></div>
          <button class="cta" id="again" type="button">${met.last.right ? T('🪨 換一顆石頭', '🪨 Try another rock') : T('🪨 再丟一次', '🪨 Throw it again')}</button>` : `
          <div class="step"><h3><i>1</i>${T('選一顆石頭', 'Pick a rock')}</h3>
            <div class="rocks" role="group" aria-label="${T('石頭的大小', 'Rock sizes')}">${M.ROCKS.map((p) => `<button type="button" id="rock-${p.id}" data-rock="${p.id}" aria-pressed="${met.rock === p.id}" ${busy ? 'disabled' : ''}><span class="pic">${dot(p.id)}</span><b>${L(ROCK[p.id].short)}</b><small>${L(ROCK[p.id].size)}</small></button>`).join('')}</div></div>
          ${met.air ? `<div class="step"><h3><i>2</i>${T('猜猜看：它會怎麼樣？', 'Guess: what will happen to it?')}</h3>
            <div class="guess" role="group" aria-label="${T('你的猜測', 'Your guess')}">${M.OUTCOMES.map((g) => `<button type="button" id="guess-${g}" data-guess="${g}" aria-pressed="${met.guess === g}" ${busy || !met.rock ? 'disabled' : ''}><span>${GUESS[g].ico}</span>${L(GUESS[g].name)}</button>`).join('')}</div></div>` : ''}
          <button class="cta" id="launch" type="button" ${canLaunch() ? '' : 'disabled'}>${busy ? T('飛過去了……', 'Here it goes…') : T('☄️ 丟向地球！', '☄️ Throw at Earth!')}</button>`}
        <button class="ghost coat" id="air" type="button" aria-pressed="${!met.air}" ${busy ? 'disabled' : ''}>${met.air ? T('🧥 把空氣衣脫掉試試看', '🧥 Try taking the coat of air off') : T('🧥 把空氣衣穿回去', '🧥 Put the coat of air back on')}</button>
        <div class="dex"><h3>${T('我做過的實驗', 'Tests I have done')}<span>${tests.length} / ${M.TESTS.length}</span></h3>
          <div class="row five">${M.TESTS.map((id) => `<div class="${tests.includes(id) ? 'got' : 'locked'}${freshTest === id ? ' fresh' : ''}"><span class="pic">${dot(id)}</span><span>${tests.includes(id) ? L(ROCK[id].short) : '？'}</span></div>`).join('')}</div>
          <p class="dex-hint">${all ? T('全部完成！石頭越大，衝得越低。', 'All done! The bigger the rock, the lower it gets.') : T('猜對了才算完成。四顆石頭，加上一次「沒穿空氣衣」。', 'A test counts when you guess right. Four rocks, plus one go with no coat of air.')}</p></div>`;
      $('#talk').innerHTML = metTalk();
      panel.querySelectorAll('[data-rock]').forEach((b) => { b.onclick = () => pickRock(b.dataset.rock); });
      panel.querySelectorAll('[data-guess]').forEach((b) => { b.onclick = () => pickGuess(b.dataset.guess); });
      $('#launch')?.addEventListener('click', launch);
      $('#again')?.addEventListener('click', again);
      $('#air').onclick = toggleAir;
      canvas?.setAttribute('aria-label', T(`從地面到 125 公里高的剖面圖，標出對流層、平流層、中氣層和增溫層。${met.air ? '' : '空氣衣脫掉了。'}${Object.keys(met.flags).filter((k) => k !== 'moon').map((k) => `${ROCK[k].name[0]}在大約 ${met.flags[k]} 公里結束。`).join('')}`, `Cross-section from the ground to 125 km, showing the troposphere, stratosphere, mesosphere and thermosphere. ${met.air ? '' : 'The coat of air is off. '}${Object.keys(met.flags).filter((k) => k !== 'moon').map((k) => `${ROCK[k].name[1]} ended at about ${met.flags[k]} km. `).join('')}`));
      panel.insertAdjacentHTML('beforeend', dexHtml());
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { bg.showRec = bg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    const nt = $('#stage-note');
    if (nt) nt.textContent = tab === 'fly' ? T('示意圖：高度照比例，時間快轉了', 'Illustration: heights to scale, time sped up') : T('高度照比例畫；石頭和房子放大了，動作放慢了', 'Heights are to scale. Rocks and houses are enlarged, motion slowed');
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
  let balKey = '';
  function updateBal(force) {
    if (tab !== 'fly' || !$('#talk')) return;
    const s = bg.s, lv = lvNow(), talk = balTalk(), hit = bg.stage === 'fly' ? M.aim(s, lv) : 'air';
    const ready = hit !== 'air' && hit !== 'shaky' && hit !== 'wait';
    const jumpMode = lv.jump && s.alt >= 37;
    const key = `${talk}|${ready}|${s.film}|${jumpMode}|${bg.input.up}|${bg.input.vent}|${bg.stage}`;
    if (key === balKey && !force) return; balKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const b = $('#shoot');
    if (b) { b.classList.toggle('alert', ready); b.innerHTML = jumpMode ? `🪂 ${T('跳！', 'Jump!')}` : `📸 ${T('拍照', 'Shoot')} <small>🎞️×${s.film}</small>`; }
    $('#up')?.classList.toggle('on', !!bg.input.up && bg.stage === 'fly');
    $('#vent')?.classList.toggle('on', !!bg.input.vent && bg.stage === 'fly');
    canvas?.setAttribute('aria-label', T(`高空氣球，${L(LEVEL_TEXT[lv.id].name)}：高度 ${fmtKm(s.alt)} 公里，在${L(LAYER[M.layerAt(s.alt).id].name)}，氣球脹到 ${M.size(s).toFixed(1)} 倍，沙包剩 ${Math.round(s.sand / lv.sand * 100)}%，拍到 ${s.got.length} 張照片。`, `High-altitude balloon, ${L(LEVEL_TEXT[lv.id].name)}: ${fmtKm(s.alt)} km up in the ${L(LAYER[M.layerAt(s.alt).id].name).toLowerCase()}, swollen to ${M.size(s).toFixed(1)}×, ${Math.round(s.sand / lv.sand * 100)}% sand left, ${s.got.length} photos taken.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (bg.stage === 'fly') resetFlight();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'fly' ? 'none' : 'manipulation';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('空氣衣與流星終結者', 'Coats of air and the meteor terminator')}</p>
          <h1>${T('地球穿了<em>五件</em>空氣衣', 'Earth wears <em>five</em> coats of air')}</h1>
          <p class="sub">${T('開著高空氣球往上飛：丟沙包、放氦氣，躲開雷雨雲和客機，在氣球脹破之前拍到任務照片。再丟石頭，找出哪一件是「流星終結者」。', 'Fly a high-altitude balloon: drop sand, let out helium, dodge thunderstorms and airliners, and get the mission photo before the balloon bursts. Then throw rocks to find the “meteor terminator”.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="fly" aria-selected="${tab === 'fly'}"><span class="n">1</span><span class="t">🎈 ${T('高空氣球任務', 'Balloon mission')}<small>${T('別讓氣球脹破！', 'Do not let it burst!')}</small></span></button>
          <button type="button" role="tab" data-tab="met" aria-selected="${tab === 'met'}"><span class="n">2</span><span class="t">☄️ ${T('流星終結者', 'Meteor terminator')}<small>${T('石頭越大，衝得越低？', 'Bigger rock, lower down?')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('從地面到平流層', 'From the ground to the stratosphere')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note" id="stage-note"></p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('空氣衣的三個祕密', 'Three secrets of the coats of air')}</h2>
          <div class="steps">
            <article><div class="ico">🎈</div><h3>${T('越高，氣球越脹', 'The higher, the bigger the balloon')}</h3><p>${T('空氣是有重量的，越往上，頭上的空氣越少，氣壓就越低：大約每升高 5.5 公里，氣壓就少一半，到 30 公里只剩地面的大約 1%。外面壓住氣球的力量變小，裡面的氦氣就把它撐大，探空氣球大約到 30 公里就脹破了。', 'Air has weight. The higher you go, the less air there is above you, so the pressure drops: it halves about every 5.5 km, and at 30 km only about 1% is left. With less air pushing on the outside, the helium inside stretches the balloon, and weather balloons burst at about 30 km.')}</p></article>
            <article><div class="ico">⛈️</div><h3>${T('天氣只住在最下面那一件', 'Weather lives only in the bottom coat')}</h3><p>${T('對流層平均只有大約 12 公里厚，可是雲、雨、雪、颱風和雷電幾乎全都在這裡。雷雨雲長到對流層頂就攤開來；上面的平流層沒有雲、很平靜，臭氧層吸收紫外線，把這一層曬暖。', 'The troposphere is only about 12 km thick on average, yet nearly all clouds, rain, snow, typhoons and lightning happen in it. Thunderstorms spread out when they reach its top; above, the stratosphere is calm and cloudless, and its ozone soaks up ultraviolet light and warms it.')}</p></article>
            <article><div class="ico">☄️</div><h3>${T('流星是燒掉的小石頭', 'A meteor is a little rock burning up')}</h3><p>${T('每天大約有四十多公噸的太空塵和小石頭掉向地球。它們撞上空氣、熱到發光，幾乎全部在中氣層附近就燒光了，氣球也飛不到那麼高。沒燒完、掉到地面的才叫隕石。', 'About 44 tonnes of space dust and small rocks fall toward Earth every day. They slam into the air, glow with heat, and nearly all burn up around the mesosphere, far higher than any balloon can fly. A piece that survives to reach the ground is called a meteorite.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：地球的五件空氣衣、會變出風雨雷電的對流層、臭氧防曬油，還有中氣層的流星終結者。', 'This experiment game goes with this episode of Science Good Listen: Earth’s five coats of air, the troposphere where wind, rain and lightning are made, the ozone sunscreen, and the meteor terminator in the mesosphere.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的天空冰原島聽故事', 'Listen on Sky & Ice Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); balKey = '';
    canvas.style.touchAction = tab === 'fly' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    // 按住畫面：按在氣球上面＝丟沙包，按在下面＝放氦氣
    const cvPress = (e) => { const r = canvas.getBoundingClientRect(), above = e.clientY - r.top < sy(Y(bg.s.alt) - 26 - balloonR(bg.s, lvNow()) * 0.5); bg.held.upCv = above; bg.held.ventCv = !above; };
    canvas.onpointerdown = (e) => {
      if (tab === 'fly') {
        if (bg.stage === 'ready') { startFlight(); }
        if (bg.stage === 'fly' && !bg.demo) { ac(); cvPress(e); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else if (canLaunch()) launch();
    };
    canvas.onpointermove = (e) => { if (tab === 'fly' && (bg.held.upCv || bg.held.ventCv)) cvPress(e); };
    canvas.onpointerup = canvas.onpointercancel = () => { bg.held.upCv = false; bg.held.ventCv = false; };
    canvas.onkeydown = (e) => { if (tab === 'met' && (e.key === ' ' || e.key === 'Enter') && canLaunch()) { launch(); e.preventDefault(); } };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：↑ 或空白鍵丟沙包、↓ 放氦氣、Enter 拍照
  const K_UP = [' ', 'ArrowUp', 'w', 'W'], K_VENT = ['ArrowDown', 's', 'S'], K_SHOOT = ['Enter', 'p', 'P', 'x', 'X'];
  window.addEventListener('keydown', (e) => {
    if (tab !== 'fly' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (bg.stage === 'fly' && !bg.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec]')) return;
      if (K_UP.includes(e.key)) { bg.keys.up = true; e.preventDefault(); }
      else if (K_VENT.includes(e.key)) { bg.keys.vent = true; e.preventDefault(); }
      else if (K_SHOOT.includes(e.key)) { if (!e.repeat) shoot(); e.preventDefault(); }
    } else if (bg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startFlight(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (K_UP.includes(e.key)) bg.keys.up = false;
    if (K_VENT.includes(e.key)) bg.keys.vent = false;
  });
  window.addEventListener('blur', () => { bg.keys = { up: false, vent: false }; bg.held = { upBtn: false, upCv: false, ventBtn: false, ventCv: false }; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      if (tab === 'fly') stepBal(dt); else stepMet(dt);
      const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'fly') drawBal(); else drawMet();
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { bg.lv = unlockedLevel(); bg.s = M.start(bg.lv); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__atmos = { bg, met, M, startFlight, retry, demo, shoot, selectLevel, setTab, resetFlight, pickRock, pickGuess, launch, again, toggleAir, hints, play(i) { if (i !== undefined) { if (i !== bg.lv) { bg.tries = 1; bg.fails = 0; } bg.lv = i; } resetFlight(); bg.auto = true; startFlight(); }, get records() { return records; }, get best() { return best; }, get tests() { return tests; }, get cam() { return cam; }, get tab() { return tab; } };
})();
