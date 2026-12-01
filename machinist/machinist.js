'use strict';
// 簡單機械大力士——工地四關（槓桿、斜坡、腳踏車齒輪、阿基米德的滑輪），再當「力的偵探」破三個案子。規則和數字來自 machinist-model.js。
(() => {
  const C = window.CONFIG, M = window.MachinistModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'site';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const fmt = (n, d = 0) => Number(n).toLocaleString(lang ? 'en-US' : 'zh-TW', { minimumFractionDigits: d, maximumFractionDigits: d });
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    lever: { ico: '🐱', name: ['救出小貓（槓桿）', 'Rescue the kitten (lever)'], short: ['槓桿', 'Lever'], tool: ['支點', 'Fulcrum'], left: ['往石頭', 'To rock'], right: ['往你', 'To you'] },
    ramp: { ico: '🚚', name: ['推上卡車（斜坡）', 'Load the truck (ramp)'], short: ['斜坡', 'Ramp'], tool: ['斜坡', 'Ramp'], left: ['拉長', 'Longer'], right: ['縮短', 'Shorter'] },
    bike: { ico: '🚲', name: ['騎車爬坡（齒輪）', 'Climb the hills (gears)'], short: ['齒輪', 'Gears'], tool: ['檔位', 'Gear'], left: ['輕檔', 'Easier'], right: ['重檔', 'Harder'] },
    ship: { ico: '⛵', name: ['阿基米德拉大船（滑輪）', "Archimedes' ship (pulleys)"], short: ['阿基米德', 'Archimedes'], tool: ['繩子段數', 'Rope strands'], left: ['滑輪', 'Pulley'], right: ['滑輪', 'Pulley'] },
  };
  // 左右按鈕改設定的方向（槓桿：支點往石頭＝阻力臂變短；斜坡：腳往左＝變長；滑輪：－／＋；腳踏車：輕／重）
  const ADJ_DIR = { lever: [-1, 1], ramp: [1, -1], ship: [-1, 1], bike: [-1, 1] };
  const TIMER = { ramp: ['🚚 卡車開走', '🚚 Truck leaves'], bike: ['🌧️ 下雨', '🌧️ Rain'], ship: ['⏳ 沙漏', '⏳ Hourglass'] };
  const READY = {
    lever: ['一塊 <b>120 公斤</b>的大石頭擋住了小貓的洞！你最多只出得了 <b>30 公斤</b>的力。<b>拖動三角形的支點</b>，再<b>按住 💪 用力</b>把石頭翹起來。', 'A <b>120 kg</b> boulder is blocking the kitten’s hole! You can only push with <b>30 kg</b> of force. <b>Drag the triangle (the fulcrum)</b>, then <b>hold 💪 Push</b> to lever the rock up.'],
    ramp: ['這箱西瓜重 <b>150 公斤</b>，卡車 <b>14 秒</b>後就要開走！<b>拖斜坡的腳</b>把木板拉長或縮短，再按住 💪 把箱子推上去。<b>中途放手，箱子會滑下來！</b>', 'This crate of watermelons weighs <b>150 kg</b>, and the truck leaves in <b>14 seconds</b>! <b>Drag the foot of the ramp</b> to make the plank longer or shorter, then hold 💪 to push the crate up. <b>Let go halfway and it slides back down!</b>'],
    bike: ['下雨前，騎腳踏車把小貓送回家！路上有<b>陡坡</b>和<b>緩坡</b>。按住 🚴 踩踏板，用 <b>◀ 輕檔／重檔 ▶</b> 換檔：重檔跑得快但很費力，輕檔很輕鬆但跑得慢。', 'Get the kitten home by bike before the rain! There are <b>steep</b> and <b>gentle</b> hills on the way. Hold 🚴 to pedal and use <b>◀ Easier / Harder ▶</b> to change gear: a hard gear is fast but tiring, an easy gear is light but slow.'],
    ship: ['兩千多年前，國王不相信阿基米德一個人能拉動大船。船要 <b>240 公斤</b>的力才拉得動，你的力氣 30、<b>每段繩子只撐得住 20</b>。用 <b>＋ 滑輪</b>增加繩子段數，沙漏漏完之前把船拉上岸！', 'Over 2,000 years ago, the king did not believe Archimedes could move a big ship by himself. It takes <b>240 kg</b> of force to drag it. You have 30, and <b>each rope strand can only hold 20</b>. Press <b>+ Pulley</b> to add rope strands and haul the ship ashore before the hourglass runs out!'],
  };
  const FAIL = {
    heavy: {
      lever: ['<b>太重了，累趴了！</b>支點離石頭太遠，要出的力比 30 公斤還大。', '<b>Too heavy, you collapsed!</b> The fulcrum was too far from the rock, so it needed more than 30 kg of force.'],
      ramp: ['<b>推不動，累趴了！</b>斜坡太短太陡，要出的力超過 30 公斤。', '<b>It would not budge and you collapsed!</b> The ramp was too short and steep, so it needed more than 30 kg of force.'],
      bike: ['<b>踩不動，連人帶車倒下了！</b>上坡還用重檔，踏板要出的力太大。', '<b>You could not pedal and fell over!</b> A hard gear on a hill makes the pedals far too heavy.'],
      ship: ['<b>拉不動，累趴了！</b>', '<b>It would not move and you collapsed!</b>'],
    },
    slow: {
      ramp: ['<b>卡車開走了！</b>斜坡太長，要推好長一段路，來不及。', '<b>The truck left!</b> The ramp was so long that pushing all the way took too much time.'],
      bike: ['<b>下雨了，淋成落湯雞！</b>平路還用輕檔，踩好多圈也跑不快。', '<b>It rained and you got soaked!</b> In an easy gear on the flat, lots of pedalling still goes slowly.'],
      ship: ['<b>沙漏漏完了！</b>繩子段數太多，要拉好長好長的繩子，來不及。', '<b>The hourglass ran out!</b> With so many strands you had to pull a very, very long rope.'],
      lever: ['<b>時間到了！</b>', '<b>Time is up!</b>'],
    },
    snap: { ship: ['<b>啪！繩子斷了！</b>繩子段數太少，每一段要撐的力超過 20 公斤。', '<b>Snap! The rope broke!</b> With too few strands, each one had to hold more than 20 kg.'] },
  };
  const FIX = {
    heavy: {
      lever: ['改進：<b>把支點拖近石頭</b>，倍數變大，就省力了。', 'Fix: <b>drag the fulcrum closer to the rock</b>. The bigger the multiplier, the less force you need.'],
      ramp: ['改進：<b>把斜坡拉長</b>（腳往左拖），坡變緩就省力。', 'Fix: <b>make the ramp longer</b> (drag its foot left). A gentler slope needs less force.'],
      bike: ['改進：上坡前先按 <b>◀ 輕檔</b>，踏板就輕了。', 'Fix: press <b>◀ Easier</b> before the hill and the pedals get light.'],
      ship: ['改進：按 <b>＋ 滑輪</b>。', 'Fix: press <b>+ Pulley</b>.'],
    },
    slow: {
      ramp: ['改進：斜坡<b>夠省力就好，不要太長</b>，而且要快一點開始推！', 'Fix: make the ramp <b>just long enough</b>, not longer, and start pushing sooner!'],
      bike: ['改進：平路換<b>重檔 ▶</b>騎快一點，上坡再換輕檔。', 'Fix: switch to a <b>harder gear ▶</b> on the flat to go faster, and an easy one for hills.'],
      ship: ['改進：段數<b>夠用就好</b>（每段不超過 20），要拉的繩子就短一點。', 'Fix: use <b>just enough strands</b> (no more than 20 each) so there is less rope to pull.'],
      lever: ['改進：動作快一點！', 'Fix: be a bit quicker!'],
    },
    snap: { ship: ['改進：按 <b>＋ 滑輪</b>，讓更多段繩子一起分擔。', 'Fix: press <b>+ Pulley</b> so more strands share the load.'] },
  };
  const WIN = {
    lever: ['<b>喵～小貓出來了！</b>支點靠近石頭，你的手往下壓一大段，石頭只升高一點點，卻省了好多力。', '<b>Meow! The kitten is free!</b> With the fulcrum near the rock, your hands pushed down a long way and the rock rose only a little, but it took far less force.'],
    ramp: ['<b>上車了！</b>直接抬要 150 公斤的力，斜坡讓你只用 30 以內——代價是要推好長一段路。', '<b>It’s on the truck!</b> Lifting it straight up takes 150 kg of force. The ramp lets you use 30 or less, but you have to push it a long way.'],
    bike: ['<b>趕在下雨前到家了！</b>上坡換輕檔省力、平路換重檔跑快，這就是齒輪的魔法。', '<b>Home before the rain!</b> An easy gear saves force uphill and a hard gear goes fast on the flat. That is the magic of gears.'],
    ship: ['<b>船上岸了！國王看呆了！</b>', '<b>The ship is ashore! The king is amazed!</b>'],
  };
  const REC = {
    fail: { ico: '🥵', era: ['很久以前', 'Long ago'], name: ['累趴了', 'Worn out'], text: ['人的力氣有限，連大力士也一樣。所以很久很久以前，人類就想出槓桿、斜坡、輪子和滑輪來幫忙。', 'Everyone’s strength has a limit, even a strongman’s. That is why, long, long ago, people came up with levers, ramps, wheels and pulleys to help.'], how: ['累趴一次', 'Collapse once'] },
    lever: { ico: '🌍', era: ['約 2,200 年前', '~2,200 yrs ago'], name: ['給我一個支點', 'A place to stand'], text: ['古希臘的阿基米德研究槓桿。後來的書記載他說過：「給我一個站的地方，我就能移動地球。」這句話是幾百年後才寫下來的，他是不是真的這樣說，沒有人能確定。', 'Archimedes of ancient Greece studied levers. Later books say he once declared, “Give me a place to stand and I will move the Earth.” It was written down hundreds of years afterwards, so nobody can be sure he really said it.'], how: ['過第 1 關', 'Clear level 1'] },
    ramp: { ico: '🏜️', era: ['約 4,500 年前', '~4,500 yrs ago'], name: ['古埃及的斜坡', 'An ancient Egyptian ramp'], text: ['2018 年，考古學家在埃及的哈特努布採石場，找到一條很陡的斜坡，兩邊有階梯和很多插木樁的洞。他們猜古埃及人把大石頭放在雪橇上，用繞過木樁的繩子拉上去。', 'In 2018, archaeologists at the Hatnub quarry in Egypt found a steep ramp with stairs on both sides and many holes for wooden posts. They think stone blocks sat on sledges and were hauled up with ropes looped around the posts.'], how: ['過第 2 關', 'Clear level 2'] },
    gear: { ico: '🚲', era: ['每天', 'Every day'], name: ['腳踏車的變速', 'Bike gears'], text: ['前面大齒盤、後面小齒輪＝重檔，踩一圈跑很遠但很費力；後面換大齒輪＝輕檔，很輕鬆但要踩很多圈。上坡換輕檔，就是用「多踩幾圈」換「省力」。', 'A big front ring with a small back cog is a hard gear: one turn goes far but is tiring. A bigger back cog is an easy gear: light, but you must pedal many more turns. Shifting to an easy gear uphill trades extra turns for less force.'], how: ['過第 3 關', 'Clear level 3'] },
    ship: { ico: '⛵', era: ['約 2,200 年前', '~2,200 yrs ago'], name: ['阿基米德拉大船', 'Archimedes moves a ship'], text: ['普魯塔克的書說，阿基米德用一組滑輪，一個人就拉動了一艘載滿人和貨物的大船，國王看得目瞪口呆。這個故事是三百多年後才寫下來的，也有人說他用的是螺旋，不是滑輪。', 'Plutarch wrote that Archimedes, all by himself, used a set of pulleys to move a big ship loaded with people and cargo, and the king was astonished. The story was written down over 300 years later, and some say he used a screw, not pulleys.'], how: ['過第 4 關', 'Clear level 4'] },
    newton: { ico: '🍎', era: ['1687 年', '1687'], name: ['牛頓三大定律', 'Newton’s three laws'], text: ['牛頓在 1687 年出版的書裡寫下三大運動定律。第三條：你推別人，別人也用一樣大的力推你。火箭往下噴氣，氣就把火箭往上推。', 'In a book published in 1687, Newton set out three laws of motion. The third: when you push on something, it pushes back on you just as hard. A rocket pushes gas down, and the gas pushes the rocket up.'], how: ['破冰上丟球', 'Solve the ice case'] },
    snow: { ico: '🥾', era: ['雪地', 'In the snow'], name: ['雪鞋', 'Snowshoes'], text: ['雪鞋又大又平，把你的體重分散到很大的面積上，每一小塊雪只要撐一點點重量，就不會陷下去。壓力 = 力 ÷ 面積。', 'Snowshoes are big and flat. They spread your weight over a large area, so each little patch of snow only holds a tiny bit and you do not sink. Pressure = force ÷ area.'], how: ['破雪地走路', 'Solve the snow case'] },
    wedge: { ico: '🔪', era: ['廚房', 'Kitchen'], name: ['楔子', 'The wedge'], text: ['刀子和斧頭都是楔子：前面細、後面厚。刀口越細，同樣的力就壓在越小的地方，壓力越大，越容易切開。所以菜刀要常常磨。', 'Knives and axes are wedges: thin at the front, thick at the back. The thinner the edge, the smaller the spot your force presses on, so the pressure is bigger and it cuts more easily. That is why kitchen knives need sharpening.'], how: ['破磨刀切菜', 'Solve the knife case'] },
  };
  const CASES = {
    ice: { ico: '🛹', name: ['冰上丟球', 'Ice throw'], law: ['作用力與反作用力', 'Action and reaction'] },
    snow: { ico: '🥾', name: ['雪地走路', 'Snow walk'], law: ['壓力：大面積', 'Pressure: big area'] },
    knife: { ico: '🔪', name: ['磨刀切菜', 'Sharp knife'], law: ['壓力：小面積', 'Pressure: small area'] },
  };
  const SHOE_TEXT = {
    toe: { ico: '🩰', name: ['踮腳尖', 'Tiptoe'] },
    sneaker: { ico: '👟', name: ['球鞋', 'Sneaker'] },
    boot: { ico: '🥾', name: ['雪靴', 'Snow boot'] },
    snowshoe: { ico: '🎾', name: ['雪鞋', 'Snowshoe'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-machinist-records', []).filter((k) => REC[k]);
  let cleared = load('kidsci-machinist-levels', []).filter((i) => Number.isInteger(i) && M.LEVELS[i]);
  let best = load('kidsci-machinist-stars', {}); if (typeof best !== 'object' || !best) best = {};
  let solved = load('kidsci-machinist-cases', {}); if (typeof solved !== 'object' || !solved) solved = {};
  const sg = { lv: 0, s: M.start(0), stage: 'ready', result: null, tries: 1, fails: 0, demo: false, auto: false, held: { btn: false, cv: false, key: false }, drag: false, endT: 0, showRec: null, fresh: null, stars: 0, demoT: 0, acc: 0, push: false, crank: 0 };
  const det = {
    cs: 'ice', note: '', ice: M.iceStart(), iceEnd: null, balls: [], arrows: 0, arrowDir: 1, wallT: 0,
    shoe: null, walk: { k: 0, phase: 0, depth: 2, on: false, end: null, prints: [] },
    knife: { w: M.KNIFE.w0, F: 0, holding: false, end: null, y: 0, held: 0, strokes: 0, off: 0, split: 0, note: '' },
    swipe: null,
  };
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); sg.fresh = id; save('kidsci-machinist-records', records);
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
  // 世界座標：1 格 = 1 公分，地面 y = 0，往上是負的
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  const view = { x0: -280, x1: 300, y0: -300, y1: 60 };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    // 畫面比較高（手機）的時候，把地面貼在下面，多出來的空間留給天空
    const oy = cw / w < ch / h ? ch - view.y1 * s : ch / 2 - (view.y0 + h / 2) * s;
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  const lvNow = () => M.level(sg.lv);
  const RAMP_X = 0, TRUCK_H = 100;
  const rampRun = (L) => Math.sqrt(Math.max(0, L * L - 1)) * 100;     // 斜坡的水平長（公分）
  function viewTarget() {
    const v = viewBase();
    // 手機：左邊的力氣表會蓋到石頭和重量，把畫面往左多留一塊空間給它
    if (tab !== 'detective' && cw < 560) { const mw = (lvNow().T ? 78 : 46) + 18; v.x0 -= (v.x1 - v.x0) * mw / Math.max(120, cw - mw); }
    return v;
  }
  function viewBase() {
    const narrow = cw < 560;
    if (tab === 'detective') {
      if (det.cs === 'ice') return narrow ? { x0: -50, x1: 1050, y0: -300, y1: 60 } : { x0: -90, x1: 1090, y0: -300, y1: 70 };
      if (det.cs === 'snow') return { x0: -120, x1: 940, y0: -270, y1: 80 };
      return narrow ? { x0: -320, x1: 400, y0: -250, y1: 110 } : { x0: -330, x1: 330, y0: -250, y1: 110 };
    }
    const lv = lvNow();
    if (lv.kind === 'lever') return narrow ? { x0: -270, x1: 290, y0: -300, y1: 150 } : { x0: -330, x1: 330, y0: -300, y1: 110 };
    if (lv.kind === 'ramp') { const r = rampRun(sg.s.set); return narrow ? { x0: -r - 90, x1: 300, y0: -330, y1: 160 } : { x0: Math.min(-560, -r - 260), x1: 600, y0: -330, y1: 80 }; }
    if (lv.kind === 'pulley') return narrow ? { x0: -570, x1: 575, y0: -400, y1: 110 } : { x0: -690, x1: 600, y0: -400, y1: 90 };
    const bx = sg.s.x * 100, by = -M.heightAt(sg.s.x) * 100;
    return narrow ? { x0: bx - 260, x1: bx + 560, y0: by - 330, y1: by + 170 } : { x0: bx - 560, x1: bx + 860, y0: by - 330, y1: by + 190 };
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, viewTarget()); fit();
  }
  function world() { const j = shake > 0 ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(sx(x), lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, sy(y));
    ctx.fillStyle = color; ctx.fillText(text, px, sy(y));
    world();
  }
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(sx(x), 80, cw - 80)}px`; el.style.top = `${clamp(sy(y), 70, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  function sky(top, mid, low) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(0.6, mid); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
  }
  function clouds(list, speed, alpha = 0.85, col = '255,255,255') {
    ctx.fillStyle = `rgba(${col},${alpha})`;
    for (const [x, y, w] of list) { const cx = ((x + time * speed + 3000) % 3000) - 1500; for (const [dx, dy, k] of [[0, 0, 1], [-0.42, 6, 0.72], [0.46, 5, 0.78]]) { ctx.beginPath(); ctx.ellipse(cx + dx * w, y + dy, w * 0.5 * k, 16 * k, 0, 0, 7); ctx.fill(); } }
  }
  function sun(x, y, r = 34) {
    ctx.fillStyle = 'rgba(255,230,140,.25)'; ctx.beginPath(); ctx.arc(x, y, r * 1.8, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffe28a'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  // ---------- 粒子：灰塵、汗、彩帶、雨、火花、雪 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 700) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'dust') { p.vy -= 10 * dt; p.vx *= 1 - dt * 1.2; p.r += dt * 14; }
      else if (p.kind === 'sweat' || p.kind === 'chip') p.vy += 420 * dt;
      else if (p.kind === 'confetti') { p.vy += 140 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') p.vy += 200 * dt;
      else if (p.kind === 'snow') { p.vy += 300 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'dust') { ctx.fillStyle = `rgba(${p.col || '214,190,150'},${0.55 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'sweat') { ctx.fillStyle = `rgba(150,215,255,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 0.7, p.r, 0, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,230,120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'rain') { ctx.strokeStyle = `rgba(190,220,255,${0.8 * a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke(); }
      else if (p.kind === 'chip') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col || '#ff9a3d'; ctx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); ctx.restore(); }
      else if (p.kind === 'snow') { ctx.fillStyle = `rgba(255,255,255,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function confetti(x, y, n = 80) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(90, 320); puff(x + rnd(-40, 40), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 7), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function dust(x, y, n = 18, spread = 60) { for (let i = 0; i < n; i++) puff(x + rnd(-spread, spread), y - rnd(0, 10), rnd(-60, 60), rnd(-40, -5), 'dust', rnd(8, 16), rnd(0.8, 1.6)); }
  function sweat(x, y) { puff(x + rnd(-8, 8), y, rnd(-70, 70), rnd(-130, -60), 'sweat', rnd(2.5, 4), rnd(0.4, 0.7)); }

  // ---------- 畫小朋友（大力士） ----------
  // o.dir 面向（1 右、-1 左）；o.hands 兩隻手要抓的世界座標；o.strain 0～1；o.hat hard／laurel／detective；o.lean 身體往前傾（弧度）；o.walk 走路的相位
  function kid(x, gy, o = {}) {
    const dir = o.dir || 1, lean = o.lean || 0, st = o.strain || 0;
    const j = st > 0 && !reduce ? rnd(-1.6, 1.6) * st : 0;
    if (o.flat) { kidFlat(x, gy, o); return; }
    const hx = x + j, hy = gy - 50;
    const sh = { x: hx + Math.sin(lean) * 38 * dir, y: hy - Math.cos(lean) * 38 };
    const hd = { x: hx + Math.sin(lean) * 58 * dir, y: hy - Math.cos(lean) * 58 };
    const ph = o.walk || 0;
    const shirt = o.shirt || '#ff8a3d', pants = '#2f5d8a', skin = '#ffd2a8';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // 腿
    const legs = [[Math.sin(ph) * 13, 0], [-Math.sin(ph) * 13, 0]];
    legs.forEach(([dx], k) => {
      ctx.strokeStyle = k ? pants : '#284f76'; ctx.lineWidth = 11;
      const fx = hx + dx - dir * (lean > 0.3 ? 14 : 0), fy = gy - 4 - Math.max(0, Math.cos(ph + k * Math.PI)) * (o.walk !== undefined ? 6 : 0);
      ctx.beginPath(); ctx.moveTo(hx + (k ? 4 : -4) * dir, hy); ctx.lineTo((hx + fx) / 2 + dir * 5, (hy + fy) / 2); ctx.lineTo(fx, fy); ctx.stroke();
      ctx.fillStyle = '#3a2a22'; ctx.beginPath(); ctx.ellipse(fx + dir * 4, fy + 1, 9, 5, 0, 0, 7); ctx.fill();
    });
    // 手（先畫後面那隻）
    const hands = o.hands || [[sh.x + dir * 6, sh.y + 36], [sh.x + dir * 10, sh.y + 34]];
    const arm = (k) => {
      const [tx, ty] = hands[k], sx0 = sh.x + (k ? 3 : -3) * dir, sy0 = sh.y + 4;
      const dx = tx - sx0, dy = ty - sy0, d = Math.hypot(dx, dy) || 1, reach = 46, dd = Math.min(d, reach);
      const ex = sx0 + dx / d * dd, ey = sy0 + dy / d * dd;
      const mx = (sx0 + ex) / 2 - dy / d * 6 * dir, my = (sy0 + ey) / 2 + Math.abs(dx / d) * 6;
      ctx.strokeStyle = k ? shirt : '#e5732c'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
      ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(ex, ey, 5.5, 0, 7); ctx.fill();
    };
    arm(0);
    // 身體
    ctx.strokeStyle = shirt; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(hx, hy - 4); ctx.lineTo(sh.x, sh.y + 6); ctx.stroke();
    if (o.hat === 'laurel') { ctx.strokeStyle = '#f4efe2'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(hx - 10 * dir, hy - 2); ctx.lineTo(sh.x + 10 * dir, sh.y + 4); ctx.stroke(); }
    // 頭
    const red = clamp(st, 0, 1);
    ctx.fillStyle = `rgb(${255},${Math.round(210 - 90 * red)},${Math.round(168 - 90 * red)})`;
    ctx.beginPath(); ctx.arc(hd.x, hd.y, 16, 0, 7); ctx.fill();
    ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.arc(hd.x - dir * 3, hd.y - 4, 15, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    // 臉
    ctx.fillStyle = '#1d2433';
    if (st > 0.15) { ctx.lineWidth = 2; ctx.strokeStyle = '#1d2433'; for (const e of [3, 10]) { ctx.beginPath(); ctx.moveTo(hd.x + dir * (e - 3), hd.y - 3); ctx.lineTo(hd.x + dir * (e + 2), hd.y - 1); ctx.lineTo(hd.x + dir * (e - 3), hd.y + 1); ctx.stroke(); } ctx.fillRect(hd.x + dir * 2, hd.y + 6, dir * 9, 3); }
    else { for (const e of [4, 11]) { ctx.beginPath(); ctx.arc(hd.x + dir * e, hd.y - 1, 2, 0, 7); ctx.fill(); } ctx.lineWidth = 2; ctx.strokeStyle = '#1d2433'; ctx.beginPath(); ctx.arc(hd.x + dir * 8, hd.y + 4, 4.5, 0.2, Math.PI - 0.2); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,120,120,.5)'; ctx.beginPath(); ctx.arc(hd.x + dir * 13, hd.y + 4, 3, 0, 7); ctx.fill();
    // 帽子
    if (o.hat === 'laurel') {
      ctx.strokeStyle = '#5fa04a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(hd.x, hd.y - 2, 16, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.fillStyle = '#7cc35e'; for (let k = 0; k < 7; k++) { const a = Math.PI * (1.1 + k * 0.13); ctx.beginPath(); ctx.ellipse(hd.x + Math.cos(a) * 16, hd.y - 2 + Math.sin(a) * 16, 5, 2.4, a + 1.2, 0, 7); ctx.fill(); }
    } else if (o.hat === 'detective') {
      ctx.fillStyle = '#8a6a44'; ctx.beginPath(); ctx.ellipse(hd.x, hd.y - 12, 20, 5, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(hd.x, hd.y - 17, 13, 9, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#5a4128'; ctx.fillRect(hd.x - 13, hd.y - 16, 26, 3);
    } else if (o.hat !== 'none') {
      ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(hd.x, hd.y - 6, 17, Math.PI, 0); ctx.fill();
      ctx.fillRect(hd.x - 20 + dir * 2, hd.y - 7, 40, 4); ctx.fillStyle = '#e2a91a'; ctx.fillRect(hd.x - 2, hd.y - 22, 4, 15);
    }
    arm(1);
    if (st > 0.3 && Math.random() < 0.12) sweat(hd.x - dir * 10, hd.y - 12);
    if (st > 0.05) { ctx.strokeStyle = `rgba(255,90,70,${0.4 + 0.6 * st})`; ctx.lineWidth = 2.5; for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(hd.x - dir * 20 + k * 2, hd.y - 26 + k * 7); ctx.lineTo(hd.x - dir * 30 + k * 3, hd.y - 32 + k * 9); ctx.stroke(); } }
  }
  function kidFlat(x, gy, o) {
    ctx.fillStyle = o.shirt || '#ff8a3d'; ctx.beginPath(); ctx.ellipse(x, gy - 9, 34, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2f5d8a'; ctx.beginPath(); ctx.ellipse(x - 34, gy - 6, 18, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd2a8'; ctx.beginPath(); ctx.arc(x + 40, gy - 13, 14, 0, 7); ctx.fill();
    ctx.strokeStyle = '#1d2433'; ctx.lineWidth = 2;
    for (const e of [36, 46]) { ctx.beginPath(); ctx.moveTo(e + x - 3, gy - 18); ctx.lineTo(e + x + 3, gy - 12); ctx.moveTo(e + x + 3, gy - 18); ctx.lineTo(e + x - 3, gy - 12); ctx.stroke(); }
    if (o.hat !== 'laurel' && o.hat !== 'detective') { ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.ellipse(x + 62, gy - 8, 14, 8, 0.5, 0, 7); ctx.fill(); }
    for (let k = 0; k < 3; k++) { const a = time * 4 + k * 2.1; ctx.font = '14px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⭐', x + 40 + Math.cos(a) * 22, gy - 34 + Math.sin(a) * 7); }
  }
  function kitten(x, gy, dir = 1, run = 0) {
    const b = run ? Math.abs(Math.sin(time * 16)) * 5 : 0;
    ctx.fillStyle = '#ffa94d';
    ctx.beginPath(); ctx.ellipse(x, gy - 13 - b, 17, 10, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffa94d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - dir * 15, gy - 15 - b); ctx.quadraticCurveTo(x - dir * 30, gy - 22 - b, x - dir * 26, gy - 36 - b + Math.sin(time * 6) * 3); ctx.stroke();
    for (const k of [-9, 9]) { ctx.beginPath(); ctx.moveTo(x + k, gy - 6 - b); ctx.lineTo(x + k + (run ? Math.sin(time * 16 + k) * 5 : 0), gy - 1); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(x + dir * 17, gy - 24 - b, 10, 0, 7); ctx.fill();
    for (const e of [-6, 6]) { ctx.beginPath(); ctx.moveTo(x + dir * 17 + e - 4, gy - 30 - b); ctx.lineTo(x + dir * 17 + e * 1.1, gy - 40 - b); ctx.lineTo(x + dir * 17 + e + 4, gy - 31 - b); ctx.fill(); }
    ctx.fillStyle = '#1d2433'; for (const e of [3, 9]) { ctx.beginPath(); ctx.arc(x + dir * (14 + e * 0.6), gy - 26 - b, 1.7, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ff7a8a'; ctx.beginPath(); ctx.arc(x + dir * 25, gy - 22 - b, 1.6, 0, 7); ctx.fill();
  }
  function grass(y, x0, x1, top = '#7cc35e', low = '#4f8f3a') {
    const g = ctx.createLinearGradient(0, y, 0, y + 80); g.addColorStop(0, top); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(x0, y, x1 - x0, 400);
  }
  function handle(x, y, on) {
    if (!on) return;
    const k = reduce ? 0.5 : 0.5 + 0.5 * Math.sin(time * 5);
    ctx.strokeStyle = `rgba(255,211,77,${0.5 + 0.5 * k})`; ctx.lineWidth = 3; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.arc(x, y, 30 + k * 4, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffd34d';
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + d * 46, y); ctx.lineTo(x + d * 36, y - 8); ctx.lineTo(x + d * 36, y + 8); ctx.fill(); }
  }

  // ---------- 第 1 關：槓桿 ----------
  const TIP_X = -105, ROCK_R = 50;
  function leverGeom(s, lv) {
    const a = s.set, b = lv.plank - a, yL = s.p * lv.lift;
    const sinP = (lv.H - yL) / a, cosP = Math.sqrt(Math.max(0, 1 - sinP * sinP));
    const sin0 = lv.H / a, cos0 = Math.sqrt(Math.max(0, 1 - sin0 * sin0));
    const fx = TIP_X + a * 100 * cos0;
    const tipX = fx - a * 100 * cosP;
    return { a, b, yL, tip: [tipX, -yL * 100], piv: [fx, -lv.H * 100], end: [fx + b * 100 * cosP, -(lv.H + b * sinP) * 100] };
  }
  function drawLever() {
    const lv = lvNow(), s = sg.s, g = leverGeom(s, lv);
    sky('#7ec8ea', '#bfe6f3', '#f3e7c8');
    sun(220, -250, 26);
    clouds([[-900, -250, 140], [-200, -220, 110], [500, -265, 120]], 10);
    // 遠山和樹
    ctx.fillStyle = '#9bcf8a'; ctx.beginPath(); ctx.moveTo(-600, 0); for (let x = -600; x <= 600; x += 60) ctx.lineTo(x, -70 - 30 * Math.sin(x * 0.012) - 15 * Math.sin(x * 0.03)); ctx.lineTo(600, 0); ctx.fill();
    for (const [tx, th] of [[-250, 120], [250, 140]]) { ctx.fillStyle = '#6b4a2e'; ctx.fillRect(tx - 6, -th * 0.5, 12, th * 0.5); ctx.fillStyle = '#4f9a48'; ctx.beginPath(); ctx.arc(tx, -th * 0.62, th * 0.32, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(tx - 18, -th * 0.5, th * 0.22, 0, 7); ctx.fill(); }
    grass(0, -2000, 2000);
    // 小貓的洞
    ctx.fillStyle = '#2b1d14'; ctx.beginPath(); ctx.ellipse(-150, 4, 44, 16, 0, 0, 7); ctx.fill();
    const free = sg.stage === 'win';
    if (!free) {
      const peek = s.p > 0.35 ? 1 : 0.3;
      ctx.fillStyle = `rgba(255,230,120,${peek})`; for (const e of [-8, 8]) { ctx.beginPath(); ctx.ellipse(-150 + e, 2 - s.p * 10, 3.2, 4.5, 0, 0, 7); ctx.fill(); }
    }
    // 木板
    ctx.strokeStyle = '#9a6a3a'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(g.tip[0], g.tip[1] - 2); ctx.lineTo(g.end[0], g.end[1]); ctx.stroke();
    ctx.strokeStyle = '#c58a4e'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(g.tip[0], g.tip[1] - 6); ctx.lineTo(g.end[0], g.end[1] - 4); ctx.stroke();
    // 支點（三角形木塊）
    const fx = g.piv[0], H = lv.H * 100;
    ctx.fillStyle = '#7d5b3a'; ctx.beginPath(); ctx.moveTo(fx, -H + 4); ctx.lineTo(fx - 26, 0); ctx.lineTo(fx + 26, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4e3824'; ctx.lineWidth = 2; ctx.stroke();
    handle(fx, -H / 2, sg.stage !== 'win' && sg.stage !== 'fail' && M.canAdjust(s) && !sg.demo);
    // 石頭
    const rx = -150, ry = g.tip[1] - ROCK_R + 4;
    ctx.fillStyle = '#7c8591'; ctx.beginPath();
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, r = ROCK_R * (1 + 0.08 * Math.sin(k * 2.7)); ctx.lineTo(rx + Math.cos(a) * r * 1.15, ry + Math.sin(a) * r); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9aa3ae'; ctx.beginPath(); ctx.ellipse(rx - 16, ry - 18, 22, 13, -0.4, 0, 7); ctx.fill();
    ctx.fillStyle = '#5f6772'; ctx.beginPath(); ctx.ellipse(rx + 20, ry + 20, 18, 8, 0.3, 0, 7); ctx.fill();
    // 小貓跑出來
    if (free) { const k = clamp(sg.endT / 1.4, 0, 1); kitten(mix(-150, -250, k), 0, -1, k < 1 ? 1 : 0); if (k >= 1) label(T('喵～謝謝你！', 'Meow, thank you!'), -230, -70, { size: 15, color: '#fff3d6' }); }
    // 大力士
    const end = g.end, ex = end[0], ey = end[1];
    const st = sg.stage === 'fail' && sg.result === 'heavy';
    const strain = clamp(s.strain / M.STRAIN_MAX, 0, 1);
    const kx = ex + 34;
    if (st) kid(kx + 10, 0, { flat: true });
    else {
      const reach = -128;
      if (ey < reach) {   // 搆不到：拉著綁在木板尾端的繩子
        ctx.strokeStyle = '#d8c39a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(kx - 10, reach + 6); ctx.stroke();
        kid(kx, 0, { dir: -1, hands: [[kx - 10, reach + 10], [kx - 12, reach + 4]], strain, lean: 0.12 });
      } else kid(kx, 0, { dir: -1, hands: [[ex + 4, ey - 4], [ex + 8, ey - 2]], strain, lean: sg.s.push ? 0.35 : 0.15 });
    }
    drawParts();
    label(T('支點', 'Fulcrum'), fx, 14, { size: 13, color: '#fff3d6' });
    label(T('🪨 120 公斤', '🪨 120 kg'), rx, ry - ROCK_R - 14, { size: 14 });
    // 兩段手臂的長度
    if (sg.stage !== 'win') {
      ctx.setLineDash([4, 4]); ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,150,80,.95)'; ctx.beginPath(); ctx.moveTo(g.tip[0], 36); ctx.lineTo(fx, 36); ctx.stroke();
      ctx.strokeStyle = 'rgba(120,220,255,.95)'; ctx.beginPath(); ctx.moveTo(fx, 36); ctx.lineTo(ex, 36); ctx.stroke(); ctx.setLineDash([]);
      label(`${fmt(g.a, 2)}m`, (g.tip[0] + fx) / 2, 50, { size: 11.5, color: '#ffc58a' });
      label(`${fmt(g.b, 2)}m`, (fx + ex) / 2, 50, { size: 11.5, color: '#a8e8ff' });
    }
  }

  // ---------- 第 2 關：斜坡 ----------
  function crate(x, y, ang, w = 70) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = '#c98b4a'; ctx.fillRect(-w / 2, -w, w, w);
    ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 4; ctx.strokeRect(-w / 2, -w, w, w);
    ctx.beginPath(); ctx.moveTo(-w / 2, -w); ctx.lineTo(w / 2, 0); ctx.moveTo(w / 2, -w); ctx.lineTo(-w / 2, 0); ctx.stroke();
    ctx.fillStyle = '#4f9a48'; for (const k of [-16, 0, 16]) { ctx.beginPath(); ctx.ellipse(k, -w - 8, 11, 9, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#2f6a2a'; ctx.lineWidth = 1.5; for (const k of [-16, 0, 16]) { ctx.beginPath(); ctx.moveTo(k - 4, -w - 15); ctx.lineTo(k - 2, -w - 1); ctx.stroke(); }
    ctx.restore();
  }
  function truck(x, honk) {
    ctx.fillStyle = '#2d6fb0'; rr(x, -TRUCK_H - 12, 430, 14, 3); ctx.fill();
    ctx.fillStyle = '#245a90'; ctx.fillRect(x, -TRUCK_H - 72, 6, 60); ctx.fillRect(x + 424, -TRUCK_H - 72, 6, 60);
    ctx.fillStyle = '#3a3f4b'; ctx.fillRect(x + 20, -TRUCK_H + 2, 400, 26);
    ctx.fillStyle = '#e24b3b'; rr(x + 430, -TRUCK_H - 110, 130, 130, 14); ctx.fill();
    ctx.fillStyle = '#9fdcf5'; rr(x + 470, -TRUCK_H - 96, 70, 46, 8); ctx.fill();
    ctx.fillStyle = '#ffe08a'; ctx.fillRect(x + 548, -TRUCK_H - 10, 12, 12);
    ctx.fillStyle = '#23272f'; for (const wx2 of [x + 70, x + 340, x + 500]) { ctx.beginPath(); ctx.arc(wx2, -26, 26, 0, 7); ctx.fill(); ctx.fillStyle = '#8d949e'; ctx.beginPath(); ctx.arc(wx2, -26, 10, 0, 7); ctx.fill(); ctx.fillStyle = '#23272f'; }
    ctx.fillStyle = '#555c68'; ctx.fillRect(x - 14, -40, 16, 8);
    if (honk) label(T('叭叭！', 'Honk!'), x + 560, -TRUCK_H - 130, { size: 18, color: '#ffd34d' });
  }
  function rampPos(s, dist) {   // 斜坡上離腳 dist 公尺的位置（公分）
    const L = s.set, run = rampRun(L), f = dist / L;
    return [RAMP_X - run + run * f, -TRUCK_H * f];
  }
  function drawRamp() {
    const lv = lvNow(), s = sg.s, L = s.set, run = rampRun(L), ang = -Math.atan2(TRUCK_H, run);
    sky('#79b8e8', '#c9e6f4', '#f6e6c4');
    sun(-300, -280, 30);
    clouds([[-1200, -280, 160], [-500, -250, 120], [300, -290, 140]], 12);
    ctx.fillStyle = '#a7d39a'; ctx.beginPath(); ctx.moveTo(-2400, 0); for (let x = -2400; x <= 1200; x += 80) ctx.lineTo(x, -60 - 26 * Math.sin(x * 0.006) - 12 * Math.sin(x * 0.02)); ctx.lineTo(1200, 0); ctx.fill();
    grass(0, -3000, 3000, '#9fd07e', '#6aa84f');
    ctx.fillStyle = '#d9c29a'; ctx.fillRect(-3000, 0, 6000, 10);
    const leaving = sg.stage === 'fail' && sg.result === 'slow', won = sg.stage === 'win';
    const tx = leaving ? RAMP_X + Math.pow(sg.endT, 2) * 260 : won && sg.endT > 0.9 ? RAMP_X + Math.pow(sg.endT - 0.9, 2) * 200 : RAMP_X;
    // 排氣管冒煙（時間快到了冒更多）
    const urgent = lv.T ? s.t / lv.T : 0;
    if (sg.stage === 'play' && Math.random() < 0.05 + urgent * 0.25) puff(tx - 14, -36, rnd(-40, -10), rnd(-30, -10), 'dust', rnd(5, 9), rnd(0.8, 1.4), '120,120,130');
    truck(tx, leaving && sg.endT < 1.5 || (sg.stage === 'play' && lv.T - s.t < 3 && Math.sin(time * 10) > 0));
    // 斜坡（木板）
    if (!leaving || sg.endT < 0.1) {
      ctx.strokeStyle = '#9a6a3a'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(RAMP_X - run, -2); ctx.lineTo(RAMP_X, -TRUCK_H - 2); ctx.stroke();
      ctx.strokeStyle = '#c58a4e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(RAMP_X - run, -6); ctx.lineTo(RAMP_X, -TRUCK_H - 6); ctx.stroke();
    } else {   // 卡車開走，木板倒在地上
      ctx.strokeStyle = '#9a6a3a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(RAMP_X - run, -4); ctx.lineTo(RAMP_X - run + L * 100, -4); ctx.stroke();
    }
    handle(RAMP_X - run, -12, sg.stage !== 'win' && sg.stage !== 'fail' && M.canAdjust(s) && !sg.demo);
    // 箱子和大力士
    const d = s.p * L;
    let [cx, cy] = rampPos(s, d + 0.35);
    let cang = ang;
    if (won) { const k = clamp(sg.endT / 0.6, 0, 1); cx = mix(RAMP_X + 10, RAMP_X + 80, k) + (tx - RAMP_X); cy = -TRUCK_H - 12; cang = 0; }
    if (leaving) { cy = 0; cang = 0; [cx] = rampPos(s, 0.35); }
    crate(cx, cy, cang);
    const [hx, hy] = rampPos(s, Math.max(0, d - 0.25));
    const strain = clamp(s.strain / M.STRAIN_MAX, 0, 1);
    if (sg.stage === 'fail' && sg.result === 'heavy') kid(hx - 40, 0, { flat: true });
    else if (won) kid(RAMP_X - 60, 0, { dir: 1, hands: [[RAMP_X - 30, -150], [RAMP_X - 26, -158]] });
    else if (leaving) kid(cx - 80, 0, { dir: 1, strain: 0.6, hands: [[cx - 50, -150 - Math.abs(Math.sin(time * 8)) * 12], [cx - 110, -150]] });
    else {
      const [px, py] = rampPos(s, d);
      const push = s.push && sg.stage === 'play';
      kid(hx - 18, Math.min(0, hy), { dir: 1, lean: push ? 0.5 : 0.2, hands: [[px - 4 + Math.cos(ang) * 4, py - 44], [px + 2, py - 30]], strain, walk: push && !s.strain ? s.hand * 9 : undefined });
    }
    drawParts();
    label(T('🍉 150 公斤', '🍉 150 kg'), cx, cy - 104, { size: 14 });
    if (cw >= 440) { // 手機太窄就不畫（斜坡長度在下面的面板上看得到），免得和重量、底下的字疊在一起
      label(T(`斜坡 ${fmt(L, 2)} 公尺`, `Ramp ${fmt(L, 2)} m`), RAMP_X - run / 2 - 30, -TRUCK_H / 2 - 26, { size: 13, color: '#fff3d6' });
      label(T('高 1 公尺', '1 m high'), RAMP_X + 18, -TRUCK_H / 2, { size: 12, color: '#e6f2ff', align: 'left' });
    }
  }

  // ---------- 第 3 關：腳踏車 ----------
  const WHEEL = 32;
  const ROAD_Y = (xm) => -M.heightAt(xm) * 100;
  function bicycle(xm, gear, crank, strain, fallen, soaked) {
    const x = xm * 100, y = ROAD_Y(xm), ang = Math.atan2(ROAD_Y(xm + 0.6) - ROAD_Y(xm - 0.6), 120);
    ctx.save(); ctx.translate(x, y); ctx.rotate(fallen ? ang + 1.25 : ang);
    if (fallen) ctx.translate(30, 20);
    // 輪子
    for (const wxp of [-48, 48]) {
      ctx.strokeStyle = '#23272f'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(wxp, -WHEEL, WHEEL, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#9aa3ae'; ctx.lineWidth = 1.2; for (let k = 0; k < 8; k++) { const a = crank * 0.9 + k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(wxp, -WHEEL); ctx.lineTo(wxp + Math.cos(a) * WHEEL, -WHEEL + Math.sin(a) * WHEEL); ctx.stroke(); }
    }
    // 齒輪：前面大齒盤，後面的齒輪檔位越輕越大
    const rear = 6 + (6 - gear) * 2.6;
    ctx.fillStyle = '#c9cfd8'; ctx.beginPath(); ctx.arc(-48, -WHEEL, rear, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -WHEEL + 4, 15, 0, 7); ctx.fill();
    ctx.strokeStyle = '#555c68'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-48, -WHEEL - rear); ctx.lineTo(0, -WHEEL + 4 - 15); ctx.moveTo(-48, -WHEEL + rear); ctx.lineTo(0, -WHEEL + 4 + 15); ctx.stroke();
    // 車架
    ctx.strokeStyle = '#e24b3b'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-48, -WHEEL); ctx.lineTo(0, -WHEEL + 4); ctx.lineTo(36, -WHEEL - 42); ctx.lineTo(-14, -WHEEL - 42); ctx.lineTo(0, -WHEEL + 4); ctx.moveTo(-14, -WHEEL - 42); ctx.lineTo(-48, -WHEEL); ctx.moveTo(36, -WHEEL - 42); ctx.lineTo(48, -WHEEL); ctx.stroke();
    ctx.strokeStyle = '#23272f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(36, -WHEEL - 42); ctx.lineTo(32, -WHEEL - 58); ctx.lineTo(44, -WHEEL - 60); ctx.stroke();
    ctx.fillStyle = '#23272f'; rr(-26, -WHEEL - 50, 22, 7, 3); ctx.fill();
    // 籃子和小貓
    ctx.fillStyle = '#c98b4a'; rr(40, -WHEEL - 76, 30, 20, 4); ctx.fill();
    if (!(sg.stage === 'win' && sg.endT > 0.3)) {
      ctx.fillStyle = '#ffa94d'; ctx.beginPath(); ctx.arc(55, -WHEEL - 80, 8, 0, 7); ctx.fill();
      for (const e of [-5, 5]) { ctx.beginPath(); ctx.moveTo(55 + e - 3, -WHEEL - 85); ctx.lineTo(55 + e, -WHEEL - 93); ctx.lineTo(55 + e + 3, -WHEEL - 85); ctx.fill(); }
    }
    // 踏板和騎士
    const p1 = [Math.cos(crank) * 14, -WHEEL + 4 + Math.sin(crank) * 14], p2 = [-p1[0], 2 * (-WHEEL + 4) - p1[1]];
    if (!fallen) {
      ctx.strokeStyle = '#284f76'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      for (const p of [p2, p1]) { ctx.beginPath(); ctx.moveTo(-14, -WHEEL - 52); ctx.lineTo((-14 + p[0]) / 2 + 12, (-WHEEL - 52 + p[1]) / 2); ctx.lineTo(p[0], p[1]); ctx.stroke(); }
      const red = clamp(strain, 0, 1);
      ctx.strokeStyle = soaked ? '#c96a2c' : '#ff8a3d'; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(-14, -WHEEL - 56); ctx.lineTo(8, -WHEEL - 92); ctx.stroke();
      ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(10, -WHEEL - 86); ctx.lineTo(38, -WHEEL - 62); ctx.stroke();
      ctx.fillStyle = `rgb(255,${Math.round(210 - 90 * red)},${Math.round(168 - 90 * red)})`; ctx.beginPath(); ctx.arc(16, -WHEEL - 110, 15, 0, 7); ctx.fill();
      ctx.fillStyle = '#3fa0e0'; ctx.beginPath(); ctx.arc(14, -WHEEL - 114, 16, Math.PI, 0); ctx.fill(); ctx.fillRect(-2, -WHEEL - 116, 34, 4);
      ctx.fillStyle = '#1d2433'; ctx.beginPath(); ctx.arc(24, -WHEEL - 108, 2, 0, 7); ctx.fill();
      if (red > 0.3 && Math.random() < 0.15) { ctx.restore(); sweat(x - 10, y - WHEEL - 130); return; }
    }
    ctx.restore();
    if (fallen) kid(x + 70, y, { flat: true, hat: 'none' });
  }
  function drawBike() {
    const lv = lvNow(), s = sg.s;
    const frac = lv.T ? clamp(s.t / lv.T, 0, 1) : 0, rain = sg.stage === 'fail' && sg.result === 'slow';
    const dark = rain ? 1 : frac * 0.7;
    sky(`rgb(${mix(120, 70, dark)},${mix(184, 90, dark)},${mix(232, 120, dark)})`, `rgb(${mix(200, 120, dark)},${mix(230, 135, dark)},${mix(244, 150, dark)})`, '#f1e6c8');
    if (dark < 0.6) sun(view.x1 - 260, view.y0 + 90, 30);
    // 遠山（視差）
    ctx.fillStyle = '#9cc89a';
    const vx0 = view.x0, vx1 = view.x1, base = ROAD_Y(s.x) + 60;
    ctx.beginPath(); ctx.moveTo(vx0, base + 200);
    for (let x = vx0; x <= vx1 + 40; x += 40) { const px = x * 0.5 + s.x * 50; ctx.lineTo(x, base - 160 - 70 * Math.sin(px * 0.004) - 30 * Math.sin(px * 0.011)); }
    ctx.lineTo(vx1 + 40, base + 200); ctx.fill();
    // 烏雲：時間越少越靠近
    const cloudX = mix(view.x0 - 900, s.x * 100 + 300, frac);
    clouds([[cloudX + 1500, view.y0 + 60, 260], [cloudX + 1800, view.y0 + 90, 200], [cloudX + 1200, view.y0 + 80, 220]], 0, 0.55 + dark * 0.4, dark > 0.5 ? '90,100,120' : '220,226,236');
    if ((rain || frac > 0.85) && Math.random() < (rain ? 0.9 : 0.3)) for (let k = 0; k < (rain ? 4 : 1); k++) puff(rnd(view.x0, view.x1), view.y0, -60, 900, 'rain', 1, 0.6);
    // 路
    const xs0 = Math.max(-5, view.x0 / 100 - 1), xs1 = view.x1 / 100 + 1;
    ctx.fillStyle = '#7cb85e'; ctx.beginPath(); ctx.moveTo(xs0 * 100, 2000);
    for (let x = xs0; x <= xs1; x += 0.25) ctx.lineTo(x * 100, ROAD_Y(x));
    ctx.lineTo(xs1 * 100, 2000); ctx.fill();
    ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 10; ctx.beginPath(); for (let x = xs0; x <= xs1; x += 0.25) ctx.lineTo(x * 100, ROAD_Y(x) + 4); ctx.stroke();
    ctx.strokeStyle = '#c9a46c'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = xs0; x <= xs1; x += 0.25) ctx.lineTo(x * 100, ROAD_Y(x) + 1); ctx.stroke();
    // 路邊的樹、柵欄和距離牌（跑起來才看得出在動）
    for (let m = Math.ceil(xs0 / 11) * 11; m <= xs1; m += 11) { const tx = m * 100 + 40, ty = ROAD_Y(m + 0.4) - 6; ctx.fillStyle = '#6b4a2e'; ctx.fillRect(tx - 5, ty - 70, 10, 70); ctx.fillStyle = m % 22 ? '#4f9a48' : '#5fae52'; ctx.beginPath(); ctx.arc(tx, ty - 92, 38, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(tx - 24, ty - 70, 24, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(tx + 24, ty - 72, 26, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#e8d8b0'; ctx.lineWidth = 4;
    for (let m = Math.ceil(xs0 / 2) * 2; m <= xs1; m += 2) { const fy = ROAD_Y(m) - 4; ctx.beginPath(); ctx.moveTo(m * 100, fy); ctx.lineTo(m * 100, fy - 36); ctx.stroke(); }
    ctx.lineWidth = 3; ctx.beginPath(); for (let x = xs0; x <= xs1; x += 0.5) ctx.lineTo(x * 100, ROAD_Y(x) - 28); ctx.stroke();
    for (let m = Math.ceil(xs0 / 20) * 20; m <= Math.min(xs1, M.BIKE.L - 1); m += 20) { if (m <= 0) continue; const py = ROAD_Y(m); ctx.fillStyle = '#fff'; rr(m * 100 - 22, py - 72, 44, 22, 4); ctx.fill(); ctx.fillStyle = '#6b4a2e'; ctx.fillRect(m * 100 - 2, py - 50, 4, 46); label(`${m}m`, m * 100, py - 61, { size: 11, color: '#1d2433', outline: '#fff' }); }
    // 坡的牌子
    for (const [a, , k] of M.BIKE.segs) {
      if (k === 'flat' || a * 100 < view.x0 - 100 || a * 100 > view.x1 + 100) continue;
      const px = a * 100 - 60, py = ROAD_Y(a - 0.6);
      ctx.fillStyle = '#6b4a2e'; ctx.fillRect(px - 3, py - 70, 6, 70);
      ctx.fillStyle = k === 'steep' ? '#ff6b5a' : '#ffc34d'; ctx.beginPath(); ctx.moveTo(px, py - 118); ctx.lineTo(px + 30, py - 70); ctx.lineTo(px - 30, py - 70); ctx.closePath(); ctx.fill();
      label(k === 'steep' ? T('陡坡', 'Steep') : T('緩坡', 'Hill'), px / 1, py - 84, { size: 12 });
    }
    // 終點：小貓的家
    const hx = M.BIKE.L * 100 + 60, hy = ROAD_Y(M.BIKE.L);
    ctx.fillStyle = '#f3e2c4'; ctx.fillRect(hx, hy - 120, 140, 120);
    ctx.fillStyle = '#c4473a'; ctx.beginPath(); ctx.moveTo(hx - 16, hy - 118); ctx.lineTo(hx + 70, hy - 190); ctx.lineTo(hx + 156, hy - 118); ctx.fill();
    ctx.fillStyle = '#8a5a2a'; ctx.fillRect(hx + 56, hy - 60, 30, 60); ctx.fillStyle = '#9fdcf5'; ctx.fillRect(hx + 14, hy - 92, 30, 26); ctx.fillRect(hx + 98, hy - 92, 30, 26);
    ctx.fillStyle = '#fff'; for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#1d2433' : '#fff'; ctx.fillRect(M.BIKE.L * 100 - 4, hy - 150 + k * 10, 8, 10); }
    label(T('🏁 終點', '🏁 Finish'), M.BIKE.L * 100, hy - 166, { size: 14 });
    const fallen = sg.stage === 'fail' && sg.result === 'heavy';
    bicycle(s.x, s.g, sg.crank, clamp(s.strain / M.STRAIN_MAX, 0, 1), fallen, rain);
    if (sg.stage === 'win' && sg.endT > 0.3) { kitten(hx - 40 + Math.min(1, sg.endT - 0.3) * 60, hy, 1, sg.endT < 1.3 ? 1 : 0); }
    // 速度線
    if (sg.stage === 'play' && s.v > 5) { ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { const yy = ROAD_Y(s.x) - 40 - k * 22, xx = s.x * 100 - 80 - ((time * 600 + k * 90) % 140); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - 40, yy); ctx.stroke(); } }
    drawParts();
  }

  // ---------- 第 4 關：阿基米德的滑輪 ----------
  const POST_X = 220, PULL_Y = -110;
  function block(x, y, sheaves, h) {
    ctx.fillStyle = '#8a5a2a'; rr(x - 16, y - h / 2, 32, h, 8); ctx.fill();
    ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 2; ctx.stroke();
    for (let k = 0; k < sheaves; k++) { const yy = y - h / 2 + (k + 0.5) * (h / sheaves); ctx.fillStyle = '#d8c39a'; ctx.beginPath(); ctx.arc(x, yy, Math.min(11, h / sheaves / 2 - 1), 0, 7); ctx.fill(); ctx.fillStyle = '#5a3a1a'; ctx.beginPath(); ctx.arc(x, yy, 2.5, 0, 7); ctx.fill(); }
  }
  function king(x, y, mood) {
    ctx.fillStyle = '#8a2a4a'; rr(x - 30, y - 110, 60, 110, 10); ctx.fill();
    ctx.fillStyle = '#f4c26f'; ctx.fillRect(x - 36, y - 118, 72, 10);
    ctx.fillStyle = '#7d3aa0'; ctx.beginPath(); ctx.moveTo(x - 20, y - 30); ctx.lineTo(x - 16, y - 80); ctx.lineTo(x + 16, y - 80); ctx.lineTo(x + 20, y - 30); ctx.fill();
    ctx.fillStyle = '#ffd2a8'; ctx.beginPath(); ctx.arc(x, y - 96, 15, 0, 7); ctx.fill();
    ctx.fillStyle = '#f4f1ea'; ctx.beginPath(); ctx.ellipse(x, y - 84, 13, 9, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(x - 14, y - 106); for (let k = 0; k <= 4; k++) { ctx.lineTo(x - 14 + k * 7, y - (k % 2 ? 112 : 124)); } ctx.lineTo(x + 14, y - 106); ctx.fill();
    ctx.fillStyle = '#1d2433';
    if (mood === 'wow') { ctx.beginPath(); ctx.arc(x - 5, y - 98, 2.6, 0, 7); ctx.arc(x + 5, y - 98, 2.6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y - 89, 3.5, 4.5, 0, 0, 7); ctx.fill(); }
    else if (mood === 'yawn') { ctx.fillRect(x - 8, y - 99, 5, 2); ctx.fillRect(x + 3, y - 99, 5, 2); ctx.beginPath(); ctx.ellipse(x, y - 89, 5, 3, 0, 0, 7); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(x - 5, y - 98, 2, 0, 7); ctx.arc(x + 5, y - 98, 2, 0, 7); ctx.fill(); ctx.fillRect(x - 5, y - 90, 10, 2); }
  }
  function hourglass(x, y, frac) {
    ctx.fillStyle = '#8a5a2a'; ctx.fillRect(x - 18, y - 74, 36, 6); ctx.fillRect(x - 18, y - 4, 36, 6);
    ctx.fillStyle = 'rgba(220,240,255,.45)'; ctx.beginPath(); ctx.moveTo(x - 14, y - 68); ctx.lineTo(x + 14, y - 68); ctx.lineTo(x + 2, y - 36); ctx.lineTo(x + 14, y - 4); ctx.lineTo(x - 14, y - 4); ctx.lineTo(x - 2, y - 36); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4c26f';
    const top = 1 - frac;
    if (top > 0) { const h = 30 * top; ctx.beginPath(); ctx.moveTo(x - 2 - 12 * (h / 32), y - 36 - h); ctx.lineTo(x + 2 + 12 * (h / 32), y - 36 - h); ctx.lineTo(x + 2, y - 37); ctx.lineTo(x - 2, y - 37); ctx.fill(); }
    const b = 28 * frac; ctx.beginPath(); ctx.moveTo(x - 14, y - 4); ctx.lineTo(x + 14, y - 4); ctx.lineTo(x + 14 - 10 * (b / 30), y - 4 - b); ctx.lineTo(x - 14 + 10 * (b / 30), y - 4 - b); ctx.fill();
    if (top > 0 && frac > 0) { ctx.fillRect(x - 1, y - 36, 2, 32 - b); }
  }
  function drawShip() {
    const lv = lvNow(), s = sg.s, n = s.set;
    sky('#f6b26b', '#f9d9a0', '#fbe9c8');
    sun(-200, -300, 40);
    clouds([[-900, -320, 160], [-300, -290, 120], [400, -330, 150]], 6, 0.7, '255,240,220');
    // 遠方的城牆（敘拉古）
    ctx.fillStyle = '#d9b98a'; ctx.fillRect(60, -230, 520, 90); for (let x = 60; x < 580; x += 34) ctx.fillRect(x, -246, 18, 18);
    ctx.fillStyle = '#e8cfa6'; for (const [cx2, w] of [[150, 80], [420, 110]]) { ctx.fillRect(cx2 - w / 2, -280, w, 140); ctx.beginPath(); ctx.moveTo(cx2 - w / 2 - 8, -280); ctx.lineTo(cx2, -320); ctx.lineTo(cx2 + w / 2 + 8, -280); ctx.fill(); }
    // 海和沙灘
    ctx.fillStyle = '#e8cf9a'; ctx.beginPath(); ctx.moveTo(-400, 0); ctx.lineTo(-300, -6); ctx.lineTo(2000, -6); ctx.lineTo(2000, 400); ctx.lineTo(-400, 400); ctx.fill();
    ctx.fillStyle = '#3d8fc4'; ctx.beginPath(); ctx.moveTo(-2000, -10); for (let x = -2000; x <= -300; x += 20) ctx.lineTo(x, -10 + 3 * Math.sin(x * 0.05 + time * 2)); ctx.lineTo(-260, 400); ctx.lineTo(-2000, 400); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = -900; x <= -300; x += 20) ctx.lineTo(x, -9 + 3 * Math.sin(x * 0.05 + time * 2)); ctx.stroke();
    // 圓木（滾子）
    const move = s.p * lv.lift * 100;
    ctx.fillStyle = '#9a6a3a'; for (let k = 0; k < 6; k++) { const lx = -480 + k * 70; ctx.beginPath(); ctx.arc(lx, -10, 9, 0, 7); ctx.fill(); }
    // 船
    const bow = -150 + move, stern = bow - 360, hullY = -16;
    ctx.fillStyle = '#7a4a26'; ctx.beginPath(); ctx.moveTo(stern - 30, hullY - 96); ctx.quadraticCurveTo(stern, hullY + 6, stern + 60, hullY); ctx.lineTo(bow - 40, hullY); ctx.quadraticCurveTo(bow + 6, hullY - 10, bow + 14, hullY - 84); ctx.lineTo(bow - 10, hullY - 74); ctx.lineTo(stern + 10, hullY - 74); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a3a1a'; ctx.fillRect(stern + 10, hullY - 78, bow - stern - 20, 8);
    ctx.fillStyle = '#c4473a'; ctx.fillRect(stern + 20, hullY - 50, bow - stern - 60, 10);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(bow - 24, hullY - 52, 9, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#1d2433'; ctx.beginPath(); ctx.arc(bow - 22, hullY - 52, 3.5, 0, 7); ctx.fill();
    // 桅杆、帆、船上的人和貨
    const mx = (stern + bow) / 2 - 20;
    ctx.fillStyle = '#5a3a1a'; ctx.fillRect(mx - 4, hullY - 300, 8, 226);
    ctx.fillStyle = '#f4efe2'; ctx.beginPath(); ctx.moveTo(mx - 110, hullY - 280); ctx.quadraticCurveTo(mx, hullY - 262, mx + 110, hullY - 280); ctx.lineTo(mx + 100, hullY - 140); ctx.quadraticCurveTo(mx, hullY - 128, mx - 100, hullY - 140); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c4473a'; for (const k of [-60, 0, 60]) ctx.fillRect(mx + k - 10, hullY - 274, 20, 138);
    for (let k = 0; k < 5; k++) { const ax = stern + 60 + k * 50; ctx.fillStyle = '#c2703a'; ctx.beginPath(); ctx.ellipse(ax, hullY - 90, 11, 16, 0, 0, 7); ctx.fill(); ctx.fillRect(ax - 4, hullY - 112, 8, 8); }
    for (let k = 0; k < 4; k++) { const px = stern + 80 + k * 70; ctx.fillStyle = '#ffd2a8'; ctx.beginPath(); ctx.arc(px + 22, hullY - 118, 9, 0, 7); ctx.fill(); ctx.fillStyle = ['#3f7fbf', '#7cc35e', '#e2a91a', '#ed9fba'][k]; ctx.fillRect(px + 14, hullY - 110, 16, 20); }
    // 滑輪組
    const h = clamp(n * 9 + 16, 30, 190), sheaves = Math.max(1, Math.ceil(n / 2));
    const mbx = bow + 34, fbx = POST_X;
    const snap = sg.stage === 'fail' && sg.result === 'snap';
    const creak = clamp(s.creak / M.CREAK_MAX, 0, 1);
    ctx.fillStyle = '#6b4a2e'; ctx.fillRect(POST_X + 14, PULL_Y - h / 2 - 30, 26, -PULL_Y + h / 2 + 30);
    ctx.fillStyle = '#4e3824'; ctx.fillRect(POST_X + 8, -12, 38, 12);
    ctx.strokeStyle = '#d8c39a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bow + 6, hullY - 70); ctx.lineTo(mbx - 14, PULL_Y); ctx.stroke();
    const rope = creak > 0 ? `rgb(${216 + 39 * creak},${195 - 120 * creak},${154 - 100 * creak})` : '#d8c39a';
    ctx.strokeStyle = rope; ctx.lineWidth = 2.4;
    for (let k = 0; k < n; k++) {
      const yy = PULL_Y - h / 2 + 6 + (k + 0.5) * ((h - 12) / n), wob = creak > 0 && !reduce ? Math.sin(time * 60 + k) * 2 * creak : 0;
      if (snap && k === Math.floor(n / 2)) { const mid = (mbx + fbx) / 2, fall = Math.min(60, sg.endT * 160); ctx.beginPath(); ctx.moveTo(mbx, yy); ctx.quadraticCurveTo(mid - 20, yy + fall, mid - 10, yy + fall * 1.3); ctx.moveTo(fbx, yy); ctx.quadraticCurveTo(mid + 20, yy + fall, mid + 10, yy + fall * 1.3); ctx.stroke(); continue; }
      ctx.beginPath(); ctx.moveTo(mbx, yy); ctx.quadraticCurveTo((mbx + fbx) / 2, yy + wob, fbx, yy); ctx.stroke();
    }
    block(mbx, PULL_Y, sheaves, h); block(fbx, PULL_Y, sheaves, h);
    // 拉繩子的阿基米德
    const strain = clamp(Math.max(s.strain / M.STRAIN_MAX, creak), 0, 1);
    const pulling = s.push && sg.stage === 'play';
    const hx = 330 + (pulling && !s.strain && !s.creak ? Math.sin(s.hand * 6) * 6 : 0);
    if (snap) kid(hx + 40, 0, { flat: true, hat: 'laurel', shirt: '#f4efe2' });
    else {
      ctx.strokeStyle = rope; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fbx + 10, PULL_Y + h / 2 - 10); ctx.quadraticCurveTo(fbx + 60, -50, hx - 14, -84); ctx.stroke();
      kid(hx, 0, { dir: -1, hat: 'laurel', shirt: '#f4efe2', lean: pulling ? -0.32 : -0.08, hands: [[hx - 16, -84], [hx - 24, -82]], strain, walk: pulling && !s.strain && !s.creak ? s.hand * 7 : undefined });
      if (pulling && !s.creak && !s.strain) { ctx.strokeStyle = '#d8c39a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx + 10, -84); for (let k = 0; k < 5; k++) ctx.lineTo(hx + 30 + k * 6, -70 + (k % 2) * 10); ctx.stroke(); }
    }
    // 國王和沙漏
    const frac = lv.T ? clamp(s.t / lv.T, 0, 1) : 0;
    king(470, 0, sg.stage === 'win' ? 'wow' : sg.stage === 'fail' && sg.result === 'slow' ? 'yawn' : 'hm');
    hourglass(530, -130, sg.stage === 'win' ? frac : sg.stage === 'fail' && sg.result === 'slow' ? 1 : frac);
    ctx.fillStyle = '#6b4a2e'; ctx.fillRect(512, -130, 36, 130);
    drawParts();
    label(T(`${n} 段繩子`, `${n} strand${n > 1 ? 's' : ''}`), (mbx + fbx) / 2, PULL_Y - h / 2 - 22, { size: 14, color: '#fff3d6' });
    if (cw >= 560) label(T('⛵ 要 240 公斤的力才拉得動', '⛵ needs 240 kg to move'), (mbx + fbx) / 2, PULL_Y - h / 2 - 58, { size: 13.5, color: '#ffe2b8' });
    if (sg.stage === 'win') label(T('國王：太神奇了！', 'King: Amazing!'), 470, -150, { size: 15, color: '#ffd34d' });
    if (sg.stage === 'fail' && sg.result === 'slow') label(T('國王：呵～欠～', 'King: Yaaawn…'), 470, -150, { size: 15, color: '#fff3d6' });
  }

  // ---------- 上面的儀表（螢幕座標） ----------
  function gauges() {
    screen();
    const lv = lvNow(), s = sg.s;
    const F = lv.kind === 'bike' ? M.pedalForce(s.g, s.x) : M.effort(lv, s.set);
    const timed = !!lv.T, small = cw < 560, h = clamp(ch * (small ? 0.24 : 0.32), 64, 180), x0 = 10, y0 = 54, w = timed ? (small ? 78 : 92) : (small ? 46 : 52);
    ctx.fillStyle = 'rgba(7,14,28,.74)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 52, 12); ctx.fill();
    const fmax = 90, by = y0 + 26, bw = small ? 18 : 24, bx = x0 + 12;
    ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, by, bw, h);
    const over = F > M.FMAX + 1e-9 || (lv.rope && F > lv.rope);
    ctx.fillStyle = over ? '#ff6b5a' : '#5be28a';
    const ff = Math.min(1, F / fmax); ctx.fillRect(bx, by + h - ff * h, bw, ff * h);
    const line = (v, col, txt) => { const yy = by + h - (v / fmax) * h; ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(bx - 4, yy); ctx.lineTo(bx + bw + 4, yy); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = col; ctx.font = "800 11px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(txt, bx + bw + 2, yy - 8); };
    line(M.FMAX, '#ffd34d', '💪');
    if (lv.rope) line(lv.rope, '#ff9f6b', '🪢');
    ctx.font = "800 15px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = over ? '#ff9a8a' : '#7dffa6'; ctx.fillText(`${Math.round(F)}`, bx + bw / 2, y0 + 13);
    ctx.font = "700 11.5px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = '#c6d3e0';
    ctx.fillText(small ? T('力', 'Force') : T('要出的力', 'Force'), bx + bw / 2, by + h + 14);
    if (timed) {
      const tx = x0 + (small ? 48 : 58), left = Math.max(0, lv.T - s.t), tf = left / lv.T;
      ctx.fillStyle = '#0b1626'; ctx.fillRect(tx, by, bw, h);
      ctx.fillStyle = tf > 0.3 ? '#94dfe1' : '#ff6b5a'; ctx.fillRect(tx, by + h - tf * h, bw, tf * h);
      ctx.font = "800 15px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = tf > 0.3 ? '#cfe9f1' : '#ff9a8a'; ctx.fillText(`${Math.ceil(left)}`, tx + bw / 2, y0 + 13);
      ctx.font = "700 11.5px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = '#c6d3e0'; ctx.fillText('⏱', tx + bw / 2, by + h + 14);
    }
    // 上方標題
    const lt = LEVEL_TEXT[lv.id];
    world();
    const mid = wx(cw / 2);
    label(`${lt.ico} ${T(`第 ${sg.lv + 1} 關：`, `Level ${sg.lv + 1}: `)}${L(cw < 440 ? lt.short : lt.name)}`, mid, wy(18), { size: cw < 440 ? 14 : 15 });
    const tight = cw < 440; // 手機：第二行縮短，不要碰到右上角的聲音按鈕
    const left = Math.max(0, Math.ceil(lv.T - s.t)), togo = fmt(Math.max(0, M.BIKE.L - s.x));
    label(tight
      ? (lv.T ? `${L(TIMER[lv.id]).split(' ')[0]} ${left}s` : T(`第 ${sg.tries} 次`, `Try ${sg.tries}`)) + (lv.kind === 'bike' ? ` · 🏁 ${togo}m` : '')
      : T(`第 ${sg.tries} 次`, `Try ${sg.tries}`) + (lv.T ? ` · ${L(TIMER[lv.id])} ${left}s` : '') + (lv.kind === 'bike' ? T(` · 還有 ${togo} 公尺`, ` · ${togo} m to go`) : ''), mid, wy(38), { size: 12.5, color: '#ffd9a8' });
    // 下方：省力就要多走路
    if (lv.kind !== 'bike' && sg.stage !== 'ready') {
      const moved = s.p * M.loadDist(lv, s.set);
      const what = lv.kind === 'lever' ? T('石頭升高', 'Rock rose') : lv.kind === 'ramp' ? T('箱子升高', 'Crate rose') : T('船移動', 'Ship moved');
      const up = lv.kind === 'ramp' ? s.p * lv.lift : moved;
      label(T(`✋ 手走了 ${fmt(s.hand, 2)} 公尺　${what} ${fmt(up, 2)} 公尺`, `✋ Hands moved ${fmt(s.hand, 2)} m · ${what} ${fmt(up, 2)} m`), mid, wy(cw < 360 ? 59 : ch - 36), { size: cw < 360 ? 10.5 : cw < 440 ? 11.5 : 13, color: '#fff3d6' }); // 很窄（iPhone SE）：移到上面，不要壓到槓桿下面的長度
    }
    if (lv.kind === 'bike') {
      const g = s.g, gx = cw - 14, gy = ch - 22;
      screen();
      for (let k = 1; k <= 5; k++) { const r = 6 + (6 - k) * 2.2, cx2 = gx - (5 - k) * 30 - 14; ctx.fillStyle = k === g ? '#ffd34d' : 'rgba(200,210,220,.45)'; ctx.beginPath(); ctx.arc(cx2, gy - 10, r, 0, 7); ctx.fill(); ctx.fillStyle = '#1d2433'; ctx.beginPath(); ctx.arc(cx2, gy - 10, 2.5, 0, 7); ctx.fill(); }
      ctx.font = "800 12px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'right'; ctx.fillStyle = '#fff3d6'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(8,20,36,.85)';
      const t2 = T(`輕 ← 檔位 ${g} → 重`, `easy ← gear ${g} → hard`); ctx.strokeText(t2, gx, gy - 38); ctx.fillText(t2, gx, gy - 38);
      world();
    }
    if (sg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🚀 開始！」', 'Press “🚀 Start!”'), mid, wy(Math.max(70, ch * 0.3)), { size: 19, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
  }
  function drawSite() {
    const lv = lvNow();
    if (lv.kind === 'lever') drawLever(); else if (lv.kind === 'ramp') drawRamp(); else if (lv.kind === 'bike') drawBike(); else drawShip();
    gauges();
  }

  // ---------- 力的偵探：畫畫 ----------
  function drawIce() {
    const s = det.ice;
    sky('#0e2a4a', '#2a5b86', '#a8d4ec');
    clouds([[-700, -250, 150], [200, -270, 120]], 6, 0.25);
    for (let k = 0; k < 40; k++) { const x = (k * 173) % 1200 - 100, y = -280 + ((k * 97 + time * 30) % 260); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#1c3d62'; ctx.beginPath(); ctx.moveTo(-400, 0); for (let x = -400; x <= 1500; x += 50) ctx.lineTo(x, -90 - 50 * Math.abs(Math.sin(x * 0.006)) - 20 * Math.sin(x * 0.02)); ctx.lineTo(1500, 0); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(880, -250, 26, 0, 7); ctx.fill(); ctx.fillStyle = '#0e2a4a'; ctx.beginPath(); ctx.arc(894, -258, 24, 0, 7); ctx.fill();
    for (let k = 0; k < 7; k++) { const hx = 130 + k * 120, hh = 30 + (k * 37) % 40; ctx.fillStyle = '#132f4f'; ctx.fillRect(hx, -hh, 60, hh); ctx.fillStyle = 'rgba(255,220,130,.85)'; ctx.fillRect(hx + 12, -hh + 10, 10, 8); ctx.fillRect(hx + 36, -hh + 10, 10, 8); }
    // 冰面
    const g = ctx.createLinearGradient(0, 0, 0, 80); g.addColorStop(0, '#dff6ff'); g.addColorStop(1, '#9fd6ee');
    ctx.fillStyle = g; ctx.fillRect(-2000, 0, 4000, 400);
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(k * 140 - 40, 18 + (k % 3) * 12); ctx.lineTo(k * 140 + 30, 14 + (k % 3) * 12); ctx.stroke(); }
    // 左邊的牆、右邊的雪堆
    ctx.fillStyle = '#a5523e'; ctx.fillRect(-120, -200, 120 + M.ICE.wallL * 100 - 20, 200);
    ctx.strokeStyle = '#7d3a2a'; ctx.lineWidth = 2; for (let y = -200; y < 0; y += 25) { ctx.beginPath(); ctx.moveTo(-120, y); ctx.lineTo(M.ICE.wallL * 100 - 20, y); ctx.stroke(); for (let x = -120 + ((y / 25) % 2 ? 0 : 25); x < M.ICE.wallL * 100 - 20; x += 50) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 25); ctx.stroke(); } }
    ctx.fillStyle = '#f4fbff'; ctx.beginPath(); ctx.moveTo(M.ICE.wallR * 100 + 20, 0); ctx.quadraticCurveTo(M.ICE.wallR * 100 + 40, -120, 1200, -150); ctx.lineTo(1200, 0); ctx.fill();
    // 旗子區
    const [z0, z1] = M.ICE.zone;
    ctx.fillStyle = M.inZone(s.x) ? 'rgba(90,230,140,.35)' : 'rgba(255,211,77,.25)'; ctx.fillRect(z0 * 100, 0, (z1 - z0) * 100, 26);
    ctx.setLineDash([6, 5]); ctx.strokeStyle = '#2f8a4a'; ctx.lineWidth = 2.5; ctx.strokeRect(z0 * 100, 0, (z1 - z0) * 100, 26); ctx.setLineDash([]);
    const fx = (z0 + z1) / 2 * 100; ctx.fillStyle = '#555'; ctx.fillRect(fx + 40, -150, 4, 150); ctx.fillStyle = '#e24b3b'; ctx.beginPath(); ctx.moveTo(fx + 44, -150); ctx.lineTo(fx + 90, -134 + Math.sin(time * 5) * 3); ctx.lineTo(fx + 44, -118); ctx.fill();
    // 停的位置預告（失敗一次才出現）
    if (det.hint && s.v !== 0) { const stop = clamp(M.iceStop(s), M.ICE.wallL, M.ICE.wallR) * 100; ctx.strokeStyle = 'rgba(255,150,60,.9)'; ctx.setLineDash([6, 5]); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(stop, -170); ctx.lineTo(stop, 6); ctx.stroke(); ctx.setLineDash([]); label(T('會停在這裡', 'Stops here'), stop, -182, { size: 12, color: '#ffc58a' }); }
    // 球
    for (const b of det.balls) { ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.arc(b.x, b.y, 9, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(b.x, b.y, 9, 0.6, 2.4); ctx.stroke(); }
    // 偵探和滑板
    const x = s.x * 100;
    ctx.fillStyle = '#3a6fb0'; rr(x - 32, -16, 64, 9, 4); ctx.fill(); ctx.fillStyle = '#23272f'; for (const k of [-20, 20]) { ctx.beginPath(); ctx.arc(x + k, -5, 6, 0, 7); ctx.fill(); }
    const pushT = det.wallT > 0;
    const won = det.iceEnd === 'win';
    kid(x, -16, { dir: pushT ? -1 : 1, hat: 'detective', shirt: '#7d5bd0', lean: pushT ? 0.3 : 0, hands: pushT ? [[x - 64, -78], [x - 64, -64]] : won ? [[x - 20, -150], [x + 20, -150]] : undefined });
    // 球袋
    for (let k = 0; k < s.balls; k++) { ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.arc(x - 12 + k * 8, -128 - (k % 2) * 6, 5, 0, 7); ctx.fill(); }
    // 作用力和反作用力的箭頭
    if (det.arrows > 0) {
      const a = clamp(det.arrows, 0, 1), d = det.arrowDir;
      const arrow = (x0, len, col, txt) => { ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, -96); ctx.lineTo(x0 + len, -96); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x0 + len + Math.sign(len) * 14, -96); ctx.lineTo(x0 + len, -106); ctx.lineTo(x0 + len, -86); ctx.fill(); label(txt, x0 + len / 2, -116, { size: 12.5, color: col }); };
      ctx.globalAlpha = a;
      arrow(x + d * 30, d * 70, '#ffd34d', det.arrowWall ? T('牆推你', 'Wall pushes you') : T('球推你', 'Ball pushes you'));
      arrow(x - d * 30, -d * 70, '#ff9f6b', det.arrowWall ? T('你推牆', 'You push wall') : T('你推球', 'You push ball'));
      ctx.globalAlpha = 1;
    }
    drawParts();
    label(T('🛹 冰上丟球：停在 🚩 旗子區', '🛹 Ice throw: stop in the 🚩 zone'), wx(cw / 2), wy(18), { size: 15 });
    label(T(`⚾ 還有 ${s.balls} 顆球`, `⚾ ${s.balls} ball${s.balls === 1 ? '' : 's'} left`), wx(cw / 2), wy(40), { size: 12.5, color: '#ffd9a8' });
    label(T('牆', 'Wall'), -60, -210, { size: 12.5, color: '#fff3d6' });
  }
  function snowshoe(x, y, scale = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    ctx.strokeStyle = '#8a5a2a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, 34, 10, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#d8c39a'; ctx.lineWidth = 1.5; for (let k = -24; k <= 24; k += 8) { ctx.beginPath(); ctx.moveTo(k, -8); ctx.lineTo(k + 6, 8); ctx.stroke(); }
    ctx.restore();
  }
  function drawSnow() {
    const w = det.walk, sh = det.shoe ? M.shoe(det.shoe) : null;
    sky('#9cc6e6', '#d8ecf8', '#ffffff');
    clouds([[-800, -230, 160], [100, -250, 140]], 8, 0.9);
    ctx.fillStyle = '#c8dcec'; ctx.beginPath(); ctx.moveTo(-400, -20); for (let x = -400; x <= 1200; x += 60) ctx.lineTo(x, -120 - 50 * Math.abs(Math.sin(x * 0.008)) - 18 * Math.sin(x * 0.03)); ctx.lineTo(1200, -20); ctx.fill();
    for (const tx of [-60, 120, 500, 680]) { ctx.fillStyle = '#4e7a5a'; ctx.beginPath(); ctx.moveTo(tx, -130); ctx.lineTo(tx - 30, -20); ctx.lineTo(tx + 30, -20); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(tx, -130); ctx.lineTo(tx - 12, -90); ctx.lineTo(tx + 12, -90); ctx.fill(); }
    // 小屋
    ctx.fillStyle = '#8a5a2a'; ctx.fillRect(780, -120, 130, 120); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(766, -116); ctx.lineTo(845, -176); ctx.lineTo(924, -116); ctx.fill();
    ctx.fillStyle = '#ffe08a'; ctx.fillRect(796, -90, 28, 24); ctx.fillStyle = '#5a3a1a'; ctx.fillRect(850, -64, 30, 64);
    if (Math.random() < 0.08) puff(890, -170, rnd(-6, 6), rnd(-40, -20), 'dust', rnd(6, 10), rnd(1.2, 2), '230,230,236');
    // 雪地後面
    ctx.fillStyle = '#eef6fc'; ctx.fillRect(-2000, -20, 4000, 22);
    // 腳印
    for (const p of w.prints) { ctx.fillStyle = `rgba(120,150,180,${clamp(p.d / 40, 0.15, 0.7)})`; ctx.beginPath(); ctx.ellipse(p.x, 6, p.r, 5, 0, 0, 7); ctx.fill(); }
    // 偵探（腳陷進雪裡）
    const x = 40 + (w.k + (w.on && !w.end ? w.phase : 0)) / M.SNOW.steps * 740;
    const gy = w.depth;
    if (w.end === 'win') kid(x, 0, { dir: 1, hat: 'detective', shirt: '#7d5bd0', hands: [[x - 20, -150], [x + 20, -150]] });
    else kid(x, gy, { dir: 1, hat: 'detective', shirt: '#7d5bd0', strain: w.end === 'stuck' ? 0.9 : 0, walk: w.on && !w.end ? (w.k + w.phase) * Math.PI : undefined, hands: w.end === 'stuck' ? [[x - 30, gy - 120], [x + 30, gy - 120]] : undefined });
    if (sh && sh.id === 'snowshoe' && w.end !== 'win') snowshoe(x + 4, gy - 2, 1);
    // 前面的雪（蓋住陷進去的腳）
    const g = ctx.createLinearGradient(0, 0, 0, 90); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d6e8f5');
    ctx.fillStyle = g; ctx.fillRect(-2000, 2, 4000, 400);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x, 3, 34, 7, 0, 0, 7); ctx.fill();
    drawParts();
    // 壓力
    if (sh) {
      const P = M.pressure(sh.area), ok = P <= M.SNOW.hold;
      label(T(`每平方公分要撐 ${fmt(P)} 公克`, `${fmt(P)} g on each cm²`), x, -170, { size: 13.5, color: ok ? '#2f8a4a' : '#c2410c', outline: 'rgba(255,255,255,.9)' });
      ctx.fillStyle = ok ? '#2f8a4a' : '#e24b3b'; const n = clamp(Math.round(Math.log2(P / 20) * 2), 1, 12);
      for (let k = 0; k < n; k++) { const ax = x - 22 + (k % 4) * 15, ay = -150 + Math.floor(k / 4) * 16; ctx.beginPath(); ctx.moveTo(ax, ay + 10); ctx.lineTo(ax - 4, ay + 2); ctx.lineTo(ax + 4, ay + 2); ctx.fill(); }
    }
    label(T('🥾 雪地走路：走到小屋', '🥾 Snow walk: reach the cabin'), wx(cw / 2), wy(18), { size: 15, outline: 'rgba(8,20,36,.75)' });
    label(T(`雪每平方公分撐 ${M.SNOW.hold} 公克 · 陷 ${M.SNOW.stuck} 公分卡住`, `Snow holds ${M.SNOW.hold} g/cm² · stuck at ${M.SNOW.stuck} cm`), wx(cw / 2), wy(40), { size: 12, color: '#fff3d6', outline: 'rgba(8,20,36,.75)' });
    if (w.depth > 4) label(T(`陷了 ${fmt(w.depth)} 公分`, `${fmt(w.depth)} cm deep`), x + 60, 30, { size: 13, color: '#c2410c', outline: 'rgba(255,255,255,.9)', align: 'left' });
  }
  function drawKnife() {
    const k = det.knife;
    sky('#f6d6a8', '#f2c48c', '#e8b070');
    ctx.fillStyle = '#f8ecd8'; ctx.fillRect(-2000, -400, 4000, 260); ctx.fillStyle = '#e0cfb2'; for (let x = -400; x < 400; x += 60) ctx.fillRect(x, -400, 2, 260);
    ctx.fillStyle = '#9a6a3a'; ctx.fillRect(-2000, -20, 4000, 400); ctx.fillStyle = '#b77d44'; ctx.fillRect(-2000, -20, 4000, 10);
    // 磨刀石
    ctx.fillStyle = '#6f7682'; rr(-290, -44, 230, 30, 6); ctx.fill(); ctx.fillStyle = '#8d949e'; rr(-290, -44, 230, 8, 4); ctx.fill();
    ctx.fillStyle = 'rgba(160,210,255,.5)'; ctx.fillRect(-270, -46, 190, 3);
    label(T('磨刀石：來回拖', 'Whetstone: drag back and forth'), -175, 4, { size: 12.5, color: '#fff3d6' });
    // 砧板和紅蘿蔔
    ctx.fillStyle = '#d8b07a'; rr(40, -40, 270, 22, 6); ctx.fill();
    const split = k.split, cx = 170;
    const carrot = (x0, x1, dx, rot) => { ctx.save(); ctx.translate(dx, 0); ctx.rotate(rot); ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.moveTo(x0, -70); ctx.lineTo(x1, -66); ctx.lineTo(x1, -46); ctx.lineTo(x0, -42); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#d9661a'; ctx.lineWidth = 1.5; for (let x = x0 + 14; x < x1; x += 22) { ctx.beginPath(); ctx.moveTo(x, -66); ctx.lineTo(x + 5, -60); ctx.stroke(); } ctx.restore(); };
    carrot(70, cx, -split * 26, -split * 0.08);
    carrot(cx, 290, split * 26, split * 0.08);
    ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.moveTo(290 + split * 26, -66); ctx.lineTo(310 + split * 26, -56); ctx.lineTo(290 + split * 26, -46); ctx.fill();
    ctx.fillStyle = '#5fa04a'; for (const a of [-0.5, 0, 0.5]) { ctx.save(); ctx.translate(70 - split * 26, -56); ctx.rotate(a + Math.PI); ctx.beginPath(); ctx.ellipse(18, 0, 18, 5, 0, 0, 7); ctx.fill(); ctx.restore(); }
    // 刀：磨的時候在磨刀石上，切的時候在紅蘿蔔上
    const onBoard = k.holding || k.end || k.y > 0;
    const kx = onBoard ? cx : -175 + k.off, ky = onBoard ? -70 - 60 * (1 - k.y) : -46;
    ctx.save(); ctx.translate(kx, ky);
    if (!onBoard) ctx.rotate(-0.25);
    const thick = 2 + k.w * 3;
    ctx.fillStyle = '#d6dde6'; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(60, 0); ctx.lineTo(70, -46); ctx.lineTo(-70, -46); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#eef2f6'; ctx.fillRect(-70, -6 - thick * 0.4, 130, thick * 0.4 + 2);
    ctx.strokeStyle = '#8d949e'; ctx.lineWidth = 1; ctx.strokeRect(-70, -46, 130, 46);
    ctx.fillStyle = '#4e3824'; rr(60, -40, 80, 22, 8); ctx.fill(); ctx.fillStyle = '#c9cfd8'; for (const r of [80, 110]) { ctx.beginPath(); ctx.arc(r, -29, 3, 0, 7); ctx.fill(); }
    ctx.restore();
    if (!onBoard && det.swipe) for (let i = 0; i < 2; i++) if (Math.random() < 0.4) puff(kx + rnd(-50, 50), -46, rnd(-40, 40), rnd(-90, -40), 'spark', rnd(1.5, 2.5), rnd(0.2, 0.4));
    // 放大鏡：刀口的切面（楔子）
    const mx = -200, my = -150, R = 62;
    ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.arc(mx, my, R, 0, 7); ctx.fill();
    ctx.strokeStyle = '#4e3824'; ctx.lineWidth = 6; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.arc(mx, my, R - 3, 0, 7); ctx.clip();
    const tip = k.w * 9;
    ctx.fillStyle = '#9aa3ae'; ctx.beginPath(); ctx.moveTo(mx - 34, my - 60); ctx.lineTo(mx + 34, my - 60); ctx.lineTo(mx + tip / 2, my + 30); ctx.lineTo(mx - tip / 2, my + 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff6b5a'; ctx.fillRect(mx - tip / 2 - 1, my + 30, tip + 2, 4);
    ctx.restore();
    ctx.strokeStyle = '#4e3824'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(mx + R * 0.7, my + R * 0.7); ctx.lineTo(mx + R * 1.1, my + R * 1.1); ctx.stroke();
    label(T(`刀口 ${fmt(k.w, 1)} 公釐`, `Edge ${fmt(k.w, 1)} mm`), mx, my + R + 16, { size: 13, color: '#1d2433', outline: 'rgba(255,255,255,.9)' });
    drawParts();
    // 壓力表
    const P = M.knifeP(k.w, k.F), Pmax = 30;
    screen();
    const bx = cw - 44, by = 74, bh = clamp(ch * 0.36, 80, 190);
    ctx.fillStyle = 'rgba(7,14,28,.74)'; ctx.beginPath(); ctx.roundRect(bx - 12, by - 8, 48, bh + 42, 12); ctx.fill();
    ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, by + 14, 24, bh - 10);
    const pf = Math.min(1, P / Pmax); ctx.fillStyle = P >= M.KNIFE.need ? '#5be28a' : '#ffc34d'; ctx.fillRect(bx, by + 14 + (bh - 10) * (1 - pf), 24, (bh - 10) * pf);
    const ny = by + 14 + (bh - 10) * (1 - M.KNIFE.need / Pmax); ctx.strokeStyle = '#ff6b5a'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(bx - 4, ny); ctx.lineTo(bx + 28, ny); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = "800 14px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(fmt(P, 1), bx + 12, by + 4);
    ctx.font = "700 11px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = '#c6d3e0'; ctx.fillText(T('壓力', 'Press.'), bx + 12, by + bh + 20);
    world();
    label(T('🔪 磨刀切菜：切斷紅蘿蔔', '🔪 Sharp knife: slice the carrot'), wx(cw / 2), wy(18), { size: 15 });
    label(T(`手最多壓 ${M.KNIFE.F} 公斤 · 壓力 ${M.KNIFE.need} 才切得斷`, `Hand: up to ${M.KNIFE.F} kg · cutting needs ${M.KNIFE.need}`), wx(cw / 2), wy(40), { size: 12, color: '#fff3d6' });
  }
  function drawDetective() { if (det.cs === 'ice') drawIce(); else if (det.cs === 'snow') drawSnow(); else drawKnife(); }

  // ---------- 玩法一：大力士工地 ----------
  const DT = 1 / 120;
  const REC_OF = { lever: 'lever', ramp: 'ramp', bike: 'gear', ship: 'ship' };
  let tickT = 0;
  function resetLevel() {
    Object.assign(sg, { s: M.start(sg.lv), stage: 'ready', result: null, demo: false, auto: false, endT: 0, acc: 0, stars: 0, crank: 0, demoT: 0, push: false });
    sg.held = { btn: false, cv: false, key: false }; sg.drag = false; parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || sg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); sg.lv = i; sg.tries = 1; sg.fails = 0; sg.showRec = null; resetLevel(); pop(560, 0.1); renderPanel();
  }
  function startLevel(demo = false) {
    if (sg.stage === 'play') return;
    ac(); if (sg.stage !== 'ready') resetLevel();
    sg.demo = !!demo; sg.stage = 'play'; sg.showRec = null;
    tone('sine', 300, 700, 0.35, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (sg.stage === 'play') return; sg.tries++; resetLevel(); startLevel(); }
  function demo() { if (sg.stage === 'play') return; resetLevel(); startLevel(true); }
  function adjust(dir) {
    if ((sg.stage !== 'play' && sg.stage !== 'ready') || sg.demo) return;
    const lv = lvNow(); ac();
    if (lv.kind === 'bike') {
      const n = M.shift(sg.s, dir);
      if (n.g !== sg.s.g) { sg.s = n; tone('square', 1400, 900, 0.05, 0.05); tone('square', 900, 700, 0.05, 0.04, 0.05); } else tone('sine', 200, 160, 0.1, 0.06);
    } else {
      const n = M.adjust(sg.s, lv, dir);
      if (n.set !== sg.s.set) { sg.s = n; pop(500 + n.set * 20, 0.06); } else tone('sine', 200, 160, 0.1, 0.06);
    }
    updateSite(true);
  }
  function setFromPointer(px) {
    const lv = lvNow(), x = wx(px);
    if (lv.kind === 'lever') { const dx = (x - TIP_X) / 100; sg.s = M.setTo(sg.s, lv, Math.sqrt(dx * dx + lv.H * lv.H)); }
    else if (lv.kind === 'ramp') { const run = Math.max(0, (RAMP_X - x) / 100); sg.s = M.setTo(sg.s, lv, Math.sqrt(run * run + 1)); }
    updateSite(true);
  }
  function handleAt(px, py) {
    const lv = lvNow(); if (!M.canAdjust(sg.s)) return false;
    let hx, hy;
    if (lv.kind === 'lever') { const g = leverGeom(sg.s, lv); hx = g.piv[0]; hy = -lv.H * 50; }
    else if (lv.kind === 'ramp') { hx = RAMP_X - rampRun(sg.s.set); hy = -12; }
    else return false;
    return Math.hypot(sx(hx) - px, sy(hy) - py) < Math.max(44, 56 * cam.s);
  }
  function finish(r) {
    const lv = lvNow(); sg.result = r; sg.endT = 0; sg.push = false;
    sg.held = { btn: false, cv: false, key: false }; sg.drag = false; sg.fresh = null;
    if (r === 'ok') {
      sg.stage = 'win'; sg.stars = M.stars(lv, sg.s);
      const at = lv.kind === 'lever' ? [-150, -120] : lv.kind === 'ramp' ? [100, -220] : lv.kind === 'bike' ? [sg.s.x * 100, ROAD_Y(sg.s.x) - 160] : [100, -220];
      confetti(at[0], at[1]); ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1320, 0.1), 480);
      floatText(T('過關！', 'Cleared!'), at[0], at[1]);
      if (lv.kind === 'lever') setTimeout(() => { tone('sine', 900, 1300, 0.18, 0.08); tone('sine', 1300, 800, 0.25, 0.08, 0.18); }, 300);
      if (!sg.demo) {
        if (!cleared.includes(sg.lv)) { cleared.push(sg.lv); save('kidsci-machinist-levels', cleared); }
        if ((best[sg.lv] || 0) < sg.stars) { best[sg.lv] = sg.stars; save('kidsci-machinist-stars', best); }
        unlock(REC_OF[lv.id]);
      }
    } else {
      sg.stage = 'fail'; sg.fails++;
      if (r === 'heavy') { boom(0.35); if (!reduce) shake = 0.35; const p = lv.kind === 'lever' ? [leverGeom(sg.s, lv).end[0] + 40, 0] : lv.kind === 'ramp' ? rampPos(sg.s, sg.s.p * sg.s.set) : lv.kind === 'bike' ? [sg.s.x * 100, ROAD_Y(sg.s.x)] : [360, 0]; dust(p[0], p[1], 22); tone('sine', 400, 120, 0.6, 0.12); }
      if (r === 'slow') { if (lv.kind === 'ramp') { tone('square', 330, 330, 0.18, 0.08); tone('square', 330, 330, 0.25, 0.08, 0.28); } else if (lv.kind === 'bike') burst('lowpass', 3000, 1200, 2.4, 0.25); else { tone('sine', 300, 150, 0.8, 0.1); } }
      if (r === 'snap') { tone('sawtooth', 700, 70, 0.5, 0.14); boom(0.4); if (!reduce) shake = 0.4; dust(-60, -10, 26, 120); }
      if (!sg.demo) unlock('fail');
    }
    renderPanel();
  }
  function stepSite(dt) {
    stepParts(dt);
    const lv = lvNow();
    if (sg.stage === 'play') {
      let inp;
      if (sg.demo || sg.auto) {
        if (lv.kind === 'bike') { const g = M.bikeGear(sg.s.x); if (g !== sg.s.g) { sg.s = { ...sg.s, g }; tone('square', 1400, 900, 0.05, 0.04); } inp = { pedal: true }; }
        else {
          const target = M.bestSet(lv);
          if (Math.abs(sg.s.set - target) > 1e-6 && M.canAdjust(sg.s)) { sg.demoT -= dt; if (sg.demoT <= 0) { sg.demoT = 0.07; sg.s = M.adjust(sg.s, lv, Math.sign(target - sg.s.set)); pop(900, 0.04); } inp = { push: false }; }
          else inp = { push: true };
        }
      } else { const h = sg.held.btn || sg.held.cv || sg.held.key; inp = lv.kind === 'bike' ? { pedal: h } : { push: h }; }
      sg.push = !!(inp.push || inp.pedal);
      sg.acc += dt;
      while (sg.acc >= DT && sg.stage === 'play') {
        sg.acc -= DT;
        const [n, r] = M.step(sg.s, inp, DT, lv); sg.s = n;
        if (r) { finish(r); break; }
      }
      if (sg.stage === 'play') {
        const s = sg.s;
        tickT -= dt;
        if (lv.kind === 'bike') {
          sg.crank += (s.strain > 0 && sg.push ? Math.sin(time * 30) * 0.02 : (s.v / M.bikeSpeed(s.g)) * 7 * dt);
          if (s.strain > 0 && tickT <= 0) { tickT = 0.3; tone('triangle', 120, 90, 0.2, 0.08); }
        } else if (sg.push) {
          if (s.creak > 0 && tickT <= 0) { tickT = 0.12; burst('bandpass', 1400 + rnd(600), 800, 0.1, 0.12, 0, 6); }
          else if (s.strain > 0 && tickT <= 0) { tickT = 0.3; tone('triangle', 130, 95, 0.22, 0.09); }
          else if (!s.strain && !s.creak && tickT <= 0) { tickT = lv.kind === 'pulley' ? 0.16 : 0.22; tone('triangle', 240 + s.p * 200, 200 + s.p * 200, 0.07, 0.035); }
        }
        if (lv.kind === 'ramp' && s.back > 0.2 && tickT <= 0) { tickT = 0.12; burst('lowpass', 500, 200, 0.12, 0.08); }
      }
    } else if (sg.stage === 'win' || sg.stage === 'fail') {
      sg.endT += dt;
      if (sg.stage === 'win' && lv.kind === 'bike') sg.crank += dt * 3;
    }
    updateSite();
  }

  // ---------- 玩法二：力的偵探 ----------
  det.hint = false; det.arrowWall = false;
  const held2 = { walk: false, cut: false };
  function setCase(id) { if (!CASES[id] || det.cs === id) return; ac(); det.cs = id; parts.length = 0; held2.walk = held2.cut = false; pop(600, 0.08); renderPanel(); }
  function resetIce() { det.ice = M.iceStart(); det.iceEnd = null; det.balls = []; det.arrows = 0; renderPanel(); }
  function iceAct(kind, dir = 0) {
    if (det.iceEnd) return; ac();
    const s = det.ice;
    if (kind === 'wall') {
      if (s.x > M.ICE.wallReach) { tone('sine', 220, 180, 0.12, 0.06); det.note = 'far'; updateDet(true); return; }
      det.ice = M.pushWall(s); det.wallT = 0.45; det.arrows = 1.6; det.arrowDir = 1; det.arrowWall = true;
      tone('triangle', 160, 90, 0.2, 0.14); dust(M.ICE.wallL * 100, -10, 8, 10);
    } else {
      if (s.balls <= 0) { tone('sine', 220, 180, 0.12, 0.06); return; }
      det.ice = M.throwBall(s, dir); det.arrows = 1.6; det.arrowDir = -dir; det.arrowWall = false;
      det.balls.push({ x: s.x * 100 + dir * 24, y: -70, vx: dir * 620 + det.ice.v * 100, vy: -160, t: 0 });
      burst('bandpass', 1400, 600, 0.18, 0.12, 0, 1.5); pop(420, 0.08);
    }
    det.note = ''; renderPanel();
  }
  function stepIce(dt) {
    det.arrows = Math.max(0, det.arrows - dt); det.wallT = Math.max(0, det.wallT - dt);
    for (let i = det.balls.length - 1; i >= 0; i--) {
      const b = det.balls[i]; b.t += dt; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y > -9) { b.y = -9; b.vy *= -0.4; b.vx *= 0.85; }
      if (b.t > 3 || b.x < -100 || b.x > 1100) det.balls.splice(i, 1);
    }
    if (det.iceEnd) return;
    const [n, bonk] = M.stepIce(det.ice, dt); det.ice = n;
    if (bonk) { tone('triangle', 140, 80, 0.2, 0.12); if (!reduce) shake = 0.2; }
    const r = M.iceResult(n);
    if (r) {
      det.iceEnd = r;
      if (r === 'win') solveCase('ice', 'newton');
      else { det.hint = true; tone('sine', 400, 200, 0.5, 0.1); renderPanel(); }
    }
  }
  function pickShoe(id) { if (!M.shoe(id) || (det.walk.on && !det.walk.end)) return; ac(); det.shoe = id; resetWalk(false); pop(640, 0.08); renderPanel(); }
  function resetWalk(rerender = true) { det.walk = { k: 0, phase: 0, depth: 2, on: false, end: null, prints: [] }; held2.walk = false; parts.length = 0; if (rerender) renderPanel(); }
  function stepSnow(dt) {
    const w = det.walk;
    if (!det.shoe || w.end) { w.on = false; return; }
    if (!held2.walk) { w.on = false; return; }
    w.on = true; w.phase += dt / 0.42;
    if (w.phase >= 1) {
      w.phase = 0; w.k++;
      const area = M.shoe(det.shoe).area, x = 40 + w.k / M.SNOW.steps * 740;
      w.depth += M.sinkPerStep(area);
      w.prints.push({ x: x - 10, d: w.depth, r: clamp(Math.sqrt(area) * 0.9, 6, 34) });
      burst('lowpass', 900, 300, 0.14, 0.12, 0, 1); for (let i = 0; i < 6; i++) puff(x + rnd(-14, 14), 0, rnd(-60, 60), rnd(-160, -60), 'snow', rnd(2, 4), rnd(0.4, 0.8));
      if (w.depth >= M.SNOW.stuck) { w.depth = M.SNOW.stuck; w.end = 'stuck'; held2.walk = false; tone('sine', 500, 140, 0.6, 0.12); boom(0.2); renderPanel(); }
      else if (w.k >= M.SNOW.steps) { w.end = 'win'; held2.walk = false; solveCase('snow', 'snow'); }
    }
  }
  function hone() {
    const k = det.knife; if (k.end === 'cut' || k.holding) return; ac();
    const before = k.w; k.w = M.sharpen(k.w); k.strokes++; k.note = '';
    burst('highpass', 3200, 1800, 0.12, 0.1, 0, 2);
    for (let i = 0; i < 5; i++) puff(-175 + k.off + rnd(-50, 50), -46, rnd(-40, 40), rnd(-90, -40), 'spark', rnd(1.5, 2.5), rnd(0.2, 0.4));
    if (k.w === before) tone('sine', 300, 260, 0.1, 0.05);
    updateDet(true);
  }
  function resetKnife() { det.knife = { w: M.KNIFE.w0, F: 0, holding: false, end: null, y: 0, held: 0, strokes: 0, off: 0, split: 0, note: '' }; held2.cut = false; parts.length = 0; renderPanel(); }
  function stepKnife(dt) {
    const k = det.knife;
    if (k.end === 'cut') { k.split = Math.min(1, k.split + dt * 3); k.y = Math.max(0, k.y - dt * 2); return; }
    if (held2.cut) {
      k.holding = true; k.y = Math.min(1, k.y + dt * 5);
      if (k.y >= 1) {
        k.F = Math.min(M.KNIFE.F, k.F + (M.KNIFE.F / M.KNIFE.ramp) * dt);
        if (M.knifeP(k.w, k.F) >= M.KNIFE.need) {
          k.end = 'cut'; held2.cut = false; k.holding = false;
          tone('square', 180, 60, 0.12, 0.16); burst('highpass', 2400, 900, 0.15, 0.2);
          for (let i = 0; i < 16; i++) puff(170 + rnd(-10, 10), -56, rnd(-160, 160), rnd(-260, -80), 'chip', rnd(2, 4), rnd(0.6, 1.1), i % 3 ? '#ff8a2a' : '#ffd0a0');
          solveCase('knife', 'wedge'); return;
        }
        if (k.F >= M.KNIFE.F) { k.held += dt; if (k.held > 0.45 && k.note !== 'dull') { k.note = 'dull'; tone('triangle', 260, 140, 0.25, 0.12); updateDet(true); } }
      }
    } else { k.holding = false; k.F = Math.max(0, k.F - dt * 40); k.y = Math.max(0, k.y - dt * 4); k.held = 0; }
  }
  function solveCase(id, rec) {
    const first = !solved[id];
    if (first) { solved[id] = true; save('kidsci-machinist-cases', solved); }
    sg.fresh = null; unlock(rec);
    confetti(det.cs === 'ice' ? det.ice.x * 100 : det.cs === 'snow' ? 700 : 170, -160);
    ding(); setTimeout(() => ding(), 220);
    floatText(T('破案！', 'Case solved!'), det.cs === 'ice' ? 500 : det.cs === 'snow' ? 420 : 0, -150);
    if (Object.keys(CASES).every((c) => solved[c]) && first) { setTimeout(() => { boom(0.25); confetti(det.cs === 'ice' ? 500 : 0, -220, 120); }, 500); }
    renderPanel();
  }
  function stepDet(dt) {
    stepParts(dt);
    if (det.cs === 'ice') stepIce(dt); else if (det.cs === 'snow') stepSnow(dt); else stepKnife(dt);
    updateDet();
  }

  // ---------- 隊長說的話 ----------
  function siteTalk() {
    const lv = lvNow(), s = sg.s, k = lv.kind;
    if (sg.stage === 'ready') return L(READY[lv.id]) + (sg.fails && k !== 'bike' ? T(' 看左上角：<b>要出的力</b>要在黃色的 💪 線下面。', ' Look top left: the <b>force</b> bar must stay under the yellow 💪 line.') : '');
    if (sg.stage === 'win') {
      if (sg.demo) return T('看到了嗎？先把機器調到<b>剛好推得動</b>，再一口氣用力。<b>換你試試看！</b>', 'See? First set the machine so it is <b>just light enough</b>, then push all the way. <b>Your turn!</b>');
      if (k === 'pulley') { const F = M.effort(lv, s.set); return L(WIN.ship) + T(` ${s.set} 段繩子一起分擔，你只出 <b>${fmt(F, 1)} 公斤</b>的力，卻拉了 <b>${fmt(s.hand, 1)} 公尺</b>的繩子，船才動 2 公尺。`, ` ${s.set} strands share the load, so you pull with only <b>${fmt(F, 1)} kg</b>, but you hauled <b>${fmt(s.hand, 1)} m</b> of rope to move the ship 2 m.`); }
      return L(WIN[lv.id]);
    }
    if (sg.stage === 'fail') {
      const r = sg.result, f = FAIL[r] && FAIL[r][lv.id], x = FIX[r] && FIX[r][lv.id];
      return `${f ? L(f) : ''} ${x ? L(x) : ''}${sg.fresh === 'fail' ? T(' 你拿到一張<b>紀錄卡</b>！', ' You got a <b>record card</b>!') : ''}`;
    }
    if (sg.demo) return k === 'bike' ? T('看隊長：<b>上坡前換輕檔、平路換重檔</b>，一直踩。', 'Watch the Captain: <b>easy gear before hills, hard gear on the flat</b>, and keep pedalling.') : T('看隊長：先調機器，讓<b>要出的力</b>剛好在 💪 線下面，再一直用力。', 'Watch the Captain: first set the machine so the <b>force</b> sits just under the 💪 line, then keep pushing.');
    if (k === 'bike') {
      if (s.strain > 0) return T('<b>好重，踩不動了！快換輕檔 ◀</b>', '<b>Too heavy to pedal! Shift to an easier gear ◀</b>');
      if (s.v < -0.1) return T('<b>在往後滑！</b>換輕檔再踩。', '<b>You are rolling backwards!</b> Shift easier and pedal.');
      const here = M.terrain(s.x), ahead = M.terrain(s.x + 7);
      if (here === 'flat' && ahead !== 'flat' && M.pedalForce(s.g, s.x + 7) > M.FMAX) return ahead === 'steep' ? T('前面是<b>陡坡</b>！先換<b>輕檔 ◀</b>。', 'A <b>steep hill</b> is coming! Shift to an <b>easier gear ◀</b> first.') : T('前面是<b>緩坡</b>！換輕一點的檔 ◀。', 'A <b>gentle hill</b> is coming! Shift a bit easier ◀.');
      if (here === 'flat' && s.g < 4 && s.x > 1) return T('平路好輕鬆，換<b>重檔 ▶</b>騎快一點！', 'The flat is easy. Shift to a <b>harder gear ▶</b> and go faster!');
      if (here !== 'flat') return T('上坡了，<b>踩穩</b>！輕檔雖然慢，但踩得動。', 'Uphill! <b>Keep pedalling.</b> An easy gear is slow but you can turn it.');
      if (!sg.push) return T('<b>按住 🚴 踩踏板</b>出發！', '<b>Hold 🚴 Pedal</b> to go!');
      return T('加油！小貓在籃子裡看著你。', 'Go go go! The kitten is watching from the basket.');
    }
    if (s.creak > 0) return T('<b>繩子吱吱叫，快斷了！</b>快放手，加滑輪！', '<b>The rope is creaking, it is about to snap!</b> Let go and add pulleys!');
    if (s.strain > 0) return T('<b>好重！推不動！快放手</b>。', '<b>Too heavy! It will not move! Let go!</b>') + ' ' + L(FIX.heavy[lv.id]);
    if (k === 'ramp' && s.back > 0) return T('<b>箱子滑下去了！</b>推的時候不要放手。', '<b>The crate is sliding back!</b> Do not let go while pushing.');
    if (s.p > 0) {
      if (k === 'lever') return T(`手走了 <b>${fmt(s.hand, 2)} 公尺</b>，石頭才升高 <b>${fmt(s.p * lv.lift, 2)} 公尺</b>。省了力，就要多走路！`, `Your hands moved <b>${fmt(s.hand, 2)} m</b> but the rock rose only <b>${fmt(s.p * lv.lift, 2)} m</b>. Less force means more distance!`);
      if (k === 'ramp') return T(`沿著斜坡推了 <b>${fmt(s.hand, 1)} 公尺</b>，箱子才升高 <b>${fmt(s.p * lv.lift, 2)} 公尺</b>。不要停！`, `You pushed <b>${fmt(s.hand, 1)} m</b> along the ramp and the crate rose only <b>${fmt(s.p * lv.lift, 2)} m</b>. Keep going!`);
      return T(`你拉了 <b>${fmt(s.hand, 1)} 公尺</b>的繩子，船才動了 <b>${fmt(s.p * lv.lift, 2)} 公尺</b>。`, `You have pulled <b>${fmt(s.hand, 1)} m</b> of rope and the ship has moved <b>${fmt(s.p * lv.lift, 2)} m</b>.`);
    }
    const F = M.effort(lv, s.set);
    if (lv.rope && F > lv.rope) return T(`現在每段繩子要撐 <b>${fmt(F)} 公斤</b>，可是繩子只撐得住 20！按 <b>＋ 滑輪</b>。`, `Right now each strand must hold <b>${fmt(F)} kg</b>, but the rope only holds 20! Press <b>+ Pulley</b>.`);
    if (F > M.FMAX + 1e-9) return T(`現在要出 <b>${fmt(F)} 公斤</b>的力，你只有 30。`, `Right now it takes <b>${fmt(F)} kg</b> of force, and you only have 30.`) + ' ' + (k === 'lever' ? T('<b>把支點拖近石頭</b>試試看。', '<b>Drag the fulcrum towards the rock.</b>') : k === 'ramp' ? T('<b>把斜坡的腳往左拖</b>。', '<b>Drag the ramp’s foot to the left.</b>') : '');
    return T(`只要出 <b>${fmt(F, F < 10 ? 1 : 0)} 公斤</b>，你推得動！<b>按住 💪 用力</b>${lv.T ? '，快！' : '。'}`, `Only <b>${fmt(F, F < 10 ? 1 : 0)} kg</b> needed, you can do it! <b>Hold 💪 Push</b>${lv.T ? ', hurry!' : '.'}`);
  }
  function detTalk() {
    if (det.cs === 'ice') {
      const s = det.ice;
      if (det.iceEnd === 'win') return T('<b>停在旗子上了！</b>你把球往後推，球也把你往前推——一樣大、方向相反。火箭往下噴氣，氣也把火箭往上推，就是這個道理！', '<b>You stopped on the flag!</b> You pushed the ball one way and the ball pushed you the other way, just as hard. A rocket pushes gas down and the gas pushes the rocket up. Same idea!');
      if (det.iceEnd === 'stuck') return T('<b>沒球了，停在半路……</b>按「再滑一次」。這次看<b>橘色虛線</b>：它告訴你會停在哪裡。', '<b>Out of balls and stuck halfway…</b> Press “Slide again”. This time watch the <b>orange dashed line</b>: it shows where you will stop.');
      if (det.note === 'far') return T('離牆太遠，<b>推不到牆</b>了！用丟球吧。', 'Too far from the wall to <b>push it</b>! Throw a ball instead.');
      if (!s.moved) return T('偵探站在滑溜溜的冰上，要滑到 <b>🚩 旗子區</b>再<b>停下來</b>。先 <b>✋ 推牆</b>：你推牆，牆也推你！還有 4 顆球：往一邊丟，你就往另一邊滑。', 'The detective is on slippery ice and must slide to the <b>🚩 zone</b> and <b>stop</b> there. First <b>✋ push the wall</b>: you push the wall and the wall pushes you! You also have 4 balls: throw one way and you slide the other way.');
      if (s.v !== 0) {
        const stop = M.iceStop(s), [z0, z1] = M.ICE.zone;
        if (s.v > 0 && stop > z1) return T('照這個速度會<b>滑過頭</b>！往前丟球 <b>⚾▶</b> 可以煞車。', 'At this speed you will <b>overshoot</b>! Throw a ball forward <b>⚾▶</b> to brake.');
        if (s.v > 0 && stop < z0) return T('會停在旗子<b>前面</b>。往後丟球 <b>◀⚾</b>，再推自己一把！', 'You will stop <b>short</b> of the flag. Throw a ball backwards <b>◀⚾</b> to push yourself on!');
        if (s.v < 0) return T('在往回滑了！往後丟……不對，<b>往左邊滑就往左丟球 ◀⚾</b>才會往右喔。', 'You are sliding back! To go right, <b>throw a ball to the left ◀⚾</b>.');
        return T('<b>很好，慢慢停……</b>', '<b>Nice, slowing down…</b>');
      }
      if (s.x <= M.ICE.wallReach) return T('<b>✋ 推牆</b>出發！你推牆，牆也推你。', '<b>✋ Push the wall</b> to set off! You push the wall and it pushes you back.');
      return T('停住了，還沒到。<b>丟球</b>推自己一把！', 'You stopped but are not there yet. <b>Throw a ball</b> to push yourself!');
    }
    if (det.cs === 'snow') {
      const w = det.walk, id = det.shoe;
      if (!id) return T('偵探要走過<b>深深的雪地</b>到小屋。你和背包一共 <b>35 公斤</b>。先選一雙鞋，再<b>按住 🚶 走路</b>。', 'The detective must cross <b>deep snow</b> to the cabin. You and your backpack weigh <b>35 kg</b>. Pick something for your feet, then <b>hold 🚶 Walk</b>.');
      const P = fmt(M.pressure(M.shoe(id).area)), A = fmt(M.shoe(id).area);
      if (w.end === 'win') return T(`<b>走過去了！</b>雪鞋把 35 公斤分散到 ${A} 平方公分，每平方公分只要撐 ${P} 公克，比雪撐得住的 45 公克還少。`, `<b>You made it!</b> Snowshoes spread 35 kg over ${A} cm², so each cm² holds only ${P} g, less than the 45 g the snow can take.`);
      if (w.end === 'stuck') {
        if (id === 'toe') return T(`<b>噗通！一步就陷進去了！</b>腳尖只有 ${A} 平方公分，每平方公分要撐 ${P} 公克，雪完全撐不住。`, `<b>Plop! Stuck on the first step!</b> A tiptoe is only ${A} cm², so each cm² must hold ${P} g. The snow cannot take it.`);
        return T(`<b>走了 ${w.k} 步就卡住了……</b>每平方公分要撐 ${P} 公克，比雪撐得住的 45 公克多，每一步都越陷越深。<b>換一雙面積更大的！</b>`, `<b>Stuck after ${w.k} steps…</b> Each cm² must hold ${P} g, more than the snow’s 45 g, so every step sinks deeper. <b>Try something with a bigger area!</b>`);
      }
      if (w.on) return w.depth > 6 ? T('<b>越陷越深了！</b>', '<b>Sinking deeper and deeper!</b>') : T('走在雪上面，<b>沒陷下去</b>！', 'Walking on top of the snow, <b>not sinking</b>!');
      return T(`${L(SHOE_TEXT[id].name)}：面積 ${A} 平方公分，每平方公分要撐 <b>${P} 公克</b>。<b>按住 🚶 走路</b>看看！`, `${L(SHOE_TEXT[id].name)}: ${A} cm², so each cm² holds <b>${P} g</b>. <b>Hold 🚶 Walk</b> and see!`);
    }
    const k = det.knife;
    if (k.end === 'cut') return T('<b>喀嚓！切斷了！</b>刀子是一種<b>楔子</b>：刀口越細，同樣 10 公斤的力壓在越小的地方，壓力就越大。', '<b>Chop! Sliced through!</b> A knife is a <b>wedge</b>: the thinner the edge, the smaller the spot the same 10 kg presses on, so the pressure is bigger.');
    if (k.note === 'dull') return T(`<b>切不動！</b>刀口有 ${fmt(k.w, 1)} 公釐寬，力分散在比較大的面積上，壓力只有 ${fmt(M.knifeP(k.w), 1)}，要 15 才切得斷。<b>再磨細一點！</b>`, `<b>It will not cut!</b> The edge is ${fmt(k.w, 1)} mm wide, so the force spreads over a bigger area and the pressure is only ${fmt(M.knifeP(k.w), 1)}. It needs 15. <b>Sharpen it more!</b>`);
    if (k.holding) return T('用力壓……', 'Pressing…');
    if (k.strokes > 0) return T(`磨了 ${k.strokes} 下，刀口剩 <b>${fmt(k.w, 1)} 公釐</b>。試試看<b>按住 🔪 切</b>，或繼續磨。`, `${k.strokes} strokes: the edge is now <b>${fmt(k.w, 1)} mm</b>. Try <b>holding 🔪 Cut</b>, or keep sharpening.`);
    return T('紅蘿蔔好硬！你的手最多壓 <b>10 公斤</b>。先試試<b>按住 🔪 切</b>；切不動，就在<b>磨刀石上來回拖</b>（或按「磨一下」）把刀口磨細。', 'The carrot is hard! Your hand presses at most <b>10 kg</b>. Try <b>holding 🔪 Cut</b> first. If it will not cut, <b>drag the knife back and forth on the whetstone</b> (or press “Sharpen”) to make the edge thinner.');
  }

  // ---------- 版面 ----------
  const SNOWSHOE_SVG = '<svg viewBox="0 0 40 24" width="34" height="22" aria-hidden="true"><ellipse cx="20" cy="12" rx="17" ry="9" fill="none" stroke="#c98b4a" stroke-width="3"/><path d="M8 6l6 12M14 4l6 15M20 4l6 15M26 5l5 11" stroke="#e8d8b0" stroke-width="1.5"/></svg>';
  const starStr = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  function dexHtml() {
    return `<div class="dex"><h3>${T('簡單機械紀錄卡', 'Simple machine record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((id) => { const R = REC[id], got = records.includes(id); return `<button type="button" data-rec="${id}" class="${got ? 'got' : 'locked'}${sg.fresh === id ? ' fresh' : ''}${sg.showRec === id ? ' on' : ''}" aria-pressed="${sg.showRec === id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.era)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${sg.showRec ? `<p class="fact">${REC[sg.showRec].ico} ${records.includes(sg.showRec) ? `<b>${L(REC[sg.showRec].name)}</b>：${L(REC[sg.showRec].text)}` : T(`還沒拿到。${L(REC[sg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[sg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function siteMeters() {
    const lv = lvNow(), s = sg.s;
    if (lv.kind === 'bike') {
      const F = M.pedalForce(s.g, s.x), over = F > M.FMAX;
      return `<div class="meter${over ? ' bad' : ''}"><span>💪 ${T('踏板要出的力', 'Pedal force')}</span><b>${fmt(F)} <small>/ ${M.FMAX} ${T('公斤', 'kg')}</small></b></div>
        <div class="meter"><span>🚲 ${T('一直踩的速度', 'Pedalling speed')}</span><b>${fmt(M.bikeSpeed(s.g) * 3.6)} <small>${T('公里／小時', 'km/h')}</small></b></div>`;
    }
    const F = M.effort(lv, s.set), over = F > M.FMAX + 1e-9 || (lv.rope && F > lv.rope);
    return `<div class="meter${over ? ' bad' : ''}"><span>💪 ${lv.rope ? T('每段繩子要撐', 'Each strand holds') : T('要出的力', 'Force needed')}</span><b>${fmt(F, F < 10 ? 1 : 0)} <small>/ ${lv.rope ? lv.rope : M.FMAX} ${T('公斤', 'kg')}</small></b></div>
      <div class="meter"><span>✋ ${T('手要走', 'Hands must move')}</span><b>${fmt(M.handDist(lv, s.set), 1)} <small>${T('公尺', 'm')}</small></b></div>`;
  }
  function setvHtml() {
    const lv = lvNow(), s = sg.s;
    if (lv.kind === 'bike') return `<b>${s.g}</b><span>${T('檔位（1 輕～5 重）', 'Gear (1 easy – 5 hard)')}</span>`;
    const m = M.ma(lv, s.set);
    const what = lv.kind === 'lever' ? T(`支點離石頭 ${fmt(s.set, 2)} 公尺`, `Fulcrum ${fmt(s.set, 2)} m from rock`) : lv.kind === 'ramp' ? T(`斜坡 ${fmt(s.set, 2)} 公尺`, `Ramp ${fmt(s.set, 2)} m`) : T(`${s.set} 段繩子`, `${s.set} strand${s.set > 1 ? 's' : ''}`);
    return `<b>×${fmt(m, 1)}</b><span>${T('省力倍數', 'Multiplier')} · ${what}</span>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'site') {
      const lv = lvNow(), top = unlockedLevel(), st = sg.stage, lt = LEVEL_TEXT[lv.id], bike = lv.kind === 'bike', ship = lv.kind === 'pulley';
      const canAdj = (st === 'ready' || st === 'play') && !sg.demo;
      const adj = `<div class="adjust" role="group" aria-label="${L(lt.tool)}">
          <button class="pm" id="adjL" type="button" ${canAdj ? '' : 'disabled'} aria-label="${L(lt.left)}"><span>${ship ? '－' : '◀'}</span><small>${L(lt.left)}</small></button>
          <div class="setv" id="setv" aria-live="polite">${setvHtml()}</div>
          <button class="pm" id="adjR" type="button" ${canAdj ? '' : 'disabled'} aria-label="${L(lt.right)}"><span>${ship ? '＋' : '▶'}</span><small>${L(lt.right)}</small></button>
        </div>`;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `${adj}<button class="cta" id="go" type="button">🚀 ${T('開始！', 'Start!')}</button>` : ''}
        ${st === 'play' ? `${adj}<button class="cta hold push" id="push" type="button" ${sg.demo ? 'disabled' : ''}>${bike ? `🚴 ${T('按住踩踏板', 'Hold to pedal')}` : `💪 ${T('按住用力', 'Hold to push')}`}</button>
          <p class="keys">${bike ? T('鍵盤：空白鍵或 ↑ 踩、← → 換檔', 'Keyboard: Space or ↑ to pedal, ← → to shift') : T('鍵盤：空白鍵或 ↑ 用力、← → 調整機器', 'Keyboard: Space or ↑ to push, ← → to adjust')}</p>` : ''}
        ${st === 'win' ? `<div class="result"><div class="head"><span class="big stars" aria-label="${T(`${sg.stars} 顆星`, `${sg.stars} stars`)}">${starStr(sg.stars)}</span><h3>${sg.demo ? T('隊長示範完成', 'Demo done') : T('過關！', 'Cleared!')}<small>${T(`用了 ${fmt(sg.s.t, 1)} 秒`, `${fmt(sg.s.t, 1)} s`)}</small></h3></div>
            <ul class="why-stars"><li class="on">${T('過關', 'Cleared')}</li><li class="${sg.s.worst ? '' : 'on'}">${T('沒有用力過頭', 'Never pushed too hard')}</li><li class="${sg.s.t <= lv.par ? 'on' : ''}">${T(`${lv.par} 秒內完成`, `Within ${lv.par} s`)}</li></ul></div>
          ${sg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : sg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[sg.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[sg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次，拿更多星星', 'Play again for more stars')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：當力的偵探 →', 'Next: be a force detective →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔧 ${T('改好了，再試一次', 'Fixed it, try again')}</button>${sg.fails >= 2 && !sg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="meters" id="meters">${siteMeters()}</div>
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${sg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${best[i] ? `<i>${starStr(best[i])}</i>` : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startLevel());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(sg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('detective'));
      $('#adjL')?.addEventListener('click', () => adjust(ADJ_DIR[lv.id][0]));
      $('#adjR')?.addEventListener('click', () => adjust(ADJ_DIR[lv.id][1]));
      bindHold($('#push'), (on) => { sg.held.btn = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      siteKey = ''; updateSite(true);
    } else {
      const cs = det.cs, all = Object.keys(CASES).every((c) => solved[c]);
      let ctl = '';
      if (cs === 'ice') {
        const s = det.ice, end = det.iceEnd;
        ctl = end ? `<button class="cta" id="iceagain" type="button">⟲ ${T('再滑一次', 'Slide again')}</button>`
          : `<div class="pad">
            <button class="pm two" id="thL" type="button" ${s.balls ? '' : 'disabled'}><span>◀⚾</span><small>${T('往左丟', 'Throw left')}</small></button>
            <button class="cta" id="wall" type="button" ${s.x <= M.ICE.wallReach ? '' : 'disabled'}>✋ ${T('推牆', 'Push wall')}</button>
            <button class="pm two" id="thR" type="button" ${s.balls ? '' : 'disabled'}><span>⚾▶</span><small>${T('往右丟', 'Throw right')}</small></button>
          </div><p class="keys">${T('鍵盤：↑ 推牆、← → 丟球', 'Keyboard: ↑ push wall, ← → throw')}</p>
          ${s.moved ? `<button class="ghost" id="iceagain" type="button">⟲ ${T('重來', 'Start over')}</button>` : ''}`;
      } else if (cs === 'snow') {
        const w = det.walk;
        ctl = `<div class="shoes" role="group" aria-label="${T('選鞋子', 'Pick footwear')}">${M.SHOES.map((sh) => `<button type="button" data-shoe="${sh.id}" aria-pressed="${det.shoe === sh.id}" ${w.on && !w.end ? 'disabled' : ''}><span class="big">${sh.id === 'snowshoe' ? SNOWSHOE_SVG : SHOE_TEXT[sh.id].ico}</span><span>${L(SHOE_TEXT[sh.id].name)}</span><small>${fmt(sh.area)} cm²</small></button>`).join('')}</div>
          ${w.end ? `<button class="cta" id="walkagain" type="button">⟲ ${w.end === 'win' ? T('再走一次', 'Walk again') : T('拔出來，換一雙再試', 'Pull out and try again')}</button>`
    : `<button class="cta hold push" id="walk" type="button" ${det.shoe ? '' : 'disabled'}>🚶 ${T('按住走路', 'Hold to walk')}</button>`}`;
      } else {
        const k = det.knife;
        ctl = k.end ? `<button class="cta" id="knifeagain" type="button">🥕 ${T('換一根紅蘿蔔', 'Another carrot')}</button>`
          : `<div class="pad2"><button class="ghost wide" id="hone" type="button">🪨 ${T('磨一下', 'Sharpen')}</button><button class="cta hold push" id="cut" type="button">🔪 ${T('按住切', 'Hold to cut')}</button></div>
          <p class="keys">${T('鍵盤：← → 磨刀、空白鍵按住切', 'Keyboard: ← → sharpen, hold Space to cut')}</p>`;
        ctl += `<div class="meters" id="kmeters"></div>`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="cases" role="group" aria-label="${T('三個案子', 'Three cases')}">${Object.entries(CASES).map(([id, c]) => `<button type="button" data-case="${id}" aria-pressed="${cs === id}" class="${solved[id] ? 'got' : ''}"><span class="big">${c.ico}</span><span>${L(c.name)}</span><small>${L(c.law)}</small>${solved[id] ? '<i>★</i>' : ''}</button>`).join('')}</div>
        ${ctl}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${solved.ice ? 'done' : ''}">${T('冰上丟球：停在旗子區', 'Ice throw: stop in the flag zone')}</li>
          <li class="${solved.snow ? 'done' : ''}">${T('雪地走路：不陷下去走到小屋', 'Snow walk: reach the cabin without sinking')}</li>
          <li class="${solved.knife ? 'done' : ''}">${T('磨刀切菜：切斷紅蘿蔔', 'Sharp knife: slice the carrot')}</li>
        </ul>
        ${all ? `<div class="badge"><span class="big">🕵️</span><b>${T('力的偵探', 'Force detective')}</b><span>${T('三個案子都破了！', 'All three cases solved!')}</span></div>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-case]').forEach((b) => { b.onclick = () => setCase(b.dataset.case); });
      panel.querySelectorAll('[data-shoe]').forEach((b) => { b.onclick = () => pickShoe(b.dataset.shoe); });
      $('#thL')?.addEventListener('click', () => iceAct('ball', -1));
      $('#thR')?.addEventListener('click', () => iceAct('ball', 1));
      $('#wall')?.addEventListener('click', () => iceAct('wall'));
      $('#iceagain')?.addEventListener('click', resetIce);
      $('#walkagain')?.addEventListener('click', () => resetWalk());
      $('#knifeagain')?.addEventListener('click', resetKnife);
      $('#hone')?.addEventListener('click', hone);
      bindHold($('#walk'), (on) => { held2.walk = on; });
      bindHold($('#cut'), (on) => { held2.cut = on; });
      detKey = ''; updateDet(true);
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { sg.showRec = sg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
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
  let siteKey = '', detKey = '';
  function updateSite(force = false) {
    if (tab !== 'site' || !$('#talk')) return;
    const talk = siteTalk(), meters = siteMeters(), setv = setvHtml();
    const canAdj = (sg.stage === 'ready' || sg.stage === 'play') && !sg.demo && (lvNow().kind === 'bike' || M.canAdjust(sg.s));
    const key = `${talk}|${meters}|${setv}|${canAdj}|${sg.push}`;
    if (key === siteKey && !force) return; siteKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const m = $('#meters'); if (m && m.innerHTML !== meters) m.innerHTML = meters;
    const sv = $('#setv'); if (sv && sv.innerHTML !== setv) sv.innerHTML = setv;
    for (const id of ['adjL', 'adjR']) { const b = $(`#${id}`); if (b) b.disabled = !canAdj; }
    $('#push')?.classList.toggle('on', sg.push && sg.stage === 'play');
    const lv = lvNow(), s = sg.s;
    canvas?.setAttribute('aria-label', lv.kind === 'bike'
      ? T(`腳踏車在第 ${fmt(s.x)} 公尺，檔位 ${s.g}，踏板要出 ${fmt(M.pedalForce(s.g, s.x))} 公斤的力。`, `Bike at ${fmt(s.x)} m in gear ${s.g}; the pedals need ${fmt(M.pedalForce(s.g, s.x))} kg of force.`)
      : T(`${L(LEVEL_TEXT[lv.id].name)}：倍數 ${fmt(M.ma(lv, s.set), 1)}，要出 ${fmt(M.effort(lv, s.set), 1)} 公斤的力，完成 ${Math.round(s.p * 100)}%。`, `${L(LEVEL_TEXT[lv.id].name)}: multiplier ${fmt(M.ma(lv, s.set), 1)}, needs ${fmt(M.effort(lv, s.set), 1)} kg of force, ${Math.round(s.p * 100)}% done.`));
  }
  function updateDet(force = false) {
    if (tab !== 'detective' || !$('#talk')) return;
    const talk = detTalk();
    let km = '';
    if (det.cs === 'knife') { const k = det.knife, P = M.knifeP(k.w); km = `<div class="meter"><span>🔪 ${T('刀口寬', 'Edge width')}</span><b>${fmt(k.w, 1)} <small>${T('公釐', 'mm')}</small></b></div><div class="meter${M.cuts(k.w) ? '' : ' bad'}"><span>⬇️ ${T('最大壓力', 'Max pressure')}</span><b>${fmt(P, 1)} <small>/ ${M.KNIFE.need}</small></b></div>`; }
    const key = `${talk}|${km}|${det.walk.on}|${held2.cut}`;
    if (key === detKey && !force) return; detKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const m = $('#kmeters'); if (m && m.innerHTML !== km) m.innerHTML = km;
    $('#walk')?.classList.toggle('on', det.walk.on);
    $('#cut')?.classList.toggle('on', held2.cut);
    canvas?.setAttribute('aria-label', det.cs === 'ice' ? T(`冰面上的偵探在第 ${fmt(det.ice.x, 1)} 公尺，旗子區在 6.6 到 7.6 公尺，還有 ${det.ice.balls} 顆球。`, `The detective is at ${fmt(det.ice.x, 1)} m on the ice; the flag zone is 6.6–7.6 m; ${det.ice.balls} balls left.`)
      : det.cs === 'snow' ? T(`雪地：走了 ${det.walk.k} 步，陷了 ${fmt(det.walk.depth)} 公分。`, `Snow: ${det.walk.k} steps, ${fmt(det.walk.depth)} cm deep.`)
        : T(`刀口 ${fmt(det.knife.w, 1)} 公釐，最大壓力 ${fmt(M.knifeP(det.knife.w), 1)}，要 15 才切得斷。`, `Edge ${fmt(det.knife.w, 1)} mm, max pressure ${fmt(M.knifeP(det.knife.w), 1)}; 15 is needed to cut.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (sg.stage === 'play') resetLevel();
    held2.walk = held2.cut = false;
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    $('.stage').dataset.tab = tab;
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  function render() {
    document.documentElement.lang = lang ? 'en' : 'zh-Hant';
    document.title = `${L(C.title)}｜${T('科學好好聽實驗遊戲', 'Science Good Listen experiment game')}`;
    const open = $('#grown')?.open;
    $('#app').innerHTML = `
      <header class="topbar">
        <a class="brand" href="../catalog/" aria-label="${T('全部實驗遊戲', 'All experiment games')}"><img src="logo.png" alt="${T('科學好好聽', 'Science Good Listen')}" width="116" height="46"></a><span class="gamepill">🎮 ${T('實驗遊戲', '<span class="long">Experiment </span>game')}</span>
        <div class="switch" role="group" aria-label="${T('語言', 'Language')}"><button type="button" id="zh" aria-pressed="${!lang}">中文</button><button type="button" id="en" aria-pressed="${!!lang}">EN</button></div>
      </header>
      <main class="wrap">
        <section class="hero">
          <p class="eyebrow">🎧 EP.63 · EP.65 · ${T('看不見的力和小小超級英雄', 'Invisible forces and tiny superheroes')}</p>
          <h1>${T('簡單機械<em>大力士</em>', 'Simple machine <em>strongman</em>')}</h1>
          <p class="sub">${T('你的力氣只有 30 公斤，卻要搬 120、150、甚至 240 公斤的東西！靠槓桿、斜坡、齒輪和滑輪，你也能變成大力士——可是省了力，就要多走路。', 'You can only push with 30 kg, yet the loads weigh 120, 150, even 240 kg! With levers, ramps, gears and pulleys you can be a strongman too. But saving force always costs extra distance.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="site" aria-selected="${tab === 'site'}"><span class="n">1</span><span class="t">🏗️ ${T('大力士工地', 'Strongman site')}<small>${T('槓桿、斜坡、齒輪、滑輪', 'Lever, ramp, gears, pulleys')}</small></span></button>
          <button type="button" role="tab" data-tab="detective" aria-selected="${tab === 'detective'}"><span class="n">2</span><span class="t">🔍 ${T('力的偵探', 'Force detective')}<small>${T('反作用力和壓力', 'Reaction and pressure')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" data-tab="${tab}" aria-label="${T('遊戲畫面', 'Game scene')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('簡單機械的三個祕密', 'Three secrets of simple machines')}</h2>
          <div class="steps">
            <article><div class="ico">⚖️</div><h3>${T('倍數的祕密', 'The multiplier')}</h3><p>${T('要出的力 = 重量 ÷ 倍數。槓桿的倍數 = 支點到你的距離 ÷ 支點到重物的距離，所以支點越靠近重物越省力。剪刀、開瓶器、蹺蹺板都是槓桿；斜坡越長越緩，倍數也越大。', 'Force needed = weight ÷ multiplier. For a lever, the multiplier is the distance from the fulcrum to you divided by the distance from the fulcrum to the load, so the closer the fulcrum is to the load, the less force you need. Scissors, bottle openers and seesaws are levers; a longer, gentler ramp has a bigger multiplier too.')}</p></article>
            <article><div class="ico">🚶</div><h3>${T('省力就要多走路', 'Less force, more distance')}</h3><p>${T('倍數 4 倍，力只要 4 分之 1，手卻要走 4 倍遠。「力 × 走的距離」算起來一樣，簡單機械不會變出力氣，只是幫你換一種用力的方法（真的機器還有摩擦力，會多花一點）。', 'With a multiplier of 4, you need only a quarter of the force, but your hands travel 4 times as far. Force × distance comes out the same: simple machines do not create energy, they just change how you use it (real machines also lose a bit to friction).')}</p></article>
            <article><div class="ico">🍎</div><h3>${T('隱形魔法師「力」', 'The invisible magician: force')}</h3><p>${T('力就是推和拉。你推牆，牆也推你（牛頓第三定律）。同樣的力壓在小面積上壓力大（圖釘、菜刀），壓在大面積上壓力小（雪鞋）。壓力 = 力 ÷ 面積。', 'A force is a push or a pull. Push a wall and the wall pushes you back (Newton’s third law). The same force on a small area makes big pressure (pins, knives); on a big area it makes small pressure (snowshoes). Pressure = force ÷ area.')}</p></article>
          </div>
          <p class="more">${T('斜坡捲起來就是螺絲（螺旋）；門把和方向盤是輪軸；腳踏車的齒輪可以換「力氣」或換「速度」。課後挑戰：在家找三種簡單機械！', 'Wrap a ramp around a rod and you get a screw; door knobs and steering wheels are wheels and axles; bike gears let you trade force for speed. Challenge: find three simple machines at home!')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》兩集：EP.65 的槓桿、輪軸、齒輪、斜坡和「省力必費距離」，還有 EP.63 隱形魔法師「力」：牛頓三大定律、雪鞋和圖釘的壓力。', 'This experiment game goes with two episodes of Science Good Listen: EP.65 on levers, wheels and axles, gears, ramps and why saving force costs distance, and EP.63 on the invisible magician “force”: Newton’s three laws and the pressure of snowshoes and pins.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的力與能量島聽故事（EP.65）', 'Listen on Force & Energy Island (EP.65)')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/63/">${T('也聽 EP.63 隱形魔法師「力」', 'Also hear EP.63 on force')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); siteKey = detKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (tab === 'site') {
        if (sg.demo) return;
        if ((sg.stage === 'ready' || sg.stage === 'play') && handleAt(px, py)) { ac(); sg.drag = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } pop(700, 0.05); return; }
        if (sg.stage === 'ready') { startLevel(); }
        if (sg.stage === 'play') { ac(); sg.held.cv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else {
        ac();
        if (det.cs === 'snow' && det.shoe && !det.walk.end) { held2.walk = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
        else if (det.cs === 'knife' && !det.knife.end) {
          try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
          if (wx(px) < 0) det.swipe = { last: px, dir: 0, acc: 0 }; else held2.cut = true;
        } else if (det.cs === 'ice' && !det.iceEnd && det.ice.x <= M.ICE.wallReach && wx(px) < det.ice.x * 100 + 60) iceAct('wall');
      }
    };
    canvas.onpointermove = (e) => {
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left;
      if (tab === 'site' && sg.drag) setFromPointer(px);
      if (tab === 'detective' && det.swipe) {
        const sw = det.swipe, dx = px - sw.last; sw.last = px;
        det.knife.off = clamp(det.knife.off + dx / cam.s, -70, 70);
        const d = Math.sign(dx);
        if (d && d !== sw.dir) { if (Math.abs(sw.acc) > 24) hone(); sw.dir = d; sw.acc = 0; }
        sw.acc += dx;
      }
    };
    canvas.onpointerup = canvas.onpointercancel = () => {
      if (det.swipe && Math.abs(det.swipe.acc) > 24) hone();
      sg.held.cv = false; sg.drag = false; held2.walk = false; held2.cut = false; det.swipe = null;
      if (tab === 'site') updateSite(true);
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：空白鍵或 ↑ 用力（踩、推牆、走、切）、← → 調整（換檔、丟球、磨刀）、Enter 開始
  const K_HOLD = [' ', 'ArrowUp', 'w', 'W'], K_LEFT = ['ArrowLeft', 'a', 'A'], K_RIGHT = ['ArrowRight', 'd', 'D'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], [data-case], [data-shoe], input')) return;
    const hold = K_HOLD.includes(e.key), left = K_LEFT.includes(e.key), right = K_RIGHT.includes(e.key);
    if (!onBody && (e.key === ' ' || e.key === 'Enter')) return;   // 讓按鈕自己處理
    if (tab === 'site') {
      if (sg.demo) return;
      const lv = lvNow();
      if (sg.stage === 'ready' && (e.key === 'Enter' || hold)) { startLevel(); if (hold) sg.held.key = true; e.preventDefault(); return; }
      if ((sg.stage === 'play' || sg.stage === 'ready') && (left || right)) { if (!e.repeat || lv.kind !== 'bike') adjust(ADJ_DIR[lv.id][left ? 0 : 1]); e.preventDefault(); return; }
      if (sg.stage === 'play' && hold) { sg.held.key = true; e.preventDefault(); }
      else if ((sg.stage === 'fail' || sg.stage === 'win') && e.key === 'Enter') { retry(); e.preventDefault(); }
    } else {
      if (det.cs === 'ice') { if (e.repeat) return; if (hold) { iceAct('wall'); e.preventDefault(); } else if (left) { iceAct('ball', -1); e.preventDefault(); } else if (right) { iceAct('ball', 1); e.preventDefault(); } }
      else if (det.cs === 'snow') { if (hold && det.shoe && !det.walk.end) { held2.walk = true; e.preventDefault(); } }
      else { if ((left || right) && !e.repeat) { det.knife.off = left ? -40 : 40; hone(); e.preventDefault(); } else if (hold && !det.knife.end) { held2.cut = true; e.preventDefault(); } }
    }
  });
  window.addEventListener('keyup', (e) => { if (K_HOLD.includes(e.key)) { sg.held.key = false; held2.walk = false; held2.cut = false; } });
  window.addEventListener('blur', () => { sg.held = { btn: false, cv: false, key: false }; held2.walk = held2.cut = false; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      if (tab === 'site') stepSite(dt); else stepDet(dt);
      const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * (tab === 'site' && lvNow().kind === 'bike' ? 10 : 6));
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'site') drawSite(); else drawDetective();
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared.length) { sg.lv = unlockedLevel(); sg.s = M.start(sg.lv); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__machinist = { sg, det, held2, M, startLevel, retry, demo, adjust, selectLevel, setTab, setCase, iceAct, resetIce, pickShoe, resetWalk, hone, resetKnife, play(i) { if (i !== undefined) sg.lv = i; resetLevel(); sg.auto = true; startLevel(); }, hold(on) { sg.held.key = !!on; }, setLang(l) { lang = l; render(); }, get records() { return records; }, get cleared() { return cleared; }, get best() { return best; }, get solved() { return solved; }, get cam() { return cam; }, get tab() { return tab; } };
})();
