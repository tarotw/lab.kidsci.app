'use strict';
// 雜音偵探：大霹靂的回音——轉天線、趕鴿子、刷大便、避開太陽，證明最後的沙沙聲不是從地球來的（抓出神祕雜音），
// 再把電磁波大家族派去做對的工作（波長工作站）。規則和數字來自 cmbecho-model.js。
(() => {
  const C = window.CONFIG, M = window.CmbechoModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'hunt';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const DEG = Math.PI / 180;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字：抓出神祕雜音 ----------
  const LEVEL_TEXT = {
    city: { ico: '🏙️', name: ['是城市嗎？', 'Is it the city?'], short: ['城市', 'City'] },
    pigeon: { ico: '🐦', name: ['鴿子搗蛋', 'Pigeon trouble'], short: ['鴿子', 'Pigeons'] },
    daynight: { ico: '🌗', name: ['白天和晚上', 'Day and night'], short: ['日夜', 'Day/night'] },
    final: { ico: '🏅', name: ['大發現（1965）', 'The discovery (1965)'], short: ['大發現', 'Discovery'] },
  };
  const ZONE_TEXT = { east: ['東邊', 'East'], up: ['頭頂', 'Overhead'], west: ['西邊', 'West'], city: ['城市', 'City'] };
  const WHEN_ICO = { day: '☀️', night: '🌙', any: '' };
  const READY = {
    city: ['1964 年，你是貝爾實驗室的天線工程師。巨大的<b>號角天線</b>裡一直有<b>沙沙聲</b>！是不是旁邊的<b>紐約市</b>吵的？在天空上<b>拖一拖</b>轉天線，對準發亮的三個方向，各按一次<b>📏 聽一聽</b>，比一比。', 'It is 1964 and you are an antenna engineer at Bell Labs. The giant <b>horn antenna</b> keeps picking up a <b>hiss</b>! Is nearby <b>New York City</b> making it? <b>Drag</b> across the sky to turn the antenna, point it at the three glowing directions and press <b>📏 Listen</b> once at each to compare.'],
    pigeon: ['天線裡住了<b>鴿子</b>！鴿子坐在天線裡、留下<b>鴿子大便</b>，都會讓雜音變大。<b>點鴿子</b>趕走牠，在天線口<b>來回刷</b>掉大便，清乾淨再記錄。小心：<b>三隻</b>鴿子一起坐進來就會築巢！', '<b>Pigeons</b> live in the antenna! Pigeons sitting inside and their <b>droppings</b> both add noise. <b>Tap a pigeon</b> to shoo it, <b>rub</b> the droppings off the mouth of the antenna, and record only when it is clean. Careful: if <b>three</b> pigeons sit in it at once, they build a nest!'],
    daynight: ['會不會是<b>太陽</b>或白天的什麼東西吵的？這次要<b>白天記兩格、晚上記兩格</b>。太陽也會發出微波，白天記錄的時候，天線<b>別對著太陽</b>！', 'Could the <b>Sun</b> or something in the daytime be making it? This time record <b>two boxes by day and two by night</b>. The Sun gives off microwaves too, so in the daytime <b>don\'t point at the Sun</b>!'],
    final: ['最後一關！鴿子被送走了還會<b>飛回來</b>，接收器也會慢慢<b>變熱</b>（按 <b>❄️</b> 倒液態氦）。白天三個方向、晚上三個方向，都記下<b>乾淨</b>的雜音，全部一樣就按 <b>📣 宣布大發現</b>！', 'Final level! Pigeons that are sent away <b>fly back</b>, and the receiver slowly <b>warms up</b> (press <b>❄️</b> to pour in liquid helium). Record <b>clean</b> noise in three directions by day and three by night. If they are all the same, press <b>📣 Announce</b>!'],
  };
  const WIN = {
    city: ['<b>三個方向一樣大聲！</b>對著城市也沒有變大聲，所以<b>不是城市</b>吵的。真的科學家也把天線對準紐約市試過。那會是誰呢？', '<b>All three directions are just as loud!</b> Pointing at the city made no difference, so <b>it is not the city</b>. The real scientists tried pointing at New York City too. So what is it?'],
    pigeon: ['<b>鴿子和大便都清掉了，可是沙沙聲還在！</b>真的科學家也抓了鴿子、刷了鴿子大便，那個聲音還是清不掉。', '<b>The pigeons and droppings are gone, but the hiss is still there!</b> The real scientists trapped the pigeons and scrubbed out the droppings too, and the noise still would not go away.'],
    daynight: ['<b>白天晚上都一樣！</b>地球上的東西，換個方向、換個時間就會變。這個聲音一點都不變……它到底從哪裡來？', '<b>The same by day and by night!</b> Things on Earth change when you turn the antenna or wait a few hours. This sound never changes… so where does it come from?'],
    final: ['<b>你發現了宇宙微波背景！</b>這個沙沙聲從宇宙的<b>每個方向</b>來，是大霹靂留下的回音：宇宙剛誕生時的光，被變大的宇宙拉長成<b>微波</b>。1978 年，彭齊亞斯和威爾遜因為這個發現得到<b>諾貝爾物理獎</b>！', '<b>You found the cosmic microwave background!</b> The hiss comes from <b>every direction</b> in the universe. It is the echo of the Big Bang: light from the newborn universe, stretched into <b>microwaves</b> as the universe grew. In 1978 Penzias and Wilson won the <b>Nobel Prize in Physics</b> for this discovery!'],
  };
  const FAIL = {
    time: ['<b>觀測時間用完了！</b>任務單還沒填好。', '<b>Observing time is up!</b> The task sheet is not finished.'],
    nest: ['<b>鴿子築巢了！</b>三隻鴿子一起住進天線，裡面塞滿羽毛和鳥巢。', '<b>The pigeons built a nest!</b> Three pigeons moved into the antenna and filled it with feathers and twigs.'],
    pigeon: ['<b>出糗了！</b>有一格記錄的時候，天線裡<b>坐著鴿子</b>。那是鴿子的雜音，不是宇宙的！', '<b>How embarrassing!</b> One box was recorded while a <b>pigeon was sitting</b> in the antenna. That was pigeon noise, not space!'],
    drop: ['<b>出糗了！</b>有一格記錄的時候，天線上還有<b>鴿子大便</b>。', '<b>How embarrassing!</b> One box was recorded with <b>pigeon droppings</b> still on the antenna.'],
    sun: ['<b>出糗了！</b>有一格記錄的時候，天線<b>對著太陽</b>。太陽也會發出微波，對準它就變大聲。', '<b>How embarrassing!</b> One box was recorded while the antenna <b>pointed at the Sun</b>. The Sun gives off microwaves too, so it gets louder.'],
    heat: ['<b>出糗了！</b>有一格記錄的時候，<b>接收器太熱</b>，自己也在沙沙響。', '<b>How embarrassing!</b> One box was recorded while the <b>receiver was too warm</b> and hissing by itself.'],
    missing: ['<b>證據不夠！</b>任務單上還有空格。', '<b>Not enough evidence!</b> There are still empty boxes on the task sheet.'],
  };
  const FIX = {
    time: ['改進：先趕鴿子、刷大便，再對準<b>發亮的方向</b>一格一格記錄。', 'Fix: shoo the pigeons and scrub first, then record the <b>glowing directions</b> one by one.'],
    nest: ['改進：鴿子一飛過來就<b>點牠</b>（或按 <b>👏</b>），不要讓牠坐下來。', 'Fix: <b>tap a pigeon</b> (or press <b>👏</b>) as soon as it flies in, before it sits down.'],
    pigeon: ['改進：記錄前看上面的<b>雜音條</b>，🐦 那一段要不見；<b>橘色的格子</b>要重記。', 'Fix: check the <b>noise bar</b> at the top before recording: the 🐦 part must be gone. Redo any <b>orange boxes</b>.'],
    drop: ['改進：在天線口<b>來回刷</b>，💩 那一段不見了再記錄。', 'Fix: <b>rub back and forth</b> on the mouth of the antenna until the 💩 part is gone, then record.'],
    sun: ['改進：白天記錄時，把天線<b>轉離太陽</b>一點，☀️ 那一段不見了再按。', 'Fix: in the daytime, turn the antenna <b>away from the Sun</b> until the ☀️ part is gone.'],
    heat: ['改進：記錄前先按 <b>❄️</b> 倒液態氦，溫度計回到綠色再記。', 'Fix: press <b>❄️</b> for liquid helium before recording, so the thermometer is back in the green.'],
    missing: ['改進：每一格都記好，再宣布。', 'Fix: fill every box before announcing.'],
  };
  const REC = {
    city: { ico: '🏙️', name: ['對準紐約市', 'Aim at New York'], text: ['他們把號角天線轉向紐約市，雜音沒有變大：不是城市吵的。', 'They turned the horn antenna toward New York City and the noise did not get louder: the city was not to blame.'], how: ['過第 1 關', 'Clear level 1'] },
    trap: { ico: '🪤', name: ['捕鴿器', 'Pigeon trap'], text: ['他們做了捕鴿器、刷掉鴿子大便，雜音還在。那個捕鴿器現在放在美國國家航空太空博物館。', 'They built a pigeon trap and scrubbed out the droppings, but the noise stayed. That trap is now at the Smithsonian National Air and Space Museum.'], how: ['過第 2 關', 'Clear level 2'] },
    back: { ico: '🕊️', name: ['鴿子飛回來了', 'The pigeons came back'], text: ['抓到的鴿子被送到大約 50 公里外，結果牠們又飛回天線了！失敗也是故事的一部分。', 'The trapped pigeons were sent about 50 km (30 miles) away, and they flew right back to the antenna! Failing is part of the story too.'], how: ['失敗一次', 'Fail once'] },
    allsky: { ico: '🌍', name: ['每個方向都一樣', 'The same everywhere'], text: ['白天晚上、一年四季、每個方向都一樣大聲。普林斯頓大學的迪克聽說以後就知道：這是大霹靂留下來的光。', 'By day and night, through all four seasons and in every direction, it was just as loud. When Robert Dicke at Princeton heard, he knew: it was light left over from the Big Bang.'], how: ['過第 3 關', 'Clear level 3'] },
    nobel: { ico: '🏅', name: ['諾貝爾獎', 'Nobel Prize'], text: ['彭齊亞斯和威爾遜因為發現宇宙微波背景輻射，得到 1978 年諾貝爾物理獎。', 'Penzias and Wilson won the 1978 Nobel Prize in Physics for discovering the cosmic microwave background radiation.'], how: ['過第 4 關', 'Clear level 4'] },
  };
  const SRC = {
    cosmic: { ico: '❓', col: '#b48cff', name: ['神祕雜音', 'Mystery'] },
    pigeon: { ico: '🐦', col: '#c9d1dd', name: ['鴿子', 'Pigeons'] },
    drop: { ico: '💩', col: '#efe7cf', name: ['大便', 'Droppings'] },
    sun: { ico: '☀️', col: '#ffd34d', name: ['太陽', 'Sun'] },
    heat: { ico: '🔥', col: '#ff6b5a', name: ['太熱', 'Heat'] },
  };

  // ---------- 文字：波長工作站 ----------
  const WAVE_TEXT = {
    radio: { ico: '📻', name: ['無線電波', 'Radio waves'], col: '#ff9d5c' },
    micro: { ico: '📡', name: ['微波', 'Microwaves'], col: '#7fe6e8' },
    ir: { ico: '🌡️', name: ['紅外線', 'Infrared'], col: '#ff6b8a' },
    light: { ico: '🌈', name: ['可見光', 'Visible light'], col: '#fff3a0' },
    xray: { ico: '🩻', name: ['X 光', 'X-rays'], col: '#c9b6ff' },
  };
  const JOB_TEXT = {
    soup: { ico: '🍲', name: ['熱一碗湯', 'Heat some soup'], ask: ['微波爐要用哪一種波，讓湯裡的<b>水分子</b>轉起來、變熱？', 'Which wave does a microwave oven use to make the <b>water molecules</b> in soup turn and heat up?'] },
    town: { ico: '🏘️', name: ['把廣播送到山後面', 'Radio over the mountain'], ask: ['小鎮在大山後面。哪一種波會碰到天上的<b>游離層</b>彈下來，把廣播送過去？', 'The town is behind a big mountain. Which wave bounces off the <b>ionosphere</b> high in the sky to carry the radio show there?'] },
    fog: { ico: '✈️', name: ['大霧裡找飛機', 'Find a plane in the fog'], ask: ['霧好濃，看不到飛機！<b>雷達</b>要送出哪一種波，穿過霧、碰到飛機再彈回來？', 'The fog is so thick you cannot see the plane! Which wave does <b>radar</b> send out to pass through fog, hit the plane and bounce back?'] },
    cat: { ico: '🐱', name: ['找到躲起來的小貓', 'Find the hiding kitten'], ask: ['晚上小貓躲在草叢裡，不能開燈嚇到牠。哪一種波看得見<b>暖暖的身體</b>？', 'At night a kitten is hiding in the bushes and you must not scare it with a light. Which wave can see a <b>warm body</b>?'] },
    book: { ico: '📖', name: ['讀故事書', 'Read a storybook'], ask: ['我們的<b>眼睛</b>要看書上的字，需要哪一種波？', 'Which wave do our <b>eyes</b> need to read the words in a book?'] },
    ship: { ico: '🛰️', name: ['跟太空船講話', 'Talk to a spacecraft'], ask: ['太空船在<b>游離層</b>和雲的外面。哪一種波可以一路穿過去，送到太空？', 'The spacecraft is beyond the clouds and the <b>ionosphere</b>. Which wave can pass all the way through to space?'] },
    bone: { ico: '🦴', name: ['看骨頭有沒有斷', 'Check for a broken bone'], ask: ['哪一種波可以穿過皮膚和肌肉，卻被<b>骨頭</b>擋住，拍出骨頭的照片？', 'Which wave passes through skin and muscle but is stopped by <b>bone</b>, so it can take a picture of the bone?'] },
    echo: { ico: '🌌', name: ['聽大霹靂的回音', 'Hear the Big Bang\'s echo'], ask: ['1964 年的號角天線，聽到的<b>大霹靂回音</b>是哪一種波？', 'Which kind of wave was the <b>echo of the Big Bang</b> that the horn antenna heard in 1964?'] },
  };
  const OUT = {
    soup: {
      micro: ['<b>對了！</b>微波讓水分子<b>轉來轉去</b>，每秒來回大約 24 億次，互相碰撞，湯就熱了！', '<b>Right!</b> Microwaves make the water molecules <b>flip back and forth</b> about 2.4 billion times a second. They jostle each other and the soup heats up!'],
      radio: ['無線電波太長了，大部分<b>直接穿過去</b>，湯還是冷冷的。', 'Radio waves are too long: most of them <b>pass straight through</b> and the soup stays cold.'],
      ir: ['紅外線只烤熱<b>湯的表面</b>，像暖爐一樣，要很久很久才會熱。', 'Infrared only warms the <b>surface</b> of the soup, like a heater. It would take ages.'],
      light: ['可見光只是把湯<b>照亮</b>，湯沒有變熱。', 'Visible light just <b>lights up</b> the soup. It does not heat it.'],
      xray: ['<b>危險！</b>X 光的能量太強了，不拿來煮東西。', '<b>Danger!</b> X-rays carry too much energy. We never cook with them.'],
    },
    town: {
      radio: ['<b>對了！</b>無線電波碰到天上的<b>游離層</b>彈下來，翻過大山，小鎮收到廣播了！', '<b>Right!</b> The radio waves bounce off the <b>ionosphere</b>, come back down over the mountain, and the town hears the show!'],
      micro: ['微波<b>穿過游離層</b>，一路跑到太空去了，小鎮收不到。', 'Microwaves <b>pass through the ionosphere</b> and race off into space. The town hears nothing.'],
      ir: ['被<b>大山擋住</b>了！紅外線翻不過山。', 'The <b>mountain blocks it</b>! Infrared cannot get over the mountain.'],
      light: ['被<b>大山擋住</b>了！光翻不過山，就像山的影子。', 'The <b>mountain blocks it</b>! Light cannot get over the mountain, just like a shadow.'],
      xray: ['X 光<b>走不遠</b>，一下子就被空氣吸收了。', 'X-rays <b>cannot go far</b>: the air soaks them up.'],
    },
    fog: {
      micro: ['<b>對了！</b>微波穿過霧，碰到金屬飛機<b>彈回來</b>。看回音花多久回來，就知道飛機多遠：這就是<b>雷達</b>！', '<b>Right!</b> Microwaves pass through the fog and <b>bounce back</b> off the metal plane. The time the echo takes tells you how far away it is: that is <b>radar</b>!'],
      radio: ['這種無線電波太長了，飛機的回音<b>糊成一團</b>，看不出飛機在哪。', 'These radio waves are too long: the echo is a <b>blurry blob</b> and you cannot tell where the plane is.'],
      ir: ['濃霧把紅外線<b>吸收掉</b>了。', 'Thick fog <b>soaks up</b> the infrared.'],
      light: ['霧把光<b>擋住</b>了，什麼都看不到。', 'The fog <b>blocks</b> the light. You cannot see a thing.'],
      xray: ['X 光<b>走不遠</b>，被空氣吸收了。', 'X-rays <b>cannot go far</b>: the air soaks them up.'],
    },
    cat: {
      ir: ['<b>對了！</b>紅外線相機看得見<b>熱</b>：小貓暖暖的身體亮起來了！', '<b>Right!</b> An infrared camera sees <b>heat</b>: the kitten\'s warm body glows!'],
      light: ['<b>開燈把小貓嚇跑了！</b>要用看得見熱的波，不用開燈。', '<b>The light scared the kitten away!</b> Use a wave that sees heat, with no light needed.'],
      radio: ['穿過草叢，<b>什麼都看不出來</b>。', 'It passes through the bushes and <b>shows nothing</b>.'],
      micro: ['穿過草叢，<b>什麼都看不出來</b>。', 'It passes through the bushes and <b>shows nothing</b>.'],
      xray: ['<b>危險！</b>X 光不能隨便照小動物。', '<b>Danger!</b> You must never shine X-rays at animals for fun.'],
    },
    book: {
      light: ['<b>對了！</b>可見光照到書再進到眼睛，你就看得到字了。彩虹的顏色都是可見光。', '<b>Right!</b> Visible light bounces off the page into your eyes, so you can read. All the colours of the rainbow are visible light.'],
      ir: ['眼睛<b>看不見紅外線</b>，書看起來黑漆漆的。', 'Our eyes <b>cannot see infrared</b>, so the book looks pitch black.'],
      radio: ['眼睛<b>看不見</b>無線電波，字還是看不到。', 'Our eyes <b>cannot see</b> radio waves. Still no words.'],
      micro: ['眼睛<b>看不見</b>微波，字還是看不到。', 'Our eyes <b>cannot see</b> microwaves. Still no words.'],
      xray: ['<b>危險！</b>X 光不是用來看書的。', '<b>Danger!</b> X-rays are not for reading.'],
    },
    ship: {
      micro: ['<b>對了！</b>微波穿過雲和游離層。NASA 的大天線就是用微波，跟很遠很遠的太空船講話。', '<b>Right!</b> Microwaves pass through clouds and the ionosphere. NASA\'s giant dishes use microwaves to talk to faraway spacecraft.'],
      radio: ['這種長長的無線電波碰到游離層就<b>彈回地面</b>了，送不到太空。', 'These long radio waves <b>bounce back down</b> off the ionosphere and never reach space.'],
      ir: ['被<b>雲擋住</b>了！', 'The <b>clouds block it</b>!'],
      light: ['被<b>雲擋住</b>了！', 'The <b>clouds block it</b>!'],
      xray: ['X 光<b>走不遠</b>，被空氣吸收了。', 'X-rays <b>cannot go far</b>: the air soaks them up.'],
    },
    bone: {
      xray: ['<b>對了！</b>X 光穿過皮膚和肌肉，被骨頭擋住，就拍出<b>骨頭的影子</b>。', '<b>Right!</b> X-rays pass through skin and muscle but are stopped by bone, making a <b>shadow picture of the bone</b>.'],
      light: ['光被皮膚<b>擋住</b>，只看得到皮膚，看不到裡面。', 'The skin <b>blocks</b> the light: you only see skin, not what is inside.'],
      ir: ['只看出手臂<b>暖暖的</b>，看不到骨頭。', 'It only shows the arm is <b>warm</b>, not the bone.'],
      radio: ['<b>整個穿過去</b>，拍不出骨頭。', 'It <b>passes right through</b>: no picture of the bone.'],
      micro: ['<b>整個穿過去</b>，拍不出骨頭。', 'It <b>passes right through</b>: no picture of the bone.'],
    },
    echo: {
      micro: ['<b>對了！</b>大霹靂的光走了大約 138 億年，被變大的宇宙<b>拉長成微波</b>，就是號角天線聽到的沙沙聲！', '<b>Right!</b> Light from the Big Bang travelled for about 13.8 billion years and was <b>stretched into microwaves</b> as the universe grew. That is the hiss the horn antenna heard!'],
      radio: ['收得到一點點，可是大霹靂的回音<b>最亮的地方在微波</b>。', 'You would catch a tiny bit, but the Big Bang\'s echo is <b>brightest in microwaves</b>.'],
      ir: ['大霹靂的光被拉得更長，<b>已經不是紅外線</b>了。', 'The Big Bang\'s light has been stretched even further: it is <b>no longer infrared</b>.'],
      light: ['用眼睛看，夜空的<b>背景是黑的</b>，看不到大霹靂的回音。', 'With our eyes, the <b>night sky between the stars is dark</b>. No echo to see.'],
      xray: ['X 光<b>到不了地面</b>，大霹靂的回音也不是 X 光。', 'X-rays <b>never reach the ground</b>, and the Big Bang\'s echo is not X-rays anyway.'],
    },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-cmbecho-records', []).filter((k) => REC[k]);
  let cleared = load('kidsci-cmbecho-levels', []).filter((i) => Number.isInteger(i) && M.LEVELS[i]);
  let best = load('kidsci-cmbecho-stars', {}); if (typeof best !== 'object' || !best) best = {};
  let waveCards = load('kidsci-cmbecho-waves', []).filter((k) => WAVE_TEXT[k]);
  let jobsBest = load('kidsci-cmbecho-jobs', 0); if (!Number.isFinite(jobsBest)) jobsBest = 0;
  const hg = { lv: 0, s: M.start(0), stage: 'ready', tries: 1, fails: 0, demo: false, auto: false, endT: 0, keys: { aim: 0, scrub: false }, held: { aim: 0, scrub: false }, drag: null, rub: 0, acc: 0, showRec: null, fresh: null, freshCell: -1, stars: 0, newBest: false, note: '', noteT: 0, beat: 0 };
  const wj = { i: 0, stage: 'pick', tried: [], firstTry: 0, anim: null, last: null, ok: false, sel: null };
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); hg.fresh = id; save('kidsci-cmbecho-records', records);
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
  // 這個實驗多的聲音：鴿子咕咕、拍翅膀、刷刷、倒液態氦、嗶嗶記錄
  function coo() { tone('sine', 430, 330, 0.16, 0.07); tone('sine', 400, 300, 0.2, 0.06, 0.2); }
  function flap() { for (let k = 0; k < 4; k++) burst('bandpass', 1400, 700, 0.07, 0.09, k * 0.07, 1.2); }
  function swish() { burst('bandpass', 2600, 1800, 0.12, 0.05, 0, 1.5); }
  function fizz() { burst('highpass', 6000, 2500, 0.7, 0.12); tone('sine', 900, 300, 0.5, 0.05); }
  function beep(hi = false) { tone('square', hi ? 1320 : 990, hi ? 1320 : 990, 0.08, 0.05); }
  function sad() { tone('sawtooth', 330, 250, 0.28, 0.07); tone('sawtooth', 250, 160, 0.5, 0.07, 0.28); }
  function fanfare() { [523, 659, 784, 1047].forEach((f, k) => tone('triangle', f, f, 0.32, 0.11, k * 0.13)); setTimeout(() => ding(), 650); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小
  const VIEW = { hunt: { x0: -360, x1: 360, y0: -330, y1: 212 }, jobs: { x0: -380, x1: 380, y0: -372, y1: 206 } };
  const view = { ...VIEW.hunt };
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
    narrow = cw < 400;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, VIEW[tab]); fit();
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
  /** 飄出來的字：一樣的字合併（重新跳一次），不一樣的字往下錯開，不會疊在一起 */
  const floats = [];
  function floatText(text, x, y) {
    const box = $('#float'); if (!box || !cw) return;
    const now = performance.now();
    for (let i = floats.length - 1; i >= 0; i--) if (now - floats[i].t > 1500 || !floats[i].el.isConnected) floats.splice(i, 1);
    const same = floats.find((f) => f.text === text);
    if (same) { same.el.style.animation = 'none'; void same.el.offsetWidth; same.el.style.animation = ''; same.t = now; return; }
    const el = document.createElement('span');
    el.textContent = text;
    el.style.left = `${clamp(sx(x), Math.min(cw / 2, 110), Math.max(cw / 2, cw - 110))}px`; el.style.top = `${clamp(sy(y) + floats.length * 46, 90, ch - 40)}px`;
    box.append(el); floats.push({ text, el, t: now });
    setTimeout(() => { el.remove(); const k = floats.findIndex((f) => f.el === el); if (k >= 0) floats.splice(k, 1); }, 1600);
  }
  const STARS = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random() * 0.62, r: rnd(0.6, 1.7), w: rnd(6.28) }));
  // 宇宙微波背景的斑點（像 COBE／普朗克衛星的全天圖那樣，一塊一塊微微不同的溫度）
  const SPECK = Array.from({ length: 150 }, () => ({ x: rnd(-1, 1), y: rnd(-1, 0.2), r: rnd(14, 42), h: Math.random() }));
  function grad(top, mid, low) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
  }
  function stars(alpha) {
    if (alpha <= 0.01) return;
    screen();
    for (const s of STARS) { ctx.globalAlpha = alpha * (0.45 + 0.55 * Math.abs(Math.sin(time * 1.3 + s.w))); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * cw, s.y * ch, s.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; world();
  }
  const hex = (c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
  const mixCol = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, k) => Math.round(mix(v, B[k], t))).join(',')})`; };

  // ---------- 粒子：羽毛、泡泡、冷氣、彩帶、火花 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'feather') { p.vy = Math.min(p.vy + 40 * dt, 40); p.vx *= 1 - dt * 1.2; p.x += Math.sin(time * 4 + p.rot) * 20 * dt; }
      else if (p.kind === 'bubble') { p.vy -= 20 * dt; p.vx *= 1 - dt * 2; }
      else if (p.kind === 'cold') { p.r += dt * 14; p.vx *= 1 - dt; p.vy *= 1 - dt; }
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vy += 160 * dt; }
      else if (p.kind === 'steam') { p.r += dt * 10; p.vx += Math.sin(time * 3 + p.rot) * 10 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'feather') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot * 0.3); ctx.fillStyle = `rgba(214,220,230,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.35, 0, 0, 7); ctx.fill(); ctx.strokeStyle = `rgba(120,128,140,${a})`; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-p.r, 0); ctx.lineTo(p.r, 0); ctx.stroke(); ctx.restore(); }
      else if (p.kind === 'bubble') { ctx.strokeStyle = `rgba(220,245,255,${a})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'cold') { ctx.fillStyle = `rgba(190,235,255,${0.45 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col ? `rgba(${p.col},${a})` : `rgba(255,230,120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'steam') { ctx.fillStyle = `rgba(255,255,255,${0.35 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function confetti(x, y, n = 70) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#b48cff', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-40, 40), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }

  // ---------- 玩法一：抓出神祕雜音 ----------
  const DT = 1 / 120;
  const P = { x: 0, y: 118 }, GROUND = 150, R_SUN = 285, R_ZONE = 248;
  const lvNow = () => M.level(hg.lv);
  const dirOf = (a) => ({ x: Math.sin(a * DEG), y: -Math.cos(a * DEG) });
  /** 天線本身的座標（往上是 -y）轉到世界座標 */
  function hornToWorld(lx, ly, a = hg.s.aim) { const c = Math.cos(a * DEG), s = Math.sin(a * DEG); return { x: P.x + lx * c - ly * s, y: P.y + lx * s + ly * c }; }
  function worldToHorn(x, y, a = hg.s.aim) { const dx = x - P.x, dy = y - P.y, c = Math.cos(a * DEG), s = Math.sin(a * DEG); return { x: dx * c + dy * s, y: -dx * s + dy * c }; }
  const SLOTS = [-33, -11, 11, 33];
  const MOUTH = -176;
  function birdPos(b) {
    const seat = hornToWorld(SLOTS[b.slot], MOUTH - 4); seat.y -= 9;
    if (b.st === 'sit') return { ...seat, fly: false, face: b.side };
    if (b.st === 'in') {
      const k = ease(clamp(b.t / M.FLY_IN, 0, 1)), from = { x: b.side * 430, y: -250 + b.slot * 22 };
      return { x: mix(from.x, seat.x, k), y: mix(from.y, seat.y, k) - Math.sin(k * Math.PI) * 60, fly: true, face: -b.side };
    }
    const k = clamp(b.t / M.FLY_OUT, 0, 1);
    return { x: seat.x + b.side * 420 * k * k, y: seat.y - 260 * k, fly: true, face: b.side };
  }
  function dropPos(k) {
    const ly = -118 - ((k * 53) % 46), hw = 10 + 36 * ((-ly - 26) / 150);
    return { lx: (((k * 37) % 100) / 100 - 0.5) * 1.5 * hw, ly };
  }
  function resetHunt() {
    Object.assign(hg, { s: M.start(hg.lv), stage: 'ready', endT: 0, demo: false, auto: false, acc: 0, drag: null, rub: 0, freshCell: -1, stars: 0, newBest: false, note: '', noteT: 0 });
    hg.keys = { aim: 0, scrub: false }; hg.held = { aim: 0, scrub: false };
    parts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || hg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); hg.lv = i; hg.tries = 1; hg.showRec = null; resetHunt(); pop(560, 0.1); renderPanel();
  }
  function startGame(demo = false) {
    if (hg.stage === 'play') return;
    ac(); if (hg.stage !== 'ready') resetHunt();
    hg.demo = !!demo; hg.stage = 'play'; hg.showRec = null;
    tone('sine', 300, 700, 0.35, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (hg.stage === 'play') return; hg.tries++; resetHunt(); startGame(); }
  function demo() { if (hg.stage === 'play') return; resetHunt(); startGame(true); }
  const playing = () => hg.stage === 'play';
  function doMeasure() { if (!playing() || hg.demo) return false; ac(); const ok = M.measure(hg.s, lvNow()); handleEvents(); return ok; }
  function doShoo(id) { if (!playing() || hg.demo) return false; ac(); const r = M.shoo(hg.s, lvNow(), id); handleEvents(); return r; }
  function doCool() { if (!playing() || hg.demo) return false; ac(); const r = M.cool(hg.s, lvNow()); handleEvents(); return r; }
  function doAnnounce() { if (!playing() || hg.demo) return null; ac(); const r = M.announce(hg.s, lvNow()); finish(r); return r; }
  function finish(r) {
    const lv = lvNow(); hg.endT = 0; stopRoar();
    hg.keys = { aim: 0, scrub: false }; hg.held = { aim: 0, scrub: false }; hg.drag = null;
    hg.fresh = null;
    if (r === 'ok') {
      hg.stage = 'win'; hg.stars = M.stars(hg.s, lv);
      fanfare(); confetti(P.x, -120, lv.id === 'final' ? 120 : 70);
      floatText(lv.id === 'final' ? T('大發現！', 'Discovery!') : T('過關！', 'Cleared!'), 0, -170);
      if (!hg.demo) {
        if (!cleared.includes(hg.lv)) { cleared.push(hg.lv); save('kidsci-cmbecho-levels', cleared); }
        hg.newBest = hg.stars > (best[lv.id] || 0); if (hg.newBest) { best[lv.id] = hg.stars; save('kidsci-cmbecho-stars', best); }
        unlock({ city: 'city', pigeon: 'trap', daynight: 'allsky', final: 'nobel' }[lv.id]);
      }
      if (lv.id === 'final') boom(0.3);
    } else {
      hg.stage = 'fail'; hg.fails++; sad();
      if (r === 'nest') { for (let i = 0; i < 26; i++) { const m = hornToWorld(rnd(-40, 40), MOUTH); puff(m.x, m.y, rnd(-90, 90), rnd(-120, -20), 'feather', rnd(4, 8), rnd(1.5, 2.8)); } boom(0.25); if (!reduce) shake = 0.35; }
      if (!hg.demo) unlock('back');
    }
    renderPanel();
  }
  /** 模型丟出來的事件：放聲音、飄字 */
  function handleEvents() {
    const s = hg.s, ev = s.events.splice(0);
    for (const e of ev) {
      if (e === 'bird') coo();
      else if (e === 'back') { coo(); floatText(T('鴿子飛回來了！', 'A pigeon came back!'), 0, -60); }
      else if (e === 'land') { pop(300, 0.05); floatText(T('🐦 坐進天線了！', '🐦 Landed!'), P.x, -40); }
      else if (e === 'poop') { pop(200, 0.08); }
      else if (e === 'shoo') { flap(); const m = hornToWorld(0, MOUTH); for (let i = 0; i < 5; i++) puff(m.x + rnd(-30, 30), m.y, rnd(-60, 60), rnd(-80, -10), 'feather', rnd(4, 7), rnd(1, 2)); if (!hg.demo) floatText(T('趕走了！', 'Shoo!'), P.x, -60); }
      else if (e === 'clean1') { ding(); floatText(T('✨ 刷乾淨！', '✨ Clean!'), P.x, -30); }
      else if (e === 'cool') { fizz(); for (let i = 0; i < 24; i++) puff(P.x + rnd(-30, 30), P.y + rnd(-10, 20), rnd(-60, 60), rnd(-50, 10), 'cold', rnd(4, 9), rnd(0.6, 1.3)); floatText(T('❄️ 冷卻！', '❄️ Cooled!'), P.x, P.y - 70); }
      else if (e === 'nocell') { tone('sine', 260, 200, 0.2, 0.08); hg.note = 'nocell'; hg.noteT = 2.6; }
      else if (e === 'cancel') { tone('sine', 300, 220, 0.18, 0.06); hg.note = 'cancel'; hg.noteT = 2.2; }
      else if (e === 'clean' || e === 'dirty') {
        const cell = s.cells.findIndex((c) => c && c === lastFilled());
        hg.freshCell = cell;
        if (e === 'clean') { beep(true); setTimeout(() => beep(true), 120); floatText(T(`記下來了：沙沙 ${Math.round(s.cells[cell].v)}`, `Recorded: hiss ${Math.round(s.cells[cell].v)}`), 0, -150); }
        else { tone('sine', 380, 220, 0.3, 0.1); floatText(T(`有地球的雜音：${Math.round(s.cells[cell].v)}`, `Earth noise: ${Math.round(s.cells[cell].v)}`), 0, -150); hg.note = 'dirty'; hg.noteT = 3.2; }
      }
    }
  }
  let lastCellRef = null;
  const lastFilled = () => lastCellRef;
  function stepHunt(dt) {
    stepParts(dt);
    hg.noteT = Math.max(0, hg.noteT - dt);
    const lv = lvNow(), s = hg.s;
    if (hg.stage === 'play') {
      hg.rub = Math.max(0, hg.rub - dt);
      let inp;
      if (hg.demo || hg.auto) {
        const a = M.autopilot(s, lv);
        hg.beat -= dt;
        if (a.shoo && hg.beat <= 0) { M.shoo(s, lv); hg.beat = 0.35; }
        if (a.cool) M.cool(s, lv);
        if (a.measure) M.measure(s, lv);
        if (a.announce) { M.announce(s, lv); finish(s.result); return; }
        inp = { aimTo: a.aimTo, scrub: a.scrub };
      } else {
        const aim = clamp(hg.held.aim + hg.keys.aim, -1, 1);
        inp = { aim, aimTo: aim ? null : hg.drag, scrub: hg.held.scrub || hg.keys.scrub || hg.rub > 0 };
      }
      hg.acc += dt;
      const before = s.cells.map((c) => c);
      while (hg.acc >= DT && !s.result) { hg.acc -= DT; M.step(s, inp, DT, lv); }
      s.cells.forEach((c, i) => { if (c && c !== before[i]) lastCellRef = c; });
      handleEvents();
      if (s.result) { finish(s.result); return; }
      // 刷的時候冒泡泡
      if (inp.scrub && s.drops.length && Math.random() < dt * 30) { const d = dropPos(s.drops[s.drops.length - 1].k), w = hornToWorld(d.lx, d.ly); puff(w.x + rnd(-8, 8), w.y + rnd(-8, 8), rnd(-30, 30), rnd(-40, -5), 'bubble', rnd(2, 5), rnd(0.4, 0.9)); if (Math.random() < 0.3) swish(); }
      // 耳機裡的沙沙聲：雜音越大越響
      setRoar(0.04 + Math.min(1, M.noise(s, lv) / 60) * 0.26, 3200 + M.noise(s, lv) * 30, 0.3);
      if (s.listen && Math.random() < dt * 4) beep();
    } else {
      hg.endT += dt;
    }
    updateHunt();
  }
  function drawSkyHunt() {
    const lv = lvNow(), s = hg.s, Tt = M.tod(s, lv);
    const dl = clamp(Math.sin(2 * Math.PI * Tt) * 2.5 + 0.25, 0, 1);
    grad(mixCol('#060d26', '#3d86d6', dl), mixCol('#18204a', '#8cc4ee', dl), mixCol('#2c2a55', '#f2dcb6', dl));
    stars(1 - dl * 1.2);
    // 大發現：整片天空亮起宇宙微波背景的斑點
    if (hg.stage === 'win' && lv.id === 'final') {
      const a = clamp(hg.endT / 2.2, 0, 1) * (reduce ? 0.8 : 0.75 + 0.1 * Math.sin(time * 2));
      for (const p of SPECK) { const c = p.h < 0.33 ? '255,140,90' : p.h < 0.66 ? '255,200,120' : '120,170,255'; ctx.fillStyle = `rgba(${c},${0.13 * a})`; ctx.beginPath(); ctx.arc(p.x * 380, -40 + p.y * 300, p.r * 0.75, 0, 7); ctx.fill(); }
    }
    // 太陽、月亮
    const sa = M.sunAngle(s, lv);
    if (sa !== null) {
      const d = dirOf(sa), x = P.x + d.x * R_SUN, y = P.y + d.y * R_SUN;
      const g = ctx.createRadialGradient(x, y, 6, x, y, 70); g.addColorStop(0, 'rgba(255,240,170,.9)'); g.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 70, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(x, y, 22, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,211,77,.8)'; ctx.lineWidth = 3;
      for (let k = 0; k < 10; k++) { const t = k / 10 * 6.28 + time * 0.4; ctx.beginPath(); ctx.moveTo(x + Math.cos(t) * 28, y + Math.sin(t) * 28); ctx.lineTo(x + Math.cos(t) * 38, y + Math.sin(t) * 38); ctx.stroke(); }
    } else if (dl < 0.3) {
      const ma = lv.dayLen ? -90 + 360 * (Tt - 0.5) : -48, d = dirOf(ma), x = P.x + d.x * R_SUN, y = P.y + d.y * R_SUN;
      ctx.fillStyle = '#f4efe0'; ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fill();
      ctx.fillStyle = mixCol('#060d26', '#3d86d6', dl); ctx.beginPath(); ctx.arc(x + 7, y - 4, 14, 0, 7); ctx.fill();
    }
    return dl;
  }
  function drawCity(dl) {
    const base = GROUND + 6;
    for (const [x, w, h] of [[214, 18, 44], [234, 14, 78], [250, 22, 58], [274, 12, 104], [288, 20, 70], [310, 16, 50], [328, 24, 86], [354, 18, 40]]) {
      ctx.fillStyle = mixCol('#1b2238', '#5a6a86', dl); ctx.fillRect(x, base - h, w, h);
      if (dl < 0.5) { ctx.fillStyle = 'rgba(255,224,140,.8)'; for (let yy = base - h + 6; yy < base - 6; yy += 10) for (let xx = x + 3; xx < x + w - 3; xx += 6) if (((xx * 7 + yy * 13) % 5) < 2) ctx.fillRect(xx, yy, 2.5, 3.5); }
    }
    ctx.fillStyle = '#20283a'; ctx.fillRect(279, base - 128, 2, 26);
    ctx.fillStyle = `rgba(255,70,60,${0.5 + 0.5 * Math.sin(time * 3)})`; ctx.beginPath(); ctx.arc(280, base - 130, 3, 0, 7); ctx.fill();
    label(T('紐約市', 'New York'), 290, base - 150, { size: narrow ? 11 : 12, color: '#e6eef8' });
  }
  function drawZones() {
    const lv = lvNow(), s = hg.s, day = M.isDay(s, lv);
    const zones = [...new Set(lv.cells.map((c) => c.zone))];
    const target = playing() ? M.cellFor(s, lv) : -1;
    for (const z of zones) {
      const Z = M.ZONES[z], idx = lv.cells.map((c, i) => (c.zone === z ? i : -1)).filter((i) => i >= 0);
      const nowIdx = idx.filter((i) => lv.cells[i].when === 'any' || (lv.cells[i].when === 'day') === day);
      const todo = nowIdx.some((i) => !s.cells[i] || !s.cells[i].clean), dirty = nowIdx.some((i) => s.cells[i] && !s.cells[i].clean);
      const allDone = idx.every((i) => s.cells[i] && s.cells[i].clean);
      const on = idx.includes(target);
      const pulse = 0.55 + 0.45 * Math.sin(time * 4);
      const col = allDone ? 'rgba(110,240,150,' : dirty ? 'rgba(255,150,80,' : todo ? 'rgba(148,223,225,' : 'rgba(170,180,200,';
      ctx.strokeStyle = `${col}${on ? 0.9 : todo ? 0.35 + 0.35 * pulse : 0.3})`; ctx.lineWidth = on ? 16 : 11; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(P.x, P.y, R_ZONE, (Z.lo - 90) * DEG, (Z.hi - 90) * DEG); ctx.stroke(); ctx.lineCap = 'butt';
      const mid = (Z.lo + Z.hi) / 2, d = dirOf(mid), marks = narrow ? '' : idx.map((i) => `${WHEN_ICO[lv.cells[i].when]}${s.cells[i] ? (s.cells[i].clean ? '✓' : '!') : ''}`).join(' ');
      const r = narrow ? R_ZONE - 30 : R_ZONE + 26;   // 窄螢幕：字放在弧線裡面，不會碰到上面的時間
      label(`${L(ZONE_TEXT[z])}${marks.trim() ? ' ' + marks : ''}`, P.x + d.x * r, P.y + d.y * r, { size: narrow ? 11 : 13, color: allDone ? '#9dffbf' : dirty ? '#ffc58a' : '#dff6ff' });
    }
  }
  function drawBeam() {
    const s = hg.s, m = hornToWorld(0, MOUTH), a = s.aim;
    const listen = !!s.listen, len = 520;
    const a0 = (a - 90 - 9) * DEG, a1 = (a - 90 + 9) * DEG;
    const g = ctx.createRadialGradient(m.x, m.y, 10, m.x, m.y, len);
    const col = listen ? '148,223,225' : '200,230,255';
    g.addColorStop(0, `rgba(${col},${listen ? 0.38 : 0.16})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.arc(m.x, m.y, len, a0, a1); ctx.closePath(); ctx.fill();
    if (listen) {
      ctx.strokeStyle = 'rgba(180,240,255,.55)'; ctx.lineWidth = 2.5;
      for (let k = 0; k < 4; k++) { const r = ((1 - ((time * 0.9 + k / 4) % 1)) * 300) + 10; ctx.beginPath(); ctx.arc(m.x, m.y, r, a0, a1); ctx.stroke(); }
      const prog = s.listen.t / M.LISTEN;
      ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(P.x, P.y + 4, 34, -Math.PI / 2, -Math.PI / 2 + prog * 6.28); ctx.stroke();
    }
  }
  function drawPigeon(x, y, face, flying, k = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(face * k, k);
    const wing = flying ? Math.sin(time * 26) : 0;
    ctx.fillStyle = '#8f98a8'; ctx.beginPath(); ctx.ellipse(0, 0, 15, 10, -0.15, 0, 7); ctx.fill();   // 身體
    ctx.fillStyle = '#6d7586'; ctx.beginPath(); ctx.moveTo(-12, 2); ctx.lineTo(-24, 6); ctx.lineTo(-22, -2); ctx.fill();   // 尾巴
    ctx.fillStyle = '#5ea38f'; ctx.beginPath(); ctx.ellipse(9, -6, 6, 6, 0, 0, 7); ctx.fill();   // 綠紫色的脖子
    ctx.fillStyle = '#8a6fb0'; ctx.beginPath(); ctx.ellipse(8, -3, 5, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#a3abba'; ctx.beginPath(); ctx.arc(13, -12, 6, 0, 7); ctx.fill();   // 頭
    ctx.fillStyle = '#e8902f'; ctx.beginPath(); ctx.moveTo(18, -12); ctx.lineTo(24, -10); ctx.lineTo(18, -9); ctx.fill();   // 嘴
    ctx.fillStyle = '#ff7a3d'; ctx.beginPath(); ctx.arc(14.5, -13.5, 1.8, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(14.8, -13.5, 0.9, 0, 7); ctx.fill();
    ctx.fillStyle = '#7b8394'; ctx.beginPath(); ctx.moveTo(-6, -4); ctx.quadraticCurveTo(2, -6 - wing * 18, 8, -2 - wing * 22); ctx.quadraticCurveTo(2, 2, -6, 3); ctx.fill();   // 翅膀
    ctx.strokeStyle = '#3d4350'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(4, -2 - wing * 8); ctx.stroke();
    if (!flying) { ctx.strokeStyle = '#d66a5a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-2, 9); ctx.lineTo(-2, 14); ctx.moveTo(4, 9); ctx.lineTo(4, 14); ctx.stroke(); }
    ctx.restore();
  }
  function drawAntenna() {
    const s = hg.s, lv = lvNow();
    // 轉盤和軌道
    ctx.fillStyle = '#4a505c'; ctx.beginPath(); ctx.ellipse(P.x, GROUND + 2, 96, 12, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(P.x, GROUND + 2, 96, 12, 0, 0, 7); ctx.stroke();
    // 支架
    ctx.strokeStyle = '#7a4b2c'; ctx.lineWidth = 6;
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(P.x + d * 70, GROUND); ctx.lineTo(P.x + d * 12, P.y - 6); ctx.stroke(); }
    // 號角：天線本身的座標，喇叭口朝上
    ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(s.aim * DEG);
    const g = ctx.createLinearGradient(-46, 0, 46, 0);
    g.addColorStop(0, '#9ea6b2'); g.addColorStop(0.4, '#eef1f4'); g.addColorStop(0.7, '#c9ced5'); g.addColorStop(1, '#808894');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-10, -22); ctx.lineTo(-46, MOUTH); ctx.lineTo(46, MOUTH); ctx.lineTo(10, -22); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(80,88,100,.45)'; ctx.lineWidth = 1.2;
    for (let k = 1; k < 7; k++) { const y = -22 + (MOUTH + 22) * k / 7, hw = 10 + 36 * k / 7; ctx.beginPath(); ctx.moveTo(-hw, y); ctx.lineTo(hw, y); ctx.stroke(); }
    ctx.strokeStyle = '#59606c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-10, -22); ctx.lineTo(-46, MOUTH); ctx.lineTo(46, MOUTH); ctx.lineTo(10, -22); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = '#1e2430'; ctx.fillRect(-46, MOUTH - 7, 92, 7);   // 喇叭口
    ctx.fillStyle = '#c9a46c'; ctx.fillRect(-48, MOUTH - 9, 96, 3);
    // 鴿子大便
    s.drops.forEach((d, i) => {
      const p = dropPos(d.k), a = i === s.drops.length - 1 ? clamp(d.hp, 0.15, 1) : 1;
      ctx.fillStyle = `rgba(250,248,238,${a})`; ctx.beginPath(); ctx.arc(p.lx, p.ly, 7, 0, 7); ctx.arc(p.lx + 5, p.ly + 3, 4, 0, 7); ctx.arc(p.lx - 5, p.ly + 4, 3.5, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(120,112,96,${a * 0.8})`; ctx.beginPath(); ctx.arc(p.lx + 1, p.ly, 2.6, 0, 7); ctx.fill();
    });
    ctx.restore();
    // 接收器小屋
    ctx.fillStyle = '#c25a3c'; ctx.fillRect(P.x - 28, P.y - 6, 56, 34);
    ctx.fillStyle = '#8e3d28'; ctx.fillRect(P.x - 30, P.y - 10, 60, 6);
    ctx.fillStyle = '#ffe08a'; ctx.fillRect(P.x - 18, P.y + 4, 12, 10); ctx.fillRect(P.x + 6, P.y + 4, 12, 10);
    // 溫度計（最後一關）
    if (lv.heat) {
      const x = P.x + 52, y0 = P.y - 44, h = 64, hot = s.heat;
      ctx.fillStyle = 'rgba(7,14,28,.75)'; ctx.beginPath(); ctx.roundRect(x - 13, y0 - 8, 26, h + 30, 10); ctx.fill();
      ctx.fillStyle = '#0b1626'; ctx.fillRect(x - 5, y0, 10, h);
      ctx.fillStyle = 'rgba(80,220,120,.35)'; ctx.fillRect(x - 5, y0 + h * (1 - M.HEAT_OK), 10, h * M.HEAT_OK);
      ctx.fillStyle = hot <= M.HEAT_OK ? '#5be28a' : hot < 0.65 ? '#ffc34d' : '#ff6b5a'; ctx.fillRect(x - 5, y0 + h * (1 - hot), 10, h * hot);
      ctx.beginPath(); ctx.arc(x, y0 + h + 8, 8, 0, 7); ctx.fill();
      if (hot > M.HEAT_OK && playing()) label('🔥', x + 22, y0 + 8, { size: 14 });
    }
    // 鴿子
    for (const b of s.birds) { const p = birdPos(b); drawPigeon(p.x, p.y, p.face, p.fly); }
  }
  function drawHunt() {
    const lv = lvNow(), s = hg.s;
    const dl = drawSkyHunt();
    // 遠方的山丘、城市
    ctx.fillStyle = mixCol('#121b33', '#5f8d6a', dl); ctx.beginPath(); ctx.moveTo(-700, GROUND + 10); ctx.quadraticCurveTo(-300, GROUND - 60, 60, GROUND + 6); ctx.lineTo(700, GROUND + 8); ctx.lineTo(700, 600); ctx.lineTo(-700, 600); ctx.fill();
    drawCity(dl);
    ctx.fillStyle = mixCol('#1a2a25', '#7cae6a', dl); ctx.beginPath(); ctx.moveTo(-700, 600); ctx.lineTo(-700, GROUND + 18); ctx.quadraticCurveTo(-200, GROUND - 26, 0, GROUND - 2); ctx.quadraticCurveTo(220, GROUND + 18, 700, GROUND + 22); ctx.lineTo(700, 600); ctx.fill();
    if (!narrow) label(T('克勞福德山（貝爾實驗室）', 'Crawford Hill (Bell Labs)'), -190, GROUND + 24, { size: 12, color: '#dbe8d4' });
    drawZones();
    drawBeam();
    drawAntenna();
    drawParts();
    if (hg.stage === 'win' && lv.id === 'final' && hg.endT > 0.6) label(T('宇宙微波背景：大霹靂的回音', 'Cosmic microwave background: the echo of the Big Bang'), 0, wy(narrow ? 108 : 122), { size: narrow ? 14 : 19, color: '#ffe6a8' });
    if (hg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🎧 開始聽」', 'Press “🎧 Start”'), 0, -40, { size: narrow ? 15 : 19, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (playing() && !hg.demo && s.t < 4 && !s.cells.some(Boolean)) label(T('👆 在天空上拖一拖，轉天線', '👆 Drag across the sky to turn the antenna'), 0, -10, { size: narrow ? 12 : 14, color: '#fff3d6' });
    hud();
  }
  /** 畫面上方：耳機裡的雜音條（每個來源一段）、關卡、時間 */
  function hud() {
    screen();
    const lv = lvNow(), s = hg.s, p = M.parts(s, lv);
    const x0 = 8, y0 = 8, w = cw - x0 - 62, h = narrow ? 38 : 58;
    ctx.fillStyle = 'rgba(7,14,28,.78)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.fill();
    const total = M.noise(s, lv), tw = narrow ? 64 : 92, clean = total - M.COSMIC < M.CLEAN;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    if (narrow) {
      ctx.font = `800 13px ${FONT}`; ctx.fillStyle = '#c6d3e0'; ctx.fillText('🎧', x0 + 7, y0 + h / 2);
      ctx.font = `900 20px ${FONT}`; ctx.fillStyle = clean ? '#7dffa6' : '#ffd9a8'; ctx.fillText(`${Math.round(total)}`, x0 + 27, y0 + h / 2 + 1);
    } else {
      ctx.font = `800 13px ${FONT}`; ctx.fillStyle = '#c6d3e0'; ctx.fillText(T('🎧 沙沙聲', '🎧 Hiss'), x0 + 8, y0 + 15);
      ctx.font = `900 24px ${FONT}`; ctx.fillStyle = clean ? '#7dffa6' : '#ffd9a8'; ctx.fillText(`${Math.round(total)}`, x0 + 10, y0 + h - 16);
    }
    const bx = x0 + tw, bw = w - tw - 8, maxN = 60;
    // 示波器的小波浪（窄螢幕省略）
    if (!narrow) {
      ctx.strokeStyle = clean ? 'rgba(125,255,166,.8)' : 'rgba(255,200,140,.9)'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let i = 0; i <= 60; i++) { const xx = bx + bw * i / 60, amp = Math.min(12, total / 4) * (0.5 + 0.5 * Math.sin(i * 1.7 + time * 31) * Math.cos(i * 0.73 - time * 17)); ctx.lineTo(xx, y0 + 15 + amp * (Math.random() * 0.8 + 0.2) * (i % 2 ? 1 : -1)); }
      ctx.stroke();
    }
    // 雜音條
    const bh = 16, by = narrow ? y0 + (h - bh) / 2 : y0 + h - 24;
    ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, by, bw, bh);
    let xx = bx;
    for (const k of ['cosmic', 'pigeon', 'drop', 'sun', 'heat']) {
      const v = p[k]; if (v < 0.05) continue;
      const ww = Math.min(bx + bw - xx, bw * v / maxN);
      ctx.fillStyle = SRC[k].col; ctx.fillRect(xx, by, ww, bh);
      if (ww > 15) { ctx.font = `${narrow ? 10 : 12}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(k === 'cosmic' && records.includes('nobel') ? '🌌' : SRC[k].ico, xx + ww / 2, by + bh / 2 + 1); }
      xx += ww;
    }
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.strokeRect(bx, by, bw, bh);
    // 關卡、時間、白天晚上
    const left = Math.max(0, lv.limit - s.t), y1 = y0 + h + 14;
    ctx.font = `800 ${narrow ? 12 : 14}px ${FONT}`; ctx.textAlign = 'left'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(8,20,36,.85)';
    const title = `${LEVEL_TEXT[lv.id].ico} ${T(`第 ${hg.lv + 1} 關`, `Level ${hg.lv + 1}`)}${narrow ? '' : `：${L(LEVEL_TEXT[lv.id].name)}`}`;
    ctx.strokeText(title, x0 + 4, y1); ctx.fillStyle = '#fff'; ctx.fillText(title, x0 + 4, y1);
    const tt = `⏱ ${Math.ceil(left)}${T(' 秒', 's')}`;
    ctx.textAlign = 'right'; ctx.fillStyle = left < 10 && playing() ? '#ff9b8a' : '#ffd9a8'; ctx.strokeText(tt, cw - 10, y1); ctx.fillText(tt, cw - 10, y1);
    if (lv.dayLen) {
      const Tt = M.tod(s, lv), day = Tt < 0.5, until = ((day ? 0.5 : 1) - Tt) * lv.dayLen;
      const dn = narrow ? `${day ? '☀️→🌙' : '🌙→☀️'} ${Math.ceil(until)}${T(' 秒', 's')}` : day ? T(`☀️ 白天・${Math.ceil(until)} 秒後天黑`, `☀️ Day · dark in ${Math.ceil(until)}s`) : T(`🌙 晚上・${Math.ceil(until)} 秒後天亮`, `🌙 Night · light in ${Math.ceil(until)}s`);
      const dx = narrow ? cw / 2 + 8 : cw - 10, dy = narrow ? y1 : y1 + 20;
      ctx.textAlign = narrow ? 'center' : 'right'; ctx.fillStyle = day ? '#ffe9a8' : '#cfe0ff'; ctx.strokeText(dn, dx, dy); ctx.fillText(dn, dx, dy);
    }
    // 時間條
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(x0 + 4, y1 + 10, Math.min(160, cw * 0.35), 4);
    ctx.fillStyle = left < 10 ? '#ff6b5a' : '#94dfe1'; ctx.fillRect(x0 + 4, y1 + 10, Math.min(160, cw * 0.35) * left / lv.limit, 4);
    world();
  }

  // ---------- 玩法二：波長工作站 ----------
  const SRCP = { x: -292, y: 104 };
  const ION = -168;
  const TARGET = { soup: { x: 236, y: 118 }, town: { x: 292, y: 118 }, fog: { x: 236, y: -78 }, cat: { x: 246, y: 120 }, book: { x: 236, y: 76 }, ship: { x: 270, y: -228 }, bone: { x: 236, y: 60 }, echo: { x: -270, y: 96 } };
  const jobNow = () => M.job(wj.i);
  /** 波要走的路（世界座標的折線） */
  function wavePath(jobId, path) {
    const S = SRCP, Tg = TARGET[jobId];
    if (jobId === 'echo') {
      const from = { x: 120, y: -380 };
      if (path === 'block') return [from, { x: 20, y: -150 }];
      return [from, { x: Tg.x + 20, y: Tg.y - 70 }];
    }
    const along = (k, a = S, b = Tg) => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) });
    switch (path) {
      case 'bounce': return jobId === 'town' ? [S, { x: 0, y: ION + 6 }, { x: Tg.x, y: Tg.y - 16 }] : [S, { x: -10, y: ION + 6 }, { x: 260, y: 140 }];
      case 'escape': return [S, { x: 40, y: ION }, { x: 150, y: -420 }];
      case 'block': {
        if (jobId === 'town') return [S, { x: -110, y: 40 }];   // 撞到山坡
        if (jobId === 'fog') return [S, along(0.33)];
        if (jobId === 'ship') return [S, along(0.62)];
        if (jobId === 'bone') return [S, { x: Tg.x - 26, y: Tg.y }];
        return [S, along(0.9)];
      }
      case 'thru': return [S, Tg, { x: 440, y: Tg.y + (Tg.y - S.y) * 0.3 }];
      default: return [S, Tg];
    }
  }
  function startSend(wave) {
    if (wj.stage === 'anim' || wj.stage === 'result' || wj.stage === 'done') return;
    ac();
    const j = jobNow(), r = M.send(wj.i, wave);
    let pts = wavePath(j.id, r.path);
    if (wave === 'xray' && r.path === 'block' && j.id !== 'echo') pts = [SRCP, { x: SRCP.x + 120, y: SRCP.y - 20 }];   // X 光走不遠，被空氣吸收
    let len = 0; for (let k = 1; k < pts.length; k++) len += Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y);
    wj.sel = wave; wj.anim = { wave, path: r.path, ok: r.ok, pts, len, t: 0, dur: clamp(len / 460, 0.7, 1.6), hold: 0 };
    wj.stage = 'anim';
    const f = { radio: 300, micro: 600, ir: 900, light: 1200, xray: 1700 }[wave];
    tone('sine', f, f * 1.3, 0.4, 0.08); burst('bandpass', f * 2, f, 0.35, 0.05, 0, 3);
    renderPanel();
  }
  function endSend() {
    const A = wj.anim, j = jobNow();
    wj.last = { wave: A.wave, ok: A.ok, path: A.path };
    if (!wj.tried.includes(A.wave)) wj.tried.push(A.wave);
    if (A.ok) {
      wj.stage = 'result'; wj.ok = true;
      if (wj.tried.length === 1) wj.firstTry++;
      if (!waveCards.includes(A.wave)) { waveCards.push(A.wave); save('kidsci-cmbecho-waves', waveCards); }
      ding(); setTimeout(() => ding(), 220); confetti(TARGET[j.id].x - 40, TARGET[j.id].y - 20, 40);
      floatText(T('✓ 派對了！', '✓ Right wave!'), TARGET[j.id].x - 60, TARGET[j.id].y - 60);
    } else {
      wj.stage = 'pick';
      if (A.path === 'danger') { tone('square', 520, 520, 0.12, 0.08); tone('square', 520, 520, 0.12, 0.08, 0.2); if (!reduce) shake = 0.25; }
      else sad();
      const word = { thru: T('穿過去了……', 'Went straight through…'), block: T('被擋住了！', 'Blocked!'), escape: T('跑到太空去了！', 'Off into space!'), bounce: T('被彈回來了！', 'Bounced back!'), weak: T('沒什麼用……', 'Not much use…'), danger: T('⚠️ 危險！', '⚠️ Danger!'), scare: T('喵！跑掉了！', 'Meow! It ran!') }[A.path];
      const e = A.pts[A.pts.length - 1];
      floatText(word, clamp(e.x, -200, 200), clamp(e.y, -160, 60));
    }
    renderPanel();
    showTalk();
  }
  /** 手機：畫布黏在上面時，把隊長的話捲到畫布下面看得到的地方 */
  function showTalk() {
    if (!matchMedia('(max-width: 860px)').matches) return;
    const st = $('.stage'), tk = $('.talk'); if (!st || !tk) return;
    const gap = tk.getBoundingClientRect().top - st.getBoundingClientRect().bottom - 8;
    if (gap < 0) window.scrollBy({ top: gap, behavior: reduce ? 'auto' : 'smooth' });
  }
  function nextJob() {
    if (wj.stage !== 'result') return;
    ac(); pop(620, 0.08);
    wj.i++; wj.tried = []; wj.last = null; wj.ok = false;
    if (wj.i < M.JOBS.length) { wj.anim = null; wj.sel = null; parts.length = 0; }   // 全部完成時留著最後一個（大霹靂的回音）的畫面
    if (wj.i >= M.JOBS.length) {
      wj.i = M.JOBS.length - 1; wj.stage = 'done';
      const st = M.jobStars(wj.firstTry); if (st > jobsBest) { jobsBest = st; save('kidsci-cmbecho-jobs', jobsBest); }
      fanfare(); confetti(0, -80, 110);
    } else wj.stage = 'pick';
    renderPanel();
  }
  function resetJobs() { Object.assign(wj, { i: 0, stage: 'pick', tried: [], firstTry: 0, anim: null, last: null, ok: false, sel: null }); parts.length = 0; renderPanel(); }
  function stepJobs(dt) {
    stepParts(dt);
    const A = wj.anim;
    if (A && wj.stage === 'anim') { A.t += dt / A.dur; if (A.t >= 1) { A.t = 1; A.hold += dt; if (A.hold > (A.ok ? 0.5 : 0.35)) endSend(); } }
    else if (A) A.hold += dt;
    // 成功之後的小動畫
    if (A && A.ok && A.t >= 1) {
      const j = jobNow(), Tg = TARGET[j.id];
      if (j.id === 'soup' && Math.random() < dt * 14) puff(Tg.x + rnd(-24, 24), Tg.y - 16, rnd(-8, 8), rnd(-50, -30), 'steam', rnd(4, 8), rnd(1, 1.8));
    }
  }
  /** 沿著折線畫一條會動的波（波長是誇張過的） */
  function drawWave(pts, lenTo, wave, alpha = 1, reverse = false) {
    const W = M.WAVES.find((w) => w.id === wave), col = WAVE_TEXT[wave].col, amp = wave === 'radio' ? 16 : wave === 'micro' ? 11 : 7;
    const segs = []; let acc = 0;
    for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k], l = Math.hypot(b.x - a.x, b.y - a.y); segs.push({ a, b, l, s0: acc }); acc += l; }
    const total = Math.min(lenTo, acc), step = Math.max(1.2, W.px / 14);
    const rainbow = ['#ff5a5a', '#ffb04d', '#ffe85a', '#6fe07a', '#5ab4ff', '#9b7bff'];
    ctx.lineWidth = wave === 'light' ? 2.2 : 3; ctx.lineJoin = 'round';
    const passes = wave === 'light' ? rainbow.length : 1;
    for (let pi = 0; pi < passes; pi++) {
      ctx.strokeStyle = wave === 'light' ? rainbow[pi] : col; ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (let d = 0; d <= total; d += step) {
        const sg = segs.find((g) => d <= g.s0 + g.l) || segs[segs.length - 1];
        const k = (d - sg.s0) / sg.l, x = mix(sg.a.x, sg.b.x, k), y = mix(sg.a.y, sg.b.y, k);
        const nx = -(sg.b.y - sg.a.y) / sg.l, ny = (sg.b.x - sg.a.x) / sg.l;
        const ph = (d / W.px) * 6.283 - time * 9 * (reverse ? -1 : 1) + pi * 0.5;
        const o = Math.sin(ph) * amp * (wave === 'light' ? 0.6 : 1) + (wave === 'light' ? (pi - 2.5) * 1.6 : 0);
        if (d === 0) ctx.moveTo(x + nx * o, y + ny * o); else ctx.lineTo(x + nx * o, y + ny * o);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // 波頭發亮
    const sg = segs.find((g) => total <= g.s0 + g.l) || segs[segs.length - 1], k = clamp((total - sg.s0) / sg.l, 0, 1);
    const hx = mix(sg.a.x, sg.b.x, k), hy = mix(sg.a.y, sg.b.y, k);
    const g = ctx.createRadialGradient(hx, hy, 2, hx, hy, 26); g.addColorStop(0, wave === 'light' ? 'rgba(255,255,255,.9)' : col); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.globalAlpha = alpha * 0.8; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, 26, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    return { x: hx, y: hy };
  }
  function drawStation(echo) {
    const S = SRCP, wave = wj.sel || 'micro', col = WAVE_TEXT[wave].col;
    if (echo) {
      // 號角天線（聽的那一方）
      ctx.save(); ctx.translate(S.x + 10, S.y + 20); ctx.rotate(30 * DEG);
      ctx.fillStyle = '#d9dee5'; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-26, -90); ctx.lineTo(26, -90); ctx.lineTo(6, 0); ctx.fill();
      ctx.fillStyle = '#1e2430'; ctx.fillRect(-26, -94, 52, 5); ctx.restore();
      ctx.fillStyle = '#c25a3c'; ctx.fillRect(S.x - 14, S.y + 14, 40, 28);
      label(T('號角天線', 'Horn antenna'), S.x + 6, S.y + 58, { size: narrow ? 11 : 12, color: '#fff3d6' });
      return;
    }
    ctx.fillStyle = '#3b4250'; ctx.fillRect(S.x - 8, S.y, 16, GROUND - S.y);
    ctx.fillStyle = '#4e5766'; ctx.beginPath(); ctx.roundRect(S.x - 30, S.y + 18, 60, 30, 8); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(S.x, S.y + 33, 8, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(S.x, S.y); ctx.rotate(-20 * DEG);
    ctx.fillStyle = '#e6eaf0'; ctx.beginPath(); ctx.ellipse(10, -8, 10, 28, 0, -Math.PI / 2, Math.PI / 2); ctx.fill();
    ctx.strokeStyle = '#9aa1ab'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(10, -8); ctx.lineTo(30, -8); ctx.stroke();
    ctx.restore();
    label(T('波波發射台', 'Wave station'), S.x, S.y + 66, { size: narrow ? 11 : 12, color: '#fff3d6' });
  }
  function drawJobScene(j, A) {
    const done = A && A.ok && A.t >= 1, et = A ? A.hold : 0, Tg = TARGET[j.id];
    const night = j.id === 'cat' || j.id === 'echo';
    if (night) grad('#050a1e', '#111a3c', '#1e2346'); else if (j.id === 'fog') grad('#7f93a8', '#a9b8c6', '#d2d8dc'); else grad('#3d86d6', '#8cc4ee', '#f2dcb6');
    if (night) stars(0.9);
    if (j.id === 'echo' && done) for (const p of SPECK) { const c = p.h < 0.33 ? '255,140,90' : p.h < 0.66 ? '255,200,120' : '120,170,255'; ctx.fillStyle = `rgba(${c},${0.13 * clamp(et, 0, 1)})`; ctx.beginPath(); ctx.arc(p.x * 400, -60 + p.y * 260, p.r * 0.75, 0, 7); ctx.fill(); }
    // 游離層
    if (j.id === 'town' || j.id === 'ship') {
      const g = ctx.createLinearGradient(0, ION - 22, 0, ION + 22); g.addColorStop(0, 'rgba(160,120,255,0)'); g.addColorStop(0.5, 'rgba(170,130,255,.45)'); g.addColorStop(1, 'rgba(160,120,255,0)');
      ctx.fillStyle = g; ctx.fillRect(-600, ION - 22, 1200, 44);
      label(T('游離層（80 公里以上的高空）', 'Ionosphere (80 km and higher)'), -150, ION + 34, { size: narrow ? 11 : 12.5, color: '#e6dcff' });
    }
    // 地面
    ctx.fillStyle = night ? '#1b2a22' : '#7cae6a'; ctx.fillRect(-700, GROUND, 1400, 400);
    ctx.fillStyle = night ? '#16231c' : '#6a9a5a'; ctx.fillRect(-700, GROUND, 1400, 6);
    if (j.id === 'town') {
      ctx.fillStyle = '#6d7f8f'; ctx.beginPath(); ctx.moveTo(-150, GROUND); ctx.lineTo(0, -40); ctx.lineTo(150, GROUND); ctx.fill();
      ctx.fillStyle = '#f4f7fb'; ctx.beginPath(); ctx.moveTo(-34, 25); ctx.lineTo(0, -40); ctx.lineTo(34, 25); ctx.lineTo(14, 14); ctx.lineTo(0, 28); ctx.lineTo(-16, 12); ctx.fill();
      for (const [x, h, c] of [[250, 34, '#e7c27a'], [284, 44, '#d98a6a'], [322, 30, '#9ec4e8']]) { ctx.fillStyle = c; ctx.fillRect(x, GROUND - h, 30, h); ctx.fillStyle = '#8e3d28'; ctx.beginPath(); ctx.moveTo(x - 4, GROUND - h); ctx.lineTo(x + 15, GROUND - h - 16); ctx.lineTo(x + 34, GROUND - h); ctx.fill(); }
      if (done) { label('🎵', Tg.x - 20 + Math.sin(time * 3) * 6, Tg.y - 80 - (et * 20 % 30), { size: 20 }); label('🎶', Tg.x + 30, Tg.y - 70 - ((et * 20 + 15) % 30), { size: 18 }); }
      label(T('小鎮', 'Town'), Tg.x + 10, GROUND + 22, { size: 12.5, color: '#fff' });
    }
    if (j.id === 'soup') {
      ctx.fillStyle = '#d9dde3'; ctx.beginPath(); ctx.roundRect(140, 40, 190, 112, 12); ctx.fill();
      ctx.fillStyle = '#2b3442'; ctx.beginPath(); ctx.roundRect(150, 50, 140, 92, 8); ctx.fill();
      ctx.fillStyle = '#9aa1ab'; for (let k = 0; k < 4; k++) ctx.fillRect(300, 60 + k * 18, 20, 8);
      const hot = done ? clamp(et / 1.2, 0, 1) : 0;
      ctx.fillStyle = mixCol('#e8e2d4', '#ffffff', 0); ctx.beginPath(); ctx.ellipse(Tg.x - 16, Tg.y + 6, 44, 14, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = mixCol('#d9a24c', '#ff6a2c', hot); ctx.beginPath(); ctx.ellipse(Tg.x - 16, Tg.y + 4, 40, 9, 0, 0, 7); ctx.fill();
      // 水分子：成功時轉來轉去
      for (let k = 0; k < 5; k++) {
        const mx = Tg.x - 46 + k * 15, my = Tg.y + 4 + (k % 2 ? -2 : 2), ang = done ? time * 14 * (k % 2 ? 1 : -1) : k;
        ctx.save(); ctx.translate(mx, my); ctx.rotate(ang);
        ctx.fillStyle = '#ff6b6b'; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, 7); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-3.4, 2.6, 2, 0, 7); ctx.arc(3.4, 2.6, 2, 0, 7); ctx.fill();
        ctx.restore();
      }
      label(T('微波爐', 'Microwave oven'), 235, 28, { size: 12.5, color: '#203040', outline: 'rgba(255,255,255,.8)' });
    }
    if (j.id === 'fog') {
      const seen = done ? clamp(et / 0.6, 0, 1) : 0;
      ctx.globalAlpha = 0.25 + 0.75 * seen; drawPlane(Tg.x, Tg.y); ctx.globalAlpha = 1;
      for (let k = 0; k < 9; k++) { const x = -150 + k * 42 + Math.sin(time * 0.5 + k) * 10, y = -90 + (k % 3) * 60; ctx.fillStyle = 'rgba(235,240,245,.72)'; ctx.beginPath(); ctx.ellipse(x, y, 70, 46, 0, 0, 7); ctx.fill(); }
      if (done) { ctx.strokeStyle = `rgba(120,255,170,${1 - (et % 1)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(Tg.x, Tg.y, 30 + (et % 1) * 50, 0, 7); ctx.stroke(); label(T('找到飛機了！', 'Plane found!'), Tg.x - 10, Tg.y - 56, { size: 14, color: '#c8ffd9' }); }
    }
    if (j.id === 'cat') {
      const ran = A && A.path === 'scare' && A.t >= 1, glow = done ? clamp(et / 0.6, 0, 1) : 0;
      const cx = ran ? Tg.x + Math.min(260, et * 300) : Tg.x;
      if (glow) { const g = ctx.createRadialGradient(cx, Tg.y - 10, 4, cx, Tg.y - 10, 50); g.addColorStop(0, `rgba(255,200,60,${glow})`); g.addColorStop(0.5, `rgba(255,90,40,${0.7 * glow})`); g.addColorStop(1, 'rgba(120,0,160,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, Tg.y - 10, 50, 0, 7); ctx.fill(); }
      drawCat(cx, Tg.y, glow);
      ctx.fillStyle = '#1f3a2a'; for (const [x, y, r] of [[-40, 8, 30], [-6, -6, 34], [30, 6, 30], [0, 18, 36]]) { ctx.beginPath(); ctx.arc(Tg.x + x, Tg.y + y, r, 0, 7); ctx.fill(); }
      if (glow) { ctx.globalAlpha = 0.85 * glow; drawCat(Tg.x, Tg.y, 1, true); ctx.globalAlpha = 1; }
      if (!glow && !ran) { ctx.fillStyle = '#c7f560'; ctx.beginPath(); ctx.arc(Tg.x - 6, Tg.y - 18, 2.4, 0, 7); ctx.arc(Tg.x + 6, Tg.y - 18, 2.4, 0, 7); ctx.fill(); }
      if (A && A.wave === 'light' && A.t >= 1) { ctx.fillStyle = 'rgba(255,250,200,.18)'; ctx.beginPath(); ctx.moveTo(SRCP.x + 20, SRCP.y); ctx.lineTo(Tg.x + 60, Tg.y - 70); ctx.lineTo(Tg.x + 60, Tg.y + 40); ctx.fill(); }
    }
    if (j.id === 'book') {
      const lit = A && A.t >= 1 ? (A.wave === 'light' ? 1 : A.wave === 'ir' ? 0.15 : 0.05) : 0.1;
      ctx.fillStyle = mixCol('#3a2c22', '#fff6e0', lit); ctx.beginPath(); ctx.moveTo(Tg.x - 60, Tg.y - 30); ctx.quadraticCurveTo(Tg.x - 30, Tg.y - 40, Tg.x, Tg.y - 30); ctx.quadraticCurveTo(Tg.x + 30, Tg.y - 40, Tg.x + 60, Tg.y - 30); ctx.lineTo(Tg.x + 60, Tg.y + 34); ctx.quadraticCurveTo(Tg.x + 30, Tg.y + 24, Tg.x, Tg.y + 34); ctx.quadraticCurveTo(Tg.x - 30, Tg.y + 24, Tg.x - 60, Tg.y + 34); ctx.fill();
      ctx.strokeStyle = '#8e3d28'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(Tg.x, Tg.y - 30); ctx.lineTo(Tg.x, Tg.y + 34); ctx.stroke();
      if (lit > 0.5) { ctx.fillStyle = '#3a3f4a'; for (let r = 0; r < 4; r++) for (const s of [-1, 1]) ctx.fillRect(Tg.x + s * 8 + (s < 0 ? -44 : 0), Tg.y - 18 + r * 12, 40 - (r === 3 ? 14 : 0), 3); label('🐉', Tg.x - 30, Tg.y + 14, { size: 14 }); }
      ctx.fillStyle = '#6d4c35'; ctx.fillRect(Tg.x - 80, Tg.y + 36, 160, 10);
    }
    if (j.id === 'ship') {
      ctx.fillStyle = 'rgba(255,255,255,.9)'; for (const [x, y, w] of [[-40, -66, 90], [60, -70, 110], [170, -60, 80]]) { ctx.beginPath(); ctx.ellipse(x, y, w * 0.5, 18, 0, 0, 7); ctx.ellipse(x - w * 0.25, y + 6, w * 0.3, 14, 0, 0, 7); ctx.fill(); }
      drawSat(Tg.x, Tg.y, done);
      if (done) label(T('📶 收到了！', '📶 Message received!'), Tg.x - 70, Tg.y + 4, { size: 14, color: '#c8ffd9' });
    }
    if (j.id === 'bone') {
      ctx.fillStyle = '#20283a'; ctx.beginPath(); ctx.roundRect(Tg.x + 36, Tg.y - 66, 92, 132, 8); ctx.fill();   // 底片
      const shot = A && A.t >= 1 ? A.wave : null;
      if (shot === 'xray') { ctx.fillStyle = 'rgba(200,220,255,.25)'; ctx.beginPath(); ctx.roundRect(Tg.x + 44, Tg.y - 56, 76, 112, 6); ctx.fill(); ctx.fillStyle = '#f4f7fb'; ctx.beginPath(); ctx.roundRect(Tg.x + 74, Tg.y - 50, 14, 100, 6); ctx.fill(); for (const y of [-50, 50]) { ctx.beginPath(); ctx.arc(Tg.x + 76, Tg.y + y, 8, 0, 7); ctx.arc(Tg.x + 88, Tg.y + y, 8, 0, 7); ctx.fill(); } }
      ctx.fillStyle = shot === 'ir' ? '#ff8a5a' : '#f0c49a'; ctx.beginPath(); ctx.roundRect(Tg.x - 22, Tg.y - 60, 42, 120, 20); ctx.fill();
      ctx.fillStyle = shot === 'ir' ? '#ffb05a' : '#e6b58a'; ctx.beginPath(); ctx.arc(Tg.x, Tg.y - 66, 22, 0, 7); ctx.fill();
      label(T('X 光片', 'X-ray film'), Tg.x + 82, Tg.y + 82, { size: 12, color: '#fff' });
    }
    if (j.id === 'echo') {
      label(T('天空的每個方向', 'Every direction in the sky'), 60, -228, { size: narrow ? 12 : 14, color: '#e6dcff' });
      if (done) {
        label(T('🎧 沙沙沙……', '🎧 Hssss…'), SRCP.x + 60, SRCP.y - 70, { size: 15, color: '#c8ffd9' });
      }
    }
  }
  function drawPlane(x, y) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#e8edf3'; ctx.beginPath(); ctx.ellipse(0, 0, 50, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c9d1db'; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(10, 30); ctx.lineTo(20, 30); ctx.lineTo(10, 0); ctx.fill(); ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(10, -26); ctx.lineTo(20, -26); ctx.lineTo(10, 0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(38, -2); ctx.lineTo(50, -20); ctx.lineTo(54, -20); ctx.lineTo(50, 0); ctx.fill();
    ctx.fillStyle = '#5ab4ff'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(-30 + k * 10, -2, 2, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawCat(x, y, glow, thermal = false) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = thermal ? '#ffd23c' : glow ? '#ff9a3c' : '#2a2a30';
    ctx.beginPath(); ctx.ellipse(0, -6, 20, 14, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -22, 11, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-10, -28); ctx.lineTo(-7, -40); ctx.lineTo(-2, -31); ctx.fill(); ctx.beginPath(); ctx.moveTo(10, -28); ctx.lineTo(7, -40); ctx.lineTo(2, -31); ctx.fill();
    ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(18, -4); ctx.quadraticCurveTo(34, -10, 30, -28); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.restore();
  }
  function drawSat(x, y, on) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.3);
    ctx.fillStyle = '#d6b55a'; ctx.fillRect(-12, -10, 24, 20);
    ctx.fillStyle = '#2f5fa8'; ctx.fillRect(-52, -7, 36, 14); ctx.fillRect(16, -7, 36, 14);
    ctx.strokeStyle = '#9fb8de'; ctx.lineWidth = 1; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-52 + k * 9, -7); ctx.lineTo(-52 + k * 9, 7); ctx.moveTo(16 + k * 9, -7); ctx.lineTo(16 + k * 9, 7); ctx.stroke(); }
    ctx.fillStyle = '#eef1f4'; ctx.beginPath(); ctx.ellipse(0, 16, 12, 5, 0, 0, 7); ctx.fill();
    if (on) { ctx.fillStyle = `rgba(120,255,170,${0.5 + 0.5 * Math.sin(time * 10)})`; ctx.beginPath(); ctx.arc(0, -14, 4, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawJobs() {
    const j = jobNow(), A = wj.anim;
    drawJobScene(j, A);
    drawStation(j.id === 'echo');
    if (A) {
      const reach = A.len * ease(clamp(A.t, 0, 1));
      const faint = A.path === 'weak' && j.id !== 'echo' ? 0.55 : A.path === 'weak' ? 0.35 : 1;
      if (j.id === 'echo' && A.path !== 'block') {
        // 每個方向都有微波進來
        for (let k = 0; k < (A.ok ? 4 : 1); k++) { const from = { x: -60 + k * 120, y: -380 }; drawWave([from, A.pts[1]], Math.hypot(A.pts[1].x - from.x, A.pts[1].y - from.y) * ease(clamp(A.t, 0, 1)), A.wave, faint, true); }
      } else drawWave(A.pts, reach, A.wave, faint * (A.path === 'block' || (A.wave === 'xray' && A.path !== 'ok') ? 1 - clamp(A.hold * 2, 0, 0.8) : 1));
      // 雷達回音：從飛機彈回來
      if (j.id === 'fog' && A.t >= 1 && (A.path === 'ok' || A.path === 'weak')) {
        const back = [TARGET.fog, SRCP], l = Math.hypot(SRCP.x - TARGET.fog.x, SRCP.y - TARGET.fog.y);
        drawWave(back, l * clamp(A.hold / 0.5, 0, 1), A.wave, A.path === 'weak' ? 0.35 : 0.8);
      }
      if (A.path === 'danger' && A.t >= 1 && A.hold < 2.5) { const e = A.pts[A.pts.length - 1]; ctx.fillStyle = `rgba(255,60,60,${0.35 + 0.25 * Math.sin(time * 18)})`; ctx.beginPath(); ctx.arc(e.x, e.y, 60, 0, 7); ctx.fill(); label('⚠️', e.x, e.y, { size: 34 }); }
      if (A.path === 'block' && A.t >= 1 && A.hold < 0.2 && Math.random() < 0.6) { const e = A.pts[A.pts.length - 1]; puff(e.x, e.y, rnd(-80, 80), rnd(-80, 40), 'spark', rnd(1.5, 3), rnd(0.3, 0.6), '255,240,200'); }
    }
    drawParts();
    spectrumStrip();
  }
  /** 畫面上方：看不見的繩子在抖動（選到的波長）和電磁波大家族的順序 */
  function spectrumStrip() {
    screen();
    const x0 = 8, y0 = 8, w = cw - x0 - 62, h = narrow ? 46 : 64;
    ctx.fillStyle = 'rgba(7,14,28,.78)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.fill();
    const wave = wj.sel, W = wave ? M.WAVES.find((v) => v.id === wave) : null;
    // 繩子
    ctx.strokeStyle = wave ? WAVE_TEXT[wave].col : 'rgba(200,210,230,.5)'; ctx.lineWidth = 2.2; ctx.beginPath();
    const ry = y0 + (narrow ? 12 : 18), sc = clamp(cw / 760, 0.45, 1), ra = narrow ? 5 : 7;
    for (let xx = x0 + 10; xx <= x0 + w - 10; xx += 1.5) { const o = W ? Math.sin((xx / (W.px * sc)) * 6.283 - time * 8) * ra : 0; if (xx === x0 + 10) ctx.moveTo(xx, ry + o); else ctx.lineTo(xx, ry + o); }
    ctx.stroke();
    // 五種波的順序
    const n = M.WAVES.length, iy = y0 + h - (narrow ? 13 : 17);
    ctx.font = `700 ${narrow ? 10 : 11.5}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#9fb0c4';
    ctx.fillText(T('長', 'Long'), x0 + 8, iy); ctx.textAlign = 'right'; ctx.fillText(T('短', 'Short'), x0 + w - 8, iy);
    M.WAVES.forEach((v, k) => {
      const cx = x0 + 34 + (w - 68) * (k + 0.5) / n, on = v.id === wave;
      if (on) { ctx.fillStyle = 'rgba(148,223,225,.25)'; ctx.beginPath(); ctx.roundRect(cx - 22, iy - 11, 44, 22, 10); ctx.fill(); }
      ctx.font = `${narrow ? 15 : 17}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(WAVE_TEXT[v.id].ico, cx, iy + 1);
    });
    world();
  }

  // ---------- 版面 ----------
  function cellsHtml() {
    const lv = lvNow(), s = hg.s, day = M.isDay(s, lv), target = playing() ? M.cellFor(s, lv) : -1;
    return `<div class="cells" style="--n:${lv.cells.length > 4 ? 3 : lv.cells.length}">${lv.cells.map((c, i) => {
      const r = s.cells[i], cls = r ? (r.clean ? 'clean' : 'dirty') : '', now = i === target ? ' now' : '', fresh = i === hg.freshCell ? ' fresh' : '';
      const when = c.when === 'any' ? '' : c.when === 'day' ? T('白天', 'Day') : T('晚上', 'Night');
      const waitNight = c.when !== 'any' && (c.when === 'day') !== day && !r;
      return `<div class="${cls}${now}${fresh}"><span class="ico">${M.ZONES[c.zone].ico}${WHEN_ICO[c.when]}</span><span>${L(ZONE_TEXT[c.zone])}${when ? `・${when}` : ''}</span><b>${r ? Math.round(r.v) : waitNight ? '⏳' : '—'}</b></div>`;
    }).join('')}</div>`;
  }
  function huntTalk() {
    const lv = lvNow(), s = hg.s;
    if (hg.stage === 'ready') return L(READY[lv.id]);
    if (hg.stage === 'win') return hg.demo ? T('看到了嗎？<b>先清掉鴿子和大便，再對準發亮的方向記錄</b>，全部一樣就宣布。<b>換你試試看！</b>', 'See? <b>Clear the pigeons and droppings first, then record at the glowing directions</b>, and announce when they all match. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (hg.stage === 'fail') return `${L(FAIL[s.result] || FAIL.time)} ${L(FIX[s.result] || FIX.time)}${hg.fresh === 'back' ? T(' 真的科學家也被鴿子整過，你拿到一張<b>紀錄卡</b>！', ' The real scientists had pigeon trouble too. You got a <b>record card</b>!') : ''}`;
    if (hg.demo) return T('看隊長示範：<b>趕鴿子、刷大便</b>，再把天線轉到<b>發亮的方向</b>，雜音條只剩 ❓ 的時候按 📏。', 'Watch the Captain: <b>shoo the pigeons, scrub the droppings</b>, turn to a <b>glowing direction</b>, and press 📏 when only ❓ is left in the noise bar.');
    const p = M.parts(s, lv), day = M.isDay(s, lv);
    if (s.listen) return T('噓——<b>正在聽</b>……天線不要動！', 'Shh, <b>listening</b>… keep the antenna still!');
    if (hg.noteT > 0 && hg.note === 'nocell') return T('這個方向<b>不在任務單上</b>（或現在的時間不對）。對準天空上<b>發亮的那一段</b>再按。', 'That direction is <b>not on the task sheet</b> (or it is the wrong time). Point at a <b>glowing part of the sky</b> and try again.');
    if (hg.noteT > 0 && hg.note === 'cancel') return T('天線一動就<b>不算</b>了，再聽一次。', 'The antenna moved, so it <b>did not count</b>. Listen again.');
    if (hg.noteT > 0 && hg.note === 'dirty') return T('那一格是<b>橘色</b>的：記錄的時候還有地球的雜音。清乾淨，<b>同一個方向再記一次</b>。', 'That box is <b>orange</b>: Earth noise got into the recording. Clean up and <b>record that direction again</b>.');
    if (s.birds.filter((b) => b.st === 'sit').length >= 2) return T('<b>兩隻鴿子了！</b>再來一隻就要築巢，快點牠們！', '<b>Two pigeons!</b> One more and they will build a nest. Tap them, quick!');
    if (s.birds.some((b) => b.st === 'sit')) return T('有鴿子<b>坐進天線</b>了！<b>點牠</b>（或按 👏）趕走。', 'A pigeon is <b>sitting in the antenna</b>! <b>Tap it</b> (or press 👏) to shoo it.');
    if (s.drops.length) return T('天線上有<b>鴿子大便</b>！在天線口<b>來回刷</b>（或按住 🧽）。', 'There are <b>pigeon droppings</b> on the antenna! <b>Rub back and forth</b> on the mouth (or hold 🧽).');
    if (s.birds.some((b) => b.st === 'in')) return T('鴿子<b>飛過來</b>了！趁牠還沒坐下，<b>點牠</b>！', 'A pigeon is <b>flying in</b>! <b>Tap it</b> before it sits down!');
    if (p.heat > 0) return T('接收器<b>太熱</b>，自己也在沙沙響！按 <b>❄️</b> 倒液態氦。', 'The receiver is <b>too warm</b> and hissing by itself! Press <b>❄️</b> for liquid helium.');
    if (p.sun > 0) return T('天線<b>對到太陽</b>了，太陽也會發出微波！轉開一點。', 'The antenna is <b>pointing at the Sun</b>, which gives off microwaves too! Turn away a little.');
    if (M.filled(s) && M.allClean(s)) return T('<b>每一格都是一樣的數字！</b>不管方向、白天晚上都一樣，不是地球來的。按 <b>📣 宣布大發現</b>！', '<b>Every box shows the same number!</b> Any direction, day or night, the same: it is not from Earth. Press <b>📣 Announce</b>!');
    const need = lv.cells.map((c, i) => (!s.cells[i] || !s.cells[i].clean) && (c.when === 'any' || (c.when === 'day') === day));
    if (!need.some(Boolean)) return day ? T('白天的格子做完了，<b>等天黑</b>再記晚上的。趁現在顧好鴿子！', 'The daytime boxes are done. <b>Wait for dark</b> to record the night ones, and keep the pigeons away!') : T('晚上的格子做完了，<b>等天亮</b>。', 'The night boxes are done. <b>Wait for daylight</b>.');
    if (M.cellFor(s, lv) >= 0) return T('對準了！雜音條只剩 ❓ 了，按 <b>📏 聽一聽</b>！', 'Lined up! Only ❓ is left in the noise bar. Press <b>📏 Listen</b>!');
    return T('把天線轉到天空上<b>發亮的方向</b>（在天空上拖一拖，或按 ◀ ▶）。', 'Turn the antenna to a <b>glowing direction</b> in the sky (drag across the sky, or press ◀ ▶).');
  }
  function jobsTalk() {
    const j = jobNow();
    if (wj.stage === 'done') return T(`<b>八個工作都完成了！</b>你一次就派對了 ${wj.firstTry} 個。無線電波、微波、紅外線、可見光、X 光，都是同一個電磁波大家族，只是波長不一樣。`, `<b>All eight jobs done!</b> You got ${wj.firstTry} right on the first try. Radio waves, microwaves, infrared, visible light and X-rays are all one electromagnetic family, just with different wavelengths.`);
    if (wj.stage === 'anim') return T('波出發了……', 'The wave is on its way…');
    if (wj.last) return L(OUT[j.id][wj.last.wave]) + (wj.last.ok ? '' : T(' <b>換一種波試試！</b>', ' <b>Try another wave!</b>'));
    if (wj.i === 0) return T('電磁波是一個<b>大家族</b>：每一種都跑得跟光一樣快，只是<b>波長</b>不一樣，就像抖動的繩子，有的波浪長、有的波浪短。<b>點一種波，派它去工作！</b>', 'Electromagnetic waves are one <b>big family</b>: they all travel as fast as light, but their <b>wavelengths</b> differ, like a shaking rope with long or short wiggles. <b>Tap a wave to send it to work!</b>');
    return T('下一個工作來了！看看要找哪一種波幫忙。', 'Here comes the next job! Which wave should help?');
  }
  function starsHtml(n, max = 3) { return `<span class="stars" aria-label="${n} / ${max}">${Array.from({ length: max }, (_, k) => (k < n ? '★' : '<span class="off">★</span>')).join('')}</span>`; }
  function dexHtml() {
    return `<div class="dex"><h3>${T('發現紀錄卡', 'Discovery record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${hg.fresh === r.id ? ' fresh' : ''}${hg.showRec === r.id ? ' on' : ''}" aria-pressed="${hg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${r.year}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${hg.showRec && REC[hg.showRec] ? `<p class="fact">${REC[hg.showRec].ico} ${records.includes(hg.showRec) ? L(REC[hg.showRec].text) : T(`還沒拿到。${L(REC[hg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[hg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function waveDexHtml() {
    return `<div class="dex"><h3>${T('電磁波家族卡', 'Wave family cards')}<span>${waveCards.length} / ${M.WAVES.length}</span></h3>
      <div class="row wavecards">${M.WAVES.map((w) => { const got = waveCards.includes(w.id); return `<button type="button" data-wave-card="${w.id}" class="${got ? 'got' : 'locked'}${hg.showRec === 'w-' + w.id ? ' on' : ''}" aria-pressed="${hg.showRec === 'w-' + w.id}"><span class="big" style="font-size:24px">${got ? WAVE_TEXT[w.id].ico : '❔'}</span><span>${got ? L(WAVE_TEXT[w.id].name) : T('派對一次', 'Use it right')}</span></button>`; }).join('')}</div>
      ${hg.showRec && hg.showRec.startsWith('w-') ? (() => { const id = hg.showRec.slice(2), W = M.WAVES.find((w) => w.id === id); return `<p class="fact">${WAVE_TEXT[id].ico} ${waveCards.includes(id) ? T(`${L(WAVE_TEXT[id].name)}的波長：${L(W.real)}。`, `${L(WAVE_TEXT[id].name)}: wavelength ${L(W.real)}.`) : T('還沒拿到。把這種波派到對的工作，就會得到這張卡。', 'Not yet. Send this wave to the right job to get the card.')}</p>`; })() : ''}</div>`;
  }
  function waveSvg(id) {
    const W = M.WAVES.find((w) => w.id === id), k = 6.283 / (W.px * 0.28);
    let d = 'M0 9'; for (let x = 0; x <= 80; x += 1) d += ` L${x} ${(9 + Math.sin(x * k) * 6).toFixed(1)}`;
    return `<svg viewBox="0 0 80 18" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="${WAVE_TEXT[id].col === '#fff3a0' ? '#ffe85a' : WAVE_TEXT[id].col}" stroke-width="2"/></svg>`;
  }
  let huntKey = '', noteKey = '';
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    $('.stage')?.classList.toggle('jobs', tab === 'jobs');
    $('.stage')?.classList.toggle('free', tab === 'hunt' ? hg.stage !== 'play' : wj.stage === 'done');   // 手機：不在玩的時候畫布不黏在上面，捲到下面的清單不會被蓋住
    if (tab === 'hunt') {
      const lv = lvNow(), top = unlockedLevel(), st = hg.stage, s = hg.s;
      const tools = [];
      if (lv.pigeons) tools.push(`<button type="button" id="shoo" ${hg.demo ? 'disabled' : ''}><span class="big">👏</span>${T('趕鴿子', 'Shoo')}</button>`, `<button type="button" id="scrub" ${hg.demo ? 'disabled' : ''}><span class="big">🧽</span>${T('按住刷', 'Hold to scrub')}</button>`);
      if (lv.heat) tools.push(`<button type="button" id="cool" ${hg.demo ? 'disabled' : ''}><span class="big">❄️</span>${T('液態氦', 'Helium')}</button>`);
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🎧 ${T('開始聽！', 'Start listening!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `${M.filled(s) ? `<button class="cta announce${M.allClean(s) ? ' alert' : ''}" id="announce" type="button" ${hg.demo ? 'disabled' : ''}>📣 ${T('宣布大發現！', 'Announce the discovery!')}</button>` : ''}
          <div class="pad">
            <button class="pm hold" id="left" type="button" aria-label="${T('天線往左轉', 'Turn antenna left')}" ${hg.demo ? 'disabled' : ''}>◀</button>
            <button class="cta hear" id="listen" type="button" ${hg.demo ? 'disabled' : ''}>📏 ${T('聽一聽、記下來', 'Listen & record')}</button>
            <button class="pm hold" id="right" type="button" aria-label="${T('天線往右轉', 'Turn antenna right')}" ${hg.demo ? 'disabled' : ''}>▶</button>
          </div>
          ${tools.length ? `<div class="tools">${tools.join('')}</div>` : ''}
          <p class="keys">${T('鍵盤：← → 轉天線、空白鍵聽、↑ 趕鴿子、按住 ↓ 刷、C 冷卻、A 宣布', 'Keyboard: ← → turn, Space listen, ↑ shoo, hold ↓ scrub, C cool, A announce')}</p>` : ''}
        ${st === 'win' ? (hg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : `<div class="result"><div class="head"><span class="big">${lv.id === 'final' ? '🌌' : LEVEL_TEXT[lv.id].ico}</span><h3>${T(`第 ${hg.lv + 1} 關過關！`, `Level ${hg.lv + 1} cleared!`)} ${starsHtml(hg.stars)}${hg.newBest ? `<span class="new">${T('新紀錄', 'Best')}</span>` : ''}<small>${T(`用了 ${Math.round(hg.s.t)} 秒・髒記錄 ${hg.s.dirty} 次・趕走鴿子 ${hg.s.shooed} 次`, `${Math.round(hg.s.t)} s · ${hg.s.dirty} dirty recordings · ${hg.s.shooed} pigeons shooed`)}</small></h3></div></div>
      ${hg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[hg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[hg.lv + 1].id].name)} →`)}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：波長工作站 →', 'Next: the wave job station →')}</button>`}<button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`) : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔧 ${T('改好了，再聽一次', 'Fixed it, listen again')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        <div class="note"><h3>📝 ${T('任務單', 'Task sheet')}<span>${T('每一格都一樣，才是宇宙來的', 'All the same = from space')}</span></h3><div id="cells">${cellsHtml()}</div></div>
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" aria-pressed="${hg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${best[l.id] ? `<i>${'★'.repeat(best[l.id])}</i>` : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(hg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('jobs'));
      $('#listen')?.addEventListener('click', doMeasure);
      $('#announce')?.addEventListener('click', doAnnounce);
      $('#shoo')?.addEventListener('click', () => doShoo());
      $('#cool')?.addEventListener('click', doCool);
      bindHold($('#scrub'), (on) => { hg.held.scrub = on; });
      bindHold($('#left'), (on) => { hg.held.aim = on ? -1 : hg.held.aim === -1 ? 0 : hg.held.aim; if (on) hg.drag = null; });
      bindHold($('#right'), (on) => { hg.held.aim = on ? 1 : hg.held.aim === 1 ? 0 : hg.held.aim; if (on) hg.drag = null; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      huntKey = ''; noteKey = ''; updateHunt(true);
    } else {
      const j = jobNow(), J = JOB_TEXT[j.id], st = wj.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${jobsTalk()}</p></div>
        ${st !== 'done' ? `<div class="jobcard"><span class="big">${J.ico}</span><div><em>${T(`工作 ${wj.i + 1} / ${M.JOBS.length}`, `Job ${wj.i + 1} / ${M.JOBS.length}`)}</em><b>${L(J.name)}</b><span>${L(J.ask)}</span></div></div>
          <div class="waves" role="group" aria-label="${T('電磁波大家族（波長由長到短）', 'The wave family (long to short)')}">${M.WAVES.map((w) => { const tried = wj.tried.includes(w.id), right = st === 'result' && w.id === j.ok, wrong = wj.last && !wj.last.ok && wj.last.wave === w.id; return `<button type="button" data-wave="${w.id}" class="${right ? 'right' : wrong ? 'wrong' : tried ? 'tried' : ''}" ${st !== 'pick' ? 'disabled' : ''}><span class="big">${WAVE_TEXT[w.id].ico}</span>${L(WAVE_TEXT[w.id].name)}${waveSvg(w.id)}</button>`; }).join('')}</div>
          ${st === 'result' ? `<button class="cta next" id="nextjob" type="button">${wj.i < M.JOBS.length - 1 ? T('下一個工作 →', 'Next job →') : T('完成！ →', 'Finish! →')}</button>` : ''}` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🏅</span><div><b>${T('波長調度員', 'Wave dispatcher')}</b> ${starsHtml(M.jobStars(wj.firstTry))}<span>${T(`八個工作，一次就派對 ${wj.firstTry} 個`, `Eight jobs, ${wj.firstTry} right first time`)}</span></div></div><button class="ghost wide" id="jobsagain" type="button">⟲ ${T('再派一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${st === 'done' || wj.i > 0 || st === 'result' ? 'done' : ''}">${T('派對第一個工作', 'Get the first job right')}</li>
          <li class="${st === 'done' ? 'done' : ''}">${T('完成八個工作', 'Finish all eight jobs')}<em>${st === 'done' ? M.JOBS.length : wj.i + (st === 'result' ? 1 : 0)} / ${M.JOBS.length}</em></li>
          <li class="${waveCards.length >= M.WAVES.length ? 'done' : ''}">${T('收集五張電磁波家族卡', 'Collect all five wave cards')}<em>${waveCards.length} / ${M.WAVES.length}</em></li>
        </ul>
        ${waveDexHtml()}`;
      panel.querySelectorAll('[data-wave]').forEach((b) => { b.onclick = () => startSend(b.dataset.wave); });
      $('#nextjob')?.addEventListener('click', nextJob);
      $('#jobsagain')?.addEventListener('click', resetJobs);
      canvas?.setAttribute('aria-label', T(`波長工作站：${L(J.name)}。`, `Wave job station: ${L(J.name)}.`));
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { hg.showRec = hg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    panel.querySelectorAll('[data-wave-card]').forEach((b) => { const id = 'w-' + b.dataset.waveCard; b.onclick = () => { hg.showRec = hg.showRec === id ? null : id; pop(700, 0.06); renderPanel(); }; });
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
  function updateHunt(force = false) {
    if (tab !== 'hunt' || !$('#talk')) return;
    const s = hg.s, lv = lvNow();
    // 任務單全部填好（宣布按鈕要出現）時重畫整個面板
    if (playing() && !!$('#announce') !== M.filled(s)) { renderPanel(); return; }
    const talk = huntTalk();
    const key = `${talk}|${hg.stage}|${M.allClean(s)}|${!!s.listen}|${s.drops.length > 0}|${s.birds.some((b) => b.st === 'sit')}|${lv.heat && s.heat > M.HEAT_OK}`;
    if (key !== huntKey || force) {
      huntKey = key;
      if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
      $('#announce')?.classList.toggle('alert', M.allClean(s));
      $('#listen')?.classList.toggle('on', !!s.listen);
      $('#shoo')?.classList.toggle('alert', s.birds.some((b) => b.st === 'sit'));
      $('#scrub')?.classList.toggle('alert', s.drops.length > 0);
      $('#cool')?.classList.toggle('alert', lv.heat && s.heat > M.HEAT_OK);
    }
    const nk = `${s.cells.map((c) => (c ? `${c.clean}${Math.round(c.v)}` : '-')).join()}|${playing() ? M.cellFor(s, lv) : -1}|${M.isDay(s, lv)}|${hg.freshCell}|${lang}`;
    if (nk !== noteKey && $('#cells')) { noteKey = nk; $('#cells').innerHTML = cellsHtml(); }
    canvas?.setAttribute('aria-label', T(`號角天線，朝 ${Math.round(s.aim)} 度。耳機裡的沙沙聲 ${Math.round(M.noise(s, lv))}。`, `Horn antenna pointing at ${Math.round(s.aim)} degrees. Hiss in the headphones: ${Math.round(M.noise(s, lv))}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (hg.stage === 'play') resetHunt();
    tab = next; stopRoar(); $('#float').replaceChildren(); floats.length = 0; parts.length = 0;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('宇宙的第一聲啼哭', "The universe's first cry")}</p>
          <h1>${T('雜音偵探：<em>大霹靂</em>的回音', 'Hiss detective: the echo of the <em>Big Bang</em>')}</h1>
          <p class="sub">${T('1964 年，一座巨大的號角天線裡，有一個怎麼清都清不掉的沙沙聲。是城市？是鴿子？是太陽？當一次雜音偵探，找出它真正從哪裡來！', 'In 1964 a giant horn antenna picked up a hiss that would not go away. The city? The pigeons? The Sun? Be a hiss detective and find out where it really comes from!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="hunt" aria-selected="${tab === 'hunt'}"><span class="n">1</span><span class="t">📡 ${T('抓出神祕雜音', 'Mystery hiss')}<small>${T('趕鴿子、避太陽、記下雜音', 'Shoo pigeons, dodge the Sun, record')}</small></span></button>
          <button type="button" role="tab" data-tab="jobs" aria-selected="${tab === 'jobs'}"><span class="n">2</span><span class="t">🌈 ${T('波長工作站', 'Wave job station')}<small>${T('派對的波去工作', 'Send the right wave')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('號角天線', 'Horn antenna')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('大霹靂回音的三個祕密', 'Three secrets of the Big Bang\'s echo')}</h2>
          <div class="steps">
            <article><div class="ico">🌈</div><h3>${T('看不見的大家族', 'An invisible family')}</h3><p>${T('無線電波、微波、紅外線、可見光、X 光，都是電磁波大家族的成員，都跑得跟光一樣快，只是波長不一樣。我們的眼睛只看得見其中一小段：可見光。', 'Radio waves, microwaves, infrared, visible light and X-rays all belong to the electromagnetic family. They all travel as fast as light; only their wavelengths differ. Our eyes see just one small part: visible light.')}</p></article>
            <article><div class="ico">🐦</div><h3>${T('清不掉的雜音', 'The hiss that stayed')}</h3><p>${T('1964 年，貝爾實驗室的彭齊亞斯和威爾遜，用號角天線聽到一個清不掉的沙沙聲。對準紐約市沒有變、趕走鴿子刷掉大便還在，白天晚上、每個方向都一樣大聲。', 'In 1964 Arno Penzias and Robert Wilson of Bell Labs heard a hiss in their horn antenna that would not go away. Pointing at New York City changed nothing; it stayed after the pigeons and droppings were gone; and it was the same by day and night, in every direction.')}</p></article>
            <article><div class="ico">💥</div><h3>${T('宇宙的第一聲啼哭', "The universe's first cry")}</h3><p>${T('那是宇宙大約 38 萬歲時放出的光，走了大約 138 億年，被越變越大的宇宙拉長成微波，現在只有大約 2.7 K（零下 270 度）。1978 年，兩人因此得到諾貝爾物理獎。', 'It is light released when the universe was about 380,000 years old. After travelling for about 13.8 billion years, it has been stretched into microwaves by the growing universe and is now only about 2.7 K (minus 270 °C). In 1978 the two won the Nobel Prize in Physics.')}</p></article>
          </div>
          <p class="more">${T('老電視沒有節目時的「雪花」沙沙畫面裡，也有一小部分是這個宇宙微波背景喔！微波爐、雷達、手機和衛星也都在用電磁波。⚠️ 微波爐要和大人一起用，不要把金屬放進去。', 'Some of the snowy hiss on an old TV with no channel tuned in is this cosmic microwave background too! Microwave ovens, radar, phones and satellites all use electromagnetic waves. ⚠️ Use a microwave oven with a grown-up and never put metal in it.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：電磁波大家族、游離層、微波爐的水分子舞會、雷達，還有兩位科學家、一群鴿子和一場諾貝爾獎大發現。', 'This experiment game goes with this episode of Science Good Listen: the electromagnetic family, the ionosphere, the water-molecule dance in a microwave oven, radar, and two scientists, some pigeons and a Nobel Prize discovery.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的星星天文台島聽故事', 'Listen on Star Observatory Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); huntKey = ''; noteKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    // 畫布：點鴿子趕走、在天線口來回刷大便、在天空上拖一拖轉天線
    const pt = (e) => { const r = canvas.getBoundingClientRect(); return { x: wx(e.clientX - r.left), y: wy(e.clientY - r.top), px: e.clientX, py: e.clientY }; };
    let mode = null, lastPt = null;
    const aimAt = (p) => clamp(Math.atan2(p.x - P.x, P.y - p.y) / DEG, M.AIM_MIN, M.AIM_MAX);
    canvas.onpointerdown = (e) => {
      if (tab !== 'hunt') return;
      if (hg.stage === 'ready') { startGame(); return; }
      if (!playing() || hg.demo) return;
      ac(); const p = pt(e); lastPt = p;
      try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      // 鴿子（範圍放大，手指好點）
      let hit = null, bd = 52;
      for (const b of hg.s.birds) { if (b.st === 'out') continue; const q = birdPos(b), d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; hit = b; } }
      if (hit) { doShoo(hit.id); mode = 'none'; return; }
      const h = worldToHorn(p.x, p.y);
      if (hg.s.drops.length && h.y < -80 && h.y > MOUTH - 30 && Math.abs(h.x) < 64) { mode = 'rub'; hg.rub = 0.15; return; }
      mode = 'aim'; hg.drag = aimAt(p);
    };
    canvas.onpointermove = (e) => {
      if (!mode || !playing()) return;
      const p = pt(e);
      if (mode === 'aim') hg.drag = aimAt(p);
      else if (mode === 'rub' && lastPt && Math.hypot(p.px - lastPt.px, p.py - lastPt.py) > 2) hg.rub = 0.18;
      lastPt = p;
    };
    canvas.onpointerup = canvas.onpointercancel = () => { mode = null; lastPt = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：← → 轉天線、空白鍵或 Enter 聽、↑ 趕鴿子、按住 ↓ 刷、C 冷卻、A 宣布
  const isKey = (e, list) => list.includes(e.key);
  window.addEventListener('keydown', (e) => {
    if (tab !== 'hunt' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (playing() && !hg.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .tools button, #announce, .pad button')) return;
      if (isKey(e, ['ArrowLeft'])) { hg.keys.aim = -1; hg.drag = null; e.preventDefault(); }
      else if (isKey(e, ['ArrowRight'])) { hg.keys.aim = 1; hg.drag = null; e.preventDefault(); }
      else if (isKey(e, [' ', 'Enter'])) { if (!e.repeat) doMeasure(); e.preventDefault(); }
      else if (isKey(e, ['ArrowUp', 'p', 'P'])) { if (!e.repeat) doShoo(); e.preventDefault(); }
      else if (isKey(e, ['ArrowDown', 's', 'S'])) { hg.keys.scrub = true; e.preventDefault(); }
      else if (isKey(e, ['c', 'C'])) { if (!e.repeat) doCool(); e.preventDefault(); }
      else if (isKey(e, ['a', 'A'])) { if (!e.repeat && M.filled(hg.s)) doAnnounce(); e.preventDefault(); }
    } else if (hg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (isKey(e, ['ArrowLeft']) && hg.keys.aim === -1) hg.keys.aim = 0;
    if (isKey(e, ['ArrowRight']) && hg.keys.aim === 1) hg.keys.aim = 0;
    if (isKey(e, ['ArrowDown', 's', 'S'])) hg.keys.scrub = false;
  });
  window.addEventListener('blur', () => { hg.keys = { aim: 0, scrub: false }; hg.held = { aim: 0, scrub: false }; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'hunt') { stepHunt(dt); drawHunt(); } else { stepJobs(dt); drawJobs(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared.length) { hg.lv = unlockedLevel(); hg.s = M.start(hg.lv); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__cmbecho = { hg, wj, M, startGame, retry, demo, selectLevel, setTab, measure: doMeasure, shoo: doShoo, cool: doCool, announce: doAnnounce, send: startSend, nextJob, resetJobs, birdPos, hornToWorld, play(i) { if (i !== undefined) hg.lv = i; resetHunt(); hg.auto = true; startGame(); }, get records() { return records; }, get cleared() { return cleared; }, get waveCards() { return waveCards; }, get cam() { return cam; } };
})();
