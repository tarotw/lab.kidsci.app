'use strict';
// 太平洋大怒神——從側面看赤道太平洋的「海洋浴缸」：按住＝信風吹強，放開＝信風慢慢變弱。
// 信風把暖水吹到西邊、東邊湧升冷水、魚跟著冷水；太弱變聖嬰、太強變反聖嬰（太平洋大怒神）。
// 再到聖嬰研究站：海鬣蜥縮骨功、名字的由來、看海溫圖、溫躍層蹺蹺板（研究站）。規則和數字來自 ensolab-model.js。
(() => {
  const C = window.CONFIG, M = window.EnsolabModel;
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
  const sgn = (v, n = 1) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(n)}`;

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    trade: { ico: '🌬️', name: ['吹起信風', 'Start the trade winds'], short: ['信風', 'Trade wind'] },
    walker: { ico: '🌧️', name: ['不要太弱也不要太強', 'Not too weak, not too strong'], short: ['剛剛好', 'Just right'] },
    kelvin: { ico: '🌊', name: ['海底暖水波來了', 'The hidden warm wave'], short: ['暖水波', 'Warm wave'] },
    modoki: { ico: '🎯', name: ['暖水停在中間？', 'Warm water in the middle?'], short: ['中太平洋', 'Modoki'] },
    triple: { ico: '📅', name: ['2020–2023 三重反聖嬰', '2020–2023: triple-dip La Niña'], short: ['三重', 'Triple'] },
  };
  const READY = {
    trade: ['這是從側面看的<b>赤道太平洋</b>：左邊是印尼，右邊是秘魯。<b>按住</b>＝東風（信風）吹強，放開＝風慢慢變弱。信風把<b>暖水吹到西邊</b>，東邊的<b>冷水就湧上來</b>，魚跟著冷水來！讓秘魯漁民一整年都有魚抓。', 'This is the <b>equatorial Pacific</b> seen from the side: Indonesia on the left, Peru on the right. <b>Hold</b> = the east wind (trade wind) blows harder; let go and it slowly dies down. The trade wind <b>pushes warm water west</b>, so <b>cold water wells up</b> in the east, and the fish follow the cold water! Keep Peru’s fishers catching fish all year.'],
    walker: ['暖水上面的空氣會上升、下大雨，這個大圈圈叫<b>華克環流</b>。信風<b>太弱</b>＝聖嬰：印尼乾旱；信風<b>太強</b>＝反聖嬰：印尼淹大水！還有：東邊變暖，信風會<b>自己變更弱</b>。看下面的<b>黃色箭頭</b>，它告訴你海溫等一下會跑去哪裡。', 'Air rises over the warm water and pours down as rain: this big loop is the <b>Walker circulation</b>. Wind <b>too weak</b> = El Niño and drought in Indonesia; <b>too strong</b> = La Niña and floods! And when the east warms up, the trade wind <b>weakens all by itself</b>. Watch the <b>yellow arrow</b> below: it shows where the sea temperature is heading.'],
    kelvin: ['小心<b>西風爆發</b>！它會在海面下推出一個<b>暖水波</b>，慢慢往東走，大約 9 秒後到秘魯。要<b>提早</b>把信風吹強，暖水一到東邊才冷得下來。加拉巴哥的<b>海鬣蜥</b>也要靠冷水裡的海藻吃飽！', 'Watch out for <b>westerly wind bursts</b>! They push a <b>warm wave</b> under the sea surface that travels slowly east and reaches Peru about 9 seconds later. Blow the trade wind harder <b>early</b>, so the east stays cool when the warm water arrives. The Galápagos <b>marine iguanas</b> need the seaweed in cool water too!'],
    modoki: ['預報員的模擬器！現在風分成<b>西段</b>和<b>東段</b>兩個按鈕。照<b>預報卡</b>做出三種海溫：第一張是<b>中太平洋型聖嬰</b>（Modoki）：暖水停在<b>中間</b>，東邊還是冷的。在卡片的樣子停住 2.5 秒就過一張。', 'The forecaster’s simulator! The wind is now split into <b>west</b> and <b>east</b> buttons. Make the three sea patterns on the <b>forecast cards</b>. First up: a <b>central-Pacific El Niño</b> (Modoki): warm water stops in the <b>middle</b> while the east stays cold. Hold each pattern for 2.5 seconds.'],
    triple: ['真實事件！2020 年到 2023 年，反聖嬰連續<b>三個冬天</b>。跟著<b>歷史曲線</b>（綠色的框）走：信風要一直比平常強，每次快回到正常，又要再吹強。最後在 2023 年讓聖嬰回來。', 'A real event! From 2020 to 2023, La Niña lasted <b>three winters in a row</b>. Follow the <b>history line</b> (the green box): the trade winds stay stronger than normal, and every time the ocean drifts back to normal, blow harder again. At the end, in 2023, let El Niño come back.'],
  };
  const FAIL = {
    fish: ['<b>鯷魚不見了！</b>東邊的海水太暖，冷水湧不上來，漁船空空的。這就是<b>聖嬰</b>。', '<b>The anchovies are gone!</b> The eastern sea got too warm, cold water stopped welling up, and the boats came home empty. That is <b>El Niño</b>.'],
    dry: ['<b>印尼和澳洲乾旱、森林大火！</b>信風太弱，暖水和大雨都跑到東邊去了。', '<b>Drought and forest fires in Indonesia and Australia!</b> The trade wind was too weak, so the warm water and the rain moved east.'],
    wet: ['<b>印尼和澳洲大淹水！</b>信風太強，暖水在西邊堆太高，雨下個不停。這就是<b>反聖嬰</b>。', '<b>Floods in Indonesia and Australia!</b> The trade wind was too strong: warm water piled up in the west and the rain would not stop. That is <b>La Niña</b>.'],
    iguana: ['<b>海鬣蜥餓壞了！</b>加拉巴哥的海水太暖，海藻死掉，縮骨功也撐不住了。', '<b>The marine iguanas are starving!</b> The Galápagos sea got too warm, the seaweed died, and even shrinking could not save them.'],
    time: ['<b>時間到了！</b>預報卡還沒做完。', '<b>Time’s up!</b> The forecast cards are not finished.'],
    history: ['<b>歷史被改寫了！</b>你的海溫離真實的曲線太遠了。', '<b>You rewrote history!</b> Your sea temperature drifted too far from the real record.'],
  };
  const REC = {
    trade: { ico: '🌬️', name: ['信風和暖池', 'Trade winds and the warm pool'], date: ['50 cm', '50 cm'], how: ['過第 1 關', 'Clear level 1'], text: ['赤道太平洋常常吹<b>東風（信風）</b>，把溫暖的表層海水吹到西邊：印尼附近的海面比厄瓜多高大約<b>半公尺</b>，海溫也高好幾度，叫做<b>暖池</b>。東邊的海水被吹走，底下的<b>冷水湧上來</b>，帶來營養，養活秘魯的鯷魚。', 'The equatorial Pacific usually has <b>easterly trade winds</b> that pile warm surface water up in the west: the sea surface near Indonesia is about <b>half a metre higher</b> than near Ecuador and several degrees warmer, the <b>warm pool</b>. In the east, as surface water is blown away, <b>cold water wells up</b> from below, bringing the nutrients that feed Peru’s anchovies.'] },
    walker: { ico: '🌧️', name: ['華克環流', 'The Walker circulation'], date: ['↺', '↺'], how: ['過第 2 關', 'Clear level 2'], text: ['暖水上方的空氣變熱<b>上升</b>，變成雲和大雨；空氣在高空往東走，到東邊冷水上方<b>下沉</b>，很乾，再變成信風吹回西邊。這個大圈圈叫<b>華克環流</b>。東西溫差越大，信風越強；信風越強，溫差又越大，這叫<b>正回饋</b>。', 'Air over the warm water heats up and <b>rises</b> into clouds and heavy rain; high up it flows east, <b>sinks</b> as dry air over the cold east, and blows back west as the trade wind. This loop is the <b>Walker circulation</b>. The bigger the east–west difference, the stronger the trade wind, and the stronger the wind, the bigger the difference: a <b>positive feedback</b>.'] },
    kelvin: { ico: '🌊', name: ['海底暖水波', 'The hidden warm wave'], date: ['1997', '1997'], how: ['過第 3 關', 'Clear level 3'], text: ['西太平洋突然吹起<b>西風</b>（西風爆發），會推出一個在海面下往東走的<b>暖水波</b>（凱爾文波），大約兩、三個月走完太平洋。科學家用一整排<b>浮標</b>量海面下的溫度，看到暖水波就能提早預報。1997–98 年的<b>超級聖嬰</b>，就有好幾波這樣的暖水往東跑。', 'A sudden <b>westerly wind burst</b> in the western Pacific pushes a <b>warm wave</b> (a Kelvin wave) east beneath the surface, crossing the Pacific in about two to three months. Scientists measure below the surface with a whole line of <b>buoys</b>, so they can forecast early when they see one coming. During the 1997–98 <b>super El Niño</b>, several of these warm waves surged east.'] },
    modoki: { ico: '🎯', name: ['中太平洋型聖嬰', 'Central-Pacific El Niño'], date: ['2007', '2007'], how: ['過第 4 關', 'Clear level 4'], text: ['2007 年，日本科學家把一種新樣子的聖嬰叫做 <b>El Niño Modoki</b>：Modoki 是日文「<b>很像、但不一樣</b>」。暖水停在<b>太平洋中間</b>，東邊和西邊比較冷，雨下在不一樣的地方，讓天氣預報更難。', 'In 2007 Japanese scientists named a new kind of El Niño <b>El Niño Modoki</b>: Modoki is Japanese for “<b>similar, but different</b>”. The warm water sits in the <b>middle of the Pacific</b> with cooler water east and west, so the rain falls in different places and forecasting gets harder.'] },
    triple: { ico: '📅', name: ['三重反聖嬰', 'Triple-dip La Niña'], date: ['2020–23', '2020–23'], how: ['過第 5 關', 'Clear level 5'], text: ['2020 年秋天到 2023 年初，反聖嬰連續<b>三個冬天</b>，1950 年以來只發生過三次。2020 年大西洋有 <b>30 個命名風暴</b>，破紀錄；2022 年 2、3 月澳洲東部<b>大洪水</b>；非洲之角的雨季一次又一次落空，可能是 <b>40 年來最嚴重的乾旱</b>。2023 年聖嬰回來了。', 'From autumn 2020 to early 2023, La Niña lasted <b>three winters in a row</b>, which has happened only three times since 1950. The 2020 Atlantic season had a record <b>30 named storms</b>; eastern Australia had <b>huge floods</b> in February and March 2022; and in the Horn of Africa the rainy seasons failed again and again, probably the <b>worst drought in 40 years</b>. In 2023, El Niño returned.'] },
    elnino: { ico: '👦', name: ['聖嬰來了', 'El Niño arrives'], date: ['+1°C', '+1°C'], how: ['讓東太平洋變暖 1°C', 'Warm the east by 1°C'], text: ['<b>聖嬰</b>：信風變弱，西邊的暖水<b>倒灌</b>回東太平洋，湧升流抽上來的是溫水，<b>鯷魚不見了</b>。南美洲沿岸平常很乾，卻下起<b>暴雨</b>；印尼、澳洲反而<b>乾旱</b>、森林大火。大約每 2 到 7 年來一次。', '<b>El Niño</b>: the trade winds weaken and the warm water from the west <b>sloshes back</b> east. Upwelling now brings up warm water and the <b>anchovies vanish</b>. The usually dry South American coast gets <b>downpours</b>, while Indonesia and Australia suffer <b>drought</b> and forest fires. It comes about every 2 to 7 years.'] },
    lanina: { ico: '👧', name: ['反聖嬰來了', 'La Niña arrives'], date: ['−1°C', '−1°C'], how: ['讓東太平洋變冷 1°C', 'Cool the east by 1°C'], text: ['<b>反聖嬰</b>：信風特別強，西邊的暖池更暖、東邊更冷。印尼、澳洲<b>下大雨淹水</b>，美洲有些地方很乾；大西洋高空的風變弱（垂直風切變小），<b>颶風</b>比較容易長大。', '<b>La Niña</b>: the trade winds blow extra hard, the western warm pool gets warmer and the east colder. Indonesia and Australia get <b>floods</b> and parts of the Americas get dry; winds high over the Atlantic weaken (less vertical wind shear), so <b>hurricanes</b> grow more easily.'] },
    oops: { ico: '🎢', name: ['大怒神翻車了', 'The ride flipped'], date: ['失敗', 'Oops'], how: ['失敗一次（失敗也能拿到）', 'Fail once (you get this even for failing)'], text: ['真的世界裡<b>沒有人能控制信風</b>。科學家能做的是<b>觀測和預報</b>：太平洋赤道上有一整排浮標，每天量風和海溫，再用電腦模式提早幾個月預報聖嬰、反聖嬰，讓大家先準備。', 'In the real world <b>nobody can control the trade winds</b>. What scientists can do is <b>watch and forecast</b>: a line of buoys along the equatorial Pacific measures wind and sea temperature every day, and computer models forecast El Niño and La Niña months ahead so people can prepare.'] },
    iguana: { ico: '🦎', name: ['海鬣蜥縮骨功', 'The shrinking iguana'], date: ['−20%', '−20%'], how: ['研究站：縮骨功', 'Lab: shrinking'], text: ['加拉巴哥的<b>海鬣蜥</b>只吃海裡的紅藻、綠藻。聖嬰時海水變暖、海藻死掉，牠們的身體會<b>縮短</b>，最多大約 <b>20%</b>（6、7 公分），吃得比較少；食物回來後再<b>長回去</b>。2000 年的研究發現連骨頭好像都變短了，縮比較多的活得比較久；怎麼做到的，科學家還在研究。', 'Galápagos <b>marine iguanas</b> eat only red and green seaweed in the sea. In El Niño years the water warms, the seaweed dies, and their bodies <b>shrink</b> by up to about <b>20%</b> (6 or 7 cm), so they need less food; when food returns they <b>grow back</b>. A 2000 study found that even their bones seemed to shorten, and those that shrank more survived longer. Exactly how they do it is still being studied.'] },
    name: { ico: '🎄', name: ['聖嬰的名字', 'Where the name comes from'], date: ['1600s', '1600s'], how: ['研究站：名字', 'Lab: the name'], text: ['1600 年代，南美洲的漁民發現：有些年<b>聖誕節前後</b>會來一股溫暖的海流，魚就抓不到了。他們叫它 <b>El Niño</b>，西班牙文「<b>小男孩</b>」，指聖嬰耶穌。後來冷的那一邊叫 <b>La Niña</b>，「<b>小女孩</b>」。', 'In the 1600s, South American fishers noticed that in some years a warm current arrived <b>around Christmas</b> and the fish disappeared. They called it <b>El Niño</b>, Spanish for “<b>the little boy</b>”, meaning the Christ child. The cold side was later named <b>La Niña</b>, “<b>the little girl</b>”.'] },
    map: { ico: '🗺️', name: ['看懂海溫圖', 'Reading sea maps'], date: ['±0.5°C', '±0.5°C'], how: ['研究站：海溫圖', 'Lab: sea maps'], text: ['科學家看的海溫圖，畫的是「<b>比平常暖或冷多少</b>」。東太平洋紅一大片＝聖嬰；一條藍色的冷舌頭往西伸＝反聖嬰；中間紅、兩邊藍＝中太平洋型。中太平洋的「尼諾 3.4 區」連續好幾個月比平常高 <b>0.5°C</b> 以上，就算聖嬰。', 'The sea maps scientists use show <b>how much warmer or colder than normal</b> the water is. A big red patch in the east = El Niño; a blue cold tongue stretching west = La Niña; red in the middle and blue on both sides = central-Pacific type. When the “Niño 3.4” region stays <b>0.5°C</b> or more above normal for several months, it counts as El Niño.'] },
    seesaw: { ico: '⚖️', name: ['溫躍層蹺蹺板', 'The thermocline seesaw'], date: ['60 m', '60 m'], how: ['研究站：蹺蹺板', 'Lab: seesaw'], text: ['<b>溫躍層</b>是上面暖水和下面冷水的交界，像一塊蹺蹺板：信風強，西邊深、<b>東邊淺</b>，湧升流抽到冷水；信風弱，東邊溫躍層<b>變深</b>，抽上來的是溫水，海面冷不下來。東邊一變暖，信風又更弱，越來越暖：這是 1969 年科學家 <b>Bjerknes</b> 提出的海氣回饋。', 'The <b>thermocline</b> is the boundary between warm water above and cold water below, like a seesaw: with strong trade winds it is deep in the west and <b>shallow in the east</b>, so upwelling brings up cold water. With weak winds the eastern thermocline <b>sinks</b>, upwelling brings up warm water, and the surface cannot cool. Once the east warms, the wind weakens further and it warms even more: the ocean–air feedback described by <b>Bjerknes</b> in 1969.'] },
  };
  const ST_TEXT = {
    iguana: { ico: '🦎', name: ['縮骨功', 'Shrinking'] },
    name: { ico: '🎄', name: ['名字', 'The name'] },
    map: { ico: '🗺️', name: ['海溫圖', 'Sea maps'] },
    seesaw: { ico: '⚖️', name: ['蹺蹺板', 'Seesaw'] },
  };
  const PAT = {
    elnino: { ico: '🔴', name: ['聖嬰（東太平洋型）', 'El Niño (eastern)'], short: ['聖嬰', 'El Niño'], bar: [0, 0.6, 1.6] },
    lanina: { ico: '🔵', name: ['反聖嬰', 'La Niña'], short: ['反聖嬰', 'La Niña'], bar: [0.2, -0.6, -1.6] },
    modoki: { ico: '🟠', name: ['中太平洋型聖嬰', 'Central-Pacific El Niño'], short: ['中太平洋型', 'Modoki'], bar: [-0.4, 1.2, -0.6] },
    normal: { ico: '⚪', name: ['正常', 'Normal'], short: ['正常', 'Normal'], bar: [0, 0, 0] },
    mixed: { ico: '❔', name: ['說不上來', 'Unclear'], short: ['說不上來', 'Unclear'], bar: [0, 0, 0] },
  };
  const NEWS_TEXT = {
    hurricane: ['🌀 2020：大西洋 30 個命名風暴，破紀錄！', '🌀 2020: a record 30 Atlantic named storms!'],
    africa: ['🏜️ 非洲之角：雨季又落空了', '🏜️ Horn of Africa: the rains fail again'],
    australia: ['🌊 2022：澳洲東部大洪水', '🌊 2022: huge floods in eastern Australia'],
    third: ['3️⃣ 第三個反聖嬰冬天！', '3️⃣ A third La Niña winter!'],
    over: ['👋 2023：反聖嬰結束了', '👋 2023: La Niña is over'],
    nino23: ['👦 2023：聖嬰回來了！', '👦 2023: El Niño is back!'],
  };
  const NAME_TEXT = {
    when: { q: ['秘魯的漁民發現，溫暖的海流常常在什麼時候來？', 'When did Peru’s fishers notice the warm current usually arrived?'], a: [['🎄 聖誕節前後', '🎄 Around Christmas'], ['🥮 中秋節', '🥮 At the Moon Festival'], ['🎂 漁民生日', '🎂 On fishers’ birthdays']] },
    boy: { q: ['El Niño 是西班牙文，意思是？', 'El Niño is Spanish. What does it mean?'], a: [['👦 小男孩（聖嬰耶穌）', '👦 The little boy (the Christ child)'], ['🐉 大海怪', '🐉 Sea monster'], ['🍲 熱湯', '🍲 Hot soup']] },
    girl: { q: ['冷的那一邊叫 La Niña，意思是？', 'The cold side is La Niña. What does that mean?'], a: [['👧 小女孩', '👧 The little girl'], ['🧊 冰塊', '🧊 Ice cube'], ['👵 老奶奶', '👵 Grandma']] },
    modoki: { q: ['中太平洋型聖嬰叫 Modoki，這個日文是什麼意思？', 'The central-Pacific type is called Modoki. What does the Japanese word mean?'], a: [['🪞 很像、但不一樣', '🪞 Similar, but different'], ['🔥 非常熱', '🔥 Very hot'], ['🌀 颱風', '🌀 Typhoon']] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-ensolab-records', []).filter((k) => REC[k]);
  let best = load('kidsci-ensolab-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-ensolab-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, result: null, flash: 0, pred: 0, predT: 0, trail: [], inp: { w: false, e: false }, finishedAt: 0 };
  const held = new Map();   // 誰正在按：按鈕、畫面上的手指、鍵盤 → 'both'、'w'、'e'
  const shuffle = (n) => { const o = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const rs = {
    st: 'iguana',
    iguana: { g: null, act: 0, tries: 0 },
    name: { i: 0, ans: null, order: shuffle(3) },
    map: { i: 0, right: 0, ans: null, order: [], cur: null },
    seesaw: { wind: 1.4, tried: {}, pump: null, q: 0, ans: null },
  };
  function newMapOrder() { const o = shuffle(M.MAPS.length); return o; }
  rs.map.order = newMapOrder(); rs.map.cur = M.MAPS[rs.map.order[0]];
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-ensolab-records', records);
    return true;
  }

  // ---------- 聲音 ----------
  const audio = { on: true, ctx: null, out: null, noise: null, wind: null, windG: null, windF: null };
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
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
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
  /** 一直在的風聲：風越強越大聲。 */
  function windSound(level) {
    const a = audio.on ? audio.ctx : null; if (!a) return;
    try {
      if (!audio.wind) {
        const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
        src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.Q.value = 0.6; f.frequency.value = 500; g.gain.value = 0;
        src.connect(f).connect(g).connect(audio.out); src.start();
        audio.wind = src; audio.windG = g; audio.windF = f;
      }
      const t = a.currentTime;
      audio.windG.gain.setTargetAtTime(level * 0.05, t, 0.15);
      audio.windF.frequency.setTargetAtTime(350 + level * 450, t, 0.2);
    } catch { /* 沒關係 */ }
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.4, 0.18, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); setTimeout(() => ding(), 520); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }
  const whoosh = () => hiss(1400, 250, 0.6, 0.12);
  const splash = () => { hiss(900, 200, 0.5, 0.1); tone('sine', 300, 90, 0.4, 0.08); };
  const thunder = () => { hiss(300, 60, 1.1, 0.16); tone('sine', 80, 40, 0.9, 0.1); };
  const wrong = () => { tone('square', 220, 160, 0.2, 0.05); buzz(30); };

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 520;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function text(str, x, y, { size = 14, color = '#fff', align = 'center', weight = 800, outline = 'rgba(8,14,24,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = Math.max(3, size / 4); ctx.strokeStyle = outline; ctx.strokeText(str, x, y); }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function chip(str, x, y, { align = 'left', size = 13, color = '#fff', bg = 'rgba(8,14,24,.78)', maxW = 9999 } = {}) {
    ctx.font = `800 ${size}px ${FONT}`; let s = str;
    while (ctx.measureText(s).width + 16 > maxW && s.length > 4) s = s.slice(0, -2) + '…';
    const w = ctx.measureText(s).width + 16, h = size + 10;
    const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    ctx.fillStyle = bg; rrect(x0, y, w, h, h / 2); ctx.fill();
    text(s, x0 + w / 2, y + h / 2 + 0.5, { size, color, outline: null });
    return w;
  }
  function floatText(str, px, py, big = false, cls = '') {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1700); return; }
    if (live.length > 3) live[0].remove();
    const el = document.createElement('span'); el.dataset.t = str; el.textContent = str; if (big) el.className = 'big'; if (cls) el.classList.add(cls);
    if (big) live.forEach((o) => { if (!o.classList.contains('big')) o.remove(); });
    else if (live.some((o) => o.classList.contains('big'))) return; // 大字還在時，小字先不出來
    let top = clamp(py, 70, Math.max(70, ch - 60));
    el.style.left = `${clamp(px, 120, cw - 120)}px`; el.style.top = `${top}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1700);
    // 太長的字換行，並整個留在畫面裡（不要被左右邊切掉）
    if (el.offsetWidth > cw - 24) el.classList.add('wrap');
    const half = el.offsetWidth / 2 + 10;
    el.style.left = `${clamp(px, half, Math.max(half, cw - half))}px`;
    // 不要跟畫面上還在的字疊在一起：疊到就往下移，移不下就把舊的拿掉
    const others = [...box.children].filter((o) => o !== el);
    const hit = () => { const r = el.getBoundingClientRect(); return others.find((o) => { const q = o.getBoundingClientRect(); return r.left < q.right && q.left < r.right && r.top < q.bottom + 4 && q.top < r.bottom + 4; }); };
    for (let i = 0; i < 4 && hit(); i++) { top += 40; el.style.top = `${top}px`; }
    for (let o = hit(); o; o = hit()) o.remove();
  }
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.2; } else if (p.kind === 'smoke') { p.vx *= 1 - dt; p.r += dt * 6; }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else { ctx.globalAlpha = p.kind === 'smoke' ? a * 0.45 : a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y, n = 90) {
    const cols = ['#ffd56a', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
  }
  function sparks(x, y, col, n = 14) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 160); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.7), col); } }

  // ---------- 顏色 ----------
  const TSTOPS = [[17, [24, 60, 140]], [21, [36, 120, 200]], [24, [90, 200, 205]], [26, [170, 220, 160]], [27.4, [246, 205, 92]], [28.6, [244, 130, 60]], [30, [214, 60, 50]]];
  function tempRGB(t) {
    if (t <= TSTOPS[0][0]) return TSTOPS[0][1];
    for (let i = 1; i < TSTOPS.length; i++) if (t <= TSTOPS[i][0]) { const [a, ca] = TSTOPS[i - 1], [b, cb] = TSTOPS[i], k = (t - a) / (b - a); return ca.map((v, j) => Math.round(lerp(v, cb[j], k))); }
    return TSTOPS[TSTOPS.length - 1][1];
  }
  const tempCol = (t, a = 1) => { const c = tempRGB(t); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
  /** 海溫距平的顏色：藍（冷）—白—紅（暖）。 */
  function anomCol(v, a = 1) {
    const k = clamp(v / 2, -1, 1);
    const c = k >= 0 ? [lerp(240, 225, k), lerp(240, 60, k), lerp(235, 45, k)] : [lerp(240, 40, -k), lerp(240, 110, -k), lerp(235, 225, -k)];
    return `rgba(${c.map(Math.round).join(',')},${a})`;
  }

  // ---------- 玩法一：太平洋大怒神 ----------
  const DT = 1 / 60;
  const lvNow = () => M.level(cg.lv);
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, demo: false, auto: false, flash: 0, result: null, pred: 0, predT: 0, trail: [], inp: { w: false, e: false } });
    held.clear(); parts.length = 0; cg.pred = cg.s.E;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetGame(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startGame(mode) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetGame();
    cg.auto = mode === 'auto'; cg.demo = mode === 'demo';
    cg.s = M.start(cg.lv); cg.pred = cg.s.E;
    cg.stage = 'play'; cg.showRec = null; cg.fresh = null; held.clear();
    tone('sine', 300, 700, 0.3, 0.08); whoosh(); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play' || performance.now() - cg.finishedAt < 350) return; cg.tries++; resetGame(); startGame(); }
  function demo() { if (cg.stage === 'play') return; resetGame(); startGame('demo'); }
  function nextLevel() { if (performance.now() - cg.finishedAt < 350) return; selectLevel(cg.lv + 1); }
  function finish(res) {
    const s = cg.s; cg.endT = 0; cg.result = res; held.clear(); cg.finishedAt = performance.now();
    if (res === 'done') {
      cg.stage = 'top'; cg.stars = M.stars(s);
      confetti(cw / 2, ch * 0.4); fanfare(); cg.flash = 0.5;
      floatText({ trade: T('🐟 滿載而歸！', '🐟 Full nets!'), walker: T('🌈 風調雨順！', '🌈 Just right!'), kelvin: T('🌊 擋住暖水波了！', '🌊 Warm wave tamed!'), modoki: T('🎯 預報成功！', '🎯 Forecast done!'), triple: T('📅 重現歷史！', '📅 History replayed!') }[lvNow().id], cw / 2, ch * 0.3, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest || cg.auto) { best[cg.lv] = Math.max(best[cg.lv] || 0, cg.stars); if (!cg.auto) save('kidsci-ensolab-stars', best); }
        if (!cg.auto) unlock(['trade', 'walker', 'kelvin', 'modoki', 'triple'][cg.lv]);
      }
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.5;
      if (res === 'wet' || res === 'dry') thunder();
      floatText({ fish: T('🐟 魚不見了！', '🐟 No fish!'), dry: T('🔥 乾旱大火！', '🔥 Drought and fire!'), wet: T('🌊 大淹水！', '🌊 Floods!'), iguana: T('🦎 海鬣蜥餓壞了！', '🦎 Starving iguanas!'), time: T('⏰ 時間到！', '⏰ Time’s up!'), history: T('📜 歷史被改寫了！', '📜 History rewritten!') }[res], cw / 2, ch * 0.3, true);
      if (!cg.demo && !cg.auto) unlock('oops');
    }
    renderPanel();
  }
  function inputNow() {
    let w = false, e = false;
    for (const v of held.values()) { if (v === 'both' || v === 'w') w = true; if (v === 'both' || v === 'e') e = true; }
    return lvNow().two ? { w, e } : { w: w || e, e: w || e };
  }
  function onEvents(ev, s) {
    const G = geo();
    for (const e of ev) {
      if (e === 'wwb') { whoosh(); floatText(T('💨 西風爆發！', '💨 Westerly wind burst!'), G.X(0.25), G.top + 40); }
      else if (e === 'arrive') { splash(); floatText(T('🌊 暖水波到東邊了！', '🌊 The warm wave reached the east!'), G.X(0.75), G.yS + 30); }
      else if (e === 'nino') { thunder(); floatText(T('👦 聖嬰來了！', '👦 El Niño!'), G.X(0.7), G.top + (lvNow().track ? 110 : 50)); if (!cg.demo && !cg.auto && unlock('elnino')) renderPanel(); }
      else if (e === 'nina') { splash(); floatText(T('👧 反聖嬰來了！', '👧 La Niña!'), lvNow().track ? G.X(0.6) : G.X(0.3), G.top + (lvNow().track ? 110 : 50)); if (!cg.demo && !cg.auto && unlock('lanina')) renderPanel(); }
      else if (e === 'card') { ding(); buzz(40); cg.flash = 0.2; confetti(cw / 2, G.top + 40, 40); floatText(T('✅ 做到了！', '✅ Got it!'), cw / 2, ch * 0.32, true); renderPanel(); }
      else if (e.startsWith('news:')) { const id = e.slice(5); pop(700, 0.1); floatText(L(NEWS_TEXT[id]), cw / 2, ch * 0.5, true, 'news'); }
    }
  }
  function stepGame(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt);
    const s = cg.s;
    if (cg.stage !== 'play') { if (cg.stage !== 'ready') cg.endT += dt; windSound(0); return; }
    const auto = cg.demo || cg.auto;
    cg.acc += dt * (cg.auto ? 2 : 1);
    while (cg.acc >= DT && cg.stage === 'play') {
      cg.acc -= DT;
      const inp = auto ? M.autopilot(s) : inputNow();
      cg.inp = inp;
      M.step(s, inp, DT);
      if (s.ev.length) onEvents(s.ev, s);
      if (s.res) { finish(s.res); break; }
    }
    cg.predT -= dt;
    if (cg.predT <= 0 && cg.stage === 'play') { cg.predT = 0.15; cg.pred = M.predictE(s, null, null, 2.4); }
    if (!cg.trail.length || s.t - cg.trail[cg.trail.length - 1][0] > 0.25) cg.trail.push([s.t, s.E]);
    // 煙和雨滴
    const G = geo();
    if (s.tr.dry > 35 || s.R < -1.3) { if (Math.random() < dt * 10) puff(rnd(4, G.xL - 4), G.yS - 20, rnd(-6, 6), rnd(-30, -18), 'smoke', rnd(4, 8), 2.2, '#8a8f96'); }
    windSound(cg.stage === 'play' ? (s.tw + s.te) / 2 : 0);
    updatePlay();
  }

  // ---------- 畫「太平洋大怒神」 ----------
  /** 畫面的位置：x 0..1 → 海洋的左右，深度（公尺）→ 上下。 */
  function geo() {
    const top = narrow ? 40 : 46, yB = ch - (narrow ? 64 : 70), sceneH = yB - top;
    const yS = top + sceneH * 0.42, xL = cw * (narrow ? 0.1 : 0.085), xR = cw * (narrow ? 0.9 : 0.915);
    const X = (x) => xL + x * (xR - xL), D = (d) => yS + (d / 300) * (yB - yS - 4);
    const eta = (h) => -(h - M.H0) / 140 * Math.min(9, sceneH * 0.03);
    return { top, yB, sceneH, yS, xL, xR, X, D, eta };
  }
  const cellAt = (x) => clamp(Math.floor(x * M.N), 0, M.N - 1);
  /** 最暖的海水在哪裡：雲和雨就在那裡（華克環流上升的地方）。 */
  function convX(s) { let sw = 0, sx = 0; for (let i = 0; i < M.N; i++) { const w = Math.max(0, s.T[i] - 27.2) ** 2; sw += w; sx += w * M.XS[i]; } return sw > 0.01 ? sx / sw : 0.5; }
  function cloud(x, y, r, dark = 0) {
    ctx.fillStyle = `rgb(${lerp(240, 120, dark) | 0},${lerp(244, 130, dark) | 0},${lerp(250, 150, dark) | 0})`;
    for (const [dx, dy, k] of [[-1, 0.2, 0.7], [-0.4, -0.25, 0.9], [0.35, -0.1, 0.85], [0.95, 0.25, 0.65], [0, 0.35, 0.8]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, r * k, 0, 7); ctx.fill(); }
  }
  function rain(x, y0, y1, w, n, col = 'rgba(170,210,255,.7)') {
    ctx.strokeStyle = col; ctx.lineWidth = 1.5;
    for (let i = 0; i < n; i++) { const xx = x + ((i * 37.7) % w) - w / 2, ph = (time * 2.2 + i * 0.37) % 1, y = lerp(y0, y1, ph); ctx.beginPath(); ctx.moveTo(xx, y); ctx.lineTo(xx - 2, y + 8); ctx.stroke(); }
  }
  function drawSky(s, G) {
    const g = ctx.createLinearGradient(0, 0, 0, G.yS);
    const dry = clamp((-s.R - 0.4) / 1.6, 0, 1);
    g.addColorStop(0, '#2a6aa8'); g.addColorStop(1, dry > 0.3 ? '#c9b38a' : '#9fd0ea');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, G.yS + 2);
    // 太陽在乾乾的東邊
    ctx.fillStyle = 'rgba(255,230,120,.9)'; ctx.beginPath(); ctx.arc(G.X(0.86), G.top + G.sceneH * 0.12, narrow ? 10 : 14, 0, 7); ctx.fill();
  }
  function drawWalker(s, G) {
    const xc = convX(s), str = clamp(s.grad / M.GRAD0, 0.15, 1.8), sink = Math.max(xc + 0.2, 0.84);
    const yTop = G.top + G.sceneH * 0.1, yLow = G.yS - G.sceneH * 0.1;
    ctx.save(); ctx.setLineDash([8, 7]); ctx.lineDashOffset = -time * 24 * str; ctx.lineWidth = 2.5; ctx.strokeStyle = `rgba(255,255,255,${0.25 + 0.25 * Math.min(1, str)})`;
    ctx.beginPath(); ctx.moveTo(G.X(xc), yLow); ctx.lineTo(G.X(xc), yTop); ctx.lineTo(G.X(sink), yTop); ctx.lineTo(G.X(sink), yLow); ctx.stroke();
    ctx.restore();
    // 上升（雲和雨）
    const cr = (narrow ? 13 : 19) * (0.7 + 0.45 * Math.min(1.4, str));
    rain(G.X(xc), yTop + cr * 0.8, G.yS, cr * 2.4, Math.round(8 * str), 'rgba(200,225,255,.75)');
    cloud(G.X(xc), yTop + cr * 0.2, cr, clamp(str - 0.8, 0, 0.6));
    text('⬆', G.X(xc) + cr * 1.5, (yTop + yLow) / 2, { size: narrow ? 12 : 15, color: 'rgba(255,255,255,.8)', outline: null });
    text('⬇', G.X(sink) + 10, (yTop + yLow) / 2, { size: narrow ? 12 : 15, color: 'rgba(255,255,255,.6)', outline: null });
    const Lv = lvNow();
    if (!Lv.cards && !Lv.track && cg.stage !== 'top' && cg.stage !== 'fail' && !$('#float')?.children.length) text(T('華克環流', 'Walker circulation'), G.X((xc + sink) / 2), yTop - 10, { size: narrow ? 10.5 : 12, color: 'rgba(255,255,255,.85)' });
  }
  function drawWind(s, G) {
    const rows = [G.yS - (narrow ? 12 : 16), G.yS - (narrow ? 26 : 34)];
    rows.forEach((y, r) => {
      const n = narrow ? 9 : 14;
      for (let k = 0; k < n; k++) {
        const u = ((k / n) + r * 0.05 - time * 0.07 * (0.4 + (s.tw + s.te) / 2)) % 1, x = (u + 1) % 1;
        const tau = M.windAt(x, s.tw, s.te); if (tau < 0.08) continue;
        const px = G.X(x), len = 8 + 12 * Math.min(1.6, tau);
        ctx.strokeStyle = `rgba(255,255,255,${clamp(0.25 + tau * 0.4, 0, 0.95)})`; ctx.lineWidth = 1.5 + tau * 1.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(px + len, y); ctx.lineTo(px, y); ctx.moveTo(px + 5, y - 4); ctx.lineTo(px, y); ctx.lineTo(px + 5, y + 4); ctx.stroke();
      }
    });
    if (s.gust > 0) {
      for (let k = 0; k < 6; k++) {
        const u = (k / 6 + time * 0.18) % 1, px = G.X(u * 0.55), y = rows[1] - 14 + (k % 2) * 10;
        ctx.strokeStyle = 'rgba(255,120,90,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px - 18, y); ctx.lineTo(px, y); ctx.moveTo(px - 6, y - 5); ctx.lineTo(px, y); ctx.lineTo(px - 6, y + 5); ctx.stroke();
      }
      text(T('💨 西風爆發', '💨 Westerly burst'), G.X(0.3), rows[1] - 30, { size: narrow ? 12 : 15, color: '#ffb4a0' });
    }
    if (lvNow().two) {
      ctx.save(); ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(G.X(0.63), G.yS - 60); ctx.lineTo(G.X(0.63), G.yS); ctx.stroke(); ctx.restore();
      chip(`${T('西段', 'West')} ${s.tw.toFixed(1)}×`, G.X(0.3), G.yS - (narrow ? 50 : 62), { align: 'center', size: narrow ? 11 : 13, color: cg.inp.w ? '#ffe08a' : '#fff' });
      chip(`${T('東段', 'East')} ${s.te.toFixed(1)}×`, G.X(0.8), G.yS - (narrow ? 50 : 62), { align: 'center', size: narrow ? 11 : 13, color: cg.inp.e ? '#ffe08a' : '#fff' });
    }
  }
  function drawOcean(s, G) {
    // 深處的冷水
    const dg = ctx.createLinearGradient(0, G.yS, 0, G.yB);
    dg.addColorStop(0, '#1f5590'); dg.addColorStop(1, '#0a1a38');
    ctx.fillStyle = dg; ctx.fillRect(G.xL - 2, G.yS - 12, G.xR - G.xL + 4, G.yB - G.yS + 12);
    // 暖水層：海面到溫躍層，顏色是海面溫度
    const hx = [], sy = [], ty = [];
    for (let i = 0; i < M.N; i++) { const x = M.XS[i], he = s.h[i] + M.bumpAt(s, x); hx.push(G.X(x)); sy.push(G.yS + G.eta(s.h[i]) + Math.sin(time * 2 + i * 0.9) * 0.8); ty.push(G.D(he)); }
    const gg = ctx.createLinearGradient(G.xL, 0, G.xR, 0);
    for (let i = 0; i < M.N; i++) gg.addColorStop(M.XS[i], tempCol(s.T[i]));
    ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(G.xL - 2, sy[0]);
    for (let i = 0; i < M.N; i++) ctx.lineTo(hx[i], sy[i]);
    ctx.lineTo(G.xR + 2, sy[M.N - 1]); ctx.lineTo(G.xR + 2, ty[M.N - 1]);
    for (let i = M.N - 1; i >= 0; i--) ctx.lineTo(hx[i], ty[i]);
    ctx.lineTo(G.xL - 2, ty[0]); ctx.closePath(); ctx.fill();
    // 溫躍層（青線）
    ctx.strokeStyle = '#8ff3ff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(G.xL, ty[0]); for (let i = 0; i < M.N; i++) ctx.lineTo(hx[i], ty[i]); ctx.lineTo(G.xR, ty[M.N - 1]); ctx.stroke();
    const li = Math.round(M.N * 0.42); text(T('溫躍層', 'Thermocline'), hx[li], ty[li] + 12, { size: narrow ? 10.5 : 12, color: '#bff8ff' });
    // 海面
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(G.xL, sy[0]); for (let i = 0; i < M.N; i++) ctx.lineTo(hx[i], sy[i]); ctx.lineTo(G.xR, sy[M.N - 1]); ctx.stroke();
    // 東邊的湧升流：抽上來的水是冷（青）還是溫（橘）？
    const strE = clamp(s.te / 1.2, 0, 1.4);
    for (let i = 21; i < M.N; i += 2) {
      const he = s.h[i] + M.bumpAt(s, M.XS[i]), warm = he > M.PUMP_DEPTH;
      for (let k = 0; k < 2; k++) {
        const ph = (time * (0.25 + 0.35 * strE) + k / 2 + i * 0.13) % 1, y = lerp(G.D(Math.max(he + 40, 110)), sy[i] + 5, ph), x = hx[i];
        ctx.globalAlpha = clamp(strE, 0, 1) * Math.sin(ph * Math.PI) * 0.95;
        ctx.fillStyle = warm ? '#ffb36b' : '#9ff0ff';
        ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x - 4, y + 2); ctx.lineTo(x + 4, y + 2); ctx.closePath(); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    // 海底暖水波
    for (const p of s.waves) {
      const i = cellAt(p.x), x = G.X(p.x), y = G.D(s.h[i] + p.amp * 0.6), a = clamp(p.amp / 60, 0.2, 1);
      const rg = ctx.createRadialGradient(x, y, 2, x, y, 34); rg.addColorStop(0, `rgba(255,150,70,${0.7 * a})`); rg.addColorStop(1, 'rgba(255,150,70,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.fill();
      if (!p.arrived) {
        const eta = Math.max(0, (0.86 - p.x) / M.KV);
        const lab = T(`🌊 暖水波 → ${Math.ceil(eta)} 秒`, `🌊 Warm wave → ${Math.ceil(eta)} s`), sz = narrow ? 11 : 12.5;
        ctx.font = `800 ${sz}px ${FONT}`; const hw = ctx.measureText(lab).width / 2 + 10;
        const right = G.X(0.86) - 4; // 東邊的山擋住之前
        chip(lab, clamp(x, G.xL + hw + 4, Math.max(G.xL + hw + 4, right - hw)), Math.min(y + 18, G.yB - 22), { align: 'center', size: sz, color: '#ffd2a8' });
      }
    }
  }
  function drawWestLand(s, G) {
    const dry = clamp((-s.R - 0.5) / 1.4, 0, 1), wet = clamp((s.R - 0.6) / 1.2, 0, 1);
    const gy = G.yS - 6;
    const col = `rgb(${lerp(64, 160, dry) | 0},${lerp(140, 120, dry) | 0},${lerp(72, 66, dry) | 0})`;
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, G.yB); ctx.lineTo(0, gy - 16); ctx.quadraticCurveTo(G.xL * 0.5, gy - 30, G.xL + 6, G.yS + 2); ctx.lineTo(G.xL + 6, G.yB); ctx.closePath(); ctx.fill();
    const sz = narrow ? 15 : 20;
    text(dry > 0.6 ? '🌵' : '🌴', G.xL * 0.3, gy - 30, { size: sz, outline: null });
    text('🏠', G.xL * 0.7, gy - 16, { size: sz * 0.8, outline: null });
    // 淹水
    if (wet > 0.05) { ctx.fillStyle = `rgba(70,140,220,${0.45 + 0.3 * wet})`; ctx.fillRect(0, gy - 6 - wet * 22, G.xL + 4, G.yS - gy + 8 + wet * 22); }
    if (wet > 0.3) rain(G.xL * 0.5, G.top + 10, gy - 10, G.xL, Math.round(12 * wet), 'rgba(170,210,255,.85)');
    if (wet > 0.3) cloud(G.xL * 0.5, G.top + 14, narrow ? 12 : 16, 0.5);
    // 森林大火
    if (dry > 0.55 || s.tr.dry > 40) for (let k = 0; k < 3; k++) text('🔥', G.xL * (0.2 + k * 0.3), gy - 20 + Math.sin(time * 9 + k) * 2, { size: sz * (0.8 + 0.2 * Math.sin(time * 7 + k)), outline: null });
    chip(T('印尼・澳洲', 'Indonesia'), 4, G.yB - 22, { size: narrow ? 10 : 11.5, color: '#d8f5df', bg: 'rgba(8,14,24,.6)' });
  }
  function drawEastLand(s, G) {
    const gy = G.yS - 4;
    ctx.fillStyle = '#c9a46a'; ctx.beginPath(); ctx.moveTo(cw, G.yB); ctx.lineTo(G.xR - 6, G.yB); ctx.lineTo(G.xR - 6, G.yS + 2); ctx.lineTo(G.xR + 4, gy - 6); ctx.lineTo(cw - 4, G.top + G.sceneH * 0.12); ctx.lineTo(cw, G.top + G.sceneH * 0.14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4f7fb'; ctx.beginPath(); ctx.moveTo(cw - 4, G.top + G.sceneH * 0.12); ctx.lineTo(cw - 14, G.top + G.sceneH * 0.2); ctx.lineTo(cw, G.top + G.sceneH * 0.21); ctx.closePath(); ctx.fill();
    // 聖嬰：平常很乾的沙漠下暴雨
    const warm = clamp((s.E - 0.6) / 1.2, 0, 1);
    if (warm > 0.05) {
      cloud((G.xR + cw) / 2, G.top + G.sceneH * 0.2, narrow ? 12 : 17, 0.55);
      rain((G.xR + cw) / 2, G.top + G.sceneH * 0.25, gy, cw - G.xR, Math.round(14 * warm), 'rgba(170,210,255,.85)');
      ctx.fillStyle = `rgba(140,100,60,${0.6 * warm})`; ctx.fillRect(G.xR - 6, gy - 4, cw - G.xR + 6, 8);
    }
    chip(T('秘魯', 'Peru'), cw - 4, G.yB - 22, { align: 'right', size: narrow ? 10 : 11.5, color: '#ffe9c4', bg: 'rgba(8,14,24,.6)' });
  }
  function fish(x, y, s, a, dir = 1) {
    ctx.globalAlpha = a; ctx.fillStyle = '#e8f2ff';
    ctx.beginPath(); ctx.ellipse(x, y, 5 * s, 2 * s, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - dir * 4 * s, y); ctx.lineTo(x - dir * 8 * s, y - 3 * s); ctx.lineTo(x - dir * 8 * s, y + 3 * s); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }
  function drawLife(s, G) {
    const Lv = lvNow(), fs = narrow ? 0.8 : 1.1;
    // 鯷魚：東邊夠冷才有
    const n = 16, have = Math.round(s.fishD * n);
    for (let k = 0; k < n; k++) {
      const gone = k >= have;
      const u = 0.72 + ((k * 0.137 + time * 0.012 * (k % 2 ? 1 : -1) + 1) % 0.22);
      const d = 10 + ((k * 13) % 34) + Math.sin(time * 2 + k) * 3 + (gone ? 70 : 0);
      fish(G.X(u), G.D(d), fs, gone ? 0.12 : 0.95, k % 2 ? 1 : -1);
    }
    // 漁船
    const bx = G.X(0.94), by = G.yS + G.eta(s.h[M.N - 2]) - 2 + Math.sin(time * 2.4) * 1.5, bs = narrow ? 0.8 : 1.1;
    ctx.fillStyle = '#e24b3b'; ctx.beginPath(); ctx.moveTo(bx - 16 * bs, by); ctx.lineTo(bx + 14 * bs, by); ctx.lineTo(bx + 9 * bs, by + 7 * bs); ctx.lineTo(bx - 12 * bs, by + 7 * bs); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(bx - 4 * bs, by - 9 * bs, 8 * bs, 9 * bs);
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx - 14 * bs, by + 3); ctx.lineTo(G.X(0.86), G.D(26)); ctx.stroke();
    if (s.fishD < 0.25) text('❓', bx, by - 20 * bs, { size: narrow ? 13 : 16, outline: null });
    // 加拉巴哥的海鬣蜥
    if (Lv.regions.includes('iguana') || Lv.track) {
      const ix = G.X(0.82), iy = G.yS - 4, k = s.igL / 100, isz = (narrow ? 16 : 22);
      ctx.fillStyle = '#4b4f57'; ctx.beginPath(); ctx.ellipse(ix, iy + 4, isz * 1.4, isz * 0.45, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = `rgba(70,170,90,${0.25 + 0.7 * (s.igFood ?? 1)})`; for (let j = -1; j <= 1; j++) { ctx.beginPath(); ctx.ellipse(ix + j * isz * 0.8, iy + 9, 4, 6, 0, 0, 7); ctx.fill(); }
      ctx.save(); ctx.translate(ix, iy - isz * 0.25); ctx.scale(k, k); text('🦎', 0, 0, { size: isz, outline: null }); ctx.restore();
      if (s.igL < 99) chip(`🦴 ${Math.round(s.igL - 100)}%`, ix, iy - isz - 14, { align: 'center', size: narrow ? 10.5 : 12, color: '#ffe08a' });
    }
    // 中太平洋的小島（第 4 關）
    if (Lv.two) {
      const ax = G.X(0.5), ay = G.yS + G.eta(s.h[16]) - 1;
      ctx.fillStyle = '#e8d6a0'; ctx.beginPath(); ctx.ellipse(ax, ay + 2, narrow ? 12 : 16, 4, 0, Math.PI, 0); ctx.fill();
      text('🌴', ax, ay - 10, { size: narrow ? 13 : 17, outline: null });
    }
  }
  function drawHud(s, G) {
    const Lv = lvNow(), y = 8, sz = narrow ? 12.5 : 14;
    let left;
    if (Lv.track) { const d = M.histDate(s.t); left = T(`📅 ${d.y} 年 ${d.m} 月`, `📅 ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.m - 1]} ${d.y}`); }
    else if (Lv.cards) left = `⏱ ${Math.ceil(Math.max(0, Lv.dur - s.t))} ${T('秒', 's')}`;
    else { const mo = Math.max(0, Math.ceil(12 * (1 - s.t / Lv.dur))); left = T(`⏱ 還有 ${mo} 個月`, `⏱ ${mo} months left`); }
    chip(left, 10, y, { size: sz, color: '#fff' });
    let right = '';
    if (Lv.regions.includes('fish')) right = `🐟 ${T('漁獲', 'Catch')} ${Math.round(s.catch)}`;
    else if (Lv.cards) right = `🎯 ${Math.min(s.card + 1, Lv.cards.length)}/${Lv.cards.length}`;
    else if (Lv.track) right = `🎯 ${Math.round(100 * s.inBand / Math.max(0.01, s.bandT))}%`;
    if (right) chip(right, cw - 62, y, { align: 'right', size: sz, color: '#fff3d6' });
    if (Lv.cards && s.card < Lv.cards.length) drawCard(s, G, Lv.cards[s.card]);
    if (Lv.track) drawHistory(s, G);
  }
  /** 第 4 關的預報卡：西、中、東三格要變成的顏色。 */
  function drawCard(s, G, id) {
    const w = narrow ? 150 : 210, h = narrow ? 46 : 54, x = 10, y = G.top - 2;
    ctx.fillStyle = 'rgba(8,14,24,.82)'; rrect(x, y, w, h, 10); ctx.fill(); ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 1.5; ctx.stroke();
    text(`${PAT[id].ico} ${L(PAT[id].short)}`, x + 8, y + 11, { size: narrow ? 11.5 : 13.5, align: 'left', color: '#fff3d6', outline: null });
    const bw = (w - 16) / 3;
    PAT[id].bar.forEach((v, k) => { ctx.fillStyle = anomCol(v); rrect(x + 8 + k * bw, y + (narrow ? 21 : 24), bw - 3, narrow ? 10 : 12, 3); ctx.fill(); });
    const now = [s.Wa, s.Ca, s.E];
    now.forEach((v, k) => { ctx.fillStyle = anomCol(v); rrect(x + 8 + k * bw, y + (narrow ? 33 : 38), bw - 3, narrow ? 7 : 9, 3); ctx.fill(); });
    const k = s.cardT / lvNow().hold;
    if (k > 0) { ctx.fillStyle = '#7cf0a4'; ctx.fillRect(x + 8, y + h - 3, (w - 16) * k, 3); }
    if (!narrow) text(T('上：要的　下：現在', 'top: goal · bottom: now'), x + w + 6, y + h / 2, { size: 11, align: 'left', color: 'rgba(255,255,255,.85)' });
  }
  /** 最後一關：歷史曲線和你走過的路。 */
  function drawHistory(s, G) {
    const w = narrow ? Math.min(170, cw * 0.44) : 240, h = narrow ? 44 : 58, x = 10, y = G.top - 2, n = M.HISTORY.length - 1, dur = lvNow().dur;
    const px = (t) => x + 6 + (t / dur) * (w - 12), py = (v) => y + h / 2 - v * (h / 2 - 6) / 2;
    ctx.fillStyle = 'rgba(8,14,24,.82)'; rrect(x, y, w, h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 6, py(0)); ctx.lineTo(x + w - 6, py(0)); ctx.stroke();
    ctx.fillStyle = 'rgba(124,240,164,.28)'; ctx.beginPath();
    for (let i = 0; i <= n; i++) ctx.lineTo(px(i / n * dur), py(M.HISTORY[i] + M.BAND));
    for (let i = n; i >= 0; i--) ctx.lineTo(px(i / n * dur), py(M.HISTORY[i] - M.BAND));
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 2; ctx.beginPath(); for (const [t, e] of cg.trail) ctx.lineTo(px(t), py(clamp(e, -2, 2))); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px(s.t), py(clamp(s.E, -2, 2)), 3, 0, 7); ctx.fill();
    ['2021', '2022', '2023'].forEach((yr, k) => { const t = ((6 + 12 * k) / n) * dur; text(yr, px(t), y + h - 6, { size: 9, color: 'rgba(255,255,255,.6)', outline: null }); });
  }
  /** 下面的蹺蹺板：東太平洋比平常暖還是冷，黃色箭頭＝等一下會到哪裡。 */
  function drawGauge(s, G) {
    const x0 = 12, x1 = cw - 12, y = ch - (narrow ? 24 : 26), h = narrow ? 14 : 16, R = 3;
    const px = (v) => x0 + (clamp(v, -R, R) + R) / (2 * R) * (x1 - x0);
    const gg = ctx.createLinearGradient(x0, 0, x1, 0);
    gg.addColorStop(0, '#2d6fd6'); gg.addColorStop(0.36, '#8ec5f0'); gg.addColorStop(0.5, '#eef6f2'); gg.addColorStop(0.64, '#f6b08a'); gg.addColorStop(1, '#e0452f');
    ctx.fillStyle = gg; rrect(x0, y, x1 - x0, h, h / 2); ctx.fill();
    ctx.fillStyle = 'rgba(8,14,24,.55)'; for (const v of [-M.NINO, M.NINO]) ctx.fillRect(px(v) - 1, y - 2, 2, h + 4);
    const fz = narrow ? 10 : 11.5;
    text(T('👧 反聖嬰', '👧 La Niña'), px(-2.1), y + h / 2 + 0.5, { size: fz, color: '#fff', outline: 'rgba(20,40,90,.7)' });
    text(T('正常', 'Normal'), px(0), y + h / 2 + 0.5, { size: fz, color: '#20303a', outline: null });
    text(T('聖嬰 👦', 'El Niño 👦'), px(2.1), y + h / 2 + 0.5, { size: fz, color: '#fff', outline: 'rgba(110,20,10,.7)' });
    const Lv = lvNow();
    if (Lv.track && cg.stage !== 'ready') { const tg = M.histAt(s.t); ctx.strokeStyle = '#3ee07a'; ctx.lineWidth = 3; rrect(px(tg - M.BAND), y - 4, px(tg + M.BAND) - px(tg - M.BAND), h + 8, 6); ctx.stroke(); }
    if (cg.stage === 'play' && Lv.regions.length + (Lv.track ? 1 : 0) > 0 && Math.abs(cg.pred - s.E) > 0.08) {
      const a = px(s.E), b = px(cg.pred), yy = y - 6;
      ctx.strokeStyle = '#ffd34d'; ctx.fillStyle = '#ffd34d'; ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(a, yy); ctx.lineTo(b, yy); ctx.stroke(); ctx.setLineDash([]);
      const d = Math.sign(b - a); ctx.beginPath(); ctx.moveTo(b + d * 2, yy); ctx.lineTo(b - d * 7, yy - 5); ctx.lineTo(b - d * 7, yy + 5); ctx.closePath(); ctx.fill();
    }
    const mx = px(s.E);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#0b1626'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(mx, y + h / 2, h * 0.62, 0, 7); ctx.fill(); ctx.stroke();
    chip(T(`東太平洋 ${sgn(s.E)}°C`, `East Pacific ${sgn(s.E)}°C`), clamp(mx, 70, cw - 70), y - (narrow ? 26 : 30), { align: 'center', size: narrow ? 11 : 12.5, color: s.E >= M.NINO ? '#ffb4a0' : s.E <= -M.NINO ? '#a8d4ff' : '#fff' });
  }
  function drawHint(s, G) {
    const y = ch - (narrow ? 58 : 66), sz = narrow ? 12.5 : 15;
    const Lv = lvNow();
    if (cg.stage !== 'play' || cg.demo || cg.auto) { if (cg.demo && cg.stage === 'play') text(T('👀 隊長示範中…', '👀 Captain’s demo…'), cw / 2, G.yB - 14, { size: sz, color: '#bff8ff' }); return; }
    let msg = null, col = '#ffd56a';
    const hold = cg.inp.w || cg.inp.e;
    if (Lv.two) {
      if (s.t < 4) msg = T('👈 左半邊＝西段風　東段風＝右半邊 👉', '👈 Left half = west wind · right half = east wind 👉');
    } else if (s.t < 3.5 && !s.holdT) msg = T('👆 按住畫面或按鈕＝吹信風', '👆 Hold the screen or button = blow');
    else if (s.waves.some((p) => !p.arrived)) { msg = T('🌊 暖水波要來了，先吹強一點！', '🌊 A warm wave is coming: blow harder now!'); col = '#ffb36b'; }
    else if (Math.abs(cg.pred - s.E) > 0.5 && !hold && cg.pred > s.E) msg = T('⏳ 海洋反應比較慢：黃色箭頭往右，要提早吹！', '⏳ The ocean is slow: the arrow points right, blow early!');
    else if (Lv.regions.includes('west') && cg.pred < -1 && hold) { msg = T('✋ 吹太多了！放開一下', '✋ Too much! Let go a moment'); col = '#a8d4ff'; }
    if (msg) text(msg, cw / 2, G.yB - 14, { size: sz, color: col });
    void y;
  }
  function drawGame() {
    screen();
    const s = cg.s, G = geo(), Lv = lvNow();
    const sx = shake > 0 ? rnd(-6, 6) * shake : 0, shy = shake > 0 ? rnd(-6, 6) * shake : 0;
    ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch);
    ctx.save(); ctx.translate(sx, shy);
    drawSky(s, G); drawWalker(s, G); drawOcean(s, G); drawWestLand(s, G); drawEastLand(s, G); drawLife(s, G); drawWind(s, G);
    ctx.restore();
    drawParts();
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${cg.flash * 0.5})`; ctx.fillRect(0, 0, cw, ch); }
    // 下面的條：蓋掉海底一點點
    ctx.fillStyle = '#07101e'; ctx.fillRect(0, ch - (narrow ? 56 : 62), cw, narrow ? 56 : 62);
    drawHud(s, G); drawGauge(s, G); drawHint(s, G);
    // 按住時的提示
    if (cg.stage === 'play' && (cg.inp.w || cg.inp.e) && !Lv.two) text('🌬️', G.X(0.97) + 6, G.yS - 44, { size: narrow ? 18 : 24, outline: null });
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(8,14,24,.5)'; ctx.fillRect(0, 0, cw, ch);
      text(L(LEVEL_TEXT[Lv.id].name), cw / 2, ch * 0.4, { size: narrow ? 20 : 28, color: '#fff3d6' });
      text(T('按「出發」或點畫面開始', 'Press Go or tap the screen'), cw / 2, ch * 0.4 + (narrow ? 28 : 36), { size: narrow ? 13 : 16, color: '#cfe3f1' });
    }
  }

  // ---------- 玩法二：聖嬰研究站（畫面用 1000×640 的座標） ----------
  const VIEW = { w: 1000, h: 640 }; let vs = 1, vx = 0, vy = 0;
  const NV = () => VIEW.w < 900;
  function fitView() { VIEW.w = cw < 560 ? 620 : 1000; vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  function vtext(str, x, y, o = {}) { const sz = o.size || 18; text(str, x, y, { ...o, size: NV() ? Math.min(sz * 1.3, sz + 8) : sz }); }
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; parts.length = 0; labHeld.clear(); pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-ensolab-lab', labDone); } unlock(id); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  const labHeld = new Set();

  // 縮骨功
  function igGo() { const r = rs.iguana; if (r.g && !r.g.res) return; ac(); r.g = M.igStart(); r.tries++; pop(500, 0.1); renderPanel(); }
  function stepIguana(dt) {
    const r = rs.iguana, g = r.g; if (!g || g.res) return;
    const act = (labHeld.has('s') ? -1 : 0) + (labHeld.has('g') ? 1 : 0); r.act = act;
    const before = Math.floor(g.t / M.IG.secPerMonth);
    M.igStep(g, act, dt);
    if (Math.floor(g.t / M.IG.secPerMonth) !== before) tone('sine', 400, 380, 0.05, 0.03);
    if (g.res) { labHeld.clear(); if (g.res === 'done') labCard('iguana'); else { sadTrombone(); renderPanel(); } }
  }
  function drawIguana() {
    view();
    const n = NV(), W0 = VIEW.w, Hh = VIEW.h, r = rs.iguana, g = r.g || M.igStart(), IG = M.IG;
    const sky = ctx.createLinearGradient(0, 0, 0, Hh); sky.addColorStop(0, '#5aa8d8'); sky.addColorStop(0.55, '#bfe6f2'); sky.addColorStop(0.56, '#2a7fb0'); sky.addColorStop(1, '#0f3d66');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W0, Hh);
    // 食物圖：18 個月
    const gx = n ? 40 : 90, gw = W0 - gx * 2, gy = n ? 56 : 46, gh = 90;
    ctx.fillStyle = 'rgba(8,14,24,.7)'; rrect(gx - 14, gy - 26, gw + 28, gh + 50, 14); ctx.fill();
    const mx = (m) => gx + (m / IG.months) * gw, fy = (f) => gy + gh - (f / 1.2) * gh;
    ctx.fillStyle = 'rgba(255,120,80,.28)'; ctx.fillRect(mx(IG.ninoFrom), gy, mx(IG.ninoTo) - mx(IG.ninoFrom), gh);
    vtext(T('聖嬰：海藻死掉', 'El Niño: seaweed dies'), (mx(IG.ninoFrom) + mx(IG.ninoTo)) / 2, gy + 14, { size: 16, color: '#ffb4a0' });
    ctx.strokeStyle = '#7cf0a4'; ctx.lineWidth = 4; ctx.beginPath(); for (let m = 0; m <= IG.months; m += 0.25) ctx.lineTo(mx(m), fy(M.igFood(m))); ctx.stroke();
    ctx.strokeStyle = '#ffd56a'; ctx.setLineDash([8, 6]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx, fy(g.L / 100)); ctx.lineTo(gx + gw, fy(g.L / 100)); ctx.stroke(); ctx.setLineDash([]);
    vtext(T('🌿 食物', '🌿 Food'), gx + 4, gy + gh + 14, { size: 16, align: 'left', color: '#7cf0a4', outline: null });
    vtext(T('--- 身體要吃的', '--- What the body needs'), gx + gw, gy + gh + 14, { size: 16, align: 'right', color: '#ffd56a', outline: null });
    const cm = g.t / IG.secPerMonth;
    ctx.fillStyle = '#fff'; ctx.fillRect(mx(Math.min(cm, IG.months)) - 1.5, gy - 4, 3, gh + 8);
    // 岩石和海鬣蜥
    const rx = W0 / 2, ry = 430;
    ctx.fillStyle = '#2a2622'; ctx.beginPath(); ctx.ellipse(rx, ry + 40, n ? 270 : 380, 70, 0, Math.PI, 0); ctx.fill();
    const food = M.igFood(cm);
    ctx.fillStyle = `rgba(80,180,90,${food < 0.8 ? 0.25 : 0.85})`; for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.ellipse(rx + k * (n ? 55 : 80), ry + 70, 10, 18, 0, 0, 7); ctx.fill(); }
    const len = (n ? 300 : 420) * g.L / 100;
    drawIguanaBody(rx, ry - 6, len, g.res === 'starve');
    // 尺
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(rx - len / 2, ry + 70); ctx.lineTo(rx + len / 2, ry + 70); ctx.moveTo(rx - len / 2, ry + 62); ctx.lineTo(rx - len / 2, ry + 78); ctx.moveTo(rx + len / 2, ry + 62); ctx.lineTo(rx + len / 2, ry + 78); ctx.stroke();
    vtext(T(`身體 ${(IG.svl * g.L / 100).toFixed(1)} 公分（${Math.round(g.L)}%）`, `Body ${(IG.svl * g.L / 100).toFixed(1)} cm (${Math.round(g.L)}%)`), rx, ry + 100, { size: n ? 24 : 26, color: g.L < 99 ? '#ffe08a' : '#fff' });
    // 力氣
    const ex = n ? 40 : 90, ew = W0 - ex * 2, ey = 200;
    ctx.fillStyle = 'rgba(8,14,24,.7)'; rrect(ex - 4, ey - 4, ew + 8, 30, 12); ctx.fill();
    ctx.fillStyle = g.en < 15 ? '#ff7a62' : '#ffd56a'; rrect(ex, ey, ew * g.en / IG.energyMax, 22, 10); ctx.fill();
    vtext(T(`💪 存下來的力氣 ${Math.round(g.en)}`, `💪 Energy stored ${Math.round(g.en)}`), W0 / 2, ey + 11, { size: 17, color: '#fff' });
    if (r.act < 0) vtext(T('🦴 縮小中…', '🦴 Shrinking…'), rx, ry - 90, { size: 26, color: '#ffe08a' });
    if (r.act > 0) vtext(T('🌱 長回來…', '🌱 Growing back…'), rx, ry - 90, { size: 26, color: '#7cf0a4' });
    if (g.res === 'done') vtext(T('🎉 撐過聖嬰，也長回來了！', '🎉 Survived El Niño and grew back!'), W0 / 2, 290, { size: n ? 26 : 32, color: '#fff3d6' });
  }
  function drawIguanaBody(x, y, len, sad) {
    ctx.save(); ctx.translate(x, y);
    const b = len / 2;
    ctx.fillStyle = '#5d6672'; ctx.strokeStyle = '#a9b4c2'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-b, 6); ctx.quadraticCurveTo(-b * 0.5, -22, 0, -20); ctx.quadraticCurveTo(b * 0.6, -18, b * 0.78, -10); ctx.lineTo(b, -4); ctx.quadraticCurveTo(b * 0.8, 10, b * 0.5, 12); ctx.lineTo(-b * 0.6, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
    // 尾巴
    ctx.lineWidth = 10; ctx.strokeStyle = '#5d6672'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-b, 6); ctx.quadraticCurveTo(-b - 60, 30, -b - 110, 20); ctx.stroke();
    // 背上的刺
    ctx.fillStyle = '#8b97a6'; for (let k = 0; k < 9; k++) { const sx = -b * 0.7 + k * b * 0.17; ctx.beginPath(); ctx.moveTo(sx - 5, -18); ctx.lineTo(sx, -32); ctx.lineTo(sx + 5, -18); ctx.closePath(); ctx.fill(); }
    // 腳
    ctx.strokeStyle = '#5d6672'; ctx.lineWidth = 8; for (const fx of [-b * 0.45, b * 0.45]) { ctx.beginPath(); ctx.moveTo(fx, 8); ctx.lineTo(fx - 10, 30); ctx.stroke(); }
    ctx.fillStyle = sad ? '#ff9a8a' : '#ffe9a8'; ctx.beginPath(); ctx.arc(b * 0.75, -10, 3.5, 0, 7); ctx.fill();
    ctx.restore();
  }
  // 名字
  function nameAnswer(k) {
    const r = rs.name; if (r.i >= M.NAME_Q.length || r.ans === 0) return;
    r.ans = k; ac();
    if (k === 0) { ding(); sparks(cw / 2, ch / 2, '#ffe06a', 30); setTimeout(() => { if (rs.name !== r) return; r.i++; r.ans = null; r.order = shuffle(3); if (r.i >= M.NAME_Q.length) labCard('name'); else renderPanel(); }, 1100); }
    else wrong();
    renderPanel();
  }
  function drawName() {
    view();
    const n = NV(), W0 = VIEW.w, Hh = VIEW.h, r = rs.name, id = M.NAME_Q[Math.min(r.i, M.NAME_Q.length - 1)];
    const g = ctx.createLinearGradient(0, 0, 0, Hh); g.addColorStop(0, '#13284a'); g.addColorStop(0.5, '#2a5b8a'); g.addColorStop(0.51, '#1f6aa0'); g.addColorStop(1, '#0d3358');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W0, Hh);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.3 * Math.sin(time * 2 + i)})`; ctx.fillRect((i * 97) % W0, (i * 41) % 280, 2, 2); }
    vtext('⭐', W0 * 0.8, 70, { size: 46, outline: null });
    // 秘魯的漁船和海岸
    ctx.fillStyle = '#c9a46a'; ctx.beginPath(); ctx.moveTo(W0, Hh); ctx.lineTo(W0 - (n ? 120 : 200), 330); ctx.lineTo(W0, 200); ctx.closePath(); ctx.fill();
    const bx = W0 * 0.45, by = 330 + Math.sin(time * 2) * 3;
    ctx.fillStyle = '#8a5a30'; ctx.beginPath(); ctx.moveTo(bx - 80, by); ctx.lineTo(bx + 80, by); ctx.lineTo(bx + 60, by + 30); ctx.lineTo(bx - 60, by + 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4ead2'; ctx.beginPath(); ctx.moveTo(bx, by - 120); ctx.lineTo(bx, by - 6); ctx.lineTo(bx + 70, by - 10); ctx.closePath(); ctx.fill();
    vtext('🧑‍🦱', bx - 30, by - 22, { size: 34, outline: null });
    // 暖洋流
    const warmK = r.i >= 1 || r.ans === 0 ? 1 : 0.4;
    ctx.strokeStyle = `rgba(255,140,70,${0.5 * warmK + 0.2})`; ctx.lineWidth = 12; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { const ph = (time * 0.3 + k / 3) % 1, x = lerp(60, W0 * 0.8, ph); ctx.beginPath(); ctx.moveTo(x - 60, 440 + k * 50); ctx.lineTo(x, 440 + k * 50); ctx.stroke(); }
    vtext(T('溫暖的海流 →', 'Warm current →'), 160, 420, { size: 20, color: '#ffc59a' });
    const big = { when: '🎄', boy: '👦', girl: '👧', modoki: '🪞' }[id];
    if (r.i < M.NAME_Q.length) vtext(big, W0 * 0.2, 200, { size: 90, outline: null });
    if (id === 'boy' || r.i > 1) vtext('El Niño', W0 * 0.2, 290, { size: 30, color: '#ffb36b' });
    if (id === 'girl' || r.i > 2) vtext('La Niña', W0 * 0.2 + (n ? 0 : 200), n ? 330 : 290, { size: 30, color: '#8fd0ff' });
    if (id === 'modoki' && r.i < M.NAME_Q.length) vtext('もどき Modoki', W0 * 0.5, 170, { size: 30, color: '#ffe08a' });
    vtext(T(`第 ${Math.min(r.i + 1, M.NAME_Q.length)} / ${M.NAME_Q.length} 題`, `Question ${Math.min(r.i + 1, M.NAME_Q.length)} of ${M.NAME_Q.length}`), W0 / 2, 40, { size: 20, color: '#cfe3f1' });
    if (r.i >= M.NAME_Q.length) vtext(T('🎉 四題都答對了！', '🎉 All four right!'), W0 / 2, 220, { size: n ? 30 : 36, color: '#fff3d6' });
  }
  // 海溫圖
  function mapAnswer(kind) {
    const r = rs.map; if (r.right >= M.MAP_NEED || r.ans) return;
    r.ans = kind; ac();
    if (kind === r.cur.id) { r.right++; ding(); setTimeout(() => { if (rs.map !== r) return; r.ans = null; if (r.right >= M.MAP_NEED) labCard('map'); else { r.i++; if (r.i >= r.order.length) { r.order = newMapOrder(); r.i = 0; } r.cur = M.MAPS[r.order[r.i]]; renderPanel(); } }, 1100); }
    else { wrong(); setTimeout(() => { if (rs.map !== r || !r.ans) return; r.ans = null; r.i++; if (r.i >= r.order.length) { r.order = newMapOrder(); r.i = 0; } r.cur = M.MAPS[r.order[r.i]]; renderPanel(); }, 2600); }
    renderPanel();
  }
  const mapCache = {};
  function mapField(m) { const k = m.w.join(); if (!mapCache[k]) mapCache[k] = M.steady(m.w[0], m.w[1]).A; return mapCache[k]; }
  function drawMap() {
    view();
    const n = NV(), W0 = VIEW.w, Hh = VIEW.h, r = rs.map, A = mapField(r.cur);
    ctx.fillStyle = '#0b1626'; ctx.fillRect(0, 0, W0, Hh);
    const mx0 = n ? 30 : 60, mx1 = W0 - mx0, my0 = 90, my1 = 520, eqY = (my0 + my1) / 2;
    // 海溫距平：赤道附近最明顯（太平洋從亞洲邊到南美洲邊）
    const ox0 = mx0 + (n ? 70 : 100), ox1 = mx1 - (n ? 24 : 34);
    const cols = 70, rows = 28, cwid = (mx1 - mx0) / cols, rh = (my1 - my0) / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const px = mx0 + (i + 0.5) * cwid, x = clamp((px - ox0) / (ox1 - ox0), 0, 1), lat = (j / (rows - 1) - 0.5) * 2, ci = clamp(Math.floor(x * M.N), 0, M.N - 1);
      const spread = r.cur.id === 'lanina' ? 0.3 + 0.25 * x : 0.48;
      const v = 1.3 * A[ci] * Math.exp(-((lat / spread) ** 2)) + 0.05 * Math.sin(i * 0.7 + j * 1.3);
      ctx.fillStyle = anomCol(v); ctx.fillRect(mx0 + i * cwid, my0 + j * rh, cwid + 1, rh + 1);
    }
    // 陸地：左邊亞洲、印尼、澳洲；右邊北美洲和南美洲
    ctx.fillStyle = '#5a6b4a';
    ctx.beginPath(); ctx.moveTo(mx0, my0); ctx.lineTo(ox0 + 10, my0); ctx.lineTo(ox0 - 20, eqY - 50); ctx.lineTo(ox0 + 5, eqY - 8); ctx.lineTo(ox0 - 30, eqY + 30); ctx.lineTo(mx0, eqY + 20); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(mx0, my1); ctx.lineTo(mx0, my1 - 120); ctx.lineTo(ox0 + 20, my1 - 150); ctx.lineTo(ox0 + 50, my1); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(mx1, my0); ctx.lineTo(mx1 - (n ? 200 : 300), my0); ctx.lineTo(mx1 - (n ? 120 : 170), eqY - 90); ctx.lineTo(mx1 - (n ? 50 : 70), eqY - 50); ctx.lineTo(mx1, eqY - 40); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(mx1, eqY - 20); ctx.lineTo(ox1 + 4, eqY - 14); ctx.lineTo(ox1, eqY + 30); ctx.lineTo(ox1 + 20, my1); ctx.lineTo(mx1, my1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(mx0, eqY); ctx.lineTo(mx1, eqY); ctx.stroke(); ctx.setLineDash([]);
    vtext(T('赤道', 'Equator'), mx0 + 200, eqY - 12, { size: 14, color: 'rgba(255,255,255,.7)', outline: null });
    vtext(T('印尼・澳洲', 'Indonesia · Australia'), mx0 + 90, my1 + 26, { size: 18, color: '#cfe3f1', outline: null });
    vtext(T('南美洲', 'South America'), mx1 - 70, my1 + 26, { size: 18, color: '#cfe3f1', outline: null });
    // 圖例
    const lx = W0 / 2 - 150; for (let k = 0; k < 60; k++) { ctx.fillStyle = anomCol((k / 59 - 0.5) * 4); ctx.fillRect(lx + k * 5, 580, 5, 14); }
    vtext(T('比平常冷', 'colder'), lx - 50, 588, { size: 15, color: '#8fc4ff', outline: null }); vtext(T('比平常暖', 'warmer'), lx + 350, 588, { size: 15, color: '#ffb4a0', outline: null });
    vtext(T(`🗺️ 這是哪一種？　答對 ${r.right} / ${M.MAP_NEED}`, `🗺️ Which kind is this?   ${r.right} / ${M.MAP_NEED} right`), W0 / 2, 40, { size: n ? 22 : 26, color: '#fff3d6' });
    if (r.ans) vtext(r.ans === r.cur.id ? '✓' : `✗ ${L(PAT[r.cur.id].short)}`, W0 / 2, eqY, { size: 46, color: r.ans === r.cur.id ? '#7cf0a4' : '#ff9a8a' });
    if (r.right >= M.MAP_NEED) vtext(T('🎉 你會看海溫圖了！', '🎉 You can read sea maps!'), W0 / 2, eqY, { size: 36, color: '#fff3d6' });
  }
  // 溫躍層蹺蹺板
  function ssWind(w) { const r = rs.seesaw; if (r.pump) return; r.wind = w; pop(w > 1 ? 700 : 420, 0.1); renderPanel(); }
  function ssPump() { const r = rs.seesaw; if (r.pump) return; ac(); r.pump = { t0: time, wind: r.wind }; hiss(400, 1200, 1.2, 0.08); renderPanel(); }
  function stepSeesaw() {
    const r = rs.seesaw; if (!r.pump || time - r.pump.t0 < 1.6) return;
    const key = r.pump.wind > 1 ? 'strong' : 'weak'; r.tried[key] = true; r.last = key; r.pump = null;
    if (key === 'strong') pop(300, 0.12); else pop(600, 0.12);
    renderPanel();
  }
  function ssAnswer(k) {
    const r = rs.seesaw; if (r.q >= 2 || r.ans === 0) return;
    r.ans = k; ac();
    if (k === 0) { ding(); setTimeout(() => { if (rs.seesaw !== r) return; r.q++; r.ans = null; r.order = null; if (r.q >= 2) labCard('seesaw'); else renderPanel(); }, 1100); } else wrong();
    renderPanel();
  }
  function drawSeesaw() {
    view();
    const n = NV(), W0 = VIEW.w, Hh = VIEW.h, r = rs.seesaw, ss = M.seesaw(r.wind), st = M.steady(r.wind, r.wind);
    const x0 = n ? 30 : 60, x1 = W0 - x0, yS = 210, yB = 600, X = (x) => x0 + x * (x1 - x0), D = (d) => yS + d / 260 * (yB - yS);
    const sky = ctx.createLinearGradient(0, 0, 0, yS); sky.addColorStop(0, '#2a6aa8'); sky.addColorStop(1, '#9fd0ea'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W0, yS);
    ctx.fillStyle = '#0f2f5a'; ctx.fillRect(x0, yS, x1 - x0, yB - yS);
    const gg = ctx.createLinearGradient(x0, 0, x1, 0); for (let i = 0; i < M.N; i++) gg.addColorStop(M.XS[i], tempCol(st.T[i]));
    ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(x0, yS); for (let i = 0; i < M.N; i++) ctx.lineTo(X(M.XS[i]), yS); ctx.lineTo(x1, yS); for (let i = M.N - 1; i >= 0; i--) ctx.lineTo(X(M.XS[i]), D(st.h[i])); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8ff3ff'; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i < M.N; i++) ctx.lineTo(X(M.XS[i]), D(st.h[i])); ctx.stroke();
    vtext(T('溫躍層（暖水和冷水的交界）', 'Thermocline (warm/cold boundary)'), X(0.4), D(st.h[13]) + 26, { size: n ? 17 : 19, color: '#bff8ff' });
    vtext(T('西', 'West'), x0 + 30, yS - 20, { size: 20, color: '#fff' }); vtext(T('東', 'East'), x1 - 30, yS - 20, { size: 20, color: '#fff' });
    // 風
    const wn = Math.round(3 + r.wind * 4);
    for (let k = 0; k < wn; k++) { const u = (k / wn - time * 0.08 * r.wind + 1) % 1, px = X(u); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2 + r.wind * 2; ctx.beginPath(); ctx.moveTo(px + 30, yS - 40); ctx.lineTo(px, yS - 40); ctx.lineTo(px + 8, yS - 47); ctx.moveTo(px, yS - 40); ctx.lineTo(px + 8, yS - 33); ctx.stroke(); }
    vtext(r.wind > 1 ? T('🌬️ 強信風', '🌬️ Strong trade wind') : T('🍃 弱信風', '🍃 Weak trade wind'), W0 / 2, 40, { size: n ? 26 : 30, color: '#fff' });
    // 抽水管：60 公尺深
    const px = X(0.88), pd = D(M.PUMP_DEPTH);
    ctx.strokeStyle = '#d8dde6'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(px, yS - 6); ctx.lineTo(px, pd); ctx.stroke();
    vtext(T(`${M.PUMP_DEPTH} 公尺`, `${M.PUMP_DEPTH} m`), px - 60, pd, { size: 17, color: '#fff' });
    vtext(T(`東邊溫躍層 ${Math.round(ss.hE)} 公尺深`, `East thermocline ${Math.round(ss.hE)} m deep`), X(0.62), D(ss.hE) + (ss.hE > 80 ? 28 : 40), { size: n ? 17 : 19, color: ss.below ? '#9ff0ff' : '#ffc59a' });
    if (r.pump) {
      const k = clamp((time - r.pump.t0) / 1.4, 0, 1), y = lerp(pd, yS, k);
      ctx.fillStyle = ss.below ? '#9ff0ff' : '#ffb36b'; ctx.beginPath(); ctx.arc(px, y, 18, 0, 7); ctx.fill();
      vtext(`${ss.waterT.toFixed(0)}°C`, px, y, { size: 15, color: '#0b1626', outline: null });
    }
    if (r.last && !r.pump) {
      const sw = M.seesaw(r.last === 'strong' ? 1.4 : 0.4);
      vtext(sw.below ? T(`抽到 ${sw.waterT.toFixed(0)}°C 的冷水 → 海面變冷 ❄️`, `Pumped ${sw.waterT.toFixed(0)}°C cold water → the surface cools ❄️`) : T(`抽到 ${sw.waterT.toFixed(0)}°C 的溫水 → 冷不下來 🔥`, `Pumped ${sw.waterT.toFixed(0)}°C warm water → no cooling 🔥`), W0 / 2, 86, { size: n ? 19 : 22, color: sw.below ? '#9ff0ff' : '#ffc59a' });
    }
    vtext(T(`東邊海面 ${ss.sstE.toFixed(1)}°C`, `East surface ${ss.sstE.toFixed(1)}°C`), x1 - 110, yS + 24, { size: 18, color: '#0b1626', outline: 'rgba(255,255,255,.7)' });
    vtext(T(`試過：強 ${r.tried.strong ? '✓' : '…'}　弱 ${r.tried.weak ? '✓' : '…'}`, `Tried: strong ${r.tried.strong ? '✓' : '…'}  weak ${r.tried.weak ? '✓' : '…'}`), W0 / 2, 130, { size: 18, color: '#fff3d6' });
  }

  // ---------- 隊長說的話 ----------
  function gameTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'top') return cg.demo ? T('看到了嗎？隊長一直看<b>黃色箭頭</b>：箭頭往右（快變暖）就<b>先按住</b>，往左就放開。海洋反應慢，要<b>提早</b>！換你！', 'See? The Captain watches the <b>yellow arrow</b>: when it points right (warming ahead), <b>hold early</b>; when it points left, let go. The ocean is slow, so act <b>early</b>! Your turn!') : clearTalk(lv.id);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${fixTalk()}${cg.fresh === 'oops' ? T(' 你拿到一張<b>收集卡</b>：大怒神翻車了！', ' You got a <b>collector card</b>: the ride flipped!') : ''}`;
    if (cg.demo) return T('看隊長示範：盯著下面的<b>黃色箭頭</b>，它說「等一下東邊會多暖」。箭頭往右就先吹強。', 'Watch the Captain: keep an eye on the <b>yellow arrow</b>, which shows how warm the east is about to get. If it points right, blow harder early.');
    if (lv.cards) {
      const want = lv.cards[s.card], now = M.pattern(s);
      const how = { modoki: T('<b>西段放開</b>讓暖水溜到中間，<b>東段一直吹</b>，東邊才會冷。', '<b>Let go of the west</b> so warm water slides to the middle, and <b>keep blowing the east</b> so the east stays cold.'), normal: T('兩段都吹到<b>1 倍左右</b>（不要太強也不要太弱）。', 'Blow both parts at about <b>1×</b> (not too strong, not too weak).'), elnino: T('<b>兩段都放開</b>，讓暖水一路倒灌到東邊！', '<b>Let go of both</b> and let the warm water slosh all the way east!') }[want];
      return T(`預報卡：<b>${L(PAT[want].name)}</b>。現在是：${L(PAT[now].short)}。${how}`, `Forecast card: <b>${L(PAT[want].name)}</b>. Right now: ${L(PAT[now].short)}. ${how}`);
    }
    if (lv.track) {
      const tg = M.histAt(s.t), d = s.E - tg;
      if (s.t < 3) return T('2020 年夏天，信風開始變強……東太平洋越來越冷。<b>按住</b>，跟著綠色框走！', 'Summer 2020: the trade winds are picking up… the eastern Pacific is cooling. <b>Hold</b> and follow the green box!');
      if (d > M.BAND) return T('<b>太暖了！</b>歷史上這時候還是反聖嬰。把信風<b>吹強</b>！', '<b>Too warm!</b> History says it is still La Niña here. <b>Blow harder</b>!');
      if (d < -M.BAND) return T('<b>太冷了！</b>放開一下，讓信風弱一點。', '<b>Too cold!</b> Let go so the trade wind eases off.');
      if (histNear(s.t)) return histTalk(s.t);
      return T('很好！你在綠色框裡。<b>反聖嬰會幫自己</b>：東邊越冷，信風越強（正回饋），所以它能撐好幾年。', 'Good! You are inside the green box. <b>La Niña helps itself</b>: the colder the east, the stronger the trade wind (positive feedback), so it can last for years.');
    }
    const tr = s.tr;
    if (s.waves.some((p) => !p.arrived)) return T('海面下有一個<b>暖水波</b>往東走！它到了東邊，溫躍層會<b>變深</b>，冷水抽不上來。<b>現在就把信風吹強</b>，讓東邊的溫躍層先變淺。', 'A <b>warm wave</b> is travelling east under the surface! When it arrives, the thermocline <b>sinks</b> and cold water can’t come up. <b>Blow harder now</b> so the eastern thermocline is shallow before it arrives.');
    if (s.E > 0.7) return T('<b>東邊變暖了！</b>溫躍層變深，湧升流抽上來的是<b>溫水</b>（橘色箭頭），魚游走了。快<b>按住</b>吹信風！', '<b>The east is warming!</b> The thermocline has sunk, so upwelling now brings up <b>warm water</b> (orange arrows) and the fish swim off. <b>Hold</b> to blow the trade wind!');
    if (lv.regions.includes('west') && s.R > 0.9) return T('<b>信風太強了！</b>暖水在西邊堆太高，印尼的雨下不停。<b>放開</b>一下。', '<b>The wind is too strong!</b> Warm water is piling up in the west and the rain in Indonesia won’t stop. <b>Let go</b> for a moment.');
    if (tr.iguana > 20) return T('加拉巴哥的海太暖，海藻死掉了，<b>海鬣蜥</b>在縮小身體省力氣。讓東邊冷回來！', 'The Galápagos sea is too warm, the seaweed is dying and the <b>iguanas</b> are shrinking to save energy. Cool the east again!');
    if (s.t < 4) return T('<b>按住</b>看看：白色箭頭是信風。暖水（紅色）被吹到西邊，東邊的冷水（藍色）就湧上來。', '<b>Hold</b> and see: the white arrows are the trade wind. Warm water (red) is pushed west and cold water (blue) wells up in the east.');
    if (s.fishD > 0.8) return T('<b>很好！</b>東邊冷冷的，湧升流（青色箭頭）帶上營養，<b>鯷魚</b>很多，漁船抓得滿滿的！', '<b>Great!</b> The east is cool, upwelling (cyan arrows) brings up nutrients, and there are lots of <b>anchovies</b> for the boats!');
    return T('信風不夠強，東邊慢慢變暖……<b>看黃色箭頭</b>，提早按住！', 'The wind isn’t strong enough and the east is slowly warming… <b>watch the yellow arrow</b> and hold early!');
  }
  function histNear(t) { const m = M.histMonth(t); return M.NEWS.some((n) => m >= n.m && m < n.m + 3); }
  function histTalk(t) {
    const m = M.histMonth(t), n = [...M.NEWS].reverse().find((q) => m >= q.m);
    return {
      hurricane: T('<b>反聖嬰讓大西洋高空的風變弱</b>，颶風比較容易長大：2020 年大西洋有 30 個命名風暴，破紀錄！', '<b>La Niña weakens the winds high over the Atlantic</b>, so hurricanes grow more easily: the 2020 Atlantic season had a record 30 named storms!'),
      africa: T('反聖嬰也讓<b>非洲之角</b>（肯亞、索馬利亞、衣索比亞）的雨季一次又一次落空，變成大乾旱。', 'La Niña also helped the rainy seasons fail again and again in the <b>Horn of Africa</b> (Kenya, Somalia, Ethiopia), bringing a terrible drought.'),
      australia: T('2022 年 2、3 月，<b>澳洲東部</b>一個星期下了超過一公尺的雨，到處淹大水。', 'In February and March 2022, parts of <b>eastern Australia</b> got more than a metre of rain in a week, with huge floods.'),
      third: T('<b>第三個反聖嬰冬天！</b>1950 年以來，連續三個冬天只發生過三次。繼續吹！', '<b>A third La Niña winter!</b> Since 1950 that has happened only three times. Keep blowing!'),
      over: T('2023 年初反聖嬰結束了。現在<b>慢慢放開</b>，讓東邊回暖。', 'La Niña ended in early 2023. Now <b>ease off</b> and let the east warm up.'),
      nino23: T('信風變弱，<b>聖嬰回來了！</b>氣候就像大怒神，一下往這邊、一下往那邊。', 'The trade winds weaken and <b>El Niño is back!</b> The climate swings like a pirate-ship ride, one way and then the other.'),
    }[n.id];
  }
  function clearTalk(id) {
    return {
      trade: T('<b>滿載而歸！</b>你剛剛做的就是<b>信風</b>的工作：把暖水吹到西邊（印尼那邊的海面比較高），東邊的<b>冷水湧上來</b>，帶來營養，鯷魚就來了。', '<b>Full nets!</b> You just did the <b>trade wind’s</b> job: pushing warm water west (the sea surface by Indonesia is higher) so <b>cold water wells up</b> in the east, bringing nutrients and anchovies.'),
      walker: T('<b>風調雨順！</b>暖水上面的空氣上升下雨，在東邊下沉，再變成信風吹回來：<b>華克環流</b>。信風太弱＝聖嬰，太強＝反聖嬰，就像蹺蹺板。', '<b>Just right!</b> Air rises and rains over the warm water, sinks in the east and blows back as the trade wind: the <b>Walker circulation</b>. Too weak = El Niño, too strong = La Niña, like a seesaw.'),
      kelvin: T('<b>擋住暖水波了！</b>科學家用一整排<b>浮標</b>看海面下的暖水往東走，就能提早好幾個月預報聖嬰。', '<b>Warm wave tamed!</b> Scientists watch warm water moving east beneath the surface with a line of <b>buoys</b>, which lets them forecast El Niño months ahead.'),
      modoki: T('<b>預報成功！</b>同樣是聖嬰，暖水停在<b>中間</b>和跑到<b>東邊</b>，下雨的地方不一樣。這就是 Modoki：「很像、但不一樣」。', '<b>Forecast done!</b> Both are El Niño, but warm water in the <b>middle</b> and warm water in the <b>east</b> bring rain to different places. That is Modoki: “similar, but different”.'),
      triple: T('<b>你重現了三重反聖嬰！</b>2020 到 2023 年連續三個冬天，接著 2023 年聖嬰回來。科學家還在研究它為什麼撐這麼久。', '<b>You replayed the triple-dip La Niña!</b> Three winters from 2020 to 2023, then El Niño returned in 2023. Scientists are still studying why it lasted so long.'),
    }[id];
  }
  function fixTalk() {
    const r = cg.result;
    if (r === 'fish' || r === 'dry' || r === 'iguana') return T('改進：盯著<b>黃色箭頭</b>，它往右（等一下會變暖）就<b>先按住</b>。海洋反應比較慢，等東邊變暖才吹就來不及了。', 'Fix: watch the <b>yellow arrow</b>; when it points right (warming ahead), <b>hold early</b>. The ocean is slow: if you wait until the east is warm, it is too late.');
    if (r === 'wet') return T('改進：不要一直按著！黃色箭頭往左（等一下會變冷）就<b>放開</b>，讓信風弱一點。', 'Fix: don’t hold all the time! When the yellow arrow points left (cooling ahead), <b>let go</b> so the wind eases.');
    if (r === 'time') return T('改進：中太平洋型＝<b>西段放開、東段一直吹</b>；正常＝兩段都吹一點；聖嬰＝<b>兩段都放開</b>。', 'Fix: central-Pacific type = <b>let go of the west, keep blowing the east</b>; normal = a bit of both; El Niño = <b>let go of both</b>.');
    return T('改進：看黃色箭頭會不會跑出<b>綠色框</b>。快跑到右邊就按住，快跑到左邊就放開。', 'Fix: check whether the yellow arrow is leaving the <b>green box</b>. Heading right: hold. Heading left: let go.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'iguana') {
      const g = rs.iguana.g;
      if (!g) return T('你是加拉巴哥的<b>海鬣蜥</b>，只吃海裡的海藻。聖嬰要來了，海藻會死掉！吃不飽時<b>按住「縮小」</b>，身體變小就吃得少；食物回來再<b>長回去</b>。撐過一年半！', 'You are a Galápagos <b>marine iguana</b> that eats only seaweed. El Niño is coming and the seaweed will die! When food runs short, <b>hold “Shrink”</b>: a smaller body needs less food. When food returns, <b>grow back</b>. Survive a year and a half!');
      if (g.res === 'done') return T(`<b>成功！</b>你最小縮到 ${Math.round(g.minL)}%。真的海鬣蜥最多能縮短大約 <b>20%</b>（6、7 公分），聖嬰過後再長回去。科學家認為連骨頭都變短了，到底怎麼做到的，還在研究。`, `<b>You made it!</b> You shrank to ${Math.round(g.minL)}% at the smallest. Real marine iguanas can shorten by about <b>20%</b> (6 or 7 cm) and grow back after El Niño. Scientists think even their bones shorten; exactly how is still being studied.`);
      if (g.res === 'starve') return T('<b>力氣用完了！</b>身體大，要吃的就多。海藻變少的時候要<b>早點縮小</b>。', '<b>Out of energy!</b> A big body needs lots of food. When the seaweed starts to vanish, <b>shrink early</b>.');
      if (g.res === 'small') return T('<b>撐過聖嬰了，可是還沒長回來！</b>食物回來以後，要<b>按住「長回來」</b>。', '<b>You survived El Niño but haven’t grown back!</b> Once food returns, <b>hold “Grow back”</b>.');
      const m = g.t / M.IG.secPerMonth, food = M.igFood(m);
      if (food < 0.8 && g.L > 85) return T('<b>海藻變少了！</b>綠線比黃色虛線低，力氣一直在掉。快<b>按住「縮小」</b>！', '<b>The seaweed is vanishing!</b> The green line is below the dashed yellow line and your energy is draining. <b>Hold “Shrink”</b>!');
      if (food >= 1 && m > M.IG.ninoTo && g.L < 97) return T('<b>聖嬰結束，海藻長回來了！</b>按住「長回來」。長大要花一點力氣。', '<b>El Niño is over and the seaweed is back!</b> Hold “Grow back”. Growing costs a little energy.');
      return T('綠線是<b>食物</b>，黃色虛線是<b>身體要吃的</b>。綠線比較低，力氣就會一直掉。', 'The green line is <b>food</b>; the dashed yellow line is <b>what your body needs</b>. When green is lower, your energy drains.');
    }
    if (st === 'name') {
      const r = rs.name;
      if (r.i >= M.NAME_Q.length) return L(REC.name.text);
      if (r.ans !== null && r.ans !== 0) return T('再想想！提示：聖嬰常常在<b>12 月</b>前後最強。', 'Think again! Hint: El Niño often peaks around <b>December</b>.');
      return T('<b>名字的由來</b>：1600 年代，秘魯和厄瓜多的漁民發現，有些年海水突然變暖，魚都不見了……', '<b>Where the name comes from</b>: in the 1600s, fishers in Peru and Ecuador noticed that in some years the sea suddenly warmed and the fish vanished…');
    }
    if (st === 'map') {
      const r = rs.map;
      if (r.right >= M.MAP_NEED) return L(REC.map.text);
      if (r.ans && r.ans !== r.cur.id) return { elnino: T('這是<b>聖嬰</b>：東太平洋（右邊）紅一大片。', 'This is <b>El Niño</b>: a big red patch in the eastern Pacific (right).'), lanina: T('這是<b>反聖嬰</b>：一條藍色的冷舌頭從東邊往西伸。', 'This is <b>La Niña</b>: a blue cold tongue stretching west from the east.'), modoki: T('這是<b>中太平洋型</b>：中間紅、東邊藍。', 'This is the <b>central-Pacific type</b>: red in the middle, blue in the east.'), normal: T('這是<b>正常</b>：沒有特別暖或特別冷的地方。', 'This is <b>normal</b>: nothing especially warm or cold.') }[r.cur.id];
      return T('這張是「<b>比平常暖或冷多少</b>」的海溫圖。紅＝比平常暖、藍＝比平常冷。看看<b>赤道</b>上的顏色，選出是哪一種！', 'This map shows <b>how much warmer or colder than normal</b> the sea is. Red = warmer, blue = colder. Look at the colours along the <b>equator</b> and pick the kind!');
    }
    const r = rs.seesaw;
    if (r.q >= 2) return L(REC.seesaw.text);
    if (r.tried.strong && r.tried.weak) {
      if (r.ans !== null && r.ans !== 0) return r.q === 0 ? T('再看一次：弱信風時，60 公尺深的地方已經在<b>溫躍層上面</b>，抽上來的是溫水喔。', 'Look again: with weak winds, 60 m deep is already <b>above the thermocline</b>, so the pump brings up warm water.') : T('想想看：東西溫差變小，推動信風的力量也變小。', 'Think: when the east–west difference shrinks, so does what drives the trade wind.');
      return r.q === 0 ? T('這就是舊實驗的問題：<b>信風變弱，東邊的冷水還能把海面降溫嗎？</b>', 'This is the old experiment’s question: <b>when the trade winds weaken, can the eastern cold water still cool the surface?</b>') : T('最後一題：東邊變暖以後，信風會怎樣？', 'Last question: once the east warms, what happens to the trade wind?');
    }
    if (r.last === 'strong') return T('<b>強信風</b>：東邊溫躍層很淺，60 公尺深已經是冷水，抽上來海面就變冷。換<b>弱信風</b>再抽一次！', '<b>Strong wind</b>: the eastern thermocline is shallow, so 60 m down is already cold water and pumping it up cools the surface. Now try <b>weak wind</b>!');
    if (r.last === 'weak') return T('<b>弱信風</b>：暖水倒灌回東邊，溫躍層<b>變深</b>了，60 公尺深還是溫水，抽上來也冷不下來！再試試<b>強信風</b>。', '<b>Weak wind</b>: warm water sloshes back east and the thermocline <b>sinks</b>, so 60 m down is still warm. Pumping it up can’t cool the surface! Try <b>strong wind</b> too.');
    return T('這是舊實驗<b>「聖嬰的海洋蹺蹺板」</b>：溫躍層像蹺蹺板，西邊深、東邊淺。選一種信風，按「<b>抽水</b>」，看湧升流從 60 公尺深抽上來的是冷水還是溫水。', 'This is the old experiment <b>“El Niño: an ocean seesaw”</b>: the thermocline tilts like a seesaw, deep in the west and shallow in the east. Pick a wind, press “<b>Pump</b>” and see whether upwelling from 60 m brings up cold or warm water.');
  }

  // ---------- 版面 ----------
  function dexHtml() {
    return `<div class="dex"><h3>${T('氣候收集卡', 'Climate cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'game' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function starRule(lv) {
    const L0 = M.level(lv);
    if (L0.cards) return [T(`時間剩 ${M.STAR_T[3]} 秒以上`, `${M.STAR_T[3]} s or more left`), T(`剩 ${M.STAR_T3} 秒以上`, `${M.STAR_T3} s or more left`)];
    if (L0.track) return [T('7 成時間在框裡', 'in the box 70% of the time'), T('8 成 5 在框裡', 'in the box 85% of the time')];
    return [T(`漁獲 ${M.CATCH_GOAL} 以上`, `catch ${M.CATCH_GOAL} or more`), lv === 0 ? T('沒有亮紅燈、沒吹出反聖嬰', 'no red alerts and no La Niña') : T('沒有地方亮紅燈（半格以下）', 'no red alerts (under half)')];
  }
  function statsHtml() {
    const s = cg.s, Lv = lvNow();
    const rows = [];
    if (Lv.regions.includes('fish')) rows.push(`<li>🐟 ${T('漁獲', 'Catch')} <b>${Math.round(s.catch)}</b></li>`);
    if (Lv.track) rows.push(`<li>🎯 ${T('在框裡', 'In the box')} <b>${Math.round(100 * s.inBand / Math.max(0.01, s.bandT))}%</b></li>`);
    if (Lv.cards) rows.push(`<li>🎯 ${T('預報卡', 'Cards')} <b>${Math.min(s.card, Lv.cards.length)}/${Lv.cards.length}</b></li>`);
    rows.push(`<li>🚨 ${T('最高警報', 'Top alert')} <b>${Math.round(s.maxTr)}</b></li>`);
    rows.push(`<li>🌬️ ${T('按住', 'Held')} <b>${s.holdT.toFixed(0)} ${T('秒', 's')}</b></li>`);
    if (Lv.regions.includes('iguana')) rows.push(`<li>🦎 ${T('海鬣蜥最小', 'Iguana min')} <b>${Math.round(s.igL)}%</b></li>`);
    return `<div class="ledger"><ul>${rows.join('')}</ul></div>`;
  }
  function meterHtml(id, ico, label) { return `<div class="meter"><span>${ico} ${label}</span><b id="m-${id}">-</b><span class="bar"><i id="b-${id}"></i></span></div>`; }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'game') {
      const top = unlockedLevel(), st = cg.stage, auto = cg.demo || cg.auto, Lv = lvNow();
      const meters = [meterHtml('wind', '🌬️', T('信風', 'Trade wind'))];
      if (Lv.regions.includes('fish')) meters.push(meterHtml('fish', '🐟', T('秘魯漁場', 'Peru fishery')));
      if (Lv.regions.includes('west')) meters.push(meterHtml('west', '🌧️', T('印尼的雨', 'Indonesia rain')));
      if (Lv.regions.includes('iguana')) meters.push(meterHtml('iguana', '🦎', T('海鬣蜥', 'Iguanas')));
      if (Lv.cards) meters.push(meterHtml('card', '🎯', T('預報卡', 'Forecast card')));
      if (Lv.track) meters.push(meterHtml('hist', '📅', T('跟上歷史', 'On track')));
      const rule = starRule(cg.lv);
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🌏 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `${Lv.two ? `<div class="two-btn blowpad"><button class="cta hold blow" id="blowW" type="button" ${auto ? 'disabled' : ''}>🌬️ ${T('西段信風', 'West wind')}</button><button class="cta hold blow" id="blowE" type="button" ${auto ? 'disabled' : ''}>🌬️ ${T('東段信風', 'East wind')}</button></div>`
    : `<button class="cta hold blow" id="blow" type="button" ${auto ? 'disabled' : ''}>🌬️ ${T('按住：吹信風', 'Hold: blow the trade wind')}</button>`}
          <p class="keys">${Lv.two ? T('也可以按住畫面左半邊／右半邊。鍵盤：← 西段、→ 東段、空白鍵兩段一起。', 'Or hold the left/right half of the screen. Keyboard: ← west, → east, Space both.') : T('也可以按住畫面。鍵盤：按住空白鍵或 ↑。', 'Or hold the screen. Keyboard: hold Space or ↑.')}</p>
          <div class="meters">${meters.join('')}</div>` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('任務完成！', 'Mission complete!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 過關　★ ${rule[0]}　★ ${rule[1]}`, `★ Clear　★ ${rule[0]}　★ ${rule[1]}`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}
            ${statsHtml()}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：聖嬰研究站 →', 'Next: the El Niño lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `${statsHtml()}<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', nextLevel);
      $('#next')?.addEventListener('click', () => setTab('lab'));
      bindHold($('#blow'), 'btn', 'both');
      bindHold($('#blowW'), 'btnW', 'w');
      bindHold($('#blowE'), 'btnE', 'e');
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; updatePlay();
    } else {
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'iguana') {
        const g = rs.iguana.g;
        body = g && !g.res ? `<div class="two-btn"><button class="cta small hold igs" id="igS" type="button">🦴 ${T('按住：縮小', 'Hold: shrink')}</button><button class="cta small hold igg" id="igG" type="button">🌱 ${T('按住：長回來', 'Hold: grow back')}</button></div>`
          : `<button class="cta small" id="igGo" type="button">▶ ${g ? T('再過一次聖嬰', 'Try El Niño again') : T('開始：一年半', 'Start: 18 months')}</button>`;
      } else if (st === 'name') {
        const r = rs.name;
        if (r.i < M.NAME_Q.length) { const q = NAME_TEXT[M.NAME_Q[r.i]]; body = `<fieldset class="quiz"><legend><i>?</i>${L(q.q)}</legend>${r.order.map((k) => `<button type="button" data-na="${k}" class="${r.ans === k ? (k === 0 ? 'right' : 'wrong') : ''}" ${r.ans === 0 ? 'disabled' : ''}>${L(q.a[k])}</button>`).join('')}</fieldset>`; }
      } else if (st === 'map') {
        const r = rs.map;
        body = r.right < M.MAP_NEED ? `<fieldset class="quiz"><legend><i>?</i>${T('這張海溫圖是哪一種？', 'Which kind is this map?')}</legend><div class="two">${M.MAP_KINDS.map((k) => `<button type="button" data-mp="${k}" class="${r.ans === k ? (k === r.cur.id ? 'right' : 'wrong') : ''}" ${r.ans ? 'disabled' : ''}>${PAT[k].ico} ${L(PAT[k].short)}</button>`).join('')}</div></fieldset>` : '';
      } else {
        const r = rs.seesaw;
        body = `<div class="two-btn"><button type="button" class="ghost tog" id="ssS" aria-pressed="${r.wind > 1}">🌬️ ${T('強信風', 'Strong wind')}</button><button type="button" class="ghost tog" id="ssW" aria-pressed="${r.wind <= 1}">🍃 ${T('弱信風', 'Weak wind')}</button></div>
          <button class="cta small" id="pump" type="button" ${r.pump ? 'disabled' : ''}>⬆️ ${T('抽水（湧升流）', 'Pump (upwelling)')}</button>`;
        if (r.tried.strong && r.tried.weak && r.q < 2) {
          const Q = r.q === 0 ? [T('信風變弱，東邊的冷水還能把海面降溫嗎？', 'When the trade winds weaken, can the eastern cold water still cool the surface?'), [T('不太能：溫躍層變深，抽上來的是溫水', 'Hardly: the thermocline sinks, so warm water comes up'), T('可以，一樣冷', 'Yes, just as cold'), T('會更冷', 'It gets even colder')]]
            : [T('東邊變暖以後，信風會怎樣？', 'Once the east warms, what happens to the trade wind?'), [T('變得更弱，東邊越來越暖（正回饋）', 'It weakens further and the east keeps warming (positive feedback)'), T('變得更強，馬上冷回來', 'It gets stronger and cools things right back'), T('完全不會變', 'It doesn’t change at all')]];
          const order = r.order || (r.order = shuffle(3));
          body += `<fieldset class="quiz"><legend><i>?</i>${Q[0]}</legend>${order.map((k) => `<button type="button" data-sa="${k}" class="${r.ans === k ? (k === 0 ? 'right' : 'wrong') : ''}" ${r.ans === 0 ? 'disabled' : ''}>${Q[1][k]}</button>`).join('')}</fieldset>`;
        }
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${M.STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('iguana') ? 'done' : ''}">${T('當海鬣蜥，縮小撐過聖嬰再長回來', 'Shrink through El Niño as an iguana, then grow back')}</li>
          <li class="${done('name') ? 'done' : ''}">${T('答對聖嬰名字的四個問題', 'Answer four questions about the name')}</li>
          <li class="${done('map') ? 'done' : ''}">${T(`看懂 ${M.MAP_NEED} 張海溫圖`, `Read ${M.MAP_NEED} sea maps`)}</li>
          <li class="${done('seesaw') ? 'done' : ''}">${T('用強、弱信風各抽一次水，答對蹺蹺板問題', 'Pump with strong and weak wind and answer the seesaw questions')}</li>
        </ul>
        ${M.STATIONS.every(done) ? `<p class="fact">🎧 ${T(`四站都完成了！你是<b>聖嬰小博士</b>。<a href="${C.podcast.url}">聽 C.17</a> 聽更多氣候大怒神的故事。`, `All four stations done! You are an <b>El Niño expert</b>. <a href="${C.podcast.url}">Listen to C.17</a> for more.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-na]').forEach((b) => { b.onclick = () => nameAnswer(+b.dataset.na); });
      panel.querySelectorAll('[data-mp]').forEach((b) => { b.onclick = () => mapAnswer(b.dataset.mp); });
      panel.querySelectorAll('[data-sa]').forEach((b) => { b.onclick = () => ssAnswer(+b.dataset.sa); });
      $('#igGo')?.addEventListener('click', igGo);
      bindLabHold($('#igS'), 's'); bindLabHold($('#igG'), 'g');
      $('#ssS')?.addEventListener('click', () => ssWind(1.4));
      $('#ssW')?.addEventListener('click', () => ssWind(0.4));
      $('#pump')?.addEventListener('click', ssPump);
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  /** 按住型按鈕：按下＝開始吹，放開＝停。 */
  function bindHold(el, key, side) {
    if (!el) return;
    const on = (e) => { if (el.disabled || cg.stage !== 'play') return; ac(); e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } held.set(key, side); el.classList.add('down'); };
    const off = () => { held.delete(key); el.classList.remove('down'); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); if (cg.stage === 'play' && !el.disabled) { held.set(key + 'k', side); el.classList.add('down'); } } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); held.delete(key + 'k'); el.classList.remove('down'); } });
    el.addEventListener('click', (e) => e.preventDefault());
  }
  function bindLabHold(el, key) {
    if (!el) return;
    const on = (e) => { ac(); e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } labHeld.add(key); el.classList.add('down'); };
    const off = () => { labHeld.delete(key); el.classList.remove('down'); };
    el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); labHeld.add(key); el.classList.add('down'); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); off(); } });
  }
  let gameKey = '', labKey = '';
  function setMeter(id, txt, frac, cls) {
    const b = $(`#m-${id}`), i = $(`#b-${id}`); if (!b) return;
    if (b.textContent !== txt) b.textContent = txt;
    if (cls !== undefined && b.className !== cls) b.className = cls;
    if (i) { i.style.width = `${clamp(frac, 0, 1) * 100}%`; i.className = frac > 0.6 ? 'hot' : ''; }
  }
  function updatePlay() {
    if (tab !== 'game' || !$('#talk')) return;
    const s = cg.s, Lv = lvNow();
    if (cg.stage === 'play') {
      setMeter('wind', Lv.two ? `${s.tw.toFixed(1)}× / ${s.te.toFixed(1)}×` : `${((s.tw + s.te) / 2).toFixed(1)} ${T('倍', '×')}`, (s.tw + s.te) / 4, '');
      setMeter('fish', s.fishD > 0.7 ? T('魚很多', 'Lots of fish') : s.fishD > 0.3 ? T('魚變少了', 'Fewer fish') : T('魚不見了！', 'No fish!'), s.tr.fish / 100, s.fishD > 0.7 ? 'ok' : s.fishD > 0.3 ? '' : 'bad');
      const wt = Math.max(s.tr.dry, s.tr.wet);
      setMeter('west', s.R < -M.DRY ? T('太乾了！', 'Too dry!') : s.R > M.WET ? T('太多雨！', 'Too wet!') : T('剛剛好', 'Just right'), wt / 100, s.R < -M.DRY || s.R > M.WET ? 'bad' : 'ok');
      setMeter('iguana', s.igL < 99 ? T(`縮了 ${Math.round(100 - s.igL)}%`, `shrank ${Math.round(100 - s.igL)}%`) : T('吃得飽', 'Well fed'), s.tr.iguana / 100, s.tr.iguana > 50 ? 'bad' : s.igL < 99 ? '' : 'ok');
      if (Lv.cards) setMeter('card', `${Math.min(s.card + 1, Lv.cards.length)}/${Lv.cards.length} ${L(PAT[Lv.cards[Math.min(s.card, Lv.cards.length - 1)]].short)}`, s.cardT / Lv.hold, M.pattern(s) === Lv.cards[s.card] ? 'ok' : '');
      if (Lv.track) { const ok = Math.abs(s.E - M.histAt(s.t)) <= M.BAND; setMeter('hist', ok ? T('在框裡 ✓', 'In the box ✓') : T('離開框了！', 'Out of the box!'), s.tr.hist / 100, ok ? 'ok' : 'bad'); }
      const bw = $('#blow'), bW = $('#blowW'), bE = $('#blowE'), auto = cg.demo || cg.auto;
      if (auto) { bw?.classList.toggle('on', !!cg.inp.w); bW?.classList.toggle('on', !!cg.inp.w); bE?.classList.toggle('on', !!cg.inp.e); }
      else { const i = inputNow(); bw?.classList.toggle('on', i.w); bW?.classList.toggle('on', i.w); bE?.classList.toggle('on', i.e); }
    }
    const talk = gameTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[Lv.id].name)}：東太平洋比平常 ${sgn(s.E)}°C。`, `${L(LEVEL_TEXT[Lv.id].name)}: the eastern Pacific is ${sgn(s.E)}°C from normal.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`聖嬰研究站：${L(ST_TEXT[rs.st].name)}`, `El Niño lab: ${L(ST_TEXT[rs.st].name)}`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetGame();
    tab = next; $('#float').replaceChildren(); parts.length = 0; held.clear(); labHeld.clear();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('地球的氣候大怒神', 'Earth’s climate pirate-ship ride')}</p>
          <h1>${T('<em>太平洋大怒神</em>：聖嬰與反聖嬰', 'The <em>Pacific see-saw</em>: El Niño and La Niña')}</h1>
          <p class="sub">${T('按住吹信風，把暖水吹到西邊、讓東邊湧上冷水。風太弱變聖嬰，太強變反聖嬰：讓漁民有魚抓、印尼不乾旱也不淹水！', 'Hold to blow the trade wind, pushing warm water west so cold water wells up in the east. Too weak and you get El Niño, too strong and you get La Niña: keep the fishers fed and Indonesia neither parched nor flooded!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="game" aria-selected="${tab === 'game'}"><span class="n">1</span><span class="t">🌏 ${T('太平洋大怒神', 'Pacific see-saw')}<small>${T('信風、華克環流、暖水波、中太平洋型、三重反聖嬰', 'Trade winds, Walker loop, warm waves, Modoki, triple dip')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('聖嬰研究站', 'El Niño lab')}<small>${T('縮骨功、名字、海溫圖、蹺蹺板', 'Shrinking, the name, sea maps, seesaw')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('氣候大怒神的三個祕密', 'Three secrets of the climate see-saw')}</h2>
          <div class="steps">
            <article><div class="ico">🌬️</div><h3>${T('信風和蹺蹺板', 'Trade winds and a seesaw')}</h3><p>${T('赤道太平洋平常吹<b>東風（信風）</b>，把暖水吹到西邊，印尼那邊的海面比較高、比較暖；東邊的<b>冷水湧上來</b>，帶來營養，秘魯的鯷魚很多。暖水和冷水的交界叫<b>溫躍層</b>，像蹺蹺板一樣西邊深、東邊淺。', 'The equatorial Pacific usually has <b>easterly trade winds</b> that push warm water west, so the sea by Indonesia is higher and warmer, while <b>cold water wells up</b> in the east and feeds Peru’s anchovies. The boundary between warm and cold water, the <b>thermocline</b>, tilts like a seesaw: deep in the west, shallow in the east.')}</p></article>
            <article><div class="ico">👦👧</div><h3>${T('調皮的兄妹', 'A mischievous brother and sister')}</h3><p>${T('每 2 到 7 年，信風變弱，暖水倒灌回東邊：<b>聖嬰</b>來了，鯷魚不見、南美洲下暴雨、印尼澳洲乾旱。信風特別強時是<b>反聖嬰</b>：西邊淹水、東邊更冷，大西洋颶風更容易長大。2020–2023 年反聖嬰還連來了三個冬天。', 'Every 2 to 7 years the trade winds weaken and warm water sloshes back east: <b>El Niño</b> arrives, the anchovies vanish, South America gets downpours and Indonesia and Australia get drought. When the winds blow extra hard it is <b>La Niña</b>: floods in the west, colder water in the east and more Atlantic hurricanes. From 2020 to 2023 La Niña came three winters in a row.')}</p></article>
            <article><div class="ico">🦎</div><h3>${T('海鬣蜥的縮骨功', 'The shrinking iguana')}</h3><p>${T('聖嬰時加拉巴哥的海變暖，海藻死掉，<b>海鬣蜥</b>會把身體縮短大約 20%，吃得少一點撐過去，再長回來。科學家還發現暖水有時停在<b>太平洋中間</b>（中太平洋型聖嬰），讓預報更難。', 'In El Niño years the Galápagos sea warms and the seaweed dies, so <b>marine iguanas</b> shrink by about 20%, eat less, survive, and then grow back. Scientists have also found that the warm water sometimes stops in the <b>middle of the Pacific</b> (central-Pacific El Niño), which makes forecasting harder.')}</p></article>
          </div>
          <p class="more">${T('💡 這是幫助理解的遊戲：真的信風沒有人能控制，時間也快了好幾百萬倍。想知道最新的聖嬰、反聖嬰預報，可以看中央氣象署或 NOAA 的消息。', '💡 This is a game to build intuition: nobody can control the real trade winds, and time runs millions of times faster here. For the latest El Niño and La Niña outlooks, check your national weather service or NOAA.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：信風和華克環流、聖嬰和反聖嬰、秘魯的鯷魚、海鬣蜥的縮骨功、三重反聖嬰和中太平洋型聖嬰。', 'This experiment game goes with this episode of Science Good Listen: trade winds and the Walker circulation, El Niño and La Niña, Peru’s anchovies, the shrinking marine iguana, the triple-dip La Niña and central-Pacific El Niño.')}</p>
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
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); else if (audio.windG) audio.windG.gain.value = 0; };
    canvas.onpointerdown = (e) => {
      ac();
      if (tab === 'game') {
        if (cg.stage === 'ready') { startGame(); return; }
        if (cg.stage === 'play' && !cg.demo && !cg.auto) {
          const r = canvas.getBoundingClientRect(), side = lvNow().two ? (e.clientX - r.left < cw / 2 ? 'w' : 'e') : 'both';
          held.set('p' + e.pointerId, side); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
          e.preventDefault();
        }
        return;
      }
      fitView();
      if (rs.st === 'seesaw') ssPump();
      else if (rs.st === 'iguana' && (!rs.iguana.g || rs.iguana.g.res)) igGo();
    };
    const up = (e) => { held.delete('p' + e.pointerId); };
    canvas.onpointerup = up; canvas.onpointercancel = up; canvas.addEventListener('lostpointercapture', up);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：空白鍵／↑＝吹信風；第 4 關 ← 西段、→ 東段
  const KEYS = { ' ': 'both', ArrowUp: 'both', w: 'both', W: 'both', ArrowLeft: 'w', a: 'w', A: 'w', ArrowRight: 'e', d: 'e', D: 'e', l: 'e', L: 'e' };
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations, .two-btn, #blow, #pump, #igGo')) return;
    if (tab !== 'game') return;
    if (cg.stage === 'play' && !cg.demo && !cg.auto) {
      let side = KEYS[e.key]; if (!side) return;
      if (!lvNow().two && side !== 'both') side = 'both';
      if (e.key === ' ' && !onBody) return;
      held.set('k' + e.key.toLowerCase(), side); e.preventDefault();
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { held.delete('k' + e.key.toLowerCase()); });
  window.addEventListener('blur', () => { held.clear(); labHeld.clear(); });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'game') { stepGame(dt); drawGame(); }
    else {
      windSound(0);
      stepParts(dt); stepIguana(dt); stepSeesaw(); fitView(); screen(); ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch);
      if (rs.st === 'iguana') drawIguana(); else if (rs.st === 'name') drawName(); else if (rs.st === 'map') drawMap(); else drawSeesaw();
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__ensolab = { cg, rs, M, held, startGame, retry, demo, selectLevel, setTab, setStation, nameAnswer, mapAnswer, ssWind, ssPump, ssAnswer, igGo, labHeld, play(i) { if (tab !== 'game') setTab('game'); if (cg.stage === 'play') resetGame(); if (i !== undefined && M.LEVELS[i]) cg.lv = i; resetGame(); startGame('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
