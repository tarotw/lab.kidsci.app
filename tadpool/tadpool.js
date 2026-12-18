'use strict';
// 箭毒蛙媽媽的愛心便當——當草莓箭毒蛙媽媽，把蝌蚪一隻一隻送到小水池、按時回去產營養卵、吃螞蟻甲蟎補毒素（蛙媽媽外送）；
// 再到雨林研究站看毒從哪裡來、媽媽記地點還是記臉、警告色、誰怕毒（研究站）。
// 規則和數字來自 tadpool-model.js。
(() => {
  const C = window.CONFIG, M = window.TadpoolModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'run';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    first: { ico: '🐸', name: ['第一隻寶寶', 'The first baby'], short: ['第一隻', 'First'] },
    three: { ico: '🎒', name: ['一池只放一隻', 'One baby per pool'], short: ['一池一隻', 'One each'] },
    dry: { ico: '☀️', name: ['乾季來了', 'The dry season'], short: ['乾季', 'Dry'] },
    spider: { ico: '🕷️', name: ['蜘蛛來了', 'Here come the spiders'], short: ['蜘蛛', 'Spiders'] },
    laselva: { ico: '🔬', name: ['哥斯大黎加 La Selva 研究站', 'La Selva research station, Costa Rica'], short: ['La Selva', 'La Selva'] },
  };
  const READY = {
    first: ['你是<b>草莓箭毒蛙媽媽</b>，背上有一隻蝌蚪！<b>點畫面</b>（或按住），媽媽就跳過去。找一個<b>有水、裡面沒有別的蝌蚪</b>的小水池，按「放下」。蝌蚪餓了會<b>冒泡泡</b>，回去<b>產營養卵</b>，吃 3 顆就變成小青蛙！', 'You are a <b>strawberry poison frog mum</b> with a tadpole on your back! <b>Tap the screen</b> (or hold) and she hops there. Find a little pool that <b>has water and no other tadpole</b>, then press “Drop off”. When the tadpole is hungry it <b>blows bubbles</b>: go back and <b>lay a food egg</b>. Three eggs and it becomes a froglet!'],
    three: ['這次背了<b>3 隻</b>！蝌蚪會<b>攻擊同一池的其他蝌蚪</b>，所以要<b>一池一隻</b>，分開放。三隻輪流餵，別讓誰餓太久。路上的<b>小蟲</b>吃了可以補營養。', 'This time you carry <b>3 tadpoles</b>! Tadpoles <b>attack other tadpoles in the same pool</b>, so put <b>one in each pool</b>. Feed them in turn and do not let anyone go hungry too long. Eat <b>bugs</b> on the way to keep your energy up.'],
    dry: ['<b>乾季</b>到了，地上的小水窪一下就乾！看每個水池下面的<b>水量條</b>。樹上的<b>大鳳梨科植物</b>水比較多，可是<b>爬樹很累</b>（每次爬上去 −6 營養）。', 'The <b>dry season</b> is here and little puddles on the ground dry up fast! Check the <b>water bar</b> under each pool. The <b>big bromeliads up in the trees</b> hold more water, but <b>climbing is tiring</b> (−6 energy each time).'],
    spider: ['<b>蜘蛛</b>會來找蝌蚪吃！媽媽吃<b>螞蟻（+1 毒）、甲蟎（+2 毒）</b>，毒素會放進營養卵裡。蝌蚪有 <b>4 格毒</b>，蜘蛛咬一口就會吐出來。小飛蟲很飽，可是<b>沒有毒</b>喔！', '<b>Spiders</b> are coming to eat the tadpoles! When mum eats <b>ants (+1 poison)</b> and <b>mites (+2 poison)</b>, the poison goes into her food eggs. A tadpole with <b>4 poison points</b> gets spat out after one bite. Little flies fill you up, but they have <b>no poison</b>!'],
    laselva: ['真實研究！科學家在<b>哥斯大黎加的 La Selva 研究站</b>研究草莓箭毒蛙媽媽，2010 到 2013 年還測試了<b>蜘蛛和蛇</b>吃不吃有毒的蝌蚪。這裡有黛粉葉和鳳梨科植物、會乾的水窪、很多蜘蛛。三隻都要變成<b>有毒的小青蛙</b>！', 'A real study! Scientists studied strawberry poison frog mums at the <b>La Selva research station in Costa Rica</b>, and from 2010 to 2013 they tested whether <b>spiders and snakes</b> would eat poisonous tadpoles. Here there are dumbcane plants and bromeliads, puddles that dry, and lots of spiders. Raise all three into <b>poisonous froglets</b>!'],
  };
  const FAIL = {
    bite: ['<b>被攻擊了！</b>那個水池<b>已經有一隻蝌蚪</b>，牠衝過來攻擊新來的蝌蚪。', '<b>Attacked!</b> That pool <b>already had a tadpole</b>, and it went for the newcomer.'],
    dry: ['<b>水池乾掉了！</b>蝌蚪沒有水就活不下去。', '<b>The pool dried up!</b> A tadpole cannot live without water.'],
    hungry: ['<b>蝌蚪餓壞了！</b>草莓箭毒蛙的蝌蚪<b>只吃媽媽的營養卵</b>，媽媽太久沒回來。', '<b>The tadpole got too hungry!</b> Strawberry poison frog tadpoles <b>eat only mum’s food eggs</b>, and mum stayed away too long.'],
    spider: ['<b>蝌蚪被蜘蛛吃掉了！</b>牠的毒不夠，蜘蛛不覺得難吃。', '<b>A spider ate the tadpole!</b> It did not have enough poison, so the spider did not mind the taste.'],
    tired: ['<b>媽媽累壞了！</b>營養用完，跳不動了。', '<b>Mum is worn out!</b> Her energy ran out and she cannot hop any more.'],
  };
  const FIX = {
    bite: ['改進：放之前先看清楚，水裡<b>有黑黑的蝌蚪</b>就換一池。<b>一池只放一隻</b>！', 'Fix: look before you drop. If there is <b>a dark tadpole in the water</b>, pick another pool. <b>One per pool</b>!'],
    dry: ['改進：看<b>水量條</b>。小水窪很快就乾；乾季要選<b>大的鳳梨科植物</b>，水才撐得久。', 'Fix: watch the <b>water bar</b>. Tiny puddles dry fast; in the dry season choose <b>big bromeliads</b> that hold water longer.'],
    hungry: ['改進：蝌蚪冒泡泡、畫面邊邊出現 🥚 箭頭，就是在等你。<b>記住每一池在哪裡</b>，輪流回去餵。', 'Fix: bubbles, or a 🥚 arrow at the edge of the screen, mean a tadpole is waiting. <b>Remember where every pool is</b> and take turns feeding them.'],
    spider: ['改進：多吃<b>螞蟻和甲蟎</b>（不是小飛蟲），再去產營養卵，讓蝌蚪有 4 格毒 ☠，蜘蛛就會吐出來。紅色虛線是蜘蛛要去的水池。', 'Fix: eat <b>ants and mites</b> (not flies) before laying eggs, so the tadpole gets 4 poison points ☠ and the spider spits it out. The red dashed line shows which pool a spider is heading for.'],
    tired: ['改進：一邊跳一邊<b>吃蟲補營養</b>；爬樹和產卵都很花力氣，別空跑。', 'Fix: <b>eat bugs as you go</b>. Climbing and laying eggs take a lot of energy, so do not hop around for nothing.'],
  };
  const CLEAR = {
    first: ['<b>變成小青蛙了！</b>真的蝌蚪要吃媽媽的營養卵<b>大約六個星期</b>才長大（遊戲把時間變短了）。紅身體、藍腳的這種，就是哥斯大黎加的<b>「藍色牛仔褲」</b>草莓箭毒蛙！', '<b>A froglet!</b> Real tadpoles eat mum’s food eggs for <b>about six weeks</b> before they grow up (the game is much faster). A red body with blue legs: this is the Costa Rican <b>“blue jeans”</b> strawberry poison frog!'],
    three: ['<b>三隻都長大了！</b>蛙媽媽一次背一隻，送到不同的葉腋小水池，每一池都是<b>單人托兒所</b>。', '<b>All three grew up!</b> The mum carries one tadpole at a time to separate little pools in leaf bases: each pool is a <b>one-baby nursery</b>.'],
    dry: ['<b>撐過乾季了！</b>小水池的水會蒸發；選對水池，蝌蚪才能撐到長大。', '<b>You made it through the dry season!</b> Little pools lose water; picking the right pool lets the tadpole last until it grows up.'],
    spider: ['<b>蜘蛛吐出來了！</b>2014 年的研究：吃媽媽營養卵長大的蝌蚪身上有毒，<b>蜘蛛比較不愛吃</b>。媽媽把毒當成「護身符」送給孩子。', '<b>The spider spat it out!</b> A 2014 study found that tadpoles raised on mum’s eggs carry poison, and <b>spiders are less likely to eat them</b>. Mum gives her babies poison as a lucky charm.'],
    laselva: ['<b>你重現了 La Selva 的發現！</b>剛孵化的蝌蚪沒有毒，吃了媽媽的營養卵才慢慢變毒；用沒毒的別種蛙卵養大的蝌蚪就沒有毒。蛙媽媽可能是第一種被發現<b>把毒送給孩子</b>的動物！', '<b>You recreated the La Selva discovery!</b> Newly hatched tadpoles have no poison; they become poisonous by eating mum’s eggs, and tadpoles raised on another frog’s poison-free eggs stay poison-free. The mum may be the first animal known to <b>give her young poison</b> after they hatch!'],
  };
  const REC = {
    jeans: { ico: '👖', name: ['藍色牛仔褲', 'Blue jeans'], text: ['草莓箭毒蛙的身體不到 2.5 公分。哥斯大黎加的族群紅身體、藍腳，像穿了藍色牛仔褲；巴拿馬 Bocas del Toro 的島上還有綠、黃、橘、藍……好多種顏色。', 'A strawberry poison frog is under 2.5 cm long. The Costa Rican frogs have red bodies and blue legs, as if wearing blue jeans; on the islands of Bocas del Toro in Panama they come in green, yellow, orange, blue and more.'], how: ['過第 1 關', 'Clear level 1'], date: ['哥斯大黎加', 'Costa Rica'] },
    ride: { ico: '🎒', name: ['背上的寶寶', 'Babies on board'], text: ['卵孵化後，蝌蚪爬到媽媽背上。媽媽一次背一隻，送到不同的鳳梨科植物或葉腋小水池，一池一隻。', 'After hatching, a tadpole wriggles onto mum’s back. She carries them one at a time to separate little pools in bromeliads or leaf bases, one per pool.'], how: ['過第 2 關', 'Clear level 2'], date: ['一池一隻', 'One per pool'] },
    dry: { ico: '☀️', name: ['會乾的托兒所', 'Nurseries that dry'], text: ['葉腋裡的水只有一點點，不下雨就越來越少。小水池容易乾，大的鳳梨科植物積的水比較多。', 'A leaf base holds only a little water, and it shrinks when it does not rain. Small pools dry easily; big bromeliads hold more.'], how: ['過第 3 關', 'Clear level 3'], date: ['乾季', 'Dry season'] },
    spider: { ico: '🕷️', name: ['蜘蛛吐出來', 'Spat out'], text: ['2014 年在哥斯大黎加的實驗：蜘蛛比較不吃媽媽餵大的有毒蝌蚪，比較會吃沒有毒的蝌蚪。', 'A 2014 experiment in Costa Rica: spiders were less likely to eat poisonous, mother-fed tadpoles than poison-free ones.'], how: ['過第 4 關', 'Clear level 4'], date: ['2014', '2014'] },
    laselva: { ico: '🔬', name: ['La Selva 研究站', 'La Selva station'], text: ['2014 年發表：營養卵裡有生物鹼毒素；最小的蝌蚪沒有毒，吃了營養卵才慢慢變毒。用沒毒的別種蛙卵養大的蝌蚪就沒有毒。', 'Published in 2014: the food eggs contain alkaloid poisons; the youngest tadpoles have none and become poisonous by eating the eggs. Tadpoles raised on poison-free eggs from another frog had none.'], how: ['過第 5 關', 'Clear level 5'], date: ['2014', '2014'] },
    bully: { ico: '😠', name: ['池子裡的小霸王', 'Pool bullies'], text: ['2016 年的實驗：把蝌蚪放進已經有蝌蚪的小池子，原本的蝌蚪幾乎都會攻擊，很多新來的就活不了。牠們不是因為餓，也不會把對方吃掉。', 'A 2016 experiment: when a tadpole was added to a pool that already had one, nearly every resident attacked, and many newcomers died. The residents were not just hungry, and they did not eat their victims.'], how: ['把蝌蚪放進有蝌蚪的水池（失敗也能拿到）', 'Drop a tadpole into an occupied pool (you get this even for failing)'], date: ['2016', '2016'] },
    mite: { ico: '🐜', name: ['毒從食物來', 'Poison from food'], text: ['箭毒蛙的毒是從吃下的小蟲來的：科學家在某些螞蟻（2004）和甲蟎（2007）身上，找到跟箭毒蛙一樣的生物鹼。只吃果蠅長大的箭毒蛙沒有毒。', 'Poison frogs get their poison from the bugs they eat: scientists found the same alkaloids in certain ants (2004) and mites (2007). Poison frogs raised only on fruit flies have none.'], how: ['研究站：毒從哪裡來', 'Lab: where poison comes from'], date: ['2004・2007', '2004・2007'] },
    place: { ico: '📍', name: ['記地點，不記臉', 'Place, not face'], text: ['2009 年的實驗：把蝌蚪移到旁邊 2 公分的杯子，媽媽就不餵牠了；把蝌蚪換成別的蝌蚪，媽媽照餵。媽媽記的是「地點」！', 'A 2009 experiment: when a tadpole was moved to a cup just 2 cm away, mum stopped feeding it; when it was swapped for an unrelated tadpole, she fed that one. Mum remembers the place!'], how: ['研究站：記地點還是記臉', 'Lab: place or face'], date: ['2009', '2009'] },
    warn: { ico: '🚨', name: ['警告色', 'Warning colours'], text: ['鮮豔的紅色、藍色是在對掠食者說：「我有毒，別吃我！」吃過一次難吃的獵物，很多掠食者就學會躲開這種顏色。', 'Bright red and blue tell predators: “I am poisonous, don’t eat me!” After one nasty mouthful, many predators learn to avoid those colours.'], how: ['研究站：警告色', 'Lab: warning colours'], date: ['警告色', 'Warning'] },
    snake: { ico: '🐍', name: ['蛇不怕毒', 'Snakes don’t mind'], text: ['同一個 2014 年的實驗：蛇照樣吃有毒的蝌蚪。毒不是萬能的，只對某些掠食者有用。', 'The same 2014 experiment: snakes ate the poisonous tadpoles anyway. Poison is not magic; it works only against some predators.'], how: ['研究站：誰怕毒', 'Lab: who minds poison'], date: ['2014', '2014'] },
  };
  const ST_TEXT = {
    kitchen: { ico: '🐜', name: ['毒從哪裡來', 'Poison source'] },
    place: { ico: '📍', name: ['記地點', 'Place or face'] },
    warn: { ico: '🚨', name: ['警告色', 'Warning colours'] },
    who: { ico: '🐍', name: ['誰怕毒', 'Who minds?'] },
  };
  const STATIONS = ['kitchen', 'place', 'warn', 'who'];
  const BUG_NAME = { ant: ['螞蟻', 'ant'], mite: ['甲蟎', 'mite'], fly: ['小飛蟲', 'fly'] };

  // ---------- 狀態 ----------
  let records = load('kidsci-tadpool-records', []); if (!Array.isArray(records)) records = []; records = records.filter((k) => REC[k]);
  let best = load('kidsci-tadpool-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-tadpool-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', demo: false, auto: false, ptr: null, target: null, keys: { l: false, r: false, u: false, d: false }, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, seed: 1, result: null, tongue: null, anims: [], bubble: null, camX: 0, camY: 0, camOk: false, flash: 0 };
  const rs = { st: 'kitchen', kTox: 0, kTad: 0, kEgg: false, kAte: 0, kQ: null, kTongue: null, pMoved: false, pQ: null, pT: -1, wTasted: false, wT: -1, wQ: null, morph: 0, who: { spider: -1, snake: -1 }, whoQ: null };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-tadpool-records', records);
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
  const boing = () => tone('sine', 260, 520, 0.12, 0.05);
  const slurp = (tox) => { tone('triangle', 900, 300, 0.09, 0.07); if (tox) tone('sine', 660, 990, 0.12, 0.06, 0.06); };
  const splash = () => { hiss(1800, 500, 0.35, 0.14); tone('sine', 300, 120, 0.2, 0.08); };
  const croak = () => { tone('square', 180, 140, 0.09, 0.05); tone('square', 190, 150, 0.09, 0.05, 0.12); };
  const nope = () => tone('square', 220, 160, 0.2, 0.05);
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); setTimeout(() => ding(), 520); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }
  function alarm() { tone('sawtooth', 520, 380, 0.18, 0.06); tone('sawtooth', 520, 380, 0.18, 0.06, 0.22); buzz([60, 40, 60]); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 420;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function text(str, x, y, { size = 14, color = '#fff', align = 'center', weight = 800, outline = 'rgba(8,14,24,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = Math.max(3, size / 4); ctx.strokeStyle = outline; ctx.strokeText(str, x, y); }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function floatText(str, px, py, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    if (live.length > 3) live[0].remove();
    const el = document.createElement('span'); el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(px, 90, cw - 90)}px`; el.style.top = `${clamp(py, tab === 'run' ? 110 : 60, Math.max(110, ch - 40))}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 400) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.2; } else if (p.kind === 'drop') { p.vy += 500 * dt; } else { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else { ctx.globalAlpha = (p.kind === 'drop' ? 0.85 : 0.9) * a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ff5a4e', '#4a7dff', '#ffd56a', '#7be38f', '#c68bff', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }
  function splashAt(x, y, n = 16) { for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'drop', rnd(2, 4), rnd(0.4, 0.8), '#9fd8ff'); } }
  function sparkle(x, y, col = '#d59bff', n = 14) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 140); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.5, 1), col); } }

  // ---------- 畫小動物（大小 size 是像素） ----------
  /** 草莓箭毒蛙（從上面看）：ang 是頭朝的方向（0 = 朝上）；lift 0–1 是跳起來的高度。 */
  function frog(x, y, ang, size, lift = 0, carry = 0, look = 'jeans', flat = false) {
    const col = { jeans: ['#e3262d', '#2f5fd8'], green: ['#3fbf5a', '#1f7a35'], orange: ['#ff8a1f', '#d65a10'], blue: ['#2f7dff', '#173f9a'], brown: ['#8a6a44', '#5e4a30'] }[look] || ['#e3262d', '#2f5fd8'];
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x + size * 0.08, y + size * 0.12 + lift * size * 0.25, size * 0.46, size * 0.36, 0, 0, 7); ctx.fill();
    ctx.translate(x, y - lift * size * 0.35); ctx.rotate(ang); const sc = (1 + lift * 0.28) * (flat ? 1.15 : 1); ctx.scale(sc, flat ? sc * 0.7 : sc);
    const w = size * 0.3, h = size * 0.42, legOut = lift > 0.2 ? 1.25 : 1;
    // 後腳（藍色牛仔褲）
    ctx.strokeStyle = col[1]; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.11;
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sd * w * 0.6, h * 0.45); ctx.lineTo(sd * w * 1.35 * legOut, h * 0.25 + (legOut - 1) * h); ctx.lineTo(sd * w * 1.05, h * 0.95 * legOut); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sd * w * 0.6, -h * 0.15); ctx.lineTo(sd * w * 1.15, -h * 0.35); ctx.lineTo(sd * w * 1.2, -h * 0.65); ctx.stroke();
      ctx.fillStyle = col[1]; for (const [fx, fy] of [[sd * w * 1.05, h * 0.95 * legOut], [sd * w * 1.2, -h * 0.65]]) { ctx.beginPath(); ctx.arc(fx, fy, size * 0.06, 0, 7); ctx.fill(); }
    }
    const g = ctx.createRadialGradient(-w * 0.3, -h * 0.3, 1, 0, 0, h * 1.1);
    g.addColorStop(0, look === 'jeans' ? '#ff6a5e' : '#fff8'); g.addColorStop(0.3, col[0]); g.addColorStop(1, col[0]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, h * 0.1, w, h * 0.78, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -h * 0.55, w * 0.82, h * 0.42, 0, 0, 7); ctx.fill();
    // 小黑點
    ctx.fillStyle = 'rgba(20,10,10,.55)'; for (const [sx, sy, r] of [[-0.35, 0.1, 0.07], [0.3, 0.35, 0.06], [0.1, -0.2, 0.05], [-0.15, 0.55, 0.05]]) { ctx.beginPath(); ctx.arc(sx * w * 2, sy * h, r * size, 0, 7); ctx.fill(); }
    // 眼睛
    ctx.fillStyle = '#111'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * w * 0.62, -h * 0.72, size * 0.085, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sd * w * 0.62 - size * 0.02, -h * 0.75, size * 0.025, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; }
    if (flat) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; for (const sd of [-1, 1]) { const ex = sd * w * 0.62, ey = -h * 0.72, k = size * 0.06; ctx.beginPath(); ctx.moveTo(ex - k, ey - k); ctx.lineTo(ex + k, ey + k); ctx.moveTo(ex + k, ey - k); ctx.lineTo(ex - k, ey + k); ctx.stroke(); } }
    // 背上的蝌蚪
    for (let i = 0; i < carry; i++) { const ox = (i - (carry - 1) / 2) * w * 0.55, oy = h * 0.2; ctx.fillStyle = '#2a2622'; ctx.beginPath(); ctx.ellipse(ox, oy, w * 0.2, h * 0.17, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#2a2622'; ctx.lineWidth = size * 0.04; ctx.beginPath(); ctx.moveTo(ox, oy + h * 0.15); ctx.quadraticCurveTo(ox + Math.sin(time * 8 + i) * w * 0.2, oy + h * 0.35, ox, oy + h * 0.5); ctx.stroke(); }
    ctx.restore();
  }
  /** 蝌蚪：col 是身體顏色；mood：beg（餓了扭來扭去）、angry、limp。 */
  function tadpole(x, y, size, col, ph, mood = '') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(ph * 0.7) * 0.5 + (mood === 'limp' ? 1.4 : 0));
    const wig = mood === 'beg' ? 1.8 : mood === 'limp' ? 0 : 0.7, sp = mood === 'beg' ? 16 : 6;
    ctx.strokeStyle = col; ctx.lineWidth = size * 0.16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, size * 0.2); ctx.quadraticCurveTo(Math.sin(ph * sp) * size * 0.35 * wig, size * 0.6, Math.sin(ph * sp + 1.5) * size * 0.25 * wig, size * 0.95); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, size * 0.32, size * 0.38, 0, 0, 7); ctx.fill();
    ctx.fillStyle = mood === 'angry' ? '#ff4b3a' : '#fff'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * size * 0.16, -size * 0.16, size * 0.07, 0, 7); ctx.fill(); }
    if (mood === 'angry') { ctx.strokeStyle = '#ff4b3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-size * 0.26, -size * 0.34); ctx.lineTo(-size * 0.06, -size * 0.24); ctx.moveTo(size * 0.26, -size * 0.34); ctx.lineTo(size * 0.06, -size * 0.24); ctx.stroke(); }
    ctx.restore();
  }
  function bug(kind, x, y, h, size) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(h);
    if (kind === 'ant') {
      ctx.strokeStyle = '#140d08'; ctx.lineWidth = Math.max(1, size * 0.08);
      for (const sd of [-1, 1]) for (let k = -1; k <= 1; k++) { const w = Math.sin(time * 20 + k * 2 + sd) * size * 0.1; ctx.beginPath(); ctx.moveTo(0, k * size * 0.15); ctx.lineTo(sd * size * 0.45, k * size * 0.25 + w); ctx.stroke(); }
      ctx.fillStyle = '#1c120b'; for (const [cy, r] of [[-size * 0.35, 0.16], [0, 0.13], [size * 0.38, 0.22]]) { ctx.beginPath(); ctx.ellipse(0, cy, size * r, size * r * 1.15, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(-size * 0.06, size * 0.32, size * 0.06, 0, 7); ctx.fill();
    } else if (kind === 'mite') {
      ctx.strokeStyle = '#3a1a0c'; ctx.lineWidth = Math.max(1, size * 0.07);
      for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { const a = -0.9 + k * 0.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sd * Math.cos(a) * size * 0.5, Math.sin(a) * size * 0.5 + Math.sin(time * 14 + k) * size * 0.04); ctx.stroke(); }
      const g = ctx.createRadialGradient(-size * 0.1, -size * 0.12, 1, 0, 0, size * 0.32); g.addColorStop(0, '#e2884a'); g.addColorStop(1, '#6a2a10');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, size * 0.3, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(220,235,255,.6)'; const fl = Math.sin(time * 60) * 0.3;
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * size * 0.28, -size * 0.05, size * 0.26, size * 0.14, sd * (0.5 + fl), 0, 7); ctx.fill(); }
      ctx.fillStyle = '#6f7a78'; ctx.beginPath(); ctx.ellipse(0, 0, size * 0.16, size * 0.3, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#c2453a'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * size * 0.09, -size * 0.25, size * 0.07, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }
  function spider(x, y, h, size, walk) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(h);
    ctx.strokeStyle = '#3b2616'; ctx.lineWidth = Math.max(1.5, size * 0.06); ctx.lineCap = 'round';
    for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) {
      const a = -0.9 + k * 0.55, sw = Math.sin(walk + k * 1.6 + (sd > 0 ? 0 : Math.PI)) * 0.18;
      const kx = sd * Math.cos(a + sw) * size * 0.45, ky = Math.sin(a + sw) * size * 0.45;
      ctx.beginPath(); ctx.moveTo(0, -size * 0.08); ctx.lineTo(kx, ky - size * 0.12); ctx.lineTo(kx * 1.55, ky * 1.5 + size * 0.05); ctx.stroke();
    }
    ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.ellipse(0, size * 0.22, size * 0.2, size * 0.26, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#4a2e1a'; ctx.beginPath(); ctx.ellipse(0, -size * 0.12, size * 0.15, size * 0.16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c9a77a'; ctx.fillRect(-size * 0.03, size * 0.05, size * 0.06, size * 0.3);
    ctx.fillStyle = '#111'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * size * 0.06, -size * 0.22, size * 0.035, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function snake(x, y, size, open) {
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = '#4d7a2a'; ctx.lineWidth = size * 0.16; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-size * 0.9, size * 0.4); for (let k = 0; k <= 20; k++) { const u = k / 20; ctx.lineTo(-size * 0.9 + u * size * 0.9, size * 0.4 - u * size * 0.2 + Math.sin(u * 9 + time * 3) * size * 0.12); } ctx.stroke();
    ctx.strokeStyle = '#e8d26a'; ctx.lineWidth = size * 0.04; ctx.setLineDash([size * 0.06, size * 0.1]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#4d7a2a'; ctx.beginPath(); ctx.ellipse(size * 0.08, size * 0.2, size * 0.2, size * 0.13 + (open ? size * 0.05 : 0), 0, 0, 7); ctx.fill();
    if (open) { ctx.fillStyle = '#7a1e1e'; ctx.beginPath(); ctx.moveTo(size * 0.1, size * 0.2); ctx.lineTo(size * 0.3, size * 0.12); ctx.lineTo(size * 0.3, size * 0.3); ctx.fill(); }
    ctx.fillStyle = '#f6d34a'; ctx.beginPath(); ctx.arc(size * 0.12, size * 0.13, size * 0.035, 0, 7); ctx.fill();
    ctx.restore();
  }
  function bird(x, y, size, peck, yuck) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#3a5f8a'; ctx.beginPath(); ctx.ellipse(0, 0, size * 0.45, size * 0.32, -0.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#5b86b8'; ctx.beginPath(); ctx.ellipse(-size * 0.1, -size * 0.02, size * 0.28, size * 0.18, -0.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a5f8a'; ctx.beginPath(); ctx.arc(size * 0.38, -size * 0.25, size * 0.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2b33d'; ctx.beginPath(); ctx.moveTo(size * 0.55, -size * 0.27 + peck * size * 0.08); ctx.lineTo(size * 0.82, -size * 0.2 + peck * size * 0.12); ctx.lineTo(size * 0.55, -size * 0.17 + peck * size * 0.08); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(size * 0.44, -size * 0.3, size * 0.06, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(size * 0.46, -size * 0.3, size * 0.03, 0, 7); ctx.fill();
    ctx.strokeStyle = '#d99a2b'; ctx.lineWidth = 3; for (const k of [-0.1, 0.1]) { ctx.beginPath(); ctx.moveTo(k * size, size * 0.28); ctx.lineTo(k * size, size * 0.5); ctx.stroke(); }
    if (yuck) text('🤢', size * 0.5, -size * 0.65, { size: size * 0.3, outline: null });
    ctx.restore();
  }

  // ---------- 玩法一：蛙媽媽外送 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  let U = 50;
  const HUD_H = 78;
  const toS = (x, y) => [(x - cg.camX) * U, (y - cg.camY) * U];
  const toW = (px, py) => [px / U + cg.camX, py / U + cg.camY];
  function camTarget() {
    const Lv = lvNow(), s = cg.s, vw = cw / U, vh = ch / U, top = HUD_H / U;
    let fx = s.x, fy = s.y;
    if (cg.stage === 'fail' && s.why) { const p = s.pools[s.why.pool]; fx = p.x; fy = p.y; }
    const tx = Lv.W <= vw ? (Lv.W - vw) / 2 : clamp(fx - vw / 2, 0, Lv.W - vw);
    const ty = Lv.H + top <= vh ? (Lv.H - vh) / 2 - top / 2 : clamp(fy - (vh + top) / 2, -top, Lv.H - vh + 0.2);
    return [tx, ty];
  }
  function resetRun() {
    cg.seed = (cg.seed * 1103515245 + 12345 + Date.now()) >>> 0;
    Object.assign(cg, { s: M.start(cg.lv, cg.auto ? undefined : cg.seed), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, ptr: null, target: null, demo: false, auto: false, tongue: null, anims: [], bubble: null, camOk: false, flash: 0, result: null });
    cg.keys = { l: false, r: false, u: false, d: false };
    parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetRun(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startRun(mode) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetRun();
    if (mode === 'auto' || mode === 'demo') cg.s = M.start(cg.lv);
    cg.auto = mode === 'auto'; cg.demo = mode === 'demo';
    cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    croak(); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetRun(); startRun(); }
  function demo() { if (cg.stage === 'play') return; resetRun(); startRun('demo'); }
  function finish(res) {
    const s = cg.s; cg.endT = 0; cg.ptr = null; cg.target = null; cg.keys = { l: false, r: false, u: false, d: false };
    cg.result = res;
    if (res === 'win') {
      cg.stage = 'win'; cg.stars = M.stars(s);
      confetti(cw / 2, ch * 0.45); fanfare();
      floatText(T('🐸 全部長大了！', '🐸 All grown up!'), cw / 2, ch * 0.32, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-tadpool-stars', best); }
        unlock(['jeans', 'ride', 'dry', 'spider', 'laselva'][cg.lv]);
      }
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.45;
      floatText({ bite: T('😠 被攻擊了！', '😠 Attacked!'), dry: T('🏜️ 水乾了！', '🏜️ Dried up!'), hungry: T('😵 餓壞了！', '😵 Too hungry!'), spider: T('🕷️ 被吃掉了！', '🕷️ Eaten!'), tired: T('💤 媽媽累壞了！', '💤 Mum is worn out!') }[res], cw / 2, ch * 0.32, true);
      if (!cg.demo && res === 'bite') unlock('bully');
    }
    renderPanel();
  }
  /** 按「動作」：放下蝌蚪或產營養卵；做不到就說為什麼。 */
  function doAct() {
    if (cg.stage !== 'play' || cg.demo || cg.auto) return;
    ac();
    const r = M.act(cg.s), [fx, fy] = toS(cg.s.x, cg.s.y);
    if (r.ok || r.kind === 'bite') return;
    nope();
    floatText({ full: T('😋 還飽飽的，過一陣子再來', '😋 Still full, come back later'), nofood: T('🍽️ 營養不夠，先吃蟲', '🍽️ Not enough energy, eat bugs first'), dryout: T('🏜️ 這裡沒有水了', '🏜️ No water here'), grown: T('🐸 牠已經長大了', '🐸 Already grown up'), look: T('🫧 這裡沒有你的蝌蚪', '🫧 None of your tadpoles here') }[r.kind] || T('👆 先跳到水池上', '👆 Hop onto a pool first'), fx, fy - U);
  }
  function handleEvents() {
    const s = cg.s; if (!s.ev.length) return;
    for (const e of s.ev) {
      const p = e.pool !== undefined ? s.pools[e.pool] : null, [px, py] = p ? toS(p.x, p.y) : toS(s.x, s.y);
      if (e.type === 'eat') { slurp(M.BUG[e.kind].tox); cg.tongue = { x: e.x, y: e.y, t: 0.16 }; const [bx, by] = toS(e.x, e.y); if (M.BUG[e.kind].tox) { sparkle(bx, by, '#d59bff', 8); floatText(`+${M.BUG[e.kind].tox} ☠`, bx, by - 20); } else floatText(T('+營養', '+energy'), bx, by - 20); }
      else if (e.type === 'drop') { splash(); splashAt(px, py); floatText(T('🫧 放好了！', '🫧 Dropped off!'), px, py - U); buzz(30); }
      else if (e.type === 'egg') { ding(); splashAt(px, py, 8); if (s.res) { /* 過關了：讓「全部長大了」自己說 */ } else if (e.give) { sparkle(px, py, '#d59bff', 18); floatText(T(`🥚 營養卵 +${e.give} ☠`, `🥚 Food egg +${e.give} ☠`), px, py - U); } else floatText(T('🥚 營養卵（沒有毒）', '🥚 Food egg (no poison)'), px, py - U); }
      else if (e.type === 'froglet') { const a = rnd(6.28); cg.anims.push({ kind: 'froglet', x: p.x, y: p.y, a, t: 0, tox: e.tox }); if (!s.res) { fanfare(); confetti(px, py); floatText(T('🐸 變成小青蛙了！', '🐸 A froglet!'), px, py - U * 1.2, true); } }
      else if (e.type === 'climb') { boing(); floatText(T('🌳 爬樹 −6', '🌳 Climb −6'), px, py - U * 0.9); }
      else if (e.type === 'spider') { alarm(); floatText(T('🕷️ 蜘蛛來了！', '🕷️ A spider is coming!'), cw / 2, ch * 0.3, true); }
      else if (e.type === 'spit') { tone('square', 300, 600, 0.15, 0.07); floatText(T('🤢 呸！好難吃', '🤢 Yuck! Spat out'), px, py - U, true); sparkle(px, py, '#d59bff', 20); buzz(40); }
      else if (e.type === 'dried' && (!p || p.mine < 0)) { hiss(600, 200, 0.3, 0.04); }
      else if (e.type === 'bite') { splash(); splashAt(px, py, 24); }
    }
    s.ev.length = 0;
  }
  function stepRun(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt);
    if (cg.tongue) { cg.tongue.t -= dt; if (cg.tongue.t <= 0) cg.tongue = null; }
    for (const a of cg.anims) a.t += dt; cg.anims = cg.anims.filter((a) => a.t < 2.6);
    handleEvents();
    if (cg.stage !== 'play') { if (cg.stage !== 'ready') cg.endT += dt; return; }
    const auto = cg.demo || cg.auto, s = cg.s;
    cg.acc += dt;
    while (cg.acc >= DT && cg.stage === 'play') {
      cg.acc -= DT;
      let inp = null;
      if (auto) { const a = M.autopilot(s); if (a && a.act) M.act(s); else if (a) inp = a; }
      else {
        const kx = (cg.keys.r ? 1 : 0) - (cg.keys.l ? 1 : 0), ky = (cg.keys.d ? 1 : 0) - (cg.keys.u ? 1 : 0);
        if (kx || ky) { const n = Math.hypot(kx, ky); inp = { tx: s.x + kx / n * M.HOP, ty: s.y + ky / n * M.HOP }; cg.target = null; }
        else if (cg.ptr) inp = { tx: cg.ptr.wx, ty: cg.ptr.wy };
        else if (cg.target) { if (M.dist(cg.target.tx, cg.target.ty, s.x, s.y) < 0.15) cg.target = null; else inp = cg.target; }
      }
      const was = !!s.hop;
      M.step(s, inp, DT);
      if (!was && s.hop) { if (Math.random() < 0.5) tone('sine', 300, 480, 0.06, 0.025); }
      if (s.res) break;
    }
    handleEvents();
    if (s.res && cg.stage === 'play') finish(s.res);
    updateRun();
  }

  // ---------- 畫「蛙媽媽外送」 ----------
  const hash = (i, j) => ((i * 73856093) ^ (j * 19349663)) >>> 0;
  function drawGround() {
    const Lv = lvNow(), dryLv = Lv.dry > 3;
    ctx.fillStyle = '#132412'; ctx.fillRect(0, 0, cw, ch);
    const [x0, y0] = toS(0, 0);
    const g = ctx.createLinearGradient(0, y0, 0, y0 + Lv.H * U);
    if (dryLv) { g.addColorStop(0, '#5b4a2c'); g.addColorStop(1, '#4a3a22'); } else { g.addColorStop(0, '#3b3a20'); g.addColorStop(1, '#2d3519'); }
    ctx.fillStyle = g; ctx.fillRect(x0, y0, Lv.W * U, Lv.H * U);
    // 落葉（固定在地上）
    const cell = 0.75, [wx0, wy0] = toW(0, 0), [wx1, wy1] = toW(cw, ch);
    for (let i = Math.floor(Math.max(0, wx0) / cell); i <= Math.ceil(Math.min(Lv.W, wx1) / cell); i++) for (let j = Math.floor(Math.max(0, wy0) / cell); j <= Math.ceil(Math.min(Lv.H, wy1) / cell); j++) {
      const hs = hash(i, j), u1 = (hs % 1000) / 1000, u2 = ((hs >>> 10) % 1000) / 1000, u3 = ((hs >>> 20) % 1000) / 1000;
      const [px, py] = toS((i + u1) * cell, (j + u2) * cell);
      ctx.save(); ctx.translate(px, py); ctx.rotate(u3 * 6.28);
      ctx.fillStyle = dryLv ? ['#7a5f36', '#8a6a3a', '#6a5030'][hs % 3] : ['#5a4826', '#6b5530', '#46512a', '#3c4a22'][hs % 4];
      ctx.beginPath(); ctx.ellipse(0, 0, U * (0.18 + u2 * 0.12), U * (0.07 + u1 * 0.05), 0, 0, 7); ctx.fill();
      ctx.restore();
    }
    // 世界外面：濃密的蕨類
    ctx.fillStyle = 'rgba(8,24,10,.85)';
    ctx.fillRect(0, 0, cw, Math.max(0, y0)); ctx.fillRect(0, y0 + Lv.H * U, cw, ch); ctx.fillRect(0, 0, Math.max(0, x0), ch); ctx.fillRect(x0 + Lv.W * U, 0, cw, ch);
    ctx.strokeStyle = '#2f6a2a'; ctx.lineWidth = 3; ctx.strokeRect(x0, y0, Lv.W * U, Lv.H * U);
  }
  function drawPool(p) {
    const s = cg.s, Lv = lvNow(), [x, y] = toS(p.x, p.y), r = M.POOL[p.kind].r * U;
    if (x < -U * 2 || y < -U * 2 || x > cw + U * 2 || y > ch + U * 2) return;
    const td = p.mine >= 0 ? s.tads[p.mine] : null;
    if (p.high) { // 樹幹（從上面看）
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(x + U * 0.25, y + U * 0.3, r * 1.9, 0, 7); ctx.fill();
      ctx.fillStyle = '#5a3b22'; ctx.beginPath(); ctx.arc(x, y, r * 1.75, 0, 7); ctx.fill();
      ctx.strokeStyle = '#3e2816'; ctx.lineWidth = 2; for (const k of [0.55, 0.85, 1.25, 1.6]) { ctx.beginPath(); ctx.arc(x, y, r * k, 0, 7); ctx.stroke(); }
    }
    // 葉子
    const n = p.kind === 'tiny' ? 4 : p.dief ? 6 : 12, len = r * (p.kind === 'tiny' ? 2.1 : p.dief ? 2.2 : 1.9);
    for (let k = 0; k < n; k++) {
      const a = k / n * 6.283 + p.i, lx = Math.cos(a), ly = Math.sin(a);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      if (p.dief) { ctx.fillStyle = k % 2 ? '#3f8a3a' : '#4b9a44'; ctx.beginPath(); ctx.ellipse(len * 0.6, 0, len * 0.55, r * 0.55, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(230,245,200,.45)'; for (const q of [0.4, 0.65, 0.85]) { ctx.beginPath(); ctx.ellipse(len * q, r * 0.12 * (k % 2 ? 1 : -1), r * 0.14, r * 0.08, 0, 0, 7); ctx.fill(); } }
      else { const lg = ctx.createLinearGradient(0, 0, len, 0); lg.addColorStop(0, '#2f6e2c'); lg.addColorStop(0.7, p.kind === 'big' ? '#5aa04a' : '#4f9442'); lg.addColorStop(1, p.kind === 'big' ? '#c4583a' : '#7fb85a'); ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(0, -r * 0.28); ctx.quadraticCurveTo(len * 0.6, -r * 0.3, len, 0); ctx.quadraticCurveTo(len * 0.6, r * 0.3, 0, r * 0.28); ctx.fill(); }
      ctx.restore(); void lx; void ly;
    }
    // 水
    const wr = r * 0.72 * (0.35 + 0.65 * Math.sqrt(Math.max(0, p.water)));
    if (p.water > 0) {
      const g = ctx.createRadialGradient(x - wr * 0.3, y - wr * 0.3, 1, x, y, wr);
      g.addColorStop(0, '#7cc7e8'); g.addColorStop(1, '#2a6f96');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, wr, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, wr * (0.6 + 0.3 * ((time * 0.6 + p.i * 0.3) % 1)), 0, 7); ctx.stroke();
    } else {
      ctx.fillStyle = '#7a5a36'; ctx.beginPath(); ctx.arc(x, y, r * 0.5, 0, 7); ctx.fill();
      ctx.strokeStyle = '#4a321c'; ctx.lineWidth = 1.5; for (let k = 0; k < 5; k++) { const a = k * 1.3 + p.i; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45); ctx.stroke(); }
    }
    const tz = Math.max(10, r * 0.9);
    if (p.res && p.water > 0) tadpole(x, y, tz, '#1b1712', time + p.i * 2, M.dist(s.x, s.y, p.x, p.y) < 2.4 ? 'angry' : '');
    if (td) {
      const mix = clamp(td.tox / M.TOX_OK, 0, 1), col = `rgb(${90 + mix * 60 | 0},${80 - mix * 30 | 0},${70 + mix * 120 | 0})`;
      if (!td.done) {
        const u = M.hunger(s, td), beg = u >= M.BEG, lost = (cg.stage === 'fail' && s.why && s.why.pool === p.i);
        if (!(lost && (cg.result === 'spider' || cg.result === 'bite'))) tadpole(x, y, tz, col, time * (beg ? 1.5 : 1) + p.i, lost ? 'limp' : beg ? 'beg' : '');
        if (beg && !lost) { for (let k = 0; k < 3; k++) { const ph = (time * 1.2 + k / 3) % 1; ctx.strokeStyle = `rgba(220,245,255,${1 - ph})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x + Math.sin(k * 2.1) * wr * 0.5, y - ph * r * 1.2, 2 + ph * 4, 0, 7); ctx.stroke(); } }
        // 餓的程度：一圈（綠→紅）
        const f = clamp(u / Lv.starve, 0, 1);
        ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r * 1.15, 0, 7); ctx.stroke();
        ctx.strokeStyle = f < 0.5 ? '#7be38f' : f < 0.75 ? '#ffd56a' : '#ff6b5a'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(x, y, r * 1.15, -Math.PI / 2, -Math.PI / 2 + (1 - f) * 6.283); ctx.stroke();
        // 吃了幾顆卵、幾格毒
        const eg = Lv.eggs, dx = 11;
        for (let k = 0; k < eg; k++) text(k < td.eggs ? '🥚' : '·', x - (eg - 1) * dx / 2 + k * dx, y - r * 1.15 - 10, { size: k < td.eggs ? 11 : 16, outline: null, color: '#fff' });
        if (td.tox > 0) text(`☠${td.tox}`, x + r * 1.1, y + r * 0.9, { size: 12, color: td.tox >= M.TOX_OK ? '#e2b6ff' : '#cbb5d8' });
      } else {
        text('✓', x, y, { size: 18, color: '#7be38f' });
      }
    }
    // 水量條
    if (p.water < 0.999 || Lv.dry > 1) {
      const bw = Math.max(26, r * 1.8), bx = x - bw / 2, by = y + r * (p.high ? 1.95 : 1.55);
      ctx.fillStyle = 'rgba(8,14,26,.75)'; rrect(bx - 2, by - 2, bw + 4, 9, 4); ctx.fill();
      ctx.fillStyle = p.water < 0.25 ? '#ff7a62' : '#5fb8ff'; rrect(bx, by, Math.max(0, bw * p.water), 5, 2.5); ctx.fill();
    }
    if (p.high) text('🌳⬆', x + r * 1.5, y - r * 1.5, { size: 12, outline: null });
    // 蜘蛛要來
    if (s.spiders.some((sp) => !sp.leave && !sp.gone && sp.target === p.i)) { ctx.strokeStyle = `rgba(255,80,60,${0.5 + 0.5 * Math.sin(time * 8)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r * 1.4, 0, 7); ctx.stroke(); }
  }
  function drawSpiders() {
    const s = cg.s;
    for (const sp of s.spiders) {
      if (sp.gone) continue;
      const [x, y] = toS(sp.x, sp.y);
      if (!sp.leave) { const p = s.pools[sp.target], [px, py] = toS(p.x, p.y); ctx.strokeStyle = 'rgba(255,90,70,.75)'; ctx.lineWidth = 2.5; ctx.setLineDash([7, 7]); ctx.lineDashOffset = -time * 20; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(px, py); ctx.stroke(); ctx.setLineDash([]); }
      spider(x, y, sp.h, U * 0.85, time * 12);
    }
  }
  function drawFrogMom() {
    const s = cg.s, [x, y] = toS(s.x, s.y), lift = s.hop ? Math.sin(Math.PI * Math.min(1, s.hop.k)) : 0;
    if (cg.tongue) { const [bx, by] = toS(cg.tongue.x, cg.tongue.y); ctx.strokeStyle = '#ff7aa8'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y - U * 0.2); ctx.lineTo(bx, by); ctx.stroke(); ctx.fillStyle = '#ff7aa8'; ctx.beginPath(); ctx.arc(bx, by, 5, 0, 7); ctx.fill(); }
    frog(x, y, s.face, U * 0.95, lift, s.carry, 'jeans', cg.stage === 'fail' && cg.result === 'tired');
    if (s.tox > 0 && cg.stage === 'play') { ctx.globalAlpha = 0.35 + 0.15 * Math.sin(time * 4); ctx.strokeStyle = '#c68bff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - lift * U * 0.3, U * (0.55 + s.tox * 0.03), 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
  }
  /** 失敗的時候：圈出出事的水池。 */
  function drawFailMark() {
    if (cg.stage !== 'fail' || !cg.s.why) return;
    const p = cg.s.pools[cg.s.why.pool], [x, y] = toS(p.x, p.y), r = M.POOL[p.kind].r * U;
    ctx.strokeStyle = `rgba(255,80,60,${0.6 + 0.4 * Math.sin(time * 8)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r * 1.7, 0, 7); ctx.stroke();
    if (cg.result === 'bite') { const k = Math.min(1, cg.endT / 0.4); tadpole(x + r * 1.3 * k, y - r * 1.2 * k, Math.max(16, r * 1.4), '#1b1712', time * 3, 'angry'); text('💥', x - r * 0.7, y - r * 1.1, { size: 24, outline: null }); }
    const ico = { bite: '😠', dry: '🏜️', hungry: '😵', spider: '🕷️' }[cg.result];
    if (ico) text(ico, x, y - r * 2.3 - 8, { size: 28, outline: null });
  }
  function drawAnims() {
    for (const a of cg.anims) {
      if (a.kind !== 'froglet') continue;
      const k = a.t / 2.6, hopN = Math.floor(a.t / 0.4), ph = (a.t % 0.4) / 0.4, d = (hopN + ph) * 0.7;
      const wx = a.x + Math.sin(a.a) * d, wy = a.y - Math.cos(a.a) * d, [x, y] = toS(wx, wy);
      ctx.globalAlpha = 1 - Math.max(0, k - 0.75) * 4;
      frog(x, y, a.a, U * 0.45, Math.sin(Math.PI * ph), 0, 'jeans');
      if (a.tox >= M.TOX_OK) text('☠', x + U * 0.3, y - U * 0.4, { size: 13, color: '#e2b6ff' });
      ctx.globalAlpha = 1;
    }
  }
  /** 畫面外的水池：邊邊畫箭頭（🥚 餓了、🕷️ 蜘蛛要去）。 */
  function drawArrows() {
    const s = cg.s, m = 26;
    for (const td of s.tads) {
      if (td.done) continue;
      const p = s.pools[td.pool], [x, y] = toS(p.x, p.y);
      if (x > m && x < cw - m && y > HUD_H + m && y < ch - m) continue;
      const beg = M.hunger(s, td) >= M.BEG, spd = M.spiderEta(s, td.pool) < Infinity;
      const cx = cw / 2, cy = (ch + HUD_H) / 2, dx = x - cx, dy = y - cy, k = Math.min((cw / 2 - m) / Math.abs(dx || 1e-6), ((ch - HUD_H) / 2 - m) / Math.abs(dy || 1e-6));
      const ax = cx + dx * k, ay = cy + dy * k, ang = Math.atan2(dy, dx);
      const pulse = beg || spd ? 1 + 0.12 * Math.sin(time * 8) : 0.85;
      ctx.save(); ctx.translate(ax, ay); ctx.scale(pulse, pulse);
      ctx.fillStyle = spd ? 'rgba(120,20,20,.9)' : beg ? 'rgba(90,60,10,.9)' : 'rgba(8,14,26,.7)'; ctx.beginPath(); ctx.arc(0, 0, 17, 0, 7); ctx.fill();
      ctx.rotate(ang); ctx.fillStyle = spd ? '#ff7a62' : beg ? '#ffd56a' : '#9fb3c8'; ctx.beginPath(); ctx.moveTo(23, 0); ctx.lineTo(14, -7); ctx.lineTo(14, 7); ctx.fill();
      ctx.restore();
      text(spd ? '🕷️' : beg ? '🥚' : '🫧', ax, ay, { size: 15, outline: null });
    }
  }
  const BUBBLE = {
    drop: ['🫧 放下蝌蚪', '🫧 Drop off'], egg: ['🥚 產營養卵', '🥚 Lay a food egg'], full: ['😋 還飽飽的', '😋 Still full'],
    nofood: ['🍽️ 先吃蟲', '🍽️ Eat bugs first'], dryout: ['🏜️ 沒有水', '🏜️ No water'],
  };
  function poolInfo(p) {
    if (p.res) return T('⚠️ 水裡有別的蝌蚪！', '⚠️ Another tadpole lives here!');
    const Lv = lvNow(), left = p.water / M.dryRate(Lv, p.kind);
    if (p.water <= 0) return T('乾掉了', 'Dried up');
    const parts2 = [];
    parts2.push(p.kind === 'tiny' ? T('小水窪', 'Tiny puddle') : p.kind === 'big' ? T('大鳳梨科植物', 'Big bromeliad') : p.dief ? T('黛粉葉的葉腋', 'Dumbcane leaf base') : T('葉腋小水池', 'Leaf-base pool'));
    if (left < 3) parts2.push(T(`約 ${Math.max(0.1, left).toFixed(1)} 天就乾`, `dry in ~${Math.max(0.1, left).toFixed(1)} days`));
    if (p.high) parts2.push(T('在樹上 −6', 'up a tree −6'));
    return parts2.join(' · ');
  }
  function drawBubble() {
    cg.bubble = null;
    if (cg.stage !== 'play') return;
    const s = cg.s, a = M.actionAt(s); if (!a.kind || a.kind === 'look' || a.kind === 'grown') return;
    const p = s.pools[a.pool], [x, y] = toS(s.x, s.y), label = L(BUBBLE[a.kind]), info = a.kind === 'drop' || a.kind === 'dryout' ? poolInfo(p) : a.kind === 'egg' || a.kind === 'full' ? T(`吃了 ${s.tads[p.mine].eggs}／${lvNow().eggs} 顆`, `${s.tads[p.mine].eggs} of ${lvNow().eggs} eggs`) : '';
    const live = a.kind === 'drop' || a.kind === 'egg';
    ctx.font = `800 ${narrow ? 15 : 17}px ${FONT}`; const w1 = ctx.measureText(label).width;
    ctx.font = `700 12px ${FONT}`; const w2 = info ? ctx.measureText(info).width : 0;
    const w = Math.max(w1, w2) + 26, h = info ? 50 : 34;
    let bx = clamp(x - w / 2, 6, cw - w - 6), by = y - U * 0.95 - h;
    if (by < HUD_H + 4) by = y + U * 0.75;
    const pulse = live ? 1 + 0.04 * Math.sin(time * 7) : 1;
    ctx.save(); ctx.translate(bx + w / 2, by + h / 2); ctx.scale(pulse, pulse); ctx.translate(-(bx + w / 2), -(by + h / 2));
    ctx.fillStyle = live ? (a.kind === 'drop' && p.res ? '#ffcf8a' : '#ffd56a') : 'rgba(30,40,56,.9)'; rrect(bx, by, w, h, 14); ctx.fill();
    ctx.strokeStyle = live ? '#fff6d8' : '#5a6a80'; ctx.lineWidth = 2; ctx.stroke();
    text(label, bx + w / 2, by + 17, { size: narrow ? 15 : 17, color: live ? '#3a1e05' : '#dfe8f2', outline: null });
    if (info) text(info, bx + w / 2, by + 37, { size: 12, weight: 700, color: live ? (p.res ? '#a3220f' : '#5a3a10') : '#b9c7d6', outline: null });
    ctx.restore();
    if (live && !cg.demo && !cg.auto) cg.bubble = { x: bx - 6, y: by - 6, w: w + 12, h: h + 12 };
  }
  function drawHud() {
    const s = cg.s, Lv = lvNow(), pad = 10, avail = cw - pad * 2 - 54, fs = narrow ? 12.5 : 14;
    // 第一行：營養（左）、毒素（右）
    const w1 = Math.floor(avail * 0.55), w2 = avail - w1 - 6, x2 = pad + w1 + 6;
    ctx.fillStyle = 'rgba(8,14,26,.78)'; rrect(pad, pad, w1, 28, 14); ctx.fill(); rrect(x2, pad, w2, 28, 14); ctx.fill();
    text('🍽️', pad + 14, pad + 14, { size: 14, outline: null });
    const bw = w1 - 34, f = clamp(s.food / M.FOOD_MAX, 0, 1);
    ctx.fillStyle = '#2a2016'; rrect(pad + 28, pad + 8, bw, 12, 6); ctx.fill();
    ctx.fillStyle = f < 0.2 ? '#ff6b5a' : f < 0.35 ? '#ffb45c' : '#9be37a'; rrect(pad + 28, pad + 8, Math.max(6, bw * f), 12, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.65)'; const ex = pad + 28 + bw * (M.EGG / M.FOOD_MAX); ctx.fillRect(ex, pad + 5, 2, 18);
    text('☠', x2 + 12, pad + 14, { size: 14, color: '#d59bff', outline: null });
    const pw = (w2 - 30) / M.TOX_MAX;
    for (let i = 0; i < M.TOX_MAX; i++) { ctx.fillStyle = i < s.tox ? '#b86bff' : '#2c2438'; rrect(x2 + 24 + i * pw, pad + 8, Math.max(3, pw - 3), 12, 3); ctx.fill(); }
    // 第二行：第幾天（左）、背上幾隻／長大幾隻（右）
    const y2 = pad + 34, dTxt = `📅 ${M.day(s).toFixed(1)} / ${M.PAR[cg.lv]} ${T('天', 'days')}`;
    ctx.font = `800 ${fs}px ${FONT}`; const dw = ctx.measureText(dTxt).width + 20;
    ctx.fillStyle = 'rgba(8,14,26,.78)'; rrect(pad, y2, dw, 26, 13); ctx.fill();
    text(dTxt, pad + 10, y2 + 13, { size: fs, align: 'left', color: M.day(s) > M.PAR[cg.lv] ? '#ffcf8a' : '#fff' });
    const grown = s.tads.filter((t) => t.done).length, rTxt = s.carry > 0 ? `🎒 ${s.carry} · 🐸 ${grown}/${Lv.tads}` : `🐸 ${T('長大', 'Grown')} ${grown}/${Lv.tads}`;
    const rw = ctx.measureText(rTxt).width + 20, rx = Math.max(pad + dw + 6, cw - pad - rw);
    ctx.fillStyle = 'rgba(8,14,26,.78)'; rrect(rx, y2, rw, 26, 13); ctx.fill();
    text(rTxt, rx + 10, y2 + 13, { size: fs, align: 'left' });
  }
  function drawRun() {
    screen();
    { const Lv = lvNow(); U = clamp(Math.min(cw / Math.min(Lv.W * 0.78, 15), (ch - HUD_H * 0.6) / Math.min(Lv.H * 0.85, 9.5)), 28, 72); }
    const [tx, ty] = camTarget();
    if (!cg.camOk) { cg.camX = tx; cg.camY = ty; cg.camOk = true; } else { const k = Math.min(1, 0.06 * 60 / 60 * 4); cg.camX += (tx - cg.camX) * k * 0.5; cg.camY += (ty - cg.camY) * k * 0.5; }
    const j = shake > 0 && !reduce ? 7 * Math.min(1, shake * 3) : 0;
    ctx.save(); if (j) ctx.translate(rnd(-j, j), rnd(-j, j));
    drawGround();
    const s = cg.s;
    for (const p of s.pools) drawPool(p);
    for (const b of s.bugs) { if (!b.alive) continue; const [x, y] = toS(b.x, b.y); if (x < -20 || y < -20 || x > cw + 20 || y > ch + 20) continue; bug(b.kind, x, y, b.h, U * (b.kind === 'mite' ? 0.32 : 0.42)); }
    drawAnims(); drawSpiders(); drawFrogMom(); drawFailMark();
    if (cg.stage === 'play' && cg.target && !cg.demo && !cg.auto) { const [x, y] = toS(cg.target.tx, cg.target.ty); ctx.strokeStyle = 'rgba(255,213,106,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 8 + 3 * Math.sin(time * 8), 0, 7); ctx.stroke(); }
    ctx.restore();
    if (lvNow().dry > 3 && cg.stage !== 'ready') { ctx.fillStyle = 'rgba(255,200,90,.08)'; ctx.fillRect(0, 0, cw, ch); }
    drawArrows(); drawBubble();
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(8,14,26,.55)'; ctx.fillRect(0, 0, cw, ch);
      const lt = LEVEL_TEXT[lvNow().id];
      text(`${lt.ico} ${cg.lv + 1}. ${L(lt.name)}`, cw / 2, ch * 0.4, { size: narrow ? 19 : 26 });
      text(T('👆 點一下開始', '👆 Tap to start'), cw / 2, ch * 0.4 + 40, { size: narrow ? 16 : 19, color: '#ffd56a' });
    } else drawHud();
    if (cg.stage === 'play' && cg.lv === 0 && M.day(s) < 1.2 && s.carry > 0 && !cg.demo && !cg.auto && !cg.target && !cg.ptr) text(T('👆 點水池，媽媽就跳過去', '👆 Tap a pool to hop there'), cw / 2, ch - 40, { size: narrow ? 14 : 16, color: '#ffd56a' });
    drawParts();
  }

  // ---------- 玩法二：雨林研究站 ----------
  const VIEW = { w: 1000, h: 640 };
  let vs = 1, vx = 0, vy = 0;
  function fitView() { vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  function vtext(str, x, y, o = {}) {
    const size = (o.size || 14) * clamp(vs, 0.62, 1.2); screen();
    ctx.font = `${o.weight || 800} ${size}px ${FONT}`; const half = ctx.measureText(str).width / 2 + 6;
    text(str, clamp(vx + x * vs, half, Math.max(half, cw - half)), vy + y * vs, { ...o, size }); view();
  }
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; parts.length = 0; pop(600, 0.08); renderPanel(); }
  const LAB_CARD = { kitchen: 'mite', place: 'place', warn: 'warn', who: 'snake' };
  function labCard(st) { if (!labDone[st]) { labDone[st] = true; save('kidsci-tadpool-lab', labDone); } unlock(LAB_CARD[st]); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  // 毒從哪裡來
  function kEat(kind) {
    ac(); if (rs.kEgg) return;
    rs.kTox = M.kitchenEat(rs.kTox, kind); rs.kAte++; rs.kTongue = { kind, t: 0.25 };
    slurp(M.BUG[kind].tox);
    floatText(M.BUG[kind].tox ? `+${M.BUG[kind].tox} ☠` : T('+0 ☠ 沒有毒', '+0 ☠ no poison'), cw * 0.45, ch * 0.3);
    renderPanel();
  }
  function kEgg() {
    if (rs.kEgg || !rs.kAte) return;
    rs.kEgg = true; rs.kTad = Math.min(rs.kTox, M.TOX_OK); rs.kTox -= rs.kTad; ding();
    if (rs.kTad >= M.TOX_OK) { sparkle(vx + 560 * vs, vy + 520 * vs, '#d59bff', 26); floatText(T('蝌蚪變有毒了！', 'The tadpole is poisonous!'), cw / 2, ch * 0.35, true); } else nope();
    renderPanel();
  }
  function kReset() { Object.assign(rs, { kTox: 0, kTad: 0, kEgg: false, kAte: 0 }); pop(500, 0.08); renderPanel(); }
  function kAnswer(i) { if (rs.kQ === 1) return; rs.kQ = i; if (i === 1) setTimeout(() => labCard('kitchen'), 400); else nope(); renderPanel(); }
  function drawKitchen() {
    view();
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, '#1d3a1c'); g.addColorStop(1, '#2e2a17'); ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    // 媽媽
    frog(280, 300, 0.5, 230, 0, 0, 'jeans');
    if (rs.kTongue && rs.kTongue.t > 0) { const ty = { ant: 140, mite: 320, fly: 500 }[rs.kTongue.kind]; ctx.strokeStyle = '#ff7aa8'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(330, 220); ctx.lineTo(700, ty); ctx.stroke(); }
    // 毒素格
    vtext(T('媽媽的毒素', 'Mum’s poison'), 280, 50, { size: 18, color: '#e2b6ff' });
    for (let i = 0; i < M.TOX_MAX; i++) { ctx.fillStyle = i < rs.kTox ? '#b86bff' : '#2c2438'; rrect(130 + i * 38, 70, 32, 24, 6); ctx.fill(); }
    // 三盤蟲
    for (const [kind, y] of [['ant', 140], ['mite', 320], ['fly', 500]]) {
      ctx.fillStyle = 'rgba(8,14,26,.7)'; rrect(640, y - 70, 320, 140, 20); ctx.fill();
      ctx.strokeStyle = M.BUG[kind].tox ? '#b86bff' : '#5a6a80'; ctx.lineWidth = 3; ctx.stroke();
      for (let k = 0; k < 4; k++) bug(kind, 690 + (k % 2) * 50 + Math.sin(time * 2 + k) * 6, y - 25 + Math.floor(k / 2) * 50, time + k, kind === 'mite' ? 30 : 40);
      vtext(L(BUG_NAME[kind]), 860, y - 20, { size: 22 });
      vtext(M.BUG[kind].tox ? `+${M.BUG[kind].tox} ☠` : T('沒有毒', 'no poison'), 860, y + 20, { size: 18, color: M.BUG[kind].tox ? '#e2b6ff' : '#9fb3c8' });
    }
    // 蝌蚪的小水池
    ctx.fillStyle = '#3f8a3a'; for (let k = 0; k < 10; k++) { ctx.save(); ctx.translate(500, 540); ctx.rotate(k / 10 * 6.28); ctx.beginPath(); ctx.ellipse(70, 0, 70, 16, 0, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = '#2a6f96'; ctx.beginPath(); ctx.arc(500, 540, 52, 0, 7); ctx.fill();
    const mix = clamp(rs.kTad / M.TOX_OK, 0, 1);
    tadpole(500, 535, 46, `rgb(${90 + mix * 60 | 0},${80 - mix * 30 | 0},${70 + mix * 120 | 0})`, time, rs.kEgg ? '' : 'beg');
    if (rs.kEgg) vtext(rs.kTad >= M.TOX_OK ? T(`☠ ${rs.kTad}：有毒了！`, `☠ ${rs.kTad}: poisonous!`) : T(`☠ ${rs.kTad}：毒不夠`, `☠ ${rs.kTad}: not enough`), 500, 615, { size: 18, color: rs.kTad >= M.TOX_OK ? '#e2b6ff' : '#ffcf8a' });
    else vtext(T('🥚 蝌蚪等著吃營養卵', '🥚 The tadpole is waiting for a food egg'), 500, 615, { size: 17, color: '#ffd56a' });
    if (!rs.kAte) vtext(T('👉 點一盤蟲，讓媽媽吃', '👉 Tap a dish of bugs to feed mum'), 800, 610, { size: 17, color: '#ffd56a' });
  }
  // 記地點還是記臉
  function pMove() { if (rs.pMoved) return; ac(); rs.pMoved = true; splash(); renderPanel(); }
  function pAnswer(i) { if (rs.pQ === 0) return; rs.pQ = i; if (i === 0) { rs.pT = 0; croak(); setTimeout(() => labCard('place'), 1800); } else nope(); renderPanel(); }
  function drawPlace(dt) {
    view();
    ctx.fillStyle = '#16231a'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.fillStyle = '#2a3a26'; ctx.fillRect(0, 430, VIEW.w, 210);
    if (rs.pT >= 0) rs.pT += dt;
    const cups = [[330, 'A'], [670, 'B']];
    for (const [x, n] of cups) {
      ctx.fillStyle = 'rgba(220,235,255,.18)'; ctx.beginPath(); ctx.moveTo(x - 110, 270); ctx.lineTo(x + 110, 270); ctx.lineTo(x + 85, 450); ctx.lineTo(x - 85, 450); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(220,235,255,.6)'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = 'rgba(60,140,190,.6)'; ctx.beginPath(); ctx.moveTo(x - 102, 320); ctx.lineTo(x + 102, 320); ctx.lineTo(x + 85, 450); ctx.lineTo(x - 85, 450); ctx.closePath(); ctx.fill();
      vtext(n === 'A' ? T('A 原本的杯子', 'A the original cup') : T('B 隔壁的杯子', 'B the cup next door'), x, 490, { size: 20 });
    }
    ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(440, 540); ctx.lineTo(560, 540); ctx.stroke(); ctx.setLineDash([]);
    vtext(T('只差 2 公分（示意）', 'Only 2 cm apart (illustration)'), 500, 570, { size: 17, color: '#ffd56a' });
    const tx = rs.pMoved ? 670 : 330;
    tadpole(tx, 385, 44, '#3a3330', time, 'beg');
    // 媽媽
    let mx = 500, my = 150, lift = 0;
    if (rs.pT >= 0) { const k = clamp(rs.pT / 1, 0, 1); mx = 500 - 170 * k; my = 150 + 120 * k; lift = Math.sin(Math.PI * k); }
    frog(mx, my, Math.PI, 120, lift, 0, 'jeans');
    if (rs.pT > 1) { const k = clamp((rs.pT - 1) / 0.8, 0, 1); ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.arc(330, 300 + k * 110, 14, 0, 7); ctx.fill(); ctx.strokeStyle = '#d6c27a'; ctx.lineWidth = 2; ctx.stroke(); }
    if (rs.pT > 1.6) vtext(T('媽媽在「原本的地方」產卵！', 'Mum lays her egg at the original spot!'), 500, 60, { size: 24, color: '#ffd56a' });
    else if (!rs.pMoved) vtext(T('媽媽記得蝌蚪在 A 杯', 'Mum knows her tadpole is in cup A'), 500, 60, { size: 22 });
    else vtext(T('蝌蚪搬到 B 杯了……媽媽回來了！', 'The tadpole moved to cup B… here comes mum!'), 500, 60, { size: 22 });
  }
  // 警告色
  const MORPHS = [['jeans', ['藍色牛仔褲（哥斯大黎加）', 'Blue jeans (Costa Rica)']], ['green', ['綠色（巴拿馬）', 'Green (Panama)']], ['orange', ['橘色（巴拿馬）', 'Orange (Panama)']], ['blue', ['藍色（巴拿馬）', 'Blue (Panama)']]];
  function wTaste() { if (rs.wTasted) return; ac(); rs.wTasted = true; rs.wT = 0; renderPanel(); }
  function wAnswer(i) { if (rs.wQ === 1) return; rs.wQ = i; if (i === 1) { ding(); setTimeout(() => labCard('warn'), 500); } else nope(); renderPanel(); }
  function drawWarn(dt) {
    view();
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, '#1c3a24'); g.addColorStop(1, '#2d2a16'); ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    for (let k = 0; k < 30; k++) { ctx.fillStyle = ['#5a4826', '#6b5530', '#46512a'][k % 3]; ctx.beginPath(); ctx.ellipse((k * 137) % 1000, 380 + (k * 71) % 260, 40, 14, k, 0, 7); ctx.fill(); }
    if (rs.wT >= 0) rs.wT += dt;
    const fx = 620, fy = 470, look = MORPHS[rs.morph][0];
    frog(fx, fy, -0.3, 150, 0, 0, look);
    frog(860, 520, 0.4, 110, 0, 0, 'brown');
    vtext(T('不起眼的蛙', 'A plain frog'), 860, 610, { size: 16, color: '#cdbb9a' });
    let bx = 220, by = 220, peck = 0, yuck = false;
    if (rs.wT >= 0) {
      const t = rs.wT;
      if (t < 1) { const k = t; bx = 220 + (fx - 300 - 220) * k; by = 220 + (fy - 60 - 220) * k; }
      else if (t < 1.6) { bx = fx - 300; by = fy - 60; peck = Math.abs(Math.sin((t - 1) * 15)); if (t > 1.25 && t - dt <= 1.25) { tone('square', 300, 200, 0.2, 0.06); floatText(T('🤢 噁！好難吃', '🤢 Yuck!'), cw * 0.45, ch * 0.3, true); } }
      else { const k = clamp((t - 1.6) / 1, 0, 1); bx = fx - 300 - 160 * k; by = fy - 60 - 200 * k; yuck = true; }
      if (t > 1.25) yuck = true;
    }
    bird(bx, by, 170, peck, yuck);
    if (rs.wQ === 1) vtext(T('小鳥學會了：看到這種顏色就躲開！', 'The bird has learned: avoid that colour!'), 500, 60, { size: 22, color: '#ffd56a' });
    else vtext(T('鮮豔的顏色在說：「我有毒，別吃我！」', 'Bright colours say: “I’m poisonous, don’t eat me!”'), 500, 60, { size: 22 });
  }
  // 誰怕毒
  function whoTry(k) { if (rs.who[k] >= 0) return; ac(); rs.who[k] = 0; renderPanel(); }
  function whoAnswer(i) { if (rs.whoQ === 1) return; rs.whoQ = i; if (i === 1) setTimeout(() => labCard('who'), 400); else nope(); renderPanel(); }
  function drawWho(dt) {
    view();
    ctx.fillStyle = '#18261b'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    for (const [k, x] of [['spider', 260], ['snake', 740]]) {
      ctx.fillStyle = 'rgba(8,14,26,.6)'; rrect(x - 210, 110, 420, 440, 24); ctx.fill();
      const t = rs.who[k]; if (t >= 0) rs.who[k] = t + dt;
      // 有毒的蝌蚪（一小盤水）
      ctx.fillStyle = '#2a6f96'; ctx.beginPath(); ctx.ellipse(x, 430, 90, 34, 0, 0, 7); ctx.fill();
      const eaten = k === 'snake' && t > 1.4, spat = k === 'spider' && t > 1.3;
      if (!eaten) tadpole(x + (spat ? 40 : 0), 425, 40, '#8a4fc8', time, '');
      vtext('☠ 4', x + 80, 380, { size: 18, color: '#e2b6ff' });
      if (k === 'spider') {
        const kx = t < 0 ? 0 : t < 1 ? t : t < 1.6 ? 1 : Math.max(0, 1 - (t - 1.6));
        spider(x, 230 + kx * 120, Math.PI, 140, t >= 0 && t < 1 ? time * 12 : 0);
        if (t > 1.1 && t - dt <= 1.1) { tone('square', 300, 600, 0.15, 0.07); floatText(T('🕷️ 呸！', '🕷️ Yuck!'), cw * 0.27, ch * 0.3, true); }
        if (t > 1.1) vtext(T('呸！吐出來', 'Spat out!'), x, 520, { size: 22, color: '#9be37a' });
      } else {
        const kx = t < 0 ? 0 : Math.min(1, t);
        snake(x - 60 + kx * 60, 300 + kx * 80, 220, t > 1 && t < 1.6);
        if (t > 1.4 && t - dt <= 1.4) { tone('sine', 200, 80, 0.4, 0.12); floatText(T('🐍 咕嚕！', '🐍 Gulp!'), cw * 0.73, ch * 0.3, true); }
        if (t > 1.4) vtext(T('照吃不誤', 'Ate it anyway'), x, 520, { size: 22, color: '#ff9a7a' });
      }
      vtext(k === 'spider' ? T('🕷️ 蜘蛛', '🕷️ Spider') : T('🐍 蛇', '🐍 Snake'), x, 145, { size: 22 });
    }
    vtext(T('都給牠吃「媽媽餵大的有毒蝌蚪」', 'Each gets a poisonous, mother-fed tadpole'), 500, 50, { size: 22, color: '#ffd56a' });
  }

  // ---------- 版面 ----------
  function runTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'win') return cg.demo ? T('看到了嗎？<b>先選好水池</b>，路上順便<b>吃螞蟻、甲蟎</b>，蝌蚪一冒泡泡就回去餵。換你！', 'See? <b>Choose good pools first</b>, snack on <b>ants and mites</b> on the way, and go back as soon as a tadpole blows bubbles. Your turn!') : L(CLEAR[lv.id]);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${L(FIX[cg.result])}${cg.fresh === 'bully' ? T(' 你拿到一張<b>收集卡</b>：池子裡的小霸王是真的！', ' You got a <b>collector card</b>: pool bullies are real!') : ''}`;
    if (cg.demo) return T('看隊長示範：<b>放進沒有蝌蚪、水夠的水池</b>，一邊吃蟲補營養和毒素，一邊輪流回去餵。', 'Watch the Captain: <b>use pools with enough water and no tadpole</b>, eat bugs for energy and poison, and feed the tadpoles in turn.');
    const a = M.actionAt(s);
    if (s.food < M.EGG + 4) return T('<b>營養快用完了！</b>吃附近的小蟲（舌頭會自己抓）。', '<b>Energy is low!</b> Eat the bugs nearby (your tongue grabs them automatically).');
    const spiderNear = s.tads.find((td) => !td.done && M.spiderEta(s, td.pool) < Infinity && td.tox < M.TOX_OK);
    if (spiderNear) return T('<b>蜘蛛要去紅圈的水池！</b>快吃螞蟻、甲蟎，再去產營養卵，讓蝌蚪有 4 格毒 ☠。', '<b>A spider is heading for the red-circled pool!</b> Eat ants and mites, then lay an egg there so the tadpole has 4 poison points ☠.');
    if (a.kind === 'drop' && s.pools[a.pool].res) return T('<b>等一下！</b>這個水池<b>已經有蝌蚪</b>了，看到黑黑的那隻嗎？', '<b>Wait!</b> This pool <b>already has a tadpole</b>. See the dark one?');
    if (a.kind === 'drop') return T('這個水池怎麼樣？看看<b>水夠不夠</b>，滿意就按<b>「放下蝌蚪」</b>。', 'How about this pool? Check <b>there is enough water</b>, then press <b>“Drop off”</b>.');
    if (a.kind === 'egg') return T('蝌蚪在等便當！按<b>「產營養卵」</b>。', 'The tadpole is waiting for lunch! Press <b>“Lay a food egg”</b>.');
    if (a.kind === 'full') return T('牠<b>還飽飽的</b>。去吃蟲，等牠冒泡泡再回來。', 'It is <b>still full</b>. Go eat bugs and come back when it blows bubbles.');
    if (s.carry > 0) return T(`背上還有 <b>${s.carry} 隻</b>。找<b>沒有蝌蚪、水夠</b>的水池，一池一隻。`, `<b>${s.carry}</b> still on your back. Find pools with <b>no tadpole and enough water</b>, one each.`);
    if (s.tads.some((td) => !td.done && M.hunger(s, td) >= M.BEG)) return T('有蝌蚪<b>冒泡泡</b>了！跟著 🥚 箭頭回去餵。', 'A tadpole is <b>blowing bubbles</b>! Follow the 🥚 arrow and feed it.');
    if (s.tox < M.EGG_TOX) return T('趁空檔<b>吃螞蟻和甲蟎</b>，存一點毒素（右上角紫色格子）。', 'While you wait, <b>eat ants and mites</b> to store some poison (the purple boxes, top right).');
    return T('很好！一邊吃蟲，一邊<b>記住每一池在哪裡</b>。', 'Great! Keep eating bugs and <b>remember where each pool is</b>.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'kitchen') {
      if (rs.kQ === 1) return T('<b>答對了！</b>箭毒蛙的毒是<b>吃來的</b>。只吃果蠅長大的箭毒蛙沒有毒，所以野外的牠們要靠螞蟻和甲蟎。', '<b>Right!</b> Poison frogs <b>eat</b> their poison. Ones raised only on fruit flies have none, so wild frogs depend on ants and mites.');
      if (rs.kQ === 0) return T('再想想：剛才吃果蠅的時候，毒素格有沒有變多？', 'Think again: when mum ate fruit flies, did the poison boxes go up?');
      if (rs.kEgg && rs.kTad >= M.TOX_OK) return T('<b>蝌蚪變有毒了！</b>媽媽把吃來的毒放進營養卵。那如果一隻箭毒蛙從小<b>只吃果蠅</b>呢？', '<b>The tadpole is poisonous!</b> Mum put the poison she ate into the egg. So what about a poison frog that eats <b>only fruit flies</b>?');
      if (rs.kEgg) return T('毒不夠！要有 4 格毒。按<b>「重來」</b>，這次多吃<b>螞蟻和甲蟎</b>。', 'Not enough poison! It needs 4 points. Press <b>“Start again”</b> and eat more <b>ants and mites</b>.');
      if (rs.kAte) return T(`媽媽有 <b>${rs.kTox} 格毒</b>。夠了就按「產營養卵」，把毒送給蝌蚪（要 4 格）。`, `Mum has <b>${rs.kTox} poison points</b>. When you have enough, press “Lay a food egg” to pass it on (4 needed).`);
      return T('箭毒蛙媽媽<b>自己不會做毒</b>！點右邊的盤子讓牠吃蟲，看看哪一種蟲會讓<b>毒素格</b>變多。', 'A poison frog mum <b>cannot make poison herself</b>! Tap a dish on the right to feed her and see which bugs fill the <b>poison boxes</b>.');
    }
    if (st === 'place') {
      if (rs.pQ === 0) return T('<b>沒錯！</b>2009 年的實驗：蝌蚪只搬了 2 公分，媽媽就不餵牠了；換成別人的蝌蚪，媽媽照餵。媽媽<b>記的是地點</b>，所以一定要記住每一池在哪裡！', '<b>Exactly!</b> In a 2009 experiment, mum stopped feeding a tadpole moved just 2 cm, but fed an unrelated tadpole put in its place. Mum <b>remembers places</b>, so she must remember where every pool is!');
      if (rs.pQ === 1) return T('不是喔！提示：媽媽不是認蝌蚪的臉，她認的是……', 'Not quite! Hint: mum does not recognise her tadpole’s face. She recognises…');
      if (rs.pMoved) return T('蝌蚪搬家了。猜猜看：媽媽回來，會在<b>哪一杯</b>產卵？', 'The tadpole has moved. Guess: <b>which cup</b> will mum lay her egg in?');
      return T('媽媽有好幾隻蝌蚪，住在不同的地方。她是認得<b>每一隻蝌蚪</b>，還是只記得<b>放在哪裡</b>？科學家做了一個實驗：按<b>「把蝌蚪搬到 B 杯」</b>。', 'Mum has several tadpoles in different places. Does she recognise <b>each tadpole</b>, or just remember <b>where she left them</b>? Scientists tested it: press <b>“Move the tadpole to cup B”</b>.');
    }
    if (st === 'warn') {
      if (rs.wQ === 1) return T('<b>答對了！</b>鮮豔的紅色、藍色就是<b>警告色</b>：吃過一次難吃的，很多掠食者就記住了。點下面的顏色，看看不同地方的草莓箭毒蛙。', '<b>Right!</b> Bright red and blue are <b>warning colours</b>: after one nasty mouthful, many predators remember. Tap the colours below to see strawberry poison frogs from different places.');
      if (rs.wQ === 0) return T('再想想：小鳥剛才吃了一口，覺得怎麼樣？', 'Think again: how did the bird like that mouthful?');
      if (rs.wTasted) return T('小鳥覺得好難吃！那牠<b>下次</b>看到這種顏色的蛙，會怎麼做？', 'The bird thought it was disgusting! So what will it do <b>next time</b> it sees a frog of that colour?');
      return T('草莓箭毒蛙一點都不躲，紅紅藍藍的跳來跳去。這隻小鳥<b>還沒吃過</b>箭毒蛙……按<b>「讓小鳥試一口」</b>。', 'Strawberry poison frogs do not hide: they hop about in bright red and blue. This bird has <b>never tried</b> one… Press <b>“Let the bird try a bite”</b>.');
    }
    if (rs.whoQ === 1) return T('<b>答對了！</b>2014 年在哥斯大黎加的實驗：<b>蜘蛛</b>比較不吃有毒的蝌蚪，可是<b>蛇</b>照吃。毒是很好的護身符，但不是萬能的。', '<b>Right!</b> A 2014 experiment in Costa Rica: <b>spiders</b> were less likely to eat poisonous tadpoles, but <b>snakes</b> ate them anyway. Poison is a good lucky charm, but not magic.');
    if (rs.whoQ !== null) return T('再看一次：蜘蛛和蛇，誰吐出來了？', 'Look again: which one spat it out, the spider or the snake?');
    if (rs.who.spider >= 0 && rs.who.snake >= 0) return T('兩隻都試過了。媽媽送的毒，<b>對誰有用</b>？', 'Both have tried. Who does mum’s poison <b>work against</b>?');
    return T('科學家想知道：媽媽送的毒，能不能保護蝌蚪？把<b>有毒的蝌蚪</b>分別給<b>蜘蛛</b>和<b>蛇</b>試吃。', 'Scientists wanted to know: does mum’s poison protect the tadpoles? Offer a <b>poisonous tadpole</b> to a <b>spider</b> and to a <b>snake</b>.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('箭毒蛙收集卡', 'Poison frog cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'run' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function actLabel() {
    const a = M.actionAt(cg.s);
    if (a.kind === 'drop') return { t: L(BUBBLE.drop), on: true, warn: cg.s.pools[a.pool].res };
    if (a.kind === 'egg') return { t: L(BUBBLE.egg), on: true };
    if (a.kind === 'full' || a.kind === 'nofood' || a.kind === 'dryout') return { t: L(BUBBLE[a.kind]), on: false };
    return { t: cg.s.carry > 0 ? T('🫧 跳到水池上才能放', '🫧 Hop onto a pool to drop off') : T('🥚 跳到蝌蚪的水池上', '🥚 Hop onto a tadpole’s pool'), on: false };
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'run') {
      const top = unlockedLevel(), st = cg.stage, auto = cg.demo || cg.auto, al = actLabel();
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐸 ${T('背好蝌蚪，出發！', 'Tadpoles on board. Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<button class="cta act${al.warn ? ' warn' : ''}" id="act" type="button" ${auto || !al.on ? 'disabled' : ''}>${al.t}</button>
          <p class="steer-note">${T('<b>點畫面</b>或按住，媽媽就往那裡跳；靠近小蟲，舌頭會自己抓。<span class="kb">鍵盤：方向鍵跳、空白鍵動作</span>', '<b>Tap the screen</b> or hold, and mum hops that way; get close to bugs and her tongue grabs them. <span class="kb">Keyboard: arrows to hop, Space to act</span>')}</p>
          <div class="chips bugs"><span>🐜 ${T('螞蟻', 'Ant')} <b>+1☠</b></span><span>🟤 ${T('甲蟎', 'Mite')} <b>+2☠</b></span><span>🪰 ${T('小飛蟲', 'Fly')} <b>0☠</b></span></div>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('蝌蚪都長大了！', 'All the tadpoles grew up!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 全部變成小青蛙　★ ${M.PAR[cg.lv]} 天內（你用了 ${M.day(cg.s).toFixed(1)} 天）　★ 每一隻都有 4 格毒`, `★ All became froglets　★ Within ${M.PAR[cg.lv]} days (you took ${M.day(cg.s).toFixed(1)})　★ Every one has 4 poison points`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：雨林研究站 →', 'Next: the rainforest lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startRun());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#act')?.addEventListener('click', doAct);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      runKey = ''; actKey = ''; updateRun();
    } else {
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'kitchen') {
        body = `<div class="three-btn">${['ant', 'mite', 'fly'].map((k) => `<button class="ghost wide" type="button" data-eat="${k}" ${rs.kEgg ? 'disabled' : ''}>${{ ant: '🐜', mite: '🟤', fly: '🪰' }[k]} ${L(BUG_NAME[k])}</button>`).join('')}</div>
          <div class="two-btn"><button class="cta small" id="kegg" type="button" ${rs.kEgg || !rs.kAte ? 'disabled' : ''}>🥚 ${T('產營養卵', 'Lay a food egg')}</button><button class="ghost wide" id="kreset" type="button">⟲ ${T('重來', 'Start again')}</button></div>
          ${rs.kEgg && rs.kTad >= M.TOX_OK ? `<fieldset class="quiz"><legend><i>?</i>${T('從小只吃果蠅長大的箭毒蛙，有毒嗎？', 'A poison frog raised only on fruit flies: is it poisonous?')}</legend>
            <button type="button" data-q="k" data-i="0" class="${rs.kQ === 0 ? 'wrong' : ''}" ${rs.kQ === 1 ? 'disabled' : ''}>☠ ${T('有毒，箭毒蛙天生就有毒', 'Yes, poison frogs are born poisonous')}</button>
            <button type="button" data-q="k" data-i="1" class="${rs.kQ === 1 ? 'right' : ''}" ${rs.kQ === 1 ? 'disabled' : ''}>🍃 ${T('沒有毒，毒是從蟲來的', 'No, the poison comes from bugs')}</button></fieldset>` : ''}`;
      } else if (st === 'place') {
        body = `<button class="cta small" id="pmove" type="button" ${rs.pMoved ? 'disabled' : ''}>🫳 ${T('把蝌蚪搬到 B 杯', 'Move the tadpole to cup B')}</button>
          ${rs.pMoved ? `<fieldset class="quiz"><legend><i>?</i>${T('媽媽回來，會在哪一杯產卵？', 'When mum comes back, which cup gets the egg?')}</legend>
            <button type="button" data-q="p" data-i="0" class="${rs.pQ === 0 ? 'right' : ''}" ${rs.pQ === 0 ? 'disabled' : ''}>A ${T('原本的杯子（現在空空的）', 'The original cup (now empty)')}</button>
            <button type="button" data-q="p" data-i="1" class="${rs.pQ === 1 ? 'wrong' : ''}" ${rs.pQ === 0 ? 'disabled' : ''}>B ${T('蝌蚪現在住的杯子', 'The cup the tadpole is in now')}</button></fieldset>` : ''}`;
      } else if (st === 'warn') {
        body = `<button class="cta small" id="wtaste" type="button" ${rs.wTasted ? 'disabled' : ''}>🐦 ${T('讓小鳥試一口', 'Let the bird try a bite')}</button>
          ${rs.wTasted && rs.wT > 1.4 ? `<fieldset class="quiz"><legend><i>?</i>${T('小鳥下次看到這種顏色的蛙，會怎麼做？', 'Next time the bird sees a frog of that colour, what will it do?')}</legend>
            <button type="button" data-q="w" data-i="0" class="${rs.wQ === 0 ? 'wrong' : ''}" ${rs.wQ === 1 ? 'disabled' : ''}>😋 ${T('再吃一次', 'Eat it again')}</button>
            <button type="button" data-q="w" data-i="1" class="${rs.wQ === 1 ? 'right' : ''}" ${rs.wQ === 1 ? 'disabled' : ''}>🙅 ${T('躲開，不吃', 'Stay away')}</button></fieldset>` : ''}
          ${rs.wQ === 1 ? `<div class="chips morphs">${MORPHS.map(([k, n], i) => `<button type="button" data-morph="${i}" aria-pressed="${rs.morph === i}" class="m-${k}">${L(n)}</button>`).join('')}</div>` : ''}`;
      } else {
        body = `<div class="two-btn"><button class="ghost wide" id="wspider" type="button" ${rs.who.spider >= 0 ? 'disabled' : ''}>🕷️ ${T('給蜘蛛試吃', 'Offer to the spider')}</button><button class="ghost wide" id="wsnake" type="button" ${rs.who.snake >= 0 ? 'disabled' : ''}>🐍 ${T('給蛇試吃', 'Offer to the snake')}</button></div>
          ${rs.who.spider > 1.4 && rs.who.snake > 1.6 ? `<fieldset class="quiz"><legend><i>?</i>${T('媽媽送的毒，對誰有用？', 'Who does mum’s poison work against?')}</legend>
            ${[T('🕷️🐍 蜘蛛和蛇都怕', '🕷️🐍 Both spiders and snakes'), T('🕷️ 只有蜘蛛怕', '🕷️ Only spiders'), T('🙅 都不怕', '🙅 Neither')].map((t, i) => `<button type="button" data-q="who" data-i="${i}" class="${rs.whoQ === i ? (i === 1 ? 'right' : 'wrong') : ''}" ${rs.whoQ === 1 ? 'disabled' : ''}>${t}</button>`).join('')}</fieldset>` : ''}`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('kitchen') ? 'done' : ''}">${T('讓蝌蚪變有毒，找出毒從哪裡來', 'Make the tadpole poisonous and find where poison comes from')}</li>
          <li class="${done('place') ? 'done' : ''}">${T('猜中媽媽記的是地點還是臉', 'Work out whether mum remembers place or face')}</li>
          <li class="${done('warn') ? 'done' : ''}">${T('看小鳥學會警告色', 'Watch a bird learn warning colours')}</li>
          <li class="${done('who') ? 'done' : ''}">${T('找出誰怕媽媽的毒', 'Find out who minds mum’s poison')}</li>
        </ul>
        ${STATIONS.every(done) ? `<p class="fact">🎧 ${T(`四站都完成了！你是<b>箭毒蛙博士</b>。<a href="${C.podcast.url}">聽 SP.41</a>，聽蛙媽媽的愛心便當大冒險。`, `All four stations done! You are a <b>poison frog doctor</b>. <a href="${C.podcast.url}">Listen to SP.41</a> for the frog mum’s lunch-box adventure.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-eat]').forEach((b) => { b.onclick = () => kEat(b.dataset.eat); });
      panel.querySelectorAll('[data-morph]').forEach((b) => { b.onclick = () => { rs.morph = +b.dataset.morph; croak(); renderPanel(); }; });
      panel.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => { const i = +b.dataset.i; ({ k: kAnswer, p: pAnswer, w: wAnswer, who: whoAnswer })[b.dataset.q](i); }; });
      $('#kegg')?.addEventListener('click', kEgg);
      $('#kreset')?.addEventListener('click', kReset);
      $('#pmove')?.addEventListener('click', pMove);
      $('#wtaste')?.addEventListener('click', wTaste);
      $('#wspider')?.addEventListener('click', () => whoTry('spider'));
      $('#wsnake')?.addEventListener('click', () => whoTry('snake'));
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  let runKey = '', labKey = '', actKey = '';
  function updateRun() {
    if (tab !== 'run' || !$('#talk')) return;
    const talk = runTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key !== runKey) {
      runKey = key;
      if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
      const s = cg.s;
      canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[lvNow().id].name)}：第 ${(M.day(s) + 1).toFixed(0)} 天，背上 ${s.carry} 隻蝌蚪，${s.tads.filter((t) => t.done).length} 隻長大；營養 ${Math.round(s.food)}，毒素 ${s.tox} 格。`, `${L(LEVEL_TEXT[lvNow().id].name)}: day ${(M.day(s) + 1).toFixed(0)}, carrying ${s.carry}, ${s.tads.filter((t) => t.done).length} grown; energy ${Math.round(s.food)}, poison ${s.tox}.`));
    }
    const btn = $('#act');
    if (btn) {
      const al = actLabel(), auto = cg.demo || cg.auto, k2 = `${al.t}|${al.on}|${al.warn}|${auto}`;
      if (k2 !== actKey) { actKey = k2; btn.textContent = al.t; btn.disabled = auto || !al.on; btn.classList.toggle('warn', !!al.warn); }
    }
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`雨林研究站：${L(ST_TEXT[rs.st].name)}`, `Rainforest lab: ${L(ST_TEXT[rs.st].name)}`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetRun();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('雨林裡的超級外送員', 'The rainforest’s super delivery mum')}</p>
          <h1>${T('箭毒蛙媽媽的<em>愛心便當</em>', 'The poison frog mum’s <em>lunch-box run</em>')}</h1>
          <p class="sub">${T('草莓箭毒蛙媽媽把蝌蚪一隻一隻背到小水池，再按時回去送「營養卵」便當，還把吃蟲得到的毒放進去，讓寶寶變成有毒小戰士！換你當蛙媽媽。', 'A strawberry poison frog mum carries her tadpoles one by one to tiny pools, then keeps coming back with “food egg” lunches, packed with poison from the bugs she eats, so her babies grow into little poisonous warriors! Now you are the mum.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="run" aria-selected="${tab === 'run'}"><span class="n">1</span><span class="t">🐸 ${T('蛙媽媽外送', 'Frog mum deliveries')}<small>${T('選水池、送便當、防蜘蛛', 'Pick pools, deliver lunch, beat spiders')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('雨林研究站', 'Rainforest lab')}<small>${T('毒從哪來、記地點、警告色、誰怕毒', 'Poison, place, colours, predators')}</small></span></button>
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
          <h2>${T('蛙媽媽的三個祕密', 'Three secrets of the frog mum')}</h2>
          <div class="steps">
            <article><div class="ico">🎒</div><h3>${T('一池一隻', 'One per pool')}</h3><p>${T('卵孵化後，蝌蚪爬到媽媽背上，媽媽<b>一次背一隻</b>，送到鳳梨科植物或其他植物葉腋裡的小水池。蝌蚪會攻擊同一池的蝌蚪，所以一池一隻。選水池要看：<b>水夠不夠</b>、<b>有沒有別的蝌蚪</b>、<b>路遠不遠、高不高</b>。', 'After hatching, tadpoles climb onto mum’s back, and she carries them <b>one at a time</b> to tiny pools in bromeliads or other leaf bases. Tadpoles attack others in the same pool, so it is one per pool. A good pool needs <b>enough water</b>, <b>no other tadpole</b>, and should not be <b>too far or too high</b>.')}</p></article>
            <article><div class="ico">🥚</div><h3>${T('營養卵便當', 'Food-egg lunches')}</h3><p>${T('蝌蚪只吃媽媽產的<b>沒有受精的營養卵</b>。媽媽每隔幾天回去一次，大約持續六個星期，要記住每一池在哪裡；實驗發現媽媽<b>記的是地點</b>，不是蝌蚪的臉。', 'The tadpoles eat only the <b>unfertilised food eggs</b> their mum lays. She comes back every few days for about six weeks and must remember where each pool is; experiments show she <b>remembers places</b>, not faces.')}</p></article>
            <article><div class="ico">☠️</div><h3>${T('毒是吃來的', 'Poison from food')}</h3><p>${T('媽媽吃<b>螞蟻、甲蟎</b>得到生物鹼毒素，放進營養卵；蝌蚪吃了也變得有毒，<b>蜘蛛</b>比較不愛吃（蛇就不怕）。鮮豔的紅色和藍色是<b>警告色</b>。', 'Mum gets alkaloid poisons from <b>ants and mites</b> and puts them into her eggs; the tadpoles become poisonous too, so <b>spiders</b> tend to leave them alone (snakes do not mind). Bright red and blue are <b>warning colours</b>.')}</p></article>
          </div>
          <p class="more">${T('照顧卵的時候，草莓箭毒蛙<b>爸爸</b>也會幫忙，守在落葉上的卵旁邊、讓卵保持濕潤。野外看到箭毒蛙，<b>看就好，不要用手摸</b>。', 'While the eggs are developing, strawberry poison frog <b>dads</b> help too, guarding the eggs on the leaf litter and keeping them moist. If you see a poison frog in the wild, <b>look but do not touch</b>.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：不到三公分的草莓箭毒蛙媽媽，背著孩子找「單人托兒所」，還天天外送富含護身毒素的愛心便當。', 'This experiment game goes with this episode of Science Good Listen: a strawberry poison frog mum, under three centimetres long, carries her babies to one-baby nurseries and keeps delivering lunches packed with protective poison.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的雨林島聽故事', 'Listen on Rainforest Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); runKey = ''; labKey = ''; actKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    /** 點畫面：點到水池附近就跳到水池正中間。 */
    const aim = (px, py) => {
      let [wx, wy] = toW(px, py);
      for (const p of cg.s.pools) if (M.dist(p.x, p.y, wx, wy) < M.POOL[p.kind].r * 1.6 + 0.2) { wx = p.x; wy = p.y; break; }
      return [wx, wy];
    };
    canvas.onpointerdown = (e) => {
      ac();
      const [px, py] = local(e);
      if (tab === 'run') {
        if (cg.stage === 'ready') { startRun(); return; }
        if (cg.stage !== 'play' || cg.demo || cg.auto) return;
        const b = cg.bubble;
        if (b && px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) { doAct(); return; }
        const [wx, wy] = aim(px, py);
        cg.ptr = { id: e.pointerId, wx, wy }; cg.target = { tx: wx, ty: wy };
        try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
        return;
      }
      // 研究站：點畫面也能操作
      const vxp = (px - vx) / vs, vyp = (py - vy) / vs;
      if (rs.st === 'kitchen') { for (const [k, y] of [['ant', 140], ['mite', 320], ['fly', 500]]) if (vxp > 640 && vxp < 960 && Math.abs(vyp - y) < 70) kEat(k); }
      else if (rs.st === 'place' && !rs.pMoved && Math.abs(vxp - 330) < 120 && vyp > 260 && vyp < 460) pMove();
      else if (rs.st === 'warn' && !rs.wTasted) wTaste();
      else if (rs.st === 'who') { if (vxp < 500) whoTry('spider'); else whoTry('snake'); }
    };
    canvas.onpointermove = (e) => {
      if (tab === 'run' && cg.ptr && cg.stage === 'play') { const [px, py] = local(e); const [wx, wy] = aim(px, py); cg.ptr.wx = wx; cg.ptr.wy = wy; cg.target = { tx: wx, ty: wy }; }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { cg.ptr = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const KEYMAP = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd' };
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas || t.id === 'act';
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations')) return;
    if (tab !== 'run') return;
    if (cg.stage === 'play' && !cg.demo && !cg.auto) {
      if (KEYMAP[e.key]) { cg.keys[KEYMAP[e.key]] = true; e.preventDefault(); }
      else if ((e.key === ' ' || e.key === 'Enter') && onBody && !e.repeat) { doAct(); e.preventDefault(); }
    } else if (cg.stage === 'ready' && (t === document.body || t === canvas) && (e.key === ' ' || e.key === 'Enter')) { startRun(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (KEYMAP[e.key]) cg.keys[KEYMAP[e.key]] = false; });
  window.addEventListener('blur', () => { cg.keys = { l: false, r: false, u: false, d: false }; cg.ptr = null; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'run') { stepRun(dt); drawRun(); }
    else {
      stepParts(dt); fitView(); screen(); ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch);
      if (rs.kTongue) { rs.kTongue.t -= dt; if (rs.kTongue.t <= 0) rs.kTongue = null; }
      if (rs.st === 'kitchen') drawKitchen(); else if (rs.st === 'place') drawPlace(dt); else if (rs.st === 'warn') { const was = rs.wT; drawWarn(dt); if (was >= 0 && was <= 1.4 && rs.wT > 1.4) renderPanel(); } else { const a = rs.who.spider, b = rs.who.snake; drawWho(dt); if ((a <= 1.4 || b <= 1.6) && rs.who.spider > 1.4 && rs.who.snake > 1.6) renderPanel(); }
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetRun(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__tadpool = { cg, rs, M, startRun, retry, demo, selectLevel, setTab, setStation, doAct, play(i) { if (cg.stage === 'play') resetRun(); if (tab !== 'run') setTab('run'); if (i !== undefined) cg.lv = i; resetRun(); startRun('auto'); }, scr(x, y) { const r = canvas.getBoundingClientRect(), [a, b] = toS(x, y); return [r.left + a, r.top + b]; }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
