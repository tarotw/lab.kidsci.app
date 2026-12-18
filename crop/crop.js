'use strict';
// 臭臭鳥麝雉求生記——當麝雉寶寶跳水、划水、用翅膀上的爪子爬回巢；長大後吃葉子把嗉囊裝滿發酵，
// 太滿飛不起來、太少沒力氣，最後坐植物筏漂過大西洋（求生記）；再到研究站比牛和麝雉、
// 讓嗉囊和飛行肌搶空間、看演化樹和化石地圖（研究站）。規則和數字來自 crop-model.js。
(() => {
  const C = window.CONFIG, M = window.CropModel;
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

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    snake: { ico: '🐍', name: ['蛇來了！跳水逃走', 'Snake! Dive to escape'], short: ['蛇', 'Snake'] },
    monkey: { ico: '🐒', name: ['卷尾猴和漂流木', 'Capuchin and driftwood'], short: ['猴子', 'Monkey'] },
    hawk: { ico: '🦅', name: ['長大了：老鷹來了', 'Grown up: hawk attack'], short: ['老鷹', 'Hawk'] },
    tayra: { ico: '🦡', name: ['狐鼬和臭臭盾牌', 'The tayra and the stink'], short: ['臭味', 'Stink'] },
    raft: { ico: '🌊', name: ['坐植物筏漂過大西洋', 'Rafting across the Atlantic'], short: ['大西洋', 'Atlantic'] },
  };
  const READY = {
    snake: ['你是<b>麝雉寶寶</b>，還不會飛，可是翅膀上有<b>兩根爪子</b>！蛇爬過來了：按<b>「跳下去」</b>跳進河裡，<b>一下一下</b>划水游到樹根，再<b>爪子、腳、爪子、腳</b>輪流爬回巢。（真的小朋友不要自己跳進河裡喔！）', 'You are a <b>baby hoatzin</b>. You can’t fly yet, but you have <b>two claws on each wing</b>! A snake is coming: press <b>“Jump”</b> to drop into the river, paddle <b>stroke by stroke</b> to the roots, then climb back to the nest <b>claw, foot, claw, foot</b>. (Real children must never jump into rivers!)'],
    monkey: ['卷尾猴來了！可是河上漂著<b>木頭</b>：看巢下面的圈圈，<b>變綠色</b>再跳。水流會把你往回推，要划快一點；樹幹有一段<b>濕濕滑滑</b>，要等爪子抓牢再換腳。', 'A capuchin monkey is coming! But <b>logs</b> are drifting down the river: watch the ring below the nest and jump when it turns <b>green</b>. The current pushes you back, so paddle hard; part of the trunk is <b>wet and slippery</b>, so wait for each claw to grip before moving the next limb.'],
    hawk: ['三個月後你長大了，<b>爪子不見了</b>，改吃樹葉！<b>按住「吃葉子」</b>把嗉囊裝滿，葉子要<b>慢慢發酵</b>才變成能量。老鷹來的時候按<b>「飛走」</b>——可是嗉囊超過<b>飛的線</b>就太重，飛不起來！', 'Three months later you are grown up: <b>the claws are gone</b> and you eat leaves! <b>Hold “Eat”</b> to fill your crop; the leaves <b>ferment slowly</b> into energy. When the hawk comes, press <b>“Fly away”</b>, but if your crop is above the <b>fly line</b> you are too heavy to take off!'],
    tayra: ['樹上爬來<b>狐鼬</b>！發酵會讓你<b>臭得像牛糞</b>，臭味到 🦡 線，狐鼬可能就不想吃你。可是<b>老鷹</b>不管臭不臭，要輕輕的才飛得走。看上面的時間軸：狐鼬前<b>吃多一點</b>，老鷹前<b>吃少一點</b>！', 'A <b>tayra</b> is climbing the tree! Fermentation makes you <b>smell like cow dung</b>; if the stink reaches the 🦡 line the tayra may not want to eat you. But the <b>hawk</b> doesn’t care about smell: you must be light to fly away. Watch the timeline: <b>eat more</b> before the tayra, <b>eat less</b> before the hawk!'],
    raft: ['真實的大旅行！化石告訴我們，麝雉的老祖先住在<b>歐洲和非洲</b>，後來到了<b>南美洲</b>。科學家猜牠們坐在<b>漂流的植物筏</b>上橫渡大西洋！筏上的葉子有限，<b>別一下吃光</b>；暴風雨很耗力氣；最後看到陸地，嗉囊要<b>夠輕</b>才飛得上岸。', 'A real journey! Fossils show that the hoatzin’s ancestors lived in <b>Europe and Africa</b> and later reached <b>South America</b>. Scientists think they crossed the Atlantic on <b>floating rafts of plants</b>! The leaves on the raft are limited, so <b>don’t gobble them all at once</b>; storms burn energy; and when land appears your crop must be <b>light enough</b> to fly ashore.'],
  };
  const FAIL = {
    caught: { ico: '😱', head: ['被抓到了！', 'Caught!'], text: ['<b>太慢了！</b>掠食者爬到巢邊，一把抓住你……（遊戲重來就好）。麝雉寶寶一看到危險，就會<b>跳進巢下面的河裡</b>。', '<b>Too slow!</b> The predator reached the nest and grabbed you… (just play again). Baby hoatzins <b>drop into the river under the nest</b> as soon as danger comes.'] },
    log: { ico: '🪵', head: ['咚！撞到木頭', 'Bonk! A log'], text: ['<b>咚！</b>你跳到漂流木上，頭暈眼花，被猴子撿走了。麝雉的巢蓋在<b>水面上</b>，就是要讓寶寶跳進水裡逃走。', '<b>Bonk!</b> You landed on a drifting log, saw stars and got picked up by the monkey. Hoatzins build their nests <b>over water</b> so the chicks can dive in to escape.'] },
    air: { ico: '🫧', head: ['憋不住氣了！', 'Out of breath!'], text: ['<b>噗哈！</b>你憋不住氣浮上水面，被發現了。麝雉寶寶會<b>潛到水面下</b>游走，要快快划到樹根。', '<b>Gasp!</b> You ran out of breath, popped up and were spotted. Baby hoatzins <b>swim under the surface</b>, so paddle quickly to the roots.'] },
    fall: { ico: '💦', head: ['撲通！滑下去了', 'Splash! You slipped'], text: ['<b>撲通！</b>你手腳亂抓，沒力氣，又滑回河裡了。', '<b>Splash!</b> You grabbed in a muddle, ran out of strength and slid back into the river.'] },
    hungry: { ico: '😵', head: ['沒力氣了！', 'Out of energy!'], text: ['<b>肚子好餓……</b>能量用光了。樹葉要在嗉囊裡<b>慢慢發酵</b>才變成能量，要<b>早一點</b>吃。', '<b>So hungry…</b> You ran out of energy. Leaves have to <b>ferment slowly</b> in the crop before they turn into energy, so eat <b>earlier</b>.'] },
    heavy: { ico: '🎈', head: ['太重了，噗通！', 'Too heavy: splash!'], text: ['<b>噗通！</b>嗉囊塞得太滿，翅膀拍了半天飛不起來，掉進河裡。大大的嗉囊<b>擠掉了飛行肌的空間</b>。', '<b>Splash!</b> Your crop was stuffed so full that you flapped and flapped but could not take off, and fell into the river. The big crop <b>leaves little room for flight muscles</b>.'] },
    weak: { ico: '🪶', head: ['飛不動！', 'Too weak to fly!'], text: ['<b>噗通！</b>能量太少，翅膀拍兩下就掉進河裡。', '<b>Splash!</b> With too little energy you flapped twice and dropped into the river.'] },
    hawk: { ico: '🦅', head: ['老鷹撲過來了！', 'The hawk swooped!'], text: ['<b>老鷹撲過來！</b>你嚇得從樹枝上掉進河裡，羽毛都濕了。老鷹用<b>眼睛</b>找獵物，臭味擋不住牠，要趕快飛到別的樹上。', '<b>The hawk swooped!</b> You tumbled off the branch into the river in fright. Hawks hunt <b>by sight</b>, so the smell won’t stop them: fly to another tree in time.'] },
    tayra: { ico: '🦡', head: ['狐鼬抓到尾巴了！', 'The tayra got your tail!'], text: ['<b>狐鼬咬到你的尾巴！</b>你掙脫了，可是掉進河裡。你<b>不夠臭</b>，又沒有飛走。', '<b>The tayra nipped your tail!</b> You wriggled free but fell into the river. You were <b>not smelly enough</b> and didn’t fly away.'] },
    drift: { ico: '🌊', head: ['漂走了！', 'Drifted away!'], text: ['<b>啊！</b>陸地從旁邊漂過去了，你沒有飛上岸。', '<b>Oh no!</b> The land drifted past and you never flew ashore.'] },
  };
  const REC = {
    snake: { ico: '🪝', name: ['翅膀上的爪子', 'Claws on the wings'], text: ['麝雉寶寶每隻翅膀上有<b>兩根爪子</b>（長在第二、第三根「手指」上）。遇到危險就跳進水裡，再用爪子、腳和嘴巴爬回巢；大約<b>三個月大</b>爪子就不見了。', 'A baby hoatzin has <b>two claws on each wing</b> (on its second and third “fingers”). When danger comes it drops into the water, then climbs back to the nest with claws, feet and beak; the claws are gone by about <b>three months old</b>.'], how: ['過第 1 關', 'Clear level 1'], date: ['爪子', 'Claws'] },
    monkey: { ico: '🏊', name: ['四條腿的寶寶', 'A four-limbed chick'], text: ['2019 年科學家拍攝麝雉寶寶：牠們用<b>翅膀划水</b>（有時兩邊一起，像蛙式），爬樹時翅膀和腳<b>輪流</b>動，像四隻腳的動物走路，爪子把身體<b>固定</b>在樹上。', 'In 2019 scientists filmed hoatzin chicks: they <b>paddle with their wings</b> (sometimes both together, like breaststroke), and when climbing they move wings and feet <b>in turn</b> like a four-legged animal walking, with the claws <b>anchoring</b> them to the branch.'], how: ['過第 2 關', 'Clear level 2'], date: ['2019', '2019'] },
    hawk: { ico: '🎈', name: ['超大嗉囊', 'A giant crop'], text: ['麝雉的<b>嗉囊</b>（喉嚨下面的袋子）特別大，是發酵樹葉的工廠。它擠在胸前，讓胸骨的龍骨變小，<b>飛行肌</b>能附著的地方也少，所以麝雉飛得笨笨的，多半只在樹之間跳、飛一小段。吃飽時牠還會用胸前的<b>厚皮墊</b>坐在樹枝上。', 'The hoatzin’s <b>crop</b> (a pouch at the base of the throat) is huge: it is the factory where leaves ferment. It sits in front of a reduced breastbone keel, leaving little room for <b>flight muscles</b>, so hoatzins fly clumsily, mostly hopping between trees and flying short hops. With a full crop they rest on a <b>leathery pad</b> on the breast.'], how: ['過第 3 關', 'Clear level 3'], date: ['嗉囊', 'Crop'] },
    tayra: { ico: '💨', name: ['臭臭鳥', 'The stinkbird'], text: ['樹葉在嗉囊裡發酵，讓麝雉聞起來<b>像新鮮的牛糞</b>，所以叫「臭臭鳥」。有人說臭味讓掠食者和獵人不想吃牠，可是科學家<b>還沒證實</b>；老鷹和狐鼬還是會抓麝雉的蛋和寶寶。', 'Leaves fermenting in the crop make the hoatzin smell <b>like fresh cow dung</b>, hence “stinkbird”. Some say the smell puts off predators and hunters, but scientists <b>haven’t proven it</b>; hawks and tayras still take hoatzin eggs and chicks.'], how: ['過第 4 關', 'Clear level 4'], date: ['臭味', 'Stink'] },
    raft: { ico: '🌊', name: ['橫渡大西洋', 'Across the Atlantic'], text: ['最老的麝雉化石在<b>法國</b>（大約 3400 萬年前），非洲的納米比亞和肯亞也有；巴西的化石大約 2200–2400 萬年前。科學家認為麝雉是從<b>舊大陸</b>來的，可能坐著漂流的植物筏橫渡大西洋（那時候大西洋比現在窄）。', 'The oldest hoatzin fossils are from <b>France</b> (about 34 million years ago), with more from Namibia and Kenya in Africa; Brazil’s fossil is about 22–24 million years old. Scientists think hoatzins came from the <b>Old World</b>, perhaps crossing the Atlantic on floating rafts of plants (the ocean was narrower then).'], how: ['過第 5 關', 'Clear level 5'], date: ['3400 萬年', '34 Myr'] },
    oops: { ico: '💦', name: ['噗通！', 'Splash!'], text: ['麝雉住在亞馬遜河和奧利諾科河流域，<b>總是在水邊</b>：巢蓋在河上或沼澤上的樹枝，掉下去就是水，不是硬硬的地面。', 'Hoatzins live in the Amazon and Orinoco basins, <b>always by water</b>: their nests are on branches over rivers or swamps, so anything that falls lands in water, not on hard ground.'], how: ['失敗一次（失敗也能拿到）', 'Fail once (you get this even for failing)'], date: ['水邊', 'Waterside'] },
    cow: { ico: '🐄', name: ['披著羽毛的乳牛', 'A cow in feathers'], text: ['麝雉和牛一樣讓<b>微生物在消化道前段發酵</b>樹葉（1989 年科學家發現），是已知<b>唯一</b>這樣做的鳥。可是麝雉<b>不會</b>把食物吐回嘴巴再嚼（反芻），葉子是在嗉囊裡磨碎的。', 'Like a cow, the hoatzin lets <b>microbes ferment leaves at the front of its gut</b> (discovered in 1989); it is the <b>only</b> bird known to do this. But hoatzins do <b>not</b> bring food back up to chew it again (chewing the cud); the leaves are ground up in the crop.'], how: ['研究站：牛和麝雉', 'Lab: cow vs hoatzin'], date: ['1989', '1989'] },
    muscle: { ico: '💪', name: ['搶空間', 'Fighting for space'], text: ['胸前的空間是固定的：<b>發酵囊變大</b>，能吃的葉子變多，可是<b>飛行肌的空間變小</b>。麝雉選了「吃得飽、飛得差」的組合。', 'Space in the chest is fixed: a <b>bigger fermentation pouch</b> gets more out of leaves, but leaves <b>less room for flight muscle</b>. The hoatzin went for “well fed, poor flier”.'], how: ['研究站：嗉囊和飛行肌', 'Lab: crop vs muscle'], date: ['取捨', 'Trade-off'] },
    orphan: { ico: '🌳', name: ['演化樹上的孤兒', 'The orphan of the bird tree'], text: ['麝雉的家族<b>只剩牠一種</b>。2015 年的研究算出，牠的那一支大約在 <b>6400 萬年前</b>就自己分出來了（恐龍滅絕後不久）。2024 年的研究還在吵牠到底跟誰比較近。', 'The hoatzin’s family has <b>only one living species</b>. A 2015 study estimated that its branch split off about <b>64 million years ago</b>, soon after the dinosaurs died out. Studies in 2024 still disagree about who its closest relatives are.'], how: ['研究站：演化樹', 'Lab: the tree'], date: ['6400 萬年', '64 Myr'] },
    fossil: { ico: '🦴', name: ['化石偵探', 'Fossil detective'], text: ['化石地圖：法國約 3400 萬年、巴西約 2300 萬年、納米比亞約 1700 萬年、肯亞約 1500 萬年。麝雉現在只住在南美洲，可是祖先曾經住在<b>歐洲和非洲</b>！', 'The fossil map: France about 34 million years ago, Brazil about 23, Namibia about 17, Kenya about 15. Hoatzins now live only in South America, but their ancestors once lived in <b>Europe and Africa</b>!'], how: ['研究站：化石地圖', 'Lab: fossil map'], date: ['化石', 'Fossils'] },
  };
  const ST_TEXT = {
    cow: { ico: '🐄', name: ['牛和麝雉', 'Cow vs hoatzin'] },
    space: { ico: '💪', name: ['搶空間', 'Space race'] },
    tree: { ico: '🌳', name: ['演化樹', 'Bird tree'] },
    map: { ico: '🦴', name: ['化石地圖', 'Fossil map'] },
  };
  const STATIONS = ['cow', 'space', 'tree', 'map'];
  const COMPARE_TEXT = {
    microbe: { ico: '🦠', q: ['讓微生物在消化道「前段」發酵植物', 'Microbes ferment plants at the FRONT of the gut'], why: ['兩個都是！牛在瘤胃、麝雉在嗉囊，微生物幫忙分解纖維。', 'Both! Cows in the rumen, hoatzins in the crop: microbes break down the fibre.'] },
    cud: { ico: '🔁', q: ['把吃下去的食物吐回嘴巴再嚼（反芻）', 'Brings food back up to chew again (chewing the cud)'], why: ['只有牛！麝雉不會把食物吐回嘴巴，牠在嗉囊裡把葉子磨碎。', 'Only the cow! Hoatzins don’t bring food back up; they grind leaves in the crop.'] },
    crop: { ico: '🎈', q: ['發酵槽是喉嚨下面的「嗉囊」', 'The fermentation tank is the crop below the throat'], why: ['只有麝雉！嗉囊和下面一段食道就是牠的發酵工廠。', 'Only the hoatzin! The crop and the lower oesophagus are its fermentation factory.'] },
    leaves: { ico: '🍃', q: ['主要吃很難消化的葉子或草', 'Mostly eats tough leaves or grass'], why: ['兩個都是！葉子和草有很多纖維，要靠微生物幫忙。', 'Both! Leaves and grass are full of fibre and need microbes’ help.'] },
    four: { ico: '4️⃣', q: ['胃分成四個房間', 'A stomach with four chambers'], why: ['只有牛！牛的胃有瘤胃、網胃、瓣胃、皺胃四個房間。', 'Only the cow! Its stomach has four chambers: rumen, reticulum, omasum and abomasum.'] },
    flies: { ico: '🪽', q: ['會飛（雖然飛得笨笨的）', 'Can fly (if clumsily)'], why: ['只有麝雉！牛當然不會飛啦。麝雉的嗉囊太大，飛得很笨拙。', 'Only the hoatzin! Cows certainly can’t fly. With its huge crop the hoatzin is a clumsy flier.'] },
  };
  const ANS_TEXT = { cow: ['🐄 牛', '🐄 Cow'], bird: ['🐦 麝雉', '🐦 Hoatzin'], both: ['🤝 兩個都是', '🤝 Both'] };
  const FOSSIL_TEXT = {
    france: { name: ['法國', 'France'], who: ['Protoazin', 'Protoazin'] },
    brazil: { name: ['巴西', 'Brazil'], who: ['Hoazinavis', 'Hoazinavis'] },
    namibia: { name: ['納米比亞', 'Namibia'], who: ['Namibiavis', 'Namibiavis'] },
    kenya: { name: ['肯亞', 'Kenya'], who: ['麝雉化石', 'hoatzin fossil'] },
  };
  const CROSS_TEXT = {
    walk: { ico: '🚶', q: ['走路過去', 'Walked there'], why: ['走不過去！非洲和南美洲中間隔著大西洋。', 'Impossible! The Atlantic lies between Africa and South America.'] },
    raft: { ico: '🌿', q: ['坐漂流的植物筏', 'Rode a floating raft of plants'], why: ['科學家覺得最有可能！那時大西洋比現在窄，大雨沖下來的植物筏可以漂很遠。', 'Scientists think this is most likely! The Atlantic was narrower then, and plant rafts washed out by floods can drift a long way.'] },
    flyover: { ico: '✈️', q: ['一口氣飛過大海', 'Flew across the ocean in one go'], why: ['不太可能！麝雉的嗉囊太大，飛一小段就累了。', 'Unlikely! With its huge crop a hoatzin gets tired after a short flight.'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-crop-records', []).filter((k) => REC[k]);
  let best = load('kidsci-crop-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-crop-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', eatHeld: false, eatKey: false, demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, result: null, flash: 0, pend: { jump: false, stroke: false, limb: null, fly: false }, warned: {}, phaseKey: '', limbAnim: 0, flyAnim: 0, scrollX: 0 };
  const rs = { st: 'cow', cmpI: 0, cmpWrong: null, P: 15, test: null, testT: 0, spaceQ: null, ma: 0, back: 0, treeMsg: null, seen: {}, oldPick: null, crossQ: null, raftT: -1 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-crop-records', records);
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
  function hiss(f0, f1, dur, gain, delay = 0) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.Q.value = 0.8;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.4, 0.18, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); setTimeout(() => ding(), 520); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }
  const splashSnd = () => { hiss(2400, 300, 0.5, 0.16); tone('sine', 300, 80, 0.3, 0.1); };
  const strokeSnd = () => { hiss(900, 300, 0.18, 0.07); tone('sine', 220, 330, 0.1, 0.04); };
  const stepSnd = (k) => tone('triangle', 420 + k * 40, 520 + k * 40, 0.09, 0.08);
  const slipSnd = () => { tone('sawtooth', 500, 140, 0.35, 0.06); hiss(1400, 400, 0.3, 0.06); };
  const munch = () => { hiss(1800 + rnd(600), 900, 0.07, 0.05); };
  const flapSnd = () => hiss(380, 160, 0.14, 0.07);
  const burp = () => { tone('sawtooth', 110, 70, 0.35, 0.09); tone('square', 90, 60, 0.3, 0.04, 0.05); };
  const alarm = () => { tone('square', 880, 660, 0.12, 0.06); tone('square', 880, 660, 0.12, 0.06, 0.18); };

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
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function chip(str, x, y, { align = 'left', size = 13, color = '#fff', bg = 'rgba(8,14,24,.72)' } = {}) {
    ctx.font = `800 ${size}px ${FONT}`; const w = ctx.measureText(str).width + 16, h = size + 10;
    const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    ctx.fillStyle = bg; rrect(x0, y, w, h, h / 2); ctx.fill();
    text(str, x0 + w / 2, y + h / 2 + 0.5, { size, color, outline: null });
    return w;
  }
  function floatText(str, px, py, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    if (live.length > 2) live[0].remove();
    const el = document.createElement('span'); el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(px, 110, cw - 110)}px`; el.style.top = `${clamp(py, 96, Math.max(96, ch - 50)) + Math.min(2, live.length) * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  // 粒子（螢幕座標）：彩帶、水花、泡泡、葉子、臭味、雨
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 520) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti' || p.kind === 'drop' || p.kind === 'leaf') { p.vy += (p.kind === 'leaf' ? 120 : 260) * dt; p.vx *= 1 - dt * 1.2; }
      else if (p.kind === 'bubble') { p.vy -= 40 * dt; p.x += Math.sin(time * 8 + p.rot) * 0.4; }
      else if (p.kind === 'stink') { p.r += dt * 6; p.vx *= 1 - dt * 0.5; }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'drop') { ctx.globalAlpha = Math.min(1, a * 1.5); ctx.fillStyle = '#cbe9ff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'bubble') { ctx.globalAlpha = 0.8 * a; ctx.strokeStyle = '#dff4ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'leaf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col || '#5fbf4a'; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.5, 0, 0, 7); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'stink') { ctx.globalAlpha = 0.5 * a; ctx.strokeStyle = p.col || '#a6d96a'; ctx.lineWidth = 3; ctx.beginPath(); for (let k = 0; k <= 8; k++) { const yy = p.y - k * 4, xx = p.x + Math.sin(k * 0.9 + time * 5 + p.rot) * p.r * 0.4; if (k) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); } ctx.stroke(); }
      else if (p.kind === 'rain') { ctx.globalAlpha = 0.55; ctx.strokeStyle = '#b9dcff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 4, p.y + 14); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd56a', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }
  function splash(x, y, n = 26) { for (let i = 0; i < n; i++) { const a = rnd(-Math.PI * 0.95, -Math.PI * 0.05), v = rnd(120, 340); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'drop', rnd(2, 4.5), rnd(0.6, 1.1)); } }
  function mix(a, b, k) { const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], k))).join(',')})`; }

  // ---------- 畫一隻長大的麝雉（側面，面向右；單位：身體高大約 100） ----------
  /** o：crop 嗉囊 0–100、pose 'perch'|'sit'|'fly'|'flop'、flap 拍翅、eat 正在吃、stink 0–1、wet 濕了、dizzy、muscleK 飛行肌（研究站用） */
  function hoatzin(x, y, s, o = {}) {
    const crop = clamp((o.crop ?? 30) / 100, 0, 1), pose = o.pose || 'perch';
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.face || 1), s);
    if (o.rot) ctx.rotate(o.rot);
    const fly = pose === 'fly' || pose === 'flop', sit = pose === 'sit';
    const by = sit ? 14 : 0;
    // 尾巴：長長的，末端淡黃
    ctx.save(); ctx.translate(-28, by + 8); ctx.rotate(fly ? 1.45 : sit ? 1.25 : 1.0);
    ctx.fillStyle = '#3a2418'; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.lineTo(10, 50); ctx.quadraticCurveTo(0, 58, -10, 50); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d9bd78'; ctx.beginPath(); ctx.moveTo(-9.6, 46); ctx.lineTo(9.6, 46); ctx.lineTo(10, 50); ctx.quadraticCurveTo(0, 58, -10, 50); ctx.closePath(); ctx.fill();
    ctx.restore();
    // 腳
    if (!fly && !sit) { ctx.strokeStyle = '#3c2c2a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const dx of [-4, 8]) { ctx.beginPath(); ctx.moveTo(dx, 30); ctx.lineTo(dx + 1, 46); ctx.lineTo(dx + 10, 48); ctx.moveTo(dx + 1, 46); ctx.lineTo(dx - 7, 48); ctx.stroke(); } }
    // 身體（褐色）
    ctx.fillStyle = o.wet ? '#3f2a1c' : '#5a3a24'; ctx.beginPath(); ctx.ellipse(-4, by + 6, 34, 28, fly ? 0 : -0.2, 0, 7); ctx.fill();
    // 背上的白色斑紋
    ctx.strokeStyle = '#efe2c4'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-26 + i * 9, by - 12 + i * 2); ctx.lineTo(-20 + i * 9, by - 4 + i * 2); ctx.stroke(); }
    // 嗉囊（胸前的大袋子，吃越多越鼓）
    const cr = 14 + crop * 16, cx = 18 + crop * 6, cy = by + 2;
    ctx.fillStyle = '#c98a4a'; ctx.beginPath(); ctx.ellipse(cx, cy, cr * 0.9, cr, 0.15, 0, 7); ctx.fill();
    if (o.xray) {   // 看得到裡面的葉子和泡泡
      ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, cr * 0.9, cr, 0.15, 0, 7); ctx.clip();
      ctx.fillStyle = 'rgba(40,70,30,.55)'; ctx.fillRect(cx - cr, cy + cr - crop * 2 * cr, cr * 2, crop * 2 * cr);
      for (let i = 0; i < 4 + crop * 10; i++) { ctx.fillStyle = i % 2 ? '#6fcf4a' : '#9be06a'; ctx.beginPath(); ctx.ellipse(cx - cr * 0.6 + ((i * 37) % (cr * 1.3)), cy + cr - ((i * 23) % Math.max(4, crop * 2 * cr)), 4, 2, i, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(cx, cy, cr * 0.9, cr, 0.15, 0, 7); ctx.stroke();
    // 翅膀：褐色，飛羽是栗紅色
    if (fly) {
      const a = Math.sin(o.flap || 0) * 0.9;
      ctx.save(); ctx.translate(-6, by - 8); ctx.rotate(-0.3 - a);
      ctx.fillStyle = '#5a3a24'; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.quadraticCurveTo(-14, -46, 4, -70); ctx.quadraticCurveTo(18, -36, 18, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#a0402a'; ctx.beginPath(); ctx.moveTo(-8, -40); ctx.quadraticCurveTo(-4, -60, 4, -70); ctx.quadraticCurveTo(12, -50, 10, -36); ctx.closePath(); ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = '#4e321f'; ctx.beginPath(); ctx.ellipse(-12, by + 2, 24, 18, -0.25, 0, 7); ctx.fill();
      ctx.fillStyle = '#a0402a'; ctx.beginPath(); ctx.ellipse(-26, by + 10, 12, 7, -0.3, 0, 7); ctx.fill();
      ctx.strokeStyle = '#efe2c4'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-22, by - 8); ctx.quadraticCurveTo(-6, by - 12, 6, by - 4); ctx.stroke();
    }
    // 脖子和頭
    const hx = 22 + crop * 4, hy = by - 34 - (sit ? -6 : 0);
    ctx.fillStyle = '#6b4428'; ctx.beginPath(); ctx.moveTo(6, by - 14); ctx.quadraticCurveTo(hx - 6, hy + 14, hx - 4, hy + 4); ctx.lineTo(hx + 6, hy + 8); ctx.quadraticCurveTo(hx + 4, by - 6, 20, by - 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6b4428'; ctx.beginPath(); ctx.arc(hx, hy, 11, 0, 7); ctx.fill();
    // 龐克頭（紅褐色的冠羽）
    ctx.strokeStyle = '#c0602e'; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const ang = -2.6 + i * 0.28 + Math.sin(time * 3 + i) * 0.04; ctx.lineWidth = 3.2 - i * 0.2; ctx.beginPath(); ctx.moveTo(hx - 2 + i * 1.2, hy - 8); ctx.lineTo(hx - 2 + i * 1.2 + Math.cos(ang) * 18, hy - 8 + Math.sin(ang) * 18); ctx.stroke(); }
    ctx.fillStyle = '#e8b36a'; for (let i = 0; i < 6; i++) { const ang = -2.6 + i * 0.28; ctx.beginPath(); ctx.arc(hx - 2 + i * 1.2 + Math.cos(ang) * 18, hy - 8 + Math.sin(ang) * 18, 1.6, 0, 7); ctx.fill(); }
    // 藍色的臉、紅眼睛
    ctx.fillStyle = '#3fa6e0'; ctx.beginPath(); ctx.ellipse(hx + 4, hy - 1, 7, 6, 0, 0, 7); ctx.fill();
    if (o.dizzy) { ctx.strokeStyle = '#111'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(hx + 1, hy - 4); ctx.lineTo(hx + 7, hy + 2); ctx.moveTo(hx + 7, hy - 4); ctx.lineTo(hx + 1, hy + 2); ctx.stroke(); }
    else { ctx.fillStyle = '#c4161c'; ctx.beginPath(); ctx.arc(hx + 4, hy - 1, 3.2, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(hx + 4.6, hy - 1, 1.5, 0, 7); ctx.fill(); }
    // 短短的嘴（吃東西時一開一合）
    const bite = o.eat ? Math.max(0, Math.sin(time * 16)) * 0.35 : 0;
    ctx.fillStyle = '#3a3030';
    ctx.save(); ctx.translate(hx + 9, hy + 2); ctx.rotate(-bite * 0.4); ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(9, -3, 11, 1); ctx.lineTo(0, 1); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(hx + 9, hy + 2); ctx.rotate(bite * 0.5); ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(9, 1.5); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.restore();
  }
  /** 麝雉寶寶：黑褐色的毛球，翅膀上兩根金色的爪子。pose：'sit'|'fall'|'swim'|'climb'；limb：剛動的是爪子還是腳 */
  function chick(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (o.rot) ctx.rotate(o.rot);
    const pose = o.pose || 'sit';
    // 毛毛的身體
    ctx.fillStyle = o.wet ? '#2a2018' : '#3b2b20';
    ctx.beginPath(); for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI * 2, r = 16 + (i % 2 ? 2.4 : 0); ctx.lineTo(Math.cos(a) * r * 1.1, Math.sin(a) * r); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6d5440'; ctx.beginPath(); ctx.ellipse(4, 6, 9, 7, 0, 0, 7); ctx.fill();
    // 腳
    const footUp = pose === 'climb' && o.limb === 'foot';
    ctx.strokeStyle = '#5a6670'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    if (pose === 'climb') { ctx.beginPath(); ctx.moveTo(-6, 14); ctx.lineTo(-14, footUp ? 4 : 20); ctx.lineTo(-19, footUp ? 2 : 22); ctx.stroke(); ctx.beginPath(); ctx.moveTo(2, 14); ctx.lineTo(-10, footUp ? 18 : 10); ctx.stroke(); }
    else if (pose === 'swim') { const k = Math.sin(time * 10) * 4; ctx.beginPath(); ctx.moveTo(-8, 12); ctx.lineTo(-20, 14 + k); ctx.moveTo(-2, 14); ctx.lineTo(-16, 18 - k); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(-4, 14); ctx.lineTo(-5, 22); ctx.moveTo(4, 14); ctx.lineTo(5, 22); ctx.stroke(); }
    // 翅膀（小小的，前面有兩根爪子）
    let wa = 0;
    if (pose === 'swim') wa = Math.sin(o.stroke || 0) * 1.1;
    else if (pose === 'climb') wa = o.limb === 'claw' ? -1.3 : -0.4;
    else if (pose === 'fall') wa = -1.2 + Math.sin(time * 30) * 0.4;
    ctx.save(); ctx.translate(-2, -2); ctx.rotate(wa - 0.2);
    ctx.fillStyle = '#4a382a'; ctx.beginPath(); ctx.ellipse(10, 0, 13, 6, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 2.4;
    for (const dy of [-3, 3]) { ctx.beginPath(); ctx.moveTo(21, dy); ctx.quadraticCurveTo(28, dy - 1, 27, dy + 5); ctx.stroke(); }
    ctx.restore();
    // 頭
    ctx.fillStyle = o.wet ? '#2a2018' : '#3b2b20'; ctx.beginPath(); ctx.arc(14, -14, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#5bb6e8'; ctx.beginPath(); ctx.arc(17, -15, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(18, -15, 1.8, 0, 7); ctx.fill();
    if (o.scared) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(18.5, -16, 0.8, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#2b2424'; ctx.beginPath(); ctx.moveTo(22, -14); ctx.lineTo(29, -12); ctx.lineTo(22, -10); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  /** 狐鼬（tayra）：深褐色、長身體、淺色的頭。 */
  function tayra(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.face || 1), s);
    const k = Math.sin(time * 9) * (o.walk ? 3 : 0);
    ctx.fillStyle = '#2b1d14'; ctx.beginPath(); ctx.ellipse(0, 0, 30, 10, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(-28, 0); ctx.rotate(0.5 + Math.sin(time * 4) * 0.15); rrect(-30, -4, 32, 8, 4); ctx.fill(); ctx.restore();
    ctx.lineWidth = 5; ctx.strokeStyle = '#2b1d14'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-18, 6); ctx.lineTo(-20 + k, 16); ctx.moveTo(18, 6); ctx.lineTo(20 - k, 16); ctx.stroke();
    ctx.fillStyle = '#b59a74'; ctx.beginPath(); ctx.ellipse(32, -4, 12, 9, 0.2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(28, -12, 3.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(36, -6, 1.8, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(44, -2, 2.4, 0, 7); ctx.fill();
    if (o.yuck) text('🤢', 40, -30, { size: 20, outline: null });
    ctx.restore();
  }
  /** 蛇：綠色、彎來彎去，頭朝右。 */
  function snake(x0, x1, y, s) {
    ctx.strokeStyle = '#3f8f3a'; ctx.lineWidth = 9 * s; ctx.lineCap = 'round';
    ctx.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24, xx = lerp(x0, x1, u), yy = y - 6 * s + Math.sin(u * 12 - time * 8) * 5 * s; if (i) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); } ctx.stroke();
    ctx.fillStyle = '#3f8f3a'; ctx.beginPath(); ctx.ellipse(x1 + 6 * s, y - 6 * s, 9 * s, 6 * s, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffe14a'; ctx.beginPath(); ctx.arc(x1 + 9 * s, y - 9 * s, 2 * s, 0, 7); ctx.fill();
    if (Math.sin(time * 10) > 0) { ctx.strokeStyle = '#e0303a'; ctx.lineWidth = 1.6 * s; ctx.beginPath(); ctx.moveTo(x1 + 14 * s, y - 5 * s); ctx.lineTo(x1 + 22 * s, y - 5 * s); ctx.lineTo(x1 + 25 * s, y - 8 * s); ctx.moveTo(x1 + 22 * s, y - 5 * s); ctx.lineTo(x1 + 25 * s, y - 2 * s); ctx.stroke(); }
  }

  // ---------- 玩法一：求生記 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  const isChick = () => lvNow().kind === 'chick';
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, eatHeld: false, eatKey: false, demo: false, auto: false, flash: 0, result: null, pend: { jump: false, stroke: false, limb: null, fly: false }, warned: {}, phaseKey: '', limbAnim: 0, flyAnim: 0, scrollX: 0 });
    parts.length = 0;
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
    cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08);
    if (isChick()) { floatText(lvNow().pred === 'snake' ? T('🐍 蛇爬過來了！', '🐍 Here comes a snake!') : T('🐒 卷尾猴來了！', '🐒 A capuchin is coming!'), cw / 2, ch * 0.25, true); alarm(); }
    renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame(); }
  function demo() { if (cg.stage === 'play') return; resetGame(); startGame('demo'); }
  function finish(res) {
    const s = cg.s; cg.endT = 0; cg.eatHeld = false; cg.eatKey = false; cg.result = res;
    $('#eat')?.classList.remove('down');
    if (res === 'done') {
      cg.stage = 'top'; cg.stars = M.stars(s, cg.lv);
      confetti(cw / 2, ch * 0.45); fanfare(); cg.flash = 0.4;
      floatText(cg.lv === M.LEVELS.length - 1 ? T('🌎 到南美洲了！', '🌎 South America!') : isChick() ? T('🏠 回到巢了！', '🏠 Back in the nest!') : T('活過一天了！', 'You survived the day!'), cw / 2, ch * 0.3, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-crop-stars', best); }
        unlock(M.LEVELS[cg.lv].id);
      }
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.45;
      floatText(`${FAIL[res].ico} ${L(FAIL[res].head)}`, cw / 2, ch * 0.3, true);
      if (['heavy', 'weak', 'hawk', 'tayra', 'fall'].includes(res)) setTimeout(() => { splashSnd(); }, res === 'fall' ? 200 : 600);
      if (!cg.demo) unlock('oops');
    }
    renderPanel();
  }
  /** 按鈕和鍵盤：先記下來，下一格再交給規則。 */
  function act() {
    if (cg.stage === 'ready') { startGame(); return; }
    if (cg.stage !== 'play' || cg.demo || cg.auto) return;
    ac();
    if (isChick()) { if (cg.s.phase === 'nest') cg.pend.jump = true; else if (cg.s.phase === 'swim') cg.pend.stroke = true; }
  }
  function limb(k) { if (cg.stage === 'play' && !cg.demo && !cg.auto && isChick() && cg.s.phase === 'climb') { ac(); cg.pend.limb = k; } }
  function fly() { if (cg.stage === 'play' && !cg.demo && !cg.auto && !isChick()) { ac(); cg.pend.fly = true; } }

  // 畫面上的位置（寶寶關）
  let U = 1;
  const geo = () => {
    const TX = cw * (narrow ? 0.2 : 0.22), NX = cw * (narrow ? 0.6 : 0.56), BY = ch * 0.3, WY = ch * 0.62;
    return { TX, NX, BY, WY };
  };
  function chickPos(s) {
    const L0 = lvNow(), g = geo();
    if (s.phase === 'nest' || (s.phase === 'home')) return { x: g.NX, y: g.BY - 14 * U, pose: 'sit' };
    if (s.phase === 'fall') { const k = clamp(s.fallT / M.FALL_T, 0, 1); return { x: g.NX + Math.sin(k * 3) * 6, y: lerp(g.BY - 14 * U, g.WY + 30 * U, k * k), pose: 'fall' }; }
    if (s.phase === 'swim') { const k = s.x / L0.swimD; return { x: lerp(g.NX, g.TX + 30 * U, k), y: g.WY + 34 * U + Math.sin(time * 4) * 3, pose: 'swim' }; }
    const k = s.h / L0.climb; return { x: g.TX + 22 * U, y: lerp(g.WY + 10 * U, g.BY + 30 * U, k), pose: 'climb' };
  }
  function stepGame(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt);
    cg.limbAnim = Math.max(0, cg.limbAnim - dt);
    const L0 = lvNow();
    if (!isChick() && tab === 'game' && M.stormAt(L0, cg.s.t)) for (let i = 0; i < 3; i++) puff(rnd(-40, cw), -10, -80, rnd(700, 900), 'rain', 1, ch / 700 + 0.1);
    if (cg.stage !== 'play') { if (cg.stage !== 'ready') cg.endT += dt; return; }
    const auto = cg.demo || cg.auto;
    const userInp = isChick() ? { jump: cg.pend.jump, stroke: cg.pend.stroke, limb: cg.pend.limb } : { eat: cg.eatHeld || cg.eatKey, fly: cg.pend.fly };
    cg.pend = { jump: false, stroke: false, limb: null, fly: false };
    cg.acc += dt;
    let first = true;
    while (cg.acc >= DT && cg.stage === 'play') {
      cg.acc -= DT;
      let inp = auto ? M.autopilot(cg.s, cg.lv) : { ...userInp };
      if (!auto && !first) { inp.jump = false; inp.stroke = false; inp.limb = null; inp.fly = false; }
      first = false;
      const b = cg.s;
      cg.s = M.step(b, inp, DT, cg.lv);
      effects(b, cg.s);
      if (cg.s.res) { finish(cg.s.res); break; }
    }
    if (isChick()) { if (cg.s.phase !== cg.phaseKey) { cg.phaseKey = cg.s.phase; renderPanel(); } }
    else {
      const s = cg.s, n = M.nextEvent(L0, s);
      if (s.fly > 0 && Math.floor(time * 7) !== Math.floor((time - dt) * 7)) flapSnd();
      if (s.eating && Math.random() < dt * 10) { munch(); const bp = adultPos(); puff(bp.x + 34 * U, bp.y - 30 * U, rnd(-40, 40), rnd(-60, -10), 'leaf', 5, 0.8); }
      if (s.A > 35 && Math.random() < dt * (s.A / 25)) { const bp = adultPos(); puff(bp.x + rnd(-20, 30) * U, bp.y - rnd(0, 30) * U, rnd(-10, 10), -40, 'stink', 6, 1.4); }
      if (s.A > 60 && Math.random() < dt * 0.25) { burp(); floatText(T('嗝～💨', 'Burp 💨'), adultPos().x + 40, adultPos().y - 90); }
      if (n && n.k !== 'land' && n.t - s.t <= M.WARN && !cg.warned[n.t]) { cg.warned[n.t] = true; alarm(); buzz(40); floatText(n.k === 'hawk' ? T('🦅 老鷹的影子！快飛！', '🦅 Hawk shadow! Fly!') : T('🦡 狐鼬爬上來了！', '🦡 A tayra is climbing up!'), cw / 2, ch * 0.22, true); }
      if (L0.raft && s.t >= L0.land - 4 && !cg.warned.landSeen) { cg.warned.landSeen = true; floatText(T('🏝️ 看到陸地了！', '🏝️ Land ahoy!'), cw / 2, ch * 0.22, true); ding(); }
      if (L0.raft && s.t >= L0.land && !cg.warned.landGo) { cg.warned.landGo = true; floatText(T('🪽 現在飛上岸！', '🪽 Fly ashore now!'), cw / 2, ch * 0.3, true); alarm(); }
      for (const [a] of L0.storms) if (s.t >= a && !cg.warned['st' + a]) { cg.warned['st' + a] = true; floatText(T('⛈️ 暴風雨！好冷', '⛈️ Storm! So cold'), cw / 2, ch * 0.22); hiss(2000, 800, 1.2, 0.1); cg.flash = 0.25; }
      cg.scrollX += dt * (L0.raft ? 30 : 0);
    }
    updatePlay();
  }
  function effects(b, s) {
    if (!s.ev) return;
    if (isChick()) {
      const p = chickPos(s), g = geo();
      if (s.ev === 'jump') { hiss(600, 1800, 0.3, 0.08); floatText(T('🌊 跳！', '🌊 Jump!'), p.x, p.y - 40); buzz(20); }
      else if (s.ev === 'splash') { splashSnd(); splash(p.x, g.WY); buzz(40); floatText(T('撲通！快划水！', 'Splash! Paddle!'), cw / 2, ch * 0.26); }
      else if (s.ev === 'stroke') { strokeSnd(); for (let i = 0; i < 4; i++) puff(p.x + rnd(-10, 10), p.y, rnd(-20, 20), rnd(-30, -10), 'bubble', rnd(2, 4), 1); cg.limbAnim = 0.3; }
      else if (s.ev === 'wasted') { if (Math.random() < 0.5) floatText(T('划完一下再划！', 'Finish each stroke!'), p.x, p.y - 30); tone('square', 200, 160, 0.06, 0.03); }
      else if (s.ev === 'roots') { ding(); floatText(T('🪝 抓到樹根了！爬！', '🪝 Got the roots! Climb!'), cw / 2, ch * 0.26); }
      else if (s.ev === 'step') { stepSnd(s.h); cg.limbAnim = 0.25; buzz(8); }
      else if (s.ev === 'same') { slipSnd(); shake = 0.2; buzz([30, 20, 30]); floatText(s.last === 'claw' ? T('又是爪子！要換腳', 'Claw again! Use a foot') : T('又是腳！要換爪子', 'Foot again! Use a claw'), p.x + 60, p.y - 20); }
      else if (s.ev === 'rush') { slipSnd(); shake = 0.2; buzz([30, 20, 30]); floatText(T('還沒抓牢！慢一點', 'Not gripping yet! Slow down'), p.x + 60, p.y - 20); }
    } else {
      const p = adultPos();
      if (s.ev === 'fly') { flapSnd(); tone('sine', 300, 600, 0.3, 0.06); }
      else if (s.ev === 'stink') { burp(); ding(); floatText(T('🦡 噁！好臭！走開了', '🦡 Yuck! Too stinky! It left'), cw / 2, ch * 0.26, true); for (let i = 0; i < 12; i++) puff(p.x + rnd(-40, 40), p.y - rnd(0, 40), rnd(-60, 60), rnd(-60, -20), 'stink', 8, 1.6); buzz(40); }
      else if (s.ev === 'dodge') { ding(); floatText(T('撲空了！✨', 'Missed you! ✨'), cw / 2, ch * 0.26, true); }
    }
  }

  // ---------- 畫「求生記」 ----------
  function drawJungle(dark = 0) {
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, mix('#7cc6e8', '#2b3a48', dark)); g.addColorStop(1, mix('#d9f0d0', '#3a4a40', dark)); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    for (const [k, col, h] of [[0, mix('#5c9a62', '#22362a', dark), 0.5], [1, mix('#3f7d4a', '#18291e', dark), 0.6]]) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, ch);
      for (let x = 0; x <= cw + 40; x += 30) { const yy = ch * h - (Math.sin(x * 0.03 + k * 2) * 0.5 + 0.5) * 50 * U - Math.sin(x * 0.011 + k) * 20 * U; ctx.lineTo(x, yy); }
      ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();
    }
  }
  function drawRiver(WY, current = 0, dark = 0) {
    const g = ctx.createLinearGradient(0, WY, 0, ch); g.addColorStop(0, mix('#4f8f96', '#2a3a40', dark)); g.addColorStop(0.15, mix('#2f6f7e', '#1a2a30', dark)); g.addColorStop(1, mix('#123848', '#0a161c', dark)); ctx.fillStyle = g; ctx.fillRect(0, WY, cw, ch - WY);
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) { const y = WY + 4 + i * 16, off = (time * (30 + current * 3) + i * 47) % 80; ctx.beginPath(); for (let x = -80 + off; x < cw; x += 80) { ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 15, y - 3, x + 30, y); } ctx.globalAlpha = 0.5 - i * 0.07; ctx.stroke(); }
    ctx.globalAlpha = 1;
    if (current > 0) { for (let i = 0; i < 4; i++) { const x = ((time * current * 4 + i * cw / 4) % (cw + 40)) - 20, y = WY + 50 * U + (i % 2) * 40 * U; text('➜', x, y, { size: 18, color: 'rgba(200,240,255,.55)', outline: null }); } }
  }
  function drawTrunk(TX, BY, WY, slickRange) {
    ctx.fillStyle = '#5a3d22'; ctx.fillRect(TX - 18 * U, 0, 36 * U, ch);
    ctx.strokeStyle = '#3d2814'; ctx.lineWidth = 2; for (let y = 10; y < ch; y += 26) { ctx.beginPath(); ctx.moveTo(TX - 12 * U, y); ctx.lineTo(TX - 4 * U, y + 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(TX + 10 * U, y + 13); ctx.lineTo(TX + 4 * U, y + 22); ctx.stroke(); }
    if (slickRange) { const [y0, y1] = slickRange; ctx.fillStyle = 'rgba(140,200,255,.35)'; ctx.fillRect(TX - 18 * U, y1, 36 * U, y0 - y1); for (let i = 0; i < 6; i++) { const yy = y1 + ((time * 30 + i * 23) % (y0 - y1)); ctx.fillStyle = '#cfe9ff'; ctx.beginPath(); ctx.arc(TX - 10 * U + (i * 7) % (20 * U), yy, 2, 0, 7); ctx.fill(); } text(T('滑滑的', 'slippery'), TX - 26 * U, (y0 + y1) / 2, { size: 12, color: '#cfe9ff', align: 'right' }); }
    // 樹根伸進水裡
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 7 * U; ctx.lineCap = 'round';
    for (const dx of [-30, 0, 30]) { ctx.beginPath(); ctx.moveTo(TX, WY - 10); ctx.quadraticCurveTo(TX + dx * U, WY + 20 * U, TX + dx * 1.6 * U, WY + 60 * U); ctx.stroke(); }
  }
  function drawNest(NX, BY, TX) {
    ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 10 * U; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(TX, BY - 30 * U); ctx.quadraticCurveTo((TX + NX) / 2, BY - 10 * U, NX + 70 * U, BY + 4 * U); ctx.stroke();
    ctx.fillStyle = '#2f7a3a'; for (const [dx, dy] of [[60, -14], [80, -4], [30, -26], [-40, -40], [-10, -30]]) { ctx.beginPath(); ctx.ellipse(NX + dx * U, BY + dy * U, 16 * U, 7 * U, 0.4, 0, 7); ctx.fill(); }
    // 巢：枝條編成的平台
    ctx.fillStyle = '#8a6a3c'; ctx.beginPath(); ctx.ellipse(NX, BY, 34 * U, 9 * U, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5a4020'; ctx.lineWidth = 2; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(NX - 32 * U + i * 8 * U, BY - 6 * U); ctx.lineTo(NX - 26 * U + i * 8 * U, BY + 7 * U); ctx.stroke(); }
  }
  function drawChickLevel() {
    const L0 = lvNow(), s = cg.s, g = geo();
    drawJungle(0);
    drawRiver(g.WY, L0.current, 0);
    // 漂流木＋巢正下方的圈圈（可以跳的地方）
    if (s.phase === 'nest' || (cg.result === 'log')) {
      const under = M.logUnder(L0, s.t);
      ctx.setLineDash([6, 5]); ctx.lineWidth = 3; ctx.strokeStyle = !L0.log ? 'rgba(120,255,160,.8)' : under ? 'rgba(255,90,70,.95)' : 'rgba(120,255,160,.95)';
      ctx.beginPath(); ctx.ellipse(g.NX, g.WY + 4, 30 * U, 8 * U, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      if (cg.stage === 'play') text(!L0.log || !under ? T('👇 跳這裡', '👇 Jump here') : T('✋ 有木頭！', '✋ Log!'), g.NX, g.WY + 24 * U, { size: narrow ? 13 : 15, color: !L0.log || !under ? '#b6ffc8' : '#ffb4a8' });
    }
    if (L0.log) {
      const x = lerp(-60, cw + 60, M.logPos(L0, s.t));
      const W2 = L0.log.w * (cw + 120) / 2;
      ctx.fillStyle = '#7a5530'; rrect(x - W2, g.WY - 8 * U, W2 * 2, 16 * U, 8 * U); ctx.fill();
      ctx.fillStyle = '#c69a62'; ctx.beginPath(); ctx.ellipse(x + W2 - 4, g.WY, 5 * U, 8 * U, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#5a3d20'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - W2 + 10, g.WY - 2); ctx.lineTo(x + W2 - 16, g.WY - 3); ctx.stroke();
    }
    const slick = L0.slick ? [lerp(g.WY + 10 * U, g.BY + 30 * U, L0.slick[0] / L0.climb), lerp(g.WY + 10 * U, g.BY + 30 * U, L0.slick[1] / L0.climb)] : null;
    drawTrunk(g.TX, g.BY, g.WY, slick);
    drawNest(g.NX, g.BY, g.TX);
    // 爬樹的階梯點：每一步一個小點
    if (s.phase === 'climb') for (let i = 1; i <= L0.climb; i++) { const y = lerp(g.WY + 10 * U, g.BY + 30 * U, i / L0.climb); ctx.fillStyle = i <= s.h ? '#ffd56a' : 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(g.TX + 46 * U, y, 3.5, 0, 7); ctx.fill(); }
    // 掠食者
    const p = clamp(s.p, 0, 1), leaving = s.phase !== 'nest';
    if (L0.pred === 'snake') {
      const head = leaving ? lerp(g.NX - 40 * U, g.TX, clamp(s.t * 0.15 - 0.2, 0, 1)) : lerp(g.TX + 10 * U, g.NX - 30 * U, p);
      const tail = Math.max(g.TX - 10, head - 120 * U);
      const branchY = (x) => lerp(g.BY - 30 * U, g.BY, clamp((x - g.TX) / (g.NX - g.TX), 0, 1));
      if (!(cg.result === 'caught' && cg.endT > 2)) snake(tail, head, branchY(head) - 4 * U, U);
    } else {
      const mx = leaving ? lerp(g.NX + 40 * U, cw + 60, clamp(s.t * 0.12, 0, 1)) : lerp(cw + 40, g.NX + 40 * U, p), my = lerp(-20, g.BY - 50 * U, leaving ? 1 : p);
      ctx.strokeStyle = '#3d6b2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx + 10, 0); ctx.quadraticCurveTo(mx + 20, my / 2, mx + 6, my - 14); ctx.stroke();
      text('🐒', mx, my, { size: 46 * U, outline: null });
    }
    // 爸爸媽媽在上面的樹枝上叫
    if (s.phase === 'nest' && cg.stage === 'play') text(T('嘎！嘎！', 'Kraa! Kraa!'), g.NX + 90 * U, g.BY - 70 * U, { size: 13, color: '#fff3d6' });
    // 麝雉寶寶
    const cp = chickPos(s);
    let rot = 0, y = cp.y;
    if (cg.stage === 'fail' && cg.result === 'fall') { y = lerp(cp.y, g.WY + 30 * U, clamp(cg.endT * 1.6, 0, 1)); rot = cg.endT * 6; if (cg.endT > 0.6 && !cg.didSplash) { cg.didSplash = true; splash(cp.x, g.WY); } }
    if (cg.stage === 'fail' && cg.result === 'air') y = lerp(cp.y, g.WY - 4, clamp(cg.endT * 2, 0, 1));
    if (cg.stage === 'fail' && cg.result === 'log') { y = lerp(g.BY - 14 * U, g.WY - 16 * U, clamp(cg.endT * 2.5, 0, 1)); rot = clamp(cg.endT * 2.5, 0, 1) * 1.4; }
    if (cg.stage === 'fail' && cg.result === 'caught') y = cp.y - Math.min(40, cg.endT * 60) * U;
    chick(cp.x, y, U * (narrow ? 1.15 : 1.35), { pose: cp.pose, limb: s.last, stroke: s.cd > 0 ? (1 - s.cd / M.STROKE_CD) * Math.PI * 2 : 0, wet: s.phase !== 'nest' && s.phase !== 'fall', scared: s.phase === 'nest', rot });
    if (cg.stage === 'fail' && (cg.result === 'log' || cg.result === 'caught')) for (let i = 0; i < 3; i++) text('💫', cp.x + Math.cos(time * 4 + i * 2.1) * 24 * U, y - 34 * U + Math.sin(time * 4 + i * 2.1) * 6 * U, { size: 14 * U, outline: null });
    if (s.phase === 'swim' && Math.random() < 0.1) puff(cp.x + rnd(-6, 6), cp.y - 10, 0, -20, 'bubble', rnd(1.5, 3), 0.8);
    if (cg.stage === 'top' && isChick()) { chick(g.NX - 26 * U, g.BY - 12 * U, U * 1.1, { pose: 'sit' }); }
  }
  function drawChickHud() {
    const s = cg.s, L0 = lvNow(), phases = [['nest', '🌊', T('跳水', 'Dive')], ['swim', '🪽', T('划水', 'Swim')], ['climb', '🪝', T('爬樹', 'Climb')]];
    const cur = s.phase === 'fall' ? 'swim' : s.phase === 'home' ? 'done' : s.phase;
    let x = 10; const idx = phases.findIndex((p) => p[0] === cur);
    phases.forEach(([id, ico, name], i) => {
      const on = id === cur, done = idx > i || cur === 'done';
      x += chip(`${done ? '✅' : ico} ${name}`, x, 10, { size: narrow ? 12 : 14, color: on ? '#2a1406' : '#fff', bg: on ? '#ffd56a' : done ? 'rgba(40,110,60,.85)' : 'rgba(8,14,24,.72)' }) + 4;
    });
    chip(`⏱ ${s.t.toFixed(1)} ${T('秒', 's')}`, cw - 60, 10, { align: 'right', size: narrow ? 12 : 14 });
    // 左邊的量表：危險／氣／體力
    let val, label, col;
    if (s.phase === 'nest') { val = 1 - clamp(s.p, 0, 1); label = T('距離', 'Gap'); col = val < 0.35 ? '#ff6a4d' : '#ffd56a'; }
    else if (s.phase === 'swim' || s.phase === 'fall') { val = s.air / 100; label = T('憋氣', 'Air'); col = val < 0.3 ? '#ff6a4d' : '#8fd0ff'; }
    else { val = s.stamina / 100; label = T('體力', 'Strength'); col = val < 0.3 ? '#ff6a4d' : '#7cf0a4'; }
    const bx = 10, by0 = 52, bh = Math.min(170, ch - by0 - 40), bw = 26;
    ctx.fillStyle = 'rgba(8,14,24,.75)'; rrect(bx - 4, by0 - 4, bw + 8, bh + 30, 10); ctx.fill();
    ctx.fillStyle = '#0b1220'; rrect(bx, by0, bw, bh, 8); ctx.fill();
    ctx.fillStyle = col; rrect(bx + 3, by0 + bh * (1 - clamp(val, 0, 1)) + 3, bw - 6, Math.max(0, bh * clamp(val, 0, 1) - 6), 6); ctx.fill();
    text(label, bx + bw / 2, by0 + bh + 13, { size: 11, color: '#cfe3f1', outline: null });
  }
  function drawChickHint() {
    const s = cg.s, L0 = lvNow(), g = geo();
    if (cg.stage === 'ready') { const a = 0.6 + 0.4 * Math.sin(time * 4); ctx.globalAlpha = a; text(T('👆 點一下：跳進河裡', '👆 Tap: dive into the river'), cw / 2 + 20, ch - (narrow ? 46 : 26), { size: narrow ? 15 : 18, color: '#ffd56a' }); ctx.globalAlpha = 1; return; }
    if (cg.stage !== 'play' || cg.demo || cg.auto) return;
    let msg = null;
    if (s.phase === 'swim') msg = T('👆 一下一下點：划水', '👆 Tap, tap: paddle');
    else if (s.phase === 'climb') {
      const need = M.isSlick(L0, s.h) ? M.GRIP_SLICK : M.GRIP, ready = !s.last || s.grip >= need;
      msg = !ready ? T('⏳ 抓牢中…', '⏳ Gripping…') : s.last === 'claw' ? T('👉 換腳！（右邊）', '👉 Now a foot! (right)') : s.last === 'foot' ? T('👈 換爪子！（左邊）', '👈 Now a claw! (left)') : T('👈 爪子　👉 腳', '👈 Claw　👉 Foot');
      // 抓牢的小圈圈
      if (s.last) { const cp = chickPos(s), k = clamp(s.grip / need, 0, 1); ctx.strokeStyle = k >= 1 ? '#7cf0a4' : '#ffd56a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cp.x + 40 * U, cp.y - 20 * U, 12, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.stroke(); }
    }
    if (msg) text(msg, cw / 2 + 20, ch - (narrow ? 46 : 26), { size: narrow ? 15 : 18, color: '#ffd56a' });
    void g;
  }

  // ---------- 長大的麝雉 ----------
  function adultPos() {
    const L0 = lvNow(), s = cg.s, bx = cw * (narrow ? 0.58 : 0.5), by = L0.raft ? ch * 0.6 : ch * 0.5;
    let x = bx, y = by;
    if (s.fly > 0) { const k = 1 - s.fly / M.FLY_T; if (s.landing) { x = lerp(bx, cw * 0.86, k); y = by - Math.sin(k * Math.PI) * 60 * U - k * 30 * U; } else if (k < 0.5) { x = lerp(bx, cw + 80, k * 2); y = by - Math.sin(k * 2 * Math.PI / 2) * 70 * U; } else { x = lerp(-80, bx, (k - 0.5) * 2); y = by - Math.cos((k - 0.5) * Math.PI) * 70 * U; } }
    return { x, y, bx, by };
  }
  function drawAdultLevel() {
    const L0 = lvNow(), s = cg.s, storm = M.stormAt(L0, s.t);
    const p = adultPos();
    if (L0.raft) {
      const dark = storm ? 0.7 : 0;
      const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, mix('#8fd0ff', '#2a3442', dark)); g.addColorStop(0.55, mix('#cfeefc', '#4a5868', dark)); g.addColorStop(0.56, mix('#2f7fb8', '#1a2c40', dark)); g.addColorStop(1, mix('#12456e', '#0a1624', dark)); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
      // 陸地：最後幾秒從右邊漂過來
      const landK = clamp((s.t - (L0.land - 5)) / 5, 0, 1.4);
      if (landK > 0) { const lx = lerp(cw + 40, cw * 0.72, Math.min(1, landK)) - Math.max(0, landK - 1) * cw * 0.6; ctx.fillStyle = '#e8d29a'; ctx.beginPath(); ctx.ellipse(lx + 140, ch * 0.57, 200, 30, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#2f7a3a'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(lx + 40 + i * 50, ch * 0.5 - (i % 2) * 14, 40, 30, 0, 0, 7); ctx.fill(); } text('🌴', lx + 60, ch * 0.44, { size: 34, outline: null }); text(T('南美洲', 'South America'), lx + 140, ch * 0.36, { size: 15, color: '#fff3d6' }); }
      // 浪
      ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2;
      for (let i = 0; i < 7; i++) { const y = ch * 0.6 + i * 22, off = (time * (storm ? 90 : 40) + i * 37) % 90; ctx.beginPath(); for (let x = -90 + off; x < cw; x += 90) { ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 22, y - (storm ? 10 : 5), x + 45, y); } ctx.stroke(); }
      // 植物筏：葉子越少越小堆
      const rock = Math.sin(time * (storm ? 3.2 : 1.4)) * (storm ? 0.09 : 0.03);
      ctx.save(); ctx.translate(p.bx, p.by + 46 * U); ctx.rotate(rock);
      ctx.fillStyle = '#6b4a2b'; rrect(-110 * U, -6 * U, 220 * U, 18 * U, 9 * U); ctx.fill();
      ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-100 * U + i * 45 * U, -4 * U); ctx.lineTo(-80 * U + i * 45 * U, 10 * U); ctx.stroke(); }
      const pile = clamp(s.supply / L0.supply, 0, 1);
      ctx.fillStyle = '#3f9a4a'; for (let i = 0; i < Math.ceil(pile * 9); i++) { ctx.beginPath(); ctx.ellipse(40 * U + (i % 3) * 18 * U, -10 * U - Math.floor(i / 3) * 10 * U, 16 * U, 8 * U, 0.3 * i, 0, 7); ctx.fill(); }
      ctx.restore();
      text(`🍃 ${Math.ceil(s.supply)}`, p.bx + 70 * U, p.by + 78 * U, { size: 13, color: '#e8ffd8' });
    } else {
      drawJungle(0);
      drawRiver(ch * 0.74, 0, 0);
      // 樹幹和樹枝
      ctx.fillStyle = '#5a3d22'; ctx.fillRect(cw * 0.05, 0, 30 * U, ch);
      ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 12 * U; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cw * 0.05, p.by + 52 * U); ctx.quadraticCurveTo(cw * 0.4, p.by + 40 * U, p.bx + 120 * U, p.by + 48 * U); ctx.stroke();
      // 一串葉子（吃的地方）
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.bx + 120 * U, p.by - 120 * U); ctx.lineTo(p.bx + 64 * U, p.by - 30 * U); ctx.stroke();
      for (let i = 0; i < 7; i++) { const lx = p.bx + 120 * U - i * 8 * U, ly = p.by - 110 * U + i * 13 * U; ctx.fillStyle = i % 2 ? '#4caf50' : '#66c25a'; ctx.beginPath(); ctx.ellipse(lx + (i % 2 ? 10 : -10) * U, ly, 13 * U, 6 * U, i % 2 ? 0.5 : -0.5, 0, 7); ctx.fill(); }
    }
    // 掠食者
    const n = M.nextEvent(L0, s);
    for (const e of L0.events) {
      const dtn = e.t - s.t;
      if (e.k === 'hawk' && dtn <= M.WARN && dtn > -1.2) {
        const k = 1 - clamp(dtn / M.WARN, 0, 1);
        if (dtn > 0) { const hx = cw * 0.5 + Math.cos(time * 2) * cw * 0.3, hy = 40 + k * 20; ctx.globalAlpha = 0.5 + k * 0.5; text('🦅', hx, hy + 20, { size: 30 + k * 30, outline: null }); ctx.globalAlpha = 1; }
        else { const u = clamp(-dtn / 1.2, 0, 1); text('🦅', lerp(cw * 0.9, p.bx - 40, u), lerp(40, p.by - 30 * U, Math.sin(u * Math.PI)) , { size: 70 * U, outline: null }); }
      }
      if (e.k === 'tayra' && dtn <= M.WARN + 1 && dtn > -2.5) {
        const k = 1 - clamp(dtn / (M.WARN + 1), 0, 1), gone = dtn <= 0;
        const tx = gone ? lerp(p.bx - 80 * U, -80, clamp(-dtn / 2.5, 0, 1)) : lerp(-60, p.bx - 90 * U, k);
        tayra(tx, p.by + 34 * U, U, { face: gone && s.done[e.t] && !cg.result ? -1 : 1, walk: true, yuck: gone && s.done[e.t] && s.deterred && !cg.result });
      }
    }
    // 麝雉
    let pose = s.fly > 0 ? 'fly' : s.C > M.SIT ? 'sit' : 'perch', rot = 0, y = p.y, x = p.x;
    const failDrop = cg.stage === 'fail' && ['heavy', 'weak', 'hawk', 'tayra'].includes(cg.result);
    if (failDrop) { pose = 'flop'; const k = clamp(cg.endT * 1.2, 0, 1); y = lerp(p.by, L0.raft ? ch * 0.7 : ch * 0.8, k * k); x = p.bx + k * 30; rot = k * 1.2; if (k > 0.95 && !cg.didSplash) { cg.didSplash = true; splash(x, L0.raft ? ch * 0.66 : ch * 0.76); } }
    if (cg.stage === 'fail' && cg.result === 'hungry') { pose = 'sit'; rot = clamp(cg.endT, 0, 1) * 0.5; }
    if (cg.stage === 'fail' && cg.result === 'drift') { x = p.bx - cg.endT * 40; }
    if (cg.stage === 'top' && L0.raft) { x = cw * 0.86; y = p.by - 30 * U; }
    hoatzin(x, y, U * (narrow ? 0.95 : 1.15), { crop: s.C, pose, flap: time * (s.C > 40 ? 22 : 16), eat: s.eating, rot, dizzy: cg.stage === 'fail', xray: true, wet: failDrop && cg.endT > 0.9 });
    if (cg.stage === 'fail' && cg.result === 'hungry') text('💤', x + 40, y - 70 * U, { size: 22, outline: null });
    void n;
  }
  /** 左邊三根量表：嗉囊（有「飛」的線）、能量、臭味（有 🦡 線）。 */
  function drawAdultHud() {
    const s = cg.s, L0 = lvNow(), bw = narrow ? 22 : 26, gap = narrow ? 8 : 6, by0 = 74, bh = Math.max(90, ch - by0 - (narrow ? 92 : 44));
    const bars = [
      { v: s.C / 100, col: s.C > M.FLY_MAX ? '#ff8a3d' : '#7bd35a', ico: '🍃', name: T('嗉囊', 'Crop'), line: M.FLY_MAX / 100, lineLab: '🪽' },
      { v: s.E / 100, col: s.E < 25 ? '#ff5a4a' : '#ffd56a', ico: '⚡', name: T('能量', 'Energy'), line: M.FLY_E / 100, lineLab: '' },
      { v: s.A / 100, col: s.A >= M.SMELL_OK ? '#c4e86a' : '#8aa86a', ico: '💨', name: T('臭味', 'Stink'), line: M.SMELL_OK / 100, lineLab: '🦡' },
    ];
    ctx.fillStyle = 'rgba(8,14,24,.72)'; rrect(6, by0 - 26, bars.length * (bw + gap) + 8, bh + 52, 12); ctx.fill();
    bars.forEach((b, i) => {
      const x = 10 + i * (bw + gap);
      text(b.ico, x + bw / 2, by0 - 13, { size: 13, outline: null });
      ctx.fillStyle = '#0b1220'; rrect(x, by0, bw, bh, 7); ctx.fill();
      const h = bh * clamp(b.v, 0, 1);
      ctx.fillStyle = b.col; rrect(x + 3, by0 + bh - h + 1, bw - 6, Math.max(0, h - 4), 5); ctx.fill();
      if (b.line) { const ly = by0 + bh * (1 - b.line); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(x - 2, ly); ctx.lineTo(x + bw + 2, ly); ctx.stroke(); ctx.setLineDash([]); if (b.lineLab) text(b.lineLab, x + bw / 2, ly - 9, { size: 12, outline: 'rgba(8,14,24,.9)' }); }
      text(b.name, x + bw / 2, by0 + bh + 13, { size: narrow ? (lang ? 9 : 10) : 11, color: '#cfe3f1', outline: null });
    });
    // 上面的時間軸
    const x0 = bars.length * (bw + gap) + 22, x1 = cw - 62, y = 12, h = 24, W = x1 - x0;
    if (W < 60) return;
    const dur = L0.dur;
    ctx.fillStyle = 'rgba(8,14,24,.72)'; rrect(x0 - 4, y - 4, W + 8, h + 8, 10); ctx.fill();
    ctx.save(); rrect(x0, y, W, h, 7); ctx.clip();
    ctx.fillStyle = L0.raft ? '#1f5f8a' : '#2f6b3a'; ctx.fillRect(x0, y, W, h);
    for (const [a, b2] of L0.storms) { ctx.fillStyle = '#4a5466'; ctx.fillRect(x0 + a / dur * W, y, (b2 - a) / dur * W, h); }
    if (L0.raft) { ctx.fillStyle = '#c9a85a'; ctx.fillRect(x0 + L0.land / dur * W, y, W, h); }
    for (const e of L0.events) { ctx.fillStyle = e.k === 'hawk' ? '#8a3a2a' : '#6a4a8a'; ctx.fillRect(x0 + (e.t - M.WARN) / dur * W, y, M.WARN / dur * W, h); }
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x0, y, s.t / dur * W, h);
    ctx.restore();
    for (const e of L0.events) text(e.k === 'hawk' ? '🦅' : '🦡', x0 + e.t / dur * W, y + h / 2, { size: 14, outline: null });
    for (const [a, b2] of L0.storms) text('⛈️', x0 + (a + b2) / 2 / dur * W, y + h / 2, { size: 12, outline: null });
    if (L0.raft) text('🏝️', x0 + (L0.land + dur) / 2 / dur * W, y + h / 2, { size: 13, outline: null });
    const mx = x0 + clamp(s.t / dur, 0, 1) * W; ctx.fillStyle = '#fff'; ctx.fillRect(mx - 1.5, y - 2, 3, h + 4); ctx.beginPath(); ctx.moveTo(mx, y + h + 2); ctx.lineTo(mx - 6, y + h + 10); ctx.lineTo(mx + 6, y + h + 10); ctx.closePath(); ctx.fill();
    chip(`⏱ ${Math.floor(s.t)} / ${dur} ${T('秒', 's')}`, x1, y + h + 12, { align: 'right', size: narrow ? 12 : 13 });
  }
  function drawAdultHint() {
    const s = cg.s, L0 = lvNow();
    if (cg.stage === 'ready') { const a = 0.6 + 0.4 * Math.sin(time * 4); ctx.globalAlpha = a; text(T('👆 按住：吃葉子　🪽 按鈕：飛走', '👆 Hold: eat leaves　🪽 button: fly'), cw / 2 + 30, ch - (narrow ? 46 : 26), { size: narrow ? 13 : 17, color: '#ffd56a' }); ctx.globalAlpha = 1; return; }
    if (cg.stage !== 'play' || cg.demo || cg.auto) return;
    const n = M.nextEvent(L0, s); let msg = null, col = '#ffd56a';
    if (s.fly > 0) msg = null;
    else if (n && n.k === 'hawk' && n.t - s.t <= M.WARN) { msg = s.C > M.FLY_MAX ? T('🎈 太重了！先別吃', '🎈 Too heavy! Stop eating') : T('🪽 快按「飛走」！', '🪽 Press “Fly away”!'); col = '#ff9a6a'; }
    else if (n && n.k === 'tayra' && n.t - s.t <= M.WARN + 1) { msg = s.A >= M.SMELL_OK ? T('💨 夠臭了！不用飛', '💨 Stinky enough! Stay put') : s.C <= M.FLY_MAX ? T('💨 不夠臭…快吃或飛走', '💨 Not stinky… eat or fly') : T('💨 臭味快到了！', '💨 Almost stinky enough!'); col = '#c4e86a'; }
    else if (n && n.k === 'land' && s.t >= L0.land) { msg = s.C > M.FLY_MAX ? T('🎈 太重了，等嗉囊變輕', '🎈 Too heavy: wait for the crop to shrink') : T('🪽 飛上岸！', '🪽 Fly ashore!'); col = '#ff9a6a'; }
    else if (s.E < 30) { msg = T('⚡ 能量好低，吃葉子！', '⚡ Low energy: eat!'); col = '#ff9a6a'; }
    else if (n && n.k === 'hawk' && n.t - s.t < 8 && s.C > M.FLY_MAX - 5) msg = T('🦅 老鷹快來了：別吃太多', '🦅 Hawk soon: don’t overeat');
    else if (n && n.k === 'tayra' && n.t - s.t < 9 && s.A < M.SMELL_OK) msg = T('🦡 狐鼬快來了：多吃一點變臭', '🦡 Tayra soon: eat to get stinky');
    if (msg) text(msg, cw / 2 + 30, ch - (narrow ? 46 : 26), { size: narrow ? 14 : 18, color: col });
  }
  function drawGame() {
    screen(); U = clamp(Math.min(cw / 420, ch / 360), 0.7, 1.7);
    const sx = shake > 0 ? rnd(-6, 6) * shake : 0, sy = shake > 0 ? rnd(-6, 6) * shake : 0;
    ctx.save(); ctx.translate(sx, sy);
    if (isChick()) drawChickLevel(); else drawAdultLevel();
    ctx.restore();
    drawParts();
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${cg.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); }
    if (isChick()) { drawChickHud(); drawChickHint(); } else { drawAdultHud(); drawAdultHint(); }
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(8,14,24,.45)'; ctx.fillRect(0, 0, cw, ch);
      text(L(LEVEL_TEXT[lvNow().id].name), cw / 2 + (isChick() ? 0 : 30), ch * 0.36, { size: narrow ? 21 : 30, color: '#fff3d6' });
      text(T('按「出發」或點畫面開始', 'Press Go or tap the screen'), cw / 2 + (isChick() ? 0 : 30), ch * 0.36 + (narrow ? 30 : 38), { size: narrow ? 14 : 16, color: '#cfe3f1' });
    }
  }

  // ---------- 玩法二：研究站（畫面用 1000×640 的座標） ----------
  const VIEW = { w: 1000, h: 640 }; let vs = 1, vx = 0, vy = 0;
  const NV = () => VIEW.w < 900;
  function fitView() { VIEW.w = cw < 560 ? 620 : 1000; vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  function vtext(str, x, y, o = {}) { text(str, x, y, { size: 18, ...o }); }
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; rs.back = 0; rs.test = null; parts.length = 0; pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-crop-lab', labDone); } const card = { cow: 'cow', space: 'muscle', tree: 'orphan', map: 'fossil' }[id]; unlock(card); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  // 牛和麝雉比一比
  function cmpAnswer(a) {
    const it = M.COMPARE[rs.cmpI]; if (!it) return;
    if (a === it.a) { rs.cmpI++; rs.cmpWrong = null; ding(); if (rs.cmpI >= M.COMPARE.length) setTimeout(() => labCard('cow'), 400); }
    else { rs.cmpWrong = a; tone('square', 220, 160, 0.2, 0.05); }
    renderPanel();
  }
  function drawCow() {
    view();
    const W = VIEW.w, n = NV(), g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, '#bfe6a8'); g.addColorStop(1, '#6fae5a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, VIEW.h);
    const it = M.COMPARE[Math.min(rs.cmpI, M.COMPARE.length - 1)], done = rs.cmpI >= M.COMPARE.length;
    const hl = done ? null : it.id;
    // 左邊：牛和四個胃
    const cx = n ? 160 : 250, cy = n ? 400 : 330;
    vtext('🐄', cx, cy, { size: n ? 150 : 190, outline: null });
    const stom = [['瘤胃', 'Rumen', '#c98a4a'], ['網胃', 'Reticulum', '#b07a3a'], ['瓣胃', 'Omasum', '#9a6a30'], ['皺胃', 'Abomasum', '#7a5228']];
    stom.forEach((st, i) => { const x = cx - 105 + i * 70, y = cy + (n ? 120 : 140); ctx.fillStyle = st[2]; ctx.globalAlpha = hl === 'four' || hl === 'microbe' && i === 0 ? 1 : 0.75; ctx.beginPath(); ctx.ellipse(x, y, 32, 24, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; if (hl === 'four' || (hl === 'microbe' && i === 0)) { ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 4; ctx.stroke(); } vtext(lang ? st[1] : st[0], x, y + (n ? 40 : 44), { size: lang ? 13 : 20 }); });
    if (hl === 'cud') { const k = (time * 0.8) % 1; vtext('🌿', cx - 105 + 0, cy + 140 - k * 200, { size: 30, outline: null }); vtext('↺', cx + 120, cy - 40, { size: 60, color: '#ffd56a' }); }
    // 右邊：麝雉和嗉囊
    const hx = n ? 460 : 720, hy = n ? 390 : 330;
    hoatzin(hx, hy, n ? 2.1 : 2.6, { crop: 70, xray: true, pose: hl === 'flies' ? 'fly' : 'perch', flap: time * 14 });
    if (hl === 'crop' || hl === 'microbe') { ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 5; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.arc(hx + (n ? 50 : 62), hy, n ? 66 : 80, 0, 7); ctx.stroke(); ctx.setLineDash([]); vtext(T('嗉囊', 'Crop'), hx + (n ? 50 : 62), hy + (n ? 90 : 110), { size: 22, color: '#ffd56a' }); }
    if (hl === 'microbe') for (let i = 0; i < 6; i++) { vtext('🦠', hx + (n ? 50 : 62) + Math.cos(time * 2 + i) * 40, hy + Math.sin(time * 2.6 + i * 2) * 40, { size: 20, outline: null }); vtext('🦠', cx - 105 + Math.cos(time * 2 + i) * 22, cy + 140 + Math.sin(time * 3 + i) * 14, { size: 16, outline: null }); }
    if (hl === 'leaves') { for (let i = 0; i < 4; i++) { vtext('🍃', cx + 60 + i * 20, cy - 80 + Math.sin(time * 3 + i) * 6, { size: 26, outline: null }); vtext('🍃', hx + 100 + i * 18, hy - 110 + Math.sin(time * 3 + i) * 6, { size: 26, outline: null }); } }
    // 題目卡
    const qy = n ? 70 : 60;
    ctx.fillStyle = 'rgba(255,255,255,.88)'; rrect(W / 2 - (n ? 290 : 380), qy - 40, n ? 580 : 760, n ? 120 : 96, 18); ctx.fill();
    if (!done) { vtext(`${COMPARE_TEXT[it.id].ico} ${L(COMPARE_TEXT[it.id].q)}`, W / 2, qy, { size: n ? (lang ? 21 : 26) : (lang ? 22 : 28), color: '#1d2433', outline: null }); vtext(`${T('誰會這樣？', 'Who does this?')}  ${rs.cmpI + 1} / ${M.COMPARE.length}`, W / 2, qy + (n ? 48 : 38), { size: 18, color: '#4a5568', outline: null }); }
    else vtext(T('🎉 全部分對了！披著羽毛的乳牛', '🎉 All sorted! A cow in feathers'), W / 2, qy + 8, { size: n ? 26 : 30, color: '#1d2433', outline: null });
  }
  // 嗉囊和飛行肌搶空間
  function setP(d) { const P = clamp(rs.P + d, M.SPACE.min, M.SPACE.max); if (P === rs.P) { tone('square', 180, 150, 0.08, 0.04); return; } rs.P = P; rs.test = null; pop(400 + P * 8, 0.08); renderPanel(); }
  function runTest() { if (rs.test === 'run') return; rs.test = 'run'; rs.testT = 0; ac(); tone('sine', 300, 600, 0.3, 0.06); renderPanel(); }
  function stepSpace(dt) {
    if (rs.test !== 'run') return;
    rs.testT += dt;
    if (rs.testT >= 2.4) {
      const ok = M.spaceOk(rs.P), U2 = M.used(rs.P), Mu = M.muscle(rs.P);
      rs.test = ok ? 'ok' : U2 < M.SPACE.needU ? 'hungry' : 'heavy';
      if (ok) { floatText(T('✅ 吃得飽，也飛得上樹！', '✅ Well fed and can reach the branch!'), cw / 2, ch * 0.25, true); ding(); }
      else { sadTrombone(); floatText(rs.test === 'hungry' ? T('😵 能量不夠', '😵 Not enough energy') : T('🪶 飛不上去', '🪶 Can’t fly up'), cw / 2, ch * 0.25, true); }
      void Mu; renderPanel();
    }
  }
  function spaceAnswer(i) { if (rs.spaceQ === 0) return; rs.spaceQ = i; if (i === 0) setTimeout(() => labCard('space'), 400); else tone('square', 220, 160, 0.2, 0.05); renderPanel(); }
  function drawSpace() {
    view();
    const W = VIEW.w, n = NV();
    ctx.fillStyle = '#1b2433'; ctx.fillRect(0, 0, W, VIEW.h);
    // 10×10 的胸腔格子：灰色＝其他構造、橘色＝嗉囊、粉紅＝飛行肌
    const P = rs.P, Mu = M.muscle(P), O = M.SPACE.other, cell = n ? 30 : 34, gx = n ? 30 : 40, gy = n ? 150 : 100;
    vtext(T('胸前的空間：100 格', 'Chest space: 100 cells'), gx + cell * 5, gy - 26, { size: 22, color: '#fff3d6' });
    for (let i = 0; i < 100; i++) {
      const r = Math.floor(i / 10), c = i % 10, x = gx + c * cell, y = gy + r * cell;
      ctx.fillStyle = i < O ? '#6b7686' : i < O + P ? '#f08a2a' : '#ef7aa6';
      ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
    }
    if (!n) { [['#6b7686', T(`其他 ${O}`, `Other ${O}`)], ['#f08a2a', T(`嗉囊 ${P}`, `Crop ${P}`)], ['#ef7aa6', T(`飛行肌 ${Mu}`, `Muscle ${Mu}`)]].forEach(([c, t], i) => { const lx = gx + i * 118, ly = gy + cell * 10 + 22; ctx.fillStyle = c; ctx.fillRect(lx, ly - 10, 20, 20); vtext(t, lx + 28, ly, { size: 18, align: 'left' }); }); }
    else vtext(T(`嗉囊 ${P}　飛行肌 ${Mu}`, `Crop ${P}  Muscle ${Mu}`), gx + cell * 5, gy + cell * 10 + 26, { size: 22, color: '#fff' });
    // 右邊：能量條、肌肉條、試飛
    const U2 = M.used(P), bx = n ? 360 : 450, bw = n ? 230 : 500;
    const bar = (y, v, need, col, label) => { ctx.fillStyle = '#0b1626'; rrect(bx, y, bw, 26, 13); ctx.fill(); ctx.fillStyle = col; rrect(bx, y, bw * clamp(v / 75, 0, 1), 26, 13); ctx.fill(); ctx.strokeStyle = '#ffd56a'; ctx.setLineDash([6, 5]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx + bw * need / 75, y - 8); ctx.lineTo(bx + bw * need / 75, y + 34); ctx.stroke(); ctx.setLineDash([]); vtext(label, bx, y - 18, { size: n ? 18 : 18, align: 'left' }); };
    const run = rs.test === 'run' ? clamp(rs.testT / 2, 0, 1) : rs.test ? 1 : 0;
    bar(n ? 170 : 120, U2 * (rs.test ? run : 1), M.SPACE.needU, U2 >= M.SPACE.needU ? '#7bd35a' : '#ff8a5a', n ? T(`⚡ 能量 ${Math.round(U2)}`, `⚡ Energy ${Math.round(U2)}`) : T(`⚡ 每 100 份葉子變成的能量：${Math.round(U2)}`, `⚡ Energy from 100 leaf units: ${Math.round(U2)}`));
    bar(n ? 250 : 210, Mu, M.SPACE.needM, Mu >= M.SPACE.needM ? '#ef7aa6' : '#ff8a5a', n ? T(`💪 飛行肌 ${Mu}`, `💪 Muscle ${Mu}`) : T(`💪 飛行肌：${Mu} 格`, `💪 Flight muscle: ${Mu} cells`));
    // 試飛：鳥往上飛到樹枝
    const tx = n ? 470 : 720, ty0 = n ? 560 : 560, ty1 = n ? 360 : 340;
    ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx - 80, ty1 + 40); ctx.lineTo(tx + 120, ty1 + 40); ctx.stroke();
    let fy = ty0, pose = 'perch';
    if (rs.test) { const can = M.muscle(P) >= M.SPACE.needM, lift = can ? 1 : clamp((M.muscle(P) - 10) / 40, 0.1, 0.7); const k = rs.test === 'run' ? clamp((rs.testT - 0.6) / 1.4, 0, 1) : 1; fy = lerp(ty0, ty1, Math.sin(Math.min(1, k) * Math.PI / 2) * lift); if (!can && rs.test !== 'run') fy = ty0; pose = rs.test === 'run' ? 'fly' : 'perch'; }
    hoatzin(tx, fy, n ? 1.2 : 1.4, { crop: P * 1.4, xray: true, pose, flap: time * 18, dizzy: rs.test === 'hungry' });
    if (rs.test === 'run' && rs.testT < 1) for (let i = 0; i < 2; i++) vtext('🍃', lerp(tx + 120, tx + 40, (rs.testT * 2 + i * 0.5) % 1), fy - 40, { size: 22, outline: null });
    if (rs.test && rs.test !== 'run') vtext(rs.test === 'ok' ? T('✅ 剛剛好！', '✅ Just right!') : rs.test === 'hungry' ? T('😵 嗉囊太小，能量不夠', '😵 Crop too small: not enough energy') : T('🪶 肌肉太少，飛不上去', '🪶 Too little muscle to fly up'), n ? W / 2 : tx, n ? 588 : 615, { size: n ? 26 : 24, color: rs.test === 'ok' ? '#9ff0b8' : '#ffb4a8' });
  }
  // 演化樹的時光機
  function stepTree(dt) {
    if (!rs.back) return;
    const before = rs.ma;
    rs.ma = clamp(rs.ma + rs.back * dt * 14, 0, M.TREE.max);
    if (Math.floor(rs.ma / 10) !== Math.floor(before / 10)) tone('sine', 300 + rs.ma * 6, 280 + rs.ma * 6, 0.05, 0.04);
    if (before < M.TREE.dino && rs.ma >= M.TREE.dino) { floatText(T('🦖 恐龍時代！', '🦖 Age of dinosaurs!'), cw / 2, ch * 0.25); tone('sawtooth', 120, 60, 0.4, 0.08); }
    rs.treeMsg = null;
  }
  function treeCheck() {
    if (labDone.tree && rs.treeMsg === 'ok') return;
    if (M.treeOk(rs.ma)) { rs.treeMsg = 'ok'; setTimeout(() => labCard('tree'), 300); floatText(T('📍 找到了！', '📍 Found it!'), cw / 2, ch * 0.25, true); }
    else { rs.treeMsg = rs.ma < M.TREE.split ? 'young' : 'old'; tone('square', 220, 160, 0.2, 0.05); }
    renderPanel();
  }
  function drawTree() {
    view();
    const W = VIEW.w, n = NV(), dino = rs.ma >= M.TREE.dino;
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, dino ? '#5a3a2a' : '#203048'); g.addColorStop(1, dino ? '#2a1a10' : '#101a28'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, VIEW.h);
    // 時間軸：右邊是現在，左邊是 1 億年前
    const x0 = n ? 40 : 80, x1 = W - (n ? 150 : 210), X = (ma) => lerp(x1, x0, ma / M.TREE.max);
    const ty = VIEW.h - 60;
    ctx.strokeStyle = '#8aa0b8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, ty); ctx.lineTo(x1, ty); ctx.stroke();
    for (let m = 0; m <= 100; m += n ? 40 : 20) { ctx.beginPath(); ctx.moveTo(X(m), ty - 6); ctx.lineTo(X(m), ty + 6); ctx.stroke(); vtext(m ? T(`${m * 100} 萬年`, `${m} Myr`) : T('現在', 'Now'), X(m), ty + 24, { size: n ? 15 : 15, color: '#cfe3f1', outline: null }); }
    ctx.fillStyle = 'rgba(160,90,40,.25)'; ctx.fillRect(x0, 40, X(M.TREE.dino) - x0, ty - 50); vtext(T('🦖 恐龍', '🦖 Dinosaurs'), (x0 + X(M.TREE.dino)) / 2, 60, { size: 18, color: '#ffcf9a' });
    // 鳥的演化樹（示意）：每一支在哪裡分開
    const rows = [
      { ico: '🐔', name: ['雞、鴨', 'Chickens, ducks'], y: 110, at: 90 },
      { ico: '🕊️', name: ['鴿子', 'Pigeons'], y: 180, at: 70 },
      { ico: '🦩', name: ['紅鶴', 'Flamingos'], y: 250, at: 68 },
      { ico: '🐦', name: ['麝雉', 'Hoatzin'], y: 330, at: M.TREE.split, me: true },
      { ico: '🦉', name: ['貓頭鷹', 'Owls'], y: 410, at: 58 },
      { ico: '🦜', name: ['鸚鵡、麻雀', 'Parrots, sparrows'], y: 480, at: 56 },
    ];
    // 主幹
    ctx.strokeStyle = '#cfd9e3'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X(100), 300); ctx.lineTo(X(90), 300); ctx.stroke();
    const trunkY = (at) => 300 + (90 - at) * 2.2;
    ctx.beginPath(); ctx.moveTo(X(90), 300); ctx.lineTo(X(56), trunkY(56)); ctx.stroke();
    rows.forEach((r) => {
      ctx.strokeStyle = r.me ? '#ffd56a' : '#cfd9e3'; ctx.lineWidth = r.me ? 7 : 4;
      const jy = r.at === 90 ? 300 : trunkY(r.at);
      ctx.beginPath(); ctx.moveTo(X(r.at), jy); ctx.lineTo(X(r.at) + 0.001, r.y); ctx.lineTo(x1, r.y); ctx.stroke();
      vtext(`${r.ico} ${L(r.name)}`, x1 + 10, r.y, { size: n ? (lang ? 15 : 18) : 19, align: 'left', color: r.me ? '#ffd56a' : '#fff' });
    });
    if (rs.treeMsg === 'ok' || labDone.tree) { ctx.fillStyle = '#ffd56a'; ctx.beginPath(); ctx.arc(X(M.TREE.split), trunkY(M.TREE.split), 10, 0, 7); ctx.fill(); vtext(T('約 6400 萬年前', '≈ 64 Myr ago'), X(M.TREE.split), trunkY(M.TREE.split) - 26, { size: 18, color: '#ffd56a' }); }
    // 時光機的游標
    const cx = X(rs.ma);
    ctx.strokeStyle = '#7fd6e0'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(cx, 30); ctx.lineTo(cx, ty); ctx.stroke(); ctx.setLineDash([]);
    vtext(`⏳ ${rs.ma < 0.5 ? T('現在', 'Now') : T(`${Math.round(rs.ma * 100)} 萬年前`, `${Math.round(rs.ma)} million years ago`)}`, clamp(cx, x0 + 90, W - 110), 26, { size: 20, color: '#bff4f7' });
    if (rs.ma >= M.TREE.dino) vtext('🦕', cx - 40, ty - 40 + Math.sin(time * 3) * 4, { size: 40, outline: null });
  }
  // 化石地圖
  const PIN = { france: [470, 170], brazil: [300, 420], namibia: [520, 450], kenya: [600, 360] };
  function pinXY(id) { const ox = NV() ? -170 : 170; return [PIN[id][0] + ox, PIN[id][1]]; }
  function seeFossil(id) {
    if (!FOSSIL_TEXT[id]) return;
    rs.seen[id] = true; pop(600, 0.08); renderPanel();
  }
  function pickOldest(id) {
    if (rs.oldPick === M.oldest()) return;
    if (Object.keys(rs.seen).length < M.FOSSILS.length) { rs.seen[id] = true; }
    rs.oldPick = id;
    if (id === M.oldest()) { ding(); floatText(T('🦴 最老的在歐洲！', '🦴 The oldest is in Europe!'), cw / 2, ch * 0.25, true); }
    else tone('square', 220, 160, 0.2, 0.05);
    renderPanel();
  }
  function crossAnswer(id) {
    if (rs.crossQ === 'raft') return;
    rs.crossQ = id;
    if (id === 'raft') { rs.raftT = 0; setTimeout(() => labCard('map'), 2200); ding(); } else tone('square', 220, 160, 0.2, 0.05);
    renderPanel();
  }
  function drawMap() {
    view();
    const W = VIEW.w, n = NV(), ox = n ? -170 : 170;
    ctx.fillStyle = '#1f5a8a'; ctx.fillRect(0, 0, W, VIEW.h);
    // 大陸（簡單的形狀）
    ctx.fillStyle = '#6fae5a';
    ctx.beginPath(); ctx.moveTo(220 + ox, 300); ctx.quadraticCurveTo(330 + ox, 270, 370 + ox, 340); ctx.quadraticCurveTo(380 + ox, 430, 300 + ox, 560); ctx.quadraticCurveTo(250 + ox, 600, 260 + ox, 470); ctx.quadraticCurveTo(200 + ox, 380, 220 + ox, 300); ctx.fill();   // 南美洲
    ctx.beginPath(); ctx.moveTo(450 + ox, 260); ctx.quadraticCurveTo(560 + ox, 240, 640 + ox, 300); ctx.quadraticCurveTo(650 + ox, 400, 570 + ox, 500); ctx.quadraticCurveTo(530 + ox, 540, 500 + ox, 450); ctx.quadraticCurveTo(470 + ox, 350, 450 + ox, 260); ctx.fill();   // 非洲
    ctx.beginPath(); ctx.moveTo(420 + ox, 130); ctx.quadraticCurveTo(520 + ox, 90, 640 + ox, 140); ctx.quadraticCurveTo(600 + ox, 210, 500 + ox, 220); ctx.quadraticCurveTo(430 + ox, 200, 420 + ox, 130); ctx.fill();   // 歐洲
    vtext(T('南美洲', 'S. America'), 290 + ox, 330, { size: 17, color: '#fff' }); vtext(T('非洲', 'Africa'), 560 + ox, 300, { size: 17, color: '#fff' }); vtext(T('歐洲', 'Europe'), 560 + ox, 130, { size: 17, color: '#fff' });
    vtext(T('大西洋', 'Atlantic'), 400 + ox, 520, { size: 18, color: '#bfe6ff', outline: null });
    // 現在麝雉住的地方：亞馬遜
    ctx.fillStyle = 'rgba(255,213,106,.35)'; ctx.beginPath(); ctx.ellipse(300 + ox, 370, 60, 34, 0, 0, 7); ctx.fill(); vtext(T('🐦 現在', '🐦 Today'), 300 + ox, 365, { size: 14, color: '#2a1406', outline: 'rgba(255,240,200,.8)' });
    // 化石的針
    for (const f of M.FOSSILS) {
      const [x, y] = pinXY(f.id), seen = rs.seen[f.id], pick = rs.oldPick === f.id;
      const bob = Math.sin(time * 3 + x) * 3;
      ctx.fillStyle = pick ? (f.id === M.oldest() ? '#7cf0a4' : '#ff7a62') : seen ? '#ffd56a' : '#fff';
      ctx.beginPath(); ctx.arc(x, y - 20 + bob, 22, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 10, y - 12 + bob); ctx.lineTo(x, y + bob); ctx.lineTo(x + 10, y - 12 + bob); ctx.fill();
      vtext('🦴', x, y - 20 + bob, { size: 22, outline: null });
      vtext(seen ? T(`${f.ma * 100} 萬年`, `${f.ma} Myr`) : '❔', x, y + 22, { size: seen ? (n ? 17 : 18) : 20, color: '#fff' });
      if (seen) vtext(L(FOSSIL_TEXT[f.id].name), x, y + 44, { size: 14, color: '#e0f0ff' });
    }
    // 植物筏橫渡
    if (rs.raftT >= 0) { const k = clamp(rs.raftT / 2, 0, 1), x = lerp(500 + ox, 330 + ox, k), y = lerp(420, 390, k) + Math.sin(time * 4) * 4; ctx.fillStyle = '#6b4a2b'; rrect(x - 26, y, 52, 10, 5); ctx.fill(); vtext('🌿🐦', x, y - 12, { size: 22, outline: null }); }
    const right = W / 2;
    if (!rs.oldPick || rs.oldPick !== M.oldest()) vtext(n ? T('點 🦴 看年代', 'Tap 🦴 for ages') : T('👆 點地圖上的 🦴 看看是多久以前', '👆 Tap each 🦴 to see its age'), right, n ? 610 : 600, { size: n ? 24 : 18, color: '#fff3d6' });
  }
  /** 在研究站的畫面上點：化石針、比一比用按鈕 */
  function labPointer(px, py) {
    const x = (px - vx) / vs, y = (py - vy) / vs;
    if (rs.st === 'map') { for (const f of M.FOSSILS) { const [fx, fy] = pinXY(f.id); if (Math.hypot(x - fx, y - (fy - 20)) < 40) { if (rs.seen[f.id] && Object.keys(rs.seen).length >= M.FOSSILS.length) pickOldest(f.id); else seeFossil(f.id); return; } } }
    if (rs.st === 'tree') { rs.back = 0; }
  }

  // ---------- 版面 ----------
  function gameTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'top') return cg.demo ? (isChick() ? T('看到了嗎？<b>沒有木頭就跳</b>、<b>划完一下再划</b>、<b>爪子和腳輪流</b>，抓牢了再換。換你！', 'See? <b>Jump when no log is below</b>, <b>finish each stroke</b>, and <b>alternate claw and foot</b>, waiting for each grip. Your turn!') : T('看到了嗎？<b>老鷹前少吃</b>（嗉囊在飛的線下面），<b>狐鼬前多吃</b>（臭味到 🦡 線），能量低就早點吃。換你！', 'See? <b>Eat less before the hawk</b> (crop below the fly line), <b>eat more before the tayra</b> (stink up to the 🦡 line), and eat early when energy is low. Your turn!')) : clearTalk(lv.id);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result].text)} ${fixTalk()}${cg.fresh === 'oops' ? T(' 你拿到一張<b>收集卡</b>：噗通！', ' You got a <b>collector card</b>: Splash!') : ''}`;
    if (cg.demo) return isChick() ? T('看隊長示範：<b>沒有木頭就跳</b>，<b>一下一下划</b>，<b>爪子、腳、爪子、腳</b>！', 'Watch the Captain: <b>jump when the way is clear</b>, <b>paddle stroke by stroke</b>, <b>claw, foot, claw, foot</b>!') : T('看隊長示範：看上面的時間軸，<b>老鷹前少吃，狐鼬前多吃</b>。', 'Watch the Captain: read the timeline, <b>eat less before hawks, more before tayras</b>.');
    if (isChick()) {
      if (s.phase === 'nest') return lv.log ? T('<b>看巢下面的圈圈！</b>紅色有木頭，<b>變綠色再跳</b>。', '<b>Watch the ring below the nest!</b> Red means a log: <b>jump when it turns green</b>.') : T('<b>快跳！</b>巢就蓋在河上，下面是水。', '<b>Jump!</b> The nest hangs over the river: there’s water below.');
      if (s.phase === 'fall') return T('<b>撲通！</b>', '<b>Splash!</b>');
      if (s.phase === 'swim') return lv.current ? T('<b>水流把你往回推！</b>一下一下划，像<b>蛙式</b>一樣兩邊翅膀一起划。', '<b>The current pushes you back!</b> Paddle stroke by stroke, both wings together like <b>breaststroke</b>.') : T('<b>用翅膀划水！</b>憋住氣，游到左邊的樹根。', '<b>Paddle with your wings!</b> Hold your breath and swim to the roots on the left.');
      if (M.isSlick(lv, s.h)) return T('<b>濕濕滑滑的樹皮！</b>爪子要抓<b>久一點</b>，看圈圈變綠再換。', '<b>Wet, slippery bark!</b> Each claw needs <b>longer</b> to grip: wait for the ring to turn green.');
      return T('<b>爪子、腳、爪子、腳！</b>翅膀上的爪子勾住樹皮，腳往上撐。同一隻連按兩次會滑下去。', '<b>Claw, foot, claw, foot!</b> The wing claws hook the bark and the feet push up. Using the same limb twice makes you slip.');
    }
    const n = M.nextEvent(lv, s);
    if (s.fly > 0) return T('<b>拍拍拍！</b>麝雉飛得笨笨的，只能飛一小段。', '<b>Flap flap flap!</b> Hoatzins are clumsy fliers and only manage short hops.');
    if (n && n.k === 'hawk' && n.t - s.t <= M.WARN) return s.C > M.FLY_MAX ? T('<b>老鷹來了，可是你太重了！</b>停下來別吃，等嗉囊發酵變輕……', '<b>The hawk is coming but you’re too heavy!</b> Stop eating and wait for the crop to ferment down…') : T('<b>老鷹來了！</b>按「🪽 飛走」到別的樹上！', '<b>Hawk!</b> Press “🪽 Fly away” to another tree!');
    if (n && n.k === 'tayra' && n.t - s.t <= M.WARN + 1) return s.A >= M.SMELL_OK ? T('<b>你好臭！</b>狐鼬聞到牛糞的味道，可能就不想吃了。', '<b>You stink!</b> The tayra smells cow dung and may not want you.') : T('<b>狐鼬爬上來了！</b>不夠臭的話，就飛走吧！', '<b>The tayra is climbing up!</b> If you’re not stinky enough, fly away!');
    if (n && n.k === 'land' && s.t >= lv.land) return T('<b>陸地！</b>嗉囊在飛的線下面，就按「🪽 飛走」上岸！', '<b>Land!</b> With your crop below the fly line, press “🪽 Fly away” to go ashore!');
    if (M.stormAt(lv, s.t)) return T('<b>暴風雨！</b>又濕又冷，能量用得好快，要多吃一點。', '<b>Storm!</b> Wet and cold: energy drains fast, so eat a bit more.');
    if (s.E < 25) return T('<b>能量好低！</b>按住吃葉子，記得葉子要<b>發酵一下</b>才有能量。', '<b>Energy is low!</b> Hold to eat, and remember leaves need to <b>ferment a while</b> before they give energy.');
    if (s.C > M.SIT) return T('<b>吃好飽！</b>你用胸前的<b>厚皮墊</b>坐在樹枝上，讓微生物慢慢發酵。', '<b>So full!</b> You rest on the <b>leathery pad</b> on your breast while the microbes ferment.');
    if (lv.raft) return T('筏上的葉子有限：<b>一點一點吃</b>，別一下子吃光。', 'The raft’s leaves are limited: <b>eat a little at a time</b>, don’t gobble them all.');
    return T('按住吃葉子：嗉囊裡的<b>微生物</b>會把葉子發酵成能量，也會讓你變臭💨。', 'Hold to eat: <b>microbes</b> in your crop ferment the leaves into energy, and make you stinky 💨.');
  }
  function clearTalk(id) {
    return {
      snake: T('<b>回到巢了！</b>麝雉寶寶的翅膀上有<b>爪子</b>，可以勾住樹皮爬回巢。長大以後爪子就不見了。', '<b>Back in the nest!</b> Baby hoatzins have <b>claws on their wings</b> to hook the bark and climb home. The claws disappear as they grow up.'),
      monkey: T('<b>太厲害了！</b>科學家發現麝雉寶寶爬樹時，翅膀和腳<b>輪流</b>動，像四隻腳的動物；游泳時用翅膀划水。', '<b>Amazing!</b> Scientists found that climbing hoatzin chicks move wings and feet <b>in turn</b>, like a four-legged animal, and paddle with their wings when swimming.'),
      hawk: T('<b>活過一天！</b>嗉囊大大的，可以裝很多葉子，可是太滿就<b>擠到飛行肌</b>，飛不起來。這就是麝雉的取捨。', '<b>You survived the day!</b> A big crop holds plenty of leaves, but when it’s stuffed it <b>crowds the flight muscles</b> and you can’t take off. That’s the hoatzin’s trade-off.'),
      tayra: T(`<b>臭臭盾牌成功${cg.s.deterred ? '' : '（下次試試用臭味）'}！</b>發酵讓麝雉聞起來像牛糞。臭味能不能真的嚇走掠食者，科學家<b>還沒證實</b>喔。`, `<b>Stink shield${cg.s.deterred ? ' worked' : ': try the smell next time'}!</b> Fermentation makes hoatzins smell like cow dung. Whether the smell really scares off predators <b>hasn’t been proven</b> yet.`),
      raft: T('<b>你到南美洲了！</b>化石告訴我們：最老的麝雉在歐洲，非洲也有，後來才到南美洲。科學家猜牠們坐<b>植物筏</b>漂過大西洋。', '<b>You reached South America!</b> Fossils show the oldest hoatzins lived in Europe, with more in Africa, and only later in South America. Scientists think they drifted across the Atlantic on <b>plant rafts</b>.'),
    }[id];
  }
  function fixTalk() {
    const r = cg.result;
    return {
      caught: T('改進：一出現就按<b>「跳下去」</b>。', 'Fix: press <b>“Jump”</b> as soon as the predator appears.'),
      log: T('改進：圈圈<b>變綠色</b>（木頭漂走了）再跳。', 'Fix: wait until the ring is <b>green</b> (the log has drifted past).'),
      air: T('改進：<b>划完一下馬上再划</b>，太快按的不算。', 'Fix: <b>start the next stroke as soon as one ends</b>; taps that come too early don’t count.'),
      fall: T('改進：<b>爪子、腳</b>輪流，看圈圈變綠再按。', 'Fix: alternate <b>claw and foot</b>, and wait for the ring to turn green.'),
      hungry: T('改進：<b>早一點吃</b>，讓葉子有時間發酵。', 'Fix: <b>eat earlier</b> so the leaves have time to ferment.'),
      heavy: T('改進：老鷹來之前<b>少吃一點</b>，嗉囊要在 🪽 線下面。', 'Fix: <b>eat less</b> before the hawk: keep the crop below the 🪽 line.'),
      weak: T('改進：能量要在<b>15 以上</b>才飛得動。', 'Fix: you need at least <b>15 energy</b> to fly.'),
      hawk: T('改進：看到老鷹的影子就按<b>「🪽 飛走」</b>。', 'Fix: press <b>“🪽 Fly away”</b> as soon as you see the hawk’s shadow.'),
      tayra: T('改進：狐鼬來之前<b>多吃一點</b>讓臭味到 🦡 線，或是飛走。', 'Fix: <b>eat more</b> before the tayra so the stink reaches the 🦡 line, or fly away.'),
      drift: T('改進：看到陸地就讓嗉囊<b>變輕</b>，再按「🪽 飛走」。', 'Fix: when land appears, let the crop <b>get lighter</b>, then press “🪽 Fly away”.'),
    }[r] || '';
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'cow') {
      if (rs.cmpI >= M.COMPARE.length) return T('<b>全對！</b>麝雉和牛一樣讓<b>微生物在前面發酵</b>葉子，所以叫「披著羽毛的乳牛」。可是麝雉<b>不會反芻</b>（把食物吐回嘴巴再嚼），牠在嗉囊裡把葉子磨碎。', '<b>All right!</b> Like a cow, the hoatzin lets <b>microbes ferment leaves at the front of the gut</b>, hence “a cow in feathers”. But it does <b>not chew the cud</b>; it grinds leaves in its crop.');
      if (rs.cmpWrong) return T('再想想！', 'Think again! ') + T('看畫面上發亮的地方。', 'Look at what is glowing on screen.');
      if (rs.cmpI > 0) return L(COMPARE_TEXT[M.COMPARE[rs.cmpI - 1].id].why);
      return T('麝雉被叫做「<b>披著羽毛的乳牛</b>」。牠和牛哪裡一樣、哪裡不一樣？每一張卡選<b>牛、麝雉，還是兩個都是</b>。', 'The hoatzin is called “<b>a cow in feathers</b>”. How is it like a cow, and how is it different? For each card pick <b>cow, hoatzin or both</b>.');
    }
    if (st === 'space') {
      if (labDone.space) return T('<b>沒錯！</b>胸前的空間是固定的：發酵囊變大，<b>粉紅色的飛行肌就變小</b>。麝雉選了「吃得飽、飛得差」。這就是取捨。', '<b>Right!</b> Chest space is fixed: as the fermentation pouch grows, <b>the pink flight muscle shrinks</b>. The hoatzin chose “well fed, poor flier”. That’s a trade-off.');
      if (rs.test === 'ok') return T('<b>剛剛好！</b>回答下面的問題，拿到收集卡。', '<b>Just right!</b> Answer the question below to get the card.');
      if (rs.test === 'hungry') return T('嗉囊太小，葉子還沒發酵完就跑掉了，<b>能量不夠</b>。把嗉囊調大一點。', 'The crop is too small: leaves pass through before fermenting, so there’s <b>not enough energy</b>. Make it bigger.');
      if (rs.test === 'heavy') return T('嗉囊太大，<b>擠掉了飛行肌</b>，飛不上樹枝。調小一點。', 'The crop is too big: it <b>squeezes out flight muscle</b>, so you can’t fly up. Make it smaller.');
      return T('胸前只有 <b>100 格</b>。用 ＋／－ 調整<b>嗉囊</b>（橘色）的大小，找出<b>能量夠（過黃線）</b>又<b>飛得上樹（肌肉過黃線）</b>的大小，再按「🧪 試一天」。', 'The chest has just <b>100 cells</b>. Use + and − to set the <b>crop</b> (orange), find a size with <b>enough energy (past the yellow line)</b> that can still <b>fly up (muscle past its line)</b>, then press “🧪 Test a day”.');
    }
    if (st === 'tree') {
      if (labDone.tree) return T('<b>找到了！</b>麝雉的那一支大約在 <b>6400 萬年前</b>就自己分出來（2015 年的研究），一直沒有別的親戚留下來，是<b>演化樹上的孤兒</b>。2024 年的研究還在吵牠到底跟誰比較近。', '<b>Found it!</b> The hoatzin’s branch split off about <b>64 million years ago</b> (2015 study) and no close relatives survive: it’s an <b>orphan on the bird tree</b>. Studies in 2024 still argue about its closest relatives.');
      if (rs.treeMsg === 'young') return T('還不夠久！這時候麝雉的線還是<b>自己一條</b>，再往過去走。', 'Not far enough! Here the hoatzin’s line is still <b>on its own</b>: go further back.');
      if (rs.treeMsg === 'old') return T('太久了！這時候已經<b>合在一起</b>了，往回走一點。', 'Too far! By now the lines have <b>already joined</b>: come forward a little.');
      return T('坐上時光機！<b>按住「⏪ 往過去」</b>，跟著<b>金色</b>的麝雉線往左走，停在它和別的鳥<b>接起來</b>的地方，再按「📍 麝雉在這裡分開！」。', 'Take the time machine! <b>Hold “⏪ Hold: back”</b>, follow the <b>gold</b> hoatzin line to the left, stop where it <b>joins</b> the other birds, then press “📍 The hoatzin split here!”.');
    }
    if (rs.crossQ === 'raft') return T('<b>沒錯！</b>最老的麝雉化石在<b>法國</b>，非洲也有；科學家認為麝雉從舊大陸來，可能坐著大雨沖出來的<b>植物筏</b>漂過大西洋（那時大西洋比現在窄）。', '<b>Right!</b> The oldest hoatzin fossils are in <b>France</b>, with more in Africa. Scientists think hoatzins came from the Old World, perhaps drifting across the Atlantic on <b>plant rafts</b> washed out by floods (the ocean was narrower then).');
    if (rs.crossQ) return L(CROSS_TEXT[rs.crossQ].why) + T(' 再選一次。', ' Try again.');
    if (rs.oldPick === M.oldest()) return T('<b>最老的在歐洲！</b>可是現在麝雉只住在南美洲。牠們是怎麼過去的？', '<b>The oldest is in Europe!</b> But today hoatzins live only in South America. How did they get there?');
    if (rs.oldPick) return T('不是這個，比一比年代，<b>數字越大越老</b>。', 'Not that one: compare the ages; <b>the bigger the number, the older</b>.');
    if (Object.keys(rs.seen).length >= M.FOSSILS.length) return T('四個化石都看過了！<b>最老的</b>是哪一個？在地圖上點它（或按下面的按鈕）。', 'You’ve seen all four fossils! Which is the <b>oldest</b>? Tap it on the map (or use the buttons below).');
    return T('麝雉現在只住在南美洲，可是科學家在別的地方挖到了牠們的<b>化石</b>！點地圖上的 🦴，看看是多久以前。', 'Hoatzins live only in South America today, but scientists have dug up their <b>fossils</b> elsewhere! Tap each 🦴 on the map to see how old it is.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('麝雉收集卡', 'Hoatzin cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'game' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function starRule(lv) {
    const L0 = M.level(lv);
    if (L0.kind === 'chick') return [T(`${L0.par} 秒內回到巢`, `home within ${L0.par} s`), T('一次都沒滑', 'never slip')];
    return [T('能量一直在 25 以上', 'energy never below 25'), L0.id === 'hawk' ? T('嗉囊從沒超過 80', 'crop never above 80') : L0.id === 'tayra' ? T('每隻狐鼬都被臭走', 'stink off every tayra') : T('上岸時能量 35 以上', 'land with 35+ energy')];
  }
  function playControls() {
    const auto = cg.demo || cg.auto, s = cg.s, dis = auto ? 'disabled' : '';
    if (isChick()) {
      const meters = `<div class="meters"><div class="meter"><span>⏱ ${T('時間', 'Time')}</span><b id="m-a">0.0</b></div><div class="meter"><span>${s.phase === 'climb' ? `🪝 ${T('爬了幾步', 'Steps climbed')}` : s.phase === 'nest' ? `⚠️ ${T('掠食者', 'Predator')}` : `🫧 ${T('憋氣', 'Air')}`}</span><b id="m-b">–</b></div></div>`;
      if (s.phase === 'climb') return `${meters}<div class="pad two"><button class="cta hold climb limb" id="claw" type="button" ${dis}>🪝 ${T('翅膀爪', 'Wing claw')}<small>←</small></button><button class="cta hold climb limb foot" id="foot" type="button" ${dis}>🦶 ${T('腳', 'Foot')}<small>→</small></button></div><p class="keys">${T('鍵盤：← 爪子、→ 腳。也可以點畫面左半邊、右半邊', 'Keyboard: ← claw, → foot. Or tap the left or right half of the screen')}</p>`;
      const lab = s.phase === 'nest' ? `🌊 ${T('跳下去！', 'Jump!')}` : `🪽 ${T('划水', 'Paddle')}`;
      return `${meters}<button class="cta hold climb" id="act" type="button" ${dis}>${lab}</button><p class="keys">${T('也可以點畫面。鍵盤：空白鍵', 'You can also tap the screen. Keyboard: Space')}</p>`;
    }
    return `<div class="meters three"><div class="meter"><span>🍃 ${T('嗉囊', 'Crop')}</span><b id="m-c">0</b></div><div class="meter"><span>⚡ ${T('能量', 'Energy')}</span><b id="m-e">0</b></div><div class="meter"><span>💨 ${T('臭味', 'Stink')}</span><b id="m-s">0</b></div></div>
      <div class="pad two"><button class="cta hold climb" id="eat" type="button" ${dis}>🍃 ${T('按住：吃葉子', 'Hold: eat')}</button><button class="cta hold climb fly" id="fly" type="button" ${dis}>🪽 ${T('飛走！', 'Fly away!')}</button></div>
      <p class="keys">${T('也可以按住畫面吃。鍵盤：按住 ↓ 吃、按 ↑ 飛', 'You can also hold the screen to eat. Keyboard: hold ↓ to eat, ↑ to fly')}</p>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'game') {
      const top = unlockedLevel(), st = cg.stage, Lv = lvNow();
      const fr = st === 'fail' ? FAIL[cg.result] : null;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">${Lv.kind === 'chick' ? '🐣' : '🐦'} ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? playControls() : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : Lv.kind === 'chick' ? T('回到巢了！', 'Home safe!') : Lv.raft ? T('到南美洲了！', 'Made it to South America!') : T('活過一天了！', 'Survived the day!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">★ ${T('過關', 'Clear')}　★ ${starRule(cg.lv)[0]}　★ ${starRule(cg.lv)[1]}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：麝雉研究站 →', 'Next: the hoatzin lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<div class="result"><div class="head"><span class="big">${fr.ico}</span><h3>${L(fr.head)}</h3></div></div><button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      bindTap($('#act'), act);
      bindTap($('#claw'), () => limb('claw'));
      bindTap($('#foot'), () => limb('foot'));
      bindTap($('#fly'), fly);
      bindHold($('#eat'), (on) => { cg.eatHeld = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; updatePlay();
    } else {
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'cow') {
        body = rs.cmpI < M.COMPARE.length ? `<div class="scenes" role="group" aria-label="${T('答案', 'Answers')}">${['cow', 'bird', 'both'].map((k) => `<button type="button" data-cmp="${k}" class="${rs.cmpWrong === k ? 'bad' : ''}"><span>${L(ANS_TEXT[k])}</span></button>`).join('')}</div>` : '';
      } else if (st === 'space') {
        body = `<div class="pad two"><button class="cta small" id="pm" type="button">➖ ${T('嗉囊變小', 'Smaller crop')}</button><button class="cta small" id="pp" type="button">➕ ${T('嗉囊變大', 'Bigger crop')}</button></div>
          <button class="cta next" id="test" type="button" ${rs.test === 'run' ? 'disabled' : ''}>🧪 ${T(`試一天（嗉囊 ${rs.P} 格）`, `Test a day (crop ${rs.P} cells)`)}</button>
          ${rs.test === 'ok' || labDone.space ? `<fieldset class="quiz"><legend><i>?</i>${T('發酵囊佔更多空間，粉紅色的飛行肌會怎樣？', 'If the pouch takes more space, what happens to the pink flight muscle?')}</legend>
            <button type="button" data-q="space" data-i="0" class="${rs.spaceQ === 0 || labDone.space ? 'right' : ''}" ${rs.spaceQ === 0 || labDone.space ? 'disabled' : ''}>📉 ${T('空間固定，飛行肌變小', 'Space is fixed, so the muscle shrinks')}</button>
            <button type="button" data-q="space" data-i="1" class="${rs.spaceQ === 1 ? 'wrong' : ''}" ${rs.spaceQ === 0 || labDone.space ? 'disabled' : ''}>📦 ${T('不會變，身體會自己變大', 'No change: the body just grows bigger')}</button></fieldset>` : ''}`;
      } else if (st === 'tree') {
        body = `<div class="pad two"><button class="cta hold small" id="back" type="button">⏪ ${T('按住往過去', 'Hold: back')}</button><button class="cta hold small" id="fwd" type="button">⏩ ${T('按住往現在', 'Hold: forward')}</button></div>
          <button class="cta next" id="here" type="button">📍 ${T('麝雉在這裡分開！', 'The hoatzin split here!')}</button>`;
      } else {
        const allSeen = Object.keys(rs.seen).length >= M.FOSSILS.length, gotOld = rs.oldPick === M.oldest();
        body = `<div class="scenes four" role="group" aria-label="${T('化石', 'Fossils')}">${M.FOSSILS.map((f) => `<button type="button" data-fos="${f.id}" aria-pressed="${rs.oldPick === f.id}" class="${rs.oldPick === f.id ? (f.id === M.oldest() ? 'done' : 'bad') : ''}"><span class="big">🦴</span><span>${L(FOSSIL_TEXT[f.id].name)}</span><span class="age">${rs.seen[f.id] ? T(`${f.ma * 100} 萬年`, `${f.ma} Myr`) : '❔'}</span></button>`).join('')}</div>
          ${allSeen && !gotOld ? `<p class="keys show">${T('👆 最老的是哪一個？再點一次它。', '👆 Which is the oldest? Tap it again.')}</p>` : ''}
          ${gotOld ? `<fieldset class="quiz"><legend><i>?</i>${T('麝雉的祖先是怎麼到南美洲的？', 'How did the hoatzin’s ancestors reach South America?')}</legend>${M.CROSS.map((c) => `<button type="button" data-cross="${c.id}" class="${rs.crossQ === c.id ? (c.ok ? 'right' : 'wrong') : ''}" ${rs.crossQ === 'raft' ? 'disabled' : ''}>${CROSS_TEXT[c.id].ico} ${L(CROSS_TEXT[c.id].q)}</button>`).join('')}</fieldset>` : ''}`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('cow') ? 'done' : ''}">${T('分出牛和麝雉哪裡一樣、哪裡不一樣', 'Sort how the hoatzin is and isn’t like a cow')}</li>
          <li class="${done('space') ? 'done' : ''}">${T('找到嗉囊和飛行肌剛剛好的大小', 'Find a crop size that balances flight muscle')}</li>
          <li class="${done('tree') ? 'done' : ''}">${T('坐時光機找到麝雉分出來的時間', 'Use the time machine to find when the hoatzin split off')}</li>
          <li class="${done('map') ? 'done' : ''}">${T('找出最老的化石，猜猜麝雉怎麼過海', 'Find the oldest fossil and how hoatzins crossed the sea')}</li>
        </ul>
        ${STATIONS.every(done) ? `<p class="fact">🎧 ${T(`四站都完成了！你是<b>麝雉博士</b>。<a href="${C.podcast.url}">聽 EP.213</a> 聽更多臭臭鳥的故事。`, `All four stations done! You are a <b>hoatzin doctor</b>. <a href="${C.podcast.url}">Listen to EP.213</a> for more.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-cmp]').forEach((b) => { b.onclick = () => cmpAnswer(b.dataset.cmp); });
      panel.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => spaceAnswer(+b.dataset.i); });
      panel.querySelectorAll('[data-fos]').forEach((b) => { b.onclick = () => { const id = b.dataset.fos; if (rs.seen[id] && Object.keys(rs.seen).length >= M.FOSSILS.length) pickOldest(id); else seeFossil(id); }; });
      panel.querySelectorAll('[data-cross]').forEach((b) => { b.onclick = () => crossAnswer(b.dataset.cross); });
      $('#pm')?.addEventListener('click', () => setP(-M.SPACE.step));
      $('#pp')?.addEventListener('click', () => setP(M.SPACE.step));
      $('#test')?.addEventListener('click', runTest);
      $('#here')?.addEventListener('click', treeCheck);
      bindHold($('#back'), (on) => { rs.back = on ? 1 : 0; });
      bindHold($('#fwd'), (on) => { rs.back = on ? -1 : 0; });
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  /** 點一下就算（用 pointerdown，手指一碰就有反應）；鍵盤用 Enter／空白鍵。 */
  function bindTap(el, fn) {
    if (!el) return;
    el.addEventListener('pointerdown', (e) => { if (el.disabled) return; e.preventDefault(); fn(); el.classList.add('down'); setTimeout(() => el.classList.remove('down'), 120); });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); fn(); } });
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
  let gameKey = '', labKey = '';
  function updatePlay() {
    if (tab !== 'game' || !$('#talk')) return;
    const s = cg.s, L0 = lvNow();
    const set = (id, v, cls) => { const el = $(id); if (!el) return; if (el.textContent !== v) el.textContent = v; if (cls !== undefined && el.className !== cls) el.className = cls; };
    if (isChick()) {
      set('#m-a', `${s.t.toFixed(1)} ${T('秒', 's')}`);
      if (s.phase === 'climb') set('#m-b', `${s.h} / ${L0.climb}`, '');
      else if (s.phase === 'nest') set('#m-b', `${Math.round((1 - clamp(s.p, 0, 1)) * 100)}%`, s.p > 0.65 ? 'hot' : '');
      else set('#m-b', `${Math.round(s.air)}%`, s.air < 30 ? 'hot' : '');
      const need = s.phase === 'climb' ? (M.isSlick(L0, s.h) ? M.GRIP_SLICK : M.GRIP) : 0, ready = !s.last || s.grip >= need;
      $('#claw')?.classList.toggle('alert', s.phase === 'climb' && ready && s.last !== 'claw');
      $('#foot')?.classList.toggle('alert', s.phase === 'climb' && ready && s.last === 'claw');
      $('#act')?.classList.toggle('alert', s.phase === 'nest' ? !(L0.log && M.logUnder(L0, s.t)) : s.phase === 'swim' && s.cd <= 0);
    } else {
      set('#m-c', `${Math.round(s.C)}`, s.C > M.FLY_MAX ? 'hot' : '');
      set('#m-e', `${Math.round(s.E)}`, s.E < 25 ? 'hot' : 'ok');
      set('#m-s', `${Math.round(s.A)}`, s.A >= M.SMELL_OK ? 'ok' : '');
      const n = M.nextEvent(L0, s);
      $('#fly')?.classList.toggle('alert', !!n && s.fly <= 0 && ((n.k === 'hawk' && n.t - s.t <= M.WARN) || (n.k === 'land' && s.t >= L0.land) || (n.k === 'tayra' && n.t - s.t <= M.WARN && s.A < M.SMELL_OK - 8)));
      $('#eat')?.classList.toggle('alert', s.E < 25 || (!!n && n.k === 'tayra' && n.t - s.t < 8 && s.A < M.SMELL_OK && s.C < 90));
    }
    const talk = gameTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', isChick() ? T(`${L(LEVEL_TEXT[L0.id].name)}：麝雉寶寶正在${{ nest: '巢裡', fall: '跳水', swim: '游泳', climb: '爬樹', home: '巢裡' }[s.phase]}。`, `${L(LEVEL_TEXT[L0.id].name)}: the chick is ${{ nest: 'in the nest', fall: 'diving', swim: 'swimming', climb: 'climbing', home: 'home' }[s.phase]}.`) : T(`${L(LEVEL_TEXT[L0.id].name)}：嗉囊 ${Math.round(s.C)}，能量 ${Math.round(s.E)}，臭味 ${Math.round(s.A)}。`, `${L(LEVEL_TEXT[L0.id].name)}: crop ${Math.round(s.C)}, energy ${Math.round(s.E)}, stink ${Math.round(s.A)}.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`麝雉研究站：${L(ST_TEXT[rs.st].name)}`, `Hoatzin lab: ${L(ST_TEXT[rs.st].name)}`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetGame();
    tab = next; $('#float').replaceChildren(); parts.length = 0; rs.back = 0;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('披著羽毛的乳牛', 'A cow in feathers')}</p>
          <h1>${T('臭臭鳥<em>麝雉求生記</em>', 'Hoatzin: <em>stinkbird survival</em>')}</h1>
          <p class="sub">${T('麝雉寶寶翅膀上有爪子，遇到危險就跳進河裡、再爬回巢；長大後吃樹葉，在嗉囊裡發酵，臭得像牛糞。換你當麝雉，活過亞馬遜的每一天！', 'Baby hoatzins have claws on their wings: they dive into the river to escape and climb back home. Grown-ups eat leaves that ferment in their crop and smell like cow dung. Be a hoatzin and survive the Amazon!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="game" aria-selected="${tab === 'game'}"><span class="n">1</span><span class="t">🐣 ${T('臭臭鳥求生記', 'Stinkbird survival')}<small>${T('跳水、爬樹、吃葉子、飛、漂過大西洋', 'Dive, climb, eat, fly, cross the Atlantic')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('麝雉研究站', 'Hoatzin lab')}<small>${T('牛和麝雉、搶空間、演化樹、化石', 'Cow vs bird, space, tree, fossils')}</small></span></button>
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
          <h2>${T('臭臭鳥的三個祕密', 'Three secrets of the stinkbird')}</h2>
          <div class="steps">
            <article><div class="ico">🪝</div><h3>${T('翅膀上的爪子', 'Claws on the wings')}</h3><p>${T('麝雉把巢蓋在<b>河面上</b>的樹枝。寶寶遇到蛇、猴子就<b>跳進水裡</b>潛水游走，再用<b>翅膀上的兩根爪子</b>、腳和嘴巴爬回巢。大約三個月大，爪子就不見了。', 'Hoatzins nest on branches <b>over the water</b>. When a snake or monkey comes, the chicks <b>drop into the river</b>, swim underwater, then climb back with the <b>two claws on each wing</b>, their feet and beak. By about three months old the claws are gone.')}</p></article>
            <article><div class="ico">🐄</div><h3>${T('會發酵的嗉囊', 'A fermenting crop')}</h3><p>${T('麝雉幾乎只吃葉子。喉嚨下面的<b>嗉囊</b>裡住著微生物，像牛的瘤胃一樣<b>發酵</b>葉子，所以聞起來像牛糞。可是大嗉囊擠在胸前，<b>飛行肌</b>的空間變少，麝雉飛得笨笨的。', 'Hoatzins eat almost nothing but leaves. Microbes in the <b>crop</b> below the throat <b>ferment</b> them like a cow’s rumen, so the bird smells like cow dung. But the big crop crowds the chest, leaving less room for <b>flight muscles</b>, so hoatzins fly clumsily.')}</p></article>
            <article><div class="ico">🌳</div><h3>${T('演化樹上的孤兒', 'An orphan on the tree')}</h3><p>${T('麝雉的家族<b>只剩牠一種</b>，2015 年的研究算出牠大約在 6400 萬年前就自己分出來。最老的化石在<b>法國</b>，非洲也有，科學家猜麝雉的祖先坐著<b>植物筏</b>漂過大西洋。', 'The hoatzin is the <b>only living member</b> of its family; a 2015 study estimated its branch split off about 64 million years ago. The oldest fossils are in <b>France</b>, with more in Africa, so scientists think its ancestors drifted across the Atlantic on <b>plant rafts</b>.')}</p></article>
          </div>
          <p class="more">${T('麝雉是野生動物，不要去抓牠們。真的小朋友<b>不要自己跳進河裡</b>，在水邊玩一定要有大人陪。', 'Hoatzins are wild animals: don’t try to catch them. Real children must <b>never jump into rivers</b>; always have a grown-up with you near water.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：頂著龐克頭、聞起來像牛糞的麝雉，小時候翅膀上有恐龍般的爪子，還會像牛一樣發酵樹葉，是演化樹上的孤兒。', 'This experiment game goes with this episode of Science Good Listen: the punk-crested hoatzin smells like cow dung, has dinosaur-like wing claws as a chick, ferments leaves like a cow and is an orphan on the bird family tree.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的雨林島聽故事', 'Listen on Rainforest Island')}</a></div></div>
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
    canvas.onpointerdown = (e) => {
      ac();
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (tab === 'game') {
        if (cg.stage === 'ready') { startGame(); return; }
        if (cg.stage !== 'play' || cg.demo || cg.auto) return;
        if (isChick()) { if (cg.s.phase === 'climb') limb(px < cw / 2 ? 'claw' : 'foot'); else act(); }
        else { cg.eatHeld = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else { labPointer(px, py); }
    };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => { if (!$('#eat')?.classList.contains('down')) cg.eatHeld = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：空白鍵＝跳／划水；←／→＝爪子／腳；按住 ↓＝吃；↑＝飛
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, input')) return;
    const arrows = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'A', 'd', 'D', 'f', 'F'].includes(e.key);
    if (!arrows && !onBody) return;   // 空白鍵、Enter 在按鈕上：交給按鈕自己
    if (tab === 'game') {
      if (cg.stage === 'play' && !cg.demo && !cg.auto) {
        if (isChick()) {
          if (e.key === ' ') { if (!e.repeat) act(); e.preventDefault(); }
          else if (['ArrowLeft', 'a', 'A'].includes(e.key)) { if (!e.repeat) limb('claw'); e.preventDefault(); }
          else if (['ArrowRight', 'd', 'D'].includes(e.key)) { if (!e.repeat) limb('foot'); e.preventDefault(); }
        } else if (e.key === 'ArrowDown' || e.key === ' ') { cg.eatKey = true; e.preventDefault(); }
        else if (e.key === 'ArrowUp' || e.key === 'f' || e.key === 'F') { if (!e.repeat) fly(); e.preventDefault(); }
      } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
    } else if (rs.st === 'tree' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { if (!e.repeat) rs.back = e.key === 'ArrowLeft' ? 1 : -1; e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'ArrowDown') cg.eatKey = false; if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') rs.back = 0; });
  window.addEventListener('blur', () => { cg.eatKey = false; cg.eatHeld = false; rs.back = 0; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'game') { if (cg.stage !== 'fail') cg.didSplash = false; stepGame(dt); drawGame(); }
    else {
      stepParts(dt); fitView(); screen(); ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch);
      if (rs.raftT >= 0) rs.raftT += dt;
      if (rs.st === 'cow') drawCow(); else if (rs.st === 'space') { stepSpace(dt); drawSpace(); } else if (rs.st === 'tree') { stepTree(dt); drawTree(); } else drawMap();
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__crop = { cg, rs, M, startGame, retry, demo, selectLevel, setTab, setStation, cmpAnswer, setP, runTest, treeCheck, pickOldest, seeFossil, crossAnswer, play(i) { if (tab !== 'game') setTab('game'); if (cg.stage === 'play') resetGame(); if (i !== undefined && M.LEVELS[i]) cg.lv = i; resetGame(); startGame('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
