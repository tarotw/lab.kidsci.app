'use strict';
// 好奇號時光機——轉時光轉盤把每一集的明星送回牠的年代，再到恐龍超能力實驗室做三個小實驗。規則和數字來自 dinotime-model.js。
(() => {
  const C = window.CONFIG, M = window.DinotimeModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'time';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const ma = (n, suffix) => (lang ? (n <= 0 ? 'today' : `${n} million years${suffix === '' ? '' : ' ago'}`) : M.zhMa(n, suffix === '' ? '年' : suffix));
  const round5 = (n) => Math.max(5, Math.round(n / 5) * 5);

  // ---------- 文字：年代和明星 ----------
  const PERIOD = {
    tri: { name: ['三疊紀', 'Triassic'], world: ['所有大陸連成一塊「盤古大陸」，很多地方又熱又乾。', 'All the continents are joined into one, Pangaea, and much of it is hot and dry.'], map: ['盤古大陸', 'Pangaea'] },
    jur: { name: ['侏羅紀', 'Jurassic'], world: ['盤古大陸慢慢裂開，到處是高高的針葉樹、蕨類和蘇鐵。', 'Pangaea is slowly splitting apart, with tall conifers, ferns and cycads everywhere.'], map: ['大陸開始裂開', 'Splitting apart'] },
    cre: { name: ['白堊紀', 'Cretaceous'], world: ['大陸越分越開，第一批會開花的植物出現了。', 'The continents drift further apart and the first flowering plants appear.'], map: ['越分越開', 'Drifting apart'] },
    ceno: { name: ['恐龍時代以後', 'After the dinosaurs'], world: ['大滅絕以後，只剩下會飛的恐龍：鳥。哺乳動物越來越多。', 'After the great extinction only the flying dinosaurs, the birds, are left. Mammals spread everywhere.'], map: ['快到今天的樣子', 'Nearly today'] },
  };
  const STAR = {
    eorap: { ico: '🦎', name: ['早期的小恐龍（像始盜龍）', 'An early little dinosaur (like Eoraptor)'], short: ['小恐龍', 'Little dino'], fact: ['恐龍剛出現的時候，很多只有一公尺多長。在阿根廷的伊斯奇瓜拉斯托，找到的動物化石裡，恐龍只占大約 6%——那時候恐龍還不是老大！', 'When dinosaurs first appeared, many were only a metre or so long. At Ischigualasto in Argentina, dinosaurs make up only about 6% of the animal fossils found. Back then, dinosaurs were not in charge yet!'] },
    sauro: { ico: '🐊', name: ['蜥鱷（鱷魚的遠親）', 'Saurosuchus (a crocodile cousin)'], short: ['蜥鱷', 'Saurosuchus'], fact: ['', ''] },
    plateo: { ico: '🦕', name: ['板龍', 'Plateosaurus'], short: ['板龍', 'Plateosaurus'], fact: ['板龍住在三疊紀晚期的德國，大的可以長到 10 公尺，是後來那些長脖子巨龍的遠親。三疊紀快結束的時候，恐龍越來越多、越長越大，開始當上老大。', 'Plateosaurus lived in Late Triassic Germany. Big ones grew to 10 metres, and it was a distant cousin of the later long-necked giants. Near the end of the Triassic, dinosaurs grew more common and bigger, and began to take charge.'] },
    steno: { ico: '🐬', name: ['魚龍（狹翼魚龍）', 'Ichthyosaur (Stenopterygius)'], short: ['魚龍', 'Ichthyosaur'], fact: ['魚龍<b>不是恐龍</b>，是住在海裡的爬行動物。德國南部找到很多魚龍媽媽的化石，肚子裡還有寶寶，有的寶寶正好生到一半——牠們在海裡直接生寶寶！', 'Ichthyosaurs are <b>not dinosaurs</b> but reptiles that lived in the sea. Many fossil ichthyosaur mothers from southern Germany still have babies inside, and some died halfway through giving birth: they had their babies right there in the sea!'] },
    plesio: { ico: '🦭', name: ['蛇頸龍', 'Plesiosaur'], short: ['蛇頸龍', 'Plesiosaur'], fact: ['', ''] },
    brachio: { ico: '🦕', name: ['腕龍', 'Brachiosaurus'], short: ['腕龍', 'Brachiosaurus'], fact: ['腕龍的頭可以抬到 9 公尺以上，比三層樓還高；體重的估計從 30 多噸到更重都有。牠脖子的骨頭裡有空氣，連著氣囊，就像鳥一樣。', 'Brachiosaurus could lift its head more than 9 metres up, higher than a three-storey building. Weight estimates start at over 30 tonnes and go higher. Its neck bones were full of air connected to air sacs, just like a bird’s.'] },
    diplo: { ico: '🦕', name: ['梁龍', 'Diplodocus'], short: ['梁龍', 'Diplodocus'], fact: ['', ''] },
    stego: { ico: '🦕', name: ['劍龍', 'Stegosaurus'], short: ['劍龍', 'Stegosaurus'], fact: ['劍龍背上的骨板做什麼用？很多科學家認為主要是用來「展示」給別的劍龍看，也可能幫一點忙散熱，到現在還在討論。美國猶他州還找到一塊異龍尾巴骨頭，上面的洞剛好對得上劍龍的尾刺！', 'What were the plates on its back for? Many scientists think they were mainly for showing off to other stegosaurs, and maybe helped a little with cooling, but it is still being discussed. In Utah there is even an Allosaurus tail bone with a hole that fits a Stegosaurus tail spike!'] },
    allo: { ico: '🦖', name: ['異龍', 'Allosaurus'], short: ['異龍', 'Allosaurus'], fact: ['', ''] },
    archae: { ico: '🐦', name: ['始祖鳥', 'Archaeopteryx'], short: ['始祖鳥', 'Archaeopteryx'], fact: ['始祖鳥大約像喜鵲那麼大，有羽毛，可是嘴裡有牙、翅膀上有爪、還有一條長長的骨頭尾巴。牠住在侏羅紀晚期德國南部的小島上，是「鳥是從恐龍來的」重要證據。', 'Archaeopteryx was about the size of a magpie, with feathers, but also teeth, clawed wings and a long bony tail. It lived on islands in Late Jurassic southern Germany and is key evidence that birds came from dinosaurs.'] },
    yutyr: { ico: '🦖', name: ['羽王龍', 'Yutyrannus'], short: ['羽王龍', 'Yutyrannus'], fact: ['羽王龍是暴龍的遠房親戚，大約 9 公尺長，化石上看得到長長的羽毛絲，是目前直接找到羽毛的恐龍裡最大的。同一片森林裡還有四隻翅膀的小盜龍！', 'Yutyrannus was a distant cousin of T. rex, about 9 metres long, and its fossils show long, thread-like feathers. It is the biggest dinosaur with feathers found directly on its fossils. Four-winged Microraptor lived in the same forests!'] },
    micro: { ico: '🪶', name: ['小盜龍', 'Microraptor'], short: ['小盜龍', 'Microraptor'], fact: ['', ''] },
    spino: { ico: '🦖', name: ['棘龍', 'Spinosaurus'], short: ['棘龍', 'Spinosaurus'], fact: ['棘龍背上有一面大帆、嘴巴長得像鱷魚，住在今天摩洛哥沙漠底下的一條大河邊。牠到底是潛水高手，還是站在淺水裡等魚的超大鷺鷥？到第 2 個玩法的實驗室，自己看證據！', 'Spinosaurus had a huge sail on its back and a crocodile-like snout, and lived by a great river under what is now the Moroccan desert. Was it a diving expert or a giant heron waiting for fish in the shallows? Look at the evidence yourself in the lab in activity 2!'] },
    carcha: { ico: '🦖', name: ['鯊齒龍', 'Carcharodontosaurus'], short: ['鯊齒龍', 'Carcharodontosaurus'], fact: ['', ''] },
    mosa: { ico: '🐊', name: ['滄龍', 'Mosasaurus'], short: ['滄龍', 'Mosasaurus'], fact: ['滄龍名字裡有「龍」，可是牠<b>不是恐龍</b>！牠是蜥蜴和蛇的遠親，嘴巴頂端還有第二排牙齒，可以把獵物往喉嚨裡送。這時候魚龍已經消失大約 2 千萬年了。', 'Mosasaurus has “saurus” in its name, but it is <b>not a dinosaur</b>! It was a distant cousin of lizards and snakes, with a second row of teeth in the roof of its mouth to help push prey down its throat. By now the ichthyosaurs had been gone for about 20 million years.'] },
    trex: { ico: '🦖', name: ['暴龍', 'Tyrannosaurus rex'], short: ['暴龍', 'T. rex'], fact: ['暴龍活在大約 6 千 8 百萬到 6 千 6 百萬年前，是恐龍時代最後的大明星。牠和劍龍相隔大約 8 千 2 百萬年，比牠和我們之間的 6 千 6 百萬年還要久！', 'T. rex lived about 68 to 66 million years ago, one of the last big stars of the dinosaur age. It is about 82 million years from Stegosaurus, longer than the 66 million years between T. rex and us!'] },
    bird: { ico: '🐦', name: ['鳥', 'Birds'], short: ['鳥', 'Birds'], fact: ['', ''] },
    human: { ico: '🧒', name: ['我們', 'Us'], short: ['我們', 'Us'], fact: ['', ''] },
    quetz: { ico: '🪽', name: ['風神翼龍', 'Quetzalcoatlus'], short: ['風神翼龍', 'Quetzalcoatlus'], fact: ['風神翼龍是地球上出現過最大的飛行動物之一，翅膀張開大約 10 公尺，跟小飛機差不多寬。翅膀是一片皮膜，靠一根超長的<b>第四根手指</b>撐開；長長的嘴巴裡<b>沒有牙齒</b>。牠是翼龍，<b>不是恐龍</b>：會飛的動物不一定是恐龍！', 'Quetzalcoatlus was one of the biggest flying animals ever, with wings about 10 metres across, as wide as a small plane. Each wing was a sheet of skin held out by one super-long <b>fourth finger</b>, and its long beak had <b>no teeth</b>. It was a pterosaur, <b>not a dinosaur</b>: not everything that flies is a dinosaur!'] },
  };
  const KIND = { dino: ['恐龍', 'Dinosaur'], marine: ['不是恐龍：海生爬行動物', 'Not a dinosaur: a sea reptile'], croc: ['不是恐龍：鱷魚的遠親', 'Not a dinosaur: a crocodile cousin'], bird: ['會飛的恐龍', 'Flying dinosaurs'], human: ['人類', 'Humans'], ptero: ['不是恐龍：翼龍', 'Not a dinosaur: a pterosaur'] };
  const EP = {
    hd2: { n: 2, title: ['隱形泡泡出動！兩億三千萬年前，恐龍還不是老大', 'Invisible bubble, go! 230 million years ago, dinosaurs were not in charge yet'] },
    hd3: { n: 3, title: ['差點被腕龍踩扁！骨頭裡有空氣的長脖子和梁龍甩尾之謎', 'Nearly squashed by Brachiosaurus! The air-filled long neck and the mystery of the Diplodocus tail'] },
    hd4: { n: 4, title: ['劍龍大戰異龍：骨板之謎、尾刺留下的洞和化石翅膀裡的蟲鳴', 'Stegosaurus vs Allosaurus: the plate mystery, a hole left by a tail spike and an insect song from a fossil wing'] },
    hd5: { n: 5, title: ['長羽毛的恐龍森林：始祖鳥的小島、火山邊的羽王龍和四隻翅膀的小盜龍', 'The feathered dinosaur forest: Archaeopteryx’s island, Yutyrannus by the volcano and four-winged Microraptor'] },
    hd6: { n: 6, title: ['地球史上最危險的河：棘龍是潛水高手，還是超大鷺鷥？', 'The most dangerous river in Earth’s history: was Spinosaurus a diving expert or a giant heron?'] },
    hd7: { n: 7, title: ['海怪出沒注意：魚龍在海裡生小魚龍，滄龍咬住好奇號！', 'Sea monsters ahead: ichthyosaurs give birth in the sea, and a mosasaur bites the Curiosity!'] },
    hd8: { n: 8, title: ['跟風神翼龍一起飛：穿過雷雨，被長嘴戳泡泡！', 'Flying with Quetzalcoatlus: through a thunderstorm, and poked by a long beak!'] },
  };
  // ---------- 文字：時光機急送 ----------
  // 每位乘客：哪一集、故事裡的年代（百萬年前）、車票上的線索
  const RIDER = {
    spino: { ep: 'hd6', at: 95, clue: ['今天摩洛哥沙漠底下的一條大河，水面冒出一面大背帆。', 'A great river under today’s Moroccan desert, where a huge sail rises out of the water.'] },
    stego: { ep: 'hd4', at: 150, clue: ['莫里森森林，背上兩排骨板的恐龍正在吃蕨類。', 'The Morrison forest, where dinosaurs with two rows of back plates are eating ferns.'] },
    eorap: { ep: 'hd2', at: 230, clue: ['盤古大陸，今天的阿根廷。那時候恐龍還不是老大！', 'Pangaea, in today’s Argentina. Back then dinosaurs were not in charge yet!'] },
    yutyr: { ep: 'hd5', at: 125, clue: ['中國遼寧的湖邊，遠方的火山在噴灰，到處是有羽毛的恐龍。', 'A lake in Liaoning, China, with a volcano puffing ash and feathered dinosaurs everywhere.'] },
    archae: { ep: 'hd5', at: 150, clue: ['德國南部炎熱乾燥的小島，像喜鵲那麼大、嘴裡有牙的鳥。', 'A hot, dry island in southern Germany: a magpie-sized bird with teeth.'] },
    steno: { ep: 'hd7', at: 180, clue: ['今天德國南部的海，長得像海豚的爬行動物在游泳。', 'The sea over today’s southern Germany, where dolphin-shaped reptiles swim.'] },
    plateo: { ep: 'hd2', at: 210, clue: ['三疊紀晚期的德國，大的板龍可以長到 10 公尺。', 'Late Triassic Germany, where big Plateosaurus grew to 10 metres.'] },
    quetz: { ep: 'hd8', at: 67, clue: ['白堊紀晚期的美國德州天空，翅膀跟小飛機一樣寬。', 'The Late Cretaceous sky over Texas, with wings as wide as a small plane.'] },
    trex: { ep: null, at: 67, clue: ['恐龍時代最後的大明星，住在北美洲。要在小行星撞擊<b>之前</b>到！', 'One of the last big stars of the dinosaur age, in North America. Get there <b>before</b> the asteroid!'] },
    mosa: { ep: 'hd7', at: 70, clue: ['白堊紀晚期的海，跟公車差不多長的海怪。', 'A Late Cretaceous sea, with a sea monster about as long as a bus.'] },
  };
  const LEVEL_TEXT = {
    periods: { ico: '🕰️', name: ['三個紀', 'Three periods'], short: ['三個紀', 'Periods'] },
    precise: { ico: '🎯', name: ['停準一點', 'Stop on the spot'], short: ['停準', 'Precise'] },
    order: { ico: '🔀', name: ['先送誰？', 'Who goes first?'], short: ['先送誰', 'Who first'] },
    impact: { ico: '☄️', name: ['小行星來了！', 'The asteroid is coming!'], short: ['小行星', 'Asteroid'] },
  };
  const READY = {
    periods: ['好奇號變成時光機了！三位乘客要回家。<b>按住 ◀ 往過去</b>開動，看到發亮的<b>車站</b>就提早<b>按 ▶ 煞車</b>，速度變<b>綠色</b>再按<b>🛬 下車！</b>', 'The Curiosity is now a time machine, and three passengers want to go home! <b>Hold ◀ Past</b> to get going. When you see a glowing <b>stop</b>, brake early with <b>▶</b>, and when the speed turns <b>green</b> press <b>🛬 Drop off!</b>'],
    precise: ['這次<b>車站藏起來了</b>！看車票上的年代，再看路邊的<b>里程牌</b>（像「1億2千萬」），停在對的年代下車。停錯了，乘客會說「這裡不是我家！」', 'This time the <b>stops are hidden</b>! Read the time on the ticket, watch the <b>signposts</b> by the road (like “120M”), and drop each passenger at the right time. Get it wrong and they will say “This isn’t my home!”'],
    order: ['時光機停在<b>侏羅紀</b>，<b>板龍</b>和<b>風神翼龍</b>一起上車。燃料只夠走一條好路線：<b>先送誰？</b>停在誰的車站，誰就下車。', 'The time machine is parked in the <b>Jurassic</b>, and <b>Plateosaurus</b> and <b>Quetzalcoatlus</b> both climb aboard. There is only enough fuel for a good route: <b>who goes first?</b> Whoever’s stop you park at gets off.'],
    impact: ['最後一關是真的事件：<b>6600 萬年前，一顆小行星撞上地球</b>。在撞擊<b>之前</b>把暴龍和滄龍送回家，下車後<b>馬上往未來逃</b>！', 'The last level really happened: <b>66 million years ago an asteroid hit the Earth</b>. Take T. rex and Mosasaurus home <b>before</b> it hits, then <b>escape to the future straight away</b>!'],
  };
  const FIX = {
    fast: ['改進：離車站還有一段路就<b>按反方向煞車</b>，速度表變<b>綠色</b>再下車。', 'Fix: <b>brake with the other arrow</b> well before the stop, and drop off when the speed meter turns <b>green</b>.'],
    early: ['改進：往<b>右邊（未來）</b>開一點，對照路邊的里程牌。', 'Fix: drive a little to the <b>right (the future)</b> and check the signposts.'],
    late: ['改進：往<b>左邊（過去）</b>開一點，對照路邊的里程牌。', 'Fix: drive a little to the <b>left (the past)</b> and check the signposts.'],
    after: ['改進：要停在紅色<b>撞擊線的左邊</b>（再早一點點）。', 'Fix: stop to the <b>left of the red impact line</b> (just a little earlier).'],
    fuel: ['改進：不要開過頭再倒回來，那樣最浪費燃料。', 'Fix: do not overshoot and come back, that wastes the most fuel.'],
    fuelorder: ['改進：<b>先送離你比較近的那一位</b>，再一路開到下一站，路線最短，燃料才夠。', 'Fix: <b>drop the nearer passenger first</b>, then carry on to the next stop. The shortest route saves fuel.'],
    wallnew: ['改進：往未來開的時候，快到「今天」要<b>提早煞車</b>。', 'Fix: when heading for the future, <b>brake early</b> before reaching today.'],
    wallold: ['改進：快到時光路盡頭要<b>提早煞車</b>。', 'Fix: <b>brake early</b> before the end of the time road.'],
    boom: ['改進：一下車就<b>馬上按住 ▶</b> 往未來衝，衝過綠色的安全線！', 'Fix: the moment they get off, <b>hold ▶</b> and race to the future past the green safety line!'],
  };
  const CLEAR = {
    periods: ['<b>三位都回家了！</b>離我們最近的是白堊紀，再來是侏羅紀，最遠的是三疊紀。恐龍時代從大約 2 億 3 千萬年前一直到 6600 萬年前，超過 1 億 6 千萬年！', '<b>All three are home!</b> Closest to us is the Cretaceous, then the Jurassic, and furthest back the Triassic. The age of dinosaurs ran from about 230 million to 66 million years ago, more than 160 million years!'],
    precise: ['<b>停得好準！</b>你看懂里程牌了。羽王龍和始祖鳥都有羽毛，<b>鳥就是恐龍家族的一支</b>。', '<b>Spot on!</b> You can read the signposts now. Yutyrannus and Archaeopteryx both had feathers: <b>birds are a branch of the dinosaur family</b>.'],
    order: ['<b>路線規劃大師！</b>先送近的板龍，再一路開到風神翼龍的年代，燃料剛好夠。風神翼龍是翼龍，<b>會飛的動物不一定是恐龍</b>！', '<b>Master route planner!</b> Drop the nearby Plateosaurus first, then drive all the way to Quetzalcoatlus’s time, and the fuel just lasts. Quetzalcoatlus was a pterosaur: <b>not everything that flies is a dinosaur</b>!'],
    impact: ['<b>你逃出來了！</b>6600 萬年前小行星撞擊以後，除了鳥以外的恐龍都滅絕了。看天上：<b>鳥就是活著的恐龍</b>。你只開了 6600 萬年就到暴龍家；從劍龍到暴龍可要 8200 萬年！', '<b>You escaped!</b> After the asteroid hit 66 million years ago, all the dinosaurs except birds died out. Look up: <b>birds are living dinosaurs</b>. You drove only 66 million years to reach T. rex, but from Stegosaurus to T. rex is 82 million!'],
  };
  // 紀錄卡：四張真實事件，加上一張「失敗也能拿」的
  const REC = {
    dawn: { ico: '🦎', d: ['2億3千萬年前', '231M yrs ago'], name: ['恐龍剛出現', 'The first dinosaurs'], text: ['在今天阿根廷的伊斯奇瓜拉斯托，最早的一批恐龍只有一公尺多長，那裡的動物化石裡恐龍只占一小部分：牠們還不是老大。', 'At Ischigualasto in today’s Argentina, the first dinosaurs were only about a metre long and made up a small share of the fossils found there: they were not in charge yet.'], how: ['過第 1 關', 'Clear level 1'] },
    arch: { ico: '🪶', d: ['1861', '1861'], name: ['找到始祖鳥', 'Archaeopteryx found'], text: ['德國南部的石灰岩裡先找到一根羽毛，接著是整隻始祖鳥：有羽毛，也有牙齒、爪子和骨頭尾巴，是恐龍變成鳥的重要證據。', 'First a single feather, then a whole Archaeopteryx turned up in limestone in southern Germany: feathers, but also teeth, claws and a bony tail. It is key evidence that birds came from dinosaurs.'], how: ['過第 2 關', 'Clear level 2'] },
    elasmo: { ico: '🔄', d: ['1868', '1868'], name: ['頭裝到尾巴上', 'Head on the tail'], text: ['古生物學家柯普把一隻長脖子的海生爬行動物（薄片龍）的頭，裝在尾巴那一端！1870 年別的科學家指出來，他才改正。放錯地方，科學家也會，改過來就好。', 'Palaeontologist Edward Cope put the head of a long-necked sea reptile, Elasmosaurus, on the end of its tail! Another scientist pointed it out in 1870 and he fixed it. Even scientists put things in the wrong place: you just fix it.'], how: ['失敗一次', 'Fail once'] },
    quetz: { ico: '🪽', d: ['1975', '1975'], name: ['風神翼龍有名字了', 'Quetzalcoatlus named'], text: ['美國德州大彎國家公園的河谷裡，冒出一根又長又空心、很薄的骨頭，原來是巨大翼龍的翅膀骨頭。1975 年取名風神翼龍。', 'In Big Bend National Park in Texas, a long, hollow, thin-walled bone was found poking out of a gully. It was the wing bone of a giant pterosaur, named Quetzalcoatlus in 1975.'], how: ['過第 3 關', 'Clear level 3'] },
    impact: { ico: '☄️', d: ['6600萬年前', '66M yrs ago'], name: ['小行星撞擊', 'The asteroid strike'], text: ['一顆小行星撞上今天墨西哥的猶加敦半島。大火、黑煙和灰塵讓地球又暗又冷，除了鳥以外的恐龍都滅絕了。', 'An asteroid hit what is now the Yucatán Peninsula in Mexico. Fires, soot and dust made the Earth dark and cold, and all the dinosaurs except the birds died out.'], how: ['過第 4 關', 'Clear level 4'] },
  };
  const REC_IDS = ['dawn', 'arch', 'quetz', 'impact', 'elasmo'];

  // ---------- 文字：恐龍超能力實驗室 ----------
  const STATION = {
    neck: { ico: '🦴', name: ['空氣骨頭', 'Air-filled bones'], who: ['腕龍', 'Brachiosaurus'], ep: 'hd3' },
    spino: { ico: '⛵', name: ['棘龍之謎', 'The Spinosaurus mystery'], who: ['棘龍', 'Spinosaurus'], ep: 'hd6' },
    egg: { ico: '🐣', name: ['魚龍生寶寶', 'An ichthyosaur birth'], who: ['魚龍', 'Ichthyosaur'], ep: 'hd7' },
  };
  const EVID = {
    bone: { ico: '🦴', name: ['骨頭又密又重', 'Dense, heavy bones'], look: ['把牠的腿骨切開來看：骨頭裡面幾乎是實心的，像企鵝和河馬那樣。', 'Slice a leg bone open: it is almost solid inside, like a penguin’s or a hippo’s.'],
      why: ['重重的骨頭比較容易沉下去，2022 年一個研究就用這個證據說棘龍會潛水。（另一派說：這麼大的身體，本來就需要粗重的骨頭撐著。）', 'Heavy bones make it easier to sink, and a 2022 study used this to argue Spinosaurus dived. (The other side says such a huge body simply needed thick, heavy bones to hold it up.)'] },
    tail: { ico: '🚣', name: ['尾巴像船槳', 'A paddle-like tail'], look: ['尾巴上的骨頭長長地往上、往下長，整條尾巴又高又扁。', 'The tail bones grow long spines up and down, so the whole tail is tall and flat.'],
      why: ['2020 年找到牠的尾巴，研究的人說它可以像槳一樣左右擺動推水前進。（另一派在 2022 年算過，說這條尾巴的力氣不夠。）', 'When its tail was found in 2020, the team said it could swing side to side like a paddle to push through water. (In 2022 the other side calculated that it was not strong enough.)'] },
    feet: { ico: '🦶', name: ['扁扁的腳、寬寬的爪', 'Flat feet, broad claws'], look: ['腳趾很長、爪子扁扁的，有人認為腳趾之間可能有蹼。', 'Long toes and flat claws, and some think there may have been webbing between the toes.'],
      why: ['2014 年的研究說，這樣的腳很適合在水裡划水，也不容易陷進軟泥巴。', 'The 2014 study said feet like these were good for paddling and for not sinking into soft mud.'] },
    sail: { ico: '⛵', name: ['背上的大帆', 'The great sail'], look: ['背上一根根骨頭長得好高，撐起一面大帆。', 'Very tall bones on its back hold up a huge sail.'],
      why: ['2022 年另一個研究用電腦模型算出：背著大帆在深水裡很容易翻倒，身體也太會浮，很難整隻潛下去。', 'Another 2022 study used a computer model and found that with a big sail it would tip over easily in deep water, and it floated too well to dive under completely.'] },
    neck: { ico: '🦢', name: ['長脖子、從上面往下咬', 'A long neck that strikes downward'], look: ['脖子長長的、可以往下彎，嘴巴又長又尖。', 'A long neck that can bend down, with a long, pointed snout.'],
      why: ['2021 年的研究說，這很像鷺鷥：站在淺水裡，脖子一伸、從上面往下咬魚。', 'A 2021 study said this is very like a heron: standing in shallow water and striking down at fish with its long neck.'] },
    teeth: { ico: '🐟', name: ['圓錐形的牙齒', 'Cone-shaped teeth'], look: ['牙齒圓圓尖尖的，不像暴龍那樣有鋸齒，很適合咬住滑溜溜的魚。', 'Round, pointed teeth with no saw edges like a T. rex’s, perfect for gripping slippery fish.'],
      why: ['兩派都同意棘龍吃很多魚！他們吵的是：牠是游著抓魚，還是站著抓魚。', 'Both sides agree Spinosaurus ate lots of fish! What they argue about is whether it caught them swimming or standing.'] },
  };
  const SIDE = { dive: ['🌊 潛水高手', '🌊 Diving expert'], wade: ['🦩 超大鷺鷥', '🦩 Giant heron'], both: ['🤝 兩邊都說得通', '🤝 Fits both'] };

  // ---------- 狀態 ----------
  let records = load('kidsci-dinotime-records', []); if (!Array.isArray(records)) records = []; records = records.filter((k) => REC[k]);
  let cleared = load('kidsci-dinotime-levels', []); if (!Array.isArray(cleared)) cleared = []; cleared = cleared.filter((i) => Number.isInteger(i) && M.LEVELS[i]);
  let best = load('kidsci-dinotime-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let badges = load('kidsci-dinotime-badges', []); if (!Array.isArray(badges)) badges = []; badges = badges.filter((k) => STATION[k]);
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  // cg：時光機急送。s 時光機（age 幾百萬年前、v 速度、fuel 燃料）、aboard 車上的乘客、legs 還沒上車的乘客、home 已經送到家的 [id, 年代]
  const cg = { lv: 0, s: M.startState(0), stage: 'ready', aboard: [], legs: [], home: [], cam: 0, keys: { L: false, R: false }, held: { L: false, R: false, cv: 0 }, thrust: 0,
    result: null, info: null, tries: 1, fails: 0, demo: false, auto: false, endT: 0, check: null, esc: 0, showRec: null, fresh: null, acc: 0, hint: {}, lastDrop: null, dropT: 0, period: '', mile: 0, stars: 0, warp: 0, flash: 0 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-dinotime-records', records);
    return true;
  }
  const lab = {
    st: 'neck',
    neck: { air: Array(M.NECK).fill(false), ang: 0.26, trying: false, t: 0, result: null, tries: 0 },
    spino: { order: M.EVIDENCE.map((e) => e.id), placed: [], wrong: null, vote: null, bal: 0, shake: 0 },
    egg: { way: null, stage: 'pick', pushes: 0, air: M.AIR, swim: 0, last: -9, out: 0, y: 0, tried: [], note: '', t: 0, bubbles: [] },
  };
  const mark = (k) => { if (!badges.includes(k)) { badges.push(k); save('kidsci-dinotime-badges', badges); return true; } return false; };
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
  const VIEW = { time: { x0: -300, x1: 300, y0: -230, y1: 250 }, lab: { x0: -300, x1: 300, y0: -236, y1: 206 } };
  const view = { ...VIEW.time };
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
  // 給動物描一圈深色的邊：先畫在暫存畫布上，再把剪影往四個方向偏一點點墊在下面
  const INK = [document.createElement('canvas'), document.createElement('canvas')];
  function inked(fn, col = 'rgba(24,30,22,.9)', w = 1.6) {
    const [a, b] = INK;
    if (a.width !== canvas.width || a.height !== canvas.height) { a.width = b.width = canvas.width; a.height = b.height = canvas.height; }
    const main = ctx, ca = a.getContext('2d'), cb = b.getContext('2d');
    ca.setTransform(1, 0, 0, 1, 0, 0); ca.clearRect(0, 0, a.width, a.height);
    ctx = ca; world(); fn(); ctx = main;
    cb.setTransform(1, 0, 0, 1, 0, 0); cb.globalCompositeOperation = 'source-over'; cb.clearRect(0, 0, b.width, b.height); cb.drawImage(a, 0, 0);
    cb.globalCompositeOperation = 'source-in'; cb.fillStyle = col; cb.fillRect(0, 0, b.width, b.height); cb.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const d = w * dpr;
    for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) ctx.drawImage(b, dx, dy);
    ctx.drawImage(a, 0, 0); ctx.restore(); world();
  }
  // 小工具
  const ell = (x, y, rx, ry, r = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, r, 0, 7); ctx.fill(); };
  const line = (x0, y0, x1, y1, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
  function eye(x, y, r = 3) { ctx.fillStyle = '#fff'; ell(x, y, r, r); ctx.fillStyle = '#16202c'; ell(x + r * 0.25, y, r * 0.55, r * 0.55); }
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  function lerpCol(stops, v) {
    // stops：[[值, '#rrggbb'], …]，值由大到小
    for (let i = 0; i < stops.length - 1; i++) {
      const [a, ca] = stops[i], [b, cb] = stops[i + 1];
      if (v <= a && v >= b) { const t = (a - v) / (a - b || 1), A = hex(ca), B = hex(cb); return `rgb(${A.map((n, k) => Math.round(mix(n, B[k], t))).join(',')})`; }
    }
    return v > stops[0][0] ? stops[0][1] : stops[stops.length - 1][1];
  }

  // ---------- 動物（都面向右邊，腳踩在 y=0） ----------
  function legPair(hx, hy, len, w, col, dark, ph, walk) {
    for (const [k, c] of [[Math.PI, dark], [0, col]]) {
      const s = Math.sin(ph + k) * walk, kx = hx + 8 + s * 6, ky = hy + len * 0.5, fx = hx + s * 12;
      ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(kx, ky); ctx.lineTo(fx, 0); ctx.stroke();
      ctx.lineWidth = w * 0.5; ctx.beginPath(); ctx.moveTo(fx - 3, 0); ctx.lineTo(fx + 11, 0); ctx.stroke();
    }
  }
  /** 兩條腿走路的恐龍：o.head 頭的大小、o.neck 長脖子、o.sail 背帆、o.snout 長嘴、o.fluff 羽毛 */
  function theropod(o) {
    const ph = time * (o.walk ? 5 : 1.4) + (o.ph || 0), bob = Math.sin(ph * 2) * (o.walk ? 1.5 : 0.6), wag = Math.sin(time * 1.6 + (o.ph || 0)) * 4;
    const col = o.col, dark = o.dark, hy = -46 + bob;
    // 尾巴
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-18, hy - 16); ctx.quadraticCurveTo(-70, hy - 18 + wag * 0.4, -118, hy - 10 + wag); ctx.quadraticCurveTo(-70, hy + 2, -14, hy + 10); ctx.fill();
    if (o.sail) { ctx.fillStyle = o.sail; ctx.beginPath(); ctx.moveTo(-38, hy - 12); for (let i = 0; i <= 8; i++) { const u = i / 8; ctx.lineTo(mix(-38, 36, u), hy - 18 - Math.sin(u * Math.PI) * 62 - (i % 2) * 3); } ctx.lineTo(36, hy - 16); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = 2; for (let i = 1; i < 8; i++) { const u = i / 8; ctx.beginPath(); ctx.moveTo(mix(-38, 36, u), hy - 14); ctx.lineTo(mix(-38, 36, u), hy - 16 - Math.sin(u * Math.PI) * 58); ctx.stroke(); } }
    legPair(-2, hy + 4, 44 - bob, o.legW || 12, col, dark, ph, o.walk ? 1 : 0);
    // 身體
    ctx.fillStyle = col; ell(0, hy, 42, 22, -0.12);
    ctx.fillStyle = o.belly || 'rgba(255,255,255,.18)'; ell(6, hy + 9, 30, 10, -0.12);
    // 脖子和頭
    const nx = o.neck ? 70 : 46, ny = hy - (o.neck ? 52 : 30), hs = o.head || 1;
    ctx.strokeStyle = col; ctx.lineWidth = o.neck ? 14 : 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(24, hy - 8); ctx.quadraticCurveTo(nx - 18, ny + 14, nx, ny); ctx.stroke();
    ctx.fillStyle = col;
    if (o.snout) { ctx.beginPath(); ctx.moveTo(nx - 10, ny - 10); ctx.quadraticCurveTo(nx + 30, ny - 12, nx + 62, ny - 2); ctx.lineTo(nx + 62, ny + 4); ctx.quadraticCurveTo(nx + 28, ny + 8, nx - 8, ny + 12); ctx.fill(); line(nx + 6, ny + 3, nx + 58, ny + 1, 1.6, dark); for (let i = 0; i < 6; i++) line(nx + 14 + i * 8, ny + 2, nx + 14 + i * 8, ny + 6, 2, '#fff8e6'); eye(nx + 2, ny - 5, 3.2); }
    else {
      ell(nx + 12 * hs, ny, 24 * hs, 13 * hs, 0.08);
      ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(nx - 6 * hs, ny + 5 * hs); ctx.lineTo(nx + 34 * hs, ny + 4 * hs); ctx.lineTo(nx + 28 * hs, ny + 12 * hs); ctx.lineTo(nx - 2 * hs, ny + 12 * hs); ctx.fill();
      if (o.teeth) for (let i = 0; i < 5; i++) { ctx.fillStyle = '#fff8e6'; ctx.beginPath(); const tx = nx + (4 + i * 6) * hs; ctx.moveTo(tx, ny + 4 * hs); ctx.lineTo(tx + 2.5 * hs, ny + 8 * hs); ctx.lineTo(tx + 5 * hs, ny + 4 * hs); ctx.fill(); }
      if (o.horn) { ctx.fillStyle = o.horn; ctx.beginPath(); ctx.moveTo(nx + 4 * hs, ny - 10 * hs); ctx.lineTo(nx + 10 * hs, ny - 19 * hs); ctx.lineTo(nx + 14 * hs, ny - 9 * hs); ctx.fill(); }
      eye(nx + 8 * hs, ny - 4 * hs, 3 * Math.min(1.3, hs));
    }
    // 小手
    line(26, hy + 2, 36, hy + 12 + Math.sin(ph) * 2, o.arm || 5, dark);
    if (o.fluff) { ctx.strokeStyle = o.fluff; ctx.lineWidth = 2.2; for (let i = 0; i < 16; i++) { const u = i / 15, x = mix(-112, 40, u), y = u < 0.72 ? mix(hy - 12, hy - 22, u) : mix(hy - 22, ny - 10, (u - 0.72) / 0.28); ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x - 5, y - 8 - Math.sin(time * 3 + i) * 2); ctx.stroke(); } }
  }
  /** 四條腿、長脖子：o.up 腕龍（脖子朝上）、否則梁龍（脖子往前，尾巴超長） */
  function sauropod(o) {
    const ph = time * 1.2 + (o.ph || 0), sway = Math.sin(ph) * 3, col = o.col, dark = o.dark;
    const fl = o.up ? 72 : 58, bl = o.up ? 58 : 60, by = -fl - 10;
    // 尾巴
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-50, by - 12); ctx.quadraticCurveTo(-110, by - 2 + sway, o.up ? -140 : -210, by + (o.up ? 18 : 6) + sway * 2); ctx.quadraticCurveTo(-100, by + 18, -46, by + 20); ctx.fill();
    // 遠的兩條腿
    for (const [x, len] of [[34, fl], [-34, bl]]) line(x + 8, by + 6, x + 8 + Math.sin(ph + 1) * 3, 0, 15, dark);
    // 身體
    ctx.fillStyle = col; ell(0, by, 64, 34, o.up ? -0.12 : 0);
    // 脖子
    const hx = o.up ? 86 + sway : 160, hy = o.up ? by - 128 : by - 18 + sway;
    ctx.strokeStyle = col; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(40, by - 6); ctx.quadraticCurveTo(o.up ? 74 : 100, o.up ? by - 40 : by - 34, hx, hy); ctx.stroke();
    ctx.fillStyle = col; ell(hx + 10, hy - 2, 18, 10, o.up ? -0.25 : 0.1);
    if (o.up) ell(hx + 4, hy - 9, 9, 8);
    eye(hx + 8, hy - 5, 2.6);
    // 近的兩條腿
    for (const [x, len] of [[34, fl], [-34, bl]]) { line(x, by + 4, x + Math.sin(ph) * 3, 0, 17, col); ctx.fillStyle = dark; ell(x + Math.sin(ph) * 3, -2, 11, 4); }
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ell(4, by + 14, 46, 12);
  }
  function stego(o) {
    const ph = time * 1.3 + (o.ph || 0), col = o.col, dark = o.dark, by = -48;
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-46, by - 8); ctx.quadraticCurveTo(-90, by - 6, -118, by + 6 + Math.sin(ph) * 4); ctx.quadraticCurveTo(-86, by + 14, -44, by + 18); ctx.fill();
    for (const [x, y, a] of [[-104, by + 2, -0.9], [-110, by + 6, -0.4], [-100, by + 12, 0.5], [-108, by + 14, 1]]) { ctx.fillStyle = '#efe2c2'; ctx.save(); ctx.translate(x, y + Math.sin(ph) * 3); ctx.rotate(a - 1.57); ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(0, -22); ctx.lineTo(3, 0); ctx.fill(); ctx.restore(); }
    line(30, by + 10, 32, 0, 14, dark); line(-30, by + 6, -28, 0, 16, dark);
    // 骨板（兩排交錯）
    for (let i = 0; i < 9; i++) { const u = i / 8, x = mix(-50, 40, u), top = by - 22 - Math.sin(u * Math.PI) * 18, h = 16 + Math.sin(u * Math.PI) * 18, side = i % 2; ctx.fillStyle = side ? o.plate : o.plate2; ctx.beginPath(); ctx.moveTo(x - 9, top + 12); ctx.lineTo(x + (side ? 3 : -3), top - h + 12); ctx.lineTo(x + 9, top + 12); ctx.fill(); }
    ctx.fillStyle = col; ell(0, by - 6, 58, 30, -0.05);
    ctx.beginPath(); ctx.moveTo(44, by - 4); ctx.quadraticCurveTo(64, by + 4, 74, by + 22); ctx.lineTo(62, by + 30); ctx.quadraticCurveTo(52, by + 14, 38, by + 12); ctx.fill();
    ell(74, by + 26, 13, 8, 0.4); eye(76, by + 22, 2.4);
    line(34, by + 10, 36 + Math.sin(ph) * 3, 0, 14, col); line(-26, by + 6, -24 + Math.sin(ph + 2) * 3, 0, 16, col);
    ctx.fillStyle = 'rgba(255,255,255,.16)'; ell(2, by + 8, 40, 10);
  }
  function sauro(o) {
    const ph = time * 2 + (o.ph || 0), col = o.col, dark = o.dark, by = -34;
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-46, by - 8); ctx.quadraticCurveTo(-100, by - 4 + Math.sin(ph) * 3, -140, by + 8); ctx.quadraticCurveTo(-96, by + 10, -44, by + 12); ctx.fill();
    line(36, by + 8, 38, 0, 11, dark); line(-30, by + 8, -28, 0, 12, dark);
    ctx.fillStyle = col; ell(0, by, 58, 17);
    ctx.beginPath(); ctx.moveTo(46, by - 12); ctx.quadraticCurveTo(80, by - 18, 104, by - 8); ctx.lineTo(104, by + 2); ctx.quadraticCurveTo(80, by + 10, 46, by + 10); ctx.fill();
    line(60, by + 1, 102, by - 3, 1.6, dark); eye(66, by - 9, 2.8);
    ctx.fillStyle = dark; for (let i = 0; i < 9; i++) ell(-50 + i * 12, by - 15, 4, 3);
    line(34, by + 8, 34 + Math.sin(ph) * 4, 0, 12, col); line(-34, by + 8, -34 + Math.sin(ph + 2) * 4, 0, 13, col);
  }
  /** 會拍翅膀的小傢伙：o.four 四隻翅膀（小盜龍）、o.teeth 有牙齒有爪（始祖鳥）、否則是今天的鳥 */
  function flyer(o) {
    const f = Math.sin(time * (o.four ? 2 : 9) + (o.ph || 0)), col = o.col;
    ctx.fillStyle = col;
    // 尾巴
    if (o.four || o.teeth) { ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-46, -6); ctx.lineTo(-48, 6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = o.accent; ctx.lineWidth = 1.5; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-14 - i * 6, 0); ctx.lineTo(-18 - i * 6, -5 - (i % 2) * 2); ctx.stroke(); } }
    else { ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-22, -5); ctx.lineTo(-22, 5); ctx.fill(); }
    // 翅膀
    const wing = (dx, dy, span, up) => { ctx.fillStyle = o.accent; ctx.beginPath(); ctx.moveTo(dx, dy); ctx.quadraticCurveTo(dx - span * 0.3, dy - span * up, dx - span * 0.6, dy - span * up * 0.9); ctx.lineTo(dx - span * 0.1, dy + 3); ctx.fill(); };
    if (o.four) { wing(6, -2, 34, 0.35); wing(-12, 4, 26, -0.25); }
    else wing(4, -2, o.teeth ? 30 : 22, 0.5 * f + 0.2);
    ctx.fillStyle = col; ell(0, 0, 13, 7, -0.1); ell(13, -4, 7, 6);
    ctx.fillStyle = o.teeth ? col : '#f2b134'; ctx.beginPath(); ctx.moveTo(18, -5); ctx.lineTo(28, -3); ctx.lineTo(18, -1); ctx.fill();
    if (o.teeth) { ctx.fillStyle = '#fff'; for (const x of [20, 23.5]) { ctx.beginPath(); ctx.moveTo(x, -2); ctx.lineTo(x + 1, 0.5); ctx.lineTo(x + 2, -2); ctx.fill(); } line(6, 2, 10, 8, 1.6, '#3a2a20'); }
    eye(14, -6, 1.8);
  }
  /** 風神翼龍（翼龍，不是恐龍）：翅膀是皮膜，靠一根很長的第四根手指撐開；長嘴沒有牙齒（中心在 0,0，面向右邊） */
  function pterosaur(o) {
    const f = Math.sin(time * 2.2 + (o.ph || 0)), col = o.col, dark = o.dark, up = f * 18;
    // 遠的翅膀
    ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(6, -2); ctx.lineTo(-30, -40 - up * 0.6); ctx.lineTo(-82, -26 - up); ctx.quadraticCurveTo(-40, -6, -14, 4); ctx.closePath(); ctx.fill();
    // 身體、腳
    ctx.fillStyle = col; ell(0, 0, 20, 9, -0.1); line(-14, 4, -26, 12, 3, dark);
    // 脖子和頭：頭冠、沒有牙齒的長嘴
    ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(14, -4); ctx.quadraticCurveTo(30, -16, 40, -26); ctx.stroke();
    ctx.fillStyle = o.crest; ctx.beginPath(); ctx.moveTo(36, -30); ctx.lineTo(26, -50); ctx.lineTo(46, -32); ctx.fill();
    ctx.fillStyle = col; ell(42, -28, 9, 6, -0.2);
    ctx.fillStyle = o.beak; ctx.beginPath(); ctx.moveTo(46, -33); ctx.lineTo(96, -20); ctx.lineTo(46, -22); ctx.fill();
    line(50, -26, 92, -20.5, 1.2, dark); eye(42, -30, 2.4);
    // 近的翅膀：前臂＋超長的第四根手指撐開皮膜
    const tipX = -70, tipY = 30 + up;
    ctx.fillStyle = o.wing; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-2, 10 + up * 0.3); ctx.lineTo(tipX, tipY); ctx.quadraticCurveTo(-46, 12, -16, 6); ctx.closePath(); ctx.fill();
    line(10, 0, -2, 10 + up * 0.3, 3.5, dark); line(-2, 10 + up * 0.3, tipX, tipY, 2.6, dark);
  }
  /** 海裡的爬行動物：kind 'ichthy' 魚龍、'mosa' 滄龍、'plesio' 蛇頸龍（中心在 0,0） */
  function swimmer(kind, o) {
    const ph = time * 2.4 + (o.ph || 0), w = Math.sin(ph), col = o.col, dark = o.dark;
    if (kind === 'ichthy') {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-44, 0); ctx.lineTo(-68, -22 + w * 4); ctx.lineTo(-60, 0); ctx.lineTo(-68, 22 + w * 4); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(10, -30); ctx.lineTo(18, -10); ctx.fill();
      ctx.fillStyle = dark; ctx.beginPath(); ctx.moveTo(10, 8); ctx.lineTo(0, 24 + w * 3); ctx.lineTo(20, 10); ctx.fill(); ctx.beginPath(); ctx.moveTo(-26, 8); ctx.lineTo(-34, 18); ctx.lineTo(-18, 9); ctx.fill();
      ctx.fillStyle = col; ell(0, 0, 50, 15); ctx.beginPath(); ctx.moveTo(40, -6); ctx.lineTo(82, -1); ctx.lineTo(82, 2); ctx.lineTo(40, 6); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.3)'; ell(2, 7, 40, 6); eye(36, -3, 5);
    } else if (kind === 'mosa') {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-60, -6); ctx.quadraticCurveTo(-110, w * 8, -150, 4 + w * 10); ctx.lineTo(-150, 24 + w * 10); ctx.quadraticCurveTo(-120, 10, -60, 10); ctx.fill();
      ctx.fillStyle = dark; for (const [x, y, a] of [[40, 12, 0.6], [-40, 12, 0.7]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a + w * 0.2); ell(-10, 8, 20, 6); ctx.restore(); }
      ctx.fillStyle = col; ell(0, 0, 74, 15);
      ctx.beginPath(); ctx.moveTo(60, -10); ctx.quadraticCurveTo(100, -14, 122, -3); ctx.lineTo(122, 4); ctx.quadraticCurveTo(96, 12, 60, 10); ctx.fill();
      line(70, 2, 118, 0, 1.8, dark); for (let i = 0; i < 6; i++) line(76 + i * 7, 1, 76 + i * 7, 5, 2, '#fff8e6');
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ell(0, 8, 60, 5); eye(82, -6, 3.4);
    } else {
      ctx.fillStyle = dark; for (const [x, y, a] of [[18, 10, 0.5], [-20, 10, 0.7]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a + w * 0.35); ell(-12, 6, 22, 6); ctx.restore(); }
      ctx.fillStyle = col; ell(0, 0, 36, 15); ctx.beginPath(); ctx.moveTo(-32, -2); ctx.lineTo(-52, 2); ctx.lineTo(-32, 6); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(26, -4); ctx.quadraticCurveTo(52, -26 + w * 3, 72, -44 + w * 4); ctx.stroke();
      ctx.fillStyle = col; ell(78, -46 + w * 4, 10, 6); eye(80, -48 + w * 4, 2.2);
    }
  }
  function person(x, y, s, col) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    line(-6, -30, -8, 0, 7, '#2b3b5c'); line(6, -30, 8, 0, 7, '#2b3b5c');
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-13, -66, 26, 40, 8); ctx.fill();
    line(-12, -58, -24, -40 + Math.sin(time * 3) * 4, 6, col); line(12, -58, 26, -76 + Math.sin(time * 3) * 6, 6, col);
    ctx.fillStyle = '#f1c9a0'; ell(0, -80, 12, 13); ctx.fillStyle = '#3a2a20'; ell(0, -88, 13, 7);
    ctx.restore();
  }
  /** 依照 id 畫一隻明星：x, y 腳底（海裡的是中心），s 大小，dir 方向 */
  function drawStar(id, x, y, s, dir = 1, walk = false) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    const P = {
      eorap: () => theropod({ col: '#d07a3c', dark: '#9a4f22', belly: '#f3c58a', head: 0.75, walk, ph: 1, legW: 9 }),
      sauro: () => sauro({ col: '#6f7a44', dark: '#48512a' }),
      plateo: () => theropod({ col: '#c99a46', dark: '#8a6526', neck: true, head: 0.6, walk, ph: 2 }),
      brachio: () => sauropod({ col: '#6e9a52', dark: '#4a6e36', up: true }),
      diplo: () => sauropod({ col: '#b67a45', dark: '#7a4e2a', up: false, ph: 2 }),
      stego: () => stego({ col: '#7c9a3e', dark: '#54702a', plate: '#e86a2c', plate2: '#c24e1e' }),
      allo: () => theropod({ col: '#b0744c', dark: '#7a4a2c', teeth: true, horn: '#7a4a2c', walk, ph: 3 }),
      archae: () => flyer({ col: '#5a4636', accent: '#2f2620', teeth: true }),
      yutyr: () => theropod({ col: '#c8935e', dark: '#8a5c34', teeth: true, fluff: '#ead1a6', head: 1.1, walk, ph: 4 }),
      micro: () => flyer({ col: '#2f3a5e', accent: '#4c6aa8', four: true, ph: 1 }),
      spino: () => theropod({ col: '#7d6a4a', dark: '#4f402a', sail: '#d8582e', snout: true, ph: 5 }),
      carcha: () => theropod({ col: '#9a6050', dark: '#683a2e', teeth: true, head: 1.2, walk, ph: 6 }),
      trex: () => theropod({ col: '#8a6446', dark: '#5a3e28', teeth: true, head: 1.45, arm: 3.5, walk, ph: 7, legW: 15 }),
      steno: () => swimmer('ichthy', { col: '#5d86a8', dark: '#3b5f80' }),
      mosa: () => swimmer('mosa', { col: '#4f7466', dark: '#2f5045' }),
      plesio: () => swimmer('plesio', { col: '#6f92a8', dark: '#486a80', ph: 2 }),
      bird: () => flyer({ col: '#3f6fb0', accent: '#2a4f86' }),
      quetz: () => pterosaur({ col: '#d9cbb4', dark: '#7a6a58', wing: 'rgba(196,128,92,.92)', crest: '#d8582e', beak: '#efe2c2' }),
    };
    if (P[id]) P[id]();
    ctx.restore();
    if (id === 'human') person(x, y, s * 1.6, '#e2543a');
  }

  // ---------- 玩法一：時光機急送 ----------
  // 畫面：上面一條全程時間軸（小地圖），中間是窗外的風景和「時光路」，下面是速度表和燃料表。
  // 時光路上，100 萬年畫成 PX 單位；左邊是過去、右邊是未來。時光機的 age 越大越往左。
  const PX = 14;
  const SC = { x0: -296, x1: 296, y0: -174, y1: 150 };   // 窗外
  const ROADY = 92;                                     // 路面上緣
  const BAR = { x0: -284, x1: 232, y: -206, h: 14 };     // 上面的全程時間軸
  const PCOL = { tri: '#a65ca8', jur: '#3f9a63', cre: '#2f8fbf', ceno: '#c99a2e' };
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  const xOf = (age) => (cg.cam - age) * PX;              // 時光路上某個年代在畫面上的位置
  const barX = (age) => mix(BAR.x0, BAR.x1, (M.ROAD - age) / M.ROAD);
  const sName = (id) => L(STAR[id].name);
  const shortMa = (m) => (lang ? (m <= 0 ? 'Today' : `${m}M`) : m <= 0 ? '今天' : M.zhMa(m, '').replace(/ /g, ''));
  // 路邊的居民：[站的年代, 深度（0 前面、1 後面）, 方向]
  const SIDE_AT = { eorap: [229.5, 0, 1], sauro: [231.5, 0.7, -1], plateo: [209, 0.25, 1], brachio: [154.5, 0.85, 1], diplo: [152.6, 1, -1], stego: [151.5, 0.15, 1], allo: [148.5, 0.5, -1], yutyr: [125, 0.15, 1], carcha: [97.6, 0.75, 1], spino: [96, 0.6, -1], trex: [67.2, 0.2, 1], human: [4.5, 0.1, 1] };
  const AIR_AT = { archae: [150.4, 0.2, 1], micro: [122, 0.4, 1], quetz: [67.8, 0.1, -1], bird: [7, 0.3, 1], bird2: [16, 0.6, -1], bird3: [30, 0.2, 1] };
  const SEA_AT = { steno: [179, 0.3, 1], mosa: [74, 0.4, -1] };
  const WATER = [[188, 170], [101, 90], [82, 68]];       // 有水的年代（湖、河、海），畫在路後面
  const SCALE = { eorap: 0.42, sauro: 0.4, plateo: 0.42, brachio: 0.5, diplo: 0.34, stego: 0.42, allo: 0.38, yutyr: 0.44, carcha: 0.42, spino: 0.46, trex: 0.5, human: 0.42, archae: 0.9, micro: 0.8, quetz: 0.62, bird: 0.8, steno: 0.6, mosa: 0.42 };
  const vis = (x, m = 0) => x > SC.x0 - m && x < SC.x1 + m;
  const levelRiders = (i = cg.lv) => M.level(i).legs.flat();
  const showStop = (id) => lvNow().show || cg.hint[id] || cg.demo;
  const ready = () => cg.stage === 'drive' && Math.abs(cg.s.v) <= M.VLAND && cg.aboard.some((id) => M.inWin(id, cg.s.age, lvNow().tol)) && !(lvNow().impact && cg.s.age < M.IMPACT);
  const hereWin = () => cg.aboard.filter((id) => M.inWin(id, cg.s.age, lvNow().tol));

  function resetRun(keepCheck = false) {
    const lv = lvNow();
    if (keepCheck && cg.check) {
      const k = cg.check;
      Object.assign(cg, { s: { ...cg.s, age: k.age, fuel: k.fuel, v: 0, burn: 0, hit: null }, aboard: [...k.aboard], legs: k.legs.map((l) => [...l]), home: k.home.map((h) => [...h]), stage: k.escape ? 'escape' : 'drive', esc: M.ESCAPE_T });
      cg.cam = k.age;
    } else {
      const legs = lv.legs.map((l) => [...l]);
      Object.assign(cg, { s: M.startState(cg.lv), aboard: legs.shift(), legs, home: [], stage: 'ready', check: null, esc: M.ESCAPE_T });
      cg.cam = lv.start;
    }
    Object.assign(cg, { result: null, info: null, endT: 0, acc: 0, lastDrop: null, dropT: 0, thrust: 0, flash: 0, warp: 0 });
    cg.keys = { L: false, R: false }; cg.held = { L: false, R: false, cv: 0 };
    cg.period = M.periodOf(cg.s.age).id; cg.mile = Math.round(cg.s.age / 10);
    parts.length = 0; stopRoar();
  }
  function saveCheck(escape = false) { cg.check = { age: cg.s.age, fuel: cg.s.fuel, aboard: [...cg.aboard], legs: cg.legs.map((l) => [...l]), home: cg.home.map((h) => [...h]), escape }; }
  function selectLevel(i) {
    if (i > unlockedLevel() || ['drive', 'escape'].includes(cg.stage) || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.fails = 0; cg.showRec = null; cg.demo = false; cg.auto = false; resetRun(); pop(560, 0.1); renderPanel();
  }
  function startRun(demo = false) {
    if (['drive', 'escape'].includes(cg.stage)) return;
    ac(); if (cg.stage !== 'ready' || demo) resetRun();
    cg.demo = !!demo; cg.stage = 'drive'; cg.showRec = null; saveCheck();
    tone('sine', 300, 700, 0.35, 0.1); boardFx(cg.aboard); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() {
    if (['drive', 'escape'].includes(cg.stage)) return;
    ac(); cg.tries++;
    const full = !cg.check || cg.result === 'fuel' || cg.stage === 'clear' || cg.demo;
    cg.demo = false; cg.auto = false;
    if (full) { resetRun(); startRun(); return; }
    resetRun(true); tone('sine', 300, 700, 0.3, 0.08); renderPanel();
  }
  function demo() { if (['drive', 'escape'].includes(cg.stage)) return; cg.auto = false; resetRun(); startRun(true); }
  function boardFx(ids) { ids.forEach((id, k) => setTimeout(() => { floatText(`${STAR[id].ico} ${T('上車了！', 'All aboard!')}`, xOf(cg.s.age), ROADY - 120 - k * 26); pop(700 + k * 120, 0.08); }, k * 250)); }
  function nextRider() {
    if (cg.stage !== 'drop') return;
    ac();
    if (!cg.aboard.length) { cg.aboard = cg.legs.shift() || []; boardFx(cg.aboard); }
    cg.stage = 'drive'; saveCheck(); renderPanel();
  }
  function land() {
    if (cg.stage !== 'drive') return;
    ac(); const lv = lvNow(), r = M.tryLand(cg.s, cg.aboard, lv);
    tone('square', 190, 120, 0.14, 0.12);
    if (r.result !== 'ok') { finishFail(r.result, r); return; }
    // 下車！
    for (const id of r.drop) cg.home.push([id, cg.s.age]);
    cg.aboard = cg.aboard.filter((id) => !r.drop.includes(id));
    cg.s = { ...cg.s, v: 0 }; cg.lastDrop = r.drop; cg.dropT = 0; cg.fresh = null;
    confetti(xOf(cg.s.age), ROADY - 40); ding(); setTimeout(() => ding(), 240);
    floatText(`${r.drop.map((id) => STAR[id].ico).join('')} ${T('回家了！', 'Home!')}`, xOf(cg.s.age), ROADY - 130);
    if (!cg.aboard.length && !cg.legs.length) {
      if (lv.impact) { cg.stage = 'escape'; cg.esc = M.ESCAPE_T; saveCheck(true); boom(0.35); }
      else finishClear();
    } else cg.stage = 'drop';
    renderPanel();
  }
  function finishFail(reason, info = null) {
    cg.stage = 'fail'; cg.result = reason; cg.info = info; cg.endT = 0; cg.fails++; cg.fresh = null; stopRoar();
    cg.held = { L: false, R: false, cv: 0 }; cg.keys = { L: false, R: false };
    const x = xOf(cg.s.age);
    if (info && info.who) cg.hint[info.who] = true;
    if (lvNow().show === false) for (const id of cg.aboard) cg.hint[id] = true;
    if (['fast', 'wallnew', 'wallold'].includes(reason)) { crash(x, ROADY - 50); }
    else if (reason === 'boom') { cg.flash = 1; explode(x, ROADY - 60); }
    else if (reason === 'fuel') { tone('sawtooth', 220, 50, 1.1, 0.08); for (let i = 0; i < 16; i++) puff(x + rnd(-30, 30), ROADY - 60, rnd(-30, 30), rnd(-60, -20), 'smoke', rnd(6, 12), rnd(1, 2), '120,120,130'); }
    else { tone('sine', 340, 200, 0.4, 0.12); setTimeout(() => tone('sine', 280, 160, 0.45, 0.1), 220); if (!reduce) shake = 0.15; }
    if (!cg.demo) unlock('elasmo');
    renderPanel();
  }
  function finishClear() {
    const lv = lvNow();
    cg.stage = 'clear'; cg.endT = 0; cg.stars = M.starsFor(cg.s.fuel, cg.lv); stopRoar();
    if (lv.impact) { cg.s = { ...cg.s, age: 0, v: 0 }; cg.cam = 0; cg.warp = 1; cg.home = []; }
    confetti(xOf(cg.s.age), ROADY - 60); setTimeout(() => confetti(xOf(cg.s.age) - 120, ROADY - 90), 300);
    ding(); setTimeout(() => ding(), 260); setTimeout(() => boom(0.25), 420);
    if (!cg.demo) {
      if (!cleared.includes(cg.lv)) { cleared.push(cg.lv); save('kidsci-dinotime-levels', cleared); }
      if ((best[cg.lv] || 0) < cg.stars) { best[cg.lv] = cg.stars; save('kidsci-dinotime-stars', best); }
      unlock(['dawn', 'arch', 'quetz', 'impact'][cg.lv]);
    }
    renderPanel();
  }
  function crash(x, y) {
    for (let i = 0; i < 26; i++) { const a = rnd(6.28), v = rnd(30, 160); puff(x + rnd(-20, 20), y + rnd(-10, 10), Math.cos(a) * v, Math.sin(a) * v, 'fire', rnd(4, 9), rnd(0.3, 0.8)); }
    for (let i = 0; i < 26; i++) puff(x + rnd(-30, 30), y + rnd(-10, 10), rnd(-40, 40), rnd(-70, -20), 'smoke', rnd(8, 16), rnd(1.2, 2.6), '80,76,84');
    for (let i = 0; i < 10; i++) { const a = rnd(-3, -0.2), v = rnd(100, 220); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'debris', rnd(2, 5), rnd(1, 1.8)); }
    boom(0.55); if (!reduce) shake = 0.45;
  }
  const inputThrust = () => {
    const L = cg.held.L || cg.keys.L || cg.held.cv === 1, R = cg.held.R || cg.keys.R || cg.held.cv === -1;
    return (L ? 1 : 0) - (R ? 1 : 0);
  };
  function stepTime(dt) {
    stepParts(dt);
    const lv = lvNow();
    cg.flash = Math.max(0, cg.flash - dt * 1.6); cg.warp = Math.max(0, cg.warp - dt * 0.9);
    if (cg.stage === 'drive' || cg.stage === 'escape') {
      const esc = cg.stage === 'escape';
      let auto = null;
      if (cg.demo || cg.auto) auto = esc ? { thrust: -1, land: false } : M.autopilot(cg.s, cg.aboard, lv);
      const th = auto ? auto.thrust : inputThrust();
      cg.thrust = th;
      cg.acc += dt;
      while (cg.acc >= DT && (cg.stage === 'drive' || cg.stage === 'escape')) {
        cg.acc -= DT;
        cg.s = M.drive(cg.s, th, DT, esc);
        if (esc) {
          cg.esc -= DT;
          if (cg.s.age <= M.SAFE) { escaped(); break; }
          if (cg.esc <= 0) { finishFail('boom'); break; }
        } else {
          const end = M.checkEnd(cg.s, cg.aboard, lv);
          if (end) { finishFail(end); break; }
          if (auto && auto.land) { land(); break; }
        }
      }
      // 聲音：引擎的嗡嗡聲，越快越高
      if (cg.s.burn) setRoar(0.32, 220 + Math.abs(cg.s.v) * 14); else setRoar(Math.abs(cg.s.v) > 6 ? 0.12 : 0, 160 + Math.abs(cg.s.v) * 8, 0.3);
      // 經過里程牌、進入新的年代
      const mile = Math.round(cg.s.age / 10);
      if (mile !== cg.mile) { cg.mile = mile; tone('sine', 1400, 1300, 0.04, 0.03); }
      const per = M.periodOf(cg.s.age).id;
      if (per !== cg.period) { cg.period = per; floatText(T(`歡迎來到${L(PERIOD[per].name)}！`, `Welcome to the ${L(PERIOD[per].name)}!`), 0, -60); pop(900, 0.06); }
      if (cg.s.burn && Math.random() < dt * 30) { const x = xOf(cg.s.age) + cg.s.burn * 44; puff(x, ROADY - 52 + rnd(-6, 6), cg.s.burn * rnd(40, 90), rnd(-10, 10), 'spark', rnd(1.5, 3), rnd(0.2, 0.45)); }
    } else if (cg.stage === 'drop') {
      cg.dropT += dt;
      if ((cg.demo || cg.auto) && cg.dropT > 1.4) nextRider();
      else if (!cg.demo && !cg.auto && inputThrust() && cg.dropT > 0.5) nextRider();
      stopRoar();
    } else { cg.endT += dt; stopRoar(); }
    // 鏡頭：跟著時光機，往前多看一點
    const want = cg.s.age + clamp(cg.s.v * 0.25, -10, 10);
    cg.cam += (want - cg.cam) * (reduce ? 1 : Math.min(1, dt * 6));
    updateTime();
  }
  function escaped() {
    cg.stage = 'drive'; tone('sine', 400, 1200, 0.5, 0.1);
    floatText(T('安全了！', 'Safe!'), 0, -40);
    finishClear();
  }

  // ---------- 畫：窗外的風景 ----------
  // ---------- 粒子：火花、煙、碎片、彩帶 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'smoke') { p.vy -= 14 * dt; p.vx *= 1 - dt * 0.8; p.r += dt * 16; }
      else if (p.kind === 'fire') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 10; }
      else if (p.kind === 'debris') p.vy += 340 * dt;
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vy += 60 * dt; }
      else if (p.kind === 'ash') { p.vx = Math.sin(time * 2 + p.rot) * 12; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'smoke') { ctx.fillStyle = `rgba(${p.col || '200,196,205'},${0.5 * a})`; ell(p.x, p.y, p.r, p.r); }
      else if (p.kind === 'fire') { ctx.fillStyle = a > 0.6 ? `rgba(255,244,190,${a})` : a > 0.3 ? `rgba(255,170,60,${a})` : `rgba(220,70,40,${a})`; ell(p.x, p.y, p.r, p.r); }
      else if (p.kind === 'debris') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = `rgba(190,196,206,${Math.min(1, a * 2)})`; ctx.fillRect(-p.r, -p.r * 0.4, p.r * 2, p.r * 0.8); ctx.restore(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,${200 + 55 * a},${120 + 100 * a},${a})`; ell(p.x, p.y, p.r, p.r); }
      else if (p.kind === 'ash') { ctx.fillStyle = `rgba(70,70,76,${Math.min(0.8, a)})`; ell(p.x, p.y, p.r, p.r); }
    }
  }
  function explode(x, y) {
    for (let i = 0; i < 60; i++) { const a = rnd(6.28), v = rnd(30, 230); puff(x + rnd(-14, 14), y + rnd(-20, 20), Math.cos(a) * v, Math.sin(a) * v, 'fire', rnd(5, 14), rnd(0.5, 1.2)); }
    for (let i = 0; i < 36; i++) { const a = rnd(6.28), v = rnd(10, 90); puff(x, y + rnd(-30, 30), Math.cos(a) * v, Math.sin(a) * v - 20, 'smoke', rnd(10, 22), rnd(1.6, 3.4), '70,64,72'); }
    for (let i = 0; i < 16; i++) { const a = rnd(-3.0, -0.1), v = rnd(120, 300); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'debris', rnd(3, 8), rnd(1.4, 2.4)); }
    boom(1); if (!reduce) shake = 0.7;
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 60; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 260); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.4, 2.4), cols[i % cols.length]); }
  }

  const LANDS = [
    { p0: [-0.18, -0.32], p1: [-0.58, -0.38], r: [0.3, 0.2] },   // 北美
    { p0: [-0.16, 0.22], p1: [-0.38, 0.36], r: [0.16, 0.26] },    // 南美
    { p0: [0.28, -0.36], p1: [0.4, -0.42], r: [0.38, 0.2] },      // 歐亞
    { p0: [0.06, 0.02], p1: [0.06, 0.12], r: [0.2, 0.26] },       // 非洲
    { p0: [0.2, 0.3], p1: [0.4, 0.02], r: [0.08, 0.1] },          // 印度
    { p0: [0.24, 0.56], p1: [0.74, 0.46], r: [0.14, 0.1] },       // 澳洲
    { p0: [0.02, 0.58], p1: [0.1, 0.84], r: [0.26, 0.1] },        // 南極
  ];
  function miniMap(x, y, w, h, age) {
    const f = Math.pow(M.drift(age), 1.15);
    ctx.fillStyle = 'rgba(10,30,55,.82)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.roundRect(x + 3, y + 3, w - 6, h - 6, 6); ctx.clip();
    ctx.fillStyle = '#2b6e9e'; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = lerpCol([[250, '#c9a063'], [150, '#8fae5f'], [0, '#7cb85a']], age);
    for (const l of LANDS) { const cx = x + w / 2 + mix(l.p0[0], l.p1[0], f) * w * 0.5, cy = y + h / 2 + mix(l.p0[1], l.p1[1], f) * h * 0.5; ell(cx, cy, l.r[0] * w * 0.5, l.r[1] * h * 0.5); }
    ctx.restore();
    label(L(PERIOD[M.periodOf(age).id].map), x + w / 2, y + h + 10, { size: 11, color: '#e8f4ff' });
  }
  function plant(kind, x, y, s, age) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const sw = Math.sin(time * 1.1 + x) * 2;
    if (kind === 'conifer') { line(0, 0, 0, -70, 6, '#6b4a2e'); ctx.fillStyle = lerpCol([[250, '#4f6b3a'], [0, '#2f6b3f']], age); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-22 + i * 4, -20 - i * 16); ctx.lineTo(sw, -52 - i * 16); ctx.lineTo(22 - i * 4, -20 - i * 16); ctx.fill(); } }
    else if (kind === 'fern') { ctx.strokeStyle = '#4f8f3a'; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(i * 8, -18, i * 16 + sw, -26 + Math.abs(i) * 6); ctx.stroke(); } }
    else if (kind === 'cycad') { line(0, 0, 0, -22, 8, '#7a5a34'); ctx.strokeStyle = '#5f9a3e'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(i * 8, -40, i * 14 + sw, -30 + Math.abs(i) * 3); ctx.stroke(); } }
    else if (kind === 'flower') { line(0, 0, sw, -18, 2, '#4f8f3a'); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28; ctx.fillStyle = '#f2a3c2'; ell(sw + Math.cos(a) * 4, -18 + Math.sin(a) * 4, 3.2, 3.2); } ctx.fillStyle = '#ffd45a'; ell(sw, -18, 2.4, 2.4); }
    else if (kind === 'tree') { line(0, 0, 0, -50, 7, '#6b4a2e'); ctx.fillStyle = '#4c9a46'; ell(sw, -64, 28, 22); ell(-14 + sw, -52, 18, 14); ell(14 + sw, -54, 18, 14); }
    else if (kind === 'grass') { ctx.strokeStyle = '#6fb34a'; ctx.lineWidth = 2; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 3, 0); ctx.lineTo(i * 4 + sw, -12 - Math.abs(i)); ctx.stroke(); } }
    ctx.restore();
  }
  // 偽亂數：同一個位置每次都長一樣的植物
  const hash = (k) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const wet = (age) => WATER.some(([o, y]) => age <= o && age >= y);
  function plantKind(age, r) {
    if (age <= 30 && r < 0.35) return 'grass';
    if (age <= 66) return r < 0.6 ? 'tree' : r < 0.8 ? 'flower' : 'fern';
    if (age <= 100 && r < 0.3) return 'tree';
    if (age <= 125 && r < 0.5) return 'flower';
    if (age > 201) return r < 0.35 ? 'conifer' : r < 0.6 ? 'cycad' : r < 0.75 ? 'fern' : null;   // 三疊紀：乾，植物比較少
    return r < 0.4 ? 'conifer' : r < 0.7 ? 'cycad' : 'fern';
  }
  function drawScenery() {
    const lv = lvNow(), age = cg.cam, ashy = cg.stage === 'fail' && cg.result === 'after';
    ctx.save(); ctx.beginPath(); ctx.roundRect(SC.x0, SC.y0, SC.x1 - SC.x0, SC.y1 - SC.y0, 20); ctx.clip();
    const sky = ctx.createLinearGradient(0, SC.y0, 0, 20);
    sky.addColorStop(0, ashy ? '#4a4548' : lerpCol([[250, '#f0a65e'], [200, '#e9b46e'], [150, '#7fc4e4'], [100, '#73bce8'], [60, '#6fb6ea'], [0, '#6ab0f0']], age));
    sky.addColorStop(1, ashy ? '#7a6f6a' : lerpCol([[250, '#fde0b2'], [150, '#e4f4ea'], [0, '#e9f6ff']], age));
    ctx.fillStyle = sky; ctx.fillRect(SC.x0, SC.y0, 600, 400);
    // 逃離小行星：天空變紅
    if (cg.stage === 'escape') { ctx.fillStyle = `rgba(255,80,40,${0.18 + 0.12 * Math.sin(time * 9)})`; ctx.fillRect(SC.x0, SC.y0, 600, 400); }
    ctx.fillStyle = 'rgba(255,240,180,.9)'; ell(-200, -140, 20, 20);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (const [x0, y, w] of [[-120, -150, 60], [130, -136, 76], [10, -160, 48]]) { const cx = ((x0 + age * PX * 0.08 + time * 6 + 9000) % 640) - 320; ell(cx, y, w * 0.5, 10); ell(cx - w * 0.2, y + 5, w * 0.32, 8); }
    // 遠方的山（慢慢跟著動）
    ctx.fillStyle = lerpCol([[250, '#c98f63'], [150, '#7f9f8a'], [0, '#86a6b8']], age);
    ctx.beginPath(); ctx.moveTo(SC.x0, 20); const off = age * PX * 0.25;
    for (let x = SC.x0; x <= SC.x1 + 24; x += 24) { const u = x - off; ctx.lineTo(x, -2 - 24 * Math.sin(u * 0.018 + 1) - 12 * Math.sin(u * 0.047)); }
    ctx.lineTo(SC.x1, 20); ctx.fill();
    // 遼寧的火山（大約 1 億 2 千 5 百萬年前）
    const vx = xOf(127) * 0.5;
    if (Math.abs(vx) < 380) { ctx.fillStyle = '#6b5a52'; ctx.beginPath(); ctx.moveTo(vx - 60, 14); ctx.lineTo(vx - 12, -62); ctx.lineTo(vx + 8, -62); ctx.lineTo(vx + 60, 14); ctx.fill(); for (let i = 0; i < 5; i++) { const f = (time * 0.25 + i / 5) % 1; ctx.fillStyle = `rgba(90,86,92,${0.5 * (1 - f)})`; ell(vx - 2 + f * 30, -70 - f * 70, 10 + f * 20, 8 + f * 14); } }
    // 地面
    ctx.fillStyle = ashy ? '#6f675c' : lerpCol([[250, '#d0a066'], [200, '#b9a560'], [150, '#7fa858'], [66, '#73a556'], [0, '#7dbb58']], age);
    ctx.fillRect(SC.x0, 10, 600, 200);
    // 水：湖、河、海
    for (const [o, y] of WATER) {
      const a = xOf(o), b = xOf(y); if (b < SC.x0 - 40 || a > SC.x1 + 40) continue;
      const g = ctx.createLinearGradient(0, 22, 0, ROADY - 28); g.addColorStop(0, '#5aa8d0'); g.addColorStop(1, '#1f5f8e');
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(a, 22, b - a, ROADY - 50, 22); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = Math.max(a + 10, SC.x0); x <= Math.min(b - 10, SC.x1); x += 10) ctx.lineTo(x, 26 + 1.6 * Math.sin(x * 0.08 + time * 2)); ctx.stroke();
    }
    // 植物：每 2 百萬年左右一棵，什麼年代長什麼（示意）
    const lo = Math.floor((cg.cam - 26) / 2), hi = Math.ceil((cg.cam + 26) / 2);
    for (const row of [0, 1]) for (let k = hi; k >= lo; k--) {
      const a = k * 2 + hash(k + row * 999) * 1.6; if (a < 0 || a > M.ROAD || wet(a)) continue;
      const kind = plantKind(a, hash(k * 7 + row * 31)); if (!kind) continue;
      plant(kind, xOf(a), row ? ROADY - 2 : 22, row ? 0.9 : 0.62, a);
    }
    drawLocals();
    ctx.restore();
  }
  /** 路邊的居民：活在這個年代的動物（這一關的乘客除外）、還有已經送到家的乘客。 */
  function drawLocals() {
    const mine = levelRiders(), list = [];
    const alive = (id) => { const S = M.STARS[id.replace(/\d$/, '')]; if (!S || S.kind === 'human') return true; const [o, y] = S.lived; return cg.cam <= o + 0.5 && cg.cam >= y - 0.5; };   // 還沒出現、或已經消失的，不畫在窗外（6600 萬年前以後沒有恐龍、翼龍、滄龍）
    const add = (id, [a, dep, dir], kind) => { const x = xOf(a); if (Math.abs(x) < 420 && (alive(id) || cg.home.some((h) => h[0] === id))) list.push({ id: id.replace(/\d$/, ''), x, a, dep, dir, kind }); };
    for (const k of Object.keys(SIDE_AT)) if (!mine.includes(k)) add(k, SIDE_AT[k], 'land');
    for (const k of Object.keys(AIR_AT)) if (!mine.includes(k)) add(k, AIR_AT[k], 'air');
    for (const k of Object.keys(SEA_AT)) if (!mine.includes(k)) add(k, SEA_AT[k], 'sea');
    for (const [id, a] of cg.home) { const w = M.STARS[id].where, at = w === 'air' ? AIR_AT[id] : w === 'sea' ? SEA_AT[id] : SIDE_AT[id]; const n = list.length; add(id, [a, at ? at[1] : 0.2, at ? at[2] : 1], w === 'air' ? 'air' : w === 'sea' ? 'sea' : 'land'); if (list.length > n) list[n].home = true; }
    list.sort((p, q) => q.dep - p.dep);
    const pos = (c) => {
      const s = (SCALE[c.id] || 0.45) * (1 - c.dep * 0.35);
      if (c.kind === 'air') return [c.x, -100 - c.dep * 30 + Math.sin(time * 1.5 + c.x) * 6, s];
      if (c.kind === 'sea') return [c.x, 40 + c.dep * 12, s];
      const dep = wet(c.a) && c.id !== 'spino' ? Math.min(c.dep, 0.2) : c.dep;
      return [c.x + (c.home ? 76 : 0), ROADY - 4 - dep * 64, s];
    };
    ctx.fillStyle = 'rgba(30,40,20,.18)'; for (const c of list) if (c.kind === 'land') { const [x, y, s] = pos(c); ell(x, y + 1, 60 * s, 7 * s); }
    inked(() => { for (const c of list) { const [x, y, s] = pos(c); drawStar(c.id, x, y, s, c.dir, false); } });
    // 水面蓋住游泳的
    for (const c of list) if (c.kind === 'sea') { const [x, y] = pos(c); ctx.fillStyle = 'rgba(40,120,175,.35)'; ctx.fillRect(x - 60, y - 2, 120, Math.max(0, ROADY - 28 - y)); }
    for (const c of list) if (c.home) { const [x, y] = pos(c), top = c.kind === 'land' ? y - 120 * (SCALE[c.id] || 0.45) / 0.45 * 0.85 : y - 34; label(`🏠 ${STAR[c.id].ico}`, x, top - 6 + Math.sin(time * 4) * 3, { size: 14, color: '#fff3c4' }); }
  }
  function drawRoad() {
    const lv = lvNow(), y0 = ROADY, h = 26;
    ctx.fillStyle = '#2b3140'; ctx.fillRect(SC.x0, y0, SC.x1 - SC.x0, h);
    for (const p of M.PERIODS) { const a = Math.max(SC.x0, xOf(Math.min(p.from, M.ROAD))), b = Math.min(SC.x1, xOf(p.to)); if (b > a) { ctx.fillStyle = PCOL[p.id]; ctx.fillRect(a, y0, b - a, 6); } }
    if (xOf(M.ROAD) > SC.x0) { ctx.fillStyle = '#0b1424'; ctx.fillRect(SC.x0, y0, xOf(M.ROAD) - SC.x0, h); }
    if (xOf(0) < SC.x1) { ctx.fillStyle = '#0b1424'; ctx.fillRect(xOf(0), y0, SC.x1 - xOf(0), h); }
    // 路中間的虛線（每 100 萬年一段）
    ctx.fillStyle = 'rgba(255,240,200,.55)';
    for (let k = Math.max(0, Math.floor(cg.cam - 24)); k <= Math.min(M.ROAD, Math.ceil(cg.cam + 24)); k++) ctx.fillRect(xOf(k) - 4, y0 + 15, 8, 2);
    // 車站：發亮的下車範圍
    const stops = new Set(cg.aboard.filter(showStop));
    if (cg.stage === 'fail' && cg.info && cg.info.who) stops.add(cg.info.who);
    for (const id of stops) {
      const [o, y] = M.windowOf(id, lv.tol), a = xOf(o), b = xOf(y); if (b < SC.x0 - 60 || a > SC.x1 + 60) continue;
      const inside = M.inWin(id, cg.s.age, lv.tol), k = 0.5 + 0.5 * Math.sin(time * 5);
      ctx.fillStyle = inside ? `rgba(110,240,150,${0.45 + 0.2 * k})` : `rgba(255,214,90,${0.3 + 0.2 * k})`; ctx.fillRect(a, y0 - 4, b - a, h + 8);
      ctx.strokeStyle = inside ? '#7dffa6' : '#ffd36b'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]); ctx.strokeRect(a, y0 - 4, b - a, h + 8); ctx.setLineDash([]);
      for (const x of [a, b]) { line(x, y0 - 4, x, y0 - 30, 3, '#5a4a2a'); }
      const lx = clamp((a + b) / 2, Math.max(a, SC.x0) + 30, Math.min(b, SC.x1) - 30);
      if (vis(lx)) label(`${STAR[id].ico} ${L(STAR[id].short)}${T('站', ' stop')}`, lx, y0 + 14, { size: 13, color: '#fff', outline: 'rgba(40,30,10,.9)' });
    }
    // 里程牌：每 500 萬年一根，每 1000 萬年寫字
    for (let m = Math.ceil((cg.cam - 24) / 5) * 5; m <= cg.cam + 24; m += 5) {
      if (m < 0 || m > M.ROAD) continue;
      const x = xOf(m), big = m % 10 === 0;
      line(x, y0 + h, x, y0 + h + (big ? 10 : 6), 2, '#c6d6e8');
      if (big && vis(x, -20)) label(shortMa(m), x, y0 + h + 17, { size: 12, color: '#e8f2ff' });
    }
    // 年代的分界牌
    for (const [b, older, newer] of [[252, null, 'tri'], [201, 'tri', 'jur'], [145, 'jur', 'cre'], [66, 'cre', 'ceno']]) {
      const x = xOf(b); if (!vis(x, -70)) continue;
      if (b === 66 && lv.impact) continue;
      line(x, y0, x, y0 - 128, 4, '#6b4a2e');
      ctx.fillStyle = '#f3e4c2'; ctx.beginPath(); ctx.roundRect(x - 64, y0 - 150, 128, 26, 8); ctx.fill(); ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 2; ctx.stroke();
      label(`${older ? `◀ ${L(PERIOD[older].name)}` : ''}${older ? ' │ ' : ''}${L(PERIOD[newer].name)} ▶`, x, y0 - 137, { size: 12, color: '#3a2a12', outline: 'rgba(255,248,230,.9)' });
    }
    // 第 4 關：小行星撞擊線、安全線
    if (lv.impact) {
      const x = xOf(M.IMPACT), k = 0.6 + 0.4 * Math.sin(time * 6);
      ctx.fillStyle = `rgba(255,60,40,${0.35 * k})`; ctx.fillRect(x, SC.y0, 10, SC.y1 - SC.y0);
      line(x, SC.y0, x, y0 + h, 3, '#ff5a3c');
      if (vis(x, -10)) label(T('☄️ 撞擊：6600 萬年前', '☄️ Impact: 66M years ago'), x + 6, -78, { size: 13, color: '#ffd9c8', align: 'left' });
      if (cg.stage === 'escape' || (cg.stage === 'fail' && cg.result === 'boom')) {
        const sx = xOf(M.SAFE); line(sx, SC.y0, sx, y0 + h, 4, '#7dffa6'); if (vis(sx, -20)) label(T('安全線 ▶', 'Safe line ▶'), sx - 6, -60, { size: 14, color: '#c8ffd8', align: 'right' });
      }
    }
  }
  /** 好奇號時光機：(x, y) 中心 */
  function drawMachine(x, y) {
    const s = cg.s, st = cg.stage, crashed = st === 'fail' && ['fast', 'wallnew', 'wallold', 'boom'].includes(cg.result);
    // 指到路上的光束：時光機現在在的年代
    const pin = ready() ? '#7dffa6' : '#ffd36b';
    ctx.fillStyle = ready() ? 'rgba(125,255,166,.25)' : 'rgba(255,211,107,.2)'; ctx.beginPath(); ctx.moveTo(x - 10, y + 18); ctx.lineTo(x + 10, y + 18); ctx.lineTo(x + 3, ROADY); ctx.lineTo(x - 3, ROADY); ctx.fill();
    ctx.fillStyle = pin; ctx.beginPath(); ctx.moveTo(x - 8, ROADY - 9); ctx.lineTo(x + 8, ROADY - 9); ctx.lineTo(x, ROADY + 1); ctx.fill();
    ctx.save(); ctx.translate(x, y + Math.sin(time * 3) * (st === 'drive' ? 2 : 1));
    ctx.rotate(crashed ? (cg.result === 'boom' ? cg.endT * 9 : 0.32) : clamp(-s.v * 0.006, -0.22, 0.22));
    // 噴射：往過去開，火花往右噴
    if (s.burn && (st === 'drive' || st === 'escape')) {
      const d = s.burn, len = 26 + rnd(16);
      const g = ctx.createLinearGradient(d * 40, 0, d * (40 + len), 0); g.addColorStop(0, 'rgba(180,240,255,1)'); g.addColorStop(0.5, 'rgba(120,180,255,.7)'); g.addColorStop(1, 'rgba(160,100,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(d * 40, -9); ctx.quadraticCurveTo(d * (40 + len), 0, d * 40, 9); ctx.fill();
    }
    ctx.shadowColor = st === 'escape' ? '#ff6b4a' : '#9fe7ff'; ctx.shadowBlur = 10 + 6 * Math.sin(time * 4);
    ctx.fillStyle = '#e9eef6'; ctx.beginPath(); ctx.roundRect(-42, -20, 84, 40, 20); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#c9d3e2'; ctx.fillRect(-42, 6, 84, 5);
    ctx.fillStyle = '#e2543a'; ctx.beginPath(); ctx.roundRect(-8, -26, 16, 8, 3); ctx.fill();
    ctx.fillStyle = '#ffd36b'; ell(0, -27, 3, 3);
    // 窗戶：看得到車上的乘客
    const seats = [-20, 4, 26];
    for (let i = 0; i < 2; i++) { ctx.fillStyle = '#6fd0e8'; ell(seats[i], -2, 11, 10); }
    ctx.strokeStyle = '#8a97aa'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(-42, -20, 84, 40, 20); ctx.stroke();
    ctx.fillStyle = '#e2543a'; ctx.beginPath(); ctx.roundRect(22, -8, 14, 12, 4); ctx.fill();
    ctx.restore();
    cg.aboard.slice(0, 2).forEach((id, i) => label(STAR[id].ico, x + seats[i], y - 2, { size: 15, outline: 'rgba(0,0,0,0)' }));
    if (crashed && cg.result !== 'boom') label('💫', x + 30 + Math.sin(time * 6) * 8, y - 36, { size: 20 });
    if (st === 'fail' && cg.result === 'fuel') label('🪫', x, y - 40, { size: 20 });
  }
  /** 停錯年代：乘客下車看一看，「這裡不是我家！」 */
  function drawLost(x) {
    const id = (cg.info && cg.info.who) || cg.aboard[0]; if (!id) return;
    const w = M.STARS[id].where, k = ease(cg.endT / 0.8), px = x + 40 + k * 46;
    const py = w === 'air' ? ROADY - 70 : w === 'sea' ? ROADY - 6 : ROADY - 4;
    inked(() => drawStar(id, px, py, (SCALE[id] || 0.45) * 1.05, Math.sin(time * 3) > 0 ? 1 : -1, false));
    label(T('這裡不是我家！', 'This isn’t my home!'), px, py - (w === 'air' ? 40 : 76), { size: 14, color: '#fff3c4' });
    label('❓', px + 30, py - (w === 'air' ? 60 : 98) + Math.sin(time * 5) * 4, { size: 22 });
  }
  function drawAsteroid() {
    const k = clamp(1 - cg.esc / M.ESCAPE_T, 0, 1), ax = mix(-200, -60, k * 0.7), ay = mix(-150, -70, k * 0.7), r = 14 + k * 40;
    const g = ctx.createLinearGradient(ax - 120, ay - 90, ax, ay); g.addColorStop(0, 'rgba(255,200,120,0)'); g.addColorStop(1, 'rgba(255,140,60,.9)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ax - 150, ay - 110); ctx.lineTo(ax + r * 0.6, ay - r * 0.8); ctx.lineTo(ax - r * 0.6, ay + r * 0.8); ctx.fill();
    ctx.fillStyle = '#5a4a44'; ell(ax, ay, r, r * 0.9); ctx.fillStyle = '#3e322e'; ell(ax - r * 0.3, ay - r * 0.2, r * 0.25, r * 0.22); ell(ax + r * 0.3, ay + r * 0.3, r * 0.18, r * 0.16);
  }
  function drawWarp() {
    const t = 1 - cg.warp;
    ctx.save(); ctx.globalAlpha = cg.warp;
    for (let i = 0; i < 12; i++) { const k = (i / 12 + t * 1.4) % 1, r = 8 + k * k * 340; ctx.strokeStyle = `hsla(${(i * 37 + t * 400) % 360},90%,65%,${0.85 * (1 - k * 0.6)})`; ctx.lineWidth = 2 + k * 10; ctx.beginPath(); ctx.ellipse(0, -10, r, r * 0.62, t * 2 + i * 0.3, 0, 7); ctx.stroke(); }
    ctx.restore();
  }
  function drawBar() {
    const lv = lvNow(), y = BAR.y, h = BAR.h;
    ctx.fillStyle = 'rgba(10,18,32,.9)'; ctx.beginPath(); ctx.roundRect(BAR.x0 - 10, y - 20, BAR.x1 - BAR.x0 + 20, h + 34, 10); ctx.fill();
    for (const p of M.PERIODS) {
      const a = barX(Math.min(p.from, M.ROAD)), b = barX(p.to); ctx.fillStyle = PCOL[p.id]; ctx.fillRect(a, y, b - a, h);
      // 窄螢幕：字小一點；「恐龍以後」靠左，不要躲到右上角的喇叭按鈕下面
      const edge = narrow && p.id === 'ceno';
      label(p.id === 'ceno' ? T('恐龍以後', 'After dinos') : L(PERIOD[p.id].name), edge ? a + 3 : (a + b) / 2, y + h / 2, { size: narrow ? 9.5 : 11, color: '#fff', align: edge ? 'left' : 'center' });
    }
    for (const id of new Set([...cg.aboard.filter(showStop), ...cg.home.map((h2) => h2[0])])) {
      const done = cg.home.some((h2) => h2[0] === id), [o, yy] = done ? [cg.home.find((h2) => h2[0] === id)[1] + 0.8, cg.home.find((h2) => h2[0] === id)[1] - 0.8] : M.windowOf(id, lv.tol);
      ctx.fillStyle = done ? '#9fe3b4' : '#ffd36b'; ctx.fillRect(barX(o), y - 5, Math.max(3, barX(yy) - barX(o)), 4);
      label(done ? '✔' : STAR[id].ico, (barX(o) + barX(yy)) / 2, y - 12, { size: 12, color: '#c8ffd8' });
    }
    if (lv.impact) { line(barX(M.IMPACT), y - 4, barX(M.IMPACT), y + h + 4, 2.5, '#ff5a3c'); }
    const mx = barX(cg.s.age);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(mx - 6, y + h + 9); ctx.lineTo(mx + 6, y + h + 9); ctx.lineTo(mx, y + h + 1); ctx.fill();
  }
  function drawGauges() {
    const y = 166, s = cg.s, lv = lvNow(), v = Math.abs(s.v), esc = cg.stage === 'escape' || (cg.stage === 'fail' && cg.result === 'boom');
    ctx.fillStyle = 'rgba(10,18,32,.9)'; ctx.beginPath(); ctx.roundRect(-296, y - 10, 592, 66, 14); ctx.fill();
    // 速度表
    const x0 = -280, w = 260, f = Math.min(1, v / M.VMAX), g = M.VLAND / M.VMAX;
    ctx.fillStyle = '#0b1626'; ctx.fillRect(x0, y + 22, w, 16);
    ctx.fillStyle = 'rgba(80,220,120,.35)'; ctx.fillRect(x0, y + 22, w * g, 16);
    ctx.fillStyle = v <= M.VLAND ? '#5be28a' : v <= 15 ? '#ffc34d' : '#ff6b5a'; ctx.fillRect(x0, y + 22, w * f, 16);
    const dir = s.v > 0.5 ? T('◀ 往過去', '◀ to the past') : s.v < -0.5 ? T('往未來 ▶', 'to the future ▶') : T('停住', 'stopped');
    label(`${T('速度', 'Speed')} ${Math.round(v)}　${dir}`, x0, y + 8, { size: 13, color: v <= M.VLAND ? '#7dffa6' : '#ffffff', align: 'left' });
    // 燃料表、或撞擊倒數
    const x1 = 20, w1 = 260;
    ctx.fillStyle = '#0b1626'; ctx.fillRect(x1, y + 22, w1, 16);
    if (esc) {
      const k = clamp(cg.esc / M.ESCAPE_T, 0, 1);
      ctx.fillStyle = k > 0.4 ? '#ffb36b' : '#ff4a3a'; ctx.fillRect(x1, y + 22, w1 * k, 16);
      label(`☄️ ${T('撞擊倒數', 'Impact in')} ${Math.max(0, cg.esc).toFixed(1)}${T(' 秒', ' s')}`, x1, y + 8, { size: 13, color: '#ffd9c8', align: 'left' });
    } else {
      const k = s.fuel / lv.fuel;
      ctx.fillStyle = k > 0.25 ? '#94dfe1' : k > 0.1 ? '#ffc34d' : '#ff6b5a'; ctx.fillRect(x1, y + 22, w1 * k, 16);
      const tight = w1 * (lv.stars[0] - lv.stars[1]) < 40;
      lv.stars.forEach((t, i) => { line(x1 + w1 * t, y + 18, x1 + w1 * t, y + 42, 1.5, 'rgba(255,255,255,.7)'); label(i ? '★★' : '★★★', x1 + w1 * t + (i && tight ? -3 : 3), y + (narrow ? 45 : 49), { size: narrow ? 9 : 10, color: '#f4c26f', align: i && tight ? 'right' : 'left' }); });
      label(`⚡ ${T('時光燃料', 'Time fuel')} ${Math.ceil(s.fuel)}`, x1, y + 8, { size: 13, color: '#cfe9f1', align: 'left' });
    }
  }
  function drawTime() {
    screen(); ctx.fillStyle = '#0b1424'; ctx.fillRect(0, 0, cw, ch); world();
    drawScenery();
    ctx.save(); ctx.beginPath(); ctx.roundRect(SC.x0, SC.y0, SC.x1 - SC.x0, SC.y1 - SC.y0, 20); ctx.clip();
    drawRoad();
    if (cg.stage === 'escape') { drawAsteroid(); if (Math.random() < 0.3) puff(rnd(-300, 300), SC.y0, rnd(-20, 20), rnd(30, 60), 'ash', rnd(1.5, 3), 3); }
    const mx = xOf(cg.s.age);
    if (cg.stage === 'fail' && ['early', 'late', 'after'].includes(cg.result)) drawLost(mx);
    drawMachine(mx, ROADY - 52);
    // 開很快：時間的風
    if (Math.abs(cg.s.v) > 12 && !reduce) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; for (let i = 0; i < 10; i++) { const yy = -150 + i * 26, xx = ((i * 173 + cg.cam * PX * 1.3) % 640) - 320; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + Math.sign(cg.s.v) * Math.abs(cg.s.v) * 2, yy); ctx.stroke(); } }
    drawParts();
    if (cg.stage === 'fail' && cg.result === 'after') { ctx.fillStyle = 'rgba(60,55,58,.28)'; ctx.fillRect(SC.x0, SC.y0, 600, 400); if (Math.random() < 0.5) puff(rnd(-300, 300), SC.y0, 0, rnd(20, 40), 'ash', rnd(1.5, 3), 5); }
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,250,235,${cg.flash})`; ctx.fillRect(SC.x0, SC.y0, 600, 400); }
    if (cg.warp > 0) drawWarp();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(SC.x0, SC.y0, SC.x1 - SC.x0, SC.y1 - SC.y0, 20); ctx.stroke();
    miniMap(SC.x1 - 112, SC.y0 + 10, 100, 56, cg.cam);
    label(cg.s.age < 0.5 ? T('今天', 'Today') : L(PERIOD[M.periodOf(cg.s.age).id].name), 0, SC.y0 + 18, { size: 17, color: '#fff6dc' });
    if (!(cg.stage === 'fail' && ['early', 'late', 'after'].includes(cg.result))) label(ma(Math.round(cg.s.age)), mx, ROADY - 92, { size: 15, color: ready() ? '#7dffa6' : '#fff6dc' });
    if (cw > 560) label(`${LEVEL_TEXT[lvNow().id].ico} ${T(`第 ${cg.lv + 1} 關：`, `Level ${cg.lv + 1}: `)}${L(LEVEL_TEXT[lvNow().id].name)}`, SC.x0 + 12, SC.y0 + 18, { size: 13.5, align: 'left', color: '#ffe9a8' });
    if (cg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🚀 出發！」', 'Press “🚀 Go!”'), 0, -50, { size: 20, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (cg.stage === 'escape') { const k = 0.5 + 0.5 * Math.sin(time * 10); label(T('☄️ 快往未來逃！按住 ▶', '☄️ Escape to the future! Hold ▶'), 0, -50, { size: 20, color: `rgba(255,${200 + 55 * k},${180 * k},1)` }); }
    if (cg.stage === 'drive' && !cg.demo && cg.s.t < 2.5 && !cg.thrust && cg.home.length === 0) { const dirL = cg.aboard.some((id) => M.center(id, lvNow().tol) > cg.s.age); label(dirL ? '👈' : '👉', mx + (dirL ? -70 : 70) + Math.sin(time * 6) * 8, ROADY - 52, { size: 28 }); }
    drawBar();
    drawGauges();
  }

  // ---------- 玩法二：恐龍超能力實驗室 ----------
  function labBackdrop(top, bottom) {
    screen(); const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, top); g.addColorStop(1, bottom); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
  }
  // 空氣骨頭：腕龍的脖子分成 8 節，點一節換成有空氣的骨頭
  const SH = [-105, 22], SEG = 30, REST = 0.26, TOP = 0.94;
  const segAt = (i, ang) => [SH[0] + Math.cos(ang) * SEG * (i + 0.5), SH[1] - Math.sin(ang) * SEG * (i + 0.5)];
  function drawNeck() {
    const n = lab.neck;
    labBackdrop('#8fd0ef', '#e3f4ea');
    ctx.fillStyle = 'rgba(255,255,255,.8)'; for (const [x, y, w] of [[-220, -190, 70], [200, -120, 60]]) { const cx = ((x + time * 5 + 900) % 700) - 350; ell(cx, y, w * 0.5, 11); }
    ctx.fillStyle = '#86b860'; ctx.fillRect(-500, 150, 1000, 200);
    ctx.fillStyle = '#6f9e4c'; ctx.fillRect(-500, 150, 1000, 8);
    // 樹：低的葉子都吃光了，只剩樹頂
    line(170, 150, 165, -150, 26, '#7a5432'); line(167, -40, 220, -90, 10, '#7a5432'); line(166, -90, 110, -150, 10, '#7a5432');
    const leaf = n.result === 'win' ? '#5fa84a' : '#4f9a3e';
    ctx.fillStyle = leaf; for (const [x, y, r] of [[160, -196, 58], [84, -206, 44], [222, -164, 46], [118, -176, 40]]) ell(x + Math.sin(time + x) * 2, y, r, r * 0.8);
    ctx.fillStyle = '#7cc25a'; for (const [x, y, r] of [[146, -214, 22], [96, -222, 16], [206, -180, 18]]) ell(x, y, r, r * 0.7);
    label(T('🍃 樹頂的嫩葉', '🍃 Fresh leaves at the top'), 168, -240 + 20, { size: 12.5, color: '#f3fff0' });
    // 身體
    const col = '#6e9a52', dark = '#4a6e36';
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-230, 40); ctx.quadraticCurveTo(-300, 40, -330, 110); ctx.quadraticCurveTo(-280, 80, -220, 80); ctx.fill();
    line(-222, 70, -224, 150, 22, dark); line(-128, 60, -126, 150, 22, dark);
    ctx.fillStyle = col; ell(-172, 52, 92, 50, -0.14);
    // 脖子（透骨鏡：看得到裡面的骨頭）
    const ang = n.ang + (n.trying && neckLiftNow() < 1 ? Math.sin(time * 30) * 0.012 : 0);
    const end = segAt(M.NECK - 0.5, ang);
    ctx.strokeStyle = 'rgba(110,154,82,.6)'; ctx.lineWidth = 40; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(SH[0] - 20, SH[1] + 14); ctx.lineTo(...end); ctx.stroke();
    ctx.strokeStyle = 'rgba(93,114,72,.6)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
    const nx = -Math.sin(ang), ny = -Math.cos(ang);
    for (const sgn of [1, -1]) { ctx.beginPath(); ctx.moveTo(SH[0] - 20 + nx * 20 * sgn, SH[1] + 14 + ny * 20 * sgn); ctx.lineTo(end[0] + nx * 20 * sgn, end[1] + ny * 20 * sgn); ctx.stroke(); }
    ctx.setLineDash([]);
    for (let i = 0; i < M.NECK; i++) {
      const [x, y] = segAt(i, ang), air = n.air[i];
      ctx.save(); ctx.translate(x, y); ctx.rotate(-ang);
      if (air) { ctx.fillStyle = 'rgba(160,215,245,.75)'; const pulse = 1 + 0.12 * Math.sin(time * 3 + i); ell(0, -17, 9 * pulse, 6 * pulse); ell(0, 17, 8 * pulse, 5 * pulse); }
      ctx.fillStyle = air ? '#fbf5e8' : '#eadfc4'; ctx.strokeStyle = air ? '#7cbfe0' : '#a8966f'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-12, -9, 24, 18, 6); ctx.fill(); ctx.stroke();
      if (air) { ctx.fillStyle = '#9fd3ee'; ell(-5, -2, 3.6, 3); ell(4, 2, 3.2, 3); ell(-1, 5, 2.4, 2); ell(6, -4, 2.2, 2); }
      else { ctx.fillStyle = '#c9b78e'; ell(0, 0, 7, 3.4); }
      ctx.restore();
    }
    // 頭
    const hx = end[0] + Math.cos(ang) * 22, hy = end[1] - Math.sin(ang) * 22;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-ang * 0.35);
    ctx.fillStyle = col; ell(4, 0, 22, 12); ell(-2, -9, 11, 10); eye(2, -7, 3);
    if (n.result === 'win') { ctx.fillStyle = '#5fa84a'; ell(26, 2, 8, 4); }
    ctx.restore();
    // 抬到樹頂了：葉子掉下來
    if (n.result === 'win') for (let i = 0; i < 6; i++) { const f = (time * 0.5 + i / 6) % 1; ctx.fillStyle = `rgba(95,168,74,${1 - f})`; ell(hx + 10 + Math.sin(i * 3 + f * 6) * 20, hy + 10 + f * 120, 5, 3); }
    // 骨頭上的號碼（讓小朋友知道可以點）
    if (!n.trying && n.result !== 'win') for (let i = 0; i < M.NECK; i++) { const [x, y] = segAt(i, ang); label(String(i + 1), x + nx * -30, y + ny * -30, { size: 11.5, color: n.air[i] ? '#bfe9ff' : '#fff6dc' }); }
    label(T('🔍 透骨鏡：看得到脖子裡的骨頭', '🔍 X-ray scope: see the bones inside the neck'), -150, 186, { size: 12.5, color: '#21401c', outline: 'rgba(255,255,255,.75)' });
    if (!n.air.some(Boolean) && !n.trying) { const [x, y] = segAt(6, ang), k = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(k * Math.PI); ctx.font = '34px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', x + 8, y + 40 - k * 12); ctx.globalAlpha = 1; }
  }
  const neckLiftNow = () => M.neckLift(lab.neck.air);
  function stepNeck(dt) {
    const n = lab.neck;
    let target = REST;
    if (n.trying) {
      n.t += dt; const f = neckLiftNow();
      target = mix(0.04, TOP, f);
      if (n.t > 1.6) {
        n.trying = false; n.result = f >= 1 ? 'win' : 'fail';
        if (n.result === 'win') { const fresh = mark('neck'); ding(); floatText(T('吃到了！', 'Got the leaves!'), 60, -200); if (fresh) setTimeout(() => boom(0.25), 300); }
        else { tone('sine', 260, 150, 0.45, 0.14); floatText(f > 0.6 ? T('差一點！', 'So close!') : T('太重了！', 'Too heavy!'), -20, -80); }
        renderPanel();
      }
    } else if (n.result === 'win') target = TOP;
    n.ang += (target - n.ang) * Math.min(1, dt * (n.trying ? 2.2 : 3));
  }
  function toggleBone(i) {
    const n = lab.neck; if (n.trying || i < 0 || i >= M.NECK) return;
    ac(); n.air[i] = !n.air[i]; n.result = null; pop(n.air[i] ? 760 : 420, 0.08); renderPanel();
  }
  function liftNeck() {
    const n = lab.neck; if (n.trying) return;
    ac(); n.trying = true; n.t = 0; n.result = null; n.tries++;
    tone('sawtooth', 90, 140, 1.2, 0.05); renderPanel();
  }

  // 棘龍之謎：證據卡放到哪一邊
  const curEvid = () => lab.spino.order.find((id) => !lab.spino.placed.includes(id));
  const HL = { bone: [6, -26], tail: [-88, -50], feet: [8, -4], sail: [0, -98], neck: [52, -80], teeth: [104, -78] };
  function heron(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    line(-4, 0, -2, -40, 3, '#3b3b3b'); line(4, 0, 2, -40, 3, '#3b3b3b');
    ctx.fillStyle = '#f2f2ee'; ell(0, -50, 20, 11, -0.3);
    ctx.strokeStyle = '#f2f2ee'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(12, -56); ctx.quadraticCurveTo(26, -70, 14, -84); ctx.quadraticCurveTo(6, -96, 18, -100); ctx.stroke();
    ctx.fillStyle = '#e8b34a'; ctx.beginPath(); ctx.moveTo(20, -103); ctx.lineTo(44, -98); ctx.lineTo(20, -96); ctx.fill(); eye(19, -101, 1.8);
    ctx.restore();
  }
  function drawSpino() {
    const sp = lab.spino;
    labBackdrop('#f3c98a', '#fbe8c4');
    ctx.fillStyle = '#d9a86a'; ctx.beginPath(); ctx.moveTo(-400, -20); for (let x = -400; x <= 400; x += 30) ctx.lineTo(x, -40 - 14 * Math.sin(x * 0.015)); ctx.lineTo(400, -20); ctx.fill();
    // 河：左邊深、右邊淺
    const g = ctx.createLinearGradient(-300, 0, 300, 0); g.addColorStop(0, '#1f5b7a'); g.addColorStop(0.55, '#3c86a0'); g.addColorStop(1, '#79b9b8');
    ctx.fillStyle = g; ctx.fillRect(-400, -14, 800, 300);
    ctx.fillStyle = '#e0c48a'; ctx.beginPath(); ctx.moveTo(40, 220); ctx.quadraticCurveTo(160, 60, 400, 50); ctx.lineTo(400, 220); ctx.fill();
    // 深水裡游過的大魚
    const fx = ((time * 30) % 700) - 350; ctx.fillStyle = 'rgba(20,50,60,.55)'; ell(fx, 120, 34, 10); ctx.beginPath(); ctx.moveTo(fx - 30, 120); ctx.lineTo(fx - 48, 110); ctx.lineTo(fx - 48, 130); ctx.fill();
    sp.bal += (M.balance(sp.placed) - sp.bal) * 0.06;
    const k = (sp.bal + 1) / 2, x = mix(-150, 130, k), y = mix(150, 96, k) + Math.sin(time * 1.2) * 3;
    const sh = sp.shake > 0 ? Math.sin(time * 60) * 4 * sp.shake : 0;
    inked(() => { drawStar('spino', x + sh, y, 1.25, 1); heron(228, 66, 0.75); });
    // 前面一層水
    ctx.fillStyle = 'rgba(40,110,140,.48)'; ctx.fillRect(-400, -14, 800, 300);
    ctx.fillStyle = 'rgba(224,196,138,.6)'; ctx.beginPath(); ctx.moveTo(40, 220); ctx.quadraticCurveTo(160, 60, 400, 50); ctx.lineTo(400, 220); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); for (let xx = -320; xx <= 320; xx += 10) ctx.lineTo(xx, -14 + 1.8 * Math.sin(xx * 0.07 + time * 2)); ctx.stroke();
    // 證據的位置
    const id = curEvid();
    if (id && !sp.vote) { const [hx, hy] = HL[id], px = x + hx * 1.25, py = y + hy * 1.25, r = 24 + 4 * Math.sin(time * 5); ctx.strokeStyle = '#ffe36b'; ctx.lineWidth = 4; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.stroke(); ctx.setLineDash([]); label(`${EVID[id].ico} ${L(EVID[id].name)}`, px, py - r - 12, { size: 13, color: '#fff3c4' }); }
    // 兩邊的牌子和放好的證據
    for (const [side, sx0] of [['dive', -205], ['wade', 205]]) {
      ctx.fillStyle = side === 'dive' ? '#1d4f6e' : '#7a5a2e'; ctx.beginPath(); ctx.roundRect(sx0 - 80, -182, 160, 34, 12); ctx.fill();
      label(L(SIDE[side]), sx0, -165, { size: 15, color: '#fff' });
      const got = sp.placed.filter((p) => M.evidence(p).side === side);
      ctx.font = '22px system-ui'; ctx.textAlign = 'center'; got.forEach((p, i) => ctx.fillText(EVID[p].ico, sx0 - (got.length - 1) * 15 + i * 30, -122));
    }
    const both = sp.placed.filter((p) => M.evidence(p).side === 'both');
    if (both.length) { ctx.font = '22px system-ui'; ctx.textAlign = 'center'; ctx.fillText(`🤝${both.map((p) => EVID[p].ico).join('')}`, 0, -158); }
    label(T('深水', 'Deep water'), -230, 190, { size: 12, color: '#d6f0ff' }); label(T('淺水', 'Shallows'), 230, 190, { size: 12, color: '#5a3f1a', outline: 'rgba(255,240,210,.8)' });
    if (sp.vote) label(T('🗣️ 科學家還在吵！', '🗣️ Scientists are still arguing!'), 0, -96, { size: 18, color: '#fff3c4' });
  }
  function stepSpino(dt) { lab.spino.shake = Math.max(0, lab.spino.shake - dt * 2); }
  function placeCard(side) {
    const sp = lab.spino, id = curEvid(); if (!id || sp.vote) return;
    ac();
    if (M.evidence(id).side === side) { sp.placed.push(id); sp.wrong = null; ding(); floatText(L(SIDE[side]), side === 'dive' ? -200 : side === 'wade' ? 200 : 0, -120); }
    else { sp.wrong = { id, side }; sp.shake = 1; tone('square', 220, 150, 0.2, 0.1); }
    renderPanel();
  }
  function vote(v) {
    const sp = lab.spino; if (curEvid() || sp.vote) return;
    ac(); sp.vote = v; const fresh = mark('spino'); ding(); if (fresh) setTimeout(() => boom(0.25), 300); renderPanel();
  }
  function resetSpino() { Object.assign(lab.spino, { placed: [], wrong: null, vote: null }); renderPanel(); }

  // 魚龍生寶寶
  const MOM = [40, 10], MOMS = 2.6, CLO = [MOM[0] - 22 * MOMS, MOM[1] + 11 * MOMS], MV = [-0.88, 0.47], BS = 0.8, BL = 104 * 0.8;
  function babyPos() {
    const e = lab.egg, p = e.out;
    const [cx, cy] = [CLO[0] + MV[0] * (p - 0.5) * BL, CLO[1] + MV[1] * (p - 0.5) * BL];
    if (e.stage === 'swim' || e.stage === 'win' || (e.stage === 'fail' && e.pushes >= M.PUSHES)) {
      const out = [CLO[0] + MV[0] * 0.5 * BL, CLO[1] + MV[1] * 0.5 * BL];
      return [mix(out[0], -130, e.y), mix(out[1], -174, e.y)];
    }
    return [cx, cy];
  }
  function drawBaby(x, y, a, flip) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); if (flip) ctx.scale(-1, 1); ctx.scale(BS, BS);
    swimmer('ichthy', { col: '#7fa6c4', dark: '#557c9c', ph: 3 }); ctx.restore();
  }
  function drawEgg() {
    const e = lab.egg;
    labBackdrop('#3d9fd0', '#0f3d66');
    // 水面和光
    ctx.fillStyle = 'rgba(200,235,255,.35)'; ctx.fillRect(-400, -260, 800, 44);
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let x = -340; x <= 340; x += 10) ctx.lineTo(x, -216 + 2 * Math.sin(x * 0.05 + time * 2)); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 5; i++) { const x = -260 + i * 130 + Math.sin(time * 0.5 + i) * 20; ctx.beginPath(); ctx.moveTo(x, -216); ctx.lineTo(x + 40, -216); ctx.lineTo(x - 20, 220); ctx.lineTo(x - 70, 220); ctx.fill(); }
    label(T('水面：在這裡才吸得到空氣', 'Surface: the only place to breathe'), 150, -230 + 4, { size: 12, color: '#eaf7ff' });
    // 媽媽
    const bob = Math.sin(time * 1.3) * 4;
    ctx.save(); ctx.translate(MOM[0], MOM[1] + bob); ctx.scale(MOMS, MOMS); swimmer('ichthy', { col: '#5d86a8', dark: '#3b5f80' }); ctx.restore();
    // 寶寶：媽媽身體外面的部分清楚、裡面的部分用透骨鏡看
    const [bx, by] = babyPos(), born = e.pushes >= M.PUSHES;
    const flip = e.way === 'head';
    const ang = born ? 1.0 + Math.sin(time * 6) * 0.08 : Math.atan2(-MV[1], -MV[0]);
    if (e.way) {
      ctx.save(); ctx.beginPath(); ctx.rect(-500, -500, 1000, 1000); ctx.ellipse(MOM[0], MOM[1] + bob, 50 * MOMS, 15 * MOMS, 0, 0, 7); ctx.clip('evenodd');
      drawBaby(bx, by + (born ? 0 : bob), ang, born || flip); ctx.restore();
      if (!born) { ctx.save(); ctx.beginPath(); ctx.ellipse(MOM[0], MOM[1] + bob, 50 * MOMS, 15 * MOMS, 0, 0, 7); ctx.clip(); ctx.globalAlpha = 0.45; drawBaby(bx, by + bob, ang, flip); ctx.restore(); }
    } else {
      ctx.save(); ctx.beginPath(); ctx.ellipse(MOM[0], MOM[1] + bob, 50 * MOMS, 15 * MOMS, 0, 0, 7); ctx.clip(); ctx.globalAlpha = 0.4; drawBaby(MOM[0] - 20, MOM[1] + bob + 4, 0, false); ctx.restore();
      label(T('肚子裡的寶寶', 'Baby inside'), MOM[0] - 20, MOM[1] + 52, { size: 12.5, color: '#eaf7ff' });
    }
    // 憋氣表
    if (e.way && e.stage !== 'win') {
      const f = clamp(e.air / M.AIR, 0, 1), holding = M.holdingBreath(e.way, e.pushes);
      const mx = born ? bx : CLO[0] - 40, my = (born ? by : CLO[1]) - 46;
      ctx.fillStyle = 'rgba(8,30,50,.7)'; ell(mx, my, 17, 17);
      ctx.strokeStyle = f > 0.4 ? '#9fe3ff' : '#ff6b5a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(mx, my, 13, -Math.PI / 2, -Math.PI / 2 + f * 6.283); ctx.stroke();
      label(holding ? '🫧' : '😌', mx, my, { size: 13 });
    }
    for (const b of e.bubbles) { ctx.strokeStyle = `rgba(255,255,255,${b.a})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.stroke(); }
    if (e.stage === 'win') label(T('噗！第一口空氣', 'Puff! The first breath'), bx, by - 34, { size: 15, color: '#fff3c4' });
  }
  function stepEgg(dt) {
    const e = lab.egg;
    e.out += (Math.min(1, e.pushes / M.PUSHES) - e.out) * Math.min(1, dt * 7);
    const want = e.stage === 'swim' || e.stage === 'win' ? e.swim / M.SWIM : e.y;
    e.y += (want - e.y) * Math.min(1, dt * 6);
    if ((e.stage === 'push' || e.stage === 'swim') && M.holdingBreath(e.way, e.pushes)) {
      e.air -= dt;
      if (e.air <= 0) { e.air = 0; e.stage = 'fail'; if (!e.tried.includes(e.way)) e.tried.push(e.way); tone('sine', 300, 140, 0.6, 0.14); if (!reduce) shake = 0.2; renderPanel(); }
    }
    for (const b of e.bubbles) { b.y -= dt * 60; b.a -= dt * 0.5; }
    e.bubbles = e.bubbles.filter((b) => b.a > 0);
    if (e.stage === 'win' && Math.random() < dt * 3) { const [bx, by] = babyPos(); e.bubbles.push({ x: bx + rnd(-10, 10), y: by - 10, r: rnd(3, 7), a: 0.9 }); }
  }
  function chooseWay(way) {
    const e = lab.egg; if (e.stage !== 'pick') return;
    ac(); Object.assign(e, { way, stage: 'push', pushes: 0, air: M.AIR, swim: 0, last: -9, out: 0, y: 0, note: '', bubbles: [] }); pop(600, 0.1); renderPanel();
  }
  function push() {
    const e = lab.egg; if (e.stage !== 'push') return;
    ac();
    if (time - e.last < M.COOLDOWN) { e.note = 'wait'; updateTalk(); return; }
    e.last = time; e.pushes++; e.note = ''; pop(300 + e.pushes * 60, 0.12);
    e.bubbles.push({ x: CLO[0], y: CLO[1], r: 5, a: 0.8 });
    if (e.pushes >= M.PUSHES) { e.stage = 'swim'; ding(); floatText(T('生出來了！', 'Born!'), CLO[0] - 40, CLO[1] - 40); }
    renderPanel();
  }
  function swimUp() {
    const e = lab.egg; if (e.stage !== 'swim') return;
    ac(); e.swim++; tone('sine', 500 + e.swim * 120, 700 + e.swim * 120, 0.15, 0.08);
    if (e.swim >= M.SWIM) {
      e.stage = 'win'; if (!e.tried.includes(e.way)) e.tried.push(e.way);
      const fresh = mark('egg'); burst('highpass', 2000, 800, 0.3, 0.2); ding(); if (fresh) setTimeout(() => boom(0.25), 300);
    }
    renderPanel();
  }
  function eggAgain() { const e = lab.egg; Object.assign(e, { way: null, stage: 'pick', pushes: 0, air: M.AIR, swim: 0, out: 0, y: 0, note: '', bubbles: [] }); renderPanel(); }
  function setStation(k) { if (!STATION[k] || lab.st === k) return; lab.st = k; $('#float')?.replaceChildren(); pop(520, 0.06); renderPanel(); }

  // ---------- 版面 ----------
  const epLabel = (ep) => T(`好奇號・恐龍 第 ${EP[ep].n} 集`, `Curiosity dinosaurs, episode ${EP[ep].n}`);
  const listNames = (ids) => ids.map((id) => `${STAR[id].ico}${L(STAR[id].short)}`).join(T('、', ', '));
  const starRow = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  function failText() {
    const r = cg.result, info = cg.info || {}, lv = lvNow();
    const fix = r === 'fuel' && lv.id === 'order' ? FIX.fuelorder : FIX[r];
    let head = '';
    if (r === 'early') head = T(`<b>太早了！</b>${sName(info.who)}下車一看，四周的動物都沒見過牠：牠的家還要再過大約 <b>${ma(round5(info.gap), '')}</b> 才會出現。`, `<b>Too early!</b> ${sName(info.who)} steps out and none of the animals here have ever seen anything like it: its home is still about <b>${ma(round5(info.gap), '')}</b> in the future.`);
    else if (r === 'late') {
      const over = cg.s.age < M.IMPACT && M.STARS[info.who].kind === 'dino' ? T('恐龍時代都結束了，只剩下鳥！', 'The age of dinosaurs is over and only the birds are left! ') : '';
      head = T(`<b>太晚了！</b>${over}${sName(info.who)}已經消失大約 <b>${ma(round5(info.gap), '')}</b>了，牠找不到任何同伴。`, `<b>Too late!</b> ${over}${sName(info.who)} disappeared about <b>${ma(round5(info.gap), '')}</b> ago, and it cannot find a single friend.`);
    } else if (r === 'after') head = T('<b>太晚了，小行星已經撞過了！</b>天空灰灰暗暗，大恐龍都不見了，只剩下一些小動物和鳥。', '<b>Too late, the asteroid has already hit!</b> The sky is dark and grey, the big dinosaurs are gone, and only some small animals and birds are left.');
    else if (r === 'fast') head = T('<b>太快了，煞不住！</b>時光機「嘰——碰！」撞得冒煙，乘客頭暈眼花。', '<b>Too fast to stop!</b> Screeeech, bump! The time machine is smoking and the passengers are dizzy.');
    else if (r === 'fuel') head = T(`<b>時光燃料用完了！</b>時光機「噗噗噗」熄火，卡在 ${ma(Math.round(cg.s.age))}。`, `<b>Out of time fuel!</b> Put-put-put… the time machine stalls ${ma(Math.round(cg.s.age))}.`);
    else if (r === 'wallnew') head = T('<b>撞到「今天」的牆了！</b>時光機不能開到未來。', '<b>Crashed into the wall of “today”!</b> The time machine cannot go into the future.');
    else if (r === 'wallold') head = T('<b>撞到時光路的盡頭了！</b>再過去就不是這次的路線。', '<b>Crashed into the end of the time road!</b> Beyond here is not on this trip.');
    else if (r === 'boom') head = T('<b>衝擊波來了！</b>時光機被吹得翻了好幾個跟斗……還好隊長把你拉回來了。', '<b>Here comes the blast!</b> The time machine tumbles head over heels… luckily the Captain pulls you back.');
    const card = cg.fresh === 'elasmo' ? T(' 送錯地方也沒關係，科學家也犯過這種錯：你拿到一張<b>紀錄卡</b>！', ' Getting it wrong is fine: scientists have done it too. You got a <b>record card</b>!') : '';
    return `${head} ${L(fix)}${card}`;
  }
  function timeTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]) + (cg.fails ? T(' 這次一定行！', ' You can do it this time!') : '');
    if (cg.stage === 'fail') return failText();
    if (cg.stage === 'clear') return cg.demo ? T('看到了嗎？<b>先加速，離車站還有一段就反方向煞車</b>，慢到綠色再下車。<b>換你試試看！</b>', 'See? <b>Speed up, brake with the other arrow well before the stop</b>, and drop off when the speed is green. <b>Your turn!</b>') : `${L(CLEAR[lv.id])} ${T(`你拿到 <b>${starRow(cg.stars)}</b>。`, `You got <b>${starRow(cg.stars)}</b>.`)}`;
    if (cg.stage === 'drop') {
      const id = cg.lastDrop[cg.lastDrop.length - 1], f = STAR[id].fact[lang];
      const more = cg.aboard.length ? T(` 車上還有${listNames(cg.aboard)}。`, ` Still aboard: ${listNames(cg.aboard)}.`) : '';
      return `<b>${listNames(cg.lastDrop)}${T('回家了！', ' home!')}</b> ${f}${more}`;
    }
    if (cg.stage === 'escape') return T('<b>小行星來了！</b>下車的乘客回到牠們的時代了，可是時光機要<b>馬上按住 ▶ 往未來逃</b>，衝過綠色的安全線！', '<b>The asteroid is coming!</b> The passengers are back in their own time, but the time machine must <b>hold ▶ and escape to the future</b>, past the green safety line!');
    if (cg.demo) return T('看隊長示範：<b>先加速，離車站還有一段就反方向煞車</b>，慢到綠色再下車。', 'Watch the Captain: <b>speed up, brake with the other arrow well before the stop</b>, and drop off when the speed is green.');
    if (ready()) return T(`<b>就是現在！按「🛬 下車！」</b>${listNames(hereWin())}的家到了。`, `<b>Now! Press “🛬 Drop off!”</b> This is ${listNames(hereWin())}’s home.`);
    const v = Math.abs(s.v), inStop = hereWin().length > 0;
    if (inStop && v > M.VLAND) return T('<b>到站了，可是太快！</b>按反方向的箭頭煞車！', '<b>This is the stop, but you are too fast!</b> Brake with the other arrow!');
    if (s.fuel <= 0) return T('<b>燃料用完了……</b>只能看它滑到哪裡了。', '<b>Out of fuel…</b> let’s see where it rolls to.');
    if (s.fuel < lv.fuel * 0.12) return T('<b>燃料快用完了！</b>省著點開。', '<b>Fuel is nearly gone!</b> Drive carefully.');
    // 離最近的車站多遠、在哪一邊
    let near = null, nd = Infinity; for (const id of cg.aboard) { const d = M.center(id, lv.tol) - s.age; if (Math.abs(d) < Math.abs(nd)) { nd = d; near = id; } }
    if (near && Math.abs(nd) < 26 && v > 14 && Math.sign(s.v) === Math.sign(nd)) return T('<b>快到了，太快囉！</b>現在就按反方向煞車！', '<b>Almost there and too fast!</b> Brake with the other arrow now!');
    if (near && Math.abs(nd) > 3 && Math.sign(s.v) !== Math.sign(nd) && v > 3) return nd > 0 ? T('<b>開過頭了！</b>往<b>左邊（過去）</b>倒回去。', '<b>You overshot!</b> Go back <b>left (to the past)</b>.') : T('<b>開過頭了！</b>往<b>右邊（未來）</b>倒回去。', '<b>You overshot!</b> Go back <b>right (to the future)</b>.');
    const tk = cg.aboard.map((id) => `${STAR[id].ico}<b>${L(STAR[id].short)}</b>${T('：', ': ')}${lv.id === 'periods' ? `${L(PERIOD[M.periodOf(RIDER[id].at).id].name)}${T('，', ', ')}` : ''}${T('大約', 'about ')}${ma(RIDER[id].at)}`).join(T('；', '; '));
    return `${T('要去：', 'Going to: ')}${tk}${T('。', '.')}${near ? (nd > 0 ? T(' 往<b>左邊（過去）</b>開。', ' Drive <b>left (to the past)</b>.') : T(' 往<b>右邊（未來）</b>開。', ' Drive <b>right (to the future)</b>.')) : ''}`;
  }
  function labTalk() {
    if (lab.st === 'neck') {
      const n = lab.neck, f = neckLiftNow();
      if (n.trying) return T('嘿——咻！用力把頭抬起來……', 'Heave! Lifting the head…');
      if (n.result === 'win') return T('<b>吃到樹頂的嫩葉了！</b>有空氣的骨頭讓長脖子輕了很多。真的腕龍脖子裡的骨頭幾乎都有空氣，連著氣囊，<b>就像鳥一樣</b>。牠吃葉子不咀嚼，直接吞下去！', '<b>It reached the fresh leaves at the top!</b> Air-filled bones made the long neck much lighter. A real Brachiosaurus had air in almost all its neck bones, connected to air sacs, <b>just like a bird</b>. It swallowed leaves without chewing!');
      if (n.result === 'fail') return f > 0.6 ? T('<b>差一點！</b>試試把<b>離頭比較近</b>的骨頭換成空氣骨頭。就像蹺蹺板，越外面的東西越難抬。', '<b>So close!</b> Try the bones <b>nearer the head</b>. Like a seesaw, the further out something is, the harder it is to lift.') : T('<b>脖子太重，抬不起來！</b>點骨頭，把實心的骨頭換成<b>有空氣的骨頭</b>。', '<b>The neck is too heavy to lift!</b> Tap the bones to swap solid ones for <b>air-filled bones</b>.');
      return T('透骨鏡打開了！低的葉子都被吃光了。<b>點一節骨頭</b>，把它換成有空氣、連著氣囊的骨頭，再按<b>抬頭</b>，看吃不吃得到樹頂的葉子。', 'The X-ray scope is on! The low leaves are all eaten. <b>Tap a bone</b> to make it air-filled with an air sac, then press <b>Lift</b> and see if it can reach the leaves at the top.');
    }
    if (lab.st === 'spino') {
      const sp = lab.spino, id = curEvid();
      if (sp.vote) return T('<b>謝謝你投票！</b>其實科學家也還在吵：兩邊都拿得出證據，新的化石可能會讓答案改變。科學就是這樣一直討論、一直找證據！', '<b>Thanks for voting!</b> Scientists are still arguing too: both sides have evidence, and new fossils may change the answer. Science is all about discussing and looking for more evidence!');
      if (!id) return T('六張證據都放好了。<b>兩邊都有證據！</b>換你投票：你覺得棘龍是……？', 'All six clues are placed. <b>Both sides have evidence!</b> Your turn to vote: what do you think Spinosaurus was?');
      if (sp.wrong && sp.wrong.id === id) return T(`這張證據比較支持<b>${L(SIDE[M.evidence(id).side])}</b>喔。${L(EVID[id].why)}`, `This clue fits <b>${L(SIDE[M.evidence(id).side])}</b> better. ${L(EVID[id].why)}`);
      const lastId = sp.placed[sp.placed.length - 1];
      return (lastId ? `✔️ ${L(EVID[lastId].why)}<br>` : T('棘龍是潛水抓魚的高手，還是站在淺水等魚的超大鷺鷥？', 'Was Spinosaurus a diving fish-catcher, or a giant heron waiting in the shallows? ')) + T('看<b>發亮的地方</b>，判斷這張證據支持哪一邊。', 'Look at the <b>glowing spot</b> and decide which side this clue supports.');
    }
    const e = lab.egg;
    if (e.stage === 'pick') return T('魚龍<b>不是恐龍</b>，是住在海裡的爬行動物，牠們<b>在海裡直接生寶寶</b>。寶寶一生下來就要游到水面吸氣。你覺得<b>哪一邊先出來</b>比較安全？', 'Ichthyosaurs are <b>not dinosaurs</b> but sea reptiles, and they <b>gave birth right in the sea</b>. A newborn must swim to the surface to breathe. Which end do you think is <b>safer to come out first</b>?');
    if (e.stage === 'push') {
      if (e.note === 'wait') return T('等一下，媽媽在喘氣，<b>慢一點</b>再按！', 'Wait, mum is catching her breath. <b>A little slower!</b>');
      return e.way === 'head' && e.pushes ? T('<b>寶寶的頭已經在水裡了</b>，身體還卡著，沒辦法游上去吸氣。快！', '<b>The baby’s head is already in the water</b>, but its body is stuck and it cannot swim up to breathe. Quick!') : T('寶寶的頭還在媽媽肚子裡，<b>還不用憋氣</b>。按<b>用力</b>幫媽媽！', 'The baby’s head is still inside mum, so it <b>does not need to hold its breath yet</b>. Press <b>Push</b> to help!');
    }
    if (e.stage === 'swim') return T('生出來了！快<b>游上去</b>吸第一口空氣！', 'Born! Quick, <b>swim up</b> for the first breath!');
    if (e.stage === 'win') return T('<b>成功了！</b>化石裡的魚龍寶寶，<b>大多數是尾巴先出來</b>：頭最後才出來，一出來就能游上去吸氣，就像今天的海豚寶寶。', '<b>Success!</b> In fossils, <b>most ichthyosaur babies come out tail first</b>: the head comes out last and can swim straight up to breathe, just like a dolphin calf today.');
    return e.way === 'head' && e.pushes < M.PUSHES ? T('<b>好險！</b>頭先出來，寶寶要一直憋氣等身體出來，太危險了。不過化石裡<b>也找得到頭先出來的魚龍寶寶</b>，所以不是一定不行，只是比較冒險。', '<b>Phew, that was risky!</b> Head first, the baby has to hold its breath while the rest of it comes out. But fossils <b>also show ichthyosaur babies coming out head first</b>, so it is not impossible, just riskier.') : T('<b>寶寶憋不住氣了！</b>生出來以後要<b>快一點</b>游上水面。', '<b>The baby ran out of breath!</b> Once it is born it has to swim up <b>faster</b>.');
  }
  function updateTalk() {
    const el = $('#talk'); if (!el) return;
    const t = tab === 'time' ? timeTalk() : labTalk();
    if (el.innerHTML !== t) el.innerHTML = t;
    canvas?.setAttribute('aria-label', tab === 'time' ? T(`時光路：時光機在 ${ma(Math.round(cg.s.age))}，${L(PERIOD[M.periodOf(cg.s.age).id].name)}，速度 ${Math.round(Math.abs(cg.s.v))}，燃料 ${Math.ceil(cg.s.fuel)}。左邊是過去、右邊是未來。`, `Time road: the time machine is ${ma(Math.round(cg.s.age))}, ${L(PERIOD[M.periodOf(cg.s.age).id].name)}, speed ${Math.round(Math.abs(cg.s.v))}, fuel ${Math.ceil(cg.s.fuel)}. Left is the past, right is the future.`) : L(STATION[lab.st].name));
  }
  const talkBox = () => `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>`;
  /** 車票：乘客是誰、哪一集、要去哪個年代 */
  function riderCard(id, mini = false) {
    const lv = lvNow(), k = M.STARS[id].kind, R = RIDER[id], home = cg.home.some((h) => h[0] === id);
    const head = R.ep ? `🎫 ${epLabel(R.ep)}` : T('🦖 特別車票', '🦖 Special ticket');
    const when = `${lv.id === 'periods' ? `<b>${L(PERIOD[M.periodOf(R.at).id].name)}</b>・` : ''}${T('大約', 'about ')}<b>${ma(R.at)}</b>`;
    if (mini) return `<div class="ticket mini${home ? ' done' : ''}"><span class="big">${STAR[id].ico}</span><div><b>${sName(id)}</b>${home ? ` ✔ ${T('到家了', 'home')}` : ''}<p class="when">⏱ ${when}</p></div></div>`;
    return `<div class="ticket${home ? ' done' : ''}"><div class="tk-top"><span>${head}</span><i class="kind k-${k}">${L(KIND[k])}</i></div>
      <h3><span class="big">${STAR[id].ico}</span>${sName(id)}${home ? ` <small>✔ ${T('到家了', 'home')}</small>` : ''}</h3>
      <p>${L(R.clue)}</p><p class="when">⏱ ${T('要去：', 'Destination: ')}${when}</p></div>`;
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('時光紀錄卡', 'Time record cards')}<span>${records.length} / ${REC_IDS.length}</span></h3>
      <div class="row recs">${REC_IDS.map((r) => { const R = REC[r], got = records.includes(r); return `<button type="button" data-rec="${r}" class="${got ? 'got' : 'locked'}${cg.fresh === r ? ' fresh' : ''}${cg.showRec === r ? ' on' : ''}" aria-pressed="${cg.showRec === r}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.d)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function renderTime(panel) {
    const lv = lvNow(), top = unlockedLevel(), st = cg.stage, moving = st === 'drive' || st === 'escape';
    const all = levelRiders();
    let body = '';
    if (st === 'ready') body = `<button class="cta" id="go" type="button">🚀 ${T('出發！', 'Go!')}</button>
      <div class="queue">${T('這一關的乘客：', 'Passengers: ')}${lv.legs.map((leg) => leg.map((id) => `${STAR[id].ico}${L(STAR[id].short)}`).join(' + ')).join(' → ')}</div>
      ${cg.aboard.map((id) => riderCard(id)).join('')}`;
    else if (moving || st === 'drop') {
      body = `${st === 'escape' ? `<p class="alarm">☄️ ${T('撞擊倒數！按住 <b>往未來 ▶</b>', 'Impact countdown! Hold <b>Future ▶</b>')}</p>` : `<div class="tickets">${(cg.aboard.length ? cg.aboard : cg.lastDrop || []).map((id) => riderCard(id, true)).join('')}</div>`}
        <div class="pad">
          <button class="pm hold" id="past" type="button" ${cg.demo ? 'disabled' : ''}>◀ <small>${T('往過去', 'Past')}</small></button>
          <button class="pm hold" id="future" type="button" ${cg.demo ? 'disabled' : ''}><small>${T('往未來', 'Future')}</small> ▶</button>
        </div>
        ${st === 'drop' ? `<button class="cta next" id="nextrider" type="button" ${cg.demo ? 'disabled' : ''}>${cg.aboard.length ? `🚀 ${T('繼續開！', 'Keep driving!')}` : `🎫 ${T('下一位乘客上車', 'Next passenger, all aboard')}`}</button>`
    : st === 'escape' ? '' : `<button class="cta grab" id="land" type="button" ${cg.demo ? 'disabled' : ''}>🛬 ${T('下車！', 'Drop off!')}</button>`}
        <p class="keys">${T('鍵盤：← 往過去、→ 往未來、↓ 或 Enter 下車；也可以按住畫面左半邊或右半邊', 'Keyboard: ← past, → future, ↓ or Enter to drop off. You can also hold the left or right half of the picture')}</p>`;
    } else if (st === 'fail') {
      body = `${cg.aboard.length ? `<div class="tickets">${cg.aboard.map((id) => riderCard(id, true)).join('')}</div>` : ''}
        <button class="cta" id="retry" type="button">🔧 ${cg.result === 'fuel' || !cg.check ? T('重新規劃，再開一次', 'Plan again and drive again') : T('從這位乘客再試一次', 'Try this passenger again')}</button>
        ${cg.fails >= 2 && !cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}`;
    } else if (st === 'clear') {
      const R = REC[['dawn', 'arch', 'quetz', 'impact'][cg.lv]];
      body = cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
        : `<div class="result"><div class="head"><span class="big">${LEVEL_TEXT[lv.id].ico}</span><h3>${T(`第 ${cg.lv + 1} 關過關！`, `Level ${cg.lv + 1} cleared!`)}<span class="stars" aria-label="${T(`${cg.stars} 顆星`, `${cg.stars} stars`)}">${starRow(cg.stars)}</span><small>${T(`剩下燃料 ${Math.ceil(cg.s.fuel)}／${lv.fuel}`, `Fuel left ${Math.ceil(cg.s.fuel)} / ${lv.fuel}`)}${best[cg.lv] ? T(`・最佳 ${starRow(best[cg.lv])}`, ` · best ${starRow(best[cg.lv])}`) : ''}</small></h3></div>
          <p class="real">${R.ico} ${T('紀錄卡：', 'Record card: ')}<b>${L(R.name)}</b>（${L(R.d)}）${L(R.text)}</p>${cg.stars < 3 ? `<p class="tip">⭐ ${T('想拿三顆星？少開冤枉路：提早煞車、不要開過頭，燃料就會剩比較多。', 'Want three stars? No wasted driving: brake early and do not overshoot, and you will have more fuel left.')}</p>` : ''}</div>
          ${cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button>`
    : `<button class="cta next" id="to-lab" type="button">${T('下一步：恐龍超能力實驗室 →', 'Next: the dinosaur superpower lab →')}</button>`}
          <button class="ghost" id="retry" type="button">⟲ ${T('再玩一次這關', 'Play this level again')}</button>`;
    }
    panel.innerHTML = `${talkBox()}${body}
      <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || moving ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${best[i] ? `<i>${starRow(best[i])}</i>` : ''}</button>`).join('')}</div>
      ${dexHtml()}`;
    $('#go')?.addEventListener('click', () => startRun());
    $('#retry')?.addEventListener('click', retry);
    $('#demo')?.addEventListener('click', demo);
    $('#land')?.addEventListener('click', land);
    $('#nextrider')?.addEventListener('click', nextRider);
    $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
    $('#to-lab')?.addEventListener('click', () => setTab('lab'));
    bindHold($('#past'), (on) => { cg.held.L = on; });
    bindHold($('#future'), (on) => { cg.held.R = on; });
    panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    timeKey = '';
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
  let timeKey = '';
  function updateTime() {
    if (tab !== 'time' || !$('#talk')) return;
    const t = timeTalk(), r = ready(), key = `${t}|${r}|${cg.thrust}|${cg.stage}`;
    if (key === timeKey) return; timeKey = key;
    updateTalk();
    $('#land')?.classList.toggle('alert', r);
    $('#past')?.classList.toggle('on', cg.thrust > 0); $('#future')?.classList.toggle('on', cg.thrust < 0);
  }
  function renderLab(panel) {
    const tabs = `<div class="stations" role="group" aria-label="${T('三個小實驗', 'Three mini labs')}">${Object.keys(STATION).map((k) => `<button type="button" id="st-${k}" data-st="${k}" aria-pressed="${lab.st === k}" class="${badges.includes(k) ? 'got' : ''}"><span class="big">${STATION[k].ico}</span><span>${L(STATION[k].name)}</span>${badges.includes(k) ? '<i class="stamp">✔</i>' : ''}</button>`).join('')}</div>`;
    let body = '';
    const nextSt = Object.keys(STATION).find((k) => !badges.includes(k) && k !== lab.st);
    const nextBtn = nextSt ? `<button class="cta next" id="next-st" type="button">${T(`下一個實驗：${STATION[nextSt].name[0]} →`, `Next lab: ${STATION[nextSt].name[1]} →`)}</button>` : '';
    if (lab.st === 'neck') {
      const n = lab.neck, load = M.neckLoad(n.air), f = neckLiftNow(), pct = (v) => clamp(((v - 60) / 30) * 100, 0, 100);
      body = `<div class="bones" role="group" aria-label="${T('脖子的 8 節骨頭', 'The 8 neck bones')}">${n.air.map((a, i) => `<button type="button" id="b-${i}" data-bone="${i}" aria-pressed="${a}" ${n.trying ? 'disabled' : ''}><b>${i + 1}</b><span>${a ? '🫧' : '🦴'}</span></button>`).join('')}</div>
        <p class="bones-key">🦴 ${T('實心骨頭', 'Solid bone')}　🫧 ${T('有空氣的骨頭（連著氣囊）', 'Air-filled bone (with an air sac)')}　${T('1 靠近肩膀，8 靠近頭', '1 is by the shoulder, 8 by the head')}</p>
        <div class="meter"><span>${T('抬頭要花的力氣', 'Effort to lift the head')}</span><b>${f >= 1 ? T('抬得起來！', 'Liftable!') : f > 0.6 ? T('有點吃力', 'A struggle') : T('太重了', 'Too heavy')}</b><span class="bar load"><i style="width:${pct(load)}%;background:${f >= 1 ? '#7fe0a0' : f > 0.6 ? '#ffd36b' : '#ff7a5a'}"></i><em style="left:${pct(M.STRONG)}%" title="${T('肌肉的力氣', 'Muscle strength')}"></em></span><span class="bar-key">│ ${T('肌肉最多能出的力氣', 'The most the muscles can do')}</span></div>
        ${n.result === 'win' ? `<div class="result"><div class="head"><span class="big">🦴</span><h3>${T('空氣骨頭超能力', 'Air-bone superpower')}<small>${T('腕龍・第 3 集', 'Brachiosaurus, episode 3')}</small></h3></div><p class="real">📍 ${T(`用了 ${n.air.filter(Boolean).length} 節空氣骨頭，整條脖子輕了大約 ${Math.round((1 - M.neckWeight(n.air) / M.neckWeight(Array(M.NECK).fill(false))) * 100)}%（遊戲裡算的）。研究估計，一節有空氣的頸椎可以比實心的輕大約五到六成。`, `With ${n.air.filter(Boolean).length} air-filled bones the whole neck got about ${Math.round((1 - M.neckWeight(n.air) / M.neckWeight(Array(M.NECK).fill(false))) * 100)}% lighter (game maths). Studies estimate an air-filled neck bone could be about 50–60% lighter than a solid one.`)}</p></div>${nextBtn}<button class="ghost" id="neck-reset" type="button">⟲ ${T('全部變回實心骨頭', 'Make all bones solid again')}</button>`
        : `<button class="cta" id="lift" type="button" ${n.trying ? 'disabled' : ''}>⬆️ ${T('抬頭吃樹頂的葉子', 'Lift the head to the treetop')}</button>`}`;
    } else if (lab.st === 'spino') {
      const sp = lab.spino, id = curEvid();
      if (id) body = `<p class="case">🔍 ${T(`證據 ${sp.placed.length + 1} / ${M.EVIDENCE.length}`, `Clue ${sp.placed.length + 1} / ${M.EVIDENCE.length}`)}</p>
        <div class="evid"><h3>${EVID[id].ico} ${L(EVID[id].name)}</h3><p>${L(EVID[id].look)}</p></div>
        <div class="choice3" role="group" aria-label="${T('這張證據支持哪一邊？', 'Which side does this clue support?')}">${['dive', 'both', 'wade'].map((s) => `<button type="button" id="side-${s}" data-side="${s}" class="${sp.wrong && sp.wrong.id === id && sp.wrong.side === s ? 'no' : ''}">${L(SIDE[s])}</button>`).join('')}</div>`;
      else if (!sp.vote) body = `<div class="choice3 vote" role="group" aria-label="${T('投票', 'Vote')}"><button type="button" id="v-dive" data-vote="dive">🌊 ${T('潛水高手', 'Diving expert')}</button><button type="button" id="v-wade" data-vote="wade">🦩 ${T('超大鷺鷥', 'Giant heron')}</button><button type="button" id="v-open" data-vote="open">🤔 ${T('還不能決定', 'Can’t decide yet')}</button></div>`;
      else body = `<div class="result"><div class="head"><span class="big">🗣️</span><h3>${T('科學家也會吵架', 'Scientists argue too')}<small>${T('棘龍・第 6 集', 'Spinosaurus, episode 6')}</small></h3></div>
          <ul class="years"><li><b>2014</b>${T('新化石：腳扁、骨頭密，說牠會下水', 'New fossils: flat feet and dense bones, so it went in the water')}</li><li><b>2020</b>${T('找到船槳一樣的尾巴', 'A paddle-like tail is found')}</li><li><b>2021</b>${T('另一組說：比較像大鷺鷥', 'Another team: more like a giant heron')}</li><li><b>2022</b>${T('一個研究說骨頭密度證明牠會潛水；另一個說牠太會浮、在深水裡不穩', 'One study says bone density shows it dived; another says it floated too well and was unstable in deep water')}</li></ul></div>${nextBtn}<button class="ghost" id="spino-reset" type="button">⟲ ${T('再看一次證據', 'Look at the clues again')}</button>`;
    } else {
      const e = lab.egg, air = clamp(e.air / M.AIR, 0, 1);
      if (e.stage === 'pick') body = `<div class="pair"><button class="cta pick2" id="w-tail" type="button">🐟 ${T('尾巴先出來', 'Tail first')}</button><button class="cta pick2" id="w-head" type="button">🐲 ${T('頭先出來', 'Head first')}</button></div>`;
      else {
        body = `<div class="meter"><span>🫧 ${T('寶寶的憋氣', 'Baby’s breath-hold')}</span><b>${e.stage === 'win' ? T('吸到空氣了！', 'Breathing!') : M.holdingBreath(e.way, e.pushes) ? T('憋氣中！', 'Holding!') : T('還不用憋氣', 'No need yet')}</b><span class="bar"><i style="width:${e.stage === 'win' ? 100 : air * 100}%;background:${air > 0.4 ? '' : '#ff6b5a'}"></i></span></div>`;
        if (e.stage === 'push') body += `<button class="cta" id="push" type="button">💪 ${T('用力！', 'Push!')}（${e.pushes} / ${M.PUSHES}）</button>`;
        if (e.stage === 'swim') body += `<button class="cta alert" id="swim" type="button">⬆️ ${T('游上去吸氣！', 'Swim up to breathe!')}（${e.swim} / ${M.SWIM}）</button>`;
        if (e.stage === 'win') body += `<div class="result"><div class="head"><span class="big">🐣</span><h3>${T('魚龍寶寶誕生', 'A baby ichthyosaur is born')}<small>${T('魚龍・第 7 集', 'Ichthyosaur, episode 7')}</small></h3></div><p class="real">📍 ${T('德國南部找到四十多具帶著寶寶的狹翼魚龍化石，有的寶寶正生到一半。牠們是爬行動物，卻像海豚一樣在海裡生寶寶。', 'More than forty Stenopterygius fossils with young have been found in southern Germany, and some babies were caught halfway out. They were reptiles, yet gave birth in the sea like dolphins.')}</p></div>${nextBtn}`;
        if (e.stage === 'win' || e.stage === 'fail') body += `<button class="${e.stage === 'fail' ? 'cta' : 'ghost'}" id="egg-again" type="button">⟲ ${T(e.tried.length < 2 ? '再試一次（換另一邊試試）' : '再試一次', e.tried.length < 2 ? 'Try again (try the other way)' : 'Try again')}</button>`;
      }
      body += `<ul class="missions"><li class="${e.pushes >= M.PUSHES || badges.includes('egg') ? 'done' : ''}">${T('幫媽媽把寶寶生出來', 'Help mum give birth')}</li><li class="${badges.includes('egg') ? 'done' : ''}">${T('寶寶吸到第一口空氣', 'The baby takes its first breath')}</li><li class="${e.tried.length >= 2 ? 'done' : ''}">${T('頭先、尾巴先都試試看', 'Try both head first and tail first')}</li></ul>`;
    }
    const all = Object.keys(STATION).every((k) => badges.includes(k));
    panel.innerHTML = `${tabs}${talkBox()}${body}<div class="dex"><h3>${T('超能力徽章', 'Superpower badges')}<span>${badges.length} / 3</span></h3><p class="dex-hint">${all ? T('三個徽章都拿到了！你是恐龍超能力博士！', 'All three badges! You are a doctor of dinosaur superpowers!') : T('每個實驗完成就得到一個徽章。', 'Finish each lab to earn a badge.')}</p></div>`;
    panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
    panel.querySelectorAll('[data-bone]').forEach((b) => { b.onclick = () => toggleBone(+b.dataset.bone); });
    panel.querySelectorAll('[data-side]').forEach((b) => { b.onclick = () => placeCard(b.dataset.side); });
    panel.querySelectorAll('[data-vote]').forEach((b) => { b.onclick = () => vote(b.dataset.vote); });
    $('#lift')?.addEventListener('click', liftNeck);
    $('#neck-reset')?.addEventListener('click', () => { lab.neck.air.fill(false); lab.neck.result = null; renderPanel(); });
    $('#spino-reset')?.addEventListener('click', resetSpino);
    $('#next-st')?.addEventListener('click', () => setStation(nextSt));
    $('#w-tail')?.addEventListener('click', () => chooseWay('tail'));
    $('#w-head')?.addEventListener('click', () => chooseWay('head'));
    $('#push')?.addEventListener('click', push);
    $('#swim')?.addEventListener('click', swimUp);
    $('#egg-again')?.addEventListener('click', eggAgain);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'time') renderTime(panel); else renderLab(panel);
    updateTalk();
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  const noteText = () => (tab === 'time' ? T('時光路照時間比例畫；風景、動物大小和大陸是示意', 'The time road is to scale; scenery, animal sizes and continents are illustrations') : T('示意圖，沒有照真實比例', 'Illustration, not to scale'));
  function setTab(next) {
    if (tab === next) return;
    if (['drive', 'escape'].includes(cg.stage)) resetRun();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'time' ? 'none' : 'manipulation';
    $('#note').textContent = noteText();
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };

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
          <p class="eyebrow">🎧 ${T('好奇號・恐龍 2–8', 'Curiosity: dinosaurs 2–8')} · ${T('🚀 好奇號時光大冒險', '🚀 Curiosity’s time adventure')}</p>
          <h1>${T('好奇號<em>時光機</em>：恐龍時代大冒險', 'The Curiosity <em>time machine</em>: a trip through the age of dinosaurs')}</h1>
          <p class="sub">${T('開著時光機，在燃料用完之前把每一集的明星準時送回家：開太快會煞不住，停錯年代乘客會說「這裡不是我家！」最後還要趕在小行星撞擊之前逃出來。', 'Drive the time machine and get each episode’s star home before the fuel runs out. Go too fast and you cannot stop; stop at the wrong time and the passenger says “This isn’t my home!” And at the end, escape before the asteroid hits.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="time" aria-selected="${tab === 'time'}"><span class="n">1</span><span class="t">🕰️ ${T('時光機急送', 'Time machine express')}<small>${T('加速、煞車、準時下車！', 'Speed up, brake, drop off on time!')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🧪 ${T('超能力實驗室', 'Superpower lab')}<small>${T('空氣骨頭、棘龍之謎、魚龍寶寶', 'Air bones, Spinosaurus, ichthyosaur birth')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('時光機和實驗室', 'Time machine and lab')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note" id="note"></p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('時光機帶回來的三個祕密', 'Three secrets from the time machine')}</h2>
          <div class="steps">
            <article><div class="ico">📏</div><h3>${T('恐龍時代好長', 'The age of dinosaurs was long')}</h3><p>${T('恐龍時代從大約 2 億 3 千萬年前一直到 6600 萬年前。劍龍和暴龍相隔大約 8200 萬年，比暴龍和我們之間的 6600 萬年還要久！你在時光路上開一次就感覺得到。', 'The age of dinosaurs ran from about 230 million to 66 million years ago. Stegosaurus and T. rex lived about 82 million years apart, longer than the 66 million years between T. rex and us! Drive the time road once and you will feel it.')}</p></article>
            <article><div class="ico">🐦</div><h3>${T('鳥是活著的恐龍', 'Birds are living dinosaurs')}</h3><p>${T('始祖鳥嘴裡有牙、翅膀有爪；小盜龍有四隻翅膀。6 千 6 百萬年前的大滅絕以後，恐龍家族只剩下鳥這一群活下來，到今天還在你家窗外飛。', 'Archaeopteryx had teeth and clawed wings, and Microraptor had four wings. After the great extinction 66 million years ago, the birds were the only dinosaurs left, and they still fly past your window today.')}</p></article>
            <article><div class="ico">🪽</div><h3>${T('有「龍」不一定是恐龍', 'Not every “saurus” is a dinosaur')}</h3><p>${T('會飛的風神翼龍是翼龍，海裡的魚龍和滄龍是海生爬行動物，牠們都<b>不是恐龍</b>。魚龍在大約 9 千萬年前就消失了；風神翼龍和滄龍跟大恐龍一起，在 6600 萬年前的小行星撞擊以後滅絕。', 'Flying Quetzalcoatlus was a pterosaur, and ichthyosaurs and mosasaurs were sea reptiles: <b>none of them were dinosaurs</b>. Ichthyosaurs vanished about 90 million years ago; Quetzalcoatlus and mosasaurs died out with the big dinosaurs after the asteroid struck 66 million years ago.')}</p></article>
          </div>
          <p class="more">${T('還沒玩過嗎？', 'Not played it yet?')} <a href="../dinotrack/">${T('恐龍腳印偵探：量腳印算速度，看骨頭怎麼變成化石', 'Dinosaur footprint detective: measure tracks to find speed, and see how bones become fossils')}</a></p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${T(C.podcast.ep, 'Curiosity: dinosaurs 2–7')}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽：好奇號・宇宙大冒險》的恐龍時光大冒險，第 2 到第 8 集：', 'This experiment game goes with episodes 2 to 8 of the dinosaur time adventure in Science Good Listen: Curiosity’s Space Adventure:')}</p>
            <ol class="eps">${Object.keys(EP).map((k) => `<li><a href="https://play.kidsci.app/ep/${k}/">${T(`第 ${EP[k].n} 集`, `Ep. ${EP[k].n}`)}：${L(EP[k].title)}</a></li>`).join('')}</ol>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的恐龍化石島聽故事', 'Listen on Dinosaur Fossil Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); $('#note').textContent = noteText(); timeKey = '';
    canvas.style.touchAction = tab === 'time' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const [x, y] = toWorld(e);
      if (tab === 'time') {
        if (cg.stage === 'ready') { startRun(); return; }
        if (cg.stage === 'drop' && !cg.demo) { nextRider(); return; }
        if (['drive', 'escape'].includes(cg.stage) && !cg.demo) { ac(); const r = canvas.getBoundingClientRect(); cg.held.cv = e.clientX - r.left < r.width / 2 ? 1 : -1; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
        return;
      }
      if (lab.st === 'neck') { let best = -1, bd = 22; for (let i = 0; i < M.NECK; i++) { const [px, py] = segAt(i, lab.neck.ang), d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = i; } } if (best >= 0) toggleBone(best); }
      else if (lab.st === 'egg') { if (lab.egg.stage === 'push') push(); else if (lab.egg.stage === 'swim') swimUp(); }
    };
    canvas.onpointermove = (e) => { if (tab !== 'time' || !cg.held.cv) return; const r = canvas.getBoundingClientRect(); cg.held.cv = e.clientX - r.left < r.width / 2 ? 1 : -1; };
    canvas.onpointerup = canvas.onpointercancel = () => { cg.held.cv = 0; };
    canvas.onkeydown = (e) => {
      if (tab === 'time') return;
      if (lab.st === 'neck') { const k = parseInt(e.key, 10); if (k >= 1 && k <= M.NECK) { toggleBone(k - 1); e.preventDefault(); } else if (e.key === 'Enter') { liftNeck(); e.preventDefault(); } }
      else if (lab.st === 'egg' && (e.key === ' ' || e.key === 'Enter')) { if (lab.egg.stage === 'push') push(); else if (lab.egg.stage === 'swim') swimUp(); e.preventDefault(); }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      if (tab === 'time') { stepTime(dt); drawTime(); }
      else {
        if (lab.st === 'neck') { stepNeck(dt); drawNeck(); } else if (lab.st === 'spino') { stepSpino(dt); drawSpino(); } else { stepEgg(dt); drawEgg(); }
        if (lab.st === 'egg' && (lab.egg.stage === 'push' || lab.egg.stage === 'swim')) updateEggMeter();
      }
      screen();
    }
    requestAnimationFrame(frame);
  }
  let eggKey = '';
  function updateEggMeter() {
    const i = $('.panel .meter .bar i'); if (!i) return;
    const air = clamp(lab.egg.air / M.AIR, 0, 1), key = Math.round(air * 40);
    if (key === eggKey) return; eggKey = key;
    i.style.width = `${air * 100}%`; i.style.background = air > 0.4 ? '' : '#ff6b5a';
  }
  // 鍵盤（玩法一）：← 往過去、→ 往未來、↓ 或 Enter 下車
  const isKey = (e, list) => list.includes(e.key);
  const K_PAST = ['ArrowLeft', 'a', 'A'], K_FUT = ['ArrowRight', 'd', 'D'], K_LAND = ['ArrowDown', 'Enter', 's', 'S'];
  window.addEventListener('keydown', (e) => {
    if (tab !== 'time' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .stage-tools')) return;
    if ((cg.stage === 'drive' || cg.stage === 'escape') && !cg.demo) {
      if (isKey(e, K_PAST)) { ac(); cg.keys.L = true; e.preventDefault(); }
      else if (isKey(e, K_FUT)) { ac(); cg.keys.R = true; e.preventDefault(); }
      else if (isKey(e, K_LAND) || (e.key === ' ' && onBody)) { if (!e.repeat) land(); e.preventDefault(); }
    } else if (cg.stage === 'drop' && !cg.demo && (isKey(e, K_PAST) || isKey(e, K_FUT) || ((e.key === 'Enter' || e.key === ' ') && onBody))) { nextRider(); if (isKey(e, K_PAST)) cg.keys.L = true; if (isKey(e, K_FUT)) cg.keys.R = true; e.preventDefault(); }
    else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startRun(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (isKey(e, K_PAST)) cg.keys.L = false; if (isKey(e, K_FUT)) cg.keys.R = false; });
  window.addEventListener('blur', () => { cg.keys = { L: false, R: false }; cg.held = { L: false, R: false, cv: 0 }; });
  if (cleared.length) cg.lv = unlockedLevel();
  resetRun();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__dinotime = { cg, lab, M, startRun, retry, demo, land, nextRider, selectLevel, setTab, setStation, toggleBone, liftNeck, placeCard, vote, chooseWay, push, swimUp, eggAgain, xOf, play(i) { if (i !== undefined) cg.lv = i; resetRun(); cg.auto = true; startRun(); cg.auto = true; }, get records() { return records; }, get cleared() { return cleared; }, get best() { return best; }, get badges() { return badges; }, get cam() { return cam; }, get tab() { return tab; } };
})();
