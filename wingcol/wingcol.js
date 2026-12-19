'use strict';
// 雨林搶陽光——當一棵小樹苗（或一條藤蔓），在陰暗的地面層等大樹倒下開出「光洞」，按住往上長、放開長粗，
// 繞過別的植物、別被號角樹蓋住，一路爬過林下層、樹冠層到突出層；吉貝木棉要長板根擋風；最後是 2005 年亞馬遜大風暴之後。
// 再到樹冠研究站：藍閃蝶翅膀的結構色（轉角度，反射峰往短波跑）、吼猴的喉嚨共鳴箱、雨林四個樓層。規則和數字來自 wingcol-model.js。
(() => {
  const C = window.CONFIG, M = window.WingcolModel;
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
    gap: { ico: '🌱', name: ['光洞開了！', 'A light gap opens!'], short: ['光洞', 'Gap'] },
    wait: { ico: '🌑', name: ['在黑暗裡等待', 'Waiting in the dark'], short: ['等待', 'Wait'] },
    vine: { ico: '🌿', name: ['藤蔓抄捷徑', 'The liana shortcut'], short: ['藤蔓', 'Liana'] },
    kapok: { ico: '🌳', name: ['吉貝木棉衝出樹冠', 'The kapok breaks through'], short: ['木棉', 'Kapok'] },
    storm: { ico: '⛈️', name: ['2005 亞馬遜大風暴之後', 'After the 2005 Amazon storm'], short: ['大風暴', 'Storm'] },
  };
  const READY = {
    gap: ['一棵大樹倒了，樹冠開了一個<b>光洞</b>，陽光照到地上！你是一棵<b>小樹苗</b>：<b>按住</b>往上長，<b>放開</b>樹幹就會長粗。右邊的「穩」掉到黃色就放開，不然太細太高會<b>倒</b>！長到<b>樹冠層（26 公尺）</b>。', 'A big tree has fallen and opened a <b>light gap</b> in the canopy: sunshine reaches the ground! You are a <b>tree seedling</b>. <b>Hold</b> to grow up, <b>let go</b> and your trunk grows thicker. When the “steady” meter on the right turns yellow, let go, or you will grow too tall and thin and <b>fall over</b>! Reach the <b>canopy (26 m)</b>.'],
    wait: ['雨林的地面<b>好暗</b>，只有大約 2% 的陽光。在黑暗裡硬長會<b>把能量用光</b>！先<b>等</b>，聽到「嘎…嘎…」大樹就要倒了。光洞一開就<b>衝</b>！小心<b>號角樹</b>，它長得超快，別讓它的大葉子蓋住你。', 'The rainforest floor is <b>dark</b>: only about 2% of the sunlight gets here. Growing hard in the dark <b>uses up your energy</b>! <b>Wait</b> first; when you hear “creak… creak…” a big tree is about to fall. When the gap opens, <b>go for it</b>! Watch out for the <b>cecropia</b>: it grows super fast, so do not let its big leaves cover you.'],
    vine: ['這次你是<b>藤蔓</b>！不用長粗樹幹，長得又快又省，可是<b>一定要抓住東西</b>：沒抓住超過 4 公尺就會<b>垂下來</b>。手指往左右移（或按 ◀ ▶），朝<b>發亮的圈圈</b>長過去，一路抓到樹冠頂的陽光！', 'This time you are a <b>liana</b>! You do not need a thick trunk, so you grow fast and cheaply, but you <b>must hold on to something</b>: more than 4 m without a hold and you <b>flop down</b>. Move your finger left or right (or press ◀ ▶) towards the <b>glowing rings</b> and climb all the way to the sunny treetop!'],
    kapok: ['你是一棵<b>吉貝木棉</b>，要衝出樹冠，長到<b>突出層（46 公尺）</b>！樹冠上面<b>風很大</b>，越高越大。看到「🌬️ 強風要來了」就<b>放開長粗</b>，再點「🦶 長板根」，讓樹幹底部長出像牆壁一樣的<b>板根</b>撐住！', 'You are a <b>kapok tree</b> breaking out of the canopy towards the <b>emergent layer (46 m)</b>! Above the canopy the <b>wind is strong</b>, and stronger the higher you go. When you see “🌬️ Gust coming”, <b>let go to thicken</b>, then tap “🦶 Grow buttress” to grow wall-like <b>buttress roots</b> that hold you up!'],
    storm: ['真實事件！<b>2005 年 1 月</b>，一條超長的<b>強烈雷雨帶</b>橫越亞馬遜，吹倒了大約<b>五億棵樹</b>，也打開了好多光洞。你是一顆吉貝木棉種子長出的小苗：等大樹倒、繞過棕櫚葉、別被兩棵號角樹蓋住、長板根擋風，一路長到<b>突出層（44 公尺）</b>！', 'A real event! In <b>January 2005</b> an enormous <b>line of thunderstorms</b> swept across the Amazon, killing about <b>half a billion trees</b> and opening many gaps. You are a kapok seedling: wait for the tree to fall, steer round the palm leaves, do not let two cecropias cover you, grow buttresses against the wind, and reach the <b>emergent layer (44 m)</b>!'],
  };
  const FAIL = {
    fall: ['<b>啪！倒了！</b>樹幹太細、長得太高，撐不住自己的重量，彎下去倒了。', '<b>Crack! It fell over!</b> The trunk was too thin for its height and could not hold its own weight, so it bent and toppled.'],
    wind: ['<b>被風吹倒了！</b>樹冠上面的強風一吹，又高又細的樹幹就倒了。', '<b>Blown over!</b> A strong gust above the canopy knocked down the tall, thin trunk.'],
    starve: ['<b>能量用光了！</b>葉子沒照到太陽就做不出能量，小樹苗累得垂下了葉子。', '<b>Out of energy!</b> Leaves without sunshine cannot make energy, and the seedling drooped.'],
    closed: ['<b>光洞被蓋住了！</b>旁邊的大樹把樹冠伸過來，把洞補起來了。你還沒長上去，又掉回黑暗裡。', '<b>The gap closed!</b> The neighbouring trees spread their crowns and filled the hole before you got up there, and you are back in the dark.'],
    droop: ['<b>垂下來了！</b>藤蔓沒有粗樹幹，伸出去太遠沒抓住東西，就軟軟地掉下來。', '<b>It flopped down!</b> A liana has no thick trunk, so when it reached out too far without holding on, it sagged and fell.'],
    time: ['<b>時間到了！</b>雨季過了，還沒長到目標。', '<b>Time is up!</b> The rainy season is over and you have not reached the goal.'],
  };
  const REC = {
    gap: { ico: '🕳️', name: ['光洞', 'Light gaps'], text: ['雨林的地面平常只有大約 <b>1–2% 的陽光</b>。大樹倒下時，樹冠開了一個<b>光洞</b>，陽光直直照下來。科學家在巴拿馬巴羅科羅拉多島追蹤 30 個光洞，發現小樹搶著長進光洞，<b>光洞越大，先驅樹長得越快</b>（Brokaw 1985）。', 'Normally only about <b>1–2% of the sunlight</b> reaches the rainforest floor. When a big tree falls it opens a <b>light gap</b> in the canopy and the sun shines straight down. Scientists who followed 30 gaps on Barro Colorado Island, Panama, found young trees racing into them, and <b>the bigger the gap, the faster the pioneers grew</b> (Brokaw 1985).'], how: ['過第 1 關', 'Clear level 1'], date: ['光洞', 'Gaps'] },
    bank: { ico: '🌑', name: ['等待的樹苗', 'Waiting seedlings'], text: ['很多雨林小樹苗很<b>耐陰</b>，可以在暗暗的地面慢慢等很多年。光洞一開，牠們就趁機長高。<b>先驅樹</b>（像號角樹）的種子要在光洞裡才長得好，長得飛快，是搶陽光的強敵。', 'Many rainforest seedlings are <b>shade-tolerant</b> and can wait for years on the dark floor, then shoot up when a gap opens. <b>Pioneer trees</b> such as cecropias only do well in gaps and grow very fast, so they are tough rivals in the race for light.'], how: ['過第 2 關', 'Clear level 2'], date: ['耐陰', 'Shade'] },
    liana: { ico: '🌿', name: ['藤蔓', 'Lianas'], text: ['<b>藤蔓</b>不用自己長粗樹幹，靠著別的樹往上爬，省下來的能量都拿來長長。在低地熱帶雨林，藤蔓最多可以占木本植物莖的 <b>40%</b>；光洞裡的藤蔓特別多，還會跟樹搶陽光，讓樹長得慢（Schnitzer 和同事的研究）。', '<b>Lianas</b> do not build thick trunks of their own; they climb on trees and put the energy they save into getting longer. In lowland tropical forests lianas can make up to <b>40%</b> of woody stems; they are especially common in gaps and compete with trees for light, slowing their growth (studies by Schnitzer and colleagues).'], how: ['過第 3 關', 'Clear level 3'], date: ['藤蔓', 'Liana'] },
    kapok: { ico: '🌳', name: ['吉貝木棉', 'The kapok tree'], text: ['<b>吉貝木棉</b>是突出層的巨人，最高可以超過 50 公尺，比樹冠層還高。樹幹底部有像牆壁一樣的<b>板根</b>，一般認為能幫高大的樹撐住、抵抗風（科學家還在研究其他功能）。樹冠上面陽光最多，可是也最熱、最乾、風最大。', 'The <b>kapok</b> is a giant of the emergent layer, sometimes taller than 50 m, rising above the canopy. At its base are wall-like <b>buttress roots</b>, which are generally thought to help tall trees stay up against the wind (scientists are still studying other uses). Above the canopy there is the most sunshine, but also the most heat, dryness and wind.'], how: ['過第 4 關', 'Clear level 4'], date: ['板根', 'Buttress'] },
    storm: { ico: '⛈️', name: ['2005 大風暴', 'The 2005 storm'], text: ['<b>2005 年 1 月 16–18 日</b>，一條長長的強烈雷雨帶（颮線）橫越亞馬遜盆地。科學家用衛星影像和森林樣區估計，這場風暴弄死了大約 <b>5 億 4 千萬棵樹</b>（上下差 1 億 2 千萬棵）。倒下的樹打開很多光洞，新的小樹就在那裡搶陽光。', 'From <b>16 to 18 January 2005</b> a long squall line of violent thunderstorms crossed the Amazon basin. Using satellite images and forest plots, scientists estimated it killed about <b>542 million trees</b> (give or take 121 million). The fallen trees opened many gaps where young trees raced for the light.'], how: ['過第 5 關', 'Clear level 5'], date: ['2005', '2005'] },
    oops: { ico: '🪵', name: ['倒下也有用', 'Falling is useful too'], text: ['樹倒下來，會在森林打開<b>新的光洞</b>；木頭被真菌、白蟻慢慢分解，變回土裡的養分。雨林就是這樣<b>一直在更新</b>。', 'When a tree falls it opens <b>a new gap</b>, and fungi and termites slowly break the wood down into nutrients for the soil. That is how a rainforest <b>keeps renewing itself</b>.'], how: ['失敗一次（失敗也能拿到）', 'Fail once (you get this even for failing)'], date: ['更新', 'Renewal'] },
    morpho: { ico: '🦋', name: ['藍閃蝶的結構色', 'Morpho structural colour'], text: ['藍閃蝶翅膀的藍<b>不是藍色顏料</b>，是鱗片上一層一層透明的小薄片，讓藍光<b>互相加強</b>（光的干涉）。翅膀<b>轉個角度</b>，反射峰就往短波移動：藍變紫，再轉就跑到看不見的紫外線。小薄片壓壞了，藍色就不見，只剩褐色。', 'The blue of a Morpho wing is <b>not blue pigment</b>. Stacks of thin, clear layers on the scales make blue light <b>add up</b> (interference). <b>Tilt the wing</b> and the reflection peak moves to shorter wavelengths: blue turns violet, then slips into invisible ultraviolet. Crush the layers and the blue disappears, leaving brown.'], how: ['研究站：藍閃蝶', 'Lab: Morpho'], date: ['結構色', 'Structure'] },
    howler: { ico: '🐒', name: ['吼猴的共鳴箱', 'The howler’s sound box'], text: ['吼猴喉嚨裡有一塊又大又中空的<b>舌骨</b>，像共鳴箱。牠們的吼聲在某些情況下大約 <b>4.8 公里</b>外都聽得到。研究發現，舌骨越大，吼聲的共鳴越<b>低沉</b>，聽起來身體越大。吼猴常在清晨吼叫，告訴鄰居「這裡是我們家」，不用打架。', 'Howler monkeys have a big, hollow <b>hyoid bone</b> in the throat that works like a sound box. Under some conditions their roars carry about <b>4.8 km</b>. Studies found that the bigger the hyoid, the <b>deeper</b> the resonances and the bigger the caller sounds. Howlers often roar at dawn to tell neighbours “this is our home” without fighting.'], how: ['研究站：吼猴', 'Lab: howler'], date: ['舌骨', 'Hyoid'] },
    floors: { ico: '🏢', name: ['四層樓的雨林', 'A four-storey forest'], text: ['雨林像一棟大樓：<b>突出層、樹冠層、林下層、地面層</b>。越往下越暗、越濕、越沒有風。大部分動物住在<b>樹冠層</b>，因為那裡的葉子、花和果實最多。1982 年，科學家在巴拿馬的樹冠噴霧收集甲蟲，大膽估計地球上可能有三千萬種節肢動物；後來的研究估計昆蟲大約有 <b>550 萬種</b>，很多還沒被命名。', 'A rainforest is like a building: <b>emergent layer, canopy, understory and forest floor</b>. The lower you go, the darker, damper and stiller it gets. Most animals live in the <b>canopy</b>, where there are the most leaves, flowers and fruit. In 1982 a scientist fogged treetops in Panama, collected the beetles and boldly guessed Earth might hold 30 million kinds of arthropods; later studies estimate about <b>5.5 million insect species</b>, many still unnamed.'], how: ['研究站：四個樓層', 'Lab: four layers'], date: ['樓層', 'Layers'] },
  };
  const LAYER_TEXT = { floor: ['地面層', 'Forest floor'], under: ['林下層', 'Understory'], canopy: ['樹冠層', 'Canopy'], emergent: ['突出層', 'Emergent'] };
  const ST_TEXT = { morpho: { ico: '🦋', name: ['藍閃蝶', 'Morpho'] }, howler: { ico: '🐒', name: ['吼猴', 'Howler'] }, floors: { ico: '🏢', name: ['四個樓層', 'Four layers'] } };
  const STATIONS = ['morpho', 'howler', 'floors'];
  const TASK_TEXT = { blue: ['💙', '亮藍', 'Bright blue'], violet: ['💜', '變紫', 'Violet'], uv: ['🌑', '紫外線', 'Ultraviolet'], flat: ['🔨', '壓扁', 'Crushed'] };
  const DW_TEXT = {
    ant: { ico: '🐜', name: ['切葉蟻', 'Leafcutter ants'], why: ['切葉蟻在<b>地面層</b>的土裡蓋大巢，把葉子搬回家種真菌。（去玩「切葉蟻的真菌農場」）', 'Leafcutter ants build huge nests in the soil of the <b>forest floor</b> and farm fungus on the leaves they carry home. (Play “The leafcutter ants’ fungus farm”)'], link: '../antfarm/' },
    morpho: { ico: '🦋', name: ['藍閃蝶', 'Blue morpho'], why: ['藍閃蝶常在<b>林下層</b>的小路和溪流上飛，藍光一閃一閃；停下來合起翅膀，背面是褐色的，一下子就不見了。', 'Blue morphos often flit along trails and streams in the <b>understory</b>, flashing blue; when they land and fold their wings, the brown undersides make them vanish.'] },
    howler: { ico: '🐒', name: ['吼猴', 'Howler monkey'], why: ['吼猴住在<b>樹冠層</b>，吃葉子和果實，很少下到地上。', 'Howler monkeys live in the <b>canopy</b>, eating leaves and fruit, and rarely come down to the ground.'] },
    frog: { ico: '🐸', name: ['箭毒蛙', 'Poison frog'], why: ['箭毒蛙大多住在<b>地面層</b>的落葉堆和低處，爸爸媽媽會背著蝌蚪爬上樹找小水池。（去玩「箭毒蛙媽媽的愛心便當」）', 'Poison frogs mostly live in the leaf litter of the <b>forest floor</b> and low down; parents carry tadpoles up into the plants to find little pools. (Play “The poison frog mum’s lunch-box run”)'], link: '../tadpool/' },
    sloth: { ico: '🦥', name: ['三趾樹懶', 'Three-toed sloth'], why: ['樹懶掛在<b>樹冠層</b>吃葉子、曬太陽，大約一週才下樹一次。（去玩「樹懶的慢慢生存術」）', 'Sloths hang in the <b>canopy</b>, eating leaves and sunbathing, and climb down only about once a week. (Play “The sloth’s slow survival guide”)'], link: '../slothday/' },
    eagle: { ico: '🦅', name: ['角鵰', 'Harpy eagle'], why: ['角鵰把巢蓋在<b>突出層</b>的大樹上，在樹冠裡抓樹懶和猴子。（去玩「樹冠刺客角鵰」）', 'Harpy eagles nest in giant trees of the <b>emergent layer</b> and hunt sloths and monkeys in the canopy. (Play “Canopy assassin”)'], link: '../canopyhunt/' },
    kapok: { ico: '🌳', name: ['吉貝木棉的樹頂', 'Kapok treetop'], why: ['吉貝木棉長得比樹冠還高，是<b>突出層</b>的巨人。', 'The kapok grows taller than the canopy: a giant of the <b>emergent layer</b>.'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-wingcol-records', []).filter((k) => REC[k]);
  let best = load('kidsci-wingcol-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-wingcol-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', grow: false, kGrow: false, cvGrow: false, cvX: null, lL: false, lR: false, kL: false, kR: false, demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, result: null, flash: 0, warnT: 0, lastButt: 0, buttFx: 0, creaks: 0, failDir: 1 };
  const rs = { st: 'morpho', angle: 0, lamp: 'white', structure: true, tasks: {}, box: 'small', howl: 0, howling: false, roared: 0, smallTried: false, heard: false, answerT: 0, quizH: null, probeH: 10, seenFloor: false, seenTop: false, dwI: 0, placed: [], dwWrong: null, quizF: null };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-wingcol-records', records);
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
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); setTimeout(() => ding(), 520); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }
  const creak = () => { tone('sawtooth', 95, 70, 0.5, 0.06); tone('square', 140, 110, 0.35, 0.03, 0.1); };
  const crash = () => { hiss(900, 80, 1.2, 0.35); tone('sine', 80, 30, 0.9, 0.4); tone('triangle', 160, 50, 0.6, 0.15, 0.05); };
  const whoosh = () => hiss(300, 1400, 1.4, 0.12, 0, 0.5);
  const growTick = () => tone('sine', 300 + rnd(200), 600 + rnd(300), 0.08, 0.025);
  const thunk = () => { tone('sine', 140, 60, 0.25, 0.22); hiss(500, 200, 0.18, 0.08); };
  const beat = () => { tone('sine', 70, 50, 0.12, 0.25); tone('sine', 65, 45, 0.12, 0.2, 0.16); };
  const snap = () => { hiss(3000, 600, 0.25, 0.3, 0, 1.5); tone('square', 220, 60, 0.4, 0.1); };
  const sunUp = () => { [660, 880, 1100].forEach((f, i) => tone('sine', f, f * 1.02, 0.25, 0.06, i * 0.06)); };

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
    const el = document.createElement('span'); el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(px, Math.min(cw / 2, 130), Math.max(cw / 2, cw - 130))}px`; el.style.top = `${clamp(py, 96, Math.max(96, ch - 50)) + live.length * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.2; } else if (p.kind === 'leaf') { p.vy += 50 * dt; p.vx = Math.sin(p.rot) * 30; } else if (p.kind === 'dust') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 10; }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'leaf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col || '#4fae5a'; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.5, 0, 0, 7); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'dust') { ctx.globalAlpha = 0.4 * a; ctx.fillStyle = p.col || '#b59a74'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'note') { ctx.globalAlpha = a; text(p.col || '♪', p.x, p.y, { size: p.r, color: '#fff3d6', outline: 'rgba(8,14,24,.6)' }); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd56a', '#ff8a3d', '#94dfe1', '#9fe3b4', '#5fbf3a', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }
  function mix(a, b, k) { const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], clamp(k, 0, 1)))).join(',')})`; }
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  // ---------- 玩法一：搶陽光 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, grow: false, kGrow: false, cvGrow: false, cvX: null, lL: false, lR: false, kL: false, kR: false, demo: false, auto: false, flash: 0, warnT: 0, result: null, lastButt: 0, buttFx: 0, creaks: 0, failDir: 1 });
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
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame(); }
  function demo() { if (cg.stage === 'play') return; resetGame(); startGame('demo'); }
  function releaseAll() { cg.grow = cg.kGrow = cg.cvGrow = cg.lL = cg.lR = cg.kL = cg.kR = false; cg.cvX = null; document.querySelectorAll('.down').forEach((b) => b.classList.remove('down')); }
  function finish(res) {
    const s = cg.s; cg.endT = 0; cg.result = res; releaseAll();
    if (res === 'done') {
      cg.stage = 'top'; cg.stars = M.stars(s, cg.lv);
      const p = tip(); confetti(p.x, p.y); fanfare(); cg.flash = 0.6;
      for (let i = 0; i < 24; i++) puff(p.x + rnd(-30, 30), p.y + rnd(-20, 20), rnd(-90, 90), rnd(-140, -20), 'leaf', rnd(4, 7), 1.6, '#9be15a');
      floatText(lvNow().vine ? T('🌞 爬到陽光下了！', '🌞 Up in the sun!') : s.h >= M.CB1 ? T('🌞 衝出樹冠了！', '🌞 Above the canopy!') : T('🌞 搶到陽光了！', '🌞 You won the light!'), cw / 2, ch * 0.3, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-wingcol-stars', best); }
        unlock(['gap', 'bank', 'liana', 'kapok', 'storm'][cg.lv]);
      }
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.45;
      cg.failDir = res === 'wind' ? 1 : (cg.s.x >= 20 ? 1 : -1);
      if (res === 'fall' || res === 'wind' || res === 'droop') { snap(); setTimeout(() => { crash(); shake = 0.5; dustAt(cg.s.x, 0.5, 26); }, reduce ? 0 : 750); }
      floatText({ fall: T('💥 啪！倒了！', '💥 Crack! Fell over!'), wind: T('🌬️ 被風吹倒了！', '🌬️ Blown over!'), starve: T('🥀 能量用光了', '🥀 Out of energy'), closed: T('🌑 光洞被蓋住了', '🌑 The gap closed'), droop: T('🌿 垂下來了！', '🌿 Flopped down!'), time: T('⏰ 時間到！', '⏰ Time’s up!') }[res], cw / 2, ch * 0.3, true);
      if (!cg.demo) unlock('oops');
    }
    renderPanel();
  }
  function inputs() {
    const s = cg.s, grow = cg.grow || cg.kGrow || cg.cvGrow;
    let lean = (cg.lR || cg.kR ? 1 : 0) - (cg.lL || cg.kL ? 1 : 0);
    if (cg.cvGrow && cg.cvX !== null) { const d = cg.cvX - s.x; lean = Math.abs(d) < 0.35 ? 0 : clamp(d / 1.2, -1, 1); }
    return { grow, lean };
  }
  function doButt() {
    if (cg.stage !== 'play' || cg.demo || cg.auto) return;
    tryButt();
  }
  function tryButt() {
    const b = cg.s, n = M.buttress(b, cg.lv);
    if (n === b) { if (M.canButtress(b, cg.lv) || !lvNow().wind) return; if (b.h < M.BUTT_MIN_H) floatText(T('樹還太小，長不出板根', 'Too small for buttresses yet'), cw / 2, ch * 0.5); return; }
    cg.s = n; thunk(); buzz(20); cg.buttFx = 0.4;
    const bx = W.X(n.path[0][0]), by = W.gy;
    for (let i = 0; i < 10; i++) puff(bx + rnd(-20, 20), by - 4, rnd(-80, 80), rnd(-60, -10), 'dust', rnd(3, 6), 0.8);
    floatText(T(`🦶 板根 ${Math.round(n.B * 100)}%`, `🦶 Buttress ${Math.round(n.B * 100)}%`), bx, by - 60);
    updatePlay();
  }
  function dustAt(x, h, n = 16) { const px = W.X(x), py = W.Y(h); for (let i = 0; i < n; i++) puff(px + rnd(-30, 30), py - rnd(0, 10), rnd(-120, 120), rnd(-80, -10), 'dust', rnd(4, 9), rnd(0.8, 1.4)); }
  function stepGame(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt); cg.buttFx = Math.max(0, cg.buttFx - dt);
    if (cg.stage !== 'play') { if (cg.stage !== 'ready') cg.endT += dt * (cg.endT < 1.4 && cg.result !== 'done' ? 0.55 : 1); return; }
    const auto = cg.demo || cg.auto, Lv = lvNow();
    let inp;
    if (auto) { inp = M.autopilot(cg.s, cg.lv); if (inp.buttress && cg.s.t - cg.lastButt > 0.3) { cg.lastButt = cg.s.t; tryButt(); } }
    else inp = inputs();
    cg.acc += dt * (cg.auto ? 2 : 1);
    while (cg.acc >= DT && cg.stage === 'play') {
      cg.acc -= DT;
      const b = cg.s;
      cg.s = M.step(b, inp, DT, cg.lv);
      const s = cg.s;
      // 大樹倒下前：嘎…嘎…
      if (Lv.fallAt && !s.opened) { const n = Math.floor(s.t - (Lv.fallAt - 3.2)); if (n >= 0 && n < 3 && cg.creaks <= n) { cg.creaks = n + 1; creak(); floatText(T('嘎…', 'Creak…'), W.X(oldTreeX()), W.Y(M.CB0 - 4)); } }
      if (s.opened && !b.opened) { crash(); shake = 0.7; cg.flash = 0.4; buzz([60, 40, 120]); floatText(T('🌳 轟！大樹倒了，光洞開了！', '🌳 CRASH! A tree fell: the gap is open!'), cw / 2, ch * 0.3, true); setTimeout(() => dustAt(oldTreeX() + 6, 0.5, 30), reduce ? 0 : 900); }
      const l0 = M.layerAt(b.h), l1 = M.layerAt(s.h);
      if (l0 !== l1 && s.h > b.h) { sunUp(); floatText({ under: T('🌿 進到林下層', '🌿 Into the understory'), canopy: T('🌳 進到樹冠層！', '🌳 Into the canopy!'), emergent: T('☀️ 突出層！', '☀️ Emergent layer!') }[l1], W.X(s.x), W.Y(s.h) - 40); }
      if (s.blocked && !b.blocked) floatText(T('🍃 被葉子擋住了！往旁邊長', '🍃 Blocked! Grow sideways'), W.X(s.x), W.Y(s.h) + 30);
      const sh = M.shadedByRival(s), shb = M.shadedByRival(b);
      if (sh && !shb) { floatText(T('🌿 號角樹蓋住你了！往旁邊長', '🌿 A cecropia is shading you! Move aside'), cw / 2, ch * 0.24, true); tone('square', 260, 180, 0.2, 0.04); }
      if (Lv.vine && s.sup && !b.sup && s.grabbed >= 0 && s.h > 1) { pop(760, 0.1); floatText(T('🌀 抓住了！', '🌀 Got a grip!'), W.X(s.x), W.Y(s.h) - 34); }
      if (Lv.vine && s.free > 2.6 && b.free <= 2.6) { beat(); floatText(T('⚠️ 快抓住東西！', '⚠️ Grab something!'), W.X(s.x), W.Y(s.h) - 40); buzz(30); }
      if (Lv.wind) { const g0 = M.gustIn(Lv, b.t), g1 = M.gustIn(Lv, s.t); if (g1 <= 2.2 && g0 > 2.2 && s.h > M.CB0 - 4) { floatText(T('🌬️ 強風要來了！放開長粗', '🌬️ Gust coming! Let go to thicken'), cw / 2, ch * 0.24, true); tone('triangle', 500, 700, 0.15, 0.06); tone('triangle', 500, 700, 0.15, 0.06, 0.2); } if (g1 === 0 && g0 > 0 && s.h > M.CB0 - 4) whoosh(); }
      if (s.res) { finish(s.res); break; }
    }
    const s = cg.s;
    if (cg.stage === 'play') {
      if (s.growing && Math.floor(time * 5) !== Math.floor((time - dt) * 5)) growTick();
      cg.warnT -= dt;
      const st = M.stability(Lv, s);
      if (!Lv.vine && st < 1.3 && s.growing && cg.warnT <= 0) { beat(); cg.warnT = 1.2; buzz(30); floatText(T('⚠️ 搖搖晃晃！放開長粗', '⚠️ Wobbly! Let go to thicken'), W.X(s.x), W.Y(s.h) - 50); }
      if (s.E < 12 && s.growing && cg.warnT <= 0) { beat(); cg.warnT = 1.4; floatText(T('🔋 能量快用光了', '🔋 Energy nearly gone'), W.X(s.x), W.Y(s.h) - 50); }
      if (s.thick && Math.random() < dt * 6) { const p = W.X(s.path[0][0]); puff(p + rnd(-6, 6), W.gy - rnd(0, Math.min(80, W.k * s.h * 0.4)), rnd(-14, 14), rnd(-14, 4), 'spark', 2, 0.5, '#ffe9a6'); }
    }
    if (Lv.storm && !s.opened && Math.random() < dt * 0.7 && cg.stage === 'play') { cg.flash = Math.max(cg.flash, 0.25); setTimeout(() => tone('sine', 60, 30, 1.2, 0.2), 200); }
    updatePlay();
  }

  // ---------- 畫「搶陽光」 ----------
  const W = { k: 10, gy: 0, top: 80, X: (x) => x, Y: (h) => h };
  function layout() {
    const lv = lvNow();
    W.top = narrow ? 66 : 76; const bottom = 20;
    W.k = Math.min((ch - W.top - bottom) / lv.viewH, cw / 30);
    W.gy = ch - bottom;
    W.X = (x) => cw / 2 + (x - 20) * W.k; W.Y = (h) => W.gy - h * W.k;
  }
  const oldTreeX = () => { const g = lvNow().gap; return g ? (g[0] + g[1]) / 2 + 3 : 23; };
  function tip() { const s = cg.s; return { x: W.X(s.x), y: W.Y(s.h) }; }
  function drawBackdrop() {
    const lv = lvNow(), s = cg.s, k = W.k, storm = lv.storm && !s.opened;
    // 天空
    const sky = ctx.createLinearGradient(0, 0, 0, W.Y(M.CB0));
    if (storm) { sky.addColorStop(0, '#3a4452'); sky.addColorStop(1, '#5d6a72'); } else { sky.addColorStop(0, '#5fb6ea'); sky.addColorStop(1, '#cdeef0'); }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, cw, ch);
    if (!storm) { const sx = cw * 0.82, sy = Math.max(30, W.Y(lv.viewH) + 30); const g = ctx.createRadialGradient(sx, sy, 4, sx, sy, 90); g.addColorStop(0, 'rgba(255,250,210,.95)'); g.addColorStop(0.3, 'rgba(255,236,150,.5)'); g.addColorStop(1, 'rgba(255,236,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, 90, 0, 7); ctx.fill(); }
    // 遠方的突出層大樹
    for (const [x, h] of [[1, 46], [37.5, 44]]) {
      if (h > lv.viewH + 6) continue; const X = W.X(x);
      ctx.fillStyle = 'rgba(52,62,58,.75)'; ctx.fillRect(X - 0.5 * k, W.Y(h - 1), k, W.Y(M.CB1) - W.Y(h - 1));
      ctx.strokeStyle = 'rgba(52,62,58,.75)'; ctx.lineWidth = Math.max(2, 0.3 * k); for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(X, W.Y(h - 3)); ctx.quadraticCurveTo(X + sd * 2 * k, W.Y(h - 1.5), X + sd * 3.6 * k, W.Y(h - 0.2)); ctx.stroke(); }
      for (const [dx, dy, r] of [[-3.6, 0.2, 1.9], [3.6, 0.2, 1.9], [-1.6, 0.9, 2.1], [1.6, 0.9, 2.1], [0, 1.4, 2]]) { ctx.fillStyle = dy > 1 ? 'rgba(70,120,72,.85)' : 'rgba(56,104,64,.85)'; ctx.beginPath(); ctx.arc(X + dx * k, W.Y(h + dy), r * k, 0, 7); ctx.fill(); }
    }
    // 森林裡面
    const inner = ctx.createLinearGradient(0, W.Y(M.CB0 + 2), 0, W.gy);
    inner.addColorStop(0, '#163a28'); inner.addColorStop(1, '#06130c');
    ctx.fillStyle = inner; ctx.fillRect(0, W.Y(M.CB0 + 2), cw, W.gy - W.Y(M.CB0 + 2) + 30);
    // 光柱（光洞）
    if (lv.gap && s.gapR - s.gapL > 0.05) {
      const a = W.X(s.gapL), b = W.X(s.gapR), y0 = W.Y(M.CB1);
      const g = ctx.createLinearGradient(0, y0, 0, W.gy);
      g.addColorStop(0, 'rgba(255,244,190,.55)'); g.addColorStop(1, 'rgba(255,236,150,.22)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(a, y0); ctx.lineTo(b, y0); ctx.lineTo(b + 1.2 * k, W.gy); ctx.lineTo(a - 1.2 * k, W.gy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,250,220,.6)';
      for (let i = 0; i < 14; i++) { const fx = lerp(a, b, hash(i)), fy = lerp(y0, W.gy, (hash(i + 9) + time * 0.03 * (0.5 + hash(i + 3))) % 1); ctx.beginPath(); ctx.arc(fx + Math.sin(time + i) * 4, fy, 1.4, 0, 7); ctx.fill(); }
    } else if (!storm) {
      ctx.fillStyle = 'rgba(255,240,170,.12)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(W.X(4 + hash(i) * 32), W.gy - 3, (0.5 + hash(i + 2)) * k, 0.25 * k, 0, 0, 7); ctx.fill(); }
    }
    // 樹幹（鄰居的大樹）
    for (const x of [-4, 3.5, 8.5, 31.5, 36, 43]) { if (lv.vine && Math.abs(x - 24.3) < 3) continue; const X = W.X(x); ctx.fillStyle = '#2c2118'; ctx.fillRect(X - 0.45 * k, W.Y(M.CB0 + 3), 0.9 * k, W.gy - W.Y(M.CB0 + 3)); ctx.fillStyle = '#3a2c1f'; ctx.beginPath(); ctx.moveTo(X - 1.6 * k, W.gy); ctx.lineTo(X - 0.45 * k, W.gy - 2.2 * k); ctx.lineTo(X + 0.45 * k, W.gy - 2.2 * k); ctx.lineTo(X + 1.6 * k, W.gy); ctx.fill(); }
    // 林下層的小棕櫚（裝飾）
    for (const [x, h] of [[5.5, 7], [10, 5], [29.5, 6], [34.5, 8.5]]) palm(x, h, 1.7, '#1f4a2c');
    drawOldTree();
    // 地面
    ctx.fillStyle = '#2a1d12'; ctx.fillRect(0, W.gy - 2, cw, 40);
    ctx.fillStyle = '#4a3422'; for (let i = 0; i < 40; i++) { const x = hash(i) * cw; ctx.beginPath(); ctx.ellipse(x, W.gy - 1, 5 + hash(i + 1) * 6, 2, hash(i + 2) * 3, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(90,140,70,.55)'; for (let i = 0; i < 24; i++) { const x = hash(i + 50) * cw; ctx.beginPath(); ctx.moveTo(x, W.gy); ctx.quadraticCurveTo(x - 6, W.gy - 10, x - 10, W.gy - 6); ctx.quadraticCurveTo(x - 2, W.gy - 6, x, W.gy); ctx.fill(); }
  }
  function palm(x, h, w, col) {
    const k = W.k, X = W.X(x), Y = W.Y(h);
    ctx.strokeStyle = '#2b2a1c'; ctx.lineWidth = Math.max(2, 0.25 * k); ctx.beginPath(); ctx.moveTo(X, W.gy); ctx.quadraticCurveTo(X + 0.3 * k, (W.gy + Y) / 2, X, Y); ctx.stroke();
    ctx.fillStyle = col;
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.42; ctx.save(); ctx.translate(X, Y); ctx.rotate(a + Math.sin(time * 0.8 + x) * 0.03); ctx.beginPath(); ctx.ellipse(w * k * 0.55, 0, w * k * 0.6, Math.max(2, 0.22 * w * k), 0.25, 0, 7); ctx.fill(); ctx.restore(); }
  }
  /** 第 2、5 關：要倒下的老樹；第 1 關：躺在地上的老樹。 */
  function drawOldTree() {
    const lv = lvNow(), s = cg.s, k = W.k; if (!lv.gap) return;
    const x = oldTreeX(), X = W.X(x);
    let ang = Math.PI / 2;
    if (lv.fallAt) { if (!s.opened) ang = Math.sin(time * 2) * 0.004 * Math.max(0, s.t - lv.fallAt + 3.2); else { const u = clamp((s.t - s.openT) / 1.1, 0, 1); ang = Math.PI / 2 * u * u; } }
    const len = 30, wid = 1.5;
    ctx.save(); ctx.translate(X, W.gy - 0.6 * k); ctx.rotate(ang);
    ctx.fillStyle = '#4b3825'; ctx.fillRect(-wid / 2 * k, -len * k, wid * k, len * k);
    ctx.fillStyle = '#3a2c1f'; for (let i = 1; i < 6; i++) ctx.fillRect(-wid / 2 * k, -i * 5 * k, wid * k, 2);
    if (ang < 1.5) { ctx.fillStyle = '#2f6a38'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc((hash(i) - 0.5) * 7 * k, -len * k - hash(i + 4) * 3 * k, 3.2 * k, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
  /** 樹冠層：光洞兩邊的大樹冠（光洞慢慢被蓋回去）。 */
  function drawCanopy() {
    const lv = lvNow(), s = cg.s, k = W.k, gap = !!lv.gap && s.gapR - s.gapL > 0.05;
    const cols = ['#24583a', '#2d6a42', '#1f4d33', '#357a4a'];
    const blob = (x, j) => { const c = cols[j % 4]; for (const [dy, r] of [[M.CB0 + 2.6, 2.9], [M.CB0 + 6.5, 3.4], [M.CB1 - 2.4, 2.8]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(W.X(x + (hash(j * 3 + dy) - 0.5) * 0.8), W.Y(dy + (hash(j + dy) - 0.5) * 1.2), r * k, 0, 7); ctx.fill(); } };
    const L = gap ? s.gapL : (lv.gap ? (s.gapL + s.gapR) / 2 + 2 : 60), R = gap ? s.gapR : L;
    for (let j = 0; j < 30; j++) { const x = L - 2.8 - j * 2.5; if (W.X(x + 4) < 0) break; blob(x, j); }
    for (let j = 0; j < 30; j++) { const x = R + 2.8 + j * 2.5; if (W.X(x - 4) > cw) break; blob(x, j + 7); }
    ctx.fillStyle = 'rgba(255,255,200,.10)'; for (let j = 0; j < 40; j++) { const x = (hash(j) * 60) - 10; if (gap && x > s.gapL - 1 && x < s.gapR + 1) continue; ctx.beginPath(); ctx.arc(W.X(x), W.Y(M.CB1 - 1 - hash(j + 1) * 3), 0.9 * k, 0, 7); ctx.fill(); }
    if (gap) { const pulse = 0.5 + 0.5 * Math.sin(time * 4); ctx.strokeStyle = `rgba(255,236,150,${0.35 + 0.35 * pulse})`; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(W.X(s.gapL), W.Y(M.CB1 + 0.5)); ctx.lineTo(W.X(s.gapR), W.Y(M.CB1 + 0.5)); ctx.stroke(); ctx.setLineDash([]); }
  }
  function drawObstacles() {
    for (const o of lvNow().obst || []) {
      const k = W.k, X = W.X(o.x), Y = W.Y(o.h);
      ctx.strokeStyle = '#3b3626'; ctx.lineWidth = Math.max(2, 0.3 * k); ctx.beginPath(); ctx.moveTo(W.X(o.x + o.w * 0.75), W.gy); ctx.quadraticCurveTo(W.X(o.x + o.w * 0.9), (W.gy + Y) / 2, X + o.w * 0.4 * k, Y); ctx.stroke();
      for (let i = 0; i < 9; i++) { const a = Math.PI + 0.15 + i * (Math.PI - 0.3) / 8; ctx.save(); ctx.translate(X, Y - 0.2 * k); ctx.rotate(a); ctx.fillStyle = i % 2 ? '#2f7a3a' : '#3d8f46'; ctx.beginPath(); ctx.ellipse(o.w * 0.55 * k, 0, o.w * 0.62 * k, Math.max(3, 0.38 * k), 0.2, 0, 7); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(X - o.w * k, Y + 0.4 * k, o.w * 2 * k, Math.min(5 * k, W.gy - Y - 0.4 * k));
    }
  }
  function drawSupports() {
    const lv = lvNow(); if (!lv.vine) return;
    const k = W.k, s = cg.s;
    // 宿主大樹（太粗太滑，下半段捲不住）
    const hx = W.X(24.3);
    ctx.fillStyle = '#4a3828'; ctx.fillRect(hx - 0.7 * k, W.Y(33), 1.4 * k, W.gy - W.Y(33));
    ctx.fillStyle = '#3a2c1f'; ctx.beginPath(); ctx.moveTo(hx - 2.4 * k, W.gy); ctx.lineTo(hx - 0.7 * k, W.gy - 3 * k); ctx.lineTo(hx + 0.7 * k, W.gy - 3 * k); ctx.lineTo(hx + 2.4 * k, W.gy); ctx.fill();
    ctx.fillStyle = '#5f8f3a'; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.arc(hx - 0.6 * k + hash(i) * 0.5 * k, W.Y(26.6 + hash(i + 3) * 4.4), Math.max(2, 0.3 * k), 0, 7); ctx.fill(); }
    lv.sup.forEach(([x0, h0, x1, h1], i) => {
      ctx.strokeStyle = i === 1 ? '#6b5a3a' : '#5a4630'; ctx.lineWidth = i === 1 ? Math.max(2, 0.18 * k) : Math.max(3, (i === 0 ? 0.25 : 0.4) * k); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(W.X(x0), W.Y(h0)); ctx.lineTo(W.X(x1), W.Y(h1)); ctx.stroke();
      if (i === 1) { ctx.beginPath(); ctx.moveTo(W.X(x1), W.Y(h1)); ctx.quadraticCurveTo(W.X(x1 + 1), W.Y(h1 + 6), W.X(x1 + 0.4), W.Y(M.CB0)); ctx.stroke(); }
      if (i === 3) { ctx.beginPath(); ctx.moveTo(W.X(x1), W.Y(h1)); ctx.lineTo(hx, W.Y(h1 + 0.6)); ctx.stroke(); }
      if (i === 5) { ctx.beginPath(); ctx.moveTo(W.X(x0), W.Y(h0)); ctx.lineTo(hx, W.Y(32.5)); ctx.stroke(); }
      if (i === 0) { ctx.fillStyle = '#2f6a38'; ctx.beginPath(); ctx.arc(W.X(x1), W.Y(h1 + 0.6), 1.2 * k, 0, 7); ctx.fill(); }
    });
    if (cg.stage === 'play' || cg.stage === 'ready') {
      // 下一個可以抓的地方：發亮的圈圈
      const next = lv.sup.findIndex((sg, i) => i > s.grabbed && Math.max(sg[1], sg[3]) > s.h + 0.3);
      if (next >= 0) {
        const [x0, h0, x1, h1] = lv.sup[next], tx = h0 <= h1 ? x0 : x1, th = Math.min(h0, h1);
        const pulse = 0.5 + 0.5 * Math.sin(time * 5);
        ctx.strokeStyle = `rgba(255,236,120,${0.5 + 0.4 * pulse})`; ctx.lineWidth = 3; ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.arc(W.X(tx), W.Y(th), (M.GRAB + 0.3 * pulse) * k + 4, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      }
    }
  }
  function drawRivals() {
    const lv = lvNow(), s = cg.s, k = W.k;
    (lv.rivals || []).forEach((R, i) => {
      const r = s.rivals[i]; if (r.h <= 0.05) return;
      const X = W.X(r.x), Y = W.Y(r.h), sway = Math.sin(time * 1.3 + i) * 0.15 * k;
      ctx.strokeStyle = '#cfc8b2'; ctx.lineWidth = Math.max(2, 0.28 * k); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(X, W.gy); ctx.quadraticCurveTo(X, (W.gy + Y) / 2, X + sway, Y); ctx.stroke();
      ctx.strokeStyle = '#9d9682'; ctx.lineWidth = 1; for (let h = 1.5; h < r.h - 0.5; h += 1.6) { const y = W.Y(h); ctx.beginPath(); ctx.moveTo(X - 0.18 * k - 1, y); ctx.lineTo(X + 0.18 * k + 1, y); ctx.stroke(); }
      const col = r.shaded ? '#6f7f6a' : '#a9c4a0', w = Math.min(r.w, 0.6 + r.h * 0.18) * k;
      for (let j = 0; j < 7; j++) { const a = Math.PI + 0.2 + j * (Math.PI - 0.4) / 6; ctx.save(); ctx.translate(X + sway, Y); ctx.rotate(a); ctx.fillStyle = j % 2 ? col : mix('#a9c4a0', '#e6efe0', 0.3); ctx.beginPath(); ctx.ellipse(w * 0.5, 0, w * 0.55, Math.max(2.5, w * 0.16), 0, 0, 7); ctx.fill(); ctx.restore(); }
      if (r.h > 2 && r.h < 9 && cg.stage === 'play') text(T('號角樹', 'Cecropia'), X + sway, Y - 14, { size: 12, color: '#e6efe0' });
    });
  }
  /** 把世界座標的點變成畫面座標，加上搖晃和倒下的轉動。 */
  function plantPts() {
    const s = cg.s, lv = lvNow(), k = W.k, pts = s.path;
    const st = M.stability(lv, s), g = M.gustAt(lv, s.t) * M.windK(s.h);
    const amp = lv.vine ? 0.05 : (st < 1.7 ? (1.7 - st) * 0.9 : 0.06) + g * 1.6 * (1 - 0.5 * s.B);
    const sway = Math.sin(time * (st < 1.3 ? 9 : 2.2)) * amp + g * 1.2;
    const x0 = pts[0][0];
    let ang = 0, pivot = null;
    if (cg.stage === 'fail' && ['fall', 'wind'].includes(cg.result)) { const u = clamp(cg.endT / 1.3, 0, 1); ang = cg.failDir * u * u * 1.45; }
    if (cg.stage === 'fail' && cg.result === 'droop') { const u = clamp(cg.endT / 1.0, 0, 1); ang = -cg.failDir * u * 2.4; pivot = s.supH; }
    return pts.map(([x, h]) => {
      let px = x + sway * Math.pow(clamp(h / Math.max(1, s.h), 0, 1), 2), ph = h;
      if (ang && (pivot === null || h > pivot)) {
        const ox = pivot === null ? x0 : pivotX(pivot), oh = pivot === null ? 0 : pivot;
        const dx = px - ox, dh = ph - oh, c = Math.cos(ang), sn = Math.sin(ang);
        px = ox + dx * c + dh * sn; ph = oh - dx * sn + dh * c; if (pivot !== null) ph = Math.max(0.3, ph);
      }
      return [W.X(px), W.Y(Math.max(0, ph))];
    });
  }
  function pivotX(hp) { const p = cg.s.path; let best = p[0]; for (const q of p) if (Math.abs(q[1] - hp) < Math.abs(best[1] - hp)) best = q; return best[0]; }
  function drawPlant() {
    const s = cg.s, lv = lvNow(), k = W.k, P = plantPts(), n = P.length;
    if (lv.vine) {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let i = 1; i < n; i++) { const hh = s.path[i][1], free = hh > s.supH + 0.05 && !s.sup; ctx.strokeStyle = free ? (s.free > 2.6 ? '#ffd34d' : '#a6e05a') : '#5fbf3a'; ctx.lineWidth = Math.max(2.5, 0.16 * k); ctx.beginPath(); ctx.moveTo(P[i - 1][0], P[i - 1][1]); ctx.lineTo(P[i][0], P[i][1]); ctx.stroke(); }
      for (let i = 2; i < n; i += 3) { const side = i % 2 ? 1 : -1; ctx.fillStyle = s.lit > 0.3 ? '#8fe05a' : '#4f9a3a'; ctx.beginPath(); ctx.ellipse(P[i][0] + side * 5, P[i][1], Math.max(4, 0.45 * k), Math.max(2, 0.22 * k), side * 0.6, 0, 7); ctx.fill(); }
      const [tx, ty] = P[n - 1]; ctx.strokeStyle = '#a6e05a'; ctx.lineWidth = 2; ctx.beginPath(); for (let a = 0; a < 9; a += 0.3) { const r = 8 - a * 0.8; ctx.lineTo(tx + Math.cos(a + time * 2) * r, ty - 6 + Math.sin(a + time * 2) * r); } ctx.stroke();
      return;
    }
    const failStarve = cg.stage === 'fail' && cg.result === 'starve';
    // 板根
    if (s.B > 0) {
      const bx = P[0][0], bh = s.B * 3.6 * k, bw = s.B * 2.4 * k + (cg.buttFx > 0 ? 4 : 0), tw = Math.max(3, s.d * 0.01 * 3 * k) / 2;
      ctx.fillStyle = '#7a5a3a';
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(bx + sd * tw, W.gy - bh); ctx.quadraticCurveTo(bx + sd * (tw + bw * 0.3), W.gy - bh * 0.3, bx + sd * (tw + bw), W.gy); ctx.lineTo(bx, W.gy); ctx.fill(); }
    }
    // 樹幹：底下粗、上面細
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const baseW = Math.max(3, s.d * 0.01 * 3 * k), tipW = 2;
    const Lp = [], Rp = [];
    for (let i = 0; i < n; i++) {
      const a = P[Math.max(0, i - 1)], c = P[Math.min(n - 1, i + 1)], dx = c[0] - a[0], dy = c[1] - a[1], len = Math.hypot(dx, dy) || 1;
      const w = lerp(baseW, tipW, clamp(s.path[i][1] / Math.max(1, s.h), 0, 1)) / 2, nx = -dy / len * w, ny = dx / len * w;
      Lp.push([P[i][0] + nx, P[i][1] + ny]); Rp.push([P[i][0] - nx, P[i][1] - ny]);
    }
    const tg = ctx.createLinearGradient(0, W.gy, 0, P[n - 1][1]);
    tg.addColorStop(0, failStarve ? '#5a4430' : '#6a4a2c'); tg.addColorStop(0.8, failStarve ? '#6b5236' : '#7a5a34'); tg.addColorStop(1, failStarve ? '#6b5236' : '#6f8f3a');
    ctx.fillStyle = tg; ctx.beginPath(); Lp.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); for (let i = n - 1; i >= 0; i--) ctx.lineTo(Rp[i][0], Rp[i][1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(40,24,12,.5)'; ctx.lineWidth = 1; ctx.stroke();
    if (s.thick) { ctx.strokeStyle = `rgba(255,233,166,${0.4 + 0.3 * Math.sin(time * 12)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(P[0][0] - baseW / 2 - 3, P[0][1]); ctx.lineTo(P[Math.max(0, Math.floor(n * 0.6))][0] - 3, P[Math.max(0, Math.floor(n * 0.6))][1]); ctx.stroke(); }
    // 小樹枝
    for (let i = 4; i < n - 2; i += 5) { const side = (i / 5) % 2 ? 1 : -1, [x, y] = P[i], len = Math.max(6, 0.9 * k); ctx.strokeStyle = '#6a4a2c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + side * len, y - len * 0.6); ctx.stroke(); ctx.fillStyle = failStarve ? '#8a6a3a' : '#3f8a3a'; ctx.beginPath(); ctx.ellipse(x + side * len, y - len * 0.6, len * 0.6, len * 0.35, side * 0.4, 0, 7); ctx.fill(); }
    // 樹冠
    const [tx, ty] = P[n - 1], kapok = lv.id === 'kapok' || lv.id === 'storm';
    const R = Math.max(9, (0.9 + s.h * (kapok ? 0.07 : 0.055)) * k), lit = clamp(s.lit * 1.3, 0, 1);
    const leaf = failStarve ? '#8a6a3a' : mix('#2f5a2a', '#9be15a', lit), leaf2 = failStarve ? '#6b5236' : mix('#24452a', '#6fc24a', lit);
    const spots = kapok && s.h > M.CB0 ? [[-1.1, 0.1, 0.7], [1.1, 0.1, 0.7], [-0.5, -0.25, 0.75], [0.5, -0.25, 0.75], [0, 0.05, 0.8]] : [[-0.55, 0.15, 0.65], [0.55, 0.15, 0.65], [0, -0.3, 0.75], [0, 0.2, 0.7]];
    for (const [dx, dy, r] of spots) { ctx.fillStyle = leaf2; ctx.beginPath(); ctx.arc(tx + dx * R, ty + dy * R + 2, r * R, 0, 7); ctx.fill(); }
    for (const [dx, dy, r] of spots) { ctx.fillStyle = leaf; ctx.beginPath(); ctx.arc(tx + dx * R - 1, ty + dy * R - 1, r * R * 0.82, 0, 7); ctx.fill(); }
    if (lit > 0.5 && !failStarve) { ctx.fillStyle = `rgba(255,250,200,${0.25 * lit})`; ctx.beginPath(); ctx.arc(tx, ty - R * 0.3, R * 0.9, 0, 7); ctx.fill(); }
  }
  function drawWeather() {
    const lv = lvNow(), s = cg.s;
    if (lv.storm && !s.opened) {
      ctx.strokeStyle = 'rgba(200,215,235,.45)'; ctx.lineWidth = 1.2;
      for (let i = 0; i < 70; i++) { const x = (hash(i) * cw + time * 260) % (cw + 40) - 20, y = (hash(i + 7) * ch + time * 700) % ch; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 14); ctx.stroke(); }
    }
    if (lv.wind) {
      const g = M.gustAt(lv, s.t), warn = M.gustIn(lv, s.t);
      const y0 = W.Y(lv.viewH), y1 = W.Y(M.CB0);
      if (g > 0.02) {
        ctx.strokeStyle = `rgba(235,245,255,${0.25 + 0.5 * g})`; ctx.lineWidth = 2;
        for (let i = 0; i < 22; i++) { const y = lerp(y0, y1, hash(i + 3)), len = 30 + hash(i) * 60, x = ((hash(i) * cw + time * (400 + 300 * g)) % (cw + len)) - len; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + len / 2, y - 6, x + len, y); ctx.stroke(); }
      } else if (warn < 2.2 && cg.stage === 'play' && s.h > M.CB0 - 4) {
        const a = 0.5 + 0.5 * Math.sin(time * 10);
        text(`🌬️ ${Math.ceil(warn)}`, 34, (y0 + y1) / 2, { size: narrow ? 22 : 28, color: `rgba(255,255,255,${0.6 + 0.4 * a})` });
      }
    }
  }
  function drawLabels() {
    const lv = lvNow(), x = 8;
    for (const Lr of M.LAYERS) {
      const h0 = Lr.h0, h1 = Math.min(Lr.h1, lv.viewH); if (h1 <= h0) continue;
      const y = clamp((W.Y(h0) + W.Y(h1)) / 2, W.top + 30, W.gy - 16);
      chip(L(LAYER_TEXT[Lr.id]), x, y - 10, { size: narrow ? 10.5 : 12, color: Lr.id === 'emergent' ? '#fff3b0' : Lr.id === 'canopy' ? '#c8f5b0' : '#cfe3f1', bg: 'rgba(8,14,24,.5)' });
    }
    // 目標線
    const gy = W.Y(lv.goal);
    ctx.strokeStyle = 'rgba(255,213,106,.9)'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(cw, gy); ctx.stroke(); ctx.setLineDash([]);
    chip(`🎯 ${lv.goal} m`, cw - 36, gy - 24, { align: 'right', size: narrow ? 11 : 12.5, color: '#2a1a06', bg: '#ffd56a' });
  }
  function drawHud() {
    const s = cg.s, lv = lvNow(), bw = Math.min(narrow ? 150 : 230, cw * 0.42), x = 10, y = 10;
    ctx.fillStyle = 'rgba(8,14,24,.75)'; rrect(x, y, bw, 30, 15); ctx.fill();
    text('☀️', x + 16, y + 15.5, { size: 15, outline: null });
    const bx = x + 32, bwi = bw - 74, e = clamp(s.E / 100, 0, 1);
    ctx.fillStyle = '#1b2738'; rrect(bx, y + 9, bwi, 12, 6); ctx.fill();
    ctx.fillStyle = s.E < 12 ? '#ff5a3d' : s.E < 30 ? '#ffd34d' : '#5be28a'; rrect(bx, y + 9, Math.max(6, bwi * e), 12, 6); ctx.fill();
    text(`${Math.round(s.E)}`, x + bw - 20, y + 15.5, { size: 13, outline: null, color: s.E < 12 ? '#ffb4a8' : '#fff' });
    chip(`⏱ ${Math.max(0, Math.ceil(lv.dur - s.t))} ${T('秒', 's')}`, cw - 62, y + 2, { align: 'right', size: 13, color: lv.dur - s.t < 10 ? '#ffb4a8' : '#fff' });
    const light = Math.round(s.lit * 100);
    chip(`📏 ${s.h.toFixed(1)} / ${lv.goal} m  ·  ☀️ ${T('光', 'light')} ${light}%`, cw / 2, y + 36, { align: 'center', size: narrow ? 11.5 : 13, color: '#fff3d6' });
    // 右邊的計量條：樹＝穩不穩，藤蔓＝抓住了嗎
    const mx = cw - 24, my0 = W.top + 30, my1 = W.gy - 34, mh = my1 - my0;
    ctx.fillStyle = 'rgba(8,14,24,.7)'; rrect(mx - 9, my0 - 22, 18, mh + 30, 9); ctx.fill();
    if (lv.vine) {
      const f = clamp(1 - s.free / M.FREE_MAX, 0, 1);
      ctx.fillStyle = '#1b2738'; rrect(mx - 5, my0, 10, mh, 5); ctx.fill();
      ctx.fillStyle = f > 0.5 ? '#5be28a' : f > 0.25 ? '#ffd34d' : '#ff5a3d'; rrect(mx - 5, my0 + mh * (1 - f), 10, mh * f, 5); ctx.fill();
      text('🌀', mx, my0 - 11, { size: 13, outline: null });
    } else {
      const st = M.stability(lv, s), sm = M.stabilityMax(lv, s), f = clamp((st - 1) / 1.2, 0, 1);
      ctx.fillStyle = '#1b2738'; rrect(mx - 5, my0, 10, mh, 5); ctx.fill();
      ctx.fillStyle = 'rgba(255,90,61,.35)'; ctx.fillRect(mx - 5, my1 - mh * 0.1 / 1.2 * 1, 10, mh * 0.1 / 1.2);
      ctx.fillStyle = st < 1.1 ? '#ff5a3d' : st < 1.3 ? '#ffd34d' : '#5be28a'; rrect(mx - 5, my0 + mh * (1 - f), 10, Math.max(4, mh * f), 5); ctx.fill();
      if (lv.wind && s.h > M.CB0 - 4) { const fy = my0 + mh * (1 - clamp((sm - 1) / 1.2, 0, 1)); ctx.fillStyle = '#e8f4ff'; ctx.fillRect(mx - 9, fy - 1.5, 18, 3); text('🌬️', mx - 18, fy, { size: 12, outline: null }); }
      text(T('穩', '⚖️'), mx, my0 - 11, { size: 12, color: '#fff', outline: null });
    }
  }
  function drawHint() {
    const s = cg.s, lv = lvNow(), bottom = ch - 34;
    if (cg.stage === 'ready') {
      const a = 0.6 + 0.4 * Math.sin(time * 4);
      ctx.globalAlpha = a;
      text(lv.vine ? T('👆 按住：往上長，手指左右移＝往那邊長', '👆 Hold to grow; slide left/right to steer') : T('👆 按住：往上長　✋ 放開：長粗', '👆 Hold: grow up   ✋ Let go: thicken'), cw / 2, bottom, { size: narrow ? 13 : 16, color: '#ffd56a' });
      ctx.globalAlpha = 1; return;
    }
    if (cg.stage !== 'play' || cg.demo || cg.auto) return;
    const st = M.stability(lv, s);
    let msg = null, col = '#ffd56a';
    if (lv.gap && !s.opened) msg = T('🌑 好暗…先等，別亂長（聽到嘎嘎聲就準備）', '🌑 So dark… wait, do not waste energy (get ready at the creaks)');
    else if (s.blocked) msg = T('🍃 被擋住了！往左或往右長', '🍃 Blocked! Grow left or right');
    else if (!lv.vine && st < 1.3) { msg = T('⚠️ 搖搖晃晃！放開，讓樹幹長粗', '⚠️ Wobbly! Let go so the trunk thickens'); col = '#ff9a6a'; }
    else if (lv.wind && M.gustIn(lv, s.t) < 2.2 && s.h > M.CB0 - 4 && M.stabilityMax(lv, s) < 1.2) { msg = M.canButtress(s, cg.lv) ? T('🌬️ 風要來了！放開長粗、點板根', '🌬️ Gust coming! Let go and tap Buttress') : T('🌬️ 風要來了！放開長粗', '🌬️ Gust coming! Let go to thicken'); col = '#9fd0ff'; }
    else if (M.shadedByRival(s)) { msg = T('🌿 被號角樹蓋住了！往旁邊長', '🌿 Shaded by a cecropia! Grow sideways'); col = '#ff9a6a'; }
    else if (lv.vine && s.free > 2.2) { msg = T('🌀 朝發亮的圈圈長，快抓住！', '🌀 Head for the glowing ring and grab on!'); col = '#ff9a6a'; }
    else if (s.thick) msg = T('🪵 樹幹變粗中…變綠就可以再長', '🪵 Thickening… grow again when it is green');
    if (msg) text(msg, cw / 2, bottom, { size: narrow ? 12.5 : 16, color: col });
  }
  function drawGame() {
    screen(); layout();
    const lv = lvNow();
    const sx = shake > 0 ? rnd(-6, 6) * shake : 0, shy = shake > 0 ? rnd(-6, 6) * shake : 0;
    ctx.save(); ctx.translate(sx, shy);
    drawBackdrop(); drawRivals();
    if (lv.vine) { ctx.globalAlpha = 0.6; drawCanopy(); ctx.globalAlpha = 1; } else drawCanopy();
    drawSupports(); drawObstacles(); drawPlant(); drawWeather();
    if (cg.stage === 'fail' && cg.result === 'closed') { ctx.fillStyle = `rgba(0,0,0,${clamp(cg.endT, 0, 0.5)})`; ctx.fillRect(0, 0, cw, ch); }
    ctx.restore();
    drawParts();
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,255,240,${cg.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); }
    drawLabels(); drawHud(); drawHint();
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(8,14,24,.35)'; ctx.fillRect(0, 0, cw, ch);
      text(L(LEVEL_TEXT[lv.id].name), cw / 2, ch * 0.4, { size: narrow ? 19 : 28, color: '#fff3d6' });
      text(T('按「出發」或點畫面開始', 'Press Go or tap the screen'), cw / 2, ch * 0.4 + (narrow ? 28 : 36), { size: narrow ? 13 : 16, color: '#cfe3f1' });
    }
  }

  // ---------- 玩法二：樹冠研究站（畫面用 1000×640 的座標） ----------
  const VIEW = { w: 1000, h: 640 }; let vs = 1, vx = 0, vy = 0;
  const NV = () => VIEW.w < 800;
  function fitView() { VIEW.w = cw < 560 ? 620 : 1000; vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; stopHowl(); rs.st = id; parts.length = 0; pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-wingcol-lab', labDone); } unlock(id); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  function wrong() { tone('square', 220, 160, 0.2, 0.05); buzz(30); }

  // 藍閃蝶
  function setAngle(a) {
    rs.angle = clamp(Math.round(a), -70, 70);
    const t = M.morphoTask(rs.angle, { lamp: rs.lamp, structure: rs.structure });
    if (t && !rs.tasks[t]) { rs.tasks[t] = true; ding(); floatText(`${TASK_TEXT[t][0]} ${T(TASK_TEXT[t][1], TASK_TEXT[t][2])} ✓`, cw / 2, ch * 0.3, true); if (M.MORPHO_TASKS.every((k) => rs.tasks[k])) setTimeout(() => labCard('morpho'), 500); renderPanel(); }
    else updateLab();
  }
  function toggleLamp(l) { rs.lamp = l; pop(l === 'red' ? 400 : 700, 0.08); setAngle(rs.angle); renderPanel(); }
  function toggleStructure() { rs.structure = !rs.structure; if (!rs.structure) { snap(); for (let i = 0; i < 16; i++) puff(cw * 0.5 + rnd(-40, 40), ch * 0.4 + rnd(-30, 30), rnd(-90, 90), rnd(-90, 30), 'spark', 2.5, 0.6, '#8fb4ff'); } else pop(700, 0.08); setAngle(rs.angle); renderPanel(); }
  function wingPath(sx, sy, side, upper) {
    ctx.beginPath(); ctx.moveTo(0, upper ? -4 : 6);
    if (upper) { ctx.bezierCurveTo(side * 40 * sx, -110 * sy, side * 190 * sx, -150 * sy, side * 210 * sx, -70 * sy); ctx.bezierCurveTo(side * 215 * sx, -30 * sy, side * 120 * sx, 0, 0, 4); }
    else { ctx.bezierCurveTo(side * 150 * sx, 0, side * 190 * sx, 60 * sy, side * 140 * sx, 130 * sy); ctx.bezierCurveTo(side * 90 * sx, 165 * sy, side * 30 * sx, 110 * sy, 0, 24); }
    ctx.closePath();
  }
  function butterfly(cx, cy, s, rgb) {
    const tilt = Math.cos(rs.angle * Math.PI / 180) * 0.25 + 0.75;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    for (const side of [-1, 1]) for (const up of [true, false]) {
      wingPath(tilt, 1, side, up);
      ctx.fillStyle = '#141414'; ctx.fill();
      ctx.save(); wingPath(tilt * 0.86, 0.84, side, up); ctx.clip();
      const g = ctx.createRadialGradient(0, 0, 10, side * 60, up ? -40 : 40, 200);
      g.addColorStop(0, `rgb(${rgb.map((v) => Math.round(v * 0.7)).join(',')})`); g.addColorStop(0.6, `rgb(${rgb.join(',')})`); g.addColorStop(1, `rgb(${rgb.map((v) => Math.min(255, Math.round(v * 1.15 + 10))).join(',')})`);
      ctx.fillStyle = g; ctx.fillRect(-260, -200, 520, 400); ctx.restore();
      ctx.fillStyle = '#fff'; for (let i = 0; i < (up ? 4 : 2); i++) { ctx.beginPath(); ctx.arc(side * (up ? 150 + i * 14 : 120) * tilt, up ? -95 + i * 12 : 100 + i * 12, 3.4, 0, 7); ctx.fill(); }
    }
    ctx.fillStyle = '#2a211a'; ctx.beginPath(); ctx.ellipse(0, 18, 9, 60, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(0, -42, 10, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2a211a'; ctx.lineWidth = 2.5; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 3, -50); ctx.quadraticCurveTo(sd * 14, -90, sd * 26, -104); ctx.stroke(); }
    ctx.restore();
  }
  function drawMorpho() {
    const nv = NV(), c = M.wingColor(rs.angle, { lamp: rs.lamp, structure: rs.structure }), rgb = c.rgb;
    const bg = ctx.createLinearGradient(0, 0, 0, VIEW.h); bg.addColorStop(0, rs.lamp === 'red' ? '#2a0c0c' : '#0f2a1e'); bg.addColorStop(1, '#07130c'); ctx.fillStyle = bg; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    const bx = nv ? 310 : 250, by = nv ? 150 : 300, bs = nv ? 0.62 : 0.95;
    butterfly(bx, by, bs, rgb);
    vtext(T(`轉了 ${rs.angle}°`, `Tilted ${rs.angle}°`), bx, nv ? 30 : 70, { size: nv ? 22 : 26, color: '#fff3d6' });
    vtext(rs.lamp === 'red' ? T('🔴 紅光', '🔴 Red light') : T('☀️ 白光', '☀️ White light'), bx, nv ? 272 : 520, { size: 18, color: rs.lamp === 'red' ? '#ff9a8a' : '#fff3b0' });
    // 放大的翅鱗：一根小脊上一層一層的薄片
    const sx = nv ? 160 : 660, sy = nv ? 400 : 230;
    ctx.save(); ctx.translate(sx, sy);
    vtext(T('放大的翅鱗（剖面）', 'A scale, magnified (cross-section)'), 0, nv ? 84 : 120, { size: nv ? 15 : 18, color: '#cfe3f1' });
    ctx.rotate(rs.angle * Math.PI / 180);
    const n = 7, sp = nv ? 13 : 20, half = nv ? 46 : 70;
    ctx.strokeStyle = '#a58a6a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -n * sp / 2 - 8); ctx.lineTo(0, n * sp / 2 + 20); ctx.stroke();
    for (let i = 0; i < n; i++) {
      const y = -n * sp / 2 + i * sp, w = half * (0.55 + 0.45 * i / n);
      ctx.strokeStyle = rs.structure ? '#d8c6a8' : '#8a7458'; ctx.lineWidth = 4;
      ctx.beginPath(); if (rs.structure) { ctx.moveTo(-w, y + 4); ctx.lineTo(w, y + 4); } else { ctx.moveTo(-w, y + 4 + hash(i) * 8); ctx.quadraticCurveTo(0, y + 14 - hash(i + 2) * 16, w, y + 6 + hash(i + 5) * 9); } ctx.stroke();
    }
    ctx.restore();
    // 光線：太陽從上面照下來，反射光往鏡向方向
    const sunY = sy - (nv ? 110 : 190), la = rs.angle * Math.PI / 180;
    ctx.strokeStyle = rs.lamp === 'red' ? '#ff7a6a' : '#fffbe6'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx - 30, sunY + 20); ctx.lineTo(sx - 4, sy - 40); ctx.stroke();
    vtext(rs.lamp === 'red' ? '🔴' : '☀️', sx - 34, sunY + 4, { size: 26, outline: null });
    const rx = Math.sin(2 * la), ry = -Math.cos(2 * la), len = nv ? 100 : 160;
    const vis = c.bright > 0.05;
    ctx.strokeStyle = vis ? `rgb(${rgb.join(',')})` : 'rgba(160,140,200,.5)'; ctx.lineWidth = vis ? 6 : 3; ctx.setLineDash(vis ? [] : [6, 6]);
    ctx.beginPath(); ctx.moveTo(sx + 4, sy - 40); ctx.lineTo(sx + 4 + rx * len, sy - 40 + ry * len); ctx.stroke(); ctx.setLineDash([]);
    vtext('👁️', sx + 4 + rx * (len + 22), sy - 40 + ry * (len + 22), { size: 24, outline: null });
    // 光譜：反射峰在哪裡
    const x0 = nv ? 330 : 520, x1 = nv ? 600 : 960, y0 = nv ? 440 : 470, y1 = nv ? 545 : 600, nm0 = 330, nm1 = 780;
    const X = (nm) => lerp(x0, x1, (nm - nm0) / (nm1 - nm0));
    ctx.fillStyle = 'rgba(8,14,24,.6)'; rrect(x0 - 14, y0 - 44, x1 - x0 + 28, y1 - y0 + 74, 14); ctx.fill();
    vtext(T('反射光譜', 'Reflection spectrum'), (x0 + x1) / 2, y0 - 26, { size: 15, color: '#cfe3f1' });
    for (let nm = nm0; nm < nm1; nm += 5) { const cc = M.nmToRgb(nm); ctx.fillStyle = nm < 380 ? '#3a2a5a' : `rgb(${[cc.r, cc.g, cc.b].map((v) => Math.round(v * 255 * (0.35 + 0.65 * cc.vis))).join(',')})`; ctx.fillRect(X(nm), y1, X(nm + 5) - X(nm) + 0.5, 12); }
    vtext(T('紫外線', 'UV'), X(355), y1 + 26, { size: 12, color: '#b9a6e6' });
    vtext('400', X(400), y1 + 26, { size: 12, color: '#9fb0c8' }); vtext('500', X(500), y1 + 26, { size: 12, color: '#9fb0c8' }); vtext('600', X(600), y1 + 26, { size: 12, color: '#9fb0c8' }); vtext('700 nm', X(700), y1 + 26, { size: 12, color: '#9fb0c8' });
    ctx.strokeStyle = '#2a3f55'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let nm = nm0; nm <= nm1; nm += 3) { const r = 0.04 + (rs.structure ? 0.7 * Math.max(0, 1 - Math.abs(nm - (c.peak || 0)) / M.MORPHO_HALF) : 0); const y = lerp(y1, y0, r / 0.8); if (nm === nm0) ctx.moveTo(X(nm), y); else ctx.lineTo(X(nm), y); }
    ctx.stroke();
    if (rs.structure) { const pk = c.peak; vtext(T(`峰 ${Math.round(pk)} nm`, `Peak ${Math.round(pk)} nm`), clamp(X(pk), x0 + 40, x1 - 40), y0 - 4, { size: 14, color: pk < 380 ? '#c9b6ff' : '#fff3d6' }); }
    else vtext(T('沒有峰：小格子壓扁了', 'No peak: layers crushed'), (x0 + x1) / 2, y0 + 20, { size: 14, color: '#ffb27a' });
    // 任務
    const ty = nv ? 560 : 600, tx0 = nv ? 40 : 60;
    if (nv) { M.MORPHO_TASKS.forEach((k, i) => { vtext(`${TASK_TEXT[k][0]}${rs.tasks[k] ? '✓' : '…'}`, tx0 + 30 + (i % 2) * 120, ty + Math.floor(i / 2) * 36, { size: 18, color: rs.tasks[k] ? '#9fe3b4' : '#6b7f94' }); }); }
    else M.MORPHO_TASKS.forEach((k, i) => vtext(`${TASK_TEXT[k][0]} ${T(TASK_TEXT[k][1], TASK_TEXT[k][2])}${rs.tasks[k] ? ' ✓' : ''}`, tx0 + 40 + i * 105, ty, { size: 14, color: rs.tasks[k] ? '#9fe3b4' : '#8ba0b6' }));
  }
  function vtext(str, x, y, o = {}) { text(str, x, y, { size: 18, ...o }); }

  // 吼猴
  const howlSnd = { nodes: null };
  function startHowl() {
    if (rs.howling) return;
    rs.howling = true; rs.howl = 0; rs.answerT = 0;
    const a = ac(); if (!a) return;
    try {
      const t = a.currentTime, out = a.createGain(); out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(0.5, t + M.HOWL_FULL);
      const o = a.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(rs.box === 'big' ? 85 : 140, t); o.frequency.linearRampToValueAtTime(rs.box === 'big' ? 110 : 170, t + 1.2);
      const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 7; lg.gain.value = 9; lfo.connect(lg).connect(o.frequency);
      const src = a.createBufferSource(); src.buffer = audio.noise; src.loop = true; const ng = a.createGain(); ng.gain.value = 0.25;
      const fs = M.formants(rs.box).map((f, i) => { const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 6; const g = a.createGain(); g.gain.value = [1.4, 0.8, 0.4][i]; o.connect(bp); ng.connect(bp); bp.connect(g).connect(out); return bp; });
      src.connect(ng); out.connect(audio.out); o.start(); lfo.start(); src.start();
      howlSnd.nodes = { out, o, lfo, src, fs };
    } catch { howlSnd.nodes = null; }
  }
  function stopHowl() {
    const n = howlSnd.nodes; howlSnd.nodes = null;
    if (n && audio.ctx) { const t = audio.ctx.currentTime; try { n.out.gain.cancelScheduledValues(t); n.out.gain.setValueAtTime(Math.max(0.0001, n.out.gain.value), t); n.out.gain.exponentialRampToValueAtTime(0.0001, t + 0.25); [n.o, n.lfo, n.src].forEach((x) => x.stop(t + 0.3)); } catch { /* 沒關係 */ } }
    if (!rs.howling) return;
    rs.howling = false;
    const reach = M.howlReach(rs.box, rs.howl); rs.roared = reach;
    if (reach >= M.NEIGHBOR_KM) { if (!rs.heard) { rs.heard = true; rs.answerT = 0.01; setTimeout(() => { tone('sawtooth', 120, 90, 1.2, 0.05); }, 600); ding(); } }
    else if (rs.howl >= M.HOWL_FULL * 0.9 && rs.box === 'small') { rs.smallTried = true; }
    renderPanel();
  }
  function setBox(b) { if (rs.howling) return; rs.box = b; pop(b === 'big' ? 300 : 700, 0.1); renderPanel(); }
  function howlQuiz(i) { if (rs.quizH === 0) return; rs.quizH = i; if (i === 0) setTimeout(() => labCard('howler'), 400); else wrong(); renderPanel(); }
  function monkey(x, y, s, open = 0, flip = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
    ctx.strokeStyle = '#5a2e14'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-14, 10); ctx.quadraticCurveTo(-46, 20, -40, -10); ctx.stroke();
    ctx.fillStyle = '#6b3818'; ctx.beginPath(); ctx.ellipse(0, 6, 20, 15, -0.2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(18, -10, 12, 0, 7); ctx.fill();
    ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.ellipse(20, -2 + open * 2, 9, 7 + open * 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a0c05'; ctx.beginPath(); ctx.ellipse(26, -1 + open * 2, 3 + open * 2, 1 + open * 4, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(20, -14, 1.8, 0, 7); ctx.fill();
    ctx.strokeStyle = '#6b3818'; ctx.lineWidth = 5; for (const dx of [-10, 10]) { ctx.beginPath(); ctx.moveTo(dx, 14); ctx.lineTo(dx, 26); ctx.stroke(); }
    ctx.restore();
  }
  function drawHowler() {
    const nv = NV(), W0 = VIEW.w;
    const bg = ctx.createLinearGradient(0, 0, 0, VIEW.h); bg.addColorStop(0, '#f2b27a'); bg.addColorStop(0.35, '#a9cfe0'); bg.addColorStop(1, '#0d2a1c'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W0, VIEW.h);
    vtext(T('🌅 清晨的雨林', '🌅 Dawn in the rainforest'), W0 / 2, 30, { size: 17, color: '#2a1a06', outline: 'rgba(255,240,220,.7)' });
    const ox = nv ? 70 : 120, pk = nv ? 100 : 160, gy = nv ? 390 : 440, cy = gy - 150;
    // 樹冠帶
    ctx.fillStyle = '#1f5a34'; for (let i = 0; i < 30; i++) { const x = i * (W0 / 26); ctx.beginPath(); ctx.arc(x, cy + 30 + hash(i) * 20, 40 + hash(i + 2) * 20, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#123a24'; ctx.fillRect(0, cy + 50, W0, VIEW.h);
    // 距離尺
    ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox, gy + 40); ctx.lineTo(ox + 5 * pk, gy + 40); ctx.stroke();
    for (let km = 0; km <= 5; km++) { ctx.beginPath(); ctx.moveTo(ox + km * pk, gy + 34); ctx.lineTo(ox + km * pk, gy + 46); ctx.stroke(); vtext(`${km} ${T('公里', 'km')}`, ox + km * pk, gy + 64, { size: 13, color: '#fff3d6' }); }
    // 聲波
    const reach = rs.howling ? M.howlReach(rs.box, rs.howl) : rs.roared, mx = ox, my = cy - 4;
    if (reach > 0.02) {
      for (let i = 0; i < 4; i++) {
        const rr = reach * pk * (rs.howling ? ((time * 0.8 + i / 4) % 1) : (1 - i * 0.12));
        ctx.strokeStyle = `rgba(255,243,214,${(rs.howling ? 0.7 : 0.35) * (1 - i * 0.18)})`; ctx.lineWidth = rs.box === 'big' ? 5 : 3;
        ctx.beginPath(); ctx.arc(mx, my, Math.max(2, rr), -1.1, 0.5); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,213,106,.9)'; ctx.setLineDash([4, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx + reach * pk, cy - 80); ctx.lineTo(mx + reach * pk, gy + 40); ctx.stroke(); ctx.setLineDash([]);
      vtext(`${reach.toFixed(1)} ${T('公里', 'km')}`, mx + reach * pk, cy - 92, { size: 15, color: '#fff3d6' });
    }
    monkey(mx, my, nv ? 1.1 : 1.4, rs.howling ? 0.6 + 0.4 * Math.sin(time * 18) : 0);
    // 隔壁的猴群
    const nx = ox + M.NEIGHBOR_KM * pk + (rs.heard ? Math.min(1, rs.answerT / 3) * (nv ? 60 : 120) : 0);
    for (let i = 0; i < 3; i++) monkey(nx + i * 26, cy - 2 + (i % 2) * 8, nv ? 0.8 : 1, rs.heard && rs.answerT > 0.5 && rs.answerT < 2 ? 0.8 : 0, -1);
    vtext(T('隔壁的猴群', 'Neighbour troop'), nx + 26, cy - 46, { size: 14, color: '#2a1a06', outline: 'rgba(255,240,220,.7)' });
    if (rs.heard) vtext(T('「聽到了！那邊有人了，我們走吧」', '“We hear you! Someone lives there, let’s go”'), nv ? W0 / 2 : nx + 30, nv ? cy - 120 : cy - 72, { size: nv ? 14 : 15, color: '#fff3d6' });
    // 喉嚨裡的共鳴箱
    const bx = nv ? 470 : 820, by = nv ? 548 : 560;
    ctx.fillStyle = 'rgba(8,14,24,.65)'; rrect(bx - 120, by - 60, 240, 112, 14); ctx.fill();
    vtext(T('喉嚨裡的舌骨', 'Hyoid in the throat'), bx, by - 42, { size: 14, color: '#cfe3f1' });
    const r = rs.box === 'big' ? 30 : 14;
    ctx.fillStyle = '#e8d6b8'; ctx.beginPath(); ctx.ellipse(bx, by + 8, r * 1.2, r, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.ellipse(bx, by + 8, r * 0.85, r * 0.7, 0, 0, 7); ctx.fill();
    if (rs.howling) { ctx.strokeStyle = 'rgba(255,243,214,.7)'; ctx.lineWidth = 2; for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.ellipse(bx, by + 8, r * 1.2 + i * 6 + Math.sin(time * 20) * 2, r + i * 6, 0, 0, 7); ctx.stroke(); } }
    vtext(rs.box === 'big' ? T('大（低沉）', 'big (deep)') : T('小（尖細）', 'small (high)'), bx + 82, by + 8, { size: 13, color: '#fff3d6' });
    if (!nv) { const fs = M.formants(rs.box); vtext(T(`共鳴 ${fs[0]}、${fs[1]} Hz…`, `Resonances ${fs[0]}, ${fs[1]} Hz…`), bx - 66, by + 40, { size: 12, color: '#9fb0c8', align: 'left' }); }
  }

  // 四個樓層
  const FL = () => (NV() ? { x0: 40, x1: 580, y0: 70, y1: 600 } : { x0: 60, x1: 560, y0: 60, y1: 610 });
  const flY = (h) => { const f = FL(); return lerp(f.y1, f.y0, h / M.HMAX); };
  function setProbe(h) {
    rs.probeH = clamp(h, 0.5, M.HMAX - 1);
    const lay = M.layerAt(rs.probeH);
    if (lay === 'floor' && !rs.seenFloor) { rs.seenFloor = true; ding(); renderPanel(); return; }
    if (lay === 'emergent' && !rs.seenTop) { rs.seenTop = true; ding(); renderPanel(); return; }
    updateLab();
  }
  function placeDw(layer) {
    const d = M.DWELLERS[rs.dwI]; if (!d) return;
    if (M.placeOk(d.id, layer)) { rs.placed.push({ id: d.id, layer }); rs.dwWrong = null; rs.lastDw = d.id; rs.dwI++; ding(); }
    else { rs.dwWrong = layer; wrong(); }
    renderPanel();
  }
  function floorQuiz(layer) { if (rs.quizF === 'canopy') return; rs.quizF = layer; if (layer === 'canopy') setTimeout(() => labCard('floors'), 400); else wrong(); renderPanel(); }
  function drawFloors() {
    const nv = NV(), f = FL();
    ctx.fillStyle = '#07130c'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    const bands = { emergent: '#7cc3e8', canopy: '#2f7a46', under: '#1a4a2e', floor: '#0e2416' };
    for (const Lr of M.LAYERS) { ctx.fillStyle = bands[Lr.id]; ctx.fillRect(f.x0, flY(Lr.h1), f.x1 - f.x0, flY(Lr.h0) - flY(Lr.h1)); vtext(L(LAYER_TEXT[Lr.id]), f.x0 + 12, (flY(Lr.h0) + flY(Lr.h1)) / 2, { size: nv ? 15 : 17, align: 'left', color: Lr.id === 'emergent' ? '#0b2a3a' : '#e8f4ea', outline: Lr.id === 'emergent' ? 'rgba(255,255,255,.6)' : 'rgba(8,14,24,.85)' }); }
    // 大樹的剪影
    const tree = (x, h, w, col) => { ctx.fillStyle = '#2c2118'; ctx.fillRect(x - 6, flY(h), 12, flY(0) - flY(h)); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, flY(h), w, 22, 0, 0, 7); ctx.fill(); };
    tree(lerp(f.x0, f.x1, 0.72), 48, 70, '#3d8f4a'); tree(lerp(f.x0, f.x1, 0.35), 34, 60, '#2a6a3a'); tree(lerp(f.x0, f.x1, 0.55), 30, 50, '#2f7340');
    // 已經住進去的居民
    rs.placed.forEach((p, i) => { const Lr = M.LAYERS.find((l) => l.id === p.layer); const h = lerp(Lr.h0, Lr.h1, 0.3 + 0.4 * hash(i + 1)); vtext(DW_TEXT[p.id].ico, lerp(f.x0 + 150, f.x1 - 30, hash(i * 7 + 2)), flY(h), { size: 30, outline: null }); });
    // 測量器
    const px = lerp(f.x0, f.x1, 0.5), py = flY(rs.probeH), pr = M.probe(rs.probeH);
    ctx.strokeStyle = 'rgba(255,243,214,.6)'; ctx.lineWidth = 2; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(px, f.y0); ctx.lineTo(px, f.y1); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffd56a'; ctx.beginPath(); ctx.arc(px, py, 13, 0, 7); ctx.fill(); vtext('📏', px, py, { size: 16, outline: null });
    const bxw = nv ? 210 : 250, bx = nv ? Math.min(px + 24, VIEW.w - bxw - 10) : 600, by = nv ? clamp(py - 70, 10, VIEW.h - 150) : 120;
    ctx.fillStyle = 'rgba(8,14,24,.85)'; rrect(bx, by, bxw, 140, 14); ctx.fill();
    const windTxt = [T('沒有風', 'no wind'), T('微風', 'breezy'), T('強風', 'windy')][pr.wind];
    [[`📏 ${rs.probeH.toFixed(0)} ${T('公尺', 'm')} · ${L(LAYER_TEXT[pr.layer])}`, '#fff3d6'], [`☀️ ${T('陽光', 'Sunlight')} ${pr.light}%`, '#ffe08a'], [`💧 ${T('濕度', 'Humidity')} ${pr.hum}%`, '#9fd0ff'], [`🌬️ ${windTxt} · 🌡️ ${pr.temp}°C`, '#cfe3f1']].forEach(([s, c], i) => vtext(s, bx + 14, by + 24 + i * 31, { size: nv ? 14 : 16, align: 'left', color: c }));
    if (!nv) {
      const d = M.DWELLERS[rs.dwI];
      ctx.fillStyle = 'rgba(8,14,24,.7)'; rrect(600, 300, 340, 200, 16); ctx.fill();
      if (d) { vtext(T('住在哪一層？', 'Which layer?'), 770, 330, { size: 16, color: '#cfe3f1' }); vtext(DW_TEXT[d.id].ico, 770, 400, { size: 64, outline: null }); vtext(L(DW_TEXT[d.id].name), 770, 465, { size: 20, color: '#fff3d6' }); }
      else vtext(T('全部住進去了！', 'Everyone has moved in!'), 770, 400, { size: 20, color: '#9fe3b4' });
    }
  }

  // ---------- 版面 ----------
  function gameTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'top') return cg.demo ? T('看到了嗎？<b>按住長高，「穩」變黃就放開</b>長粗；光洞一開就衝，躲開別人的影子。換你！', 'See? <b>Hold to grow, and let go when “steady” turns yellow</b> to thicken; rush when the gap opens and dodge other trees’ shade. Your turn!') : clearTalk(lv.id);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${fixTalk()}${cg.fresh === 'oops' ? T(' 你拿到一張<b>收集卡</b>：倒下也有用！', ' You got a <b>collector card</b>: falling is useful too!') : ''}`;
    if (cg.demo) return lv.vine ? T('看隊長示範：一直往<b>發亮的圈圈</b>長，抓住一個再找下一個。', 'Watch the Captain: keep heading for the <b>glowing ring</b>, grab it, then find the next.') : T('看隊長示範：先<b>等光洞</b>，然後<b>長一下、停一下</b>，讓樹幹跟著變粗。', 'Watch the Captain: <b>wait for the gap</b>, then <b>grow a bit, pause a bit</b> so the trunk keeps up.');
    const st = M.stability(lv, s);
    if (lv.gap && !s.opened) return lv.storm && s.t < 1.5 ? T('<b>轟隆隆！</b>2005 年 1 月的大風暴來了，雨好大、風好強…', '<b>Rumble!</b> The great storm of January 2005 has arrived: heavy rain, strong wind…') : T('地面<b>好暗</b>，葉子做不出什麼能量。<b>先等</b>，別把能量浪費掉。聽，好像有聲音…', 'The floor is <b>so dark</b> your leaves can hardly make energy. <b>Wait</b> and do not waste it. Listen… is that a sound?');
    if (s.blocked) return T('<b>被棕櫚葉擋住了！</b>按 ◀ 或 ▶（或手指往旁邊移），從旁邊繞過去。', '<b>Palm leaves in the way!</b> Press ◀ or ▶ (or slide your finger) to grow round them.');
    if (M.shadedByRival(s)) return T('<b>號角樹的大葉子蓋住你了！</b>影子裡光好少，能量一直掉。往旁邊長到陽光下，或長得比它高！', '<b>The cecropia’s big leaves are shading you!</b> In the shade there is little light and your energy drains. Grow sideways into the sun, or grow taller than it!');
    if (s.E < 12) return T('<b>能量快沒了！</b>放開，讓葉子曬太陽做能量。', '<b>Energy almost gone!</b> Let go and let your leaves make energy in the sun.');
    if (lv.vine) {
      if (s.free > 2.2) return T('<b>沒抓住東西！</b>藤蔓太軟了，快朝發亮的圈圈長過去！', '<b>Nothing to hold!</b> Lianas are floppy: head for the glowing ring, fast!');
      if (s.h > M.CB0) return T('<b>到樹冠層了！</b>光越來越多。繼續抓著大樹的樹枝，爬到最上面！', '<b>You reached the canopy!</b> More and more light. Keep holding the big tree’s branches and climb to the top!');
      return T('藤蔓<b>不用長粗</b>，所以長得又快又省能量。可是要一直<b>抓住東西</b>：小樹、垂下來的老藤、大樹的樹枝。', 'Lianas <b>skip the thick trunk</b>, so they grow fast and cheaply. But they must keep <b>holding on</b>: saplings, old hanging vines, a big tree’s branches.');
    }
    if (lv.wind && s.h > M.CB0 - 4) {
      if (M.gustAt(lv, s.t) > 0.05) return T('<b>呼～強風！</b>樹冠上面的風最大。板根和粗樹幹幫你撐住！', '<b>Whoosh, a gust!</b> The wind is strongest above the canopy. Buttresses and a thick trunk hold you up!');
      if (M.gustIn(lv, s.t) < 2.2) return T('<b>強風要來了！</b>看右邊「穩」的白線：風來的時候會掉到那裡。放開長粗，點「🦶 長板根」！', '<b>A gust is coming!</b> The white mark on the “steady” meter shows where it drops when the wind hits. Let go to thicken and tap “🦶 Grow buttress”!');
    }
    if (st < 1.3) return T('<b>搖搖晃晃！</b>又高又細的樹幹撐不住自己的重量。<b>放開</b>，讓樹幹長粗！', '<b>Wobbly!</b> A tall thin trunk cannot hold its own weight. <b>Let go</b> so it grows thicker!');
    if (s.thick) return T('<b>樹幹在長粗。</b>越高的樹，樹幹要粗更多才撐得住。「穩」回到綠色就可以再長。', '<b>The trunk is thickening.</b> The taller the tree, the much thicker the trunk must be. When “steady” is green again, grow on.');
    if (lv.rivals && s.rivals.some((r) => r.h > 0.5)) return T('<b>號角樹冒出來了！</b>它是先驅樹，長得超快。比它高，你的影子就會蓋住它！', '<b>Cecropias have sprouted!</b> Pioneers grow super fast. Get taller and your shade will cover them!');
    if (s.growing) return T('很好，<b>往陽光長</b>！光洞的光讓葉子做出好多能量。', 'Good, <b>grow towards the light</b>! Sunshine in the gap gives your leaves lots of energy.');
    return T('<b>按住往上長，放開長粗。</b>光洞會慢慢被旁邊的樹冠補起來，別拖太久！', '<b>Hold to grow, let go to thicken.</b> The gap slowly closes as neighbouring crowns spread, so do not dawdle!');
  }
  function clearTalk(id) {
    return {
      gap: T('<b>搶到陽光了！</b>雨林的地面只有大約 1–2% 的陽光，大樹倒下開出的<b>光洞</b>就是小樹長大的好機會。長一下、停一下，樹幹才撐得住！', '<b>You won the light!</b> Only about 1–2% of the sunlight reaches the rainforest floor, so the <b>gap</b> left by a fallen giant is a young tree’s big chance. Grow, pause, and the trunk can hold you up!'),
      wait: T('<b>等待成功！</b>耐陰的小樹可以在暗處等很多年，光洞一開就衝。號角樹這種<b>先驅樹</b>長得超快，被你的影子蓋住就慢下來了。', '<b>The waiting paid off!</b> Shade-tolerant saplings can wait for years in the dark, then rush when a gap opens. Fast <b>pioneers</b> such as cecropias slow down when your shade covers them.'),
      vine: T('<b>藤蔓爬上來了！</b>藤蔓不用長粗樹幹，靠別的樹往上爬，在光洞裡特別多。可是它們也會跟大樹搶陽光，讓大樹長得慢。', '<b>The liana made it!</b> Lianas skip the thick trunk and climb other trees, and they thrive in gaps. But they also steal light from trees and slow them down.'),
      kapok: T('<b>衝出樹冠了！</b>吉貝木棉是<b>突出層</b>的巨人。上面陽光最多，風也最大，<b>板根</b>像牆壁一樣幫大樹撐住。', '<b>You broke through!</b> The kapok is a giant of the <b>emergent layer</b>. Up there is the most sun and the strongest wind, and <b>buttress roots</b> brace the tree like walls.'),
      storm: T('<b>從風暴裡長出來了！</b>2005 年那場大風暴估計弄死了大約 5 億棵樹，可是倒下的樹也打開好多光洞，新的一代就在那裡搶陽光。', '<b>You grew out of the storm!</b> The 2005 storm is estimated to have killed about half a billion trees, but the fallen trees opened many gaps where a new generation raced for the light.'),
    }[id];
  }
  function fixTalk() {
    const r = cg.result, lv = lvNow();
    if (r === 'fall') return T('改進：右邊的「穩」<b>變黃就放開</b>，等它變綠再按。<b>長一下、停一下</b>。', 'Fix: <b>let go when “steady” turns yellow</b>, and press again when it is green. <b>Grow a bit, pause a bit</b>.');
    if (r === 'wind') return T('改進：看到「🌬️ 強風要來了」就<b>先放開長粗</b>，再<b>連點「🦶 長板根」</b>。右邊的白線是風來時會掉到的地方。', 'Fix: when you see “🌬️ Gust coming”, <b>let go to thicken</b> and <b>tap “🦶 Grow buttress”</b> a few times. The white mark shows where you drop when the wind hits.');
    if (r === 'starve') return lv.gap && lv.fallAt ? T('改進：光洞還沒開的時候<b>不要硬長</b>，在暗處長會很快把能量用光。聽到「嘎…嘎…」再準備！', 'Fix: <b>do not force growth</b> before the gap opens; growing in the dark burns energy fast. Get ready when you hear “creak… creak…”!') : T('改進：<b>躲開影子</b>（號角樹、棕櫚葉），到有光的地方，葉子才做得出能量。', 'Fix: <b>stay out of the shade</b> (cecropias, palm leaves); leaves only make energy where there is light.');
    if (r === 'closed') return T('改進：光洞會慢慢被補起來，<b>別停太久</b>；「穩」一變綠就馬上再長。', 'Fix: the gap closes slowly, so <b>do not pause too long</b>; grow again as soon as “steady” turns green.');
    if (r === 'droop') return T('改進：一直朝<b>發亮的圈圈</b>長，右邊的 🌀 條快沒了就要轉方向。', 'Fix: keep heading for the <b>glowing ring</b>, and change direction before the 🌀 bar runs out.');
    return T('改進：<b>少停一點</b>，「穩」是綠色的時候就一直長。', 'Fix: <b>pause less</b>; keep growing while “steady” is green.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'morpho') {
      if (labDone.morpho && M.MORPHO_TASKS.every((k) => rs.tasks[k])) return T('<b>結構色破解！</b>翅膀的藍不是顏料，是一層一層的小薄片讓藍光互相加強。轉個角度，反射峰往<b>短波</b>跑：藍→紫→紫外線。峰跑到紫外線時，翅膀看起來暗暗的，但<b>不是完全黑</b>，還有一點其他反射和褐色的底。', '<b>Structural colour cracked!</b> The blue is not pigment but stacked thin layers that make blue light add up. Tilt the wing and the reflection peak moves to <b>shorter wavelengths</b>: blue → violet → ultraviolet. When the peak is in the UV the wing looks dark, but <b>not completely black</b>: there is still a little other reflection and the brown base.');
      if (!rs.structure) return T('<b>小薄片壓扁了，藍色不見了！</b>只剩褐色的底。如果是藍色顏料，壓扁也還是藍的。所以藍閃蝶的藍是<b>結構色</b>。按「↩️ 復原」再試。', '<b>The layers are crushed and the blue is gone!</b> Only the brown base is left. Blue pigment would stay blue when crushed, so the Morpho’s blue is <b>structural colour</b>. Press “↩️ Restore” to try more.');
      if (rs.lamp === 'red') return T('<b>紅光下，藍閃蝶暗暗的！</b>翅膀只會把藍光反射回來，可是紅燈裡<b>沒有藍光</b>可以反射。換回白光吧。', '<b>Under red light the Morpho looks dark!</b> The wing only sends back blue light, and a red lamp has <b>no blue</b> to send back. Switch back to white light.');
      const p = M.peakNm(rs.angle);
      if (p < 385) return T(`<b>反射峰跑到 ${Math.round(p)} nm，是紫外線！</b>我們的眼睛看不到，翅膀變暗了（很多昆蟲和鳥看得到紫外線喔）。`, `<b>The peak is at ${Math.round(p)} nm: ultraviolet!</b> Our eyes cannot see it, so the wing looks dark (many insects and birds can see UV, though).`);
      if (p < 430) return T(`<b>變紫了！</b>斜著看，光在薄片間走的路變短，反射峰移到 ${Math.round(p)} nm。再轉多一點試試看！`, `<b>It turned violet!</b> Seen at a slant, the light’s path between layers is shorter, so the peak moves to ${Math.round(p)} nm. Tilt it further!`);
      return T('藍閃蝶的翅膀<b>不換材料</b>，只轉一個角度，顏色會變嗎？<b>在畫面上左右拖</b>（或按 ◀ ▶）轉翅膀，看看反射峰跑去哪裡。四個任務：💙 亮藍、💜 變紫、🌑 紫外線、🔨 壓扁。', 'A Morpho wing keeps the <b>same material</b>: does turning it change the colour? <b>Drag left or right on the screen</b> (or press ◀ ▶) to tilt it and watch where the reflection peak goes. Four tasks: 💙 bright blue, 💜 violet, 🌑 ultraviolet, 🔨 crushed.');
    }
    if (st === 'howler') {
      if (rs.quizH === 0) return T('<b>答對了！</b>吼猴吼叫是在告訴鄰居「這裡是我們家」。互相聽得到，就不用真的打架。牠們的吼聲在某些情況下大約 4.8 公里外都聽得到！', '<b>Right!</b> Howlers roar to tell neighbours “this is our home”. If they can hear each other, they do not need to fight. Under some conditions their roars carry about 4.8 km!');
      if (rs.quizH !== null) return T('再想想：隔壁的猴群聽到吼聲以後做了什麼？', 'Think again: what did the neighbour troop do after hearing the roar?');
      if (rs.heard) return T('<b>傳到了！</b>大大的舌骨共鳴箱讓吼聲又<b>低沉</b>又遠，鄰居聽到就走開了。吼猴為什麼要這樣吼？', '<b>It carried!</b> The big hyoid sound box makes the roar <b>deep</b> and far-reaching, and the neighbours moved away. Why do howlers roar like this?');
      if (rs.smallTried && rs.box === 'small') return T(`吼了 ${rs.roared.toFixed(1)} 公里，<b>傳不到 3 公里外</b>的鄰居。換成<b>大共鳴箱</b>試試！`, `The roar reached ${rs.roared.toFixed(1)} km: <b>not the 3 km</b> to the neighbours. Try the <b>big sound box</b>!`);
      if (rs.howling) return T('<b>吼～～～</b>一直按住，聲音越來越大！', '<b>ROAAAR!</b> Keep holding: it gets louder and louder!');
      if (rs.roared > 0 && rs.roared < M.NEIGHBOR_KM) return T('還不夠遠！<b>按久一點</b>，吼到最大聲。', 'Not far enough! <b>Hold longer</b> to roar at full power.');
      return T('清晨，吼猴要告訴<b>3 公里外</b>的鄰居：「這裡是我們家！」先用<b>小共鳴箱</b>按住「🐒 吼叫」吼到最大聲，看看能傳多遠。', 'At dawn a howler wants to tell neighbours <b>3 km away</b>: “this is our home!” First, with the <b>small sound box</b>, hold “🐒 Roar” until it is at full power and see how far it carries.');
    }
    if (rs.quizF === 'canopy') return T('<b>答對了！</b>樹冠層的陽光多，葉子、花和果實最多，所以大部分動物都住在這裡。科學家說，樹冠層可能藏著地球上很多還沒被發現的昆蟲！', '<b>Right!</b> The canopy gets lots of sun, so it has the most leaves, flowers and fruit, and most animals live there. Scientists say the canopy may hide many of Earth’s still-undiscovered insects!');
    if (rs.quizF) return T('再想想：哪一層的葉子、花、果實最多？', 'Think again: which layer has the most leaves, flowers and fruit?');
    if (rs.dwWrong) { const d = M.DWELLERS[rs.dwI]; return T(`不是這一層喔。${L(DW_TEXT[d.id].name)}住在哪裡呢？再試一次。`, `Not that layer. Where does the ${L(DW_TEXT[d.id].name).toLowerCase()} live? Try again.`); }
    if (rs.dwI >= M.DWELLERS.length && rs.seenFloor && rs.seenTop) return T('大家都住進去了！最後一題：<b>大部分的雨林動物住在哪一層？</b>', 'Everyone has moved in! Last question: <b>which layer do most rainforest animals live in?</b>');
    if (rs.lastDw && rs.placed.length) { const d = DW_TEXT[rs.lastDw]; return `${L(d.why).replace(/（去玩「(.+?)」）/, d.link ? `（<a href="${d.link}">去玩「$1」</a>）` : '（去玩「$1」）').replace(/\(Play “(.+?)”\)/, d.link ? `(<a href="${d.link}">Play “$1”</a>)` : '(Play “$1”)')}`; }
    if (!rs.seenFloor || !rs.seenTop) return T('雨林像一棟四層樓的大樓。<b>上下拖動畫面上的 📏 測量器</b>（或按 ⬆ ⬇），量量看<b>地面層</b>和<b>突出層</b>的陽光、濕度和風；再幫動物找到牠們住的樓層。', 'A rainforest is like a four-storey building. <b>Drag the 📏 probe up and down</b> on the screen (or press ⬆ ⬇) to measure light, humidity and wind on the <b>forest floor</b> and in the <b>emergent layer</b>; then help the animals find their floor.');
    return T('幫動物找到牠們住的<b>樓層</b>：點下面的樓層按鈕。', 'Help each animal find its <b>layer</b>: tap a layer button below.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('雨林收集卡', 'Rainforest cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'game' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function starRule(lv) {
    return { gap: T('「穩」沒掉到紅色（1.2 以上）', 'never dipped into red (above 1.2)'), wait: T('被號角樹蓋住不到 2 秒', 'shaded by a cecropia under 2 s'), vine: T('能量剩 25 以上', 'at least 25 energy left'), kapok: T('強風裡也沒掉到紅色', 'never red, even in the wind'), storm: T('被號角樹蓋住不到 3 秒', 'shaded by cecropias under 3 s') }[M.level(lv).id];
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'game') {
      const top = unlockedLevel(), st = cg.stage, auto = cg.demo || cg.auto, Lv = lvNow();
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🌱 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="meters">
            <div class="meter"><span>☀️ ${T('能量', 'Energy')}</span><b id="m-e">0</b></div>
            <div class="meter"><span>📏 ${T('高度', 'Height')}</span><b id="m-h">0</b></div>
            <div class="meter"><span>${Lv.vine ? `🌀 ${T('抓住了嗎', 'Holding on?')}` : `🪵 ${T('樹幹（穩不穩）', 'Trunk (steady?)')}`}</span><b id="m-s">-</b></div>
            <div class="meter"><span>🎯 ${T('目標', 'Goal')}</span><b id="m-goal" class="goal">-</b></div>
          </div>
          <div class="pad">
            <button class="pm hold" id="left" type="button" ${auto ? 'disabled' : ''} aria-label="${T('按住往左長', 'Hold to grow left')}"><span class="big">◀</span>${T('左', 'Left')}</button>
            <button class="cta hold climb" id="grow" type="button" ${auto ? 'disabled' : ''}>⬆️ ${T('按住長高', 'Hold: grow')}</button>
            <button class="pm hold" id="right" type="button" ${auto ? 'disabled' : ''} aria-label="${T('按住往右長', 'Hold to grow right')}"><span class="big">▶</span>${T('右', 'Right')}</button>
          </div>
          ${Lv.wind ? `<button class="cta butt" id="butt" type="button" ${auto ? 'disabled' : ''}>🦶 ${T('長板根', 'Grow buttress')} <span id="m-b">0%</span></button>` : ''}
          <p class="keys">${T('也可以按住畫面（手指往左右移＝往那邊長）。鍵盤：↑ 長高、← → 方向', 'You can also hold the screen (slide left/right to steer). Keyboard: ↑ grow, ← → steer')}${Lv.wind ? T('、B 板根', ', B buttress') : ''}</p>` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('搶到陽光了！', 'You won the light!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 過關　★ ${Lv.par} 秒內（你花 ${cg.s.t.toFixed(1)} 秒）　★ ${starRule(cg.lv)}`, `★ Clear　★ Within ${Lv.par} s (you took ${cg.s.t.toFixed(1)} s)　★ ${starRule(cg.lv)}`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：樹冠研究站 →', 'Next: the canopy lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      bindHold($('#grow'), (on) => { cg.grow = on; });
      bindHold($('#left'), (on) => { cg.lL = on; });
      bindHold($('#right'), (on) => { cg.lR = on; });
      $('#butt')?.addEventListener('pointerdown', (e) => { e.preventDefault(); ac(); doButt(); });
      $('#butt')?.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); doButt(); } });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; updatePlay();
    } else {
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'morpho') {
        body = `<div class="tools3"><button class="ghost" id="tl" type="button" aria-label="${T('往左轉 5 度', 'Tilt 5 degrees left')}">◀ 5°</button><button class="ghost" id="t0" type="button">↺ ${T('轉回 0°', 'Back to 0°')}</button><button class="ghost" id="tr" type="button" aria-label="${T('往右轉 5 度', 'Tilt 5 degrees right')}">5° ▶</button></div>
          <div class="tools2"><button class="ghost" id="lw" type="button" aria-pressed="${rs.lamp === 'white'}">☀️ ${T('白光', 'White light')}</button><button class="ghost" id="lr" type="button" aria-pressed="${rs.lamp === 'red'}">🔴 ${T('紅光', 'Red light')}</button></div>
          <button class="cta small" id="crush" type="button">${rs.structure ? `🔨 ${T('壓扁小薄片', 'Crush the layers')}` : `↩️ ${T('復原', 'Restore')}`}</button>
          <p class="small">${M.MORPHO_TASKS.map((k) => `${TASK_TEXT[k][0]} ${T(TASK_TEXT[k][1], TASK_TEXT[k][2])}${rs.tasks[k] ? ' ✓' : ''}`).join('　')}</p>`;
      } else if (st === 'howler') {
        body = `<div class="tools2"><button class="ghost" id="bs" type="button" aria-pressed="${rs.box === 'small'}">🔹 ${T('小共鳴箱', 'Small sound box')}</button><button class="ghost" id="bb" type="button" aria-pressed="${rs.box === 'big'}">🔷 ${T('大共鳴箱', 'Big sound box')}</button></div>
          <button class="cta hold climb" id="howl" type="button">🐒 ${T('按住吼叫', 'Hold to roar')}</button>
          ${rs.heard ? `<fieldset class="quiz"><legend><i>?</i>${T('吼猴為什麼要這樣大聲吼？', 'Why do howlers roar so loudly?')}</legend>
            ${[[0, T('🏡 告訴鄰居「這裡是我們家」，不用真的打架', '🏡 To tell neighbours “this is our home” without a real fight')], [1, T('🍌 叫朋友來吃香蕉', '🍌 To call friends over for bananas')], [2, T('😴 太無聊了，唱歌給自己聽', '😴 They are bored and sing to themselves')]].map(([i, tx]) => `<button type="button" data-hq="${i}" class="${rs.quizH === i ? (i === 0 ? 'right' : 'wrong') : ''}" ${rs.quizH === 0 ? 'disabled' : ''}>${tx}</button>`).join('')}</fieldset>` : ''}`;
      } else {
        const d = M.DWELLERS[rs.dwI], ready = rs.dwI >= M.DWELLERS.length && rs.seenFloor && rs.seenTop;
        body = `<div class="tools2"><button class="ghost" id="pu" type="button">⬆️ ${T('測量器往上', 'Probe up')}</button><button class="ghost" id="pd" type="button">⬇️ ${T('測量器往下', 'Probe down')}</button></div>
          ${d ? `<div class="case"><span class="big">${DW_TEXT[d.id].ico}</span><div><small>${T(`住在哪一層？（${rs.dwI + 1}/${M.DWELLERS.length}）`, `Which layer? (${rs.dwI + 1}/${M.DWELLERS.length})`)}</small><b>${L(DW_TEXT[d.id].name)}</b></div></div>
            <div class="scenes four" role="group" aria-label="${T('樓層', 'Layers')}">${['emergent', 'canopy', 'under', 'floor'].map((l) => `<button type="button" data-fl="${l}" class="${rs.dwWrong === l ? 'bad' : ''}"><span>${L(LAYER_TEXT[l])}</span></button>`).join('')}</div>` : ''}
          ${ready ? `<fieldset class="quiz"><legend><i>?</i>${T('大部分的雨林動物住在哪一層？', 'Which layer do most rainforest animals live in?')}</legend>
            <div class="two">${['emergent', 'canopy', 'under', 'floor'].map((l) => `<button type="button" data-fq="${l}" class="${rs.quizF === l ? (l === 'canopy' ? 'right' : 'wrong') : ''}" ${rs.quizF === 'canopy' ? 'disabled' : ''}>${L(LAYER_TEXT[l])}</button>`).join('')}</div></fieldset>` : ''}`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('morpho') ? 'done' : ''}">${T('轉動藍閃蝶的翅膀：亮藍、變紫、紫外線、壓扁', 'Tilt the Morpho wing: blue, violet, ultraviolet, crushed')}</li>
          <li class="${done('howler') ? 'done' : ''}">${T('讓吼猴的吼聲傳到 3 公里外的鄰居', 'Make the howler’s roar reach neighbours 3 km away')}</li>
          <li class="${done('floors') ? 'done' : ''}">${T('量四個樓層、幫七種動植物找到樓層', 'Measure the layers and place seven residents')}</li>
        </ul>
        ${STATIONS.every(done) ? `<p class="fact">🎧 ${T(`三站都完成了！你是<b>樹冠博士</b>。<a href="${C.podcast.url}">聽 EP.238</a>，跟科學隊長一起爬上樹梢。`, `All three stations done! You are a <b>canopy doctor</b>. <a href="${C.podcast.url}">Listen to EP.238</a> and climb the treetops with the Science Captain.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      $('#tl')?.addEventListener('click', () => { pop(600, 0.05); setAngle(rs.angle - 5); });
      $('#tr')?.addEventListener('click', () => { pop(600, 0.05); setAngle(rs.angle + 5); });
      $('#t0')?.addEventListener('click', () => { pop(600, 0.05); setAngle(0); });
      $('#lw')?.addEventListener('click', () => toggleLamp('white'));
      $('#lr')?.addEventListener('click', () => toggleLamp('red'));
      $('#crush')?.addEventListener('click', toggleStructure);
      $('#bs')?.addEventListener('click', () => setBox('small'));
      $('#bb')?.addEventListener('click', () => setBox('big'));
      bindHold($('#howl'), (on) => { if (on) startHowl(); else stopHowl(); });
      panel.querySelectorAll('[data-hq]').forEach((b) => { b.onclick = () => howlQuiz(+b.dataset.hq); });
      $('#pu')?.addEventListener('click', () => { pop(700, 0.05); setProbe(rs.probeH + 6); });
      $('#pd')?.addEventListener('click', () => { pop(500, 0.05); setProbe(rs.probeH - 6); });
      panel.querySelectorAll('[data-fl]').forEach((b) => { b.onclick = () => placeDw(b.dataset.fl); });
      panel.querySelectorAll('[data-fq]').forEach((b) => { b.onclick = () => floorQuiz(b.dataset.fq); });
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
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
    const s = cg.s, Lv = lvNow();
    const set = (id, v, cls) => { const el = $(id); if (!el) return; if (el.textContent !== v) el.textContent = v; if (cls !== undefined && el.className !== cls) el.className = cls; };
    set('#m-e', `${Math.round(s.E)}`, s.E < 12 ? 'hot' : s.E >= 40 ? 'ok' : '');
    set('#m-h', `${s.h.toFixed(1)} m · ${L(LAYER_TEXT[M.layerAt(s.h)])}`);
    if (Lv.vine) set('#m-s', s.sup ? T('✓ 抓住了', '✓ Holding') : `${s.free.toFixed(1)} / ${M.FREE_MAX} m`, s.sup ? 'ok' : s.free > 2.6 ? 'hot' : 'warn');
    else { const st = M.stability(Lv, s); set('#m-s', `${s.d.toFixed(0)} cm · ${st < 1.1 ? T('危險', 'danger') : st < 1.3 ? T('搖晃', 'wobbly') : T('很穩', 'steady')}`, st < 1.1 ? 'hot' : st < 1.3 ? 'warn' : 'ok'); }
    set('#m-goal', `${Lv.goal} m · ${L(LAYER_TEXT[M.layerAt(Lv.goal)])}`, 'goal');
    const bb = $('#butt'); if (bb) { const can = M.canButtress(s, cg.lv) && !(cg.demo || cg.auto); if (bb.disabled === can) bb.disabled = !can; bb.classList.toggle('alert', can && M.gustIn(Lv, s.t) < 2.2 && s.B < 1); set('#m-b', `${Math.round(s.B * 100)}%`); }
    $('#grow')?.classList.toggle('warn', !Lv.vine && M.stability(Lv, s) < 1.3);
    const talk = gameTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[Lv.id].name)}：高度 ${s.h.toFixed(0)} 公尺，能量 ${Math.round(s.E)}，光 ${Math.round(s.lit * 100)}%。`, `${L(LEVEL_TEXT[Lv.id].name)}: height ${s.h.toFixed(0)} m, energy ${Math.round(s.E)}, light ${Math.round(s.lit * 100)}%.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`樹冠研究站：${L(ST_TEXT[rs.st].name)}`, `Canopy lab: ${L(ST_TEXT[rs.st].name)}`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetGame();
    stopHowl();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('雲端上的空中城市', 'A city in the clouds')}</p>
          <h1>${T('雨林<em>搶陽光</em>大作戰', 'The rainforest <em>race for light</em>')}</h1>
          <p class="sub">${T('雨林的地面好暗，陽光都被樹冠搶走了！當一棵小樹苗，等大樹倒下開出光洞，往上長、長粗、躲開影子，從地面層一路長到突出層。再看看藍閃蝶的翅膀為什麼一轉就變色。', 'The rainforest floor is dark because the canopy takes the sunshine! Be a seedling: wait for a giant to fall and open a gap, then grow up, thicken, dodge the shade, and climb from the forest floor to the emergent layer. Then find out why a Morpho wing changes colour when you tilt it.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="game" aria-selected="${tab === 'game'}"><span class="n">1</span><span class="t">🌱 ${T('搶陽光', 'Race for light')}<small>${T('光洞、等待、藤蔓、板根、大風暴', 'Gaps, waiting, lianas, buttresses, storm')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('樹冠研究站', 'Canopy lab')}<small>${T('藍閃蝶、吼猴、四個樓層', 'Morpho, howler, four layers')}</small></span></button>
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
          <h2>${T('雨林的三個祕密', 'Three rainforest secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🕳️</div><h3>${T('光洞是大機會', 'Gaps are big chances')}</h3><p>${T('雨林的地面只有大約 <b>1–2% 的陽光</b>。大樹倒下開出<b>光洞</b>，小樹就搶著長上去；長太快樹幹太細會倒，長太慢光洞會被旁邊的樹冠補起來。越高的樹，樹幹要<b>粗更多</b>才撐得住。', 'Only about <b>1–2% of the sunlight</b> reaches the rainforest floor. When a giant falls and opens a <b>gap</b>, young trees race upwards; grow too fast and a thin trunk topples, too slowly and the neighbours close the gap. The taller the tree, the <b>much thicker</b> its trunk must be.')}</p></article>
            <article><div class="ico">🌿</div><h3>${T('藤蔓和板根', 'Lianas and buttresses')}</h3><p>${T('<b>藤蔓</b>不長粗樹幹，靠別的樹往上爬，長得又快又省。<b>吉貝木棉</b>長到樹冠上面的突出層，那裡風最大，樹幹底部的<b>板根</b>像牆壁一樣幫忙撐住。', '<b>Lianas</b> skip the thick trunk and climb other trees, growing fast and cheaply. The <b>kapok</b> rises into the windy emergent layer above the canopy, where wall-like <b>buttress roots</b> help brace it.')}</p></article>
            <article><div class="ico">🦋</div><h3>${T('不是顏料的藍', 'A blue that is not paint')}</h3><p>${T('<b>藍閃蝶</b>的藍是<b>結構色</b>：鱗片上一層一層的小薄片讓藍光互相加強，轉個角度顏色就變。樹冠上的<b>吼猴</b>喉嚨裡有大大的舌骨共鳴箱，吼聲傳好幾公里遠。', 'The <b>Morpho</b>’s blue is <b>structural colour</b>: stacked thin layers on its scales make blue light add up, so the colour shifts as it turns. Up in the canopy, <b>howler monkeys</b> have a big hyoid sound box that sends their roars kilometres away.')}</p></article>
          </div>
          <p class="more">${T('雨林的大樹、藤蔓都不要自己去爬；看到藍閃蝶不要抓，牠翅膀上的鱗片一碰就掉。', 'Never climb rainforest trees or lianas on your own, and do not catch Morpho butterflies: the scales on their wings rub off at a touch.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集（訂閱者專屬）：跟著科學隊長爬上亞馬遜的樹梢，看看四層樓的雨林、搶陽光的植物、吼猴和藍閃蝶。', 'This experiment game goes with this subscriber episode of Science Good Listen: climb into the Amazon treetops with the Science Captain to see the four-storey forest, plants racing for light, howler monkeys and blue morphos.')}</p>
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
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); else stopHowl(); };
    const worldX = (e) => { const r = canvas.getBoundingClientRect(); return 20 + (e.clientX - r.left - cw / 2) / W.k; };
    const labPt = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - vx) / vs, (e.clientY - r.top - vy) / vs]; };
    let drag = null;
    canvas.onpointerdown = (e) => {
      ac();
      if (tab === 'game') {
        if (cg.stage === 'ready') { startGame(); return; }
        if (cg.stage === 'play' && !cg.demo && !cg.auto) { cg.cvGrow = true; cg.cvX = worldX(e); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
        return;
      }
      try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      const [px, py] = labPt(e);
      if (rs.st === 'morpho') drag = { x: px, a: rs.angle };
      else if (rs.st === 'floors') { drag = { floors: true }; const f = FL(); setProbe(lerp(0, M.HMAX, (f.y1 - py) / (f.y1 - f.y0))); }
      else if (rs.st === 'howler') { drag = { howl: true }; startHowl(); updateLab(); }
    };
    canvas.onpointermove = (e) => {
      if (tab === 'game') { if (cg.cvGrow && cg.stage === 'play') cg.cvX = worldX(e); return; }
      if (!drag) return;
      const [px, py] = labPt(e);
      if (drag.a !== undefined) setAngle(drag.a + (px - drag.x) * (NV() ? 0.35 : 0.22));
      else if (drag.floors) { const f = FL(); setProbe(lerp(0, M.HMAX, (f.y1 - py) / (f.y1 - f.y0))); }
    };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => { cg.cvGrow = false; cg.cvX = null; if (drag?.howl) stopHowl(); drag = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：↑／W／空白 長高，←→／A D 方向，B 板根
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations, .scenes, .tools2, .tools3, #crush, #howl')) return;
    if (tab !== 'game') {
      if (rs.st === 'morpho' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { setAngle(rs.angle + (e.key === 'ArrowLeft' ? -5 : 5)); e.preventDefault(); }
      if (rs.st === 'floors' && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { setProbe(rs.probeH + (e.key === 'ArrowUp' ? 4 : -4)); e.preventDefault(); }
      return;
    }
    if (cg.stage === 'play' && !cg.demo && !cg.auto) {
      if (['ArrowUp', 'w', 'W'].includes(e.key) || (e.key === ' ' && onBody)) { cg.kGrow = true; e.preventDefault(); }
      else if (['ArrowLeft', 'a', 'A'].includes(e.key)) { cg.kL = true; e.preventDefault(); }
      else if (['ArrowRight', 'd', 'D'].includes(e.key)) { cg.kR = true; e.preventDefault(); }
      else if (['b', 'B'].includes(e.key) && !e.repeat) { doButt(); e.preventDefault(); }
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (['ArrowUp', 'w', 'W', ' '].includes(e.key)) cg.kGrow = false;
    if (['ArrowLeft', 'a', 'A'].includes(e.key)) cg.kL = false;
    if (['ArrowRight', 'd', 'D'].includes(e.key)) cg.kR = false;
  });
  window.addEventListener('blur', () => { cg.kGrow = cg.kL = cg.kR = cg.grow = cg.lL = cg.lR = cg.cvGrow = false; cg.cvX = null; stopHowl(); });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'game') { layout(); stepGame(dt); drawGame(); }
    else {
      stepParts(dt); fitView();
      if (rs.howling) { rs.howl = Math.min(M.HOWL_FULL, rs.howl + dt); if (Math.random() < dt * 8) puff(cw * 0.15, ch * 0.4, rnd(30, 90), rnd(-60, 0), 'note', 16, 1, '♪'); }
      if (rs.answerT > 0) rs.answerT += dt;
      screen(); ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch); view();
      if (rs.st === 'morpho') drawMorpho(); else if (rs.st === 'howler') drawHowler(); else drawFloors();
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__wingcol = { cg, rs, M, startGame, retry, demo, selectLevel, setTab, setStation, setAngle, toggleLamp, toggleStructure, setBox, startHowl, stopHowl, setProbe, placeDw, play(i) { if (tab !== 'game') setTab('game'); if (cg.stage === 'play') resetGame(); if (i !== undefined && M.LEVELS[i]) cg.lv = i; resetGame(); startGame('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
