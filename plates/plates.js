'use strict';
// 推一推板塊，山就長出來——玩法一「板塊任務」（按住推板塊、躲颱風、警報響了趴下），玩法二「地形圖鑑」。
// 規則和數字來自 plates-model.js，這裡是畫面、操作和聲音。
(() => {
  const C = window.CONFIG, M = window.PlatesModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'quest';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => { const u = clamp(t, 0, 1); return u * u * (3 - 2 * u); };
  const bump = (u) => Math.max(0, 1 - u * u) ** 1.5;
  const fmt = (n) => Math.round(n).toLocaleString(lang ? 'en-US' : 'zh-TW');
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const PAIR = {
    cc: { ico: '⛰️⛰️', name: ['兩塊大陸', 'Two continents'] },
    oc: { ico: '🌊⛰️', name: ['海洋＋大陸', 'Ocean + continent'] },
    oo: { ico: '🌊🌊', name: ['兩塊海洋', 'Two oceans'] },
  };
  const MOTION = {
    push: { ico: '➡️⬅️', name: ['推擠', 'Push together'], hold: ['用力推！', 'Push!'] },
    pull: { ico: '⬅️➡️', name: ['拉開', 'Pull apart'], hold: ['用力拉！', 'Pull!'] },
    slide: { ico: '⬆️⬇️', name: ['擦肩而過', 'Slide past'], hold: ['讓它們擦過去！', 'Slide!'] },
  };
  const TYPE = {
    mountain: {
      name: ['高山', 'High mountains'], sci: ['科學家叫它「大陸碰撞」', 'Scientists call it a continental collision'],
      mid: ['兩塊大陸撞在一起了！地殼開始皺起來……', 'Two continents have run into each other! The crust starts to crumple…'],
      why: ['兩塊大陸一樣輕，誰也鑽不下去，只好擠成一團往上拱，地殼皺起來就變成<b>高山</b>。', 'Two continents are equally light, so neither can sink. They crumple and pile up, and the wrinkled crust becomes <b>high mountains</b>.'],
      real: ['喜馬拉雅山就是印度撞上亞洲擠出來的，到現在還在慢慢長高。台灣的高山也是板塊推擠擠出來的。', 'The Himalayas rose when India ran into Asia, and they are still slowly growing. Taiwan\'s high mountains were squeezed up by colliding plates too.'],
      hint: ['提示：兩塊大陸，用力推擠。', 'Hint: two continents, pushed together.'],
    },
    arc: {
      name: ['海溝和火山山脈', 'Trench and volcano range'], sci: ['科學家叫這裡「隱沒帶」', 'Scientists call this a subduction zone'],
      mid: ['海洋板塊比較重，開始往大陸下面鑽，彎下去的地方出現<b>海溝</b>。', 'The ocean plate is heavier, so it starts to dive under the continent. A <b>trench</b> appears where it bends down.'],
      why: ['海洋板塊鑽到很深的地方，帶下去的水讓上面的岩石熔化，岩漿往上冒，就在大陸邊緣長出<b>一排火山</b>。', 'When the ocean plate dives deep, the water it carries melts the rock above. Magma rises and builds <b>a row of volcanoes</b> along the edge of the continent.'],
      real: ['南美洲的安地斯山脈就是這樣來的，旁邊的海溝大約有 8 公里深。', 'The Andes in South America formed this way, next to a trench about 8 km deep.'],
      hint: ['提示：一塊海洋、一塊大陸，推擠。', 'Hint: one ocean plate and one continent, pushed together.'],
    },
    island: {
      name: ['海溝和火山島', 'Trench and volcanic islands'], sci: ['科學家叫它「島弧」', 'Scientists call it an island arc'],
      mid: ['一塊海洋板塊往另一塊下面鑽，海溝越來越深。', 'One ocean plate dives under the other, and the trench gets deeper and deeper.'],
      why: ['比較老、比較重的那塊海洋板塊往下鑽。岩漿從海底一直往上堆，堆出海面就變成<b>一串火山島</b>。', 'The older, heavier ocean plate dives down. Magma piles up from the seafloor until it breaks the surface as <b>a chain of volcanic islands</b>.'],
      real: ['日本和馬里亞納群島都是這樣長出來的。馬里亞納海溝將近 11 公里深，是全世界最深的地方。', 'Japan and the Mariana Islands grew this way. The Mariana Trench is almost 11 km deep, the deepest place on Earth.'],
      hint: ['提示：兩塊海洋，推擠。', 'Hint: two ocean plates, pushed together.'],
    },
    ridge: {
      name: ['中洋脊', 'Mid-ocean ridge'], sci: ['科學家叫它「海底擴張」', 'Scientists call it seafloor spreading'],
      mid: ['板塊拉開了，熱熱的岩漿從裂縫冒上來！', 'The plates are pulling apart, and hot magma is rising into the gap!'],
      why: ['岩漿冒上來補滿裂縫，冷卻後變成<b>新的海底</b>。越靠近中間的海底越年輕。', 'Magma rises to fill the gap and cools into <b>brand-new seafloor</b>. The closer to the middle, the younger the seafloor.'],
      real: ['大西洋中間有一條長長的中洋脊。冰島就坐在上面，每年被拉開大約 2 公分。', 'A long ridge runs down the middle of the Atlantic. Iceland sits right on it and is pulled apart by about 2 cm every year.'],
      hint: ['提示：有海洋板塊，拉開。', 'Hint: at least one ocean plate, pulled apart.'],
    },
    rift: {
      name: ['大裂谷', 'Rift valley'], sci: ['科學家叫它「大陸裂谷」', 'Scientists call it a continental rift'],
      mid: ['大陸被拉開，地殼越來越薄，中間開始往下陷。', 'The continent is being pulled apart. The crust thins and the middle starts to sink.'],
      why: ['中間一塊一塊往下掉，變成又長又深的<b>裂谷</b>。繼續拉下去，海水會流進來，變成新的海。', 'Blocks drop down one by one to make a long, deep <b>rift valley</b>. Keep pulling and seawater flows in to make a new sea.'],
      real: ['非洲東邊的東非大裂谷正在慢慢裂開。紅海就是大陸裂開以後海水流進來的。', 'The East African Rift is slowly splitting Africa. The Red Sea formed when a continent split and seawater flowed in.'],
      hint: ['提示：兩塊大陸，拉開。', 'Hint: two continents, pulled apart.'],
    },
    fault: {
      name: ['斷層', 'Fault'], sci: ['科學家叫它「轉形斷層」', 'Scientists call it a transform fault'],
      mid: ['板塊邊緣很粗糙，卡住了……力量越積越多……', 'The plate edges are rough and stuck… the force keeps building…'],
      why: ['兩塊板塊擦肩而過，不長山也沒有火山。可是它們會卡住，等力量夠大才突然滑動，這一下就是<b>地震</b>！', 'Two plates slide past each other with no mountains and no volcanoes. But they stick, and when the force is big enough they slip suddenly. That jolt is an <b>earthquake</b>!'],
      real: ['美國加州的聖安地列斯斷層就是這樣，每年錯開幾公分，河流和道路都被它拉歪了。', 'The San Andreas Fault in California works like this. It shifts a few centimetres a year, bending rivers and roads.'],
      hint: ['提示：選「擦肩而過」。', 'Hint: choose “Slide past”.'],
    },
  };
  function typeIcon(type) {
    const sea = '<rect x="0" y="36" width="64" height="28" fill="#2f78b7"/>';
    const art = {
      mountain: '<path d="M0 52 L14 38 L22 44 L32 12 L42 40 L50 34 L64 52 V64 H0Z" fill="#b98a5e"/><path d="M32 12 L27 28 L32 25 L37 28Z" fill="#fff"/>',
      arc: `${sea}<path d="M30 64 V44 L40 38 L47 22 L54 38 L64 40 V64Z" fill="#b98a5e"/><path d="M0 46 H22 L36 64 H0Z" fill="#44546e"/><circle cx="47" cy="15" r="5" fill="#b9aeb4"/><path d="M45 22 h4 l-1 5 h-2Z" fill="#ff8a3d"/>`,
      island: `${sea}<path d="M0 48 H20 L34 64 H0Z" fill="#44546e"/><path d="M28 64 V50 H36 L44 26 L52 50 H64 V64Z" fill="#6f6a66"/><path d="M40.5 36 L44 26 L47.5 36Z" fill="#6fb35f"/><circle cx="44" cy="18" r="5" fill="#b9aeb4"/>`,
      ridge: `${sea}<path d="M0 50 H20 L30 42 L32 45 L34 42 L44 50 H64 V64 H0Z" fill="#44546e"/><path d="M26 64 L32 44 L38 64Z" fill="#ff8a3d"/><path d="M12 30 l-7 4 l7 4 M52 30 l7 4 l-7 4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
      rift: '<path d="M0 34 H18 L22 42 H27 L29 50 H35 L37 42 H42 L46 34 H64 V64 H0Z" fill="#b98a5e"/><rect x="28" y="46" width="8" height="4" fill="#4aa3df"/><path d="M12 22 l-7 4 l7 4 M52 22 l7 4 l-7 4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
      fault: '<rect x="0" y="0" width="64" height="32" fill="#78b565"/><rect x="0" y="32" width="64" height="32" fill="#6aa659"/><path d="M40 0 V32 M24 32 V64" stroke="#3f8fd0" stroke-width="6"/><path d="M0 32 H64" stroke="#3a2a22" stroke-width="2.5"/><path d="M8 24 h12 l-4 -4 M56 40 h-12 l4 4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    }[type];
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><clipPath id="p-${type}"><circle cx="32" cy="32" r="31"/></clipPath><g clip-path="url(#p-${type})"><rect width="64" height="64" fill="#9fd4ee"/>${art}</g><circle cx="32" cy="32" r="30.5" fill="none" stroke="#0f2033" stroke-width="1"/></svg>`;
  }


  // ---------- 板塊任務的文字 ----------
  const LEVEL_TEXT = {
    peak: { ico: '⛰️', name: ['長出一座山', 'Grow a mountain'], short: ['高山', 'Mountain'],
      goal: ['把山推到 3,000 公尺高', 'Push a mountain up to 3,000 m'] },
    isles: { ico: '🌋', name: ['一串火山島', 'Volcanic islands'], short: ['火山島', 'Islands'],
      goal: ['讓 3 座火山島冒出海面', 'Make 3 volcanic islands rise from the sea'] },
    ocean: { ico: '🌊', name: ['撕開大陸變成海', 'Tear open a new sea'], short: ['新的海', 'New sea'],
      goal: ['把大陸撕開，讓海水流進來', 'Tear the continent apart and let the sea in'] },
    fault: { ico: '⚡', name: ['斷層小鎮', 'Fault town'], short: ['斷層', 'Fault'],
      goal: ['斷層滑 3 次，村子不能垮', 'The fault slips 3 times: keep the village standing'] },
    taiwan: { ico: '🌏', name: ['真實事件：台灣長出來', 'Real event: Taiwan rises'], short: ['台灣', 'Taiwan'],
      goal: ['把台灣推到玉山那麼高：3,952 公尺', 'Push Taiwan up as high as Yushan: 3,952 m'] },
  };
  const READY = {
    peak: ['兩塊大陸要撞在一起了！<b>按住「推擠」</b>把山推高。小心，<b>雨會一直把山沖矮</b>，不要停！', 'Two continents are about to crash! <b>Hold “Push”</b> to squeeze up a mountain. Careful: <b>rain keeps washing it down</b>, so don’t stop!'],
    isles: ['海上要長出<b>一串火山島</b>。先想一想：<b>要選哪兩塊板塊？</b>選好再推！', 'A <b>chain of volcanic islands</b> must rise from the sea. Think first: <b>which two plates do you need?</b> Pick, then push!'],
    ocean: ['把一塊大陸<b>撕開</b>，變成新的海！板塊要<b>怎麼動</b>？選好再按住。', 'Tear a continent <b>apart</b> to make a new sea! <b>How should the plates move?</b> Pick, then hold.'],
    fault: ['這兩塊板塊要<b>擦肩而過</b>，可是邊緣卡住了，力量會越積越多。<b>📢 警報一響，馬上按「🙇 趴下」</b>！', 'These plates must <b>slide past</b> each other, but their edges are stuck and the force keeps building. <b>When the 📢 alarm sounds, press “🙇 Duck” right away</b>!'],
    taiwan: ['真實事件！菲律賓海板塊帶著<b>一串火山島</b>撞上歐亞大陸，擠出台灣。要一直推、撐過<b>颱風</b>，還要<b>趴下</b>躲地震！', 'A real event! The Philippine Sea Plate carries a <b>chain of volcanic islands</b> into Eurasia and squeezes up Taiwan. Keep pushing, beat the <b>typhoons</b> and <b>duck</b> when quakes come!'],
  };
  const FAIL = {
    short: ['<b>時間到了，山不夠高！</b>雨一直把山沖矮，推得不夠多，山就長不高。', '<b>Time’s up and the mountain is too low!</b> Rain keeps washing it down, and it wasn’t pushed enough to grow.'],
    slow: ['<b>時間到了，還沒完成！</b>板塊每年只動幾公分，要推好久好久。', '<b>Time’s up and it isn’t finished!</b> Plates move only a few centimetres a year, so it takes a very long push.'],
    stuck: ['<b>時間到了，斷層還卡著！</b>板塊沒動，力量就不會累積，也不會滑。', '<b>Time’s up and the fault is still stuck!</b> If the plates don’t move, no force builds up and nothing slips.'],
    'pair-cc': ['<b>擠出一座大山……可是海鳥找不到島！</b>兩塊大陸一樣輕，誰都鑽不下去，只會皺成山。', '<b>A big mountain… but the seabirds can’t find an island!</b> Two continents are equally light. Neither sinks, so they just crumple into mountains.'],
    'pair-oc': ['<b>火山長到大陸上了，不是島！</b>海洋板塊鑽到大陸下面，火山就長在大陸邊。', '<b>The volcanoes grew on the continent, not as islands!</b> The ocean plate dives under the continent, so the volcanoes rise on its edge.'],
    'motion-push': ['<b>擠成一座山了！</b>推擠只會把大陸擠在一起，不會裂開。', '<b>It crumpled into a mountain!</b> Pushing squeezes continents together. It never splits them.'],
    'motion-slide': ['<b>大陸只是擦過去，沒有裂開！</b>擦肩而過只有斷層和地震。', '<b>The continents just slid past without splitting!</b> Sliding only makes a fault and earthquakes.'],
    village: ['<b>村子被震垮了！</b>警報響的時候村民沒趴下，屋頂一個一個掉下來。（還好大家只是頭昏眼花。）', '<b>The village fell down!</b> Nobody ducked when the alarm rang, and the roofs came down one by one. (Luckily everyone is just dizzy.)'],
  };
  const FIX = {
    short: ['改進：<b>一直按住不要放</b>，推得比雨沖得快，山才會越長越高。', 'Fix: <b>hold and don’t let go</b>. Push faster than the rain washes it away and the mountain keeps growing.'],
    slow: ['改進：<b>按住不要放</b>，讓板塊一直動。', 'Fix: <b>hold the button</b> so the plates keep moving.'],
    stuck: ['改進：<b>按住「擦過去」</b>，看右邊的力量表變滿。', 'Fix: <b>hold “Slide”</b> and watch the force meter on the right fill up.'],
    'pair-cc': ['改進：火山島長在海裡，選<b>兩塊海洋板塊</b>。', 'Fix: volcanic islands grow in the sea. Pick <b>two ocean plates</b>.'],
    'pair-oc': ['改進：要長在海中間的島，<b>兩塊都選海洋板塊</b>。', 'Fix: for islands out at sea, make <b>both plates ocean plates</b>.'],
    'motion-push': ['改進：要變出新的海，選<b>「拉開」</b>。', 'Fix: to make a new sea, pick <b>“Pull apart”</b>.'],
    'motion-slide': ['改進：選<b>「拉開」</b>，讓兩塊大陸越離越遠。', 'Fix: pick <b>“Pull apart”</b> so the continents drift away from each other.'],
    village: ['改進：聽到 <b>📢 警報</b> 就按 <b>🙇 趴下</b>。太早按也不行，村民趴一下就會起來。', 'Fix: when you hear the <b>📢 alarm</b>, press <b>🙇 Duck</b>. Not too early: villagers only stay down for a moment.'],
  };
  const FAIL_POP = { short: '💧⛰️', slow: '⏰', stuck: '⏰', 'pair-cc': '🏔️❓', 'pair-oc': '🌋❓', 'motion-push': '⛰️❓', 'motion-slide': '↔️❓', village: '🏚️💫' };
  const WIN = {
    peak: ['<b>山長出來了！</b>兩塊大陸一樣輕，誰都不肯往下鑽，只好擠成高山。喜馬拉雅山就是印度撞上亞洲擠出來的。', '<b>The mountain rose!</b> Two light continents refuse to sink, so they pile up into high mountains. The Himalayas formed when India crashed into Asia.'],
    isles: ['<b>三座火山島冒出海面！</b>比較重的海洋板塊往下鑽，帶下去的水讓岩石熔化，岩漿往上堆出一串島。', '<b>Three volcanic islands broke the surface!</b> The heavier ocean plate dives down, the water it carries melts the rock above, and magma piles up into a chain of islands.'],
    ocean: ['<b>新的海誕生了！</b>大陸被拉開、中間陷下去，海水流進來，岩漿冒上來長出新的海底。紅海就是這樣來的。', '<b>A new sea is born!</b> The continent was pulled apart, the middle sank, the sea flowed in and magma rose to make new seafloor. That is how the Red Sea formed.'],
    fault: ['<b>撐過三次地震！</b>斷層卡住、力量越積越多，一滑就是地震。地震擋不住，可是<b>趴下、掩護、穩住</b>能保護自己。', '<b>You got through three earthquakes!</b> The fault sticks, the force builds, and when it slips that is an earthquake. We can’t stop quakes, but <b>Drop, Cover and Hold On</b> keeps us safe.'],
    taiwan: ['<b>台灣長出來了！</b>板塊推得比颱風沖得快，山越長越高，長到玉山 3,952 公尺。台灣到現在還在被推著，所以也常常有地震。', '<b>Taiwan has risen!</b> The plates pushed faster than the typhoons could wash it away, all the way up to Yushan’s 3,952 m. Taiwan is still being pushed today, which is why it has so many earthquakes.'],
  };
  const REC = {
    wegener: { ico: '🧩', name: ['韋格納的大拼圖', 'Wegener’s puzzle'], how: ['失敗一次', 'Fail once'],
      text: ['1912 年，韋格納說：大陸以前拼在一起，後來慢慢漂開。很多科學家不相信，因為他說不出是什麼在推。幾十年後，海底的證據才讓大家相信板塊會動。失敗不可怕，繼續找證據！', 'In 1912 Alfred Wegener said the continents were once joined and slowly drifted apart. Many scientists did not believe him because he could not say what pushed them. Decades later, clues from the seafloor showed that plates really move. Failing is fine: keep looking for evidence!'] },
    himalaya: { ico: '🏔️', name: ['喜馬拉雅山', 'The Himalayas'], how: ['過第 1 關', 'Clear level 1'],
      text: ['印度大約在四、五千萬年前撞上亞洲，兩塊大陸誰也鑽不下去，擠出喜馬拉雅山。聖母峰有 8,849 公尺，到現在每年還在長高一點點。', 'India crashed into Asia about 40 to 50 million years ago. Neither continent could sink, so they squeezed up the Himalayas. Mount Everest is 8,849 m tall and still rises a tiny bit every year.'] },
    mariana: { ico: '🌋', name: ['馬里亞納群島', 'Mariana Islands'], how: ['過第 2 關', 'Clear level 2'],
      text: ['太平洋板塊鑽到另一塊海洋板塊下面，海上長出一串馬里亞納群島。旁邊的馬里亞納海溝最深大約 11 公里，是地球上最深的地方。', 'The Pacific Plate dives under another ocean plate, and a chain of islands, the Marianas, rises from the sea. Next to them, the Mariana Trench is about 11 km deep: the deepest place on Earth.'] },
    redsea: { ico: '🌊', name: ['紅海', 'The Red Sea'], how: ['過第 3 關', 'Clear level 3'],
      text: ['非洲和阿拉伯半島原本連在一起，被拉開以後海水流進來，變成紅海。它到現在還在慢慢變寬。', 'Africa and Arabia were once joined. When they were pulled apart, the sea flowed in and made the Red Sea, which is still slowly getting wider.'] },
    sanandreas: { ico: '⚡', name: ['舊金山大地震', 'San Francisco earthquake'], how: ['過第 4 關', 'Clear level 4'],
      text: ['1906 年 4 月 18 日，美國加州的聖安地列斯斷層突然滑動。有一條路一下子被錯開 6 公尺多！科學家從這次地震想通：斷層會先被扭彎，再一下子彈回去。', 'On 18 April 1906 the San Andreas Fault in California suddenly slipped. One road was shifted by more than 6 m in an instant! From this quake scientists worked out that rocks along a fault bend first, then snap back.'] },
    taiwan: { ico: '🗻', name: ['台灣和玉山', 'Taiwan and Yushan'], how: ['過第 5 關', 'Clear level 5'],
      text: ['菲律賓海板塊帶著一串火山島，每年大約 8 公分撞向歐亞大陸的邊緣，幾百萬年擠出了台灣。颱風和大雨把山沖得很快，可是板塊推得更快，玉山長到 3,952 公尺。', 'The Philippine Sea Plate, carrying a chain of volcanic islands, pushes into the edge of Eurasia by about 8 cm a year, and over a few million years it squeezed up Taiwan. Typhoons and heavy rain wear the mountains down fast, but the plates push even faster: Yushan stands 3,952 m tall.'] },
  };
  const HOLD = { push: ['➡️⬅️ 按住推擠', '➡️⬅️ Hold to push'], pull: ['⬅️➡️ 按住拉開', '⬅️➡️ Hold to pull'], slide: ['⬆️⬇️ 按住擦過去', '⬆️⬇️ Hold to slide'] };

  // ---------- 狀態 ----------
  // 玩法二（地形圖鑑）
  const state = { pair: 'oc', motion: 'push', p: 0, playing: false, touched: false, slips: 0, quakeAcc: 0, announced: false };
  let found = load('kidsci-plates-dex', []); if (!Array.isArray(found)) found = []; found = found.filter((t) => M.TYPES.includes(t));
  let freshType = null, dexNote = '';
  const kind = () => M.landform(state.pair, state.motion);
  // 玩法一（板塊任務）
  let records = load('kidsci-plates-records', []); if (!Array.isArray(records)) records = []; records = records.filter((k) => REC[k]);
  let best = load('kidsci-plates-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => best[i] > 0);
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared().length ? Math.max(...cleared()) + 1 : 0);
  const q = { lv: 0, setup: {}, s: M.start(0), stage: 'ready', result: null, stars: 0, tries: 1, fails: 0, demo: false, auto: false, held: { btn: false, cv: false, key: false }, duckReq: false, endT: 0, fresh: null, showRec: null, acc: 0, newBest: false };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); q.fresh = id; save('kidsci-plates-records', records);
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


  // ---------- 畫布、鏡頭 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, moving = 0;
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小、換位置
  const view = { x0: -430, x1: 430, y0: -280, y1: 330 };
  let cam = { s: 1, ox: 0, oy: 0 };
  const sliding = () => (tab === 'quest' ? (q.s.motion === 'slide') : state.motion === 'slide');
  const viewTarget = () => (sliding() ? { x0: -430, x1: 430, y0: -250, y1: 250 } : { x0: -430, x1: 430, y0: -285, y1: 330 });
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.max(cw / 1500, Math.min(cw / w, ch / h));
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
  function world() {
    const j = shake > 0 && !reduce ? 7 * Math.min(1, shake * 2) : 0;
    ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j)));
  }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  /** 世界座標的標籤（會被夾在畫面裡面，不會被切掉）。 */
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,14,26,.8)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = cw - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    const px = clamp(sx(x), lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, sy(y));
    ctx.fillStyle = color; ctx.fillText(text, px, sy(y));
    world();
  }
  /** 螢幕座標的字（儀表板用）。 */
  function text(str, px, py, { size = 13, color = '#ffffff', align = 'center', weight = 800, outline = 'rgba(8,14,26,.85)' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(str, px, py);
    ctx.fillStyle = color; ctx.fillText(str, px, py);
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); }

  // ---------- 粒子：煙、岩漿、地震的閃光、彩帶、碎石 ----------
  let puffs = [], sparks = [], quakes = [], bits = [];
  function puff(x, y, o = {}) { if (puffs.length < 160) puffs.push({ x, y, vx: rnd(-10, 10), vy: rnd(-46, -26), r: rnd(7, 12), gr: 13, life: rnd(2, 3.2), age: 0, col: '210,205,212', ...o }); }
  function bit(x, y, vx, vy, kind, r, life, col) { if (bits.length < 400) bits.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function quake(x, y, big = false) {
    quakes.push({ x, y, age: 0, big });
    tone('sine', big ? 95 : 70, 28, big ? 0.7 : 0.35, big ? 0.5 : 0.16);
    if (big) { burst('lowpass', 420, 60, 1.1, 0.5); if (!reduce) shake = Math.max(shake, 0.5); try { if (!reduce) navigator.vibrate?.(120); } catch { /* 沒有震動也沒關係 */ } }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 80; i++) { const a = rnd(-Math.PI, 0), v = rnd(90, 300); bit(x + rnd(-40, 40), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.6, 2.8), cols[i % cols.length]); }
  }
  function dust(x, y, n = 18) {
    for (let i = 0; i < n; i++) puff(x + rnd(-12, 12), y - rnd(0, 10), { vx: rnd(-40, 40), vy: rnd(-40, -5), r: rnd(4, 9), gr: 14, life: rnd(0.8, 1.6), col: '196,170,140' });
    for (let i = 0; i < 8; i++) bit(x, y - 10, rnd(-90, 90), rnd(-160, -60), 'rock', rnd(2, 4), rnd(0.8, 1.3), '#c9523b');
  }
  function stepBits(dt) {
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i]; b.life -= dt;
      if (b.life <= 0) { bits.splice(i, 1); continue; }
      b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt;
      if (b.kind === 'confetti') { b.vy += 140 * dt; b.vx *= 1 - dt * 1.5; } else b.vy += 380 * dt;
    }
  }
  function drawBits() {
    for (const b of bits) {
      const a = Math.min(1, (b.life / b.max) * 2);
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot); ctx.globalAlpha = a; ctx.fillStyle = b.col;
      if (b.kind === 'confetti') ctx.fillRect(-b.r, -b.r * 0.5, b.r * 2, b.r); else { ctx.beginPath(); ctx.arc(0, 0, b.r, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  function floatText(str, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = str; el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 80, ch - 50)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }

  // ---------- 房子和村民（地震關卡的村子） ----------
  let homes = [], broken = 0, big = 1;
  const SHIRTS = ['#ff8a3d', '#4aa3df', '#ed9fba'];
  /** 房子：依照畫的順序編號；第 i 間在 broken > i 的時候是倒掉的。 */
  function house(x, y) {
    const i = homes.length; homes.push([x, y]);
    ctx.save(); ctx.translate(x, y); ctx.scale(big, big);
    if (i < broken) {
      ctx.fillStyle = '#d9c6a6'; ctx.save(); ctx.rotate(0.35); ctx.fillRect(-6, -6, 12, 6); ctx.restore();
      ctx.fillStyle = '#c9523b'; ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(12, -6); ctx.lineTo(18, 0); ctx.fill();
      ctx.fillStyle = '#8b7b6a'; for (const [dx, r] of [[-8, 2], [-3, 1.6], [9, 1.8]]) { ctx.beginPath(); ctx.arc(dx, -r, r, 0, 7); ctx.fill(); }
    } else {
      ctx.fillStyle = '#f3e3c8'; ctx.fillRect(-6, -8, 12, 8);
      ctx.fillStyle = '#c9523b'; ctx.beginPath(); ctx.moveTo(-8, -8); ctx.lineTo(0, -15); ctx.lineTo(8, -8); ctx.fill();
      ctx.fillStyle = '#6b4a2f'; ctx.fillRect(-2, -5, 4, 5);
    }
    ctx.restore();
  }
  /** 村民：站著、警報時舉手、趴在桌子下面，或房子倒了坐著頭昏。 */
  function villager(x, y, i) {
    const s = q.s, fell = i < broken, duck = s.duck > 0 && !fell, panic = !fell && !duck && s.phase !== 'calm';
    ctx.save(); ctx.translate(x, y); ctx.scale(big, big);
    if (panic && s.phase === 'shake') ctx.rotate(Math.sin(time * 30 + i) * 0.25);
    const shirt = SHIRTS[i % 3];
    if (duck) {
      ctx.fillStyle = '#8b5a2b'; ctx.fillRect(-9, -11, 18, 3); ctx.fillRect(-8, -8, 2, 8); ctx.fillRect(6, -8, 2, 8);
      ctx.fillStyle = shirt; ctx.beginPath(); ctx.ellipse(0, -3, 5, 3.4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(-4.5, -4, 2.6, 0, 7); ctx.fill();
      ctx.strokeStyle = shirt; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-1, -5); ctx.lineTo(-5, -7); ctx.stroke();
    } else if (fell) {
      ctx.fillStyle = shirt; ctx.beginPath(); ctx.ellipse(0, -3, 4, 3, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#3a2a22'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-2, -1); ctx.lineTo(-6, 0); ctx.moveTo(2, -1); ctx.lineTo(6, 0); ctx.stroke();
      ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(0, -8.5, 3, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd34d';
      for (let k = 0; k < 3; k++) { const a = time * 4 + k * 2.1; ctx.beginPath(); ctx.arc(Math.cos(a) * 6, -13 + Math.sin(a) * 1.8, 1.3, 0, 7); ctx.fill(); }
    } else {
      ctx.strokeStyle = '#3a2a22'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-1.5, -5); ctx.lineTo(-2.5, 0); ctx.moveTo(1.5, -5); ctx.lineTo(2.5, 0); ctx.stroke();
      ctx.fillStyle = shirt; ctx.fillRect(-3, -11, 6, 6.5);
      ctx.strokeStyle = shirt; ctx.beginPath();
      if (panic) { ctx.moveTo(-3, -10); ctx.lineTo(-6, -15); ctx.moveTo(3, -10); ctx.lineTo(6, -15); } else { ctx.moveTo(-3, -10); ctx.lineTo(-4.5, -6); ctx.moveTo(3, -10); ctx.lineTo(4.5, -6); }
      ctx.stroke();
      ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(0, -14, 3, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  // ---------- 板塊的剖面（世界座標：海平面 y=0，往上是負的） ----------
  const OF = 46, OCR = 26, OL = 70, CT = -22, CCR = 96, LB = 170;
  const COL = { crustA: '#c79a6b', crustB: '#b68655', basalt: '#44546e', basaltHi: '#5b6d8a', litho: '#6d684f', lithoDark: '#58543f', grass: '#6fb35f', rock: '#7d6a5c' };
  function band(top, bottom, x0, x1, fill, step = 8) {
    if (x1 <= x0) return;
    ctx.beginPath();
    for (let x = x0; x < x1; x += step) ctx.lineTo(x, top(x)); ctx.lineTo(x1, top(x1));
    for (let x = x1; x > x0; x -= step) ctx.lineTo(x, bottom(x)); ctx.lineTo(x0, bottom(x0));
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }
  function line(fn, x0, x1, color, width, step = 8) {
    ctx.beginPath(); for (let x = x0; x <= x1; x += step) ctx.lineTo(x, fn(x));
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  }
  function tree(x, y, s = 1) { ctx.fillStyle = '#2f6b45'; ctx.beginPath(); ctx.moveTo(x - 5 * s, y); ctx.lineTo(x, y - 15 * s); ctx.lineTo(x + 5 * s, y); ctx.fill(); }
  function arrow(x, y, dir, text) {
    // 板塊往哪裡動
    const nudge = moving > 0 ? Math.sin(time * 9) * 5 * dir : 0, len = 54;
    ctx.save(); ctx.translate(x + nudge, y); ctx.scale(dir, 1); ctx.globalAlpha = 0.88;
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-len / 2, -7); ctx.lineTo(len / 2 - 16, -7); ctx.lineTo(len / 2 - 16, -17); ctx.lineTo(len / 2 + 8, 0); ctx.lineTo(len / 2 - 16, 17); ctx.lineTo(len / 2 - 16, 7); ctx.lineTo(-len / 2, 7); ctx.closePath(); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
    if (text) label(text, x, y + 30, { size: 13 });
  }
  function drawSky() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#16467a'); g.addColorStop(0.55, '#6db7e0'); g.addColorStop(1, '#bfe6f5');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    for (const [x, y, w] of [[-330, -215, 70], [120, -245, 90], [360, -190, 60], [-60, -180, 50]]) {
      const cx = ((x + time * 5 + 700) % 1400) - 700;
      for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 6, 0.7], [0.5, 5, 0.75], [0.1, -8, 0.6]]) { ctx.beginPath(); ctx.ellipse(cx + dx * w, y + dy, w * 0.5 * k, 13 * k, 0, 0, 7); ctx.fill(); }
    }
  }
  function drawDeep(flow) {
    // 會慢慢流動的地函
    const g = ctx.createLinearGradient(0, 60, 0, 520);
    g.addColorStop(0, '#d9662a'); g.addColorStop(0.5, '#b33d1c'); g.addColorStop(1, '#6f1c14');
    ctx.fillStyle = g; ctx.fillRect(-1200, 40, 2400, 900);
    ctx.fillStyle = 'rgba(255,210,140,.16)';
    for (let i = 0; i < 12; i++) {
      const side = i % 2 ? 1 : -1, base = 60 + ((i * 97) % 520), drift = (time * 9 * (moving > 0 ? 2.4 : 1)) % 620;
      const x = side * (flow > 0 ? (base + 620 - drift) % 620 : flow < 0 ? (base + drift) % 620 : base + Math.sin(time * 0.3 + i) * 20);
      ctx.beginPath(); ctx.ellipse(x, 215 + ((i * 53) % 150), 34, 7, 0, 0, 7); ctx.fill();
    }
    // 海水先畫，後面的陸地和海底會把不該有水的地方蓋住
    const w = ctx.createLinearGradient(0, 0, 0, 130);
    w.addColorStop(0, '#4fb0e6'); w.addColorStop(1, '#1f5f9c');
    ctx.fillStyle = w; ctx.fillRect(-1200, 0, 2400, 140);
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); for (let x = -1200; x <= 1200; x += 12) ctx.lineTo(x, 1.5 * Math.sin(x * 0.05 + time * 2)); ctx.stroke();
  }
  const flatTop = (k) => (k === 'c' ? CT : OF), flatCrust = (k) => (k === 'c' ? CT + CCR : OF + OCR), flatLith = (k) => (k === 'c' ? LB : OF + OCR + OL);
  function grassLine(top, x0, x1, limit = -125) {
    ctx.beginPath(); let on = false;
    for (let x = x0; x <= x1; x += 6) { const y = top(x); if (y > limit && y < -2) { on ? ctx.lineTo(x, y + 2) : ctx.moveTo(x, y + 2); on = true; } else on = false; }
    ctx.strokeStyle = COL.grass; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
  }
  function magmaBlobs(x0, y0, x1, y1, n, strength) {
    for (let i = 0; i < n; i++) {
      const f = (time * 0.22 + i / n) % 1, a = Math.sin(f * Math.PI) * strength;
      ctx.globalAlpha = a; ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.arc(mix(x0, x1, f) + Math.sin(f * 9 + i) * 6, mix(y0, y1, f), 5 + (i % 3) * 2, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff0b0'; ctx.beginPath(); ctx.arc(mix(x0, x1, f) + Math.sin(f * 9 + i) * 6, mix(y0, y1, f), 2.2, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // 高山：兩塊大陸擠在一起
  function drawMountain(p, H = p * 215, o = {}) {
    const W = 170 + p * 120, d = p * 130;
    const shape = (u) => Math.max(0, 1 - Math.abs(u)) ** 1.25;
    const rough = (x) => 0.7 + 0.3 * Math.abs(Math.cos(x * 0.083)) * (0.6 + 0.4 * Math.cos(x * 0.21));
    const top = (x) => CT - H * shape(x / W) * rough(x);
    const root = (x) => CT + CCR + 0.55 * H * shape(x / (W * 1.15)) ** 1.4;
    const lith = (x) => LB + 0.3 * H * shape(x / (W * 1.3));
    band(root, lith, -1200, 1200, COL.litho);
    band(top, root, -1200, 0, COL.crustA); band(top, root, 0, 1200, COL.crustB);
    for (const k of [0.25, 0.5, 0.75]) line((x) => mix(top(x), root(x), k) + p * 15 * Math.sin(x * 0.07 + k * 9) * shape(x / W), -700, 700, 'rgba(70,40,20,.28)', 2);
    grassLine(top, -700, 700);
    ctx.save(); ctx.beginPath(); ctx.rect(-700, -600, 1400, 600 - 132); ctx.clip(); band(top, (x) => top(x) + 16, -300, 300, '#ffffff', 4); ctx.restore();
    ctx.strokeStyle = 'rgba(50,25,15,.6)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i <= 8; i++) ctx.lineTo((i % 2 ? 5 : -5) * p, mix(top(0), root(0), i / 8)); ctx.stroke();
    for (const x0 of [-420, -350, -290, -240, -200]) { const x = x0 + d; if (top(x) > -110) tree(x, top(x)); }
    for (const x0 of [420, 360, 300, 250, 205]) { const x = x0 - d; if (top(x) > -110) tree(x, top(x)); }
    house(-320 + d, top(-320 + d)); house(330 - d, top(330 - d)); if (o.village) house(-235 + d, top(-235 + d));
    arrow(-270, 120, 1, T('大陸板塊', 'Continent')); arrow(270, 120, -1, T('大陸板塊', 'Continent'));
    if (p > 0.45) label(T('高山', 'Mountains'), 0, top(0) - 22, { size: 15 });
    return () => [rnd(-W * 0.6, W * 0.6), rnd(CT + 15, CT + CCR + H * 0.3)];
  }

  // 隱沒：海洋板塊（左）鑽到另一塊下面，長出火山
  function drawSubduction(p, upper, o = {}) {
    const xt = -70, TD = 28 + p * 46, a = 0.62, Ls = 40 + p * 330, cx = xt - TD / Math.tan(a), xb = xt - 190;
    const pts = [];
    for (let x = -1200; x < xb; x += 20) pts.push([x, OF]);
    for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([(1 - u) ** 2 * xb + 2 * u * (1 - u) * cx + u * u * xt, OF + u * u * TD]); }
    for (let s = 16; s < Ls; s += 16) pts.push([xt + s * Math.cos(a), OF + TD + s * Math.sin(a)]);
    pts.push([xt + Ls * Math.cos(a), OF + TD + Ls * Math.sin(a)]);
    const offset = (dist) => pts.map((q, i) => { const A = pts[Math.max(0, i - 1)], B = pts[Math.min(pts.length - 1, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], n = Math.hypot(dx, dy) || 1; return [q[0] - dy / n * dist, q[1] + dx / n * dist]; });
    const fillBetween = (A, B, fill) => { ctx.beginPath(); A.forEach((q) => ctx.lineTo(q[0], q[1])); [...B].reverse().forEach((q) => ctx.lineTo(q[0], q[1])); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
    const end = pts[pts.length - 1], isC = upper === 'c';
    if (o.isles) { distantIsle(xt + 245, clamp((p - 0.62) / 0.24, 0, 1), 0.8, 0.85); distantIsle(xt + 330, clamp((p - 0.8) / 0.2, 0, 1), 0.74, 0.72); }
    // 上面那塊板塊：只畫在隱沒板塊的上方
    const xv = xt + 125, Hv = Math.max(0, (p - 0.3) / 0.7) * (isC ? 104 : 128);
    const base = flatTop(upper), slope = isC ? 80 : 56;
    const top = (x) => (x < xt + slope ? mix(OF + TD, base, smooth((x - xt) / slope)) : base) - Hv * bump((x - xv) / (isC ? 98 : 84)) - (isC ? 0.3 * Hv * bump((x - xv - 95) / 60) + 6 * p * bump((x - xt - 95) / 40) : 0);
    const crust = (x) => Math.max(top(x) + 4, flatCrust(upper) + 0.25 * Hv * bump((x - xv) / 150));
    ctx.save();
    ctx.beginPath(); ctx.moveTo(xt - 2, -900); ctx.lineTo(1300, -900); ctx.lineTo(1300, 900); ctx.lineTo(end[0], 900);
    for (let i = pts.length - 1; i >= 0 && pts[i][0] >= xt - 1; i--) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); ctx.clip();
    band(crust, () => flatLith(upper), xt - 4, 1200, COL.litho);
    band(top, crust, xt - 4, 1200, isC ? COL.crustB : COL.basalt);
    if (isC) { for (const k of [0.35, 0.65]) line((x) => mix(top(x), crust(x), k), xt + 60, 900, 'rgba(70,40,20,.25)', 2); }
    if (Hv > 4) band(top, (x) => top(x) + Math.min(26, Hv * 0.32) * bump((x - xv) / 34), xv - 36, xv + 36, COL.rock, 3);
    ctx.restore();
    if (isC) { grassLine(top, xt + slope - 6, 900, -70); for (const x of [xt + 240, xt + 300, xt + 345, xt + 420]) if (top(x) > -60) tree(x, top(x)); house(xt + 275, top(xt + 275)); }
    else if (top(xv) < -4) { ctx.save(); ctx.beginPath(); ctx.rect(xv - 80, -400, 160, 400 - 3); ctx.clip(); band(top, (x) => top(x) + 9, xv - 70, xv + 70, COL.grass, 4); ctx.restore(); }
    // 往下鑽的海洋板塊
    fillBetween(offset(OCR), offset(OCR + OL), COL.lithoDark);
    fillBetween(pts, offset(OCR), COL.basalt);
    ctx.strokeStyle = COL.basaltHi; ctx.lineWidth = 2.5; ctx.beginPath(); pts.forEach((q) => ctx.lineTo(q[0], q[1])); ctx.stroke();
    // 海底的記號跟著板塊一起往海溝走
    const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const at = (s) => { let i = 1; while (i < len.length - 1 && len[i] < s) i++; const f = (s - len[i - 1]) / (len[i] - len[i - 1] || 1); return [mix(pts[i - 1][0], pts[i][0], f), mix(pts[i - 1][1], pts[i][1], f), Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])]; };
    const trenchS = len[pts.findIndex((q) => q[0] >= xt - 0.01)];
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 2;
    for (let i = -16; i < 12; i++) { const s = trenchS + i * 46 + (p * 330) % 46 - 46; if (s < 40 || s > len[len.length - 1] - 4) continue; const [x, y, an] = at(s); ctx.beginPath(); ctx.moveTo(x - Math.sin(an) * 3, y + Math.cos(an) * 3); ctx.lineTo(x - Math.sin(an) * (OCR - 3), y + Math.cos(an) * (OCR - 3)); ctx.stroke(); }
    const mount = trenchS - 300 + p * 330;
    if (mount < trenchS + 40) { const [x, y, an] = at(mount); ctx.save(); ctx.translate(x, y); ctx.rotate(an); ctx.fillStyle = COL.basaltHi; ctx.beginPath(); ctx.moveTo(-20, 1); ctx.quadraticCurveTo(0, -24, 20, 1); ctx.fill(); ctx.restore(); }
    // 岩漿從很深的地方往上冒，火山才開始長
    const srcY = OF + TD + (xv - xt) * Math.tan(a);
    if (end[0] > xv - 10) {
      const k = clamp((p - 0.3) / 0.15, 0, 1);
      ctx.fillStyle = `rgba(255,150,60,${0.5 * k})`; ctx.beginPath(); ctx.ellipse(xv - 6, srcY - 14, 26, 14, 0, 0, 7); ctx.fill();
      magmaBlobs(xv - 8, srcY - 16, xv, top(xv) + 8, 6, k);
      if (Hv > 20) { ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.ellipse(xv, top(xv) + 3, 7, 3, 0, 0, 7); ctx.fill(); }
      if (p > 0.55 && Math.random() < 0.16) puff(xv + rnd(-4, 4), top(xv) - 2);
      if (p > 0.75 && Math.random() < 0.05) sparks.push({ x: xv, y: top(xv), vx: rnd(-40, 40), vy: rnd(-150, -80), age: 0 });
    }
    arrow(-290, OF + OCR + 36, 1, T('海洋板塊', 'Ocean plate')); arrow(300, isC ? 120 : 108, -1, isC ? T('大陸板塊', 'Continent') : T('海洋板塊', 'Ocean plate'));
    if (p > 0.2) label(T('海溝', 'Trench'), xt - 4, OF + TD - 30 - TD * 0.5, { size: 14 });
    if (Hv > 60) label(isC ? T('火山', 'Volcanoes') : T('火山島', 'Volcanic island'), xv, top(xv) - 40, { size: 15 });
    return () => { const [x, y] = at(rnd(trenchS + 10, len[len.length - 1])); return [x + rnd(-6, 6), y - rnd(2, 10)]; };
  }

  // 中洋脊：拉開以後長出新的海底
  function drawRidge(p, left, right) {
    const d = p * 175;
    const axis = (x) => 30 * Math.exp(-Math.abs(x) / 75) - 8 * Math.exp(-((x / 9) ** 2));
    const topO = (x) => OF - axis(x);
    const lithB = (x) => OF + OCR + OL - 60 * Math.exp(-Math.abs(x) / (45 + d * 0.55));
    ctx.fillStyle = '#d9662a'; ctx.fillRect(-1200, 52, 2400, 100);
    // 岩漿從下面湧上來
    const plume = ctx.createLinearGradient(0, 300, 0, 60);
    plume.addColorStop(0, 'rgba(255,170,70,0)'); plume.addColorStop(1, 'rgba(255,190,90,.75)');
    ctx.fillStyle = plume; ctx.beginPath(); ctx.moveTo(-90, 320); ctx.quadraticCurveTo(-20, 180, -12, 62); ctx.lineTo(12, 62); ctx.quadraticCurveTo(20, 180, 90, 320); ctx.fill();
    const side = (dir, k) => {
      const X0 = dir < 0 ? -1200 : d, X1 = dir < 0 ? -d : 1200;
      if (k === 'o') { band((x) => topO(x) + OCR, lithB, X0, X1, COL.litho); band(topO, (x) => topO(x) + OCR, X0, X1, COL.basalt); return; }
      const edge = (x) => smooth((Math.abs(x) - d) / 60);
      const top = (x) => mix(topO(x), CT, edge(x)), crust = (x) => mix(topO(x) + OCR, CT + CCR, edge(x)), lith = (x) => mix(lithB(x), LB, edge(x));
      band(crust, lith, X0, X1, COL.litho); band(top, crust, X0, X1, dir < 0 ? COL.crustA : COL.crustB);
      grassLine(top, Math.min(X0, X1), Math.max(X0, X1), -100);
      for (const off of [120, 170, 235, 300]) tree(dir * (d + off), top(dir * (d + off)));
      house(dir * (d + 200), CT);
    };
    side(-1, left); side(1, right);
    // 新的海底：中間最熱、最年輕，往兩邊越來越老
    if (d > 1) {
      band((x) => topO(x) + OCR, lithB, -d, d, COL.litho);
      for (let k = 0; k * 22 < d; k++) {
        const col = ['#ffb04a', '#e8733a', '#b0564a', '#84566a'][k] || (k % 2 ? '#6d6792' : '#585a84');
        for (const dir of [-1, 1]) { const a0 = k * 22, a1 = Math.min(d, a0 + 22.5); band(topO, (x) => topO(x) + OCR, dir < 0 ? -a1 : a0, dir < 0 ? -a0 : a1, col, 4); }
      }
      if (Math.random() < 0.2) puff(rnd(-6, 6), topO(0) - 2, { r: 2.5, gr: 2, vy: rnd(-40, -25), life: 1.6, col: '255,255,255' });
    }
    ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.ellipse(0, topO(0) + OCR + 10, 22 + p * 10, 12, 0, 0, 7); ctx.fill();
    magmaBlobs(0, 250, 0, topO(0) + OCR + 14, 5, 0.9);
    for (const dir of [-1, 1]) for (const off of [70, 150, 250]) { const x = dir * (d + off); if ((dir < 0 ? left : right) === 'o') { ctx.fillStyle = COL.basaltHi; ctx.beginPath(); ctx.ellipse(x, topO(x), 9, 4, 0, Math.PI, 0); ctx.fill(); } }
    arrow(-300, 110, -1, left === 'c' ? T('大陸板塊', 'Continent') : T('海洋板塊', 'Ocean plate')); arrow(300, 110, 1, right === 'c' ? T('大陸板塊', 'Continent') : T('海洋板塊', 'Ocean plate'));
    if (p > 0.2) label(T('中洋脊', 'Ridge'), 0, topO(0) - 24, { size: 14 });
    if (p > 0.5) label(T('新的海底', 'New seafloor'), 0, OF + OCR + 44, { size: 13, color: '#fff3d6' });
    return () => [rnd(-28, 28), OF + rnd(0, 34)];
  }

  // 大裂谷：大陸被拉開
  function drawRift(p) {
    const d = p * 150, V = p * 84, w1 = 26 + d * 0.35, w2 = w1 + 34 + d * 0.25, w3 = w2 + 34 + d * 0.2, xv = -(w3 + 78), hv = p * 58;
    const step = (a, w) => 1 - smooth((a - w + 4) / 8);
    const drop = (x) => { const a = Math.abs(x); return 0.38 * step(a, w1) + 0.34 * step(a, w2) + 0.28 * step(a, w3); };
    const top = (x) => CT + V * drop(x) - p * 13 * bump((Math.abs(x) - w3 - 55) / 70) - hv * bump((x - xv) / 42);
    const crust = (x) => Math.max(top(x) + 12, CT + CCR - p * 62 * Math.exp(-((x / (80 + d)) ** 2)));
    const lith = (x) => Math.max(crust(x) + 10, LB - p * 108 * Math.exp(-((x / (70 + d * 0.9)) ** 2)));
    ctx.fillStyle = '#d9662a'; ctx.fillRect(-1200, 0, 2400, 150);
    const plume = ctx.createLinearGradient(0, 320, 0, 70);
    plume.addColorStop(0, 'rgba(255,170,70,0)'); plume.addColorStop(1, `rgba(255,190,90,${0.7 * p})`);
    ctx.fillStyle = plume; ctx.beginPath(); ctx.moveTo(-110, 330); ctx.quadraticCurveTo(-30, 190, -18, 70); ctx.lineTo(18, 70); ctx.quadraticCurveTo(30, 190, 110, 330); ctx.fill();
    band(crust, lith, -1200, 1200, COL.litho);
    band(top, crust, -1200, 0, COL.crustA); band(top, crust, 0, 1200, COL.crustB);
    for (const k of [0.3, 0.6]) line((x) => mix(top(x), crust(x), k), -700, 700, 'rgba(70,40,20,.25)', 2, 4);
    ctx.strokeStyle = 'rgba(50,25,15,.55)'; ctx.lineWidth = 2;
    if (p > 0.05) for (const w of [w1, w2, w3]) for (const dir of [-1, 1]) { ctx.beginPath(); ctx.moveTo(dir * w, top(dir * (w + 6)) - 2); ctx.lineTo(dir * (w - 16), crust(dir * w)); ctx.stroke(); }
    const sea = Math.max(0, (p - 0.8) / 0.2);
    if (sea > 0) band(top, (x) => top(x) + 16, -sea * 30, sea * 30, '#ff9a4a', 3);
    if (p > 0.32) { const fill = clamp((p - 0.32) / 0.3, 0, 1), yl = CT + V - V * 0.3 * fill; band(() => yl, top, -w1 - 2, w1 + 2, '#4aa3df', 3); line((x) => yl + Math.sin(x * 0.3 + time * 2) * 0.6, -w1 + 2, w1 - 2, 'rgba(255,255,255,.8)', 1.5, 3); }
    grassLine(top, -700, 700, -200);
    if (hv > 6) band(top, (x) => top(x) + hv * 0.4 * bump((x - xv) / 22), xv - 24, xv + 24, COL.rock, 3);
    if (p > 0.55 && Math.random() < 0.12) puff(xv + rnd(-3, 3), top(xv) - 2);
    for (const off of [120, 170, 240, 320]) { for (const dir of [-1, 1]) { const x = dir * (w3 + off) + (dir < 0 ? -30 : 0); if (Math.abs(x - xv) > 50) tree(x, top(x)); } }
    house(w3 + 205, top(w3 + 205)); house(-(w3 + 250), top(-(w3 + 250)));
    magmaBlobs(0, 260, 0, crust(0) + 6, 5, p);
    arrow(-300, 125, -1, T('大陸板塊', 'Continent')); arrow(300, 125, 1, T('大陸板塊', 'Continent'));
    if (p > 0.3) label(T('裂谷', 'Rift valley'), 0, CT - 26, { size: 15 });
    return () => { const dir = Math.random() < 0.5 ? -1 : 1; return [dir * rnd(w1 * 0.6, w3), CT + V * 0.5 + rnd(10, 50)]; };
  }

  // 斷層：從天上往下看，兩塊板塊擦肩而過
  function drawFault(off, kinds, o = {}) {
    const d = off * 170, bend = (o.bend || 0) * 36, p = off;
    const bendX = (sign, y) => sign * bend * Math.exp(-Math.abs(y) / 90);
    screen(); ctx.fillStyle = '#2b6ca3'; ctx.fillRect(0, 0, cw, ch); world();
    const half = (sign, k, shift) => {
      ctx.save(); ctx.beginPath(); ctx.rect(-1300, sign < 0 ? -700 : 0, 2600, 700); ctx.clip(); ctx.translate(shift, 0);
      if (k === 'c') {
        ctx.fillStyle = sign < 0 ? '#7dba69' : '#70ad5c'; ctx.fillRect(-1300, -700, 2600, 1400);
        for (let i = -12; i < 12; i++) { ctx.fillStyle = ['#8cc674', '#69a556', '#d9cf7a', '#7fb868'][(i + 24) % 4]; ctx.fillRect(i * 110 + 12, sign < 0 ? -205 + ((i * 37) % 60) : 40 + ((i * 53) % 70), 70, 56); }
        const river = (y) => -150 + 22 * Math.sin(y * 0.028) + bendX(sign, y);
        for (const [w, col] of [[20, '#3f8fd0'], [8, '#8fd0f5']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.beginPath(); for (let y = -320; y <= 320; y += 10) ctx.lineTo(river(y), y); ctx.stroke(); }
        const road = () => { ctx.beginPath(); for (let y = -320; y <= 320; y += 10) ctx.lineTo(140 + bendX(sign, y), y); ctx.stroke(); };
        ctx.strokeStyle = '#70757d'; ctx.lineWidth = 18; road();
        ctx.strokeStyle = '#f4f1e4'; ctx.lineWidth = 2.5; ctx.setLineDash([12, 12]); road(); ctx.setLineDash([]);
        ctx.fillStyle = '#e24b3b'; ctx.fillRect(134 + bendX(sign, sign * 70), sign * 70 - 8, 9, 16);
        for (const [x, y] of [[-300, 110], [-262, 150], [-40, 90], [-10, 150], [20, 110], [270, 95], [310, 150], [-330, 190], [250, 185]]) { ctx.fillStyle = '#2f6b45'; ctx.beginPath(); ctx.arc(x, sign * y, 11, 0, 7); ctx.fill(); ctx.fillStyle = '#3f8757'; ctx.beginPath(); ctx.arc(x - 3, sign * y - 3, 6, 0, 7); ctx.fill(); }
        if (!o.village) for (const [x, y] of [[60, 60], [-230, 70], [330, 60]]) { ctx.fillStyle = '#f3e3c8'; ctx.fillRect(x - 9, sign * y - 9, 18, 18); ctx.fillStyle = '#c9523b'; ctx.fillRect(x - 9, sign * y - 9, 18, 8); }
      } else {
        const g = ctx.createLinearGradient(0, -260, 0, 260); g.addColorStop(0, '#2f78b7'); g.addColorStop(1, '#245f97');
        ctx.fillStyle = g; ctx.fillRect(-1300, -700, 2600, 1400);
        for (let i = -9; i <= 9; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,20,60,.1)'; ctx.fillRect(40 + i * 44 - 22, -700, 44, 1400); }
        for (const [w, col] of [[30, 'rgba(255,170,90,.35)'], [9, '#ff8a3d'], [3, '#ffe08a']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(40, -700); ctx.lineTo(40, 700); ctx.stroke(); }
      }
      ctx.restore();
    };
    half(-1, kinds[0], d); half(1, kinds[1], -d);
    if (o.village) for (const [x, y, sg] of [[-60, -95, -1], [270, -110, -1], [40, 120, 1]]) house(x + (sg < 0 ? d : -d), y);
    // 斷層線
    ctx.strokeStyle = 'rgba(40,28,22,.35)'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-1300, 0); ctx.lineTo(1300, 0); ctx.stroke();
    ctx.strokeStyle = '#2f221c'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = -1300; x <= 1300; x += 14) ctx.lineTo(x, Math.sin(x * 0.9) * 2.4); ctx.stroke();
    arrow(-250, -150, 1, kinds[0] === 'c' ? T('大陸板塊', 'Continent') : T('海洋板塊', 'Ocean plate')); arrow(250, 160, -1, kinds[1] === 'c' ? T('大陸板塊', 'Continent') : T('海洋板塊', 'Ocean plate'));
    label(T('斷層', 'Fault'), -215, 18, { size: 14 });
    if (kinds.includes('c') && bend > 12) label(T('力量越積越多，馬路被扭彎了', 'Force is building and the road is bending'), 0, 30, { size: 12.5, color: '#ffd9a8' });
    else if (kinds.includes('c') && p > 0.1) label(T('河流和馬路被拉歪了', 'River and road pulled out of line'), 0, kinds[0] === 'c' ? -30 : 30, { size: 12.5 });
    if (kinds.includes('o')) label(T('中洋脊', 'Ridge'), 40 + (kinds[0] === 'o' ? d : -d) + 44, kinds[0] === 'o' ? -200 : 205, { size: 12.5 });
    return () => [rnd(-300, 300), 0];
  }


  // 遠方的火山島（一串島，越遠越淡）：grow 0 到 1，超過 0.67 就冒出海面
  function distantIsle(x, grow, scale, alpha) {
    if (grow <= 0) return;
    const peak = OF + 6 - grow * 100 * scale, w = 62 * scale;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#6f6a66'; ctx.beginPath(); ctx.moveTo(x - w, OF + 8); ctx.quadraticCurveTo(x - w * 0.3, peak + 10, x, peak); ctx.quadraticCurveTo(x + w * 0.3, peak + 10, x + w, OF + 8); ctx.fill();
    if (peak < -6) { ctx.save(); ctx.beginPath(); ctx.rect(x - w, -300, w * 2, 298); ctx.clip(); ctx.fillStyle = COL.grass; ctx.beginPath(); ctx.moveTo(x - w, OF + 8); ctx.quadraticCurveTo(x - w * 0.3, peak + 10, x, peak); ctx.quadraticCurveTo(x + w * 0.3, peak + 10, x + w, OF + 8); ctx.fill(); ctx.restore(); ctx.fillStyle = '#6f6a66'; ctx.beginPath(); ctx.arc(x, peak + 3, 4 * scale, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    if (peak < -12 && Math.random() < 0.05) puff(x, peak - 2, { r: 4 * scale, gr: 6, col: '220,215,220' });
  }

  // 台灣：左邊是歐亞大陸的邊緣，右邊的菲律賓海板塊帶著火山島（呂宋島弧）撞過來，中間擠出高山
  function drawTaiwan(p, H) {
    const W = 150 + p * 90, d = p * 120, xa = 330 - p * 300, ha = 96 * clamp((xa - 40) / 90, 0, 1);
    const shape = (u) => Math.max(0, 1 - Math.abs(u)) ** 1.25;
    const rough = (x) => 0.72 + 0.28 * Math.abs(Math.cos(x * 0.09)) * (0.6 + 0.4 * Math.cos(x * 0.23));
    const k = (x) => smooth((x + 10) / 150);                 // 0 = 大陸，1 = 海洋板塊
    const base = (x) => mix(CT, OF, k(x));
    const top = (x) => base(x) - H * shape(x / W) * rough(x) - ha * bump((x - xa) / 48);
    const bot = (x) => mix(CT + CCR, OF + OCR, k(x)) + 0.5 * H * shape(x / (W * 1.1)) ** 1.4 + 0.25 * ha * bump((x - xa) / 60);
    const lith = (x) => mix(LB, OF + OCR + OL, k(x)) + 0.3 * H * shape(x / (W * 1.3));
    band(bot, lith, -1200, 1200, COL.litho);
    band(top, bot, -1200, 0, COL.crustA);
    band(top, bot, 0, 1200, COL.basalt);
    const mtn = (x) => Math.min(bot(x), top(x) + Math.max(0, base(x) - top(x)) * 1.1 + 6);
    if (H > 2) band(top, (x) => Math.max(top(x), Math.min(bot(x), mtn(x))), 0, W + 20, COL.crustB, 4);
    if (ha > 2) band(top, (x) => top(x) + ha * 0.7 * bump((x - xa) / 40), xa - 46, xa + 46, COL.rock, 3);
    for (const kk of [0.35, 0.65]) line((x) => mix(top(x), bot(x), kk) + p * 10 * Math.sin(x * 0.07 + kk * 9) * shape(x / W), -600, 40, 'rgba(70,40,20,.25)', 2);
    grassLine(top, -700, 700, -150);
    if (H > 120) { ctx.save(); ctx.beginPath(); ctx.rect(-400, -600, 800, 600 - 150); ctx.clip(); band(top, (x) => top(x) + 12, -200, 200, '#ffffff', 4); ctx.restore(); }
    if (ha > 50 && Math.random() < 0.08) puff(xa, top(xa) - 2);
    for (const x0 of [-420, -380, -300, -160]) { const x = x0 + d * 0.4; if (top(x) > -120) tree(x, top(x)); }
    for (const x0 of [-345, -265, -195]) house(x0 + d * 0.4, top(x0 + d * 0.4));
    arrow(-300, 120, 1, T('歐亞板塊', 'Eurasian Plate')); arrow(300, 108, -1, T('菲律賓海板塊', 'Philippine Sea Plate'));
    if (ha > 30) label(T('火山島', 'Volcanic islands'), xa, top(xa) - 26, { size: 13 });
    if (H > 40) label(T('台灣', 'Taiwan'), 0, top(0) - 22, { size: 15 });
    return () => [rnd(-W * 0.5, W * 0.5), rnd(CT + 20, CT + CCR + H * 0.3)];
  }

  // ---------- 共用：煙、火花、地震的圈圈 ----------
  function drawFx() {
    for (const p of puffs) { const f = p.age / p.life; ctx.fillStyle = `rgba(${p.col},${0.75 * Math.min(1, p.age * 5) * (1 - f)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    for (const p of sparks) { ctx.fillStyle = p.age < 0.4 ? '#fff0b0' : '#ff8a3d'; ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, 7); ctx.fill(); }
    for (const k of quakes) {
      const f = k.age / (k.big ? 1.3 : 0.9), R = (k.big ? 120 : 48) * f;
      for (const m of [1, 0.6]) { ctx.strokeStyle = `rgba(255,255,255,${(1 - f) * 0.9})`; ctx.lineWidth = k.big ? 4 : 2.5; ctx.beginPath(); ctx.arc(k.x, k.y, R * m + 3, 0, 7); ctx.stroke(); }
      ctx.fillStyle = `rgba(255,220,90,${1 - f})`; ctx.beginPath();
      for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, r = i % 2 ? 4 : (k.big ? 15 : 10); ctx.lineTo(k.x + Math.cos(an) * r, k.y + Math.sin(an) * r); }
      ctx.fill();
    }
    drawBits();
  }
  function stepFx(dt) {
    shake = Math.max(0, shake - dt); moving = Math.max(0, moving - dt);
    for (const p of puffs) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.gr * dt; }
    puffs = puffs.filter((p) => p.age < p.life);
    for (const p of sparks) { p.age += dt; p.vy += 380 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    sparks = sparks.filter((p) => p.age < 1.4);
    for (const k of quakes) k.age += dt;
    quakes = quakes.filter((k) => k.age < (k.big ? 1.3 : 0.9));
    stepBits(dt);
  }
  const KINDS = { cc: ['c', 'c'], oc: ['o', 'c'], oo: ['o', 'o'] };
  let quakeAt = () => [0, 0];

  // =====================================================================
  // 玩法一：板塊任務
  // =====================================================================
  const DT = 1 / 120, HPX = 0.05;   // HPX：1 公尺畫成幾格（3,000 公尺 = 150 格）
  const REC_OF = { peak: 'himalaya', isles: 'mariana', ocean: 'redsea', fault: 'sanandreas', taiwan: 'taiwan' };
  const lvNow = () => M.level(q.lv);
  const needsPick = (lv) => !!lv.need;
  const setupReady = () => { const lv = lvNow(); return !lv.need || (lv.need.pair ? !!q.setup.pair : true) && (lv.need.motion ? !!q.setup.motion : true); };
  let alarmT = 0, alarmHi = false, pebbleT = 0;
  function resetLevel() {
    Object.assign(q, { s: M.start(q.lv, q.setup), stage: 'ready', result: null, stars: 0, demo: false, auto: false, endT: 0, acc: 0, duckReq: false, newBest: false });
    q.held = { btn: false, cv: false, key: false };
    puffs = []; sparks = []; quakes = []; bits = []; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || q.stage === 'play' || !M.LEVELS[i]) return;
    ac(); q.lv = i; q.setup = {}; q.tries = 1; q.fails = 0; q.showRec = null; resetLevel(); pop(560, 0.1); renderPanel();
  }
  function pick(key, value) {
    if (q.stage !== 'ready') return;
    ac(); q.setup = { ...q.setup, [key]: value }; q.s = M.start(q.lv, q.setup); pop(key === 'pair' ? 520 : 400, 0.08); renderPanel();
  }
  function startPlay(demo = false) {
    if (q.stage === 'play') return;
    ac();
    if (q.stage !== 'ready') resetLevel();
    if (demo) q.setup = M.answer(q.lv);
    else if (!setupReady()) return;
    q.s = M.start(q.lv, q.setup); q.demo = !!demo; q.stage = 'play'; q.showRec = null;
    tone('sine', 300, 700, 0.35, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() {
    if (q.stage === 'play') return;
    q.tries++;
    const wrongPick = q.result && /^(pair|motion)-/.test(q.result);
    if (wrongPick) q.setup = {};
    resetLevel();
    if (!wrongPick && setupReady()) startPlay(); else renderPanel();
  }
  function demo() { if (q.stage === 'play') return; resetLevel(); startPlay(true); }
  function duck() { if (q.stage === 'play' && !q.demo) { ac(); q.duckReq = true; } }
  function sadTrombone() { [392, 370, 349, 311].forEach((f, i) => tone('triangle', f, f * 0.97, i === 3 ? 0.7 : 0.26, 0.12, i * 0.28)); }
  function finish(r) {
    const lv = lvNow();
    q.result = r; q.stage = r === 'win' ? 'win' : 'fail'; q.endT = 0; stopRoar();
    q.held = { btn: false, cv: false, key: false }; q.fresh = null;
    if (r === 'win') {
      q.stars = M.stars(q.s, lv);
      confetti(0, -170); ding(); setTimeout(() => ding(), 260); setTimeout(() => pop(1560, 0.1), 520);
      if (!q.demo) {
        q.newBest = q.stars > (best[q.lv] || 0);
        if (q.newBest) { best[q.lv] = q.stars; save('kidsci-plates-stars', best); }
        unlock(REC_OF[lv.id]);
      }
    } else {
      q.fails++; sadTrombone();
      if (r === 'village') { boom(0.7); if (!reduce) shake = 1; homes.forEach(([x, y]) => dust(x, y)); }
      if (!q.demo) unlock('wegener');
    }
    renderPanel();
  }
  function onEvents(s) {
    for (const e of s.ev) {
      if (e === 'warn') alarmT = 0;
      else if (e === 'quake') { const [x, y] = quakeAt(); quake(x, y, true); boom(0.45); if (!reduce) shake = M.SHAKE; }
      else if (e === 'hit') { const h = homes[s.hits - 1]; if (h) dust(h[0], h[1]); burst('highpass', 2400, 600, 0.25, 0.35); tone('square', 220, 90, 0.4, 0.12); floatText(T('哎呀！屋頂掉了', 'Oops! A roof fell'), 0, 40); }
      else if (e === 'safe') setTimeout(() => ding(), 400);
      else if (e === 'duck') tone('sine', 700, 300, 0.18, 0.08);
    }
  }
  function stepQuest(dt) {
    const lv = lvNow();
    if (q.stage === 'play') {
      const inp = q.demo || q.auto ? M.autopilot(q.s) : { push: q.held.btn || q.held.cv || q.held.key, duck: q.duckReq };
      q.duckReq = false;
      q.acc += dt;
      while (q.acc >= DT && q.stage === 'play') {
        q.acc -= DT;
        const before = q.s;
        q.s = M.step(q.s, inp, DT, lv); inp.duck = false;
        onEvents(q.s);
        if (lv.goal === 'isles' && q.s.pair === 'oo' && M.islands(q.s.prog) > M.islands(before.prog) && q.s.prog < 1) { floatText(`🌋 ${M.islands(q.s.prog)} / 3`, 0, -90); burst('bandpass', 900, 200, 0.5, 0.2); pop(980, 0.08); }
        if (lv.goal === 'ocean' && q.s.motion === 'pull' && before.prog < 0.55 && q.s.prog >= 0.55) { floatText(T('🌊 海水流進來了！', '🌊 The sea flows in!'), 0, -90); burst('bandpass', 700, 150, 1.2, 0.3); }
        const end = M.checkEnd(q.s, lv);
        if (end) { finish(end); break; }
      }
      if (q.stage === 'play') {
        const s = q.s;
        if (s.push) { moving = 0.25; setRoar(0.14, 120, 0.2); } else setRoar(0, 100, 0.3);
        if (s.phase === 'warn') { alarmT -= dt; if (alarmT <= 0) { alarmT = 0.22; alarmHi = !alarmHi; tone('square', alarmHi ? 960 : 720, alarmHi ? 950 : 715, 0.17, 0.06); } }
        if (lv.goal === 'height' && s.h > 400) { pebbleT -= dt * (s.typhoon ? 3 : 1); if (pebbleT <= 0) { pebbleT = 0.18; const dir = Math.random() < 0.5 ? -1 : 1; bit(dir * rnd(10, 60), CT - s.h * HPX * 0.8, dir * rnd(30, 90), rnd(-30, 0), 'rock', rnd(1.5, 3), 0.7, '#8b6b4a'); } }
      }
    } else {
      q.endT += dt;
      if (q.stage === 'fail' && q.result === 'short' && q.endT < 3) q.s = { ...q.s, h: q.s.h * (1 - 0.7 * dt) };
    }
    updateQuest();
  }

  function drawTyphoon(s, lv) {
    if (!s.typhoon || !lv.typhoon) return;
    const T0 = lv.typhoon, u = ((s.t - T0.first) % T0.every) / T0.dur, x = 420 - u * 840, y = -215;
    screen(); ctx.fillStyle = 'rgba(16,24,44,.32)'; ctx.fillRect(0, 0, cw, ch); world();
    ctx.save(); ctx.translate(x, y); ctx.rotate(-time * 2.5);
    for (let arm = 0; arm < 4; arm++) {
      ctx.beginPath();
      for (let r = 8; r < 78; r += 4) { const a = arm * Math.PI / 2 + r * 0.045; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.75); }
      ctx.strokeStyle = 'rgba(240,246,255,.75)'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
    }
    ctx.fillStyle = '#1d2a44'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, 7); ctx.fill();
    ctx.restore();
    if (cw >= 600) label(T('🌀 颱風', '🌀 Typhoon'), x, y + 74, { size: 14, color: '#dff3ff' });
  }
  function drawRain(s, lv) {
    const heavy = s.typhoon || (q.stage === 'fail' && q.result === 'short'), n = heavy ? 80 : 26;
    ctx.strokeStyle = heavy ? 'rgba(210,230,255,.55)' : 'rgba(210,230,255,.4)'; ctx.lineWidth = heavy ? 2 : 1.5;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x = ((i * 97.3 + time * (heavy ? 90 : 30)) % 760) - 380, y = -260 + ((i * 53.7 + time * 420) % 250);
      ctx.moveTo(x, y); ctx.lineTo(x - (heavy ? 9 : 3), y + 14);
    }
    ctx.stroke();
    if (!heavy) {   // 山頂上的小雨雲
      const H = s.h * HPX, cy = CT - H - 52;
      ctx.fillStyle = 'rgba(200,210,225,.85)';
      for (const [dx, dy, r] of [[-26, 4, 16], [0, -4, 22], [26, 4, 16]]) { ctx.beginPath(); ctx.arc(dx, Math.min(-120, cy) + dy, r, 0, 7); ctx.fill(); }
    }
    void lv;
  }
  function questScene() {
    const s = q.s, lv = lvNow();
    homes = []; broken = lv.hearts ? s.hits : 0; big = lv.hearts ? 2 : 1;
    const pair = s.pair || (lv.id === 'isles' ? 'oc' : 'cc'), motion = s.motion || 'pull';
    if (motion === 'slide') {
      let off;
      if (lv.goal === 'slips') { const shown = s.slips - (s.phase === 'shake' ? 1 - smooth((M.SHAKE - s.phaseT) / 0.3) : 0); off = (shown / lv.slips) * 0.75; }
      else off = M.stickSlip(s.prog).offset * 0.8;
      quakeAt = drawFault(off, KINDS[pair], { bend: lv.stressRate ? s.stress : 0, village: !!lv.hearts });
    } else {
      drawSky(); drawTyphoon(s, lv); drawDeep(motion === 'push' ? 1 : -1);
      if (pair === 'tw') quakeAt = drawTaiwan(s.prog, s.h * HPX);
      else {
        const t = M.landform(pair, motion);
        if (t === 'mountain') quakeAt = drawMountain(s.prog, lv.goal === 'height' ? s.h * HPX : s.prog * 215, { village: !!lv.hearts });
        else if (t === 'arc') quakeAt = drawSubduction(s.prog, 'c');
        else if (t === 'island') quakeAt = drawSubduction(s.prog, 'o', { isles: true });
        else if (t === 'rift') quakeAt = s.prog < 0.55 ? drawRift(s.prog / 0.55) : drawRidge(((s.prog - 0.55) / 0.45) * 0.85, 'c', 'c');
        else quakeAt = drawRidge(s.prog, 'o', 'o');
      }
      if (lv.goal === 'height') {
        drawRain(s, lv);
        const y = CT - lv.target * HPX;
        ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(255,170,80,.95)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-430, y); ctx.lineTo(430, y); ctx.stroke(); ctx.setLineDash([]);
        // 窄螢幕：目標的字移到右邊、虛線下面，不要壓到上面「還剩幾年」
        label(lv.id === 'taiwan' ? T('🎯 玉山 3,952 公尺', '🎯 Yushan 3,952 m') : T('🎯 3,000 公尺', '🎯 3,000 m'), narrow ? 430 : -170, narrow ? y + 16 : y - 13, { size: narrow ? 12 : 13, color: '#ffd9a8' });
      }
    }
    if (lv.hearts) homes.slice(0, 3).forEach(([x, y], i) => villager(x + 13 * big, y, i));
    if (q.stage === 'fail' && /^pair-/.test(q.result)) seabird();
    drawFx();
  }
  /** 失敗的時候：海鳥找不到島，繞來繞去 */
  function seabird() {
    const a = time * 1.6, x = Math.cos(a) * 150, y = -200 + Math.sin(a * 2) * 22, flap = Math.sin(time * 14) * 7;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x - 18, y - flap); ctx.quadraticCurveTo(x - 8, y - 10, x, y); ctx.quadraticCurveTo(x + 8, y - 10, x + 18, y - flap); ctx.stroke();
    label('❓', x + 4, y - 26, { size: 18 });
  }
  /** 畫面上的儀表：關卡名稱、時間、目標、斷層的力量、村子。 */
  function hud() {
    screen();
    const s = q.s, lv = lvNow(), LT = LEVEL_TEXT[lv.id], small = cw < 520;
    text(`${LT.ico} ${T(`第 ${q.lv + 1} 關：`, `Level ${q.lv + 1}: `)}${L(LT.name)}`, cw / 2, 20, { size: small ? 14 : 16 });
    const bw = Math.min(300, cw * 0.5), bx = cw / 2 - bw / 2, by = 35, left = clamp(1 - s.t / lv.time, 0, 1);
    rr(bx, by, bw, 11, 6); ctx.fillStyle = 'rgba(8,14,26,.75)'; ctx.fill();
    if (left > 0) { rr(bx + 1.5, by + 1.5, (bw - 3) * left, 8, 4); ctx.fillStyle = left > 0.35 ? '#6dde8a' : left > 0.2 ? '#ffc46b' : '#ff6a4d'; ctx.fill(); }
    text(lv.myr ? T(`⏳ 還剩 ${(left * lv.myr).toFixed(1)} 百萬年`, `⏳ ${(left * lv.myr).toFixed(1)} million years left`) : T(`⏳ 還剩 ${Math.ceil(left * lv.time)} 秒`, `⏳ ${Math.ceil(left * lv.time)} s left`), cw / 2, 57, { size: narrow ? 11 : 12, weight: 700, color: '#e6f2ff' });
    // 村子還有幾間房子
    if (lv.hearts) {
      rr(cw / 2 - 52, ch - 44, 104, 34, 17); ctx.fillStyle = 'rgba(8,14,26,.72)'; ctx.fill();
      for (let i = 0; i < lv.hearts; i++) {
        const x = cw / 2 + (i - 1) * 30, y = ch - 24, ok = i >= s.hits;
        ctx.fillStyle = ok ? '#f3e3c8' : '#6b5d52'; ctx.fillRect(x - 8, y - 6, 16, 10);
        ctx.fillStyle = ok ? '#c9523b' : '#4b3d36'; ctx.beginPath(); ctx.moveTo(x - 11, y - 6); ctx.lineTo(x, y - 15); ctx.lineTo(x + 11, y - 6); ctx.fill();
        if (!ok) text('✕', x, y - 2, { size: 14, color: '#ff7a62' });
      }
    }
    // 左邊：任務的進度
    const gh = narrow ? clamp(ch * 0.24, 56, 190) : clamp(ch * (small ? 0.3 : 0.36), 70, 190), gx = 12, gy = narrow ? 66 : 76, gw = 38; // 窄螢幕：表矮一點，下面的數字才不會壓到「大陸板塊」
    rr(gx, gy, gw, gh, 10); ctx.fillStyle = 'rgba(8,14,26,.66)'; ctx.fill();
    const fillBar = (f, col) => { const h = (gh - 6) * clamp(f, 0, 1); rr(gx + 3, gy + gh - 3 - h, gw - 6, h, 7); ctx.fillStyle = col; ctx.fill(); };
    if (lv.goal === 'height') {
      const top = lv.target * 1.3; fillBar(s.h / top, s.push ? '#c79a6b' : '#a8865a');
      const ty = gy + gh - 3 - (gh - 6) * (lv.target / top);
      ctx.strokeStyle = '#ffb45c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(gx - 2, ty); ctx.lineTo(gx + gw + 2, ty); ctx.stroke();
      text('🎯', gx + gw / 2, ty - 10, { size: 13 });
      text(`${fmt(s.h)}`, gx + gw / 2, gy + gh + 12, { size: 13, color: s.h >= lv.target ? '#9dffbf' : '#fff' });
      text(T('公尺', 'm'), gx + gw / 2, gy + gh + 27, { size: 11, weight: 700, color: '#c6d3e0' });
    } else if (lv.goal === 'isles') {
      const n = s.pair === 'oo' ? M.islands(s.prog) : 0;
      for (let i = 0; i < 3; i++) { const y = gy + gh - (i + 0.5) * (gh / 3); ctx.globalAlpha = i < n ? 1 : 0.35; text(i < n ? '🌋' : '·', gx + gw / 2, y, { size: i < n ? 20 : 26 }); ctx.globalAlpha = 1; }
      text(`${n} / 3`, gx + gw / 2, gy + gh + 12, { size: 13 });
    } else if (lv.goal === 'ocean') {
      fillBar(s.motion === 'pull' ? s.prog : 0, '#4aa3df');
      text('🌊', gx + gw / 2, gy - 10, { size: 15 });
      text(`${Math.round((s.motion === 'pull' ? s.prog : 0) * 100)}%`, gx + gw / 2, gy + gh + 12, { size: 13 });
    } else {
      for (let i = 0; i < lv.slips; i++) { const y = gy + gh - (i + 0.5) * (gh / lv.slips); ctx.globalAlpha = i < s.slips ? 1 : 0.35; text('⚡', gx + gw / 2, y, { size: 20 }); ctx.globalAlpha = 1; }
      text(`${s.slips} / ${lv.slips}`, gx + gw / 2, gy + gh + 12, { size: 13 });
    }
    // 右邊：斷層卡住的力量
    if (lv.stressRate) {
      const rx = cw - 12 - gw, hot = s.stress > 0.75 || s.phase === 'warn';
      rr(rx, gy, gw, gh, 10); ctx.fillStyle = 'rgba(8,14,26,.66)'; ctx.fill();
      const f = s.phase === 'calm' ? s.stress : s.phase === 'warn' ? 1 : 0, h = (gh - 6) * f;
      if (h > 0) { rr(rx + 3, gy + gh - 3 - h, gw - 6, h, 7); ctx.fillStyle = hot ? `rgba(255,${80 + 60 * Math.sin(time * 18)},70,1)` : '#ff9a4a'; ctx.fill(); }
      text('⚡', rx + gw / 2, gy - 10, { size: 15 });
      text(T('力量', 'Force'), rx + gw / 2, gy + gh + 12, { size: 12, weight: 700, color: '#ffd9a8' });
    }
    // 警報、搖晃
    if (q.stage === 'play' && s.phase === 'warn') {
      const k = 0.5 + 0.5 * Math.sin(time * 22);
      ctx.strokeStyle = `rgba(255,60,50,${0.45 + 0.45 * k})`; ctx.lineWidth = 12; ctx.strokeRect(6, 6, cw - 12, ch - 12);
      text(T('📢 地震警報！', '📢 Earthquake alarm!'), cw / 2, ch * 0.32, { size: small ? 22 : 28, color: '#fff3d6', outline: 'rgba(120,10,10,.9)' });
      if (!q.demo && s.duck <= 0) text(T('快按 🙇 趴下！', 'Press 🙇 Duck now!'), cw / 2, ch * 0.32 + 30, { size: small ? 16 : 19, color: '#ffd9a8', outline: 'rgba(120,10,10,.9)' });
    } else if (s.phase === 'shake' && s.duck > 0 && q.stage === 'play') {
      text(T('趴下、掩護、穩住！', 'Drop, Cover, Hold On!'), cw / 2, ch * 0.32, { size: small ? 19 : 24, color: '#9dffbf' });
    }
    // 開始前：任務和大按鈕的提示
    if (q.stage === 'ready') {
      const k = 0.55 + 0.45 * Math.sin(time * 4);
      rr(cw / 2 - Math.min(190, cw / 2 - 64), ch * 0.5 - 30, Math.min(380, cw - 128), 60, 16); ctx.fillStyle = 'rgba(8,14,26,.72)'; ctx.fill();
      text(`🎯 ${L(LT.goal)}`, cw / 2, ch * 0.5 - 10, { size: small ? 13 : 15, color: '#fff3d6' });
      text(setupReady() ? T('▶ 按「開始」', '▶ Press “Start”') : lv.need?.pair ? T('先選兩塊板塊', 'Pick two plates first') : T('先選板塊怎麼動', 'Pick how the plates move'), cw / 2, ch * 0.5 + 13, { size: small ? 13 : 15, color: `rgba(255,197,138,${k})` });
    }
    // 剛開始還沒按：手指提示
    if (q.stage === 'play' && !q.demo && !s.push && (s.t < 3 || (lv.goal === 'height' && s.h > 200))) {
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 8);
      text(T('👆 按住！', '👆 Hold!'), cw / 2, ch - (lv.hearts ? 66 : narrow ? 46 : 30), { size: 18, color: '#ffc58a' });
      ctx.globalAlpha = 1;
    }
    // 結束
    if (q.stage === 'win') {
      const n = q.stars, k = Math.min(1, q.endT * 2.5);
      for (let i = 0; i < 3; i++) {
        const show = clamp(q.endT * 3 - i * 0.6, 0, 1), x = cw / 2 + (i - 1) * 46;
        text(i < n && show > 0 ? '★' : '☆', x, ch * 0.36 - (i === 1 ? 8 : 0), { size: 40 * (i < n ? 0.6 + 0.4 * show : 1), color: i < n && show > 0 ? '#ffd34d' : 'rgba(255,255,255,.45)', outline: 'rgba(60,30,0,.8)' });
      }
      ctx.globalAlpha = k; text(q.demo ? T('隊長示範完成！', 'The Captain did it!') : T('任務完成！', 'Mission complete!'), cw / 2, ch * 0.36 + 42, { size: small ? 20 : 26, color: '#fff3d6' }); ctx.globalAlpha = 1;
    } else if (q.stage === 'fail') {
      ctx.globalAlpha = Math.min(1, q.endT * 3);
      text(FAIL_POP[q.result] || '❓', cw / 2, ch * 0.36, { size: 44 });
      text(T('任務失敗', 'Mission failed'), cw / 2, ch * 0.36 + 42, { size: small ? 18 : 22, color: '#ffd9a8' });
      ctx.globalAlpha = 1;
    }
    world();
  }

  // =====================================================================
  // 玩法二：地形圖鑑（沙盒）
  // =====================================================================
  function labScene() {
    const p = state.p, type = kind();
    homes = []; broken = 0; big = 1;
    if (state.motion === 'slide') quakeAt = drawFault(M.stickSlip(p).offset, KINDS[state.pair]);
    else {
      drawSky(); drawDeep(state.motion === 'push' ? 1 : -1);
      quakeAt = type === 'mountain' ? drawMountain(p) : type === 'rift' ? drawRift(p) : type === 'ridge' ? drawRidge(p, state.pair === 'cc' ? 'c' : 'o', state.pair === 'oc' ? 'c' : 'o') : drawSubduction(p, type === 'arc' ? 'c' : 'o');
      if (cam.s * 520 < ch - cam.oy + 40) label(T('會慢慢流動的地函', 'Slowly flowing mantle'), 0, 268, { size: 12.5, color: '#ffe6c4', outline: 'rgba(90,20,10,.6)' });
    }
    drawFx();
    // 還沒動過：提示可以用手指推
    if (!state.touched && state.p === 0) {
      const t = (time * 0.8) % 1;
      ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '44px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const dir of [-1, 1]) {
        if (state.motion === 'slide') ctx.fillText('👆', dir * (t * 130 - 65) * -1, dir * 95);
        else ctx.fillText('👆', dir * (state.motion === 'push' ? 215 - t * 75 : 140 + t * 75), -66);
      }
      ctx.globalAlpha = 1;
    }
  }
  function stepLab(dt) {
    if (moving <= 0 && audio.roar && !state.playing) stopRoar();
    if (state.playing) { setProgress(state.p + dt / 9); if (state.p >= 1) { state.playing = false; labUpdate(); } }
  }
  function setProgress(next) {
    const before = state.p; state.p = clamp(next, 0, 1);
    const dp = state.p - before; if (!dp) return;
    state.touched = true; moving = 0.25;
    setRoar(0.1, state.motion === 'slide' ? 150 : 110, 0.2);
    if (dp > 0) {
      if (state.motion === 'slide') {
        const { count } = M.stickSlip(state.p);
        if (count > state.slips) { state.slips = count; const [x, y] = quakeAt(); quake(x, y, true); floatText(T('地震！', 'Earthquake!'), x, y - 70); }
      } else {
        state.quakeAcc += dp;
        while (state.quakeAcc >= 0.1) { state.quakeAcc -= 0.1; const [x, y] = quakeAt(); quake(x, y, Math.random() < 0.18); }
      }
      if (state.p >= 0.6 && !state.announced) {
        state.announced = true; const t = kind();
        if (!found.includes(t)) {
          found.push(t); freshType = t; ding(); save('kidsci-plates-dex', found);
          if (found.length === M.TYPES.length) { setTimeout(() => { ding(); confetti(0, -150); floatText(T('六種都找到了！', 'All six found!'), 0, -150); }, 500); }
        }
      }
    } else state.slips = M.stickSlip(state.p).count;
    labUpdate();
  }
  function restartLab() { Object.assign(state, { p: 0, playing: false, slips: 0, quakeAcc: 0, announced: false }); puffs = []; sparks = []; quakes = []; freshType = null; stopRoar(); }
  function choose(key, value) { if (state[key] === value) return; state[key] = value; pop(key === 'pair' ? 520 : 400, 0.08); restartLab(); renderPanel(); }

  // ---------- 版面 ----------
  const talkImg = () => `<img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54">`;
  function questTalk() {
    const lv = lvNow(), s = q.s;
    if (q.stage === 'ready') return L(READY[lv.id]);
    if (q.stage === 'win') return q.demo ? T('看到了嗎？<b>一直按住推</b>，警報一響就<b>趴下</b>。<b>換你試試看！</b>', 'See? <b>Keep holding</b>, and <b>duck</b> as soon as the alarm sounds. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (q.stage === 'fail') return `${L(FAIL[q.result] || FAIL.slow)} ${L(FIX[q.result] || FIX.slow)}${q.fresh === 'wegener' ? T(' 提出板塊會動的科學家一開始也被笑，你拿到一張<b>紀錄卡</b>！', ' The scientist who first said continents move was laughed at too. You got a <b>record card</b>!') : ''}`;
    if (q.demo) return T('看隊長示範：<b>一直按住推</b>，警報一響就<b>趴下</b>。', 'Watch the Captain: <b>keep holding</b>, and <b>duck</b> when the alarm sounds.');
    if (s.phase === 'warn') return s.duck > 0 ? T('<b>趴好了！</b>掩護頭頸，穩住……', '<b>Down!</b> Cover your head and neck, hold on…') : T('<b>📢 地震警報！快按「🙇 趴下」！</b>', '<b>📢 Earthquake alarm! Press “🙇 Duck” now!</b>');
    if (s.phase === 'shake') return s.ev.includes('hit') || s.hits && s.duck <= 0 ? T('<b>哎呀！</b>村民沒趴下，屋頂掉下來了！警報一響就要趴下。', '<b>Oops!</b> Nobody ducked and a roof fell in! Duck as soon as the alarm sounds.') : T('<b>趴下、掩護、穩住！</b>地震擋不住，可是我們可以保護自己。', '<b>Drop, Cover, Hold On!</b> We can’t stop earthquakes, but we can protect ourselves.');
    if (s.typhoon) return T('<b>🌀 颱風來了！</b>大雨把山沖矮得更快，用力推！', '<b>🌀 A typhoon!</b> Heavy rain washes the mountain down faster. Push hard!');
    if (lv.stressRate && s.stress > 0.7) return T('斷層卡得緊緊的，<b>力量快滿了</b>……準備好趴下！', 'The fault is jammed tight and <b>the force is nearly full</b>… get ready to duck!');
    if (lv.goal === 'height') return !s.push && s.h > 150 ? T('<b>放開了！</b>雨正在把山沖矮……快按住推！', '<b>You let go!</b> The rain is washing the mountain down… hold to push!') : T(`山有 <b>${fmt(s.h)} 公尺</b>了，目標 ${fmt(lv.target)}。一直推！`, `The mountain is <b>${fmt(s.h)} m</b> tall. Goal: ${fmt(lv.target)}. Keep pushing!`);
    if (lv.goal === 'isles') return s.pair === 'oo' ? (s.prog < 0.3 ? T('一塊海洋板塊開始往另一塊下面鑽，<b>海溝</b>出現了！', 'One ocean plate starts diving under the other, and a <b>trench</b> appears!') : T(`岩漿往上堆，火山島 <b>${M.islands(s.prog)} / 3</b>。繼續推！`, `Magma piles up: volcanic islands <b>${M.islands(s.prog)} / 3</b>. Keep pushing!`)) : T('推推看，會長出什麼？', 'Push and see what grows!');
    if (lv.goal === 'ocean') return s.motion !== 'pull' ? T('推推看，大陸會裂開嗎？', 'Push and see: does the continent split?') : s.prog < 0.3 ? T('大陸被拉薄，中間開始往下陷……', 'The continent is stretched thin and the middle starts to sink…') : s.prog < 0.55 ? T('裂谷越來越深，快要裂開了！', 'The rift is getting deeper. It’s about to split!') : T('海水流進來了！岩漿冒上來長出<b>新的海底</b>！', 'The sea is flowing in! Magma rises to make <b>new seafloor</b>!');
    return s.stress > 0.3 ? T('看！馬路被<b>扭彎</b>了，力量越積越多……', 'Look! The road is <b>bending</b> as the force builds…') : T('按住，讓板塊擦過去。右邊的<b>力量表</b>是斷層卡住的力量。', 'Hold to slide the plates. The <b>force meter</b> on the right shows how much the stuck fault is straining.');
  }
  function starsHtml(n) { return `<span class="stars" aria-label="${T(`${n} 顆星`, `${n} stars`)}">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('')}</span>`; }
  function dexHtml() {
    return `<div class="dex"><h3>${T('真實世界紀錄卡', 'Real-world record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${q.fresh === r.id ? ' fresh' : ''}${q.showRec === r.id ? ' on' : ''}" aria-pressed="${q.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${r.num}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${q.showRec ? `<p class="fact">${REC[q.showRec].ico} ${records.includes(q.showRec) ? L(REC[q.showRec].text) : T(`還沒拿到。${L(REC[q.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[q.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function questPanel() {
    const lv = lvNow(), st = q.stage, top = unlockedLevel(), LT = LEVEL_TEXT[lv.id];
    const motion = q.s.motion || q.setup.motion || 'push';
    let body = '';
    if (st === 'ready') {
      body += `<div class="mission"><span class="big">${LT.ico}</span><div><small>${T(`第 ${q.lv + 1} 關任務`, `Level ${q.lv + 1} mission`)}</small><b>${L(LT.goal)}</b></div></div>`;
      if (lv.need?.pair) body += `<fieldset class="pick"><legend><i>?</i>${T('要選哪兩塊板塊？', 'Which two plates?')}</legend><div class="row">${M.PAIRS.map((k) => `<button type="button" data-qpair="${k}" aria-pressed="${q.setup.pair === k}"><span class="ico">${PAIR[k].ico}</span>${L(PAIR[k].name)}</button>`).join('')}</div></fieldset>`;
      if (lv.need?.motion) body += `<fieldset class="pick"><legend><i>?</i>${T('板塊要怎麼動？', 'How should the plates move?')}</legend><div class="row">${M.MOTIONS.map((k) => `<button type="button" data-qmotion="${k}" aria-pressed="${q.setup.motion === k}"><span class="ico">${MOTION[k].ico}</span>${L(MOTION[k].name)}</button>`).join('')}</div></fieldset>`;
      body += `<button class="cta" id="go" type="button" ${setupReady() ? '' : 'disabled'}>${setupReady() ? `▶ ${T('開始！', 'Start!')}` : lv.need?.pair ? T('先選兩塊板塊 ↑', 'Pick two plates first ↑') : T('先選怎麼動 ↑', 'Pick a motion first ↑')}</button>
        <button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>`;
    } else if (st === 'play') {
      body += `<button class="cta hold push" id="hold" type="button" ${q.demo ? 'disabled' : ''}>${L(HOLD[motion])}</button>`;
      if (lv.stressRate) body += `<button class="cta duck" id="duck" type="button" ${q.demo ? 'disabled' : ''}>🙇 ${T('趴下！', 'Duck!')}</button>`;
      body += `<p class="keys">${lv.stressRate ? T('鍵盤：按住空白鍵推、Enter 或 ↓ 趴下', 'Keyboard: hold Space to push, Enter or ↓ to duck') : T('鍵盤：按住空白鍵推。也可以按住畫面。', 'Keyboard: hold Space to push. You can also hold the picture.')}</p>`;
    } else if (st === 'win') {
      body += `<div class="result"><div class="head"><span class="big">${LT.ico}</span><h3>${q.demo ? T('隊長示範', 'Captain’s demo') : T('任務完成！', 'Mission complete!')}${!q.demo && q.newBest ? `<span class="new">${T('新紀錄！', 'New best!')}</span>` : ''}<small>${starsHtml(q.stars)}${q.stars < 3 && !q.demo ? T('　更快完成、村子不倒，就有三顆星', '  Finish faster with no houses down for 3 stars') : ''}</small></h3></div></div>`;
      if (q.demo) body += `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`;
      else if (q.lv < M.LEVELS.length - 1) body += `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[q.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[q.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次，拿更多星星', 'Play again for more stars')}</button>`;
      else body += `<button class="cta next" id="next" type="button">${T('下一個玩法：地形圖鑑 →', 'Next: the landform album →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`;
    } else if (st === 'fail') {
      body += `<button class="cta" id="retry" type="button">🔧 ${T('改好了，再試一次', 'Fixed it, try again')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>`;
    }
    body += `<div class="levels five" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${q.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${best[i] ? `<i>${'★'.repeat(best[i])}</i>` : ''}</button>`).join('')}</div>`;
    return `<div class="talk">${talkImg()}<p id="talk" aria-live="polite"></p></div>${body}${dexHtml()}`;
  }
  const recipeText = (type) => M.recipesFor(type).map((r) => `${L(PAIR[r.pair].name)} ＋ ${L(MOTION[r.motion].name)}`).join(T('、', ', '));
  function labTalk() {
    const t = kind(), info = TYPE[t];
    if (state.p >= 0.6) return L(info.why);
    if (state.p > 0.03) return t === 'fault' && state.slips ? T('滑動了！每一次突然滑動就是一次<b>地震</b>。再推推看！', 'It slipped! Every sudden slip is an <b>earthquake</b>. Keep going!') : L(info.mid);
    if (found.length >= M.TYPES.length) return T('六種地形都被你找到了，你是<b>板塊小專家</b>！還可以倒退時間再看一次。', 'You found all six landforms. You are a <b>plate expert</b>! You can also wind time back and watch again.');
    return T('任務：<b>找齊六種地形</b>！選好兩塊板塊和動法，然後<b>用手指在畫面上推推看</b>，或按下面的按鈕。', 'Mission: <b>find all six landforms</b>! Pick two plates and a motion, then <b>push them on the picture with your finger</b>, or press the button below.');
  }
  function labPanel() {
    const all = found.length >= M.TYPES.length;
    return `
      <div class="talk">${talkImg()}<p id="talk" aria-live="polite"></p></div>
      <fieldset class="pick"><legend><i>1</i>${T('選兩塊板塊', 'Pick two plates')}</legend><div class="row">${M.PAIRS.map((k) => `<button type="button" data-pair="${k}" aria-pressed="${state.pair === k}"><span class="ico">${PAIR[k].ico}</span>${L(PAIR[k].name)}</button>`).join('')}</div></fieldset>
      <fieldset class="pick"><legend><i>2</i>${T('讓它們怎麼動', 'How should they move')}</legend><div class="row">${M.MOTIONS.map((k) => `<button type="button" data-motion="${k}" aria-pressed="${state.motion === k}"><span class="ico">${MOTION[k].ico}</span>${L(MOTION[k].name)}</button>`).join('')}</div></fieldset>
      <div class="meters">
        <div class="meter"><span>${T('時間過了', 'Time passed')}</span><b id="m-time"></b></div>
        <div class="meter"><span>${T('板塊移動了', 'Plates moved')}</span><b id="m-dist"></b></div>
      </div>
      <div class="slider"><label for="time">${T('拉這裡可以讓時間前進或倒退。板塊每年只動 5 公分，跟指甲長得差不多快！', 'Drag here to move time forward or back. Plates move only about 5 cm a year, about as fast as fingernails grow!')}</label>
        <input type="range" id="time" min="0" max="1" step="0.005"></div>
      <button class="cta" id="go" type="button"></button>
      <div id="result"></div>
      <div class="dex"><h3>${T('地形圖鑑', 'Landform album')}<span id="dex-count"></span></h3>
        <div class="row six">${M.TYPES.map((t) => `<button type="button" data-dex="${t}">${typeIcon(t)}<span></span></button>`).join('')}</div>
        <p class="dex-hint" id="dex-hint" aria-live="polite">${dexNote}</p></div>
      ${all ? `<div class="badge"><span class="big">🏅</span><b>${T('板塊小專家', 'Plate expert')}</b><span>${T('六種地形都找到了！', 'All six landforms found!')}</span></div>` : ''}
      <button class="ghost wide" id="toquest" type="button">🎮 ${T('回到板塊任務', 'Back to the plate missions')}</button>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'quest') {
      panel.innerHTML = questPanel();
      $('#go')?.addEventListener('click', () => startPlay());
      $('#demo')?.addEventListener('click', demo);
      $('#retry')?.addEventListener('click', retry);
      $('#nextlv')?.addEventListener('click', () => selectLevel(q.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      $('#duck')?.addEventListener('pointerdown', (e) => { e.preventDefault(); duck(); });
      $('#duck')?.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); duck(); } });
      bindHold($('#hold'), (on) => { q.held.btn = on; });
      panel.querySelectorAll('[data-qpair]').forEach((b) => { b.onclick = () => pick('pair', b.dataset.qpair); });
      panel.querySelectorAll('[data-qmotion]').forEach((b) => { b.onclick = () => pick('motion', b.dataset.qmotion); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { q.showRec = q.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
      questKey = ''; updateQuest();
    } else {
      panel.innerHTML = labPanel();
      panel.querySelectorAll('[data-pair]').forEach((b) => { b.onclick = () => choose('pair', b.dataset.pair); });
      panel.querySelectorAll('[data-motion]').forEach((b) => { b.onclick = () => choose('motion', b.dataset.motion); });
      panel.querySelectorAll('[data-dex]').forEach((b) => { b.onclick = () => { const t = b.dataset.dex; dexNote = found.includes(t) ? `${L(TYPE[t].name)}：${recipeText(t)}` : L(TYPE[t].hint); $('#dex-hint').textContent = dexNote; }; });
      $('#time').oninput = (e) => { ac(); state.playing = false; setProgress(Number(e.target.value)); };
      $('#go').onclick = () => { ac(); if (state.p >= 1) restartLab(); state.playing = !state.playing; labUpdate(); };
      $('#toquest').onclick = () => setTab('quest');
      shownResult = ''; labUpdate();
    }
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
  let questKey = '';
  function updateQuest() {
    if (tab !== 'quest' || !$('#talk')) return;
    const s = q.s, talk = questTalk(), warn = q.stage === 'play' && s.phase === 'warn' && s.duck <= 0;
    const key = `${talk}|${warn}|${s.push}|${q.stage}`;
    if (key === questKey) return; questKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#duck')?.classList.toggle('alert', warn);
    $('#hold')?.classList.toggle('on', !!s.push && q.stage === 'play');
    const lv = lvNow();
    canvas?.setAttribute('aria-label', T(`板塊任務第 ${q.lv + 1} 關：${L(LEVEL_TEXT[lv.id].goal)}。${lv.goal === 'height' ? `山高 ${fmt(s.h)} 公尺。` : ''}${lv.hearts ? `村子還有 ${Math.max(0, lv.hearts - s.hits)} 間房子。` : ''}`, `Plate mission level ${q.lv + 1}: ${L(LEVEL_TEXT[lv.id].goal)}. ${lv.goal === 'height' ? `Mountain ${fmt(s.h)} m. ` : ''}${lv.hearts ? `${Math.max(0, lv.hearts - s.hits)} houses standing.` : ''}`));
  }
  let shownResult = '';
  function labUpdate() {
    if (tab !== 'lab' || !$('#m-time')) return;
    const myr = M.years(state.p), t = kind(), info = TYPE[t], done = state.p >= 0.6;
    $('#m-time').innerHTML = `${myr.toFixed(1)} <small>${T('百萬年', 'million years')}</small>`;
    $('#m-dist').innerHTML = `${Math.round(M.distanceKm(myr))} <small>${T('公里', 'km')}</small>`;
    const slider = $('#time');
    if (document.activeElement !== slider) slider.value = state.p;
    slider.setAttribute('aria-valuetext', T(`${myr.toFixed(1)} 百萬年`, `${myr.toFixed(1)} million years`));
    $('#go').textContent = state.playing ? T('⏸ 暫停', '⏸ Pause') : state.p >= 1 ? T('⟲ 從頭再看一次', '⟲ Watch again') : `▶ ${L(MOTION[state.motion].hold)}`;
    const talk = labTalk(); if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const key = done ? `${t}|${lang}|${freshType === t}` : '';
    if (key !== shownResult) {
      shownResult = key;
      $('#result').innerHTML = done ? `<div class="result"><div class="head">${typeIcon(t)}<h3>${L(info.name)}${freshType === t ? `<span class="new">${T('新發現！', 'New!')}</span>` : ''}<small>${L(info.sci)}</small></h3></div><p class="real">📍 ${L(info.real)}</p></div>` : '';
      const banner = $('#banner'); banner.hidden = !done;
      if (done) banner.innerHTML = `${typeIcon(t)}<b>${L(info.name)}</b>${freshType === t ? `<i>${T('新發現！', 'New!')}</i>` : ''}`;
    }
    $('#dex-count').textContent = `${found.length} / ${M.TYPES.length}`;
    document.querySelectorAll('[data-dex]').forEach((b) => {
      const got = found.includes(b.dataset.dex);
      b.className = `${got ? 'got' : 'locked'}${freshType === b.dataset.dex ? ' fresh' : ''}`;
      b.querySelector('span').textContent = got ? L(TYPE[b.dataset.dex].name) : '？';
      b.setAttribute('aria-label', got ? L(TYPE[b.dataset.dex].name) : T('還沒找到的地形', 'Landform not found yet'));
    });
    if (found.length >= M.TYPES.length && !$('.panel .badge')) renderPanel();
    canvas?.setAttribute('aria-label', T(`${L(PAIR[state.pair].name)}，${L(MOTION[state.motion].name)}，過了 ${myr.toFixed(1)} 百萬年。${done ? `形成了${L(info.name)}。` : ''}`, `${L(PAIR[state.pair].name)}, ${L(MOTION[state.motion].name)}, after ${myr.toFixed(1)} million years. ${done ? `It formed: ${L(info.name)}.` : ''}`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (q.stage === 'play') resetLevel();
    state.playing = false;
    tab = next; stopRoar(); $('#float').replaceChildren(); puffs = []; sparks = []; quakes = []; bits = [];
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'quest' ? 'none' : 'pan-y pinch-zoom';
    $('#banner').hidden = true;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('地球大拼圖', "Earth's big puzzle")}</p>
          <h1>${T('推一推板塊，<em>山</em>就長出來', 'Push the plates and grow a <em>mountain</em>')}</h1>
          <p class="sub">${T('地球表面是一塊塊會動的大拼圖。你來當地球：推出高山、長出火山島、撕開大陸，還要保護村子躲過地震！', "Earth's surface is a puzzle of moving plates. You are the Earth: push up mountains, grow volcanic islands, tear continents apart and keep the village safe from earthquakes!")}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="quest" aria-selected="${tab === 'quest'}"><span class="n">1</span><span class="t">🎮 ${T('板塊任務', 'Plate missions')}<small>${T('五關：推高山、躲颱風、防地震', '5 levels: mountains, typhoons, quakes')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🧩 ${T('地形圖鑑', 'Landform album')}<small>${T('自由推一推，找齊六種地形', 'Free play: find all six landforms')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('板塊', 'Plates')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div id="banner" aria-hidden="true" hidden></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('板塊的三個祕密', 'Three secrets of the plates')}</h2>
          <div class="steps">
            <article><div class="ico">⛰️</div><h3>${T('推得比雨沖得快', 'Push faster than the rain')}</h3><p>${T('兩塊大陸一樣輕，誰都鑽不下去，就擠成高山。可是雨一直把山沖矮，山越高沖得越快；板塊一直推，山才長得高。', 'Two light continents can’t sink, so they crumple into mountains. But rain keeps washing them down, faster the higher they get. Only a steady push keeps them tall.')}</p></article>
            <article><div class="ico">🌋</div><h3>${T('重的往下鑽', 'The heavy one dives')}</h3><p>${T('海洋板塊比大陸重。它鑽到別的板塊下面，彎下去的地方是海溝；帶下去的水讓岩石熔化，冒上來變成火山。', 'Ocean plates are heavier than continents. One dives under another and bends down into a trench. The water it carries melts rock, which rises into volcanoes.')}</p></article>
            <article><div class="ico">📢</div><h3>${T('地震擋不住，可以躲', 'Quakes can’t be stopped, but you can protect yourself')}</h3><p>${T('斷層卡住時力量越積越多，最後一定會滑動變成地震。小地震也幫不了忙。警報一響，就<b>趴下、掩護、穩住</b>！', 'When a fault is stuck, force builds until it must slip, and that is an earthquake. Small quakes don’t let it all out. When the alarm sounds: <b>Drop, Cover, Hold On</b>!')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：板塊怎麼互進、告別和擦肩而過。', 'This experiment game goes with this episode of Science Good Listen: how plates meet, part and slide past each other.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的火山島聽故事', 'Listen on Volcano Island')}</a><a class="link-btn alt" href="../gasrise/">${T('再玩：火山為什麼會爆炸？', 'Next: why do volcanoes explode?')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); shownResult = ''; questKey = '';
    canvas.style.touchAction = tab === 'quest' ? 'none' : 'pan-y pinch-zoom';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    bindCanvas();
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  // 畫面：玩法一按住就是推；玩法二用手指左右拖（推擠往中間推、拉開往外拉、擦肩是上半往右、下半往左）
  function bindCanvas() {
    let drag = null;
    canvas.onpointerdown = (ev) => {
      if (tab === 'quest') {
        if (q.stage === 'ready') { if (setupReady()) startPlay(); return; }
        if (q.stage === 'play' && !q.demo) { ac(); q.held.cv = true; try { canvas.setPointerCapture(ev.pointerId); } catch { /* 沒關係 */ } }
        return;
      }
      const r = canvas.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
      const sign = state.motion === 'slide' ? (y < sy(0) ? 1 : -1) : (x < sx(0) ? 1 : -1) * (state.motion === 'push' ? 1 : -1);
      drag = { x: ev.clientX, sign, id: ev.pointerId }; state.playing = false; ac();
      try { canvas.setPointerCapture(ev.pointerId); } catch { /* 沒關係 */ }
    };
    canvas.onpointermove = (ev) => {
      if (tab !== 'lab' || !drag || ev.pointerId !== drag.id) return;
      const dx = ev.clientX - drag.x; drag.x = ev.clientX;
      setProgress(state.p + (dx * drag.sign) / Math.max(220, cw * 0.62));
    };
    canvas.onpointerup = canvas.onpointercancel = () => { drag = null; q.held.cv = false; };
  }
  // 鍵盤：空白鍵或 ↑ 按住推、Enter 或 ↓ 趴下
  const K_PUSH = [' ', 'ArrowUp', 'w', 'W'], K_DUCK = ['ArrowDown', 'Enter', 's', 'S'];
  window.addEventListener('keydown', (e) => {
    if (tab !== 'quest' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (q.stage === 'play' && !q.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], #hold, #duck')) return;
      if (K_PUSH.includes(e.key)) { q.held.key = true; e.preventDefault(); }
      else if (K_DUCK.includes(e.key)) { if (!e.repeat) duck(); e.preventDefault(); }
    } else if (q.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter') && setupReady()) { startPlay(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (K_PUSH.includes(e.key)) q.held.key = false; });
  window.addEventListener('blur', () => { q.held = { btn: false, cv: false, key: false }; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排好下一格：這一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 5);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); stepFx(dt);
      world();
      if (tab === 'quest') { stepQuest(dt); questScene(); hud(); } else { stepLab(dt); labScene(); }
      screen();
    }
  }
  if (cleared().length) { q.lv = unlockedLevel(); q.s = M.start(q.lv); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__plates = { q, state, M, startPlay, retry, demo, duck, pick, selectLevel, setTab, setProgress, choose, restart: restartLab, play(i, setup) { if (i !== undefined) { q.lv = i; q.setup = setup || M.answer(i); } resetLevel(); q.auto = true; startPlay(); q.auto = true; }, get found() { return found; }, get records() { return records; }, get best() { return best; }, get cam() { return cam; } };
})();
