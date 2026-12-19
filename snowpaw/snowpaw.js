'use strict';
// 雪山幽靈——當一隻雪豹，在陡峭的岩壁和雪坡上悄悄接近岩羊：深雪要張開大腳掌（壓力＝重量÷面積）、
// 腳步要輕、窄岩脊上用尾巴把重心帶回腳底、最後從高處往下撲（利用重力）。
// 再到雪豹研究站：腳掌比一比、找重心、尾巴毛毯、聽聽誰在叫、親戚樹、AI 認斑紋。規則和數字來自 snowpaw-model.js。
(() => {
  const C = window.CONFIG, M = window.SnowpawModel;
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

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    first: { ico: '🐑', name: ['第一次潛行', 'The first stalk'], short: ['潛行', 'Stalk'] },
    snow: { ico: '❄️', name: ['深雪坡', 'The deep-snow slope'], short: ['深雪', 'Deep snow'] },
    ledge: { ico: '🪨', name: ['窄岩脊', 'The narrow ledge'], short: ['岩脊', 'Ledge'] },
    storm: { ico: '🌬️', name: ['風雪懸崖', 'Cliffs in a blizzard'], short: ['風雪', 'Blizzard'] },
    spiti: { ico: '🏔️', name: ['斯皮提谷：最長的一撲', 'Spiti Valley: the longest leap'], short: ['斯皮提谷', 'Spiti'] },
  };
  const READY = {
    first: ['你是一隻<b>雪豹</b>，山下有一隻<b>岩羊</b>在吃草。<b>按住「潛行」</b>慢慢靠近；右邊的岩羊<b>抬頭</b>時就<b>放開、不要動</b>——身上的斑點讓你像一塊石頭。走到撲擊台，<b>按住「撲」</b>，看落點對準岩羊再<b>放開</b>！', 'You are a <b>snow leopard</b>, and a <b>blue sheep</b> is grazing below. <b>Hold “Sneak”</b> to creep closer; when the sheep on the right <b>looks up</b>, <b>let go and freeze</b>: your spotted coat makes you look like a rock. At the pounce rock, <b>hold “Pounce”</b> and <b>let go</b> when the landing mark is on the sheep!'],
    snow: ['前面是<b>深雪</b>！體重壓在小小的腳掌上，壓力太大，雪撐不住就會陷下去。<b>按住「張開大腳掌」</b>：面積變兩倍，壓力只剩一半。陷下去會沙沙響，岩羊聽得到喔！', 'There is <b>deep snow</b> ahead! Your weight on small paws makes the pressure too high for the snow, so you sink. <b>Hold “Big paws”</b>: twice the area means half the pressure. Sinking crunches loudly, and the sheep can hear it!'],
    ledge: ['要走過懸崖上的<b>窄岩脊</b>（右下角是從後面看的樣子）。身體一直被往<b>懸崖那邊</b>拉，<b>青色的重心點</b>跑出綠色的腳底範圍就會滑下去。按<b>「⬅ 尾巴」</b>把尾巴甩向山壁，把重心帶回來！小心鬆動的石頭。', 'Cross the <b>narrow ledge</b> on the cliff (bottom right shows the view from behind). Your body keeps leaning <b>towards the drop</b>, and if the <b>cyan centre of mass</b> leaves the green strip under your feet, you slide off. Press <b>“⬅ Tail”</b> to swing your tail towards the wall and bring the centre back! Watch out for loose rocks.'],
    storm: ['<b>暴風雪</b>！鬆鬆的新雪更撐不住：要張開腳掌，<b>還要慢慢走</b>。岩脊上有<b>陣風</b>，看到雪煙就準備甩尾巴；後面有一段<b>刀鋒稜線</b>，兩邊都是懸崖，尾巴不能甩過頭。岩羊會邊吃邊往<b>懸崖</b>走，到了就抓不到了！', 'A <b>blizzard</b>! Fresh loose snow is even weaker: spread your paws <b>and walk slowly</b>. On the ledge there are <b>gusts</b>; when you see blowing snow, get your tail ready. Then comes a <b>knife-edge ridge</b> with drops on both sides, so do not over-swing your tail. The sheep grazes its way towards the <b>cliffs</b>; once there, it is safe!'],
    spiti: ['真實的地方！印度喜馬拉雅山的<b>斯皮提谷</b>：牧民參加<b>家畜保險</b>、留草地給岩羊，科學家在山上放了<b>自動相機</b>。這次岩羊很遠，要從 <b>8 公尺高</b>的岩石往下跳出接近 <b>15 公尺</b>的一撲！走過相機時<b>慢慢走</b>，讓科學家拍到清楚的照片。', 'A real place! In <b>Spiti Valley</b> in the Indian Himalaya, herders join a <b>livestock insurance</b> scheme and leave grazing land for wild sheep, and scientists set up <b>camera traps</b>. The sheep is far away this time: leap almost <b>15 metres</b> down from a rock <b>8 metres high</b>! Walk <b>slowly</b> past the cameras so the scientists get sharp photos.'],
  };
  const FAIL = {
    spooked: ['<b>被發現了！</b>岩羊看到你在動、或聽到很大的腳步聲，嚇得跑掉了。', '<b>Spotted!</b> The sheep saw you move or heard loud footsteps, and ran off.'],
    sink: ['<b>陷進雪裡了！</b>腳掌太小、壓力太大，雪撐不住，雪豹陷到肚子，爬不出來。', '<b>Stuck in the snow!</b> Too little paw area means too much pressure, so the snow gave way and you sank up to your belly.'],
    fallOut: ['<b>滑下去了！</b>重心跑出腳底下的岩石，從岩脊滑進下面的雪堆（還好沒受傷），岩羊也被嚇跑了。', '<b>You slid off!</b> Your centre of mass went past the edge of the rock, and you slid into a snowdrift below (unhurt), scaring the sheep away.'],
    fallIn: ['<b>尾巴甩過頭了！</b>重心跑到另一邊，從稜線另一邊滑下去了。', '<b>Tail swung too far!</b> Your centre of mass went past the other side, and you slid off the far side of the ridge.'],
    short: ['<b>撲得太近了！</b>力氣不夠、或離得太遠就撲，落在岩羊前面，牠跑掉了。', '<b>Too short!</b> Not enough power, or you leapt from too far away, and landed in front of the sheep.'],
    long: ['<b>撲過頭了！</b>跳得太遠，從岩羊頭上飛了過去。', '<b>Too far!</b> You flew right over the sheep’s head.'],
    seen: ['<b>岩羊正抬著頭！</b>你一跳，牠就看到了，一溜煙跑掉。', '<b>The sheep was looking!</b> It saw you jump and was gone in a flash.'],
    escape: ['<b>岩羊跑到懸崖上了！</b>岩羊是攀岩高手，到了陡峭的岩壁上，雪豹就很難抓到。', '<b>The sheep reached the cliffs!</b> Blue sheep are expert climbers, and on steep rock a snow leopard can rarely catch them.'],
  };
  const REC = {
    ghost: { ico: '👻', name: ['雪山幽靈', 'Ghost of the mountains'], text: ['雪豹灰白色的毛和深色的梅花斑，跟岩石和雪混在一起，常在清晨和黃昏出來，很少被人看到，所以叫<b>「雪山幽靈」</b>。牠會<b>先悄悄靠近、再突然撲上去</b>，常常從比獵物高的地方往下撲。岩羊（又叫藍羊）是牠很重要的食物。', 'With pale grey fur and dark rosettes, a snow leopard melts into rock and snow. It is most active at dawn and dusk and is rarely seen, so it is called the <b>“ghost of the mountains”</b>. It <b>creeps close, then pounces</b>, often from higher ground. Blue sheep are one of its most important prey.'], how: ['過第 1 關', 'Clear level 1'], date: ['幽靈', 'Ghost'] },
    boots: { ico: '🐾', name: ['自帶雪地靴', 'Built-in snowshoes'], text: ['雪豹的<b>大腳掌</b>底下長著毛，像<b>雪地靴</b>：同樣的體重分散到比較大的面積，壓力就比較小（壓力＝重量÷面積），不容易陷進雪裡。毛茸茸的腳底也讓腳步很輕、很安靜，像<b>消音器</b>。', 'A snow leopard’s <b>big paws</b> have fur underneath, like <b>snowshoes</b>: the same weight spread over a bigger area means less pressure (pressure = weight ÷ area), so it does not sink. Furry soles also make its steps soft and quiet, like a <b>silencer</b>.'], how: ['過第 2 關', 'Clear level 2'], date: ['P=W÷A', 'P=W÷A'] },
    tail: { ico: '🎋', name: ['尾巴平衡桿', 'The balancing tail'], text: ['雪豹的尾巴大約 <b>1 公尺</b>，幾乎和身體一樣長，又粗又多毛。走在窄窄的岩石上，把尾巴甩向另一邊，就能把<b>整隻雪豹的重心</b>拉回腳底上方，不會滑下去。', 'A snow leopard’s tail is about <b>1 metre</b> long, nearly as long as its body, and thick and furry. On a narrow rock, swinging the tail the other way pulls the <b>whole animal’s centre of mass</b> back over its feet, so it does not slip off.'], how: ['過第 3 關', 'Clear level 3'], date: ['1 m', '1 m'] },
    leap: { ico: '🪂', name: ['利用重力的一撲', 'A gravity-powered leap'], text: ['常聽說雪豹一跳可以超過 <b>15 公尺</b>（很多資料這樣寫，但我們沒找到正式的測量）。從高處往下撲，飛在空中的時間比較長，就能跳得比較遠——這就是<b>利用重力</b>。在遊戲裡，同樣的力氣，從 2.5 公尺高最遠跳 10.6 公尺，從 8 公尺高可以跳 15 公尺。', 'Snow leopards are often said to leap more than <b>15 metres</b> (many sources say so, but we found no formal measurement). Leaping down from high ground keeps you in the air longer, so you go further: <b>gravity helps</b>. In the game, the same push takes you at most 10.6 m from 2.5 m up, but 15 m from 8 m up.'], how: ['過第 4 關', 'Clear level 4'], date: ['15 m', '15 m'] },
    spiti: { ico: '🏔️', name: ['牧民和雪豹', 'Herders and snow leopards'], text: ['在印度斯皮提谷、蒙古等地，保育團體和村民一起辦<b>家畜保險</b>：牧民繳一點保費，家畜被雪豹吃掉時可以拿到賠償；有的村子還留下<b>不放牧的草地</b>給岩羊。科學家用<b>自動相機</b>拍照，再用斑紋認出每一隻雪豹，算出山上有多少雪豹。', 'In places such as Spiti Valley in India and Mongolia, conservation groups and villagers run <b>livestock insurance</b>: herders pay a small premium and are paid back when a snow leopard kills their animals; some villages also leave <b>grazing-free land</b> for wild sheep. Scientists use <b>camera traps</b> and the spot patterns to recognise each snow leopard and count how many live there.'], how: ['過第 5 關', 'Clear level 5'], date: ['保險', 'Insurance'] },
    oops: { ico: '🆘', name: ['雪豹的難關', 'Hard times for snow leopards'], text: ['雪豹打獵常常失敗，要再找下一次機會。真實世界裡更大的難關是<b>氣候變遷</b>可能讓高山上的家變小、和牧民的衝突、還有盜獵。野外的雪豹估計只有幾千隻。', 'Snow leopards often fail on a hunt and must wait for the next chance. Bigger dangers in the real world are <b>climate change</b>, which may shrink their mountain home, conflict with herders and poaching. Only a few thousand are thought to live in the wild.'], how: ['失敗一次（失敗也能拿到）', 'Fail once (you get this even for failing)'], date: ['難關', 'Danger'] },
    feet: { ico: '👟', name: ['腳掌比一比', 'Feet on snow'], text: ['同樣 40 公斤，踩的面積越大，壓力越小：<b>面積變兩倍，壓力就變一半</b>。雪豹的大腳掌、穿雪鞋的人，都是把重量分散到大面積，才能走在雪上。', 'With the same 40 kilograms, the bigger the area, the lower the pressure: <b>double the area, half the pressure</b>. Snow leopard paws and snowshoes both spread weight over a big area to stay on top of snow.'], how: ['研究站：腳掌比一比', 'Lab: feet on snow'], date: ['½', '½'] },
    balance: { ico: '⚖️', name: ['找重心', 'Find the balance'], text: ['站不站得穩，看的是<b>整體重心</b>（身體加尾巴）有沒有在腳底下的岩石範圍裡。尾巴甩向另一邊可以把重心拉回來；可是身體偏太多，只靠尾巴救不回來，要把身體移回來。', 'Whether you stay on depends on the <b>combined centre of mass</b> (body plus tail) being over the rock under your feet. Swinging the tail the other way pulls it back; but if the body leans too far, the tail alone cannot save you, and the body must move back.'], how: ['研究站：找重心', 'Lab: find the balance'], date: ['重心', 'Balance'] },
    blanket: { ico: '🌙', name: ['尾巴毛毯和鼻子暖氣', 'Tail blanket, nose heater'], text: ['雪豹睡覺時縮成一團，把又粗又長的<b>尾巴蓋在臉和鼻子上</b>，像一條毛毯。牠的<b>鼻腔又短又寬</b>，冰冷的空氣在鼻子裡先變暖，才進到肺裡；大鼻腔也幫牠在空氣稀薄的高山上呼吸。', 'A sleeping snow leopard curls up and lays its thick, long <b>tail over its face and nose</b> like a blanket. Its <b>short, wide nasal cavity</b> warms icy air before it reaches the lungs, and the big nose helps it breathe the thin mountain air.'], how: ['研究站：冷冷的夜', 'Lab: a freezing night'], date: ['−20°C', '−20°C'] },
    voice: { ico: '🔊', name: ['不會吼的大貓', 'The big cat that cannot roar'], text: ['雪豹屬於會吼的<b>豹屬</b>大貓，卻<b>不會吼</b>！牠的喉嚨構造不一樣，發出的是「噗噗」的<b>噴鼻聲</b>（從鼻子噴氣，表示友善）、喵喵叫、低吼和嘶嘶聲；找伴侶的季節還會大聲哀嚎。', 'Snow leopards belong to <b>Panthera</b>, the roaring big cats, yet they <b>cannot roar</b>! Their throats are built differently, so they make a friendly <b>chuff</b> (a puff of air through the nose), mews, growls and hisses, and loud yowls in the mating season.'], how: ['研究站：聽聽誰在叫', 'Lab: who is calling?'], date: ['噗噗', 'Chuff'] },
    kin: { ico: '🐅', name: ['親戚是老虎', 'Cousin of the tiger'], text: ['2010 年科學家比對很多段 DNA，發現雪豹最近的親戚是<b>老虎</b>，不是花豹（後來的研究也發現牠們的祖先和獅子那一支有過「混血」，還在研究）。2013 年讀老虎的基因時，也發現雪豹的 <b>EGLN1、EPAS1</b> 基因有特別的改變；2025 年的研究發現，住得越高的雪豹，EPAS1 的特別版本越多。這些基因跟在<b>缺氧的高山</b>上生活有關。', 'In 2010, scientists comparing many stretches of DNA found that the snow leopard’s closest relative is the <b>tiger</b>, not the leopard (later studies also found ancient interbreeding with the lion branch, which is still being studied). The 2013 tiger-genome study found special changes in the snow leopard’s <b>EGLN1 and EPAS1</b> genes, and a 2025 study found the special EPAS1 version is more common the higher snow leopards live. These genes are linked to living in the <b>thin air</b> of high mountains.'], how: ['研究站：親戚樹', 'Lab: family tree'], date: ['DNA', 'DNA'] },
    ai: { ico: '📷', name: ['AI 認斑紋', 'AI spot-matching'], text: ['每隻雪豹身上的梅花斑都不一樣，像<b>指紋</b>。科學家把自動相機的照片交給 <b>AI</b> 比對斑紋，再由專家確認。2023 年的研究發現，有 AI 幫忙，比較不會把同一隻雪豹算成兩隻，數量算得更準。', 'Every snow leopard’s rosettes are different, like a <b>fingerprint</b>. Scientists let <b>AI</b> compare the spots in camera-trap photos, and experts check the matches. A 2023 study found that with AI, people were less likely to count one cat as two, so the counts were more accurate.'], how: ['研究站：AI 認斑紋', 'Lab: AI spot-matching'], date: ['AI', 'AI'] },
  };
  const ST_TEXT = {
    feet: { ico: '👟', name: ['腳掌比一比', 'Feet on snow'] },
    balance: { ico: '⚖️', name: ['找重心', 'Find the balance'] },
    warm: { ico: '🌙', name: ['冷冷的夜', 'A freezing night'] },
    voice: { ico: '🔊', name: ['聽聽誰在叫', 'Who is calling?'] },
    kin: { ico: '🐅', name: ['親戚樹', 'Family tree'] },
    ai: { ico: '📷', name: ['AI 認斑紋', 'AI spot-matching'] },
  };
  const STATIONS = ['feet', 'balance', 'warm', 'voice', 'kin', 'ai'];
  const ST_REC = { feet: 'feet', balance: 'balance', warm: 'blanket', voice: 'voice', kin: 'kin', ai: 'ai' };
  const FOOT_TEXT = {
    shoe: { ico: '👟', name: ['小孩的運動鞋', 'A child’s trainers'], who: ['40 公斤的小孩，兩隻鞋', 'A 40 kg child, two shoes'] },
    paw: { ico: '🐆', name: ['雪豹平常的腳掌', 'Ordinary paws'], who: ['40 公斤的雪豹，四個腳掌', 'A 40 kg snow leopard, four paws'] },
    spread: { ico: '🐾', name: ['張開的大腳掌', 'Spread-out big paws'], who: ['同一隻雪豹，腳趾張開', 'The same snow leopard, toes spread'] },
    snowshoe: { ico: '🎿', name: ['穿雪鞋', 'Snowshoes'], who: ['40 公斤的小孩，穿雪鞋', 'A 40 kg child in snowshoes'] },
  };
  const VOICE_TEXT = {
    roar: { ico: '🦁', name: ['低沉轟隆隆的「吼——」', 'A deep, rumbling “ROAR”'], why: ['這是<b>獅子的吼聲</b>。獅子、老虎、花豹、美洲豹會吼，雪豹不會。', 'That is a <b>lion’s roar</b>. Lions, tigers, leopards and jaguars roar; snow leopards do not.'] },
    chuff: { ico: '💨', name: ['「噗、噗、噗」的噴鼻聲', 'A “pff-pff-pff” chuff'], why: ['這是雪豹的<b>噴鼻聲</b>（chuff）：閉著嘴從鼻子噴氣，是友善的打招呼。老虎也會。', 'That is a snow leopard <b>chuff</b>: puffing air through the nose with the mouth closed, a friendly hello. Tigers chuff too.'] },
    mew: { ico: '🐱', name: ['短短的「喵～」', 'A short “mew”'], why: ['雪豹真的會<b>喵喵叫</b>，像大一號的貓咪。', 'Snow leopards really do <b>mew</b>, like a giant house cat.'] },
    yowl: { ico: '🌕', name: ['拉得長長的「喵嗚——」哀嚎', 'A long, wailing “yowl”'], why: ['找伴侶的季節，雪豹會發出很大聲的<b>哀嚎</b>，在山谷裡傳得很遠。', 'In the mating season, snow leopards give loud <b>yowls</b> that carry across the valleys.'] },
  };
  const KIN_TEXT = {
    lion: { ico: '🦁', name: ['跟獅子、花豹一組', 'With the lion and leopard'], why: ['很多人以為雪豹是「豹」所以跟花豹最近，可是 DNA 說不是喔。', 'Many people think a “snow leopard” must be closest to the leopard, but the DNA says no.'] },
    tiger: { ico: '🐅', name: ['跟老虎一組', 'With the tiger'], why: ['答對了！2010 年的 DNA 研究發現，雪豹和老虎是最近的親戚。', 'Right! A 2010 DNA study found that the snow leopard and the tiger are closest relatives.'] },
    cat: { ico: '🐈', name: ['跟家貓一組', 'With the house cat'], why: ['家貓和雪豹都是貓科，可是家貓是很遠的親戚，不在會吼的「豹屬」裡。', 'House cats and snow leopards are both cats, but house cats are distant cousins outside Panthera.'] },
  };
  const ALT = [{ m: 3000, k: 0.35 }, { m: 4000, k: 0.6 }, { m: 5000, k: 0.85 }];

  // ---------- 狀態 ----------
  let records = load('kidsci-snowpaw-records', []).filter((k) => REC[k]);
  let best = load('kidsci-snowpaw-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-snowpaw-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0, 1), stage: 'ready', go: false, kGo: false, paw: false, kPaw: false, tl: false, tr: false, kTl: false, kTr: false, pounce: false, kPounce: false, cvHold: false,
    demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, result: null, flash: 0, prints: [], camFlash: 0, slow: 0 };
  const rs = { st: 'feet', feetTried: {}, footSel: null, footT: 0, feetQuiz: null, balR: 0, balTail: 0, balOk: false, balMoved: false, balTried: {}, balT: 0,
    warm: { curl: false, tail: false, breath: false }, breathT: -1, vI: 0, vAns: null, vPlayed: false, vWave: 0, kinPick: null, kinAlt: {}, aiI: 0, aiAns: null, aiT: 0 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-snowpaw-records', records);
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
  const chuff = (delay = 0) => { for (let i = 0; i < 3; i++) hiss(900, 500, 0.12, 0.12, delay + i * 0.17, 1.2); };
  const mew = (delay = 0) => { tone('triangle', 620, 880, 0.18, 0.08, delay); tone('triangle', 880, 560, 0.32, 0.08, delay + 0.18); };
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); chuff(0.55); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }
  const softStep = () => hiss(500, 300, 0.06, 0.02);
  const crunch = () => { hiss(2400, 900, 0.12, 0.09); hiss(1400, 600, 0.1, 0.06, 0.05); };
  const bleat = () => { tone('sawtooth', 520, 470, 0.35, 0.03); tone('sawtooth', 530, 480, 0.35, 0.02, 0.02); };
  const whoosh = () => hiss(300, 2400, 0.5, 0.12);
  const thud = () => { tone('sine', 120, 45, 0.3, 0.25); hiss(1200, 300, 0.25, 0.12); };
  const click = () => { tone('square', 1800, 1200, 0.04, 0.05); hiss(5000, 3000, 0.05, 0.05, 0.02); };
  function roar() { const a = ac(); if (!a) return; tone('sawtooth', 140, 70, 1.5, 0.12); tone('sawtooth', 210, 90, 1.4, 0.06, 0.05); hiss(500, 200, 1.4, 0.12); }
  function yowl() { tone('triangle', 380, 720, 0.5, 0.09); tone('triangle', 720, 330, 0.9, 0.09, 0.5); tone('sine', 760, 660, 1.2, 0.03, 0.2); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 460;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    camSnap = true;
  }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function text(str, x, y, { size = 14, color = '#fff', align = 'center', weight = 800, outline = 'rgba(8,14,24,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = Math.max(3, size / 4); ctx.strokeStyle = outline; ctx.strokeText(str, x, y); }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  /** 太長就縮小字。 */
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
      else if (p.kind === 'snow') { p.vy += 200 * dt; p.vx *= 1 - dt * 2; }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'snow') { ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'ring') { const k = 1 - a; ctx.globalAlpha = a * 0.9; ctx.strokeStyle = p.col || '#ffb45c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * (0.3 + k * 1.6), p.r * (0.3 + k * 1.6) * 0.5, 0, 0, 7); ctx.stroke(); }
      else if (p.kind === 'note') { ctx.globalAlpha = Math.min(1, a * 2); text(p.col, p.x, p.y, { size: p.r, outline: null }); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd56a', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }
  function snowBurst(x, y, n = 18, v = 160) { for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0); puff(x, y, Math.cos(a) * rnd(30, v), Math.sin(a) * rnd(40, v), 'snow', rnd(1.5, 3.5), rnd(0.5, 1)); } }

  // ---------- 雪豹和岩羊（側面，單位公尺；x, y＝腳踩的地方，S＝每公尺幾個像素） ----------
  const FUR = '#e6e0d2', FUR2 = '#c9c1af', SPOT = '#4a4844';
  function rosette(x, y, r) { ctx.strokeStyle = SPOT; ctx.lineWidth = r * 0.55; ctx.beginPath(); ctx.arc(x, y, r, 0.3, 5.6); ctx.stroke(); }
  /** o：crouch 0–1、walk 走路相位、pose（walk/fly/sit/pin/sunk）、paw 腳掌張開、tail 尾巴甩（−1..1，側面只看得到抬高）、face 1 往右。 */
  function leopard(x, y, S, o = {}) {
    const cr = o.crouch || 0, ph = o.walk || 0, pose = o.pose || 'walk', pw = o.paw ? 0.2 : 0.13;
    ctx.save(); ctx.translate(x, y); ctx.scale(S * (o.face || 1), S);
    if (pose === 'fly') ctx.rotate(o.ang || 0);
    const by = pose === 'sit' ? -0.42 : -0.5 + cr * 0.17, bodyW = pose === 'fly' ? 0.62 : 0.52, bodyH = pose === 'sit' ? 0.24 : 0.2;
    // 尾巴（又粗又長，尾巴尖翹起來）
    const tl = o.tail || 0, sw = Math.sin(time * 2.2) * 0.04;
    const tx0 = -0.48, ty0 = by - 0.04;
    const tx1 = pose === 'fly' ? -1.45 : -1.3, ty1 = pose === 'fly' ? by - 0.1 : by + 0.18 - Math.abs(tl) * 0.45 + sw;
    ctx.strokeStyle = FUR2; ctx.lineCap = 'round'; ctx.lineWidth = 0.15;
    ctx.beginPath(); ctx.moveTo(tx0, ty0); ctx.quadraticCurveTo(-0.95, by + (pose === 'fly' ? -0.05 : 0.28) - Math.abs(tl) * 0.3, tx1, ty1); ctx.stroke();
    ctx.strokeStyle = FUR; ctx.lineWidth = 0.12;
    ctx.beginPath(); ctx.moveTo(tx0, ty0); ctx.quadraticCurveTo(-0.95, by + (pose === 'fly' ? -0.05 : 0.28) - Math.abs(tl) * 0.3, tx1, ty1); ctx.stroke();
    ctx.fillStyle = SPOT; ctx.beginPath(); ctx.arc(tx1, ty1, 0.06, 0, 7); ctx.fill();
    for (const k of [0.3, 0.55, 0.78]) { const qx = lerp(lerp(tx0, -0.95, k), lerp(-0.95, tx1, k), k), qy = lerp(lerp(ty0, by + 0.28 - Math.abs(tl) * 0.3, k), lerp(by + 0.28 - Math.abs(tl) * 0.3, ty1, k), k); ctx.fillStyle = SPOT; ctx.beginPath(); ctx.ellipse(qx, qy, 0.025, 0.05, 0.5, 0, 7); ctx.fill(); }
    // 腳（大腳掌）
    const legs = pose === 'fly' ? [[0.32, 0.55, -0.5], [0.22, 0.55, -0.3], [-0.32, -0.6, -0.1], [-0.22, -0.55, 0.1]]
      : pose === 'sit' ? [[0.3, 0.32, 0], [0.18, 0.3, 0], [-0.3, -0.25, 0], [-0.2, -0.15, 0]]
        : [[0.32, 0, 0], [0.22, 0, Math.PI], [-0.32, 0, Math.PI], [-0.22, 0, 0]];
    for (let i = 0; i < 4; i++) {
      const [hx, footX, phase] = legs[i], far = i % 2 === 1;
      const swing = pose === 'walk' ? Math.sin(ph + phase) * 0.12 : 0, lift = pose === 'walk' ? Math.max(0, Math.cos(ph + phase)) * 0.05 : 0;
      const fx = pose === 'fly' ? footX : hx + swing + (pose === 'sit' ? footX - hx : 0), fy = pose === 'fly' ? by + 0.32 + (i < 2 ? -0.05 : 0.05) : -lift;
      ctx.strokeStyle = far ? FUR2 : FUR; ctx.lineWidth = 0.1;
      ctx.beginPath(); ctx.moveTo(hx, by + 0.05); ctx.lineTo(fx, fy - 0.04); ctx.stroke();
      ctx.fillStyle = far ? FUR2 : '#efe9dc'; ctx.beginPath(); ctx.ellipse(fx + 0.02, fy - 0.03, pw * 0.5, 0.045, 0, 0, 7); ctx.fill();
    }
    // 身體
    ctx.fillStyle = FUR; ctx.beginPath(); ctx.ellipse(0, by, bodyW, bodyH, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f4f0e6'; ctx.beginPath(); ctx.ellipse(0.02, by + bodyH * 0.55, bodyW * 0.8, bodyH * 0.4, 0, 0, Math.PI); ctx.fill();
    for (const [rx, ry, rr] of [[-0.3, -0.06, 0.05], [-0.12, -0.1, 0.055], [0.08, -0.06, 0.05], [0.26, -0.09, 0.045], [-0.2, 0.05, 0.045], [0.02, 0.06, 0.05], [0.2, 0.04, 0.04], [-0.38, 0.04, 0.035]]) rosette(rx, by + ry, rr);
    // 頭
    const hx = pose === 'fly' ? 0.66 : 0.6, hy = by - 0.14 + (pose === 'sit' ? -0.14 : cr * 0.05);
    ctx.fillStyle = FUR; ctx.beginPath(); ctx.arc(hx, hy, 0.15, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hx + 0.12, hy + 0.04, 0.09, 0.07, 0, 0, 7); ctx.fill();
    ctx.fillStyle = FUR2; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(hx - 0.04 + k * 0.05, hy - 0.13, 0.045, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#6a5d55'; ctx.beginPath(); ctx.arc(hx + 0.2, hy + 0.02, 0.025, 0, 7); ctx.fill();
    ctx.fillStyle = '#9ed6b0'; ctx.beginPath(); ctx.arc(hx + 0.07, hy - 0.03, 0.026, 0, 7); ctx.fill();
    ctx.fillStyle = '#122'; ctx.beginPath(); ctx.arc(hx + 0.078, hy - 0.03, 0.012, 0, 7); ctx.fill();
    for (const [sx, sy] of [[-0.05, -0.05], [-0.02, 0.05], [0.02, -0.08]]) { ctx.fillStyle = SPOT; ctx.beginPath(); ctx.arc(hx + sx, hy + sy, 0.017, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  /** 岩羊（藍羊）：藍灰色、肚子白、腳上有黑條紋、角往外彎。o：head 0 吃草、1 抬頭；run 跑；face 朝向；down 倒下 */
  function sheep(x, y, S, o = {}) {
    const f = o.face || -1, hd = o.head ?? 0, run = o.run || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(S * f, S);
    if (o.down) ctx.rotate(0.9);
    const by = -0.72 + (run ? Math.abs(Math.sin(time * 14)) * -0.12 : 0);
    for (let i = 0; i < 4; i++) {
      const lx = [0.32, 0.24, -0.3, -0.22][i], sw = run ? Math.sin(time * 14 + i * 1.7) * 0.2 : 0;
      ctx.strokeStyle = i % 2 ? '#6c7480' : '#8a929c'; ctx.lineWidth = 0.07; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(lx, by + 0.1); ctx.lineTo(lx + sw, -0.02); ctx.stroke();
      ctx.strokeStyle = '#1d1f24'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(lx + sw * 0.5 + 0.02, by + 0.35); ctx.lineTo(lx + sw * 0.9 + 0.02, -0.08); ctx.stroke();
    }
    ctx.fillStyle = '#8a95a3'; ctx.beginPath(); ctx.ellipse(0, by, 0.48, 0.24, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#eef0f2'; ctx.beginPath(); ctx.ellipse(0, by + 0.13, 0.36, 0.1, 0, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#25282e'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(-0.38, by + 0.08); ctx.quadraticCurveTo(0, by + 0.14, 0.38, by + 0.06); ctx.stroke();
    ctx.fillStyle = '#eef0f2'; ctx.beginPath(); ctx.ellipse(-0.47, by - 0.02, 0.07, 0.1, 0, 0, 7); ctx.fill();
    // 頭和脖子
    const nx = 0.44, ny = by - 0.08, hx = 0.62, hy = lerp(by + 0.42, by - 0.32, hd);
    ctx.strokeStyle = '#8a95a3'; ctx.lineWidth = 0.18; ctx.beginPath(); ctx.moveTo(nx - 0.08, ny); ctx.lineTo(hx - 0.05, hy); ctx.stroke();
    ctx.fillStyle = '#8a95a3'; ctx.beginPath(); ctx.ellipse(hx, hy, 0.13, 0.09, hd > 0.5 ? 0.2 : 0.9, 0, 7); ctx.fill();
    ctx.strokeStyle = '#4f5866'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.arc(hx - 0.1, hy - 0.08, 0.13, Math.PI * 0.95, Math.PI * 2.15); ctx.stroke();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(hx + 0.03, hy - 0.03, 0.022, 0, 7); ctx.fill();
    if (o.ears) { ctx.fillStyle = '#8a95a3'; ctx.beginPath(); ctx.ellipse(hx - 0.08, hy - 0.08 + Math.sin(time * 30) * 0.02, 0.06, 0.025, -0.6, 0, 7); ctx.fill(); }
    ctx.restore();
  }

  // ---------- 玩法一：雪山幽靈 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  const hasKind = (Lv, k) => Lv.segs.some((s) => s[0] === k);
  const usesPaw = (Lv) => hasKind(Lv, 'snow') || hasKind(Lv, 'loose');
  const usesTail = (Lv) => hasKind(Lv, 'ledge');
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv, cg.tries), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, go: false, kGo: false, paw: false, kPaw: false, tl: false, tr: false, kTl: false, kTr: false, pounce: false, kPounce: false, cvHold: false, demo: false, auto: false, flash: 0, result: null, prints: [], camFlash: 0, slow: 0 });
    parts.length = 0; camSnap = true;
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
    cg.go = cg.kGo = cg.paw = cg.kPaw = cg.tl = cg.tr = cg.kTl = cg.kTr = cg.pounce = cg.kPounce = cg.cvHold = false;
    document.querySelectorAll('.hold.down, .pm.down').forEach((b) => b.classList.remove('down'));
    const ox = sx(s.x), oy = sy(M.level(cg.lv).H * 0 + 0);
    if (res === 'done') {
      cg.stage = 'top'; cg.stars = M.stars(s, cg.lv);
      confetti(ox, Math.min(ch * 0.7, oy)); fanfare(); cg.flash = 0.5;
      floatText(Math.abs(s.landD) <= M.BULL ? T('🎯 正中目標！', '🎯 Bullseye!') : T('🐆 撲到了！', '🐆 Got it!'), cw / 2, ch * 0.5, true);
      if (!cg.demo && !cg.auto) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-snowpaw-stars', best); }
        unlock(['ghost', 'boots', 'tail', 'leap', 'spiti'][cg.lv]);
      } else if (cg.auto) autoUnlocked.add(cg.lv + 1);
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.45;
      floatText({ spooked: T('🐑 被發現了！', '🐑 Spotted!'), sink: T('❄️ 陷進雪裡！', '❄️ Stuck in snow!'), fall: T('😱 滑下去了！', '😱 Slipped off!'), short: T('💨 撲太近了！', '💨 Too short!'), long: T('💨 撲過頭了！', '💨 Too far!'), seen: T('👀 被看到了！', '👀 It saw you!'), escape: T('🧗 岩羊逃上懸崖！', '🧗 It reached the cliffs!') }[res] || '…', cw / 2, ch * 0.5, true);
      if (!cg.demo && !cg.auto) unlock('oops');
    }
    renderPanel();
  }
  /** 自動過關時：過了關也開放下一關（不存星星）。 */
  const autoUnlocked = new Set();
  function playerInput() {
    const s = cg.s, atEdge = s.x >= lvNow().edge - 0.05;
    return {
      go: cg.go || cg.kGo || (cg.cvHold && !atEdge),
      spread: cg.paw || cg.kPaw,
      tail: ((cg.tr || cg.kTr) ? 1 : 0) - ((cg.tl || cg.kTl) ? 1 : 0),
      pounce: cg.pounce || cg.kPounce || (cg.cvHold && atEdge && s.x >= M.zoneOf(lvNow())),
    };
  }
  function stepGame(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt); cg.camFlash = Math.max(0, cg.camFlash - dt);
    if (cg.stage !== 'play') { if (cg.stage !== 'ready') cg.endT += dt; return; }
    const auto = cg.demo || cg.auto, Lv = lvNow();
    const f = cg.s.fly, slow = f && f.T - f.t < 0.45;
    cg.slow = slow ? 1 : 0;
    cg.acc += dt * (cg.auto ? 1.6 : 1) * (slow && !reduce ? 0.35 : 1);
    while (cg.acc >= DT && cg.stage === 'play') {
      cg.acc -= DT;
      const inp = auto ? M.autopilot(cg.s, cg.lv) : playerInput();
      if (cg.demo && inp.go && cg.s.ph === 'walk') { /* 示範時正常速度 */ }
      cg.s = M.step(cg.s, inp, DT, cg.lv);
      const s = cg.s, px = sx(s.x), py = sy(pathY(Lv, s.x));
      for (const e of s.ev) {
        if (e === 'step') softStep();
        else if (e === 'stepsnow') { softStep(); cg.prints.push({ x: s.x, d: s.sink, big: s.spread }); }
        else if (e === 'crunch') { crunch(); cg.prints.push({ x: s.x, d: Math.max(0.3, s.sink), big: s.spread }); snowBurst(px + 10, py, 6, 80); }
        else if (e === 'sinking') { buzz(40); floatText(T('⚠️ 往下陷了！', '⚠️ Sinking!'), px, py - 70); }
        else if (e === 'stalk') { pop(300, 0.05); floatText(T('🐆 進到岩羊聽得到的地方：壓低身體', '🐆 Within earshot: crouch low'), px, py - 90); }
        else if (e === 'warn') { bleat(); }
        else if (e === 'look') { tone('sine', 300, 280, 0.25, 0.05); if (s.sh.x - s.x < Lv.sight) buzz(30); }
        else if (e === 'ledge') pop(500, 0.06);
        else if (e === 'rock') { tone('square', 200, 90, 0.15, 0.08); hiss(1500, 400, 0.3, 0.08); shake = 0.2; buzz(50); floatText(T('🪨 石頭鬆了！', '🪨 Loose rock!'), px, py - 80); for (let i = 0; i < 5; i++) puff(px + rnd(-10, 10), py, rnd(-30, 30), rnd(40, 120), 'snow', 3, 1); }
        else if (e === 'gustwarn') { hiss(300, 600, 1, 0.04); }
        else if (e === 'gust') { hiss(600, 300, 1.3, 0.1); buzz(30); }
        else if (e === 'ridge') floatText(T('🗡️ 刀鋒稜線：兩邊都是懸崖', '🗡️ Knife-edge: drops on both sides'), cw / 2, ch * 0.45);
        else if (e === 'wall') { tone('sine', 160, 120, 0.1, 0.06); }
        else if (e === 'wobble') { tone('triangle', 500, 380, 0.15, 0.05); buzz(25); }
        else if (e === 'photo') { click(); cg.camFlash = 0.35; floatText(T('📷 喀嚓！清楚的照片', '📷 Click! A sharp photo'), px, py - 80); }
        else if (e === 'blur') { click(); cg.camFlash = 0.2; floatText(T('📷 太快了，照片糊掉', '📷 Too fast: blurry photo'), px, py - 80); }
        else if (e === 'edge') { pop(700, 0.08); }
        else if (e === 'crouch') { tone('sine', 200, 160, 0.2, 0.05); }
        else if (e === 'leap') { whoosh(); buzz(30); }
        else if (e === 'bolt') { bleat(); }
        else if (e === 'catch') { thud(); shake = 0.35; buzz([30, 30, 60]); const lp = { x: sx(s.x), y: sy(0) }; snowBurst(lp.x, lp.y, 30, 220); }
        else if (e === 'land') { thud(); snowBurst(sx(s.x), sy(0), 20, 180); }
      }
      if (s.res) { finish(s.res === 'fall' ? 'fall' : s.res); break; }
    }
    if (cg.stage !== 'play') return;
    if (cg.prints.length > 80) cg.prints.splice(0, cg.prints.length - 80);
    updatePlay();
  }

  // ---------- 畫「雪山幽靈」 ----------
  const CLIMB = { storm: 1.5, spiti: 2.5 };
  /** 山路的高度（相對岩羊吃草的草地，公尺）。 */
  function pathY(Lv, x) {
    if (x > Lv.edge) return meadowY(Lv, x);
    const z = M.zoneOf(Lv), fz = clamp((z - x) / 5, 0, 1), c = CLIMB[Lv.id] || 0;
    return Lv.H - c * clamp(1 - x / z, 0, 1) + 0.45 * Math.sin(x * 0.33 + Lv.H) * fz;
  }
  function meadowY(Lv, x) { const e = M.escX(Lv); return 0.12 * Math.sin(x * 0.7) + (x > e ? Math.min(10, (x - e) * 2.4) : 0); }
  const cam = { x: -3, s: 30, y0: 300 }; let camSnap = true;
  const sx = (x) => (x - cam.x) * cam.s, sy = (y) => cam.y0 - y * cam.s, wx = (px) => px / cam.s + cam.x;
  function camUpdate(dt) {
    const s = cg.s, Lv = lvNow(), sheepX = shX();
    const lx = s.fly ? M.flyPos(s.fly).x : s.x;
    const zoneView = s.x >= M.zoneOf(Lv) - 3 || s.ph !== 'walk' || cg.stage === 'top' || (cg.stage === 'fail' && ['short', 'long', 'seen', 'escape'].includes(cg.result));
    let ts, tx, ty;
    if (cg.stage === 'top' && s.res === 'done' && cg.endT > 0.6) {
      // 撲到了：鏡頭慢慢拉近看雪豹和岩羊
      ts = Math.min(cw / (narrow ? 7 : 10), ch / 4.5);
      tx = s.x - cw / (2 * ts); ty = ch * 0.8;
    } else if (zoneView) {
      const left = Math.min(lx, s.x, s.fly ? s.fly.x0 : s.x) - 2.2, right = Math.max(sheepX, s.x + 4) + 2.4, W = right - left;
      ts = Math.min(cw / W, (ch * 0.64) / (Lv.H + 2.4));
      tx = (left + right) / 2 - cw / (2 * ts); ty = ch * 0.86;
    } else {
      ts = Math.min(cw / (narrow ? 11 : 16), ch / 6.5);
      tx = lx - (cw * 0.32) / ts;
      ty = ch * 0.64 + pathY(Lv, s.x) * ts;
    }
    if (camSnap) { cam.s = ts; cam.x = tx; cam.y0 = ty; camSnap = false; return; }
    const k = 1 - Math.exp(-dt * 3.2);
    cam.s = lerp(cam.s, ts, k); cam.x = lerp(cam.x, tx, k); cam.y0 = lerp(cam.y0, ty, k);
  }
  /** 岩羊現在在哪（結束後跑掉的動畫）。 */
  function shX() { const s = cg.s; return s.sh.x + (s.sh.ph === 'flee' && cg.stage !== 'play' ? Math.min(14, cg.endT * 6) : 0); }
  function drawSky() {
    const Lv = lvNow(), storm = !!Lv.wind;
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, storm ? '#56657e' : '#3b4f86'); g.addColorStop(0.55, storm ? '#9aa8bb' : '#c9a6c4'); g.addColorStop(1, storm ? '#c9d3df' : '#f2cdb4');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 遠山（視差）
    for (const [k, col, hgt, snow] of [[0.15, storm ? '#8e9bb0' : '#8d8fb8', 0.42, '#eef2fb'], [0.35, storm ? '#6d7a90' : '#6c6f9a', 0.3, '#dfe6f4']]) {
      const off = cam.x * cam.s * k;
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, ch);
      const pts = [];
      for (let x = -60; x <= cw + 60; x += 30) { const u = (x + off) / 90; const y = ch * (1 - hgt) - (Math.abs(Math.sin(u * 1.3)) * 0.6 + Math.abs(Math.sin(u * 0.47 + 1)) * 0.5) * ch * 0.22; pts.push([x, y]); ctx.lineTo(x, y); }
      ctx.lineTo(cw + 60, ch); ctx.closePath(); ctx.fill();
      ctx.fillStyle = snow; ctx.globalAlpha = 0.8;
      for (let i = 1; i < pts.length - 1; i++) { const [x, y] = pts[i]; if (y < pts[i - 1][1] && y < pts[i + 1][1]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 18, y + 16); ctx.lineTo(x + 16, y + 14); ctx.closePath(); ctx.fill(); } }
      ctx.globalAlpha = 1;
    }
    // 斯皮提谷：遠處的村子和經幡
    if (Lv.id === 'spiti') {
      const vx = sx(-2) * 0.6 + cw * 0.1, vy = ch * 0.62;
      ctx.fillStyle = '#efe7da'; for (let i = 0; i < 4; i++) { ctx.fillRect(vx + i * 22, vy - 10 - (i % 2) * 6, 18, 12 + (i % 2) * 6); }
      ctx.fillStyle = '#7a4a2a'; for (let i = 0; i < 4; i++) ctx.fillRect(vx + i * 22, vy - 12 - (i % 2) * 6, 18, 3);
      const cols = ['#3b7dd8', '#f0f0f0', '#d8443b', '#3bb36a', '#f2c94c'];
      ctx.strokeStyle = 'rgba(60,40,30,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(vx - 20, vy - 30); ctx.quadraticCurveTo(vx + 40, vy - 18, vx + 100, vy - 34); ctx.stroke();
      for (let i = 0; i < 12; i++) { const t = i / 11, x = lerp(vx - 20, vx + 100, t), y = lerp(vy - 30, vy - 34, t) + Math.sin(t * Math.PI) * 6; ctx.fillStyle = cols[i % 5]; ctx.fillRect(x, y, 6, 7); }
    }
  }
  const SEG_COL = { rock: ['#7b7f87', '#5a5f69'], out: ['#868a91', '#5d626c'], snow: ['#eef4fb', '#c7d6e8'], loose: ['#f7fbff', '#dbe7f5'] };
  function drawTerrain() {
    const Lv = lvNow(), xa = wx(-20), xb = wx(cw + 20), S = cam.s;
    const segs = [['rock', -30, 0], ...Lv.segs, ['meadow', Lv.edge, Lv.edge + 80]];
    const stepX = Math.max(0.12, 6 / S);
    for (const sg of segs) {
      const a = Math.max(xa, sg[1]), b = Math.min(xb, sg[2]); if (a >= b) continue;
      const kind = sg[0], o = sg[3] || {};
      const poly = []; for (let x = a; x < b; x += stepX) poly.push([x, kind === 'meadow' ? meadowY(Lv, x) : pathY(Lv, x)]); poly.push([b, kind === 'meadow' ? meadowY(Lv, b) : pathY(Lv, Math.min(b, Lv.edge))]);
      if (kind === 'meadow') {
        const g = ctx.createLinearGradient(0, sy(1), 0, ch); g.addColorStop(0, '#a9b98d'); g.addColorStop(1, '#6b7a5a');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx(a), ch + 10); for (const [x, y] of poly) ctx.lineTo(sx(x), sy(y)); ctx.lineTo(sx(b), ch + 10); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.75)'; for (let x = Math.ceil(a); x < b; x += 1.7) { ctx.beginPath(); ctx.ellipse(sx(x + 0.4), sy(meadowY(Lv, x)) + 2, 0.5 * S, 0.08 * S, 0, 0, 7); ctx.fill(); }
        // 逃生的懸崖（岩羊到了就安全）
        const e = M.escX(Lv);
        if (e < b + 5 && e > a - 20) { ctx.fillStyle = '#6c707a'; ctx.beginPath(); ctx.moveTo(sx(e), sy(0)); for (let x = e; x < e + 6; x += 0.5) ctx.lineTo(sx(x), sy(Math.min(10, (x - e) * 2.4) + Math.sin(x * 3) * 0.2)); ctx.lineTo(sx(e + 6), ch + 10); ctx.lineTo(sx(e), ch + 10); ctx.closePath(); ctx.fill(); text(T('🧗 岩羊的安全懸崖', '🧗 Safe cliffs'), sx(e + 1.5), sy(4.5), { size: narrow ? 11 : 13, color: '#fff3d6' }); }
        continue;
      }
      if (kind === 'ledge') {
        // 下面是深谷
        const g = ctx.createLinearGradient(0, sy(pathY(Lv, a)), 0, ch); g.addColorStop(0, '#45506a'); g.addColorStop(1, '#1b2236');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx(a), ch + 10); for (const [x, y] of poly) ctx.lineTo(sx(x), sy(y - 0.3)); ctx.lineTo(sx(b), ch + 10); ctx.closePath(); ctx.fill();
        // 後面的山壁（稜線那段沒有）
        ctx.fillStyle = '#626874';
        const ra = o.ridge ? o.ridge[0] : 1e9, rb = o.ridge ? o.ridge[1] : -1e9;
        for (const [p, q] of [[a, Math.min(b, ra)], [Math.max(a, rb), b]]) {
          if (p >= q) continue;
          ctx.beginPath(); ctx.moveTo(sx(p), sy(pathY(Lv, p)));
          for (let x = p; x <= q; x += stepX) ctx.lineTo(sx(x), sy(pathY(Lv, x) + 2.6 + Math.sin(x * 2.1) * 0.35 + Math.sin(x * 5.3) * 0.15));
          ctx.lineTo(sx(q), sy(pathY(Lv, q))); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.lineWidth = 2; for (let x = Math.ceil(p); x < q; x += 1.3) { ctx.beginPath(); ctx.moveTo(sx(x), sy(pathY(Lv, x) + 0.4)); ctx.lineTo(sx(x + 0.3), sy(pathY(Lv, x) + 2)); ctx.stroke(); }
        }
        // 岩脊（窄窄一條）＋稜線的岩石尖
        ctx.fillStyle = '#878c96'; ctx.beginPath(); for (const [x, y] of poly) ctx.lineTo(sx(x), sy(y)); for (let i = poly.length - 1; i >= 0; i--) ctx.lineTo(sx(poly[i][0]), sy(poly[i][1] - 0.32)); ctx.closePath(); ctx.fill();
        if (o.ridge) { const p = Math.max(a, ra), q = Math.min(b, rb); if (p < q) { ctx.fillStyle = '#787d88'; ctx.beginPath(); ctx.moveTo(sx(p), sy(pathY(Lv, p) - 0.3)); for (let x = p; x <= q; x += 0.5) ctx.lineTo(sx(x), sy(pathY(Lv, x) - 0.3 - 1.4 - Math.sin(x * 4) * 0.4)); ctx.lineTo(sx(q), sy(pathY(Lv, q) - 0.3)); ctx.closePath(); ctx.fill(); text('⚠️', sx((p + q) / 2), sy(pathY(Lv, (p + q) / 2) + 1.2), { size: 16, outline: null }); } }
        ctx.strokeStyle = '#f4f8ff'; ctx.lineWidth = Math.max(2, 0.08 * S); ctx.beginPath(); for (const [x, y] of poly) ctx.lineTo(sx(x), sy(y)); ctx.stroke();
        for (const rx of o.rocks || []) if (rx > a && rx < b && !cg.s.rocksDone.includes(rx)) { ctx.fillStyle = '#9a8f80'; ctx.beginPath(); ctx.ellipse(sx(rx), sy(pathY(Lv, rx)) - 3, 0.18 * S, 0.08 * S, 0, 0, 7); ctx.fill(); text('⚠️', sx(rx), sy(pathY(Lv, rx) + 0.5), { size: 12, outline: null }); }
        continue;
      }
      const [c1, c2] = SEG_COL[kind] || SEG_COL.rock;
      // 岩石身體
      ctx.fillStyle = '#5d626c'; ctx.beginPath(); ctx.moveTo(sx(a), ch + 10); for (const [x, y] of poly) ctx.lineTo(sx(x), sy(y)); ctx.lineTo(sx(b), ch + 10); ctx.closePath(); ctx.fill();
      if (kind === 'snow' || kind === 'loose') {
        const g = ctx.createLinearGradient(0, sy(pathY(Lv, a)), 0, sy(pathY(Lv, a) - 1)); g.addColorStop(0, c1); g.addColorStop(1, c2);
        ctx.fillStyle = g; ctx.beginPath(); for (const [x, y] of poly) ctx.lineTo(sx(x), sy(y + (kind === 'loose' ? Math.sin(x * 6) * 0.04 : 0))); for (let i = poly.length - 1; i >= 0; i--) ctx.lineTo(sx(poly[i][0]), sy(poly[i][1] - 0.9)); ctx.closePath(); ctx.fill();
        if (kind === 'loose') { ctx.fillStyle = '#ffffff'; for (let x = Math.ceil(a * 3) / 3; x < b; x += 0.33) { const tw = 0.5 + 0.5 * Math.sin(time * 3 + x * 7); ctx.globalAlpha = tw; ctx.fillRect(sx(x), sy(pathY(Lv, x)) + 3 + (x * 13 % 7), 2, 2); } ctx.globalAlpha = 1; }
        const va = Math.max(a, wx(0)), vb = Math.min(b, wx(cw)), mid = (va + vb) / 2;
        if (vb - va > 2.5) text(kind === 'loose' ? T('鬆雪', 'Loose snow') : T('深雪', 'Deep snow'), clamp(sx(mid), 48, cw - 48), sy(pathY(Lv, mid) - 0.5), { size: narrow ? 11 : 13, color: '#5d7795', outline: 'rgba(255,255,255,.8)' });
      } else {
        const g = ctx.createLinearGradient(0, sy(Lv.H + 1), 0, ch); g.addColorStop(0, c1); g.addColorStop(1, c2);
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx(a), ch + 10); for (const [x, y] of poly) ctx.lineTo(sx(x), sy(y)); ctx.lineTo(sx(b), ch + 10); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = Math.max(2, 0.06 * S); ctx.beginPath(); for (const [x, y] of poly) ctx.lineTo(sx(x), sy(y)); ctx.stroke();
        ctx.fillStyle = 'rgba(0,0,0,.12)'; for (let x = Math.ceil(a); x < b; x += 1.1) { ctx.beginPath(); ctx.ellipse(sx(x + 0.3), sy(pathY(Lv, x) - 0.6 - (x * 7 % 3) * 0.3), 0.25 * S, 0.1 * S, 0.3, 0, 7); ctx.fill(); }
      }
      if (kind === 'out' && b >= Lv.edge - 0.01) {
        // 懸崖邊：往下到草地
        const ex = Lv.edge, top = pathY(Lv, ex);
        ctx.fillStyle = '#6a6f79'; ctx.beginPath(); ctx.moveTo(sx(ex), sy(top)); ctx.lineTo(sx(ex + 0.25), sy(top * 0.6)); ctx.lineTo(sx(ex + 0.05), sy(top * 0.3)); ctx.lineTo(sx(ex + 0.3), sy(-0.5)); ctx.lineTo(sx(ex - 1), ch + 10); ctx.lineTo(sx(ex - 1), sy(top)); ctx.closePath(); ctx.fill();
        // 高度尺
        if (cg.s.x >= M.zoneOf(Lv) - 3) { const hx = sx(ex) + 10; ctx.strokeStyle = 'rgba(255,243,214,.8)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(hx, sy(top)); ctx.lineTo(hx, sy(0)); ctx.stroke(); ctx.setLineDash([]); text(`↕ ${Lv.H} m`, hx + 22, sy(top / 2), { size: narrow ? 11 : 13, color: '#fff3d6' }); }
      }
    }
    // 腳印
    for (const p of cg.prints) { if (p.x < xa || p.x > xb) continue; ctx.fillStyle = `rgba(110,140,175,${0.35 + p.d * 0.4})`; ctx.beginPath(); ctx.ellipse(sx(p.x), sy(pathY(Lv, p.x)) + 1 + p.d * 0.3 * S, (p.big ? 0.12 : 0.08) * S, (0.03 + p.d * 0.05) * S, 0, 0, 7); ctx.fill(); }
    // 自動相機
    for (const c of Lv.cams || []) {
      if (c < xa || c > xb) continue;
      const x = sx(c + 0.6), y = sy(pathY(Lv, c + 0.6)), done = cg.s.camsDone.includes(c);
      ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 0.8 * S); ctx.stroke();
      ctx.fillStyle = '#3c4a3a'; rrect(x - 0.16 * S, y - 1.05 * S, 0.32 * S, 0.28 * S, 4); ctx.fill();
      ctx.fillStyle = done ? '#7dffa0' : (Math.sin(time * 6) > 0 ? '#ff4a3d' : '#7a1a14'); ctx.beginPath(); ctx.arc(x - 0.08 * S, y - 0.98 * S, 2.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(x + 0.04 * S, y - 0.91 * S, 0.06 * S, 0, 7); ctx.fill();
      if (!done && cg.s.x < c) text('📷', x, y - 1.35 * S, { size: 14, outline: null });
    }
  }
  function drawSheepAndCat() {
    const s = cg.s, Lv = lvNow(), S = cam.s, sh = s.sh, hx = shX();
    const caught = cg.stage === 'top' || (s.res === 'done');
    // 岩羊
    const fleeing = sh.ph === 'flee';
    const sY = meadowY(Lv, hx);
    const look = sh.ph === 'look' ? 1 : sh.ph === 'warn' ? 0.35 : 0;
    if (!caught) sheep(sx(hx), sy(sY), S, { face: fleeing ? 1 : sh.ph === 'graze' ? 1 : -1, head: fleeing ? 1 : look, run: fleeing ? 1 : 0, ears: sh.ph === 'warn' });
    else sheep(sx(hx), sy(sY), S, { face: -1, head: 0.5, down: true });
    if (!fleeing && cg.stage === 'play') {
      const bx = sx(hx), by = sy(sY + 1.6);
      if (sh.ph === 'warn') text('❕', bx, by - Math.abs(Math.sin(time * 10)) * 4, { size: 22, color: '#ffd34d' });
      else if (sh.ph === 'look') text('👀', bx, by, { size: 22, outline: null });
    }
    // 雪豹
    const Lx = s.fly ? M.flyPos(s.fly) : null;
    if (s.fly && cg.stage === 'play') {
      const p = M.flyPos(s.fly), vy = s.fly.vy - M.G * s.fly.t, ang = Math.atan2(-vy, s.fly.vx) * 0.8;
      leopard(sx(p.x), sy(p.y) + 0.4 * S, S, { pose: 'fly', ang });
    } else if (caught) {
      leopard(sx(hx) - 0.1 * S, sy(sY) + 0.05 * S, S, { pose: 'walk', crouch: 0.8 });
    } else if (cg.stage === 'fail' && cg.result === 'fall') {
      const k = clamp(cg.endT / 1.2, 0, 1), y = pathY(Lv, s.x) - k * k * 9;
      if (k < 1) leopard(sx(s.x + k * 0.5), sy(y), S, { pose: 'fly', ang: k * 2.5 * (s.why === 'fallIn' ? -1 : 1) });
      else text('💫', sx(s.x + 0.5), sy(pathY(Lv, s.x) - 2), { size: 26, outline: null });
    } else if (s.fly) {
      const x = s.x; leopard(sx(x), sy(meadowY(Lv, x)), S, { pose: 'sit' });
    } else {
      const y = pathY(Lv, s.x), sink = s.sink, crouch = s.ph === 'charge' ? 0.4 + s.p * 0.6 : s.spd < 0.05 ? 0.55 : 0.15 + (1 - s.spd) * 0.25;
      const ty = sy(y) + sink * 0.45 * S;
      const pose = cg.stage === 'fail' && cg.result !== 'sink' ? 'sit' : 'walk';
      leopard(sx(s.x), ty, S, { pose, crouch, walk: s.x * 5.7, paw: s.spread, tail: s.u });
      if (sink > 0.02) { ctx.fillStyle = '#eef4fb'; ctx.beginPath(); ctx.ellipse(sx(s.x), sy(y) + 2, 0.8 * S, sink * 0.42 * S + 2, 0, Math.PI, 0); ctx.fill(); }
    }
    void Lx;
  }
  /** 蓄力時的拋物線預覽和落點。 */
  function drawAim() {
    const s = cg.s, Lv = lvNow(), S = cam.s;
    if (cg.stage !== 'play' || s.ph !== 'charge') return;
    const pv = M.preview(s, Lv), n = 24, upto = Math.max(0.2, Lv.arc);
    ctx.fillStyle = '#ffd56a';
    for (let i = 1; i <= n * upto; i++) { const t = (i / n) * pv.T, x = s.x + pv.vx * t, y = Lv.H + pv.vy * t - 0.5 * M.G * t * t; ctx.globalAlpha = 1 - (i / n) * 0.5; ctx.beginPath(); ctx.arc(sx(x), sy(y) - 0.4 * S, 3.2, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    if (Lv.arc >= 0.75) { const lx = sx(pv.land), ly = sy(meadowY(Lv, pv.land)); ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(lx, ly, M.CATCH * S, 0.18 * S, 0, 0, 7); ctx.stroke(); text('✕', lx, ly - 2, { size: 16, color: '#ffd56a' }); }
    // 蓄力條
    const bx = sx(s.x) - 0.9 * S - 14, by = sy(Lv.H) - 1.6 * S, bh = Math.max(60, 1.4 * S);
    ctx.fillStyle = 'rgba(8,14,24,.75)'; rrect(bx - 8, by - 4, 16, bh + 8, 8); ctx.fill();
    ctx.fillStyle = s.p > 0.85 ? '#ff8a3d' : '#ffd56a'; rrect(bx - 5, by + bh * (1 - s.p), 10, Math.max(4, bh * s.p), 5); ctx.fill();
    text(T('力', 'Pow'), bx, by - 14, { size: 11, color: '#fff3d6' });
  }
  function drawWeather(dt) {
    const Lv = lvNow(), s = cg.s, storm = !!Lv.wind, gusting = s.gust > 0 || s.gustWarn > 0;
    const rate = storm ? (gusting ? 140 : 60) : 14;
    if (Math.random() < dt * rate) { const wind = storm ? (gusting ? 320 : 120) : 20; puff(rnd(-40, cw), -6, wind, rnd(40, 90), 'flake', rnd(1, 2.6), rnd(3, 5)); }
    for (const p of parts) if (p.kind === 'flake') { p.x += Math.sin(time * 2 + p.rot) * 0.4; }
    ctx.fillStyle = '#ffffff';
    for (const p of parts) if (p.kind === 'flake') { ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    if (gusting && s.onLedge) {
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
      for (let i = 0; i < 9; i++) { const y = ((i * 53 + time * 260) % ch), x = ((i * 137 + time * 600) % (cw + 200)) - 100; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 60, y + 6); ctx.stroke(); }
    }
  }
  function drawHud() {
    const s = cg.s, Lv = lvNow(), bw = Math.min(narrow ? 150 : 200, cw * 0.42), x = 10, y = 10;
    ctx.fillStyle = 'rgba(8,14,24,.8)'; rrect(x, y, bw, 50, 14); ctx.fill();
    const bar = (yy, ico, v, col, tick) => {
      text(ico, x + 15, yy + 6, { size: 14, outline: null });
      const bx = x + 30, bwi = bw - 42;
      ctx.fillStyle = '#1b2738'; rrect(bx, yy, bwi, 11, 5); ctx.fill();
      ctx.fillStyle = col; rrect(bx, yy, Math.max(5, bwi * clamp(v, 0, 1)), 11, 5); ctx.fill();
      if (tick !== undefined) { ctx.fillStyle = '#fff'; ctx.fillRect(bx + bwi * tick - 1, yy - 3, 2, 17); }
    };
    bar(y + 10, '🐑', s.alert / 100, s.alert > 60 ? '#ff5a3d' : s.alert > 30 ? '#ffd34d' : '#5be28a');
    bar(y + 30, '🔊', s.noise / 100, s.noise > M.LOUD ? '#ff8a3d' : '#94dfe1', M.LOUD / 100);
    const d = Math.max(0, shX() - s.x);
    const right = Lv.esc ? `🧗 ${T('離懸崖', 'to cliffs')} ${Math.max(0, M.escX(Lv) - s.sh.x).toFixed(0)} m` : `🐑 ${d.toFixed(0)} m`;
    chip(right, cw - 62, y + 4, { align: 'right', size: narrow ? 11.5 : 13, color: Lv.esc && M.escX(Lv) - s.sh.x < 3 ? '#ffb4a8' : '#fff', maxW: cw - bw - 84 });
    chip(`🎯 ${goalText()}`, cw / 2, y + 58, { align: 'center', size: narrow ? 11.5 : 13, color: '#fff3d6', maxW: cw - 20 });
  }
  function goalText() {
    const s = cg.s, Lv = lvNow(), out = [T('撲到岩羊', 'Catch the sheep')];
    if (Lv.cams) out.push(`📷 ${s.photos}/${Lv.cams.length}`);
    if (Lv.star3 === 'bull') out.push(T('★正中', '★bullseye'));
    return out.join('  ·  ');
  }
  /** 右邊的岩羊狀態燈：低頭吃草／耳朵動（要抬頭了）／抬頭看。 */
  function drawSheepLamp() {
    const s = cg.s, Lv = lvNow(), sh = s.sh; if (cg.stage !== 'play' || sh.ph === 'flee') return;
    const near = sh.x - s.x < Lv.sight, r = narrow ? 22 : 27, x = cw - r - 10, y = narrow ? 112 : 124;
    const col = sh.ph === 'look' ? (near ? '#ff5a3d' : '#8a95a3') : sh.ph === 'warn' ? '#ffd34d' : '#5be28a';
    ctx.fillStyle = 'rgba(8,14,24,.8)'; ctx.beginPath(); ctx.arc(x, y, r + 4, 0, 7); ctx.fill();
    ctx.fillStyle = col; ctx.globalAlpha = sh.ph === 'warn' ? 0.6 + 0.4 * Math.sin(time * 18) : 1; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    text(sh.ph === 'look' ? '👀' : sh.ph === 'warn' ? '❕' : '🌿', x, y + 1, { size: r * 0.95, outline: null });
    text(sh.ph === 'look' ? (near ? T('別動！', 'Freeze!') : T('太遠，看不到', 'Too far')) : sh.ph === 'warn' ? T('要抬頭了', 'Look-up soon') : T('吃草中', 'Grazing'), x - (narrow ? 2 : 0), y + r + 14, { size: narrow ? 10.5 : 12, color: '#fff' });
    if (sh.ph === 'look' && near) { const g = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.35, cw / 2, ch / 2, Math.max(cw, ch) * 0.75); g.addColorStop(0, 'rgba(255,60,40,0)'); g.addColorStop(1, 'rgba(255,60,40,.28)'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); }
  }
  /** 左下角：腳掌壓力 vs 雪撐得住的壓力。 */
  function drawPressure() {
    const s = cg.s, Lv = lvNow(), seg = M.segAt(Lv, s.x), ahead = M.segAt(Lv, s.x + 2);
    const kind = ['snow', 'loose'].includes(seg[0]) ? seg[0] : ['snow', 'loose'].includes(ahead[0]) ? ahead[0] : null;
    if (!kind || cg.stage !== 'play' || s.ph !== 'walk') return;
    const w = narrow ? 132 : 176, h = 62, x = 8, y = ch - h - 24;
    const P = M.pressure(M.AREA * (s.spread ? M.SPREAD : 1), M.gaitLoad(s.spd)), thr = M.THR[kind], max = 16;
    ctx.fillStyle = 'rgba(8,14,24,.82)'; rrect(x, y, w, h, 12); ctx.fill();
    fit(`🐾 ${T('壓力', 'Pressure')} ${f1(P)} kPa`, x + w / 2, y + 14, w - 12, { size: narrow ? 11.5 : 13, color: P > thr ? '#ffb4a8' : '#b8ffcf' });
    const bx = x + 10, bwi = w - 20, by = y + 26;
    ctx.fillStyle = '#1b2738'; rrect(bx, by, bwi, 12, 6); ctx.fill();
    ctx.fillStyle = P > thr ? '#ff5a3d' : '#5be28a'; rrect(bx, by, Math.max(6, bwi * clamp(P / max, 0, 1)), 12, 6); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(bx + bwi * thr / max - 1, by - 4, 2, 20);
    fit(`${kind === 'loose' ? T('鬆雪', 'Loose snow') : T('深雪', 'Deep snow')}${T('撐得住', ' holds')} ${thr}`, x + w / 2, y + 50, w - 12, { size: 10.5, color: '#cfe3f1', weight: 700 });
  }
  /** 右下角：從後面看雪豹在岩脊上（綠色＝腳底下的岩石，青色點＝整體重心）。 */
  function drawBalance() {
    const s = cg.s, Lv = lvNow(), seg = M.segAt(Lv, s.x), ahead = M.segAt(Lv, s.x + 1.5);
    const sg = seg[0] === 'ledge' ? seg : ahead[0] === 'ledge' ? ahead : null;
    if (!sg || cg.stage === 'ready' || (cg.stage === 'play' && s.ph !== 'walk')) return;
    const o = sg[3], ridge = M.onRidge(o, s.x) || (seg[0] !== 'ledge' && M.onRidge(o, s.x + 1.5)), wcm = M.widthAt(o, Math.max(s.x, sg[1]));
    const w = narrow ? 132 : 176, h = narrow ? 118 : 138, x = cw - w - 8, y = ch - h - 24, cx = x + w / 2, k = (w - 24) / 0.62;
    ctx.save(); rrect(x, y, w, h, 12); ctx.fillStyle = 'rgba(8,14,24,.85)'; ctx.fill(); ctx.clip();
    const top = y + h * 0.7, hw = wcm / 200;
    // 深谷和山壁
    ctx.fillStyle = '#26304a'; ctx.fillRect(x, top, w, h);
    if (!ridge) { ctx.fillStyle = '#626874'; ctx.fillRect(x, y + 18, cx - hw * k - 8 - x, h); }
    ctx.fillStyle = '#878c96'; ctx.beginPath(); ctx.moveTo(cx - hw * k, top); ctx.lineTo(cx + hw * k, top); ctx.lineTo(cx + hw * k * 0.6, y + h); ctx.lineTo(cx - hw * k * (ridge ? 0.6 : 1.6), y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5be28a'; ctx.fillRect(cx - hw * k, top - 3, hw * 2 * k, 5);
    // 身體、尾巴
    const b = s.b, u = s.u, xc = M.com(b, u), inside = Math.abs(xc) <= hw;
    const bx = cx + b * k, byy = top - 0.2 * k, br = 0.12 * k;
    const tx = cx + (b + M.TAIL_L * u) * k;
    ctx.strokeStyle = FUR2; ctx.lineWidth = 0.07 * k; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx, byy + br * 0.5); ctx.quadraticCurveTo((bx + tx) / 2, byy + br * 1.4, tx, byy + br * 0.2); ctx.stroke();
    ctx.fillStyle = FUR; ctx.beginPath(); ctx.ellipse(bx, byy, br, br * 1.1, 0, 0, 7); ctx.fill();
    ctx.fillStyle = FUR2; for (const kk of [-1, 1]) { ctx.beginPath(); ctx.arc(bx + kk * br * 0.55, byy - br * 0.95, br * 0.28, 0, 7); ctx.fill(); }
    for (const [rx, ry] of [[-0.4, -0.2], [0.35, 0.1], [0, 0.45]]) rosette(bx + rx * br, byy + ry * br, br * 0.16);
    ctx.strokeStyle = FUR; ctx.lineWidth = 0.05 * k; for (const kk of [-1, 1]) { ctx.beginPath(); ctx.moveTo(bx + kk * br * 0.4, byy + br * 0.8); ctx.lineTo(cx + kk * hw * k * 0.6, top - 2); ctx.stroke(); }
    // 重心
    const gx = cx + xc * k;
    ctx.strokeStyle = inside ? '#94f0ff' : '#ff5a3d'; ctx.setLineDash([3, 3]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, byy); ctx.lineTo(gx, top); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = inside ? '#4fe3ff' : '#ff5a3d'; ctx.beginPath(); ctx.arc(gx, byy, 5.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
    // 陣風箭頭
    if (s.gustWarn > 0 || s.gust > 0) { const d = s.gustDir || 1, ax = cx - d * 30, ay = y + 32; ctx.globalAlpha = s.gust > 0 ? 1 : 0.5 + 0.5 * Math.sin(time * 14); text(d > 0 ? '💨➡' : '⬅💨', ax, ay, { size: 18, outline: null }); ctx.globalAlpha = 1; }
    ctx.restore();
    fit(ridge ? T('從後面看・稜線', 'From behind · ridge') : T('從後面看', 'View from behind'), cx, y + 10, w - 10, { size: 10.5, color: '#cfe3f1', weight: 700 });
    text(T('懸崖', 'Drop'), x + w - 18, top + 14, { size: 10, color: '#a9bacb', outline: null });
    if (ridge) text(T('懸崖', 'Drop'), x + 18, top + 14, { size: 10, color: '#a9bacb', outline: null });
    else text(T('山壁', 'Wall'), x + 14, y + 30, { size: 10, color: '#dfe6f4', outline: null });
  }
  /** 一行操作提示（畫在畫面上，固定位置，不會和飄字疊在一起）。 */
  function hint() {
    const s = cg.s, Lv = lvNow(), seg = M.segAt(Lv, s.x), ahead = M.segAt(Lv, s.x + 2.2), sh = s.sh, near = sh.x - s.x < Lv.sight;
    if (cg.stage === 'ready') return [T('👆 按住「潛行」或按住畫面：往前走', '👆 Hold “Sneak” or hold the screen to creep forward'), '#ffd56a'];
    if (cg.stage !== 'play') return null;
    if (s.ph === 'fly') return null;
    if (s.ph === 'charge') return [Lv.arc >= 0.75 ? T('黃色✕對準岩羊就放開！', 'Let go when the yellow ✕ is on the sheep!') : T('看黃點的方向，覺得夠遠就放開！', 'Follow the yellow dots and let go when it looks far enough!'), '#ffd56a'];
    if (near && sh.ph === 'look') return [T('👀 岩羊在看！不要動', '👀 The sheep is looking! Freeze'), '#ff9a8a'];
    if (near && sh.ph === 'warn') return [T('❕ 牠要抬頭了，停下來！', '❕ It is about to look up: stop!'), '#ffd34d'];
    if (s.sink > 0.08 && !s.spread) return [T('⚠️ 往下陷！按住「🐾 張開大腳掌」', '⚠️ Sinking! Hold “🐾 Big paws”'), '#ffb4a8'];
    if (seg[0] === 'loose' && s.spread && s.sink > 0.05) return [T('🐢 鬆雪要更慢：放開一下再走', '🐢 Slower on loose snow: let go, then go again'), '#ffb4a8'];
    if (seg[0] === 'ledge') {
      const o = seg[3], hw = M.widthAt(o, s.x) / 200, xc = M.com(s.b, s.u);
      if (s.gustWarn > 0) return [T(`💨 陣風要來了！${s.gustDir > 0 ? '準備把尾巴甩向山壁 ⬅' : '風往山壁吹，尾巴別甩太多'}`, `💨 A gust is coming! ${s.gustDir > 0 ? 'Get ready to swing your tail to the wall ⬅' : 'It blows towards the wall: do not over-swing'}`), '#cfe3f1'];
      if (xc > hw * 0.5) return [T('⬅ 重心往懸崖跑了：尾巴甩向左邊！', '⬅ Your centre is drifting to the drop: tail to the left!'), '#ffd56a'];
      if (xc < -hw * 0.5 && M.onRidge(o, s.x)) return [T('尾巴甩向右邊 ➡ 重心快從另一邊掉下去了', 'Tail to the right ➡ you are tipping off the other side'), '#ffd56a'];
      if (s.walled) return [T('靠到山壁了：尾巴可以放鬆一點', 'Leaning on the wall: ease your tail a little'), '#cfe3f1'];
      return [T('🎋 青色點留在綠色上面，慢慢走', '🎋 Keep the cyan dot on the green and walk slowly'), '#cfe3f1'];
    }
    if (['snow', 'loose'].includes(ahead[0]) && !['snow', 'loose'].includes(seg[0])) return [T('🐾 前面是雪：按住「張開大腳掌」', '🐾 Snow ahead: hold “Big paws”'), '#cfe3f1'];
    if (ahead[0] === 'ledge' && seg[0] !== 'ledge') return [T('🎋 前面是窄岩脊：準備用尾巴', '🎋 Narrow ledge ahead: get your tail ready'), '#cfe3f1'];
    if (s.noise > M.LOUD && sh.x - s.x < Lv.hear) return [s.sink > 0.05 ? T('🔊 踩進雪裡嘎吱響！張開腳掌、走慢一點', '🔊 Crunching in the snow! Spread your paws, slow down') : T('🔊 太大聲了！走慢一點', '🔊 Too loud! Slow down'), '#ffb4a8'];
    for (const c of Lv.cams || []) if (c - s.x > 0 && c - s.x < 2.5) return [T('📷 相機！慢慢走過去', '📷 Camera! Walk past slowly'), '#cfe3f1'];
    if (s.x >= M.zoneOf(Lv)) return [s.x >= Lv.edge - 0.05 ? T('🐆 按住「撲」蓄力，等岩羊低頭吃草', '🐆 Hold “Pounce” to power up while the sheep is grazing') : T('🐆 到撲擊台了：走到懸崖邊，或直接按住「撲」', '🐆 Pounce rock: go to the edge, or hold “Pounce” now'), '#ffd56a'];
    return [T('🌿 岩羊低頭吃草：快走！', '🌿 The sheep is grazing: move!'), '#b8ffcf'];
  }
  function drawGame(dt) {
    screen(); camUpdate(dt);
    const shx = shake > 0 ? rnd(-6, 6) * shake : 0, shy = shake > 0 ? rnd(-6, 6) * shake : 0;
    ctx.save(); ctx.translate(shx, shy);
    drawSky(); drawTerrain(); drawSheepAndCat(); drawAim();
    ctx.restore();
    drawParts(); drawWeather(dt);
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${cg.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); }
    if (cg.camFlash > 0) { ctx.fillStyle = `rgba(255,255,255,${cg.camFlash * 1.6})`; ctx.fillRect(0, 0, cw, ch); }
    if (cg.slow) { ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(0, 0, cw, 26); ctx.fillRect(0, ch - 26, cw, 26); }
    if (cg.stage !== 'ready') { drawHud(); drawSheepLamp(); drawPressure(); drawBalance(); }
    const h = hint(); if (h) fit(h[0], cw / 2 - (cg.stage === 'play' ? (narrow ? 22 : 30) : 0), narrow ? 100 : 104, cw - (narrow ? 150 : 200), { size: narrow ? 13 : 16, color: h[1] });
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(8,14,24,.35)'; ctx.fillRect(0, 0, cw, ch);
      fit(L(LEVEL_TEXT[lvNow().id].name), cw / 2, ch * 0.34, cw - 30, { size: narrow ? 20 : 28, color: '#fff3d6' });
      text(T('按「出發」或點畫面開始', 'Press Go or tap the screen'), cw / 2, ch * 0.34 + (narrow ? 30 : 38), { size: narrow ? 13 : 16, color: '#cfe3f1' });
    }
  }

  // ---------- 玩法二：雪豹研究站（畫面用 1000×640 的座標） ----------
  const VIEW = { w: 1000, h: 640 }; let vs = 1, vx = 0, vy = 0;
  function fitView() { VIEW.w = cw < 560 ? 620 : 1000; vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  const NV = () => VIEW.w;
  function toView(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - vx) / vs, (e.clientY - r.top - vy) / vs]; }
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; parts.length = 0; pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-snowpaw-lab', labDone); } unlock(ST_REC[id]); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  function wrong() { tone('square', 220, 160, 0.2, 0.05); buzz(30); }
  function labBg(top = '#1a2a48', bot = '#2c3d5c') { const g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, NV(), VIEW.h); }
  function vtext(str, x, y, o = {}) { text(str, x, y, { size: 18, ...o }); }

  // 腳掌比一比（舊實驗「雪豹的雪地靴」）
  function footStep(id) {
    const f = M.FEET.find((q) => q.id === id); if (!f) return;
    rs.footSel = id; rs.footT = 0; rs.feetTried[id] = true;
    const sink = M.footSink(f);
    if (sink > 0) { crunch(); setTimeout(crunch, 120); } else { softStep(); ding(); }
    renderPanel();
  }
  function feetQuiz(i) { if (rs.feetQuiz === 0) return; rs.feetQuiz = i; if (i === 0) setTimeout(() => labCard('feet'), 300); else wrong(); renderPanel(); }
  function drawFeet() {
    labBg('#9fb6d6', '#e6eef8'); view();
    const W0 = NV(), n = W0 < 700, gy = n ? 300 : 330;
    ctx.fillStyle = '#f4f8fd'; ctx.fillRect(0, gy, W0, VIEW.h - gy);
    ctx.fillStyle = '#d6e3f2'; ctx.fillRect(0, gy + 150, W0, VIEW.h - gy - 150);
    vtext(T('同樣 40 公斤，踩在深雪上（雪撐得住 7.5 kPa）', 'The same 40 kg on deep snow (it holds 7.5 kPa)'), W0 / 2, 34, { size: n ? 20 : 24, color: '#173052', outline: 'rgba(255,255,255,.8)' });
    const cols = M.FEET.length, gap = W0 / cols;
    M.FEET.forEach((f, i) => {
      const cx = gap * (i + 0.5), tried = rs.feetTried[f.id], sel = rs.footSel === f.id;
      const k = sel ? clamp(rs.footT / 0.5, 0, 1) : tried ? 1 : 0, sink = M.footSink(f) * k, P = M.footP(f);
      const wpx = clamp(Math.sqrt(f.area) * (n ? 2.6 : 3.4), 30, gap - 16), dep = sink * 110;
      // 腳印的洞
      if (k > 0) { ctx.fillStyle = '#b9cde4'; rrect(cx - wpx / 2, gy, wpx, dep + 6, 6); ctx.fill(); }
      // 腳
      const fy = gy - 70 * (1 - k) + dep;
      ctx.fillStyle = f.id === 'shoe' ? '#ff7a59' : f.id === 'snowshoe' ? '#6b8fb8' : FUR; rrect(cx - wpx / 2, fy - 24, wpx, 24, 10); ctx.fill();
      if (f.id === 'paw' || f.id === 'spread') { ctx.fillStyle = FUR2; for (let t = 0; t < 4; t++) { ctx.beginPath(); ctx.arc(cx - wpx * 0.36 + t * wpx * 0.24, fy - 26, wpx * (f.id === 'spread' ? 0.1 : 0.08), 0, 7); ctx.fill(); } }
      if (f.id === 'snowshoe') { ctx.strokeStyle = '#2a3a52'; ctx.lineWidth = 2; for (let t = 1; t < 5; t++) { ctx.beginPath(); ctx.moveTo(cx - wpx / 2 + t * wpx / 5, fy - 22); ctx.lineTo(cx - wpx / 2 + t * wpx / 5, fy - 2); ctx.stroke(); } }
      text(FOOT_TEXT[f.id].ico, cx, fy - 60, { size: n ? 34 : 42, outline: null });
      fit(L(FOOT_TEXT[f.id].name), cx, gy + 175, gap - 10, { size: n ? 15 : 19, color: '#173052', outline: 'rgba(255,255,255,.8)' });
      fit(`${f.area} cm²`, cx, gy + 202, gap - 10, { size: n ? 14 : 17, color: '#2f4a6e', outline: null, weight: 700 });
      if (tried) {
        fit(`${f1(P)} kPa`, cx, gy + 232, gap - 10, { size: n ? 18 : 22, color: P > M.THR.snow ? '#c0392b' : '#1e8a4c', outline: 'rgba(255,255,255,.85)' });
        fit(P > M.THR.snow ? T('陷下去', 'Sinks') : T('浮在雪上', 'Stays on top'), cx, gy + 262, gap - 10, { size: n ? 14 : 17, color: P > M.THR.snow ? '#c0392b' : '#1e8a4c', outline: null });
      } else fit(T('點一下踩踩看', 'Tap to try'), cx, gy + 232, gap - 10, { size: n ? 14 : 16, color: '#5d7795', outline: null });
    });
  }
  // 找重心（舊實驗「雪豹走窄岩：找重心」）
  const balNow = () => { const r = M.BAL[Math.min(rs.balR, M.BAL.length - 1)]; return rs.balMoved ? { ...r, body: 6 } : r; };
  function balMove(d) {
    if (rs.balOk || rs.balR >= M.BAL.length) return;
    const i = clamp(M.BAL_TAILS.indexOf(rs.balTail) + d, 0, M.BAL_TAILS.length - 1); rs.balTail = M.BAL_TAILS[i]; rs.balTried[rs.balTail] = true; tone('triangle', 500 + i * 60, 500 + i * 60, 0.06, 0.05);
    balCheck(); renderPanel();
  }
  function balCheck() {
    const c = M.balCheck(balNow(), rs.balTail);
    if (c.ok && !rs.balOk) { rs.balOk = true; ding(); confetti(cw / 2, ch * 0.4); }
  }
  function balBody() { if (rs.balR !== 2 || rs.balMoved || rs.balOk) return; rs.balMoved = true; pop(600, 0.1); balCheck(); renderPanel(); }
  function balNext() { if (!rs.balOk) return; rs.balR++; rs.balOk = false; rs.balTail = 0; rs.balMoved = false; rs.balTried = {}; pop(600, 0.1); if (rs.balR >= M.BAL.length) labCard('balance'); else renderPanel(); }
  const balStuck = () => rs.balR === 2 && !rs.balMoved && rs.balTried[-60];
  function drawBalanceLab() {
    labBg('#17223a', '#2a3550'); view();
    const W0 = NV(), n = W0 < 700, r = balNow(), c = M.balCheck(r, rs.balTail), k = n ? 7 : 9, cx = W0 / 2, top = n ? 430 : 450;
    const done = rs.balR >= M.BAL.length;
    vtext(done ? T('三題都完成！', 'All three done!') : T(`第 ${rs.balR + 1}/3 題：身體偏 ${r.body} 公分，岩面寬 ${r.width} 公分`, `Round ${rs.balR + 1}/3: body ${r.body} cm off-centre, rock ${r.width} cm wide`), W0 / 2, 34, { size: n ? 19 : 24, color: '#fff3d6' });
    // 岩石和腳底範圍
    ctx.fillStyle = '#626874'; ctx.beginPath(); ctx.moveTo(cx - r.width / 2 * k, top); ctx.lineTo(cx + r.width / 2 * k, top); ctx.lineTo(cx + r.width * k, VIEW.h); ctx.lineTo(cx - r.width * k, VIEW.h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5be28a'; ctx.fillRect(cx - c.h * k, top - 4, c.h * 2 * k, 8);
    // 身體、尾巴（尾巴畫到尾巴重心的位置）
    const bx = cx + r.body * k, by = top - 150, tx = cx + (r.body + rs.balTail) * k;
    ctx.strokeStyle = FUR2; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx, by + 60); ctx.quadraticCurveTo((bx + tx) / 2, by + 150, tx, by + 70); ctx.stroke();
    ctx.fillStyle = SPOT; ctx.beginPath(); ctx.arc(tx, by + 70, 10, 0, 7); ctx.fill();
    ctx.fillStyle = FUR; ctx.beginPath(); ctx.ellipse(bx, by, 70, 80, 0, 0, 7); ctx.fill();
    ctx.fillStyle = FUR2; for (const kk of [-1, 1]) { ctx.beginPath(); ctx.arc(bx + kk * 38, by - 72, 18, 0, 7); ctx.fill(); }
    for (const [rx, ry] of [[-30, -20], [25, 10], [-5, 40], [35, -35]]) rosette(bx + rx, by + ry, 11);
    ctx.strokeStyle = FUR; ctx.lineWidth = 18; for (const kk of [-1, 1]) { ctx.beginPath(); ctx.moveTo(bx + kk * 30, by + 60); ctx.lineTo(cx + kk * Math.min(c.h, 5) * k, top - 4); ctx.stroke(); }
    // 整體重心
    const gx = cx + c.xc * k;
    ctx.strokeStyle = c.ok ? '#94f0ff' : '#ff5a3d'; ctx.setLineDash([8, 8]); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx, by); ctx.lineTo(gx, top); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = c.ok ? '#4fe3ff' : '#ff5a3d'; ctx.beginPath(); ctx.arc(gx, by, 13, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
    vtext(T(`整體重心 ${f1(c.xc)} 公分`, `Centre of mass ${f1(c.xc)} cm`), gx, by - 110, { size: n ? 17 : 20, color: c.ok ? '#94f0ff' : '#ffb4a8' });
    vtext(T(`尾巴 ${rs.balTail > 0 ? '+' : ''}${rs.balTail} 公分`, `Tail ${rs.balTail > 0 ? '+' : ''}${rs.balTail} cm`), tx, by + 120, { size: n ? 15 : 17, color: '#fff3d6' });
    vtext(T('身體 40 kg＋尾巴 6 kg（示範）', 'Body 40 kg + tail 6 kg (example)'), W0 / 2, VIEW.h - 22, { size: 15, color: '#a9bacb' });
    if (rs.balOk) vtext(T('✓ 站穩了！', '✓ Balanced!'), W0 / 2, 76, { size: 26, color: '#7dffa0' });
  }
  // 冷冷的夜：尾巴毛毯＋鼻腔暖氣
  const warmLoss = () => 100 - (rs.warm.curl ? 30 : 0) - (rs.warm.tail ? 28 : 0);
  function warmDo(id) {
    if (rs.warm[id]) return;
    if (id === 'tail' && !rs.warm.curl) { wrong(); rs.warmHint = true; renderPanel(); return; }
    rs.warm[id] = true; rs.warmHint = false;
    if (id === 'breath') { rs.breathT = 0; hiss(800, 400, 1.4, 0.06); } else { pop(500, 0.1); ding(); }
    if (rs.warm.curl && rs.warm.tail && rs.warm.breath) setTimeout(() => labCard('warm'), id === 'breath' ? 1600 : 300);
    renderPanel();
  }
  function drawWarm() {
    labBg('#0b1430', '#1d2c4a'); view();
    const W0 = NV(), n = W0 < 700, cx = n ? W0 / 2 - 40 : 420, gy = n ? 400 : 420;
    for (let i = 0; i < 50; i++) { ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.3 * Math.sin(time + i)})`; ctx.fillRect((i * 97) % W0, (i * 41) % 200, 2, 2); }
    ctx.fillStyle = '#5d626c'; ctx.beginPath(); ctx.ellipse(cx, gy + 40, 260, 60, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(cx - 260, gy + 40, 520, VIEW.h);
    ctx.fillStyle = '#eef4fb'; ctx.beginPath(); ctx.ellipse(cx, gy - 12, 250, 22, 0, Math.PI, 0); ctx.fill();
    // 睡著的雪豹：縮成一團、尾巴蓋鼻子
    const curl = rs.warm.curl ? 1 : 0, tail = rs.warm.tail ? 1 : 0;
    ctx.save(); ctx.translate(cx, gy - 20);
    ctx.fillStyle = FUR; ctx.beginPath(); ctx.ellipse(0, -55, lerp(170, 120, curl), lerp(55, 75, curl), 0, 0, 7); ctx.fill();
    for (const [rx, ry] of [[-80, -70], [-30, -90], [20, -70], [60, -95], [-50, -40], [40, -40]]) rosette(rx * lerp(1, 0.75, curl), ry, 11);
    const hx = lerp(190, 95, curl), hy = lerp(-50, -40, curl);
    ctx.fillStyle = FUR; ctx.beginPath(); ctx.arc(hx, hy, 45, 0, 7); ctx.fill();
    ctx.fillStyle = FUR2; ctx.beginPath(); ctx.arc(hx - 15, hy - 40, 13, 0, 7); ctx.arc(hx + 18, hy - 40, 13, 0, 7); ctx.fill();
    ctx.strokeStyle = '#6a5d55'; ctx.lineWidth = 3; for (const kk of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + kk * 16, hy - 6, 7, 0.2, Math.PI - 0.2); ctx.stroke(); }
    ctx.fillStyle = '#6a5d55'; ctx.beginPath(); ctx.arc(hx + 30, hy + 12, 6, 0, 7); ctx.fill();
    // 尾巴
    ctx.strokeStyle = FUR2; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.beginPath();
    if (tail) { ctx.moveTo(-110, -40); ctx.quadraticCurveTo(-40, 40, hx + 10, hy + 10); }
    else { ctx.moveTo(lerp(-160, -110, curl), -45); ctx.quadraticCurveTo(-260, 0, -330, -20); }
    ctx.stroke(); ctx.strokeStyle = FUR; ctx.lineWidth = 26; ctx.stroke();
    ctx.restore();
    // 呼吸：鼻腔把冷空氣變暖
    if (rs.breathT >= 0) {
      const t = rs.breathT, nx = cx + hx + 30, ny = gy - 20 + hy + 12;
      for (let i = 0; i < 12; i++) { const k = clamp(t * 0.8 - i * 0.07, 0, 1); if (k <= 0 || k >= 1) continue; const x = lerp(nx + 120, nx - 90, k), y = ny - 10 + Math.sin(k * 6 + i) * 6; ctx.fillStyle = k < 0.4 ? '#7fc4ff' : k < 0.7 ? '#ffd56a' : '#ff8a5a'; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill(); }
      if (t > 0.5) { vtext('−20°C', nx + 120, ny - 40, { size: 18, color: '#9fd0ff' }); vtext(T('變暖了 →肺', 'warmed → lungs'), nx - 110, ny - 40, { size: 18, color: '#ffb48a' }); }
    }
    // 溫度計：散掉的熱
    const tx = n ? W0 - 60 : 860, ty = 120, th = 300, loss = warmLoss();
    ctx.fillStyle = '#1b2738'; rrect(tx - 18, ty, 36, th, 18); ctx.fill();
    ctx.fillStyle = loss > 60 ? '#ff7a5a' : '#ffd56a'; rrect(tx - 12, ty + th * (1 - loss / 100) + 6, 24, th * loss / 100 - 12, 12); ctx.fill();
    vtext(T('散掉的熱', 'Heat lost'), tx, ty - 22, { size: 18, color: '#fff3d6' }); vtext(`${loss}`, tx, ty + th + 24, { size: 22 });
    vtext(T('高山的夜晚 −20°C', 'A mountain night, −20°C'), n ? W0 / 2 : 420, 40, { size: n ? 20 : 26, color: '#cfe3f1' });
  }
  // 聽聽誰在叫
  function voicePlay() {
    const v = M.VOICE[Math.min(rs.vI, M.VOICE.length - 1)]; rs.vPlayed = true; rs.vWave = 1.6; ac();
    if (v.id === 'roar') roar(); else if (v.id === 'chuff') chuff(); else if (v.id === 'mew') mew(); else yowl();
    renderPanel();
  }
  function voiceAnswer(isLeopard) {
    if (rs.vI >= M.VOICE.length || rs.vAns !== null) return;
    const v = M.VOICE[rs.vI]; rs.vAns = isLeopard === v.leopard ? 'right' : 'wrong';
    if (rs.vAns === 'right') ding(); else wrong();
    renderPanel();
  }
  function voiceNext() { if (rs.vAns !== 'right') { rs.vAns = null; renderPanel(); return; } rs.vI++; rs.vAns = null; rs.vPlayed = false; pop(600, 0.1); if (rs.vI >= M.VOICE.length) labCard('voice'); else renderPanel(); }
  function drawVoice() {
    labBg('#202a44', '#3a3550'); view();
    const W0 = NV(), n = W0 < 700, done = rs.vI >= M.VOICE.length;
    vtext(done ? T('四個聲音都聽完了！', 'All four sounds done!') : T(`第 ${rs.vI + 1}/4 個聲音：是雪豹嗎？`, `Sound ${rs.vI + 1}/4: is it a snow leopard?`), W0 / 2, 40, { size: n ? 21 : 26, color: '#fff3d6' });
    const v = M.VOICE[Math.min(rs.vI, 3)], cy = 270;
    // 聲波
    ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 4; ctx.beginPath();
    for (let x = 80; x <= W0 - 80; x += 4) { const k = (x - 80) / (W0 - 160), amp = rs.vWave > 0 ? 70 * Math.sin(k * Math.PI) * clamp(rs.vWave, 0, 1) : 6; const f = v.id === 'roar' ? 0.05 : v.id === 'chuff' ? 0.3 : v.id === 'mew' ? 0.12 : 0.08; const env = v.id === 'chuff' ? (Math.sin(k * Math.PI * 6) > 0 ? 1 : 0.15) : 1; ctx.lineTo(x, cy + Math.sin(x * f + time * 12) * amp * env); }
    ctx.stroke();
    if (!done) vtext(rs.vPlayed || !audio.on ? `${VOICE_TEXT[v.id].ico} ${L(VOICE_TEXT[v.id].name)}` : T('先按「▶ 播放聲音」', 'Press “▶ Play the sound” first'), W0 / 2, 420, { size: n ? 19 : 24, color: '#fff3d6' });
    vtext(T('（電腦合成的示意聲音）', '(Computer-made sound effects)'), W0 / 2, VIEW.h - 26, { size: 15, color: '#a9bacb' });
  }
  // 親戚樹
  function kinPick(id) { if (rs.kinPick === 'tiger') return; rs.kinPick = id; if (id === 'tiger') { ding(); confetti(cw / 2, ch * 0.4); } else wrong(); renderPanel(); }
  function kinAlt(i) { if (rs.kinPick !== 'tiger') return; rs.kinAlt[i] = true; tone('sine', 400 + i * 200, 500 + i * 200, 0.2, 0.08); if (ALT.every((_, j) => rs.kinAlt[j])) setTimeout(() => labCard('kin'), 400); renderPanel(); }
  function drawKin() {
    labBg('#1b2a2a', '#283a3a'); view();
    const W0 = NV(), n = W0 < 700;
    vtext(T('貓科的親戚樹（簡化）', 'The cat family tree (simplified)'), W0 / 2, 34, { size: n ? 21 : 26, color: '#fff3d6' });
    const tips = [['cat', '🐈', T('家貓', 'House cat')], ['lion', '🦁', T('獅子', 'Lion')], ['leopard', '🐆', T('花豹', 'Leopard')], ['jaguar', '🐾', T('美洲豹', 'Jaguar')], ['tiger', '🐅', T('老虎', 'Tiger')], ['snow', '❄️', T('雪豹', 'Snow leopard')]];
    const tx = (i) => 70 + i * (W0 - 140) / 5, ty = n ? 330 : 300, root = n ? 520 : 520;
    ctx.strokeStyle = '#9fe3b4'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1, y2); ctx.lineTo(x2, y2); ctx.stroke(); };
    // 家貓 vs 豹屬
    const pan = root - 70, lionG = pan - 60, tigG = pan - 60;
    line(tx(0), ty + 30, (tx(0) + tx(3)) / 2, root); line((tx(1) + tx(5)) / 2, pan, (tx(0) + tx(3)) / 2, root);
    line(tx(2.0), lionG, (tx(1) + tx(5)) / 2, pan);
    const placed = rs.kinPick === 'tiger';
    if (placed) { line(tx(4.5), tigG, (tx(1) + tx(5)) / 2, pan); line(tx(4), ty + 30, tx(4.5), tigG); line(tx(5), ty + 30, tx(4.5), tigG); }
    else line(tx(4), ty + 30, (tx(1) + tx(5)) / 2, pan);
    for (const i of [1, 2, 3]) line(tx(i), ty + 30, tx(2), lionG);
    ctx.fillStyle = '#9fe3b4'; ctx.beginPath(); ctx.arc((tx(0) + tx(3)) / 2, root, 8, 0, 7); ctx.fill();
    vtext(T('豹屬（會吼的大貓）', 'Panthera (roaring cats)'), (tx(1) + tx(5)) / 2, pan + 26, { size: n ? 14 : 17, color: '#cfe3f1' });
    tips.forEach(([id, ico, name], i) => {
      const x = tx(i), show = id !== 'snow' || placed;
      if (!show) { ctx.setLineDash([6, 6]); ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, ty - 10, 34, 0, 7); ctx.stroke(); ctx.setLineDash([]); vtext('?', x, ty - 10, { size: 30, color: '#ffd56a' }); return; }
      text(ico, x, ty - 14, { size: n ? 34 : 44, outline: null }); vtext(name, x, ty + 22, { size: n ? 14 : 18, color: '#fff' });
    });
    if (placed) {
      vtext(T('雪豹的高山基因：EPAS1 特別版本（示意）', 'High-altitude gene: special EPAS1 version (illustration)'), W0 / 2, n ? 120 : 110, { size: n ? 15 : 19, color: '#ffd56a' });
      ALT.forEach((a, i) => { const x = W0 / 2 + (i - 1) * (n ? 150 : 200), y = n ? 200 : 190, on = rs.kinAlt[i]; ctx.fillStyle = '#1b2738'; rrect(x - 40, y - 50, 80, 60, 8); ctx.fill(); if (on) { ctx.fillStyle = '#ffd56a'; rrect(x - 40, y + 10 - 60 * a.k, 80, 60 * a.k, 8); ctx.fill(); } vtext(`${a.m} m`, x, y + 26, { size: 16, color: '#cfe3f1' }); });
    }
  }
  // AI 認斑紋
  const aiPhoto = () => M.PHOTOS[Math.min(rs.aiI, M.PHOTOS.length - 1)];
  function aiAnswer(id) {
    if (rs.aiI >= M.PHOTOS.length || rs.aiAns === 'right') return;
    const ok = id === aiPhoto().cat; rs.aiAns = ok ? 'right' : 'wrong'; rs.aiPick = id; rs.aiT = 0;
    if (ok) { ding(); tone('sine', 600, 1200, 0.4, 0.06, 0.2); } else wrong();
    renderPanel();
  }
  function aiNext() { if (rs.aiAns !== 'right') return; rs.aiI++; rs.aiAns = null; rs.aiPick = null; pop(600, 0.1); if (rs.aiI >= M.PHOTOS.length) labCard('ai'); else renderPanel(); }
  const spotCache = {};
  const spotsOf = (seed) => (spotCache[seed] ||= M.rosettes(seed));
  function patch(x, y, w, h, seed, { dx = 0, dy = 0, ir = false, noise = 0 } = {}) {
    ctx.save(); rrect(x, y, w, h, 10); ctx.clip();
    ctx.fillStyle = ir ? '#b9b9b9' : FUR; ctx.fillRect(x, y, w, h);
    const k = w / 100;
    for (const r of spotsOf(seed)) {
      const px = x + (r.x + dx) * k, py = y + (r.y + dy) * k;
      ctx.strokeStyle = ir ? '#2a2a2a' : SPOT; ctx.lineWidth = r.r * k * 0.6;
      if (r.open) { ctx.beginPath(); ctx.arc(px, py, r.r * k, r.rot, r.rot + 5.2); ctx.stroke(); } else { ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(px, py, r.r * k * 0.7, 0, 7); ctx.fill(); }
    }
    if (noise) { ctx.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < noise; i++) { ctx.beginPath(); ctx.arc(x + ((i * 53) % 100) * k, y + ((i * 29) % 60) * k, 2.5 * k, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
  const aiCardRect = (i) => { const W0 = NV(), n = W0 < 700, w = n ? 170 : 220, gap = (W0 - w * 3) / 4; return { x: gap + i * (w + gap), y: 70, w, h: w * 0.6 }; };
  function drawAi() {
    labBg('#16202e', '#22303f'); view();
    const W0 = NV(), n = W0 < 700, done = rs.aiI >= M.PHOTOS.length, ph = aiPhoto();
    vtext(T('認識的雪豹', 'Known snow leopards'), W0 / 2, 36, { size: n ? 18 : 22, color: '#fff3d6' });
    M.CATS.forEach((c, i) => { const r = aiCardRect(i); patch(r.x, r.y, r.w, r.h, c.seed); ctx.strokeStyle = rs.aiPick === c.id ? (rs.aiAns === 'right' ? '#7dffa0' : '#ff7a62') : '#ffffff55'; ctx.lineWidth = 4; rrect(r.x, r.y, r.w, r.h, 10); ctx.stroke(); vtext(T(`雪豹 ${c.id}`, `Leopard ${c.id}`), r.x + r.w / 2, r.y + r.h + 18, { size: 17 }); });
    if (done) { vtext(T('四張照片都認完了！', 'All four photos identified!'), W0 / 2, 420, { size: 26, color: '#7dffa0' }); return; }
    const pw = n ? 330 : 420, phh = pw * 0.6, px = W0 / 2 - pw / 2, py = n ? 290 : 300;
    const seed = ph.cat === 'new' ? ph.seed : M.CATS.find((c) => c.id === ph.cat).seed;
    patch(px, py, pw, phh, seed, { dx: ph.dx, dy: ph.dy, ir: true, noise: 14 });
    ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 3; rrect(px, py, pw, phh, 10); ctx.stroke();
    vtext(T(`📷 自動相機照片 ${rs.aiI + 1}/4（夜間紅外線）`, `📷 Camera-trap photo ${rs.aiI + 1}/4 (night infrared)`), W0 / 2, py - 18, { size: n ? 15 : 18, color: '#cfe3f1' });
    // AI 比對的連線
    if (rs.aiAns === 'right' && ph.cat !== 'new') {
      const ci = M.CATS.findIndex((c) => c.id === ph.cat), r = aiCardRect(ci), spots = spotsOf(seed), k1 = r.w / 100, k2 = pw / 100, t = clamp(rs.aiT / 1.2, 0, 1);
      ctx.strokeStyle = 'rgba(125,255,160,.7)'; ctx.lineWidth = 2;
      spots.slice(0, Math.ceil(spots.length * t)).forEach((s) => { const x2 = px + (s.x + ph.dx) * k2, y2 = py + (s.y + ph.dy) * k2; if (x2 < px || x2 > px + pw || y2 < py || y2 > py + phh) return; ctx.beginPath(); ctx.moveTo(r.x + s.x * k1, r.y + s.y * k1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.fillStyle = '#7dffa0'; ctx.beginPath(); ctx.arc(x2, y2, 4, 0, 7); ctx.fill(); });
      vtext(T(`AI：斑紋相符 ✓`, `AI: spots match ✓`), W0 / 2, py + phh + 26, { size: 20, color: '#7dffa0' });
    } else if (rs.aiAns === 'right') vtext(T('AI：找不到相符的斑紋 → 新的雪豹！', 'AI: no matching spots → a new snow leopard!'), W0 / 2, py + phh + 26, { size: n ? 17 : 20, color: '#ffd56a' });
  }

  // ---------- 版面 ----------
  function gameTalk() {
    const lv = lvNow(), s = cg.s, sh = s.sh, seg = M.segAt(lv, s.x), near = sh.x - s.x < lv.sight;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'top') return cg.demo ? T('看到了嗎？岩羊<b>抬頭就停</b>、低頭就走；雪地<b>張開大腳掌</b>；岩脊上用<b>尾巴</b>把青色點留在綠色上；最後<b>從高處往下撲</b>。換你！', 'See? <b>Freeze when the sheep looks up</b> and move when it grazes; <b>spread your paws</b> on snow; use your <b>tail</b> to keep the cyan dot on the green; then <b>pounce down from high ground</b>. Your turn!') : clearTalk(lv.id);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result === 'fall' ? (s.why || 'fallOut') : cg.result])} ${fixTalk()}${cg.fresh === 'oops' ? T(' 你拿到一張<b>收集卡</b>：雪豹的難關！', ' You got a <b>collector card</b>: hard times for snow leopards!') : ''}`;
    if (cg.demo) return T('看隊長示範：岩羊<b>低頭吃草</b>才走，<b>抬頭</b>就停；遇到雪就<b>張開大腳掌</b>，岩脊上用<b>尾巴</b>平衡。', 'Watch the Captain: move only while the sheep <b>grazes</b> and stop when it <b>looks up</b>; <b>spread your paws</b> on snow and use your <b>tail</b> on the ledge.');
    if (s.ph === 'charge') return T('<b>蓄力中！</b>力氣會一直變大、再變小。從越高的地方往下撲，在空中飛得越久，就跳得越遠——這就是<b>利用重力</b>。', '<b>Powering up!</b> The power rises and then falls again. The higher you leap from, the longer you fly and the further you go: <b>gravity helps</b>.');
    if (s.ph === 'fly') return T('<b>飛撲！</b>', '<b>Leap!</b>');
    if (near && sh.ph === 'look') return T('<b>岩羊抬頭了，不要動！</b>雪豹灰白色的毛和斑點，不動的時候就像一塊石頭。', '<b>The sheep is looking: freeze!</b> When it keeps still, a snow leopard’s grey, spotted coat makes it look like a rock.');
    if (s.sink > 0.1 && !s.spread) return T('<b>往下陷了！</b>40 公斤壓在小小的腳掌上，壓力比雪撐得住的還大。按住「🐾 張開大腳掌」，面積變兩倍，壓力就變一半。', '<b>You are sinking!</b> 40 kg on small paws is more pressure than the snow can hold. Hold “🐾 Big paws”: twice the area, half the pressure.');
    if (seg[0] === 'loose') return T('<b>鬆雪更軟！</b>走路時腳踩得比較用力，壓力會變大。張開腳掌，<b>一小段一小段慢慢走</b>，看左下角的壓力別超過白線。', '<b>Loose snow is softer!</b> Each step pushes harder than standing, so pressure rises. Spread your paws and <b>walk in short, slow bursts</b>, keeping the bottom-left bar under the white line.');
    if (seg[0] === 'ledge') {
      if (M.onRidge(seg[3], s.x)) return T('<b>刀鋒稜線！</b>兩邊都是懸崖：青色點往右就把尾巴甩向左，往左就甩向右，<b>不要甩過頭</b>。', '<b>Knife-edge ridge!</b> Drops on both sides: if the cyan dot drifts right, swing your tail left; if it drifts left, swing right. <b>Do not overdo it.</b>');
      return T('<b>窄岩脊！</b>雪豹的尾巴差不多和身體一樣長。身體往懸崖偏，就把<b>尾巴甩向山壁</b>，整隻雪豹的重心就回到腳底上方。', '<b>Narrow ledge!</b> A snow leopard’s tail is nearly as long as its body. When your body leans towards the drop, <b>swing the tail towards the wall</b> and your overall centre of mass comes back over your feet.');
    }
    if (s.noise > M.LOUD && sh.x - s.x < lv.hear) return (s.sink > 0.05 ? T('<b>踩進雪裡嘎吱響！</b>雪豹毛茸茸的大腳掌像<b>消音器</b>，可是陷進雪裡就會發出聲音。張開大腳掌、走慢一點，浮在雪上就安靜了。', '<b>Crunch, crunch!</b> Furry paws work like <b>silencers</b>, but sinking into snow is noisy. Spread your paws and slow down to stay quietly on top.') : T('<b>腳步太大聲了！</b>走慢一點。', '<b>Your steps are too loud!</b> Slow down.'));
    if (s.x >= M.zoneOf(lv)) return T('<b>到撲擊台了！</b>走到懸崖邊，等岩羊<b>低頭吃草</b>，按住「🐆 撲」蓄力，落點對準了就放開。', '<b>You are on the pounce rock!</b> Go to the edge, wait until the sheep is <b>grazing</b>, hold “🐆 Pounce” to power up and let go when the landing spot is right.');
    if (lv.esc) return T('<b>快一點！</b>岩羊一邊吃草一邊往懸崖走。牠低頭的時候就趕快前進。', '<b>Hurry!</b> The sheep is grazing its way towards the cliffs. Move whenever its head is down.');
    return T('<b>按住「潛行」</b>往前走。看右邊的燈：<b>綠色</b>可以走、<b>黃色</b>準備停、<b>紅色</b>不要動。', '<b>Hold “Sneak”</b> to move. Watch the light on the right: <b>green</b> go, <b>yellow</b> get ready to stop, <b>red</b> freeze.');
  }
  function clearTalk(id) {
    return {
      first: T('<b>撲到了！</b>雪豹會<b>悄悄靠近、再突然撲上去</b>。牠灰白的毛和梅花斑跟岩石混在一起，所以叫「雪山幽靈」。', '<b>Got it!</b> Snow leopards <b>creep close, then pounce</b>. Their grey, rosetted coat blends into the rocks, which is why they are called “ghosts of the mountains”.'),
      snow: T('<b>雪地也難不倒你！</b>壓力＝重量÷面積。雪豹的<b>大腳掌</b>底下長毛，像雪地靴一樣把重量分散開，壓力小就不會陷；毛茸茸的腳底也像<b>消音器</b>。', '<b>Snow cannot stop you!</b> Pressure = weight ÷ area. A snow leopard’s <b>big, furry paws</b> spread its weight like snowshoes, so the pressure is low and it does not sink; the fur also works like a <b>silencer</b>.'),
      ledge: T('<b>走過岩脊了！</b>能不能站穩，看的是<b>身體加尾巴的整體重心</b>有沒有在腳底上方。雪豹大約 1 公尺長的尾巴就是牠的平衡桿。', '<b>You crossed the ledge!</b> Staying on depends on whether the <b>combined centre of mass of body and tail</b> is over your feet. The snow leopard’s tail, about 1 metre long, is its balancing pole.'),
      storm: T('<b>風雪中也撲到了！</b>從 6 公尺高往下撲，在空中飛得比較久，同樣的力氣可以跳得更遠。常聽說雪豹一跳超過 15 公尺，就是利用高度和重力。', '<b>A catch in a blizzard!</b> Leaping down from 6 metres keeps you in the air longer, so the same push goes further. Snow leopards are said to leap over 15 metres by using height and gravity.'),
      spiti: T('<b>斯皮提谷的雪山幽靈！</b>真實的斯皮提谷，牧民和保育團體一起辦<b>家畜保險</b>，有的村子還留下不放牧的草地給岩羊。科學家用<b>自動相機</b>和斑紋辨認每一隻雪豹，研究牠們住在哪、有多少隻。', '<b>A ghost of Spiti Valley!</b> In the real Spiti Valley, herders and conservation groups run <b>livestock insurance</b>, and some villages leave grazing-free land for wild sheep. Scientists use <b>camera traps</b> and spot patterns to identify each snow leopard and learn where they live and how many there are.'),
    }[id];
  }
  function fixTalk() {
    const r = cg.result, s = cg.s;
    if (r === 'spooked') return T('改進：看右邊的燈，<b>黃色就放開</b>；在雪上要<b>張開大腳掌</b>、鬆雪上<b>一小段一小段走</b>，不要踩進雪裡嘎吱響（腳步聲別超過白線）。', 'Fix: watch the light on the right and <b>let go at yellow</b>; on snow, <b>spread your paws</b>, and on loose snow <b>move in short bursts</b> so you do not crunch into it (keep the footstep bar under the white line).');
    if (r === 'sink') return T('改進：一踩到雪就<b>按住「🐾 張開大腳掌」</b>（面積兩倍、壓力一半）；鬆雪還要<b>慢慢走</b>。', 'Fix: on snow, <b>hold “🐾 Big paws”</b> (twice the area, half the pressure); on loose snow, also <b>walk slowly</b>.');
    if (r === 'fall') return s.why === 'fallIn' ? T('改進：稜線上兩邊都是懸崖，<b>尾巴輕輕甩</b>，青色點一回到綠色上就放開。', 'Fix: on the ridge both sides drop away, so <b>swing your tail gently</b> and let go as soon as the cyan dot is back on the green.') : T('改進：青色點往右跑，就<b>按住「⬅ 尾巴」</b>把尾巴甩向山壁；看到雪煙（陣風）先停下來。', 'Fix: when the cyan dot drifts right, <b>hold “⬅ Tail”</b> to swing it towards the wall; stop when you see blowing snow (a gust).');
    if (r === 'short') return T('改進：<b>走到懸崖邊</b>再撲，力氣條<b>再滿一點</b>才放開。', 'Fix: <b>go right to the edge</b> before you pounce and let go with <b>more power</b>.');
    if (r === 'long') return T('改進：力氣條<b>少一點</b>就放開，黃色✕對準岩羊。', 'Fix: let go with <b>a little less power</b>, with the yellow ✕ on the sheep.');
    if (r === 'seen') return T('改進：等岩羊<b>低頭吃草（綠燈）</b>才開始蓄力，再放開。', 'Fix: wait until the sheep is <b>grazing (green light)</b> before you power up and let go.');
    return T('改進：岩羊低頭時<b>大膽一點往前走</b>，雪地和岩脊別停太久。', 'Fix: <b>move boldly</b> while the sheep grazes, and do not linger on snow or the ledge.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'feet') {
      if (labDone.feet && rs.feetQuiz === 0) return L(REC.feet.text);
      if (rs.feetQuiz === 1) return T('再想一想：同樣的重量分到<b>兩倍大</b>的面積，每一小塊分到的力是多一倍還是少一半？', 'Think again: the same weight spread over <b>twice the area</b>: does each bit get double the push, or half?');
      if (rs.footSel) { const f = M.FEET.find((q) => q.id === rs.footSel), P = M.footP(f); return `${L(FOOT_TEXT[f.id].who)}：${T(`${f.area} cm²，壓力 ${f1(P)} kPa`, `${f.area} cm², pressure ${f1(P)} kPa`)}。${P > M.THR.snow ? T('比雪撐得住的 7.5 大，<b>陷下去了</b>！', 'More than the 7.5 the snow holds: it <b>sinks</b>!') : T('比 7.5 小，<b>浮在雪上</b>！', 'Less than 7.5: it <b>stays on top</b>!')}`; }
      return T('這是舊實驗「雪豹的雪地靴」：四種腳都是 <b>40 公斤</b>，點一下讓它們踩到深雪上，看哪些會陷下去！', 'This was the old “snow leopard snowshoes” experiment: all four feet carry <b>40 kg</b>. Tap each to step onto deep snow and see which sink!');
    }
    if (st === 'balance') {
      if (rs.balR >= M.BAL.length) return L(REC.balance.text);
      const r = balNow(), c = M.balCheck(r, rs.balTail);
      if (rs.balOk) return rs.balR === 2 ? T('<b>站穩了！</b>身體偏太多的時候，只靠尾巴救不回來，要先把身體移回來。', '<b>Balanced!</b> When the body leans too far, the tail alone cannot save you: move the body back first.') : T(`<b>站穩了！</b>整體重心 ${f1(c.xc)} 公分，在腳底範圍 ±${c.h} 公分裡面。`, `<b>Balanced!</b> The combined centre is ${f1(c.xc)} cm, inside the ±${c.h} cm under the feet.`);
      if (balStuck()) return T('尾巴已經甩到最左邊了，青色點還是在外面！尾巴只有 6 公斤，<b>身體偏太多</b>就救不回來。按「把身體移回來」。', 'The tail is already all the way left and the dot is still outside! The tail is only 6 kg, so it cannot fix a body that leans <b>too far</b>. Press “Move the body back”.');
      return T('這是舊實驗「雪豹走窄岩：找重心」。用 ◀ ▶ 移動尾巴，讓<b>青色的整體重心</b>回到<b>綠色的腳底範圍</b>裡。', 'This was the old “snow leopard balance” experiment. Use ◀ ▶ to move the tail until the <b>cyan combined centre</b> is over the <b>green strip under the feet</b>.');
    }
    if (st === 'warm') {
      const w = rs.warm;
      if (w.curl && w.tail && w.breath) return L(REC.blanket.text);
      if (rs.warmHint) return T('先<b>縮成一團</b>，尾巴才蓋得到臉喔。', 'Curl up first, so the tail can reach your face.');
      if (w.breath) return T('<b>鼻腔又短又寬</b>：冰冷的空氣在鼻子裡先變暖，才進到肺裡，不會凍到身體裡面。', 'The <b>short, wide nasal cavity</b> warms icy air before it reaches the lungs, so the cold does not get inside.');
      if (w.tail) return T('<b>尾巴毛毯！</b>又粗又長的尾巴蓋住臉和鼻子，散掉的熱變少了。', '<b>Tail blanket!</b> The thick, long tail covers the face and nose, so less heat escapes.');
      if (w.curl) return T('縮成一團，露在外面的身體變少，散掉的熱就變少。', 'Curled up, less of the body is exposed, so less heat escapes.');
      return T('零下 20 度的高山夜晚，雪豹要睡覺了。用三個方法幫牠保暖，讓<b>散掉的熱</b>變少！', 'It is a −20 °C mountain night and the snow leopard wants to sleep. Use three tricks to keep it warm and cut the <b>heat lost</b>!');
    }
    if (st === 'voice') {
      if (rs.vI >= M.VOICE.length) return L(REC.voice.text);
      const v = M.VOICE[rs.vI];
      if (rs.vAns === 'right') return `${T('答對了！', 'Right!')} ${L(VOICE_TEXT[v.id].why)}`;
      if (rs.vAns === 'wrong') return T('不對喔，再聽一次想想看：雪豹<b>不會吼</b>，可是會發出很多別的聲音。', 'Not quite. Listen again: snow leopards <b>cannot roar</b>, but they make lots of other sounds.');
      return T('雪豹是「豹屬」大貓，可是<b>不會吼</b>！聽聽看，這個聲音是雪豹發出的嗎？', 'Snow leopards are Panthera big cats, but they <b>cannot roar</b>! Listen: could a snow leopard make this sound?');
    }
    if (st === 'kin') {
      if (labDone.kin && ALT.every((_, j) => rs.kinAlt[j])) return L(REC.kin.text);
      if (rs.kinPick === 'tiger') return `${L(KIN_TEXT.tiger.why)} ${T('再看看高山基因：點三座高度不同的山，住得越高的雪豹，<b>EPAS1</b> 基因的特別版本越多（2025 年研究，長條是示意）。', 'Now the high-altitude gene: tap the three heights. The higher snow leopards live, the more common the special <b>EPAS1</b> version (a 2025 study; the bars are illustrations).')}`;
      if (rs.kinPick) return L(KIN_TEXT[rs.kinPick].why);
      return T('雪豹的名字裡有「豹」，可是牠<b>最近的親戚</b>是誰？把雪豹放到親戚樹上！', 'It is called a snow “leopard”, but who is its <b>closest relative</b>? Put it on the family tree!');
    }
    if (rs.aiI >= M.PHOTOS.length) return L(REC.ai.text);
    if (rs.aiAns === 'right') return aiPhoto().cat === 'new' ? T('<b>對！這是新的雪豹。</b>如果把牠當成認識的雪豹，就會少算一隻；把同一隻當成兩隻，又會多算。所以要仔細比對。', '<b>Yes! A new snow leopard.</b> Mistaking it for a known cat would undercount, and counting one cat twice would overcount, so careful matching matters.') : T('<b>對！</b>AI 把照片裡的斑點和認識的雪豹一個一個比對，再由專家確認。', '<b>Yes!</b> The AI matches the spots in the photo to a known cat one by one, and an expert checks it.');
    if (rs.aiAns === 'wrong') return T('再比比看：找<b>兩三個形狀特別的斑點</b>，看它們的位置一不一樣。也可能是<b>新的雪豹</b>喔！', 'Compare again: find <b>two or three distinctive spots</b> and check where they are. It might also be a <b>new snow leopard</b>!');
    return T('自動相機在晚上拍到一隻雪豹。牠是上面哪一隻？還是<b>新的雪豹</b>？比一比梅花斑！', 'A camera trap photographed a snow leopard at night. Which one above is it, or is it a <b>new snow leopard</b>? Compare the rosettes!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('雪豹收集卡', 'Snow leopard cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'game' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function starRule(lv) {
    const k = M.level(lv).star3;
    return { bull: T(`落點離岩羊 ${M.BULL} m 以內`, `land within ${M.BULL} m`), nosink: T('幾乎沒有陷下去', 'barely sank at all'), steady: T('重心一直在腳底上', 'centre always over your feet'), photo: T('相機拍到 2 張清楚的照片', '2 sharp camera photos') }[k];
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'game') {
      const top = Math.max(unlockedLevel(), ...[...autoUnlocked]), st = cg.stage, auto = cg.demo || cg.auto, Lv = lvNow(), paw = usesPaw(Lv), tail = usesTail(Lv);
      panel.classList.toggle('playing', st === 'play');
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐆 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="meters">
            <div class="meter"><span>🐑 ${T('岩羊警覺', 'Sheep alert')}</span><b id="m-a">0</b></div>
            <div class="meter"><span>🔊 ${T('腳步聲', 'Footsteps')}</span><b id="m-n">-</b></div>
            <div class="meter"><span>🐾 ${T('腳下', 'Underfoot')}</span><b id="m-p">-</b></div>
            <div class="meter"><span>📍 ${T('離岩羊', 'To the sheep')}</span><b id="m-d" class="goal">-</b></div>
          </div>
          <div class="pad${tail ? '' : ' solo'}">
            ${tail ? `<button class="pm hold" id="tl" type="button" ${auto ? 'disabled' : ''} aria-label="${T('尾巴甩向左邊（山壁）', 'Swing tail left (to the wall)')}"><span class="big">⬅</span>${T('尾巴', 'Tail')}</button>` : ''}
            <button class="cta hold climb" id="sneak" type="button" ${auto ? 'disabled' : ''}>🐾 ${T('按住：潛行', 'Hold: sneak')}</button>
            ${tail ? `<button class="pm hold" id="tr" type="button" ${auto ? 'disabled' : ''} aria-label="${T('尾巴甩向右邊', 'Swing tail right')}"><span class="big">➡</span>${T('尾巴', 'Tail')}</button>` : ''}
          </div>
          <div class="two-btn">
            ${paw ? `<button class="cta hold small paw" id="paw" type="button" ${auto ? 'disabled' : ''}>🐾 ${T('按住：張開大腳掌', 'Hold: big paws')}</button>` : ''}
            <button class="cta hold small pounce${paw ? '' : ' wide'}" id="pounce" type="button" disabled>🐆 ${T('按住：撲', 'Hold: pounce')}</button>
          </div>
          <p class="keys">${T(`鍵盤：空白鍵 潛行${paw ? '、↓ 張開腳掌' : ''}${tail ? '、← → 尾巴' : ''}、↑ 撲（按住蓄力、放開就撲）。也可以按住畫面潛行。`, `Keyboard: Space sneak${paw ? ', ↓ big paws' : ''}${tail ? ', ← → tail' : ''}, ↑ pounce (hold to power up, release to leap). You can also hold the screen to sneak.`)}</p>` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : cg.auto ? '🤖' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('撲到了！', 'Caught!')}<small class="stars">${starsHtml(cg.demo || cg.auto ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo || cg.auto ? '' : `<p class="small">${T(`★ 撲到岩羊　★ 警覺沒超過 60（最高 ${Math.round(cg.s.maxAlert)}）　★ ${starRule(cg.lv)}`, `★ Catch　★ Alert under 60 (max ${Math.round(cg.s.maxAlert)})　★ ${starRule(cg.lv)}`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：雪豹研究站 →', 'Next: the snow leopard lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      bindHold($('#sneak'), (on) => { cg.go = on; });
      bindHold($('#paw'), (on) => { cg.paw = on; });
      bindHold($('#tl'), (on) => { cg.tl = on; });
      bindHold($('#tr'), (on) => { cg.tr = on; });
      bindHold($('#pounce'), (on) => { cg.pounce = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; updatePlay();
    } else {
      panel.classList.remove('playing');
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'feet') {
        body = `<div class="scenes four" role="group" aria-label="${T('四種腳', 'Four kinds of feet')}">${M.FEET.map((f) => `<button type="button" data-foot="${f.id}" class="${rs.feetTried[f.id] ? 'done' : ''}" aria-pressed="${rs.footSel === f.id}"><span class="big">${FOOT_TEXT[f.id].ico}</span><span>${L(FOOT_TEXT[f.id].name)}</span></button>`).join('')}</div>
          ${M.FEET.every((f) => rs.feetTried[f.id]) ? `<fieldset class="quiz"><legend><i>?</i>${T('雪豹把腳掌張開，面積從 400 變 800 cm²（兩倍），壓力會變成？', 'Spreading its paws, the snow leopard goes from 400 to 800 cm² (double). The pressure becomes…')}</legend><div class="two">
            ${[[0, T('一半', 'Half')], [1, T('兩倍', 'Double')]].map(([i, tx]) => `<button type="button" data-fq="${i}" class="${rs.feetQuiz === i ? (i === 0 ? 'right' : 'wrong') : ''}" ${rs.feetQuiz === 0 ? 'disabled' : ''}>${tx}</button>`).join('')}</div></fieldset>` : ''}`;
      } else if (st === 'balance') {
        body = rs.balR >= M.BAL.length ? '' : rs.balOk ? `<button class="cta next" id="bnext" type="button">${rs.balR < M.BAL.length - 1 ? T('下一題 →', 'Next round →') : T('完成 →', 'Finish →')}</button>`
          : `<div class="pad det"><button class="pm" id="bl" type="button" aria-label="${T('尾巴往左', 'Tail left')}"><span class="big">◀</span>${T('尾巴', 'Tail')}</button>${balStuck() ? `<button class="cta small" id="bbody" type="button">↩ ${T('把身體移回來', 'Move the body back')}</button>` : `<span class="padnote">${T('移動尾巴', 'Move the tail')}</span>`}<button class="pm" id="br" type="button" aria-label="${T('尾巴往右', 'Tail right')}"><span class="big">▶</span>${T('尾巴', 'Tail')}</button></div>`;
      } else if (st === 'warm') {
        const w = rs.warm;
        body = `<div class="scenes" role="group" aria-label="${T('保暖的方法', 'Ways to keep warm')}">${[['curl', '🌀', T('縮成一團', 'Curl up')], ['tail', '🧣', T('尾巴蓋住臉', 'Tail over face')], ['breath', '👃', T('吸一口冷空氣', 'Breathe in')]].map(([id, ico, name]) => `<button type="button" data-warm="${id}" class="${w[id] ? 'done' : ''}" aria-pressed="${!!w[id]}"><span class="big">${ico}</span><span>${name}</span></button>`).join('')}</div>`;
      } else if (st === 'voice') {
        body = rs.vI >= M.VOICE.length ? '' : `<button class="cta next" id="vplay" type="button">▶ ${rs.vPlayed ? T('再聽一次', 'Play again') : T('播放聲音', 'Play the sound')}</button>
          ${rs.vAns === 'right' ? `<button class="cta" id="vnext" type="button">${rs.vI < M.VOICE.length - 1 ? T('下一個聲音 →', 'Next sound →') : T('完成 →', 'Finish →')}</button>`
    : `<div class="two-btn"><button class="cta small yes" id="vy" type="button" ${rs.vPlayed || !audio.on ? '' : 'disabled'}>🐆 ${T('是雪豹', 'Snow leopard')}</button><button class="cta small no" id="vn" type="button" ${rs.vPlayed || !audio.on ? '' : 'disabled'}>🦁 ${T('不是（會吼的大貓）', 'No (a roaring cat)')}</button></div>`}`;
      } else if (st === 'kin') {
        body = rs.kinPick !== 'tiger' ? `<div class="scenes" role="group" aria-label="${T('雪豹放哪裡', 'Where does it go')}">${M.KIN.map((id) => `<button type="button" data-kin="${id}" class="${rs.kinPick === id ? 'wrongpick' : ''}"><span class="big">${KIN_TEXT[id].ico}</span><span>${L(KIN_TEXT[id].name)}</span></button>`).join('')}</div>`
          : `<div class="scenes" role="group" aria-label="${T('海拔', 'Altitude')}">${ALT.map((a, i) => `<button type="button" data-alt="${i}" class="${rs.kinAlt[i] ? 'done' : ''}"><span class="big">${['⛰️', '🏔️', '🗻'][i]}</span><span>${a.m} m</span></button>`).join('')}</div>`;
      } else {
        body = rs.aiI >= M.PHOTOS.length ? '' : rs.aiAns === 'right' ? `<button class="cta next" id="anext" type="button">${rs.aiI < M.PHOTOS.length - 1 ? T('下一張照片 →', 'Next photo →') : T('完成 →', 'Finish →')}</button>`
          : `<div class="scenes four" role="group" aria-label="${T('是哪一隻', 'Which one')}">${[...M.CATS.map((c) => c.id), 'new'].map((id) => `<button type="button" data-ai="${id}" class="${rs.aiPick === id ? 'wrongpick' : ''}"><span class="big">${id === 'new' ? '🆕' : '🐆'}</span><span>${id === 'new' ? T('新的雪豹', 'New cat') : T(`雪豹 ${id}`, `Leopard ${id}`)}</span></button>`).join('')}</div>`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('feet') ? 'done' : ''}">${T('四種腳踩深雪，找出不會陷的', 'Step four kinds of feet on deep snow')}</li>
          <li class="${done('balance') ? 'done' : ''}">${T('用尾巴把重心帶回腳底（三題）', 'Use the tail to bring back the balance (3 rounds)')}</li>
          <li class="${done('warm') ? 'done' : ''}">${T('冷冷的夜：用三個方法保暖', 'A freezing night: three ways to keep warm')}</li>
          <li class="${done('voice') ? 'done' : ''}">${T('聽四個聲音，找出雪豹的叫聲', 'Find the snow leopard among four sounds')}</li>
          <li class="${done('kin') ? 'done' : ''}">${T('把雪豹放上親戚樹、看高山基因', 'Place it on the family tree; see the altitude gene')}</li>
          <li class="${done('ai') ? 'done' : ''}">${T('比對斑紋，認出四張相機照片', 'Match the spots in four camera photos')}</li>
        </ul>
        ${STATIONS.every(done) ? `<p class="fact">🎧 ${T(`六站都完成了！你是<b>雪豹博士</b>。<a href="${C.podcast.url}">聽 ${C.podcast.ep}</a> 聽更多雪豹的祕密。`, `All six stations done! You are a <b>snow leopard doctor</b>. <a href="${C.podcast.url}">Listen to ${C.podcast.ep}</a> for more snow leopard secrets.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-foot]').forEach((b) => { b.onclick = () => footStep(b.dataset.foot); });
      panel.querySelectorAll('[data-fq]').forEach((b) => { b.onclick = () => feetQuiz(+b.dataset.fq); });
      panel.querySelectorAll('[data-warm]').forEach((b) => { b.onclick = () => warmDo(b.dataset.warm); });
      panel.querySelectorAll('[data-kin]').forEach((b) => { b.onclick = () => kinPick(b.dataset.kin); });
      panel.querySelectorAll('[data-alt]').forEach((b) => { b.onclick = () => kinAlt(+b.dataset.alt); });
      panel.querySelectorAll('[data-ai]').forEach((b) => { b.onclick = () => aiAnswer(b.dataset.ai); });
      $('#bl')?.addEventListener('click', () => balMove(-1));
      $('#br')?.addEventListener('click', () => balMove(1));
      $('#bbody')?.addEventListener('click', balBody);
      $('#bnext')?.addEventListener('click', balNext);
      $('#vplay')?.addEventListener('click', voicePlay);
      $('#vy')?.addEventListener('click', () => voiceAnswer(true));
      $('#vn')?.addEventListener('click', () => voiceAnswer(false));
      $('#vnext')?.addEventListener('click', voiceNext);
      $('#anext')?.addEventListener('click', aiNext);
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  /** 按住型的按鈕。 */
  function bindHold(el, set) {
    if (!el) return;
    const on = (e) => { if (el.disabled) return; ac(); e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } set(true); el.classList.add('down'); };
    const off = () => { if (!el.classList.contains('down')) return; set(false); el.classList.remove('down'); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); if (el.disabled) return; set(true); el.classList.add('down'); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); off(); } });
  }
  let gameKey = '', labKey = '';
  function updatePlay() {
    if (tab !== 'game' || !$('#talk')) return;
    const s = cg.s, Lv = lvNow(), seg = M.segAt(Lv, s.x);
    const set = (id, v, cls) => { const el = $(id); if (!el) return; if (el.textContent !== v) el.textContent = v; if (cls !== undefined && el.className !== cls) el.className = cls; };
    set('#m-a', `${Math.round(s.alert)}`, s.alert > 60 ? 'hot' : s.alert < 20 ? 'ok' : '');
    const hearIt = s.sh.x - s.x < Lv.hear;
    set('#m-n', s.noise > M.LOUD ? (hearIt ? T('太大聲！', 'Too loud!') : T('牠還聽不到', 'Out of earshot')) : s.noise > 5 ? T('輕輕的', 'Soft') : T('安靜', 'Silent'), s.noise > M.LOUD ? (hearIt ? 'hot' : '') : 'ok');
    const snowy = seg[0] === 'snow' || seg[0] === 'loose';
    set('#m-p', snowy ? `${f1(M.pressure(M.AREA * (s.spread ? M.SPREAD : 1), M.gaitLoad(s.spd)))} kPa` : seg[0] === 'ledge' ? T(`岩脊 ${M.widthAt(seg[3], s.x)} cm`, `Ledge ${M.widthAt(seg[3], s.x)} cm`) : T('岩石', 'Rock'), snowy && s.sink > 0.05 ? 'hot' : '');
    set('#m-d', `${Math.max(0, s.sh.x - s.x).toFixed(1)} m`, 'goal');
    const pb = $('#pounce');
    if (pb) {
      const can = !cg.demo && !cg.auto && (s.ph === 'charge' || (s.ph === 'walk' && s.x >= M.zoneOf(Lv)));
      if (pb.disabled === can) pb.disabled = !can;
      const lab = s.ph === 'charge' ? `🐆 ${T('放開就撲！', 'Let go to leap!')}` : `🐆 ${T('按住：撲', 'Hold: pounce')}`;
      if (pb.textContent !== lab) pb.textContent = lab;
      pb.classList.toggle('alert', can && s.ph === 'walk' && s.x >= Lv.edge - 0.05 && s.sh.ph === 'graze');
    }
    const pw = $('#paw'); if (pw) pw.classList.toggle('alert', !cg.paw && !cg.kPaw && (snowy || ['snow', 'loose'].includes(M.segAt(Lv, s.x + 1.5)[0])));
    const sn = $('#sneak'); if (sn) sn.classList.toggle('wait', s.sh.ph !== 'graze' && s.sh.x - s.x < Lv.sight);
    if (seg[0] === 'ledge') { const hw = M.widthAt(seg[3], s.x) / 200, xc = M.com(s.b, s.u); $('#tl')?.classList.toggle('alert', xc > hw * 0.5); $('#tr')?.classList.toggle('alert', xc < -hw * 0.5 && M.onRidge(seg[3], s.x)); }
    else { $('#tl')?.classList.remove('alert'); $('#tr')?.classList.remove('alert'); }
    const talk = gameTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[Lv.id].name)}：離岩羊 ${Math.max(0, s.sh.x - s.x).toFixed(0)} 公尺，警覺 ${Math.round(s.alert)}。`, `${L(LEVEL_TEXT[Lv.id].name)}: ${Math.max(0, s.sh.x - s.x).toFixed(0)} m from the sheep, alert ${Math.round(s.alert)}.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`雪豹研究站：${L(ST_TEXT[rs.st].name)}`, `Snow leopard lab: ${L(ST_TEXT[rs.st].name)}`));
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('雪山之鬼', 'Ghost of the snowy mountains')}</p>
          <h1>${T('雪山<em>幽靈</em>：雪豹的大腳掌和長尾巴', 'Mountain <em>ghost</em>: the snow leopard’s big paws and long tail')}</h1>
          <p class="sub">${T('當一隻雪豹悄悄接近岩羊：深雪靠大腳掌、窄岩靠尾巴、最後從高處往下撲！', 'Be a snow leopard stalking a blue sheep: big paws for deep snow, a long tail for narrow ledges, and a leap down from high ground!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="game" aria-selected="${tab === 'game'}"><span class="n">1</span><span class="t">🐆 ${T('雪山幽靈', 'Mountain ghost')}<small>${T('潛行、雪地、岩脊、飛撲', 'Stalk, snow, ledges, the pounce')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('雪豹研究站', 'Snow leopard lab')}<small>${T('腳掌、重心、毛毯、叫聲、親戚、AI', 'Paws, balance, warmth, voice, kin, AI')}</small></span></button>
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
          <h2>${T('雪豹的三個高山黑科技', 'Three snow leopard mountain tricks')}</h2>
          <div class="steps">
            <article><div class="ico">🐾</div><h3>${T('雪地靴＋消音器', 'Snowshoes and silencers')}</h3><p>${T('雪豹的腳掌又大、底下又長毛。同樣的體重分散到大面積，<b>壓力＝重量÷面積</b>就變小，不容易陷進雪裡；毛茸茸的腳底也讓腳步很安靜。', 'Snow leopard paws are big with fur underneath. The same weight over a bigger area means <b>pressure = weight ÷ area</b> is lower, so it does not sink; furry soles also keep its steps quiet.')}</p></article>
            <article><div class="ico">🎋</div><h3>${T('尾巴：平衡桿和毛毯', 'Tail: balancing pole and blanket')}</h3><p>${T('大約 1 公尺長的粗尾巴，走窄岩時甩向另一邊，把<b>整體重心</b>拉回腳底；睡覺時蓋在臉上當<b>毛毯</b>。短而寬的<b>鼻腔</b>先把冰冷的空氣變暖。', 'Its thick tail, about 1 metre long, swings the other way on narrow rock to pull the <b>overall centre of mass</b> back over its feet, and covers its face like a <b>blanket</b> at night. A short, wide <b>nasal cavity</b> warms icy air first.')}</p></article>
            <article><div class="ico">🐅</div><h3>${T('不會吼、親戚是老虎', 'No roar, and a tiger for a cousin')}</h3><p>${T('雪豹是豹屬大貓卻<b>不會吼</b>，只會噴鼻、喵喵叫和哀嚎。DNA 研究發現牠最近的親戚是<b>老虎</b>，還有幫助在<b>高山缺氧</b>環境生活的基因。', 'Snow leopards are Panthera cats that <b>cannot roar</b>; they chuff, mew and yowl. DNA studies show their closest relative is the <b>tiger</b>, and they carry genes that help with life in <b>thin mountain air</b>.')}</p></article>
          </div>
          <p class="more">${T('雪豹是受保護的野生動物。在野外看到大型貓科動物要保持距離，不要靠近、不要餵食。', 'Snow leopards are protected wild animals. If you ever see a big cat in the wild, keep your distance and never approach or feed it.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：海拔 5000 公尺的雪山上，尾巴可以當棉被、腳掌自帶消音器、一躍 15 公尺的雪山忍者，親戚竟然是老虎！', 'This experiment game goes with this episode of Science Good Listen: a mountain ninja 5,000 metres up, with a tail for a blanket, built-in silencer paws and a 15-metre leap, whose cousin turns out to be the tiger!')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的天空冰原島聽故事', 'Listen on Sky and Ice Island')}</a></div></div>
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
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); if (tab === 'lab') renderPanel(); };
    canvas.onpointerdown = (e) => {
      ac();
      if (tab === 'game') {
        if (cg.stage === 'ready') { startGame(); return; }
        if (cg.stage === 'play' && !cg.demo && !cg.auto) { cg.cvHold = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
        return;
      }
      const [px, py] = toView(e);
      if (rs.st === 'feet') { const gap = NV() / M.FEET.length, i = Math.floor(px / gap); if (M.FEET[i] && py > 60) footStep(M.FEET[i].id); }
      else if (rs.st === 'ai' && rs.aiAns !== 'right') { M.CATS.forEach((c, i) => { const r = aiCardRect(i); if (px > r.x && px < r.x + r.w && py > r.y && py < r.y + r.h + 30) aiAnswer(c.id); }); }
      else if (rs.st === 'balance') { if (px < NV() / 2) balMove(-1); else balMove(1); }
      else if (rs.st === 'voice' && rs.vI < M.VOICE.length) voicePlay();
    };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => { cg.cvHold = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：空白鍵潛行、↓ 張開腳掌、← → 尾巴、↑ 撲
  const K_GO = [' '], K_PAW = ['ArrowDown', 's', 'S'], K_L = ['ArrowLeft', 'a', 'A'], K_R = ['ArrowRight', 'd', 'D'], K_P = ['ArrowUp', 'w', 'W'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations, .scenes, .two-btn button:not(.hold), .det')) return;
    if (tab !== 'game') return;
    if (cg.stage === 'play' && !cg.demo && !cg.auto) {
      const isGo = K_GO.includes(e.key) && onBody;
      if (isGo || K_PAW.includes(e.key) || K_L.includes(e.key) || K_R.includes(e.key) || K_P.includes(e.key)) e.preventDefault();
      if (isGo) cg.kGo = true; else if (K_PAW.includes(e.key)) cg.kPaw = true; else if (K_L.includes(e.key)) cg.kTl = true; else if (K_R.includes(e.key)) cg.kTr = true; else if (K_P.includes(e.key)) cg.kPounce = true;
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (K_GO.includes(e.key)) cg.kGo = false;
    if (K_PAW.includes(e.key)) cg.kPaw = false;
    if (K_L.includes(e.key)) cg.kTl = false;
    if (K_R.includes(e.key)) cg.kTr = false;
    if (K_P.includes(e.key)) cg.kPounce = false;
  });
  window.addEventListener('blur', () => { cg.kGo = cg.kPaw = cg.kTl = cg.kTr = cg.kPounce = cg.go = cg.paw = cg.tl = cg.tr = cg.pounce = cg.cvHold = false; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'game') { stepGame(dt); drawGame(dt); }
    else {
      if (rs.footSel) rs.footT += dt; if (rs.breathT >= 0) rs.breathT += dt; if (rs.vWave > 0) rs.vWave = Math.max(0, rs.vWave - dt); rs.aiT += dt;
      stepParts(dt); fitView(); screen(); ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch);
      ({ feet: drawFeet, balance: drawBalanceLab, warm: drawWarm, voice: drawVoice, kin: drawKin, ai: drawAi })[rs.st]();
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__snowpaw = { cg, rs, M, startGame, retry, demo, selectLevel, setTab, setStation, footStep, feetQuiz, balMove, balBody, balNext, warmDo, voicePlay, voiceAnswer, voiceNext, kinPick, kinAlt, aiAnswer, aiNext,
    play(i) { if (tab !== 'game') setTab('game'); if (cg.stage === 'play') resetGame(); if (i !== undefined && M.LEVELS[i]) { cg.lv = i; for (let j = 0; j <= i; j++) autoUnlocked.add(j); } resetGame(); startGame('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
