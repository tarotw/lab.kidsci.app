'use strict';
// 中指狂奔——設計腿、抓準時機踩下去讓腳踝的彈簧把能量還給你、甩開掠食者（中指狂奔），再坐上演化時光機：高冠齒、擺腿比一比、Kurt（演化時光機）。
// 規則和數字來自 hoofspr-model.js。
(() => {
  const C = window.CONFIG, M = window.HoofsprModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'run';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const S32 = 'https://play.kidsci.app/ep/s32/';

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    forest: { ico: '🌳', name: ['森林裡的小小馬', 'A tiny horse in the forest'], short: ['森林', 'Forest'], era: ['約 5500 萬年前', 'About 55 million years ago'], goal: ['樹叢', 'the bushes'], pred: ['掠食者', 'Predator'] },
    grass: { ico: '🌾', name: ['草原變大了', 'The grassland grows'], short: ['草原', 'Grassland'], era: ['約 2000 萬年前', 'About 20 million years ago'], goal: ['樹林', 'the woods'], pred: ['掠食者', 'Predator'] },
    spring: { ico: '🦘', name: ['彈簧腳跳過溝', 'Spring feet over the ditches'], short: ['彈簧腳', 'Spring feet'], era: ['約 1000 萬年前', 'About 10 million years ago'], goal: ['水塘', 'the waterhole'], pred: ['掠食者', 'Predator'] },
    race: { ico: '🏇', name: ['賽馬場', 'The racecourse'], short: ['賽馬', 'Race'], era: ['現代', 'Today'], goal: ['終點', 'the finish'], pred: ['對手', 'Rivals'] },
    takhi: { ico: '🐎', name: ['回到蒙古草原', 'Home to the Mongolian steppe'], short: ['回到草原', 'Steppe'], era: ['1992 年 · 真實的事', '1992 · a true story'], goal: ['馬群', 'the herd'], pred: ['狼', 'Wolves'] },
  };
  const READY = {
    forest: ['你是<b>始祖馬</b>，只有小狗那麼大，腳上有<b>肉墊</b>和好幾根腳趾。掠食者來了！蹄一落地，腳踝像彈簧被壓緊：看下面的線走到<b>綠色</b>就按<b>「踩！」</b>，跑進<b>樹叢</b>躲起來。森林的地軟軟的喔！', 'You are a <b>dawn horse</b>, only the size of a small dog, with <b>padded feet</b> and several toes. A predator is coming! When a hoof lands, the ankle squeezes like a spring: when the line at the bottom reaches <b>green</b>, press <b>“Stamp!”</b> and run to hide in <b>the bushes</b>. The forest floor is soft, though!'],
    grass: ['樹林變少、<b>草原</b>變大，沒地方躲了，只能<b>跑得比掠食者快</b>！先在下面<b>把肌肉搬到腿上面</b>：<b>腿下段越輕，擺得越快</b>。', 'The forest shrinks and the <b>grassland</b> grows. There is nowhere to hide, so you must <b>outrun the predator</b>! First, below, <b>move the muscle up the leg</b>: <b>the lighter the lower leg, the faster it swings</b>.'],
    spring: ['草原上有<b>溝</b>！溝前面那一步會變成<b>🦘 大彈跳</b>：腳踝的<b>彈簧</b>越大、踩得越準，跳得越遠。選一種腳：肉墊、三趾，還是<b>一根中指的蹄</b>？', 'There are <b>ditches</b> on the grassland! The stride before each ditch is a <b>🦘 big bounce</b>: the bigger the ankle <b>spring</b> and the better your timing, the further you leap. Pick a foot: pads, three toes, or a <b>one-toed hoof on the middle toe</b>?'],
    race: ['現代的<b>賽馬場</b>！這次沒有掠食者，要贏過另外三匹馬。要跑得<b>最快</b>：腳要多輕、肌肉放哪裡，自己設計！', 'A modern <b>racecourse</b>! No predators this time: beat three other horses. You need to be <b>as fast as possible</b>, so design the leg yourself!'],
    takhi: ['<b>1992 年 6 月</b>，第一批 16 匹<b>普氏野馬</b>從歐洲的動物園回到蒙古的<b>胡斯泰</b>。草原上有<b>狼</b>、有溝，一路跑回馬群！把前面學到的都用上。', 'In <b>June 1992</b> the first 16 <b>Przewalski’s horses</b> came home from European zoos to <b>Hustai</b> in Mongolia. The steppe has <b>wolves</b> and ditches: run all the way to the herd! Use everything you have learned.'],
  };
  const FAIL = {
    caught: ['<b>被追上了！</b>掠食者咬到你的尾巴毛，嚇得你跌一跤。', '<b>Caught!</b> The predator nipped your tail hair and you tumbled over.'],
    tired: ['<b>累垮了！</b>體力用完，跑不動了。', '<b>Worn out!</b> You ran out of stamina and cannot run any more.'],
    stuck: ['<b>陷進泥巴裡了！</b>一根腳趾踩在軟軟的森林地，接觸面太小，一直往下陷。', '<b>Stuck in the mud!</b> A single toe on the soft forest floor has too little contact area, so it kept sinking.'],
    ditch: ['<b>撲通！掉進溝裡了！</b>彈簧的力量不夠，跳不過去。', '<b>Splash! Into the ditch!</b> The spring did not have enough push to get you across.'],
    lost: ['<b>比賽輸了！</b>別的馬先跑到終點。', '<b>You lost the race!</b> Another horse reached the finish first.'],
  };
  const CLEAR = {
    forest: ['<b>躲進樹叢了！</b>始祖馬住在森林裡，吃軟軟的樹葉；腳上的肉墊和好幾根腳趾，踩在軟地上不會陷下去。', '<b>Safe in the bushes!</b> Dawn horses lived in forests and ate soft leaves. Padded feet with several toes do not sink into soft ground.'],
    grass: ['<b>甩掉了！</b>肌肉搬到腿上面，腿下段變輕，擺得更快。草原上的馬還長出<b>高冠齒</b>，對付會磨牙的草。', '<b>You got away!</b> With the muscle high up, the lower leg is lighter and swings faster. Grassland horses also grew <b>high-crowned teeth</b> to cope with tooth-wearing grass.'],
    spring: ['<b>跳過三條溝！</b>腳趾越來越少，只剩中間最大的<b>中指</b>和蹄；腳踝的肌腱和韌帶像<b>彈簧</b>，落地存能、推出去放能。', '<b>Over all three ditches!</b> The toes got fewer until only the biggest, the <b>middle toe</b>, and its hoof were left. Tendons and ligaments round the ankle work like a <b>spring</b>: they store energy on landing and release it on push-off.'],
    race: ['<b>第一名！</b>現代賽馬的腿下段幾乎只剩骨頭和長長的<b>肌腱</b>，大肌肉都在上面。快跑時，彈簧大約能省下三分之一以上的力氣。', '<b>First place!</b> A modern racehorse’s lower leg is almost all bone and long <b>tendons</b>, with the big muscles up top. At speed, the springs save roughly a third or more of the work.'],
    takhi: ['<b>回到馬群了！</b>普氏野馬在 1960 年代從野外消失，1992 年起從動物園送回蒙古。現在胡斯泰有好幾百匹在草原上奔跑。', '<b>You reached the herd!</b> Przewalski’s horses vanished from the wild in the 1960s and were brought back to Mongolia from zoos from 1992. Today hundreds run free at Hustai.'],
  };
  const REC = {
    dawn: { ico: '🐾', name: ['始祖馬', 'Dawn horse'], date: ['約 5500 萬年前', 'c. 55 Ma'], how: ['過第 1 關', 'Clear level 1'], text: ['始祖馬（曙馬）大小像貓到小狗，前腳 4 根、後腳 3 根腳趾，每根有小小的蹄，腳底有肉墊。牠住在森林裡，吃樹葉。', 'The dawn horse was the size of a cat or small dog, with 4 toes on its front feet and 3 on its hind feet, each with a tiny hoof and a pad underneath. It lived in forests and ate leaves.'] },
    teeth: { ico: '🦷', name: ['高冠齒', 'High-crowned teeth'], date: ['約 1700 萬年前', 'c. 17 Ma'], how: ['過第 2 關', 'Clear level 2'], text: ['草原古馬（Merychippus）是已知最早吃草的馬，牙冠長得很高，慢慢磨也不怕。草裡有矽（植矽體），吃進去的沙土也會磨牙。', 'Merychippus was the first known grazing horse. Its tooth crowns were tall, so wearing them down slowly was fine. Grass contains silica (phytoliths), and swallowed grit wears teeth too.'] },
    splint: { ico: '🦴', name: ['夾板骨', 'Splint bones'], date: ['化石和現代', 'Fossils & today'], how: ['過第 3 關', 'Clear level 3'], text: ['現代馬腿上，中間那根骨頭旁邊還有兩根細細的「夾板骨」，是第二、第四趾留下來的。三趾馬的側趾還會幫忙撐體重。', 'Beside the big central bone, a modern horse still has two thin “splint bones”: what is left of the second and fourth toes. In three-toed horses the side toes still helped carry the weight.'] },
    tendon: { ico: '🌀', name: ['肌腱彈簧', 'Tendon springs'], date: ['現代的馬', 'Modern horses'], how: ['過第 4 關', 'Clear level 4'], text: ['馬腿下段的肌腱和懸韌帶，落地時被拉長、存下能量，推出去時彈回來。研究估計，快跑時大約省下三分之一以上的機械功。', 'Tendons and the suspensory ligament in the lower leg stretch and store energy when the hoof lands, then spring back on push-off. Studies estimate this saves roughly a third or more of the mechanical work at speed.'] },
    takhi: { ico: '🐎', name: ['回到胡斯泰', 'Home to Hustai'], date: ['1992/6', 'June 1992'], how: ['過第 5 關', 'Clear level 5'], text: ['普氏野馬（蒙古話叫 Takhi）1960 年代在野外消失，只剩動物園裡的。1992 年 6 月，第一批 16 匹回到蒙古胡斯泰，先在圍欄裡適應，後來放回草原。', 'Przewalski’s horses (Takhi in Mongolian) vanished from the wild in the 1960s, surviving only in zoos. In June 1992 the first 16 came back to Hustai in Mongolia, settled in enclosures first, then were released onto the steppe.'] },
    heat: { ico: '🔥', name: ['能量去哪了？', 'Where did the energy go?'], date: ['失敗卡', 'Fail card'], how: ['失敗一次', 'Fail once'], text: ['彈簧不會把能量全部還回來，沒踩準的那部分變成熱，肌肉要用體力補上。所以要在彈簧最緊的時候踩！', 'A spring never gives back all its energy. What you miss turns into heat, and muscles must make it up with stamina. That is why you stamp when the spring is tightest!'] },
    kurt: { ico: '🧬', name: ['複製小馬 Kurt', 'Kurt the clone'], date: ['2020/8/6', '6 Aug 2020'], how: ['完成 Kurt 時光機', 'Finish the Kurt time machine'], text: ['Kurt 是複製的普氏野馬，細胞在 1980 年就冰在聖地牙哥的「冷凍動物園」。2020 年由家馬媽媽代理懷孕生下，要把馬群失去的基因帶回來。', 'Kurt is a cloned Przewalski’s horse. His cells had been frozen in San Diego’s Frozen Zoo since 1980. A domestic mare carried him and he was born in 2020, to bring lost genes back to the herd.'] },
  };
  const REC_IDS = ['dawn', 'teeth', 'splint', 'tendon', 'takhi', 'heat', 'kurt'];
  const LV_REC = { forest: 'dawn', grass: 'teeth', spring: 'splint', race: 'tendon', takhi: 'takhi' };
  const FOOT_TEXT = {
    pad: { ico: '🐾', name: ['多趾肉墊', 'Padded toes'], tip: ['重、不會陷', 'Heavy, no sinking'] },
    three: { ico: '🔱', name: ['三趾', 'Three toes'], tip: ['中間的最大', 'Middle one biggest'] },
    one: { ico: '☝️', name: ['一趾的蹄', 'One-toed hoof'], tip: ['輕、彈簧大', 'Light, big spring'] },
  };
  const MU_TEXT = {
    low: { ico: '🦵', name: ['肌肉在下面', 'Muscle low'], tip: ['腿下段重', 'Heavy lower leg'] },
    high: { ico: '💪', name: ['肌肉在上面', 'Muscle high'], tip: ['腿下段輕', 'Light lower leg'] },
  };
  const JUDGE = {
    perfect: ['完美！彈！', 'Perfect! Boing!'], good: ['不錯！', 'Good!'], early: ['太早了', 'Too early'], late: ['太晚了', 'Too late'],
    air: ['腳還在空中！', 'Hoof still in the air!'], miss: ['沒踩到…', 'Missed…'],
  };
  const KURT_TEXT = {
    freeze: ['❄️ 1980 年：一匹普氏野馬公馬的細胞，被冰進聖地牙哥的「冷凍動物園」', '❄️ 1980: cells from a Przewalski’s stallion are frozen in San Diego’s Frozen Zoo'],
    clone: ['🧪 2020 年：科學家用這些細胞做出胚胎，放進家馬媽媽的肚子裡（代理孕母）', '🧪 2020: scientists make an embryo from the cells and a domestic mare carries it (a surrogate)'],
    born: ['🐴 2020 年 8 月 6 日：小馬 Kurt 出生！牠和 40 年前那匹公馬的基因一樣', '🐴 6 August 2020: Kurt the foal is born, with the same genes as that stallion from 40 years before'],
    park: ['🏞️ 2021 年：Kurt 搬到聖地牙哥野生動物園，長大後要把失去的基因帶回馬群', '🏞️ 2021: Kurt moves to the San Diego Zoo Safari Park, to bring lost genes back to the herd when he grows up'],
  };
  const KURT_SHOW = ['born', 'freeze', 'park', 'clone'];   // 打亂的順序
  const KURT_YEAR = { freeze: '1980', clone: '2020', born: '2020/8/6', park: '2021' };
  const KURT_ICO = { freeze: '❄️', clone: '🧪', born: '🐴', park: '🏞️' };

  // ---------- 狀態 ----------
  let records = load('kidsci-hoofspr-records', []).filter((k) => REC[k]);
  let best = load('kidsci-hoofspr-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-hoofspr-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const picks = {};   // 每一關選的腿
  const pickOf = (i) => picks[i] || { foot: M.level(i).foot, mu: M.level(i).mu };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', demo: false, auto: false, tries: 1, endT: 0, stars: 0, newBest: false, showRec: null, fresh: null, acc: 0, combo: 0, bestCombo: 0, flash: 0, down: false, jumpFrom: 0 };
  const tm = { st: 'teeth', c: M.chewStart('low', 'grass'), worn: 0, biteT: 0, food: 'grass', tooth: 'low', foot: 'pad', mu: 'low', swing: null, kurt: [], wrong: null, done: false };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-hoofspr-records', records);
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
        comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.3;
        audio.out = a.createGain(); audio.out.gain.value = 0.6;
        audio.out.connect(comp).connect(a.destination);
        const n = a.sampleRate, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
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
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  }
  function pop(freq = 520, gain = 0.16) { tone('sine', freq, freq * 0.35, 0.2, gain); }
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  function boing(k = 1) { tone('sine', 260, 820 * k, 0.22, 0.13); tone('triangle', 520, 1400 * k, 0.12, 0.05, 0.03); }
  function clop(soft) { if (soft) burst('lowpass', 500, 120, 0.12, 0.16); else { tone('triangle', 220, 90, 0.07, 0.12); burst('bandpass', 1800, 900, 0.05, 0.08, 0, 2); } }
  function buzz(ms) { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false;
  let U = 80, GY = 300, camX = 0;   // 跑步：一公尺幾點、地面在畫面哪裡、鏡頭
  const VIEW = { x0: -500, x1: 500, y0: -320, y1: 320 };   // 演化時光機的虛擬畫面
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    if (tab === 'run') {
      U = clamp(ch / 5.2, 36, 130); GY = ch * 0.74;
      cam = { s: U, ox: -camX * U, oy: GY };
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
    narrow = cw < 400;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
  }
  function world() { const j = shake > 0 && !reduce ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  /** 畫面上的字（螢幕座標）。 */
  function text(str, px, py, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(str).width;
    const lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = cw - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    const x = clamp(px, lo, Math.max(lo, hi));
    if (outline) { ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(str, x, py); }
    ctx.fillStyle = color; ctx.fillText(str, x, py);
    world();
  }
  /** 世界座標的字。 */
  const label = (str, x, y, o) => text(str, sx(x), sy(y), o);
  function floatText(str, px, py, big = false, key = str) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === key);
    if (same) { same.textContent = str; same.className = big ? 'big' : ''; same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1500); return; }
    while (box.children.length > 2) box.firstChild.remove();
    const el = document.createElement('span');
    el.dataset.t = key; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(px, 90, cw - 90)}px`; el.style.top = `${clamp(py, 90, ch - 70) + box.children.length * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1500);
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 400) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt, g = 1) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'dust') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 0.3 * g; }
      else if (p.kind === 'mud' || p.kind === 'drop') p.vy += 9 * g * dt;
      else if (p.kind === 'confetti') { p.vy += 3 * g * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') p.vy += 2 * g * dt;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'dust') { ctx.fillStyle = p.col || `rgba(230,210,170,${0.5 * a})`; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (p.kind === 'mud') { ctx.fillStyle = `rgba(90,60,30,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'drop') { ctx.fillStyle = `rgba(150,215,255,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 0.7, p.r, 0, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#ffe68a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y, k = 1) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 80; i++) { const a = rnd(-Math.PI, 0), v = rnd(2, 6) * k; puff(x + rnd(-0.6, 0.6) * k, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(0.05, 0.1) * k, rnd(1.5, 2.6), cols[i % cols.length]); }
    for (let i = 0; i < 24; i++) { const a = rnd(6.28), v = rnd(1, 3) * k; puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(0.03, 0.06) * k, rnd(0.3, 0.8)); }
  }

  // ---------- 玩法一：中指狂奔 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  const LT = () => LEVEL_TEXT[lvNow().id];
  const SCALE = { forest: 0.5, grass: 0.72, spring: 0.82, race: 0.95, takhi: 0.86 };
  const COAT = {
    forest: { body: '#8a5a3a', dark: '#5e3a22', belly: '#c79a6e', mane: '#5e3a22', leg: '#6e4328' },
    grass: { body: '#9c6b3e', dark: '#63401f', belly: '#d2a978', mane: '#4a2e1c', leg: '#7b5230' },
    spring: { body: '#b07a45', dark: '#6e4522', belly: '#dfb98a', mane: '#3a2414', leg: '#7d5430' },
    race: { body: '#6a3a22', dark: '#3a1d10', belly: '#7e4a2e', mane: '#1a0e08', leg: '#2a160c' },
    takhi: { body: '#c9a26a', dark: '#8a6a3e', belly: '#ecdcbc', mane: '#3a2a1a', leg: '#3a2a1a', muzzle: '#efe2c6' },
  };
  const legNow = () => ({ foot: cg.s.foot, mu: cg.s.mu });
  function resetRun() {
    const p = cg.demo || cg.auto ? M.BEST[cg.lv] : pickOf(cg.lv);
    cg.s = M.start(cg.lv, p.foot, p.mu);
    Object.assign(cg, { stage: 'ready', endT: 0, acc: 0, stars: 0, newBest: false, combo: 0, bestCombo: 0, flash: 0 });
    cg.down = false; parts.length = 0; camX = cg.s.x - viewW() * 0.36;
  }
  const viewW = () => cw / Math.max(1, U);
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'run' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; cg.demo = false; cg.auto = false; resetRun(); pop(560, 0.1); renderPanel();
  }
  function pick(kind, v) {
    if (cg.stage === 'run') return;
    const l = lvNow(), p = { ...pickOf(cg.lv) };
    if (kind === 'foot' && l.feet.includes(v)) p.foot = v;
    if (kind === 'mu' && l.muscle.includes(v)) p.mu = v;
    picks[cg.lv] = p; ac(); pop(kind === 'foot' ? 640 : 720, 0.08);
    cg.demo = false; cg.auto = false; resetRun(); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startRun(demo = false) {
    if (cg.stage === 'run') return;
    ac(); cg.demo = !!demo;
    resetRun(); cg.stage = 'run'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'run') return; cg.tries++; cg.auto = false; startRun(); }
  function demo() { if (cg.stage === 'run') return; cg.auto = false; startRun(true); }
  /** 踩一下。 */
  function stamp() {
    if (tab !== 'run' || cg.stage !== 'run' || cg.demo || cg.auto) return;
    ac(); doTap();
  }
  function doTap() {
    const before = cg.s; cg.s = M.tap(cg.s);
    if (cg.s.lastN !== before.lastN) feedback(cg.s.last, before);
    if (cg.s.res) finish(cg.s.res);
  }
  /** 腳（踩的那一隻）在畫面上的位置（世界座標）。 */
  let hoofPt = { x: 0, y: 0 };
  function feedback(j, before) {
    const s = cg.s, hx = sx(hoofPt.x), hy = sy(hoofPt.y);
    if (j === 'perfect' || j === 'good') {
      const big = j === 'perfect';
      cg.combo = big ? cg.combo + 1 : 0; cg.bestCombo = Math.max(cg.bestCombo, cg.combo); cg.flash = big ? 1 : 0.5;
      boing(big ? 1.2 : 0.9); buzz(big ? 25 : 12);
      const k = SCALE[lvNow().id];
      for (let i = 0; i < (big ? 16 : 8); i++) puff(hoofPt.x + rnd(-0.2, 0.2) * k, hoofPt.y - 0.05, rnd(-1.6, 0.4), rnd(-1.4, -0.2), big ? 'spark' : 'dust', rnd(0.03, 0.07), rnd(0.3, 0.7), big ? '#ffe68a' : undefined);
      const t = L(JUDGE[j]) + (big && cg.combo >= 3 ? ` ×${cg.combo}` : '');
      floatText(s.takeoff >= 0 ? T('🦘 大彈跳！', '🦘 Big bounce!') : t, hx + 60, Math.min(hy - 150, ch * 0.42), s.takeoff >= 0, 'judge');
    } else {
      cg.combo = 0;
      tone('triangle', 200, 120, 0.12, 0.08);
      floatText(L(JUDGE[j]), hx + 60, Math.min(hy - 150, ch * 0.42), false, 'judge');
    }
    if (before) renderTalkSoon();
  }
  let talkDirty = false;
  const renderTalkSoon = () => { talkDirty = true; };
  function finish(res) {
    const s = cg.s; cg.endT = 0; cg.down = false;
    $('#stamp')?.classList.remove('down');
    if (res === 'goal') {
      cg.stage = 'goal'; cg.stars = M.stars(s);
      const k = SCALE[lvNow().id];
      confetti(s.x, -1.8 * k, 1); ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1560, 0.1), 480);
      floatText(lvNow().id === 'race' ? T('🏆 第一名！', '🏆 First place!') : T('🎉 安全了！', '🎉 Safe!'), cw * 0.5, ch * 0.35, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-hoofspr-stars', best); }
        unlock(LV_REC[lvNow().id]);
      }
    } else {
      cg.stage = 'fail'; cg.result = res; shake = 0.5;
      tone('sine', 520, 160, 0.5, 0.14);
      if (res === 'ditch') { burst('lowpass', 900, 120, 0.7, 0.4, 0.25); for (let i = 0; i < 20; i++) puff(s.x + 0.4, 0.2, rnd(-1.5, 1.5), rnd(-4, -1.5), 'mud', rnd(0.04, 0.09), 1.2); }
      else if (res === 'stuck') { burst('lowpass', 400, 80, 0.8, 0.35); for (let i = 0; i < 16; i++) puff(s.x + rnd(-0.3, 0.3), -0.05, rnd(-1, 1), rnd(-3, -1), 'mud', rnd(0.03, 0.07), 1); }
      else if (res === 'caught') { tone('sawtooth', 160, 90, 0.35, 0.08, 0.1); }
      else if (res === 'tired') { tone('sine', 300, 180, 0.8, 0.1, 0.1); }
      buzz([60, 40, 90]);
      floatText(res === 'lost' ? T('🥈 差一點！', '🥈 So close!') : T('哎呀！', 'Oops!'), cw * 0.5, ch * 0.35, true);
      if (!cg.demo) unlock('heat');
    }
    cg.result = res; renderPanel();
  }
  let clopN = 0;
  function stepRun(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt * 2.5);
    if (cg.stage === 'run') {
      cg.acc += dt;
      while (cg.acc >= DT && cg.stage === 'run') {
        cg.acc -= DT;
        if ((cg.demo || cg.auto) && M.autoTap(cg.s)) doTap();
        if (cg.stage !== 'run') break;
        const before = cg.s;
        cg.s = M.step(cg.s, DT);
        const s = cg.s;
        if (s.strides > before.strides && s.last === 'miss' && s.lastN !== before.lastN) feedback('miss', before);
        if (before.phase > 0.5 && s.phase < 0.5 && !s.air) { clopN++; clop(lvNow().ground === 'soft'); const k = SCALE[lvNow().id]; for (let i = 0; i < 4; i++) puff(s.x + 0.5 * k + rnd(-0.2, 0.2), -0.03, rnd(-1.2, -0.2), rnd(-0.6, -0.1), lvNow().ground === 'soft' ? 'mud' : 'dust', rnd(0.04, 0.08) * k, rnd(0.3, 0.6)); }
        if (s.air && !before.air) { cg.jumpFrom = s.x; tone('sine', 300, 1100, 0.4, 0.1); buzz(30); }
        if (!s.air && before.air) { clop(false); shake = 0.15; }
        if (s.takeoff >= 0 && before.takeoff < 0) { pop(980, 0.06); renderTalkSoon(); }
        if (s.res) { finish(s.res); break; }
      }
    } else if (cg.stage === 'fail' || cg.stage === 'goal') {
      cg.endT += dt;
      // 結束以後：掠食者和對手再往前一點
      const s = cg.s, l = lvNow();
      if (cg.stage === 'goal' && cg.endT < 1.6) cg.s = { ...s, x: s.x + s.v * (1 - cg.endT / 1.6) * dt, phase: (s.phase + s.f * dt * (1 - cg.endT / 1.6)) % 1 };
      if (l.rivals) cg.s.rivals = cg.s.rivals.map((r, k) => Math.min(l.dist + 4, r + l.rivals[k] * dt));
    }
    // 鏡頭
    const target = cg.s.x - viewW() * (cg.stage === 'ready' ? 0.36 : 0.4);
    camX += (target - camX) * (reduce ? 1 : Math.min(1, dt * 5));
    if (talkDirty) { talkDirty = false; climbKey = ''; }
    updateRun();
  }

  // ---------- 畫跑步的場景 ----------
  function sky(top, mid, low) {
    screen();
    const H = tab === 'run' ? GY + 2 : ch;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, top); g.addColorStop(0.6, mid); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, H);
    world();
  }
  function hills(par, base, amp, col, seed = 0) {
    screen();
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, GY + 2);
    const off = camX * U * par;
    for (let x = 0; x <= cw + 20; x += 16) { const X = x + off; ctx.lineTo(x, base - amp * (0.6 * Math.sin(X * 0.006 + seed) + 0.4 * Math.sin(X * 0.017 + seed * 2))); }
    ctx.lineTo(cw, GY + 2); ctx.fill();
    world();
  }
  function backdrop() {
    const id = lvNow().id;
    if (id === 'forest') {
      sky('#2f5d4a', '#4f8a5e', '#7fb37a');
      screen();
      for (let i = -2; i < 14; i++) { // 遠方的樹幹
        const X = i * 90 - ((camX * U * 0.35) % 90 + 90) % 90;
        ctx.fillStyle = 'rgba(40,70,50,.55)'; ctx.fillRect(X, 0, 22, GY);
        ctx.fillStyle = 'rgba(60,110,70,.5)'; ctx.beginPath(); ctx.arc(X + 11, GY * 0.18, 60, 0, 7); ctx.fill();
      }
      world();
      hills(0.55, GY - 4, 16, '#3e6f45', 1);
    } else if (id === 'grass' || id === 'spring') {
      sky(id === 'grass' ? '#6fb6e6' : '#f2a66a', id === 'grass' ? '#a9d8f0' : '#f6c98e', id === 'grass' ? '#e8f0d8' : '#f7e2b6');
      if (id === 'spring') { screen(); ctx.fillStyle = 'rgba(255,240,190,.9)'; ctx.beginPath(); ctx.arc(cw * 0.78, GY * 0.3, Math.min(60, ch * 0.08), 0, 7); ctx.fill(); world(); }
      hills(0.15, GY - 30, 26, id === 'grass' ? '#9fc77a' : '#d9b276', 2);
      hills(0.4, GY - 6, 14, id === 'grass' ? '#86b55e' : '#c79a5c', 3);
      screen();
      for (let i = -1; i < 8; i++) { // 稀稀落落的樹
        const X = i * 260 - ((camX * U * 0.4) % 260 + 260) % 260 + 60, y = GY - 10;
        ctx.fillStyle = '#5a4030'; ctx.fillRect(X, y - 46, 6, 46);
        ctx.fillStyle = id === 'grass' ? '#4f8a4a' : '#7d8a3e'; ctx.beginPath(); ctx.ellipse(X + 3, y - 52, 34, 14, 0, 0, 7); ctx.fill();
      }
      world();
    } else if (id === 'race') {
      sky('#5aa6e0', '#9fd0ef', '#dceff6');
      screen();
      const off = ((camX * U * 0.3) % 120 + 120) % 120;
      ctx.fillStyle = '#7b8794'; ctx.fillRect(0, GY - 70, cw, 52);
      ctx.fillStyle = '#56616d'; ctx.fillRect(0, GY - 76, cw, 8);
      for (let x = -off; x < cw; x += 7) { ctx.fillStyle = ['#ff8a3d', '#94dfe1', '#ed9fba', '#ffd34d', '#fff'][Math.abs(Math.floor((x + camX * U * 0.3) / 7)) % 5]; ctx.beginPath(); ctx.arc(x, GY - 60 + (Math.floor(x / 7) % 3) * 12 + Math.abs(Math.sin(time * 6 + x)) * (cg.stage === 'goal' ? -3 : -1), 2.6, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#3f8f4e'; ctx.fillRect(0, GY - 18, cw, 18);
      world();
    } else {
      sky('#8fc3e8', '#c9e2f0', '#eef2e2');
      hills(0.08, GY - 70, 40, '#8ea3b8', 4);
      hills(0.2, GY - 26, 20, '#a8b884', 5);
      screen();
      for (let i = -1; i < 5; i++) { // 蒙古包
        const X = i * 420 - ((camX * U * 0.2) % 420 + 420) % 420 + 200, y = GY - 22;
        ctx.fillStyle = '#f4efe4'; ctx.fillRect(X - 18, y - 16, 36, 16); ctx.beginPath(); ctx.moveTo(X - 22, y - 16); ctx.lineTo(X, y - 30); ctx.lineTo(X + 22, y - 16); ctx.fill();
        ctx.fillStyle = '#c8553d'; ctx.fillRect(X - 4, y - 12, 8, 12);
      }
      world();
    }
  }
  function ground() {
    const l = lvNow(), id = l.id, x0 = camX - 1, x1 = camX + viewW() + 1;
    const col = { forest: ['#5a3d24', '#6e4a2c'], grass: ['#a7b45c', '#8c9a48'], spring: ['#c8a565', '#b08c50'], race: ['#9a6a42', '#86583a'], takhi: ['#b7b679', '#9c9c60'] }[id];
    ctx.fillStyle = col[0]; ctx.fillRect(x0, 0, x1 - x0, 20);
    ctx.fillStyle = col[1]; ctx.fillRect(x0, 0, x1 - x0, 0.06);
    // 地上的紋路
    for (let k = Math.floor(x0 / 0.7); k < x1 / 0.7; k++) {
      const x = k * 0.7 + ((k * 37) % 7) * 0.05;
      if (id === 'forest') { ctx.fillStyle = 'rgba(40,25,12,.5)'; ctx.beginPath(); ctx.ellipse(x, 0.25 + (k % 3) * 0.2, 0.18, 0.05, 0, 0, 7); ctx.fill(); if (k % 3 === 0) { ctx.fillStyle = '#4f8a4a'; ctx.beginPath(); ctx.ellipse(x + 0.2, -0.05, 0.16, 0.08, 0, 0, 7); ctx.fill(); } }
      else if (id === 'race') { ctx.fillStyle = 'rgba(60,35,20,.35)'; ctx.fillRect(x, 0.2 + (k % 4) * 0.25, 0.3, 0.03); }
      else { ctx.strokeStyle = id === 'spring' ? '#9c7a3e' : '#6f8a3a'; ctx.lineWidth = 0.03; ctx.beginPath(); for (const d of [-0.06, 0, 0.06]) { ctx.moveTo(x + d, 0); ctx.lineTo(x + d * 2.2, -0.16 - (k % 3) * 0.04); } ctx.stroke(); }
    }
    if (id === 'race') { // 欄杆
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x0, -1.25, x1 - x0, 0.07);
      for (let k = Math.floor(x0 / 2); k < x1 / 2; k++) ctx.fillRect(k * 2, -1.25, 0.06, 1.25);
    }
    // 溝
    for (const X of l.ditches) {
      if (X + M.DITCH_W < x0 || X > x1) continue;
      ctx.fillStyle = '#2a1c10'; ctx.fillRect(X, -0.01, M.DITCH_W, 20);
      ctx.fillStyle = '#4a3220'; ctx.fillRect(X, 0, 0.08, 20); ctx.fillRect(X + M.DITCH_W - 0.08, 0, 0.08, 20);
      ctx.fillStyle = 'rgba(120,170,200,.5)'; ctx.fillRect(X + 0.08, 1.2, M.DITCH_W - 0.16, 0.25);
    }
    // 終點
    const D = l.dist;
    if (D > x0 - 4 && D < x1 + 4) {
      if (id === 'race') { for (let r = 0; r < 8; r++) for (let c = 0; c < 2; c++) { ctx.fillStyle = (r + c) % 2 ? '#111' : '#fff'; ctx.fillRect(D + c * 0.12, -2.4 + r * 0.12, 0.12, 0.12); } ctx.fillStyle = '#ddd'; ctx.fillRect(D, -2.4, 0.05, 2.4); }
      else if (id === 'forest') { ctx.fillStyle = '#2f6b3a'; for (const [dx, dy, r] of [[0.6, -0.5, 0.7], [1.4, -0.6, 0.8], [2.1, -0.45, 0.6], [1.0, -1.0, 0.6]]) { ctx.beginPath(); ctx.arc(D + dx, dy, r, 0, 7); ctx.fill(); } }
      else if (id === 'grass') { for (let k = 0; k < 4; k++) { ctx.fillStyle = '#5a4030'; ctx.fillRect(D + 1 + k * 1.1, -2.2, 0.14, 2.2); ctx.fillStyle = '#3f7a3e'; ctx.beginPath(); ctx.arc(D + 1.07 + k * 1.1, -2.4, 0.8, 0, 7); ctx.fill(); } }
      else if (id === 'spring') { ctx.fillStyle = '#5aa6d6'; ctx.beginPath(); ctx.ellipse(D + 2.2, 0.15, 1.8, 0.22, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(D + 1.4, 0.1, 0.6, 0.03); }
      else { for (let k = 0; k < 3; k++) horse(D + 1.6 + k * 1.3, 0, 0.62 - k * 0.05, { phase: 0.2, still: true, coat: COAT.takhi, foot: 'one', mu: 'high', face: k === 1 ? -1 : 1, tail: k }); }
      if (id !== 'race') label(`🏁 ${L(LT().goal)}`, D + 1, -(narrow ? 2.2 : 2.6) * Math.max(0.6, SCALE[id]) - 0.3, { size: narrow ? 12 : 14, color: '#fff3d6' });
    }
  }
  /** 腿：從關節 (jx, jy) 往下，上段角度 a、膝蓋彎 b。回傳蹄的位置。 */
  function leg(jx, jy, a, b, k, o, isTap) {
    const u = 0.58 * k, lo = 0.62 * k;
    const kx = jx + Math.sin(a) * u, ky = jy + Math.cos(a) * u;
    const a2 = a - b, hx = kx + Math.sin(a2) * lo, hy = ky + Math.cos(a2) * lo;
    const heavy = o.mu === 'low';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // 上段（肌肉在上面就很粗）
    ctx.strokeStyle = o.far ? o.coat.dark : o.coat.body; ctx.lineWidth = (heavy ? 0.13 : 0.2) * k;
    ctx.beginPath(); ctx.moveTo(jx, jy); ctx.lineTo(kx, ky); ctx.stroke();
    // 下段
    ctx.strokeStyle = o.far ? o.coat.dark : o.coat.leg; ctx.lineWidth = 0.065 * k;
    ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(hx, hy); ctx.stroke();
    if (heavy) { ctx.fillStyle = o.far ? '#6e3a2a' : '#b5553e'; ctx.save(); ctx.translate((kx + hx) / 2, (ky + hy) / 2); ctx.rotate(-a2); ctx.beginPath(); ctx.ellipse(0, 0, 0.09 * k, 0.2 * k, 0, 0, 7); ctx.fill(); ctx.restore(); }
    // 彈簧（踩的那一隻腳）
    if (isTap && !o.still) {
      const sq = o.squeeze || 0, hot = sq >= M.PERFECT;
      const bx = mix(kx, hx, 0.35), by = mix(ky, hy, 0.35), ex = mix(kx, hx, 0.92), ey = mix(ky, hy, 0.92);
      const nx = -(ey - by), ny = ex - bx, nl = Math.hypot(nx, ny) || 1, side = 0.07 * k;
      ctx.strokeStyle = o.glow > 0 ? `rgba(255,255,255,${0.6 + 0.4 * o.glow})` : hot ? '#ffd34d' : sq > 0.4 ? '#b6f0ee' : '#7fd6e0';
      ctx.lineWidth = (hot ? 0.035 : 0.025) * k * (1 + sq * 0.6);
      ctx.beginPath();
      const n = 7;
      for (let i = 0; i <= n; i++) { const t = i / n, w = (i % 2 ? 1 : -1) * side * (1 + sq * 0.8) * (i === 0 || i === n ? 0 : 1); ctx.lineTo(mix(bx, ex, t) + (nx / nl) * (w - side * 1.3), mix(by, ey, t) + (ny / nl) * (w - side * 1.3)); }
      ctx.stroke();
      if (hot) { ctx.fillStyle = 'rgba(255,211,77,.25)'; ctx.beginPath(); ctx.arc(hx, hy, 0.28 * k, 0, 7); ctx.fill(); }
    }
    // 腳
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-a2 * 0.5);
    if (o.foot === 'pad') {
      ctx.fillStyle = o.far ? '#3a2416' : '#4a2e1c'; ctx.beginPath(); ctx.ellipse(0.03 * k, 0, 0.12 * k, 0.06 * k, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#2a1a10'; for (const dx of [-0.07, 0.0, 0.07, 0.13]) { ctx.beginPath(); ctx.arc(dx * k + 0.02 * k, 0.04 * k, 0.03 * k, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#e8a6a0'; ctx.beginPath(); ctx.ellipse(0.02 * k, 0.05 * k, 0.07 * k, 0.025 * k, 0, 0, 7); ctx.fill();
    } else {
      if (o.foot === 'three') { ctx.fillStyle = '#2a1a10'; for (const dx of [-0.08, 0.1]) { ctx.beginPath(); ctx.ellipse(dx * k, -0.02 * k, 0.035 * k, 0.03 * k, 0, 0, 7); ctx.fill(); } }
      ctx.fillStyle = '#1e140c'; ctx.beginPath(); ctx.moveTo(-0.05 * k, -0.04 * k); ctx.lineTo(0.06 * k, -0.04 * k); ctx.lineTo(0.08 * k, 0.05 * k); ctx.lineTo(-0.07 * k, 0.05 * k); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    return { x: hx, y: hy };
  }
  const OFF = [0, 0.1, 0.56, 0.46];   // 近前腳（踩的那隻）、遠前腳、近後腳、遠後腳
  function legAng(p, tuck) {
    if (tuck) return [0.55, 1.5];
    if (p < M.STANCE) return [0.42 - 0.84 * (p / M.STANCE), 0];
    const u = (p - M.STANCE) / (1 - M.STANCE);
    return [-0.42 + 0.84 * u, 1.15 * Math.sin(Math.PI * u)];
  }
  /** 馬（面向右）。x 是身體中間，y 是地面。 */
  function horse(x, y, k, o) {
    const c = o.coat, face = o.face || 1, ph = o.phase || 0;
    const sq = o.still ? 0 : M.squeeze(ph);
    const bob = o.still ? 0 : (ph < M.STANCE ? sq * 0.08 : -0.06 * Math.sin(Math.PI * (ph - M.STANCE) / (1 - M.STANCE))) * k;
    ctx.save(); ctx.translate(x, y + (o.dy || 0)); if (o.rot) ctx.rotate(o.rot); ctx.scale(face, 1);
    const by = -1.22 * k + bob;
    const tap = { x, y };
    // 遠的腳
    for (const i of [1, 3]) { const [a, b] = legAng((ph + OFF[i]) % 1, o.tuck); leg((i < 2 ? 0.5 : -0.5) * k, by + 0.1 * k, i < 2 ? a : -a * 0.9, i < 2 ? b : -b * 0.7, k, { ...o, far: true }, false); }
    // 尾巴
    ctx.strokeStyle = c.mane; ctx.lineWidth = 0.09 * k; ctx.lineCap = 'round';
    const tw = Math.sin(time * 6 + (o.tail || 0)) * 0.12;
    ctx.beginPath(); ctx.moveTo(-0.68 * k, by - 0.1 * k); ctx.quadraticCurveTo(-1.05 * k, by + (0.1 + tw) * k, -0.95 * k, by + 0.55 * k); ctx.stroke();
    // 身體
    ctx.fillStyle = c.body; ctx.beginPath(); ctx.ellipse(0, by, 0.78 * k, 0.33 * k, 0, 0, 7); ctx.fill();
    ctx.fillStyle = c.belly; ctx.beginPath(); ctx.ellipse(0, by + 0.16 * k, 0.6 * k, 0.15 * k, 0, 0, Math.PI); ctx.fill();
    if (o.race) { ctx.fillStyle = '#d23a3a'; ctx.fillRect(-0.25 * k, by - 0.3 * k, 0.42 * k, 0.36 * k); ctx.fillStyle = '#fff'; ctx.font = `800 ${0.22 * k}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('7', -0.04 * k, by - 0.12 * k); }
    if (lvNow().id === 'forest' && c === COAT.forest) { ctx.fillStyle = 'rgba(230,200,150,.55)'; for (const [dx, dy] of [[-0.3, -0.1], [0, -0.15], [0.3, -0.08], [-0.15, 0.02], [0.2, 0.04]]) { ctx.beginPath(); ctx.arc(dx * k, by + dy * k, 0.045 * k, 0, 7); ctx.fill(); } }
    // 脖子和頭
    ctx.fillStyle = c.body;
    ctx.beginPath(); ctx.moveTo(0.45 * k, by - 0.25 * k); ctx.lineTo(0.92 * k, by - 0.8 * k); ctx.lineTo(1.1 * k, by - 0.62 * k); ctx.lineTo(0.75 * k, by + 0.05 * k); ctx.fill();
    ctx.save(); ctx.translate(1.05 * k, by - 0.72 * k); ctx.rotate(0.55);
    ctx.fillStyle = c.body; ctx.beginPath(); ctx.ellipse(0.16 * k, 0, 0.32 * k, 0.13 * k, 0, 0, 7); ctx.fill();
    ctx.fillStyle = c.muzzle || c.dark; ctx.beginPath(); ctx.ellipse(0.4 * k, 0.02 * k, 0.1 * k, 0.1 * k, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0.43 * k, -0.02 * k, 0.018 * k, 0, 7); ctx.fill();
    // 眼睛
    if (o.mood === 'happy') { ctx.strokeStyle = '#111'; ctx.lineWidth = 0.025 * k; ctx.beginPath(); ctx.arc(0.08 * k, -0.04 * k, 0.04 * k, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    else if (o.mood === 'dizzy') { ctx.strokeStyle = '#111'; ctx.lineWidth = 0.02 * k; ctx.beginPath(); ctx.arc(0.08 * k, -0.04 * k, 0.04 * k, time * 8, time * 8 + 5); ctx.stroke(); }
    else { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0.08 * k, -0.05 * k, 0.035 * k, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0.09 * k, -0.06 * k, 0.012 * k, 0, 7); ctx.fill(); }
    if (o.mood === 'tired') { ctx.fillStyle = '#e86a7a'; ctx.beginPath(); ctx.ellipse(0.46 * k, 0.12 * k, 0.03 * k, 0.07 * k, 0, 0, 7); ctx.fill(); }
    // 耳朵
    ctx.fillStyle = c.dark; ctx.beginPath(); ctx.moveTo(-0.08 * k, -0.1 * k); ctx.lineTo(-0.02 * k, -0.3 * k); ctx.lineTo(0.05 * k, -0.1 * k); ctx.fill();
    ctx.restore();
    // 鬃毛
    ctx.strokeStyle = c.mane; ctx.lineWidth = (c === COAT.takhi ? 0.1 : 0.07) * k; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.moveTo(0.5 * k, by - 0.3 * k); ctx.lineTo(0.98 * k, by - 0.88 * k); ctx.stroke();
    if (c === COAT.takhi) { ctx.strokeStyle = c.mane; ctx.lineWidth = 0.025 * k; for (let i = 0; i < 6; i++) { const t = i / 5, px = mix(0.5, 0.98, t) * k, py = by + mix(-0.3, -0.88, t) * k; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 0.06 * k, py - 0.08 * k); ctx.stroke(); } }
    // 近的腳
    for (const i of [2, 0]) {
      const [a, b] = legAng((ph + OFF[i]) % 1, o.tuck);
      const h = leg((i < 2 ? 0.5 : -0.5) * k, by + 0.1 * k, i < 2 ? a : -a * 0.9, i < 2 ? b : -b * 0.7, k, { ...o, squeeze: sq }, i === 0);
      if (i === 0) tap.x = x + h.x * face, tap.y = y + (o.dy || 0) + h.y;
    }
    ctx.restore();
    return tap;
  }
  /** 掠食者（狼的樣子，示意）。 */
  function beast(x, k, col, ph, lunge = 0) {
    ctx.save(); ctx.translate(x, 0);
    const by = -0.62 * k - Math.abs(Math.sin(ph * Math.PI)) * 0.08 * k;
    ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = 0.08 * k;
    for (const [jx, o] of [[0.35, 0], [0.4, 0.5], [-0.35, 0.25], [-0.3, 0.75]]) { const a = Math.sin((ph + o) * Math.PI * 2) * 0.6; ctx.beginPath(); ctx.moveTo(jx * k, by); ctx.lineTo(jx * k + Math.sin(a) * 0.6 * k, by + Math.cos(a) * 0.6 * k); ctx.stroke(); }
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, by, 0.55 * k, 0.2 * k, 0, 0, 7); ctx.fill();
    ctx.lineWidth = 0.1 * k; ctx.beginPath(); ctx.moveTo(-0.5 * k, by - 0.05 * k); ctx.quadraticCurveTo(-0.85 * k, by - 0.1 * k, -0.95 * k, by + 0.15 * k); ctx.stroke();
    ctx.save(); ctx.translate((0.6 + lunge * 0.15) * k, by - 0.15 * k);
    ctx.beginPath(); ctx.ellipse(0, 0, 0.22 * k, 0.14 * k, 0.2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0.1 * k, 0); ctx.lineTo(0.42 * k, 0.04 * k); ctx.lineTo(0.12 * k, 0.12 * k); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-0.1 * k, -0.08 * k); ctx.lineTo(-0.04 * k, -0.28 * k); ctx.lineTo(0.04 * k, -0.1 * k); ctx.fill();
    ctx.fillStyle = '#ffe14d'; ctx.beginPath(); ctx.arc(0.06 * k, -0.04 * k, 0.03 * k, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; for (const d of [0.2, 0.28]) { ctx.beginPath(); ctx.moveTo(d * k, 0.04 * k); ctx.lineTo((d + 0.03) * k, 0.1 * k); ctx.lineTo((d + 0.06) * k, 0.045 * k); ctx.fill(); }
    ctx.restore(); ctx.restore();
  }
  function drawRun() {
    const s = cg.s, l = lvNow(), id = l.id, k = SCALE[id], coat = COAT[id];
    backdrop();
    ground();
    // 對手（後面的跑道）
    if (l.rivals) {
      const rc = [{ ...COAT.race, body: '#9a6a3a', leg: '#5a3a20' }, { ...COAT.race, body: '#3a3a3a', leg: '#1a1a1a', mane: '#000' }, { ...COAT.race, body: '#c8b8a0', leg: '#8a7a60', mane: '#6a5a40', belly: '#e0d4c0' }];
      s.rivals.forEach((r, i) => { ctx.save(); ctx.translate(0, -0.28 - i * 0.12); horse(r, 0, k * 0.88, { phase: (time * (0.95 + i * 0.07) + i * 0.3) % 1, coat: rc[i], foot: 'one', mu: 'high' }); ctx.restore(); });
    }
    // 掠食者
    if (s.pred !== null) {
      const pk = id === 'forest' ? 0.55 : id === 'takhi' ? 0.85 : 0.9, col = id === 'takhi' ? '#7d7f86' : id === 'forest' ? '#4a3a2e' : '#5e4a3a';
      const near = cg.stage === 'fail' && cg.result === 'caught';
      const px = near ? s.x - 0.9 * k : s.pred;
      if (id === 'takhi') beast(px - 1.4, pk * 0.92, '#686a72', (time * 1.7 + 0.4) % 1);
      beast(px, pk, col, (time * (cg.stage === 'run' ? 1.8 : near ? 0.3 : 1)) % 1, near ? Math.abs(Math.sin(time * 6)) : 0);
    }
    // 馬
    let dy = 0, rot = 0, mood = '', tuck = false, still = false, x = s.x, phase = s.phase;
    if (s.air) { const t = clamp((s.x - s.air.from) / (s.air.to - s.air.from), 0, 1); dy = -Math.sin(Math.PI * t) * 1.1 * k; tuck = true; rot = (0.5 - t) * -0.35; }
    if (l.ground === 'soft') dy += s.sink * 0.45 * k;
    if (cg.stage === 'ready') { still = true; phase = 0.2; }
    if (cg.stage === 'goal') { mood = 'happy'; if (cg.endT > 1.6) still = true; }
    if (cg.stage === 'fail') {
      const t = cg.endT, r = cg.result;
      still = true; mood = 'dizzy';
      if (r === 'caught') { rot = -Math.min(1, t * 3) * 0.5; dy = -Math.sin(Math.min(1, t * 3) * Math.PI) * 0.4 * k; }
      if (r === 'tired') { mood = 'tired'; rot = -0.2 * Math.min(1, t * 2); dy = 0.25 * k * Math.min(1, t * 2); }
      if (r === 'stuck') { dy = 0.55 * k + Math.sin(time * 9) * 0.02; }
      if (r === 'ditch') { const X = l.ditches[s.nextDitch - 1] ?? s.x; x = mix(s.x, X + M.DITCH_W * 0.5, Math.min(1, t * 2)); dy = Math.min(1.5, t * t * 9) * k; rot = Math.min(0.9, t * 2); }
      if (r === 'lost') { mood = ''; still = false; phase = (time * 0.5) % 1; }
    }
    hoofPt = horse(x, 0, k, { phase, squeeze: 0, coat, foot: s.foot, mu: s.mu, dy, rot, tuck, still, mood, race: id === 'race', glow: cg.flash });
    // 泥巴蓋住陷下去的腳
    if (l.ground === 'soft' && (s.sink > 0.05 || (cg.stage === 'fail' && cg.result === 'stuck'))) { ctx.fillStyle = '#5a3d24'; ctx.beginPath(); ctx.ellipse(x, 0.05, 1.1 * k, 0.12 + s.sink * 0.2 * k, 0, 0, 7); ctx.fill(); }
    drawParts();
    if (s.pred !== null && sx(s.pred) < 30 && cg.stage !== 'goal') text(`◀ ${L(LT().pred)} ${Math.max(0, s.x - s.pred).toFixed(0)} m`, 10, GY - 1.6 * U * Math.max(0.6, k), { size: narrow ? 12 : 13.5, color: '#ffd0c4', align: 'left' });
    // 字
    const lt = LT();
    text(`${lt.ico} ${T(`第 ${cg.lv + 1} 關：`, `Level ${cg.lv + 1}: `)}${L(lt.name)}`, cw / 2, 18, { size: narrow ? 13.5 : 15.5 });
    text(cg.demo ? T('👀 隊長示範', '👀 Captain demo') : `${L(lt.era)} · ${T(`第 ${cg.tries} 次`, `Try ${cg.tries}`)}`, cw / 2, 38, { size: narrow ? 11.5 : 12.5, color: '#fff3d6' });
    if (cg.stage === 'ready') readyInset();
    else { staminaBox(); progressBox(); timingBar(); }
    if (cg.stage === 'run' && cg.combo >= 3) text(T(`連續完美 ×${cg.combo}`, `Perfect streak ×${cg.combo}`), narrow ? cw - 10 : cw / 2, narrow ? 112 : 64, { size: narrow ? 12 : 14, color: '#ffe68a', align: narrow ? 'right' : 'center' });
  }
  /** 準備畫面：右邊放大的一條腿，照選的腿擺動，看擺得多快。 */
  function readyInset() {
    screen();
    const s = cg.s, w = Math.min(170, cw * 0.36), h = Math.min(230, ch - 130), x0 = cw - w - 10, y0 = 60;
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 14); ctx.fill();
    const f = M.cadence(s.foot, s.mu), hx = x0 + w / 2, hy = y0 + 42, len = h - 96;
    const ang = 0.55 * Math.sin(time * Math.PI * 2 * f * M.SWING_SHOW);
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-ang);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = s.mu === 'high' ? 20 : 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len * 0.48); ctx.stroke();
    ctx.strokeStyle = '#5e3a22'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, len * 0.48); ctx.lineTo(0, len); ctx.stroke();
    const mr = M.MUSCLE_R[s.mu] * len;
    ctx.fillStyle = '#d4553e'; ctx.beginPath(); ctx.ellipse(0, mr, 15, 24, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `16px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💪', 0, mr);
    const fw = { pad: 22, three: 15, one: 11 }[s.foot];
    ctx.fillStyle = '#1e140c'; ctx.beginPath(); ctx.ellipse(0, len + 5, fw, 8, 0, 0, 7); ctx.fill();
    if (s.foot === 'pad') { ctx.fillStyle = '#e8a6a0'; ctx.beginPath(); ctx.ellipse(0, len + 8, fw * 0.6, 4, 0, 0, 7); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = '#c9cfd8'; ctx.beginPath(); ctx.arc(hx, hy, 7, 0, 7); ctx.fill();
    world();
    text(T('你的腿', 'Your leg'), hx, y0 + 16, { size: narrow ? 12 : 13, color: '#fff3d6' });
    text(T(`擺腿 ${(f * 2).toFixed(1)} 次／秒`, `${(f * 2).toFixed(1)} swings/s`), hx, y0 + h - 34, { size: narrow ? 11.5 : 13, color: '#9fe3b4' });
    text(`${'♪'.repeat(clamp(Math.round(f * 4) - 1, 1, 5))}`, hx, y0 + h - 14, { size: 14, color: '#ffe68a' });
  }
  function staminaBox() {
    screen();
    const s = cg.s, w = narrow ? Math.min(150, cw * 0.4) : 180, x0 = 8, y0 = 56, h = 34;
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 10); ctx.fill();
    ctx.font = `800 ${narrow ? 12 : 13}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
    ctx.fillText(T('⚡ 體力', '⚡ Stamina'), x0 + 8, y0 + 12);
    ctx.textAlign = 'right'; ctx.fillStyle = s.stamina > 30 ? '#fff' : '#ff9b8a'; ctx.fillText(`${Math.round(s.stamina)}`, x0 + w - 8, y0 + 12);
    ctx.fillStyle = '#0b1626'; ctx.fillRect(x0 + 8, y0 + 22, w - 16, 7);
    ctx.fillStyle = s.stamina > 50 ? '#5be28a' : s.stamina > 25 ? '#ffc34d' : '#ff6b5a'; ctx.fillRect(x0 + 8, y0 + 22, (w - 16) * s.stamina / 100, 7);
    world();
  }
  function progressBox() {
    screen();
    const s = cg.s, l = lvNow(), w = narrow ? Math.min(180, cw * 0.46) : 250, x0 = cw - w - 8, y0 = 56, h = 34;
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 10); ctx.fill();
    const a = x0 + 14, b = x0 + w - 22, my = y0 + 19, X = (v) => mix(a, b, clamp(v / l.dist, 0, 1));
    ctx.strokeStyle = '#2a3f55'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a, my); ctx.lineTo(b, my); ctx.stroke();
    ctx.strokeStyle = '#94dfe1'; ctx.beginPath(); ctx.moveTo(a, my); ctx.lineTo(X(s.x), my); ctx.stroke();
    for (const d of l.ditches) { ctx.fillStyle = '#2a1c10'; ctx.fillRect(X(d) - 2, my - 6, 4, 12); }
    ctx.font = `${narrow ? 12 : 14}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🏁', b + 10, my - 1);
    if (l.rivals) s.rivals.forEach((r, i) => { ctx.fillStyle = ['#c9a06a', '#9aa0a8', '#e8e0d0'][i]; ctx.beginPath(); ctx.arc(X(r), my + 7, 4, 0, 7); ctx.fill(); });
    if (s.pred !== null) { ctx.fillStyle = '#ff6b5a'; ctx.beginPath(); ctx.arc(X(Math.max(0, s.pred)), my, 5, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(X(s.x), my, 6.5, 0, 7); ctx.fill(); ctx.strokeStyle = '#2a1406'; ctx.lineWidth = 2; ctx.stroke();
    world();
  }
  /** 下面的節奏線：腿在空中擺（灰色）→ 蹄落地、彈簧壓緊（黃色，正中間綠色＝最緊）。 */
  function timingBar() {
    if (cg.stage !== 'run') return;
    screen();
    const s = cg.s, w = Math.min(440, cw - 40), x0 = (cw - w) / 2, y0 = ch - 52, h = 18, ST = M.STANCE;
    const P = (ph) => x0 + w * (((ph + (1 - ST)) % 1));
    ctx.fillStyle = 'rgba(7,14,28,.75)'; ctx.beginPath(); ctx.roundRect(x0 - 8, y0 - 8, w + 16, h + 16, 12); ctx.fill();
    ctx.fillStyle = '#2a3f55'; ctx.fillRect(x0, y0, w * (1 - ST), h);
    const jump = s.takeoff >= 0;
    // 踩在地上的時候
    const lo = (q) => Math.asin(q) / Math.PI * ST, sa = P(0), sb = x0 + w;
    ctx.fillStyle = jump ? '#7a4a12' : '#4a4020'; ctx.fillRect(sa, y0, sb - sa, h);
    ctx.fillStyle = jump ? '#ffb84d' : '#d8c04a'; ctx.fillRect(P(lo(M.GOOD)), y0, P(ST - lo(M.GOOD)) - P(lo(M.GOOD)), h);
    ctx.fillStyle = '#5be28a'; ctx.fillRect(P(lo(M.PERFECT)), y0, P(ST - lo(M.PERFECT)) - P(lo(M.PERFECT)), h);
    ctx.font = `800 ${narrow ? 11 : 12}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#c6d3e0'; ctx.fillText(s.air ? T('🦘 飛～', '🦘 Flying~') : T('腿在空中擺 →', 'Leg swinging →'), x0 + w * (1 - ST) / 2, y0 + h / 2);
    ctx.fillStyle = '#0b2a18'; ctx.fillText(jump ? '🦘' : T('踩！', 'Stamp!'), P(ST / 2), y0 + h / 2);
    if (!s.air) {
      const mx = P(s.phase), done = s.tapped;
      ctx.fillStyle = done ? (s.last === 'perfect' ? '#5be28a' : '#ffd34d') : '#fff';
      ctx.beginPath(); ctx.moveTo(mx, y0 - 2); ctx.lineTo(mx - 7, y0 - 11); ctx.lineTo(mx + 7, y0 - 11); ctx.fill();
      ctx.fillRect(mx - 1.5, y0 - 2, 3, h + 4);
    }
    world();
  }

  // ---------- 玩法二：演化時光機 ----------
  function setStation(st) { if (tm.swing && tm.swing.t < M.SWING_SEC) return; tm.st = st; tm.wrong = null; parts.length = 0; pop(620, 0.08); renderPanel(); }
  function chew() {
    if (tab !== 'lab' || tm.st !== 'teeth' || tm.c.res) return;
    ac();
    tm.c = M.chew(tm.c); tm.biteT = 1;
    burst('highpass', 3200, 1800, 0.08, 0.08); tone('triangle', 160, 90, 0.06, 0.06);
    for (let i = 0; i < 6; i++) puff(rnd(-60, 60), -40, rnd(-80, 80), rnd(-120, -30), 'spark', rnd(3, 6), 0.5, tm.food === 'grass' ? '#e8f6ff' : '#9fe3b4');
    if (tm.c.res === 'worn') { tm.worn++; tone('sine', 400, 140, 0.5, 0.12); buzz([50, 30, 70]); floatText(T('牙齒磨光了！', 'Worn down!'), cw * 0.5, ch * 0.35, true); }
    if (tm.c.res === 'ok') {
      ding(); setTimeout(() => ding(), 200);
      if (tm.food === 'grass' && tm.tooth === 'high') { if (!labDone.teeth) { labDone.teeth = true; save('kidsci-hoofspr-lab', labDone); confetti(0, -120, 50); } floatText(T('🦷 撐過乾季！', '🦷 Made it through the dry season!'), cw * 0.5, ch * 0.35, true); }
      else floatText(T('🍃 樹葉很軟', '🍃 Leaves are soft'), cw * 0.5, ch * 0.35);
    }
    renderPanel();
  }
  function setTooth(kind, v) {
    if (tm.c.bites > 0 && !tm.c.res) return;
    if (kind === 'tooth') tm.tooth = v; else tm.food = v;
    tm.c = M.chewStart(tm.tooth, tm.food); pop(700, 0.07); renderPanel();
  }
  function setLabLeg(kind, v) { if (tm.swing && tm.swing.t < M.SWING_SEC) return; if (kind === 'foot') tm.foot = v; else tm.mu = v; tm.swing = null; pop(700, 0.07); renderPanel(); }
  function startSwing() {
    if (tm.swing && tm.swing.t < M.SWING_SEC) return;
    ac(); tm.swing = { t: 0, a: 0, b: 0 }; tone('sine', 400, 700, 0.2, 0.08); renderPanel();
  }
  function kurtPick(id) {
    if (tm.kurt.includes(id)) return;
    ac();
    const want = M.KURT[tm.kurt.length];
    if (id === want) {
      tm.kurt = [...tm.kurt, id]; tm.wrong = null; pop(700 + tm.kurt.length * 120, 0.1);
      if (tm.kurt.length === M.KURT.length) {
        ding(); setTimeout(() => ding(), 220); confetti(200, -80, 50);
        if (!labDone.kurt) { labDone.kurt = true; save('kidsci-hoofspr-lab', labDone); }
        unlock('kurt'); floatText(T('🧬 Kurt 的故事排好了！', '🧬 Kurt’s story is in order!'), cw * 0.5, ch * 0.35, true);
      }
    } else { tm.wrong = id; tone('sine', 300, 180, 0.3, 0.1); }
    renderPanel();
  }
  function resetLab() { tm.c = M.chewStart(tm.tooth, tm.food); tm.swing = null; tm.kurt = []; tm.wrong = null; renderPanel(); }
  function stepLab(dt) {
    stepParts(dt, 60);
    tm.biteT = Math.max(0, tm.biteT - dt * 5);
    const sw = tm.swing;
    if (sw && sw.t < M.SWING_SEC) {
      const t0 = sw.t; sw.t = Math.min(M.SWING_SEC, sw.t + dt);
      const fa = M.cadence('pad', 'low') * M.SWING_SHOW, fb = M.cadence(tm.foot, tm.mu) * M.SWING_SHOW;
      const ca = Math.floor(sw.t * fa + 1e-9), cb = Math.floor(sw.t * fb + 1e-9);
      if (cb > sw.b) { sw.b = cb; tone('sine', 900, 700, 0.08, 0.06); }
      if (ca > sw.a) { sw.a = ca; tone('sine', 500, 400, 0.08, 0.05); }
      if (sw.t >= M.SWING_SEC && t0 < M.SWING_SEC) {
        if (sw.b >= M.SWING_GOAL) { ding(); setTimeout(() => ding(), 200); confetti(220, -140, 50); if (!labDone.swing) { labDone.swing = true; save('kidsci-hoofspr-lab', labDone); } floatText(T(`擺了 ${sw.b} 下！`, `${sw.b} swings!`), cw * 0.5, ch * 0.3, true); }
        else { tone('triangle', 300, 200, 0.3, 0.08); floatText(T(`${sw.b} 下，還不夠快`, `${sw.b} swings, not fast enough`), cw * 0.5, ch * 0.3); }
        renderPanel();
      }
    }
    if (labDone.teeth && labDone.swing && labDone.kurt && !tm.done) { tm.done = true; renderPanel(); }
    updateLab();
  }
  function drawTeeth() {
    sky('#1c2440', '#2b3156', '#3a3050');
    world();
    const c = tm.c, H = M.TEETH[c.tooth], h = c.h, k = 2.2, gum = 120, bite = ease(tm.biteT);
    // 牙齦和牙根
    ctx.fillStyle = '#e88a9a'; ctx.beginPath(); ctx.roundRect(-210, gum, 300, 60, 20); ctx.fill();
    ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.moveTo(-120, gum + 10); ctx.lineTo(-110, gum + 120); ctx.lineTo(-80, gum + 120); ctx.lineTo(-70, gum + 10); ctx.moveTo(-30, gum + 10); ctx.lineTo(-20, gum + 120); ctx.lineTo(10, gum + 120); ctx.lineTo(20, gum + 10); ctx.fill();
    // 原來的高度（虛線）
    ctx.setLineDash([8, 6]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.strokeRect(-140, gum - H * k, 180, H * k); ctx.setLineDash([]);
    // 牙冠
    const top = gum - h * k;
    ctx.fillStyle = '#fbf7ec'; ctx.beginPath(); ctx.roundRect(-140, top, 180, gum - top + 6, [10, 10, 4, 4]); ctx.fill();
    ctx.fillStyle = '#e7d5aa'; for (let i = 0; i < 3; i++) ctx.fillRect(-120 + i * 55, top + 4, 28, Math.max(0, gum - top - 10));   // 琺瑯質的摺
    ctx.strokeStyle = '#c4b088'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-140, top); ctx.lineTo(40, top); ctx.stroke();
    // 上面咬下來
    const jy = mix(-340, top - 20, bite);
    ctx.fillStyle = '#d9cfb8'; ctx.beginPath(); ctx.roundRect(-150, jy - 60, 200, 60, 10); ctx.fill();
    ctx.fillStyle = '#e88a9a'; ctx.fillRect(-160, jy - 90, 220, 34);
    // 食物
    if (c.food === 'grass') {
      ctx.strokeStyle = '#7fbf4a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const x = 160 + i * 26; ctx.beginPath(); ctx.moveTo(x, 200); ctx.quadraticCurveTo(x + 20, 60, x + Math.sin(time * 2 + i) * 14, -40 - (i % 3) * 30); ctx.stroke(); }
      for (let i = 0; i < 14; i++) { const x = 170 + (i * 47) % 220, y = 150 - ((i * 73) % 200); ctx.fillStyle = `rgba(230,246,255,${0.5 + 0.5 * Math.sin(time * 5 + i)})`; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); }
      label(T('✨ 草裡有矽，像砂紙', '✨ Silica in grass, like sandpaper'), 260, -120, { size: narrow ? 11 : 14, color: '#e6f2ff' });
    } else {
      ctx.fillStyle = '#4f9a4a'; for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(200 + (i % 3) * 70, 40 + Math.floor(i / 3) * 90); ctx.rotate(0.4 * Math.sin(time + i)); ctx.beginPath(); ctx.ellipse(0, 0, 40, 18, 0.5, 0, 7); ctx.fill(); ctx.restore(); }
      label(T('🍃 樹葉軟軟的', '🍃 Soft leaves'), 260, -120, { size: narrow ? 11 : 14, color: '#d7f5e0' });
    }
    drawParts();
    label(c.tooth === 'high' ? T('高冠齒', 'High-crowned tooth') : T('矮牙齒', 'Low-crowned tooth'), -50, gum + 150, { size: narrow ? 12 : 15, color: '#fff3d6' });
    label(T(`吃了 ${c.bites} / ${M.BITES} 口`, `${c.bites} / ${M.BITES} mouthfuls`), -50, -285, { size: narrow ? 14 : 18 });
    // 乾季進度
    screen();
    const bw = Math.min(260, cw * 0.5), bx = (cw - bw) / 2, byy = sy(-262);
    ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, byy, bw, 8); ctx.fillStyle = '#ffc34d'; ctx.fillRect(bx, byy, bw * c.bites / M.BITES, 8);
    world();
    if (c.res === 'worn') label(T('😬 牙齒磨光了！', '😬 Worn right down!'), -50, gum - 30, { size: narrow ? 15 : 20, color: '#ffb2a2' });
  }
  function drawSwing() {
    sky('#1c2440', '#28345a', '#33304e');
    world();
    const sw = tm.swing, t = sw ? sw.t : 0, run = sw && sw.t < M.SWING_SEC;
    const legs = [{ x: -210, foot: 'pad', mu: 'low', name: T('始祖馬的腿', 'Dawn horse leg'), n: sw ? sw.a : 0 }, { x: 210, foot: tm.foot, mu: tm.mu, name: T('你的腿', 'Your leg'), n: sw ? sw.b : 0 }];
    for (const g of legs) {
      const f = M.cadence(g.foot, g.mu) * M.SWING_SHOW, a = run ? 0.6 * Math.sin(Math.PI * 2 * f * t - Math.PI / 2) * -1 : 0.6 * Math.sin(time * 1.2) * 0.15, len = 330, top = -230;
      ctx.fillStyle = '#3a4a60'; ctx.fillRect(g.x - 90, top - 30, 180, 22);
      ctx.save(); ctx.translate(g.x, top); ctx.rotate(-a);
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#8a5a3a'; ctx.lineWidth = g.mu === 'high' ? 44 : 26; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len * 0.48); ctx.stroke();
      ctx.strokeStyle = '#5e3a22'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(0, len * 0.48); ctx.lineTo(0, len); ctx.stroke();
      const mr = M.MUSCLE_R[g.mu] * len;
      ctx.fillStyle = '#d4553e'; ctx.beginPath(); ctx.ellipse(0, mr, 30, 52, 0, 0, 7); ctx.fill();
      const fw = { pad: 46, three: 32, one: 22 }[g.foot];
      ctx.fillStyle = '#1e140c'; ctx.beginPath(); ctx.ellipse(0, len + 10, fw, 16, 0, 0, 7); ctx.fill();
      if (g.foot === 'pad') { ctx.fillStyle = '#e8a6a0'; ctx.beginPath(); ctx.ellipse(0, len + 16, fw * 0.6, 8, 0, 0, 7); ctx.fill(); }
      if (g.foot === 'three') { ctx.fillStyle = '#1e140c'; for (const d of [-30, 30]) { ctx.beginPath(); ctx.arc(d, len - 6, 9, 0, 7); ctx.fill(); } }
      ctx.restore();
      ctx.fillStyle = '#c9cfd8'; ctx.beginPath(); ctx.arc(g.x, top, 12, 0, 7); ctx.fill();
      label('💪', g.x + Math.sin(a) * M.MUSCLE_R[g.mu] * len, top + Math.cos(a) * M.MUSCLE_R[g.mu] * len, { size: narrow ? 14 : 20, outline: null });
      label(g.name, g.x, top - 60, { size: narrow ? 12 : 15, color: '#fff3d6' });
      label(T(`擺了 ${g.n} 下`, `${g.n} swings`), g.x, 200, { size: narrow ? 16 : 24, color: g.n >= M.SWING_GOAL ? '#ffe68a' : '#fff' });
    }
    label(run ? T(`一樣的力氣，擺 ${(M.SWING_SEC - t).toFixed(1)} 秒`, `Same force: ${(M.SWING_SEC - t).toFixed(1)} s left`) : T(`目標：擺 ${M.SWING_GOAL} 下以上`, `Goal: ${M.SWING_GOAL} swings or more`), 0, 270, { size: narrow ? 12 : 15, color: '#94dfe1' });
    drawParts();
  }
  function drawKurt() {
    sky('#1c2440', '#2b3156', '#3a3050');
    world();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-420, 40); ctx.lineTo(420, 40); ctx.stroke();
    M.KURT.forEach((id, i) => {
      const x = -330 + i * 220, got = tm.kurt.includes(id);
      ctx.fillStyle = got ? '#2a4a3a' : 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.roundRect(x - 80, -70, 160, 180, 20); ctx.fill();
      ctx.strokeStyle = got ? '#5be28a' : 'rgba(255,255,255,.25)'; ctx.lineWidth = 3; ctx.setLineDash(got ? [] : [8, 6]); ctx.stroke(); ctx.setLineDash([]);
      label(got ? KURT_ICO[id] : '❔', x, 0, { size: narrow ? 26 : 46, outline: null });
      label(got ? KURT_YEAR[id] : `${i + 1}`, x, 75, { size: narrow ? 12 : 17, color: got ? '#ffe68a' : '#c6d3e0' });
    });
    // 冷凍櫃和小馬
    label('❄️🧊', -330, -170, { size: narrow ? 20 : 34, outline: null });
    label(T('冷凍動物園', 'Frozen Zoo'), -330, -120, { size: narrow ? 11 : 14, color: '#cfe9f1' });
    if (tm.kurt.length === M.KURT.length) { horse(300, -110, 62, { phase: 0.2, still: true, coat: COAT.takhi, foot: 'one', mu: 'high', mood: 'happy' }); label('Kurt 🐴', 330, -270, { size: narrow ? 14 : 20, color: '#ffe68a' }); }
    label(T('照時間排好：先發生的先點', 'Put them in time order: tap the earliest first'), 0, 250, { size: narrow ? 12 : 15, color: '#94dfe1' });
    drawParts();
  }

  // ---------- 版面 ----------
  const legIsBest = (s) => s.foot === M.BEST[s.lv].foot && s.mu === M.BEST[s.lv].mu;
  function fixText(r, s) {
    if (r === 'stuck') return T('改進：森林的地軟軟的，選<b>🐾 多趾肉墊</b>，接觸面大，比較不會陷下去。', 'Fix: the forest floor is soft. Choose <b>🐾 padded toes</b>: a bigger contact area sinks less.');
    if (r === 'ditch') {
      if (s.foot === 'pad') return T('改進：肉墊的彈簧太小，跳不過溝。換<b>三趾或一趾的蹄</b>。', 'Fix: padded feet have too small a spring to clear a ditch. Switch to <b>three toes or a one-toed hoof</b>.');
      if (s.foot === 'three') return T('改進：三趾要<b>完美</b>的時機才跳得過；換<b>☝️ 一趾的蹄</b>，彈簧更大。', 'Fix: three toes only clear it with a <b>perfect</b> stamp. A <b>☝️ one-toed hoof</b> has a bigger spring.');
      return T('改進：看到<b>🦘 大彈跳</b>，在<b>綠色正中間</b>按「踩！」。', 'Fix: when you see <b>🦘 big bounce</b>, stamp right in the <b>middle of the green</b>.');
    }
    if (r === 'tired') return T('改進：在<b>綠色</b>的時候踩，彈簧才會把能量還給你；腳在空中別亂按。彈簧大的腳比較省體力。', 'Fix: stamp in the <b>green</b> so the spring gives its energy back, and do not press while the hoof is in the air. Springier feet save stamina.');
    if (!legIsBest(s) && cg.lv > 0) {
      if (s.mu === 'low') return T('改進：腿下段太重，擺不快！把 <b>💪 肌肉搬到上面</b>，腿下段越輕，擺得越快。', 'Fix: the lower leg is too heavy to swing fast! Move the <b>💪 muscle up</b>: the lighter the lower leg, the faster it swings.');
      return T('改進：腳還可以更輕：試試<b>☝️ 一趾的蹄</b>，腿擺得更快、彈簧也更大。', 'Fix: the foot could be lighter. Try the <b>☝️ one-toed hoof</b>: it swings faster and has a bigger spring.');
    }
    return T('改進：每一步都在線走到<b>綠色</b>時按「踩！」，衝勁才會越來越大。', 'Fix: stamp every stride when the line reaches <b>green</b> so your drive keeps building.');
  }
  function runTalk() {
    const s = cg.s, l = lvNow(), lt = LT();
    if (cg.stage === 'ready') return L(READY[l.id]);
    if (cg.stage === 'goal') return cg.demo ? T(`看到了嗎？隊長選了<b>${L(FOOT_TEXT[s.foot].name)}＋${L(MU_TEXT[s.mu].name)}</b>，每一步都在<b>綠色</b>踩。換你試試看！`, `See? The Captain chose <b>${L(FOOT_TEXT[s.foot].name)} + ${L(MU_TEXT[s.mu].name)}</b> and stamped in the <b>green</b> every stride. Your turn!`) : L(CLEAR[l.id]);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${fixText(cg.result, s)}${cg.fresh === 'heat' ? T(' 你拿到一張<b>失敗卡</b>：能量去哪了？', ' You got a <b>fail card</b>: where did the energy go?') : ''}`;
    if (cg.demo) return T(`看隊長示範：選<b>${L(FOOT_TEXT[s.foot].name)}＋${L(MU_TEXT[s.mu].name)}</b>，線走到<b>綠色正中間</b>就踩。`, `Watch the Captain: <b>${L(FOOT_TEXT[s.foot].name)} + ${L(MU_TEXT[s.mu].name)}</b>, stamping right in the <b>middle of the green</b>.`);
    if (s.air) return T('<b>飛起來了！</b>彈簧把存的能量一口氣放出來。', '<b>Airborne!</b> The spring let all its stored energy go at once.');
    if (s.takeoff >= 0) return T('<b>溝來了！這一步要大彈跳</b>：在綠色正中間踩！', '<b>Ditch ahead! This stride is a big bounce</b>: stamp right in the middle of the green!');
    if (l.ground === 'soft' && s.sink > 0.35) return T('<b>一直往下陷！</b>腳的接觸面太小了……', '<b>You keep sinking!</b> The foot has too little contact area…');
    if (s.stamina < 30) return T('<b>體力快用完了！</b>在綠色踩，讓彈簧幫你省力。', '<b>Stamina is running low!</b> Stamp in the green and let the spring save energy.');
    if (s.pred !== null && s.x - s.pred < 2.5) return T(`<b>${L(lt.pred)}快追上了！</b>每一步都踩準，衝勁才會變大。`, `<b>The ${L(lt.pred).toLowerCase()} is close!</b> Stamp every stride on time to build up drive.`);
    if (s.last === 'early' || s.last === 'late') return T('蹄落地後，彈簧<b>先被壓緊、再彈回來</b>；要在<b>最緊</b>的時候（綠色）踩。', 'After the hoof lands the spring is <b>squeezed, then springs back</b>. Stamp when it is <b>tightest</b> (green).');
    if (s.last === 'air') return T('腳還在空中，踩了也沒用，還浪費體力！等線走到<b>黃色、綠色</b>。', 'The hoof is still in the air, so stamping wastes stamina! Wait for the line to reach <b>yellow and green</b>.');
    if (s.last === 'miss') return T('那一步沒踩到，彈簧的能量變成熱跑掉了。<b>蹄落地就準備！</b>', 'You missed that stride, and the spring’s energy turned into heat. <b>Get ready as the hoof lands!</b>');
    return T('<b>咚、咚、咚！</b>線走到綠色就踩，看腳踝的<b>彈簧</b>壓緊、彈回來。', '<b>Clop, clop, clop!</b> Stamp when the line hits green and watch the ankle <b>spring</b> squeeze and bounce back.');
  }
  function labTalk() {
    if (tm.st === 'teeth') {
      const c = tm.c;
      if (c.res === 'worn') return T('<b>牙齒磨光了！</b>草裡有<b>矽</b>（像砂紙），吃進去的沙土也會磨牙。換<b>高冠齒</b>試試看：牙冠很高，磨很久也不怕。', '<b>Worn right down!</b> Grass contains <b>silica</b> (like sandpaper), and swallowed grit wears teeth too. Try a <b>high-crowned tooth</b>: its crown is tall enough to last.');
      if (c.res === 'ok' && c.food === 'grass') return T('<b>撐過乾季了！</b>草原古馬長出<b>高冠齒</b>，是已知最早吃草的馬。', '<b>You lasted the dry season!</b> Merychippus grew <b>high-crowned teeth</b> and was the first known grazing horse.');
      if (c.res === 'ok') return T('樹葉軟軟的，矮牙齒也夠用。始祖馬在森林裡就是吃樹葉。現在換成<b>🌾 草</b>試試看！', 'Leaves are soft, so low teeth are fine. The dawn horse ate leaves in the forest. Now try <b>🌾 grass</b>!');
      if (c.bites === 0) return T('<b>草原變大了</b>，馬開始吃草。按<b>「🌾 咬一口」</b>，吃 24 口撐過乾季！看看牙齒會怎樣。', '<b>The grassland is growing</b> and horses start to eat grass. Press <b>“🌾 Bite”</b> 24 times to last the dry season, and watch the tooth!');
      return T('一直咬！看牙冠<b>一點一點被磨掉</b>。', 'Keep biting! Watch the crown <b>wear down bit by bit</b>.');
    }
    if (tm.st === 'swing') {
      const sw = tm.swing;
      if (sw && sw.t < M.SWING_SEC) return T('兩條腿用<b>一樣的力氣</b>擺，看誰擺得快！', 'Both legs swing with the <b>same force</b>. Which is faster?');
      if (sw && sw.b >= M.SWING_GOAL) return T('<b>擺得好快！</b>重量離關節越遠，越難擺（距離的平方！）；把肌肉搬上去、腳變輕，腿下段變輕，就擺得快。', '<b>So fast!</b> Weight further from the joint is much harder to swing (distance squared!). With the muscle up and a light foot, the lower leg is light and swings fast.');
      if (sw) return T(`擺了 ${sw.b} 下，還差一點！腿下段還太重：<b>腳換輕一點</b>、<b>肌肉搬上去</b>。`, `${sw.b} swings, nearly there! The lower leg is still too heavy: <b>a lighter foot</b>, <b>muscle higher up</b>.`);
      return T('<b>擺腿比一比</b>：選你的腳和肌肉放哪裡，再按<b>「▶ 一起擺」</b>。要擺 7 下以上！', '<b>Swing race</b>: choose your foot and where the muscle goes, then press <b>“▶ Swing together”</b>. Aim for 7 swings or more!');
    }
    if (tm.kurt.length === M.KURT.length) return T('<b>Kurt 的故事排好了！</b>冷凍了 40 年的細胞，讓普氏野馬找回失去的基因。2023 年，同一匹公馬的細胞又複製出第二匹小馬。', '<b>Kurt’s story is in order!</b> Cells frozen for 40 years helped Przewalski’s horses get lost genes back. In 2023 a second foal was cloned from the same stallion’s cells.');
    if (tm.wrong) return T('時間不對喔！想一想：<b>先冰起來</b>，才能做複製；<b>出生</b>以後才搬家。', 'Not that one yet! Think: cells must be <b>frozen first</b> before cloning, and Kurt must be <b>born</b> before he moves.');
    return T('<b>Kurt 時光機</b>：全世界的普氏野馬都是少數幾匹的後代，基因太像了。科學家怎麼幫忙？把四件事<b>照時間排好</b>！', '<b>Kurt time machine</b>: every Przewalski’s horse alive descends from a handful of animals, so their genes are very alike. How did scientists help? Put four events <b>in time order</b>!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('馬兒演化卡', 'Horse evolution cards')}<span>${records.length} / ${REC_IDS.length}</span></h3>
      <div class="row recs">${REC_IDS.map((id) => { const R = REC[id], got = records.includes(id); return `<button type="button" data-rec="${id}" class="${got ? 'got' : 'locked'}${cg.fresh === id ? ' fresh' : ''}${cg.showRec === id ? ' on' : ''}" aria-pressed="${cg.showRec === id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function shopHtml() {
    const l = lvNow(), p = pickOf(cg.lv), s = cg.s;
    const top = M.topSpeed(cg.lv, p.foot, p.mu), maxV = Math.max(...l.feet.flatMap((f) => l.muscle.map((m) => M.topSpeed(cg.lv, f, m))), l.pred ? l.pred.v : 0, ...(l.rivals || [])) * 1.08;
    const them = l.pred ? l.pred.v : Math.max(...l.rivals);
    const opt = (kind, ids, TX) => `<div class="opts${ids.length === 2 ? ' two' : ''}">${ids.map((id) => `<button type="button" data-${kind}="${id}" aria-pressed="${(kind === 'foot' ? p.foot : p.mu) === id}"><span class="big">${TX[id].ico}</span>${L(TX[id].name)}<small>${L(TX[id].tip)}</small></button>`).join('')}</div>`;
    return `<div class="shop"><h3>🔧 ${T('設計你的腿', 'Design your leg')}<small>${T('先選再出發', 'Pick, then go')}</small></h3>
      ${l.feet.length > 1 ? `<p class="lbl">${T('腳', 'Foot')}</p>${opt('foot', l.feet, FOOT_TEXT)}` : `<p class="lbl">${T('腳', 'Foot')}：${FOOT_TEXT[p.foot].ico} ${L(FOOT_TEXT[p.foot].name)}</p>`}
      ${l.muscle.length > 1 ? `<p class="lbl">${T('肌肉放在哪裡', 'Where the muscle goes')}</p>${opt('mu', l.muscle, MU_TEXT)}` : ''}
      <div class="speedo"><div class="row2"><span>${T('你最快', 'Your top')}</span><span class="bar2"><i class="me" style="width:${(top / maxV) * 100}%"></i></span><b>${top.toFixed(2)}</b></div>
        <div class="row2"><span>${L(LT().pred)}</span><span class="bar2"><i class="them" style="width:${(them / maxV) * 100}%"></i></span><b>${them.toFixed(2)}</b></div></div>
      ${l.ground === 'soft' ? `<p class="lbl">🟤 ${T('地面：軟軟的泥土', 'Ground: soft mud')}</p>` : ''}${l.ditches.length ? `<p class="lbl">🕳️ ${T(`有 ${l.ditches.length} 條溝要跳`, `${l.ditches.length} ditches to leap`)}</p>` : ''}
    </div>`;
    void s;
  }
  function setFree() {
    const playing = tab === 'run' ? cg.stage === 'run' : !!(tm.swing && tm.swing.t < M.SWING_SEC);
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'run') {
      const lv = lvNow(), top = unlockedLevel(), st = cg.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐎 ${T('出發！', 'Go!')}</button>${shopHtml()}<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'run' ? `<button class="stamp" id="stamp" type="button" ${cg.demo || cg.auto ? 'disabled' : ''}>🐾 ${T('踩！', 'Stamp!')}<small>${T('線走到綠色就按', 'Press when the line hits green')}</small></button>
          <p class="keys">${T('鍵盤：空白鍵、Enter 或 ↓ 踩', 'Keyboard: Space, Enter or ↓ to stamp')}</p>` : ''}
        ${st === 'goal' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : lv.id === 'race' ? '🏆' : '🎉'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : lv.id === 'race' ? T('第一名！', 'First place!') : T('安全了！', 'Safe!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 跑到終點　★ 完美的步數過半（${cg.s.perfect} / ${cg.s.strides}）　★ 體力剩 30 以上（剩 ${Math.round(cg.s.stamina)}）`, `★ Reach the finish　★ Over half your strides perfect (${cg.s.perfect} / ${cg.s.strides})　★ 30+ stamina left (${Math.round(cg.s.stamina)})`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再跑一次', 'Run again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：演化時光機 →', 'Next: the evolution time machine →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再跑一次', 'Run again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再跑一次', 'Run again')}</button><button class="ghost wide" id="redesign" type="button">🔧 ${T('重新設計腿', 'Redesign the leg')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'run' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startRun());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#redesign')?.addEventListener('click', () => { cg.demo = false; cg.auto = false; resetRun(); pop(600, 0.08); renderPanel(); });
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      bindStamp($('#stamp'));
      panel.querySelectorAll('[data-foot]').forEach((b) => { b.onclick = () => pick('foot', b.dataset.foot); });
      panel.querySelectorAll('[data-mu]').forEach((b) => { b.onclick = () => pick('mu', b.dataset.mu); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      climbKey = ''; updateRun();
    } else {
      const c = tm.c, sw = tm.swing, swinging = sw && sw.t < M.SWING_SEC;
      const stBtn = (id, ico, zh, en) => `<button type="button" data-st="${id}" aria-pressed="${tm.st === id}" class="${labDone[id] ? 'done' : ''}"><span class="big">${ico}</span>${T(zh, en)}</button>`;
      const opt = (kind, ids, TX, cur) => `<div class="opts${ids.length === 2 ? ' two' : ''}">${ids.map((id) => `<button type="button" data-l${kind}="${id}" aria-pressed="${cur === id}" ${swinging ? 'disabled' : ''}><span class="big">${TX[id].ico}</span>${L(TX[id].name)}<small>${L(TX[id].tip)}</small></button>`).join('')}</div>`;
      const TOOTH = { low: { ico: '🦷', name: ['矮牙齒', 'Low tooth'], tip: ['始祖馬', 'Dawn horse'] }, high: { ico: '🦷', name: ['高冠齒', 'High crown'], tip: ['草原古馬', 'Merychippus'] } };
      const FOOD = { leaf: { ico: '🍃', name: ['樹葉', 'Leaves'], tip: ['軟軟的', 'Soft'] }, grass: { ico: '🌾', name: ['草', 'Grass'], tip: ['有矽', 'Has silica'] } };
      const allDone = labDone.teeth && labDone.swing && labDone.kurt;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="station" role="group" aria-label="${T('三站', 'Three stations')}">${stBtn('teeth', '🦷', '牙齒磨磨看', 'Tooth wear')}${stBtn('swing', '🦵', '擺腿比一比', 'Swing race')}${stBtn('kurt', '🧬', 'Kurt 時光機', 'Kurt machine')}</div>
        ${tm.st === 'teeth' ? `${!c.res ? `<button class="cta chewbtn" id="chew" type="button">${c.food === 'grass' ? '🌾' : '🍃'} ${T('咬一口！', 'Bite!')}</button>` : `<button class="cta" id="chewagain" type="button">🔁 ${T('再吃一次', 'Eat again')}</button>`}
          ${tm.worn > 0 || c.res ? `<div class="shop"><p class="lbl">${T('牙齒', 'Tooth')}</p>${opt('tooth', ['low', 'high'], TOOTH, tm.tooth)}<p class="lbl">${T('食物', 'Food')}</p>${opt('food', ['leaf', 'grass'], FOOD, tm.food)}</div>` : ''}` : ''}
        ${tm.st === 'swing' ? `<button class="cta" id="swing" type="button" ${swinging ? 'disabled' : ''}>▶ ${T('一起擺 4 秒', 'Swing together for 4 s')}</button>
          <div class="shop"><p class="lbl">${T('你的腳', 'Your foot')}</p>${opt('foot', M.FOOT_IDS, FOOT_TEXT, tm.foot)}<p class="lbl">${T('肌肉放在哪裡', 'Where the muscle goes')}</p>${opt('mu', ['low', 'high'], MU_TEXT, tm.mu)}</div>` : ''}
        ${tm.st === 'kurt' ? `<div class="order" role="group" aria-label="${T('四件事', 'Four events')}">${KURT_SHOW.map((id) => { const n = tm.kurt.indexOf(id); return `<button type="button" data-k="${id}" class="${n >= 0 ? 'right' : tm.wrong === id ? 'wrong' : ''}" ${n >= 0 ? 'disabled' : ''}><i>${n >= 0 ? n + 1 : '?'}</i>${L(KURT_TEXT[id])}</button>`; }).join('')}</div>
          ${tm.kurt.length === M.KURT.length ? `<button class="ghost" id="kurtagain" type="button">⟲ ${T('再排一次', 'Sort again')}</button>` : ''}` : ''}
        ${allDone ? `<div class="badge"><span class="big">🏅</span><b>${T('馬兒演化專家', 'Horse evolution expert')}</b><span>${T('三站都完成了！', 'All three stations done!')}</span></div>
          <p class="fact">🎧 ${T(`想聽始祖馬怎麼一步一步變成現代的馬？聽 <a href="${S32}">SP.32〈用中指跑贏時間〉</a>。`, `How did the dawn horse turn into today’s horse, step by step? Listen to <a href="${S32}">SP.32 “Racing time on a middle toe”</a>.`)}</p>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${labDone.teeth ? 'done' : ''}">${T('用高冠齒吃草，撐過乾季', 'Eat grass with high-crowned teeth through the dry season')}</li>
          <li class="${labDone.swing ? 'done' : ''}">${T(`讓你的腿 4 秒擺 ${M.SWING_GOAL} 下以上`, `Make your leg swing ${M.SWING_GOAL}+ times in 4 s`)}</li>
          <li class="${labDone.kurt ? 'done' : ''}">${T('把 Kurt 的故事照時間排好', 'Put Kurt’s story in time order')}</li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      $('#chew')?.addEventListener('pointerdown', (e) => { e.preventDefault(); chew(); });
      $('#chew')?.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); chew(); } });
      $('#chewagain')?.addEventListener('click', () => { tm.c = M.chewStart(tm.tooth, tm.food); pop(600, 0.08); renderPanel(); });
      panel.querySelectorAll('[data-ltooth]').forEach((b) => { b.onclick = () => setTooth('tooth', b.dataset.ltooth); });
      panel.querySelectorAll('[data-lfood]').forEach((b) => { b.onclick = () => setTooth('food', b.dataset.lfood); });
      panel.querySelectorAll('[data-lfoot]').forEach((b) => { b.onclick = () => setLabLeg('foot', b.dataset.lfoot); });
      panel.querySelectorAll('[data-lmu]').forEach((b) => { b.onclick = () => setLabLeg('mu', b.dataset.lmu); });
      $('#swing')?.addEventListener('click', startSwing);
      panel.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => kurtPick(b.dataset.k); });
      $('#kurtagain')?.addEventListener('click', () => { tm.kurt = []; tm.wrong = null; pop(600, 0.08); renderPanel(); });
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  /** 踩的按鈕：一按下去就算（不等放開），比較抓得準時機。 */
  function bindStamp(el) {
    if (!el) return;
    el.addEventListener('pointerdown', (e) => { if (el.disabled) return; e.preventDefault(); el.classList.add('down'); stamp(); });
    const off = () => el.classList.remove('down');
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); el.classList.add('down'); stamp(); } });
    el.addEventListener('keyup', off);
  }
  let climbKey = '', labKey = '';
  function updateRun() {
    if (tab !== 'run' || !$('#talk')) return;
    const s = cg.s, talk = runTalk();
    const hot = cg.stage === 'run' && !s.air && !s.tapped && M.squeeze(s.phase) >= M.GOOD;
    const key = `${talk}|${hot}|${s.takeoff >= 0}|${cg.stage}|${lang}`;
    if (key === climbKey) return; climbKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#stamp')?.classList.toggle('hot', hot);
    $('#stamp')?.classList.toggle('jump', s.takeoff >= 0);
    canvas?.setAttribute('aria-label', T(`${L(LT().name)}：跑了 ${Math.round(s.x)} / ${lvNow().dist} 公尺，體力 ${Math.round(s.stamina)}。`, `${L(LT().name)}: ${Math.round(s.x)} of ${lvNow().dist} m, stamina ${Math.round(s.stamina)}.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk();
    const key = `${talk}|${tm.st}|${lang}`;
    if (key === labKey) return; labKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', tm.st === 'teeth' ? T(`牙齒，吃了 ${tm.c.bites} 口，牙冠剩 ${Math.round(tm.c.h)}。`, `A tooth: ${tm.c.bites} mouthfuls eaten, crown ${Math.round(tm.c.h)} left.`) : tm.st === 'swing' ? T('兩條腿用一樣的力氣擺動。', 'Two legs swinging with the same force.') : T('Kurt 的時間線。', 'Kurt’s timeline.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'run') { cg.demo = false; cg.auto = false; resetRun(); }
    tab = next; $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'run' ? 'none' : 'manipulation';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · SP.32 · ${T('馬年特輯', 'Year of the Horse special')}</p>
          <h1>${T('中指狂奔：<em>馬兒的彈簧腿</em>', 'One-Toe Dash: <em>the horse’s spring legs</em>')}</h1>
          <p class="sub">${T('5500 萬年前的始祖馬只有小狗那麼大，腳上還有肉墊。後來草原變大，馬把肌肉搬到腿上面、只用一根中指跑步，腳踝還藏著超級彈簧。設計你的腿，抓準時機踩下去！', 'Fifty-five million years ago the dawn horse was the size of a small dog, with padded feet. As grasslands spread, horses moved their muscle up the leg, ran on a single middle toe and hid a super spring in the ankle. Design your leg and stamp at just the right moment!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="run" aria-selected="${tab === 'run'}"><span class="n">1</span><span class="t">🐎 ${T('中指狂奔', 'One-Toe Dash')}<small>${T('設計腿、踩準彈簧', 'Design the leg, time the spring')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">⏳ ${T('演化時光機', 'Evolution time machine')}<small>${T('牙齒、擺腿、Kurt', 'Teeth, swinging legs, Kurt')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例；動作放慢了', 'Illustration, not to scale; slowed down')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('馬兒跑得快的三個祕密', 'Three secrets of a fast horse')}</h2>
          <div class="steps">
            <article><div class="ico">☝️</div><h3>${T('從肉墊到中指', 'From pads to a middle toe')}</h3><p>${T('始祖馬前腳 4 趾、後腳 3 趾，腳底有<b>肉墊</b>，適合軟軟的森林地。草原變大後，側邊的腳趾越來越小，只剩中間最大的<b>第三趾（中指）</b>和蹄；現代馬腿上還留著兩根細細的<b>夾板骨</b>。', 'The dawn horse had 4 front toes and 3 hind toes with <b>pads</b> underneath, good for soft forest floors. As grasslands spread, the side toes shrank until only the biggest, the <b>third (middle) toe</b>, and its hoof were left. Modern horses still have two thin <b>splint bones</b>.')}</p></article>
            <article><div class="ico">🦵</div><h3>${T('腿下段越輕，擺得越快', 'A lighter lower leg swings faster')}</h3><p>${T('腿像<b>擺錘</b>：重量離關節越遠，越難擺動（跟距離的<b>平方</b>有關）；想擺快一倍，要用四倍的力。馬把大肌肉集中在腿上段，下段只剩骨頭和長長的<b>肌腱</b>，所以腿可以擺得又快又省力。', 'A leg is like a <b>pendulum</b>: weight far from the joint is much harder to swing (it depends on the distance <b>squared</b>), and swinging twice as fast takes four times the force. Horses keep their big muscles high up, with only bone and long <b>tendons</b> below, so the leg swings fast and easily.')}</p></article>
            <article><div class="ico">🌀</div><h3>${T('腳踝裡的彈簧', 'A spring in the ankle')}</h3><p>${T('蹄落地時，腳踝後面的<b>肌腱</b>和<b>懸韌帶</b>被拉長，像彈簧<b>存下能量</b>；推出去時彈回來<b>放出能量</b>。彈簧不會全部還回來，有一點變成熱，要靠肌肉補上。', 'When the hoof lands, the <b>tendons</b> and <b>suspensory ligament</b> behind the ankle stretch like a spring and <b>store energy</b>, then spring back to <b>release</b> it on push-off. A spring never gives it all back: some becomes heat, and muscles make up the rest.')}</p></article>
          </div>
          <p class="more">${T('普氏野馬在 1960 年代從野外消失，全世界的普氏野馬都是動物園裡少數幾匹的後代。1992 年起，牠們被送回蒙古的胡斯泰。2020 年，科學家用 1980 年冷凍的細胞複製出小馬 Kurt，把馬群失去的基因帶回來。', 'Przewalski’s horses vanished from the wild in the 1960s, and every one alive descends from a few zoo animals. From 1992 they were returned to Hustai in Mongolia. In 2020 scientists used cells frozen in 1980 to clone a foal, Kurt, bringing lost genes back to the herd.')}</p>
          <p class="safety" role="note">⚠️ ${T('跑步、跳溝都只在遊戲裡。看到真的馬，<b>不要追、不要站在馬的後面</b>（馬會踢人），一定要有大人和懂馬的人陪。', 'Running and leaping happen only in the game. With real horses, <b>never chase them or stand behind them</b> (horses can kick), and always have a grown-up and someone who knows horses with you.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》春節馬年特輯的兩集：SP.32 講始祖馬怎麼為了草原「斷趾求生」、把牙齒變成自動鉛筆；SP.33 講一根中指的輕量化設計、腳踝的超級彈簧，還有複製普氏野馬。', 'This experiment game goes with two episodes of Science Good Listen’s Year of the Horse special: SP.32 on how the dawn horse lost toes and grew pencil-like teeth to survive on the grassland, and SP.33 on the lightweight one-toe design, the super spring in the ankle and the cloned Przewalski’s horse.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽 SP.33', 'Listen to SP.33 on the Universe Island')}</a><a class="link-btn alt" href="${S32}">🎧 SP.32 ${T('〈用中指跑贏時間〉', '“Racing time on a middle toe”')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); climbKey = ''; labKey = '';
    canvas.style.touchAction = tab === 'run' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      if (tab === 'run') {
        if (cg.stage === 'ready') { startRun(); return; }
        if (cg.stage === 'run') { e.preventDefault(); stamp(); }
      } else if (tm.st === 'teeth' && !tm.c.res) chew();
      else if (tm.st === 'swing') startSwing();
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .shop, .station, .order, .links, #stamp, #chew')) return;
    if (tab === 'run') {
      if (cg.stage === 'run' && [' ', 'Enter', 'ArrowDown', 'ArrowUp', 's', 'S'].includes(e.key)) { e.preventDefault(); if (!e.repeat) stamp(); }
      else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startRun(); e.preventDefault(); }
    } else if (tm.st === 'teeth' && onBody && (e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); chew(); }
  });
  window.addEventListener('blur', () => { cg.down = false; });

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'run') { stepRun(dt); fit(); world(); drawRun(); }
    else { stepLab(dt); fit(); world(); if (tm.st === 'teeth') drawTeeth(); else if (tm.st === 'swing') drawSwing(); else drawKurt(); }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); }
  resetRun();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__hoofspr = { cg, tm, M, startRun, retry, demo, stamp, pick, selectLevel, setTab, chew, setTooth, setLabLeg, startSwing, kurtPick, setStation, resetLab, play(i) { if (tab !== 'run') setTab('run'); if (i !== undefined && M.LEVELS[i]) cg.lv = i; cg.stage = 'ready'; cg.auto = true; cg.demo = false; resetRun(); cg.stage = 'run'; cg.showRec = null; cg.fresh = null; renderPanel(); }, get records() { return records; }, get best() { return best; }, get labDone() { return labDone; }, get tab() { return tab; } };
})();
