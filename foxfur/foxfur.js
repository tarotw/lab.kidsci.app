'use strict';
// 撐過北極的冬天——北極狐把毛蓬起來、縮成一團、別把毛弄濕、挖出藏起來的蛋；再當冬眠動物降低體溫省電、留力氣醒來（撐過冬天），
// 然後戴上哺乳動物的感官裝備：海豹鬍鬚、夜裡發光的眼睛、紫外光下發光的毛、三種牙齒（感官裝備）。規則和數字來自 foxfur-model.js。
(() => {
  const C = window.CONFIG, M = window.FoxfurModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'winter';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const fmt = (v, d = 1) => { const r = (Math.round(v * 10 ** d) / 10 ** d).toFixed(d); return r === '-0.0' || r === '-0' ? r.slice(1) : r; };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    blizzard: { ico: '🌨️', name: ['暴風雪來了', 'Here comes the blizzard'], short: ['暴風雪', 'Blizzard'] },
    wet: { ico: '💦', name: ['別把毛弄濕', 'Keep your fur dry'], short: ['濕毛', 'Wet fur'] },
    dormouse: { ico: '🐭', name: ['榛睡鼠冬眠', 'Dormouse hibernation'], short: ['冬眠', 'Hibernate'] },
    squirrel: { ico: '🐿️', name: ['大挑戰：零下的地松鼠', 'Big challenge: the below-zero squirrel'], short: ['零下', 'Below 0'] },
  };
  const READY = {
    blizzard: ['你是一隻<b>北極狐</b>，要跑回雪窩。<b>暴風雪</b>一來，就<b>按住「🧶 縮成一團」</b>：毛蓬起來，毛裡的<b>空氣</b>把熱留住。肚子餓了就在<b>🥚 藏蛋的地方</b>按「挖」。', 'You are an <b>Arctic fox</b> running home to your snow den. When a <b>blizzard</b> comes, <b>hold “🧶 Curl up”</b>: your fur fluffs up and the <b>air</b> in it keeps the heat in. When you get hungry, press “Dig” at a <b>🥚 hidden egg</b>.'],
    wet: ['海邊有好多<b>融雪水坑</b>！毛一濕，水把毛裡的空氣擠掉，熱就跑得好快。看到水坑，在<b>綠色弧線</b>出現時按「🦘 跳」。', 'There are lots of <b>slushy puddles</b> by the sea! Wet fur loses its trapped air, so heat escapes fast. When you see a puddle, press “🦘 Jump” when the <b>green arc</b> appears.'],
    dormouse: ['換你當<b>榛睡鼠</b>！秋天先在<b>金圈</b>點「🌰 吃」把自己吃胖；冬天來了就<b>按住「💤 冬眠」</b>，讓體溫降下來省電。每隔一陣子你會<b>自己醒來</b>，暖起來很花力氣，還要<b>留力氣春天醒來</b>！', 'Now you are a <b>hazel dormouse</b>! In autumn, tap “🌰 Eat” at the <b>gold ring</b> to fatten up. When winter comes, <b>hold “💤 Hibernate”</b> to let your body cool and save energy. Every so often you will <b>wake up by yourself</b>, warming up costs a lot, and you must <b>save enough to wake up in spring</b>!'],
    squirrel: ['大挑戰！<b>北極地松鼠</b>的洞在凍土裡，冬天會冷到<b>零下 14 °C</b>。按住讓體溫降到 <b>0 °C 以下</b>最省電，可是低於 <b>−3 °C</b> 太久就會<b>結冰</b>！快碰到紅線就<b>放開</b>，讓身體發一點熱。', 'Big challenge! The <b>Arctic ground squirrel</b>\'s burrow is in frozen ground that gets down to <b>−14 °C</b>. Holding to cool <b>below 0 °C</b> saves the most energy, but stay below <b>−3 °C</b> too long and you <b>freeze</b>! When you get close to the red line, <b>let go</b> so your body makes a little heat.'],
  };
  const FAIL = {
    cold: ['<b>好冷，失溫了！</b>暴風雪把熱吹走，身體做出來的熱跟不上，體溫掉到 35 °C 以下。', '<b>Too cold: hypothermia!</b> The blizzard blew the heat away faster than your body could make it, and you fell below 35 °C.'],
    hungry: ['<b>能量用光了！</b>毛不會自己發熱，熱是身體燒能量做出來的。沒有能量，再厚的毛也撐不住。', '<b>Out of energy!</b> Fur does not make heat; the heat comes from your body burning energy. With no energy, even thick fur cannot keep you going.'],
    empty: ['<b>脂肪用光了……</b>醒著或醒來太多次都好花力氣，冬天還沒結束就沒力氣了。', '<b>The fat ran out…</b> Staying awake or waking up too often costs lots of energy, and it ran out before winter was over.'],
    nowake: ['<b>春天到了，卻沒力氣暖起來醒來！</b>從冬眠的低溫暖到 37 °C 也要用掉脂肪。', '<b>Spring came, but there was no energy left to warm up and wake!</b> Warming from hibernation up to 37 °C also uses fat.'],
    frozen: ['<b>結冰了！</b>體溫在 −3 °C 以下待太久，身體裡開始結冰。', '<b>Frozen!</b> Your body stayed below −3 °C too long and ice started to form.'],
  };
  const FIX = {
    cold: ['改進：看到<b>🌨️ 暴風雪來了</b>，就<b>按住「🧶 縮成一團」</b>，等風停了再跑。', 'Fix: when you see <b>🌨️ blizzard coming</b>, <b>hold “🧶 Curl up”</b> and run again when the wind stops.'],
    hungry: ['改進：聞到味道（<b>🥚</b>）就在藏蛋的地方按「挖」，也不要掉進水坑。', 'Fix: when you smell a <b>🥚</b>, press “Dig” right on top of it, and stay out of the puddles.'],
    empty: ['改進：冬天一來就<b>一直按住「💤」</b>，體溫越低，睡越久、醒越少。秋天也要<b>多吃一點</b>。', 'Fix: as soon as winter starts, <b>keep holding “💤”</b>. The colder you are, the longer you sleep and the less often you wake. And <b>eat more</b> in autumn.'],
    nowake: ['改進：秋天<b>多吃一點</b>，脂肪條上的<b>🌸 線</b>是春天醒來要用的，別用到它。', 'Fix: <b>eat more</b> in autumn. The <b>🌸 line</b> on the fat bar is what you need to wake in spring, so do not dip into it.'],
    frozen: ['改進：體溫快碰到<b>紅線（−3 °C）</b>就<b>放開按鈕</b>，讓身體發一點熱，再按住。', 'Fix: when your body temperature nears the <b>red line (−3 °C)</b>, <b>let go</b> so your body makes a little heat, then hold again.'],
  };
  const CLEAR = {
    blizzard: ['<b>回到雪窩了！</b>毛蓬起來、縮成一團，毛裡留住一層空氣，熱就散得慢。北極狐的冬毛是哺乳動物裡最保暖的之一。', '<b>Home in the den!</b> Fluffing up and curling into a ball holds a layer of air in the fur, so heat escapes slowly. The Arctic fox has some of the warmest winter fur of any mammal.'],
    wet: ['<b>毛乾乾的回家了！</b>毛保暖靠的是裡面的空氣；濕掉的毛被水擠掉空氣，就像穿著濕外套。', '<b>Home with dry fur!</b> Fur keeps you warm because of the air inside it; wet fur has the air squeezed out, like wearing a soggy coat.'],
    dormouse: ['<b>春天醒來了！</b>冬眠的時候體溫降下來，身體用的能量少很多；可是醒來暖身好花力氣，所以要睡得深、醒得少，還要留力氣春天醒來。', '<b>You woke up in spring!</b> In hibernation the body cools and uses far less energy. But warming up costs a lot, so sleep deep, wake less often and save enough to wake up in spring.'],
    squirrel: ['<b>你撐過北極的冬天了！</b>1989 年，科學家在阿拉斯加量到冬眠的北極地松鼠體溫只有 <b>−2.9 °C</b>，比水結冰還冷，卻沒有結冰。科學家也在研究，太空人以後能不能用冬眠去火星。', '<b>You survived the Arctic winter!</b> In 1989 scientists in Alaska measured hibernating Arctic ground squirrels at just <b>−2.9 °C</b>, colder than water freezes, yet they did not freeze. Scientists are even studying whether astronauts could one day hibernate on the way to Mars.'],
  };
  const REC = {
    fox: { ico: '🦊', name: ['北極狐的冬毛', 'Arctic fox winter fur'], date: ['1991 研究整理', '1991 review'], how: ['過第 1 關', 'Clear level 1'],
      text: ['北極狐的冬毛是哺乳動物裡最保暖的之一：研究整理說，氣溫在零下 40 °C 左右以上，牠都還不用多燒能量來發熱。毛不會發熱，是把溫暖的空氣留在身體旁邊。', 'The Arctic fox has some of the warmest winter fur of any mammal: a review says that down to about −40 °C it does not even need to burn extra energy to keep warm. Fur makes no heat; it keeps warm air next to the body.'] },
    polar: { ico: '🐻‍❄️', name: ['北極熊的毛不是光纖', 'Polar bear hair is not a fibre optic'], date: ['1998 實驗', '1998 test'], how: ['過第 2 關', 'Clear level 2'],
      text: ['有人說北極熊透明、空心的毛像光纖，會把陽光送到黑色的皮膚。1998 年科學家量了：光在毛裡走不遠就被吸收了，這是迷思。北極熊保暖靠的是厚厚的毛和脂肪。', 'Some people said a polar bear\'s clear, hollow hairs work like fibre optics, carrying sunlight to its black skin. In 1998 a scientist measured it: light is absorbed very quickly in the hair, so it is a myth. Polar bears keep warm with thick fur and fat.'] },
    dormouse: { ico: '🐭', name: ['榛睡鼠冬眠', 'Hazel dormouse hibernation'], date: ['英國', 'UK'], how: ['過第 3 關', 'Clear level 3'],
      text: ['榛睡鼠冬眠時體溫跟著周圍一起降低，心跳和呼吸慢到平常的一成左右，一個冬天可能瘦掉三成。天氣忽冷忽熱的冬天，牠醒來的次數會變多。', 'A hibernating hazel dormouse lets its body cool along with its surroundings; its heartbeat and breathing slow to about a tenth of normal, and it can lose about a third of its weight over winter. In winters that swing between warm and cold, it wakes up more often.'] },
    squirrel: { ico: '🐿️', name: ['−2.9 °C 也不結冰', 'Unfrozen at −2.9 °C'], date: ['1989 阿拉斯加', '1989 Alaska'], how: ['過第 4 關', 'Clear level 4'],
      text: ['科學家把小小的溫度計放進野外冬眠的北極地松鼠身體裡，量到 −2.9 °C，比水結冰的溫度還低，牠的血裡也沒有抗凍物質，卻沒有結冰（叫做「過冷」），還能自己醒過來。', 'Scientists put tiny temperature sensors inside wild hibernating Arctic ground squirrels and measured −2.9 °C, colder than the freezing point of water. There was no antifreeze in their blood, yet they did not freeze (this is called supercooling), and they still woke up on their own.'] },
    fur: { ico: '🧣', name: ['毛不會發熱', 'Fur makes no heat'], date: ['失敗卡', 'Fail card'], how: ['失敗一次也能拿到', 'Get it by failing once'],
      text: ['毛皮像棉被：自己不會發熱，只是讓熱散得慢。所以身體要吃東西、燒能量才有熱；濕掉的毛裡空氣被水擠掉，就更留不住熱了。', 'Fur is like a duvet: it makes no heat of its own, it only slows heat loss. So the body has to eat and burn energy to make heat, and wet fur, with its air squeezed out by water, holds even less.'] },
    seal: { ico: '🦭', name: ['海豹追潛艇', 'Seal chases a submarine'], date: ['2001 實驗', '2001 test'], how: ['用鬍鬚追到 3 條魚', 'Track 3 fish with whiskers'],
      text: ['科學家遮住港海豹的眼睛、蓋住耳朵，讓一艘小潛艇在水裡游過去；海豹靠鬍鬚感覺水流，跟著足跡追到了潛艇。後來的實驗發現，足跡過了 35 秒，海豹還感覺得出魚往哪邊游。', 'Scientists blindfolded harbour seals, covered their ears and sent a mini-submarine through the water. The seals felt the water movement with their whiskers and followed the trail to the sub. A later test found a seal could still tell which way a fin had moved 35 seconds after it passed.'] },
    glow: { ico: '🦆', name: ['會發光的鴨嘴獸', 'The glowing platypus'], date: ['2020 博物館', '2020 museum'], how: ['用紫外光燈找到 3 個', 'Find 3 with the UV lamp'],
      text: ['科學家用紫外光照博物館的鴨嘴獸標本，棕色的毛發出藍綠色的光。2023 年他們照了 125 種哺乳動物，發現很多都會發螢光。可是牠們為什麼會發光、有沒有用，科學家還不知道。', 'Scientists shone UV light on museum platypus specimens, and the brown fur glowed blue-green. In 2023 a team checked 125 mammal species and found many of them fluoresce. But why they glow, and whether it is useful, is still unknown.'] },
    beaver: { ico: '🦫', name: ['河狸一直長的門牙', 'The beaver\'s ever-growing teeth'], date: ['2024 研究', '2024 study'], how: ['幫 6 種食物配好牙齒', 'Match teeth for 6 foods'],
      text: ['河狸和老鼠的門牙一輩子都在長，要一直啃才不會太長。門牙前面有一層含鐵、很硬的琺瑯，後面比較軟，越啃越利。2024 年的研究發現，門牙的橘色不是鐵造成的。', 'Beavers and mice have front teeth that grow all their lives, so they must keep gnawing. The front has hard, iron-rich enamel and the back is softer, so gnawing keeps them sharp. A 2024 study found that the orange colour is not caused by the iron.'] },
  };
  const FOOD_TEXT = {
    meat: { ico: '🍖', name: ['一塊肉', 'A piece of meat'] },
    grass: { ico: '🌾', name: ['一把草', 'A bunch of grass'] },
    wood: { ico: '🪵', name: ['一根樹枝', 'A branch'] },
    leaves: { ico: '🍃', name: ['一堆樹葉', 'A pile of leaves'] },
    nut: { ico: '🌰', name: ['一顆硬硬的堅果', 'A hard nut'] },
    mouse: { ico: '🐁', name: ['一隻老鼠', 'A mouse'] },
  };
  const TOOTH_TEXT = {
    cut: { ico: '✂️', name: ['剪刀牙', 'Scissor teeth'], who: ['北極狐、貓', 'foxes, cats'], how: ['上下兩排像剪刀一樣交錯，把肉剪開', 'top and bottom slide past each other like scissors and slice meat'] },
    grind: { ico: '🪨', name: ['磨盤牙', 'Grinding teeth'], who: ['牛、鹿', 'cows, deer'], how: ['又寬又平，左右磨，把草磨碎', 'wide and flat, moving side to side to grind grass to mush'] },
    gnaw: { ico: '🦫', name: ['一直長的門牙', 'Ever-growing front teeth'], who: ['河狸、松鼠、老鼠', 'beavers, squirrels, mice'], how: ['一輩子都在長，越啃越利', 'grow all their lives and get sharper as they gnaw'] },
  };
  const WRONG_TOOTH = {
    meat: ['磨盤牙磨肉，越磨越黏，咬不斷！', 'Grinding meat just makes it chewy. It will not tear!'],
    grass: ['剪刀牙剪草，剪成一段一段，卻沒有磨碎，肚子很難消化。', 'Scissor teeth just chop grass into bits without grinding it, which is hard to digest.'],
    wood: ['啃樹枝要一直長、很硬的門牙，不然牙齒一下就磨平了！', 'Gnawing wood needs hard front teeth that keep growing, or they would wear flat in no time!'],
    leaves: ['樹葉要磨碎才好消化，用磨盤牙左右磨。', 'Leaves need grinding to digest well: grinding teeth, side to side.'],
    nut: ['硬殼要用門牙一點一點啃開。', 'A hard shell is gnawed open bit by bit with front teeth.'],
    mouse: ['吃肉的動物用剪刀牙把肉剪開。', 'Meat-eaters slice meat with scissor teeth.'],
  };
  const EYE_TEXT = {
    cat: { ico: '🐱', name: ['貓', 'Cat'] }, fox: { ico: '🦊', name: ['狐狸', 'Fox'] }, deer: { ico: '🦌', name: ['鹿', 'Deer'] }, raccoon: { ico: '🦝', name: ['浣熊', 'Raccoon'] },
  };
  const GLOW_TEXT = {
    platypus: { ico: '🦆', name: ['鴨嘴獸', 'Platypus'], col: ['藍綠色', 'blue-green'] },
    squirrel: { ico: '🐿️', name: ['鼯鼠（會滑翔的松鼠）', 'Flying squirrel'], col: ['粉紅色', 'pink'] },
    wombat: { ico: '🐻', name: ['袋熊', 'Wombat'], col: ['淡紫色', 'pale purple'] },
  };
  const MONTHS = { dormouse: [['10月', 'Oct'], ['11月', 'Nov'], ['12月', 'Dec'], ['1月', 'Jan'], ['2月', 'Feb'], ['3月', 'Mar'], ['4月', 'Apr']], squirrel: [['9月', 'Sep'], ['10月', 'Oct'], ['11月', 'Nov'], ['12月', 'Dec'], ['1月', 'Jan'], ['2月', 'Feb'], ['3月', 'Mar'], ['4月', 'Apr']] };

  // ---------- 狀態 ----------
  let records = load('kidsci-foxfur-records', []).filter((k) => REC[k]);
  let best = load('kidsci-foxfur-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let senseDone = load('kidsci-foxfur-sense', {}); if (typeof senseDone !== 'object' || !senseDone || Array.isArray(senseDone)) senseDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', held: { btn: false, cv: false }, keys: { hold: false }, actReq: false, input: {}, tries: 1, demo: false, auto: false, endT: 0, acc: 0, stars: 0, newBest: false, showRec: null, fresh: null, camX: 0, wakes: [], seen: {}, phase: 'autumn', lastWarn: 0 };
  const sn = {
    st: 'seal',
    seal: { r: 0, phase: 'ready', t: 0, x: -440, y: 0, tx: -440, ty: 0, pts: M.fishTrail(0), sig: 0, done: senseDone.seal ? 3 : 0, auto: false, tick: 0 },
    eyes: { mode: 'torch', bx: 0, by: 0, found: [], glows: [], person: false, shown: false, aim: false },
    teeth: { q: 0, picked: null, wrong: null, t: 0, done: !!senseDone.teeth },
  };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-foxfur-records', records);
    return true;
  }
  const lvNow = () => M.level(cg.lv);
  const isFox = () => lvNow().kind === 'fox';

  // ---------- 聲音（可以關） ----------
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
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  function pop(freq = 520, gain = 0.16) { tone('sine', freq, freq * 0.35, 0.2, gain); }
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  function buzz(ms) { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } }
  function fanfare() { ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1560, 0.1), 480); buzz([40, 40, 80]); }
  function sadTrombone() { tone('triangle', 392, 370, 0.3, 0.12); setTimeout(() => tone('triangle', 370, 349, 0.3, 0.12), 300); setTimeout(() => tone('triangle', 349, 262, 0.7, 0.13), 600); buzz([60, 40, 120]); }
  /** 持續的風聲：level 0 就慢慢關掉。 */
  function setRoar(level, cutoff = 500, ramp = 0.6) {
    const a = level > 0 ? ac() : audio.ctx; if (!a || !audio.noise) return;
    const t = a.currentTime;
    if (!audio.roar) {
      if (level <= 0) return;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), depth = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.Q.value = 0.8; g.gain.value = 0.0001;
      lfo.frequency.value = 0.7; depth.gain.value = 0; lfo.connect(depth).connect(g.gain);
      src.connect(f).connect(g).connect(audio.out); src.start(); lfo.start();
      audio.roar = { src, f, g, lfo, depth };
    }
    const r = audio.roar;
    r.g.gain.cancelScheduledValues(t); r.g.gain.setTargetAtTime(Math.max(0.0001, level), t, ramp / 3);
    r.depth.gain.setTargetAtTime(level * 0.4, t, ramp / 3);
    r.f.frequency.setTargetAtTime(cutoff, t, ramp / 3);
  }
  function stopRoar() { setRoar(0, 300, 0.25); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopRoar(); });

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false;
  const VIEW = { x0: -500, x1: 500, y0: -320, y1: 320 };   // 冬眠和感官裝備用的虛擬畫面
  let cam = { s: 1, ox: 0, oy: 0 };
  let U = 60;   // 北極狐：一公尺是幾點
  function fit() {
    if (tab === 'winter' && isFox()) {
      U = clamp(ch / 6.2, 34, 110);
      cam = { s: U, ox: cw * (narrow ? 0.28 : 0.3) - cg.camX * U, oy: ch * 0.7 };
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
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 420;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
  }
  function world() { const j = shake > 0 && !reduce ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  /** 世界座標 (x, y) 的位置寫字，字的大小是螢幕像素。 */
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
  /** 螢幕像素位置寫字。 */
  function slabel(text, px, py, opt = {}) { const sv = cam; cam = { s: 1, ox: 0, oy: 0 }; label(text, px, py, opt); cam = sv; world(); }
  /** 飄出來的字：一樣的字合併，不一樣的字往下錯開。 */
  function floatText(text, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === text);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span');
    el.dataset.t = text; el.textContent = text; if (big) el.className = 'big';
    el.style.left = `${clamp(sx(x), 110, cw - 110)}px`; el.style.top = `${clamp(sy(y), 80, ch - 60) + live.length * 36}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  const STARS = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() * 0.55, r: rnd(0.6, 1.6), w: rnd(6.28) }));
  function sky(top, mid, low) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
  }
  function stars(alpha, yMax = 1) {
    if (alpha <= 0) return;
    screen();
    for (const s of STARS) { if (s.y > yMax) continue; ctx.globalAlpha = alpha * (0.45 + 0.55 * Math.abs(Math.sin(time * 1.3 + s.w))); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * cw, s.y * ch, s.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; world();
  }
  /** 極光：螢幕上方幾條會飄動的光帶。 */
  function aurora(alpha, yTop = 0.08) {
    screen();
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) {
      const col = k === 1 ? [255, 120, 200] : [90, 255, 170], base = ch * (yTop + k * 0.07);
      const g = ctx.createLinearGradient(0, base - ch * 0.12, 0, base + ch * 0.1);
      g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.6, `rgba(${col},${0.22 * alpha})`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, base + ch * 0.1);
      for (let x = 0; x <= cw + 20; x += 20) ctx.lineTo(x, base + Math.sin(x * 0.006 + time * 0.35 + k * 2) * ch * 0.05 + Math.sin(x * 0.017 - time * 0.5 + k) * ch * 0.018);
      ctx.lineTo(cw, base - ch * 0.16); ctx.lineTo(0, base - ch * 0.16); ctx.closePath(); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    world();
  }

  // ---------- 粒子：雪、水花、彩帶、蛋殼、熱 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt, g = 1) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'drop' || p.kind === 'chip') p.vy += 9 * g * dt;
      else if (p.kind === 'confetti') { p.vy += 3 * g * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') p.vy += 4 * g * dt;
      else if (p.kind === 'puff') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * p.max * 0.3 * g; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'puff') { ctx.fillStyle = p.col || `rgba(255,255,255,${0.7 * a})`; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (p.kind === 'drop') { ctx.fillStyle = `rgba(150,215,255,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 0.7, p.r, 0, 0, 7); ctx.fill(); }
      else if (p.kind === 'chip') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col || '#c98a4a'; ctx.globalAlpha = Math.min(1, a * 2); ctx.fillRect(-p.r, -p.r * 0.4, p.r * 2, p.r * 0.8); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col || `rgba(255,230,120,${a})`; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    }
  }
  /** k：粒子大小的比例（北極狐畫面一格是一公尺，其他畫面一格很小）。 */
  function confetti(x, y, k = 1) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 80; i++) { const a = rnd(-Math.PI, 0), v = rnd(2, 7) * k; puff(x + rnd(-0.6, 0.6) * k, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(0.06, 0.12) * k, rnd(1.5, 2.6), cols[i % cols.length]); }
    for (let i = 0; i < 24; i++) { const a = rnd(6.28), v = rnd(1, 3.5) * k; puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(0.03, 0.06) * k, rnd(0.3, 0.8)); }
  }

  // ---------- 玩法一：撐過冬天 ----------
  const DT = 1 / 120;
  function resetLevel() {
    cg.seen = {}; Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', endT: 0, demo: false, auto: false, acc: 0, stars: 0, newBest: false, actReq: false, camX: 0, wakes: [], phase: 'autumn', lastWarn: 0 });
    cg.held = { btn: false, cv: false }; cg.keys = { hold: false }; cg.input = {};
    parts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetLevel(); pop(560, 0.1); fit(); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startLevel(demo = false) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetLevel();
    cg.demo = !!demo; cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetLevel(); startLevel(); }
  function demo() { if (cg.stage === 'play') return; resetLevel(); startLevel(true); }
  function act() { if (cg.stage !== 'play' || cg.demo || cg.auto) return; ac(); cg.actReq = true; }
  const holding = () => cg.held.btn || cg.held.cv || cg.keys.hold;
  function finish(res) {
    const s = cg.s; cg.endT = 0; stopRoar();
    cg.held = { btn: false, cv: false }; cg.keys = { hold: false };
    const win = res === 'den' || res === 'spring';
    if (win) {
      cg.stage = 'win'; cg.stars = M.stars(s, cg.lv);
      if (isFox()) { confetti(s.x + 0.5, -1.2, 1); floatText(T('回到雪窩了！', 'Home in the den!'), s.x, -2, true); }
      else { confetti(-120, -150, 40); floatText(T('🌸 春天醒來了！', '🌸 Spring wake-up!'), -100, -90, true); }
      fanfare();
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-foxfur-stars', best); }
        unlock(['fox', 'polar', 'dormouse', 'squirrel'][cg.lv]);
      }
    } else {
      cg.stage = 'fail'; cg.result = res; shake = 0.5;
      sadTrombone();
      const msg = { cold: T('🥶 好冷！', '🥶 Brrr!'), hungry: T('🪫 沒能量了', '🪫 Out of energy'), empty: T('🪫 脂肪用光了', '🪫 Out of fat'), nowake: T('😴 醒不來……', '😴 Too weak to wake…'), frozen: T('🧊 結冰了！', '🧊 Frozen!') }[res];
      if (isFox()) floatText(msg, s.x, -2, true); else floatText(msg, -100, -90, true);
      if (!cg.demo) unlock('fur');
    }
    cg.result = res; renderPanel();
  }
  function stepWinter(dt) {
    stepParts(dt, isFox() ? 1 : 40);
    const lv = cg.lv;
    if (cg.stage === 'play') {
      const auto = cg.demo || cg.auto;
      const inp = auto ? M.autopilot(cg.s, lv) : (isFox() ? { curl: holding(), act: cg.actReq } : { hold: holding(), act: cg.actReq });
      cg.actReq = false; cg.input = inp;
      cg.acc += dt;
      let first = true;
      while (cg.acc >= DT && cg.stage === 'play') {
        cg.acc -= DT;
        const before = cg.s;
        const sub = auto ? M.autopilot(cg.s, lv) : first ? inp : { ...inp, act: false };
        cg.s = M.step(cg.s, sub, DT, lv); first = false;
        if (isFox()) foxEvents(before, cg.s); else hibEvents(before, cg.s);
        if (cg.s.res) { finish(cg.s.res); break; }
      }
      if (isFox() && cg.stage === 'play') setRoar(0.04 + cg.s.wind * 0.3, 380 + cg.s.wind * 900, 0.5);
    } else if (cg.stage === 'fail' || cg.stage === 'win') cg.endT += dt;
    if (isFox()) cg.camX += (cg.s.x - cg.camX) * (reduce ? 1 : Math.min(1, dt * 5));
    updateWinter();
  }
  function foxEvents(b, s) {
    const l = lvNow();
    if (s.digs > b.digs) {
      for (let i = 0; i < 14; i++) puff(s.x + 0.1, -0.05, rnd(-1.5, 1.5), rnd(-3, -1), 'puff', rnd(0.04, 0.09), rnd(0.4, 0.8));
      if (s.eggs > b.eggs) { ding(); floatText(`🥚 +${M.EGG}`, s.x, -1.6); buzz(30); }
      else { tone('triangle', 300, 200, 0.15, 0.08); floatText(T('挖到空的雪', 'Just snow!'), s.x, -1.6); }
    }
    if (s.leaps > b.leaps) { tone('sine', 420, 900, 0.22, 0.09); }
    if (s.splashes > b.splashes) {
      for (let i = 0; i < 26; i++) puff(s.x - 0.3, -0.05, rnd(-2, 2), rnd(-4, -1.5), 'drop', rnd(0.04, 0.08), rnd(0.5, 0.9));
      burst('lowpass', 1400, 200, 0.5, 0.25); buzz([50, 30, 50]); floatText(T('💦 毛濕透了！', '💦 Soaked fur!'), s.x, -1.8, true); shake = 0.25;
    }
    if (s.curl && !b.curl) { pop(330, 0.07); if (!cg.seen.curl) { cg.seen.curl = true; floatText(T('毛蓬起來：空氣層把熱留住', 'Fluffed up: trapped air keeps heat in'), s.x, -1.7); } }
    const soon = M.gustIn(cg.lv, s.t);
    if (soon > 0 && soon < 2.4 && M.gustIn(cg.lv, b.t) >= 2.4) { tone('square', 660, 640, 0.12, 0.05); tone('square', 660, 640, 0.12, 0.05, 0.2); }
    if (s.Tb < 36.2 && b.Tb >= 36.2) { tone('sine', 300, 200, 0.3, 0.1); buzz(80); }
    // 暴風雪的雪花
    if (s.wind > 0.05 && Math.random() < s.wind * DT * 90) puff(cg.camX + rnd(4, 9), rnd(-4.5, -0.2), rnd(-14, -9) * s.wind, rnd(0.5, 2), 'puff', rnd(0.02, 0.05), rnd(0.6, 1.2), 'rgba(255,255,255,.85)');
    if (s.wet > 0.3 && Math.random() < DT * 8) puff(s.x - 0.45 + rnd(-0.3, 0.3), -0.25, rnd(-0.3, 0.3), 0, 'drop', 0.035, 0.6);
    if (s.x > l.len - 0.01) { /* 到家 */ }
  }
  function hibEvents(b, s) {
    if (s.phase === 'autumn') {
      if (s.eaten.length > b.eaten.length) { pop(700 + s.eaten.length * 30, 0.1); for (let i = 0; i < 8; i++) puff(-40, -30, rnd(-60, 60), rnd(-90, -20), 'chip', rnd(3, 6), rnd(0.4, 0.8), '#b07a3a'); floatText(`+${lvNow().gain}`, -60, -120); }
      else if (s.chomp > b.chomp && s.lastMiss === s.t) tone('triangle', 220, 160, 0.12, 0.07);
      return;
    }
    if (b.phase === 'autumn') { renderPanel(); floatText(T('❄️ 冬天來了！按住 💤', '❄️ Winter is here! Hold 💤'), 0, -200, true); tone('sine', 520, 260, 0.6, 0.1); }
    if (s.mode === 'arousal' && b.mode !== 'arousal') { cg.wakes.push({ day: s.day, self: s.selfWakes > b.selfWakes }); tone('square', 880, 860, 0.08, 0.05); tone('square', 880, 860, 0.08, 0.05, 0.15); floatText(s.selfWakes > b.selfWakes ? T('🔥 太暖了，醒過來了', '🔥 Too warm: you woke up') : T('⏰ 醒來一下', '⏰ Time to wake up'), -120, -60); buzz(40); }
    if (s.mode === 'awake' && b.mode === 'arousal') floatText(T('🌡 暖到 37 °C：好花力氣！', '🌡 Back to 37 °C: that cost a lot!'), -120, -60);
    if (s.mode === 'torpor' && b.mode === 'awake') pop(400, 0.06);
    if (s.ice > 0.25 && b.ice <= 0.25) { tone('sawtooth', 1600, 1500, 0.15, 0.04); buzz(60); }
    if (s.Tb < 0 && b.Tb >= 0 && !cg.seen.zero) { cg.seen.zero = true; floatText(T('0 °C 以下也沒結冰！', 'Below 0 °C and not frozen!'), -120, -60); }
    if (s.ice > 0.02 && Math.random() < DT * 30) puff(rnd(-200, -40), rnd(30, 150), 0, 0, 'spark', rnd(2, 4), 0.5, 'rgba(200,240,255,.9)');
    if (s.mode === 'arousal' && Math.random() < DT * 20) puff(rnd(-170, -70), rnd(20, 110), rnd(-10, 10), rnd(-40, -20), 'puff', rnd(4, 8), 0.8, 'rgba(255,160,90,.5)');
  }

  // ---------- 畫北極狐 ----------
  const FUR = '#f5f8fc', FUR_SH = '#c7d4e4', WETFUR = '#aab8c6';
  function foxShape(s, pose) {
    const x = s.x, hop = s.air > 0 ? Math.sin(Math.PI * (1 - s.air / M.AIR)) * 0.85 : 0, y = -hop;
    const wet = s.wet, fur = wet > 0.3 ? WETFUR : FUR, fluff = s.curl ? 1 : 0.35 * (1 - wet);
    const ph = s.x * 5.5;
    ctx.save(); ctx.translate(x, y);
    if (pose === 'curl' || pose === 'sad') {
      // 縮成一團：圓滾滾，尾巴蓋住鼻子；毛蓬起來（外圈一根一根的毛）＋ 空氣層（虛線）
      const cx = -0.35, cy = -0.34, r = 0.34;
      if (pose === 'curl') {
        ctx.strokeStyle = `rgba(148,223,255,${0.6 + 0.3 * Math.sin(time * 4)})`; ctx.lineWidth = 0.035; ctx.setLineDash([0.07, 0.06]);
        ctx.beginPath(); ctx.arc(cx, cy, r + 0.13, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.strokeStyle = fur; ctx.lineWidth = 0.035; ctx.lineCap = 'round';
      for (let k = 0; k < 40; k++) { const a = (k / 40) * 6.283 + Math.sin(time * 2 + k) * 0.05, l = r + 0.06 + 0.07 * fluff + 0.02 * Math.sin(k * 7); ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9); ctx.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); ctx.stroke(); }
      const g = ctx.createRadialGradient(cx - 0.1, cy - 0.12, 0.05, cx, cy, r); g.addColorStop(0, '#ffffff'); g.addColorStop(1, wet > 0.3 ? '#8d9caa' : FUR_SH);
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, r + 0.03, r, 0, 0, 7); ctx.fill();
      // 尾巴繞到前面
      ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(cx + 0.12, cy + 0.12, 0.3, 0.13, -0.35, 0, 7); ctx.fill();
      ctx.strokeStyle = FUR_SH; ctx.lineWidth = 0.02; ctx.stroke();
      // 耳朵和閉著的眼睛
      ctx.fillStyle = fur; ctx.beginPath(); ctx.moveTo(cx + 0.12, cy - 0.28); ctx.lineTo(cx + 0.2, cy - 0.42); ctx.lineTo(cx + 0.26, cy - 0.26); ctx.fill();
      ctx.strokeStyle = '#26303d'; ctx.lineWidth = 0.025; ctx.beginPath();
      if (pose === 'sad') { ctx.arc(cx + 0.2, cy - 0.1, 0.04, time * 8, time * 8 + 5); } else ctx.arc(cx + 0.2, cy - 0.12, 0.045, 0.2, Math.PI - 0.2);
      ctx.stroke();
      ctx.fillStyle = '#26303d'; ctx.beginPath(); ctx.arc(cx + 0.33, cy + 0.02, 0.03, 0, 7); ctx.fill();
      if (pose === 'curl' && s.wind > 0.2) { ctx.fillStyle = 'rgba(255,255,255,.9)'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(cx + 0.3 - k * 0.12, cy - 0.3 + Math.sin(k) * 0.05, 0.025, 0, 7); ctx.fill(); } }
      ctx.restore(); return;
    }
    const dig = pose === 'dig', tilt = s.air > 0 ? (s.air / M.AIR - 0.5) * 0.7 : dig ? 0.45 : 0;
    ctx.rotate(tilt);
    // 腳
    ctx.strokeStyle = fur; ctx.lineWidth = 0.08; ctx.lineCap = 'round';
    const legs = [[-0.72, 0], [-0.6, 1.6], [-0.22, 3.1], [-0.1, 4.7]];
    for (const [lx, p] of legs) { const sw = s.moving ? Math.sin(ph + p) * 0.14 : dig ? Math.sin(time * 20 + p) * 0.08 : 0; ctx.beginPath(); ctx.moveTo(lx, -0.32); ctx.lineTo(lx + sw, -0.02); ctx.stroke(); }
    // 尾巴（大大一把）
    ctx.fillStyle = fur; ctx.save(); ctx.translate(-0.88, -0.45); ctx.rotate(-0.5 + (s.moving ? Math.sin(ph) * 0.12 : 0)); ctx.beginPath(); ctx.ellipse(-0.18, 0, 0.3, 0.12 + 0.03 * fluff, 0, 0, 7); ctx.fill(); ctx.restore();
    // 身體
    const g = ctx.createLinearGradient(0, -0.65, 0, -0.25); g.addColorStop(0, '#ffffff'); g.addColorStop(1, wet > 0.3 ? '#8d9caa' : FUR_SH);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(-0.45, -0.45, 0.43, 0.2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = fur; ctx.lineWidth = 0.025;
    for (let k = 0; k < 14; k++) { const bx = -0.82 + k * 0.055; ctx.beginPath(); ctx.moveTo(bx, -0.6); ctx.lineTo(bx - 0.03, -0.66 - 0.04 * fluff); ctx.stroke(); }
    // 頭
    const hx = dig ? 0.02 : 0, hy = dig ? -0.38 : -0.56;
    ctx.fillStyle = fur; ctx.beginPath(); ctx.arc(hx - 0.04, hy, 0.16, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(hx + 0.06, hy - 0.06); ctx.lineTo(hx + 0.24, hy + 0.03); ctx.lineTo(hx + 0.06, hy + 0.1); ctx.fill();
    for (const ex of [-0.12, -0.01]) { ctx.beginPath(); ctx.moveTo(ex - 0.05, hy - 0.11); ctx.lineTo(ex, hy - 0.26); ctx.lineTo(ex + 0.05, hy - 0.11); ctx.fill(); }
    ctx.fillStyle = '#26303d'; ctx.beginPath(); ctx.arc(hx + 0.24, hy + 0.03, 0.03, 0, 7); ctx.fill();
    if (pose === 'happy') { ctx.strokeStyle = '#26303d'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.arc(hx + 0.04, hy - 0.02, 0.035, Math.PI + 0.3, -0.3); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(hx + 0.04, hy - 0.03, 0.028, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  /** 熱跑掉的箭頭：散熱越多，箭頭越多越長。 */
  function heatArrows(s, pose) {
    const n = clamp(Math.round(s.loss * 1.8), 1, 12), cx = s.x + (pose === 'curl' ? -0.35 : -0.42), cy = (pose === 'curl' ? -0.34 : -0.48) - (s.air > 0 ? Math.sin(Math.PI * (1 - s.air / M.AIR)) * 0.85 : 0);
    const len = 0.18 + Math.min(0.7, s.loss * 0.1);
    ctx.lineWidth = 0.035; ctx.lineCap = 'round';
    for (let k = 0; k < n; k++) {
      const a = -Math.PI * 0.1 - (k / Math.max(1, n - 1)) * Math.PI * 0.8 + (k % 2 ? 0.1 : -0.1), f = ((time * 0.9 + k * 0.37) % 1);
      const r0 = 0.45 + f * 0.25, al = (1 - f) * 0.85;
      ctx.strokeStyle = `rgba(255,${120 + 60 * (1 - f)},70,${al})`;
      ctx.beginPath();
      for (let q = 0; q <= 6; q++) { const rr = r0 + (q / 6) * len, w = Math.sin(q * 1.6 + time * 9) * 0.03; const px = cx + Math.cos(a) * rr - Math.sin(a) * w, py = cy + Math.sin(a) * rr + Math.cos(a) * w; if (q) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
      ctx.stroke();
    }
  }
  function drawFoxScene() {
    const s = cg.s, l = lvNow(), lv = cg.lv;
    sky('#081631', '#173a5e', '#6d93b4');
    stars(0.9, 0.5); aurora(1);
    // 遠山（慢慢動）
    screen();
    const par = cg.camX * U * 0.12, gy = cam.oy;
    ctx.fillStyle = '#4c6f92'; ctx.beginPath(); ctx.moveTo(0, gy); for (let x = 0; x <= cw + 20; x += 20) { const X = x + par; ctx.lineTo(x, gy - 38 - 30 * Math.abs(Math.sin(X * 0.007)) - 16 * Math.sin(X * 0.023)); } ctx.lineTo(cw, gy); ctx.fill();
    ctx.fillStyle = '#8fb0cc'; ctx.beginPath(); ctx.moveTo(0, gy); for (let x = 0; x <= cw + 20; x += 20) { const X = x + par * 2; ctx.lineTo(x, gy - 14 - 10 * Math.sin(X * 0.012 + 1)); } ctx.lineTo(cw, gy); ctx.fill();
    const sg = ctx.createLinearGradient(0, gy, 0, ch); sg.addColorStop(0, '#eef5fb'); sg.addColorStop(1, '#b9cfe3');
    ctx.fillStyle = sg; ctx.fillRect(0, gy, cw, ch - gy);
    world();
    const x0 = cg.camX - cw * 0.35 / U, x1 = cg.camX + cw / U;
    // 雪地上的小起伏
    ctx.fillStyle = 'rgba(160,190,220,.35)'; for (let k = Math.floor(x0); k < x1; k++) { if (((k * 7919) % 5) === 0) { ctx.beginPath(); ctx.ellipse(k + 0.3, 0.15, 0.5, 0.05, 0, 0, 7); ctx.fill(); } }
    // 水坑
    for (const [a, w] of l.pools) {
      if (a + w < x0 || a > x1) continue;
      ctx.fillStyle = '#3f6e93'; ctx.beginPath(); ctx.ellipse(a + w / 2, 0.06, w / 2, 0.11, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(220,240,255,.8)'; ctx.lineWidth = 0.03; ctx.stroke();
      ctx.fillStyle = 'rgba(220,240,255,.7)'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(a + w * (0.25 + k * 0.25), 0.05 + Math.sin(time * 2 + k) * 0.01, 0.08, 0.02, 0, 0, 7); ctx.fill(); }
    }
    // 藏起來的蛋：石頭堆＋味道
    l.caches.forEach((c, k) => {
      if (c < x0 - 1 || c > x1 + 1) return;
      const taken = s.taken.includes(k);
      ctx.fillStyle = '#7c8794'; for (const [dx, r] of [[-0.12, 0.08], [0.06, 0.1], [0.16, 0.06]]) { ctx.beginPath(); ctx.arc(c + dx, -0.02, r, Math.PI, 0); ctx.fill(); }
      if (taken) { ctx.fillStyle = '#9fb8cf'; ctx.beginPath(); ctx.ellipse(c, 0.04, 0.2, 0.05, 0, 0, 7); ctx.fill(); return; }
      const d = c - s.x;
      if (d < 7 && d > -1) {
        ctx.strokeStyle = 'rgba(255,190,110,.75)'; ctx.lineWidth = 0.03;
        for (let q = 0; q < 3; q++) { const f = (time * 0.6 + q / 3) % 1; ctx.globalAlpha = 1 - f; ctx.beginPath(); for (let z = 0; z <= 8; z++) { const yy = -0.1 - f * 0.7 - z * 0.06, xx = c + (q - 1) * 0.1 + Math.sin(z + time * 3 + q) * 0.05; if (z) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); } ctx.stroke(); }
        ctx.globalAlpha = 1;
      }
      const reach = Math.abs(d) < M.REACH && cg.stage === 'play';
      if (reach && M.actionKind(s, lv) === 'dig') { ctx.strokeStyle = `rgba(255,211,77,${0.6 + 0.4 * Math.sin(time * 12)})`; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.ellipse(c, 0, 0.45, 0.14, 0, 0, 7); ctx.stroke(); label(T('🥚 挖！', '🥚 Dig!'), c, -1.25, { size: narrow ? 14 : 17, color: '#ffe08a' }); }
      else if (d > 0 && d < 7) label('🥚', c, -0.95, { size: narrow ? 13 : 16 });
    });
    // 雪窩
    const den = l.len + 0.6;
    if (den < x1 + 2) {
      ctx.fillStyle = '#f6fbff'; ctx.beginPath(); ctx.ellipse(den + 0.6, 0, 1.4, 0.75, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#20324a'; ctx.beginPath(); ctx.ellipse(den, -0.02, 0.32, 0.3, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#ff8a3d'; ctx.fillRect(den + 1.1, -1.4, 0.04, 0.9); ctx.beginPath(); ctx.moveTo(den + 1.14, -1.4); ctx.lineTo(den + 1.6, -1.25); ctx.lineTo(den + 1.14, -1.1); ctx.fill();
      label(T('🏠 雪窩', '🏠 Den'), den + 0.6, -1.0, { size: narrow ? 12 : 14, color: '#fff3d6' });
    }
    // 跳的提示：綠色弧線＝跳得過去，紅色＝會掉進去
    const pool = M.poolAhead(lv, s.x);
    if (cg.stage === 'play' && pool && s.air <= 0 && s.dig <= 0 && !s.curl && pool[0] - s.x < 3 && pool[0] - s.x > 0) {
      const land = s.x + M.LEAP, ok = land > pool[0] + pool[1] + 0.05;
      ctx.strokeStyle = ok ? 'rgba(110,240,150,.95)' : 'rgba(255,110,90,.8)'; ctx.lineWidth = 0.05; ctx.setLineDash([0.12, 0.08]);
      ctx.beginPath(); for (let q = 0; q <= 20; q++) { const f = q / 20, px = s.x + f * M.LEAP, py = -0.3 - Math.sin(Math.PI * f) * 0.85; if (q) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke(); ctx.setLineDash([]);
      if (ok) label(T('🦘 跳！', '🦘 Jump!'), s.x + M.LEAP / 2, -1.55, { size: narrow ? 14 : 17, color: '#b8ffcb' });
    }
    // 北極狐
    const pose = cg.stage === 'fail' ? 'sad' : cg.stage === 'win' ? 'happy' : s.curl ? 'curl' : s.dig > 0 ? 'dig' : 'run';
    if (cg.stage === 'play') heatArrows(s, pose);
    foxShape(s, pose);
    if (s.dig > 0 && s.digHit >= 0 && s.dig < M.DIG * 0.6) label('🥚', s.x + 0.1, -0.6 - (M.DIG - s.dig) * 1.2, { size: narrow ? 16 : 20 });
    // 暴風雪：雪牆從右邊過來
    const soon = M.gustIn(lv, s.t);
    if (cg.stage === 'play' && soon > 0 && soon < 2.4) {
      screen(); const f = 1 - soon / 2.4, wxp = cw * (1.05 - f * 0.75);
      const g = ctx.createLinearGradient(wxp - 60, 0, wxp + 120, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(235,245,255,${0.55 * f})`);
      ctx.fillStyle = g; ctx.fillRect(wxp - 60, 0, cw - wxp + 60, ch); world();
    }
    if (s.wind > 0.02) { screen(); ctx.fillStyle = `rgba(230,240,255,${0.28 * s.wind})`; ctx.fillRect(0, 0, cw, ch); ctx.strokeStyle = `rgba(255,255,255,${0.5 * s.wind})`; ctx.lineWidth = 1.5; for (let k = 0; k < 30; k++) { const yy = ((k * 97) % ch), xx = ((k * 211 - time * 900) % (cw + 200) + cw + 200) % (cw + 200) - 100; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 50, yy - 4); ctx.stroke(); } world(); }
    drawParts();
    // 文字
    const lt = LEVEL_TEXT[l.id];
    slabel(`${lt.ico} ${T(`第 ${lv + 1} 關：`, `Level ${lv + 1}: `)}${L(lt.name)}`, cw / 2, 18, { size: narrow ? 13 : 15 });
    slabel(cg.demo ? T('👀 隊長示範', '👀 Captain demo') : T(`氣溫 ${l.Ta} °C · 第 ${cg.tries} 次`, `Air ${l.Ta} °C · try ${cg.tries}`), cw / 2, 38, { size: 12, color: '#fff3d6' });
    if (cg.stage === 'play' && ((soon > 0 && soon < 2.4) || s.wind > 0.05)) {
      const k = 0.5 + 0.5 * Math.sin(time * 10);
      slabel(s.curl ? T('🧶 縮好了，等風停', '🧶 Curled up: wait it out') : T('🌨️ 暴風雪！按住 🧶 縮成一團', '🌨️ Blizzard! Hold 🧶 to curl up'), cw / 2 + (narrow ? 30 : 0), ch * 0.3, { size: narrow ? 15 : 19, color: s.curl ? '#b8ffcb' : `rgba(255,${200 + 55 * k},${170 + 85 * k},1)` });
    }
    if (cg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); slabel(T('按「出發」開始跑！', 'Press “Go” to start!'), cw / 2, ch * 0.32, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    foxGauges(); progressBar(s.x / l.len, '🦊', '🏠');
  }
  /** 左上角：能量和體溫（紅線＝35 °C 失溫）。 */
  function foxGauges() {
    screen();
    const s = cg.s, h = clamp(ch * 0.26, 70, 170), x0 = 8, y0 = 54, w = narrow ? 70 : 92;
    const b1 = narrow ? 8 : 12, b2 = narrow ? 40 : 54, bw = narrow ? 20 : 24;
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 54 + (s.wet > 0.05 ? 22 : 0), 12); ctx.fill();
    const by = y0 + 26;
    ctx.fillStyle = '#0b1626'; ctx.fillRect(x0 + b1, by, bw, h); ctx.fillRect(x0 + b2, by, bw, h);
    const ef = s.E / 100; ctx.fillStyle = s.E > 40 ? '#5be28a' : s.E > 20 ? '#ffc34d' : '#ff6b5a'; ctx.fillRect(x0 + b1, by + h - ef * h, bw, ef * h);
    const tf = clamp((s.Tb - 33.5) / 5.5, 0, 1); ctx.fillStyle = s.Tb > 37 ? '#ff9b5a' : s.Tb > 36 ? '#ffc34d' : '#7fc8ff'; ctx.fillRect(x0 + b2, by + h - tf * h, bw, tf * h);
    const ry = by + h - ((M.COLD - 33.5) / 5.5) * h; ctx.fillStyle = s.Tb < 36.5 ? `rgba(255,80,60,${0.75 + 0.25 * Math.sin(time * 10)})` : 'rgba(255,110,90,.7)'; ctx.fillRect(x0 + b2 - 3, ry - 1.5, bw + 6, 3);
    ctx.font = `800 ${narrow ? 12.5 : 14.5}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const c1 = x0 + b1 + bw / 2, c2 = x0 + b2 + bw / 2;
    ctx.fillStyle = s.E > 20 ? '#fff' : '#ff9b8a'; ctx.fillText(`${Math.round(s.E)}`, c1, y0 + 13);
    ctx.fillStyle = s.Tb > 36.5 ? '#ffe0c8' : '#ff9b8a'; ctx.fillText(fmt(s.Tb), c2, y0 + 13);
    ctx.font = `700 ${narrow ? 11 : 12}px ${FONT}`; ctx.fillStyle = '#c6d3e0';
    ctx.fillText(T('能量', 'Energy'), c1, by + h + 14); ctx.fillText(T('體溫', 'Body °C'), c2, by + h + 14);
    if (s.wet > 0.05) { ctx.fillStyle = '#9fd8ff'; ctx.fillText(T(`💧 濕 ${Math.round(s.wet * 100)}%`, `💧 wet ${Math.round(s.wet * 100)}%`), x0 + w / 2, by + h + 34); }
    world();
  }
  /** 下面的進度條。 */
  function progressBar(f, a, b) {
    screen();
    const x0 = narrow ? Math.max(cw * 0.3, 178) : Math.max(cw * 0.36, 190), x1 = cw - 14, y = ch - 16;
    ctx.fillStyle = 'rgba(7,14,28,.6)'; ctx.beginPath(); ctx.roundRect(x0 - 8, y - 9, x1 - x0 + 16, 18, 9); ctx.fill();
    ctx.fillStyle = '#2a3f55'; ctx.fillRect(x0, y - 2, x1 - x0, 4);
    ctx.fillStyle = '#94dfe1'; ctx.fillRect(x0, y - 2, (x1 - x0) * clamp(f, 0, 1), 4);
    ctx.font = `14px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(b, x1, y); ctx.fillText(a, x0 + (x1 - x0) * clamp(f, 0, 1), y - 1);
    world();
  }

  // ---------- 畫冬眠 ----------
  const SURF = -130, DEN = { x: -130, y: 95, rx: 165, ry: 92 };
  const tY = (T) => 250 - ((T + 16) / 56) * 430;   // 溫度計：−16 °C 到 40 °C
  /** 小小的冬眠動物。k 大小、fat 胖瘦（0–100）、pose：curl 縮成一團、sit 醒著、eat 吃、sad、frozen。 */
  function rodent(x, y, k, kind, pose, fat = 50) {
    const sq = kind === 'squirrel', body = sq ? '#c09060' : '#e3a24e', belly = sq ? '#efe0c8' : '#fbe7c2', dark = sq ? '#7a5634' : '#a8642a';
    const r = (0.8 + fat / 250) * 40;
    ctx.save(); ctx.translate(x + (pose === 'shiver' && !reduce ? Math.sin(time * 70) * 3 : 0), y); ctx.scale(k, k);
    if (pose === 'curl' || pose === 'frozen') {
      ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.15, r, 0, 0, 7); ctx.fill();
      ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(r * 0.35, r * 0.25, r * 0.55, r * 0.5, 0, 0, 7); ctx.fill();
      // 尾巴蓋在身上
      ctx.fillStyle = sq ? '#a87c50' : '#d48f3e'; ctx.beginPath(); ctx.ellipse(-r * 0.1, -r * 0.55, r * 1.0, r * (sq ? 0.22 : 0.34), -0.15, 0, 7); ctx.fill();
      ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(r * 0.75, r * 0.05, r * 0.32, r * 0.17, 0.8, 0, 7); ctx.fill();   // 耳朵
      ctx.strokeStyle = '#2a1d12'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(r * 0.55, r * 0.35, 6, 0.2, Math.PI - 0.2); ctx.stroke();   // 閉眼
      if (sq) { ctx.fillStyle = '#fff8'; for (const [dx, dy] of [[-20, -5], [-5, 10], [10, -12], [-30, 12]]) { ctx.beginPath(); ctx.arc(dx, dy, 3.5, 0, 7); ctx.fill(); } }
      if (pose === 'frozen') { ctx.fillStyle = 'rgba(180,230,255,.55)'; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.3, r * 1.15, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 2; for (let q = 0; q < 6; q++) { const a = q * 1.05; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4); ctx.lineTo(Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.1); ctx.stroke(); } }
    } else {
      // 坐著：身體、頭、大眼睛、尾巴
      ctx.fillStyle = sq ? '#a87c50' : '#d48f3e'; ctx.save(); ctx.translate(-r * 0.9, r * 0.1); ctx.rotate(-0.9); ctx.beginPath(); ctx.ellipse(0, -r * 0.6, r * (sq ? 0.2 : 0.32), r * 0.9, 0, 0, 7); ctx.fill(); ctx.restore();
      ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, r * 0.2, r * 0.85, r * 0.8, 0, 0, 7); ctx.fill();
      ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(r * 0.25, r * 0.35, r * 0.5, r * 0.55, 0, 0, 7); ctx.fill();
      const hx = r * 0.35, hy = -r * 0.55;
      ctx.fillStyle = body; ctx.beginPath(); ctx.arc(hx, hy, r * 0.5, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(hx - r * 0.25, hy - r * 0.45, r * (sq ? 0.12 : 0.22), 0, 7); ctx.fill();
      ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(hx - r * 0.25, hy - r * 0.45, r * (sq ? 0.06 : 0.12), 0, 7); ctx.fill();
      const cheek = pose === 'eat' ? 1.35 : 1;
      ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(hx + r * 0.25, hy + r * 0.18, r * 0.25 * cheek, r * 0.2 * cheek, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#1b130c'; ctx.beginPath(); ctx.arc(hx + r * 0.12, hy - r * 0.08, r * (sq ? 0.09 : 0.13), 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx + r * 0.16, hy - r * 0.12, r * 0.04, 0, 7); ctx.fill();
      ctx.fillStyle = '#4a2a1a'; ctx.beginPath(); ctx.arc(hx + r * 0.48, hy + r * 0.08, r * 0.06, 0, 7); ctx.fill();
      ctx.strokeStyle = '#4a2a1a'; ctx.lineWidth = 2.5; ctx.beginPath();
      if (pose === 'sad') ctx.arc(hx + r * 0.3, hy + r * 0.38, r * 0.1, Math.PI + 0.4, -0.4); else ctx.arc(hx + r * 0.3, hy + r * 0.22, r * 0.1, 0.3, Math.PI - 0.3);
      ctx.stroke();
      if (pose === 'shiver') { ctx.strokeStyle = 'rgba(255,140,80,.8)'; ctx.lineWidth = 3; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(0, 0, r * 1.4, d < 0 ? Math.PI * 0.8 : -Math.PI * 0.2, d < 0 ? Math.PI * 1.2 : Math.PI * 0.2); ctx.stroke(); } }
    }
    ctx.restore();
  }
  function nut(x, y, sq) {
    if (sq) { ctx.fillStyle = '#5b3fa0'; ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill(); ctx.fillStyle = '#8f7ad6'; ctx.beginPath(); ctx.arc(x - 3, y - 3, 3.5, 0, 7); ctx.fill(); return; }
    ctx.fillStyle = '#a86a30'; ctx.beginPath(); ctx.ellipse(x, y + 2, 11, 12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#6fa04a'; ctx.beginPath(); ctx.ellipse(x, y - 9, 13, 6, 0, 0, 7); ctx.fill();
  }
  function drawHibScene() {
    const s = cg.s, l = lvNow(), kind = l.id, sq = kind === 'squirrel';
    if (s.phase === 'autumn') {
      sky('#f7b267', '#f4d58d', '#c9dba0');
      // 地面和樹枝
      screen(); ctx.fillStyle = '#7a9a4a'; ctx.fillRect(0, sy(150), cw, ch); world();
      ctx.fillStyle = sq ? '#9aa46a' : '#6b4a2b';
      if (!sq) { ctx.fillRect(420, -320, 40, 470); }
      ctx.strokeStyle = sq ? '#6b7a3a' : '#6b4a2b'; ctx.lineWidth = sq ? 8 : 16; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(460, -60); ctx.quadraticCurveTo(220, -10, -30, -10); ctx.stroke();
      for (let k = 0; k < 6; k++) { ctx.fillStyle = ['#e0702a', '#f2a03a', '#c8502a'][k % 3]; ctx.beginPath(); ctx.ellipse(400 - k * 75, -40 + (k % 2) * 30 - 30, 20, 9, k, 0, 7); ctx.fill(); }
      // 嘴巴前的金圈
      const n = M.itemCount(cg.lv), mx = -40, my = -22;
      let inWin = false;
      for (let k = 0; k < n; k++) {
        if (s.eaten.includes(k)) continue;
        const ta = M.itemArrive(k), f = (s.t - (ta - M.ITEM_TRAVEL)) / M.ITEM_TRAVEL;
        if (f < 0) continue;
        if (Math.abs(s.t - ta) <= M.ITEM_WIN) inWin = true;
        let x = mix(440, mx, Math.min(f, 1)), y = mix(-70, my, Math.min(f, 1)) - Math.sin(Math.PI * Math.min(f, 1)) * 30;
        if (f > 1) { const ft = (f - 1) * M.ITEM_TRAVEL; x = mx - ft * 120; y = my + ft * ft * 900; if (y > 260) continue; }
        nut(x, y, sq);
      }
      ctx.strokeStyle = inWin ? '#ffd34d' : 'rgba(255,211,77,.55)'; ctx.lineWidth = inWin ? 7 : 4; ctx.beginPath(); ctx.arc(mx, my, 34 + (inWin ? 4 * Math.sin(time * 20) : 0), 0, 7); ctx.stroke();
      rodent(-150, 60, 1.25, kind, s.chomp > 0 ? 'eat' : 'sit', s.F);
      drawParts();
      if (cg.stage === 'play' && inWin) label(T('🌰 吃！', '🌰 Eat!'), mx, my - 62, { size: narrow ? 15 : 19, color: '#7a3a00', outline: 'rgba(255,255,255,.9)' });
      label(T(`秋天：吃胖一點！（${s.eaten.length} / ${n}）`, `Autumn: fatten up! (${s.eaten.length} / ${n})`), 120, 200, { size: narrow ? 13 : 16, color: '#3a2a10', outline: 'rgba(255,255,255,.85)' });
    } else {
      const won = cg.stage === 'win', night = won ? 0 : 1;
      sky(won ? '#7ec8f0' : '#0d1c3a', won ? '#bfe6f7' : '#253f63', won ? '#e9f6e0' : '#5f7d99');
      if (!won) stars(0.8, 0.3);
      // 雪、土、凍土
      screen();
      const gy = sy(SURF);
      const soil = ctx.createLinearGradient(0, gy, 0, ch); soil.addColorStop(0, '#6b4a33'); soil.addColorStop(0.5, sq ? '#4f4a55' : '#5a3d2a'); soil.addColorStop(1, sq ? '#3d4c62' : '#47301f');
      ctx.fillStyle = soil; ctx.fillRect(0, gy, cw, ch - gy);
      if (!won) { ctx.fillStyle = '#eef5fb'; ctx.fillRect(0, gy - 26 * cam.s, cw, 28 * cam.s); }
      else { ctx.fillStyle = '#7fbf5a'; ctx.fillRect(0, gy - 8 * cam.s, cw, 10 * cam.s); }
      world();
      if (sq && !won) { ctx.fillStyle = 'rgba(160,210,255,.12)'; ctx.fillRect(-520, 170, 1040, 200); label(T('凍土', 'Permafrost'), -420, 250, { size: narrow ? 10 : 12, color: '#cfe8ff' }); }
      if (won) for (let k = 0; k < 9; k++) { const fx = -470 + k * 115; ctx.fillStyle = '#3f8a3a'; ctx.fillRect(fx, SURF - 30, 3, 26); ctx.fillStyle = ['#ff8fb0', '#ffd34d', '#ffffff'][k % 3]; ctx.beginPath(); ctx.arc(fx + 1, SURF - 32, 8, 0, 7); ctx.fill(); }
      if (!won) { ctx.fillStyle = 'rgba(255,255,255,.8)'; for (let k = 0; k < 40; k++) { const fx = ((k * 137 + time * 20 * (k % 3 + 1)) % 1100) - 550, fy = ((k * 71 + time * 40 * (k % 2 + 1)) % 200) - 330; ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, 7); ctx.fill(); } }
      // 通道和洞
      ctx.strokeStyle = '#3a2618'; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-330, SURF + 5); ctx.quadraticCurveTo(-320, 60, DEN.x - DEN.rx + 30, DEN.y); ctx.stroke();
      ctx.fillStyle = '#2e1e12'; ctx.beginPath(); ctx.ellipse(DEN.x, DEN.y, DEN.rx, DEN.ry, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#b8954a'; ctx.beginPath(); ctx.ellipse(DEN.x, DEN.y + 55, DEN.rx * 0.8, 32, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#d8b56a'; ctx.lineWidth = 2; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.moveTo(DEN.x - 110 + k * 16, DEN.y + 40 + (k % 3) * 6); ctx.lineTo(DEN.x - 95 + k * 16, DEN.y + 60 - (k % 2) * 8); ctx.stroke(); }
      if (s.Ta !== undefined && s.Ta < 0 && !won) { ctx.strokeStyle = 'rgba(200,235,255,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(DEN.x, DEN.y, DEN.rx - 4, DEN.ry - 4, 0, 0, 7); ctx.stroke(); }
      // 動物
      const pose = cg.stage === 'fail' ? (cg.result === 'frozen' ? 'frozen' : 'sad') : won ? 'sit' : s.mode === 'arousal' ? 'shiver' : s.mode === 'awake' ? 'sit' : 'curl';
      if (won) { const up = Math.min(1, cg.endT * 1.2); rodent(mix(DEN.x, -330, ease(up)), mix(DEN.y + 15, SURF - 45, ease(up)), 1, kind, 'sit', s.F); }
      else rodent(DEN.x, DEN.y + 15, 1, kind, pose, s.F);
      if (pose === 'curl' && cg.stage === 'play') { const z = (time * 0.7) % 1; label('z', DEN.x + 60 + z * 30, DEN.y - 40 - z * 60, { size: (narrow ? 11 : 14) + z * 8, color: `rgba(220,235,255,${1 - z})` }); }
      if (s.ice > 0.02) { ctx.fillStyle = `rgba(190,235,255,${s.ice * 0.5})`; ctx.beginPath(); ctx.ellipse(DEN.x, DEN.y + 15, 90, 70, 0, 0, 7); ctx.fill(); }
      // 睡醒鬧鐘
      if (!won && s.mode === 'torpor') {
        const cx = DEN.x + 125, cy = DEN.y - 70;
        ctx.fillStyle = 'rgba(7,14,28,.7)'; ctx.beginPath(); ctx.arc(cx, cy, 30, 0, 7); ctx.fill();
        ctx.strokeStyle = '#2a3f55'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(cx, cy, 24, 0, 7); ctx.stroke();
        ctx.strokeStyle = s.W > 0.85 ? `rgba(255,120,90,${0.7 + 0.3 * Math.sin(time * 14)})` : '#ffd34d'; ctx.beginPath(); ctx.arc(cx, cy, 24, -Math.PI / 2, -Math.PI / 2 + s.W * 6.283); ctx.stroke();
        label('⏰', cx, cy, { size: narrow ? 12 : 17 });
      }
      drawParts();
      thermometer(s, l);
      calendar(s, l);
    }
    const lt = LEVEL_TEXT[l.id];
    slabel(`${lt.ico} ${T(`第 ${cg.lv + 1} 關：`, `Level ${cg.lv + 1}: `)}${L(lt.name)}`, cw / 2, 18, { size: narrow ? 13 : 15 });
    slabel(cg.demo ? T('👀 隊長示範', '👀 Captain demo') : s.phase === 'autumn' ? T(`第 ${cg.tries} 次 · 秋天`, `Try ${cg.tries} · autumn`) : T(`第 ${Math.min(l.days, Math.floor(s.day))} 天 / ${l.days} · 醒來 ${s.arousals} 次`, `Day ${Math.min(l.days, Math.floor(s.day))} / ${l.days} · woke ${s.arousals} times`), cw / 2, 38, { size: 12, color: '#fff3d6' });
    if (cg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); slabel(T('按「開始」！', 'Press “Start”!'), cw / 2, ch * 0.3, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (cg.stage === 'play' && s.phase === 'winter') {
      const k = 0.5 + 0.5 * Math.sin(time * 9);
      let hint = '';
      if (s.pause > 0 || (s.mode === 'awake' && s.awakeLeft <= 0 && !holding() && !cg.auto && !cg.demo)) hint = T('按住 💤 讓體溫降下來！', 'Hold 💤 to cool down!');
      else if (l.freeze !== null && s.mode === 'torpor' && s.Tb < l.freeze + 0.8) hint = T('🧊 快結冰了！放開一下', '🧊 Nearly frozen! Let go a moment');
      if (hint) slabel(hint, cw / 2 + (narrow ? 30 : 0), ch * 0.24, { size: narrow ? 14 : 18, color: `rgba(255,${210 + 45 * k},${170 + 85 * k},1)` });
    }
    hibGauges();
  }
  function thermometer(s0, l) {
    // 春天醒來：體溫慢慢暖回 37 °C
    const s = cg.stage === 'win' ? { ...s0, Tb: mix(s0.Tb, 37, ease(clamp(cg.endT / 1.6, 0, 1))) } : s0;
    const x = 385, top = tY(40), bot = tY(-16);
    ctx.fillStyle = 'rgba(7,14,28,.75)'; ctx.beginPath(); ctx.roundRect(x - 30, top - 20, 60, bot - top + 60, 22); ctx.fill();
    ctx.fillStyle = '#0b1626'; ctx.fillRect(x - 9, top, 18, bot - top);
    if (l.freeze !== null) { ctx.fillStyle = 'rgba(90,230,140,.35)'; ctx.fillRect(x - 9, tY(l.freeze + 3.5), 18, tY(l.freeze) - tY(l.freeze + 3.5)); }
    const fillT = clamp(s.Tb, -16, 40);
    ctx.fillStyle = s.Tb > 30 ? '#ff8a5a' : s.Tb > 10 ? '#ffc34d' : s.Tb > 0 ? '#7fc8ff' : '#b8f0ff';
    ctx.fillRect(x - 9, tY(fillT), 18, bot - tY(fillT));
    ctx.beginPath(); ctx.arc(x, bot + 16, 16, 0, 7); ctx.fill();
    ctx.fillStyle = '#c6d3e0'; ctx.fillRect(x - 13, tY(37) - 1, 26, 2); ctx.fillRect(x - 13, tY(0) - 1, 26, 2);
    label('37', x - 42, tY(37), { size: narrow ? 10 : 11.5, color: '#c6d3e0' }); label('0', x - 40, tY(0), { size: narrow ? 10 : 11.5, color: '#c6d3e0' });
    if (l.freeze !== null) { ctx.fillStyle = s.Tb < l.freeze + 1 ? `rgba(255,70,60,${0.7 + 0.3 * Math.sin(time * 12)})` : '#ff6b5a'; ctx.fillRect(x - 16, tY(l.freeze) - 2, 32, 4); label(`${l.freeze}`, x - 42, tY(l.freeze), { size: narrow ? 10 : 11.5, color: '#ff9b8a' }); }
    // 洞裡的溫度（藍色三角形）
    if (s.Ta !== undefined) { const ty = tY(clamp(s.Ta, -16, 40)); ctx.fillStyle = '#5ab4ff'; ctx.beginPath(); ctx.moveTo(x + 12, ty); ctx.lineTo(x + 26, ty - 8); ctx.lineTo(x + 26, ty + 8); ctx.fill(); label(T(`洞 ${fmt(s.Ta, 0)}°`, `den ${fmt(s.Ta, 0)}°`), x + 58, ty, { size: narrow ? 10 : 12, color: '#a9dcff' }); }
    label(`${fmt(s.Tb)}°C`, x, top - 34, { size: narrow ? 13 : 17, color: s.Tb < 0 ? '#b8f0ff' : '#ffe0c8' });
    label(T('體溫', 'Body'), x, bot + 46, { size: narrow ? 10 : 12, color: '#c6d3e0' });
  }
  function calendar(s, l) {
    const x0 = -250, x1 = narrow ? 240 : 290, y = -205, months = MONTHS[l.id];
    ctx.fillStyle = 'rgba(7,14,28,.7)'; ctx.beginPath(); ctx.roundRect(x0 - 14, y - 22, x1 - x0 + 28, 44, 14); ctx.fill();
    ctx.fillStyle = '#2a3f55'; ctx.fillRect(x0, y + 2, x1 - x0, 8);
    const f = clamp(s.day / l.days, 0, 1); ctx.fillStyle = '#94dfe1'; ctx.fillRect(x0, y + 2, (x1 - x0) * f, 8);
    months.forEach((m, k) => label(L(m), mix(x0, x1, k / (months.length - 1)), y - 9, { size: narrow ? 9 : 11, color: '#c6d3e0' }));
    for (const w of cg.wakes) { const wx0 = mix(x0, x1, clamp(w.day / l.days, 0, 1)); ctx.fillStyle = w.self ? '#ff8a5a' : '#ffd34d'; ctx.beginPath(); ctx.moveTo(wx0, y + 12); ctx.lineTo(wx0 - 5, y + 20); ctx.lineTo(wx0 + 5, y + 20); ctx.fill(); }
    label('🌸', x1 + 4, y + 6, { size: narrow ? 11 : 14 });
  }
  /** 左上角：脂肪（🌸 線＝春天醒來要用的）。 */
  function hibGauges() {
    const s = cg.s;
    screen();
    const h = clamp(ch * 0.26, 70, 170), x0 = 8, y0 = 54, w = narrow ? 56 : 70, bw = narrow ? 22 : 26, bx = x0 + (w - bw) / 2;
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 54, 12); ctx.fill();
    const by = y0 + 26;
    ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, by, bw, h);
    const ff = s.F / 100; ctx.fillStyle = s.F > 30 ? '#f4c26f' : s.F > 12 ? '#ffc34d' : '#ff6b5a'; ctx.fillRect(bx, by + h - ff * h, bw, ff * h);
    if (s.phase === 'winter') { const need = M.springNeed(Math.min(s.Tb, 5)), ry = by + h - (need / 100) * h; ctx.fillStyle = s.F < need + 6 ? `rgba(255,143,176,${0.7 + 0.3 * Math.sin(time * 10)})` : '#ff8fb0'; ctx.fillRect(bx - 4, ry - 1.5, bw + 8, 3); ctx.font = `11px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🌸', bx + bw + (narrow ? 6 : 9), ry - 7); }
    ctx.font = `800 ${narrow ? 12.5 : 14.5}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff'; ctx.fillText(`${Math.round(s.F)}`, x0 + w / 2, y0 + 13);
    ctx.font = `700 ${narrow ? 11 : 12}px ${FONT}`; ctx.fillStyle = '#c6d3e0'; ctx.fillText(T('脂肪', 'Fat'), x0 + w / 2, by + h + 14);
    world();
  }

  // ---------- 玩法二：感官裝備 ----------
  function setStation(st) { if (sn.st === st) return; sn.st = st; parts.length = 0; $('#float')?.replaceChildren(); pop(600, 0.08); renderPanel(); }
  // 海豹
  function sealStart() {
    const S = sn.seal; if (S.phase === 'swim' || S.phase === 'wait' || S.phase === 'track') return;
    ac(); if (S.done >= 3 && S.phase === 'ready') S.r = 0;
    S.pts = M.fishTrail(S.r); S.t = 0; S.phase = 'swim'; S.x = -400; S.y = S.pts[0].y; S.tx = S.x; S.ty = S.y; S.sig = 0; S.off = 0; S.why = '';
    burst('lowpass', 800, 200, 0.6, 0.08); renderPanel();
  }
  function sealNext() { const S = sn.seal; if (S.phase !== 'caught') return; S.r = (S.r + 1) % 3; S.phase = 'ready'; sealStart(); }
  function sealRetry() { const S = sn.seal; if (S.phase !== 'lost') return; S.phase = 'ready'; sealStart(); }
  const OFF_LOST = 1.5, OFF_NEAR = 0.3, SEAL_V = 180;
  function stepSeal(dt) {
    const S = sn.seal;
    if (S.phase === 'ready' || S.phase === 'caught' || S.phase === 'lost') return;
    S.t += dt;
    const R = M.SEAL_ROUNDS[S.r], end = S.pts[S.pts.length - 1];
    if (S.phase === 'swim' && S.t >= 2) { S.phase = R.wait > 0 ? 'wait' : 'track'; renderPanel(); if (S.phase === 'track') pop(700, 0.08); }
    if (S.phase === 'wait' && S.t >= 2 + R.wait) { S.phase = 'track'; renderPanel(); pop(700, 0.08); }
    if (S.phase !== 'track') return;
    if (S.auto) { let k = 0; while (k < S.pts.length - 1 && Math.hypot(S.pts[k].x - S.x, S.pts[k].y - S.y) < 90 || (k < S.pts.length - 1 && S.pts[k].x < S.x)) k++; S.tx = S.pts[k].x; S.ty = S.pts[k].y; }
    const dx = S.tx - S.x, dy = S.ty - S.y, d = Math.hypot(dx, dy), v = SEAL_V * dt;
    if (d > 1) { S.x += dx / d * Math.min(v, d); S.y += dy / d * Math.min(v, d); S.ang = Math.atan2(dy, dx); }
    S.x = clamp(S.x, -480, 480); S.y = clamp(S.y, -290, 290);
    S.sig = M.whiskerSignal(S.pts, S.t, S.x + Math.cos(S.ang || 0) * 60, S.y + Math.sin(S.ang || 0) * 60);
    S.tick += dt * (1.5 + S.sig * 16); if (S.tick > 1) { S.tick = 0; tone('sine', 500 + S.sig * 700, 400 + S.sig * 500, 0.05, 0.03 + S.sig * 0.05); }
    // 離足跡太遠（鬍鬚完全感覺不到）太久就迷路：只能靠鬍鬚，不能直接游到終點
    const near = S.sig / Math.exp(-Math.max(0, S.t - 2) / M.TRAIL_TAU);
    S.off = near < OFF_NEAR ? (S.off || 0) + dt : Math.max(0, (S.off || 0) - dt * 2);
    if (Math.hypot(end.x - S.x, end.y - S.y) < 70) {
      S.phase = 'caught'; S.done = Math.min(3, S.done + 1);
      confetti(end.x, end.y, 40); fanfare(); floatText(T('🐟 追到了！', '🐟 Got it!'), end.x, end.y - 60, true);
      if (S.done >= 3 && !senseDone.seal) { senseDone.seal = true; save('kidsci-foxfur-sense', senseDone); unlock('seal'); }
      renderPanel();
    } else if (S.t > M.TRAIL_LOST || S.off > OFF_LOST) { S.phase = 'lost'; S.why = S.off > OFF_LOST ? 'off' : 'time'; sadTrombone(); buzz([60, 40, 60]); floatText(S.why === 'off' ? T('❓ 迷路了！', '❓ Lost!') : T('足跡散掉了……', 'The trail faded…'), 0, -100, true); renderPanel(); }
  }
  function drawSeal() {
    const S = sn.seal, R = M.SEAL_ROUNDS[S.r];
    sky('#0b4a5a', '#0a3445', '#061e2b');
    // 光線和水草
    ctx.fillStyle = 'rgba(160,230,255,.05)'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-400 + k * 200, -320); ctx.lineTo(-330 + k * 200, -320); ctx.lineTo(-200 + k * 200 + Math.sin(time + k) * 30, 320); ctx.lineTo(-300 + k * 200, 320); ctx.fill(); }
    ctx.strokeStyle = '#1f6b4a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (let k = 0; k < 9; k++) { const bx = -470 + k * 120; ctx.beginPath(); ctx.moveTo(bx, 320); ctx.quadraticCurveTo(bx + Math.sin(time + k) * 25, 260, bx + Math.sin(time * 1.3 + k) * 15, 200 - (k % 3) * 25); ctx.stroke(); }
    const end = S.pts[S.pts.length - 1];
    if (S.phase === 'caught' || S.phase === 'lost') { ctx.fillStyle = '#3a4a52'; ctx.beginPath(); ctx.ellipse(end.x + 40, end.y + 30, 70, 45, 0, 0, 7); ctx.fill(); }
    // 魚游過：看得到魚；之後只剩看不見的水流（只有揭曉時畫出來）
    if (S.phase === 'swim') {
      const f = clamp(S.t / 2, 0, 1), k = Math.min(S.pts.length - 1, Math.floor(f * (S.pts.length - 1))), p = S.pts[k];
      for (let q = Math.max(0, k - 12); q < k; q++) { const o = S.pts[q]; ctx.strokeStyle = `rgba(200,240,255,${0.5 * (q - k + 12) / 12})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(o.x, o.y + Math.sin(q) * 6, 8 + (k - q) * 1.5, 0, 7); ctx.stroke(); }
      label('🐟', p.x, p.y, { size: narrow ? 20 : 30 });
    }
    if (S.phase === 'caught' || S.phase === 'lost') {
      ctx.strokeStyle = 'rgba(255,211,77,.6)'; ctx.lineWidth = 4; ctx.setLineDash([10, 10]); ctx.beginPath(); S.pts.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); ctx.setLineDash([]);
      if (S.phase === 'caught') label('🐟', end.x + 20, end.y - 10, { size: narrow ? 20 : 30 });
    }
    if (S.phase === 'wait') label(T(`魚已經游走 ${Math.floor(S.t - 2)} 秒……水流還在`, `The fish left ${Math.floor(S.t - 2)} s ago… the water still remembers`), 0, -150, { size: narrow ? 13 : 17, color: '#cfefff' });
    // 海豹（眼睛蒙起來）
    const a = S.ang || 0;
    ctx.save(); ctx.translate(S.x, S.y); ctx.rotate(a);
    ctx.fillStyle = '#8a8f96'; ctx.beginPath(); ctx.ellipse(-50, 0, 70, 32, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-115, 0); ctx.lineTo(-150, -22); ctx.lineTo(-150, 22); ctx.fill();
    ctx.fillStyle = '#9ba1a8'; ctx.beginPath(); ctx.arc(20, -4, 30, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a5f66'; for (const [dx, dy] of [[-60, -12], [-30, 10], [-80, 8]]) { ctx.beginPath(); ctx.arc(dx, dy, 4, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ff8a3d'; ctx.fillRect(4, -24, 36, 12);   // 蒙眼布
    ctx.fillStyle = '#2b2f36'; ctx.beginPath(); ctx.arc(48, 2, 6, 0, 7); ctx.fill();
    const amp = 2 + S.sig * 16;
    ctx.strokeStyle = S.sig > 0.25 ? '#fff3b0' : '#e8eef4'; ctx.lineWidth = 2;
    for (let q = 0; q < 6; q++) { const sy0 = -8 + q * 4, side = q < 3 ? -1 : 1; ctx.beginPath(); ctx.moveTo(44, sy0 + 6); for (let z = 1; z <= 8; z++) { const xx = 44 + z * 6, yy = sy0 + 6 + side * z * 2.2 + Math.sin(time * 30 + q + z) * amp * (z / 8) + Math.sin(z * 2) * 1.2; ctx.lineTo(xx, yy); } ctx.stroke(); }
    ctx.restore();
    if (S.phase === 'track' && S.off > 0.3) label(T(`❓ 感覺不到水流！${Math.max(0, OFF_LOST - S.off).toFixed(1)}`, `❓ No water trail! ${Math.max(0, OFF_LOST - S.off).toFixed(1)}`), S.x, S.y - 70, { size: narrow ? 13 : 16, color: '#ff9a7a' });
    if (S.phase === 'track' && !S.drag && !S.auto) label(T('👆 按住拖著海豹游', '👆 Press and drag to steer'), S.x, S.y + 70, { size: narrow ? 12 : 14, color: '#cfefff' });
    drawParts();
    slabel(T(`🦭 第 ${S.r + 1} 條足跡 / 3${R.wait ? ` · 魚走了 ${R.wait} 秒才放海豹` : ''}`, `🦭 Trail ${S.r + 1} / 3${R.wait ? ` · seal released ${R.wait} s later` : ''}`), cw / 2, 18, { size: narrow ? 12.5 : 15 });
    slabel(T('海豹的眼睛被蒙住了，只能靠鬍鬚', 'The seal is blindfolded: whiskers only'), cw / 2, 38, { size: 12, color: '#fff3d6' });
    // 鬍鬚訊號
    screen();
    const sf = clamp(S.sig, 0, 1), sc = sf > 0.4 ? '#ffd34d' : sf > 0.15 ? '#9fe3b4' : '#4d7093';
    if (narrow) {
      // 手機：橫的，放在標題下面，不擋住海豹
      const w = Math.min(200, cw - 120), x0 = (cw - w) / 2, y0 = 50;
      ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0 - 58, y0, w + 98, 22, 11); ctx.fill();
      ctx.fillStyle = '#0b1626'; ctx.fillRect(x0, y0 + 7, w, 8); ctx.fillStyle = sc; ctx.fillRect(x0, y0 + 7, w * sf, 8);
      ctx.font = `700 11px ${FONT}`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#c6d3e0'; ctx.fillText(T('鬍鬚', 'Whisker'), x0 - 6, y0 + 11);
      ctx.font = `800 12px ${FONT}`; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText(`${Math.round(sf * 100)}`, x0 + w + 6, y0 + 11);
    } else {
      const x0 = 8, y0 = 54, w = 70, h = clamp(ch * 0.26, 70, 170), bw = 26, bx = x0 + (w - bw) / 2, by = y0 + 26;
      ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 54, 12); ctx.fill();
      ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, by, bw, h);
      ctx.fillStyle = sc; ctx.fillRect(bx, by + h - sf * h, bw, sf * h);
      ctx.font = `800 14.5px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(`${Math.round(sf * 100)}`, x0 + w / 2, y0 + 13);
      ctx.font = `700 12px ${FONT}`; ctx.fillStyle = '#c6d3e0'; ctx.fillText(T('鬍鬚', 'Whisker'), x0 + w / 2, by + h + 14);
    }
    if (S.phase === 'track' || S.phase === 'wait') progressBar(1 - clamp((S.t) / M.TRAIL_LOST, 0, 1), '⌛', '');
    world();
  }
  // 夜裡的眼睛／紫外光
  function stepEyes(dt) {
    const E = sn.eyes;
    const list = E.mode === 'torch' ? M.EYES : M.GLOWS, got = E.mode === 'torch' ? E.found : E.glows;
    E.dwell = E.dwell || {};
    for (const e of list) {
      if (got.includes(e.id)) continue;
      const on = Math.hypot(e.x - E.bx, e.y - E.by) < M.BEAM * 0.75;
      E.dwell[e.id] = on ? (E.dwell[e.id] || 0) + dt : Math.max(0, (E.dwell[e.id] || 0) - dt * 2);
      if (E.dwell[e.id] >= 0.6) {
        got.push(e.id); ding(); buzz(30);
        const X = E.mode === 'torch' ? EYE_TEXT[e.id] : GLOW_TEXT[e.id];
        floatText(`${X.ico} ${L(X.name)}`, e.x, e.y - 70);
        for (let i = 0; i < 16; i++) puff(e.x, e.y, rnd(-80, 80), rnd(-80, 40), 'spark', rnd(2, 4), rnd(0.4, 0.8), e.col);
        if (E.mode === 'torch' && got.length >= M.EYES.length) { fanfare(); if (!senseDone.eyes) { senseDone.eyes = true; save('kidsci-foxfur-sense', senseDone); } }
        if (E.mode === 'uv' && got.length >= M.GLOWS.length) { fanfare(); confetti(0, 0, 40); if (!senseDone.glow) { senseDone.glow = true; save('kidsci-foxfur-sense', senseDone); unlock('glow'); } }
        renderPanel();
      }
    }
    if (E.mode === 'torch' && !E.person && Math.hypot(M.PERSON.x - E.bx, M.PERSON.y - E.by) < M.BEAM * 0.6) { E.personT = (E.personT || 0) + dt; if (E.personT > 0.6) { E.person = true; floatText(T('人的眼睛不會這樣發光', 'Human eyes do not shine like that'), M.PERSON.x - 60, M.PERSON.y - 90); renderPanel(); } }
  }
  function toUV() { const E = sn.eyes; if (E.found.length < M.EYES.length) return; E.mode = 'uv'; E.bx = 0; E.by = 0; pop(500, 0.1); renderPanel(); }
  function toTorch() { sn.eyes.mode = 'torch'; pop(600, 0.08); renderPanel(); }
  function drawEyes() {
    const E = sn.eyes, uv = E.mode === 'uv';
    if (!uv) {
      sky('#060b16', '#0b1626', '#101c22');
      stars(0.7, 0.35);
      ctx.fillStyle = '#0e1a14'; for (let k = 0; k < 8; k++) { const tx = -480 + k * 135; ctx.beginPath(); ctx.moveTo(tx, 320); ctx.lineTo(tx + 50, -180 - (k % 3) * 50); ctx.lineTo(tx + 100, 320); ctx.fill(); }
      ctx.fillStyle = '#13241b'; for (let k = 0; k < 10; k++) { ctx.beginPath(); ctx.ellipse(-470 + k * 105, 230 + (k % 2) * 30, 90, 60, 0, 0, 7); ctx.fill(); }
    } else {
      sky('#0d0716', '#160c25', '#1d1030');
      ctx.fillStyle = '#3a2618'; ctx.fillRect(-470, -260, 940, 540);
      ctx.fillStyle = '#24160d'; for (let r = 0; r < 3; r++) ctx.fillRect(-450, -240 + r * 175, 900, 155);
      ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 6; ctx.strokeRect(-470, -260, 940, 540);
      label(T('博物館的標本櫃', 'Museum specimen cabinet'), 0, -290, { size: narrow ? 12 : 14, color: '#e8d6ff' });
    }
    // 動物的身體（照到才看得到一點點）
    const list = uv ? M.GLOWS : M.EYES, got = uv ? E.glows : E.found;
    for (const e of list) {
      const d = Math.hypot(e.x - E.bx, e.y - E.by), lit = d < M.BEAM, k = clamp(1 - d / M.BEAM, 0, 1);
      if (uv) {
        ctx.fillStyle = '#6b4c34'; ctx.beginPath(); ctx.ellipse(e.x, e.y, 70, 30, 0, 0, 7); ctx.fill();
        if (e.id === 'platypus') { ctx.fillStyle = '#4a3a2a'; ctx.beginPath(); ctx.ellipse(e.x + 80, e.y, 30, 12, 0, 0, 7); ctx.fill(); }
        if (lit || got.includes(e.id)) { const a = got.includes(e.id) ? 0.85 : k; ctx.save(); ctx.shadowColor = e.col; ctx.shadowBlur = 30; ctx.fillStyle = e.col; ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(e.x, e.y, 66, 27, 0, 0, 7); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
        if (got.includes(e.id)) label(`${GLOW_TEXT[e.id].ico} ✓`, e.x, e.y - 50, { size: narrow ? 13 : 16 });
      } else {
        const s = e.size;
        if (lit || got.includes(e.id)) {
          const a = got.includes(e.id) ? 1 : 0.4 + 0.6 * k;
          ctx.save(); ctx.shadowColor = e.col; ctx.shadowBlur = 22; ctx.fillStyle = e.col; ctx.globalAlpha = a;
          for (const dx of [-14, 14]) { ctx.beginPath(); ctx.ellipse(e.x + dx * s, e.y, 7 * s, 5.5 * s, 0, 0, 7); ctx.fill(); }
          ctx.restore(); ctx.globalAlpha = 1;
        }
        if (got.includes(e.id)) label(`${EYE_TEXT[e.id].ico} ✓`, e.x, e.y - 34, { size: narrow ? 13 : 16 });
      }
    }
    if (!uv) { ctx.fillStyle = '#1d2a33'; const p = M.PERSON; ctx.beginPath(); ctx.arc(p.x, p.y - 40, 26, 0, 7); ctx.fill(); ctx.fillRect(p.x - 26, p.y - 14, 52, 120); ctx.fillStyle = '#ffffff22'; ctx.beginPath(); ctx.arc(p.x - 8, p.y - 42, 3, 0, 7); ctx.arc(p.x + 8, p.y - 42, 3, 0, 7); ctx.fill(); }
    // 黑暗：手電筒照到的地方才亮
    screen();
    ctx.save();
    const bx = sx(E.bx), by = sy(E.by), br = M.BEAM * cam.s * 1.1;
    const g = ctx.createRadialGradient(bx, by, br * 0.2, bx, by, br);
    g.addColorStop(0, uv ? 'rgba(150,60,255,0.0)' : 'rgba(255,240,200,0.0)'); g.addColorStop(1, uv ? 'rgba(8,3,16,0.86)' : 'rgba(3,6,12,0.88)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    if (uv) { ctx.fillStyle = 'rgba(140,70,255,.12)'; ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fill(); }
    ctx.restore();
    world();
    // 發光的東西畫在黑暗上面（眼睛和螢光本來就亮）
    for (const e of list) {
      if (!got.includes(e.id) && Math.hypot(e.x - E.bx, e.y - E.by) >= M.BEAM) continue;
      if (uv) {
        const a = got.includes(e.id) ? 0.9 : clamp(1 - Math.hypot(e.x - E.bx, e.y - E.by) / M.BEAM, 0, 1);
        ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = e.col; ctx.shadowBlur = 26; ctx.fillStyle = e.col;
        ctx.beginPath(); ctx.ellipse(e.x, e.y, 62, 24, 0, 0, 7); ctx.fill(); ctx.restore();
        label(GLOW_TEXT[e.id].ico, e.x, e.y, { size: narrow ? 22 : 32 });
        continue;
      }
      ctx.save(); ctx.shadowColor = e.col; ctx.shadowBlur = 18; ctx.fillStyle = e.col;
      for (const dx of [-14, 14]) { ctx.beginPath(); ctx.ellipse(e.x + dx * e.size, e.y, 6 * e.size, 4.5 * e.size, 0, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    for (const e of list) { const dw = (E.dwell || {})[e.id] || 0; if (dw > 0 && !got.includes(e.id)) { ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(e.x, e.y, uv ? 78 : 40, -Math.PI / 2, -Math.PI / 2 + (dw / 0.6) * 6.283); ctx.stroke(); } }
    label(uv ? '🟣' : '🔦', E.bx + 40, E.by + 40, { size: narrow ? 16 : 22 });
    drawParts();
    slabel(uv ? T(`🟣 紫外光燈：${E.glows.length} / ${M.GLOWS.length}`, `🟣 UV lamp: ${E.glows.length} / ${M.GLOWS.length}`) : T(`🔦 照出發光的眼睛：${E.found.length} / ${M.EYES.length}`, `🔦 Find shining eyes: ${E.found.length} / ${M.EYES.length}`), cw / 2, 18, { size: narrow ? 13 : 15 });
    slabel(T('拖著燈慢慢照，照住 0.6 秒', 'Drag the lamp slowly and hold it there'), cw / 2, 38, { size: 12, color: '#fff3d6' });
  }
  // 牙齒
  function pickTooth(t) {
    const Q = sn.teeth; if (Q.picked || Q.q >= M.FOODS.length) return;
    ac(); const f = M.FOODS[Q.q];
    if (t === f.ans) {
      Q.picked = t; Q.wrong = null; Q.t = 0; ding();
      if (t === 'cut') { tone('square', 900, 400, 0.08, 0.06, 0.3); tone('square', 900, 400, 0.08, 0.06, 0.6); }
      else if (t === 'grind') { burst('bandpass', 600, 300, 0.9, 0.1, 0.2); }
      else for (let i = 0; i < 5; i++) tone('triangle', 1200, 700, 0.05, 0.06, 0.2 + i * 0.12);
    } else { Q.wrong = t; Q.t = 0; tone('sine', 300, 180, 0.3, 0.12); shake = 0.3; buzz(60); }
    renderPanel();
  }
  function nextFood() {
    const Q = sn.teeth; if (!Q.picked) return;
    Q.q++; Q.picked = null; Q.wrong = null; Q.t = 0;
    if (Q.q >= M.FOODS.length) { Q.done = true; fanfare(); confetti(0, 0, 40); if (!senseDone.teeth) { senseDone.teeth = true; save('kidsci-foxfur-sense', senseDone); unlock('beaver'); } }
    pop(600, 0.08); renderPanel();
  }
  function teethAgain() { Object.assign(sn.teeth, { q: 0, picked: null, wrong: null, t: 0 }); renderPanel(); }
  function jaw(x, y, k, kind, close) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = '#e88a8a'; ctx.fillRect(-120, -90, 240, 30); ctx.fillRect(-120, 60, 240, 30);
    ctx.fillStyle = '#fbf6ea'; ctx.strokeStyle = '#c8b89a'; ctx.lineWidth = 2;
    const gap = 60 * (1 - close);
    if (kind === 'cut') {
      for (let q = 0; q < 5; q++) { const tx = -100 + q * 45; ctx.beginPath(); ctx.moveTo(tx, -60); ctx.lineTo(tx + 20, -60 + 40 + (30 - gap / 2)); ctx.lineTo(tx + 40, -60); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(tx + 12, 60); ctx.lineTo(tx + 32, 60 - 40 - (30 - gap / 2)); ctx.lineTo(tx + 52, 60); ctx.fill(); ctx.stroke(); }
    } else if (kind === 'grind') {
      const sh = Math.sin(time * 14) * 14 * close;
      for (let q = 0; q < 4; q++) { ctx.beginPath(); ctx.roundRect(-110 + q * 56 + sh, -60, 50, 34 + (30 - gap / 2), 8); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(-110 + q * 56 - sh, 26 - (30 - gap / 2), 50, 34 + (30 - gap / 2), 8); ctx.fill(); ctx.stroke(); }
    } else {
      ctx.fillStyle = '#e8832c'; ctx.beginPath(); ctx.roundRect(-30, -60, 28, 70 + (30 - gap / 2), 6); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(2, -60, 28, 70 + (30 - gap / 2), 6); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-26, 0 - (30 - gap / 2), 24, 60 + (30 - gap / 2), 6); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.roundRect(2, 0 - (30 - gap / 2), 24, 60 + (30 - gap / 2), 6); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(60, -80); ctx.lineTo(60, -20); ctx.stroke(); ctx.beginPath(); ctx.moveTo(50, -32); ctx.lineTo(60, -18); ctx.lineTo(70, -32); ctx.stroke();
    }
    ctx.restore();
  }
  function stepTeeth(dt) {
    const Q = sn.teeth; Q.t += dt;
    if (Q.picked && Q.t > 0.25 && Q.t < 1.4 && Math.random() < dt * 25) {
      const col = Q.picked === 'gnaw' ? '#c98a4a' : Q.picked === 'grind' ? '#7fbf5a' : '#c0504a';
      puff(rnd(-60, 60), rnd(-20, 20), rnd(-160, 160), rnd(-200, -60), 'chip', rnd(4, 8), rnd(0.5, 1), col);
    }
  }
  function drawTeeth() {
    const Q = sn.teeth;
    sky('#1b2540', '#233256', '#2c2a48');
    const done = Q.q >= M.FOODS.length;
    if (done) {
      label('✂️  🪨  🦫', 0, -40, { size: narrow ? 30 : 54 });
      label(T('三種牙齒都認識了！', 'You know all three kinds of teeth!'), 0, 60, { size: narrow ? 15 : 20, color: '#ffe08a' });
    } else {
      const f = M.FOODS[Q.q], F = FOOD_TEXT[f.id];
      if (Q.picked) {
        const close = clamp(Math.abs(Math.sin(Q.t * 5)), 0, 1);
        jaw(0, 0, narrow ? 1.2 : 1.4, Q.picked, close);
        if (Q.t < 0.9) label(F.ico, 0, 0, { size: narrow ? 30 : 46 });
        label(`${TOOTH_TEXT[Q.picked].ico} ${L(TOOTH_TEXT[Q.picked].name)}`, 0, -200, { size: narrow ? 15 : 20, color: '#ffe08a' });
      } else {
        label(F.ico, 0, -10, { size: narrow ? 48 : 80 });
        label(L(F.name), 0, 110, { size: narrow ? 15 : 20 });
        if (Q.wrong) label('❌', 90, -60, { size: narrow ? 26 : 40 });
      }
    }
    drawParts();
    slabel(T(`🦷 幫食物配牙齒：${Math.min(Q.q, M.FOODS.length)} / ${M.FOODS.length}`, `🦷 Match the teeth: ${Math.min(Q.q, M.FOODS.length)} / ${M.FOODS.length}`), cw / 2, 18, { size: narrow ? 13 : 15 });
  }
  function stepSense(dt) {
    stepParts(dt, 40);
    if (sn.st === 'seal') stepSeal(dt); else if (sn.st === 'eyes') stepEyes(dt); else stepTeeth(dt);
    updateSense();
  }
  function drawSense() { if (sn.st === 'seal') drawSeal(); else if (sn.st === 'eyes') drawEyes(); else drawTeeth(); }

  // ---------- 版面 ----------
  function winterTalk() {
    const l = lvNow(), s = cg.s, id = l.id;
    if (cg.stage === 'ready') return L(READY[id]);
    if (cg.stage === 'win') return cg.demo ? (isFox() ? T('看到了嗎？<b>暴風雪來就縮成一團、水坑前跳、聞到味道就挖。</b>換你試試看！', 'See? <b>Curl up for blizzards, jump the puddles, dig where you smell eggs.</b> Your turn!') : T('看到了嗎？<b>秋天吃胖、冬天一直按住，快結冰才放開一下。</b>換你試試看！', 'See? <b>Eat in autumn, keep holding in winter, and let go only when you are about to freeze.</b> Your turn!')) : L(CLEAR[id]);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${L(FIX[cg.result])}${cg.fresh === 'fur' ? T(' 你拿到一張<b>紀錄卡</b>：毛不會自己發熱！', ' You got a <b>record card</b>: fur makes no heat!') : ''}`;
    if (cg.demo) return isFox() ? T('看隊長示範：<b>暴風雪來就縮成一團，水坑前跳，聞到味道就挖。</b>', 'Watch the Captain: <b>curl up for blizzards, jump the puddles, dig where you smell eggs.</b>') : T('看隊長示範：<b>秋天在金圈吃，冬天按住讓體溫降下來。</b>', 'Watch the Captain: <b>eat at the gold ring in autumn, hold to cool down in winter.</b>');
    if (isFox()) {
      const soon = M.gustIn(cg.lv, s.t);
      if (s.wind > 0.05 || soon < 2.4) return s.curl ? T('縮好了！毛蓬起來，<b>空氣層</b>把熱留住，散掉的熱（橘色箭頭）變少了。<b>等風停</b>再放開。', 'Curled up! The fluffed fur holds a <b>layer of air</b>, so less heat escapes (orange arrows). <b>Wait for the wind to stop</b>, then let go.') : T('<b>暴風雪來了！快按住「🧶 縮成一團」！</b>', '<b>Blizzard coming! Hold “🧶 Curl up” now!</b>');
      if (s.wet > 0.3) return T('<b>毛濕了！</b>水把毛裡的空氣擠掉，熱跑得好快。邊跑邊把水甩乾，別再踩到水坑。', '<b>Wet fur!</b> Water squeezed out the air, so heat pours out. Shake it dry as you run and avoid more puddles.');
      const kind = M.actionKind(s, cg.lv);
      if (kind === 'leap') return T('前面有<b>水坑</b>！弧線變<b>綠色</b>的時候按「🦘 跳」。', 'A <b>puddle</b> ahead! Press “🦘 Jump” when the arc turns <b>green</b>.');
      if (l.caches.some((c, k) => !s.taken.includes(k) && c - s.x < 2.5 && c - s.x > -M.REACH)) return T('聞到了！北極狐夏天會把<b>蛋</b>藏起來，冬天再挖出來吃。鼻子在<b>金圈</b>上就按「🥚 挖」！', 'Sniff! Arctic foxes hide <b>eggs</b> in summer and dig them up in winter. Press “🥚 Dig” when your nose is over the <b>gold ring</b>!');
      if (s.E < 30) return T('<b>能量快沒了！</b>毛不會自己發熱，身體要燒能量。找藏起來的蛋！', '<b>Energy is low!</b> Fur makes no heat, the body burns energy. Find the hidden eggs!');
      return T('跑回雪窩！看左上角的<b>能量</b>和<b>體溫</b>，橘色箭頭是<b>跑掉的熱</b>。', 'Run home! Watch your <b>energy</b> and <b>body temperature</b> at the top left. The orange arrows are <b>heat escaping</b>.');
    }
    if (s.phase === 'autumn') return T('秋天要<b>吃胖</b>：食物滾到<b>金圈</b>的時候點「🌰 吃」（太早點會噎一下）。脂肪就是冬天的電池！', 'Autumn is for <b>fattening up</b>: tap “🌰 Eat” when food reaches the <b>gold ring</b> (too early and you choke for a moment). Fat is your winter battery!');
    if (s.pause > 0) return T('<b>冬天來了！</b>準備<b>按住「💤 冬眠」</b>。', '<b>Winter is here!</b> Get ready to <b>hold “💤 Hibernate”</b>.');
    if (s.mode === 'arousal') return T('<b>⏰ 醒來一下！</b>從冰冷暖到 37 °C，用掉好多脂肪。冬眠動物一個冬天要醒來好多次，科學家還在研究為什麼一定要醒。', '<b>⏰ Waking up!</b> Warming from cold to 37 °C uses lots of fat. Hibernators wake many times each winter, and scientists are still working out exactly why they must.');
    if (s.mode === 'awake') return s.awakeLeft > 0 ? T('醒著的時候體溫 37 °C，<b>好花脂肪</b>。等一下再按住睡回去。', 'Awake at 37 °C <b>burns lots of fat</b>. In a moment, hold to go back to sleep.') : T('<b>醒著好花力氣！按住「💤 冬眠」</b>讓體溫降下來。', '<b>Being awake is expensive! Hold “💤 Hibernate”</b> to cool down.');
    if (l.freeze !== null && s.Tb < l.freeze + 0.8) return T('<b>🧊 快結冰了！放開一下</b>，讓身體發一點熱，再按住。', '<b>🧊 Nearly frozen! Let go for a moment</b> to make a little heat, then hold again.');
    if (!((cg.demo || cg.auto) ? cg.input.hold : holding())) return T('放開的時候身體在<b>發熱</b>，脂肪用得快。暖到 30 °C 就會整個醒過來！', 'While you let go your body is <b>making heat</b> and burning fat. Reach 30 °C and you wake right up!');
    if (s.Tb < 0) return T('<b>0 °C 以下也沒結冰！</b>北極地松鼠就是這樣省電的。盯著紅線！', '<b>Below 0 °C and still not frozen!</b> That is how Arctic ground squirrels save energy. Watch the red line!');
    if (id === 'dormouse' && s.Ta > 8) return T('冬天突然變暖了！洞裡暖，體溫降不下去，<b>睡醒鬧鐘走得好快</b>，會醒更多次。', 'A warm spell! The nest is warm, you cannot cool down, and <b>the wake-up clock runs fast</b>, so you wake more often.');
    if (s.W > 0.8) return T('<b>⏰ 鬧鐘快響了</b>，等一下會醒來一次。體溫越低，可以睡越久。', '<b>⏰ The alarm is about to ring</b>: you will wake for a moment. The colder you are, the longer you can sleep.');
    return T('很好！體溫降下來，<b>用的脂肪少好多</b>。體溫越低，<b>睡醒鬧鐘</b>走得越慢。', 'Great! You have cooled down and <b>use far less fat</b>. The colder you are, the slower the <b>wake-up clock</b> runs.');
  }
  function senseTalk() {
    if (sn.st === 'seal') {
      const S = sn.seal;
      if (S.phase === 'ready') return T('海豹的鬍鬚超級靈敏！魚游過去以後，水還會亂轉一陣子。<b>先放魚游過去</b>，再遮住海豹的眼睛，用<b>鬍鬚</b>追。', 'Seal whiskers are super sensitive! After a fish swims by, the water keeps swirling for a while. <b>Let the fish swim first</b>, then blindfold the seal and track it with its <b>whiskers</b>.');
      if (S.phase === 'swim') return T('看！魚游過去了，留下一條看不見的<b>水流足跡</b>。', 'Look! The fish swam past and left an invisible <b>water trail</b>.');
      if (S.phase === 'wait') return T('魚已經走了……可是<b>水流還記得</b>牠游過的路。', 'The fish has gone… but the <b>water still remembers</b> its path.');
      if (S.phase === 'track') return S.sig > 0.35 ? T('<b>鬍鬚抖得好厲害！</b>足跡就在這裡，順著它游！', '<b>The whiskers are buzzing!</b> The trail is right here: follow it!') : T('按住拖著海豹游。<b>鬍鬚抖得越厲害、聲音越快</b>，就越接近足跡。越早出發的路段越弱喔！', 'Press and drag to steer. <b>The more the whiskers shake and the faster the beeps</b>, the closer you are. The oldest part of the trail is the weakest!');
      if (S.phase === 'caught') return S.done >= 3 ? T('<b>三條魚都追到了！</b>2001 年科學家就是這樣測的：蒙住眼睛的海豹跟著小潛艇的水流追過去。鬍鬚不會發出聲音，它是「感覺」水流，跟聲納不一樣。', '<b>All three fish caught!</b> Scientists tested this in 2001: blindfolded seals followed a mini-submarine\'s water trail. Whiskers make no sound: they feel the water, which is different from sonar.') : T('<b>追到了！</b>下一條足跡更舊、更彎，水流也更弱。', '<b>Got it!</b> The next trail is older, twistier and weaker.');
      if (S.why === 'off') return T('<b>迷路了！</b>海豹游離足跡太遠，鬍鬚一點水流都感覺不到。牠看不到魚，只能<b>沿著鬍鬚最抖的地方</b>游，抖得變弱就往旁邊找回來。', '<b>Lost!</b> The seal swam too far from the trail and its whiskers felt nothing. It cannot see the fish, so it must <b>follow where the whiskers shake most</b>; when the shaking fades, search sideways to find it again.');
      return T('<b>足跡散掉了。</b>水流慢慢變弱，太久就感覺不到。游快一點，跟著鬍鬚最抖的方向！', '<b>The trail faded.</b> The swirls weaken over time and eventually vanish. Go faster and follow where the whiskers shake most!');
    }
    if (sn.st === 'eyes') {
      const E = sn.eyes;
      if (E.mode === 'uv') return E.glows.length >= M.GLOWS.length ? T('<b>三個都找到了！</b>這些標本在紫外光下會發出螢光。很多哺乳動物都會，可是<b>為什麼、有沒有用，科學家還不知道</b>。⚠️ 紫外線燈不要照人或動物的眼睛。', '<b>All three found!</b> These specimens fluoresce under UV light. Many mammals do, but <b>why, and whether it matters, is still unknown</b>. ⚠️ Never shine a UV lamp into anyone\'s eyes.') : T('科學家用<b>紫外光燈</b>照博物館的標本，棕色的毛竟然發光了！拖著燈找找看哪些會發光。', 'Scientists shone a <b>UV lamp</b> on museum specimens and brown fur started to glow! Drag the lamp to find which ones glow.');
      if (E.found.length >= M.EYES.length) return T('<b>四雙眼睛都找到了！</b>牠們眼睛後面有一層像鏡子的<b>脈絡膜毯</b>：沒被接住的光反彈回去再用一次，夜裡看得更清楚，手電筒一照就發光。人沒有這一層。', '<b>All four pairs found!</b> Behind their retinas is a mirror-like layer, the <b>tapetum lucidum</b>: light that was missed bounces back for a second chance, so they see better at night, and their eyes shine in torchlight. People do not have it.');
      if (E.person) return T('那是露營的人：<b>人的眼睛沒有反光層</b>，不會這樣發光。繼續找動物！', 'That is a camper: <b>human eyes have no mirror layer</b>, so they do not shine like that. Keep looking for animals!');
      return T('晚上的樹林好黑！拖著<b>手電筒</b>慢慢照，看到<b>發光的眼睛</b>就照住它。', 'The woods are so dark! Drag the <b>torch</b> slowly; when you see <b>shining eyes</b>, keep the light on them.');
    }
    const Q = sn.teeth;
    if (Q.q >= M.FOODS.length) return T('<b>全部配對好了！</b>吃肉的用剪刀牙剪、吃草的用磨盤牙磨、齧齒類的門牙一輩子都在長，要一直啃。我們人類兩種都有一點：前面切、後面磨。', '<b>All matched!</b> Meat-eaters slice with scissor teeth, grass-eaters grind, and rodents\' front teeth grow all their lives so they must keep gnawing. People have a bit of both: cut at the front, grind at the back.');
    const f = M.FOODS[Q.q];
    if (Q.picked) { const X = TOOTH_TEXT[Q.picked]; return T(`<b>答對了！</b>${L(X.name)}（${L(X.who)}）：${L(X.how)}。`, `<b>Right!</b> ${L(X.name)} (${L(X.who)}): ${L(X.how)}.`); }
    if (Q.wrong) return L(WRONG_TOOTH[f.id]);
    return T(`這是<b>${L(FOOD_TEXT[f.id].name)}</b>，要用哪一種牙齒？`, `This is <b>${L(FOOD_TEXT[f.id].name).toLowerCase()}</b>. Which teeth work best?`);
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('哺乳動物紀錄卡', 'Mammal record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function starRules() {
    const l = lvNow(), s = cg.s;
    if (isFox()) return T(`★ 回到雪窩　★ 能量還有 50 以上（${Math.round(s.E)}）　★ 體溫一直在 37 °C 以上（最低 ${fmt(s.minTb)}）`, `★ Reach the den　★ Energy 50 or more (${Math.round(s.E)})　★ Body always above 37 °C (lowest ${fmt(s.minTb)})`);
    return T(`★ 春天醒來　★ 脂肪還剩 12 以上（${Math.round(s.F)}）　★ 醒來不超過 ${l.par} 次（${s.arousals} 次）`, `★ Wake in spring　★ 12 or more fat left (${Math.round(s.F)})　★ Wake ${l.par} times or fewer (${s.arousals})`);
  }
  const eyeSvg = () => `<figure class="eyefig"><svg viewBox="0 0 220 120" role="img" aria-label="${T('眼睛剖面：光穿過視網膜，被後面的脈絡膜毯反射回來', 'Eye cross-section: light passes the retina and bounces off the tapetum behind it')}">
      <circle cx="120" cy="60" r="52" fill="#1d2a3a" stroke="#c6d3e0" stroke-width="3"/><ellipse cx="70" cy="60" rx="9" ry="22" fill="#94dfe1" opacity=".7"/>
      <path d="M150 18 A52 52 0 0 1 150 102" fill="none" stroke="#ed9fba" stroke-width="6"/><path d="M160 24 A50 50 0 0 1 160 96" fill="none" stroke="#ffd34d" stroke-width="6"/>
      <path class="ray" d="M0 52 L150 52 L160 60 L150 68 L0 68" fill="none" stroke="#fff3b0" stroke-width="3"/>
      <text x="150" y="14" fill="#ed9fba" font-size="11">${T('視網膜', 'retina')}</text><text x="160" y="116" fill="#ffd34d" font-size="11">${T('反光層', 'mirror')}</text></svg>
      <figcaption>${T('光穿過視網膜，沒被接住的被<b>脈絡膜毯</b>反射回來，再用一次。', 'Light that the retina misses bounces off the <b>tapetum</b> for a second chance.')}</figcaption></figure>`;
  function setFree() {
    const playing = tab === 'winter' ? cg.stage === 'play' || cg.stage === 'ready' : true;
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'winter') {
      const l = lvNow(), top = unlockedLevel(), st = cg.stage, s = cg.s, fox = isFox();
      cg.phase = s.phase;
      let pad = '';
      if (st === 'play') {
        if (fox) pad = `<div class="pad two"><button class="cta hold curl" id="curl" type="button" ${cg.demo ? 'disabled' : ''}>🧶 ${T('按住：縮成一團', 'Hold: curl up')}</button><button class="pm" id="act" type="button" ${cg.demo ? 'disabled' : ''}><span class="big" id="act-ico">🥚</span><span id="act-txt">${T('挖', 'Dig')}</span></button></div><p class="keys">${T('鍵盤：按住空白鍵縮成一團、↑ 或 → 挖／跳', 'Keyboard: hold Space to curl up, ↑ or → to dig or jump')}</p>`;
        else if (s.phase === 'autumn') pad = `<button class="cta eat" id="eat" type="button" ${cg.demo ? 'disabled' : ''}>🌰 ${T('吃！', 'Eat!')}</button><p class="keys">${T('鍵盤：空白鍵吃', 'Keyboard: Space to eat')}</p>`;
        else pad = `<button class="cta hold sleep" id="sleep" type="button" ${cg.demo ? 'disabled' : ''}>💤 ${T('按住：冬眠降溫', 'Hold: hibernate')}</button><p class="keys">${T('鍵盤：按住空白鍵冬眠', 'Keyboard: hold Space to hibernate')}</p>`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">${fox ? `🦊 ${T('出發！', 'Go!')}` : `🌰 ${T('開始！', 'Start!')}`}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${pad}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : fox ? T('回到雪窩了！', 'Home in the den!') : T('春天醒來了！', 'Awake in spring!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${starRules()}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：感官裝備 →', 'Next: sense gear →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((lv, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[lv.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[lv.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startLevel());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('sense'));
      $('#act')?.addEventListener('click', act);
      $('#eat')?.addEventListener('pointerdown', (e) => { e.preventDefault(); act(); });
      $('#eat')?.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); act(); } });
      bindHold($('#curl'), (on) => { cg.held.btn = on; });
      bindHold($('#sleep'), (on) => { cg.held.btn = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      winterKey = ''; updateWinter();
    } else {
      const S = sn.seal, E = sn.eyes, Q = sn.teeth;
      const stBtn = (id, ico, zh, en, done) => `<button type="button" data-st="${id}" aria-pressed="${sn.st === id}" class="${done ? 'got' : ''}"><span class="big">${ico}</span><span>${T(zh, en)}</span>${done ? '<i>✓</i>' : ''}</button>`;
      let body = '';
      if (sn.st === 'seal') {
        body = `${S.phase === 'ready' ? `<button class="cta" id="sealgo" type="button">🐟 ${T(S.done >= 3 ? '再玩一次：放魚游過去' : '放魚游過去', S.done >= 3 ? 'Again: let the fish swim' : 'Let the fish swim')}</button>` : ''}
          ${S.phase === 'caught' && S.done < 3 ? `<button class="cta next" id="sealnext" type="button">${T(`下一條足跡（${S.r + 2} / 3）→`, `Next trail (${S.r + 2} / 3) →`)}</button>` : ''}
          ${S.phase === 'caught' && S.done >= 3 ? `<div class="badge"><span class="big">🦭</span><b>${T('鬍鬚追蹤高手', 'Whisker tracker')}</b><span>${T('三條足跡都追到了！', 'All three trails tracked!')}</span></div><button class="ghost" id="sealnext" type="button">⟲ ${T('再追一次', 'Track again')}</button>` : ''}
          ${S.phase === 'lost' ? `<button class="cta" id="sealretry" type="button">🔁 ${T('再一次', 'Try again')}</button>` : ''}
          <p class="keys">${T('鍵盤：方向鍵讓海豹游', 'Keyboard: arrow keys to swim')}</p>`;
      } else if (sn.st === 'eyes') {
        body = `${E.mode === 'torch' && E.found.length >= M.EYES.length ? eyeSvg() : ''}
          ${E.mode === 'torch' && E.found.length >= M.EYES.length ? `<button class="cta next" id="uvgo" type="button">🟣 ${T('換紫外光燈：去博物館 →', 'Switch to the UV lamp: to the museum →')}</button>` : ''}
          ${E.mode === 'uv' ? `<button class="ghost" id="torch" type="button">🔦 ${T('回到夜裡的樹林', 'Back to the night woods')}</button>` : ''}
          ${E.mode === 'uv' && E.glows.length >= M.GLOWS.length ? `<div class="badge"><span class="big">🦆</span><b>${T('螢光偵探', 'Glow detective')}</b><span>${T('為什麼會發光？還沒有人知道！', 'Why do they glow? Nobody knows yet!')}</span></div>` : ''}
          <p class="keys">${T('鍵盤：方向鍵移動燈', 'Keyboard: arrow keys move the lamp')}</p>`;
      } else {
        const done = Q.q >= M.FOODS.length;
        body = done ? `<div class="badge"><span class="big">🦷</span><b>${T('牙齒專家', 'Tooth expert')}</b><span>${T('六種食物都配好了！', 'All six foods matched!')}</span></div><button class="ghost" id="teethagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
          : `<div class="teeth" role="group" aria-label="${T('選牙齒', 'Choose teeth')}">${M.TEETH.map((t) => `<button type="button" data-tooth="${t}" class="${Q.picked === t ? 'right' : Q.wrong === t ? 'wrong' : ''}" ${Q.picked ? 'disabled' : ''}><span class="big">${TOOTH_TEXT[t].ico}</span><b>${L(TOOTH_TEXT[t].name)}</b><small>${L(TOOTH_TEXT[t].who)}</small></button>`).join('')}</div>
            ${Q.picked ? `<button class="cta next" id="teethnext" type="button">${Q.q < M.FOODS.length - 1 ? T('下一個 →', 'Next →') : T('完成！ →', 'Finish! →')}</button>` : ''}`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('感官裝備', 'Sense gear')}">${stBtn('seal', '🦭', '海豹鬍鬚', 'Seal whiskers', S.done >= 3)}${stBtn('eyes', '🔦', '夜裡的眼睛', 'Night eyes', E.found.length >= M.EYES.length && E.glows.length >= M.GLOWS.length)}${stBtn('teeth', '🦷', '三種牙齒', 'Three teeth', Q.done)}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${S.done >= 3 ? 'done' : ''}">${T('蒙眼的海豹用鬍鬚追到魚', 'Track fish with a blindfolded seal')}<em>${S.done} / 3</em></li>
          <li class="${E.found.length >= M.EYES.length ? 'done' : ''}">${T('用手電筒找到發光的眼睛', 'Find shining eyes with a torch')}<em>${E.found.length} / ${M.EYES.length}</em></li>
          <li class="${E.glows.length >= M.GLOWS.length ? 'done' : ''}">${T('用紫外光燈找到發光的標本', 'Find glowing specimens with UV')}<em>${E.glows.length} / ${M.GLOWS.length}</em></li>
          <li class="${Q.done ? 'done' : ''}">${T('幫食物配上對的牙齒', 'Match foods to the right teeth')}<em>${Math.min(Q.q, M.FOODS.length)} / ${M.FOODS.length}</em></li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      $('#sealgo')?.addEventListener('click', sealStart);
      $('#sealnext')?.addEventListener('click', sealNext);
      $('#sealretry')?.addEventListener('click', sealRetry);
      $('#uvgo')?.addEventListener('click', toUV);
      $('#torch')?.addEventListener('click', toTorch);
      $('#teethnext')?.addEventListener('click', nextFood);
      $('#teethagain')?.addEventListener('click', teethAgain);
      panel.querySelectorAll('[data-tooth]').forEach((b) => { b.onclick = () => pickTooth(b.dataset.tooth); });
      senseKey = ''; updateSense();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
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
  let winterKey = '', senseKey = '';
  function updateWinter() {
    if (tab !== 'winter' || !$('#talk')) return;
    const s = cg.s, talk = winterTalk();
    if (cg.stage === 'play' && !isFox() && s.phase !== cg.phase) { renderPanel(); return; }
    const kind = isFox() ? M.actionKind(s, cg.lv) : '';
    const reach = isFox() && lvNow().caches.some((c, k) => !s.taken.includes(k) && Math.abs(c - s.x) < M.REACH);
    const pool = isFox() && M.poolAhead(cg.lv, s.x), jumpOk = pool && pool[0] - s.x > 0 && s.x + M.LEAP > pool[0] + pool[1] + 0.05;
    const gustNear = isFox() && (s.wind > 0.05 || M.gustIn(cg.lv, s.t) < 2.4);
    const key = `${talk}|${kind}|${reach}|${jumpOk}|${gustNear}|${s.curl}|${cg.stage}|${lang}`;
    if (key === winterKey) return; winterKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    if ($('#act')) { $('#act-ico').textContent = kind === 'leap' ? '🦘' : '🥚'; $('#act-txt').textContent = kind === 'leap' ? T('跳', 'Jump') : T('挖', 'Dig'); $('#act').classList.toggle('alert', (kind === 'dig' && reach) || (kind === 'leap' && !!jumpOk)); }
    $('#curl')?.classList.toggle('alert', gustNear && !s.curl);
    canvas?.setAttribute('aria-label', isFox() ? T(`雪地上的北極狐。能量 ${Math.round(s.E)}、體溫 ${fmt(s.Tb)} 度。`, `An Arctic fox on the snow. Energy ${Math.round(s.E)}, body ${fmt(s.Tb)} degrees.`) : T(`冬眠的洞。脂肪 ${Math.round(s.F)}、體溫 ${fmt(s.Tb)} 度。`, `A hibernation burrow. Fat ${Math.round(s.F)}, body ${fmt(s.Tb)} degrees.`));
  }
  function updateSense() {
    if (tab !== 'sense' || !$('#talk')) return;
    const talk = senseTalk(), key = `${talk}|${sn.st}|${lang}`;
    if (key === senseKey) return; senseKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', sn.st === 'seal' ? T('水裡：蒙著眼睛的海豹用鬍鬚找魚游過的水流。', 'Underwater: a blindfolded seal feels for a fish\'s water trail with its whiskers.') : sn.st === 'eyes' ? T('黑暗中用燈找發光的眼睛或標本。', 'Using a lamp in the dark to find shining eyes or glowing specimens.') : T('牙齒和食物配對。', 'Matching teeth to food.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetLevel();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('哺乳動物的生存裝備', 'Mammal survival gear')}</p>
          <h1>${T('撐過<em>北極的冬天</em>', 'Survive the <em>Arctic winter</em>')}</h1>
          <p class="sub">${T('毛皮不會發熱，那北極狐怎麼不怕冷？冬眠的動物把體溫降到快結冰，又怎麼醒過來？換你當當看！', 'Fur makes no heat, so how does the Arctic fox stay warm? Hibernators cool down almost to freezing, so how do they ever wake up? Try it yourself!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="winter" aria-selected="${tab === 'winter'}"><span class="n">1</span><span class="t">🦊 ${T('撐過冬天', 'Survive winter')}<small>${T('毛皮、濕毛、冬眠', 'Fur, wet fur, hibernation')}</small></span></button>
          <button type="button" role="tab" data-tab="sense" aria-selected="${tab === 'sense'}"><span class="n">2</span><span class="t">🦭 ${T('感官裝備', 'Sense gear')}<small>${T('鬍鬚、夜視、牙齒', 'Whiskers, night eyes, teeth')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，時間大大縮短', 'Illustration, time sped up')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('哺乳動物的三種生存裝備', 'Three kinds of mammal survival gear')}</h2>
          <div class="steps">
            <article><div class="ico">🧶</div><h3>${T('毛皮留住空氣', 'Fur traps air')}</h3><p>${T('毛皮<b>自己不會發熱</b>，熱是身體燒能量做出來的。毛裡卡著一層不太流動的<b>空氣</b>，熱就散得慢；把毛蓬起來、縮成一團，留住的空氣更多。毛一<b>濕</b>，水把空氣擠掉，就留不住熱了。北極熊「透明太陽能毛」是迷思，牠靠的是厚毛和脂肪。', 'Fur <b>makes no heat</b>: heat comes from the body burning energy. A layer of still <b>air</b> trapped in the fur slows heat loss, and fluffing up and curling into a ball traps even more. When fur gets <b>wet</b>, water pushes the air out. The polar bear\'s “solar hair” is a myth: it relies on thick fur and fat.')}</p></article>
            <article><div class="ico">💤</div><h3>${T('冬眠省電', 'Hibernation saves energy')}</h3><p>${T('冬眠的時候體溫降下來，身體用的能量少很多。可是牠們每隔幾天到幾週就要<b>醒來</b>一次，暖回 37 °C 好花力氣，所以秋天要吃胖、還要留力氣春天醒來。北極地松鼠的體溫可以降到 <b>−2.9 °C</b> 還不結冰。', 'In hibernation the body cools and uses far less energy. But hibernators <b>wake</b> every few days to few weeks, and warming back to 37 °C costs a lot, so they fatten up in autumn and must save enough to wake in spring. Arctic ground squirrels can cool to <b>−2.9 °C</b> without freezing.')}</p></article>
            <article><div class="ico">🦭</div><h3>${T('超級感官和牙齒', 'Super senses and teeth')}</h3><p>${T('海豹的<b>鬍鬚</b>感覺得到魚游過留下的水流；貓眼睛後面的<b>脈絡膜毯</b>像鏡子，讓牠夜裡看得清楚。吃肉的有<b>剪刀牙</b>、吃草的有<b>磨盤牙</b>、齧齒類的<b>門牙一輩子都在長</b>。', 'A seal\'s <b>whiskers</b> feel the water a fish leaves behind; the <b>tapetum</b> behind a cat\'s retina works like a mirror for night vision. Meat-eaters have <b>scissor teeth</b>, grass-eaters have <b>grinding teeth</b>, and rodents\' <b>front teeth grow all their lives</b>.')}</p></article>
          </div>
          <p class="safety" role="note">⚠️ ${T('野外看到冬眠或睡覺的動物，<b>不要去挖、去吵醒</b>，醒來一次要用掉好多脂肪；也不要摸野生動物。紫外線燈<b>不要照人或動物的眼睛</b>。冬天在雪地要穿暖、保持乾，<b>千萬不要走到結冰的水面上</b>。', 'If you find a hibernating or sleeping wild animal, <b>never dig it up or wake it</b>: each wake-up uses lots of its fat. Do not touch wild animals. <b>Never shine a UV lamp into eyes</b>. In snow stay warm and dry, and <b>never walk on frozen water</b>.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：北極狐的毛皮、冬眠的節能模式、三種牙齒、貓的夜視和海豹的鬍鬚，還有會發光的哺乳動物。', 'This experiment game goes with this episode of Science Good Listen: Arctic fox fur, hibernation\'s energy-saving mode, three kinds of teeth, cats\' night vision, seal whiskers and glowing mammals.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); winterKey = ''; senseKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return { x: wx(e.clientX - r.left), y: wy(e.clientY - r.top) }; };
    canvas.onpointerdown = (e) => {
      ac();
      if (tab === 'winter') {
        if (cg.stage === 'ready') { startLevel(); return; }
        if (cg.stage !== 'play' || cg.demo) return;
        if (!isFox() && cg.s.phase === 'autumn') { act(); return; }
        cg.held.cv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      } else if (sn.st === 'seal') { const p = toWorld(e); sn.seal.tx = p.x; sn.seal.ty = p.y; sn.seal.drag = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      else if (sn.st === 'eyes') { const p = toWorld(e); sn.eyes.bx = clamp(p.x, -480, 480); sn.eyes.by = clamp(p.y, -300, 300); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
    };
    canvas.onpointermove = (e) => {
      if (tab !== 'sense') return;
      const p = toWorld(e);
      if (sn.st === 'seal' && sn.seal.drag) { sn.seal.tx = p.x; sn.seal.ty = p.y; }
      else if (sn.st === 'eyes' && (e.pointerType === 'mouse' || e.buttons)) { sn.eyes.bx = clamp(p.x, -480, 480); sn.eyes.by = clamp(p.y, -300, 300); }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { cg.held.cv = false; sn.seal.drag = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const isKey = (e, list) => list.includes(e.key);
  const K_ACT = ['ArrowUp', 'ArrowRight', 'w', 'W', 'd', 'D', 'j', 'J'];
  const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], [data-st], [data-tooth], .links')) return;
    if (tab === 'winter') {
      if (cg.stage === 'play' && !cg.demo) {
        if (t.closest && t.closest('.pad, #sleep, #eat') && (e.key === ' ' || e.key === 'Enter')) return;
        if (e.key === ' ') { if (!isFox() && cg.s.phase === 'autumn') { if (!e.repeat) act(); } else cg.keys.hold = true; e.preventDefault(); }
        else if (isFox() && isKey(e, K_ACT)) { if (!e.repeat) act(); e.preventDefault(); }
      } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startLevel(); e.preventDefault(); }
    } else if (arrows[e.key] && (sn.st === 'seal' || sn.st === 'eyes')) {
      const [dx, dy] = arrows[e.key];
      if (sn.st === 'seal') { sn.seal.tx = clamp(sn.seal.x + dx * 140, -480, 480); sn.seal.ty = clamp(sn.seal.y + dy * 140, -290, 290); }
      else { sn.eyes.bx = clamp(sn.eyes.bx + dx * 40, -480, 480); sn.eyes.by = clamp(sn.eyes.by + dy * 40, -300, 300); }
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => { if (e.key === ' ') cg.keys.hold = false; });
  window.addEventListener('blur', () => { cg.keys = { hold: false }; cg.held = { btn: false, cv: false }; });

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'winter') { stepWinter(dt); fit(); world(); if (isFox()) drawFoxScene(); else drawHibScene(); }
    else { stepSense(dt); fit(); world(); drawSense(); }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetLevel(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__foxfur = { cg, sn, M, startLevel, retry, demo, act, selectLevel, setTab, setStation, sealStart, sealNext, sealAuto() { setTab('sense'); setStation('seal'); sn.seal.auto = true; sn.seal.phase = sn.seal.phase === 'caught' ? 'caught' : 'ready'; if (sn.seal.phase === 'caught') sealNext(); else sealStart(); }, pickTooth, nextFood, toUV, play(i) { if (tab !== 'winter') setTab('winter'); if (i !== undefined) cg.lv = i; resetLevel(); cg.auto = true; fit(); startLevel(); }, scr(x, y) { const r = canvas.getBoundingClientRect(); return { x: r.left + sx(x), y: r.top + sy(y) }; }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
