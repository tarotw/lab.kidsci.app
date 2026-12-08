'use strict';
// 站起來走過火山灰——左右腳抓節奏（控制好的跌倒）、空出雙手、站高看獅子、少曬太陽、雷托利的火山灰（站起來走），
// 再當腳印偵探：認腳印、量腳印估身高、人類灌木叢（腳印偵探）。規則和數字來自 laetoli-model.js。
(() => {
  const C = window.CONFIG, M = window.LaetoliModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'walk';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    walk: { ico: '🦶', name: ['第一步：站起來走', 'First steps: walk tall'], short: ['學走路', 'Walk'] },
    carry: { ico: '🍈', name: ['空出雙手搬果子', 'Free hands, carry fruit'], short: ['搬果子', 'Carry'] },
    lion: { ico: '🦁', name: ['站高看見獅子', 'Stand tall, spot the lion'], short: ['獅子', 'Lion'] },
    sun: { ico: '☀️', name: ['正午的大太陽', 'The midday sun'], short: ['太陽', 'Sun'] },
    laetoli: { ico: '🌋', name: ['366 萬年前的雷托利', 'Laetoli, 3.66 million years ago'], short: ['雷托利', 'Laetoli'] },
  };
  const READY = {
    walk: ['你是一隻<b>南方古猿</b>，今天要用<b>兩隻腳</b>走到對面的樹林！按<b>左腳、右腳、左腳……</b>輪流踩。看下面的<b>節奏條</b>：指針走到<b>綠色</b>再換腳。', 'You are an <b>australopith</b>, and today you will walk to the woods on <b>two legs</b>! Press <b>left, right, left…</b> in turn. Watch the <b>rhythm bar</b> below and switch feet when the pointer reaches the <b>green</b>.'],
    carry: ['家人肚子餓了！路上有 <b>3 顆果子</b>，走過去就會撿起來，抱在手上。<b>按住「🐾 四腳走」</b>很穩、不會跌倒，可是……兩隻手要撐地喔！', 'Your family is hungry! There are <b>3 fruits</b> on the way: walk past and you pick them up in your arms. <b>Holding “🐾 Four legs”</b> is steady and you never fall, but… your hands have to touch the ground!'],
    lion: ['草好高，裡面<b>躲著一隻獅子</b>。站直的時候，眼睛比草高，看得到牠。牠<b>豎耳朵</b>就準備停，<b>轉頭看</b>的時候一步都不能動！', 'The grass is tall, and <b>a lion is hiding in it</b>. Standing up, your eyes are above the grass, so you can see it. When it <b>pricks its ears</b>, get ready to stop. While it <b>looks around</b>, do not take a single step!'],
    sun: ['正午的太陽好大，要走很遠才到<b>水塘</b>。左上角有<b>🌡️ 熱</b>和<b>💪 體力</b>。站直曬到的太陽比較少；太熱就到<b>樹蔭下站著休息</b>。', 'The midday sun is fierce, and the <b>waterhole</b> is far away. Watch <b>🌡️ Heat</b> and <b>💪 Energy</b> at the top left. Standing up, less sun hits you. If you get too hot, <b>stand in the shade</b> to cool down.'],
    laetoli: ['366 萬年前，<b>雷托利</b>。附近的火山剛噴過灰，一場小雨把灰變得像<b>濕濕的水泥</b>。一大一小要並排走過去：<b>小的腿比較短</b>，換腳慢一點，配合<b>👣 小腳印的時機</b>。灰雲飄過來之前要走完！', '3.66 million years ago, at <b>Laetoli</b>. A nearby volcano has just dropped ash, and light rain has made it like <b>wet cement</b>. A big walker and a small one cross side by side: <b>the small one has shorter legs</b>, so switch a little slower and match the <b>👣 small-foot timing</b>. Finish before the ash cloud drifts over!'],
  };
  const FAIL = {
    fall: ['<b>跌倒 3 次，四腳朝天！</b>兩隻腳走路其實很難：身體一直往前倒，要靠另一隻腳接住。', '<b>Three falls, legs in the air!</b> Walking on two legs is hard: your body keeps tipping forward and the other foot has to catch it.'],
    hungry: ['<b>果子不夠，家人肚子咕嚕咕嚕叫！</b>四腳走的時候兩隻手撐在地上，果子就掉了。', '<b>Not enough fruit, and the family’s tummies are rumbling!</b> On four legs your hands are on the ground, so the fruit drops.'],
    lion: ['<b>被獅子發現了！快逃～</b>牠轉頭看的時候你還在動。', '<b>The lion spotted you! Run!</b> You were moving while it was looking.'],
    heat: ['<b>熱昏頭了！</b>正午的太陽一直曬，身體太熱了。', '<b>Too hot!</b> The midday sun kept beating down and you overheated.'],
    tired: ['<b>累到走不動，躺下來睡著了……</b>這樣走太費力了。', '<b>Too tired to go on, you lay down and fell asleep…</b> That way of walking costs too much energy.'],
    apart: ['<b>小的跟不上，坐在後面哇哇哭！</b>你走太快了，牠的腿比較短。', '<b>The small one could not keep up and sat down crying!</b> You walked too fast for its shorter legs.'],
    ash: ['<b>灰雲飄過來了，咳咳咳！</b>兩個都被噴得灰頭土臉，只好先躲起來。', '<b>The ash cloud arrived, cough cough!</b> Both of you got covered in ash and had to take shelter.'],
  };
  const FIX = {
    fall: ['改進：<b>指針到綠色再換腳</b>，左右輪流，不要同一隻腳踩兩次。搖晃條變紅就先停一下。', 'Fix: <b>switch when the pointer is in the green</b>, left and right in turn, never the same foot twice. If the wobble bar turns red, pause for a moment.'],
    hungry: ['改進：<b>不要四腳走</b>，兩隻腳走路，手就空出來抱果子。跌倒也會掉一顆。', 'Fix: <b>do not walk on four legs</b>. Walk on two legs and your hands are free to carry fruit. A fall drops one, too.'],
    lion: ['改進：<b>站直走</b>才看得到獅子。牠<b>豎耳朵</b>就停下來，等牠低頭再走。四腳走的時候草擋住眼睛，什麼都看不到！', 'Fix: <b>walk upright</b> so you can see the lion. When it <b>pricks its ears</b>, stop, and go again when it puts its head down. On four legs the grass blocks your view!'],
    heat: ['改進：<b>站直走</b>，曬到的太陽比較少；熱度到一半就到<b>樹蔭下站著</b>，涼了再走。', 'Fix: <b>walk upright</b> so less sun hits you, and when heat is halfway up, <b>stand in the shade</b> until you cool down.'],
    tired: ['改進：<b>兩隻腳走</b>比四隻腳省力很多，也不要一直跌倒。', 'Fix: <b>walking on two legs</b> uses much less energy than four, and try not to fall.'],
    apart: ['改進：換腳<b>慢一點</b>，等指針到<b>👣 小腳印</b>那一段再踩；牠喊「等等我」就停一下。', 'Fix: switch <b>a little slower</b>, when the pointer reaches the <b>👣 small-foot</b> zone, and stop for a moment when it calls “wait for me”.'],
    ash: ['改進：不要停太久，也不要跌倒；用<b>👣 小腳印的節奏</b>一直走。', 'Fix: do not stop too long and do not fall; keep walking at the <b>👣 small-foot rhythm</b>.'],
  };
  const CLEAR = {
    walk: ['<b>走到了！</b>走路就是<b>控制好的跌倒</b>：身體往前倒，另一隻腳及時接住。小寶寶學走路也是這樣練出來的。', '<b>You made it!</b> Walking is <b>controlled falling</b>: your body tips forward and the other foot catches it in time. Babies learn to walk the same way.'],
    carry: ['<b>果子送到了！</b>站起來，兩隻手就空出來，可以抱食物、抱寶寶。這是科學家想到的一個原因。', '<b>The fruit arrived!</b> Standing up frees both hands to carry food or a baby. That is one reason scientists suggest.'],
    lion: ['<b>安全通過！</b>站直了，眼睛比草高，可以看得比較遠。', '<b>Safely past!</b> Standing tall puts your eyes above the grass so you can see further.'],
    sun: ['<b>走到水塘了！</b>正午的太陽從頭頂照下來，站直的時候只曬到頭和肩膀，四腳走背整片都被曬。兩腳走長路也比較省力。', '<b>You reached the waterhole!</b> When the midday sun is overhead, standing up only your head and shoulders catch it, but on four legs your whole back does. Walking far on two legs also saves energy.'],
    laetoli: ['<b>腳印留下來了！</b>太陽把火山灰曬硬，新的火山灰又蓋上去。366 萬年後，1978 年，科學家在坦尚尼亞的雷托利找到這些腳印。', '<b>Your footprints stayed!</b> The sun baked the ash hard and new ash covered it. 3.66 million years later, in 1978, scientists found these prints at Laetoli in Tanzania.'],
  };
  const REC = {
    baby: { ico: '👶', name: ['學走路的小寶寶', 'Babies learning to walk'], text: ['小寶寶大約 1 歲開始自己走路，一開始也一直跌倒。兩隻腳走路要靠大腦、肌肉一起練習平衡，跌倒是練習的一部分！', 'Babies start walking on their own at around one year old, and at first they fall all the time. Walking on two legs takes brain and muscles practising balance together, and falling is part of the practice!'], how: ['第一次跌倒', 'Fall for the first time'], date: ['約 1 歲', 'Age ~1'] },
    lucy: { ico: '🦴', name: ['露西', 'Lucy'], text: ['1974 年，科學家在衣索比亞找到一副很完整的南方古猿骨頭，取名「露西」，大約 320 萬年前。她的骨盆和腿骨顯示她會用兩隻腳走路，也還會爬樹。雷托利的腳印很可能就是她那一種（阿法南方古猿）留下的。', 'In 1974 scientists in Ethiopia found an unusually complete australopith skeleton and named her “Lucy”. She lived about 3.2 million years ago. Her hips and leg bones show she walked on two legs, and she could still climb trees. The Laetoli prints were most likely made by her species, Australopithecus afarensis.'], how: ['過第 2 關', 'Clear level 2'], date: ['1974', '1974'] },
    siteS: { ico: '📏', name: ['S 地點的大個子', 'The tall walker of Site S'], text: ['2015 年，在雷托利 G 地點南邊大約 150 公尺，又找到新的腳印（S 地點），2016 年發表。用腳印估計，其中一個大約 165 公分高，比以前想的南方古猿高很多：同一種人，大小可以差很多。', 'In 2015 new prints were found at Laetoli about 150 m south of Site G (Site S), published in 2016. From the prints, one walker was about 1.65 m tall, much taller than people thought australopiths were: one species could vary a lot in size.'], how: ['量完兩個腳印', 'Measure both footprints'], date: ['2015', '2015'] },
    siteA: { ico: '🐻', name: ['被當成熊的腳印', 'The “bear” footprints'], text: ['雷托利 A 地點有五個連在一起的腳印，1978 年找到，有人以為是熊用後腳走路。2021 年，科學家拿熊、黑猩猩和人的腳印來比，發現比較像人族，而且走路會交叉腳步、和 G 地點不一樣：那時候至少住著兩種人族！', 'Site A at Laetoli has five footprints in a row, found in 1978, and some thought a bear walking on its hind legs made them. In 2021 scientists compared them with bear, chimpanzee and human prints: they looked more like a hominin’s, with a cross-stepping walk unlike Site G, so at least two kinds of hominin lived there!'], how: ['完成人類灌木叢', 'Finish the human bush'], date: ['1978/2021', '1978/2021'] },
    siteG: { ico: '👣', name: ['雷托利 G 地點', 'Laetoli Site G'], text: ['1978 年，瑪麗·李奇的團隊在坦尚尼亞找到這條腳印：將近 27 公尺、大約 70 個腳印，大約 366 萬年前留在濕的火山灰上。小的 G1 和大的 G2 並排走，G3 跟在後面踩著 G2 的腳印。他們是什麼關係，沒有人知道。', 'In 1978 Mary Leakey’s team found this trail in Tanzania: almost 27 m long with about 70 footprints, left in wet volcanic ash about 3.66 million years ago. The small G1 and the large G2 walked side by side, and G3 followed in G2’s footsteps. Nobody knows how they were related.'], how: ['過第 5 關', 'Clear level 5'], date: ['1978', '1978'] },
  };
  const BUSH_TEXT = {
    afarensis: ['阿法南方古猿（露西）', 'Australopithecus afarensis (Lucy)'],
    siteA: ['A 地點的腳印主人', 'Site A walker'],
    kenyan: ['扁臉肯亞人', 'Kenyanthropus platyops'],
    deyiremeda: ['近親南方古猿', 'Australopithecus deyiremeda'],
    boisei: ['鮑氏傍人', 'Paranthropus boisei'],
    habilis: ['巧人', 'Homo habilis'],
    erectus: ['直立人', 'Homo erectus'],
    neander: ['尼安德塔人', 'Neanderthals'],
    naledi: ['納萊迪人', 'Homo naledi'],
    flores: ['弗洛勒斯人', 'Homo floresiensis'],
    sapiens: ['智人（我們）', 'Homo sapiens (us)'],
  };
  const MOMENT_TEXT = {
    laetoli: { ico: '🌋', when: ['366 萬年前', '3.66 million years ago'], text: ['雷托利：G 地點和 A 地點的腳印不一樣，至少有<b>兩種人族</b>走過同一片火山灰。', 'Laetoli: the Site G and Site A prints differ, so at least <b>two kinds of hominin</b> crossed the same ash.'] },
    koobi: { ico: '🏞️', when: ['150 萬年前', '1.5 million years ago'], text: ['肯亞庫比福拉的湖邊：<b>直立人</b>和<b>鮑氏傍人</b>的腳印，在很短的時間內踩在同一個地方。', 'A lakeshore at Koobi Fora, Kenya: <b>Homo erectus</b> and <b>Paranthropus boisei</b> left footprints in the same place within a short time.'] },
    late: { ico: '🏝️', when: ['大約 6 萬年前', 'About 60,000 years ago'], text: ['那時候地球上有<b>智人</b>、<b>尼安德塔人</b>，還有住在印尼島上、個子小小的<b>弗洛勒斯人</b>。', 'At that time Earth had <b>Homo sapiens</b>, <b>Neanderthals</b> and the small <b>Homo floresiensis</b> on an island in Indonesia.'] },
  };
  const DETECT = [
    { q: ['兩條足跡，哪一條是<b>用兩隻腳走路</b>留下的？', 'Two trails: which one was made by <b>walking on two legs</b>?'], opts: [['A 這一條', 'Trail A'], ['B 這一條', 'Trail B']], ok: 1,
      why: ['對！B 只有腳印，<b>沒有手的印子</b>。A 是黑猩猩：腳印旁邊還有<b>指節</b>撐地的小印子。', 'Right! Trail B has only footprints, <b>no hand prints</b>. Trail A is a chimpanzee: next to the feet are little prints from its <b>knuckles</b>.'],
      no: ['再看看：哪一條旁邊有<b>手（指節）</b>撐地的小圓印？那就是四隻腳走的。', 'Look again: which trail has little round <b>knuckle</b> prints beside it? That one was walking on four limbs.'] },
    { q: ['哪一個腳印的<b>大腳趾</b>和其他腳趾<b>併在一起</b>、朝前面？', 'Which footprint has its <b>big toe</b> lined up <b>beside the other toes</b>, pointing forward?'], opts: [['A 這個', 'Print A'], ['B 這個', 'Print B']], ok: 1,
      why: ['對！雷托利的腳印（B）大腳趾朝前，走路時用它<b>往前推</b>。黑猩猩（A）的大腳趾像大拇指一樣<b>張開</b>，很會抓樹枝。', 'Right! In the Laetoli print (B) the big toe points forward to <b>push off</b> when walking. A chimpanzee’s big toe (A) <b>sticks out</b> like a thumb, great for gripping branches.'],
      no: ['再看看大腳趾：一個像大拇指一樣往旁邊張開，一個和其他腳趾排在一起。', 'Look at the big toes: one sticks out sideways like a thumb, the other lines up with the other toes.'] },
    { spot: 'heel', q: ['腳印哪裡<b>最深</b>？走路時<b>腳跟先著地</b>、用力踩下去。點點看！', 'Where is the footprint <b>deepest</b>? When we walk the <b>heel lands first</b> and presses down. Tap it!'],
      why: ['對！<b>腳跟</b>最深。兩隻腳走路，每一步都是腳跟先著地，再滾到腳尖往前推。', 'Right! The <b>heel</b> is deepest. Walking on two legs, each step lands on the heel, then rolls to the toes to push off.'],
      no: ['顏色越深的地方，踩得越深。再找找看！', 'The darker it is, the deeper the print. Look again!'] },
    { spot: 'arch', q: ['腳印裡，<b>內側中間</b>有一塊比較淺：那是<b>足弓</b>。點點看在哪裡！', 'Inside the print, part of the <b>inner middle</b> is shallow: that is the <b>arch</b>. Tap where it is!'],
      why: ['對！<b>足弓</b>像一座小橋，走路時像彈簧，可以省力。雷托利的腳印已經有足弓了。', 'Right! The <b>arch</b> is like a little bridge that works as a spring when you walk and saves energy. The Laetoli prints already show an arch.'],
      no: ['足弓在腳的<b>大腳趾那一邊</b>、中間的地方，踩得比較淺。', 'The arch is on the <b>big-toe side</b>, in the middle, where the print is shallow.'] },
  ];

  // ---------- 狀態 ----------
  let records = load('kidsci-laetoli-records', []).filter((k) => REC[k]);
  let best = load('kidsci-laetoli-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let detDone = load('kidsci-laetoli-detect', {}); if (typeof detDone !== 'object' || !detDone || Array.isArray(detDone)) detDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const cg = { lv: 0, s: M.start(0), stage: 'ready', keys: { quad: false }, held: { quad: false }, footReq: null, tries: 1, demo: false, auto: false, endT: 0, showRec: null, fresh: null, acc: 0, stars: 0, newBest: false, dispX: 0, kidDisp: -0.6, legPh: 0, camX: 0, flash: 0, judgeT: 0, judge: '', result: '' };
  const fr = { stage: 'detect', r: 0, picked: null, wrong: false, ok: false, m: 0, len: 4, dragging: false, measured: [], t: 3.9, visited: [], quiz: null, auto: false, autoT: 0 };
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-laetoli-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null };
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
    const a = ac(); if (!a || !audio.noise) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.16) => tone('sine', freq, freq * 0.35, 0.2, gain);
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  function thump(foot, q) {
    // 腳步聲：左右腳高低不一樣；在火山灰上悶悶的
    const ash = M.level(cg.lv).id === 'laetoli';
    burst('lowpass', ash ? 500 : 900, 120, 0.12, ash ? 0.22 : 0.16);
    tone('sine', foot === 'L' ? 150 : 125, 60, 0.12, 0.2);
    if (q === 'perfect') tone('triangle', foot === 'L' ? 880 : 990, 1200, 0.12, 0.05, 0.02);
    buzz(q === 'perfect' ? 18 : 10);
  }
  function boing() { tone('square', 300, 900, 0.18, 0.05); tone('sine', 220, 70, 0.5, 0.22, 0.2); burst('lowpass', 700, 80, 0.5, 0.35, 0.2); buzz([40, 30, 120]); }
  function roar() { burst('bandpass', 320, 140, 1.0, 0.5, 0, 2); tone('sawtooth', 110, 60, 0.9, 0.12); buzz([100, 50, 200]); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false;
  const VIEW = { x0: -500, x1: 500, y0: -320, y1: 320 };   // 腳印偵探用的虛擬畫面
  let cam = { s: 1, ox: 0, oy: 0 };
  let U = 80;
  function fit() {
    if (tab === 'walk') {
      U = clamp(Math.min(ch / 3.1, cw / (narrow ? 4.4 : 6)), 50, 160);
      cam = { s: U, ox: cw * (narrow ? 0.36 : 0.34) - cg.camX * U, oy: ch * 0.74 };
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
  function world() { const j = shake > 0 ? 7 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  /** 字（螢幕座標）：會自動留在畫面裡。 */
  function text(str, px, py, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(str).width, lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = cw - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    const x = clamp(px, lo, Math.max(lo, hi));
    if (outline) { ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(str, x, py); }
    ctx.fillStyle = color; ctx.fillText(str, x, py);
  }
  /** 字（世界座標）。 */
  function label(str, x, y, opt = {}) { screen(); text(str, sx(x), sy(y), opt); world(); }
  function floatText(str, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1500); return; }
    if (live.length > 3) live[0].remove();
    const el = document.createElement('span');
    el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 70, ch - 60) + Math.min(2, live.length) * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1500);
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt, g = 1) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'dust') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 0.12 * g; }
      else if (p.kind === 'confetti') { p.vy += 3 * g * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') p.vy += 4 * g * dt;
      else if (p.kind === 'ash') { p.vx += Math.sin(time * 2 + p.rot) * dt * 0.3 * g; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'dust') { ctx.fillStyle = `rgba(${p.col || '214,190,140'},${0.55 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#ffe680'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (p.kind === 'ash') { ctx.globalAlpha = Math.min(1, a * 2) * 0.8; ctx.fillStyle = p.col || '#9aa0a6'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y, k = 1) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 80; i++) { const a = rnd(-Math.PI, 0), v = rnd(2, 6) * k; puff(x + rnd(-0.5, 0.5) * k, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(0.05, 0.1) * k, rnd(1.5, 2.6), cols[i % cols.length]); }
    for (let i = 0; i < 24; i++) { const a = rnd(6.28), v = rnd(1, 3) * k; puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(0.03, 0.05) * k, rnd(0.3, 0.8)); }
  }
  function dust(x, n = 14, col) { for (let i = 0; i < n; i++) puff(x + rnd(-0.4, 0.4), 0.15 - rnd(0, 0.15), rnd(-1.2, 1.2), -rnd(0.1, 0.6), 'dust', rnd(0.03, 0.08), rnd(0.4, 0.9), col); }

  // ---------- 玩法一：站起來走 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  function resetWalk() {
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', endT: 0, demo: false, auto: false, acc: 0, stars: 0, newBest: false, footReq: null, dispX: 0, kidDisp: -0.6, legPh: 0, camX: 0, flash: 0, judgeT: 0, judge: '', result: '' });
    cg.keys = { quad: false }; cg.held = { quad: false }; cg.rolling = [];
    kidPrints = []; kidLast = cg.s.kidX ?? -0.6; kidFoot = 'L';
    parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'walk' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetWalk(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startWalk(demo = false) {
    if (cg.stage === 'walk') return;
    ac(); if (cg.stage !== 'ready') resetWalk();
    cg.demo = !!demo; cg.stage = 'walk'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'walk') return; cg.tries++; resetWalk(); startWalk(); }
  function demo() { if (cg.stage === 'walk') return; resetWalk(); startWalk(true); }
  function foot(f) {
    if (cg.demo || cg.auto) return;
    if (cg.stage === 'ready') { startWalk(); }
    if (cg.stage !== 'walk') return;
    ac(); cg.footReq = f;
  }
  function finish(res) {
    const s = cg.s; cg.endT = 0; cg.result = res;
    cg.keys = { quad: false }; cg.held = { quad: false };
    if (res === 'win') {
      cg.stage = 'win'; cg.stars = M.stars(s, cg.lv);
      confetti(cg.dispX + 0.3, -1.6, 1); ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1560, 0.1), 480);
      floatText(T('走到了！', 'Made it!'), cg.dispX, -1.8, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-laetoli-stars', best); }
        if (lvNow().id === 'carry') unlock('lucy');
        if (lvNow().id === 'laetoli') unlock('siteG');
      }
    } else {
      cg.stage = 'fail';
      if (res === 'lion') { roar(); shake = 0.6; floatText(T('🦁 吼～！快逃！', '🦁 ROAR! Run!'), cg.dispX + 1.5, -1.8, true); }
      else if (res === 'ash') { burst('lowpass', 400, 80, 2.5, 0.5); floatText(T('咳咳咳！', 'Cough cough!'), cg.dispX, -1.8, true); }
      else if (res === 'apart') { tone('triangle', 900, 600, 0.4, 0.08); tone('triangle', 800, 500, 0.5, 0.08, 0.45); floatText(T('哇～等等我！', 'Waaah! Wait for me!'), cg.dispX - 3, -1.5, true); }
      else if (res === 'tired' || res === 'heat') { tone('sine', 500, 150, 0.9, 0.12); floatText(res === 'heat' ? T('🥵 熱昏頭', '🥵 Overheated') : T('😴 呼嚕呼嚕', '😴 Zzz'), cg.dispX, -1.8, true); }
      else if (res === 'hungry') { tone('sawtooth', 90, 60, 0.6, 0.08); tone('sawtooth', 80, 55, 0.6, 0.08, 0.5); floatText(T('咕嚕咕嚕～', 'Rumble rumble~'), cg.dispX + 1, -1.8, true); }
      else { floatText(T('四腳朝天！', 'Legs in the air!'), cg.dispX, -1.8, true); }
      tone('sine', 700, 220, 0.5, 0.12);
    }
    renderPanel();
  }
  function judgeText(j) {
    return { perfect: T('完美！', 'Perfect!'), good: T('好！', 'Good!'), early: T('太早了', 'Too early'), late: T('太晚了', 'Too late'), trip: T('腳打結！', 'Tripped!'), plant: T('停～', 'Stop~'), first: '' }[j] || '';
  }
  function stepWalk(dt) {
    stepParts(dt);
    const lv = cg.lv, l = lvNow();
    if (cg.stage === 'walk') {
      const inp = cg.demo || cg.auto ? M.autopilot(cg.s, lv) : { foot: cg.footReq, quad: cg.held.quad || cg.keys.quad };
      cg.footReq = null;
      cg.acc += dt;
      let first = true;
      while (cg.acc >= DT && cg.stage === 'walk') {
        cg.acc -= DT;
        const before = cg.s;
        cg.s = M.step(cg.s, first ? inp : { ...inp, foot: null }, DT, lv); first = false;
        const s = cg.s;
        if (s.lastT !== before.lastT && s.last) {
          const j = s.last;
          if (j === 'fall') {
            boing(); shake = 0.35; dust(s.x, 22, l.id === 'laetoli' ? '170,170,170' : undefined);
            if (!s.res) floatText(T('哎呀！跌倒了', 'Whoops! A fall'), s.x + 0.8, -1.7, true);
            if (!cg.demo && unlock('baby')) renderPanel();
          } else if (j !== 'first') {
            cg.judge = j; cg.judgeT = 0.7;
            if (j === 'trip') { tone('square', 420, 200, 0.15, 0.06); buzz(60); }
            else if (j === 'plant') { tone('triangle', 520, 380, 0.2, 0.05); }
            else if (j === 'early' || j === 'late') thump(s.foot, j);
            else thump(s.foot, j);
            if (j === 'perfect') { cg.flash = 0.25; for (let i = 0; i < 6; i++) puff(s.x + 0.2, -0.05, rnd(-0.6, 0.6), -rnd(0.3, 1), 'spark', rnd(0.02, 0.04), 0.5, '#ffe680'); }
          } else thump(s.foot, 'good');
          if (j !== 'plant' && j !== 'trip' && j !== 'fall') dust(s.x + 0.1, 4, l.id === 'laetoli' ? '160,160,160' : undefined);
          if (j !== 'first' && j !== 'fall') renderStageHints();
        }
        if (s.carry > before.carry) { ding(); floatText(T('🍈 撿到果子！', '🍈 Got a fruit!'), s.x, -1.8); }
        if (s.dropped > before.dropped) { tone('sine', 600, 200, 0.3, 0.1); floatText(T('果子掉了！', 'Fruit dropped!'), s.x, -1.4); for (let k = 0; k < s.dropped - before.dropped; k++) cg.rolling.push({ x: s.x + 0.2, y: -0.9, vx: -rnd(0.8, 1.6), vy: -1.5, life: 1.6 }); }
        if (s.quad && !before.quad) { tone('triangle', 260, 200, 0.12, 0.06); }
        if (l.lion) { const ph = M.lionPhase(s.t), ph0 = M.lionPhase(before.t); if (ph !== ph0 && !s.quad) { if (ph === 'warn') { tone('sine', 1200, 1100, 0.12, 0.05); } if (ph === 'look') { burst('bandpass', 260, 200, 0.5, 0.15, 0, 3); } } }
        if (s.res) { finish(s.res); break; }
      }
      if (l.kid && cg.stage === 'walk' && Math.random() < dt * 6) puff(cg.dispX + rnd(-8, 8), -rnd(2.5, 3.6), rnd(-0.1, 0.1), rnd(1.2, 2.2), 'ash', rnd(0.008, 0.016), 1.2, 'rgba(200,210,225,.9)'); // 毛毛雨
    } else if (cg.stage === 'fail' || cg.stage === 'win') cg.endT += dt;
    // 畫面上的位置平順地跟上
    const k = reduce ? 1 : Math.min(1, dt * 12);
    cg.dispX += (cg.s.x - cg.dispX) * k;
    if (cg.s.kidX !== null) cg.kidDisp += (cg.s.kidX - cg.kidDisp) * k;
    cg.legPh += (cg.s.steps * Math.PI - cg.legPh) * Math.min(1, dt * 14);
    let camT = cg.dispX;
    if (cg.stage === 'win' && lvNow().id === 'laetoli' && cg.endT > 4.6) camT = lvNow().len / 2;
    cg.camX += (camT - cg.camX) * (reduce ? 1 : Math.min(1, dt * 5));
    cg.judgeT = Math.max(0, cg.judgeT - dt); cg.flash = Math.max(0, cg.flash - dt);
    for (let i = cg.rolling.length - 1; i >= 0; i--) { const r = cg.rolling[i]; r.life -= dt; r.vy += 9 * dt; r.x += r.vx * dt; r.y = Math.min(-0.08, r.y + r.vy * dt); if (r.life <= 0) cg.rolling.splice(i, 1); }
    updateWalk();
  }
  cg.rolling = [];

  // ---------- 畫：草原 ----------
  const TREES = Array.from({ length: 40 }, (_, i) => ({ x: i * 7.3 - 20 + ((i * 37) % 5), s: 0.7 + ((i * 13) % 7) / 10, far: i % 3 === 0 }));
  function acacia(x, y, s, col = '#3f5a2a', trunk = '#5a4026') {
    ctx.strokeStyle = trunk; ctx.lineWidth = 0.09 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.05 * s, y - 1.2 * s); ctx.moveTo(x + 0.03 * s, y - 0.8 * s); ctx.lineTo(x - 0.45 * s, y - 1.5 * s); ctx.moveTo(x + 0.05 * s, y - 1.1 * s); ctx.lineTo(x + 0.55 * s, y - 1.6 * s); ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(x + 0.05 * s, y - 1.7 * s, 1.15 * s, 0.26 * s, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x - 0.4 * s, y - 1.6 * s, 0.6 * s, 0.18 * s, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + 0.6 * s, y - 1.62 * s, 0.55 * s, 0.17 * s, 0, 0, 7); ctx.fill();
  }
  function scenery() {
    const l = lvNow(), ash = l.id === 'laetoli', sun = l.id === 'sun', camX = cg.camX;
    screen();
    // 天空
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    if (ash) { g.addColorStop(0, '#6d7684'); g.addColorStop(0.6, '#a9adb2'); g.addColorStop(1, '#c9c6bf'); }
    else if (sun) { g.addColorStop(0, '#5fb6f0'); g.addColorStop(0.6, '#bfe3f2'); g.addColorStop(1, '#fbe7b8'); }
    else { g.addColorStop(0, '#72b7e8'); g.addColorStop(0.6, '#bfe0ee'); g.addColorStop(1, '#f2e2b4'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    if (sun) { // 正頭頂的太陽
      const r = Math.min(cw, ch) * 0.09, x = cw * 0.6, y = ch * 0.1;
      const sg = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 3); sg.addColorStop(0, 'rgba(255,250,210,1)'); sg.addColorStop(0.3, 'rgba(255,230,140,.6)'); sg.addColorStop(1, 'rgba(255,230,140,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
    // 遠山（雷托利：薩迪曼火山在冒煙）
    const base = ch * 0.74 - U * 0.9, off = camX * U * 0.15;
    ctx.fillStyle = ash ? '#7c7f86' : '#8fa6b8';
    ctx.beginPath(); ctx.moveTo(0, base + 40); for (let x = 0; x <= cw + 20; x += 20) ctx.lineTo(x, base - 24 - 18 * Math.sin((x + off) * 0.01) - 10 * Math.sin((x + off) * 0.027)); ctx.lineTo(cw, ch); ctx.lineTo(0, ch); ctx.fill();
    if (ash) {
      const vx = cw * 0.82 - (camX * U * 0.06) % (cw * 2), vy = base - 30, w = Math.min(cw * 0.35, 260);
      ctx.fillStyle = '#5d5a5c'; ctx.beginPath(); ctx.moveTo(vx - w, vy + 40); ctx.lineTo(vx - w * 0.12, vy - w * 0.42); ctx.lineTo(vx + w * 0.12, vy - w * 0.42); ctx.lineTo(vx + w, vy + 40); ctx.fill();
      for (let i = 0; i < 6; i++) { const t = (time * 0.08 + i / 6) % 1; ctx.fillStyle = `rgba(90,90,96,${0.5 * (1 - t)})`; ctx.beginPath(); ctx.arc(vx - w * 0.3 * t + 8 * Math.sin(i), vy - w * 0.45 - t * w * 0.7, 14 + t * w * 0.35, 0, 7); ctx.fill(); }
      text(T('薩迪曼火山', 'Sadiman volcano'), vx, vy + 10, { size: narrow ? 10.5 : 12, color: '#eee' });
    }
    world();
    // 遠方的樹（視差）
    for (const t of TREES) if (t.far) { const x = t.x + camX * 0.45; if (Math.abs(x - camX) < 14) { ctx.globalAlpha = 0.55; acacia(x, -0.55, t.s * 0.55, ash ? '#59604f' : '#5d7a43', '#6b5a44'); ctx.globalAlpha = 1; } }
    // 地面
    const gy = 0, x0 = camX - 12, x1 = camX + 16;
    const gg = ctx.createLinearGradient(0, -0.6, 0, 3);
    if (ash) { gg.addColorStop(0, '#8d8c88'); gg.addColorStop(0.3, '#7a7975'); gg.addColorStop(1, '#5f5e5b'); }
    else { gg.addColorStop(0, '#c9a95e'); gg.addColorStop(0.3, '#b8954c'); gg.addColorStop(1, '#8f6f35'); }
    ctx.fillStyle = gg; ctx.fillRect(x0, gy - 0.55, x1 - x0, 4);
    // 小草
    if (!ash) { ctx.strokeStyle = 'rgba(120,96,40,.6)'; ctx.lineWidth = 0.025; for (let x = Math.floor(x0); x < x1; x += 0.37) { const h = 0.08 + ((x * 100) % 7) / 60; ctx.beginPath(); ctx.moveTo(x, -0.5); ctx.lineTo(x + 0.03, -0.5 - h); ctx.stroke(); } }
    else { ctx.fillStyle = 'rgba(255,255,255,.05)'; for (let x = Math.floor(x0); x < x1; x += 0.9) ctx.fillRect(x, 0.6 + Math.sin(x) * 0.2, 0.5, 0.02); }
    // 近的樹（場景，有樹蔭的是第 4 關的休息點）
    for (const t of TREES) if (!t.far) { const x = t.x; if (x > x0 - 2 && x < x1 + 2 && !(l.shade || []).some(([a, b]) => Math.abs(x - (a + b) / 2) < 4)) { if (ash && x > 1 && x < l.len - 1) continue; acacia(x, -0.5, t.s * 0.8, ash ? '#4f5946' : '#4b6a33'); } }
    if (l.shade) for (const [a, b] of l.shade) {
      const m = (a + b) / 2;
      ctx.fillStyle = 'rgba(40,50,20,.35)'; ctx.beginPath(); ctx.ellipse(m, 0.2, (b - a) / 2 + 0.3, 0.42, 0, 0, 7); ctx.fill();
      acacia(m, -0.4, 1.05, '#36592a');
      label(T('🌳 樹蔭', '🌳 Shade'), m, -2.35, { size: narrow ? 11 : 13, color: '#e8ffd8' });
    }
    // 終點
    const E = l.len;
    if (E > x0 && E < x1 + 3) {
      ctx.fillStyle = '#ff8a3d'; ctx.fillRect(E - 0.02, -1.6, 0.05, 1.6);
      ctx.beginPath(); ctx.moveTo(E + 0.03, -1.6); ctx.lineTo(E + 0.5, -1.45); ctx.lineTo(E + 0.03, -1.3); ctx.fill();
      const goal = { walk: ['🌳 樹林', '🌳 Woods'], carry: ['🏕️ 家人', '🏕️ Family'], lion: ['🌳 大樹', '🌳 Big tree'], sun: ['💧 水塘', '💧 Waterhole'], laetoli: ['🌳 對面的樹林', '🌳 Far woods'] }[l.id];
      if (l.id === 'sun') { ctx.fillStyle = '#4fa7d8'; ctx.beginPath(); ctx.ellipse(E + 1.6, 0.15, 1.3, 0.28, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(E + 1, 0.1, 0.6, 0.03); }
      if (l.id === 'carry') { hominin(E + 1.3, 0, { scale: 0.95, pose: cg.stage === 'win' ? 'cheer' : 'stand', face: -1, fur: '#6a4a2c' }); hominin(E + 2.0, 0, { scale: 0.7, pose: cg.stage === 'win' ? 'cheer' : 'stand', face: -1, fur: '#7d5a37' }); if (cg.stage !== 'win') label(T('肚子餓～', 'Hungry~'), E + 1.6, -1.75, { size: narrow ? 11 : 12.5, color: '#fff3d6' }); }
      else if (l.id !== 'sun') acacia(E + 1.6, -0.45, 1.1, ash ? '#4f5946' : '#4b6a33');
      label(L(goal), E + 0.4, -1.85, { size: narrow ? 12 : 14, color: '#fff' });
    }
  }
  /** 腳印（在地上，壓扁的橢圓）。q：perfect/good 清楚、early/late 歪歪的、fall 一大片、hand 指節印。 */
  function printAt(x, lane, foot, q, deep = 1, scale = 1) {
    const y = lane + (foot === 'L' ? -0.05 : 0.05) * scale;
    ctx.fillStyle = `rgba(40,30,20,${0.32 * deep})`;
    if (q === 'fall') { ctx.beginPath(); ctx.ellipse(x, y + 0.02, 0.45 * scale, 0.1 * scale, 0, 0, 7); ctx.fill(); return; }
    if (q === 'quad' || foot === 'hand') { ctx.beginPath(); ctx.ellipse(x, y, 0.1 * scale, 0.03 * scale, 0, 0, 7); ctx.fill(); for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x + 0.18 * scale + k * 0.04 * scale, y - 0.01 + k * 0.012, 0.018 * scale, 0, 7); ctx.fill(); } return; }
    const tilt = q === 'early' || q === 'late' || q === 'trip' ? 0.35 : 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt * (foot === 'L' ? -1 : 1) * 0.3);
    ctx.beginPath(); ctx.ellipse(0, 0, 0.12 * scale, 0.035 * scale, 0, 0, 7); ctx.fill();     // 腳掌
    ctx.beginPath(); ctx.arc(0.13 * scale, -0.005, 0.022 * scale, 0, 7); ctx.fill();             // 大腳趾
    ctx.restore();
  }
  /** 南方古猿（側面，臉朝右）。(x, y) 是腳底中間；pose：walk/stand/quad/fall/cheer/sit/sleep/run/cry。 */
  function hominin(x, y, o = {}) {
    const k = o.scale || 1, pose = o.pose || 'stand', face = o.face || 1, fur = o.fur || '#7a5230', skin = '#c9a07a';
    const ph = o.ph || 0, lean = o.lean || 0, wob = o.wob || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(k * face, k);
    const limb = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.stroke(); };
    const head = (hx, hy, mood) => {
      ctx.fillStyle = fur; ctx.beginPath(); ctx.arc(hx, hy, 0.13, 0, 7); ctx.fill();
      ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(hx + 0.08, hy + 0.03, 0.08, 0.07, 0, 0, 7); ctx.fill();   // 往前凸的臉
      ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.arc(hx + 0.07, hy - 0.02, 0.016, 0, 7); ctx.fill();
      ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 0.014; ctx.beginPath(); ctx.moveTo(hx + 0.04, hy - 0.055); ctx.lineTo(hx + 0.11, hy - 0.05); ctx.stroke();  // 眉骨
      ctx.beginPath();
      if (mood === 'happy') ctx.arc(hx + 0.1, hy + 0.04, 0.03, 0.2, Math.PI - 0.2);
      else if (mood === 'oh') ctx.ellipse(hx + 0.12, hy + 0.06, 0.018, 0.025, 0, 0, 7);
      else if (mood === 'sad') ctx.arc(hx + 0.1, hy + 0.09, 0.03, Math.PI + 0.3, -0.3);
      else { ctx.moveTo(hx + 0.08, hy + 0.06); ctx.lineTo(hx + 0.14, hy + 0.055); }
      ctx.stroke();
    };
    if (pose === 'quad') {
      // 四腳走：身體橫的，用指節撐地
      const s1 = Math.sin(ph), s2 = Math.sin(ph + Math.PI);
      limb([-0.25, -0.62, -0.3 + 0.08 * s1, -0.32, -0.25 + 0.12 * s1, 0], fur, 0.1);
      limb([-0.25, -0.62, -0.22 + 0.08 * s2, -0.32, -0.2 + 0.12 * s2, 0], fur, 0.1);
      ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(-0.02, -0.72, 0.34, 0.17, -0.25, 0, 7); ctx.fill();
      limb([0.22, -0.8, 0.3 + 0.08 * s2, -0.42, 0.32 + 0.1 * s2, -0.03], fur, 0.085);
      limb([0.2, -0.8, 0.24 + 0.08 * s1, -0.42, 0.26 + 0.1 * s1, -0.03], fur, 0.085);
      ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0.32 + 0.1 * s2, -0.03, 0.035, 0, 7); ctx.arc(0.26 + 0.1 * s1, -0.03, 0.035, 0, 7); ctx.fill();
      head(0.38, -0.92, o.mood);
      ctx.restore(); return;
    }
    if (pose === 'fall' || pose === 'sleep') {
      // 四腳朝天（跌倒）／躺著睡覺
      const kick = pose === 'fall' ? Math.sin(time * 14) * 0.08 : 0;
      ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(0, -0.17, 0.4, 0.15, 0, 0, 7); ctx.fill();
      if (pose === 'fall') { limb([-0.3, -0.2, -0.45, -0.55 + kick, -0.4, -0.8], fur, 0.1); limb([-0.25, -0.2, -0.3, -0.6 - kick, -0.2, -0.82], fur, 0.1); limb([0.2, -0.25, 0.25, -0.6 + kick, 0.35, -0.75], fur, 0.08); limb([0.25, -0.22, 0.42, -0.5 - kick, 0.55, -0.6], fur, 0.08); }
      else { limb([-0.3, -0.14, -0.7, -0.08, -0.85, -0.05], fur, 0.1); limb([0.2, -0.2, 0.0, -0.05], fur, 0.08); }
      head(0.48, -0.2, pose === 'fall' ? 'oh' : 'flat');
      if (pose === 'fall') for (let i = 0; i < 3; i++) { const a = time * 4 + i * 2.1; ctx.fillStyle = '#ffd34d'; ctx.font = `0.14px ${FONT}`; ctx.fillText('★', 0.48 + Math.cos(a) * 0.22 - 0.05, -0.45 + Math.sin(a) * 0.06); }
      ctx.restore(); return;
    }
    if (pose === 'sit') {
      ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(0, -0.45, 0.17, 0.3, 0, 0, 7); ctx.fill();
      limb([0, -0.2, 0.35, -0.22, 0.4, 0], fur, 0.1); limb([-0.02, -0.18, 0.3, -0.12, 0.35, 0], fur, 0.1);
      limb([0.05, -0.62, 0.2, -0.4, 0.3, -0.3], fur, 0.08);
      head(0.05, -0.85, o.mood || 'sad');
      ctx.restore(); return;
    }
    // 兩腳站或走：身體往前傾（控制好的跌倒），搖晃太多會揮手
    ctx.rotate(lean * 0.22 + (wob > 0.35 && !reduce ? Math.sin(time * 18) * 0.06 * wob : 0));
    const sw = pose === 'walk' || pose === 'run' ? Math.sin(ph) : 0, amp = pose === 'run' ? 0.5 : 0.32;
    const legs = [sw, -sw];
    for (let i = 0; i < 2; i++) { const a = legs[i] * amp; const kx = Math.sin(a) * 0.3, fx = Math.sin(a) * 0.58; limb([0, -0.6, kx + 0.03, -0.3, fx, -0.02], i ? '#6a4628' : fur, 0.11); ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(fx + 0.06, -0.02, 0.09, 0.03, 0, 0, 7); ctx.fill(); }
    // 身體
    ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(0.02, -0.82, 0.16, 0.27, 0.05, 0, 7); ctx.fill();
    ctx.fillStyle = '#a07650'; ctx.beginPath(); ctx.ellipse(0.08, -0.82, 0.07, 0.18, 0.05, 0, 7); ctx.fill();
    // 手：抱果子、揮手、擺動
    const carry = o.carry || 0;
    if (pose === 'cheer') { limb([0.02, -1.0, -0.15, -1.25, -0.1, -1.45], fur, 0.075); limb([0.04, -1.0, 0.25, -1.22, 0.24, -1.42], fur, 0.075); }
    else if (carry > 0 || o.hold) {
      limb([0.02, -0.98, 0.12, -0.75, 0.3, -0.8], fur, 0.075); limb([0.04, -0.98, 0.18, -0.72, 0.33, -0.76], '#6a4628', 0.075);
      const fc = ['#ff8a3d', '#ffb347', '#e2542a'];
      for (let i = 0; i < carry; i++) { ctx.fillStyle = fc[i % 3]; ctx.beginPath(); ctx.arc(0.3 - (i % 2) * 0.08, -0.86 - Math.floor(i / 2) * 0.1 - (i % 2) * 0.03, 0.07, 0, 7); ctx.fill(); ctx.fillStyle = '#4b6a33'; ctx.fillRect(0.3 - (i % 2) * 0.08, -0.95 - Math.floor(i / 2) * 0.1 - (i % 2) * 0.03, 0.02, 0.04); }
    } else if (wob > 0.35 && !reduce) {
      const f = Math.sin(time * 16); limb([0.02, -1.0, -0.2, -1.1 + 0.15 * f, -0.38, -1.25 - 0.15 * f], fur, 0.075); limb([0.04, -1.0, 0.28, -1.12 - 0.15 * f, 0.45, -1.2 + 0.15 * f], fur, 0.075);
    } else {
      const a = -sw * 0.35; limb([0.02, -1.0, Math.sin(a) * 0.25, -0.72, Math.sin(a) * 0.4, -0.48], fur, 0.075); limb([0.04, -1.0, -Math.sin(a) * 0.25, -0.72, -Math.sin(a) * 0.4, -0.48], '#6a4628', 0.075);
    }
    head(0.06, -1.16, o.mood);
    if (o.cry) { ctx.fillStyle = '#8fd0ff'; ctx.beginPath(); ctx.ellipse(0.1, -1.1 + ((time * 1.5) % 1) * 0.2, 0.02, 0.03, 0, 0, 7); ctx.fill(); }
    if (o.hot) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 0.02; for (let i = 0; i < 3; i++) { const t = (time * 0.8 + i / 3) % 1; ctx.beginPath(); ctx.moveTo(-0.05 + i * 0.08, -1.35 - t * 0.4); ctx.quadraticCurveTo(0.02 + i * 0.08, -1.42 - t * 0.4, -0.05 + i * 0.08, -1.5 - t * 0.4); ctx.stroke(); } }
    ctx.restore();
  }
  const lionX = () => cg.camX + (narrow ? 2.1 : 3.4) + 0.15 * Math.sin(time * 0.4);   // 獅子在草裡跟著你走
  function lion(x, phase, seen, pounce) {
    // 獅子躲在後面的草裡：低頭只露出耳朵；豎耳朵；轉頭看（眼睛發光）
    const y = -0.62, up = pounce ? 0.55 : phase === 'look' ? 0.38 : phase === 'warn' ? 0.22 : 0.08;
    ctx.save(); ctx.translate(x - (pounce ? pounce * (x - cg.dispX + cg.endT * 3 - 0.4) * 0.8 : 0), y - (pounce ? Math.sin(pounce * Math.PI) * 0.4 : 0));
    ctx.fillStyle = '#c98b3a'; ctx.beginPath(); ctx.ellipse(0.2, 0.05, 0.6, 0.25, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7a4a1e'; ctx.beginPath(); ctx.arc(-0.25, -up + 0.1, 0.3, 0, 7); ctx.fill();   // 鬃毛
    ctx.fillStyle = '#d9a050'; ctx.beginPath(); ctx.arc(-0.27, -up + 0.12, 0.19, 0, 7); ctx.fill();
    ctx.fillStyle = '#c98b3a'; for (const dx of [-0.42, -0.12]) { ctx.beginPath(); ctx.arc(dx, -up - 0.15 - (phase !== 'idle' ? 0.05 : 0), 0.07, 0, 7); ctx.fill(); }
    if (phase === 'look' || pounce) { ctx.fillStyle = '#ffef5a'; ctx.beginPath(); ctx.arc(-0.34, -up + 0.08, 0.035, 0, 7); ctx.arc(-0.2, -up + 0.08, 0.035, 0, 7); ctx.fill(); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(-0.35, -up + 0.08, 0.015, 0, 7); ctx.arc(-0.21, -up + 0.08, 0.015, 0, 7); ctx.fill(); }
    else { ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(-0.37, -up + 0.08); ctx.lineTo(-0.31, -up + 0.08); ctx.moveTo(-0.23, -up + 0.08); ctx.lineTo(-0.17, -up + 0.08); ctx.stroke(); }
    ctx.fillStyle = '#4a2a12'; ctx.beginPath(); ctx.arc(-0.27, -up + 0.18, 0.03, 0, 7); ctx.fill();
    ctx.restore();
    if (seen && phase === 'warn') label('❗', x - 0.3, y - up - 0.5, { size: narrow ? 22 : 28, color: '#ffd34d' });
    if (seen && phase === 'look') label('👀', x - 0.3, y - up - 0.5, { size: narrow ? 22 : 28 });
  }
  function tallGrass(x0, x1, h, front) {
    // 高高的草：前面一排會擋住四腳走的人的眼睛
    ctx.strokeStyle = front ? '#b58f3a' : '#c9a24b'; ctx.lineWidth = front ? 0.05 : 0.04; ctx.lineCap = 'round';
    for (let x = Math.floor(x0 * 4) / 4; x < x1; x += front ? 0.13 : 0.16) {
      const hh = h * (0.8 + 0.25 * Math.abs(Math.sin(x * 7.3))), bend = Math.sin(time * 1.5 + x) * 0.06;
      const base = front ? 0.45 : -0.5;
      ctx.beginPath(); ctx.moveTo(x, base); ctx.quadraticCurveTo(x + bend, base - hh * 0.6, x + bend * 2 + 0.05, base - hh); ctx.stroke();
    }
  }
  function drawWalk() {
    const s = cg.s, l = lvNow(), x = cg.dispX;
    scenery();
    // 腳印
    const ash = l.id === 'laetoli';
    const view0 = cg.camX - 12, view1 = cg.camX + 14;
    const fossil = cg.stage === 'win' && ash && cg.endT > 4.6;
    if (!fossil) {
      for (const p of s.prints) if (p.x > view0 && p.x < view1) printAt(p.x, 0.18, p.foot, p.q, ash ? 1.6 : 0.8);
      if (ash) for (const p of kidPrints) if (p.x > view0 && p.x < view1) printAt(p.x, 0.42, p.foot, 'good', 1.5, 0.78);
    }
    // 果子
    if (l.fruit) l.fruit.forEach((fx, k) => { if (s.fruit[k]) { const b = Math.abs(Math.sin(time * 3 + k)) * 0.06; ctx.fillStyle = 'rgba(40,30,10,.25)'; ctx.beginPath(); ctx.ellipse(fx, 0.12, 0.14, 0.04, 0, 0, 7); ctx.fill(); if (sx(fx) > -30 && sx(fx) < cw + 30) label('🍈', fx, 0 - b, { size: Math.round(U * 0.28), outline: null }); } });
    for (const r of cg.rolling) label('🍈', r.x, r.y, { size: Math.round(U * 0.22), outline: null });
    // 獅子和後面的草
    const seen = !s.quad;
    if (l.grass) {
      tallGrass(view0, view1, 1.0, false);
      const ph = M.lionPhase(s.t), pounce = cg.stage === 'fail' && cg.result === 'lion' ? Math.min(1, cg.endT / 0.6) : 0;
      const lx = lionX();
      if (seen || pounce) lion(lx, ph, seen, pounce);
      else label('❓', lx - 0.3, -1.3, { size: narrow ? 22 : 28, color: '#fff3d6' });
      ctx.fillStyle = 'rgba(181,143,58,.55)'; ctx.fillRect(view0, -0.95, view1 - view0, 0.5);   // 草叢
      tallGrass(view0, view1, 0.6, false);
    }
    // 第 5 關：小的那一個
    if (ash && cg.s.kidX !== null && !fossil) {
      const gap = s.x - s.kidX, kp = cg.stage === 'fail' && cg.result === 'apart' ? 'sit' : cg.stage === 'win' ? 'cheer' : Math.abs(cg.s.kidX - cg.kidDisp) > 0.01 || (cg.stage === 'walk' && gap > 0.5) ? 'walk' : 'stand';
      hominin(cg.kidDisp, 0.42, { scale: 0.78, pose: kp, ph: cg.kidDisp * 6, fur: '#8a6040', mood: kp === 'sit' ? 'sad' : gap > M.KID_WAIT ? 'oh' : 'happy', cry: kp === 'sit' });
      if (cg.stage === 'walk' && gap > M.KID_WAIT) label(T('等等我！', 'Wait for me!'), cg.kidDisp, -0.95, { size: narrow ? 13 : 15, color: '#fff3d6' });
    }
    // 主角
    if (!fossil) {
      let pose = s.quad ? 'quad' : s.fallT > 0 ? 'fall' : s.phase === 'stride' || Math.abs(cg.s.x - cg.dispX) > 0.02 ? 'walk' : 'stand';
      let px = x, mood = s.wobble > 60 ? 'oh' : 'flat', hot = l.heat && s.heat > 70, face = 1;
      if (cg.stage === 'win') { pose = 'cheer'; mood = 'happy'; }
      if (cg.stage === 'fail') {
        const r = cg.result;
        if (r === 'lion') { pose = 'run'; face = -1; px = x - cg.endT * 3; mood = 'oh'; }
        else if (r === 'heat') { pose = 'sit'; hot = true; }
        else if (r === 'tired') pose = 'sleep';
        else if (r === 'hungry') { pose = 'stand'; mood = 'sad'; }
        else if (r === 'apart') { pose = 'stand'; face = -1; mood = 'oh'; }
        else if (r === 'ash') { pose = 'sit'; mood = 'oh'; }
        else pose = 'fall';
      }
      if (cg.stage === 'ready' && l.kid) mood = 'happy';
      const ph = pose === 'run' ? time * 16 : pose === 'quad' ? s.x * 5 : cg.legPh;
      hominin(px, 0.18, { pose, ph, lean: pose === 'walk' ? s.lean : 0, wob: s.wobble / 100, carry: s.carry, mood, hot, face });
      if (cg.stage === 'fail' && cg.result === 'tired') label('Z z z', px + 0.5, -0.9 - 0.1 * Math.sin(time * 2), { size: narrow ? 14 : 18, color: '#eaf4ff' });
    }
    // 前面的高草：四腳走的時候擋住眼睛
    if (l.grass) tallGrass(view0, view1, s.quad ? 1.25 : 0.55, true);
    // 第 5 關：灰雲從後面飄過來
    if (ash && !fossil) {
      const lim = l.limit, front = -10 + (Math.min(s.t, lim) / lim) * (l.len + 10), cover = cg.stage === 'fail' && cg.result === 'ash' ? Math.min(1, cg.endT / 1.2) : 0;
      for (let i = 0; i < 9; i++) { const cx = front - 1.6 - (i % 3) * 1.4, cy = -2.2 - Math.floor(i / 3) * 0.6 + Math.sin(time + i) * 0.1; ctx.fillStyle = `rgba(70,70,76,${0.75})`; ctx.beginPath(); ctx.arc(cx + cover * 6, cy + cover * 1.5, 0.8 + (i % 2) * 0.3 + cover, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(80,80,86,.35)'; ctx.fillRect(front - 30 + cover * 6, -4, 29.2, 4.6);
      if (cg.stage === 'walk' && Math.random() < 0.5) puff(front - rnd(0, 3), -rnd(1, 2.4), rnd(0.2, 0.6), rnd(0.4, 1), 'ash', rnd(0.02, 0.04), 1.5, '#6c6c70');
      if (cover > 0) { screen(); ctx.fillStyle = `rgba(110,110,115,${0.55 * cover})`; ctx.fillRect(0, 0, cw, ch); world(); }
    }
    if (cg.stage === 'win' && ash && !fossil && cg.endT > 1.4) {
      const t = cg.endT;
      screen();
      if (t < 3) { ctx.fillStyle = `rgba(255,236,170,${0.25 * Math.min(1, (t - 1.4) / 0.5)})`; ctx.fillRect(0, 0, cw, ch); text(T('☀️ 太陽把濕濕的火山灰曬硬了', '☀️ The sun bakes the damp ash hard'), cw / 2, ch * 0.32, { size: narrow ? 15 : 20, color: '#fff3d6' }); }
      else { const k = clamp((t - 3) / 1.4, 0, 1); ctx.fillStyle = `rgba(120,120,126,${0.85 * k})`; ctx.fillRect(0, ch * (1 - k), cw, ch * k); text(T('🌋 新的火山灰蓋上去，把腳印藏起來', '🌋 New ash falls and covers the prints'), cw / 2, ch * 0.32, { size: narrow ? 15 : 20, color: '#fff3d6' }); }
      world();
      if (t > 3 && Math.random() < 0.8) puff(cg.camX + rnd(-6, 8), -3, rnd(-0.2, 0.2), rnd(1.5, 2.5), 'ash', rnd(0.02, 0.05), 1.6, '#77777c');
    }
    drawParts();
    if (fossil) drawFossil();
    hud();
  }
  // 小的那一個的腳印（畫面用：小的每走 0.33 公尺換一隻腳）
  let kidPrints = [], kidLast = -0.6, kidFoot = 'L';
  function trackKid() {
    if (!lvNow().kid) return;
    if (cg.s.kidX === null) return;
    while (cg.s.kidX - kidLast >= 0.33) { kidLast += 0.33; kidFoot = kidFoot === 'L' ? 'R' : 'L'; kidPrints.push({ x: kidLast, foot: kidFoot }); }
  }
  /** 第 5 關過關：366 萬年後，腳印變成化石。 */
  function drawFossil() {
    const t = cg.endT - 4.6, a = clamp(t / 0.8, 0, 1), l = lvNow();
    screen();
    ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#3b2d22'); g.addColorStop(1, '#6b5640');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 整條路線縮到畫面裡
    const pad = narrow ? 18 : 40, w = cw - pad * 2, k = w / l.len, y0 = ch * 0.55;
    ctx.fillStyle = '#9c8466'; ctx.beginPath(); ctx.roundRect(pad - 10, y0 - ch * 0.17, w + 20, ch * 0.34, 18); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 40; i++) ctx.fillRect(pad + ((i * 97) % w), y0 - ch * 0.15 + ((i * 53) % (ch * 0.3)), 6, 2);
    const reveal = clamp((t - 0.6) / 2.2, 0, 1);
    const pr = (px, py, s, foot) => { if (px > pad + w * reveal) return; ctx.save(); ctx.translate(px, py); ctx.rotate(-Math.PI / 2 + (foot === 'L' ? -0.05 : 0.05)); ctx.fillStyle = '#3e3022'; ctx.beginPath(); ctx.ellipse(0, s * 0.1, s * 0.36, s * 0.75, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(0, -s * 0.62, s * 0.3, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(-s * 0.22 * (foot === 'L' ? 1 : -1), -s * 0.98, s * 0.13, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,230,190,.25)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); };
    const big = clamp(k * 0.34, 6, 15);
    for (const p of cg.s.prints) if (p.foot === 'L' || p.foot === 'R') pr(pad + p.x * k, y0 - ch * 0.06 + (p.foot === 'L' ? -big * 0.5 : big * 0.5), big, p.foot);
    for (const p of kidPrints) pr(pad + p.x * k, y0 + ch * 0.08 + (p.foot === 'L' ? -big * 0.4 : big * 0.4), big * 0.8, p.foot);
    ctx.globalAlpha = 1;
    if (!narrow) { text(T('大的', 'Big'), pad + 4, y0 - ch * 0.06, { size: 12, color: '#ffe8c2', align: 'left' }); text(T('小的', 'Small'), pad + 4, y0 + ch * 0.08, { size: 12, color: '#ffe8c2', align: 'left' }); }
    text(T('366 萬年後⋯⋯', '3.66 million years later…'), cw / 2, ch * 0.16, { size: narrow ? 18 : 26, color: '#ffe8c2' });
    if (t > 1.6) text(T('火山灰變成石頭，腳印變成化石！', 'The ash turned to rock and the prints became fossils!'), cw / 2, ch * 0.16 + (narrow ? 26 : 34), { size: narrow ? 12.5 : 16, color: '#fff' });
    if (t > 2.8) text(T('真的 G 地點：將近 27 公尺、大約 70 個腳印', 'The real Site G: almost 27 m, about 70 footprints'), cw / 2, y0 + ch * 0.24, { size: narrow ? 12 : 15, color: '#ffd9a8' });
    world();
  }
  /** 畫面上的資訊：節奏條、平衡、體力、熱、果子、跌倒次數、進度。 */
  function hud() {
    screen();
    const s = cg.s, l = lvNow();
    if (cg.stage === 'win' && l.id === 'laetoli' && cg.endT > 4.6) { world(); return; }
    // 上面：關卡名稱
    text(`${LEVEL_TEXT[l.id].ico} ${T(`第 ${cg.lv + 1} 關：`, `Level ${cg.lv + 1}: `)}${L(LEVEL_TEXT[l.id].name)}`, cw / 2, 18, { size: narrow ? 13.5 : 15 });
    text(cg.demo || cg.auto ? T('👀 隊長示範', '👀 Captain demo') : T(`第 ${cg.tries} 次`, `Try ${cg.tries}`), cw / 2, 38, { size: 12, color: '#fff3d6' });
    // 進度
    const px0 = narrow ? 64 : 90, px1 = cw - (narrow ? 64 : 90), py = 56;
    ctx.fillStyle = 'rgba(7,14,28,.55)'; ctx.beginPath(); ctx.roundRect(px0 - 6, py - 7, px1 - px0 + 12, 14, 7); ctx.fill();
    const fx = (v) => mix(px0, px1, clamp(v / l.len, 0, 1));
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.roundRect(px0, py - 3, Math.max(2, fx(s.x) - px0), 6, 3); ctx.fill();
    ctx.font = `${narrow ? 11 : 13}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (l.fruit) l.fruit.forEach((f, k) => { if (s.fruit[k]) ctx.fillText('🍈', fx(f), py); });
    if (l.shade) for (const [a, b] of l.shade) ctx.fillText('🌳', fx((a + b) / 2), py);
    ctx.fillText('🏁', px1 + 2, py);
    if (l.kid && s.kidX !== null) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(fx(s.kidX), py, 4, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(fx(s.x), py, 6, 0, 7); ctx.fill(); ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 2; ctx.stroke();
    // 左上：平衡（搖晃）、跌倒次數、體力、熱
    const bx = 8, w = narrow ? 96 : 124;
    let by = 72;
    const bar = (name, v, col, warn) => {
      ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(bx, by, w, 34, 9); ctx.fill();
      ctx.font = `700 ${narrow ? 11 : 12}px ${FONT}`; ctx.textAlign = 'left'; ctx.fillStyle = warn ? '#ff9b8a' : '#c6d3e0'; ctx.fillText(name, bx + 7, by + 10);
      ctx.fillStyle = '#0b1626'; ctx.fillRect(bx + 7, by + 19, w - 14, 8);
      ctx.fillStyle = col; ctx.fillRect(bx + 7, by + 19, (w - 14) * clamp(v / 100, 0, 1), 8);
      by += 38;
    };
    bar(T('😵 搖晃', '😵 Wobble'), s.wobble, s.wobble > 65 ? '#ff6b5a' : s.wobble > 35 ? '#ffc34d' : '#5be28a', s.wobble > 65);
    if (l.stamina) bar(`💪 ${T('體力', 'Energy')} ${Math.round(s.stamina)}`, s.stamina, s.stamina > 40 ? '#5be28a' : s.stamina > 20 ? '#ffc34d' : '#ff6b5a', s.stamina < 25);
    if (l.heat) bar(`🌡️ ${T('熱', 'Heat')} ${Math.round(s.heat)}`, s.heat, s.heat > 70 ? '#ff5a4a' : s.heat > 45 ? '#ffb347' : '#ffd34d', s.heat > 70);
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(bx, by, w, 26, 9); ctx.fill();
    ctx.font = `${narrow ? 13 : 15}px ${FONT}`; ctx.textAlign = 'left'; ctx.fillStyle = '#fff';
    ctx.fillText('❤️'.repeat(Math.max(0, M.MAX_FALLS - s.falls)) + '🤍'.repeat(Math.min(M.MAX_FALLS, s.falls)), bx + 7, by + 13);
    by += 30;
    if (l.fruit) { ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(bx, by, w, 26, 9); ctx.fill(); ctx.fillStyle = s.carry >= l.need ? '#9fe3b4' : '#fff'; ctx.font = `700 ${narrow ? 12 : 14}px ${FONT}`; ctx.fillText(`🍈 ${s.carry} / ${l.fruit.length}`, bx + 7, by + 13); by += 30; }
    if (l.limit) { const left = Math.max(0, l.limit - s.t); ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(bx, by, w, 26, 9); ctx.fill(); ctx.fillStyle = left < 8 ? '#ff9b8a' : '#fff'; ctx.font = `700 ${narrow ? 12 : 14}px ${FONT}`; ctx.fillText(`🌫️ ${left.toFixed(0)} ${T('秒', 's')}`, bx + 7, by + 13); }
    // 獅子轉頭看：畫面邊緣變紅
    if (l.lion && cg.stage === 'walk' && !s.quad) {
      const ph = M.lionPhase(s.t);
      if (ph === 'look') { ctx.strokeStyle = `rgba(255,60,40,${0.45 + 0.25 * Math.sin(time * 10)})`; ctx.lineWidth = 14; ctx.strokeRect(0, 0, cw, ch); text(T('🛑 不要動！', '🛑 Freeze!'), cw / 2, ch * 0.36, { size: narrow ? 22 : 30, color: '#ffe0d8' }); }
      else if (ph === 'warn') text(T('❗ 牠豎起耳朵了，停！', '❗ Ears up, stop!'), cw / 2, ch * 0.36, { size: narrow ? 17 : 22, color: '#fff3c4' });
    }
    if (l.lion && cg.stage === 'walk' && s.quad) text(T('🌾 草太高，什麼都看不到！', '🌾 The grass is too tall to see!'), cw / 2, ch * 0.36, { size: narrow ? 15 : 19, color: '#fff3d6' });
    // 下面：節奏條（控制好的跌倒）
    if (cg.stage === 'walk' || cg.stage === 'ready') rhythm();
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,240,180,${cg.flash * 0.5})`; ctx.fillRect(0, 0, cw, ch); }
    world();
  }
  function rhythm() {
    const s = cg.s, l = lvNow();
    if (s.quad) { text(T('🐾 四腳走：很穩，但是……', '🐾 Four legs: steady, but…'), cw / 2, ch - 30, { size: narrow ? 14 : 17, color: '#fff3d6' }); return; }
    if (s.fallT > 0) { text(T('爬起來中⋯⋯', 'Getting up…'), cw / 2, ch - 30, { size: narrow ? 14 : 17, color: '#fff3d6' }); return; }
    const w = Math.min(cw - 40, 420), x0 = (cw - w) / 2, y = ch - (narrow ? 50 : 40), h = 16;
    ctx.fillStyle = 'rgba(7,14,28,.75)'; ctx.beginPath(); ctx.roundRect(x0 - 8, y - h / 2 - 22, w + 16, h + 32, 12); ctx.fill();
    const X = (v) => x0 + v * w;
    ctx.fillStyle = '#5a2a2a'; ctx.fillRect(X(0), y - h / 2, X(M.EARLY) - X(0), h);
    ctx.fillStyle = '#2f7a4c'; ctx.fillRect(X(M.EARLY), y - h / 2, X(M.LATE) - X(M.EARLY), h);
    ctx.fillStyle = '#d6a72e'; ctx.fillRect(X(M.PERFECT[0]), y - h / 2, X(M.PERFECT[1]) - X(M.PERFECT[0]), h);
    ctx.fillStyle = '#7a3030'; ctx.fillRect(X(M.LATE), y - h / 2, X(1) - X(M.LATE), h);
    if (l.kid) { ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 3; ctx.strokeRect(X(M.KID_ZONE[0]), y - h / 2 - 2, X(M.KID_ZONE[1]) - X(M.KID_ZONE[0]), h + 4); ctx.font = `${narrow ? 11 : 13}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('👣', X((M.KID_ZONE[0] + M.KID_ZONE[1]) / 2), y + h / 2 + 9); }
    ctx.font = `700 ${narrow ? 10.5 : 12}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd0c4';
    ctx.fillText(T('太早', 'Early'), X(M.EARLY / 2), y - h / 2 - 11); ctx.fillText(T('太晚', 'Late'), X((M.LATE + 1) / 2), y - h / 2 - 11);
    ctx.fillStyle = '#fff3c4'; ctx.fillText(T('換腳！', 'Switch!'), X((M.PERFECT[0] + M.PERFECT[1]) / 2), y - h / 2 - 11);
    if (s.phase === 'stride') {
      const px = X(s.lean);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(px, y + h / 2 + 2); ctx.lineTo(px - 7, y + h / 2 + 12); ctx.lineTo(px + 7, y + h / 2 + 12); ctx.fill();
      ctx.fillRect(px - 1.5, y - h / 2 - 2, 3, h + 4);
    } else {
      text(cg.stage === 'ready' ? T('按「左腳」或「右腳」出發', 'Press Left or Right to start') : T('站好了，再踩一步出發', 'Standing. Step to go again'), cw / 2, y, { size: narrow ? 12.5 : 14, color: '#fff3d6', outline: null });
    }
    if (cg.judgeT > 0 && cg.judge) {
      const col = { perfect: '#ffe680', good: '#9fe3b4', early: '#ff9b8a', late: '#ff9b8a', trip: '#ff7a62', plant: '#fff3d6' }[cg.judge] || '#fff';
      text(judgeText(cg.judge), cw / 2, y - h / 2 - 40 - (0.7 - cg.judgeT) * 20, { size: narrow ? 20 : 26, color: col });
    }
    // 第一關：腳下的提示（左右按鈕）
    if (cg.lv === 0 && cg.stage === 'ready') text(T('👈 左腳　　右腳 👉', '👈 Left　　Right 👉'), cw / 2, ch * 0.3, { size: narrow ? 18 : 24, color: `rgba(255,243,214,${0.6 + 0.4 * Math.sin(time * 4)})` });
  }

  // ---------- 玩法二：腳印偵探 ----------
  // 腳印（虛擬畫面座標）：kind 'human'（雷托利）或 'chimp'，(cx, cy) 是中心，len 是長度（腳跟到腳趾，往上）
  function footprint(cx, cy, len, kind, o = {}) {
    const w = len * 0.4;
    const P = (u, v) => [cx + (u - 0.5) * w * (kind === 'chimp' ? 1.15 : 1), cy + len / 2 - v * len];   // u：0 內側（大腳趾那邊）到 1 外側；v：0 腳跟到 1 腳趾
    ctx.save();
    // 地面上的凹陷：顏色越深越深
    const shade = (u, v, rx, ry, a) => { const [x, y] = P(u, v); ctx.fillStyle = `rgba(60,40,24,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx * w, ry * len, 0, 0, 7); ctx.fill(); };
    if (kind === 'human') {
      shade(0.55, 0.13, 0.34, 0.13, 0.55);   // 腳跟
      shade(0.68, 0.4, 0.24, 0.2, 0.35);    // 外側
      shade(0.5, 0.7, 0.45, 0.12, 0.45);    // 前腳掌
      shade(0.27, 0.46, 0.12, 0.12, 0.08);  // 足弓（很淺）
      const toes = [[0.24, 0.9, 0.12], [0.45, 0.86, 0.075], [0.6, 0.83, 0.065], [0.73, 0.8, 0.06], [0.85, 0.76, 0.055]];
      for (const [u, v, r] of toes) shade(u, v, r, r * 0.55, 0.5);
    } else {
      shade(0.6, 0.12, 0.3, 0.12, 0.45);
      shade(0.62, 0.42, 0.33, 0.22, 0.4);   // 平平的腳，中間也踩得很深（沒有足弓）
      shade(0.62, 0.7, 0.32, 0.12, 0.42);
      const toes = [[0.55, 0.88, 0.07], [0.68, 0.87, 0.065], [0.8, 0.84, 0.06], [0.9, 0.8, 0.055]];
      for (const [u, v, r] of toes) shade(u, v, r, r * 0.7, 0.45);
      // 大腳趾像大拇指一樣往旁邊張開
      const [ax, ay] = P(0.2, 0.5), [bx, by] = P(-0.35, 0.72);
      ctx.strokeStyle = 'rgba(60,40,24,.45)'; ctx.lineWidth = w * 0.18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    }
    if (o.label) { label(o.label, cx, cy + len / 2 + 26, { size: narrow ? 12 : 15 }); }
    ctx.restore();
    return P;
  }
  function knuckles(cx, cy, s) { ctx.fillStyle = 'rgba(60,40,24,.45)'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(cx + k * s * 0.26, cy + Math.abs(k - 1.5) * s * 0.08, s * 0.11, s * 0.08, 0, 0, 7); ctx.fill(); } }
  function sandBg() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#a9a59c'); g.addColorStop(1, '#8a857a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 60; i++) ctx.fillRect((i * 173) % cw, (i * 97) % ch, 3, 2);
    world();
  }
  const SPOT_IDS = ['heel', 'arch', 'toe'];
  const BIG = { cx: 0, cy: 0, len: 470 };   // 第 3、4 題的大腳印
  const spotXY = (id) => { const p = M.SPOTS[id], w = BIG.len * 0.4; return { x: BIG.cx + (p.x - 0.5) * w, y: BIG.cy + BIG.len / 2 - p.y * BIG.len }; };
  function drawDetect() {
    sandBg();
    const r = DETECT[fr.r], done = fr.ok;
    if (fr.r === 0) {
      // 兩條足跡：A 黑猩猩（腳＋指節）、B 兩腳走
      for (const [k, x0] of [[0, -260], [1, 260]]) {
        ctx.fillStyle = fr.picked === k ? (k === r.ok ? 'rgba(91,226,138,.18)' : 'rgba(255,90,70,.16)') : 'rgba(255,255,255,.07)';
        ctx.beginPath(); ctx.roundRect(x0 - 200, -290, 400, 560, 26); ctx.fill();
        label(k ? 'B' : 'A', x0 - 165, -255, { size: narrow ? 20 : 28, color: '#fff3d6' });
        for (let i = 0; i < 4; i++) {
          const y = 200 - i * 125, side = i % 2 ? 1 : -1;
          if (k === 0) { footprint(x0 + side * 45, y, 95, 'chimp'); knuckles(x0 + side * 45 - 25, y - 70, 70); }
          else footprint(x0 + side * 32, y, 105, 'human');
        }
      }
    } else if (fr.r === 1) {
      for (const [k, x0] of [[0, -230], [1, 230]]) {
        ctx.fillStyle = fr.picked === k ? (k === r.ok ? 'rgba(91,226,138,.18)' : 'rgba(255,90,70,.16)') : 'rgba(255,255,255,.07)';
        ctx.beginPath(); ctx.roundRect(x0 - 190, -290, 380, 560, 26); ctx.fill();
        footprint(x0 + (k ? 0 : 25), -10, 420, k ? 'human' : 'chimp');
        label(k ? 'B' : 'A', x0 - 155, -255, { size: narrow ? 20 : 28, color: '#fff3d6' });
        if (done) label(k ? T('雷托利（約 366 萬年前）', 'Laetoli (~3.66 million years ago)') : T('黑猩猩', 'Chimpanzee'), x0, 245, { size: narrow ? 11.5 : 15 });
        if (done) { const tx = k ? x0 - 40 : x0 - 120, ty = k ? -205 : -60; ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(tx, ty, 42, 0, 7); ctx.stroke(); }
      }
    } else {
      footprint(BIG.cx, BIG.cy, BIG.len, 'human');
      // 三個可以點的地方
      SPOT_IDS.forEach((id, n) => {
        const p = spotXY(id), on = done && id === r.spot, wrong = fr.picked === id && !done;
        ctx.strokeStyle = on ? '#5be28a' : wrong ? '#ff7a62' : `rgba(255,243,214,${0.6 + 0.3 * Math.sin(time * 3 + n)})`; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(p.x, p.y, on ? 52 : 36, 0, 7); ctx.stroke();
        label(['①', '②', '③'][n], p.x + 52, p.y - 30, { size: narrow ? 15 : 20, color: '#fff3d6' });
        if (on) label(id === 'heel' ? T('腳跟：最深', 'Heel: deepest') : T('足弓：很淺', 'Arch: shallow'), p.x + (id === 'arch' ? -210 : 190), p.y, { size: narrow ? 13 : 17, color: '#d8ffe4' });
      });
      label(T('顏色越深＝踩得越深', 'Darker = deeper'), 320, 260, { size: narrow ? 11 : 14, color: '#fff3d6' });
    }
    drawParts();
  }
  // 量腳印：尺從腳跟（下）往上拉到腳趾
  const MS = { cx: -170, y0: 235, px: 20 };   // 腳跟那一條線、每公分幾點
  function drawMeasure() {
    sandBg();
    const m = M.MEASURE[fr.m], len = m.cm * MS.px, y0 = MS.y0, yToe = y0 - len;
    footprint(MS.cx, y0 - len / 2, len, 'human');
    label(T(`${m.id} 的腳印`, `${m.id} footprint`), MS.cx, y0 + 30, { size: narrow ? 13 : 16 });
    // 尺
    const rx = MS.cx + 110, cur = fr.len * MS.px;
    ctx.fillStyle = '#f4d27a'; ctx.fillRect(rx - 18, y0 - 25 * MS.px, 36, 25 * MS.px);
    ctx.strokeStyle = '#5a4026'; ctx.lineWidth = 2;
    for (let c = 0; c <= 25; c++) { const y = y0 - c * MS.px; ctx.beginPath(); ctx.moveTo(rx - 18, y); ctx.lineTo(rx - 18 + (c % 5 ? 10 : 20), y); ctx.stroke(); if (c % 5 === 0) label(String(c), rx + 8, y, { size: narrow ? 9 : 11, color: '#3a2a10', outline: null }); }
    // 腳跟線和拉動的把手
    ctx.strokeStyle = '#ffffff'; ctx.setLineDash([8, 6]); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(MS.cx - 120, y0); ctx.lineTo(rx + 20, y0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(MS.cx - 120, y0 - cur); ctx.lineTo(rx + 20, y0 - cur); ctx.stroke(); ctx.setLineDash([]);
    const ok = fr.measured.includes(m.id);
    ctx.fillStyle = ok ? '#5be28a' : '#ff8a3d'; ctx.beginPath(); ctx.arc(rx + 46, y0 - cur, 26, 0, 7); ctx.fill();
    label(ok ? '✓' : '↕', rx + 46, y0 - cur, { size: narrow ? 16 : 22, outline: null });
    label(`${(fr.len).toFixed(1)} cm`, rx + 46, y0 - cur - 44, { size: narrow ? 14 : 18, color: '#fff' });
    if (!ok && Math.abs(fr.len - m.cm) > 0.6) label(T('拉到腳趾尖', 'Drag to the toe tip'), MS.cx, yToe - 30, { size: narrow ? 12 : 15, color: '#fff3d6' });
    // 右邊：估出來的身高，和一年級小朋友、大人比一比
    const gx = 230, gy = 270, hp = 2.1;   // 每公分幾點
    ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx - 120, gy); ctx.lineTo(gx + 260, gy); ctx.stroke();
    for (const c of [50, 100, 150]) { ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(gx - 120, gy - c * hp); ctx.lineTo(gx + 260, gy - c * hp); ctx.stroke(); ctx.setLineDash([]); label(`${c}`, gx - 140, gy - c * hp, { size: narrow ? 9 : 11, color: '#e6eef6' }); }
    const person = (x, hcm, col, txt) => { const h = hcm * hp; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, gy - h + h * 0.08, h * 0.08, 0, 7); ctx.fill(); ctx.beginPath(); ctx.roundRect(x - h * 0.1, gy - h * 0.84, h * 0.2, h * 0.84, h * 0.06); ctx.fill(); label(txt, x, gy + 18, { size: narrow ? 10 : 12.5, color: '#fff' }); label(`${hcm}`, x, gy - h - 16, { size: narrow ? 11 : 13, color: '#fff3d6' }); };
    person(gx - 50, 120, '#7fd6e0', T('一年級', 'Age 6–7'));
    person(gx + 200, 170, '#9aa7b3', T('大人', 'Adult'));
    for (const id of fr.measured) { const mm = M.MEASURE.find((q) => q.id === id), hcm = M.heightFromFoot(mm.cm); person(gx + (id === 'G1' ? 40 : 115), hcm, id === 'G1' ? '#c58a52' : '#8a5a30', id); }
    drawParts();
  }
  // 人類灌木叢
  const BX = { x0: -440, x1: 440, y0: -230, y1: 220 };
  const bushX = (t) => mix(BX.x0, BX.x1, M.tToPos(t));
  function drawBush() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#16263a'); g.addColorStop(1, '#1f3a2c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    const live = M.alive(fr.t), rows = M.BUSH.length, rh = (BX.y1 - BX.y0) / rows;
    // 時間軸
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(BX.x0, BX.y1 + 12); ctx.lineTo(BX.x1, BX.y1 + 12); ctx.stroke();
    for (const [t, zh, en] of [[4, '400 萬年前', '4 Ma'], [3, '300 萬', '3 Ma'], [2, '200 萬', '2 Ma'], [1, '100 萬', '1 Ma'], [0.3, '30 萬', '0.3 Ma'], [0, '現在', 'Now']]) { const x = bushX(t); ctx.beginPath(); ctx.moveTo(x, BX.y1 + 6); ctx.lineTo(x, BX.y1 + 18); ctx.stroke(); label(T(zh, en), x, BX.y1 + 36, { size: narrow ? 9.5 : 12, color: '#c6d3e0' }); }
    // 每一種人一根樹枝
    M.BUSH.forEach((b, i) => {
      const y = BX.y0 + rh * (i + 0.5), xa = bushX(b.from), xb = Math.max(bushX(b.to), xa + 8), on = live.includes(b.id);
      ctx.strokeStyle = on ? '#9fe3b4' : 'rgba(159,227,180,.35)'; ctx.lineWidth = on ? 16 : 11; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.stroke();
      const name = L(BUSH_TEXT[b.id]);
      const lx = xb + 10 + 0, right = xb > 200;
      label(name, right ? xa - 10 : lx, y, { size: narrow ? 9.5 : 12.5, color: on ? '#fff' : '#9fb3c4', align: right ? 'right' : 'left' });
    });
    // 腳印時刻
    for (const m of M.MOMENTS) { const x = bushX(m.t), v = fr.visited.includes(m.id); label(v ? '✅' : '👣', x, BX.y0 - 26, { size: narrow ? 16 : 22, outline: null }); }
    // 時光機（可以拖）
    const x = bushX(fr.t);
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, BX.y0 - 8); ctx.lineTo(x, BX.y1 + 12); ctx.stroke();
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.roundRect(x - 40, BX.y1 + 50, 80, 40, 14); ctx.fill();
    label('⏳ ↔', x, BX.y1 + 70, { size: narrow ? 13 : 17, color: '#2a1a06', outline: null });
    label(T(`同時活著：${live.length} 種`, `Alive together: ${live.length}`), x + (x > 200 ? -52 : 52), BX.y1 + 70, { size: narrow ? 13 : 17, color: live.length >= 2 ? '#ffe680' : '#fff', align: x > 200 ? 'right' : 'left' });
    drawParts();
  }

  // ---------- 腳印偵探的動作 ----------
  function detAnswer(v) {
    if (fr.stage !== 'detect' || fr.ok) return;
    ac(); const r = DETECT[fr.r];
    const right = r.spot ? v === r.spot : v === r.ok;
    fr.picked = v;
    if (right) { fr.ok = true; fr.wrong = false; ding(); const p = r.spot ? spotXY(r.spot) : { x: v ? 230 : -230, y: -60 }; confetti(p.x, p.y, 40); }
    else { fr.wrong = true; tone('sine', 300, 180, 0.3, 0.12); buzz(40); }
    renderPanel();
  }
  function clearFloat() { $('#float')?.replaceChildren(); }
  function detNext() {
    if (fr.stage !== 'detect' || !fr.ok) return;
    clearFloat();
    fr.r++; fr.ok = false; fr.picked = null; fr.wrong = false; parts.length = 0;
    if (fr.r >= DETECT.length) { fr.stage = 'measure'; fr.m = 0; fr.len = 4; detDone.detect = true; save('kidsci-laetoli-detect', detDone); }
    pop(600, 0.08); renderPanel();
  }
  function setLen(v) {
    if (fr.stage !== 'measure') return;
    const m = M.MEASURE[fr.m]; if (fr.measured.includes(m.id)) return;
    fr.len = clamp(Math.round(v * 2) / 2, 2, 25);
    if (Math.abs(fr.len - m.cm) <= 0.6 && !fr.dragging) snapMeasure();
    updateDetect();
  }
  function snapMeasure() {
    const m = M.MEASURE[fr.m]; if (fr.measured.includes(m.id)) return;
    fr.len = m.cm; fr.measured.push(m.id); ding(); confetti(MS.cx + 156, MS.y0 - m.cm * MS.px, 40);
    floatText(T(`${m.cm} 公分 → 大約 ${M.heightFromFoot(m.cm)} 公分高！`, `${m.cm} cm → about ${M.heightFromFoot(m.cm)} cm tall!`), 230, -200);
    if (fr.measured.length >= M.MEASURE.length) { detDone.measure = true; save('kidsci-laetoli-detect', detDone); unlock('siteS'); }
    renderPanel();
  }
  function measureNext() { if (fr.stage !== 'measure') return; clearFloat(); if (fr.m < M.MEASURE.length - 1) { fr.m++; fr.len = 4; } else { fr.stage = 'bush'; fr.t = 3.95; } parts.length = 0; pop(600, 0.08); renderPanel(); }
  function setTime(t) {
    if (fr.stage !== 'bush') return;
    fr.t = clamp(t, 0, M.T_MAX);
    const m = M.nearMoment(fr.t);
    if (m && !fr.dragging) fr.t = m.t;
    if (m && !fr.visited.includes(m.id) && Math.abs(fr.t - m.t) < 1e-9) { fr.visited.push(m.id); ding(); confetti(bushX(m.t), BX.y0, 40); renderPanel(); return; }
    updateDetect();
  }
  function jumpMoment(dir) {
    if (fr.stage !== 'bush') return;
    const ms = M.MOMENTS.map((m) => m.t).sort((a, b) => b - a), cur = fr.t;
    const next = dir > 0 ? ms.find((t) => t < cur - 1e-6) : [...ms].reverse().find((t) => t > cur + 1e-6);
    if (next !== undefined) { pop(700, 0.06); setTime(next); renderPanel(); }
  }
  function bushQuiz(v) {
    if (fr.stage !== 'bush' || fr.visited.length < M.MOMENTS.length) return;
    ac(); fr.quiz = v;
    if (v === 'bush') { fr.stage = 'done'; detDone.bush = true; save('kidsci-laetoli-detect', detDone); unlock('siteA'); confetti(0, -100, 40); ding(); setTimeout(() => ding(), 220); }
    else { tone('sine', 300, 180, 0.3, 0.12); }
    renderPanel();
  }
  function resetDetect() { Object.assign(fr, { stage: 'detect', r: 0, picked: null, wrong: false, ok: false, m: 0, len: 4, measured: [], t: 3.95, visited: [], quiz: null }); parts.length = 0; renderPanel(); }
  function stepDetect(dt) { stepParts(dt, 40); }

  // ---------- 版面 ----------
  function walkTalk() {
    const l = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[l.id]);
    if (cg.stage === 'win') return cg.demo ? T('看到了嗎？<b>指針到綠色就換腳、不用四腳走、獅子轉頭就停、太熱就到樹蔭、配合小的步伐。</b>換你試試看！', 'See? <b>Switch in the green, stay off four legs, freeze when the lion looks, cool off in the shade and match the small one’s pace.</b> Your turn!') : `${L(CLEAR[l.id])}${cg.fresh === 'lucy' ? T(' 你拿到一張<b>紀錄卡</b>：露西！', ' You got a <b>record card</b>: Lucy!') : cg.fresh === 'siteG' ? T(' 你拿到一張<b>紀錄卡</b>：雷托利 G 地點！', ' You got a <b>record card</b>: Laetoli Site G!') : ''}`;
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${L(FIX[cg.result])}${cg.fresh === 'baby' ? T(' 你拿到一張<b>紀錄卡</b>：學走路的小寶寶！', ' You got a <b>record card</b>: babies learning to walk!') : ''}`;
    if (cg.demo || cg.auto) return T('看隊長示範：<b>指針到綠色就換腳</b>，左、右、左、右……', 'Watch the Captain: <b>switch when the pointer is green</b>, left, right, left, right…');
    if (s.fallT > 0) return cg.fresh === 'baby' ? T('<b>跌倒了！</b>你拿到一張<b>紀錄卡</b>：小寶寶學走路也一直跌倒。爬起來再走！', '<b>A fall!</b> You got a <b>record card</b>: babies fall all the time when learning to walk. Get up and go!') : T('<b>跌倒了！</b>身體往前倒，腳沒有及時接住。爬起來再走！', '<b>A fall!</b> Your body tipped forward and your foot did not catch it in time. Get up and go!');
    if (s.quad) {
      if (l.fruit) return T('四腳走很穩，可是<b>兩隻手撐在地上</b>：果子都掉了，也撿不起來！', 'Four legs is steady, but <b>both hands are on the ground</b>: the fruit fell and you cannot pick any up!');
      if (l.grass) return T('<b>草擋住眼睛了！</b>四腳走眼睛太低，看不到獅子在做什麼。', '<b>The grass blocks your eyes!</b> On four legs your eyes are too low to see what the lion is doing.');
      if (l.heat) return T('四腳走，<b>整個背都被太陽曬</b>，熱得比較快，也比較累。', 'On four legs <b>your whole back is in the sun</b>, so you heat up faster and tire sooner.');
      return T('四腳走很穩，但是<b>比較慢、比較累</b>。', 'Four legs is steady but <b>slower and more tiring</b>.');
    }
    if (l.lion) { const ph = M.lionPhase(s.t); if (ph === 'look') return T('<b>不要動！</b>獅子在看。等牠低頭再走。', '<b>Freeze!</b> The lion is looking. Wait until it puts its head down.'); if (ph === 'warn') return T('<b>牠豎起耳朵了！</b>停下來，不要再踩。', '<b>Its ears are up!</b> Stop stepping.'); }
    if (l.heat && M.inShade(cg.lv, s.x) && s.heat > 10) return T('<b>樹蔭到了！</b>站著別動，讓身體涼下來。', '<b>Shade!</b> Stand still and let your body cool down.');
    if (l.heat && s.heat > 55) return T('<b>好熱！</b>到下一個<b>🌳 樹蔭</b>站著休息。', '<b>So hot!</b> Rest standing in the next <b>🌳 shade</b>.');
    if (l.kid && s.x - s.kidX > M.KID_WAIT) return T('<b>小的跟不上了！</b>停一下等牠，再用<b>👣 慢一點的節奏</b>。', '<b>The small one is falling behind!</b> Stop and wait, then use the <b>👣 slower rhythm</b>.');
    if (s.wobble > 65) return T('<b>搖搖晃晃！</b>先停一下，等搖晃變小再走。', '<b>Wobbly!</b> Pause until the wobble settles, then go.');
    if (cg.judge === 'trip' && cg.judgeT > 0) return T('<b>腳打結了！</b>要<b>左、右輪流</b>，同一隻腳不能踩兩次。', '<b>Tripped!</b> Go <b>left and right in turn</b>; never the same foot twice.');
    if (cg.judge === 'early' && cg.judgeT > 0) return T('<b>太早換腳</b>，只走了一小步。等指針到<b>綠色</b>。', '<b>Too early</b>, just a tiny step. Wait for the <b>green</b>.');
    if (cg.judge === 'late' && cg.judgeT > 0) return T('<b>太晚了</b>，身體倒太前面，差點跌倒！', '<b>Too late</b>: your body tipped too far and nearly fell!');
    if (l.fruit && s.carry > 0) return T(`抱著 <b>${s.carry} 顆果子</b>！兩隻腳走，手才空得出來。`, `Carrying <b>${s.carry} fruit</b>! Walking on two legs leaves your hands free.`);
    if (l.kid) return T('一大一小並排走，在濕濕的火山灰上留下腳印。換腳的時機對準<b>👣</b>。', 'Side by side, big and small, leaving prints in the damp ash. Time your steps to the <b>👣</b>.');
    return T('<b>左、右、左、右……</b>身體往前倒，另一隻腳接住：這就是走路！', '<b>Left, right, left, right…</b> Your body tips forward and the other foot catches it: that is walking!');
  }
  function detectTalk() {
    if (fr.stage === 'detect') { const r = DETECT[fr.r]; return fr.ok ? L(r.why) : fr.wrong ? L(r.no) : L(r.q); }
    if (fr.stage === 'measure') {
      const m = M.MEASURE[fr.m], ok = fr.measured.includes(m.id);
      if (ok) return T(`<b>${m.cm} 公分！</b>人的腳長大約是身高的 15%，所以 ${m.id} 大約 <b>${M.heightFromFoot(m.cm)} 公分</b>高（用現代人的比例估的）。`, `<b>${m.cm} cm!</b> A person’s foot is about 15% of their height, so ${m.id} was about <b>${M.heightFromFoot(m.cm)} cm</b> tall (estimated with modern human proportions).`);
      return fr.m === 0 ? T('雷托利 G 地點有<b>一大一小</b>的腳印。把<b>橘色把手往上拉</b>，從腳跟量到腳趾尖！', 'Site G at Laetoli has prints from <b>a big walker and a small one</b>. <b>Drag the orange handle up</b> to measure from heel to toe tip!') : T('再量大的那一個 <b>G2</b>！', 'Now measure the big one, <b>G2</b>!');
    }
    if (fr.stage === 'bush') {
      const m = M.nearMoment(fr.t);
      if (fr.visited.length >= M.MOMENTS.length) return fr.quiz === 'ladder' ? T('再想想：同一個時間有<b>好幾種人</b>，有的有後代、有的消失了。像一條梯子嗎？', 'Think again: <b>several kinds of humans</b> lived at the same time; some left descendants, some died out. Is that like a ladder?') : T('三個腳印時刻都找到了！人類演化比較像什麼？', 'You found all three footprint moments! What is human evolution more like?');
      if (m && Math.abs(fr.t - m.t) < 1e-9) return `${MOMENT_TEXT[m.id].ico} <b>${L(MOMENT_TEXT[m.id].when)}</b>：${L(MOMENT_TEXT[m.id].text)}`;
      return T('拖動黃色的<b>⏳ 時光機</b>，找到上面三個<b>👣 腳印時刻</b>：同一個時間，有幾種人？', 'Drag the yellow <b>⏳ time machine</b> to the three <b>👣 footprint moments</b> at the top: how many kinds of humans were alive at once?');
    }
    return T('<b>你是腳印偵探！</b>腳印告訴我們：三百多萬年前就有人用兩隻腳走路，而且人類演化不是一條梯子，是一叢<b>灌木</b>：同一個時間常常有好幾種人，最後只剩下我們智人。', '<b>You are a footprint detective!</b> Footprints tell us people were walking on two legs over three million years ago, and that human evolution is not a ladder but a <b>bush</b>: often several kinds of humans lived at once, and only we, Homo sapiens, are left.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('發現紀錄卡', 'Discovery cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() {
    const playing = tab === 'walk' ? cg.stage === 'walk' || cg.stage === 'ready' : fr.stage !== 'done';
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'walk') {
      const l = lvNow(), top = unlockedLevel(), st = cg.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦶 ${T('站起來，出發！', 'Stand up and go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'walk' ? `<div class="pad${l.quad ? '' : ' two'}">
            <button class="foot" id="footL" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">👣</span><span>${T('左腳', 'Left')}</span></button>
            ${l.quad ? `<button class="pm hold" id="quad" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">🐾</span><span>${T('按住<br>四腳走', 'Hold:<br>four legs')}</span></button>` : ''}
            <button class="foot" id="footR" type="button" ${cg.demo ? 'disabled' : ''}><span class="big flip">👣</span><span>${T('右腳', 'Right')}</span></button>
          </div>
          <p class="keys">${T(`鍵盤：← 或 A 左腳、→ 或 D 右腳${l.quad ? '、按住 ↓ 或 S 四腳走' : ''}；也可以點畫面左半邊、右半邊`, `Keyboard: ← or A for left, → or D for right${l.quad ? ', hold ↓ or S for four legs' : ''}; or tap the left or right half of the picture`)}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('走到了！', 'You made it!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 走到　★ ${M.PAR[cg.lv]} 秒內（你用了 ${cg.s.t.toFixed(1)} 秒）　★ 沒有跌倒${l.fruit ? '、三顆果子都帶到' : ''}（跌倒 ${cg.s.falls} 次）`, `★ Arrive　★ Within ${M.PAR[cg.lv]} s (you took ${cg.s.t.toFixed(1)} s)　★ No falls${l.fruit ? ' and all three fruits' : ''} (falls: ${cg.s.falls})`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再走一次', 'Walk again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：腳印偵探 →', 'Next: footprint detective →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再走一次', 'Walk again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再走一次', 'Walk again')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((lv, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'walk' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[lv.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[lv.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startWalk());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('detect'));
      bindTap($('#footL'), () => foot('L'));
      bindTap($('#footR'), () => foot('R'));
      bindHold($('#quad'), (on) => { cg.held.quad = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      walkKey = ''; updateWalk();
    } else {
      const st = fr.stage;
      let body = '';
      if (st === 'detect') {
        const r = DETECT[fr.r];
        body = `<div class="case"><span class="big">🔍</span><div><small>${T(`第 ${fr.r + 1} / ${DETECT.length} 題`, `Clue ${fr.r + 1} / ${DETECT.length}`)}</small><b>${T('誰的腳印？', 'Whose footprint?')}</b></div></div>
          ${r.spot ? `<div class="quiz three">${SPOT_IDS.map((id, n) => `<button type="button" data-spot="${id}" class="${fr.ok && id === r.spot ? 'right' : fr.picked === id && fr.wrong ? 'wrong' : ''}" ${fr.ok ? 'disabled' : ''}>${['①', '②', '③'][n]}</button>`).join('')}</div>`
            : `<div class="quiz two">${r.opts.map((o, k) => `<button type="button" data-opt="${k}" class="${fr.ok && k === r.ok ? 'right' : fr.picked === k && fr.wrong ? 'wrong' : ''}" ${fr.ok ? 'disabled' : ''}>${L(o)}</button>`).join('')}</div>`}
          ${fr.ok ? `<button class="cta next" id="detnext" type="button">${fr.r < DETECT.length - 1 ? T('下一題 →', 'Next clue →') : T('下一步：量腳印 →', 'Next: measure the prints →')}</button>` : `<p class="keys">${T('點畫面上的腳印，或按上面的按鈕', 'Tap the print in the picture or use the buttons')}</p>`}`;
      } else if (st === 'measure') {
        const m = M.MEASURE[fr.m], ok = fr.measured.includes(m.id);
        body = `<div class="case"><span class="big">📏</span><div><small>${T(`第 ${fr.m + 1} / ${M.MEASURE.length} 個腳印`, `Footprint ${fr.m + 1} / ${M.MEASURE.length}`)}</small><b>${T(`量 ${m.id} 的腳印，估身高`, `Measure ${m.id} and estimate height`)}</b></div></div>
          ${ok ? `<p class="fact">📏 ${T(`腳長 ${m.cm} 公分 ÷ 0.15 ≈ <b>${M.heightFromFoot(m.cm)} 公分</b>`, `Foot ${m.cm} cm ÷ 0.15 ≈ <b>${M.heightFromFoot(m.cm)} cm</b>`)}</p><button class="cta next" id="mnext" type="button">${fr.m < M.MEASURE.length - 1 ? T('量下一個 →', 'Measure the next →') : T('下一步：人類灌木叢 →', 'Next: the human bush →')}</button>`
            : `<div class="nudge"><button type="button" class="pm" id="lenm" aria-label="${T('短一點', 'Shorter')}">➖</button><b>${fr.len.toFixed(1)} cm</b><button type="button" class="pm" id="lenp" aria-label="${T('長一點', 'Longer')}">➕</button></div><p class="keys">${T('拖橘色把手，或用 ➖➕、鍵盤 ↑↓', 'Drag the orange handle, or use ➖➕ or the ↑↓ keys')}</p>`}`;
      } else if (st === 'bush') {
        const live = M.alive(fr.t), allSeen = fr.visited.length >= M.MOMENTS.length;
        body = `<div class="case"><span class="big">🌳</span><div><small>${T(`腳印時刻 ${fr.visited.length} / ${M.MOMENTS.length}`, `Footprint moments ${fr.visited.length} / ${M.MOMENTS.length}`)}</small><b>${T('人類灌木叢', 'The human bush')}</b></div></div>
          <div class="nudge"><button type="button" class="pm" id="tprev" aria-label="${T('往以前', 'Further back')}">◀</button><b>${fr.t >= 0.995 ? T(`${(fr.t * 100).toFixed(0)} 萬年前`, `${fr.t.toFixed(2)} million years ago`) : fr.t > 0.001 ? T(`${Math.round(fr.t * 1000) / 10} 萬年前`, `${Math.round(fr.t * 1000)},000 years ago`) : T('現在', 'Now')}</b><button type="button" class="pm" id="tnext" aria-label="${T('往現在', 'Towards now')}">▶</button></div>
          <p class="alive">${live.length ? live.map((id) => `<span>${L(BUSH_TEXT[id])}</span>`).join('') : T('（這個時間沒有找到化石）', '(no fossils known from this time)')}</p>
          ${allSeen ? `<fieldset class="quiz"><legend><i>?</i>${T('人類演化比較像……', 'Human evolution is more like…')}</legend><div class="two"><button type="button" data-bq="ladder" class="${fr.quiz === 'ladder' ? 'wrong' : ''}">🪜 ${T('一條梯子', 'A ladder')}</button><button type="button" data-bq="bush">🌳 ${T('一叢灌木', 'A bush')}</button></div></fieldset>` : ''}`;
      } else {
        body = `<div class="badge"><span class="big">🕵️</span><b>${T('腳印偵探', 'Footprint detective')}</b><span>${T('三個任務都完成了！', 'All three missions done!')}</span></div>
          <button class="ghost" id="detagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${detDone.detect || fr.stage !== 'detect' ? 'done' : ''}">${T('認出兩腳走路的腳印、腳跟和足弓', 'Spot the two-legged prints, the heel and the arch')}<em>${detDone.detect || fr.stage !== 'detect' ? DETECT.length : fr.r} / ${DETECT.length}</em></li>
          <li class="${detDone.measure || fr.measured.length >= M.MEASURE.length ? 'done' : ''}">${T('量兩個腳印，估身高', 'Measure two prints to estimate height')}<em>${detDone.measure ? M.MEASURE.length : fr.measured.length} / ${M.MEASURE.length}</em></li>
          <li class="${detDone.bush || fr.stage === 'done' ? 'done' : ''}">${T('找到三個「好幾種人同時活著」的時刻', 'Find three moments when several kinds of humans lived at once')}<em>${detDone.bush ? M.MOMENTS.length : fr.visited.length} / ${M.MOMENTS.length}</em></li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-opt]').forEach((b) => { b.onclick = () => detAnswer(+b.dataset.opt); });
      panel.querySelectorAll('[data-spot]').forEach((b) => { b.onclick = () => detAnswer(b.dataset.spot); });
      panel.querySelectorAll('[data-bq]').forEach((b) => { b.onclick = () => bushQuiz(b.dataset.bq); });
      $('#detnext')?.addEventListener('click', detNext);
      $('#mnext')?.addEventListener('click', measureNext);
      $('#lenm')?.addEventListener('click', () => { ac(); pop(500, 0.05); setLen(fr.len - 0.5); renderNudge(); });
      $('#lenp')?.addEventListener('click', () => { ac(); pop(600, 0.05); setLen(fr.len + 0.5); renderNudge(); });
      $('#tprev')?.addEventListener('click', () => jumpMoment(-1));
      $('#tnext')?.addEventListener('click', () => jumpMoment(1));
      $('#detagain')?.addEventListener('click', resetDetect);
      detectKey = ''; updateDetect();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  function renderNudge() { const b = $('.nudge b'); if (b && fr.stage === 'measure') b.textContent = `${fr.len.toFixed(1)} cm`; }
  function renderStageHints() { /* 換腳的評價畫在畫布上 */ }
  function bindTap(el, fn) {
    if (!el) return;
    el.addEventListener('pointerdown', (e) => { if (el.disabled) return; e.preventDefault(); fn(); el.classList.add('down'); setTimeout(() => el.classList.remove('down'), 120); });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); fn(); } });
    el.addEventListener('click', (e) => e.preventDefault());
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
  let walkKey = '', detectKey = '';
  function updateWalk() {
    if (tab !== 'walk' || !$('#talk')) return;
    trackKid();
    const s = cg.s, talk = walkTalk();
    const key = `${talk}|${s.quad}|${cg.stage}|${lang}|${s.phase}|${s.foot}|${s.fallT > 0}`;
    if (key === walkKey) return; walkKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#quad')?.classList.toggle('on', !!s.quad);
    const nf = cg.stage === 'walk' && !s.quad && s.fallT <= 0 && s.phase === 'stride' ? (s.foot === 'L' ? 'R' : 'L') : '';
    $('#footL')?.classList.toggle('next', nf === 'L'); $('#footR')?.classList.toggle('next', nf === 'R');
    canvas?.setAttribute('aria-label', T(`草原上的南方古猿。${L(LEVEL_TEXT[lvNow().id].name)}：走了 ${s.x.toFixed(0)} / ${lvNow().len} 公尺，跌倒 ${s.falls} 次。`, `An australopith on the grassland. ${L(LEVEL_TEXT[lvNow().id].name)}: ${s.x.toFixed(0)} of ${lvNow().len} m walked, ${s.falls} falls.`));
  }
  function updateDetect() {
    if (tab !== 'detect' || !$('#talk')) return;
    const talk = detectTalk();
    const key = `${talk}|${fr.stage}|${lang}`;
    if (key !== detectKey) { detectKey = key; if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk; }
    if (fr.stage === 'bush') { const b = $('.nudge b'); if (b) b.textContent = fr.t >= 0.995 ? T(`${(fr.t * 100).toFixed(0)} 萬年前`, `${fr.t.toFixed(2)} million years ago`) : fr.t > 0.001 ? T(`${Math.round(fr.t * 1000) / 10} 萬年前`, `${Math.round(fr.t * 1000)},000 years ago`) : T('現在', 'Now'); const a = $('.alive'); if (a) { const live = M.alive(fr.t); const h = live.length ? live.map((id) => `<span>${L(BUSH_TEXT[id])}</span>`).join('') : T('（這個時間沒有找到化石）', '(no fossils known from this time)'); if (a.innerHTML !== h) a.innerHTML = h; } }
    renderNudge();
    canvas?.setAttribute('aria-label', fr.stage === 'bush' ? T('人類灌木叢：橫的是時間，每一根樹枝是一種人族。', 'The human bush: time runs across, and each branch is a kind of hominin.') : T('火山灰上的腳印。', 'Footprints in volcanic ash.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'walk') resetWalk();
    tab = next; $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'walk' ? 'manipulation' : 'none';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('人類演化特輯 1', 'Human evolution special 1')}</p>
          <h1>${T('站起來走過<em>火山灰</em>', 'Walk tall across the <em>volcanic ash</em>')}</h1>
          <p class="sub">${T('三百多萬年前，有人用兩隻腳走過剛下過雨的火山灰，腳印一直留到今天。站起來走路很難、還會跌倒，為什麼老祖宗要這樣「豪賭」？換你走走看！', 'More than three million years ago, someone walked on two legs across volcanic ash dampened by rain, and the prints survive today. Walking upright is hard and you can fall, so why did our ancestors take this gamble? Try it yourself!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="walk" aria-selected="${tab === 'walk'}"><span class="n">1</span><span class="t">🦶 ${T('站起來走', 'Walk tall')}<small>${T('抓節奏、空出雙手、看遠', 'Rhythm, free hands, look far')}</small></span></button>
          <button type="button" role="tab" data-tab="detect" aria-selected="${tab === 'detect'}"><span class="n">2</span><span class="t">🔍 ${T('腳印偵探', 'Footprint detective')}<small>${T('認腳印、估身高、人類灌木叢', 'Read prints, height, human bush')}</small></span></button>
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
          <h2>${T('站起來的三個祕密', 'Three secrets of standing up')}</h2>
          <div class="steps">
            <article><div class="ico">🦶</div><h3>${T('走路是控制好的跌倒', 'Walking is controlled falling')}</h3><p>${T('用兩隻腳走路時，身體每一步都<b>往前倒</b>，再用另一隻腳接住。腳印裡<b>腳跟最深</b>（先著地）、<b>大腳趾朝前</b>（往前推）、中間有<b>足弓</b>，這些在 366 萬年前的雷托利腳印裡都看得到。', 'On two legs, your body <b>tips forward</b> with every step and the other foot catches it. A footprint is <b>deepest at the heel</b> (it lands first), the <b>big toe points forward</b> (to push off) and there is an <b>arch</b> in the middle. All of these show in the Laetoli prints from 3.66 million years ago.')}</p></article>
            <article><div class="ico">🍈</div><h3>${T('為什麼要站起來？', 'Why stand up?')}</h3><p>${T('科學家想到很多可能：<b>空出雙手</b>搬食物和寶寶、<b>站高看遠</b>、正午時<b>少曬太陽</b>、走遠路<b>比較省力</b>（人走路大約只用黑猩猩四分之一的力氣）。這些都是還在研究的「假說」，可能不只一個原因。', 'Scientists suggest many reasons: <b>free hands</b> to carry food and babies, <b>standing tall</b> to see far, <b>catching less sun</b> at midday and <b>saving energy</b> on long walks (human walking uses about a quarter of a chimpanzee’s energy). These are hypotheses still being studied, and there may be more than one reason.')}</p></article>
            <article><div class="ico">🌳</div><h3>${T('是灌木，不是梯子', 'A bush, not a ladder')}</h3><p>${T('人類演化不是從猿一路排隊變成人。像一叢<b>灌木</b>，分出很多枝：雷托利 A 地點和 G 地點的腳印不一樣，表示 366 萬年前就有<b>至少兩種人族</b>同時住在那裡；後來的直立人和鮑氏傍人，也在同一個湖邊留下腳印。', 'Human evolution is not a queue from ape to human. It is like a <b>bush</b> with many branches: the Site A and Site G prints at Laetoli differ, so <b>at least two kinds of hominin</b> lived there 3.66 million years ago; later, Homo erectus and Paranthropus boisei left prints on the same lakeshore.')}</p></article>
          </div>
          <p class="more">${T('雷托利在東非的坦尚尼亞。附近的薩迪曼火山噴出火山灰，一場小雨讓灰變得濕濕的，動物和人族走過去就留下腳印；太陽把灰曬硬，新的火山灰再蓋上去，腳印就保存了 366 萬年。1976 年先找到動物的腳印，1978 年找到人族的腳印。很多人說這是「媽媽牽著小孩」，其實科學家不知道他們是什麼關係。', 'Laetoli is in Tanzania, East Africa. Ash from the nearby Sadiman volcano was dampened by light rain, so animals and hominins left prints as they walked; the sun baked the ash hard and new ash covered it, preserving the prints for 3.66 million years. Animal tracks were found there in 1976 and the hominin prints in 1978. People often call it “a mother holding her child’s hand”, but scientists do not actually know how the walkers were related.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：人類演化是一叢灌木、老祖宗站起來的豪賭、南方古猿，還有雷托利火山灰上的腳印。', 'This experiment game goes with this episode of Science Good Listen: human evolution as a bush, our ancestors’ gamble on standing up, the australopiths and the footprints in the Laetoli ash.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); walkKey = ''; detectKey = '';
    canvas.style.touchAction = tab === 'walk' ? 'manipulation' : 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const pt = (e) => { const r = canvas.getBoundingClientRect(); return { px: e.clientX - r.left, py: e.clientY - r.top }; };
    canvas.onpointerdown = (e) => {
      ac();
      const { px, py } = pt(e);
      if (tab === 'walk') {
        if (cg.stage === 'ready' || cg.stage === 'walk') { e.preventDefault(); foot(px < cw / 2 ? 'L' : 'R'); }
        return;
      }
      const x = wx(px), y = wy(py);
      if (fr.stage === 'detect') {
        const r = DETECT[fr.r];
        if (r.spot) { let hit = null; for (const id of SPOT_IDS) { const p = spotXY(id); if (Math.hypot(p.x - x, p.y - y) < 70) hit = id; } if (hit) detAnswer(hit); }
        else if (Math.abs(y) < 300) detAnswer(x < 0 ? 0 : 1);
      } else if (fr.stage === 'measure') {
        const m = M.MEASURE[fr.m], y0 = MS.y0;
        if (!fr.measured.includes(m.id) && Math.abs(x - (MS.cx + 156)) < 90) { fr.dragging = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } setLen((y0 - y) / MS.px); }
      } else if (fr.stage === 'bush') {
        if (y > BX.y0 - 80 && y < BX.y1 + 110) { fr.dragging = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } setTime(M.posToT((x - BX.x0) / (BX.x1 - BX.x0))); }
      }
    };
    canvas.onpointermove = (e) => {
      if (!fr.dragging) return;
      const { px, py } = pt(e), x = wx(px), y = wy(py);
      if (fr.stage === 'measure') setLen((MS.y0 - y) / MS.px);
      else if (fr.stage === 'bush') setTime(M.posToT((x - BX.x0) / (BX.x1 - BX.x0)));
    };
    canvas.onpointerup = canvas.onpointercancel = () => {
      if (!fr.dragging) return;
      fr.dragging = false;
      if (fr.stage === 'measure') setLen(fr.len);
      else if (fr.stage === 'bush') setTime(fr.t);
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const isKey = (e, list) => list.includes(e.key);
  const K_L = ['ArrowLeft', 'a', 'A', 'f', 'F'], K_R = ['ArrowRight', 'd', 'D', 'j', 'J'], K_Q = ['ArrowDown', 's', 'S', 'Shift'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .nudge')) return;
    if (tab === 'walk') {
      if (cg.stage === 'walk' || cg.stage === 'ready') {
        if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
        if (isKey(e, K_L)) { if (!e.repeat) foot('L'); e.preventDefault(); }
        else if (isKey(e, K_R)) { if (!e.repeat) foot('R'); e.preventDefault(); }
        else if (isKey(e, K_Q) && cg.stage === 'walk') { cg.keys.quad = true; e.preventDefault(); }
        else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startWalk(); e.preventDefault(); }
      }
    } else if (fr.stage === 'measure' && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { ac(); setLen(fr.len + (e.key === 'ArrowUp' ? 0.5 : -0.5)); e.preventDefault(); }
    else if (fr.stage === 'bush' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.repeat) { ac(); jumpMoment(e.key === 'ArrowRight' ? 1 : -1); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (isKey(e, K_Q)) cg.keys.quad = false; });
  window.addEventListener('blur', () => { cg.keys = { quad: false }; cg.held = { quad: false }; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      if (tab === 'walk') { stepWalk(dt); fit(); world(); drawWalk(); }
      else { stepDetect(dt); if (fr.auto) autoDetect(dt); fit(); world(); if (fr.stage === 'detect') drawDetect(); else if (fr.stage === 'measure') drawMeasure(); else if (fr.stage === 'bush' || fr.stage === 'done') drawBush(); updateDetect(); }
      screen();
    }
  }
  // 測試和分享圖用：自動把腳印偵探做一遍
  function autoDetect(dt) {
    fr.autoT += dt; if (fr.autoT < 0.7) return; fr.autoT = 0;
    if (fr.stage === 'detect') { if (fr.ok) detNext(); else { const r = DETECT[fr.r]; detAnswer(r.spot || r.ok); } }
    else if (fr.stage === 'measure') { if (fr.measured.includes(M.MEASURE[fr.m].id)) measureNext(); else setLen(M.MEASURE[fr.m].cm); }
    else if (fr.stage === 'bush') { if (fr.visited.length < M.MOMENTS.length) jumpMoment(1); else bushQuiz('bush'); }
    else fr.auto = false;
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetWalk(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__laetoli = { cg, fr, M, startWalk, retry, demo, foot, selectLevel, setTab, detAnswer, detNext, setLen, measureNext, setTime, jumpMoment, bushQuiz, resetDetect, autoDetect() { fr.auto = true; }, play(i) { if (tab !== 'walk') setTab('walk'); if (i !== undefined) cg.lv = i; cg.stage = 'ready'; resetWalk(); cg.auto = true; startWalk(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
