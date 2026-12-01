'use strict';
// 星光偵探——宇宙眼鏡挑戰：換對眼鏡、對準、拍下來（還要把望遠鏡發射上太空），再打開星星的時光膠囊。規則和數字來自 starlight-model.js。
(() => {
  const C = window.CONFIG, M = window.StarlightModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'glass';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- 文字 ----------
  const BAND = {
    visible: { ico: '👁️', name: ['可見光', 'Visible light'], scope: ['哈伯太空望遠鏡', 'Hubble Space Telescope'], color: '#ffd75a', key: '1' },
    infrared: { ico: '🔴', name: ['紅外線', 'Infrared'], scope: ['史匹哲太空望遠鏡', 'Spitzer Space Telescope'], color: '#ff6a4d', key: '2' },
    xray: { ico: '🔵', name: ['X 射線', 'X-rays'], scope: ['錢卓拉 X 射線天文台', 'Chandra X-ray Observatory'], color: '#5ab8ff', key: '3' },
    radio: { ico: '📻', name: ['無線電波', 'Radio waves'], scope: ['電波望遠鏡', 'Radio telescope'], color: '#c38cff', key: '4' },
  };
  const KIND_TEXT = {
    cluster: { ico: '✨', name: ['星團', 'Star cluster'], what: ['一大群年輕又熱的星星，發出眼睛看得到的光。', 'A crowd of young, hot stars shining with light our eyes can see.'] },
    nebula: { ico: '🌸', name: ['發光的星雲', 'Glowing nebula'], what: ['被星星照亮的氣體，發出粉紅色的光，眼睛看得到。', 'Gas lit up by nearby stars, glowing pink in light our eyes can see.'] },
    coldgas: { ico: '🧊', name: ['看不見的冷氣體', 'Invisible cold gas'], what: ['冷冷的氫氣不會發亮，可是會送出無線電波，電波望遠鏡收得到！', 'Cold hydrogen gas does not glow, but it sends out radio waves that radio telescopes can pick up!'] },
    pulsar: { ico: '💫', name: ['脈衝星', 'Pulsar'], what: ['轉得飛快的星星殘骸，像燈塔一樣一閃一閃送出無線電波。第一顆是 1967 年用電波望遠鏡發現的。', 'The fast-spinning leftover of a star, flashing radio waves like a lighthouse. The first one was found with a radio telescope in 1967.'] },
    baby: { ico: '🌫️', name: ['塵埃裡的星星寶寶', 'Baby star in dust'], what: ['塵埃擋住了可見光，紅外線卻穿得過來，看到正在長大的星星！', 'Dust blocks visible light, but infrared gets through and shows a star growing up!'] },
    farg: { ico: '🌀', name: ['遙遠的星系', 'Faraway galaxy'], what: ['好遠好遠的星系，光走了好久，被變大的宇宙拉長成紅外線。', 'A very distant galaxy. Its light travelled so long that the growing universe stretched it into infrared.'] },
    blackhole: { ico: '🕳️', name: ['黑洞', 'Black hole'], what: ['黑洞自己看不見，可是被它吸過去的氣體轉得好快、熱到幾百萬度，發出 X 射線！', 'The black hole itself is invisible, but gas swirling into it gets millions of degrees hot and gives off X-rays!'] },
    hotgas: { ico: '♨️', name: ['超熱的氣體', 'Super-hot gas'], what: ['幾千萬度的熱氣體，熱到發出 X 射線。', 'Gas tens of millions of degrees hot, hot enough to shine in X-rays.'] },
    shock: { ico: '💥', name: ['衝擊波', 'Shock wave'], what: ['爆炸的衝擊波撞上比較濃的氣體，發出眼睛看得到的光。哈伯拍的就是這些亮亮的地方。', 'Where the blast wave slams into thicker gas, it glows with light our eyes can see. Hubble photographed these bright spots.'] },
    dust: { ico: '🔥', name: ['被烤熱的灰塵', 'Heated dust'], what: ['小小的灰塵被衝擊波烤熱，發出紅外線。史匹哲看得到！', 'Tiny dust grains heated by the shock wave give off infrared. Spitzer could see them!'] },
    xgas: { ico: '☄️', name: ['幾百萬度的熱氣', 'Million-degree gas'], what: ['衝擊波後面的氣體有好幾百萬度，熱到發出 X 射線。錢卓拉專門看這種超熱的東西。', 'The gas behind the shock wave is millions of degrees, hot enough to give off X-rays. Chandra is built for super-hot things like this.'] },
    fast: { ico: '⚡', name: ['超快的小粒子', 'Super-fast particles'], what: ['衝擊波把小粒子推得飛快，它們在磁場裡繞圈圈，發出無線電波。', 'The shock wave flings tiny particles to huge speeds. They spiral in magnetic fields and give off radio waves.'] },
    galaxy: { ico: '🌌', name: ['遙遠的星系', 'Faraway galaxy'], what: ['這個星系的光走了好幾十億年才到這裡。', 'Its light travelled for billions of years to get here.'] },
  };
  // 每一副眼鏡適合看什麼（戴錯的時候提醒、小抄）
  const BAND_FOR = {
    visible: ['星團、發光的星雲、衝擊波 → <b>可見光 👁️</b>', 'Star clusters, glowing nebulae, shock waves → <b>visible light 👁️</b>'],
    infrared: ['塵埃裡的東西、遙遠的星系、溫溫的灰塵 → <b>紅外線 🔴</b>', 'Things inside dust, faraway galaxies, warm dust → <b>infrared 🔴</b>'],
    xray: ['幾百萬度的熱東西（黑洞旁邊、超新星）→ <b>X 射線 🔵</b>', 'Things millions of degrees hot (around black holes, in supernovae) → <b>X-rays 🔵</b>'],
    radio: ['冷冷的氣體、脈衝星、超快的小粒子 → <b>無線電波 📻</b>', 'Cold gas, pulsars, super-fast particles → <b>radio waves 📻</b>'],
  };
  const LEVEL_TEXT = {
    ground: { ico: '🏔️', name: ['地面天文台', 'Ground observatory'], short: ['地面', 'Ground'] },
    launch: { ico: '🚀', name: ['發射上太空', 'Launch into space'], short: ['發射', 'Launch'] },
    kepler: { ico: '💥', name: ['克卜勒超新星', "Kepler's supernova"], short: ['超新星', 'Supernova'] },
    webb: { ico: '🔭', name: ['韋伯的深空照片', "Webb's deep field"], short: ['韋伯', 'Webb'] },
  };
  const READY = {
    ground: ['目標會一個一個冒出來，只停一下下！<b>換對眼鏡</b>，把<b>瞄準框</b>拖過去停一下就拍到。地面上：✨星團、🌸星雲用<b>可見光</b>；🧊冷氣體、💫脈衝星用<b>無線電波</b>。', 'Targets pop up one by one and only stay a moment! <b>Put on the right glasses</b>, drag the <b>viewfinder</b> over and hold still to take a picture. On the ground: ✨ star clusters and 🌸 nebulae need <b>visible light</b>; 🧊 cold gas and 💫 pulsars need <b>radio</b>.'],
    launch: ['地面上 <b>X 射線被大氣層擋住</b>、紅外線也被水氣吃掉，只好把望遠鏡<b>送上太空</b>！火箭飛進<b>綠色的軌道</b>時，按<b>🛰️ 放出望遠鏡</b>。到了太空：🌫️塵埃、🌀遙遠星系用<b>紅外線</b>，🕳️黑洞、♨️超熱氣體用<b>X 射線</b>。', 'On the ground, <b>the air blocks X-rays</b> and water vapour soaks up infrared, so the telescope must go <b>into space</b>! When the rocket enters the <b>green orbit</b>, press <b>🛰️ Release</b>. In space: 🌫️ dust and 🌀 faraway galaxies need <b>infrared</b>; 🕳️ black holes and ♨️ super-hot gas need <b>X-rays</b>.'],
    kepler: ['1604 年爆炸的<b>克卜勒超新星</b>，四種光各藏著不同的祕密！這次<b>一次冒兩個、跑得更快</b>：💥衝擊波→可見光、🔥烤熱的灰塵→紅外線、☄️幾百萬度的熱氣→X 射線、⚡超快的小粒子→無線電波。', "<b>Kepler's supernova</b> exploded in 1604, and each kind of light hides a different secret! This time <b>two pop up at once, and faster</b>: 💥 shock waves → visible, 🔥 heated dust → infrared, ☄️ million-degree gas → X-rays, ⚡ super-fast particles → radio."],
    webb: ['最後一關是<b>真的事件</b>：2022 年 7 月 11 日，<b>韋伯太空望遠鏡</b>公布第一張深空照片。好遠的星系一閃一閃，<b>又小又快</b>，一次最多三個！它們的光被拉長成紅外線，拍下 8 個！', 'The last level is a <b>real event</b>: on 11 July 2022 the <b>Webb Space Telescope</b> revealed its first deep field. Faraway galaxies flicker up, <b>tiny and quick</b>, up to three at once! Their light has been stretched into infrared. Photograph 8 of them!'],
  };
  const FAIL = {
    escape: ['<b>溜走了！</b>目標只出現一下下，來不及拍就不見了。', '<b>It got away!</b> Targets only show up for a moment, and this one vanished before you got the picture.'],
    wrong: ['<b>拍到一張黑黑的照片！</b>戴錯眼鏡了，那個東西在這種光裡是看不見的。', '<b>A totally black photo!</b> Wrong glasses: that thing cannot be seen in this kind of light.'],
    air: ['<b>什麼都拍不到！</b>在地面上，X 射線和大部分紅外線<b>被大氣層擋住</b>了。', '<b>Nothing in the picture!</b> On the ground, X-rays and most infrared are <b>blocked by the air</b>.'],
    cloud: ['<b>拍到一朵雲！</b>雲擋住了可見光。', '<b>You photographed a cloud!</b> Clouds block visible light.'],
    launchAir: ['<b>太早放了！</b>望遠鏡還在大氣層裡，X 射線照不到它，空氣還會把它拖下來。', '<b>Released too early!</b> The telescope is still inside the air: X-rays cannot reach it, and the air drags it back down.'],
    launchLate: ['<b>飛過頭了！</b>火箭衝過了綠色的軌道，望遠鏡沒放到該去的地方。', '<b>Too late!</b> The rocket shot past the green orbit and the telescope never got where it should go.'],
  };
  const FIX = {
    escape: ['改進：先看是什麼目標，<b>馬上換對眼鏡</b>，再把瞄準框拖過去。', 'Fix: see what the target is, <b>switch glasses straight away</b>, then drag the viewfinder over.'],
    wrong: ['改進：看清楚目標的名字再選眼鏡。現在名字旁邊會出現<b>該戴哪一副</b>。', 'Fix: read the target’s name before choosing glasses. Now each name shows <b>which pair to wear</b>.'],
    air: ['改進：在地面上只用<b>可見光 👁️</b>和<b>無線電波 📻</b>。', 'Fix: on the ground, use only <b>visible light 👁️</b> and <b>radio 📻</b>.'],
    cloud: ['改進：<b>等雲飄走</b>再拍，或先去拍別的目標。（無線電波穿得過雲喔！）', 'Fix: <b>wait for the cloud to pass</b>, or shoot another target first. (Radio waves go right through clouds!)'],
    launchAir: ['改進：等火箭飛過藍色的大氣層、<b>進入綠色的軌道</b>再按。', 'Fix: wait until the rocket is past the blue air and <b>inside the green orbit</b>, then press.'],
    launchLate: ['改進：火箭一進<b>綠色的軌道</b>就按「🛰️ 放出望遠鏡」。', 'Fix: press “🛰️ Release” as soon as the rocket enters the <b>green orbit</b>.'],
  };
  const WIN = {
    ground: ['<b>過關！</b>可見光和無線電波都穿得過大氣層，所以地面上可以蓋這兩種望遠鏡。可是 X 射線和紅外線呢？下一關：<b>發射上太空</b>！', '<b>Level clear!</b> Visible light and radio waves both get through the air, so these telescopes can be built on the ground. But what about X-rays and infrared? Next: <b>launch into space</b>!'],
    launch: ['<b>太空望遠鏡好厲害！</b>沒有空氣擋，四副眼鏡都看得清楚。哈伯在 1990 年上太空，錢卓拉看 X 射線、史匹哲看紅外線。', '<b>Space telescopes are amazing!</b> With no air in the way, all four pairs of glasses work. Hubble went up in 1990; Chandra sees X-rays and Spitzer saw infrared.'],
    kepler: ['<b>超新星合照完成！</b>科學家把哈伯、史匹哲、錢卓拉拍的照片疊在一起，每一種光一個顏色，才看到完整的故事。', '<b>Supernova team photo done!</b> Scientists stacked the pictures from Hubble, Spitzer and Chandra, one colour for each kind of light, to see the whole story.'],
    webb: ['<b>你拍下韋伯的深空照片了！</b>2022 年 7 月 11 日公布的這張照片，一粒沙那麼小的天空裡就有好幾千個星系。', '<b>You captured Webb’s deep field!</b> In this picture, revealed on 11 July 2022, a patch of sky as small as a grain of sand held at arm’s length holds thousands of galaxies.'],
  };
  const REC = {
    sn1604: { ico: '🌟', name: ['天上冒出新星', 'A new star appears'], text: ['義大利的人先看到一顆突然出現的亮星，10 月 17 日克卜勒也開始觀察。那時候還沒有望遠鏡，大家用眼睛看了將近一年。它其實是一顆星星爆炸了！', 'People in Italy first spotted a bright star that suddenly appeared, and Kepler began watching it on 17 October. There were no telescopes yet, so everyone watched it by eye for almost a year. It was really a star exploding!'], how: ['過第 1 關', 'Clear level 1'] },
    hubble: { ico: '🛰️', name: ['哈伯上太空', 'Hubble goes up'], text: ['太空梭把哈伯太空望遠鏡送到大氣層外面，從此不會被雲和晃動的空氣擋住。', 'A space shuttle carried the Hubble Space Telescope above the air, away from clouds and wobbling air.'], how: ['過第 2 關', 'Clear level 2'] },
    glasses: { ico: '👓', name: ['哈伯戴上眼鏡', 'Hubble gets glasses'], text: ['哈伯剛上太空時照片糊糊的：大鏡子磨錯了，差不多一根頭髮寬度的 1/50！太空人飛上去替它裝上修正的鏡片，就像戴眼鏡。失敗了，就找原因、修好。', 'Hubble’s first pictures were blurry: its big mirror was ground wrong by about 1/50 of the width of a hair! Astronauts flew up and fitted correcting optics, like a pair of glasses. When something fails, find out why and fix it.'], how: ['失敗一次', 'Fail once'] },
    chandra: { ico: '🔵', name: ['錢卓拉上太空', 'Chandra goes up'], text: ['大氣層會擋住 X 射線，所以專門看 X 射線的錢卓拉一定要飛到太空。它看到黑洞旁邊、超新星裡幾百萬度的熱氣。', 'The air blocks X-rays, so Chandra, built to see X-rays, had to fly into space. It sees million-degree gas around black holes and inside supernovae.'], how: ['過第 3 關', 'Clear level 3'] },
    webb: { ico: '🔭', name: ['韋伯的第一張深空照片', "Webb's first deep field"], text: ['伸直手臂捏著一粒沙，那麼小的一片天空裡，藏著好幾千個星系。韋伯用紅外線看見它們。', 'A patch of sky as small as a grain of sand held at arm’s length holds thousands of galaxies. Webb saw them with infrared.'], how: ['過第 4 關', 'Clear level 4'] },
  };

  const OBJ = {
    moon: { ico: '🌙', name: ['月亮', 'The Moon'], dist: ['大約 38 萬公里', 'About 384,000 km'], then: ['你剛剛眨了一下眼睛。月光只走 1 秒多，幾乎就是「現在」。', 'You just blinked. Moonlight takes only a little over a second, so it is almost “now”.'] },
    sun: { ico: '☀️', name: ['太陽（剛下山）', 'The Sun (just set)'], dist: ['大約 1.5 億公里', 'About 150 million km'], then: ['大約 8 分鐘前。就算太陽突然熄掉，我們也要過 8 分多鐘才會發現！（千萬不要直接看太陽）', 'About 8 minutes ago. If the Sun suddenly went out, we would not know for over 8 minutes! (Never look straight at the Sun.)'] },
    proxima: { ico: '🔴', name: ['比鄰星', 'Proxima Centauri'], dist: ['4.24 光年，離太陽最近的恆星', '4.24 light-years, the nearest star to the Sun'], then: ['這道光出發的時候，你比現在小 4 歲多，可能還是個小寶寶！它很暗，要用望遠鏡才看得到。', 'When this light set off, you were over 4 years younger, maybe still a baby! It is faint, so you need a telescope to see it.'] },
    polaris: { ico: '⭐', name: ['北極星', 'Polaris, the North Star'], dist: ['大約 430 光年（量出來的數字從 320 到 450 都有）', 'About 430 light-years (measurements range from 320 to 450)'], then: ['大約 400 多年前，差不多是克卜勒看到超新星（1604 年）、伽利略把望遠鏡對準天空（1609 年）的年代。', 'Over 400 years ago, around the time Kepler saw his supernova (1604) and Galileo pointed a telescope at the sky (1609).'] },
    andromeda: { ico: '🌌', name: ['仙女座星系', 'Andromeda Galaxy'], dist: ['250 萬光年，眼睛能看到最遠的東西', '2.5 million light-years, the farthest thing your eyes can see'], then: ['那時候世界上還沒有我們這種人（現代人大約 30 萬年前才出現）。恐龍更早，6,600 萬年前就滅絕了。', 'There were no people like us yet (modern humans appeared only about 300,000 years ago). The dinosaurs had died out much earlier, 66 million years ago.'] },
    jades: { ico: '🔭', name: ['韋伯找到的遙遠星系', 'A faraway galaxy found by Webb'], dist: ['光走了大約 135 億年', 'Its light has travelled for about 13.5 billion years'], then: ['那時候太陽和地球都還沒誕生（地球大約 45 億年前才形成），宇宙才 3 億歲左右。只有韋伯用紅外線才看得到它。', 'The Sun and Earth did not exist yet (Earth formed about 4.5 billion years ago), and the universe was only about 300 million years old. Only Webb, using infrared, can see it.'] },
  };
  const EVENT = {
    telescope: { ico: '🔭', name: ['望遠鏡看星星（1609）', 'Telescope (1609)'] },
    humans: { ico: '🧍', name: ['現代人出現', 'Modern humans'] },
    dinos: { ico: '🦖', name: ['恐龍滅絕', 'Dinosaurs die out'] },
    earth: { ico: '🌍', name: ['地球誕生', 'Earth forms'] },
    bigbang: { ico: '💥', name: ['宇宙誕生', 'Universe begins'] },
  };
  const EPS = [
    ['EP.116', '隱形的光芒：用神奇的太空望遠鏡，看見「看不見」的宇宙', 'Invisible light: amazing space telescopes see the “unseeable” universe', 'https://play.kidsci.app/ep/116/'],
    ['EP.119', '穿越光年的對話：從哥白尼到哈伯，揭開宇宙的「時光膠囊」', 'A conversation across light-years: from Copernicus to Hubble, opening the universe’s “time capsules”', 'https://play.kidsci.app/ep/119/'],
    ['EP.120', '宇宙透視眼：從「W」女王到不可見光的彩色秘密', 'Cosmic X-ray eyes: from the “W” queen to the colourful secrets of invisible light', 'https://play.kidsci.app/ep/120/'],
  ];
  function ago(id, long = false) {
    const r = M.readable(M.object(id).seconds);
    if (r.unit === 's') return T(`${r.n} 秒`, `${r.n} seconds`);
    if (r.unit === 'min') { const s = Math.round(r.s / 10) * 10; return T(`${r.n} 分 ${s} 秒`, `${r.n} min ${s} s`); }
    if (r.unit === 'yr') return r.n >= 100 ? T(`大約 ${Math.round(r.n / 10) * 10} 年`, `about ${Math.round(r.n / 10) * 10} years`) : T(`${r.n} 年`, `${r.n} years`);
    if (r.unit === 'wan') return T(`${r.n} 萬年`, `${(r.n / 100).toLocaleString('en-US')} million years`);
    return T(`${r.n} 億年`, `${r.n / 10} billion years`) + (long ? '' : '');
  }


  // ---------- 狀態 ----------
  let records = load('kidsci-starlight-records', []).filter((k) => REC[k]);
  let best = load('kidsci-starlight-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let capsules = load('kidsci-starlight-capsules', []).filter((k) => OBJ[k]);
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => best[i] > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const gm = { lv: 0, s: M.start(0), stage: 'ready', band: 'visible', aim: { x: 0, y: 40 }, keys: { x: 0, y: 0 }, release: false, demo: false, tries: 1, fails: 0, hint: {}, fresh: null, showRec: null, endT: 0, acc: 0, fx: [], swapT: 0, ev: null, evT: 0, comp: 0, tel: null, starsNow: 0 };
  const tm = { step: 'pointers', lip: [], ruler: 0, dragging: false, polaris: false, spin: null, spun: false, w: [], open: null, photon: null, tl: null, note: '', noteT: 0, missP: null, done: false, hint: null, angle: 0, idle: 0 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); gm.fresh = id; save('kidsci-starlight-records', records);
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
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小、換位置
  const VIEW = { glass: { x0: -300, x1: 300, y0: -232, y1: 268 }, time: { x0: -320, x1: 320, y0: -234, y1: 234 } };
  const view = { ...VIEW.glass };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, VIEW[tab]); fit();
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
    el.textContent = text; el.style.left = `${clamp(sx(x), 70, cw - 70)}px`; el.style.top = `${Math.max(64, sy(y))}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  function emoji(ch1, x, y, size) { ctx.fillStyle = '#fff'; ctx.font = `${size}px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch1, x, y); }
  function glow(c, x, y, r, rgb, a = 1) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.45, `rgba(${rgb},${a * 0.45})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
  function spikes(c, x, y, len, rgb, a = 1, n = 6) {
    c.strokeStyle = `rgba(${rgb},${a})`; c.lineCap = 'round';
    for (let i = 0; i < n; i++) { const ang = (i * Math.PI * 2) / n + Math.PI / 2; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); c.stroke(); }
  }

  // ---------- 預先畫好的「照片」：同一片天空，四種光看到的樣子 ----------
  const LX0 = -320, LY0 = -240, LW = 640, LH = 480, LS = 1.5;
  const STARS = (() => { const r = rng(7); return Array.from({ length: 170 }, () => ({ x: LX0 + r() * LW, y: LY0 + r() * LH, s: 0.5 + r() ** 3 * 2.2, tw: r() * 6.28, red: r() })); })();
  function makeLayer(draw) {
    const c = document.createElement('canvas'); c.width = LW * LS; c.height = LH * LS;
    const x = c.getContext('2d'); x.setTransform(LS, 0, 0, LS, -LX0 * LS, -LY0 * LS); draw(x, rng(99)); return c;
  }
  function bg(x, top, bottom) { const g = x.createLinearGradient(0, LY0, 0, LY0 + LH); g.addColorStop(0, top); g.addColorStop(1, bottom); x.fillStyle = g; x.fillRect(LX0, LY0, LW, LH); }
  function starsOn(x, rgbFn, k = 1) { for (const s of STARS) { const c = rgbFn(s); if (!c) continue; x.fillStyle = `rgba(${c},${Math.min(1, 0.35 + s.s * 0.3) * k})`; x.beginPath(); x.arc(s.x, s.y, s.s * 0.8, 0, 7); x.fill(); } }
  const ring = (r, inner, outer, north = 0) => { let a = r() * Math.PI * 2; if (north && r() < north) a = -Math.PI * (0.05 + r() * 0.9); const d = SHELL * (inner + r() * (outer - inner)); return [Math.cos(a) * d, Math.sin(a) * d, a]; };
  const tgt = (list, id) => list.find((t) => t.id === id);
  // 克卜勒超新星殘骸裡，每一種光最亮的地方（畫面上的示意位置，只用來畫合照）
  const KT = [
    { id: 'r1', x: -112, y: 64 }, { id: 'v1', x: -38, y: -122 }, { id: 'v2', x: 66, y: -104 }, { id: 'i1', x: -118, y: -46 },
    { id: 'i2', x: 112, y: 28 }, { id: 'x1', x: 24, y: 128 }, { id: 'x2', x: 18, y: -8 },
  ];
  const SHELL = M.SHELL;
  const LAYERS = {};
  function buildLayers() {
    LAYERS.kepler = {
      visible: makeLayer((x, r) => {
        bg(x, '#04060f', '#070a18'); starsOn(x, () => '255,250,235');
        x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 30; i++) { const [, , a] = ring(r, 0.9, 1, 0.8); const d = SHELL * (0.86 + r() * 0.16); x.strokeStyle = `rgba(255,215,120,${0.18 + r() * 0.3})`; x.lineWidth = 1 + r() * 2.2; x.beginPath(); x.arc(0, 0, d, a, a + 0.08 + r() * 0.3); x.stroke(); }
        for (let i = 0; i < 16; i++) { const [px, py] = ring(r, 0.85, 1.02, 0.85); glow(x, px, py, 8 + r() * 10, '255,210,120', 0.18); }
        for (const id of ['v1', 'v2']) { const t = tgt(KT, id); glow(x, t.x, t.y, 30, '255,220,130', 0.85); glow(x, t.x, t.y, 9, '255,255,235', 1); for (let k = 0; k < 4; k++) { x.strokeStyle = 'rgba(255,230,160,.7)'; x.lineWidth = 1.4; x.beginPath(); x.arc(0, 0, Math.hypot(t.x, t.y) + (k - 1.5) * 5, Math.atan2(t.y, t.x) - 0.2, Math.atan2(t.y, t.x) + 0.2); x.stroke(); } }
      }),
      infrared: makeLayer((x, r) => {
        bg(x, '#0d0405', '#120606'); starsOn(x, (s) => (s.red > 0.3 ? '255,170,140' : null), 0.8);
        x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 26; i++) { const px = (r() - 0.5) * 200, py = (r() - 0.5) * 200; glow(x, px, py, 14 + r() * 20, '160,40,30', 0.12); }
        for (let i = 0; i < 80; i++) { const [px, py] = ring(r, 0.8, 1.06, 0.55); glow(x, px, py, 10 + r() * 16, `255,${90 + Math.floor(r() * 60)},60`, 0.22 + r() * 0.2); }
        for (const id of ['i1', 'i2']) { const t = tgt(KT, id); glow(x, t.x, t.y, 38, '255,100,60', 0.9); glow(x, t.x, t.y, 14, '255,210,170', 0.9); }
      }),
      xray: makeLayer((x, r) => {
        bg(x, '#02040c', '#030716');
        for (let i = 0; i < 7; i++) glow(x, LX0 + r() * LW, LY0 + r() * LH, 4, '140,200,255', 0.8);
        x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 60; i++) { const a = r() * 6.28, d = r() * SHELL * 0.82; glow(x, Math.cos(a) * d, Math.sin(a) * d, 14 + r() * 22, r() < 0.5 ? '70,220,160' : '60,140,255', 0.13 + r() * 0.15); }
        for (let i = 0; i < 110; i++) { const [px, py] = ring(r, 0.9, 1.04); glow(x, px, py, 8 + r() * 12, '90,170,255', 0.3 + r() * 0.2); }
        x.strokeStyle = 'rgba(170,225,255,.55)'; x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, SHELL * 1.02, 0, 7); x.stroke();
        const t1 = tgt(KT, 'x1'), a1 = Math.atan2(t1.y, t1.x); glow(x, t1.x, t1.y, 36, '150,215,255', 0.95); x.strokeStyle = 'rgba(235,248,255,.95)'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, Math.hypot(t1.x, t1.y), a1 - 0.22, a1 + 0.22); x.stroke();
        const t2 = tgt(KT, 'x2'); glow(x, t2.x, t2.y, 36, '110,255,180', 0.9); glow(x, t2.x, t2.y, 12, '230,255,240', 1);
      }),
      radio: makeLayer((x, r) => {
        bg(x, '#07030d', '#0b0416');
        x.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 160; i++) { const a = (i / 160) * Math.PI * 2; glow(x, Math.cos(a) * SHELL * 0.97, Math.sin(a) * SHELL * 0.97, 26, '170,100,255', 0.09 + 0.05 * Math.sin(a * 3)); }
        for (const [px, py] of [[-230, -150], [220, 160], [250, -170]]) { glow(x, px - 9, py, 8, '200,140,255', 0.7); glow(x, px + 9, py, 8, '200,140,255', 0.7); glow(x, px, py, 2.5, '255,255,255', 1); }
        const t = tgt(KT, 'r1'); glow(x, t.x, t.y, 38, '255,110,230', 0.95); glow(x, t.x, t.y, 12, '255,220,250', 1);
        void r;
      }),
    };
  }
  function drawLayer(c, at = { x: 0, y: 0, s: 1 }) { ctx.drawImage(c, at.x + LX0 * at.s, at.y + LY0 * at.s, LW * at.s, LH * at.s); }

  // ---------- 粒子：火焰、煙、彩帶、火花 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'smoke') { p.vx *= 1 - dt * 0.8; p.vy *= 1 - dt * 0.8; p.r += dt * 14; }
      else if (p.kind === 'fire') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 8; }
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vx *= 1 - dt * 2.5; p.vy *= 1 - dt * 2.5; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'smoke') { ctx.fillStyle = `rgba(${p.col || '210,214,226'},${0.45 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'fire') { ctx.fillStyle = a > 0.6 ? `rgba(255,244,190,${a})` : a > 0.3 ? `rgba(255,170,60,${a})` : `rgba(220,70,40,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(${p.col || '255,243,176'},${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd75a', '#ff6a4d', '#5ab8ff', '#c38cff', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 80; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 300); puff(x + rnd(-40, 40), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.8), cols[i % cols.length]); }
  }
  function sparkle(x, y, rgb, n = 18) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3.2), rnd(0.35, 0.8), rgb); } }

  // ---------- 宇宙眼鏡挑戰：畫目標 ----------
  const RGB = { visible: '255,215,90', infrared: '255,106,77', xray: '90,184,255', radio: '195,140,255' };
  /** 戴對眼鏡時看到的樣子（a：亮度 0–1） */
  function targetArt(kind, x, y, r, a = 1, seed = 0) {
    const t = time + seed;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
    if (kind === 'cluster') {
      glow(ctx, x, y, r * 1.3, '150,190,255', 0.35);
      for (let i = 0; i < 9; i++) { const ang = i * 2.4 + seed, d = (i % 3 + 0.4) * r * 0.27; glow(ctx, x + Math.cos(ang) * d, y + Math.sin(ang) * d, 7 + (i % 2) * 4, '220,235,255', 0.9); }
      glow(ctx, x, y, 12, '255,255,255', 1); spikes(ctx, x, y, r * 0.9 * (0.9 + 0.1 * Math.sin(t * 4)), '230,240,255', 0.85, 4);
    } else if (kind === 'nebula') {
      glow(ctx, x - 8, y - 4, r * 1.1, '255,90,150', 0.55); glow(ctx, x + 10, y + 6, r * 0.9, '90,220,210', 0.4); glow(ctx, x + 2, y - 10, r * 0.6, '255,170,210', 0.6);
      glow(ctx, x + 4, y + 2, 6, '255,255,255', 1);
    } else if (kind === 'coldgas') {
      for (let i = 0; i < 7; i++) { const ang = i * 0.9 + t * 0.3, d = r * (0.25 + 0.12 * i); glow(ctx, x + Math.cos(ang) * d, y + Math.sin(ang) * d * 0.7, r * 0.55, '170,110,255', 0.35); }
      ctx.strokeStyle = 'rgba(220,190,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k < 40; k++) { const ang = k * 0.3 + t * 0.5, d = k * 0.9; k ? ctx.lineTo(x + Math.cos(ang) * d, y + Math.sin(ang) * d * 0.7) : ctx.moveTo(x, y); } ctx.stroke();
    } else if (kind === 'pulsar') {
      const ang = t * 5;
      for (const s of [0, Math.PI]) { ctx.fillStyle = 'rgba(210,160,255,.45)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r * 1.5, ang + s - 0.22, ang + s + 0.22); ctx.closePath(); ctx.fill(); }
      const k = (t * 1.6) % 1; ctx.strokeStyle = `rgba(220,190,255,${1 - k})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, 6 + k * r, 0, 7); ctx.stroke();
      glow(ctx, x, y, 14, '235,215,255', 1); glow(ctx, x, y, 4, '255,255,255', 1);
    } else if (kind === 'baby') {
      glow(ctx, x, y, r * 1.4, '255,110,70', 0.55); glow(ctx, x, y, r * 0.6, '255,190,140', 0.8);
      glow(ctx, x, y, 8, '255,252,240', 1); spikes(ctx, x, y, r * 1.05, '255,235,215', 0.9, 6);
    } else if (kind === 'farg' || kind === 'galaxy') {
      const s = kind === 'galaxy' ? 0.8 : 1;
      ctx.translate(x, y); ctx.rotate(seed * 2.1); ctx.scale(1, 0.55);
      glow(ctx, 0, 0, r * 1.1 * s, '255,120,60', 0.6); glow(ctx, 0, 0, r * 0.45 * s, '255,210,150', 0.95);
      ctx.strokeStyle = 'rgba(255,170,110,.7)'; ctx.lineWidth = 3; for (const o of [0, Math.PI]) { ctx.beginPath(); for (let k = 0; k < 18; k++) { const ang = o + k * 0.25, d = 3 + k * 1.15 * s; k ? ctx.lineTo(Math.cos(ang) * d, Math.sin(ang) * d) : ctx.moveTo(Math.cos(ang) * d, Math.sin(ang) * d); } ctx.stroke(); }
    } else if (kind === 'blackhole') {
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.35);
      for (const d of [-1, 1]) { const g = ctx.createLinearGradient(0, 0, 0, d * r * 1.9); g.addColorStop(0, 'rgba(150,215,255,.95)'); g.addColorStop(1, 'rgba(90,160,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(4, 0); ctx.lineTo(9, d * r * 1.9); ctx.lineTo(-9, d * r * 1.9); ctx.fill(); }
      ctx.scale(1, 0.38); glow(ctx, 0, 0, r * 1.2, '90,184,255', 0.8); ctx.strokeStyle = 'rgba(230,248,255,.95)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, r * 0.62, t * 3, t * 3 + 4.6); ctx.stroke();
      ctx.restore(); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x, y, r * 0.24, 0, 7); ctx.fill();
    } else if (kind === 'hotgas' || kind === 'xgas') {
      const pulse = 1 + 0.08 * Math.sin(t * 5);
      glow(ctx, x, y, r * 1.3 * pulse, kind === 'xgas' ? '90,170,255' : '70,220,170', 0.7); glow(ctx, x + 6, y - 4, r * 0.6, '200,240,255', 0.9);
      if (kind === 'xgas') { ctx.strokeStyle = 'rgba(235,248,255,.9)'; ctx.lineWidth = 4; const ang = Math.atan2(y, x); ctx.beginPath(); ctx.arc(0, 0, Math.max(2, Math.hypot(x, y)), ang - 0.25, ang + 0.25); ctx.stroke(); }
    } else if (kind === 'shock') {
      glow(ctx, x, y, r * 1.1, '255,215,120', 0.7); glow(ctx, x, y, 8, '255,255,235', 1);
      const ang = Math.atan2(y, x); for (let k = 0; k < 3; k++) { ctx.strokeStyle = 'rgba(255,230,160,.8)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, 0, Math.max(2, Math.hypot(x, y) + (k - 1) * 6), ang - 0.22, ang + 0.22); ctx.stroke(); }
    } else if (kind === 'dust') {
      for (let i = 0; i < 5; i++) glow(ctx, x + Math.cos(i * 1.3) * r * 0.4, y + Math.sin(i * 1.3) * r * 0.4, r * 0.7, '255,110,60', 0.4);
      glow(ctx, x, y, r * 0.5, '255,200,160', 0.9);
    } else if (kind === 'fast') {
      glow(ctx, x, y, r * 1.2, '255,110,230', 0.75); glow(ctx, x, y, 9, '255,225,250', 1);
      for (let i = 0; i < 4; i++) { const ang = t * 6 + i * 1.57; glow(ctx, x + Math.cos(ang) * r * 0.7, y + Math.sin(ang) * r * 0.7, 4, '255,240,255', 1); }
    }
    ctx.restore();
  }
  /** 戴錯眼鏡時：大部分什麼都看不到，只有一個淡淡的「？」；星星寶寶在可見光裡看起來是一團黑黑的塵埃。 */
  function targetHidden(t, bandId) {
    const k = KIND_TEXT[t.kind];
    if (t.kind === 'baby' && bandId === 'visible') {
      ctx.fillStyle = '#2b1c16'; ctx.beginPath(); for (let i = 0; i <= 12; i++) { const ang = (i / 12) * 6.28, d = 34 + 7 * Math.sin(i * 2.3); i ? ctx.lineTo(t.x + Math.cos(ang) * d, t.y + Math.sin(ang) * d * 0.85) : ctx.moveTo(t.x + d, t.y); } ctx.fill();
      ctx.strokeStyle = 'rgba(255,190,130,.45)'; ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.globalAlpha = 0.35 + 0.25 * Math.sin(time * 4 + t.id);
    ctx.fillStyle = '#e8f0ff'; ctx.font = "800 22px system-ui, -apple-system, sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', t.x, t.y);
    ctx.globalAlpha = 1; void k;
  }

  // ---------- 宇宙眼鏡挑戰：背景 ----------
  const SKY = { visible: ['#040917', '#0d1a3c'], infrared: ['#120405', '#2a0c0a'], xray: ['#010309', '#041029'], radio: ['#090313', '#1b0b30'] };
  const lvNow = () => M.level(gm.lv);
  const launchPhase = () => gm.s.where === 'launch' && gm.s.phase === 'launch';
  const spaceNow = () => M.inSpace(gm.s);
  function skyBg(bandId) {
    screen();
    const [a, b] = SKY[bandId], g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, a); g.addColorStop(1, b);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    for (const s of STARS) {
      let col = '255,255,255', k = 0.35 + 0.3 * Math.sin(time * 2 + s.tw);
      if (bandId === 'infrared') { col = s.red > 0.4 ? '255,170,130' : '255,210,190'; k *= 1.1; }
      else if (bandId === 'xray') { if (s.red < 0.85) continue; col = '150,210,255'; }
      else if (bandId === 'radio') { if (s.red > 0.2) continue; col = '210,170,255'; }
      ctx.fillStyle = `rgba(${col},${Math.min(1, k)})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.s * 0.75, 0, 7); ctx.fill();
    }
  }
  function drawGroundScape() {
    const g = ctx.createLinearGradient(0, 100, 0, 240); g.addColorStop(0, 'rgba(70,110,190,0)'); g.addColorStop(1, 'rgba(70,110,190,.5)'); ctx.fillStyle = g; ctx.fillRect(-500, 100, 1000, 140);
    ctx.fillStyle = '#0d1526'; ctx.beginPath(); ctx.moveTo(-500, 400); for (let x = -500; x <= 500; x += 20) ctx.lineTo(x, 176 - 16 * Math.sin(x * 0.012) - 9 * Math.sin(x * 0.037 + 1)); ctx.lineTo(500, 400); ctx.fill();
    ctx.fillStyle = '#c9d2e0'; ctx.beginPath(); ctx.arc(-232, 178, 22, Math.PI, 0); ctx.fill(); ctx.fillRect(-254, 178, 44, 16);
    ctx.fillStyle = '#26324a'; ctx.fillRect(-236, 156, 8, 22);
    ctx.strokeStyle = '#c9d2e0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(236, 196); ctx.lineTo(236, 172); ctx.stroke();
    ctx.fillStyle = '#dfe6ef'; ctx.beginPath(); ctx.ellipse(236, 166, 22, 9, -0.5, 0, Math.PI); ctx.fill();
  }
  function drawCloudsAt(list, bandId) {
    for (const k of list) for (const [dx, dy, s] of [[0, 0, 1], [-0.5, 0.15, 0.7], [0.5, 0.1, 0.75], [0.15, -0.35, 0.6]]) {
      if (bandId === 'visible') { ctx.fillStyle = 'rgba(125,136,164,.9)'; ctx.beginPath(); ctx.ellipse(k.x + dx * k.w, k.y + dy * k.h, k.w * 0.55 * s, k.h * 0.6 * s, 0, 0, 7); ctx.fill(); }
      else { ctx.strokeStyle = 'rgba(200,210,240,.18)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.ellipse(k.x + dx * k.w, k.y + dy * k.h, k.w * 0.55 * s, k.h * 0.6 * s, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    }
  }
  const DEEP = (() => { const r = rng(55); return Array.from({ length: 70 }, () => ({ x: -290 + r() * 580, y: -210 + r() * 380, s: 2 + r() * 6, a: r() * 3, red: r() })); })();
  function drawDeepField(bandId) {
    const ir = bandId === 'infrared' ? 1 : bandId === 'visible' ? 0.18 : 0;
    if (!ir) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [x, y, s] of [[0, 0, 26], [-26, 14, 14], [22, -18, 12], [8, 30, 10], [-14, -26, 9]]) glow(ctx, x, y, s * 1.8, '255,235,190', 0.8 * ir);
    if (ir > 0.5) { // 重力透鏡拉出來的弧
      for (const [r0, a0, len] of [[86, -0.6, 0.7], [104, 2.2, 0.6], [72, 3.6, 0.5], [118, 0.9, 0.45]]) { ctx.strokeStyle = 'rgba(255,170,110,.65)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r0, a0, a0 + len); ctx.stroke(); }
      for (const g of DEEP) { ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.a); ctx.scale(1, 0.5); glow(ctx, 0, 0, g.s * 1.6, g.red > 0.5 ? '255,140,90' : '255,220,180', 0.5); ctx.restore(); }
      for (const [x, y] of [[-180, -120], [170, 60], [-90, 130]]) { glow(ctx, x, y, 7, '255,255,240', 1); spikes(ctx, x, y, 22, '255,250,230', 0.8, 8); }
    }
    ctx.restore();
  }
  function backdrop(bandId) {
    const lv = lvNow(), space = spaceNow();
    skyBg(bandId);
    if (lv.id === 'kepler') { ctx.globalAlpha = 0.55; drawLayer(LAYERS.kepler[bandId]); ctx.globalAlpha = 1; }
    if (lv.id === 'webb') drawDeepField(bandId);
    if (!space) {
      if (lv.where === 'ground') drawCloudsAt(M.cloudsAt(lv, Math.max(0, gm.s.t)), bandId);
      drawGroundScape();
    }
  }
  /** 地面上戴 X 射線或紅外線：整片畫面被擋住 */
  function blockedOverlay(bandId) {
    if (spaceNow() || M.clear(bandId, false)) return;
    screen();
    if (bandId === 'xray') {
      ctx.fillStyle = 'rgba(40,50,70,.82)'; ctx.fillRect(0, 0, cw, ch);
      for (let i = 0; i < 260; i++) { ctx.fillStyle = `rgba(200,215,240,${rnd(0.05, 0.22)})`; ctx.fillRect(rnd(cw), rnd(ch), 3, 3); }
    } else { ctx.fillStyle = 'rgba(90,30,24,.68)'; ctx.fillRect(0, 0, cw, ch); for (let i = 0; i < 30; i++) { ctx.fillStyle = `rgba(255,150,120,${rnd(0.03, 0.08)})`; ctx.beginPath(); ctx.arc(rnd(cw), rnd(ch), rnd(20, 60), 0, 7); ctx.fill(); } }
    world();
    emoji(bandId === 'xray' ? '🚫' : '💧', 0, -40, 54);
    label(bandId === 'xray' ? T('X 射線被大氣層擋住了！', 'The air blocks X-rays!') : T('大部分紅外線被水氣吸掉了', 'Water vapour soaks up most infrared'), 0, 12, { size: 17, color: '#fff3d6' });
    label(T('地面上只看得到 👁️ 可見光和 📻 無線電波', 'From the ground: only 👁️ visible and 📻 radio'), 0, 40, { size: 13.5, color: '#cfe3f1' });
  }

  // ---------- 宇宙眼鏡挑戰：發射 ----------
  const LY = (h) => 140 - h * 1.56;
  function drawRocket(x, y, burn, withScope = true) {
    ctx.save(); ctx.translate(x, y);
    if (burn) { const len = 46 + rnd(24), g = ctx.createLinearGradient(0, 36, 0, 36 + len); g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(0.3, 'rgba(255,210,110,.95)'); g.addColorStop(1, 'rgba(230,70,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-10, 36); ctx.quadraticCurveTo(-12, 36 + len * 0.5, 0, 36 + len); ctx.quadraticCurveTo(12, 36 + len * 0.5, 10, 36); ctx.fill(); }
    ctx.fillStyle = '#eef2f8'; ctx.fillRect(-12, -6, 24, 42);
    ctx.fillStyle = '#e24b3b'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 12, 18); ctx.lineTo(d * 23, 38); ctx.lineTo(d * 12, 36); ctx.fill(); }
    ctx.fillStyle = '#c9d0dc'; ctx.fillRect(-12, 8, 24, 3);
    if (withScope) { ctx.fillStyle = '#dfe5ee'; ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(-12, -28); ctx.quadraticCurveTo(-10, -46, 0, -52); ctx.quadraticCurveTo(10, -46, 12, -28); ctx.lineTo(12, -6); ctx.fill(); ctx.fillStyle = '#5ab8ff'; ctx.beginPath(); ctx.arc(0, -26, 5, 0, 7); ctx.fill(); }
    else { ctx.fillStyle = '#8a93a3'; ctx.fillRect(-12, -9, 24, 4); }
    ctx.restore();
  }
  function drawScope(x, y, unfold = 1, tilt = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
    const w = 22 * unfold;
    ctx.fillStyle = '#4a6da8'; ctx.fillRect(-20 - w, -9, w, 18); ctx.fillRect(20, -9, w, 18);
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1; for (const x0 of [-20 - w, 20]) for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x0 + (k * w) / 4, -9); ctx.lineTo(x0 + (k * w) / 4, 9); ctx.stroke(); }
    ctx.fillStyle = '#d6dce6'; ctx.beginPath(); ctx.roundRect(-20, -12, 40, 24, 6); ctx.fill(); ctx.fillStyle = '#26324a'; ctx.beginPath(); ctx.ellipse(-20, 0, 4, 11, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawLaunch() {
    const s = gm.s, LA = M.LAUNCH, h = M.altitude(s.lt);
    screen(); const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#02040c'); g.addColorStop(0.45, '#0c1636'); g.addColorStop(1, '#3f78c8'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    for (const st of STARS) { if (st.y > LY(LA.air)) continue; ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.3 * Math.sin(time * 2 + st.tw)})`; ctx.beginPath(); ctx.arc(st.x, st.y, st.s * 0.7, 0, 7); ctx.fill(); }
    // 大氣層：像一條厚棉被
    const ga = ctx.createLinearGradient(0, LY(0), 0, LY(LA.lo)); ga.addColorStop(0, 'rgba(120,180,255,.42)'); ga.addColorStop(0.85, 'rgba(120,180,255,.18)'); ga.addColorStop(1, 'rgba(120,180,255,0)');
    ctx.fillStyle = ga; ctx.fillRect(-500, LY(LA.lo), 1000, LY(0) - LY(LA.lo) + 100);
    ctx.setLineDash([6, 7]); ctx.strokeStyle = 'rgba(170,210,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-500, LY(LA.air)); ctx.lineTo(500, LY(LA.air)); ctx.stroke(); ctx.setLineDash([]);
    if (gm.stage !== 'fail' && !(gm.stage === 'play' && s.lt > 0)) label(T('🌍 大氣層（擋住 X 射線）', '🌍 The air (blocks X-rays)'), 150, LY(LA.air) + 18, { size: 13, color: '#cfe3f1' });
    // 綠色的軌道
    const inZone = h >= LA.lo && h <= LA.hi && s.lt > 0;
    ctx.fillStyle = inZone ? 'rgba(90,230,140,.28)' : 'rgba(90,230,140,.12)'; ctx.fillRect(-500, LY(LA.hi), 1000, LY(LA.lo) - LY(LA.hi));
    ctx.setLineDash([9, 6]); ctx.strokeStyle = inZone ? '#6dff9c' : 'rgba(140,240,170,.8)'; ctx.lineWidth = inZone ? 3.5 : 2.2; for (const v of [LA.lo, LA.hi]) { ctx.beginPath(); ctx.moveTo(-500, LY(v)); ctx.lineTo(500, LY(v)); ctx.stroke(); } ctx.setLineDash([]);
    if (gm.stage !== 'fail') label(T('🛰️ 軌道：在這裡放出望遠鏡', '🛰️ Orbit: release the telescope here'), 150, (LY(LA.lo) + LY(LA.hi)) / 2, { size: 13.5, color: inZone ? '#b9ffd0' : '#9fe3b4' });
    // 地面和發射台
    ctx.fillStyle = '#0d1526'; ctx.fillRect(-500, 190, 1000, 200);
    ctx.fillStyle = '#2b3242'; ctx.fillRect(-40, 184, 80, 8); ctx.fillStyle = '#3a4152'; ctx.fillRect(30, 90, 10, 96);
    for (let y = 94; y < 182; y += 14) { ctx.strokeStyle = '#596173'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(40, y + 14); ctx.stroke(); }
    const tel = gm.tel, ry = LY(h);   // 火箭的中間在高度 h
    const flying = (s.lt > 0 && gm.stage === 'play') || (tel && tel.mode !== 'ok');
    drawRocket(0, ry + 8, flying, !tel || tel.mode === 'late');
    if (tel && tel.mode !== 'late') drawScope(tel.x, tel.y, tel.unfold, tel.tilt);
    drawParts();
    if (s.lt <= 0 && gm.stage === 'play') { const n = Math.ceil(-s.lt / (LA.count / 3)); label(String(Math.max(1, n)), 0, -80, { size: 64, color: '#fff3d6' }); }
    if (gm.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🚀 開始倒數」', 'Press “🚀 Countdown”'), 0, -80, { size: 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (gm.stage === 'play' && s.lt > 0 && !tel && (inZone || h < LA.lo)) label(inZone ? T('就是現在！點一下！', 'Now! Tap!') : T('還在大氣層裡……', 'Still inside the air…'), 110, ry - 40, { size: 16, color: inZone ? '#7dffa6' : '#ffd9a8' });
    // 高度表
    screen();
    const bx = 14, by = 60, bh = clamp(ch * 0.42, 110, 230), f = clamp(h / LA.top, 0, 1);
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(bx - 6, by - 26, 50, bh + 46, 12); ctx.fill();
    ctx.fillStyle = '#0b1626'; ctx.fillRect(bx + 6, by, 20, bh);
    ctx.fillStyle = 'rgba(120,180,255,.4)'; ctx.fillRect(bx + 6, by + bh - (LA.air / LA.top) * bh, 20, (LA.air / LA.top) * bh);
    ctx.fillStyle = 'rgba(90,230,140,.55)'; ctx.fillRect(bx + 6, by + bh - (LA.hi / LA.top) * bh, 20, ((LA.hi - LA.lo) / LA.top) * bh);
    ctx.fillStyle = '#fff3b0'; ctx.fillRect(bx + 2, by + bh - f * bh - 2, 28, 4);
    ctx.font = "800 12px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'center'; ctx.fillStyle = '#c6d3e0'; ctx.fillText(T('高度', 'Height'), bx + 16, by - 12);
    world();
    label(levelTitle('launch'), 0, wy(20), { size: 15 });
    if (gm.stage === 'fail') { const k = clamp(gm.endT * 3, 0, 1); label(gm.s.reason === 'launchAir' ? T('💥 太早放了！', '💥 Too early!') : T('👋 飛過頭了！', '👋 Too late!'), 0, -150, { size: 30 * (0.6 + 0.4 * k), color: '#ffd0c8' }); label(T('看隊長說的原因，再試一次！', 'Read why, then try again!'), 0, -116, { size: 14, color: '#cfe3f1' }); }
    if (gm.demo) label(T('👀 隊長示範中', '👀 Captain’s demo'), 0, wy(40), { size: 12.5, color: '#ffd9a8' });
  }

  // ---------- 宇宙眼鏡挑戰：瞄準框、狀態列、照片 ----------
  const RET = 40;
  /** 關卡標題：畫面窄的時候只寫「第 N 關」，才不會壓到左上角的愛心 */
  function levelTitle(id) {
    const t = LEVEL_TEXT[id];
    return cw < 560 ? `${t.ico} ${T(`第 ${gm.lv + 1} 關`, `Level ${gm.lv + 1}`)}` : `${t.ico} ${T(`第 ${gm.lv + 1} 關：`, `Level ${gm.lv + 1}: `)}${L(t.name)}`;
  }
  function drawTargets() {
    const s = gm.s, lv = lvNow(), space = spaceNow(), hint = gm.hint[gm.lv] || gm.demo;
    if (gm.stage === 'win' || gm.stage === 'fail') return;
    for (const t of s.targets) {
      if (t.state !== 'live') continue;
      const need = M.kind(t.kind).band, r = M.kind(t.kind).r, left = clamp(1 - (s.t - t.t0) / t.life, 0, 1);
      const pop = clamp((s.t - t.t0) / 0.25, 0, 1), sc = reduce ? 1 : ease(pop);
      const cloud = space ? 0 : M.cloudCover(lv, s.t, t.x, t.y);
      const v = M.see(t.kind, gm.band, space, cloud);
      if (v === 'ok') targetArt(t.kind, t.x, t.y, r * sc, 1, t.id * 1.7);
      else if (v === 'cloud') { targetArt(t.kind, t.x, t.y, r * sc, 0.15, t.id * 1.7); }
      else if (!(v === 'air')) targetHidden(t, gm.band);
      // 倒數的圈圈
      const ringC = hint ? BAND[need].color : '#e8f0ff';
      ctx.strokeStyle = ringC; ctx.globalAlpha = 0.55; ctx.lineWidth = 2; ctx.setLineDash([5, 6]); ctx.lineDashOffset = -time * 14;
      ctx.beginPath(); ctx.arc(t.x, t.y, (r + 12) * sc, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0; ctx.globalAlpha = 1;
      ctx.strokeStyle = left > 0.5 ? '#7dffa6' : left > 0.25 ? '#ffd75a' : '#ff6b5a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(t.x, t.y, (r + 12) * sc, -Math.PI / 2, -Math.PI / 2 + left * Math.PI * 2); ctx.stroke();
      if (left < 0.25 && !reduce) { const k = (time * 3) % 1; ctx.strokeStyle = `rgba(255,107,90,${1 - k})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(t.x, t.y, (r + 12) * sc + k * 14, 0, 7); ctx.stroke(); }
      const kt = KIND_TEXT[t.kind];
      label(`${kt.ico} ${L(kt.name)}${hint ? ` → ${BAND[need].ico}` : ''}`, t.x, t.y - r - 26, { size: 13, color: hint ? BAND[need].color : '#ffffff' });
    }
  }
  function drawReticle() {
    const s = gm.s, x = gm.demo ? s.x : gm.aim.x, y = gm.demo ? s.y : gm.aim.y, b = BAND[gm.band];
    const t = s.aim !== null && s.aim !== undefined ? s.targets.find((q) => q.id === s.aim && q.state === 'live') : null;
    ctx.strokeStyle = b.color; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, RET, 0, 7); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(x + dx * (RET - 12), y + dy * (RET - 12)); ctx.lineTo(x + dx * (RET + 10), y + dy * (RET + 10)); } ctx.stroke();
    ctx.lineWidth = 3.5; const c = RET + 16; for (const [sx2, sy2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ctx.beginPath(); ctx.moveTo(x + sx2 * c, y + sy2 * (c - 10)); ctx.lineTo(x + sx2 * c, y + sy2 * c); ctx.lineTo(x + sx2 * (c - 10), y + sy2 * c); ctx.stroke(); }
    if (t && t.dwell > 0) { ctx.strokeStyle = '#7dffa6'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, RET - 6, -Math.PI / 2, -Math.PI / 2 + (t.dwell / M.EXPOSE) * Math.PI * 2); ctx.stroke(); label(T('🔒 對準了！', '🔒 Locked on!'), x, y + RET + 22, { size: 13, color: '#7dffa6' }); }
    else if (!(t && t.bad > 0)) label(`${b.ico} ${L(b.name)}`, x, y + RET + 22, { size: 12.5, color: b.color });
    if (t && t.bad > 0) { ctx.strokeStyle = '#ff6b5a'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, RET - 6, -Math.PI / 2, -Math.PI / 2 + (t.bad / M.BAD) * Math.PI * 2); ctx.stroke(); emoji('❓', x, y, 26); label(T('看不到！換眼鏡！', 'Cannot see it! Swap!'), x, y + RET + 22, { size: 13.5, color: '#ffb4a8' }); }
  }
  function drawPhoto(f) {
    // 拍立得：好照片飛到左上角，黑照片抖一抖掉下去
    const k = f.t, W = 64, H = 74;
    let x = f.x, y = f.y, s = 1, rot = f.ok ? -0.08 : 0.1, a = 1;
    if (k < 0.22) s = ease(k / 0.22);
    else if (f.ok && k > 0.7) { const q = ease(clamp((k - 0.7) / 0.5, 0, 1)), tx = wx(70), ty = wy(40); x = mix(f.x, tx, q); y = mix(f.y, ty, q); s = mix(1, 0.25, q); a = 1 - q * 0.5; }
    else if (!f.ok && k > 0.9) { const q = (k - 0.9) / 0.6; y = f.y + q * q * 300; rot += q * 1.5; a = clamp(1 - q, 0, 1); }
    if (!f.ok && k > 0.22 && k < 0.9 && !reduce) x += Math.sin(k * 60) * 3;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(-W / 2 + 4, -H / 2 + 5, W, H);
    ctx.fillStyle = '#fbf7ee'; ctx.fillRect(-W / 2, -H / 2, W, H);
    ctx.fillStyle = f.ok ? SKY[f.band][0] : '#06070a'; ctx.fillRect(-W / 2 + 5, -H / 2 + 5, W - 10, W - 10);
    if (f.ok) { ctx.save(); ctx.beginPath(); ctx.rect(-W / 2 + 5, -H / 2 + 5, W - 10, W - 10); ctx.clip(); targetArt(f.kind, 0, -H / 2 + 5 + (W - 10) / 2, 20, 1, f.seed); ctx.restore(); }
    else { ctx.fillStyle = '#5b6170'; ctx.font = "800 26px system-ui, sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, -H / 2 + 5 + (W - 10) / 2); }
    ctx.fillStyle = f.ok ? '#2f7d4a' : '#b2401c'; ctx.font = "800 9px system-ui, sans-serif"; ctx.textAlign = 'center'; ctx.fillText(f.ok ? '✓' : '✗', 0, H / 2 - 6);
    ctx.restore();
  }
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function hud(title = true) {
    const s = gm.s, lv = lvNow();
    screen();
    const hearts = Array.from({ length: s.hearts0 }, (_, i) => (i < s.hearts ? '❤️' : '🖤')).join('');
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(8, 8, 132, 58, 12); ctx.fill();
    ctx.font = "18px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif"; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(hearts, 16, 24);
    ctx.font = "800 17px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = s.photos >= lv.goal ? '#7dffa6' : '#fff3d6'; ctx.fillText(`📷 ${s.photos} / ${lv.goal}`, 16, 50);
    world();
    if (!title) return;
    label(levelTitle(lv.id), 0, wy(20), { size: 15 });
    if (gm.demo) label(T('👀 隊長示範中', '👀 Captain’s demo'), 0, wy(40), { size: 12.5, color: '#ffd9a8' });
    else label(T(`第 ${gm.tries} 次挑戰`, `Try ${gm.tries}`), 0, wy(40), { size: 12.5, color: '#ffd9a8' });
  }
  function drawComposite() {
    // 過第 3 關：三台望遠鏡的照片飛過來疊成合照
    const R = 170, from = { visible: [-250, -150], infrared: [250, -150], xray: [0, 210] };
    M.COMPOSITE.forEach((id, i) => {
      const k = ease(clamp(gm.comp * 1.6 - i * 0.3, 0, 1)), [fx, fy] = from[id], s = mix(0.35, 1, k), cx = mix(fx, 0, k), cy = mix(fy, 0, k);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4 + 0.6 * k; ctx.beginPath(); ctx.arc(cx, cy, R * s, 0, 7); ctx.clip();
      drawLayer(LAYERS.kepler[id], { x: cx, y: cy, s }); ctx.restore();
    });
    M.COMPOSITE.forEach((id, i) => label(`${BAND[id].ico} ${L(BAND[id].scope).replace('太空望遠鏡', '').replace(' Space Telescope', '').replace(' X 射線天文台', '').replace(' X-ray Observatory', '')}`, -180 + i * 180, 196, { size: 12.5, color: BAND[id].color }));
    if (gm.comp >= 1) label(T('哈伯＋史匹哲＋錢卓拉＝完整的合照！', 'Hubble + Spitzer + Chandra = the whole picture!'), 0, -205, { size: 15, color: '#fff3b0' });
  }
  function drawGlass() {
    const s = gm.s, lv = lvNow();
    if (launchPhase() || (gm.stage === 'fail' && /^launch/.test(s.reason || ''))) { drawLaunch(); return; }
    if (gm.stage === 'win' && lv.id === 'kepler' && !gm.demo) {
      screen(); ctx.fillStyle = '#03050d'; ctx.fillRect(0, 0, cw, ch); world();
      for (const st of STARS) { ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.2 * Math.sin(time * 2 + st.tw)})`; ctx.beginPath(); ctx.arc(st.x, st.y, st.s * 0.6, 0, 7); ctx.fill(); }
      drawComposite(); drawParts(); hud(false); return;
    }
    const showBand = gm.stage === 'win' && lv.id === 'webb' ? 'infrared' : gm.band;
    backdrop(showBand);
    if (s.t < 0 && gm.stage === 'play') {   // 剛到太空：望遠鏡打開太陽能板
      const k = clamp(1 + s.t / 1.8, 0, 1);
      drawScope(0, 20, ease(k), 0);
      label(T('🛰️ 到太空了！四副眼鏡都看得清楚', '🛰️ In space! All four pairs of glasses work'), 0, -70, { size: narrow ? 14 : 17, color: '#fff3d6' });
    }
    drawTargets();
    if (gm.stage === 'win' || gm.stage === 'fail') {
      for (const t of s.targets) if (t.state === 'got') { targetArt(t.kind, t.x, t.y, M.kind(t.kind).r, 0.9, t.id * 1.7); label('✓', t.x + 22, t.y + 20, { size: 15, color: '#7dffa6' }); }
    }
    if (gm.stage === 'play' && s.t >= 0) drawReticle();
    blockedOverlay(gm.band);
    for (const f of gm.fx) drawPhoto(f);
    drawParts();
    if (gm.swapT > 0) { screen(); ctx.fillStyle = `rgba(${RGB[gm.band]},${0.28 * gm.swapT})`; ctx.fillRect(0, 0, cw, ch); world(); }
    if (gm.flash > 0) { screen(); ctx.fillStyle = `rgba(255,255,255,${0.55 * gm.flash})`; ctx.fillRect(0, 0, cw, ch); world(); }
    hud();
    if (gm.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🔭 開始觀測」', 'Press “🔭 Start”'), 0, -60, { size: narrow ? 16 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); label(T('先換換看四副眼鏡！', 'Try on the four pairs of glasses first!'), 0, narrow ? wy(sy(-60) + 22) : -34, { size: narrow ? 12.5 : 13.5, color: '#cfe3f1' }); }
    if (gm.stage === 'fail') { const k = clamp(gm.endT * 3, 0, 1); label(T('💔 機會用完了！', '💔 Out of chances!'), 0, -40, { size: 30 * (0.6 + 0.4 * k), color: '#ffd0c8' }); label(T('看隊長說的原因，再試一次！', 'Read why, then try again!'), 0, narrow ? wy(sy(-40) + 26) : -6, { size: narrow ? 13 : 14, color: '#cfe3f1' }); }
    if (gm.stage === 'win' && !gm.demo) { label(starStr(gm.starsNow), 0, -40, { size: 38, color: '#ffd75a' }); }
    if (gm.stage === 'win' && lv.id === 'webb') label(T('2022 年 7 月 11 日・韋伯的第一張深空照片', '11 July 2022 · Webb’s first deep field'), 0, 150, { size: 15, color: '#fff3b0' });
  }

  // ---------- 宇宙眼鏡挑戰：動作 ----------
  function resetLevel() {
    Object.assign(gm, { s: M.start(gm.lv), stage: 'ready', demo: false, auto: false, endT: 0, acc: 0, fx: [], ev: null, evT: 0, comp: 0, tel: null, release: false, flash: 0, starsNow: 0 });
    gm.aim = { x: 0, y: 40 }; gm.keys = { x: 0, y: 0 }; parts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || gm.stage === 'play' || !M.LEVELS[i]) return;
    ac(); gm.lv = i; gm.tries = 1; gm.showRec = null; resetLevel(); pop(560, 0.1); renderPanel();
  }
  function startLevel(demo = false) {
    if (gm.stage === 'play') return;
    ac(); if (gm.stage !== 'ready') resetLevel();
    gm.demo = !!demo; gm.stage = 'play'; gm.showRec = null; gm.fresh = null;
    gm.s = { ...gm.s, x: gm.aim.x, y: gm.aim.y, band: gm.band };
    tone('sine', 300, 700, 0.35, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (gm.stage === 'play') return; gm.tries++; resetLevel(); startLevel(); }
  function demo() { if (gm.stage === 'play') return; resetLevel(); startLevel(true); }
  function setBand(id) {
    if (!BAND[id] || gm.band === id || gm.demo && gm.stage === 'play') return;
    ac(); gm.band = id; gm.swapT = reduce ? 0 : 1;
    burst('bandpass', 600, 2600, 0.18, 0.12, 0, 2); pop({ visible: 660, infrared: 440, xray: 990, radio: 330 }[id], 0.08);
    if (!spaceNow() && !M.clear(id, false) && !launchPhase()) { tone('square', 180, 120, 0.25, 0.07); if (!reduce) shake = 0.12; }
    renderBar(); updateTalk();
  }
  function releaseScope() { if (gm.stage === 'play' && launchPhase() && !gm.demo) { ac(); gm.release = true; } }
  function moveAim(x, y) { gm.aim.x = clamp(x, -290, 290); gm.aim.y = clamp(y, -220, 200); }
  function finish(result) {
    const lv = lvNow(); gm.stage = result; gm.endT = 0; stopRoar(); gm.fresh = null;
    if (result === 'win') {
      gm.starsNow = M.stars(gm.s);
      confetti(0, -40); ding(); setTimeout(() => ding(), 260); setTimeout(() => pop(1560, 0.08), 520);
      floatText(T('過關！', 'Level clear!'), 0, -120);
      if (!gm.demo) {
        if ((best[gm.lv] || 0) < gm.starsNow) { best[gm.lv] = gm.starsNow; save('kidsci-starlight-stars', best); }
        unlock({ ground: 'sn1604', launch: 'hubble', kepler: 'chandra', webb: 'webb' }[lv.id]);
      }
      if (lv.id === 'kepler' && !gm.demo) { gm.comp = 0; burst('bandpass', 400, 2400, 0.8, 0.25, 0.2, 2); }
    } else {
      gm.fails++; if (!gm.demo) { gm.hint[gm.lv] = true; unlock('glasses'); }
      boom(0.35); if (!reduce) shake = 0.4;
    }
    renderPanel();
  }
  function onEvent(e) {
    const s = gm.s;
    const t = e.id !== undefined ? s.targets.find((q) => q.id === e.id) : null;
    if (e.type === 'spawn') { tone('sine', 880, 1320, 0.12, 0.05); }
    else if (e.type === 'snap') {
      gm.flash = reduce ? 0.4 : 1; gm.ev = e; gm.evT = 3;
      burst('highpass', 4000, 2000, 0.07, 0.25); tone('square', 1400, 900, 0.05, 0.06, 0.06); ding();
      gm.fx.push({ t: 0, x: t.x, y: t.y, kind: t.kind, band: gm.band, ok: true, seed: t.id * 1.7 });
      sparkle(t.x, t.y, RGB[M.kind(t.kind).band]);
      floatText('📸', t.x, t.y - 30);
    } else if (e.type === 'wrong') {
      gm.ev = e; gm.evT = 3.2; if (!reduce) shake = 0.3;
      tone('sawtooth', 220, 90, 0.4, 0.09); burst('lowpass', 500, 80, 0.3, 0.2);
      gm.fx.push({ t: 0, x: t.x + 30, y: t.y - 10, kind: t.kind, band: gm.band, ok: false, seed: 0 });
      floatText('💔', -230, -190);
      try { if (!reduce && navigator.vibrate) navigator.vibrate(90); } catch { /* 沒關係 */ }
    } else if (e.type === 'escape') {
      gm.ev = e; gm.evT = 2.6; tone('sine', 700, 200, 0.5, 0.08);
      for (let i = 0; i < 14; i++) puff(t.x, t.y, rnd(-80, 80), rnd(-120, -30), 'spark', rnd(1.5, 3), rnd(0.4, 0.9), '200,210,240');
      floatText(T('👋 溜走了', '👋 Gone'), t.x, t.y - 20);
    } else if (e.type === 'release') {
      const y = LY(e.h) - 30;
      if (e.ok) { parts.length = 0; gm.tel = { x: 0, y, unfold: 0, tilt: 0, mode: 'ok' }; ding(); tone('sine', 600, 1200, 0.4, 0.08); floatText(T('放出去了！', 'Released!'), 0, y - 30); stopRoar(); }
      else if (s.reason === 'launchAir') { gm.tel = { x: 0, y, unfold: 0, tilt: 0, mode: 'air', vy: -30 }; tone('sine', 900, 120, 1.4, 0.1); }
      else { gm.tel = { x: 0, y, unfold: 0, tilt: 0, mode: 'late' }; tone('sine', 500, 1400, 0.8, 0.08); floatText(T('掰掰～', 'Bye-bye~'), 0, -150); }
    } else if (e.type === 'win') finish('win');
    else if (e.type === 'fail') finish('fail');
  }
  const DT = 1 / 120;
  function stepGlass(dt) {
    stepParts(dt);
    gm.swapT = Math.max(0, gm.swapT - dt * 3); gm.flash = Math.max(0, gm.flash - dt * 4); gm.evT = Math.max(0, gm.evT - dt);
    for (const f of gm.fx) f.t += dt; gm.fx = gm.fx.filter((f) => f.t < 1.6);
    if (gm.keys.x || gm.keys.y) moveAim(gm.aim.x + gm.keys.x * 330 * dt, gm.aim.y + gm.keys.y * 330 * dt);
    if (gm.stage === 'play') {
      gm.acc += dt;
      while (gm.acc >= DT && gm.stage === 'play') {
        gm.acc -= DT;
        const inp = gm.demo || gm.auto ? M.autopilot(gm.s, DT) : { x: gm.aim.x, y: gm.aim.y, band: gm.band, release: gm.release };
        gm.release = false;
        gm.s = M.step(gm.s, inp, DT);
        if ((gm.demo || gm.auto) && gm.s.band !== gm.band) { gm.band = gm.s.band; gm.swapT = reduce ? 0 : 1; burst('bandpass', 600, 2600, 0.18, 0.1, 0, 2); renderBar(); }
        for (const e of gm.s.events) onEvent(e);
      }
      if (gm.demo || gm.auto) { gm.aim.x = gm.s.x; gm.aim.y = gm.s.y; }
      if (launchPhase() && gm.s.lt > 0 && !gm.tel) {
        setRoar(0.5, 200);
        const h = M.altitude(gm.s.lt), y = LY(h);
        if (Math.random() < dt * 40) puff(rnd(-8, 8), y + 70, rnd(-30, 30), rnd(60, 120), 'smoke', rnd(6, 12), rnd(0.8, 1.6));
        if (Math.random() < dt * 50) puff(rnd(-5, 5), y + 60, rnd(-20, 20), rnd(80, 140), 'fire', rnd(3, 6), rnd(0.2, 0.4));
      }
    } else if (gm.stage === 'win' || gm.stage === 'fail') {
      gm.endT += dt;
      if (gm.comp < 1 && gm.stage === 'win') gm.comp = Math.min(1, gm.comp + dt / (reduce ? 0.3 : 2.4));
    }
    // 發射之後的望遠鏡
    const tel = gm.tel;
    if (tel) {
      if (tel.mode === 'ok') tel.unfold = Math.min(1, tel.unfold + dt * 1.5);
      else if (tel.mode === 'air' && !tel.splash) { tel.vy += 160 * dt; tel.y += tel.vy * dt; tel.tilt += dt * 3; if (tel.y < 180 && Math.random() < dt * 40) puff(tel.x + rnd(-6, 6), tel.y - 10, rnd(-20, 20), rnd(-60, -20), 'fire', rnd(3, 6), rnd(0.2, 0.5)); if (tel.y > 182 && !tel.splash) { tel.splash = true; boom(0.4); for (let i = 0; i < 30; i++) puff(tel.x, 186, rnd(-120, 120), rnd(-160, -40), 'smoke', rnd(6, 12), rnd(0.8, 1.6), '120,110,120'); } }
      if (tel.mode !== 'ok' && gm.stage === 'fail') gm.s = { ...gm.s, lt: gm.s.lt + dt };
    }
  }


  // ---------- 星星時光機 ----------
  const P = M.POLARIS, KID = { x: 6, y: 146 };
  const BG = (() => { const r = rng(21); return Array.from({ length: 150 }, () => ({ x: -340 + r() * 680, y: -250 + r() * 400, s: 0.4 + r() ** 3 * 1.6, tw: r() * 6.28 })); })();
  const EXTRA = [ // 用來混淆的星星：指針線上 3 倍和 7 倍的地方，還有小熊座比較亮的帝星
    { id: 'd3', ...M.pointerAt(3.1), mag: 1.2 }, { id: 'd7', ...M.pointerAt(7.2), mag: 1.3 }, { id: 'kochab', x: P.x + 40, y: P.y + 48, mag: 1.9 },
    { id: 'u1', x: P.x + 16, y: P.y + 16, mag: 0.9 }, { id: 'u2', x: P.x + 22, y: P.y + 34, mag: 0.9 }, { id: 'u3', x: P.x + 62, y: P.y + 44, mag: 1.2 }, { id: 'u4', x: P.x + 58, y: P.y + 26, mag: 1 },
  ];
  const CAP = { moon: { x: 232, y: 34 }, proxima: { x: 150, y: 118 }, andromeda: { x: 222, y: -98 }, jades: { x: -40, y: 72 } };
  const SUN = { x: -298, y: 176 };
  const rot = (p) => (tm.angle ? M.spin(p, tm.angle) : p);
  const lipDone = () => tm.lip.length >= 2;
  function things() {
    const out = [];
    for (const s of M.DIPPER) out.push({ kind: 'dipper', id: s.id, ...rot(s) });
    M.CASSIOPEIA.forEach((s, i) => out.push({ kind: 'w', id: s.id, i, ...rot(s) }));
    out.push({ kind: 'polaris', id: 'polaris', ...rot(P) });
    for (const s of EXTRA) out.push({ kind: 'plain', id: s.id, ...rot(s) });
    for (const id of Object.keys(CAP)) out.push({ kind: 'cap', id, ...rot(CAP[id]), big: id === 'moon' ? 22 : 14 });
    out.push({ kind: 'cap', id: 'sun', x: SUN.x + 10, y: SUN.y - 22, big: 26 });
    return out;
  }
  function pickAt(x, y) {
    const r = Math.max(16, 24 / cam.s);
    let best = null, bd = Infinity;
    for (const t of things()) { const d = Math.hypot(t.x - x, t.y - y) - (t.big || 0); if (d < r && d < bd) { best = t; bd = d; } }
    return best;
  }
  function tsay(k) { tm.note = k; tm.noteT = 5; }
  function tap(t) {
    if (!t || tm.spin) return;
    ac(); tm.idle = 0;
    if (t.kind === 'cap') return openCapsule(t.id);
    if (t.kind === 'polaris') { if (tm.polaris) return openCapsule('polaris'); tsay(lipDone() ? 'measure' : 'guess'); pop(420, 0.08); return renderPanel(); }
    if (tm.step === 'pointers' && t.kind === 'dipper') {
      if ((t.id === 'merak' || t.id === 'dubhe') && !tm.lip.includes(t.id)) {
        tm.lip.push(t.id); pop(600 + tm.lip.length * 160, 0.12); tm.note = '';
        if (lipDone()) { tm.step = 'ruler'; tm.ruler = 0; floatText(T('勺口！', 'The pointers!'), t.x, t.y - 30); }
      } else if (!tm.lip.includes(t.id)) { tsay('notlip'); tone('square', 230, 160, 0.16, 0.08); }
      return renderPanel();
    }
    if (tm.step === 'w' && t.kind === 'w') return tapW(t.i);
    if (t.kind === 'w' && !tm.polaris) { tsay('wlater'); pop(420, 0.08); return renderPanel(); }
    tsay(t.kind === 'dipper' ? 'dipper' : t.kind === 'w' ? 'wdone' : t.id === 'kochab' ? 'kochab' : 'plain'); pop(420, 0.08); renderPanel();
  }
  function setRuler(r) {
    if (tm.step !== 'ruler') return;
    const before = Math.floor(tm.ruler); tm.ruler = clamp(r, 0, 8.5); tm.idle = 0;
    if (Math.floor(tm.ruler) !== before && Math.floor(tm.ruler) > 0) pop(380 + Math.floor(tm.ruler) * 70, 0.07);
    updateRuler();
  }
  function release() {
    if (tm.step !== 'ruler') return;
    ac(); tm.dragging = false; const j = M.judge(tm.ruler);
    if (j === 'ok') {
      tm.ruler = M.POINTER_RATIO; tm.polaris = true; tm.step = 'spin'; tm.missP = null; tm.note = 'found';
      ding(); setTimeout(() => pop(1560, 0.08), 260); floatText(T('北極星！', 'Polaris!'), P.x, P.y - 30);
      setTimeout(() => spinNight(), reduce ? 200 : 900);
    } else { tm.missP = M.pointerAt(tm.ruler); tsay(j); tone('square', 220, 150, 0.2, 0.1); if (!reduce) shake = 0.12; }
    renderPanel();
  }
  function spinNight() {
    if (!tm.polaris || tm.spin) return;
    ac(); tm.spin = { t: 0 }; tm.note = 'spin'; tone('sine', 300, 900, reduce ? 0.6 : 5, 0.05); renderPanel();
  }
  function tapW(i) {
    if (tm.step !== 'w') return;
    ac();
    if (!M.wOk(tm.w, i)) { tsay(tm.w.includes(i) ? 'wsame' : 'wbad'); tone('square', 230, 160, 0.16, 0.08); return renderPanel(); }
    tm.w.push(i); pop(560 + tm.w.length * 120, 0.12); tm.note = '';
    if (M.wDone(tm.w)) { tm.step = 'free'; tm.note = 'wdone'; ding(); floatText(T('仙后座的 W！', "Cassiopeia's W!"), M.CASSIOPEIA[2].x, M.CASSIOPEIA[2].y - 36); checkTimeDone(); }
    renderPanel();
  }
  function openCapsule(id) {
    if (!OBJ[id] || (id === 'polaris' && !tm.polaris) || tm.spin) return;
    ac(); tm.idle = 0;
    const from = id === 'sun' ? { x: SUN.x + 14, y: SUN.y - 26 } : rot(id === 'polaris' ? P : CAP[id]);
    tm.open = id; tm.photon = { t: 0, from }; tm.tl = { from: tm.tl ? tm.tl.to : 0, to: M.timelinePos(M.object(id).seconds), t: 0 }; tm.note = 'cap';
    tone('sine', 1500, 300, 1.2, 0.07); burst('bandpass', 3000, 600, 1, 0.08, 0, 3);
    if (!capsules.includes(id)) { capsules.push(id); save('kidsci-starlight-capsules', capsules); tm.freshCap = id; } else tm.freshCap = null;
    checkTimeDone(); renderPanel();
  }
  function checkTimeDone() {
    if (tm.done || !tm.polaris || !tm.spun || !M.wDone(tm.w) || capsules.length < M.OBJECTS.length) return;
    tm.done = true; setTimeout(() => { boom(0.3); ding(); floatText(T('星光偵探出任務成功！', 'Mission complete, starlight detective!'), 0, -60); renderPanel(); }, 1300);
  }
  function replayTime() { Object.assign(tm, { step: 'pointers', lip: [], ruler: 0, dragging: false, polaris: false, spin: null, spun: false, w: [], open: null, photon: null, tl: null, note: '', noteT: 0, missP: null, done: false, angle: 0, idle: 0 }); renderPanel(); }
  function stepTime(dt) {
    tm.noteT = Math.max(0, tm.noteT - dt); tm.idle += dt;
    if (tm.spin) {
      tm.spin.t += dt / (reduce ? 1.2 : 6);
      tm.angle = -Math.PI * 2 * ease(Math.min(1, tm.spin.t));
      if (tm.spin.t >= 1) { tm.spin = null; tm.angle = 0; tm.spun = true; if (tm.step === 'spin') tm.step = 'w'; tm.note = 'spun'; pop(880, 0.08); checkTimeDone(); renderPanel(); }
    }
    if (tm.photon) { tm.photon.t += dt / (reduce ? 0.3 : 1.2); if (tm.photon.t >= 1) { tm.photon = null; ding(); } }
    if (tm.tl && !tm.photon) tm.tl.t = Math.min(1, tm.tl.t + dt / (reduce ? 0.2 : 1.1));
  }
  function star(x, y, mag, col = '255,250,235') {
    const r = 1.2 + mag * 1.5;
    glow(ctx, x, y, r * 3.2, col, 0.35); ctx.fillStyle = `rgb(${col})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  function ring2(x, y, r, col, dash = true) { ctx.strokeStyle = col; ctx.lineWidth = 2.5; if (dash) ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  function drawTime() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#040818'); g.addColorStop(0.7, '#13204a'); g.addColorStop(1, '#2c3b6e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    glow(ctx, SUN.x, SUN.y + 30, 190, '255,140,80', 0.45); glow(ctx, SUN.x, SUN.y + 10, 90, '255,210,120', 0.6);
    // 星軌（快轉的時候）
    if (tm.spin || tm.spun) {
      const span = tm.spin ? tm.angle : 0;
      if (span) {
        const trail = (p, col, w) => { const d = Math.hypot(p.x - P.x, p.y - P.y), a0 = Math.atan2(p.y - P.y, p.x - P.x); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(P.x, P.y, d, a0 + span, a0, false); ctx.stroke(); };
        for (const s of BG) if (s.s > 1) trail(s, 'rgba(190,210,255,.25)', 1);
        for (const s of [...M.DIPPER, ...M.CASSIOPEIA]) trail(s, 'rgba(255,240,200,.45)', 1.6);
        trail(CAP.andromeda, 'rgba(200,180,255,.35)', 2); trail(CAP.moon, 'rgba(255,250,220,.3)', 4);
      }
    }
    for (const s of BG) { const p = rot(s); ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.3 * Math.sin(time * 2 + s.tw)})`; ctx.beginPath(); ctx.arc(p.x, p.y, s.s, 0, 7); ctx.fill(); }
    // 北斗七星的勺子（淡淡的線幫忙看出形狀）
    const dp = M.DIPPER.map(rot), dd = (i) => dp[i];
    ctx.strokeStyle = 'rgba(180,210,255,.3)'; ctx.lineWidth = 1.6; ctx.beginPath();
    [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]].forEach(([a, b]) => { ctx.moveTo(dd(a).x, dd(a).y); ctx.lineTo(dd(b).x, dd(b).y); }); ctx.stroke();
    // 量尺：從天璇經過天樞，一段一段延長
    if (tm.step === 'ruler' || tm.polaris) {
      const m = rot(M.star('merak')), d = rot(M.star('dubhe')), ux = (d.x - m.x) / M.POINTER_GAP, uy = (d.y - m.y) / M.POINTER_GAP, len = (tm.polaris ? M.POINTER_RATIO : tm.ruler) * M.POINTER_GAP;
      const ex = d.x + ux * len, ey = d.y + uy * len;
      ctx.strokeStyle = tm.polaris ? 'rgba(255,243,176,.55)' : '#fff3b0'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(ex, ey); ctx.stroke(); ctx.setLineDash([]);
      if (!tm.polaris) {
        for (let k = 1; k <= Math.floor(tm.ruler + 1e-6); k++) { const qx = d.x + ux * k * M.POINTER_GAP, qy = d.y + uy * k * M.POINTER_GAP; ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(qx, qy, 3.5, 0, 7); ctx.fill(); label(String(k), qx - uy * 14, qy + ux * 14, { size: 12, color: '#fff3b0' }); }
        glow(ctx, ex, ey, 22, '255,243,176', 0.6); ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(ex, ey, 7, 0, 7); ctx.fill();
        if (tm.ruler < 0.3) { const t = (time * 0.8) % 1; ctx.globalAlpha = Math.sin(t * Math.PI); emoji('👆', d.x + ux * (8 + t * 60), d.y + uy * (8 + t * 60) + 26, 34); ctx.globalAlpha = 1; }
      }
    }
    if (tm.missP) { const q = rot(tm.missP); ctx.strokeStyle = '#ff8a7a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(q.x - 9, q.y - 9); ctx.lineTo(q.x + 9, q.y + 9); ctx.moveTo(q.x + 9, q.y - 9); ctx.lineTo(q.x - 9, q.y + 9); ctx.stroke(); }
    dp.forEach((p, i) => { const lip = i < 2 && tm.lip.includes(M.DIPPER[i].id); star(p.x, p.y, 1.7, lip ? '255,230,140' : '250,250,255'); if (lip) ring2(p.x, p.y, 13 + Math.sin(time * 5), '#ffd75a', false); });
    for (const s of EXTRA) { const p = rot(s); star(p.x, p.y, s.mag); }
    // 仙后座
    const wp = M.CASSIOPEIA.map(rot);
    if (tm.w.length > 1) { ctx.strokeStyle = '#ffd75a'; ctx.lineWidth = 3; ctx.beginPath(); tm.w.forEach((i, k) => (k ? ctx.lineTo(wp[i].x, wp[i].y) : ctx.moveTo(wp[i].x, wp[i].y))); ctx.stroke(); }
    wp.forEach((p, i) => { star(p.x, p.y, 1.6); if (tm.w.includes(i)) ring2(p.x, p.y, 11, '#ffd75a', false); });
    if (tm.step === 'w' && !tm.w.length && !tm.spin) { const k = (time * 0.9) % 1; for (const i of [0, 4]) ring2(wp[i].x, wp[i].y, 10 + k * 14, `rgba(255,215,90,${1 - k})`); }
    // 北極星：跟其他星星差不多亮，找到之後才發光
    const pp = rot(P);
    if (tm.polaris) { glow(ctx, pp.x, pp.y, 34 + 4 * Math.sin(time * 3), '255,240,170', 0.55); }
    star(pp.x, pp.y, 1.4, tm.polaris ? '255,245,200' : '250,250,255');
    if (tm.polaris) label(T('北極星', 'Polaris'), pp.x, pp.y - 24, { size: 14, color: '#fff3b0' });
    // 月亮、仙女座、比鄰星、遙遠星系
    const mp = rot(CAP.moon);
    ctx.fillStyle = '#fff6dc'; ctx.beginPath(); ctx.arc(mp.x, mp.y, 20, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a2650'; ctx.beginPath(); ctx.arc(mp.x - 9, mp.y - 4, 18, 0, 7); ctx.fill();
    glow(ctx, mp.x, mp.y, 44, '255,246,220', 0.18);
    const ap = rot(CAP.andromeda);
    ctx.save(); ctx.translate(ap.x, ap.y); ctx.rotate(-0.6); ctx.scale(1, 0.35); glow(ctx, 0, 0, 30, '210,200,255', 0.55); glow(ctx, 0, 0, 9, '255,250,240', 0.9); ctx.restore();
    const xp = rot(CAP.proxima); star(xp.x, xp.y, 0.5, '255,120,90');
    const jp = rot(CAP.jades); glow(ctx, jp.x, jp.y, 7, '255,90,70', 0.9);
    if (!tm.spin) {
      for (const id of ['proxima', 'jades']) { const p = rot(CAP[id]); ring2(p.x, p.y, 14 + 2 * Math.sin(time * 3), capsules.includes(id) ? 'rgba(255,215,90,.8)' : 'rgba(200,220,255,.6)'); label('🔭', p.x + 20, p.y - 14, { size: 13 }); }
      const ids = ['moon', 'andromeda', 'proxima', 'jades', 'sun'];
      for (const id of ids) { if (!capsules.includes(id)) continue; const p = id === 'sun' ? { x: SUN.x + 30, y: SUN.y - 34 } : rot(CAP[id]); label('✓', p.x + 18, p.y + 16, { size: 13, color: '#ffd75a' }); }
      if (tm.polaris && capsules.includes('polaris')) label('✓', pp.x + 14, pp.y + 14, { size: 13, color: '#ffd75a' });
    }
    // 地平線、小朋友和望遠鏡
    ctx.fillStyle = '#0b1226'; ctx.beginPath(); ctx.moveTo(-400, 300); for (let x = -400; x <= 400; x += 16) ctx.lineTo(x, 156 - 10 * Math.sin(x * 0.011 + 2) - 6 * Math.sin(x * 0.04)); ctx.lineTo(400, 300); ctx.fill();
    ctx.fillStyle = '#16213d'; ctx.fillRect(-400, 172, 800, 80);
    ctx.save(); ctx.translate(KID.x, KID.y);
    ctx.fillStyle = '#26345c'; ctx.beginPath(); ctx.arc(-10, -14, 7, 0, 7); ctx.fill(); ctx.fillRect(-15, -8, 10, 16);
    ctx.strokeStyle = '#9fb4e0'; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-4, -12); ctx.lineTo(16, -26); ctx.stroke();
    ctx.strokeStyle = '#26345c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(6, -18); ctx.lineTo(0, 6); ctx.moveTo(6, -18); ctx.lineTo(14, 6); ctx.stroke();
    ctx.restore();
    // 光子飛過來
    if (tm.photon) {
      const k = ease(tm.photon.t), f = tm.photon.from, px = mix(f.x, KID.x + 16, k), py = mix(f.y, KID.y - 26, k);
      ctx.strokeStyle = 'rgba(255,243,176,.5)'; ctx.lineWidth = 3; ctx.setLineDash([3, 6]); ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(px, py); ctx.stroke(); ctx.setLineDash([]);
      glow(ctx, px, py, 20, '255,243,176', 1); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, 4, 0, 7); ctx.fill();
    }
    drawTimeline();
    if (tm.step === 'pointers' && !tm.lip.length && tm.idle > 3 && !tm.spin) { const k = (time * 0.9) % 1; for (const i of [0, 1]) ring2(dp[i].x, dp[i].y, 10 + k * 16, `rgba(255,215,90,${1 - k})`); }
    if (tm.hint) { const q = tm.hint; const k = (time * 1.2) % 1; ring2(q.x, q.y, 12 + k * 22, `rgba(255,243,176,${1 - k})`); }
  }
  function drawTimeline() {
    const x0 = -290, x1 = 290, y = 204, X = (p) => mix(x0, x1, p);
    ctx.strokeStyle = 'rgba(200,215,255,.5)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    label(T('現在', 'Now'), x0 + 4, y - 16, { size: 11.5, color: '#cfe3f1' });
    M.EVENTS.forEach((e, i) => {
      const p = M.timelinePos(e.years * M.YEAR_S), x = X(p), up = i % 2 === 0;
      ctx.strokeStyle = 'rgba(200,215,255,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5); ctx.stroke();
      emoji(EVENT[e.id].ico, x, up ? y - 15 : y + 15, 15);
    });
    for (const id of capsules) { const x = X(M.timelinePos(M.object(id).seconds)); ctx.fillStyle = '#ffd75a'; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fill(); }
    if (tm.tl && tm.open) {
      const p = mix(tm.tl.from, tm.tl.to, ease(tm.tl.t)), x = X(p);
      ctx.fillStyle = 'rgba(255,215,90,.25)'; ctx.fillRect(x0, y - 4, x - x0, 8);
      glow(ctx, x, y, 16, '255,215,90', 0.9); ctx.fillStyle = '#ffd75a'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
      if (tm.tl.t >= 1) label(`${OBJ[tm.open].ico} ${T(`${ago(tm.open)}前`, `${ago(tm.open)} ago`)}`, x, y - 30, { size: 13.5, color: '#ffd75a' });
    }
  }


  // ---------- 版面 ----------
  function glassTalk() {
    const lv = lvNow(), s = gm.s, st = gm.stage, hint = gm.hint[gm.lv];
    if (st === 'ready') return L(READY[lv.id]) + (hint ? T(' 現在目標的名字旁邊會告訴你<b>該戴哪一副</b>。', ' Each target’s name now shows <b>which pair to wear</b>.') : '');
    if (st === 'win') {
      if (gm.demo) return T('看到了嗎？<b>先看目標是什麼、換對眼鏡，再對準停一下</b>。換你試試看！', 'See? <b>Check what the target is, swap to the right glasses, then aim and hold.</b> Your turn!');
      return L(WIN[lv.id]) + (gm.fresh ? T(' 你拿到一張<b>紀錄卡</b>！', ' You got a <b>record card</b>!') : '');
    }
    if (st === 'fail') return `${L(FAIL[s.reason] || FAIL.escape)} ${L(FIX[s.reason] || FIX.escape)}${gm.fresh === 'glasses' ? T(' 哈伯剛上太空時也出了錯，你拿到一張<b>紀錄卡</b>！', ' Hubble had trouble at first too. You got a <b>record card</b>!') : ''}`;
    if (launchPhase()) {
      const h = M.altitude(s.lt);
      if (s.lt <= 0) return T('倒數中……火箭飛進<b>綠色的軌道</b>時，按<b>🛰️ 放出望遠鏡</b>（或點畫面）！', 'Counting down… When the rocket is in the <b>green orbit</b>, press <b>🛰️ Release</b> (or tap the picture)!');
      if (h < M.LAUNCH.lo) return T('穿過大氣層……<b>還不行</b>！', 'Going up through the air… <b>not yet</b>!');
      if (h <= M.LAUNCH.hi) return T('<b>就是現在！放出望遠鏡！</b>', '<b>Now! Release the telescope!</b>');
      return T('<b>快！</b>', '<b>Quick!</b>');
    }
    if (s.t < 0) return T('到太空了！這裡沒有空氣、沒有雲，<b>四副眼鏡都看得清楚</b>。', 'We’re in space! No air and no clouds, so <b>all four pairs of glasses work</b>.');
    if (gm.evT > 0 && gm.ev) {
      const e = gm.ev, t = s.targets.find((q) => q.id === e.id), kt = t && KIND_TEXT[t.kind];
      if (e.type === 'snap' && kt) return T(`📸 拍到<b>${kt.name[0]}</b>！${kt.what[0]}`, `📸 Got the <b>${kt.name[1].toLowerCase()}</b>! ${kt.what[1]}`);
      if (e.type === 'wrong' && kt) return `${L(FAIL[e.why])} ${L(BAND_FOR[M.kind(t.kind).band])}`;
      if (e.type === 'escape' && kt) return T(`<b>${kt.name[0]}溜走了！</b>${L(BAND_FOR[M.kind(t.kind).band]).replace(/^/, '下次記得：')}`, `<b>The ${kt.name[1].toLowerCase()} got away!</b> Next time: ${L(BAND_FOR[M.kind(t.kind).band])}`);
    }
    const t = s.aim !== null && s.aim !== undefined ? s.targets.find((q) => q.id === s.aim) : null;
    if (t && t.bad > 0) { const v = M.see(t.kind, gm.band, spaceNow(), spaceNow() ? 0 : M.cloudCover(lv, s.t, t.x, t.y)); return v === 'air' ? L(FAIL.air) : v === 'cloud' ? T('<b>雲擋住了！</b>快移開，等雲飄走再拍。', '<b>A cloud is in the way!</b> Move off and wait for it to pass.') : T('這副眼鏡<b>看不到</b>它！<b>快換一副</b>，不然會拍到黑黑的照片！', 'These glasses <b>cannot see it</b>! <b>Swap quickly</b> or you will get a black photo!'); }
    if (t && t.dwell > 0) return T('<b>對準了，別動！</b>', '<b>Locked on, hold still!</b>');
    if (gm.demo) return T('看隊長示範：<b>先看目標是什麼、換對眼鏡，再把瞄準框移過去停一下</b>。', 'Watch the Captain: <b>check what the target is, swap glasses, then move the viewfinder over and hold.</b>');
    if (!spaceNow() && !M.clear(gm.band, false)) return L(FAIL.air);
    if (!s.targets.some((q) => q.state === 'live')) return T('盯著天空……<b>下一個目標</b>快出現了！', 'Keep watching… the <b>next target</b> is coming!');
    return T('看看目標是什麼，<b>換對眼鏡</b>，把<b>瞄準框</b>拖過去停一下！', 'See what the target is, <b>swap to the right glasses</b>, then drag the <b>viewfinder</b> over and hold!');
  }

  function timeTalk() {
    const n = tm.note && (tm.noteT > 0 || ['found', 'spin', 'spun', 'wdone', 'cap'].includes(tm.note)) ? tm.note : '';
    if (tm.done && n !== 'cap') return T('任務完成！看星星就是<b>看過去</b>：月光是 1 秒前的，仙女座的光是 250 萬年前出發的。你已經是<b>星光偵探</b>了！', 'Mission complete! Looking at stars means <b>looking into the past</b>: moonlight is a second old, Andromeda’s light set off 2.5 million years ago. You are a real <b>starlight detective</b>!');
    if (n === 'cap' && tm.open) { const o = OBJ[tm.open]; return T(`你現在看到的${o.name[0]}，是<b>${ago(tm.open)}前</b>出發的光！`, `The ${o.name[1].replace(/^The /, '')} you see now is light that set off <b>${ago(tm.open)} ago</b>!`); }
    if (n === 'guess') return T('你猜它是北極星？先用<b>北斗七星的勺口</b>量量看，才知道對不對！', 'You think that is Polaris? Measure with the <b>Big Dipper’s pointer stars</b> first to be sure!');
    if (n === 'measure') return T('用量尺量量看：從勺口往外<b>拉 5 段</b>，就知道北極星在哪裡。', 'Use the ruler: <b>pull it out 5 lengths</b> from the pointer stars to find Polaris.');
    if (n === 'notlip') return T('那顆不是勺口。<b>勺口</b>是勺子最外邊、裝東西會倒出來的那兩顆星。', 'That is not a pointer star. The <b>pointers</b> are the two stars on the outer edge of the scoop, where things would pour out.');
    if (n === 'short') return T('<b>還不夠遠！</b>那裡只量了 ' + Math.round(tm.ruler * 10) / 10 + ' 段。北極星大約在 <b>5 段</b>的地方。', '<b>Not far enough!</b> That is only ' + Math.round(tm.ruler * 10) / 10 + ' lengths. Polaris is about <b>5 lengths</b> away.');
    if (n === 'long') return T('<b>太遠了，超過了！</b>那裡量了 ' + Math.round(tm.ruler * 10) / 10 + ' 段。往回收一點，大約 <b>5 段</b>。', '<b>Too far, you overshot!</b> That is ' + Math.round(tm.ruler * 10) / 10 + ' lengths. Bring it back to about <b>5 lengths</b>.');
    if (n === 'found' || n === 'spin') return T('找到<b>北極星</b>了！它不是最亮的星喔。看好：我們讓時間<b>快轉一整天</b>……', 'You found <b>Polaris</b>! It is not the brightest star. Now watch: let’s <b>fast-forward a whole day</b>…');
    if (n === 'spun') return T('全部的星星都繞著北極星轉了一圈，<b>只有北極星幾乎不動</b>！因為它就在地球自轉軸指的方向。接下來，在北極星的另一邊找<b>仙后座的 W</b>：從 W 的一端開始，一顆一顆點。', 'Every star circled around Polaris, <b>but Polaris hardly moved</b>! It sits right where Earth’s spin axis points. Next, find <b>Cassiopeia’s W</b> on the other side of Polaris: start at one end and tap the stars in order.');
    if (n === 'wbad') return T('要<b>從 W 的一端開始</b>，然後一顆接著旁邊那一顆，連成 W。', '<b>Start at one end of the W</b>, then tap the star next to it each time to draw the W.');
    if (n === 'wsame') return T('這顆已經連過了，點<b>下一顆</b>。', 'You already joined that one. Tap the <b>next star</b>.');
    if (n === 'wlater') return T('這是仙后座。先用北斗七星找到北極星，等一下再來連它。', 'That is Cassiopeia. Find Polaris with the Big Dipper first, then come back to it.');
    if (n === 'wdone') return T('連好了，這就是<b>仙后座的 W</b>！北斗七星落下去的時候，W 正好升起來，也可以用它找北極星。旁邊模模糊糊的那團光是<b>仙女座星系</b>，點點看！', 'There it is, <b>Cassiopeia’s W</b>! When the Big Dipper is low, the W is high, so it can lead you to Polaris too. The fuzzy patch nearby is the <b>Andromeda Galaxy</b>. Tap it!');
    if (n === 'dipper') return T('這是<b>北斗七星</b>，七顆星排成一支勺子。', 'This is the <b>Big Dipper</b>: seven stars in the shape of a scoop.');
    if (n === 'kochab') return T('這顆比北極星還亮一點，可是<b>它不是北極星</b>！北極星其實不算特別亮。', 'This one is a bit brighter than Polaris, but <b>it is not Polaris</b>! Polaris is not especially bright.');
    if (n === 'plain') return T('這是一顆普通的星星。', 'Just an ordinary star.');
    if (tm.step === 'pointers') return T('看星星就是<b>看過去</b>！先來學找方向：點一點<b>北斗七星勺口</b>的兩顆星。', 'Looking at stars means <b>looking into the past</b>! But first, learn to find north: tap the two <b>pointer stars</b> on the Big Dipper’s scoop.');
    if (tm.step === 'ruler') return T('從勺口畫一條線，<b>拖著黃色的點往外拉</b>，每一段都跟勺口一樣長。拉到差不多 <b>5 段</b>就放手！', 'A line runs out from the pointers. <b>Drag the yellow dot outwards</b>; each length is as long as the gap between the pointers. Let go at about <b>5 lengths</b>!');
    if (tm.step === 'w') return T('在北極星的另一邊，找<b>仙后座的 W</b>：從 W 的一端開始，一顆一顆點。', 'On the other side of Polaris, find <b>Cassiopeia’s W</b>: start at one end and tap the stars in order.');
    return T(`天上每一個亮點都是一顆<b>時光膠囊</b>。點月亮、太陽、星星和星系，看看它們的光是多久以前出發的！（${capsules.length} / ${M.OBJECTS.length}）`, `Every point of light in the sky is a <b>time capsule</b>. Tap the Moon, the Sun, stars and galaxies to see how long ago their light set off! (${capsules.length} / ${M.OBJECTS.length})`);
  }
  const talkHTML = () => (tab === 'glass' ? glassTalk() : timeTalk());
  function updateTalk() { const p = $('#talk'); if (p) { const h = talkHTML(); if (p.innerHTML !== h) p.innerHTML = h; } }
  function updateRuler() { const b = $('#m-ruler'); if (b) b.textContent = T(`${(Math.round(tm.ruler * 10) / 10).toFixed(1)} 段`, `${(Math.round(tm.ruler * 10) / 10).toFixed(1)} lengths`); }
  const CAPS = ['moon', 'sun', 'proxima', 'polaris', 'andromeda', 'jades'];
  /** 畫面下方的四副眼鏡（發射的時候換成「放出望遠鏡」） */
  function renderBar() {
    const bar = $('#lensbar'); if (!bar) return;
    if (tab !== 'glass') { bar.hidden = true; return; }
    bar.hidden = false;
    const rel = gm.stage === 'play' && launchPhase();
    const key = `${rel}|${gm.band}|${gm.demo}|${gm.stage}|${lang}|${spaceNow()}`;
    if (bar.dataset.key === key) return; bar.dataset.key = key;
    const focus = document.activeElement && bar.contains(document.activeElement) ? document.activeElement.id : null;
    if (rel) bar.innerHTML = `<button type="button" class="rel" id="rel" ${gm.demo ? 'disabled' : ''}>🛰️ ${T('放出望遠鏡！', 'Release the telescope!')}</button>`;
    else bar.innerHTML = M.BANDS.map((b) => { const B = BAND[b.id], blocked = !spaceNow() && !M.clear(b.id, false); return `<button type="button" id="g-${b.id}" data-band="${b.id}" aria-pressed="${gm.band === b.id}" style="--c:${B.color}" ${gm.demo && gm.stage === 'play' ? 'disabled' : ''}><span class="ico">${B.ico}</span><span class="nm">${L(B.name)}</span>${blocked ? '<i class="no">🚫</i>' : `<i class="key">${B.key}</i>`}</button>`; }).join('');
    bar.querySelectorAll('[data-band]').forEach((b) => { b.onclick = () => setBand(b.dataset.band); });
    $('#rel')?.addEventListener('click', releaseScope);
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('真實事件紀錄卡', 'Real-event record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id), d = r.date.split('-'); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${gm.fresh === r.id ? ' fresh' : ''}${gm.showRec === r.id ? ' on' : ''}" aria-pressed="${gm.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${d[0]}/${+d[1]}/${+d[2]}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${gm.showRec ? `<p class="fact">${REC[gm.showRec].ico} ${records.includes(gm.showRec) ? L(REC[gm.showRec].text) : T(`還沒拿到。${L(REC[gm.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[gm.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starStr = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const talk = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${talkHTML()}</p></div>`;
    if (tab === 'glass') {
      const lv = lvNow(), st = gm.stage, top = unlockedLevel(), s = gm.s, last = gm.lv >= M.LEVELS.length - 1;
      let box = '';
      if (st === 'ready') box = `<button class="cta" id="go" type="button">${lv.where === 'launch' ? `🚀 ${T('開始倒數！', 'Start the countdown!')}` : `🔭 ${T('開始觀測！', 'Start observing!')}`}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>`;
      if (st === 'play') box = `<div class="meters"><div class="meter"><span>${T('機會', 'Chances')}</span><b id="m-hearts">${Array.from({ length: s.hearts0 }, (_, i) => (i < s.hearts ? '❤️' : '🖤')).join('')}</b></div><div class="meter"><span>${T('拍到的照片', 'Photos taken')}</span><b id="m-photos">📷 ${s.photos} <small>/ ${lv.goal}</small></b></div></div>
        ${launchPhase() ? `<button class="cta grab" id="rel2" type="button" ${gm.demo ? 'disabled' : ''}>🛰️ ${T('放出望遠鏡！', 'Release the telescope!')}</button>` : ''}
        <p class="keys">${T('鍵盤：方向鍵移動瞄準框、1 2 3 4 換眼鏡、空白鍵放出望遠鏡', 'Keyboard: arrow keys move the viewfinder, 1 2 3 4 swap glasses, Space releases the telescope')}</p>`;
      if (st === 'win') box = `<div class="result"><div class="head"><span class="big">${gm.demo ? '👀' : LEVEL_TEXT[lv.id].ico}</span><h3>${gm.demo ? T('隊長示範完畢', 'Demo finished') : T(`第 ${gm.lv + 1} 關過關！`, `Level ${gm.lv + 1} clear!`)}${gm.demo ? '' : `<span class="stars" aria-label="${T(`${gm.starsNow} 顆星`, `${gm.starsNow} stars`)}">${starStr(gm.starsNow)}</span>`}<small>${T(`拍到 ${s.photos} 張照片，用掉 ${s.hearts0 - s.hearts} 次機會`, `${s.photos} photos, ${s.hearts0 - s.hearts} chances used`)}</small></h3></div></div>
        ${gm.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : !last ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[gm.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[gm.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次拿更多星星', 'Play again for more stars')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：星光時光機 →', 'Next: the starlight time machine →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}`;
      if (st === 'fail') box = `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>`;
      const cheat = (gm.hint[gm.lv] || st === 'fail') && st !== 'win' ? `<div class="cheat"><h3>🕶️ ${T('眼鏡小抄', 'Glasses cheat sheet')}</h3><ul>${M.BANDS.map((b) => `<li style="--c:${BAND[b.id].color}">${L(BAND_FOR[b.id])}${!spaceNow() && !M.clear(b.id, false) && lv.where !== 'launch' ? T('（地面上看不到）', ' (not from the ground)') : ''}</li>`).join('')}</ul></div>` : '';
      panel.innerHTML = `${talk}${box}${cheat}
        <div class="levels four" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${gm.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><i>${best[i] ? starStr(best[i]) : ''}</i></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startLevel());
      $('#demo')?.addEventListener('click', demo);
      $('#retry')?.addEventListener('click', retry);
      $('#nextlv')?.addEventListener('click', () => selectLevel(gm.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('time'));
      $('#rel2')?.addEventListener('click', releaseScope);
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { gm.showRec = gm.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
      panelKey = `${gm.stage}|${s.photos}|${s.hearts}|${launchPhase()}`;
    } else {
      const o = tm.open && OBJ[tm.open];
      let box = '';
      if (tm.step === 'pointers') box = `<button class="ghost" id="hint" type="button">💡 ${T('勺口在哪裡？', 'Where are the pointers?')}</button>`;
      if (tm.step === 'ruler') box = `<div class="meter ruler"><span>📏 ${T('量尺拉到', 'Ruler length')}</span><b id="m-ruler"></b></div>
        <div class="pair"><button class="ghost" id="r-less" type="button">➖ ${T('縮短', 'Shorter')}</button><button class="ghost" id="r-more" type="button">➕ ${T('延長一段', 'One more length')}</button></div>
        <button class="cta" id="r-go" type="button">⭐ ${T('就是這裡！', 'Right here!')}</button>`;
      if (tm.spun) box = `<button class="ghost" id="spin" type="button" ${tm.spin ? 'disabled' : ''}>⏩ ${T('再快轉一天', 'Fast-forward another day')}</button>`;
      const card = o ? `<div class="result capsule"><div class="head"><span class="big">${o.ico}</span><h3>${L(o.name)}${tm.freshCap === tm.open ? `<span class="new">${T('新膠囊！', 'New capsule!')}</span>` : ''}<small>${L(o.dist)}</small></h3></div>
          <p class="tall">⏳ ${T(`光走了 ${ago(tm.open)}`, `Light travel time: ${ago(tm.open)}`)}</p><p>${L(o.then)}</p></div>` : '';
      const ms = [tm.polaris, tm.spun, M.wDone(tm.w), capsules.length >= M.OBJECTS.length];
      panel.innerHTML = `${talk}${box}${card}
        ${tm.done ? `<button class="ghost" id="replay-t" type="button">⟲ ${T('重新找一次北極星', 'Find Polaris again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          ${[T('用北斗七星找到北極星', 'Find Polaris with the Big Dipper'), T('快轉一天：誰不會動？', 'Fast-forward a day: who stays still?'), T('連出仙后座的 W', "Join up Cassiopeia's W"), T(`打開 ${M.OBJECTS.length} 個星光時光膠囊（${capsules.length}/${M.OBJECTS.length}）`, `Open ${M.OBJECTS.length} starlight time capsules (${capsules.length}/${M.OBJECTS.length})`)].map((t, i) => `<li class="${ms[i] ? 'done' : ''}">${t}</li>`).join('')}
        </ul>
        <div class="dex"><h3>${T('星光時光膠囊', 'Starlight time capsules')}<span>${capsules.length} / ${M.OBJECTS.length}</span></h3>
          <div class="row six">${CAPS.map((id) => { const got = capsules.includes(id), lock = id === 'polaris' && !tm.polaris; return `<button type="button" id="c-${id}" data-cap="${id}" class="${got ? 'got' : 'locked'}${tm.freshCap === id && tm.open === id ? ' fresh' : ''}" ${lock || tm.spin ? 'disabled' : ''}><span class="big">${OBJ[id].ico}</span><span>${L(OBJ[id].name).replace('（剛下山）', '').replace(' (just set)', '')}</span><small>${got ? ago(id) : lock ? T('先找到它', 'Find it first') : '？'}</small></button>`; }).join('')}</div>
          <p class="dex-hint">${T('時間軸上：🔭 望遠鏡　🧍 現代人　🦖 恐龍滅絕　🌍 地球誕生　💥 宇宙誕生', 'On the timeline: 🔭 telescope  🧍 modern humans  🦖 dinosaurs die out  🌍 Earth forms  💥 the universe begins')}</p></div>`;
      $('#hint')?.addEventListener('click', () => { ac(); const id = tm.lip.includes('merak') ? 'dubhe' : 'merak'; tm.hint = M.star(id); pop(700, 0.08); });
      $('#r-less')?.addEventListener('click', () => { ac(); setRuler(Math.ceil(tm.ruler) - 1); });
      $('#r-more')?.addEventListener('click', () => { ac(); setRuler(Math.floor(tm.ruler + 1e-6) + 1); });
      $('#r-go')?.addEventListener('click', release);
      $('#spin')?.addEventListener('click', spinNight);
      $('#replay-t')?.addEventListener('click', replayTime);
      panel.querySelectorAll('[data-cap]').forEach((b) => { b.onclick = () => openCapsule(b.dataset.cap); });
      updateRuler();
      if (tm.step !== 'pointers') tm.hint = null;
    }
    renderBar();
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    canvas?.setAttribute('aria-label', tab === 'glass'
      ? T(`宇宙眼鏡挑戰：第 ${gm.lv + 1} 關，${spaceNow() ? '望遠鏡在太空' : '望遠鏡在地面'}，戴著${L(BAND[gm.band].name)}眼鏡，拍到 ${gm.s.photos} 張照片。用方向鍵移動瞄準框，數字鍵 1 到 4 換眼鏡。`, `Cosmic glasses challenge: level ${gm.lv + 1}, telescope ${spaceNow() ? 'in space' : 'on the ground'}, wearing ${L(BAND[gm.band].name)} glasses, ${gm.s.photos} photos taken. Arrow keys move the viewfinder, number keys 1 to 4 swap glasses.`)
      : T('北邊的夜空：北斗七星、北極星、仙后座、月亮和仙女座星系，下面是時間軸。量尺用方向鍵調整，Enter 確定。', 'The northern night sky: the Big Dipper, Polaris, Cassiopeia, the Moon and the Andromeda Galaxy, with a timeline below. Adjust the ruler with the arrow keys and press Enter.'));
  }
  let panelKey = '';
  function setTab(next) {
    if (tab === next) return;
    if (gm.stage === 'play') resetLevel();
    tab = next; stopRoar(); $('#float').replaceChildren(); drag = null; parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'glass' ? 'none' : 'manipulation';
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }


  let drag = null;
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };
  function rulerFrom(x, y) {
    const m = M.star('merak'), d = M.star('dubhe'), ux = (d.x - m.x) / M.POINTER_GAP, uy = (d.y - m.y) / M.POINTER_GAP;
    return ((x - d.x) * ux + (y - d.y) * uy) / M.POINTER_GAP;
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
          <p class="eyebrow">🎧 EP.116・EP.119・EP.120 · ${T('星星天文台島', 'Star Observatory Island')}</p>
          <h1>${T('星光<em>偵探</em>：看見看不見的宇宙', 'Starlight <em>detective</em>: seeing the unseen universe')}</h1>
          <p class="sub">${T('光有我們看不見的顏色！戴對「宇宙眼鏡」，才拍得到藏起來的宇宙；而且每一道星光，都是從過去寄來的信。', 'Light comes in colours we cannot see! Only the right “cosmic glasses” can photograph the hidden universe, and every beam of starlight is a letter from the past.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="glass" aria-selected="${tab === 'glass'}"><span class="n">1</span><span class="t">🕶️ ${T('宇宙眼鏡挑戰', 'Cosmic glasses challenge')}<small>${T('換對眼鏡，在它溜走前拍下來', 'Right glasses, snap it before it’s gone')}</small></span></button>
          <button type="button" role="tab" data-tab="time" aria-selected="${tab === 'time'}"><span class="n">2</span><span class="t">⏳ ${T('星光時光機', 'Starlight time machine')}<small>${T('看星星就是看過去', 'Stargazing is looking into the past')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('望遠鏡的畫面', 'Telescope view')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="lensbar" id="lensbar" role="group" aria-label="${T('四副宇宙眼鏡', 'Four pairs of cosmic glasses')}"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖：顏色、位置和大小是畫出來的', 'Illustration: colours, positions and sizes are drawn for fun')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('星光的三個祕密', 'Three starlight secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🌈</div><h3>${T('光也有看不見的顏色', 'Light has colours we cannot see')}</h3><p>${T('彩虹紅色的外面還有紅外線、無線電波，紫色的外面還有紫外線、X 射線。眼睛只看得到中間一小段，所以天文學家要用好多種望遠鏡，有些還得送上太空，因為大氣層會擋住 X 射線和大部分的紅外線。', 'Beyond the red end of a rainbow are infrared and radio waves; beyond the violet are ultraviolet and X-rays. Our eyes see only a small slice in the middle, so astronomers use many kinds of telescope, and some must go to space because the air blocks X-rays and most infrared.')}</p></article>
            <article><div class="ico">⏳</div><h3>${T('看星星就是看過去', 'Stargazing is looking into the past')}</h3><p>${T('光一秒鐘可以跑大約 30 萬公里，可是宇宙太大了：月光要 1 秒多、陽光要 8 分多鐘，比鄰星的光要跑 4 年多，仙女座星系的光要跑 250 萬年才到你的眼睛。', 'Light travels about 300,000 km every second, but space is enormous: moonlight takes just over a second, sunlight over 8 minutes, light from Proxima Centauri over 4 years and light from the Andromeda Galaxy 2.5 million years to reach your eyes.')}</p></article>
            <article><div class="ico">⭐</div><h3>${T('北極星幾乎不會動', 'Polaris barely moves')}</h3><p>${T('北極星剛好在地球自轉軸指的方向附近，整片星空繞著它轉，它卻幾乎待在原地，所以古時候的人用它認北方。它不是最亮的星喔！從北斗七星的勺口往外延長大約 5 倍就找得到。', 'Polaris sits almost exactly where Earth’s spin axis points, so the whole sky turns around it while it stays nearly still. That is why people have long used it to find north. It is not the brightest star! Go about 5 times the pointer gap out from the Big Dipper to find it.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${T('這個實驗遊戲來自三集節目', 'This experiment game goes with three episodes')}</h2>
            <ul class="eps">${EPS.map((e) => `<li><a href="${e[3]}"><b>${e[0]}</b> ${lang ? e[2] : e[1]}</a></li>`).join('')}</ul>
            <p>${T('隱形的光、克卜勒超新星的合照、從哥白尼到哈伯的天文故事，還有北斗七星和仙后座。', "Invisible light, Kepler's supernova team photo, the story of astronomy from Copernicus to Hubble, and the Big Dipper and Cassiopeia.")}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的星星天文台島聽故事', 'Listen on Star Observatory Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d');
    canvas.style.touchAction = tab === 'glass' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e);
      if (tab === 'glass') {
        ac();
        if (gm.stage === 'ready' && !launchPhase()) { moveAim(x, y); startLevel(); }
        else if (gm.stage === 'ready') { startLevel(); return; }
        if (gm.stage !== 'play' || gm.demo) return;
        if (launchPhase()) { releaseScope(); return; }
        drag = { glass: true }; moveAim(x, y); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } return;
      }
      if (tm.step === 'ruler' && !tm.spin) {
        const r = rulerFrom(x, y), m = M.star('merak'), d = M.star('dubhe'), ux = (d.x - m.x) / M.POINTER_GAP, uy = (d.y - m.y) / M.POINTER_GAP;
        const off = Math.abs((x - d.x) * -uy + (y - d.y) * ux);   // 離量尺的線多遠
        if (off < Math.max(28, 34 / cam.s) && r > -1.5 && r < 9) { ac(); drag = { ruler: true }; tm.dragging = true; setRuler(r); canvas.setPointerCapture(e.pointerId); return; }
      }
      tap(pickAt(x, y));
    };
    canvas.onpointermove = (e) => {
      if (!drag) return; const [x, y] = toWorld(e);
      if (drag.glass) moveAim(x, y); else if (drag.ruler) setRuler(rulerFrom(x, y));
    };
    canvas.onpointerup = canvas.onpointercancel = () => { if (drag?.ruler) release(); drag = null; };
    canvas.onkeydown = (e) => {
      const k = e.key;
      if (tab === 'glass') return;   // 宇宙眼鏡挑戰的鍵盤在下面的 window 監聽
      if (tm.step === 'ruler') {
        if (k === 'ArrowRight' || k === 'ArrowUp') { ac(); setRuler(tm.ruler + 0.25); e.preventDefault(); }
        else if (k === 'ArrowLeft' || k === 'ArrowDown') { ac(); setRuler(tm.ruler - 0.25); e.preventDefault(); }
        else if (k === 'Enter' || k === ' ') { release(); e.preventDefault(); }
      } else if ((k === 'Enter' || k === ' ') && tm.hint) { const h = tm.hint; tm.hint = null; tap(things().find((t) => t.id === h.id)); e.preventDefault(); }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  let timeKey = '';
  // 宇宙眼鏡挑戰的鍵盤：方向鍵移動瞄準框、1–4 換眼鏡、空白鍵或 Enter 開始／放出望遠鏡
  const ARROW = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  window.addEventListener('keydown', (e) => {
    if (tab !== 'glass' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, inUi = t.closest && t.closest('a, summary, [role=tab], .switch, .panel, input');
    const b = Object.keys(BAND).find((id) => BAND[id].key === e.key);
    if (b && !(t.closest && t.closest('input'))) { setBand(b); e.preventDefault(); return; }
    if (inUi) return;
    if (ARROW[e.key] && gm.stage === 'play' && !gm.demo) { ac(); gm.keys.x = ARROW[e.key][0] || gm.keys.x; gm.keys.y = ARROW[e.key][1] || gm.keys.y; if (ARROW[e.key][0]) gm.keys.x = ARROW[e.key][0]; if (ARROW[e.key][1]) gm.keys.y = ARROW[e.key][1]; e.preventDefault(); return; }
    if (e.key === ' ' || e.key === 'Enter') {
      if (gm.stage === 'play' && launchPhase()) { releaseScope(); e.preventDefault(); }
      else if (gm.stage === 'ready' && (t === document.body || t === canvas)) { startLevel(); e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') gm.keys.x = 0;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') gm.keys.y = 0;
  });
  window.addEventListener('blur', () => { gm.keys = { x: 0, y: 0 }; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'glass') { stepGlass(dt); drawGlass(); } else { stepTime(dt); drawTime(); }
      screen();
      if (tab === 'glass') {
        // 愛心、照片數、發射階段變了就重畫面板；隊長的話每一格都對一下
        const key = `${gm.stage}|${gm.s.photos}|${gm.s.hearts}|${launchPhase()}`;
        if (key !== panelKey) renderPanel(); else updateTalk();
        renderBar();
      } else {
        const key = `t|${tm.noteT > 0}`;
        if (key !== timeKey) { timeKey = key; updateTalk(); }
      }
    }
    requestAnimationFrame(frame);
  }
  buildLayers();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__starlight = { gm, tm, M, setTab, setBand, moveAim, startLevel, retry, demo, selectLevel, releaseScope, tap: (id) => tap(things().find((t) => t.id === id)), setRuler, release, spinNight, tapW, openCapsule, replayTime, play(i) { if (i !== undefined) { gm.lv = i; } resetLevel(); startLevel(); gm.auto = true; }, get records() { return records; }, get best() { return best; }, get capsules() { return capsules; }, get cam() { return cam; }, get lang() { return lang; } };
})();
