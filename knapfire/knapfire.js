'use strict';
// 敲出手斧、辦第一場 BBQ——敲石頭工坊（角度小於 90 度、力氣剛好、兩面輪流打出對稱的手斧）和第一場 BBQ（顧火、烤熟、切小塊，省下嚼的時間和能量給大腦）。
// 規則和數字來自 knapfire-model.js。
(() => {
  const C = window.CONFIG, M = window.KnapfireModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'knap';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const objOr = (v) => (typeof v === 'object' && v && !Array.isArray(v) ? v : {});

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    chopper: { ico: '🪨', name: ['奧都萬砍砸器', 'An Oldowan chopper'], short: ['砍砸器', 'Chopper'] },
    flake: { ico: '🔪', name: ['打下大石片', 'Knock off big flakes'], short: ['大石片', 'Flakes'] },
    handaxe: { ico: '💧', name: ['水滴形的手斧', 'A teardrop handaxe'], short: ['手斧', 'Handaxe'] },
    kokiselei: { ico: '🌅', name: ['大挑戰：176 萬年前的手斧', 'Big challenge: a 1.76-million-year-old handaxe'], short: ['176 萬年', '1.76 Ma'] },
  };
  const READY = {
    chopper: ['這是一顆河邊的鵝卵石。<b>按住石頭的邊</b>蓄力，<b>放開</b>就用石錘敲下去！只能敲<b>綠色</b>的邊（角度小於 90 度）。在右邊打下 <b>3 片石片</b>，做出鋒利的刃。（真的石片很利，小朋友不要自己敲喔！）', 'This is a pebble from the river. <b>Press and hold on the edge</b> to wind up, then <b>let go</b> to strike with the hammerstone! Only the <b>green</b> edges work (angle under 90°). Knock <b>3 flakes</b> off the right-hand side to make a sharp cutting edge. (Real flakes are razor sharp, so kids should never knap stones themselves!)'],
    flake: ['要切肉，就要<b>大石片</b>！按越久，力氣越大，石片越大；可是超過<b>紅線</b>，整顆石頭會裂開。力氣停在<b>金色</b>，打下 <b>2 片大石片</b>。', 'To cut meat you need <b>big flakes</b>! The longer you hold, the harder you hit and the bigger the flake, but go past the <b>red line</b> and the whole stone cracks. Stop in the <b>gold</b> zone and knock off <b>2 big flakes</b>.'],
    handaxe: ['照著<b>虛線</b>打出水滴形的手斧！敲過的地方，這一面會變鈍（紅色），按<b>🔄 翻面</b>就會變成綠色：兩面輪流打。左右要<b>對稱</b>喔！', 'Follow the <b>dashed line</b> to make a teardrop handaxe! Where you have struck, this face turns blunt (red). Press <b>🔄 Flip</b> and it turns green: work both faces in turn. Keep it <b>symmetrical</b>!'],
    kokiselei: ['大挑戰！176 萬年前的肯亞湖邊。這顆石頭比較硬：<b>太輕敲不下來，紅線也比較低</b>。太陽下山前，打出一把手斧！', 'Big challenge! A lakeshore in Kenya, 1.76 million years ago. This stone is harder: <b>light taps do nothing and the red line is lower</b>. Make a handaxe before the sun goes down!'],
  };
  const FAIL = {
    break: ['<b>啪！石頭裂成兩半！</b>力氣超過紅線，整顆石頭就碎了。', '<b>Crack! The stone split in two!</b> You hit harder than the red line, so the whole stone broke.'],
    out: ['<b>手好酸，敲不動了！</b>敲了好多下還沒完成。', '<b>Your arm is worn out!</b> You used up all your strikes before finishing.'],
    notch: ['<b>缺了一大塊！</b>石片打得太深，咬進虛線裡面了，手斧變得歪歪的。', '<b>A big chunk is missing!</b> The flake went too deep and bit inside the dashed line, so the handaxe is lopsided.'],
    dark: ['<b>太陽下山了！</b>天黑看不見，鬣狗也在附近，只好明天再來。', '<b>The sun went down!</b> It is too dark to see and hyenas are about, so you will have to try tomorrow.'],
  };
  const FIX = {
    break: ['改進：看右邊的力氣條，停在<b>綠色</b>就放開，不要到<b>紅色</b>。石頭越小越容易碎，紅線會往下掉。', 'Fix: watch the power bar on the right and let go in the <b>green</b>, never the <b>red</b>. Smaller stones break more easily, so the red line moves down.'],
    out: ['改進：先找<b>綠色的邊</b>（角度小於 90 度）再敲；紅色的邊太鈍，石錘只會彈開。', 'Fix: look for a <b>green edge</b> (angle under 90°) before striking; on red edges the hammer just bounces off.'],
    notch: ['改進：只凸出一點點的地方要<b>輕一點</b>敲。看橘色的預覽，快碰到虛線就放開。', 'Fix: where the stone only sticks out a little, hit <b>more gently</b>. Watch the orange preview and let go before it reaches the dashed line.'],
    dark: ['改進：先打<b>凸出最多</b>的地方；這一面找不到綠色的邊就<b>翻面</b>，不要一直敲同一個地方。', 'Fix: strike where the stone <b>sticks out most</b> first. If this face has no green edge, <b>flip it</b> instead of hitting the same spot.'],
  };
  const CLEAR = {
    chopper: ['<b>你做出奧都萬砍砸器了！</b>打掉幾片石片，鵝卵石就有了鋒利的刃。巧人用這種石器和石片切肉、敲開骨頭吃骨髓。', '<b>You made an Oldowan chopper!</b> Knock off a few flakes and the pebble gets a sharp edge. Homo habilis used tools like this, and the flakes, to cut meat and crack bones for marrow.'],
    flake: ['<b>好大的石片！</b>力氣越大，石片越大；超過紅線石頭就裂了。石片的邊又薄又利，切得開獸皮和肉。', '<b>Big flakes!</b> The harder you hit, the bigger the flake, until you pass the red line and the stone cracks. A flake’s edge is thin and very sharp, sharp enough to cut hide and meat.'],
    handaxe: ['<b>水滴形的手斧完成了！</b>要先在腦中想好形狀，再兩面輪流打，才會這麼對稱。這就是直立人的<b>阿舍利手斧</b>。', '<b>Your teardrop handaxe is finished!</b> You need the shape in your head first and then work both faces in turn to get it this symmetrical. This is Homo erectus’s <b>Acheulean handaxe</b>.'],
    kokiselei: ['<b>你做出 176 萬年前的手斧了！</b>在肯亞圖爾卡納湖西邊的 Kokiselei，考古學家找到目前已知最早的阿舍利手斧之一，旁邊還有比較簡單的奧都萬石器。', '<b>You made a 1.76-million-year-old handaxe!</b> At Kokiselei, west of Lake Turkana in Kenya, archaeologists found some of the oldest known Acheulean handaxes, lying alongside simpler Oldowan tools.'],
  };
  const NIGHT_TEXT = {
    n1: { ico: '🔥', name: ['第一晚：生的還是熟的？', 'Night 1: raw or cooked?'], short: ['第一晚', 'Night 1'] },
    n2: { ico: '💨', name: ['第二晚：起風了', 'Night 2: the wind picks up'], short: ['起風', 'Windy'] },
    n3: { ico: '🌧️', name: ['第三晚：下雨和鬣狗', 'Night 3: rain and hyenas'], short: ['雨夜', 'Rainy'] },
  };
  const NIGHT_READY = {
    n1: ['火生好了！點<b>籃子裡的食物</b>放到火邊的石頭上烤，<b>熟了（金黃色）</b>就點它拿去吃。火變小就加柴 🪵。先<b>生吃一份</b>比一比，看哪個嚼比較久！（真的火很燙，小朋友不要自己玩火。）', 'The fire is lit! Tap <b>food in the basket</b> to put it on the hot stones, and tap it again when it is <b>golden</b> to eat it. Add wood 🪵 when the fire gets low. <b>Eat one raw</b> first and compare which one takes longer to chew! (Real fire is hot and dangerous, so kids must never play with fire.)'],
    n2: ['今天風很大，火會燒得很快！先<b>疊三顆石頭擋風</b> 🪨，再用<b>石片把肉切成小塊</b> 🔪：小塊的肉熟得快、嚼得也快。', 'It is windy tonight, so the fire burns fast! First <b>stack three stones as a windbreak</b> 🪨, then <b>slice the meat with a stone flake</b> 🔪: small pieces cook faster and are quicker to chew.'],
    n3: ['下雨了，火很容易熄！火一小，<b>鬣狗</b>就會靠過來偷肉。<b>火要一直旺旺的</b>，牠就不敢過來。', 'It is raining, and the fire could go out! When the fire is low, a <b>hyena</b> creeps in to steal meat. <b>Keep the fire blazing</b> and it will not dare come close.'],
  };
  const BBQ_FAIL = {
    out: ['<b>火熄了！</b>大家冷得發抖，食物也烤不熟。', '<b>The fire went out!</b> Everyone is shivering and nothing will cook.'],
    dark: ['<b>天黑了，大腦能量還不夠！</b>大家花太多時間在嚼東西了。', '<b>Night fell and the brain energy is not full!</b> Everyone spent too long chewing.'],
    food: ['<b>食物吃完了，能量還不夠！</b>生的、焦的食物能量比較少。', '<b>The food ran out before the energy was full!</b> Raw and burnt food give less energy.'],
  };
  const BBQ_FIX = {
    out: ['改進：火條變黃就按 <b>🪵 加柴</b>；起風先<b>疊石頭擋風</b>，下雨要加得更勤。', 'Fix: press <b>🪵 Add wood</b> when the fire bar turns yellow; build the <b>windbreak</b> first when it is windy, and add wood more often in the rain.'],
    dark: ['改進：同時烤三份；<b>熟了就馬上拿去吃</b>，肉先切小塊，嚼得快。', 'Fix: cook three at a time, <b>eat each one as soon as it is done</b>, and slice the meat first so it is quicker to chew.'],
    food: ['改進：<b>烤熟再吃</b>，金黃色就拿起來；火太大（超過黃線）會烤焦。', 'Fix: <b>cook before eating</b> and take it off when it is golden. A fire that is too big (above the yellow line) burns food.'],
  };
  const NIGHT_CLEAR = {
    n1: ['<b>大腦能量滿了！</b>熟的食物軟軟的，嚼得快、消化也容易，省下來的能量可以給大腦用。南非的奇蹟洞，大約 100 萬年前就有燒過的骨頭和植物灰。', '<b>Brain energy full!</b> Cooked food is soft, quick to chew and easier to digest, so more energy is left for the brain. In Wonderwerk Cave in South Africa, there are burnt bones and plant ash about a million years old.'],
    n2: ['<b>擋住風、切小塊，好快！</b>2016 年的實驗發現：用石器把肉切小塊、把塊莖搗碎，嚼的次數和力氣都變少了。', '<b>Windbreak up, meat sliced, so fast!</b> A 2016 experiment found that slicing meat and pounding tubers with stone tools cut the number of chews and the chewing effort.'],
    n3: ['<b>雨夜也撐過去了！</b>火可以保暖、煮東西，還能嚇跑野獸。帶著工具、火和越來越大的大腦，直立人走出了非洲。', '<b>You got through the rainy night!</b> Fire keeps you warm, cooks food and scares off wild animals. With tools, fire and growing brains, Homo erectus walked out of Africa.'],
  };
  const REC = {
    oldowan: { ico: '🪨', name: ['奧都萬石器', 'Oldowan tools'], date: ['約 260 萬年前起', 'from c. 2.6 Ma'], how: ['過第 1 關', 'Clear level 1'], text: ['最早、最簡單的石器：打下幾片石片，留下一顆有刃的石頭。名字來自坦尚尼亞的奧杜威峽谷。巧人會做，但更早的奧都萬石器旁邊找到的是別的人族化石，所以不一定只有巧人會做。', 'The oldest, simplest stone tools: a few flakes knocked off, leaving a stone with a cutting edge. They are named after Olduvai Gorge in Tanzania. Homo habilis made them, but even older Oldowan tools have been found next to fossils of other hominins, so habilis was probably not the only maker.'] },
    habilis: { ico: '💪', name: ['巧人的長手臂', 'Habilis’s long arms'], date: ['2026 年發表', 'Published 2026'], how: ['過第 2 關', 'Clear level 2'], text: ['2026 年發表的巧人骨架（大約 200 萬年前）有又長又有力的手臂，比較像更早的南方古猿：巧人可能還常常爬樹。演化像拼圖，新的、舊的特徵混在一起。', 'A Homo habilis skeleton about 2 million years old, published in 2026, has long, strong arms, more like older australopiths: habilis may still have climbed a lot. Evolution is a patchwork, with old and new features mixed together.'] },
    goggles: { ico: '🥽', name: ['實驗考古學家', 'Experimental archaeologists'], date: ['失敗也拿得到', 'Even for failing'], how: ['失敗一次', 'Fail once'], text: ['科學家會自己敲石頭，研究祖先怎麼做石器；他們也常常敲壞！做實驗時要戴護目鏡和手套，因為碎片又利、又會噴。小朋友不要自己敲石頭。', 'Scientists knap stones themselves to learn how our ancestors made tools, and they break plenty too! They wear goggles and gloves because the chips are sharp and fly about. Kids should never knap stones themselves.'] },
    runner: { ico: '🏃', name: ['直立人', 'Homo erectus'], date: ['約 190 萬年前起', 'from c. 1.9 Ma'], how: ['過第 3 關', 'Clear level 3'], text: ['直立人的腿長、身體修長，身材比例和我們很像。有些科學家認為他們很會長跑，可以追著獵物或搶先到動物屍體旁邊。他們做出了阿舍利手斧。', 'Homo erectus had long legs and a slim body, with proportions much like ours. Some scientists think they were great long-distance runners who could chase prey or reach carcasses first. They made Acheulean handaxes.'] },
    kokiselei: { ico: '💧', name: ['最早的手斧', 'The earliest handaxes'], date: ['約 176 萬年前', 'c. 1.76 Ma'], how: ['過第 4 關', 'Clear level 4'], text: ['在肯亞圖爾卡納湖西邊的 Kokiselei，考古學家找到大約 176 萬年前的阿舍利手斧，是目前已知最早的之一。同一個地方也有比較簡單的奧都萬石器。', 'At Kokiselei, west of Lake Turkana in Kenya, archaeologists found Acheulean handaxes about 1.76 million years old, some of the oldest known. Simpler Oldowan tools were found at the same place.'] },
    chew: { ico: '🦷', name: ['少嚼好多下', 'Far fewer chews'], date: ['2016 年的實驗', '2016 experiment'], how: ['過第二晚', 'Clear night 2'], text: ['哈佛大學的實驗請受試者嚼生的山羊肉和塊莖：用石器把肉切小塊、把塊莖搗碎，嚼的次數和力氣都變少。科學家估計，一年可以少嚼兩百多萬下！', 'In a Harvard experiment, volunteers chewed raw goat meat and root vegetables. Slicing the meat and pounding the roots with stone tools meant fewer chews and less effort, which the scientists estimated could save over two million chews a year!'] },
    wonderwerk: { ico: '🔥', name: ['奇蹟洞的灰', 'Ash in Wonderwerk Cave'], date: ['約 100 萬年前', 'c. 1 Ma'], how: ['過第一晚', 'Clear night 1'], text: ['南非的奇蹟洞裡，大約 100 萬年前的地層有燒過的骨頭和植物灰，是在洞裡燒的，是最早可靠的用火證據之一。科學家猜是直立人留下的。', 'In Wonderwerk Cave in South Africa, layers about a million years old hold burnt bone and plant ash from fires inside the cave, some of the earliest secure evidence of fire. Scientists think Homo erectus left it.'] },
    dmanisi: { ico: '🌍', name: ['走出非洲', 'Out of Africa'], date: ['約 180 萬年前', 'c. 1.8 Ma'], how: ['過第三晚', 'Clear night 3'], text: ['在喬治亞的 Dmanisi，找到大約 180 萬年前的人類化石，是在非洲以外最早的之一。直立人後來走遍亞洲，到了中國和印尼。', 'At Dmanisi in Georgia, human fossils about 1.8 million years old are some of the earliest found outside Africa. Homo erectus later spread across Asia as far as China and Indonesia.'] },
  };
  const FOOD_TEXT = { tuber: ['塊莖', 'tuber'], meat: ['肉', 'meat'] };

  // ---------- 狀態 ----------
  let records = load('kidsci-knapfire-records', []).filter((k) => REC[k]);
  let best = objOr(load('kidsci-knapfire-stars', {}));
  let nbest = objOr(load('kidsci-knapfire-nights', {}));
  let done = objOr(load('kidsci-knapfire-missions', {}));
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const unlockedNight = () => { const c = M.NIGHTS.map((_, i) => i).filter((i) => (nbest[i] || 0) > 0); return Math.min(M.NIGHTS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const kn = { lv: 0, c: M.newCore(0), stage: 'ready', aim: 0, charging: false, hold: 0, demo: false, auto: false, endT: 0, tries: 1, stars: 0, newBest: false, res: null, flyers: [], flip: null, hit: null, crack: null, plan: null, planT: 0, keyRot: 0, last: null, flash: 0, slow: 0, glow: 0 };
  const bb = { n: 0, s: M.bbqStart(0), stage: 'ready', demo: false, auto: false, endT: 0, tries: 1, stars: 0, newBest: false, wait: 0, sel: null, msgT: 0 };
  let showRec = null, fresh = null;
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); fresh = id; save('kidsci-knapfire-records', records);
    return true;
  }
  function mission(id) { if (done[id]) return; done[id] = true; save('kidsci-knapfire-missions', done); }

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
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(type, f0, f1, dur, gain, delay = 0, q = 0.7) {
    const a = ac(); if (!a || !audio.noise) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  const buzz = (p) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(p); } catch { /* 沒有震動也沒關係 */ } };
  function pop(freq = 520, gain = 0.16) { tone('sine', freq, freq * 0.35, 0.2, gain); }
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  function fanfare() { ding(); setTimeout(ding, 240); setTimeout(() => pop(1560, 0.12), 480); setTimeout(() => pop(2090, 0.1), 640); }
  /** 石頭敲石頭：清脆的「叮」＋碎裂聲。big：大石片 */
  function tink(big) { tone('sine', big ? 2100 : 2700, big ? 1500 : 2000, 0.09, 0.14); tone('triangle', 1250, 820, 0.14, 0.1); burst('highpass', 5200, 2600, 0.1, big ? 0.22 : 0.14); if (big) tone('sine', 220, 90, 0.25, 0.25); buzz(big ? 45 : 25); }
  function thunk() { tone('triangle', 230, 120, 0.18, 0.24); burst('lowpass', 900, 200, 0.12, 0.2); buzz([20, 30, 20]); }
  function crackSnd() { burst('highpass', 2400, 600, 0.22, 0.55, 0, 0.6); tone('sine', 140, 40, 0.9, 0.9); burst('lowpass', 800, 70, 1.1, 0.7, 0.03); setTimeout(() => { tone('triangle', 330, 200, 0.12, 0.12); tone('triangle', 260, 160, 0.12, 0.1, 0.12); }, 300); buzz([120, 50, 200]); }
  function setRoar(level, cutoff = 400, ramp = 0.5) {
    const a = level > 0 ? ac() : audio.ctx; if (!a || !audio.noise) return;
    const t = a.currentTime;
    if (!audio.roar) {
      if (level <= 0) return;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'lowpass'; g.gain.value = 0.0001;
      src.connect(f).connect(g).connect(audio.out); src.start();
      audio.roar = { src, f, g };
    }
    const r = audio.roar;
    r.g.gain.cancelScheduledValues(t); r.g.gain.setTargetAtTime(Math.max(0.0001, level), t, ramp / 3);
    r.f.frequency.setTargetAtTime(cutoff, t, ramp / 3);
  }
  const stopRoar = () => setRoar(0, 100, 0.25);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopRoar(); });

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false;
  const BV = { x0: -400, x1: 400, y0: -330, y1: 330 };      // BBQ：虛擬畫面
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    if (tab === 'knap') {
      const R = kn.view || 10, s = Math.min((cw - (narrow ? 40 : 60)) / (2 * R + 6), (ch - 96) / (2 * R + 1.5));
      cam = { s, ox: (cw - (narrow ? 26 : 34)) / 2, oy: ch / 2 + 10 };
      return;
    }
    const w = BV.x1 - BV.x0, h = BV.y1 - BV.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (BV.x0 + w / 2) * s, oy: ch / 2 - (BV.y0 + h / 2) * s };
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
  function world() { const j = shake > 0 && !reduce ? 7 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  /** 螢幕座標的字（px）。 */
  function text(str, px, py, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,16,28,.85)', lw = 3.5 } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(str).width;
    if (align === 'center') px = clamp(px, w / 2 + 6, Math.max(w / 2 + 6, cw - w / 2 - 6));
    if (outline) { ctx.lineWidth = lw; ctx.strokeStyle = outline; ctx.strokeText(str, px, py); }
    ctx.fillStyle = color; ctx.fillText(str, px, py);
    world();
    return w;
  }
  const label = (str, x, y, o) => text(str, sx(x), sy(y), o);
  function floatText(str, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span');
    el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 60, ch - 50) + live.length * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt, g = 1) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'dust' || p.kind === 'smoke') { p.vx *= 1 - dt * 1.2; p.vy *= 1 - dt * 0.8; p.r += dt * p.max * (p.kind === 'smoke' ? 14 : 0.8); }
      else if (p.kind === 'chip' || p.kind === 'rain') p.vy += 30 * g * dt;
      else if (p.kind === 'confetti') { p.vy += 12 * g * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') p.vy += 10 * g * dt;
      else if (p.kind === 'ember') { p.vx += Math.sin(time * 3 + p.rot) * 20 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'dust') { ctx.fillStyle = `rgba(230,215,190,${0.55 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'smoke') { ctx.fillStyle = `rgba(90,90,100,${0.35 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'chip') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col || '#cfc6b6'; ctx.globalAlpha = Math.min(1, a * 2); ctx.beginPath(); ctx.moveTo(-p.r, 0); ctx.lineTo(0, -p.r * 0.7); ctx.lineTo(p.r, p.r * 0.3); ctx.closePath(); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark' || p.kind === 'ember') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#ffd34d'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (p.kind === 'rain') { ctx.strokeStyle = `rgba(200,225,255,${0.85 * a})`; ctx.lineWidth = p.r; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05); ctx.stroke(); }
    }
  }
  function confetti(x, y, k = 1) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(6, 20) * k; puff(x + rnd(-2, 2) * k, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(0.18, 0.34) * k, rnd(1.6, 2.8), cols[i % cols.length]); }
    for (let i = 0; i < 26; i++) { const a = rnd(6.28), v = rnd(3, 10) * k; puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(0.08, 0.16) * k, rnd(0.3, 0.8)); }
  }

  // =====================================================================
  // 玩法一：敲石頭工坊
  // =====================================================================
  const lvNow = () => M.level(kn.lv);
  const STONE = { chopper: ['#a1958a', '#6f655c'], flake: ['#8f99a3', '#5d6873'], handaxe: ['#b4a58e', '#7a6b56'], kokiselei: ['#7d7774', '#4b4646'] };
  /** 石頭上第 k 個方向（可以是小數）的點：翻面時左右顛倒。 */
  function ptAt(c, k, face = c.face, dr = 0) {
    const k0 = Math.floor(k), f = k - k0, r = mix(c.r[M.wrap(k0)], c.r[M.wrap(k0 + 1)], f) + dr, th = k * M.DTH;
    return [(face ? -1 : 1) * r * Math.cos(th), -r * Math.sin(th)];
  }
  const dirAt = (k, face) => { const th = k * M.DTH; return [(face ? -1 : 1) * Math.cos(th), -Math.sin(th)]; };
  /** 螢幕上的點 → 最近的方向 k。 */
  function aimFrom(px, py) {
    let x = wx(px), y = wy(py);
    if (kn.c.face) x = -x;
    let th = Math.atan2(-y, x); if (th < 0) th += Math.PI * 2;
    return M.wrap(Math.round(th / M.DTH));
  }
  const powerNow = () => (kn.charging ? M.powerAt(kn.hold) : 0);
  function resetKnap() {
    Object.assign(kn, { c: M.newCore(kn.lv), view: 0, stage: 'ready', charging: false, hold: 0, demo: false, auto: false, endT: 0, stars: 0, newBest: false, res: null, flyers: [], flip: null, hit: null, crack: null, plan: null, planT: 0, last: null, flash: 0, slow: 0, glow: 0 });
    kn.aim = lvNow().goal === 'edge' ? 0 : lvNow().goal === 'big' ? 3 : 0;
    kn.view = Math.max(...kn.c.r) + 0.4;   // 鏡頭：石頭放大到剛好塞滿畫面
    fit();
    parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || kn.stage === 'play' || !M.LEVELS[i]) return;
    ac(); kn.lv = i; kn.tries = 1; showRec = null; resetKnap(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startKnap(demo = false) {
    if (kn.stage === 'play') return;
    ac(); if (kn.stage !== 'ready') resetKnap();
    kn.demo = !!demo; kn.stage = 'play'; showRec = null; fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retryKnap() { if (kn.stage === 'play') return; kn.tries++; resetKnap(); startKnap(); }
  function demoKnap() { if (kn.stage === 'play') return; resetKnap(); startKnap(true); }
  function doFlip() {
    if (kn.stage !== 'play' || !lvNow().flip || kn.flip || kn.c.res) return;
    kn.c = M.flip(kn.c); kn.flip = { t: 0 }; kn.charging = false;
    tone('triangle', 300, 520, 0.18, 0.08); burst('bandpass', 900, 1600, 0.18, 0.06);
    renderPanel();
  }
  function rotateAim(d) { if (kn.stage !== 'play') return; kn.aim = M.wrap(kn.aim + d * (kn.c.face ? 1 : -1)); }
  function beginCharge() { if (kn.stage !== 'play' || kn.flip || kn.c.res) return false; ac(); kn.charging = true; kn.hold = 0; return true; }
  function release() {
    if (!kn.charging) return;
    kn.charging = false;
    if (kn.hold < M.TAP) return;   // 只是點一下：瞄準
    hit(kn.aim, M.powerAt(kn.hold));
  }
  /** 敲下去。 */
  function hit(k, p) {
    const before = kn.c, { core, out } = M.strike(kn.c, kn.lv, k, p);
    kn.c = core; kn.last = out; kn.hit = { t: 0, k, p, type: out.type };
    const [ex, ey] = ptAt(before, k), [dx, dy] = dirAt(k, before.face);
    if (out.type === 'flake') {
      tink(out.big);
      // 飛出去的石片
      const w = out.w, d = out.d, pts = [];
      for (let n = 0; n <= 8; n++) { const a = -1 + (2 * n) / 8; pts.push([a * w * 0.9, -d * 0.15 * (1 - a * a)]); }
      for (let n = 8; n >= 0; n--) { const a = -1 + (2 * n) / 8; pts.push([a * w * 0.9, d * (1 - a * a) * 0.9]); }
      kn.flyers.push({ pts, x: ex - dx * d * 0.4, y: ey - dy * d * 0.4, vx: dx * rnd(9, 14) + rnd(-2, 2), vy: dy * rnd(9, 14) - rnd(6, 10), rot: Math.atan2(dy, dx) + Math.PI / 2, vr: rnd(-8, 8), life: 1.6, big: out.big });
      for (let i = 0; i < (out.big ? 22 : 12); i++) puff(ex, ey, dx * rnd(4, 14) + rnd(-5, 5), dy * rnd(4, 14) - rnd(2, 8), 'chip', rnd(0.12, 0.3), rnd(0.5, 1.1), STONE[lvNow().id][0]);
      for (let i = 0; i < 8; i++) puff(ex, ey, dx * rnd(1, 4) + rnd(-2, 2), dy * rnd(1, 4) - rnd(0, 2), 'dust', rnd(0.2, 0.4), rnd(0.5, 1));
      if (!kn.demo && !kn.auto) {
        const L0 = lvNow();
        if (L0.goal === 'edge' && kn.c.flakes[kn.c.flakes.length - 1].zone) floatText(T(`刃 ${kn.c.flakes.filter((f) => f.zone).length} / ${L0.need}`, `Edge ${kn.c.flakes.filter((f) => f.zone).length} / ${L0.need}`), ex + dx * 3, ey - 4);
        else if (L0.goal === 'big') floatText(out.big ? T('🔪 大石片！', '🔪 Big flake!') : T('小石片', 'Small flake'), ex + dx * 3, ey - 4, out.big);
        else floatText(T('石片！', 'Flake!'), ex + dx * 3, ey - 4);
      }
      shake = Math.max(shake, out.big ? 0.12 : 0.06);
    } else if (out.type === 'bounce') {
      thunk(); shake = Math.max(shake, 0.08);
      floatText(T(`叩！${out.a}° 太鈍了`, `Clonk! ${out.a}° is too blunt`), ex + dx * 3, ey - 4);
    } else if (out.type === 'weak') {
      tone('triangle', 900, 700, 0.06, 0.08);
      for (let i = 0; i < 5; i++) puff(ex, ey, dx * rnd(1, 3), dy * rnd(1, 3) - 1, 'dust', rnd(0.15, 0.3), rnd(0.4, 0.8));
      floatText(T('太輕了，只掉一點粉', 'Too soft, just dust'), ex + dx * 3, ey - 4);
    } else if (out.type === 'break') {
      crackSnd(); shake = 0.5; kn.flash = 1; kn.slow = 0.7;
      const th = Math.atan2(dy, dx);
      kn.crack = { t: 0, ang: th + Math.PI / 2, ex, ey };
      for (let i = 0; i < 40; i++) { const a = rnd(6.28), v = rnd(4, 16); puff(rnd(-2, 2), rnd(-2, 2), Math.cos(a) * v, Math.sin(a) * v - 4, 'chip', rnd(0.15, 0.4), rnd(0.6, 1.4), STONE[lvNow().id][0]); }
    }
    if (kn.c.res) finishKnap(kn.c.res); else renderPanel();
  }
  function finishKnap(res) {
    const c = kn.c; kn.endT = 0; kn.charging = false; kn.res = res; kn.plan = null;
    if (res === 'win') {
      kn.stage = 'win'; kn.stars = M.stars(c, kn.lv); kn.glow = 1; kn.slow = 0.5; kn.flash = 0.6;
      confetti(0, -6, 1); fanfare(); buzz([40, 40, 80]);
      floatText(T('完成了！', 'Done!'), 0, 2, true);
      if (!kn.demo) {
        kn.newBest = kn.stars > (best[kn.lv] || 0);
        if (kn.newBest) { best[kn.lv] = kn.stars; save('kidsci-knapfire-stars', best); }
        unlock(['oldowan', 'habilis', 'runner', 'kokiselei'][kn.lv]);
      }
    } else {
      kn.stage = 'fail';
      if (res !== 'break') { tone('sine', 600, 200, 0.5, 0.14); setTimeout(() => tone('triangle', 180, 110, 0.3, 0.16), 260); buzz([60, 40, 90]); }
      if (res === 'dark') { stopRoar(); }
      floatText(res === 'break' ? T('啪！裂開了', 'Crack! It split') : res === 'notch' ? T('缺了一塊！', 'A chunk is gone!') : res === 'dark' ? T('天黑了…', 'Nightfall…') : T('手好酸…', 'Arm worn out…'), 0, -7, true);
      if (!kn.demo) unlock('goggles');
    }
    renderPanel();
  }
  /** 隊長示範：慢慢轉過去、蓄力、放開。 */
  function autoStep(dt) {
    if (kn.flip || kn.hit && kn.hit.t < 0.35) return;
    if (!kn.plan) { kn.plan = M.autoplan(kn.c, kn.lv); kn.planT = 0; }
    const P = kn.plan;
    kn.planT += dt;
    if (P.flip) { if (kn.planT > 0.35) { doFlip(); kn.plan = null; } return; }
    const diff = ((P.k - kn.aim + M.N * 1.5) % M.N) - M.N / 2;
    if (Math.abs(diff) > 0.5) { kn.aim = M.wrap(kn.aim + Math.sign(diff) * Math.min(Math.abs(diff), Math.ceil(dt * 40))); return; }
    kn.aim = P.k;
    if (!kn.charging) { if (kn.planT > 0.25) beginCharge(); return; }
    if (kn.hold * M.CHARGE >= P.p) { kn.charging = false; hit(P.k, M.powerAt(kn.hold)); kn.plan = null; }
  }
  function stepKnap(dt) {
    const sdt = kn.slow > 0 ? dt * 0.35 : dt;
    kn.slow = Math.max(0, kn.slow - dt); kn.flash = Math.max(0, kn.flash - dt * 2.5);
    stepParts(sdt);
    if (kn.flip) { kn.flip.t += dt / 0.42; if (kn.flip.t >= 1) kn.flip = null; }
    if (kn.hit) { kn.hit.t += dt; if (kn.hit.t > 0.5) kn.hit = null; }
    for (let i = kn.flyers.length - 1; i >= 0; i--) { const f = kn.flyers[i]; f.life -= sdt; f.vy += 32 * sdt; f.x += f.vx * sdt; f.y += f.vy * sdt; f.rot += f.vr * sdt; if (f.life <= 0) kn.flyers.splice(i, 1); }
    if (kn.stage === 'play') {
      if (kn.demo || kn.auto) autoStep(dt);
      else if (kn.keyRot) { kn.rotAcc = (kn.rotAcc || 0) + dt; if (kn.rotAcc > 0.07) { kn.rotAcc = 0; rotateAim(kn.keyRot); } }
      if (kn.charging) kn.hold += dt;
      if (lvNow().time) {
        kn.c = M.tick(kn.c, kn.lv, dt);
        const left = lvNow().time - kn.c.t;
        if (left < 20 && Math.floor(left) !== Math.floor(left + dt)) tone('square', 880, 860, 0.05, 0.03);
        if (kn.c.res) finishKnap(kn.c.res);
      }
    } else if (kn.stage !== 'ready') kn.endT += dt;
    if (kn.crack) kn.crack.t += sdt;
    kn.glow = Math.max(0, kn.glow - dt * 0.15);
    updateKnap();
  }

  // ---------- 畫敲石頭 ----------
  const SPECK = (() => { let a = 7; const r = () => ((a = (a * 16807) % 2147483647) / 2147483647); return Array.from({ length: 110 }, (_, i) => ({ a: r() * 6.283, r: Math.sqrt(r()), s: 0.05 + r() * 0.14, l: i % 3 })); })();
  function stonePath(c, face) { ctx.beginPath(); for (let k = 0; k < M.N; k++) { const [x, y] = ptAt(c, k, face); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.closePath(); }
  function drawStone(c, face, alpha = 1) {
    const id = lvNow().id, [light, dark] = STONE[id];
    ctx.save(); ctx.globalAlpha = alpha;
    // 影子
    ctx.save(); ctx.translate(0.6, 0.9); stonePath(c, face); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fill(); ctx.restore();
    stonePath(c, face);
    const g = ctx.createRadialGradient(-2.5, -3, 1, 0, 0, 12); g.addColorStop(0, light); g.addColorStop(1, dark);
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); stonePath(c, face); ctx.clip();
    // 斑點（石頭的紋理）
    for (const p of SPECK) { const R = 10 * p.r; ctx.fillStyle = p.l === 0 ? 'rgba(255,255,255,.12)' : p.l === 1 ? 'rgba(0,0,0,.14)' : 'rgba(120,90,60,.12)'; ctx.beginPath(); ctx.arc(R * Math.cos(p.a), R * Math.sin(p.a), p.s, 0, 7); ctx.fill(); }
    // 石片疤：新的面比較亮，有一圈一圈的波紋（貝殼狀斷口）
    for (const sc of c.scars) {
      const vis = sc.face === face, [x, y] = ptAt(c, sc.k, face, sc.d * 0.35), [dx, dy] = dirAt(sc.k, face), rot = Math.atan2(dy, dx);
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.fillStyle = vis ? 'rgba(255,246,228,.22)' : 'rgba(255,246,228,.07)';
      ctx.beginPath(); ctx.ellipse(0, 0, sc.d * 1.15, sc.w * 0.95, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = vis ? 'rgba(60,40,20,.35)' : 'rgba(60,40,20,.12)'; ctx.lineWidth = 0.07;
      for (let n = 1; n <= 3; n++) { ctx.beginPath(); ctx.ellipse(sc.d * 0.6, 0, sc.d * 0.35 * n, sc.w * 0.32 * n, 0, Math.PI * 0.55, Math.PI * 1.45); ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(40,30,20,.55)'; ctx.lineWidth = 0.09; stonePath(c, face); ctx.stroke();
    ctx.restore();
  }
  /** 邊的顏色：綠色＝角度小於 90 度可以敲；紅色＝太鈍。 */
  function drawEdges(c, face, alpha) {
    ctx.lineWidth = 0.34; ctx.lineCap = 'round';
    for (let k = 0; k < M.N; k++) {
      const a = c.ang[face][k], [x1, y1] = ptAt(c, k - 0.45, face, 0.16), [x2, y2] = ptAt(c, k + 0.45, face, 0.16);
      ctx.strokeStyle = a < M.BLUNT ? `rgba(91,226,138,${alpha})` : `rgba(255,107,90,${alpha * 0.75})`;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
  }
  function drawTarget(c, face) {
    const Tg = M.target(kn.lv); if (!Tg) return;
    // 打太深的地方標紅色
    ctx.fillStyle = 'rgba(255,80,60,.35)';
    for (let k = 0; k < M.N; k++) if (c.r[k] < Tg[k] - 0.25) { const [x, y] = ptAt({ r: Tg }, k, face); ctx.beginPath(); ctx.arc(x, y, 0.45, 0, 7); ctx.fill(); }
    ctx.setLineDash([0.5, 0.42]); ctx.lineWidth = 0.14; ctx.strokeStyle = 'rgba(255,248,225,.92)';
    ctx.beginPath(); for (let k = 0; k <= M.N; k++) { const [x, y] = ptAt({ r: Tg }, k % M.N, face); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke();
    ctx.setLineDash([]);
  }
  function drawZone(c, face) {
    const L0 = lvNow(); if (!L0.zone) return;
    const k0 = Math.round((L0.zone[0] * Math.PI / 180) / M.DTH), k1 = Math.round((L0.zone[1] * Math.PI / 180) / M.DTH);
    ctx.strokeStyle = `rgba(255,211,77,${0.35 + 0.2 * Math.sin(time * 3)})`; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
    ctx.beginPath(); for (let k = k0; k <= k1; k++) { const [x, y] = ptAt(c, k, face, 1.25); if (k === k0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke();
    const [lx, ly] = ptAt(c, 0, face, 2.6);
    label(T('🔪 刃', '🔪 Edge'), lx + (narrow ? -0.2 : 0.3), ly, { size: narrow ? 12 : 14, color: '#ffe9a8' });
  }
  /** 石錘：在瞄準的邊外面，蓄力越大拉得越遠，放開就敲下去。 */
  function drawHammer(c, face) {
    let k = kn.aim, p = powerNow(), back = 1.9 + 3.2 * p;
    if (kn.hit) { k = kn.hit.k; const t = kn.hit.t; back = t < 0.06 ? mix(1.9 + 3.2 * kn.hit.p, 1.45, t / 0.06) : kn.hit.type === 'bounce' ? 1.45 + 3.2 * Math.sin(Math.min(1, (t - 0.06) / 0.3) * Math.PI * 0.5) : mix(1.45, 2.6, Math.min(1, (t - 0.06) / 0.4)); }
    const [ex, ey] = ptAt(c, k, face), [dx, dy] = dirAt(k, face);
    const hx = ex + dx * back, hy = ey + dy * back;
    // 手臂（從畫面外伸進來）
    ctx.strokeStyle = '#c98b5e'; ctx.lineWidth = 1.1; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx + dx * 1.2, hy + dy * 1.2); ctx.lineTo(hx + dx * 6 + dy * 1.5, hy + dy * 6 - dx * 1.5); ctx.stroke();
    // 石錘
    const g = ctx.createRadialGradient(hx - 0.5, hy - 0.5, 0.2, hx, hy, 1.6); g.addColorStop(0, '#d9cdb8'); g.addColorStop(1, '#8a7b66');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(hx, hy, 1.45, 1.2, Math.atan2(dy, dx), 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(40,30,20,.5)'; ctx.lineWidth = 0.08; ctx.stroke();
    // 手指
    ctx.fillStyle = '#d99a6c'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + dx * 0.9 + dy * s * 0.9, hy + dy * 0.9 - dx * s * 0.9, 0.42, 0, 7); ctx.fill(); }
    // 撞擊的閃光
    if (kn.hit && kn.hit.t < 0.16 && kn.hit.type !== 'weak') { const a = 1 - kn.hit.t / 0.16; ctx.fillStyle = kn.hit.type === 'bounce' ? `rgba(255,120,90,${a})` : `rgba(255,250,220,${a})`; ctx.beginPath(); for (let n = 0; n < 10; n++) { const an = (n / 10) * 6.28, rr0 = n % 2 ? 0.5 : 1.6 * (1 + a); ctx.lineTo(ex + Math.cos(an) * rr0, ey + Math.sin(an) * rr0); } ctx.closePath(); ctx.fill(); }
  }
  /** 蓄力時的預覽：會被打掉的範圍（橘色），超過紅線就出現裂痕。 */
  function drawPreview(c, face) {
    if (!kn.charging || kn.hold < M.TAP * 0.6) return;
    const p = powerNow(), L0 = lvNow(), brk = M.brkLimit(c, kn.lv), k = kn.aim, green = c.ang[face][k] < M.BLUNT;
    if (p > brk) {   // 裂痕
      ctx.strokeStyle = `rgba(255,70,50,${0.6 + 0.4 * Math.sin(time * 30)})`; ctx.lineWidth = 0.14;
      const [ex, ey] = ptAt(c, k, face), [dx, dy] = dirAt(k, face);
      ctx.beginPath(); ctx.moveTo(ex, ey); let x = ex, y = ey; for (let n = 0; n < 6; n++) { x -= dx * 1.6 + dy * rnd(-0.7, 0.7); y -= dy * 1.6 - dx * rnd(-0.7, 0.7); ctx.lineTo(x, y); } ctx.stroke();
      return;
    }
    if (!green || p < L0.pMin) return;
    const rem = M.removal(c, k, M.depthFor(p, kn.lv));
    ctx.fillStyle = 'rgba(255,140,40,.75)'; ctx.beginPath();
    let first = true;
    for (let dk = -M.N / 2; dk <= M.N / 2; dk++) { const j = M.wrap(k + dk); if (rem[j] <= 0) continue; const [x, y] = ptAt(c, j, face); if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y); }
    for (let dk = M.N / 2; dk >= -M.N / 2; dk--) { const j = M.wrap(k + dk); if (rem[j] <= 0) continue; const [x, y] = ptAt(c, j, face, -rem[j]); ctx.lineTo(x, y); }
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#ffd08a'; ctx.lineWidth = 0.1; ctx.stroke();
  }
  /** 左上角：從側面看這個邊的角度。 */
  function drawAngleInset(c, face) {
    screen();
    const a = c.ang[face][kn.aim], ok = a < M.BLUNT, w = narrow ? 92 : 112, h = narrow ? 92 : 104, x0 = 8, y0 = 46;
    ctx.fillStyle = 'rgba(7,14,28,.8)'; rr(x0, y0, w, h, 12); ctx.fill();
    ctx.strokeStyle = ok ? '#5be28a' : '#ff6b5a'; ctx.lineWidth = 2; rr(x0, y0, w, h, 12); ctx.stroke();
    ctx.font = `700 ${narrow ? 10 : 11.5}px ${FONT}`; ctx.fillStyle = '#c6d3e0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(T('側面看這個邊', 'Edge, side view'), x0 + w / 2, y0 + 12);
    // 楔子：尖端在右邊（石錘從右邊敲）
    const tx = x0 + w - 14, ty = y0 + 44, len = w - 30, half = (a / 2) * Math.PI / 180, hh = Math.min(20, Math.tan(half) * len);
    ctx.save(); rr(x0 + 4, y0 + 22, w - 8, 44, 6); ctx.clip();
    ctx.fillStyle = STONE[lvNow().id][0];
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - len, ty - hh - (Math.tan(half) * len - hh)); ctx.lineTo(tx - len, ty + hh + (Math.tan(half) * len - hh)); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1;   // 90 度的參考線
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - 22, ty - 22); ctx.moveTo(tx, ty); ctx.lineTo(tx - 22, ty + 22); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = ok ? '#5be28a' : '#ff6b5a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(tx, ty, 13, Math.PI - half, Math.PI + half); ctx.stroke();
    ctx.restore();
    ctx.font = `800 ${narrow ? 13 : 15}px ${FONT}`; ctx.fillStyle = ok ? '#9ff0bd' : '#ffab9e';
    ctx.fillText(`∠ ${a}° ${ok ? '✓' : '✗'}`, x0 + w / 2, y0 + h - 30);
    ctx.font = `700 ${narrow ? 10.5 : 11.5}px ${FONT}`; ctx.fillText(ok ? T('小於 90°，可以敲', 'Under 90°: strike') : T('太鈍，會彈開', 'Too blunt: bounces'), x0 + w / 2, y0 + h - 12);
    world();
  }
  /** 右邊：力氣條（灰＝太輕、綠＝剛好、金＝大石片、紅＝會裂開）。 */
  function drawPower(c) {
    screen();
    const L0 = lvNow(), brk = M.brkLimit(c, kn.lv), w = narrow ? 16 : 20, x = cw - w - (narrow ? 6 : 10), top = 52, bot = ch - 40, H = bot - top;
    const yAt = (p) => bot - p * H;
    ctx.fillStyle = 'rgba(7,14,28,.75)'; rr(x - 4, top - 6, w + 8, H + 12, 10); ctx.fill();
    ctx.fillStyle = '#4b5868'; ctx.fillRect(x, yAt(L0.pMin), w, L0.pMin * H);
    ctx.fillStyle = '#3fbf74'; ctx.fillRect(x, yAt(brk), w, (brk - L0.pMin) * H);
    if (L0.goal === 'big') { const pb = M.powerFor(M.BIG, kn.lv); if (pb < brk) { ctx.fillStyle = '#f4c26f'; ctx.fillRect(x, yAt(brk), w, (brk - pb) * H); } }
    ctx.fillStyle = '#d9483a'; ctx.fillRect(x, top, w, yAt(brk) - top);
    ctx.fillStyle = '#fff'; ctx.fillRect(x - 4, yAt(brk) - 1.5, w + 8, 3);
    const p = kn.charging ? powerNow() : kn.hit ? kn.hit.p : 0;
    if (p > 0) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 5, yAt(p)); ctx.lineTo(x - 13, yAt(p) - 7); ctx.lineTo(x - 13, yAt(p) + 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillRect(x - 2, yAt(p) - 2, w + 4, 4); }
    ctx.font = `800 ${narrow ? 10 : 11}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#c6d3e0';
    ctx.fillText(T('力氣', 'Power'), x + w / 2, top - 14 < 40 ? bot + 14 : top - 14);
    world();
  }
  function drawHud(c) {
    const L0 = lvNow(), t = LEVEL_TEXT[L0.id];
    text(`${t.ico} ${T(`第 ${kn.lv + 1} 關：`, `Level ${kn.lv + 1}: `)}${L(t.name)}`, cw / 2, 16, { size: narrow ? 13 : 15 });
    let info = kn.demo ? T('👀 隊長示範', '👀 Captain demo') : T(`🔨 剩 ${L0.strikes - c.strikes} 下`, `🔨 ${L0.strikes - c.strikes} strikes left`);
    if (L0.time) info += T(` · ☀️ ${Math.max(0, Math.ceil(L0.time - c.t))} 秒`, ` · ☀️ ${Math.max(0, Math.ceil(L0.time - c.t))} s`);
    text(info, cw / 2, 35, { size: 12, color: '#fff3d6' });
    // 進度
    const prog = M.progress(c, kn.lv);
    let ptxt;
    if (L0.goal === 'edge') ptxt = T(`刃：${c.flakes.filter((f) => f.zone).length} / ${L0.need} 片`, `Edge: ${c.flakes.filter((f) => f.zone).length} / ${L0.need} flakes`);
    else if (L0.goal === 'big') ptxt = T(`大石片：${c.flakes.filter((f) => f.big).length} / ${L0.need}`, `Big flakes: ${c.flakes.filter((f) => f.big).length} / ${L0.need}`);
    else ptxt = T(`輪廓 ${Math.min(100, Math.round((prog / L0.fit) * 100))}% · 對稱 ${Math.round(M.symmetry(c) * 100)}%`, `Shape ${Math.min(100, Math.round((prog / L0.fit) * 100))}% · Symmetry ${Math.round(M.symmetry(c) * 100)}%`);
    screen();
    const bw = Math.min(narrow ? 150 : 220, cw - 150), bx = cw / 2 - bw / 2, by = ch - 22;
    ctx.fillStyle = 'rgba(7,14,28,.75)'; rr(bx - 6, by - 14, bw + 12, 28, 14); ctx.fill();
    ctx.fillStyle = '#24384d'; rr(bx, by + 3, bw, 6, 3); ctx.fill();
    ctx.fillStyle = '#f4c26f'; rr(bx, by + 3, bw * clamp(L0.goal === 'shape' ? prog / L0.fit : prog, 0, 1), 6, 3); ctx.fill();
    world();
    text(ptxt, cw / 2, by - 4, { size: narrow ? 11 : 12, color: '#fff' });
    if (L0.flip && (kn.stage === 'play' || kn.stage === 'ready')) text(c.face ? T('🔄 背面', '🔄 Back') : T('正面', 'Front'), narrow ? 54 : 64, (narrow ? 46 + 92 : 46 + 104) + 14, { size: 12, color: '#cfe9f1' });
  }
  function drawKnap() {
    const c = kn.c, L0 = lvNow();
    // 背景：湖邊的沙地
    screen();
    const dark = L0.time ? clamp((c.t / L0.time - 0.55) / 0.45, 0, 1) : 0;
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, `rgb(${mix(214, 60, dark)},${mix(170, 50, dark)},${mix(120, 70, dark)})`); g.addColorStop(1, `rgb(${mix(150, 30, dark)},${mix(110, 26, dark)},${mix(74, 40, dark)})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc((i * 97.3) % cw, (i * 53.7) % ch, 1 + (i % 3), 0, 7); ctx.fill(); }
    world();
    // 墊在下面的大石頭（砧）
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(0.8, 1.2, 13.5, 12, 0, 0, 7); ctx.fill();
    // 翻面動畫
    let face = c.face, scaleX = 1;
    if (kn.flip) { const t = kn.flip.t; scaleX = Math.abs(Math.cos(Math.PI * t)); face = t < 0.5 ? 1 - c.face : c.face; }
    ctx.save(); ctx.scale(Math.max(0.03, scaleX), 1);
    if (kn.crack) {   // 裂成兩半
      const t = Math.min(1, kn.crack.t / 0.5), a = kn.crack.ang, nx = Math.cos(a + Math.PI / 2), ny = Math.sin(a + Math.PI / 2), sep = ease(t) * 2.2;
      for (const s of [-1, 1]) {
        ctx.save(); ctx.translate(nx * sep * s, ny * sep * s + ease(t) * 0.6); ctx.rotate(s * 0.12 * ease(t));
        ctx.beginPath(); const L1 = 40; ctx.moveTo(Math.cos(a) * L1, Math.sin(a) * L1); ctx.lineTo(-Math.cos(a) * L1, -Math.sin(a) * L1); ctx.lineTo(-Math.cos(a) * L1 + nx * L1 * s, -Math.sin(a) * L1 + ny * L1 * s); ctx.lineTo(Math.cos(a) * L1 + nx * L1 * s, Math.sin(a) * L1 + ny * L1 * s); ctx.closePath(); ctx.clip();
        drawStone(c, face); ctx.restore();
      }
      ctx.strokeStyle = 'rgba(30,20,10,.5)'; ctx.lineWidth = 0.1;
    } else {
      drawStone(c, face);
      if (kn.glow > 0) { ctx.save(); stonePath(c, face); ctx.strokeStyle = `rgba(255,230,140,${kn.glow * (0.6 + 0.4 * Math.sin(time * 8))})`; ctx.lineWidth = 0.5; ctx.stroke(); ctx.restore(); }
      if (kn.stage === 'ready' || kn.stage === 'play') { drawZone(c, face); drawTarget(c, face); if (!kn.flip) drawEdges(c, face, 0.9); }
      else if (L0.goal === 'shape') drawTarget(c, face);
    }
    ctx.restore();
    // 飛出去的石片
    for (const f of kn.flyers) {
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.globalAlpha = Math.min(1, f.life * 2);
      ctx.fillStyle = f.big ? '#efe3c8' : '#d8ccb6'; ctx.strokeStyle = 'rgba(60,40,20,.6)'; ctx.lineWidth = 0.07;
      ctx.beginPath(); f.pts.forEach(([x, y], n) => (n ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore(); ctx.globalAlpha = 1;
    }
    if ((kn.stage === 'ready' || kn.stage === 'play') && !kn.flip && !kn.crack) { drawHammer(c, c.face); drawPreview(c, c.face); }
    drawParts();
    if (kn.flash > 0) { screen(); ctx.fillStyle = `rgba(255,250,235,${kn.flash * 0.55})`; ctx.fillRect(0, 0, cw, ch); world(); }
    if (dark > 0.3 && kn.stage !== 'win') { // 暗處的鬣狗眼睛
      screen(); ctx.fillStyle = `rgba(255,220,90,${(dark - 0.3) * (0.6 + 0.4 * Math.sin(time * 2))})`;
      for (const [x, y] of [[cw * 0.12, ch * 0.82], [cw * 0.9, ch * 0.2]]) { ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.arc(x + 10, y, 3, 0, 7); ctx.fill(); }
      world();
    }
    if (kn.stage === 'ready' || kn.stage === 'play') { drawAngleInset(c, c.face); drawPower(c); }
    drawHud(c);
    if (kn.stage === 'ready' || (kn.stage === 'play' && !kn.demo && c.strikes === 0 && !kn.charging)) {
      const k = 0.5 + 0.5 * Math.sin(time * 4);
      text(T('按住石頭的邊 → 放開就敲！', 'Hold on the edge, let go to strike!'), cw / 2, ch - 50, { size: narrow ? 13.5 : 16, color: `rgba(255,243,214,${0.6 + 0.4 * k})` });
    }
    if (kn.stage === 'win' && L0.goal === 'shape') text(T(`🏆 對稱 ${Math.round(M.symmetry(c) * 100)}%`, `🏆 Symmetry ${Math.round(M.symmetry(c) * 100)}%`), cw / 2, 58, { size: 17, color: '#ffe9a8' });
  }

  // =====================================================================
  // 玩法二：第一場 BBQ
  // =====================================================================
  const nNow = () => M.night(bb.n);
  const SLOT = [[-112, 168], [0, 205], [112, 168]];
  const STONEPOS = [[-190, 70], [-205, 118], [-190, 166]];
  const BASKET = { x: -262, y: 268 };
  const basketPos = (i) => [-342 + i * 42, 250];
  const WOODPOS = [-70, 292];
  const EATER = [292, 108];
  function resetBbq() {
    Object.assign(bb, { s: M.bbqStart(bb.n), stage: 'ready', demo: false, auto: false, endT: 0, stars: 0, newBest: false, wait: 0 });
    parts.length = 0; stopRoar();
  }
  function selectNight(i) {
    if (i > unlockedNight() || bb.stage === 'play' || !M.NIGHTS[i]) return;
    ac(); bb.n = i; bb.tries = 1; showRec = null; resetBbq(); pop(560, 0.1); renderPanel();
  }
  function startBbq(demo = false) {
    if (bb.stage === 'play') return;
    ac(); if (bb.stage !== 'ready') resetBbq();
    bb.demo = !!demo; bb.stage = 'play'; showRec = null; fresh = null;
    burst('lowpass', 300, 1600, 0.5, 0.25); tone('sine', 300, 600, 0.3, 0.08);
    renderPanel(); scrollToGame();
  }
  function retryBbq() { if (bb.stage === 'play') return; bb.tries++; resetBbq(); startBbq(); }
  function demoBbq() { if (bb.stage === 'play') return; resetBbq(); startBbq(true); }
  /** 做一個動作，並配上聲音和飄字。 */
  function act(name, byUser = true) {
    if (bb.stage !== 'play' || (byUser && (bb.demo || bb.auto))) return;
    ac();
    const s0 = bb.s, s1 = name.startsWith('grill:') ? M.toGrill(s0, +name.slice(6)) : M.bbqApply(s0, name);
    if (s1 === s0) {
      if (byUser) {
        if (name.startsWith('grill') && !s0.grill.includes(null)) floatText(T('火邊的石頭滿了', 'The hot stones are full'), 0, 120);
        else if (name === 'slice') floatText(T('沒有要切的肉', 'No meat to slice'), BASKET.x, 200);
        else if (name.startsWith('grill') || name === 'raw') floatText(T('籃子空了，等一下', 'Basket empty, wait a moment'), BASKET.x, 200);
        tone('triangle', 260, 200, 0.08, 0.06);
      }
      return;
    }
    bb.s = s1;
    if (name === 'wood') { burst('lowpass', 400, 1800, 0.35, 0.3); tone('triangle', 160, 90, 0.15, 0.15); for (let i = 0; i < 16; i++) puff(rnd(-30, 30), 100, rnd(-60, 60), rnd(-260, -120), 'ember', rnd(2, 4), rnd(0.6, 1.3), '#ffb347'); if (s1.fuel > M.HOT) floatText(T('🔥 火太大了，小心烤焦', '🔥 Too hot, food will burn'), 0, 20); else floatText(T('🪵 加柴', '🪵 Wood on'), 0, 40); }
    else if (name === 'stone') { thunk(); floatText(T(`🪨 擋風石 ${s1.stones} / 3`, `🪨 Windbreak ${s1.stones} / 3`), -200, 40); if (s1.stones >= 3) { ding(); } }
    else if (name === 'slice') { burst('highpass', 3000, 1800, 0.14, 0.18); setTimeout(() => burst('highpass', 3200, 1900, 0.12, 0.16), 120); floatText(T('🔪 用石片切成小塊', '🔪 Sliced with a flake'), BASKET.x, 190); mission('slice'); }
    else if (name.startsWith('grill')) { burst('highpass', 2600, 1400, 0.6, 0.12); pop(420, 0.08); }
    else if (name === 'raw') { pop(380, 0.08); floatText(T('😬 生吃…', '😬 Eating it raw…'), EATER[0], EATER[1] - 140); }
    else if (name.startsWith('serve')) {
      const f = s1.plate[s1.plate.length - 1];
      if (f.burnt) { tone('sawtooth', 220, 110, 0.3, 0.06); floatText(T('焦了！苦苦的', 'Burnt! Bitter'), SLOT[+name.slice(5)][0], 110); }
      else if (f.cooked) { ding(); floatText(T('香噴噴！', 'Smells great!'), SLOT[+name.slice(5)][0], 110); }
      else floatText(T('還沒熟…', 'Not cooked yet…'), SLOT[+name.slice(5)][0], 110);
    }
    renderPanel();
  }
  function stepBbq(dt) {
    stepParts(dt);
    if (bb.stage === 'play') {
      const s0 = bb.s;
      if (bb.demo || bb.auto) { bb.wait -= dt; if (bb.wait <= 0) { const a = M.bbqAuto(bb.s, bb.n); if (a) { act(a, false); bb.wait = 0.7; } } }
      bb.s = M.bbqStep(bb.s, dt, bb.n);
      const s = bb.s;
      // 事件
      if (s.eaten.length > s0.eaten.length) {
        const e = s.eaten[s.eaten.length - 1];
        floatText(`🧠 +${e.net.toFixed(1)}`, 0, -200, e.net > 8);
        pop(e.net > 8 ? 990 : 520, 0.1);
        if (!e.cooked && !e.burnt) done.rawTry = true;
        if (e.cooked) done.cookTry = true;
        if (done.rawTry && done.cookTry) mission('compare');
        renderPanel();
      }
      if (s.basket.length > s0.basket.length && s.later.length < s0.later.length) { tone('triangle', 520, 700, 0.1, 0.06); floatText(T('🧺 有人帶食物回來了', '🧺 Someone brought food back'), BASKET.x, 190); }
      if (s.stolen > s0.stolen) { tone('sawtooth', 300, 120, 0.5, 0.1); floatText(T('🐺 鬣狗偷走一塊肉！', '🐺 A hyena stole some meat!'), 300, 200, true); buzz([80, 40, 80]); }
      s.grill.forEach((f, i) => { const g0 = s0.grill[i]; if (f && g0 && g0.c < M.DONE && f.c >= M.DONE) { ding(); floatText(T('熟了！點它', 'Done! Tap it'), SLOT[i][0], 120); } if (f && g0 && g0.c < M.BURN && f.c >= M.BURN) { tone('sawtooth', 200, 100, 0.25, 0.05); floatText(T('烤焦了！', 'Burnt!'), SLOT[i][0], 120); } });
      if (M.windy(s, bb.n) && !M.windy(s0, bb.n)) { burst('bandpass', 400, 900, 3.5, 0.18, 0, 0.6); floatText(s.stones >= 3 ? T('💨 起風了，擋風石擋住了！', '💨 Wind! The windbreak holds!') : T('💨 起風了！火燒得好快', '💨 Wind! The fire burns fast'), -150, -60); }
      if (M.rainy(s, bb.n) && !M.rainy(s0, bb.n)) floatText(T('🌧️ 下雨了！多加柴', '🌧️ Rain! Add more wood'), 0, -60, true);
      if (M.rainy(s, bb.n)) for (let i = 0; i < 9; i++) puff(rnd(-520, 520), rnd(-360, 0), -80, rnd(800, 1000), 'rain', 3, 0.8);
      if (s.fuel > 0 && Math.random() < dt * 10 * M.heat(s)) puff(rnd(-25, 25), 105, rnd(-20, 20) + (M.windy(s, bb.n) && s.stones < 3 ? 90 : 0), rnd(-200, -90), 'ember', rnd(1.5, 3.5), rnd(0.5, 1.1), Math.random() < 0.5 ? '#ffcf5a' : '#ff8a3d');
      s.grill.forEach((f, i) => { if (f && f.c >= M.BURN * 0.85 && Math.random() < dt * 8) puff(SLOT[i][0] + rnd(-10, 10), SLOT[i][1] - 20, rnd(-10, 10), rnd(-80, -40), 'smoke', 8, 1.4); });
      if (s.fuel > 0 && Math.random() < dt * 3) burst('highpass', 3000 + rnd(2000), 1500, 0.04, 0.05 + 0.04 * M.heat(s));
      setRoar(s.fuel > 0 ? 0.05 + 0.07 * M.heat(s) : 0, 300 + 300 * M.heat(s));
      if (s.res) finishBbq(s.res);
      else if (s.fuel < M.LOW && s0.fuel >= M.LOW) { tone('square', 660, 640, 0.08, 0.04); setTimeout(() => tone('square', 660, 640, 0.08, 0.04), 160); }
    } else if (bb.stage !== 'ready') bb.endT += dt;
    updateBbq();
  }
  function finishBbq(res) {
    const s = bb.s; bb.endT = 0; stopRoar();
    if (res === 'win') {
      bb.stage = 'win'; bb.stars = M.bbqStars(s, bb.n);
      confetti(0, -150, 22); fanfare(); buzz([40, 40, 80]);
      floatText(T('🧠 大腦能量滿了！', '🧠 Brain energy full!'), 0, -120, true);
      if (!bb.demo) {
        bb.newBest = bb.stars > (nbest[bb.n] || 0);
        if (bb.newBest) { nbest[bb.n] = bb.stars; save('kidsci-knapfire-nights', nbest); }
        unlock(['wonderwerk', 'chew', 'dmanisi'][bb.n]);
        if (bb.n === 1) mission('wind');
        if (bb.n === 2) mission('rain');
      }
    } else {
      bb.stage = 'fail';
      tone('sine', 500, 180, 0.6, 0.14); buzz([60, 40, 90]);
      floatText(res === 'out' ? T('火熄了…', 'The fire is out…') : res === 'food' ? T('吃完了…', 'No food left…') : T('天黑了…', 'Nightfall…'), 0, -40, true);
      if (!bb.demo) unlock('goggles');
    }
    renderPanel();
  }

  // ---------- 畫 BBQ ----------
  function drawFood(f, x, y, k = 1) {
    const c = f.c ?? 0, burnt = c >= M.BURN, cooked = c >= M.DONE;
    const tone2 = (raw, ck, bt) => (burnt ? bt : cooked ? ck : raw);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    const pieces = f.cut ? [[-12, -4, 0.62], [10, -6, 0.6], [0, 8, 0.62]] : [[0, 0, 1]];
    for (const [px, py, s] of pieces) {
      ctx.save(); ctx.translate(px, py); ctx.scale(s, s);
      if (f.kind === 'tuber') {
        const col = tone2('#b8774a', '#e3a24a', '#2b2220');
        ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, 26, 15, -0.3, 0, 7); ctx.fill();
        ctx.fillStyle = tone2('#8d5534', '#c9792d', '#151010'); for (const [a, b] of [[-10, -4], [6, 3], [12, -5]]) { ctx.beginPath(); ctx.arc(a, b, 2, 0, 7); ctx.fill(); }
        if (cooked && !burnt) { ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.ellipse(-4, -3, 10, 5, -0.3, 0, 7); ctx.fill(); }
      } else {
        ctx.fillStyle = tone2('#e0545c', '#a8582f', '#241a17'); ctx.beginPath(); ctx.ellipse(0, 0, 25, 17, 0.2, 0, 7); ctx.fill();
        ctx.fillStyle = tone2('#f6c9c4', '#d99a5c', '#3a2a24'); ctx.beginPath(); ctx.ellipse(-6, -4, 9, 5, 0.2, 0, 7); ctx.fill();
        if (!f.cut) { ctx.fillStyle = '#f3ead8'; ctx.fillRect(18, -4, 18, 7); ctx.beginPath(); ctx.arc(37, -4, 4.5, 0, 7); ctx.arc(37, 4, 4.5, 0, 7); ctx.fill(); }
        if (cooked && !burnt) { ctx.strokeStyle = 'rgba(70,30,10,.6)'; ctx.lineWidth = 3; for (const o of [-8, 4]) { ctx.beginPath(); ctx.moveTo(o - 8, -10); ctx.lineTo(o + 6, 10); ctx.stroke(); } }
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function person(x, y, k, chewing, happy, cold) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    const skin = '#a86a45', hair = '#3b2a20';
    const shiver = cold ? Math.sin(time * 40) * 1.5 : 0;
    ctx.translate(shiver, 0);
    ctx.fillStyle = '#7a5a3a'; ctx.beginPath(); ctx.ellipse(0, 70, 46, 14, 0, 0, 7); ctx.fill();   // 坐的石頭
    ctx.fillStyle = skin; rr(-26, -10, 52, 74, 22); ctx.fill();   // 身體
    ctx.fillStyle = '#8a5a34'; rr(-28, 34, 56, 26, 8); ctx.fill();   // 獸皮
    // 頭：眉骨突出
    ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(0, -38, 30, 32, 0, 0, 7); ctx.fill();
    ctx.fillStyle = hair; ctx.beginPath(); ctx.ellipse(0, -60, 31, 16, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#93593a'; rr(-26, -50, 52, 9, 5); ctx.fill();
    ctx.fillStyle = '#1d1410'; for (const ex of [-11, 11]) { ctx.beginPath(); ctx.arc(ex, -40, happy ? 2.5 : 3.5, 0, 7); ctx.fill(); }
    const jaw = chewing ? Math.abs(Math.sin(time * 14)) * 7 : 0;
    ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(0, -16 + jaw * 0.5, 20, 12 + jaw * 0.4, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3b1e12'; ctx.lineWidth = 3; ctx.beginPath();
    if (chewing) { ctx.moveTo(-8, -14 + jaw); ctx.lineTo(8, -14 + jaw); }
    else if (happy) ctx.arc(0, -20, 9, 0.2, Math.PI - 0.2);
    else { ctx.moveTo(-8, -12); ctx.lineTo(8, -14); }
    ctx.stroke();
    if (chewing) { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.font = `800 16px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText(Math.sin(time * 7) > 0 ? T('嚼', 'chomp') : T('嚼', 'chew'), 40, -24 - jaw); }
    ctx.restore();
  }
  function brainIcon(x, y, k, pulse) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k * (1 + pulse * 0.08 * Math.sin(time * 10)), k);
    ctx.fillStyle = '#f2a6c0'; ctx.strokeStyle = '#b8587a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); for (const [a, b, r] of [[-14, -6, 15], [0, -12, 16], [14, -6, 15], [-16, 8, 13], [16, 8, 13], [0, 6, 16]]) { ctx.moveTo(a + r, b); ctx.arc(a, b, r, 0, 7); } ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.bezierCurveTo(-4, -10, 4, 2, 0, 18); ctx.moveTo(-20, -2); ctx.quadraticCurveTo(-10, 2, -14, 12); ctx.moveTo(20, -2); ctx.quadraticCurveTo(10, 2, 14, 12); ctx.stroke();
    ctx.restore();
  }
  function drawBbq() {
    const s = bb.s, N0 = nNow(), prog = clamp(s.t / N0.day, 0, 1), cold = s.fuel <= 0;
    // 天空：下午 → 黃昏 → 晚上
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    const top = [[110, 160, 220], [70, 60, 120], [12, 16, 40]], low = [[250, 200, 130], [240, 120, 70], [40, 30, 50]];
    const seg = prog < 0.5 ? 0 : 1, f = prog < 0.5 ? prog / 0.5 : (prog - 0.5) / 0.5;
    const cc = (A) => A[seg].map((v, i) => Math.round(mix(v, A[seg + 1][i], f))).join(',');
    g.addColorStop(0, `rgb(${cc(top)})`); g.addColorStop(0.62, `rgb(${cc(low)})`); g.addColorStop(1, '#2a1c12');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 太陽往下掉
    ctx.fillStyle = `rgba(255,${Math.round(mix(230, 140, prog))},120,${1 - prog * 0.8})`; ctx.beginPath(); ctx.arc(330, mix(-250, 40, prog), 34, 0, 7); ctx.fill();
    if (prog > 0.6) { ctx.fillStyle = `rgba(255,255,255,${(prog - 0.6) * 2})`; for (let i = 0; i < 24; i++) { ctx.beginPath(); ctx.arc(-390 + ((i * 131) % 780), -320 + ((i * 71) % 220), 1.6, 0, 7); ctx.fill(); } }
    // 遠山和金合歡樹
    ctx.fillStyle = `rgba(60,40,40,${0.5 + prog * 0.3})`; ctx.beginPath(); ctx.moveTo(-1200, 20); for (let x = -1200; x <= 1200; x += 40) ctx.lineTo(x, 0 - 30 * Math.sin(x * 0.01) - 20 * Math.sin(x * 0.023)); ctx.lineTo(1200, 20); ctx.fill();
    ctx.fillStyle = '#2a1d16'; ctx.fillRect(150, -60, 8, 70); ctx.beginPath(); ctx.ellipse(154, -66, 70, 16, 0, 0, 7); ctx.fill();
    // 地面
    const gg = ctx.createLinearGradient(0, 0, 0, 330); gg.addColorStop(0, '#6b4a2e'); gg.addColorStop(1, '#3b2818'); ctx.fillStyle = gg; ctx.fillRect(-3000, 10, 6000, 3000);
    // 洞穴（奇蹟洞那樣的洞口）
    ctx.fillStyle = '#4a3528'; ctx.beginPath(); ctx.moveTo(-420, 40); ctx.quadraticCurveTo(-380, -170, -250, -150); ctx.quadraticCurveTo(-180, -140, -170, 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#140d0a'; ctx.beginPath(); ctx.moveTo(-360, 30); ctx.quadraticCurveTo(-330, -100, -265, -95); ctx.quadraticCurveTo(-215, -90, -215, 30); ctx.closePath(); ctx.fill();
    // 火光
    const h = M.heat(s), fl = s.fuel / 100;
    if (s.fuel > 0) { const rg = ctx.createRadialGradient(0, 110, 10, 0, 110, 180 + 140 * fl); rg.addColorStop(0, `rgba(255,170,80,${0.35 + 0.25 * fl})`); rg.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 110, 340, 0, 7); ctx.fill(); }
    // 擋風石
    STONEPOS.forEach(([x, y], i) => {
      if (i < s.stones) { ctx.fillStyle = '#8d8173'; ctx.beginPath(); ctx.ellipse(x, y, 30, 24, 0.3, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 3; ctx.stroke(); }
      else if (N0.wind && bb.stage !== 'win') { ctx.strokeStyle = `rgba(255,243,214,${0.35 + 0.25 * Math.sin(time * 4)})`; ctx.setLineDash([6, 6]); ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, 30, 24, 0.3, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    });
    // 火堆：石頭圈、木柴、火焰
    ctx.fillStyle = '#3a2a20'; ctx.beginPath(); ctx.ellipse(0, 132, 80, 26, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5b3b22'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    for (const [a, b, c2, d] of [[-55, 140, 50, 118], [-45, 118, 55, 142], [-10, 146, 10, 112]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c2, d); ctx.stroke(); }
    if (s.fuel > 0) {
      const lean = M.windy(s, bb.n) && s.stones < 3 ? 40 : M.windy(s, bb.n) ? 10 : 0;
      for (let n = 0; n < 3; n++) {
        const hgt = (40 + 120 * fl) * (1 - n * 0.25) * (0.9 + 0.1 * Math.sin(time * 13 + n)), w = (30 + 30 * fl) * (1 - n * 0.22);
        ctx.fillStyle = ['#ff6a2b', '#ffa53a', '#ffe28a'][n];
        ctx.beginPath(); ctx.moveTo(-w, 128); ctx.quadraticCurveTo(-w * 0.8 + lean * 0.3, 128 - hgt * 0.6, lean + Math.sin(time * 9 + n) * 6, 128 - hgt); ctx.quadraticCurveTo(w * 0.8 + lean * 0.3, 128 - hgt * 0.6, w, 128); ctx.closePath(); ctx.fill();
      }
    } else { for (let i = 0; i < 2; i++) if (Math.random() < 0.2) puff(rnd(-20, 20), 110, rnd(-10, 10), rnd(-60, -30), 'smoke', 6, 1.5); }
    // 火邊的石頭（烤盤）和食物
    SLOT.forEach(([x, y], i) => {
      ctx.fillStyle = '#6e6259'; ctx.beginPath(); ctx.ellipse(x, y + 14, 48, 16, 0, 0, 7); ctx.fill();
      ctx.fillStyle = h > 0 ? `rgba(255,120,60,${0.15 + 0.15 * h})` : 'rgba(0,0,0,0)'; ctx.beginPath(); ctx.ellipse(x, y + 12, 40, 11, 0, 0, 7); ctx.fill();
      const f2 = s.grill[i];
      if (f2) {
        drawFood(f2, x, y - 2, 1.05);
        // 烤的進度圈
        const r0 = 34, cpr = Math.min(f2.c, M.BURN) / M.BURN;
        ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.arc(x, y - 4, r0, 0, 7); ctx.stroke();
        ctx.strokeStyle = f2.c >= M.BURN ? '#555' : f2.c >= M.DONE ? '#ffd34d' : '#ff8a3d'; ctx.beginPath(); ctx.arc(x, y - 4, r0, -Math.PI / 2, -Math.PI / 2 + cpr * Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; const ad = -Math.PI / 2 + (M.DONE / M.BURN) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(ad) * (r0 - 6), y - 4 + Math.sin(ad) * (r0 - 6)); ctx.lineTo(x + Math.cos(ad) * (r0 + 6), y - 4 + Math.sin(ad) * (r0 + 6)); ctx.stroke();
        if (f2.c >= M.DONE && f2.c < M.BURN) { ctx.strokeStyle = `rgba(255,230,120,${0.5 + 0.5 * Math.sin(time * 10)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - 4, r0 + 8, 0, 7); ctx.stroke(); }
      }
    });
    // 籃子和柴堆
    // 籃子：編起來的碗形
    ctx.save(); ctx.beginPath(); ctx.moveTo(BASKET.x - 112, BASKET.y - 6); ctx.lineTo(BASKET.x + 112, BASKET.y - 6); ctx.quadraticCurveTo(BASKET.x + 104, BASKET.y + 52, BASKET.x, BASKET.y + 54); ctx.quadraticCurveTo(BASKET.x - 104, BASKET.y + 52, BASKET.x - 112, BASKET.y - 6); ctx.closePath();
    ctx.fillStyle = '#c3935a'; ctx.fill(); ctx.clip();
    ctx.strokeStyle = '#8d6232'; ctx.lineWidth = 3; for (let y = BASKET.y + 4; y < BASKET.y + 56; y += 10) { ctx.beginPath(); ctx.moveTo(BASKET.x - 120, y); ctx.lineTo(BASKET.x + 120, y); ctx.stroke(); }
    for (let x = BASKET.x - 110; x < BASKET.x + 112; x += 18) { ctx.beginPath(); ctx.moveTo(x, BASKET.y - 6); ctx.lineTo(x + 4, BASKET.y + 56); ctx.stroke(); }
    ctx.restore(); ctx.fillStyle = '#a77a43'; rr(BASKET.x - 116, BASKET.y - 12, 232, 10, 5); ctx.fill();
    s.basket.slice(0, 5).forEach((f2, i) => { const [x, y] = basketPos(i); drawFood(f2, x, y, 0.72); });
    if (s.basket.length > 5) label(`+${s.basket.length - 5}`, BASKET.x + 90, BASKET.y - 30, { size: 13 });
    ctx.fillStyle = '#9a6838'; for (let i = 0; i < 4; i++) { rr(WOODPOS[0] - 44 + (i % 2) * 8, WOODPOS[1] - 10 - i * 11, 88, 12, 6); ctx.fill(); }
    ctx.fillStyle = '#f0c98e'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(WOODPOS[0] + 44 + (i % 2) * 8, WOODPOS[1] - 4 - i * 11, 5, 0, 7); ctx.fill(); }
    if (bb.stage === 'play' && s.fuel < M.LOW + 15) label(T('🪵 點柴堆加柴', '🪵 Tap to add wood'), WOODPOS[0], WOODPOS[1] - 62, { size: narrow ? 11 : 13, color: '#ffe2a8' });
    // 吃東西的人
    const chewing = !!s.chew;
    person(EATER[0], EATER[1], 1, chewing, bb.stage === 'win', cold);
    if (s.chew) {
      const bx = EATER[0] - 60, by = EATER[1] - 128, w = 120, frac = clamp(s.chew.left / Math.max(0.01, s.chew.total), 0, 1);
      ctx.fillStyle = 'rgba(7,14,28,.8)'; rr(bx - 6, by - 26, w + 12, 44, 10); ctx.fill();
      ctx.fillStyle = '#24384d'; rr(bx, by, w, 10, 5); ctx.fill();
      ctx.fillStyle = s.chew.total > 3 ? '#ff8a6b' : '#9fe3b4'; rr(bx, by, w * frac, 10, 5); ctx.fill();
      label(T(`嚼嚼… ${s.chew.left.toFixed(1)} 秒`, `Chewing… ${s.chew.left.toFixed(1)} s`), EATER[0], by - 12, { size: narrow ? 11 : 13 });
    }
    // 鬣狗
    if (N0.hyena && (s.hyena > 0.02 || bb.stage === 'play' && s.fuel < 30)) {
      const hx = mix(440, 250, clamp(s.hyena, 0, 1)), hy = 230;
      ctx.fillStyle = '#5a4a36'; ctx.beginPath(); ctx.ellipse(hx + 30, hy, 40, 18, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(hx - 8, hy - 12, 18, 13, -0.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#3a2e22'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(hx + 12 + i * 12, hy - 4, 3, 0, 7); ctx.fill(); }
      ctx.fillStyle = `rgba(255,220,90,${0.7 + 0.3 * Math.sin(time * 6)})`; ctx.beginPath(); ctx.arc(hx - 14, hy - 15, 3, 0, 7); ctx.arc(hx - 4, hy - 16, 3, 0, 7); ctx.fill();
    }
    drawParts();
    // 下雨時暗一點
    if (M.rainy(s, bb.n)) { ctx.fillStyle = 'rgba(20,30,50,.25)'; ctx.fillRect(-3000, -3000, 6000, 6000); }
    // 上面：大腦能量
    const ef = clamp(s.E / N0.target, 0, 1);
    const bw = 210, bx0 = -bw / 2 + 30;
    ctx.fillStyle = 'rgba(7,14,28,.75)'; rr(bx0 - 80, -262, bw + 92, 70, 18); ctx.fill();
    brainIcon(bx0 - 40, -227, 0.62 + 0.5 * ef, bb.stage === 'win' ? 1 : 0);
    ctx.fillStyle = '#24384d'; rr(bx0, -222, bw, 16, 8); ctx.fill();
    ctx.fillStyle = '#ed9fba'; rr(bx0, -222, bw * ef, 16, 8); ctx.fill();
    label(T(`大腦能量 ${Math.floor(s.E)} / ${N0.target}`, `Brain energy ${Math.floor(s.E)} / ${N0.target}`), bx0 + bw / 2, -240, { size: narrow ? 11 : 13 });
    // 左上：火條和時間
    screen();
    const fx = 8, fy = 46, fw = narrow ? 96 : 120;
    ctx.fillStyle = 'rgba(7,14,28,.78)'; rr(fx, fy, fw, 52, 12); ctx.fill();
    ctx.fillStyle = '#24384d'; rr(fx + 8, fy + 30, fw - 16, 12, 6); ctx.fill();
    ctx.fillStyle = s.fuel < M.LOW ? '#ff6b5a' : s.fuel > M.HOT ? '#ffc34d' : '#ff8a3d'; rr(fx + 8, fy + 30, (fw - 16) * fl, 12, 6); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(fx + 8 + (fw - 16) * (M.HOT / 100), fy + 27, 2, 18); ctx.fillRect(fx + 8 + (fw - 16) * (M.LOW / 100), fy + 27, 2, 18);
    ctx.font = `700 ${narrow ? 11 : 12}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = s.fuel < M.LOW && Math.sin(time * 10) > 0 ? '#ff9b8a' : '#c6d3e0';
    ctx.fillText(s.fuel <= 0 ? T('🔥 火熄了', '🔥 Fire out') : s.fuel < M.LOW ? T('🔥 火快熄了！', '🔥 Fire low!') : s.fuel > M.HOT ? T('🔥 火太大', '🔥 Too hot') : T('🔥 火', '🔥 Fire'), fx + 8, fy + 15);
    world();
    text(`${NIGHT_TEXT[N0.id].ico} ${L(NIGHT_TEXT[N0.id].name)}`, cw / 2, 16, { size: narrow ? 13 : 15 });
    text(bb.demo ? T('👀 隊長示範', '👀 Captain demo') : T(`☀️ 天黑前還有 ${Math.max(0, Math.ceil(N0.day - s.t))} 秒`, `☀️ ${Math.max(0, Math.ceil(N0.day - s.t))} s until dark`), cw / 2, 35, { size: 12, color: '#fff3d6' });
    // 右上：嚼的時間比一比
    const log = s.eaten.slice(-4);
    if (log.length) {
      screen();
      const lw = narrow ? 112 : 150, lx = cw - lw - 8, ly = narrow ? 104 : 46, lh = 22 + log.length * 17;
      ctx.fillStyle = 'rgba(7,14,28,.78)'; rr(lx, ly, lw, lh, 12); ctx.fill();
      ctx.font = `700 ${narrow ? 10 : 11}px ${FONT}`; ctx.fillStyle = '#c6d3e0'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(T('嚼了幾秒', 'Seconds chewing'), lx + 8, ly + 11);
      log.forEach((e, i) => {
        const y = ly + 26 + i * 17, ico = e.kind === 'meat' ? '🥩' : '🍠';
        ctx.fillText(ico, lx + 6, y);
        ctx.fillStyle = e.burnt ? '#777' : e.cooked ? '#9fe3b4' : '#ff8a6b'; rr(lx + 26, y - 5, (lw - 62) * clamp(e.chew / 6.5, 0.05, 1), 10, 5); ctx.fill();
        ctx.fillStyle = '#e6eef5'; ctx.textAlign = 'right'; ctx.fillText(`${e.chew.toFixed(1)}`, lx + lw - 6, y); ctx.textAlign = 'left'; ctx.fillStyle = '#c6d3e0';
      });
      world();
    }
    if (bb.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('👇 點籃子裡的食物放上火烤', '👇 Tap food in the basket to cook it'), BASKET.x + 30, BASKET.y - 62, { size: narrow ? 12 : 15, color: `rgba(255,243,214,${0.6 + 0.4 * k})` }); }
    if (bb.stage === 'win') label(T('一代一代吃熟食……大腦慢慢變大', 'Generation after generation of cooked food… brains slowly grow'), 0, -150, { size: narrow ? 12 : 15, color: '#ffe9a8' });
  }
  /** 點畫面：籃子裡的食物、火上的食物、柴堆、擋風石。 */
  function bbqTap(px, py) {
    if (bb.stage === 'ready') { startBbq(); return; }
    if (bb.stage !== 'play' || bb.demo || bb.auto) return;
    const x = wx(px), y = wy(py), near = (a, b, r) => Math.hypot(x - a, y - b) < r;
    for (let i = 0; i < M.GRILL; i++) if (bb.s.grill[i] && near(SLOT[i][0], SLOT[i][1], 55)) { if (bb.s.grill[i].c < M.DONE) { floatText(T('還沒熟，等金色的圈', 'Not done, wait for the gold ring'), SLOT[i][0], 110); tone('triangle', 300, 260, 0.06, 0.05); } else act(`serve${i}`); return; }
    for (let i = 0; i < Math.min(5, bb.s.basket.length); i++) { const [bx, by] = basketPos(i); if (near(bx, by, 24)) { act(`grill:${i}`); return; } }
    if (near(BASKET.x, BASKET.y, 110)) { act('grill'); return; }
    if (near(WOODPOS[0], WOODPOS[1], 70) || near(0, 110, 60)) { act('wood'); return; }
    for (const [sx0, sy0] of STONEPOS) if (near(sx0, sy0, 40) && nNow().wind) { act('stone'); return; }
  }

  // ---------- 版面 ----------
  function knapTalk() {
    const L0 = lvNow(), c = kn.c;
    if (kn.stage === 'ready') return L(READY[L0.id]);
    if (kn.stage === 'win') return kn.demo ? T('看到了嗎？<b>找綠色的邊、力氣停在綠色、凸出來的先打、沒有綠邊就翻面。</b>換你試試看！', 'See? <b>Find a green edge, stop the power in the green, strike what sticks out first and flip when there is no green edge.</b> Your turn!') : L(CLEAR[L0.id]);
    if (kn.stage === 'fail') return `${L(FAIL[kn.res])} ${L(FIX[kn.res])}${fresh === 'goggles' ? T(' 你拿到一張<b>收集卡</b>：科學家敲石頭也常常敲壞！', ' You got a <b>card</b>: scientists break plenty of stones too!') : ''}`;
    if (kn.demo) return T('看隊長示範：<b>找綠色的邊、力氣停在綠色，凸出來的地方先打</b>。', 'Watch the Captain: <b>find a green edge, stop the power in the green, and strike what sticks out first</b>.');
    const a = c.ang[c.face][kn.aim], last = kn.last;
    if (kn.charging) {
      const p = powerNow();
      if (p > M.brkLimit(c, kn.lv)) return T('<b>太大力了！快放開…不對，等它掉回綠色！</b>', '<b>Too hard! Wait for it to swing back to green!</b>');
      if (a >= M.BLUNT) return T('這個邊是<b>紅色</b>（太鈍），敲了也會彈開喔！', 'This edge is <b>red</b> (too blunt), so the hammer will just bounce!');
      if (L0.goal === 'big' && p < M.powerFor(M.BIG, kn.lv)) return T('再按久一點，到<b>金色</b>就是大石片！', 'Hold a bit longer: the <b>gold</b> zone makes a big flake!');
      return T('<b>放開就敲！</b>橘色是會打掉的地方。', '<b>Let go to strike!</b> The orange part will come off.');
    }
    if (last && last.type === 'bounce') return T(`<b>叩！彈開了。</b>這裡的邊是 ${last.a}°，太鈍了。石片要從<b>角度小於 90 度</b>的邊（像楔子）才打得下來，找<b>綠色</b>的邊！${L0.flip ? '這一面都紅紅的？按 <b>🔄 翻面</b>。' : ''}`, `<b>Clonk! It bounced.</b> This edge is ${last.a}°, too blunt. Flakes only come off an edge <b>under 90°</b> (like a wedge), so find a <b>green</b> edge!${L0.flip ? ' All red on this side? Press <b>🔄 Flip</b>.' : ''}`);
    if (last && last.type === 'weak') return T('<b>太輕了！</b>力氣要過灰色，進到<b>綠色</b>才打得下石片。', '<b>Too soft!</b> The power has to get past grey into the <b>green</b> to knock off a flake.');
    if (L0.goal === 'shape') {
      const nd = M.notchDepth(c, kn.lv);
      if (nd > 0.6) return T('小心！有地方<b>打進虛線裡</b>了（紅點）。凸出一點點的地方要<b>輕輕敲</b>。', 'Careful! Some spots are <b>inside the dashed line</b> (red dots). Where it only sticks out a little, <b>tap gently</b>.');
      if (L0.flip && !c.ang[c.face].some((v, k) => v < M.BLUNT && c.r[k] - M.TARGET[k] > 0.4)) return T('這一面已經沒有好敲的綠色邊了，按 <b>🔄 翻面</b>！', 'No good green edges left on this face. Press <b>🔄 Flip</b>!');
      if (M.symmetry(c) < 0.7 && c.strikes > 4) return T('左右不太一樣喔！先打<b>比較凸</b>的那一邊，手斧要<b>對稱</b>。', 'The sides do not match! Strike the side that <b>sticks out more</b> so the handaxe is <b>symmetrical</b>.');
      if (L0.time && L0.time - c.t < 30) return T('<b>太陽快下山了！</b>先打凸出最多的地方。', '<b>The sun is setting!</b> Strike where it sticks out most first.');
      return T('照著<b>虛線</b>，把凸出來的石頭一片一片打掉。綠色的邊才敲得動！', 'Follow the <b>dashed line</b> and knock off what sticks out, flake by flake. Only green edges will work!');
    }
    if (L0.goal === 'big') return T('力氣停在<b>金色</b>：大石片！石頭越敲越小，<b>紅線會往下掉</b>，小心別裂開。', 'Stop the power in the <b>gold</b>: a big flake! As the stone gets smaller the <b>red line drops</b>, so be careful not to crack it.');
    if (a >= M.BLUNT) return T('紅色的邊太鈍了。轉到<b>綠色的邊</b>再敲！', 'Red edges are too blunt. Move to a <b>green edge</b> before you strike!');
    return T('很好！在<b>右邊的黃色區</b>打下石片，做出鋒利的刃。', 'Good! Knock flakes off the <b>yellow zone on the right</b> to make a sharp edge.');
  }
  function bbqTalk() {
    const N0 = nNow(), s = bb.s;
    if (bb.stage === 'ready') return L(NIGHT_READY[N0.id]);
    if (bb.stage === 'win') return bb.demo ? T('看到了嗎？<b>火小就加柴、先擋風、肉切小塊、熟了馬上吃</b>。換你！', 'See? <b>Add wood when the fire is low, build the windbreak, slice the meat and eat as soon as it is done.</b> Your turn!') : L(NIGHT_CLEAR[N0.id]);
    if (bb.stage === 'fail') return `${L(BBQ_FAIL[s.res])} ${L(BBQ_FIX[s.res])}`;
    if (bb.demo) return T('看隊長示範：<b>火小就加柴、肉先切、熟了馬上拿去吃</b>。', 'Watch the Captain: <b>add wood when the fire is low, slice the meat first, eat as soon as it is done</b>.');
    if (s.fuel < M.LOW) return T('<b>火快熄了！快按 🪵 加柴！</b>', '<b>The fire is nearly out! Press 🪵 Add wood!</b>');
    if (N0.hyena && s.hyena > 0.2) return T('<b>鬣狗靠過來了！</b>把火加大，牠就會怕。', '<b>A hyena is creeping closer!</b> Make the fire bigger and it will be scared off.');
    if (M.rainy(s, bb.n)) return T('<b>下雨了！</b>雨水會澆熄火，要多加柴。', '<b>Rain!</b> It is putting the fire out, so add more wood.');
    if (M.windy(s, bb.n) && s.stones < 3) return T('<b>風好大！</b>點火堆左邊的虛線圈，<b>疊石頭擋風</b>。', '<b>So windy!</b> Tap the dashed circles left of the fire to <b>stack a windbreak</b>.');
    if (s.grill.some((f) => f && f.c >= M.BURN * 0.8)) return T('<b>快焦了！</b>圈變成金色就點它拿去吃。', '<b>Nearly burnt!</b> Tap it as soon as the ring turns gold.');
    if (s.fuel > M.HOT) return T('火<b>太大</b>了，食物熟得快、也焦得快！先別加柴。', 'The fire is <b>too big</b>: food cooks fast but burns fast too! Hold off on the wood.');
    if (s.chew && s.chew.total > 3) return T('生的好難嚼！<b>嚼的時間</b>好長，能量也比較少。', 'Raw food is so tough! It takes a <b>long time to chew</b> and gives less energy.');
    if (!done.compare && !s.eaten.some((e) => !e.cooked && !e.burnt) && bb.n === 0) return T('任務：先按 <b>😋 生吃</b> 一份，再吃一份<b>烤熟</b>的，看右上角誰嚼得久。', 'Mission: press <b>😋 Eat raw</b> once, then eat a <b>cooked</b> one, and compare the chewing times at the top right.');
    if (s.basket.some((f) => f.kind === 'meat' && !f.cut)) return T('按 <b>🔪 切肉</b>：用石片把肉切小塊，熟得快、嚼得快！', 'Press <b>🔪 Slice</b>: cut the meat into small pieces with a flake so it cooks and chews faster!');
    return T('三顆石頭都放上食物，<b>熟了（金色的圈）</b>就點它拿去吃！', 'Put food on all three stones and tap it when <b>the gold ring</b> shows it is done!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('人類演化收集卡', 'Human evolution cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${fresh === r.id ? ' fresh' : ''}${showRec === r.id ? ' on' : ''}" aria-pressed="${showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${showRec ? `<p class="fact">${REC[showRec].ico} ${records.includes(showRec) ? `<b>${L(REC[showRec].name)}</b>：${L(REC[showRec].text)}` : T(`還沒拿到。${L(REC[showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() {
    const playing = tab === 'knap' ? kn.stage === 'play' || kn.stage === 'ready' : bb.stage === 'play' || bb.stage === 'ready';
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'knap') {
      const L0 = lvNow(), top = unlockedLevel(), st = kn.stage, c = kn.c;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🪨 ${T('拿起石錘，開始敲！', 'Pick up the hammerstone!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="pad">
            <button class="pm" id="left" type="button" ${kn.demo ? 'disabled' : ''} aria-label="${T('往左轉', 'Turn left')}"><span class="big">↺</span><span>${T('換位置', 'Move')}</span></button>
            <button class="cta hold strike" id="strike" type="button" ${kn.demo ? 'disabled' : ''}>🔨 ${T('按住蓄力，放開敲', 'Hold, let go to strike')}</button>
            <button class="pm" id="right" type="button" ${kn.demo ? 'disabled' : ''} aria-label="${T('往右轉', 'Turn right')}"><span class="big">↻</span><span>${T('換位置', 'Move')}</span></button>
          </div>
          ${L0.flip ? `<button class="ghost wide flipbtn" id="flip" type="button" ${kn.demo ? 'disabled' : ''}>🔄 ${T('翻面（兩面輪流打）', 'Flip (work both faces)')}</button>` : ''}
          <p class="keys">${T('也可以直接在石頭邊上按住、拖曳換位置。鍵盤：← → 換位置、按住空白鍵蓄力', 'You can also press and drag right on the stone’s edge. Keyboard: ← → to move, hold Space to wind up')}${L0.flip ? T('、F 翻面', ', F to flip') : ''}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${kn.demo ? '👀' : '🏆'}</span><h3>${kn.demo ? T('隊長示範完成', 'Captain demo done') : T('完成了！', 'Finished!')}<small class="stars">${starsHtml(kn.demo ? 0 : kn.stars)}</small></h3></div>
            ${kn.demo ? '' : `<p class="small">${L0.goal === 'shape' ? T(`★ 完成手斧　★ 對稱 ${Math.round(M.SYM * 100)}% 以上（你的 ${Math.round(M.symmetry(c) * 100)}%）　★ ${L0.par} 下以內（你敲了 ${c.strikes} 下）`, `★ Handaxe done　★ Symmetry ${Math.round(M.SYM * 100)}% or more (yours ${Math.round(M.symmetry(c) * 100)}%)　★ Within ${L0.par} strikes (you used ${c.strikes})`) : T(`★ 完成　★ ${L0.par} 下以內（你敲了 ${c.strikes} 下）　★ 沒有敲到太鈍的邊（彈開 ${c.bounces} 次）`, `★ Done　★ Within ${L0.par} strikes (you used ${c.strikes})　★ Never hit a blunt edge (bounced ${c.bounces} times)`)}${kn.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${kn.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : kn.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[kn.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[kn.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再敲一次', 'Knap again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：第一場 BBQ →', 'Next: the first BBQ →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再敲一次', 'Knap again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再敲一顆', 'Try another stone')}</button>${!kn.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${kn.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startKnap());
      $('#retry')?.addEventListener('click', retryKnap);
      $('#demo')?.addEventListener('click', demoKnap);
      $('#nextlv')?.addEventListener('click', () => selectLevel(kn.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('bbq'));
      $('#flip')?.addEventListener('click', doFlip);
      $('#left')?.addEventListener('click', () => { rotateAim(-1); rotateAim(-1); });
      $('#right')?.addEventListener('click', () => { rotateAim(1); rotateAim(1); });
      bindHold($('#strike'), (on) => { if (on) beginCharge(); else release(); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      knapKey = ''; updateKnap();
    } else {
      const N0 = nNow(), top = unlockedNight(), st = bb.stage, s = bb.s;
      const raw = s.eaten.find((e) => !e.cooked && !e.burnt), ck = s.eaten.find((e) => e.cooked);
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="bgo" type="button">🔥 ${T('生好火，開始烤！', 'Fire lit, start cooking!')}</button><button class="ghost wide" id="bdemo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="pad six">
            <button class="pm" id="b-grill" type="button" ${bb.demo ? 'disabled' : ''}><span class="big">♨️</span><span>${T('放上火烤', 'Cook')}</span></button>
            <button class="pm" id="b-serve" type="button" ${bb.demo ? 'disabled' : ''}><span class="big">🍽️</span><span>${T('熟了拿去吃', 'Eat cooked')}</span></button>
            <button class="pm" id="b-wood" type="button" ${bb.demo ? 'disabled' : ''}><span class="big">🪵</span><span>${T('加柴', 'Add wood')}</span></button>
            <button class="pm" id="b-slice" type="button" ${bb.demo ? 'disabled' : ''}><span class="big">🔪</span><span>${T('石片切肉', 'Slice meat')}</span></button>
            <button class="pm" id="b-raw" type="button" ${bb.demo ? 'disabled' : ''}><span class="big">😋</span><span>${T('生吃', 'Eat raw')}</span></button>
            <button class="pm" id="b-stone" type="button" ${bb.demo || !N0.wind ? 'disabled' : ''}><span class="big">🪨</span><span>${T('疊石擋風', 'Windbreak')}</span></button>
          </div><p class="keys">${T('也可以直接點畫面：籃子、火上的食物、柴堆。鍵盤：G 烤、E 吃、W 加柴、S 切肉、R 生吃、B 擋風', 'You can also tap the picture: the basket, food on the fire, the woodpile. Keyboard: G cook, E eat, W wood, S slice, R raw, B windbreak')}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${bb.demo ? '👀' : '🧠'}</span><h3>${bb.demo ? T('隊長示範完成', 'Captain demo done') : T('大腦能量滿了！', 'Brain energy full!')}<small class="stars">${starsHtml(bb.demo ? 0 : bb.stars)}</small></h3></div>
            ${bb.demo ? '' : `<p class="small">${T(`★ 能量集滿　★ 沒有烤焦（焦了 ${s.burnt} 份）　★ 天黑前 10 秒完成（還剩 ${Math.max(0, N0.day - s.t).toFixed(0)} 秒）`, `★ Energy full　★ Nothing burnt (${s.burnt} burnt)　★ Done 10 s before dark (${Math.max(0, N0.day - s.t).toFixed(0)} s left)`)}${bb.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${bb.demo ? `<button class="cta" id="bretry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : bb.n < M.NIGHTS.length - 1 ? `<button class="cta next" id="nextn" type="button">${T(`下一晚：${L(NIGHT_TEXT[M.NIGHTS[bb.n + 1].id].name)} →`, `Next: ${L(NIGHT_TEXT[M.NIGHTS[bb.n + 1].id].name)} →`)}</button><button class="ghost" id="bretry" type="button">⟲ ${T('再烤一次', 'Cook again')}</button>`
      : `<div class="badge"><span class="big">🌍</span><b>${T('走出非洲', 'Out of Africa')}</b><span>${T('有了石器、火和更大的大腦！', 'With stone tools, fire and bigger brains!')}</span></div><button class="ghost" id="bretry" type="button">⟲ ${T('再烤一次', 'Cook again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="bretry" type="button">🔁 ${T('再烤一次', 'Cook again')}</button>${!bb.demo ? `<button class="ghost wide" id="bdemo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${raw && ck ? `<p class="fact">⚖️ ${T(`比一比：生的${L(FOOD_TEXT[raw.kind])}嚼了 <b>${raw.chew.toFixed(1)} 秒</b>、大腦 +${raw.net.toFixed(1)}；烤熟的${L(FOOD_TEXT[ck.kind])}只嚼 <b>${ck.chew.toFixed(1)} 秒</b>、大腦 +${ck.net.toFixed(1)}！`, `Compare: the raw ${L(FOOD_TEXT[raw.kind])} took <b>${raw.chew.toFixed(1)} s</b> to chew, brain +${raw.net.toFixed(1)}; the cooked ${L(FOOD_TEXT[ck.kind])} took just <b>${ck.chew.toFixed(1)} s</b>, brain +${ck.net.toFixed(1)}!`)}</p>` : ''}
        <div class="levels three" role="group" aria-label="${T('晚上', 'Nights')}">${M.NIGHTS.map((x, i) => `<button type="button" data-night="${i}" class="${nbest[i] ? 'got' : ''}" aria-pressed="${bb.n === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : NIGHT_TEXT[x.id].ico}</span><span>${i + 1}. ${L(NIGHT_TEXT[x.id].short)}</span><small class="stars">${starsHtml(nbest[i] || 0)}</small></button>`).join('')}</div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done.compare ? 'done' : ''}">${T('比一比：吃一份生的、一份烤熟的', 'Compare: eat one raw and one cooked')}</li>
          <li class="${done.slice ? 'done' : ''}">${T('用石片把肉切成小塊', 'Slice meat with a stone flake')}</li>
          <li class="${done.wind ? 'done' : ''}">${T('疊石頭擋風，撐過起風的晚上', 'Build a windbreak and beat the windy night')}</li>
          <li class="${done.rain ? 'done' : ''}">${T('下雨也不讓火熄，把鬣狗嚇跑', 'Keep the fire alive in the rain and scare off the hyena')}</li>
        </ul>
        ${dexHtml()}`;
      $('#bgo')?.addEventListener('click', () => startBbq());
      $('#bdemo')?.addEventListener('click', demoBbq);
      $('#bretry')?.addEventListener('click', retryBbq);
      $('#nextn')?.addEventListener('click', () => selectNight(bb.n + 1));
      $('#b-grill')?.addEventListener('click', () => act('grill'));
      $('#b-serve')?.addEventListener('click', serveBest);
      $('#b-wood')?.addEventListener('click', () => act('wood'));
      $('#b-slice')?.addEventListener('click', () => act('slice'));
      $('#b-raw')?.addEventListener('click', () => act('raw'));
      $('#b-stone')?.addEventListener('click', () => act('stone'));
      panel.querySelectorAll('[data-night]').forEach((b) => { b.onclick = () => selectNight(+b.dataset.night); });
      bbqKey = ''; updateBbq();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { showRec = showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  /** 「熟了拿去吃」：拿烤最久、已經熟了的那一份；都還沒熟就說一聲。 */
  function serveBest() {
    if (bb.stage !== 'play' || bb.demo) return;
    let bi = -1, bc = -1;
    bb.s.grill.forEach((f, i) => { if (f && f.c >= M.DONE && f.c > bc) { bc = f.c; bi = i; } });
    if (bi >= 0) act(`serve${bi}`);
    else { floatText(T('還沒有熟的，等金色的圈', 'Nothing is done yet; wait for the gold ring'), 0, 110); tone('triangle', 300, 260, 0.06, 0.05); }
  }
  function bindHold(el, set) {
    if (!el) return;
    const on = (e) => { if (el.disabled) return; ac(); e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } set(true); el.classList.add('down'); };
    const off = () => { if (!el.classList.contains('down')) return; set(false); el.classList.remove('down'); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); set(true); el.classList.add('down'); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); off(); } });
  }
  let knapKey = '', bbqKey = '';
  function updateKnap() {
    if (tab !== 'knap' || !$('#talk')) return;
    const c = kn.c, talk = knapTalk(), a = c.ang[c.face][kn.aim];
    const key = `${talk}|${kn.stage}|${lang}|${a < M.BLUNT}|${c.face}`;
    if (key === knapKey) return; knapKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const fl = $('#flip');
    if (fl) fl.classList.toggle('alert', lvNow().flip && !c.ang[c.face].some((v, k) => v < M.BLUNT && c.r[k] - M.TARGET[k] > 0.4));
    $('#strike')?.classList.toggle('blunt', a >= M.BLUNT);
    canvas?.setAttribute('aria-label', T(`一顆石頭，${L(LEVEL_TEXT[lvNow().id].name)}。瞄準的邊角度 ${a} 度，${a < M.BLUNT ? '可以敲' : '太鈍'}。還可以敲 ${lvNow().strikes - c.strikes} 下。`, `A stone. ${L(LEVEL_TEXT[lvNow().id].name)}. The edge you are aiming at is ${a}°, ${a < M.BLUNT ? 'good to strike' : 'too blunt'}. ${lvNow().strikes - c.strikes} strikes left.`));
  }
  function updateBbq() {
    if (tab !== 'bbq' || !$('#talk')) return;
    const s = bb.s, talk = bbqTalk();
    const ready = s.grill.some((f) => f && f.c >= M.DONE && f.c < M.BURN);
    const key = `${talk}|${bb.stage}|${lang}|${ready}|${s.fuel < M.LOW}|${s.basket.length}|${s.grill.includes(null)}|${s.stones}`;
    if (key === bbqKey) return; bbqKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#b-serve')?.classList.toggle('alert', ready);
    $('#b-wood')?.classList.toggle('alert', s.fuel < M.LOW + 10);
    $('#b-grill')?.classList.toggle('idle', !s.basket.length || !s.grill.includes(null));
    $('#b-slice')?.classList.toggle('idle', !s.basket.some((f) => f.kind === 'meat' && !f.cut));
    $('#b-stone')?.classList.toggle('alert', !!nNow().wind && s.stones < 3);
    canvas?.setAttribute('aria-label', T(`營火旁。火 ${Math.round(s.fuel)}，大腦能量 ${Math.floor(s.E)} / ${nNow().target}，籃子裡 ${s.basket.length} 份食物。`, `By the campfire. Fire ${Math.round(s.fuel)}, brain energy ${Math.floor(s.E)} of ${nNow().target}, ${s.basket.length} foods in the basket.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (kn.stage === 'play') resetKnap();
    if (bb.stage === 'play') resetBbq();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0; kn.charging = false;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('人類演化特輯 2', 'Human evolution special, part 2')}</p>
          <h1>${T('敲出<em>手斧</em>，辦第一場 BBQ', 'Knap a <em>handaxe</em>, host the first BBQ')}</h1>
          <p class="sub">${T('一百萬年前的「科技新品」，是一顆石頭敲出來的萬用瑞士刀！學巧人和直立人敲石頭、顧營火、把食物烤熟，看看大腦需要的能量從哪裡來。', 'The hottest new tech a million years ago was a Swiss Army knife made of stone! Knap stones like Homo habilis and Homo erectus, keep a campfire going and cook dinner, and find out where a growing brain gets its energy.')}</p>
          <p class="safety" role="note">⚠️ ${T('真的石片又薄又利，敲石頭時碎片會噴到眼睛；考古學家做實驗都會戴護目鏡和手套。小朋友<b>不要自己敲石頭</b>，也<b>不要自己玩火</b>，一定要有大人在旁邊。', 'Real stone flakes are thin and razor sharp, and chips can fly into your eyes; archaeologists wear goggles and gloves when they experiment. Kids must <b>never knap stones</b> or <b>play with fire</b> on their own: always have a grown-up with you.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="knap" aria-selected="${tab === 'knap'}"><span class="n">1</span><span class="t">🪨 ${T('敲石頭工坊', 'Stone tool workshop')}<small>${T('角度、力氣、兩面輪流打', 'Angle, power, both faces')}</small></span></button>
          <button type="button" role="tab" data-tab="bbq" aria-selected="${tab === 'bbq'}"><span class="n">2</span><span class="t">🔥 ${T('第一場 BBQ', 'The first BBQ')}<small>${T('顧火、烤熟、省下能量給大腦', 'Fire, cooking and brain energy')}</small></span></button>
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
          <h2>${T('石器和火的三個祕密', 'Three secrets of stone tools and fire')}</h2>
          <div class="steps">
            <article><div class="ico">🪨</div><h3>${T('敲在對的角度', 'Strike at the right angle')}</h3><p>${T('石錘要敲在<b>邊緣</b>，那個邊的角度要<b>小於 90 度</b>（像楔子），力氣剛好，石片才會剝下來；太輕敲不動，太重整顆裂開。石片的邊又薄又利。巧人那時候的<b>奧都萬石器</b>很簡單：幾片石片，加一顆有刃的石頭。', 'Hit the <b>edge</b> of the stone where the angle is <b>less than 90°</b> (like a wedge), with just the right force, and a flake pops off. Too soft does nothing; too hard cracks the whole stone. A flake’s edge is thin and sharp. The <b>Oldowan tools</b> of Homo habilis’s time were simple: a few flakes and a stone with a cutting edge.')}</p></article>
            <article><div class="ico">💧</div><h3>${T('腦中先有形狀', 'A shape in your head')}</h3><p>${T('直立人的<b>阿舍利手斧</b>兩面都打過，像一滴水，左右對稱。要先在腦中想好形狀，再一下一下接近它；敲過的地方翻到另一面，又會變成好敲的邊。手斧可以割肉、刮皮、挖東西，是史前的萬用工具。', 'Homo erectus’s <b>Acheulean handaxes</b> are worked on both faces into a symmetrical teardrop. You need the shape in your head first and then get closer strike by strike; where you have struck, the other face becomes a good edge to strike next. Handaxes could cut meat, scrape hides and dig: a prehistoric all-purpose tool.')}</p></article>
            <article><div class="ico">🔥</div><h3>${T('火、熟食和大腦', 'Fire, cooking and brains')}</h3><p>${T('南非<b>奇蹟洞</b>大約 100 萬年前的地層，有在洞裡燒過的骨頭和植物灰。熟食和切小塊的肉，嚼的時間短、比較好消化。有些科學家認為，省下來的能量讓大腦變大、腸胃和咀嚼肌變小——這是還在研究的<b>假說</b>。', 'In <b>Wonderwerk Cave</b> in South Africa, layers about a million years old hold bone and plant ash burnt inside the cave. Cooked food and sliced meat take less chewing and are easier to digest. Some scientists think the energy saved let brains grow while guts and chewing muscles shrank: a <b>hypothesis</b> that is still being studied.')}</p></article>
          </div>
          <p class="more">${T('2026 年發表的巧人骨架，手臂又長又有力，可能還常爬樹；直立人則腿長、身材修長，有些科學家認為他們很會長跑。大約 180 萬年前，喬治亞的 Dmanisi 已經有人類，是非洲以外最早的人類化石之一。', 'A Homo habilis skeleton published in 2026 has long, strong arms, so habilis may still have climbed a lot; Homo erectus had long legs and a slim build, and some scientists think they were great long-distance runners. By about 1.8 million years ago there were humans at Dmanisi in Georgia, some of the earliest human fossils outside Africa.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》人類演化特輯第二集：巧人的奧都萬石器、直立人的阿舍利手斧、奇蹟洞的火，還有熟食和大腦的「等價交換」。', 'This experiment game goes with part 2 of Science Good Listen’s human evolution special: Homo habilis’s Oldowan tools, Homo erectus’s Acheulean handaxes, the fire in Wonderwerk Cave and the “trade-off” between cooked food and brains.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); knapKey = ''; bbqKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    let cvDown = false;
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (tab === 'knap') {
        if (kn.stage === 'ready') startKnap();
        if (kn.stage !== 'play' || kn.demo || kn.auto) return;
        e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
        kn.aim = aimFrom(px, py); cvDown = beginCharge();
      } else bbqTap(px, py);
    };
    canvas.onpointermove = (e) => { if (tab === 'knap' && cvDown && kn.stage === 'play') { const r = canvas.getBoundingClientRect(); const k = aimFrom(e.clientX - r.left, e.clientY - r.top); if (k !== kn.aim) { kn.aim = k; } } };
    canvas.onpointerup = canvas.onpointercancel = () => { if (cvDown) { cvDown = false; release(); } };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-night], [data-rec], .links')) return;
    if (tab === 'knap') {
      if (kn.stage === 'play' && !kn.demo) {
        if (t.closest && t.closest('.pad, #flip') && (e.key === ' ' || e.key === 'Enter')) return;
        if (e.key === ' ') { if (!e.repeat) beginCharge(); e.preventDefault(); }
        else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { if (!e.repeat) { rotateAim(-1); kn.keyRot = -1; kn.rotAcc = -0.2; } e.preventDefault(); }
        else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { if (!e.repeat) { rotateAim(1); kn.keyRot = 1; kn.rotAcc = -0.2; } e.preventDefault(); }
        else if ((e.key === 'f' || e.key === 'F') && !e.repeat) { doFlip(); e.preventDefault(); }
      } else if (kn.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startKnap(); e.preventDefault(); }
    } else if (bb.stage === 'play' && !bb.demo) {
      const k = e.key.toLowerCase();
      const map = { g: 'grill', w: 'wood', s: 'slice', r: 'raw', b: 'stone' };
      if (e.repeat) return;
      if (map[k]) { act(map[k]); e.preventDefault(); } else if (k === 'e') { serveBest(); e.preventDefault(); }
    } else if (bb.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startBbq(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === ' ' && tab === 'knap' && kn.charging && !kn.demo) release();
    if (['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D'].includes(e.key)) kn.keyRot = 0;
  });
  window.addEventListener('blur', () => { kn.keyRot = 0; if (kn.charging && !kn.demo && !kn.auto) kn.charging = false; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      if (tab === 'knap') { stepKnap(dt); fit(); world(); drawKnap(); } else { stepBbq(dt); fit(); world(); drawBbq(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) kn.lv = unlockedLevel();
  resetKnap();
  if (Object.keys(nbest).length) { bb.n = unlockedNight(); resetBbq(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__knapfire = { kn, bb, M, startKnap, retryKnap, demoKnap, selectLevel, doFlip, hit, setTab, startBbq, demoBbq, selectNight, act, serveBest,
    play(i) { if (tab !== 'knap') setTab('knap'); if (i !== undefined) kn.lv = i; resetKnap(); kn.auto = true; startKnap(); },
    playBbq(n) { if (tab !== 'bbq') setTab('bbq'); if (n !== undefined) bb.n = n; resetBbq(); bb.auto = true; startBbq(); },
    get records() { return records; }, get best() { return best; }, get nbest() { return nbest; }, get done() { return done; }, get tab() { return tab; } };
})();
