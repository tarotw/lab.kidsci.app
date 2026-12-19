'use strict';
// 長頸鹿的血壓挑戰——當長頸鹿的心臟和血管指揮官：抬頭吃高處的葉子（心臟要用力把血打上去）、
// 低頭喝水（頭比心臟低，液柱的壓力反過來往腦袋壓，要用護腦網擋住）、慢慢抬頭（太快會頭暈）、
// 一邊喝水一邊防獅子、脖擊比賽、最後重現 2025 年的長頸鹿喝水血壓研究。
// 再到長頸鹿研究站：液柱壓力（舊實驗「長頸鹿低頭的壓力」）、藍黑舌頭、天然抗荷服、四種長頸鹿、侏儒長頸鹿、沉默的滅絕。
// 規則和數字來自 headpres-model.js。
(() => {
  const C = window.CONFIG, M = window.HeadpresModel;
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
  const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
  const sgn = (v, d = 1) => `${v > 0.04 ? '+' : v < -0.04 ? '−' : ''}${Math.abs(v).toFixed(d)}`;

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    leaves: { ico: '🌿', name: ['樹頂的嫩葉', 'Treetop leaves'], short: ['吃葉子', 'Leaves'] },
    drink: { ico: '💧', name: ['低頭喝水', 'Head down to drink'], short: ['喝水', 'Drink'] },
    lion: { ico: '🦁', name: ['水邊的獅子', 'Lion at the waterhole'], short: ['獅子', 'Lion'] },
    neck: { ico: '💥', name: ['脖擊比賽', 'The necking contest'], short: ['脖擊', 'Necking'] },
    study: { ico: '🔬', name: ['乾季的水塘：真實的血壓研究', 'Dry-season waterhole: the real blood-pressure study'], short: ['真實研究', 'Study'] },
  };
  const READY = {
    leaves: ['你是長頸鹿的<b>心臟和血管指揮官</b>！按住<b>⬆ 抬頭／⬇ 低頭</b>（或在畫面上拖長頸鹿的頭）去吃<b>發亮的葉子</b>。左上角是<b>腦的血壓</b>，要留在<b>綠色</b>裡。頭抬得越高，心臟要越用力；<b>一下子抬太快</b>，心臟跟不上，腦缺血就會頭暈！', 'You are the giraffe’s <b>heart and blood-vessel commander</b>! Hold <b>⬆ Up / ⬇ Down</b> (or drag the giraffe’s head on the screen) to eat the <b>glowing leaves</b>. Top left is the <b>brain’s blood pressure</b>: keep it in the <b>green</b>. The higher the head, the harder the heart must pump; <b>lift too fast</b> and the heart cannot keep up, so the brain runs short of blood and you get dizzy!'],
    drink: ['口渴了！把頭<b>低到水面</b>喝水。注意：頭一低過<b>粉紅色的心臟線</b>，一整條血就往腦袋壓下來。這時要<b>按住 🛡️ 護腦網</b>（奇蹟網＋瓣膜）擋住；頭回到心臟線上面就<b>放開</b>。喝飽以後慢慢抬頭、站穩。', 'You are thirsty! Lower your head <b>to the water</b>. Careful: once the head drops below the <b>pink heart line</b>, a whole column of blood presses down into the head. <b>Hold 🛡️ Brain shield</b> (the wonder net and valves) to hold it back, and <b>let go</b> when the head is back above the heart line. When you have drunk enough, lift slowly and stand steady.'],
    lion: ['水邊的草叢裡<b>躲著獅子</b>！頭低著的時候看不到牠，牠會慢慢靠近。草在動、右上角的 🦁 條變紅，就<b>慢慢抬頭</b>看一看，獅子就不敢動。要喝 9 秒的水，不要被偷襲，也不要抬太快頭暈喔！', 'A <b>lion is hiding</b> in the grass by the water! While your head is down you cannot see it, and it creeps closer. When the grass moves and the 🦁 bar turns red, <b>lift your head slowly</b> and look, and the lion freezes. Drink for 9 seconds without being ambushed, and do not lift so fast that you get dizzy!'],
    neck: ['兩隻公長頸鹿在比<b>脖擊</b>：用脖子和頭上的角甩向對手。地上的圈<b>變綠</b>（對手走近）就按 <b>💥 甩脖子</b>；甩下去時頭一下子低過心臟，要<b>按住 🛡️</b>，甩回來時<b>放開</b>。甩空了對手會趁機頂你，先打中 3 次就贏！', 'Two male giraffes are <b>necking</b>: swinging their necks and horns at each other. When the ring on the ground <b>turns green</b> (your rival steps close), press <b>💥 Swing</b>. On the way down your head drops below your heart, so <b>hold 🛡️</b>, and <b>let go</b> on the way back up. Miss and your rival hits back. First to 3 hits wins!'],
    study: ['真實的研究！科學家在南非給長頸鹿裝上<b>血壓感測器</b>，看牠們低頭喝水時發生什麼事。乾季到了，先<b>按住 🏃 跑</b>到遠方的水塘（腳比心臟低快 2 公尺，腳的血壓很高，靠<b>緊繃的皮膚</b>擋住）；再一邊防獅子一邊喝 8 秒水。研究發現<b>喝水時血壓又會升回來</b>，腦的血壓會靠近紅線，要小心！', 'A real study! Scientists in South Africa fitted giraffes with <b>blood-pressure sensors</b> to see what happens when they lower their heads to drink. It is the dry season, so first <b>hold 🏃 Run</b> to a distant waterhole (your hooves are almost 2 m below your heart, so the pressure in your feet is huge, and <b>tight skin</b> holds it in); then drink for 8 seconds while watching for lions. The study found that <b>blood pressure rises again while drinking</b>, pushing the brain close to the red line, so be careful!'],
  };
  const FAIL = {
    faint: ['<b>頭暈倒下了！</b>頭抬得太快（或抬頭時還按著護腦網），心臟來不及把血打上去，腦缺血。', '<b>You fainted!</b> The head went up too fast (or the brain shield was still on), so the heart could not push the blood up in time and the brain ran short.'],
    flood: ['<b>腦袋脹脹的！</b>頭比心臟低，整條血往腦袋壓，太多壓力衝進腦。', '<b>Your head is throbbing!</b> With the head below the heart, the whole column of blood pressed down and too much pressure rushed into the brain.'],
    lion: ['<b>被獅子偷襲了！</b>（還好長頸鹿踢了一腳，逃走了。）頭一直低著喝水，看不到獅子靠近。', '<b>Ambushed by the lion!</b> (Luckily the giraffe kicked and got away.) With your head down drinking, you could not see it coming.'],
    rival: ['<b>對手贏了！</b>牠比你先頂到 3 次。', '<b>Your rival won!</b> It landed 3 hits first.'],
    hungry: ['<b>時間到，還好餓！</b>', '<b>Time is up, and you are still hungry!</b>'],
    thirsty: ['<b>時間到，水還沒喝完！</b>', '<b>Time is up, and you have not finished drinking!</b>'],
  };
  const REC = {
    heart: { ico: '❤️', name: ['兩倍血壓的心臟', 'A double-pressure heart'], text: ['長頸鹿的頭比心臟高 1.5 到 3 公尺。血每往上 1 公尺，就要多大約 <b>77 mmHg</b> 的壓力才推得上去，所以長頸鹿心臟附近的血壓大約 <b>200–250 mmHg</b>，是人（大約 100）的<b>兩倍多</b>，心臟的肌肉也特別厚。', 'A giraffe’s head is 1.5 to 3 metres above its heart. Every metre the blood climbs needs about <b>77 mmHg</b> more pressure, so blood pressure near a giraffe’s heart is about <b>200–250 mmHg</b>, <b>more than twice</b> a person’s (about 100), and its heart muscle is especially thick.'], how: ['過第 1 關', 'Clear level 1'], date: ['2×', '2×'] },
    rete: { ico: '🕸️', name: ['奇蹟網和瓣膜', 'Wonder net and valves'], text: ['頭比心臟低時，液柱的壓力反過來往腦袋壓。長頸鹿腦袋下面有一團細細的網狀血管，叫<b>奇蹟網</b>，研究認為它能緩和血壓的變化；頸靜脈裡有<b>瓣膜</b>，不讓血倒流回頭；腦裡的小血管也會<b>收緊</b>。科學家還在研究每一樣到底多重要。', 'With the head below the heart, the column of blood presses towards the brain. Under a giraffe’s brain is a tangle of fine vessels called the <b>wonder net</b> (rete mirabile), thought to soften swings in pressure; the jugular veins have <b>valves</b> that stop blood flowing back; and small vessels in the head can <b>tighten</b>. Scientists are still working out how much each one matters.'], how: ['過第 2 關', 'Clear level 2'], date: ['🛡️', '🛡️'] },
    lion: { ico: '🦁', name: ['喝水最危險', 'Drinking is the risky part'], text: ['長頸鹿喝水時要<b>張開前腳、把頭低到地面</b>，看不到四周，是最容易被獅子攻擊的時候。所以牠們常常喝幾口就抬頭看看，也會等同伴在旁邊。長頸鹿從植物裡也能得到不少水分，不一定每天都要喝水。', 'To drink, a giraffe must <b>splay its front legs and lower its head to the ground</b>, unable to look around. That is when lions are most likely to attack, so giraffes often take a few sips, then lift their heads to look, and drink near others. They also get a lot of water from plants, so they do not have to drink every day.'], how: ['過第 3 關', 'Clear level 3'], date: ['👀', '👀'] },
    neck: { ico: '💥', name: ['脖擊', 'Necking'], text: ['公長頸鹿會用<b>脖擊</b>比力氣：把長脖子當鐵鎚，用頭上的角（皮骨角）甩向對方。贏的公長頸鹿比較有機會和母長頸鹿在一起。1996 年有科學家提出長脖子一部分是為了打架（<b>性擇</b>），也有人認為主要是為了吃高處的葉子，到現在還在爭論。', 'Male giraffes test their strength by <b>necking</b>: swinging their long necks like hammers and hitting with the horn-like ossicones on their heads. Winners are more likely to mate. In 1996 scientists suggested long necks evolved partly for fighting (<b>sexual selection</b>); others think reaching high leaves mattered more. The debate is not settled.'], how: ['過第 4 關', 'Clear level 4'], date: ['VS', 'VS'] },
    study: { ico: '🔬', name: ['2025 喝水研究', 'The 2025 drinking study'], text: ['2025 年發表的研究在南非量長頸鹿喝水時的血壓：頭要從高處低下 <b>3 到 5 公尺</b>。頭低下去時，<b>心臟高度的血壓先降下來</b>；喝水時<b>又升回原來的高度</b>（科學家認為是吞下去的水團壓到了頸靜脈）；頭裡的小血管有很強的收縮反應，保護微血管。', 'A study published in 2025 measured blood pressure in drinking giraffes in South Africa: the head drops <b>3 to 5 metres</b>. As the head went down, <b>blood pressure at heart level fell</b>; while drinking it <b>rose back to where it started</b> (the researchers think swallowed boluses of water press on the jugular veins); and small vessels in the head tightened strongly, protecting the capillaries.'], how: ['過第 5 關', 'Clear level 5'], date: ['2025', '2025'] },
    oops: { ico: '😵', name: ['頭暈和腦脹', 'Dizzy and throbbing'], text: ['人從躺著一下子站起來，有時也會眼前一黑——血還沒跟上。長頸鹿一天要低頭、抬頭很多次，身體有好幾套保護機制，所以平常不會這樣。遊戲裡的昏倒和腦脹是誇張的。', 'When people stand up too quickly, everything can go dark for a moment: the blood has not caught up. Giraffes raise and lower their heads many times a day and have several protective systems, so normally this does not happen. The fainting and throbbing in the game are exaggerated.'], how: ['失敗一次（失敗也能拿到）', 'Fail once (you get this even for failing)'], date: ['😵', '😵'] },
    column: { ico: '📏', name: ['液柱壓力', 'The liquid column'], text: ['血像一根液體柱子。頭比心臟<b>高</b> h 公尺，頭那裡的壓力就<b>少</b> ρgh；頭比心臟<b>低</b>，就<b>多</b> ρgh。血液 1 公尺大約 10.3 kPa（77 mmHg）。頭和心臟<b>一樣高</b>時這一項是 0，可是血壓不是 0！換成比較輕的水，數字會小一點。', 'Blood behaves like a column of liquid. If the head is h metres <b>above</b> the heart, the pressure there is <b>lower</b> by ρgh; if it is <b>below</b>, it is <b>higher</b> by ρgh. One metre of blood is about 10.3 kPa (77 mmHg). At <b>equal height</b> this term is 0, but blood pressure is not 0! Lighter water gives slightly smaller numbers.'], how: ['研究站：液柱壓力', 'Lab: liquid column'], date: ['ρgh', 'ρgh'] },
    tongue: { ico: '👅', name: ['藍黑色的舌頭', 'The blue-black tongue'], text: ['長頸鹿的舌頭大約 <b>45–50 公分</b>長，前段是<b>深藍黑色</b>。科學家猜深色可以<b>防曬</b>（牠一天花很多時間吃東西），但還沒確定——住在森林裡的親戚㺢㹢狓舌頭也很深。舌頭很靈活、表面有硬硬的突起，可以繞過刺把葉子捲進嘴裡。', 'A giraffe’s tongue is about <b>45–50 cm</b> long, and the front part is <b>dark blue-black</b>. Scientists suspect the dark colour works as <b>sunscreen</b> (giraffes spend many hours a day eating), but this is not proven: the okapi, a forest relative, has a dark tongue too. The nimble tongue, with tough bumps on its surface, curls round thorns and pulls leaves in.'], how: ['研究站：藍黑舌頭', 'Lab: blue-black tongue'], date: ['45–50 cm', '45–50 cm'] },
    gsuit: { ico: '🧦', name: ['天然抗荷服', 'A natural G-suit'], text: ['長頸鹿的蹄比心臟低將近 2 公尺，腳的血壓非常高，為什麼腳不會腫？1987 年的研究發現，牠的腿有<b>又厚又緊的皮膚和筋膜</b>，像飛行員穿的<b>抗荷服</b>一樣把腿包緊；小血管也會收緊、不容易漏出液體。', 'A giraffe’s hooves are nearly 2 m below its heart, so the blood pressure in its feet is very high. Why don’t its legs swell? A 1987 study found <b>thick, tight skin and connective tissue</b> wrap the legs like a pilot’s <b>G-suit</b>, and small vessels tighten so less fluid leaks out.'], how: ['研究站：天然抗荷服', 'Lab: natural G-suit'], date: ['G', 'G'] },
    species: { ico: '🦒', name: ['四種長頸鹿', 'Four giraffe species'], text: ['2016 年的 DNA 研究發現長頸鹿其實是<b>四種</b>：北方長頸鹿、網紋長頸鹿、馬賽長頸鹿和南方長頸鹿；2025 年 IUCN 正式承認。斑紋也有祕密：2018 年的研究發現，小長頸鹿斑點的<b>形狀</b>有一部分像媽媽。', 'A 2016 DNA study found there are really <b>four</b> giraffe species: northern, reticulated, Masai and southern, and the IUCN officially recognised them in 2025. Coats hold secrets too: a 2018 study found the <b>shape</b> of a calf’s spots is partly like its mother’s.'], how: ['研究站：四種長頸鹿', 'Lab: four species'], date: ['4', '4'] },
    dwarf: { ico: '🤏', name: ['侏儒長頸鹿', 'Dwarf giraffes'], text: ['2020 年科學家發表：在烏干達（Gimli）和納米比亞（Nigel）看到兩隻<b>腿特別短</b>的野生長頸鹿，脖子卻是正常的長度，像是<b>骨骼發育不良</b>。科學家從照片量出牠們腿骨的比例。', 'In 2020 scientists reported two wild giraffes, Gimli in Uganda and Nigel in Namibia, with <b>unusually short legs</b> but normal-length necks, signs of <b>skeletal dysplasia</b>. The scientists measured their leg-bone proportions from photographs.'], how: ['研究站：侏儒長頸鹿', 'Lab: dwarf giraffes'], date: ['2020', '2020'] },
    silent: { ico: '📉', name: ['沉默的滅絕', 'The silent extinction'], text: ['因為棲地變小、盜獵、乾旱和戰亂，1985 到 2015 年非洲的長頸鹿少了大約 <b>4 成</b>，很少人注意到，被叫作<b>「沉默的滅絕」</b>。保護區、把長頸鹿搬到安全的地方、仔細數一數，讓有些族群又變多了；2025 年估計大約 <b>14 萬隻</b>（數得比以前準）。', 'Because of shrinking habitat, poaching, drought and conflict, Africa’s giraffes fell by about <b>40%</b> between 1985 and 2015, a decline so quiet it was called the <b>“silent extinction”</b>. Protected areas, moving giraffes to safe places and careful counting have helped some populations grow again; the 2025 estimate is about <b>140,000</b> (counted more accurately than before).'], how: ['研究站：沉默的滅絕', 'Lab: silent extinction'], date: ['14萬', '140k'] },
  };
  const ST_TEXT = {
    column: { ico: '📏', name: ['液柱壓力', 'Liquid column'] },
    tongue: { ico: '👅', name: ['藍黑舌頭', 'Blue tongue'] },
    gsuit: { ico: '🧦', name: ['天然抗荷服', 'Natural G-suit'] },
    species: { ico: '🦒', name: ['四種長頸鹿', 'Four species'] },
    dwarf: { ico: '🤏', name: ['侏儒長頸鹿', 'Dwarf giraffes'] },
    silent: { ico: '📉', name: ['沉默的滅絕', 'Silent extinction'] },
  };
  const STATIONS = ['column', 'tongue', 'gsuit', 'species', 'dwarf', 'silent'];
  const SP_TEXT = {
    northern: { name: ['北方長頸鹿', 'Northern giraffe'], tip: ['大塊的栗色斑、白線比較寬，<b>膝蓋以下白白的沒有斑點</b>。', 'Big chestnut patches with wider pale lines, and <b>plain white lower legs</b>.'] },
    reticulated: { name: ['網紋長頸鹿', 'Reticulated giraffe'], tip: ['深紅褐色的大塊，中間是<b>細細的白線，像一張網</b>。', 'Dark red-brown blocks separated by <b>thin white lines, like a net</b>.'] },
    masai: { name: ['馬賽長頸鹿', 'Masai giraffe'], tip: ['斑點邊緣<b>鋸齒狀</b>，像葡萄葉或星星。', 'Spots with <b>jagged edges</b>, like vine leaves or stars.'] },
    southern: { name: ['南方長頸鹿', 'Southern giraffe'], tip: ['斑點比較<b>圓</b>、像有花心，<b>連腳上都有斑點</b>。', '<b>Rounded</b>, blotchy spots, some with paler centres, <b>right down the legs</b>.'] },
  };
  const LEG_TEXT = {
    loose: { ico: '🧺', name: ['鬆鬆的皮膚', 'Loose skin'], who: ['假如長頸鹿的皮像我們一樣鬆', 'If a giraffe’s skin were loose like ours'] },
    giraffe: { ico: '🦒', name: ['長頸鹿的緊皮膚', 'Giraffe’s tight skin'], who: ['又厚又緊的皮膚和筋膜', 'Thick, tight skin and connective tissue'] },
    gsuit: { ico: '🧑‍✈️', name: ['飛行員抗荷服', 'Pilot’s G-suit'], who: ['會充氣把腿包緊的褲子', 'Trousers that inflate to squeeze the legs'] },
  };
  const SILENT_TEXT = {
    habitat: { ico: '🏘️', name: ['農田和城鎮越來越多，長頸鹿住的地方變小', 'Farms and towns spread, and giraffe habitat shrinks'] },
    park: { ico: '🏞️', name: ['設立保護區，有巡守員保護', 'Protected areas with rangers'] },
    poach: { ico: '🪤', name: ['盜獵：為了肉和尾巴毛偷偷獵長頸鹿', 'Poaching giraffes for meat and tail hair'] },
    move: { ico: '🚚', name: ['把長頸鹿搬到安全、從前住過的地方', 'Moving giraffes to safe places where they once lived'] },
    drought: { ico: '☀️', name: ['乾旱變多，水和樹葉不夠', 'More droughts, with too little water and leaves'] },
    count: { ico: '📸', name: ['用照片認斑紋，仔細數有幾隻', 'Counting giraffes by photographing their spots'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-headpres-records', []).filter((k) => REC[k]);
  let best = load('kidsci-headpres-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-headpres-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const autoUnlocked = new Set();
  const cg = { lv: 0, s: M.start(0), stage: 'ready', up: false, down: false, kUp: false, kDown: false, shield: false, kShield: false, run: false, kRun: false, swingReq: false, drag: null,
    demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, result: null, flash: 0, beatT: 0, beat: 0, splash: 0, hitT: 0, rivalSwing: 0 };
  const rs = { st: 'column', col: { r: 0, h: 0, ans: null, rho: M.RHO, wq: null }, tg: { got: [], ouch: 0, quiz: null, anim: null }, lg: { tried: {}, sel: null, t: 0, quiz: null },
    sp: { i: 0, ans: null, pick: null }, dw: { q: 0, pick: null }, si: { i: 0, pick: null } };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-headpres-records', records);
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
  function hiss(f0, f1, dur, gain, delay = 0, q = 0.8) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.4, 0.18, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  const lubdub = (g = 0.06) => { tone('sine', 70, 45, 0.12, g); tone('sine', 85, 55, 0.1, g * 0.7, 0.16); };
  const munch = () => { hiss(1800, 900, 0.07, 0.06); hiss(1500, 700, 0.07, 0.05, 0.12); };
  const slurp = () => { tone('sine', 300, 700, 0.12, 0.06); hiss(900, 1800, 0.1, 0.03, 0.02, 2); };
  const whoosh = () => hiss(300, 2400, 0.4, 0.12);
  const thud = () => { tone('sine', 120, 45, 0.3, 0.25); hiss(1200, 300, 0.25, 0.12); };
  const rustle = () => { for (let i = 0; i < 4; i++) hiss(2600, 1800, 0.12, 0.05, i * 0.09, 1.5); };
  const growl = () => { tone('sawtooth', 90, 70, 0.9, 0.08); hiss(400, 200, 0.8, 0.06); };
  const hoof = () => tone('sine', 110, 60, 0.08, 0.1);
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }
  const wrongSnd = () => { tone('square', 220, 160, 0.2, 0.05); buzz(30); };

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
  function fit(str, x, y, maxW, o = {}) { let size = o.size || 14; ctx.font = `${o.weight || 800} ${size}px ${FONT}`; const w = ctx.measureText(str).width; if (w > maxW) size = Math.max(9, size * maxW / w); text(str, x, y, { ...o, size }); }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function chip(str, x, y, { align = 'left', size = 13, color = '#fff', bg = 'rgba(8,14,24,.72)', maxW = 9999 } = {}) {
    ctx.font = `800 ${size}px ${FONT}`; let tw = ctx.measureText(str).width; if (tw > maxW - 16) { size = Math.max(9, size * (maxW - 16) / tw); ctx.font = `800 ${size}px ${FONT}`; tw = ctx.measureText(str).width; }
    const w = tw + 16, h = size + 10;
    const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    ctx.fillStyle = bg; rrect(x0, y, w, h, h / 2); ctx.fill();
    text(str, x0 + w / 2, y + h / 2 + 0.5, { size, color, outline: null });
    return w;
  }
  /** 飄出來的字：大字還在時不出小字；大字出現時把小字拿掉；小字最多兩個，新的排在舊的下面。 */
  function floatText(str, px, py, big = false) {
    const box = $('#float'); if (!box) return;
    let live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    if (!big && live.some((el) => el.classList.contains('big'))) return;
    if (big) { live.forEach((el) => el.remove()); live = []; }
    while (live.length >= 2) live.shift().remove();
    const el = document.createElement('span'); el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(px, 110, cw - 110)}px`; el.style.top = `${clamp(py, 150, Math.max(150, ch - 80)) + live.length * 38}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.2; }
      else if (p.kind === 'drop' || p.kind === 'leaf') { p.vy += 300 * dt; }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'drop') { ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = '#9fdcff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'leaf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = '#7fd36a'; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.5, 0, 0, 7); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'ring') { const k = 1 - a; ctx.globalAlpha = a * 0.9; ctx.strokeStyle = p.col || '#bfe9ff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * (0.3 + k * 1.6), p.r * (0.3 + k * 1.6) * 0.35, 0, 0, 7); ctx.stroke(); }
      else if (p.kind === 'dust') { ctx.globalAlpha = a * 0.6; ctx.fillStyle = '#d9b980'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1.5 - a), 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd56a', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }

  // ---------- 世界座標（公尺）→ 畫面 ----------
  const VW = 8.2, VH = 5.25;
  let S = 40, ox = 0, gy = 0, scroll = 0;
  function layout() { S = Math.min(cw / VW, (ch - 64) / VH); ox = (cw - VW * S) / 2; gy = ch - 16; }
  const sx = (x) => ox + x * S, sy = (y) => gy - y * S;
  const GX = 2.15;   // 長頸鹿站的位置
  /** 長頸鹿的骨架：h＝頭比心臟高幾公尺。 */
  function geo(h, x0 = GX, flip = 1) {
    const drop = clamp(-h - 0.4, 0, 1.2) * 0.35, heartY = 2.0 - drop;
    const nb = { x: x0 + 0.72 * flip, y: heartY + 0.55 }, NL = 2.1;
    const dy = clamp(heartY + h - nb.y, -NL * 0.99, NL * 0.99), th = Math.asin(dy / NL);
    const head = { x: nb.x + Math.cos(th) * NL * flip, y: nb.y + dy };
    return { drop, heartY, heart: { x: x0 + 0.5 * flip, y: heartY }, nb, head, th, NL };
  }
  const leafPos = (h) => { const g = geo(h); return { x: g.head.x + 0.28, y: g.head.y + 0.05 }; };

  // ---------- 畫長頸鹿 ----------
  const COAT = '#e2b46a', PATCH = '#8a4a22', MANE = '#6b3a1a';
  function patches(cx, cy, rx, ry, seed, col = PATCH) {
    const r = M.rng(seed);
    ctx.fillStyle = col;
    const n = 7, cs = (rx * 2) / n;
    for (let i = 0; i < n + 1; i++) for (let j = 0; j < 4; j++) {
      const px = cx - rx + i * cs + (r() - 0.5) * cs * 0.4 + (j % 2) * cs * 0.5, py = cy - ry + j * (ry * 2 / 3.4) + (r() - 0.5) * cs * 0.3, k = cs * 0.42;
      ctx.beginPath();
      for (let a = 0; a < 6; a++) { const ang = a / 6 * Math.PI * 2 + r() * 0.5, rr = k * (0.7 + r() * 0.4); ctx[a ? 'lineTo' : 'moveTo'](px + Math.cos(ang) * rr, py + Math.sin(ang) * rr * 0.85); }
      ctx.closePath(); ctx.fill();
    }
  }
  /** 一隻長頸鹿（側面）。o：{ h, x0, flip, legs:'stand'|'run'|'splay'|'sit', ph, tilt, coat, patch, seed, sh, dizzy, flood, tongue } */
  function giraffe(o) {
    const flip = o.flip || 1, g = geo(o.h, o.x0, flip), x0 = o.x0, k = S;
    const coat = o.coat || COAT, patch = o.patch || PATCH;
    ctx.save();
    if (o.tilt) { ctx.translate(sx(x0), sy(0)); ctx.rotate(o.tilt); ctx.translate(-sx(x0), -sy(0)); }
    const by = g.heartY + 0.22, bodyRX = 1.05, bodyRY = 0.48;
    const hipX = x0 - 0.72 * flip, shX = x0 + 0.58 * flip;
    // 腳
    const leg = (hx, hy, fx, far, phase) => {
      ctx.strokeStyle = far ? '#b98a4c' : coat; ctx.lineWidth = 0.15 * k; ctx.lineCap = 'round';
      const kx = (hx + fx) / 2 + (o.legs === 'run' ? Math.sin(phase) * 0.12 : 0) * flip, ky = (hy + 0) / 2 + 0.05;
      ctx.beginPath(); ctx.moveTo(sx(hx), sy(hy)); ctx.lineTo(sx(kx), sy(ky)); ctx.lineTo(sx(fx), sy(0.06)); ctx.stroke();
      ctx.fillStyle = '#3b2413'; ctx.beginPath(); ctx.ellipse(sx(fx), sy(0.04), 0.09 * k, 0.05 * k, 0, 0, 7); ctx.fill();
    };
    const ph = o.ph || 0, run = o.legs === 'run';
    const spl = o.legs === 'splay' ? g.drop / 0.385 : 0;
    const sw = (p) => (run ? Math.sin(ph + p) * 0.45 : 0);
    if (o.legs === 'sit') {
      ctx.fillStyle = '#b98a4c'; ctx.beginPath(); ctx.ellipse(sx(x0), sy(0.25), 1.1 * k, 0.18 * k, 0, 0, 7); ctx.fill();
    } else {
      leg(hipX + 0.12 * flip, by - 0.15, hipX + (0.1 + sw(2)) * flip, true, ph + 2);
      leg(shX - 0.1 * flip, by - 0.2, shX + (-0.05 + sw(1) + spl * 0.55) * flip, true, ph + 1);
    }
    // 尾巴
    ctx.strokeStyle = coat; ctx.lineWidth = 0.05 * k; ctx.beginPath(); ctx.moveTo(sx(x0 - 1.0 * flip), sy(by + 0.15)); ctx.quadraticCurveTo(sx(x0 - 1.25 * flip), sy(by - 0.2), sx(x0 - 1.18 * flip), sy(by - 0.75 + (run ? Math.sin(ph * 2) * 0.1 : 0))); ctx.stroke();
    ctx.fillStyle = '#2a1608'; ctx.beginPath(); ctx.ellipse(sx(x0 - 1.18 * flip), sy(by - 0.82), 0.05 * k, 0.12 * k, 0, 0, 7); ctx.fill();
    // 身體
    const bodyY = o.legs === 'sit' ? 0.55 : by;
    ctx.save();
    ctx.translate(sx(x0), sy(bodyY)); ctx.rotate(-0.12 * flip);
    ctx.beginPath(); ctx.ellipse(0, 0, bodyRX * k, bodyRY * k, 0, 0, 7); ctx.fillStyle = coat; ctx.fill();
    ctx.clip(); patches(0, 0, bodyRX * k, bodyRY * k, o.seed || 5, patch);
    ctx.restore();
    // 脖子（從身體前上方到頭）
    const nb = o.legs === 'sit' ? { x: g.nb.x, y: g.nb.y - (by - 0.55) } : g.nb;
    const hd = o.legs === 'sit' ? { x: g.head.x, y: g.head.y - (by - 0.55) } : g.head;
    const nx = hd.x - nb.x, ny = hd.y - nb.y, nl = Math.hypot(nx, ny) || 1, px = -ny / nl, py = nx / nl;
    const w0 = 0.27, w1 = 0.11;
    ctx.beginPath();
    ctx.moveTo(sx(nb.x + px * w0 - 0.25 * flip), sy(nb.y + py * w0 - 0.15));
    ctx.lineTo(sx(hd.x + px * w1), sy(hd.y + py * w1));
    ctx.lineTo(sx(hd.x - px * w1), sy(hd.y - py * w1));
    ctx.lineTo(sx(nb.x - px * w0 + 0.1 * flip), sy(nb.y - py * w0 - 0.3));
    ctx.closePath(); ctx.fillStyle = coat; ctx.fill();
    ctx.save(); ctx.clip();
    const r = M.rng((o.seed || 5) + 9); ctx.fillStyle = patch;
    for (let i = 0; i < 9; i++) { const f = (i + 0.5) / 9, cx = lerp(nb.x, hd.x, f), cy = lerp(nb.y, hd.y, f), w = lerp(w0, w1, f); for (const s of [-0.5, 0.5]) { ctx.beginPath(); ctx.ellipse(sx(cx + px * w * s + (r() - 0.5) * 0.05), sy(cy + py * w * s), w * 0.42 * k, w * 0.32 * k, Math.atan2(-ny, nx * flip), 0, 7); ctx.fill(); } }
    ctx.restore();
    // 鬃毛
    ctx.strokeStyle = MANE; ctx.lineWidth = 0.06 * k; ctx.beginPath(); ctx.moveTo(sx(nb.x + px * w0 * (flip > 0 ? 1 : -1) * 0 - 0.15 * flip), sy(nb.y + 0.12)); ctx.lineTo(sx(hd.x + px * w1 * 0.9 * (flip > 0 ? 1 : -1)), sy(hd.y + py * w1 * 0.9 * (flip > 0 ? 1 : -1))); ctx.stroke();
    // 前腳（在脖子前面）
    if (o.legs !== 'sit') {
      leg(hipX - 0.05 * flip, by - 0.15, hipX + (-0.1 - sw(0)) * flip, false, ph);
      leg(shX, by - 0.22, shX + (0.1 - sw(3) + spl * 0.95) * flip, false, ph + 3);
    }
    // 頭
    const hang = Math.atan2(ny, nx * flip);   // 脖子的方向
    const face = hang < 0 ? -0.35 + hang * 0.75 : -0.35 - hang * 0.15;  // 頭朝下前方
    ctx.save(); ctx.translate(sx(hd.x), sy(hd.y)); ctx.scale(flip, 1); ctx.rotate(-face);
    const hs = 0.34 * k;
    if (o.flood > 0.15) { ctx.shadowColor = '#ff3b3b'; ctx.shadowBlur = 18 * o.flood * (0.6 + 0.4 * Math.sin(time * 14)); }
    ctx.fillStyle = coat; ctx.beginPath(); ctx.ellipse(hs * 0.45, 0, hs * 0.85, hs * 0.38, 0, 0, 7); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#c99a58'; ctx.beginPath(); ctx.ellipse(hs * 1.15, hs * 0.05, hs * 0.3, hs * 0.27, 0, 0, 7); ctx.fill();
    // 角（皮骨角）和耳朵
    ctx.strokeStyle = coat; ctx.lineWidth = 0.05 * k; ctx.lineCap = 'round';
    for (const dx of [-0.05, 0.1]) { ctx.beginPath(); ctx.moveTo(hs * dx, -hs * 0.25); ctx.lineTo(hs * (dx - 0.12), -hs * 0.78); ctx.stroke(); ctx.fillStyle = '#2a1608'; ctx.beginPath(); ctx.arc(hs * (dx - 0.12), -hs * 0.8, 0.035 * k, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#d9a75e'; ctx.beginPath(); ctx.ellipse(-hs * 0.32, -hs * 0.2, hs * 0.28, hs * 0.1, -0.5, 0, 7); ctx.fill();
    // 眼睛
    ctx.fillStyle = '#1b0f06'; ctx.beginPath(); ctx.arc(hs * 0.3, -hs * 0.1, 0.035 * k, 0, 7); ctx.fill();
    if (o.dizzy > 0.25) { ctx.strokeStyle = '#1b0f06'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let a = 0; a < 9; a += 0.4) { const rr = a * 0.6; ctx.lineTo(hs * 0.3 + Math.cos(a + time * 6) * rr, -hs * 0.1 + Math.sin(a + time * 6) * rr); } ctx.stroke(); }
    else { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hs * 0.31, -hs * 0.12, 0.012 * k, 0, 7); ctx.fill(); }
    // 舌頭（藍黑色）
    if (o.tongue > 0) { ctx.strokeStyle = '#2b2f5e'; ctx.lineWidth = 0.05 * k; ctx.beginPath(); ctx.moveTo(hs * 1.35, hs * 0.1); ctx.quadraticCurveTo(hs * (1.5 + o.tongue * 0.4), hs * (0.2 + o.tongue * 0.3), hs * (1.4 + o.tongue * 0.6), -hs * 0.1 * o.tongue); ctx.stroke(); }
    ctx.restore();
    // 護腦網：頭和脖子上段的發光網子
    if (o.sh > 0.02) {
      const cx = sx(lerp(nb.x, hd.x, 0.82)), cy = sy(lerp(nb.y, hd.y, 0.82)), R = 0.42 * k;
      ctx.save(); ctx.globalAlpha = o.sh * (0.75 + 0.25 * Math.sin(time * 8));
      ctx.strokeStyle = '#7ff0ff'; ctx.lineWidth = 1.6;
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.stroke(); }
      for (const rr of [0.4, 0.75, 1]) { ctx.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * 6.283; ctx.lineTo(cx + Math.cos(a) * R * rr, cy + Math.sin(a) * R * rr); } ctx.stroke(); }
      ctx.globalAlpha = o.sh * 0.18; ctx.fillStyle = '#7ff0ff'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
      ctx.restore();
    }
    // 頭暈的星星
    if (o.dizzy > 0.25) for (let i = 0; i < 3; i++) { const a = time * 4 + i * 2.1; text('⭐', sx(hd.x) + Math.cos(a) * 0.4 * k, sy(hd.y + 0.45) + Math.sin(a) * 0.12 * k, { size: Math.max(10, 0.2 * k), outline: null }); }
    ctx.restore();
    return g;
  }

  // ---------- 玩法一：長頸鹿的血壓挑戰 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, up: false, down: false, kUp: false, kDown: false, shield: false, kShield: false, run: false, kRun: false, swingReq: false, drag: null,
      demo: false, auto: false, flash: 0, result: null, beatT: 0, beat: 0, splash: 0, hitT: 0, rivalSwing: 0 });
    parts.length = 0; scroll = 0;
    document.querySelectorAll('.hold.down, .pm.down').forEach((b) => b.classList.remove('down'));
  }
  function selectLevel(i) {
    if (i > Math.max(unlockedLevel(), ...autoUnlocked) || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetGame(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startGame(mode) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetGame();
    cg.auto = mode === 'auto'; cg.demo = mode === 'demo';
    cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame(); }
  function demo() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame('demo'); }
  function finish(res) {
    const s = cg.s; cg.endT = 0; cg.result = res;
    $('#float')?.replaceChildren();
    cg.up = cg.down = cg.kUp = cg.kDown = cg.shield = cg.kShield = cg.run = cg.kRun = cg.swingReq = false; cg.drag = null;
    document.querySelectorAll('.hold.down, .pm.down').forEach((b) => b.classList.remove('down'));
    const hp = geo(s.h).head;
    if (res === 'done') {
      cg.stage = 'top'; cg.stars = M.stars(s, cg.lv);
      confetti(sx(hp.x), Math.min(ch * 0.6, sy(hp.y))); fanfare(); cg.flash = 0.5;
      floatText({ leaves: T('🍃 吃飽了！', '🍃 Full up!'), drink: T('💧 喝到水了！', '💧 You drank!'), lion: T('🦒 獅子沒得逞！', '🦒 The lion missed out!'), neck: T('🏆 脖擊贏了！', '🏆 You won the necking!'), study: T('🔬 研究完成！', '🔬 Study complete!') }[lvNow().id], cw / 2, ch * 0.45, true);
      if (!cg.demo && !cg.auto) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-headpres-stars', best); }
        unlock(['heart', 'rete', 'lion', 'neck', 'study'][cg.lv]);
      } else if (cg.auto) autoUnlocked.add(cg.lv + 1);
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.45;
      if (res === 'lion') growl();
      floatText({ faint: T('😵 頭暈倒下了！', '😵 You fainted!'), flood: T('🤯 腦袋脹脹的！', '🤯 Head throbbing!'), lion: T('🦁 被偷襲了！', '🦁 Ambushed!'), rival: T('😖 對手贏了！', '😖 Your rival won!'), hungry: T('⌛ 還好餓！', '⌛ Still hungry!'), thirsty: T('⌛ 水還沒喝完！', '⌛ Still thirsty!') }[res] || '…', cw / 2, ch * 0.45, true);
      if (!cg.demo && !cg.auto) unlock('oops');
    }
    renderPanel();
  }
  function playerInput() {
    const swing = cg.swingReq; cg.swingReq = false;
    return {
      head: ((cg.up || cg.kUp) ? 1 : 0) - ((cg.down || cg.kDown) ? 1 : 0),
      drag: cg.drag,
      shield: cg.shield || cg.kShield,
      swing,
      run: cg.run || cg.kRun,
    };
  }
  function stepGame(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt); cg.splash = Math.max(0, cg.splash - dt); cg.hitT = Math.max(0, cg.hitT - dt); cg.rivalSwing = Math.max(0, cg.rivalSwing - dt);
    if (cg.stage !== 'play') { if (cg.stage !== 'ready') cg.endT += dt; return; }
    const auto = cg.demo || cg.auto, Lv = lvNow();
    cg.acc += dt * (cg.auto ? 1.6 : 1);
    while (cg.acc >= DT && cg.stage === 'play') {
      cg.acc -= DT;
      const inp = auto ? M.autopilot(cg.s, cg.lv) : playerInput();
      cg.s = M.step(cg.s, inp, DT, cg.lv);
      const s = cg.s, hp = geo(s.h).head, px = sx(hp.x), py = sy(hp.y);
      for (const e of s.ev) {
        if (e === 'eat') { munch(); for (let i = 0; i < 8; i++) puff(px + 20, py, rnd(-80, 80), rnd(-120, 20), 'leaf', rnd(3, 6), 0.9); floatText(T(`🍃 好吃！${s.leaf}/${Lv.leaves.length}`, `🍃 Yum! ${s.leaf}/${Lv.leaves.length}`), px, py - 40); }
        else if (e === 'gulp') { slurp(); cg.splash = 0.3; puff(px + 6, sy(0.3), 0, 0, 'ring', 0.4 * S, 0.8); }
        else if (e === 'full') { ding(); floatText(T('💧 喝飽了！慢慢抬頭', '💧 Full! Lift slowly'), cw / 2, ch * 0.42); }
        else if (e === 'below' && Lv.shield && !s.sw) { pop(380, 0.08); floatText(T('⬇ 頭比心臟低了！', '⬇ Head below the heart!'), px, py - 60); }
        else if (e === 'dizzy') { tone('sine', 300, 120, 0.5, 0.08); buzz(40); }
        else if (e === 'flood') { lubdub(0.12); buzz([30, 40, 30]); }
        else if (e === 'rustle') { rustle(); floatText(T('🌾 草在動！抬頭看看', '🌾 The grass moved! Look up'), cw / 2, ch * 0.4); buzz(30); }
        else if (e === 'lionback') { pop(700, 0.06); floatText(T('🦁 獅子退回去了', '🦁 The lion backed off'), cw / 2, ch * 0.4); }
        else if (e === 'swing') whoosh();
        else if (e === 'whack') { thud(); shake = 0.35; cg.hitT = 0.4; buzz([30, 30, 60]); floatText(T(`💥 打中了！${s.score}`, `💥 Hit! ${s.score}`), px, py - 50); for (let i = 0; i < 14; i++) puff(px + 20, py, rnd(-160, 160), rnd(-160, 60), 'spark', rnd(2, 4), 0.5, '#ffe28a'); }
        else if (e === 'miss') { hiss(800, 300, 0.3, 0.06); floatText(T('💨 甩空了！對手頂回來', '💨 Missed! Rival hits back'), px, py - 50); cg.rivalSwing = 0.5; }
        else if (e === 'rivalwind') tone('triangle', 300, 520, 0.6, 0.04);
        else if (e === 'rivalhit') { thud(); shake = 0.3; cg.rivalSwing = 0.5; buzz(60); floatText(T('😖 被頂到了', '😖 You got hit'), cw / 2, ch * 0.42); }
        else if (e === 'block') floatText(T('🛑 打斷了對手！', '🛑 You interrupted the rival!'), cw / 2, ch * 0.42);
        else if (e === 'stride') { hoof(); for (let i = 0; i < 3; i++) puff(sx(GX) + rnd(-30, 30), sy(0.05), rnd(-60, 0), rnd(-40, -10), 'dust', rnd(4, 8), 0.7); }
        else if (e === 'arrive') { ding(); floatText(T('💧 到水塘了！', '💧 Waterhole reached!'), cw / 2, ch * 0.42); }
      }
      if (s.res) { finish(s.res); break; }
    }
    if (cg.stage !== 'play') return;
    // 心跳聲（越用力越快）
    const s = cg.s; cg.beatT += dt;
    const period = 60 / (55 + (s.H - M.HMIN) / (M.HMAX - M.HMIN) * 70);
    if (cg.beatT >= period) { cg.beatT = 0; cg.beat = 1; lubdub(0.035); }
    cg.beat = Math.max(0, cg.beat - dt * 4);
    updatePlay();
  }

  // ---------- 畫「血壓挑戰」 ----------
  function drawSky() {
    const Lv = lvNow(), dry = Lv.id === 'study';
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, dry ? '#f4c27a' : '#7cc3ea'); g.addColorStop(0.65, dry ? '#f9dfaa' : '#cfeaf2'); g.addColorStop(1, dry ? '#e8c27f' : '#e9dca0');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 太陽
    ctx.fillStyle = dry ? '#fff1c4' : '#fff7d6'; ctx.beginPath(); ctx.arc(cw * 0.82, ch * 0.2, 26, 0, 7); ctx.fill();
    // 遠方的平頂樹
    ctx.fillStyle = dry ? '#c79b5c' : '#8fb27a';
    for (let i = 0; i < 6; i++) {
      const x = ((i * 190 - scroll * 0.3 * S) % (cw + 200) + cw + 200) % (cw + 200) - 100, y = sy(0.9);
      ctx.fillRect(x - 2, y - 26, 4, 26); ctx.beginPath(); ctx.ellipse(x, y - 28, 34, 8, 0, 0, 7); ctx.fill();
    }
    // 地面
    ctx.fillStyle = dry ? '#d9b26e' : '#c9b56c'; ctx.fillRect(0, sy(0.12), cw, ch);
    ctx.fillStyle = dry ? '#c79d58' : '#a99a52';
    for (let i = 0; i < 30; i++) { const x = ((i * 53 - scroll * S) % (cw + 60) + cw + 60) % (cw + 60) - 30; ctx.fillRect(x, sy(0.1) + (i % 3) * 4, 10, 2); }
  }
  function drawTree() {
    const Lv = lvNow(); if (!Lv.leaves) return;
    const s = cg.s, tx = GX + 4.3;
    ctx.strokeStyle = '#6d4c2c'; ctx.lineWidth = 0.22 * S; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx(tx), sy(0)); ctx.lineTo(sx(tx - 0.1), sy(3.4)); ctx.stroke();
    ctx.fillStyle = '#5f8f46'; ctx.beginPath(); ctx.ellipse(sx(tx - 0.2), sy(4.4), 1.3 * S, 0.45 * S, 0, 0, 7); ctx.fill();
    Lv.leaves.forEach((h, i) => {
      if (i < s.leaf) return;
      const p = leafPos(h), cur = i === s.leaf;
      ctx.strokeStyle = '#6d4c2c'; ctx.lineWidth = 0.06 * S;
      ctx.beginPath(); ctx.moveTo(sx(tx - 0.05), sy(Math.min(3.4, Math.max(0.6, p.y + 0.3)))); ctx.quadraticCurveTo(sx((tx + p.x) / 2), sy(p.y + 0.35), sx(p.x + 0.15), sy(p.y)); ctx.stroke();
      if (p.y < 0.6) { ctx.beginPath(); ctx.moveTo(sx(tx - 0.05), sy(0)); ctx.lineTo(sx(tx - 0.05), sy(0.6)); ctx.stroke(); }
      if (cur) { ctx.fillStyle = `rgba(255,240,140,${0.35 + 0.25 * Math.sin(time * 6)})`; ctx.beginPath(); ctx.arc(sx(p.x + 0.1), sy(p.y), 0.38 * S, 0, 7); ctx.fill(); }
      ctx.fillStyle = cur ? '#8be06a' : '#5aa24a';
      for (let j = 0; j < 5; j++) { const a = j * 1.25; ctx.beginPath(); ctx.ellipse(sx(p.x + 0.1 + Math.cos(a) * 0.12), sy(p.y + Math.sin(a) * 0.1), 0.11 * S, 0.06 * S, a, 0, 7); ctx.fill(); }
      if (cur && s.chew > 0) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sx(p.x + 0.1), sy(p.y), 0.42 * S, -Math.PI / 2, -Math.PI / 2 + 6.283 * s.chew / 0.6); ctx.stroke(); }
    });
  }
  function drawWater() {
    const Lv = lvNow(); if (!Lv.drink) return;
    const s = cg.s, x = GX + 2.4 - (s.ph === 'run' ? (Lv.run - s.x) : 0);
    if (x - 1.6 > VW + 1) return;
    ctx.fillStyle = '#4a8fbf'; ctx.beginPath(); ctx.ellipse(sx(x), sy(0.18), 1.5 * S, 0.22 * S, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7cc0e8'; ctx.beginPath(); ctx.ellipse(sx(x), sy(0.2), 1.35 * S, 0.15 * S, 0, 0, 7); ctx.fill();
    if (cg.splash > 0) { ctx.globalAlpha = cg.splash * 2; ctx.fillStyle = '#e6f7ff'; ctx.beginPath(); ctx.ellipse(sx(x - 0.3), sy(0.22), 0.3 * S, 0.05 * S, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
  }
  function lionX() { const s = cg.s; return lerp(GX + 6.2, GX + 3.4, clamp(s.lion, 0, 1)); }
  function drawLion() {
    const Lv = lvNow(); if (!Lv.lion || cg.s.ph === 'run') return;
    const s = cg.s, fail = cg.stage === 'fail' && cg.result === 'lion';
    let x = lionX(), y = 0.12;
    if (fail) { const k = clamp(cg.endT / 0.5, 0, 1); x = lerp(x, GX + 1.6, k); y = 0.12 + Math.sin(k * Math.PI) * 1.2; }
    const peek = s.lion > 0.6 || fail;
    // 草叢
    const gx0 = GX + 3.2;
    for (let i = 0; i < 26; i++) {
      const bx = gx0 + i * 0.16, wob = (s.lionWarn && Math.abs(bx - x) < 0.8 ? Math.sin(time * 18 + i) * 0.08 : Math.sin(time * 1.5 + i) * 0.03);
      ctx.strokeStyle = i % 2 ? '#b59a45' : '#cbb35a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(sx(bx), sy(0.1)); ctx.quadraticCurveTo(sx(bx + wob), sy(0.4), sx(bx + wob * 2.5), sy(0.75 + (i % 3) * 0.08)); ctx.stroke();
    }
    // 獅子（趴低）
    ctx.save(); ctx.globalAlpha = peek ? 1 : 0.55;
    ctx.fillStyle = '#c8924a'; ctx.beginPath(); ctx.ellipse(sx(x + 0.45), sy(y + 0.28), 0.6 * S, 0.2 * S, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a5a26'; ctx.beginPath(); ctx.arc(sx(x), sy(y + 0.38), 0.24 * S, 0, 7); ctx.fill();
    ctx.fillStyle = '#d9a35a'; ctx.beginPath(); ctx.arc(sx(x - 0.03), sy(y + 0.36), 0.15 * S, 0, 7); ctx.fill();
    if (peek) { ctx.fillStyle = '#ffe66b'; for (const dx of [-0.08, 0.03]) { ctx.beginPath(); ctx.arc(sx(x + dx), sy(y + 0.4), 0.025 * S, 0, 7); ctx.fill(); } }
    ctx.restore();
    // 草的前景
    for (let i = 0; i < 26; i += 2) { const bx = gx0 + 0.08 + i * 0.16; ctx.strokeStyle = '#d6bf62'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(sx(bx), sy(0.1)); ctx.lineTo(sx(bx + 0.05), sy(0.5)); ctx.stroke(); }
  }
  /** 對手站的位置：靠近時打得到。 */
  function rivalX() { const s = cg.s; return GX + 3.55 + 0.75 * (1 - Math.sin(s.t * 2 * Math.PI / 2.6)) / 2; }
  function drawRival() {
    const Lv = lvNow(); if (!Lv.neck) return;
    const s = cg.s, x = rivalX(), wind = s.rivalPh === 'wind' ? s.rivalWind / Lv.neck.wind : 0;
    const rh = cg.rivalSwing > 0 ? lerp(-0.1, 1.6, 1 - cg.rivalSwing / 0.5) : 1.6 + wind * 0.6;
    const lose = cg.stage === 'top' && !cg.demo;
    giraffe({ h: lose ? 0.8 : rh, x0: x + (cg.hitT > 0 ? 0.15 : 0), flip: -1, legs: 'stand', coat: '#dcae66', patch: '#6e3a1c', seed: 21, tilt: lose ? -0.05 : 0 });
    // 地上的圈：現在甩剛好打得到
    const hit = geo(M.SWING_LOW).head, good = M.inRange(s.t + (s.h - M.SWING_LOW) / M.SWING_DOWN) && !s.sw;
    ctx.strokeStyle = good ? '#5be28a' : 'rgba(255,255,255,.45)'; ctx.lineWidth = good ? 4 : 2; ctx.setLineDash(good ? [] : [6, 6]);
    ctx.beginPath(); ctx.ellipse(sx(hit.x + 0.2), sy(0.12), 0.45 * S, 0.1 * S, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    if (cg.stage === 'play' && good) text(T('甩！', 'Swing!'), sx(hit.x + 0.2), sy(0.12) - 18, { size: narrow ? 12 : 14, color: '#b8ffcf' });
    if (wind > 0) text('❗', sx(x - 0.6), sy(geo(rh, x, -1).head.y + 0.7), { size: 22, outline: null });
  }
  function drawHeartLine(g) {
    const y = sy(g.heartY);
    ctx.strokeStyle = 'rgba(255,120,160,.75)'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.moveTo(sx(0.3), y); ctx.lineTo(sx(VW - 0.2), y); ctx.stroke(); ctx.setLineDash([]);
    // 心臟：越用力跳越大
    const s = cg.s, r = (0.13 + 0.05 * cg.beat + 0.05 * (s.H - M.HMIN) / (M.HMAX - M.HMIN)) * S;
    ctx.save(); ctx.translate(sx(g.heart.x), y); ctx.fillStyle = '#ff4d6d'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, r * 0.9); ctx.bezierCurveTo(-r * 1.4, -r * 0.2, -r * 0.6, -r * 1.2, 0, -r * 0.4); ctx.bezierCurveTo(r * 0.6, -r * 1.2, r * 1.4, -r * 0.2, 0, r * 0.9); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  /** 頭和心臟的高度差（舊實驗「長頸鹿低頭的壓力」）：液柱讓腦的壓力變多或變少。 */
  function drawColumn(g) {
    const s = cg.s; if (Math.abs(s.h) < 0.05) return;
    const x = sx(Math.max(g.head.x, g.nb.x) + 0.55), y0 = sy(g.heartY), y1 = sy(g.head.y), up = s.h > 0;
    const col = up ? '#7fd8ff' : '#ff8a8a';
    ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.globalAlpha = 0.85; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 6, y1); ctx.lineTo(x + 6, y1); ctx.stroke();
    const d = Math.round(Math.abs(M.colMmHg(s.h)));
    const lab = up ? T(`頭高 ${f1(s.h)} m：腦 −${d}`, `Head ${f1(s.h)} m up: brain −${d}`) : T(`頭低 ${f1(-s.h)} m：腦 +${d}`, `Head ${f1(-s.h)} m down: brain +${d}`);
    const my = clamp((y0 + y1) / 2, 150, ch - 40);
    chip(lab, Math.min(x + 8, cw - 8), my - 11, { align: x + 8 + 150 > cw ? 'right' : 'left', size: narrow ? 10.5 : 12, color: col, maxW: narrow ? 150 : 210 });
  }
  function drawGiraffe() {
    const s = cg.s, Lv = lvNow(), fail = cg.stage === 'fail';
    const faint = fail && cg.result === 'faint', run = s.ph === 'run' && s.spd > 0.1;
    const legs = faint && cg.endT > 0.6 ? 'sit' : run ? 'run' : s.h < -0.4 ? 'splay' : 'stand';
    const tilt = faint ? -Math.min(0.25, cg.endT * 0.4) * Math.sin(Math.min(1, cg.endT) * 3) : fail && cg.result === 'lion' ? Math.sin(cg.endT * 20) * 0.03 : 0;
    const g = geo(s.h);
    drawHeartLine(g);
    giraffe({ h: faint && cg.endT > 0.6 ? 1.0 : s.h, x0: GX + (cg.rivalSwing > 0 && Lv.neck ? -0.1 : 0), legs, ph: s.x * 2.2 + time * (run ? 0 : 0), tilt, sh: s.sh,
      dizzy: Math.max(s.dz, faint ? 1 : 0), flood: Math.max(s.fl, fail && cg.result === 'flood' ? 1 : 0), tongue: s.drinking || (Lv.leaves && s.chew > 0) ? 0.6 + 0.4 * Math.sin(time * 10) : 0 });
    drawColumn(g);
    chip(T('❤️ 心臟高度', '❤️ Heart level'), sx(0.3) - 4, sy(g.heartY) - 12, { size: narrow ? 10 : 11.5, color: '#ffd1de' });
  }
  function gauge(x, y, w, ico, v, max, lo, hi, col, label, tick) {
    text(ico, x + 12, y + 6, { size: 14, outline: null });
    const bx = x + 26, bw = w - 26 - (narrow ? 36 : 42);
    ctx.fillStyle = '#1b2738'; rrect(bx, y, bw, 12, 6); ctx.fill();
    if (lo !== null) {
      ctx.fillStyle = '#2b6fd6'; ctx.fillRect(bx + 3, y + 2, bw * lo / max - 3, 8);
      ctx.fillStyle = '#2fae66'; ctx.fillRect(bx + bw * lo / max, y + 2, bw * (hi - lo) / max, 8);
      ctx.fillStyle = '#d64040'; ctx.fillRect(bx + bw * hi / max, y + 2, bw * (1 - hi / max) - 3, 8);
      const nx = bx + bw * clamp(v / max, 0, 1);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(nx, y + 11); ctx.lineTo(nx - 6, y - 4); ctx.lineTo(nx + 6, y - 4); ctx.closePath(); ctx.fill();
      ctx.fillRect(nx - 1.2, y, 2.4, 13);
    } else {
      ctx.fillStyle = col; rrect(bx, y, Math.max(6, bw * clamp(v / max, 0, 1)), 12, 6); ctx.fill();
      if (tick) { const tx = bx + bw * tick[0] / max; ctx.fillStyle = '#fff'; ctx.fillRect(tx - 1, y - 3, 2, 18); text(tick[1], tx, y + 21, { size: 9.5, color: '#dfe8f2', outline: null }); }
    }
    text(label, x + w - 6, y + 6, { size: narrow ? 13 : 15, color: col, align: 'right' });
  }
  function drawHud() {
    const s = cg.s, Lv = lvNow(), w = Math.min(narrow ? 178 : 236, cw * 0.5), x = 8, y = 8;
    const danger = Math.max(s.dz, s.fl);
    const h = 62 + (danger > 0.02 ? 16 : 0);
    ctx.fillStyle = 'rgba(8,14,24,.82)'; rrect(x, y, w, h, 14); ctx.fill();
    const bcol = s.B < M.LO ? '#7fb6ff' : s.B > M.HI ? '#ff7a6a' : '#7cf0a4';
    gauge(x + 2, y + 12, w - 4, '🧠', s.B, 260, M.LO, M.HI, bcol, `${Math.round(s.B)}`);
    gauge(x + 2, y + 36, w - 4, '❤️', s.H, 320, null, null, '#ff6b8b', `${Math.round(s.H)}`, [M.HUMAN, T('人', 'you')]);
    if (danger > 0.02) {
      const dz = s.dz >= s.fl, bx = x + 28, bw = w - 40;
      ctx.fillStyle = '#1b2738'; rrect(bx, y + h - 13, bw, 7, 3.5); ctx.fill();
      ctx.fillStyle = dz ? '#7fb6ff' : '#ff7a6a'; rrect(bx, y + h - 13, Math.max(5, bw * clamp(danger, 0, 1)), 7, 3.5); ctx.fill();
      text(dz ? '😵' : '🤯', x + 15, y + h - 10, { size: 11, outline: null });
    }
    // 右上：目標
    const right = cw - 58, maxW = cw - w - 74;
    let g = '';
    if (s.ph === 'run') g = `🏃 ${T('離水塘', 'to water')} ${Math.max(0, Lv.run - s.x).toFixed(0)} m`;
    else if (Lv.leaves) g = `🍃 ${s.leaf}/${Lv.leaves.length}`;
    else if (Lv.drink) g = `💧 ${Math.round(s.water / Lv.drink * 100)}%`;
    else if (Lv.neck) g = `💥 ${s.score} : ${s.rival}`;
    g += `  ⏱ ${Math.max(0, Math.ceil(Lv.T - s.t))}`;
    chip(g, right, y + 2, { align: 'right', size: narrow ? 12 : 13.5, color: '#fff3d6', maxW });
    if (Lv.lion && s.ph === 'play') {
      const bw = Math.min(120, maxW - 30), bx = right - bw, by = y + 34;
      ctx.fillStyle = 'rgba(8,14,24,.8)'; rrect(bx - 28, by - 4, bw + 34, 20, 10); ctx.fill();
      text('🦁', bx - 14, by + 6, { size: 13, outline: null });
      ctx.fillStyle = '#1b2738'; rrect(bx, by + 1, bw, 10, 5); ctx.fill();
      ctx.fillStyle = s.lion > 0.6 ? '#ff5a3d' : s.lion > 0.3 ? '#ffd34d' : '#5be28a'; rrect(bx, by + 1, Math.max(5, bw * clamp(s.lion, 0, 1)), 10, 5); ctx.fill();
    }
  }
  /** 跑步時：腳的血壓和緊繃的皮膚。 */
  function drawLegPanel() {
    const s = cg.s; if (s.ph !== 'run' || cg.stage !== 'play') return;
    const w = narrow ? 150 : 196, h = 52, x = 8, y = ch - h - 22;
    ctx.fillStyle = 'rgba(8,14,24,.82)'; rrect(x, y, w, h, 12); ctx.fill();
    fit(`🦵 ${T('腳的血壓', 'Foot pressure')} ${Math.round(s.leg)}`, x + w / 2, y + 14, w - 12, { size: narrow ? 11.5 : 13, color: '#ffd1de' });
    fit(T('🧦 緊繃的皮膚包住：腳沒有腫', '🧦 Tight skin holds it: no swelling'), x + w / 2, y + 36, w - 10, { size: narrow ? 10.5 : 12, color: '#b8ffcf', weight: 700 });
  }
  /** 第 5 關過關：感測器的紀錄。 */
  function drawTrace() {
    const s = cg.s; if (lvNow().id !== 'study' || cg.stage !== 'top' || s.trace.length < 4) return;
    const w = Math.min(cw - 24, 520), h = Math.min(150, ch * 0.36), x = (cw - w) / 2, y = ch - h - 20;
    ctx.fillStyle = 'rgba(8,14,24,.88)'; rrect(x, y, w, h, 14); ctx.fill();
    const t0 = s.trace[0][0], t1 = s.trace[s.trace.length - 1][0], X = (t) => x + 34 + (t - t0) / Math.max(1, t1 - t0) * (w - 46), Y = (v) => y + h - 22 - clamp(v, 0, 300) / 300 * (h - 46);
    ctx.fillStyle = 'rgba(47,174,102,.22)'; ctx.fillRect(x + 34, Y(M.HI), w - 46, Y(M.LO) - Y(M.HI));
    for (const [k, col] of [[1, '#ff6b8b'], [2, '#ffd56a']]) { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); s.trace.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[k]))); ctx.stroke(); }
    fit(T('📈 你的感測器紀錄', '📈 Your sensor record'), x + w / 2, y + 12, w - 20, { size: 13, color: '#fff3d6' });
    text(T('❤️ 心臟', '❤️ Heart'), x + 40, y + h - 9, { size: 11, color: '#ff9db2', align: 'left' });
    text(T('🧠 腦', '🧠 Brain'), x + 110, y + h - 9, { size: 11, color: '#ffe08a', align: 'left' });
    text(T('綠色＝腦的安全範圍', 'Green = safe for the brain'), x + w - 10, y + h - 9, { size: 11, color: '#9fe3b4', align: 'right' });
  }
  /** 一行操作提示（固定位置）。 */
  function hint() {
    const s = cg.s, Lv = lvNow();
    if (cg.stage === 'ready') return [T('👆 按「出發」，用 ⬆ ⬇ 或拖頭來移動', '👆 Press Go, then use ⬆ ⬇ or drag the head'), '#ffe7a8'];
    if (cg.stage !== 'play') return null;
    if (s.ph === 'run') return [T('🏃 按住「跑」到遠方的水塘', '🏃 Hold Run to reach the distant waterhole'), '#ffe7a8'];
    const bb = M.bareB(s);
    if (Lv.neck) {
      if (s.sw) return s.sw.ph === 'down' ? [T('⬇ 甩下去：按住 🛡️', '⬇ Swinging down: hold 🛡️'), '#9ff3ff'] : [T('⬆ 甩回來：放開 🛡️', '⬆ Coming back up: release 🛡️'), '#ffe7a8'];
      if (s.B < M.LO + 15) return [T('🧠 腦缺血！等一下再甩', '🧠 Brain is low! Wait before swinging'), '#9fc8ff'];
      return [T('地上的圈變綠就甩！', 'Swing when the ring turns green!'), '#ffe7a8'];
    }
    if (s.B < M.LO + 8 && s.sh > 0.3) return [T('🛡️ 頭在心臟上面：放開護腦網！', '🛡️ Head above the heart: release the shield!'), '#9fc8ff'];
    if (s.B < M.LO + 8) return [T('😵 腦缺血！停一下，讓心臟跟上', '😵 Brain short of blood! Pause and let the heart catch up'), '#9fc8ff'];
    if (s.B > M.HI - 8 && Lv.shield && s.sh < 0.5) return [T('🤯 血往腦袋衝！按住 🛡️', '🤯 Blood rushing to the head! Hold 🛡️'), '#ffb4a8'];
    if (s.B > M.HI - 8) return [T('🤯 太快了！慢慢低頭，讓心臟放鬆', '🤯 Too fast! Lower slowly so the heart can relax'), '#ffb4a8'];
    if (Lv.lion && s.lion > 0.6) return [T('🦁 獅子靠近了！慢慢抬頭看看', '🦁 The lion is close! Lift your head slowly and look'), '#ffb4a8'];
    if (Lv.drink && s.water >= Lv.drink) return [T('💧 喝飽了：慢慢抬頭、站穩', '💧 Full: lift slowly and stand steady'), '#b8ffcf'];
    if (Lv.shield && s.h < 0.15 && s.sh < 0.5 && bb > 140) return [T('⬇ 頭快低過心臟了：按住 🛡️', '⬇ Head nearly below the heart: hold 🛡️'), '#9ff3ff'];
    if (s.drinking) return [T('💧 咕嚕咕嚕……', '💧 Glug, glug…'), '#b8ffcf'];
    if (Lv.leaves) { const want = Lv.leaves[s.leaf]; return [want > s.h + 0.15 ? T('⬆ 葉子在上面：慢慢抬頭', '⬆ The leaf is up high: lift slowly') : want < s.h - 0.15 ? T('⬇ 葉子在下面：低頭', '⬇ The leaf is low: lower your head') : T('🍃 停在這裡吃！', '🍃 Stay here and eat!'), '#ffe7a8']; }
    if (Lv.drink) return [T('⬇ 把頭低到水面', '⬇ Lower your head to the water'), '#ffe7a8'];
    return null;
  }
  function drawGame(dt) {
    screen(); layout();
    if (cg.s.ph === 'run') scroll = cg.s.x;
    const shx = shake > 0 ? rnd(-6, 6) * shake : 0, shy = shake > 0 ? rnd(-6, 6) * shake : 0;
    ctx.save(); ctx.translate(shx, shy);
    drawSky(); drawWater(); drawTree(); drawRival(); drawGiraffe(); drawLion();
    ctx.restore();
    drawParts();
    // 頭暈：變暗、變灰；腦脹：紅色脈動
    const s = cg.s;
    const dz = cg.stage === 'fail' && cg.result === 'faint' ? 1 : s.dz, fl = cg.stage === 'fail' && cg.result === 'flood' ? 1 : s.fl;
    if (dz > 0.05) { const g = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.2, cw / 2, ch / 2, Math.max(cw, ch) * 0.7); g.addColorStop(0, 'rgba(20,30,60,0)'); g.addColorStop(1, `rgba(20,30,60,${Math.min(0.75, dz * 0.8)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); }
    if (fl > 0.05) { const g = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.25, cw / 2, ch / 2, Math.max(cw, ch) * 0.7); g.addColorStop(0, 'rgba(255,40,40,0)'); g.addColorStop(1, `rgba(255,40,40,${Math.min(0.5, fl * 0.55) * (0.7 + 0.3 * Math.sin(time * 12))})`); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); }
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${cg.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); }
    if (cg.stage !== 'ready') { drawHud(); drawLegPanel(); drawTrace(); }
    const h = hint(); if (h) fit(h[0], cw / 2, narrow ? 104 : 108, cw - 24, { size: narrow ? 13 : 16, color: h[1] });
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(8,14,24,.35)'; ctx.fillRect(0, 0, cw, ch);
      fit(L(LEVEL_TEXT[lvNow().id].name), cw / 2, ch * 0.34, cw - 30, { size: narrow ? 20 : 28, color: '#fff3d6' });
      text(T('按「出發」或點畫面開始', 'Press Go or tap the screen'), cw / 2, ch * 0.34 + (narrow ? 30 : 38), { size: narrow ? 13 : 16, color: '#cfe3f1' });
    }
  }

  // ---------- 玩法二：長頸鹿研究站（畫面用 1000×640 的座標） ----------
  const VIEW = { w: 1000, h: 640 }; let vs = 1, vx = 0, vy = 0;
  function fitView() { VIEW.w = cw < 560 ? 620 : 1000; vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  const NV = () => VIEW.w;
  function toView(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - vx) / vs, (e.clientY - r.top - vy) / vs]; }
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; parts.length = 0; pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-headpres-lab', labDone); } unlock(id); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  function labBg(top = '#22314a', bot = '#3a3a2c') { const y0 = -vy / vs, y1 = (ch - vy) / vs, x0 = -vx / vs, x1 = (cw - vx) / vs; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
  function vtext(str, x, y, o = {}) { text(str, x, y, { size: 18, ...o }); }
  function vfit(str, x, y, maxW, o = {}) { fit(str, x, y, maxW, { size: 18, ...o }); }

  // 1) 液柱壓力（舊實驗）
  const colRound = () => M.COLUMN[Math.min(rs.col.r, M.COLUMN.length - 1)];
  const colAt = () => rs.col.r < M.COLUMN.length && Math.abs(rs.col.h - colRound().h) < 0.01;
  function colMove(d) { if (rs.col.r >= M.COLUMN.length || rs.col.ans === 'right') return; rs.col.h = clamp(Math.round((rs.col.h + d * 0.5) * 2) / 2, -2, 2); rs.col.ans = null; pop(500 + rs.col.h * 80, 0.07); renderPanel(); }
  function colAnswer(a) {
    if (!colAt() || rs.col.ans === 'right') return;
    if (a === colRound().ans) { rs.col.ans = 'right'; ding(); } else { rs.col.ans = 'wrong'; wrongSnd(); }
    renderPanel();
  }
  function colNext() { if (rs.col.ans !== 'right') return; rs.col.r++; rs.col.ans = null; pop(600, 0.1); renderPanel(); }
  function colRho(r) { if (rs.col.r < M.COLUMN.length) return; rs.col.rho = r; pop(r === M.RHO ? 420 : 620, 0.08); renderPanel(); }
  function colWater(a) { if (rs.col.r < M.COLUMN.length || rs.col.wq === 'smaller') return; rs.col.wq = a; if (a === 'smaller') setTimeout(() => labCard('column'), 300); else wrongSnd(); renderPanel(); }
  function drawColumnLab() {
    labBg('#1c2c44', '#2a2a36');
    const W = NV(), n = W < 700, hx = n ? 170 : 300, hy = 380, m = n ? 62 : 72;
    const r = rs.col, h = r.r < M.COLUMN.length ? r.h : 1.5, rho = r.r < M.COLUMN.length ? M.RHO : r.rho;
    // 刻度
    for (let v = -2; v <= 2; v += 0.5) { const y = hy - v * m; ctx.strokeStyle = v === 0 ? '#ff8fb0' : '#ffffff22'; ctx.lineWidth = v === 0 ? 3 : 1; ctx.setLineDash(v === 0 ? [10, 8] : []); ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(W - 40, y); ctx.stroke(); ctx.setLineDash([]); if (Number.isInteger(v)) vtext(`${v > 0 ? '+' : ''}${v} m`, 70, y - 12, { size: 14, color: '#b9c8d8' }); }
    vtext(T('❤️ 心臟高度', '❤️ Heart level'), n ? 140 : 160, hy + 22, { size: 15, color: '#ffc2d4' });
    // 目標
    if (r.r < M.COLUMN.length) { const ty = hy - colRound().h * m; ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 2; ctx.setLineDash([4, 6]); ctx.strokeRect(hx + 70, ty - 22, 70, 44); ctx.setLineDash([]); vtext(T('目標', 'Target'), hx + 105, ty - 34, { size: 14, color: '#ffd56a' }); }
    const y1 = hy - h * m, up = h > 0, col = h === 0 ? '#c9d6e3' : up ? '#7fd8ff' : '#ff8a8a';
    // 長頸鹿的身體和脖子（示意）
    ctx.fillStyle = '#d9a75b'; ctx.globalAlpha = 0.55;
    for (const lx of [-70, -40, 40, 70]) ctx.fillRect(hx + 30 + lx - 6, hy + 20, 12, 120);
    ctx.beginPath(); ctx.ellipse(hx + 30, hy + 14, 92, 40, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#d9a75b'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx + 80, hy - 6); ctx.lineTo(hx + 105, y1); ctx.stroke(); ctx.globalAlpha = 1;
    // 液柱
    ctx.fillStyle = rho === M.RHO ? '#c0283f' : '#3a8fd6'; ctx.globalAlpha = 0.85; ctx.fillRect(hx + 95, Math.min(hy, y1), 20, Math.abs(y1 - hy) || 2); ctx.globalAlpha = 1;
    // 心臟
    ctx.save(); ctx.translate(hx + 105, hy); const R = 26; ctx.fillStyle = '#ff4d6d'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, R * 0.9); ctx.bezierCurveTo(-R * 1.4, -R * 0.2, -R * 0.6, -R * 1.2, 0, -R * 0.4); ctx.bezierCurveTo(R * 0.6, -R * 1.2, R * 1.4, -R * 0.2, 0, R * 0.9); ctx.fill(); ctx.stroke(); ctx.restore();
    // 頭
    ctx.save(); ctx.translate(hx + 105, y1); ctx.fillStyle = '#e2b46a'; ctx.beginPath(); ctx.ellipse(16, 0, 34, 15, up ? 0 : 0.6, 0, 7); ctx.fill(); ctx.fillStyle = '#1b0f06'; ctx.beginPath(); ctx.arc(8, -4, 3.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#e2b46a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(-6, -34); ctx.stroke(); ctx.restore();
    // 讀數
    const kpa = M.colKPa(h, rho), mm = M.colMmHg(h, rho), bx = n ? 330 : 520;
    ctx.fillStyle = 'rgba(8,14,24,.75)'; rrect(bx, 120, W - bx - 30, 250, 18); ctx.fill();
    vfit(T(`頭比心臟${h > 0 ? '高' : h < 0 ? '低' : '一樣高'}${h ? ` ${Math.abs(h)} m` : ''}`, `Head ${h > 0 ? `${h} m above` : h < 0 ? `${-h} m below` : 'level with'} the heart`), bx + (W - bx - 30) / 2, 160, W - bx - 60, { size: 22, color: '#fff3d6' });
    vfit(T('液柱讓頭那裡的壓力改變', 'Change in pressure at the head'), bx + (W - bx - 30) / 2, 205, W - bx - 60, { size: 16, color: '#cfe3f1' });
    vtext(`${sgn(kpa)} kPa`, bx + (W - bx - 30) / 2, 252, { size: n ? 34 : 44, color: col });
    vtext(`(${sgn(mm, 0)} mmHg)`, bx + (W - bx - 30) / 2, 298, { size: 18, color: col });
    vfit(rho === M.RHO ? T('🩸 血液 1050 kg/m³', '🩸 Blood 1050 kg/m³') : T('💧 水 1000 kg/m³（只是比一比）', '💧 Water 1000 kg/m³ (just to compare)'), bx + (W - bx - 30) / 2, 340, W - bx - 60, { size: 15, color: '#b9c8d8' });
    vfit(T('液柱項＝−ρ × g × h', 'Column term = −ρ × g × h'), W / 2, n ? 566 : 600, W - 40, { size: 16, color: '#9fb4c8' });
  }
  // 2) 藍黑舌頭
  function tongueTap(px, py) {
    const t = rs.tg; if (t.got.length >= M.TONGUE.leaves.length || t.anim) return;
    const W = NV(), dx = W < 700 ? -300 : 0;
    const thorn = M.TONGUE.thorns.findIndex(([x, y]) => Math.hypot(px - (x + dx), py - y) < 26);
    if (thorn >= 0) { t.ouch++; wrongSnd(); floatText(T('🌵 哎喲！是刺', '🌵 Ouch! A thorn'), cw / 2, ch * 0.3); renderPanel(); return; }
    const i = M.TONGUE.leaves.findIndex(([x, y], k) => !t.got.includes(k) && Math.hypot(px - (x + dx), py - y) < 44);
    if (i >= 0) leafGrab(i);
  }
  function leafGrab(i) {
    const t = rs.tg; if (t.got.includes(i) || t.anim) return;
    t.anim = { i, k: 0 }; slurp();
  }
  function tongueQuiz(a) { const t = rs.tg; if (t.quiz === 'sun') return; t.quiz = a; if (a === 'sun') setTimeout(() => labCard('tongue'), 300); else wrongSnd(); renderPanel(); }
  function drawTongue(dt) {
    labBg('#2c4a3a', '#3e3424');
    const W = NV(), dx = W < 700 ? -300 : 0, t = rs.tg, mouth = [W < 700 ? 150 : 330, 330];
    // 樹枝
    ctx.strokeStyle = '#6d4c2c'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(W, 160); ctx.quadraticCurveTo(W - 200, 300, 520 + dx, 470); ctx.stroke();
    ctx.lineWidth = 6;
    for (const [x, y] of M.TONGUE.leaves) { ctx.beginPath(); ctx.moveTo(x + dx + 40, y + 20); ctx.lineTo(Math.min(W - 10, x + dx + 140), y + 40); ctx.stroke(); }
    // 刺
    for (const [x, y] of M.TONGUE.thorns) { ctx.fillStyle = '#f1ead2'; ctx.beginPath(); ctx.moveTo(x + dx - 6, y + 8); ctx.lineTo(x + dx, y - 26); ctx.lineTo(x + dx + 6, y + 8); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + dx - 6, y + 6); ctx.lineTo(x + dx - 26, y + 16); ctx.lineTo(x + dx - 2, y + 14); ctx.fill(); }
    // 葉子
    M.TONGUE.leaves.forEach(([x, y], i) => { if (t.got.includes(i) || (t.anim && t.anim.i === i && t.anim.k > 0.5)) return; ctx.fillStyle = '#7fd36a'; for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.ellipse(x + dx + Math.cos(j * 1.6) * 14, y + Math.sin(j * 1.6) * 10, 16, 8, j * 1.6, 0, 7); ctx.fill(); } });
    // 頭
    ctx.save(); ctx.translate(mouth[0] - 90, mouth[1]); ctx.fillStyle = '#e2b46a'; ctx.beginPath(); ctx.ellipse(40, 0, 95, 42, -0.1, 0, 7); ctx.fill(); ctx.fillStyle = '#c99a58'; ctx.beginPath(); ctx.ellipse(110, 8, 32, 30, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#1b0f06'; ctx.beginPath(); ctx.arc(20, -12, 7, 0, 7); ctx.fill(); ctx.strokeStyle = '#e2b46a'; ctx.lineWidth = 10; for (const ox2 of [-20, 5]) { ctx.beginPath(); ctx.moveTo(ox2, -30); ctx.lineTo(ox2 - 12, -86); ctx.stroke(); }
    ctx.restore();
    // 舌頭動畫：繞過刺
    if (t.anim) {
      t.anim.k += dt * 1.6; const [lx0, ly] = M.TONGUE.leaves[t.anim.i], lx = lx0 + dx, k = t.anim.k < 0.5 ? t.anim.k * 2 : 2 - t.anim.k * 2;
      const ex = lerp(mouth[0] + 30, lx, k), ey = lerp(mouth[1] + 10, ly, k), cxp = (mouth[0] + lx) / 2, cyp = Math.max(mouth[1], ly) + 90;
      ctx.strokeStyle = '#2b2f5e'; ctx.lineWidth = 14; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(mouth[0] + 30, mouth[1] + 10); ctx.quadraticCurveTo(lerp(mouth[0], cxp, k), lerp(mouth[1], cyp, k), ex, ey); ctx.stroke();
      if (t.anim.k >= 1) { t.got.push(t.anim.i); t.anim = null; munch(); if (t.got.length >= M.TONGUE.leaves.length) ding(); renderPanel(); }
    }
    vfit(T(`🍃 ${t.got.length}/${M.TONGUE.leaves.length}　點葉子，別點到刺`, `🍃 ${t.got.length}/${M.TONGUE.leaves.length}  Tap leaves, not thorns`), W / 2, 40, W - 40, { size: 20, color: '#fff3d6' });
  }
  // 3) 天然抗荷服
  function legStand(id) { const l = rs.lg; if (l.sel && l.t < 5) return; l.sel = id; l.t = 0; pop(500, 0.08); renderPanel(); }
  function legQuiz(a) { const l = rs.lg; if (l.quiz === 'gsuit') return; l.quiz = a; if (a === 'gsuit') setTimeout(() => labCard('gsuit'), 300); else wrongSnd(); renderPanel(); }
  function drawLegs(dt) {
    labBg('#2a2f48', '#3a2f2a');
    const W = NV(), l = rs.lg;
    if (l.sel && l.t < 5) { l.t += dt; if (l.t >= 5) { l.tried[l.sel] = true; ding(); renderPanel(); } }
    M.LEGS.forEach((leg, i) => {
      const x = W * (i + 0.5) / 3, top = 130, bot = 540, on = l.sel === leg.id;
      const sw = on ? M.legSwell(leg, l.t) : l.tried[leg.id] ? M.legSwell(leg, 5) : 0;
      const wTop = 46, wBot = 26 + sw * 44;
      ctx.fillStyle = leg.id === 'gsuit' ? '#5f7a4a' : '#e2b46a';
      ctx.beginPath(); ctx.moveTo(x - wTop, top); ctx.lineTo(x + wTop, top); ctx.quadraticCurveTo(x + wBot + 6, (top + bot) / 2, x + wBot, bot - 30); ctx.lineTo(x - wBot, bot - 30); ctx.quadraticCurveTo(x - wBot - 6, (top + bot) / 2, x - wTop, top); ctx.fill();
      if (leg.id !== 'gsuit') { ctx.save(); ctx.clip(); ctx.fillStyle = '#8a4a22'; for (let j = 0; j < 6; j++) { ctx.beginPath(); ctx.ellipse(x + (j % 2 ? 14 : -14), top + 30 + j * 55, 16, 12, 0, 0, 7); ctx.fill(); } ctx.restore(); }
      else { ctx.strokeStyle = '#3d5230'; ctx.lineWidth = 3; for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.moveTo(x - 40, top + 40 + j * 70); ctx.lineTo(x + 40, top + 40 + j * 70); ctx.stroke(); } }
      // 緊繃的皮膚：外圈線
      if (leg.squeeze > 0.5) { ctx.strokeStyle = '#b8ffcf'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.strokeRect(x - wTop - 6, top + 20, wTop * 2 + 12, bot - top - 60); ctx.setLineDash([]); }
      // 蹄
      ctx.fillStyle = '#3b2413'; ctx.beginPath(); ctx.ellipse(x, bot - 22, 30, 16, 0, 0, 7); ctx.fill();
      // 漏出來的液體
      if (sw > 0.05) { ctx.fillStyle = `rgba(120,190,255,${0.3 + sw * 0.5})`; ctx.beginPath(); ctx.ellipse(x, bot - 60, wBot + 10, 26 * sw + 6, 0, 0, 7); ctx.fill(); }
      if (on && l.t < 5) for (let j = 0; j < 3; j++) { const yy = top + ((time * 160 + j * 120) % (bot - top - 60)); ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.arc(x, yy, 6, 0, 7); ctx.fill(); }
      vfit(L(LEG_TEXT[leg.id].name), x, W < 700 ? 112 : 90, W / 3 - 20, { size: 18, color: '#fff3d6' });
      if (on || l.tried[leg.id]) vfit(sw > 0.4 ? T('😣 腫起來了', '😣 Swollen') : T('🙂 沒有腫', '🙂 No swelling'), x, W < 700 ? 572 : 600, W / 3 - 20, { size: 17, color: sw > 0.4 ? '#9fd0ff' : '#b8ffcf' });
    });
    vfit(T('腳比心臟低 1.9 m：腳的血壓 ≈ 心臟 + 147 mmHg', 'Feet 1.9 m below the heart: pressure ≈ heart + 147 mmHg'), W < 700 ? (W - 110) / 2 : W / 2, 40, W < 700 ? W - 140 : W - 40, { size: 17, color: '#ffd1de' });
  }
  // 4) 四種長頸鹿
  function coat(style, seed, x, y, w, h) {
    const r = M.rng(seed);
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const bg = { pale: '#f0dfc0', net: '#f6f0e4', star: '#e9cf9a', blotch: '#e7cf9e' }[style];
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    const cs = style === 'net' ? 46 : style === 'pale' ? 50 : 40;
    for (let gx = x - cs; gx < x + w + cs; gx += cs) for (let gy2 = y - cs; gy2 < y + h + cs; gy2 += cs * 0.86) {
      const cx = gx + (Math.round((gy2 - y) / (cs * 0.86)) % 2 ? cs / 2 : 0) + (r() - 0.5) * cs * 0.3, cy = gy2 + (r() - 0.5) * cs * 0.3;
      if (style === 'net') { ctx.fillStyle = '#8f3a18'; ctx.beginPath(); for (let a = 0; a < 6; a++) { const ang = a / 6 * 6.283 + 0.5, rr = cs * 0.52 * (0.9 + r() * 0.15); ctx[a ? 'lineTo' : 'moveTo'](cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr); } ctx.closePath(); ctx.fill(); }
      else if (style === 'pale') { ctx.fillStyle = '#a5582a'; ctx.beginPath(); for (let a = 0; a < 6; a++) { const ang = a / 6 * 6.283 + 0.3, rr = cs * 0.4 * (0.85 + r() * 0.2); ctx[a ? 'lineTo' : 'moveTo'](cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr); } ctx.closePath(); ctx.fill(); }
      else if (style === 'star') { ctx.fillStyle = '#5a2c12'; ctx.beginPath(); const nn = 14; for (let a = 0; a < nn; a++) { const ang = a / nn * 6.283, rr = cs * (a % 2 ? 0.2 : 0.42) * (0.8 + r() * 0.4); ctx[a ? 'lineTo' : 'moveTo'](cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr); } ctx.closePath(); ctx.fill(); }
      else { ctx.fillStyle = '#7a4320'; ctx.beginPath(); ctx.ellipse(cx, cy, cs * 0.36, cs * 0.32, r() * 3, 0, 7); ctx.fill(); ctx.fillStyle = '#a46a3a'; ctx.beginPath(); ctx.ellipse(cx, cy, cs * 0.14, cs * 0.12, 0, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }
  /** 一小塊身體＋一隻腳（北方長頸鹿的腳下半部是白的）。 */
  function coatCard(sp, seed, x, y, w, h) {
    coat(sp.style, seed, x, y, w, h * 0.62);
    const lx = x + w * 0.35, lw = w * 0.22, ly = y + h * 0.62, lh = h * 0.38;
    ctx.fillStyle = '#1a2230'; ctx.fillRect(x, ly, w, lh);
    if (sp.style === 'pale') { coat(sp.style, seed + 1, lx, ly, lw, lh * 0.35); ctx.fillStyle = '#f6efe2'; ctx.fillRect(lx, ly + lh * 0.35, lw, lh * 0.65); }
    else coat(sp.style, seed + 1, lx, ly, lw, lh);
    ctx.strokeStyle = '#ffffff44'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  }
  const spNow = () => M.SPECIES.find((q) => q.id === M.SP_ORDER[Math.min(rs.sp.i, M.SP_ORDER.length - 1)]);
  function spAnswer(id) {
    if (rs.sp.i >= M.SP_ORDER.length || rs.sp.ans === 'right') return;
    if (id === spNow().id) { rs.sp.ans = 'right'; ding(); confetti(cw / 2, ch * 0.5); } else { rs.sp.ans = 'wrong'; rs.sp.pick = id; wrongSnd(); }
    renderPanel();
  }
  function spNext() { if (rs.sp.ans !== 'right') return; rs.sp.i++; rs.sp.ans = null; rs.sp.pick = null; pop(600, 0.1); if (rs.sp.i >= M.SP_ORDER.length) labCard('species'); else renderPanel(); }
  function drawSpecies() {
    labBg('#2a2f3c', '#3b3324');
    const W = NV(), n = W < 700, cw2 = n ? 130 : 190, gap = (W - cw2 * 4) / 5;
    M.SPECIES.forEach((sp, i) => { const x = gap + i * (cw2 + gap); coatCard(sp, sp.seed, x, 60, cw2, cw2 * 0.8); vfit(L(SP_TEXT[sp.id].name), x + cw2 / 2, 60 + cw2 * 0.8 + 22, cw2 + gap - 6, { size: 15, color: '#fff3d6' }); });
    if (rs.sp.i < M.SP_ORDER.length) {
      const sp = spNow(), w = n ? 300 : 380, h = w * 0.62, x = (W - w) / 2, y = 330;
      ctx.fillStyle = 'rgba(8,14,24,.7)'; rrect(x - 14, y - 40, w + 28, h + 54, 16); ctx.fill();
      vtext(T(`📸 相機拍到的長頸鹿 ${rs.sp.i + 1}/4：是哪一種？`, `📸 Camera photo ${rs.sp.i + 1}/4: which species?`), W / 2, y - 20, { size: 16, color: '#cfe3f1' });
      coatCard(sp, sp.seed + 40 + rs.sp.i * 7, x, y, w, h);
    } else vtext(T('🦒 四種都認出來了！', '🦒 All four identified!'), W / 2, 450, { size: 28, color: '#ffd56a' });
  }
  // 5) 侏儒長頸鹿
  function dwAnswer(a) {
    const d = rs.dw; if (d.q >= 2) return;
    const right = d.q === 0 ? a === M.DWARF.ans : a === 'photo';
    if (right) { d.q++; d.pick = null; ding(); if (d.q >= 2) setTimeout(() => labCard('dwarf'), 300); }
    else { d.pick = a; wrongSnd(); }
    renderPanel();
  }
  function miniGiraffe(x, base, legLen, neck, label, glowLegs) {
    const k = 60;
    ctx.strokeStyle = '#e2b46a'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    for (const dx of [-38, -24, 26, 40]) { ctx.beginPath(); ctx.moveTo(x + dx, base - legLen * k); ctx.lineTo(x + dx, base); ctx.stroke(); }
    if (glowLegs) { ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 3; ctx.strokeRect(x - 52, base - legLen * k - 4, 104, legLen * k + 8); }
    ctx.fillStyle = '#e2b46a'; ctx.beginPath(); ctx.ellipse(x, base - legLen * k - 14, 58, 26, -0.1, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, base - legLen * k - 14, 58, 26, -0.1, 0, 7); ctx.clip(); patches(x, base - legLen * k - 14, 58, 26, 4); ctx.restore();
    ctx.strokeStyle = '#e2b46a'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x + 40, base - legLen * k - 24); ctx.lineTo(x + 40 + neck * 22, base - legLen * k - 24 - neck * k); ctx.stroke();
    ctx.fillStyle = '#e2b46a'; ctx.beginPath(); ctx.ellipse(x + 56 + neck * 22, base - legLen * k - 28 - neck * k, 26, 12, 0.2, 0, 7); ctx.fill();
    vtext(label, x + 10, base + 26, { size: 17, color: '#fff3d6' });
  }
  function drawDwarf() {
    labBg('#2e3a4e', '#3d3626');
    const W = NV(), base = 520;
    ctx.fillStyle = '#5a4a2a'; ctx.fillRect(0, base, W, VIEW.h - base);
    miniGiraffe(W * 0.28, base, 2.6, 2.4, T('一般的長頸鹿', 'Typical giraffe'), false);
    miniGiraffe(W * 0.7, base, 1.2, 2.4, T('Gimli（烏干達）', 'Gimli (Uganda)'), rs.dw.q >= 1);
    vfit(T('一隻很高、一隻矮矮的：哪裡不一樣？', 'One tall, one short: what is different?'), W / 2, 40, W - 40, { size: 20, color: '#fff3d6' });
  }
  // 6) 沉默的滅絕
  function siAnswer(help) {
    const si = rs.si; if (si.i >= M.SILENT.length) return;
    if (M.SILENT[si.i].help === help) { si.i++; si.pick = null; pop(700, 0.1); if (si.i >= M.SILENT.length) setTimeout(() => labCard('silent'), 300); }
    else { si.pick = help; wrongSnd(); }
    renderPanel();
  }
  function drawSilent() {
    labBg('#2a2c3a', '#3a2e24');
    const W = NV(), si = rs.si;
    if (si.i < M.SILENT.length) {
      const c = M.SILENT[si.i], t = SILENT_TEXT[c.id];
      ctx.fillStyle = 'rgba(8,14,24,.7)'; rrect(W * 0.12, 120, W * 0.76, 300, 24); ctx.fill();
      vtext(t.ico, W / 2, 210, { size: 80, outline: null });
      vfit(L(t.name), W / 2, 320, W * 0.7, { size: 22, color: '#fff3d6' });
      vfit(T(`${si.i + 1}/${M.SILENT.length}　這會幫助還是傷害長頸鹿？`, `${si.i + 1}/${M.SILENT.length}  Does this help or harm giraffes?`), W / 2, 380, W * 0.7, { size: 17, color: '#cfe3f1' });
    } else {
      const max = 170000, bw = W < 700 ? 110 : 150, x0 = (W - bw * 3 - 80) / 2;
      M.POP.forEach((p, i) => { const h = p.n / max * 360, x = x0 + i * (bw + 40); ctx.fillStyle = i === 1 ? '#d6704a' : '#e2b46a'; ctx.fillRect(x, 540 - h, bw, h); vtext(`${p.y}`, x + bw / 2, 570, { size: 18, color: '#fff3d6' }); vtext(T(`約 ${Math.round(p.n / 1000) / 10} 萬`, `~${Math.round(p.n / 1000)}k`), x + bw / 2, 540 - h - 18, { size: 18, color: '#fff' }); });
      vfit(T('非洲野外的長頸鹿大約幾隻（估計）', 'Estimated wild giraffes in Africa'), W / 2, 60, W - 40, { size: 20, color: '#fff3d6' });
    }
  }

  // ---------- 版面 ----------
  function gameTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'top') return cg.demo ? T('看到了嗎？<b>抬一點、停一下</b>，讓腦的血壓留在綠色；頭一低過心臟線就<b>按住 🛡️</b>，回到上面就<b>放開</b>。換你！', 'See? <b>Lift a little, then pause</b>, keeping the brain in the green; <b>hold 🛡️</b> once the head drops below the heart line and <b>let go</b> when it is back above. Your turn!') : clearTalk(lv.id);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result] || FAIL.faint)} ${fixTalk()}`;
    if (cg.demo) return T('隊長示範中：注意看<b>左上角的腦血壓</b>和<b>護腦網</b>什麼時候開、什麼時候關。', 'Captain’s demo: watch the <b>brain pressure</b> top left and when the <b>shield</b> goes on and off.');
    if (cg.auto) return T('自動過關中……', 'Auto-playing…');
    if (s.ph === 'run') return T('<b>按住 🏃 跑！</b>腳比心臟低快 2 公尺，跑步時腳的血壓更高。長頸鹿的腿有<b>又厚又緊的皮膚</b>，像飛行員的<b>抗荷服</b>，腳才不會腫。', '<b>Hold 🏃 Run!</b> Your feet are almost 2 m below your heart, and running pushes their pressure even higher. Giraffe legs have <b>thick, tight skin</b> like a pilot’s <b>G-suit</b>, so they do not swell.');
    if (lv.neck) return T('<b>圈變綠就按 💥</b>。甩下去時按住 🛡️、甩回來時放開；腦的血壓回到綠色再甩下一次。', '<b>Press 💥 when the ring is green.</b> Hold 🛡️ on the way down and release it on the way up; wait for the brain to be green before the next swing.');
    if (s.h < 0) return T('頭比心臟<b>低</b>：液柱的壓力<b>往腦袋壓</b>（紅色的線越長，壓得越多）。', 'Head <b>below</b> the heart: the column of blood <b>presses into the head</b> (the longer the red line, the more it pushes).');
    return T('頭比心臟<b>高</b>：心臟要用力把血推上去（藍色的線越長，腦分到的壓力越少）。', 'Head <b>above</b> the heart: the heart must push the blood up (the longer the blue line, the less pressure reaches the brain).');
  }
  function clearTalk(id) {
    return {
      leaves: T('<b>吃飽了！</b>長頸鹿的頭比心臟高 2 公尺左右，心臟要把血往上推，所以<b>心臟附近的血壓大約是人的兩倍多</b>（約 200–250 mmHg，人約 100）。抬頭要慢慢來，心臟才跟得上。', '<b>Full up!</b> A giraffe’s head is about 2 m above its heart, so the heart must push blood uphill: <b>blood pressure near the heart is more than twice a person’s</b> (about 200–250 mmHg; people about 100). Lift slowly so the heart can keep up.'),
      drink: T('<b>喝到水了！</b>頭比心臟低時，<b>液柱的壓力反過來往腦袋壓</b>。長頸鹿腦下面的<b>奇蹟網</b>、頸靜脈的<b>瓣膜</b>和會收緊的小血管，一起保護腦。真的長頸鹿是自動的，不用按按鈕喔。', '<b>You drank!</b> With the head below the heart, <b>the column of blood presses into the head</b>. The <b>wonder net</b> under the brain, <b>valves</b> in the jugular veins and tightening small vessels protect the brain together. Real giraffes do this automatically, no buttons needed.'),
      lion: T('<b>獅子沒得逞！</b>長頸鹿喝水時要張開前腳、把頭低到地面，是最危險的時候，所以牠們常常<b>喝幾口就抬頭看看</b>。', '<b>The lion missed out!</b> Drinking, with front legs splayed and head on the ground, is a giraffe’s riskiest moment, so they often <b>take a few sips, then look up</b>.'),
      neck: T('<b>你贏了脖擊！</b>公長頸鹿用脖擊比力氣，贏的比較有機會找到伴侶。長脖子是為了打架，還是為了吃高處的葉子？科學家到現在還在爭論。', '<b>You won the necking contest!</b> Male giraffes neck to test strength, and winners are more likely to mate. Did long necks evolve for fighting or for reaching high leaves? Scientists still argue.'),
      study: T('<b>研究完成！</b>真實的研究發現：長頸鹿低頭時，<b>心臟高度的血壓先降下來</b>；喝水時<b>又升回來</b>；頭裡的小血管會收緊保護自己。看看下面你的感測器紀錄！', '<b>Study complete!</b> The real study found that as a giraffe lowers its head, <b>blood pressure at heart level falls</b>, then <b>rises back while it drinks</b>, while small vessels in the head tighten to protect it. Look at your sensor record below!'),
    }[id];
  }
  function fixTalk() {
    const r = cg.result, Lv = lvNow();
    if (r === 'faint') return T('改進：<b>抬一點、停一下</b>，等腦的血壓回到綠色再繼續；頭過了心臟線就<b>放開 🛡️</b>。不要用手指一下子拖到最高。', 'Fix: <b>lift a little, then pause</b> until the brain is green again, and <b>release 🛡️</b> once the head passes the heart line. Do not drag straight to the top.');
    if (r === 'flood') return Lv.shield ? T('改進：頭一低過心臟線就<b>按住 🛡️ 護腦網</b>，而且<b>慢慢低頭</b>，讓心臟有時間放鬆。', 'Fix: <b>hold 🛡️</b> as soon as the head drops below the heart line, and <b>lower slowly</b> so the heart has time to relax.') : T('改進：<b>慢慢低頭</b>，讓心臟有時間放鬆，不要一下子拖到最低。', 'Fix: <b>lower your head slowly</b> so the heart has time to relax; do not drag straight to the bottom.');
    if (r === 'lion') return T('改進：草在動、🦁 條變紅，就<b>慢慢抬頭看一看</b>（頭要抬到心臟線上面）；喝一下、看一下。', 'Fix: when the grass moves and the 🦁 bar turns red, <b>lift your head slowly and look</b> (above the heart line); sip, look, sip.');
    if (r === 'rival') return T('改進：等地上的圈<b>變綠</b>才甩，甩空了對手會頂回來；甩下去按住 🛡️，甩回來放開。', 'Fix: swing only when the ring <b>turns green</b>; a miss lets your rival hit back. Hold 🛡️ on the way down and release it on the way up.');
    if (r === 'hungry') return T('改進：看發亮的葉子在哪，把頭移到同樣高度<b>停一下</b>就吃到了。', 'Fix: move your head to the height of the glowing leaf and <b>hold still</b> for a moment to eat it.');
    return T('改進：頭要碰到水面才喝得到；喝飽以後抬頭、<b>站穩 1 秒</b>才算完成。', 'Fix: the head must reach the water to drink; when full, lift and <b>stand steady for 1 second</b> to finish.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'column') {
      const r = rs.col;
      if (r.r >= M.COLUMN.length) {
        if (r.wq === 'smaller') return L(REC.column.text);
        if (r.wq === 'bigger') return T('再想想：水的密度 1000，血液 1050，<b>比較輕</b>的液體柱子壓力會？切換看看數字。', 'Think again: water is 1000 kg/m³ and blood 1050. Will a <b>lighter</b> liquid column press more or less? Switch and compare.');
        return T('最後一題：把血液換成水（只是比一比），一樣 1.5 公尺高，液柱的壓力會變大還是變小？可以先切換看看。', 'Last one: swap blood for water (just to compare). At the same 1.5 m, does the column term get bigger or smaller? Try switching first.');
      }
      const c = colRound();
      if (r.ans === 'right') return c.ans === 'same' ? T('<b>對！</b>同高時液柱這一項是 <b>0</b>，可是血壓不是 0——心臟還是一直在推。', '<b>Right!</b> At equal height the column term is <b>0</b>, but blood pressure is not 0: the heart is still pushing.') : c.ans === 'lower' ? T('<b>對！</b>頭比心臟高，血要往上爬，頭那裡的壓力<b>變少</b>（負號）。所以長頸鹿的心臟要特別用力。', '<b>Right!</b> With the head above the heart, the blood must climb, so pressure at the head is <b>lower</b> (negative). That is why a giraffe’s heart works so hard.') : T('<b>對！</b>頭比心臟低，液柱反過來往頭壓，壓力<b>變多</b>（正號）。這就是長頸鹿低頭喝水要保護腦的原因。', '<b>Right!</b> With the head below the heart, the column presses towards the head, so pressure there is <b>higher</b> (positive). That is why drinking giraffes must protect their brains.');
      if (r.ans === 'wrong') return T('再看看右邊的數字是<b>正</b>還是<b>負</b>：正＝變多，負＝變少，0＝一樣。', 'Look at the number on the right again: <b>positive</b> = higher, <b>negative</b> = lower, 0 = the same.');
      if (colAt()) return T('到了！頭那裡的壓力，和心臟比起來是？', 'There! Compared with the heart, the pressure at the head is…');
      return T(`這是舊實驗「長頸鹿低頭的壓力」。用 ⬆ ⬇ 把頭移到<b>${c.h > 0 ? `比心臟高 ${c.h} 公尺` : c.h < 0 ? `比心臟低 ${-c.h} 公尺` : '和心臟一樣高'}</b>（黃色框框）。`, `This was the old “giraffe head pressure” experiment. Use ⬆ ⬇ to move the head <b>${c.h > 0 ? `${c.h} m above the heart` : c.h < 0 ? `${-c.h} m below the heart` : 'level with the heart'}</b> (the yellow box).`);
    }
    if (st === 'tongue') {
      const t = rs.tg;
      if (labDone.tongue && t.quiz === 'sun') return L(REC.tongue.text);
      if (t.quiz && t.quiz !== 'sun') return T('不太對喔。長頸鹿一天花很多時間在大太陽下吃東西，舌頭一直伸出來……', 'Not quite. Giraffes spend hours a day eating in strong sun, with their tongues out a lot…');
      if (t.got.length >= M.TONGUE.leaves.length) return T('葉子都吃到了！你有沒有發現舌頭是<b>深藍黑色</b>的？猜猜看為什麼？', 'You got all the leaves! Did you notice the tongue is <b>dark blue-black</b>? Why might that be?');
      return T('長頸鹿的舌頭大約 <b>45–50 公分</b>，很靈活。<b>點葉子</b>讓舌頭繞過刺把葉子捲回來；點到刺會痛喔！', 'A giraffe’s tongue is about <b>45–50 cm</b> long and very nimble. <b>Tap the leaves</b> to curl the tongue round the thorns; tap a thorn and it hurts!');
    }
    if (st === 'gsuit') {
      const l = rs.lg;
      if (labDone.gsuit && l.quiz === 'gsuit') return L(REC.gsuit.text);
      if (l.quiz && l.quiz !== 'gsuit') return T('再想想：哪一個也是<b>把腿包緊</b>、不讓血積在腳上？', 'Think again: which one also <b>squeezes the legs</b> so blood does not pool in the feet?');
      if (M.LEGS.every((g) => l.tried[g.id])) return T('三條腿都站過了！長頸鹿的腿最像哪一個？', 'All three legs tested! Which one is a giraffe’s leg most like?');
      if (l.sel && l.t < 5) return T('站著不動 5 秒……看看腳下面會不會漏出液體、腫起來。', 'Standing still for 5 seconds… watch whether fluid leaks out and the foot swells.');
      return T('長頸鹿的腳比心臟低快 2 公尺，腳的血壓非常高。點三條腿，各站 5 秒，看哪一條會腫起來！', 'A giraffe’s feet are almost 2 m below its heart, so the pressure there is huge. Tap each leg to stand for 5 seconds and see which one swells!');
    }
    if (st === 'species') {
      if (rs.sp.i >= M.SP_ORDER.length) return L(REC.species.text);
      const sp = spNow();
      if (rs.sp.ans === 'right') return `${T('答對了！', 'Right!')} ${L(SP_TEXT[sp.id].tip)}`;
      if (rs.sp.ans === 'wrong') return `${T('再比比看。', 'Compare again.')} ${L(SP_TEXT[rs.sp.pick].tip)}`;
      return T('2016 年 DNA 研究發現長頸鹿有<b>四種</b>，斑紋也不一樣。比比上面的四張，相機拍到的是哪一種？（看白線、邊緣、和腳上有沒有斑點）', 'A 2016 DNA study found <b>four</b> giraffe species with different coats. Compare the four above: which one did the camera catch? (Look at the pale lines, the spot edges and the legs.)');
    }
    if (st === 'dwarf') {
      const d = rs.dw;
      if (d.q >= 2) return L(REC.dwarf.text);
      if (d.q === 1) return d.pick ? T('野生長頸鹿很難抓起來量，而且會讓牠緊張、受傷……科學家用什麼方法？', 'Catching wild giraffes to measure them is hard and stressful for them… what did scientists do instead?') : T('<b>對！是腿。</b>Gimli 的脖子是正常的，腿卻特別短。科學家要怎麼量野生長頸鹿的腿？', '<b>Yes, the legs.</b> Gimli’s neck is normal but its legs are very short. How do scientists measure a wild giraffe’s legs?');
      if (d.pick) return T('再比一比：兩隻的脖子差不多長喔，看看身體下面。', 'Compare again: their necks are about the same length; look underneath.');
      return T('2020 年科學家發表了兩隻很特別的野生長頸鹿。和一般的長頸鹿比一比，哪裡不一樣？', 'In 2020 scientists reported two very unusual wild giraffes. Compare with a typical giraffe: what is different?');
    }
    const si = rs.si;
    if (si.i >= M.SILENT.length) return L(REC.silent.text);
    if (si.pick !== null) return si.pick ? T('再想想：這件事會讓長頸鹿的家、食物或安全變少喔。', 'Think again: this takes away giraffes’ homes, food or safety.') : T('再想想：這件事是人在<b>幫忙</b>長頸鹿喔。', 'Think again: this is people <b>helping</b> giraffes.');
    return T('長頸鹿少了很多，卻很少人注意到，叫作<b>「沉默的滅絕」</b>。這件事會<b>幫助</b>還是<b>傷害</b>長頸鹿？', 'Giraffe numbers fell a lot while few people noticed: a <b>“silent extinction”</b>. Does this <b>help</b> or <b>harm</b> giraffes?');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('長頸鹿收集卡', 'Giraffe cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'game' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function starRule(lv) {
    const L0 = M.level(lv);
    return { fast: T(`${L0.par} 秒內完成`, `finish within ${L0.par} s`), calm: T('獅子沒靠近到紅色', 'lion never reached red'), clean: T('最多被頂 1 次', 'hit at most once'), green: T('腦幾乎一直在綠色', 'brain almost always green') }[L0.star3];
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'game') {
      const top = Math.max(unlockedLevel(), ...[...autoUnlocked]), st = cg.stage, auto = cg.demo || cg.auto, Lv = lvNow(), s = cg.s;
      panel.classList.toggle('playing', st === 'play');
      const pad = Lv.neck
        ? `<div class="two-btn"><button class="cta hold small shield" id="shield" type="button" ${auto ? 'disabled' : ''}>🛡️ ${T('護腦網', 'Shield')}<small>${T('按住／點一下開關', 'hold, or tap on/off')}</small></button><button class="cta small swing" id="swing" type="button" ${auto ? 'disabled' : ''}>💥 ${T('甩脖子', 'Swing')}</button></div>`
        : s.ph === 'run' ? `<div class="pad solo"><button class="cta hold climb" id="run" type="button" ${auto ? 'disabled' : ''}>🏃 ${T('按住：跑', 'Hold: run')}</button></div>`
          : `<div class="pad${Lv.shield ? '' : ' solo2'}">
            <button class="pm hold" id="up" type="button" ${auto ? 'disabled' : ''} aria-label="${T('按住抬頭', 'Hold to lift head')}"><span class="big">⬆</span>${T('抬頭', 'Up')}</button>
            ${Lv.shield ? `<button class="cta hold climb shield" id="shield" type="button" ${auto ? 'disabled' : ''}>🛡️ ${T('護腦網', 'Brain shield')}<small>${T('按住／點一下開關', 'hold, or tap on/off')}</small></button>` : `<span class="padnote">${T('按住移動頭，也可以在畫面上拖', 'Hold to move the head, or drag on the screen')}</span>`}
            <button class="pm hold" id="down" type="button" ${auto ? 'disabled' : ''} aria-label="${T('按住低頭', 'Hold to lower head')}"><span class="big">⬇</span>${T('低頭', 'Down')}</button>
          </div>`;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦒 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="meters">
            <div class="meter"><span>🧠 ${T('腦的血壓', 'Brain pressure')}</span><b id="m-b">-</b></div>
            <div class="meter"><span>❤️ ${T('心臟的血壓', 'Heart pressure')}</span><b id="m-h">-</b></div>
            <div class="meter"><span>📏 ${T('頭比心臟', 'Head vs heart')}</span><b id="m-x">-</b></div>
            <div class="meter"><span>🎯 ${T('目標', 'Goal')}</span><b id="m-g" class="goal">-</b></div>
          </div>
          ${pad}
          <p class="keys">${T(`鍵盤：↑ ↓ 移動頭${Lv.shield ? '、空白鍵 護腦網（用滑鼠的話，點一下 🛡️ 會一直開著，再點一下關掉）' : ''}${Lv.neck ? '、→ 甩脖子' : ''}${Lv.run ? '、→ 跑' : ''}。也可以在畫面上拖長頸鹿的頭。`, `Keyboard: ↑ ↓ move the head${Lv.shield ? ', Space brain shield (with a mouse, tap 🛡️ once to keep it on, tap again to turn it off)' : ''}${Lv.neck ? ', → swing' : ''}${Lv.run ? ', → run' : ''}. You can also drag the giraffe’s head on the screen.`)}</p>` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : cg.auto ? '🤖' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('過關！', 'Cleared!')}<small class="stars">${starsHtml(cg.demo || cg.auto ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo || cg.auto ? '' : `<p class="small">${T(`★ 過關　★ 沒有快要昏倒或腦脹　★ ${starRule(cg.lv)}`, `★ Clear　★ Never close to fainting or throbbing　★ ${starRule(cg.lv)}`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：長頸鹿研究站 →', 'Next: the giraffe lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      bindHold($('#up'), (on) => { cg.up = on; if (on) cg.drag = null; });
      bindHold($('#down'), (on) => { cg.down = on; if (on) cg.drag = null; });
      bindHold($('#shield'), (on) => { cg.shield = on; }, () => cg.shield);
      bindHold($('#run'), (on) => { cg.run = on; });
      $('#swing')?.addEventListener('pointerdown', (e) => { e.preventDefault(); ac(); if (cg.stage === 'play' && !cg.demo && !cg.auto) cg.swingReq = true; });
      $('#swing')?.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); cg.swingReq = true; } });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; padKey = `${Lv.id}|${s.ph}|${st}`; updatePlay();
    } else {
      panel.classList.remove('playing');
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'column') {
        const r = rs.col;
        if (r.r < M.COLUMN.length) {
          body = `<div class="pad det"><button class="pm" id="cu" type="button" aria-label="${T('頭往上 0.5 公尺', 'Head up 0.5 m')}"><span class="big">⬆</span>${T('抬頭', 'Up')}</button><span class="padnote">${T(`第 ${r.r + 1}/3 題`, `Question ${r.r + 1}/3`)}</span><button class="pm" id="cd" type="button" aria-label="${T('頭往下 0.5 公尺', 'Head down 0.5 m')}"><span class="big">⬇</span>${T('低頭', 'Down')}</button></div>
            ${colAt() ? (r.ans === 'right' ? `<button class="cta next" id="cnext" type="button">${r.r < M.COLUMN.length - 1 ? T('下一題 →', 'Next →') : T('下一步 →', 'Next step →')}</button>`
    : `<fieldset class="quiz"><legend><i>?</i>${T('頭那裡的壓力，比心臟：', 'Pressure at the head, compared with the heart, is:')}</legend><div class="scenes">${[['lower', '⬇', T('變少', 'Lower')], ['same', '＝', T('一樣', 'The same')], ['higher', '⬆', T('變多', 'Higher')]].map(([id, ico, tx]) => `<button type="button" data-ca="${id}"><span class="big">${ico}</span><span>${tx}</span></button>`).join('')}</div></fieldset>`) : ''}`;
        } else {
          body = `<div class="two-btn"><button class="cta small" id="rb" type="button" aria-pressed="${r.rho === M.RHO}">🩸 ${T('血液', 'Blood')}</button><button class="cta small paw" id="rw" type="button" aria-pressed="${r.rho === M.RHO_W}">💧 ${T('水', 'Water')}</button></div>
            <fieldset class="quiz"><legend><i>?</i>${T('換成水，1.5 公尺的液柱壓力會？', 'With water, the 1.5 m column term becomes…')}</legend><div class="two">${[['smaller', T('變小一點', 'A little smaller')], ['bigger', T('變大一點', 'A little bigger')]].map(([id, tx]) => `<button type="button" data-wq="${id}" class="${r.wq === id ? (id === 'smaller' ? 'right' : 'wrong') : ''}" ${r.wq === 'smaller' ? 'disabled' : ''}>${tx}</button>`).join('')}</div></fieldset>`;
        }
      } else if (st === 'tongue') {
        const t = rs.tg;
        body = t.got.length < M.TONGUE.leaves.length ? `<div class="scenes five" role="group" aria-label="${T('葉子', 'Leaves')}">${M.TONGUE.leaves.map((_, i) => `<button type="button" data-leaf="${i}" class="${t.got.includes(i) ? 'done' : ''}" ${t.got.includes(i) ? 'disabled' : ''}><span class="big">🍃</span><span>${i + 1}</span></button>`).join('')}</div>`
          : `<fieldset class="quiz"><legend><i>?</i>${T('長頸鹿的舌頭為什麼是深藍黑色？', 'Why might a giraffe’s tongue be dark blue-black?')}</legend><div class="two three">${[['sun', T('☀️ 防曬（科學家的猜想）', '☀️ Sunscreen (scientists’ best guess)')], ['berry', T('🫐 吃太多藍莓', '🫐 Too many blueberries')], ['cold', T('🥶 冷到發紫', '🥶 Purple from the cold')]].map(([id, tx]) => `<button type="button" data-tq="${id}" class="${t.quiz === id ? (id === 'sun' ? 'right' : 'wrong') : ''}" ${t.quiz === 'sun' ? 'disabled' : ''}>${tx}</button>`).join('')}</div></fieldset>`;
      } else if (st === 'gsuit') {
        const l = rs.lg;
        body = `<div class="scenes" role="group" aria-label="${T('三條腿', 'Three legs')}">${M.LEGS.map((g) => `<button type="button" data-leg="${g.id}" class="${l.tried[g.id] ? 'done' : ''}" aria-pressed="${l.sel === g.id}"><span class="big">${LEG_TEXT[g.id].ico}</span><span>${L(LEG_TEXT[g.id].name)}</span></button>`).join('')}</div>
          ${M.LEGS.every((g) => l.tried[g.id]) ? `<fieldset class="quiz"><legend><i>?</i>${T('長頸鹿的腿最像什麼？', 'A giraffe’s leg is most like…')}</legend><div class="two">${[['gsuit', T('🧑‍✈️ 飛行員的抗荷服', '🧑‍✈️ A pilot’s G-suit')], ['ring', T('🛟 游泳圈', '🛟 A swim ring')]].map(([id, tx]) => `<button type="button" data-lq="${id}" class="${l.quiz === id ? (id === 'gsuit' ? 'right' : 'wrong') : ''}" ${l.quiz === 'gsuit' ? 'disabled' : ''}>${tx}</button>`).join('')}</div></fieldset>` : ''}`;
      } else if (st === 'species') {
        body = rs.sp.i >= M.SP_ORDER.length ? '' : rs.sp.ans === 'right' ? `<button class="cta next" id="snext" type="button">${rs.sp.i < M.SP_ORDER.length - 1 ? T('下一張照片 →', 'Next photo →') : T('完成 →', 'Finish →')}</button>`
          : `<div class="scenes four" role="group" aria-label="${T('哪一種', 'Which species')}">${M.SPECIES.map((sp) => `<button type="button" data-sp="${sp.id}" class="${rs.sp.pick === sp.id ? 'wrongpick' : ''}"><span class="big">🦒</span><span>${L(SP_TEXT[sp.id].name)}</span></button>`).join('')}</div>`;
      } else if (st === 'dwarf') {
        const d = rs.dw;
        body = d.q === 0 ? `<div class="scenes" role="group" aria-label="${T('哪裡不一樣', 'What is different')}">${[['neck', '🦒', T('脖子', 'Neck')], ['legs', '🦵', T('腿', 'Legs')], ['tail', '〰️', T('尾巴', 'Tail')]].map(([id, ico, tx]) => `<button type="button" data-dw="${id}" class="${d.pick === id ? 'wrongpick' : ''}"><span class="big">${ico}</span><span>${tx}</span></button>`).join('')}</div>`
          : d.q === 1 ? `<div class="scenes" role="group" aria-label="${T('怎麼量', 'How to measure')}">${[['photo', '📸', T('從照片量', 'From photos')], ['catch', '🪢', T('抓起來用尺量', 'Catch it, use a ruler')]].map(([id, ico, tx]) => `<button type="button" data-dw="${id}" class="${d.pick === id ? 'wrongpick' : ''}"><span class="big">${ico}</span><span>${tx}</span></button>`).join('')}</div>` : '';
      } else {
        body = rs.si.i >= M.SILENT.length ? '' : `<div class="two-btn"><button class="cta small yes" id="shelp" type="button">👍 ${T('幫助', 'Helps')}</button><button class="cta small no" id="sharm" type="button">👎 ${T('傷害', 'Harms')}</button></div>`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('column') ? 'done' : ''}">${T('液柱壓力：頭高、同高、頭低各一題', 'Liquid column: head up, level and down')}</li>
          <li class="${done('tongue') ? 'done' : ''}">${T('用藍黑舌頭繞過刺吃 5 片葉子', 'Eat 5 leaves round the thorns')}</li>
          <li class="${done('gsuit') ? 'done' : ''}">${T('三條腿各站 5 秒，找出天然抗荷服', 'Stand three legs for 5 s; find the G-suit')}</li>
          <li class="${done('species') ? 'done' : ''}">${T('認出四種長頸鹿的斑紋', 'Identify the four species by their coats')}</li>
          <li class="${done('dwarf') ? 'done' : ''}">${T('找出侏儒長頸鹿哪裡不一樣', 'Spot what is different about a dwarf giraffe')}</li>
          <li class="${done('silent') ? 'done' : ''}">${T('沉默的滅絕：分出幫助和傷害', 'Silent extinction: help or harm?')}</li>
        </ul>
        ${STATIONS.every(done) ? `<p class="fact">🎧 ${T(`六站都完成了！你是<b>長頸鹿博士</b>。<a href="${C.podcast.url}">聽 ${C.podcast.ep}</a> 聽更多長頸鹿的祕密。`, `All six stations done! You are a <b>giraffe doctor</b>. <a href="${C.podcast.url}">Listen to ${C.podcast.ep}</a> for more giraffe secrets.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-ca]').forEach((b) => { b.onclick = () => colAnswer(b.dataset.ca); });
      panel.querySelectorAll('[data-wq]').forEach((b) => { b.onclick = () => colWater(b.dataset.wq); });
      panel.querySelectorAll('[data-leaf]').forEach((b) => { b.onclick = () => leafGrab(+b.dataset.leaf); });
      panel.querySelectorAll('[data-tq]').forEach((b) => { b.onclick = () => tongueQuiz(b.dataset.tq); });
      panel.querySelectorAll('[data-leg]').forEach((b) => { b.onclick = () => legStand(b.dataset.leg); });
      panel.querySelectorAll('[data-lq]').forEach((b) => { b.onclick = () => legQuiz(b.dataset.lq); });
      panel.querySelectorAll('[data-sp]').forEach((b) => { b.onclick = () => spAnswer(b.dataset.sp); });
      panel.querySelectorAll('[data-dw]').forEach((b) => { b.onclick = () => dwAnswer(b.dataset.dw); });
      $('#cu')?.addEventListener('click', () => colMove(1));
      $('#cd')?.addEventListener('click', () => colMove(-1));
      $('#cnext')?.addEventListener('click', colNext);
      $('#rb')?.addEventListener('click', () => colRho(M.RHO));
      $('#rw')?.addEventListener('click', () => colRho(M.RHO_W));
      $('#snext')?.addEventListener('click', spNext);
      $('#shelp')?.addEventListener('click', () => siAnswer(true));
      $('#sharm')?.addEventListener('click', () => siAnswer(false));
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  /** 按住型的按鈕。 */
  /** 按住＝開；latch：點一下（很快放開）就一直開著，再點一下關掉（只有滑鼠的人也能一邊開護腦網一邊動頭）。 */
  function bindHold(el, set, latch) {
    if (!el) return;
    let at = 0, eat = false;
    const on = (e) => {
      if (el.disabled) return; ac(); e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      if (latch && latch()) { eat = true; set(false); el.classList.remove('down', 'latched'); return; }
      eat = false; at = performance.now(); set(true); el.classList.add('down');
    };
    const off = () => {
      if (eat) { eat = false; return; }
      if (!el.classList.contains('down')) return;
      if (latch && performance.now() - at < 300) { el.classList.add('latched'); return; }
      set(false); el.classList.remove('down');
    };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); if (el.disabled) return; set(true); el.classList.add('down'); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); off(); } });
  }
  let gameKey = '', labKey = '', padKey = '';
  function updatePlay() {
    if (tab !== 'game' || !$('#talk')) return;
    const s = cg.s, Lv = lvNow();
    // 跑完換成一般的按鈕
    const pk = `${Lv.id}|${s.ph}|${cg.stage}`; if (cg.stage === 'play' && pk !== padKey) { renderPanel(); return; }
    const set = (id, v, cls) => { const el = $(id); if (!el) return; if (el.textContent !== v) el.textContent = v; if (cls !== undefined && el.className !== cls) el.className = cls; };
    set('#m-b', `${Math.round(s.B)}`, s.B < M.LO || s.B > M.HI ? 'hot' : 'ok');
    set('#m-h', `${Math.round(s.H)}`, '');
    set('#m-x', `${sgn(s.h)} m`, s.h < 0 ? 'hot' : '');
    set('#m-g', s.ph === 'run' ? `🏃 ${Math.max(0, Lv.run - s.x).toFixed(0)} m` : Lv.leaves ? `🍃 ${s.leaf}/${Lv.leaves.length}` : Lv.drink ? `💧 ${Math.round(s.water / Lv.drink * 100)}%` : `💥 ${s.score}:${s.rival}`, 'goal');
    const bb = M.bareB(s);
    const shOn = cg.auto || cg.demo ? s.sh > 0.5 : cg.shield || cg.kShield;
    $('#shield')?.classList.toggle('on', shOn);
    $('#shield')?.classList.toggle('alert', shOn ? s.B < M.LO + 10 && s.h > 0.2 : bb > M.HI - 10 || (Lv.neck && s.sw && s.sw.ph === 'down'));
    $('#up')?.classList.toggle('alert', Lv.drink && s.water >= Lv.drink && s.h < 1.3 && s.B > 80);
    const sw = $('#swing'); if (sw) sw.classList.toggle('alert', M.inRange(s.t + (s.h - M.SWING_LOW) / M.SWING_DOWN) && !s.sw);
    const talk = gameTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[Lv.id].name)}：腦的血壓 ${Math.round(s.B)}，心臟 ${Math.round(s.H)}，頭比心臟 ${sgn(s.h)} 公尺。`, `${L(LEVEL_TEXT[Lv.id].name)}: brain ${Math.round(s.B)}, heart ${Math.round(s.H)}, head ${sgn(s.h)} m from the heart.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`長頸鹿研究站：${L(ST_TEXT[rs.st].name)}`, `Giraffe lab: ${L(ST_TEXT[rs.st].name)}`));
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('演化的摩天大樓', 'An evolutionary skyscraper')}</p>
          <h1>${T('長頸鹿的<em>血壓</em>挑戰', 'The giraffe <em>blood-pressure</em> challenge')}</h1>
          <p class="sub">${T('當長頸鹿的心臟和血管指揮官：抬頭吃葉子、低頭喝水、防獅子、比脖擊，腦的血壓都要剛剛好！', 'Command a giraffe’s heart and blood vessels: reach for leaves, drink, dodge lions and win a necking contest, keeping the brain’s blood pressure just right!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="game" aria-selected="${tab === 'game'}"><span class="n">1</span><span class="t">🦒 ${T('血壓挑戰', 'Pressure challenge')}<small>${T('抬頭、低頭、獅子、脖擊', 'Up, down, lions, necking')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('長頸鹿研究站', 'Giraffe lab')}<small>${T('液柱、舌頭、抗荷服、四種、侏儒', 'Column, tongue, G-suit, species, dwarfs')}</small></span></button>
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
          <h2>${T('長頸鹿身上的三個物理難題', 'Three physics puzzles in a giraffe')}</h2>
          <div class="steps">
            <article><div class="ico">❤️</div><h3>${T('把血推上 2 公尺', 'Pushing blood 2 metres up')}</h3><p>${T('血每往上 1 公尺，壓力就少大約 77 mmHg（<b>液柱壓力 ρgh</b>）。長頸鹿的頭比心臟高很多，所以心臟附近的血壓大約是人的<b>兩倍多</b>，心臟的肌肉也特別厚。', 'Every metre blood climbs costs about 77 mmHg of pressure (<b>the liquid column, ρgh</b>). A giraffe’s head is far above its heart, so blood pressure near the heart is <b>more than twice</b> a person’s, and its heart muscle is extra thick.')}</p></article>
            <article><div class="ico">💧</div><h3>${T('低頭喝水：壓力反過來', 'Drinking: the pressure flips')}</h3><p>${T('頭一低過心臟，液柱就反過來<b>往腦袋壓</b>。腦下面的<b>奇蹟網</b>、頸靜脈的<b>瓣膜</b>和會收緊的小血管保護腦；抬頭時心臟要追上，所以長頸鹿抬頭不能太快。', 'Once the head drops below the heart, the column <b>presses into the head</b>. The <b>wonder net</b> under the brain, jugular <b>valves</b> and tightening vessels protect it; when the head comes up the heart must catch up.')}</p></article>
            <article><div class="ico">🧦</div><h3>${T('腿上的抗荷服', 'A G-suit on the legs')}</h3><p>${T('蹄比心臟低將近 2 公尺，腳的血壓更高。長頸鹿的腿有<b>又厚又緊的皮膚和筋膜</b>，像飛行員的<b>抗荷服</b>，血和液體才不會積在腳上、腫起來。', 'The hooves are nearly 2 m below the heart, so foot pressure is even higher. <b>Thick, tight skin and connective tissue</b> wrap the legs like a pilot’s <b>G-suit</b>, so blood and fluid do not pool and swell.')}</p></article>
          </div>
          <p class="more">${T('長頸鹿是野生動物，在動物園或野外都要保持距離，不要餵食。遊戲裡「按住護腦網」只是比喻：真的長頸鹿是身體自動做到的。', 'Giraffes are wild animals: keep your distance in zoos and in the wild, and never feed them. “Holding the brain shield” is only a game idea; real giraffes do it automatically.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：兩倍多的血壓卻不中風、像太空衣的皮膚、殘酷的脖擊、深藍色的舌頭，還有四種長頸鹿和侏儒長頸鹿的新發現。', 'This experiment game goes with this episode of Science Good Listen: double blood pressure without a stroke, skin like a space suit, fierce necking battles, a deep-blue tongue, and new discoveries about four giraffe species and dwarf giraffes.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的莽原島聽故事', 'Listen on Savanna Island')}</a></div></div>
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
    const dragTo = (e) => { const r = canvas.getBoundingClientRect(); layout(); const y = (gy - (e.clientY - r.top)) / S; cg.drag = y - geo(cg.s.h).heartY; };
    canvas.onpointerdown = (e) => {
      ac();
      if (tab === 'game') {
        if (cg.stage === 'ready') { startGame(); return; }
        if (cg.stage !== 'play' || cg.demo || cg.auto) return;
        const Lv = lvNow();
        try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
        if (Lv.neck) { cg.swingReq = true; return; }
        if (cg.s.ph === 'run') { cg.run = true; return; }
        cg.dragging = true; dragTo(e);
        return;
      }
      const [px, py] = toView(e);
      if (rs.st === 'tongue') tongueTap(px, py);
      else if (rs.st === 'gsuit') { const i = Math.floor(px / (NV() / 3)); if (M.LEGS[i]) legStand(M.LEGS[i].id); }
      else if (rs.st === 'column' && rs.col.r < M.COLUMN.length) colMove(py < VIEW.h / 2 ? 1 : -1);
    };
    canvas.onpointermove = (e) => { if (cg.dragging && tab === 'game' && cg.stage === 'play') dragTo(e); };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => { if (cg.dragging) { cg.dragging = false; cg.drag = null; } if (lvNow().run && !$('#run')?.classList.contains('down')) cg.run = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：↑ ↓ 頭、空白鍵 護腦網、→ 甩脖子／跑
  const K_UP = ['ArrowUp', 'w', 'W'], K_DN = ['ArrowDown', 's', 'S'], K_SH = [' '], K_ACT = ['ArrowRight', 'd', 'D'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations, .scenes, .two-btn button:not(.hold), .det')) return;
    if (tab !== 'game') return;
    if (cg.stage === 'play' && !cg.demo && !cg.auto) {
      const isSh = K_SH.includes(e.key) && onBody;
      if (isSh || K_UP.includes(e.key) || K_DN.includes(e.key) || K_ACT.includes(e.key)) e.preventDefault();
      if (isSh) cg.kShield = true; else if (K_UP.includes(e.key)) { cg.kUp = true; cg.drag = null; } else if (K_DN.includes(e.key)) { cg.kDown = true; cg.drag = null; }
      else if (K_ACT.includes(e.key)) { if (lvNow().neck) { if (!e.repeat) cg.swingReq = true; } else cg.kRun = true; }
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (K_UP.includes(e.key)) cg.kUp = false;
    if (K_DN.includes(e.key)) cg.kDown = false;
    if (K_SH.includes(e.key)) cg.kShield = false;
    if (K_ACT.includes(e.key)) cg.kRun = false;
  });
  window.addEventListener('blur', () => { cg.kUp = cg.kDown = cg.kShield = cg.kRun = cg.up = cg.down = cg.shield = cg.run = false; cg.drag = null; cg.dragging = false; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'game') { stepGame(dt); drawGame(dt); }
    else {
      stepParts(dt); fitView(); screen(); ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch);
      view();
      ({ column: drawColumnLab, tongue: drawTongue, gsuit: drawLegs, species: drawSpecies, dwarf: drawDwarf, silent: drawSilent })[rs.st](dt);
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__headpres = { cg, rs, M, startGame, retry, demo, selectLevel, setTab, setStation, colMove, colAnswer, colNext, colRho, colWater, leafGrab, tongueQuiz, legStand, legQuiz, spAnswer, spNext, dwAnswer, siAnswer,
    play(i) { if (tab !== 'game') setTab('game'); if (cg.stage === 'play') resetGame(); if (i !== undefined && M.LEVELS[i]) { cg.lv = i; for (let j = 0; j <= i; j++) autoUnlocked.add(j); } resetGame(); startGame('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
