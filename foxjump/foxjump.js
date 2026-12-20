'use strict';
// 狐狸雪地跳——聽聲音、面向東北、讓磁場幫忙量距離，撲進雪裡抓老鼠（雪地捕鼠跳），
// 再當 60 年的狐狸農場主人，每一代挑最溫順的狐狸（狐狸農場 60 年）。規則和數字來自 foxjump-model.js。
(() => {
  const C = window.CONFIG, M = window.FoxjumpModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'jump';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const pct = (v) => `${Math.round(v * 100)}%`;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    learn: { ico: '🐾', name: ['學捕鼠跳', 'Learn to pounce'], short: ['學跳', 'Learn'] },
    deep: { ico: '❄️', name: ['好深的雪', 'Deep snow'], short: ['深雪', 'Deep'] },
    wind: { ico: '💨', name: ['大風和會跑的老鼠', 'Wind and running mice'], short: ['風大', 'Windy'] },
    night: { ico: '🌙', name: ['天黑了，只能用聽的', 'Dark: listen only'], short: ['天黑', 'Night'] },
    czech: { ico: '🇨🇿', name: ['捷克的雪地田野', 'A snowy Czech field'], short: ['捷克', 'Czechia'] },
  };
  const READY = {
    learn: ['雪下面躲著一隻老鼠，看不到，只聽得到<b>吱吱聲</b>（雪上的圈圈）。狐狸的耳朵會轉向聲音，可是<b>聽不出有多遠</b>。<b>在雪地上按住拖曳</b>，讓狐狸走到聲音在牠<b>東北方</b>的地方，讓藍色的<b>🧲 磁場圈</b>罩住圈圈，再<b>按住蓄力、在綠色區放開</b>！', 'A mouse is hiding under the snow. You cannot see it, only hear it <b>squeak</b> (the rings on the snow). The fox’s ears turn towards the sound, but they <b>cannot tell how far</b> it is. <b>Press and drag on the snow</b> to walk until the sound is to the fox’s <b>north-east</b>, put the blue <b>🧲 magnetic ring</b> over the squeaks, then <b>hold to power up and let go in the green zone</b>!'],
    deep: ['<b>雪好深！</b>走路變慢，聲音也悶悶的，吱吱聲的圈圈會<b>前後亂跳</b>。不知道多遠？那就用<b>磁場圈</b>量！', '<b>Deep snow!</b> Walking is slow and the sound is muffled, so the squeak rings <b>jump back and forth</b>. Not sure how far? Use the <b>magnetic ring</b> to measure!'],
    wind: ['<b>風好大</b>，聲音被吹得更亂。這裡的老鼠還會在雪下<b>跑來跑去</b>：跑的時候不會叫，雪會鼓起一條線。等牠<b>停下來吱吱叫</b>，再撲！', 'It is <b>very windy</b>, which scrambles the sound even more. These mice also <b>run about</b> under the snow: they are silent while running, and the snow bulges in a line. Wait until one <b>stops and squeaks</b>, then pounce!'],
    night: ['<b>天黑了</b>，什麼都看不到，只聽得到。耳朵會告訴你<b>方向</b>（白色的光錐），可是距離呢？讓狐狸面向<b>東北</b>，慢慢走，聽到<b>「叮」、磁場圈亮起來</b>，老鼠就在圈裡！', '<b>It is dark</b>, so you can only listen. The ears tell you the <b>direction</b> (the white cone of light), but how far? Turn the fox to the <b>north-east</b> and walk slowly. When you hear a <b>“ding” and the magnetic ring lights up</b>, the mouse is inside it!'],
    czech: ['最後一關：<b>捷克的雪地田野</b>。2008 到 2010 年，研究者在這裡看紅狐捕鼠跳了將近 600 次。<b>120 秒</b>內抓 <b>4 隻</b>，最後比比看：你朝東北跳的成功率，和真的狐狸像不像？', 'The last level: <b>a snowy field in the Czech Republic</b>. From 2008 to 2010, researchers watched red foxes make nearly 600 mousing jumps here. Catch <b>4 mice</b> in <b>120 seconds</b>, then compare: is your north-east success rate like the real foxes’?'],
  };
  const MISS = {
    short: ['<b>跳太近了，頭插進雪裡！</b>老鼠在更遠的地方。', '<b>Too short, head-first into the snow!</b> The mouse was further away.'],
    long: ['<b>跳太遠了，飛過頭！</b>老鼠在你的尾巴後面。', '<b>Too far, you flew right over it!</b> The mouse was behind your tail.'],
    side: ['<b>方向歪了！</b>老鼠在旁邊。', '<b>Wrong direction!</b> The mouse was off to the side.'],
    moved: ['<b>老鼠跑掉了！</b>牠在雪下跑的時候不會叫，你聽到的是舊的位置。', '<b>The mouse moved!</b> It is silent while running, so you heard where it used to be.'],
  };
  const FIX = {
    guess: ['改進：沒有對齊東北，只能<b>用猜的</b>。走到聲音在<b>東北方</b>的地方，讓<b>🧲 磁場圈</b>罩住吱吱聲，就知道距離了！', 'Fix: without facing north-east you can only <b>guess</b>. Walk until the sound is to the <b>north-east</b> and the <b>🧲 magnetic ring</b> covers the squeaks. Then you know the distance!'],
    ring: ['改進：方向對了，可是老鼠<b>不在圈裡</b>。往前或往後走一點，等<b>圈亮起金色</b>再跳。', 'Fix: the direction was right but the mouse was <b>not inside the ring</b>. Step forwards or backwards until the <b>ring glows gold</b>, then jump.'],
    zone: ['改進：要在蓄力條的<b>綠色區</b>放開，磁場才幫得上忙。', 'Fix: let go while the power bar is in the <b>green zone</b>, so the field can help.'],
    moved: ['改進：看雪地，<b>鼓起來的線停住、又開始吱吱叫</b>，馬上撲！', 'Fix: watch the snow. When the <b>bulge stops and the squeaks start again</b>, pounce straight away!'],
  };
  const END_FAIL = {
    hungry: ['<b>跳不動了，肚子餓扁了……</b>每撲空一次，就浪費好多力氣。', '<b>Too tired to jump, and so hungry…</b> Every miss wastes a lot of energy.'],
    time: ['<b>太陽下山了！</b>時間到，還沒抓夠。', '<b>The sun has set!</b> Time is up and you have not caught enough.'],
  };
  const CLEAR = {
    learn: ['<b>抓到了！</b>這就是<b>捕鼠跳</b>：紅狐跳得高高的，頭朝下撲進雪裡，壓住看不到的老鼠。', '<b>Got it!</b> That is the <b>mousing pounce</b>: a red fox leaps high and dives head-first into the snow to pin a mouse it cannot see.'],
    deep: ['<b>深雪也難不倒你！</b>聲音越亂，越要靠<b>磁場圈</b>量距離。', '<b>Even deep snow could not stop you!</b> The messier the sound, the more the <b>magnetic ring</b> helps you judge distance.'],
    wind: ['<b>等對時機了！</b>老鼠停下來吱吱叫，才知道牠在哪裡。', '<b>Perfect timing!</b> Only when a mouse stops and squeaks do you know where it is.'],
    night: ['<b>天黑也抓得到！</b>看不到，就靠耳朵聽方向、磁場量距離。研究者猜，真的狐狸可能也是這樣。', '<b>You can even hunt in the dark!</b> When you cannot see, ears give the direction and the field gives the distance. Researchers suspect real foxes might do the same.'],
    czech: ['<b>你是捷克田野的捕鼠高手！</b>', '<b>You are a champion mouser of the Czech fields!</b>'],
  };
  const REC = {
    mousing: { ico: '🦊', name: ['捕鼠跳', 'Mousing'], date: ['冬天', 'Winter'], text: ['紅狐在雪地裡聽到雪下的老鼠，會跳起來、頭朝下撲進雪裡壓住牠，英文叫 mousing。狐狸犬科的家族，卻常常像貓一樣<b>獨自</b>打獵。', 'When a red fox hears a mouse under the snow, it leaps up and dives head-first to pin it. This is called mousing. Foxes belong to the dog family, yet like cats they usually hunt <b>alone</b>.'], how: ['過第 1 關', 'Clear level 1'] },
    faceplant: { ico: '🙃', name: ['一頭栽進雪裡', 'Face-plant'], date: ['常常', 'Often'], text: ['真的狐狸也常常撲空！研究裡，不是朝東北或西南跳的，成功的不到 2 成。撲空了，拔出頭來再試一次。', 'Real foxes miss a lot too! In the study, jumps that were not towards the north-east or south-west succeeded less than 2 times in 10. Pull your head out and try again.'], how: ['撲空一次', 'Miss once'] },
    czech: { ico: '🧭', name: ['捷克的狐狸研究', 'The Czech fox study'], date: ['2011', '2011'], text: ['研究者在捷克記錄 84 隻紅狐、將近 600 次捕鼠跳：狐狸最常朝<b>磁北往東大約 20 度</b>跳，在高草和雪地裡這樣跳最常抓到（大約 73%），其他方向只有 18%。用磁場量距離還是<b>假說</b>。', 'Researchers in the Czech Republic recorded 84 red foxes making nearly 600 mousing jumps. The foxes most often jumped <b>about 20 degrees east of magnetic north</b>, and in tall grass and snow those jumps caught the most (about 73%), compared with 18% in other directions. Using the field to judge distance is still a <b>hypothesis</b>.'], how: ['過第 5 關', 'Clear level 5'] },
    farm: { ico: '🧑‍🔬', name: ['狐狸農場開始', 'The fox farm begins'], date: ['1959', '1959'], text: ['俄羅斯新西伯利亞的科學家別利亞耶夫，開始只挑<b>最不怕人</b>的銀狐生小狐狸，後來由特魯特接手，做了 60 多年。', 'In Novosibirsk, Russia, scientist Dmitry Belyaev began breeding only the silver foxes that were <b>least afraid of people</b>. Lyudmila Trut later took over, and the work went on for more than 60 years.'], how: ['選第一對爸爸媽媽', 'Pick the first parents'] },
    floppy: { ico: '🐶', name: ['第一隻垂耳狐狸', 'The first floppy ears'], date: ['1969', '1969'], text: ['大約第 10 代，農場出生了一隻耳朵垂下來的小母狐，名字叫「夢想」。科學家只挑溫順，沒有挑耳朵，耳朵卻跟著變了！', 'Around the 10th generation a female pup was born with floppy ears. She was named Mechta, “Dream”. The scientists chose only for tameness, not ears, yet the ears changed too!'], how: ['看到一隻垂耳小狐狸', 'See a floppy-eared pup'] },
    london: { ico: '🏙️', name: ['城市狐狸', 'City foxes'], date: ['2020', '2020'], text: ['比較倫敦一帶的城市狐狸和鄉下狐狸的頭骨：城市狐狸的<b>口鼻比較短、比較寬</b>，腦殼比較小，有點像馴化動物的變化。原因還在研究。', 'Comparing the skulls of city and country foxes in and around London: city foxes have <b>shorter, wider snouts</b> and smaller braincases, a bit like the changes in domesticated animals. Why is still being studied.'], how: ['答對城市狐狸四題', 'Answer the four city fox questions'] },
  };
  const KIND = {
    bite: { ico: '😾', name: ['會咬人', 'Bites'], say: ['嘶——！', 'Hisss!'] },
    hide: { ico: '🙈', name: ['躲起來', 'Hides'], say: ['……', '…'] },
    calm: { ico: '🙂', name: ['讓人摸', 'Lets you pat it'], say: ['', ''] },
    friendly: { ico: '🥰', name: ['搖尾巴、嗚嗚叫', 'Wags and whines'], say: ['嗚嗚～', 'Whine!'] },
  };
  const QUIZ = [
    { q: ['農場只挑「溫順」，為什麼耳朵、尾巴和毛色也跟著變了？', 'The farm chose only for tameness, so why did ears, tails and coats change too?'],
      a: [['🧬 管「怕不怕」和管「長相」的，可能來自同一群胚胎細胞（神經脊細胞，還是假說）', '🧬 What controls fear and what controls looks may come from the same group of embryo cells (the neural crest, still a hypothesis)'], ['🎨 農場的人把牠們染了色', '🎨 The farmers dyed them'], ['✂️ 農場的人幫牠們剪耳朵', '✂️ The farmers trimmed their ears']],
      ok: 0, why: [['對！這叫「馴化症候群」：狗、豬、兔子被馴化後也常出現垂耳、花斑。不過也有科學家說，農場的狐狸本來就有一些這種特徵，大家還在討論。', 'Yes! This is called the “domestication syndrome”: dogs, pigs and rabbits often got floppy ears and patchy coats when tamed. Some scientists say the farm foxes already had some of these traits, and the debate goes on.'], ['沒有人染色喔！花斑是小狐狸生出來就有的。', 'Nobody dyed them! The patchy coats were there when the pups were born.'], ['沒有人剪耳朵，垂耳是生出來就這樣的。', 'Nobody trimmed anything. The pups were born with floppy ears.']] },
    { q: ['左邊和右邊是鄉下狐狸和城市狐狸的頭骨。哪一個是城市狐狸？', 'The skulls on the left and right belong to a country fox and a city fox. Which is the city fox?'],
      a: [['🅰️ 左邊：口鼻又長又尖', '🅰️ Left: long, pointed snout'], ['🅱️ 右邊：口鼻比較短、比較寬', '🅱️ Right: shorter, wider snout']],
      ok: 1, why: [['再看一次：2020 年的研究發現，城市狐狸的口鼻比較<b>短、寬</b>。', 'Look again: the 2020 study found city foxes have <b>shorter, wider</b> snouts.'], ['答對了！倫敦一帶的城市狐狸，口鼻比較<b>短、寬</b>，腦殼也比較小，有點像馴化的動物。', 'Right! City foxes in and around London have <b>shorter, wider</b> snouts and smaller braincases, a little like tame animals.']] },
    { q: ['城市狐狸的口鼻為什麼可能變了？', 'Why might city foxes’ snouts have changed?'],
      a: [['🗑️ 城市裡常找人類留下的食物，不太需要追捕跑很快的獵物（還在研究）', '🗑️ In cities they often eat food left by people and chase fewer fast prey (still being studied)'], ['😷 城市狐狸要戴口罩', '😷 City foxes wear masks'], ['🚗 牠們學會開車了', '🚗 They learned to drive']],
      ok: 0, why: [['研究者猜，找人類留下的食物和追老鼠、兔子需要的嘴不一樣。這是個還在研究的好問題！', 'Researchers suspect that scavenging human food needs a different mouth from chasing mice and rabbits. It is a great question that is still being studied!'], ['哈哈，狐狸不戴口罩！想想牠們在城市吃什麼。', 'Ha, foxes do not wear masks! Think about what they eat in cities.'], ['狐狸不會開車啦！想想牠們在城市吃什麼。', 'Foxes cannot drive! Think about what they eat in cities.']] },
    { q: ['在公園或山上看到野生狐狸，要怎麼做？', 'You see a wild fox in a park or on a hill. What should you do?'],
      a: [['🔭 遠遠看就好：不靠近、不餵、不摸', '🔭 Just watch from far away: do not go near, feed or touch it'], ['🌭 拿香腸餵牠', '🌭 Feed it a sausage'], ['🤗 抱回家當寵物', '🤗 Take it home as a pet']],
      ok: 0, why: [['沒錯！野生狐狸會咬人，也可能帶狂犬病等疾病。連農場馴化的狐狸都不適合當寵物。', 'Exactly! Wild foxes may bite and can carry diseases such as rabies. Even the tame farm foxes make poor pets.'], ['不要餵！被餵習慣的狐狸會靠近人，可能咬人，也可能帶狂犬病。', 'Do not feed it! Foxes that get used to being fed come close to people, may bite and can carry rabies.'], ['野生狐狸不是寵物，會咬人，也可能帶病。遠遠看就好！', 'Wild foxes are not pets. They may bite and carry disease. Just watch from far away!']] },
  ];

  // ---------- 狀態 ----------
  let records = load('kidsci-foxjump-records', []).filter((k) => REC[k]);
  let best = load('kidsci-foxjump-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let farmDone = load('kidsci-foxjump-farm', {}); if (typeof farmDone !== 'object' || !farmDone || Array.isArray(farmDone)) farmDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared().length ? Math.max(...cleared()) + 1 : 0);
  const jg = { lv: 0, s: M.start(0), stage: 'ready', walk: null, keys: { x: 0, y: 0, charge: false }, held: { btn: false }, ptr: null, tries: 1, demo: false, auto: false, acc: 0, stars: 0, newBest: false, showRec: null, fresh: null, flee: null, reveal: null, endT: 0, seed: 1, cam: null };
  const fm = { stage: 'pick', round: 0, mu: M.FARM.START, pups: M.litter(M.FARM.START, 11), picked: [], q: 0, picked2: null, wrong: null, history: [M.FARM.START], fx: 0, seed: 11 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); jg.fresh = id; save('kidsci-foxjump-records', records);
    floatText(`🃏 ${T('拿到紀錄卡！', 'New record card!')}`, 0, -40, true);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null, wind: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor();
        comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.3;
        audio.out = a.createGain(); audio.out.gain.value = 0.6;
        audio.out.connect(comp).connect(a.destination);
        const n = a.sampleRate * 2, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
        let lo = 0;
        for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; lo = (lo + 0.02 * w) / 1.02; d[i] = lo * 3.2 + w * 0.25; }
        audio.noise = buf;
      }
      if (audio.ctx.state === 'suspended') audio.ctx.resume();
      return audio.ctx;
    } catch { return null; }
  }
  function tone(type, f0, f1, dur, gain, delay = 0, pan = 0) {
    const a = ac(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o.connect(g);
    if (pan && a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); node = node.connect(p); }
    node.connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(type, f0, f1, dur, gain, delay = 0, q = 0.7) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  const pop = (f = 520, g = 0.14) => tone('sine', f, f * 0.4, 0.18, g);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  /** 老鼠吱吱叫：左右聲道跟著方向，雪深的時候小聲。 */
  function squeak(pan, vol = 1) {
    const f = rnd(2900, 3500);
    tone('sine', f, f * 1.18, 0.05, 0.05 * vol, 0, pan); tone('sine', f * 1.05, f * 1.25, 0.05, 0.045 * vol, 0.08, pan);
  }
  function chime() { tone('sine', 1046, 1050, 0.5, 0.07); tone('sine', 1568, 1572, 0.6, 0.05, 0.08); tone('triangle', 2093, 2100, 0.4, 0.03, 0.16); }
  function whoosh() { burst('bandpass', 600, 2400, 0.4, 0.22, 0, 1.2); }
  function poof() { burst('lowpass', 1400, 120, 0.45, 0.6); tone('sine', 160, 60, 0.25, 0.22); }
  function boing() { tone('sine', 420, 140, 0.45, 0.16, 0.05); tone('square', 210, 90, 0.2, 0.04, 0.05); }
  function vib(p) { try { if (!reduce && navigator.vibrate) navigator.vibrate(p); } catch { /* 沒有震動也沒關係 */ } }
  function fanfare() { [523, 659, 784, 1046].forEach((f, i) => tone('triangle', f, f, 0.22, 0.09, i * 0.11)); tone('sine', 1568, 1568, 0.6, 0.06, 0.5); }
  function setWind(level) {
    const a = level > 0 ? ac() : audio.ctx; if (!a || !audio.noise) return;
    const t = a.currentTime;
    if (!audio.wind) {
      if (level <= 0) return;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), depth = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.value = 500; g.gain.value = 0.0001;
      lfo.frequency.value = 0.25; depth.gain.value = 260; lfo.connect(depth).connect(f.frequency);
      src.connect(f).connect(g).connect(audio.out); src.start(); lfo.start();
      audio.wind = { g };
    }
    audio.wind.g.gain.cancelScheduledValues(t); audio.wind.g.gain.setTargetAtTime(Math.max(0.0001, level), t, 0.3);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) setWind(0); });

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const K = 0.72;   // 雪地斜斜看過去：南北方向壓扁
  const SKY = 112;
  const gy = (y) => -y * K;
  let cam = { s: 1, ox: 0, oy: 0 };
  const sx = (X) => cam.ox + X * cam.s, sy = (Y) => cam.oy + Y * cam.s;
  function fit(instant = false) {
    let want;
    if (tab === 'jump') {
      const X0 = -320, X1 = 320, Y0 = gy(300) - SKY, Y1 = gy(-300) + 26;
      const full = Math.min(cw / (X1 - X0), ch / (Y1 - Y0));
      const s = Math.max(full, cw < 600 ? 0.8 : 1);
      const f = jg.s.fox, fx = f.x, fy = gy(f.y) - 30;
      let cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2;
      const vw = cw / s, vh = ch / s;
      if (vw < X1 - X0) cx = clamp(fx, X0 + vw / 2, X1 - vw / 2);
      if (vh < Y1 - Y0) cy = clamp(fy, Y0 + vh / 2, Y1 - vh / 2);
      want = { s, ox: cw / 2 - cx * s, oy: ch / 2 - cy * s };
    } else {
      const s = Math.min(cw / 660, ch / 520);
      want = { s, ox: cw / 2, oy: ch / 2 + 10 * s };
    }
    if (instant || !jg.cam || reduce) cam = want;
    else { const k = 0.12; cam = { s: mix(cam.s, want.s, k), ox: mix(cam.ox, want.ox, k), oy: mix(cam.oy, want.oy, k) }; }
    jg.cam = cam;
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 420;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit(true);
  }
  function world() { const j = shake > 0 ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  /** 在畫面座標寫字（有描邊），不會超出畫布。 */
  function text(str, px, py, { size = 13, color = '#fff', align = 'center', weight = 800, outline = 'rgba(8,20,36,.85)' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(str).width;
    const lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = cw - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    px = clamp(px, lo, Math.max(lo, hi));
    if (outline) { ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(str, px, py); }
    ctx.fillStyle = color; ctx.fillText(str, px, py);
  }
  function label(str, X, Y, opt) { screen(); text(str, sx(X), sy(Y), opt); world(); }
  let floatAt = 0;
  /** 飄出來的字：很快連著出現時，一個一個排隊，不要疊在一起。 */
  function floatText(str, X, Y, big = false) {
    const box = $('#float'); if (!box) return;
    const now = performance.now(), wait = Math.max(0, floatAt - now);
    if (wait > 1600) return;   // 排太多就不要了
    floatAt = now + wait + 750;
    const px = clamp(sx(X), 90, cw - 90), py = clamp(sy(Y), 60, ch - 40);
    setTimeout(() => {
      const el = document.createElement('span');
      el.textContent = str; if (big) el.className = 'big';
      el.style.left = `${px}px`; el.style.top = `${py}px`;
      box.append(el);
      const w = el.offsetWidth; if (w) el.style.left = `${clamp(px, w / 2 + 8, Math.max(w / 2 + 8, cw - w / 2 - 8))}px`;   // 長的字不要被切掉
      setTimeout(() => el.remove(), 1600);
    }, wait);
  }

  // ---------- 粒子：雪花、雪粉、彩帶 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'snow') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'wind') { p.vy += Math.sin(time * 3 + p.rot) * 20 * dt; }
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'heart' || p.kind === 'note') { p.vy -= 10 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = Math.min(1, (p.life / p.max) * 2);
      if (p.kind === 'snow' || p.kind === 'wind') { ctx.fillStyle = `rgba(255,255,255,${p.kind === 'wind' ? 0.85 * a : a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = a; ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'heart' || p.kind === 'note') { ctx.globalAlpha = a; ctx.font = `${p.r}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = p.col || '#ff7aa8'; ctx.fillText(p.kind === 'heart' ? '♥' : '♪', p.x, p.y); ctx.globalAlpha = 1; }
    }
  }
  function snowBurst(X, Y, n = 36, power = 1) { for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(40, 200) * power; puff(X + rnd(-10, 10), Y, Math.cos(a) * v, Math.sin(a) * v, 'snow', rnd(1.5, 4.5), rnd(0.5, 1.1)); } }
  function confetti(X, Y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 60; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 260); puff(X + rnd(-20, 20), Y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.4, 2.4), cols[i % cols.length]); }
  }

  // ---------- 畫狐狸（側面，往右看；原點在腳下） ----------
  const PAL = {
    red: { fur: '#e9772d', fur2: '#c85a1c', light: '#fff6ea', dark: '#3b2016', ear: '#2b1a14' },
    silver: { fur: '#59606d', fur2: '#3a3f4a', light: '#eef1f5', dark: '#16181d', ear: '#1b1d22' },
  };
  /**
   * o：pal、pose（stand/walk/crouch/sit/hide/snarl）、ph（動畫相位）、floppy、curly、piebald、wag（搖尾巴）、mouse（嘴裡有老鼠）、earsBack
   */
  function drawFox(o) {
    const P = PAL[o.pal || 'red'], ph = o.ph || 0, cr = o.pose === 'crouch' ? 1 : o.pose === 'hide' ? 0.8 : o.pose === 'snarl' ? 0.5 : 0;
    const sit = o.pose === 'sit';
    const by = -25 + cr * 8;               // 身體中心高度
    const step = o.pose === 'walk' ? Math.sin(ph * 10) : 0;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // 尾巴
    ctx.save();
    if (o.curly) {
      ctx.translate(-22, by - 4);
      ctx.rotate(Math.sin(ph * (o.wag ? 14 : 2)) * (o.wag ? 0.25 : 0.05));
      ctx.strokeStyle = P.fur; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-18, -4, -22, -26, -8, -30); ctx.stroke();
      ctx.fillStyle = P.light; ctx.beginPath(); ctx.arc(-6, -30, 6, 0, 7); ctx.fill();
    } else {
      ctx.translate(-24, by + (sit ? 14 : 0));
      ctx.rotate((sit ? 0.5 : -0.12) + Math.sin(ph * (o.wag ? 16 : 2.4)) * (o.wag ? 0.35 : 0.06) + (cr ? 0.25 : 0));
      ctx.fillStyle = P.fur2; ctx.beginPath(); ctx.ellipse(-22, 4, 25, 9.5, 0.2, 0, 7); ctx.fill();
      ctx.fillStyle = P.fur; ctx.beginPath(); ctx.ellipse(-20, 2, 22, 7.5, 0.2, 0, 7); ctx.fill();
      ctx.fillStyle = P.light; ctx.beginPath(); ctx.ellipse(-42, 9, 7.5, 6, 0.2, 0, 7); ctx.fill();
    }
    ctx.restore();
    // 腳（遠的那兩隻比較暗）
    const leg = (x, sw, far) => {
      ctx.strokeStyle = far ? '#1e120d' : P.dark; ctx.lineWidth = far ? 4.5 : 5.5;
      const hy = by + 6, len = -hy - (sit && x < 0 ? 12 : 0);
      ctx.beginPath(); ctx.moveTo(x, hy); ctx.lineTo(x + sw * 7, hy + len); ctx.stroke();
    };
    leg(-16, -step, true); leg(17, step, true);
    // 身體
    ctx.save(); if (sit) { ctx.translate(-4, by + 6); ctx.rotate(-0.45); ctx.translate(4, -by - 6); }
    ctx.fillStyle = P.fur; ctx.beginPath(); ctx.ellipse(0, by, 26, 12.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = P.fur2; ctx.beginPath(); ctx.ellipse(-2, by - 6, 22, 5, 0, 0, 7); ctx.fill();
    if (o.piebald) { ctx.fillStyle = P.light; ctx.beginPath(); ctx.ellipse(-6, by - 2, 8, 6, 0.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(10, by - 7, 5, 4, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = P.light; ctx.beginPath(); ctx.ellipse(16, by + 3, 10, 8.5, -0.5, 0, 7); ctx.fill();
    ctx.restore();
    leg(-12, step, false); leg(21, -step, false);
    // 頭
    const hx = 25, hy = by - 13 + cr * 10 + (o.pose === 'snarl' ? 3 : 0);
    ctx.save(); ctx.translate(hx, hy);
    if (o.pose === 'hide') ctx.rotate(0.35);
    // 耳朵
    const earBack = o.earsBack ? 0.7 : 0;
    for (const [ex, far] of [[-5, true], [3, false]]) {
      ctx.save(); ctx.translate(ex, -7);
      if (o.floppy) { ctx.rotate(1.9 + (far ? 0.2 : 0)); } else ctx.rotate(-0.15 - earBack + (far ? -0.15 : 0));
      ctx.fillStyle = far ? P.fur2 : P.fur; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(0, -15); ctx.lineTo(6, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = P.ear; ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(0, -12); ctx.lineTo(3.5, -2); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = P.fur; ctx.beginPath(); ctx.ellipse(0, 0, 11.5, 10, 0, 0, 7); ctx.fill();
    // 嘴巴（尖尖的）
    ctx.beginPath(); ctx.moveTo(4, -5); ctx.quadraticCurveTo(14, -3, 21, 2); ctx.lineTo(19, 5); ctx.quadraticCurveTo(10, 8, 2, 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.light; ctx.beginPath(); ctx.moveTo(2, 4); ctx.quadraticCurveTo(10, 8, 19, 5); ctx.quadraticCurveTo(10, 11, 0, 9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(20.5, 2.5, 2.4, 0, 7); ctx.fill();
    if (o.pose === 'snarl') { ctx.fillStyle = '#7a1d1d'; ctx.beginPath(); ctx.moveTo(8, 5); ctx.lineTo(19, 5); ctx.lineTo(10, 10); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(12, 4.5, 1.6, 2.2); ctx.fillRect(15, 4.5, 1.6, 2.2); }
    // 眼睛（直的細縫瞳孔）
    if (o.happy) { ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(5, -2, 2.6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    else { ctx.fillStyle = '#ffd36b'; ctx.beginPath(); ctx.ellipse(5, -2.5, 3.2, 2.4, -0.2, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.fillRect(4.4, -4.6, 1.3, 4.2); }
    if (o.mouse) { ctx.fillStyle = '#9b9aa3'; ctx.beginPath(); ctx.ellipse(20, 9, 7, 4.5, 0.3, 0, 7); ctx.fill(); ctx.strokeStyle = '#c9a0a8'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(14, 8); ctx.quadraticCurveTo(8, 14, 4, 12); ctx.stroke(); ctx.fillStyle = '#d9a3ad'; ctx.beginPath(); ctx.arc(24, 6, 2.2, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  /** 頭插在雪裡：只看得到屁股、後腳和搖來搖去的尾巴。 */
  function drawStuck(ph, pal = 'red') {
    const P = PAL[pal];
    ctx.save();
    ctx.lineCap = 'round';
    // 後腳在空中亂踢
    ctx.strokeStyle = P.dark; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-8, -26); ctx.lineTo(-18 + Math.sin(ph * 18) * 5, -40); ctx.lineTo(-24 + Math.sin(ph * 18) * 5, -36);
    ctx.moveTo(8, -26); ctx.lineTo(18 - Math.sin(ph * 18 + 1) * 5, -40); ctx.lineTo(24 - Math.sin(ph * 18 + 1) * 5, -36); ctx.stroke();
    // 屁股和身體
    ctx.fillStyle = P.fur2; ctx.beginPath(); ctx.ellipse(0, -10, 15, 16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = P.fur; ctx.beginPath(); ctx.ellipse(0, -16, 14, 14, 0, 0, 7); ctx.fill();
    // 大尾巴搖來搖去
    ctx.save(); ctx.translate(0, -28); ctx.rotate(Math.sin(ph * 12) * 0.55);
    ctx.fillStyle = P.fur2; ctx.beginPath(); ctx.ellipse(0, -20, 10, 23, 0, 0, 7); ctx.fill();
    ctx.fillStyle = P.fur; ctx.beginPath(); ctx.ellipse(-1, -18, 7.5, 19, 0, 0, 7); ctx.fill();
    ctx.fillStyle = P.light; ctx.beginPath(); ctx.ellipse(0, -40, 7.5, 8, 0, 0, 7); ctx.fill();
    ctx.restore();
    // 雪堆
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, 0, 26, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#dfeaf6'; ctx.beginPath(); ctx.ellipse(0, 3, 24, 5, 0, 0, Math.PI); ctx.fill();
    ctx.restore();
  }

  // ---------- 玩法一：雪地捕鼠跳 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(jg.lv);
  function resetHunt() {
    jg.seed = (jg.seed * 7 + 3) % 9973;
    Object.assign(jg, { s: M.start(jg.lv, jg.seed), stage: 'ready', walk: null, acc: 0, stars: 0, newBest: false, flee: null, reveal: null, endT: 0, demo: false, auto: false });
    jg.held = { btn: false }; jg.keys = { x: 0, y: 0, charge: false }; jg.ptr = null;
    parts.length = 0; prints.length = 0; setWind(0);
    if (tab === 'jump' && canvas) fit(true);
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || jg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); jg.lv = i; jg.tries = 1; jg.showRec = null; resetHunt(); pop(560, 0.1); renderPanel();
  }
  function startHunt(demo = false) {
    if (jg.stage === 'play') return;
    ac(); if (jg.stage !== 'ready') resetHunt();
    jg.demo = !!demo; jg.stage = 'play'; jg.showRec = null; jg.fresh = null;
    tone('sine', 300, 700, 0.3, 0.08);
    if (lvNow().wind) setWind(0.12);
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (jg.stage === 'play') return; jg.tries++; resetHunt(); startHunt(); }
  function demo() { if (jg.stage === 'play') return; resetHunt(); startHunt(true); }
  function finishHunt() {
    const s = jg.s, lv = lvNow(); jg.stage = 'end'; jg.endT = 0; setWind(0);
    jg.held.btn = false; jg.keys.charge = false;
    if (s.res === 'win') {
      jg.stars = M.stars(s, jg.lv); fanfare(); vib([60, 40, 60, 40, 160]);
      confetti(s.fox.x, gy(s.fox.y) - 40);
      floatText(T('抓夠了！', 'Got them all!'), s.fox.x, gy(s.fox.y) - 90, true);
      if (!jg.demo) {
        jg.newBest = jg.stars > (best[jg.lv] || 0);
        if (jg.newBest) { best[jg.lv] = jg.stars; save('kidsci-foxjump-stars', best); }
        if (lv.id === 'learn') unlock('mousing');
        if (lv.id === 'czech') unlock('czech');
      }
    } else {
      tone('sine', 400, 160, 0.7, 0.12); vib([120, 60, 120]);
    }
    renderPanel();
  }
  function onEvents(ev) {
    const s = jg.s, lv = lvNow(), f = s.fox;
    for (const e of ev) {
      if (e === 'squeak') {
        const m = s.mouse, pan = clamp((m.x - f.x) / 220, -1, 1), d = M.dist(f.x, f.y, m.x, m.y);
        squeak(pan, (lv.deep ? 0.55 : 1) * clamp(1.4 - d / 400, 0.4, 1.2));
        const rp = s.ripples[s.ripples.length - 1];
        if (rp && !lv.dark) for (let k = 0; k < 5; k++) puff(rp.x + rnd(-5, 5), gy(rp.y), rnd(-25, 25), rnd(-70, -30), 'snow', rnd(1, 2), 0.5);
        if (lv.dark) { const b = M.dirOf(M.bearing(f.x, f.y, m.x, m.y)); puff(f.x + b.x * 34, gy(f.y) - 58 + rnd(-4, 4), b.x * 30, -24, 'note', 15, 1, '#dff3ff'); }
      } else if (e === 'lock') { chime(); vib(25); }
      else if (e === 'jump') { whoosh(); snowBurst(f.x, gy(f.y), 10, 0.5); }
      else if (e === 'land') {
        const L0 = s.last;
        snowBurst(L0.x, gy(L0.y), 40); poof(); shake = reduce ? 0 : 0.25;
        if (L0.ok) {
          ding(); setTimeout(() => tone('square', 180, 120, 0.1, 0.08), 120); vib([40, 30, 80]);
          floatText(T('啊嗚！抓到了！', 'Chomp! Got it!'), L0.x, gy(L0.y) - 70, true);
          confetti(L0.x, gy(L0.y) - 20);
        } else {
          boing(); vib(90);
          setTimeout(() => { squeak(0, 1.2); setTimeout(() => squeak(0, 1), 140); }, 250);
          jg.flee = { x0: L0.mx, y0: L0.my, x1: s.mouse.x, y1: s.mouse.y, t: 0 };
          jg.reveal = { x: L0.mx, y: L0.my, t: 0 };
          floatText(T('噗！', 'Pfft!'), L0.x, gy(L0.y) - 60);
          if (!jg.demo) unlock('faceplant');
        }
        renderPanel();
      }
    }
  }
  function walkInput() {
    const f = jg.s.fox;
    if (jg.keys.x || jg.keys.y) { const n = Math.hypot(jg.keys.x, jg.keys.y); jg.walk = null; return { x: f.x + jg.keys.x / n * 40, y: f.y + jg.keys.y / n * 40 }; }
    return jg.walk;
  }
  function stepHunt(dt) {
    stepParts(dt);
    if (jg.flee) { jg.flee.t += dt; if (jg.flee.t > 1.1) jg.flee = null; }
    if (jg.reveal) { jg.reveal.t += dt; if (jg.reveal.t > 2.2) jg.reveal = null; }
    if (jg.stage === 'play') {
      const s = jg.s, lv = lvNow();
      jg.acc += dt;
      while (jg.acc >= DT && jg.stage === 'play') {
        jg.acc -= DT;
        const inp = jg.demo || jg.auto ? M.autopilot(s, lv) : { walk: walkInput(), charge: jg.held.btn || jg.keys.charge };
        const ev = M.step(s, inp, DT, lv);
        if (ev.length) onEvents(ev);
        if (s.res) { finishHunt(); break; }
      }
      if (lv.wind && Math.random() < dt * 30) puff(-cam.ox / cam.s - 10, rnd(gy(300) - 80, gy(-300)), rnd(260, 380), rnd(-10, 30), 'wind', rnd(1, 2.5), 2.6);
      const fx0 = jg.s.fox;
      if (fx0.walking) { const lp = prints[prints.length - 1]; if (!lp || M.dist(lp.x, lp.y, fx0.x, fx0.y) > 14) { prints.push({ x: fx0.x, y: fx0.y, side: (prints.length % 2) * 2 - 1, t: time }); if (prints.length > 80) prints.shift(); } }
    } else if (jg.stage === 'end') jg.endT += dt;
    updateHunt();
  }
  // 遠山、樹、雪地、腳印
  const prints = [];
  const TREES = Array.from({ length: 22 }, (_, i) => ({ x: -330 + i * 31 + rnd(-8, 8), h: rnd(30, 58) }));
  const GRASS = Array.from({ length: 46 }, () => ({ x: rnd(-300, 300), y: rnd(-290, 290), h: rnd(6, 14) }));
  const SPARK = Array.from({ length: 50 }, () => ({ x: rnd(-300, 300), y: rnd(-300, 300), w: rnd(6.28) }));
  const NSTARS = Array.from({ length: 60 }, () => ({ x: rnd(-340, 340), y: rnd(gy(300) - SKY - 60, gy(300) - 30), r: rnd(0.6, 1.6), w: rnd(6.28) }));
  function drawField() {
    const lv = lvNow(), dark = lv.dark, top = gy(300), bot = gy(-300);
    // 天空
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, Math.max(1, sy(top)));
    if (dark) { g.addColorStop(0, '#040a1c'); g.addColorStop(1, '#16264a'); }
    else if (lv.id === 'czech') { g.addColorStop(0, '#5a7fb8'); g.addColorStop(1, '#f2c39a'); }
    else { g.addColorStop(0, '#7fb2e0'); g.addColorStop(1, '#d9ecf8'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, Math.max(0, sy(top)) + 2);
    world();
    if (dark) { for (const st of NSTARS) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 1.5 + st.w); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; ctx.fillStyle = '#fdf6d8'; ctx.beginPath(); ctx.arc(200, top - 74, 16, 0, 7); ctx.fill(); }
    // 遠山
    ctx.fillStyle = dark ? '#1d2c4e' : '#a9c3dc';
    ctx.beginPath(); ctx.moveTo(-400, top); for (let x = -400; x <= 400; x += 40) ctx.lineTo(x, top - 38 - 26 * Math.abs(Math.sin(x * 0.011 + 1.3))); ctx.lineTo(400, top); ctx.fill();
    if (lv.id === 'czech') { // 遠方的小教堂（捷克的鄉下）
      ctx.fillStyle = '#6b5a60'; ctx.fillRect(-160, top - 36, 22, 30); ctx.beginPath(); ctx.moveTo(-162, top - 36); ctx.lineTo(-149, top - 62); ctx.lineTo(-136, top - 36); ctx.fill();
      ctx.fillStyle = '#7d6a70'; ctx.fillRect(-138, top - 24, 34, 18);
    }
    // 樹
    for (const t of TREES) {
      ctx.fillStyle = dark ? '#0f1d2c' : '#2f5a4b';
      ctx.beginPath(); ctx.moveTo(t.x, top - t.h); ctx.lineTo(t.x - t.h * 0.32, top); ctx.lineTo(t.x + t.h * 0.32, top); ctx.fill();
      ctx.fillStyle = dark ? '#3a4a66' : '#f4f8fc'; ctx.beginPath(); ctx.moveTo(t.x, top - t.h); ctx.lineTo(t.x - t.h * 0.12, top - t.h * 0.62); ctx.lineTo(t.x + t.h * 0.12, top - t.h * 0.62); ctx.fill();
    }
    // 雪地
    const sg = ctx.createLinearGradient(0, top, 0, bot);
    if (dark) { sg.addColorStop(0, '#24365a'); sg.addColorStop(1, '#3b5179'); }
    else { sg.addColorStop(0, '#e3eef8'); sg.addColorStop(1, '#ffffff'); }
    ctx.fillStyle = sg; ctx.fillRect(-2000, top, 4000, 2000);
    ctx.strokeStyle = dark ? 'rgba(140,170,220,.18)' : 'rgba(150,180,210,.25)'; ctx.lineWidth = 1.2;
    for (let y = -300; y <= 300; y += 60) { ctx.beginPath(); ctx.moveTo(-320, gy(y)); for (let x = -320; x <= 320; x += 40) ctx.lineTo(x, gy(y) + 3 * Math.sin(x * 0.03 + y)); ctx.stroke(); }
    if (lv.grass || lv.id === 'learn') { ctx.strokeStyle = dark ? '#566b5a' : '#b59f62'; ctx.lineWidth = 1.5; for (const gr of GRASS) { const X = gr.x, Y = gy(gr.y); ctx.beginPath(); for (const [dx, k] of [[-4, 0.7], [-1, 1], [2, 0.85], [5, 0.6]]) { ctx.moveTo(X + dx * 0.6, Y); ctx.quadraticCurveTo(X + dx, Y - gr.h * k * 0.6, X + dx * 1.8, Y - gr.h * k); } ctx.stroke(); ctx.fillStyle = dark ? 'rgba(60,80,110,.5)' : 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(X, Y, 7, 2.4, 0, 0, 7); ctx.fill(); } }
    if (!dark) { for (const p of SPARK) { const a = Math.max(0, Math.sin(time * 2 + p.w)); if (a > 0.85) { ctx.fillStyle = `rgba(255,255,255,${(a - 0.85) * 6})`; ctx.beginPath(); ctx.arc(p.x, gy(p.y), 1.6, 0, 7); ctx.fill(); } } }
  }
  /** 地上的「磁北」指南針（狐狸腳下）。 */
  function footCompass(f) {
    const X = f.x, Y = gy(f.y);
    ctx.strokeStyle = 'rgba(80,110,150,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(X, Y, 34, 34 * K, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = '#e2453b'; ctx.beginPath(); ctx.moveTo(X, Y - 34 * K - 9); ctx.lineTo(X - 5, Y - 34 * K + 1); ctx.lineTo(X + 5, Y - 34 * K + 1); ctx.fill();
  }
  function drawHunt() {
    const s = jg.s, lv = lvNow(), f = s.fox, dark = lv.dark;
    drawField();
    const fX = f.x, fY = gy(f.y);
    // 腳印
    ctx.fillStyle = dark ? 'rgba(10,20,40,.5)' : 'rgba(120,150,190,.45)';
    for (const pr of prints) { const a = clamp(1 - (time - pr.t) / 14, 0, 1); if (a <= 0) continue; ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(pr.x + pr.side * 4, gy(pr.y), 3, 2, 0, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    // 雪下的老鼠在跑：雪鼓起一條線（天黑看不到）
    const m = s.mouse;
    if (!dark && m.mode === 'move' && !s.jump) { ctx.fillStyle = 'rgba(190,210,232,.9)'; for (let k = 0; k < 6; k++) { const px = m.x - m.vx * k * 0.06, py = gy(m.y - m.vy * k * 0.06); ctx.beginPath(); ctx.ellipse(px, py, 7 - k * 0.8, 3 - k * 0.3, 0, 0, 7); ctx.fill(); } }
    // 吱吱聲的漣漪（天黑看不到）
    if (!dark) {
      for (const r of s.ripples) {
        const a = Math.max(0, 1 - r.age / 1.6); if (a <= 0) continue;
        const X = r.x, Y = gy(r.y), rad = 8 + r.age * 34;
        ctx.fillStyle = `rgba(150,185,225,${0.35 * a})`; ctx.beginPath(); ctx.ellipse(X, Y, 7, 7 * K, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = `rgba(40,90,170,${0.8 * a})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(X, Y, rad, rad * K, 0, 0, 7); ctx.stroke();
        if (r.age < 0.6) { ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(X, Y, rad * 0.5, rad * 0.5 * K, 0, 0, 7); ctx.stroke(); label(T('吱吱', 'squeak'), X + 14, Y - 18 - r.age * 24, { size: 13, color: `rgba(30,60,120,${a})`, outline: `rgba(255,255,255,${0.9 * a})` }); }
      }
    }
    // 撲空以後：老鼠其實在這裡
    if (jg.reveal) { const a = Math.min(1, 2.2 - jg.reveal.t); ctx.globalAlpha = a; ctx.strokeStyle = '#e2453b'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.ellipse(jg.reveal.x, gy(jg.reveal.y), 16, 10, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
    if (jg.flee) { const k = ease(Math.min(1, jg.flee.t / 0.9)), X = mix(jg.flee.x0, jg.flee.x1, k), Y = gy(mix(jg.flee.y0, jg.flee.y1, k)) - Math.sin(k * Math.PI) * 30; ctx.font = `22px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.save(); ctx.translate(X, Y); if (jg.flee.x1 < jg.flee.x0) ctx.scale(-1, 1); ctx.fillText('🐁', 0, 0); ctx.restore(); }
    // 天黑：蓋上一層黑，只留狐狸附近一點點月光
    if (dark) {
      screen();
      const rg = ctx.createRadialGradient(sx(fX), sy(fY - 20), 20 * cam.s, sx(fX), sy(fY - 20), 120 * cam.s);
      rg.addColorStop(0, 'rgba(2,6,18,0)'); rg.addColorStop(1, 'rgba(2,6,18,.72)');
      ctx.fillStyle = rg; ctx.fillRect(0, Math.max(0, sy(gy(300))), cw, ch);
      world();
    }
    const playing = jg.stage === 'play' || jg.stage === 'end';
    if (!s.jump && s.stun <= 0) footCompass(f);
    // 耳朵聽的方向：光錐
    if (!s.jump && s.stun <= 0 && s.heard) {
      const b = f.face, len = 230, w = 8 * M.DEG;
      const p1 = M.dirOf(b - w), p2 = M.dirOf(b + w);
      const gcol = s.aligned ? '120,230,150' : '255,255,255';
      const cg = ctx.createRadialGradient(fX, fY, 4, fX, fY, len);
      cg.addColorStop(0, `rgba(${gcol},${dark ? 0.5 : 0.42})`); cg.addColorStop(1, `rgba(${gcol},0)`);
      ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(fX, fY); ctx.lineTo(fX + p1.x * len, gy(f.y + p1.y * len)); ctx.lineTo(fX + p2.x * len, gy(f.y + p2.y * len)); ctx.closePath(); ctx.fill();
    }
    // 磁場線和磁場圈
    if (!s.jump && s.stun <= 0) {
      const R = M.ringAt(f), RX = R.x, RY = gy(R.y), on = s.aligned, lock = s.lock;
      ctx.setLineDash(on ? [] : [7, 7]); ctx.lineWidth = on ? 3 : 2;
      ctx.strokeStyle = lock ? '#ffcf4a' : on ? '#5ee39a' : 'rgba(60,150,230,.75)';
      ctx.beginPath(); ctx.moveTo(fX, fY); ctx.lineTo(RX, RY); ctx.stroke(); ctx.setLineDash([]);
      const pulse = lock ? 1 + 0.12 * Math.sin(time * 12) : 1, rr = M.RING * pulse;
      if (lock) { ctx.fillStyle = 'rgba(255,207,74,.28)'; ctx.beginPath(); ctx.ellipse(RX, RY, rr * 1.5, rr * 1.5 * K, 0, 0, 7); ctx.fill(); }
      ctx.lineWidth = lock ? 4 : 3; ctx.strokeStyle = lock ? '#ffcf4a' : on ? '#5ee39a' : 'rgba(60,150,230,.85)';
      ctx.beginPath(); ctx.ellipse(RX, RY, rr, rr * K, 0, 0, 7); ctx.stroke();
      ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(RX, RY, rr * 0.35, rr * 0.35 * K, 0, 0, 7); ctx.stroke();
      label(lock ? (s.mouse.mode === 'move' && !dark ? T('🧲 等牠停下來…', '🧲 Wait for it…') : T('🧲 鎖定！', '🧲 Locked!')) : '🧲', RX, RY - 26, { size: lock ? 14 : 15, color: lock ? '#ffe28a' : '#ffffff' });
    }
    // 狐狸
    const flip = Math.sin(s.jump ? s.jump.face : f.face) < 0;
    if (s.jump) {
      const j = s.jump, k = Math.min(1, j.t / j.dur), z = (22 + j.d * 0.42) * 4 * k * (1 - k);
      ctx.fillStyle = 'rgba(60,80,110,.18)'; ctx.beginPath(); ctx.ellipse(fX, fY, 22 * (1 - k * 0.3), 6, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(fX, fY - z - 22); if (flip) ctx.scale(-1, 1); ctx.rotate(mix(-0.55, 1.35, ease(k))); ctx.translate(0, 22);
      drawFox({ pal: 'red', pose: 'stand', ph: time }); ctx.restore();
      if (k < 0.5 && !reduce) { ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(fX - (flip ? -1 : 1) * (20 + i * 8), fY - z + i * 6); ctx.lineTo(fX - (flip ? -1 : 1) * (40 + i * 10), fY - z + 10 + i * 6); ctx.stroke(); } }
    } else if (s.stun > 0 && s.last && !s.last.ok) {
      ctx.save(); ctx.translate(fX, fY); if (flip) ctx.scale(-1, 1); drawStuck(time); ctx.restore();
    } else {
      const pose = s.charge ? 'crouch' : f.walking ? 'walk' : 'stand';
      ctx.fillStyle = 'rgba(60,80,110,.2)'; ctx.beginPath(); ctx.ellipse(fX, fY, 26, 6, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(fX, fY); if (flip) ctx.scale(-1, 1);
      if (s.charge) ctx.translate(Math.sin(time * 40) * 0.6, 0);
      drawFox({ pal: 'red', pose, ph: time, mouse: s.stun > 0 && s.last && s.last.ok, happy: s.stun > 0 && s.last && s.last.ok });
      ctx.restore();
    }
    drawParts();
    if (dark && playing) { // 天黑時磁場圈和狐狸要看得到：再畫一次磁場圈的亮光
      if (!s.jump && s.stun <= 0 && s.lock) { const R = M.ringAt(f); ctx.strokeStyle = '#ffcf4a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(R.x, gy(R.y), M.RING, M.RING * K, 0, 0, 7); ctx.stroke(); }
    }
    // 不在畫面裡的吱吱聲：邊邊的箭頭
    if (!dark && s.ripples.length) {
      const r = s.ripples[s.ripples.length - 1], px = sx(r.x), py = sy(gy(r.y));
      if (r.age < 1.2 && (px < 0 || px > cw || py < 0 || py > ch)) {
        screen();
        const ax = clamp(px, 26, cw - 26), ay = clamp(py, 70, ch - 26), ang = Math.atan2(py - ay, px - ax);
        ctx.save(); ctx.translate(ax, ay); ctx.rotate(ang); ctx.fillStyle = '#2f6fc2'; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-6, -11); ctx.lineTo(-6, 11); ctx.fill(); ctx.restore();
        text(T('吱', 'sqk'), ax, ay - 20, { size: 12, color: '#fff' });
        world();
      }
    }
    // 準備開始
    if (jg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🦊 開始捕鼠」', 'Press “🦊 Start hunting”'), fX, fY - 96, { size: narrow ? 15 : 18, color: `rgba(40,70,120,${0.55 + 0.45 * k})`, outline: 'rgba(255,255,255,.9)' }); }
    hud();
    powerBar();
  }
  /** 蓄力條：畫在狐狸旁邊。對齊磁場時才有綠色區。 */
  function powerBar() {
    const s = jg.s; if (jg.stage !== 'play' || s.jump || s.stun > 0) return;
    screen();
    // 固定在畫面右下角，不會擋到狐狸和磁場圈
    const h = narrow ? 70 : 90, w = 16, px = cw - w - 16, py = ch - h - 30;
    ctx.fillStyle = 'rgba(10,22,40,.75)'; ctx.beginPath(); ctx.roundRect(px - 4, py - 4, w + 8, h + 8, 7); ctx.fill();
    ctx.fillStyle = '#e6eef7'; ctx.fillRect(px, py, w, h);
    if (s.aligned) { const z0 = M.P0 - M.ZONE, z1 = M.P0 + M.ZONE; ctx.fillStyle = 'rgba(80,220,130,.85)'; ctx.fillRect(px, py + h * (1 - z1), w, h * (z1 - z0)); }
    const p = s.charge ? M.chargeAt(s.charge.t) : 0;
    ctx.fillStyle = s.aligned && Math.abs(p - M.P0) <= M.ZONE ? '#ffcf4a' : '#ff8a3d';
    ctx.fillRect(px + 3, py + h * (1 - p), w - 6, h * p);
    ctx.font = `800 12px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (!s.aligned) { ctx.fillStyle = '#5b6b80'; ctx.fillText('?', px + w / 2, py + h / 2); }
    text(T('蓄力', 'Power'), px + w / 2, py + h + 14, { size: 11, color: '#fff' });
    world();
  }
  /** 上方的資訊：左邊老鼠／跳的次數（和時間），右邊磁北指南針。窄螢幕縮小，不要疊在一起。 */
  function hud() {
    screen();
    const s = jg.s, lv = lvNow();
    const left = Math.max(0, lv.jumps - s.jumps);
    const parts1 = [`🐭 ${s.caught}/${lv.goal}`, `🐾 ${left}`];
    if (lv.time) parts1.push(`⏱ ${Math.max(0, Math.ceil(lv.time - s.t))}`);
    const str = parts1.join('  ');
    const fs = narrow ? 14 : 16;
    ctx.font = `800 ${fs}px ${FONT}`;
    const w = ctx.measureText(str).width + 20;
    ctx.fillStyle = 'rgba(8,18,34,.72)'; ctx.beginPath(); ctx.roundRect(8, 8, w, 32, 12); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(str, 18, 24.5);
    // 指南針：放在聲音按鈕左邊
    const r = narrow ? 22 : 26, cx = cw - 10 - 44 - 10 - r, cy = 10 + r;
    if (cx - r > 8 + w + 6) {
      ctx.fillStyle = 'rgba(8,18,34,.72)'; ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, 7); ctx.fill();
      // 東北的綠色扇形
      ctx.fillStyle = 'rgba(80,220,130,.55)'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, -Math.PI / 2 + M.NE - M.ALIGN, -Math.PI / 2 + M.NE + M.ALIGN); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
      ctx.font = `900 ${narrow ? 10 : 11}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = '#ff6b5a'; ctx.fillText(T('北', 'N'), cx, cy - r + 7);
      const a = s.fox.face - Math.PI / 2;
      ctx.strokeStyle = s.aligned ? '#7dffa6' : '#ffd34d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4)); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 2.5, 0, 7); ctx.fill();
    }
    world();
  }

  // ---------- 玩法二：狐狸農場 60 年 ----------
  const PEN = { w: 196, h: 150 };
  const penAt = (i) => ({ x: -206 + (i % 3) * 206, y: -88 + Math.floor(i / 3) * 168 });
  function pickPup(i) {
    if (fm.stage !== 'pick' || !fm.pups[i]) return;
    ac();
    const k = fm.picked.indexOf(i);
    if (k >= 0) fm.picked.splice(k, 1);
    else { if (fm.picked.length >= M.FARM.PICK) fm.picked.shift(); fm.picked.push(i); }
    const p = fm.pups[i];
    if (fm.picked.includes(i)) { if (p.kind === 'friendly') { tone('sine', 700, 1000, 0.25, 0.08); } else if (p.kind === 'bite') tone('sawtooth', 220, 160, 0.2, 0.05); else pop(560, 0.08); }
    renderPanel();
  }
  function nextGen() {
    if (fm.stage !== 'pick' || fm.picked.length < M.FARM.PICK) return;
    ac();
    const picked = fm.picked.map((i) => fm.pups[i]), before = M.eliteFrac(fm.mu);
    if (fm.round === 0) unlock('farm');
    fm.mu = M.nextMu(fm.mu, picked); fm.round++; fm.history.push(fm.mu); fm.picked = [];
    const after = M.eliteFrac(fm.mu), dlt = Math.round((after - before) * 100);
    floatText(`${dlt >= 0 ? '+' : ''}${dlt}% ${T('溫順明星', 'elite')}`, 0, 80, true);
    tone('sine', 400, 900, 0.35, 0.08); if (dlt > 0) setTimeout(ding, 200);
    if (fm.round >= M.FARM.ROUNDS) {
      fm.stage = 'summary'; fm.pups = M.litter(fm.mu, fm.seed * 10 + fm.round);
      if (after >= 0.7) { farmDone.breed = true; save('kidsci-foxjump-farm', farmDone); fanfare(); confetti(0, -120); }
    } else fm.pups = M.litter(fm.mu, fm.seed * 10 + fm.round);
    if (fm.pups.some((p) => p.floppy)) unlock('floppy');
    renderPanel();
  }
  function resetFarm() {
    fm.seed = (fm.seed * 13 + 5) % 9001;
    Object.assign(fm, { stage: 'pick', round: 0, mu: M.FARM.START, pups: M.litter(M.FARM.START, fm.seed * 10), picked: [], q: 0, picked2: null, wrong: null, history: [M.FARM.START] });
    parts.length = 0; renderPanel();
  }
  function toQuiz() { if (fm.stage !== 'summary') return; fm.stage = 'quiz'; fm.q = 0; fm.picked2 = null; fm.wrong = null; pop(600, 0.08); renderPanel(); }
  function answer(i) {
    if (fm.stage !== 'quiz' || fm.picked2 === QUIZ[fm.q].ok) return;
    ac(); fm.picked2 = i;
    if (i === QUIZ[fm.q].ok) { ding(); fm.wrong = null; } else { fm.wrong = i; tone('sine', 300, 180, 0.3, 0.12); }
    renderPanel();
  }
  function nextQuestion() {
    if (fm.stage !== 'quiz' || fm.picked2 !== QUIZ[fm.q].ok) return;
    fm.q++; fm.picked2 = null; fm.wrong = null;
    if (fm.q >= QUIZ.length) { fm.stage = 'done'; farmDone.quiz = true; save('kidsci-foxjump-farm', farmDone); unlock('london'); fanfare(); confetti(0, -60); }
    pop(600, 0.08); renderPanel();
  }
  function stepFarm(dt) {
    stepParts(dt);
    if (fm.stage === 'pick' || fm.stage === 'summary') {
      fm.pups.forEach((p, i) => {
        const c = penAt(i);
        if (p.kind === 'friendly' && Math.random() < dt * 1.2) puff(c.x + rnd(-10, 30), c.y + 10, rnd(-10, 10), -30, 'heart', 14, 1.2);
      });
    }
    updateFarm();
  }
  function drawPen(i, p) {
    const c = penAt(i), x0 = c.x - PEN.w / 2, y0 = c.y - PEN.h / 2, sel = fm.picked.includes(i);
    ctx.fillStyle = '#e8cf8f'; ctx.beginPath(); ctx.roundRect(x0, y0, PEN.w, PEN.h, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(160,120,50,.5)'; ctx.lineWidth = 1.5; for (let k = 0; k < 9; k++) { const sx0 = x0 + 12 + ((k * 37 + i * 11) % (PEN.w - 30)), sy0 = y0 + PEN.h - 18 - (k % 3) * 9; ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.lineTo(sx0 + 14, sy0 - 3); ctx.stroke(); }
    // 狐狸
    const kind = p.kind, ph = time + i * 0.7;
    let fx = c.x, fy = c.y + 40, sc = 1.05, pose = 'stand', flipX = false;
    if (kind === 'hide') { fx = c.x + 28; fy = c.y + 30; sc = 0.85; pose = 'hide'; flipX = true; fx += Math.sin(time * 40) * 0.8; }
    else if (kind === 'bite') { fx = c.x + 6 + Math.sin(time * 18) * 1.5; pose = 'snarl'; }
    else if (kind === 'calm') { pose = 'sit'; }
    else { fy = c.y + 40 - Math.abs(Math.sin(ph * 5)) * 6; fx = c.x - 6; }
    ctx.save(); ctx.beginPath(); ctx.roundRect(x0 + 2, y0 + 2, PEN.w - 4, PEN.h - 4, 10); ctx.clip(); ctx.translate(fx, fy); ctx.scale(flipX ? -sc : sc, sc);
    drawFox({ pal: 'silver', pose, ph, floppy: p.floppy, curly: p.curly, piebald: p.piebald, wag: kind === 'friendly', earsBack: kind === 'bite' || kind === 'hide', happy: kind === 'friendly' });
    ctx.restore();
    // 欄杆
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(x0, y0, PEN.w, PEN.h, 12); ctx.stroke();
    ctx.strokeStyle = 'rgba(138,90,43,.6)'; ctx.lineWidth = 2.5; for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(x0 + k * PEN.w / 6, y0 + PEN.h - 26); ctx.lineTo(x0 + k * PEN.w / 6, y0 + PEN.h); ctx.stroke(); }
    if (sel) { ctx.strokeStyle = '#ffcf4a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(x0 - 3, y0 - 3, PEN.w + 6, PEN.h + 6, 14); ctx.stroke(); }
    // 標籤
    const K0 = KIND[kind];
    label(`${i + 1}. ${K0.ico} ${L(K0.name)}`, c.x, y0 + 16, { size: narrow ? 11 : 13, color: '#3a2410', outline: 'rgba(255,248,230,.95)' });
    if (sel) label(`❤️ ${T('選為爸媽', 'Parent')}`, c.x, y0 + PEN.h - 14, { size: narrow ? 11 : 12.5, color: '#fff', outline: 'rgba(150,80,0,.9)' });
    if (L(K0.say) && !sel && !narrow) label(L(K0.say), c.x + (kind === 'hide' ? 50 : 40), y0 + 40, { size: narrow ? 10 : 12, color: kind === 'bite' ? '#c0281b' : '#7a3a6a', outline: 'rgba(255,248,230,.9)' });
    const looks = [p.floppy && T('垂耳', 'floppy'), p.curly && T('捲尾', 'curly'), p.piebald && T('花斑', 'patchy')].filter(Boolean);
    if (looks.length) label(`✨ ${looks.join('・')}`, c.x, y0 + PEN.h - (sel ? 34 : 14), { size: narrow ? 10 : 11.5, color: '#fff3d6', outline: 'rgba(80,40,90,.9)' });
  }
  /** 頭骨（從上面往下看，鼻子朝右）：口鼻 長／短、寬／窄 */
  function skull(x, y, long, wide, tag) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1.2, 1.2);
    const bone = '#f3ead8', edge = '#8b7b62', hole = '#4a3f33';
    const sl = long ? 112 : 78, sw = wide ? 26 : 17;   // 口鼻的長度、根部的半寬
    ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = edge; ctx.fillStyle = bone;
    // 口鼻
    ctx.beginPath(); ctx.moveTo(10, -sw - 4); ctx.lineTo(10 + sl * 0.85, -sw * (long ? 0.42 : 0.7)); ctx.quadraticCurveTo(14 + sl, 0, 10 + sl * 0.85, sw * (long ? 0.42 : 0.7)); ctx.lineTo(10, sw + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    // 顴骨（左右張開）
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-30, d * 30); ctx.bezierCurveTo(-14, d * 62, 22, d * 60, 30, d * (sw + 2)); ctx.lineTo(18, d * (sw + 2)); ctx.bezierCurveTo(10, d * 44, -12, d * 46, -22, d * 26); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    // 腦殼
    ctx.beginPath(); ctx.ellipse(-48, 0, 52, 38, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -24); ctx.quadraticCurveTo(14, -sw - 4, 14, 0); ctx.quadraticCurveTo(14, sw + 4, -6, 24); ctx.closePath(); ctx.fill();
    // 眼窩
    ctx.fillStyle = hole; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(2, d * 38, 13, 9, d * 0.35, 0, 7); ctx.fill(); }
    // 頭頂的骨脊、鼻孔、牙齒
    ctx.strokeStyle = 'rgba(139,123,98,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-96, 0); ctx.lineTo(-6, 0); ctx.stroke();
    ctx.fillStyle = hole; ctx.beginPath(); ctx.ellipse(6 + sl * 0.92, 0, 5, sw * 0.35, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fffaf0'; for (let k = 0; k < 4; k++) { const tx = 22 + k * sl * 0.18; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(tx, d * (sw + 1 - k * sw * 0.12), 2.6, 0, 7); ctx.fill(); } }
    ctx.restore();
    label(tag, x, y + 92, { size: narrow ? 16 : 20, color: '#fff3d6' });
  }
  function drawFarm() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#5b3a26'); g.addColorStop(1, '#3a2418');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 2; for (let x = 0; x < cw; x += 34) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch); ctx.stroke(); }
    world();
    if ((fm.stage === 'quiz' && fm.q >= 1) || fm.stage === 'done') {
      const shown = fm.stage !== 'quiz' || fm.q > 1 || fm.picked2 === 1;
      skull(-150, -10, true, false, shown ? T('🅰️ 鄉下狐狸', '🅰️ Country fox') : T('🅰️ 鄉下？城市？', '🅰️ Country? City?'));
      skull(165, -10, false, true, shown ? T('🅱️ 城市狐狸', '🅱️ City fox') : T('🅱️ 鄉下？城市？', '🅱️ Country? City?'));
      if (shown) { label(T('鄉下狐狸：口鼻長、尖', 'Country fox: long, pointed snout'), -150, -110, { size: narrow ? 12 : 14, color: '#b6f0ee' }); label(T('城市狐狸：口鼻短、寬', 'City fox: short, wide snout'), 150, -110, { size: narrow ? 12 : 14, color: '#ffcf4a' }); }
      label(T('從上面看的頭骨（鼻子朝右）・示意圖，差別畫得比較誇張', 'Skulls seen from above (nose to the right) · sketch, differences exaggerated'), 0, 200, { size: narrow ? 10.5 : 12, color: '#e6d3b8' });
    } else {
      fm.pups.forEach((p, i) => drawPen(i, p));
      const yr = M.yearOf(fm.round), gen = fm.round * M.FARM.GENS;
      label(fm.stage === 'summary' ? T(`${yr} 年：60 年後的小狐狸`, `${yr}: the pups 60 years on`) : T(`${yr} 年・第 ${gen} 代`, `${yr} · generation ${gen}`), 0, -214, { size: narrow ? 16 : 20, color: '#fff3d6' });
      if (fm.stage === 'pick') label(T(`點兩隻當爸爸媽媽（${fm.picked.length}/2）`, `Tap two to be parents (${fm.picked.length}/2)`), 0, 220, { size: narrow ? 13 : 15, color: fm.picked.length === 2 ? '#7dffa6' : '#ffd9a8' });
    }
    drawParts();
  }

  // ---------- 版面 ----------
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function huntTalk() {
    const s = jg.s, lv = lvNow(), st = jg.stage;
    if (st === 'ready') return L(READY[lv.id]) + (jg.lv === 0 ? T(' 隊長提醒：<b>野生狐狸不要靠近、不要餵</b>！在這裡當狐狸就好。', ' Captain’s reminder: <b>never go near or feed wild foxes</b>! Just be one here.') : '');
    if (st === 'end') {
      if (s.res === 'win') {
        if (jg.demo) return T('看到了嗎？<b>走到老鼠在東北方的地方</b>、等磁場圈亮金色，再在<b>綠色區</b>放開。<b>換你試試看！</b>', 'See? <b>Walk until the mouse is to the north-east</b>, wait for the ring to glow gold, then let go in the <b>green zone</b>. <b>Your turn!</b>');
        return L(CLEAR[lv.id]);
      }
      return `${L(END_FAIL[s.res])} ${s.last && !s.last.ne ? L(FIX.guess) : T('想想看磁場圈怎麼用，或<b>看隊長示範一次</b>！', 'Think about how to use the magnetic ring, or <b>watch the Captain do it</b>!')}`;
    }
    if (jg.demo) return T('看隊長示範：先<b>走到老鼠在東北方</b>的地方，讓磁場圈罩住吱吱聲……', 'Watch the Captain: first <b>walk until the mouse is to the north-east</b> so the magnetic ring covers the squeaks…');
    if (s.stun > 0 && s.last) {
      if (s.last.ok) return s.last.ne ? T('<b>抓到了！</b>面向東北、磁場圈幫你量好距離，一跳就中！', '<b>Got it!</b> Facing north-east, the magnetic ring judged the distance for you. One jump, one catch!') : T('<b>抓到了！</b>沒有用磁場也猜中了，運氣真好！', '<b>Got it!</b> You guessed right without the field. Lucky!');
      const fix = s.last.why === 'moved' ? FIX.moved : !s.last.ne ? FIX.guess : !s.last.lock ? FIX.ring : FIX.zone;
      return `${L(MISS[s.last.why])} ${L(fix)}`;
    }
    if (s.jump) return T('<b>撲——！</b>', '<b>Pounce!</b>');
    if (!s.heard) return lv.moves ? T('嘘……<b>老鼠在雪下跑</b>，等牠停下來叫。', 'Shh… <b>the mouse is running under the snow</b>. Wait for it to stop and squeak.') : T('嘘……豎起耳朵聽。', 'Shh… prick up your ears and listen.');
    if (s.lock) return lv.moves && s.mouse.mode === 'move' ? T('<b>雪在動，老鼠在跑！</b>等牠停下來吱吱叫。', '<b>The snow is moving, the mouse is running!</b> Wait until it stops and squeaks.') : T('<b>鎖定了！按住蓄力，在綠色區放開！</b>', '<b>Locked! Hold to power up and let go in the green zone!</b>');
    if (s.charge) return s.aligned ? T('等橘色條到<b>綠色區</b>就放開！', 'Let go when the orange bar is in the <b>green zone</b>!') : T('沒有對齊東北，<b>只能用猜的</b>……', 'Not facing north-east, so you can <b>only guess</b>…');
    if (s.aligned) return T('方向對了（<b>東北方</b>）！往前或往後走，讓<b>磁場圈</b>罩住吱吱聲。', 'Right direction (<b>north-east</b>)! Step forwards or back until the <b>magnetic ring</b> covers the squeaks.');
    return lv.dark ? T('耳朵的<b>白色光錐</b>指向聲音。繞著走，讓光錐轉到<b>東北方</b>（右上角指南針的綠色）。', 'The white <b>cone</b> from the ears points at the sound. Walk round until the cone turns to the <b>north-east</b> (green on the compass, top right).') : T('在雪地上<b>按住拖曳</b>走路，讓吱吱聲跑到狐狸的<b>東北方</b>（右上角指南針的綠色）。', '<b>Press and drag</b> on the snow to walk until the squeaks are to the fox’s <b>north-east</b> (green on the compass, top right).');
  }
  function farmTalk() {
    if (fm.stage === 'pick') {
      if (fm.round === 0) return T('1959 年，科學家在西伯利亞的狐狸農場做一個大實驗：<b>每一代只挑最不怕人的狐狸</b>生小寶寶。這是第一窩銀狐，<b>點兩隻最溫順的</b>當爸爸媽媽！', 'In 1959, scientists at a fox farm in Siberia began a huge experiment: <b>in every generation, only the foxes least afraid of people</b> got to have pups. Here is the first litter of silver foxes. <b>Tap the two tamest</b> to be parents!');
      if (fm.picked.length === 2) { const bad = fm.picked.some((i) => fm.pups[i].kind === 'bite'); return bad ? T('你選了一隻<b>會咬人</b>的……這樣下一代會更怕人喔！確定嗎？', 'You picked one that <b>bites</b>… the next generation will be more afraid of people! Sure?') : T('選好了！按<b>「養下一代」</b>，快轉 10 年。', 'Ready! Press <b>“Next generation”</b> to fast-forward 10 years.'); }
      return T(`過了 ${fm.round * 10} 年。看看這一窩：有的<b>搖尾巴、嗚嗚叫</b>（🥰），有的還會躲、會咬。<b>只挑最溫順的兩隻</b>，也看看耳朵和尾巴！`, `${fm.round * 10} years have passed. Look at this litter: some <b>wag and whine</b> (🥰), some still hide or bite. <b>Pick only the two tamest</b>, and look at their ears and tails!`);
    }
    if (fm.stage === 'summary') {
      const e = M.eliteFrac(fm.mu);
      return e >= 0.7 ? T(`<b>60 年後，${pct(e)} 是溫順明星！</b>真的實驗也是：第 10 代 18%，第 20 代 35%，後來到 70–80%。你沒有挑耳朵和尾巴，牠們卻也變了！`, `<b>After 60 years, ${pct(e)} are elite!</b> The real experiment went the same way: 18% by generation 10, 35% by generation 20 and later 70–80%. You never chose ears or tails, yet they changed too!`) : T(`60 年後，只有 ${pct(e)} 是溫順明星。真的實驗後來到 70–80%：<b>每一代都要挑最溫順的</b>。再養一次！`, `After 60 years, only ${pct(e)} are elite. The real experiment reached 70–80%: <b>pick the very tamest every time</b>. Try again!`);
    }
    if (fm.stage === 'quiz') { const Q = QUIZ[fm.q]; if (fm.picked2 === Q.ok) return L(Q.why[Q.ok]); if (fm.wrong !== null) return L(Q.why[fm.wrong]); return fm.q === 0 ? T('答答看！', 'Try these!') : T('下一題！', 'Next question!'); }
    return T('<b>你是狐狸博士了！</b>只挑溫順，60 年就讓狐狸變得像小狗；住在城市裡，狐狸的頭骨也慢慢不一樣。記得：<b>野生狐狸遠遠看就好</b>。', '<b>You are a fox expert!</b> Choosing only tameness made foxes dog-like in 60 years, and city life is slowly changing fox skulls too. Remember: <b>watch wild foxes from far away</b>.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('狐狸紀錄卡', 'Fox record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${jg.fresh === r.id ? ' fresh' : ''}${jg.showRec === r.id ? ' on' : ''}" aria-pressed="${jg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${jg.showRec ? `<p class="fact">${REC[jg.showRec].ico} ${records.includes(jg.showRec) ? L(REC[jg.showRec].text) : T(`還沒拿到。${L(REC[jg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[jg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function setFree() {
    const playing = tab === 'jump' ? jg.stage === 'play' || jg.stage === 'ready' : fm.stage === 'pick';
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'jump') {
      const lv = lvNow(), top = unlockedLevel(), st = jg.stage, s = jg.s;
      const tl = M.tally(s.log);
      panel.innerHTML = `
        <div class="lvname">${LEVEL_TEXT[lv.id].ico} ${T(`第 ${jg.lv + 1} 關：`, `Level ${jg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}<small>${T(`抓 ${lv.goal} 隻・最多跳 ${lv.jumps} 次${lv.time ? `・${lv.time} 秒內` : ''}`, `Catch ${lv.goal} · ${lv.jumps} jumps max${lv.time ? ` · within ${lv.time} s` : ''}`)}</small></div>
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦊 ${T('開始捕鼠！', 'Start hunting!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<button class="cta hold pounce" id="pounce" type="button" ${jg.demo ? 'disabled' : ''}>🦊 ${T('按住蓄力，放開撲！', 'Hold to power up, let go to pounce!')}</button>
          <p class="keys">${T('在雪地上按住拖曳＝走路。鍵盤：方向鍵走路、按住空白鍵蓄力', 'Press and drag on the snow to walk. Keyboard: arrow keys to walk, hold Space to power up')}</p>` : ''}
        ${st === 'end' && s.res === 'win' ? `<div class="result win"><div class="head"><span class="big">${jg.demo ? '👀' : '🏆'}</span><h3>${jg.demo ? T('隊長示範完成', 'Captain demo done') : T('抓夠了！', 'You caught them all!')}<small class="stars">${starsHtml(jg.demo ? 0 : jg.stars)}</small></h3></div>
            ${jg.demo ? '' : `<p class="small">${T(`★ 抓到 ${lv.goal} 隻　★ 撲空不超過 1 次（你撲空 ${s.misses} 次）　★ ${lv.par} 秒內（你用了 ${s.t.toFixed(1)} 秒）`, `★ Catch ${lv.goal}　★ Miss once at most (you missed ${s.misses})　★ Within ${lv.par} s (you took ${s.t.toFixed(1)} s)`)}${jg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}
            ${lv.id === 'czech' && !jg.demo ? `<div class="compare"><div><span>${T('你朝東北跳', 'Your north-east jumps')}</span><b>${tl.neN ? pct(tl.neOk / tl.neN) : '—'}</b><small>${T(`${tl.neN} 次抓到 ${tl.neOk} 次`, `${tl.neOk} of ${tl.neN}`)}</small></div><div><span>${T('你朝別的方向', 'Your other jumps')}</span><b>${tl.otN ? pct(tl.otOk / tl.otN) : '—'}</b><small>${T(`${tl.otN} 次抓到 ${tl.otOk} 次`, `${tl.otOk} of ${tl.otN}`)}</small></div><div class="real"><span>${T('真的紅狐（捷克）', 'Real red foxes (Czechia)')}</span><b>73% / 18%</b><small>${T('東北／其他方向', 'NE / other directions')}</small></div></div>` : ''}</div>
          ${jg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : jg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[jg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[jg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：狐狸農場 60 年 →', 'Next: the 60-year fox farm →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'end' && s.res !== 'win' ? `<div class="result lose"><div class="head"><span class="big">${s.res === 'time' ? '🌇' : '😵'}</span><h3>${s.res === 'time' ? T('天黑了', 'Sunset') : T('肚子餓扁了', 'Too hungry')}<small>${T(`抓到 ${s.caught} / ${lv.goal} 隻`, `Caught ${s.caught} / ${lv.goal}`)}</small></h3></div></div>
          <button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${!jg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${jg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startHunt());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(jg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('farm'));
      bindHold($('#pounce'), (on) => { jg.held.btn = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      huntKey = ''; updateHunt();
    } else {
      const st = fm.stage, e = M.eliteFrac(fm.mu), Q = QUIZ[Math.min(fm.q, QUIZ.length - 1)];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'pick' ? `<div class="pupbtns" role="group" aria-label="${T('選爸爸媽媽', 'Choose parents')}">${fm.pups.map((p, i) => `<button type="button" data-pup="${i}" aria-pressed="${fm.picked.includes(i)}"><span class="big">${KIND[p.kind].ico}</span>${i + 1}</button>`).join('')}</div>
          <button class="cta" id="gen" type="button" ${fm.picked.length < 2 ? 'disabled' : ''}>⏩ ${T(`養下一代（到 ${M.yearOf(fm.round + 1)} 年）`, `Breed on (to ${M.yearOf(fm.round + 1)})`)}</button>` : ''}
        <div class="meters">
          <div class="meter"><span>📅 ${T('年份', 'Year')}</span><b>${M.yearOf(fm.round)}</b><small>${T(`第 ${fm.round * 10} 代`, `Generation ${fm.round * 10}`)}</small></div>
          <div class="meter"><span>🥰 ${T('溫順明星', 'Elite foxes')}</span><b>${pct(e)}</b><span class="bar"><i style="width:${Math.round(e * 100)}%"></i></span><small>${T(`野生組 ${pct(M.eliteFrac(M.FARM.START))}`, `Wild group ${pct(M.eliteFrac(M.FARM.START))}`)}</small></div>
          <div class="meter"><span>😰 ${T('壓力荷爾蒙', 'Stress hormones')}</span><b>${M.stress(fm.mu)}</b><span class="bar stress"><i style="width:${M.stress(fm.mu)}%"></i></span><small>${T('野生組 100', 'Wild group 100')}</small></div>
          <div class="meter"><span>✨ ${T('這一窩的新長相', 'New looks in this litter')}</span><b class="looks">${fm.pups.filter((p) => p.floppy).length ? '🐶' : ''}${fm.pups.filter((p) => p.curly).length ? '🌀' : ''}${fm.pups.filter((p) => p.piebald).length ? '🐄' : ''}${fm.pups.some((p) => p.floppy || p.curly || p.piebald) ? '' : '—'}</b><small>${T('🐶垂耳 🌀捲尾 🐄花斑', '🐶 floppy 🌀 curly 🐄 patchy')}</small></div>
        </div>
        ${st === 'summary' ? `<div class="result ${e >= 0.7 ? 'win' : 'lose'}"><div class="head"><span class="big">${e >= 0.7 ? '🏆' : '🦊'}</span><h3>${T(`60 年後：溫順明星 ${pct(e)}`, `After 60 years: ${pct(e)} elite`)}<small>${T('真的實驗：第 10 代 18%、第 20 代 35%，後來 70–80%', 'Real experiment: 18% by gen 10, 35% by gen 20, later 70–80%')}</small></h3></div>
            <div class="spark">${fm.history.map((m, i) => `<i style="height:${Math.max(4, Math.round(M.eliteFrac(m) * 100))}%" title="${M.yearOf(i)}"><b>${M.yearOf(i)}</b></i>`).join('')}</div></div>
          ${e >= 0.7 ? `<button class="cta next" id="toquiz" type="button">${T('下一步：城市狐狸和為什麼 →', 'Next: city foxes, and why →')}</button><button class="ghost" id="again" type="button">⟲ ${T('從 1959 年再養一次', 'Start again from 1959')}</button>` : `<button class="cta" id="again" type="button">🔁 ${T('從 1959 年再養一次', 'Start again from 1959')}</button>`}` : ''}
        ${st === 'quiz' ? `<fieldset class="quiz"><legend><i>${fm.q + 1}</i>${L(Q.q)}</legend>${Q.a.map((a, i) => `<button type="button" data-ans="${i}" class="${fm.picked2 === i ? (i === Q.ok ? 'right' : 'wrong') : ''}" ${fm.picked2 === Q.ok ? 'disabled' : ''}>${L(a)}</button>`).join('')}</fieldset>
          ${fm.picked2 === Q.ok ? `<button class="cta next" id="nextq" type="button">${fm.q < QUIZ.length - 1 ? T('下一題 →', 'Next question →') : T('完成！ →', 'Finish! →')}</button>` : ''}` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🦊</span><b>${T('狐狸博士', 'Fox expert')}</b><span>${T('四題都答對了！', 'All four answers right!')}</span></div><button class="ghost" id="again" type="button">⟲ ${T('從 1959 年再養一次', 'Start again from 1959')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${fm.round > 0 || farmDone.breed ? 'done' : ''}">${T('選出第一對溫順的爸爸媽媽', 'Choose the first tame parents')}</li>
          <li class="${records.includes('floppy') ? 'done' : ''}">${T('看到第一隻垂耳朵的小狐狸', 'See the first floppy-eared pup')}</li>
          <li class="${(st !== 'pick' && e >= 0.7) || farmDone.breed ? 'done' : ''}">${T('60 年後，溫順明星超過 7 成', 'After 60 years, over 70% elite')}<em>${pct(e)}</em></li>
          <li class="${st === 'done' || farmDone.quiz ? 'done' : ''}">${T('答對馴化和城市狐狸四題', 'Answer four questions on taming and city foxes')}<em>${st === 'done' ? 4 : st === 'quiz' ? fm.q : farmDone.quiz ? 4 : 0} / 4</em></li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-pup]').forEach((b) => { b.onclick = () => pickPup(+b.dataset.pup); });
      panel.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => answer(+b.dataset.ans); });
      $('#gen')?.addEventListener('click', nextGen);
      $('#toquiz')?.addEventListener('click', toQuiz);
      $('#again')?.addEventListener('click', resetFarm);
      $('#nextq')?.addEventListener('click', nextQuestion);
      farmKey = ''; updateFarm();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { jg.showRec = jg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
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
  let huntKey = '', farmKey = '';
  function updateHunt() {
    if (tab !== 'jump' || !$('#talk')) return;
    const s = jg.s, talk = huntTalk();
    const key = `${talk}|${s.lock}|${s.mouse.mode}|${!!s.charge}|${jg.stage}|${lang}`;
    if (key === huntKey) return; huntKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#pounce')?.classList.toggle('alert', s.lock && s.mouse.mode !== 'move');
    $('#pounce')?.classList.toggle('on', !!s.charge);
    canvas?.setAttribute('aria-label', T(`雪地，地圖上方是北方。${L(LEVEL_TEXT[lvNow().id].name)}：抓到 ${s.caught} / ${lvNow().goal} 隻，${s.aligned ? '狐狸面向東北' : '狐狸沒有面向東北'}${s.lock ? '，磁場圈鎖定了' : ''}。`, `A snowfield with north at the top. ${L(LEVEL_TEXT[lvNow().id].name)}: caught ${s.caught} of ${lvNow().goal}; the fox is ${s.aligned ? '' : 'not '}facing north-east${s.lock ? ' and the magnetic ring is locked' : ''}.`));
  }
  function updateFarm() {
    if (tab !== 'farm' || !$('#talk')) return;
    const talk = farmTalk(), key = `${talk}|${fm.stage}|${lang}`;
    if (key === farmKey) return; farmKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', fm.stage === 'quiz' || fm.stage === 'done' ? T('兩個狐狸頭骨：左邊口鼻長、尖，右邊口鼻短、寬。', 'Two fox skulls: the left has a long, pointed snout; the right a short, wide one.') : T(`狐狸農場，${M.yearOf(fm.round)} 年。六隻小狐狸：${fm.pups.map((p, i) => `${i + 1} 號${L(KIND[p.kind].name)}`).join('、')}。`, `Fox farm, ${M.yearOf(fm.round)}. Six pups: ${fm.pups.map((p, i) => `${i + 1} ${L(KIND[p.kind].name)}`).join(', ')}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (jg.stage === 'play') resetHunt();
    tab = next; setWind(0); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'jump' ? 'none' : 'manipulation';
    fit(true); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  function toGround(e) {
    const r = canvas.getBoundingClientRect(), X = (e.clientX - r.left - cam.ox) / cam.s, Y = (e.clientY - r.top - cam.oy) / cam.s;
    return { x: clamp(X, -M.FIELD + 10, M.FIELD - 10), y: clamp(-Y / K, -M.FIELD + 10, M.FIELD - 10), X, Y };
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('披著狗皮的貓？', 'A cat in dog’s clothing?')}</p>
          <h1>${T('狐狸<em>雪地跳</em>', 'Fox <em>snow pounce</em>')}</h1>
          <p class="sub">${T('雪下的老鼠看不見，紅狐卻能一跳就撲中。科學家發現，牠們最喜歡朝<b>東北方</b>跳！是地球磁場在幫忙嗎？', 'A red fox cannot see a mouse under the snow, yet it can catch it in one leap. Scientists found foxes prefer to jump towards the <b>north-east</b>! Is the Earth’s magnetic field helping?')}</p>
          <p class="safety" role="note">⚠️ ${T('野生狐狸是野生動物：<b>不要靠近、不要餵、不要摸</b>，牠們會咬人，也可能帶狂犬病。在這裡當狐狸就好！', 'Wild foxes are wild animals: <b>do not go near them, feed them or touch them</b>. They may bite and can carry rabies. Just be a fox here!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="jump" aria-selected="${tab === 'jump'}"><span class="n">1</span><span class="t">🦊 ${T('雪地捕鼠跳', 'Snow pounce')}<small>${T('聽聲音、對準東北、撲！', 'Listen, face north-east, pounce!')}</small></span></button>
          <button type="button" role="tab" data-tab="farm" aria-selected="${tab === 'farm'}"><span class="n">2</span><span class="t">🏡 ${T('狐狸農場', 'Fox farm')}<small>${T('60 年，只挑最溫順的', '60 years of picking the tamest')}</small></span></button>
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
          <h2>${T('狐狸的三個祕密', 'Three fox secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🐱</div><h3>${T('犬科裡的「貓系」', 'The cat-like dogs')}</h3><p>${T('狐狸是狗的親戚（犬科），卻常常像貓：<b>自己一個打獵</b>、紅狐的瞳孔是<b>直的細縫</b>，美洲的<b>灰狐還會爬樹</b>。北極狐有厚厚的毛，耳廓狐的大耳朵能散熱，在冰天雪地和大沙漠都活得下去。', 'Foxes are relatives of dogs (the dog family), yet they often act like cats: they <b>hunt alone</b>, red foxes have <b>vertical slit pupils</b>, and American <b>grey foxes can climb trees</b>. Arctic foxes have thick fur and fennec foxes shed heat through their huge ears, so foxes survive in both icy wastes and deserts.')}</p></article>
            <article><div class="ico">🧭</div><h3>${T('磁場測距儀（假說）', 'A magnetic rangefinder (hypothesis)')}</h3><p>${T('耳朵很會聽<b>方向</b>，卻很難聽出<b>距離</b>。捷克的研究發現，紅狐最常朝<b>磁北往東大約 20 度</b>跳，這樣跳抓到的最多。研究者猜：地球磁場是斜斜往下的，狐狸也許把聲音的角度和磁場對齊，就知道老鼠多遠。還沒有被證實喔！', 'Ears are good at <b>direction</b> but bad at <b>distance</b>. A Czech study found red foxes jump most often <b>about 20 degrees east of magnetic north</b>, and catch the most that way. The researchers guess that because the Earth’s field slopes downwards, a fox might line up the angle of the sound with the field to know how far away the mouse is. Nobody has proven it yet!')}</p></article>
            <article><div class="ico">🐶</div><h3>${T('只挑溫順，長相也變了', 'Choose tameness, change looks')}</h3><p>${T('1959 年開始，俄羅斯的狐狸農場每一代只挑最不怕人的銀狐。幾十代後，狐狸會搖尾巴、嗚嗚叫，壓力荷爾蒙變低，還冒出<b>垂耳、捲尾和花斑</b>，叫做「馴化症候群」。為什麼會這樣，科學家還在討論。', 'From 1959, a Russian fox farm bred only the silver foxes least afraid of people in each generation. After dozens of generations the foxes wagged their tails, whined and had lower stress hormones, and <b>floppy ears, curly tails and patchy coats</b> appeared. This is called the “domestication syndrome”, and scientists are still debating why it happens.')}</p></article>
          </div>
          <p class="more">${T('都市裡也住著狐狸。2020 年的研究比較倫敦一帶的城市狐狸和鄉下狐狸：城市狐狸的口鼻比較短、比較寬。不過不管住在哪裡，野生狐狸都不是寵物，遠遠看就好。', 'Foxes live in cities too. A 2020 study compared city and country foxes in and around London and found the city foxes have shorter, wider snouts. But wherever they live, wild foxes are not pets. Watch them from far away.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：狐狸像貓的地方、北極狐和耳廓狐的生存本領、朝東北方跳的捕鼠跳，還有西伯利亞的銀狐馴化實驗和城市裡的新住民。', 'This experiment game goes with this episode of Science Good Listen: how foxes are like cats, the survival skills of Arctic and fennec foxes, the north-east mousing pounce, the Siberian silver fox experiment and the new fox residents of our cities.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); huntKey = ''; farmKey = '';
    canvas.style.touchAction = tab === 'jump' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) setWind(0); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      if (tab === 'jump') {
        if (jg.stage === 'ready') { startHunt(); return; }
        if (jg.stage === 'play' && !jg.demo) { ac(); jg.ptr = e.pointerId; jg.walk = toGround(e); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } e.preventDefault(); }
      } else if (fm.stage === 'pick') {
        const g = toGround(e);
        fm.pups.forEach((_, i) => { const c = penAt(i); if (Math.abs(g.X - c.x) < PEN.w / 2 && Math.abs(g.Y - c.y) < PEN.h / 2) pickPup(i); });
      }
    };
    canvas.onpointermove = (e) => { if (tab === 'jump' && jg.ptr === e.pointerId && jg.stage === 'play') jg.walk = toGround(e); };
    canvas.onpointerup = canvas.onpointercancel = (e) => { if (jg.ptr === e.pointerId) jg.ptr = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：方向鍵／WASD 走路、按住空白鍵蓄力
  const KEYS = { ArrowUp: [0, 1], w: [0, 1], W: [0, 1], ArrowDown: [0, -1], s: [0, -1], S: [0, -1], ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0], ArrowRight: [1, 0], d: [1, 0], D: [1, 0] };
  const down = new Set();
  function keyDir() { let x = 0, y = 0; for (const k of down) { const v = KEYS[k]; if (v) { x += v[0]; y += v[1]; } } jg.keys.x = clamp(x, -1, 1); jg.keys.y = clamp(y, -1, 1); }
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || tab !== 'jump') return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .links, .pupbtns, .quiz')) return;
    if (jg.stage === 'play' && !jg.demo) {
      if (t.closest && t.closest('#pounce') && (e.key === ' ' || e.key === 'Enter')) return;
      if (KEYS[e.key]) { down.add(e.key); keyDir(); e.preventDefault(); }
      else if (e.key === ' ' || e.key === 'Enter') { jg.keys.charge = true; e.preventDefault(); }
    } else if (jg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startHunt(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (KEYS[e.key]) { down.delete(e.key); keyDir(); }
    if (e.key === ' ' || e.key === 'Enter') jg.keys.charge = false;
  });
  window.addEventListener('blur', () => { down.clear(); keyDir(); jg.keys.charge = false; jg.held.btn = false; jg.ptr = null; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      if (tab === 'jump') { stepHunt(dt); fit(); world(); drawHunt(); } else { stepFarm(dt); fit(); world(); drawFarm(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { jg.lv = unlockedLevel(); resetHunt(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__foxjump = { jg, fm, M, startHunt, retry, demo, selectLevel, setTab, pickPup, nextGen, toQuiz, answer, nextQuestion, resetFarm, QUIZ, play(i) { if (i !== undefined) jg.lv = i; resetHunt(); jg.auto = true; startHunt(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
