'use strict';
// 斑點鬣狗家族——穩穩長跑、叫同伴、以多勝少、女王先吃、咬碎骨頭（鬣狗家族），再當一棵有螞蟻保鑣的哨刺金合歡（螞蟻保鑣樹）。規則和數字來自 hyenaclan-model.js。
(() => {
  const C = window.CONFIG, M = window.HyenaclanModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'hunt';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const starStr = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);

  // ---------- 文字：鬣狗家族 ----------
  const LEVEL_TEXT = {
    gnu: { ico: '🐃', name: ['長跑追角馬', 'The long chase'], short: ['追角馬', 'Chase'] },
    lions: { ico: '🦁', name: ['獅子來搶了', 'Lions steal the kill'], short: ['搶回來', 'Lions'] },
    rank: { ico: '👑', name: ['女王先吃', 'The queen eats first'], short: ['誰先吃', 'Dinner'] },
    zebra: { ico: '🦓', name: ['斑馬要大家一起', 'A zebra takes a team'], short: ['斑馬', 'Zebra'] },
    night: { ico: '🌙', name: ['莽原大對決之夜', 'Showdown night'], short: ['大對決', 'Showdown'] },
  };
  const READY = {
    gnu: ['鬣狗不是短跑選手，是<b>長跑選手</b>！角馬一開始跑得比你快，可是很快就會累。<b>按住 🏃 跑、放開</b>，讓速度留在<b>綠色的耐力區</b>，穩穩跟住；等角馬的力氣掉到 <b>💦 累了</b>，再衝上去按 <b>🦷 咬！</b>', 'Hyenas are not sprinters, they are <b>long-distance runners</b>! The wildebeest starts out faster than you, but it tires quickly. <b>Hold and release 🏃 Run</b> to keep your speed in the <b>green endurance zone</b> and stay on its tail. When its strength drops to <b>💦 tired</b>, dash in and press <b>🦷 Bite!</b>'],
    lions: ['你們剛抓到一隻角馬，<b>兩隻母獅子</b>就跑來搶了！獅子比鬣狗大得多，要<b>以多勝少</b>：按 <b>📣 嗚—喔！</b>叫遠處的同伴，鬣狗有<b>母獅子的 4 倍</b>（8 隻）再按 <b>🛡️ 一起圍上去！</b>快，獅子正在吃！', 'You have just caught a wildebeest and <b>two lionesses</b> rush in to steal it! Lions are much bigger than hyenas, so you need <b>strength in numbers</b>: press <b>📣 Whoop!</b> to call clan-mates from far away, and when you have <b>4 times as many hyenas as lionesses</b> (8), press <b>🛡️ Mob them!</b> Hurry, the lions are eating!'],
    rank: ['大家都到了，開飯！鬣狗家族是<b>女生當家</b>，照地位排隊：<b>👑 女王先吃</b>，接著是<b>女王的孩子</b>（<b>最小的排在姊姊前面</b>），再來是<b>第二個媽媽和她的孩子</b>，<b>從別的家族搬來的公鬣狗最後</b>。同一家的項圈顏色一樣，點錯會吵架喔！', 'Everyone is here, dinner time! A hyena clan is <b>run by females</b> and eats in order of rank: <b>👑 the queen first</b>, then <b>her offspring</b> (<b>the youngest goes ahead of her big sister</b>), then <b>the second mother and her offspring</b>, and <b>the male who moved in from another clan comes last</b>. Family members wear the same collar colour. Tap the wrong one and there is a squabble!'],
    zebra: ['斑馬家族的<b>爸爸會踢、會咬</b>保護家人，鬣狗要有 <b>10 隻以上</b>才擋得住。先按 <b>📣 嗚—喔！</b>把同伴叫來，再按 <b>🏁 開始追！</b>斑馬比角馬<b>更能跑</b>，要更有耐心。', 'A zebra family’s <b>stallion kicks and bites</b> to protect them, so it takes <b>10 or more hyenas</b> to hold him off. Press <b>📣 Whoop!</b> to call your clan first, then <b>🏁 Chase!</b> Zebras <b>last longer</b> than wildebeest, so be patient.'],
    night: ['最後一關：<b>一整個晚上</b>！先追到角馬，再把<b>三隻母獅子</b>趕走（要 12 隻鬣狗）。聽說附近還有一隻<b>公獅子</b>……', 'Last level: <b>a whole night</b>! Catch a wildebeest, then drive off <b>three lionesses</b> (you need 12 hyenas). And they say there is a <b>male lion</b> around…'],
  };
  const FAIL = {
    tired: ['<b>累垮了！</b>一直衝刺，力氣用光，獵物跑掉了。', '<b>Worn out!</b> You sprinted too much, ran out of strength and the prey got away.'],
    lost: ['<b>跟丟了！</b>跑太慢，獵物跑到看不見的地方。', '<b>Lost it!</b> You were too slow and the prey ran out of sight.'],
    few: ['<b>被獅子打跑了！</b>鬣狗不夠多，獅子比鬣狗大得多。', '<b>Chased off by the lions!</b> Not enough hyenas, and lions are much bigger.'],
    eaten: ['<b>獅子吃光了！</b>叫同伴太慢。還好剩下的骨頭，鬣狗也能吃……', '<b>The lions ate it all!</b> You called too slowly. At least hyenas can eat the bones that are left…'],
    male: ['<b>公獅子太危險了！</b>牠又大又壯，硬拚會受重傷。', '<b>A male lion is too dangerous!</b> He is huge and strong, and fighting him means getting badly hurt.'],
    charge: ['<b>被公獅子撲過來了！</b>看到公獅子要趕快退開。', '<b>The male lion charged!</b> When you see a male lion, back off fast.'],
    stallion: ['<b>被斑馬爸爸踢開了！</b>鬣狗不夠多，擋不住保護家人的公斑馬。', '<b>Kicked away by the zebra stallion!</b> Too few hyenas to hold off a father protecting his family.'],
    fight: ['<b>吵成一團了！</b>沒照順序排隊，大家搶來搶去。', '<b>A big squabble!</b> Nobody kept to the order and everyone fought over the food.'],
    late: ['<b>太慢了！</b>獅子聞到味道跑來了。', '<b>Too slow!</b> The lions smelled the food and came.'],
  };
  const FIX = {
    tired: ['改進：<b>放開</b>讓速度回到<b>綠色耐力區</b>，等獵物累了 💦 再衝。', 'Fix: <b>let go</b> so your speed drops back into the <b>green zone</b>, and only sprint once the prey is tired 💦.'],
    lost: ['改進：<b>按住、放開、再按住</b>，不要讓速度掉出綠色區太久。', 'Fix: <b>hold, let go, hold again</b>, and don’t let your speed drop out of the green zone for long.'],
    few: ['改進：看 <b>🐾 : 🦁</b>，鬣狗要有母獅子的 4 倍才圍上去。', 'Fix: watch <b>🐾 : 🦁</b>. Only mob when you have 4 hyenas for every lioness.'],
    eaten: ['改進：一開始就<b>一直叫</b>同伴，夠了馬上圍上去。', 'Fix: <b>keep whooping</b> from the start and mob as soon as you have enough.'],
    male: ['改進：公獅子來了就按 <b>🐾 退開</b>，等牠吃完再回來。', 'Fix: when the male lion comes, press <b>🐾 Back off</b> and come back once he has eaten.'],
    charge: ['改進：公獅子來了就按 <b>🐾 退開</b>，等牠吃完再回來。', 'Fix: when the male lion comes, press <b>🐾 Back off</b> and come back once he has eaten.'],
    stallion: ['改進：開始追之前，先把同伴叫到 <b>10 隻以上</b>。', 'Fix: call your clan up to <b>10 or more</b> before you start the chase.'],
    fight: ['改進：先找 <b>👑 女王</b>，再找<b>同樣顏色項圈</b>的孩子，最小的先。', 'Fix: find <b>👑 the queen</b> first, then the young ones with <b>her collar colour</b>, youngest first.'],
    late: ['改進：照順序一隻一隻點，不用想太久。', 'Fix: tap them one by one in order, without thinking too long.'],
  };
  const WIN = {
    gnu: ['<b>抓到了！</b>你穩穩跑、讓角馬自己累垮。斑點鬣狗就是這樣靠<b>耐力</b>打獵，很多地方的鬣狗，大部分食物都是自己抓的，不是撿剩菜！', '<b>Got it!</b> You ran steadily and let the wildebeest wear itself out. That is how spotted hyenas hunt, with <b>endurance</b>, and in many places they catch most of their own food instead of scavenging!'],
    lions: ['<b>搶回來了！</b>母獅子雖然比較大，可是被一大群鬣狗圍住也只好讓開。研究發現：<b>鬣狗越多，越敢圍攻獅子</b>。', '<b>Taken back!</b> Lionesses are bigger, but surrounded by a big gang of hyenas they give way. Studies found that <b>the more hyenas there are, the more likely they are to mob lions</b>.'],
    rank: ['<b>大家都吃到了！</b>小鬣狗的地位大多排在<b>媽媽正下面</b>，最小的還排在哥哥姊姊前面。這是媽媽和家族幫忙「教」出來的。', '<b>Everyone has eaten!</b> Young hyenas usually rank <b>just below their mother</b>, and the youngest even ranks above older brothers and sisters. Mum and the family “teach” this.'],
    zebra: ['<b>斑馬也抓到了！</b>斑馬比較難抓，觀察到的獵斑馬鬣狗隊常常有 10 到 25 隻。團隊合作最重要！', '<b>You caught a zebra too!</b> Zebras are harder, and hyena teams hunting them have been seen with 10 to 25 members. Teamwork is everything!'],
    night: ['<b>你們撐過了整個晚上！</b>退開讓公獅子先吃，最後連牠留下的<b>骨頭都咬碎吃掉</b>。斑點鬣狗的咬合力超強，還能消化骨頭，所以牠們的大便常常是白色的！', '<b>Your clan made it through the night!</b> You let the male lion eat first, then <b>crunched up the bones</b> he left behind. Spotted hyenas have a super-strong bite and can even digest bone, which is why their droppings are often white!'],
  };
  // 名字：女王家族
  const CLAN_TEXT = {
    queen: { name: ['女王', 'Queen'], ico: '👑' },
    little: { name: ['女王的小女兒', "Queen's youngest"], ico: '🐾' },
    big: { name: ['女王的大女兒', "Queen's elder girl"], ico: '🐾' },
    mom2: { name: ['二號媽媽', 'Mother no. 2'], ico: '🐾' },
    kid2: { name: ['二號媽媽的孩子', "Mother 2's young"], ico: '🐾' },
    male: { name: ['外來的公鬣狗', 'Newcomer male'], ico: '🧳' },
  };
  const FAM = { a: '#ffd34d', b: '#7fc8ff', x: '#b9b9b9' };
  const CARDS = {
    run: { ico: '🏃', name: ['耐力長跑', 'Endurance runner'], text: ['斑點鬣狗衝刺最快大約時速 60 公里，可是更厲害的是耐力：常常追好幾公里，等獵物累了再抓。', 'A spotted hyena can sprint at about 60 km/h, but its real strength is stamina: it often chases for kilometres and catches the prey once it tires.'], how: ['過第 1 關', 'Clear level 1'] },
    mob: { ico: '🦁', name: ['以多勝少', 'Strength in numbers'], text: ['科學家分析了 30 年、上千次獅子和鬣狗的衝突：鬣狗越多越會圍攻獅子；有公獅子在，鬣狗就比較不敢。', 'Scientists studied about a thousand lion–hyena clashes over 30 years: the more hyenas, the more they mob lions, and with male lions around they hold back.'], how: ['過第 2 關', 'Clear level 2'] },
    queen: { ico: '👑', name: ['女王家族', "The queen's family"], text: ['斑點鬣狗由雌性當家。大約八成的小鬣狗，地位剛好排在媽媽正下面；女王家的孩子先吃。', 'Spotted hyena clans are run by females. About four in five young hyenas end up ranked just below their mother, and the queen’s offspring eat first.'], how: ['過第 3 關', 'Clear level 3'] },
    zebra: { ico: '🦓', name: ['斑馬大隊', 'Zebra squad'], text: ['獵斑馬時，鬣狗常常 10 到 25 隻一起出動，才擋得住保護家人的公斑馬。', 'When hunting zebras, hyenas often go out 10 to 25 strong, enough to hold off the stallion guarding his family.'], how: ['過第 4 關', 'Clear level 4'] },
    bones: { ico: '🦴', name: ['骨頭粉碎機', 'Bone crusher'], text: ['斑點鬣狗的牙齒和下巴能咬碎大骨頭，連骨頭一起消化；吃很多骨頭的鬣狗，大便會變成白色。', 'A spotted hyena’s teeth and jaws crack big bones, and it digests the bone too; hyenas that eat lots of bone leave white droppings.'], how: ['過第 5 關', 'Clear level 5'] },
    myth: { ico: '🎭', name: ['被冤枉的鬣狗', 'Misunderstood'], text: ['動畫常把鬣狗畫成只會撿剩菜的壞蛋。其實很多地方的斑點鬣狗，大部分食物是自己獵的；獅子搶鬣狗的獵物也很常見！', 'Cartoons often show hyenas as leftover-stealing villains. In fact, in many places spotted hyenas hunt most of their food, and lions often steal from hyenas too!'], how: ['失敗一次', 'Fail once'] },
  };
  const CARD_IDS = ['run', 'mob', 'queen', 'zebra', 'bones', 'myth'];

  // ---------- 文字：螞蟻保鑣樹 ----------
  const SEASON_TEXT = {
    calves: { ico: '🦒', name: ['雨季尾聲：長頸鹿寶寶', 'End of the rains: giraffe calves'], short: ['寶寶', 'Calves'] },
    elephants: { ico: '🐘', name: ['大象來了', 'Here come the elephants'], short: ['大象', 'Elephants'] },
    drought: { ico: '☀️', name: ['大乾季', 'The big dry'], short: ['大乾季', 'Big dry'] },
    noants: { ico: '🔬', name: ['對照實驗：沒有螞蟻', 'Control: no ants'], short: ['實驗', 'Test'] },
  };
  const TREE_READY = {
    calves: ['你是一棵<b>哨刺金合歡</b>！有些刺會<b>鼓成空心的球</b>，裡面住著<b>螞蟻</b>，你用甜甜的<b>花蜜</b>養牠們。有動物要來吃葉子時，樹枝上會出現 <b>❗</b>，<b>點那根樹枝</b>把螞蟻派過去咬牠！', 'You are a <b>whistling-thorn acacia</b>! Some of your thorns <b>swell into hollow balls</b> where <b>ants</b> live, and you feed them sweet <b>nectar</b>. When an animal comes to eat your leaves, a <b>❗</b> appears on that branch. <b>Tap the branch</b> to send ants to sting it!'],
    elephants: ['<b>大象</b>來了！大象很大，可是螞蟻會<b>爬進牠的鼻子</b>，一隊就把牠趕跑。<b>大長頸鹿</b>比較不怕螞蟻，要<b>點兩次</b>派兩隊。', 'Here come the <b>elephants</b>! They are huge, but ants <b>crawl up their trunks</b>, so one squad sends them away. <b>Adult giraffes</b> are less bothered by ants: <b>tap twice</b> to send two squads.'],
    drought: ['<b>大乾季</b>：草都枯了，大家都來吃你的葉子！三隊螞蟻要跑來跑去，撐過 45 秒。', '<b>The big dry</b>: the grass has dried up and everyone wants your leaves! Keep three ant squads on the move for 45 seconds.'],
    noants: ['<b>科學家的對照實驗</b>：如果把螞蟻請走（研究人員曾經用煙把螞蟻趕出來），同一棵樹會怎麼樣？按開始，看就好。', '<b>A scientist’s control experiment</b>: what happens to the same tree without its ants (researchers have smoked the ants out of trees)? Press start and just watch.'],
  };
  const TREE_WIN = {
    calves: ['<b>撐過去了！</b>研究發現：螞蟻比較多的樹，<b>長頸鹿寶寶</b>吃一下下就走了。', '<b>You made it!</b> Studies found that on trees with more ants, <b>giraffe calves</b> feed for only a short time.'],
    elephants: ['<b>大象被趕走了！</b>實驗發現：樹枝上有螞蟻，小象就不吃；把螞蟻拿掉，牠就吃得很開心。', '<b>The elephants left!</b> In experiments, young elephants refused branches with ants, but happily ate them once the ants were removed.'],
    drought: ['<b>你撐過了大乾季！</b>不過現在有個新麻煩：外來的<b>大頭家蟻</b>會把樹裡的螞蟻趕走……看看新的紀錄卡！', '<b>You survived the big dry!</b> But there is a new problem: invasive <b>big-headed ants</b> push out the trees’ own ants… Check your new record card!'],
    noants: ['<b>看到了嗎？</b>沒有螞蟻，大象和長頸鹿一下子就把葉子吃光、還把樹枝弄斷。所以科學家說：<b>螞蟻是這棵樹的保鑣</b>。', '<b>See that?</b> Without ants, elephants and giraffes strip the leaves in no time and even break branches. That is why scientists say <b>the ants are the tree’s bodyguards</b>.'],
  };
  const VIS_TEXT = {
    calf: { ico: '🦒', name: ['長頸鹿寶寶', 'giraffe calf'] },
    giraffe: { ico: '🦒', name: ['大長頸鹿', 'adult giraffe'] },
    elephant: { ico: '🐘', name: ['大象', 'elephant'] },
  };
  const BR_NAME = [['左下', 'low left'], ['右下', 'low right'], ['左中', 'middle left'], ['右中', 'middle right'], ['左上', 'top left'], ['右上', 'top right']];
  const TCARDS = {
    calf: { ico: '🦒', name: ['長頸鹿寶寶', 'Giraffe calf'], text: ['長頸鹿寶寶很怕螞蟻：螞蟻多的樹，牠們吃一下下就換地方。', 'Giraffe calves are very bothered by ants: on trees with lots of ants they eat only briefly.'], how: ['趕走一隻寶寶', 'Chase off a calf'] },
    giraffe: { ico: '🦒', name: ['大長頸鹿', 'Adult giraffe'], text: ['大長頸鹿比較不在乎螞蟻，研究發現螞蟻對牠們的影響比對寶寶小。', 'Adult giraffes care less about ants; studies found ants bother them less than calves.'], how: ['趕走一隻大長頸鹿', 'Chase off an adult'] },
    elephant: { ico: '🐘', name: ['大象', 'Elephant'], text: ['有螞蟻的樹枝，小象就不吃了——螞蟻會爬進鼻子裡咬！', 'Young elephants refuse branches with ants: the ants crawl up their trunks and bite!'], how: ['趕走一隻大象', 'Chase off an elephant'] },
    noants: { ico: '🔬', name: ['沒有螞蟻的樹', 'Tree without ants'], text: ['研究人員把螞蟻從樹裡趕出來，這些樹就比較容易被吃、被大象弄壞。比一比有和沒有，就是對照實驗。', 'When researchers drove the ants out, those trees were eaten and damaged by elephants more. Comparing with and without is a control experiment.'], how: ['做對照實驗', 'Run the experiment'] },
    bigant: { ico: '🐜', name: ['大頭家蟻入侵', 'Big-headed ant invasion'], text: ['2024 年的研究：外來的大頭家蟻趕走樹裡的螞蟻，大象推倒更多樹，獅子少了躲的地方，抓斑馬變難，改抓更多水牛。', 'A 2024 study: invasive big-headed ants drive out the trees’ ants, elephants knock down more trees, lions lose cover, catch fewer zebras and switch to more buffalo.'], how: ['撐過大乾季', 'Survive the big dry'] },
  };
  const TCARD_IDS = ['calf', 'giraffe', 'elephant', 'noants', 'bigant'];

  // ---------- 狀態 ----------
  let lvStars = load('kidsci-hyenaclan-levels', {}); if (typeof lvStars !== 'object' || !lvStars || Array.isArray(lvStars)) lvStars = {};
  let cards = load('kidsci-hyenaclan-cards', []).filter((k) => CARDS[k]);
  let trStars = load('kidsci-hyenaclan-tree', {}); if (typeof trStars !== 'object' || !trStars || Array.isArray(trStars)) trStars = {};
  let tcards = load('kidsci-hyenaclan-treecards', []).filter((k) => TCARDS[k]);
  const hs = { lv: 0, s: M.start(0), stage: 'ready', demo: false, auto: false, tries: 1, fails: 0, acc: 0, held: { btn: false, cv: false, key: false }, fresh: null, showCard: null, order: M.RANK_ORDER.slice(), wrong: null, wrongT: 0, endT: 0, phase: 'chase', phaseT: 0, fade: 0, stars: 0, kickT: 0, legH: 0, legP: 0, callRings: [], mobT: -1, starsNew: false };
  const tr = { si: 0, ts: M.treeStart(0), stage: 'ready', acc: 0, flash: [], fresh: null, showCard: null, endT: 0, whistleT: 3, stars: 0 };
  const unlockedLevel = () => { let k = 0; while (k < M.LEVELS.length - 1 && lvStars[k]) k++; return k; };
  const unlockedSeason = () => { let k = 0; while (k < 2 && trStars[k]) k++; return k; };
  function unlock(id) { if (cards.includes(id)) return false; cards.push(id); hs.fresh = id; save('kidsci-hyenaclan-cards', cards); return true; }
  function tunlock(id) { if (tcards.includes(id)) return false; tcards.push(id); tr.fresh = id; save('kidsci-hyenaclan-treecards', tcards); return true; }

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
  // ---------- 鬣狗的聲音 ----------
  /** 「嗚—喔！」：低低的嗚，往上滑到高高的喔。 */
  function whoopSnd() { tone('sine', 260, 380, 0.42, 0.2); tone('sine', 380, 1050, 0.5, 0.17, 0.4); tone('triangle', 520, 1400, 0.45, 0.05, 0.42); }
  /** 鬣狗興奮的「嘻嘻嘻」。 */
  function giggle() { for (let i = 0; i < 6; i++) tone('square', 980 - i * 25, 760, 0.07, 0.045, i * 0.085); }
  function roar(power = 1) { burst('lowpass', 520, 70, 1.3, 0.5 * power, 0, 1.2); tone('sawtooth', 120, 62, 1.1, 0.12 * power); tone('sine', 90, 40, 1.2, 0.3 * power, 0.05); try { if (!reduce && navigator.vibrate) navigator.vibrate([80, 40, 120]); } catch { /* 沒關係 */ } }
  function crunch(big = false) { burst('highpass', 2600, 1100, 0.09, big ? 0.5 : 0.32, 0, 0.6); burst('bandpass', 900, 280, 0.14, 0.3, 0.03, 1.4); if (big) tone('square', 160, 70, 0.12, 0.12, 0.02); }
  function thud() { burst('lowpass', 260, 60, 0.11, 0.18, 0, 0.9); }
  function sting() { burst('highpass', 4200, 3000, 0.06, 0.12, 0, 0.8); tone('square', 1900, 1500, 0.05, 0.03, 0.05); }
  function whistle() { tone('sine', 1650, 1500, 0.7, 0.035); tone('sine', 2200, 2050, 0.55, 0.015, 0.1); }
  function buzz() { tone('sawtooth', 220, 170, 0.28, 0.1); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小、換位置
  const GROUND = 96;  // 鬣狗場景的地面
  const VIEW = { hunt: { x0: -320, x1: 320, y0: -210, y1: 170 }, tree: { x0: -330, x1: 330, y0: -240, y1: 150 } };
  const view = { ...VIEW.hunt };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
    // 窄的畫布（手機）：畫面被寬度限制時，把地面往下放，讓下面的速度表不要蓋到動物的腳
    if (tab === 'hunt' && cw / w < ch / h) cam.oy = Math.min(cam.oy + (ch - h * s) / 2, ch - 84 - (GROUND + 34) * s);
    if (tab === 'tree' && cw / w < ch / h) cam.oy += Math.min(24, (ch - h * s) / 2);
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
  /** 飄出來的字：一樣的字只留一個（重新飄），不一樣的字往下錯開，不會疊在一起。 */
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    for (const el of [...box.children]) if (el.textContent === text) el.remove();
    const n = box.children.length;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y) + n * 44, 70, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  const STARS = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() * 0.5, r: rnd(0.6, 1.7), w: rnd(6.28) }));
  function sky(top, mid, low) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
  }
  function stars(alpha) {
    screen();
    for (const s of STARS) { ctx.globalAlpha = alpha * (0.45 + 0.55 * Math.abs(Math.sin(time * 1.3 + s.w))); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * cw, s.y * ch, s.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; world();
  }
  /** 螢幕上的長條（力氣、獵物、時間）。 */
  function bar(x, y, w, h, f, col, back = '#0b1626') {
    ctx.fillStyle = back; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
    if (f > 0) { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * clamp(f, 0, 1)), h, h / 2); ctx.fill(); }
  }

  // ---------- 粒子：塵土、汗水、彩帶、骨頭碎片 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'dust') { p.vy -= 10 * dt; p.vx *= 1 - dt * 1.2; p.r += dt * 12; }
      else if (p.kind === 'chip' || p.kind === 'drop') p.vy += 340 * dt;
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'leaf') { p.vy += 40 * dt; p.vx += Math.sin(time * 3 + p.rot) * 20 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'dust') { ctx.fillStyle = `rgba(${p.col || '196,170,124'},${0.28 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'chip') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = `rgba(250,244,226,${Math.min(1, a * 2)})`; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'drop') { ctx.fillStyle = `rgba(190,230,255,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'leaf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.45, 0, 0, 7); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function dust(x, y, n = 8, spread = 30) { for (let i = 0; i < n; i++) puff(x + rnd(-spread, spread), y - rnd(4), rnd(-60, 20), rnd(-30, -6), 'dust', rnd(5, 10), rnd(0.6, 1.2)); }

  // ---------- 畫動物（側面，臉朝右；(0,0) 在腳下） ----------
  function leg(x0, y0, a, len, col, w) {
    const kx = x0 + Math.sin(a) * len * 0.52, ky = y0 + Math.cos(a) * len * 0.52;
    const fx = kx + Math.sin(a * 0.4 - 0.15) * len * 0.5, fy = Math.min(0, ky + Math.cos(a * 0.4) * len * 0.5);
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
  }
  /** o：x, y, sc, face(1 右 -1 左), ph(腳步), pose(run/walk/stand/eat/lie/call/tumble), col(項圈顏色), crown, alpha, mouth */
  function drawHyena(o) {
    const sc = o.sc || 1, pose = o.pose || 'stand', ph = o.ph || 0;
    ctx.save(); ctx.translate(o.x, o.y); if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
    if (pose === 'tumble') { ctx.translate(0, -30 * sc); ctx.rotate(o.rot || 0); ctx.translate(0, 30 * sc); }
    ctx.scale(sc * (o.face || 1), sc);
    const lie = pose === 'lie', moving = pose === 'run' || pose === 'walk';
    const amp = pose === 'run' ? 0.75 : pose === 'walk' ? 0.35 : 0;
    const bob = pose === 'run' ? Math.sin(ph * 2) * 2.5 : 0;
    if (lie) ctx.translate(0, 22);
    ctx.translate(0, bob);
    const far = '#8f6c44', near = '#b48a55', body = '#c9a06a', dark = '#4d331d';
    if (!lie) {
      leg(16, -46, Math.sin(ph + 0.9) * amp, 48, far, 6.5); leg(-24, -36, Math.sin(ph + Math.PI + 0.9) * amp, 38, far, 7);
    }
    // 尾巴
    ctx.strokeStyle = body; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    const tw = moving ? Math.sin(ph * 2) * 5 : Math.sin(time * 2) * 2;
    ctx.beginPath(); ctx.moveTo(-33, -38); ctx.quadraticCurveTo(-44, -36 + tw, -45, -24 + tw); ctx.stroke();
    ctx.fillStyle = '#2c1e12'; ctx.beginPath(); ctx.ellipse(-45, -22 + tw, 3.5, 5, 0, 0, 7); ctx.fill();
    // 身體：肩膀高、屁股低
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.moveTo(-35, -40);
    ctx.bezierCurveTo(-22, -52, 2, -62, 20, -60);
    ctx.quadraticCurveTo(30, -59, 37, -55); ctx.lineTo(41, -37);
    ctx.quadraticCurveTo(28, -26, 10, -28); ctx.quadraticCurveTo(-12, -23, -29, -28); ctx.quadraticCurveTo(-39, -32, -35, -40); ctx.fill();
    // 鬃毛
    ctx.strokeStyle = dark; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(38, -55); ctx.quadraticCurveTo(22, -64, 2, -60); ctx.stroke();
    // 斑點
    ctx.fillStyle = 'rgba(70,44,22,.75)';
    for (const [x, y, r] of [[-24, -36, 3], [-14, -45, 3.4], [-3, -36, 3], [7, -49, 3.2], [15, -39, 2.8], [-30, -32, 2.3], [25, -47, 2.6], [-1, -51, 2.2], [-17, -30, 2.2], [30, -40, 2]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    // 近的腳
    if (!lie) {
      leg(22, -44, Math.sin(ph) * amp, 46, near, 7); leg(-20, -34, Math.sin(ph + Math.PI) * amp, 36, near, 7.5);
      ctx.fillStyle = 'rgba(70,44,22,.7)'; ctx.beginPath(); ctx.arc(22 + Math.sin(ph) * amp * 12, -24, 2.2, 0, 7); ctx.fill();
    } else {
      ctx.strokeStyle = near; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(30, -30); ctx.lineTo(58, -24); ctx.moveTo(-22, -28); ctx.lineTo(4, -22); ctx.stroke();
    }
    // 頭
    const hx = pose === 'eat' ? 50 : 47, hy = pose === 'eat' ? -36 + Math.sin(time * 9 + (o.x || 0)) * 2 : pose === 'call' ? -66 : -51;
    ctx.save(); ctx.translate(hx, hy); if (pose === 'call') ctx.rotate(-0.6); if (pose === 'eat') ctx.rotate(0.5);
    ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, 0, 12.5, 11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#4a3322'; ctx.beginPath(); ctx.roundRect(4, -5, 16, 11, 5); ctx.fill();
    ctx.fillStyle = '#120c08'; ctx.beginPath(); ctx.arc(19, -2, 3, 0, 7); ctx.fill();
    const mo = o.mouth || (pose === 'call' ? 0.8 : 0);
    if (mo > 0) { ctx.fillStyle = '#5a1d1d'; ctx.beginPath(); ctx.moveTo(6, 4); ctx.lineTo(20, 4 + mo * 3); ctx.lineTo(8, 9 + mo * 5); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(15, 4, 2.5, 2.5); }
    ctx.fillStyle = '#16100a'; ctx.beginPath(); ctx.arc(2, -4, 1.9, 0, 7); ctx.fill();
    ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(-7, -11, 5.5, 7, -0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#5c3e24'; ctx.beginPath(); ctx.ellipse(-7, -10, 3, 4.4, -0.3, 0, 7); ctx.fill();
    ctx.restore();
    if (o.col) { ctx.strokeStyle = o.col; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(33, -55); ctx.lineTo(38, -38); ctx.stroke(); }
    if (o.crown) { ctx.fillStyle = '#ffd34d'; ctx.strokeStyle = '#8a5b00'; ctx.lineWidth = 1.2; const cx = hx - 2, cy = hy - 20; ctx.beginPath(); ctx.moveTo(cx - 9, cy + 6); ctx.lineTo(cx - 9, cy - 3); ctx.lineTo(cx - 4, cy + 1); ctx.lineTo(cx, cy - 6); ctx.lineTo(cx + 4, cy + 1); ctx.lineTo(cx + 9, cy - 3); ctx.lineTo(cx + 9, cy + 6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  /** 角馬（藍角馬）：前面高、有鬍子和彎角，尾巴長長的。 */
  function drawGnu(o) {
    const ph = o.ph || 0, amp = o.pose === 'run' ? 0.7 : o.pose === 'walk' ? 0.3 : 0, sc = o.sc || 1;
    ctx.save(); ctx.translate(o.x, o.y); if (o.alpha !== undefined) ctx.globalAlpha = o.alpha; ctx.scale(sc * (o.face || 1), sc);
    if (o.pose === 'run') ctx.translate(0, Math.sin(ph * 2) * 2.5);
    const far = '#3c434b', near = '#59616b', body = '#66707b';
    leg(24, -54, Math.sin(ph + 0.9) * amp, 54, far, 6); leg(-28, -50, Math.sin(ph + Math.PI + 0.9) * amp, 50, far, 6.5);
    ctx.strokeStyle = '#22262b'; ctx.lineWidth = 3; const tw = Math.sin(ph * 2) * 6;
    ctx.beginPath(); ctx.moveTo(-40, -54); ctx.quadraticCurveTo(-56, -48 + tw, -58, -28 + tw); ctx.stroke();
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.moveTo(-42, -54); ctx.bezierCurveTo(-26, -64, 6, -72, 30, -70); ctx.lineTo(40, -64); ctx.lineTo(42, -46); ctx.quadraticCurveTo(26, -36, 8, -38); ctx.quadraticCurveTo(-18, -34, -36, -40); ctx.quadraticCurveTo(-46, -44, -42, -54); ctx.fill();
    ctx.strokeStyle = 'rgba(30,34,40,.5)'; ctx.lineWidth = 2; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(4 + k * 5, -66); ctx.lineTo(0 + k * 5, -44); ctx.stroke(); }
    ctx.strokeStyle = '#1f2328'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(40, -66); ctx.quadraticCurveTo(22, -76, 4, -70); ctx.stroke();
    leg(30, -52, Math.sin(ph) * amp, 52, near, 6); leg(-24, -48, Math.sin(ph + Math.PI) * amp, 48, near, 6.5);
    // 頭：長長往下
    ctx.save(); ctx.translate(44, -64); ctx.rotate(o.pose === 'graze' ? 1.1 : 0.55); ctx.scale(1.3, 1.3);
    ctx.fillStyle = '#4b535c'; ctx.beginPath(); ctx.roundRect(-6, -8, 34, 15, 7); ctx.fill();
    ctx.fillStyle = '#23272c'; ctx.beginPath(); ctx.roundRect(18, -7, 12, 13, 5); ctx.fill();
    ctx.strokeStyle = '#2a2e33'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(8, 6); ctx.quadraticCurveTo(10, 16, 4, 20); ctx.stroke();
    ctx.strokeStyle = '#d9d2c2'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(-2, -7); ctx.quadraticCurveTo(-8, -18, 2, -20); ctx.moveTo(-2, -7); ctx.quadraticCurveTo(-14, -12, -12, -22); ctx.stroke();
    ctx.fillStyle = '#101214'; ctx.beginPath(); ctx.arc(6, -2, 1.8, 0, 7); ctx.fill();
    ctx.restore();
    if (o.sweat) for (let k = 0; k < 2; k++) { ctx.fillStyle = 'rgba(190,230,255,.9)'; ctx.beginPath(); ctx.ellipse(54 + k * 9, -88 - ((time * 30 + k * 13) % 14), 2.6, 3.8, 0, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  /** 斑馬：白底黑條紋。 */
  function drawZebra(o) {
    const ph = o.ph || 0, amp = o.pose === 'run' ? 0.7 : o.pose === 'walk' ? 0.3 : o.pose === 'kick' ? 0 : 0, sc = o.sc || 1;
    ctx.save(); ctx.translate(o.x, o.y); if (o.alpha !== undefined) ctx.globalAlpha = o.alpha; ctx.scale(sc * (o.face || 1), sc);
    if (o.pose === 'run') ctx.translate(0, Math.sin(ph * 2) * 2.5);
    if (o.pose === 'kick') ctx.rotate(0.22);
    const kick = o.pose === 'kick' ? -1.6 : null;
    leg(22, -50, Math.sin(ph + 0.9) * amp, 52, '#2a2a2a', 6); leg(-26, -50, kick ?? Math.sin(ph + Math.PI + 0.9) * amp, 50, '#2a2a2a', 6.5);
    ctx.strokeStyle = '#222'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40, -54); ctx.quadraticCurveTo(-50, -46, -50, -32); ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.moveTo(-42, -54); ctx.bezierCurveTo(-26, -64, 6, -66, 30, -64); ctx.lineTo(40, -60); ctx.lineTo(42, -44); ctx.quadraticCurveTo(26, -34, 8, -36); ctx.quadraticCurveTo(-18, -32, -36, -38); ctx.quadraticCurveTo(-46, -44, -42, -54);
    ctx.fillStyle = '#f3f0e8'; ctx.fill(); ctx.clip();
    ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 3.6; for (let k = -46; k < 46; k += 8) { ctx.beginPath(); ctx.moveTo(k, -70); ctx.quadraticCurveTo(k + 5, -52, k - 2, -30); ctx.stroke(); }
    ctx.restore();
    leg(28, -48, Math.sin(ph) * amp, 50, '#3a3a3a', 6); leg(-22, -48, kick !== null ? kick + 0.3 : Math.sin(ph + Math.PI) * amp, 48, '#3a3a3a', 6.5);
    ctx.save(); ctx.translate(44, -60); ctx.rotate(o.pose === 'graze' ? 1.15 : 0.5);
    ctx.fillStyle = '#f3f0e8'; ctx.beginPath(); ctx.roundRect(-6, -8, 34, 15, 7); ctx.fill();
    ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 2.5; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-2 + k * 6, -8); ctx.lineTo(-4 + k * 6, 7); ctx.stroke(); }
    ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.roundRect(18, -7, 12, 13, 5); ctx.fill();
    ctx.fillStyle = '#f3f0e8'; ctx.beginPath(); ctx.ellipse(-4, -12, 3, 7, -0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#101214'; ctx.beginPath(); ctx.arc(6, -2, 1.8, 0, 7); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(40, -62); ctx.quadraticCurveTo(24, -70, 6, -66); ctx.stroke();
    ctx.restore();
  }
  /** 獅子：male 有大鬃毛。 */
  function drawLion(o) {
    const ph = o.ph || 0, amp = o.pose === 'run' ? 0.7 : o.pose === 'walk' ? 0.32 : 0, sc = (o.sc || 1) * (o.male ? 1.15 : 1);
    ctx.save(); ctx.translate(o.x, o.y); if (o.alpha !== undefined) ctx.globalAlpha = o.alpha; ctx.scale(sc * (o.face || 1), sc);
    if (o.pose === 'run') ctx.translate(0, Math.sin(ph * 2) * 2.5);
    const body = '#d2a55e', far = '#a57c3e', near = '#c39450';
    const lie = o.pose === 'lie';
    if (lie) ctx.translate(0, 18);
    if (!lie) { leg(24, -44, Math.sin(ph + 0.9) * amp, 44, far, 8); leg(-30, -44, Math.sin(ph + Math.PI + 0.9) * amp, 44, far, 8.5); }
    ctx.strokeStyle = body; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-44, -44); ctx.quadraticCurveTo(-62, -40, -64, -24 + Math.sin(time * 2) * 4); ctx.stroke();
    ctx.fillStyle = '#5b3a1a'; ctx.beginPath(); ctx.arc(-64, -22 + Math.sin(time * 2) * 4, 4.5, 0, 7); ctx.fill();
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.moveTo(-46, -44); ctx.bezierCurveTo(-30, -56, 10, -58, 34, -54); ctx.lineTo(44, -48); ctx.lineTo(42, -30); ctx.quadraticCurveTo(10, -24, -36, -28); ctx.quadraticCurveTo(-50, -34, -46, -44); ctx.fill();
    if (!lie) { leg(30, -40, Math.sin(ph) * amp, 40, near, 8.5); leg(-26, -40, Math.sin(ph + Math.PI) * amp, 40, near, 9); }
    else { ctx.strokeStyle = near; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(34, -30); ctx.lineTo(66, -24); ctx.stroke(); }
    const eat = o.pose === 'eat';
    ctx.save(); ctx.translate(eat ? 52 : 50, eat ? -34 + Math.sin(time * 7 + o.x) * 2 : -54); if (eat) ctx.rotate(0.55);
    if (o.male) { ctx.fillStyle = '#7a4520'; ctx.beginPath(); ctx.ellipse(-6, 2, 24, 26, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#9a5a26'; ctx.beginPath(); ctx.ellipse(-4, 0, 18, 20, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, 0, 14, 12.5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.roundRect(4, -3, 18, 12, 6); ctx.fill();
    ctx.fillStyle = '#3a2412'; ctx.beginPath(); ctx.arc(20, 0, 3, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a120a'; ctx.beginPath(); ctx.arc(4, -4, 1.9, 0, 7); ctx.fill();
    if (!o.male) { ctx.fillStyle = body; ctx.beginPath(); ctx.arc(-8, -11, 4.6, 0, 7); ctx.fill(); }
    if (o.roar) { ctx.fillStyle = '#5a1d1d'; ctx.beginPath(); ctx.moveTo(8, 6); ctx.lineTo(22, 7); ctx.lineTo(10, 16); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(18, 6, 3, 3); }
    ctx.restore();
    ctx.restore();
  }
  /** 地上的獵物：f 是還剩多少肉（1 → 0，露出越來越多肋骨）。 */
  function drawCarcass(x, y, f, kind = 'gnu') {
    ctx.save(); ctx.translate(x, y);
    const k = clamp(f, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 4, 60, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = kind === 'zebra' ? '#e6e1d6' : '#59616b';
    ctx.beginPath(); ctx.ellipse(0, -14 * (0.45 + 0.55 * k), 52 * (0.55 + 0.45 * k), 16 * (0.45 + 0.55 * k), 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8e2f2a'; if (k < 0.97) { ctx.beginPath(); ctx.ellipse(-4, -14 * (0.45 + 0.55 * k), 30 * (1 - k) + 8, 9, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#f2ead6'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    const ribs = Math.round((1 - k) * 7);
    for (let i = 0; i < ribs; i++) { const rx = -22 + i * 7; ctx.beginPath(); ctx.moveTo(rx, -4); ctx.quadraticCurveTo(rx + 4, -26, rx + 10, -10); ctx.stroke(); }
    ctx.fillStyle = kind === 'zebra' ? '#e6e1d6' : '#4b535c'; ctx.beginPath(); ctx.ellipse(-58, -8, 15, 8, 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = kind === 'zebra' ? '#1b1b1b' : '#23272c'; ctx.beginPath(); ctx.ellipse(-70, -3, 6, 6, 0, 0, 7); ctx.fill();
    if (kind !== 'zebra') { ctx.strokeStyle = '#d9d2c2'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-52, -14); ctx.quadraticCurveTo(-46, -26, -56, -30); ctx.stroke(); }
    ctx.strokeStyle = kind === 'zebra' ? '#2a2a2a' : '#3c434b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(30, -10); ctx.lineTo(54, -22); ctx.moveTo(36, -6); ctx.lineTo(60, -6); ctx.moveTo(-10, -4); ctx.lineTo(-20, 4); ctx.stroke();
    ctx.restore();
  }
  function drawBone(x, y, len, ang, hp, max) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    const crack = hp <= 0 ? 1 : 1 - hp / max;
    ctx.fillStyle = '#f6efdc'; ctx.strokeStyle = '#b9ab88'; ctx.lineWidth = 1.5;
    const part = (x0, x1) => { ctx.beginPath(); ctx.roundRect(x0, -4, x1 - x0, 8, 3); ctx.fill(); ctx.stroke(); };
    if (hp <= 0) { part(-len / 2, -4); part(6, len / 2); }
    else {
      part(-len / 2, len / 2);
      ctx.strokeStyle = '#8b7d5c'; ctx.lineWidth = 1.4;
      if (crack > 0) { ctx.beginPath(); ctx.moveTo(-2, -4); ctx.lineTo(2, 0); ctx.lineTo(-1, 4); ctx.stroke(); }
      if (crack > 0.4) { ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(-7, 1); ctx.stroke(); }
    }
    for (const d of [-1, 1]) { if (hp <= 0 && d < 0) { ctx.fillStyle = '#f6efdc'; } ctx.fillStyle = '#f6efdc'; ctx.beginPath(); ctx.arc(d * len / 2, -4, 5, 0, 7); ctx.arc(d * len / 2, 4, 5, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawVulture(x, y, flap, perched) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#2a2420';
    if (perched) {
      ctx.beginPath(); ctx.ellipse(0, -14, 12, 15, 0.2, 0, 7); ctx.fill();
      ctx.fillStyle = '#d8b7a0'; ctx.beginPath(); ctx.arc(8, -32, 5, 0, 7); ctx.fill();
      ctx.strokeStyle = '#d8b7a0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(5, -28); ctx.lineTo(7, -22); ctx.stroke();
      ctx.fillStyle = '#e8d070'; ctx.beginPath(); ctx.moveTo(12, -33); ctx.lineTo(17, -30); ctx.lineTo(12, -29); ctx.fill();
    } else {
      const f = Math.sin(flap) * 6;
      ctx.beginPath(); ctx.moveTo(-26, -4 + f); ctx.quadraticCurveTo(-10, -10, 0, 0); ctx.quadraticCurveTo(10, -10, 26, -4 + f); ctx.quadraticCurveTo(10, -2, 0, 4); ctx.quadraticCurveTo(-10, -2, -26, -4 + f); ctx.fill();
    }
    ctx.restore();
  }
  function drawJackal(x, y, ph) {
    ctx.save(); ctx.translate(x, y); ctx.scale(-0.55, 0.55);
    leg(16, -40, Math.sin(ph) * 0.3, 40, '#7d5a34', 6); leg(-20, -36, Math.sin(ph + 3) * 0.3, 36, '#7d5a34', 6);
    ctx.fillStyle = '#c98a4a'; ctx.beginPath(); ctx.ellipse(0, -44, 30, 12, -0.05, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a3029'; ctx.beginPath(); ctx.ellipse(-4, -52, 22, 6, -0.05, 0, 7); ctx.fill();
    ctx.fillStyle = '#c98a4a'; ctx.beginPath(); ctx.ellipse(34, -50, 11, 8, 0.3, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(38, -48); ctx.lineTo(54, -42); ctx.lineTo(40, -42); ctx.fill();
    ctx.beginPath(); ctx.moveTo(28, -56); ctx.lineTo(30, -70); ctx.lineTo(36, -57); ctx.fill();
    ctx.strokeStyle = '#3a3029'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-30, -44); ctx.quadraticCurveTo(-44, -40, -46, -28); ctx.stroke();
    ctx.restore();
  }

  // ---------- 莽原的背景 ----------
  const TUFTS = Array.from({ length: 34 }, (_, i) => ({ x: i * 61 % 760, y: GROUND + 6 + (i * 37 % 70), h: 8 + (i * 13 % 12) }));
  const TREES = [[-260, 0.9], [-40, 1.2], [150, 0.8], [330, 1.1], [520, 0.95]];
  function acaciaSil(x, y, s, col) {
    ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4 * s, y - 40 * s); ctx.moveTo(x - 4 * s, y - 40 * s); ctx.lineTo(x - 26 * s, y - 58 * s); ctx.moveTo(x - 4 * s, y - 40 * s); ctx.lineTo(x + 22 * s, y - 60 * s); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x - 2 * s, y - 62 * s, 54 * s, 11 * s, 0, 0, 7); ctx.fill();
  }
  function savanna(scroll = 0, night = 1) {
    sky(night ? '#0b1233' : '#3d6fae', night ? '#2a2c5e' : '#8fb8d8', night ? '#b86a4e' : '#f2d7a4');
    if (night) stars(0.85);
    // 月亮
    if (night) { const g = ctx.createRadialGradient(230, -160, 6, 230, -160, 70); g.addColorStop(0, 'rgba(255,246,214,.55)'); g.addColorStop(1, 'rgba(255,246,214,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(230, -160, 70, 0, 7); ctx.fill(); ctx.fillStyle = '#fff4d6'; ctx.beginPath(); ctx.arc(230, -160, 18, 0, 7); ctx.fill(); }
    // 遠山和金合歡剪影
    ctx.fillStyle = night ? '#2b2546' : '#8a8fa8'; ctx.beginPath(); ctx.moveTo(-2000, 30); for (let x = -400; x <= 400; x += 40) ctx.lineTo(x, 22 - 14 * Math.sin(x * 0.012 + 1) - 8 * Math.sin(x * 0.031)); ctx.lineTo(2000, 30); ctx.lineTo(2000, 60); ctx.lineTo(-2000, 60); ctx.fill();
    for (const [tx, s] of TREES) { const x = (((tx - scroll * 0.15) % 900) + 900) % 900 - 450; acaciaSil(x, 34, s, night ? '#1d1a30' : '#5d6a4a'); }
    // 草地
    const g = ctx.createLinearGradient(0, 30, 0, 200); g.addColorStop(0, night ? '#6e5634' : '#c9a85e'); g.addColorStop(1, night ? '#3b2d1a' : '#8a6a36');
    ctx.fillStyle = g; ctx.fillRect(-2000, 30, 4000, 600);
    ctx.strokeStyle = night ? 'rgba(220,190,130,.35)' : 'rgba(255,236,180,.5)'; ctx.lineWidth = 2;
    for (const t of TUFTS) { const x = (((t.x - scroll) % 760) + 760) % 760 - 380; ctx.beginPath(); ctx.moveTo(x - 4, t.y); ctx.lineTo(x - 7, t.y - t.h); ctx.moveTo(x, t.y); ctx.lineTo(x, t.y - t.h * 1.2); ctx.moveTo(x + 4, t.y); ctx.lineTo(x + 8, t.y - t.h); ctx.stroke(); }
  }

  // ---------- 玩法一：鬣狗家族 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(hs.lv);
  const HX = -215;                      // 追獵時，你這隻鬣狗在畫面上的位置
  const preyScreenX = (s) => HX + 78 + clamp(M.gap(s) / lvNow().lost, 0, 1.08) * 400;
  const CARC = { x: 40, y: GROUND + 10 };
  const preyName = () => (lvNow().prey === 'zebra' ? T('斑馬', 'zebra') : T('角馬', 'wildebeest'));
  function slot(i) { const row = Math.floor(i / 5), c = i % 5; return { x: -70 - c * 44 - row * 22, y: GROUND - 6 + row * 26 + (c % 2) * 7 }; }
  function resetHunt() {
    Object.assign(hs, { s: M.start(hs.lv), stage: 'ready', demo: false, auto: false, acc: 0, endT: 0, fade: 0, kickT: 0, mobT: -1, wrong: null, wrongT: 0, stars: 0, starsNew: false });
    hs.held = { btn: false, cv: false, key: false }; hs.callRings = []; hs.phase = hs.s.phase; hs.phaseT = 0;
    hs.order = shuffle(M.RANK_ORDER.slice());
    parts.length = 0; stopRoar();
  }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } if (a[0] === M.RANK_ORDER[0]) [a[0], a[3]] = [a[3], a[0]]; return a; }
  function selectLevel(i) {
    if (i > unlockedLevel() || hs.stage === 'play' || !M.LEVELS[i]) return;
    ac(); hs.lv = i; hs.tries = 1; hs.showCard = null; resetHunt(); pop(560, 0.1); renderPanel();
  }
  function startHunt(demo = false) {
    if (hs.stage === 'play') return;
    ac(); if (hs.stage !== 'ready') resetHunt();
    hs.demo = !!demo; hs.stage = 'play'; hs.showCard = null; hs.fresh = null;
    tone('sine', 300, 700, 0.35, 0.1); if (hs.s.phase === 'chase') { thud(); dust(HX, GROUND, 10); }
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (hs.stage === 'play') return; hs.tries++; resetHunt(); startHunt(); }
  function demo() { if (hs.stage === 'play') return; resetHunt(); startHunt(true); }
  const playing = () => hs.stage === 'play';
  // 動作（玩家和示範共用）：都要經過這裡，才有聲音和畫面
  function doCall() {
    if (!playing() || !M.call(hs.s)) return;
    whoopSnd(); hs.callRings.push(0);
    sync();
  }
  function doGo() { if (!playing() || !M.go(hs.s)) return; thud(); dust(HX, GROUND, 14); giggle(); sync(); }
  function doMob() {
    if (!playing()) return;
    const was = hs.s.phase, food = hs.s.food;
    const r = M.mob(hs.s); if (!r) return;
    if (r === 'ok') { hs.s.foodEnd = food; hs.mobT = 0; giggle(); setTimeout(giggle, 300); burst('lowpass', 800, 120, 0.6, 0.4); dust(CARC.x, GROUND + 10, 24, 80); floatText(T('搶回來了！', 'Got it back!'), CARC.x, -40); }
    else if (was === 'male' || r === 'few') { roar(1); if (!reduce) shake = 0.5; }
    sync();
  }
  function doRetreat() { if (!playing() || !M.retreat(hs.s)) return; pop(420, 0.1); sync(); }
  function doBite() {
    if (!playing()) return;
    const r = M.bite(hs.s);
    if (!r) return;
    if (r === 'far') { tone('square', 500, 300, 0.08, 0.06); floatText(T('還太遠！', 'Too far!'), preyScreenX(hs.s) - 40, -70); }
    else if (r === 'kick') { hs.kickT = 1.4; thud(); boom(0.3); dust(preyScreenX(hs.s) - 40, GROUND, 10); floatText(T('被踢開了！', 'Kicked away!'), HX + 60, -60); }
    else if (r === 'catch') { hs.catchX = preyScreenX(hs.s); crunch(true); giggle(); dust(hs.catchX, GROUND, 20, 50); floatText(T('咬住了！', 'Got it!'), hs.catchX, -60); }
    else if (r === 'crack' || r === 'crunch') { crunch(r === 'crack'); for (let i = 0; i < (r === 'crack' ? 14 : 5); i++) puff(CARC.x + rnd(-20, 20), GROUND - 4, rnd(-120, 120), rnd(-200, -60), 'chip', rnd(1.5, 3.5), rnd(0.6, 1)); if (!reduce) shake = r === 'crack' ? 0.2 : 0.08; if (r === 'crack') floatText(T('喀啦！', 'Crack!'), CARC.x, -30); }
    else if (r === 'stallion') { boom(0.5); if (!reduce) shake = 0.5; }
    sync();
  }
  function doPick(id) {
    if (!playing()) return;
    const r = M.pick(hs.s, id);
    if (r === 'ok') { pop(700, 0.1); giggle(); }
    else if (r === 'fight') { hs.wrong = id; hs.wrongT = 1.2; buzz(); burst('bandpass', 700, 300, 0.4, 0.25); dust(slotRank(hs.order.indexOf(id)).x, GROUND + 20, 10, 30); floatText(T('💢 吵架了！', '💢 Squabble!'), slotRank(hs.order.indexOf(id)).x, -30); }
    sync();
  }
  /** 模型的階段或結果變了：換面板、放效果。 */
  function sync() {
    const s = hs.s;
    if (s.result) { finish(s.result); return; }
    if (s.phase !== hs.phase) {
      const was = hs.phase; hs.phase = s.phase; hs.phaseT = 0;
      if (!(was === 'mob' && s.phase === 'male')) hs.fade = 1;
      if (s.phase === 'mob') { roar(0.6); }
      if (s.phase === 'male') { setTimeout(() => roar(1), 250); }
      if (s.phase === 'bones') { pop(640, 0.1); }
      if (was === 'call') { thud(); }
      renderPanel();
    }
  }
  function finish(r) {
    if (hs.stage !== 'play') return;
    hs.endT = 0; stopRoar(); hs.held = { btn: false, cv: false, key: false };
    hs.fresh = null; hs.starsNew = false;
    if (r === 'ok') {
      hs.stage = 'win';
      hs.stars = M.stars(hs.s);
      confetti(hs.lv === 2 ? 0 : CARC.x, -40); ding(); setTimeout(ding, 260); giggle();
      if (!hs.demo) {
        if ((lvStars[hs.lv] || 0) < hs.stars) { lvStars[hs.lv] = hs.stars; hs.starsNew = true; save('kidsci-hyenaclan-levels', lvStars); }
        unlock(['run', 'mob', 'queen', 'zebra', 'bones'][hs.lv]);
      }
    } else {
      hs.stage = 'fail'; hs.fails++;
      if (r === 'tired') { for (let i = 0; i < 8; i++) puff(HX + 50, -20, rnd(-40, 40), rnd(-80, -20), 'drop', rnd(2, 3.5), rnd(0.6, 1)); tone('sine', 400, 160, 0.7, 0.12); }
      else if (r === 'lost') tone('sine', 520, 220, 0.6, 0.1);
      else if (r === 'eaten' || r === 'late') { roar(0.7); }
      else if (r === 'charge') { roar(1); if (!reduce) shake = 0.6; }
      else if (r === 'fight') { buzz(); burst('bandpass', 900, 300, 0.8, 0.3); dust(0, GROUND + 10, 30, 90); }
      if (!hs.demo) unlock('myth');
    }
    renderPanel();
  }
  const isHeld = () => hs.held.btn || hs.held.cv || hs.held.key;
  function stepHunt(dt) {
    stepParts(dt);
    hs.fade = Math.max(0, hs.fade - dt * 2.5); hs.phaseT += dt; hs.kickT = Math.max(0, hs.kickT - dt); hs.wrongT = Math.max(0, hs.wrongT - dt);
    hs.callRings = hs.callRings.map((r) => r + dt).filter((r) => r < 1.6);
    if (hs.mobT >= 0) hs.mobT += dt;
    const s = hs.s;
    if (hs.stage === 'play') {
      let inp = { run: isHeld() };
      if (hs.demo || hs.auto) {
        inp = M.autopilot(s);
        if (inp.call) doCall(); if (inp.go) doGo(); if (inp.mob) doMob(); if (inp.retreat) doRetreat(); if (inp.pick) doPick(inp.pick); if (inp.bite) doBite();
        if (hs.stage !== 'play') { updateHunt(); return; }
      }
      hs.input = inp;
      hs.acc += dt;
      while (hs.acc >= DT && hs.stage === 'play') {
        hs.acc -= DT;
        M.step(s, inp, DT);
        if (s.result || s.phase !== hs.phase) { sync(); break; }
      }
      if (s.phase === 'chase') {
        hs.legH += s.v * dt * 0.75; hs.legP += s.pv * dt * 0.7;
        if (s.v > 3 && Math.random() < dt * s.v * 0.6) puff(HX - 30 + rnd(-10, 10), GROUND - 2, rnd(-80, -30), rnd(-30, -8), 'dust', rnd(4, 8), rnd(0.4, 0.8));
        if (Math.random() < dt * s.pv * 0.5) puff(preyScreenX(s) - 40, GROUND - 2, rnd(-80, -30), rnd(-30, -8), 'dust', rnd(4, 8), rnd(0.4, 0.8));
        if (s.v > M.RUN.HI) setRoar(0.12, 300); else setRoar(0, 200, 0.25);
      } else { hs.legH += dt * 6; stopRoar(); }
    } else if (hs.stage === 'win' || hs.stage === 'fail') {
      hs.endT += dt;
      hs.legH += dt * 6; hs.legP += dt * (s.result === 'lost' || s.result === 'tired' ? 12 : 4);
    } else { hs.legH += dt * 2; }
    updateHunt();
  }
  // 誰先吃：六個位置，和吃飯的位置
  const RANK_SLOTS = [[-262, GROUND + 56], [-160, GROUND + 56], [-58, GROUND + 56], [58, GROUND + 56], [160, GROUND + 56], [262, GROUND + 56]];
  const EAT_SLOTS = [[-74, GROUND - 16], [76, GROUND - 16], [-112, GROUND - 2], [114, GROUND - 2], [-150, GROUND - 20], [152, GROUND - 20]];
  const slotRank = (k) => ({ x: RANK_SLOTS[k][0], y: RANK_SLOTS[k][1] });
  function hyenaOfRank(id, x, y, face, pose, ph, extra = {}) {
    const c = M.CLAN.find((m) => m.id === id);
    drawHyena({ x, y, sc: (c.kid ? (id === 'little' ? 0.6 : 0.74) : id === 'queen' ? 0.98 : 0.86) * (pose === 'eat' ? 0.92 : 1), face, pose, ph, col: FAM[c.fam], crown: id === 'queen', ...extra });
  }
  function drawHunt() {
    const s = hs.s, lv = lvNow(), ph = hs.phase, st = hs.stage;
    const scroll = ph === 'chase' ? s.x * 14 : 0;
    savanna(scroll, 1);
    if (ph === 'chase') drawChase(); else if (ph === 'call') drawCallScene(); else if (ph === 'rank') drawRank(); else drawKill();
    drawParts();
    // 叫聲的圈圈
    for (const r of hs.callRings) { const a = 1 - r / 1.6; ctx.strokeStyle = `rgba(255,236,170,${0.8 * a})`; ctx.lineWidth = 3; const cx = ph === 'call' ? slot(0).x + 50 : slot(0).x + 50, cy = GROUND - 75; for (let k = 0; k < 3; k++) { const rr = 16 + (r * 160 + k * 26); ctx.beginPath(); ctx.arc(cx, cy, rr, -1.2, 0.2); ctx.stroke(); } }
    // 標題
    label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${hs.lv + 1} 關：`, `Level ${hs.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, 0, wy(18), { size: narrow ? 13.5 : 15 });
    label(hs.demo ? T('👀 隊長示範', '👀 Captain’s demo') : T(`第 ${hs.tries} 次`, `Try ${hs.tries}`), 0, wy(38), { size: 12.5, color: '#ffd9a8' });
    if (st === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「▶ 出發！」', 'Press “▶ Go!”'), 0, -70, { size: narrow ? 15 : 19, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (hs.fade > 0) { screen(); ctx.fillStyle = `rgba(5,8,20,${hs.fade * 0.9})`; ctx.fillRect(0, 0, cw, ch); world(); }
  }
  function drawChase() {
    const s = hs.s, lv = lvNow(), st = hs.stage, res = s.result;
    const lostX = HX + 78 + 400;
    // 跟丟線
    ctx.setLineDash([8, 8]); ctx.strokeStyle = 'rgba(255,140,110,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lostX + 40, -60); ctx.lineTo(lostX + 40, GROUND + 30); ctx.stroke(); ctx.setLineDash([]);
    label(T('👀 看不見了', '👀 Out of sight'), lostX + 40, -72, { size: 12, color: '#ffb7a2' });
    // 獵物
    let px = preyScreenX(s);
    if (st === 'fail' && (res === 'lost' || res === 'tired' || res === 'stallion')) px += hs.endT * (res === 'stallion' ? 0 : 160);
    if (st === 'win') px = hs.catchX ?? px;
    const tiredP = s.pp <= M.TIRED_P;
    const kicking = hs.kickT > 0.9 || (st === 'fail' && res === 'stallion' && hs.endT < 1.2);
    const carcass = st === 'win' || (s.phase !== 'chase');
    if (lv.prey === 'zebra') {
      // 斑馬爸爸跑在旁邊
      if (!(st === 'win')) drawZebra({ x: px + 70 + (st === 'fail' && res === 'stallion' ? -60 : 0), y: GROUND - 18, sc: 1.05, ph: hs.legP + 1.3, pose: st === 'fail' && res === 'stallion' ? 'kick' : 'run', face: st === 'fail' && res === 'stallion' ? -1 : 1 });
      if (carcass) drawCarcass(px, GROUND + 8, 1, 'zebra'); else drawZebra({ x: px, y: GROUND, ph: hs.legP, pose: 'run', face: 1, alpha: px > lostX + 60 ? 0.4 : 1, kick: kicking });
    } else if (carcass) drawCarcass(px, GROUND + 8, 1);
    else drawGnu({ x: px, y: GROUND, ph: hs.legP, pose: kicking ? 'stand' : 'run', face: 1, sweat: tiredP, alpha: px > lostX + 60 ? 0.4 : 1 });
    // 同伴（跟在後面）
    const mates = Math.min(lv.prey === 'zebra' ? 8 : 2, Math.max(0, s.clan - 1));
    for (let k = mates; k >= 1; k--) drawHyena({ x: HX - 36 * k - (k % 2) * 10 - (st === 'fail' && res === 'tired' ? hs.endT * 20 : 0), y: GROUND - 18 + (k % 2) * 16, sc: 0.78, ph: hs.legH + k * 1.7, pose: st === 'play' ? 'run' : 'stand', face: 1, alpha: 0.85 });
    if (lv.prey === 'zebra' && s.clan > 9) label(`🐾 ×${s.clan}`, HX - 150, GROUND + 52, { size: 13, color: '#ffe3a8' });
    // 你
    let pose = 'run', hx = HX, rot = 0;
    if (st === 'ready') pose = 'stand';
    if (st === 'fail' && res === 'tired') pose = 'lie';
    if (st === 'fail' && res === 'lost') pose = 'stand';
    if (st === 'fail' && res === 'stallion') { pose = 'tumble'; rot = -Math.min(2.4, hs.endT * 5); hx = HX + 40 - hs.endT * 120; }
    if (hs.kickT > 0) { pose = 'tumble'; rot = -Math.sin((1.4 - hs.kickT) / 1.4 * Math.PI) * 0.8; }
    if (st === 'win') { pose = 'eat'; hx = px - 72; }
    if (s.phase !== 'chase' && st === 'play') { pose = 'eat'; hx = px - 72; }
    drawHyena({ x: hx, y: GROUND, ph: hs.legH, pose, face: 1, rot, mouth: hs.stage === 'play' && M.gap(s) < 8 ? 0.6 : 0 });
    if (st === 'fail' && res === 'tired') for (let k = 0; k < 2; k++) { ctx.fillStyle = 'rgba(190,230,255,.9)'; ctx.beginPath(); ctx.ellipse(hx + 52 + k * 10, GROUND - 62 - ((time * 24 + k * 11) % 16), 2.6, 3.8, 0, 0, 7); ctx.fill(); }
    // 距離
    if (st === 'play') {
      const g = Math.round(M.gap(s)), near = M.gap(s) <= M.BITE_GAP;
      const midX = (HX + 50 + px - 50) / 2;
      ctx.strokeStyle = near ? '#6dff9c' : 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(HX + 66, -22); ctx.lineTo(Math.max(HX + 70, px - 50), -22); ctx.stroke();
      label(T(`↔ ${g} 公尺`, `↔ ${g} m`), midX, narrow ? -8 : -36, { size: 13, color: near ? '#7dffa6' : '#ffffff' });
      if (tiredP) label(T('💦 累了！', '💦 Tired!'), px, -104, { size: 14, color: '#bfe8ff' });
    }
    chaseHud();
  }
  function chaseHud() {
    const s = hs.s, lv = lvNow();
    screen();
    // 左上：兩條力氣
    // 窄畫面：兩條並排；寬畫面：上下兩條
    const x0 = 8, y0 = narrow ? 48 : 50, w = narrow ? cw - 16 : 172, bw2 = narrow ? (w - 27) / 2 : w - 18;
    const p1 = [x0 + 9, y0 + 13, y0 + 22], p2 = narrow ? [x0 + 18 + bw2, y0 + 13, y0 + 22] : [x0 + 9, y0 + 46, y0 + 55];
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, narrow ? 40 : 72, 12); ctx.fill();
    ctx.font = `700 ${narrow ? 11.5 : 12.5}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffe3a8'; ctx.fillText(T('🐾 你的力氣', '🐾 Your stamina'), p1[0], p1[1]);
    bar(p1[0], p1[2], bw2, 10, s.stam, s.stam < 0.25 ? '#ff6b5a' : '#ffc34d');
    ctx.fillStyle = '#cfe3f1'; ctx.fillText(lv.prey === 'zebra' ? T('🦓 斑馬的力氣', '🦓 Zebra’s strength') : T('🐃 角馬的力氣', '🐃 Gnu’s strength'), p2[0], p2[1]);
    bar(p2[0], p2[2], bw2, 10, s.pp, s.pp <= M.TIRED_P ? '#7fd6ff' : '#9aa6b4');
    const tx = p2[0] + bw2 * M.TIRED_P; ctx.fillStyle = '#7fd6ff'; ctx.fillRect(tx - 1, p2[2] - 3, 2, 16);
    // 下面：速度表
    const bx = 14, bw = cw - 28, by = ch - 46, bh = 14, f = (v) => bx + bw * v / M.RUN.VMAX;
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(bx - 6, by - 26, bw + 12, 50, 12); ctx.fill();
    ctx.fillStyle = '#2a3d55'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 7); ctx.fill();
    ctx.fillStyle = '#2fb866'; ctx.fillRect(f(M.RUN.LO), by, f(M.RUN.HI) - f(M.RUN.LO), bh);
    ctx.fillStyle = '#d9483b'; ctx.beginPath(); ctx.roundRect(f(M.RUN.HI), by, f(M.RUN.VMAX) - f(M.RUN.HI), bh, [0, 7, 7, 0]); ctx.fill();
    ctx.font = `800 ${narrow ? 10 : 11}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#eafff1';
    ctx.fillText(T('耐力區', 'Endurance'), (f(M.RUN.LO) + f(M.RUN.HI)) / 2, by + bh / 2 + 0.5);
    ctx.fillStyle = '#ffe9e4'; ctx.fillText(T('衝刺', 'Sprint'), (f(M.RUN.HI) + f(M.RUN.VMAX)) / 2, by + bh / 2 + 0.5);
    ctx.fillStyle = '#c6d3e0'; ctx.fillText(T('太慢', 'Too slow'), (bx + f(M.RUN.LO)) / 2, by + bh / 2 + 0.5);
    const nx = f(s.v), inG = s.v >= M.RUN.LO && s.v <= M.RUN.HI;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(nx, by - 2); ctx.lineTo(nx - 7, by - 12); ctx.lineTo(nx + 7, by - 12); ctx.fill();
    ctx.font = `800 ${narrow ? 12.5 : 14}px ${FONT}`; ctx.textAlign = 'left'; ctx.fillStyle = inG ? '#7dffa6' : s.v > M.RUN.HI ? '#ff9d8f' : '#ffffff';
    ctx.fillText(T(`🏃 時速 ${Math.round(s.v * M.KMH)} 公里`, `🏃 ${Math.round(s.v * M.KMH)} km/h`), bx, by - 15);
    ctx.textAlign = 'right'; ctx.fillStyle = '#cfe3f1';
    ctx.fillText(lv.prey === 'zebra' ? T(`🦓 時速 ${Math.round(s.pv * M.KMH)}`, `🦓 ${Math.round(s.pv * M.KMH)} km/h`) : T(`🐃 時速 ${Math.round(s.pv * M.KMH)}`, `🐃 ${Math.round(s.pv * M.KMH)} km/h`), bx + bw, by - 15);
    world();
  }
  function drawCallScene() {
    const s = hs.s, lv = lvNow();
    // 右邊的斑馬家族在吃草
    drawZebra({ x: 150, y: GROUND - 14, sc: 1.08, pose: 'graze', face: -1, ph: 0 });
    drawZebra({ x: 225, y: GROUND + 6, sc: 0.95, pose: 'graze', face: -1 });
    drawZebra({ x: 275, y: GROUND + 26, sc: 0.62, pose: 'stand', face: -1 });
    label(T('斑馬爸爸', 'Stallion'), 150, GROUND - 100, { size: 12, color: '#fff3d6' });
    drawClan(s, 0);
    // 時間條
    const left = 1 - s.pt / lv.callT;
    screen(); const w = Math.min(260, cw - 40), x = (cw - w) / 2, y = sy(wy(56)); bar(x, y, w, 10, left, left < 0.3 ? '#ff6b5a' : '#ffc34d'); world();
    label(T('⏳ 斑馬群快走遠了', '⏳ The herd is moving off'), 0, wy(76), { size: 12, color: '#ffe3a8' });
    countLabel(s.clan, M.ZEBRA_NEED, '🦓');
  }
  function countLabel(have, need, who, lions) {
    const ok = have >= need;
    // 手機：放在標題和時間條下面，不要跟關卡名稱疊在一起
    const x = narrow ? wx(72) : -170, y1 = narrow ? wy(104) : -150, y2 = narrow ? wy(126) : -122;
    label(lions ? `🐾 ${have} ： 🦁 ${lions}` : `🐾 ${have} / ${need}`, x, y1, { size: narrow ? 20 : 24, color: ok ? '#7dffa6' : '#ffffff', weight: 900 });
    label(ok ? T('✔ 夠多了！', '✔ Enough!') : T(`要 ${need} 隻`, `Need ${need}`), x, y2, { size: 13, color: ok ? '#7dffa6' : '#ffd9a8' });
  }
  /** 畫鬣狗家族：已經到的站在位置上，叫來的同伴從左邊跑過來。 */
  function drawClan(s, back) {
    const n = s.clan;
    for (let i = n - 1; i >= 0; i--) {
      const p = slot(i); const calling = i === 0 && s.calling > 0;
      drawHyena({ x: p.x - back, y: p.y, sc: i === 0 ? 1 : 0.86, face: 1, pose: calling ? 'call' : back > 0 ? 'walk' : 'stand', ph: hs.legH + i, col: i === 0 ? FAM.a : null });
    }
    s.pending.forEach((at, k) => { const r = at - s.t, p = slot(n + k); drawHyena({ x: p.x - back - r * 120, y: p.y, sc: 0.86, face: 1, pose: 'run', ph: hs.legH * 1.8 + k }); });
  }
  function drawKill() {
    const s = hs.s, lv = lvNow(), st = hs.stage, res = s.result, ph = s.phase;
    const mobbed = hs.mobT >= 0;
    // 禿鷹在天上繞
    for (let k = 0; k < 2; k++) drawVulture(CARC.x + Math.cos(time * 0.6 + k * 3) * 120, -120 + Math.sin(time * 0.6 + k * 3) * 26, time * 5 + k, false);
    // 獵物（或骨頭）
    if (ph === 'bones' || (st === 'win' && lv.id === 'night')) {
      const B = s.bones, max = lv.bones;
      B.forEach((hp, k) => drawBone(CARC.x - 36 + k * 36, GROUND + 6 + (k % 2) * 8, 34 + k * 6, -0.3 + k * 0.35, hp, max[k]));
      drawVulture(CARC.x + 150, GROUND, 0, true);
      drawJackal(CARC.x + 110 + Math.sin(time) * 6, GROUND + 26, time * 3);
      if (ph === 'bones') label(T('咬不動…', 'Too hard…'), CARC.x + 150, GROUND - 52, { size: 11.5, color: '#d8e6f2' });
    } else drawCarcass(CARC.x, GROUND + 10, st === 'fail' && res === 'eaten' ? 0 : s.food);
    // 獅子
    const lions = s.lions || lv.lions || 0;
    for (let k = 0; k < lions; k++) {
      let x = CARC.x + 72 + k * 58, y = GROUND + (k % 2) * 18 - 6, pose = 'eat', face = -1;
      if (ph === 'mob' && hs.phaseT < 1.2 && st !== 'ready') { x += (1.2 - hs.phaseT) * 220; pose = 'walk'; }
      if (mobbed) { x += hs.mobT * 300; pose = 'run'; face = 1; }
      if (st === 'fail' && res === 'few') { pose = hs.endT < 0.8 ? 'stand' : 'eat'; }
      if (st === 'fail' && res === 'eaten') pose = 'lie';
      if (x < 420) drawLion({ x, y, face, pose, ph: time * 9 + k, roar: st === 'fail' && res === 'few' && hs.endT < 1 });
    }
    // 公獅子
    if (ph === 'male' || ph === 'bones' || (lv.id === 'night' && (st === 'win' || res === 'male' || res === 'charge'))) {
      let mx = CARC.x + 90, pose = 'eat', face = -1, roarNow = false;
      if (ph === 'male' && !s.retreat) { mx = mix(380, CARC.x + 120, clamp(s.maleT / M.MALE_T, 0, 1)); pose = 'walk'; roarNow = Math.sin(time * 3) > 0.6; }
      if (ph === 'male' && s.retreat) { mx = CARC.x + 70; pose = 'eat'; if (s.waitT > M.MALE_EAT_T - 0.8) { pose = 'walk'; face = 1; mx += (s.waitT - (M.MALE_EAT_T - 0.8)) * 260; } }
      if (ph === 'bones' || st === 'win') { mx = 999; }
      if (st === 'fail' && (res === 'male' || res === 'charge')) { mx = mix(CARC.x + 60, -60, clamp(hs.endT * 1.5, 0, 1)); pose = 'run'; roarNow = hs.endT < 1; }
      if (mx < 420) drawLion({ x: mx, y: GROUND + 4, face, pose, male: true, ph: time * 8, roar: roarNow });
      if (ph === 'male' && !s.retreat && st === 'play') { label(T('⚠️ 公獅子！', '⚠️ Male lion!'), mx, GROUND - 110, { size: 15, color: '#ffb7a2' }); screen(); const w = 90; bar(clamp(sx(mx) - w / 2, 6, cw - w - 6), sy(GROUND - 96), w, 8, 1 - s.maleT / M.MALE_T, '#ff6b5a'); world(); }
    }
    // 鬣狗
    let back = 0;
    if (ph === 'male' && s.retreat) back = Math.min(90, s.waitT * 140);
    if (st === 'fail' && (res === 'few' || res === 'male' || res === 'charge')) back = hs.endT * 260;
    if (mobbed && ph === 'mob') back = -Math.min(1, hs.mobT * 2) * 60;
    if (ph === 'bones' || (st === 'win' && lv.id === 'night')) {
      drawHyena({ x: CARC.x - 80, y: GROUND + 8, face: 1, pose: 'eat', ph: hs.legH, col: FAM.a, mouth: Math.sin(time * 14) > 0 ? 0.7 : 0 });
      for (let i = 1; i < Math.min(9, s.clan); i++) { const p = slot(i - 1); drawHyena({ x: p.x - 60, y: p.y + 10, sc: 0.84, face: 1, pose: 'stand', ph: i }); }
      if (ph === 'bones') label(T(`🦴 ${s.bones.filter((b) => b <= 0).length} / ${s.bones.length}`, `🦴 ${s.bones.filter((b) => b <= 0).length} / ${s.bones.length}`), -170, -150, { size: narrow ? 20 : 24, weight: 900 });
    } else if (mobbed && ph !== 'mob') {
      for (let i = 0; i < Math.min(12, s.clan); i++) { const p = slot(i); drawHyena({ x: p.x + 60 - back, y: p.y, sc: i ? 0.86 : 1, face: 1, pose: back > 0 && back < 90 ? 'walk' : 'stand', ph: hs.legH + i, col: i ? null : FAM.a }); }
    } else drawClan(s, back);
    if (st === 'win' && lv.id === 'lions') { /* 鬣狗圍著吃 */ }
    // 上面：人數比和獵物還剩多少
    if (ph === 'mob' && !mobbed) {
      countLabel(s.clan, M.mobNeed(s), '🦁', s.lions);
      // 手機：放在右邊，跟左邊的人數比同一排
      const fx = narrow ? wx(cw - 78) : CARC.x + 20, fy = narrow ? wy(104) : GROUND - 92;
      label(narrow ? T(`🍖 還剩 ${Math.round(s.food * 100)}%`, `🍖 ${Math.round(s.food * 100)}% left`) : T(`🍖 獵物還剩 ${Math.round(s.food * 100)}%`, `🍖 ${Math.round(s.food * 100)}% of the kill left`), fx, fy, { size: 13, color: s.food < 0.3 ? '#ff9d8f' : '#ffe3a8' });
      screen(); bar(sx(fx) - 50, sy(fy) + 12, 100, 8, s.food, s.food < 0.3 ? '#ff6b5a' : '#ffc34d'); world();
    }
  }
  function drawRank() {
    const s = hs.s, st = hs.stage;
    drawCarcass(0, GROUND - 8, 1 - s.eaten.length / 7);
    // 吃飯中的
    s.eaten.forEach((id, k) => { const [x, y] = EAT_SLOTS[k]; hyenaOfRank(id, x, y, x < 0 ? 1 : -1, 'eat', k); });
    // 還在等的
    hs.order.forEach((id, k) => {
      if (s.eaten.includes(id)) return;
      const [x, y] = RANK_SLOTS[k], face = x < 0 ? 1 : -1, wrong = hs.wrong === id && hs.wrongT > 0;
      const shakeX = wrong ? Math.sin(time * 60) * 4 : 0;
      hyenaOfRank(id, x + shakeX, y, face, wrong ? 'call' : 'stand', k, { mouth: wrong ? 1 : 0 });
      if (narrow) label(`${k + 1}`, x, y + 16, { size: 17, weight: 900, color: FAM[M.CLAN.find((m) => m.id === id).fam] });
      else label(`${k + 1}. ${L(CLAN_TEXT[id].name)}`, x, y + 14, { size: 12, color: id === 'male' ? '#d6d6d6' : '#fff3d6' });
      if (wrong) label('💢', x + 20 * face, y - 80, { size: 24 });
    });
    if (st === 'fail' && s.result === 'fight') label('💢💢💢', 0, GROUND - 70, { size: 30 });
    // 圖例
    screen();
    const fams = [['a', T('女王家', 'Queen’s family')], ['b', T('二號家', 'Family 2')], ['x', T('外來的', 'Newcomer')]];
    if (narrow) {
      const ly = 94, w = Math.min(cw - 16, 300), lx = (cw - w) / 2, cell = w / 3;
      ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(lx, ly, w, 24, 10); ctx.fill();
      ctx.font = `700 11px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      fams.forEach(([f, t], k) => { const x = lx + cell * k + 12; ctx.fillStyle = FAM[f]; ctx.beginPath(); ctx.arc(x, ly + 12, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#e8eef5'; ctx.fillText(t, x + 9, ly + 12, cell - 24); });
    } else {
      const lx = 10, ly = 50, w = 136;
      ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(lx, ly, w, 68, 12); ctx.fill();
      ctx.font = `700 12px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      fams.forEach(([f, t], k) => { ctx.fillStyle = FAM[f]; ctx.beginPath(); ctx.arc(lx + 14, ly + 14 + k * 20, 6, 0, 7); ctx.fill(); ctx.fillStyle = '#e8eef5'; ctx.fillText(t, lx + 26, ly + 14 + k * 20); });
    }
    // 時間條
    const left = 1 - s.pt / M.RANK_T, bw = Math.min(220, cw - 40);
    if (st !== 'ready') { bar((cw - bw) / 2, sy(wy(56)), bw, 10, left, left < 0.3 ? '#ff6b5a' : '#ffc34d'); }
    world();
    if (st !== 'ready') label(T(`🦁 獅子快聞到了　${s.next} / 6 吃到了`, `🦁 Lions will smell it soon · ${s.next}/6 fed`), 0, wy(76), { size: 12, color: '#ffe3a8' });
    // 獅子剪影（太慢時）
    if (st === 'fail' && s.result === 'late') drawLion({ x: mix(420, 200, clamp(hs.endT, 0, 1)), y: GROUND - 4, face: -1, pose: 'walk', ph: time * 8, roar: true });
  }

  // ---------- 玩法二：螞蟻保鑣樹 ----------
  const TG = 110;  // 樹的地面
  const BR_END = [[-150, 34], [150, 34], [-178, -48], [178, -48], [-112, -150], [112, -150]];
  const BR_FROM = [[0, 56], [0, 56], [0, -6], [0, -6], [0, -62], [0, -62]];
  const zNow = () => M.season(tr.si);
  function resetTree() { Object.assign(tr, { ts: M.treeStart(tr.si), stage: 'ready', acc: 0, flash: [], endT: 0, stars: 0, auto: false, bot: false, starsNew: false }); parts.length = 0; }
  function selectSeason(i) { if (tr.stage === 'play' || !M.SEASONS[i] || (i < 3 && i > unlockedSeason()) || (i === 3 && !trStars[0])) return; ac(); tr.si = i; tr.showCard = null; resetTree(); pop(560, 0.1); renderPanel(); }
  function startTree() {
    if (tr.stage === 'play') return;
    ac(); if (tr.stage !== 'ready') resetTree();
    tr.stage = 'play'; tr.fresh = null; tr.showCard = null; tone('sine', 300, 700, 0.35, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function tapBranch(b) {
    if (tr.stage !== 'play' || zNow().squads === 0) return;
    ac(); const q = M.sendAnts(tr.ts, b);
    if (q) { pop(760, 0.08); tr.flash.push({ b, t: 0 }); }
    updateTree(true);
  }
  function finishTree() {
    const ts = tr.ts, z = zNow(); tr.endT = 0; tr.stage = ts.result === 'ok' || z.id === 'noants' ? 'win' : 'fail'; tr.fresh = null; tr.starsNew = false;
    if (z.id === 'noants') { tunlock('noants'); boom(0.4); }
    else if (ts.result === 'ok') {
      tr.stars = M.treeStars(ts); ding(); setTimeout(ding, 240); confetti(0, -120);
      if (!tr.auto) { if ((trStars[tr.si] || 0) < tr.stars) { trStars[tr.si] = tr.stars; tr.starsNew = true; save('kidsci-hyenaclan-tree', trStars); } if (z.id === 'drought') tunlock('bigant'); }
    } else { tone('sine', 400, 160, 0.7, 0.12); for (let i = 0; i < 20; i++) puff(rnd(-180, 180), rnd(-150, 40), rnd(-40, 40), rnd(-20, 20), 'leaf', rnd(4, 7), rnd(1.5, 2.5), '#a7b85a'); }
    renderPanel();
  }
  function stepTree(dt) {
    stepParts(dt);
    tr.flash = tr.flash.map((f) => ({ ...f, t: f.t + dt })).filter((f) => f.t < 0.7);
    const ts = tr.ts;
    if (tr.stage === 'play') {
      if (tr.auto || tr.bot) for (const b of M.treeAutopilot(ts)) M.sendAnts(ts, b);
      const before = ts.visitors.map((v) => v.state);
      tr.acc += dt;
      while (tr.acc >= DT && !ts.result) { tr.acc -= DT; M.treeStep(ts, DT); }
      ts.visitors.forEach((v, k) => {
        if (before[k] === 'eat' && v.state === 'flee') { sting(); floatText(T('哎唷！', 'Ouch!'), BR_END[v.b][0], BR_END[v.b][1] - 40); if (!tr.auto && VIS_TEXT[v.kind]) { const fresh = tunlock(v.kind); if (fresh) renderPanel(); } }
        if (before[k] === 'walk' && v.state === 'eat') { pop(320, 0.06); }
        if (v.state === 'eat' && Math.random() < dt * 3) puff(BR_END[v.b][0] + rnd(-20, 20), BR_END[v.b][1] + rnd(-10, 10), rnd(-30, 30), rnd(10, 40), 'leaf', rnd(3, 5), rnd(1, 1.8), ts.leaves[v.b] > 0.3 ? '#8cc152' : '#c0b062');
      });
      if (zNow().id !== 'noants' && ts.visitors.some((v) => v.state === 'eat' && M.antsAt(ts, v.b) >= M.VISITORS[v.kind].need) && Math.random() < dt * 5) sting();
      tr.whistleT -= dt; if (tr.whistleT <= 0) { tr.whistleT = rnd(5, 9); whistle(); tr.whistleShow = 1.4; }
      if (ts.result) finishTree();
    } else tr.endT += dt;
    tr.whistleShow = Math.max(0, (tr.whistleShow || 0) - dt);
    updateTree();
  }
  function branchColor(z) { return z.id === 'calves' ? ['#5fa83a', '#8cc152'] : z.id === 'noants' ? ['#6aa846', '#9ccc5a'] : z.id === 'elephants' ? ['#86a83a', '#b0c25a'] : ['#a3a040', '#c9b860']; }
  function drawAnt(x, y, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = '#2a120c'; ctx.beginPath(); ctx.ellipse(-3, 0, 2.6, 1.9, 0, 0, 7); ctx.ellipse(0.5, 0, 1.6, 1.3, 0, 0, 7); ctx.ellipse(3.2, 0, 1.9, 1.7, 0, 0, 7); ctx.fill(); ctx.restore(); }
  function drawTreeScene() {
    const ts = tr.ts, z = zNow(), dry = z.id === 'drought';
    sky(dry ? '#c9a46c' : '#4f86c6', dry ? '#e8cf98' : '#9cc8e8', dry ? '#f5e2c4' : '#f2e6c4');
    // 太陽
    ctx.fillStyle = dry ? 'rgba(255,240,200,.9)' : 'rgba(255,250,220,.95)'; ctx.beginPath(); ctx.arc(250, -190, dry ? 26 : 20, 0, 7); ctx.fill();
    ctx.fillStyle = dry ? '#b89a68' : '#8aa070'; ctx.beginPath(); ctx.moveTo(-2000, 70); for (let x = -400; x <= 400; x += 40) ctx.lineTo(x, 62 - 10 * Math.sin(x * 0.014)); ctx.lineTo(2000, 70); ctx.lineTo(2000, 100); ctx.lineTo(-2000, 100); ctx.fill();
    acaciaSil(-270, 76, 0.7, dry ? '#8f7a52' : '#5f7a4a'); acaciaSil(280, 78, 0.6, dry ? '#8f7a52' : '#5f7a4a');
    const g = ctx.createLinearGradient(0, 70, 0, 200); g.addColorStop(0, z.id === 'calves' ? '#a8b860' : dry ? '#c8a860' : '#bcae64'); g.addColorStop(1, dry ? '#8d6b3a' : '#7d7a3e');
    ctx.fillStyle = g; ctx.fillRect(-2000, 76, 4000, 600);
    if (dry) { ctx.strokeStyle = 'rgba(120,80,40,.4)'; ctx.lineWidth = 1.5; for (let i = 0; i < 18; i++) { const x = -320 + i * 37, y = 120 + (i % 3) * 12; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 8, y + 4); ctx.lineTo(x + 3, y + 10); ctx.stroke(); } }
    // 訪客（在樹後面的）先畫：都畫在樹的後面，頭伸到樹枝
    for (const v of ts.visitors) drawVisitor(v);
    // 樹幹和樹枝
    ctx.strokeStyle = '#4a3220'; ctx.lineCap = 'round';
    ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(0, TG); ctx.quadraticCurveTo(-6, 40, 0, -66); ctx.stroke();
    BR_END.forEach(([ex, ey], b) => {
      const [fx, fy] = BR_FROM[b], broke = ts.leaves[b] <= 0;
      ctx.strokeStyle = '#4a3220'; ctx.lineWidth = b >= 4 ? 7 : 9;
      ctx.beginPath(); ctx.moveTo(fx, fy); if (broke) { ctx.lineTo(mix(fx, ex, 0.55), mix(fy, ey, 0.55) + 14); } else ctx.quadraticCurveTo(mix(fx, ex, 0.5), mix(fy, ey, 0.5) - 18, ex, ey); ctx.stroke();
      // 刺：白色成對的長刺
      if (!broke) { ctx.strokeStyle = '#f4efe2'; ctx.lineWidth = 1.6; for (let k = 1; k < 5; k++) { const t = k / 5, x = mix(fx, ex, t), y = mix(fy, ey, t) - 18 * 4 * t * (1 - t); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y - 9); ctx.moveTo(x, y); ctx.lineTo(x + 7, y - 9); ctx.stroke(); } }
      // 膨大的空心刺（螞蟻的家）
      const t = 0.42, bx = mix(fx, ex, t), by = mix(fy, ey, t) - 18 * 4 * t * (1 - t);
      ctx.fillStyle = '#3b2416'; ctx.beginPath(); ctx.arc(bx, by - 3, 9, 0, 7); ctx.fill();
      ctx.fillStyle = '#7a5a3a'; ctx.beginPath(); ctx.arc(bx - 2.5, by - 6, 3.4, 0, 7); ctx.fill();
      ctx.fillStyle = '#120a06'; ctx.beginPath(); ctx.arc(bx + 3, by - 1, 1.6, 0, 7); ctx.fill();
      ctx.strokeStyle = '#f4efe2'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx - 6, by - 9); ctx.lineTo(bx - 16, by - 22); ctx.moveTo(bx + 6, by - 9); ctx.lineTo(bx + 16, by - 22); ctx.stroke();
      if (tr.whistleShow > 0 && b % 2 === 0) label('♪', bx + 16, by - 30 - (1.4 - tr.whistleShow) * 20, { size: 15, color: '#fffbe8' });
    });
    // 葉子
    const [c1, c2] = branchColor(z);
    BR_END.forEach(([ex, ey], b) => {
      const n = Math.round(16 * ts.leaves[b]);
      for (let k = 0; k < n; k++) { const a = k * 2.4, r = 10 + (k % 5) * 7; ctx.fillStyle = k % 2 ? c1 : c2; ctx.beginPath(); ctx.ellipse(ex + Math.cos(a) * r * 1.5, ey - 10 + Math.sin(a) * r * 0.6, 9, 4, a * 0.5, 0, 7); ctx.fill(); }
    });
    // 樹枝被點到的閃光、警告
    for (const f of tr.flash) { const [ex, ey] = BR_END[f.b]; ctx.strokeStyle = `rgba(255,211,77,${1 - f.t / 0.7})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(ex, ey - 8, 30 + f.t * 40, 0, 7); ctx.stroke(); }
    ts.visitors.forEach((v) => {
      if (v.state !== 'walk' && !(v.state === 'eat' && M.antsAt(ts, v.b) < M.VISITORS[v.kind].need)) return;
      const [ex, ey] = BR_END[v.b], k = 0.5 + 0.5 * Math.sin(time * 8), safe = M.antsAt(ts, v.b) >= M.VISITORS[v.kind].need;
      ctx.strokeStyle = safe ? `rgba(110,240,150,${0.5 + 0.5 * k})` : `rgba(255,120,60,${0.5 + 0.5 * k})`; ctx.lineWidth = 4; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.arc(ex, ey - 8, 40, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      label(safe ? '🛡️' : '❗', ex, ey - 58, { size: 22 });
      if (v.kind === 'giraffe' && M.antsAt(ts, v.b) === 1) label(T('還要一隊！', 'One more squad!'), ex, ey + 36, { size: 12, color: '#ffe3a8' });
    });
    // 螞蟻
    ts.squads.forEach((q, k) => {
      if (q.move > 0) {
        const p = 1 - q.move / M.ANT_T, [ax, ay] = BR_END[q.at], [bx, by] = BR_END[q.to];
        const via = (x, y) => [x * 0.3, y];
        const [mx, my] = via(...BR_FROM[q.at]), [nx, ny] = via(...BR_FROM[q.to]);
        const pts = [[ax, ay], [mx, my], [nx, ny], [bx, by]];
        for (let i = 0; i < 8; i++) { const u = clamp(p - i * 0.04, 0, 1) * 3, seg = Math.min(2, Math.floor(u)), f = u - seg; const [x0, y0] = pts[seg], [x1, y1] = pts[seg + 1]; drawAnt(mix(x0, x1, f), mix(y0, y1, f), Math.atan2(y1 - y0, x1 - x0)); }
      } else {
        const [ex, ey] = BR_END[q.at];
        for (let i = 0; i < 8; i++) { const a = time * 2.2 + i * 0.785 + k, r = 16 + (i % 3) * 6; drawAnt(ex + Math.cos(a) * r * 1.4, ey - 8 + Math.sin(a) * r * 0.55, a + Math.PI / 2); }
      }
    });
    drawParts();
    treeHud();
  }
  function drawVisitor(v) {
    const ts = tr.ts, [ex, ey] = BR_END[v.b], side = Math.sign(ex) || 1, face = -side;
    let off = 0, alpha = 1;
    if (v.state === 'walk') off = side * 320 * (1 - ease(clamp(v.t / M.WALK_T, 0, 1)));
    if (v.state === 'flee') { off = side * 360 * clamp(v.t / 1.3, 0, 1); alpha = 1 - clamp(v.t / 1.3, 0, 1); }
    if (v.state === 'gone') { off = side * 300 * clamp(v.t / 2, 0, 1); alpha = 1 - clamp(v.t / 1.5, 0, 1); }
    if (alpha <= 0) return;
    const jit = v.sting > 0 ? Math.sin(time * 50) * 3 : 0;
    const mx = ex + off + side * 8 + jit, my = ey - 6, eating = v.state === 'eat';
    ctx.save(); ctx.globalAlpha = alpha;
    if (v.kind === 'elephant') drawElephant(mx, my, face, eating);
    else drawGiraffe(mx, my, face, v.kind === 'calf' ? 0.6 : 1, eating);
    if (v.sting > 0) for (let i = 0; i < 6; i++) drawAnt(mx + side * (6 + i * 5) + Math.sin(time * 20 + i) * 3, my - 4 + Math.cos(time * 17 + i) * 4, i);
    ctx.restore();
  }
  function drawGiraffe(mx, my, face, sc, eating) {
    const side = -face, hipY = TG - 120 * sc, sh = { x: mx + side * 60 * sc, y: TG - 150 * sc };
    const bx = sh.x + side * 46 * sc;
    const col = '#e9b45a', patch = '#9a5a26', legc = '#d9a24e';
    ctx.lineCap = 'round';
    // 腳
    ctx.strokeStyle = legc; ctx.lineWidth = 7 * sc;
    for (const dx of [0, 12, 70, 82]) { ctx.beginPath(); ctx.moveTo(sh.x + side * (dx - 6) * sc, (dx < 50 ? sh.y + 30 * sc : hipY + 10 * sc)); ctx.lineTo(sh.x + side * (dx - 6) * sc, TG); ctx.stroke(); }
    // 身體
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(sh.x - side * 10 * sc, sh.y); ctx.quadraticCurveTo(bx, sh.y - 6 * sc, sh.x + side * 92 * sc, hipY); ctx.lineTo(sh.x + side * 88 * sc, hipY + 30 * sc); ctx.quadraticCurveTo(bx, sh.y + 52 * sc, sh.x - side * 8 * sc, sh.y + 40 * sc); ctx.closePath(); ctx.fill();
    ctx.fillStyle = patch; for (const [dx, dy] of [[10, 12], [30, 8], [52, 18], [72, 26], [22, 30], [44, 34]]) { ctx.beginPath(); ctx.roundRect(sh.x + side * dx * sc - 6 * sc, sh.y + dy * sc - 5 * sc, 12 * sc, 10 * sc, 3 * sc); ctx.fill(); }
    // 尾巴
    ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(sh.x + side * 90 * sc, hipY + 4 * sc); ctx.lineTo(sh.x + side * 100 * sc, hipY + 44 * sc); ctx.stroke();
    // 脖子
    const hx = mx + side * 14 * sc, hy = my;
    ctx.strokeStyle = col; ctx.lineWidth = 16 * sc; ctx.beginPath(); ctx.moveTo(sh.x, sh.y + 10 * sc); ctx.quadraticCurveTo(sh.x - side * 6 * sc, mix(sh.y, hy, 0.5), hx, hy + 6 * sc); ctx.stroke();
    ctx.strokeStyle = '#8a4b1e'; ctx.lineWidth = 3 * sc; ctx.beginPath(); ctx.moveTo(sh.x + side * 8 * sc, sh.y); ctx.quadraticCurveTo(sh.x + side * 2 * sc, mix(sh.y, hy, 0.5), hx + side * 8 * sc, hy - 2 * sc); ctx.stroke();
    // 頭
    ctx.save(); ctx.translate(hx, hy); ctx.scale(face * sc, sc);
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(6, 2, 16, 8, eating ? 0.25 : 0.1, 0, 7); ctx.fill();
    ctx.fillStyle = '#7a4a24'; ctx.beginPath(); ctx.ellipse(19, 5, 6, 5, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7a4a24'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-2, -5); ctx.lineTo(-4, -16); ctx.moveTo(4, -5); ctx.lineTo(3, -16); ctx.stroke();
    ctx.fillStyle = '#3a2412'; ctx.beginPath(); ctx.arc(-4, -16, 2.5, 0, 7); ctx.arc(3, -16, 2.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a120a'; ctx.beginPath(); ctx.arc(4, -1, 1.8, 0, 7); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(-8, -4, 6, 2.6, -0.4, 0, 7); ctx.fill();
    if (eating) { ctx.strokeStyle = '#6a3d5a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(24, 7); ctx.quadraticCurveTo(30, 4 + Math.sin(time * 9) * 4, 28, -2); ctx.stroke(); }
    ctx.restore();
  }
  function drawElephant(mx, my, face, eating) {
    const side = -face, cx = mx + side * 104, cy = TG - 70;
    const col = '#8d8c90', dark = '#6f6e73';
    ctx.fillStyle = dark; for (const dx of [-44, 30]) ctx.fillRect(cx + side * dx - 12, cy + 20, 24, TG - cy - 20);
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx, cy, 78, 54, 0, 0, 7); ctx.fill();
    ctx.fillStyle = col; for (const dx of [-30, 46]) ctx.fillRect(cx + side * dx - 13, cy + 24, 26, TG - cy - 24);
    ctx.strokeStyle = dark; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + side * 76, cy - 6); ctx.lineTo(cx + side * 86, cy + 30); ctx.stroke();
    // 頭和鼻子
    const hx = cx - side * 70, hy = cy - 26;
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(hx, hy, 34, 32, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7c7b80'; ctx.beginPath(); ctx.ellipse(hx + side * 22, hy + 4, 28, 36, side * 0.2, 0, 7); ctx.fill();
    ctx.strokeStyle = '#6a696e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(hx + side * 22, hy + 4, 20, 28, side * 0.2, 0, 7); ctx.stroke();
    ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.arc(hx - side * 14, hy - 8, 2.6, 0, 7); ctx.fill();
    ctx.strokeStyle = '#f4efe2'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(hx - side * 18, hy + 18); ctx.quadraticCurveTo(hx - side * 34, hy + 30, hx - side * 40, hy + 18); ctx.stroke();
    const wig = eating ? Math.sin(time * 6) * 4 : 0;
    ctx.strokeStyle = col; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(hx - side * 24, hy + 6); ctx.bezierCurveTo(hx - side * 48, hy + 50, mx + side * 24, my + 40 + wig, mx + side * 2, my + 4); ctx.stroke();
    ctx.strokeStyle = '#6a696e'; ctx.lineWidth = 1.5; for (let k = 0; k < 6; k++) { const t = 0.3 + k * 0.1; const x = mix(hx - side * 30, mx + side * 6, t), y = mix(hy + 30, my + 10, t); ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.stroke(); }
  }
  function treeHud() {
    const ts = tr.ts, z = zNow(), lv = M.treeLeaves(ts);
    label(`${SEASON_TEXT[z.id].ico} ${L(SEASON_TEXT[z.id].name)}`, 0, wy(18), { size: narrow ? 13.5 : 15, color: '#ffffff' });
    screen();
    const bw = narrow ? Math.min(240, cw - 130) : Math.min(240, cw - 40);
    if (tr.stage !== 'ready') { bar((cw - bw) / 2, 32, bw, 9, 1 - ts.t / z.len, '#ffc34d'); }
    if (narrow) {
      // 手機：葉子量表放在時間條下面一條，不要蓋到樹枝
      const w = Math.min(cw - 16, 300), x0 = (cw - w) / 2, y0 = 58;
      ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, 22, 10); ctx.fill();
      ctx.font = `800 12px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = lv < 0.55 ? '#ff9d8f' : '#c9f5b0'; ctx.fillText(T(`🍃 ${Math.round(lv * 100)}%`, `🍃 ${Math.round(lv * 100)}%`), x0 + 8, y0 + 11);
      const bx = x0 + 62, bwl = w - 62 - (z.squads ? 70 : 10);
      bar(bx, y0 + 7, bwl, 8, lv, lv < 0.55 ? '#ff6b5a' : '#7fd35a');
      ctx.fillStyle = '#ff6b5a'; ctx.fillRect(bx + bwl * M.FAIL_LEAVES - 1, y0 + 4, 2, 14);
      if (z.squads) { ctx.fillStyle = '#ffe3a8'; ctx.font = `700 11.5px ${FONT}`; ctx.textAlign = 'right'; ctx.fillText(T(`🐜 ${z.squads} 隊`, `🐜 ×${z.squads}`), x0 + w - 8, y0 + 11); }
      world();
      if (tr.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(z.id === 'noants' ? T('按「▶ 開始實驗」', 'Press “▶ Start”') : T('按「▶ 開始這一季」', 'Press “▶ Start”'), 0, 140, { size: 15, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
      if (tr.stage === 'play' && z.id === 'noants') label(T('🔬 沒有螞蟻……', '🔬 No ants…'), 0, 140, { size: 15, color: '#fff3d6' });
      return;
    }
    const x0 = 8, y0 = 50, w = 140;
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, 50, 12); ctx.fill();
    ctx.font = `800 ${narrow ? 13 : 14.5}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = lv < 0.55 ? '#ff9d8f' : '#c9f5b0'; ctx.fillText(T(`🍃 葉子 ${Math.round(lv * 100)}%`, `🍃 Leaves ${Math.round(lv * 100)}%`), x0 + 9, y0 + 15);
    bar(x0 + 9, y0 + 30, w - 18, 9, lv, lv < 0.55 ? '#ff6b5a' : '#7fd35a');
    const fx = x0 + 9 + (w - 18) * M.FAIL_LEAVES; ctx.fillStyle = '#ff6b5a'; ctx.fillRect(fx - 1, y0 + 27, 2, 15);
    if (z.squads) { ctx.fillStyle = '#ffe3a8'; ctx.font = `700 ${narrow ? 11.5 : 12.5}px ${FONT}`; ctx.fillText(T(`🐜 螞蟻 ${z.squads} 隊`, `🐜 ${z.squads} ant squads`), x0 + 4, y0 + 66); }
    world();
    if (tr.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(z.id === 'noants' ? T('按「▶ 開始實驗」', 'Press “▶ Start”') : T('按「▶ 開始這一季」', 'Press “▶ Start”'), 0, 140, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (tr.stage === 'play' && z.id === 'noants') label(T('🔬 沒有螞蟻……', '🔬 No ants…'), 0, 140, { size: 15, color: '#fff3d6' });
  }

  // ---------- 版面 ----------
  function huntTalk() {
    const s = hs.s, lv = lvNow(), st = hs.stage, ph = s.phase;
    if (st === 'ready') return L(READY[lv.id]) + (hs.fails >= 2 ? T(' 卡住了？按<b>👀 看隊長示範</b>。', ' Stuck? Press <b>👀 Watch the Captain</b>.') : '');
    if (st === 'win') return hs.demo ? T('看到了嗎？<b>穩穩跟住、叫夠同伴、看到公獅子就退開</b>。<b>換你試試看！</b>', 'See? <b>Run steadily, call enough friends and back off from a male lion</b>. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (st === 'fail') return `${L(FAIL[s.result])} ${L(FIX[s.result])}${hs.fresh === 'myth' ? T(' 你拿到一張<b>紀錄卡</b>：被冤枉的鬣狗！', ' You got a <b>record card</b>: Misunderstood!') : ''}`;
    if (hs.demo) return T('看隊長示範：<b>速度留在綠色區</b>、等獵物累了再衝；<b>叫夠同伴</b>再圍上去；公獅子來了就<b>退開</b>。', 'Watch the Captain: <b>stay in the green zone</b> and sprint only when the prey is tired; <b>call enough friends</b> before mobbing; <b>back off</b> from a male lion.');
    if (ph === 'chase') {
      const g = M.gap(s), tired = s.pp <= M.TIRED_P;
      if (hs.kickT > 0) return T(`<b>被踢開了！</b>${preyName()}還有力氣，等牠的力氣掉到 💦 再咬。`, `<b>Kicked away!</b> The ${preyName()} still has strength. Wait for 💦 before biting.`);
      if (tired && g <= M.BITE_GAP) return T('<b>就是現在！按 🦷 咬！</b>', '<b>Now! Press 🦷 Bite!</b>');
      if (s.stam < 0.2) return T('<b>快沒力氣了！</b>放開，慢慢跑。', '<b>Nearly out of stamina!</b> Let go and jog.');
      if (tired) return T(`${preyName()}<b>累了 💦</b>！現在可以<b>衝刺</b>追上去，靠近就咬！`, `The ${preyName()} is <b>tired 💦</b>! Now <b>sprint</b> after it and bite when you are close!`);
      if (s.v > M.RUN.HI) return T('<b>太快了！</b>這樣力氣掉很快，<b>放開</b>一下。', '<b>Too fast!</b> Your stamina drains quickly. <b>Let go</b> for a moment.');
      if (s.v < M.RUN.LO) return g > lvNow().lost * 0.65 ? T('<b>快跟丟了！按住 🏃 跑！</b>', '<b>You are losing it! Hold 🏃 Run!</b>') : T('太慢了，<b>按住 🏃 跑</b>回到綠色區。', 'Too slow. <b>Hold 🏃 Run</b> to get back into the green.');
      if (s.pv > s.v) return T(`${preyName()}一開始比你快，<b>別急</b>。穩穩跟住，牠會先累。`, `The ${preyName()} is faster at first. <b>Don’t rush.</b> Stay steady and it will tire first.`);
      return T(`<b>很好！</b>保持在綠色耐力區，${preyName()}的力氣慢慢掉了。`, `<b>Good!</b> Stay in the green zone. The ${preyName()} is wearing out.`);
    }
    if (ph === 'call') {
      if (s.calling > 0) return T('嗚—喔——！（同伴在大約 5 公里外也聽得到）', 'Whoo-oop! (Clan-mates can hear it about 5 km away)');
      return s.clan >= M.ZEBRA_NEED ? T('<b>夠多了！</b>按 <b>🏁 開始追！</b>', '<b>Enough!</b> Press <b>🏁 Chase!</b>') : T(`還不夠，<b>🐾 ${s.clan} / ${M.ZEBRA_NEED}</b>。<b>再叫！</b>斑馬爸爸會踢。`, `Not enough yet, <b>🐾 ${s.clan} / ${M.ZEBRA_NEED}</b>. <b>Whoop again!</b> The stallion kicks.`);
    }
    if (ph === 'mob') {
      const need = M.mobNeed(s);
      if (s.calling > 0) return T('嗚—喔——！（同伴在大約 5 公里外也聽得到）', 'Whoo-oop! (Clan-mates can hear it about 5 km away)');
      if (s.clan >= need) return T('<b>夠多了！按 🛡️ 一起圍上去！</b>', '<b>That’s enough! Press 🛡️ Mob them!</b>');
      return T(`鬣狗 ${s.clan} 隻、母獅子 ${s.lions} 隻：要 <b>${need} 隻</b>才搶得回來。<b>繼續叫！</b>`, `${s.clan} hyenas, ${s.lions} lionesses: you need <b>${need}</b> to take it back. <b>Keep whooping!</b>`);
    }
    if (ph === 'male') return s.retreat ? T('退到旁邊等……公獅子吃飽就會走。', 'Wait at a safe distance… the male lion will leave when he is full.') : T('<b>公獅子來了！</b>牠比母獅子大很多，<b>快按 🐾 退開！</b>', '<b>A male lion!</b> He is much bigger than a lioness. <b>Press 🐾 Back off, fast!</b>');
    if (ph === 'bones') return T('公獅子走了，只剩<b>骨頭</b>。禿鷹和胡狼咬不動，可是鬣狗可以！<b>按 🦷 把骨頭咬碎！</b>', 'The male lion has gone and only <b>bones</b> are left. Vultures and jackals can’t crack them, but hyenas can! <b>Press 🦷 to crunch them!</b>');
    if (ph === 'rank') return hs.wrongT > 0 ? T('💢 <b>吵架了！</b>這隻還不能吃。想想看：誰的地位比牠高？', '💢 <b>Squabble!</b> That one can’t eat yet. Who ranks higher?') : s.next === 0 ? T('先點 <b>👑 女王</b>！', 'Tap <b>👑 the queen</b> first!') : T(`下一個該誰吃？（${s.next} / 6）`, `Who eats next? (${s.next} / 6)`);
    return '';
  }
  function cardsHtml() {
    return `<div class="dex"><h3>${T('鬣狗紀錄卡', 'Hyena record cards')}<span>${cards.length} / ${CARD_IDS.length}</span></h3>
      <div class="row six">${CARD_IDS.map((id) => { const R = CARDS[id], got = cards.includes(id); return `<button type="button" data-card="${id}" class="${got ? 'got' : 'locked'}${hs.fresh === id ? ' fresh' : ''}${hs.showCard === id ? ' on' : ''}" aria-pressed="${hs.showCard === id}"><span class="big">${got ? R.ico : '❔'}</span><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${hs.showCard ? `<p class="fact">${CARDS[hs.showCard].ico} ${cards.includes(hs.showCard) ? L(CARDS[hs.showCard].text) : T(`還沒拿到。${L(CARDS[hs.showCard].how)}就會得到這張卡。`, `Not yet. ${L(CARDS[hs.showCard].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function tcardsHtml() {
    return `<div class="dex"><h3>${T('莽原紀錄卡', 'Savanna record cards')}<span>${tcards.length} / ${TCARD_IDS.length}</span></h3>
      <div class="row">${TCARD_IDS.map((id) => { const R = TCARDS[id], got = tcards.includes(id); return `<button type="button" data-tcard="${id}" class="${got ? 'got' : 'locked'}${tr.fresh === id ? ' fresh' : ''}${tr.showCard === id ? ' on' : ''}" aria-pressed="${tr.showCard === id}"><span class="big">${got ? R.ico : '❔'}</span><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${tr.showCard ? `<p class="fact">${TCARDS[tr.showCard].ico} ${tcards.includes(tr.showCard) ? L(TCARDS[tr.showCard].text) : T(`還沒拿到。${L(TCARDS[tr.showCard].how)}就會得到這張卡。`, `Not yet. ${L(TCARDS[tr.showCard].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function controlsHtml() {
    const s = hs.s, ph = s.phase, dis = hs.demo ? 'disabled' : '';
    if (ph === 'chase') return `<div class="ctrl"><button class="cta hold" id="run" type="button" ${dis}>🏃 ${T('按住跑', 'Hold to run')}<small>${T('放開＝慢下來', 'Let go = slow down')}</small></button><button class="cta bite" id="bite" type="button" ${dis}>🦷 ${T('咬！', 'Bite!')}</button></div>
      <p class="keys">${T('鍵盤：按住空白鍵或 ↑ 跑、Enter 或 ↓ 咬', 'Keyboard: hold Space or ↑ to run, Enter or ↓ to bite')}</p>`;
    if (ph === 'call') return `<div class="ctrl"><button class="cta whoop" id="call" type="button" ${dis}>📣 ${T('嗚—喔！', 'Whoop!')}<small>${T('叫同伴', 'Call the clan')}</small></button><button class="cta" id="go" type="button" ${dis}>🏁 ${T('開始追！', 'Chase!')}</button></div>
      <p class="keys">${T('鍵盤：空白鍵叫同伴、Enter 開始追', 'Keyboard: Space to whoop, Enter to chase')}</p>`;
    if (ph === 'mob') return `<div class="ratio" id="ratio"></div><div class="ctrl"><button class="cta whoop" id="call" type="button" ${dis}>📣 ${T('嗚—喔！', 'Whoop!')}<small>${T('叫同伴', 'Call the clan')}</small></button><button class="cta danger" id="mob" type="button" ${dis}>🛡️ ${T('圍上去！', 'Mob them!')}</button></div>
      <p class="keys">${T('鍵盤：空白鍵叫同伴、Enter 圍上去', 'Keyboard: Space to whoop, Enter to mob')}</p>`;
    if (ph === 'male') return `<div class="ctrl"><button class="cta retreat" id="retreat" type="button" ${dis}>🐾 ${T('退開！', 'Back off!')}</button><button class="cta danger" id="mob" type="button" ${dis}>🛡️ ${T('圍攻', 'Mob')}</button></div>
      <p class="keys">${T('鍵盤：← 退開、Enter 圍攻', 'Keyboard: ← to back off, Enter to mob')}</p>`;
    if (ph === 'bones') return `<div class="ctrl one"><button class="cta bite" id="bite" type="button" ${dis}>🦷 ${T('咬碎骨頭！', 'Crunch the bones!')}</button></div><p class="keys">${T('鍵盤：空白鍵或 Enter 咬', 'Keyboard: Space or Enter to bite')}</p>`;
    if (ph === 'rank') return `<div class="queue" role="group" aria-label="${T('誰先吃', 'Who eats first')}">${hs.order.map((id, k) => { const c = M.CLAN.find((m) => m.id === id), done = s.eaten.includes(id); return `<button type="button" data-pick="${id}" class="${done ? 'done' : ''}${hs.wrong === id && hs.wrongT > 0 ? ' wrong' : ''}" ${done || hs.demo ? 'disabled' : ''}><span class="big">${CLAN_TEXT[id].ico}</span><span><i style="background:${FAM[c.fam]}"></i>${k + 1}. ${L(CLAN_TEXT[id].name)}</span></button>`; }).join('')}</div>
      <p class="keys">${T('鍵盤：按數字 1–6', 'Keyboard: press 1–6')}</p>`;
    return '';
  }
  function setLoose(on) { $('.stage')?.classList.toggle('loose', !!on); }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'hunt') {
      const lv = lvNow(), top = unlockedLevel(), st = hs.stage;
      setLoose(st !== 'play');
      const next = hs.lv < M.LEVELS.length - 1;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="start" type="button">▶ ${T('出發！', 'Go!')}</button>${hs.fails >= 2 ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${st === 'play' ? controlsHtml() : ''}
        ${st === 'win' ? `<div class="result"><div class="head"><span class="big">${LEVEL_TEXT[lv.id].ico}</span><h3>${hs.demo ? T('隊長示範完成', 'Demo complete') : T('過關！', 'Level clear!')}<small>${L(LEVEL_TEXT[lv.id].name)}</small></h3></div>${hs.demo ? '' : `<p class="stars" aria-label="${T(`${hs.stars} 顆星`, `${hs.stars} stars`)}">${starStr(hs.stars)}${hs.starsNew ? ` <span class="new">${T('新紀錄', 'New best')}</span>` : ''}</p>`}</div>
          ${hs.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>` : next ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[hs.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[hs.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : `<button class="cta next" id="next" type="button">${T('下一個玩法：螞蟻保鑣樹 →', 'Next: the ant-guarded tree →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">⟲ ${T('改好了，再來一次', 'Fixed it, try again')}</button>${hs.fails >= 2 && !hs.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" aria-pressed="${hs.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><span class="st">${lvStars[i] ? starStr(lvStars[i]) : ''}</span></button>`).join('')}</div>
        ${cardsHtml()}`;
      $('#start')?.addEventListener('click', () => startHunt());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(hs.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('tree'));
      $('#bite')?.addEventListener('click', doBite);
      $('#call')?.addEventListener('click', doCall);
      $('#go')?.addEventListener('click', doGo);
      $('#mob')?.addEventListener('click', doMob);
      $('#retreat')?.addEventListener('click', doRetreat);
      bindHold($('#run'), (on) => { hs.held.btn = on; });
      panel.querySelectorAll('[data-pick]').forEach((b) => { b.onclick = () => doPick(b.dataset.pick); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      panel.querySelectorAll('[data-card]').forEach((b) => { b.onclick = () => { hs.showCard = hs.showCard === b.dataset.card ? null : b.dataset.card; pop(700, 0.06); renderPanel(); }; });
      huntKey = ''; updateHunt();
    } else {
      const z = zNow(), st = tr.stage, top = unlockedSeason();
      setLoose(st !== 'play');
      const ts = tr.ts;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="tstart" type="button">▶ ${z.id === 'noants' ? T('開始實驗', 'Start the experiment') : T('開始這一季', 'Start the season')}</button>` : ''}
        ${st === 'play' && z.squads ? `<div class="branches" role="group" aria-label="${T('派螞蟻到哪根樹枝', 'Send ants to a branch')}">${[4, 5, 2, 3, 0, 1].map((b) => `<button type="button" data-br="${b}" id="br${b}">🐜 ${L(BR_NAME[b])}<b id="brn${b}"></b></button>`).join('')}</div><p class="keys">${T('也可以直接點畫面上的樹枝。鍵盤：Q W／A S／Z X', 'Or tap a branch in the picture. Keyboard: Q W / A S / Z X')}</p>` : ''}
        ${st === 'win' && z.id !== 'noants' ? `<div class="result"><div class="head"><span class="big">🌳</span><h3>${T('撐過去了！', 'The tree made it!')}<small>${L(SEASON_TEXT[z.id].name)}・${T(`葉子還剩 ${Math.round(M.treeLeaves(ts) * 100)}%`, `${Math.round(M.treeLeaves(ts) * 100)}% of leaves left`)}</small></h3></div><p class="stars">${starStr(tr.stars)}${tr.starsNew ? ` <span class="new">${T('新紀錄', 'New best')}</span>` : ''}</p></div>` : ''}
        ${st === 'win' && z.id === 'noants' ? `<div class="result"><div class="head"><span class="big">🔬</span><h3>${T('實驗結果', 'Result')}<small>${T(`沒有螞蟻：葉子只剩 ${Math.round(M.treeLeaves(ts) * 100)}%、斷了 ${ts.broke} 根樹枝`, `No ants: ${Math.round(M.treeLeaves(ts) * 100)}% of leaves left and ${ts.broke} branches broken`)}</small></h3></div></div>` : ''}
        ${st === 'win' ? (tr.si < 2 ? `<button class="cta next" id="tnext" type="button">${T(`下一季：${L(SEASON_TEXT[M.SEASONS[tr.si + 1].id].name)} →`, `Next: ${L(SEASON_TEXT[M.SEASONS[tr.si + 1].id].name)} →`)}</button>` : tr.si === 2 && !tcards.includes('noants') ? `<button class="cta next" id="texp" type="button">🔬 ${T('做對照實驗：沒有螞蟻會怎樣？', 'Run the control: what if there were no ants?')}</button>` : '') + `<button class="ghost" id="tretry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        ${st === 'fail' ? `<button class="cta" id="tretry" type="button">⟲ ${T('再守一次', 'Defend again')}</button>${!tr.auto ? `<button class="ghost wide" id="tdemo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels four" role="group" aria-label="${T('季節', 'Seasons')}">${M.SEASONS.map((zz, i) => { const lock = i < 3 ? i > top : !trStars[0]; return `<button type="button" data-season="${i}" aria-pressed="${tr.si === i}" ${lock || st === 'play' ? 'disabled' : ''}><span class="big">${lock ? '🔒' : SEASON_TEXT[zz.id].ico}</span><span>${i < 3 ? `${i + 1}. ` : ''}${L(SEASON_TEXT[zz.id].short)}</span><span class="st">${trStars[i] ? starStr(trStars[i]) : i === 3 && tcards.includes('noants') ? '✔' : ''}</span></button>`; }).join('')}</div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${trStars[0] ? 'done' : ''}">${T('撐過雨季尾聲（長頸鹿寶寶）', 'Survive the end of the rains (calves)')}</li>
          <li class="${trStars[1] ? 'done' : ''}">${T('把大象趕走，撐過乾季', 'Drive off the elephants and survive the dry season')}</li>
          <li class="${trStars[2] ? 'done' : ''}">${T('撐過 45 秒的大乾季', 'Survive 45 seconds of the big dry')}</li>
          <li class="${tcards.includes('noants') ? 'done' : ''}">${T('做一次「沒有螞蟻」的對照實驗', 'Run the “no ants” control experiment')}</li>
        </ul>
        ${tcardsHtml()}`;
      $('#tstart')?.addEventListener('click', startTree);
      $('#tretry')?.addEventListener('click', () => { resetTree(); startTree(); });
      $('#tdemo')?.addEventListener('click', () => { resetTree(); tr.auto = true; startTree(); });
      $('#tnext')?.addEventListener('click', () => selectSeason(tr.si + 1));
      $('#texp')?.addEventListener('click', () => selectSeason(3));
      panel.querySelectorAll('[data-br]').forEach((b) => { b.onclick = () => tapBranch(+b.dataset.br); });
      panel.querySelectorAll('[data-season]').forEach((b) => { b.onclick = () => selectSeason(+b.dataset.season); });
      panel.querySelectorAll('[data-tcard]').forEach((b) => { b.onclick = () => { tr.showCard = tr.showCard === b.dataset.tcard ? null : b.dataset.tcard; pop(700, 0.06); renderPanel(); }; });
      treeKey = ''; updateTree(true);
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
  let huntKey = '';
  function updateHunt() {
    if (tab !== 'hunt' || !$('#talk')) return;
    const s = hs.s, talk = huntTalk(), ph = s.phase;
    const biteOk = ph === 'chase' && s.pp <= M.TIRED_P && M.gap(s) <= M.BITE_GAP;
    const mobOk = ph === 'mob' && s.clan >= M.mobNeed(s);
    const key = `${talk}|${biteOk}|${mobOk}|${s.clan}|${s.calling > 0}|${s.pool}|${isHeld()}|${hs.stage}|${ph}|${hs.wrongT > 0}`;
    if (key === huntKey) return; huntKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#bite')?.classList.toggle('alert', biteOk || (ph === 'bones' && hs.stage === 'play'));
    $('#run')?.classList.toggle('on', isHeld() && hs.stage === 'play');
    const mb = $('#mob'); if (mb && ph === 'mob') mb.classList.toggle('alert', mobOk);
    const cb = $('#call'); if (cb) { cb.disabled = hs.demo || s.calling > 0 || s.pool <= 0; cb.innerHTML = `📣 ${T('嗚—喔！', 'Whoop!')}<small>${s.pool <= 0 ? T('大家都來了', 'Everyone is here') : s.calling > 0 ? T('叫……', 'Calling…') : T(`叫同伴（還有 ${s.pool} 隻）`, `Call the clan (${s.pool} more)`)}</small>`; }
    const gb = $('#go'); if (gb) gb.classList.toggle('alert', s.clan >= M.ZEBRA_NEED);
    const rb = $('#retreat'); if (rb) { rb.classList.toggle('alert', !s.retreat); rb.disabled = hs.demo || s.retreat; }
    const ra = $('#ratio'); if (ra) { ra.classList.toggle('ok', mobOk); ra.innerHTML = `🐾 ${s.clan} ： 🦁 ${s.lions}<span class="need">${mobOk ? T('✔ 夠多了', '✔ Enough') : T(`要 ${M.mobNeed(s)} 隻`, `need ${M.mobNeed(s)}`)}</span>`; }
    if (ph === 'rank') $('#panel').querySelectorAll('[data-pick]').forEach((b) => { const id = b.dataset.pick, done = s.eaten.includes(id); b.classList.toggle('done', done); b.classList.toggle('wrong', hs.wrong === id && hs.wrongT > 0); b.disabled = done || hs.demo || hs.stage !== 'play'; });
    canvas?.setAttribute('aria-label', ph === 'chase' ? T(`莽原上的追獵：你的速度時速 ${Math.round(s.v * M.KMH)} 公里，力氣 ${Math.round(s.stam * 100)}%，${preyName()}在前面 ${Math.round(M.gap(s))} 公尺，力氣 ${Math.round(s.pp * 100)}%。`, `Chase on the savanna: your speed ${Math.round(s.v * M.KMH)} km/h, stamina ${Math.round(s.stam * 100)}%; the ${preyName()} is ${Math.round(M.gap(s))} m ahead with ${Math.round(s.pp * 100)}% strength.`) : T(`鬣狗 ${s.clan} 隻。`, `${s.clan} hyenas.`));
  }
  let treeKey = '';
  function treeTalk() {
    const ts = tr.ts, z = zNow(), st = tr.stage;
    if (st === 'ready') return L(TREE_READY[z.id]);
    if (st === 'win') return L(TREE_WIN[z.id]);
    if (st === 'fail') return T('<b>葉子被吃光了！</b>這棵樹撐不過去。改進：看到 ❗ 就<b>馬上點那根樹枝</b>；<b>大長頸鹿要派兩隊</b>。', '<b>The leaves are gone!</b> The tree did not make it. Fix: as soon as you see ❗, <b>tap that branch</b>; <b>adult giraffes need two squads</b>.');
    if (tr.auto) return T('看隊長示範：一看到 ❗ 就派螞蟻過去，大長頸鹿派兩隊。', 'Watch the Captain: send ants the moment a ❗ appears, and two squads for an adult giraffe.');
    if (z.id === 'noants') return T('沒有螞蟻保護……看看大象和長頸鹿會怎麼樣。', 'No ants on guard… watch what the elephants and giraffes do.');
    const warn = ts.visitors.find((v) => (v.state === 'walk' || v.state === 'eat') && M.antsAt(ts, v.b) < M.VISITORS[v.kind].need);
    if (warn) {
      const n = M.antsAt(ts, warn.b), coming = ts.squads.filter((q) => q.to === warn.b && q.move > 0).length;
      if (warn.kind === 'giraffe' && n + coming === 1) return T(`<b>大長頸鹿</b>不太怕螞蟻，<b>${L(BR_NAME[warn.b])}</b>要<b>兩隊</b>！再點一次！`, `An <b>adult giraffe</b> is not very scared of ants: send <b>two squads</b> to the <b>${L(BR_NAME[warn.b])}</b> branch! Tap again!`);
      if (coming) return T('螞蟻爬過去了……', 'The ants are on their way…');
      return T(`${VIS_TEXT[warn.kind].ico} <b>${L(VIS_TEXT[warn.kind].name)}</b>要吃<b>${L(BR_NAME[warn.b])}</b>的葉子！<b>點那根樹枝！</b>`, `${VIS_TEXT[warn.kind].ico} A <b>${L(VIS_TEXT[warn.kind].name)}</b> is going for the <b>${L(BR_NAME[warn.b])}</b> branch! <b>Tap it!</b>`);
    }
    if (tr.whistleShow > 0) return T('風吹過空心刺上的小洞，<b>咻～</b>發出口哨聲，所以叫「哨刺」金合歡！', 'Wind blowing over the little holes in the hollow thorns makes a <b>whistle</b>: that’s why it’s called the whistling thorn!');
    return T('<b>很好！</b>螞蟻守著樹枝，樹用花蜜請牠們吃飯。', '<b>Good!</b> The ants are on guard, and the tree pays them in nectar.');
  }
  function updateTree(force) {
    if (tab !== 'tree' || !$('#talk')) return;
    const ts = tr.ts, talk = treeTalk();
    const warnB = new Set(ts.visitors.filter((v) => (v.state === 'walk' || v.state === 'eat') && M.antsAt(ts, v.b) < M.VISITORS[v.kind].need).map((v) => v.b));
    const ants = ts.squads.map((q) => q.to).join(',');
    const key = `${talk}|${[...warnB].join(',')}|${ants}|${tr.stage}`;
    if (key === treeKey && !force) return; treeKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    for (let b = 0; b < 6; b++) { const el = $(`#br${b}`); if (!el) continue; el.classList.toggle('warn', warnB.has(b)); const n = ts.squads.filter((q) => q.to === b).length; el.classList.toggle('ants', n > 0); $(`#brn${b}`).textContent = n ? `×${n}` : ''; el.disabled = tr.auto || tr.stage !== 'play'; }
    canvas?.setAttribute('aria-label', T(`哨刺金合歡，葉子還剩 ${Math.round(M.treeLeaves(ts) * 100)}%。`, `Whistling-thorn acacia, ${Math.round(M.treeLeaves(ts) * 100)}% of leaves left.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (hs.stage === 'play') resetHunt();
    if (tr.stage === 'play') resetTree();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'hunt' ? 'none' : 'manipulation';
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  function render() {
    document.documentElement.lang = lang ? 'en' : 'zh-Hant';
    document.title = `${L(C.title)}｜${T('科學好好聽實驗遊戲', 'Science Good Listen experiment game')}`;
    const open = $('#grown')?.open;
    const eps = [['EP.239', ['非洲莽原生存戰：與巨獸共舞的抗旱奇蹟', 'Savanna survival: the drought-defying wonders that live with giants'], 'https://play.kidsci.app/ep/239/'], ['EP.240', ['莽原動物生存法則：地表最快掠食與地下微型帝國', 'Savanna survival rules: the fastest hunter and the tiny underground empire'], 'https://play.kidsci.app/ep/240/']];
    $('#app').innerHTML = `
      <header class="topbar">
        <a class="brand" href="../catalog/" aria-label="${T('全部實驗遊戲', 'All experiment games')}"><img src="logo.png" alt="${T('科學好好聽', 'Science Good Listen')}" width="116" height="46"></a><span class="gamepill">🎮 ${T('實驗遊戲', 'Experiment game')}</span>
        <div class="switch" role="group" aria-label="${T('語言', 'Language')}"><button type="button" id="zh" aria-pressed="${!lang}">中文</button><button type="button" id="en" aria-pressed="${!!lang}">EN</button></div>
      </header>
      <main class="wrap">
        <section class="hero">
          <p class="eyebrow">🎧 EP.245・239・240 · ${T('莽原島', 'Savanna Island')}</p>
          <h1>${T('斑點<em>鬣狗</em>家族', 'The spotted <em>hyena</em> clan')}</h1>
          <p class="sub">${T('鬣狗不是只會撿剩菜的壞蛋！牠們是長跑高手、團隊高手，家族由女王當家。帶領鬣狗家族過一個莽原的夜晚，再當一棵有螞蟻保鑣的樹。', 'Hyenas are not just leftover-stealing villains! They are endurance runners and team players, and their clans are ruled by a queen. Lead a hyena clan through a night on the savanna, then become a tree guarded by ants.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="hunt" aria-selected="${tab === 'hunt'}"><span class="n">1</span><span class="t">🐾 ${T('鬣狗家族', 'Hyena clan')}<small>${T('長跑、叫同伴、搶回來', 'Chase, whoop, take it back')}</small></span></button>
          <button type="button" role="tab" data-tab="tree" aria-selected="${tab === 'tree'}"><span class="n">2</span><span class="t">🐜 ${T('螞蟻保鑣樹', 'Ant-guarded tree')}<small>${T('派螞蟻趕走大象', 'Send ants against elephants')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('非洲莽原', 'African savanna')}">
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
            <article><div class="ico">🏃</div><h3>${T('鬣狗是長跑高手', 'Hyenas are endurance runners')}</h3><p>${T('斑點鬣狗衝刺最快大約時速 60 公里，可是更厲害的是耐力：一路跟著角馬好幾公里，等牠累了再抓。很多地方的斑點鬣狗，大部分食物是自己獵的，不是只撿剩菜。', 'A spotted hyena can sprint at about 60 km/h, but its real power is stamina: it follows a wildebeest for kilometres and catches it once it tires. In many places spotted hyenas hunt most of their own food instead of just scavenging.')}</p></article>
            <article><div class="ico">👑</div><h3>${T('女生當家的家族', 'A family run by females')}</h3><p>${T('斑點鬣狗家族由雌性當家，女王的孩子地位排在媽媽正下面。遇到獅子，就用「嗚—喔」的叫聲（大約 5 公里外聽得到）叫同伴來以多勝少。牠們的咬合力超強，連骨頭都能咬碎消化。', 'Spotted hyena clans are run by females, and the queen’s offspring rank just below her. Facing lions, they whoop (a call heard about 5 km away) to bring friends and win by numbers. Their bite is so strong they can crack and digest bones.')}</p></article>
            <article><div class="ico">🐜</div><h3>${T('有螞蟻保鑣的樹', 'A tree with ant bodyguards')}</h3><p>${T('哨刺金合歡的空心刺裡住著螞蟻，樹用花蜜養牠們，螞蟻幫樹咬跑吃葉子的動物，連大象都怕。風吹過空刺上的小洞會發出口哨聲，所以叫「哨刺」。', 'Ants live in the hollow thorns of the whistling-thorn acacia and the tree feeds them nectar. In return they sting animals that eat its leaves, and even elephants back off. Wind over the holes in empty thorns makes a whistle, which gives the tree its name.')}</p></article>
          </div>
          <p class="more">${T('莽原上還有很多「看不見的英雄」：白蟻蓋出像城堡一樣高的蟻丘，糞金龜把動物的便便滾走埋起來，讓養分回到土裡。', 'The savanna has many “unseen heroes”: termites build mounds as tall as castles, and dung beetles roll away animal droppings and bury them, putting the nutrients back into the soil.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》的三集：斑點鬣狗被誤解的真面目、女王家族和超強咬合力；莽原上的金合歡、大象和螞蟻軍團；還有大遷徙、獵豹、白蟻城堡和糞金龜。', 'This experiment game goes with three episodes of Science Good Listen: the misunderstood spotted hyena, its queen-led family and super bite; acacias, elephants and ant armies on the savanna; and the great migration, cheetahs, termite castles and dung beetles.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的莽原島聽故事', 'Listen on Savanna Island')}</a>${eps.map(([ep, t, u]) => `<a class="link-btn alt" href="${u}">🎧 ${ep}｜${L(t)}</a>`).join('')}</div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); huntKey = ''; treeKey = '';
    canvas.style.touchAction = tab === 'hunt' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (tab === 'hunt') {
        if (hs.stage === 'ready') { startHunt(); return; }
        if (hs.stage !== 'play' || hs.demo) return;
        const ph = hs.s.phase;
        if (ph === 'chase') { ac(); hs.held.cv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
        else if (ph === 'bones') doBite();
        else if (ph === 'call' || ph === 'mob') doCall();
        else if (ph === 'rank') {
          let best = null, bd = 1e9;
          hs.order.forEach((id, k) => { if (hs.s.eaten.includes(id)) return; const [x, y] = RANK_SLOTS[k], d = Math.hypot(sx(x) - px, sy(y - 30) - py); if (d < bd) { bd = d; best = id; } });
          if (best && bd < Math.max(60, 70 * cam.s)) doPick(best);
        }
      } else {
        if (tr.stage === 'ready') { startTree(); return; }
        if (tr.stage !== 'play') return;
        const x = wx(px), y = wy(py);
        let best = -1, bd = 1e9; BR_END.forEach(([ex, ey], b) => { const d = Math.hypot(ex - x, ey - 8 - y); if (d < bd) { bd = d; best = b; } });
        if (best >= 0 && bd < 150) tapBranch(best);
      }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { hs.held.cv = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-card], [data-season], [data-tcard]')) return;
    if (tab === 'hunt') {
      if (hs.stage === 'play' && !hs.demo) {
        const ph = hs.s.phase;
        if (t.closest && t.closest('button') && (e.key === ' ' || e.key === 'Enter') && ph !== 'chase') return; // 讓按鈕自己處理
        if (ph === 'chase') {
          if ([' ', 'ArrowUp', 'w', 'W'].includes(e.key)) { if (!(t.id === 'run')) { hs.held.key = true; e.preventDefault(); } }
          else if (['Enter', 'ArrowDown', 's', 'S'].includes(e.key)) { if (!e.repeat) doBite(); e.preventDefault(); }
        } else if (ph === 'call' || ph === 'mob') {
          if (e.key === ' ' || e.key === 'ArrowUp') { if (!e.repeat) doCall(); e.preventDefault(); }
          else if (e.key === 'Enter' || e.key === 'ArrowDown') { if (!e.repeat) { if (ph === 'call') doGo(); else doMob(); } e.preventDefault(); }
        } else if (ph === 'male') {
          if (e.key === 'ArrowLeft' || e.key === ' ') { doRetreat(); e.preventDefault(); }
          else if (e.key === 'Enter') { if (!e.repeat) doMob(); e.preventDefault(); }
        } else if (ph === 'bones') { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { doBite(); e.preventDefault(); } }
        else if (ph === 'rank' && /^[1-6]$/.test(e.key)) { doPick(hs.order[+e.key - 1]); e.preventDefault(); }
      } else if (hs.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startHunt(); e.preventDefault(); }
    } else if (tr.stage === 'play') {
      const map = { q: 4, w: 5, a: 2, s: 3, z: 0, x: 1 }; const b = map[e.key.toLowerCase()];
      if (b !== undefined) { tapBranch(b); e.preventDefault(); }
    } else if (tr.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startTree(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if ([' ', 'ArrowUp', 'w', 'W'].includes(e.key)) hs.held.key = false; });
  window.addEventListener('blur', () => { hs.held = { btn: false, cv: false, key: false }; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'hunt') { stepHunt(dt); drawHunt(); } else { stepTree(dt); drawTreeScene(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (Object.keys(lvStars).length) { hs.lv = unlockedLevel(); resetHunt(); }
  if (Object.keys(trStars).length) { tr.si = unlockedSeason(); resetTree(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__hyenaclan = { hs, tr, M, startHunt, retry, demo, selectLevel, setTab, doBite, doCall, doGo, doMob, doRetreat, doPick, startTree, tapBranch, selectSeason, resetTree,
    play(i) { if (i !== undefined) hs.lv = i; resetHunt(); hs.auto = true; startHunt(); },
    playTree(i) { if (i !== undefined) tr.si = i; resetTree(); tr.bot = true; startTree(); },
    hold(on) { hs.held.btn = !!on; },
    level(i) { hs.lv = i; hs.tries = 1; resetHunt(); renderPanel(); },
    season(i) { tr.si = i; resetTree(); renderPanel(); },
    get cards() { return cards; }, get tcards() { return tcards; }, get lvStars() { return lvStars; }, get trStars() { return trStars; }, get cam() { return cam; } };
})();
