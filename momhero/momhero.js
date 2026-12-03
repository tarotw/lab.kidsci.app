'use strict';
// 媽媽是超級英雄——懷孕九個月，把被子宮擠到的胃和腸子搬開、送鈣和鐵給寶寶（肚子裡的大搬家），
// 再當一天新手爸媽，看懂寶寶的暗號、全家輪流照顧（24 小時不打烊）。規則和數字來自 momhero-model.js。
(() => {
  const C = window.CONFIG, M = window.MomheroModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'belly';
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
    early: { ico: '🌱', name: ['第 1–3 個月', 'Months 1–3'], short: ['1–3 月', 'Mo 1–3'] },
    middle: { ico: '🦴', name: ['第 4–6 個月', 'Months 4–6'], short: ['4–6 月', 'Mo 4–6'] },
    late: { ico: '🍉', name: ['第 7–9 個月', 'Months 7–9'], short: ['7–9 月', 'Mo 7–9'] },
    marathon: { ico: '🏃‍♀️', name: ['九個月馬拉松', 'Nine-month marathon'], short: ['馬拉松', 'Marathon'] },
  };
  const READY = {
    early: ['寶寶剛住進媽媽肚子裡的<b>子宮</b>，子宮只有拳頭那麼大，可是每個月都會長大！看到<b>粉紅色虛線</b>，就是子宮下個月要長到的地方：<b>用手指把器官拖走</b>。膀胱快滿了點 <b>🚽</b>，食物飄出來就<b>點一下</b>給媽媽吃。', 'The baby has just moved into the <b>womb</b> inside Mom. It is only as big as a fist, but it grows every month! A <b>pink dashed line</b> shows where it will grow next month: <b>drag the organs out of the way</b>. Tap <b>🚽</b> when the bladder is nearly full, and <b>tap food</b> to feed Mom.'],
    middle: ['子宮長出骨盆、往上長了！寶寶的骨頭在長，要很多<b>鈣 🦴</b>；媽媽要多做血，要<b>鐵 🩸</b>。兩條都別讓它用完。', 'The womb has grown up out of the pelvis! The baby\'s bones are growing and need lots of <b>calcium 🦴</b>, and Mom is making extra blood, which needs <b>iron 🩸</b>. Don\'t let either run out.'],
    late: ['最後三個月，子宮會一路頂到<b>肋骨下面</b>！胃會被往上推，最上面那排貼著<b>肺</b>，放太多東西媽媽會喘。小心 <b>🍭 糖果</b>，它沒有鈣也沒有鐵。', 'In the last three months the womb pushes all the way up <b>under the ribs</b>! The stomach gets pushed up, and the top row touches the <b>lungs</b>, so filling it makes Mom breathless. Watch out for <b>🍭 sweets</b>: no calcium, no iron.'],
    marathon: ['<b>九個月的極限馬拉松！</b>從拳頭大小一路長到像西瓜，每 4 秒就過一個月。這就是媽媽真正經歷的：一直搬家、一直餵寶寶、一直跑廁所。加油！', '<b>The nine-month marathon!</b> From the size of a fist all the way to a watermelon, with a new month every 4 seconds. This is what Mom really goes through: moving organs, feeding the baby and running to the toilet, nonstop. Go!'],
  };
  const FAIL = {
    gut: ['<b>腸子被子宮壓扁了！</b>媽媽的肚子脹脹的、好不舒服。', '<b>The intestines got squashed by the womb!</b> Mom\'s tummy feels bloated and sore.'],
    stomach: ['<b>胃被擠到了，胃灼熱！</b>胃被往上推，胃酸跑上來，胸口熱熱痛痛的。', '<b>The stomach got squashed: heartburn!</b> Pushed up, it lets stomach acid creep up, and Mom\'s chest burns.'],
    lung: ['<b>媽媽好喘！</b>最上面那排放太多東西，頂到肺，吸不到空氣。', '<b>Mom is out of breath!</b> Too much in the top row presses on her lungs.'],
    bladder: ['<b>膀胱滿了，好想上廁所！</b>子宮壓著膀胱，尿一下子就裝滿。', '<b>The bladder is full and Mom really needs the toilet!</b> The womb presses on it, so it fills up fast.'],
    ca: ['<b>鈣用完了！</b>寶寶長骨頭要鈣，媽媽吃不夠，就從媽媽身上拿，媽媽好累。', '<b>Out of calcium!</b> The baby needs calcium for its bones, and if Mom does not eat enough it takes hers, so Mom gets worn out.'],
    fe: ['<b>鐵用完了！</b>媽媽要多做很多血送給寶寶，做血要鐵，缺鐵會頭暈、好累。', '<b>Out of iron!</b> Mom makes lots of extra blood for the baby, and blood needs iron. Without it she feels dizzy and tired.'],
    candy: ['<b>糖果吃太多了！</b>糖果沒有鈣也沒有鐵，寶寶和媽媽都沒拿到養分。', '<b>Too many sweets!</b> They have no calcium and no iron, so neither Mom nor the baby gets anything useful.'],
  };
  const FIX = {
    gut: ['改進：粉紅色虛線一出現，就<b>先把會被壓到的器官拖走</b>（它會閃黃色）。', 'Fix: as soon as the pink dashed line appears, <b>drag away the organs it will cover</b> (they blink yellow).'],
    stomach: ['改進：胃只能放在<b>上面四排</b>，先替它留一個空位；被擠扁的胃也吃不下東西。', 'Fix: the stomach can only go in the <b>top four rows</b>, so save it a space; a squashed stomach can\'t take food either.'],
    lung: ['改進：最上面那排<b>能空就空</b>，把小塊的腸子塞到兩邊和下面。', 'Fix: keep the top row <b>as empty as you can</b> and tuck small pieces of intestine down the sides and at the bottom.'],
    bladder: ['改進：膀胱的黃色快滿時，<b>點 🚽 去廁所</b>。', 'Fix: when the bladder is nearly full of yellow, <b>tap 🚽 to go to the toilet</b>.'],
    ca: ['改進：多點 <b>🥛 牛奶、🐟 小魚、🥬 青菜</b>，看右上角的 🦴 條。', 'Fix: tap <b>🥛 milk, 🐟 little fish and 🥬 greens</b>, and watch the 🦴 bar.'],
    fe: ['改進：多點 <b>🥩 肉、🥬 青菜</b>，看右上角的 🩸 條。', 'Fix: tap <b>🥩 meat and 🥬 greens</b>, and watch the 🩸 bar.'],
    candy: ['改進：<b>不要點 🍭</b>，讓它飄走，等有營養的食物。', 'Fix: <b>leave the 🍭 alone</b> and wait for food with something good in it.'],
  };
  const WIN = {
    early: ['<b>撐過前三個月了！</b>子宮已經比拳頭大，一直壓著膀胱，所以懷孕初期的媽媽常常跑廁所。', '<b>You made it through the first three months!</b> The womb is already bigger than a fist and presses on the bladder, which is why Mom keeps running to the toilet early on.'],
    middle: ['<b>第 6 個月了！</b>子宮往上長出骨盆，把腸子推到旁邊；寶寶的骨頭變硬，需要很多鈣。', '<b>Month 6!</b> The womb has grown up out of the pelvis and pushed the intestines aside, and the baby\'s bones are getting harder and need lots of calcium.'],
    late: ['<b>第 9 個月，寶寶準備好了！</b>子宮頂到肋骨下面，胃被推上去、肺沒空間，難怪媽媽會胃灼熱又喘。媽媽的血液也多了大約四到五成，心臟一直在加班。', '<b>Month 9, and the baby is ready!</b> The womb reaches up under the ribs, squeezing the stomach and lungs, which is why Mom gets heartburn and feels breathless. Her blood has grown by roughly 40–50%, and her heart works overtime.'],
    marathon: ['<b>九個月的馬拉松跑完了！</b>子宮從拳頭大長到像西瓜，器官一直搬家，心臟和血液一直加班。媽媽真的是不穿披風的超級英雄，<b>快去抱抱她！</b>', '<b>The nine-month marathon is done!</b> The womb grew from a fist to a watermelon, the organs kept moving and the heart and blood worked overtime. Mom really is a superhero without a cape. <b>Go and give her a hug!</b>'],
  };
  const ORGAN = {
    st: ['胃', 'Stomach'], i1: ['小腸', 'Small intestine'], i2: ['大腸', 'Large intestine'], i3: ['小腸', 'Small intestine'], i4: ['大腸', 'Large intestine'],
  };
  const FOOD_ICO = { milk: '🥛', fish: '🐟', greens: '🥬', meat: '🥩', candy: '🍭' };
  const DAY_FAIL = {
    alone: ['<b>媽媽累倒了！</b>剛生完寶寶，身體還在恢復，一個人照顧 24 小時，誰都撐不住。', '<b>Mom is worn out!</b> Her body is still recovering from the birth, and nobody can look after a baby alone for 24 hours.'],
    tired: ['<b>大家都累壞了！</b>寶寶一直哭，睡覺的人也睡不好。', '<b>Everyone is exhausted!</b> The baby kept crying, so even the parent in bed could not rest.'],
  };
  const DAY_FIX = {
    alone: ['改進：力氣變少時按 <b>🔄 換人接班</b>，讓媽媽去睡覺。夜裡爸爸可以用<b>奶瓶</b>餵。', 'Fix: when energy runs low press <b>🔄 Swap</b> and let Mom sleep. At night Dad can feed with a <b>bottle</b>.'],
    tired: ['改進：寶寶一出現<b>暗號</b>就照顧，不要等它大哭；早一點換班。', 'Fix: look after the baby as soon as you see a <b>signal</b>, before it cries, and swap a bit earlier.'],
  };
  const CARE = {
    feed: { ico: '🍼', name: ['餵奶', 'Feed'] },
    diaper: { ico: '🧷', name: ['換尿布', 'Change'] },
    rock: { ico: '🎵', name: ['哄睡', 'Rock'] },
  };
  const CUE = {
    hungry: { ico: '👄', name: ['找奶、吸手', 'Rooting, sucking hands'], want: 'feed' },
    wet: { ico: '💧', name: ['扭來扭去', 'Wriggling'], want: 'diaper' },
    sleepy: { ico: '🥱', name: ['打哈欠、揉眼睛', 'Yawning, rubbing eyes'], want: 'rock' },
  };
  const REC = {
    grow: { ico: '🍉', name: ['子宮大變身', 'The growing womb'], text: ['子宮在懷孕前大約一個拳頭大，九個月後長到像西瓜，從骨盆一路頂到肋骨下面。生完寶寶後，大約六週慢慢縮回去。', 'Before pregnancy the womb is about the size of a fist; nine months later it is like a watermelon, reaching from the pelvis up under the ribs. After the birth it slowly shrinks back over about six weeks.'], how: ['過第 1 關', 'Clear level 1'] },
    burn: { ico: '🔥', name: ['胃灼熱', 'Heartburn'], text: ['胃被往上推，懷孕的荷爾蒙又讓胃和食道之間的「門」變鬆，胃酸就容易跑上來，胸口熱熱的。少量多餐會好一點。', 'The stomach gets pushed up, and pregnancy hormones loosen the “door” between the stomach and the food pipe, so acid creeps up and the chest burns. Small, frequent meals help.'], how: ['胃被擠到一次', 'Get the stomach squashed once'] },
    pee: { ico: '🚽', name: ['一直跑廁所', 'Always needing to pee'], text: ['子宮壓著膀胱，膀胱裝不了多少尿，媽媽就常常要跑廁所，懷孕初期和最後幾個月最明顯。', 'The womb presses on the bladder so it cannot hold much, and Mom keeps needing the toilet, especially early on and in the last few months.'], how: ['去廁所 6 次', 'Go to the toilet 6 times'] },
    heart: { ico: '❤️', name: ['心臟加班', 'Heart overtime'], text: ['懷孕時媽媽的血液大約多出四到五成，心臟每分鐘送出去的血也多很多，才能把氧氣和養分送給寶寶。', 'In pregnancy Mom\'s blood grows by roughly 40–50%, and her heart pumps much more blood every minute to carry oxygen and food to the baby.'], how: ['過第 3 關', 'Clear level 3'] },
    brain: { ico: '🧠', name: ['媽媽的大腦', "Mom's brain"], text: ['2016 年，科學家用 MRI 比較第一次當媽媽的人懷孕前後的大腦，發現一些和「了解別人的想法和感受」有關的區域改變了，而且至少維持兩年。', 'In 2016 scientists used MRI to compare first-time mothers\' brains before and after pregnancy and found that some areas linked to understanding other people\'s thoughts and feelings had changed, for at least two years.'], how: ['過第 4 關', 'Clear level 4'] },
    night: { ico: '🌙', name: ['撐過第一天', 'The first day'], text: ['新生兒一天大約要喝 8–12 次奶，白天晚上都一樣。全家輪流照顧，剛生完寶寶的媽媽才能休息、恢復。', 'Newborns feed about 8 to 12 times a day, day and night. When the whole family takes turns, Mom can rest and recover from the birth.'], how: ['撐過 24 小時', 'Last 24 hours'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-momhero-records', []).filter((k) => REC[k]);
  let cleared = load('kidsci-momhero-levels', {}); if (typeof cleared !== 'object' || !cleared || Array.isArray(cleared)) cleared = {};   // {關卡: 最好幾顆星}
  let dayBest = load('kidsci-momhero-day', null); if (typeof dayBest !== 'object' || Array.isArray(dayBest)) dayBest = null;
  let tripsAll = +load('kidsci-momhero-trips', 0) || 0;
  const bg = { lv: 0, s: M.start(0), stage: 'ready', demo: false, auto: false, fails: 0, tries: 1, drag: null, sel: null, disp: {}, ut: null, note: '', noteT: 0, acd: 0, fresh: null, showRec: null, fly: [], endT: 0, warned: -1, lastStars: 0, newBest: false };
  const dg = { d: M.dayStart(1), stage: 'ready', demo: false, auto: false, fails: 0, acd: 0, note: '', noteT: 0, last: null, fx: [], endT: 0 };
  const unlockedLevel = () => { let top = 0; M.LEVELS.forEach((_, i) => { if (cleared[i]) top = i + 1; }); return Math.min(M.LEVELS.length - 1, top); };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); bg.fresh = id; save('kidsci-momhero-records', records);
    setTimeout(() => floatText(`${REC[id].ico} ${T('新卡片！', 'New card!')}`, null, 0.2), 500);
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
  // 這個遊戲多的幾種聲音
  function sad() { tone('triangle', 420, 170, 0.55, 0.13); tone('sine', 300, 120, 0.6, 0.08, 0.12); }
  function squish() { tone('sine', 260, 80, 0.28, 0.2); burst('bandpass', 700, 220, 0.25, 0.12, 0, 2); }
  function thump() { tone('sine', 78, 46, 0.14, 0.32); tone('sine', 70, 42, 0.14, 0.26, 0.2); }
  function gulp() { pop(620, 0.13); setTimeout(() => pop(820, 0.08), 70); }
  function flush() { burst('lowpass', 1600, 180, 0.9, 0.28); tone('sine', 900, 300, 0.4, 0.04, 0.1); }
  function wah() { tone('sawtooth', 520, 700, 0.22, 0.035); tone('sawtooth', 700, 460, 0.38, 0.035, 0.22); }
  function lullaby() { [523, 659, 784, 659].forEach((f, i) => tone('sine', f, f * 0.98, 0.3, 0.07, i * 0.22)); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false;
  const VIEW = { belly: { x0: -236, x1: 236, y0: -26, y1: 545 }, day: { x0: -262, x1: 262, y0: -205, y1: 252 } };
  const view = { ...VIEW.belly };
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
    Object.assign(view, VIEW[tab]); fit();
  }
  function world() { const j = shake > 0 ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(30,14,40,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(sx(x), lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, sy(y));
    ctx.fillStyle = color; ctx.fillText(text, px, sy(y));
    world();
  }
  /** 在世界座標裡畫表情符號（跟著畫面縮放）。 */
  function emoji(ch1, x, y, size) { ctx.font = `${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch1, x, y + size * 0.05); }
  /** 飄出來的字：一樣的字合併（重新跳一次），不一樣的字往下錯開。fx/fy 是畫布上的比例位置（null＝正中間）。 */
  function floatText(text, fx = null, fy = 0.35) {
    const box = $('#float'); if (!box) return;
    for (const el of box.children) if (el.textContent === text) { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; clearTimeout(el._t); el._t = setTimeout(() => el.remove(), 1600); return; }
    const el = document.createElement('span');
    el.textContent = text;
    el.style.left = `${clamp((fx ?? 0.5) * cw, 90, Math.max(90, cw - 90))}px`;
    el.style.top = `${clamp(fy * ch + box.children.length * 46, 50, ch - 30)}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  // ---------- 粒子：彩帶、愛心、星星、水滴 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'heart') { p.vy -= 10 * dt; p.vx *= 1 - dt; }
      else if (p.kind === 'drop') p.vy += 300 * dt;
      else if (p.kind === 'spark') p.vy += 60 * dt;
    }
  }
  function heartPath(x, y, r) { ctx.beginPath(); ctx.moveTo(x, y + r * 0.9); ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.7, y - r * 1.3, x, y - r * 0.45); ctx.bezierCurveTo(x + r * 0.7, y - r * 1.3, x + r * 1.6, y - r * 0.2, x, y + r * 0.9); }
  function drawParts() {
    for (const p of parts) {
      const a = Math.min(1, p.life / p.max * 2);
      ctx.globalAlpha = a;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'heart') { ctx.fillStyle = p.col || '#ff6f91'; heartPath(p.x, p.y, p.r); ctx.fill(); }
      else if (p.kind === 'drop') { ctx.fillStyle = p.col || '#bfe8ff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'zz') { ctx.fillStyle = '#d9e4ff'; ctx.font = `700 ${p.r}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillText('z', p.x, p.y); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y, n = 70) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff', '#c9a7ff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function hearts(x, y, n = 12) { for (let i = 0; i < n; i++) puff(x + rnd(-40, 40), y + rnd(-20, 20), rnd(-40, 40), rnd(-90, -30), 'heart', rnd(6, 11), rnd(1.2, 2.2), ['#ff6f91', '#ff9ab5', '#ffc2d4'][i % 3]); }

  // ---------- 玩法一：肚子裡的大搬家 ----------
  const CELL = 40, GX0 = -M.COLS * CELL / 2, GY0 = 150, GY1 = GY0 + M.ROWS * CELL;
  const cellX = (c) => GX0 + c * CELL, cellY = (r) => GY0 + r * CELL;
  const LANE = [[-203, 212], [-203, 312], [-203, 412], [203, 212], [203, 312], [203, 412]];
  const TOILET_POS = [-203, 503];
  const lvNow = () => M.level(bg.lv);
  const halfWidths = (m) => { const out = Array(M.ROWS).fill(0); for (const [r, w] of Object.entries(M.UTERUS[clamp(m, 1, 9)])) out[+r] = w * CELL / 2; return out; };
  function resetBelly() {
    Object.assign(bg, { s: M.start(bg.lv, (Math.random() * 1e9) | 0), stage: 'ready', demo: false, auto: false, drag: null, sel: null, note: '', noteT: 0, acd: 0, fly: [], endT: 0, warned: -1, newBest: false });
    bg.disp = {}; for (const id of M.IDS) bg.disp[id] = { x: cellX(bg.s.pos[id][1]), y: cellY(bg.s.pos[id][0]) };
    const hw = halfWidths(bg.s.month); bg.ut = { from: hw, to: hw, k: 1, mf: bg.s.month, m0: bg.s.month };
    parts.length = 0; $('#float')?.replaceChildren();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || bg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); bg.lv = i; bg.tries = 1; bg.fails = 0; bg.showRec = null; resetBelly(); pop(560, 0.1); renderPanel();
  }
  function stickStage(on) { $('.stage')?.classList.toggle('stick', !!on); }
  function startBelly(demo = false) {
    if (bg.stage === 'play') return;
    ac(); if (bg.stage !== 'ready') resetBelly();
    bg.demo = !!demo; bg.stage = 'play'; bg.showRec = null;
    tone('sine', 330, 660, 0.3, 0.1); thump(); renderPanel(); stickStage(true);
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (bg.stage === 'play') return; bg.tries++; resetBelly(); startBelly(); }
  function demo() { if (bg.stage === 'play') return; resetBelly(); startBelly(true); }
  function note(k, t = 2.4) { bg.note = k; bg.noteT = t; }
  function doMove(id, r, c) {
    if (bg.stage !== 'play') return 'stage';
    const was = M.isSqueezed(bg.s, id), res = M.move(bg.s, id, r, c);
    if (res === 'ok') {
      pop(was ? 760 : 560, 0.1);
      if (was) { const d = bg.disp[id]; for (let i = 0; i < 8; i++) puff(d.x + 40, d.y + 30, rnd(-60, 60), rnd(-80, -10), 'spark', rnd(2, 4), rnd(0.4, 0.8), '#fff3b0'); }
      bg.sel = id;
    } else if (res !== 'same') { tone('square', 200, 140, 0.12, 0.06); note(res === 'low' ? 'low' : res === 'uterus' ? 'onut' : 'nofit', 2); }
    updateBelly();
    return res;
  }
  function doEat(fid) {
    if (bg.stage !== 'play') return 'stage';
    const f = bg.s.foods.find((x) => x.id === fid); if (!f) return 'gone';
    const res = M.eat(bg.s, fid);
    const [x, y] = LANE[f.lane];
    if (res === 'ok') { gulp(); bg.fly.push({ kind: 'food', ico: FOOD_ICO[f.kind], x0: x, y0: y, t: 0, ca: M.FOODS[f.kind].ca, fe: M.FOODS[f.kind].fe }); }
    else if (res === 'junk') { tone('sine', 500, 260, 0.3, 0.1); bg.fly.push({ kind: 'food', ico: '🍭', x0: x, y0: y, t: 0, ca: 0, fe: 0 }); note('junk'); floatText(T('🍭 沒有營養！', '🍭 Nothing useful!'), sx(x) / cw, 0.42); }
    else if (res === 'full') { tone('square', 220, 150, 0.15, 0.07); note('full'); floatText(T('胃被擠扁，吃不下！', 'Squashed stomach: no room!'), 0.5, 0.42); }
    updateBelly();
    return res;
  }
  function doToilet() {
    if (bg.stage !== 'play' || !M.toilet(bg.s)) return false;
    flush(); tripsAll++; save('kidsci-momhero-trips', tripsAll);
    for (let i = 0; i < 12; i++) puff(TOILET_POS[0], TOILET_POS[1] - 10, rnd(-50, 50), rnd(-120, -40), 'drop', rnd(2, 4), rnd(0.5, 0.9), '#bfe8ff');
    if (!bg.demo && tripsAll >= 6) unlock('pee');
    renderPanel();
    return true;
  }
  function finishBelly(res) {
    const s = bg.s, lv = lvNow();
    bg.endT = 0; bg.drag = null; stickStage(false);
    bg.fresh = null;
    if (s.burned && !bg.demo) unlock('burn');
    if (res === 'win') {
      bg.stage = 'win'; bg.lastStars = M.stars(s);
      confetti(0, 120, 90); hearts(0, 300, 16); ding(); setTimeout(ding, 260); setTimeout(() => lullaby(), 500);
      floatText(lv.m1 === 9 ? T('寶寶準備好了！', 'Baby is ready!') : T(`第 ${lv.m1} 個月！`, `Month ${lv.m1}!`), null, 0.3);
      if (!bg.demo) {
        bg.newBest = (cleared[bg.lv] || 0) < bg.lastStars;
        cleared[bg.lv] = Math.max(cleared[bg.lv] || 0, bg.lastStars); save('kidsci-momhero-levels', cleared);
        if (lv.id === 'early') unlock('grow');
        if (lv.id === 'late') unlock('heart');
        if (lv.id === 'marathon') unlock('brain');
      }
    } else {
      bg.stage = 'fail'; bg.fails++; sad(); if (!reduce) shake = 0.5;
      try { if (!reduce && navigator.vibrate) navigator.vibrate([80, 60, 120]); } catch { /* 沒關係 */ }
      floatText(T('媽媽撐不住了……', 'Mom can\'t go on…'), null, 0.3);
    }
    renderPanel();
  }
  function stepBelly(dt) {
    stepParts(dt);
    bg.noteT = Math.max(0, bg.noteT - dt);
    // 子宮長大的動畫
    const u = bg.ut; if (u.k < 1) u.k = Math.min(1, u.k + dt / (reduce ? 0.05 : 0.7));
    // 器官滑到新位置
    for (const id of M.IDS) { const d = bg.disp[id], [r, c] = bg.s.pos[id]; if (bg.drag && bg.drag.id === id) continue; const k = Math.min(1, dt * 14); d.x = mix(d.x, cellX(c), k); d.y = mix(d.y, cellY(r), k); }
    for (const f of bg.fly) f.t += dt;
    for (let i = bg.fly.length - 1; i >= 0; i--) {
      const f = bg.fly[i];
      if (f.kind === 'food' && f.t > 0.4) { bg.fly.splice(i, 1); if (f.ca || f.fe) bg.fly.push({ kind: 'nut', t: 0, ca: f.ca, fe: f.fe }); }
      else if (f.kind === 'nut' && f.t > 1.1) bg.fly.splice(i, 1);
    }
    if (bg.stage !== 'play') { if (bg.stage !== 'ready') bg.endT += dt; return; }
    const s = bg.s;
    // 隊長示範／自動駕駛
    if (bg.demo || bg.auto) {
      bg.acd -= dt;
      if (bg.acd <= 0) {
        const a = M.autopilot(s);
        if (a) { bg.acd = bg.demo ? 0.55 : 0.3; if (a.a === 'move') doMove(a.id, a.r, a.c); else if (a.a === 'eat') doEat(a.fid); else doToilet(); }
      }
    }
    const before = { ca: s.ca, fe: s.fe, bl: s.bl };
    const ev = M.step(s, dt);
    for (const e of ev) {
      if (e.e === 'month') {
        bg.ut = { from: halfWidths(e.m - 1), to: halfWidths(e.m), k: 0, m0: e.m - 1 };
        thump(); floatText(T(`第 ${e.m} 個月`, `Month ${e.m}`), null, 0.2);
        renderPanel();
      } else if (e.e === 'squeeze') {
        squish(); if (!reduce) shake = 0.25;
        floatText(e.id === 'st' ? T('🔥 胃被擠到了！', '🔥 Stomach squashed!') : T('😖 腸子被壓到了！', '😖 Intestine squashed!'), sx(bg.disp[e.id].x + 40) / cw, 0.32);
      } else if (e.e === 'food') pop(980, 0.05);
      else if (e.e === 'win' || e.e === 'fail') { finishBelly(e.e); return; }
    }
    if (before.bl < 80 && s.bl >= 80) { tone('sine', 880, 660, 0.18, 0.06); floatText(T('🚽 膀胱快滿了！', '🚽 Bladder nearly full!'), 0.3, 0.6); }
    if (before.ca > 15 && s.ca <= 15) floatText(T('🦴 鈣快沒了！', '🦴 Calcium low!'), 0.75, 0.25);
    if (lvNow().fe && before.fe > 15 && s.fe <= 15) floatText(T('🩸 鐵快沒了！', '🩸 Iron low!'), 0.75, 0.25);
    const soon = M.untilNext(s) < M.WARN;
    if (soon && bg.warned !== s.month) { bg.warned = s.month; tone('sine', 660, 880, 0.15, 0.05); tone('sine', 660, 880, 0.15, 0.05, 0.2); }
    updateBelly();
  }

  // ----- 畫媽媽 -----
  function drawFace(x, y, sz, mood) {
    ctx.fillStyle = '#3a2430'; ctx.strokeStyle = '#3a2430'; ctx.lineWidth = sz * 0.09; ctx.lineCap = 'round';
    if (mood === 'squeeze') {
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + d * sz * 0.42, y - sz * 0.12); ctx.lineTo(x + d * sz * 0.22, y); ctx.lineTo(x + d * sz * 0.42, y + sz * 0.12); ctx.stroke(); }
      ctx.beginPath(); for (let k = 0; k <= 4; k++) ctx.lineTo(x - sz * 0.22 + k * sz * 0.11, y + sz * 0.32 + (k % 2 ? -1 : 1) * sz * 0.06); ctx.stroke();
    } else {
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(x + d * sz * 0.3, y, sz * 0.09, 0, 7); ctx.fill(); }
      ctx.beginPath();
      if (mood === 'warn') ctx.arc(x, y + sz * 0.3, sz * 0.08, 0, 7); else ctx.arc(x, y + sz * 0.16, sz * 0.18, 0.2, Math.PI - 0.2);
      mood === 'warn' ? ctx.fill() : ctx.stroke();
    }
  }
  function drawMom() {
    const s = bg.s, comfort = s.comfort, won = bg.stage === 'win';
    // 披風：過關才出現（不穿披風的超級英雄，終於拿到披風了！）
    if (won) {
      const k = ease(Math.min(1, bg.endT / 0.8)), fl = Math.sin(time * 5) * 10;
      ctx.fillStyle = '#e2344b'; ctx.beginPath(); ctx.moveTo(-120, 104); ctx.lineTo(120, 104);
      ctx.quadraticCurveTo(200 * k + 60, 330, 210 * k + 40 + fl, 520 * k + 100 * (1 - k)); ctx.lineTo(-210 * k - 40 - fl, 520 * k + 100 * (1 - k)); ctx.quadraticCurveTo(-200 * k - 60, 330, -120, 104); ctx.fill();
    }
    // 身體（看得到裡面的 X 光版）
    ctx.fillStyle = '#f2b79b';
    ctx.beginPath(); ctx.moveTo(-18, 66); ctx.lineTo(-20, 96); ctx.quadraticCurveTo(-120, 96, -168, 128); ctx.quadraticCurveTo(-196, 150, -194, 200); ctx.lineTo(-192, 470); ctx.quadraticCurveTo(-190, 540, -120, 540); ctx.lineTo(120, 540); ctx.quadraticCurveTo(190, 540, 192, 470); ctx.lineTo(194, 200); ctx.quadraticCurveTo(196, 150, 168, 128); ctx.quadraticCurveTo(120, 96, 20, 96); ctx.lineTo(18, 66); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c98d74'; ctx.lineWidth = 3; ctx.stroke();
    // 肚子裡面
    ctx.fillStyle = '#fde9df'; rr(GX0 - 10, 96, M.COLS * CELL + 20, GY1 - 96 + 14, 34); ctx.fill();
    // 胸口：肺和心臟
    const top = M.topCells(s), squash = clamp(1 - top * 0.07 - (M.uterusTop(s.month) <= 1 ? 0.12 : 0), 0.5, 1), breathe = 1 + Math.sin(time * (2 + (1 - squash) * 6)) * 0.04;
    for (const d of [-1, 1]) {
      const h = 50 * squash * breathe, cy = 148 - h / 2;
      ctx.fillStyle = squash < 0.75 ? '#f7a6a6' : '#f7b6c2'; ctx.strokeStyle = '#d97c8f'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(d * 62, cy, 46, h / 2, d * 0.12, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(200,90,110,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(d * 30, cy - h * 0.2); ctx.quadraticCurveTo(d * 60, cy, d * 80, cy + h * 0.25); ctx.stroke();
    }
    ctx.strokeStyle = '#e5a0a8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 96); ctx.lineTo(0, 118); ctx.stroke();
    const rate = 1.1 + s.month * 0.07, beat = Math.pow(Math.max(0, Math.sin(time * rate * Math.PI * 2)), 8);
    ctx.fillStyle = '#e2344b'; heartPath(6, 124, 13 * (1 + beat * 0.18)); ctx.fill();
    // 橫膈膜
    ctx.strokeStyle = top ? '#ff8a8a' : '#d99a8c'; ctx.lineWidth = top ? 3.5 : 2.5; ctx.beginPath(); ctx.moveTo(GX0 - 6, GY0 + 2); ctx.quadraticCurveTo(0, GY0 - 14 * squash, -GX0 + 6, GY0 + 2); ctx.stroke();
    // 最上面一排：貼著肺
    ctx.fillStyle = top ? 'rgba(120,170,255,.18)' : 'rgba(120,170,255,.09)'; ctx.fillRect(GX0, GY0, M.COLS * CELL, CELL);
    // 格子
    ctx.strokeStyle = 'rgba(200,140,130,.25)'; ctx.lineWidth = 1;
    for (let c = 0; c <= M.COLS; c++) { ctx.beginPath(); ctx.moveTo(cellX(c), GY0); ctx.lineTo(cellX(c), GY1); ctx.stroke(); }
    for (let r = 0; r <= M.ROWS; r++) { ctx.beginPath(); ctx.moveTo(GX0, cellY(r)); ctx.lineTo(-GX0, cellY(r)); ctx.stroke(); }
    // 大血管：心臟一直把血送下去（越後面越多）
    ctx.strokeStyle = 'rgba(226,52,75,.28)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(6, 136); ctx.lineTo(6, 150); ctx.stroke();
    // 頭
    ctx.fillStyle = '#4a2c2a'; ctx.beginPath(); ctx.arc(0, 30, 40, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); ctx.beginPath(); ctx.arc(0, -6, 15, 0, 7); ctx.fill();
    ctx.fillStyle = '#f7c4a5'; ctx.beginPath(); ctx.arc(0, 38, 32, 0, 7); ctx.fill();
    ctx.fillStyle = '#4a2c2a'; ctx.beginPath(); ctx.moveTo(-34, 30); ctx.quadraticCurveTo(-20, 0, 10, 8); ctx.quadraticCurveTo(26, 10, 34, 30); ctx.quadraticCurveTo(28, 2, 0, -2); ctx.quadraticCurveTo(-30, 0, -34, 30); ctx.fill();
    ctx.fillStyle = 'rgba(255,120,140,.35)'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 18, 50, 7, 4, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#3a2430'; ctx.fillStyle = '#3a2430'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    const tired = comfort < 35 || bg.stage === 'fail';
    for (const d of [-1, 1]) { ctx.beginPath(); if (won) ctx.arc(d * 12, 40, 5, Math.PI * 1.1, Math.PI * 1.9); else if (tired) { ctx.moveTo(d * 12 - 5, 40); ctx.lineTo(d * 12 + 5, 40); } else ctx.arc(d * 12, 39, 3.2, 0, 7); won || tired ? ctx.stroke() : ctx.fill(); }
    ctx.beginPath();
    if (won || comfort >= 65) ctx.arc(0, 50, 9, 0.15, Math.PI - 0.15); else if (comfort >= 35) { ctx.moveTo(-7, 55); ctx.lineTo(7, 55); } else ctx.arc(0, 60, 8, Math.PI + 0.3, -0.3);
    ctx.stroke();
    if (comfort < 45 && bg.stage === 'play') { ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.moveTo(30, 18); ctx.quadraticCurveTo(36, 30, 30, 34); ctx.quadraticCurveTo(24, 30, 30, 18); ctx.fill(); }
    const dr = M.drains(s);
    if (dr.lung && bg.stage === 'play') { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2; const k = (time * 1.6) % 1; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-34 - k * 14 - i * 6, 54 + i * 3, 4 + k * 4, 0, 7); ctx.stroke(); } }
  }
  function uterusPath(hw) {
    const rows = []; for (let r = 0; r < M.ROWS; r++) if (hw[r] > 0.5) rows.push(r);
    if (!rows.length) return null;
    const topR = rows[0], botY = cellY(8) - 2, topY = cellY(topR) + 4;
    const pts = [[0, botY]];
    for (let i = rows.length - 1; i >= 0; i--) { const r = rows[i]; pts.push([hw[r] - 2, cellY(r) + CELL / 2]); }
    pts.push([0, topY]);
    for (let i = 0; i < rows.length; i++) { const r = rows[i]; pts.push([-hw[r] + 2, cellY(r) + CELL / 2]); }
    pts.push([0, botY]);
    // 底下兩角要圓
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    const right = [hw[rows[rows.length - 1]] - 2, botY];
    ctx.quadraticCurveTo(right[0], botY, pts[1][0], pts[1][1]);
    for (let i = 1; i < pts.length - 2; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
    const L1 = pts[pts.length - 2]; ctx.quadraticCurveTo(L1[0], L1[1] + 10, L1[0], botY - 10); ctx.quadraticCurveTo(L1[0], botY, 0, botY);
    ctx.closePath();
    return { topY, botY, maxW: Math.max(...hw) };
  }
  function drawBaby(cx, cy, sc, angle, happy) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle); ctx.scale(sc, sc);
    ctx.fillStyle = '#ffd6c2'; ctx.strokeStyle = '#e3a48c'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(6, 26, 30, 36, -0.3, 0, 7); ctx.fill(); ctx.stroke();      // 身體（捲成一團）
    ctx.beginPath(); ctx.ellipse(24, 50, 16, 10, 0.6, 0, 7); ctx.fill(); ctx.stroke();      // 腳
    ctx.beginPath(); ctx.arc(-6, -26, 30, 0, 7); ctx.fill(); ctx.stroke();                 // 頭
    ctx.beginPath(); ctx.ellipse(-14, 8, 9, 14, 0.5, 0, 7); ctx.fill(); ctx.stroke();       // 小手
    ctx.strokeStyle = '#7a4a3a'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(-6 + d * 11, -26, 5, happy ? Math.PI * 1.1 : 0.2, happy ? Math.PI * 1.9 : Math.PI - 0.2); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(-6, -14, 5, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,130,150,.4)'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(-6 + d * 18, -16, 5, 3, 0, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawUterus() {
    const u = bg.ut, k = reduce ? 1 : ease(u.k);
    const hw = u.to.map((v, i) => mix(u.from[i], v, k)), mf = mix(u.m0 ?? bg.s.month, bg.s.month, k);
    const wob = u.k < 1 ? Math.sin(u.k * 20) * 2 * (1 - u.k) : 0;
    ctx.save(); ctx.translate(0, wob);
    const g = uterusPath(hw); if (!g) { ctx.restore(); return null; }
    const grad = ctx.createRadialGradient(0, (g.topY + g.botY) / 2, 10, 0, (g.topY + g.botY) / 2, 200);
    grad.addColorStop(0, '#ffd1dc'); grad.addColorStop(1, '#f48fb1');
    ctx.fillStyle = grad; ctx.fill(); ctx.strokeStyle = '#d8608a'; ctx.lineWidth = 4; ctx.stroke();
    // 胎盤和臍帶
    const cy = (g.topY + g.botY) / 2 + 6, sc = mix(0.16, 1.25, clamp((mf - 1) / 8, 0, 1)) * Math.min(1, (g.botY - g.topY) / 150 + 0.25);
    const px = Math.min(g.maxW * 0.55, 70), py = g.topY + 14 + sc * 4;
    ctx.fillStyle = '#c2185b'; ctx.beginPath(); ctx.ellipse(px, py, 10 + sc * 12, 6 + sc * 5, 0.3, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e57399'; ctx.lineWidth = 3 + sc * 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 20, cy - 10, 4 * sc, cy + 6 * sc); ctx.stroke();
    const angle = mix(0, 2.5, clamp((mf - 5) / 4, 0, 1));
    drawBaby(0, cy, Math.min(sc, (g.botY - g.topY) / 150), angle, bg.stage === 'win');
    ctx.restore();
    return { px, py, cx: 0, cy };
  }
  function organShape(id, x, y, mood, alpha = 1) {
    const p = M.PIECES[id], w = p.w * CELL, h = p.h * CELL;
    ctx.globalAlpha = alpha;
    const shakeX = mood === 'squeeze' && !reduce ? Math.sin(time * 40) * 1.8 : 0;
    ctx.save(); ctx.translate(x + shakeX, y);
    const red = mood === 'squeeze';
    if (p.kind === 'stomach') {
      ctx.fillStyle = red ? '#ff7d96' : '#f58fb0'; ctx.strokeStyle = red ? '#ff2d55' : '#c2185b'; ctx.lineWidth = red ? 4 : 2.5;
      ctx.beginPath(); ctx.moveTo(14, 4); ctx.lineTo(26, 4); ctx.quadraticCurveTo(28, 24, 46, 22); ctx.quadraticCurveTo(76, 18, 76, 46); ctx.quadraticCurveTo(76, 78, 40, 76); ctx.quadraticCurveTo(6, 74, 8, 46); ctx.quadraticCurveTo(10, 28, 14, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawFace(44, 46, 26, mood);
    } else {
      ctx.fillStyle = red ? '#ffa07a' : '#f6b98f'; ctx.strokeStyle = red ? '#ff4d2d' : '#c9773f'; ctx.lineWidth = red ? 4 : 2.5;
      rr(3, 3, w - 6, h - 6, Math.min(w, h) * 0.38); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(170,90,40,.55)'; ctx.lineWidth = 2;
      if (p.w === 2 && p.h === 2) { ctx.beginPath(); for (let k = 0; k < 4; k++) { const yy = 14 + k * 16; ctx.moveTo(12, yy); ctx.bezierCurveTo(30, yy - 10, 50, yy + 10, 68, yy); } ctx.stroke(); }
      else if (p.w === 2) { for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(k * 20, 6); ctx.quadraticCurveTo(k * 20 + 4, h / 2, k * 20, h - 6); ctx.stroke(); } }
      else { for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(6, k * 20); ctx.quadraticCurveTo(w / 2, k * 20 + 4, w - 6, k * 20); ctx.stroke(); } }
      drawFace(w / 2, h / 2 - 2, Math.min(w, h) * 0.42, mood);
    }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function drawBelly() {
    const s = bg.s, lv = lvNow(), playing = bg.stage === 'play';
    screen(); const gr = ctx.createLinearGradient(0, 0, 0, ch); gr.addColorStop(0, '#2c1838'); gr.addColorStop(1, '#4b2346'); ctx.fillStyle = gr; ctx.fillRect(0, 0, cw, ch); world();
    // 背景的小愛心
    ctx.fillStyle = 'rgba(255,150,190,.08)'; for (let i = 0; i < 14; i++) { const x = -230 + ((i * 97) % 460), y = ((i * 151 + time * 8) % 600) - 20; heartPath(x, y, 8 + (i % 3) * 4); ctx.fill(); }
    drawMom();
    // 膀胱
    const bx = cellX(M.BLADDER.c), by = cellY(M.BLADDER.r), full = s.bl / 100;
    ctx.fillStyle = '#fff7d6'; ctx.strokeStyle = full >= 0.8 && playing ? `rgba(255,80,60,${0.6 + 0.4 * Math.sin(time * 10)})` : '#d4a72c'; ctx.lineWidth = full >= 0.8 ? 4 : 2.5;
    rr(bx + 6, by + 2, 68, 36, 16); ctx.fill();
    ctx.save(); rr(bx + 6, by + 2, 68, 36, 16); ctx.clip(); ctx.fillStyle = '#ffd54a'; ctx.fillRect(bx + 6, by + 38 - 36 * full, 68, 36 * full); ctx.restore();
    rr(bx + 6, by + 2, 68, 36, 16); ctx.stroke();
    // 子宮和寶寶
    const ut = drawUterus();
    // 下個月要長到的地方
    const soon = playing && M.untilNext(s) < M.WARN;
    let nextCells = null;
    if (soon) {
      const now = M.uterusCells(s.month); nextCells = [...M.uterusCells(s.month + 1)].filter((k) => !now.has(k));
      ctx.setLineDash([6, 5]); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(255,105,180,${0.6 + 0.4 * Math.sin(time * 12)})`; ctx.fillStyle = 'rgba(255,105,180,.16)';
      for (const k of nextCells) { const r = Math.floor(k / M.COLS), c = k % M.COLS; ctx.fillRect(cellX(c) + 3, cellY(r) + 3, CELL - 6, CELL - 6); ctx.strokeRect(cellX(c) + 3, cellY(r) + 3, CELL - 6, CELL - 6); }
      ctx.setLineDash([]);
    }
    // 器官
    for (const id of M.IDS) {
      if (bg.drag && bg.drag.id === id) continue;
      const d = bg.disp[id], sq = M.isSqueezed(s, id), warn = soon && M.isSqueezed(s, id, s.month + 1);
      organShape(id, d.x, d.y, sq ? 'squeeze' : warn ? 'warn' : 'ok');
      const p = M.PIECES[id];
      if (warn && !sq) { ctx.strokeStyle = `rgba(255,220,60,${0.5 + 0.5 * Math.sin(time * 14)})`; ctx.lineWidth = 4; rr(d.x + 1, d.y + 1, p.w * CELL - 2, p.h * CELL - 2, 14); ctx.stroke(); }
      if (bg.sel === id && playing) { ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 3; ctx.setLineDash([5, 4]); rr(d.x - 2, d.y - 2, p.w * CELL + 4, p.h * CELL + 4, 14); ctx.stroke(); ctx.setLineDash([]); }
      if (sq && playing) emoji(p.kind === 'stomach' ? '🔥' : '😖', d.x + p.w * CELL - 4, d.y + 4, 20);
    }
    // 營養送給寶寶：從胃 → 血 → 胎盤 → 臍帶 → 寶寶
    for (const f of bg.fly) {
      if (f.kind === 'food') { const k = ease(Math.min(1, f.t / 0.4)); emoji(f.ico, mix(f.x0, 0, k), mix(f.y0, 56, k), 30 * (1 - k * 0.5)); }
      else if (f.kind === 'nut' && ut) {
        const st = bg.disp.st, sx0 = st.x + 40, sy0 = st.y + 40, k = Math.min(1, f.t / 1.1);
        const pts = k < 0.55 ? [mix(sx0, ut.px, k / 0.55), mix(sy0, ut.py, k / 0.55)] : [mix(ut.px, ut.cx, (k - 0.55) / 0.45), mix(ut.py, ut.cy, (k - 0.55) / 0.45)];
        if (f.ca) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(pts[0] - 5, pts[1], 6, 0, 7); ctx.fill(); }
        if (f.fe) { ctx.fillStyle = '#ff4d6a'; ctx.beginPath(); ctx.arc(pts[0] + 5, pts[1] + 3, 6, 0, 7); ctx.fill(); }
      }
    }
    // 食物泡泡
    for (const f of s.foods) {
      const [x, y] = LANE[f.lane], left = 1 - (s.t - f.t0) / lv.life, pulse = 1 + Math.sin(time * 6 + f.id) * 0.04, junk = f.kind === 'candy';
      ctx.fillStyle = junk ? 'rgba(255,220,235,.9)' : 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.arc(x, y, 27 * pulse, 0, 7); ctx.fill();
      ctx.strokeStyle = junk ? '#e0457b' : left < 0.3 ? '#ff7a62' : '#5bc98a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); ctx.stroke();
      emoji(FOOD_ICO[f.kind], x, y, 30);
      const F = M.FOODS[f.kind];
      label(junk ? '✖' : `${F.ca ? '🦴' : ''}${F.fe && lv.fe ? '🩸' : ''}`, x, y + 42, { size: narrow ? 10 : 12, color: junk ? '#ffb3c8' : '#fff' });
    }
    // 廁所
    const tp = TOILET_POS, urgent = s.bl >= 75 && playing;
    ctx.fillStyle = urgent ? `rgba(255,236,150,${0.8 + 0.2 * Math.sin(time * 9)})` : 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(tp[0], tp[1], 26 * (urgent ? 1.08 : 1), 0, 7); ctx.fill();
    ctx.strokeStyle = s.bl >= 80 ? '#ff7a62' : '#d4a72c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(tp[0], tp[1], 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * full); ctx.stroke();
    emoji(s.toilet > 0 ? '💦' : '🚽', tp[0], tp[1], 28);
    // 拖著的器官和影子
    if (bg.drag) {
      const g = bg.drag, p = M.PIECES[g.id], r = Math.round((g.y - GY0) / CELL), c = Math.round((g.x - GX0) / CELL), ok = M.canPlace(s, g.id, r, c) === 'ok';
      ctx.fillStyle = ok ? 'rgba(90,230,140,.28)' : 'rgba(255,90,70,.22)'; ctx.strokeStyle = ok ? '#6dff9c' : '#ff7a62'; ctx.lineWidth = 3; ctx.setLineDash([6, 4]);
      rr(cellX(c), cellY(r), p.w * CELL, p.h * CELL, 12); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
      organShape(g.id, g.x, g.y - 6, 'ok', 0.92);
    }
    drawParts();
    // 文字
    if (bg.stage === 'ready' || (playing && s.t < 3 && bg.lv === 0)) {
      label(T('肺', 'Lungs'), -62, 124, { size: 12, color: '#ffe3ea' });
      label(T('子宮', 'Womb'), 0, ut ? Math.max(cellY(M.uterusTop(s.month)) - 8, GY0 + 10) : 400, { size: 12, color: '#ffe3ea' });
      label(T('膀胱', 'Bladder'), 0, GY1 + 14, { size: 12, color: '#fff3c4' });
      label(T('胃', 'Stomach'), bg.disp.st.x + 40, bg.disp.st.y - 6, { size: 12, color: '#ffe3ea' });
    }
    if (soon && nextCells && nextCells.length) { const k = nextCells[0], r = Math.floor(k / M.COLS); label(T('⚠ 下個月長到這裡', '⚠ Growing here next'), 0, cellY(r) - 2, { size: narrow ? 11 : 13, color: '#ffd1e6' }); }
    if (bg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「▶ 開始」', 'Press “▶ Start”'), 0, 330, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (bg.demo && playing) label(T('👀 隊長示範中', '👀 Captain demo'), 0, GY1 + 26, { size: 13, color: '#bff4f5' });
    hud();
  }
  function bar(x, y, w, h, v, col, back = '#1b0f22') { ctx.fillStyle = back; rr(x, y, w, h, h / 2); ctx.fill(); if (v > 0) { ctx.fillStyle = col; rr(x, y, Math.max(h, w * clamp(v, 0, 1)), h, h / 2); ctx.fill(); } }
  function hud() {
    screen();
    const s = bg.s, lv = lvNow(), w = narrow ? 104 : 126, fs = narrow ? 11.5 : 13;
    ctx.font = `800 ${fs}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    // 左上：第幾個月、舒服度
    ctx.fillStyle = 'rgba(20,8,26,.72)'; rr(8, 8, w, 66, 12); ctx.fill();
    ctx.fillStyle = '#ffd1e6'; ctx.fillText(T(`🤰 第 ${s.month} 個月`, `🤰 Month ${s.month}`), 16, 22);
    const span = lv.dur, inMonth = (s.t % span) / span;
    bar(16, 33, w - 16, 5, s.done ? 1 : (s.month === lv.m1 && s.t >= M.total(lv)) ? 1 : inMonth, '#ff8fb8');
    const c = s.comfort, face = c >= 65 ? '😊' : c >= 35 ? '😣' : '😫';
    ctx.font = `${fs + 3}px ${FONT}`; ctx.fillText(face, 14, 56);
    bar(16 + fs + 10, 51, w - fs - 18, 10, c / 100, c >= 60 ? '#5be28a' : c >= 30 ? '#ffc34d' : '#ff6b5a');
    // 右上（聲音按鈕下面）：鈣、鐵
    const x0 = cw - w - 8, y0 = 60, hh = lv.fe ? 52 : 32;
    ctx.fillStyle = 'rgba(20,8,26,.72)'; rr(x0, y0, w, hh, 12); ctx.fill();
    ctx.font = `800 ${fs}px ${FONT}`; ctx.fillStyle = '#fff';
    ctx.fillText('🦴', x0 + 8, y0 + 16); bar(x0 + 8 + fs + 8, y0 + 11, w - fs - 24, 10, s.ca / 100, s.ca > 20 ? '#f4f1e8' : '#ff6b5a');
    if (lv.fe) { ctx.fillText('🩸', x0 + 8, y0 + 37); bar(x0 + 8 + fs + 8, y0 + 32, w - fs - 24, 10, s.fe / 100, s.fe > 20 ? '#ff4d6a' : '#ff9a8a'); }
    world();
  }
  /** 畫布上的點 → 要點哪個東西。 */
  function pickAt(x, y) {
    const s = bg.s, tol = Math.max(10, 18 / cam.s);
    for (const f of s.foods) { const [fx, fy] = LANE[f.lane]; if (Math.hypot(x - fx, y - fy) < 30 + tol) return { food: f.id }; }
    if (Math.hypot(x - TOILET_POS[0], y - TOILET_POS[1]) < 30 + tol) return { toilet: true };
    const bx = cellX(M.BLADDER.c), by = cellY(M.BLADDER.r); if (x > bx && x < bx + 80 && y > by && y < by + 40) return { toilet: true };
    let best = null, bd = Infinity;
    for (const id of M.IDS) {
      const d = bg.disp[id], p = M.PIECES[id], cx = d.x + p.w * CELL / 2, cy = d.y + p.h * CELL / 2;
      const dx = Math.max(0, Math.abs(x - cx) - p.w * CELL / 2), dy = Math.max(0, Math.abs(y - cy) - p.h * CELL / 2), dist = Math.hypot(dx, dy);
      if (dist < tol * 0.8 && dist < bd) { bd = dist; best = id; }
    }
    return best ? { organ: best } : null;
  }
  function moveSel(dr, dc) {
    const id = bg.sel; if (!id || bg.stage !== 'play') return;
    let [r, c] = bg.s.pos[id];
    for (let k = 0; k < Math.max(M.ROWS, M.COLS); k++) { r += dr; c += dc; const w = M.canPlace(bg.s, id, r, c); if (w === 'ok') { doMove(id, r, c); return; } if (w === 'out') break; }
    tone('square', 200, 140, 0.1, 0.05);
  }

  // ---------- 玩法二：24 小時不打烊 ----------
  const clockOf = (h) => (M.DAY.startHour + h) % 24;
  function daylight(h) { const c = clockOf(h); if (c >= 7 && c < 17.5) return 1; if (c >= 17.5 && c < 20) return 1 - (c - 17.5) / 2.5; if (c >= 5 && c < 7) return (c - 5) / 2; return 0; }
  const clockText = (h) => { const c = clockOf(h), hh = Math.floor(c), mm = Math.floor((c - hh) * 60 / 10) * 10; return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`; };
  const partOfDay = (h) => { const c = clockOf(h); return c >= 5 && c < 11 ? T('早上', 'morning') : c >= 11 && c < 13 ? T('中午', 'midday') : c >= 13 && c < 18 ? T('下午', 'afternoon') : c >= 18 && c < 22 ? T('晚上', 'evening') : T('半夜', 'night'); };
  const WHO = { mom: { ico: '👩', name: ['媽媽', 'Mom'] }, dad: { ico: '👨', name: ['爸爸', 'Dad'] } };
  function resetDay() { Object.assign(dg, { d: M.dayStart((Math.random() * 1e9) | 0), stage: 'ready', demo: false, auto: false, acd: 0, note: '', noteT: 0, last: null, endT: 0, cryT: 0 }); parts.length = 0; $('#float')?.replaceChildren(); }
  function startDay(demo = false) {
    if (dg.stage === 'play') return;
    ac(); if (dg.stage !== 'ready') resetDay();
    dg.demo = !!demo; dg.stage = 'play'; tone('sine', 520, 780, 0.25, 0.08); renderPanel(); stickStage(true);
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function dayNote(k, t = 2.6) { dg.note = k; dg.noteT = t; }
  function doCare(what) {
    if (dg.stage !== 'play') return 'stage';
    const d = dg.d, res = M.care(d, what);
    if (res === 'busy' || res === 'done') return res;
    if (res === 'nobottle') { tone('square', 220, 150, 0.15, 0.07); dayNote('nobottle'); }
    else if (res === 'wrong') { tone('sine', 300, 180, 0.3, 0.12); dayNote('wrong'); floatText(T('寶寶不是要這個……', 'Not what baby wants…'), 0.5, 0.25); }
    else {
      if (what === 'feed') gulp(); else if (what === 'rock') lullaby(); else pop(700, 0.12);
      if (res === 'early') { ding(); floatText(T('👀 看懂暗號了！', '👀 Signal spotted!'), 0.5, 0.25); }
      dayNote(res === 'early' ? 'early' : 'ok', 2);
    }
    renderPanel();
    return res;
  }
  function doSwap() {
    if (dg.stage !== 'play' || !M.swap(dg.d)) return false;
    tone('sine', 400, 800, 0.2, 0.08); burst('bandpass', 1200, 600, 0.25, 0.08, 0, 1.5);
    floatText(T(`🔄 ${L(WHO[dg.d.onDuty].name)}接班！`, `🔄 ${L(WHO[dg.d.onDuty].name)} takes over!`), 0.5, 0.25);
    renderPanel(); return true;
  }
  function finishDay(res) {
    const d = dg.d; dg.endT = 0; stickStage(false); bg.fresh = null;
    if (res === 'win') {
      dg.stage = 'win'; confetti(0, -40, 90); hearts(0, 40, 18); ding(); setTimeout(ding, 260); setTimeout(lullaby, 500);
      floatText(T('撐過 24 小時了！', 'You made it through 24 hours!'), null, 0.25);
      if (!dg.demo) {
        const stars = 1 + (d.feeds >= 8 ? 1 : 0) + (d.early >= 12 ? 1 : 0);
        dayBest = { stars: Math.max(stars, dayBest?.stars || 0), feeds: Math.max(d.feeds, dayBest?.feeds || 0), early: Math.max(d.early, dayBest?.early || 0), swaps: Math.max(d.swaps, dayBest?.swaps || 0) };
        save('kidsci-momhero-day', dayBest); unlock('night');
      }
    } else {
      dg.stage = 'fail'; dg.fails++; sad(); if (!reduce) shake = 0.4;
      floatText(T(`${L(WHO[d.onDuty].name)}累倒了……`, `${L(WHO[d.onDuty].name)} is worn out…`), null, 0.3);
    }
    renderPanel();
  }
  function stepDay(dt) {
    stepParts(dt);
    dg.noteT = Math.max(0, dg.noteT - dt);
    if (dg.stage !== 'play') { if (dg.stage !== 'ready') dg.endT += dt; return; }
    const d = dg.d;
    if (dg.demo || dg.auto) { dg.acd -= dt; if (dg.acd <= 0) { const a = M.dayAuto(d); if (a) { dg.acd = dg.demo ? 0.6 : 0.2; if (a === 'swap') doSwap(); else doCare(a); } } }
    const fast = d.asleep && !d.busy ? 2.2 : 1;
    const ev = M.dayStep(d, dt / M.DAY.hourSec * fast);
    for (const e of ev) {
      if (e.e === 'cry') { wah(); dg.cryT = 1.4; }
      else if (e.e === 'wake') pop(900, 0.06);
      else if (e.e === 'did') {
        if (e.what === 'feed') { hearts(0, 40, 6); floatText(T(`🍼 喝飽了！第 ${d.feeds} 次`, `🍼 Full! Feed ${d.feeds}`), 0.5, 0.32); }
        else if (e.what === 'diaper') { for (let i = 0; i < 8; i++) puff(rnd(-40, 40), 100, rnd(-40, 40), rnd(-90, -30), 'spark', rnd(2, 4), rnd(0.4, 0.8)); }
        else if (e.what === 'rock') floatText(T('😴 睡著了', '😴 Asleep'), 0.5, 0.32);
        renderPanel();
      } else if (e.e === 'win' || e.e === 'fail') { finishDay(e.e); return; }
    }
    if (d.crying) { dg.cryT -= dt; if (dg.cryT <= 0) { wah(); dg.cryT = 1.6; } }
    if (d.asleep && Math.random() < dt * 1.5) puff(rnd(10, 30), 30, rnd(4, 14), rnd(-30, -20), 'zz', rnd(10, 16), 1.4);
    for (const who of ['mom', 'dad']) if (who !== d.onDuty && Math.random() < dt * 1.2) { const x = who === 'mom' ? -212 : 212; puff(x + rnd(-4, 4), 132, rnd(4, 12), rnd(-26, -16), 'zz', rnd(9, 14), 1.3); }
    updateDay();
  }
  function drawPerson(who, x, y, act, tired) {
    const mom = who === 'mom';
    ctx.fillStyle = mom ? '#f28db2' : '#6fa8dc'; rr(x - 24, y - 2, 48, 82, 18); ctx.fill();                      // 身體
    ctx.fillStyle = '#4b4f6b'; ctx.fillRect(x - 18, y + 74, 14, 52); ctx.fillRect(x + 4, y + 74, 14, 52);           // 腳
    const reach = act ? Math.sin(time * 6) * 4 : 0, dir = x < 0 ? 1 : -1;
    ctx.strokeStyle = '#f3c3a4'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + dir * 18, y + 14); ctx.lineTo(x + dir * (act ? 58 + reach : 30), y + (act ? 34 : 60)); ctx.stroke();
    ctx.fillStyle = '#f7c9ad'; ctx.beginPath(); ctx.arc(x, y - 26, 24, 0, 7); ctx.fill();                          // 頭
    ctx.fillStyle = mom ? '#4a2c2a' : '#2b2b33';
    if (mom) { ctx.beginPath(); ctx.arc(x, y - 30, 26, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); ctx.fillRect(x - 26, y - 30, 9, 34); ctx.fillRect(x + 17, y - 30, 9, 34); }
    else { ctx.beginPath(); ctx.arc(x, y - 32, 25, Math.PI * 1.02, Math.PI * 1.98); ctx.fill(); }
    ctx.strokeStyle = '#3a2430'; ctx.fillStyle = '#3a2430'; ctx.lineWidth = 2.2;
    for (const d of [-1, 1]) { ctx.beginPath(); if (tired) { ctx.moveTo(x + d * 8 - 4, y - 26); ctx.lineTo(x + d * 8 + 4, y - 26); ctx.stroke(); } else { ctx.arc(x + d * 8, y - 27, 2.6, 0, 7); ctx.fill(); } }
    ctx.beginPath(); if (tired) { ctx.moveTo(x - 5, y - 14); ctx.lineTo(x + 5, y - 14); } else ctx.arc(x, y - 18, 6, 0.2, Math.PI - 0.2); ctx.stroke();
    if (tired) { ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.moveTo(x + 20, y - 44); ctx.quadraticCurveTo(26, y - 32, x + 20, y - 30); ctx.quadraticCurveTo(x + 14, y - 34, x + 20, y - 44); ctx.fill(); }
  }
  function drawBed(who, x, asleep) {
    ctx.fillStyle = '#8a5a3c'; rr(x - 52, 150, 104, 40, 8); ctx.fill();
    ctx.fillStyle = '#e9edf5'; rr(x - 48, 140, 96, 22, 8); ctx.fill();
    const head = x < 0 ? x - 30 : x + 30;
    ctx.fillStyle = '#ffffff'; rr(head - 18, 132, 36, 16, 8); ctx.fill();
    if (asleep) {
      ctx.fillStyle = '#f7c9ad'; ctx.beginPath(); ctx.arc(head, 132, 14, 0, 7); ctx.fill();
      ctx.fillStyle = who === 'mom' ? '#4a2c2a' : '#2b2b33'; ctx.beginPath(); ctx.arc(head, 128, 15, Math.PI, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3a2430'; ctx.lineWidth = 1.8; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(head + d * 5, 134, 3, 0.2, Math.PI - 0.2); ctx.stroke(); }
      ctx.fillStyle = who === 'mom' ? '#f9b4cf' : '#a9cdf0'; rr(x - 46, 138, 92, 26, 10); ctx.fill();
    } else { ctx.fillStyle = who === 'mom' ? '#f9b4cf' : '#a9cdf0'; rr(x - 46, 146, 92, 18, 8); ctx.fill(); }
  }
  function drawBabyFace(d) {
    const n = M.need(d), cry = d.crying, wiggle = (n === 'wet' || cry) && !reduce ? Math.sin(time * 12) * 0.06 : 0;
    const turn = n === 'hungry' && !cry && !reduce ? Math.sin(time * 5) * 6 : 0;
    ctx.save(); ctx.translate(0, 92); ctx.rotate(wiggle); ctx.translate(0, -92);
    // 包巾
    ctx.fillStyle = '#fff2c9'; ctx.beginPath(); ctx.ellipse(0, 104, 40, 30, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e8cf8a'; ctx.lineWidth = 2; ctx.stroke();
    if (n === 'wet') { ctx.fillStyle = 'rgba(255,214,70,.55)'; ctx.beginPath(); ctx.ellipse(0, 118, 22, 10, 0, 0, 7); ctx.fill(); }
    const hx = turn, hy = 62;
    ctx.fillStyle = '#ffd9c4'; ctx.beginPath(); ctx.arc(hx, hy, 30, 0, 7); ctx.fill(); ctx.strokeStyle = '#e8ab90'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#7a4a3a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(hx - 2, hy - 30, 6, Math.PI * 1.2, Math.PI * 2.1); ctx.stroke();
    ctx.fillStyle = 'rgba(255,120,140,.45)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(hx + s * 17, hy + 8, 6, 4, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#5b3328'; ctx.fillStyle = '#5b3328'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    if (d.asleep) {
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + s * 10, hy - 2, 5, 0.2, Math.PI - 0.2); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(hx, hy + 10, 4, 0.2, Math.PI - 0.2); ctx.stroke();
    } else if (cry) {
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx + s * 14, hy - 6); ctx.lineTo(hx + s * 7, hy - 2); ctx.lineTo(hx + s * 14, hy + 2); ctx.stroke(); }
      ctx.fillStyle = '#b8434f'; ctx.beginPath(); ctx.ellipse(hx, hy + 14, 10, 8 + Math.sin(time * 14) * 2, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#9fd8ff'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(hx + s * 20, hy + 6 + ((time * 40) % 16), 3, 5, 0, 0, 7); ctx.fill(); }
      ctx.strokeStyle = 'rgba(255,120,120,.7)'; ctx.lineWidth = 3; const k = (time * 2) % 1;
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(hx, hy, 40 + i * 12 + k * 10, s > 0 ? -0.6 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.6); ctx.stroke(); }
    } else if (n === 'sleepy') {
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx + s * 10 - 5, hy - 2); ctx.lineTo(hx + s * 10 + 5, hy - 2); ctx.stroke(); }
      const yawn = Math.max(0, Math.sin(time * 1.6)); ctx.fillStyle = '#b8434f'; ctx.beginPath(); ctx.ellipse(hx, hy + 13, 5, 3 + yawn * 7, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd9c4'; ctx.beginPath(); ctx.arc(hx + 18, hy - 4 + Math.sin(time * 6) * 3, 8, 0, 7); ctx.fill(); ctx.strokeStyle = '#e8ab90'; ctx.lineWidth = 1.5; ctx.stroke();
    } else {
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + s * 10, hy - 2, 3.2, 0, 7); ctx.fill(); }
      if (n === 'hungry') { ctx.fillStyle = '#b8434f'; ctx.beginPath(); ctx.ellipse(hx, hy + 13, 5, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ffd9c4'; ctx.beginPath(); ctx.arc(hx - 8, hy + 22, 7, 0, 7); ctx.fill(); ctx.strokeStyle = '#e8ab90'; ctx.lineWidth = 1.5; ctx.stroke(); }
      else { ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(hx, hy + 8, 7, 0.2, Math.PI - 0.2); ctx.stroke(); }
    }
    ctx.restore();
    // 暗號泡泡
    if (n || cry) {
      const c = n ? CUE[n].ico : '😭', bob = Math.sin(time * 3) * 3;
      ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.arc(54, -6 + bob, 22, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(34, 18 + bob, 6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(26, 30, 3.5, 0, 7); ctx.fill();
      if (cry) { ctx.strokeStyle = '#ff6b5a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(54, -6 + bob, 22, 0, 7); ctx.stroke(); }
      emoji(c, 54, -6 + bob, 24);
    }
  }
  function drawDay() {
    const d = dg.d, light = daylight(d.h), act = d.busy && d.busy.what;
    // 牆壁和地板
    screen(); const wall = ctx.createLinearGradient(0, 0, 0, ch);
    const top = `rgb(${mix(28, 246, light)},${mix(32, 227, light)},${mix(72, 200, light)})`, low = `rgb(${mix(38, 238, light)},${mix(40, 210, light)},${mix(86, 180, light)})`;
    wall.addColorStop(0, top); wall.addColorStop(1, low); ctx.fillStyle = wall; ctx.fillRect(0, 0, cw, ch); world();
    ctx.fillStyle = `rgb(${mix(70, 196, light)},${mix(52, 150, light)},${mix(60, 110, light)})`; ctx.fillRect(-600, 186, 1200, 300);
    ctx.fillStyle = 'rgba(255,255,255,.08)'; for (let x = -600; x < 600; x += 60) ctx.fillRect(x, 186, 2, 300);
    // 窗戶
    const wx0 = -244, wy0 = -186;
    ctx.fillStyle = light > 0.5 ? '#9ad4ff' : `rgb(${mix(12, 150, light)},${mix(16, 210, light)},${mix(48, 255, light)})`; rr(wx0, wy0, 120, 96, 8); ctx.fill();
    if (light > 0.3) { ctx.fillStyle = `rgba(255,214,90,${light})`; ctx.beginPath(); ctx.arc(wx0 + 86, wy0 + 30, 15, 0, 7); ctx.fill(); }
    if (light < 0.7) { ctx.fillStyle = `rgba(255,248,210,${1 - light})`; ctx.beginPath(); ctx.arc(wx0 + 36, wy0 + 30, 13, 0, 7); ctx.fill(); ctx.fillStyle = light > 0.5 ? '#9ad4ff' : `rgb(${mix(12, 150, light)},${mix(16, 210, light)},${mix(48, 255, light)})`; ctx.beginPath(); ctx.arc(wx0 + 42, wy0 + 26, 11, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${0.8 * (1 - light)})`; for (const [a, b] of [[20, 70], [70, 60], [100, 14], [56, 84]]) { ctx.beginPath(); ctx.arc(wx0 + a, wy0 + b, 1.6, 0, 7); ctx.fill(); } }
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; rr(wx0, wy0, 120, 96, 8); ctx.stroke(); ctx.beginPath(); ctx.moveTo(wx0 + 60, wy0); ctx.lineTo(wx0 + 60, wy0 + 96); ctx.moveTo(wx0, wy0 + 48); ctx.lineTo(wx0 + 120, wy0 + 48); ctx.stroke();
    // 時鐘
    const c = clockOf(d.h), cx = 180, cy = -140;
    ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(cx, cy, 34, 0, 7); ctx.fill(); ctx.strokeStyle = '#8a5a3c'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = '#3a2430'; ctx.lineCap = 'round';
    const ha = ((c % 12) / 12) * Math.PI * 2 - Math.PI / 2, ma = ((c % 1)) * Math.PI * 2 - Math.PI / 2;
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ha) * 17, cy + Math.sin(ha) * 17); ctx.stroke();
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ma) * 26, cy + Math.sin(ma) * 26); ctx.stroke();
    // 床
    drawBed('mom', -212, d.onDuty !== 'mom');
    drawBed('dad', 212, d.onDuty !== 'dad');
    // 嬰兒床（哄睡的時候會搖）
    const sway = act === 'rock' && !reduce ? Math.sin(time * 5) * 0.05 : 0;
    ctx.save(); ctx.translate(0, 160); ctx.rotate(sway); ctx.translate(0, -160);
    ctx.fillStyle = '#d9a46c'; ctx.fillRect(-104, 150, 10, 34); ctx.fillRect(94, 150, 10, 34);
    ctx.fillStyle = '#c7e6f2'; rr(-98, 118, 196, 34, 8); ctx.fill();
    drawBabyFace(d);
    ctx.strokeStyle = '#e2b77d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-104, 40); ctx.lineTo(104, 40); ctx.moveTo(-104, 152); ctx.lineTo(104, 152); ctx.stroke();
    ctx.lineWidth = 4; for (let x = -100; x <= 100; x += 25) { if (Math.abs(x) < 40) continue; ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x, 152); ctx.stroke(); }
    ctx.restore();
    // 吊飾
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -205); ctx.lineTo(0, -72); ctx.stroke();
    const spin = time * (act === 'rock' ? 2 : 0.4);
    for (let i = 0; i < 3; i++) { const a = spin + i * 2.09, x = Math.cos(a) * 34; ctx.beginPath(); ctx.moveTo(0, -72); ctx.lineTo(x, -56); ctx.stroke(); emoji(['⭐', '🌙', '☁️'][i], x, -44, 18); }
    // 值班的人
    const who = d.onDuty, px = who === 'mom' ? -152 : 152;
    drawPerson(who, px, 46, !!act && act !== 'wrong', d.E[who] < 25);
    if (act === 'feed') emoji(who === 'mom' ? '🤱' : '🍼', who === 'mom' ? -48 : 48, 30, 30);
    if (act === 'diaper') emoji('🧷', 30, 120, 24);
    if (act === 'rock') emoji('🎵', -50 + Math.sin(time * 3) * 8, -10, 22);
    if (d.busy) { const k = 1 - d.busy.left / (d.busy.what === 'feed' ? M.B.feedH : d.busy.what === 'diaper' ? M.B.diaperH : d.busy.what === 'rock' ? M.B.rockH : M.B.wrongH); ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(px, 20, 32, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(k, 0, 1)); ctx.stroke(); }
    // 夜晚：房間暗下來，只剩小夜燈照著嬰兒床
    if (light < 1) {
      screen(); ctx.fillStyle = `rgba(8,10,36,${0.42 * (1 - light)})`; ctx.fillRect(0, 0, cw, ch);
      const g = ctx.createRadialGradient(sx(0), sy(70), 10, sx(0), sy(70), 170 * cam.s);
      g.addColorStop(0, `rgba(255,214,140,${0.22 * (1 - light)})`); g.addColorStop(1, 'rgba(255,214,140,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    }
    drawParts();
    // 文字
    label(`🕐 ${clockText(d.h)} · ${partOfDay(d.h)}`, 0, -192, { size: narrow ? 14 : 17, color: '#fff' });
    if (d.asleep && dg.stage === 'play') label(T('⏩ 寶寶睡著，時間過得比較快', '⏩ Baby asleep: time speeds up'), 0, -168, { size: narrow ? 11 : 12.5, color: '#dfe8ff' });
    if (dg.demo && dg.stage === 'play') label(T('👀 隊長示範中', '👀 Captain demo'), 0, -168, { size: 13, color: '#bff4f5' });
    if (dg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「▶ 開始值班」', 'Press “▶ Start”'), 0, -110, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    energyHud();
  }
  function energyHud() {
    screen();
    const d = dg.d, w = narrow ? 128 : 160, h = 40, y = ch - h - 8, fs = narrow ? 11.5 : 13;
    for (const who of ['mom', 'dad']) {
      const x = who === 'mom' ? 8 : cw - w - 8, on = d.onDuty === who, e = d.E[who];
      ctx.fillStyle = on ? 'rgba(60,30,10,.82)' : 'rgba(14,16,40,.75)'; rr(x, y, w, h, 12); ctx.fill();
      if (on) { ctx.strokeStyle = '#ffc46b'; ctx.lineWidth = 2; rr(x, y, w, h, 12); ctx.stroke(); }
      ctx.font = `800 ${fs}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
      ctx.fillText(`${WHO[who].ico} ${L(WHO[who].name)} ${on ? T('值班', 'on duty') : '💤'}`, x + 8, y + 12);
      if (who === 'dad') { ctx.textAlign = 'right'; ctx.fillText('🍼'.repeat(d.bottles) || '—', x + w - 8, y + 12); }
      bar(x + 8, y + 24, w - 16, 9, e / 100, e >= 50 ? '#5be28a' : e >= 25 ? '#ffc34d' : '#ff6b5a');
    }
    world();
  }

  // ---------- 版面 ----------
  const starStr = (n) => '⭐'.repeat(n) + '☆'.repeat(3 - n);
  function bellyTalk() {
    const lv = lvNow(), s = bg.s;
    if (bg.stage === 'ready') return L(READY[lv.id]) + (bg.fails ? T(' 記得：<b>粉紅色虛線</b>一出現就先搬！', ' Remember: move things <b>as soon as the pink dashed line appears</b>!') : '');
    if (bg.stage === 'win') return bg.demo ? T('看到了嗎？<b>虛線一出現就先搬</b>、膀胱七分滿就去廁所、有營養的食物馬上吃。<b>換你試試看！</b>', 'See? <b>Move things as soon as the dashed line appears</b>, go to the toilet when the bladder is two-thirds full and eat good food straight away. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (bg.stage === 'fail') return `${L(FAIL[s.cause] || FAIL.gut)} ${L(FIX[s.cause] || FIX.gut)}${bg.fresh === 'burn' ? T(' 你拿到一張<b>「胃灼熱」紀錄卡</b>！', ' You got the <b>Heartburn</b> record card!') : ''}`;
    if (bg.noteT > 0) {
      const N = { low: ['胃連著食道，只能放在<b>上面四排</b>。', 'The stomach is joined to the food pipe, so it must stay in the <b>top four rows</b>.'], onut: ['那裡是子宮，放不下！', 'That is the womb: no room there!'], nofit: ['那裡已經有東西了，找一個<b>空的地方</b>。', 'Something is already there. Find an <b>empty space</b>.'], junk: ['🍭 糖果沒有鈣也沒有鐵，<b>不要吃</b>！', '🍭 Sweets have no calcium and no iron. <b>Skip them!</b>'], full: ['胃被擠扁了，<b>先把胃搬開</b>才吃得下。', 'The stomach is squashed: <b>move it first</b>, then Mom can eat.'] };
      if (N[bg.note]) return L(N[bg.note]);
    }
    if (bg.demo) return T('看隊長示範：虛線一出現就<b>先搬走</b>器官，膀胱七分滿就去廁所，有營養的食物馬上吃。', 'Watch the Captain: <b>move organs as soon as the dashed line appears</b>, go to the toilet when the bladder is two-thirds full and eat good food straight away.');
    if (M.isSqueezed(s, 'st')) return T('<b>胃被擠到了！</b>把它拖到上面的空位。', '<b>The stomach is squashed!</b> Drag it to a free space near the top.');
    if (M.IDS.some((id) => M.isSqueezed(s, id))) return T('<b>腸子被壓扁了！</b>快用手指拖到空的地方。', '<b>An intestine is squashed!</b> Drag it to an empty space.');
    if (M.untilNext(s) < M.WARN) return T('<b>子宮下個月要長到虛線那裡！</b>先把閃黃色的器官搬走。', '<b>Next month the womb grows into the dashed squares!</b> Move the blinking yellow organs first.');
    if (s.bl >= 80) return T('<b>膀胱快滿了！</b>點 🚽 去廁所。', '<b>The bladder is nearly full!</b> Tap 🚽.');
    if (s.ca < 20) return T('寶寶在拿媽媽的<b>鈣</b>，快點 🥛🐟🥬！', 'The baby is taking Mom\'s <b>calcium</b>. Tap 🥛🐟🥬!');
    if (lv.fe && s.fe < 20) return T('媽媽在多做血，<b>鐵</b>快不夠了，點 🥩🥬！', 'Mom is making extra blood and her <b>iron</b> is running low. Tap 🥩🥬!');
    if (M.drains(s).lung) return T('最上面那排頂到<b>肺</b>了，媽媽有點喘。懷孕後期很多媽媽都會這樣。', 'The top row is pressing on the <b>lungs</b>, so Mom is a bit breathless. Lots of mums feel this late in pregnancy.');
    if (s.month <= 3) return T('子宮壓著膀胱，所以懷孕初期的媽媽<b>常常跑廁所</b>。', 'The womb presses on the bladder, which is why Mom <b>keeps needing the toilet</b> early on.');
    if (s.month <= 6) return T('寶寶的骨頭在長，<b>鈣</b>要一直送過去；寶寶會先拿，媽媽要多吃。', 'The baby\'s bones are growing and need a steady supply of <b>calcium</b>. The baby takes first, so Mom must eat more.');
    return T('看左上方的<b>心臟</b>：媽媽的血變多了，心臟每分鐘要送出更多血給寶寶。', 'Look at the <b>heart</b> up top: Mom has more blood now, and her heart pumps more every minute to reach the baby.');
  }
  function dayTalk() {
    const d = dg.d;
    if (dg.stage === 'ready') return T('寶寶出生了！今天換你當<b>新手爸媽</b>，從早上 8 點到隔天早上 8 點。寶寶不會說話，可是會打<b>暗號</b>：看懂了，就按對的按鈕。值班的人累了，按 <b>🔄 換人接班</b>。', 'The baby is born! Today you are the <b>new parents</b>, from 8 in the morning to 8 the next morning. The baby cannot talk, but it gives <b>signals</b>: read them and press the right button. When the parent on duty gets tired, press <b>🔄 Swap</b>.') + (dg.fails ? T(' 提醒：媽媽剛生完寶寶、身體還在恢復，<b>別讓她一個人撐</b>。', ' Tip: Mom is still recovering from the birth, so <b>don\'t leave her to do it all alone</b>.') : '');
    if (dg.stage === 'win') return dg.demo ? T('看到了嗎？<b>看暗號、做對的事、累了就換班</b>。換你試試看！', 'See? <b>Read the signal, do the right thing and swap when tired.</b> Your turn!') : T(`<b>撐過第一天了！</b>今天餵了 ${d.feeds} 次奶，大約每 2–3 小時一次，白天晚上都一樣。照顧寶寶是全家的事，媽媽才能休息、恢復。<b>現在去抱抱媽媽吧！</b>`, `<b>You made it through the first day!</b> You fed the baby ${d.feeds} times, about every 2–3 hours, day and night. Looking after a baby is a family job, so Mom can rest and recover. <b>Now go and give Mom a hug!</b>`);
    if (dg.stage === 'fail') return `${L(DAY_FAIL[d.cause] || DAY_FAIL.tired)} ${L(DAY_FIX[d.cause] || DAY_FIX.tired)}`;
    const who = L(WHO[d.onDuty].name), n = M.need(d);
    if (dg.noteT > 0) {
      const N = { wrong: [`寶寶不是要這個……再看一次<b>暗號泡泡</b>。`, 'That is not what the baby wants… look at the <b>signal bubble</b> again.'], nobottle: ['奶瓶用完了！要<b>換媽媽接班</b>來餵。', 'No bottles left! <b>Swap to Mom</b> to feed.'], early: ['<b>看懂暗號了！</b>寶寶還沒哭就照顧好，大家都輕鬆。', '<b>Signal spotted!</b> You helped before the baby cried, which is easier for everyone.'] };
      if (N[dg.note]) return L(N[dg.note]);
    }
    if (dg.demo) return T('看隊長示範：<b>看暗號泡泡</b>，按對的按鈕；力氣變少就<b>換人接班</b>。', 'Watch the Captain: <b>read the signal bubble</b> and press the right button, and <b>swap</b> when energy runs low.');
    if (d.E[d.onDuty] < 25) return T(`<b>${who}快沒力氣了！</b>按 🔄 換人接班，讓${who}去睡一下。`, `<b>${who} is nearly out of energy!</b> Press 🔄 Swap and let ${who} sleep.`);
    if (d.busy) return d.busy.what === 'feed' ? T('寶寶在喝奶……新生兒一天要喝 8–12 次！', 'The baby is feeding… newborns feed 8 to 12 times a day!') : d.busy.what === 'rock' ? T('輕輕搖、唱首歌……', 'Rock gently and sing a song…') : d.busy.what === 'diaper' ? T('換上乾淨的尿布……', 'A clean, dry nappy…') : T('嗯？寶寶還在哭……', 'Hmm? The baby is still crying…');
    if (d.crying) return T(`<b>哇——寶寶在大哭！</b>看泡泡裡的暗號：${n ? `${CUE[n].ico} ${L(CUE[n].name)}` : ''}。`, `<b>Waaah, the baby is crying!</b> Check the signal in the bubble: ${n ? `${CUE[n].ico} ${L(CUE[n].name)}` : ''}.`);
    if (n === 'hungry') return T('寶寶的嘴巴在<b>找奶</b>、吸自己的手：這是<b>肚子餓</b>的暗號！在大哭以前餵最好。', 'The baby is <b>rooting</b> and sucking its hand: a <b>hungry</b> signal! Feeding before it cries is best.');
    if (n === 'wet') return T('寶寶<b>扭來扭去</b>，尿布濕了，不舒服。', 'The baby is <b>wriggling</b>: its nappy is wet and uncomfortable.');
    if (n === 'sleepy') return T('寶寶<b>打哈欠、揉眼睛</b>，想睡了。', 'The baby is <b>yawning and rubbing its eyes</b>: sleepy time.');
    if (d.asleep) return d.onDuty === 'mom' && M.isNight(d.h) && d.bottles > 0 ? T('寶寶睡著了。夜裡可以<b>換爸爸接班</b>，用奶瓶餵，讓媽媽多睡一點。', 'The baby is asleep. At night <b>Dad can take over</b> and feed with a bottle, so Mom gets more sleep.') : T('寶寶睡著了，<b>睡覺的人在恢復力氣</b>。', 'The baby is asleep, and <b>the parent in bed is getting energy back</b>.');
    return T('寶寶醒著，很開心。看著它，等下一個<b>暗號</b>。', 'The baby is awake and happy. Keep watching for the next <b>signal</b>.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('紀錄卡', 'Record cards')}<span>${records.length} / ${M.CARDS.length}</span></h3>
      <div class="row recs">${M.CARDS.map((id) => { const R = REC[id], got = records.includes(id); return `<button type="button" data-rec="${id}" class="${got ? 'got' : 'locked'}${bg.fresh === id ? ' fresh' : ''}${bg.showRec === id ? ' on' : ''}" aria-pressed="${bg.showRec === id}"><span class="big">${got ? R.ico : '❔'}</span><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${bg.showRec ? `<p class="fact">${REC[bg.showRec].ico} ${records.includes(bg.showRec) ? L(REC[bg.showRec].text) : T(`還沒拿到。${L(REC[bg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[bg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'belly') {
      const lv = lvNow(), top = unlockedLevel(), st = bg.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">▶ ${T(`開始：${L(LEVEL_TEXT[lv.id].name)}`, `Start: ${L(LEVEL_TEXT[lv.id].name)}`)}</button>${bg.fails >= 2 ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${st === 'play' ? `<button class="cta pee" id="pee" type="button" ${bg.demo ? 'disabled' : ''}>🚽 ${T('上廁所', 'Toilet')} <small id="peepct">${Math.round(bg.s.bl)}%</small></button>
          <p class="keys">${T('拖曳器官搬家；點食物給媽媽吃。鍵盤：1–5 選器官、方向鍵搬、空白鍵吃東西、T 上廁所', 'Drag organs to move them and tap food to feed Mom. Keyboard: 1–5 pick an organ, arrows move it, Space eats, T for the toilet')}</p>` : ''}
        ${st === 'win' ? `<div class="result"><div class="head"><span class="big">${lv.m1 === 9 ? '👶' : LEVEL_TEXT[lv.id].ico}</span><h3>${bg.demo ? T('隊長示範完成', 'Captain demo done') : `${starStr(bg.lastStars)}${bg.newBest ? `<span class="new">${T('新紀錄', 'Best!')}</span>` : ''}`}<small>${T(`媽媽的舒服度 ${Math.round(bg.s.comfort)}・去了 ${bg.s.trips} 次廁所・吃了 ${bg.s.eaten} 次好食物`, `Comfort ${Math.round(bg.s.comfort)} · ${bg.s.trips} toilet trips · ${bg.s.eaten} good foods`)}</small></h3></div></div>
          ${bg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : bg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[bg.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[bg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一個玩法：24 小時不打烊 →', 'Next: 24 hours non-stop →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">💪 ${T('再試一次', 'Try again')}</button>${bg.fails >= 2 ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels four" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared[i] ? 'got' : ''}" aria-pressed="${bg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${cleared[i] ? `<i>${'★'.repeat(cleared[i])}</i>` : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startBelly());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(bg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('day'));
      $('#pee')?.addEventListener('click', doToilet);
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      bellyKey = ''; updateBelly();
    } else {
      const d = dg.d, st = dg.stage, other = d.onDuty === 'mom' ? 'dad' : 'mom';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="dgo" type="button">▶ ${T('開始值班（早上 8 點）', 'Start the shift (8 am)')}</button>${dg.fails >= 1 ? `<button class="ghost wide" id="ddemo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${st === 'play' ? `<div class="care" role="group" aria-label="${T('照顧寶寶', 'Baby care')}">${Object.entries(CARE).map(([k, c], i) => `<button type="button" class="carebtn" data-care="${k}" id="care-${k}" ${dg.demo ? 'disabled' : ''}><span class="big">${c.ico}</span>${L(c.name)}<kbd>${i + 1}</kbd></button>`).join('')}</div>
          <button class="ghost wide swap" id="swap" type="button" ${dg.demo ? 'disabled' : ''}>🔄 ${T(`換${L(WHO[other].name)}接班`, `Swap to ${L(WHO[other].name)}`)} <small>${WHO[other].ico} ${Math.round(d.E[other])}</small></button>
          <p class="keys">${T('鍵盤：1 餵奶、2 換尿布、3 哄睡、S 換人', 'Keyboard: 1 feed, 2 change, 3 rock, S swap')}</p>` : ''}
        ${st === 'win' ? `<div class="result hug"><div class="head"><span class="big">🤗</span><h3>${dg.demo ? T('隊長示範完成', 'Captain demo done') : starStr(1 + (d.feeds >= 8 ? 1 : 0) + (d.early >= 12 ? 1 : 0))}<small>${T(`餵奶 ${d.feeds} 次・看懂暗號 ${d.early} 次・換班 ${d.swaps} 次`, `${d.feeds} feeds · ${d.early} signals spotted · ${d.swaps} swaps`)}</small></h3></div><p class="real">${T('媽媽懷孕九個月、生下你、再日日夜夜照顧你。<b>現在去給媽媽一個大大的擁抱吧！</b>', 'Mom carried you for nine months, gave birth to you and looked after you day and night. <b>Go and give her a big hug!</b>')}</p></div>
          <button class="cta" id="dagain" type="button">⟲ ${T('再值一次班', 'Do another shift')}</button><button class="ghost" id="back" type="button">← ${T('回到肚子裡的大搬家', 'Back to moving day')}</button>` : ''}
        ${st === 'fail' ? `<button class="cta" id="dagain" type="button">💪 ${T('再試一次', 'Try again')}</button>${dg.fails >= 1 ? `<button class="ghost wide" id="ddemo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="cues"><h3>${T('寶寶的暗號', "The baby's signals")}</h3>${Object.entries(CUE).map(([k, c]) => `<p data-cue="${k}"><span class="big">${c.ico}</span>${L(c.name)}<b>→ ${CARE[c.want].ico} ${L(CARE[c.want].name)}</b></p>`).join('')}</div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${st === 'win' && !dg.demo ? 'done' : ''}">${T('撐過 24 小時（到隔天早上 8 點）', 'Last 24 hours (until 8 am)')}</li>
          <li class="${d.feeds >= 8 ? 'done' : ''}">${T('餵奶 8 次以上', 'Feed 8 times or more')}<em id="m-feed">${d.feeds} / 8</em></li>
          <li class="${d.early >= 12 ? 'done' : ''}">${T('在寶寶大哭以前看懂暗號', 'Spot signals before the baby cries')}<em id="m-early">${d.early} / 12</em></li>
          <li class="${d.swaps >= 1 ? 'done' : ''}">${T('讓家人接班，一起分工', 'Swap shifts and share the work')}</li>
        </ul>
        ${dexHtml()}`;
      $('#dgo')?.addEventListener('click', () => startDay());
      $('#ddemo')?.addEventListener('click', () => { resetDay(); startDay(true); });
      $('#dagain')?.addEventListener('click', () => { resetDay(); startDay(); });
      $('#back')?.addEventListener('click', () => setTab('belly'));
      $('#swap')?.addEventListener('click', doSwap);
      panel.querySelectorAll('[data-care]').forEach((b) => { b.onclick = () => doCare(b.dataset.care); });
      dayKey = ''; updateDay();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { bg.showRec = bg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let bellyKey = '', dayKey = '';
  function updateBelly() {
    if (tab !== 'belly' || !$('#talk')) return;
    const s = bg.s, talk = bellyTalk(), urgent = s.bl >= 75;
    const key = `${talk}|${urgent}|${Math.round(s.bl / 5)}`;
    if (key === bellyKey) return; bellyKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#pee')?.classList.toggle('alert', urgent && bg.stage === 'play');
    if ($('#peepct')) $('#peepct').textContent = `${Math.round(s.bl)}%`;
    canvas?.setAttribute('aria-label', T(`媽媽的肚子，第 ${s.month} 個月。舒服度 ${Math.round(s.comfort)}，膀胱 ${Math.round(s.bl)}%，鈣 ${Math.round(s.ca)}，鐵 ${Math.round(s.fe)}。`, `Mom's tummy, month ${s.month}. Comfort ${Math.round(s.comfort)}, bladder ${Math.round(s.bl)}%, calcium ${Math.round(s.ca)}, iron ${Math.round(s.fe)}.`));
  }
  function updateDay() {
    if (tab !== 'day' || !$('#talk')) return;
    const d = dg.d, talk = dayTalk(), n = M.need(d);
    const key = `${talk}|${n}|${d.busy ? d.busy.what : ''}|${Math.round(d.E.mom / 5)}|${Math.round(d.E.dad / 5)}|${d.feeds}|${d.early}`;
    if (key === dayKey) return; dayKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    document.querySelectorAll('[data-cue]').forEach((p) => p.classList.toggle('on', p.dataset.cue === n));
    document.querySelectorAll('[data-care]').forEach((b) => b.classList.toggle('busy', !!d.busy && d.busy.what === b.dataset.care));
    $('#swap')?.classList.toggle('alert', d.E[d.onDuty] < 25);
    const other = d.onDuty === 'mom' ? 'dad' : 'mom'; const sm = $('#swap small'); if (sm) sm.textContent = `${WHO[other].ico} ${Math.round(d.E[other])}`;
    if ($('#m-feed')) $('#m-feed').textContent = `${d.feeds} / 8`;
    if ($('#m-early')) $('#m-early').textContent = `${d.early} / 12`;
    canvas?.setAttribute('aria-label', T(`嬰兒房，${clockText(d.h)}。${d.asleep ? '寶寶睡著了' : n ? `寶寶的暗號：${L(CUE[n].name)}` : '寶寶醒著'}${d.crying ? '，正在大哭' : ''}。媽媽力氣 ${Math.round(d.E.mom)}，爸爸力氣 ${Math.round(d.E.dad)}。`, `Nursery, ${clockText(d.h)}. ${d.asleep ? 'The baby is asleep' : n ? `Baby's signal: ${L(CUE[n].name)}` : 'The baby is awake'}${d.crying ? ' and crying' : ''}. Mom's energy ${Math.round(d.E.mom)}, Dad's ${Math.round(d.E.dad)}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (bg.stage === 'play') resetBelly();
    if (dg.stage === 'play') resetDay();
    tab = next; $('#float').replaceChildren(); parts.length = 0; stickStage(false);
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('不穿披風的超級英雄', 'A superhero without a cape')}</p>
          <h1>${T('媽媽是<em>超級英雄</em>', 'Mom is a <em>superhero</em>')}</h1>
          <p class="sub">${T('懷孕九個月，媽媽肚子裡的器官要一直大搬家；寶寶出生後，24 小時都要有人照顧。媽媽的身體和大腦，都在為你加班！', 'For nine months the organs inside Mom keep moving out of the way, and once the baby is born someone has to look after it 24 hours a day. Mom\'s body and brain work overtime for you!')}</p>
          <p class="safety" role="note">💗 ${T('每個媽媽的懷孕都不一樣，這是簡化的遊戲，器官的樣子是示意圖。玩完記得去<b>抱抱媽媽</b>（或照顧你長大的家人）！', 'Every pregnancy is different. This is a simplified game and the organs are only drawings. When you finish, go and <b>hug your mom</b> (or whoever looks after you)!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="belly" aria-selected="${tab === 'belly'}"><span class="n">1</span><span class="t">🤰 ${T('肚子裡的大搬家', 'Moving day in the tummy')}<small>${T('搬器官、送養分、跑廁所', 'Move organs, send food, dash to the loo')}</small></span></button>
          <button type="button" role="tab" data-tab="day" aria-selected="${tab === 'day'}"><span class="n">2</span><span class="t">🍼 ${T('24 小時不打烊', '24 hours non-stop')}<small>${T('看懂寶寶的暗號、全家輪流', 'Read baby signals, take turns')}</small></span></button>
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
          <h2>${T('超級英雄媽媽的三個祕密', "Three secrets of a superhero mom")}</h2>
          <div class="steps">
            <article><div class="ico">🤰</div><h3>${T('肚子裡的大搬家', 'Moving day in the tummy')}</h3><p>${T('子宮懷孕前大約一個拳頭大，九個月後長到像西瓜，從骨盆頂到肋骨下面。胃、腸子、膀胱和肺都被擠開，所以媽媽會胃灼熱、常跑廁所、容易喘。', 'Before pregnancy the womb is about the size of a fist; nine months later it is like a watermelon, reaching from the pelvis up under the ribs. The stomach, intestines, bladder and lungs all get squeezed, so Mom gets heartburn, needs the toilet a lot and gets out of breath.')}</p></article>
            <article><div class="ico">❤️</div><h3>${T('心臟和血液一起加班', 'Heart and blood on overtime')}</h3><p>${T('懷孕時媽媽的血液大約多出四到五成，心臟每分鐘送出的血也多很多。寶寶長骨頭要的鈣、做血要的鐵，都從媽媽的血送過去，所以媽媽要吃得營養。', 'In pregnancy Mom\'s blood grows by roughly 40–50%, and her heart pumps much more blood every minute. The calcium for the baby\'s bones and the iron for its blood all travel in Mom\'s blood, so she needs to eat well.')}</p></article>
            <article><div class="ico">🧠</div><h3>${T('媽媽的大腦也改裝', "Mom's brain gets remodelled")}</h3><p>${T('2016 年，科學家用 MRI 拍第一次當媽媽的人懷孕前後的大腦，發現一些和「了解別人的想法和感受」有關的區域改變了，至少維持兩年。生完以後，子宮大約六週縮回去，可是照顧寶寶的任務才剛開始。', 'In 2016 scientists used MRI to scan first-time mothers\' brains before and after pregnancy and found changes in areas linked to understanding other people\'s thoughts and feelings, lasting at least two years. After the birth the womb shrinks back in about six weeks, but the job of looking after the baby has only just begun.')}</p></article>
          </div>
          <p class="more">${T('新生兒一天大約要喝 8–12 次奶，白天晚上都要。媽媽不只是有愛，她的身體真的完成了一場被科學證實的極限任務。今天，記得給媽媽一個大大的擁抱！', 'Newborns feed about 8 to 12 times a day, day and night. A mother does not just love you: her body really completes an extreme mission that science can measure. Today, remember to give your mom a big hug!')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：懷孕九個月的極限馬拉松、產後恢復、24 小時不打烊的照顧，還有科學家在媽媽大腦裡看到的改變。', 'This experiment game goes with this episode of Science Good Listen: the nine-month marathon of pregnancy, recovering after the birth, round-the-clock baby care and the changes scientists have seen in mothers\' brains.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的身體樂園島聽故事', 'Listen on Body Park Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); bellyKey = ''; dayKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [wx(e.clientX - r.left), wy(e.clientY - r.top)]; };
    canvas.onpointerdown = (e) => {
      if (tab === 'day') { if (dg.stage === 'ready') startDay(); return; }
      if (bg.stage === 'ready') { startBelly(); return; }
      if (bg.stage !== 'play' || bg.demo) return;
      ac(); const [x, y] = toWorld(e), hit = pickAt(x, y);
      if (!hit) return;
      if (hit.food) { doEat(hit.food); return; }
      if (hit.toilet) { doToilet(); return; }
      if (hit.organ) {
        const d = bg.disp[hit.organ];
        bg.drag = { id: hit.organ, dx: x - d.x, dy: y - d.y, x: d.x, y: d.y }; bg.sel = hit.organ;
        try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
        pop(440, 0.06); e.preventDefault();
      }
    };
    canvas.onpointermove = (e) => { if (!bg.drag) return; const [x, y] = toWorld(e); bg.drag.x = x - bg.drag.dx; bg.drag.y = y - bg.drag.dy; };
    canvas.onpointerup = canvas.onpointercancel = (e) => {
      const g = bg.drag; if (!g) return; bg.drag = null;
      if (e.type === 'pointercancel') return;
      const r = Math.round((g.y - GY0) / CELL), c = Math.round((g.x - GX0) / CELL);
      bg.disp[g.id].x = g.x; bg.disp[g.id].y = g.y;
      doMove(g.id, r, c);
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
    stickStage(tab === 'belly' ? bg.stage === 'play' : dg.stage === 'play');
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], input')) return;
    if (tab === 'belly') {
      if (bg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startBelly(); e.preventDefault(); return; }
      if (bg.stage !== 'play' || bg.demo) return;
      const n = '12345'.indexOf(e.key);
      if (n >= 0) { bg.sel = M.IDS[n]; pop(500, 0.06); e.preventDefault(); return; }
      const dir = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
      if (dir) { if (!bg.sel) bg.sel = M.IDS.find((id) => M.isSqueezed(bg.s, id)) || 'st'; moveSel(...dir); e.preventDefault(); return; }
      if (e.key === ' ' || e.key === 'f' || e.key === 'F') { if (t.tagName === 'BUTTON' && !onBody) return; const f = bg.s.foods.find((x) => x.kind !== 'candy'); if (f) doEat(f.id); e.preventDefault(); return; }
      if (e.key === 't' || e.key === 'T' || e.key === '0') { doToilet(); e.preventDefault(); }
    } else {
      if (dg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startDay(); e.preventDefault(); return; }
      if (dg.stage !== 'play' || dg.demo) return;
      const k = { 1: 'feed', 2: 'diaper', 3: 'rock' }[e.key];
      if (k) { doCare(k); e.preventDefault(); } else if (e.key === 's' || e.key === 'S') { doSwap(); e.preventDefault(); }
    }
  });
  window.addEventListener('blur', () => { if (bg.drag) bg.drag = null; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'belly') { stepBelly(dt); drawBelly(); } else { stepDay(dt); drawDay(); }
      screen();
      ctx.font = `600 11px ${FONT}`; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillStyle = 'rgba(255,240,245,.55)';
      ctx.fillText(T('示意圖，不是真實比例', 'Illustration, not to scale'), cw - 10, tab === 'belly' ? ch - 6 : ch - 54);
    }
    requestAnimationFrame(frame);
  }
  bg.lv = unlockedLevel(); resetBelly();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__momhero = { bg, dg, M, startBelly, retry, demo, selectLevel, setTab, doMove, doEat, doToilet, doCare, doSwap, startDay, resetDay, resetBelly,
    play(i) { if (i !== undefined) { bg.lv = i; } bg.stage = 'ready'; resetBelly(); bg.auto = true; startBelly(); },
    dayPlay() { resetDay(); dg.auto = true; startDay(); },
    get records() { return records; }, get cleared() { return cleared; }, get cam() { return cam; }, get time() { return time; } };
})();
