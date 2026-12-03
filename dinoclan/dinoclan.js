'use strict';
// 恐龍家族分隊——看骨盆和腳，把動物送進對的家族門（恐龍家族分隊），再把盤古大陸拉開（大陸漂移）。規則和數字來自 dinoclan-model.js。
(() => {
  const C = window.CONFIG, M = window.DinoclanModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'sort';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const fmt = (n) => Math.round(n).toLocaleString(lang ? 'en-US' : 'zh-TW');
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const NAME = {
    trex: ['暴龍', 'T. rex'], giga: ['南方巨獸龍', 'Giganotosaurus'], early: ['早期的小恐龍', 'Early little dinosaur'], spino: ['棘龍', 'Spinosaurus'],
    brachio: ['腕龍', 'Brachiosaurus'], diplo: ['梁龍', 'Diplodocus'], patago: ['巴塔哥巨龍', 'Patagotitan'],
    stego: ['劍龍', 'Stegosaurus'], ankylo: ['甲龍', 'Ankylosaurus'], borea: ['北方盾龍', 'Borealopelta'], trike: ['三角龍', 'Triceratops'],
    pachy: ['厚頭龍', 'Pachycephalosaurus'], duck: ['鴨嘴龍', 'Duck-billed dinosaur'], chicken: ['雞', 'Chicken'], archae: ['始祖鳥', 'Archaeopteryx'],
    lizard: ['巨蜥', 'Monitor lizard'], croc: ['鱷魚', 'Crocodile'], dimetro: ['異齒龍', 'Dimetrodon'], ptero: ['無齒翼龍', 'Pteranodon'],
    quetzal: ['風神翼龍', 'Quetzalcoatlus'], plesio: ['蛇頸龍', 'Plesiosaur'], ichthyo: ['魚龍', 'Ichthyosaur'], mosa: ['滄龍', 'Mosasaurus'],
  };
  const WHY = {
    trex: ['暴龍的恥骨<b>朝前</b>，尾端還有一個大大的「腳跟」→ 蜥臀目的獸腳類。', "T. rex's pubis points <b>forward</b>, with a big “boot” on the end → a saurischian theropod."],
    spino: ['棘龍的恥骨<b>朝前</b> → 蜥臀目。牠愛吃魚、住在水邊；會不會潛水，科學家還在吵。', "Spinosaurus's pubis points <b>forward</b> → Saurischia. It ate fish and lived by the water; whether it dived is still argued about."],
    brachio: ['腕龍的恥骨<b>朝前</b> → 蜥臀目的蜥腳類，脖子超長！', "Brachiosaurus's pubis points <b>forward</b> → a saurischian sauropod with a super-long neck!"],
    diplo: ['梁龍的恥骨<b>朝前</b> → 蜥臀目的蜥腳類，尾巴像一條長鞭子。', "Diplodocus's pubis points <b>forward</b> → a saurischian sauropod with a tail like a long whip."],
    patago: ['巴塔哥巨龍是最大的陸地動物之一，大約 30 多公尺長。恥骨<b>朝前</b> → 蜥臀目。', 'Patagotitan is one of the biggest land animals ever, around 30-something metres long. Its pubis points <b>forward</b> → Saurischia.'],
    stego: ['劍龍的恥骨<b>往後</b>、貼著坐骨 → 鳥臀目。背上一排骨板！', "Stegosaurus's pubis points <b>back</b>, along the ischium → Ornithischia. Look at the plates on its back!"],
    ankylo: ['甲龍像一台坦克，恥骨<b>往後</b> → 鳥臀目。', 'Ankylosaurus is built like a tank, and its pubis points <b>back</b> → Ornithischia.'],
    borea: ['北方盾龍是鳥臀目的甲龍類。化石好到看得出顏色：背上紅褐色、肚子比較淡，像保護色！', 'Borealopelta is a bird-hipped armoured dinosaur. Its fossil is so good you can see its colour: reddish-brown on top, paler underneath, like camouflage!'],
    trike: ['三角龍有頭盾和三根角，恥骨<b>往後</b> → 鳥臀目。', 'Triceratops has a frill and three horns, and its pubis points <b>back</b> → Ornithischia.'],
    pachy: ['厚頭龍的頭頂是厚厚的骨頭，恥骨<b>往後</b> → 鳥臀目。', 'Pachycephalosaurus has a thick bony dome, and its pubis points <b>back</b> → Ornithischia.'],
    duck: ['鴨嘴龍是鳥臀目的「鳥腳類」。名字裡有「鳥」，可是牠<b>不是鳥的祖先</b>喔！', 'Duck-billed dinosaurs are bird-hipped “ornithopods” (“bird feet”). Despite the name, they are <b>not the ancestors of birds</b>!'],
    chicken: ['雞的恥骨也<b>往後</b>，可是鳥是從蜥臀目的獸腳類（暴龍、迅猛龍那一支）演化來的 → <b>蜥臀目</b>！鳥就是活著的恐龍。', "A chicken's pubis points <b>back</b> too, but birds evolved from saurischian theropods (the T. rex and Velociraptor branch) → <b>Saurischia</b>! Birds are living dinosaurs."],
    archae: ['始祖鳥有羽毛，也有牙齒、爪子和長長的骨頭尾巴，是很早的鳥 → <b>蜥臀目</b>。', 'Archaeopteryx had feathers, but also teeth, claws and a long bony tail. It is a very early bird → <b>Saurischia</b>.'],
    lizard: ['巨蜥的腳<b>往兩邊撐開</b>，肚子貼近地面 → 不是恐龍。', "A monitor lizard's legs <b>sprawl out to the sides</b> and its belly is close to the ground → not a dinosaur."],
    croc: ['鱷魚的腳<b>往兩邊半撐開</b> → 不是恐龍。牠是恐龍的遠房親戚。', "A crocodile's legs are <b>half sprawled</b> → not a dinosaur. It is a distant cousin."],
    dimetro: ['異齒龍背上有帆，很像棘龍？可是牠的腳<b>往兩邊撐開</b>，而且比恐龍還早出現 → 不是恐龍。', "Dimetrodon has a sail like Spinosaurus? But its legs <b>sprawl out to the sides</b>, and it lived before the dinosaurs → not a dinosaur."],
    ptero: ['無齒翼龍的翅膀是<b>皮膜</b>，撐在超長的第四根手指上 → 翼龍，不是恐龍。', "Pteranodon's wings are <b>skin</b>, stretched on a super-long fourth finger → a pterosaur, not a dinosaur."],
    quetzal: ['風神翼龍站起來差不多跟長頸鹿一樣高！翅膀是皮膜 → 翼龍，不是恐龍。', 'Standing up, Quetzalcoatlus was about as tall as a giraffe! Its wings are skin → a pterosaur, not a dinosaur.'],
    plesio: ['蛇頸龍用四片大<b>鰭</b>在海裡划 → 海裡的爬行動物，不是恐龍。', 'A plesiosaur rows through the sea with four big <b>flippers</b> → a sea reptile, not a dinosaur.'],
    ichthyo: ['魚龍長得像海豚，用<b>鰭</b>游泳 → 不是恐龍。', 'An ichthyosaur looks like a dolphin and swims with <b>flippers</b> → not a dinosaur.'],
    mosa: ['滄龍是海裡的大怪獸，牠是<b>蜥蜴和蛇的親戚</b> → 不是恐龍。', 'Mosasaurus was a giant sea monster and a <b>relative of lizards and snakes</b> → not a dinosaur.'],
  };
  const REASON = {
    notdino: ['<b>牠不是恐龍！</b>恐龍的腳直直長在身體正下方；牠的腳往兩邊撐開，或是鰭、皮膜翅膀。', '<b>That is not a dinosaur!</b> A dinosaur\'s legs are straight under its body; this one has sprawling legs, flippers or skin wings.'],
    isdino: ['<b>牠是恐龍喔！</b>看「從前面看」：腳直直撐在身體正下方。', '<b>That is a dinosaur!</b> Check the front view: its legs are straight under its body.'],
    fwd: ['<b>送錯門了！</b>橘色的恥骨是<b>朝前</b>的，往頭那邊 → 蜥臀目。', '<b>Wrong door!</b> The orange pubis points <b>forward</b>, toward the head → Saurischia.'],
    back: ['<b>送錯門了！</b>橘色的恥骨是<b>往後</b>的、貼著坐骨 → 鳥臀目。', '<b>Wrong door!</b> The orange pubis points <b>back</b>, along the ischium → Ornithischia.'],
    bird: ['<b>中陷阱了！</b>鳥的恥骨也往後，可是鳥是從<b>蜥臀目</b>的獸腳類演化來的。名字有「鳥」的鳥臀目，不是鳥的祖先！', '<b>Trapped!</b> A bird\'s pubis points back too, but birds evolved from <b>saurischian</b> theropods. The “bird-hipped” dinosaurs are not the ancestors of birds!'],
    'bird-not': ['<b>鳥就是恐龍！</b>鳥是從獸腳類恐龍演化來的，要送進<b>蜥臀目</b>。', '<b>Birds are dinosaurs!</b> They evolved from theropod dinosaurs, so they go through the <b>Saurischia</b> door.'],
    slow: ['<b>太慢了，牠走掉了！</b>', '<b>Too slow, it walked away!</b>'],
  };
  const FIX = {
    slow: ['改進：不用等牠走到中間，<b>一看清楚就送</b>。', 'Fix: no need to wait until it reaches the middle. <b>Send it as soon as you can tell</b>.'],
    other: ['改進：<b>先看腳</b>長在哪裡，<b>再看恥骨</b>朝前還是往後，<b>最後想想是不是鳥</b>。', 'Fix: <b>check the legs first</b>, <b>then the pubis</b>, forward or back, and <b>finally ask: is it a bird?</b>'],
  };
  const LEVEL_TEXT = {
    hips: { ico: '🦴', name: ['看骨盆', 'Read the hips'] },
    notdino: { ico: '🚫', name: ['不是恐龍！', 'Not a dinosaur!'] },
    xray: { ico: '🩻', name: ['透骨鏡', 'X-ray lens'] },
    fossil: { ico: '⛏️', name: ['真的化石', 'Real fossils'] },
  };
  const READY = {
    hips: ['化石箱打開了，恐龍一隻一隻走過來！看左上角的<b>骨盆放大鏡</b>：橘色的<b>恥骨朝前</b>（往頭那邊）→ <b>蜥臀目</b>；<b>恥骨往後</b>、貼著坐骨 → <b>鳥臀目</b>。把牠<b>拖進門</b>，或按下面的門。', 'The fossil crate is open and dinosaurs are walking out one by one! Look at the <b>hip magnifier</b>: if the orange <b>pubis points forward</b> (toward the head) → <b>Saurischia</b>; if it <b>points back</b> along the ischium → <b>Ornithischia</b>. <b>Drag</b> it into a door, or press a door below.'],
    notdino: ['第三道門打開了：<b>不是恐龍</b>！先看右上角<b>從前面看</b>：恐龍的腳<b>直直長在身體正下方</b>；蜥蜴、鱷魚的腳往兩邊撐開，海怪長鰭，翼龍是皮膜翅膀。', 'The third door is open: <b>not a dinosaur</b>! First check the <b>front view</b>: a dinosaur\'s legs are <b>straight under its body</b>. Lizards and crocodiles sprawl, sea monsters have flippers and pterosaurs have skin wings.'],
    xray: ['<b>透骨鏡</b>只看得到骨頭，而且走得更快！小心陷阱：<b>鳥</b>的恥骨也往後，可是鳥是從<b>蜥臀目</b>的獸腳類演化來的。', 'The <b>X-ray lens</b> shows only bones, and they walk faster! Watch for the trap: a <b>bird\'s</b> pubis points back too, but birds evolved from <b>saurischian</b> theropods.'],
    fossil: ['最後一關：<b>真的化石</b>！輸送帶會把科學家挖到的明星送過來。分對一個，就拿到一張<b>化石紀錄卡</b>。', 'Last level: <b>real fossils</b>! A conveyor belt brings stars that scientists really dug up. Sort one correctly to win its <b>fossil record card</b>.'],
  };
  const TIP = {
    hips: ['看<b>骨盆放大鏡</b>：橘色的恥骨朝哪邊？', 'Watch the <b>hip magnifier</b>: which way does the orange pubis point?'],
    notdino: ['<b>先看腳</b>（從前面看），<b>再看恥骨</b>。', '<b>Legs first</b> (front view), <b>then the pubis</b>.'],
    xray: ['只看得到骨頭！找橘色的<b>恥骨</b>，還有：<b>牠是鳥嗎？</b>', 'Only bones! Find the orange <b>pubis</b>, and ask: <b>is it a bird?</b>'],
    fossil: ['看化石的<b>腳</b>和<b>恥骨</b>，名牌上寫的是牠真的名字。', 'Check the fossil\'s <b>legs</b> and <b>pubis</b>. The tag shows its real name.'],
  };
  const CLEAR = {
    hips: ['<b>分完了！</b>恐龍分成兩大家族，就看骨盆：恥骨朝前是蜥臀目，往後是鳥臀目。', '<b>All sorted!</b> Dinosaurs come in two big families, and the hips tell them apart: pubis forward is Saurischia, pubis back is Ornithischia.'],
    notdino: ['<b>翼龍、蛇頸龍、鱷魚都騙不了你！</b>牠們和恐龍住在同一個時代，可是腳不一樣，都不是恐龍。', '<b>Pterosaurs, plesiosaurs and crocodiles can\'t fool you!</b> They lived alongside dinosaurs, but their legs are different, so they are not dinosaurs.'],
    xray: ['<b>透骨鏡大師！</b>記住：鳥是蜥臀目的後代，鳥就是活著的恐龍。', '<b>X-ray master!</b> Remember: birds descend from saurischians. Birds are living dinosaurs.'],
    fossil: ['<b>化石博物館館長！</b>恐龍稱霸地球超過 1 億 6 千萬年。下一步：看看<b>大陸漂移</b>怎麼讓恐龍變得不一樣！', '<b>Fossil museum director!</b> Dinosaurs ruled the Earth for over 160 million years. Next: see how <b>continental drift</b> made them different!'],
  };
  const DOOR_TEXT = [
    { ico: '🦖', name: ['蜥臀目', 'Saurischia'], hint: ['恥骨朝前', 'Pubis forward'], short: ['蜥臀目', 'Lizard-hip'] },
    { ico: '🛡️', name: ['鳥臀目', 'Ornithischia'], hint: ['恥骨往後', 'Pubis back'], short: ['鳥臀目', 'Bird-hip'] },
    { ico: '🚫', name: ['不是恐龍', 'Not a dinosaur'], hint: ['腳不在正下方', 'Legs not under'], short: ['不是恐龍', 'Not a dino'] },
  ];
  const REC = {
    seeley: { ico: '🧐', name: ['用骨盆分家', 'Split by the hips'], text: ['1887 年，英國科學家西利發現恐龍的骨盆有兩種，把恐龍分成蜥臀目和鳥臀目。科學家也是一根一根骨頭看，才分清楚的！', 'In 1887 the British scientist Harry Seeley noticed that dinosaur hips come in two kinds and split them into Saurischia and Ornithischia. Scientists also had to look bone by bone to work it out!'], how: ['失敗一次', 'Fail once'] },
    borea: { ico: '🛡️', name: ['北方盾龍', 'Borealopelta'], text: ['2011 年，加拿大礦場的工人意外挖到牠，保存得像一尊雕像，大約 1.1 億年前。科學家從化石裡的色素推測：背上紅褐色、肚子比較淡，是保護色——連披著盔甲的大恐龍也要躲掠食者！', 'In 2011 a worker at a Canadian mine dug it up by accident, preserved like a statue, about 110 million years old. From pigments in the fossil, scientists think it was reddish-brown on top and paler underneath, a camouflage pattern: even a big armoured dinosaur had to hide from predators!'], how: ['第 4 關分對牠', 'Sort it in level 4'] },
    patago: { ico: '🦕', name: ['巴塔哥巨龍', 'Patagotitan'], text: ['在阿根廷挖到，大約 1 億年前。估計大約 30 多公尺長，是地球上最大的陸地動物之一，屬於蜥臀目的蜥腳類。', 'Found in Argentina, about 100 million years old. Estimated at around 30-something metres long, it is one of the largest land animals ever, a saurischian sauropod.'], how: ['第 4 關分對牠', 'Sort it in level 4'] },
    spino: { ico: '🐟', name: ['棘龍', 'Spinosaurus'], text: ['第一副化石 1912 年在埃及找到，後來在第二次世界大戰被炸毀了。牠吃魚、住在水邊；到底會不會潛水，科學家還在討論。', 'The first skeleton was found in Egypt in 1912 and later destroyed in the Second World War. It ate fish and lived by the water; whether it dived is still being debated.'], how: ['第 4 關分對牠', 'Sort it in level 4'] },
    archae: { ico: '🪶', name: ['始祖鳥', 'Archaeopteryx'], text: ['在德國的石灰岩裡找到，大約 1 億 5 千萬年前。有羽毛和翅膀，也有牙齒、爪子和骨頭尾巴，是鳥從恐龍演化來的證據。', 'Found in German limestone, about 150 million years old. It had feathers and wings, but also teeth, claws and a bony tail: evidence that birds evolved from dinosaurs.'], how: ['第 4 關分對牠', 'Sort it in level 4'] },
    quetzal: { ico: '🪽', name: ['風神翼龍', 'Quetzalcoatlus'], text: ['在美國德州找到，活在白堊紀最後的幾百萬年。站在地上差不多跟長頸鹿一樣高，是最大的飛行動物之一——可是牠是翼龍，不是恐龍！', 'Found in Texas, USA, from the last few million years of the Cretaceous. Standing on the ground it was about as tall as a giraffe, one of the biggest flying animals ever. But it is a pterosaur, not a dinosaur!'], how: ['第 4 關分對牠', 'Sort it in level 4'] },
    giga: { ico: '🦖', name: ['南方巨獸龍', 'Giganotosaurus'], text: ['住在南美洲（阿根廷），大約 9500 萬年前。牠和暴龍是不同家族，牙齒像刀片，適合切肉。', 'Lived in South America (Argentina) about 95 million years ago. It belonged to a different family from T. rex, with blade-like teeth for slicing meat.'], how: ['大陸漂移：找到牠', 'Drift: find it'] },
    trex: { ico: '👑', name: ['暴龍', 'T. rex'], text: ['住在北美洲，白堊紀最後的幾百萬年。咬合力超強，可以咬碎骨頭。牠和南方巨獸龍差了大約 3000 萬年，中間還隔著海，從來沒見過面！', 'Lived in North America in the last few million years of the Cretaceous, with a bone-crushing bite. It lived about 30 million years after Giganotosaurus, with a sea in between, so the two never met!'], how: ['大陸漂移：找到牠', 'Drift: find it'] },
  };
  const MARK = {
    early: { at: [['sa', -4, -24], ['af', -6, -14], ['na', 16, 14]], from: 0, to: 0.3, text: ['三疊紀的第一批恐龍：個子小小、用兩隻腳跑。這時大陸都黏在一起，恐龍可以走遍全世界。', 'The first dinosaurs of the Triassic: small and running on two legs. The continents were all joined, so dinosaurs could walk all over the world.'] },
    brachio: { at: [['na', 10, 0], ['af', -6, -10]], from: 0.3, to: 0.64, text: ['侏羅紀：大陸才剛開始分開，南北兩邊的大恐龍還長得很像。', 'Jurassic: the continents have only just begun to split, so big dinosaurs in the north and south still look alike.'] },
    patago: { at: [['sa', 6, -44]], from: 0.66, to: 0.86, text: ['巴塔哥巨龍：南美洲的超級大蜥腳類，大約 1 億年前。', 'Patagotitan: a super-sized sauropod in South America, about 100 million years ago.'] },
    giga: { at: [['sa', -6, 36]], from: 0.66, to: 0.86 },
    trike: { at: [['na', -46, -40]], from: 0.9, to: 1, text: ['三角龍：和暴龍住在同一個時代、同一塊大陸。', 'Triceratops: it lived at the same time and on the same continent as T. rex.'] },
    trex: { at: [['na', 26, 20]], from: 0.9, to: 1 },
  };
  const QUIZ = [
    { q: ['暴龍和南方巨獸龍，為什麼長得不一樣？', 'Why do T. rex and Giganotosaurus look different?'],
      a: [['🌊 大陸被海隔開，兩邊的恐龍各自慢慢演化', '🌊 The sea split the continents, so each side evolved in its own way'], ['🍔 牠們剛好愛吃不一樣的漢堡', '🍔 They just liked different burgers'], ['🎨 只是畫圖的人不一樣', '🎨 Different people drew them']],
      ok: 0, why: [['沒錯！海把恐龍隔開，兩邊各走各的路，所以白堊紀的恐龍變得好多樣。', 'Right! Once the sea divided them, each side went its own way, which is why Cretaceous dinosaurs became so varied.'], ['哈哈，那時候沒有漢堡！想想地圖上的海……', 'Ha, there were no burgers back then! Think about the sea on the map…'], ['牠們的骨頭真的長得不一樣喔！想想地圖上的海……', 'Their bones really are different! Think about the sea on the map…']] },
    { q: ['暴龍和南方巨獸龍有沒有打過架？', 'Did T. rex and Giganotosaurus ever fight?'],
      a: [['🙅 沒有：差了大約 3000 萬年，又住在不同大陸', '🙅 No: they lived about 30 million years apart, on different continents'], ['🥊 有，每天都打', '🥊 Yes, every day'], ['🤝 牠們是好朋友', '🤝 They were best friends']],
      ok: 0, why: [['對！電影裡才會打架。牠們差了大約 3000 萬年，中間還隔著海。', 'Yes! Only in films. They were about 30 million years apart, with a sea in between.'], ['牠們根本碰不到面！看看兩張卡上的年代。', 'They could never meet! Look at the dates on the two cards.'], ['牠們根本碰不到面！看看兩張卡上的年代和地方。', 'They could never meet! Look at the dates and places on the two cards.']] },
    { q: ['真的大陸一年大約移動多少？', 'How far does a real continent move in a year?'],
      a: [['💅 幾公分，跟指甲長得差不多', '💅 A few centimetres, about as fast as fingernails grow'], ['🚗 一公里', '🚗 A kilometre'], ['🛑 完全不會動', '🛑 Not at all']],
      ok: 0, why: [['對！一年只有幾公分，可是過了幾千萬年，就把大陸拉開好遠。', 'Yes! Only a few centimetres a year, but over tens of millions of years that pulls continents far apart.'], ['太快了！真的大陸一年只動幾公分。', 'Far too fast! Real continents move only a few centimetres a year.'], ['其實會動喔，只是很慢很慢。', 'They do move, just very, very slowly.']] },
  ];
  const CONT = { na: ['北美洲', 'North America'], sa: ['南美洲', 'South America'], eu: ['歐亞大陸', 'Eurasia'], af: ['非洲', 'Africa'], in: ['印度', 'India'], an: ['南極洲', 'Antarctica'], au: ['澳洲', 'Australia'] };
  const PERIOD = { triassic: ['三疊紀', 'Triassic'], jurassic: ['侏羅紀', 'Jurassic'], cretaceous: ['白堊紀', 'Cretaceous'] };

  // ---------- 狀態 ----------
  let records = load('kidsci-dinoclan-records', []); if (!Array.isArray(records)) records = []; records = records.filter((k) => REC[k]);
  let cleared = load('kidsci-dinoclan-levels', {}); if (typeof cleared !== 'object' || !cleared || Array.isArray(cleared)) cleared = {};
  let best = load('kidsci-dinoclan-best', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let driftDone = load('kidsci-dinoclan-drift', {}); if (typeof driftDone !== 'object' || !driftDone || Array.isArray(driftDone)) driftDone = {};
  const g = { lv: 0, stage: 'ready', order: [], k: 0, cur: null, hearts: M.HEARTS, score: 0, combo: 0, demo: false, auto: false, wait: 0, last: null, tries: 1, fails: 0, flash: [0, 0, 0], bad: [0, 0, 0], hover: -1, showRec: null, fresh: null, newBest: false, firstHint: true, stepT: 0 };
  const d = { p: 0, goal: null, drag: null, dragged: false, stage: 'map', q: 0, picked: null, wrong: null, info: null, found: [], splitSaid: false };
  const isCleared = (i) => Number.isInteger(cleared[i]) && cleared[i] > 0;
  const unlockedLevel = () => { let top = 0; for (let i = 0; i < M.LEVELS.length; i++) if (isCleared(i)) top = Math.min(M.LEVELS.length - 1, i + 1); return top; };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); g.fresh = id; save('kidsci-dinoclan-records', records);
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
  function roar(big = 1) { tone('sawtooth', 170, 60, 0.7, 0.1 * big); burst('lowpass', 700, 110, 0.75, 0.3 * big, 0, 1.2); }
  function chirp() { tone('sine', 2300, 3300, 0.07, 0.08); tone('sine', 2600, 3600, 0.07, 0.07, 0.11); }
  function hiss() { burst('highpass', 4200, 2600, 0.45, 0.08); }
  function splash() { burst('bandpass', 1200, 300, 0.5, 0.2, 0, 1.4); }
  function buzz() { tone('square', 200, 110, 0.32, 0.14); tone('square', 150, 90, 0.3, 0.1, 0.12); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小
  const VIEW = { sort: { x0: -300, x1: 300, y0: -340, y1: 280 }, drift: { x0: -400, x1: 400, y0: -305, y1: 380 } };
  const view = { ...VIEW.sort };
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
    narrow = cw < 360;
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
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(sx(x), Math.min(cw / 2, 150), Math.max(cw / 2, cw - 150))}px`; el.style.top = `${clamp(sy(y), 60, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子：彩帶、火花、塵土 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'dust') { p.vy -= 10 * dt; p.vx *= 1 - dt * 1.5; p.r += dt * 10; }
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') p.vy += 200 * dt;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'dust') { ctx.fillStyle = `rgba(${p.col || '214,190,150'},${0.45 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col || `rgba(255,230,120,${a})`; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y, n = 60) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 260); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.3, 2.4), cols[i % cols.length]); }
  }
  function sparks(x, y, col, n = 18) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 160); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3.2), rnd(0.3, 0.7), col); } }

  // ---------- 畫動物 ----------
  // 每一隻都面向右邊（頭在 +x），腳踩在 y=0，往上是負的。
  const SPEC = {
    trex: { type: 'thero', s: 1, col: '#6f8a43', col2: '#d2c78f', stripe: '#4c6a2a' },
    giga: { type: 'thero', s: 1.02, col: '#9a6a3c', col2: '#e2c69c', stripe: '#6e4626', long: true },
    early: { type: 'thero', s: 0.75, col: '#8a8a52', col2: '#d6d0a0', small: true },
    spino: { type: 'thero', s: 0.95, col: '#8b6a4c', col2: '#dcc6a4', sail: true, snout: true, short: true },
    brachio: { type: 'sauro', s: 0.78, col: '#7f97a0', col2: '#c9d5d5', neck: 'up' },
    diplo: { type: 'sauro', s: 0.74, col: '#9b8a62', col2: '#dacda8', neck: 'long' },
    patago: { type: 'sauro', s: 0.8, col: '#a08670', col2: '#dccbb4', neck: 'mid' },
    stego: { type: 'quad', s: 0.95, col: '#6c8b58', col2: '#c9d6a6', plates: true },
    ankylo: { type: 'quad', s: 0.95, col: '#8a7a58', col2: '#d0c29b', armor: true, club: true },
    borea: { type: 'quad', s: 0.95, col: '#a24a2e', col2: '#e8bb92', armor: true, spikes: true },
    trike: { type: 'quad', s: 0.95, col: '#b07a4c', col2: '#e5c69d', frill: true },
    pachy: { type: 'orni', s: 0.85, col: '#7a68a0', col2: '#d2c6e8', dome: true },
    duck: { type: 'orni', s: 0.95, col: '#4f8a98', col2: '#c2e2e2', bill: true },
    chicken: { type: 'bird', s: 1, col: '#f3eadb', col2: '#e2cba2', comb: true },
    archae: { type: 'bird', s: 1, col: '#454b5c', col2: '#94a0b4', tail: true },
    lizard: { type: 'lizard', s: 1, col: '#6c7d44', col2: '#c6cc8e' },
    croc: { type: 'lizard', s: 1.08, col: '#4d6a3c', col2: '#bcc591', croc: true },
    dimetro: { type: 'lizard', s: 1.02, col: '#a2603e', col2: '#e2b68c', sail: true },
    ptero: { type: 'ptero', s: 0.95, col: '#c9a37a', col2: '#f0dbbb', crest: 'back' },
    quetzal: { type: 'ptero', s: 1.12, col: '#b2654a', col2: '#ebc5a8', crest: 'small', tall: true },
    plesio: { type: 'sea', kind: 'plesio', s: 1, col: '#4a7aa2', col2: '#c0d9ec' },
    ichthyo: { type: 'sea', kind: 'ichthyo', s: 1, col: '#5a86b4', col2: '#d5e5f4' },
    mosa: { type: 'sea', kind: 'mosa', s: 1, col: '#3c6a78', col2: '#c0dcd5' },
  };
  const rigCache = {};
  /** 骨架：spine（尾巴到脖子的一串點）、w（每一點的半寬）、head、limbs、hip（骨盆的位置）、pel（骨盆大小）、top（最高點，給點擊用） */
  function rig(id) {
    if (rigCache[id]) return rigCache[id];
    const S = SPEC[id]; let r;
    if (S.type === 'thero' || S.type === 'orni') {
      const sh = S.short ? 0.84 : S.small ? 0.9 : 1, Lk = S.long ? 1.12 : 1, hy = -98 * sh;
      const orni = S.type === 'orni';
      r = {
        spine: [[-160 * Lk, hy + 34], [-104 * Lk, hy + 20], [-46, hy + 4], [0, hy], [40, hy - 3], [66, hy - 8], [orni ? 80 : 84, hy - (orni ? 34 : 26)]],
        w: [2, 9, 19, 29, 28, 18, orni ? 10 : 12],
        head: S.snout ? { x: 116, y: hy - 30, rx: 38, ry: 11, rot: 0.1 } : orni ? { x: 96, y: hy - 46, rx: S.bill ? 24 : 17, ry: S.dome ? 15 : 12, rot: 0.1 } : { x: 110 * (S.long ? 1.03 : 1), y: hy - 30, rx: S.long ? 33 : 29, ry: S.long ? 14 : 17, rot: 0.08 },
        limbs: [
          { root: [6, hy + 6], foot: [8, 0], w: 15, bend: 16, kind: 'leg', ph: 0 },
          { root: [-6, hy + 6], foot: [-4, 0], w: 15, bend: 16, kind: 'leg', ph: Math.PI, back: true },
          { root: [56, hy + 12], foot: orni ? [70, hy + 52] : S.sail ? [76, hy + 44] : [70, hy + 32], w: orni || S.sail ? 6.5 : 4.5, bend: -6, kind: 'arm', ph: 0 },
        ],
        hip: [0, hy + 4], pel: 1, top: -hy + 50 + (S.sail ? 46 : 0),
      };
    } else if (S.type === 'sauro') {
      const hy = -132, up = S.neck === 'up', lg = S.neck === 'long';
      const neck = up ? [[86, -200], [104, -246]] : lg ? [[104, -160], [152, -170]] : [[94, -188], [128, -214]];
      const tail = lg ? -236 : -206;
      r = {
        spine: [[tail, -84], [tail * 0.68, -104], [-72, hy + 6], [-40, hy], [26, hy - (up ? 18 : 10)], [58, hy - (up ? 24 : 12)], neck[0], neck[1]],
        w: [2, 10, 26, 42, 46, 34, 15, 10],
        head: { x: neck[1][0] + 16, y: neck[1][1] - 2, rx: 17, ry: 9, rot: lg ? 0.12 : 0.05 },
        limbs: [
          { root: [-36, hy + 18], foot: [-32, 0], w: 18, bend: 4, kind: 'pillar', ph: 0 },
          { root: [-46, hy + 18], foot: [-44, 0], w: 18, bend: 4, kind: 'pillar', ph: Math.PI, back: true },
          { root: [54, hy + 6], foot: [58, 0], w: 16, bend: -3, kind: 'pillar', ph: Math.PI },
          { root: [44, hy + 6], foot: [46, 0], w: 16, bend: -3, kind: 'pillar', ph: 0, back: true },
        ],
        hip: [-40, hy + 6], pel: 1.15, top: up ? 262 : lg ? 190 : 226,
      };
    } else if (S.type === 'quad') {
      const hy = S.plates ? -94 : S.frill ? -82 : -70;
      r = {
        spine: [[-150, -44], [-96, -58], [-42, hy + 6], [-16, hy], [34, hy + 8], [62, -60], [86, -52]],
        w: S.armor ? [3, 9, 24, 32, 31, 21, 12] : [2, 9, 24, 34, 32, 20, 11],
        head: S.frill ? { x: 112, y: -58, rx: 26, ry: 17, rot: 0.15 } : { x: 102, y: -46, rx: S.armor ? 19 : 16, ry: S.armor ? 12 : 9, rot: 0.1 },
        limbs: [
          { root: [-12, hy + 14], foot: [-10, 0], w: 16, bend: 6, kind: 'leg', ph: 0 },
          { root: [-22, hy + 14], foot: [-20, 0], w: 16, bend: 6, kind: 'leg', ph: Math.PI, back: true },
          { root: [60, -48], foot: [62, 0], w: 12, bend: -4, kind: 'leg', ph: Math.PI },
          { root: [52, -48], foot: [52, 0], w: 12, bend: -4, kind: 'leg', ph: 0, back: true },
        ],
        hip: [-16, hy + 8], pel: 1, top: -hy + 40 + (S.plates ? 46 : 0),
      };
    } else if (S.type === 'bird') {
      const a = !!S.tail;
      r = {
        spine: a ? [[-96, -58], [-56, -60], [-16, -60], [0, -60], [16, -62], [26, -72], [30, -86]] : [[-40, -78], [-26, -70], [-12, -64], [0, -62], [16, -64], [26, -76], [30, -94]],
        w: a ? [2, 4, 14, 20, 19, 9, 7] : [8, 18, 26, 28, 26, 12, 9],
        head: a ? { x: 44, y: -92, rx: 17, ry: 9, rot: 0.15 } : { x: 40, y: -104, rx: 14, ry: 12, rot: 0 },
        limbs: [
          { root: [-2, -48], foot: [2, 0], w: 6, bend: -10, kind: 'leg', ph: 0, bird: true },
          { root: [-8, -48], foot: [-6, 0], w: 6, bend: -10, kind: 'leg', ph: Math.PI, back: true, bird: true },
        ],
        hip: [-6, -56], pel: 0.6, top: 120,
      };
    } else if (S.type === 'lizard') {
      const k = S.croc ? 1.2 : 1, by = S.croc ? -28 : -24;
      r = {
        spine: [[-190, -10], [-116, by + 8], [-56, by + 2], [-34, by], [28, by - 2], [52, by - 2], [72, by]],
        w: [2, 6 * k, 12 * k, 16 * k, 16 * k, 11 * k, 9 * k],
        head: S.croc ? { x: 116, y: by - 2, rx: 46, ry: 9, rot: 0 } : { x: 94, y: by - 2, rx: S.sail ? 26 : 23, ry: S.sail ? 12 : 9, rot: 0 },
        limbs: [
          { root: [-30, by + 2], w: 9 * k, kind: S.croc ? 'semi' : 'sprawl', ph: 0 },
          { root: [-40, by + 2], w: 9 * k, kind: S.croc ? 'semi' : 'sprawl', ph: Math.PI, back: true },
          { root: [46, by + 2], w: 8 * k, kind: S.croc ? 'semi' : 'sprawl', ph: Math.PI },
          { root: [38, by + 2], w: 8 * k, kind: S.croc ? 'semi' : 'sprawl', ph: 0, back: true },
        ],
        hip: [-34, by + 2], pel: 0.7, top: S.sail ? 110 : 50,
      };
    } else if (S.type === 'ptero') {
      const t = S.tall ? 1.22 : 1;
      r = {
        spine: [[-34, -64], [-20, -72], [-4, -80], [12, -86], [24, -94], [40 * t, -120 * t], [58 * t, -150 * t]],
        w: [2, 9, 15, 15, 9, 6, 5],
        head: { x: 58 * t + 34, y: -150 * t - 4, rx: 40, ry: 8, rot: 0.12 },
        limbs: [
          { root: [-16, -70], foot: [-14, 0], w: 6, bend: 10, kind: 'leg', ph: 0 },
          { root: [-22, -70], foot: [-22, 0], w: 6, bend: 10, kind: 'leg', ph: Math.PI, back: true },
          { root: [16, -86], foot: [40, 0], w: 7, bend: -16, kind: 'wingarm', ph: Math.PI },
        ],
        hip: [-18, -70], pel: 0.6, top: 160 * t + 20,
      };
    } else { // 海裡：坐在水族箱車裡
      const k = S.kind;
      if (k === 'plesio') r = { spine: [[-96, -82], [-64, -84], [-30, -86], [0, -88], [30, -92], [64, -108], [96, -118]], w: [2, 8, 20, 22, 18, 8, 6], head: { x: 110, y: -120, rx: 15, ry: 8, rot: -0.1 } };
      else if (k === 'ichthyo') r = { spine: [[-92, -88], [-66, -88], [-30, -88], [0, -89], [36, -90], [62, -90], [74, -90]], w: [3, 7, 18, 24, 22, 14, 10], head: { x: 92, y: -89, rx: 30, ry: 6, rot: 0 } };
      else r = { spine: [[-122, -80], [-84, -84], [-40, -88], [-10, -90], [30, -91], [58, -90], [72, -90]], w: [2, 8, 16, 20, 19, 14, 10], head: { x: 96, y: -90, rx: 32, ry: 10, rot: 0 } };
      r.limbs = [
        { root: [k === 'plesio' ? 18 : 30, -80], len: k === 'plesio' ? 34 : 24, w: 9, kind: 'flipper', ph: 0 },
        { root: [k === 'plesio' ? -40 : -40, -80], len: k === 'plesio' ? 30 : 16, w: 8, kind: 'flipper', ph: 1.3 },
      ];
      r.hip = [k === 'plesio' ? -40 : -40, -86]; r.pel = 0.45; r.top = 160;
    }
    rigCache[id] = r;
    return r;
  }
  /** 四肢的關節位置：walk 是走路的相位 */
  function joints(l, walk, still) {
    const ph = walk + (l.ph || 0), sw = still ? 0 : Math.sin(ph), up = still ? 0 : Math.max(0, Math.cos(ph));
    if (l.kind === 'flipper') { const a = 0.55 + (still ? 0 : 0.35 * Math.sin(walk * 0.8 + l.ph)); return [l.root, [l.root[0] - Math.cos(a) * l.len, l.root[1] + Math.sin(a) * l.len], null]; }
    if (l.kind === 'sprawl' || l.kind === 'semi') {
      const knee = [l.root[0] - (l.kind === 'sprawl' ? 12 : 8) + sw * 6, l.root[1] + (l.kind === 'sprawl' ? 4 : 11)];
      return [l.root, knee, [knee[0] + 4 + sw * 8, -up * 5]];
    }
    if (l.kind === 'arm') return [l.root, [mix(l.root[0], l.foot[0], 0.5) + l.bend, mix(l.root[1], l.foot[1], 0.5) + 4], [l.foot[0] + sw * 2, l.foot[1]]];
    const stride = l.kind === 'pillar' ? 10 : 14, lift = l.kind === 'pillar' ? 6 : 10;
    const foot = [l.foot[0] + sw * stride, l.foot[1] - up * lift];
    const knee = [mix(l.root[0], foot[0], 0.5) + l.bend, mix(l.root[1], foot[1], 0.5)];
    return [l.root, knee, foot];
  }
  function smoothPath(pts) {
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  }
  /** 沿著脊椎畫出一條有粗細的身體（回傳上、下兩邊的點） */
  function tubePts(sp, ws, k = 1, dy = 0) {
    const A = [], B = [];
    for (let i = 0; i < sp.length; i++) {
      const p0 = sp[Math.max(0, i - 1)], p1 = sp[Math.min(sp.length - 1, i + 1)];
      let tx = p1[0] - p0[0], ty = p1[1] - p0[1]; const n = Math.hypot(tx, ty) || 1; tx /= n; ty /= n;
      const w = ws[i] * k;
      A.push([sp[i][0] - ty * w, sp[i][1] + tx * w + dy]); B.push([sp[i][0] + ty * w, sp[i][1] - tx * w + dy]);
    }
    return { belly: A, back: B };
  }
  function tube(sp, ws, k = 1, dy = 0) {
    const { belly, back } = tubePts(sp, ws, k, dy);
    ctx.beginPath(); smoothPath(back); const rb = belly.slice().reverse(); ctx.lineTo(rb[0][0], rb[0][1]);
    for (let i = 1; i < rb.length - 1; i++) ctx.quadraticCurveTo(rb[i][0], rb[i][1], (rb[i][0] + rb[i + 1][0]) / 2, (rb[i][1] + rb[i + 1][1]) / 2);
    ctx.closePath();
    return { belly, back };
  }
  function limbSkin(j, w, col, kind) {
    const [a, b, c] = j;
    ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (kind === 'flipper') { ctx.fillStyle = col; ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); ctx.beginPath(); ctx.ellipse(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, 0, Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 + 4, w * 0.6, 0, 0, 7); ctx.fill(); ctx.restore(); return; }
    ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.lineWidth = w * 0.72; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
  }
  function foot(c, w, col, kind) {
    ctx.fillStyle = col;
    if (kind === 'pillar') { ctx.beginPath(); ctx.ellipse(c[0], c[1] - 3, w * 0.55, 4, 0, 0, 7); ctx.fill(); return; }
    if (kind === 'sprawl' || kind === 'semi') { ctx.strokeStyle = col; ctx.lineWidth = 2.2; for (const a of [-0.6, 0, 0.6]) { ctx.beginPath(); ctx.moveTo(c[0], c[1] - 1); ctx.lineTo(c[0] + Math.cos(a) * 10, c[1] - 1 + Math.sin(a) * 3); ctx.stroke(); } return; }
    if (kind === 'arm') { ctx.strokeStyle = col; ctx.lineWidth = 1.8; for (const a of [0.4, 1]) { ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[0] + Math.cos(a) * 6, c[1] + Math.sin(a) * 6); ctx.stroke(); } return; }
    ctx.beginPath(); ctx.ellipse(c[0] + w * 0.35, c[1] - 2.5, w * 0.62, 3.5, 0, 0, 7); ctx.fill();
  }
  function eye(x, y, r = 3.4) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = '#15202c'; ctx.beginPath(); ctx.arc(x + r * 0.25, y, r * 0.55, 0, 7); ctx.fill(); }
  function darker(hex, k = 0.72) { const n = parseInt(hex.slice(1), 16); return `rgb(${Math.round((n >> 16) * k)},${Math.round(((n >> 8) & 255) * k)},${Math.round((n & 255) * k)})`; }

  /** 畫一隻動物。mode：skin（有皮膚）、xray（透骨鏡）、fossil（岩石裡的化石） */
  function drawAnimal(id, x, y, sc, { mode = 'skin', walk = 0, still = false, alpha = 1, glow = 0 } = {}) {
    const S = SPEC[id], r = rig(id), s = sc * S.s;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = alpha;
    if (S.type === 'sea' && mode !== 'fossil') tank(walk, mode);
    const bob = S.type === 'sea' && !still ? Math.sin(walk * 0.7) * 4 : 0;
    ctx.translate(0, bob);
    if (mode === 'skin') skin(id, S, r, walk, still); else bones(id, S, r, walk, still, mode);
    if (glow) { ctx.globalAlpha = alpha * glow; ctx.strokeStyle = '#7dffa6'; ctx.lineWidth = 6 / s; ctx.beginPath(); ctx.ellipse(r.hip[0], r.hip[1] + 14, 40, 40, 0, 0, 7); ctx.stroke(); }
    ctx.restore();
  }
  function tank(walk, mode) {
    const xr = mode !== 'skin';
    ctx.fillStyle = xr ? 'rgba(120,220,255,.08)' : 'rgba(90,170,230,.35)'; ctx.strokeStyle = xr ? 'rgba(150,240,255,.5)' : 'rgba(230,248,255,.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-140, -158, 280, 128, 18); ctx.fill(); ctx.stroke();
    if (!xr) { ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -136; x <= 136; x += 8) ctx.lineTo(x, -146 + 2 * Math.sin(x * 0.08 + time * 3)); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-126, -138, 6, 90); }
    ctx.fillStyle = xr ? '#26405a' : '#8a5a34'; ctx.fillRect(-150, -32, 300, 14);
    for (const wx0 of [-104, 104]) { ctx.fillStyle = xr ? '#1a2c40' : '#23272f'; ctx.beginPath(); ctx.arc(wx0, -14, 13, 0, 7); ctx.fill(); ctx.fillStyle = xr ? '#3a5a7a' : '#9aa1ab'; ctx.beginPath(); ctx.arc(wx0, -14, 5, 0, 7); ctx.fill(); }
  }
  function skin(id, S, r, walk, still) {
    const col = S.col, dark = darker(col), col2 = S.col2;
    const L = r.limbs.map((l) => ({ l, j: joints(l, walk, still) }));
    // 後面那一邊的腳（顏色深一點）
    for (const { l, j } of L) if (l.back) { limbSkin(j, l.w, dark, l.kind); if (j[2]) foot(j[2], l.w, dark, l.kind); }
    // 帆、骨板（在身體後面）
    if (S.sail) { const [a, b] = S.type === 'lizard' ? [-60, 50] : [-50, 50], base = S.type === 'lizard' ? r.spine[3][1] - 8 : r.spine[3][1] - 18, hgt = S.type === 'lizard' ? 74 : 62;
      ctx.fillStyle = S.type === 'lizard' ? '#d9824a' : '#c9704a'; ctx.beginPath(); ctx.moveTo(a, base + 6); ctx.quadraticCurveTo((a + b) / 2, base - hgt * 1.7, b, base + 6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(80,40,20,.45)'; ctx.lineWidth = 2; for (let k = 1; k < 8; k++) { const u = k / 8, px = mix(a, b, u), top = base + 6 - hgt * 1.7 * 2 * u * (1 - u) * 0.98; ctx.beginPath(); ctx.moveTo(px, base + 6); ctx.lineTo(px, top + 2); ctx.stroke(); } }
    if (S.plates) { for (let k = 0; k < 9; k++) { const u = k / 8, i = 1 + u * 4, p = r.spine[Math.floor(i)], q = r.spine[Math.min(6, Math.floor(i) + 1)], f = i % 1, px = mix(p[0], q[0], f), py = mix(p[1], q[1], f) - 22 * (0.6 + Math.sin(u * Math.PI)) * 0.9 - 6, hh = 22 + 26 * Math.sin(u * Math.PI);
      ctx.fillStyle = k % 2 ? '#c9643f' : '#e07b4a'; ctx.beginPath(); ctx.moveTo(px - 12, py + 18); ctx.quadraticCurveTo(px - 10, py - hh * 0.6, px, py - hh * 0.6); ctx.quadraticCurveTo(px + 10, py - hh * 0.6, px + 12, py + 18); ctx.fill(); } }
    // 身體
    ctx.fillStyle = col; tube(r.spine, r.w); ctx.fill();
    ctx.fillStyle = col2; tube(r.spine.slice(1, 6), r.w.slice(1, 6), 0.5, r.w[3] * 0.42); ctx.fill();
    if (S.stripe) { ctx.strokeStyle = S.stripe; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const k of [-60, -30, 0, 28]) { ctx.beginPath(); ctx.moveTo(k, r.spine[3][1] - 26); ctx.lineTo(k - 6, r.spine[3][1] - 10); ctx.stroke(); } }
    if (S.croc) { ctx.fillStyle = darker(col, 0.8); for (let x = -120; x < 60; x += 14) { ctx.beginPath(); ctx.moveTo(x - 5, -40 + (x < -60 ? 6 : 0)); ctx.lineTo(x, -48 + (x < -60 ? 6 : 0)); ctx.lineTo(x + 5, -40 + (x < -60 ? 6 : 0)); ctx.fill(); } }
    if (S.armor) { const pts = []; for (let k = 0; k < 14; k++) { const u = (k + 0.5) / 14, i = 1.2 + u * 4, p = r.spine[Math.floor(i)], q = r.spine[Math.min(6, Math.floor(i) + 1)], f = i % 1; pts.push([mix(p[0], q[0], f), mix(p[1], q[1], f)]); }
      for (const [k, [px, py]] of pts.entries()) for (const off of [-18, -6, 6]) { ctx.fillStyle = (k + off) % 3 ? darker(col, 0.82) : darker(col, 0.7); ctx.beginPath(); ctx.ellipse(px, py + off, 5.5, 4, 0, 0, 7); ctx.fill(); }
      if (S.spikes) { ctx.fillStyle = '#f2d2a8'; for (const [px, py, a] of [[56, -82, -0.9], [44, -88, -1.2], [70, -76, -0.6]]) { ctx.save(); ctx.translate(px, py); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(0, -30); ctx.lineTo(6, 0); ctx.fill(); ctx.restore(); }
        for (let x = -80; x < 40; x += 16) { ctx.beginPath(); ctx.moveTo(x - 4, -34); ctx.lineTo(x, -24); ctx.lineTo(x + 4, -34); ctx.fill(); } }
      if (S.club) { const t = r.spine[0]; ctx.fillStyle = darker(col, 0.75); ctx.beginPath(); ctx.ellipse(t[0] + 4, t[1], 16, 11, 0, 0, 7); ctx.fill(); } }
    if (S.plates) { ctx.fillStyle = '#efe2c4'; const t = r.spine[0]; for (const a of [-2.4, -2.0, 2.1, 2.5]) { ctx.save(); ctx.translate(t[0] + 12, t[1] - 2); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(0, 26); ctx.lineTo(3, 0); ctx.fill(); ctx.restore(); } }
    // 鳥：尾羽、翅膀
    if (S.type === 'bird') {
      if (S.tail) { ctx.fillStyle = S.col2; for (let k = 0; k < 7; k++) { const x0 = -40 - k * 9; ctx.beginPath(); ctx.ellipse(x0, -54, 8, 3.5, 0.6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x0, -66, 8, 3.5, -0.6, 0, 7); ctx.fill(); } }
      else { ctx.fillStyle = '#d9a86a'; for (const a of [-2.6, -2.25, -1.9]) { ctx.save(); ctx.translate(-30, -78); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(16, 0, 18, 6, 0, 0, 7); ctx.fill(); ctx.restore(); } ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(-22, -72, 18, 16, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = S.tail ? S.col2 : '#e9dcc6'; ctx.beginPath(); ctx.ellipse(-6, -66, 26, 13, -0.15, 0, 7); ctx.fill();
      ctx.strokeStyle = S.tail ? '#2a2f3a' : '#cdb894'; ctx.lineWidth = 1.5; for (const k of [0, 7, 14]) { ctx.beginPath(); ctx.moveTo(-28 + k, -62); ctx.lineTo(-10 + k, -70); ctx.stroke(); }
      if (S.tail) { ctx.strokeStyle = '#c9c2b0'; ctx.lineWidth = 1.6; for (const k of [0, 5]) { ctx.beginPath(); ctx.moveTo(18 + k, -62); ctx.lineTo(24 + k, -54); ctx.stroke(); } }
    }
    // 翼龍的皮膜翅膀（收起來）
    if (S.type === 'ptero') { const w = L.find((q) => q.l.kind === 'wingarm').j; ctx.fillStyle = darker(S.col2, 0.85); ctx.beginPath(); ctx.moveTo(w[0][0], w[0][1]); ctx.lineTo(w[1][0], w[1][1]); ctx.lineTo(w[1][0] - 8, w[1][1] - 70); ctx.lineTo(-26, -66); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = darker(S.col, 0.7); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(w[1][0], w[1][1]); ctx.lineTo(w[1][0] - 8, w[1][1] - 70); ctx.stroke(); }
    // 頭
    head(id, S, r);
    // 前面那一邊的腳
    for (const { l, j } of L) if (!l.back) { limbSkin(j, l.w, l.kind === 'flipper' ? darker(col, 0.85) : col, l.kind); if (j[2]) foot(j[2], l.w, l.bird ? '#e0a33a' : col, l.kind); }
    if (S.type === 'bird') { ctx.strokeStyle = '#e0a33a'; ctx.lineWidth = 2; for (const l of r.limbs) { const j = joints(l, walk, still); ctx.beginPath(); ctx.moveTo(j[1][0], j[1][1]); ctx.lineTo(j[2][0], j[2][1]); ctx.stroke(); } }
    // 海怪的尾鰭、背鰭
    if (S.type === 'sea') { const t = r.spine[0]; ctx.fillStyle = col;
      if (S.kind === 'ichthyo') { ctx.beginPath(); ctx.moveTo(t[0] + 8, t[1]); ctx.lineTo(t[0] - 18, t[1] - 28); ctx.lineTo(t[0] - 6, t[1]); ctx.lineTo(t[0] - 18, t[1] + 26); ctx.fill(); ctx.beginPath(); ctx.moveTo(-6, -110); ctx.lineTo(8, -128); ctx.lineTo(20, -108); ctx.fill(); }
      if (S.kind === 'mosa') { ctx.beginPath(); ctx.moveTo(t[0] + 16, t[1]); ctx.lineTo(t[0] - 10, t[1] + 26); ctx.lineTo(t[0] + 2, t[1] - 6); ctx.fill(); }
      if (S.kind === 'plesio') { ctx.beginPath(); ctx.moveTo(t[0] + 6, t[1] - 3); ctx.lineTo(t[0] - 10, t[1]); ctx.lineTo(t[0] + 6, t[1] + 3); ctx.fill(); } }
  }
  function head(id, S, r) {
    const h = r.head, col = S.col;
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.rot);
    if (S.frill) { ctx.fillStyle = darker(col, 0.85); ctx.beginPath(); ctx.ellipse(-22, -10, 26, 32, -0.4, 0, 7); ctx.fill(); ctx.fillStyle = '#e9b26a'; for (let k = 0; k < 6; k++) { const a = -2.3 + k * 0.5; ctx.beginPath(); ctx.arc(-22 + Math.cos(a) * 27, -10 + Math.sin(a) * 31, 3.5, 0, 7); ctx.fill(); } }
    if (S.type === 'ptero') { ctx.fillStyle = S.crest === 'back' ? '#e06a3c' : '#d9583c'; ctx.beginPath(); if (S.crest === 'back') { ctx.moveTo(-10, -4); ctx.lineTo(-58, -20); ctx.lineTo(-6, 4); } else { ctx.moveTo(-14, -4); ctx.quadraticCurveTo(-4, -26, 14, -6); } ctx.fill(); }
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, h.rx, h.ry, 0, 0, 7); ctx.fill();
    if (S.type === 'ptero') { ctx.fillStyle = '#e9c98a'; ctx.beginPath(); ctx.moveTo(4, -6); ctx.lineTo(h.rx + 26, 2); ctx.lineTo(4, 7); ctx.fill(); }
    if (S.dome) { ctx.fillStyle = '#ece2f6'; ctx.beginPath(); ctx.ellipse(-2, -7, 15, 11, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = darker(col, 0.8); for (const a of [-2.8, -2.4, -0.7, -0.3]) { ctx.beginPath(); ctx.arc(Math.cos(a) * 16, -6 + Math.sin(a) * 9, 2.4, 0, 7); ctx.fill(); } }
    if (S.bill) { ctx.fillStyle = '#e8d6a8'; ctx.beginPath(); ctx.ellipse(18, 4, 14, 7, 0.1, 0, 7); ctx.fill(); }
    if (S.frill) { ctx.fillStyle = '#f5ead2'; for (const [hx, hy, a, len] of [[4, -12, -1.0, 30], [-8, -12, -1.3, 28], [24, -6, -0.6, 12]]) { ctx.save(); ctx.translate(hx, hy); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-3.5, 0); ctx.lineTo(len, 0); ctx.lineTo(-3.5, 6); ctx.fill(); ctx.restore(); } ctx.fillStyle = '#d6c49e'; ctx.beginPath(); ctx.moveTo(h.rx - 6, -4); ctx.lineTo(h.rx + 10, 6); ctx.lineTo(h.rx - 6, 10); ctx.fill(); }
    if (S.type === 'bird' && !S.tail) { ctx.fillStyle = '#e0403a'; for (const k of [-8, -2, 4]) { ctx.beginPath(); ctx.arc(k, -h.ry + 1, 4.5, 0, 7); ctx.fill(); } ctx.beginPath(); ctx.ellipse(8, 12, 4, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#f0b43a'; ctx.beginPath(); ctx.moveTo(h.rx - 3, -4); ctx.lineTo(h.rx + 11, 1); ctx.lineTo(h.rx - 3, 5); ctx.fill(); }
    // 嘴巴和牙齒
    if (['thero', 'lizard'].includes(S.type) || S.kind === 'mosa' || S.kind === 'ichthyo' || S.tail) {
      ctx.strokeStyle = 'rgba(40,20,20,.7)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-h.rx * 0.2, h.ry * 0.35); ctx.lineTo(h.rx * 0.92, h.ry * 0.25); ctx.stroke();
      if (S.type === 'thero' || S.kind === 'mosa' || S.tail || S.croc) { ctx.fillStyle = '#fff'; for (let k = 0; k < 6; k++) { const tx = mix(-h.rx * 0.05, h.rx * 0.85, k / 5); ctx.beginPath(); ctx.moveTo(tx - 2, h.ry * 0.3); ctx.lineTo(tx, h.ry * 0.3 + 4); ctx.lineTo(tx + 2, h.ry * 0.3); ctx.fill(); } }
    }
    eye(S.type === 'ptero' ? -4 : S.snout || S.croc ? -h.rx * 0.45 : -h.rx * 0.2, -h.ry * 0.35, S.type === 'sauro' || S.type === 'sea' ? 2.6 : 3.4);
    ctx.restore();
  }

  // ---------- 透骨鏡和化石：只看得到骨頭 ----------
  const BONE = { xray: ['#dffcff', 'rgba(140,240,255,.35)'], fossil: ['#f1e2c2', 'rgba(70,46,24,.55)'] };
  function bones(id, S, r, walk, still, mode) {
    const [bc, edge] = BONE[mode];
    // 淡淡的身體輪廓
    ctx.setLineDash([6, 6]); ctx.strokeStyle = mode === 'xray' ? 'rgba(140,240,255,.32)' : 'rgba(90,60,30,.3)'; ctx.lineWidth = 2;
    tube(r.spine, r.w); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = edge; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const line = (pts, w) => { ctx.strokeStyle = edge; ctx.lineWidth = w + 4; ctx.beginPath(); smoothPath(pts); ctx.stroke(); ctx.strokeStyle = bc; ctx.lineWidth = w; ctx.beginPath(); smoothPath(pts); ctx.stroke(); };
    // 四肢（後面那一邊先畫）
    const L = r.limbs.map((l) => ({ l, j: joints(l, walk, still) }));
    const limb = ({ l, j }) => { if (l.kind === 'flipper') { line([j[0], j[1]], 5); for (let k = 1; k <= 3; k++) { const u = k / 4; ctx.fillStyle = bc; ctx.beginPath(); ctx.arc(mix(j[0][0], j[1][0], u), mix(j[0][1], j[1][1], u), 3, 0, 7); ctx.fill(); } return; }
      ctx.globalAlpha = l.back ? 0.55 : 1; line([j[0], j[1]], 5.5); line([j[1], j[2]], 4.5); ctx.fillStyle = bc; for (const p of [j[1], j[2]]) { ctx.beginPath(); ctx.arc(p[0], p[1], 3.6, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
      if (l.kind === 'wingarm') { line([j[1], [j[1][0] - 8, j[1][1] - 70]], 3.5); } };
    L.filter((q) => q.l.back).forEach(limb);
    // 脊椎和肋骨
    line(r.spine, 5);
    ctx.strokeStyle = bc; ctx.lineWidth = 2;
    for (let i = 1; i < r.spine.length - 1; i++) { const p = r.spine[i]; for (const k of [-0.33, 0.33]) { const q = r.spine[i + 1], px = mix(p[0], q[0], 0.5 + k), py = mix(p[1], q[1], 0.5 + k); ctx.beginPath(); ctx.moveTo(px, py - 6); ctx.lineTo(px, py + 6); ctx.stroke(); } }
    const ribA = S.type === 'sauro' ? 3 : 2, ribB = S.type === 'sauro' ? 5 : 5;
    ctx.lineWidth = 3; ctx.strokeStyle = bc;
    for (let i = ribA; i <= ribB; i++) for (const u of [0, 0.5]) { const p = r.spine[i], q = r.spine[Math.min(r.spine.length - 1, i + 1)], px = mix(p[0], q[0], u), py = mix(p[1], q[1], u), w = mix(r.w[i], r.w[Math.min(r.w.length - 1, i + 1)], u) * 0.95; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 6, py + w * 0.6, px - 2, py + w); ctx.stroke(); }
    // 骨板、帆、角之類的骨頭
    if (S.sail) { const [a, b] = S.type === 'lizard' ? [-60, 50] : [-50, 50], base = S.type === 'lizard' ? r.spine[3][1] - 8 : r.spine[3][1] - 18, hgt = S.type === 'lizard' ? 74 : 62; ctx.lineWidth = 2.5; for (let k = 1; k < 10; k++) { const u = k / 10, px = mix(a, b, u), top = base + 6 - hgt * 1.7 * 2 * u * (1 - u); ctx.beginPath(); ctx.moveTo(px, base + 8); ctx.lineTo(px, top); ctx.stroke(); } }
    if (S.plates) { ctx.lineWidth = 2.5; for (let k = 0; k < 9; k++) { const u = k / 8, i = 1 + u * 4, p = r.spine[Math.floor(i)], q = r.spine[Math.min(6, Math.floor(i) + 1)], f = i % 1, px = mix(p[0], q[0], f), py = mix(p[1], q[1], f) - 8, hh = 26 + 26 * Math.sin(u * Math.PI); ctx.beginPath(); ctx.moveTo(px - 10, py); ctx.lineTo(px, py - hh); ctx.lineTo(px + 10, py); ctx.stroke(); } }
    if (S.armor) { ctx.fillStyle = edge; for (let x = -70; x < 60; x += 14) for (const yy of [-58, -46]) { ctx.beginPath(); ctx.ellipse(x, yy + (x > 30 ? 10 : 0), 5, 3.5, 0, 0, 7); ctx.fill(); } ctx.strokeStyle = bc; ctx.lineWidth = 1.5; for (let x = -70; x < 60; x += 14) for (const yy of [-58, -46]) { ctx.beginPath(); ctx.ellipse(x, yy + (x > 30 ? 10 : 0), 5, 3.5, 0, 0, 7); ctx.stroke(); } }
    // 頭骨
    const h = r.head;
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.rot);
    if (S.frill) { ctx.strokeStyle = bc; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(-22, -10, 26, 32, -0.4, 0, 7); ctx.stroke(); }
    ctx.strokeStyle = edge; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(0, 0, h.rx, h.ry, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = bc; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, h.rx, h.ry, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-h.rx * 0.8, h.ry * 0.3); ctx.lineTo(h.rx, h.ry * 0.25); ctx.stroke();
    ctx.fillStyle = bc; ctx.beginPath(); ctx.arc(-h.rx * 0.25, -h.ry * 0.3, Math.min(5, h.ry * 0.4), 0, 7); ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1;
    if (S.type === 'ptero') { ctx.beginPath(); ctx.moveTo(4, -6); ctx.lineTo(h.rx + 26, 2); ctx.lineTo(4, 7); ctx.stroke(); }
    if (S.type === 'bird' && !S.tail) { ctx.beginPath(); ctx.moveTo(h.rx - 3, -4); ctx.lineTo(h.rx + 11, 1); ctx.lineTo(h.rx - 3, 5); ctx.stroke(); }
    ctx.restore();
    if (S.type === 'bird') { ctx.strokeStyle = bc; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(14, -70); ctx.lineTo(-10, -66); ctx.lineTo(-30, -74); ctx.stroke(); ctx.globalAlpha = 0.35; ctx.lineWidth = 1.5; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(-30 + k * 6, -72); ctx.lineTo(-40 + k * 4, -86); ctx.stroke(); } ctx.globalAlpha = 1; }
    // 骨盆（最重要的線索）
    pelvis(r.hip[0], r.hip[1], r.pel * 1.25, M.animal(id).pubis, mode === 'xray' ? 1 : 0.9);
    L.filter((q) => !q.l.back).forEach(limb);
  }
  /** 骨盆：腸骨（上面那一片）、髖臼（接大腿的地方）、恥骨（橘色）、坐骨（藍色）。kind：fwd 恥骨朝前、back 往後、reptile 一般爬行動物 */
  function pelvis(x, y, sc, kind, alpha = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.globalAlpha *= alpha; ctx.lineCap = 'round';
    const rod = (x0, y0, x1, y1, w, col) => { ctx.strokeStyle = 'rgba(20,12,6,.6)'; ctx.lineWidth = w + 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
    const PUB = '#ff8a3d', ISC = '#7fd0ff';
    if (kind === 'reptile') {
      rod(4, 2, 16, 14, 9, PUB); rod(-4, 2, -16, 13, 9, ISC);
      ctx.fillStyle = '#f2e6cc'; ctx.strokeStyle = 'rgba(20,12,6,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(-2, -7, 16, 7, -0.1, 0, 7); ctx.fill(); ctx.stroke();
    } else {
      if (kind === 'fwd') { rod(5, 3, 28, 36, 7, PUB); ctx.fillStyle = PUB; ctx.beginPath(); ctx.ellipse(28, 38, 8, 4.5, 0.2, 0, 7); ctx.fill(); rod(-5, 3, -26, 30, 6, ISC); }
      else { rod(-6, 2, -30, 26, 6, ISC); rod(2, 7, -30, 39, 6.5, PUB); }
      ctx.fillStyle = '#f2e6cc'; ctx.strokeStyle = 'rgba(20,12,6,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(1, -8, 28, 9, 0, 0, 7); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#3a2a1e'; ctx.beginPath(); ctx.arc(0, 2, 4.2, 0, 7); ctx.fill();
    ctx.restore();
  }

  // ---------- 玩法一：恐龍家族分隊 ----------
  const DOOR_X = [-200, 0, 200], DOOR_W = 178, DOOR_TOP = 48, DOOR_BOT = 226, DOOR_CY = 140, GROUND = 0;
  const lvNow = () => M.level(g.lv);
  const doorOpen = (i) => i < lvNow().doors;
  function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  function resetLevel() {
    Object.assign(g, { stage: 'ready', order: lvNow().animals.slice(), k: 0, cur: null, hearts: M.HEARTS, score: 0, combo: 0, demo: false, auto: false, wait: 0, last: null, flash: [0, 0, 0], bad: [0, 0, 0], hover: -1, newBest: false });
    parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || g.stage === 'play' || !M.LEVELS[i]) return;
    ac(); g.lv = i; g.tries = 1; g.showRec = null; resetLevel(); pop(560, 0.1); renderPanel();
  }
  function start(demo = false) {
    if (g.stage === 'play') return;
    ac(); resetLevel();
    g.demo = !!demo; g.stage = 'play'; g.showRec = null; g.fresh = null;
    g.order = demo ? lvNow().animals.slice() : [lvNow().animals[0], ...shuffle(lvNow().animals.slice(1))];
    g.wait = 0.5; tone('sine', 300, 700, 0.35, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (g.stage === 'play') return; g.tries++; start(); }
  function demo() { if (g.stage === 'play') return; start(true); }
  function spawn() {
    const id = g.order[g.k], S = SPEC[id];
    g.cur = { id, x: M.TRACK_FROM, walk: 0, mode: 'walk', t: 0, px: 0, py: 0, door: -1, code: null, hl: 0 };
    if (lvNow().fossil) { tone('sine', 220, 180, 0.25, 0.08); return; }
    if (S.type === 'thero' && !S.small) roar(1); else if (S.type === 'sauro') { tone('sine', 70, 45, 0.6, 0.25); } else if (S.type === 'bird') chirp(); else if (S.type === 'lizard') hiss(); else if (S.type === 'sea') splash(); else if (S.type === 'ptero') tone('triangle', 900, 1500, 0.25, 0.08); else tone('sine', 140, 90, 0.35, 0.16);
  }
  /** 動物現在畫在哪裡（拖著的時候跟著手指） */
  function curPos() { const c = g.cur; if (!c) return [0, 0]; return c.mode === 'drag' ? [c.px, c.py] : [c.x, GROUND]; }
  function choose(door) {
    const c = g.cur;
    if (g.stage !== 'play' || !c || (c.mode !== 'walk' && c.mode !== 'drag')) return;
    if (typeof door === 'string') door = M.DOORS.indexOf(door);
    if (!(door >= 0 && door < 3)) return;
    if (!doorOpen(door)) { tone('sine', 260, 200, 0.15, 0.1); return; }
    ac();
    const [x, y] = curPos();
    c.code = M.judge(c.id, M.DOORS[door]); c.door = door; c.from = [x, y]; c.mode = 'fly'; c.t = 0;
    c.left = 1 - (c.x - M.TRACK_FROM) / M.TRACK;
    g.hover = -1; tone('sine', 520, 900, 0.18, 0.08);
    renderPanel();
  }
  function landed() {
    const c = g.cur, lv = lvNow();
    if (c.code === 'ok') {
      g.combo++; const pts = M.points(g.combo, c.left); g.score += pts;
      g.flash[c.door] = 1; confetti(DOOR_X[c.door], DOOR_CY - 40, 40); ding(); if (g.combo >= 3) setTimeout(() => pop(1560, 0.08), 200);
      floatText(g.combo >= 2 ? `+${pts}  ${T(`連對 ${g.combo}！`, `${g.combo} in a row!`)}` : `+${pts}`, DOOR_X[c.door], DOOR_TOP - 10);
      g.last = { id: c.id, code: 'ok' };
      if (lv.fossil && !g.demo && REC[c.id] && unlock(c.id)) { setTimeout(() => ding(), 300); floatText(T('🎴 紀錄卡！', '🎴 Record card!'), 0, -150); }
      c.mode = 'in'; c.t = 0; g.wait = 0.6;
    } else {
      g.combo = 0; if (!g.demo) g.hearts--; g.bad[c.door] = 1; buzz(); if (!reduce) shake = 0.35;
      try { if (!reduce) navigator.vibrate?.(120); } catch { /* 沒有震動也沒關係 */ }
      g.last = { id: c.id, code: c.code };
      c.mode = 'oops'; c.t = 0;
    }
    renderPanel();
  }
  function timeout() {
    const c = g.cur; g.combo = 0; if (!g.demo) g.hearts--;
    g.last = { id: c.id, code: 'slow' }; c.mode = 'gone'; c.t = 0;
    g.flash[M.DOORS.indexOf(M.correctDoor(c.id))] = 1.4;
    buzz(); floatText(T('太慢了！', 'Too slow!'), 200, -120); g.wait = 1.5;
    renderPanel();
  }
  function next() {
    g.cur = null; g.k++;
    if (g.hearts <= 0) return fail();
    if (g.k >= g.order.length) return clear();
    spawn();
  }
  function clear() {
    g.stage = 'clear'; stopRoar();
    const st = M.stars(g.hearts);
    if (!g.demo) {
      if (!(cleared[g.lv] >= st)) { cleared[g.lv] = st; save('kidsci-dinoclan-levels', cleared); }
      if (!(best[g.lv] >= g.score)) { g.newBest = true; best[g.lv] = g.score; save('kidsci-dinoclan-best', best); }
    }
    confetti(0, -120, 90); boom(0.25); ding(); setTimeout(() => ding(), 260);
    floatText(g.demo ? T('示範完畢！', 'Demo done!') : '★'.repeat(st) + '☆'.repeat(M.HEARTS - st), 0, -170);
    renderPanel();
  }
  function fail() {
    g.stage = 'fail'; g.fails++; stopRoar();
    g.fresh = null; if (!g.demo) unlock('seeley');
    tone('sine', 400, 120, 0.7, 0.16); renderPanel();
  }
  function stepSort(dt) {
    stepParts(dt);
    for (let i = 0; i < 3; i++) { g.flash[i] = Math.max(0, g.flash[i] - dt * 0.9); g.bad[i] = Math.max(0, g.bad[i] - dt * 0.8); }
    if (g.stage !== 'play') { updateSort(); return; }
    const lv = lvNow();
    if (!g.cur) { g.wait -= dt; if (g.wait <= 0) { if (g.k === 0 && !g.order.started) { g.order.started = true; spawn(); } else next(); } updateSort(); return; }
    const c = g.cur; c.t += dt;
    if (c.mode === 'walk' || c.mode === 'drag') {
      c.x += lv.speed * dt * (g.demo ? 0.9 : 1); c.walk += dt * (lv.fossil ? 0 : lv.speed / 9);
      if (!lv.fossil && Math.random() < dt * 6 && c.mode === 'walk') puff(c.x + rnd(-30, 30), GROUND - 2, rnd(-20, 0), rnd(-30, -10), 'dust', rnd(3, 6), rnd(0.4, 0.8));
      if (g.demo || g.auto) { if (c.x > -150) c.hl = Math.min(1, c.hl + dt * 2); if (c.x >= (g.auto ? -330 : -30)) choose(M.correctDoor(c.id)); }
      else if (c.x > M.TRACK_TO) timeout();
    } else if (c.mode === 'fly') { if (c.t >= 0.42) landed(); }
    else if (c.mode === 'oops') { if (c.t >= 0.6) { c.mode = 'fix'; c.t = 0; c.fixFrom = c.door; c.door = M.DOORS.indexOf(M.correctDoor(c.id)); tone('sine', 600, 900, 0.3, 0.08); } }
    else if (c.mode === 'fix') { if (c.t >= 0.85) { g.flash[c.door] = 1; pop(880, 0.1); c.mode = 'in'; c.t = 0; g.wait = 1.1; } }
    else if (c.mode === 'in' || c.mode === 'gone') { if (c.mode === 'gone') c.x += lv.speed * dt; g.wait -= dt; if (g.wait <= 0) next(); }
    updateSort();
  }
  // ---------- 畫：分隊場景 ----------
  function backdrop() {
    const lv = lvNow();
    screen();
    const gr = ctx.createLinearGradient(0, 0, 0, ch);
    if (lv.xray) { gr.addColorStop(0, '#06172a'); gr.addColorStop(1, '#0b2740'); } else { gr.addColorStop(0, '#f4b26a'); gr.addColorStop(0.5, '#f7d79a'); gr.addColorStop(1, '#e9e0b8'); }
    ctx.fillStyle = gr; ctx.fillRect(0, 0, cw, ch);
    world();
    if (lv.xray && !lv.fossil) {
      ctx.strokeStyle = 'rgba(120,220,255,.1)'; ctx.lineWidth = 1; for (let x = -600; x <= 600; x += 30) { ctx.beginPath(); ctx.moveTo(x, -400); ctx.lineTo(x, 10); ctx.stroke(); } for (let y = -390; y <= 10; y += 30) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(700, y); ctx.stroke(); }
      const scan = -300 + ((time * 120) % 320); ctx.fillStyle = 'rgba(120,240,255,.08)'; ctx.fillRect(-700, scan, 1400, 14);
    } else if (lv.fossil) {
      for (const [y, c] of [[-390, '#c79a64'], [-210, '#b58656'], [-140, '#c99f6c'], [-70, '#a8794c']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(-700, y + 40); for (let x = -700; x <= 700; x += 50) ctx.lineTo(x, y + 6 * Math.sin(x * 0.02 + y)); ctx.lineTo(700, 20); ctx.lineTo(-700, 20); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,.12)'; for (const [x, y] of [[-250, -250], [120, -230], [260, -160], [-140, -110]]) { ctx.beginPath(); ctx.ellipse(x, y, 14, 6, 0.3, 0, 7); ctx.fill(); }
    } else {
      // 遠方的火山、蕨類和蘇鐵
      ctx.fillStyle = '#c98a5a'; ctx.beginPath(); ctx.moveTo(60, -120); ctx.lineTo(150, -250); ctx.lineTo(186, -250); ctx.lineTo(290, -120); ctx.fill();
      ctx.fillStyle = 'rgba(120,110,110,.35)'; for (let k = 0; k < 4; k++) { const f = (time * 0.12 + k / 4) % 1; ctx.beginPath(); ctx.arc(168 + f * 40, -262 - f * 60, 10 + f * 18, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#9db86a'; ctx.beginPath(); ctx.moveTo(-700, -60); for (let x = -700; x <= 700; x += 40) ctx.lineTo(x, -96 + 14 * Math.sin(x * 0.013) + 8 * Math.sin(x * 0.05)); ctx.lineTo(700, 10); ctx.lineTo(-700, 10); ctx.fill();
      for (const [x, s] of [[-250, 1], [-60, 0.8], [250, 1.1], [120, 0.7]]) { ctx.strokeStyle = '#5c7a3a'; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(x, -60); ctx.lineTo(x, -60 - 50 * s); ctx.stroke(); ctx.fillStyle = '#4f7a34'; for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.45 + Math.sin(time + x) * 0.05; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 22 * s, -110 * s - 6 + Math.sin(a) * 18 * s + (1 - s) * 50, 24 * s, 5 * s, a, 0, 7); ctx.fill(); } }
    }
    // 走道
    ctx.fillStyle = lv.xray && !lv.fossil ? '#123552' : lv.fossil ? '#3d342e' : '#b98d5c'; ctx.fillRect(-700, GROUND, 1400, 26);
    if (lv.fossil) { ctx.fillStyle = '#5a4e46'; for (let x = -700 + ((time * lv.speed) % 40); x < 700; x += 40) ctx.fillRect(x, GROUND + 4, 20, 4); ctx.fillStyle = '#23201c'; for (let x = -680; x < 700; x += 60) { ctx.beginPath(); ctx.arc(x, GROUND + 18, 6, 0, 7); ctx.fill(); } }
    else { ctx.fillStyle = lv.xray ? 'rgba(120,220,255,.25)' : 'rgba(110,70,40,.3)'; for (let x = -680; x < 700; x += 36) ctx.fillRect(x, GROUND + 10, 14, 3); }
    // 門牆
    ctx.fillStyle = lv.xray && !lv.fossil ? '#0d2236' : '#5e4a3e'; ctx.fillRect(-700, GROUND + 26, 1400, 400);
    ctx.fillStyle = 'rgba(255,255,255,.06)'; for (let y = GROUND + 40; y < 260; y += 26) for (let x = -700 + ((y / 26) % 2) * 30; x < 700; x += 60) ctx.fillRect(x, y, 54, 22);
  }
  function miniPelvis(x, y, kind, sc = 0.8) { pelvis(x, y, sc, kind, 1); ctx.fillStyle = '#ffffff'; ctx.font = `700 13px ${FONT}`; }
  function drawDoors() {
    for (let i = 0; i < 3; i++) {
      const x = DOOR_X[i], open = doorOpen(i), hov = g.hover === i, fl = g.flash[i], bad = g.bad[i];
      const jig = bad > 0 && !reduce ? Math.sin(time * 60) * 5 * bad : 0;
      ctx.save(); ctx.translate(x + jig, 0);
      const w = DOOR_W, top = DOOR_TOP, bot = DOOR_BOT, col = ['#f06a35', '#45c27e', '#8fa0bf'][i];
      // 石頭門框
      ctx.fillStyle = '#7d6a58'; ctx.beginPath(); ctx.moveTo(-w / 2 - 10, bot); ctx.lineTo(-w / 2 - 10, top + 40); ctx.quadraticCurveTo(-w / 2 - 10, top - 14, 0, top - 14); ctx.quadraticCurveTo(w / 2 + 10, top - 14, w / 2 + 10, top + 40); ctx.lineTo(w / 2 + 10, bot); ctx.fill();
      ctx.fillStyle = open ? (fl ? `rgba(110,255,160,${0.35 + 0.4 * fl})` : bad ? `rgba(255,80,60,${0.3 + 0.5 * bad})` : hov ? 'rgba(255,240,190,.5)' : '#1d1410') : '#3a2e26';
      ctx.beginPath(); ctx.moveTo(-w / 2, bot); ctx.lineTo(-w / 2, top + 40); ctx.quadraticCurveTo(-w / 2, top, 0, top); ctx.quadraticCurveTo(w / 2, top, w / 2, top + 40); ctx.lineTo(w / 2, bot); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = hov ? 7 : 4; ctx.stroke();
      if (open) {
        // 門裡的圖示：骨盆或「不是恐龍」
        if (i < 2) { ctx.globalAlpha = 0.95; pelvis(-6, DOOR_CY - 22, 1.3, i === 0 ? 'fwd' : 'back'); ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.moveTo(42, DOOR_CY + 34); ctx.lineTo(56, DOOR_CY + 40); ctx.lineTo(42, DOOR_CY + 46); ctx.fill(); }
        else { ctx.strokeStyle = '#d6deee'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(0, DOOR_CY - 30, 24, 14, 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-20, DOOR_CY - 22); ctx.lineTo(-48, DOOR_CY - 16); ctx.lineTo(-50, DOOR_CY + 4); ctx.moveTo(20, DOOR_CY - 22); ctx.lineTo(48, DOOR_CY - 16); ctx.lineTo(50, DOOR_CY + 4); ctx.stroke(); }
      } else { ctx.fillStyle = '#8a6a4a'; for (const yy of [top + 40, top + 90, top + 140]) { ctx.save(); ctx.translate(0, yy); ctx.rotate(-0.12); ctx.fillRect(-w / 2 - 6, -9, w + 12, 18); ctx.restore(); } }
      ctx.restore();
      const d = DOOR_TEXT[i], sz = narrow ? 12 : 15;
      label(`${d.ico} ${narrow ? L(d.short) : L(d.name)}`, x, DOOR_TOP + 20, { size: sz, color: '#fff' });
      if (open) label(L(d.hint), x, DOOR_BOT - 18, { size: narrow ? 10.5 : 12.5, color: '#ffe9c8' });
      else label('🔒', x, DOOR_CY, { size: 26 });
    }
  }
  /** 左上角的骨盆放大鏡 */
  function drawLens(id, pos, hl) {
    const r = rig(id), S = SPEC[id], s = S.s * scaleFor(id), hx = pos[0] + r.hip[0] * s, hy = pos[1] + r.hip[1] * s;
    const cx = -232, cy = -250, R = 64;
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(cx + 40, cy + 48); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(hx, hy, 18 * s + 8, 0, 7); ctx.stroke();
    ctx.fillStyle = '#132033'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
    // 大腿骨
    ctx.strokeStyle = '#f2e6cc'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - 6, cy - 4); ctx.lineTo(cx + 4, cy + 50); ctx.stroke();
    pelvis(cx - 6, cy - 12, 1.45, M.animal(id).pubis);
    ctx.restore();
    ctx.strokeStyle = hl ? `rgba(125,255,166,${0.6 + 0.4 * Math.sin(time * 8)})` : '#f4c26f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#f4c26f'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(cx + R * 0.7, cy + R * 0.7); ctx.lineTo(cx + R * 0.7 + 16, cy + R * 0.7 + 16); ctx.stroke();
    label(T('骨盆放大鏡', 'Hip magnifier'), cx, cy - R - 12, { size: narrow ? 10.5 : 12.5, color: '#fff3d6' });
    label(T('頭 ▶', 'Head ▶'), cx + 30, cy - 40, { size: narrow ? 10 : 11.5, color: '#bfe8ff' });
    const pub = M.animal(id).pubis;
    label(T('恥骨', 'Pubis'), pub === 'fwd' ? cx + 34 : pub === 'back' ? cx - 34 : cx + 22, cy + (pub === 'reptile' ? 26 : 50), { size: narrow ? 10.5 : 12, color: '#ffb27a' });
    if (hl) label(pub === 'fwd' ? T('朝前 → 蜥臀目', 'Forward → Saurischia') : pub === 'back' ? T('往後 → 鳥臀目', 'Back → Ornithischia') : T('看腳！', 'Check the legs!'), cx, cy + R + 14, { size: narrow ? 11 : 13, color: '#7dffa6' });
  }
  /** 右上角：從前面看腳 */
  function drawFront(id, hl) {
    const R = 58, cx = Math.min(232, wx(cw - 64) - R), cy = -250, a = M.animal(id), S = SPEC[id], xr = lvNow().xray;
    const col = xr ? (lvNow().fossil ? '#f1e2c2' : '#dffcff') : S.col;
    ctx.fillStyle = a.legs === 'flipper' ? '#2a6aa0' : xr ? '#0a1b2e' : '#f3e2b8'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
    const gy = cy + 40; ctx.fillStyle = a.legs === 'flipper' ? 'rgba(255,255,255,.12)' : xr ? '#123552' : '#b98d5c'; ctx.fillRect(cx - R, gy, 2 * R, 30);
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const body = (by, rx, ry) => { if (xr) { ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, by, rx, ry, 0, 0, 7); ctx.stroke(); } else { ctx.beginPath(); ctx.ellipse(cx, by, rx, ry, 0, 0, 7); ctx.fill(); } };
    ctx.lineWidth = 7;
    if (a.legs === 'under') { body(cy - 8, 20, 18); for (const dx of [-11, 11]) { ctx.beginPath(); ctx.moveTo(cx + dx, cy + 4); ctx.lineTo(cx + dx, gy); ctx.stroke(); } if (S.type === 'bird') { ctx.lineWidth = 5; for (const dx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + dx * 18, cy - 14); ctx.lineTo(cx + dx * 24, cy + 4); ctx.stroke(); } } }
    else if (a.legs === 'sprawl' || a.legs === 'semi') { const by = a.legs === 'sprawl' ? gy - 12 : gy - 20; body(by, 20, 10); const out = a.legs === 'sprawl' ? 40 : 30; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + k * 16, by); ctx.lineTo(cx + k * out, a.legs === 'sprawl' ? by - 2 : by + 6); ctx.lineTo(cx + k * (out + 4), gy); ctx.stroke(); } }
    else if (a.legs === 'flipper') { body(cy, 20, 14); for (const k of [-1, 1]) { ctx.save(); ctx.translate(cx + k * 18, cy + 4); ctx.rotate(k * (0.35 + 0.15 * Math.sin(time * 3))); if (xr) { ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(k * 20, 0, 22, 6, 0, 0, 7); ctx.stroke(); } else { ctx.beginPath(); ctx.ellipse(k * 20, 0, 22, 6, 0, 0, 7); ctx.fill(); } ctx.restore(); } }
    else if (a.legs === 'wing') { body(cy - 14, 13, 13); ctx.globalAlpha = xr ? 0.5 : 0.75; ctx.fillStyle = xr ? 'rgba(140,240,255,.3)' : darker(S.col2, 0.85); for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + k * 10, cy - 18); ctx.lineTo(cx + k * 56, cy - 30); ctx.lineTo(cx + k * 36, gy); ctx.lineTo(cx + k * 10, cy); ctx.fill(); } ctx.globalAlpha = 1; ctx.lineWidth = 4; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + k * 10, cy - 18); ctx.lineTo(cx + k * 56, cy - 30); ctx.lineTo(cx + k * 36, gy); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx + k * 6, cy - 2); ctx.lineTo(cx + k * 14, gy); ctx.stroke(); } }
    ctx.restore();
    ctx.strokeStyle = hl ? `rgba(125,255,166,${0.6 + 0.4 * Math.sin(time * 8)})` : '#94dfe1'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    label(T('從前面看', 'Front view'), cx, cy - R - 12, { size: narrow ? 10.5 : 12.5, color: '#e6f6ff' });
    if (hl) label(a.legs === 'under' ? T('腳在正下方 → 恐龍', 'Legs under → dinosaur') : T('不是恐龍的腳', 'Not dinosaur legs'), cx, cy + R + 14, { size: narrow ? 11 : 13, color: '#7dffa6' });
  }
  const scaleFor = (id) => (SPEC[id].type === 'sea' ? 0.95 : 1);
  function drawSort() {
    const lv = lvNow();
    backdrop();
    drawDoors();
    const c = g.cur;
    const mode = lv.fossil ? 'fossil' : lv.xray ? 'xray' : 'skin';
    if (c) {
      let [x, y] = curPos(), sc = scaleFor(c.id), alpha = 1;
      if (c.mode === 'drag') sc *= 0.62;
      if (c.mode === 'fly') { const u = ease(clamp(c.t / 0.42, 0, 1)); x = mix(c.from[0], DOOR_X[c.door], u); y = mix(c.from[1], DOOR_CY + 40, u) - 110 * Math.sin(u * Math.PI); sc *= mix(c.from[1] === GROUND ? 1 : 0.62, 0.3, u); }
      if (c.mode === 'oops') { x = DOOR_X[c.door] + (reduce ? 0 : Math.sin(c.t * 40) * 6); y = DOOR_CY + 40; sc *= 0.3; }
      if (c.mode === 'fix') { const u = ease(clamp(c.t / 0.85, 0, 1)); x = mix(DOOR_X[c.fixFrom], DOOR_X[c.door], u); y = DOOR_CY + 40 - 120 * Math.sin(u * Math.PI); sc *= 0.3; }
      if (c.mode === 'in') { const u = clamp(c.t / 0.4, 0, 1); x = DOOR_X[c.door]; y = DOOR_CY + 40; sc *= 0.3 * (1 - u * 0.6); alpha = 1 - u; }
      if (c.mode === 'gone') alpha = clamp(1 - c.t / 1.2, 0, 1);
      if (lv.fossil && (c.mode === 'walk' || c.mode === 'drag')) { // 岩板
        const r = rig(c.id), s = SPEC[c.id].s * sc, w = (SPEC[c.id].type === 'sea' ? 300 : 340) * s, h = r.top * s + 30;
        ctx.fillStyle = '#9a7650'; ctx.strokeStyle = '#6e5234'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x - w / 2 + (SPEC[c.id].type === 'sauro' ? -10 : 0), y - h - 4, w, h + 4, 12); ctx.fill(); ctx.stroke();
      }
      if (alpha > 0) drawAnimal(c.id, x, y, sc, { mode, walk: c.walk, still: lv.fossil, alpha, glow: (c.mode === 'walk' && (g.demo || g.auto)) ? c.hl * 0.8 : 0 });
      if (c.mode === 'walk' || c.mode === 'drag') {
        if (lv.fossil) { const r = rig(c.id); label(`🏷️ ${L(NAME[c.id])}`, x, y - r.top * SPEC[c.id].s * sc - 20, { size: narrow ? 12 : 14, color: '#fff3d6' }); }
        if (lv.lens) drawLens(c.id, [x, y], g.demo && c.hl > 0.5);
        if (lv.front) drawFront(c.id, g.demo && c.hl > 0.5);
        // 時間條：快走掉的時候變紅
        const left = clamp(1 - (c.x - M.TRACK_FROM) / M.TRACK, 0, 1);
        screen(); const bw = Math.min(cw * 0.42, 220), bx = cw / 2 - bw / 2, by = sy(-301);
        ctx.fillStyle = 'rgba(7,14,28,.6)'; ctx.beginPath(); ctx.roundRect(bx - 3, by - 3, bw + 6, 12, 6); ctx.fill();
        ctx.fillStyle = left > 0.45 ? '#7dffa6' : left > 0.2 ? '#ffc34d' : '#ff6b5a'; ctx.beginPath(); ctx.roundRect(bx, by, bw * left, 6, 3); ctx.fill();
        world();
        if (g.lv === 0 && g.k === 0 && c.mode === 'walk' && !g.demo && c.t > 1) { const u = (time * 0.7) % 1, from = [x + 10, -60], to = [DOOR_X[0], DOOR_CY - 30]; ctx.globalAlpha = Math.sin(u * Math.PI); ctx.font = '40px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', mix(from[0], to[0], ease(u)), mix(from[1], to[1], ease(u))); ctx.globalAlpha = 1; label(T('拖進門！', 'Drag into a door!'), x, -150, { size: narrow ? 13 : 16, color: '#fff3d6' }); }
      }
      if (c.mode === 'oops') label('✗', DOOR_X[c.fixFrom ?? c.door], DOOR_TOP + 60, { size: 54, color: '#ff6b5a' });
    }
    drawParts();
    const inset = g.cur && (g.cur.mode === 'walk' || g.cur.mode === 'drag') && (lv.lens || lv.front);
    if (!(inset && cw < 440)) label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${g.lv + 1} 關：`, `Level ${g.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, 0, -324, { size: narrow ? 12.5 : 15 });
    if (g.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🦴 開始分隊！」', 'Press “🦴 Start sorting!”'), 0, -150, { size: narrow ? 15 : 19, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (g.stage === 'clear' || g.stage === 'fail') label(g.stage === 'clear' ? (g.demo ? T('示範完畢！換你試試看', 'Demo done! Your turn') : `${'★'.repeat(M.stars(g.hearts))}${'☆'.repeat(M.HEARTS - M.stars(g.hearts))}  ${T('過關！', 'Cleared!')}`) : T('💔 心用完了', '💔 Out of hearts'), 0, -150, { size: narrow ? 18 : 24, color: g.stage === 'clear' ? '#ffd34d' : '#ffb3a6' });
  }

  // ---------- 玩法二：大陸漂移 ----------
  const SHAPE = {
    na: [[-74, -78], [-20, -94], [40, -96], [92, -76], [84, -44], [58, -32], [44, -4], [30, 24], [8, 50], [-12, 58], [-22, 40], [-50, 20], [-76, -12], [-98, -40]],
    sa: [[-34, -70], [18, -76], [52, -54], [62, -26], [46, 6], [24, 40], [8, 78], [-6, 96], [-16, 70], [-22, 30], [-40, -10], [-50, -44]],
    eu: [[-110, -46], [-70, -74], [-10, -90], [60, -98], [130, -86], [172, -60], [162, -24], [122, -6], [82, 10], [42, 4], [12, 20], [-20, 8], [-60, 14], [-98, 0]],
    af: [[-58, -60], [0, -72], [46, -58], [64, -28], [56, 0], [42, 30], [24, 64], [6, 78], [-6, 56], [-12, 20], [-32, -4], [-62, -24]],
    in: [[-22, -26], [18, -30], [26, -6], [10, 26], [-2, 36], [-14, 12]],
    an: [[-98, -14], [-40, -32], [20, -34], [82, -22], [106, 0], [72, 22], [0, 30], [-72, 22]],
    au: [[-44, -22], [0, -32], [38, -26], [50, 0], [36, 22], [-6, 28], [-42, 14]],
  };
  const CONT_IDS = ['an', 'au', 'in', 'af', 'sa', 'eu', 'na'];
  const toWorld = (cid, lx, ly) => { const [x, y, a] = M.pose(cid, d.p); return [x + lx * Math.cos(a) - ly * Math.sin(a), y + lx * Math.sin(a) + ly * Math.cos(a)]; };
  function markersNow() {
    const out = [];
    for (const [id, m] of Object.entries(MARK)) if (d.p >= m.from - 1e-9 && d.p <= m.to + 1e-9) for (const [cid, lx, ly] of m.at) { const [x, y] = toWorld(cid, lx, ly); out.push({ id, cid, x, y }); }
    return out;
  }
  const MAR_R = 30;
  function tapMarker(id) {
    ac(); d.info = id;
    if (M.FIND[id] && (id === 'giga' || id === 'trex') && M.canFind(id, d.p)) {
      if (!d.found.includes(id)) { d.found.push(id); driftDone[id] = true; save('kidsci-dinoclan-drift', driftDone); g.fresh = null; unlock(id); ding(); setTimeout(() => ding(), 220); { const mk = markersNow().find((q) => q.id === id); if (mk) confetti(mk.x, mk.y, 30); } floatText(T(`找到${L(NAME[id])}！`, `Found ${L(NAME[id])}!`), 0, -60); if (id === 'trex') roar(1); }
      if (d.found.includes('giga') && d.found.includes('trex') && d.stage === 'map') { d.stage = 'quiz'; d.q = 0; d.picked = null; d.wrong = null; }
    } else pop(700, 0.08);
    renderPanel();
  }
  function setP(p, user = true) {
    const before = d.p; d.p = clamp(p, 0, 1);
    if (user && Math.abs(d.p - before) > 0.0001) d.dragged = true;
    if (!driftDone.split && M.split(d.p)) { driftDone.split = true; save('kidsci-dinoclan-drift', driftDone); }
    if (M.split(d.p) && !M.split(before)) { ding(); floatText(T('南北分家了！', 'North and south split!'), 0, -40); boom(0.3); }
    const tick = Math.floor(d.p * 20); if (tick !== Math.floor(before * 20)) tone('sine', 90 + tick * 6, 70, 0.12, 0.08);
    if (d.info && !markersNow().some((q) => q.id === d.info)) d.info = null;
    updateDrift(true);
  }
  function nudge(dir) { ac(); d.goal = clamp((d.goal ?? d.p) + dir * 0.1, 0, 1); }
  function answer(i) {
    if (d.stage !== 'quiz' || d.picked === QUIZ[d.q].ok) return;
    ac(); d.picked = i;
    if (i === QUIZ[d.q].ok) { ding(); d.wrong = null; } else { d.wrong = i; tone('sine', 300, 180, 0.3, 0.14); }
    renderPanel();
  }
  function nextQuestion() {
    if (d.stage !== 'quiz' || d.picked !== QUIZ[d.q].ok) return;
    d.q++; d.picked = null; d.wrong = null;
    if (d.q >= QUIZ.length) { d.stage = 'done'; driftDone.quiz = true; save('kidsci-dinoclan-drift', driftDone); boom(0.25); ding(); confetti(0, -60, 90); }
    pop(600, 0.08); renderPanel();
  }
  function resetDrift() { Object.assign(d, { p: 0, goal: null, drag: null, stage: 'map', q: 0, picked: null, wrong: null, info: null, found: [] }); parts.length = 0; renderPanel(); }
  function stepDrift(dt) {
    stepParts(dt);
    if (d.goal !== null) { const k = reduce ? 1 : 1 - Math.exp(-dt * 5); const np = d.p + (d.goal - d.p) * k; setP(Math.abs(d.goal - np) < 0.002 ? d.goal : np); if (d.p === d.goal) d.goal = null; }
  }
  function drawDrift() {
    screen();
    const gr = ctx.createLinearGradient(0, 0, 0, ch); gr.addColorStop(0, '#1d6aa0'); gr.addColorStop(1, '#0d3a63');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, cw, ch); world();
    ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 1.5; for (let x = -480; x <= 480; x += 80) { ctx.beginPath(); ctx.moveTo(x, -360); ctx.lineTo(x, 360); ctx.stroke(); } for (let y = -320; y <= 320; y += 80) { ctx.beginPath(); ctx.moveTo(-520, y); ctx.lineTo(520, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 2; for (let k = 0; k < 8; k++) { const y = -260 + k * 72, x0 = ((k * 173 + time * 14) % 900) - 450; ctx.beginPath(); for (let x = x0; x < x0 + 60; x += 6) ctx.lineTo(x, y + 3 * Math.sin(x * 0.2)); ctx.stroke(); }
    const sp = clamp((d.p - 0.25) / 0.3, 0, 1); // 南北的顏色慢慢分開
    const path = (cid) => {
      const pts = SHAPE[cid].map(([lx, ly]) => toWorld(cid, lx, ly)), n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      ctx.beginPath(); const m0 = mid(pts[n - 1], pts[0]); ctx.moveTo(m0[0], m0[1]);
      for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
      ctx.closePath();
    };
    const landCol = (cid) => (M.NORTH.includes(cid) ? `rgb(${Math.round(mix(150, 120, sp))},${Math.round(mix(178, 176, sp))},${Math.round(mix(98, 92, sp))})` : `rgb(${Math.round(mix(150, 190, sp))},${Math.round(mix(178, 168, sp))},${Math.round(mix(98, 96, sp))})`);
    const glue = 46 * clamp(1 - d.p / 0.32, 0, 1); // 盤古大陸：大陸之間的縫填起來，看起來是同一塊
    ctx.lineJoin = 'round';
    for (const cid of CONT_IDS) { path(cid); ctx.strokeStyle = '#e9dcae'; ctx.lineWidth = 10 + glue; ctx.stroke(); }
    if (glue > 0) for (const cid of CONT_IDS) { path(cid); ctx.strokeStyle = landCol(cid); ctx.lineWidth = glue; ctx.stroke(); }
    for (const cid of CONT_IDS) { path(cid); ctx.fillStyle = landCol(cid); ctx.fill(); }
    // 地名
    const ma = M.timeAt(d.p);
    if (d.p >= 0.3) { const a = clamp((d.p - 0.3) / 0.1, 0, 1); ctx.globalAlpha = a; if (d.p < 0.7) { label(T('勞亞古陸（北）', 'Laurasia (north)'), -30, -196, { size: narrow ? 11 : 14, color: '#e9ffd6' }); label(T('岡瓦納古陸（南）', 'Gondwana (south)'), -40, 210, { size: narrow ? 11 : 14, color: '#fff0c8' }); } label(T('特提斯海', 'Tethys Sea'), 30, -40, { size: narrow ? 11 : 13, color: '#bfe8ff' }); ctx.globalAlpha = 1; }
    else label(T('盤古大陸', 'Pangaea'), -10, -150, { size: narrow ? 15 : 20, color: '#fff' });
    if (d.p >= 0.7) for (const cid of ['na', 'sa', 'af', 'eu']) { const [x, y] = toWorld(cid, cid === 'eu' ? 40 : cid === 'na' ? 40 : 0, cid === 'sa' ? 80 : cid === 'na' ? -66 : 0); label(L(CONT[cid]), x, y, { size: narrow ? 10.5 : 12.5, color: '#ffffff' }); }
    // 恐龍標記
    for (const mk of markersNow()) {
      const findable = (mk.id === 'giga' || mk.id === 'trex') && !d.found.includes(mk.id), on = d.info === mk.id;
      mk.xy = [mk.x, mk.y];
      if (findable) { const k = (time * 1.2) % 1; ctx.strokeStyle = `rgba(255,211,77,${1 - k})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(mk.x, mk.y, MAR_R + k * 18, 0, 7); ctx.stroke(); }
      ctx.fillStyle = on ? '#fff3d6' : 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(mk.x, mk.y, MAR_R, 0, 7); ctx.fill();
      ctx.strokeStyle = d.found.includes(mk.id) ? '#ffd34d' : findable ? '#ff8a3d' : '#2b5a3a'; ctx.lineWidth = 4; ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(mk.x, mk.y, MAR_R - 2, 0, 7); ctx.clip();
      const r = rig(mk.id), sc = 46 / (r.top + 40);
      drawAnimal(mk.id, mk.x + 4, mk.y + 22, Math.min(0.34, sc), { walk: time * 4, still: false });
      ctx.restore();
      if (findable) label('?', mk.x + MAR_R - 4, mk.y - MAR_R + 4, { size: 16, color: '#ffd34d' });
    }
    drawParts();
    // 年代和時間軸
    const per = M.periodOf(ma);
    label(`${L(PERIOD[per])} · ${lang ? `about ${Math.round(ma)} million years ago` : ma >= 100 ? `約 ${(Math.round(ma / 10) / 10).toFixed(1).replace('.0', '')} 億年前` : `約 ${Math.round(ma) * 100} 萬年前`}`, 0, wy(narrow ? 16 : 22), { size: narrow ? 14 : 18, color: '#fff3d6' });
    screen();
    const x0 = 14, x1 = cw - 14, by = ch - 42, span = 230 - 66, X = (m) => mix(x0, x1, (230 - m) / span);
    for (const P of M.PERIODS) { const a = X(Math.min(230, P.from)), b = X(P.to); ctx.fillStyle = { triassic: '#b9655a', jurassic: '#5aa07a', cretaceous: '#6a8ac0' }[P.id]; ctx.fillRect(a, by, b - a, 15); ctx.font = `700 ${narrow ? 10 : 11}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(L(PERIOD[P.id]), (a + b) / 2, by + 8); }
    const mx = X(ma); ctx.fillStyle = '#ffd34d'; ctx.strokeStyle = 'rgba(8,20,36,.85)'; ctx.lineWidth = 2; ctx.fillRect(mx - 2, by - 3, 4, 21); ctx.beginPath(); ctx.moveTo(mx, by - 1); ctx.lineTo(mx - 8, by - 13); ctx.lineTo(mx + 8, by - 13); ctx.closePath(); ctx.stroke(); ctx.fill();
    world();
    // 提示：用手指把大陸拉開
    if (!d.dragged && d.stage === 'map') { const u = (time * 0.8) % 1, a = Math.sin(u * Math.PI); ctx.globalAlpha = a; ctx.font = '38px system-ui'; ctx.textAlign = 'center'; ctx.fillText('👆', -60, -60 - u * 70); ctx.fillText('👆', -40, 70 + u * 70); ctx.globalAlpha = 1; label(T('⇡ 用手指把大陸拉開 ⇣', '⇡ Pull the continents apart ⇣'), -30, 12, { size: narrow ? 14 : 18, color: '#fff3d6' }); }
  }

  // ---------- 版面 ----------
  function sortTalk() {
    const lv = lvNow(), c = g.cur, st = g.stage;
    if (st === 'ready') return L(READY[lv.id]);
    if (st === 'clear') return g.demo ? T('看到了嗎？<b>先看腳、再看恥骨、最後想想是不是鳥</b>。換你試試看！', 'See? <b>Legs first, then the pubis, then ask: is it a bird?</b> Your turn!') : L(CLEAR[lv.id]);
    if (st === 'fail') { const l = g.last || { id: null, code: 'slow' }; return `${L(REASON[l.code])} ${l.id ? L(WHY[l.id]) : ''} ${L(l.code === 'slow' ? FIX.slow : FIX.other)}${g.fresh === 'seeley' ? T(' 你拿到一張<b>紀錄卡</b>：連科學家也是一根一根骨頭看才分清楚的！', ' You got a <b>record card</b>: scientists also had to look bone by bone to work it out!') : ''}`; }
    if (g.demo && c && (c.mode === 'walk')) { const a = M.animal(c.id); return T(`隊長看${L(NAME[c.id])}：① 腳${a.legs === 'under' ? '在正下方，是恐龍' : '不在正下方'}${a.group === 'not' ? ' → <b>不是恐龍</b>' : `；② 恥骨${a.pubis === 'fwd' ? '朝前' : '往後'}${a.bird ? '；③ 可是牠是<b>鳥</b>' : ''} → <b>${a.group === 'saur' ? '蜥臀目' : '鳥臀目'}</b>`}！`, `The Captain checks the ${L(NAME[c.id])}: ① legs ${a.legs === 'under' ? 'under the body, a dinosaur' : 'not under the body'}${a.group === 'not' ? ' → <b>not a dinosaur</b>' : `; ② pubis ${a.pubis === 'fwd' ? 'forward' : 'back'}${a.bird ? '; ③ but it is a <b>bird</b>' : ''} → <b>${a.group === 'saur' ? 'Saurischia' : 'Ornithischia'}</b>`}!`); }
    if (g.last) return `${g.last.code === 'ok' ? '✅ ' : `❌ ${L(REASON[g.last.code])} `}${L(WHY[g.last.id])}`;
    return L(TIP[lv.id]);
  }
  function driftTalk() {
    if (d.stage === 'quiz') { const Q = QUIZ[d.q]; if (d.picked === Q.ok) return L(Q.why[Q.ok]); if (d.wrong !== null) return L(Q.why[d.wrong]); return d.q === 0 ? T('兩隻都找到了！來想一想：', 'You found both! Now think about it:') : T('下一題！', 'Next question!'); }
    if (d.stage === 'done') return T('<b>你是大陸漂移偵探！</b>大陸慢慢分開，被海隔開的恐龍各自演化，所以白堊紀的恐龍變得超級多樣。', '<b>You are a continental drift detective!</b> As the continents slowly split, dinosaurs cut off by the sea evolved in their own ways, which is why Cretaceous dinosaurs became so varied.');
    if (d.info) { if (d.info === 'giga' || d.info === 'trex') return d.found.includes(d.info) ? L(REC[d.info].text) : L(REC[d.info].text); return L(MARK[d.info].text); }
    const p = d.p;
    if (!d.dragged && p < 0.02) return T('這是大約 2 億 3 千萬年前的地球：所有大陸都黏在一起，叫做<b>盤古大陸</b>。<b>用手指把北邊和南邊拉開</b>（或按 ⏩），看看會發生什麼事！', 'This is the Earth about 230 million years ago: all the continents are joined in one supercontinent, <b>Pangaea</b>. <b>Pull the north and south apart with your finger</b> (or press ⏩) and see what happens!');
    if (p < M.SPLIT_P) return T('大陸慢慢裂開了……真的大陸一年只移動幾公分，大約跟你的指甲長得一樣快！你的手指一拉，就是好幾百萬年。', 'The land is slowly cracking apart… Real continents move only a few centimetres a year, about as fast as your fingernails grow! Each pull of your finger is millions of years.');
    if (p < 0.66) return T('<b>侏羅紀：南北分家了！</b>北邊是勞亞古陸，南邊是岡瓦納古陸，中間的海把恐龍隔開了。<b>繼續拉！</b>', '<b>Jurassic: north and south have split!</b> Laurasia is in the north and Gondwana in the south, with a sea dividing the dinosaurs. <b>Keep pulling!</b>');
    if (p <= 0.86) return d.found.includes('giga') ? T('南方巨獸龍找到了！<b>再往後拉到白堊紀末</b>，去北美洲找另一隻大明星。', 'Giganotosaurus found! <b>Pull on to the end of the Cretaceous</b> and look in North America for another big star.') : T('<b>大約 9500 萬年前</b>，南美洲和非洲也分開了。<b>點點看南美洲上那隻大肉食恐龍</b>！', '<b>About 95 million years ago</b>, South America and Africa have split too. <b>Tap the big meat-eater in South America</b>!');
    if (p < 0.9) return T('再拉一點點，到白堊紀末！', 'A little more, to the end of the Cretaceous!');
    return d.found.includes('trex') ? (d.found.includes('giga') ? '' : T('暴龍找到了！<b>往回拉到大約 9500 萬年前</b>，去南美洲找南方巨獸龍。', 'T. rex found! <b>Pull back to about 95 million years ago</b> and look for Giganotosaurus in South America.')) : T('<b>白堊紀末</b>，北美洲有一隻超有名的恐龍，<b>點牠</b>！', '<b>End of the Cretaceous</b>: a super-famous dinosaur lives in North America. <b>Tap it</b>!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('恐龍紀錄卡', 'Dino record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${g.fresh === r.id ? ' fresh' : ''}${g.showRec === r.id ? ' on' : ''}" aria-pressed="${g.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${lang ? r.when.replace('~1億', '~100 Ma').replace('~1.5億', '~150 Ma').replace('~9500萬', '~95 Ma').replace('~6800萬', '~68 Ma').replace('~6600萬', '~66 Ma') : r.when}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${g.showRec ? `<p class="fact">${REC[g.showRec].ico} ${records.includes(g.showRec) ? `<b>${L(REC[g.showRec].name)}</b>：${L(REC[g.showRec].text)}` : T(`還沒拿到。${L(REC[g.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[g.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function checksHtml() {
    const lv = lvNow(), on = [lv.front, true, g.lv >= 2];
    const items = [['①', T('腳在身體正下方？', 'Legs under the body?')], ['②', T('恥骨朝前？往後？', 'Pubis forward or back?')], ['③', T('牠是鳥嗎？', 'Is it a bird?')]];
    return `<ol class="checks" aria-label="${T('判斷的順序', 'How to decide')}">${items.map((it, i) => `<li class="${on[i] ? 'on' : 'off'}"><b>${it[0]}</b>${it[1]}</li>`).join('')}</ol>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'sort') {
      const lv = lvNow(), top = unlockedLevel(), st = g.stage, c = g.cur, canPick = st === 'play' && c && (c.mode === 'walk' || c.mode === 'drag') && !g.demo;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦴 ${T('開始分隊！', 'Start sorting!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="hud" id="hud"></div>
          <div class="doors" role="group" aria-label="${T('三道家族門', 'Three family doors')}">${DOOR_TEXT.map((dt, i) => `<button type="button" class="d-${M.DOORS[i]}" id="door${i}" data-door="${i}" ${!canPick || !doorOpen(i) ? 'disabled' : ''}><span class="big">${doorOpen(i) ? dt.ico : '🔒'}</span>${L(dt.short)}<small>${L(dt.hint)}</small></button>`).join('')}</div>
          <p class="keys">${T('鍵盤：1、2、3 或 ← ↓ → 選門', 'Keyboard: 1, 2, 3 or ← ↓ → to pick a door')}</p>` : ''}
        ${st === 'clear' ? `<div class="result"><div class="head"><span class="big">${g.demo ? '👀' : '🏆'}</span><h3>${g.demo ? T('隊長示範完畢', 'Demo done') : `<span class="stars">${'★'.repeat(M.stars(g.hearts))}${'☆'.repeat(M.HEARTS - M.stars(g.hearts))}</span>`}<small>${g.demo ? '' : T(`分數 ${fmt(g.score)}${g.newBest ? '（新紀錄！）' : `，最佳 ${fmt(best[g.lv] || 0)}`}`, `Score ${fmt(g.score)}${g.newBest ? ' (new best!)' : `, best ${fmt(best[g.lv] || 0)}`}`)}</small></h3></div></div>
          ${g.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
      : g.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[g.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[g.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
        : `<button class="cta next" id="next" type="button">${T('下一步：大陸漂移 →', 'Next: continental drift →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${checksHtml()}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" aria-pressed="${g.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].name)}</span><span class="st">${isCleared(i) ? '★'.repeat(cleared[i]) + '☆'.repeat(M.HEARTS - cleared[i]) : ''}</span></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => start());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(g.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('drift'));
      panel.querySelectorAll('[data-door]').forEach((b) => { b.onclick = () => choose(+b.dataset.door); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      sortKey = ''; updateSort();
    } else {
      const st = d.stage, Q = QUIZ[d.q];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="steprow"><button class="ghost" id="earlier" type="button">⏪ ${T('早一點', 'Earlier')}</button><button class="ghost" id="later" type="button">${T('晚一點', 'Later')} ⏩</button></div>
        ${st === 'quiz' ? `<fieldset class="quiz"><legend><i>${d.q + 1}</i>${L(Q.q)}</legend>${Q.a.map((a, i) => `<button type="button" data-ans="${i}" class="${d.picked === i ? (i === Q.ok ? 'right' : 'wrong') : d.wrong !== null && i === d.wrong ? 'wrong' : ''}" ${d.picked === Q.ok ? 'disabled' : ''}>${L(a)}</button>`).join('')}</fieldset>
          ${d.picked === Q.ok ? `<button class="cta next" id="nextq" type="button">${d.q < QUIZ.length - 1 ? T('下一題 →', 'Next question →') : T('完成！ →', 'Finish! →')}</button>` : ''}` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🌍</span><b>${T('大陸漂移偵探', 'Drift detective')}</b><span>${T('三題都答對了！', 'All three right!')}</span></div><button class="ghost" id="driftagain" type="button">⟲ ${T('從盤古大陸再來一次', 'Start again from Pangaea')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${M.split(d.p) || driftDone.split ? 'done' : ''}">${T('把盤古大陸拉開到侏羅紀', 'Pull Pangaea apart to the Jurassic')}</li>
          <li class="${d.found.includes('giga') ? 'done' : ''}">${T('9500 萬年前：在南美洲找到南方巨獸龍', '95 million years ago: find Giganotosaurus in South America')}</li>
          <li class="${d.found.includes('trex') ? 'done' : ''}">${T('白堊紀末：在北美洲找到暴龍', 'End of the Cretaceous: find T. rex in North America')}</li>
          <li class="${st === 'done' ? 'done' : ''}">${T('答對三題「為什麼不一樣」', 'Answer three “why so different” questions')}<em>${st === 'done' ? 3 : st === 'quiz' ? d.q : 0} / 3</em></li>
        </ul>
        ${dexHtml()}`;
      $('#earlier').onclick = () => nudge(-1);
      $('#later').onclick = () => nudge(1);
      panel.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => answer(+b.dataset.ans); });
      $('#nextq')?.addEventListener('click', nextQuestion);
      $('#driftagain')?.addEventListener('click', resetDrift);
      updateDrift(true);
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { g.showRec = g.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let sortKey = '';
  function updateSort() {
    if (tab !== 'sort' || !$('#talk')) return;
    const c = g.cur, talk = sortTalk(), canPick = g.stage === 'play' && c && (c.mode === 'walk' || c.mode === 'drag') && !g.demo;
    const key = `${talk}|${g.hearts}|${g.score}|${g.k}|${canPick}|${g.combo}`;
    if (key === sortKey) return; sortKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const hud = $('#hud');
    if (hud) hud.innerHTML = `<span aria-label="${T(`還有 ${g.hearts} 顆心`, `${g.hearts} hearts left`)}">${'❤️'.repeat(Math.max(0, g.hearts))}${'🤍'.repeat(M.HEARTS - Math.max(0, g.hearts))}</span><span>${T('第', '')} <b>${Math.min(g.order.length, g.k + 1)}</b> / ${g.order.length} ${T('隻', '')}</span><span>⭐ <b>${fmt(g.score)}</b></span>`;
    for (let i = 0; i < 3; i++) { const b = $(`#door${i}`); if (b) b.disabled = !canPick || !doorOpen(i); }
    canvas?.setAttribute('aria-label', c ? T(`${L(NAME[c.id])}正走過來。三道門：蜥臀目、鳥臀目、不是恐龍。`, `A ${L(NAME[c.id])} is walking past. Three doors: Saurischia, Ornithischia, not a dinosaur.`) : T('恐龍家族分隊：三道家族門。', 'Dino family sort: three family doors.'));
  }
  let driftKey = '';
  function updateDrift(force) {
    if (tab !== 'drift' || !$('#talk')) return;
    const talk = driftTalk(), key = `${talk}|${M.split(d.p)}|${d.found.join()}`;
    if (key === driftKey && !force) return;
    if (key !== driftKey) { driftKey = key; if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk; }
    const ma = M.timeAt(d.p);
    canvas?.setAttribute('aria-label', T(`大陸漂移地圖：${L(PERIOD[M.periodOf(ma)])}，大約 ${Math.round(ma)} 百萬年前。`, `Continental drift map: ${L(PERIOD[M.periodOf(ma)])}, about ${Math.round(ma)} million years ago.`));
    const ms = document.querySelectorAll('.missions li'); if (ms[0]) ms[0].classList.toggle('done', M.split(d.p) || !!driftDone.split);
  }
  function setTab(next) {
    if (tab === next) return;
    if (g.stage === 'play') resetLevel();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0; d.drag = null;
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
          <p class="eyebrow">🎧 EP.151–152 · ${T('恐龍時代：地球霸主的興衰', 'The age of dinosaurs')}</p>
          <h1>${T('恐龍<em>家族</em>分隊', 'Sort the <em>dinosaur</em> families')}</h1>
          <p class="sub">${T('祕密藏在骨盆裡！看恥骨和腳，把每一隻動物送進對的家族門；再把盤古大陸拉開，看恐龍怎麼變得不一樣。', 'The secret is in the hips! Read the pubis and the legs to send each animal through the right family door, then pull Pangaea apart and see how dinosaurs became different.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="sort" aria-selected="${tab === 'sort'}"><span class="n">1</span><span class="t">🦴 ${T('恐龍家族分隊', 'Dino family sort')}<small>${T('看骨盆、看腳，送進對的門', 'Read hips and legs, pick the door')}</small></span></button>
          <button type="button" role="tab" data-tab="drift" aria-selected="${tab === 'drift'}"><span class="n">2</span><span class="t">🌍 ${T('大陸漂移', 'Continental drift')}<small>${T('拉開盤古大陸', 'Pull Pangaea apart')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('恐龍家族分隊', 'Dino family sort')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('恐龍的三個祕密', 'Three dinosaur secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🦴</div><h3>${T('看骨盆分家族', 'Families by the hips')}</h3><p>${T('恐龍分成兩大家族：恥骨朝前的蜥臀目（暴龍、腕龍），恥骨往後的鳥臀目（劍龍、三角龍、甲龍）。奇怪的是，鳥是從蜥臀目演化來的！', 'Dinosaurs come in two big families: lizard-hipped saurischians with a forward pubis (T. rex, Brachiosaurus) and bird-hipped ornithischians with a backward pubis (Stegosaurus, Triceratops, Ankylosaurus). Strangely, birds evolved from the lizard-hipped side!')}</p></article>
            <article><div class="ico">🔥</div><h3>${T('「溫血引擎」？', 'A “warm engine”?')}</h3><p>${T('恐龍的腳直直撐在身體下面，比腳往旁邊撐開的爬行動物更會跑、更省力；有些恐龍還住在冬天會黑好幾個月的極地。牠們是溫血還是冷血？有研究說可能介於中間（中溫性），科學家還在討論。', 'Dinosaur legs stood straight under the body, better for running and less tiring than sprawling legs, and some dinosaurs even lived near the poles, where winter stays dark for months. Were they warm- or cold-blooded? One study suggests somewhere in between (mesothermy), and scientists are still debating.')}</p></article>
            <article><div class="ico">🌍</div><h3>${T('大陸漂移', 'Continental drift')}</h3><p>${T('恐龍時代剛開始，大陸都黏在一起（盤古大陸）。後來大陸分開，被海隔開的恐龍各自演化，到了白堊紀，各大陸的恐龍就變得很不一樣。', 'When the age of dinosaurs began, the continents were joined in Pangaea. Later they split apart, the dinosaurs on each side evolved separately, and by the Cretaceous each continent had very different dinosaurs.')}</p></article>
          </div>
          <p class="more">${T('恐龍稱霸地球超過 1 億 6 千萬年。牠們不只是慢吞吞的灰色大蜥蜴：有些有羽毛、有些有保護色。北方盾龍的化石保存得太好了，科學家從裡面的色素推測牠背上紅褐色、肚子比較淡。', 'Dinosaurs ruled the Earth for over 160 million years. They were not just slow grey lizards: some had feathers, some had camouflage. Borealopelta is so well preserved that scientists used pigments in the fossil to suggest it was reddish-brown on top and paler underneath.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》EP.151：蜥臀目和鳥臀目、巴塔哥巨龍、棘龍、甲龍和劍龍；也接著 EP.152「恐龍時代：地球霸主的興衰（中）」：溫血引擎、風神翼龍和滄龍，還有大陸漂移。', "This experiment game goes with Science Good Listen EP.151: lizard-hipped and bird-hipped dinosaurs, Patagotitan, Spinosaurus, Ankylosaurus and Stegosaurus. It also follows EP.152, part 2 of the age of dinosaurs: the “warm engine”, Quetzalcoatlus, Mosasaurus and continental drift.")}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的恐龍化石島聽故事', 'Listen on Dinosaur Fossil Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/152/">🎧 EP.152 ${T('（中）', '(part 2)')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); sortKey = ''; driftKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const ptr = (e) => { const r = canvas.getBoundingClientRect(); return [wx(e.clientX - r.left), wy(e.clientY - r.top)]; };
    const doorAt = (x, y) => { for (let i = 0; i < 3; i++) if (Math.abs(x - DOOR_X[i]) < DOOR_W / 2 + 8 && y > DOOR_TOP - 40 && y < DOOR_BOT + 10) return i; return -1; };
    const hitAnimal = (x, y) => { const c = g.cur; if (!c || c.mode !== 'walk') return false; const r = rig(c.id), s = SPEC[c.id].s * scaleFor(c.id); return Math.abs(x - c.x) < 150 * s + 30 && y < 20 && y > -(r.top * s) - 30; };
    canvas.onpointerdown = (e) => {
      const [x, y] = ptr(e);
      if (tab === 'sort') {
        if (g.stage === 'ready') { start(); return; }
        if (g.stage !== 'play' || g.demo) return;
        if (hitAnimal(x, y)) { ac(); const c = g.cur; c.mode = 'drag'; c.px = x; c.py = y + 40; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } pop(620, 0.06); return; }
        const dIdx = doorAt(x, y); if (dIdx >= 0) choose(dIdx);
      } else {
        const mk = markersNow().find((q) => Math.hypot(q.x - x, q.y - y) < MAR_R + 8);
        if (mk) { tapMarker(mk.id); return; }
        ac(); d.goal = null; d.drag = { y0: y, p0: d.p, north: y < (M.pose('na', d.p)[1] + M.pose('sa', d.p)[1]) / 2 }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      }
    };
    canvas.onpointermove = (e) => {
      const [x, y] = ptr(e);
      if (tab === 'sort') { const c = g.cur; if (c && c.mode === 'drag') { c.px = x; c.py = Math.min(y + 40, DOOR_BOT); g.hover = doorAt(x, y); } }
      else if (d.drag) { const dy = y - d.drag.y0; setP(d.drag.p0 + (d.drag.north ? -dy : dy) / 260); }
    };
    canvas.onpointerup = canvas.onpointercancel = (e) => {
      if (tab === 'sort') { const c = g.cur; if (c && c.mode === 'drag') { const [x, y] = ptr(e); const di = e.type === 'pointerup' ? doorAt(x, y) : -1; g.hover = -1; if (di >= 0 && doorOpen(di)) choose(di); else { c.mode = 'walk'; renderPanel(); } } }
      d.drag = null;
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：1、2、3 或 ← ↓ → 選門；空白鍵或 Enter 開始；大陸漂移用 ← → 調時間
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, input, [role=tab], .switch, [data-lv], [data-rec], [data-ans], .steprow')) return;
    if (tab === 'sort') {
      if (g.stage === 'play' && !g.demo) {
        const map = { 1: 0, 2: 1, 3: 2, ArrowLeft: 0, ArrowDown: 1, ArrowRight: 2 };
        if (e.key in map) { choose(map[e.key]); e.preventDefault(); }
      } else if (g.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { start(); e.preventDefault(); }
    } else if (onBody && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { nudge(e.key === 'ArrowLeft' ? -1 : 1); e.preventDefault(); }
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'sort') { stepSort(dt); drawSort(); } else { stepDrift(dt); drawDrift(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (driftDone.giga) d.found.push('giga');
  if (driftDone.trex) d.found.push('trex');
  if (d.found.length === 2) d.stage = driftDone.quiz ? 'done' : 'quiz';
  g.lv = unlockedLevel(); resetLevel();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__dinoclan = { g, d, M, start, retry, demo, choose, selectLevel, setTab, setP, nudge, tapMarker, answer, nextQuestion, resetDrift, markersNow, play(i) { if (i !== undefined) { g.lv = i; resetLevel(); } g.stage = 'ready'; start(); g.auto = true; }, get records() { return records; }, get cleared() { return cleared; }, get cam() { return cam; } };
})();
