'use strict';
// 熱感應岩蟒和近視犀牛——當一條非洲岩蟒在夜裡狩獵、護蛋（熱感應獵人），再當一頭看不清楚的犀牛聽小鳥報信、揭開犀牛角的祕密（犀牛守護者）。
// 規則和數字來自 pythonrhino-model.js。
(() => {
  const C = window.CONFIG, M = window.PythonRhinoModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'hunt';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const hyp = Math.hypot;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const mobile = () => matchMedia('(max-width: 860px)').matches;

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    ambush: { ico: '🐀', name: ['埋伏在路邊', 'Lie in wait'], short: ['埋伏', 'Ambush'] },
    heat: { ico: '🔥', name: ['沒有月亮的夜', 'A moonless night'], short: ['熱感應', 'Heat sense'] },
    tongue: { ico: '👅', name: ['舌頭化學雷達', 'Tongue radar'], short: ['舌頭', 'Tongue'] },
    antelope: { ico: '🦌', name: ['水邊的小羚羊', 'Antelope at the water'], short: ['小羚羊', 'Antelope'] },
    brood: { ico: '🥚', name: ['蛇媽媽護蛋', 'Python mum and her eggs'], short: ['護蛋', 'Eggs'] },
  };
  const READY = {
    ambush: ['你是一條<b>非洲岩蟒</b>，躲在路邊的草叢裡。嘴唇上的<b>熱感應窩</b>能「看見」溫暖的動物——看，有東西在發亮！<b>不要動</b>，等牠走進虛線圈，再按<b>⚡ 出擊</b>。', 'You are an <b>African rock python</b> hiding in the grass by a path. The <b>heat pits</b> on your lips can “see” warm animals. Look, something is glowing! <b>Keep still</b>, wait until it is inside the dashed circle, then press <b>⚡ Strike</b>.'],
    heat: ['今晚<b>沒有月亮</b>，眼睛什麼都看不到。打開<b>🔥 熱感應</b>：溫暖的老鼠會發亮，冷冷的石頭不會。<b>慢慢爬</b>過去（爬太快會被發現），進圈圈再出擊！', 'There is <b>no moon</b> tonight and your eyes see nothing. Switch on <b>🔥 Heat sense</b>: a warm rat glows, cold rocks do not. <b>Creep slowly</b> towards it (too fast and it notices), then strike inside the circle!'],
    tongue: ['今晚要先找對地方。<b>按 👅 吐舌頭</b>：分叉的舌尖會把兩邊的味道帶回嘴巴。往<b>味道比較濃</b>的那邊爬，找到動物常走的新鮮路線，再按<b>🌿 躲在這裡</b>。', 'First find the right spot. <b>Press 👅 Flick tongue</b>: the two tips of your forked tongue bring back the smell from each side. Crawl towards the <b>stronger smell</b>, find the fresh path animals use, then press <b>🌿 Hide here</b>.'],
    antelope: ['一隻<b>小羚羊</b>要來水邊喝水。牠很機警，常常<b>抬頭張望</b> 👀。牠抬頭的時候出擊，會被牠跳開！等牠<b>低頭喝水</b>再出擊。牠比較大，要<b>纏三圈</b>才夠力。', 'A <b>small antelope</b> is coming to drink. It is very alert and often <b>looks up</b> 👀. Strike while it is looking and it will leap away! Wait until its <b>head is down drinking</b>. It is bigger, so you need <b>three coils</b>.'],
    brood: ['你現在是<b>蛇媽媽</b>，在土豚的舊洞裡生了一窩蛋。蛇是冷血動物，自己幾乎不會發熱。<b>白天按住 ☀️ 出去曬太陽</b>，把身體曬熱，<b>放開</b>就回去盤著蛋，把熱傳給蛋。蛋要一直暖暖的才會孵出來！', 'You are now a <b>python mum</b> with a clutch of eggs in an old aardvark burrow. Snakes are cold-blooded and make almost no heat of their own. <b>In the day, hold ☀️ to bask in the sun</b> and warm up, then <b>let go</b> to coil around the eggs and pass the heat on. The eggs must stay warm to hatch!'],
  };
  const FAIL = {
    far: ['<b>撲空了！</b>獵物還太遠，咬到空氣，牠嚇跑了。', '<b>Missed!</b> The prey was still too far away. You bit thin air and it ran off.'],
    seen: ['<b>被發現了！</b>你動得太快，獵物看到草在動，跑掉了。', '<b>Spotted!</b> You moved too fast, the prey saw the grass move and ran away.'],
    passed: ['<b>牠走掉了！</b>獵物已經走過去（或吃飽走了），你還沒出擊。', '<b>It got away!</b> The prey walked past (or finished eating and left) before you struck.'],
    rock: ['<b>咬到石頭了！</b>黑漆漆的看起來都一樣，那一團是冷冰冰的石頭。', '<b>You bit a rock!</b> In the dark everything looks the same, and that lump was a cold stone.'],
    dodge: ['<b>被牠跳開了！</b>小羚羊正抬頭張望，一看到你就跳走了。', '<b>It leapt away!</b> The antelope was looking around and jumped clear as soon as it saw you.'],
    escape: ['<b>獵物掙脫了！</b>纏得不夠緊（或太早放開），血液還在流，心臟還在跳。', '<b>It wriggled free!</b> The squeeze was not tight enough (or you let go too soon), so its blood kept flowing and its heart kept beating.'],
    nobody: ['<b>等了一整夜，都沒有動物經過……</b>這裡的味道太淡了，是很久以前的舊路。', '<b>You waited all night and nothing came by…</b> The smell here was too faint. It was an old path.'],
    dawn: ['<b>天亮了！</b>找了太久，還沒躲好。', '<b>Dawn already!</b> You searched too long and never hid.'],
    cold: ['<b>蛋太冷了！</b>蛋要一直暖暖的，蛇寶寶才會長大。', '<b>The eggs got too cold!</b> They must stay warm for the babies to grow.'],
    hot: ['<b>曬太久，太燙了！</b>蛇媽媽在太陽下待太久，身體會過熱。', '<b>Too long in the sun!</b> A python mum who stays out too long overheats.'],
    tired: ['<b>蛇媽媽累壞了！</b>護蛋的時候她都不吃東西，跑出去太多次，力氣就用完了。', '<b>Mum is worn out!</b> She does not eat while guarding her eggs, and too many trips outside used up her strength.'],
  };
  const FIX = {
    far: ['改進：等獵物走進<b>虛線圈</b>、圈圈變<b>綠色</b>再出擊。', 'Fix: wait until the prey is inside the <b>dashed circle</b> and it turns <b>green</b>.'],
    seen: ['改進：獵物靠近時<b>不要動</b>；要移動就一點一點<b>慢慢爬</b>（看左上角的 🐢）。', 'Fix: <b>keep still</b> when prey is near. If you must move, <b>creep</b> a little at a time (watch the 🐢 at the top left).'],
    passed: ['改進：圈圈變<b>綠色</b>就出擊，不要等太久。', 'Fix: strike as soon as the circle turns <b>green</b>. Don’t wait too long.'],
    rock: ['改進：打開<b>🔥 熱感應</b>，去發亮（溫暖）的那一團。', 'Fix: switch on <b>🔥 Heat sense</b> and go for the lump that glows (it is warm).'],
    dodge: ['改進：看到 👀 就<b>等一等</b>，等牠<b>低頭</b>喝水或吃草再出擊。', 'Fix: when you see 👀, <b>wait</b>. Strike when its <b>head goes down</b> to drink or graze.'],
    escape: ['改進：<b>一直按住纏緊</b>，等❤️<b>心跳停了</b>才放開。大的獵物要多纏幾圈。', 'Fix: <b>keep holding Squeeze</b> and only let go when the ❤️ <b>heartbeat stops</b>. Bigger prey needs more coils.'],
    nobody: ['改進：多吐幾次舌頭，跟著<b>比較濃</b>的那一邊，找到最濃的路線再躲。', 'Fix: flick your tongue more and follow the <b>stronger</b> side until you find the strongest path, then hide.'],
    dawn: ['改進：跟著味道比較濃的方向爬，找到了就按 🌿。', 'Fix: follow the stronger smell and press 🌿 once you find it.'],
    cold: ['改進：看右邊的<b>🥚 蛋溫度</b>，快變藍色就<b>放開</b>回去盤著蛋。晚上不要出去，外面沒有太陽。', 'Fix: watch the <b>🥚 egg temperature</b>. When it turns blue, <b>let go</b> and coil back on the eggs. Don’t go out at night: there is no sun.'],
    hot: ['改進：<b>🐍 媽媽體溫</b>到黃線（快 40°C）就放開回洞裡。', 'Fix: when <b>🐍 Mum’s temperature</b> reaches the yellow line (almost 40°C), let go and go back in.'],
    tired: ['改進：一次曬<b>久一點</b>（曬到快 40°C），少跑幾趟；陰天和晚上就待在洞裡。', 'Fix: bask <b>longer</b> each time (until almost 40°C) and make fewer trips. Stay in on cloudy days and at night.'],
  };
  const WIN = {
    ambush: ['<b>抓到了！</b>你纏到牠的<b>心跳停了</b>才放開。科學家發現，蟒蛇纏繞不是慢慢把獵物悶死，而是讓血液流不動，心臟很快就停了。', '<b>Got it!</b> You squeezed until its <b>heart stopped</b>, then let go. Scientists found that constricting snakes don’t slowly suffocate prey: they stop the blood flowing and the heart stops quickly.'],
    heat: ['<b>熱感應成功！</b>在全黑的夜裡，嘴唇上的熱感應窩讓你「看見」溫暖的老鼠，還避開了冷石頭。', '<b>Heat sense worked!</b> In total darkness the heat pits on your lips let you “see” the warm rat and ignore the cold rocks.'],
    tongue: ['<b>化學雷達成功！</b>分叉的舌頭像兩個鼻孔，一次聞兩邊，告訴你往哪裡走。', '<b>Tongue radar worked!</b> A forked tongue is like two noses, smelling both sides at once to tell you which way to go.'],
    antelope: ['<b>耐心的獵人！</b>你等到牠低頭才出擊，又纏了三圈。非洲岩蟒連羚羊都吃得下，吃一頓大餐可以好幾個星期不用再吃。', '<b>A patient hunter!</b> You waited for its head to go down, then used three coils. African rock pythons can swallow an antelope, and one big meal can last them weeks.'],
    brood: ['<b>蛋孵出來了！</b>蛇寶寶一隻一隻探出頭。南非的研究發現，岩蟒媽媽會曬太陽把熱帶回洞裡，寶寶孵出來後還會陪牠們大約兩個星期！', '<b>The eggs have hatched!</b> One by one the babies poke out their heads. A study in South Africa found that python mums carry the sun’s heat back to the burrow, and even stay with the babies for about two weeks after they hatch!'],
  };
  const REC = {
    beat: { ico: '💓', date: '2015', name: ['纏到心跳停止', 'Squeezed until the heart stops'], text: ['2015 年科學家量了被蟒蛇纏住的老鼠：血壓一下子變了、血液流不動，心臟很快就停了——不是慢慢悶死的。', 'In 2015 scientists measured rats squeezed by boa constrictors: the blood pressure changed fast, the blood stopped flowing and the heart soon stopped. They were not slowly suffocated.'], how: ['過第 1 關', 'Clear level 1'] },
    pits: { ico: '🔥', date: '', name: ['嘴唇上的熱感應窩', 'Heat pits on the lips'], text: ['非洲岩蟒的上下嘴唇有好幾個小窩，能感覺溫暖動物發出的紅外線，全黑也找得到獵物。', 'An African rock python has several little pits along its lips that sense the infrared heat from warm animals, so it can find prey in total darkness.'], how: ['過第 2 關', 'Clear level 2'] },
    fork: { ico: '👅', date: '', name: ['分叉的舌頭', 'A forked tongue'], text: ['蛇的舌頭不是用來嚐味道，而是把空氣和地上的氣味分子帶回嘴巴上方的「鋤鼻器」。兩個舌尖分開，就能比較左右哪邊比較濃。', 'A snake’s tongue does not taste. It carries scent from the air and ground back to an organ in the roof of the mouth. With two tips it can compare which side smells stronger.'], how: ['過第 3 關', 'Clear level 3'] },
    mom: { ico: '🥚', date: '2018', name: ['會照顧寶寶的蛇媽媽', 'A python mum who cares'], text: ['2018 年南非的研究用攝影機拍到：南方非洲蟒媽媽曬太陽曬到快 40°C、身體變得很黑，再回洞裡盤著蛋；寶寶孵出來後還陪了大約兩個星期。', 'In 2018 cameras in South Africa showed southern African python mums basking to almost 40°C, turning very dark, then coiling around their eggs, and staying with the babies for about two weeks after hatching.'], how: ['過第 5 關', 'Clear level 5'] },
    miss: { ico: '💨', date: '', name: ['撲空也沒關係', 'Missing is normal'], text: ['埋伏的獵人不是每次都抓得到。蟒蛇吃一頓大餐，可以好幾個星期不吃東西，慢慢等下一次機會。', 'Ambush hunters don’t always succeed. After one big meal a python can go for weeks without eating while it waits for the next chance.'], how: ['失敗一次', 'Fail once'] },
    bird: { ico: '🐦', date: '2020', name: ['牛椋鳥警報', 'Oxpecker alarm'], text: ['2020 年的研究：背上有牛椋鳥的黑犀牛，人走近時每次都發現了；沒有鳥的，只發現了大約四分之一。', 'A 2020 study: black rhinos with oxpeckers on their backs noticed an approaching person every time. Without the birds they noticed only about a quarter of the time.'], how: ['完成犀牛的兩回合', 'Finish both rhino rounds'] },
    horn: { ico: '💅', date: '', name: ['犀牛角＝指甲', 'Rhino horn = fingernail'], text: ['犀牛角是角蛋白做的，和你的指甲、頭髮是同一種東西。吃它就像咬自己的指甲，治不了病。', 'Rhino horn is made of keratin, the same stuff as your fingernails and hair. Eating it is like chewing your own nails. It cures nothing.'], how: ['答對犀牛角三關', 'Finish the horn lab'] },
  };
  const REC_IDS = ['beat', 'pits', 'fork', 'mom', 'miss', 'bird', 'horn'];
  const VIS = {
    zebra: { ico: '🦓', name: ['斑馬', 'Zebra'], col: '#d9d9d9', legs: 4, tall: 0.55, wide: 1 },
    warthog: { ico: '🐗', name: ['疣豬', 'Warthog'], col: '#8a6a58', legs: 4, tall: 0.38, wide: 0.75 },
    human: { ico: '🧍', name: ['陌生人', 'A stranger'], col: '#6f7d5a', legs: 2, tall: 0.8, wide: 0.32 },
    human2: { ico: '🧍', name: ['陌生人', 'A stranger'], col: '#7b6a50', legs: 2, tall: 0.8, wide: 0.32 },
    giraffe: { ico: '🦒', name: ['長頸鹿', 'Giraffe'], col: '#d8a85a', legs: 4, tall: 1.5, wide: 0.9 },
    impala: { ico: '🦌', name: ['黑斑羚', 'Impala'], col: '#c48a52', legs: 4, tall: 0.55, wide: 0.8 },
    buffalo: { ico: '🐃', name: ['水牛', 'Buffalo'], col: '#4a4038', legs: 4, tall: 0.62, wide: 1.15 },
  };
  const ROUNDS = [
    { birds: true, wind: 1, list: [['zebra', 1], ['human', -1], ['warthog', -1], ['giraffe', 1], ['human2', 1]] },
    { birds: false, wind: -1, list: [['impala', 1], ['human', 1], ['buffalo', -1], ['human2', -1], ['zebra', 1]] },
  ];
  const SAMPLE = {
    nail: { ico: '💅', name: ['指甲', 'Fingernail'], why: ['對！指甲也是角蛋白，一層一層疊起來。', 'Yes! A fingernail is keratin too, in thin stacked layers.'] },
    horse: { ico: '🐴', name: ['馬尾巴的毛', 'Horse tail hair'], why: ['對！毛也是角蛋白。牛津大學還用馬毛做出很像犀牛角的「假角」。', 'Yes! Hair is keratin. Oxford scientists even used horse hair to make fake horn that looks like the real thing.'] },
    bone: { ico: '🦴', name: ['骨頭', 'Bone'], why: ['骨頭不一樣：它有很多小洞，是鈣做的硬東西。犀牛角裡面沒有骨頭喔！', 'Bone is different: it is full of tiny holes and made hard by calcium. A rhino horn has no bone inside!'] },
    hair: { ico: '💇', name: ['人的頭髮', 'Human hair'], why: ['對！頭髮就是角蛋白。犀牛角就像一大束緊緊黏在一起的毛。', 'Yes! Hair is keratin. A rhino horn is like a huge tight bundle of hairs stuck together.'] },
    shell: { ico: '🐚', name: ['貝殼', 'Seashell'], why: ['貝殼不一樣：它是碳酸鈣，像石灰石一樣。', 'A seashell is different: it is calcium carbonate, like limestone.'] },
  };
  const QUIZ = [
    { q: ['有人說犀牛角磨成粉可以治病。真的嗎？', 'Some people say powdered rhino horn cures illness. True?'],
      a: [['🙅 不是，它和指甲一樣，吃了治不了病', '🙅 No. It is like fingernail and cures nothing'], ['💊 是，它是神藥', '💊 Yes, it is a magic medicine'], ['🤷 只有晚上吃才有用', '🤷 Only if you eat it at night']],
      ok: 0, why: [['沒錯！科學家說：吃犀牛角就像咬自己的指甲。可是有人相信它是神藥，犀牛才會被偷獵。', 'Right! Scientists say eating rhino horn is like chewing your own nails. But some people believe it is medicine, and that is why rhinos are poached.'], ['它只是角蛋白，跟指甲一樣，不是神藥喔。', 'It is just keratin, like a fingernail. Not a magic medicine.'], ['什麼時候吃都一樣沒用。', 'It does nothing whenever you eat it.']] },
    { q: ['南非保育區替犀牛角打進粉紅色染料，為什麼？', 'Some South African reserves inject pink dye into rhino horns. Why?'],
      a: [['🛃 角變得沒人要，機場的 X 光機也看得到', '🛃 It makes the horn unwanted, and it shows up on airport X-ray scanners'], ['🎀 讓犀牛變漂亮', '🎀 To make the rhino look pretty'], ['🌞 當防曬乳', '🌞 As sunscreen']],
      ok: 0, why: [['對！染了色、還加了會讓人肚子不舒服的藥，買的人就不想要；角裡的染料過 X 光也會被看到。犀牛本身不會受傷。', 'Yes! Dyed and mixed with a medicine that upsets people’s stomachs, the horn becomes unwanted, and the dye shows up on X-ray scanners. The rhino is not harmed.'], ['染料在角的裡面，外面看不太出來。', 'The dye is inside the horn, so it hardly shows from outside.'], ['犀牛的防曬乳是<b>泥巴</b>！', 'A rhino’s sunscreen is <b>mud</b>!']] },
    { q: ['科學家做「仿生犀牛角」，用的是什麼？', 'What did scientists use to make fake rhino horn?'],
      a: [['🐴 馬尾巴的毛，黏在一起', '🐴 Horse tail hairs glued together'], ['🧱 磚頭', '🧱 Bricks'], ['🍬 糖', '🍬 Sugar']],
      ok: 0, why: [['對！馬和犀牛是親戚（都是奇蹄類），毛和角一樣是角蛋白。假角多到分不出真假，偷獵就不划算了。', 'Yes! Horses and rhinos are relatives (both odd-toed hoofed animals), and their hair is keratin like horn. If fakes flood the market, poaching stops paying.'], ['磚頭太不像了，一下就被認出來。', 'Bricks would be spotted at once.'], ['糖會融化喔！', 'Sugar would melt!']] },
  ];

  // ---------- 狀態 ----------
  let cleared = load('kidsci-pythonrhino-levels', []).filter((i) => Number.isInteger(i) && M.LEVELS[i]);
  let best = load('kidsci-pythonrhino-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let cards = load('kidsci-pythonrhino-cards', []).filter((k) => REC[k]);
  let rhinoDone = load('kidsci-pythonrhino-rhino', {}); if (typeof rhinoDone !== 'object' || !rhinoDone) rhinoDone = {};
  const hg = { lv: 0, s: null, stage: 'ready', demo: false, auto: false, tries: 1, fails: 0, hints: {}, ptr: null, keys: { x: 0, y: 0, hold: false }, held: { btn: false, cv: false }, heat: false, req: {}, endT: 0, lunge: 0, tongueAnim: 0, fresh: null, showRec: null, stars: 0, newBest: false, body: [], scent: [], beatT: 0, lastBeat: 0, hatch: 0, babies: [] };
  const rh = { part: 'watch', round: 0, stage: 'ready', i: 0, cur: null, results: [], falses: 0, run: 0, birdsUp: 0, step: 0, turnT: 0, horn: { picked: {}, view: null, wrong: null, q: 0, ans: null, done: false, stage: 'sort' }, lastRound: null };
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  function unlock(id) { if (cards.includes(id)) return false; cards.push(id); hg.fresh = id; hg.anim = id; setTimeout(() => { if (hg.anim === id) hg.anim = null; }, 900); save('kidsci-pythonrhino-cards', cards); return true; }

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
  // 這個遊戲多出來的聲音
  const hiss = (g = 0.12) => burst('highpass', 5200, 3800, 0.45, g, 0, 0.4);
  const beat = () => { tone('sine', 78, 44, 0.13, 0.4); tone('sine', 66, 40, 0.12, 0.3, 0.16); };
  const lick = () => { burst('bandpass', 2600, 3400, 0.06, 0.06, 0, 2); burst('bandpass', 2600, 3400, 0.06, 0.05, 0.09, 2); };
  const chirp = () => { for (let i = 0; i < 4; i++) { tone('square', 2600, 1900, 0.07, 0.05, i * 0.1); } burst('highpass', 4200, 3000, 0.4, 0.08, 0.05); };
  const step = (two) => { burst('lowpass', 260, 90, 0.08, two ? 0.22 : 0.12); };

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const VIEW = { hunt: { x0: -420, x1: 420, y0: -262, y1: 262 }, rhino: { x0: -500, x1: 500, y0: -300, y1: 300 } };
  const view = { ...VIEW.hunt };
  let cam = { s: 1, ox: 0, oy: 0 };
  function viewTarget() {
    if (tab === 'hunt' && hg.s && hg.s.c && hg.s.prey && M.level(hg.lv).kind === 'hunt' && (hg.s.phase === 'squeeze' || (hg.s.phase === 'won'))) {
      const p = hg.s.prey, w = clamp(p.len * 4.2, 130, 240) * (narrow ? 0.85 : 1); return { x0: p.x - w, x1: p.x + w, y0: p.y - w * 0.62, y1: p.y + w * 0.62 };
    }
    return VIEW[tab];
  }
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 400;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, viewTarget()); fit();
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
  /** 螢幕座標的字（HUD） */
  function hud(text, px, py, { size = 13, color = '#fff', align = 'left', weight = 800 } = {}) {
    screen(); ctx.font = `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(8,14,26,.9)';
    ctx.strokeText(text, px, py); ctx.fillStyle = color; ctx.fillText(text, px, py); world();
  }
  // 飄出來的字：相同的字合併，不同的字往下錯開
  const floats = [];
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const now = performance.now();
    for (let i = floats.length - 1; i >= 0; i--) if (now - floats[i].t > 1500) floats.splice(i, 1);
    const same = floats.find((f) => f.text === text);
    if (same) { same.el.style.animation = 'none'; void same.el.offsetWidth; same.el.style.animation = ''; same.t = now; return; }
    const el = document.createElement('span');
    el.textContent = text;
    el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y) + floats.length * 46, 70, ch - 40)}px`;
    box.append(el); floats.push({ text, el, t: now }); setTimeout(() => { el.remove(); const k = floats.findIndex((f) => f.el === el); if (k >= 0) floats.splice(k, 1); }, 1600);
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'dust') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 14; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'dust') { ctx.fillStyle = `rgba(${p.col || '190,170,130'},${0.45 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,230,120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function dust(x, y, n = 14) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(20, 90); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'dust', rnd(4, 9), rnd(0.5, 1.1)); } }

  // ---------- 玩法一：熱感應獵人 ----------
  const lvNow = () => M.level(hg.lv);
  const seg = 9, NSEG = 26;
  // 固定的草、樹、石頭（每一關一樣，畫面才不會跳）
  const prng = M.rng(42);
  const TUFTS = Array.from({ length: 90 }, () => ({ x: -430 + prng() * 860, y: -270 + prng() * 540, r: 6 + prng() * 10 }));
  const TREES = [[-300, -200, 56], [120, 200, 64], [360, 160, 46], [-380, 40, 40], [40, -220, 38]];
  function layBody(x, y, dir) {
    hg.body = [];
    for (let i = 0; i < NSEG; i++) { const a = dir + Math.PI + Math.sin(i * 0.45) * 0.6; const prev = hg.body[i - 1] || { x, y }; hg.body.push(i ? { x: prev.x + Math.cos(a) * seg, y: prev.y + Math.sin(a) * seg } : { x, y }); }
  }
  function resetHunt() {
    const lv = lvNow();
    hg.s = M.start(hg.lv, Math.random);
    Object.assign(hg, { stage: 'ready', demo: false, auto: false, endT: 0, lunge: 0, tongueAnim: 0, req: {}, ptr: null, stars: 0, newBest: false, scent: [], beatT: 0, hatch: 0, babies: [] });
    hg.heat = lv.heat === 'always'; hg.held = { btn: false, cv: false }; hg.keys = { x: 0, y: 0, hold: false };
    if (lv.kind === 'hunt') layBody(hg.s.x, hg.s.y, hg.s.dir);
    parts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || hg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); hg.lv = i; hg.tries = 1; hg.showRec = null; resetHunt(); pop(560, 0.1); renderPanel();
  }
  function startPlay(demo = false) {
    if (hg.stage === 'play') return;
    ac(); if (hg.stage !== 'ready') resetHunt();
    hg.demo = !!demo; hg.stage = 'play'; hg.showRec = null;
    if (lvNow().kind === 'hunt') hiss(0.08); else tone('sine', 300, 600, 0.4, 0.1);
    renderPanel();
    if (mobile()) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (hg.stage === 'play') return; hg.tries++; resetHunt(); startPlay(); }
  function demo() { if (hg.stage === 'play') return; resetHunt(); startPlay(true); }
  function toggleHeat() { if (hg.stage !== 'play' || lvNow().heat !== 'toggle') return; ac(); hg.heat = !hg.heat; tone('sine', hg.heat ? 500 : 700, hg.heat ? 900 : 400, 0.18, 0.08); hg.scan = 1; renderPanel(); }
  const press = (k) => { if (hg.stage === 'play' && !hg.demo) { ac(); hg.req[k] = true; } };
  function finish() {
    const s = hg.s, lv = lvNow(), won = s.phase === 'won';
    hg.stage = won ? 'won' : 'fail'; hg.endT = 0; hg.fresh = null; stopRoar();
    hg.held = { btn: false, cv: false }; hg.keys.hold = false;
    if (won) {
      hg.stars = lv.kind === 'brood' ? M.broodStars(s) : M.stars(s);
      ding(); setTimeout(ding, 260);
      if (lv.kind === 'brood') { hg.hatch = 0.001; boom(0.25); } else { confetti(s.prey.x, s.prey.y - 30); }
      if (!hg.demo) {
        if (!cleared.includes(hg.lv)) { cleared.push(hg.lv); save('kidsci-pythonrhino-levels', cleared); }
        if ((best[hg.lv] || 0) < hg.stars) { best[hg.lv] = hg.stars; hg.newBest = true; save('kidsci-pythonrhino-stars', best); }
        const card = { ambush: 'beat', heat: 'pits', tongue: 'fork', brood: 'mom' }[lv.id]; if (card) unlock(card);
      }
    } else {
      hg.fails++;
      if (!hg.demo) { hg.hints[hg.lv] = true; unlock('miss'); }
      tone('sine', 320, 140, 0.5, 0.16);
      if (s.prey && lv.kind === 'hunt') { dust(s.prey.x, s.prey.y); floatText(L({ far: ['撲空！', 'Missed!'], seen: ['被發現了！', 'Spotted!'], passed: ['走掉了！', 'Gone!'], rock: ['咬到石頭！', 'A rock!'], dodge: ['跳開了！', 'It leapt!'], escape: ['掙脫了！', 'It got free!'] }[s.result] || ['溜走了！', 'Gone!']), s.prey.x, s.prey.y - 40); }
      if (s.result === 'rock' && s.strikeAt) { dust(s.strikeAt.x, s.strikeAt.y, 8); tone('square', 160, 80, 0.12, 0.18); if (!reduce) shake = 0.25; }
    }
    renderPanel();
  }
  function stepHunt(dt) {
    stepParts(dt);
    const lv = lvNow(), s = hg.s;
    hg.endT += dt; hg.lunge = Math.max(0, hg.lunge - dt * 2.5); hg.tongueAnim = Math.max(0, hg.tongueAnim - dt * 2.2); hg.scan = Math.max(0, (hg.scan || 0) - dt * 2.5);
    for (let i = hg.scent.length - 1; i >= 0; i--) { hg.scent[i].life -= dt; if (hg.scent[i].life <= 0) hg.scent.splice(i, 1); }
    if (lv.kind === 'brood') { stepBrood(dt); return; }
    if (hg.stage === 'play') {
      let inp;
      if (hg.demo || hg.auto) { inp = M.huntAutopilot(s, lv); if (inp.heat && lv.heat === 'toggle' && !hg.heat) { hg.heat = true; hg.scan = 1; renderPanel(); } inp.heat = hg.heat; }
      else {
        inp = { heat: hg.heat, strike: hg.req.strike, hide: hg.req.hide, tongue: hg.req.tongue, hold: hg.held.btn || hg.held.cv || hg.keys.hold };
        if (hg.ptr) { inp.tx = hg.ptr.x; inp.ty = hg.ptr.y; } else if (hg.keys.x || hg.keys.y) { inp.mx = hg.keys.x; inp.my = hg.keys.y; }
      }
      hg.req = {};
      const before = s.phase, flicks = s.flicks;
      M.huntStep(s, inp, dt, lv, Math.random);
      if (s.flicks > flicks) { hg.tongueAnim = 1; lick(); addScent(); }
      if (inp.strike && before !== s.phase) { hg.lunge = 1; hiss(0.16); if (!reduce) shake = 0.18; try { navigator.vibrate?.(60); } catch { /* 沒關係 */ } }
      if (before !== 'hidden' && s.phase === 'hidden') { pop(420, 0.1); floatText(T('🌿 躲好了', '🌿 Hidden'), s.x, s.y + 60); }
      if (before !== s.phase && s.phase !== 'won' && s.phase !== 'fail') renderPanel();
      if (s.phase === 'squeeze') {
        const hr = M.heartRate(s.c); hg.beatT += dt * hr;
        if (hg.beatT >= 1) { hg.beatT -= 1; beat(); }
        if (s.c.stopped && !hg.stoppedSaid) { hg.stoppedSaid = true; floatText(T('心跳停了！放開！', 'Heart stopped! Let go!'), s.prey.x, s.prey.y - 70); tone('sine', 880, 880, 0.25, 0.08); }
        setRoar(inp.hold ? 0.18 : 0, 120);
      } else hg.stoppedSaid = false;
      if (s.phase === 'won' || s.phase === 'fail') finish();
    }
    moveBody(dt);
    updateHunt();
  }
  function addScent() {
    const s = hg.s, lv = lvNow();
    if (!lv.trails) return;
    for (let i = 0; i < 70; i++) { const a = rnd(6.28), r = Math.sqrt(Math.random()) * 170, x = s.x + Math.cos(a) * r, y = s.y + Math.sin(a) * r, v = M.scentAt(lv, x, y); if (v > 0.06) hg.scent.push({ x, y, v, life: 2.6 + rnd(0.8), max: 3.4 }); }
    if (hg.scent.length > 600) hg.scent.splice(0, hg.scent.length - 600);
  }
  function moveBody(dt) {
    const s = hg.s; if (!s || !hg.body.length) return;
    const b = hg.body, lunge = hg.lunge > 0 && s.strikeAt ? Math.sin(hg.lunge * Math.PI) : 0;
    let hx = s.x, hy = s.y;
    if (lunge && s.strikeAt) { hx = mix(s.x, s.strikeAt.x, lunge * 0.7); hy = mix(s.y, s.strikeAt.y, lunge * 0.7); }
    if (s.phase === 'squeeze' || (s.phase === 'won' && s.c)) { hx = mix(s.x, s.prey.x, 0.75); hy = mix(s.y, s.prey.y, 0.75); }
    b[0].x = hx; b[0].y = hy;
    for (let i = 1; i < b.length; i++) { const p = b[i - 1], q = b[i], d = hyp(q.x - p.x, q.y - p.y) || 1; if (d > seg) { q.x = p.x + (q.x - p.x) / d * seg; q.y = p.y + (q.y - p.y) / d * seg; } }
  }
  // 畫：夜裡的莽原（由上往下看）
  function drawGround(lv, heat) {
    screen(); ctx.fillStyle = heat ? '#120a2c' : '#17271c'; ctx.fillRect(0, 0, cw, ch); world();
    if (!heat) {
      ctx.fillStyle = '#1e3324'; for (const t of TUFTS) { ctx.beginPath(); ctx.ellipse(t.x, t.y, t.r * 1.6, t.r, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#2a3a22'; for (let i = 0; i < 40; i++) { const t = TUFTS[i]; ctx.beginPath(); ctx.ellipse(t.x + 12, t.y - 8, t.r * 0.7, t.r * 0.4, 0.4, 0, 7); ctx.fill(); }
    } else {
      ctx.fillStyle = '#170f3a'; for (const t of TUFTS) { ctx.beginPath(); ctx.ellipse(t.x, t.y, t.r * 1.6, t.r, 0, 0, 7); ctx.fill(); }
    }
    // 路（新鮮的、舊的看起來都一樣，要用舌頭聞）
    const paths = lv.trails ? lv.trails.map((t) => t.pts) : lv.path ? [lv.path] : [];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const pts of paths) { ctx.strokeStyle = heat ? '#1a1240' : '#3b3a2a'; ctx.lineWidth = 26; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.strokeStyle = heat ? '#1d1546' : '#46432f'; ctx.lineWidth = 12; ctx.stroke(); }
    // 水塘
    const W = M.WATER;
    ctx.fillStyle = heat ? '#0a0620' : '#3a4a2c'; ctx.beginPath(); ctx.ellipse(W.x, W.y, W.r * 1.18, W.r * 0.84, 0.2, 0, 7); ctx.fill();
    const g = ctx.createRadialGradient(W.x - 20, W.y - 10, 4, W.x, W.y, W.r);
    g.addColorStop(0, heat ? '#0d0a2a' : '#2f6d8f'); g.addColorStop(1, heat ? '#07041a' : '#123247');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(W.x, W.y, W.r, W.r * 0.7, 0.2, 0, 7); ctx.fill();
    if (!heat && lv.dark > 0.2) { ctx.fillStyle = 'rgba(235,240,220,.55)'; ctx.beginPath(); ctx.ellipse(W.x + 26, W.y - 14, 14, 9, 0, 0, 7); ctx.fill(); }
    // 樹（從上面看：一團樹冠）
    for (const [x, y, r] of TREES) { ctx.fillStyle = heat ? '#1b1248' : '#0f1d14'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = heat ? '#21165a' : '#16291b'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(x + Math.cos(k) * r * 0.55, y + Math.sin(k * 1.7) * r * 0.5, r * 0.42, 0, 7); ctx.fill(); } }
  }
  function lump(x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, r * 1.15, r * 0.85, 0.3, 0, 7); ctx.fill(); }
  function drawPreyShape(p, fill, glow) {
    const k = 1.35, L = p.len * k;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang || 0);
    if (glow) {
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, L * 1.1);
      g.addColorStop(0, 'rgba(255,250,200,.95)'); g.addColorStop(0.35, 'rgba(255,170,50,.8)'); g.addColorStop(0.7, 'rgba(230,60,60,.45)'); g.addColorStop(1, 'rgba(120,20,120,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, L * 1.1, L * 0.8, 0, 0, 7); ctx.fill();
    }
    ctx.fillStyle = fill;
    const caught = p.mode === 'caught';
    if (p.kind === 'rat') {
      ctx.strokeStyle = fill; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-L * 0.45, 0); ctx.quadraticCurveTo(-L * 0.9, L * 0.2 * Math.sin(time * 4), -L * 1.25, 0); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-L * 0.05, 0, L * 0.45, L * 0.26, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(L * 0.38, 0, L * 0.2, L * 0.15, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(L * 0.3, -L * 0.15, L * 0.08, 0, 7); ctx.arc(L * 0.3, L * 0.15, L * 0.08, 0, 7); ctx.fill();
    } else if (p.kind === 'hare') {
      ctx.beginPath(); ctx.ellipse(-L * 0.05, 0, L * 0.45, L * 0.28, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(L * 0.36, 0, L * 0.18, L * 0.15, 0, 0, 7); ctx.fill();
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(L * 0.12, d * L * 0.1, L * 0.3, L * 0.06, d * 0.25, 0, 7); ctx.fill(); }
      if (!glow) { ctx.fillStyle = 'rgba(240,240,240,.7)'; ctx.beginPath(); ctx.arc(-L * 0.5, 0, L * 0.09, 0, 7); ctx.fill(); }
    } else {
      // 小羚羊：低頭時脖子伸長往前，抬頭時頭靠近身體、耳朵張開
      const look = p.watching, down = !look && (p.mode === 'drink' || p.mode === 'graze' || caught);
      const neck = down ? L * 0.62 : look ? L * 0.34 : L * 0.5;
      if (p.mode === 'walk') { ctx.strokeStyle = fill; ctx.lineWidth = 3; for (const [lx, ly, ph] of [[0.25, 0.2, 0], [0.25, -0.2, 3], [-0.3, 0.2, 3], [-0.3, -0.2, 0]]) { const sw = Math.sin(time * 9 + ph) * 6; ctx.beginPath(); ctx.moveTo(L * lx, L * ly); ctx.lineTo(L * lx + sw, L * ly * 1.6); ctx.stroke(); } }
      ctx.beginPath(); ctx.ellipse(-L * 0.05, 0, L * 0.42, L * 0.17, 0, 0, 7); ctx.fill();
      ctx.lineWidth = L * 0.1; ctx.strokeStyle = fill; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(L * 0.3, 0); ctx.lineTo(L * 0.3 + neck * 0.55, 0); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(L * 0.3 + neck * 0.6, 0, L * (look ? 0.12 : 0.13), L * 0.075, 0, 0, 7); ctx.fill();
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(L * 0.3 + neck * 0.5, d * L * (look ? 0.12 : 0.07), L * 0.07, L * 0.03, d * (look ? 1.2 : 0.5), 0, 7); ctx.fill(); }
      ctx.beginPath(); ctx.arc(-L * 0.47, 0, L * 0.04, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  function drawSnake(heat) {
    const b = hg.body, s = hg.s; if (!b.length) return;
    const hidden = s.still >= M.HIDE_TIME && s.phase !== 'squeeze' && s.phase !== 'won' && hg.stage === 'play';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // 身體：粗→細
    for (let i = b.length - 1; i > 0; i--) {
      const w = 17 * (1 - i / b.length * 0.75);
      ctx.strokeStyle = heat ? '#2f4aa8' : '#5b4a2e'; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(b[i].x, b[i].y); ctx.lineTo(b[i - 1].x, b[i - 1].y); ctx.stroke();
    }
    if (!heat) for (let i = 1; i < b.length - 1; i += 2) { const w = 15 * (1 - i / b.length * 0.75); ctx.fillStyle = i % 4 === 1 ? '#2d2416' : '#8a7448'; ctx.beginPath(); ctx.ellipse(b[i].x, b[i].y, w * 0.42, w * 0.3, Math.atan2(b[i].y - b[i - 1].y, b[i].x - b[i - 1].x), 0, 7); ctx.fill(); }
    // 頭
    const h = b[0], dir = s.phase === 'squeeze' || (s.phase === 'won' && s.c) ? Math.atan2(s.prey.y - s.y, s.prey.x - s.x) : s.dir;
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(dir);
    if (hg.tongueAnim > 0) { const t = Math.sin(hg.tongueAnim * Math.PI) * 26; ctx.strokeStyle = '#e8435a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(12 + t, 0); ctx.lineTo(16 + t, -5); ctx.moveTo(12 + t, 0); ctx.lineTo(16 + t, 5); ctx.stroke(); }
    ctx.fillStyle = heat ? '#3b58c2' : '#6b5734'; ctx.beginPath(); ctx.ellipse(2, 0, 15, 10.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = heat ? '#2a4096' : '#3a2e1a'; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(10, -4); ctx.lineTo(10, 4); ctx.fill();
    ctx.fillStyle = '#ffe36b'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(6, d * 6.5, 2.4, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#141414'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(6.5, d * 6.5, 0.8, 1.9, 0, 0, 7); ctx.fill(); }
    // 熱感應窩：嘴唇上的小點，打開熱感應時發亮
    for (let k = 0; k < 4; k++) for (const d of [-1, 1]) { ctx.fillStyle = heat ? `rgba(255,${150 + 60 * Math.sin(time * 6 + k)},60,.95)` : '#2a2214'; ctx.beginPath(); ctx.arc(14 - k * 4.2, d * (8.5 - k * 0.6), 1.3, 0, 7); ctx.fill(); }
    ctx.restore();
    if (hidden) { ctx.fillStyle = heat ? 'rgba(40,30,90,.55)' : 'rgba(52,84,48,.85)'; for (let i = 0; i < b.length; i += 3) { const x = b[i].x, y = b[i].y; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x - 7 + k * 6, y + 8); ctx.lineTo(x - 4 + k * 6 + Math.sin(time * 2 + i) * 2, y - 12); ctx.lineTo(x - 1 + k * 6, y + 8); ctx.fill(); } } }
  }
  function drawCoils(p, c) {
    const L = p.len * 1.35, n = c.coils + c.wind;
    ctx.lineCap = 'round';
    for (let k = 0; k < Math.ceil(n); k++) {
      const part = Math.min(1, n - k), x = p.x + Math.cos(p.ang) * (L * 0.25 - k * L * 0.26), y = p.y + Math.sin(p.ang) * (L * 0.25 - k * L * 0.26);
      const tight = 1 - c.squeeze * 0.15, rx = L * 0.16 * tight, ry = L * 0.46 * tight, lw = clamp(L * 0.2, 6, 14);
      ctx.strokeStyle = hg.heat ? '#0d1640' : '#1a140c'; ctx.lineWidth = lw + 3;
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, p.ang, -Math.PI / 2, -Math.PI / 2 + part * Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = hg.heat ? '#3b58c2' : '#6b5734'; ctx.lineWidth = lw; ctx.stroke();
      if (!hg.heat) { ctx.strokeStyle = '#2d2416'; ctx.lineWidth = lw * 0.3; ctx.setLineDash([6, 10]); ctx.stroke(); ctx.setLineDash([]); }
    }
  }
  function drawHunt() {
    const lv = lvNow();
    if (lv.kind === 'brood') { drawBrood(); return; }
    const s = hg.s, heat = hg.heat;
    drawGround(lv, heat);
    // 石頭（第 2 關：黑暗裡和老鼠一樣大）
    for (const r of s.rocks) lump(r.x, r.y, 18, heat ? '#1f1a52' : '#3a3d40');
    // 夜色：越暗看得越少
    const dim = clamp(0.88 - lv.dark * 1.25, 0.2, 0.86);
    const p = s.prey;
    const showPrey = p && !(p.gone && hg.stage === 'fail' && hg.endT > 0.6) && (p.d === undefined || p.d >= 0);
    if (showPrey && !heat) drawPreyShape(p, p.kind === 'rat' ? '#6e5a44' : p.kind === 'hare' ? '#8a7656' : '#a07a4a', false);
    if (!heat) { screen(); ctx.fillStyle = `rgba(2,6,14,${dim})`; ctx.fillRect(0, 0, cw, ch); world(); }
    // 氣味粒子（吐舌頭聞到的）
    for (const sc of hg.scent) { const a = Math.min(1, sc.life / sc.max * 1.6) * (0.35 + sc.v * 0.65); ctx.fillStyle = sc.v > M.FRESH_MIN ? `rgba(150,255,140,${a})` : sc.v > 0.22 ? `rgba(200,230,120,${a * 0.8})` : `rgba(170,170,150,${a * 0.6})`; ctx.beginPath(); ctx.arc(sc.x, sc.y, 2 + sc.v * 4, 0, 7); ctx.fill(); }
    if (showPrey && heat) drawPreyShape(p, '#fff1b8', true);
    // 打得到的範圍
    if (hg.stage === 'play' && p && !p.gone && s.phase !== 'squeeze' && p.d >= 0) {
      const d = hyp(p.x - s.x, p.y - s.y) - p.len * 0.3, inR = d < M.STRIKE_R, near = s.rocks.some((r) => hyp(r.x - s.x, r.y - s.y) < M.STRIKE_R);
      ctx.setLineDash([8, 7]); ctx.lineWidth = inR ? 3.2 : 2;
      ctx.strokeStyle = inR ? (p.watching ? '#ff7a62' : '#6dff9c') : near ? 'rgba(255,200,120,.6)' : 'rgba(220,235,255,.35)';
      ctx.beginPath(); ctx.arc(s.x, s.y, M.STRIKE_R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      if (inR && !p.watching) { ctx.fillStyle = 'rgba(90,230,140,.10)'; ctx.beginPath(); ctx.arc(s.x, s.y, M.STRIKE_R, 0, 7); ctx.fill(); }
    } else if (hg.stage === 'play' && s.phase === 'stalk') { ctx.setLineDash([8, 7]); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(220,235,255,.3)'; ctx.beginPath(); ctx.arc(s.x, s.y, M.STRIKE_R, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    if (s.phase === 'squeeze' || (s.c && hg.stage === 'won')) drawCoils(p, s.c);
    drawSnake(heat);
    // 獵物頭上的「？」「！」和張望的眼睛
    if (showPrey && hg.stage === 'play' && s.phase !== 'squeeze') {
      if (p.watching) label('👀', p.x, p.y - p.len * 1.3 - 8, { size: narrow ? 18 : 22 });
      if (s.alert > 0.08) label(s.alert > 0.6 ? '❗' : '❓', p.x + p.len, p.y - p.len * 1.3 - 6, { size: 14 + s.alert * 14, color: s.alert > 0.6 ? '#ff7a62' : '#ffe08a' });
    }
    if (hg.scan > 0) { screen(); ctx.fillStyle = `rgba(255,170,90,${hg.scan * 0.25})`; ctx.fillRect(0, ch * (1 - hg.scan) - 8, cw, 16); world(); }
    drawParts();
    // 名字和標示
    if (s.phase !== 'squeeze' && !(s.c && hg.stage === 'won')) {
      if (!narrow || hg.stage !== 'play') label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${hg.lv + 1} 關：`, `Level ${hg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, 0, wy(18), { size: narrow ? 13 : 15 });
      if (hg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🐍 開始狩獵」', 'Press “🐍 Start hunting”'), 0, 0, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
      if (hg.stage === 'play') label(heat ? T('🔥 熱感應畫面：溫暖的會發亮', '🔥 Heat view: warm things glow') : T('👁️ 眼睛看到的', '👁️ What your eyes see'), 0, wy(ch - 34), { size: 12, color: heat ? '#ffc58a' : '#cfe0ef' });
      if (s.phase === 'search' && hg.stage === 'play') label(T('你', 'You'), s.x, s.y + 26, { size: 12, color: '#fff3d6' });
      hudHunt();
    } else hudSqueeze();
  }
  function hudHunt() {
    const s = hg.s, lv = lvNow(); if (hg.stage !== 'play') return;
    const x0 = 10, y0 = narrow ? 34 : 44;
    // 速度（慢慢爬才不會被發現）
    const fast = s.speed > M.SNEAK;
    screen(); ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, narrow ? 104 : 124, lv.tongue ? 96 : 52, 12); ctx.fill(); world();
    hud(s.speed < 1 ? (s.still >= M.HIDE_TIME ? T('🌿 躲好了', '🌿 Hidden') : T('🐍 不動', '🐍 Still')) : fast ? T('⚠️ 太快了', '⚠️ Too fast') : T('🐢 慢慢爬', '🐢 Creeping'), x0 + 10, y0 + 15, { size: narrow ? 12 : 13, color: fast ? '#ff8a72' : '#9dffbf' });
    // 獵物警覺
    screen(); ctx.fillStyle = '#0b1626'; ctx.fillRect(x0 + 10, y0 + 32, narrow ? 84 : 104, 9); ctx.fillStyle = s.alert > 0.6 ? '#ff6b5a' : s.alert > 0.3 ? '#ffc34d' : '#5be28a'; ctx.fillRect(x0 + 10, y0 + 32, (narrow ? 84 : 104) * s.alert, 9); world();
    hud(T('被發現', 'Noticed'), x0 + 10, y0 + 46, { size: 10.5, color: '#c6d3e0', weight: 700 });
    if (lv.tongue) {
      const t = s.lastTongue, w = narrow ? 36 : 44;
      hud(T('👅 左    右', '👅 L     R'), x0 + 10, y0 + 62, { size: 12, color: '#ffd9e0' });
      screen();
      for (const [k, v] of [[0, t ? t.left : 0], [1, t ? t.right : 0]]) { ctx.fillStyle = '#0b1626'; ctx.fillRect(x0 + 10 + k * (w + 8), y0 + 72, w, 10); ctx.fillStyle = v > M.FRESH_MIN ? '#7dff8c' : '#d8e07a'; ctx.fillRect(x0 + 10 + k * (w + 8), y0 + 72, w * v, 10); }
      world();
      if (t && s.phase === 'search') { const d = t.right - t.left; const msg = Math.max(t.left, t.right) < 0.05 ? T('聞不到', 'No smell') : Math.abs(d) < 0.04 ? T('兩邊差不多', 'About equal') : d > 0 ? T('右邊比較濃 ▶', 'Stronger right ▶') : T('◀ 左邊比較濃', '◀ Stronger left'); label(msg, s.x, s.y - 40, { size: 13, color: '#e9ffd0' }); }
    }
  }
  function hudSqueeze() {
    const s = hg.s, c = s.c, p = s.prey; if (!c) return;
    const P = M.PREY[p.kind], pr = M.pressure(c);
    // 心跳
    const hr = M.heartRate(c), ph = c.stopped ? 0 : Math.max(0, Math.sin(hg.beatT * Math.PI * 2)) ** 6;
    label(c.stopped ? '🩶' : '❤️', p.x, p.y - p.len * 1.25, { size: (narrow ? 26 : 32) * (1 + ph * 0.35) });
    label(c.stopped ? T('心跳停了', 'Heart stopped') : T(`心跳 ${Math.round(hr * 60)}／分`, `Heart ${Math.round(hr * 60)}/min`), p.x, p.y - p.len * 1.25 - (narrow ? 26 : 32), { size: 13, color: c.stopped ? '#cfd6de' : '#ffd0d6' });
    // 左上：壓力、血液、掙扎、力氣
    // 窄手機：只留表情符號和長條，才不會擋住獵物
    const small = cw < 360, x0 = small ? 8 : 10, y0 = small ? 8 : narrow ? 10 : 14, w = small ? 66 : narrow ? 120 : 150;
    screen(); ctx.fillStyle = 'rgba(7,14,28,.78)'; ctx.beginPath(); ctx.roundRect(x0, y0, w + (small ? 42 : 20), small ? 84 : 136, 12); ctx.fill(); world();
    const bar = (i, name, v, col, mark) => {
      const y = small ? y0 + 6 + i * 19 : y0 + 12 + i * 31, bx = small ? x0 + 32 : x0 + 10, by = small ? y + 5 : y + 12;
      hud(small ? [...name][0] === '纏' || name.startsWith('Squeeze') ? `🌀${c.coils}` : [...name][0] : name, x0 + (small ? 6 : 10), small ? y + 9 : y + 4, { size: small ? 12 : 11.5, color: '#dbe6f0', weight: 700 });
      screen(); ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, by, w, small ? 8 : 9); ctx.fillStyle = col; ctx.fillRect(bx, by, w * clamp(v, 0, 1), small ? 8 : 9);
      if (mark !== undefined) { ctx.fillStyle = '#fff'; ctx.fillRect(bx + w * mark - 1, by - 3, 2.5, small ? 14 : 15); }
      world();
    };
    bar(0, T(`纏的力量（${c.coils} 圈）`, `Squeeze (${c.coils} coil${c.coils > 1 ? 's' : ''})`), pr / (M.MAX_COILS * M.PER_COIL), pr >= P.bp ? '#5be28a' : '#ffc34d', P.bp / (M.MAX_COILS * M.PER_COIL));
    bar(1, T('🩸 血液流動', '🩸 Blood flow'), c.flow, '#ff6b7a');
    bar(2, T('💥 掙扎', '💥 Struggle'), c.struggle, '#ff9a3d');
    bar(3, T('💪 蛇的力氣', '💪 Your strength'), c.stamina, '#94dfe1');
    if (hg.stage === 'won') { const st = '★'.repeat(hg.stars) + '☆'.repeat(3 - hg.stars); label(st, p.x, p.y + p.len * 1.35, { size: 34, color: '#ffd34d' }); }
  }
  let huntKey = '';
  function updateHunt() {
    if (tab !== 'hunt' || !$('#talk')) return;
    const s = hg.s, talk = huntTalk(), lv = lvNow();
    const ready = lv.kind === 'hunt' && hg.stage === 'play' && s.prey && !s.prey.gone && s.prey.d >= 0 && hyp(s.prey.x - s.x, s.prey.y - s.y) - s.prey.len * 0.3 < M.STRIKE_R && !s.prey.watching && s.phase !== 'squeeze';
    const key = `${talk}|${ready}|${hg.stage}|${s.phase}|${hg.heat}|${s.c && s.c.stopped}`;
    if (key === huntKey) return; huntKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#strike')?.classList.toggle('alert', ready);
    $('#squeeze')?.classList.toggle('alert', !!(s.c && s.c.stopped));
    const sq = $('#squeeze'); if (sq) sq.innerHTML = s.c && s.c.stopped ? `🖐️ ${T('放開！', 'Let go!')}` : `🌀 ${T('按住纏緊', 'Hold to squeeze')}`;
    canvas?.setAttribute('aria-label', lv.kind === 'brood' ? T('土豚的舊洞裡，蛇媽媽盤著一窩蛋，洞口有陽光。', 'In an old aardvark burrow a python mum is coiled around her eggs, with sunshine at the entrance.') : T(`夜裡的莽原，由上往下看。${hg.heat ? '熱感應畫面。' : ''}${s.prey && !s.prey.gone ? '有獵物在附近。' : ''}`, `The savanna at night, seen from above. ${hg.heat ? 'Heat view. ' : ''}${s.prey && !s.prey.gone ? 'Prey nearby.' : ''}`));
  }
  function huntTalk() {
    const lv = lvNow(), s = hg.s;
    if (hg.stage === 'ready') return L(READY[lv.id]) + (hg.hints[hg.lv] && lv.id !== 'brood' ? T(' 卡住了可以<b>看隊長示範</b>。', ' Stuck? <b>Watch the Captain</b>.') : '');
    if (hg.stage === 'won') return hg.demo ? T('看到了嗎？<b>不動、等、出擊、纏到心跳停就放開</b>。換你試試看！', 'See? <b>Keep still, wait, strike, squeeze until the heart stops, then let go</b>. Your turn!') : L(WIN[lv.id]) + (lv.kind === 'hunt' && s.c && s.c.releasedAt > M.RELEASE_OK ? T(' 不過心跳停了以後<b>纏太久</b>，浪費力氣喔。真的蛇會感覺心跳，一停就放鬆。', ' But you <b>kept squeezing</b> after the heart stopped and wasted strength. Real snakes feel the heartbeat and relax as soon as it stops.') : '');
    if (hg.stage === 'fail') return `${L(FAIL[s.result] || FAIL.passed)} ${L(FIX[s.result] || FIX.passed)}${hg.fresh === 'miss' ? T(' 你拿到一張<b>紀錄卡</b>！', ' You got a <b>record card</b>!') : ''}`;
    if (lv.kind === 'brood') return broodTalk();
    if (hg.demo) return T('看隊長示範：<b>不動、慢慢靠近、等牠進圈圈、出擊、纏到心跳停就放開</b>。', 'Watch the Captain: <b>keep still, creep close, wait for the circle, strike, squeeze until the heart stops, let go</b>.');
    if (s.phase === 'squeeze') {
      const c = s.c, P = M.PREY[s.prey.kind];
      if (c.stopped) return T('<b>心跳停了，放開！</b>蛇會感覺獵物的心跳，一停就不再用力。', '<b>The heart has stopped. Let go!</b> Snakes feel the prey’s heartbeat and stop squeezing when it stops.');
      if (M.pressure(c) < P.bp) return c.coils < M.MAX_COILS && hg.held.btn + hg.held.cv + hg.keys.hold ? T('繼續按住，<b>多纏一圈</b>，力量要過白線！', 'Keep holding to <b>add another coil</b>. The squeeze must pass the white line!') : T('<b>按住 🌀 纏緊！</b>力量要超過白線，血液才流不過去。', '<b>Hold 🌀 to squeeze!</b> The squeeze must pass the white line to stop the blood.');
      return T('很好！血液流不過去了，<b>心跳越來越慢</b>……繼續按住。', 'Good! The blood can’t get through and the <b>heartbeat is slowing</b>… keep holding.');
    }
    const p = s.prey;
    if (s.phase === 'search') { if (!s.flicks) return T('<b>按 👅 吐舌頭</b>，聞聞看哪邊有動物走過的味道。', '<b>Press 👅</b> to flick your tongue and smell where animals have walked.'); const here = M.scentAt(lv, s.x, s.y); return here >= M.FRESH_MIN ? T('<b>好濃的味道！</b>這是動物常走的新鮮路線。按<b>🌿 躲在這裡</b>！', '<b>A strong smell!</b> This is a fresh path animals use. Press <b>🌿 Hide here</b>!') : T('拖著畫面往<b>味道比較濃</b>的方向爬（看左上角的兩條舌尖），再吐一次舌頭。', 'Drag to crawl towards the <b>stronger smell</b> (see the two tongue tips at the top left), then flick again.'); }
    if (s.phase === 'hidden' && !p) return T('靜靜地等……這裡的味道好像有點淡？', 'Waiting quietly… is the smell here a bit faint?');
    if (lv.heat === 'toggle' && !hg.heat) return T('黑漆漆的看不清楚。按<b>🔥 熱感應</b>，看看哪裡有溫暖的動物！', 'Too dark to see. Press <b>🔥 Heat sense</b> to find warm animals!');
    if (s.speed > M.SNEAK && p && hyp(p.x - s.x, p.y - s.y) < M.NOTICE_R) return T('<b>太快了！</b>慢一點，不然會被發現！', '<b>Too fast!</b> Slow down or you will be spotted!');
    if (p && p.d >= 0) {
      const d = hyp(p.x - s.x, p.y - s.y) - p.len * 0.3;
      if (d < M.STRIKE_R) return p.watching ? T('牠在<b>張望</b> 👀，<b>先別動</b>……', 'It is <b>looking around</b> 👀. <b>Wait</b>…') : T('<b>就是現在！按 ⚡ 出擊！</b>', '<b>Now! Press ⚡ Strike!</b>');
      if (s.phase === 'stalk') return T('<b>拖著畫面慢慢爬</b>過去（手指不要離蛇頭太遠，就會爬得慢）。', '<b>Drag to creep</b> towards it (keep your finger close to the head to go slowly).');
      return T('<b>不要動</b>……等牠走進虛線圈。', '<b>Keep still</b>… wait for it to enter the dashed circle.');
    }
    return T('<b>不要動</b>，靜靜等……有動物要來了。', '<b>Keep still</b> and wait… something is coming.');
  }

  // ---------- 第 5 關：蛇媽媽護蛋（洞的剖面圖） ----------
  const EGGS = Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, r = 4 + Math.sqrt(i) * 10.5; return { x: -110 + Math.cos(a) * r * 1.45, y: 104 + Math.sin(a) * r * 0.62, rot: rnd(-0.5, 0.5) }; });
  const NB = 70;
  const COIL = Array.from({ length: NB }, (_, i) => { const u = i / (NB - 1), a = -Math.PI / 2 + u * Math.PI * 2 * 2.4, r = 1 - u * 0.22; return { x: -110 + Math.cos(a) * 118 * r, y: 104 + Math.sin(a) * 60 * r }; });
  const TUNNEL = [[300, -92], [262, -74], [200, -40], [120, 10], [40, 50], [-20, 66], [-70, 60]];
  const OUTB = (() => { const pts = []; const L = M.pathLen(TUNNEL); for (let i = 0; i < NB; i++) { const d = i * 7.2; if (d <= L) { const q = M.pointAt(TUNNEL, d); pts.push({ x: q.x, y: q.y }); } else pts.push(COIL[Math.min(NB - 1, 22 + (i - pts.length + i) % 40)]); } return pts; })();
  for (let i = 0; i < NB; i++) if (OUTB[i] === undefined) OUTB[i] = COIL[i];
  function stepBrood(dt) {
    const b = hg.s;
    if (hg.stage === 'play') {
      const out = hg.demo || hg.auto ? M.broodAutopilot(b) : hg.held.btn || hg.held.cv || hg.keys.hold;
      const was = b.out, day = M.dayOf(b.t);
      M.broodStep(b, out, dt);
      if (b.out && !was) { pop(500, 0.07); }
      if (M.dayOf(b.t) !== day) { floatText(T(`第 ${M.dayOf(b.t)} 天`, `Day ${M.dayOf(b.t)}`), 0, -200); }
      if (b.out && b.Tm >= M.MOM_WARN && !hg.warnHot) { hg.warnHot = true; tone('sine', 900, 700, 0.18, 0.08); }
      if (!b.out || b.Tm < M.MOM_WARN - 1) hg.warnHot = false;
      if (b.Te < M.EGG_LO && !hg.warnCold) { hg.warnCold = true; tone('sine', 420, 300, 0.25, 0.1); }
      if (b.Te >= M.EGG_LO + 0.3) hg.warnCold = false;
      if (b.phase !== 'brood') finish();
    } else if (hg.stage === 'won' && hg.hatch > 0) {
      const before = Math.floor(hg.hatch * 14); hg.hatch = Math.min(1, hg.hatch + dt * 0.28);
      const now = Math.floor(hg.hatch * 14);
      for (let k = before; k < now && k < EGGS.length; k++) { const e = EGGS[k]; hg.babies.push({ x: e.x, y: e.y, t: 0, a: rnd(6.28) }); pop(900 + k * 30, 0.06); if (k % 4 === 0) confetti(e.x, e.y - 20); }
    }
    for (const bb of hg.babies) bb.t += dt;
    updateHunt();
  }
  function drawBrood() {
    const b = hg.s, sun = M.sunAt(b.t), u = (b.t % M.DAY) / M.DAY, day = M.dayOf(b.t), night = u >= M.SUNNY;
    // 天空
    screen(); const g = ctx.createLinearGradient(0, 0, 0, sy(-70));
    const cloudy0 = { 3: 1, 6: 0.7 }[day] || 0, k = night ? 0 : clamp(Math.sin(Math.PI * u / M.SUNNY) * 2.2, 0, 1) * (1 - cloudy0 * 0.35);
    g.addColorStop(0, `rgb(${mix(10, 92, k)},${mix(16, 168, k)},${mix(44, 226, k)})`); g.addColorStop(1, `rgb(${mix(30, 240, k)},${mix(34, 200, k)},${mix(70, 150, k)})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    if (night) { ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 30; i++) { ctx.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(time + i)); ctx.beginPath(); ctx.arc(-400 + (i * 137) % 800, -250 + (i * 53) % 150, 1.4, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    // 太陽／月亮走過天空
    const arc = night ? (u - M.SUNNY) / (1 - M.SUNNY) : u / M.SUNNY, ax = mix(-380, 380, arc), ay = -110 - Math.sin(arc * Math.PI) * 130;
    if (night) { ctx.fillStyle = '#f2f0dc'; ctx.beginPath(); ctx.arc(ax, ay, 18, 0, 7); ctx.fill(); ctx.fillStyle = `rgb(${mix(10, 92, k)},${mix(16, 168, k)},${mix(44, 226, k)})`; ctx.beginPath(); ctx.arc(ax + 8, ay - 5, 15, 0, 7); ctx.fill(); }
    else { ctx.fillStyle = '#ffd95a'; ctx.beginPath(); ctx.arc(ax, ay, 26, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffd95a'; ctx.lineWidth = 4; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + time * 0.4; ctx.beginPath(); ctx.moveTo(ax + Math.cos(a) * 34, ay + Math.sin(a) * 34); ctx.lineTo(ax + Math.cos(a) * 46, ay + Math.sin(a) * 46); ctx.stroke(); } }
    const cloudy = { 3: 1, 6: 0.7 }[day];
    if (cloudy && !night) { ctx.fillStyle = `rgba(200,205,215,${0.9 * cloudy})`; for (const [x, y, w] of [[-200, -200, 120], [60, -190, 150], [300, -210, 110], [ax - 20, ay + 4, 90]]) for (const [dx, dy, kk] of [[0, 0, 1], [-0.45, 6, 0.7], [0.5, 5, 0.75]]) { ctx.beginPath(); ctx.ellipse(x + dx * w, y + dy, w * 0.5 * kk, 22 * kk, 0, 0, 7); ctx.fill(); } }
    // 地面和土
    ctx.fillStyle = night ? '#2c3a22' : '#6f8a3c'; ctx.fillRect(-1000, -80, 2000, 14);
    for (let x = -440; x < 440; x += 14) { ctx.strokeStyle = night ? '#3a4c2a' : '#8aa44a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, -78); ctx.lineTo(x + 4 * Math.sin(x + time), -96 - (x * 7 % 9)); ctx.stroke(); }
    const soil = ctx.createLinearGradient(0, -66, 0, 300); soil.addColorStop(0, '#6b4a2e'); soil.addColorStop(1, '#3a2616');
    ctx.fillStyle = soil; ctx.fillRect(-1000, -66, 2000, 600);
    ctx.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 50; i++) { ctx.beginPath(); ctx.arc(-420 + (i * 97) % 840, -40 + (i * 61) % 300, 3 + (i % 4), 0, 7); ctx.fill(); }
    // 洞：從洞口斜斜往下到蛋的房間
    ctx.strokeStyle = '#24170d'; ctx.lineWidth = 46; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); TUNNEL.slice(1).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    ctx.fillStyle = '#24170d'; ctx.beginPath(); ctx.ellipse(-110, 104, 168, 86, 0, 0, 7); ctx.fill();
    // 洞口的陽光
    if (sun > 0.05) { const sg = ctx.createRadialGradient(290, -86, 4, 290, -86, 90); sg.addColorStop(0, `rgba(255,230,120,${0.55 * sun})`); sg.addColorStop(1, 'rgba(255,230,120,0)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(290, -86, 90, 0, 7); ctx.fill(); }
    label(T('土豚的舊洞', 'Old aardvark burrow'), 130, 150, { size: 12, color: '#e8d2b0' });
    // 蛇媽媽：盤著蛋 ↔ 伸到洞口曬太陽；越熱身體越黑
    const pos = b.pos, warm = clamp((b.Tm - 31) / 9, 0, 1);
    const pts = COIL.map((c, i) => { const o = OUTB[i]; const kk = clamp(pos * 1.25 - (i / NB) * 0.25, 0, 1); return { x: mix(c.x, o.x, kk), y: mix(c.y, o.y, kk) }; });
    const body = `rgb(${mix(168, 58, warm)},${mix(138, 46, warm)},${mix(86, 34, warm)})`;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = NB - 1; i > 0; i--) { ctx.strokeStyle = '#e8cf9a'; ctx.lineWidth = 26 - i / NB * 12; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[i - 1].x, pts[i - 1].y); ctx.stroke(); }
    for (let i = NB - 1; i > 0; i--) { ctx.strokeStyle = body; ctx.lineWidth = 22 - i / NB * 12; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[i - 1].x, pts[i - 1].y); ctx.stroke(); }
    for (let i = 2; i < NB - 2; i += 3) { ctx.fillStyle = warm > 0.6 ? 'rgba(10,8,6,.55)' : 'rgba(40,30,18,.6)'; ctx.beginPath(); ctx.arc(pts[i].x, pts[i].y, 5.5 - i / NB * 3, 0, 7); ctx.fill(); }
    const h = pts[0], hd = Math.atan2(pts[0].y - pts[2].y, pts[0].x - pts[2].x);
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(hd); ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(4, 0, 17, 11, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ffe36b'; ctx.beginPath(); ctx.arc(10, -6, 2.4, 0, 7); ctx.fill(); ctx.restore();
    // 蛋：顏色跟著溫度
    const te = b.Te, eggCol = te < M.EGG_LO ? '#c9dcff' : te > M.EGG_HI ? '#ffd0a0' : '#fff4d6';
    EGGS.forEach((e, i) => {
      const hatched = hg.hatch > 0 && i < hg.hatch * 14;
      ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot + (hatched ? 0 : Math.sin(time * 3 + i) * (hg.stage === 'won' ? 0.15 : 0.02)));
      if (te >= M.EGG_LO && te <= M.EGG_HI && !hatched) { ctx.fillStyle = 'rgba(140,255,150,.18)'; ctx.beginPath(); ctx.ellipse(0, 0, 20, 24, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = eggCol; ctx.beginPath(); ctx.ellipse(0, 0, 13, 17, 0, 0, 7); ctx.fill();
      if (hatched) { ctx.fillStyle = '#24170d'; ctx.beginPath(); ctx.moveTo(-13, -2); for (let z = 0; z <= 6; z++) ctx.lineTo(-13 + z * 26 / 6, z % 2 ? -8 : -1); ctx.lineTo(13, -20); ctx.lineTo(-13, -20); ctx.fill(); }
      ctx.restore();
    });
    // 蛇寶寶
    for (const bb of hg.babies) { const t = Math.min(1, bb.t * 0.8); ctx.strokeStyle = '#7a6440'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bb.x, bb.y - 4); ctx.quadraticCurveTo(bb.x + 10 * Math.sin(time * 3 + bb.a), bb.y - 16 * t, bb.x + 4 * Math.cos(time * 2 + bb.a), bb.y - 30 * t); ctx.stroke(); ctx.fillStyle = '#6b5734'; ctx.beginPath(); ctx.ellipse(bb.x + 4 * Math.cos(time * 2 + bb.a), bb.y - 30 * t, 5, 4, 0, 0, 7); ctx.fill(); }
    if (b.out && sun > 0.05 && hg.stage === 'play') for (let i = 0; i < 3; i++) label('〰️', 270 + i * 22, -130 - ((time * 30 + i * 12) % 30), { size: 14 });
    drawParts();
    hudBrood();
  }
  function hudBrood() {
    const b = hg.s, x0 = 10, y0 = 10, gh = clamp(ch * 0.34, 90, 190), bw = narrow ? 16 : 20, wbox = narrow ? 140 : 168;
    screen(); ctx.fillStyle = 'rgba(7,14,28,.75)'; ctx.beginPath(); ctx.roundRect(x0, y0, wbox, gh + 66, 12); ctx.fill(); world();
    const col = (i, name, v, lo, hi, cols, marks) => {
      const x = x0 + 12 + i * (narrow ? 44 : 52), by = y0 + 30;
      screen(); ctx.fillStyle = '#0b1626'; ctx.fillRect(x, by, bw, gh);
      for (const [a, c] of marks) { ctx.fillStyle = c; ctx.fillRect(x - 3, by + gh - ((a - lo) / (hi - lo)) * gh - 1, bw + 6, 2.5); }
      const f = clamp((v - lo) / (hi - lo), 0, 1); ctx.fillStyle = cols(v); ctx.fillRect(x, by + gh - f * gh, bw, f * gh); world();
      hud(name, x + bw / 2, y0 + 15, { size: narrow ? 15 : 17, align: 'center' });
    };
    col(0, '🐍', b.Tm, 25, 44, (v) => (v > M.MOM_WARN ? '#ff6b5a' : v > 36 ? '#ffb45c' : '#ffd98a'), [[M.MOM_WARN, '#ffd34d'], [M.MOM_HOT, '#ff5a4a']]);
    col(1, '🥚', b.Te, 26, 36, (v) => (v < M.EGG_LO ? '#8fb8ff' : v > M.EGG_HI ? '#ff9a5a' : '#7dff9c'), [[M.EGG_LO, '#7dff9c'], [M.EGG_HI, '#7dff9c'], [M.EGG_COLD, '#8fb8ff']]);
    col(2, '💪', b.mass, M.MASS_MIN - 0.02, 1, (v) => (v < 0.66 ? '#ff6b5a' : '#94dfe1'), []);
    hud(T(`${Math.round(b.Tm)}°`, `${Math.round(b.Tm)}°`), x0 + 12 + bw / 2, y0 + 30 + gh + 12, { size: 12, align: 'center', color: '#ffe2b0' });
    hud(T(`${Math.round(b.Te)}°`, `${Math.round(b.Te)}°`), x0 + 12 + (narrow ? 44 : 52) + bw / 2, y0 + 30 + gh + 12, { size: 12, align: 'center', color: '#d6ffe0' });
    hud(`${Math.round(b.mass * 100)}%`, x0 + 12 + (narrow ? 88 : 104) + bw / 2, y0 + 30 + gh + 12, { size: 12, align: 'center', color: '#cfe9f1' });
    // 右上：第幾天和孵化進度
    const day = Math.min(M.dayOf(b.t), 99), rw = narrow ? 120 : 160, rx = cw < 360 ? cw - rw - 8 : cw - rw - 64, ry = cw < 360 ? 62 : 10;
    screen(); ctx.fillStyle = 'rgba(7,14,28,.75)'; ctx.beginPath(); ctx.roundRect(rx, ry, rw, 48, 12); ctx.fill(); ctx.fillStyle = '#0b1626'; ctx.fillRect(rx + 10, ry + 28, rw - 20, 10); ctx.fillStyle = '#ffd34d'; ctx.fillRect(rx + 10, ry + 28, (rw - 20) * b.prog, 10); world();
    hud(T(`第 ${day} 天・孵化`, `Day ${day} · hatching`), rx + 10, ry + 14, { size: narrow ? 11.5 : 13, color: '#fff3d6' });
    if (hg.stage === 'won') { const st = '★'.repeat(hg.stars) + '☆'.repeat(3 - hg.stars); label(st, 120, -150, { size: 36, color: '#ffd34d' }); }
    if (hg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🥚 開始護蛋」', 'Press “🥚 Start”'), 130, 210, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
  }
  function broodTalk() {
    const b = hg.s, sun = M.sunAt(b.t);
    if (hg.demo) return T('看隊長示範：<b>太陽大的時候出去曬到快 40°C，就回去盤著蛋</b>；晚上和陰天待在洞裡。', 'Watch the Captain: <b>when the sun is strong, bask until almost 40°C, then go back to the eggs</b>. Stay in at night and on cloudy days.');
    if (b.out && b.Tm >= M.MOM_WARN) return T('<b>夠熱了！放開，回去盤著蛋！</b>', '<b>Warm enough! Let go and coil back around the eggs!</b>');
    if (b.Te < M.EGG_LO) return T('<b>蛋變冷了！</b>快回去盤緊，把身上的熱傳給蛋。', '<b>The eggs are getting cold!</b> Coil back tight and pass them your warmth.');
    if (b.out && sun < 0.1) return T('外面<b>沒有太陽</b>，出去只會越來越冷，快回去！', 'There is <b>no sun</b> out there. You only get colder. Go back in!');
    if (b.out) return T('曬太陽中……身體變得<b>又熱又黑</b>（黑色吸熱比較快）。看 🐍 體溫。', 'Basking… your body turns <b>hot and dark</b> (dark skin soaks up heat faster). Watch 🐍.');
    if (sun > 0.3 && b.Tm < 36) return T('<b>太陽出來了！</b>按住 ☀️ 出去曬一曬。', '<b>The sun is out!</b> Hold ☀️ to go and bask.');
    if ((b.t % M.DAY) / M.DAY >= M.SUNNY) return T('<b>晚上了。</b>外面很冷，好好盤著蛋，用白天曬來的熱讓蛋保暖。', '<b>Night-time.</b> It is cold outside, so stay coiled and keep the eggs warm with the heat you collected.');
    if ({ 3: 1, 6: 1 }[M.dayOf(b.t)]) return T('今天<b>多雲</b>，太陽很弱……要出去嗎？', 'It is <b>cloudy</b> today and the sun is weak… go out or not?');
    return T('盤著蛋，把熱傳給它們。🥚 要保持在<b>綠色</b>的範圍。', 'Stay coiled and pass on your heat. Keep 🥚 in the <b>green</b> zone.');
  }

  // ---------- 玩法二：犀牛守護者 ----------
  const roundNow = () => ROUNDS[rh.round];
  function rhinoStart(round) {
    ac(); rh.round = round; rh.stage = 'play'; rh.i = 0; rh.results = []; rh.falses = 0; rh.birdsUp = 0; rh.turnT = 0; rh.lastRound = null;
    nextVisitor(); renderPanel();
    if (mobile()) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function nextVisitor() {
    const R = roundNow();
    if (rh.i >= R.list.length) { endRound(); return; }
    const [kind, side] = R.list[rh.i];
    rh.cur = { kind, side, d: 1, v: 0.085 + rnd(0.02), verdict: null, said: {}, stepT: 0, revealT: 0, leave: 0 };
    rh.i++;
  }
  function decide(v) {
    const c = rh.cur; if (rh.stage !== 'play' || !c || c.verdict) return;
    ac(); c.verdict = v; c.atD = c.d;
    const danger = M.isDanger(c.kind);
    if (v === 'danger') { rh.turnT = 1; step(true); setTimeout(() => step(true), 140); tone('sine', 300, 200, 0.2, 0.1); }
    else pop(600, 0.08);
    if (danger && v === 'danger') { rh.results.push({ kind: c.kind, ok: true, d: c.d, birds: roundNow().birds }); floatText(T('躲開了！', 'Safe!'), 0, 0); ding(); }
    else if (danger) { rh.results.push({ kind: c.kind, ok: false, d: 0, birds: roundNow().birds }); floatText(T('有危險！', 'Danger!'), 0, 0); tone('sine', 320, 140, 0.5, 0.16); }
    else if (v === 'danger') { rh.falses++; floatText(T('白跑一趟', 'False alarm'), 0, 0); }
    c.leave = 1.4;
    updateRhino();
  }
  function endRound() {
    rh.cur = null;
    const humans = rh.results.filter((r) => M.isDanger(r.kind)), caught = humans.filter((r) => r.ok).length;
    const ok = caught === humans.length && rh.falses <= 1;
    rh.lastRound = { ok, caught, total: humans.length, falses: rh.falses, avg: caught ? humans.filter((r) => r.ok).reduce((a, r) => a + r.d, 0) / caught : 0 };
    rh.stage = 'round';
    if (ok) {
      const done = rhinoDone.rounds || [false, false]; done[rh.round] = true; rhinoDone.rounds = done;
      rhinoDone['avg' + rh.round] = rh.lastRound.avg; save('kidsci-pythonrhino-rhino', rhinoDone);
      ding(); setTimeout(ding, 260); confetti(0, 100);
      if (rh.round === 1 && unlock('bird')) { /* 新卡 */ }
    } else tone('sine', 320, 160, 0.5, 0.14);
    renderPanel();
  }
  function stepRhino(dt) {
    stepParts(dt);
    rh.turnT = Math.max(0, rh.turnT - dt * 0.8); rh.birdsUp = Math.max(0, rh.birdsUp - dt * 0.7);
    const c = rh.cur, R = roundNow();
    if (rh.part === 'watch' && rh.stage === 'play' && c) {
      if (c.leave > 0) { c.leave -= dt; c.d = Math.min(1.3, c.d + dt * 0.25 * (c.verdict === 'danger' && !M.isDanger(c.kind) ? 0 : 1)); if (c.leave <= 0) { nextVisitor(); renderPanel(); } }
      else {
        c.d -= c.v * dt;
        const cl = M.clues(c.kind, c.d, c.side, R.wind, R.birds);
        if (cl.hear) { c.stepT -= dt; if (c.stepT <= 0) { const two = VIS[c.kind].legs === 2; c.stepT = two ? 0.5 : 0.16; step(two); } }
        if (cl.bird && !c.said.bird) { c.said.bird = true; rh.birdsUp = 1.6; chirp(); }
        if (cl.bird && rh.birdsUp < 0.4) rh.birdsUp = 0.8;
        if (cl.smell && !c.said.smell) { c.said.smell = true; tone('sine', 520, 640, 0.2, 0.05); }
        if (cl.see && !c.said.see) { c.said.see = true; pop(700, 0.06); }
        if (!c.verdict && c.d <= M.TOO_CLOSE) {
          if (M.isDanger(c.kind)) { c.verdict = 'late'; rh.results.push({ kind: c.kind, ok: false, d: 0, birds: R.birds }); floatText(T('太近了！', 'Too close!'), 0, 0); tone('sine', 320, 140, 0.5, 0.16); if (!reduce) shake = 0.2; }
          else { c.verdict = 'calm'; rh.results.push({ kind: c.kind, ok: true, d: 0 }); }
          c.leave = 1.4; renderPanel();
        }
      }
    }
    updateRhino();
  }
  // 犀牛的眼睛：遠的東西是一團模糊；很近才看得清楚
  function visitorPos(c) { const n = 1 - clamp(c.d, 0, 1); return { x: c.side * mix(470, 150, n), y: mix(-26, 150, n ** 1.25), s: mix(0.22, 1.05, n) }; }
  function drawAnimal(kind, x, y, s, dir) {
    const V = VIS[kind];
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    if (kind === 'human' || kind === 'human2') {
      const w = Math.sin(time * 6) * 8;
      ctx.strokeStyle = '#3a3228'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(-w, 0); ctx.moveTo(0, -40); ctx.lineTo(w, 0); ctx.stroke();
      ctx.fillStyle = V.col; ctx.beginPath(); ctx.roundRect(-13, -92, 26, 56, 8); ctx.fill();
      ctx.fillStyle = '#5a4a36'; ctx.beginPath(); ctx.roundRect(-24, -86, 14, 32, 5); ctx.fill();
      ctx.fillStyle = '#e0b48a'; ctx.beginPath(); ctx.arc(2, -104, 11, 0, 7); ctx.fill();
      ctx.fillStyle = '#c9b48a'; ctx.beginPath(); ctx.ellipse(2, -112, 18, 5, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(2, -114, 9, Math.PI, 0); ctx.fill();
      ctx.restore(); return;
    }
    const legs = (h, x0, x1, col) => { ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round'; const w = Math.sin(time * 6) * 6; for (const [lx, ph] of [[x0, 1], [x0 + 12, -1], [x1, -1], [x1 + 12, 1]]) { ctx.beginPath(); ctx.moveTo(lx, -h); ctx.lineTo(lx + w * ph, 0); ctx.stroke(); } };
    if (kind === 'giraffe') {
      legs(80, -34, 22, '#b8863e');
      ctx.fillStyle = V.col; ctx.beginPath(); ctx.ellipse(0, -96, 50, 24, -0.1, 0, 7); ctx.fill();
      ctx.lineWidth = 16; ctx.strokeStyle = V.col; ctx.beginPath(); ctx.moveTo(34, -104); ctx.lineTo(64, -190); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(76, -196, 18, 9, 0.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#8a5a2a'; for (const [px, py] of [[-20, -100], [6, -92], [24, -104], [-6, -108], [44, -140], [54, -166]]) { ctx.beginPath(); ctx.arc(px, py, 6, 0, 7); ctx.fill(); }
    } else {
      const big = kind === 'buffalo' ? 1.15 : kind === 'warthog' ? 0.8 : 1;
      const h = kind === 'warthog' ? 22 : 40;
      legs(h, -30 * big, 18 * big, kind === 'zebra' ? '#222' : '#5a4636');
      ctx.fillStyle = V.col; ctx.beginPath(); ctx.ellipse(0, -h - 18 * big, 44 * big, 22 * big, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(48 * big, -h - 26 * big, 16 * big, 11 * big, 0.5, 0, 7); ctx.fill();
      if (kind === 'zebra') { ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 5; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 11, -h - 38); ctx.lineTo(i * 11 + 4, -h + 2); ctx.stroke(); } }
      if (kind === 'impala') { ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(46, -h - 34); ctx.quadraticCurveTo(40, -h - 60, 52, -h - 70); ctx.stroke(); ctx.fillStyle = '#f4eadc'; ctx.beginPath(); ctx.ellipse(0, -h - 8, 34, 7, 0, 0, 7); ctx.fill(); }
      if (kind === 'buffalo') { ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(50, -h - 36, 16, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
      if (kind === 'warthog') { ctx.strokeStyle = '#fff4dc'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(58 * big, -h - 20, 8, -1.2, 0.6); ctx.stroke(); ctx.fillStyle = '#3a2a20'; ctx.fillRect(-6, -h - 46, 20, 8); }
    }
    ctx.restore();
  }
  function blob(kind, x, y, s) {
    const V = VIS[kind], w = 56 * V.wide * s, h = 60 * V.tall * s;
    for (let i = 0; i < 3; i++) { const g = ctx.createRadialGradient(x, y - h, 2, x, y - h, Math.max(w, h) * (1 + i * 0.35)); g.addColorStop(0, V.col + 'cc'); g.addColorStop(1, V.col + '00'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y - h, w * (1.1 + i * 0.3), h * (1.1 + i * 0.25), 0, 0, 7); ctx.fill(); }
  }
  function drawRhinoBody(x, y, s, turn) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (turn > 0.5 ? -1 : 1), s);
    ctx.fillStyle = '#8f8a86';
    ctx.strokeStyle = '#6d6864'; ctx.lineWidth = 16; ctx.lineCap = 'round';
    for (const lx of [-70, -42, 50, 76]) { ctx.beginPath(); ctx.moveTo(lx, -40); ctx.lineTo(lx, 0); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0, -76, 112, 56, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-112, -64, 48, 34, -0.35, 0, 7); ctx.fill();
    ctx.fillStyle = '#d8d2c8'; ctx.beginPath(); ctx.moveTo(-150, -86); ctx.quadraticCurveTo(-176, -130, -164, -150); ctx.quadraticCurveTo(-150, -110, -132, -92); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-122, -96); ctx.lineTo(-128, -118); ctx.lineTo(-114, -100); ctx.fill();
    ctx.fillStyle = '#7a7470'; ctx.beginPath(); ctx.ellipse(-88, -100, 7, 14, -0.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.arc(-118, -72, 3, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(80,60,40,.35)'; ctx.beginPath(); ctx.ellipse(20, -50, 80, 20, 0, 0, 7); ctx.fill();   // 泥巴防曬
    ctx.restore();
  }
  function drawBird(x, y, up, i) {
    const f = up ? Math.sin(time * 30 + i) * 6 : 0, yy = y - (up ? 26 + 8 * Math.sin(time * 5 + i) : 0);
    ctx.fillStyle = '#7a6040'; ctx.beginPath(); ctx.ellipse(x, yy, 11, 7, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 4, yy); ctx.lineTo(x + 6, yy - 10 - f); ctx.lineTo(x + 10, yy - 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 9, yy - 4, 5, 0, 7); ctx.fill();
    ctx.fillStyle = '#e83a2a'; ctx.beginPath(); ctx.moveTo(x - 13, yy - 5); ctx.lineTo(x - 20, yy - 3); ctx.lineTo(x - 13, yy - 2); ctx.fill();
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(x - 9, yy - 5, 1.8, 0, 7); ctx.fill();
  }
  function drawRhino() {
    if (rh.part === 'horn') { drawHorn(); return; }
    const R = roundNow(), c = rh.cur;
    screen(); const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#f6c98a'); g.addColorStop(0.42, '#f3dca8'); g.addColorStop(0.45, '#c9b26a'); g.addColorStop(1, '#a08a44'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    ctx.fillStyle = '#ffeaa8'; ctx.beginPath(); ctx.arc(320, -190, 40, 0, 7); ctx.fill();
    ctx.fillStyle = '#c4ac62'; ctx.fillRect(-1000, -40, 2000, 600);
    for (const [x, w] of [[-380, 70], [-180, 50], [200, 80], [420, 60]]) { ctx.fillStyle = '#7a8a4a'; ctx.beginPath(); ctx.ellipse(x, -66, w, 14, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#5a4a30'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, -54); ctx.lineTo(x, -36); ctx.stroke(); }
    for (let i = 0; i < 60; i++) { const x = -480 + (i * 83) % 960, y = -20 + (i * 47) % 300; ctx.strokeStyle = 'rgba(120,100,40,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3, y - 10); ctx.stroke(); }
    // 近視的霧：遠的地方像蒙上一層白霧
    screen(); const fog = ctx.createLinearGradient(0, sy(-60), 0, sy(150)); fog.addColorStop(0, 'rgba(250,240,220,.75)'); fog.addColorStop(1, 'rgba(250,240,220,0)'); ctx.fillStyle = fog; ctx.fillRect(0, sy(-60), cw, sy(150) - sy(-60)); world();
    // 風向
    const wd = R.wind;
    for (let i = 0; i < 6; i++) { const y = -220 + i * 30, x = ((i * 157 + time * 90 * -wd) % 900 + 900) % 900 - 450; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - wd * 20, y - 6, x - wd * 40, y); ctx.stroke(); }
    label(wd > 0 ? T('← 風從右邊吹來 💨', '← Wind from the right 💨') : T('💨 風從左邊吹來 →', '💨 Wind from the left →'), 0, -268, { size: narrow ? 12.5 : 14, color: '#3a2a10', outline: 'rgba(255,248,230,.9)' });
    // 訪客
    if (c && rh.stage === 'play') {
      const p = visitorPos(c), cl = M.clues(c.kind, c.d, c.side, R.wind, R.birds), dir = c.d > 1 || c.leave > 0 && c.verdict !== 'danger' ? c.side : -c.side;
      const sharp = c.d < M.SEE_D;
      if (sharp) drawAnimal(c.kind, p.x, p.y, p.s, dir); else blob(c.kind, p.x, p.y, p.s);
      if (cl.hear && !c.leave) label(VIS[c.kind].legs === 2 ? T('👣 噠⋯噠⋯', '👣 thud… thud…') : T('🐾 噠噠噠噠', '🐾 clip-clop-clip-clop'), p.x, p.y + 18, { size: 13, color: '#3a2a10', outline: 'rgba(255,248,230,.9)' });
      if (cl.smell && !c.leave) { ctx.strokeStyle = 'rgba(140,200,90,.75)'; ctx.lineWidth = 3; for (let k = 0; k < 3; k++) { const t = (time * 0.6 + k / 3) % 1; const x = mix(p.x, -150 * c.side * 0 - 120, t), y = mix(p.y - 40 * p.s, 150, t); ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.quadraticCurveTo(x, y - 8, x + 10, y); ctx.stroke(); } label(T(`👃 ${VIS[c.kind].ico} ${L(VIS[c.kind].name)}的味道`, `👃 ${VIS[c.kind].ico} smells like: ${L(VIS[c.kind].name).toLowerCase()}`), -150, 70, { size: 13.5, color: '#21400f', outline: 'rgba(240,255,220,.95)' }); }
      if (sharp && !c.leave) label(`${VIS[c.kind].ico} ${L(VIS[c.kind].name)}`, p.x, p.y - (VIS[c.kind].tall * 120 + 40) * p.s, { size: 14, color: '#2a1a08', outline: 'rgba(255,248,230,.95)' });
      if (!sharp && !c.leave) label(T('？一團模糊', '? A blur'), p.x, p.y - (VIS[c.kind].tall * 60 + 50) * p.s, { size: 12.5, color: '#4a3a20', outline: 'rgba(255,248,230,.9)' });
    }
    // 犀牛（往右轉身跑開時翻面）
    const rx = rh.turnT > 0 ? Math.sin(rh.turnT * Math.PI) * 60 : 0;
    drawRhinoBody(-40 + rx, 270, narrow ? 1 : 0.95, rh.turnT);
    if (R.birds) for (let i = 0; i < 3; i++) drawBird(-60 + i * 34 + rx, 170 - (i === 1 ? 6 : 0), rh.birdsUp > 0, i);
    if (rh.birdsUp > 0.4) label(T('🐦 牛椋鳥：嘶——！有人！', '🐦 Oxpeckers: chirr! A person!'), -30, 80, { size: 14, color: '#7a1a10', outline: 'rgba(255,248,230,.95)' });
    if (!R.birds && rh.stage !== 'ready') label(T('（這回合背上沒有牛椋鳥）', '(No oxpeckers this round)'), -40, 296, { size: 12, color: '#3a2a10', outline: 'rgba(255,248,230,.85)' });
    drawParts();
    label(T(`第 ${rh.round + 1} 回合 ${R.birds ? '🐦 有牛椋鳥' : '🚫 沒有牛椋鳥'}`, `Round ${rh.round + 1} ${R.birds ? '🐦 with oxpeckers' : '🚫 no oxpeckers'}`), 0, wy(16), { size: narrow ? 13 : 15, color: '#2a1a08', outline: 'rgba(255,248,230,.9)' });
    if (rh.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🦏 開始」', 'Press “🦏 Start”'), 0, 30, { size: narrow ? 15 : 18, color: `rgba(60,30,10,${0.55 + 0.45 * k})`, outline: 'rgba(255,248,230,.9)' }); }
  }
  // 犀牛角實驗室：顯微鏡下比一比
  function texture(kind, x, y, r) {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
    ctx.fillStyle = '#f3ead6'; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    const R = M.rng(kind.length * 31);
    if (kind === 'horn' || kind === 'horse' || kind === 'hair') {
      // 一根一根的毛（管子）緊緊黏在一起
      ctx.fillStyle = kind === 'horn' ? '#c8b89a' : '#d9c79e'; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      const step = kind === 'horn' ? 22 : 30;
      for (let gx = -r; gx < r + step; gx += step) for (let gy = -r; gy < r + step; gy += step * 0.87) { const ox = (Math.round(gy / (step * 0.87)) % 2) * step / 2; ctx.fillStyle = kind === 'horn' ? '#8a7558' : '#9a7a4a'; ctx.beginPath(); ctx.arc(x + gx + ox, y + gy, step * 0.38, 0, 7); ctx.fill(); ctx.fillStyle = '#5a4630'; ctx.beginPath(); ctx.arc(x + gx + ox, y + gy, step * 0.12, 0, 7); ctx.fill(); }
    } else if (kind === 'nail') {
      ctx.fillStyle = '#f2d6c8'; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      for (let i = -r; i < r; i += 9) { ctx.strokeStyle = 'rgba(150,100,90,.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - r, y + i); for (let k = -r; k <= r; k += 12) ctx.lineTo(x + k, y + i + Math.sin(k * 0.08 + i) * 2); ctx.stroke(); }
    } else if (kind === 'bone') {
      ctx.fillStyle = '#efe6d2'; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      for (let i = 0; i < 26; i++) { const a = R() * 6.28, d = R() * r, rr = 5 + R() * 12; ctx.fillStyle = '#b8a888'; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, rr, rr * 0.7, a, 0, 7); ctx.fill(); }
    } else if (kind === 'shell') {
      for (let i = -r; i < r; i += 12) { ctx.fillStyle = (i / 12) % 2 ? '#f4f0ea' : '#e0d6f0'; ctx.fillRect(x - r, y + i, r * 2, 12); for (let k = -r; k < r; k += 26) { ctx.strokeStyle = 'rgba(150,140,170,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x + k + (i % 24 ? 13 : 0), y + i); ctx.lineTo(x + k + (i % 24 ? 13 : 0), y + i + 12); ctx.stroke(); } }
    }
    ctx.restore();
    ctx.strokeStyle = '#2a3446'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(x, y, r + 5, 0, 7); ctx.stroke();
  }
  function drawHorn() {
    screen(); const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#16263a'); g.addColorStop(1, '#0b1626'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    const H = rh.horn, r = narrow ? 120 : 150, gap = narrow ? 150 : 210;
    texture('horn', -gap, 10, r);
    label(T('🦏 犀牛角（放大）', '🦏 Rhino horn (magnified)'), -gap, -r - 30, { size: narrow ? 13 : 15, color: '#fff3d6' });
    if (H.stage === 'sort' && H.view) { texture(H.view, gap, 10, r); label(`${SAMPLE[H.view].ico} ${L(SAMPLE[H.view].name)}`, gap, -r - 30, { size: narrow ? 13 : 15, color: '#fff3d6' }); }
    else if (H.stage === 'sort') { ctx.strokeStyle = 'rgba(148,223,225,.5)'; ctx.setLineDash([10, 8]); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(gap, 10, r, 0, 7); ctx.stroke(); ctx.setLineDash([]); label(T('點下面的東西，放到顯微鏡下', 'Tap a sample below to look at it'), gap, 10, { size: narrow ? 12 : 14, color: '#cfe9f1' }); }
    else {
      // 粉紅染料和 X 光
      const k = H.stage === 'done' ? 1 : clamp(H.q / 2, 0, 1);
      ctx.fillStyle = '#f3ead6'; ctx.beginPath(); ctx.arc(gap, 10, r, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(gap, 70); ctx.fillStyle = '#9a9690'; ctx.beginPath(); ctx.moveTo(-60, 40); ctx.quadraticCurveTo(-40, -150, 10, -170); ctx.quadraticCurveTo(-4, -80, 60, 40); ctx.fill();
      ctx.fillStyle = `rgba(255,80,170,${0.75 * k})`; ctx.beginPath(); ctx.moveTo(-40, 30); ctx.quadraticCurveTo(-26, -110, 4, -140); ctx.quadraticCurveTo(-6, -70, 40, 30); ctx.fill(); ctx.restore();
      label(T('💗 角裡打進粉紅染料', '💗 Pink dye inside the horn'), gap, -r - 30, { size: narrow ? 13 : 15, color: '#ffc2e6' });
    }
    label(T('像一大束黏在一起的毛', 'Like a huge bundle of glued hairs'), -gap, r + 34, { size: 12.5, color: '#cfe0ef' });
  }
  let rhinoKey = '';
  function updateRhino() {
    if (tab !== 'rhino' || !$('#talk')) return;
    const talk = rhinoTalk(), c = rh.cur, key = `${talk}|${rh.stage}|${c && c.verdict}|${c && c.d < M.SEE_D}`;
    if (key === rhinoKey) return; rhinoKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const act = rh.stage === 'play' && c && !c.verdict && !c.leave;
    document.querySelectorAll('[data-verdict]').forEach((b) => { b.disabled = !act; });
    canvas?.setAttribute('aria-label', rh.part === 'horn' ? T('顯微鏡下的犀牛角和其他材料', 'Rhino horn and other materials under a microscope') : T(`莽原上的犀牛。${c ? (c.d < M.SEE_D ? `看得清楚：${L(VIS[c.kind].name)}` : '遠方有一團模糊的東西走過來') : ''}`, `A rhino on the savanna. ${c ? (c.d < M.SEE_D ? `Clearly visible: ${L(VIS[c.kind].name)}` : 'A blurry shape is coming closer') : ''}`));
  }
  function rhinoTalk() {
    if (rh.part === 'horn') {
      const H = rh.horn;
      if (H.stage === 'sort') { if (H.wrong) return L(SAMPLE[H.wrong].why) + T(' 再試試別的。', ' Try another.'); if (H.view && H.picked[H.view]) return L(SAMPLE[H.view].why); const n = Object.keys(H.picked).length; return n ? T(`還有 ${M.SAMPLES.length - n} 個。`, `${M.SAMPLES.length - n} to go.`) : T('犀牛角裡面<b>沒有骨頭</b>！它到底是什麼做的？把東西放到顯微鏡下，和犀牛角比一比：<b>哪些是一樣的材料？</b>', 'There is <b>no bone</b> inside a rhino horn! So what is it made of? Put each sample under the microscope and compare: <b>which are the same stuff?</b>'); }
      if (H.stage === 'quiz') { const Q = QUIZ[H.q]; if (H.ans === Q.ok) return L(Q.why[Q.ok]); if (H.ans !== null) return L(Q.why[H.ans]); return H.q === 0 ? T('都分好了！犀牛角、指甲、頭髮、馬毛都是<b>角蛋白</b>。來答答看——', 'All sorted! Rhino horn, nails, hair and horse hair are all <b>keratin</b>. Now some questions:') : T('下一題！', 'Next question!'); }
      return T('<b>你是犀牛守護者了！</b>犀牛角就像指甲，不是神藥；科學家用粉紅染料和假角，讓偷獵變得沒有用。', '<b>You are a rhino guardian!</b> Rhino horn is like fingernail, not medicine, and scientists use pink dye and fake horn to make poaching pointless.');
    }
    const R = roundNow(), c = rh.cur;
    if (rh.stage === 'ready') return rh.round === 0 ? T('你是一頭<b>白犀牛</b>，正在吃草。犀牛的<b>眼睛很差</b>，遠的東西只看到一團模糊；可是<b>耳朵和鼻子很好</b>，背上還有<b>牛椋鳥</b>幫忙站崗。有東西走過來時，判斷一下：<b>🌿 沒事</b>還是<b>⚠️ 危險</b>？', 'You are a <b>white rhino</b>, grazing. Rhinos have <b>poor eyesight</b> and see far things as a blur, but their <b>ears and nose are excellent</b>, and <b>oxpeckers</b> keep watch on their back. When something comes, decide: <b>🌿 Fine</b> or <b>⚠️ Danger</b>?') : T('第 2 回合：<b>牛椋鳥飛走了</b>。現在只能靠<b>耳朵</b>（兩隻腳的腳步聲）和<b>鼻子</b>（只聞得到從<b>上風</b>、也就是風吹來那一邊來的東西）。', 'Round 2: <b>the oxpeckers have flown off</b>. Now you only have your <b>ears</b> (the sound of two feet) and your <b>nose</b> (you can only smell things coming from <b>upwind</b>, the side the wind blows from).');
    if (rh.stage === 'round') {
      const r = rh.lastRound;
      if (!r.ok) return r.caught < r.total ? T('<b>有陌生人走得太近</b>才被發現！這回合再來一次。注意<b>👣 兩隻腳的腳步聲</b>、<b>👃 味道</b>和<b>🐦 鳥叫</b>。', '<b>A stranger got too close</b> before you noticed! Try this round again. Listen for <b>👣 two-footed steps</b>, and watch for <b>👃 smells</b> and <b>🐦 bird alarms</b>.') : T(`<b>白跑了 ${r.falses} 次</b>，跑來跑去會累，也吃不到草。這回合再來一次，沒把握時先等線索。`, `<b>${r.falses} false alarms</b>: running about is tiring and you can’t eat. Try again, and wait for a clue when unsure.`);
      if (rh.round === 0) return T('<b>過關！</b>牛椋鳥站在高高的背上，眼睛又好，<b>很遠就看到人</b>，大叫通知你。接下來看看<b>沒有鳥</b>會怎麼樣。', '<b>Round cleared!</b> Perched high with sharp eyes, the oxpeckers <b>spot people from far away</b> and call out. Next, see what happens <b>without them</b>.');
      return T(`<b>兩回合都過了！</b>有鳥的時候你平均在<b>比較遠</b>的地方就發現了。真的研究也是這樣：有牛椋鳥的黑犀牛，人走近時 ${M.PLOTZ.withBirds}% 都發現了；沒有鳥的只有 ${M.PLOTZ.without}%。`, `<b>Both rounds cleared!</b> With the birds you noticed people <b>further away</b>. The real study found the same: black rhinos with oxpeckers noticed an approaching person ${M.PLOTZ.withBirds}% of the time; without them only ${M.PLOTZ.without}%.`);
    }
    if (!c) return '';
    if (c.leave > 0) { if (c.verdict === 'late') return T('<b>太近了！</b>陌生人走到很近你才發現，好危險。', '<b>Too close!</b> The stranger got very near before you noticed. Dangerous!'); if (c.verdict === 'danger') return M.isDanger(c.kind) ? T('<b>做得好！</b>你轉身躲進樹叢裡了。', '<b>Well done!</b> You turned and slipped into the bushes.') : T(`那是${VIS[c.kind].ico} ${L(VIS[c.kind].name)}，<b>不危險</b>，白跑一趟了。`, `That was a ${VIS[c.kind].ico} ${L(VIS[c.kind].name).toLowerCase()}. <b>Not dangerous</b>: a false alarm.`); if (M.isDanger(c.kind)) return T('那是<b>陌生人</b>！要選 ⚠️ 才對。', 'That was a <b>stranger</b>! You should have picked ⚠️.'); return T(`對，是${VIS[c.kind].ico} ${L(VIS[c.kind].name)}，繼續吃草。`, `Right, just a ${VIS[c.kind].ico} ${L(VIS[c.kind].name).toLowerCase()}. Keep grazing.`); }
    const cl = M.clues(c.kind, c.d, c.side, R.wind, R.birds);
    if (cl.bird) return T('<b>🐦 牛椋鳥大叫！</b>牠們看到人才會這樣叫。', '<b>🐦 The oxpeckers are calling!</b> They do that when they see a person.');
    if (cl.see) return T(`看清楚了：${VIS[c.kind].ico} <b>${L(VIS[c.kind].name)}</b>。`, `Now you can see it: ${VIS[c.kind].ico} <b>${L(VIS[c.kind].name)}</b>.`);
    if (cl.smell) return T(`👃 風把味道吹過來了：是<b>${L(VIS[c.kind].name)}</b>的味道！`, `👃 The wind brings a smell: it’s <b>${L(VIS[c.kind].name).toLowerCase()}</b>!`);
    if (cl.hear) return VIS[c.kind].legs === 2 ? T('👂 聽到<b>兩隻腳</b>的腳步聲……「噠⋯噠⋯」', '👂 You hear <b>two feet</b>… “thud… thud…”') : T('👂 聽到<b>四隻腳</b>的腳步聲「噠噠噠噠」。', '👂 You hear <b>four feet</b>: “clip-clop-clip-clop”.');
    return T('遠遠的有<b>一團模糊</b>的東西走過來……是誰？再等等線索。', 'A <b>blurry shape</b> is coming from far away… who is it? Wait for a clue.');
  }
  function pickSample(id) {
    const H = rh.horn; if (H.stage !== 'sort') return;
    ac(); H.view = id; H.wrong = null; pop(640, 0.08); renderPanel();
  }
  function judgeSample(same) {
    const H = rh.horn, id = H.view; if (H.stage !== 'sort' || !id || H.picked[id]) return;
    const ok = M.SAMPLES.find((s) => s.id === id).keratin === same;
    if (ok) { H.picked[id] = true; H.wrong = null; ding(); floatText(same ? T('角蛋白！', 'Keratin!') : T('不一樣！', 'Different!'), 210, 0); if (Object.keys(H.picked).length === M.SAMPLES.length) { H.stage = 'quiz'; H.q = 0; H.ans = null; H.view = null; } }
    else { H.wrong = id; tone('square', 220, 120, 0.15, 0.1); }
    renderPanel();
  }
  function answer(i) {
    const H = rh.horn, Q = QUIZ[H.q]; if (H.stage !== 'quiz' || H.ans === Q.ok) return;
    ac(); H.ans = i; if (i === Q.ok) { ding(); confetti(210, 0); } else tone('square', 220, 120, 0.15, 0.1);
    renderPanel();
  }
  function nextQuestion() {
    const H = rh.horn; if (H.q < QUIZ.length - 1) { H.q++; H.ans = null; renderPanel(); return; }
    H.stage = 'done'; rhinoDone.horn = true; save('kidsci-pythonrhino-rhino', rhinoDone); unlock('horn'); ding(); setTimeout(ding, 240); confetti(0, 0); renderPanel();
  }

  // ---------- 版面 ----------
  function dexHtml() {
    const fresh = hg.anim;
    return `<div class="dex"><h3>${T('莽原紀錄卡', 'Savanna record cards')}<span>${cards.length} / ${REC_IDS.length}</span></h3>
      <div class="row recs">${REC_IDS.map((id) => { const R = REC[id], got = cards.includes(id); return `<button type="button" data-rec="${id}" class="${got ? 'got' : 'locked'}${fresh === id ? ' fresh' : ''}${hg.showRec === id ? ' on' : ''}" aria-pressed="${hg.showRec === id}"><span class="big">${got ? R.ico : '❔'}</span>${R.date ? `<b>${R.date}</b>` : ''}<span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${hg.showRec ? `<p class="fact">${REC[hg.showRec].ico} ${cards.includes(hg.showRec) ? L(REC[hg.showRec].text) : T(`還沒拿到。${L(REC[hg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[hg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function starsHtml(n) { return `<span class="stars" aria-label="${T(`${n} 顆星`, `${n} stars`)}">${'★'.repeat(n)}${'☆'.repeat(3 - n)}</span>`; }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const lab = $('.lab');
    if (tab === 'hunt') {
      const lv = lvNow(), top = unlockedLevel(), st = hg.stage, s = hg.s, brood = lv.kind === 'brood';
      lab?.classList.toggle('calm', st === 'won' || st === 'fail');
      const sq = st === 'play' && s.phase === 'squeeze';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">${brood ? `🥚 ${T('開始護蛋！', 'Start guarding!')}` : `🐍 ${T('開始狩獵！', 'Start hunting!')}`}</button>${hg.fails >= 2 || hg.hints[hg.lv] ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${st === 'play' && !brood && !sq ? `<div class="tools">
            ${lv.tongue ? `<button class="tool" id="tongue" type="button" ${hg.demo ? 'disabled' : ''}>👅 ${T('吐舌頭', 'Flick tongue')}</button>` : ''}
            ${lv.heat === 'toggle' ? `<button class="tool${hg.heat ? ' on' : ''}" id="heat" type="button" aria-pressed="${hg.heat}" ${hg.demo ? 'disabled' : ''}>🔥 ${T('熱感應', 'Heat sense')} ${hg.heat ? T('開', 'on') : T('關', 'off')}</button>` : ''}
            ${s.phase === 'search' ? `<button class="tool hide" id="hide" type="button" ${hg.demo ? 'disabled' : ''}>🌿 ${T('躲在這裡', 'Hide here')}</button>` : ''}
          </div>
          ${s.phase !== 'search' ? `<button class="cta strike" id="strike" type="button" ${hg.demo ? 'disabled' : ''}>⚡ ${T('出擊！', 'Strike!')}</button>` : ''}
          <p class="keys">${T('拖著畫面（或方向鍵）移動；Enter 出擊', 'Drag on the picture (or arrow keys) to move; Enter to strike')}${lv.tongue ? T('；T 吐舌頭；H 躲好', '; T tongue; H hide') : ''}${lv.heat === 'toggle' ? T('；F 熱感應', '; F heat sense') : ''}</p>` : ''}
        ${sq ? `<button class="cta hold squeeze" id="squeeze" type="button" ${hg.demo ? 'disabled' : ''}>🌀 ${T('按住纏緊', 'Hold to squeeze')}</button><p class="keys">${T('鍵盤：按住空白鍵', 'Keyboard: hold Space')}</p>` : ''}
        ${st === 'play' && brood ? `<button class="cta hold bask" id="bask" type="button" ${hg.demo ? 'disabled' : ''}>☀️ ${T('按住：出去曬太陽', 'Hold: bask in the sun')}</button><p class="keys">${T('放開＝回去盤著蛋。鍵盤：按住空白鍵', 'Let go = coil back on the eggs. Keyboard: hold Space')}</p>` : ''}
        ${st === 'won' ? `${hg.demo ? '' : `<div class="badge"><span class="big">${LEVEL_TEXT[lv.id].ico}</span><b>${starsHtml(hg.stars)}</b><span>${hg.newBest ? T('新紀錄！', 'New best!') : T(`最佳 ${best[hg.lv] || 0} 顆星`, `Best: ${best[hg.lv] || 0} stars`)}</span></div><p class="starkey">${brood ? T('★ 孵出來　★ 媽媽體重還有 70% 以上　★ 蛋不夠暖的時間少於 5 秒', '★ Hatched  ★ Mum keeps over 70% of her weight  ★ Eggs too cool for under 5 s') : T('★ 抓到　★ 沒被發現　★ 心跳一停就放開', '★ Caught  ★ Never noticed  ★ Let go as soon as the heart stopped')}</p>`}
          ${hg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : hg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[hg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[hg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次（拿更多星星）', 'Play again (more stars)')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：當一頭犀牛 →', 'Next: become a rhino →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再護一次蛋', 'Guard again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">⟲ ${T('再試一次', 'Try again')}</button>${hg.fails >= 2 && !hg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels five" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${hg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${best[i] ? `<i>${'★'.repeat(best[i])}</i>` : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startPlay());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(hg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('rhino'));
      $('#strike')?.addEventListener('click', () => press('strike'));
      $('#tongue')?.addEventListener('click', () => press('tongue'));
      $('#hide')?.addEventListener('click', () => press('hide'));
      $('#heat')?.addEventListener('click', toggleHeat);
      bindHold($('#squeeze'), (on) => { hg.held.btn = on; });
      bindHold($('#bask'), (on) => { hg.held.btn = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      huntKey = ''; updateHunt();
    } else {
      const R = roundNow(), st = rh.stage, H = rh.horn;
      lab?.classList.toggle('calm', rh.part === 'horn' || st === 'round');
      let body = '';
      if (rh.part === 'watch') {
        body = `${st === 'ready' ? `<button class="cta" id="rgo" type="button">🦏 ${T(`開始第 ${rh.round + 1} 回合`, `Start round ${rh.round + 1}`)}</button>` : ''}
          ${st === 'play' ? `<div class="verdict"><button class="cta calmbtn" type="button" data-verdict="calm">🌿 ${T('沒事，繼續吃草', 'Fine, keep grazing')}</button><button class="cta dangerbtn" type="button" data-verdict="danger">⚠️ ${T('危險！轉身躲開', 'Danger! Turn and go')}</button></div>
            <ul class="clues"><li>🐦 ${T('牛椋鳥大叫＝看到人', 'Oxpeckers calling = a person')}</li><li>👣 ${T('兩隻腳＝人', 'Two feet = a person')}　🐾 ${T('四隻腳＝動物', 'Four feet = an animal')}</li><li>👃 ${T('只聞得到從風吹來那邊來的', 'You only smell what comes from upwind')}</li></ul>` : ''}
          ${st === 'round' ? `<div class="result"><div class="head"><span class="big">${rh.lastRound.ok ? '🏅' : '😮'}</span><h3>${rh.lastRound.ok ? T(`第 ${rh.round + 1} 回合過關！`, `Round ${rh.round + 1} cleared!`) : T('再試一次', 'Try again')}<small>${T(`發現陌生人 ${rh.lastRound.caught} / ${rh.lastRound.total}　白跑 ${rh.lastRound.falses} 次`, `Strangers spotted ${rh.lastRound.caught} / ${rh.lastRound.total} · false alarms ${rh.lastRound.falses}`)}</small></h3></div>
            ${rhinoDone.rounds && rhinoDone.rounds[0] && rhinoDone.rounds[1] && rh.round === 1 && rh.lastRound.ok ? `<div class="compare"><p><span>🐦 ${T('有牛椋鳥', 'With oxpeckers')}</span><i><em style="width:${Math.round((rhinoDone.avg0 || 0) * 100)}%"></em></i></p><p><span>🚫 ${T('沒有鳥', 'No birds')}</span><i><em style="width:${Math.round((rhinoDone.avg1 || 0) * 100)}%"></em></i></p><small>${T('長條越長＝越早（越遠）發現陌生人', 'Longer bar = spotted the stranger earlier (further away)')}</small></div><p class="real">📍 ${T(`真的研究（2020）：有牛椋鳥的黑犀牛，平均在大約 ${M.PLOTZ.meters} 公尺外就發現人，大約是沒有鳥時的 ${M.PLOTZ.times} 倍遠。`, `The real study (2020): black rhinos with oxpeckers noticed people about ${M.PLOTZ.meters} m away on average, about ${M.PLOTZ.times} times further than without the birds.`)}</p>` : ''}</div>
            ${rh.lastRound.ok ? (rh.round === 0 ? `<button class="cta next" id="rnext" type="button">${T('第 2 回合：沒有牛椋鳥 →', 'Round 2: no oxpeckers →')}</button>` : `<button class="cta next" id="tohorn" type="button">${T('下一步：犀牛角大揭密 →', 'Next: the rhino horn lab →')}</button>`) : `<button class="cta" id="ragain" type="button">⟲ ${T('再玩這回合', 'Play this round again')}</button>`}` : ''}
          <ul class="missions" aria-label="${T('任務', 'Missions')}">
            <li class="${rhinoDone.rounds && rhinoDone.rounds[0] ? 'done' : ''}">${T('有牛椋鳥：發現兩個陌生人', 'With oxpeckers: spot two strangers')}</li>
            <li class="${rhinoDone.rounds && rhinoDone.rounds[1] ? 'done' : ''}">${T('沒有鳥：只靠耳朵和鼻子', 'No birds: ears and nose only')}</li>
            <li class="${rhinoDone.horn ? 'done' : ''}">${T('犀牛角大揭密', 'The rhino horn lab')}</li>
          </ul>`;
      } else {
        const Q = QUIZ[H.q];
        body = `${H.stage === 'sort' ? `<div class="samples">${M.SAMPLES.map((sm) => `<button type="button" data-sample="${sm.id}" class="${H.picked[sm.id] ? (sm.keratin ? 'right' : 'diff') : ''}${H.view === sm.id ? ' on' : ''}" aria-pressed="${H.view === sm.id}"><span class="big">${SAMPLE[sm.id].ico}</span>${L(SAMPLE[sm.id].name)}${H.picked[sm.id] ? `<i>${sm.keratin ? '✅' : '❌'}</i>` : ''}</button>`).join('')}</div>
            ${H.view && !H.picked[H.view] ? `<div class="verdict"><button class="cta calmbtn" type="button" id="same">✅ ${T('一樣：角蛋白', 'Same: keratin')}</button><button class="cta dangerbtn" type="button" id="diff">❌ ${T('不一樣', 'Different')}</button></div>` : ''}` : ''}
          ${H.stage === 'quiz' ? `<fieldset class="quiz"><legend><i>${H.q + 1}</i>${L(Q.q)}</legend>${Q.a.map((a, i) => `<button type="button" data-ans="${i}" class="${H.ans === i ? (i === Q.ok ? 'right' : 'wrong') : ''}" ${H.ans === Q.ok ? 'disabled' : ''}>${L(a)}</button>`).join('')}</fieldset>
            ${H.ans === Q.ok ? `<button class="cta next" id="nextq" type="button">${H.q < QUIZ.length - 1 ? T('下一題 →', 'Next question →') : T('完成！ →', 'Finish! →')}</button>` : ''}` : ''}
          ${H.stage === 'done' ? `<div class="badge"><span class="big">🦏</span><b>${T('犀牛守護者', 'Rhino guardian')}</b><span>${T('分好材料、三題都答對！', 'Samples sorted and all three answers right!')}</span></div><button class="ghost" id="watchagain" type="button">⟲ ${T('再當一次犀牛', 'Be a rhino again')}</button>` : ''}
          <ul class="missions" aria-label="${T('任務', 'Missions')}">
            <li class="${H.stage !== 'sort' || rhinoDone.horn ? 'done' : ''}">${T('顯微鏡：找出角蛋白', 'Microscope: find the keratin')}<em>${Object.keys(H.picked).length} / ${M.SAMPLES.length}</em></li>
            <li class="${H.stage === 'done' || rhinoDone.horn ? 'done' : ''}">${T('三題：神藥？粉紅染料？假角？', 'Three questions: medicine? pink dye? fake horn?')}</li>
          </ul>`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="parts" role="group" aria-label="${T('兩個小任務', 'Two missions')}"><button type="button" data-part="watch" aria-pressed="${rh.part === 'watch'}">👂 ${T('聽小鳥報信', 'Bird alarm')}</button><button type="button" data-part="horn" aria-pressed="${rh.part === 'horn'}">🔬 ${T('犀牛角大揭密', 'Horn lab')}</button></div>
        ${body}
        ${dexHtml()}`;
      $('#rgo')?.addEventListener('click', () => rhinoStart(rh.round));
      $('#rnext')?.addEventListener('click', () => { rh.round = 1; rh.stage = 'ready'; renderPanel(); });
      $('#ragain')?.addEventListener('click', () => rhinoStart(rh.round));
      $('#tohorn')?.addEventListener('click', () => setPart('horn'));
      $('#same')?.addEventListener('click', () => judgeSample(true));
      $('#diff')?.addEventListener('click', () => judgeSample(false));
      $('#nextq')?.addEventListener('click', nextQuestion);
      $('#watchagain')?.addEventListener('click', () => { rh.round = 0; rh.stage = 'ready'; setPart('watch'); });
      panel.querySelectorAll('[data-verdict]').forEach((b) => { b.onclick = () => decide(b.dataset.verdict); });
      panel.querySelectorAll('[data-sample]').forEach((b) => { b.onclick = () => pickSample(b.dataset.sample); });
      panel.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => answer(+b.dataset.ans); });
      panel.querySelectorAll('[data-part]').forEach((b) => { b.onclick = () => setPart(b.dataset.part); });
      rhinoKey = ''; updateRhino();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { hg.showRec = hg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  function setPart(p) {
    if (rh.part === p) return;
    if (rh.stage === 'play') { rh.stage = 'ready'; rh.cur = null; }
    rh.part = p; parts.length = 0; $('#float')?.replaceChildren(); pop(560, 0.08); renderPanel();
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
  function setTab(next) {
    if (tab === next) return;
    if (hg.stage === 'play') resetHunt();
    if (rh.stage === 'play') { rh.stage = 'ready'; rh.cur = null; }
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'hunt' ? 'none' : 'manipulation';
    renderPanel();
    if (mobile()) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  function render() {
    document.documentElement.lang = lang ? 'en' : 'zh-Hant';
    document.title = `${L(C.title)}｜${T('科學好好聽實驗遊戲', 'Science Good Listen experiment game')}`;
    const open = $('#grown')?.open;
    $('#app').innerHTML = `
      <header class="topbar">
        <a class="brand" href="../catalog/" aria-label="${T('全部實驗遊戲', 'All experiment games')}"><img src="logo.png" alt="${T('科學好好聽', 'Science Good Listen')}" width="116" height="46"></a><span class="gamepill">🎮 <span class="full">${T('實驗遊戲', 'Experiment game')}</span><span class="short">${T('實驗遊戲', 'Game')}</span></span>
        <div class="switch" role="group" aria-label="${T('語言', 'Language')}"><button type="button" id="zh" aria-pressed="${!lang}">中文</button><button type="button" id="en" aria-pressed="${!!lang}">EN</button></div>
      </header>
      <main class="wrap">
        <section class="hero">
          <p class="eyebrow">🎧 EP.249・EP.251 · ${T('莽原的夜晚和白天', 'Night and day on the savanna')}</p>
          <h1>${T('熱感應<em>岩蟒</em>和近視<em>犀牛</em>', 'The heat-seeing <em>python</em> and the short-sighted <em>rhino</em>')}</h1>
          <p class="sub">${T('非洲岩蟒在漆黑的夜裡，用嘴唇上的熱感應窩和分叉的舌頭找獵物；犀牛看不清楚，卻有好耳朵、好鼻子，還有小鳥幫忙站崗。', 'In pitch darkness an African rock python finds prey with heat pits on its lips and a forked tongue. A rhino can’t see well, but it has great ears, a great nose and little birds keeping watch.')}</p>
          <p class="safety" role="note">⚠️ ${T('在野外看到大蛇，<b>不要靠近、不要去抓</b>，慢慢退開，告訴大人。', 'If you see a big snake in the wild, <b>don’t go near it or touch it</b>. Back away slowly and tell an adult.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="hunt" aria-selected="${tab === 'hunt'}"><span class="n">1</span><span class="t">🐍 ${T('熱感應獵人', 'Heat-sense hunter')}<small>${T('躲好、聞路、出擊、護蛋', 'Hide, smell, strike, guard eggs')}</small></span></button>
          <button type="button" role="tab" data-tab="rhino" aria-selected="${tab === 'rhino'}"><span class="n">2</span><span class="t">🦏 ${T('犀牛守護者', 'Rhino guardian')}<small>${T('聽小鳥報信、揭開犀牛角', 'Bird alarms and horn secrets')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('莽原', 'Savanna')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('莽原的三個祕密', 'Three savanna secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🔥</div><h3>${T('蛇的夜視雙雷達', 'A snake’s two night radars')}</h3><p>${T('非洲岩蟒嘴唇上有一排小窩，能感覺溫暖動物的熱（紅外線），全黑也找得到；分叉的舌頭把左右兩邊的氣味帶回嘴裡，比一比就知道獵物往哪走。', 'An African rock python has a row of little pits on its lips that sense the heat (infrared) of warm animals, even in total darkness. Its forked tongue brings back smells from left and right, so it can tell which way prey went.')}</p></article>
            <article><div class="ico">💓</div><h3>${T('不是悶死，是心跳停止', 'Not suffocation: the heart stops')}</h3><p>${T('以前大家以為蟒蛇是把獵物慢慢悶死。2015 年的實驗發現，纏繞讓血液流不動，心臟很快就停了。蛇還會感覺獵物的心跳，一停就放鬆，不浪費力氣。', 'People used to think constrictors slowly suffocate their prey. A 2015 experiment found that the squeeze stops the blood flowing and the heart soon stops. Snakes even feel the heartbeat and relax when it stops, saving strength.')}</p></article>
            <article><div class="ico">💅</div><h3>${T('犀牛角＝指甲', 'Rhino horn = fingernail')}</h3><p>${T('犀牛角裡面沒有骨頭，是角蛋白，跟你的指甲、頭髮一樣，吃了治不了病。保育員把粉紅染料打進角裡，科學家用馬毛做假角，讓偷獵變得沒有用。', 'A rhino horn has no bone inside. It is keratin, like your nails and hair, and it cures nothing. Rangers inject pink dye into horns and scientists made fake horn from horse hair to make poaching pointless.')}</p></article>
          </div>
          <p class="more">${T('非洲岩蟒是非洲最大的蛇，大多 3～5 公尺長，比一輛休旅車還長。有人把牠當寵物養，再放到野外：2009 年美國佛羅里達州邁阿密附近就找到好幾條，可能已經在野外生寶寶，那裡早就有入侵的緬甸蟒，科學家很擔心。犀牛那邊，白犀牛衝刺時速大約 40～50 公里，還會在泥巴裡打滾，把泥巴當防曬乳。北方白犀牛只剩兩頭，而且都是母的；科學家用試管做出幾十個胚胎，正努力讓南方白犀牛媽媽幫忙「代孕」。', 'The African rock python is Africa’s biggest snake, usually 3–5 metres long, longer than a family car. Some were kept as pets and released: in 2009 several were found near Miami in Florida, USA, possibly breeding in the wild, where invasive Burmese pythons already live. On the rhino side, a white rhino can charge at about 40–50 km/h, and it wallows in mud as sunscreen. Only two northern white rhinos are left, both female. Scientists have made dozens of embryos in the lab and are working on having southern white rhino mothers carry them.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》兩集：非洲岩蟒的熱感應、纏繞和護蛋，還有犀牛的史前傳說、犀牛角和科技救援。', 'This experiment game goes with two episodes of Science Good Listen: the African rock python’s heat sense, squeeze and egg care, and the rhino’s prehistoric legends, its horn and high-tech rescue.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的莽原島聽故事', 'Listen on Savanna Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/251/">EP.251｜${T('陸地重裝坦克：犀牛', 'The armoured tank of the land: rhinos')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); huntKey = ''; rhinoKey = '';
    canvas.style.touchAction = tab === 'hunt' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return { x: wx(e.clientX - r.left), y: wy(e.clientY - r.top) }; };
    canvas.onpointerdown = (e) => {
      if (tab !== 'hunt') return;
      if (hg.stage === 'ready') { startPlay(); return; }
      if (hg.stage !== 'play' || hg.demo) return;
      ac(); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      const lv = lvNow();
      if (lv.kind === 'brood' || hg.s.phase === 'squeeze') { hg.held.cv = true; return; }
      hg.ptr = toWorld(e);
    };
    canvas.onpointermove = (e) => { if (hg.ptr && tab === 'hunt') hg.ptr = toWorld(e); };
    canvas.onpointerup = canvas.onpointercancel = () => { hg.ptr = null; hg.held.cv = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：方向鍵移動、Enter 出擊、空白鍵按住（纏緊／曬太陽）、T 吐舌頭、H 躲好、F 熱感應
  const KX = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  window.addEventListener('keydown', (e) => {
    if (tab !== 'hunt' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (hg.stage === 'play' && !hg.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], #sound')) return;
      const s = hg.s;
      if (KX[e.key]) { hg.keys.x = KX[e.key][0] || hg.keys.x * (KX[e.key][1] ? 1 : 0); hg.keys.y = KX[e.key][1] || hg.keys.y * (KX[e.key][0] ? 1 : 0); if (KX[e.key][0]) hg.keys.x = KX[e.key][0]; if (KX[e.key][1]) hg.keys.y = KX[e.key][1]; e.preventDefault(); }
      else if (e.key === ' ') { hg.keys.hold = true; e.preventDefault(); }
      else if (e.key === 'Enter') { if (!e.repeat && s.phase !== 'squeeze') press('strike'); e.preventDefault(); }
      else if (e.key === 't' || e.key === 'T') press('tongue');
      else if (e.key === 'h' || e.key === 'H') press('hide');
      else if (e.key === 'f' || e.key === 'F') toggleHeat();
    } else if (hg.stage === 'ready' && (t === document.body || t === canvas) && (e.key === ' ' || e.key === 'Enter')) { startPlay(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === ' ') hg.keys.hold = false;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') hg.keys.x = 0;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') hg.keys.y = 0;
  });
  window.addEventListener('blur', () => { hg.keys = { x: 0, y: 0, hold: false }; hg.held = { btn: false, cv: false }; hg.ptr = null; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 5);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'hunt') { stepHunt(dt); drawHunt(); } else { stepRhino(dt); drawRhino(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared.length) hg.lv = unlockedLevel();
  resetHunt();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__pythonrhino = { hg, rh, M, startPlay, retry, demo, selectLevel, setTab, setPart, toggleHeat, press, decide, rhinoStart, pickSample, judgeSample, answer, nextQuestion, play(i) { if (i !== undefined) { hg.lv = i; } resetHunt(); hg.auto = true; startPlay(); }, get cards() { return cards; }, get cleared() { return cleared; }, get cam() { return cam; } };
})();
