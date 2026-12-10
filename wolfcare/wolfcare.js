'use strict';
// 蜘蛛媽媽——狼蛛媽媽帶卵囊曬太陽、背寶寶回家；大蟻蛛媽媽抓蟲做蜘蛛奶、舉前腳裝螞蟻（蜘蛛媽媽大冒險），
// 再到蜘蛛偵探站：找假螞蟻、比蛋白質、猜研究結果、答答看。規則和數字來自 wolfcare-model.js。
(() => {
  const C = window.CONFIG, M = window.WolfcareModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'game';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const S42 = 'https://play.kidsci.app/ep/s42/';

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    sac: { ico: '🥚', name: ['卵囊曬太陽', 'Sunning the egg sac'], short: ['卵囊', 'Egg sac'] },
    ride: { ico: '🕷️', name: ['寶寶上背了', 'Babies on board'], short: ['背寶寶', 'Piggyback'] },
    rain: { ico: '🌧️', name: ['下雨前回家', 'Home before the rain'], short: ['快下雨', 'Rain'] },
    milk: { ico: '🍼', name: ['大蟻蛛的蜘蛛奶', 'Ant-spider milk'], short: ['蜘蛛奶', 'Milk'] },
    chen: { ico: '🔬', name: ['真實研究：養到第 40 天', 'Real study: to day 40'], short: ['40 天', '40 days'] },
  };
  const READY = {
    sac: ['你是<b>狼蛛媽媽</b>！屁股後面的<b>絲疣</b>黏著白白的卵囊。<b>按住「👣 往前走」</b>，放開就停。走到<b>☀️ 太陽光</b>下就停著曬，讓卵囊暖起來；石頭前要<b>放慢</b>，不然卵囊會晃；撞到大樹枝，卵囊就掉了！', 'You are a <b>wolf spider mom</b>! Your egg sac is stuck to the <b>spinnerets</b> at your back end. <b>Hold “👣 Walk”</b> and let go to stop. In <b>☀️ sunshine</b>, stop and let the sac warm up. <b>Slow down</b> before stones or the sac wobbles; hit a big twig too fast and it gets knocked off!'],
    ride: ['寶寶孵出來了，<b>24 隻都爬到你背上</b>！走太快過石頭，寶寶會<b>掉下去</b>。掉下去就<b>放開按鈕停下來</b>，寶寶會沿著你的腳爬回來。帶 <b>20 隻以上</b>回家！', 'The babies have hatched and <b>all 24 climbed onto your back</b>! Cross a stone too fast and some <b>fall off</b>. If they do, <b>let go and stop</b>: they will climb back up your legs. Bring <b>at least 20</b> home!'],
    rain: ['<b>烏雲來了！</b>30 隻寶寶在背上，要在<b>下雨前</b>回到家。平地可以走快，石頭前要放慢，寶寶掉了要等。帶 <b>25 隻以上</b>回家！', '<b>Storm clouds!</b> 30 babies on your back, and you must get home <b>before the rain</b>. Go fast on flat ground, slow down before stones and wait if babies fall. Bring <b>at least 25</b> home!'],
    milk: ['換你當<b>大蟻蛛媽媽</b>，長得像螞蟻的跳蛛！<b>點蟲蟲</b>撲過去吃，肚子裡才有奶；<b>按住「🍼 餵奶」</b>，把 8 隻寶寶餵飽，養到<b>第 20 天</b>。', 'Now you are a <b>big ant-spider mom</b>, a jumping spider that looks like an ant! <b>Tap bugs</b> to pounce and eat them so you have milk, then <b>hold “🍼 Feed”</b> to keep your 8 babies full until <b>day 20</b>.'],
    chen: ['<b>真實研究！</b>2018 年，科學家照顧了好多大蟻蛛的巢，一天一天記錄。養到<b>第 40 天</b>：第 20 天寶寶會自己抓蟲，第 38 天左右斷奶。<b>大跳蛛探頭</b>時，按住「🐜 舉前腳」站著不動，假裝自己是螞蟻！', '<b>A real study!</b> In 2018, scientists watched many ant-spider nests day by day. Raise your babies to <b>day 40</b>: from day 20 they hunt too, and around day 38 they are weaned. When a <b>big jumping spider peeks in</b>, hold “🐜 Raise legs”, stand still and pretend to be an ant!'],
  };
  const FAIL = {
    sacdrop: ['<b>卵囊掉下來了！</b>走太快撞到大樹枝，黏住卵囊的絲被扯斷了。', '<b>The egg sac fell off!</b> You hit a big twig too fast and the silk holding it snapped.'],
    cold: ['<b>卵囊還冷冷的……</b>回到家了，可是曬得不夠。', '<b>The egg sac is still cold…</b> You got home, but it did not get enough sun.'],
    dark: ['<b>天黑了！</b>還沒回到家。', '<b>It got dark!</b> You did not make it home.'],
    lost: ['<b>太多寶寶走散了！</b>媽媽走太遠，寶寶追不上。', '<b>Too many babies got lost!</b> Mom went too far ahead and they could not catch up.'],
    rain: ['<b>下雨了！</b>大家都淋成落湯蜘蛛～', '<b>It is raining!</b> Everyone is soaked like little wet spiders~'],
    hungry: ['<b>有寶寶餓扁了！</b>肚子空空，沒力氣了。', '<b>A baby is starving!</b> Its tummy is empty and it has no energy left.'],
    spotted: ['<b>被大跳蛛看穿了！</b>牠發現你是蜘蛛不是螞蟻，撲過來！媽媽趕快帶寶寶躲進巢裡。', '<b>The big jumping spider saw through you!</b> It realised you are a spider, not an ant, and pounced! Mom hurried the babies into the nest.'],
  };
  const FIX = {
    sacdrop: ['改進：看到石頭和樹枝就<b>放開按鈕</b>，慢慢走過去。', 'Fix: when you see a stone or twig, <b>let go</b> and creep over it.'],
    cold: ['改進：走到<b>☀️ 太陽光</b>下就放開按鈕，<b>停著</b>曬到溫度表過紅線。', 'Fix: in the <b>☀️ sunshine</b>, let go and <b>stand still</b> until the warmth meter passes the red line.'],
    dark: ['改進：沒有石頭的平地，可以<b>按住走快一點</b>。', 'Fix: on flat ground with no stones, <b>hold and go faster</b>.'],
    lost: ['改進：寶寶掉了就<b>停下來等</b>，牠們會沿著你的腳爬回來；石頭前先放慢。', 'Fix: when babies fall, <b>stop and wait</b> so they can climb back up your legs. Slow down before stones.'],
    rain: ['改進：平地上<b>走快一點</b>，只有石頭前才放慢。', 'Fix: <b>go faster</b> on flat ground and slow down only before stones.'],
    hungry: ['改進：寶寶頭上的奶條快空了，就<b>按住「🍼 餵奶」</b>；奶不夠就<b>點蟲蟲</b>撲過去吃。', 'Fix: when a baby’s milk bar runs low, <b>hold “🍼 Feed”</b>. Out of milk? <b>Tap a bug</b> to pounce on it.'],
    spotted: ['改進：大跳蛛一探頭，就<b>按住「🐜 舉前腳」</b>站著不動，前腳看起來像螞蟻的觸角。很多動物不想吃會咬人、味道又怪的螞蟻。', 'Fix: as soon as the big jumping spider peeks in, <b>hold “🐜 Raise legs”</b> and stay still: your front legs look like ant antennae. Many animals do not want to eat ants, which bite and taste nasty.'],
  };
  const CLEAR = {
    sac: ['<b>回到家了！</b>卵囊曬得暖暖的。狼蛛媽媽用屁股後面的<b>絲疣</b>黏住卵囊，走到哪帶到哪，還會帶它曬太陽，可能讓寶寶長得快一點。', '<b>Home!</b> The egg sac is nice and warm. A wolf spider mom sticks her egg sac to her <b>spinnerets</b> and takes it everywhere, even into the sun, which may help the babies develop faster.'],
    ride: ['<b>寶寶都到家了！</b>狼蛛寶寶抓住媽媽背上特別的毛，掉下去就沿著媽媽的腳<b>爬回來</b>。', '<b>The babies are home!</b> Wolf spider babies hold on to special hairs on mom’s back, and if they fall they <b>climb back up</b> her legs.'],
    rain: ['<b>趕在下雨前回家！</b>狼蛛寶寶會在媽媽背上待一陣子（大約 10 天，各種狼蛛不一樣），長大一點才離開。', '<b>Home before the rain!</b> Wolf spider babies ride on mom for a while (about 10 days, depending on the species) and leave once they are a bit bigger.'],
    milk: ['<b>20 天都餵飽了！</b>大蟻蛛媽媽從肚子下面的小縫流出<b>蜘蛛奶</b>，蛋白質大約是牛奶的 <b>4 倍</b>。第一週把奶滴在巢上，後來寶寶直接吸。', '<b>You fed them for 20 days!</b> The big ant-spider mom makes <b>spider milk</b> from a small slit under her belly, with about <b>four times</b> the protein of cow’s milk. In the first week she drips it on the nest; later the babies suck it directly.'],
    chen: ['<b>40 天的研究完成！</b>在 Chen 等人 2018 年的研究裡，有奶又有媽媽照顧的寶寶，大約 <b>76%</b> 長大了。媽媽的奶和照顧，兩個都很重要！', '<b>The 40-day study is done!</b> In the 2018 study by Chen and colleagues, about <b>76%</b> of babies with milk and their mom’s care grew up. Mom’s milk and mom’s care both matter!'],
  };
  const REC = {
    sac: { ico: '🥚', name: ['卵囊黏在絲疣', 'Sac on the spinnerets'], text: ['狼蛛媽媽用腹部末端的絲疣黏住卵囊，走到哪帶到哪。常常看到她帶著卵囊曬太陽，科學家猜這樣卵會長得快一點。', 'A wolf spider mom sticks her egg sac to the spinnerets at the end of her abdomen and carries it everywhere. She is often seen sunning it, and scientists think this helps the eggs develop faster.'], how: ['過第 1 關', 'Clear level 1'] },
    fall: { ico: '🧗', name: ['沿著腳爬回去', 'Climb back up'], text: ['寶寶從媽媽背上掉下來，會沿著媽媽的腳爬回去，抓住媽媽背上特別的毛（Rovner 等人 1973 年的研究）。', 'Babies that fall off climb back up mom’s legs and grab special hairs on her back (a 1973 study by Rovner and colleagues).'], how: ['讓寶寶掉下去一次（失敗也算）', 'Let a baby fall off once (failing counts)'] },
    ride: { ico: '🕷️', name: ['行動育兒車', 'Walking nursery'], text: ['剛孵出來的狼蛛寶寶整群爬在媽媽背上，大約待 10 天（幾天到幾個星期都有），長大一點才自己離開。', 'Newly hatched wolf spider babies ride on mom’s back in a crowd for about 10 days (anything from several days to weeks) and leave when they are a bit bigger.'], how: ['過第 3 關', 'Clear level 3'] },
    milk: { ico: '🍼', name: ['蜘蛛奶', 'Spider milk'], text: ['大蟻蛛的奶每毫升有大約 124 毫克蛋白質，牛奶大約 33 毫克：大約 4 倍！', 'Big ant-spider milk has about 124 mg of protein per millilitre; cow’s milk has about 33 mg. That is about four times as much!'], how: ['過第 4 關', 'Clear level 4'] },
    chen: { ico: '🔬', name: ['2018 年的研究', 'The 2018 study'], text: ['中國科學院西雙版納熱帶植物園的團隊，觀察 19 個巢、187 隻寶寶：媽媽餵奶到第 38 天左右，有奶又有媽媽照顧的寶寶大約 76% 長大。', 'A team at the Xishuangbanna Tropical Botanical Garden in China followed 19 nests and 187 babies: the mothers nursed until about day 38, and about 76% of babies with milk and care grew up.'], how: ['過第 5 關', 'Clear level 5'] },
    ant: { ico: '🐜', name: ['假螞蟻', 'Fake ant'], text: ['大蟻蛛長得像螞蟻。研究發現，像螞蟻的跳蛛停下來時會舉起前腳，看起來像觸角，捕食的大跳蛛比較少攻擊牠們（Shamble 等人 2017）。', 'The big ant-spider looks like an ant. Research shows that ant-like jumping spiders raise their front legs like antennae when they stop, and big predatory jumping spiders attack them less (Shamble et al. 2017).'], how: ['在偵探站找到 3 隻假螞蟻', 'Spot 3 fake ants at the detective station'] },
  };
  const PHASE = {
    drop: ['奶滴在巢上', 'Milk on the nest'],
    suck: ['寶寶直接吸奶', 'Babies suck milk'],
    forage: ['自己抓蟲＋回來喝奶', 'Hunting + milk'],
    wean: ['斷奶了！', 'Weaned!'],
  };
  const QUIZ_TEXT = {
    sac: { q: ['狼蛛媽媽把卵囊黏在哪裡？', 'Where does a wolf spider mom stick her egg sac?'], a: [['🦷 嘴巴前面', '🦷 In front of her mouth'], ['🧵 屁股後面的絲疣', '🧵 On the spinnerets at her back end'], ['🎩 頭頂上', '🎩 On top of her head']], why: ['對！絲疣是吐絲的地方，媽媽用絲把卵囊黏住，走到哪帶到哪。', 'Yes! Spinnerets make silk, and mom uses silk to hold the sac wherever she goes.'] },
    fall: { q: ['寶寶從媽媽背上掉下去，會怎麼做？', 'What does a baby do when it falls off mom’s back?'], a: [['🧗 沿著媽媽的腳爬回去', '🧗 Climbs back up mom’s legs'], ['😴 在原地睡覺', '😴 Falls asleep where it lands'], ['🏠 自己走回家', '🏠 Walks home on its own']], why: ['對！寶寶會找媽媽的腳爬上去，抓住背上特別的毛。所以媽媽停下來等很重要。', 'Yes! Babies find mom’s legs and climb up to grab the special hairs on her back. That is why stopping to wait helps.'] },
    day20: { q: ['大蟻蛛寶寶大約第幾天開始自己出去抓蟲？', 'At about what age do big ant-spider babies start hunting for themselves?'], a: [['第 2 天', 'Day 2'], ['第 20 天', 'Day 20'], ['第 200 天', 'Day 200']], why: ['對！大約第 20 天。但牠們還會回來喝奶，到第 38 天左右才斷奶。', 'Yes! About day 20. But they still come back for milk until they are weaned at around day 38.'] },
  };
  const CHEN_TEXT = {
    block: { ico: '🚫', name: ['一出生就喝不到奶', 'No milk from birth'], why: ['研究人員用修正液把媽媽的奶封住，寶寶大約 10 天內<b>一隻也沒長大</b>。小時候，奶就是全部的食物。', 'The researchers sealed mom’s milk with correction fluid, and within about 10 days <b>none of the babies survived</b>. When they are tiny, milk is all they eat.'] },
    away: { ico: '👋', name: ['第 20 天把媽媽帶走', 'Mom taken away on day 20'], why: ['寶寶已經會抓蟲了，可是沒有媽媽保護和整理巢，<b>大約只有一半</b>長大。', 'The babies could already hunt, but without mom protecting them and caring for the nest, <b>only about half</b> grew up.'] },
    full: { ico: '💞', name: ['媽媽餵奶、照顧到長大', 'Milk and care until grown'], why: ['有奶又有媽媽照顧，<b>大約 76%</b> 長大，是三組裡最多的！', 'With milk and mom’s care, <b>about 76%</b> grew up, the most of the three groups!'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-wolfcare-records', []).filter((k) => REC[k]);
  let best = load('kidsci-wolfcare-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let detDone = load('kidsci-wolfcare-det', {}); if (typeof detDone !== 'object' || !detDone || Array.isArray(detDone)) detDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const cg = { lv: 0, s: M.start(0), stage: 'ready', held: { btn: false, cv: false, feed: false, mimic: false }, keys: { go: false, feed: false, mimic: false }, tries: 1, fails: 0, demo: false, auto: false, endT: 0, showRec: null, fresh: null, acc: 0, stars: 0, newBest: false, cam: 0, input: {}, ph: '' };
  const dt2 = { stage: 'ant', round: 0, ants: [], wrong: null, found: false, tapT: 0, pour: 0, pouring: false, timesPick: null, chenQ: 0, chenPick: null, chenWrong: null, chenDone: [], q: 0, pick: null, qWrong: null, hint: false };
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-wolfcare-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null, rain: null };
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
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(type, f0, f1, dur, gain, delay = 0) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.35, 0.18, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const boing = () => tone('triangle', 260, 520, 0.16, 0.08);
  const gulp = () => tone('sine', 330, 180, 0.09, 0.05);
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.22, 0.09, i * 0.12)); setTimeout(() => tone('sine', 1568, 1500, 0.6, 0.08), 520); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.6 : 0.26, 0.05, i * 0.26)); buzz([60, 40, 90]); }
  function setRain(on) {
    const a = on ? ac() : audio.ctx; if (!a || !audio.noise) return;
    if (on && !audio.rain) {
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'highpass'; f.frequency.value = 1400; g.gain.value = 0.0001;
      src.connect(f).connect(g).connect(audio.out); src.start(); audio.rain = { src, g };
    }
    if (audio.rain) audio.rain.g.gain.setTargetAtTime(on ? 0.16 : 0.0001, a.currentTime, 0.2);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) setRain(false); });

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, flash = 0;
  let narrow = false;
  const VIEW = { x0: -430, x1: 430, y0: -270, y1: 270 };   // 餵奶、偵探站用的虛擬畫面（往下是正）
  let cam = { s: 1, ox: 0, oy: 0 };
  let U = 60;
  const isWalk = () => tab === 'game' && M.level(cg.lv).kind === 'walk';
  const portrait = () => ch / Math.max(1, cw) > 0.75;   // 手機：畫面比較方，東西排成上下
  const viewH = () => (ch / 2) / cam.s;                    // 虛擬畫面上下各能看到多遠
  function fit() {
    if (isWalk()) {
      U = clamp(ch / 5.2, 38, 110);
      cam = { s: U, ox: cw * (narrow ? 0.42 : 0.38) - cg.cam * U, oy: ch * 0.76 };
      return;
    }
    const w = portrait() ? 760 : VIEW.x1 - VIEW.x0, h = VIEW.y1 - VIEW.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (VIEW.x0 + w / 2) * s, oy: ch / 2 - (VIEW.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
  }
  function world() { const j = shake > 0 ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  /** 螢幕座標的字（px, py 是螢幕上的點）。 */
  function text(str, px, py, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(30,22,14,.8)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(str).width, lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = cw - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    const x = clamp(px, lo, Math.max(lo, hi));
    if (outline) { ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(str, x, py); }
    ctx.fillStyle = color; ctx.fillText(str, x, py);
    world();
  }
  const label = (str, x, y, o) => text(str, sx(x), sy(y), o);
  const tcx = () => (cw < 480 ? (cw - 52) / 2 : cw / 2);   // 上面的標題：手機上避開右上角的聲音按鈕
  function floatText(str, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    if (live.length > 3) live[0].remove();
    const el = document.createElement('span');
    el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 80, ch - 50) + live.length * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子：彩帶、閃光、奶滴、雨 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt, g = 1) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 3 * g * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark' || p.kind === 'drop') p.vy += 4 * g * dt;
      else if (p.kind === 'heart') { p.vy -= 0.4 * g * dt; p.vx *= 1 - dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#ffe98a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (p.kind === 'drop') { ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col || '#fffaf0'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 0.75, p.r, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (p.kind === 'heart') { ctx.globalAlpha = Math.min(1, a * 1.5); ctx.fillStyle = p.col || '#ff8fb1'; heart(p.x, p.y, p.r); ctx.globalAlpha = 1; }
    }
  }
  function heart(x, y, r) { ctx.beginPath(); ctx.moveTo(x, y + r * 0.9); ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.3, x, y - r * 0.4); ctx.bezierCurveTo(x + r * 0.6, y - r * 1.3, x + r * 1.6, y - r * 0.2, x, y + r * 0.9); ctx.fill(); }
  function confetti(x, y, k = 1) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 80; i++) { const a = rnd(-Math.PI, 0), v = rnd(2, 7) * k; puff(x + rnd(-0.6, 0.6) * k, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(0.06, 0.12) * k, rnd(1.5, 2.6), cols[i % cols.length]); }
    for (let i = 0; i < 24; i++) { const a = rnd(6.28), v = rnd(1, 3.5) * k; puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(0.03, 0.06) * k, rnd(0.3, 0.8)); }
  }
  function hearts(x, y, k = 1, n = 6) { for (let i = 0; i < n; i++) puff(x + rnd(-0.3, 0.3) * k, y, rnd(-0.6, 0.6) * k, rnd(-1.4, -0.6) * k, 'heart', rnd(0.08, 0.13) * k, rnd(0.9, 1.5)); }

  // ---------- 畫可愛的蜘蛛 ----------
  /** 一張可愛的臉：大眼睛、亮點、腮紅、微笑。r 是眼睛大小。 */
  function face(x, y, r, mood = 'happy', look = 0) {
    for (const dx of [-1.25, 1.25]) {
      ctx.fillStyle = '#1a1420'; ctx.beginPath(); ctx.arc(x + dx * r, y, r, 0, 7); ctx.fill();
      if (mood === 'dizzy') { ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.25; ctx.beginPath(); ctx.arc(x + dx * r, y, r * 0.5, time * 8, time * 8 + 4.5); ctx.stroke(); continue; }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + dx * r + r * 0.3 + look * r * 0.2, y - r * 0.35, r * 0.38, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x + dx * r - r * 0.3, y + r * 0.35, r * 0.16, 0, 7); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,130,150,.55)'; for (const dx of [-2.4, 2.4]) { ctx.beginPath(); ctx.ellipse(x + dx * r, y + r * 1.25, r * 0.55, r * 0.32, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#1a1420'; ctx.lineWidth = r * 0.22; ctx.lineCap = 'round'; ctx.beginPath();
    if (mood === 'sad' || mood === 'dizzy') ctx.arc(x, y + r * 2.1, r * 0.55, Math.PI + 0.4, -0.4);
    else if (mood === 'wow') { ctx.ellipse(x, y + r * 1.7, r * 0.3, r * 0.4, 0, 0, 7); }
    else ctx.arc(x, y + r * 1.25, r * 0.6, 0.35, Math.PI - 0.35);
    ctx.stroke();
  }
  /** 狼蛛媽媽（側面，面向右邊）。腳的原點在 (x, y) 地面；k 是大小（1＝身體大約 1.5 格）。 */
  function wolfMom(x, y, k, o) {
    const ph = o.walk || 0, mood = o.mood || 'happy'; let tag = null;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, -k);   // 往上是正
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // 腳：遠的四隻（深色），近的四隻
    const leg = (hx, hy, fx, near, i) => {
      const sw = Math.sin(ph + i * 1.7) * (o.moving ? 0.09 : 0), lift = Math.max(0, Math.cos(ph + i * 1.7)) * (o.moving ? 0.07 : 0);
      const fx2 = fx + sw, kx = (hx + fx2) / 2 + (fx2 > hx ? 0.08 : -0.08), ky = hy + 0.32 + lift;
      ctx.strokeStyle = near ? '#6b4a2e' : '#4a321f'; ctx.lineWidth = near ? 0.075 : 0.065;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(kx, ky + 0.08, fx2, lift * 0.5); ctx.stroke();
      ctx.strokeStyle = near ? '#e3c28f' : '#a98a5c'; ctx.lineWidth = 0.02;
      for (const t of [0.35, 0.65]) { const px = mix(hx, fx2, t), py = mix(hy, 0, t) + 0.25 * Math.sin(t * Math.PI); ctx.beginPath(); ctx.moveTo(px - 0.03, py); ctx.lineTo(px + 0.03, py); ctx.stroke(); }
    };
    const feet = [0.95, 0.55, 0.05, -0.45];
    feet.forEach((fx, i) => leg(0.25 + i * 0.02, 0.45, fx + 0.1, false, i + 4));
    // 卵囊（黏在絲疣上）
    if (o.sac) {
      const sw = Math.sin(time * 12) * (o.wobble || 0) * 0.35;
      ctx.save(); ctx.translate(-0.78, 0.48); ctx.rotate(sw);
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-0.16, -0.06); ctx.stroke();
      const g = ctx.createRadialGradient(-0.34, -0.02, 0.04, -0.4, -0.1, 0.34); g.addColorStop(0, '#ffffff'); g.addColorStop(1, o.warm > 0.6 ? '#ffe3b0' : '#e7e2d6');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(-0.4, -0.1, 0.3, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(180,160,120,.5)'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.arc(-0.4, -0.1, 0.3, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(200,190,170,.55)'; for (let a = 0; a < 3; a++) { ctx.beginPath(); ctx.arc(-0.4, -0.1, 0.18 + a * 0.04, a, a + 1.6); ctx.stroke(); }
      if (o.warm > 0.05) { ctx.fillStyle = `rgba(255,170,70,${0.25 * o.warm})`; ctx.beginPath(); ctx.arc(-0.4, -0.1, 0.42, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    // 肚子（腹部）
    const ag = ctx.createLinearGradient(0, 0.2, 0, 0.95); ag.addColorStop(0, '#8a6038'); ag.addColorStop(1, '#c79a63');
    ctx.fillStyle = ag; ctx.beginPath(); ctx.ellipse(-0.33, 0.58, 0.52, 0.4, 0.08, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,236,200,.35)'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-0.62 + i * 0.2, 0.8); ctx.lineTo(-0.52 + i * 0.2, 0.68); ctx.lineTo(-0.42 + i * 0.2, 0.8); ctx.closePath(); ctx.fill(); }
    // 背上的寶寶（排得鬆鬆的）
    if (o.babies) {
      const n = Math.min(o.babies, 12);
      for (let j = 0; j < n; j++) {
        const row = j < 7 ? 0 : 1, idx = row ? j - 7 : j, cnt = row ? 5 : 7;
        const u = (idx + 0.5) / cnt - 0.5, bx = -0.33 + u * (row ? 0.62 : 0.86), by = 0.84 + (row ? 0.15 : 0) - u * u * 0.5;
        baby(bx, by + Math.sin(time * 6 + j) * 0.012, 0.085, j);
      }
      if (o.babies > 12) { const m = ctx.getTransform().transformPoint(new DOMPoint(-0.33, 1.25)); tag = { x: m.x / dpr, y: m.y / dpr, n: o.babies }; }
    }
    // 頭胸部
    const hg = ctx.createLinearGradient(0, 0.2, 0, 0.85); hg.addColorStop(0, '#7a5232'); hg.addColorStop(1, '#b88a58');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(0.3, 0.55, 0.4, 0.33, -0.05, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,236,200,.4)'; ctx.beginPath(); ctx.ellipse(0.3, 0.62, 0.22, 0.06, 0, 0, 7); ctx.fill();
    feet.forEach((fx, i) => leg(0.3 + i * 0.03, 0.42, fx + 0.04, true, i));
    // 臉（翻回來畫才不會上下顛倒）
    ctx.save(); ctx.translate(0.47, 0.6); ctx.scale(1, -1); face(0, 0, 0.075, mood, 1);
    ctx.fillStyle = '#1a1420'; for (const dx of [-0.07, 0.07]) { ctx.beginPath(); ctx.arc(dx, -0.15, 0.028, 0, 7); ctx.fill(); }
    ctx.restore();
    ctx.restore();
    if (tag) text(`×${tag.n}`, tag.x, tag.y, { size: narrow ? 13 : 15, color: '#fff6e0', outline: 'rgba(90,58,28,.9)' });
  }
  /** 小寶寶：圓圓的，兩個小黑點眼睛。 */
  function baby(x, y, r, j = 0, mood) {
    ctx.fillStyle = '#f7e6c4'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#b48c5c'; ctx.lineWidth = r * 0.2; ctx.stroke();
    ctx.fillStyle = '#2a1f1a'; const ey = y + r * 0.1 * (ctx.getTransform().d < 0 ? 1 : -1);
    ctx.beginPath(); ctx.arc(x - r * 0.35, ey, r * 0.17, 0, 7); ctx.arc(x + r * 0.35, ey, r * 0.17, 0, 7); ctx.fill();
    if (mood === 'wave') { ctx.strokeStyle = '#b48c5c'; ctx.lineWidth = r * 0.25; ctx.beginPath(); ctx.moveTo(x + r * 0.8, y); ctx.lineTo(x + r * 1.5, y + r * (0.8 + 0.4 * Math.sin(time * 10 + j))); ctx.stroke(); }
  }

  // ---------- 玩法一：蜘蛛媽媽大冒險 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', result: null, endT: 0, demo: false, auto: false, acc: 0, stars: 0, newBest: false, input: {}, ph: '' });
    cg.held = { btn: false, cv: false, feed: false, mimic: false }; cg.keys = { go: false, feed: false, mimic: false };
    cg.cam = 0; parts.length = 0; setRain(false);
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetGame(); fit(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startGame(demo = false) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetGame();
    cg.demo = !!demo; cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame(); }
  function demo() { if (cg.stage === 'play') return; resetGame(); startGame(true); }
  function pounceAt(id) { if (cg.stage !== 'play' || cg.demo || cg.auto || lvNow().kind !== 'milk') return; doPounce(id); }
  function doPounce(id) {
    const b = cg.s; cg.s = M.pounce(cg.s, id);
    if (cg.s !== b) { ac(); boing(); setTimeout(() => { gulp(); pop(700, 0.06); }, 280); const bug = cg.s.pounceBug; if (bug) { const p = bugPos(bug); setTimeout(() => floatText(T('🍼 奶 +30', '🍼 Milk +30'), p.x, p.y - 40), 300); } }
  }
  function finish(res) {
    const s = cg.s, lv = lvNow(); cg.endT = 0; setRain(false); $('#float')?.replaceChildren();
    cg.held = { btn: false, cv: false, feed: false, mimic: false }; cg.keys = { go: false, feed: false, mimic: false };
    if (res === 'home' || res === 'grown') {
      cg.stage = 'win'; cg.stars = M.stars(s, cg.lv);
      if (lv.kind === 'walk') { confetti(s.x, -1.6, 1); hearts(s.x + 0.3, -1.4, 1, 8); } else { confetti(0, -60, 45); hearts(0, -20, 60, 10); }
      fanfare(); buzz([40, 40, 80]); flash = 0.6;
      floatText(lv.kind === 'walk' ? T('回到家了！', 'Home!') : T('寶寶長大了！', 'All grown up!'), lv.kind === 'walk' ? s.x : 0, lv.kind === 'walk' ? -2.2 : -120, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-wolfcare-stars', best); }
        if (lv.id === 'sac') unlock('sac');
        if (lv.id === 'rain') unlock('ride');
        if (lv.id === 'milk') unlock('milk');
        if (lv.id === 'chen') unlock('chen');
      }
    } else {
      cg.stage = 'fail'; cg.fails++; shake = 0.5;
      sadTrombone();
      floatText(res === 'rain' ? T('🌧️ 嘩啦啦！', '🌧️ Splash!') : res === 'spotted' ? T('😱 被發現了！', '😱 Spotted!') : res === 'hungry' ? T('😵 好餓……', '😵 So hungry…') : res === 'sacdrop' ? T('🥚 咕嚕咕嚕～', '🥚 Roll roll~') : T('哎呀！', 'Oops!'), lv.kind === 'walk' ? s.x : 0, lv.kind === 'walk' ? -2.2 : -120, true);
      if (!cg.demo && lv.kind === 'walk' && lv.babies) unlock('fall');
    }
    cg.result = res; renderPanel();
  }
  let lastWarm = 0;
  function stepGame(dt) {
    stepParts(dt, isWalk() ? 1 : 60);
    const lv = lvNow();
    if (cg.stage === 'play') {
      let inp;
      if (cg.demo || cg.auto) { inp = M.autopilot(cg.s, cg.lv); if (inp.pounce !== undefined) { doPounce(inp.pounce); inp = {}; } }
      else if (lv.kind === 'walk') inp = { go: cg.held.btn || cg.held.cv || cg.keys.go };
      else inp = { feed: cg.held.feed || cg.keys.feed, mimic: cg.held.mimic || cg.keys.mimic };
      cg.input = inp; cg.acc += dt;
      while (cg.acc >= DT && cg.stage === 'play') {
        cg.acc -= DT;
        const before = cg.s; cg.s = M.step(cg.s, inp, DT, cg.lv); const s = cg.s;
        if (lv.kind === 'walk') walkEvents(before, s); else milkEvents(before, s);
        if (s.res) { finish(s.res); break; }
      }
      if (lv.id === 'rain') setRain(cg.s.t > lv.time - 6);
    } else if (cg.stage !== 'ready') cg.endT += dt;
    if (lv.kind === 'walk') { const target = cg.s.x; cg.cam += (target - cg.cam) * (reduce ? 1 : Math.min(1, dt * 5)); }
    updatePanel();
  }
  function walkEvents(b, s) {
    const lv = lvNow();
    if (s.lastBump) {
      const lb = s.lastBump;
      if (lb.fell) { floatText(T(`😵 掉了 ${lb.fell} 隻！`, `😵 ${lb.fell} fell off!`), lb.x, -1.9); tone('triangle', 600, 200, 0.3, 0.1); buzz(60); shake = 0.25; for (let k = 0; k < 6; k++) puff(lb.x, -0.6, rnd(-1.5, 1), rnd(-2.5, -1), 'spark', 0.04, 0.5, '#f7e6c4'); if (!cg.demo && !cg.auto) unlock('fall'); }
      else if (lv.sac && lb.v > M.SAFE[lb.h]) { floatText(T('⚠️ 卵囊晃了一下！', '⚠️ The sac wobbled!'), lb.x, -1.9); tone('triangle', 300, 200, 0.2, 0.08); buzz(40); }
      else tone('sine', 240, 200, 0.06, 0.04);
    }
    if (s.climbs > b.climbs) { pop(900 + (s.climbs % 5) * 80, 0.05); if (s.climbs === 1 || s.climbs % 4 === 0) floatText(T('🧗 爬回來了！', '🧗 Climbed back!'), s.x - 0.3, -1.7); }
    if (s.lost > b.lost) { tone('sine', 500, 300, 0.4, 0.07); floatText(T('👋 走散了……', '👋 Left behind…'), s.x - 4, -1.4); }
    if (lv.sac) {
      const inS = M.inSun(lv, s.x);
      if (inS && !M.inSun(lv, b.x)) floatText(T('☀️ 停下來曬太陽！', '☀️ Stop and sunbathe!'), s.x + 0.6, -2);
      if (Math.floor(s.warm / 25) > Math.floor(lastWarm / 25)) pop(700 + s.warm * 4, 0.06);
      if (s.warm >= lv.warmNeed && lastWarm < lv.warmNeed) { ding(); floatText(T('🥚 暖呼呼！', '🥚 Toasty!'), s.x, -2); }
      if (inS && s.v < M.STILL && s.warm < 100 && Math.random() < 0.25) puff(s.x - 0.75 + rnd(-0.3, 0.3), -0.6, rnd(-0.2, 0.2), -0.8, 'spark', 0.035, 0.6, '#ffd56b');
      lastWarm = s.warm;
    }
    if (s.home && !b.home) { ding(); if (M.running(s).length) floatText(T('等寶寶進門～', 'Waiting for babies~'), s.x, -2); }
  }
  function milkEvents(b, s) {
    const ph = M.phase(s, cg.lv);
    if (ph !== cg.ph) {
      if (cg.ph) {
        const msg = { suck: T('📅 第 8 天：寶寶直接吸奶了', '📅 Day 8: babies suck milk now'), forage: T('📅 第 20 天：寶寶會自己抓蟲了！', '📅 Day 20: babies hunt too!'), wean: T('📅 第 38 天：斷奶了！', '📅 Day 38: weaned!') }[ph];
        if (msg) { floatText(msg, 0, -150, true); ding(); }
      }
      cg.ph = ph;
    }
    if (s.feeding && Math.floor(s.t * 5) !== Math.floor(b.t * 5)) { gulp(); const k = Math.floor(rnd(s.babies.length)); const p = babyPos(k, s); puff(p.x, p.y - 20, rnd(-20, 20), -30, 'drop', 6, 0.5, '#fffaf0'); }
    if (s.pred && (!b.pred || b.pred.ph !== s.pred.ph)) {
      if (s.pred.ph === 'warn') { floatText(T('👀 大跳蛛來了！', '👀 Big jumping spider!'), 200, -150, true); tone('square', 880, 860, 0.1, 0.05); tone('square', 880, 860, 0.1, 0.05, 0.18); buzz([50, 50, 50]); }
      if (s.pred.ph === 'leave') { floatText(T('🐜？不吃不吃～', '🐜? No thanks~'), 220, -160); ding(); hearts(0, -40, 60, 4); }
    }
    if (s.day >= 2 && Math.floor(b.day) !== Math.floor(s.day)) pop(1100, 0.03);
  }
  function stepRain(dt) {
    const lv = lvNow(), s = cg.s;
    if (lv.id !== 'rain') return;
    const left = lv.time - s.t;
    if (cg.stage === 'fail' && cg.result === 'rain' || (cg.stage === 'play' && left < 6)) {
      const n = cg.stage === 'fail' ? 6 : Math.round((6 - left) * 0.8);
      for (let i = 0; i < n; i++) puff(cg.cam + rnd(-8, 10), -6, -0.6, 9, 'drop', 0.045, 0.9, 'rgba(160,210,255,.8)');
    }
  }

  // ---------- 畫走路的場景 ----------
  const STONE_OFF = (bx) => ((bx * 7919) % 5) / 5;
  function drawWalk() {
    const s = cg.s, lv = lvNow(), x0 = wx(0), x1 = wx(cw), tl = clamp(s.t / lv.time, 0, 1);
    // 天空：第 1、2 關太陽慢慢下山；第 3 關烏雲越來越多
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    if (lv.id === 'rain') { g.addColorStop(0, `rgb(${mix(140, 70, tl)},${mix(190, 95, tl)},${mix(230, 130, tl)})`); g.addColorStop(1, `rgb(${mix(220, 140, tl)},${mix(236, 160, tl)},${mix(220, 170, tl)})`); }
    else { g.addColorStop(0, `rgb(${mix(130, 70, tl * tl)},${mix(200, 110, tl * tl)},${mix(240, 190, tl * tl)})`); g.addColorStop(1, `rgb(${mix(250, 255, tl)},${mix(240, 190, tl)},${mix(205, 150, tl)})`); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 太陽
    if (lv.id !== 'rain') { const sunX = cw * mix(0.8, 0.95, tl), sunY = mix(ch * 0.16, ch * 0.62, tl * tl); ctx.fillStyle = 'rgba(255,220,120,.35)'; ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 7); ctx.fill(); ctx.fillStyle = '#ffd56b'; ctx.beginPath(); ctx.arc(sunX, sunY, 22, 0, 7); ctx.fill(); }
    // 遠山
    ctx.fillStyle = lv.id === 'rain' ? '#7fa08a' : '#9ccf98';
    ctx.beginPath(); ctx.moveTo(0, ch); for (let px = 0; px <= cw + 20; px += 20) ctx.lineTo(px, ch * 0.6 - 26 * Math.sin((px + cg.cam * U * 0.2) * 0.011) - 12 * Math.sin((px + cg.cam * U * 0.2) * 0.027)); ctx.lineTo(cw, ch); ctx.fill();
    world();
    // 雲（第 3 關是烏雲，從右邊壓過來）
    for (let i = 0; i < 6; i++) {
      const cx = i * 9 + (lv.id === 'rain' ? -tl * 14 : time * 0.15), cy = -3.6 - (i % 3) * 0.5;
      const xx = ((cx - x0 + 200) % (x1 - x0 + 8)) + x0 - 4;
      cloud(xx, cy, 2 + (i % 2), lv.id === 'rain' ? `rgba(${mix(230, 120, tl)},${mix(235, 130, tl)},${mix(245, 150, tl)},.85)` : 'rgba(255,255,255,.75)');
    }
    // 地面
    ctx.fillStyle = '#7cc46d'; ctx.fillRect(x0 - 1, 0, x1 - x0 + 2, 4);
    ctx.fillStyle = '#5fa955'; ctx.fillRect(x0 - 1, 0.18, x1 - x0 + 2, 4);
    ctx.fillStyle = '#8a6a48'; ctx.fillRect(x0 - 1, 0.55, x1 - x0 + 2, 4);
    // 草
    ctx.strokeStyle = '#4e9a48'; ctx.lineWidth = 0.04; ctx.lineCap = 'round';
    for (let gx = Math.floor(x0 * 3) / 3; gx < x1; gx += 1 / 3) { const k = ((Math.round(gx * 3) * 7919) % 7) / 7, h = 0.12 + k * 0.18, sw = Math.sin(time * 2 + gx) * 0.03; ctx.beginPath(); ctx.moveTo(gx, 0.02); ctx.quadraticCurveTo(gx + sw, -h * 0.6, gx + 0.05 + sw * 2, -h); ctx.stroke(); }
    // 太陽光（第 1 關）
    if (lv.sun) for (const [a, b] of lv.sun) {
      if (b < x0 - 1 || a > x1 + 1) continue;
      const gr = ctx.createLinearGradient(0, -6, 0, 0); gr.addColorStop(0, 'rgba(255,230,120,0)'); gr.addColorStop(1, 'rgba(255,230,120,.55)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(a + 1.4, -6); ctx.lineTo(b + 1.4, -6); ctx.lineTo(b, 0.05); ctx.lineTo(a, 0.05); ctx.fill();
      ctx.fillStyle = 'rgba(255,214,100,.55)'; ctx.fillRect(a, -0.02, b - a, 0.1);
      label(T('☀️ 曬太陽', '☀️ Sun'), (a + b) / 2, -2.6, { size: narrow ? 12 : 14, color: '#fff3c4', outline: 'rgba(120,80,10,.7)' });
    }
    // 石頭和樹枝
    for (const [bx, h] of lv.bumps) {
      if (bx < x0 - 1 || bx > x1 + 1) continue;
      if (h === 1) { ctx.fillStyle = '#a7a39b'; ctx.beginPath(); ctx.ellipse(bx, -0.08, 0.26, 0.17 + STONE_OFF(bx) * 0.04, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#c9c5bd'; ctx.beginPath(); ctx.ellipse(bx - 0.07, -0.16, 0.09, 0.05, -0.3, 0, 7); ctx.fill(); }
      else { ctx.fillStyle = '#8b5e34'; ctx.beginPath(); ctx.roundRect(bx - 0.42, -0.3, 0.84, 0.24, 0.12); ctx.fill(); ctx.fillStyle = '#a8784a'; ctx.beginPath(); ctx.ellipse(bx + 0.4, -0.18, 0.07, 0.11, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#6f4724'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(bx - 0.3, -0.18); ctx.lineTo(bx + 0.2, -0.2); ctx.stroke(); ctx.fillStyle = '#6fbf5e'; ctx.beginPath(); ctx.ellipse(bx - 0.1, -0.36, 0.1, 0.05, -0.5, 0, 7); ctx.fill(); }
      // 前面的「放慢」提示（還沒走到的才畫）
      if (bx > s.x && bx - s.x < 3.5 && cg.stage === 'play') { ctx.fillStyle = `rgba(255,120,60,${0.5 + 0.4 * Math.sin(time * 8)})`; ctx.fillRect(bx - 0.9, -0.03, 0.55, 0.06); label('🐢', bx - 0.62, -0.5, { size: narrow ? 13 : 16 }); }
    }
    // 家（洞口）
    const hx = lv.len + 0.6;
    if (hx > x0 - 2 && hx < x1 + 2) {
      ctx.fillStyle = '#6b4d30'; ctx.beginPath(); ctx.ellipse(hx, -0.02, 0.85, 0.3, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#2d1e12'; ctx.beginPath(); ctx.ellipse(hx, 0.02, 0.55, 0.17, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#f2f2f2'; ctx.lineWidth = 0.02; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(hx - 0.55 + k * 0.27, -0.2); ctx.lineTo(hx - 0.4 + k * 0.2, 0.02); ctx.stroke(); }
      ctx.fillStyle = '#ff8a3d'; ctx.fillRect(hx + 0.8, -1.4, 0.05, 1.4); ctx.beginPath(); ctx.moveTo(hx + 0.85, -1.4); ctx.lineTo(hx + 1.35, -1.25); ctx.lineTo(hx + 0.85, -1.1); ctx.fill();
      label(T('🏠 家', '🏠 Home'), hx, -1.75, { size: narrow ? 13 : 15, color: '#fff3d6' });
    }
    // 掉下去的寶寶
    for (const b of s.fallen) {
      if (b.st === 'run') { const hop = Math.abs(Math.sin(time * 14 + b.id)) * 0.08; baby(b.x, -0.07 - hop, 0.065, b.id); ctx.strokeStyle = '#b48c5c'; ctx.lineWidth = 0.015; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(b.x + d * 0.04, -0.04 - hop); ctx.lineTo(b.x + d * 0.09, 0); ctx.stroke(); } }
      else { baby(b.x, -0.07, 0.065, b.id, 'wave'); }
    }
    // 媽媽
    const lift = lv.bumps.reduce((m, [bx, h]) => Math.max(m, (h === 1 ? 0.13 : 0.22) * Math.max(0, 1 - Math.abs(s.x - bx) / 0.5)), 0);
    const mood = cg.stage === 'fail' ? (cg.result === 'rain' ? 'sad' : 'dizzy') : cg.stage === 'win' ? 'happy' : s.lastBump && s.lastBump.fell ? 'wow' : (M.running(s).length ? 'wow' : 'happy');
    const mx = cg.stage === 'win' && s.home ? lv.len + 0.15 : s.x;
    wolfMom(mx, -lift, 1.25, { walk: s.x * 9, moving: s.v > 0.05 && cg.stage === 'play', sac: lv.sac && cg.result !== 'sacdrop', wobble: s.wobble, warm: s.warm / 100, babies: s.onBack, mood });
    if (lv.sac && cg.stage === 'fail' && cg.result === 'sacdrop') { const t = Math.min(1, cg.endT); ctx.save(); ctx.translate(s.x - 1.2 - t * 1.2, -0.3 - Math.abs(Math.sin(t * 9)) * 0.3 * (1 - t)); ctx.rotate(-t * 6); ctx.fillStyle = '#efeadf'; ctx.beginPath(); ctx.arc(0, 0, 0.3, 0, 7); ctx.fill(); ctx.restore(); }
    // 速度線
    if (s.v > 2.5 && cg.stage === 'play') { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 0.03; for (let k = 0; k < 3; k++) { const yy = -0.4 - k * 0.25, len = 0.3 + (s.v - 2.5) * 0.25; ctx.beginPath(); ctx.moveTo(s.x - 1.1 - k * 0.1, yy); ctx.lineTo(s.x - 1.1 - k * 0.1 - len, yy); ctx.stroke(); } }
    drawParts();
    // 第 3 關：雨
    if (lv.id === 'rain' && cg.stage === 'fail' && cg.result === 'rain') { screen(); ctx.fillStyle = 'rgba(60,90,130,.25)'; ctx.fillRect(0, 0, cw, ch); world(); }
    // 文字
    text(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${cg.lv + 1} 關：`, `Level ${cg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, tcx(), 30, { size: narrow ? 13.5 : 15 });
    text(cg.demo ? T('👀 隊長示範', '👀 Captain demo') : T(`第 ${cg.tries} 次`, `Try ${cg.tries}`), tcx(), 49, { size: 12, color: '#fff3d6' });
    if (cg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按住「👣 往前走」', 'Hold “👣 Walk”'), s.x + 1.6, -2.1, { size: narrow ? 15 : 18, color: `rgba(255,248,225,${0.6 + 0.4 * k})` }); }
    walkHud();
  }
  function cloud(x, y, w, col) {
    ctx.fillStyle = col;
    for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 0.1, 0.7], [0.5, 0.08, 0.75], [0.15, -0.18, 0.6]]) { ctx.beginPath(); ctx.ellipse(x + dx * w, y + dy * w * 0.4, w * 0.5 * k, w * 0.2 * k, 0, 0, 7); ctx.fill(); }
  }
  /** 上面一條：往家走的進度；左上角：卵囊溫度或背上的寶寶、剩下的時間。 */
  function walkHud() {
    screen();
    const s = cg.s, lv = lvNow();
    // 進度條
    const bx0 = 12, bx1 = cw - 64, by = 10;
    ctx.fillStyle = 'rgba(20,30,20,.45)'; ctx.beginPath(); ctx.roundRect(bx0, by, bx1 - bx0, 8, 4); ctx.fill();
    ctx.fillStyle = '#ffd56b'; ctx.beginPath(); ctx.roundRect(bx0, by, (bx1 - bx0) * clamp(s.x / lv.len, 0, 1), 8, 4); ctx.fill();
    if (lv.sun) for (const [a, b] of lv.sun) { ctx.fillStyle = 'rgba(255,150,40,.9)'; ctx.fillRect(bx0 + (bx1 - bx0) * a / lv.len, by + 9, (bx1 - bx0) * (b - a) / lv.len, 3); }
    ctx.font = `14px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🏠', bx1 + 4, by + 4);
    // 資訊框
    const x0 = 8, y0 = 62, w = narrow ? 112 : 136, h = lv.sac ? 92 : 78;
    ctx.fillStyle = 'rgba(30,24,16,.62)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff6e0';
    const left = Math.max(0, lv.time - s.t);
    ctx.font = `800 ${narrow ? 13 : 14.5}px ${FONT}`;
    ctx.fillText(`${lv.id === 'rain' ? '🌧️' : '🌇'} ${Math.ceil(left)} ${T('秒', 's')}`, x0 + 10, y0 + 16);
    ctx.fillStyle = left < 8 ? `rgba(255,110,90,${0.7 + 0.3 * Math.sin(time * 9)})` : 'rgba(255,255,255,.25)'; ctx.fillRect(x0 + 10, y0 + 28, (w - 20) * (left / lv.time), 4);
    if (lv.sac) {
      ctx.fillStyle = '#fff6e0'; ctx.font = `700 ${narrow ? 12 : 13}px ${FONT}`; ctx.fillText(`🥚 ${T('溫暖', 'Warmth')} ${Math.round(s.warm)}`, x0 + 10, y0 + 46);
      const mw = w - 20; ctx.fillStyle = '#3a2c1c'; ctx.beginPath(); ctx.roundRect(x0 + 10, y0 + 58, mw, 12, 6); ctx.fill();
      const gg = ctx.createLinearGradient(x0 + 10, 0, x0 + 10 + mw, 0); gg.addColorStop(0, '#9fd8ff'); gg.addColorStop(1, '#ff9a4a');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.roundRect(x0 + 10, y0 + 58, mw * s.warm / 100, 12, 6); ctx.fill();
      ctx.fillStyle = '#ff5a3c'; ctx.fillRect(x0 + 10 + mw * lv.warmNeed / 100 - 1.5, y0 + 54, 3, 20);
      if (s.wobble > 0) { ctx.fillStyle = '#ffd34d'; ctx.fillText('⚠️', x0 + w - 22, y0 + 46); }
    } else {
      ctx.fillStyle = '#fff6e0'; ctx.font = `800 ${narrow ? 13 : 14.5}px ${FONT}`;
      ctx.fillText(`🕷️ ${s.onBack} / ${lv.babies}`, x0 + 10, y0 + 48);
      ctx.font = `600 ${narrow ? 11 : 12}px ${FONT}`; ctx.fillStyle = s.onBack + M.running(s).length < lv.need + 2 ? '#ffb4a0' : '#d8e8c8';
      ctx.fillText(T(`至少 ${lv.need} 隻`, `Need ${lv.need}`) + (s.lost ? T(` · 走散 ${s.lost}`, ` · lost ${s.lost}`) : ''), x0 + 10, y0 + 66);
    }
    // 速度表（右下）
    if (cg.stage === 'play') {
      const r = narrow ? 22 : 28, cx = cw - r - 16, cy = ch - 22;
      ctx.fillStyle = 'rgba(30,24,16,.55)'; ctx.beginPath(); ctx.arc(cx, cy, r + 8, Math.PI, 0); ctx.lineTo(cx + r + 8, cy + 8); ctx.lineTo(cx - r - 8, cy + 8); ctx.fill();
      ctx.lineWidth = 6; ctx.lineCap = 'butt';
      const segs = [[0, 1.5 / M.VMAX, '#5be28a'], [1.5 / M.VMAX, 2.2 / M.VMAX, '#ffd34d'], [2.2 / M.VMAX, 1, '#ff6b5a']];
      for (const [a, b, c] of segs) { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI + Math.PI * a, Math.PI + Math.PI * b); ctx.stroke(); }
      const ang = Math.PI + Math.PI * (s.v / M.VMAX);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * (r - 4), cy + Math.sin(ang) * (r - 4)); ctx.stroke();
      ctx.font = `13px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('🐢', cx - r + 2, cy + 2); ctx.fillText('🐇', cx + r - 2, cy + 2);
    }
    world();
  }

  // ---------- 畫餵奶的場景（虛擬座標，往下是正） ----------
  const MOM = { x: -10, y: 20 };
  function babyPos(k, s) {
    const n = s.babies.length, ph = M.phase(s, cg.lv), feeding = s.feeding;
    const a = Math.PI * (0.15 + 0.7 * (k / (n - 1)));
    let x = MOM.x + Math.cos(a) * (feeding && ph !== 'drop' ? 160 : 220) * (k % 2 ? 1 : 0.86), y = MOM.y + 60 + Math.sin(a) * (feeding && ph !== 'drop' ? 60 : 100) * (k % 2 ? 1 : 0.8);
    if (ph === 'drop' && feeding) { const d = dropPos(k); x = d.x; y = d.y - 16; }
    if (ph === 'forage' || ph === 'wean') { const day = s.day % 1, out = day > 0.2 && day < 0.75 && (k % 3 !== 0 || ph === 'wean'); if (out && !feeding) { const aa = k * 2.1 + time * 0.3; x = Math.cos(aa) * 330; y = 120 + Math.sin(aa) * 80; } }
    x += Math.sin(time * 3 + k * 1.3) * 4; y += Math.cos(time * 2.4 + k) * 2;
    return { x, y };
  }
  const dropPos = (k) => ({ x: MOM.x - 210 + k * 60, y: MOM.y + 130 + (k % 2) * 34 });
  function bugPos(b) {
    const a = b.id * 2.399 + 0.6, side = Math.cos(a) >= 0 ? 1 : -1, age = cg.s.t - b.born;
    let x = side * (250 + ((b.id * 97) % 120)) + Math.sin(age * 1.3 + b.id) * 30, y = -60 + ((b.id * 131) % 230);
    if (portrait()) { const top = b.id % 2 === 0; x = top ? -40 + ((b.id * 97) % 330) + Math.sin(age * 1.3 + b.id) * 25 : -300 + ((b.id * 97) % 600) + Math.sin(age * 1.3 + b.id) * 25; y = top ? -210 + ((b.id * 53) % 50) : 255 + ((b.id * 53) % 50); }
    const hop = Math.abs(Math.sin(age * 4 + b.id)) * 22;
    return { x, y: y - hop, hop };
  }
  /** 大蟻蛛媽媽（側面，像螞蟻：細腰、長長的身體、跳蛛的大眼睛）。 */
  function antMom(x, y, k, o) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k * (o.flip ? -1 : 1), k);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const legs = [[40, 84], [30, 52], [18, -6], [8, -48]];
    // 腳
    legs.forEach(([hx, fx], i) => {
      if (i === 0 && o.raise) { const w = Math.sin(time * 9) * 8; ctx.strokeStyle = '#3a2f3e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(hx + 4, -8); ctx.quadraticCurveTo(hx + 30, -60, hx + 62, -74 + w); ctx.stroke(); ctx.beginPath(); ctx.moveTo(hx, -6); ctx.quadraticCurveTo(hx + 20, -56, hx + 44, -84 - w); ctx.stroke(); return; }
      const sw = Math.sin((o.walk || 0) + i * 1.6) * 5;
      for (const near of [0, 1]) { ctx.strokeStyle = near ? '#4a3c4e' : '#2a2030'; ctx.lineWidth = near ? 4.5 : 4; ctx.beginPath(); ctx.moveTo(hx, 6); ctx.quadraticCurveTo(hx + (fx - hx) * 0.5, -34 + near * 4, fx + sw + near * 6, 38); ctx.stroke(); }
    });
    // 肚子（後面，長長的）＋細腰＋頭胸部
    const ag = ctx.createLinearGradient(0, -30, 0, 26); ag.addColorStop(0, '#5a4a60'); ag.addColorStop(1, '#2a2030');
    ctx.fillStyle = ag; ctx.beginPath(); ctx.ellipse(-62, 4, 44, 26, 0.08, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.ellipse(-70, -8, 22, 7, 0.1, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a2030'; ctx.beginPath(); ctx.ellipse(-16, 4, 10, 6, 0, 0, 7); ctx.fill();
    const hg = ctx.createLinearGradient(0, -34, 0, 22); hg.addColorStop(0, '#5f5068'); hg.addColorStop(1, '#2d2334');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(26, -2, 36, 25, -0.05, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.ellipse(20, -16, 18, 5, 0, 0, 7); ctx.fill();
    // 奶（肚子下面的小縫流出來）
    if (o.milk) { ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.ellipse(-40, 30 + Math.sin(time * 8) * 2, 5, 7, 0, 0, 7); ctx.fill(); }
    // 臉：跳蛛前面兩個大眼睛
    ctx.save(); ctx.translate(48, -4); face(0, 0, 8.5, o.mood || 'happy', 1); ctx.restore();
    ctx.restore();
  }
  function predator(s) {
    const p = s.pred; if (!p) return;
    const t = p.ph === 'warn' ? ease(Math.min(1, p.t / 0.6)) * 0.55 : p.ph === 'look' ? 0.55 + ease(Math.min(1, p.t / 0.3)) * 0.45 : 1 - ease(Math.min(1, p.t));
    const x = 430 - t * 150, y = -175;
    ctx.save(); ctx.translate(x, y);
    // 大跳蛛：毛茸茸、圓圓的，大眼睛（還是可愛，但比媽媽大）
    ctx.fillStyle = '#6b5a4a'; ctx.beginPath(); ctx.ellipse(40, -6, 70, 52, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5a4a3c'; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (const [a, b] of [[-40, 40], [-30, 70], [-10, 60]]) { ctx.beginPath(); ctx.moveTo(0, a / 3); ctx.quadraticCurveTo(-40, a, -60, b); ctx.stroke(); }
    ctx.fillStyle = '#8a7660'; ctx.beginPath(); ctx.ellipse(0, 0, 58, 48, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2e6d4'; ctx.beginPath(); ctx.ellipse(-6, 26, 26, 10, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(-14, -6); face(0, 0, 14, p.ph === 'leave' ? 'happy' : 'wow', -1); ctx.restore();
    if (p.ph !== 'leave') { ctx.fillStyle = `rgba(255,240,120,${0.3 + 0.3 * Math.sin(time * 10)})`; for (const dx of [-17.5, 17.5]) { ctx.beginPath(); ctx.arc(-14 + dx, -6, 20, 0, 7); ctx.fill(); } }
    ctx.restore();
    if (p.ph === 'look') {
      // 想法泡泡：舉著前腳就看到螞蟻，沒舉就看到蜘蛛
      const bxp = 240, byp = -235; ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.ellipse(bxp, byp, 50, 30, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(bxp + 40, byp + 34, 8, 0, 7); ctx.fill();
      ctx.font = `34px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s.mimic ? '🐜？' : '🕷️！', bxp, byp + 2);
    }
  }
  function drawMilk() {
    const s = cg.s, lv = lvNow(), ph = M.phase(s, cg.lv);
    // 天空和葉子：第 20 天以後白天亮、晚上暗
    const dayF = s.day % 1, night = ph === 'forage' || ph === 'wean' ? (dayF < 0.15 || dayF > 0.8 ? 0.5 : 0) : 0;
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, night ? '#2c3a5c' : '#bfe8c8'); g.addColorStop(1, night ? '#33503f' : '#e8f6d8');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    // 大葉子
    ctx.fillStyle = '#5fb45a'; ctx.beginPath(); ctx.ellipse(0, 40, 440, 230, -0.05, 0, 7); ctx.fill();
    ctx.strokeStyle = '#4c9a48'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-430, 60); ctx.quadraticCurveTo(0, 20, 430, 20); ctx.stroke();
    ctx.lineWidth = 4; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 110, 38); ctx.quadraticCurveTo(i * 110 + 40, -40, i * 110 + 90, -150); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i * 110, 40); ctx.quadraticCurveTo(i * 110 + 40, 120, i * 110 + 90, 210); ctx.stroke(); }
    // 絲做的巢（半透明的帳篷）
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.ellipse(MOM.x, 70, 260, 150, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(MOM.x - 250 + i * 62, -70); ctx.quadraticCurveTo(MOM.x - 230 + i * 58, 70, MOM.x - 200 + i * 50, 215); ctx.stroke(); }
    if (night) { ctx.fillStyle = 'rgba(20,30,60,.3)'; ctx.fillRect(-500, -300, 1000, 600); }
    // 奶滴（第一週：滴在巢上）
    if (ph === 'drop') for (let k = 0; k < s.babies.length; k++) { const d = dropPos(k); ctx.fillStyle = 'rgba(255,250,235,.95)'; ctx.beginPath(); ctx.ellipse(d.x, d.y, 9, 6, 0, 0, 7); ctx.fill(); }
    // 蟲蟲（彈尾蟲）
    for (const b of s.bugs) {
      const p = bugPos(b);
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1.35, 1.35); ctx.translate(-p.x, -p.y);
      ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + p.hop + 14, 16, 4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#8fd0c8'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 20, 12, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#b9ece4'; ctx.beginPath(); ctx.arc(p.x + 16, p.y - 4, 9, 0, 7); ctx.fill();
      ctx.strokeStyle = '#4f8f88'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(p.x + 20, p.y - 10); ctx.lineTo(p.x + 30, p.y - 24); ctx.moveTo(p.x + 16, p.y - 11); ctx.lineTo(p.x + 20, p.y - 26); ctx.stroke();
      ctx.fillStyle = '#1a1420'; ctx.beginPath(); ctx.arc(p.x + 19, p.y - 5, 2.5, 0, 7); ctx.fill();
      ctx.restore();
      if (cg.stage === 'play' && !cg.demo && !cg.auto) { ctx.strokeStyle = `rgba(255,255,255,${0.4 + 0.3 * Math.sin(time * 6 + b.id)})`; ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(p.x, p.y, 44, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    }
    // 寶寶
    const grow = clamp((s.day - 1) / 37, 0, 1), br = 16 + grow * 12;
    s.babies.forEach((h, k) => {
      const p = babyPos(k, s), mood = h < 25 ? 'sad' : 'happy';
      if (cg.stage === 'fail' && cg.result === 'hungry' && h <= 0) { ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1.3, 0.6); baby(0, 0, br); ctx.restore(); text('😵', sx(p.x), sy(p.y - br - 12), { size: 16, outline: null }); return; }
      // 長大之後身體也像螞蟻一點
      if (grow > 0.4) { ctx.fillStyle = '#4a3c4e'; ctx.beginPath(); ctx.ellipse(p.x - br * 1.1, p.y, br * 0.9, br * 0.6, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = grow > 0.4 ? '#6a5a70' : '#f2e3cf'; ctx.beginPath(); ctx.arc(p.x, p.y, br, 0, 7); ctx.fill();
      ctx.strokeStyle = grow > 0.4 ? '#3a2f3e' : '#b8a48a'; ctx.lineWidth = 2; ctx.stroke();
      ctx.save(); ctx.translate(p.x + br * 0.25, p.y - br * 0.1); face(0, 0, br * 0.22, mood); ctx.restore();
      // 奶條
      const w = 42; ctx.fillStyle = 'rgba(20,30,20,.55)'; ctx.fillRect(p.x - w / 2, p.y + br + 6, w, 8);
      ctx.fillStyle = h > 50 ? '#7ee08f' : h > 25 ? '#ffd34d' : `rgba(255,107,90,${0.7 + 0.3 * Math.sin(time * 10)})`; ctx.fillRect(p.x - w / 2, p.y + br + 6, w * clamp(h / 100, 0, 1), 8);
      if (h < 25 && cg.stage === 'play') text('🍼', sx(p.x), sy(p.y - br - 12), { size: 14, outline: null });
    });
    // 媽媽：撲蟲的時候跳過去
    let mx = MOM.x, my = MOM.y;
    if (s.pounce > 0 && s.pounceBug) { const tt = 1 - s.pounce / M.POUNCE_T, p = bugPos(s.pounceBug), f = tt < 0.5 ? ease(tt * 2) : ease((1 - tt) * 2); mx = mix(MOM.x, p.x, f); my = mix(MOM.y, p.y, f) - Math.sin(f * Math.PI) * 60; }
    const fl = s.pounce > 0 && s.pounceBug && bugPos(s.pounceBug).x < MOM.x;
    antMom(mx, my, 1.5, { raise: s.mimic, milk: s.feeding, walk: time * 6 * (s.pounce > 0 ? 1 : 0), flip: fl, mood: cg.stage === 'fail' ? (cg.result === 'spotted' ? 'wow' : 'sad') : 'happy' });
    if (s.mimic) label(T('🐜 我是螞蟻～', '🐜 I am an ant~'), mx + 60, my - 110, { size: narrow ? 12 : 14, color: '#fff3d6' });
    predator(s);
    drawParts();
    milkHud();
  }
  function milkHud() {
    screen();
    const s = cg.s, lv = lvNow(), ph = M.phase(s, cg.lv);
    // 上面：天數條
    const bx0 = 12, bx1 = cw - 64, by = 10;
    ctx.fillStyle = 'rgba(20,30,20,.45)'; ctx.beginPath(); ctx.roundRect(bx0, by, bx1 - bx0, 8, 4); ctx.fill();
    ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.roundRect(bx0, by, (bx1 - bx0) * clamp((s.day - 1) / lv.days, 0, 1), 8, 4); ctx.fill();
    const marks = [[8, 'drop'], [lv.forage, 'forage'], [lv.wean, 'wean']].filter(([d]) => d);
    for (const [d] of marks) { ctx.fillStyle = '#ff8a3d'; ctx.fillRect(bx0 + (bx1 - bx0) * (d - 1) / lv.days - 1, by - 2, 2.5, 12); }
    for (const d of lv.pred) { ctx.font = `11px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('👀', bx0 + (bx1 - bx0) * (d - 1) / lv.days, by + 18); }
    // 左上：第幾天、奶
    const x0 = 8, y0 = 76, w = narrow ? 118 : 144, h = 84;
    ctx.fillStyle = 'rgba(20,30,24,.62)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.fill();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff6e0'; ctx.font = `800 ${narrow ? 14 : 16}px ${FONT}`;
    ctx.fillText(T(`📅 第 ${Math.min(lv.days, Math.floor(s.day))} 天`, `📅 Day ${Math.min(lv.days, Math.floor(s.day))}`), x0 + 10, y0 + 16);
    ctx.font = `700 ${narrow ? 10.5 : 11.5}px ${FONT}`; ctx.fillStyle = '#ffd9a8'; ctx.fillText(L(PHASE[ph]), x0 + 10, y0 + 36);
    ctx.fillStyle = '#fff6e0'; ctx.font = `700 ${narrow ? 12 : 13}px ${FONT}`; ctx.fillText(`🍼 ${T('奶', 'Milk')} ${Math.round(s.tank)}`, x0 + 10, y0 + 56);
    const mw = w - 20; ctx.fillStyle = '#26322a'; ctx.beginPath(); ctx.roundRect(x0 + 10, y0 + 66, mw, 10, 5); ctx.fill();
    ctx.fillStyle = s.tank < 15 ? `rgba(255,120,90,${0.7 + 0.3 * Math.sin(time * 9)})` : '#fffaf0'; ctx.beginPath(); ctx.roundRect(x0 + 10, y0 + 66, mw * s.tank / 100, 10, 5); ctx.fill();
    ctx.textBaseline = 'middle';
    world();
    text(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${cg.lv + 1} 關：`, `Level ${cg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, tcx(), 46, { size: narrow ? 13 : 15 });
    if (cg.demo) text(T('👀 隊長示範', '👀 Captain demo'), tcx(), 64, { size: 12, color: '#fff3d6' });
    if (cg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('點蟲蟲 → 有奶 → 按住餵奶', 'Tap bugs → milk → hold Feed'), 0, -95, { size: narrow ? 13 : 16, color: `rgba(255,248,225,${0.6 + 0.4 * k})` }); }
  }

  // ---------- 玩法二：蜘蛛偵探站 ----------
  function newRound() {
    const R = M.MIMIC[dt2.round], n = R.ants + 1, cols = n <= 5 ? n : Math.ceil(n / 2), rows = n <= 5 ? 1 : 2;
    const spy = Math.floor(rnd(n));
    dt2.ants = Array.from({ length: n }, (_, i) => {
      const c = i % cols, r = Math.floor(i / cols);
      return { x: -350 + (c + 0.5) * (700 / cols), y: rows === 1 ? 30 : -60 + r * 175, spy: i === spy, dir: rnd() < 0.5 ? -1 : 1, ph: rnd(6.28), wrong: 0 };
    });
    dt2.found = false; dt2.wrong = null; dt2.hint = false; dt2.tapT = 0;
  }
  function antHome(a) {
    const n = dt2.ants.length, i = dt2.ants.indexOf(a);
    if (!portrait()) return { x: a.x, y: a.y };
    const cols = 3, rows = Math.ceil(n / cols), c = i % cols, r = Math.floor(i / cols), rowH = Math.min(230, (2 * viewH() - 170) / rows);
    return { x: -340 + (c + 0.5) * (680 / cols), y: 20 + (r - (rows - 1) / 2) * rowH };
  }
  const antScale = () => (portrait() ? 1.75 : 1.3);
  function antPos(a) { const R = M.MIMIC[dt2.round], h = antHome(a); return { x: h.x + (R.move ? Math.sin(time * 0.8 + a.ph) * 18 : 0), y: h.y + (R.move ? Math.cos(time * 0.6 + a.ph) * 12 : 0) }; }
  function tapAnt(px, py) {
    if (dt2.stage !== 'ant' || dt2.found) return;
    const x = wx(px), y = wy(py);
    let hit = null, bd = 80; for (const a of dt2.ants) { const p = antPos(a), d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; hit = a; } }
    if (!hit) return;
    ac();
    if (hit.spy) {
      dt2.found = true; ding(); confetti(antPos(hit).x, antPos(hit).y - 30, 40); hearts(antPos(hit).x, antPos(hit).y - 40, 60, 5); buzz(40);
      floatText(T('🕷️ 找到了！', '🕷️ Found it!'), antPos(hit).x, antPos(hit).y - 60, true);
      if (dt2.round === M.MIMIC.length - 1) { detDone.ant = true; save('kidsci-wolfcare-det', detDone); unlock('ant'); }
    } else { hit.wrong = 1; dt2.wrong = 'ant'; tone('sine', 300, 180, 0.25, 0.1); buzz(30); floatText(T('這是真的螞蟻', 'A real ant'), antPos(hit).x, antPos(hit).y - 60); }
    renderPanel();
  }
  function nextAnt() { if (!dt2.found) return; if (dt2.round < M.MIMIC.length - 1) { dt2.round++; newRound(); } else { dt2.stage = 'milk'; dt2.pour = 0; dt2.timesPick = null; } pop(600, 0.08); renderPanel(); }
  function pickTimes(v) { if (dt2.stage !== 'milk' || dt2.pour < 1 || dt2.timesPick === M.TIMES) return; ac(); dt2.timesPick = v; if (v === M.TIMES) { ding(); detDone.milk = true; save('kidsci-wolfcare-det', detDone); confetti(150, -40, 40); } else { tone('sine', 300, 180, 0.25, 0.1); } renderPanel(); }
  function toChen() { dt2.stage = 'chen'; dt2.chenQ = 0; dt2.chenPick = null; dt2.chenWrong = null; dt2.chenDone = []; pop(600, 0.08); renderPanel(); }
  function pickChen(v) {
    if (dt2.stage !== 'chen' || dt2.chenPick !== null) return;
    ac(); const g = M.CHEN[dt2.chenQ];
    if (v === g.ans) { dt2.chenPick = v; dt2.chenWrong = null; dt2.chenDone.push(g.id); ding(); dt2.barT = 0; }
    else { dt2.chenWrong = v; tone('sine', 300, 180, 0.25, 0.1); }
    renderPanel();
  }
  function nextChen() { if (dt2.chenPick === null) return; if (dt2.chenQ < M.CHEN.length - 1) { dt2.chenQ++; dt2.chenPick = null; dt2.chenWrong = null; } else { detDone.chen = true; save('kidsci-wolfcare-det', detDone); dt2.stage = 'quiz'; dt2.q = 0; dt2.pick = null; dt2.qWrong = null; } pop(600, 0.08); renderPanel(); }
  function pickQuiz(i) {
    if (dt2.stage !== 'quiz' || dt2.pick !== null) return;
    ac(); const q = M.QUIZ[dt2.q];
    if (i === q.ok) { dt2.pick = i; dt2.qWrong = null; ding(); } else { dt2.qWrong = i; tone('sine', 300, 180, 0.25, 0.1); }
    renderPanel();
  }
  function nextQuiz() {
    if (dt2.pick === null) return;
    if (dt2.q < M.QUIZ.length - 1) { dt2.q++; dt2.pick = null; dt2.qWrong = null; }
    else { dt2.stage = 'done'; detDone.quiz = true; save('kidsci-wolfcare-det', detDone); confetti(0, -60, 45); fanfare(); }
    pop(600, 0.08); renderPanel();
  }
  function resetDet() { Object.assign(dt2, { stage: 'ant', round: 0, pour: 0, pouring: false, timesPick: null }); newRound(); parts.length = 0; renderPanel(); }
  function stepDet(dt) {
    stepParts(dt, 60);
    if (dt2.stage === 'milk' && dt2.pouring && dt2.pour < 1) { dt2.pour = Math.min(1, dt2.pour + dt / 2.2); if (Math.random() < 0.5) gulp(); if (dt2.pour >= 1) { ding(); renderPanel(); } }
    if (dt2.barT !== undefined) dt2.barT = Math.min(1, dt2.barT + dt * 1.2);
    updatePanel();
  }
  /** 螞蟻（6 隻腳、2 根觸角、三節身體）。 */
  function drawAnt(x, y, k, dir, ph, wrong) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k * dir, k);
    ctx.lineCap = 'round'; ctx.strokeStyle = '#3a2a2a'; ctx.lineWidth = 3.5;
    for (let i = 0; i < 3; i++) { const sw = Math.sin(time * 8 + ph + i * 2) * 5; ctx.beginPath(); ctx.moveTo(-2 + i * 8, 2); ctx.quadraticCurveTo(-8 + i * 12, -14, -18 + i * 16 + sw, 22); ctx.stroke(); }
    ctx.fillStyle = '#5a3c38'; ctx.beginPath(); ctx.ellipse(-30, 2, 20, 14, 0.1, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(4, 0, 14, 8, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(28, -4, 11, 0, 7); ctx.fill();
    ctx.strokeStyle = '#3a2a2a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(32, -12); ctx.lineTo(38, -26); ctx.lineTo(50, -30 + Math.sin(time * 6 + ph) * 3); ctx.moveTo(28, -13); ctx.lineTo(30, -28); ctx.lineTo(42, -36 + Math.cos(time * 6 + ph) * 3); ctx.stroke();
    ctx.fillStyle = '#1a1420'; ctx.beginPath(); ctx.arc(32, -6, 2.5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#1a1420'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(33, -1, 3, 0.3, Math.PI - 0.3); ctx.stroke();
    ctx.restore();
    if (wrong) { ctx.fillStyle = 'rgba(255,120,90,.9)'; ctx.font = `bold 20px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('6', x, y + 44); }
  }
  /** 假螞蟻（大蟻蛛）：細腰、8 隻腳、前面兩個大眼睛；會不會舉起前腳看回合。 */
  function drawMimic(x, y, k, dir, ph, raise) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k * dir, k);
    ctx.lineCap = 'round'; ctx.strokeStyle = '#3a2a2a'; ctx.lineWidth = 3.2;
    for (let i = 0; i < 4; i++) {
      if (i === 3 && raise) { const w = Math.sin(time * 7 + ph) * 4; ctx.beginPath(); ctx.moveTo(20, -4); ctx.quadraticCurveTo(30, -20, 46, -30 + w); ctx.stroke(); ctx.beginPath(); ctx.moveTo(18, -5); ctx.quadraticCurveTo(26, -24, 38, -38 - w); ctx.stroke(); continue; }
      const sw = Math.sin(time * 8 + ph + i * 2) * 4; ctx.beginPath(); ctx.moveTo(4 + i * 5, 2); ctx.quadraticCurveTo(-6 + i * 10, -14, -16 + i * 14 + sw, 22); ctx.stroke();
    }
    ctx.fillStyle = '#5a3c38'; ctx.beginPath(); ctx.ellipse(-26, 2, 20, 12, 0.1, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-6, 2, 5, 4, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(14, -1, 16, 11, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(26, -2); face(0, 0, 4.2, 'happy', 1); ctx.restore();
    ctx.restore();
  }
  function drawDet() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#f4ead2'); g.addColorStop(1, '#e2d3b0'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    if (dt2.stage === 'ant') {
      const vh = portrait() ? Math.min(viewH() - 30, 440) : 230;
      ctx.fillStyle = '#d6c49a'; ctx.beginPath(); ctx.roundRect(-370, -vh + 40, 740, 2 * vh - 40, 30); ctx.fill();
      for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(160,130,90,.35)'; ctx.beginPath(); ctx.arc(((i * 137) % 780) - 390, ((i * 89) % 440) - 210, 3 + (i % 3), 0, 7); ctx.fill(); }
      const R = M.MIMIC[dt2.round];
      for (const a of dt2.ants) {
        const p = antPos(a);
        if (a.spy) drawMimic(p.x, p.y, antScale(), a.dir, a.ph, R.raise);
        else drawAnt(p.x, p.y, antScale(), a.dir, a.ph, a.wrong);
        if (a.spy && dt2.found) { ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p.x, p.y, 78, 0, 7); ctx.stroke(); label(T('8 隻腳！', '8 legs!'), p.x, p.y + 92, { size: narrow ? 12 : 15, color: '#fff3d6' }); }
        if (dt2.hint && !dt2.found && a.spy) { ctx.strokeStyle = `rgba(255,138,61,${0.3 + 0.3 * Math.sin(time * 6)})`; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.arc(p.x, p.y, 110, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      }
      text(T(`🔎 找出假螞蟻（${dt2.round + 1} / ${M.MIMIC.length}）`, `🔎 Spot the fake ant (${dt2.round + 1} / ${M.MIMIC.length})`), tcx(), 22, { size: narrow ? 14 : 16, color: '#fff' });
    } else if (dt2.stage === 'milk') {
      const glass = (x, lab, cubes, col) => {
        ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.moveTo(x - 90, -170); ctx.lineTo(x + 90, -170); ctx.lineTo(x + 72, 170); ctx.lineTo(x - 72, 170); ctx.closePath(); ctx.fill();
        const top = mix(170, -150, dt2.pour); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 72 - 18 * (170 - top) / 340, top); ctx.lineTo(x + 72 + 18 * (170 - top) / 340, top); ctx.lineTo(x + 72, 170); ctx.lineTo(x - 72, 170); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#8a7a60'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 90, -170); ctx.lineTo(x - 72, 170); ctx.lineTo(x + 72, 170); ctx.lineTo(x + 90, -170); ctx.stroke();
        const shown = Math.floor(cubes * dt2.pour + 1e-6);
        for (let c = 0; c < shown; c++) { const cx = x - 36 + (c % 2) * 40, cy = 140 - Math.floor(c / 2) * 40; ctx.fillStyle = '#ff9a4a'; ctx.beginPath(); ctx.roundRect(cx - 16, cy - 16, 32, 32, 6); ctx.fill(); ctx.fillStyle = '#fff3d6'; ctx.font = `bold 15px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('P', cx, cy + 1); }
        label(lab, x, 205, { size: narrow ? 13 : 16, color: '#3a2a1a', outline: 'rgba(255,255,255,.8)' });
      };
      glass(-180, T('🐄 牛奶', '🐄 Cow milk'), 2, 'rgba(255,255,255,.95)');
      glass(180, T('🕷️ 蜘蛛奶', '🕷️ Spider milk'), 8, 'rgba(255,246,225,.97)');
      label(T('🟧 P＝蛋白質', '🟧 P = protein'), 0, -205, { size: narrow ? 12 : 14, color: '#3a2a1a', outline: 'rgba(255,255,255,.8)' });
      if (dt2.pour >= 1 && dt2.timesPick === M.TIMES) label(T('大約 4 倍！', 'About 4×!'), 180, -215, { size: narrow ? 16 : 22, color: '#c2410c', outline: 'rgba(255,255,255,.9)' });
    } else if (dt2.stage === 'chen') {
      const ys = [-150, 0, 150];
      M.CHEN.forEach((gq, i) => {
        const X = CHEN_TEXT[gq.id], done = dt2.chenDone.includes(gq.id), cur = i === dt2.chenQ && !done;
        ctx.fillStyle = cur ? 'rgba(255,200,120,.45)' : 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.roundRect(-370, ys[i] - 60, 740, 120, 20); ctx.fill();
        label(`${X.ico} ${L(X.name)}`, -190, ys[i] - 22, { size: narrow ? 12 : 15, color: '#3a2a1a', outline: 'rgba(255,255,255,.8)' });
        // 寶寶 10 隻：長大的亮、沒長大的淡
        const pct = done ? gq.ans : null, n = 10, lit = pct === null ? 0 : Math.round(n * pct / 100 * (i === dt2.chenQ ? (dt2.barT ?? 1) : 1));
        for (let k = 0; k < n; k++) { const bx = -340 + k * 34, by = ys[i] + 28; ctx.globalAlpha = pct === null ? 0.35 : k < lit ? 1 : 0.25; baby(bx, by, 13); ctx.globalAlpha = 1; }
        ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.roundRect(20, ys[i] - 14, 260, 30, 15); ctx.fill();
        if (pct !== null) { ctx.fillStyle = pct >= 70 ? '#5bc47a' : pct > 0 ? '#ffb347' : '#d96a5a'; ctx.beginPath(); ctx.roundRect(20, ys[i] - 14, Math.max(30, 260 * pct / 100 * (i === dt2.chenQ ? (dt2.barT ?? 1) : 1)), 30, 15); ctx.fill(); label(pct === 50 ? T('約 50%', 'about 50%') : `${pct}%`, 290, ys[i] + 1, { size: narrow ? 13 : 16, color: '#3a2a1a', outline: 'rgba(255,255,255,.8)', align: 'left' }); }
        else label('❔', 150, ys[i] + 1, { size: 18, outline: null });
      });
      text(T('🔬 Chen 等人 2018：長大的寶寶有多少？', '🔬 Chen et al. 2018: how many babies grew up?'), tcx(), 18, { size: narrow ? 12.5 : 15 });
    } else {
      const qid = dt2.stage === 'quiz' ? M.QUIZ[dt2.q].id : 'done';
      if (qid === 'sac' || qid === 'fall') wolfMomBig(qid);
      else { antMom(-60, 20, 2.1, { raise: dt2.stage === 'done', mood: 'happy' }); for (let k = 0; k < 5; k++) baby(-200 + k * 90, 170, 22); }
    }
    drawParts();
  }
  function wolfMomBig(qid) {
    // 用走路畫面的狼蛛媽媽，放大畫在中間
    const k = 160;
    ctx.save(); ctx.translate(-20, 130); ctx.scale(k, k);
    ctx.fillStyle = '#9fd08f'; ctx.fillRect(-3, 0, 6, 1);
    wolfMom(0, 0, 1, { sac: qid === 'sac', babies: qid === 'fall' ? 14 : 0, moving: false, mood: 'happy' });
    if (qid === 'fall') { const t = (time % 3) / 3; baby(0.95 - t * 0.6, -0.07, 0.07, 1); baby(0.7, -0.05 - Math.min(0.5, t * 0.7), 0.07, 2); }
    ctx.restore();
  }

  // ---------- 版面 ----------
  function gameTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'win') return cg.demo ? T('看到了嗎？換你試試看！', 'See how it is done? Your turn!') : L(CLEAR[lv.id]);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${L(FIX[cg.result])}${cg.fresh === 'fall' ? T(' 你拿到一張<b>卡</b>：寶寶會沿著媽媽的腳爬回去！', ' You got a <b>card</b>: babies climb back up mom’s legs!') : ''}`;
    if (cg.demo) return lv.kind === 'walk' ? T('看隊長示範：<b>石頭前放慢、寶寶掉了就停下來等、太陽下停著曬</b>。', 'Watch the Captain: <b>slow down before stones, wait when babies fall, stand still in the sun</b>.') : T('看隊長示範：<b>撲蟲蟲裝滿奶、按住餵奶、大跳蛛來了就舉前腳</b>。', 'Watch the Captain: <b>pounce on bugs for milk, hold Feed, raise legs when the big spider comes</b>.');
    if (lv.kind === 'walk') {
      const run = M.running(s).length;
      if (run) return s.v > M.BABY_V ? T(`<b>${run} 隻寶寶掉下去了！</b>快<b>放開按鈕</b>停下來，等牠們爬回來！`, `<b>${run} babies fell off!</b> <b>Let go</b> and stop so they can climb back!`) : T('停下來了！寶寶正沿著你的<b>腳爬回背上</b>～', 'Stopped! The babies are climbing back up <b>your legs</b>~');
      if (s.home) return T('到家了！', 'Home!');
      if (lv.sac && M.inSun(lv, s.x) && s.warm < 100) return s.v < M.STILL ? T(`<b>曬太陽中……</b>卵囊越來越暖（${Math.round(s.warm)}）。曬到紅線再走！`, `<b>Sunbathing…</b> the sac is warming up (${Math.round(s.warm)}). Wait until it passes the red line!`) : T('<b>☀️ 太陽光！放開按鈕</b>，停下來曬卵囊。', '<b>☀️ Sunshine! Let go</b> and stop to warm the sac.');
      const next = lv.bumps.find(([bx]) => bx > s.x);
      if (next && next[0] - s.x < 2.2 && s.v > M.SAFE[next[1]] - 0.2) return next[1] === 2 ? T('<b>前面有大樹枝！</b>放開按鈕慢下來（看右下角的 🐢）。', '<b>Big twig ahead!</b> Let go and slow down (see the 🐢 at the bottom right).') : T('<b>前面有石頭！</b>放慢一點。', '<b>Stone ahead!</b> Slow down a little.');
      if (lv.id === 'rain' && lv.time - s.t < 10) return T('<b>快下雨了！</b>平地上走快一點！', '<b>Rain is coming!</b> Hurry on the flat ground!');
      if (lv.sac && s.warm < lv.warmNeed && !lv.sun.some(([a]) => a > s.x)) return T('卵囊還不夠暖……下一次記得在太陽下多曬一下。', 'The sac is not warm enough… next time stay longer in the sun.');
      if (!s.v) return T('<b>按住「👣 往前走」</b>，放開就停。', '<b>Hold “👣 Walk”</b>, let go to stop.');
      return lv.sac ? T('平地可以走快一點，看上面的<b>進度條</b>和<b>太陽光</b>。', 'Go faster on flat ground. Watch the <b>progress bar</b> and the <b>sunshine</b>.') : T('平地可以走快一點！背上的寶寶抓著你的毛。', 'Go faster on flat ground! The babies are holding on to your hairs.');
    }
    const ph = M.phase(s, cg.lv);
    if (s.pred && s.pred.ph !== 'leave') return s.mimic ? T('<b>很好！</b>前腳舉高，看起來像<b>螞蟻的觸角</b>。不要放開！', '<b>Great!</b> Your raised front legs look like <b>ant antennae</b>. Keep holding!') : T('<b>大跳蛛在看！快按住「🐜 舉前腳」！</b>', '<b>The big jumping spider is watching! Hold “🐜 Raise legs” now!</b>');
    if (ph === 'wean') return T('<b>斷奶了！</b>寶寶自己抓蟲吃，快要長大了。撐到第 40 天！', '<b>Weaned!</b> The babies catch their own food now and are nearly grown. Hold on until day 40!');
    if (s.tank < 12 && s.bugs.length) return T('<b>奶快沒了！</b>點一隻蟲蟲撲過去吃。', '<b>Almost out of milk!</b> Tap a bug to pounce on it.');
    if (s.tank < 12) return T('奶快沒了……等蟲蟲跳過來就<b>點牠</b>！', 'Almost out of milk… <b>tap</b> a bug as soon as one hops in!');
    if (Math.min(...s.babies) < 30 && !s.feeding) return T('<b>寶寶餓了！按住「🍼 餵奶」</b>。', '<b>The babies are hungry! Hold “🍼 Feed”</b>.');
    if (s.feeding) return ph === 'drop' ? T('第一週：媽媽把奶<b>滴在巢上</b>，寶寶爬過去喝。', 'First week: mom <b>drips milk on the nest</b> and the babies crawl over to drink.') : T('寶寶從媽媽肚子下面的小縫<b>直接吸奶</b>。蛋白質是牛奶的 4 倍！', 'The babies <b>suck milk directly</b> from a little slit under mom’s belly. Four times the protein of cow’s milk!');
    if (ph === 'forage') return T('第 20 天以後，寶寶白天<b>自己出去抓蟲</b>，晚上回巢，還是會<b>喝奶</b>。', 'After day 20 the babies <b>hunt for themselves</b> by day and come home at night, but they <b>still drink milk</b>.');
    return T('點<b>蟲蟲</b>撲過去吃，媽媽才有奶；寶寶的奶條變短就<b>按住餵奶</b>。', 'Tap <b>bugs</b> to eat so mom has milk. When a baby’s bar gets short, <b>hold Feed</b>.');
  }
  function detTalk() {
    if (dt2.stage === 'ant') {
      const R = M.MIMIC[dt2.round];
      if (dt2.found) return dt2.round === M.MIMIC.length - 1 ? T('<b>三隻都找到了！</b>大蟻蛛像螞蟻，可是有 <b>8 隻腳</b>、前面兩個<b>大眼睛</b>。舉起前腳時，看起來就像觸角！', '<b>All three found!</b> The ant-spider looks like an ant but has <b>8 legs</b> and two <b>big eyes</b> at the front. With its front legs raised, they look like antennae!') : T('<b>找到了！</b>數一數：螞蟻 <b>6 隻腳</b>，蜘蛛 <b>8 隻腳</b>。', '<b>Found it!</b> Count them: ants have <b>6 legs</b>, spiders have <b>8</b>.');
      if (dt2.wrong) return T('這是真的螞蟻：<b>6 隻腳、頭上 2 根觸角</b>。再找找看！', 'That is a real ant: <b>6 legs and 2 antennae</b>. Keep looking!');
      if (R.raise) return T('最難的一關！假螞蟻<b>舉起前腳</b>裝成觸角，腳只剩 6 隻在地上。看<b>眼睛</b>：跳蛛前面有兩個<b>大眼睛</b>。', 'The hardest one! The fake ant <b>raises its front legs</b> like antennae, so only 6 legs touch the ground. Check the <b>eyes</b>: a jumping spider has two <b>big eyes</b> at the front.');
      return T('這裡有一隻<b>大蟻蛛</b>混在螞蟻裡！<b>數腳</b>，點出那一隻。', 'A <b>big ant-spider</b> is hiding among the ants! <b>Count the legs</b> and tap it.');
    }
    if (dt2.stage === 'milk') {
      if (dt2.pour < 1) return T('<b>按住「🥛 倒奶」</b>，把兩杯倒滿，看裡面有多少<b>蛋白質</b>（🟧）。', '<b>Hold “🥛 Pour”</b> to fill both glasses and see how much <b>protein</b> (🟧) is inside.');
      if (dt2.timesPick === M.TIMES) return T('<b>答對了！</b>蜘蛛奶每毫升大約 124 毫克蛋白質，牛奶大約 33 毫克，<b>大約 4 倍</b>。蛋白質幫寶寶長身體。', '<b>Right!</b> Spider milk has about 124 mg of protein per millilitre, cow’s milk about 33 mg: <b>about four times</b>. Protein helps babies grow.');
      if (dt2.timesPick !== null) return T('再數一次橘色方塊：左邊 2 個，右邊幾個？', 'Count the orange cubes again: 2 on the left, how many on the right?');
      return T('數數看：蜘蛛奶的蛋白質，大約是牛奶的<b>幾倍</b>？', 'Count them: spider milk has about <b>how many times</b> the protein of cow’s milk?');
    }
    if (dt2.stage === 'chen') {
      const gq = M.CHEN[dt2.chenQ], X = CHEN_TEXT[gq.id];
      if (dt2.chenPick !== null) return L(X.why);
      if (dt2.chenWrong !== null) return T('再想想：這一組的寶寶<b>有沒有奶</b>？<b>有沒有媽媽</b>？', 'Think again: did this group have <b>milk</b>? Did they have <b>mom</b>?');
      return T(`科學家把大蟻蛛寶寶分成三組。<b>${X.ico} ${L(X.name)}</b>：最後有多少寶寶長大？`, `The scientists split ant-spider babies into three groups. <b>${X.ico} ${L(X.name)}</b>: how many grew up?`);
    }
    if (dt2.stage === 'quiz') {
      const q = M.QUIZ[dt2.q], X = QUIZ_TEXT[q.id];
      if (dt2.pick !== null) return L(X.why);
      if (dt2.qWrong !== null) return T('不是這個喔，再選一次！', 'Not that one. Try again!');
      return `<b>${L(X.q)}</b>`;
    }
    return T('<b>你是蜘蛛媽媽小偵探！</b>狼蛛媽媽背寶寶、大蟻蛛媽媽餵奶，都是蜘蛛的<b>超級育兒術</b>。', '<b>You are a spider mom detective!</b> Wolf spiders carrying babies and ant-spiders making milk are both spider <b>super parenting</b>.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('蜘蛛媽媽卡', 'Spider mom cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function starRules() {
    const lv = lvNow(), s = cg.s;
    if (lv.kind === 'milk') return T(`★ 養到第 ${lv.days} 天　★ 寶寶的奶條都沒低於 25（最低 ${Math.max(0, Math.round(s.minHunger))}）　★ 平均 55 以上（${Math.round(s.sumH / Math.max(1, s.n))}）`, `★ Reach day ${lv.days}　★ No baby below 25 (lowest ${Math.max(0, Math.round(s.minHunger))})　★ Average 55+ (${Math.round(s.sumH / Math.max(1, s.n))})`);
    return T(`★ 回到家　★ ${lv.sac ? '卵囊沒晃過' : `一隻都沒走散（帶回 ${s.onBack} 隻）`}　★ ${M.PAR[cg.lv]} 秒內（${s.t.toFixed(1)} 秒）`, `★ Get home　★ ${lv.sac ? 'The sac never wobbled' : `No baby lost (${s.onBack} home)`}　★ Within ${M.PAR[cg.lv]} s (${s.t.toFixed(1)} s)`);
  }
  function setFree() {
    const playing = tab === 'game' ? cg.stage === 'play' || cg.stage === 'ready' : true;
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'game') {
      const lv = lvNow(), top = unlockedLevel(), st = cg.stage, walk = lv.kind === 'walk';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">${walk ? '🕷️' : '🍼'} ${walk ? T('出發！', 'Let’s go!') : T('開始照顧寶寶！', 'Start caring!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' && walk ? `<div class="pad one"><button class="cta hold walk" id="walk" type="button" ${cg.demo ? 'disabled' : ''}>👣 ${T('按住往前走', 'Hold to walk')}</button></div>
          <p class="keys">${T('鍵盤：按住空白鍵或 → 往前走，放開就停', 'Keyboard: hold Space or → to walk, let go to stop')}</p>` : ''}
        ${st === 'play' && !walk ? `<div class="pad">
            <button class="pm" id="pounce" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">🦗</span><span>${T('撲蟲', 'Pounce')}</span></button>
            <button class="cta hold feed" id="feed" type="button" ${cg.demo ? 'disabled' : ''}>🍼 ${T('按住餵奶', 'Hold to feed')}</button>
            <button class="pm hold" id="mimic" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">🐜</span><span>${T('舉前腳', 'Raise legs')}</span></button>
          </div>
          <p class="keys">${T('鍵盤：← 撲蟲、按住空白鍵餵奶、按住 → 舉前腳；也可以直接點畫面上的蟲', 'Keyboard: ← pounce, hold Space to feed, hold → to raise legs; or tap a bug on screen')}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : walk ? T('回到家了！', 'Home!') : T('寶寶長大了！', 'All grown up!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${starRules()}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}
            ${lv.id === 'chen' && !cg.demo ? `<p class="real">🔬 ${T(`你的寶寶 ${cg.s.babies.length} 隻都長大了！研究裡有奶又有媽媽照顧的寶寶，大約 76% 長大；真的野外還有生病、寄生蟲和天敵。`, `All ${cg.s.babies.length} of your babies grew up! In the study, about 76% of babies with milk and care grew up; in the wild there are also illness, parasites and predators.`)}</p>` : ''}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：蜘蛛偵探站 →', 'Next: spider detective station →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('det'));
      $('#pounce')?.addEventListener('click', () => pounceAt());
      bindHold($('#walk'), (on) => { cg.held.btn = on; });
      bindHold($('#feed'), (on) => { cg.held.feed = on; });
      bindHold($('#mimic'), (on) => { cg.held.mimic = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
    } else {
      const st = dt2.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ant' ? (dt2.found ? `<button class="cta next" id="nextant" type="button">${dt2.round < M.MIMIC.length - 1 ? T('下一回合 →', 'Next round →') : T('下一步：蜘蛛奶 →', 'Next: spider milk →')}</button>` : `<p class="tip">👆 ${T('直接點畫面上的假螞蟻', 'Tap the fake ant on the picture')}</p><button class="ghost wide" id="hint" type="button">💡 ${T('給我提示', 'Give me a hint')}</button>`) : ''}
        ${st === 'milk' ? `${dt2.pour < 1 ? `<button class="cta hold" id="pour" type="button">🥛 ${T('按住倒奶', 'Hold to pour')}</button>` : `<fieldset class="quiz"><legend><i>?</i>${T('蜘蛛奶的蛋白質大約是牛奶的幾倍？', 'Spider milk has about how many times the protein of cow’s milk?')}</legend><div class="three">${[2, 4, 10].map((v) => `<button type="button" data-times="${v}" class="${dt2.timesPick === v ? (v === M.TIMES ? 'right' : 'wrong') : ''}" ${dt2.timesPick === M.TIMES ? 'disabled' : ''}>${v} ${T('倍', '×')}</button>`).join('')}</div></fieldset>`}
          ${dt2.timesPick === M.TIMES ? `<button class="cta next" id="tochen" type="button">${T('下一步：猜猜研究結果 →', 'Next: guess the study results →')}</button>` : ''}` : ''}
        ${st === 'chen' ? `<fieldset class="quiz"><legend><i>${dt2.chenQ + 1}</i>${CHEN_TEXT[M.CHEN[dt2.chenQ].id].ico} ${L(CHEN_TEXT[M.CHEN[dt2.chenQ].id].name)}</legend><div class="three">${M.CHEN_OPTS.map((v) => `<button type="button" data-chen="${v}" class="${dt2.chenPick === v ? 'right' : dt2.chenWrong === v ? 'wrong' : ''}" ${dt2.chenPick !== null ? 'disabled' : ''}>${v === 0 ? T('0%（都沒長大）', '0% (none)') : v === 50 ? T('約一半', 'About half') : '76%'}</button>`).join('')}</div></fieldset>
          ${dt2.chenPick !== null ? `<button class="cta next" id="nextchen" type="button">${dt2.chenQ < M.CHEN.length - 1 ? T('下一組 →', 'Next group →') : T('下一步：答答看 →', 'Next: quiz →')}</button>` : ''}` : ''}
        ${st === 'quiz' ? (() => { const q = M.QUIZ[dt2.q], X = QUIZ_TEXT[q.id]; return `<fieldset class="quiz"><legend><i>${dt2.q + 1}</i>${L(X.q)}</legend>${X.a.map((a, i) => `<button type="button" data-quiz="${i}" class="${dt2.pick === i ? 'right' : dt2.qWrong === i ? 'wrong' : ''}" ${dt2.pick !== null ? 'disabled' : ''}>${L(a)}</button>`).join('')}</fieldset>${dt2.pick !== null ? `<button class="cta next" id="nextq" type="button">${dt2.q < M.QUIZ.length - 1 ? T('下一題 →', 'Next question →') : T('完成！ →', 'Finish! →')}</button>` : ''}`; })() : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🕵️</span><b>${T('蜘蛛媽媽小偵探', 'Spider mom detective')}</b><span>${T('四個任務都完成了！', 'All four missions done!')}</span></div>
          <p class="fact">🎧 ${T(`大蟻蛛的故事在 <a href="${S42}">SP.42〈偽裝大師的超級母乳〉</a>，狼蛛媽媽在 <a href="${C.podcast.url}">SP.46〈密集恐懼症的終極保母〉</a>。`, `Hear the ant-spider story in <a href="${S42}">SP.42 “Super milk from a master of disguise”</a> and the wolf spider mom in <a href="${C.podcast.url}">SP.46 “The ultimate nanny”</a>.`)}</p>
          <button class="ghost" id="detagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${detDone.ant ? 'done' : ''}">${T('找出 3 隻假螞蟻', 'Spot 3 fake ants')}<em>${detDone.ant ? 3 : st === 'ant' ? dt2.round + (dt2.found ? 1 : 0) : 3} / 3</em></li>
          <li class="${detDone.milk ? 'done' : ''}">${T('比一比蜘蛛奶和牛奶的蛋白質', 'Compare protein in spider and cow milk')}</li>
          <li class="${detDone.chen ? 'done' : ''}">${T('猜猜 Chen 2018 三組的結果', 'Guess the three Chen 2018 results')}</li>
          <li class="${detDone.quiz ? 'done' : ''}">${T('答對 3 題蜘蛛媽媽問題', 'Answer 3 spider mom questions')}</li>
        </ul>
        ${dexHtml()}`;
      $('#nextant')?.addEventListener('click', nextAnt);
      $('#hint')?.addEventListener('click', () => { dt2.hint = true; pop(700, 0.06); renderPanel(); });
      bindHold($('#pour'), (on) => { dt2.pouring = on; });
      $('#tochen')?.addEventListener('click', toChen);
      $('#nextchen')?.addEventListener('click', nextChen);
      $('#nextq')?.addEventListener('click', nextQuiz);
      $('#detagain')?.addEventListener('click', resetDet);
      panel.querySelectorAll('[data-times]').forEach((b) => { b.onclick = () => pickTimes(+b.dataset.times); });
      panel.querySelectorAll('[data-chen]').forEach((b) => { b.onclick = () => pickChen(+b.dataset.chen); });
      panel.querySelectorAll('[data-quiz]').forEach((b) => { b.onclick = () => pickQuiz(+b.dataset.quiz); });
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    talkKey = '';
    updatePanel();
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
  let talkKey = '';
  function updatePanel() {
    const t = $('#talk'); if (!t) return;
    const talk = tab === 'game' ? gameTalk() : detTalk();
    const s = cg.s, key = `${talk}|${lang}|${tab}`;
    if (tab === 'game' && cg.stage === 'play') {
      if (s.kind === 'milk') {
        $('#feed')?.classList.toggle('on', !!s.feeding);
        $('#mimic')?.classList.toggle('alert', !!(s.pred && s.pred.ph !== 'leave' && !s.mimic));
        $('#pounce')?.classList.toggle('alert', s.tank < 20 && s.bugs.length > 0);
        $('#pounce')?.classList.toggle('idle', !s.bugs.length);
      } else $('#walk')?.classList.toggle('on', s.v > 0.05);
    }
    if (key === talkKey) return; talkKey = key;
    t.innerHTML = talk;
    canvas?.setAttribute('aria-label', tab === 'game' ? (s.kind === 'walk' ? T(`狼蛛媽媽在草地上走路，背上有 ${s.onBack} 隻寶寶。`, `A wolf spider mom walks across the grass with ${s.onBack} babies on her back.`) : T(`大蟻蛛的巢，第 ${Math.floor(s.day)} 天，奶 ${Math.round(s.tank)}。`, `An ant-spider nest, day ${Math.floor(s.day)}, milk ${Math.round(s.tank)}.`)) : T('蜘蛛偵探站', 'Spider detective station'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetGame();
    tab = next; setRain(false); $('#float').replaceChildren(); parts.length = 0; dt2.pouring = false;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'game' ? 'none' : 'manipulation';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · SP.42 · ${T('動物母親專輯', 'Animal moms series')}</p>
          <h1>${T('蜘蛛<em>媽媽</em>', 'Spider <em>Moms</em>')}</h1>
          <p class="sub">${T('狼蛛媽媽把幾十隻寶寶背在身上到處走，大蟻蛛媽媽會做「蜘蛛奶」。換你當蜘蛛媽媽，把寶寶平安帶大！', 'Wolf spider moms carry dozens of babies on their backs, and big ant-spider moms make “spider milk”. Now you are the spider mom: raise your babies safely!')}</p>
          <p class="safety" role="note">🕷️ ${T('怕蜘蛛也沒關係！遊戲裡的蜘蛛都是<b>圓圓可愛</b>的樣子。看到野外的蜘蛛<b>不要用手抓</b>，在旁邊看就好。', 'Scared of spiders? That is OK! All the spiders here are <b>round and friendly</b>. If you see a real spider, <b>do not pick it up</b>: just watch from nearby.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="game" aria-selected="${tab === 'game'}"><span class="n">1</span><span class="t">🕷️ ${T('當蜘蛛媽媽', 'Be a spider mom')}<small>${T('背寶寶、曬卵囊、餵蜘蛛奶', 'Piggyback, egg sac, spider milk')}</small></span></button>
          <button type="button" role="tab" data-tab="det" aria-selected="${tab === 'det'}"><span class="n">2</span><span class="t">🔎 ${T('蜘蛛偵探站', 'Spider detective station')}<small>${T('找假螞蟻、比蛋白質、猜研究', 'Fake ants, protein, the study')}</small></span></button>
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
          <h2>${T('蜘蛛媽媽的三個祕密', 'Three secrets of spider moms')}</h2>
          <div class="steps">
            <article><div class="ico">🥚</div><h3>${T('卵囊隨身帶', 'An egg sac to go')}</h3><p>${T('狼蛛媽媽用屁股後面吐絲的<b>絲疣</b>黏住卵囊，走到哪帶到哪。常常看到她帶著卵囊<b>曬太陽</b>，科學家猜這樣卵會長得快一點。', 'A wolf spider mom sticks her egg sac to her silk-making <b>spinnerets</b> and takes it everywhere. She is often seen <b>sunning</b> it, and scientists think this helps the eggs develop faster.')}</p></article>
            <article><div class="ico">🕷️</div><h3>${T('行動育兒車', 'A walking nursery')}</h3><p>${T('寶寶孵出來就爬到媽媽背上，抓著背上特別的毛，大約待 <b>10 天</b>。掉下去也不怕，會<b>沿著媽媽的腳爬回去</b>。', 'When the babies hatch they climb onto mom’s back, hold on to special hairs and ride for about <b>10 days</b>. If one falls, it <b>climbs back up mom’s legs</b>.')}</p></article>
            <article><div class="ico">🍼</div><h3>${T('會做奶的蜘蛛', 'A spider that makes milk')}</h3><p>${T(`大蟻蛛媽媽從肚子下面的小縫流出<b>蜘蛛奶</b>，蛋白質大約是牛奶的 <b>4 倍</b>。寶寶第 20 天開始自己抓蟲，但還會回來喝奶，第 38 天左右才斷奶。<a href="${S42}">SP.42 有更多故事</a>。`, `The big ant-spider mom makes <b>spider milk</b> from a small slit under her belly, with about <b>four times</b> the protein of cow’s milk. From day 20 the babies hunt too, but they keep coming back for milk until they are weaned at about day 38. <a href="${S42}">SP.42 has more of the story</a>.`)}</p></article>
          </div>
          <p class="more">${T('2018 年，中國科學院西雙版納熱帶植物園的科學家在《Science》期刊發表大蟻蛛的研究：一出生就喝不到奶的寶寶都沒有長大；第 20 天把媽媽帶走，只有大約一半長大；有奶又有媽媽照顧的寶寶，大約 76% 長大。大蟻蛛長得像螞蟻，很多動物不愛吃會咬人的螞蟻，這叫做<b>擬態</b>。', 'In 2018, scientists at the Xishuangbanna Tropical Botanical Garden in China published a study of the big ant-spider in the journal Science: babies without milk from birth did not survive; when mom was taken away on day 20, only about half grew up; and about 76% of babies with milk and mom’s care grew up. The ant-spider looks like an ant, and many animals avoid ants because they bite. This is called <b>mimicry</b>.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》動物母親專輯的兩集：SP.46 狼蛛媽媽的超級育兒術，還有 SP.42 大蟻蛛的哺乳奇觀。', 'This experiment game goes with two episodes of the Science Good Listen animal moms series: SP.46 on the wolf spider mom’s super parenting and SP.42 on the nursing big ant-spider.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的動物大觀園島聽故事', 'Listen on Animal Park Island')}</a><a class="link-btn alt" href="${S42}">🎧 SP.42 ${T('〈偽裝大師的超級母乳〉', '“Super milk from a master of disguise”')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); talkKey = '';
    canvas.style.touchAction = tab === 'game' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) setRain(false); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (tab === 'game') {
        if (cg.stage === 'ready') { startGame(); return; }
        if (cg.stage !== 'play' || cg.demo) return;
        ac();
        if (isWalk()) { cg.held.cv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
        else {
          const x = wx(px), y = wy(py); let hit = null, bd = 75;
          for (const b of cg.s.bugs) { const p = bugPos(b), d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; hit = b; } }
          if (hit) pounceAt(hit.id);
        }
      } else tapAnt(px, py);
    };
    canvas.onpointerup = canvas.onpointercancel = () => { cg.held.cv = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const isKey = (e, list) => list.includes(e.key);
  const K_GO = [' ', 'ArrowRight', 'ArrowUp', 'd', 'D', 'w', 'W'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || tab !== 'game') return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links')) return;
    if (cg.stage === 'play' && !cg.demo) {
      if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
      if (isWalk()) { if (isKey(e, K_GO)) { cg.keys.go = true; e.preventDefault(); } }
      else if (e.key === ' ') { cg.keys.feed = true; e.preventDefault(); }
      else if (isKey(e, ['ArrowRight', 'd', 'D'])) { cg.keys.mimic = true; e.preventDefault(); }
      else if (isKey(e, ['ArrowLeft', 'a', 'A']) && !e.repeat) { pounceAt(); e.preventDefault(); }
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (isKey(e, K_GO)) cg.keys.go = false;
    if (e.key === ' ') cg.keys.feed = false;
    if (isKey(e, ['ArrowRight', 'd', 'D'])) cg.keys.mimic = false;
  });
  window.addEventListener('blur', () => { cg.keys = { go: false, feed: false, mimic: false }; cg.held = { btn: false, cv: false, feed: false, mimic: false }; dt2.pouring = false; });

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt); flash = Math.max(0, flash - dt);
    if (tab === 'game') { stepGame(dt); if (isWalk()) stepRain(dt); fit(); world(); if (isWalk()) drawWalk(); else drawMilk(); }
    else { stepDet(dt); fit(); world(); drawDet(); }
    if (flash > 0) { screen(); ctx.fillStyle = `rgba(255,250,220,${flash * 0.5})`; ctx.fillRect(0, 0, cw, ch); }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  newRound();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__wolfcare = { cg, dt2, M, startGame, retry, demo, selectLevel, setTab, pounceAt, nextAnt, pickTimes, toChen, pickChen, nextChen, pickQuiz, nextQuiz, resetDet, play(i) { if (tab !== 'game') setTab('game'); if (i !== undefined) cg.lv = i; resetGame(); fit(); cg.auto = true; startGame(); }, pt(kind, id) { const r = canvas.getBoundingClientRect(); let q; if (kind === 'bug') { const b = cg.s.bugs.find((z) => z.id === id); if (!b) return null; q = bugPos(b); } else q = antPos(kind === 'spy' ? dt2.ants.find((z) => z.spy) : dt2.ants.find((z) => !z.spy)); return { x: r.left + sx(q.x), y: r.top + sy(q.y) }; }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
