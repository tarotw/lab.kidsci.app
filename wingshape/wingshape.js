'use strict';
// 翅膀王牌飛行員——輪流當四種鳥完成飛行任務（翅膀形狀就是規則），再造一隻飛得起來的鳥。規則和數字來自 wingshape-model.js。
(() => {
  const C = window.CONFIG, M = window.WingModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'fly';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字：四種鳥 ----------
  const BIRD = {
    albatross: { name: ['信天翁', 'Albatross'], shape: ['又長又窄', 'Long and narrow'], good: ['信天翁最會在海上滑翔很遠，可是要助跑一段才飛得起來', 'An albatross is best at gliding far over the sea, but it needs a run-up to take off'] },
    eagle: { name: ['老鷹', 'Eagle'], shape: ['寬大，翼尖分岔', 'Broad, slotted tips'], good: ['老鷹最會在熱氣流裡繞圈爬升，大翅膀拍起來很費力', 'An eagle is best at circling up in thermals, and its big wings are tiring to flap'] },
    pheasant: { name: ['雉雞', 'Pheasant'], shape: ['短而圓', 'Short and round'], good: ['雉雞最會一下子爆衝起飛，可是飛不久', 'A pheasant is best at bursting into the air, but it cannot fly for long'] },
    swift: { name: ['雨燕', 'Swift'], shape: ['彎刀形', 'Sickle-shaped'], good: ['雨燕最會高速追蟲', 'A swift is best at chasing insects at high speed'] },
  };
  const KIND = {
    sea: { ico: '🌊', name: ['海上滑翔', 'Gliding over the sea'], short: ['大海', 'Sea'],
      ask: ['🌊 一大片海，沒有地方停下來休息，要<b>滑翔很遠</b>。誰來飛？', '🌊 Open sea with nowhere to rest: you need to <b>glide a long way</b>. Who flies?'],
      need: ['又長又窄、很會滑翔的翅膀', 'long, narrow wings that glide well'] },
    mountain: { ico: '⛰️', name: ['熱氣流電梯', 'The thermal lift'], short: ['高山', 'Peaks'],
      ask: ['⛰️ 要翻過高山，山谷裡有一團團往上冒的<b>熱氣流</b>。誰來飛？', '⛰️ High mountains ahead, and warm air is <b>rising in thermals</b> from the valley. Who flies?'],
      need: ['寬大、會在熱氣流裡繞圈爬升的翅膀', 'broad wings that circle up in thermals'] },
    forest: { ico: '🌾', name: ['爆衝起飛', 'Burst take-off'], short: ['草地', 'Meadow'],
      ask: ['🌾 草叢裡躲著狐狸，要從地上<b>一下子衝起來</b>。誰來飛？', '🌾 Foxes hide in the grass: you must <b>shoot up from the ground</b> in an instant. Who flies?'],
      need: ['短而圓、一下子爆衝起飛的翅膀', 'short, round wings for an explosive take-off'] },
    city: { ico: '🦟', name: ['高速追蟲', 'High-speed bug chase'], short: ['城市', 'City'],
      ask: ['🏙️ 城市上空飛著一群群小蟲，要<b>又快又靈活</b>。誰來飛？', '🏙️ Clouds of insects over the city: you must be <b>fast and nimble</b>. Who flies?'],
      need: ['彎刀形、又快又靈活的翅膀', 'sickle-shaped wings that are fast and nimble'] },
  };
  const LEVEL_TEXT = [
    { name: ['信天翁：海上滑翔', 'Albatross: over the sea'], short: ['信天翁', 'Albatross'] },
    { name: ['老鷹：熱氣流電梯', 'Eagle: the thermal lift'], short: ['老鷹', 'Eagle'] },
    { name: ['雉雞：爆衝起飛', 'Pheasant: burst take-off'], short: ['雉雞', 'Pheasant'] },
    { name: ['雨燕：高速追蟲', 'Swift: bug chase'], short: ['雨燕', 'Swift'] },
    { name: ['王牌接力賽', 'The ace relay'], short: ['接力', 'Relay'] },
  ];
  const READY = [
    ['你是<b>信天翁</b>！翅膀又長又窄，<b>放開就能滑翔很遠</b>，海浪推起來的風會把你托住。可是拍翅膀很累——<b>只在大浪前面拍幾下</b>，飛到前面的小島！', 'You are an <b>albatross</b>! Your wings are long and narrow, so <b>let go and you glide a long way</b>, held up by the wind over the waves. Flapping is tiring, so <b>flap only before the big waves</b> and fly to the island!'],
    ['你是<b>老鷹</b>！寬大的翅膀、翼尖的羽毛像手指一樣張開。飛進閃閃發亮的<b>熱氣流</b>，按<b>🌀 繞圈</b>盤旋爬升，夠高了再往前滑，回到山頂的家！', 'You are an <b>eagle</b>! Broad wings, with tip feathers spread like fingers. Fly into the shimmering <b>thermal</b>, press <b>🌀 Circle</b> to spiral up, and glide on once you are high enough to reach your home on the peak!'],
    ['你是<b>雉雞</b>，在草地上跑。翅膀短短圓圓，可以<b>一秒內爆衝起飛</b>，但飛不久。狐狸跳出<b>「！」</b>就按住拍翅膀，跳過去，跑進前面的樹叢！', 'You are a <b>pheasant</b> running through the meadow. Your short, round wings can <b>blast you into the air in a second</b>, but not for long. When a fox shows <b>“!”</b>, hold Flap to leap over it, and run into the bushes ahead!'],
    ['你是<b>雨燕</b>！彎刀一樣的長翅膀，飛得又快又省力。<b>按住往上、放開往下</b>，在屋頂上方追著吃 11 隻小蟲！', 'You are a <b>swift</b>! Your long, sickle-shaped wings are fast and cheap to flap. <b>Hold to go up, let go to swoop down</b>, and catch 11 insects above the rooftops!'],
    ['最後一關：<b>王牌接力賽</b>！草地、高山、大海、城市，每一段先選<b>最適合的翅膀</b>，再把四段都飛完！', 'Last level: <b>the ace relay</b>! Meadow, mountains, sea and city: for each part, first choose <b>the right wings</b>, then fly all four parts!'],
  ];
  const FAIL = {
    tired: ['<b>累垮了！</b>一直拍翅膀，體力用光了，只好降下來休息。', '<b>Worn out!</b> All that flapping used up your energy, so you had to come down and rest.'],
    splash: ['<b>撞進大浪了！</b>浪比你飛的高度還高。', '<b>Into a big wave!</b> It was taller than you were flying.'],
    crash: ['<b>撞到山了！</b>高度不夠，翻不過去。', '<b>Hit the mountain!</b> Not high enough to get over it.'],
    roof: ['<b>撞到屋頂了！</b>飛得太低了。', '<b>Bumped a roof!</b> You flew too low.'],
    caught: ['<b>被狐狸咬到尾巴了！</b>', '<b>The fox got your tail!</b>'],
    hungry: ['<b>蟲不夠，肚子還好餓！</b>', '<b>Not enough insects, still hungry!</b>'],
  };
  const FIX = {
    tired: {
      albatross: ['信天翁的長翅膀最會滑翔：<b>放開</b>讓浪上的風托著你，只在大浪前拍幾下。', "An albatross's long wings are made for gliding: <b>let go</b> and ride the wind over the waves, flapping only before a big wave."],
      eagle: ['老鷹的大翅膀拍起來很費力：找<b>熱氣流</b>按 🌀 繞圈，讓熱空氣把你抬上去。', "An eagle's big wings are tiring to flap: find a <b>thermal</b> and press 🌀 to let the warm air lift you."],
      pheasant: ['雉雞的短翅膀只能爆衝一下：<b>按一下就放開</b>，落地跑一跑體力就回來了。', "A pheasant's short wings are for one quick burst: <b>tap and let go</b>, and running on the ground brings your energy back."],
      swift: ['雨燕也要喘口氣：<b>放開</b>往下滑一下，體力就回來了。', 'Even a swift needs a breather: <b>let go</b> and swoop down for a moment to get your energy back.'],
    },
    splash: ['改進：大浪來之前<b>拍幾下</b>爬高，過了浪就放開滑翔。', 'Fix: <b>flap a few times</b> before a big wave to climb, then glide once you are past it.'],
    crash: ['改進：在熱氣流裡<b>繞圈爬高一點</b>，高過下一座山再走。', 'Fix: <b>circle higher</b> in the thermal, until you are above the next mountain, before you go on.'],
    roof: ['改進：太低的時候<b>按住</b>往上拉。', 'Fix: <b>hold</b> to pull up when you get low.'],
    caught: ['改進：狐狸跳出「！」就<b>按住一下</b>爆衝過去。太早跳會在狐狸前面就掉下來喔。', 'Fix: when the fox shows “!”, <b>hold for a moment</b> to burst over it. Jump too early and you land right in front of it.'],
    hungry: ['改進：看著小蟲的高度，<b>按住往上、放開往下</b>，直直穿過蟲群。', 'Fix: watch how high the insects are and <b>hold to rise, let go to dive</b>, straight through each swarm.'],
  };
  const WIN = [
    ['<b>到小島了！</b>真的信天翁利用風和海浪，可以飛好幾個小時都很少拍翅膀；肩膀上還有一條能「卡住」翅膀的筋，伸直翅膀幾乎不費力。', '<b>You reached the island!</b> Real albatrosses use the wind and waves to fly for hours while hardly flapping, and a tendon in the shoulder locks the wing out straight with almost no effort.'],
    ['<b>回到山頂的家了！</b>老鷹翼尖張開的羽毛，每一根都像一片小翅膀，讓牠飛得很慢也不會掉下去，剛好在熱氣流裡繞小圈。', '<b>Home on the peak!</b> Each spread feather at an eagle’s wingtip works like a little wing of its own, so it can fly slowly without dropping, just right for tight circles in a thermal.'],
    ['<b>躲進樹叢了！</b>雉雞短短圓圓的翅膀，起飛超快，可是胸肌很快就累，所以只飛一小段就落地跑。', '<b>Safe in the bushes!</b> A pheasant’s short, round wings take off super fast, but its breast muscles tire quickly, so it flies only a short way and then runs.'],
    ['<b>吃飽了！</b>雨燕邊飛邊吃空中的小蟲，幾乎一輩子都在天上。有研究發現，有幾隻雨燕連續 10 個月都沒有降落！', '<b>Full up!</b> Swifts eat insects in mid-air and spend almost their whole lives in the sky. A study found some swifts did not land once in 10 months!'],
    ['<b>你是王牌飛行員！</b>每一段都選對了翅膀：短圓的爆衝、寬大的盤旋、長窄的滑翔、彎刀的高速。翅膀的形狀，就是飛行的方法！', '<b>You are an ace pilot!</b> You picked the right wings every time: short and round to burst, broad to soar, long and narrow to glide, sickle-shaped for speed. The shape of a wing is the way it flies!'],
  ];
  // 收集卡：四種翅膀＋蜂鳥＋失敗卡
  const CARD = {
    albatross: { name: ['信天翁', 'Albatross'], how: ['過第 1 關', 'Clear level 1'], text: ['翅膀又長又窄，最會滑翔。2025 年一項研究追蹤了 370 隻信天翁，發現牠們利用風和海浪，可以少拍大約九成的翅膀。', 'Long, narrow wings made for gliding. A 2025 study that tracked 370 albatrosses found that using the wind and waves let them flap about nine-tenths less.'] },
    eagle: { name: ['老鷹', 'Eagle'], how: ['過第 2 關', 'Clear level 2'], text: ['老鷹、禿鷹這些猛禽翅膀寬大，翼尖的長羽毛會一根根張開，幫牠們飛得很慢也不會失速，在熱氣流裡繞小圈往上爬。', 'Eagles, vultures and other raptors have broad wings whose long tip feathers spread apart, helping them fly slowly without stalling while they circle up in thermals.'] },
    pheasant: { name: ['雉雞', 'Pheasant'], how: ['過第 3 關', 'Clear level 3'], text: ['翅膀短而圓，起飛像爆炸一樣一下子衝上天，然後只飛一小段。很多住在地上的鳥都是這樣躲開危險。', 'Short, round wings: it explodes into the air, then flies only a short way. Many ground-living birds escape danger like this.'] },
    swift: { name: ['雨燕', 'Swift'], how: ['過第 4 關', 'Clear level 4'], text: ['翅膀又長又窄、往後彎，又快又省力。2016 年的研究發現，有幾隻普通雨燕連續 10 個月都在空中沒有降落。', 'Long, narrow, swept-back wings: fast and efficient. A 2016 study found some common swifts stayed in the air for 10 months without landing.'] },
    humming: { name: ['蜂鳥', 'Hummingbird'], how: ['過第 5 關', 'Clear level 5'], text: ['第五種翅膀！蜂鳥的翅膀小小的，揮得飛快，可以停在花前面的空中，還能倒退著飛。', 'A fifth kind of wing! A hummingbird’s small wings beat so fast that it can hover in front of a flower, and even fly backwards.'] },
    oops: { name: ['學飛的小鳥', 'Learning to fly'], how: ['失敗一次', 'Fail once'], text: ['失敗也是練習！剛離開鳥巢的小鳥常常還飛不好，會在地上跳來跳去，練習好幾天才飛得穩。', 'Failing is practice! Young birds that have just left the nest often cannot fly well yet, and they hop about on the ground practising for days.'] },
  };
  const CARD_IDS = ['albatross', 'eagle', 'pheasant', 'swift', 'humming', 'oops'];
  const LEVEL_CARD = ['albatross', 'eagle', 'pheasant', 'swift', 'humming'];

  // ---------- 文字：造一隻會飛的鳥 ----------
  const SLOT_TEXT = {
    bone: { ico: '🦴', name: ['骨頭', 'Bones'] },
    chest: { ico: '💪', name: ['胸骨和飛行肌', 'Breastbone and flight muscles'] },
    breath: { ico: '🫁', name: ['呼吸', 'Breathing'] },
    mouth: { ico: '👄', name: ['嘴巴和消化', 'Mouth and digestion'] },
    feather: { ico: '🪶', name: ['翅膀的羽毛', 'Wing feathers'] },
  };
  const PART_TEXT = {
    solid: { ico: '🦴', name: ['實心骨頭', 'Solid bones'], note: ['又粗又重', 'Thick and heavy'], say: ['<b>實心骨頭</b>：很結實，可是好重。', '<b>Solid bones</b>: very sturdy, but so heavy.'] },
    empty: { ico: '🥤', name: ['空心骨頭', 'Empty hollow bones'], note: ['裡面空空的', 'Nothing inside'], say: ['<b>空心骨頭，裡面什麼都沒有</b>：最輕！可是像吸管一樣，不知道撐不撐得住？', '<b>Hollow bones with nothing inside</b>: the lightest! But, like a drinking straw, will they hold up?'] },
    strut: { ico: '🗼', name: ['空心＋小梁', 'Hollow with struts'], note: ['裡面有交叉的支架', 'Criss-cross braces'], say: ['<b>空心骨頭，裡面有交叉的小梁</b>：像鐵塔的支架，又輕又強。', '<b>Hollow bones braced with criss-cross struts</b>: like the frame of a tower, light and strong.'] },
    flat: { ico: '➖', name: ['平平的胸骨', 'Flat breastbone'], note: ['小小的胸肌', 'Small chest muscles'], say: ['<b>平平的胸骨</b>：很輕，可是只黏得住小小的胸肌。', '<b>A flat breastbone</b>: light, but it only holds small chest muscles.'] },
    keel: { ico: '⛵', name: ['龍骨突', 'Keel'], note: ['撐起大飛行肌', 'Holds big flight muscles'], say: ['<b>龍骨突</b>：胸骨長出一片像船底的骨板，大大的飛行肌就黏在上面。', '<b>A keel</b>: a blade of bone like the bottom of a boat grows from the breastbone, and the big flight muscles attach to it.'] },
    bellows: { ico: '🔁', name: ['一進一出的肺', 'In-and-out lungs'], note: ['跟我們一樣', 'Like ours'], say: ['<b>一進一出的肺</b>：跟我們一樣，空氣從同一條路吸進來、再吐出去。', '<b>In-and-out lungs</b>: like ours, air comes in and goes back out the same way.'] },
    airsac: { ico: '🎈', name: ['氣囊', 'Air sacs'], note: ['空氣走單行道', 'One-way air'], say: ['<b>氣囊</b>：好幾個像氣球的袋子，讓新鮮空氣一直朝同一個方向穿過肺。', '<b>Air sacs</b>: several balloon-like bags that keep fresh air flowing through the lungs in one direction.'] },
    teeth: { ico: '🦷', name: ['牙齒＋大下巴', 'Teeth and big jaw'], note: ['咬得動，頭很重', 'Strong bite, heavy head'], say: ['<b>牙齒和大下巴</b>：咬東西很厲害，可是重量都在頭的最前面。', '<b>Teeth and a big jaw</b>: great for biting, but all that weight sits at the very front of the head.'] },
    beak: { ico: '🐤', name: ['輕的喙＋砂囊', 'Light beak + gizzard'], note: ['肚子裡磨食物', 'Grinds food inside'], say: ['<b>輕的喙和砂囊</b>：喙很輕，磨碎食物交給肚子中間的砂囊，裡面還有吞下去的小石頭幫忙。', '<b>A light beak and a gizzard</b>: the beak is light, and grinding food is left to the gizzard in the middle of the body, helped by swallowed grit.'] },
    down: { ico: '☁️', name: ['蓬鬆絨羽', 'Fluffy down'], note: ['很暖', 'Very warm'], say: ['<b>蓬鬆的絨羽</b>：像羽絨被一樣保暖。', '<b>Fluffy down</b>: as warm as a duvet.'] },
    loose: { ico: '🧹', name: ['沒勾好的羽毛', 'Unhooked feathers'], note: ['羽枝分開了', 'Barbs split apart'], say: ['<b>沒勾好的羽毛</b>：羽枝一根根分開，中間有好多縫。', '<b>Unhooked feathers</b>: the barbs have split apart, leaving lots of gaps.'] },
    zip: { ico: '🧷', name: ['勾好的飛羽', 'Zipped flight feathers'], note: ['像魔鬼氈', 'Like Velcro'], say: ['<b>勾好的飛羽</b>：羽小枝上的小鉤子勾在一起，像魔鬼氈一樣變成一整片。', '<b>Zipped flight feathers</b>: tiny hooks on the barbules catch each other like Velcro, making one smooth sheet.'] },
  };
  const REPORT = {
    heavy: { ico: '🏋️', name: ['太重了', 'Too heavy'], text: ['翅膀拍到冒汗，還是離不開地面！實心骨頭太重了。鳥的骨頭很多是空心的。', 'Flapping till it sweats, it still cannot leave the ground! Solid bones are too heavy. Many bird bones are hollow.'] },
    weak: { ico: '😮‍💨', name: ['拍不動', 'Too weak'], text: ['平平的胸骨只黏得住小小的肌肉，力氣不夠。鳥的胸骨有一片「龍骨突」，撐住大大的飛行肌。', 'A flat breastbone only holds small muscles, so it is not strong enough. A bird’s breastbone has a “keel” that holds big flight muscles.'] },
    leaky: { ico: '💨', name: ['漏風了', 'Leaky wings'], text: ['這種羽毛兜不住空氣，風從縫裡漏走了。飛羽的羽小枝有小鉤子，像魔鬼氈一樣勾成一整片；勾開了，鳥用嘴梳一梳就能勾回去。', 'These feathers cannot hold the air, so it leaks through the gaps. The barbules of flight feathers have tiny hooks that catch like Velcro; if they come apart, the bird preens them back together with its beak.'] },
    nose: { ico: '🙃', name: ['頭太重', 'Nose-heavy'], text: ['牙齒和大下巴都長在頭的最前面，一飛起來就往前栽。鳥用輕的喙，磨碎食物的工作交給身體中間的砂囊。', 'Teeth and a big jaw sit at the very front of the head, so it tips forward as soon as it flies. Birds have a light beak and leave the grinding to the gizzard in the middle of the body.'] },
    snap: { ico: '🥢', name: ['骨頭凹了', 'Bone buckled'], text: ['空空的骨頭雖然很輕，用力拍翅膀就像吸管一樣被壓凹了。鳥的空心骨頭裡有交叉的小梁撐著。', 'Empty bones are light, but under hard flapping they buckle like a straw. Inside a bird’s hollow bones, criss-cross struts brace them.'] },
    breath: { ico: '🥵', name: ['喘不過氣', 'Out of breath'], text: ['空氣一進一出，肺裡總會留著舊空氣，飛到一半就喘不過氣，只好停在樹上休息。鳥的氣囊讓新鮮空氣單向穿過肺。', 'With in-and-out breathing, some stale air always stays in the lungs, so it ran out of breath halfway and had to rest on a branch. A bird’s air sacs keep fresh air flowing one way through the lungs.'] },
    ok: { ico: '🪺', name: ['飛到鳥巢了！', 'Made it to the nest!'], text: ['你造出來的，就是真正鳥的身體：空心又有小梁的骨頭、龍骨突和大飛行肌、氣囊、輕的喙和砂囊，還有勾好的羽毛。', 'What you built is a real bird’s body: hollow bones with struts, a keel with big flight muscles, air sacs, a light beak with a gizzard, and zipped-up feathers.'] },
  };

  // ---------- 狀態 ----------
  let starsOf = load('kidsci-wingshape-stars', {}); if (typeof starsOf !== 'object' || !starsOf) starsOf = {};
  let cards = load('kidsci-wingshape-cards', []).filter((k) => CARD[k]);
  let bsave = load('kidsci-wingshape-build', {}); if (typeof bsave !== 'object' || !bsave) bsave = {};
  let reports = (Array.isArray(bsave.found) ? bsave.found : []).filter((k) => REPORT[k]);
  const cleared = () => Object.keys(starsOf).map(Number).filter((i) => M.LEVELS[i]);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const fl = { lv: 0, seg: 0, s: null, stage: 'ready', result: null, demo: false, auto: false, mem: {}, held: { btn: false, cv: false, key: false }, circ: false, tries: 1, fails: 0, wrong: 0, wrongPick: [], endT: 0, acc: 0, phase: 0, fresh: null, showCard: null, stars: 0, newBest: false };
  const bd = { pick: {}, stage: 'pick', result: null, t: 0, fresh: null, last: null };
  const hints = {};
  function unlock(id) {
    if (cards.includes(id)) return false;
    cards.push(id); fl.fresh = id; save('kidsci-wingshape-cards', cards);
    return true;
  }
  const lvNow = () => M.level(fl.lv);
  const segNow = () => lvNow().segs[fl.seg];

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
  // 這個遊戲多的聲音：拍翅膀的「呼」、吃到蟲的「啵」、鳥叫
  function whoosh(k = 1) { burst('bandpass', 700 * k, 300 * k, 0.16, 0.12, 0, 1.2); }
  function chirp() { tone('sine', 2400, 3400, 0.07, 0.06); tone('sine', 2800, 3900, 0.07, 0.05, 0.09); }
  function splashSnd() { burst('highpass', 2600, 700, 0.6, 0.35, 0, 0.6); burst('lowpass', 500, 90, 0.7, 0.4, 0.02); }
  function yip() { tone('square', 700, 1100, 0.08, 0.06); tone('square', 900, 600, 0.1, 0.06, 0.1); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  function screen() { const j = shake > 0 ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr, 0, 0, dpr, dpr * rnd(-j, j), dpr * rnd(-j, j)); }
  function flat() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  /** 畫布上的字（螢幕座標，左右會自動留在畫面裡）。 */
  function label(text, px, py, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    ctx.save(); flat();
    ctx.font = `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const x = clamp(px, lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, x, py);
    ctx.fillStyle = color; ctx.fillText(text, x, py);
    ctx.restore();
  }
  /** 飄出來的大字：一樣的字合併（重新開始），不一樣的字往下錯開，不會疊在一起。 */
  function floatText(text, px, py) {
    const box = $('#float'); if (!box) return;
    [...box.children].forEach((el) => { if (el.textContent === text) el.remove(); });
    const n = box.children.length;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(px, 90, cw - 90)}px`; el.style.top = `${clamp(py + n * 46, 80, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子：水花、羽毛、彩帶、灰塵、汗 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'drop' || p.kind === 'sweat') p.vy += 500 * dt;
      else if (p.kind === 'feather') { p.vy = Math.min(p.vy + 60 * dt, 40); p.vx *= 1 - dt; }
      else if (p.kind === 'confetti') { p.vy += 160 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'dust') { p.vy -= 10 * dt; p.vx *= 1 - dt * 2; p.r += dt * 14; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      ctx.globalAlpha = Math.min(1, a * 2);
      if (p.kind === 'drop' || p.kind === 'sweat') { ctx.fillStyle = p.kind === 'sweat' ? '#bfe9ff' : '#e6f7ff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'feather') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col || '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.32, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-p.r, 0); ctx.lineTo(p.r, 0); ctx.stroke(); ctx.restore(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'dust') { ctx.fillStyle = `rgba(${p.col || '214,196,160'},${0.55 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.fillStyle = '#fff6b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
  }
  function confetti(x, y, n = 70) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.4, 2.4), cols[i % cols.length]); }
  }
  function feathers(x, y, col, n = 10) { for (let i = 0; i < n; i++) puff(x, y, rnd(-90, 90), rnd(-120, -20), 'feather', rnd(5, 9), rnd(1.2, 2), col); }

  // ---------- 鳥（從上面往下看的樣子，翅膀形狀看得最清楚）----------
  // w：上面那片翅膀的輪廓，x 往前是正，y 是往翼尖（乘上 H）；H 是半個翼展。
  const SHAPE = {
    albatross: { H: 1.5, bl: 0.46, ck: 2, w: [[0.1, 0], [0.09, 0.5], [0.02, 0.86], [-0.1, 1.0], [-0.1, 0.64], [-0.14, 0.32], [-0.18, 0]], wing: '#3d3b44', wing2: '#f2efe8', body: '#f6f3ec', head: '#ffffff', beak: '#f0b85a', tail: 'short', freq: 7 },
    eagle: { H: 1.22, bl: 0.5, ck: 1.45, w: [[0.15, 0], [0.18, 0.42], [0.14, 0.66], [-0.24, 0.68], [-0.3, 0.34], [-0.25, 0]], fingers: true, wing: '#6b4a2e', wing2: '#8a6440', body: '#7a5434', head: '#f4efe4', beak: '#f2b632', tail: 'fan', freq: 8 },
    pheasant: { H: 0.74, bl: 0.5, ck: 1.6, w: [[0.12, 0], [0.16, 0.38], [0.09, 0.68], [-0.04, 0.78], [-0.18, 0.64], [-0.25, 0.36], [-0.25, 0]], wing: '#9a6a38', wing2: '#c9945a', body: '#b5532a', head: '#1f7a5a', beak: '#e8d6a0', tail: 'long', freq: 30 },
    swift: { H: 1.08, bl: 0.32, ck: 1.7, w: [[0.06, 0], [0.05, 0.26], [-0.05, 0.56], [-0.22, 0.86], [-0.42, 1.0], [-0.28, 0.8], [-0.14, 0.52], [-0.09, 0.22], [-0.08, 0]], wing: '#2e2a2c', wing2: '#4a4246', body: '#3a3436', head: '#3a3436', beak: '#222', tail: 'fork', freq: 20 },
    humming: { H: 0.6, bl: 0.34, ck: 1.8, w: [[0.06, 0], [0.08, 0.42], [0.02, 0.86], [-0.06, 1.0], [-0.09, 0.6], [-0.1, 0]], wing: '#8fd8e6', wing2: '#c9f1f7', body: '#2fa86e', head: '#2fa86e', beak: '#222', tail: 'short', longBeak: true, freq: 40 },
  };
  /** u：一個單位幾個像素；f：翅膀張開多少（拍翅膀時一張一合）；dir 1 往右、-1 往左。 */
  function drawBird(id, px, py, u, f = 1, { dir = 1, rot = 0, alpha = 1, folded = false, red = 0 } = {}) {
    const S = SHAPE[id];
    ctx.save(); ctx.translate(px, py); ctx.scale(dir, 1); ctx.rotate(rot); ctx.globalAlpha = alpha;
    const half = S.bl * 0.7, CK = S.ck;
    const wingPath = (sgn, k) => {
      ctx.beginPath();
      S.w.forEach(([x, y], i) => { const X = x * u * CK, Y = -sgn * y * S.H * u * k; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
      ctx.closePath();
    };
    const fingers = (sgn, k) => {
      if (!S.fingers) return;
      ctx.strokeStyle = S.wing; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2.5, 0.1 * u);
      for (let i = 0; i < 5; i++) { const bx = (0.11 - i * 0.075) * u * CK, by = 0.64 * S.H * u * k, tx = (0.13 - i * 0.1) * u * CK, ty = (0.92 - i * 0.03) * S.H * u * k; ctx.beginPath(); ctx.moveTo(bx, -sgn * by); ctx.lineTo(tx, -sgn * ty); ctx.stroke(); }
    };
    const k = folded ? 0.2 : f;
    for (const sgn of [-1, 1]) { // -1：下面那片（離我們比較遠，畫暗一點）
      ctx.fillStyle = sgn < 0 ? S.wing : S.wing;
      wingPath(sgn, k); ctx.fill();
      if (S.wing2 && !folded) { ctx.save(); wingPath(sgn, k); ctx.clip(); ctx.fillStyle = S.wing2; ctx.globalAlpha = alpha * 0.55; ctx.fillRect(-0.04 * u * CK, -2 * u * S.H, 0.2 * u * CK, 4 * u * S.H); ctx.restore(); }
      fingers(sgn, k);
      if (red > 0) { ctx.save(); ctx.globalAlpha = red * 0.6; ctx.fillStyle = '#ff5a4a'; wingPath(sgn, k); ctx.fill(); ctx.restore(); }
    }
    // 尾巴
    ctx.fillStyle = id === 'albatross' ? '#e9e4da' : S.body;
    ctx.beginPath();
    if (S.tail === 'fan') { ctx.moveTo(-half * u * 0.8, 0); ctx.lineTo(-(half + 0.24) * u, -0.14 * u); ctx.quadraticCurveTo(-(half + 0.3) * u, 0, -(half + 0.24) * u, 0.14 * u); }
    else if (S.tail === 'long') { ctx.moveTo(-half * u * 0.8, -0.04 * u); ctx.lineTo(-(half + 0.62) * u, -0.03 * u); ctx.lineTo(-(half + 0.62) * u, 0.03 * u); ctx.lineTo(-half * u * 0.8, 0.04 * u); }
    else if (S.tail === 'fork') { ctx.moveTo(-half * u * 0.8, -0.04 * u); ctx.lineTo(-(half + 0.2) * u, -0.09 * u); ctx.lineTo(-(half + 0.08) * u, 0); ctx.lineTo(-(half + 0.2) * u, 0.09 * u); ctx.lineTo(-half * u * 0.8, 0.04 * u); }
    else { ctx.moveTo(-half * u * 0.8, -0.06 * u); ctx.lineTo(-(half + 0.1) * u, 0); ctx.lineTo(-half * u * 0.8, 0.06 * u); }
    ctx.closePath(); ctx.fill();
    if (S.tail === 'long') { ctx.strokeStyle = '#6b3b1c'; ctx.lineWidth = 1; for (let i = 1; i < 6; i++) { const x = -(half + i * 0.1) * u; ctx.beginPath(); ctx.moveTo(x, -0.03 * u); ctx.lineTo(x, 0.03 * u); ctx.stroke(); } }
    // 身體、頭、嘴
    ctx.fillStyle = S.body; ctx.beginPath(); ctx.ellipse(0, 0, half * u, 0.11 * u + 2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = S.head; ctx.beginPath(); ctx.arc(half * u * 0.92, 0, 0.09 * u + 2, 0, 7); ctx.fill();
    if (id === 'pheasant') { ctx.fillStyle = '#d8312a'; ctx.beginPath(); ctx.arc(half * u * 0.98, -0.03 * u, 0.03 * u + 1, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(half * u * 0.7, -0.08 * u - 1, 0.04 * u, 0.16 * u + 2); }
    ctx.fillStyle = S.beak; ctx.beginPath(); const bx = half * u * 0.92 + 0.06 * u + 1, bl = S.longBeak ? 0.3 * u : id === 'albatross' ? 0.16 * u : 0.08 * u;
    ctx.moveTo(bx, -0.03 * u - 1); ctx.lineTo(bx + bl, 0); ctx.lineTo(bx, 0.03 * u + 1); ctx.fill();
    ctx.fillStyle = '#10161f'; ctx.beginPath(); ctx.arc(half * u * 0.98, -0.035 * u - 1, Math.max(1.2, 0.018 * u), 0, 7); ctx.fill();
    ctx.restore();
  }
  /** 選鳥按鈕、收集卡上的小翅膀圖（SVG）。 */
  function wingSVG(id) {
    const S = SHAPE[id], u = 32, CK = S.ck, f = (v) => v.toFixed(1);
    const pts = (sgn) => S.w.map(([x, y]) => `${f(sgn * y * S.H * u)},${f(-x * u * CK)}`).join(' ');
    const fing = S.fingers ? [-1, 1].map((sgn) => [0, 1, 2, 3, 4].map((i) => `<line x1="${f(sgn * 0.64 * S.H * u)}" y1="${f(-(0.11 - i * 0.075) * u * CK)}" x2="${f(sgn * (0.99 - i * 0.035) * S.H * u)}" y2="${f(-(0.14 - i * 0.11) * u * CK)}" stroke="${S.wing}" stroke-width="3" stroke-linecap="round"/>`).join('')).join('') : '';
    const half = S.bl * 0.7 * u, tail = S.tail === 'long' ? 22 : S.tail === 'fan' ? 9 : 6;
    const tailEl = S.tail === 'fork' ? `<path d="M-3 ${f(half * 0.7)} L-7 ${f(half + 9)} L0 ${f(half + 4)} L7 ${f(half + 9)} L3 ${f(half * 0.7)}z" fill="${S.body}"/>` : S.tail === 'fan' ? `<path d="M-3 ${f(half * 0.7)} L-9 ${f(half + tail)} Q0 ${f(half + tail + 4)} 9 ${f(half + tail)} L3 ${f(half * 0.7)}z" fill="${S.body}"/>` : `<rect x="-2.5" y="${f(half * 0.6)}" width="5" height="${tail + 4}" rx="2" fill="${id === 'albatross' ? '#e9e4da' : S.body}"/>`;
    const bl = S.longBeak ? 12 : id === 'albatross' ? 8 : 5;
    return `<svg viewBox="-54 -30 108 62" aria-hidden="true">${tailEl}<polygon points="${pts(1)}" fill="${S.wing}"/><polygon points="${pts(-1)}" fill="${S.wing}"/>${fing}<ellipse cx="0" cy="0" rx="5" ry="${f(half)}" fill="${S.body}"/><circle cx="0" cy="${f(-half * 0.92)}" r="5" fill="${S.head}"/><path d="M-2 ${f(-half * 0.92 - 4)} L0 ${f(-half * 0.92 - 4 - bl)} L2 ${f(-half * 0.92 - 4)}z" fill="${S.beak}"/></svg>`;
  }

  // ---------- 玩法一：翅膀王牌飛行員 ----------
  const DT = 1 / 60;
  const VIEWH = { sea: 26, mountain: 136, forest: 16, city: 64 };   // 畫面上下看得到幾公尺
  const camera = { ppm: 10, x: 0, y: 0 };
  function camTarget() {
    const seg = segNow(), s = fl.s, ppm = ch / VIEWH[seg.kind];
    const y = seg.kind === 'sea' ? -4 : seg.kind === 'forest' ? -2.6 : -6;
    return { ppm, x: (s ? s.x : 0) - (cw * (narrow ? 0.26 : 0.3)) / ppm, y };
  }
  const X = (x) => (x - camera.x) * camera.ppm;
  const Y = (y) => ch - (y - camera.y) * camera.ppm;
  const birdU = () => clamp(ch * 0.075, 22, 46);
  function resetFlight(keepSeg = false) {
    if (!keepSeg) fl.seg = 0;
    Object.assign(fl, { s: M.startSeg(segNow()), result: null, demo: false, auto: false, mem: {}, circ: false, endT: 0, acc: 0, held: { btn: false, cv: false, key: false } });
    parts.length = 0; stopRoar();
    const t = camTarget(); Object.assign(camera, t);
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || fl.stage === 'fly' || !M.LEVELS[i]) return;
    ac(); fl.lv = i; fl.tries = 1; fl.fails = 0; fl.showCard = null; fl.stage = 'ready'; resetFlight(); pop(560, 0.1); renderPanel();
  }
  function scrollToStage() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startFlight(demo = false) {
    if (fl.stage === 'fly' || fl.stage === 'pick') return;
    ac(); resetFlight();
    fl.demo = !!demo; fl.showCard = null; fl.wrong = 0; fl.wrongPick = [];
    if (lvNow().relay) { fl.stage = 'pick'; if (fl.demo) setTimeout(() => { if (fl.demo && fl.stage === 'pick') pickBird(segNow().bird); }, 600); }
    else { fl.stage = 'fly'; tone('sine', 400, 800, 0.3, 0.08); chirp(); }
    renderPanel(); scrollToStage();
  }
  function retry() { if (fl.stage === 'fly') return; fl.tries++; fl.stage = 'ready'; startFlight(); }
  function demo() { if (fl.stage === 'fly') return; fl.stage = 'ready'; startFlight(true); }
  /** 接力：選這一段要誰來飛。選錯的鳥不會飛，隊長說為什麼。 */
  function pickBird(id) {
    if (fl.stage !== 'pick') return;
    ac(); const seg = segNow();
    if (id !== seg.bird) {
      if (!fl.wrongPick.includes(id)) { fl.wrongPick.push(id); fl.wrong++; }
      tone('sine', 300, 180, 0.3, 0.14); fl.note = id; renderPanel(); return;
    }
    fl.wrongPick = []; fl.note = null; fl.stage = 'fly'; fl.s = M.startSeg(seg); fl.mem = {}; fl.circ = false; fl.acc = 0;
    ding(); chirp(); floatText(`${L(BIRD[id].name)}！`, cw * 0.5, ch * 0.46); renderPanel();
  }
  function toggleCirc() {
    if (fl.stage !== 'fly' || fl.demo || segNow().kind !== 'mountain') return;
    ac(); if (!fl.circ && !M.thermalAt(segNow(), fl.s.x)) { tone('sine', 300, 220, 0.12, 0.06); return; }
    fl.circ = !fl.circ; pop(fl.circ ? 700 : 420, 0.08); if (fl.circ) tone('sine', 300, 900, 0.8, 0.05); updateFly(true);
  }
  function flapInput() { return fl.held.btn || fl.held.cv || fl.held.key; }
  function finish(r) {
    const seg = segNow(); fl.result = r; fl.endT = 0; stopRoar(); fl.fresh = null;
    fl.held = { btn: false, cv: false, key: false };
    const px = X(fl.s.x), py = Y(fl.s.y);
    if (r === 'ok') {
      if (lvNow().relay && fl.seg < lvNow().segs.length - 1) {
        // 接力棒交給下一隻
        confetti(px, py, 30); ding(); floatText(T('接力！', 'Relay!'), cw * 0.5, ch * 0.46);
        fl.seg++; fl.stage = 'pick'; fl.s = M.startSeg(segNow()); fl.mem = {}; fl.circ = false;
        Object.assign(camera, camTarget());
        if (fl.demo) setTimeout(() => { if (fl.demo && fl.stage === 'pick') pickBird(segNow().bird); }, 600);
        renderPanel(); return;
      }
      fl.stage = 'win'; confetti(px, py); ding(); setTimeout(ding, 260); chirp(); setTimeout(chirp, 400);
      fl.stars = M.stars(seg, fl.s, fl.wrong, !!lvNow().relay);
      floatText(T('過關！', 'Cleared!'), cw * 0.5, ch * 0.46);
      fl.newBest = false;
      if (!fl.demo) {
        if (!(starsOf[fl.lv] >= fl.stars)) { fl.newBest = true; starsOf[fl.lv] = fl.stars; save('kidsci-wingshape-stars', starsOf); }
        unlock(LEVEL_CARD[fl.lv]);
      }
    } else {
      fl.stage = 'fail'; fl.fails++;
      if (!fl.demo) { hints[fl.lv] = true; unlock('oops'); }
      const col = SHAPE[seg.bird].wing2;
      if (r === 'splash') { splashSnd(); for (let i = 0; i < 40; i++) puff(px + rnd(-20, 20), py, rnd(-140, 140), rnd(-320, -80), 'drop', rnd(2, 5), rnd(0.6, 1.2)); }
      else if (r === 'caught') { yip(); feathers(px - 10, py, '#c9945a', 14); boom(0.3); }
      else if (r === 'crash') { boom(0.4); feathers(px, py, col, 8); for (let i = 0; i < 16; i++) puff(px, py, rnd(-80, 80), rnd(-60, 0), 'dust', rnd(4, 9), rnd(0.8, 1.5)); }
      else if (r === 'tired') { tone('sine', 520, 160, 0.9, 0.12); for (let i = 0; i < 6; i++) puff(px + rnd(-8, 8), py - 14, rnd(-60, 60), rnd(-160, -60), 'sweat', rnd(2.5, 4), rnd(0.6, 1)); }
      else { tone('sine', 400, 200, 0.6, 0.12); }
      if (!reduce) shake = r === 'tired' || r === 'hungry' ? 0.1 : 0.35;
      floatText(r === 'tired' ? T('累垮了！', 'Worn out!') : r === 'splash' ? T('嘩啦！', 'Splash!') : r === 'caught' ? T('哎喲！', 'Ouch!') : r === 'hungry' ? T('好餓…', 'Still hungry…') : T('碰！', 'Bonk!'), cw * 0.5, ch * 0.46);
    }
    renderPanel();
  }
  let flapSnd = 0, lastBug = 0;
  function stepFly(dt) {
    stepParts(dt);
    const seg = segNow();
    if (fl.stage === 'fly') {
      let inp;
      if (fl.demo || fl.auto) inp = M.autopilot(fl.s, seg, fl.mem);
      else inp = { flap: flapInput(), circ: fl.circ };
      fl.acc += dt;
      const before = fl.s.bugs.length;
      while (fl.acc >= DT && fl.stage === 'fly') {
        fl.acc -= DT;
        const [ns, r] = M.step(fl.s, inp, DT, seg); fl.s = ns;
        if (!ns.circ && fl.circ && !fl.demo) fl.circ = false;
        if (r) { finish(r); break; }
      }
      const s = fl.s;
      if (s.bugs.length > before) { pop(900 + 40 * (s.bugs.length % 6), 0.08); lastBug = time; for (let i = 0; i < 10; i++) puff(X(s.x) + 20, Y(s.y), rnd(-90, 90), rnd(-90, 90), 'spark', rnd(1.5, 3), rnd(0.25, 0.5)); if (s.bugs.length === seg.need) { ding(); floatText(T('吃夠了！', 'Enough!'), cw * 0.5, ch * 0.46); } }
      if (fl.stage === 'fly') {
        const B = SHAPE[seg.bird];
        if (s.flap) { fl.phase += dt * B.freq; flapSnd -= dt; if (flapSnd <= 0) { flapSnd = Math.max(0.09, 2.4 / B.freq); whoosh(seg.bird === 'pheasant' ? 1.6 : seg.bird === 'eagle' ? 0.7 : 1); } }
        else fl.phase += (Math.round(fl.phase / Math.PI) * Math.PI - fl.phase) * Math.min(1, dt * 6);
        setRoar(s.ground ? 0 : 0.05 + 0.08 * (M.BIRDS[seg.bird].vx / 17), 300 + 40 * M.BIRDS[seg.bird].vx, 0.6);
        if (seg.kind === 'forest' && s.ground && Math.random() < dt * 8) puff(X(s.x) - 10, Y(0) - 2, rnd(-40, -10), rnd(-20, -5), 'dust', rnd(2, 4), rnd(0.3, 0.6));
      }
    } else if (fl.stage === 'fail') {
      fl.endT += dt;
      const s = fl.s, fy = M.floorAt(seg, s.x, s.t);
      if (fl.result !== 'caught' && s.y > fy - 1) fl.s = { ...s, y: Math.max(fy - 1, s.y - (6 + fl.endT * 18) * dt), x: s.x + (fl.result === 'splash' || fl.result === 'crash' ? 0 : 3 * dt) };
    } else if (fl.stage === 'win') fl.endT += dt;
    const t = camTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 5);
    camera.ppm += (t.ppm - camera.ppm) * k; camera.y += (t.y - camera.y) * k;
    camera.x = fl.stage === 'fly' || fl.stage === 'ready' || fl.stage === 'pick' ? t.x : camera.x + (t.x - camera.x) * k;
    updateFly();
  }

  // ---------- 畫：四種場景 ----------
  const CLOUDS = Array.from({ length: 9 }, (_, i) => ({ x: i * 173 % 900, y: 0.08 + (i * 37 % 30) / 100, w: 50 + (i * 53) % 70 }));
  function sky(top, low) { const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, top); g.addColorStop(1, low); ctx.fillStyle = g; ctx.fillRect(-20, -20, cw + 40, ch + 40); }
  function clouds(par, alpha = 0.85, col = '255,255,255') {
    ctx.fillStyle = `rgba(${col},${alpha})`;
    for (const c of CLOUDS) { const x = ((c.x - camera.x * camera.ppm * par + time * 6) % (cw + 200) + cw + 200) % (cw + 200) - 100, y = c.y * ch; for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 5, 0.7], [0.5, 4, 0.75]]) { ctx.beginPath(); ctx.ellipse(x + dx * c.w, y + dy, c.w * 0.5 * k, 12 * k, 0, 0, 7); ctx.fill(); } }
  }
  function hills(par, base, amp, col, seed = 1) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-10, ch + 10);
    for (let px = -10; px <= cw + 20; px += 16) { const wx = px + camera.x * camera.ppm * par; ctx.lineTo(px, base - amp * (0.5 + 0.3 * Math.sin(wx * 0.006 * seed) + 0.2 * Math.sin(wx * 0.017 + seed))); }
    ctx.lineTo(cw + 20, ch + 10); ctx.fill();
  }
  function finishFlag(x, y) {
    const px = X(x), py = Y(y);
    if (px < -40 || px > cw + 40) return;
    ctx.strokeStyle = '#eee'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py - 44); ctx.stroke();
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { ctx.fillStyle = (i + j) % 2 ? '#111' : '#fff'; ctx.fillRect(px + i * 6, py - 44 + j * 6 + Math.sin(time * 6 + i) * 1.5, 6, 6); }
  }
  function drawSea(seg) {
    sky('#5fb4e8', '#d8f0fb');
    ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(cw * 0.82, ch * 0.16, 26, 0, 7); ctx.fill();
    clouds(0.15);
    // 終點的小島
    const ix = X(seg.len + 24);
    if (ix < cw + 300) {
      ctx.fillStyle = '#7c6a55'; ctx.beginPath(); ctx.moveTo(ix - 120, Y(0)); ctx.quadraticCurveTo(ix - 60, Y(14), ix + 20, Y(13)); ctx.quadraticCurveTo(ix + 140, Y(12), ix + 220, Y(0)); ctx.fill();
      ctx.fillStyle = '#5aa05a'; ctx.beginPath(); ctx.ellipse(ix + 20, Y(12.5), 90, 12, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(ix - 30 + i * 16, Y(13) - 4 - (i % 2) * 3, 5, 3.5, 0, 0, 7); ctx.fill(); }
      finishFlag(seg.len, 1);
    }
    // 海浪上方被推起來的風（看得到的上升氣流）
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
    const x0 = Math.floor(camera.x / 9) * 9;
    for (let x = x0; x < camera.x + cw / camera.ppm + 9; x += 9) {
      const by = seg.swell * Math.sin(x * 0.45 - time * 2.2), up = (time * 1.2 + x * 0.13) % 1;
      const yy = by + seg.band[0] + up * (seg.band[1] - seg.band[0]);
      ctx.globalAlpha = Math.sin(up * Math.PI) * 0.8; ctx.beginPath(); ctx.moveTo(X(x) - 5, Y(yy) + 4); ctx.lineTo(X(x), Y(yy)); ctx.lineTo(X(x) + 5, Y(yy) + 4); ctx.stroke(); ctx.globalAlpha = 1;
    }
    // 海面
    const g = ctx.createLinearGradient(0, Y(8), 0, ch); g.addColorStop(0, '#2b8fcf'); g.addColorStop(1, '#0d3f73');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-10, ch + 10);
    for (let px = -10; px <= cw + 10; px += 4) ctx.lineTo(px, Y(M.seaAt(seg, camera.x + px / camera.ppm, fl.s ? fl.s.t : time)));
    ctx.lineTo(cw + 10, ch + 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let px = -10; px <= cw + 10; px += 4) { const h = M.seaAt(seg, camera.x + px / camera.ppm, fl.s ? fl.s.t : time); px > -10 ? ctx.lineTo(px, Y(h)) : ctx.moveTo(px, Y(h)); }
    ctx.stroke();
    // 大浪：浪頭的白色泡沫和提示
    for (const b of seg.big) {
      const px = X(b); if (px < -60 || px > cw + 60) continue;
      ctx.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(px - 6 + i * 3 + Math.sin(time * 5 + i) * 2, Y(seg.bigH + 0.2) + Math.sin(time * 7 + i) * 2, 3 + (i % 3), 0, 7); ctx.fill(); }
      if (fl.s && b > fl.s.x) label(T('🌊 大浪！', '🌊 Big wave!'), px, Y(seg.bigH + 2.4), { size: narrow ? 13 : 15, color: '#fff3d6' });
      if ((hints[fl.lv] || fl.demo) && fl.s && b > fl.s.x) { const d = ((seg.bigH + 1.2 - 5.2) / M.BIRDS.albatross.climb + 0.45) * M.BIRDS.albatross.vx; const hx = X(b - d); ctx.setLineDash([8, 6]); ctx.strokeStyle = 'rgba(255,170,70,.95)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(hx, Y(1.5)); ctx.lineTo(hx, Y(seg.bigH + 3)); ctx.stroke(); ctx.setLineDash([]); label(T('從這裡拍', 'Flap here'), hx, Y(seg.bigH + 3.8), { size: 12, color: '#ffc58a' }); }
    }
  }
  function drawMountain(seg) {
    sky('#7fb6e6', '#f7dcb4');
    clouds(0.1, 0.6);
    hills(0.25, ch * 0.62, ch * 0.32, '#9db4cc', 1.3);
    hills(0.45, ch * 0.78, ch * 0.3, '#7d97ad', 0.8);
    // 熱氣流
    for (const th of seg.thermals) {
      const x0 = X(th.x - th.w / 2), x1 = X(th.x + th.w / 2); if (x1 < -40 || x0 > cw + 40) continue;
      const inside = fl.s && Math.abs(fl.s.x - th.x) <= th.w / 2;
      const gy = Y(M.groundAt(seg, th.x)), ty = Y(th.top);
      const g = ctx.createLinearGradient(0, gy, 0, ty); g.addColorStop(0, `rgba(255,190,110,${inside ? 0.38 : 0.22})`); g.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0 + 6, gy); ctx.lineTo(x0 - 8, ty); ctx.lineTo(x1 + 8, ty); ctx.lineTo(x1 - 6, gy); ctx.fill();
      ctx.strokeStyle = `rgba(255,236,200,${inside ? 0.75 : 0.45})`; ctx.lineWidth = 2;
      for (let k = 0; k < 4; k++) { const bx = mix(x0, x1, (k + 0.5) / 4); ctx.beginPath(); for (let py = gy; py > ty; py -= 6) ctx.lineTo(bx + 5 * Math.sin(py * 0.06 + time * 4 + k), py); ctx.stroke(); }
      for (let k = 0; k < 8; k++) { const f = (time * 0.35 + k / 8) % 1, py = mix(gy, ty, f), bx = mix(x0, x1, (k * 0.37) % 1) + 8 * Math.sin(time * 2 + k); ctx.fillStyle = `rgba(255,250,230,${0.7 * Math.sin(f * Math.PI)})`; ctx.beginPath(); ctx.arc(bx, py, 2.5, 0, 7); ctx.fill(); }
      // 頂上的積雲
      ctx.fillStyle = 'rgba(255,255,255,.95)'; const cx = (x0 + x1) / 2;
      for (const [dx, dy, r] of [[0, -10, 22], [-22, -2, 16], [22, -2, 17], [-38, 4, 11], [38, 4, 11]]) { ctx.beginPath(); ctx.arc(cx + dx, ty - 8 + dy, r, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(210,220,235,.9)'; ctx.fillRect(cx - 46, ty, 92, 6);
      label(T('↑ 熱氣流 ↑', '↑ Thermal ↑'), cx, mix(gy, ty, 0.55), { size: narrow ? 12 : 14, color: '#fff3d6' });
      // 一起繞圈的小老鷹
      const a = time * 1.6 + th.x; drawBird('eagle', cx + Math.cos(a) * 22, mix(gy, ty, 0.78) + Math.sin(a) * 6, birdU() * 0.45, 1, { dir: Math.sin(a) > 0 ? -1 : 1, alpha: 0.75 });
      // 爬到這條線再走（失敗過才出現）
      if ((hints[fl.lv] || fl.demo) && fl.s && fl.s.x < th.x + th.w / 2) {
        const need = Math.min(th.top - 1, M.neededHeight(seg, th.x + th.w / 2)), ny = Y(need);
        ctx.setLineDash([8, 6]); ctx.strokeStyle = 'rgba(255,170,70,.95)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0 - 20, ny); ctx.lineTo(x1 + 60, ny); ctx.stroke(); ctx.setLineDash([]);
        label(T('爬到這條線再走', 'Climb to here, then go'), x1 + 30, ny - 12, { size: 12, color: '#ffc58a' });
      }
    }
    // 地面
    const g = ctx.createLinearGradient(0, Y(100), 0, ch); g.addColorStop(0, '#8a7a62'); g.addColorStop(1, '#4f4536');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-10, ch + 10);
    for (let px = -10; px <= cw + 10; px += 5) ctx.lineTo(px, Y(M.groundAt(seg, camera.x + px / camera.ppm)));
    ctx.lineTo(cw + 10, ch + 10); ctx.fill();
    ctx.strokeStyle = '#6aa35a'; ctx.lineWidth = 4; ctx.beginPath();
    for (let px = -10; px <= cw + 10; px += 5) { const y = Y(M.groundAt(seg, camera.x + px / camera.ppm)); px > -10 ? ctx.lineTo(px, y) : ctx.moveTo(px, y); }
    ctx.stroke();
    // 小樹
    for (let x = Math.floor(camera.x / 23) * 23; x < camera.x + cw / camera.ppm; x += 23) { const h = M.groundAt(seg, x + 7); if (h > 40) continue; const px = X(x + 7), py = Y(h); ctx.fillStyle = '#3f7a4a'; ctx.beginPath(); ctx.moveTo(px, py - 16); ctx.lineTo(px - 6, py); ctx.lineTo(px + 6, py); ctx.fill(); }
    // 山頂的家
    const nx = X(seg.len - 4), ny = Y(M.groundAt(seg, seg.len - 4));
    if (nx < cw + 60) {
      ctx.fillStyle = '#7a5530'; ctx.beginPath(); ctx.ellipse(nx, ny - 4, 22, 8, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#5a3c20'; ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(nx - 22 + i * 7, ny - 8); ctx.lineTo(nx - 16 + i * 7, ny); ctx.stroke(); }
      for (const dx of [-7, 7]) { ctx.fillStyle = '#f4ece0'; ctx.beginPath(); ctx.arc(nx + dx, ny - 12 + Math.sin(time * 6 + dx) * 1.5, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#f2b632'; ctx.beginPath(); ctx.moveTo(nx + dx + 4, ny - 13); ctx.lineTo(nx + dx + 9, ny - 12); ctx.lineTo(nx + dx + 4, ny - 10); ctx.fill(); }
      label(T('家', 'Home'), nx, ny - 30, { size: 13, color: '#fff3d6' });
    }
  }
  const FOX_COL = '#e2772e';
  function drawFox(px, py, jump, open) {
    ctx.save(); ctx.translate(px, py - jump);
    ctx.fillStyle = FOX_COL; ctx.beginPath(); ctx.ellipse(0, -10, 20, 9, jump ? -0.5 : 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-22, -12 + (jump ? 6 : 0), 14, 5, jump ? 0.5 : -0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-33, -14 + (jump ? 10 : 0), 5, 3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = FOX_COL; ctx.beginPath(); ctx.arc(16, -20 - (jump ? 8 : 0), 9, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10, -26 - (jump ? 8 : 0)); ctx.lineTo(12, -38 - (jump ? 8 : 0)); ctx.lineTo(17, -27 - (jump ? 8 : 0)); ctx.fill();
    ctx.beginPath(); ctx.moveTo(17, -27 - (jump ? 8 : 0)); ctx.lineTo(22, -37 - (jump ? 8 : 0)); ctx.lineTo(23, -24 - (jump ? 8 : 0)); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(18, -16 - (jump ? 8 : 0)); ctx.lineTo(31, -17 - (jump ? 8 : 0) + (open ? 4 : 0)); ctx.lineTo(20, -12 - (jump ? 8 : 0)); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(19, -22 - (jump ? 8 : 0), 1.8, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(31, -17 - (jump ? 8 : 0), 2, 0, 7); ctx.fill();
    ctx.restore();
  }
  function grass(px, py, h, col = '#4f9a3e') { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(px - 30, py); for (let i = 0; i <= 10; i++) { const x = px - 30 + i * 6; ctx.lineTo(x + 3, py - h * (0.7 + 0.3 * Math.sin(i * 2.3)) + Math.sin(time * 2 + i) * 2); ctx.lineTo(x + 6, py); } ctx.fill(); }
  function drawForest(seg) {
    sky('#8fd0f2', '#f2f7dc');
    clouds(0.12);
    hills(0.2, ch * 0.7, ch * 0.25, '#9ccf8a', 1.1);
    // 遠方的樹
    ctx.fillStyle = '#5f9e55';
    for (let i = -1; i < 12; i++) { const wx = Math.floor(camera.x * camera.ppm * 0.5 / 90) * 90 + i * 90, px = wx - camera.x * camera.ppm * 0.5, py = Y(0) - 26; ctx.beginPath(); ctx.arc(px, py - 30, 26 + (i * 7 % 11), 0, 7); ctx.fill(); ctx.fillRect(px - 4, py - 10, 8, 36); }
    // 地面
    ctx.fillStyle = '#7cc25e'; ctx.fillRect(-10, Y(0), cw + 20, ch);
    ctx.fillStyle = '#6aae4e'; ctx.fillRect(-10, Y(0) + 6, cw + 20, ch);
    // 終點的樹叢
    const bx = X(seg.len + 6);
    if (bx < cw + 120) { ctx.fillStyle = '#2f7a3a'; for (const [dx, dy, r] of [[0, -30, 34], [-32, -18, 24], [32, -16, 26], [10, -56, 22]]) { ctx.beginPath(); ctx.arc(bx + dx, Y(0) + dy, r, 0, 7); ctx.fill(); } ctx.fillStyle = '#e8566b'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(bx - 30 + i * 12, Y(0) - 30 - (i % 3) * 12, 3, 0, 7); ctx.fill(); } finishFlag(seg.len, 0); }
    // 狐狸
    for (const f of seg.foxes) {
      const px = X(f); if (px < -60 || px > cw + 60) continue;
      const d = fl.s ? f - fl.s.x : 99, near = d < seg.see && d > -seg.foxR;
      const jumping = fl.s && Math.abs(fl.s.x - f) < 6 && fl.stage === 'fly';
      const got = fl.stage === 'fail' && fl.result === 'caught' && Math.abs(fl.s.x - f) < 6;
      const jump = got ? 26 * camera.ppm / 12 : jumping ? Math.sin(clamp((6 - Math.abs(fl.s.x - f)) / 6, 0, 1) * Math.PI / 2) * seg.foxH * camera.ppm : 0;
      if (near || jumping || got) drawFox(px, Y(0) + 4, jump, jumping || got);
      else { ctx.fillStyle = FOX_COL; ctx.beginPath(); ctx.moveTo(px + 10, Y(0) - 10); ctx.lineTo(px + 13, Y(0) - 24); ctx.lineTo(px + 18, Y(0) - 12); ctx.moveTo(px + 18, Y(0) - 12); ctx.lineTo(px + 23, Y(0) - 23); ctx.lineTo(px + 25, Y(0) - 10); ctx.fill(); }
      grass(px + 6, Y(0) + 2, 24);
      if (near && d > 0 && fl.stage === 'fly') { const k = 0.6 + 0.4 * Math.sin(time * 12); label('！', px + 14, Y(0) - 46 - 4 * k, { size: 28, color: '#ffde4a', weight: 900 }); }
      if ((hints[fl.lv] || fl.demo) && d > 0) { const a = X(f - 15), b = X(f - 7); ctx.fillStyle = 'rgba(255,150,60,.55)'; ctx.fillRect(a, Y(0) - 3, b - a, 6); label(T('在這裡起跳', 'Jump here'), (a + b) / 2, Y(0) + 16, { size: 12, color: '#ffe2c2' }); }
    }
    for (let x = Math.floor(camera.x / 13) * 13; x < camera.x + cw / camera.ppm + 13; x += 13) if (!seg.foxes.some((f) => Math.abs(f - x) < 6)) grass(X(x), Y(0) + 3, 10 + (x * 7 % 9), '#5ea84a');
  }
  function drawCity(seg) {
    sky('#2f2a6b', '#ff9e6b');
    ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(cw * 0.78, ch * 0.72, 34, 0, 7); ctx.fill();
    clouds(0.1, 0.35, '255,210,200');
    // 遠方的大樓
    for (const [par, col, hmin, hvar] of [[0.25, '#4a3f78', 0.25, 0.25], [0.5, '#3a3166', 0.12, 0.18]]) {
      ctx.fillStyle = col;
      const step = 46, off = camera.x * camera.ppm * par;
      for (let i = -1; i < cw / step + 2; i++) { const id = Math.floor(off / step) + i, px = id * step - off, h = ch * (hmin + hvar * ((id * 7919 % 97) / 97)); ctx.fillRect(px, Y(seg.roof) - h, step - 6, h + 40); ctx.fillStyle = 'rgba(255,220,140,.5)'; for (let w = 0; w < 6; w++) if ((id * 31 + w * 7) % 3 === 0) ctx.fillRect(px + 6 + (w % 3) * 12, Y(seg.roof) - h + 10 + Math.floor(w / 3) * 18, 6, 8); ctx.fillStyle = col; }
    }
    // 屋頂
    ctx.fillStyle = '#5b3a4a'; ctx.fillRect(-10, Y(seg.roof), cw + 20, ch);
    ctx.fillStyle = '#8a4b4e'; const step = 70;
    for (let i = -1; i < cw / step + 2; i++) { const id = Math.floor(camera.x * camera.ppm / step) + i, px = id * step - camera.x * camera.ppm; ctx.beginPath(); ctx.moveTo(px, Y(seg.roof) + 2); ctx.lineTo(px + 30, Y(seg.roof) - 14); ctx.lineTo(px + 60, Y(seg.roof) + 2); ctx.fill(); if (id % 3 === 0) { ctx.fillRect(px + 40, Y(seg.roof) - 22, 8, 16); } }
    finishFlag(seg.len, seg.roof);
    // 小蟲
    for (let i = 0; i < seg.bugs.length; i++) {
      if (fl.s && fl.s.bugs.includes(i)) continue;
      const [bx, by] = M.bugPos(seg, i, fl.s ? fl.s.t : time), px = X(bx), py = Y(by);
      if (px < -20 || px > cw + 20) continue;
      ctx.fillStyle = 'rgba(255,236,120,.28)'; ctx.beginPath(); ctx.arc(px, py, 8, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(230,240,255,.8)'; const fl2 = Math.sin(time * 40 + i) * 3; ctx.beginPath(); ctx.ellipse(px - 3, py - 3, 4, 1.4 + Math.abs(fl2) * 0.3, -0.7 + fl2 * 0.1, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(px + 3, py - 3, 4, 1.4 + Math.abs(fl2) * 0.3, 0.7 - fl2 * 0.1, 0, 7); ctx.fill();
      ctx.fillStyle = '#1d1a24'; ctx.beginPath(); ctx.ellipse(px, py, 4.2, 1.8, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#1d1a24'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px + 4, py); ctx.lineTo(px + 8, py + 1); ctx.stroke();
    }
  }
  function drawFly() {
    const seg = segNow(), s = fl.s;
    screen();
    if (seg.kind === 'sea') drawSea(seg); else if (seg.kind === 'mountain') drawMountain(seg); else if (seg.kind === 'forest') drawForest(seg); else drawCity(seg);
    // 鳥
    if (s) {
      const B = SHAPE[seg.bird], u = birdU() * (seg.bird === 'pheasant' ? 1.4 : 1);
      let px = X(s.x), py = Y(s.y) - (s.ground ? 0.08 * u + 4 : 0), dir = 1, alpha = 1;
      const fy = Y(M.floorAt(seg, s.x, s.t));
      // 影子
      if (seg.kind !== 'city' || s.y < 30) { const k = clamp(1 - (fy - py) / (ch * 0.6), 0.15, 1); ctx.fillStyle = `rgba(0,0,0,${0.22 * k})`; ctx.beginPath(); ctx.ellipse(px, fy + 2, u * 0.5 * k, 4 * k, 0, 0, 7); ctx.fill(); }
      if (s.circ) { const a = time * 3.2; px += Math.cos(a) * u * 0.7; py += Math.sin(a) * u * 0.22; dir = Math.sin(a) > 0 ? -1 : 1; }
      const flapping = s.flap && fl.stage === 'fly';
      const f = flapping ? 0.3 + 0.7 * Math.abs(Math.cos(fl.phase)) : fl.stage === 'pick' ? 0.92 + 0.08 * Math.sin(time * 3) : 1;
      const tilt = fl.stage === 'fail' ? (fl.result === 'tired' ? 0.4 + Math.sin(time * 9) * 0.1 : 0.9) : clamp(-s.vy * 0.05, -0.45, 0.45);
      if (fl.stage === 'pick') alpha = 0.35 + 0.15 * Math.sin(time * 4);
      if (fl.stage === 'fail' && fl.result === 'splash') alpha = Math.max(0, 1 - fl.endT * 0.8);
      if (!(fl.stage === 'fail' && fl.result === 'caught' && fl.endT > 0.4)) drawBird(seg.bird, px, py, u, f, { dir, rot: tilt * dir, alpha, folded: s.ground && fl.stage !== 'pick', red: fl.stage === 'fail' ? Math.max(0, 1 - fl.endT) : 0 });
      if (s.ground && fl.stage !== 'pick') { ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 2; const step = Math.sin(time * 22) * 5; ctx.beginPath(); ctx.moveTo(px, py + 4); ctx.lineTo(px + step, Y(0)); ctx.moveTo(px, py + 4); ctx.lineTo(px - step, Y(0)); ctx.stroke(); }
      if (fl.stage === 'pick') label('？', px, py - u * 0.9, { size: 30, color: '#fff3d6', weight: 900 });
      if (s.circ) label(T('🌀 繞圈爬升中', '🌀 Circling up'), X(s.x), Y(s.y) - u * 1.1, { size: 13, color: '#fff3d6' });
      if (fl.stage === 'fail' && fl.result === 'tired') label('💦', px + 18, py - 22, { size: 22 });
    }
    drawParts();
    hud(seg);
    if (fl.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🪽 起飛！」', 'Press “🪽 Take off!”'), cw * 0.5, ch * 0.5, { size: narrow ? 16 : 19, color: `rgba(255,243,214,${0.6 + 0.4 * k})` }); }
  }
  function hud(seg) {
    flat();
    const s = fl.s; if (!s) return;
    const bw = narrow ? 76 : 100, x0 = 10, y0 = 10;
    // 體力
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, bw + 16, 40, 10); ctx.fill();
    ctx.font = "800 12px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#cfe3f1'; ctx.fillText(T('體力', 'Energy'), x0 + 8, y0 + 12);
    ctx.fillStyle = '#0b1626'; ctx.beginPath(); ctx.roundRect(x0 + 8, y0 + 22, bw, 10, 5); ctx.fill();
    const blink = s.st < 0.25 && fl.stage === 'fly' ? 0.5 + 0.5 * Math.sin(time * 14) : 1;
    ctx.fillStyle = s.st > 0.5 ? '#5be28a' : s.st > 0.25 ? '#ffc34d' : `rgba(255,107,90,${blink})`;
    ctx.beginPath(); ctx.roundRect(x0 + 8, y0 + 22, Math.max(2, bw * s.st), 10, 5); ctx.fill();
    if (s.flap && fl.stage === 'fly') { ctx.fillStyle = '#ffb45c'; ctx.textAlign = 'right'; ctx.fillText('−', x0 + bw + 8, y0 + 12); }
    // 進度
    const lv = lvNow(), px0 = x0 + bw + 26, px1 = cw - 60, py = y0 + 20;
    if (px1 - px0 > 60) {
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(px0, py); ctx.lineTo(px1, py); ctx.stroke();
      const n = lv.segs.length, frac = (fl.seg + clamp(s.x / seg.len, 0, 1)) / n;
      ctx.strokeStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(px0, py); ctx.lineTo(mix(px0, px1, frac), py); ctx.stroke();
      if (n > 1) lv.segs.forEach((sg, i) => { label(KIND[sg.kind].ico, mix(px0, px1, (i + 0.5) / n), py + 14, { size: 12 }); });
      label('🏁', px1 + 8, py, { size: 14 });
      drawBird(seg.bird, mix(px0, px1, frac), py, 13, 1);
    }
    // 關卡名稱
    const title = lv.relay ? `${L(LEVEL_TEXT[fl.lv].name)}・${fl.seg + 1}/4 ${L(KIND[seg.kind].short)}` : `${T(`第 ${fl.lv + 1} 關`, `Level ${fl.lv + 1}`)}・${L(LEVEL_TEXT[fl.lv].name)}`;
    label(title, cw / 2, y0 + 58, { size: narrow ? 13 : 15 });
    if (seg.kind === 'city') label(`🦟 ${s.bugs.length} / ${seg.need}`, cw / 2, y0 + 80, { size: narrow ? 14 : 16, color: s.bugs.length >= seg.need ? '#7dffa6' : '#fff3d6' });
    if (fl.demo) label(T('👀 隊長示範中', '👀 Captain’s demo'), cw / 2, ch - 24, { size: 13, color: '#bff3ff' });
  }

  // ---------- 玩法二：造一隻會飛的鳥 ----------
  function pickPart(slot, id) {
    if (bd.stage === 'test') return;
    ac(); bd.pick[slot] = id; bd.stage = 'pick'; bd.result = null; bd.last = id; pop(560 + M.SLOTS.indexOf(slot) * 60, 0.09); renderPanel();
  }
  function testFly() {
    if (bd.stage === 'test' || M.testFlight(bd.pick) === 'missing') return;
    ac(); bd.result = M.testFlight(bd.pick); bd.stage = 'test'; bd.t = 0; bd.fx = {}; parts.length = 0; tone('sine', 400, 800, 0.3, 0.08); chirp(); renderPanel(); scrollToStage();
  }
  function endTest() {
    bd.stage = 'result'; bd.fresh = null;
    const r = bd.result;
    if (!reports.includes(r) && r !== 'ok') { reports.push(r); bd.fresh = r; }
    if (r === 'ok') { if (!bsave.ok) bd.fresh = 'ok'; bsave.ok = true; }
    bsave.tested = true; bsave.found = reports; save('kidsci-wingshape-build', bsave);
    if (r === 'ok') { ding(); setTimeout(ding, 240); chirp(); setTimeout(chirp, 300); } else tone('sine', 360, 180, 0.5, 0.12);
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) setTimeout(() => $('#bresult')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }), 60);
  }
  /** 側面的鳥（給工作台和試飛用）。k：大小；wing：翅膀角度（-1 往下到 1 往上）。 */
  function sideBird(x, y, k, p, { wing = 0, rot = 0, xray = false, kink = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const fea = p.feather, body = '#5aa0d8', belly = '#cfe7f7';
    const teeth = p.mouth === 'teeth';
    // 尾巴
    ctx.fillStyle = '#3f7cb0'; ctx.beginPath(); ctx.moveTo(-0.55 * k, -0.05 * k); ctx.lineTo(-1.05 * k, -0.18 * k); ctx.lineTo(-1.05 * k, 0.08 * k); ctx.lineTo(-0.55 * k, 0.12 * k); ctx.fill();
    // 身體
    ctx.globalAlpha = xray ? 0.42 : 1;
    ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, 0, 0.62 * k, 0.36 * k, 0, 0, 7); ctx.fill();
    ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(0.08 * k, 0.14 * k, 0.48 * k, 0.2 * k, 0, 0, 7); ctx.fill();
    // 頭
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(0.66 * k, -0.28 * k, 0.24 * k, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
    if (teeth) {
      ctx.fillStyle = '#c98f6a'; ctx.beginPath(); ctx.moveTo(0.78 * k, -0.4 * k); ctx.lineTo(1.38 * k, -0.28 * k); ctx.lineTo(1.36 * k, -0.08 * k); ctx.lineTo(0.78 * k, -0.06 * k); ctx.fill();
      ctx.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { const tx = 0.86 * k + i * 0.08 * k; ctx.beginPath(); ctx.moveTo(tx, -0.2 * k); ctx.lineTo(tx + 0.03 * k, -0.13 * k); ctx.lineTo(tx + 0.06 * k, -0.2 * k); ctx.fill(); }
      ctx.strokeStyle = '#7a4b2e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0.8 * k, -0.2 * k); ctx.lineTo(1.36 * k, -0.19 * k); ctx.stroke();
    } else if (p.mouth === 'beak') { ctx.fillStyle = '#f4c04a'; ctx.beginPath(); ctx.moveTo(0.84 * k, -0.36 * k); ctx.lineTo(1.18 * k, -0.27 * k); ctx.lineTo(0.84 * k, -0.18 * k); ctx.fill(); }
    else { ctx.setLineDash([4, 4]); ctx.strokeStyle = '#ffffffaa'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(1.0 * k, -0.27 * k, 0.12 * k, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0.72 * k, -0.34 * k, 0.07 * k, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0.74 * k, -0.34 * k, 0.035 * k, 0, 7); ctx.fill();
    // 透視：身體裡面
    if (xray) {
      // 龍骨突和飛行肌
      if (p.chest === 'keel') { ctx.fillStyle = '#d9534f'; ctx.beginPath(); ctx.ellipse(0.22 * k, 0.12 * k, 0.26 * k, 0.17 * k, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#f4ead8'; ctx.beginPath(); ctx.moveTo(-0.1 * k, 0.18 * k); ctx.quadraticCurveTo(0.2 * k, 0.5 * k, 0.48 * k, 0.2 * k); ctx.lineTo(0.4 * k, 0.16 * k); ctx.quadraticCurveTo(0.2 * k, 0.36 * k, 0, 0.14 * k); ctx.fill(); }
      else if (p.chest === 'flat') { ctx.fillStyle = '#d9534f'; ctx.beginPath(); ctx.ellipse(0.22 * k, 0.15 * k, 0.15 * k, 0.07 * k, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#f4ead8'; ctx.fillRect(-0.06 * k, 0.2 * k, 0.52 * k, 0.04 * k); }
      // 肺和氣囊
      if (p.breath) {
        ctx.fillStyle = '#f08aa0'; ctx.beginPath(); ctx.ellipse(0.12 * k, -0.12 * k, 0.15 * k, 0.08 * k, -0.2, 0, 7); ctx.fill();
        if (p.breath === 'airsac') {
          ctx.fillStyle = 'rgba(150,220,255,.75)';
          for (const [ax, ay, r] of [[-0.25, -0.08, 0.13], [-0.4, 0.06, 0.12], [0.42, -0.06, 0.09], [-0.12, 0.08, 0.1]]) { ctx.beginPath(); ctx.arc(ax * k, ay * k, r * k * (1 + 0.08 * Math.sin(time * 3)), 0, 7); ctx.fill(); }
          // 單向的箭頭
          const f = (time * 0.6) % 1; ctx.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) { const u2 = (f + i / 3) % 1, ax = mix(-0.02, 0.26, u2) * k, ay = (-0.12 + Math.sin(u2 * 3) * 0.02) * k; ctx.beginPath(); ctx.moveTo(ax + 0.04 * k, ay); ctx.lineTo(ax - 0.02 * k, ay - 0.03 * k); ctx.lineTo(ax - 0.02 * k, ay + 0.03 * k); ctx.fill(); }
        } else { const f = Math.sin(time * 2.5); ctx.fillStyle = '#ffffff'; const ax = (0.12 + 0.12 * f) * k, ay = -0.12 * k, d = f > 0 ? 1 : -1; ctx.beginPath(); ctx.moveTo(ax + d * 0.04 * k, ay); ctx.lineTo(ax - d * 0.02 * k, ay - 0.03 * k); ctx.lineTo(ax - d * 0.02 * k, ay + 0.03 * k); ctx.fill(); }
      }
      // 砂囊和小石頭
      if (p.mouth === 'beak') { ctx.fillStyle = '#b5703f'; ctx.beginPath(); ctx.ellipse(-0.12 * k, 0.14 * k, 0.1 * k, 0.08 * k, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ddd'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc((-0.16 + i * 0.03) * k, (0.13 + (i % 2) * 0.03) * k, 0.012 * k + 1, 0, 7); ctx.fill(); } }
    }
    // 翅膀（側面看）：根部在肩膀，往後上方伸出去
    ctx.save(); ctx.translate(0.1 * k, -0.18 * k); ctx.rotate(-0.25 - wing * 0.9);
    const wl = 1.05 * k, wh = 0.3 * k;
    if (fea === 'down') { ctx.fillStyle = '#e8eef6'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-i * 0.1 * k, Math.sin(i * 1.7) * 0.04 * k, 0.1 * k, 0, 7); ctx.fill(); } }
    else {
      ctx.fillStyle = fea ? '#2f6ea3' : 'rgba(255,255,255,.12)';
      ctx.beginPath(); ctx.moveTo(0, -0.06 * k); ctx.quadraticCurveTo(-wl * 0.5, -wh * 0.8, -wl, -0.02 * k); ctx.lineTo(-wl * 0.95, 0.05 * k); ctx.quadraticCurveTo(-wl * 0.5, wh * 0.4, 0, 0.1 * k); ctx.fill();
      if (fea) { // 一根根飛羽
        ctx.strokeStyle = fea === 'loose' ? '#2f6ea3' : '#1f4f78'; ctx.lineWidth = 2;
        for (let i = 0; i < 8; i++) { const fx = -0.25 * k - i * 0.09 * k; ctx.beginPath(); ctx.moveTo(fx, 0.04 * k); ctx.lineTo(fx - 0.12 * k, (0.16 + (fea === 'loose' ? Math.sin(i * 2.1 + time * 6) * 0.05 : 0)) * k); ctx.stroke(); }
        if (fea === 'loose') { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const gx = -0.3 * k - i * 0.17 * k; ctx.beginPath(); ctx.moveTo(gx, -0.05 * k); ctx.lineTo(gx - 0.02 * k, 0.1 * k); ctx.stroke(); } }
      } else { ctx.setLineDash([5, 4]); ctx.strokeStyle = '#ffffffaa'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); }
    }
    // 翅膀裡的骨頭
    if (xray || kink) {
      ctx.strokeStyle = p.bone ? '#fff3d6' : 'rgba(255,255,255,.5)'; ctx.lineWidth = Math.max(3, 0.05 * k); ctx.lineCap = 'round';
      if (!p.bone) ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-0.42 * k, -0.06 * k + kink * 0.18 * k); ctx.lineTo(-0.8 * k, -0.02 * k); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
    // 腳
    ctx.strokeStyle = '#e89a3c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0.05 * k, 0.33 * k); ctx.lineTo(0.08 * k, 0.5 * k); ctx.lineTo(0.18 * k, 0.52 * k); ctx.moveTo(-0.1 * k, 0.33 * k); ctx.lineTo(-0.08 * k, 0.5 * k); ctx.lineTo(0.02 * k, 0.52 * k); ctx.stroke();
    ctx.restore();
  }
  /** 放大鏡泡泡：骨頭切面、羽毛放大。 */
  function bubble(cx, cy, r, title, draw) {
    ctx.save();
    ctx.fillStyle = 'rgba(8,24,44,.92)'; ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r - 2, 0, 7); ctx.clip(); draw(cx, cy, r); ctx.restore();
    label(title, cx, cy + r + 11, { size: narrow ? 11 : 12, color: '#cfe9f1' });
  }
  function drawBench() {
    screen();
    ctx.fillStyle = '#0d2a4a'; ctx.fillRect(-20, -20, cw + 40, ch + 40);
    ctx.strokeStyle = 'rgba(148,223,225,.12)'; ctx.lineWidth = 1; for (let x = 0; x < cw; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch); ctx.stroke(); } for (let y = 0; y < ch; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke(); }
    const k = Math.min(cw * 0.26, ch * 0.36), bx = cw * 0.58, by = ch * 0.5, p = bd.pick;
    sideBird(bx, by, k, p, { wing: 0.15 * Math.sin(time * 1.5), xray: true });
    const r = clamp(Math.min(cw, ch) * 0.11, 30, 54);
    const tag = (slot) => `${SLOT_TEXT[slot].ico} ${p[slot] ? L(PART_TEXT[p[slot]].name) : '？'}`;
    // 骨頭切面
    bubble(r + 12, r + 14, r, tag('bone'), (cx, cy, rr) => {
      if (!p.bone) { label('?', cx, cy, { size: 26, color: '#94dfe1' }); return; }
      ctx.fillStyle = '#f4ead8'; ctx.beginPath(); ctx.arc(cx, cy, rr * 0.7, 0, 7); ctx.fill();
      if (p.bone !== 'solid') { ctx.fillStyle = '#0b1e33'; ctx.beginPath(); ctx.arc(cx, cy, rr * 0.58, 0, 7); ctx.fill(); }
      if (p.bone === 'strut') { ctx.strokeStyle = '#f4ead8'; ctx.lineWidth = 2.5; for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.3; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * rr * 0.58, cy + Math.sin(a) * rr * 0.58); ctx.lineTo(cx + Math.cos(a + 2.2) * rr * 0.58, cy + Math.sin(a + 2.2) * rr * 0.58); ctx.stroke(); } }
    });
    // 羽毛放大
    bubble(r + 12, ch - r - 44, r, tag('feather'), (cx, cy, rr) => {
      if (!p.feather) { label('?', cx, cy, { size: 26, color: '#94dfe1' }); return; }
      if (p.feather === 'down') { ctx.strokeStyle = '#e8eef6'; ctx.lineWidth = 1.5; for (let i = 0; i < 18; i++) { const a = i * 0.35; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo(cx + Math.cos(a) * rr * 0.5, cy + Math.sin(a) * rr * 0.2, cx + Math.cos(a) * rr * 0.85, cy + Math.sin(a) * rr * 0.85); ctx.stroke(); } return; }
      ctx.strokeStyle = '#cfe7f7'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - rr, cy + rr * 0.6); ctx.lineTo(cx + rr, cy - rr * 0.6); ctx.stroke();
      ctx.lineWidth = 1.6;
      for (let i = -5; i <= 5; i++) {
        const t = i / 6, ox = cx + t * rr, oy = cy - t * rr * 0.6, gap = p.feather === 'loose' && (i % 3 === 0) ? 6 : 0;
        ctx.strokeStyle = '#8fc4ea'; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox - rr * 0.35 + gap, oy - rr * 0.6); ctx.stroke();
        if (p.feather === 'zip') { ctx.strokeStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(ox - rr * 0.18, oy - rr * 0.3); ctx.lineTo(ox - rr * 0.18 + 6, oy - rr * 0.3 - 3); ctx.stroke(); }
      }
    });
    // 部位的標示
    const mark = (slot, tx, ty, lx, ly, align) => { ctx.strokeStyle = 'rgba(148,223,225,.6)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(lx, ly); ctx.stroke(); label(tag(slot), lx + (align === 'left' ? 4 : -4), ly, { size: narrow ? 11 : 12.5, align, color: p[slot] ? '#fff3d6' : '#94dfe1' }); };
    mark('chest', bx + 0.22 * k, by + 0.3 * k, bx + 0.5 * k, by + 0.62 * k, 'left');
    mark('breath', bx - 0.3 * k, by - 0.05 * k, bx - 0.3 * k, by + 0.66 * k, 'right');
    mark('mouth', bx + 1.0 * k, by - 0.3 * k, bx + 0.95 * k, by - 0.72 * k, 'right');
    // 重量
    const w = M.weightOf(p), ww = Math.min(170, cw * 0.4), wx = cw - ww - 16, wy = ch - 20;
    ctx.fillStyle = 'rgba(7,14,28,.75)'; ctx.beginPath(); ctx.roundRect(wx - 6, wy - 22, ww + 12, 34, 8); ctx.fill();
    label(T(`⚖️ 重量 ${w} / ${M.MAX_W}`, `⚖️ Weight ${w} / ${M.MAX_W}`), wx, wy - 12, { size: 12, align: 'left', color: w > M.MAX_W ? '#ff9a8a' : '#cfe9f1' });
    ctx.fillStyle = '#0b1626'; ctx.fillRect(wx, wy, ww, 6); ctx.fillStyle = w > M.MAX_W ? '#ff6b5a' : '#7fd6e0'; ctx.fillRect(wx, wy, ww * Math.min(1.3, w / M.MAX_W) / 1.3, 6); ctx.fillStyle = '#fff'; ctx.fillRect(wx + ww / 1.3 - 1, wy - 3, 2, 12);
  }
  // 試飛的路線：每一種失敗都有自己的動畫
  const TEST_LEN = { ok: 3.6, heavy: 2.6, weak: 2.6, leaky: 2.6, nose: 2.6, snap: 3.0, breath: 3.4 };
  function testPose(r, t) {
    const gy = ch * 0.84, x0 = cw * 0.14, nest = [cw * 0.84, ch * 0.3], mid = [cw * 0.52, ch * 0.5];
    let x = x0, y = gy, rot = 0, flap = true, kink = 0;
    if (r === 'heavy') { y = gy - Math.abs(Math.sin(t * 7)) * 6; x = x0 + t * 4; }
    else if (r === 'weak') { const h = Math.max(0, Math.sin(Math.min(t, 1.6) / 1.6 * Math.PI)) * ch * 0.08; y = gy - h; x = x0 + t * 12; }
    else if (r === 'leaky') { const h = Math.max(0, Math.sin(Math.min(t, 1.8) / 1.8 * Math.PI)) * ch * 0.14; y = gy - h; x = x0 + t * 22; rot = Math.sin(t * 9) * 0.15; }
    else if (r === 'nose') { const u = Math.min(1, t / 1.1); x = x0 + t * cw * 0.12; y = gy - Math.sin(u * Math.PI / 2) * ch * 0.22; if (t > 1.1) { const v = Math.min(1, (t - 1.1) / 0.8); rot = v * 1.6; y = mix(gy - ch * 0.22, gy - 6, v * v); x += 0; } flap = t < 1.3; }
    else if (r === 'snap') { const u = Math.min(1, t / 1.5); x = mix(x0, cw * 0.48, u); y = mix(gy, ch * 0.38, ease(u)); if (t > 1.5) { const v = Math.min(1, (t - 1.5) / 1.0); kink = 1; rot = v * 2.4; y = mix(ch * 0.38, gy - 6, v * v); x = cw * 0.48 + v * 30; flap = false; } }
    else if (r === 'breath') { const u = Math.min(1, t / 2.0); x = mix(x0, mid[0], ease(u)); y = mix(gy, mid[1] - 10, ease(u)) - Math.sin(u * Math.PI) * ch * 0.1; flap = t < 2.0; }
    else { const u = Math.min(1, t / 3.0); x = mix(x0, nest[0], ease(u)); y = mix(gy, nest[1] - 14, ease(u)) - Math.sin(u * Math.PI) * ch * 0.12; flap = t < 3.0; }
    return { x, y, rot, flap, kink, gy, nest, mid };
  }
  function stepBench(dt) {
    stepParts(dt);
    if (bd.stage !== 'test') return;
    const before = bd.t; bd.t += dt;
    const r = bd.result, cross = (k) => before < k && bd.t >= k, P = testPose(r, bd.t);
    if (P.flap && Math.floor(bd.t * 6) !== Math.floor(before * 6)) whoosh(r === 'heavy' ? 0.7 : 1);
    if (r === 'heavy' && Math.random() < dt * 20) puff(P.x + rnd(-20, 20), P.gy, rnd(-60, 60), rnd(-40, -10), 'dust', rnd(3, 6), rnd(0.4, 0.8));
    if ((r === 'heavy' || r === 'weak') && Math.random() < dt * 6) puff(P.x + 10, P.y - 30, rnd(-40, 40), rnd(-120, -60), 'sweat', rnd(2, 3.5), rnd(0.5, 0.9));
    if (r === 'leaky' && Math.random() < dt * 14) puff(P.x - 20, P.y - 10, rnd(-160, -60), rnd(20, 80), 'dust', rnd(2, 4), rnd(0.3, 0.5), '230,240,255');
    if (r === 'nose' && cross(1.85)) { boom(0.25); for (let i = 0; i < 14; i++) puff(P.x, P.gy, rnd(-90, 90), rnd(-80, -10), 'dust', rnd(3, 7), rnd(0.5, 1)); }
    if (r === 'snap' && cross(1.5)) { tone('square', 300, 90, 0.12, 0.2); burst('highpass', 3000, 900, 0.1, 0.3); floatText(T('喀！', 'Crack!'), P.x, P.y - 40); }
    if (r === 'snap' && cross(2.45)) { boom(0.25); feathers(P.x, P.gy - 10, '#5aa0d8', 8); }
    if (r === 'breath' && bd.t > 2 && Math.floor(bd.t * 2) !== Math.floor(before * 2)) floatText(T('呼…呼…', 'Puff… puff…'), P.x + 30, P.y - 50);
    if (r === 'ok' && cross(3.0)) { confetti(P.nest[0], P.nest[1]); floatText(T('飛到了！', 'Made it!'), P.nest[0] - 40, P.nest[1] - 30); }
    if (bd.t >= TEST_LEN[r]) endTest();
  }
  function drawTest() {
    screen();
    sky('#8fd0f2', '#f2f7dc'); clouds(0);
    const P = testPose(bd.result, bd.t), u = Math.min(cw * 0.12, ch * 0.16);
    ctx.fillStyle = '#7cc25e'; ctx.fillRect(-10, P.gy, cw + 20, ch);
    // 中間的小樹和終點的大樹、鳥巢
    ctx.fillStyle = '#7a5530'; ctx.fillRect(P.mid[0] - 6, P.mid[1], 12, P.gy - P.mid[1]); ctx.fillRect(P.mid[0] - 30, P.mid[1] - 4, 60, 7);
    ctx.fillStyle = '#4f9a3e'; ctx.beginPath(); ctx.arc(P.mid[0], P.mid[1] - 24, 26, 0, 7); ctx.fill();
    ctx.fillStyle = '#7a5530'; ctx.fillRect(P.nest[0] - 9, P.nest[1], 18, P.gy - P.nest[1]);
    ctx.fillStyle = '#3f8a3a'; for (const [dx, dy, r] of [[0, -40, 40], [-36, -14, 28], [36, -12, 30]]) { ctx.beginPath(); ctx.arc(P.nest[0] + dx, P.nest[1] + dy - 10, r, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#8a5f34'; ctx.beginPath(); ctx.ellipse(P.nest[0], P.nest[1] + 2, 26, 10, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5a3c20'; ctx.lineWidth = 2; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(P.nest[0] - 24 + i * 8, P.nest[1] - 4); ctx.lineTo(P.nest[0] - 18 + i * 8, P.nest[1] + 8); ctx.stroke(); }
    label('🪺', P.nest[0], P.nest[1] - 18, { size: 16 });
    const wing = P.flap ? Math.sin(bd.t * (bd.result === 'heavy' ? 26 : 18)) : -0.2;
    sideBird(P.x, P.y - u * 0.5, u, bd.pick, { wing, rot: P.rot, kink: P.kink });
    if (bd.result === 'leaky' && P.flap) { ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { const yy = P.y - u * 0.6 + i * 8; ctx.beginPath(); ctx.moveTo(P.x - u * 0.3, yy); ctx.lineTo(P.x - u * 0.3 - 30 - 10 * Math.sin(time * 9 + i), yy + 12); ctx.stroke(); } }
    drawParts();
    label(T('🛫 試飛中……', '🛫 Test flight…'), cw / 2, 22, { size: 15 });
  }

  // ---------- 版面 ----------
  function flyTalk() {
    const seg = segNow();
    if (fl.stage === 'ready') return L(READY[fl.lv]) + (fl.fails >= 1 ? T(' <b>橘色的提示</b>會告訴你什麼時候該做什麼。', ' <b>The orange hints</b> show you when to act.') : '');
    if (fl.stage === 'pick') {
      if (fl.note && fl.note !== seg.bird) return `${L(BIRD[fl.note].good)}。${T('這一段要的是：', 'This part needs ')}<b>${L(KIND[seg.kind].need)}</b>${T('！再選一次。', '! Choose again.')}`;
      return `${T(`第 ${fl.seg + 1} 段：`, `Part ${fl.seg + 1}: `)}${L(KIND[seg.kind].ask)}`;
    }
    if (fl.stage === 'win') return L(WIN[fl.lv]);
    if (fl.stage === 'fail') {
      const r = fl.result === 'crash' && seg.kind === 'city' ? 'roof' : fl.result;
      const fix = r === 'tired' ? FIX.tired[seg.bird] : FIX[r];
      return `${L(FAIL[r] || FAIL.crash)} ${fix ? L(fix) : ''}`;
    }
    const s = fl.s;
    if (fl.demo) return T('看隊長怎麼飛：<b>什麼時候拍、什麼時候放開</b>。', 'Watch how the Captain flies: <b>when to flap and when to let go</b>.');
    if (s.st < 0.25) return T('<b>體力快沒了！</b>放開，讓翅膀滑翔休息一下。', '<b>Nearly out of energy!</b> Let go and glide to rest your wings.');
    if (seg.kind === 'sea') { const b = seg.big.find((x) => x > s.x); return b !== undefined && b - s.x < 40 ? T('<b>大浪來了！</b>先拍幾下爬高，過了浪就放開。', '<b>Big wave coming!</b> Flap a few times to climb, then let go once you are past it.') : T('放開就好：長長的翅膀會<b>貼著海浪滑翔</b>，浪上的風把你托著。', 'Just let go: your long wings <b>glide low over the waves</b>, held up by the wind above them.'); }
    if (seg.kind === 'mountain') { const th = M.thermalAt(seg, s.x); if (s.circ) return T('<b>繞圈爬升中！</b>熱空氣把你一直往上推。夠高了再按一次往前滑。', '<b>Circling up!</b> The warm air keeps pushing you up. Press again to glide on when you are high enough.'); return th ? T('你在<b>熱氣流</b>裡了！按 <b>🌀 繞圈</b>留在裡面往上爬。', 'You are in a <b>thermal</b>! Press <b>🌀 Circle</b> to stay inside and climb.') : T('滑向下一團<b>熱氣流</b>，不要一直拍翅膀，大翅膀很費力。', 'Glide to the next <b>thermal</b>. Do not keep flapping: big wings are tiring.'); }
    if (seg.kind === 'forest') { const f = seg.foxes.find((x) => x + seg.foxR > s.x); return s.ground ? (f !== undefined && f - s.x < seg.see ? T('<b>狐狸！</b>按住一下，爆衝起飛！', '<b>Fox!</b> Hold for a moment to burst into the air!') : T('跑啊跑……體力在地上會<b>回來</b>。', 'Run, run… your energy <b>comes back</b> on the ground.')) : T('飛起來了！短翅膀撐不久，<b>放開</b>就會滑下來。', 'Airborne! Short wings do not last: <b>let go</b> and you glide down.'); }
    return T('<b>按住往上、放開往下</b>，穿過小蟲群！雨燕拍翅膀很省力。', '<b>Hold to go up, let go to swoop down</b>, through the swarms! Flapping is cheap for a swift.');
  }
  function cardsHtml() {
    const show = fl.showCard;
    return `<div class="dex"><h3>${T('翅膀收集卡', 'Wing cards')}<span>${cards.length} / ${CARD_IDS.length}</span></h3>
      <div class="row cards">${CARD_IDS.map((id) => { const got = cards.includes(id); return `<button type="button" data-card="${id}" class="${got ? 'got' : 'locked'}${fl.fresh === id ? ' fresh' : ''}${show === id ? ' on' : ''}" aria-pressed="${show === id}">${SHAPE[id] ? wingSVG(id) : '<span class="big">🐣</span>'}<span>${got ? L(CARD[id].name) : '？'}</span></button>`; }).join('')}</div>
      ${show ? `<p class="fact"><b>${L(CARD[show].name)}</b>：${cards.includes(show) ? L(CARD[show].text) : T(`還沒拿到。${L(CARD[show].how)}就會得到這張卡。`, `Not yet. ${L(CARD[show].how)} to get this card.`)}</p>` : `<p class="dex-hint">${T('點卡片看看牠的翅膀祕密', 'Tap a card to see its wing secret')}</p>`}</div>`;
  }
  const starStr = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const stage = $('.stage');
    if (tab === 'fly') {
      const st = fl.stage, seg = segNow(), top = unlockedLevel(), lv = lvNow();
      stage?.classList.toggle('free', !['fly', 'pick'].includes(st));
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🪽 ${T('起飛！', 'Take off!')}</button>` : ''}
        ${st === 'pick' ? `<fieldset class="birds"><legend>${T(`第 ${fl.seg + 1} 段：誰來飛？`, `Part ${fl.seg + 1}: who flies?`)}</legend><div class="row">${M.BIRD_IDS.map((id) => `<button type="button" data-bird="${id}" class="${fl.wrongPick.includes(id) ? 'wrong' : ''}" ${fl.wrongPick.includes(id) || fl.demo ? 'disabled' : ''}>${wingSVG(id)}<span>${L(BIRD[id].name)}<small>${L(BIRD[id].shape)}</small></span></button>`).join('')}</div></fieldset>` : ''}
        ${st === 'fly' ? `<div class="flyrow${seg.kind === 'mountain' ? ' two' : ''}">
            <button class="cta hold flap" id="flap" type="button" ${fl.demo ? 'disabled' : ''}>🪽 ${T('按住拍翅膀', 'Hold to flap')}</button>
            ${seg.kind === 'mountain' ? `<button class="cta circ" id="circ" type="button" aria-pressed="false" ${fl.demo ? 'disabled' : ''}>🌀 ${T('繞圈', 'Circle')}</button>` : ''}
          </div>
          <p class="keys">${seg.kind === 'mountain' ? T('鍵盤：空白鍵或 ↑ 拍翅膀、C 或 ↓ 繞圈', 'Keyboard: Space or ↑ to flap, C or ↓ to circle') : T('鍵盤：按住空白鍵或 ↑ 拍翅膀', 'Keyboard: hold Space or ↑ to flap')}</p>` : ''}
        ${st === 'win' ? `<div class="result"><div class="head">${wingSVG(lv.relay ? 'humming' : seg.bird).replace('<svg', '<svg width="58" height="58"')}<h3>${T('過關！', 'Cleared!')} <span class="stars" aria-label="${fl.stars} / 3">${starStr(fl.stars)}</span>${fl.newBest && !fl.demo ? `<span class="new">${T('新紀錄！', 'New best!')}</span>` : ''}<small>${lv.relay ? T(`選錯 ${fl.wrong} 次`, `${fl.wrong} wrong choice${fl.wrong === 1 ? '' : 's'}`) : seg.kind === 'city' ? T(`吃到 ${fl.s.bugs.length} 隻蟲`, `${fl.s.bugs.length} insects caught`) : T(`剩下 ${Math.round(fl.s.st * 100)}% 體力`, `${Math.round(fl.s.st * 100)}% energy left`)}</small></h3></div></div>
          ${fl.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : fl.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[fl.lv + 1].short)} →`, `Next level: ${L(LEVEL_TEXT[fl.lv + 1].short)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再飛一次', 'Fly again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：造一隻會飛的鳥 →', 'Next: build a bird that flies →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再飛一次', 'Fly again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${fl.fails >= 2 && !fl.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" aria-pressed="${fl.lv === i}" ${i > top || st === 'fly' || st === 'pick' ? 'disabled' : ''}>${i > top ? '<span class="big">🔒</span>' : l.relay ? '<span class="big">🏆</span>' : wingSVG(l.segs[0].bird)}<span>${i + 1}. ${L(LEVEL_TEXT[i].short)}</span>${starsOf[i] ? `<i class="st">${'★'.repeat(starsOf[i])}</i>` : ''}</button>`).join('')}</div>
        ${cardsHtml()}`;
      $('#go')?.addEventListener('click', () => startFlight());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(fl.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('build'));
      $('#circ')?.addEventListener('click', toggleCirc);
      bindHold($('#flap'), (on) => { fl.held.btn = on; if (on && fl.circ) fl.circ = false; });
      panel.querySelectorAll('[data-bird]').forEach((b) => { b.onclick = () => pickBird(b.dataset.bird); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      panel.querySelectorAll('[data-card]').forEach((b) => { b.onclick = () => { fl.showCard = fl.showCard === b.dataset.card ? null : b.dataset.card; pop(700, 0.06); renderPanel(); }; });
      flyKey = ''; updateFly(true);
    } else {
      const p = bd.pick, r = bd.result, done = bd.stage === 'result', w = M.weightOf(p), ready = M.testFlight(p) !== 'missing';
      stage?.classList.toggle('free', bd.stage !== 'test');
      const rep = done ? REPORT[r] : null;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${buildTalk()}</p></div>
        ${done ? `<div class="result" id="bresult"><div class="head"><span class="big">${rep.ico}</span><h3>${r === 'ok' ? '' : T('事故報告：', 'Accident report: ')}${L(rep.name)}${bd.fresh === r ? `<span class="new">${r === 'ok' ? T('成功！', 'Success!') : T('新報告！', 'New report!')}</span>` : ''}<small>${T('試飛結果', 'Test flight result')}</small></h3></div><p>${L(rep.text)}</p></div>
          ${r === 'ok' ? `<div class="badge"><span class="big">🪺</span><span><b>${T('鳥類設計師', 'Bird designer')}</b><span>${T('再換零件試試看，把六張事故報告都找出來！', 'Swap parts and find all six accident reports!')}</span></span></div>` : ''}` : ''}
        ${M.SLOTS.map((slot) => { const opts = M.PARTS[slot]; return `<fieldset class="pick"><legend><i>${M.SLOTS.indexOf(slot) + 1}</i>${SLOT_TEXT[slot].ico} ${L(SLOT_TEXT[slot].name)}</legend><div class="row${opts.length === 2 ? ' two' : ''}">${opts.map((o) => `<button type="button" data-slot="${slot}" data-part="${o.id}" aria-pressed="${p[slot] === o.id}" ${bd.stage === 'test' ? 'disabled' : ''}><span class="ico">${PART_TEXT[o.id].ico}</span>${L(PART_TEXT[o.id].name)}<small>${L(PART_TEXT[o.id].note)}</small></button>`).join('')}</div></fieldset>`; }).join('')}
        <div class="meter"><span>⚖️ ${T(`重量 ${w}（超過 ${M.MAX_W} 就飛不起來）`, `Weight ${w} (over ${M.MAX_W} cannot take off)`)}</span><span class="wbar"><i class="${w > M.MAX_W ? 'over' : ''}" style="width:${Math.min(100, (w / (M.MAX_W * 1.3)) * 100)}%"></i><em style="left:${100 / 1.3}%"></em></span></div>
        <button class="cta" id="test" type="button" ${!ready || bd.stage === 'test' ? 'disabled' : ''}>🛫 ${bd.stage === 'test' ? T('試飛中……', 'Flying…') : ready ? T('試飛！', 'Test flight!') : T(`還差 ${M.SLOTS.filter((k) => !p[k]).length} 個零件`, `${M.SLOTS.filter((k) => !p[k]).length} parts to go`)}</button>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${bsave.tested ? 'done' : ''}">${T('第一次試飛', 'Do a test flight')}</li>
          <li class="${bsave.ok ? 'done' : ''}">${T('讓鳥飛到鳥巢', 'Fly the bird to the nest')}</li>
          <li class="${reports.length >= M.FAILS.length ? 'done' : ''}">${T('收集六張事故報告', 'Collect all six accident reports')}<em>${reports.length} / ${M.FAILS.length}</em></li>
        </ul>
        <div class="dex"><h3>${T('試飛紀錄', 'Test-flight log')}<span>${reports.length + (bsave.ok ? 1 : 0)} / ${M.FAILS.length + 1}</span></h3>
          <div class="row reports">${[...M.FAILS, 'ok'].map((id) => { const got = id === 'ok' ? bsave.ok : reports.includes(id); return `<button type="button" data-rep="${id}" class="${got ? 'got' : 'locked'}${bd.fresh === id ? ' fresh' : ''}" ${got ? '' : 'disabled'}><span class="big">${got ? REPORT[id].ico : '❔'}</span><span>${got ? L(REPORT[id].name) : '？'}</span></button>`; }).join('')}</div>
          <p class="dex-hint" id="rep-hint">${bd.showRep ? `${REPORT[bd.showRep].ico} ${L(REPORT[bd.showRep].text)}` : T('選錯零件也有收穫：每一種失敗都會留下一張報告。', 'Wrong parts still teach you something: every kind of failure leaves a report.')}</p></div>`;
      panel.querySelectorAll('[data-part]').forEach((b) => { b.onclick = () => pickPart(b.dataset.slot, b.dataset.part); });
      panel.querySelectorAll('[data-rep]').forEach((b) => { b.onclick = () => { bd.showRep = bd.showRep === b.dataset.rep ? null : b.dataset.rep; pop(700, 0.06); renderPanel(); }; });
      $('#test')?.addEventListener('click', testFly);
      canvas?.setAttribute('aria-label', T(`鳥類工作台：${M.SLOTS.map((k) => `${L(SLOT_TEXT[k].name)} ${p[k] ? L(PART_TEXT[p[k]].name) : '還沒選'}`).join('、')}。重量 ${w}。`, `Bird workbench: ${M.SLOTS.map((k) => `${L(SLOT_TEXT[k].name)} ${p[k] ? L(PART_TEXT[p[k]].name) : 'not chosen'}`).join(', ')}. Weight ${w}.`));
    }
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  function buildTalk() {
    if (bd.stage === 'test') return T('試飛中……看看牠飛不飛得起來！', 'Test flight… will it fly?');
    if (bd.stage === 'result') return bd.result === 'ok' ? T('<b>成功了！</b>每一個零件都是鳥類真的有的「減重又加力」設計。', '<b>Success!</b> Every part is a real bird trick for being lighter and stronger.') : T('沒關係，工程師就是這樣找問題的。<b>換一個零件</b>，再試飛一次！', 'That’s fine: this is how engineers find problems. <b>Swap a part</b> and test again!');
    if (bd.last) return L(PART_TEXT[bd.last].say);
    return T('來當鳥類設計師！<b>五個部位各選一個零件</b>，按「試飛」看看牠飛不飛得起來。重量不能太重，力氣要夠大！', 'Be a bird designer! <b>Choose one part for each of the five areas</b>, then press “Test flight” to see if it flies. Not too heavy, and strong enough!');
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
  let flyKey = '';
  function updateFly(force) {
    if (tab !== 'fly' || !$('#talk')) return;
    const seg = segNow(), s = fl.s, talk = flyTalk();
    const inTh = fl.stage === 'fly' && seg.kind === 'mountain' && !!M.thermalAt(seg, s.x);
    const key = `${talk}|${inTh}|${fl.circ}|${s && s.flap}|${fl.stage}`;
    if (key === flyKey && !force) return; flyKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#flap')?.classList.toggle('on', !!(s && s.flap && fl.stage === 'fly'));
    const c = $('#circ');
    if (c) { c.disabled = fl.demo || (!inTh && !fl.circ); c.classList.toggle('alert', inTh && !fl.circ); c.classList.toggle('on', fl.circ); c.setAttribute('aria-pressed', String(fl.circ)); c.innerHTML = fl.circ ? T('➡️ 往前滑', '➡️ Glide on') : T('🌀 繞圈', '🌀 Circle'); }
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[fl.lv].name)}：${L(BIRD[seg.bird].name)}，${L(KIND[seg.kind].name)}。體力 ${Math.round((s ? s.st : 1) * 100)}%。`, `${L(LEVEL_TEXT[fl.lv].name)}: ${L(BIRD[seg.bird].name)}, ${L(KIND[seg.kind].name)}. Energy ${Math.round((s ? s.st : 1) * 100)}%.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (fl.stage === 'fly' || fl.stage === 'pick') { fl.stage = 'ready'; resetFlight(); }
    if (bd.stage === 'test') { bd.stage = 'pick'; bd.result = null; }
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'fly' ? 'none' : 'manipulation';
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
          <p class="eyebrow">🎧 EP.193・EP.191 · ${T('天空之王的祕密', 'Secrets of the kings of the sky')}</p>
          <h1>${T('<em>翅膀</em>王牌飛行員', '<em>Wing</em> ace pilots')}</h1>
          <p class="sub">${T('翅膀長什麼樣子，就決定牠怎麼飛！輪流當四種鳥完成飛行任務，再造一隻飛得起來的鳥。', 'The shape of a wing decides how a bird flies! Take turns as four different birds, then build a bird that can fly.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="fly" aria-selected="${tab === 'fly'}"><span class="n">1</span><span class="t">🪽 ${T('翅膀王牌飛行員', 'Wing ace pilots')}<small>${T('按住拍翅、放開滑翔', 'Hold to flap, let go to glide')}</small></span></button>
          <button type="button" role="tab" data-tab="build" aria-selected="${tab === 'build'}"><span class="n">2</span><span class="t">🔧 ${T('造一隻會飛的鳥', 'Build a flying bird')}<small>${T('骨頭、肌肉、氣囊、羽毛', 'Bones, muscles, air sacs, feathers')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('天空', 'The sky')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('鳥類飛行的三個祕密', 'Three secrets of bird flight')}</h2>
          <div class="steps">
            <article><div class="ico">🪽</div><h3>${T('翅膀形狀＝飛行方法', 'Wing shape = flying style')}</h3><p>${T('又長又窄的翅膀最會滑翔（信天翁）；寬大、翼尖分岔的最會盤旋（老鷹）；短而圓的最會爆衝起飛（雉雞）；彎刀形的飛得又快又遠（雨燕）；小小的蜂鳥還能停在空中、倒退著飛。', 'Long, narrow wings are best for gliding (albatross); broad wings with slotted tips for soaring (eagle); short, round wings for explosive take-offs (pheasant); sickle-shaped wings for fast, far flying (swift); and tiny hummingbird wings can hover and even fly backwards.')}</p></article>
            <article><div class="ico">🦴</div><h3>${T('又輕又強的身體', 'Light but strong')}</h3><p>${T('鳥的很多骨頭是空心的，裡面有交叉的小梁撐著；胸骨長出像船底的「龍骨突」，撐住拍翅膀的大肌肉；沒有牙齒，用輕的喙，再讓砂囊把食物磨碎。', 'Many bird bones are hollow, braced inside by criss-cross struts. The breastbone grows a boat-like “keel” that anchors the big flapping muscles. No teeth: a light beak, and a gizzard grinds the food.')}</p></article>
            <article><div class="ico">🎈</div><h3>${T('空氣走單行道', 'One-way air')}</h3><p>${T('鳥有好幾個像氣球的氣囊，像風箱一樣推動空氣，讓新鮮空氣朝同一個方向穿過肺。所以就算一直用力飛，也吸得到很多氧氣。', 'Birds have several balloon-like air sacs that work like bellows, pushing fresh air through the lungs in one direction. So even during hard flying, they get plenty of oxygen.')}</p></article>
          </div>
          <p class="more">${T('羽毛的羽枝上有更小的羽小枝，上面的小鉤子勾在一起，像魔鬼氈；勾開了，鳥梳一梳又能勾回去。在美國內布拉斯加的公路旁，研究者發現崖燕的翅膀這三十年好像變短了，可能是短翅膀轉彎快、比較躲得過車子（還不能確定是唯一原因）。鳥是恐龍的後代，有些恐龍早就有羽毛、空心骨頭和氣囊了。', 'Feather barbs carry even smaller barbules with tiny hooks that catch like Velcro; if they come apart, the bird preens them back together. Beside highways in Nebraska, researchers found that cliff swallows’ wings seem to have got shorter over 30 years, perhaps because short wings turn faster and dodge cars (it may not be the only reason). Birds are descendants of dinosaurs, and some dinosaurs already had feathers, hollow bones and air sacs.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》EP.193：羽毛的魔鬼氈、會呼吸的空心骨頭、五種王牌飛行員的翅膀。還可以接著聽 EP.191〈飛翔的奇蹟：鳥類世界的奧秘大解密〉：氣囊、砂囊，還有鳥和恐龍的關係。', 'This experiment game goes with Science Good Listen EP.193: Velcro feathers, breathing hollow bones and the wings of five ace pilots. Then try EP.191, “The miracle of flight: unlocking the secrets of the bird world”, about air sacs, gizzards and how birds are related to dinosaurs.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的天空冰原島聽故事', 'Listen on Sky & Ice Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/191/">🎧 EP.191 ${T('鳥類世界的奧秘', 'Secrets of the bird world')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); flyKey = '';
    canvas.style.touchAction = tab === 'fly' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      if (tab !== 'fly') return;
      if (fl.stage === 'ready') { startFlight(); return; }
      if (fl.stage === 'fly' && !fl.demo) { ac(); fl.held.cv = true; if (fl.circ) fl.circ = false; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { fl.held.cv = false; };
    new ResizeObserver(() => { resize(); }).observe(canvas);
    resize(); if (fl.s) Object.assign(camera, camTarget()); renderPanel();
  }
  // 鍵盤：空白鍵或 ↑ 拍翅膀、C 或 ↓ 繞圈
  const K_FLAP = [' ', 'ArrowUp', 'w', 'W'], K_CIRC = ['c', 'C', 'ArrowDown', 's', 'S'];
  window.addEventListener('keydown', (e) => {
    if (tab !== 'fly' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (fl.stage === 'fly' && !fl.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-card], #circ')) return;
      if (K_FLAP.includes(e.key)) { fl.held.key = true; if (fl.circ) fl.circ = false; e.preventDefault(); }
      else if (K_CIRC.includes(e.key)) { if (!e.repeat) toggleCirc(); e.preventDefault(); }
    } else if (fl.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startFlight(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (K_FLAP.includes(e.key)) fl.held.key = false; });
  window.addEventListener('blur', () => { fl.held = { btn: false, cv: false, key: false }; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      if (tab === 'fly') { stepFly(dt); drawFly(); }
      else { stepBench(dt); if (bd.stage === 'test') drawTest(); else drawBench(); if (bd.stage !== 'test') drawParts(); }
      flat();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) fl.lv = unlockedLevel();
  fl.s = M.startSeg(segNow());
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__wingshape = { fl, bd, M, startFlight, retry, demo, selectLevel, setTab, pickBird, toggleCirc, pickPart, testFly, hints, play(i) { if (i !== undefined) fl.lv = i; fl.stage = 'ready'; startFlight(); fl.auto = true; }, finishNow(r) { finish(r); }, get cards() { return cards; }, get starsOf() { return starsOf; }, get reports() { return reports; }, get camera() { return camera; } };
})();
