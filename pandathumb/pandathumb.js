'use strict';
// 大貓熊竹子大胃王——用偽拇指抓時機夾竹子、短腸子只吸收一點點、春天搶竹筍、冬天在新鮮馬糞上打滾、暴風雪縮成一團（竹子大胃王），
// 再到雪地和樹蔭找黑白偽裝的大貓熊、用蹺蹺板比一比媽媽和寶寶（雪地找貓熊）。規則和數字來自 pandathumb-model.js。
(() => {
  const C = window.CONFIG, M = window.PandaThumbModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'eat';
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
    grab: { ico: '🐾', name: ['學夾竹子', 'Learn to grab'], short: ['夾竹子', 'Grab'] },
    day: { ico: '☀️', name: ['一整天都在吃', 'A whole day of eating'], short: ['一整天', 'All day'] },
    spring: { ico: '🌱', name: ['春天竹筍季', 'Bamboo-shoot spring'], short: ['竹筍季', 'Shoots'] },
    snow: { ico: '❄️', name: ['下雪了', 'Snow!'], short: ['下雪', 'Snow'] },
    qinling: { ico: '🏔️', name: ['大挑戰：秦嶺的冬天', 'Big challenge: a Qinling winter'], short: ['秦嶺冬天', 'Qinling'] },
  };
  const FOOD_TEXT = {
    leaf: { ico: '🍃', name: ['竹葉', 'Leaves'] },
    stem: { ico: '🎋', name: ['竹竿', 'Stems'] },
    shoot: { ico: '🌱', name: ['竹筍', 'Shoots'] },
  };
  const SEASON_TEXT = {
    spring: { ico: '🌸', name: ['春天', 'Spring'] },
    summer: { ico: '☀️', name: ['夏天', 'Summer'] },
    autumn: { ico: '🍂', name: ['秋天', 'Autumn'] },
    winter: { ico: '❄️', name: ['冬天', 'Winter'] },
  };
  const READY = {
    grab: ['大貓熊的手有第六根「手指」：<b>偽拇指</b>。竹子擺到<b>橘色凹槽</b>的時候按<b>🐾 夾！</b>夾歪了，竹子會彈回來敲你的頭！', 'A panda’s paw has a sixth “finger”: the <b>pseudo-thumb</b>. When the bamboo swings into the <b>orange notch</b>, press <b>🐾 Grab!</b> Miss, and the bamboo springs back and bonks your head!'],
    day: ['大貓熊長著<b>肉食動物的短腸子</b>：竹子吃進去，大約只吸收<b>兩成</b>，其他都變成便便。能量一直在用，天黑前要把能量<b>吃到 100</b>！竹葉和竹竿，哪個划算？', 'Pandas have the <b>short gut of a meat-eater</b>: they absorb only about <b>a fifth</b> of the bamboo, and the rest becomes poo. Energy keeps draining, so fill it <b>up to 100</b> before dark! Leaves or stems: which is the better deal?'],
    spring: ['春天到了！地上冒出<b>竹筍</b>，又嫩又好消化，可是放太久就長成竹子了。快選<b>🌱 竹筍</b>！等<b>夏天</b>一到，就要換吃竹葉。', 'Spring is here! <b>Bamboo shoots</b> pop out of the ground. They are tender and easy to digest, but they soon grow into bamboo. Pick <b>🌱 Shoots</b> quickly! When <b>summer</b> comes, switch to leaves.'],
    snow: ['下雪了！越冷越耗能，<b>冷到 100</b> 就凍僵了。馬會經過留下馬糞：趁<b>還在冒煙</b>按<b>🐴 打滾</b>，新鮮馬糞讓大貓熊比較不覺得冷！', 'It is snowing! The colder you get, the more energy you burn, and at <b>cold 100</b> you freeze. A horse will pass and leave manure: while it is <b>still steaming</b>, press <b>🐴 Roll</b>. Fresh manure makes pandas feel less cold!'],
    qinling: ['大挑戰：陝西<b>秦嶺佛坪</b>的冬天！又冷，又會有<b>暴風雪</b>：竹子被雪蓋住時，<b>按住😴 縮成一團</b>省電。記得選竹葉、在新鮮馬糞上打滾！', 'The big challenge: winter in <b>Foping, in the Qinling Mountains</b>! It is cold and there are <b>blizzards</b>. When snow buries the bamboo, <b>hold 😴 Curl up</b> to save energy. Remember to pick leaves and roll in fresh manure!'],
  };
  const FAIL = {
    bonk: ['<b>咚咚咚！</b>被竹子敲到頭三次，眼冒金星～', '<b>Bonk, bonk, bonk!</b> Three bamboo bonks on the head and you are seeing stars!'],
    hungry: ['<b>餓扁了！</b>能量用完，大貓熊坐著動不了。', '<b>Starving!</b> Out of energy, the panda just sits there and cannot move.'],
    cold: ['<b>凍僵了！</b>冷得一直發抖，縮成一團動不了。', '<b>Frozen!</b> Shivering and shivering, the panda is stuck in a ball.'],
    dark: ['<b>天黑了，還沒吃飽！</b>', '<b>Night fell before you were full!</b>'],
  };
  const FIX = {
    bonk: ['改進：看竹子擺到<b>橘色凹槽的正中間</b>再按「夾！」，不要一直亂按。', 'Fix: wait until the bamboo is <b>right in the middle of the orange notch</b>, then press “Grab!”. Do not just keep pressing.'],
    hungry: ['改進：肚子一空出來就再夾，選<b>最划算</b>的部位（竹葉、春天的竹筍），少吃又硬又難消化的竹竿。', 'Fix: grab again as soon as there is room in your tummy, and pick the <b>best deal</b> (leaves, or shoots in spring). Avoid tough stems that are hard to digest.'],
    cold: ['改進：看到馬經過，<b>趁馬糞還在冒煙</b>就去打滾；放久的舊馬糞沒有用。', 'Fix: when a horse passes, roll <b>while the manure is still steaming</b>. Old manure does not work.'],
    dark: ['改進：夾的動作要快，選最划算的部位，肚子一空出來就再夾。', 'Fix: grab quickly, choose the best part, and grab again as soon as there is room in your tummy.'],
  };
  const STORM_FIX = ['暴風雪時要<b>按住😴 縮成一團</b>，只用 38% 的能量。', 'In a blizzard, <b>hold 😴 Curl up</b> to use only 38% of the energy.'];
  const CLEAR = {
    grab: ['<b>夾到了！</b>偽拇指其實是手腕的一塊骨頭（<b>橈側籽骨</b>）變大，和手掌一起像鉗子一樣夾住竹子。600–700 萬年前的始熊貓就有了！', '<b>Got it!</b> The pseudo-thumb is really an enlarged wrist bone (the <b>radial sesamoid</b>) that works with the palm like pliers. The ancestral panda had one 6 to 7 million years ago!'],
    day: ['<b>吃飽了！</b>竹葉比竹竿划算。野外的大貓熊一天要花十幾個小時、吃十幾公斤竹子，因為腸子短，竹子很快就變成便便了。', '<b>Full!</b> Leaves are a better deal than stems. Wild pandas spend more than ten hours a day eating more than ten kilograms of bamboo, because their short gut turns it into poo so fast.'],
    spring: ['<b>春天吃竹筍、夏天吃竹葉！</b>野外的大貓熊也會跟著季節，換吃當季最好的部位。', '<b>Shoots in spring, leaves in summer!</b> Wild pandas also switch to whichever part is best in each season.'],
    snow: ['<b>暖呼呼的過冬！</b>科學家發現，新鮮馬糞裡的 <b>β-石竹烯</b> 讓皮膚上感覺冷的開關（TRPM8）變遲鈍：不是真的變暖，是比較不覺得冷。', '<b>Winter beaten!</b> Scientists found that <b>β-caryophyllene</b> in fresh manure dulls the skin’s cold sensor (TRPM8): the panda does not actually get warmer, it just feels less cold.'],
    qinling: ['<b>你撐過了秦嶺的冬天！</b>2016–2017 年，佛坪保護區的紅外線相機拍到大貓熊 38 次在馬糞上打滾，大多在 −5 到 15°C 的冷天。', '<b>You survived a Qinling winter!</b> In 2016–2017, camera traps in the Foping reserve caught pandas rolling in horse manure 38 times, mostly on cold days between −5 and 15 °C.'],
  };
  const REC = {
    gene: { ico: '🧬', name: ['肉食動物的基因', 'A meat-eater’s genes'], text: ['2010 年科學家讀完大貓熊的基因組，發現牠嚐「鮮味」（肉的味道）的基因 Tas1r1 壞掉了，可能因此對肉沒興趣。可是牠的腸胃還是肉食動物的樣子。', 'In 2010 scientists read the whole giant panda genome and found that its umami (meaty taste) gene, Tas1r1, is broken, which may be why pandas are not interested in meat. But their gut is still built like a meat-eater’s.'], how: ['失敗一次', 'Fail once'], date: ['2010', '2010'] },
    thumb: { ico: '🦴', name: ['最早的偽拇指', 'The first pseudo-thumb'], text: ['雲南水塘壩挖到的始熊貓化石，已經有變大的手腕骨（偽拇指），比現在的短一點：牠要夾竹子，也要撐著身體走路。', 'An ancestral panda fossil from Shuitangba in Yunnan already had an enlarged wrist bone, the pseudo-thumb. It was a little shorter than today’s, because it had to grip bamboo and also bear weight when walking.'], how: ['過第 1 關', 'Clear level 1'], date: ['600–700 萬年前', '6–7 million years ago'] },
    gut: { ico: '🎋', name: ['不到兩成', 'Less than a fifth'], text: ['1982 年的研究：大貓熊吃進去的竹子，消化吸收的平均不到 20%。所以野外的大貓熊一天要吃十幾公斤、吃十幾個小時。', 'A 1982 study found that pandas digest on average less than 20% of the bamboo they eat. That is why wild pandas eat more than ten kilograms over more than ten hours a day.'], how: ['過第 2 關', 'Clear level 2'], date: ['1982', '1982'] },
    lowpower: { ico: '🔋', name: ['超級省電', 'Super energy saver'], text: ['2015 年科學家測量發現，大貓熊每天用的能量只有同樣大小哺乳動物的 38%：動得少、甲狀腺激素很低。', 'In 2015 scientists measured that giant pandas use only 38% of the daily energy expected for a mammal their size: they move little and have very low thyroid hormone levels.'], how: ['縮成一團撐過暴風雪', 'Curl up through a blizzard'], date: ['2015', '2015'] },
    foping: { ico: '🐴', name: ['佛坪的馬糞', 'Foping’s manure'], text: ['秦嶺佛坪保護區的紅外線相機，一年內拍到 38 次大貓熊在新鮮馬糞上打滾，大多在 −5 到 15°C 的冷天（2020 年發表）。', 'Camera traps in the Foping reserve in the Qinling Mountains recorded pandas rolling in fresh horse manure 38 times in one year, mostly on cold days between −5 and 15 °C (published in 2020).'], how: ['過第 5 關', 'Clear level 5'], date: ['2016–2017', '2016–2017'] },
    albino: { ico: '🤍', name: ['白色大貓熊', 'The white panda'], text: ['四川臥龍保護區的紅外線相機，拍到一隻全身白色、眼睛紅紅的大貓熊，是第一次拍到野生的白化大貓熊。', 'A camera trap in the Wolong reserve in Sichuan photographed an all-white panda with reddish eyes: the first wild albino giant panda ever recorded.'], how: ['找到白色大貓熊', 'Find the white panda'], date: ['2019/4/20', '2019/4/20'] },
    baby: { ico: '🍼', name: ['一顆蘋果重', 'As light as an apple'], text: ['剛出生的大貓熊寶寶大約 100 公克，只有媽媽的 1/900。研究用電腦斷層看骨頭：寶寶像提早幾週出生的小狗，在肚子裡長大的時間很短。', 'A newborn panda cub weighs about 100 grams, 1/900 of its mother. CT scans of the bones show the cub is like a puppy born a few weeks early: it grows inside its mother for only a short time.'], how: ['寶寶比一比答對三題', 'Answer the three cub questions'], date: ['1/900', '1/900'] },
  };
  // 雪地找貓熊
  const SCENE_TEXT = {
    snow: { ico: '🏔️', name: ['雪地', 'Snow'], ask: ['雪地裡藏了 <b>3 隻大貓熊</b>！白色的身體像雪，黑色的腳像石頭的影子。點點看！', '<b>Three pandas</b> are hiding in the snow! Their white bodies look like snow and their black legs look like the shadows of rocks. Tap them!'],
      done: ['<b>全部找到了！</b>白色的身體配雪地、黑色的腳配陰影：同一身毛，在雪地和樹蔭都能躲。', '<b>Found them all!</b> A white body for snow and black legs for shade: one coat that hides in both snow and shadow.'] },
    shade: { ico: '🌲', name: ['樹蔭', 'Shade'], ask: ['樹蔭下也藏了 <b>3 隻</b>！黑色的腳和肩膀躲進陰影，白色像透下來的光。', '<b>Three more</b> are hiding in the shade! Their black legs and shoulders melt into the shadows, and the white looks like patches of light.'],
      done: ['<b>厲害！</b>科學家拿真的照片分析，發現在大貓熊住的森林裡，黑白配色真的有偽裝效果。', '<b>Great!</b> Scientists analysed real photos and found that in the pandas’ own forests, black and white really works as camouflage.'] },
    albino: { ico: '📷', name: ['臥龍竹林', 'Wolong forest'], ask: ['2019 年臥龍的紅外線相機！竹林裡有一隻<b>全白的大貓熊</b>，還有一隻普通的。找到牠們！', 'A 2019 camera trap in Wolong! In this bamboo forest there is an <b>all-white panda</b> and an ordinary one. Find them!'],
      done: ['<b>找到白色大貓熊了！</b>白化的大貓熊身上沒有黑色素。黑耳朵和黑眼斑，科學家猜是大貓熊之間的「信號」。', '<b>You found the white panda!</b> An albino panda has no dark pigment. Scientists think the black ears and eye patches may be signals between pandas.'] },
  };
  const BABY_TEXT = {
    weight: { q: ['剛出生的大貓熊寶寶，大約多重？', 'About how heavy is a newborn panda cub?'], a: [['🍎 一顆蘋果（100 多公克）', '🍎 An apple (just over 100 g)'], ['🍉 一顆大西瓜（4 公斤）', '🍉 A big watermelon (4 kg)'], ['🐶 一隻小狗（10 公斤）', '🐶 A puppy (10 kg)']],
      why: ['大約 <b>100 公克</b>，跟一顆蘋果差不多，粉紅色、眼睛還沒張開。', 'About <b>100 grams</b>, roughly an apple: pink, with eyes still closed.'] },
    ratio: { q: ['媽媽大約是寶寶的幾倍重？', 'About how many times heavier is the mother?'], a: [['9 倍', '9 times'], ['90 倍', '90 times'], ['900 倍', '900 times']],
      why: ['大約 <b>900 倍</b>！要 900 個寶寶才能和媽媽平衡。人類的媽媽大約只是剛出生寶寶的 20 倍。', 'About <b>900 times</b>! It takes 900 cubs to balance one mother. A human mother is only about 20 times heavier than her newborn.'] },
    why: { q: ['為什麼寶寶這麼小？', 'Why is the cub so tiny?'], a: [['😴 因為媽媽要冬眠', '😴 Because the mother hibernates'], ['⏩ 在媽媽肚子裡長大的時間很短，就先出生了', '⏩ It grows inside its mother for only a short time, then is born'], ['🎋 因為寶寶只吃竹子', '🎋 Because the cub eats only bamboo']],
      why: ['科學家用電腦斷層看骨頭：寶寶像<b>提早幾週出生</b>的小狗。大貓熊不冬眠；其他熊的寶寶骨頭都不算特別不成熟，大貓熊是例外。', 'Scientists CT-scanned the bones: the cub is like a puppy <b>born a few weeks early</b>. Pandas do not hibernate, and other bear cubs are not unusually immature, so the giant panda is the exception.'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-pandathumb-records', []).filter((k) => REC[k]);
  let best = load('kidsci-pandathumb-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let findDone = load('kidsci-pandathumb-find', {}); if (typeof findDone !== 'object' || !findDone || Array.isArray(findDone)) findDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const eg = { lv: 0, s: M.start(0), stage: 'ready', demo: false, auto: false, tries: 1, fails: 0, endT: 0, acc: 0, stars: 0, newBest: false, result: null, showRec: null, fresh: null,
    held: { rest: false, restKey: false }, fx: { bonkT: 0, grabT: 0, swingX: 0, chewPiece: null, seasonT: 0, stormWarn: false, lastPoop: 0, perfectT: 0 }, lastSeason: 'autumn', stormSeen: false, restOk: false };
  const fd = { stage: 'find', scene: 0, found: [], misses: [], miss: 0, idle: 0, hint: false, done: false, q: 0, picked: null, wrong: null, step: 0, babies: 1, babyT: 0 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); eg.fresh = id; save('kidsci-pandathumb-records', records);
    return true;
  }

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
  function vib(p) { try { if (!reduce && navigator.vibrate) navigator.vibrate(p); } catch { /* 沒有震動也沒關係 */ } }
  /** 喀嚓喀嚓：嚼竹子。 */
  function munch(n = 3, hard = false) { for (let i = 0; i < n; i++) burst('bandpass', hard ? 1400 : 2600, hard ? 900 : 1800, 0.07, hard ? 0.22 : 0.16, i * (hard ? 0.22 : 0.16), 3); }
  /** 咚！竹子敲到頭。 */
  function bonkSnd() { tone('sine', 420, 140, 0.3, 0.3); burst('bandpass', 900, 400, 0.12, 0.3, 0, 4); tone('triangle', 1800, 1500, 0.12, 0.05, 0.12); tone('triangle', 2100, 1800, 0.12, 0.05, 0.24); vib([80, 40, 60]); }
  function plop() { tone('sine', 380, 120, 0.18, 0.12); }
  function setRoar(level, cutoff = 600, ramp = 0.6) {
    const a = level > 0 ? ac() : audio.ctx; if (!a || !audio.noise) return;
    const t = a.currentTime;
    if (!audio.roar) {
      if (level <= 0) return;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.Q.value = 0.6; g.gain.value = 0.0001;
      src.connect(f).connect(g).connect(audio.out); src.start();
      audio.roar = { src, f, g };
    }
    const r = audio.roar;
    r.g.gain.cancelScheduledValues(t); r.g.gain.setTargetAtTime(Math.max(0.0001, level), t, ramp / 3);
    r.f.frequency.setTargetAtTime(cutoff, t, ramp / 3);
  }
  function stopRoar() { setRoar(0, 400, 0.25); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopRoar(); });

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false;
  const VW = 800, VH = 560;   // 虛擬畫面：x -400..400、y -280..280，地面在 y = 170
  const GROUND = 170;
  let cam = { s: 1, ox: 0, oy: 0 };
  let hudH = 0;   // 上方資訊框的高度（畫面太矮的時候，場景往下挪一點）
  function fit() {
    // 竹子大胃王在直的畫面（手機）上：右邊的竹林切掉一點，大貓熊和手比較大
    const crop = tab === 'eat' && cw / ch < 1.25, vw = crop ? 680 : VW, cx = crop ? -60 : 0;
    const s = Math.min(cw / vw, ch / VH);
    cam = { s, ox: cw / 2 - cx * s, oy: ch - (VH / 2) * s };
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
  /** 畫布上的字（螢幕座標的大小，不會被縮小到看不見）。 */
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 800, outline = 'rgba(8,20,36,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = cw - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    const px = clamp(sx(x), lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, sy(y));
    ctx.fillStyle = color; ctx.fillText(text, px, sy(y));
    world();
  }
  function emoji(ch2, x, y, size, flip = false) {
    ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    ctx.font = `${size}px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(ch2, 0, 0); ctx.restore();
  }
  /** 飄出來的字：一樣的字合併，不一樣的字往下錯開。 */
  function floatText(text, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === text);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1500); return; }
    if (live.length > 3) live[0].remove();
    const el = document.createElement('span');
    el.dataset.t = text; el.textContent = text; if (big) el.className = 'big';
    el.style.left = `${clamp(sx(x), 80, cw - 80)}px`; el.style.top = `${clamp(sy(y), 90, ch - 50) + (live.length % 3) * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1500);
  }
  function sky(top, mid, low) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(0.6, mid); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
  }
  // 固定的亂數（場景每次都一樣）
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'crumb') p.vy += 500 * dt;
      else if (p.kind === 'steam') { p.r += dt * 8; p.vx += Math.sin(time * 3 + p.rot) * 10 * dt; }
      else if (p.kind === 'spark') p.vy -= 30 * dt;
      else if (p.kind === 'poop') { p.vy += 700 * dt; if (p.y > GROUND - 8) { p.y = GROUND - 8; p.vy = 0; p.vx = 0; } }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'crumb') { ctx.fillStyle = p.col; ctx.globalAlpha = Math.min(1, a * 2); ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); ctx.globalAlpha = 1; }
      else if (p.kind === 'steam') { ctx.fillStyle = `rgba(255,255,255,${0.45 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#ffe27a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (p.kind === 'poop') { ctx.globalAlpha = Math.min(1, a * 3); emoji('💩', p.x, p.y, 26); ctx.globalAlpha = 1; }
      else if (p.kind === 'text') { ctx.globalAlpha = Math.min(1, a * 2); ctx.font = `900 ${p.r}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = '#3a1a06'; ctx.strokeText(p.col, p.x, p.y); ctx.fillStyle = '#ffd34d'; ctx.fillText(p.col, p.x, p.y); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(150, 520); puff(x + rnd(-40, 40), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(5, 10), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  // 雪花（一直在畫面上飄）
  const FLAKES = Array.from({ length: 140 }, () => ({ x: rnd(-420, 420), y: rnd(-320, 280), r: rnd(1.5, 4), v: rnd(30, 70), w: rnd(6.28) }));
  function snow(dt, amount, wind = 0) {
    const n = Math.round(FLAKES.length * amount);
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = 0; i < n; i++) {
      const f = FLAKES[i];
      f.y += f.v * (1 + wind * 2) * dt; f.x += (Math.sin(time + f.w) * 14 - wind * 260) * dt;
      if (f.y > 290) { f.y = -320; f.x = rnd(-420, 420); }
      if (f.x < -430) f.x = 430;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1 + wind * 0.4), 0, 7); ctx.fill();
    }
  }

  // ---------- 畫大貓熊 ----------
  const INK = '#1d1d22', FUR = '#f6f3ea';
  /** 坐著的大貓熊（面向右邊）。(x, y)＝屁股著地的地方；k＝大小。o：mouth 嘴巴張開 0–1、arm 伸手的點（世界座標）、
   *  shiver 發抖、smear 身上有馬糞、white 白化、cold 0–1、happy、dizzy、slump、eyesClosed。 */
  function sitPanda(x, y, k, o = {}) {
    const fur = o.white ? '#fbf8f2' : FUR, ink = o.white ? '#efe8dc' : INK;
    const jit = o.shiver && !reduce ? Math.sin(time * 60) * 2.2 : 0;
    ctx.save(); ctx.translate(x + jit, y); ctx.scale(k, k);
    const slump = o.slump ? 1 : 0;
    // 後腳
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.ellipse(-62, -28, 52, 34, -0.2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(66, -24, 50, 32, 0.25, 0, 7); ctx.fill();
    ctx.fillStyle = o.white ? '#e4d6c8' : '#3a3a44';
    ctx.beginPath(); ctx.ellipse(104, -30, 16, 22, 0.3, 0, 7); ctx.fill();
    // 身體
    ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(0, -110 + slump * 12, 96, 112 - slump * 10, 0, 0, 7); ctx.fill();
    // 肩膀的黑帶
    ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(6, -176 + slump * 18, 92, 42, 0.05, 0, 7); ctx.fill();
    ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(10, -138 + slump * 14, 70, 26, 0, 0, Math.PI); ctx.fill();
    // 遠的那隻手
    ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(-70, -120 + slump * 20, 26, 60, 0.35, 0, 7); ctx.fill();
    if (o.smear) { ctx.fillStyle = 'rgba(120,80,40,.75)'; for (const [a, b, r] of [[-40, -80, 22], [30, -60, 16], [-10, -40, 14], [50, -110, 12]]) { ctx.beginPath(); ctx.ellipse(a, b, r * 1.3, r, 0.4, 0, 7); ctx.fill(); } }
    // 頭
    const hx = 26, hy = -250 + slump * 40, tilt = o.slump ? 0.35 : o.dizzy ? Math.sin(time * 6) * 0.12 : 0;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(tilt);
    ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(-46, -54, 25, 0, 7); ctx.arc(50, -56, 25, 0, 7); ctx.fill();
    if (o.cold > 0.3) { ctx.fillStyle = `rgba(200,235,255,${0.8 * o.cold})`; ctx.beginPath(); ctx.arc(-46, -64, 12, 0, 7); ctx.arc(50, -66, 12, 0, 7); ctx.fill(); }
    ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(0, 0, 78, 70, 0, 0, 7); ctx.fill();
    // 眼斑
    ctx.fillStyle = o.white ? '#f1e1dd' : INK;
    ctx.beginPath(); ctx.ellipse(-8, -6, 17, 26, 0.55, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(42, -6, 17, 26, -0.45, 0, 7); ctx.fill();
    // 眼睛
    if (o.dizzy || o.ko) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; for (const ex of [-6, 40]) { ctx.beginPath(); ctx.arc(ex, -6, 7, time * 8, time * 8 + 5); ctx.stroke(); } }
    else if (o.eyesClosed || o.happy) { ctx.strokeStyle = o.white ? '#c55' : '#fff'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; for (const ex of [-6, 40]) { ctx.beginPath(); ctx.arc(ex, o.happy ? -2 : -8, 7, o.happy ? Math.PI + 0.3 : 0.3, o.happy ? -0.3 : Math.PI - 0.3); ctx.stroke(); } }
    else { ctx.fillStyle = o.white ? '#d2394a' : '#fff'; for (const ex of [-4, 42]) { ctx.beginPath(); ctx.arc(ex, -8, 6.5, 0, 7); ctx.fill(); } ctx.fillStyle = INK; for (const ex of [-2, 44]) { ctx.beginPath(); ctx.arc(ex, -8, 3.4, 0, 7); ctx.fill(); } }
    // 嘴巴和鼻子
    ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(30, 28, 30, 21, 0, 0, 7); ctx.fill();
    ctx.fillStyle = o.white ? '#d9a9a4' : INK; ctx.beginPath(); ctx.ellipse(32, 18, 11, 7, 0, 0, 7); ctx.fill();
    const m = o.mouth || 0;
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineCap = 'round';
    if (m > 0.05) { ctx.fillStyle = '#7a2b32'; ctx.beginPath(); ctx.ellipse(32, 36, 10, 3 + 9 * m, 0, 0, 7); ctx.fill(); }
    else if (o.slump || o.cold > 0.6) { ctx.beginPath(); ctx.moveTo(22, 40); ctx.quadraticCurveTo(32, 33, 42, 40); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(32, 25); ctx.lineTo(32, 32); ctx.moveTo(22, 34); ctx.quadraticCurveTo(32, 42, 42, 34); ctx.stroke(); }
    if (o.cold > 0.5 && !reduce) { ctx.fillStyle = `rgba(255,255,255,${0.4 + 0.3 * Math.sin(time * 3)})`; ctx.beginPath(); ctx.arc(80 + (time * 30) % 30, 30, 10, 0, 7); ctx.fill(); }
    // 頭上的包（被敲到幾次）
    for (let b = 0; b < (o.bumps || 0); b++) { ctx.fillStyle = '#f7c9b9'; ctx.beginPath(); ctx.arc(-20 + b * 26, -66 - b * 4, 12, Math.PI, 0); ctx.fill(); ctx.strokeStyle = '#d98a7a'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
    // 頭暈的星星
    if (o.dizzy || o.ko) for (let i = 0; i < 4; i++) { const a = time * 4 + (i * Math.PI) / 2; emoji('⭐', hx + Math.cos(a) * 70, hy - 80 + Math.sin(a) * 16, 22); }
    ctx.restore();
  }
  /** 伸出去的手臂和手掌：偽拇指（第六根手指）和五個指頭的肉球中間是凹槽。close 0–1 握起來。 */
  function arm(fromX, fromY, px, py, close, k, white) {
    ctx.strokeStyle = white ? '#efe8dc' : INK; ctx.lineCap = 'round'; ctx.lineWidth = 50 * k;
    ctx.beginPath(); ctx.moveTo(fromX, fromY); ctx.quadraticCurveTo(mix(fromX, px, 0.5), Math.min(fromY, py) - 30, px - 30 * k, py + 6 * k); ctx.stroke();
    paw(px, py, close, k, white);
  }
  function paw(px, py, close, k, white, glow = false) {
    ctx.save(); ctx.translate(px, py); ctx.scale(k, k);
    const ink = white ? '#efe8dc' : INK, pad = white ? '#e9b9b3' : '#4b4b58';
    // 手掌（往前伸、掌心朝向我們）
    ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(-6, 6, 44, 40, 0, 0, 7); ctx.fill();
    // 五根手指：在上面排一排，握起來時往下彎
    for (let i = 0; i < 5; i++) {
      const a = -2.5 + i * 0.42, r = 46 - close * 16;
      const fx = Math.cos(a) * r + 8 + close * 12, fy = Math.sin(a) * r - 8 + close * 18;
      ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(fx, fy, 15, 17, a, 0, 7); ctx.fill();
      ctx.fillStyle = pad; ctx.beginPath(); ctx.ellipse(fx, fy + 2, 8, 9, a, 0, 7); ctx.fill();
      ctx.fillStyle = '#d8d2c4'; ctx.beginPath(); ctx.moveTo(fx + Math.cos(a) * 14 - 3, fy + Math.sin(a) * 14); ctx.lineTo(fx + Math.cos(a) * 24, fy + Math.sin(a) * 24); ctx.lineTo(fx + Math.cos(a) * 14 + 3, fy + Math.sin(a) * 14 + 3); ctx.fill();
    }
    // 掌墊
    ctx.fillStyle = pad; ctx.beginPath(); ctx.ellipse(4, 12, 22, 15, 0, 0, 7); ctx.fill();
    // 偽拇指（手腕的橈側籽骨變大）：在下面，握起來時往上推
    const tx = -34 + close * 16, ty = 40 - close * 18;
    ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(tx, ty, 18, 15, -0.6, 0, 7); ctx.fill();
    ctx.fillStyle = glow ? '#ffb45c' : pad; ctx.beginPath(); ctx.ellipse(tx + 2, ty - 1, 10, 8, -0.6, 0, 7); ctx.fill();
    if (glow) { ctx.strokeStyle = `rgba(255,180,92,${0.6 + 0.4 * Math.sin(time * 6)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(tx, ty, 22, 19, -0.6, 0, 7); ctx.stroke(); }
    ctx.restore();
  }
  /** 縮成一團的大貓熊（省電、或凍僵）。 */
  function ballPanda(x, y, k, o = {}) {
    const jit = o.shiver && !reduce ? Math.sin(time * 60) * 2.5 : 0, breathe = 1 + 0.03 * Math.sin(time * 2);
    ctx.save(); ctx.translate(x + jit, y); ctx.scale(k * breathe, k);
    ctx.fillStyle = FUR; ctx.beginPath(); ctx.ellipse(0, -92, 118, 92, 0, 0, 7); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(-50, -30, 62, 34, 0.2, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(56, -36, 60, 34, -0.2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -120, 100, 34, 0, Math.PI, 0); ctx.fill();
    // 頭埋在手裡
    ctx.fillStyle = FUR; ctx.beginPath(); ctx.ellipse(52, -78, 52, 44, 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(30, -122, 20, 0, 7); ctx.arc(88, -110, 20, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(60, -82, 12, 17, -0.4, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(61, -84, 6, 0.3, Math.PI - 0.3); ctx.stroke();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(70, -52, 40, 22, 0.1, 0, 7); ctx.fill();
    if (o.frost) { ctx.fillStyle = 'rgba(210,240,255,.55)'; ctx.beginPath(); ctx.ellipse(0, -150, 100, 26, 0, Math.PI, 0); ctx.fill(); }
    if (o.smear) { ctx.fillStyle = 'rgba(120,80,40,.7)'; ctx.beginPath(); ctx.ellipse(-30, -90, 26, 18, 0.4, 0, 7); ctx.fill(); }
    ctx.restore();
    if (!o.frost) for (let i = 0; i < 3; i++) { const p = (time * 0.6 + i / 3) % 1; ctx.globalAlpha = 1 - p; ctx.font = `900 ${22 + i * 6}px ${FONT}`; ctx.fillStyle = '#e6f2ff'; ctx.textAlign = 'center'; ctx.fillText('z', x + 70 * k + p * 50, y - 210 * k - p * 60); ctx.globalAlpha = 1; }
  }
  /** 四腳站著的大貓熊（雪地找貓熊用）。f＝1 面向右、−1 面向左。 */
  function standPanda(x, y, k, f = 1, white = false) {
    const fur = white ? '#fbf8f2' : FUR, ink = white ? '#efe6da' : INK;
    ctx.save(); ctx.translate(x, y); ctx.scale(k * f, k);
    ctx.fillStyle = ink;
    for (const [lx, ly] of [[-80, -40], [-40, -36], [55, -40], [92, -36]]) { ctx.beginPath(); ctx.roundRect(lx - 20, ly - 40, 40, 80, 18); ctx.fill(); }
    ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(0, -110, 125, 70, 0, 0, 7); ctx.fill();
    ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(70, -112, 48, 72, 0, 0, 7); ctx.fill();   // 肩膀的黑帶
    ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(-30, -126, 90, 52, 0, 0, 7); ctx.fill();
    ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(-120, -132, 14, 0, 7); ctx.fill();   // 尾巴（其實是白的，這裡畫暗一點的影子）
    // 頭
    ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(118, -178, 20, 0, 7); ctx.arc(172, -170, 20, 0, 7); ctx.fill();
    ctx.fillStyle = fur; ctx.beginPath(); ctx.ellipse(150, -132, 58, 52, 0, 0, 7); ctx.fill();
    ctx.fillStyle = white ? '#f1e1dd' : INK; ctx.beginPath(); ctx.ellipse(140, -140, 13, 19, 0.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(176, -138, 12, 18, -0.4, 0, 7); ctx.fill();
    ctx.fillStyle = white ? '#d2394a' : '#fff'; ctx.beginPath(); ctx.arc(142, -142, 4.5, 0, 7); ctx.arc(176, -140, 4.5, 0, 7); ctx.fill();
    ctx.fillStyle = white ? '#d9a9a4' : INK; ctx.beginPath(); ctx.ellipse(196, -118, 9, 6, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  // ---------- 玩法一：竹子大胃王 ----------
  const DT = 1 / 120;
  const PANDA = { x: -235, k: 0.92 };
  const PAW = { x: -20, y: -6 };      // 手掌（偽拇指和五指中間的凹槽）
  const AMP = 150;                     // 竹子左右擺多遠
  const DUNG_X = -60;
  const lvNow = () => M.level(eg.lv);
  function resetEat() {
    Object.assign(eg, { s: M.start(eg.lv), stage: 'ready', endT: 0, demo: false, auto: false, acc: 0, stars: 0, newBest: false, result: null, stormSeen: false, restOk: false });
    eg.held = { rest: false, restKey: false };
    eg.fx = { bonkT: 0, grabT: 0, swingX: 0, chewPiece: null, seasonT: 0, stormWarn: false, lastPoop: 0, perfectT: 0, horseSnd: -1 };
    eg.lastSeason = eg.s.season;
    parts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || eg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); eg.lv = i; eg.tries = 1; eg.showRec = null; resetEat(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startEat(demo = false) {
    if (eg.stage === 'play') return;
    ac(); if (eg.stage !== 'ready') resetEat();
    eg.demo = !!demo; eg.stage = 'play'; eg.showRec = null; eg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (eg.stage === 'play') return; eg.tries++; resetEat(); startEat(); }
  function demo() { if (eg.stage === 'play') return; resetEat(); startEat(true); }
  const userCtl = () => eg.stage === 'play' && !eg.demo && !eg.auto;
  /** 夾：在橘色區就夾到，不然被敲頭。 */
  function doGrab() {
    if (eg.stage !== 'play') return;
    ac();
    const s = eg.s, n = M.grab(s, eg.lv);
    if (n === s) {
      if (!userCtl()) return;
      if (M.inStorm(eg.lv, s.t)) floatText(T('竹子被雪蓋住了！', 'The bamboo is buried in snow!'), 0, -120);
      else if (M.gutFull(s) && !M.busy(s)) { floatText(T('肚子塞滿了，等一下', 'Tummy full, wait a moment'), -200, -120); tone('sine', 240, 200, 0.12, 0.06); }
      else if (s.food === 'shoot' && !M.canEat(s, eg.lv, 'shoot')) floatText(T('現在沒有竹筍', 'No shoots right now'), 120, 60);
      return;
    }
    eg.s = n;
    const x = PAW.x + M.sway(s) * AMP;
    if (n.lastGrab === 'miss') {
      eg.fx.bonkT = 0.45; eg.fx.swingX = x; shake = 0.35; bonkSnd();
      for (let i = 0; i < 8; i++) puff(-200, -130, rnd(-120, 120), rnd(-160, -40), 'spark', rnd(3, 6), 0.6, '#ffe27a');
      puff(-150, -170, 0, -40, 'text', 46, 0.9, T('咚！', 'BONK!'));
      if (n.res) finish(n.res);
    } else {
      eg.fx.grabT = 0.18; eg.fx.chewPiece = n.chewing; eg.fx.swingX = x;
      tone('triangle', 700, 500, 0.08, 0.1); vib(25);
      if (n.lastGrab === 'perfect') { eg.fx.perfectT = 0.7; floatText(T('✨ 完美夾！', '✨ Perfect grab!'), PAW.x, -150); tone('sine', 1200, 1600, 0.12, 0.06, 0.05); }
    }
    updateEat();
  }
  function doRoll() {
    if (eg.stage !== 'play') return;
    const s = eg.s, n = M.roll(s, eg.lv);
    if (n === s) { if (!M.dungAt(eg.lv, s.t)) floatText(T('這裡沒有馬糞', 'No manure here'), DUNG_X, 60); return; }
    ac(); eg.s = n; burst('lowpass', 600, 200, 0.6, 0.15); tone('sine', 220, 160, 0.4, 0.08);
    updateEat();
  }
  function setFood(f) {
    if (eg.stage !== 'play' && eg.stage !== 'ready') return;
    if (!lvNow().foods.includes(f)) return;
    ac(); eg.s = M.pick(eg.s, eg.lv, f); pop(f === 'leaf' ? 760 : f === 'stem' ? 520 : 900, 0.07); renderPanel();
  }
  function finish(res) {
    const s = eg.s; eg.endT = 0; stopRoar(); eg.held = { rest: false, restKey: false };
    eg.result = res;
    if (res === 'full') {
      eg.stage = 'full'; eg.stars = M.stars(s, eg.lv);
      confetti(-200, -120); ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1560, 0.1), 480); vib([40, 40, 80]);
      floatText(T('吃飽了！', 'Full!'), -150, -200, true);
      if (!eg.demo) {
        eg.newBest = eg.stars > (best[eg.lv] || 0);
        if (eg.newBest) { best[eg.lv] = eg.stars; save('kidsci-pandathumb-stars', best); }
        const id = lvNow().id;
        if (id === 'grab') unlock('thumb');
        if (id === 'day') unlock('gut');
        if (id === 'qinling') unlock('foping');
      }
    } else {
      eg.stage = 'fail'; eg.fails++;
      tone('sine', 600, 160, 0.7, 0.14); setTimeout(() => tone('triangle', 160, 90, 0.4, 0.16), 300); vib([60, 40, 90]);
      floatText(res === 'bonk' ? T('眼冒金星～', 'Seeing stars~') : res === 'hungry' ? T('咕嚕咕嚕～餓扁了', 'Grumble… starving') : res === 'cold' ? T('好冷好冷～', 'Brrr, frozen~') : T('天黑了…', 'Nightfall…'), -150, -200, true);
      if (!eg.demo) unlock('gene');
    }
    renderPanel();
  }
  function stepEat(dt) {
    stepParts(dt);
    const lv = eg.lv;
    eg.fx.bonkT = Math.max(0, eg.fx.bonkT - dt); eg.fx.grabT = Math.max(0, eg.fx.grabT - dt); eg.fx.perfectT = Math.max(0, eg.fx.perfectT - dt); eg.fx.seasonT = Math.max(0, eg.fx.seasonT - dt);
    if (eg.stage === 'play') {
      let rest = eg.held.rest || eg.held.restKey;
      if (eg.demo || eg.auto) {
        const a = M.autopilot(eg.s, lv);
        if (a.food) eg.s = M.pick(eg.s, lv, a.food);
        if (a.roll) doRoll();
        if (a.grab) doGrab();
        rest = !!a.rest;
      }
      eg.acc += dt;
      while (eg.acc >= DT && eg.stage === 'play') {
        eg.acc -= DT;
        const b = eg.s;
        eg.s = M.step(eg.s, { rest }, DT, lv);
        const s = eg.s;
        // 嚼完：吞下去
        if (s.eaten > b.eaten) { munch(b.chewing === 'stem' ? 4 : 3, b.chewing === 'stem'); const g = s.gut[s.gut.length - 1]; if (g) floatText(`+${g.got} ⚡`, -150, -40); eg.fx.chewPiece = null; }
        if (b.act === 'chew' && Math.floor(b.at * 6) !== Math.floor(s.at * 6) && s.act === 'chew') for (let i = 0; i < 3; i++) puff(-180 + rnd(-10, 20), -30, rnd(-60, 90), rnd(-140, -40), 'crumb', rnd(2, 4), 0.6, b.chewing === 'shoot' ? '#e8d9a0' : '#7fc26a');
        // 變成便便
        if (s.poop > b.poop) { puff(-320, 110, rnd(-60, -20), -80, 'poop', 1, 1.4); plop(); }
        // 打滾結束
        if (b.act === 'roll' && s.act === 'ready') { if (s.goodRolls > b.goodRolls) { floatText(T('🐴 比較不覺得冷了！', '🐴 Feeling less cold!'), -150, -200); ding(); } else { floatText(T('舊馬糞沒有用…', 'Old manure does nothing…'), -150, -200); tone('sine', 300, 200, 0.3, 0.1); } }
        // 換季
        if (s.season !== eg.lastSeason) { eg.lastSeason = s.season; eg.fx.seasonT = 2.5; floatText(`${SEASON_TEXT[s.season].ico} ${T(`${L(SEASON_TEXT[s.season].name)}到了！`, `${L(SEASON_TEXT[s.season].name)} is here!`)}`, 0, -150, true); ding(); renderPanel(); }
        // 暴風雪
        const storm = M.inStorm(lv, s.t), wasStorm = M.inStorm(lv, b.t);
        if (storm && !wasStorm) { eg.stormSeen = true; eg.stormRest0 = s.restStorm; floatText(T('❄️ 暴風雪來了！', '❄️ Blizzard!'), 0, -150, true); shake = 0.3; vib(120); }
        if (!storm && wasStorm && !s.res) { if (s.restStorm - (eg.stormRest0 || 0) > 5 && !eg.demo && !eg.auto) { if (unlock('lowpower')) renderPanel(); } floatText(T('暴風雪停了！', 'The blizzard is over!'), 0, -150); ding(); }
        // 馬經過
        const d = (lvNow().dung || []).find((t0) => s.t >= t0 - 2.6 && s.t < t0 - 2.5);
        if (d && eg.fx.horseSnd !== d) { eg.fx.horseSnd = d; for (let i = 0; i < 6; i++) tone('triangle', 520, 420, 0.05, 0.05, i * 0.4); }
        const dd = M.dungAt(lv, s.t), dPrev = M.dungAt(lv, b.t);
        if (dd && (!dPrev || dPrev.t0 !== dd.t0)) { plop(); floatText(T('🐎 新鮮的馬糞！', '🐎 Fresh manure!'), DUNG_X, 40); }
        if (s.res) { finish(s.res); break; }
      }
      if (eg.stage === 'play') {
        const s = eg.s, storm = M.inStorm(lv, s.t);
        if (storm) setRoar(s.rest ? 0.1 : 0.22, 500); else if (lvNow().cold) setRoar(0.04, 800); else stopRoar();
        // 冒煙的新鮮馬糞
        const dd = M.dungAt(lv, s.t);
        if (dd && dd.fresh && Math.random() < dt * 10) puff(DUNG_X + rnd(-14, 14), GROUND - 22, rnd(-6, 6), rnd(-40, -25), 'steam', rnd(4, 7), 1.4);
        // 吸收的能量：小光點從肚子飄上去
        if (s.gut.length && Math.random() < dt * 8 * s.gut.length) puff(-235 + rnd(-30, 30), 60, rnd(-20, 20), rnd(-90, -50), 'spark', rnd(2, 4), 0.9);
      }
    } else if (eg.stage === 'fail' || eg.stage === 'full') eg.endT += dt;
    updateEat();
  }

  // ---------- 畫竹子大胃王 ----------
  const SKY = {
    spring: ['#8fd0f2', '#c9ecf5', '#eaf7e4'], summer: ['#62b6ee', '#a8dcf5', '#e2f4d8'], autumn: ['#f0b77c', '#f6dcaa', '#f3ecd8'], winter: ['#8fa6bd', '#c8d5e0', '#eef3f7'],
  };
  const GROUND_COL = { spring: ['#7cbf5a', '#5d9e45'], summer: ['#5fae4b', '#478f3a'], autumn: ['#b6a050', '#8d7a3b'], winter: ['#f3f7fb', '#cfdbe6'] };
  const GROVE = rng(7);
  const STALKS = Array.from({ length: 26 }, () => ({ x: GROVE() * 860 - 430, w: 6 + GROVE() * 8, d: GROVE(), lean: (GROVE() - 0.5) * 0.08 }));
  function grove(season, back) {
    for (const st of STALKS) {
      if ((st.d < 0.5) !== back) continue;
      const a = back ? 0.45 : 0.9, col = season === 'winter' ? `rgba(90,130,95,${a})` : season === 'autumn' ? `rgba(120,150,70,${a})` : `rgba(70,150,80,${a})`;
      const sw = Math.sin(time * 0.8 + st.x) * 4;
      if (!back && st.x > -330 && st.x < 140) continue;   // 前面那一排不要擋住大貓熊和手
      ctx.strokeStyle = col; ctx.lineWidth = st.w * (back ? 0.8 : 1.2);
      ctx.beginPath(); ctx.moveTo(st.x, GROUND + 10); ctx.lineTo(st.x + st.lean * 400 + sw, -320); ctx.stroke();
      ctx.strokeStyle = back ? 'rgba(40,70,45,.3)' : 'rgba(30,60,35,.5)'; ctx.lineWidth = 2;
      for (let y = GROUND - 40; y > -300; y -= 70) { const xx = st.x + st.lean * (GROUND - y) + sw * ((GROUND - y) / 490); ctx.beginPath(); ctx.moveTo(xx - st.w * 0.6, y); ctx.lineTo(xx + st.w * 0.6, y); ctx.stroke(); }
      if (!back || st.d > 0.25) { ctx.fillStyle = season === 'winter' ? 'rgba(110,150,110,.6)' : season === 'autumn' ? 'rgba(170,170,80,.6)' : 'rgba(90,170,80,.6)'; for (let y = -260; y < 40; y += 90) { const xx = st.x + st.lean * (GROUND - y) + sw; ctx.beginPath(); ctx.ellipse(xx + 18, y, 26, 7, -0.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(xx - 18, y + 20, 24, 6, 0.4, 0, 7); ctx.fill(); } }
      if (season === 'winter' && !back) { ctx.fillStyle = 'rgba(255,255,255,.85)'; for (let y = -240; y < 40; y += 90) { const xx = st.x + st.lean * (GROUND - y) + sw; ctx.beginPath(); ctx.ellipse(xx + 16, y - 5, 18, 5, -0.4, 0, 7); ctx.fill(); } }
    }
  }
  function mountains(season, qinling) {
    ctx.fillStyle = season === 'winter' ? '#9fb2c4' : season === 'autumn' ? '#c9a77a' : '#8fbf9c';
    ctx.beginPath(); ctx.moveTo(-420, 60); for (let x = -420; x <= 420; x += 20) ctx.lineTo(x, -40 - 70 * Math.abs(Math.sin(x * 0.006 + 1)) - 30 * Math.sin(x * 0.019)); ctx.lineTo(420, 60); ctx.fill();
    if (season === 'winter') { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); for (let x = -420; x <= 420; x += 20) { const y = -40 - 70 * Math.abs(Math.sin(x * 0.006 + 1)) - 30 * Math.sin(x * 0.019); if (x === -420) ctx.moveTo(x, y); else ctx.lineTo(x, y); } for (let x = 420; x >= -420; x -= 20) ctx.lineTo(x, -10 - 70 * Math.abs(Math.sin(x * 0.006 + 1)) - 30 * Math.sin(x * 0.019)); ctx.fill(); }
  }
  /** 擺動的竹子：竹葉、竹竿從上面垂下來；竹筍從地上長出來。 */
  function bambooPiece(food, x, y, alpha = 1, season = 'autumn') {
    ctx.globalAlpha = alpha;
    if (food === 'shoot') {
      ctx.strokeStyle = '#7a6a3a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(PAW.x, GROUND); ctx.quadraticCurveTo(PAW.x, (GROUND + y) / 2, x, y + 40); ctx.stroke();
      ctx.save(); ctx.translate(x, y); ctx.rotate((x - PAW.x) / 600);
      ctx.fillStyle = '#a2864a'; ctx.beginPath(); ctx.moveTo(-20, 50); ctx.lineTo(20, 50); ctx.lineTo(3, -45); ctx.lineTo(-3, -45); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c9b06a'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-17 + i * 4, 44 - i * 22); ctx.lineTo(15 - i * 4, 36 - i * 22); ctx.lineTo(0, 10 - i * 22); ctx.fill(); }
      ctx.fillStyle = '#9fd27a'; ctx.beginPath(); ctx.ellipse(0, -48, 4, 9, 0, 0, 7); ctx.fill();
      ctx.restore();
    } else {
      const top = -700;
      ctx.strokeStyle = season === 'winter' ? '#6f9a72' : '#5f9f4e'; ctx.lineWidth = food === 'stem' ? 16 : 7;
      ctx.beginPath(); ctx.moveTo(PAW.x + 60, top); ctx.quadraticCurveTo(PAW.x + 40, (top + y) / 2, x, y); ctx.stroke();
      if (food === 'stem') {
        ctx.save(); ctx.translate(x, y); ctx.rotate((x - PAW.x) / 700);
        const g = ctx.createLinearGradient(-14, 0, 14, 0); g.addColorStop(0, '#5f9a3f'); g.addColorStop(0.5, '#a6d36d'); g.addColorStop(1, '#5f9a3f');
        ctx.fillStyle = g; ctx.fillRect(-14, -70, 28, 130);
        ctx.fillStyle = '#3e6e2a'; for (const yy of [-40, 10]) ctx.fillRect(-16, yy, 32, 6);
        ctx.restore();
      } else {
        ctx.save(); ctx.translate(x, y);
        const lc = season === 'winter' ? '#6fa26a' : season === 'autumn' ? '#9cbc4e' : '#4fb04a';
        ctx.strokeStyle = '#5f8f3e'; ctx.lineWidth = 4;
        for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.85 + Math.sin(time * 3 + i) * 0.05; ctx.fillStyle = i % 2 ? lc : '#7ccc5a'; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 26, Math.sin(a) * 26 + 10, 30, 9, a, 0, 7); ctx.fill(); }
        if (season === 'winter') { ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(-8, -4, 16, 5, -0.3, 0, 7); ctx.fill(); }
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }
  /** 肚子的透視窗：短短的腸子，食物一路走過去，最後變成便便。 */
  function gutWindow(px, py, k, s) {
    const x0 = px - 62 * k, y0 = py - 150 * k, w = 124 * k, h = 82 * k;
    ctx.fillStyle = 'rgba(30,40,60,.82)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 16 * k); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.stroke();
    // 腸子：一條短短的管子（彎一下）
    const path = (t) => { const x = mix(x0 + 14 * k, x0 + w - 14 * k, t); const y = y0 + h * 0.5 + Math.sin(t * Math.PI * 2) * h * 0.22; return [x, y]; };
    ctx.strokeStyle = '#e59aa5'; ctx.lineWidth = 15 * k; ctx.lineCap = 'round';
    ctx.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = path(i / 20); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke();
    ctx.strokeStyle = '#f7c9cf'; ctx.lineWidth = 6 * k; ctx.stroke();
    const col = { leaf: '#6fc85a', stem: '#b6d36d', shoot: '#e6d28a' };
    for (const g of s.gut) { const t = clamp(g.age / M.GUT_TIME, 0, 1), [x, y] = path(t); ctx.fillStyle = col[g.food]; ctx.beginPath(); ctx.arc(x, y, (10 - 4 * t) * k, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(120,80,40,.8)'; ctx.beginPath(); ctx.arc(x, y, 7 * t * k, 0, 7); ctx.fill(); }
    // 一次裝得下 3 口
    for (let i = 0; i < M.GUT_MAX; i++) { ctx.fillStyle = i < s.gut.length + (s.act === 'chew' ? 1 : 0) ? '#ffd34d' : 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(x0 + w - 14 * k - i * 14 * k, y0 + 10 * k, 4.5 * k, 0, 7); ctx.fill(); }
  }
  function horse(x, y, flip) {
    ctx.save(); ctx.translate(x, y + Math.abs(Math.sin(time * 9)) * -4); emoji('🐎', 0, -50, 110, flip); ctx.restore();
  }
  function drawEat(dt) {
    const s = eg.s, lv = lvNow(), season = s.season, storm = M.inStorm(eg.lv, s.t);
    const [st, sm, sl] = SKY[season];
    sky(eg.result === 'dark' ? '#1b2340' : st, eg.result === 'dark' ? '#2b3360' : sm, eg.result === 'dark' ? '#3b3f66' : sl);
    // 太陽（時間）
    const tf = clamp(s.t / lv.time, 0, 1), sa = Math.PI * (1 - tf);
    ctx.fillStyle = tf > 0.85 ? '#ff9b6a' : '#ffe27a'; ctx.beginPath(); ctx.arc(Math.cos(sa) * 360, -100 - Math.sin(sa) * 170, 24, 0, 7); ctx.fill();
    mountains(season, lv.id === 'qinling');
    grove(season, true);
    // 地面
    const [g1, g2] = GROUND_COL[season];
    const gg = ctx.createLinearGradient(0, GROUND, 0, 290); gg.addColorStop(0, g1); gg.addColorStop(1, g2);
    ctx.fillStyle = gg; ctx.fillRect(-1000, GROUND, 2000, 400);
    grove(season, false);
    if (lv.id === 'qinling') label(T('🏔️ 秦嶺・佛坪', '🏔️ Qinling · Foping'), 150, -150, { size: narrow ? 11 : 13, color: '#f2f6ff' });
    // 竹筍（春天）
    if (lv.foods.includes('shoot')) {
      s.shoots.forEach((a, j) => { const x = 160 + j * 90, h = 30 + a * 10; ctx.fillStyle = a > M.SHOOT_LIFE - 2 ? '#8faa5a' : '#a2864a'; ctx.beginPath(); ctx.moveTo(x - 16, GROUND + 4); ctx.lineTo(x + 16, GROUND + 4); ctx.lineTo(x + 2, GROUND - h); ctx.lineTo(x - 2, GROUND - h); ctx.fill(); ctx.fillStyle = '#c9b06a'; ctx.beginPath(); ctx.moveTo(x - 12, GROUND); ctx.lineTo(x + 10, GROUND - 6); ctx.lineTo(x, GROUND - h * 0.5); ctx.fill(); });
      if (season === 'spring' && s.shoots.length) label(T(`🌱 竹筍 ×${s.shoots.length}`, `🌱 Shoots ×${s.shoots.length}`), 200, GROUND + 34, { size: narrow ? 11 : 13, color: '#fff7d6' });
    }
    // 馬和馬糞
    const dung = M.dungAt(eg.lv, s.t);
    for (const t0 of lv.dung || []) {
      if (s.t >= t0 - 2.6 && s.t < t0) horse(mix(470, DUNG_X + 70, ease((s.t - (t0 - 2.6)) / 2.6)), GROUND, false);
      else if (s.t >= t0 && s.t < t0 + 2.6) horse(mix(DUNG_X + 70, 480, ease((s.t - t0) / 2.6)), GROUND, true);
    }
    if (dung && eg.stage === 'play') {
      ctx.fillStyle = dung.fresh ? '#8a5a2b' : '#7d7466';
      for (const [dx, dy, r] of [[-16, -6, 14], [12, -6, 13], [0, -20, 12], [-4, -32, 8]]) { ctx.beginPath(); ctx.ellipse(DUNG_X + dx, GROUND + dy, r * 1.2, r, 0, 0, 7); ctx.fill(); }
      if (!dung.fresh) for (let i = 0; i < 2; i++) { const a = time * 5 + i * 3; ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(DUNG_X + Math.cos(a) * 26, GROUND - 40 + Math.sin(a * 1.3) * 10, 2.5, 0, 7); ctx.fill(); }
      // 新鮮的倒數圈
      if (dung.fresh) { const f = 1 - dung.age / M.FRESH; ctx.strokeStyle = 'rgba(255,200,90,.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(DUNG_X, GROUND - 18, 38, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f); ctx.stroke(); }
      label(dung.fresh ? T('🐴 新鮮馬糞（冒煙）', '🐴 Fresh (steaming)') : T('舊馬糞', 'Old manure'), DUNG_X, GROUND + 34, { size: narrow ? 10.5 : 12.5, color: dung.fresh ? '#ffe2b0' : '#d0d0d0' });
    }
    // 便便堆
    const pc = Math.min(s.poop, 21);
    for (let i = 0; i < pc; i++) { const row = i < 6 ? 0 : i < 11 ? 1 : i < 15 ? 2 : i < 18 ? 3 : i < 20 ? 4 : 5, idx = [0, 6, 11, 15, 18, 20][row], n = [6, 5, 4, 3, 2, 1][row]; emoji('💩', -385 + (i - idx) * 22 + row * 11, GROUND - 8 - row * 17, 24); }
    if (s.poop > 0) label(`💩 ×${s.poop}`, -340, GROUND + 34, { size: narrow ? 11 : 13, color: '#ffe8c8' });
    drawParts();
    // 大貓熊
    const pk = PANDA.k, smear = s.scent > 0;
    const coldF = s.cold / 100, bumps = s.bonks;
    const showSwing = eg.stage === 'play' && !storm && !s.rest && !(s.act === 'roll');
    if (eg.stage === 'fail' && eg.result === 'cold') ballPanda(PANDA.x, GROUND, pk, { shiver: true, frost: true });
    else if (eg.stage === 'fail' && eg.result === 'bonk') { ctx.save(); ctx.translate(PANDA.x, GROUND); ctx.rotate(-0.25); sitPanda(0, 0, pk, { ko: true, bumps }); ctx.restore(); }
    else if (eg.stage === 'play' && s.act === 'roll') {
      const p = 1 - s.at / M.ROLL_TIME, xx = mix(PANDA.x, DUNG_X - 30, Math.sin(p * Math.PI));
      ctx.save(); ctx.translate(xx, GROUND - 100 * pk); ctx.rotate(p * Math.PI * 2 * (p < 0.5 ? 1 : -1)); ballPanda(0, 100 * pk, pk, { smear: p > 0.5 }); ctx.restore();
    } else if (eg.stage === 'play' && s.rest) ballPanda(PANDA.x, GROUND, pk, { smear });
    else {
      const chewing = s.act === 'chew' && eg.stage === 'play', m = chewing ? 0.5 + 0.5 * Math.sin(time * 18) : 0;
      sitPanda(PANDA.x, GROUND, pk, { mouth: m, shiver: coldF > 0.6 || (storm && !s.rest), smear, cold: coldF, dizzy: s.act === 'dizzy', bumps, slump: eg.result === 'hungry', happy: eg.stage === 'full', eyesClosed: eg.result === 'dark' });
      // 手：伸出去等竹子；嚼的時候拿到嘴邊
      const sh = { x: PANDA.x + 44 * pk, y: GROUND - 168 * pk };
      if (chewing) {
        const mx = PANDA.x + 70 * pk, my = GROUND - 240 * pk;
        arm(sh.x, sh.y, mx, my + 40, 1, 0.6, false);
        if (eg.fx.chewPiece) { ctx.save(); ctx.translate(mx + 30, my + 10); ctx.scale(0.55, 0.55); ctx.translate(-PAW.x, -PAW.y + 20); bambooPieceOnly(eg.fx.chewPiece, PAW.x, PAW.y, season); ctx.restore(); }
      } else if (eg.stage === 'play' || eg.stage === 'ready') {
        const close = eg.fx.grabT > 0 ? 1 : s.act === 'dizzy' ? 0.3 : 0;
        arm(sh.x, sh.y, PAW.x, PAW.y, close, 1, false);
      } else if (eg.stage === 'full') arm(sh.x, sh.y, PANDA.x + 150 * pk, GROUND - 330 * pk + Math.sin(time * 8) * 8, 0, 0.7, false);   // 吃飽了：舉手歡呼
      gutWindow(PANDA.x, GROUND, pk, s);
    }
    // 橘色凹槽和擺動的竹子
    if (showSwing || eg.stage === 'ready') {
      const u = M.sway(s), x = PAW.x + u * AMP, z = lv.zone * AMP, inz = Math.abs(u) < lv.zone;
      const busy = M.busy(s) || M.gutFull(s);
      ctx.fillStyle = busy ? 'rgba(160,160,160,.12)' : inz ? 'rgba(255,170,60,.42)' : 'rgba(255,150,40,.2)';
      ctx.fillRect(PAW.x - z, PAW.y - 110, z * 2, 200);
      ctx.strokeStyle = busy ? 'rgba(200,200,200,.4)' : `rgba(255,138,61,${inz ? 1 : 0.7})`; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
      ctx.strokeRect(PAW.x - z, PAW.y - 110, z * 2, 200); ctx.setLineDash([]);
      const food = s.food;
      if (eg.fx.bonkT > 0) { // 竹子彈回來敲到頭
        const p = 1 - eg.fx.bonkT / 0.45, hx = PANDA.x + 40, hy = GROUND - 270 * pk, tx = mix(eg.fx.swingX, hx, Math.sin(p * Math.PI)), ty = mix(PAW.y, hy, Math.sin(p * Math.PI));
        bambooPiece(food, tx, ty, 1, season);
      } else if (M.canEat(s, eg.lv, food) || eg.stage === 'ready') bambooPiece(food, x, food === 'shoot' ? PAW.y + 10 : PAW.y, busy ? 0.4 : 1, season);
      if (s.act !== 'chew') paw(PAW.x, PAW.y, eg.fx.grabT > 0 ? 1 : 0, 1, false, lv.id === 'grab' || lv.id === 'day');
      if (!busy && (eg.stage === 'ready' || lv.id === 'grab' || eg.tries > 2)) {
        const k = 0.6 + 0.4 * Math.sin(time * 5);
        label(T('竹子進到橘色凹槽 → 夾！', 'In the orange notch → Grab!'), PAW.x, PAW.y - 132, { size: narrow ? 12 : 15, color: `rgba(255,232,190,${k})` });
      }
      if ((lv.id === 'grab' || lv.id === 'day') && !narrow) label(T('偽拇指', 'Pseudo-thumb'), PAW.x - 58, PAW.y + 80, { size: 12.5, color: '#ffd3a0' });
      else if (lv.id === 'grab') label(T('偽拇指', 'Thumb'), PAW.x - 50, PAW.y + 76, { size: 10.5, color: '#ffd3a0' });
      if (eg.fx.perfectT > 0) { ctx.strokeStyle = `rgba(255,255,255,${eg.fx.perfectT})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(PAW.x, PAW.y, 70 + (0.7 - eg.fx.perfectT) * 90, 0, 7); ctx.stroke(); }
    }
    // 雪、暴風雪
    if (season === 'winter') {
      const sw = storm ? 1 : 0.4;
      snow(dt, storm ? 1 : 0.45, sw > 0.5 ? 0.6 : 0.05);
      if (storm) { screen(); ctx.fillStyle = `rgba(235,242,250,${s.rest ? 0.42 : 0.55})`; ctx.fillRect(0, 0, cw, ch); world(); snow(0, 1, 0.6); }
      if (storm && eg.stage === 'play') label(s.rest ? T('😴 縮成一團，省電中…', '😴 Curled up, saving energy…') : T('❄️ 暴風雪！按住😴 縮成一團！', '❄️ Blizzard! Hold 😴 to curl up!'), 0, -40, { size: narrow ? 14 : 19, color: s.rest ? '#2b5d7a' : '#c2410c', outline: 'rgba(255,255,255,.9)' });
      const nx = M.stormNext(eg.lv, s.t);
      if (!storm && nx && nx[0] - s.t < 3 && eg.stage === 'play') label(T('天色變暗…暴風雪要來了！', 'It is getting dark… a blizzard is coming!'), 0, -40, { size: narrow ? 13 : 16, color: '#e6f2ff' });
    }
    if (eg.stage === 'play' && s.rest && !storm) label(T('😴 縮成一團：不能吃東西', '😴 Curled up: no eating'), -230, -300 + 30, { size: narrow ? 11 : 13, color: '#e6f2ff' });
    if (eg.fx.seasonT > 0) label(`${SEASON_TEXT[season].ico} ${T(`${L(SEASON_TEXT[season].name)}到了！竹筍長成竹子了`, `${L(SEASON_TEXT[season].name)}! The shoots grew into bamboo`)}`, 0, -30, { size: narrow ? 13 : 17, color: '#fff3d6' });
    if (eg.demo && eg.stage === 'play') label(T('👀 隊長示範', '👀 Captain demo'), 0, GROUND + 70, { size: narrow ? 12 : 14, color: '#fff3d6' });
    if (eg.stage === 'ready') { const k = 0.55 + 0.45 * Math.sin(time * 4); label(T('按「開始」或點畫面', 'Press Start or tap the screen'), 150, GROUND + 70, { size: narrow ? 12 : 14, color: `rgba(255,243,214,${k})` }); }
    hud();
  }
  function bambooPieceOnly(food, x, y, season) {
    // 只畫竹子本身（拿在嘴邊），不畫上面連著的竹竿
    ctx.save(); ctx.translate(x, y);
    if (food === 'stem') { ctx.fillStyle = '#86bb57'; ctx.fillRect(-14, -60, 28, 110); ctx.fillStyle = '#3e6e2a'; ctx.fillRect(-16, -20, 32, 6); }
    else if (food === 'shoot') { ctx.fillStyle = '#a2864a'; ctx.beginPath(); ctx.moveTo(-18, 40); ctx.lineTo(18, 40); ctx.lineTo(2, -45); ctx.lineTo(-2, -45); ctx.fill(); }
    else { const lc = season === 'winter' ? '#6fa26a' : '#7ccc5a'; for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.9; ctx.fillStyle = lc; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 24, Math.sin(a) * 24, 28, 8, a, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
  /** 上方的資訊框：左邊能量（和冷），右邊時間、季節、被敲幾次。 */
  function hud() {
    screen();
    const s = eg.s, lv = lvNow(), pad = 8, gap = 8;
    const rw = narrow ? 112 : 150, lw = Math.min(narrow ? cw - rw - pad * 2 - gap : 270, cw * 0.5);
    const rows = lv.cold ? 2 : 1, rowH = narrow ? 30 : 34, lh = rows * rowH + 10;
    // 左：能量、冷
    ctx.fillStyle = 'rgba(7,14,28,.74)'; ctx.beginPath(); ctx.roundRect(pad, pad, lw, lh, 12); ctx.fill();
    const bar = (y, ico, name, v, col, mark) => {
      const fs = narrow ? 12 : 13.5;
      ctx.font = `800 ${fs}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#e8f1f8';
      const lab = `${ico} ${name}`; ctx.fillText(lab, pad + 8, y);
      const bx = pad + 8 + Math.max(narrow ? 48 : 64, ctx.measureText(lab).width + 6), bw = lw - (bx - pad) - (narrow ? 34 : 40), bh = narrow ? 11 : 13;
      ctx.fillStyle = '#0b1626'; ctx.beginPath(); ctx.roundRect(bx, y - bh / 2, bw, bh, 6); ctx.fill();
      ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(bx, y - bh / 2, Math.max(bh, (bw * clamp(v, 0, 100)) / 100), bh, 6); ctx.fill();
      if (mark) { ctx.fillStyle = '#fff'; ctx.fillRect(bx + bw - 2, y - bh / 2 - 3, 2, bh + 6); }
      ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; ctx.fillText(`${Math.round(v)}`, pad + lw - 8, y);
    };
    const e = s.e, ecol = e > 50 ? '#5be28a' : e > 25 ? '#ffc34d' : '#ff6b5a';
    bar(pad + 5 + rowH / 2, '⚡', T('能量', 'Energy'), e, ecol, true);
    if (lv.cold) bar(pad + 5 + rowH * 1.5, s.scent > 0 ? '🐴' : '🥶', T('冷', 'Cold'), s.cold, s.cold > 70 ? '#ff6b5a' : '#7fc8ff', false);
    // 右：季節＋剩幾秒；被敲到的次數
    const rx = cw - pad - rw;
    ctx.fillStyle = 'rgba(7,14,28,.74)'; ctx.beginPath(); ctx.roundRect(rx, pad, rw, (narrow ? 30 : 34) * 2 + 10, 12); ctx.fill();
    const left = Math.max(0, Math.ceil(lv.time - s.t));
    ctx.font = `800 ${narrow ? 12.5 : 14}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = left <= 10 ? '#ff9b8a' : '#fff';
    ctx.fillText(`${SEASON_TEXT[s.season].ico} ${T(`天黑前 ${left} 秒`, `${left} s to dark`)}`, rx + 8, pad + 5 + rowH / 2);
    ctx.fillStyle = '#c6d3e0'; ctx.fillText(T('🤕 被敲', '🤕 Bonks'), rx + 8, pad + 5 + rowH * 1.5);
    for (let i = 0; i < M.MAX_BONK; i++) { const cx = rx + rw - 14 - (M.MAX_BONK - 1 - i) * (narrow ? 15 : 18), cy = pad + 5 + rowH * 1.5; ctx.fillStyle = i < s.bonks ? '#ff6b5a' : '#16263a'; ctx.strokeStyle = i < s.bonks ? '#ffb0a4' : '#8aa0b6'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, narrow ? 5.5 : 6.5, 0, 7); ctx.fill(); ctx.stroke(); }
    hudH = Math.max(lh, (narrow ? 30 : 34) * 2 + 10) + pad;
    world();
  }

  // ---------- 玩法二：雪地找貓熊、寶寶有多小 ----------
  function findTap(x, y) {
    if (fd.stage !== 'find' || fd.done) return;
    ac();
    const j = M.findAt(fd.scene, fd.found, x, y);
    fd.idle = 0; fd.hint = false;
    if (j >= 0) {
      fd.found.push(j); const p = M.SCENES[fd.scene].pandas[j], bx = M.pandaBox(p);
      ding(); vib(30);
      for (let i = 0; i < 20; i++) { const a = rnd(6.28), v = rnd(60, 220); puff(bx.cx, bx.cy, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(3, 6), 0.8, '#ffe27a'); }
      floatText(p.white ? T('🤍 白色大貓熊！', '🤍 The white panda!') : T('🐼 找到了！', '🐼 Found one!'), bx.cx, bx.cy - bx.ry);
      if (fd.found.length >= M.SCENES[fd.scene].pandas.length) {
        fd.done = true; confetti(0, -100); setTimeout(() => ding(), 200); setTimeout(() => pop(1560, 0.1), 400);
        const id = M.SCENES[fd.scene].id; findDone[id] = true; save('kidsci-pandathumb-find', findDone);
        if (id === 'albino') unlock('albino');
      }
      renderPanel();
    } else {
      fd.miss++; fd.misses.push({ x, y, t: 1 }); tone('sine', 300, 220, 0.15, 0.08);
    }
  }
  function nextScene() {
    if (fd.stage !== 'find' || !fd.done) return;
    if (fd.scene < M.SCENES.length - 1) { fd.scene++; fd.found = []; fd.misses = []; fd.done = false; fd.idle = 0; fd.hint = false; }
    else { fd.stage = 'baby'; fd.q = 0; fd.step = 0; fd.picked = null; fd.wrong = null; fd.babies = 1; }
    parts.length = 0; pop(600, 0.1); renderPanel();
  }
  function pickBaby(i) {
    if (fd.stage !== 'baby' || fd.step !== 0) return;
    ac(); const q = M.BABY_Q[fd.q];
    if (i === q.ok) {
      fd.picked = i; fd.step = 1; fd.wrong = null; ding();
      if (q.id === 'ratio') { fd.babyT = 0.001; tone('sine', 300, 900, 2.4, 0.06); }
    } else { fd.wrong = i; tone('sine', 300, 180, 0.3, 0.12); vib(40); }
    renderPanel();
  }
  function nextBaby() {
    if (fd.stage !== 'baby' || fd.step !== 1) return;
    fd.q++; fd.step = 0; fd.picked = null; fd.wrong = null;
    if (fd.q >= M.BABY_Q.length) { fd.stage = 'done'; findDone.baby = true; save('kidsci-pandathumb-find', findDone); unlock('baby'); confetti(0, -100); ding(); setTimeout(() => ding(), 220); }
    pop(600, 0.08); renderPanel();
  }
  function resetFind() { Object.assign(fd, { stage: 'find', scene: 0, found: [], misses: [], miss: 0, idle: 0, hint: false, done: false, q: 0, picked: null, wrong: null, step: 0, babies: 1, babyT: 0 }); parts.length = 0; renderPanel(); }
  function stepFind(dt) {
    stepParts(dt);
    if (fd.stage === 'find' && !fd.done) { fd.idle += dt; if (fd.idle > 9 && !fd.hint) { fd.hint = true; renderPanel(); } }
    fd.misses.forEach((m) => { m.t -= dt * 1.2; }); fd.misses = fd.misses.filter((m) => m.t > 0);
    if (fd.babyT > 0 && fd.babyT < 2.6) { fd.babyT += dt; fd.babies = Math.round(1 + 899 * ease(clamp(fd.babyT / 2.4, 0, 1))); }
    updateFind();
  }
  // 場景（固定的亂數）
  function sceneBg(id) {
    const r = rng(id === 'snow' ? 11 : id === 'shade' ? 23 : 37);
    if (id === 'snow') {
      sky('#b9c7d4', '#e3eaf0', '#f6f9fb');
      ctx.fillStyle = '#eef3f7'; ctx.fillRect(-1000, -60, 2000, 600);
      ctx.fillStyle = '#dfe7ee'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(-400 + i * 170, -40 + r() * 40, 200, 40, 0, 0, 7); ctx.fill(); }
      // 遠的樹
      for (let i = 0; i < 16; i++) { const x = -420 + r() * 840, y = -60 + r() * 60; ctx.fillStyle = '#4a5560'; ctx.fillRect(x - 4, y - 120, 8, 120); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.ellipse(x, y - 110, 18, 6, 0, 0, 7); ctx.fill(); }
      // 影子
      ctx.fillStyle = 'rgba(80,100,125,.35)'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.ellipse(-400 + r() * 800, r() * 260, 50 + r() * 70, 14 + r() * 12, 0, 0, 7); ctx.fill(); }
    } else if (id === 'shade') {
      sky('#0f1d16', '#1a2e22', '#24382a');
      ctx.fillStyle = '#1f3326'; ctx.fillRect(-1000, -40, 2000, 600);
      for (let i = 0; i < 22; i++) { const x = -420 + r() * 840; ctx.fillStyle = `rgba(${20 + r() * 30},${35 + r() * 30},${25 + r() * 20},1)`; ctx.fillRect(x - 10, -320, 20 + r() * 14, 520); }
      // 透下來的光
      for (let i = 0; i < 26; i++) { ctx.fillStyle = `rgba(250,250,230,${0.25 + r() * 0.35})`; ctx.beginPath(); ctx.ellipse(-400 + r() * 800, -40 + r() * 300, 20 + r() * 40, 10 + r() * 22, r() * 3, 0, 7); ctx.fill(); }
    } else {
      sky('#6fbf6a', '#7fcf6f', '#5fa252');
      ctx.fillStyle = '#5a9a48'; ctx.fillRect(-1000, 40, 2000, 600);
      for (let i = 0; i < 34; i++) { const x = -420 + r() * 840; ctx.strokeStyle = `rgba(${60 + r() * 50},${130 + r() * 60},${50 + r() * 40},.9)`; ctx.lineWidth = 6 + r() * 8; ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x + (r() - 0.5) * 60, -320); ctx.stroke(); }
      for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(${90 + r() * 60},${170 + r() * 50},${70 + r() * 40},.8)`; ctx.beginPath(); ctx.ellipse(-400 + r() * 800, -280 + r() * 520, 30, 8, r() * 3, 0, 7); ctx.fill(); }
    }
  }
  /** 擋在大貓熊前面的東西（石頭、樹幹、竹子），讓牠們藏得更好。 */
  function occluders(id) {
    const r = rng(id === 'snow' ? 101 : id === 'shade' ? 202 : 303);
    if (id === 'snow') {
      // 黑白相間的石頭（像大貓熊的顏色）
      const rocks = [[-300, 150, 60], [-170, 170, 44], [-60, 120, 38], [20, 70, 36], [150, 150, 52], [240, 190, 40], [350, 200, 50], [-360, 210, 40], [120, 60, 30], [-240, 60, 34], [-200, 125, 30], [95, 45, 22], [330, 150, 34], [-120, 30, 26], [200, 20, 28], [-330, 40, 30]];
      for (const [x, y, s] of rocks) { ctx.fillStyle = '#26292f'; ctx.beginPath(); ctx.ellipse(x, y, s * 1.2, s * 0.7, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#f7fafc'; ctx.beginPath(); ctx.ellipse(x - s * 0.1, y - s * 0.45, s * 1.05, s * 0.38, 0, 0, 7); ctx.fill(); }
      // 雪堆
      ctx.fillStyle = '#f4f7fa'; for (const [x, y, w] of [[-250, 145, 80], [75, 60, 60], [300, 185, 70], [-30, 200, 90]]) { ctx.beginPath(); ctx.ellipse(x, y, w, 22, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(240,245,250,.36)'; ctx.fillRect(-1000, -400, 2000, 800);   // 霧
    } else if (id === 'shade') {
      for (const x of [-330, -260, -60, 10, 210, 290]) { ctx.fillStyle = '#0d1a12'; ctx.fillRect(x, -320, 22, 520); }
      for (let i = 0; i < 16; i++) { ctx.fillStyle = `rgba(245,245,225,${0.3 + r() * 0.3})`; ctx.beginPath(); ctx.ellipse(-400 + r() * 800, r() * 220, 16 + r() * 26, 8 + r() * 12, r() * 3, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(20,45,28,.9)'; for (const [x, y] of [[-350, 120], [-230, 95], [-40, 70], [20, 40], [200, 0], [320, 10], [-280, 170], [270, 60]]) { ctx.beginPath(); ctx.ellipse(x, y, 34, 14, 0.3, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + 20, y - 12, 26, 10, -0.5, 0, 7); ctx.fill(); }
      ctx.fillStyle = 'rgba(10,20,14,.32)'; ctx.fillRect(-1000, -400, 2000, 800);
    } else {
      for (const x of [-300, -240, 110, 170, 300]) { ctx.strokeStyle = '#3f8a3a'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x + 10, -320); ctx.stroke(); }
      for (let i = 0; i < 18; i++) { ctx.fillStyle = 'rgba(120,200,90,.85)'; ctx.beginPath(); ctx.ellipse(-400 + r() * 800, -100 + r() * 300, 34, 9, r() * 3, 0, 7); ctx.fill(); }
    }
  }
  function drawFind(dt) {
    const sc = M.SCENES[fd.scene], id = sc.id;
    sceneBg(id);
    sc.pandas.forEach((p) => { if (p.sit) sitPanda(p.x, p.y, p.k * 0.62, { white: p.white }); else standPanda(p.x - 40 * p.k * p.f, p.y, p.k, p.f, p.white); });
    occluders(id);
    if (id === 'snow') snow(dt, 0.5, 0.05);
    // 找到的圈起來
    sc.pandas.forEach((p, j) => { if (!fd.found.includes(j)) return; const b = M.pandaBox(p); ctx.strokeStyle = '#5be28a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(b.cx, b.cy, b.rx * 1.05, b.ry * 1.05, 0, 0, 7); ctx.stroke(); emoji('✅', b.cx + b.rx * 0.8, b.cy - b.ry * 0.9, 34); });
    // 提示：慢慢閃的圈
    if (fd.hint && !fd.done) { const j = sc.pandas.findIndex((_, k) => !fd.found.includes(k)), p = sc.pandas[j]; if (p) { const b = M.pandaBox(p); ctx.strokeStyle = `rgba(255,211,77,${0.4 + 0.4 * Math.sin(time * 5)})`; ctx.lineWidth = 5; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.arc(b.cx + 50, b.cy + 20, 200, 0, 7); ctx.stroke(); ctx.setLineDash([]); } }
    for (const m of fd.misses) { ctx.globalAlpha = m.t; ctx.strokeStyle = '#ff6b5a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(m.x - 14, m.y - 14); ctx.lineTo(m.x + 14, m.y + 14); ctx.moveTo(m.x + 14, m.y - 14); ctx.lineTo(m.x - 14, m.y + 14); ctx.stroke(); ctx.globalAlpha = 1; }
    drawParts();
    // 上方：場景名稱和找到幾隻
    screen();
    const txt = `${SCENE_TEXT[id].ico} ${T(`場景 ${fd.scene + 1}/3：${L(SCENE_TEXT[id].name)}`, `Scene ${fd.scene + 1}/3: ${L(SCENE_TEXT[id].name)}`)}　🐼 ${fd.found.length} / ${sc.pandas.length}`;
    ctx.font = `800 ${narrow ? 13 : 15}px ${FONT}`; const w = ctx.measureText(txt).width + 24;
    ctx.fillStyle = 'rgba(7,14,28,.74)'; ctx.beginPath(); ctx.roundRect(8, 8, w, narrow ? 32 : 36, 12); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 20, 8 + (narrow ? 16 : 18));
    world();
    if (!fd.found.length && !fd.done) label(T('👆 點藏起來的大貓熊', '👆 Tap the hidden pandas'), 0, 250, { size: narrow ? 13 : 16, color: '#fff3d6' });
  }
  function drawBaby() {
    sky('#2a2f55', '#3b3f6e', '#4a4a7a');
    ctx.fillStyle = '#3b3560'; ctx.fillRect(-1000, GROUND + 20, 2000, 400);
    const n = fd.stage === 'done' ? 900 : fd.babies, bal = clamp((n - 1) / 899, 0, 1);
    const ang = -0.32 * (1 - ease(bal)) + (bal >= 1 && !reduce ? Math.sin(time * 2) * 0.01 : 0);
    // 支點
    ctx.fillStyle = '#c9a46c'; ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(-60, GROUND + 20); ctx.lineTo(60, GROUND + 20); ctx.fill();
    ctx.save(); ctx.translate(0, 60); ctx.rotate(ang);
    ctx.fillStyle = '#8a6d3b'; ctx.beginPath(); ctx.roundRect(-330, -10, 660, 20, 8); ctx.fill();
    // 媽媽（左）
    sitPanda(-230, -10, 0.55, { happy: bal >= 1 });
    // 寶寶（右）
    if (n <= 1) {
      ctx.fillStyle = '#f4b6bf'; ctx.beginPath(); ctx.ellipse(230, -24, 22, 13, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(254, -30, 9, 0, 7); ctx.fill(); ctx.strokeStyle = '#d98a96'; ctx.lineWidth = 2; ctx.stroke();
    } else {
      ctx.fillStyle = '#f4b6bf';
      const cols = 30;
      for (let i = 0; i < n; i++) { const c = i % cols, rr = Math.floor(i / cols); ctx.fillRect(150 + c * 5.6, -16 - rr * 5.6, 4.6, 4.6); }
    }
    ctx.restore();
    label(T('媽媽 大約 100 公斤', 'Mother ~100 kg'), -230, 140, { size: narrow ? 12 : 15, color: '#fff3d6' });
    label(n <= 1 ? T('寶寶 大約 100 公克', 'Cub ~100 g') : T(`寶寶 × ${n}`, `Cubs × ${n}`), 230, 140, { size: narrow ? 12 : 15, color: '#ffd0d8' });
    if (bal >= 1) label(T('平衡了！要 900 個寶寶', 'Balanced! It takes 900 cubs'), 0, -230, { size: narrow ? 14 : 19, color: '#ffe27a' });
    else if (n <= 1) label(T('蹺蹺板一邊倒！', 'The seesaw tips right over!'), 0, -230, { size: narrow ? 14 : 18, color: '#e6f2ff' });
    drawParts();
  }

  // ---------- 隊長說話 ----------
  function eatTalk() {
    const s = eg.s, lv = lvNow(), st = eg.stage, storm = M.inStorm(eg.lv, s.t);
    if (st === 'ready') return L(READY[lv.id]);
    if (st === 'full') return eg.demo ? T('看到了嗎？<b>竹子在凹槽正中間才夾、選最划算的部位、新鮮馬糞打滾、暴風雪縮成一團。</b>換你試試看！', 'See? <b>Grab only in the middle of the notch, pick the best part, roll in fresh manure and curl up in a blizzard.</b> Your turn!') : L(CLEAR[lv.id]);
    if (st === 'fail') {
      const stormFail = eg.result === 'hungry' && lv.storm && eg.stormSeen && s.restStorm < 2;
      return `${L(FAIL[eg.result])} ${stormFail ? L(STORM_FIX) : L(FIX[eg.result])}${eg.fresh === 'gene' ? T(' 你拿到一張<b>紀錄卡</b>：大貓熊的基因裡，還藏著肉食動物的祕密！', ' You got a <b>record card</b>: the panda’s genes still hide a meat-eater’s secret!') : ''}`;
    }
    if (eg.demo) return T('看隊長示範：<b>等竹子到凹槽正中間才夾</b>、選最划算的部位、新鮮馬糞去打滾、暴風雪縮成一團。', 'Watch the Captain: <b>grab only when the bamboo is in the middle of the notch</b>, pick the best part, roll in fresh manure and curl up in blizzards.');
    if (storm) return s.rest ? T('縮成一團……大貓熊本來就很省電，只用同樣大小動物的 <b>38%</b> 能量。等暴風雪過去！', 'Curled up… pandas are natural energy savers, using only <b>38%</b> of the energy of a mammal their size. Wait for the blizzard to pass!') : T('<b>暴風雪來了！</b>竹子被雪蓋住，<b>快按住「😴 縮成一團」</b>省電！', '<b>Blizzard!</b> The bamboo is buried. <b>Hold “😴 Curl up”</b> to save energy!');
    const nx = M.stormNext(eg.lv, s.t);
    if (nx && nx[0] - s.t < 3) return T('天色變暗了……<b>暴風雪要來了</b>，準備縮成一團！', 'It is getting dark… <b>a blizzard is coming</b>. Get ready to curl up!');
    if (s.rest) return T('縮成一團很省電，但是不能吃東西喔。放開就會坐起來。', 'Curling up saves energy, but you cannot eat. Let go to sit up.');
    if (s.act === 'dizzy') return T('<b>咚！</b>竹子滑掉、彈回來敲到頭了！等它擺到<b>橘色凹槽正中間</b>再夾。', '<b>Bonk!</b> The bamboo slipped and sprang back! Wait until it is <b>right in the middle of the orange notch</b>.');
    if (s.act === 'roll') return s.rollFresh ? T('在新鮮馬糞上打滾～裡面的 <b>β-石竹烯</b> 讓皮膚比較不覺得冷！（小朋友不要學喔！）', 'Rolling in fresh manure~ the <b>β-caryophyllene</b> in it makes the skin feel less cold! (Do not try this yourself!)') : T('這堆馬糞太舊了，香香的成分已經跑掉，<b>沒有用</b>……', 'This manure is too old. The special chemicals have gone, so it <b>does nothing</b>…');
    const d = M.dungAt(eg.lv, s.t);
    if (d && d.fresh && s.scent <= 0 && s.cold > 15) return T('<b>馬經過留下新鮮的馬糞！</b>趁它還在冒煙，按<b>🐴 打滾</b>！', '<b>A horse left fresh manure!</b> While it is still steaming, press <b>🐴 Roll</b>!');
    if (lv.cold && s.cold > 65) return T('<b>好冷！</b>越冷越耗能。等馬經過，找<b>新鮮馬糞</b>打滾！', '<b>So cold!</b> Being cold burns energy. Wait for a horse and roll in <b>fresh manure</b>!');
    if (eg.fx.seasonT > 0 || (s.season === 'summer' && s.food !== 'leaf' && lv.foods.includes('shoot'))) return T('<b>夏天到了</b>，竹筍都長成竹子了。改吃<b>🍃 竹葉</b>，夏天的竹葉最營養！', '<b>Summer is here</b> and the shoots have grown into bamboo. Switch to <b>🍃 Leaves</b>, the best food in summer!');
    if (s.season === 'spring' && s.food === 'shoot' && !s.shoots.length) return T('竹筍被吃光了！等新的冒出來，或先選<b>🍃 竹葉</b>。', 'The shoots are all gone! Wait for new ones, or pick <b>🍃 Leaves</b> for now.');
    if (s.season === 'spring' && s.food !== 'shoot' && s.shoots.length) return T('春天竹筍冒出來了！<b>竹筍又嫩又好消化</b>，選<b>🌱 竹筍</b>！', 'Shoots are popping up! <b>They are tender and easy to digest</b>, so pick <b>🌱 Shoots</b>!');
    if (s.food === 'stem' && lv.foods.includes('leaf')) return T('竹竿好硬、要嚼好久，吸收的又少（看看能量漲多少）。試試<b>🍃 竹葉</b>！', 'Stems are tough, take ages to chew and give little energy (watch the numbers). Try <b>🍃 Leaves</b>!');
    if (M.gutFull(s) && !M.busy(s)) return T('肚子塞滿了！等短短的腸子把食物送走（變成💩），再夾下一口。', 'Tummy full! Wait for the short gut to push the food through (into 💩), then grab again.');
    if (s.e < 25) return T('<b>能量快沒了！</b>快夾竹子！', '<b>Energy is running low!</b> Grab some bamboo!');
    if (eg.fx.perfectT > 0) return T('<b>完美夾！</b>偽拇指和手掌把竹子夾得剛剛好，嚼得比較快。', '<b>Perfect grab!</b> The pseudo-thumb and palm held it just right, so you chew faster.');
    if (s.eaten >= 2) {
      const pct = s.inN ? Math.round((s.gotAll / s.inN) * 100) : 0;
      return T(`吃進去 ${Math.round(s.inN)}，只吸收得到 <b>${Math.round(s.gotAll)}</b>（大約 ${pct}%），其他都變成 💩。<b>一直吃一直吃！</b>`, `You ate ${Math.round(s.inN)} but can absorb only <b>${Math.round(s.gotAll)}</b> (about ${pct}%). The rest becomes 💩. <b>Keep on eating!</b>`);
    }
    return T('竹子擺到<b>橘色凹槽</b>就按<b>🐾 夾！</b>', 'When the bamboo swings into the <b>orange notch</b>, press <b>🐾 Grab!</b>');
  }
  function findTalk() {
    if (fd.stage === 'find') {
      const id = M.SCENES[fd.scene].id;
      if (fd.done) return L(SCENE_TEXT[id].done);
      if (fd.hint) return T('提示：看<b>閃閃的圈圈</b>附近，找白白的一團和黑黑的腳。', 'Hint: look near the <b>flashing circle</b> for a white patch with black legs.');
      return L(SCENE_TEXT[id].ask);
    }
    if (fd.stage === 'baby') {
      const q = M.BABY_Q[fd.q], X = BABY_TEXT[q.id];
      if (fd.step === 1) return L(X.why);
      if (fd.wrong !== null) return T('再想想看～', 'Think again~');
      return fd.q === 0 ? T('<b>寶寶有多小？</b>大貓熊媽媽大約 100 公斤。看蹺蹺板，答答看！', '<b>How tiny is a cub?</b> A mother panda weighs about 100 kg. Look at the seesaw and answer!') : L(X.q);
    }
    return T('<b>偽裝大師＋寶寶專家！</b>黑白的毛在雪地和樹蔭都能躲；剛出生的寶寶只有一顆蘋果重。', '<b>Camouflage master and cub expert!</b> The black-and-white coat hides in snow and shade, and a newborn cub weighs about as much as an apple.');
  }

  // ---------- 面板 ----------
  function dexHtml() {
    return `<div class="dex"><h3>${T('大貓熊紀錄卡', 'Panda record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${eg.fresh === r.id ? ' fresh' : ''}${eg.showRec === r.id ? ' on' : ''}" aria-pressed="${eg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${eg.showRec ? `<p class="fact">${REC[eg.showRec].ico} ${records.includes(eg.showRec) ? L(REC[eg.showRec].text) : T(`還沒拿到。${L(REC[eg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[eg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() {
    const playing = tab === 'eat' ? eg.stage === 'play' || eg.stage === 'ready' : true;
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'eat') {
      const lv = lvNow(), top = unlockedLevel(), st = eg.stage, s = eg.s;
      const foods = lv.foods.map((f) => { const ok = M.SEASON[s.season][f]; return `<button type="button" class="food${s.food === f ? ' on' : ''}" data-food="${f}" aria-pressed="${s.food === f}" ${eg.demo || !ok ? 'disabled' : ''}><span class="big">${FOOD_TEXT[f].ico}</span><span>${L(FOOD_TEXT[f].name)}${f === 'shoot' ? `<small id="shootn">${ok ? `×${s.shoots.length}` : T('沒了', 'gone')}</small>` : ''}</span></button>`; }).join('');
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐼 ${T('開始吃竹子！', 'Start eating!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `${lv.foods.length > 1 ? `<div class="foods" role="group" aria-label="${T('吃哪個部位', 'Which part to eat')}">${foods}</div>` : ''}
          <div class="pad${lv.rest ? '' : ' norest'}${lv.cold ? '' : ' noroll'}">
            ${lv.rest ? `<button class="pm hold" id="rest" type="button" ${eg.demo ? 'disabled' : ''}><span class="big">😴</span><span>${T('按住縮成一團', 'Hold: curl up')}</span></button>` : ''}
            <button class="cta grab" id="grab" type="button" ${eg.demo ? 'disabled' : ''}>🐾 ${T('夾！', 'Grab!')}</button>
            ${lv.cold ? `<button class="pm" id="roll" type="button" ${eg.demo ? 'disabled' : ''}><span class="big">🐴</span><span>${T('打滾', 'Roll')}</span></button>` : ''}
          </div>
          <p class="keys">${T(`鍵盤：空白鍵 夾${lv.foods.length > 1 ? '、1–3 選部位' : ''}${lv.cold ? '、R 打滾' : ''}${lv.rest ? '、按住 ↓ 縮成一團' : ''}`, `Keyboard: Space to grab${lv.foods.length > 1 ? ', 1–3 to choose a part' : ''}${lv.cold ? ', R to roll' : ''}${lv.rest ? ', hold ↓ to curl up' : ''}`)}</p>` : ''}
        ${st === 'full' ? `<div class="result win"><div class="head"><span class="big">${eg.demo ? '👀' : '🏆'}</span><h3>${eg.demo ? T('隊長示範完成', 'Captain demo done') : T('吃飽了！', 'Full!')}<small class="stars">${starsHtml(eg.demo ? 0 : eg.stars)}</small></h3></div>
            ${eg.demo ? '' : `<p class="small">${T(`★ 吃飽　★ ${M.PAR[eg.lv]} 秒內（你用了 ${s.t.toFixed(1)} 秒）　★ 沒被竹子敲到頭（${s.bonks} 次）`, `★ Full　★ Within ${M.PAR[eg.lv]} s (you took ${s.t.toFixed(1)} s)　★ No bonks (${s.bonks})`)}${eg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}
            <p class="small">${T(`吃了 ${s.eaten} 口，吃進去 ${Math.round(s.inN)}、只吸收 ${Math.round(s.gotAll)}（${s.inN ? Math.round((s.gotAll / s.inN) * 100) : 0}%），拉了 ${s.poop} 坨 💩`, `${s.eaten} mouthfuls: ate ${Math.round(s.inN)}, absorbed only ${Math.round(s.gotAll)} (${s.inN ? Math.round((s.gotAll / s.inN) * 100) : 0}%), and made ${s.poop} 💩`)}</p></div>
          ${eg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : eg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[eg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[eg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：雪地找貓熊 →', 'Next: spot the panda →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${!eg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${eg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startEat());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(eg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('find'));
      const g = $('#grab'); if (g) { g.addEventListener('pointerdown', (e) => { if (g.disabled) return; e.preventDefault(); g.classList.add('down'); doGrab(); }); const up = () => g.classList.remove('down'); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up); g.addEventListener('pointerleave', up); g.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); doGrab(); } }); g.addEventListener('click', (e) => e.preventDefault()); g.addEventListener('contextmenu', (e) => e.preventDefault()); }
      $('#roll')?.addEventListener('click', doRoll);
      bindHold($('#rest'), (on) => { eg.held.rest = on; });
      panel.querySelectorAll('[data-food]').forEach((b) => { b.onclick = () => setFood(b.dataset.food); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      eatKey = ''; updateEat();
    } else {
      const st = fd.stage;
      const q = M.BABY_Q[Math.min(fd.q, M.BABY_Q.length - 1)], X = BABY_TEXT[q.id];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'find' && !fd.done ? `<button class="ghost wide" id="hint" type="button">💡 ${T('給我一點提示', 'Give me a hint')}</button>` : ''}
        ${st === 'find' && fd.done ? `<button class="cta next" id="nextscene" type="button">${fd.scene < M.SCENES.length - 1 ? T('下一個場景 →', 'Next scene →') : T('下一步：寶寶有多小？ →', 'Next: how tiny is a cub? →')}</button>` : ''}
        ${st === 'baby' ? `<fieldset class="quiz"><legend><i>${fd.q + 1}</i>${L(X.q)}</legend>${X.a.map((a, i) => `<button type="button" data-ans="${i}" class="${fd.picked === i ? 'right' : fd.wrong === i ? 'wrong' : ''}" ${fd.step > 0 ? 'disabled' : ''}>${L(a)}</button>`).join('')}</fieldset>
          ${fd.step === 1 ? `<button class="cta next" id="nextq" type="button">${fd.q < M.BABY_Q.length - 1 ? T('下一題 →', 'Next question →') : T('完成！ →', 'Finish! →')}</button>` : ''}` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🐼</span><b>${T('大貓熊專家', 'Panda expert')}</b><span>${T('找到 8 隻大貓熊、答對寶寶三題！', 'Found 8 pandas and answered all three cub questions!')}</span></div>
          <p class="fact">🎧 ${T(`想知道更多大貓熊的祕密？聽 <a href="${C.podcast.url}">${C.podcast.ep}〈${L(C.podcast.title)}〉</a>。`, `Want more panda secrets? Listen to <a href="${C.podcast.url}">${C.podcast.ep} “${L(C.podcast.title)}”</a>.`)}</p>
          <button class="ghost" id="findagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${findDone.snow ? 'done' : ''}">${T('找出雪地裡的 3 隻大貓熊', 'Find the 3 pandas in the snow')}</li>
          <li class="${findDone.shade ? 'done' : ''}">${T('找出樹蔭下的 3 隻大貓熊', 'Find the 3 pandas in the shade')}</li>
          <li class="${findDone.albino ? 'done' : ''}">${T('找到臥龍的白色大貓熊', 'Find the white panda of Wolong')}</li>
          <li class="${findDone.baby ? 'done' : ''}">${T('寶寶比一比：答對三題', 'Mother and cub: answer three questions')}<em>${st === 'done' || findDone.baby ? 3 : st === 'baby' ? fd.q : 0} / 3</em></li>
        </ul>
        ${dexHtml()}`;
      $('#hint')?.addEventListener('click', () => { fd.hint = true; pop(700, 0.08); renderPanel(); });
      $('#nextscene')?.addEventListener('click', nextScene);
      $('#nextq')?.addEventListener('click', nextBaby);
      $('#findagain')?.addEventListener('click', resetFind);
      panel.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => pickBaby(+b.dataset.ans); });
      findKey = ''; updateFind();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { eg.showRec = eg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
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
  let eatKey = '', findKey = '';
  function updateEat() {
    if (tab !== 'eat' || !$('#talk')) return;
    const s = eg.s, lv = lvNow(), talk = eatTalk(), storm = M.inStorm(eg.lv, s.t), d = M.dungAt(eg.lv, s.t);
    const key = `${talk}|${s.act}|${storm}|${s.rest}|${d && d.fresh}|${s.shoots.length}|${s.season}|${M.gutFull(s)}|${eg.stage}|${lang}`;
    if (key === eatKey) return; eatKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const n = $('#shootn'); if (n) n.textContent = M.SEASON[s.season].shoot ? `×${s.shoots.length}` : T('沒了', 'gone');
    document.querySelectorAll('[data-food]').forEach((b) => { const f = b.dataset.food; b.disabled = eg.demo || !M.SEASON[s.season][f]; b.classList.toggle('on', s.food === f); b.setAttribute('aria-pressed', String(s.food === f)); b.classList.toggle('alert', !eg.demo && f === 'shoot' && s.food !== 'shoot' && s.shoots.length > 0 && s.season === 'spring'); });
    $('#rest')?.classList.toggle('alert', storm && !s.rest);
    $('#roll')?.classList.toggle('alert', !!(d && d.fresh && s.scent <= 0 && !M.busy(s)));
    $('#roll')?.classList.toggle('idle', !d);
    $('#grab')?.classList.toggle('wait', M.busy(s) || M.gutFull(s) || storm || s.rest);
    canvas?.setAttribute('aria-label', T(`竹林裡的大貓熊。${L(LEVEL_TEXT[lv.id].name)}：能量 ${Math.round(s.e)}${lv.cold ? `、冷 ${Math.round(s.cold)}` : ''}，已經吃了 ${s.eaten} 口。`, `A panda in a bamboo forest. ${L(LEVEL_TEXT[lv.id].name)}: energy ${Math.round(s.e)}${lv.cold ? `, cold ${Math.round(s.cold)}` : ''}, ${s.eaten} mouthfuls eaten.`));
  }
  function updateFind() {
    if (tab !== 'find' || !$('#talk')) return;
    const talk = findTalk(), key = `${talk}|${fd.stage}|${lang}`;
    if (key === findKey) return; findKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', fd.stage === 'find' ? T(`找大貓熊：${L(SCENE_TEXT[M.SCENES[fd.scene].id].name)}，找到 ${fd.found.length} 隻。`, `Spot the panda: ${L(SCENE_TEXT[M.SCENES[fd.scene].id].name)}, ${fd.found.length} found.`) : T('蹺蹺板：大貓熊媽媽和寶寶比一比。', 'A seesaw comparing a mother panda and her cub.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (eg.stage === 'play') resetEat();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('吃素的肉食動物', 'The vegetarian carnivore')}</p>
          <h1>${T('大貓熊<em>竹子大胃王</em>', 'Panda <em>bamboo champion</em>')}</h1>
          <p class="sub">${T('大貓熊長著肉食動物的腸胃，卻只吃竹子。用第六根「手指」夾竹子、一直吃一直吃，冬天還要去馬糞上打滾？換你當大貓熊，撐過秦嶺的冬天！', 'Giant pandas have a meat-eater’s gut, yet eat only bamboo. Grab bamboo with a sixth “finger”, keep on eating, and even roll in horse manure in winter? Be a panda and survive a winter in the Qinling Mountains!')}</p>
          <p class="safety" role="note">⚠️ ${T('看到野生動物要<b>保持距離</b>，不要去碰動物和牠們的<b>便便</b>；碰到了一定要洗手。在馬糞上打滾是大貓熊的事，小朋友不要學！', 'Keep your <b>distance</b> from wild animals and never touch animals or their <b>droppings</b>; if you do, wash your hands. Rolling in manure is a panda thing: do not copy it!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="eat" aria-selected="${tab === 'eat'}"><span class="n">1</span><span class="t">🎋 ${T('竹子大胃王', 'Bamboo champion')}<small>${T('偽拇指、短腸子、過冬', 'Pseudo-thumb, short gut, winter')}</small></span></button>
          <button type="button" role="tab" data-tab="find" aria-selected="${tab === 'find'}"><span class="n">2</span><span class="t">🔍 ${T('雪地找貓熊', 'Spot the panda')}<small>${T('黑白偽裝、寶寶有多小', 'Camouflage and tiny cubs')}</small></span></button>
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
          <h2>${T('大貓熊的三個生存祕密', 'Three panda survival secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🦴</div><h3>${T('第六根手指', 'A sixth finger')}</h3><p>${T('偽拇指不是真的手指，是手腕的<b>橈側籽骨</b>變大，和手掌一起像鉗子夾住竹子。雲南 600–700 萬年前的始熊貓化石就已經有了。', 'The pseudo-thumb is not a real finger but an enlarged wrist bone, the <b>radial sesamoid</b>, that grips bamboo against the palm like pliers. A 6–7-million-year-old ancestral panda from Yunnan already had one.')}</p></article>
            <article><div class="ico">🎋</div><h3>${T('肉食動物的腸子', 'A meat-eater’s gut')}</h3><p>${T('大貓熊是熊，腸子短短的，沒有牛那樣的好幾個胃。竹子吃進去平均只消化<b>不到兩成</b>，所以一天要吃十幾個小時；牠也超級<b>省電</b>，每天用的能量只有同樣大小動物的 38%。', 'Pandas are bears with a short gut and no multi-chambered stomach like a cow. They digest <b>less than a fifth</b> of their bamboo on average, so they eat for more than ten hours a day, and they are great <b>energy savers</b>, using only 38% of the energy of a mammal their size.')}</p></article>
            <article><div class="ico">❄️</div><h3>${T('黑白毛和馬糞', 'A black-and-white coat and manure')}</h3><p>${T('白色身體配雪地、黑色的腳配陰影，是<b>偽裝</b>；黑耳朵和黑眼斑可能是溝通信號。冬天在<b>新鮮馬糞</b>上打滾，裡面的 β-石竹烯可能讓牠們比較不覺得冷（科學家的假說）。', 'A white body for snow and black legs for shade make good <b>camouflage</b>, and the black ears and eye patches may be signals. In winter, rolling in <b>fresh horse manure</b> may help: its β-caryophyllene makes them feel less cold (a hypothesis).')}</p></article>
          </div>
          <p class="more">${T('2019 年 4 月，四川臥龍保護區的紅外線相機拍到第一隻野生的白化大貓熊。2021 年 10 月，中國成立大約 2.2 萬平方公里的大熊貓國家公園，用生態走廊把被道路和村莊切開的棲地連起來，讓大貓熊能找到更多竹林和伴侶。', 'In April 2019, a camera trap in the Wolong reserve in Sichuan photographed the first wild albino giant panda. In October 2021 China set up the Giant Panda National Park, about 22,000 square kilometres, using wildlife corridors to reconnect habitat cut apart by roads and villages so pandas can reach more bamboo and find mates.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：肉食動物的腸胃、壞掉的鮮味基因、第六根手指、在馬糞上打滾的祕密、超小的寶寶和黑白配色。', 'This experiment game goes with this episode of Science Good Listen: a meat-eater’s gut, a broken umami gene, the sixth finger, the secret of rolling in manure, tiny cubs and the black-and-white coat.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a><a class="link-btn alt" href="${C.podcast.island}">🏝️ ${T('科學好好聽-宇宙島', 'Science Good Listen Universe Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); eatKey = ''; findKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), x = wx(e.clientX - r.left), y = wy(e.clientY - r.top);
      if (tab === 'eat') {
        if (eg.stage === 'ready') { startEat(); return; }
        if (!userCtl()) return;
        e.preventDefault();
        const d = M.dungAt(eg.lv, eg.s.t);
        if (d && Math.hypot(x - DUNG_X, y - (GROUND - 20)) < 70) { doRoll(); return; }
        if (lvNow().foods.includes('shoot') && eg.s.shoots.length && y > GROUND - 90 && x > 120 && x < 360 && eg.s.food !== 'shoot') { setFood('shoot'); return; }
        doGrab();
      } else if (fd.stage === 'find') findTap(x, y);
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, [data-food], #hint')) return;
    if (tab !== 'eat') return;
    if (userCtl()) {
      if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
      const foods = lvNow().foods;
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter') { if (!e.repeat) doGrab(); e.preventDefault(); }
      else if (['1', '2', '3'].includes(e.key) && foods[+e.key - 1]) { setFood(foods[+e.key - 1]); e.preventDefault(); }
      else if ((e.key === 'r' || e.key === 'R') && !e.repeat) { doRoll(); e.preventDefault(); }
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { eg.held.restKey = true; e.preventDefault(); }
    } else if (eg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startEat(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') eg.held.restKey = false; });
  window.addEventListener('blur', () => { eg.held = { rest: false, restKey: false }; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      if (tab === 'eat') { stepEat(dt); fit(); world(); drawEat(dt); } else { stepFind(dt); fit(); world(); if (fd.stage === 'find') drawFind(dt); else drawBaby(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { eg.lv = unlockedLevel(); resetEat(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__pandathumb = { eg, fd, M, startEat, retry, demo, doGrab, doRoll, setFood, selectLevel, setTab, findTap, nextScene, pickBaby, nextBaby, resetFind, play(i) { if (i !== undefined) eg.lv = i; resetEat(); eg.auto = true; startEat(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
