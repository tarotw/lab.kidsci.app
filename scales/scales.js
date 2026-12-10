'use strict';
// 穿山甲覓食夜——挖蟻窩、伸長舌頭、吞小石子、閉眼鼻擋兵蟻、抓準時機捲成球（穿山甲覓食夜），
// 再到鱗片盔甲研究室：重疊多少才能捲得緊又站得起來，加上四張研究卡（鱗片盔甲研究室）。規則和數字來自 scales-model.js。
(() => {
  const C = window.CONFIG, M = window.ScalesModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'forage';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const smooth = (a, b, x) => ease(clamp((x - a) / (b - a), 0, 1));
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    nest: { ico: '🐜', name: ['第一個蟻窩', 'The first ant nest'], short: ['蟻窩', 'Nest'] },
    stone: { ico: '🪨', name: ['胃裡的牙齒', 'Teeth in the tummy'], short: ['石子', 'Pebbles'] },
    soldier: { ico: '⚔️', name: ['兵蟻反擊', 'Soldier ants strike back'], short: ['兵蟻', 'Soldiers'] },
    dog: { ico: '🐕', name: ['遊蕩犬來了', 'Here comes a stray dog'], short: ['狗狗', 'Dogs'] },
    night: { ico: '🌙', name: ['真實事件：淺山的一夜', 'True story: a night in the foothills'], short: ['一夜', 'Night'] },
  };
  const READY = {
    nest: ['天黑了，台灣穿山甲出門找晚餐！先<b>點「⛏️ 挖」</b>，用前腳的大爪子挖開蟻窩；再<b>按住「👅 舔」</b>，舌頭會一直伸進隧道，<b>放開</b>就把黏到的螞蟻吞下去。越深的地方螞蟻越多！', 'Night has fallen and a Formosan pangolin heads out for dinner! First <b>tap “⛏️ Dig”</b> to rip the ant nest open with your big front claws. Then <b>hold “👅 Lick”</b>: your tongue slides down the tunnel. <b>Let go</b> to swallow every ant stuck to it. There are more ants deeper down!'],
    stone: ['穿山甲<b>沒有牙齒</b>！吞下去的螞蟻要靠<b>胃裡的小石子</b>磨碎。這次胃裡一顆石子都沒有，把舌頭伸到<b>最深</b>，把灰色的小石子也黏回來。', 'Pangolins have <b>no teeth</b>! The ants they swallow are ground up by <b>little pebbles in the stomach</b>. This time your stomach has no pebbles at all, so push your tongue all the way <b>down to the bottom</b> and bring back the grey pebbles too.'],
    soldier: ['這個蟻窩有<b>兵蟻</b>！舌頭在窩裡待久了，紅色的兵蟻會衝上來咬你的臉。看到牠們衝上來，<b>按「😑 閉眼鼻」</b>：穿山甲真的能把鼻孔、耳朵和眼睛關起來。', 'This nest has <b>soldier ants</b>! Leave your tongue in too long and red soldiers charge up to bite your face. When you see them coming, <b>press “😑 Shut”</b>: real pangolins can close their nostrils, ears and eyes.'],
    dog: ['小心，附近有<b>放養的狗狗</b>！聽到「汪」、看到紅圈縮過來，就<b>按住「🛡️ 捲成球」</b>，讓重疊的鱗片把身體包好。捲太早吃不到東西，太晚會被咬！等狗狗咬不動、走掉了再放開。', 'Careful, there is a <b>dog running loose</b> nearby! When you hear “woof” and see the red ring shrink, <b>hold “🛡️ Roll up”</b> so your overlapping scales wrap you up. Too early and you cannot eat; too late and you get bitten! Let go only after the dog gives up and leaves.'],
    night: ['真實事件：台灣淺山的一個晚上。要挖<b>兩個蟻窩</b>、吞石子、擋兵蟻，還會遇到<b>四次狗狗</b>，牠們咬得更久。在天亮前吃飽！', 'A true story: one night in Taiwan’s foothills. Dig <b>two nests</b>, swallow pebbles, block the soldier ants and survive <b>four dog visits</b> that bite for longer. Eat your fill before sunrise!'],
  };
  const FAIL = {
    dawn: ['<b>天亮了，還沒吃飽！</b>穿山甲晚上出來找東西吃，天亮就要回洞裡睡覺。', '<b>Sunrise, and you are still hungry!</b> Pangolins hunt at night and must be back in their burrow by morning.'],
    late: ['<b>被咬到了！</b>狗狗撲過來的時候，你還沒捲好，軟軟的肚子和臉露在外面。捲成球要一點點時間。', '<b>You got bitten!</b> The dog lunged before you were rolled up, and your soft belly and face were exposed. Rolling into a ball takes a moment.'],
    peek: ['<b>太早打開了！</b>狗狗還在旁邊，一打開就被咬到。', '<b>You opened up too soon!</b> The dog was still there and bit you as soon as you uncurled.'],
    ant: ['<b>被兵蟻咬得受不了！</b>眼睛和鼻子被咬了三次，只好逃走。', '<b>The soldier ants were too much!</b> They bit your eyes and nose three times, so you ran away.'],
  };
  const CLEAR = {
    nest: ['<b>吃飽了！</b>穿山甲的舌頭可以比身體還長，舌根不在嘴巴裡，而是藏在胸口很深的地方。', '<b>You are full!</b> A pangolin’s tongue can be longer than its body. Its root is not in the mouth but deep inside the chest.'],
    stone: ['<b>磨得好！</b>穿山甲沒有牙齒，會吞下小石子和沙，胃裡還有硬硬的角質刺，一起把螞蟻磨碎。', '<b>Well ground!</b> Pangolins have no teeth. They swallow small stones and sand, and hard keratin spines in the stomach help grind the ants up.'],
    soldier: ['<b>兵蟻咬不到你！</b>穿山甲吃螞蟻時，能用肌肉把鼻孔和耳朵關起來，厚厚的眼皮也能保護眼睛。', '<b>The soldiers could not get you!</b> While eating, a pangolin can close its nostrils and ears with muscles, and thick eyelids protect its eyes.'],
    dog: ['<b>鱗片擋住了！</b>重疊的鱗片像一層層屋瓦，捲成球就把軟軟的肚子包在裡面。可是狗狗一直咬，尾巴還是會受傷。', '<b>Your scales held!</b> Overlapping scales work like roof tiles, and rolling up hides the soft belly inside. But a dog that keeps biting can still hurt the tail.'],
    night: ['<b>你平安度過一夜！</b>在台灣，被救回來的受傷穿山甲，超過一半是被狗咬的，很多斷了尾巴。養狗不放養、出門繫牽繩，就是在保護穿山甲。', '<b>You made it through the night!</b> In Taiwan, more than half of the injured pangolins that get rescued were bitten by dogs, and many lost their tails. Keeping dogs at home and on a lead protects pangolins.'],
  };
  const REC = {
    tongue: { ico: '👅', name: ['舌頭比身體長', 'A tongue longer than its body'], text: ['穿山甲的舌頭可以伸得比頭和身體加起來還長。舌根不在嘴裡，而是連在胸骨很深的地方，有些種類一直延伸到靠近骨盆。舌頭上有黏黏的口水，一舔就黏起一堆螞蟻。', 'A pangolin’s tongue can stretch further than its head and body put together. Its root is not in the mouth but attached deep down at the breastbone, and in some species it reaches back near the hips. Sticky saliva picks up lots of ants in one lick.'], how: ['過第 1 關', 'Clear level 1'], date: ['舌頭', 'Tongue'] },
    stone: { ico: '🪨', name: ['胃裡的牙齒', 'Teeth in the tummy'], text: ['穿山甲沒有牙齒，螞蟻整隻吞下去。牠會吞下小石子和沙子，胃裡也有角質的小刺，胃一收縮就把螞蟻磨碎，有點像雞的砂囊。', 'Pangolins have no teeth and swallow ants whole. They also swallow small stones and sand, and the stomach has little keratin spines. When the stomach squeezes, the ants get ground up, a bit like a chicken’s gizzard.'], how: ['過第 2 關', 'Clear level 2'], date: ['胃', 'Stomach'] },
    shut: { ico: '😑', name: ['關得起來的臉', 'A face that closes'], text: ['螞蟻和白蟻會咬。穿山甲吃東西時，可以用肌肉把鼻孔和耳朵關起來，眼睛小小的、眼皮厚厚的，可以擋住叮咬。', 'Ants and termites bite. While eating, a pangolin can close its nostrils and ears with muscles, and its small eyes have thick eyelids that keep the bites out.'], how: ['過第 3 關', 'Clear level 3'], date: ['臉', 'Face'] },
    dog: { ico: '🐕', name: ['最大的威脅是狗', 'The biggest threat: dogs'], text: ['台灣的研究人員說，2018 年以後救回來的受傷穿山甲，超過一半是被狗咬的。穿山甲遇到危險會捲成球，尾巴在最外面，常常被咬斷。', 'Researchers in Taiwan say that since 2018 more than half of the injured pangolins rescued were bitten by dogs. A frightened pangolin rolls into a ball with its tail on the outside, and the tail is often bitten off.'], how: ['被狗狗咬到一次，或過第 4 關', 'Get bitten by a dog once, or clear level 4'], date: ['2018–2022', '2018–2022'] },
    zoo: { ico: '🍼', name: ['芎梧的故事', 'The story of Chiung-wu'], text: ['2014 年 9 月，臺北市立動物園一隻穿山甲寶寶吸不到媽媽的奶，保育員用奶瓶當代理媽媽，把牠養大，取名「芎梧」。2017 年，芎梧自己生了寶寶「梧空」。報導說，牠是第一隻人工哺育長大、又自己生寶寶的穿山甲。', 'In September 2014 a baby pangolin at Taipei Zoo could not drink its mother’s milk, so a keeper became its stand-in mum and raised it with a bottle. It was named Chiung-wu. In 2017 Chiung-wu had a baby of her own, Wu-kong. Reports say she was the first hand-reared pangolin to go on to have a baby.'], how: ['過第 5 關', 'Clear level 5'], date: ['2014/9', '2014/9'] },
    keratin: { ico: '💅', name: ['鱗片＝角蛋白', 'Scales = keratin'], text: ['穿山甲的鱗片是角蛋白做的，跟你的指甲、頭髮一樣。所以吃鱗片就像咬指甲，研究找不到它有藥效。穿山甲是全世界被走私最多的哺乳動物之一，不買、不吃就是保護牠們。', 'Pangolin scales are made of keratin, just like your fingernails and hair. Eating them is like chewing your nails, and studies find no medical effect. Pangolins are among the most trafficked mammals in the world, so not buying or eating them protects them.'], how: ['在研究室答對「鱗片是什麼做的」', 'Answer “what are scales made of” in the lab'], date: ['角蛋白', 'Keratin'] },
    family: { ico: '🧬', name: ['家族譜改寫中', 'A family tree being rewritten'], text: ['穿山甲家族一直說有 8 種（亞洲 4 種、非洲 4 種）。2023 年，科學家從走私鱗片的 DNA 找到一種神祕的新穿山甲；2025 年，印度科學家提出「印緬穿山甲」；2026 年的新研究說，牠其實就是快 190 年前就取過名字的「喜馬拉雅穿山甲」。科學會一直改寫！', 'Pangolins were said to have 8 species (4 in Asia, 4 in Africa). In 2023 scientists found DNA from a mysterious new pangolin in smuggled scales. In 2025 Indian scientists proposed the “Indo-Burmese pangolin”, and a 2026 study says it is really the “Himalayan pangolin”, named almost 190 years ago. Science keeps rewriting the story!'], how: ['答完四張研究卡', 'Finish all four research cards'], date: ['2023–2026', '2023–2026'] },
  };
  const QUIZ_TEXT = {
    keratin: { ico: '💅', q: ['穿山甲的鱗片是什麼做的？', 'What are pangolin scales made of?'],
      a: [['🦴 骨頭', '🦴 Bone'], ['💅 角蛋白（跟指甲一樣）', '💅 Keratin, like your nails'], ['🪨 石頭', '🪨 Stone']],
      why: ['對！鱗片是<b>角蛋白</b>，跟你的指甲一樣，會一直長，磨掉了再長。吃鱗片就像咬指甲，沒有藥效。', 'Yes! Scales are <b>keratin</b>, like your fingernails: they keep growing as they wear down. Eating them is like chewing your nails and has no medical effect.'] },
    teeth: { ico: '🦷', q: ['穿山甲沒有牙齒，螞蟻要怎麼磨碎？', 'Pangolins have no teeth. How do they grind up ants?'],
      a: [['🪨 吞小石子，在胃裡磨', '🪨 Swallow pebbles and grind them in the stomach'], ['👅 用舌頭咬碎', '👅 Chew them with the tongue'], ['🔥 不用磨，直接融化', '🔥 No grinding, they just melt']],
      why: ['對！牠會吞下<b>小石子和沙子</b>，胃裡還有<b>角質的小刺</b>，胃一收縮就把螞蟻磨碎。', 'Yes! They swallow <b>small stones and sand</b>, and the stomach has <b>keratin spines</b>. When it squeezes, the ants get ground up.'] },
    dna: { ico: '🧬', q: ['科學家怎麼發現「新的穿山甲」？', 'How do scientists discover a “new” pangolin?'],
      a: [['🎨 數鱗片的顏色', '🎨 Count the colours of the scales'], ['🔊 聽牠們的叫聲', '🔊 Listen to their calls'], ['🧬 比對 DNA', '🧬 Compare their DNA']],
      why: ['對！很多穿山甲長得很像，要比對<b>DNA</b>才分得出來。2023 年有一種新穿山甲，是從走私鱗片的 DNA 找到的，還沒有人看過活的牠。', 'Yes! Many pangolins look alike, so scientists compare <b>DNA</b>. One new pangolin found in 2023 is known only from the DNA of smuggled scales; nobody has seen one alive.'] },
    germ: { ico: '🦠', q: ['2024 年，科學家在鱗片裡發現了什麼？', 'What did scientists find inside pangolin scales in 2024?'],
      a: [['🦠 能對付細菌的蛋白質', '🦠 Proteins that fight bacteria'], ['🪙 金子', '🪙 Gold'], ['🔋 會發電的東西', '🔋 Something that makes electricity']],
      why: ['對！研究馬來穿山甲的鱗片，找到好多在實驗室裡能對付細菌的蛋白質，鱗片可能也是擋細菌的第一道防線。這是新研究，還要更多研究才確定。', 'Yes! A study of Sunda pangolin scales found many proteins that fight bacteria in the lab, so scales might also be a first line of defence against germs. It is a new study and needs more research.'] },
  };
  const ARMOR_TALK = {
    intro: ['這是<b>鱗片盔甲研究室</b>！先選一種<b>重疊</b>，再按住<b>⤵ 捲成球</b>，看看鱗片會不會露出縫；再按住<b>⤴ 站起來</b>，像非洲的地穿山甲一樣用後腳站。找到兩個都過關的重疊！', 'Welcome to the <b>scale armour lab</b>! Pick an <b>overlap</b>, then hold <b>⤵ Roll up</b> to see whether gaps open between the scales. Then hold <b>⤴ Stand up</b> to rise on your back legs like an African ground pangolin. Find the overlap that passes both!'],
    curlOk: ['<b>鏗！咬不進去！</b>捲起來的時候背被撐開，鱗片重疊得夠多，就不會露出皮膚。', '<b>Clang! No way in!</b> Rolling up stretches the back, and with enough overlap the scales still hide the skin.'],
    curlBad: ['<b>有縫！</b>捲起來的時候背被撐開，重疊太少，鱗片之間露出軟軟的皮膚。', '<b>Gaps!</b> Rolling up stretches the back, and with too little overlap soft skin shows between the scales.'],
    standOk: ['<b>站起來了！</b>非洲的地穿山甲常用兩隻後腳走路，前腳的大爪子收在胸前，尾巴往後當平衡。', '<b>You stood up!</b> African ground pangolins often walk on their back legs with their big front claws tucked in and the tail held out behind for balance.'],
    standBad: ['<b>卡住了！</b>往上抬的時候背被擠在一起，重疊太多，鱗片互相頂住，抬不起來。', '<b>Stuck!</b> Lifting up squeezes the back together. With too much overlap the scales jam against each other and you cannot rise.'],
    sweet: ['<b>剛剛好！</b>重疊太少會露縫，太多會卡住。真的穿山甲鱗片一片蓋一片，又能保護、又能彎。下面還有四張研究卡！', '<b>Just right!</b> Too little overlap leaves gaps, too much makes the scales jam. Real pangolin scales overlap so they protect and still bend. Four research cards are waiting below!'],
  };
  const OV_NAME = [['很疏', 'Sparse'], ['有點疏', 'Loose'], ['中等', 'Medium'], ['有點密', 'Tight'], ['很密', 'Very tight']];

  // ---------- 狀態 ----------
  let records = load('kidsci-scales-records', []).filter((k) => REC[k]);
  let best = load('kidsci-scales-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labSave = load('kidsci-scales-lab', {}); if (typeof labSave !== 'object' || !labSave || Array.isArray(labSave)) labSave = {};
  labSave.curl = labSave.curl || {}; labSave.stand = labSave.stand || {}; labSave.quiz = Array.isArray(labSave.quiz) ? labSave.quiz : [];
  let autoTop = -1;   // 自動過關（測試用）解鎖到哪一關，不存起來
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, Math.max(c.length ? Math.max(...c) + 1 : 0, autoTop + 1)); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', held: { lickBtn: false, lickCv: false, curlBtn: false }, keys: { lick: false, curl: false }, tapReq: false, faceReq: false, demo: false, auto: false, endT: 0, acc: 0, stars: 0, newBest: false, showRec: null, fresh: null, tries: 1, slow: 1, flash: 0, flashCol: '#fff', walkX: 0, lickSnd: 0, seenTip: {} };
  const lab = { o: 2, bend: 0, hold: 0, drag: null, jam: 0, test: null, testT: 0, q: Math.min(labSave.quiz.length, M.QUIZ.length - 1), picked: null, wrong: null, quizStep: 0 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-scales-records', records);
    setTimeout(() => floatText(`${REC[id].ico} ${T('拿到新卡片！', 'New card!')}`, cw / 2, ch * 0.32, true), 250);
    return true;
  }

  // ---------- 聲音 ----------
  const audio = { on: true, ctx: null, out: null, noise: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
        audio.out = a.createGain(); audio.out.gain.value = 0.6; audio.out.connect(comp).connect(a.destination);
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
  function burst(type, f0, f1, dur, gain, delay = 0, q = 0.8) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  const pop = (f = 520, g = 0.14) => tone('sine', f, f * 0.4, 0.18, g);
  const SND = {
    dig: () => { burst('lowpass', 900, 200, 0.16, 0.35); tone('sine', 140, 60, 0.12, 0.2); },
    open: () => { burst('bandpass', 1400, 300, 0.35, 0.3); tone('triangle', 330, 660, 0.2, 0.1, 0.1); },
    slurp: () => burst('bandpass', 700, 2200, 0.22, 0.12, 0, 3),
    stick: () => tone('sine', rnd(1400, 2000), 900, 0.05, 0.035),
    pebble: () => { tone('square', 1900, 1700, 0.04, 0.05); tone('square', 2400, 2200, 0.04, 0.04, 0.05); },
    gulp: () => { tone('sine', 300, 90, 0.22, 0.25); tone('sine', 200, 70, 0.18, 0.15, 0.12); },
    face: () => { tone('triangle', 500, 250, 0.12, 0.1); },
    wave: () => { for (let i = 0; i < 5; i++) tone('sawtooth', 900 + i * 90, 700, 0.05, 0.04, i * 0.06); },
    block: () => { burst('highpass', 3000, 1500, 0.2, 0.12); tone('triangle', 880, 1320, 0.12, 0.08); },
    ouch: () => { tone('sawtooth', 700, 220, 0.3, 0.14); },
    bark: () => { [0, 0.22].forEach((d) => { burst('bandpass', 600, 300, 0.14, 0.5, d, 2); tone('sawtooth', 320, 180, 0.13, 0.12, d); }); },
    clank: () => { tone('square', 2100, 1900, 0.08, 0.07); tone('triangle', 3200, 2800, 0.14, 0.06); burst('highpass', 4000, 2500, 0.08, 0.12); },
    bored: () => { tone('sine', 500, 300, 0.35, 0.1); burst('lowpass', 800, 200, 0.4, 0.12, 0.1); },
    bitten: () => { burst('lowpass', 1500, 120, 0.4, 0.6); tone('sawtooth', 600, 90, 0.6, 0.18); },
    walk: () => { for (let i = 0; i < 4; i++) tone('sine', 220, 160, 0.07, 0.06, i * 0.3); },
    win: () => { [523, 659, 784, 1046].forEach((f, i) => tone('triangle', f, f, 0.22, 0.12, i * 0.11)); burst('highpass', 5000, 3000, 0.6, 0.08, 0.4); },
    fail: () => { [392, 349, 311, 262].forEach((f, i) => tone('triangle', f, f * 0.97, 0.3, 0.1, i * 0.2)); },
    ding: () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); },
    jam: () => { tone('square', 140, 110, 0.18, 0.1); burst('lowpass', 600, 200, 0.15, 0.2); },
  };
  const buzz = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch { /* 沒關係 */ } };

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  const HUD_H = 84;
  let ballC = { x: 0, y: 0 }, U = 100, gy = 200, px = 120, entry = { x: 250, y: 200 }, pathPts = [], pathLen = [], pathTotal = 1;
  // 隧道的形狀（從洞口往下，單位是身體長）
  const TUNNEL = [[0, 0], [0.08, 0.28], [0.42, 0.4], [0.6, 0.7], [0.36, 0.95], [0.7, 1.12], [1.02, 1.02]];
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 420;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    layout();
  }
  function layout() {
    U = clamp(Math.min(cw / 3.55, (ch - HUD_H - 14) / 2.1), 40, 190);
    gy = HUD_H + 0.8 * U;
    const left = Math.max(10, (cw - 3.45 * U) / 2);
    px = left + 0.95 * U;
    const pose = bodyPose(0, 0, 0.55, U, px, gy);
    entry = { x: pose.snout.x + 0.02 * U, y: gy };
    const sxk = Math.min(1, (cw - entry.x - 12) / (1.26 * U));
    pathPts = TUNNEL.map(([x, y]) => ({ x: entry.x + x * U * sxk, y: gy + y * U }));
    pathLen = [0]; for (let i = 1; i < pathPts.length; i++) pathLen.push(pathLen[i - 1] + Math.hypot(pathPts[i].x - pathPts[i - 1].x, pathPts[i].y - pathPts[i - 1].y));
    pathTotal = pathLen[pathLen.length - 1];
    ballC = ballCenter(bodyPose(1, 0, 0.55, U, px, gy));
  }
  /** 隧道上的一點：f 是 0（洞口）到 1（最深的螞蟻窩）。 */
  function pathAt(f, dx = 0) {
    const d = clamp(f, 0, 1) * pathTotal;
    let i = 1; while (i < pathLen.length - 1 && pathLen[i] < d) i++;
    const a = pathPts[i - 1], b = pathPts[i], k = (d - pathLen[i - 1]) / Math.max(1e-6, pathLen[i] - pathLen[i - 1]);
    return { x: mix(a.x, b.x, k) + dx, y: mix(a.y, b.y, k), ang: Math.atan2(b.y - a.y, b.x - a.x) };
  }
  const fOf = (p) => (p / M.SMAX) * 0.93;   // 舌頭／螞蟻的深度 → 隧道上的位置

  function floatText(text, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === text);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span');
    el.dataset.t = text; el.textContent = text; if (big) el.className = 'big';
    el.style.left = `${clamp(x, 90, cw - 90)}px`; el.style.top = `${clamp(y, 70, ch - 60) + live.length * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  function text(t, x, y, { size = 14, color = '#fff', align = 'center', weight = 800, outline = 'rgba(6,14,10,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(3, size / 4); ctx.strokeStyle = outline; ctx.strokeText(t, x, y);
    ctx.fillStyle = color; ctx.fillText(t, x, y);
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 400) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-8, 8) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'dirt' || p.kind === 'confetti') p.vy += (p.kind === 'dirt' ? 900 : 260) * dt;
      if (p.kind === 'confetti') p.vx *= 1 - dt * 1.2;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = clamp(p.life / p.max * 2, 0, 1);
      ctx.globalAlpha = a;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'dirt') { ctx.fillStyle = p.col || '#7a5532'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col || '#ffe58a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * a, 0, 7); ctx.fill(); }
      else if (p.kind === 'text') { text(p.col, p.x, p.y, { size: p.r, color: '#fff3c4' }); }
      ctx.globalAlpha = 1;
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(120, 420); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.4, 2.6), cols[i % cols.length]); }
  }
  function sparks(x, y, n = 10, col) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(60, 240); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.25, 0.6), col); } }

  // ---------- 穿山甲 ----------
  const LS = 1.75;   // 從尾巴尖到脖子的長度（身體長）
  function thick(u) { return u < 0.42 ? mix(0.05, 0.22, u / 0.42) : u < 0.75 ? mix(0.22, 0.36, (u - 0.42) / 0.33) : mix(0.36, 0.2, (u - 0.75) / 0.25); }
  /** 算出穿山甲的骨架：curl 0（站著）到 1（捲成球）；arch 抬起前半身（弧度）；dip 低頭（弧度）。 */
  function bodyPose(curl, arch, dip, u0, x0, y0, legK = 1) {
    const N = 30, th = mix(0.9, 5.45, ease(curl)), ds = LS * u0 / N, pts = [];
    let x = 0, y = 0;
    for (let i = 0; i <= N; i++) {
      const u = i / N, al = -th / 2 + th * u - arch * smooth(0.36, 0.6, u);
      const w = thick(u) * u0 * mix(1, 0.92, curl);
      pts.push({ x, y, u, al, nx: Math.sin(al), ny: -Math.cos(al), w });
      x += Math.cos(al) * ds; y += Math.sin(al) * ds;
    }
    // 放好位置：站著時，後腳上方的肚子離地一個腳長；捲起來時，球的最低點貼地
    const legH = 0.22 * u0 * (1 - ease(curl)) * legK;
    const hip = pts[16], bellyY = hip.y - hip.ny * hip.w / 2;
    let low = -1e9; for (const p of pts) low = Math.max(low, p.y + Math.abs(p.ny) * p.w / 2 + Math.max(0, p.ny) * 0);
    let cx = 0; for (const p of pts) cx += p.x; cx /= pts.length;
    const k = ease(curl);
    const dx = mix(x0 - hip.x, x0 - cx, k), dy = mix(y0 - legH - bellyY, y0 - low, k);
    for (const p of pts) { p.x += dx; p.y += dy; }
    const neck = pts[N], ha = neck.al + dip * (1 - curl), hl = 0.42 * u0 * (1 - 0.6 * curl);
    const snout = { x: neck.x + Math.cos(ha) * hl, y: neck.y + Math.sin(ha) * hl };
    return { pts, neck, ha, hl, snout, curl, legH, ground: y0, u0 };
  }
  function ptAt(pose, u, off = 0) {
    const f = clamp(u, 0, 1) * (pose.pts.length - 1), i = Math.min(pose.pts.length - 2, Math.floor(f)), k = f - i, a = pose.pts[i], b = pose.pts[i + 1];
    const nx = mix(a.nx, b.nx, k), ny = mix(a.ny, b.ny, k), w = mix(a.w, b.w, k);
    return { x: mix(a.x, b.x, k) + nx * off * w, y: mix(a.y, b.y, k) + ny * off * w, nx, ny, w, al: mix(a.al, b.al, k) };
  }
  const SKIN = '#c99a86', SKIN_D = '#8e6556';
  function leg(pose, u, front, phase, far) {
    if (pose.curl > 0.55) return;
    const p = ptAt(pose, u, -0.35), g = pose.ground, a = 1 - pose.curl / 0.55;
    const swing = Math.sin(phase) * 0.12 * pose.u0, lift = Math.max(0, Math.cos(phase)) * 0.05 * pose.u0;
    const fx = p.x + swing, fy = Math.min(g - lift, p.y + pose.u0 * 0.3);
    ctx.globalAlpha = a;
    ctx.strokeStyle = far ? '#6d4c3c' : SKIN_D; ctx.lineWidth = pose.u0 * (front ? 0.08 : 0.1); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(fx, fy); ctx.stroke();
    // 爪子：前腳又長又彎
    ctx.strokeStyle = far ? '#a89a86' : '#efe4cc'; ctx.lineWidth = Math.max(1.5, pose.u0 * 0.022);
    const cl = pose.u0 * (front ? 0.11 : 0.05);
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(fx + k * cl * 0.25, fy); ctx.quadraticCurveTo(fx + cl * 0.7 + k * cl * 0.25, fy - cl * 0.1, fx + cl + k * cl * 0.2, fy + cl * 0.15); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  /** 一片鱗片：前緣在 u，尖端朝尾巴。 */
  function scale(pose, u, len, off, hw, fill, edge) {
    const a = ptAt(pose, u, off), b = ptAt(pose, u - len, off), m = ptAt(pose, u - len * 0.5, off);
    const h = hw * m.w;
    ctx.beginPath();
    ctx.moveTo(a.x + a.nx * h, a.y + a.ny * h);
    ctx.quadraticCurveTo(m.x + m.nx * h * 1.25, m.y + m.ny * h * 1.25, b.x, b.y);
    ctx.quadraticCurveTo(m.x - m.nx * h * 1.25, m.y - m.ny * h * 1.25, a.x - a.nx * h, a.y - a.ny * h);
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = Math.max(1, pose.u0 * 0.012); ctx.stroke();
    // 一條亮亮的中線
    ctx.strokeStyle = 'rgba(255,230,190,.28)'; ctx.lineWidth = Math.max(1, pose.u0 * 0.008);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(m.x, m.y); ctx.stroke();
  }
  /**
   * 畫穿山甲。opt：overlap 鱗片重疊（0–1）、face 閉眼、tongueRoot 顯示舌根、stomach 胃裡的石子和螞蟻、walk 走路相位、hurt 受傷、gaps 露縫、jam 卡住
   */
  function drawPangolin(pose, opt = {}) {
    const pts = pose.pts, o = opt.overlap ?? 0.5, phase = opt.walk || 0;
    // 遠的那邊的腳
    leg(pose, 0.86, true, phase + Math.PI, true); leg(pose, 0.52, false, phase, true);
    // 皮膚（肚子）
    ctx.beginPath();
    pts.forEach((p, i) => { const x = p.x + p.nx * p.w / 2, y = p.y + p.ny * p.w / 2; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; ctx.lineTo(p.x - p.nx * p.w / 2, p.y - p.ny * p.w / 2); }
    ctx.closePath(); ctx.fillStyle = opt.gaps ? '#e98f86' : SKIN; ctx.fill();
    if (pose.curl > 0.8) { // 球的中間：肚子藏在裡面
      let cx = 0, cy = 0; for (const p of pts) { cx += p.x; cy += p.y; } cx /= pts.length; cy /= pts.length;
      ctx.fillStyle = '#5b3d31'; ctx.beginPath(); ctx.arc(cx, cy, pose.u0 * 0.12 * (pose.curl - 0.8) * 5, 0, 7); ctx.fill();
    }
    // 頭（捲起來時藏進去）
    if (pose.curl < 0.75) {
      const n = pose.neck, ha = pose.ha, hl = pose.hl, bw = n.w * 0.55, A = 1 - pose.curl / 0.75;
      const cxh = Math.cos(ha), syh = Math.sin(ha), nxh = Math.sin(ha), nyh = -Math.cos(ha);
      ctx.globalAlpha = A;
      ctx.fillStyle = SKIN; ctx.beginPath();
      ctx.moveTo(n.x + nxh * bw, n.y + nyh * bw);
      ctx.quadraticCurveTo(n.x + cxh * hl * 0.6 + nxh * bw * 0.6, n.y + syh * hl * 0.6 + nyh * bw * 0.6, pose.snout.x + nxh * bw * 0.12, pose.snout.y + nyh * bw * 0.12);
      ctx.lineTo(pose.snout.x - nxh * bw * 0.12, pose.snout.y - nyh * bw * 0.12);
      ctx.quadraticCurveTo(n.x + cxh * hl * 0.5 - nxh * bw * 0.7, n.y + syh * hl * 0.5 - nyh * bw * 0.7, n.x - nxh * bw, n.y - nyh * bw);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6e4a39'; ctx.beginPath(); ctx.arc(pose.snout.x, pose.snout.y, Math.max(1.5, bw * 0.13), 0, 7); ctx.fill();
      // 頭頂的小鱗片
      for (let k = 0; k < 3; k++) {
        const t = 0.12 + k * 0.17, x = n.x + cxh * hl * t + nxh * bw * (0.7 - t * 0.6), y = n.y + syh * hl * t + nyh * bw * (0.7 - t * 0.6);
        ctx.fillStyle = '#7d5a37'; ctx.beginPath(); ctx.ellipse(x, y, bw * 0.32, bw * 0.2, ha, 0, 7); ctx.fill(); ctx.strokeStyle = '#3e2a17'; ctx.lineWidth = 1; ctx.stroke();
      }
      // 眼睛、耳朵
      const ex = n.x + cxh * hl * 0.3 + nxh * bw * 0.25, ey = n.y + syh * hl * 0.3 + nyh * bw * 0.25, er = Math.max(1.8, bw * 0.13);
      if (opt.face) { ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = Math.max(1.6, er * 0.6); ctx.beginPath(); ctx.arc(ex, ey - er * 0.3, er, 0.2, Math.PI - 0.2); ctx.stroke(); }
      else { ctx.fillStyle = '#140c08'; ctx.beginPath(); ctx.arc(ex, ey, er, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + er * 0.35, ey - er * 0.35, er * 0.35, 0, 7); ctx.fill(); }
      ctx.fillStyle = SKIN_D; ctx.beginPath(); ctx.arc(n.x + nxh * bw * 0.55 - cxh * bw * 0.1, n.y + nyh * bw * 0.55 - syh * bw * 0.1, er * 1.1, 0, 7); ctx.fill();
      if (opt.face) { ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(pose.snout.x - cxh * bw * 0.3, pose.snout.y - syh * bw * 0.3 + 2); ctx.lineTo(pose.snout.x - cxh * bw * 0.15, pose.snout.y - syh * bw * 0.15 + 2); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    // 胃（X 光）：石子和還沒磨碎的螞蟻
    if (opt.stomach && pose.curl < 0.4) {
      const s = ptAt(pose, 0.72, -0.05), r = pose.u0 * 0.085;
      ctx.save(); ctx.globalAlpha = 0.85 * (1 - pose.curl / 0.4);
      ctx.fillStyle = 'rgba(255,240,220,.22)'; ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(s.x, s.y, r * 1.3, r, s.al, 0, 7); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
      const st = Math.min(5, opt.stomach.stones), wob = Math.sin(time * 9) * r * 0.08;
      for (let k = 0; k < st; k++) { const a = k * 2.3 + time * (opt.stomach.grind ? 3 : 0); ctx.fillStyle = '#c8ccd2'; ctx.beginPath(); ctx.arc(s.x + Math.cos(a) * r * 0.55 + wob, s.y + Math.sin(a) * r * 0.45, r * 0.22, 0, 7); ctx.fill(); }
      const an = Math.min(10, Math.ceil(opt.stomach.belly / 2.4));
      for (let k = 0; k < an; k++) { const a = k * 1.7 + 0.5; ctx.fillStyle = '#1a1008'; ctx.beginPath(); ctx.arc(s.x + Math.cos(a) * r * 0.75, s.y + Math.sin(a) * r * 0.6, r * 0.1, 0, 7); ctx.fill(); }
      if (opt.stomach.jam) { ctx.strokeStyle = '#ff5a4a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(s.x, s.y, r * 1.45, r * 1.12, s.al, 0, 7); ctx.stroke(); }
      ctx.restore();
    }
    // 鱗片：由尾巴往頭畫，前面的鱗片蓋住後面鱗片的根部，像屋瓦
    const pitch = 0.062, len = pitch / Math.max(0.05, 1 - o) * 0.9;
    const rows = [[0.3, 0.34, '#8a6440', 0], [0.02, 0.3, '#7a5534', 0.5], [-0.26, 0.24, '#6c4a2c', 0.25]];
    const jam = opt.jam || 0;
    for (const [off, hw, col, stagger] of rows) {
      for (let u = 0.04 + stagger * pitch; u <= 0.99; u += pitch) {
        if (off < -0.1 && (u < 0.45 || u > 0.93)) continue;
        const jx = jam && u > 0.35 && u < 0.62 ? Math.sin(time * 60 + u * 40) * jam * 0.012 : 0;
        scale(pose, u + jx, len, off, hw, jam && u > 0.38 && u < 0.6 ? '#b0553a' : col, '#33210f');
      }
    }
    if (opt.gaps && pose.curl > 0.6) { // 撐開的縫，露出皮膚
      for (let u = 0.1; u < 0.98; u += pitch * 1.4) { const p = ptAt(pose, u, 0.52); ctx.fillStyle = `rgba(255,110,100,${0.8 * (pose.curl - 0.6) / 0.4})`; ctx.beginPath(); ctx.ellipse(p.x, p.y, pose.u0 * opt.gaps * 0.12, pose.u0 * 0.022, p.al, 0, 7); ctx.fill(); }
    }
    // 舌根（X 光）：從脖子一路到靠近骨盆
    if (opt.tongueRoot) {
      ctx.save(); ctx.strokeStyle = 'rgba(255,150,190,.75)'; ctx.setLineDash([5, 4]); ctx.lineWidth = Math.max(2, pose.u0 * 0.025);
      ctx.beginPath(); for (let u = 1; u >= 0.5; u -= 0.05) { const p = ptAt(pose, u, -0.2); if (u === 1) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); } ctx.stroke(); ctx.setLineDash([]);
      const p = ptAt(pose, 0.5, -0.2); ctx.fillStyle = '#ff8fb8'; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(3, pose.u0 * 0.03), 0, 7); ctx.fill();
      ctx.restore();
    }
    // 近的那邊的腳
    leg(pose, 0.86, true, phase, false); leg(pose, 0.52, false, phase + Math.PI, false);
    if (opt.hurt) { const p = ptAt(pose, 0.96, -0.2); ctx.fillStyle = 'rgba(255,60,50,.85)'; ctx.beginPath(); ctx.arc(p.x, p.y, pose.u0 * 0.07, 0, 7); ctx.fill(); }
  }

  // ---------- 狗狗 ----------
  function drawDog(x, y, s, run, bite, flip = false) {
    ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    const k = s, legA = Math.sin(run * 14) * 0.5;
    ctx.strokeStyle = '#7b5530'; ctx.lineWidth = k * 0.09; ctx.lineCap = 'round';
    for (const [lx, ph] of [[0.15, 0], [0.55, Math.PI]]) { ctx.beginPath(); ctx.moveTo(lx * k, -0.28 * k); ctx.lineTo(lx * k + Math.sin(legA + ph) * 0.12 * k, 0); ctx.stroke(); }
    ctx.fillStyle = '#c98f52'; ctx.beginPath(); ctx.ellipse(0.35 * k, -0.38 * k, 0.36 * k, 0.17 * k, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c98f52'; ctx.lineWidth = k * 0.07; ctx.beginPath(); ctx.moveTo(0.68 * k, -0.45 * k); ctx.quadraticCurveTo(0.85 * k, -0.6 * k + Math.sin(run * 20) * 0.08 * k, 0.9 * k, -0.72 * k); ctx.stroke();
    ctx.strokeStyle = '#a8743f'; ctx.lineWidth = k * 0.09;
    for (const [lx, ph] of [[0.1, Math.PI], [0.5, 0]]) { ctx.beginPath(); ctx.moveTo(lx * k, -0.28 * k); ctx.lineTo(lx * k + Math.sin(legA + ph) * 0.14 * k, 0); ctx.stroke(); }
    // 頭
    const hx = -0.05 * k, hy = -0.55 * k + (bite ? Math.sin(bite) * 0.05 * k : 0);
    ctx.fillStyle = '#d49a5c'; ctx.beginPath(); ctx.ellipse(hx, hy, 0.17 * k, 0.15 * k, 0, 0, 7); ctx.fill();
    const open = bite ? 0.35 + 0.35 * Math.abs(Math.sin(bite)) : 0.12;
    ctx.fillStyle = '#d49a5c'; ctx.beginPath(); ctx.moveTo(hx - 0.05 * k, hy - 0.04 * k); ctx.lineTo(hx - 0.32 * k, hy + 0.0 * k); ctx.lineTo(hx - 0.3 * k, hy + 0.05 * k); ctx.lineTo(hx - 0.05 * k, hy + 0.06 * k); ctx.fill();
    ctx.fillStyle = '#5a2a22'; ctx.beginPath(); ctx.moveTo(hx - 0.08 * k, hy + 0.06 * k); ctx.lineTo(hx - 0.3 * k, hy + 0.05 * k); ctx.lineTo(hx - 0.26 * k, hy + (0.06 + open * 0.25) * k); ctx.lineTo(hx - 0.06 * k, hy + 0.1 * k); ctx.fill();
    ctx.fillStyle = '#fff'; for (let t = 0; t < 3; t++) { ctx.beginPath(); ctx.moveTo(hx - (0.12 + t * 0.06) * k, hy + 0.05 * k); ctx.lineTo(hx - (0.14 + t * 0.06) * k, hy + 0.09 * k); ctx.lineTo(hx - (0.1 + t * 0.06) * k, hy + 0.05 * k); ctx.fill(); }
    ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(hx - 0.32 * k, hy + 0.0 * k, 0.03 * k, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(hx - 0.06 * k, hy - 0.05 * k, 0.025 * k, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a5a30'; ctx.beginPath(); ctx.ellipse(hx + 0.08 * k, hy - 0.12 * k, 0.05 * k, 0.11 * k, 0.5, 0, 7); ctx.fill();
    ctx.restore();
  }

  // ---------- 玩法一：穿山甲覓食夜 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv, 7 + cg.tries), stage: 'ready', endT: 0, demo: false, auto: false, acc: 0, stars: 0, newBest: false, tapReq: false, faceReq: false, slow: 1, flash: 0, walkX: 0 });
    cg.held = { lickBtn: false, lickCv: false, curlBtn: false }; cg.keys = { lick: false, curl: false };
    parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetGame(); pop(560, 0.1); renderPanel();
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
  function finish() {
    const s = cg.s; cg.endT = 0; cg.slow = 1;
    cg.held = { lickBtn: false, lickCv: false, curlBtn: false }; cg.keys = { lick: false, curl: false };
    if (s.res === 'full') {
      cg.stage = 'win'; cg.stars = M.stars(s);
      if (!cg.demo && !cg.auto) {
        if (cg.stars > (best[cg.lv] || 0)) { cg.newBest = !!best[cg.lv]; best[cg.lv] = cg.stars; save('kidsci-scales-stars', best); }
        unlock(['tongue', 'stone', 'shut', 'dog', 'zoo'][cg.lv]);
      }
      if (cg.auto) autoTop = Math.max(autoTop, cg.lv);
      SND.win(); buzz([30, 40, 60]); cg.flash = 0.5; cg.flashCol = '#fff6d8';
      const p = curPose(); confetti(p.pts[20].x, p.pts[20].y - U * 0.3);
      floatText(T('🐜 吃飽了！', '🐜 Full up!'), cw / 2, ch * 0.3, true);
    } else {
      cg.stage = 'fail';
      if (s.res === 'late' || s.res === 'peek') { if (!cg.demo) unlock('dog'); SND.bitten(); buzz([80, 40, 160]); shake = 0.5; cg.flash = 0.45; cg.flashCol = '#ff4a3a'; }
      else { SND.fail(); buzz(120); }
      if (s.res === 'dawn') floatText(T('☀️ 天亮了', '☀️ Sunrise'), cw / 2, ch * 0.3, true);
      if (s.res === 'ant') floatText(T('😵 好痛！', '😵 Ouch!'), cw / 2, ch * 0.3, true);
    }
    renderPanel();
  }
  function input() {
    if (cg.demo || cg.auto) return M.autopilot(cg.s);
    const inp = { lick: cg.held.lickBtn || cg.held.lickCv || cg.keys.lick, tap: cg.tapReq, face: cg.faceReq, curl: cg.held.curlBtn || cg.keys.curl };
    return inp;
  }
  function handleEvents(evs) {
    const s = cg.s, p = curPose();
    for (const e of evs) {
      if (e === 'dig') { SND.dig(); buzz(15); for (let i = 0; i < 10; i++) puff(entry.x + cg.walkX + rnd(-10, 10), gy - 4, rnd(-160, 160), rnd(-320, -120), 'dirt', rnd(2, 4.5), rnd(0.5, 0.9)); shake = Math.max(shake, 0.08); }
      else if (e === 'open') { SND.open(); floatText(T('挖開了！按住 👅', 'Open! Hold 👅'), entry.x, gy - U * 0.4); }
      else if (e === 'stick') { if (Math.random() < 0.6) SND.stick(); }
      else if (e === 'pebble') { SND.pebble(); floatText(T('🪨 黏到小石子', '🪨 Got a pebble'), entry.x + U * 0.4, gy + U * 0.5); }
      else if (e === 'gulp') { SND.gulp(); buzz(20); }
      else if (e === 'jam') { SND.jam(); floatText(T('胃塞住了！要石子', 'Stomach jammed! Need pebbles'), p.snout.x, gy - U * 0.5); }
      else if (e === 'face') SND.face();
      else if (e === 'wave') { SND.wave(); floatText(T('⚠️ 兵蟻衝上來了！', '⚠️ Soldiers coming!'), entry.x + U * 0.5, gy + U * 0.6); }
      else if (e === 'block') { SND.block(); sparks(p.snout.x, p.snout.y, 12, '#ff7a62'); floatText(T('😑 擋住了！', '😑 Blocked!'), p.snout.x, p.snout.y - U * 0.4); }
      else if (e === 'ouch') { SND.ouch(); buzz([40, 30, 40]); shake = 0.25; cg.flash = 0.25; cg.flashCol = '#ff5a4a'; floatText(T('哎唷！被咬了', 'Ouch! Bitten'), p.snout.x, p.snout.y - U * 0.4); }
      else if (e === 'bark') { SND.bark(); buzz(30); floatText(T('🐕 汪！汪！', '🐕 Woof! Woof!'), cw - 80, gy - U * 0.6); }
      else if (e === 'clank') { SND.clank(); buzz(25); shake = Math.max(shake, 0.12); const c = ballCenter(p); sparks(c.x + U * 0.25, c.y - U * 0.1, 8); floatText(T('鏗！', 'Clang!'), c.x + U * 0.2, c.y - U * 0.5); }
      else if (e === 'bored') { SND.bored(); floatText(T('💨 咬不動，走掉了', '💨 Gave up and left'), cw - 110, gy - U * 0.5); }
      else if (e === 'walk') { SND.walk(); floatText(T('🐾 去下一個蟻窩', '🐾 Off to the next nest'), cw / 2, gy - U * 0.6); }
      else if (e === 'arrive') { floatText(T('新的蟻窩！再挖', 'A new nest! Dig again'), entry.x, gy - U * 0.5); }
    }
    evs.length = 0;
    void s;
  }
  function stepGame(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt);
    if (cg.stage === 'play') {
      const s = cg.s;
      // 慢動作：狗狗撲過來的最後一刻
      const lunge = M.dogLungeIn(s);
      cg.slow = s.dog.ph === 'come' && lunge < 0.3 && !reduce ? 0.4 : 1;
      cg.acc += dt * cg.slow;
      while (cg.acc >= DT && cg.stage === 'play') {
        cg.acc -= DT;
        const inp = input(); cg.tapReq = false; cg.faceReq = false;
        M.step(s, inp, DT);
        handleEvents(s.events);
        if (s.res) { finish(); break; }
      }
      if (s.L > 0 && s.out) { cg.lickSnd -= dt; if (cg.lickSnd <= 0) { SND.slurp(); cg.lickSnd = 0.45; } } else cg.lickSnd = 0;
      if (s.phase === 'walk') cg.walkX = -ease(s.walkT / M.WALK_T) * cw * 0.9; else cg.walkX = 0;
      updateGame();
    } else if (cg.stage === 'win' || cg.stage === 'fail') cg.endT += dt;
  }
  function curPose() {
    const s = cg.s, eat = (s.phase === 'eat' || s.phase === 'dig') && cg.stage !== 'ready';
    let dip = eat ? 0.55 : 0.2;
    if (s.phase === 'dig' && cg.stage === 'play') dip += Math.max(0, s.digCd / M.DIG_GAP) * 0.15;
    let curl = s.curl;
    if (cg.stage === 'fail' && (s.res === 'late' || s.res === 'peek')) curl = Math.max(0, curl - cg.endT * 2);
    return bodyPose(curl, 0, dip, U, px, gy);
  }
  function ballCenter(p) { let x = 0, y = 0; for (const q of p.pts) { x += q.x; y += q.y; } return { x: x / p.pts.length, y: y / p.pts.length }; }

  // ---------- 畫覓食夜 ----------
  const TREES = Array.from({ length: 9 }, (_, i) => ({ x: i / 8 + rnd(-0.04, 0.04), h: rnd(0.55, 1), w: rnd(0.07, 0.12), k: i % 3 }));
  const FLIES = Array.from({ length: 14 }, () => ({ x: Math.random(), y: Math.random(), w: rnd(6.28) }));
  function drawForest(prog) {
    const night = 1 - smooth(0.8, 1, prog);
    const g = ctx.createLinearGradient(0, 0, 0, gy);
    g.addColorStop(0, `rgb(${mix(18, 120, 1 - night)},${mix(26, 150, 1 - night)},${mix(52, 200, 1 - night)})`);
    g.addColorStop(1, `rgb(${mix(30, 245, 1 - night) | 0},${mix(48, 190, 1 - night) | 0},${mix(70, 150, 1 - night) | 0})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, gy + 2);
    // 月亮從左到右、天亮時太陽出來
    const mxp = mix(cw * 0.12, cw * 0.88, prog), my = HUD_H * 0.6 + Math.sin(prog * Math.PI) * -10 + 60;
    ctx.globalAlpha = night; ctx.fillStyle = '#fff6d6'; ctx.beginPath(); ctx.arc(mxp, my, 13, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,214,.15)'; ctx.beginPath(); ctx.arc(mxp, my, 26, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    for (const t of TREES) {
      const x = ((t.x * cw + cg.walkX * 0.35) % (cw + 80) + cw + 80) % (cw + 80) - 40, h = t.h * (gy - HUD_H + 40), w = t.w * cw + 30;
      ctx.fillStyle = ['#13261e', '#0f2019', '#183026'][t.k];
      ctx.fillRect(x - w * 0.06, gy - h * 0.5, w * 0.12, h * 0.5);
      ctx.beginPath(); ctx.ellipse(x, gy - h * 0.62, w * 0.5, h * 0.32, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x - w * 0.25, gy - h * 0.45, w * 0.35, h * 0.2, 0, 0, 7); ctx.fill();
    }
    for (const f of FLIES) { const a = 0.4 + 0.6 * Math.abs(Math.sin(time * 1.6 + f.w)); ctx.globalAlpha = a * night; ctx.fillStyle = '#e8ff8a'; ctx.beginPath(); ctx.arc(f.x * cw + Math.sin(time * 0.6 + f.w) * 14, HUD_H + f.y * (gy - HUD_H - 10) + Math.cos(time * 0.8 + f.w) * 8, 1.8, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    // 土
    const sg = ctx.createLinearGradient(0, gy, 0, ch);
    sg.addColorStop(0, '#4a3220'); sg.addColorStop(1, '#2a1c12');
    ctx.fillStyle = sg; ctx.fillRect(0, gy, cw, ch - gy);
    ctx.fillStyle = '#2f5a2c'; ctx.fillRect(0, gy - 3, cw, 6);
    ctx.strokeStyle = '#3f7a35'; ctx.lineWidth = 2;
    for (let x = ((cg.walkX * 0.9) % 14 + 14) % 14; x < cw; x += 14) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x - 3, gy - 7 - (x * 7 % 5)); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(120,80,50,.35)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) { const y = gy + 18 + i * 34; ctx.beginPath(); ctx.moveTo(0, y); for (let x = 0; x <= cw; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.05 + i) * 4); ctx.stroke(); }
    // 小石子（土裡的裝飾）
    ctx.fillStyle = 'rgba(160,140,120,.35)';
    for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.arc((i * 97 + cg.walkX * 0.9 % cw + cw * 3) % cw, gy + 20 + (i * 53) % Math.max(20, ch - gy - 30), 2.5, 0, 7); ctx.fill(); }
  }
  function drawNest(dx, s, live) {
    const lw = Math.max(6, U * 0.11);
    ctx.save(); ctx.translate(dx, 0);
    // 隧道
    ctx.strokeStyle = '#1a100a'; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); pathPts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
    const end = pathPts[pathPts.length - 1];
    ctx.fillStyle = '#1a100a'; ctx.beginPath(); ctx.ellipse(end.x, end.y, U * 0.24, U * 0.15, 0, 0, 7); ctx.fill();
    // 窩裡的白蟻卵、更多螞蟻（裝飾）
    for (let i = 0; i < 9; i++) { ctx.fillStyle = '#efe6c8'; ctx.beginPath(); ctx.ellipse(end.x - U * 0.12 + (i % 5) * U * 0.055, end.y + U * 0.04 + Math.floor(i / 5) * U * 0.04, U * 0.022, U * 0.014, 0, 0, 7); ctx.fill(); }
    // 蟻窩土丘：挖越多越小
    const dig = live ? (s.phase === 'dig' ? s.dig / M.DIG_TAPS : 1) : 0;
    if (dig < 1) {
      const cover = pathAt(0.2);
      ctx.strokeStyle = '#4a3220'; ctx.lineWidth = lw + 2; ctx.beginPath(); ctx.moveTo(entry.x, gy - 2);
      for (let f = 0.02; f <= 0.2 * (1 - dig) + 0.001; f += 0.02) { const q = pathAt(f); ctx.lineTo(q.x, q.y); } ctx.stroke(); void cover;
      ctx.fillStyle = '#6b4a2c'; const r = U * 0.34 * (1 - dig * 0.8);
      ctx.beginPath(); ctx.ellipse(entry.x + U * 0.06, gy, r * 1.25, r * 0.7, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#7d5a38'; ctx.beginPath(); ctx.ellipse(entry.x + U * 0.02, gy - r * 0.25, r * 0.7, r * 0.42, 0, Math.PI, 0); ctx.fill();
      for (let i = 0; i < 4; i++) { const a = time * 1.5 + i * 1.6; ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(entry.x + U * 0.06 + Math.cos(a) * r * 0.8, gy - r * 0.35 - Math.abs(Math.sin(a)) * r * 0.25, Math.max(1.5, U * 0.012), 0, 7); ctx.fill(); }
    } else { ctx.fillStyle = '#5a3d24'; ctx.beginPath(); ctx.ellipse(entry.x + U * 0.22, gy - 2, U * 0.16, U * 0.06, 0, Math.PI, 0); ctx.fill(); }
    ctx.restore();
  }
  function ant(x, y, ang, r, col, big) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, r * 0.3);
    const w = Math.sin(time * 18 + x) * r * 0.4;
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(k * r * 0.6, 0); ctx.lineTo(k * r * 0.6 + w * (k ? 1 : -1), r * 1.1); ctx.moveTo(k * r * 0.6, 0); ctx.lineTo(k * r * 0.6 - w * (k ? 1 : -1), -r * 1.1); ctx.stroke(); }
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(-r * 0.9, 0, r * 0.6, 0, 7); ctx.arc(0, 0, r * 0.45, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.9, 0, r * (big ? 0.7 : 0.5), 0, 7); ctx.fill();
    if (big) { ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.2, r * 0.3); ctx.beginPath(); ctx.moveTo(r * 1.4, -r * 0.3); ctx.lineTo(r * 1.9, -r * 0.05); ctx.moveTo(r * 1.4, r * 0.3); ctx.lineTo(r * 1.9, r * 0.05); ctx.stroke(); }
    ctx.restore();
  }
  function drawItems(s) {
    const r = Math.max(2, U * 0.022);
    for (const it of s.items) {
      if (it.back > 0) continue;
      const wob = Math.sin(time * 2 + it.w) * 0.015, q = pathAt(fOf(it.p) + wob), side = Math.sin(time * 3 + it.w * 3) * U * 0.02;
      const x = q.x - Math.sin(q.ang) * side, y = q.y + Math.cos(q.ang) * side;
      if (it.k === 'stone') { ctx.fillStyle = '#b9bec6'; ctx.strokeStyle = '#6d727a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x, y, r * 1.5, r * 1.15, it.w, 0, 7); ctx.fill(); ctx.stroke(); }
      else ant(x, y, q.ang + Math.PI + Math.sin(time * 2 + it.w) * 0.4, r, '#0d0905');
    }
  }
  function drawTongue(s, p) {
    if (s.L <= 0) return;
    const f = fOf(s.L), lw = Math.max(3, U * 0.035);
    ctx.strokeStyle = '#ff7aa8'; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(p.snout.x, p.snout.y); ctx.lineTo(entry.x, entry.y);
    for (let k = 0.02; k < f; k += 0.02) { const q = pathAt(k); ctx.lineTo(q.x, q.y); }
    const tip = pathAt(f); ctx.lineTo(tip.x, tip.y); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = lw * 0.3; ctx.stroke();
    // 黏在舌頭上的螞蟻和石子
    const r = Math.max(2, U * 0.02);
    for (let k = 0; k < s.stuck; k++) { const q = pathAt(Math.max(0, f - 0.015 - k * 0.022)); ant(q.x, q.y - lw * 0.4, q.ang, r * 0.9, '#0d0905'); }
    for (let k = 0; k < s.stuckStones; k++) { const q = pathAt(Math.max(0, f - 0.01 - k * 0.03)); ctx.fillStyle = '#b9bec6'; ctx.beginPath(); ctx.arc(q.x, q.y + lw * 0.3, r * 1.3, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ff9cc0'; ctx.beginPath(); ctx.arc(tip.x, tip.y, lw * 0.75, 0, 7); ctx.fill();
    if (s.L >= M.SMAX - 0.01) { ctx.strokeStyle = `rgba(255,220,120,${0.5 + 0.5 * Math.sin(time * 10)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(tip.x, tip.y, lw * 1.8, 0, 7); ctx.stroke(); }
  }
  function drawWave(s) {
    if (!s.wave) return;
    const r = Math.max(2.5, U * 0.028);
    for (let k = 0; k < 6; k++) { const q = pathAt(fOf(s.wave.pos + k * 0.06)); ant(q.x, q.y, q.ang + Math.PI, r, '#e0362a', true); }
  }
  function drawDogScene(s, p) {
    const d = s.dog; if (d.ph === 'none') return;
    const c = ballCenter(p), stopX = ballC.x + U * 0.62, startX = cw + U * 0.8, size = U * 0.95;
    let x = startX, bite = 0, run = time, flip = false;
    if (d.ph === 'come') x = mix(startX, stopX, ease(clamp(d.t / M.DOG_RUN, 0, 1)));
    else if (d.ph === 'bite') { x = stopX + Math.abs(Math.sin(d.t * 5)) * U * 0.08; bite = d.t * 10; run = 0; }
    else if (d.ph === 'leave') { x = mix(stopX, startX, ease(clamp(d.t / M.DOG_LEAVE, 0, 1))); flip = true; }
    if (cg.stage === 'fail' && (s.res === 'late' || s.res === 'peek')) { x = Math.max(stopX, p.snout.x + U * 0.28); bite = time * 10; run = 0; }
    drawDog(x + (flip ? size * 0.8 : 0), gy, size, run, bite, flip);
    if (d.ph === 'come' && cg.stage === 'play') { // 撲咬計時圈：縮到穿山甲身上就撲過來
      const left = M.DOG_RUN - d.t, k = clamp(left / M.DOG_RUN, 0, 1), now = left < M.CURL_IN + 0.4;
      const rr = mix(U * 0.42, U * 1.5, k);
      ctx.strokeStyle = now ? '#ffd34d' : '#ff4a3a'; ctx.lineWidth = now ? 5 : 3; ctx.setLineDash(now ? [] : [8, 6]);
      ctx.beginPath(); ctx.arc(c.x, c.y, rr, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(c.x, c.y, U * 0.42, 0, 7); ctx.stroke();
      if (now && s.curl < 1) text(T('捲！🛡️', 'Roll! 🛡️'), c.x, Math.max(HUD_H + 14, c.y - U * 0.62), { size: Math.max(18, U * 0.17), color: '#ffe27a' });
    }
    if (d.ph === 'bite' && cg.stage === 'play') { const k = clamp(1 - d.t / lvNow().bite, 0, 1); ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(c.x, c.y, U * 0.5, -Math.PI / 2, -Math.PI / 2 + k * 6.283); ctx.stroke(); text(T('按住別放！', 'Keep holding!'), c.x, Math.max(HUD_H + 14, c.y - U * 0.66), { size: Math.max(14, U * 0.12), color: '#cff6f7' }); }
    if (d.ph === 'leave' && cg.stage === 'play') text(T('💨 可以打開了', '💨 Safe to open'), c.x, Math.max(HUD_H + 14, c.y - U * 0.62), { size: Math.max(14, U * 0.12), color: '#bff3c6' });
  }
  function hud(s) {
    const lv = lvNow(), pad = 10, h = 30;
    // 吃飽了沒
    const gw = narrow ? 118 : 150;
    ctx.fillStyle = 'rgba(8,16,12,.78)'; rrect(pad, pad, gw, h + 6, 12); ctx.fill();
    text(`🐜 ${Math.floor(s.eaten)} / ${lv.goal}`, pad + 10, pad + 14, { size: narrow ? 15 : 17, align: 'left', outline: 'transparent' });
    ctx.fillStyle = '#26352c'; rrect(pad + 8, pad + h - 3, gw - 16, 5, 3); ctx.fill();
    ctx.fillStyle = '#9fe3b4'; rrect(pad + 8, pad + h - 3, (gw - 16) * clamp(s.eaten / lv.goal, 0, 1), 5, 3); ctx.fill();
    // 天亮倒數
    const bx = pad + gw + 10, bw = Math.max(60, cw - bx - 62), prog = clamp(s.t / lv.time, 0, 1);
    ctx.fillStyle = 'rgba(8,16,12,.78)'; rrect(bx, pad, bw, h + 6, 12); ctx.fill();
    const tx0 = bx + 26, tx1 = bx + bw - 26;
    ctx.fillStyle = '#26352c'; rrect(tx0, pad + 15, tx1 - tx0, 6, 3); ctx.fill();
    const grd = ctx.createLinearGradient(tx0, 0, tx1, 0); grd.addColorStop(0, '#4b6cb7'); grd.addColorStop(0.8, '#7f6fb0'); grd.addColorStop(1, '#ffb347');
    ctx.fillStyle = grd; rrect(tx0, pad + 15, (tx1 - tx0) * prog, 6, 3); ctx.fill();
    text('🌙', bx + 13, pad + 18, { size: 15, outline: 'transparent' }); text('☀️', bx + bw - 13, pad + 18, { size: 15, outline: 'transparent' });
    const left = Math.max(0, lv.time - s.t);
    text(`${Math.ceil(left)}${T(' 秒', 's')}`, mix(tx0, tx1, prog), pad + 8, { size: 11, color: left < 10 ? '#ffb38a' : '#dfe8f2', weight: 700 });
    // 第二排：胃（石子＋還沒磨碎的螞蟻）、愛心
    const y2 = pad + h + 12, sw = narrow ? 168 : 196;
    ctx.fillStyle = s.jam ? 'rgba(90,20,16,.85)' : 'rgba(8,16,12,.78)'; rrect(pad, y2, sw, 28, 10); ctx.fill();
    text(T('胃', 'Gut'), pad + 10, y2 + 14, { size: 13, align: 'left', outline: 'transparent', color: '#f4c26f' });
    const sx0 = pad + (lang ? 40 : 30);
    for (let k = 0; k < M.STONE_MAX; k++) { const x = sx0 + k * 15; ctx.beginPath(); ctx.arc(x, y2 + 14, 5.5, 0, 7); if (k < s.stones) { ctx.fillStyle = '#c8ccd2'; ctx.fill(); } else { ctx.strokeStyle = '#7b8591'; ctx.setLineDash([2, 2]); ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]); } }
    const bx2 = sx0 + M.STONE_MAX * 15, bw2 = sw - (bx2 - pad) - 10, fill = clamp(s.belly / M.BELLY_CAP, 0, 1);
    ctx.fillStyle = '#26352c'; rrect(bx2, y2 + 10, bw2, 8, 4); ctx.fill();
    ctx.fillStyle = s.jam ? '#ff5a4a' : fill > 0.75 ? '#ffb347' : '#e7c8a0'; rrect(bx2, y2 + 10, bw2 * fill, 8, 4); ctx.fill();
    if (lv.soldiers) {
      const hx = pad + sw + 8;
      ctx.fillStyle = 'rgba(8,16,12,.78)'; rrect(hx, y2, 98, 28, 10); ctx.fill();
      for (let k = 0; k < M.HEARTS; k++) text(k < s.hearts ? '❤️' : '🤍', hx + 16 + k * 22, y2 + 15, { size: 15, outline: 'transparent' });
      if (s.faceT > 0) { ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(hx + 85, y2 + 14, 9, -Math.PI / 2, -Math.PI / 2 + 6.283 * s.faceT / M.FACE_TIME); ctx.stroke(); text('😑', hx + 85, y2 + 15, { size: 11, outline: 'transparent' }); }
    }
  }
  function drawForage() {
    const s = cg.s, lv = lvNow(), prog = clamp(s.t / lv.time, 0, 1);
    ctx.save();
    if (shake > 0) ctx.translate(rnd(-1, 1) * 8 * shake, rnd(-1, 1) * 8 * shake);
    drawForest(prog);
    // 蟻窩（換窩時兩個一起滑）
    if (s.phase === 'walk') { drawNest(cg.walkX, s, false); drawNest(cg.walkX + cw * 0.9, s, false); }
    else drawNest(0, s, cg.stage !== 'ready' || s.dig > 0);
    if (s.phase !== 'walk') { drawItems(s); drawWave(s); }
    const p = curPose();
    if (s.phase !== 'walk') drawTongue(s, p);
    const walking = s.phase === 'walk' && s.curl <= 0;
    const hurt = cg.stage === 'fail' && (s.res === 'late' || s.res === 'peek');
    drawPangolin(p, { overlap: 0.5, face: s.faceT > 0, tongueRoot: s.L > 0.15, stomach: { stones: s.stones, belly: s.belly, jam: s.jam, grind: s.belly > 0.5 }, walk: walking ? time * 9 : s.phase === 'dig' ? s.dig * 0.8 : 0, hurt });
    if (s.L > 0.15 && !cg.seenTip.root) { const q = ptAt(p, 0.5, -0.2); text(T('舌根在這裡！', 'Tongue root!'), q.x, q.y + U * 0.3, { size: Math.max(12, U * 0.1), color: '#ffb3cf' }); if (s.L >= M.SMAX - 0.01) cg.seenTip.root = true; }
    drawDogScene(s, p);
    // 洞口的提示
    if (cg.stage === 'play' && !cg.demo) {
      if (s.phase === 'dig') text(T(`⛏️ 點一下挖一下（${s.dig}/${M.DIG_TAPS}）`, `⛏️ Tap to dig (${s.dig}/${M.DIG_TAPS})`), entry.x + U * 0.1, gy - U * 0.55, { size: Math.max(13, U * 0.11), color: '#ffe27a' });
      else if (s.phase === 'eat' && s.L <= 0 && s.licks < 2 && s.curl <= 0) text(T('按住 👅 伸舌頭', 'Hold 👅 to lick'), entry.x + U * 0.3, gy - U * 0.5, { size: Math.max(13, U * 0.11), color: '#ffe27a' });
      else if (s.stuck >= M.CAP && s.out) text(T('黏滿了！放開吞下去', 'Full! Let go to swallow'), entry.x + U * 0.3, gy - U * 0.5, { size: Math.max(13, U * 0.11), color: '#ffe27a' });
      else if (s.wave && s.faceT <= 0) text(T('😑 快閉眼鼻！', '😑 Shut your face!'), p.snout.x, p.snout.y - U * 0.55, { size: Math.max(15, U * 0.13), color: '#ffb3a8' });
    }
    drawParts();
    ctx.restore();
    hud(s);
    if (cg.demo && cg.stage === 'play') text(T('👀 隊長示範中', '👀 Captain demo'), cw / 2, ch - 28, { size: 15, color: '#ffe27a' });
    if (cg.flash > 0) { ctx.fillStyle = cg.flashCol; ctx.globalAlpha = Math.min(0.6, cg.flash); ctx.fillRect(0, 0, cw, ch); ctx.globalAlpha = 1; }
    if (cg.slow < 1) { ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(0, 0, cw, ch); text(T('慢動作', 'Slow motion'), cw - 70, ch - 26, { size: 13, color: '#ffd34d' }); }
  }

  // ---------- 玩法二：鱗片盔甲研究室 ----------
  const armorNow = () => M.armor(M.OVERLAPS[lab.o]);
  const ARCH_MAXDEG = 60;   // 畫面上最多抬 60°
  function labStep(dt) {
    stepParts(dt);
    lab.jam = Math.max(0, lab.jam - dt);
    const a = armorNow();
    if (lab.hold) lab.bend = clamp(lab.bend + lab.hold * dt * 0.95, -1, 1);
    // 往上抬：重疊太多會卡住
    const archReq = Math.max(0, -lab.bend) * ARCH_MAXDEG;
    if (archReq > a.archMax) {
      lab.bend = -a.archMax / ARCH_MAXDEG;
      if (lab.jam <= 0) { lab.jam = 0.5; SND.jam(); buzz(40); }
      if (archReq > a.archMax + 0.5 || lab.hold < 0 || lab.drag) recordStand(false);
    }
    if (-lab.bend * ARCH_MAXDEG >= M.ARCH_NEED - 1e-6) recordStand(true);
    if (lab.bend >= 0.995) recordCurl(a.covered);
    if (lab.test) { lab.testT += dt; if (lab.testT > 1.4) lab.test = null; }
  }
  function recordCurl(ok) {
    const key = String(lab.o);
    if (lab.test === 'curl' || lab.testDone === `c${key}`) return;
    lab.test = 'curl'; lab.testT = 0; lab.testDone = `c${key}`; lab.lastOk = ok;
    labSave.curl[key] = ok; save('kidsci-scales-lab', labSave);
    const p = labPose(), c = ballCenter(p);
    if (ok) { SND.clank(); sparks(c.x + p.u0 * 0.35, c.y - p.u0 * 0.2, 14); floatText(T('鏗！咬不進去', 'Clang! No way in'), c.x, c.y - p.u0 * 0.6); buzz(30); }
    else { SND.ouch(); shake = 0.2; floatText(T('有縫！咬到皮膚', 'Gaps! Skin bitten'), c.x, c.y - p.u0 * 0.6); buzz([40, 30, 40]); }
    labTalk = ok ? 'curlOk' : 'curlBad'; checkSweet(); renderPanel();
  }
  function recordStand(ok) {
    const key = String(lab.o);
    if (lab.testDone === `s${key}${ok}`) return;
    if (labSave.stand[key] === true && !ok) return;
    lab.testDone = `s${key}${ok}`;
    labSave.stand[key] = ok; save('kidsci-scales-lab', labSave);
    if (ok) { SND.ding(); floatText(T('🧍 站起來了！', '🧍 Standing!'), cw / 2, ch * 0.25); buzz(25); }
    else floatText(T('卡住了！', 'Jammed!'), cw / 2, ch * 0.25);
    labTalk = ok ? 'standOk' : 'standBad'; checkSweet(); renderPanel();
  }
  let labTalk = 'intro';
  const sweetFound = () => M.OVERLAPS.some((_, i) => labSave.curl[i] === true && labSave.stand[i] === true);
  function checkSweet() {
    if (sweetFound() && !labSave.sweet) { labSave.sweet = true; save('kidsci-scales-lab', labSave); labTalk = 'sweet'; SND.win(); confetti(cw / 2, ch * 0.45); }
  }
  function pickOverlap(i) { if (i === lab.o) return; ac(); lab.o = i; lab.bend = 0; lab.test = null; lab.testDone = null; pop(500 + i * 90, 0.1); labTalk = 'intro'; renderPanel(); }
  function pickAnswer(i) {
    const q = M.QUIZ[lab.q]; if (!q || lab.quizStep) return;
    ac();
    if (i === q.ok) {
      lab.picked = i; lab.wrong = null; lab.quizStep = 1; SND.ding(); buzz(20);
      if (!labSave.quiz.includes(q.id)) { labSave.quiz.push(q.id); save('kidsci-scales-lab', labSave); }
      if (q.id === 'keratin') unlock('keratin');
      if (M.QUIZ.every((x) => labSave.quiz.includes(x.id))) { unlock('family'); confetti(cw / 2, ch * 0.4); SND.win(); }
    } else { lab.wrong = i; SND.ouch(); buzz(30); }
    renderPanel();
  }
  function nextQuiz() { lab.q = (lab.q + 1) % M.QUIZ.length; lab.picked = null; lab.wrong = null; lab.quizStep = 0; pop(600, 0.1); renderPanel(); }
  function labPose() {
    const u0 = clamp(Math.min(cw / 2.7, ch / 2.3), 60, 230);
    const g = ch * 0.74;
    const curl = Math.max(0, lab.bend), arch = Math.max(0, -lab.bend) * ARCH_MAXDEG * Math.PI / 180;
    return bodyPose(curl, arch * 1.25, 0.15 + arch * 0.4, u0, cw * 0.47, g, 1 - smooth(0.2, 0.6, arch));
  }
  function drawLab() {
    const a = armorNow();
    ctx.save();
    if (shake > 0) ctx.translate(rnd(-1, 1) * 8 * shake, rnd(-1, 1) * 8 * shake);
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#132430'); g.addColorStop(1, '#0b151c'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 研究室的格線
    ctx.strokeStyle = 'rgba(148,223,225,.07)'; ctx.lineWidth = 1;
    for (let x = 0; x < cw; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch); ctx.stroke(); }
    for (let y = 0; y < ch; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke(); }
    const p = labPose(), ground = p.ground;
    ctx.fillStyle = '#1d3340'; ctx.fillRect(0, ground, cw, ch - ground);
    ctx.strokeStyle = '#3d6170'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, ground); ctx.lineTo(cw, ground); ctx.stroke();
    const curl = Math.max(0, lab.bend), archDeg = Math.max(0, -lab.bend) * ARCH_MAXDEG;
    drawPangolin(p, { overlap: a.o, gaps: !a.covered && curl > 0.6 ? a.gap * 4 : 0, jam: lab.jam > 0 ? 1 : 0, walk: 0 });
    // 測試：牙齒咬下去
    if (lab.test === 'curl') {
      const c = ballCenter(p), k = clamp(lab.testT / 0.35, 0, 1), x = c.x + p.u0 * mix(0.95, 0.42, ease(k));
      text('🦷', x, c.y - p.u0 * 0.1, { size: Math.max(26, p.u0 * 0.24), outline: 'transparent' });
      if (k >= 1) text(lab.lastOk ? T('✓ 擋住了', '✓ Blocked') : T('✗ 咬進縫裡了', '✗ Bit through a gap'), c.x, c.y + p.u0 * 0.55, { size: Math.max(16, p.u0 * 0.11), color: lab.lastOk ? '#9fe3b4' : '#ff9a8a' });
    }
    // 抬起的角度
    if (lab.bend < 0) {
      const hip = ptAt(p, 0.5, 0), r = p.u0 * 0.55;
      ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(hip.x, hip.y); ctx.lineTo(hip.x + r * 1.2, hip.y); ctx.stroke();
      const need = -M.ARCH_NEED * Math.PI / 180; ctx.strokeStyle = 'rgba(159,227,180,.7)';
      ctx.beginPath(); ctx.moveTo(hip.x, hip.y); ctx.lineTo(hip.x + Math.cos(need) * r * 1.2, hip.y + Math.sin(need) * r * 1.2); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = archDeg >= M.ARCH_NEED - 0.5 ? '#9fe3b4' : lab.jam > 0 ? '#ff7a62' : '#ffd34d'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(hip.x, hip.y, r * 0.6, 0, -archDeg * Math.PI / 180, true); ctx.stroke();
      text(`${Math.round(archDeg)}°`, hip.x + r * 0.75, hip.y - r * 0.28, { size: Math.max(14, p.u0 * 0.1), color: '#fff' });
      text(T(`要 ${M.ARCH_NEED}° 才站得起來`, `Need ${M.ARCH_NEED}° to stand`), hip.x + Math.cos(need) * r * 1.25, hip.y + Math.sin(need) * r * 1.25 - 12, { size: 12, color: '#bff3c6', align: 'left' });
      if (lab.jam > 0) text(T('卡！鱗片頂住了', 'Jam! Scales collide'), cw / 2, ground + 28, { size: Math.max(15, p.u0 * 0.1), color: '#ff9a8a' });
    }
    // 放大鏡：一排鱗片
    zoomRow(a, curl, archDeg);
    drawParts();
    ctx.restore();
    // 上面的標籤
    ctx.fillStyle = 'rgba(8,16,22,.8)'; rrect(10, 10, narrow ? 150 : 176, 64, 12); ctx.fill();
    text(T(`重疊 ${Math.round(a.o * 100)}%`, `Overlap ${Math.round(a.o * 100)}%`), 22, 26, { size: narrow ? 16 : 18, align: 'left', outline: 'transparent', color: '#f4c26f' });
    const cr = labSave.curl[lab.o], sr = labSave.stand[lab.o];
    const mark = (v) => (v === true ? '✓' : v === false ? '✗' : '？');
    text(`🛡️ ${T('捲成球', 'Roll')} ${mark(cr)}   🧍 ${T('站', 'Stand')} ${mark(sr)}`, 22, 54, { size: 13, align: 'left', outline: 'transparent', color: '#dfe8f2', weight: 700 });
    text(T('⤵ 往下拖＝捲起來　⤴ 往上拖＝站起來', '⤵ drag down = roll　⤴ drag up = stand'), cw / 2, ch - 14, { size: narrow ? 11 : 12.5, color: '#a9bacb', weight: 600 });
  }
  /** 右上角的放大鏡：一排 5 片鱗片，看重疊、撐開的縫和頂住。 */
  function zoomRow(a, curl, archDeg) {
    const r = Math.min(cw * 0.15, 76), cx = narrow ? cw - r - 12 : r + 14, cy = narrow ? 62 + r : 84 + r + 6;
    ctx.save();
    ctx.fillStyle = 'rgba(8,16,22,.85)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 3; ctx.stroke(); ctx.clip();
    const n = 6, tl = r * 0.5, pitch = tl * (1 - a.o);
    const bendDeg = curl > 0 ? curl * 30 : -archDeg / 2;   // 每個接點轉幾度（示意）
    let x = cx - pitch * (n - 1) / 2 - tl * 0.3, y = cy + r * 0.15, ang = -bendDeg * (n - 1) / 2 * Math.PI / 180;
    for (let i = 0; i < n; i++) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      ctx.fillStyle = i % 2 ? '#8a6440' : '#7a5534'; ctx.strokeStyle = '#33210f'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, -tl * 0.18); ctx.quadraticCurveTo(tl * 0.7, -tl * 0.22, tl, 0.04 * tl); ctx.quadraticCurveTo(tl * 0.5, tl * 0.14, 0, tl * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      x += Math.cos(ang) * pitch; y += Math.sin(ang) * pitch; ang += bendDeg * Math.PI / 180;
    }
    if (!a.covered && curl > 0.6) text(T('露縫', 'Gaps'), cx, cy + r * 0.62, { size: 13, color: '#ff9a8a' });
    if (lab.jam > 0) text(T('頂住', 'Jam'), cx, cy + r * 0.62, { size: 13, color: '#ff9a8a' });
    ctx.restore();
    text(T('🔍 一排鱗片', '🔍 One row'), cx, cy + r + 12, { size: 11, color: '#94dfe1', weight: 700 });
  }

  // ---------- 版面 ----------
  function gameTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'win') return cg.demo ? T('看到了嗎？<b>伸到深一點</b>再放開、狗狗快到時<b>先捲好</b>、兵蟻衝上來就<b>閉眼鼻</b>。換你試試看！', 'Did you see? <b>Lick deep</b> before letting go, <b>roll up early enough</b> when the dog comes, and <b>shut your face</b> when soldiers charge. Your turn!') : L(CLEAR[lv.id]);
    if (cg.stage === 'fail') {
      let fix = '';
      if (s.res === 'dawn') fix = (lv.pebbles && s.stones < 2) || s.jammed ? T('改進：把舌頭伸到<b>最深</b>，黏回灰色的小石子，胃才磨得動螞蟻。', 'Fix: push your tongue <b>all the way down</b> to bring back grey pebbles, so your stomach can grind the ants.') : T('改進：舌頭伸到<b>深一點</b>再放開，一次黏比較多；狗狗還沒靠近就別急著捲成球。', 'Fix: lick <b>deeper</b> before letting go to catch more at once, and do not roll up long before the dog arrives.');
      if (s.res === 'late') fix = T('改進：紅圈變<b>黃色</b>、出現「捲！」的時候就按住 🛡️，不要等狗狗碰到你。', 'Fix: when the ring turns <b>yellow</b> and says “Roll!”, hold 🛡️. Do not wait for the dog to reach you.');
      if (s.res === 'peek') fix = T('改進：一直按住 🛡️，等狗狗咬不動、💨 跑走了再放開。', 'Fix: keep holding 🛡️ until the dog gives up and 💨 runs off.');
      if (s.res === 'ant') fix = T('改進：看到<b>紅色的兵蟻</b>從隧道衝上來，就按 😑 閉上眼睛和鼻孔。', 'Fix: when <b>red soldier ants</b> race up the tunnel, press 😑 to shut your eyes and nostrils.');
      return `${L(FAIL[s.res])}<br>${fix}`;
    }
    if (cg.demo) return T('👀 看隊長怎麼做：挖開、伸到最深、放開吞下去……', '👀 Watch the Captain: dig, lick deep, let go and swallow…');
    if (s.dog.ph === 'come') return T('🐕 <b>狗狗來了！</b>紅圈變黃就按住 🛡️ 捲成球。', '🐕 <b>A dog is coming!</b> When the ring turns yellow, hold 🛡️ to roll up.');
    if (s.dog.ph === 'bite') return T('🛡️ <b>按住別放！</b>重疊的鱗片擋住牙齒，軟軟的肚子包在裡面。', '🛡️ <b>Keep holding!</b> The overlapping scales stop the teeth and the soft belly is tucked inside.');
    if (s.dog.ph === 'leave') return T('💨 狗狗咬不動，走掉了。<b>放開</b>，繼續吃！', '💨 The dog gave up. <b>Let go</b> and keep eating!');
    if (s.wave) return T('⚠️ <b>兵蟻衝上來了！</b>按 😑 閉上眼睛、鼻孔和耳朵。', '⚠️ <b>Soldier ants!</b> Press 😑 to shut your eyes, nostrils and ears.');
    if (s.phase === 'dig') return T('⛏️ 用前腳的大爪子<b>一直點</b>，把蟻窩挖開！', '⛏️ <b>Keep tapping</b> to rip the nest open with your big front claws!');
    if (s.phase === 'walk') return T('🐾 這個蟻窩吃得差不多了，去下一個！（真的穿山甲也不會把一個窩吃光）', '🐾 This nest is nearly done, on to the next! (Real pangolins do not finish a whole nest either.)');
    if (s.jam) return T('😣 <b>胃塞住了！</b>沒有石子磨不碎。把舌頭伸到<b>最深</b>，黏灰色的小石子。', '😣 <b>Your stomach is jammed!</b> Without pebbles it cannot grind. Lick <b>all the way down</b> for grey pebbles.');
    if (lv.pebbles && s.stones < 1) return T('🪨 胃裡還沒有石子，螞蟻磨得好慢。<b>伸到最深</b>把小石子黏回來！', '🪨 No pebbles yet, so grinding is very slow. <b>Lick all the way down</b> for pebbles!');
    if (s.stuck >= M.CAP) return T('黏滿了！<b>放開</b>把螞蟻吞下去。', 'Your tongue is full! <b>Let go</b> to swallow.');
    if (s.L >= M.SMAX - 0.01) return T('👅 伸到最長了！舌頭比你的身體還長，因為<b>舌根藏在肚子裡很深的地方</b>。', '👅 Full length! Your tongue is longer than your body because <b>its root is tucked deep inside</b>.');
    return T('👅 按住伸進去，<b>放開</b>吞下去。越深螞蟻越多，天亮前要吃飽！', '👅 Hold to lick, <b>let go</b> to swallow. More ants live deeper. Eat your fill before sunrise!');
  }
  function labTalkHtml() {
    if (labSave.sweet && labTalk === 'intro') return T('你找到剛剛好的重疊了！換別的重疊再試試，或答下面的<b>研究卡</b>。', 'You found the just-right overlap! Try other overlaps, or answer the <b>research cards</b> below.');
    return L(ARMOR_TALK[labTalk]);
  }
  function dexHtml() {
    const sel = cg.showRec;
    return `<div class="dex"><h3>${T('穿山甲收集卡', 'Pangolin cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${sel === r.id ? ' on' : ''}" aria-pressed="${sel === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${sel ? `<p class="fact">${REC[sel].ico} ${records.includes(sel) ? `<b>${L(REC[sel].name)}</b>：${L(REC[sel].text)}` : T(`還沒拿到。${L(REC[sel].how)}就會得到這張卡。`, `Not yet. ${L(REC[sel].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() {
    const playing = tab === 'forage' ? cg.stage === 'play' || cg.stage === 'ready' : !matchMedia('(max-width: 860px)').matches;
    $('.lab')?.classList.toggle('free', !playing);
  }
  const ovSvg = (o) => { const n = 5, tl = 22, p = tl * (1 - o); let s = ''; for (let i = n - 1; i >= 0; i--) { const x = 4 + i * p; s += `<path d="M${x} 8 q${tl * 0.7} -2 ${tl} 6 q${-tl * 0.5} 5 ${-tl} 4z" fill="${i % 2 ? '#8a6440' : '#a77a4e'}" stroke="#33210f" stroke-width="1"/>`; } return `<svg viewBox="0 0 ${8 + (n - 1) * p + tl} 22" aria-hidden="true">${s}</svg>`; };
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'forage') {
      const lv = lvNow(), top = unlockedLevel(), st = cg.stage, s = cg.s;
      const face = lv.soldiers, curl = lv.dogs.length > 0;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐾 ${T('出發覓食！', 'Go find dinner!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="pad ${face ? '' : 'noleft'} ${curl ? '' : 'noright'}">
            ${face ? `<button class="pm" id="face" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">😑</span><span>${T('閉眼鼻', 'Shut')}</span></button>` : ''}
            <button class="cta hold lick" id="lick" type="button" ${cg.demo ? 'disabled' : ''}><span id="lick-txt">${s.phase === 'dig' ? `⛏️ ${T('點我挖', 'Tap to dig')}` : `👅 ${T('按住舔', 'Hold to lick')}`}</span></button>
            ${curl ? `<button class="pm hold" id="curl" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">🛡️</span><span>${T('捲成球', 'Roll up')}</span></button>` : ''}
          </div>
          <p class="keys">${T(`鍵盤：空白鍵或 ↑ 挖／舔${face ? '、← 閉眼鼻' : ''}${curl ? '、按住 → 或 ↓ 捲成球' : ''}`, `Keyboard: Space or ↑ to dig / lick${face ? ', ← to shut' : ''}${curl ? ', hold → or ↓ to roll up' : ''}`)}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('吃飽了！', 'Full up!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 天亮前吃飽　★ ${lv.par} 秒內（你用了 ${s.t.toFixed(1)} 秒）　★ 沒被咬、胃也沒塞住`, `★ Full before sunrise　★ Within ${lv.par} s (you took ${s.t.toFixed(1)} s)　★ No bites and no jammed stomach`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：鱗片盔甲研究室 →', 'Next: the scale armour lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${(i > top && i !== cg.lv) || st === 'play' ? 'disabled' : ''}><span class="big">${i > top && i !== cg.lv ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => { selectLevel(cg.lv + 1); });
      $('#next')?.addEventListener('click', () => setTab('lab'));
      bindHold($('#lick'), (on) => { cg.held.lickBtn = on; if (on) cg.tapReq = true; });
      bindHold($('#curl'), (on) => { cg.held.curlBtn = on; });
      $('#face')?.addEventListener('pointerdown', (e) => { e.preventDefault(); ac(); cg.faceReq = true; });
      $('#face')?.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); cg.faceReq = true; } });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; updateGame();
    } else {
      const a = armorNow(), q = M.QUIZ[lab.q], X = QUIZ_TEXT[q.id];
      const doneCurl = M.OVERLAPS.some((_, i) => labSave.curl[i] === true), doneStand = M.OVERLAPS.some((_, i) => labSave.stand[i] === true);
      const quizN = labSave.quiz.length, all = sweetFound() && quizN >= M.QUIZ.length;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${labTalkHtml()}</p></div>
        <fieldset class="pick ov"><legend><i>1</i>${T('選鱗片的重疊', 'Pick the overlap')}</legend><div class="row">${M.OVERLAPS.map((o, i) => `<button type="button" data-ov="${i}" aria-pressed="${lab.o === i}">${ovSvg(o)}<span>${Math.round(o * 100)}%</span><small>${L(OV_NAME[i])}</small><em>${labSave.curl[i] === true ? '🛡️' : labSave.curl[i] === false ? '💔' : ''}${labSave.stand[i] === true ? '🧍' : labSave.stand[i] === false ? '🚫' : ''}</em></button>`).join('')}</div></fieldset>
        <div class="pad two"><button class="pm hold wide2" id="arch" type="button"><span class="big">⤴</span><span>${T('按住站起來', 'Hold: stand up')}</span></button><button class="pm hold wide2" id="roll" type="button"><span class="big">⤵</span><span>${T('按住捲成球', 'Hold: roll up')}</span></button></div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${doneCurl ? 'done' : ''}">${T('捲成球，鱗片不留縫', 'Roll up with no gaps')}</li>
          <li class="${doneStand ? 'done' : ''}">${T('像地穿山甲一樣站起來（不卡住）', 'Stand up like a ground pangolin without jamming')}</li>
          <li class="${sweetFound() ? 'done' : ''}">${T('找到兩個都過關的重疊', 'Find one overlap that passes both')}</li>
          <li class="${quizN >= M.QUIZ.length ? 'done' : ''}">${T('答完四張研究卡', 'Answer all four research cards')}<em>${quizN} / ${M.QUIZ.length}</em></li>
        </ul>
        <div class="case"><span class="big">${X.ico}</span><div><small>${T(`研究卡 ${lab.q + 1} / ${M.QUIZ.length}`, `Research card ${lab.q + 1} / ${M.QUIZ.length}`)}${labSave.quiz.includes(q.id) ? ' ✓' : ''}</small><b>${L(X.q)}</b></div></div>
        <fieldset class="quiz"><legend class="sr">${L(X.q)}</legend>${X.a.map((t, i) => `<button type="button" data-ans="${i}" class="${lab.picked === i ? 'right' : lab.wrong === i ? 'wrong' : ''}" ${lab.quizStep ? 'disabled' : ''}>${L(t)}</button>`).join('')}</fieldset>
        ${lab.wrong !== null && !lab.quizStep ? `<p class="fact">${T('再想想看！', 'Think again!')}</p>` : ''}
        ${lab.quizStep ? `<p class="fact">${L(X.why)}</p><button class="cta next" id="nextq" type="button">${T('下一張研究卡 →', 'Next research card →')}</button>` : ''}
        ${all ? `<div class="badge"><span class="big">🛡️</span><b>${T('鱗片工程師', 'Scale engineer')}</b><span>${T('任務全部完成！', 'All missions done!')}</span></div>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-ov]').forEach((b) => { b.onclick = () => pickOverlap(+b.dataset.ov); });
      panel.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => pickAnswer(+b.dataset.ans); });
      $('#nextq')?.addEventListener('click', nextQuiz);
      bindHold($('#arch'), (on) => { lab.hold = on ? -1 : 0; if (on) ac(); });
      bindHold($('#roll'), (on) => { lab.hold = on ? 1 : 0; if (on) ac(); });
      void a;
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
  let gameKey = '';
  function updateGame() {
    if (tab !== 'forage' || !$('#talk')) return;
    const s = cg.s, talk = gameTalk();
    const key = `${talk}|${s.phase}|${cg.stage}|${lang}|${s.dog.ph}|${!!s.wave}|${s.faceT > 0}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const lt = $('#lick-txt'); if (lt) lt.textContent = s.phase === 'dig' ? `⛏️ ${T('點我挖', 'Tap to dig')}` : s.phase === 'walk' ? `🐾 ${T('走路中…', 'Walking…')}` : `👅 ${T('按住舔', 'Hold to lick')}`;
    $('#curl')?.classList.toggle('alert', s.dog.ph === 'come' || s.dog.ph === 'bite');
    $('#face')?.classList.toggle('alert', !!s.wave && s.faceT <= 0);
    $('#face')?.classList.toggle('down', s.faceT > 0);
    canvas?.setAttribute('aria-label', T(`夜晚的森林。${L(LEVEL_TEXT[lvNow().id].name)}：吃了 ${Math.floor(s.eaten)} / ${lvNow().goal} 隻螞蟻，胃裡有 ${s.stones} 顆小石子。`, `A forest at night. ${L(LEVEL_TEXT[lvNow().id].name)}: ${Math.floor(s.eaten)} of ${lvNow().goal} ants eaten, ${s.stones} pebbles in the stomach.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetGame();
    tab = next; $('#float').replaceChildren(); parts.length = 0; lab.hold = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = 'none';
    if (tab === 'lab') canvas.setAttribute('aria-label', T('鱗片盔甲研究室：一隻穿山甲，可以捲成球或用後腳站起來。', 'Scale armour lab: a pangolin that can roll into a ball or stand on its back legs.'));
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('森林裡的寂寞騎士', 'The lonely knight of the forest')}</p>
          <h1>${T('穿山甲的<em>長舌頭與鱗片盔甲</em>', 'The pangolin’s <em>long tongue and scale armour</em>')}</h1>
          <p class="sub">${T('全世界唯一有鱗片的哺乳動物！當一隻台灣穿山甲：晚上挖蟻窩、伸長舌頭舔螞蟻，危險來了就抓準時機捲成球。', 'The only mammal in the world covered in scales! Be a Formosan pangolin: dig into ant nests at night, slurp ants with your long tongue, and roll into a ball at just the right moment when danger comes.')}</p>
          <p class="safety" role="note">⚠️ ${T('穿山甲是<b>保育類野生動物</b>。在野外看到不要摸、不要抓，請大人聯絡動物救傷單位。家裡的狗狗<b>不要放出去亂跑</b>，出門繫牽繩，就是在保護穿山甲。', 'Pangolins are <b>protected wild animals</b>. If you see one, do not touch or pick it up; ask a grown-up to call a wildlife rescue. Keeping dogs <b>at home and on a lead</b> helps protect pangolins.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="forage" aria-selected="${tab === 'forage'}"><span class="n">1</span><span class="t">🐜 ${T('穿山甲覓食夜', 'Pangolin night feast')}<small>${T('挖、舔、捲成球', 'Dig, lick, roll up')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🛡️ ${T('鱗片盔甲研究室', 'Scale armour lab')}<small>${T('重疊、角蛋白、家族譜', 'Overlap, keratin, family tree')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('穿山甲的三個祕密', 'Three pangolin secrets')}</h2>
          <div class="steps">
            <article><div class="ico">👅</div><h3>${T('長舌頭和胃裡的石子', 'A long tongue and stones in the stomach')}</h3><p>${T('穿山甲的舌頭可以比身體還長，<b>舌根藏在胸口很深的地方</b>，有些種類一直延伸到靠近骨盆。牠<b>沒有牙齒</b>，螞蟻整隻吞下去，靠吞下的<b>小石子</b>和胃裡的角質刺磨碎。吃東西時還能把<b>鼻孔和耳朵關起來</b>，不怕被咬。', 'A pangolin’s tongue can be longer than its body because <b>its root sits deep in the chest</b>, reaching back near the hips in some species. It has <b>no teeth</b>: ants are swallowed whole and ground up by <b>swallowed pebbles</b> and keratin spines in the stomach. While eating it can <b>close its nostrils and ears</b> against bites.')}</p></article>
            <article><div class="ico">🛡️</div><h3>${T('重疊的鱗片盔甲', 'Overlapping scale armour')}</h3><p>${T('穿山甲是全世界唯一全身有鱗片的哺乳動物。鱗片是<b>角蛋白</b>，跟指甲一樣，一片蓋一片像屋瓦：<b>重疊得剛剛好</b>，捲成球不露縫，又彎得動。2024 年的研究還在鱗片裡找到能對付細菌的蛋白質（還在研究中）。', 'Pangolins are the only mammals covered in scales. The scales are <b>keratin</b>, like fingernails, and overlap like roof tiles: <b>just the right overlap</b> leaves no gaps in a ball yet still bends. A 2024 study also found proteins in the scales that fight bacteria (research is ongoing).')}</p></article>
            <article><div class="ico">🐕</div><h3>${T('台灣穿山甲最怕狗', 'Dogs: the biggest danger in Taiwan')}</h3><p>${T('捲成球可以擋住很多牙齒，可是一直被狗咬，<b>尾巴</b>還是會受傷。台灣救回來的受傷穿山甲，<b>超過一半是被狗咬的</b>。臺北市立動物園照顧受傷的穿山甲，2014 年還用奶瓶養大了寶寶「芎梧」。', 'Rolling up stops many bites, but a dog that keeps biting can still hurt the <b>tail</b>. In Taiwan, <b>more than half</b> of the injured pangolins rescued were bitten by dogs. Taipei Zoo cares for injured pangolins, and in 2014 it bottle-raised a baby named Chiung-wu.')}</p></article>
          </div>
          <p class="more">${T('穿山甲的家族一直在改寫：大家原本說有 8 種，科學家用 DNA 又找到可能的新成員。研究也發現，穿山甲身上有兩個偵測病毒的基因壞掉了，科學家猜牠們面對病毒時，可能比較不會「發炎過頭」，但這還要更多研究。非洲的地穿山甲則常常只用兩隻後腳走路，尾巴往後當平衡。', 'The pangolin family tree keeps changing: there were said to be 8 species, and DNA keeps turning up possible new members. Studies also found that pangolins have two broken genes for sensing viruses; scientists guess this might stop their bodies over-reacting to viruses, but more research is needed. And African ground pangolins often walk on just their back legs, with the tail held out behind for balance.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：家族譜從八種變九種、角蛋白鱗片、錨在身體深處的舌頭、胃裡的石子、病毒共存的謎、臺北市立動物園的人工哺育，還有台灣穿山甲最大的敵人：狗。', 'This experiment game goes with this episode of Science Good Listen: a family tree that keeps growing, keratin scales, a tongue anchored deep in the body, stones in the stomach, the puzzle of living with viruses, hand-rearing at Taipei Zoo, and the biggest enemy of Taiwan’s pangolins: dogs.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的動物大觀園島聽故事', 'Listen on Animal Park Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); gameKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      if (tab === 'forage') {
        if (cg.stage === 'ready') { startGame(); return; }
        if (cg.stage === 'play' && !cg.demo) { ac(); cg.held.lickCv = true; cg.tapReq = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else { ac(); lab.drag = { y: e.clientY, b: lab.bend }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
    };
    canvas.onpointermove = (e) => { if (tab === 'lab' && lab.drag) lab.bend = clamp(lab.drag.b + (e.clientY - lab.drag.y) / Math.max(120, ch * 0.45), -1, 1); };
    canvas.onpointerup = canvas.onpointercancel = () => { cg.held.lickCv = false; lab.drag = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const isKey = (e, list) => list.includes(e.key);
  const K_LICK = [' ', 'ArrowUp', 'w', 'W'], K_FACE = ['ArrowLeft', 'a', 'A', 'c', 'C'], K_CURL = ['ArrowRight', 'ArrowDown', 'd', 'D', 's', 'S', 'Shift'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .ov')) return;
    if (tab === 'forage') {
      if (cg.stage === 'play' && !cg.demo) {
        if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
        if (isKey(e, K_LICK)) { if (!e.repeat) cg.tapReq = true; cg.keys.lick = true; e.preventDefault(); }
        else if (isKey(e, K_FACE)) { if (!e.repeat) cg.faceReq = true; e.preventDefault(); }
        else if (isKey(e, K_CURL)) { cg.keys.curl = true; e.preventDefault(); }
      } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startGame(); e.preventDefault(); }
    } else if (onBody || (t.closest && t.closest('.pad'))) {
      if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
      if (isKey(e, ['ArrowUp', 'w', 'W'])) { lab.hold = -1; e.preventDefault(); }
      else if (isKey(e, ['ArrowDown', 's', 'S'])) { lab.hold = 1; e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => {
    if (isKey(e, K_LICK)) cg.keys.lick = false;
    if (isKey(e, K_CURL)) cg.keys.curl = false;
    if (tab === 'lab' && isKey(e, ['ArrowUp', 'w', 'W', 'ArrowDown', 's', 'S'])) lab.hold = 0;
  });
  window.addEventListener('blur', () => { cg.keys = { lick: false, curl: false }; cg.held = { lickBtn: false, lickCv: false, curlBtn: false }; lab.hold = 0; lab.drag = null; });

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (tab === 'forage') { stepGame(dt); drawForage(); } else { labStep(dt); drawLab(); }
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__scales = { cg, lab, M, startGame, retry, demo, selectLevel, setTab, pickOverlap, pickAnswer, nextQuiz, play(i) { if (tab !== 'forage') setTab('forage'); if (i !== undefined && M.LEVELS[i]) cg.lv = i; cg.stage = 'ready'; resetGame(); cg.auto = true; startGame(); cg.auto = true; }, get records() { return records; }, get best() { return best; }, get tab() { return tab; }, get labSave() { return labSave; } };
})();
