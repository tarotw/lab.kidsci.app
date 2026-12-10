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
