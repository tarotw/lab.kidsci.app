'use strict';
// 鴨嘴獸：閉眼抓蝦（嘴巴的電感受＋觸覺、空氣、頰囊）和拼裝奇蹟（鴨子嘴、海狸尾巴、水獺腳、七個奇蹟）。規則和數字來自 platbill-model.js。
(() => {
  const C = window.CONFIG, M = window.PlatbillModel;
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
  const LEVEL_TEXT = {
    pool: { ico: '🐛', name: ['平靜的水塘', 'A calm pool'], short: ['水塘', 'Pool'] },
    shrimp: { ico: '🦐', name: ['會逃的蝦子', 'Jumpy shrimp'], short: ['蝦子', 'Shrimp'] },
    stone: { ico: '🪨', name: ['石頭底下', 'Under the stones'], short: ['石頭', 'Stones'] },
    decoy: { ico: '🍂', name: ['假訊號', 'Fake signals'], short: ['假訊號', 'Fakes'] },
    night: { ico: '🌙', name: ['大挑戰：一整晚', 'Big challenge: a whole night'], short: ['一整晚', 'Night'] },
  };
  const READY = {
    pool: ['鴨嘴獸潛水時，<b>眼睛、耳朵、鼻孔都閉起來</b>！只能靠嘴巴感覺獵物身上微弱的 <b>⚡電</b>。<b>按住畫面</b>游過去，訊號最強時按 <b>😮 咬</b>！', 'When a platypus dives, it <b>shuts its eyes, ears and nostrils</b>! It finds prey by feeling their faint <b>⚡ electricity</b> with its bill. <b>Hold the screen</b> to swim, and press <b>😮 Bite</b> when the signal is strongest!'],
    shrimp: ['蝦子感覺得到<b>水波</b>：游太快會把牠嚇跑！靠近時<b>手指放近一點、慢慢游</b>。頰囊只裝得下 4 隻，裝滿就 <b>⬆ 浮上去</b>吃。', 'Shrimp feel <b>ripples</b> in the water, so swimming fast scares them off! Near one, <b>keep your finger close and swim slowly</b>. The cheek pouches hold only 4, so when they are full, <b>⬆ Surface</b> to eat.'],
    stone: ['小螯蝦<b>躲在石頭底下</b>，電訊號變得好弱。在石頭上<b>咬一下，把石頭翻開</b>，再抓！', 'Little crayfish <b>hide under stones</b>, so their signal is weak. <b>Bite the stone to flip it over</b>, then catch them!'],
    decoy: ['河裡漂來<b>樹枝和葉子</b>，會弄出 <b>〰 水波</b>，可是<b>沒有 ⚡電</b>，因為它們不是活的！只咬有電的。要在時間內吃到 8 隻。', 'Sticks and leaves drift down the river. They make <b>〰 ripples</b> but have <b>no ⚡ electricity</b>, because they are not alive! Only bite things with a buzz. Eat 8 before time runs out.'],
    night: ['大挑戰！照野外研究：一次潛水大多不到 <b>40 秒</b>，整晚潛下去、浮上來、再潛下去。<b>天亮前吃到 15 隻！</b>', 'The big challenge! Like the real study: most dives last <b>under 40 seconds</b>, and a platypus dives, surfaces and dives again all night. <b>Eat 15 before sunrise!</b>'],
  };
  const FAIL = {
    air: ['<b>沒氣了！</b>鴨嘴獸咕嚕咕嚕冒著泡泡衝上水面：咳咳咳～', '<b>Out of air!</b> The platypus shot up to the surface in a burst of bubbles: cough, cough!'],
    time: ['<b>時間到了！</b>還沒吃飽喔。', '<b>Time is up!</b> Still hungry.'],
    dawn: ['<b>天亮了！</b>還沒吃飽，鴨嘴獸只好餓著肚子回洞裡睡覺。', '<b>The sun is up!</b> Still hungry, the platypus has to go back to its burrow to sleep.'],
  };
  const FIX = {
    air: ['改進：看左上角的 <b>🫧 空氣</b>，剩一點點就按 <b>⬆ 浮上去</b>換氣。', 'Fix: watch the <b>🫧 air</b> bar at the top left, and press <b>⬆ Surface</b> before it runs out.'],
    time: ['改進：不要追樹枝（只有 〰水波、沒有 ⚡電）；頰囊<b>裝滿再浮上去</b>，比較省時間。', 'Fix: do not chase sticks (〰 ripples but no ⚡ buzz), and <b>fill your cheek pouches before you surface</b> to save time.'],
  };
  const CLEAR = {
    pool: ['<b>吃到了！</b>閉著眼睛也找得到：獵物的肌肉一動，就會帶一點點電，鴨嘴獸的嘴感覺得到。', '<b>Yum!</b> You found them with your eyes shut: when prey move their muscles they make a tiny bit of electricity, and the platypus bill can feel it.'],
    shrimp: ['<b>慢慢靠近就對了！</b>蝦子靠水波發現危險。抓到的先塞進<b>頰囊</b>，浮到水面上才嚼。', '<b>Slow and steady!</b> Shrimp notice danger from ripples. Catches go into the <b>cheek pouches</b> first, and the platypus chews them at the surface.'],
    stone: ['<b>翻石頭高手！</b>真的鴨嘴獸會用嘴在河底的石頭和泥巴裡翻找蟲子和小蝦。', '<b>Stone-flipping pro!</b> Real platypuses use their bills to rummage under stones and in mud for insect larvae and little shrimp.'],
    decoy: ['<b>沒被騙！</b>嘴上有兩種感覺：<b>觸覺</b>感覺水波、<b>電感受</b>感覺電。兩種都有，才是活的獵物。', '<b>Not fooled!</b> The bill has two senses: <b>touch</b> feels ripples and <b>electroreception</b> feels electricity. Both together mean living prey.'],
    night: ['<b>撐過一整晚了！</b>野外研究發現，鴨嘴獸一趟覓食大約 12 小時、一小時潛水大約 75 次，每次大多不到 40 秒。', '<b>You made it through the night!</b> A field study found platypuses forage for about 12 hours at a time and dive about 75 times an hour, most dives lasting under 40 seconds.'],
  };
  const MSG = {
    dart: ['蝦子感覺到<b>水波</b>，彈走了！手指放近一點，<b>慢慢游</b>過去。', 'The shrimp felt the <b>ripples</b> and shot away! Keep your finger closer and <b>swim slowly</b>.'],
    spit: ['呸！是<b>樹枝</b>。它只有 〰水波、<b>沒有 ⚡電</b>。', 'Ptooey! A <b>stick</b>. It made 〰 ripples but had <b>no ⚡ buzz</b>.'],
    miss: ['咬空了！等 <b>⚡ 電訊號</b>最強的時候再咬。', 'Missed! Wait until the <b>⚡ signal</b> is at its strongest, then bite.'],
    flip: ['<b>石頭翻開了！</b>電訊號變強了，快咬！', '<b>Stone flipped!</b> The signal just got stronger. Bite!'],
    full: ['<b>頰囊滿了！</b>塞不下了，按 <b>⬆ 浮上去</b>吃掉。', '<b>Cheek pouches full!</b> No more room. Press <b>⬆ Surface</b> to eat.'],
    catch: ['抓到了！先塞進<b>頰囊</b>。', 'Got it! Into the <b>cheek pouch</b> it goes.'],
  };
  // 收集卡（十張）：閉眼抓蝦四張、拼裝奇蹟六張
  const CARD = {
    adl: { ico: '🫧', name: ['40 秒的潛水', 'The 40-second dive'], tag: ['2003', '2003'], how: ['失敗一次', 'Fail once'], text: ['在澳洲塔斯馬尼亞的野外研究：鴨嘴獸一次潛水平均大約 31 秒，七成多在 18 到 40 秒之間。研究估計超過大約 40 秒，身體就要改用沒有氧氣的備用方法，所以牠們很少潛那麼久；浮上來平均休息大約 10 秒，又潛下去。', 'A field study in Tasmania, Australia: platypus dives last about 31 seconds on average, and more than 70% last 18 to 40 seconds. Beyond about 40 seconds the body would have to switch to a back-up way of making energy without oxygen, so they rarely stay down that long. They rest at the surface for about 10 seconds, then dive again.'] },
    bill: { ico: '⚡', name: ['嘴巴是雷達', 'A radar bill'], tag: ['1986', '1986'], how: ['過第 1 關', 'Clear level 1'], text: ['1986 年，科學家發現鴨嘴獸的嘴感覺得到很微弱的電：獵物的肌肉一動就會帶一點點電。嘴上大約有 4 萬個電感受器，還有更多感覺碰觸和水波的觸覺感受器。', 'In 1986 scientists found that the platypus bill can sense very weak electricity: when prey move their muscles, they make a tiny electric field. The bill has about 40,000 electroreceptors, plus even more touch receptors that feel pressure and ripples.'] },
    pouch: { ico: '🥟', name: ['頰囊和磨板', 'Pouches and pads'], tag: ['頰囊', 'Pouch'], how: ['過第 2 關', 'Clear level 2'], text: ['鴨嘴獸在水底把抓到的蟲和蝦先塞進臉頰旁邊的頰囊，浮到水面上再嚼。長大的鴨嘴獸沒有牙齒，用嘴裡角質的磨板把食物磨碎。', 'Underwater, a platypus stuffs its catch into its cheek pouches, then chews at the surface. Adult platypuses have no teeth: horny grinding pads in the mouth mash the food.'] },
    night: { ico: '🌙', name: ['一整晚的大挑戰', 'A whole night'], tag: ['2003', '2003'], how: ['過第 5 關', 'Clear level 5'], text: ['追蹤野生鴨嘴獸的研究發現：牠們一趟覓食平均大約 12 小時，一小時潛水大約 75 次，一趟最多潛了 1600 次。研究估計，牠每天要吃的食物大約是體重的 13%（每公斤體重約 132 公克），冬天吃得更多。', 'A study tracking wild platypuses found that a foraging trip lasts about 12 hours on average, with about 75 dives an hour and up to 1,600 dives in one trip. It estimated that a platypus needs food equal to about 13% of its body weight a day (about 132 g per kilogram), and even more in winter.'] },
    egg: { ico: '🥚', name: ['會生蛋的哺乳動物', 'A mammal that lays eggs'], tag: ['單孔目', 'Monotreme'], how: ['奇蹟 1', 'Wonder 1'], text: ['鴨嘴獸媽媽在河岸的洞裡生下小小的、軟軟的蛋，用身體抱著孵。會生蛋的哺乳動物只有鴨嘴獸和針鼴，叫做「單孔目」。', 'A platypus mother lays small, soft-shelled eggs in a riverbank burrow and curls around them to keep them warm. The only mammals that lay eggs are the platypus and the echidnas, called monotremes.'] },
    milk: { ico: '🍼', name: ['流汗式餵奶', 'Sweaty milk'], tag: ['沒有乳頭', 'No nipples'], how: ['奇蹟 2', 'Wonder 2'], text: ['鴨嘴獸媽媽沒有乳頭。奶從肚子上兩塊皮膚的很多小孔滲出來，像流汗一樣，寶寶在毛上舔來喝。', 'Platypus mothers have no nipples. Milk seeps out of many tiny pores in two patches of skin on the belly, a bit like sweat, and the babies lap it from the fur.'] },
    spur: { ico: '🦶', name: ['公的毒刺', "The male's spur"], tag: ['♂', '♂'], how: ['奇蹟 3', 'Wonder 3'], text: ['公的鴨嘴獸後腳踝有一根尖刺，連著毒腺。被刺到會非常非常痛。牠們主要在繁殖季節跟別的公鴨嘴獸打架時用。看到野生的鴨嘴獸不要去抓！', "Male platypuses have a sharp spur on each back ankle, connected to a venom gland. A sting is extremely painful. They mostly use it in the breeding season when fighting other males. Never try to catch a wild platypus!"] },
    chromo: { ico: '🧬', name: ['十條性染色體', 'Ten sex chromosomes'], tag: ['2004', '2004'], how: ['奇蹟 4', 'Wonder 4'], text: ['人有 2 條性染色體，鴨嘴獸有 10 條（5 個 X、5 個 Y），會連成一條長長的鏈。2004 年的研究還發現，鏈上有一條和鳥類決定性別的 Z 染色體有很多一樣的基因。', 'People have 2 sex chromosomes; the platypus has 10 (five X and five Y) that link up into a long chain. A 2004 study also found that one of them shares many genes with the Z chromosome that helps decide sex in birds.'] },
    glow: { ico: '🔦', name: ['紫外線下會發光', 'A glow under UV'], tag: ['2020', '2020'], how: ['奇蹟 5', 'Wonder 5'], text: ['2020 年，科學家用紫外線照博物館裡的鴨嘴獸標本，毛發出藍綠色的螢光！為什麼會這樣、對鴨嘴獸有什麼用，科學家還不知道。', 'In 2020 scientists shone ultraviolet light on platypus specimens in museums, and the fur glowed blue-green! Why, and whether it helps the platypus, nobody knows yet.'] },
    research: { ico: '🔬', name: ['還在研究中', 'Still being studied'], tag: ['研究中', 'Research'], how: ['奇蹟 6、7', 'Wonders 6 & 7'], text: ['鴨嘴獸奶裡有一種能對付細菌的蛋白質，毒液裡有一種比較耐用的 GLP-1（和控制血糖有關的荷爾蒙）。科學家正在研究它們能不能幫忙做出對付超級細菌的藥和糖尿病新藥，現在還不是藥。', 'Platypus milk contains a protein that fights bacteria, and its venom contains a longer-lasting version of GLP-1, a hormone that helps control blood sugar. Scientists are studying whether they could help make new medicines against superbugs and for diabetes. They are not medicines yet.'] },
  };
  // 拼裝奇蹟：四個部位
  const PART_TEXT = {
    bill: { slot: ['嘴巴', 'Bill'], q: ['鴨嘴獸的嘴巴像誰的？', 'Whose mouth does a platypus have?'],
      opts: [['🦆', '鴨子的扁嘴', "A duck's bill"], ['🐘', '大象的鼻子', "An elephant's trunk"], ['🦜', '鸚鵡的彎嘴', "A parrot's hooked beak"]],
      useQ: ['這張嘴最厲害的本領是？', "What is this bill's best trick?"],
      uses: [['⚡ 感覺獵物身上的電，像雷達', '⚡ Feeling the electricity of prey, like radar'], ['🗣️ 呱呱叫', '🗣️ Quacking'], ['🦷 用牙齒咬碎貝殼', '🦷 Crushing shells with teeth']],
      fact: ['鴨嘴獸的嘴<b>軟軟的、像皮革</b>，不是硬硬的鳥嘴。上面有大約 <b>4 萬個電感受器</b>，還有更多觸覺感受器。長大以後<b>沒有牙齒</b>，用角質的磨板磨碎食物。', 'The bill is <b>soft and leathery</b>, not a hard bird beak. It has about <b>40,000 electroreceptors</b> and even more touch receptors. Adults have <b>no teeth</b>; horny pads grind the food.'] },
    tail: { slot: ['尾巴', 'Tail'], q: ['鴨嘴獸的尾巴像誰的？', 'Whose tail does a platypus have?'],
      opts: [['🐒', '猴子的捲尾巴', "A monkey's curly tail"], ['🦫', '海狸的扁尾巴', "A beaver's flat tail"], ['🐟', '魚的尾鰭', "A fish's tail fin"]],
      useQ: ['這條又扁又寬的尾巴拿來做什麼？', 'What is the flat, wide tail for?'],
      uses: [['🏊 用力甩，推著身體往前游', '🏊 Swishing hard to push forward'], ['🍔 存脂肪的倉庫', '🍔 A storeroom for fat'], ['🪝 勾住樹枝', '🪝 Hanging from branches']],
      fact: ['扁扁的尾巴裡存了很多<b>脂肪</b>，像倉庫，食物少的時候可以用。游泳主要靠<b>前腳划水</b>，尾巴和後腳幫忙轉彎。', 'The flat tail stores lots of <b>fat</b>, like a pantry for lean times. Swimming power comes from the <b>front feet</b>; the tail and back feet help steer.'] },
    feet: { slot: ['腳', 'Feet'], q: ['鴨嘴獸的腳像誰的？', 'Whose feet does a platypus have?'],
      opts: [['🐔', '雞的爪子', "A chicken's claws"], ['🐴', '馬的蹄', "A horse's hooves"], ['🦦', '水獺的蹼腳', "An otter's webbed feet"]],
      useQ: ['有蹼的前腳怎麼用？', 'How are the webbed front feet used?'],
      uses: [['🏊 在水裡划水；上岸時蹼往後摺，露出爪子挖洞', '🏊 Paddling in water; on land the webbing folds back so the claws can dig'], ['🦘 用來跳得很遠', '🦘 Jumping a long way'], ['🧗 用來爬樹', '🧗 Climbing trees']],
      fact: ['前腳的蹼比爪子還長，是划水的<b>槳</b>；上岸時蹼會<b>往後摺起來</b>，露出爪子，可以走路、在河岸挖洞。', 'The webbing on the front feet reaches past the claws and works like a <b>paddle</b>. On land it <b>folds back</b>, uncovering the claws for walking and digging burrows.'] },
    fur: { slot: ['毛皮', 'Fur'], q: ['鴨嘴獸身上穿什麼？', 'What does a platypus wear?'],
      opts: [['🦦', '像水獺一樣濃密的毛', 'Thick fur like an otter'], ['🦔', '刺蝟的刺', "A hedgehog's spines"], ['🐍', '蛇的鱗片', "A snake's scales"]],
      useQ: ['這身毛有什麼用？', 'What is the fur for?'],
      uses: [['🌈 讓牠變彩色', '🌈 Making it colourful'], ['🛡️ 刺傷敵人', '🛡️ Spiking enemies'], ['🧥 又密又防水，在冷水裡保暖', '🧥 Thick and waterproof, to stay warm in cold water']],
      fact: ['鴨嘴獸的毛<b>非常濃密</b>，外層防水、裡層保住一層空氣，在冰冷的河裡也能<b>保暖</b>。', 'Platypus fur is <b>very dense</b>: the outer layer is waterproof and the inner layer traps air, keeping it <b>warm</b> in icy rivers.'] },
  };
  const MIR_TEXT = {
    egg: { ico: '🥚', name: ['生蛋的哺乳動物', 'An egg-laying mammal'], q: ['鴨嘴獸是哺乳動物。牠的寶寶怎麼出生？', 'The platypus is a mammal. How are its babies born?'],
      opts: [['🥚 從蛋裡孵出來', '🥚 They hatch from eggs'], ['👶 直接從媽媽肚子生出來', '👶 They are born straight from mum'], ['🐸 先變成蝌蚪', '🐸 They start as tadpoles']],
      act: ['🥚 點蛋 3 下，幫寶寶孵出來', '🥚 Tap the egg 3 times to hatch it'],
      fact: ['鴨嘴獸媽媽在河岸的洞裡生下<b>小小的、軟軟的蛋</b>，抱著孵。會生蛋的哺乳動物只有鴨嘴獸和針鼴，叫做<b>單孔目</b>。', 'The mother lays <b>small, soft-shelled eggs</b> in a riverbank burrow and curls around them. Only the platypus and the echidnas lay eggs: they are the <b>monotremes</b>.'] },
    milk: { ico: '🍼', name: ['流汗式餵奶', 'Sweaty milk'], q: ['鴨嘴獸媽媽餵奶，少了一樣東西。是什麼？', 'A platypus mum feeds milk but is missing something. What?'],
      opts: [['👃 鼻子', '👃 A nose'], ['🍼 乳頭', '🍼 Nipples'], ['👂 耳朵', '👂 Ears']],
      act: ['🍼 點媽媽肚子上的奶斑 4 下', '🍼 Tap the milk patch on her belly 4 times'],
      fact: ['鴨嘴獸媽媽<b>沒有乳頭</b>。奶從肚子上兩塊皮膚的很多小孔<b>滲出來</b>，像流汗一樣，寶寶在毛上舔來喝。', 'Platypus mums have <b>no nipples</b>. Milk <b>seeps out</b> of many tiny pores in two patches of belly skin, like sweat, and the babies lap it up from the fur.'] },
    spur: { ico: '🦶', name: ['毒刺', 'The venom spur'], q: ['鴨嘴獸的毒刺長在哪裡？', "Where is the platypus's venom spur?"],
      opts: [['🦆 每一隻的嘴巴裡', '🦆 Inside every bill'], ['👩 母的前腳', "👩 On the female's front feet"], ['👨 公的後腳踝', "👨 On the male's back ankles"]],
      act: ['🔍 點後腳，看看毒刺', '🔍 Tap the back foot to see the spur'],
      fact: ['<b>公的</b>鴨嘴獸後腳踝有一根尖刺，連著毒腺。被刺到<b>非常非常痛</b>，牠們主要在繁殖季節跟別的公鴨嘴獸打架時用。看到野生鴨嘴獸<b>不要去抓</b>！', '<b>Male</b> platypuses have a sharp spur on each back ankle, linked to a venom gland. A sting is <b>extremely painful</b>; they mostly use it when fighting other males in the breeding season. <b>Never grab</b> a wild platypus!'] },
    chromo: { ico: '🧬', name: ['十條性染色體', 'Ten sex chromosomes'], q: ['人有 2 條性染色體（XX 或 XY）。鴨嘴獸有幾條？', 'People have 2 sex chromosomes (XX or XY). How many does a platypus have?'],
      opts: [['2 條', '2'], ['4 條', '4'], ['10 條', '10']],
      act: ['🧬 點一下，把染色體排成鏈', '🧬 Tap to line up the chromosomes'],
      fact: ['鴨嘴獸有 <b>10 條性染色體</b>（公的是 5 個 X、5 個 Y），細胞分裂時會<b>連成一條長鏈</b>。其中一條和<b>鳥類</b>決定性別的 Z 染色體有很多一樣的基因。', 'The platypus has <b>10 sex chromosomes</b> (five X and five Y in males) that <b>join into a long chain</b> when cells divide. One shares many genes with the Z chromosome that helps decide sex in <b>birds</b>.'] },
    glow: { ico: '🔦', name: ['紫外線螢光', 'UV glow'], q: ['用紫外線燈照鴨嘴獸的毛，會怎樣？', 'What happens when you shine ultraviolet light on platypus fur?'],
      opts: [['💡 發出藍綠色的光', '💡 It glows blue-green'], ['👻 變透明', '👻 It turns see-through'], ['🌑 什麼都沒變', '🌑 Nothing at all']],
      act: ['🔦 打開紫外線燈', '🔦 Switch on the UV light'],
      fact: ['2020 年，科學家用紫外線照博物館的鴨嘴獸標本，毛發出<b>藍綠色的螢光</b>！為什麼會這樣，<b>科學家還不知道</b>。紫外線燈會傷眼睛，不要拿來照眼睛。', 'In 2020 scientists shone UV light on museum platypuses and the fur glowed <b>blue-green</b>! <b>Nobody knows why yet</b>. UV lamps can hurt eyes, so never shine one at anyone’s eyes.'] },
    milkres: { ico: '🦠', name: ['奶水打細菌？', 'Milk vs. germs?'], q: ['科學家在鴨嘴獸的奶裡找到一種能對付細菌的蛋白質。現在可以拿來治病了嗎？', 'Scientists found a germ-fighting protein in platypus milk. Can doctors use it as a medicine now?'],
      opts: [['💊 可以，藥局就買得到', '💊 Yes, it is sold in pharmacies'], ['🔬 還不行，科學家正在研究', '🔬 Not yet: scientists are still studying it']],
      act: ['🔬 放到顯微鏡下看看', '🔬 Look under the microscope'],
      fact: ['2018 年，澳洲科學家在實驗室做出這種蛋白質，看清楚它<b>捲捲的形狀</b>（取名「秀蘭鄧波兒」）。科學家希望將來能幫忙研究對付<b>超級細菌</b>的新藥，但現在<b>還在研究</b>。', 'In 2018 Australian scientists made this protein in the lab and saw its <b>curly shape</b> (nicknamed the “Shirley Temple”). They hope it may one day help in the search for new medicines against <b>superbugs</b>, but it is <b>still being studied</b>.'] },
    venomres: { ico: '🧪', name: ['毒液和血糖', 'Venom and blood sugar'], q: ['鴨嘴獸毒液裡有一種幫忙控制血糖的荷爾蒙（GLP-1），比人的更不容易被分解。這代表什麼？', 'Platypus venom contains GLP-1, a hormone that helps control blood sugar, and it breaks down more slowly than ours. What does that mean?'],
      opts: [['🔬 科學家正在研究它能不能幫忙做糖尿病新藥', '🔬 Scientists are studying whether it could help make new diabetes medicines'], ['💊 糖尿病已經可以用鴨嘴獸毒液治好了', '💊 Platypus venom already cures diabetes'], ['🧃 喝鴨嘴獸毒液很健康', '🧃 Drinking platypus venom is healthy']],
      act: ['🧪 點試管看看', '🧪 Tap the test tube'],
      fact: ['2016 年的研究發現，鴨嘴獸和針鼴的 GLP-1 比較耐用、不容易被身體分解。科學家<b>正在研究</b>這能不能幫忙做出更好的糖尿病藥，<b>還不是藥</b>。毒液很危險，絕對不能碰！', 'A 2016 study found that platypus and echidna GLP-1 lasts longer before the body breaks it down. Scientists are <b>studying</b> whether this could help make better diabetes medicines; it is <b>not a medicine yet</b>. Venom is dangerous: never touch it!'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-platbill-records', []); if (!Array.isArray(records)) records = []; records = records.filter((k) => CARD[k]);
  let best = load('kidsci-platbill-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let built = load('kidsci-platbill-build', {}); if (typeof built !== 'object' || !built || Array.isArray(built)) built = {};
  let sessionTop = 0;   // 自動過關（測試用）也能解鎖下一關，但不存起來
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, Math.max(sessionTop, c.length ? Math.max(...c) + 1 : 0)); };
  const hg = { lv: 0, s: M.start(0), stage: 'ready', demo: false, auto: false, tries: 1, endT: 0, ptr: { on: false, x: 0, y: 0, t0: 0, px: 0, py: 0, moved: false }, keys: { l: false, r: false, u: false, d: false }, biteReq: false, surfReq: false, stars: 0, newBest: false, fresh: null, showRec: null, msg: null, msgT: 0, tick: 0, acc: 0, sn: null, flash: 0 };
  const bg = { stage: built.done ? 'done' : 'build', q: 0, step: 0, wrong: null, picked: null, taps: 0, uv: false, anim: 0, silly: null, sillyT: 0, done: { parts: 0, mir: 0 } };
  if (bg.stage === 'done') { bg.done.parts = 4; bg.done.mir = M.MIRACLES.length; }
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); hg.fresh = id; save('kidsci-platbill-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor();
        comp.threshold.value = -14; comp.ratio.value = 6;
        audio.out = a.createGain(); audio.out.gain.value = 0.6;
        audio.out.connect(comp).connect(a.destination);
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
  function burst(type, f0, f1, dur, gain, delay = 0, q = 0.8) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  const pop = (f = 520, g = 0.14) => tone('sine', f, f * 0.4, 0.18, g);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = () => { try { if (!reduce && navigator.vibrate) navigator.vibrate(30); } catch { /* 沒關係 */ } };
  function sfx(kind) {
    if (kind === 'tick') tone('square', 2200, 1800, 0.012, 0.035);
    else if (kind === 'bite') { burst('lowpass', 900, 200, 0.12, 0.3); tone('triangle', 260, 120, 0.1, 0.12); }
    else if (kind === 'catch') { tone('sine', 520, 1040, 0.12, 0.14); tone('sine', 780, 1560, 0.14, 0.1, 0.08); buzz(); }
    else if (kind === 'miss') tone('sine', 180, 90, 0.18, 0.12);
    else if (kind === 'spit') { burst('bandpass', 1400, 500, 0.18, 0.3, 0, 2); tone('square', 300, 140, 0.15, 0.05, 0.05); }
    else if (kind === 'flip') { burst('lowpass', 500, 120, 0.3, 0.45); tone('triangle', 140, 70, 0.25, 0.2); buzz(); }
    else if (kind === 'dart') burst('highpass', 3000, 1200, 0.15, 0.14);
    else if (kind === 'rise') { for (let i = 0; i < 5; i++) tone('sine', 300 + i * 120, 700 + i * 140, 0.08, 0.06, i * 0.07); }
    else if (kind === 'breathe') burst('bandpass', 800, 1600, 0.45, 0.22, 0, 1.2);
    else if (kind === 'chew') { burst('bandpass', 700, 400, 0.07, 0.18, 0, 3); burst('bandpass', 650, 380, 0.07, 0.15, 0.12, 3); }
    else if (kind === 'dive') { burst('lowpass', 1200, 200, 0.4, 0.25); tone('sine', 600, 200, 0.3, 0.06); }
    else if (kind === 'full') tone('square', 300, 300, 0.12, 0.05);
  }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  let cam = { s: 1, ox: 0, oy: 0 }, hudTop = 0, hudBot = 0;
  const VIEW = { x0: -500, x1: 500, y0: -320, y1: 320 };   // 拼裝奇蹟用的虛擬畫面
  function fit() {
    if (tab === 'hunt') {
      const sW = cw / M.W;
      if (sW * M.H + 122 <= ch) { hudTop = 66; hudBot = 56; cam = { s: sW, ox: 0, oy: hudTop + (ch - hudTop - hudBot - sW * M.H) / 2 }; }
      else { hudTop = 0; hudBot = 0; const s = Math.min(sW, ch / M.H); cam = { s, ox: (cw - s * M.W) / 2, oy: (ch - s * M.H) / 2 }; }
      return;
    }
    const w = VIEW.x1 - VIEW.x0, h = VIEW.y1 - VIEW.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (VIEW.x0 + w / 2) * s, oy: ch / 2 - (VIEW.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 400;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
  }
  function world() { const j = shake > 0 ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function text(str, x, y, { size = 13, color = '#fff', align = 'left', weight = 700, outline = 'rgba(4,14,26,.85)' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(str, x, y); }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  /** 飄出來的字：一樣的字合併，不一樣的往下錯開。x、y 是螢幕座標。 */
  function floatText(str, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1500); return; }
    const el = document.createElement('span');
    el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(x, 80, cw - 80)}px`; el.style.top = `${clamp(y, 50, ch - 50) + live.length * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1500);
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 420) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'bubble') { p.r += dt * 0.05 * (tab === 'hunt' ? 1 : 40); p.vx *= 1 - dt; p.vy *= 1 - dt; }
      else if (p.kind === 'confetti') { p.vy += (tab === 'hunt' ? 3 : 260) * dt; p.vx *= 1 - dt * 1.4; }
      else if (p.kind === 'spark' || p.kind === 'bit') { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; }
      else if (p.kind === 'drop') p.vy += (tab === 'hunt' ? 2 : 140) * dt;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'bubble') { ctx.strokeStyle = `rgba(220,245,255,${0.8 * a})`; ctx.lineWidth = p.r * 0.25; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#9ff6ff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (p.kind === 'bit') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#8a6a3c'; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.r, -p.r * 0.3, p.r * 2, p.r * 0.6); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'drop') { ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col || '#fff8e8'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 0.7, p.r, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y, k = 1) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 80; i++) { const a = rnd(-Math.PI, 0), v = rnd(2, 6) * k; puff(x + rnd(-0.5, 0.5) * k, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(0.06, 0.12) * k, rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 24; i++) { const a = rnd(6.28), v = rnd(1, 3) * k; puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(0.03, 0.07) * k, rnd(0.3, 0.8), '#fff3b0'); }
  }
  function bubbles(x, y, n, k = 1) { for (let i = 0; i < n; i++) puff(x + rnd(-0.3, 0.3) * k, y + rnd(-0.3, 0.3) * k, rnd(-0.5, 0.5) * k, rnd(-0.5, 0.5) * k, 'bubble', rnd(0.04, 0.1) * k, rnd(0.6, 1.4)); }

  // ---------- 玩法一：閉眼抓蝦 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(hg.lv);
  const PEBBLES = Array.from({ length: 140 }, () => ({ x: rnd(0.3, M.W - 0.3), y: rnd(0.3, M.H - 0.3), r: rnd(0.04, 0.16), c: Math.floor(rnd(4)), a: rnd(6.28) }));
  const WEEDS = Array.from({ length: 10 }, () => ({ x: rnd(0.4, M.W - 0.4), y: Math.random() < 0.5 ? rnd(0.15, 0.6) : rnd(M.H - 0.6, M.H - 0.15), n: 3 + Math.floor(rnd(3)), ph: rnd(6.28) }));
  function resetHunt() {
    Object.assign(hg, { s: M.start(hg.lv, hg.tries + Math.floor(Math.random() * 1000)), stage: 'ready', endT: 0, demo: false, auto: false, acc: 0, stars: 0, newBest: false, biteReq: false, surfReq: false, msg: null, msgT: 0, flash: 0 });
    hg.ptr.on = false; hg.keys = { l: false, r: false, u: false, d: false }; hg.sn = M.sense(hg.s);
    parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || hg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); hg.lv = i; hg.tries = 1; hg.showRec = null; resetHunt(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startHunt(demo = false) {
    if (hg.stage === 'play') return;
    ac(); if (hg.stage !== 'ready') resetHunt();
    hg.demo = !!demo; hg.stage = 'play'; hg.showRec = null; hg.fresh = null;
    sfx('dive'); bubbles(hg.s.x, hg.s.y, 14); renderPanel(); scrollToGame();
  }
  function retry() { if (hg.stage === 'play') return; hg.tries++; resetHunt(); startHunt(); }
  function demo() { if (hg.stage === 'play') return; resetHunt(); startHunt(true); }
  function bite() { if (hg.stage !== 'play' || hg.demo || hg.auto) return; ac(); hg.biteReq = true; }
  function surface() { if (hg.stage !== 'play' || hg.demo || hg.auto) return; ac(); hg.surfReq = true; }
  function say(key) { hg.msg = key; hg.msgT = 2.6; }
  function finish(res) {
    const s = hg.s; hg.endT = 0; hg.ptr.on = false; hg.keys = { l: false, r: false, u: false, d: false };
    const p = sp(s.x, s.y);
    if (res === 'win') {
      hg.stage = 'win'; hg.stars = M.stars(s);
      confetti(s.x, s.y - 0.4, 1); ding(); setTimeout(ding, 240); setTimeout(() => pop(1560, 0.1), 480);
      floatText(T('吃飽了！', 'Full tummy!'), p.x, p.y - 50, true);
      if (hg.auto) sessionTop = Math.max(sessionTop, hg.lv + 1);
      if (!hg.demo && !hg.auto) {
        hg.newBest = hg.stars > (best[hg.lv] || 0);
        if (hg.newBest) { best[hg.lv] = hg.stars; save('kidsci-platbill-stars', best); }
        if (lvNow().id === 'pool') unlock('bill');
        if (lvNow().id === 'shrimp') unlock('pouch');
        if (lvNow().id === 'night') unlock('night');
      }
    } else {
      hg.stage = 'fail'; hg.result = res; shake = 0.5;
      if (res === 'air') hg.s = { ...s, mode: 'surface' };   // 咕嚕咕嚕衝上水面
      if (res === 'air') { bubbles(s.x, s.y, 40, 1.4); for (let i = 0; i < 3; i++) tone('sine', 500 - i * 80, 120, 0.25, 0.12, i * 0.18); floatText(T('咳咳咳！', 'Cough cough!'), p.x, p.y - 40, true); }
      else { tone('sine', 600, 200, 0.6, 0.14); floatText(lvNow().id === 'night' ? T('🌅 天亮了', '🌅 Sunrise') : T('⏰ 時間到', '⏰ Time up'), p.x, p.y - 40, true); }
      try { if (!reduce && navigator.vibrate) navigator.vibrate([80, 50, 120]); } catch { /* 沒關係 */ }
      if (!hg.demo && !hg.auto) unlock('adl');
    }
    renderPanel();
  }
  const sp = (x, y) => ({ x: sx(x), y: sy(y) });
  function huntInput() {
    if (hg.demo || hg.auto) return M.autopilot(hg.s);
    const inp = { bite: hg.biteReq, surface: hg.surfReq };
    if (hg.ptr.on) { inp.tx = hg.ptr.x; inp.ty = hg.ptr.y; }
    else { inp.turn = (hg.keys.r ? 1 : 0) - (hg.keys.l ? 1 : 0); inp.fwd = hg.keys.u; inp.sneak = hg.keys.d; }
    return inp;
  }
  function stepHunt(dt) {
    stepParts(dt);
    hg.msgT = Math.max(0, hg.msgT - dt); hg.flash = Math.max(0, hg.flash - dt);
    if (hg.stage === 'play') {
      hg.acc += dt;
      let inp = huntInput(); hg.biteReq = false; hg.surfReq = false;
      while (hg.acc >= DT && hg.stage === 'play') {
        hg.acc -= DT;
        const before = hg.s;
        hg.s = M.step(hg.s, inp, DT);
        inp = { ...inp, bite: false, surface: false };
        if (hg.demo || hg.auto) inp = M.autopilot(hg.s);
        const s = hg.s;
        for (const e of s.ev) {
          const [k, a, b, c] = e.split(':');
          if (k === 'bite') { sfx('bite'); const t = M.tip(s); bubbles(t.x, t.y, 4, 0.6); }
          else if (k === 'catch') { sfx('catch'); const x = +b, y = +c; for (let i = 0; i < 16; i++) { const an = rnd(6.28), v = rnd(0.5, 2); puff(x, y, Math.cos(an) * v, Math.sin(an) * v, 'spark', rnd(0.03, 0.06), rnd(0.3, 0.7)); } const p = sp(x, y); floatText(`+1 ${a === 'shrimp' ? '🦐' : a === 'yabby' ? '🦞' : '🐛'}`, p.x, p.y - 30); say('catch'); }
          else if (k === 'miss') { sfx('miss'); hg.missN = (hg.missN || 0) + 1; say('miss'); }
          else if (k === 'spit') { sfx('spit'); const t = M.tip(s); for (let i = 0; i < 8; i++) puff(t.x, t.y, Math.cos(s.a) * rnd(1, 3) + rnd(-1, 1), Math.sin(s.a) * rnd(1, 3) + rnd(-1, 1), 'bit', rnd(0.05, 0.1), 0.8); const p = sp(t.x, t.y); floatText(T('呸！樹枝', 'Ptooey! A stick'), p.x, p.y - 30); say('spit'); }
          else if (k === 'flip') { sfx('flip'); shake = 0.25; const t = M.tip(s); for (let i = 0; i < 12; i++) puff(t.x, t.y, rnd(-1.5, 1.5), rnd(-1.5, 1.5), 'bit', rnd(0.04, 0.09), 0.7, '#6d6a62'); say('flip'); }
          else if (k === 'dart') { sfx('dart'); if (!hg.demo && !hg.auto) say('dart'); }
          else if (k === 'full') { sfx('full'); say('full'); }
          else if (k === 'rise') { sfx('rise'); bubbles(s.x, s.y, 10); }
          else if (k === 'breathe') { sfx('breathe'); hg.flash = 0.35; }
          else if (k === 'chew') { sfx('chew'); const p = sp(s.x, s.y); floatText(T('嚼嚼～', 'Munch~'), p.x + rnd(-30, 30), p.y - 46); }
          else if (k === 'dive') { sfx('dive'); bubbles(s.x, s.y, 12); }
        }
        if (s.mode === 'dive' && Math.random() < DT * 1.2) bubbles(s.x - Math.cos(s.a) * 0.4, s.y - Math.sin(s.a) * 0.4, 1, 0.6);
        if (before.air >= 10 && s.air < 10 && s.mode === 'dive') { tone('square', 880, 880, 0.08, 0.05); tone('square', 880, 880, 0.08, 0.05, 0.16); }
        if (s.res) { finish(s.res); break; }
      }
      // 電訊號的「滴答」：越強越密（像金屬探測器）
      hg.sn = M.sense(hg.s);
      if (hg.s.mode === 'dive' || hg.s.mode === 'lunge') {
        const b = M.bar(hg.sn.e);
        if (b > 0.12) { hg.tick += dt * (1.5 + 22 * b * b); if (hg.tick >= 1) { hg.tick = 0; sfx('tick'); } }
      }
    } else { hg.endT += dt; hg.sn = M.sense(hg.s); }
    updateHunt();
  }
  // ---------- 畫閉眼抓蝦 ----------
  function drawShrimp(x, y, ang, k, col, alpha = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = alpha;
    ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 0.025 * k;
    ctx.beginPath(); ctx.ellipse(0, 0, 0.22 * k, 0.09 * k, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-0.2 * k, 0); ctx.lineTo(-0.34 * k, -0.08 * k); ctx.lineTo(-0.34 * k, 0.08 * k); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0.2 * k, -0.03 * k); ctx.quadraticCurveTo(0.42 * k, -0.2 * k, 0.5 * k, -0.18 * k); ctx.moveTo(0.2 * k, 0.03 * k); ctx.quadraticCurveTo(0.42 * k, 0.2 * k, 0.5 * k, 0.18 * k); ctx.stroke();
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function drawLarva(x, y, ph, k, col, alpha = 1) {
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = alpha; ctx.fillStyle = col;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc((i - 1.5) * 0.09 * k, Math.sin(ph + i) * 0.03 * k, (0.07 - i * 0.008) * k, 0, 7); ctx.fill(); }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function drawCray(x, y, ang, k, col, alpha = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = alpha; ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(0, 0, 0.2 * k, 0.1 * k, 0, 0, 7); ctx.fill();
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(0.28 * k, s * 0.12 * k, 0.1 * k, 0.05 * k, s * 0.4, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-0.18 * k, 0); ctx.lineTo(-0.32 * k, -0.07 * k); ctx.lineTo(-0.32 * k, 0.07 * k); ctx.closePath(); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function drawStone(it, alpha = 1) {
    const r = 0.42;
    ctx.save(); ctx.globalAlpha = alpha;
    if (it.flipped) { ctx.translate(it.x + 0.45, it.y + 0.25); ctx.rotate(0.6); }
    else ctx.translate(it.x, it.y);
    ctx.fillStyle = it.flipped ? '#5c6168' : '#4a5058';
    ctx.beginPath(); for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.283, rr = r * (0.85 + 0.15 * Math.sin(k * 2.3 + it.id)); ctx.lineTo(Math.cos(a) * rr * 1.15, Math.sin(a) * rr * 0.85); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.ellipse(-0.1, -0.1, 0.18, 0.1, -0.4, 0, 7); ctx.fill();
    ctx.restore(); ctx.globalAlpha = 1;
    if (it.flipped) { ctx.fillStyle = 'rgba(20,14,8,.5)'; ctx.beginPath(); ctx.ellipse(it.x, it.y, 0.38, 0.28, 0, 0, 7); ctx.fill(); }
  }
  function drawPlatypus(s, k = 1, surf = 0) {
    const h = M.headAng(s), sw = h - s.a, paddle = s.mode === 'dive' || s.mode === 'lunge' ? Math.sin(time * (6 + s.v * 4)) : Math.sin(time * 2) * 0.3;
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.a); ctx.scale(k, k);
    // 影子
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0.05 + surf * 0.15, 0.08 + surf * 0.2, 0.75, 0.38, 0, 0, 7); ctx.fill();
    // 後腳和前腳（有蹼）
    const foot = (fx, fy, ang, big) => { ctx.save(); ctx.translate(fx, fy); ctx.rotate(ang); ctx.fillStyle = '#3b2f2a'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-0.05 * big, 0.2 * big); ctx.quadraticCurveTo(0.08 * big, 0.26 * big, 0.2 * big, 0.18 * big); ctx.closePath(); ctx.fill(); ctx.restore(); };
    foot(-0.32, 0.26, 0.9 + paddle * 0.2, 0.8); foot(-0.32, -0.26, Math.PI - 0.9 - paddle * 0.2, 0.8);
    foot(0.28, 0.28, 0.3 + paddle * 0.6, 1.1); foot(0.28, -0.28, Math.PI - 0.3 - paddle * 0.6, 1.1);
    // 尾巴（海狸般扁扁的）
    ctx.fillStyle = '#4e3423'; ctx.beginPath(); ctx.ellipse(-0.68, 0, 0.34, 0.2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 0.02; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-0.9, i * 0.06); ctx.lineTo(-0.48, i * 0.06); ctx.stroke(); }
    // 身體
    const g = ctx.createRadialGradient(0.05, -0.08, 0.05, 0, 0, 0.6); g.addColorStop(0, '#a07048'); g.addColorStop(1, '#6b4429');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 0.56, 0.32, 0, 0, 7); ctx.fill();
    // 頭（和嘴一起左右擺）
    ctx.translate(0.45, 0); ctx.rotate(sw);
    ctx.fillStyle = '#7d5232'; ctx.beginPath(); ctx.ellipse(0.08, 0, 0.2, 0.19, 0, 0, 7); ctx.fill();
    // 嘴：軟軟的、扁扁的
    ctx.fillStyle = '#39424d'; ctx.beginPath(); ctx.moveTo(0.2, -0.14); ctx.quadraticCurveTo(0.56, -0.2, 0.6, 0); ctx.quadraticCurveTo(0.56, 0.2, 0.2, 0.14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.ellipse(0.4, -0.04, 0.14, 0.05, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#1d232a'; ctx.beginPath(); ctx.arc(0.5, -0.04, 0.02, 0, 7); ctx.arc(0.5, 0.04, 0.02, 0, 7); ctx.fill();
    // 眼睛：潛水時閉著（一條線），浮上來才張開
    ctx.strokeStyle = '#1a120c'; ctx.fillStyle = '#1a120c'; ctx.lineWidth = 0.025;
    for (const y of [-0.13, 0.13]) {
      if (surf > 0.5) { ctx.beginPath(); ctx.arc(0.1, y, 0.03, 0, 7); ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(0.06, y); ctx.lineTo(0.14, y); ctx.stroke(); }
    }
    ctx.restore();
  }
  function drawHunt() {
    const s = hg.s, sn = hg.sn || M.sense(s), lv = lvNow();
    const surf = s.mode === 'surface' ? 1 : s.mode === 'rise' ? 1 - s.mt / M.RISE_T : s.mode === 'sink' ? s.mt / M.SINK_T : 0;
    // 岸邊（整個畫面先塗成草地）
    screen();
    ctx.fillStyle = '#1f3a24'; ctx.fillRect(0, 0, cw, ch);
    const night = lv.id === 'night' ? clamp(1 - Math.abs(s.t / lv.time - 0.5) * 2, 0, 1) : 0.6;
    world();
    // 河水和河底
    const g = ctx.createLinearGradient(0, 0, 0, M.H); g.addColorStop(0, '#2c4a46'); g.addColorStop(1, '#22383a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(0, 0, M.W, M.H, 0.5); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, M.W, M.H, 0.5); ctx.clip();
    const pc = ['#3d4a42', '#4a5045', '#36423f', '#55584c'];
    for (const p of PEBBLES) { ctx.fillStyle = pc[p.c]; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 1.3, p.r, p.a, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#2f5a3a'; ctx.lineWidth = 0.05; ctx.lineCap = 'round';
    for (const w of WEEDS) for (let i = 0; i < w.n; i++) { const a = -1.57 + (i - w.n / 2) * 0.35 + Math.sin(time * 1.2 + w.ph + i) * 0.15; ctx.beginPath(); ctx.moveTo(w.x, w.y); ctx.quadraticCurveTo(w.x + Math.cos(a) * 0.25, w.y + 0.1, w.x + Math.cos(a) * 0.45, w.y + Math.sin(a) * 0.15); ctx.stroke(); }
    for (const it of s.items) if (it.stone) drawStone(it);
    // 閉著眼睛：整片暗下來，只有嘴巴附近「摸得到」
    const t = M.tip(s);
    if (surf < 1) {
      const dk = ctx.createRadialGradient(t.x, t.y, 0.6, t.x, t.y, 3.2);
      const base = 0.42 + 0.2 * night;
      dk.addColorStop(0, `rgba(2,8,16,${base * 0.2 * (1 - surf)})`); dk.addColorStop(1, `rgba(2,8,16,${base * (1 - surf)})`);
      ctx.fillStyle = dk; ctx.fillRect(0, 0, M.W, M.H);
    }
    // 腦中的畫面：⚡ 電（藍綠色的光）和 〰 水波（白色的圈）
    if (s.mode !== 'surface') {
      ctx.globalCompositeOperation = 'lighter';
      for (const it of s.items) {
        const c = sn.each.find((q) => q.id === it.id); if (!c) continue;
        const ae = clamp((c.e - 0.02) * 2.6, 0, 1) * (1 - surf);
        if (ae > 0.01) {
          const R = 0.45 + 0.35 * ae;
          const rg = ctx.createRadialGradient(it.x, it.y, 0, it.x, it.y, R);
          rg.addColorStop(0, `rgba(140,255,240,${ae})`); rg.addColorStop(0.5, `rgba(80,230,220,${ae * 0.45})`); rg.addColorStop(1, 'rgba(80,230,220,0)');
          ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(it.x, it.y, R, 0, 7); ctx.fill();
          if (c.e > 0.25 && (s.mode === 'dive' || s.mode === 'lunge')) {   // 嘴巴「接收到」：一條閃閃的電線
            ctx.strokeStyle = `rgba(160,255,245,${0.35 * ae})`; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(t.x, t.y);
            for (let k = 1; k <= 5; k++) { const f = k / 5; ctx.lineTo(mix(t.x, it.x, f) + (k < 5 ? rnd(-0.08, 0.08) : 0), mix(t.y, it.y, f) + (k < 5 ? rnd(-0.08, 0.08) : 0)); }
            ctx.stroke();
          }
        }
        const am = clamp((c.m - 0.03) * 1.6, 0, 0.8) * (1 - surf);
        if (am > 0.02) {
          ctx.strokeStyle = `rgba(235,245,255,${am})`; ctx.lineWidth = 0.035;
          for (let r = 0; r < 2; r++) { const ph = ((time * 1.1 + it.ph + r * 0.5) % 1); ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.arc(it.x, it.y, 0.15 + ph * 0.7, 0, 7); ctx.stroke(); }
          ctx.globalAlpha = 1;
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      // 很近的時候，「感覺」得出牠的樣子
      for (const it of s.items) {
        const c = sn.each.find((q) => q.id === it.id); if (!c) continue;
        const near = it.kind === 'twig' ? clamp((c.m - 0.35) * 2.5, 0, 0.8) : clamp((c.e - 0.3) * 2.2, 0, 0.9);
        if (near <= 0.02) continue;
        if (it.kind === 'twig') { ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.ph); ctx.globalAlpha = near; ctx.strokeStyle = '#a58556'; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(-0.35, 0); ctx.lineTo(0.35, 0); ctx.moveTo(0.1, 0); ctx.lineTo(0.25, -0.15); ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1; }
        else if (it.kind === 'shrimp') drawShrimp(it.x, it.y, it.dir, 1, '#bff9f2', near);
        else if (it.kind === 'yabby') drawCray(it.x, it.y, it.dir, 1, '#bff9f2', near);
        else drawLarva(it.x, it.y, time * 4 + it.ph, 1, '#bff9f2', near);
      }
    }
    // 樹枝在水面上漂（浮上來時看得到）
    if (surf > 0) for (const it of s.items) if (it.kind === 'twig') { ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.ph); ctx.globalAlpha = surf; ctx.strokeStyle = '#8a6a3c'; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(-0.35, 0); ctx.lineTo(0.35, 0); ctx.moveTo(0.1, 0); ctx.lineTo(0.25, -0.15); ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1; }
    // 浮到水面：亮亮的水面、漣漪
    if (surf > 0) {
      ctx.fillStyle = `rgba(150,205,230,${0.22 * surf})`; ctx.fillRect(0, 0, M.W, M.H);
      ctx.strokeStyle = `rgba(230,250,255,${0.6 * surf})`; ctx.lineWidth = 0.04;
      for (let r = 0; r < 3; r++) { const ph = (time * 0.6 + r / 3) % 1; ctx.globalAlpha = (1 - ph) * surf; ctx.beginPath(); ctx.ellipse(s.x, s.y, 0.7 + ph * 1.6, 0.5 + ph * 1.1, s.a, 0, 7); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    // 手指的位置（游過去的目標）
    if (hg.stage === 'play' && hg.ptr.on && s.mode === 'dive') {
      const d = Math.hypot(hg.ptr.x - s.x, hg.ptr.y - s.y), fast = Math.min(M.VMAX, d * 1.5) > M.SCARE_V;
      ctx.strokeStyle = fast ? 'rgba(255,170,90,.8)' : 'rgba(140,255,200,.85)'; ctx.lineWidth = 0.04; ctx.setLineDash([0.12, 0.1]);
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(hg.ptr.x, hg.ptr.y); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(hg.ptr.x, hg.ptr.y, 0.22 + 0.04 * Math.sin(time * 8), 0, 7); ctx.stroke();
    }
    drawParts();
    drawPlatypus(s, 1 + 0.18 * surf, surf);
    // 嘴巴左右比一比：箭頭指向電訊號比較強的那一邊
    const sd = M.side(sn);
    if (sd && (s.mode === 'dive' || s.mode === 'lunge') && hg.stage === 'play') {
      const b = M.bar(sn.e), a = t.h + sd * 1.25, r = 0.42;
      ctx.strokeStyle = `rgba(120,255,240,${0.45 + 0.5 * b})`; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 0.06;
      ctx.beginPath(); ctx.arc(t.x, t.y, r, t.h + sd * 0.4, a, sd < 0); ctx.stroke();
      const ex = t.x + Math.cos(a) * r, ey = t.y + Math.sin(a) * r, ta = a + sd * Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(ex + Math.cos(ta) * 0.14, ey + Math.sin(ta) * 0.14); ctx.lineTo(ex + Math.cos(ta + 2.4) * 0.12, ey + Math.sin(ta + 2.4) * 0.12); ctx.lineTo(ex + Math.cos(ta - 2.4) * 0.12, ey + Math.sin(ta - 2.4) * 0.12); ctx.fill();
    }
    // 換氣時一閃
    if (hg.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${hg.flash})`; ctx.fillRect(0, 0, M.W, M.H); }
    ctx.restore();
    // 天亮前後（最後一關）：天色
    if (lv.id === 'night' && s.t / lv.time > 0.8) { ctx.fillStyle = `rgba(255,170,90,${(s.t / lv.time - 0.8) * 0.6})`; ctx.fillRect(0, 0, M.W, M.H); }
    huntHud();
  }
  function bar(x, y, w, h, f, col, back = '#0b1626') {
    ctx.fillStyle = back; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
    if (f > 0.005) { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * f), h, h / 2); ctx.fill(); }
  }
  /** 上面：空氣、頰囊、吃到幾隻、時間；下面：⚡ 電和 〰 水波。 */
  function huntHud() {
    screen();
    const s = hg.s, lv = lvNow(), sn = hg.sn || M.sense(s);
    const small = cw < 420, fs = small ? 12 : 13.5;
    // 上面的框
    const w1 = small ? Math.min(cw - 70, 230) : 250, x0 = 8, y0 = 8, rowH = small ? 19 : 21;
    const me = sp(s.x, s.y), behind = (x, y, w, h) => me.x > x - 40 && me.x < x + w + 40 && me.y > y - 30 && me.y < y + h + 30;
    ctx.globalAlpha = behind(x0, y0, w1, rowH * 2 + 14) ? 0.45 : 1;
    ctx.fillStyle = 'rgba(5,14,26,.78)'; ctx.beginPath(); ctx.roundRect(x0, y0, w1, rowH * 2 + 14, 12); ctx.fill();
    const lowAir = s.air < 10 && hg.stage === 'play';
    text('🫧', x0 + 8, y0 + 7 + rowH / 2, { size: fs + 1, outline: null });
    const bw = w1 - (small ? 86 : 96);
    bar(x0 + 30, y0 + 7 + rowH / 2 - 5, bw, 10, s.air / M.AIR, lowAir ? `rgba(255,${90 + 60 * Math.sin(time * 12)},80,1)` : '#7fd8ff');
    text(`${Math.ceil(s.air)}${T(' 秒', 's')}`, x0 + 36 + bw, y0 + 7 + rowH / 2, { size: fs, color: lowAir ? '#ff9b8a' : '#e8f4ff' });
    // 頰囊
    const ry = y0 + 7 + rowH * 1.5;
    text(T('頰囊', 'Pouch'), x0 + 8, ry, { size: fs - 1, color: '#c6d3e0', outline: null });
    const px0 = x0 + (lang ? 60 : 44), dot = small ? 6 : 7;
    for (let i = 0; i < lv.pouch; i++) { ctx.beginPath(); ctx.arc(px0 + i * (dot * 2 + 3), ry, dot, 0, 7); ctx.fillStyle = i < s.pouch ? '#ffb36b' : '#24384d'; ctx.fill(); }
    const full = s.pouch >= lv.pouch && hg.stage === 'play';
    const eatX = px0 + lv.pouch * (dot * 2 + 3) + 6;
    text(`${T('吃到', 'Ate')} ${s.eaten}/${lv.need}`, Math.max(eatX, x0 + w1 - (small ? 74 : 84)), ry, { size: fs, color: full ? '#ffd34d' : '#fff' });
    // 時間（有時間限制的關卡）
    if (lv.time) {
      const left = Math.max(0, lv.time - s.t);
      const str = lv.id === 'night' ? (() => { const h = 20 + (s.t / lv.time) * 10, hh = Math.floor(h) % 24, mm = Math.floor((h % 1) * 6) * 10; return `🌙 ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`; })() : `⏱ ${Math.ceil(left)}`;
      const tw = small ? 74 : 84, tx = x0 + w1 + 6;
      if (tx + tw < cw - 56) { ctx.fillStyle = 'rgba(5,14,26,.78)'; ctx.beginPath(); ctx.roundRect(tx, y0, tw, 30, 12); ctx.fill(); text(str, tx + tw / 2, y0 + 15, { size: fs, align: 'center', color: left < 15 ? '#ff9b8a' : '#fff' }); }
      else text(str, x0 + w1 - 8, y0 + rowH * 2 + 26, { size: fs, align: 'right', color: left < 15 ? '#ff9b8a' : '#fff' });
    }
    // 下面的框：嘴巴收到的訊號
    const bh = small ? 44 : 50, by = ch - bh - 8, w2 = small ? Math.min(cw - 16, 250) : 270, bx = 8;
    ctx.globalAlpha = behind(bx, by, w2, bh) ? 0.45 : 1;
    ctx.fillStyle = 'rgba(5,14,26,.78)'; ctx.beginPath(); ctx.roundRect(bx, by, w2, bh, 12); ctx.fill();
    const lab = lang ? (small ? 70 : 78) : (small ? 56 : 66), sbw = w2 - lab - 14;
    const be = M.bar(sn.e), bm = M.bar(sn.m * 0.8);
    text(T('⚡ 電', '⚡ Buzz'), bx + 8, by + bh * 0.3, { size: fs, color: '#9ff6ee', outline: null });
    bar(bx + lab, by + bh * 0.3 - 5, sbw, 10, be, be > 0.75 ? '#c8fff8' : '#4fd9cc');
    text(T('〰 水波', '〰 Ripple'), bx + 8, by + bh * 0.72, { size: fs, color: '#e8eef6', outline: null });
    bar(bx + lab, by + bh * 0.72 - 5, sbw, 10, bm, '#c9d4e2');
    if (be > 0.75 && hg.stage === 'play' && (s.mode === 'dive') && Math.sin(time * 14) > 0) text(T('咬！', 'Bite!'), bx + lab + sbw - 4, by + bh * 0.3, { size: fs + 1, color: '#fff36b', align: 'right' });
    ctx.globalAlpha = 1;
    world();
  }

  // ---------- 玩法二：拼裝奇蹟 ----------
  const PARTS = M.PARTS, MIRS = M.MIRACLES;
  const curPart = () => PARTS[Math.min(bg.q, PARTS.length - 1)];
  const curMir = () => MIRS[Math.min(bg.q, MIRS.length - 1)];
  function partDone(id) { return bg.stage !== 'build' || PARTS.findIndex((p) => p.id === id) < bg.q || (PARTS[bg.q]?.id === id && bg.step > 0); }
  function pickPart(i) {
    if (bg.stage !== 'build' || bg.step !== 0) return;
    ac(); const P = curPart();
    if (i === P.ok) { bg.step = 1; bg.wrong = null; bg.picked = i; bg.silly = null; snapPart(P.id); }
    else { bg.wrong = i; bg.silly = { slot: P.id, emoji: PART_TEXT[P.id].opts[i][0] }; bg.sillyT = 1.6; tone('square', 240, 160, 0.2, 0.06); burst('bandpass', 600, 900, 0.25, 0.12, 0.05, 4); }
    renderPanel();
  }
  function pickUse(i) {
    if (bg.stage !== 'build' || bg.step !== 1) return;
    ac(); const P = curPart();
    if (i === P.use) { bg.step = 2; bg.wrong = null; bg.picked = i; ding(); bg.done.parts = Math.max(bg.done.parts, bg.q + 1); const at = slotPos(P.id); for (let k = 0; k < 18; k++) { const a = rnd(6.28), v = rnd(60, 200); puff(at.x, at.y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(3, 6), rnd(0.4, 0.8), '#fff3b0'); } }
    else { bg.wrong = i; tone('sine', 300, 180, 0.2, 0.1); }
    renderPanel();
  }
  function snapPart(id) {
    tone('triangle', 900, 300, 0.12, 0.14); burst('highpass', 3000, 1500, 0.08, 0.2); buzz();
    const at = slotPos(id); for (let k = 0; k < 14; k++) { const a = rnd(6.28), v = rnd(40, 160); puff(at.x, at.y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(3, 6), rnd(0.3, 0.6), '#9ff6ff'); }
  }
  function pickAns(i) {
    if (bg.stage !== 'mir' || bg.step !== 0) return;
    ac(); const m = curMir();
    if (i === m.ok) { bg.step = 1; bg.wrong = null; bg.picked = i; bg.taps = 0; pop(760, 0.1); }
    else { bg.wrong = i; tone('sine', 300, 180, 0.2, 0.1); }
    renderPanel();
  }
  function act() {
    if (bg.stage !== 'mir' || bg.step !== 1) return;
    ac(); const m = curMir(); bg.taps++; bg.anim = 0;
    const id = m.id, B = PLAT;
    if (id === 'egg') { tone('triangle', 700 + bg.taps * 120, 500, 0.08, 0.12); for (let k = 0; k < 5; k++) puff(B.x - 40, B.y + 150, rnd(-80, 80), rnd(-120, -20), 'bit', rnd(4, 8), 0.7, '#f3e7c8'); }
    else if (id === 'milk') { pop(600 + bg.taps * 80, 0.08); for (let k = 0; k < 6; k++) puff(B.x - 20 + rnd(-40, 40), B.y + 70, rnd(-20, 20), rnd(10, 40), 'drop', rnd(4, 7), 1.2, '#fff8e8'); }
    else if (id === 'glow') { bg.uv = !bg.uv; tone('sine', 200, 1200, 0.3, 0.08); }
    else { tone('sine', 500, 1000, 0.18, 0.1); }
    if (bg.taps >= m.taps) {
      bg.step = 2; const card = m.card || m.id;
      if (card === 'research' && id === 'milkres') { /* 兩題都答完才拿卡 */ } else { const got = unlock(card); if (got) { ding(); setTimeout(() => pop(1560, 0.1), 220); } }
      bg.done.mir = Math.max(bg.done.mir, bg.q + 1);
      confetti(B.x + 40, B.y - 60, 60);
    }
    renderPanel();
  }
  function nextQ() {
    ac();
    if (bg.stage === 'build') {
      if (bg.step !== 2) return;
      if (bg.q < PARTS.length - 1) { bg.q++; bg.step = 0; bg.wrong = null; bg.picked = null; }
      else { bg.stage = 'mir'; bg.q = 0; bg.step = 0; bg.wrong = null; bg.picked = null; confetti(PLAT.x, PLAT.y - 120, 70); ding(); }
    } else if (bg.stage === 'mir') {
      if (bg.step !== 2) return;
      bg.uv = false;
      if (bg.q < MIRS.length - 1) { bg.q++; bg.step = 0; bg.wrong = null; bg.picked = null; bg.taps = 0; }
      else { bg.stage = 'done'; built.done = true; save('kidsci-platbill-build', built); confetti(PLAT.x, PLAT.y - 150, 90); ding(); setTimeout(ding, 260); }
    }
    pop(620, 0.08); renderPanel();
  }
  function resetBuild() { Object.assign(bg, { stage: 'build', q: 0, step: 0, wrong: null, picked: null, taps: 0, uv: false, silly: null }); parts.length = 0; renderPanel(); }
  function stepBuild(dt) { stepParts(dt); bg.anim += dt; bg.sillyT = Math.max(0, bg.sillyT - dt); if (bg.sillyT <= 0) bg.silly = null; updateBuild(); }
  // ---------- 畫拼裝奇蹟（側面） ----------
  const PLAT = { x: -40, y: 20 };
  function slotPos(id) {
    const B = PLAT;
    if (id === 'bill') return { x: B.x + 300, y: B.y - 30 };
    if (id === 'tail') return { x: B.x - 270, y: B.y + 10 };
    if (id === 'feet') return { x: B.x + 10, y: B.y + 95 };
    return { x: B.x, y: B.y - 10 };
  }
  function sideBill(x, y, k = 1) {
    ctx.fillStyle = '#3a434e';
    ctx.beginPath(); ctx.moveTo(x - 30 * k, y - 26 * k); ctx.quadraticCurveTo(x + 90 * k, y - 40 * k, x + 135 * k, y - 8 * k); ctx.quadraticCurveTo(x + 140 * k, y + 8 * k, x + 120 * k, y + 12 * k); ctx.quadraticCurveTo(x + 50 * k, y + 22 * k, x - 30 * k, y + 22 * k); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#262c33'; ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.moveTo(x - 20 * k, y + 2 * k); ctx.quadraticCurveTo(x + 70 * k, y + 2 * k, x + 128 * k, y + 2 * k); ctx.stroke();
    ctx.fillStyle = '#1d232a'; ctx.beginPath(); ctx.ellipse(x + 100 * k, y - 20 * k, 5 * k, 3 * k, 0, 0, 7); ctx.fill();
  }
  function sideTail(x, y) {
    ctx.fillStyle = bg.uv ? '#5ff5e0' : '#4e3423';
    ctx.beginPath(); ctx.moveTo(x + 90, y - 50); ctx.quadraticCurveTo(x - 110, y - 60, x - 120, y + 5); ctx.quadraticCurveTo(x - 110, y + 55, x + 90, y + 45); ctx.closePath(); ctx.fill();
    if (!bg.uv) { ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 2; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(x - 90, y + i * 12); ctx.lineTo(x + 70, y + i * 12); ctx.stroke(); } }
  }
  function sideFoot(x, y, front) {
    ctx.fillStyle = '#3b2f2a';
    ctx.beginPath(); ctx.moveTo(x - 14, y - 30); ctx.lineTo(x + 14, y - 30); ctx.lineTo(x + 12, y); ctx.quadraticCurveTo(x + (front ? 52 : 40), y + 8, x + (front ? 50 : 40), y + 22); ctx.quadraticCurveTo(x + 10, y + 26, x - 28, y + 22); ctx.quadraticCurveTo(x - 26, y + 8, x - 12, y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5b4a40'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x - 20 + i * 20, y + 22); ctx.stroke(); }
  }
  function dashedSlot(x, y, w, h, on, label) {
    ctx.save(); ctx.setLineDash([10, 8]); ctx.lineWidth = 3; ctx.strokeStyle = on ? `rgba(255,211,77,${0.6 + 0.4 * Math.sin(time * 6)})` : 'rgba(200,220,240,.4)';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, 20); ctx.stroke(); ctx.restore();
    ctx.font = `800 ${on ? 40 : 30}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = on ? '#ffd34d' : 'rgba(200,220,240,.5)'; ctx.fillText(label, x, y);
  }
  function drawSidePlat() {
    const B = PLAT, P = curPart(), cur = bg.stage === 'build' && bg.step === 0 ? P.id : null;
    const hasFur = partDone('fur'), hasBill = partDone('bill'), hasTail = partDone('tail'), hasFeet = partDone('feet');
    const furCol = bg.uv ? '#5ff5e0' : '#7a5034';
    if (bg.uv) { ctx.shadowColor = '#5ff5e0'; ctx.shadowBlur = 40 * cam.s; }
    // 尾巴
    if (hasTail) sideTail(B.x - 250, B.y + 10); else dashedSlot(B.x - 270, B.y + 10, 190, 100, cur === 'tail', '?');
    // 後腳、前腳
    if (hasFeet) { sideFoot(B.x - 110, B.y + 92, false); sideFoot(B.x + 120, B.y + 92, true); }
    // 身體＋頭
    ctx.fillStyle = hasFur ? furCol : '#c9b8ad';
    ctx.beginPath(); ctx.ellipse(B.x, B.y, 200, 92, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(B.x + 200, B.y - 18, 70, 62, 0, 0, 7); ctx.fill();
    ctx.shadowBlur = 0;
    if (hasFur && !bg.uv) { ctx.strokeStyle = 'rgba(40,22,10,.35)'; ctx.lineWidth = 2; for (let i = 0; i < 40; i++) { const a = (i * 2.4) % 6.28, r = 0.3 + ((i * 0.37) % 0.6); const x = B.x + Math.cos(a) * 170 * r, y = B.y + Math.sin(a) * 75 * r; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 10, y + 6); ctx.stroke(); } }
    if (!hasFur) dashedSlot(B.x, B.y - 10, 330, 150, cur === 'fur', cur === 'fur' ? '?' : '');
    if (!hasFeet) { dashedSlot(B.x - 110, B.y + 110, 80, 60, cur === 'feet', '?'); dashedSlot(B.x + 120, B.y + 110, 80, 60, cur === 'feet', '?'); }
    // 眼睛
    ctx.fillStyle = '#140c08'; ctx.beginPath(); ctx.arc(B.x + 222, B.y - 40, 8, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(B.x + 224, B.y - 42, 2.5, 0, 7); ctx.fill();
    // 嘴
    if (hasBill) sideBill(B.x + 255, B.y - 20); else dashedSlot(B.x + 330, B.y - 25, 170, 80, cur === 'bill', '?');
    // 選錯的時候：好笑的組合
    if (bg.silly) { const at = slotPos(bg.silly.slot); ctx.save(); ctx.translate(at.x, at.y); ctx.rotate(Math.sin(time * 18) * 0.12); ctx.font = `${bg.silly.slot === 'fur' ? 150 : 110}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(bg.silly.emoji, 0, 0); ctx.restore(); }
  }
  function drawMirScene() {
    const B = PLAT, m = bg.stage === 'mir' ? curMir() : null, id = m?.id, st = bg.step, k = bg.taps;
    if (!id) return;
    const label = (str, x, y, size = 26, col = '#fff') => { ctx.font = `800 ${narrow ? Math.round(size * 1.6) : size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(4,14,26,.85)'; ctx.strokeText(str, x, y); ctx.fillStyle = col; ctx.fillText(str, x, y); };
    if (id === 'egg') {
      const ex = B.x - 40, ey = B.y + 165, hatched = st >= 2;
      ctx.fillStyle = '#4a3a2a'; ctx.beginPath(); ctx.ellipse(ex, ey + 30, 110, 26, 0, 0, 7); ctx.fill();
      if (!hatched) {
        ctx.save(); ctx.translate(ex, ey); ctx.rotate(st === 1 ? Math.sin(time * 20) * 0.04 * (k + 1) : 0);
        ctx.fillStyle = '#f3e7c8'; ctx.beginPath(); ctx.ellipse(0, 0, 34, 44, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = '#6b5a3c'; ctx.lineWidth = 3; for (let c = 0; c < k; c++) { ctx.beginPath(); ctx.moveTo(-20 + c * 14, -6 + c * 6); ctx.lineTo(-10 + c * 14, 4 + c * 6); ctx.lineTo(0 + c * 14, -4 + c * 6); ctx.stroke(); }
        ctx.restore();
        if (st === 1) label('👆', ex + 60, ey - 40 + Math.sin(time * 6) * 6, 36);
      } else {
        ctx.fillStyle = '#f3e7c8'; ctx.beginPath(); ctx.ellipse(ex - 50, ey + 14, 26, 16, -0.4, 0, 7); ctx.ellipse(ex + 50, ey + 14, 26, 16, 0.4, 0, 7); ctx.fill();
        const by = ey - Math.abs(Math.sin(time * 3)) * 6;
        ctx.fillStyle = '#e8b8a8'; ctx.beginPath(); ctx.ellipse(ex, by, 34, 22, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#c9a0a0'; ctx.beginPath(); ctx.ellipse(ex + 36, by - 4, 16, 9, 0, 0, 7); ctx.fill();
        label(T('寶寶孵出來了！', 'Hatched!'), ex, ey - 60, 24, '#ffe9a8');
      }
    } else if (id === 'milk') {
      const mx = B.x - 20, my = B.y + 70;
      ctx.fillStyle = `rgba(255,240,200,${0.25 + 0.15 * Math.sin(time * 4)})`; ctx.beginPath(); ctx.ellipse(mx - 50, my, 34, 14, 0, 0, 7); ctx.ellipse(mx + 50, my, 34, 14, 0, 0, 7); ctx.fill();
      for (let i = 0; i < k * 3; i++) { ctx.fillStyle = '#fff8e8'; ctx.beginPath(); ctx.arc(mx - 70 + ((i * 37) % 140), my + 4 + ((i * 13) % 10), 4, 0, 7); ctx.fill(); }
      const bx = mx + 10, byy = my + 62;
      ctx.fillStyle = '#e8b8a8'; ctx.beginPath(); ctx.ellipse(bx, byy, 40, 24, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#c9a0a0'; ctx.beginPath(); ctx.ellipse(bx + 40, byy - 10 - (st >= 1 ? Math.abs(Math.sin(time * 5)) * 6 : 0), 18, 9, -0.5, 0, 7); ctx.fill();
      if (st === 1) label('👆', mx + 90, my - 10 + Math.sin(time * 6) * 6, 36);
      label(T('奶斑（沒有乳頭）', 'Milk patch (no nipples)'), mx, my + 110, 22, '#ffe9a8');
    } else if (id === 'spur') {
      const fx = B.x - 110, fy = B.y + 92;
      if (st >= 1) {
        ctx.fillStyle = '#e9e2d0'; ctx.beginPath(); ctx.moveTo(fx + 8, fy - 22); ctx.lineTo(fx + 40, fy - 40); ctx.lineTo(fx + 14, fy - 10); ctx.closePath(); ctx.fill();
        if (st === 1) label('👆', fx + 50, fy - 70 + Math.sin(time * 6) * 6, 36);
      }
      if (st >= 2) {
        ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(fx + 24, fy - 26, 40, 0, 7); ctx.stroke();
        ctx.fillStyle = 'rgba(10,20,36,.9)'; ctx.beginPath(); ctx.arc(-380, -200, 95, 0, 7); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(fx - 10, fy - 50); ctx.lineTo(-330, -130); ctx.stroke();
        ctx.save(); ctx.translate(-380, -200); ctx.fillStyle = '#3b2f2a'; ctx.fillRect(-30, -10, 60, 80); ctx.fillStyle = '#e9e2d0'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(55, -55); ctx.lineTo(16, 18); ctx.closePath(); ctx.fill(); ctx.restore();
        label(T('♂ 毒刺', '♂ Venom spur'), -380, -70, 24, '#ffe9a8');
      }
    } else if (id === 'chromo') {
      const cx = 70, cy = -165, n = 10, lined = st >= 2;
      for (let i = 0; i < n; i++) {
        const t = lined ? Math.min(1, bg.anim * 1.5) : 0;
        const x0 = -400 + ((i * 173) % 800), y0 = -230 + ((i * 97) % 120);
        const x1 = cx - 270 + i * 60, y1 = cy + (i % 2 ? 18 : -18);
        const x = mix(x0, x1, t), y = mix(y0, y1, t);
        ctx.save(); ctx.translate(x, y); ctx.rotate(mix(i * 0.7, i % 2 ? 0.5 : -0.5, t) + (lined ? 0 : Math.sin(time * 2 + i) * 0.2));
        ctx.fillStyle = i % 2 ? '#ffb36b' : '#7fd8ff'; ctx.beginPath(); ctx.roundRect(-9, -30, 18, 60, 9); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-9, -3, 18, 6);
        ctx.restore();
        if (lined && t >= 1) label(i % 2 ? 'Y' : 'X', x1, y1 + (i % 2 ? 44 : -44), 18, i % 2 ? '#ffb36b' : '#7fd8ff');
      }
      if (lined) label(T('鴨嘴獸：10 條連成一條鏈（人只有 2 條）', 'Platypus: 10 in a chain (people have 2)'), narrow ? -40 : 0, narrow ? -292 : -270, narrow ? 19 : 24, '#ffe9a8');
      if (st === 1) label('👆', 0, -150 + Math.sin(time * 6) * 6, 36);
    } else if (id === 'glow') {
      if (st >= 1) { ctx.fillStyle = 'rgba(150,90,255,.12)'; ctx.beginPath(); ctx.moveTo(420, -300); ctx.lineTo(-300, -120); ctx.lineTo(-300, 200); ctx.closePath(); ctx.fill(); label('🔦', 430, -290, 50); }
      if (st === 1) label('👆', 380, -220 + Math.sin(time * 6) * 6, 36);
      if (bg.uv) label(T('藍綠色的螢光！', 'A blue-green glow!'), 0, -200, 28, '#a8fff2');
    } else if (id === 'milkres' || id === 'venomres') {
      const x = 330, y = -180;
      if (id === 'milkres') {
        ctx.fillStyle = '#fff8e8'; ctx.beginPath(); ctx.moveTo(x, y - 70); ctx.quadraticCurveTo(x + 60, y, x, y + 40); ctx.quadraticCurveTo(x - 60, y, x, y - 70); ctx.fill();
        if (st >= 2) { ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i < 60; i++) { const a = i * 0.5, r = 8 + i * 0.25; ctx.lineTo(x - 160 + i * 3, y + Math.sin(a) * r * 0.4); } ctx.stroke(); label(T('捲捲的蛋白質', 'Curly protein'), x - 70, y + 70, 20, '#ffe9a8'); }
      } else {
        ctx.strokeStyle = '#cfe9f1'; ctx.lineWidth = 5; ctx.fillStyle = 'rgba(160,230,255,.25)'; ctx.beginPath(); ctx.roundRect(x - 25, y - 80, 50, 150, 22); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#9ff6ee'; ctx.beginPath(); ctx.roundRect(x - 20, y, 40, 65, 18); ctx.fill();
        label('GLP-1', x, y - 110, 22, '#9ff6ee');
      }
      if (st === 1) label('👆', x - 80, y - 60 + Math.sin(time * 6) * 6, 36);
      if (st >= 2) { ctx.save(); ctx.translate(x - 10, y + 120); ctx.rotate(-0.15); ctx.strokeStyle = '#ff6b5a'; ctx.lineWidth = 5; ctx.strokeRect(-110, -28, 220, 56); ctx.restore(); label(T('🔬 研究中', '🔬 Still researching'), x - 10, y + 120, 28, '#ff9b8a'); }
    }
  }
  function drawBuild() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    if (bg.uv) { g.addColorStop(0, '#120a2a'); g.addColorStop(1, '#1d0f3a'); } else { g.addColorStop(0, '#1a3a4a'); g.addColorStop(0.62, '#20465a'); g.addColorStop(0.62, '#3b4a33'); g.addColorStop(1, '#2a3826'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    if (bg.stage === 'build') {
      const P = curPart();
      ctx.font = `800 ${narrow ? 40 : 26}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffe9a8';
      ctx.fillText(T(`拼裝第 ${bg.q + 1} / 4 個部位：${L(PART_TEXT[P.id].slot)}`, `Part ${bg.q + 1} of 4: ${L(PART_TEXT[P.id].slot)}`), 0, -280);
    } else if (bg.stage === 'mir') {
      const m = curMir();
      ctx.font = `800 ${narrow ? 40 : 26}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = bg.uv ? '#d7c8ff' : '#ffe9a8';
      if (m.id !== 'chromo' || bg.step < 2) ctx.fillText(T(`奇蹟 ${bg.q + 1} / ${MIRS.length}：${L(MIR_TEXT[m.id].name)}`, `Wonder ${bg.q + 1} of ${MIRS.length}: ${L(MIR_TEXT[m.id].name)}`), 0, -280);
    } else {
      ctx.font = `800 ${narrow ? 42 : 28}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffe9a8';
      ctx.fillText(T('拼裝完成：鴨嘴獸！', 'Assembled: a platypus!'), 0, -280);
    }
    drawSidePlat();
    drawMirScene();
    drawParts();
  }

  // ---------- 版面 ----------
  function huntTalk() {
    const lv = lvNow(), s = hg.s;
    if (hg.stage === 'ready') return L(READY[lv.id]);
    if (hg.stage === 'win') return hg.demo ? T('看到了嗎？<b>跟著 ⚡ 電訊號、蝦子附近慢慢游、樹枝不咬、空氣不夠或頰囊滿了就浮上去。</b>換你試試看！', 'See? <b>Follow the ⚡ buzz, swim slowly near shrimp, ignore sticks, and surface when air is low or your pouches are full.</b> Your turn!') : L(CLEAR[lv.id]);
    if (hg.stage === 'fail') return `${L(hg.result === 'air' ? FAIL.air : lv.id === 'night' ? FAIL.dawn : FAIL.time)} ${L(FIX[hg.result === 'air' ? 'air' : 'time'])}${hg.fresh === 'adl' ? T(' 你拿到一張<b>收集卡</b>：40 秒的潛水！', ' You got a <b>card</b>: the 40-second dive!') : ''}`;
    if (hg.demo) return T('看隊長示範：<b>跟著 ⚡ 電訊號找方向、靠近再咬；空氣不夠或頰囊滿了就浮上去</b>。', 'Watch the Captain: <b>follow the ⚡ buzz, get close, then bite; surface when the air is low or the pouches are full</b>.');
    if (s.mode === 'rise' || s.mode === 'surface') return s.pouch > 0 ? T('<b>浮上水面！</b>張開眼睛、呼吸，用磨板<b>嚼嚼嚼</b>……', '<b>At the surface!</b> Eyes open, breathe, and <b>munch</b> with the grinding pads…') : T('<b>呼～吸～</b>空氣補滿就再潛下去。', '<b>Breathe in~</b> Once the air is full, dive again.');
    if (s.mode === 'sink') return T('閉上眼睛、耳朵、鼻孔，<b>潛下去！</b>', 'Shut your eyes, ears and nostrils, and <b>dive!</b>');
    if (s.air < 10) return T('<b>空氣快沒了！快按 ⬆ 浮上去！</b>', '<b>Almost out of air! Press ⬆ Surface!</b>');
    if (hg.msgT > 0 && MSG[hg.msg]) return L(MSG[hg.msg]);
    if (s.pouch >= lv.pouch) return L(MSG.full);
    if (s.pouch > 0 && s.pouch + s.eaten >= lv.need) return T('夠了！按 <b>⬆ 浮上去</b>吃掉就過關。', 'That is enough! Press <b>⬆ Surface</b> to eat and finish.');
    const sn = hg.sn || M.sense(s), b = M.bar(sn.e), sd = M.side(sn);
    if (b > 0.75) return T('<b>訊號好強！</b>就在嘴巴前面，<b>😮 咬！</b>', '<b>Strong buzz!</b> It is right at your bill. <b>😮 Bite!</b>');
    if (b > 0.3 && sd) return sd < 0 ? T('嘴巴<b>左邊</b>的電比較強，往<b>左</b>轉。', 'The buzz is stronger on the bill’s <b>left</b>. Turn <b>left</b>.') : T('嘴巴<b>右邊</b>的電比較強，往<b>右</b>轉。', 'The buzz is stronger on the bill’s <b>right</b>. Turn <b>right</b>.');
    if (lv.id === 'stone' && b < 0.3) return T('電訊號好弱？可能躲在<b>石頭底下</b>。在石頭上咬一下翻開它！', 'Weak buzz? Something may be hiding <b>under a stone</b>. Bite the stone to flip it!');
    if ((lv.id === 'decoy' || lv.id === 'night') && M.bar(sn.m) > 0.5 && b < 0.2) return T('有 〰 水波、可是<b>沒有 ⚡ 電</b>……那是樹枝，別咬！', '〰 Ripples but <b>no ⚡ buzz</b>… that is a stick. Do not bite!');
    return T('<b>按住畫面</b>，鴨嘴獸會游向你的手指。頭會自己左右擺，用嘴巴掃描 <b>⚡ 電訊號</b>。', '<b>Hold the screen</b> and the platypus swims to your finger. Its head sweeps left and right on its own, scanning for the <b>⚡ buzz</b>.');
  }
  function buildTalk() {
    if (bg.stage === 'build') {
      const P = curPart(), X = PART_TEXT[P.id];
      if (bg.step === 0) return bg.wrong !== null ? T(`哈哈！${X.opts[bg.wrong][0]} 拼上去太奇怪了！再選一次。`, `Ha! ${X.opts[bg.wrong][0]} looks silly there! Try again.`) : T(`把鴨嘴獸拼起來！<b>${L(X.q)}</b>`, `Let’s build a platypus! <b>${L(X.q)}</b>`);
      if (bg.step === 1) return bg.wrong !== null ? T('再想想看喔！', 'Think again!') : T(`<b>喀！</b>拼上去了。<b>${L(X.useQ)}</b>`, `<b>Click!</b> It fits. <b>${L(X.useQ)}</b>`);
      return L(X.fact);
    }
    if (bg.stage === 'mir') {
      const m = curMir(), X = MIR_TEXT[m.id];
      if (bg.step === 0) return bg.wrong !== null ? T('不對喔，鴨嘴獸比你想的還奇怪！再選一次。', 'Not quite: the platypus is even stranger than that! Try again.') : `${X.ico} <b>${L(X.q)}</b>`;
      if (bg.step === 1) return T(`答對了！${L(X.act)}。`, `Right! ${L(X.act)}.`);
      return L(X.fact);
    }
    return T('<b>拼裝奇蹟完成！</b>可是這麼神奇的鴨嘴獸，被列為<b>「近危」</b>：河流乾掉、被水壩切斷、被漁網纏住，都會讓牠們越來越少。保護乾淨的河流，就是保護鴨嘴獸。', '<b>Wonders complete!</b> But this amazing animal is listed as <b>Near Threatened</b>: drying rivers, dams and fishing nets are all making platypuses rarer. Looking after clean rivers looks after platypuses.');
  }
  function dexHtml() {
    const show = hg.showRec;
    return `<div class="dex"><h3>${T('鴨嘴獸祕密卡', 'Platypus secret cards')}<span>${records.length} / ${M.CARDS.length}</span></h3>
      <div class="row recs">${M.CARDS.map((id) => { const R = CARD[id], got = records.includes(id); return `<button type="button" data-rec="${id}" class="${got ? 'got' : 'locked'}${hg.fresh === id ? ' fresh' : ''}${show === id ? ' on' : ''}" aria-pressed="${show === id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.tag)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${show ? `<p class="fact">${CARD[show].ico} ${records.includes(show) ? `<b>${L(CARD[show].name)}</b>：${L(CARD[show].text)}` : T(`還沒拿到。${L(CARD[show].how)}就會得到這張卡。`, `Not yet. ${L(CARD[show].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() {
    const playing = tab === 'hunt' ? hg.stage === 'play' || hg.stage === 'ready' : bg.stage !== 'done';
    $('.lab')?.classList.toggle('free', !playing);
    $('.lab')?.classList.toggle('buildtab', tab === 'build');
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'hunt') {
      const lv = lvNow(), top = unlockedLevel(), st = hg.stage, s = hg.s;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦆 ${T('閉上眼睛，潛下去！', 'Eyes shut. Dive!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="pad two">
            <button class="pm" id="up" type="button" ${hg.demo ? 'disabled' : ''}><span class="big">⬆</span><span>${T('浮上去', 'Surface')}</span></button>
            <button class="cta bite" id="bite" type="button" ${hg.demo ? 'disabled' : ''}>😮 ${T('咬！', 'Bite!')}</button>
          </div>
          <p class="keys">${T('鍵盤：← → 轉彎、↑ 游、↓ 慢慢游、空白鍵 咬、E 浮上去。也可以點畫面咬。', 'Keyboard: ← → turn, ↑ swim, ↓ swim slowly, Space bite, E surface. You can also tap the screen to bite.')}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${hg.demo ? '👀' : '🏆'}</span><h3>${hg.demo ? T('隊長示範完成', 'Captain demo done') : T('吃飽了！', 'Full tummy!')}<small class="stars">${starsHtml(hg.demo ? 0 : hg.stars)}</small></h3></div>
            ${hg.demo ? '' : `<p class="small">${T(`★ 吃到 ${lv.need} 隻　★ ${M.PAR[hg.lv]} 秒內（你用了 ${s.t.toFixed(1)} 秒）　★ 咬得準：咬空和咬到樹枝不超過 2 次（${s.misses + s.wrong} 次）`, `★ Eat ${lv.need}　★ Within ${M.PAR[hg.lv]} s (you took ${s.t.toFixed(1)} s)　★ Sharp bites: no more than 2 misses or sticks (${s.misses + s.wrong})`)}${hg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${hg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : hg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[hg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[hg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：拼裝奇蹟 →', 'Next: the patchwork wonder →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!hg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${hg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startHunt());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(hg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('build'));
      $('#bite')?.addEventListener('click', bite);
      $('#up')?.addEventListener('click', surface);
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      huntKey = ''; updateHunt();
    } else {
      const st = bg.stage;
      let body = '';
      if (st === 'build') {
        const P = curPart(), X = PART_TEXT[P.id];
        body = `<div class="case"><span class="big">🧩</span><div><small>${T(`第 ${bg.q + 1} / 4 個部位`, `Part ${bg.q + 1} of 4`)}</small><b>${L(X.slot)}</b></div></div>
          <fieldset class="quiz"><legend><i>1</i>${L(X.q)}</legend><div class="three">${X.opts.map((o, i) => `<button type="button" data-part="${i}" class="${bg.step > 0 && i === P.ok ? 'right' : bg.step === 0 && bg.wrong === i ? 'wrong' : ''}" ${bg.step > 0 ? 'disabled' : ''}><span class="big">${o[0]}</span>${lang ? o[2] : o[1]}</button>`).join('')}</div></fieldset>
          ${bg.step >= 1 ? `<fieldset class="quiz"><legend><i>2</i>${L(X.useQ)}</legend>${X.uses.map((u, i) => `<button type="button" data-use="${i}" class="${bg.step > 1 && i === P.use ? 'right' : bg.step === 1 && bg.wrong === i ? 'wrong' : ''}" ${bg.step > 1 ? 'disabled' : ''}>${L(u)}</button>`).join('')}</fieldset>` : ''}
          ${bg.step === 2 ? `<button class="cta next" id="nextq" type="button">${bg.q < PARTS.length - 1 ? T('下一個部位 →', 'Next part →') : T('拼好了！去看七個奇蹟 →', 'Built! On to seven wonders →')}</button>` : ''}`;
      } else if (st === 'mir') {
        const m = curMir(), X = MIR_TEXT[m.id];
        body = `<div class="case"><span class="big">${X.ico}</span><div><small>${T(`奇蹟 ${bg.q + 1} / ${MIRS.length}`, `Wonder ${bg.q + 1} of ${MIRS.length}`)}</small><b>${L(X.name)}</b></div></div>
          <fieldset class="quiz"><legend><i>?</i>${L(X.q)}</legend>${X.opts.map((o, i) => `<button type="button" data-ans="${i}" class="${bg.step > 0 && i === m.ok ? 'right' : bg.step === 0 && bg.wrong === i ? 'wrong' : ''}" ${bg.step > 0 ? 'disabled' : ''}>${L(o)}</button>`).join('')}</fieldset>
          ${bg.step === 1 ? `<button class="cta" id="act" type="button">${L(X.act)}${MIRS[bg.q].taps > 1 ? ` (${bg.taps}/${MIRS[bg.q].taps})` : ''}</button>` : ''}
          ${bg.step === 2 ? `${m.id === 'glow' ? `<button class="ghost wide" id="uv" type="button">🔦 ${bg.uv ? T('關掉紫外線燈', 'Switch the UV light off') : T('打開紫外線燈', 'Switch the UV light on')}</button>` : ''}<button class="cta next" id="nextq" type="button">${bg.q < MIRS.length - 1 ? T('下一個奇蹟 →', 'Next wonder →') : T('完成！ →', 'Finish! →')}</button>` : ''}`;
      } else {
        body = `<div class="badge"><span class="big">🦆</span><b>${T('鴨嘴獸拼裝大師', 'Platypus master builder')}</b><span>${T('4 個部位、7 個奇蹟都完成了！', 'All 4 parts and 7 wonders done!')}</span></div>
          <p class="fact">⚠️ ${T('鴨嘴獸在國際自然保護聯盟（IUCN）的名單上是<b>「近危」</b>。看到野生鴨嘴獸，安靜地看就好，不要抓、不要餵；釣魚線和網子要帶走，才不會纏住牠。', 'The platypus is listed as <b>Near Threatened</b> by the IUCN. If you see a wild one, just watch quietly: do not catch or feed it, and take fishing line and nets home so they cannot tangle it.')}</p>
          <button class="ghost" id="again" type="button">⟲ ${T('再拼一次', 'Build it again')}</button>`;
      }
      const pd = bg.stage === 'done' ? 4 : bg.stage === 'mir' ? 4 : bg.done.parts, md = bg.stage === 'done' ? MIRS.length : bg.stage === 'mir' ? bg.done.mir : 0;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${pd >= 4 ? 'done' : ''}">${T('拼好 4 個部位，說出每個部位的用處', 'Build all 4 parts and say what each is for')}<em>${pd} / 4</em></li>
          <li class="${md >= MIRS.length ? 'done' : ''}">${T('檢查 7 個奇蹟，收集祕密卡', 'Check 7 wonders and collect secret cards')}<em>${md} / ${MIRS.length}</em></li>
          <li class="${records.includes('glow') ? 'done' : ''}">${T('用紫外線燈照一次鴨嘴獸', 'Shine a UV light on the platypus')}</li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-part]').forEach((b) => { b.onclick = () => pickPart(+b.dataset.part); });
      panel.querySelectorAll('[data-use]').forEach((b) => { b.onclick = () => pickUse(+b.dataset.use); });
      panel.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => pickAns(+b.dataset.ans); });
      $('#act')?.addEventListener('click', act);
      $('#nextq')?.addEventListener('click', nextQ);
      $('#again')?.addEventListener('click', resetBuild);
      $('#uv')?.addEventListener('click', () => { bg.uv = !bg.uv; tone('sine', 200, 1200, 0.3, 0.08); renderPanel(); });
      buildKey = ''; updateBuild();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { hg.showRec = hg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  let huntKey = '', buildKey = '';
  function updateHunt() {
    if (tab !== 'hunt' || !$('#talk')) return;
    const s = hg.s, talk = huntTalk();
    const key = `${talk}|${s.mode}|${s.air < 10}|${s.pouch >= lvNow().pouch}|${hg.stage}|${lang}`;
    if (key === huntKey) return; huntKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const under = s.mode === 'dive' || s.mode === 'lunge';
    $('#up')?.classList.toggle('alert', under && (s.air < 10 || s.pouch >= lvNow().pouch || (s.pouch > 0 && s.pouch + s.eaten >= lvNow().need)));
    $('#up')?.toggleAttribute('aria-disabled', !under);
    canvas?.setAttribute('aria-label', T(`從上面看河底。${L(LEVEL_TEXT[lvNow().id].name)}：空氣 ${Math.ceil(s.air)} 秒，頰囊 ${s.pouch} 隻，吃到 ${s.eaten} / ${lvNow().need} 隻。`, `The riverbed seen from above. ${L(LEVEL_TEXT[lvNow().id].name)}: air ${Math.ceil(s.air)} s, ${s.pouch} in the pouches, eaten ${s.eaten} of ${lvNow().need}.`));
  }
  function updateBuild() {
    if (tab !== 'build' || !$('#talk')) return;
    const talk = buildTalk(), key = `${talk}|${lang}`;
    if (key === buildKey) return; buildKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T('側面的鴨嘴獸，把鴨子嘴、海狸尾巴、水獺腳拼起來。', 'A platypus seen from the side, built from a duck bill, beaver tail and otter feet.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (hg.stage === 'play') resetHunt();
    tab = next; $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'hunt' ? 'none' : 'manipulation';
    fit(); renderPanel();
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
          <p class="eyebrow">🎧 EP.196 · ${T('演化史上最不可思議的拼裝奇蹟', 'The most unbelievable patchwork in evolution')}</p>
          <h1>${T('<em>鴨嘴獸</em>：閉眼抓蝦', 'The <em>platypus</em>: hunting with eyes shut')}</h1>
          <p class="sub">${T('潛到水裡，鴨嘴獸會把眼睛、耳朵、鼻孔都閉起來，只靠嘴巴感覺獵物身上的電。換你當鴨嘴獸，閉著眼睛抓蝦子！', 'Underwater, a platypus shuts its eyes, ears and nostrils and finds food by feeling the electricity of its prey with its bill. Be a platypus and catch shrimp with your eyes shut!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="hunt" aria-selected="${tab === 'hunt'}"><span class="n">1</span><span class="t">🦆 ${T('閉眼抓蝦', 'Eyes-shut hunt')}<small>${T('電感應、空氣、頰囊', 'Electric sense, air and pouches')}</small></span></button>
          <button type="button" role="tab" data-tab="build" aria-selected="${tab === 'build'}"><span class="n">2</span><span class="t">🧩 ${T('拼裝奇蹟', 'Patchwork wonder')}<small>${T('生蛋、流汗式餵奶、毒刺、螢光', 'Eggs, sweaty milk, spurs, glow')}</small></span></button>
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
          <h2>${T('鴨嘴獸的三個祕密', 'Three platypus secrets')}</h2>
          <div class="steps">
            <article><div class="ico">⚡</div><h3>${T('嘴巴是雷達', 'A bill like radar')}</h3><p>${T('動物的肌肉和神經一動，就會帶一點點電。鴨嘴獸的嘴上有大約 <b>4 萬個電感受器</b>，還有更多<b>觸覺感受器</b>感覺水波。潛水時牠閉上眼睛、耳朵和鼻孔，頭左右擺來擺去，用嘴巴「掃描」河底。', 'When animals move their muscles and nerves, they make a little electricity. A platypus bill has about <b>40,000 electroreceptors</b>, plus even more <b>touch receptors</b> that feel ripples. Underwater it shuts its eyes, ears and nostrils and sweeps its head from side to side, scanning the riverbed with its bill.')}</p></article>
            <article><div class="ico">🫧</div><h3>${T('潛水、頰囊、浮上來吃', 'Dive, pouch, surface to eat')}</h3><p>${T('野外研究發現，鴨嘴獸一次潛水大多 <b>18 到 40 秒</b>，浮上來休息大約 10 秒。抓到的蟲和蝦先塞進<b>頰囊</b>，到水面再用角質<b>磨板</b>嚼（長大以後沒有牙齒）。一趟覓食大約 12 小時。', 'A field study found most platypus dives last <b>18 to 40 seconds</b>, with about 10 seconds of rest at the surface. Insects and shrimp go into the <b>cheek pouches</b> and are chewed at the surface with horny <b>grinding pads</b> (adults have no teeth). A foraging trip lasts about 12 hours.')}</p></article>
            <article><div class="ico">🧩</div><h3>${T('拼裝奇蹟', 'A patchwork wonder')}</h3><p>${T('像鴨子的嘴、像海狸的尾巴、像水獺的蹼腳。牠是<b>會生蛋的哺乳動物</b>，媽媽沒有乳頭、奶從皮膚滲出來；公的有<b>毒刺</b>；有 <b>10 條性染色體</b>；在紫外線下會發出<b>藍綠色螢光</b>。奶和毒液裡的物質，科學家<b>正在研究</b>能不能幫忙做新藥。', 'A duck-like bill, a beaver-like tail and otter-like webbed feet. It is a <b>mammal that lays eggs</b>; mothers have no nipples and milk seeps from the skin; males have a <b>venom spur</b>; it has <b>10 sex chromosomes</b>; and its fur <b>glows blue-green</b> under UV light. Scientists are <b>studying</b> substances in its milk and venom to see if they could help make new medicines.')}</p></article>
          </div>
          <p class="more">${T('鴨嘴獸只住在澳洲東部和塔斯馬尼亞的河流和湖泊，被列為「近危」。看到野生的鴨嘴獸，安靜地看就好，千萬不要抓：公的毒刺會讓人非常痛。', 'Platypuses live only in the rivers and lakes of eastern Australia and Tasmania, and they are listed as Near Threatened. If you see a wild one, just watch quietly and never try to catch it: a male’s venom spur is extremely painful.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：電磁感應的嘴、海狸的尾巴和水獺的腳、會生蛋又「流汗」餵奶的哺乳動物、毒刺、十條性染色體，還有紫外線下的螢光。', 'This experiment game goes with this episode of Science Good Listen: the electric-sensing bill, the beaver tail and otter feet, a mammal that lays eggs and “sweats” milk, the venom spur, ten sex chromosomes and the glow under UV light.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); huntKey = ''; buildKey = '';
    canvas.style.touchAction = tab === 'hunt' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return { x: wx(e.clientX - r.left), y: wy(e.clientY - r.top), px: e.clientX, py: e.clientY }; };
    canvas.onpointerdown = (e) => {
      if (tab === 'hunt') {
        if (hg.stage === 'ready') { startHunt(); return; }
        if (hg.stage === 'play' && !hg.demo && !hg.auto) {
          ac(); const p = toWorld(e);
          Object.assign(hg.ptr, { on: true, x: p.x, y: p.y, t0: performance.now(), px: p.px, py: p.py, moved: false });
          try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
        }
      } else if (bg.stage === 'mir' && bg.step === 1) act();
    };
    canvas.onpointermove = (e) => {
      if (!hg.ptr.on) return;
      const p = toWorld(e); hg.ptr.x = p.x; hg.ptr.y = p.y;
      if (Math.hypot(p.px - hg.ptr.px, p.py - hg.ptr.py) > 14) hg.ptr.moved = true;
    };
    canvas.onpointerup = (e) => {
      if (hg.ptr.on && !hg.ptr.moved && performance.now() - hg.ptr.t0 < 260 && e.type === 'pointerup') bite();
      hg.ptr.on = false;
    };
    canvas.onpointercancel = () => { hg.ptr.on = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const KEYS = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd' };
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links')) return;
    if (tab !== 'hunt') return;
    if (hg.stage === 'play' && !hg.demo) {
      if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
      if (KEYS[e.key]) { hg.keys[KEYS[e.key]] = true; hg.ptr.on = false; e.preventDefault(); }
      else if (e.key === ' ') { if (!e.repeat) bite(); e.preventDefault(); }
      else if ((e.key === 'e' || e.key === 'E') && !e.repeat) { surface(); e.preventDefault(); }
    } else if (hg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startHunt(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (KEYS[e.key]) hg.keys[KEYS[e.key]] = false; });
  window.addEventListener('blur', () => { hg.keys = { l: false, r: false, u: false, d: false }; hg.ptr.on = false; });

  function frame(now) {
    requestAnimationFrame(frame);   // 一開始就排下一格：某一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    fit();
    if (tab === 'hunt') { stepHunt(dt); world(); drawHunt(); } else { stepBuild(dt); world(); drawBuild(); }
    screen();
  }
  if (cleared().length) { hg.lv = unlockedLevel(); resetHunt(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__platbill = { hg, bg, M, toScreen(x, y) { const r = canvas.getBoundingClientRect(); return { x: r.left + sx(x), y: r.top + sy(y) }; }, startHunt, retry, demo, bite, surface, selectLevel, setTab, pickPart, pickUse, pickAns, act, nextQ, resetBuild, play(i) { if (hg.stage === 'play') resetHunt(); if (i !== undefined) hg.lv = i; resetHunt(); hg.auto = true; hg.stage = 'ready'; startHunt(); hg.auto = true; renderPanel(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
