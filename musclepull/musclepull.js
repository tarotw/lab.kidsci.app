'use strict';
// 肌肉只會拉！——用成對的肌肉送果汁、放雞蛋，用阿基里斯腱彈過跨欄（肌肉引擎），再拉臉上的肌肉做表情（表情大師）。規則和數字來自 musclepull-model.js。
(() => {
  const C = window.CONFIG, M = window.MusclepullModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'engine';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const starStr = (n, max = 3) => '★'.repeat(n) + '☆'.repeat(Math.max(0, max - n));

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    cup: { ico: '🥤', name: ['送果汁到嘴邊', 'Juice to your mouth'], short: ['送果汁', 'Juice'] },
    egg: { ico: '🥚', name: ['輕輕放雞蛋', 'Set the egg down gently'], short: ['放雞蛋', 'Egg'] },
    spring: { ico: '⭐', name: ['彈簧跳摘星星', 'Spring hops to the stars'], short: ['彈簧跳', 'Hops'] },
    hurdle: { ico: '🏃', name: ['彈簧腿跨欄決賽', 'Spring-leg hurdle final'], short: ['跨欄賽', 'Hurdles'] },
  };
  const READY = {
    cup: ['手臂上有兩條肌肉：<b>二頭肌</b>拉，手會彎起來；<b>三頭肌</b>拉，手會伸直。把果汁<b>送到嘴邊停穩</b>，喝一口！', 'Your arm has two muscles: pull with the <b>biceps</b> and the arm bends; pull with the <b>triceps</b> and it straightens. Bring the juice <b>to your mouth and hold it still</b> for a sip!'],
    egg: ['這次手上是<b>雞蛋</b>！重力會把手往下拉，太快放進巢裡蛋就破了。往下的時候，要用哪一條肌肉「踩煞車」呢？', 'This time you are holding an <b>egg</b>! Gravity pulls your hand down, and if it lands in the nest too fast the egg breaks. Which muscle can “brake” on the way down?'],
    spring: ['換腿上場！小腿肌肉下面連著<b>阿基里斯腱</b>，它像彈弓的橡皮筋。<b>腳一碰到地就按「🦵 小腿出力」</b>，越跳越高，摘下三顆星星！', 'Legs now! Your calf muscle is joined to the <b>Achilles tendon</b>, which works like the rubber band of a slingshot. <b>Press “🦵 Calf push” the moment your feet touch the ground</b>, bounce higher and higher and grab three stars!'],
    hurdle: ['運動會跨欄決賽！每跳一下往前一格，<b>跨欄前要先跳得夠高</b>。抓準落地的時機，讓阿基里斯腱幫你省力，體力撐到終點！', 'Sports-day hurdle final! Every hop moves you forward one space, so <b>be high enough before each hurdle</b>. Time your landings so the Achilles tendon saves your strength, and make it to the finish!'],
  };
  const FAIL = {
    face: ['<b>撞到臉了！</b>只用二頭肌一直拉，手停不下來，果汁潑了一臉。', '<b>Splat, right in the face!</b> Pulling with the biceps alone, the arm could not stop and the juice went everywhere.'],
    spill: ['<b>果汁灑出來了！</b>手動得太猛、停得太急，果汁就晃出杯子。', '<b>The juice spilled!</b> The arm moved too hard and stopped too suddenly, so the juice sloshed out.'],
    crack: ['<b>蛋破了！</b>手被重力拉下去太快，雞蛋撞進巢裡。', '<b>The egg cracked!</b> Gravity pulled your hand down too fast and the egg crashed into the nest.'],
    tiredArm: ['<b>沒力氣了！</b>肌肉一直用力，體力用光了。', '<b>Out of strength!</b> The muscles were working all the time and used up all their energy.'],
    tiredLeg: ['<b>腿沒力氣了！</b>太晚出力或在空中亂按，腱的彈力浪費掉，全部靠肌肉自己推，好累。', '<b>Your legs are worn out!</b> Pushing too late or tapping in the air wastes the tendon’s spring, so the muscles do all the work. Exhausting!'],
    timeArm: ['<b>時間到了！</b>果汁還在手上。', '<b>Time is up!</b> The juice is still in your hand.'],
    timeEgg: ['<b>時間到了！</b>雞蛋還在手上。', '<b>Time is up!</b> The egg is still in your hand.'],
    timeLeg: ['<b>時間到了！</b>', '<b>Time is up!</b>'],
    trip: ['<b>絆倒了！</b>這一跳不夠高，腳勾到跨欄。', '<b>Tripped!</b> That hop was not high enough and your foot caught the hurdle.'],
  };
  const FIX = {
    face: ['改進：快到嘴巴時<b>放開二頭肌</b>，按一下<b>三頭肌</b>往回拉，或<b>兩個一起按</b>讓手臂變穩。', 'Fix: near your mouth <b>let go of the biceps</b> and tap the <b>triceps</b> to pull back, or <b>press both</b> to make the arm steady.'],
    spill: ['改進：<b>慢慢加速、慢慢停</b>，快到了就兩個一起按。', 'Fix: <b>speed up gently and stop gently</b>, and press both when you are nearly there.'],
    crack: ['改進：往下的時候也要<b>按住二頭肌</b>，讓它一邊變長一邊出力，速度表保持<b>綠色</b>。', 'Fix: <b>hold the biceps</b> on the way down too, so it pulls while it gets longer. Keep the speed meter <b>green</b>.'],
    tiredArm: ['改進：<b>不用一直按</b>。拉一下讓手動起來，到了再兩個一起按。', 'Fix: <b>you do not need to press all the time</b>. Give a pull to get moving and press both only when you arrive.'],
    tiredLeg: ['改進：<b>腳一碰地就按</b>（金色圈圈縮到腳下的時候），不要在空中亂按。', 'Fix: <b>press as your feet touch the ground</b> (when the gold ring shrinks to your feet), and do not tap in the air.'],
    timeArm: ['改進：按住<b>💪 二頭肌</b>，手就會彎起來。', 'Fix: hold <b>💪 Biceps</b> and the arm bends.'],
    timeEgg: ['改進：放開按鈕讓手往下，再用<b>二頭肌</b>慢慢踩煞車。', 'Fix: let go so the hand moves down, then brake gently with the <b>biceps</b>.'],
    timeLeg: ['改進：按「🦵 小腿出力」開始跳，<b>每次落地都按一下</b>。', 'Fix: press “🦵 Calf push” to start, then <b>press once every time you land</b>.'],
    trip: ['改進：看右邊的高度表，跨欄前幾跳都要<b>抓準落地</b>，越跳越高。', 'Fix: watch the height meter on the right and <b>time every landing</b> before a hurdle so you bounce higher and higher.'],
  };
  const WIN = {
    cup: ['<b>咕嚕咕嚕，喝到了！</b>二頭肌把手彎起來，三頭肌把手拉回去。肌肉<b>只會拉、不會推</b>，所以要成對工作，像拔河的兩隊。', '<b>Glug glug, got it!</b> The biceps bends the arm and the triceps pulls it back. Muscles <b>only pull and never push</b>, so they work in pairs, like two tug-of-war teams.'],
    egg: ['<b>蛋完好無缺！</b>你按著二頭肌讓手往下，肌肉一邊被拉長、一邊出力，像踩煞車。科學家叫它「離心收縮」。', '<b>Not a crack!</b> You held the biceps while the hand went down, so the muscle pulled while it was being stretched, like a brake. Scientists call it an “eccentric contraction”.'],
    spring: ['<b>摘到三顆星星！</b>腳落地時，阿基里斯腱被拉長、存下能量，再像彈弓一樣彈回來，肌肉就不用那麼累。', '<b>All three stars!</b> When your feet land, the Achilles tendon stretches and stores energy, then springs back like a slingshot, so your muscles do not get so tired.'],
    hurdle: ['<b>衝過終點！</b>跑步、跳躍時，阿基里斯腱每一步都在「存能量、還能量」。走路的每一步，全身也有好多肌肉一起合作喔！', '<b>Over the finish line!</b> When you run and jump, your Achilles tendon stores and returns energy with every step. And every single step you walk takes lots of muscles working together!'],
  };
  const CARD = {
    pull: { ico: '🪢', name: ['肌肉只會拉', 'Muscles only pull'], text: ['肌肉縮短時會把骨頭拉過去，可是不會推。想讓手伸回來，要靠另一邊的肌肉來拉。', 'A muscle shortens to pull a bone towards it, but it can never push. To straighten the arm again, a muscle on the other side has to pull.'], how: ['失敗一次', 'Fail once'] },
    pair: { ico: '💪', name: ['二頭肌和三頭肌', 'Biceps and triceps'], text: ['手臂前面的二頭肌把手彎起來，後面的三頭肌把手伸直。一條拉的時候另一條放鬆；兩條一起用力，關節會變穩，但比較花力氣。', 'The biceps at the front bends the arm and the triceps at the back straightens it. When one pulls, the other relaxes; when both pull together the joint gets steadier, but it costs more energy.'], how: ['過第 1 關', 'Clear level 1'] },
    brake: { ico: '🥚', name: ['一邊變長一邊出力', 'Pulling while stretching'], text: ['放下東西時，二頭肌一邊被拉長、一邊出力，像踩煞車。這種「離心收縮」能出的力，比縮短時還大。', 'When you lower something, the biceps pulls while it is being stretched, like a brake. This “eccentric contraction” can make even more force than shortening.'], how: ['過第 2 關', 'Clear level 2'] },
    spring: { ico: '🦵', name: ['阿基里斯腱', 'Achilles tendon'], text: ['全身最粗、最強壯的肌腱，把小腿肌肉接到腳跟。跑跳時它被拉長、存下能量，再彈回來，讓肌肉省力。', 'The thickest, strongest tendon in the body, joining the calf muscles to the heel. When you run and jump it stretches, stores energy and springs back, saving your muscles work.'], how: ['過第 3 關', 'Clear level 3'] },
    step: { ico: '🚶', name: ['走一步，好多肌肉', 'One step, many muscles'], text: ['走一步要動用腳、小腿、大腿、屁股、肚子和背上的許多肌肉一起合作。常聽到「大約 200 條」的說法，不過這是很粗略的數字。', 'One step uses many muscles in your feet, calves, thighs, bottom, tummy and back working together. You often hear “about 200”, but that is only a rough number.'], how: ['過第 4 關', 'Clear level 4'] },
    smile: { ico: '😁', name: ['杜興微笑', 'The Duchenne smile'], text: ['真心的笑會用到嘴角的大顴肌，也會用到眼睛周圍的眼輪匝肌，眼角擠出細紋。禮貌的笑常常只有嘴角在動。', 'A real smile uses the zygomaticus major at the corners of the mouth and the orbicularis oculi around the eyes, which crinkles them. A polite smile often moves only the mouth.'], how: ['拍好真心的笑', 'Take the real-smile photo'] },
    puppy: { ico: '🐶', name: ['狗狗眼', 'Puppy-dog eyes'], text: ['狗狗有一條能抬起眉毛內側的肌肉，讓眼睛看起來又大又無辜；狼的這條肌肉很小、很少見。科學家認為，可能是人類喜歡這種表情，讓狗狗慢慢演化出來。', 'Dogs have a muscle that lifts the inner eyebrow and makes their eyes look big and sad; in wolves this muscle is tiny or missing. Scientists think people liking this look may have helped dogs evolve it.'], how: ['讓小狗被領養', 'Get the puppy adopted'] },
    stapes: { ico: '👂', name: ['最小的肌肉', 'The smallest muscle'], text: ['耳朵裡的鐙骨肌只有幾毫米長，常被說是全身最小的骨骼肌。聲音很大時它會收縮，讓耳朵裡的小骨頭動得少一點，像自動消音器。', 'The stapedius in your ear is only a few millimetres long and is often called the smallest skeletal muscle. When sounds are very loud it tightens so the tiny ear bone moves less, like an automatic volume guard.'], how: ['當完表情偵探', 'Finish the detective test'] },
  };
  // 表情大師
  const MUSCLE = {
    front: { ico: '🤨', name: ['額肌', 'Frontalis'], does: ['抬眉毛', 'raises brows'], col: '#ffd166' },
    corr: { ico: '😠', name: ['皺眉肌', 'Corrugator'], does: ['皺眉頭', 'frowns'], col: '#ff5d7a' },
    eye: { ico: '😊', name: ['眼輪匝肌', 'Orbicularis oculi'], does: ['眼角擠一擠', 'crinkles eyes'], col: '#3ee0a6' },
    zygo: { ico: '🙂', name: ['大顴肌', 'Zygomaticus'], does: ['嘴角往上', 'lifts mouth corners'], col: '#ff9b42' },
    lips: { ico: '😗', name: ['口輪匝肌', 'Orbicularis oris'], does: ['抿嘴巴', 'presses lips'], col: '#c98bff' },
    jaw: { ico: '😮', name: ['張嘴', 'Open jaw'], does: ['下巴往下', 'drops the jaw'], col: '#5cc8ff' },
  };
  const LOOK = {
    real: ['😁', '真心的笑', 'a real smile'], polite: ['🙂', '禮貌的笑', 'a polite smile'], surprise: ['😲', '驚訝', 'surprise'], angry: ['😠', '生氣', 'anger'],
    worried: ['😟', '擔心', 'worry'], sly: ['😏', '壞壞的笑', 'a sneaky grin'], yawn: ['🥱', '打哈欠', 'a yawn'], sleepy: ['😪', '想睡覺', 'sleepiness'],
    puzzled: ['🤨', '疑問', 'puzzlement'], kiss: ['😗', '親親', 'a kiss'], grumpy: ['😒', '不高興', 'grumpiness'], blank: ['😐', '沒有表情', 'no expression'], silly: ['🤪', '鬼臉', 'a funny face'],
  };
  const ORDER = {
    party: { ico: '🎂', story: ['生日派對！你真的好開心，做一個<b>真心的笑</b>。', 'Birthday party! You are really happy, so make a <b>real smile</b>.'], hint: ['提示：嘴角往上，<b>眼角也要擠一擠</b>。', 'Hint: lift the mouth corners and <b>crinkle the eyes too</b>.'] },
    idphoto: { ico: '🪪', story: ['拍證件照，叔叔說「笑一下」，可是你其實好睏。做一個<b>禮貌的微笑</b>就好。', 'ID photo time. The photographer says “Smile!”, but you are really sleepy. Just make a <b>polite smile</b>.'], hint: ['提示：<b>只有嘴角</b>往上。', 'Hint: lift <b>only the mouth corners</b>.'] },
    dino: { ico: '🦖', story: ['博物館的暴龍突然動了！做出<b>驚訝</b>的臉。', 'The T. rex in the museum just moved! Make a <b>surprised</b> face.'], hint: ['提示：<b>眉毛抬高＋嘴巴張開</b>。', 'Hint: <b>raise the brows and open the mouth</b>.'] },
    pudding: { ico: '🍮', story: ['哥哥偷吃了你的布丁！做出<b>生氣</b>的臉。', 'Your brother ate your pudding! Make an <b>angry</b> face.'], hint: ['提示：<b>皺眉頭＋嘴唇抿緊</b>。', 'Hint: <b>frown and press your lips together</b>.'] },
  };
  const ROUND_ICO = ['🎂', '🪪', '🦖', '🍮', '🐶', '🕵️'];
  const ROUND_NAME = [['真心的笑', 'Real smile'], ['禮貌的笑', 'Polite smile'], ['驚訝', 'Surprise'], ['生氣', 'Anger'], ['狗狗眼', 'Puppy eyes'], ['表情偵探', 'Face detective']];

  // ---------- 狀態 ----------
  let cards = load('kidsci-musclepull-cards', []).filter((k) => CARD[k]);
  let cleared = load('kidsci-musclepull-levels', []).filter((i) => Number.isInteger(i) && M.LEVELS[i]);
  let best = load('kidsci-musclepull-stars', {}); if (typeof best !== 'object' || !best) best = {};
  let faceBest = load('kidsci-musclepull-face', {}); if (typeof faceBest !== 'object' || !faceBest) faceBest = {};
  const eg = { lv: 0, s: M.armStart(0), stage: 'ready', held: { bi: false, tri: false, leg: false }, keys: { bi: false, tri: false }, tries: 1, fails: 0, demo: false, auto: false, endT: 0, result: null, stars: 0, fresh: null, showCard: null, acc: 0, lastQ: null, qT: 0, splat: 0, flash: 0, camX: 0, collected: 0 };
  const fx = { r: 0, stage: 'ready', m: {}, cur: {}, t: 0, films: M.FILMS, misses: 0, look: null, flash: 0, dog: M.dogStart(), dogHeld: false, dogAuto: false, q: 0, picked: null, wrong: null, stars: 0, overlay: true };
  M.FACE_MUSCLES.forEach((k) => { fx.m[k] = 0; fx.cur[k] = 0; });
  fx.cur.laom = 0;
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  const unlockedRound = () => { let r = 0; while (r < 5 && faceBest[r]) r++; return r; };
  function unlock(id) {
    if (cards.includes(id)) return false;
    cards.push(id); eg.fresh = id; save('kidsci-musclepull-cards', cards);
    return true;
  }

  // ---------- 聲音（可以關）：低頻的「轟」、爆裂聲，加上噴發時持續的隆隆聲 ----------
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
        // 兩秒的雜訊，循環播放當作隆隆聲的原料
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
    src.buffer = audio.noise; src.loop = true; src.loopStart = Math.random();
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  function pop(freq = 520, gain = 0.16) { tone('sine', freq, freq * 0.35, 0.2, gain); }
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  /** 爆炸：先「啪」的一聲裂開，接著胸口會震的低頻，最後是拖很長的隆隆聲。power 0.3（小砰）到 1（超級大爆炸）。 */
  function boom(power = 1) {
    burst('highpass', 1800, 500, 0.16, 0.5 * power, 0, 0.5);          // 裂開
    tone('sine', 130, 30, 1.1 + power * 1.3, 1.1 * power);              // 低頻衝擊
    tone('triangle', 75, 26, 0.9 + power, 0.6 * power, 0.02);
    burst('lowpass', 900, 70, 1.6 + power * 2.6, 1.0 * power, 0.01);    // 隆隆
    if (power > 0.7) { tone('sine', 62, 24, 2.6, 0.7, 0.28); burst('lowpass', 500, 60, 3.4, 0.6, 0.35); } // 回音
    try { if (!reduce && navigator.vibrate) navigator.vibrate(power > 0.7 ? [220, 60, 160, 60, 320] : power > 0.4 ? [140, 50, 120] : 70); } catch { /* 沒有震動也沒關係 */ }
  }
  /** 持續的隆隆聲：level 0 就慢慢關掉。 */
  function setRoar(level, cutoff = 160, ramp = 0.6) {
    const a = level > 0 ? ac() : audio.ctx; if (!a || !audio.noise) return;
    const t = a.currentTime;
    if (!audio.roar) {
      if (level <= 0) return;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), depth = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'lowpass'; g.gain.value = 0.0001;
      lfo.frequency.value = 5.5; depth.gain.value = 0; lfo.connect(depth).connect(g.gain);
      src.connect(f).connect(g).connect(audio.out); src.start(); lfo.start();
      audio.roar = { src, f, g, lfo, depth };
    }
    const r = audio.roar;
    r.g.gain.cancelScheduledValues(t); r.g.gain.setTargetAtTime(Math.max(0.0001, level), t, ramp / 3);
    r.depth.gain.setTargetAtTime(level * 0.25, t, ramp / 3);
    r.f.frequency.setTargetAtTime(cutoff, t, ramp / 3);
  }
  function stopRoar() { setRoar(0, 100, 0.25); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopRoar(); });
  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小、換位置
  const VIEW = { arm: { x0: -205, x1: 335, y0: -300, y1: 226 }, leg: { x0: -300, x1: 300, y0: -215, y1: 214 }, face: { x0: -275, x1: 275, y0: -266, y1: 262 } };
  const viewKey = () => (tab === 'face' ? 'face' : M.level(eg.lv).kind);
  const view = { ...VIEW.arm };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, VIEW[viewKey()]); fit();
  }
  function world() { const j = shake > 0 ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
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
  /** 飄出來的字：一樣的字合併（重新跳一次），不一樣的字往下錯開，不會疊在一起。 */
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === text);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span');
    el.dataset.t = text; el.textContent = text;
    if (text.length > 7) el.className = 'long';
    el.style.left = `${clamp(sx(x), Math.min(cw / 2, 90), Math.max(cw / 2, cw - 90))}px`;
    el.style.top = `${clamp(sy(y), 70, ch - 60) + live.length * (narrow ? 34 : 44)}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  function clearFloats() { const box = $('#float'); if (box) box.textContent = ''; }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  // ---------- 粒子：果汁、蛋黃、彩帶、星星、愛心、灰塵 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'drop' || p.kind === 'yolk') p.vy += 520 * dt;
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') p.vy += 160 * dt;
      else if (p.kind === 'heart') { p.vy -= 10 * dt; p.vx *= 1 - dt; }
      else if (p.kind === 'dust') { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; p.r += dt * 14; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'drop') { ctx.fillStyle = p.col || `rgba(255,150,40,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'yolk') { ctx.fillStyle = `rgba(255,196,40,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,230,120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'heart') { ctx.globalAlpha = Math.min(1, a * 1.5); heart(p.x, p.y, p.r, p.col || '#ff5d8f'); ctx.globalAlpha = 1; }
      else if (p.kind === 'dust') { ctx.fillStyle = `rgba(214,190,150,${0.5 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function heart(x, y, r, col) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.6, y - r * 1.2, x, y - r * 0.4);
    ctx.bezierCurveTo(x + r * 0.6, y - r * 1.2, x + r * 1.4, y - r * 0.1, x, y + r * 0.9); ctx.fill();
  }
  function confetti(x, y, n = 70) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
    for (let i = 0; i < 20; i++) { const a = rnd(6.28), v = rnd(40, 140); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.7)); }
  }
  function boing(h) { tone('sine', 220 + h * 3, 520 + h * 6, 0.22, 0.12); tone('triangle', 330 + h * 4, 760 + h * 6, 0.18, 0.05, 0.02); }
  function thud(g = 0.3) { tone('sine', 120, 50, 0.25, g); burst('lowpass', 500, 80, 0.2, g * 0.8); }
  function splash() { burst('bandpass', 1600, 400, 0.45, 0.3, 0, 1.2); tone('sine', 600, 200, 0.2, 0.05); }
  function crack() { burst('highpass', 3000, 1400, 0.08, 0.5, 0, 0.6); burst('highpass', 2400, 1200, 0.07, 0.4, 0.06, 0.6); tone('sine', 300, 120, 0.25, 0.1, 0.05); }
  function shutter() { burst('highpass', 4200, 2600, 0.05, 0.35, 0, 0.5); burst('highpass', 3600, 2400, 0.05, 0.3, 0.09, 0.5); }
  function sigh() { tone('sine', 420, 200, 0.6, 0.08); }
  function buzz() { tone('square', 180, 160, 0.35, 0.06); }

  // ---------- 玩法一：肌肉引擎 ----------
  const DT = 1 / 120, GY = 150, CREW = 46;
  const lvNow = () => M.level(eg.lv);
  const isArm = () => lvNow().kind === 'arm';
  const fresh = () => (isArm() ? M.armStart(eg.lv) : M.legStart(eg.lv));
  let act = { bi: 0, tri: 0 };   // 畫面上肌肉用力的程度（慢慢變）
  let spillT = 0;
  function resetRun() {
    Object.assign(eg, { s: fresh(), stage: 'ready', result: null, endT: 0, demo: false, auto: false, acc: 0, lastQ: null, qT: 0, splat: 0, stars: 0, flash: 0, collected: 0 });
    eg.camX = 0; eg.held = { bi: false, tri: false, leg: false }; eg.keys = { bi: false, tri: false };
    parts.length = 0; stopRoar(); act = { bi: 0, tri: 0 }; clearFloats();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || eg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); eg.lv = i; eg.tries = 1; eg.fails = 0; eg.showCard = null; resetRun(); resize(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() {
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function startRun(demo = false) {
    if (eg.stage === 'play') return;
    ac(); if (eg.stage !== 'ready') resetRun();
    eg.demo = !!demo; eg.stage = 'play'; eg.showCard = null; eg.fresh = null;
    tone('sine', 300, 700, 0.35, 0.1); renderPanel(); scrollToGame();
  }
  function retry() { if (eg.stage === 'play') return; eg.tries++; resetRun(); startRun(); }
  function demo() { if (eg.stage === 'play') return; resetRun(); startRun(true); }
  /** 腿：按一下小腿出力 */
  function legPress() {
    if (tab !== 'engine' || isArm() || eg.demo) return;
    if (eg.stage === 'ready') { startRun(); }
    if (eg.stage !== 'play') return;
    ac(); doTap();
  }
  function doTap() {
    const s = eg.s;
    if (s.phase === 'air' && M.toLand(s) > M.LEG.EARLY) { floatText(T('太早了！', 'Too early!'), s.x - eg.camX, -60); tone('sine', 300, 260, 0.08, 0.05); }
    eg.s = M.legTap(s, lvNow());
  }
  function finish() {
    const s = eg.s, lv = lvNow(), r = s.res;
    eg.result = r; eg.endT = 0; stopRoar(); eg.held = { bi: false, tri: false, leg: false }; eg.keys = { bi: false, tri: false };
    if (r === 'ok') {
      eg.stage = 'win'; eg.stars = M.stars(lv, s);
      ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1320, 0.08), 480);
      if (lv.id === 'cup') { confetti(110, -190); floatText(T('咕嚕咕嚕！', 'Glug glug!'), 110, -200); }
      else if (lv.id === 'egg') { confetti(124, 110); floatText(T('完好無缺！', 'Not a crack!'), 124, 60); }
      else if (lv.id === 'spring') { confetti(110, -80); floatText(T('三顆星星！', 'Three stars!'), 0, -120); }
      else { confetti(s.x - eg.camX + 40, 0, 120); floatText(T('衝過終點！', 'Finish!'), 0, -120); }
      if (!eg.demo) {
        if (!cleared.includes(eg.lv)) { cleared.push(eg.lv); save('kidsci-musclepull-levels', cleared); }
        if ((best[eg.lv] || 0) < eg.stars) { best[eg.lv] = eg.stars; save('kidsci-musclepull-stars', best); }
        unlock(['pair', 'brake', 'spring', 'step'][eg.lv]);
      }
    } else {
      eg.stage = 'fail'; eg.fails++;
      if (r === 'face') { const m = { x: 108, y: -172 }; for (let i = 0; i < 46; i++) { const a = rnd(-Math.PI, 0.4), v = rnd(60, 260); puff(m.x + rnd(-8, 8), m.y, Math.cos(a) * v, Math.sin(a) * v, 'drop', rnd(2.5, 5.5), rnd(0.8, 1.6)); } splash(); eg.splat = 1; if (!reduce) shake = 0.3; }
      else if (r === 'spill') { splash(); }
      else if (r === 'crack') { for (let i = 0; i < 26; i++) { const a = rnd(-Math.PI, 0), v = rnd(40, 170); puff(124 + rnd(-6, 6), 128, Math.cos(a) * v, Math.sin(a) * v, i % 3 ? 'yolk' : 'drop', rnd(2, 5), rnd(0.6, 1.2), '#fff7e0'); } crack(); eg.splat = 1; if (!reduce) shake = 0.25; }
      else if (r === 'trip') { thud(0.5); for (let i = 0; i < 20; i++) puff(s.x - eg.camX + rnd(-20, 30), GY - 4, rnd(-60, 120), rnd(-60, -10), 'dust', rnd(4, 9), rnd(0.6, 1.2)); if (!reduce) shake = 0.35; boom(0.25); }
      else if (r === 'tired') sigh();
      else buzz();
      if (!eg.demo) unlock('pull');
    }
    renderPanel();
  }
  function stepEngine(dt) {
    stepParts(dt);
    eg.flash = Math.max(0, eg.flash - dt * 2.5); eg.qT = Math.max(0, eg.qT - dt);
    const lv = lvNow();
    if (eg.stage === 'play') {
      if (lv.kind === 'arm') {
        const inp = eg.demo || eg.auto ? M.armAuto(eg.s, lv) : { bi: eg.held.bi || eg.keys.bi, tri: eg.held.tri || eg.keys.tri };
        eg.acc += dt;
        const j0 = eg.s.juice;
        while (eg.acc >= DT && eg.stage === 'play') {
          eg.acc -= DT;
          eg.s = M.armStep(eg.s, inp, DT, lv);
          if (eg.s.res) { finish(); break; }
        }
        const s = eg.s, on = (s.bi ? 1 : 0) + (s.tri ? 1 : 0);
        if (on) setRoar(0.05 + on * 0.04, 140 + on * 60, 0.3); else setRoar(0, 120, 0.2);
        if (lv.id === 'cup' && s.juice < j0 - 1e-4) {
          const H = hand(s.a), side = s.sl > 0 ? 1 : -1;
          for (let i = 0; i < 3; i++) puff(H.x + 14 + side * 14, H.y - 30, side * rnd(20, 90), rnd(-90, -20), 'drop', rnd(2, 4), rnd(0.6, 1));
          spillT -= dt; if (spillT <= 0) { spillT = 0.5; floatText(T('灑出來了！', 'Spilling!'), 150, -60); burst('bandpass', 1400, 600, 0.2, 0.12, 0, 1.4); }
        }
      } else {
        eg.acc += dt;
        while (eg.acc >= DT && eg.stage === 'play') {
          eg.acc -= DT;
          const b = eg.s;
          if ((eg.demo || eg.auto) && (b.phase === 'stand' || (b.phase === 'air' && M.toLand(b) < 0.03 && b.tap < b.t - 0.2))) eg.s = M.legTap(b, lv);
          const b2 = eg.s;
          eg.s = M.legStep(b2, DT, lv);
          legEvents(b, eg.s, lv);
          if (eg.s.res) { finish(); break; }
        }
      }
    } else if (eg.stage === 'win' || eg.stage === 'fail') {
      eg.endT += dt;
      setRoar(0, 120, 0.2);
      // 跨欄決賽：過了終點還會往前跑一小段
      if (eg.stage === 'win' && lv.id === 'hurdle') eg.s = { ...eg.s, x: eg.s.x + dt * 60 * Math.max(0, 1 - eg.endT / 2) };
    }
    const tb = eg.stage === 'play' && eg.s.bi ? 1 : 0, tt = eg.stage === 'play' && eg.s.tri ? 1 : 0, k = Math.min(1, dt * 10);
    act.bi += (tb - act.bi) * k; act.tri += (tt - act.tri) * k;
    if (lv.id === 'hurdle') { const want = eg.s.x - 70; eg.camX += (want - eg.camX) * Math.min(1, dt * 5); }
    updateEngine();
  }
  /** 腿：一步之間發生了什麼（彈起來、落地、摘到星星、跳過跨欄），給音效和飄字。 */
  function legEvents(b, s, lv) {
    const px = s.x - eg.camX;
    if (s.hops > b.hops) {
      eg.lastQ = s.q; eg.qT = 1.6;
      if (s.q === 'good') { boing(s.apex); eg.flash = 1; floatText(T('彈弓！', 'Slingshot!'), px, -40); for (let i = 0; i < 8; i++) puff(px + rnd(-12, 12), GY, rnd(-60, 60), rnd(-80, -20), 'spark', rnd(1.5, 3), rnd(0.3, 0.6)); }
      else if (s.q === 'late') { thud(0.22); tone('sine', 260, 180, 0.3, 0.06); floatText(T('太晚了，好累…', 'Too late, so tiring…'), px, -40); }
      else if (s.q === 'none') { thud(0.3); floatText(T('腳軟了！', 'Floppy feet!'), px, -40); }
      else if (s.q === 'push') { tone('sine', 200, 420, 0.25, 0.1); }
    }
    if (b.phase === 'air' && s.phase !== 'air') { for (let i = 0; i < 5; i++) puff(px + rnd(-14, 14), GY - 2, rnd(-50, 50), rnd(-30, -5), 'dust', rnd(3, 6), rnd(0.3, 0.6)); tone('sine', 140, 90, 0.08, 0.06); }
    if (b.phase === 'stance' && s.phase === 'stand') { eg.lastQ = 'stop'; eg.qT = 2; floatText(T('停下來了！', 'Stopped!'), px, -40); }
    if (lv.goals && s.got.length > b.got.length) { ding(); eg.collected = s.got.length; const k = s.got[s.got.length - 1]; const ty = towerY(lv.goals[k]); confetti(TOWER_X, ty, 24); floatText(`⭐ ${s.got.length} / ${lv.goals.length}`, TOWER_X, ty); }
    if (lv.course) {
      const mid = b.x0 + M.LEG.D / 2, hh = lv.course[b.tile + 1] || 0;
      if (b.phase === 'air' && b.x < mid && s.x >= mid && hh > 0 && !s.res) { pop(880, 0.07); floatText(T('跳過了！', 'Cleared!'), mid - eg.camX, GY - hh - 40); }
    }
  }

  // ----- 手臂的畫法 -----
  const SH = { x: -14, y: -142 };   // 肩膀
  const HEAD = { x: 63, y: -211, r: 62 };
  const MOUTH = { x: 108, y: -172 };
  const TABLE_Y = 150;
  const hand = (a) => ({ x: M.ARM.L * Math.sin(a), y: M.ARM.L * Math.cos(a) });
  function spindle(p0, p1, w, a, base, hot) {
    const dx = p1.x - p0.x, dy = p1.y - p0.y, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    const mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2;
    ctx.save();
    if (a > 0.05 && !reduce) { ctx.shadowBlur = 16 * a; ctx.shadowColor = '#ff3355'; }
    const g = ctx.createLinearGradient(mx - nx * w, my - ny * w, mx + nx * w, my + ny * w);
    g.addColorStop(0, mixCol(base, hot, a * 0.6)); g.addColorStop(0.5, mixCol(base, hot, a)); g.addColorStop(1, mixCol(base, hot, a * 0.5));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(p0.x, p0.y);
    ctx.quadraticCurveTo(mx + nx * w * 1.35, my + ny * w * 1.35, p1.x, p1.y);
    ctx.quadraticCurveTo(mx - nx * w * 1.35, my - ny * w * 1.35, p0.x, p0.y); ctx.fill();
    ctx.restore();
    // 條紋（骨骼肌在顯微鏡下有一條一條的紋路）
    ctx.strokeStyle = `rgba(120,20,40,${0.25 + a * 0.2})`; ctx.lineWidth = 1;
    for (const k of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.quadraticCurveTo(mx + nx * w * k * 1.2, my + ny * w * k * 1.2, p1.x, p1.y); ctx.stroke(); }
  }
  function mixCol(c0, c1, t) {
    const p = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const a = p(c0), b = p(c1);
    return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * clamp(t, 0, 1))).join(',')})`;
  }
  function capsule(p0, p1, w, fill, stroke) {
    ctx.lineCap = 'round'; ctx.strokeStyle = stroke; ctx.lineWidth = w + 3; ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
    ctx.strokeStyle = fill; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke(); ctx.lineCap = 'butt';
  }
  function pullArrows(p0, p1, a) {
    if (a < 0.2) return;
    const dx = p0.x - p1.x, dy = p0.y - p1.y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    ctx.strokeStyle = `rgba(255,240,180,${a})`; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) {
      const t = ((time * 1.4 + k * 0.5) % 1), cx = mix(p1.x, p0.x, 0.2 + t * 0.6), cy = mix(p1.y, p0.y, 0.2 + t * 0.6);
      ctx.beginPath(); ctx.moveTo(cx - ux * 7 + nx * 7, cy - uy * 7 + ny * 7); ctx.lineTo(cx, cy); ctx.lineTo(cx - ux * 7 - nx * 7, cy - uy * 7 - ny * 7); ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }
  function drawRoom() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#ffd7b0'); g.addColorStop(1, '#f2b98e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let x = -400; x < 500; x += 44) ctx.fillRect(x, -400, 18, 800);
    // 窗戶
    ctx.fillStyle = '#7fc8f0'; rrect(200, -292, 110, 86, 10); ctx.fill();
    ctx.fillStyle = '#fff6'; ctx.beginPath(); ctx.arc(282, -268, 12, 0, 7); ctx.fill();
    ctx.fillStyle = '#9fe3b4'; ctx.beginPath(); ctx.ellipse(232, -206, 46, 16, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; rrect(200, -292, 110, 86, 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(255, -292); ctx.lineTo(255, -206); ctx.stroke();
    // 桌子
    ctx.fillStyle = '#b5713f'; ctx.fillRect(10, TABLE_Y, 340, 14); ctx.fillStyle = '#8c5129'; ctx.fillRect(10, TABLE_Y + 14, 340, 8); ctx.fillRect(300, TABLE_Y + 20, 14, 120);
    ctx.fillStyle = '#e85d5d'; ctx.fillRect(10, TABLE_Y - 2, 340, 4);
  }
  function drawKid(lv, s) {
    // 身體
    ctx.fillStyle = '#4aa3df';
    ctx.beginPath(); ctx.moveTo(-120, -150); ctx.quadraticCurveTo(-30, -178, 26, -150); ctx.lineTo(44, 260); ctx.lineTo(-170, 260); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3b8bc4'; ctx.beginPath(); ctx.moveTo(-60, -40); ctx.lineTo(10, -60); ctx.lineTo(30, 260); ctx.lineTo(-40, 260); ctx.fill();
    // 脖子和頭
    ctx.fillStyle = '#efb48a'; ctx.fillRect(22, -170, 30, 34);
    ctx.fillStyle = '#f5c39c'; ctx.beginPath(); ctx.arc(HEAD.x, HEAD.y, HEAD.r, 0, 7); ctx.fill();
    ctx.fillStyle = '#f5c39c'; ctx.beginPath(); ctx.ellipse(HEAD.x + 58, HEAD.y + 12, 10, 14, 0, 0, 7); ctx.fill(); // 鼻子
    ctx.fillStyle = '#3b2418'; ctx.beginPath(); ctx.arc(HEAD.x - 6, HEAD.y - 8, HEAD.r + 2, Math.PI * 0.95, Math.PI * 1.95); ctx.quadraticCurveTo(HEAD.x + 30, HEAD.y - 40, HEAD.x - 30, HEAD.y - 30); ctx.fill();
    ctx.fillStyle = '#efb48a'; ctx.beginPath(); ctx.ellipse(HEAD.x - 14, HEAD.y + 4, 11, 15, 0, 0, 7); ctx.fill(); // 耳朵
    ctx.fillStyle = '#f59a8a88'; ctx.beginPath(); ctx.ellipse(HEAD.x + 30, HEAD.y + 18, 13, 8, 0, 0, 7); ctx.fill();
    const H = hand(s.a), near = Math.hypot(H.x + 14 - MOUTH.x, H.y - 30 - MOUTH.y);
    const won = eg.stage === 'win', facefail = eg.stage === 'fail' && eg.result === 'face';
    // 眼睛
    const ex = HEAD.x + 32, ey = HEAD.y - 14;
    if (facefail) { ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ex - 6, ey - 6); ctx.lineTo(ex + 6, ey + 6); ctx.moveTo(ex + 6, ey - 6); ctx.lineTo(ex - 6, ey + 6); ctx.stroke(); }
    else if (won) { ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ex, ey + 3, 7, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    else { ctx.fillStyle = '#2a1a12'; ctx.beginPath(); ctx.ellipse(ex, ey, 5, Math.abs(Math.sin(time * 0.7)) > 0.03 ? 7 : 1, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + 2, ey - 2, 1.6, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#3b2418'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ex - 9, ey - 14 - (eg.stage === 'play' && near < 40 ? 4 : 0)); ctx.lineTo(ex + 8, ey - 16); ctx.stroke();
    // 嘴巴
    ctx.fillStyle = '#9b3a3a';
    if (lv.id === 'cup' && (near < 46 || won)) { ctx.beginPath(); ctx.ellipse(MOUTH.x - 4, MOUTH.y, 7, 9 + (won ? Math.sin(time * 10) * 2 : 0), 0, 0, 7); ctx.fill(); }
    else if (facefail || (eg.stage === 'fail' && eg.result === 'crack')) { ctx.beginPath(); ctx.ellipse(MOUTH.x - 4, MOUTH.y, 8, 6, 0, 0, 7); ctx.fill(); }
    else { ctx.strokeStyle = '#9b3a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(MOUTH.x - 10, MOUTH.y - 8, 10, Math.PI * 0.15, Math.PI * 0.6); ctx.stroke(); }
    if (eg.splat && facefail) { ctx.fillStyle = 'rgba(255,150,40,.75)'; for (const [dx, dy, r] of [[30, -40, 16], [44, -8, 12], [10, -60, 10], [52, 18, 9]]) { ctx.beginPath(); ctx.arc(HEAD.x + dx, HEAD.y + dy, r, 0, 7); ctx.fill(); ctx.fillRect(HEAD.x + dx - 2, HEAD.y + dy, 4, 14 + 10 * Math.min(1, eg.endT)); } }
  }
  function drawArm(lv, s) {
    const a = s.a, E = { x: 0, y: 0 }, H = hand(a);
    const ul = Math.hypot(SH.x, SH.y), u = { x: SH.x / ul, y: SH.y / ul }, n = { x: -u.y, y: u.x }; // n：上臂的前面（臉那一邊）
    const f = { x: Math.sin(a), y: Math.cos(a) }, gdir = { x: Math.cos(a), y: -Math.sin(a) };
    const P = (o, ...v) => v.reduce((p, [d, k]) => ({ x: p.x + d.x * k, y: p.y + d.y * k }), o);
    // 皮膚（半透明，看得到裡面）
    capsule(SH, E, 66, 'rgba(245,195,156,.55)', 'rgba(160,100,70,.55)');
    capsule(E, H, 42, 'rgba(245,195,156,.55)', 'rgba(160,100,70,.55)');
    // 骨頭
    capsule(P(SH, [u, -6]), P(E, [u, 4]), 12, '#f4efe2', '#c9bfa8');
    ctx.fillStyle = '#f4efe2'; ctx.beginPath(); ctx.arc(E.x, E.y, 11, 0, 7); ctx.fill();
    capsule(P(E, [f, -12]), P(H, [f, -10]), 8, '#f4efe2', '#c9bfa8');
    capsule(P(E, [f, 4], [gdir, 6]), P(H, [f, -10], [gdir, 4]), 6, '#ece5d4', '#c9bfa8');
    // 三頭肌（後面）
    const T0 = P(SH, [n, -15], [u, -12]), T1 = P(E, [n, -18], [u, 34]), Po = P(E, [f, -13], [gdir, -7]);
    const B0 = P(SH, [n, 13], [u, -14]), B1 = P(E, [n, 17], [u, 38]), Pb = P(E, [f, 30], [gdir, 8]);
    const bShort = clamp(1 - Math.hypot(B0.x - Pb.x, B0.y - Pb.y) / 175, 0, 0.5), tShort = clamp(1 - Math.hypot(T0.x - Po.x, T0.y - Po.y) / 132, 0, 0.5);
    ctx.strokeStyle = '#f7f1e3'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(T1.x, T1.y); ctx.lineTo(Po.x, Po.y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(B1.x, B1.y); ctx.lineTo(Pb.x, Pb.y); ctx.stroke(); ctx.lineCap = 'butt';
    spindle(T0, T1, 14 + act.tri * 6 + tShort * 16, act.tri, '#e0707f', '#ff2d4f');
    spindle(B0, B1, 14 + act.bi * 7 + bShort * 18, act.bi, '#e0707f', '#ff2d4f');
    pullArrows(B0, B1, act.bi); pullArrows(T0, T1, act.tri);
    // 拿的東西
    if (lv.id === 'cup') drawCup(H, s);
    else drawEggInHand(H, s);
    // 手
    ctx.fillStyle = '#f5c39c'; ctx.strokeStyle = '#c98a62'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(H.x - 2, H.y, 13, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#c98a62'; ctx.lineWidth = 1.5; for (const dy of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(H.x + 2, H.y + dy); ctx.lineTo(H.x + 8, H.y + dy); ctx.stroke(); }
    // 標籤
    const bm = { x: (B0.x + B1.x) / 2 + n.x * 72, y: (B0.y + B1.y) / 2 + n.y * 72 - 20 }, tm = { x: (T0.x + T1.x) / 2 - n.x * 74, y: (T0.y + T1.y) / 2 - n.y * 74 };
    const sz = narrow ? 12 : 14;
    // 窄畫面時三頭肌的字不要躲到左邊的體力／果汁表後面
    const tl = act.tri > 0.5 ? T('三頭肌 拉！', 'Triceps pull!') : T('三頭肌', 'Triceps');
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `800 ${sz}px ${FONT}`; const tw = ctx.measureText(tl).width; ctx.restore();
    tm.x = Math.max(tm.x, wx(10 + (narrow ? 70 : 88) + 10 + tw / 2));
    label(act.bi > 0.5 ? T('二頭肌 拉！', 'Biceps pull!') : T('二頭肌', 'Biceps'), bm.x, bm.y, { size: sz, color: act.bi > 0.5 ? '#ffe066' : '#ffffff' });
    label(tl, tm.x, tm.y, { size: sz, color: act.tri > 0.5 ? '#ffe066' : '#ffffff' });
  }
  function drawCup(H, s) {
    const cx = H.x + 16, top = H.y - 32, bot = H.y + 24, w = 17;
    ctx.save(); ctx.beginPath(); ctx.moveTo(cx - w, top); ctx.lineTo(cx - w + 3, bot); ctx.lineTo(cx + w - 3, bot); ctx.lineTo(cx + w, top); ctx.closePath(); ctx.clip();
    const lvl = bot - (bot - top) * 0.84 * s.juice, ang = clamp(s.sl * 0.5, -0.8, 0.8), tn = Math.tan(ang) * w;
    const jg = ctx.createLinearGradient(0, top, 0, bot); jg.addColorStop(0, '#ffb347'); jg.addColorStop(1, '#ff7b1c');
    ctx.fillStyle = jg; ctx.beginPath(); ctx.moveTo(cx - w - 2, lvl + tn); ctx.lineTo(cx + w + 2, lvl - tn); ctx.lineTo(cx + w, bot + 2); ctx.lineTo(cx - w, bot + 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,200,.6)'; ctx.fillRect(cx - w, Math.min(lvl + tn, lvl - tn) - 1, w * 2, 2);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx - w, top); ctx.lineTo(cx - w + 3, bot); ctx.lineTo(cx + w - 3, bot); ctx.lineTo(cx + w, top); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(cx + w - 7, top + 4, 3, bot - top - 10);
    ctx.strokeStyle = '#5be28a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + 4, top + 8); ctx.lineTo(cx + 9, top - 18); ctx.lineTo(cx + 2, top - 26); ctx.stroke(); // 吸管
  }
  function drawEggInHand(H, s) {
    if (eg.stage === 'fail' && eg.result === 'crack') return;
    if (eg.stage === 'win') return;
    egg(H.x + 13, H.y - 15, 0);
  }
  function egg(x, y, crackK) {
    const g = ctx.createRadialGradient(x - 4, y - 6, 2, x, y, 18); g.addColorStop(0, '#fffdf6'); g.addColorStop(1, '#f1dcbc');
    ctx.fillStyle = g; ctx.strokeStyle = '#c9a77c'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, 12, 15, 0, 0, 7); ctx.fill(); ctx.stroke();
  }
  function drawNest(lv) {
    if (lv.id !== 'egg') return;
    const x = 126, y = TABLE_Y;
    if (eg.stage !== 'win' && !(eg.stage === 'fail' && eg.result === 'crack')) {
      ctx.setLineDash([6, 5]); ctx.strokeStyle = `rgba(90,230,140,${0.6 + 0.3 * Math.sin(time * 4)})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, y - 12, 34, 22, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    if (eg.stage === 'win') egg(x, y - 22, 0);
    if (eg.stage === 'fail' && eg.result === 'crack') {
      ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.ellipse(x, y - 10, 26, 7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffc428'; ctx.beginPath(); ctx.arc(x + 2, y - 11, 8, 0, 7); ctx.fill();
      ctx.fillStyle = '#f1dcbc'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + d * 10, y - 12); ctx.lineTo(x + d * 22, y - 30); ctx.lineTo(x + d * 16, y - 26); ctx.lineTo(x + d * 24, y - 14); ctx.fill(); }
    }
    ctx.fillStyle = '#a8743a'; ctx.beginPath(); ctx.ellipse(x, y - 6, 32, 10, 0, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#7a4f22'; ctx.lineWidth = 2; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(x + k * 9 - 6, y - 10); ctx.lineTo(x + k * 9 + 6, y - 2); ctx.stroke(); }
  }
  function drawArmScene() {
    const lv = lvNow(), s = eg.s;
    drawRoom();
    drawKid(lv, s);
    drawNest(lv);
    // 目標
    if (lv.id === 'cup' && eg.stage !== 'win') {
      const there = M.armReady(s);
      ctx.setLineDash([6, 5]); ctx.strokeStyle = there ? '#5be28a' : 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(MOUTH.x, MOUTH.y, 26, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      if (s.hold > 0) { ctx.strokeStyle = '#5be28a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(MOUTH.x, MOUTH.y, 32, -Math.PI / 2, -Math.PI / 2 + 6.283 * s.hold / M.ARM.HOLD); ctx.stroke(); }
    }
    drawArm(lv, s);
    drawParts();
    if (lv.id === 'cup' && eg.stage !== 'win') label(T('👄 送到這裡', '👄 Bring it here'), MOUTH.x + 92, MOUTH.y - 6, { size: narrow ? 12 : 14, color: '#fff3d6' });
    if (lv.id === 'egg' && eg.stage !== 'win') label(T('🪺 輕輕放這裡', '🪺 Gently here'), 214, TABLE_Y - 40, { size: narrow ? 12 : 14, color: '#fff3d6' });
    topTitle();
    armGauges(lv, s);
    if (eg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「▶ 開始」', 'Press “▶ Start”'), 0, 80, { size: narrow ? 15 : 18, color: `rgba(255,255,255,${0.6 + 0.4 * k})` }); }
  }
  function topTitle() {
    const lv = lvNow();
    label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${eg.lv + 1} 關：`, `Level ${eg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, 0, wy(18), { size: narrow ? 13.5 : 15 });
    label(T(`第 ${eg.tries} 次挑戰`, `Try ${eg.tries}`), 0, wy(38), { size: 12.5, color: '#fff3d6' });
  }
  function bar(x, y, w, h, f, col, bg = '#0b1626') {
    ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = col; ctx.fillRect(x, y + h - clamp(f, 0, 1) * h, w, clamp(f, 0, 1) * h);
  }
  function hudBox(x, y, w, h) { ctx.fillStyle = 'rgba(7,14,28,.72)'; rrect(x, y, w, h, 12); ctx.fill(); }
  function armGauges(lv, s) {
    screen();
    const h = clamp(ch * 0.3, 80, 170), x0 = 10, y0 = 52, w = narrow ? 70 : 88, b1 = narrow ? 10 : 12, b2 = narrow ? 44 : 54, bw = narrow ? 16 : 22, by = y0 + 26;
    hudBox(x0, y0, w, h + 52);
    const ef = s.E / lv.stamina;
    bar(x0 + b1, by, bw, h, ef, ef > 0.3 ? '#ffd34d' : '#ff6b5a');
    let f2, c2, t2, v2;
    if (lv.id === 'cup') { f2 = s.juice; c2 = s.juice > 0.75 ? '#ffa24f' : '#ff6b5a'; t2 = T('果汁', 'Juice'); v2 = `${Math.round(s.juice * 100)}`; }
    else {
      const v = Math.abs(s.w), vmax = 3.2; f2 = v / vmax;
      ctx.fillStyle = '#0b1626'; ctx.fillRect(x0 + b2, by, bw, h);
      ctx.fillStyle = 'rgba(80,220,120,.35)'; ctx.fillRect(x0 + b2, by + h - (M.ARM.SET_V / vmax) * h, bw, (M.ARM.SET_V / vmax) * h);
      c2 = v <= M.ARM.SET_V ? '#5be28a' : '#ff6b5a'; t2 = T('速度', 'Speed'); v2 = v <= M.ARM.SET_V ? '👍' : '⚠️';
    }
    if (lv.id === 'cup') bar(x0 + b2, by, bw, h, f2, c2); else { ctx.fillStyle = c2; ctx.fillRect(x0 + b2, by + h - clamp(f2, 0, 1) * h, bw, clamp(f2, 0, 1) * h); }
    ctx.font = `800 ${narrow ? 13 : 15}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const c1x = x0 + b1 + bw / 2, c2x = x0 + b2 + bw / 2;
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(`${Math.ceil(s.E)}`, c1x, y0 + 13);
    ctx.fillStyle = '#fff'; ctx.fillText(v2, c2x, y0 + 13);
    ctx.font = `700 ${narrow ? 11 : 12}px ${FONT}`; ctx.fillStyle = '#c6d3e0';
    ctx.fillText(T('體力', 'Energy'), c1x, by + h + 14); ctx.fillText(t2, c2x, by + h + 14);
    world();
  }

  // ----- 腿的畫法 -----
  const TOWER_X = 112;
  const towerY = (h) => GY - 16 - h * 2.3;
  function legPose(s) {
    // c：膝蓋和腳踝彎下去多少（0～1）
    let c = 0, heel = 0;
    if (s.phase === 'stance') {
      if (s.decided === 'good') { const k = clamp(s.ts / M.LEG.STANCE, 0, 1); c = Math.sin(k * Math.PI) * 0.9; heel = c * 0.5; }
      else { const k = clamp(s.ts / (M.LEG.STANCE * 0.6), 0, 1); c = k * (s.ts > M.LEG.STANCE ? 1.2 : 1); heel = c; }
    } else if (s.phase === 'stand') c = 0.25 + 0.05 * Math.sin(time * 3);
    else if (s.phase === 'air') c = 0.1 + 0.25 * clamp(1 - Math.abs(s.vy) / 300, 0, 1);
    return { c, heel };
  }
  function limb(a, b, len1, len2, bend) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.min(len1 + len2 - 0.01, Math.hypot(dx, dy));
    const ang = Math.atan2(dy, dx), cosA = clamp((len1 * len1 + d * d - len2 * len2) / (2 * len1 * d), -1, 1), A = Math.acos(cosA) * bend;
    return { x: a.x + Math.cos(ang - A) * len1, y: a.y + Math.sin(ang - A) * len1 };
  }
  function drawRunner(px, py, s, fall = 0) {
    const { c, heel } = legPose(s);
    ctx.save(); ctx.translate(px, py);
    if (fall) { ctx.translate(20 * fall, 0); ctx.rotate(fall * 1.35); }
    const ankle = { x: -3, y: -12 + heel * 4 }, hip = { x: -4, y: -64 + c * 22 };
    const knee = limb(hip, ankle, 34, 34, 1);
    const sh = { x: hip.x + 6, y: hip.y - 44 }, head = { x: sh.x + 6, y: sh.y - 22 };
    const swing = s.phase === 'air' ? -1.2 + clamp(s.vy / 400, -0.6, 0.8) : 0.3 + c * 0.5;
    const elbow = { x: sh.x + Math.sin(swing) * 22, y: sh.y + Math.cos(swing) * 22 }, wrist = { x: elbow.x + Math.sin(swing - 1.2) * 20, y: elbow.y + Math.cos(swing - 1.2) * 20 };
    // 後面的手
    ctx.strokeStyle = '#e0a57c'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(sh.x - (elbow.x - sh.x), elbow.y); ctx.lineTo(sh.x - (wrist.x - sh.x), wrist.y); ctx.stroke();
    // 腿
    ctx.strokeStyle = '#f5c39c'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(hip.x, hip.y); ctx.lineTo(knee.x, knee.y); ctx.lineTo(ankle.x, ankle.y); ctx.stroke();
    // 小腿肌肉和阿基里斯腱
    const kx = (knee.x + ankle.x) / 2, ky = (knee.y + ankle.y) / 2;
    ctx.fillStyle = eg.flash > 0 ? mixCol('#e0556b', '#ffd34d', eg.flash) : '#e0556b'; ctx.beginPath(); ctx.ellipse(kx - 6, ky - 6, 5, 11, Math.atan2(ankle.x - knee.x, knee.y - ankle.y), 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff4d8'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(kx - 7, ky + 4); ctx.lineTo(ankle.x - 7, ankle.y + 4); ctx.stroke();
    // 鞋子
    ctx.fillStyle = '#4cc9f0'; rrect(-12, -8 + heel * 2, 30, 9, 4); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(-12, -1 + heel * 2, 30, 2);
    // 身體
    ctx.fillStyle = '#2b4c7e'; rrect(hip.x - 11, hip.y - 8, 22, 18, 5); ctx.fill();
    ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.moveTo(hip.x - 11, hip.y); ctx.lineTo(sh.x - 12, sh.y - 2); ctx.quadraticCurveTo(sh.x + 2, sh.y - 8, sh.x + 13, sh.y); ctx.lineTo(hip.x + 11, hip.y); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `800 11px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('55', (hip.x + sh.x) / 2, (hip.y + sh.y) / 2);
    // 頭
    ctx.fillStyle = '#f5c39c'; ctx.beginPath(); ctx.arc(head.x, head.y, 15, 0, 7); ctx.fill();
    ctx.fillStyle = '#3b2418'; ctx.beginPath(); ctx.arc(head.x - 2, head.y - 3, 16, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.fillStyle = '#ff5d5d'; ctx.fillRect(head.x - 15, head.y - 8, 30, 4);
    const tired = eg.lastQ === 'late' && eg.qT > 0, hurt = eg.stage === 'fail';
    ctx.fillStyle = '#2a1a12'; if (hurt) { ctx.font = `800 10px ${FONT}`; ctx.fillText('×', head.x + 8, head.y + 1); } else { ctx.beginPath(); ctx.arc(head.x + 8, head.y + 1, 2, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#9b3a3a'; ctx.lineWidth = 2; ctx.beginPath();
    if (tired || hurt) ctx.arc(head.x + 8, head.y + 10, 4, Math.PI * 1.1, Math.PI * 1.9); else ctx.arc(head.x + 7, head.y + 6, 4, Math.PI * 0.1, Math.PI * 0.8);
    ctx.stroke();
    if (tired && !reduce) { ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.ellipse(head.x - 12, head.y - 2 + (time * 30) % 10, 2.5, 4, 0, 0, 7); ctx.fill(); }
    // 前面的手
    ctx.strokeStyle = '#f5c39c'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(elbow.x, elbow.y); ctx.lineTo(wrist.x, wrist.y); ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.restore();
  }
  function drawTrack(lv) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#4f86c6'); g.addColorStop(0.6, '#a5d2ee'); g.addColorStop(1, '#f5e2c4');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    const cx = lv.course ? eg.camX : 0;
    // 看台和觀眾
    const off = -((cx * 0.35) % 60);
    ctx.fillStyle = '#5b6b8a'; ctx.fillRect(-400, GY - 120, 800, 70);
    ctx.fillStyle = '#4a5878'; for (let r = 0; r < 3; r++) ctx.fillRect(-400, GY - 120 + r * 23, 800, 3);
    const cols = ['#ff8a3d', '#ffd34d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff', '#c98bff'];
    const cheer = eg.flash > 0 || eg.stage === 'win';
    for (let r = 0; r < 3; r++) for (let i = -8; i < 9; i++) {
      const x = off + i * 46 + r * 15, y = GY - 106 + r * 23 - (cheer ? Math.abs(Math.sin(time * 9 + i * 1.7 + r)) * 5 : 0);
      ctx.fillStyle = cols[(i + 20 + r * 3) % cols.length]; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
    }
    // 跑道
    ctx.fillStyle = '#c8553d'; ctx.fillRect(-400, GY - 50, 800, 400);
    ctx.fillStyle = '#d96a4f'; ctx.fillRect(-400, GY - 50, 800, 6);
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; for (const y of [GY - 18, GY + 22]) { ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(400, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let i = -6; i < 7; i++) ctx.fillRect(-((cx) % 120) + i * 120 - 30, GY + 40, 60, 6);
  }
  function drawHurdles(lv) {
    const D = M.LEG.D;
    for (let j = 1; j < lv.course.length; j++) {
      const h = lv.course[j]; if (!h) continue;
      const x = j * D - D / 2 - eg.camX; if (x < -360 || x > 360) continue;
      const hit = eg.stage === 'fail' && eg.result === 'trip' && eg.s.hurdle === j;
      ctx.save(); ctx.translate(x, GY); if (hit) ctx.rotate(Math.min(1.3, eg.endT * 4));
      ctx.fillStyle = '#e8e8ea'; ctx.fillRect(-14, -h, 4, h); ctx.fillRect(10, -h, 4, h);
      for (let k = 0; k < 4; k++) { ctx.fillStyle = k % 2 ? '#ffffff' : '#e63946'; ctx.fillRect(-18 + k * 9, -h - 2, 9, 8); }
      ctx.restore();
      if (x > -300 && x < 300) label(`${h}`, x, GY - h - 16, { size: 11, color: '#ffe9e9' });
    }
    const fx0 = (lv.course.length - 1) * D - eg.camX;
    if (fx0 < 360) {
      for (let k = 0; k < 10; k++) { ctx.fillStyle = k % 2 ? '#111' : '#fff'; ctx.fillRect(fx0 - 4, GY - 50 + k * 10, 8, 10); }
      ctx.fillStyle = '#2a2e38'; ctx.fillRect(fx0 - 40, GY - 150, 4, 150); ctx.fillRect(fx0 + 36, GY - 150, 4, 150);
      ctx.fillStyle = '#ffd34d'; rrect(fx0 - 46, GY - 168, 92, 24, 6); ctx.fill();
      label(T('終點', 'FINISH'), fx0, GY - 156, { size: 13, color: '#2a1a06', outline: 'rgba(255,255,255,.6)' });
      if (eg.stage !== 'win') { ctx.strokeStyle = '#ff5d8f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx0 - 38, GY - 70); ctx.lineTo(fx0 + 38, GY - 70); ctx.stroke(); }
    }
  }
  function drawTower(lv, s) {
    const top = towerY(115);
    ctx.fillStyle = '#7d5b4a'; ctx.fillRect(TOWER_X - 9, top, 18, GY - top);
    ctx.fillStyle = '#fff3d6'; ctx.fillRect(TOWER_X - 4, top + 10, 8, GY - top - 14);
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(TOWER_X, top - 8, 14, Math.PI, 0); ctx.lineTo(TOWER_X + 14, top); ctx.lineTo(TOWER_X - 14, top); ctx.fill(); // 鈴
    lv.goals.forEach((h, k) => {
      const y = towerY(h), got = s.got.includes(k);
      ctx.save(); ctx.translate(TOWER_X + 24, y); if (got && !reduce) ctx.rotate(Math.sin(time * 3 + k) * 0.2);
      ctx.font = `${got ? 22 : 18}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = got ? 1 : 0.55; ctx.fillText('⭐', 0, 0); ctx.globalAlpha = 1; ctx.restore();
      ctx.strokeStyle = got ? '#ffd34d' : 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(TOWER_X - 9, y); ctx.lineTo(TOWER_X + 9, y); ctx.stroke();
    });
    // 小塊跟著跳的高度往上
    const h = s.phase === 'air' ? s.y : 0, py = towerY(h);
    ctx.fillStyle = '#ff5d5d'; rrect(TOWER_X - 11, py - 6, 22, 12, 4); ctx.fill();
    if (s.phase === 'air' || eg.qT > 0) { ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(14, GY - s.y); ctx.lineTo(TOWER_X - 12, py); ctx.stroke(); ctx.setLineDash([]); }
  }
  function drawLegScene() {
    const lv = lvNow(), s = eg.s;
    drawTrack(lv);
    if (lv.course) drawHurdles(lv); else drawTower(lv, s);
    const px = s.x - eg.camX, py = GY - s.y;
    // 影子
    ctx.fillStyle = `rgba(0,0,0,${0.25 - Math.min(0.18, s.y / 600)})`; ctx.beginPath(); ctx.ellipse(px + 2, GY + 1, 18 - Math.min(8, s.y / 15), 4, 0, 0, 7); ctx.fill();
    // 時機圈：快落地時縮到腳下
    if (eg.stage === 'play') {
      const tl = M.toLand(s);
      if (s.phase === 'air' && tl < 0.5 && s.vy < 0) { const inWin = tl <= M.LEG.EARLY; ctx.strokeStyle = inWin ? '#ffd34d' : 'rgba(255,255,255,.75)'; ctx.lineWidth = inWin ? 5 : 3; ctx.beginPath(); ctx.ellipse(px + 2, GY, 16 + tl * 150, 5 + tl * 40, 0, 0, 7); ctx.stroke(); }
      if (s.phase === 'stance' && !s.decided && s.ts <= M.LEG.LATE) { ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(px + 2, GY, 18, 6, 0, 0, 7); ctx.stroke(); label(T('按！', 'NOW!'), px, GY + 24, { size: 15, color: '#ffe066' }); }
    }
    const fall = eg.stage === 'fail' && (eg.result === 'trip' || eg.result === 'tired') ? Math.min(1, eg.endT * 3) * (eg.result === 'trip' ? 1 : 0.5) : 0;
    drawRunner(px, eg.result === 'trip' && eg.stage === 'fail' ? Math.min(GY, py + eg.endT * 300) : py, s, fall);
    drawParts();
    topTitle();
    legHud(lv, s);
    if (eg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「▶ 開始」', 'Press “▶ Start”'), 0, 40, { size: narrow ? 15 : 18, color: `rgba(255,255,255,${0.6 + 0.4 * k})` }); }
  }
  function legHud(lv, s) {
    screen();
    const h = clamp(ch * 0.3, 80, 170), x0 = 10, y0 = 52, w = narrow ? 40 : 50, bw = narrow ? 16 : 22, by = y0 + 26;
    hudBox(x0, y0, w, h + 52);
    const ef = s.E / lv.stamina;
    bar(x0 + (w - bw) / 2, by, bw, h, ef, ef > 0.3 ? '#ffd34d' : '#ff6b5a');
    ctx.font = `800 ${narrow ? 13 : 15}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffe9a8'; ctx.fillText(`${Math.ceil(s.E)}`, x0 + w / 2, y0 + 13);
    ctx.font = `700 ${narrow ? 11 : 12}px ${FONT}`; ctx.fillStyle = '#c6d3e0'; ctx.fillText(T('體力', 'Energy'), x0 + w / 2, by + h + 14);
    // 跨欄：右邊的高度表，畫出下一個跨欄要多高
    if (lv.course) {
      const rx = cw - (narrow ? 50 : 62), rw = narrow ? 40 : 52, hmax = 120;
      hudBox(rx, y0, rw, h + 52);
      const bx = rx + (rw - bw) / 2;
      ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, by, bw, h);
      const now = s.phase === 'air' ? s.y : 0;
      ctx.fillStyle = '#94dfe1'; ctx.fillRect(bx, by + h - (now / hmax) * h, bw, (now / hmax) * h);
      if (s.apex > 0) { const ay = by + h - (s.apex / hmax) * h; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(bx - 6, ay - 5); ctx.lineTo(bx, ay); ctx.lineTo(bx - 6, ay + 5); ctx.fill(); }
      let nh = 0, nk = 0; for (let j = s.tile + 1; j < lv.course.length; j++) if (lv.course[j]) { nh = lv.course[j]; nk = j - s.tile; break; }
      if (nh) { const hy = by + h - (nh / hmax) * h; ctx.fillStyle = nk === 1 ? '#ff5d5d' : '#ffb27a'; ctx.fillRect(bx - 4, hy - 1.5, bw + 8, 3); }
      ctx.font = `800 ${narrow ? 13 : 15}px ${FONT}`; ctx.fillStyle = '#fff'; ctx.fillText(nh ? `🚧${nh}` : '🏁', rx + rw / 2, y0 + 13);
      ctx.font = `700 ${narrow ? 10.5 : 12}px ${FONT}`; ctx.fillStyle = '#c6d3e0'; ctx.fillText(T('高度', 'Height'), rx + rw / 2, by + h + 14);
    }
    // 放大鏡：阿基里斯腱
    const R = narrow ? 44 : 58, cx = (narrow ? 12 : 16) + R + (narrow ? 40 : 50), cy = ch - R - 12;
    if (ch > 230) {
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = '#16263af0'; ctx.fill(); ctx.clip();
      const { c } = legPose(s), good = (s.phase === 'stance' && s.decided === 'good') || eg.flash > 0.3, k = R / 58;
      const knee = { x: cx - 4 * k, y: cy - 62 * k }, heelX = cx - 12 * k, heelY = cy + 26 * k + c * 6 * k;
      ctx.fillStyle = '#f5c39c'; ctx.fillRect(cx - 4 * k, cy - 70 * k, 22 * k, 90 * k);
      ctx.fillStyle = good ? '#ff5d7a' : '#d9707f'; ctx.beginPath(); ctx.ellipse(cx - 10 * k, cy - 34 * k + c * 4 * k, 13 * k, 30 * k - c * 4 * k, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(120,20,40,.35)'; ctx.lineWidth = 1; for (const o of [-5, 0, 5]) { ctx.beginPath(); ctx.moveTo(cx - 10 * k + o * k, cy - 60 * k); ctx.lineTo(cx - 10 * k + o * k, cy - 8 * k); ctx.stroke(); }
      // 腱：一條彈簧，被拉長就變長、變亮
      const y1 = cy - 6 * k + c * 3 * k, y2 = heelY - 4 * k, coils = 6;
      ctx.strokeStyle = good ? '#ffd34d' : s.phase === 'stance' && c > 0.8 ? '#9aa4b2' : '#fff4d8'; ctx.lineWidth = 3 * k;
      if (good && !reduce) { ctx.shadowBlur = 12; ctx.shadowColor = '#ffd34d'; }
      ctx.beginPath(); ctx.moveTo(heelX + 2 * k, y1); for (let i = 1; i <= coils * 2; i++) ctx.lineTo(heelX + (i % 2 ? -5 : 7) * k, mix(y1, y2, i / (coils * 2))); ctx.lineTo(heelX + 1 * k, y2); ctx.stroke(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#f4efe2'; ctx.beginPath(); ctx.ellipse(heelX + 2 * k, heelY, 9 * k, 7 * k, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#4cc9f0'; ctx.beginPath(); ctx.moveTo(heelX - 8 * k, heelY + 6 * k); ctx.lineTo(cx + 46 * k, cy + 34 * k); ctx.lineTo(cx + 46 * k, cy + 44 * k); ctx.lineTo(heelX - 8 * k, heelY + 14 * k); ctx.fill();
      ctx.fillStyle = '#c8553d'; ctx.fillRect(cx - R, cy + 44 * k, R * 2, R);
      ctx.restore();
      ctx.strokeStyle = good ? '#ffd34d' : '#ffffff66'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
      ctx.font = `700 ${narrow ? 10.5 : 12}px ${FONT}`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(8,20,36,.85)';
      const t = T('🔍 阿基里斯腱', '🔍 Achilles tendon'); ctx.strokeText(t, cx, cy - R - 9); ctx.fillStyle = good ? '#ffe066' : '#fff'; ctx.fillText(t, cx, cy - R - 9);
    }
    world();
  }

  // ---------- 玩法二：表情大師 ----------
  const MUS_POS = { front: [[-55, -128], [55, -128]], corr: [[-32, -98], [32, -98]], eye: [[-62, -42], [62, -42]], zygo: [[-96, 22], [96, 22]], lips: [[0, 88]], jaw: [[0, 196]] };
  const MUS_R = { front: 36, corr: 20, eye: 34, zygo: 28, lips: 36, jaw: 30 };
  function mouthGeo(m) {
    const z = m.zygo || 0, p = m.lips || 0, j = m.jaw || 0;
    const W = 50 * (1 + z * 0.28 - p * 0.36), cy = 88, cyc = cy - z * 24, open = j * 46 + (z > 0.4 ? (z - 0.4) * 22 : 0) * (1 - p);
    return { W, cy, cyc, open };
  }
  /** 畫一張臉。m：每條肌肉拉了多少（0～1）。overlay：把肌肉畫出來（透視）。 */
  function drawFace(m, x, y, k, overlay = false) {
    const f = m.front || 0, c = m.corr || 0, o = m.eye || 0, z = m.zygo || 0, p = m.lips || 0, j = m.jaw || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    // 頭髮（後面）、耳朵、臉
    ctx.fillStyle = '#3b2418'; ctx.beginPath(); ctx.ellipse(0, -46, 172, 172, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#efb48a'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 150, -6, 22, 34, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#f7c9a3'; ctx.beginPath(); ctx.ellipse(0, 4 + j * 6, 150, 178 + j * 10, 0, 0, 7); ctx.fill();
    // 瀏海
    ctx.fillStyle = '#3b2418'; ctx.beginPath(); ctx.moveTo(-158, -40); ctx.quadraticCurveTo(-160, -205, 0, -205); ctx.quadraticCurveTo(160, -205, 158, -40);
    ctx.quadraticCurveTo(140, -130, 110, -162 - f * 4); for (let i = 0; i < 6; i++) { const x0 = 110 - i * 40, x1 = x0 - 40; ctx.quadraticCurveTo((x0 + x1) / 2, -142 - f * 4, x1, -164 - f * 4); } ctx.quadraticCurveTo(-140, -130, -158, -40); ctx.fill();
    // 臉頰
    ctx.fillStyle = `rgba(255,120,120,${0.22 + 0.25 * Math.max(o, z)})`; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 92, 38 - o * 14 - z * 12, 28, 15, 0, 0, 7); ctx.fill(); }
    // 額頭的紋（額肌）、眉間的紋（皺眉肌）
    if (f > 0.05) { ctx.strokeStyle = `rgba(150,80,50,${f * 0.6})`; ctx.lineWidth = 3; for (const yy of [-130, -119]) { ctx.beginPath(); ctx.moveTo(-60, yy); ctx.quadraticCurveTo(0, yy - 8, 60, yy); ctx.stroke(); } }
    if (c > 0.05) { ctx.strokeStyle = `rgba(150,80,50,${c * 0.7})`; ctx.lineWidth = 3; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 8, -96); ctx.lineTo(d * 6, -72); ctx.stroke(); } }
    // 眉毛
    ctx.strokeStyle = '#3b2418'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    for (const d of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(d * (30 - c * 10), -92 + c * 14 - f * 24);
      ctx.quadraticCurveTo(d * 66, -108 - f * 26 + c * 6, d * 104, -94 - f * 18 + c * 4); ctx.stroke();
    }
    // 眼睛
    const open = clamp(1 + f * 0.3 - o * 0.62 - c * 0.15, 0.22, 1.4);
    for (const d of [-1, 1]) {
      const ex = d * 62, ey = -42;
      ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, 28, 19 * open, 0, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip();
      ctx.fillStyle = '#6b3d1f'; ctx.beginPath(); ctx.arc(ex, ey + 1, 13, 0, 7); ctx.fill();
      ctx.fillStyle = '#1c120c'; ctx.beginPath(); ctx.arc(ex, ey + 1, 6.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + 4, ey - 4, 3.5, 0, 7); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#3b2418'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(ex, ey, 28, 19 * open, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      if (o > 0.05) {
        ctx.strokeStyle = `rgba(150,80,50,${o})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(ex, ey + 14 * open + 6, 24, 8, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        for (const a of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.moveTo(d * 96, ey + a * 10); ctx.lineTo(d * (96 + 18), ey + a * 26); ctx.stroke(); }  // 眼角的細紋
      }
    }
    // 鼻子
    ctx.strokeStyle = '#d99a72'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-4, -20); ctx.quadraticCurveTo(-14, 26, 0, 32); ctx.stroke();
    ctx.fillStyle = '#d99a72'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 12, 34, 6, 4, 0, 0, 7); ctx.fill(); }
    // 法令紋（大顴肌把嘴角拉上去時）
    const g = mouthGeo(m);
    if (z > 0.1) { ctx.strokeStyle = `rgba(160,90,60,${z * 0.55})`; ctx.lineWidth = 3; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 30, 30); ctx.quadraticCurveTo(d * (g.W + 18), 50, d * (g.W + 10), g.cyc + 6); ctx.stroke(); } }
    // 嘴巴
    const lipW = 8 * (1 - p * 0.55), up = g.cy + 4 - j * 6 - z * 4, lowC = g.cy + 8 + g.open * 1.5 + z * 20;
    const isOpen = g.open > 3 || z > 0.35;
    if (isOpen) {
      ctx.save(); ctx.beginPath(); ctx.moveTo(-g.W, g.cyc); ctx.quadraticCurveTo(0, up, g.W, g.cyc); ctx.quadraticCurveTo(0, lowC, -g.W, g.cyc); ctx.closePath();
      ctx.fillStyle = '#6b1f2a'; ctx.fill(); ctx.clip();
      if (z > 0.35 || j > 0.3) { ctx.fillStyle = '#fff'; ctx.fillRect(-g.W, up - 10, g.W * 2, 10 + 8 + z * 4); }
      if (j > 0.3) { ctx.fillStyle = '#e5717f'; ctx.beginPath(); ctx.ellipse(0, lowC - 6, g.W * 0.55, 14, 0, 0, 7); ctx.fill(); }
      ctx.restore();
    }
    ctx.strokeStyle = p > 0.5 ? '#b5485a' : '#d9646f'; ctx.lineWidth = lipW;
    ctx.beginPath(); ctx.moveTo(-g.W, g.cyc); ctx.quadraticCurveTo(0, up, g.W, g.cyc); ctx.stroke();
    if (isOpen) { ctx.beginPath(); ctx.moveTo(-g.W, g.cyc); ctx.quadraticCurveTo(0, lowC, g.W, g.cyc); ctx.stroke(); }
    ctx.lineCap = 'butt';
    if (overlay) drawMuscles(m, g);
    ctx.restore();
  }
  function drawMuscles(m, g) {
    const al = (k) => 0.18 + 0.55 * (m[k] || 0);
    ctx.save();
    const col = (k) => MUSCLE[k].col;
    ctx.globalAlpha = al('front'); ctx.fillStyle = col('front'); for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 55, -128, 40, 22, 0, 0, 7); ctx.fill(); }
    ctx.globalAlpha = al('corr'); ctx.fillStyle = col('corr'); for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 32, -98, 24, 9, d * -0.35, 0, 7); ctx.fill(); }
    ctx.globalAlpha = al('eye'); ctx.strokeStyle = col('eye'); ctx.lineWidth = 13; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 62, -42, 44, 32, 0, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = al('zygo'); ctx.strokeStyle = col('zygo'); ctx.lineWidth = 16; ctx.lineCap = 'round'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 132, -18); ctx.lineTo(d * (g.W + 4), g.cyc); ctx.stroke(); }
    ctx.globalAlpha = al('lips'); ctx.strokeStyle = col('lips'); ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(0, g.cy + g.open / 2 - (m.zygo || 0) * 8, g.W + 16, 24 + g.open / 2, 0, 0, 7); ctx.stroke();
    ctx.globalAlpha = al('jaw'); ctx.strokeStyle = col('jaw'); ctx.lineWidth = 9;
    const jy = 200 + (m.jaw || 0) * 12; for (const dy of [0, 16]) { ctx.beginPath(); ctx.moveTo(-18, jy + dy - 10); ctx.lineTo(0, jy + dy); ctx.lineTo(18, jy + dy - 10); ctx.stroke(); }
    ctx.restore();
  }
  function drawDog(l, x, y, k, overlay, happy) {
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = '#7a4a24'; for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 108, -50); ctx.rotate(d * (0.25 - l * 0.1)); ctx.beginPath(); ctx.ellipse(0, 70, 34, 90, 0, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = '#d29a5c'; ctx.beginPath(); ctx.ellipse(0, 0, 122, 112, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f3d19c'; ctx.beginPath(); ctx.ellipse(0, -60, 22, 46, 0, 0, 7); ctx.fill();
    // 眉毛內側的小點（狗狗眼的肌肉把它拉上去）
    for (const d of [-1, 1]) { ctx.fillStyle = '#f3d19c'; ctx.beginPath(); ctx.ellipse(d * 36, -50 - l * 18, 14, 8, d * (0.2 + l * 0.35), 0, 7); ctx.fill(); }
    for (const d of [-1, 1]) {
      const ex = d * 44, ey = -12, r = 16 + l * 6;
      ctx.fillStyle = '#2a1a12'; ctx.beginPath(); ctx.arc(ex, ey, r, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + 5, ey - 6, 4 + l * 3, 0, 7); ctx.fill(); if (l > 0.3) { ctx.beginPath(); ctx.arc(ex - 6, ey + 6, 2 + l * 2, 0, 7); ctx.fill(); }
      // 上眼皮：內側抬高、外側往下＝無辜的狗狗眼
      ctx.strokeStyle = '#7a4a24'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(d * 24, ey - r + 2 - l * 10); ctx.quadraticCurveTo(d * 44, ey - r - 6 - l * 2, d * 66, ey - r + 6 + l * 8); ctx.stroke();
    }
    ctx.fillStyle = '#f3d19c'; ctx.beginPath(); ctx.ellipse(0, 54, 64, 48, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a1a12'; ctx.beginPath(); ctx.ellipse(0, 28, 21, 14, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff8'; ctx.beginPath(); ctx.ellipse(-6, 23, 6, 3, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 42); ctx.lineTo(0, 56); ctx.moveTo(-24, 58); ctx.quadraticCurveTo(-12, 68, 0, 56); ctx.quadraticCurveTo(12, 68, 24, 58); ctx.stroke();
    if (happy) { ctx.fillStyle = '#ff7a8a'; ctx.beginPath(); ctx.ellipse(6, 76, 12, 18, 0, 0, 7); ctx.fill(); }
    if (overlay) { ctx.globalAlpha = 0.25 + 0.6 * l; ctx.strokeStyle = '#ff9b42'; ctx.lineWidth = 12; ctx.lineCap = 'round'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 26, -32); ctx.lineTo(d * 20, -84); ctx.stroke(); } ctx.globalAlpha = 1; }
    ctx.lineCap = 'butt';
    ctx.restore();
  }
  function drawVisitor(x, y, look, happy) {
    ctx.fillStyle = '#5a7bd6'; rrect(x - 34, y, 68, 140, 20); ctx.fill();
    ctx.fillStyle = '#f5c39c'; ctx.beginPath(); ctx.arc(x, y - 34, 32, 0, 7); ctx.fill();
    ctx.fillStyle = '#6b3d1f';
    if (look > 0.5) {
      ctx.beginPath(); ctx.arc(x + 6, y - 44, 33, Math.PI * 0.95, Math.PI * 2.0); ctx.fill();
      ctx.fillStyle = '#2a1a12'; for (const dx of [-16, 2]) { ctx.beginPath(); ctx.arc(x + dx, y - 34, 4, 0, 7); ctx.fill(); }
      ctx.strokeStyle = '#9b3a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x - 8, y - 22, 8, Math.PI * (happy ? 0.1 : 0.2), Math.PI * (happy ? 0.9 : 0.8)); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(x, y - 36, 33, 0, 7); ctx.fill();
      ctx.fillStyle = '#20232a'; rrect(x + 14, y + 22, 16, 26, 4); ctx.fill(); ctx.fillStyle = '#7fd6e0aa'; ctx.fillRect(x + 16, y + 25, 12, 19);
    }
    ctx.strokeStyle = '#f5c39c'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 24, y + 20); ctx.lineTo(x + (look > 0.5 ? -10 : 22), y + (look > 0.5 ? 60 : 40)); ctx.stroke(); ctx.lineCap = 'butt';
  }
  function studio() {
    screen();
    const g = ctx.createRadialGradient(cw / 2, ch * 0.45, 20, cw / 2, ch * 0.5, Math.max(cw, ch) * 0.75);
    g.addColorStop(0, '#5a5fd0'); g.addColorStop(1, '#251c55');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + time * 0.1; ctx.fillStyle = `rgba(255,236,180,${0.25 + 0.2 * Math.sin(time * 2 + i)})`; ctx.beginPath(); ctx.arc(Math.cos(a) * 250, Math.sin(a) * 240, 6, 0, 7); ctx.fill(); }
  }
  function kennel() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#f0e3cf'); g.addColorStop(1, '#d9c3a3');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    ctx.fillStyle = '#b99a74'; ctx.fillRect(-400, 150, 800, 200);
    ctx.fillStyle = '#8a9099'; for (const x of [-250, -230, 92, 112]) ctx.fillRect(x, -220, 7, 380);
    ctx.fillStyle = '#ffd34d'; rrect(-250, -250, 150, 34, 8); ctx.fill();
    label(T('🏠 找主人', '🏠 Adopt me'), -175, -233, { size: narrow ? 12 : 14, color: '#3a2406', outline: 'rgba(255,255,255,.7)' });
  }
  const ORD = () => M.ORDERS[fx.r];
  function faceKey() { return fx.r < 4 ? ORD().id : null; }
  function drawFaceScene() {
    if (fx.r === 4) return drawDogScene();
    studio();
    if (fx.r === 5) {
      const Q = M.QUIZ[Math.min(fx.q, M.QUIZ.length - 1)];
      Q.faces.forEach((m, i) => {
        const x = (i - 1) * 180, y = -10;
        drawFace(m, x, y, 0.46, false);
        const right = fx.picked === Q.ok && i === Q.ok, wrong = fx.wrong === i;
        if (right || wrong) { ctx.strokeStyle = right ? '#5be28a' : '#ff6b5a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, y - 8, 86, 104, 0, 0, 7); ctx.stroke(); }
        label(`${'ABC'[i]}${right ? ' ✔' : wrong ? ' ✘' : ''}`, x, 128, { size: narrow ? 16 : 20, color: right ? '#7dffa6' : wrong ? '#ff9a8a' : '#fff3d6' });
      });
      label(T(`🕵️ 第 ${Math.min(fx.q + 1, 3)} / 3 題：哪一張是真心的笑？`, `🕵️ ${Math.min(fx.q + 1, 3)} / 3: which one is a real smile?`), 0, wy(22), { size: narrow ? 13 : 15 });
      drawParts();
      return;
    }
    const over = fx.overlay && fx.stage !== 'win';
    drawFace(fx.cur, 0, -6, 1, over);
    if (over && !narrow) for (const k of M.FACE_MUSCLES) if ((fx.cur[k] || 0) > 0.5) { const [px, py] = MUS_POS[k][MUS_POS[k].length - 1]; label(L(MUSCLE[k].name), px + (px >= 0 ? 66 : 0) + (k === 'lips' ? 110 : 0) + (k === 'jaw' ? 70 : 0), py, { size: 13, color: '#fff3d6' }); }
    drawParts();
    const O = ORDER[ORD().id];
    label(`${O.ico} ${T(`第 ${fx.r + 1} 張：`, `Photo ${fx.r + 1}: `)}${L(ROUND_NAME[fx.r])}`, 0, wy(20), { size: narrow ? 13.5 : 15 });
    faceTimer(ORD().time - fx.t, ORD().time);
    if (fx.flash > 0) { screen(); ctx.fillStyle = `rgba(255,255,255,${fx.flash * 0.9})`; ctx.fillRect(0, 0, cw, ch); world(); }
  }
  function faceTimer(left, total) {
    if (fx.stage !== 'shoot') return;
    screen();
    const w = Math.min(cw - 120, 360), x = (cw - w) / 2, y = 44, f = clamp(left / total, 0, 1);
    ctx.fillStyle = 'rgba(7,14,28,.6)'; rrect(x, y, w, 12, 6); ctx.fill();
    ctx.fillStyle = f > 0.3 ? '#94dfe1' : '#ff6b5a'; rrect(x, y, w * f, 12, 6); ctx.fill();
    ctx.font = `700 14px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
    ctx.fillText('🎞️'.repeat(Math.max(0, fx.films)), cw / 2, y + 26);
    world();
  }
  let lookAmt = 0;
  function drawDogScene() {
    kennel();
    const d = fx.dog, look = M.looking(d.t), won = fx.stage === 'win';
    lookAmt += ((look || won ? 1 : 0) - lookAmt) * 0.2;
    drawDog(fx.cur.laom, -70, 0, 1, fx.overlay && !won, won);
    drawVisitor(190, -20, lookAmt, won);
    if (fx.stage === 'shoot') {
      const soon = !look && M.LOOKS.some(([a]) => a - d.t > 0 && a - d.t < 0.7);
      label(look ? '👀' : soon ? '❓' : '📱', 190, -110, { size: narrow ? 22 : 28 });
    }
    drawParts();
    label(`🐶 ${T('第 5 張：狗狗眼', 'Photo 5: Puppy eyes')}`, 0, wy(20), { size: narrow ? 13.5 : 15 });
    // 愛心表、眉毛力氣
    screen();
    const w = Math.min(cw - 120, 300), x = (cw - w) / 2, y = 42;
    ctx.fillStyle = 'rgba(7,14,28,.6)'; rrect(x, y, w, 14, 7); ctx.fill();
    ctx.fillStyle = '#ff5d8f'; rrect(x, y, w * d.love / M.DOG.need, 14, 7); ctx.fill();
    ctx.font = `16px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💗', x - 14, y + 7);
    const bw = Math.min(140, cw * 0.32), bx = (cw - bw) / 2, byy = ch - 30;
    ctx.fillStyle = 'rgba(7,14,28,.6)'; rrect(bx, byy, bw, 10, 5); ctx.fill();
    ctx.fillStyle = d.power > 1.5 ? '#ffb45c' : '#ff6b5a'; rrect(bx, byy, bw * d.power / M.DOG.brow, 10, 5); ctx.fill();
    ctx.font = `700 12px ${FONT}`; ctx.fillStyle = '#3a2406'; ctx.fillText(T('眉毛力氣', 'Brow strength'), cw / 2, byy - 10);
    world();
  }
  function stepFace(dt) {
    stepParts(dt);
    fx.flash = Math.max(0, fx.flash - dt * 2.2);
    const k = Math.min(1, dt * 9);
    for (const key of M.FACE_MUSCLES) fx.cur[key] += ((fx.m[key] || 0) - fx.cur[key]) * k;
    if (fx.r < 4 && fx.stage === 'shoot') { fx.t += dt; if (fx.t >= ORD().time) faceFail('time'); }
    if (fx.r === 4) {
      if (fx.stage === 'shoot') {
        const brow = fx.dogAuto ? M.dogAuto(fx.dog) : fx.dogHeld;
        const before = fx.dog.love;
        fx.dog = M.dogStep(fx.dog, brow, dt);
        if (fx.dog.love > before && Math.random() < dt * 8) puff(rnd(-120, -20), rnd(-80, 0), rnd(-30, 30), rnd(-90, -50), 'heart', rnd(8, 14), rnd(0.8, 1.3));
        if (fx.dog.up && !M.looking(fx.dog.t) && Math.random() < dt * 2) floatText(T('沒人在看…', 'Nobody is looking…'), 190, -150);
        if (fx.dog.res) dogEnd();
      }
      const want = (fx.stage === 'shoot' && fx.dog.up) || fx.stage === 'win' ? 1 : 0;
      fx.cur.laom += (want - fx.cur.laom) * k;
    }
    updateFace();
  }
  function startRound(r, force = false) {
    if (!force && r > unlockedRound() && !faceBest[r]) return;
    fx.r = clamp(r, 0, 5); fx.stage = fx.r === 5 ? 'quiz' : 'ready'; fx.t = 0; fx.films = M.FILMS; fx.misses = 0; fx.look = null; fx.stars = 0;
    M.FACE_MUSCLES.forEach((k) => { fx.m[k] = 0; }); fx.dog = M.dogStart(); fx.dogHeld = false; fx.dogAuto = false; fx.q = 0; fx.picked = null; fx.wrong = null; fx.cur.laom = 0;
    parts.length = 0; eg.fresh = null; clearFloats(); renderPanel();
  }
  function beginShoot(auto = false) {
    if (fx.stage !== 'ready') return;
    ac(); fx.stage = 'shoot'; fx.t = 0; fx.dogAuto = !!auto; tone('sine', 400, 800, 0.2, 0.08); renderPanel(); scrollToGame();
  }
  function toggleMuscle(k) {
    if (tab !== 'face' || fx.r >= 4 || !MUSCLE[k]) return;
    if (fx.stage === 'ready') beginShoot();
    if (fx.stage !== 'shoot') return;
    ac(); fx.m[k] = fx.m[k] ? 0 : 1; fx.look = null;
    tone('sine', fx.m[k] ? 380 : 300, fx.m[k] ? 560 : 220, 0.12, 0.08);
    renderPanel();
  }
  function relaxAll() { if (fx.stage !== 'shoot') return; M.FACE_MUSCLES.forEach((k) => { fx.m[k] = 0; }); fx.look = null; pop(400, 0.06); renderPanel(); }
  function snap() {
    if (fx.stage !== 'shoot' || fx.r >= 4) return;
    ac(); shutter(); fx.flash = 1;
    const look = M.readFace(fx.m), O = ORD(); fx.look = look;
    floatText(`${LOOK[look][0]} ${lang ? LOOK[look][2] : LOOK[look][1]}`, 0, -150);
    if (look === O.want) {
      fx.stage = 'win'; fx.stars = M.orderStars(O.time - fx.t, O.time, fx.misses);
      setTimeout(() => { ding(); setTimeout(() => ding(), 200); }, 150); confetti(0, -120);
      if ((faceBest[fx.r] || 0) < fx.stars) { faceBest[fx.r] = fx.stars; save('kidsci-musclepull-face', faceBest); }
      eg.fresh = null; if (O.want === 'real') unlock('smile');
    } else {
      fx.films--; fx.misses++; setTimeout(() => buzz(), 150);
      if (fx.films <= 0) faceFail('films');
    }
    renderPanel();
  }
  function faceFail(why) { fx.stage = 'fail'; fx.failWhy = why; sigh(); renderPanel(); }
  function dogEnd() {
    const d = fx.dog;
    if (d.res === 'ok') {
      fx.stage = 'win'; fx.stars = d.t < 9 ? 3 : d.t < 13 ? 2 : 1;
      for (let i = 0; i < 30; i++) puff(rnd(-150, 230), rnd(-120, 40), rnd(-40, 40), rnd(-120, -40), 'heart', rnd(8, 16), rnd(1, 2));
      ding(); setTimeout(() => ding(), 200); setTimeout(() => pop(1320, 0.08), 420); floatText(T('被領養了！', 'Adopted!'), 0, -150);
      if (!fx.dogAuto) { if ((faceBest[4] || 0) < fx.stars) { faceBest[4] = fx.stars; save('kidsci-musclepull-face', faceBest); } eg.fresh = null; unlock('puppy'); }
    } else { fx.stage = 'fail'; fx.failWhy = d.res; sigh(); }
    renderPanel();
  }
  function answer(i) {
    if (fx.r !== 5 || fx.stage !== 'quiz') return;
    const Q = M.QUIZ[fx.q]; if (fx.picked === Q.ok) return;
    ac();
    if (i === Q.ok) { fx.picked = i; fx.wrong = null; ding(); confetti((i - 1) * 180, -80, 30); }
    else { fx.wrong = i; buzz(); }
    renderPanel();
  }
  function nextQuestion() {
    if (fx.r !== 5 || fx.picked !== M.QUIZ[fx.q].ok) return;
    fx.q++; fx.picked = null; fx.wrong = null;
    if (fx.q >= M.QUIZ.length) { fx.stage = 'done'; faceBest[5] = 3; save('kidsci-musclepull-face', faceBest); eg.fresh = null; unlock('stapes'); confetti(0, -60, 110); ding(); setTimeout(() => ding(), 220); boom(0.2); }
    pop(600, 0.08); renderPanel();
  }

  // ---------- 版面 ----------
  function failKey() {
    const r = eg.result, lv = lvNow();
    if (r === 'tired') return lv.kind === 'arm' ? 'tiredArm' : 'tiredLeg';
    if (r === 'time') return lv.kind === 'leg' ? 'timeLeg' : lv.id === 'egg' ? 'timeEgg' : 'timeArm';
    return r;
  }
  const cardNote = () => (eg.fresh && CARD[eg.fresh] ? T(` 你拿到一張收集卡：<b>${CARD[eg.fresh].ico} ${L(CARD[eg.fresh].name)}</b>！`, ` You got a card: <b>${CARD[eg.fresh].ico} ${L(CARD[eg.fresh].name)}</b>!`) : '');
  function nextHurdle(s, lv) { for (let j = s.tile + 1; j < lv.course.length; j++) if (lv.course[j]) return { h: lv.course[j], k: j - s.tile }; return null; }
  function engineTalk() {
    const lv = lvNow(), s = eg.s;
    if (eg.stage === 'ready') return L(READY[lv.id]);
    if (eg.stage === 'win') return eg.demo ? (lv.kind === 'arm' ? T('看到了嗎？<b>拉、放開、反方向拉一下</b>，快到的時候兩個一起按。<b>換你試試看！</b>', 'See? <b>Pull, let go, pull the other way a little</b>, and press both when you are nearly there. <b>Your turn!</b>') : T('看到了嗎？<b>腳一碰地就按</b>，阿基里斯腱就會幫你彈。<b>換你試試看！</b>', 'See? <b>Press the moment your feet land</b> and the Achilles tendon bounces you up. <b>Your turn!</b>')) : L(WIN[lv.id]) + cardNote();
    if (eg.stage === 'fail') { const k = failKey(); return `${L(FAIL[k])} ${L(FIX[k])}${cardNote()}`; }
    if (eg.demo) return lv.kind === 'arm' ? T('看隊長示範：<b>拉、放開、反方向拉一下</b>，快到的時候<b>兩個一起按</b>，手臂就穩穩停住。', 'Watch the Captain: <b>pull, let go, pull the other way a little</b>, then <b>press both</b> near the end so the arm stops steadily.') : T('看隊長示範：<b>腳一碰地就按</b>，就像踩到彈簧床。', 'Watch the Captain: <b>press the moment the feet touch down</b>, like landing on a trampoline.');
    if (lv.kind === 'arm') {
      if (s.bi && s.tri) return T('<b>兩個一起拉</b>：手臂變硬、穩穩停住，可是比較花力氣。', '<b>Both pulling</b>: the arm stiffens and holds still, but it costs more energy.');
      if (s.E < 3) return T('<b>體力快用完了！</b>', '<b>Almost out of energy!</b>');
      if (lv.id === 'cup') {
        if (M.armReady(s)) return T('<b>停穩了！</b>咕嚕……再撐一下！', '<b>Steady!</b> Glug… hold it a moment!');
        const d = M.ARM.MOUTH - s.a;
        if (s.w > 1.1 && d < 0.8) return T('<b>太快了！</b>放開二頭肌，按一下<b>三頭肌</b>煞車！', '<b>Too fast!</b> Let go of the biceps and tap the <b>triceps</b> to brake!');
        if (d < -0.12) return T('過頭了！用<b>三頭肌</b>拉回來一點。', 'Too far! Pull back a little with the <b>triceps</b>.');
        if (Math.abs(d) < 0.4) return T('快到了！<b>兩個一起按</b>，手臂就會停穩。', 'Nearly there! <b>Press both</b> and the arm holds still.');
        if (s.bi) return T('二頭肌在拉，手彎起來了！', 'The biceps is pulling and the arm bends!');
        return T('按住<b>💪 二頭肌</b>，把果汁拿起來。', 'Hold <b>💪 Biceps</b> to lift the juice.');
      }
      if (s.w < -M.ARM.SET_V) return T('<b>太快了！</b>按住<b>二頭肌</b>踩煞車！', '<b>Too fast!</b> Hold the <b>biceps</b> to brake!');
      if (s.bi && s.w > 0.15) return T('手往上跑了，<b>放開</b>一點，讓它慢慢往下。', 'The hand is going up. <b>Let go</b> a little so it drifts down slowly.');
      if (s.bi) return T('很好！二頭肌<b>一邊變長、一邊出力</b>，手慢慢往下。', 'Nice! The biceps <b>pulls while it gets longer</b>, and the hand goes down slowly.');
      return T('重力把手往下拉。用<b>二頭肌</b>慢慢放，速度表要保持<b>綠色</b>。', 'Gravity pulls the hand down. Lower it slowly with the <b>biceps</b> and keep the speed meter <b>green</b>.');
    }
    if (s.phase === 'stand') return s.hops ? T('停下來了！按「🦵 小腿出力」重新跳起來。', 'You stopped! Press “🦵 Calf push” to start again.') : T('按「🦵 小腿出力」跳起來！', 'Press “🦵 Calf push” to jump!');
    if (eg.qT > 0 && eg.lastQ === 'good') return T('<b>彈弓！</b>阿基里斯腱把能量還給你，只花一點點力氣。', '<b>Slingshot!</b> The Achilles tendon gives the energy back, and it costs you only a little.');
    if (eg.qT > 0 && eg.lastQ === 'late') return T('<b>太晚了！</b>腱的彈力跑掉了，只能靠肌肉推，體力掉好多。', '<b>Too late!</b> The tendon’s spring was lost, so the muscles had to push. That costs lots of energy.');
    if (eg.qT > 0 && eg.lastQ === 'none') return T('<b>腳軟了！</b>沒出力，能量變成「咚」的一聲，跳得好低。', '<b>Floppy feet!</b> No push, so the energy turned into a “thud” and the hop was tiny.');
    if (s.E < 5) return T('<b>體力快用完了！</b>每次都要抓準落地。', '<b>Almost out of energy!</b> Time every landing.');
    if (lv.course) { const n = nextHurdle(s, lv); if (n) return T(`下一個跨欄高 <b>${n.h}</b>（還有 ${n.k} 跳），這一跳高 <b>${Math.round(s.apex)}</b>。`, `Next hurdle: <b>${n.h}</b> high (${n.k} hop${n.k > 1 ? 's' : ''} away). This hop: <b>${Math.round(s.apex)}</b>.`); }
    return T('看金色圈圈：<b>縮到腳下的那一刻按</b>！', 'Watch the gold ring: <b>press when it shrinks to your feet</b>!');
  }
  function faceTalk() {
    if (fx.r === 5) {
      if (fx.stage === 'done') return T('<b>你是表情大師了！</b>還有一個祕密：耳朵裡有全身最小的肌肉<b>鐙骨肌</b>，聲音太大時它會幫耳朵「消音」。', '<b>You are a face master!</b> One more secret: the smallest muscle in your body, the <b>stapedius</b>, is in your ear and helps turn down very loud sounds.') + cardNote();
      const Q = M.QUIZ[fx.q];
      if (fx.picked === Q.ok) return T('<b>答對了！</b>嘴角往上，<b>眼角也擠出細紋</b>，這是真心的笑。', '<b>Right!</b> The mouth corners go up and <b>the eyes crinkle too</b>: a real smile.');
      if (fx.wrong !== null) { const lk = M.readFace(Q.faces[fx.wrong]); return lk === 'polite' ? T('這張只有嘴角在笑，<b>眼睛沒有笑</b>。再看看！', 'Only the mouth is smiling here, <b>not the eyes</b>. Look again!') : T(`這張是「${LOOK[lk][1]}」${LOOK[lk][0]}，不是真心的笑。看看<b>眼角</b>！`, `That is ${LOOK[lk][2]} ${LOOK[lk][0]}, not a real smile. Look at the <b>eyes</b>!`); }
      return T('換你當<b>表情偵探</b>！三張臉裡，哪一張是<b>真心的笑</b>？看看嘴角，也看看眼角。', 'Now you are the <b>face detective</b>! Which of the three faces is a <b>real smile</b>? Check the mouth, and the eyes.');
    }
    if (fx.r === 4) {
      if (fx.stage === 'ready') return T('收容所的小狗想找主人！路人<b>看過來（👀）</b>的時候，按住按鈕抬起<b>眉毛內側</b>，做出狗狗眼。眉毛力氣有限，<b>不要一直抬</b>！', 'A shelter puppy wants a home! When the visitor <b>looks over (👀)</b>, hold the button to lift the <b>inner eyebrows</b> and make puppy eyes. Brow strength is limited, so <b>do not hold it all the time</b>!');
      if (fx.stage === 'win') return T('<b>被領養了！</b>科學家發現，狗狗有一條能抬起眉毛內側的肌肉，狼的卻很小、很少見；收容所裡常做這個表情的狗狗，比較快被領養。', '<b>Adopted!</b> Scientists found that dogs have a muscle to lift the inner eyebrow, while in wolves it is tiny or missing, and shelter dogs that make this face more often were rehomed faster.') + cardNote();
      if (fx.stage === 'fail') return fx.failWhy === 'tired' ? T('<b>眉毛沒力氣了！</b>路人沒在看的時候抬眉毛，他看不到。<b>等 👀 再抬</b>！', '<b>Out of brow strength!</b> The visitor cannot see you when not looking. <b>Wait for 👀, then lift</b>!') : T('<b>路人走掉了……</b>他看過來的時候，要記得抬眉毛！', '<b>The visitor left…</b> Remember to lift your brows when they look over!');
      const look = M.looking(fx.dog.t);
      if (fx.dog.up && !look) return T('他在看手機，<b>沒看到</b>！先放下來，省點力氣。', 'They are on their phone and <b>cannot see</b>! Lower your brows and save strength.');
      if (look && !fx.dog.up) return T('<b>他看過來了！</b>快按住，抬起眉毛內側！', '<b>They are looking!</b> Hold the button and lift those inner brows!');
      if (look) return T('<b>好可愛！</b>愛心一直增加！', '<b>So cute!</b> The hearts keep growing!');
      return T('等路人<b>看過來（👀）</b>再抬眉毛。', 'Wait for the visitor to <b>look over (👀)</b>, then lift your brows.');
    }
    const O = ORDER[ORD().id];
    if (fx.stage === 'ready') return `${O.ico} ${L(O.story)} ${T('點臉上的肌肉（或下面的按鈕）讓它<b>拉</b>，再按「📸 拍照」。', 'Tap the muscles on the face (or the buttons below) to make them <b>pull</b>, then press “📸 Photo”.')}`;
    if (fx.stage === 'win') return T(`<b>拍好了！</b>偵探說：「這是${LOOK[fx.look][1]}！」`, `<b>Got it!</b> The detective says: “That is ${LOOK[fx.look][2]}!”`) + (ORD().want === 'real' ? T(' 真心的笑會用到<b>眼睛周圍的肌肉</b>，叫做「杜興微笑」。', ' A real smile uses <b>the muscle around the eyes</b> too. It is called a “Duchenne smile”.') : ORD().want === 'polite' ? T(' 禮貌的笑常常<b>只有嘴角</b>在動，眼睛沒有一起笑。', ' A polite smile often moves <b>only the mouth</b>, and the eyes do not join in.') : T(' 臉上很多肌肉直接連在<b>皮膚</b>上，一拉皮膚就動。', ' Many face muscles are attached right to the <b>skin</b>, so pulling them moves the skin.')) + cardNote();
    if (fx.stage === 'fail') return fx.failWhy === 'time' ? T('<b>時間到了，客人走掉了！</b>', '<b>Time is up and the customer left!</b>') + ' ' + L(O.hint) : T('<b>底片用完了！</b>', '<b>Out of film!</b>') + ' ' + L(O.hint);
    if (fx.look) {
      const w = ORD().want, lk = fx.look;
      if (w === 'real' && lk === 'polite') return T('偵探：「嘴角在笑，<b>眼睛沒有笑</b>，這是禮貌的笑！」還要拉哪一條肌肉？', 'Detective: “The mouth is smiling, <b>but the eyes are not</b>. That is a polite smile!” Which other muscle should pull?');
      if (w === 'polite' && lk === 'real') return T('偵探：「連眼角都擠出細紋了，這是<b>真心的笑</b>！」你不是很睏嗎？放鬆<b>眼睛周圍</b>的肌肉。', 'Detective: “Even the eyes are crinkling, so that is a <b>real smile</b>!” Aren’t you sleepy? Relax the muscle <b>around the eyes</b>.');
      return T(`偵探：「我看到的是<b>${LOOK[lk][1]}</b> ${LOOK[lk][0]}。」`, `Detective: “I see <b>${LOOK[lk][2]}</b> ${LOOK[lk][0]}.”`) + ' ' + L(O.hint);
    }
    const on = M.FACE_MUSCLES.filter((k) => fx.m[k]);
    if (!on.length) return `${O.ico} ${L(O.story)}`;
    return T(`現在在拉：${on.map((k) => `<b>${L(MUSCLE[k].name)}</b>`).join('、')}。準備好就「📸 拍照」！`, `Pulling now: ${on.map((k) => `<b>${L(MUSCLE[k].name)}</b>`).join(', ')}. Press “📸 Photo” when ready!`);
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('肌肉收集卡', 'Muscle cards')}<span>${cards.length} / ${M.CARDS.length}</span></h3>
      <div class="row recs">${M.CARDS.map((id) => { const R = CARD[id], got = cards.includes(id); return `<button type="button" data-card="${id}" class="${got ? 'got' : 'locked'}${eg.fresh === id ? ' fresh' : ''}${eg.showCard === id ? ' on' : ''}" aria-pressed="${eg.showCard === id}"><span class="big">${got ? R.ico : '❔'}</span><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${eg.showCard ? `<p class="fact">${CARD[eg.showCard].ico} ${cards.includes(eg.showCard) ? L(CARD[eg.showCard].text) : T(`還沒拿到。${L(CARD[eg.showCard].how)}就會得到這張卡。`, `Not yet. ${L(CARD[eg.showCard].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function engineHtml() {
    const lv = lvNow(), top = unlockedLevel(), st = eg.stage, arm = lv.kind === 'arm';
    const nextBtn = eg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[eg.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[eg.lv + 1].id].name)} →`)}</button>` : `<button class="cta next" id="next" type="button">${T('下一個玩法：表情大師 →', 'Next game: Face master →')}</button>`;
    return `
      <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
      ${st === 'ready' ? `<button class="cta" id="go" type="button">▶ ${T('開始！', 'Start!')}</button>` : ''}
      ${st === 'play' && arm ? `<div class="musc">
          <button class="mbtn hold" id="tri" type="button" ${eg.demo ? 'disabled' : ''}><span class="big">💪</span><b>${T('三頭肌', 'Triceps')}</b><small>${T('按住＝拉，手伸直', 'hold = pull, arm straightens')}</small></button>
          <button class="mbtn hold" id="bi" type="button" ${eg.demo ? 'disabled' : ''}><span class="big">💪</span><b>${T('二頭肌', 'Biceps')}</b><small>${T('按住＝拉，手彎起來', 'hold = pull, arm bends')}</small></button>
        </div>
        <p class="keys">${T('鍵盤：↑ 或 W＝二頭肌、↓ 或 S＝三頭肌，兩個一起按＝停穩', 'Keyboard: ↑ or W = biceps, ↓ or S = triceps, both together = hold still')}</p>` : ''}
      ${st === 'play' && !arm ? `<button class="cta kick" id="kick" type="button" ${eg.demo ? 'disabled' : ''}>🦵 ${T('小腿出力！', 'Calf push!')}</button>
        <p class="keys">${T('鍵盤：空白鍵、↑ 或 Enter；也可以點畫面', 'Keyboard: Space, ↑ or Enter; or tap the picture')}</p>` : ''}
      ${st === 'win' ? (eg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>` : `<div class="result"><div class="head"><span class="big">${LEVEL_TEXT[lv.id].ico}</span><h3>${T('過關！', 'Level clear!')} <span class="stars" aria-label="${eg.stars} / 3">${starStr(eg.stars)}</span><small>${starHint(lv)}</small></h3></div></div>${nextBtn}<button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`) : ''}
      ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${eg.fails >= 2 && !eg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
      ${st === 'ready' && eg.fails >= 2 ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
      <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${eg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><i class="st">${best[i] ? starStr(best[i]) : ''}</i></button>`).join('')}</div>
      ${dexHtml()}`;
  }
  function starHint(lv) {
    if (lv.id === 'cup') return T(`果汁剩 ${Math.round(eg.s.juice * 100)}%`, `${Math.round(eg.s.juice * 100)}% of the juice left`);
    if (lv.id === 'egg') return eg.stars === 3 ? T('超輕的！', 'Feather-light!') : T('放得更慢，星星更多', 'Even slower for more stars');
    return T(`體力剩 ${Math.ceil(eg.s.E)}`, `${Math.ceil(eg.s.E)} energy left`);
  }
  function faceHtml() {
    const r = fx.r, st = fx.stage, top = unlockedRound();
    let mid = '';
    if (r < 4) {
      const chips = `<div class="chips" role="group" aria-label="${T('臉上的肌肉', 'Face muscles')}">${M.FACE_MUSCLES.map((k, i) => `<button type="button" data-mus="${k}" aria-pressed="${!!fx.m[k]}" ${st === 'win' || st === 'fail' ? 'disabled' : ''}><span class="dot" style="background:${MUSCLE[k].col}"></span><b>${L(MUSCLE[k].name)}</b><small>${i + 1}・${L(MUSCLE[k].does)}</small></button>`).join('')}</div>`;
      if (st === 'ready') mid = `<button class="cta" id="fgo" type="button">📸 ${T('開始拍照！', 'Start the shoot!')}</button>${chips}`;
      if (st === 'shoot') mid = `${chips}<div class="shootrow"><button class="cta" id="snap" type="button">📸 ${T('拍照！', 'Photo!')}</button><button class="ghost" id="relax" type="button">↺ ${T('全部放鬆', 'Relax all')}</button></div>`;
      if (st === 'win') mid = `<div class="result"><div class="head"><span class="big">${LOOK[fx.look][0]}</span><h3>${T('拍好了！', 'Great shot!')} <span class="stars">${starStr(fx.stars)}</span><small>${T(`用了 ${Math.ceil(fx.t)} 秒、拍錯 ${fx.misses} 次`, `${Math.ceil(fx.t)} s, ${fx.misses} wrong photo${fx.misses === 1 ? '' : 's'}`)}</small></h3></div></div><button class="cta next" id="fnext" type="button">${T(`下一張：${ROUND_ICO[r + 1]} ${L(ROUND_NAME[r + 1])} →`, `Next: ${ROUND_ICO[r + 1]} ${L(ROUND_NAME[r + 1])} →`)}</button><button class="ghost" id="fagain" type="button">⟲ ${T('再拍一次', 'Shoot again')}</button>`;
      if (st === 'fail') mid = `<button class="cta" id="fagain" type="button">🔁 ${T('再拍一次', 'Try again')}</button>`;
    } else if (r === 4) {
      if (st === 'ready') mid = `<button class="cta" id="fgo" type="button">🐶 ${T('開始！', 'Start!')}</button>${faceBest[4] || cards.includes('puppy') ? '' : ''}`;
      if (st === 'shoot') mid = `<button class="cta hold brow" id="brow" type="button" ${fx.dogAuto ? 'disabled' : ''}>🥺 ${T('按住：抬起眉毛內側', 'Hold: lift the inner brows')}</button><p class="keys">${T('鍵盤：按住空白鍵或 ↑', 'Keyboard: hold Space or ↑')}</p>`;
      if (st === 'win') mid = `<div class="result"><div class="head"><span class="big">🏡</span><h3>${T('小狗找到家了！', 'The puppy has a home!')} <span class="stars">${fx.dogAuto ? '' : starStr(fx.stars)}</span><small>${T(`用了 ${Math.ceil(fx.dog.t)} 秒`, `${Math.ceil(fx.dog.t)} s`)}</small></h3></div></div><button class="cta next" id="fnext" type="button">${T('最後一關：🕵️ 表情偵探 →', 'Last: 🕵️ Face detective →')}</button><button class="ghost" id="fagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`;
      if (st === 'fail') mid = `<button class="cta" id="fagain" type="button">🔁 ${T('再試一次', 'Try again')}</button><button class="ghost wide" id="fdemo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>`;
    } else {
      const Q = M.QUIZ[Math.min(fx.q, M.QUIZ.length - 1)];
      if (st === 'quiz') mid = `<div class="choices abc" role="group" aria-label="${T('選一張臉', 'Pick a face')}">${Q.faces.map((_, i) => `<button type="button" data-ans="${i}" class="${fx.picked === Q.ok && i === Q.ok ? 'right' : fx.wrong === i ? 'wrong' : ''}" ${fx.picked === Q.ok ? 'disabled' : ''}><span class="big">${'ABC'[i]}</span></button>`).join('')}</div>${fx.picked === Q.ok ? `<button class="cta next" id="nextq" type="button">${fx.q < M.QUIZ.length - 1 ? T('下一題 →', 'Next question →') : T('完成！ →', 'Finish! →')}</button>` : ''}`;
      if (st === 'done') mid = `<div class="badge"><span class="big">🏅</span><b>${T('表情大師', 'Face master')}</b><span>${T('五張照片＋偵探考試都完成了！', 'Five photos and the detective test, all done!')}</span></div><button class="ghost" id="fagain" type="button">⟲ ${T('再考一次', 'Test again')}</button>`;
    }
    return `
      <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
      ${mid}
      ${r < 4 || r === 4 ? `<label class="xray"><input type="checkbox" id="xray" ${fx.overlay ? 'checked' : ''}> ${T('🩻 透視：看到臉上的肌肉', '🩻 X-ray: show the face muscles')}</label>` : ''}
      <ul class="missions rounds" aria-label="${T('任務', 'Missions')}">${ROUND_NAME.map((n, i) => `<li class="${faceBest[i] ? 'done' : ''}${i === r ? ' cur' : ''}"><button type="button" data-round="${i}" ${i > top && !faceBest[i] ? 'disabled' : ''}>${ROUND_ICO[i]} ${L(n)}</button><em>${faceBest[i] && i < 5 ? starStr(faceBest[i]) : i > top && !faceBest[i] ? '🔒' : ''}</em></li>`).join('')}</ul>
      ${dexHtml()}`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id || (document.activeElement?.dataset?.mus ? `mus-${document.activeElement.dataset.mus}` : null);
    panel.innerHTML = tab === 'engine' ? engineHtml() : faceHtml();
    if (tab === 'engine') {
      $('#go')?.addEventListener('click', () => startRun());
      panel.querySelectorAll('#retry').forEach((b) => b.addEventListener('click', retry));
      panel.querySelectorAll('#demo').forEach((b) => b.addEventListener('click', demo));
      $('#nextlv')?.addEventListener('click', () => selectLevel(eg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('face'));
      bindHold($('#bi'), (on) => { eg.held.bi = on; });
      bindHold($('#tri'), (on) => { eg.held.tri = on; });
      const kick = $('#kick');
      if (kick) { kick.addEventListener('pointerdown', (e) => { e.preventDefault(); kick.classList.add('down'); legPress(); }); kick.addEventListener('pointerup', () => kick.classList.remove('down')); kick.addEventListener('pointerleave', () => kick.classList.remove('down')); kick.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); legPress(); } }); kick.addEventListener('contextmenu', (e) => e.preventDefault()); }
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      engineKey = '';
    } else {
      $('#fgo')?.addEventListener('click', () => beginShoot());
      $('#snap')?.addEventListener('click', snap);
      $('#relax')?.addEventListener('click', relaxAll);
      $('#fnext')?.addEventListener('click', () => startRound(fx.r + 1));
      $('#fagain')?.addEventListener('click', () => startRound(fx.r));
      $('#fdemo')?.addEventListener('click', () => { startRound(4); beginShoot(true); });
      $('#nextq')?.addEventListener('click', nextQuestion);
      $('#xray')?.addEventListener('change', (e) => { fx.overlay = e.target.checked; });
      bindHold($('#brow'), (on) => { fx.dogHeld = on; });
      panel.querySelectorAll('[data-mus]').forEach((b) => { b.id = `mus-${b.dataset.mus}`; b.onclick = () => toggleMuscle(b.dataset.mus); });
      panel.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => answer(+b.dataset.ans); });
      panel.querySelectorAll('[data-round]').forEach((b) => { b.onclick = () => startRound(+b.dataset.round); });
      faceKeyStr = '';
    }
    panel.querySelectorAll('[data-card]').forEach((b) => { b.onclick = () => { eg.showCard = eg.showCard === b.dataset.card ? null : b.dataset.card; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    const playing = tab === 'engine' ? eg.stage === 'play' : fx.stage === 'shoot';
    $('.stage')?.classList.toggle('loose', !playing);
    if (tab === 'engine') updateEngine(); else updateFace();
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
  let engineKey = '', faceKeyStr = '';
  function updateEngine() {
    if (tab !== 'engine' || !$('#talk')) return;
    const s = eg.s, talk = engineTalk();
    const key = `${talk}|${s.bi}|${s.tri}|${eg.stage}`;
    if (key === engineKey) return; engineKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#bi')?.classList.toggle('on', !!s.bi && eg.stage === 'play');
    $('#tri')?.classList.toggle('on', !!s.tri && eg.stage === 'play');
    const lv = lvNow();
    canvas?.setAttribute('aria-label', lv.kind === 'arm'
      ? T(`${L(LEVEL_TEXT[lv.id].name)}：一隻看得到二頭肌和三頭肌的手臂。體力 ${Math.ceil(s.E)}。`, `${L(LEVEL_TEXT[lv.id].name)}: an arm showing the biceps and triceps. Energy ${Math.ceil(s.E)}.`)
      : T(`${L(LEVEL_TEXT[lv.id].name)}：一個小朋友在跳，旁邊放大看阿基里斯腱。體力 ${Math.ceil(s.E)}。`, `${L(LEVEL_TEXT[lv.id].name)}: a child hopping, with a close-up of the Achilles tendon. Energy ${Math.ceil(s.E)}.`));
  }
  function updateFace() {
    if (tab !== 'face' || !$('#talk')) return;
    const talk = faceTalk();
    const key = `${talk}|${fx.stage}|${fx.dog.up}`;
    if (key === faceKeyStr) return; faceKeyStr = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#brow')?.classList.toggle('on', !!fx.dog.up && fx.stage === 'shoot');
    canvas?.setAttribute('aria-label', fx.r === 4 ? T('收容所裡的小狗和一位路人。', 'A shelter puppy and a visitor.') : fx.r === 5 ? T('三張臉，選出真心的笑。', 'Three faces: pick the real smile.') : T(`一張臉。正在拉的肌肉：${M.FACE_MUSCLES.filter((k) => fx.m[k]).map((k) => L(MUSCLE[k].name)).join('、') || '沒有'}。`, `A face. Muscles pulling: ${M.FACE_MUSCLES.filter((k) => fx.m[k]).map((k) => L(MUSCLE[k].name)).join(', ') || 'none'}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (eg.stage === 'play') resetRun();
    if (fx.stage === 'shoot' && fx.r === 4) startRound(4);
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    resize(); renderPanel();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('人體無敵引擎', 'The body’s super engine')}</p>
          <h1>${T('肌肉<em>只會拉</em>！', 'Muscles <em>only pull</em>!')}</h1>
          <p class="sub">${T('伸手、微笑、跳起來，全都靠肌肉「拉」出來。肌肉不會推，所以要成對工作；腳跟還有一條像彈弓的肌腱，臉上更有直接拉動皮膚的表情肌。', 'Reaching, smiling, jumping: muscles pull to make it all happen. They cannot push, so they work in pairs. Your heel has a tendon like a slingshot, and your face has muscles that pull the skin itself.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="engine" aria-selected="${tab === 'engine'}"><span class="n">1</span><span class="t">💪 ${T('肌肉引擎', 'Muscle engine')}<small>${T('拉一拉：送果汁、放雞蛋、彈過跨欄', 'Pull to sip, set down an egg and spring over hurdles')}</small></span></button>
          <button type="button" role="tab" data-tab="face" aria-selected="${tab === 'face'}"><span class="n">2</span><span class="t">😁 ${T('表情大師', 'Face master')}<small>${T('拉臉上的肌肉做表情', 'Pull face muscles to make expressions')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage loose" aria-label="${T('遊戲畫面', 'Game picture')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('肌肉的三個祕密', 'Three secrets of muscles')}</h2>
          <div class="steps">
            <article><div class="ico">🪢</div><h3>${T('肌肉只會拉', 'Muscles only pull')}</h3><p>${T('肌肉收縮時變短，把骨頭拉過去，可是不會推。所以手臂前面有二頭肌負責彎、後面有三頭肌負責伸直，像拔河的兩隊。全身有 600 多條骨骼肌，常常就是這樣成對合作。', 'A muscle shortens to pull a bone, but it cannot push. So the biceps at the front of your arm bends it and the triceps at the back straightens it, like two tug-of-war teams. You have more than 600 skeletal muscles, and they often team up in pairs like this.')}</p></article>
            <article><div class="ico">🦵</div><h3>${T('腳跟的彈弓', 'A slingshot in your heel')}</h3><p>${T('阿基里斯腱是全身最粗、最強壯的肌腱，把小腿肌肉接到腳跟。跑跳時，它先被拉長、存下能量，再彈回去，讓肌肉不用做全部的工作。', 'The Achilles tendon is the thickest, strongest tendon in your body, joining the calf muscles to the heel. When you run and jump it stretches, stores energy and springs back, so your muscles do not have to do all the work.')}</p></article>
            <article><div class="ico">😁</div><h3>${T('會拉皮膚的肌肉', 'Muscles that pull skin')}</h3><p>${T('臉上很多肌肉不是只連在骨頭上，而是直接連到皮膚，一拉皮膚就動，變出表情。真心的笑連眼角都會擠；狗狗則演化出抬起眉毛內側的肌肉，做出無辜的狗狗眼。', 'Many face muscles attach right to the skin instead of only to bone, so pulling them moves the skin into an expression. A real smile crinkles the eyes too, and dogs evolved a muscle that lifts the inner eyebrow to make puppy-dog eyes.')}</p></article>
          </div>
          <p class="more">${T('肌肉大約佔大人體重的三到四成。全身最小的骨骼肌是耳朵裡的鐙骨肌，只有幾毫米長；臉上的表情肌大約 40 條左右（每個人、每本書數的都不太一樣）。想知道表情肌、狗狗眼、阿基里斯腱，還有肌肉怎麼和大腦「對話」？再聽下一集 SP.56〈解密表情大師與肌肉的記憶超能力〉。', 'Muscle makes up roughly a third or more of an adult’s body weight. The smallest skeletal muscle, the stapedius in your ear, is only a few millimetres long, and the face has about 40 expression muscles (people and books count them a little differently). Want more on face muscles, puppy eyes, the Achilles tendon and how muscles “talk” to the brain? Listen to the next episode, SP.56.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：肌肉的三大家族、肌肉裡的分子彈簧、成對工作的拮抗肌，還有最迷你的鐙骨肌。下一集 SP.56 還有表情大師、狗狗眼和阿基里斯腱。', 'This experiment game goes with this episode of Science Good Listen: the three muscle families, the molecular springs inside muscles, muscles that work in opposing pairs and the tiny stapedius. The next episode, SP.56, adds face muscles, puppy eyes and the Achilles tendon.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的身體樂園島聽故事', 'Listen on Body Park Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/s56/">${T('下一集：SP.56 表情大師', 'Next: SP.56 Face masters')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); engineKey = ''; faceKeyStr = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.style.touchAction = 'manipulation';
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), x = wx(e.clientX - r.left), y = wy(e.clientY - r.top);
      if (tab === 'engine') {
        if (eg.stage === 'ready') { startRun(); return; }
        if (!isArm()) { e.preventDefault(); legPress(); }
        return;
      }
      if (fx.r === 4) { if (fx.stage === 'ready') beginShoot(); if (fx.stage === 'shoot' && !fx.dogAuto) { ac(); fx.dogHeld = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } } return; }
      if (fx.r === 5) { if (fx.stage === 'quiz') { const i = Math.round(x / 180) + 1; if (i >= 0 && i <= 2 && Math.abs(x - (i - 1) * 180) < 90) answer(i); } return; }
      let bestK = null, bd = 1e9;
      for (const k of M.FACE_MUSCLES) for (const [px, py] of MUS_POS[k]) { const d = Math.hypot(x - px, y - 6 - py) / MUS_R[k]; if (d < 1.25 && d < bd) { bd = d; bestK = k; } }
      if (bestK) toggleMuscle(bestK);
    };
    canvas.onpointerup = canvas.onpointercancel = () => { if (tab === 'face' && fx.r === 4) fx.dogHeld = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：手臂 ↑／W 二頭肌、↓／S 三頭肌；腿 空白鍵／↑／Enter；表情 1～6 拉肌肉、P 拍照；狗狗 按住空白鍵或 ↑
  const K_BI = ['ArrowUp', 'w', 'W'], K_TRI = ['ArrowDown', 's', 'S'], K_LEG = [' ', 'ArrowUp', 'w', 'W', 'Enter'];
  // 空白鍵在任何狀態都不要讓整頁往下捲（輸入框、按鈕、連結照常使用空白鍵）
  window.addEventListener('keydown', (e) => {
    if (e.key !== ' ' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t && t.closest && t.closest('input, textarea, select, button, a, summary, [contenteditable], [role=button], [role=tab]')) return;
    e.preventDefault();
  });
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-card], [data-round], input')) return;
    if (tab === 'engine') {
      if (eg.stage === 'play' && !eg.demo) {
        if (isArm()) { if (K_BI.includes(e.key)) { eg.keys.bi = true; e.preventDefault(); } else if (K_TRI.includes(e.key)) { eg.keys.tri = true; e.preventDefault(); } }
        else if (K_LEG.includes(e.key)) { if (!e.repeat) legPress(); e.preventDefault(); }
      } else if (eg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startRun(); e.preventDefault(); }
    } else {
      if (fx.r < 4 && /^[1-6]$/.test(e.key)) { toggleMuscle(M.FACE_MUSCLES[+e.key - 1]); e.preventDefault(); }
      else if (fx.r < 4 && (e.key === 'p' || e.key === 'P')) { snap(); e.preventDefault(); }
      else if (fx.r === 4 && (e.key === ' ' || e.key === 'ArrowUp') && (onBody || t.id === 'brow')) { if (fx.stage === 'ready') beginShoot(); fx.dogHeld = fx.stage === 'shoot'; e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => {
    if (K_BI.includes(e.key)) eg.keys.bi = false;
    if (K_TRI.includes(e.key)) eg.keys.tri = false;
    if (e.key === ' ' || e.key === 'ArrowUp') fx.dogHeld = false;
  });
  window.addEventListener('blur', () => { eg.keys = { bi: false, tri: false }; eg.held = { bi: false, tri: false, leg: false }; fx.dogHeld = false; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[viewKey()], k = reduce ? 1 : 1 - Math.exp(-dt * 8);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'engine') { stepEngine(dt); if (isArm()) drawArmScene(); else drawLegScene(); }
      else { stepFace(dt); drawFaceScene(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared.length) { eg.lv = unlockedLevel(); eg.s = fresh(); }
  { const r = unlockedRound(); fx.r = Math.min(r, 5); fx.stage = fx.r === 5 ? 'quiz' : 'ready'; }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__musclepull = { eg, fx, M, startRun, retry, demo, selectLevel, setTab, legPress, startRound, beginShoot, toggleMuscle, snap, answer, nextQuestion, relaxAll, play(i) { if (i !== undefined) eg.lv = i; resetRun(); resize(); eg.auto = true; startRun(); }, dogDemo() { startRound(4, true); beginShoot(true); }, get cards() { return cards; }, get cleared() { return cleared; }, get best() { return best; }, get faceBest() { return faceBest; }, get cam() { return cam; } };
})();
