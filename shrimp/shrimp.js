'use strict';
// 螳螂蝦的彈簧拳——按住蓄力、放開出拳敲開螺殼（蝦拳出擊），再戴上螳螂蝦眼鏡找偏振光的祕密訊息（螳螂蝦眼鏡）。規則和數字來自 shrimp-model.js。
(() => {
  const C = window.CONFIG, M = window.ShrimpModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'punch';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const fmt = (n) => Math.round(n).toLocaleString(lang ? 'en-US' : 'zh-TW');
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    snail: { ico: '🐌', name: ['蝸牛熱身', 'Snail warm-up'], short: ['蝸牛', 'Snail'], prey: ['蝸牛', 'snail'] },
    crab: { ico: '🦀', name: ['會跑的螃蟹', 'The scuttling crab'], short: ['螃蟹', 'Crab'], prey: ['螃蟹', 'crab'] },
    turban: { ico: '🫧', name: ['超硬蠑螺：泡泡第二擊', 'Rock-hard turban snail: the bubble hit'], short: ['泡泡', 'Bubble'], prey: ['蠑螺', 'turban snail'] },
    armor: { ico: '🛡️', name: ['連打 6 下不會碎的拳頭', 'Six hits without breaking'], short: ['盔甲', 'Armour'], prey: ['硬殼蛤蜊', 'hard clam'] },
    lab: { ico: '🔬', name: ['2005 年的測力實驗', 'The 2005 force test'], short: ['測力計', 'Force test'], prey: ['測力計上的螺', 'shell on the force meter'] },
  };
  const READY = {
    snail: ['你是一隻雀尾螳螂蝦！<b>按住「✊ 蓄力」</b>，肌肉會把手臂上的<b>鞍形彈簧</b>壓緊、<b>卡榫</b>鎖住；<b>放開</b>，卡榫一開，拳頭就彈出去！蓄力要超過<b>橘色的破殼線</b>才敲得破。', 'You are a peacock mantis shrimp! <b>Hold “✊ Charge”</b> and your muscles squeeze the <b>saddle spring</b> in your arm while a <b>latch</b> locks it. <b>Let go</b>, the latch opens and your club springs out! Charge past the <b>orange crack line</b> to break the shell.'],
    crab: ['螃蟹會跑來跑去！拳頭只打得到<b>綠色框框</b>裡的東西。先蓄好力，<b>等螃蟹走進框框再放開</b>。', 'The crab keeps scuttling about! Your club only reaches things inside the <b>green zone</b>. Charge up first, then <b>let go when the crab walks into the zone</b>.'],
    turban: ['這顆蠑螺的殼超硬，光靠拳頭撞不破！出拳夠快，拳頭前面會冒出<b>空化泡</b>，泡泡一破又打<b>第二下</b>。蓄力要超過<b>藍色的起泡線</b>。', 'This turban snail’s shell is so hard that the club alone cannot break it! Strike fast enough and a <b>cavitation bubble</b> appears in front of the club. When it pops it hits a <b>second time</b>. Charge past the <b>blue bubble line</b>.'],
    armor: ['這次要連打 <b>6 下</b>！每打一下，你的拳頭也會受傷。先選拳頭裡的<b>纖維怎麼排</b>，選錯了拳頭會碎掉喔。', 'This time you need <b>6 hits</b>! Every hit hurts your own club a little. First choose how the <b>fibres inside your club</b> are arranged. Pick wrong and the club shatters!'],
    lab: ['2005 年，科學家把螺殼裝在<b>測力計</b>上讓螳螂蝦打。這裡水比較深、<b>水壓比較大</b>，要更快才冒得出泡泡（起泡線變高了），水流還會把測力計推來推去！', 'In 2005, scientists fixed shells on a <b>force meter</b> for a mantis shrimp to smash. Here the water is deeper and the <b>pressure is higher</b>, so you must strike faster to make a bubble (the bubble line is higher), and the current pushes the meter back and forth!'],
  };
  const FAIL = {
    weak: ['<b>咚！太慢了，殼沒破。</b>彈簧沒壓緊，存的能量太少，拳頭就不夠快。', '<b>Bonk! Too slow, the shell held.</b> The spring was not squeezed enough, so too little energy was stored and the club was not fast enough.'],
    nobub: ['<b>殼太硬，只靠拳頭撞不破！</b>出拳不夠快，沒冒出空化泡，少了第二擊。', '<b>Too hard to break with the club alone!</b> The strike was not fast enough to make a cavitation bubble, so there was no second hit.'],
    whiff: ['<b>打到水了！</b>獵物不在拳頭打得到的地方，拳頭再快也沒用。', '<b>You punched the water!</b> The prey was out of reach, and even the fastest club cannot hit what it cannot reach.'],
    slow: ['<b>獵物溜走了！</b>等太久，牠就跑掉了。', '<b>Your prey got away!</b> You waited too long.'],
    broke: ['<b>拳頭碎掉了！</b>', '<b>Your club shattered!</b>'],
  };
  const FIX = {
    weak: ['改進：<b>按久一點</b>，蓄力超過橘色<b>破殼線</b>再放開。', 'Fix: <b>hold longer</b> and let go only after passing the orange <b>crack line</b>.'],
    nobub: ['改進：蓄力超過<b>藍色起泡線</b>，讓泡泡幫你打第二下。', 'Fix: charge past the <b>blue bubble line</b> so the bubble lands a second hit for you.'],
    whiff: ['改進：先蓄好力，<b>等獵物走進綠色框框</b>再放開。', 'Fix: charge first, then <b>wait until the prey is in the green zone</b> before letting go.'],
    slow: ['改進：<b>按住蓄力、放開出拳</b>，一直打！', 'Fix: <b>hold to charge, let go to strike</b>, and keep going!'],
  };
  const BROKE = {
    line: ['纖維全部排同一個方向，裂縫沿著纖維中間一路直直穿過去。改進：選 <b>🌀 螺旋</b>排法！', 'All the fibres point the same way, so the crack runs straight through between them. Fix: choose the <b>🌀 spiral</b> arrangement!'],
    cross: ['交叉排比同方向好一點，可是裂縫只要轉一次彎就又直直跑。連打幾下就撐不住了。改進：選 <b>🌀 螺旋</b>排法！', 'Crossed layers are a bit better, but the crack only has to turn once and then runs straight again. After a few hits it gives way. Fix: choose the <b>🌀 spiral</b> arrangement!'],
    spiral: ['打太多下了，連螺旋盔甲也撐不住。少打幾拳沒打到的！', 'Too many hits, even the spiral armour gave way. Waste fewer punches!'],
  };
  const WIN = {
    snail: ['<b>敲破了，開飯！</b>螳螂蝦出拳只要幾毫秒，最快每秒 23 公尺！力量不是肌肉一下子推出來的，是先慢慢存進彈簧，再一口氣放出來。', '<b>Cracked it, dinner time!</b> A mantis shrimp strike takes just a few milliseconds and reaches up to 23 metres per second! The power does not come straight from the muscles: it is stored slowly in the spring and released all at once.'],
    crab: ['<b>抓準時機了！</b>真的螳螂蝦也會先瞄準，等獵物在打得到的地方才出拳。', '<b>Perfect timing!</b> Real mantis shrimps also take aim and strike only when the prey is within reach.'],
    turban: ['<b>泡泡第二擊成功！</b>拳頭太快，前面的水壓力變得很低，水就「沸騰」冒出蒸氣泡（不是因為熱）；泡泡一破，又是一記重擊。', '<b>The bubble hit worked!</b> The club moves so fast that the water pressure in front of it drops very low, and the water “boils” into a vapour bubble (not because it is hot). When the bubble collapses it lands another heavy blow.'],
    armor: ['<b>拳頭還是好好的！</b>拳頭裡的纖維一層轉一點點，像旋轉樓梯（<b>布立岡結構</b>）。裂縫得一直轉彎，跑不遠。', '<b>Your club is still in one piece!</b> The fibres in each layer are turned a little from the last, like a spiral staircase (a <b>Bouligand structure</b>). A crack has to keep turning, so it cannot get far.'],
    lab: ['<b>你打出紀錄了！</b>真的測力計量到：第一擊最大 <b>1501 牛頓</b>，不到半毫秒後，泡泡第二擊最大 <b>504 牛頓</b>！', '<b>Record strike!</b> The real force meter measured up to <b>1,501 newtons</b> for the club’s hit and, less than half a millisecond later, up to <b>504 newtons</b> for the bubble!'],
  };
  const NOTE = {
    crack: ['<b>敲破一塊！</b>', '<b>A piece cracked!</b>'],
    weak: ['<b>咚！</b>太慢了，殼沒破。壓過<b>橘色破殼線</b>再放開。', '<b>Bonk!</b> Too slow. Charge past the <b>orange crack line</b>.'],
    nobub: ['<b>殼太硬！</b>要壓過<b>藍色起泡線</b>，讓泡泡打第二下。', '<b>Too hard!</b> Charge past the <b>blue bubble line</b> so the bubble hits too.'],
    whiff: ['<b>打到水了！</b>等獵物走進<b>綠色框框</b>再放開。', '<b>Missed, just water!</b> Wait until the prey is in the <b>green zone</b>.'],
  };
  const ARMOR_TEXT = {
    line: { ico: '║', name: ['同一個方向', 'All one way'] },
    cross: { ico: '╬', name: ['交叉', 'Crossed'] },
    spiral: { ico: '🌀', name: ['螺旋', 'Spiral'] },
  };
  const REC = {
    saddle: { ico: '🌀', name: ['鞍形彈簧', 'Saddle spring'], text: ['Patek 等人用高速攝影機拍螳螂蝦出拳：最快每秒 23 公尺（時速大約 83 公里），加速度跟手槍子彈差不多。祕密是手臂上像馬鞍的彈簧和卡榫。', 'Patek and colleagues filmed the strike with a high-speed camera: up to 23 metres per second (about 83 km/h), with an acceleration like a pistol bullet’s. The secret is a saddle-shaped spring and a latch in the arm.'], how: ['過第 1 關', 'Clear level 1'] },
    bubble: { ico: '🫧', name: ['空化泡', 'Cavitation bubble'], text: ['同一個研究也拍到：拳頭前面冒出蒸氣泡，又一下子破掉。泡泡破掉時，很小的一點會變得超熱，還可能閃一下光（在親戚槍蝦身上量到過）。', 'The same study filmed vapour bubbles forming in front of the club and collapsing in a flash. As a bubble collapses, a tiny spot gets extremely hot and may even flash with light (this was measured in their cousins, snapping shrimps).'], how: ['過第 3 關', 'Clear level 3'] },
    club: { ico: '🛡️', name: ['螺旋盔甲', 'Spiral armour'], text: ['Weaver 等人發現：拳頭表面很硬，裡面的幾丁質纖維一層一層轉著排，像旋轉樓梯，裂縫跑不遠。2025 年又發現這些層像「聲波過濾器」，會擋下泡泡破掉的震波。', 'Weaver and colleagues found that the club has a very hard surface, and inside it chitin fibres are stacked in turning layers like a spiral staircase, so cracks cannot get far. In 2025 scientists found these layers also act like a “sound filter” that blocks the shock waves from popping bubbles.'], how: ['過第 4 關', 'Clear level 4'] },
    force: { ico: '📈', name: ['1501 牛頓', '1,501 newtons'], text: ['Patek 和 Caldwell 把螺殼裝在測力計上：拳頭第一擊最大 1501 牛頓；大約 0.4 毫秒後，泡泡第二擊最大 504 牛頓。', 'Patek and Caldwell fixed shells on a force meter: the club’s hit reached up to 1,501 newtons, and about 0.4 milliseconds later the bubble’s hit reached up to 504 newtons.'], how: ['過第 5 關', 'Clear level 5'] },
    molt: { ico: '🦐', name: ['換殼新拳頭', 'New club, new shell'], text: ['拳頭壞了也沒關係！螳螂蝦長大要換殼（大約幾個月一次），拳頭也會換上新的外層。剛換好的殼軟軟的，要等幾個星期變硬，才能再出拳。', 'A damaged club is not the end! A growing mantis shrimp sheds its shell every few months, and its club gets a new outer layer too. The new shell is soft, so it has to wait a few weeks for it to harden before punching again.'], how: ['失敗一次', 'Fail once'] },
    roll: { ico: '👀', name: ['轉眼睛', 'Rolling eyes'], text: ['Daly 等人發現：螳螂蝦看偏振的圖案時，會轉動眼睛，讓對比變得最清楚——就像你轉鏡片一樣。', 'Daly and colleagues found that mantis shrimps roll their eyes when looking at polarised patterns, to make the contrast as clear as possible, just like turning your lens.'], how: ['完成眼鏡任務 1', 'Finish lens mission 1'] },
    circ: { ico: '🌀', name: ['圓偏振', 'Circular polarisation'], text: ['2008 年，科學家發現螳螂蝦看得到圓偏振光，是第一種被發現有這種本領的動物。有些雄蝦身上會反射圓偏振光，可能是給雌蝦的暗號。', 'In 2008 scientists found that mantis shrimps can see circularly polarised light, the first animal known to do so. Some males reflect circularly polarised light, perhaps as a secret signal to females.'], how: ['完成眼鏡任務 2', 'Finish lens mission 2'] },
    camera: { ico: '📷', name: ['癌細胞相機', 'Cancer camera'], text: ['科學家學螳螂蝦的眼睛，做出又小又靈敏、看得到偏振的相機，能幫忙找出癌細胞，已經在老鼠身上試過。', 'Scientists copied the mantis shrimp eye to build a tiny, sensitive camera that sees polarisation. It can help find cancer cells and has been tested in mice.'], how: ['完成眼鏡任務 3', 'Finish lens mission 3'] },
  };
  const MISSIONS = [
    { id: 'lin', ico: '🐟', name: ['偏振光暗號', 'Polarised messages'] },
    { id: 'circ', ico: '🦐', name: ['誰在打圓偏振暗號', 'Who sends circular signals?'] },
    { id: 'cam', ico: '🔬', name: ['癌細胞相機', 'Cancer camera'] },
  ];

  // ---------- 狀態 ----------
  let records = load('kidsci-shrimp-records', []).filter((k) => REC[k]);
  let best = load('kidsci-shrimp-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let armor = load('kidsci-shrimp-armor', 'line'); if (!M.ARMOR[armor]) armor = 'line';
  let eyeDone = load('kidsci-shrimp-eye', {}); if (typeof eyeDone !== 'object' || !eyeDone || Array.isArray(eyeDone)) eyeDone = {};
  const pg = { lv: 0, s: M.start(0), stage: 'ready', held: { btn: false, cv: false }, key: false, tries: 1, fails: 0, demo: false, auto: false, anim: null, endT: 0, noteT: 0, showRec: null, fresh: null, stars: 0, newBest: false, why: null, acc: 0, chart: null, armT: 0 };
  const ey = { m: 0, angle: 45, rot: 0, qwp: false, lens: { x: -60, y: 0 }, found: { lin: [false, false, false], cam: [false, false, false] }, dwell: [0, 0, 0], turned: 0, wrong: null, picked: null, near: false };
  const unlockedLevel = () => { let top = 0; while (top < M.LEVELS.length - 1 && best[top]) top++; return top; };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); pg.fresh = id; save('kidsci-shrimp-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null, hum: null };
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
  function buzz(ms) { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } }
  /** 蓄力時越來越高的嗡嗡聲（彈簧被壓緊）。level 0 關掉。 */
  function setHum(level, freq = 120) {
    const a = level > 0 ? ac() : audio.ctx; if (!a) return;
    const t = a.currentTime;
    if (!audio.hum) {
      if (level <= 0) return;
      const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
      o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 700; g.gain.value = 0.0001;
      o.connect(f).connect(g).connect(audio.out); o.start();
      audio.hum = { o, g };
    }
    audio.hum.g.gain.setTargetAtTime(Math.max(0.0001, level), t, 0.04);
    audio.hum.o.frequency.setTargetAtTime(freq, t, 0.04);
  }
  const stopHum = () => setHum(0);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopHum(); });
  function latchClick() { tone('square', 2400, 1800, 0.03, 0.08); tone('square', 1500, 900, 0.04, 0.06, 0.035); }
  function whoosh() { burst('bandpass', 900, 3800, 0.16, 0.35, 0, 1.2); }
  function smash(power) { burst('highpass', 2600, 700, 0.12, 0.6 * power, 0, 0.6); tone('sine', 160, 40, 0.5, 0.9 * power); burst('lowpass', 1200, 80, 0.7, 0.6 * power, 0.01); buzz(power > 0.6 ? [60, 30, 90] : 40); }
  function bonk() { tone('sine', 260, 180, 0.25, 0.3); tone('triangle', 520, 300, 0.12, 0.12); buzz(30); }
  function bubblePop(power) { tone('sine', 1400, 300, 0.09, 0.25 * power); burst('highpass', 5000, 2000, 0.08, 0.35 * power); tone('sine', 90, 35, 0.4, 0.5 * power, 0.01); buzz(25); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false;
  const VIEW = { punch: { x0: -250, x1: 262, y0: -160, y1: 108 }, punchN: { x0: -150, x1: 248, y0: -175, y1: 108 }, eye: { x0: -300, x1: 300, y0: -200, y1: 200 } };
  const viewFor = (t) => VIEW[t === 'punch' && narrow ? 'punchN' : t];
  const view = { ...VIEW.punch };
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
    narrow = cw < 420;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, viewFor(tab)); fit();
  }
  function world() { const j = shake > 0 ? 7 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(6,18,34,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(sx(x), lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, sy(y));
    ctx.fillStyle = color; ctx.fillText(text, px, sy(y));
    world();
  }
  /** 直接用螢幕座標寫字（給計量表用）。 */
  function stext(text, px, py, { size = 12, color = '#fff', align = 'center', weight = 700 } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(text, px, py);
  }
  function floatText(text, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; if (big) el.className = 'big';
    el.style.left = `${clamp(sx(x), 80, cw - 80)}px`; el.style.top = `${clamp(sy(y), 60, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子：泡泡、碎片、彩帶、火花 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'bub') { p.vy -= 60 * dt; p.vx *= 1 - dt * 2; p.x += Math.sin(time * 6 + p.rot) * 8 * dt; }
      else if (p.kind === 'chip') { p.vy += 260 * dt; p.vx *= 1 - dt * 0.6; if (p.y > 68) { p.y = 68; p.vy *= -0.3; p.vx *= 0.5; } }
      else if (p.kind === 'confetti') { p.vy += 90 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; }
      else if (p.kind === 'sand') { p.vy += 80 * dt; p.vx *= 1 - dt * 2; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'bub') { ctx.strokeStyle = `rgba(220,245,255,${0.8 * a})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); ctx.fillStyle = `rgba(255,255,255,${0.5 * a})`; ctx.beginPath(); ctx.arc(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.25, 0, 7); ctx.fill(); }
      else if (p.kind === 'chip') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2.5); ctx.fillStyle = p.col; ctx.beginPath(); ctx.moveTo(-p.r, -p.r * 0.6); ctx.lineTo(p.r, -p.r * 0.2); ctx.lineTo(p.r * 0.3, p.r * 0.7); ctx.closePath(); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,250,210,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'sand') { ctx.fillStyle = `rgba(230,205,150,${0.7 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 260); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }

  // ---------- 海底背景 ----------
  const SEAWEED = [[-286, 46], [-200, 30], [262, 40], [290, 54], [128, 26]];
  const SPECKS = Array.from({ length: 40 }, () => ({ x: rnd(-320, 320), y: rnd(-220, 60), r: rnd(0.6, 1.8), w: rnd(6.28) }));
  function sea(top = '#0c4a6e', mid = '#0b3557', low = '#08233d') {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(0.6, mid); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 陽光的光束
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const x = cw * (0.12 + i * 0.22) + Math.sin(time * 0.4 + i) * 20;
      const gr = ctx.createLinearGradient(0, 0, 0, ch * 0.9);
      gr.addColorStop(0, 'rgba(150,220,255,.10)'); gr.addColorStop(1, 'rgba(150,220,255,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x - 18, 0); ctx.lineTo(x + 18, 0); ctx.lineTo(x + 70, ch * 0.9); ctx.lineTo(x - 10, ch * 0.9); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    world();
    ctx.fillStyle = 'rgba(200,235,255,.35)';
    for (const p of SPECKS) { ctx.beginPath(); ctx.arc(p.x + Math.sin(time * 0.5 + p.w) * 6, p.y + Math.cos(time * 0.3 + p.w) * 4, p.r, 0, 7); ctx.fill(); }
  }
  function floor() {
    ctx.fillStyle = '#c7a670'; ctx.beginPath(); ctx.moveTo(-2000, 70); for (let x = -340; x <= 340; x += 20) ctx.lineTo(x, 70 + 2.5 * Math.sin(x * 0.07)); ctx.lineTo(2000, 70); ctx.lineTo(2000, 600); ctx.lineTo(-2000, 600); ctx.fill();
    ctx.fillStyle = '#a98a56'; for (let x = -320; x < 320; x += 37) { ctx.beginPath(); ctx.ellipse(x + (x % 3) * 5, 88 + (x % 5), 5, 1.8, 0, 0, 7); ctx.fill(); }
    // 珊瑚和岩石
    ctx.fillStyle = '#3a4c5e'; ctx.beginPath(); ctx.moveTo(220, 72); ctx.quadraticCurveTo(250, 10, 300, 18); ctx.lineTo(340, 72); ctx.fill();
    ctx.fillStyle = '#e0607e'; for (const [x, h] of [[262, 34], [276, 46], [290, 30]]) { ctx.beginPath(); ctx.roundRect(x - 3, 18 - h + 8, 6, h, 3); ctx.fill(); ctx.beginPath(); ctx.arc(x, 18 - h + 8, 5, 0, 7); ctx.fill(); }
    for (const [x, h] of SEAWEED) {
      ctx.strokeStyle = '#2f8f5b'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, 72);
      for (let k = 1; k <= 6; k++) ctx.lineTo(x + Math.sin(time * 1.4 + k * 0.8 + x) * 4 * k / 3, 72 - h * k / 6 * 1.6);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }

  // ---------- 畫螳螂蝦 ----------
  const SH = { x: -14, y: 32 }, EL = { x: 46, y: 4 }, ARM = 124, CLUB_R = 14;
  const FOLD = Math.PI - 0.25, OPEN = 2 * Math.PI + 0.15;   // 前臂收起來的角度、打出去的角度（往上翻過去）
  /** 前臂角度 a 時，拳頭（指節的鎚頭）在哪裡。 */
  const clubAt = (a) => ({ x: EL.x + Math.cos(a) * ARM, y: EL.y + Math.sin(a) * ARM });
  /** 打到獵物（中心 px、半徑 pr）時前臂的角度：拳頭剛好碰到殼的表面。 */
  function contactAngle(px, pr, py) {
    let lo = Math.PI * 1.5, hi = OPEN;
    for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2, c = clubAt(m); if (Math.hypot(c.x - px, c.y - py) <= pr + CLUB_R) hi = m; else lo = m; }
    return hi;
  }
  function drawShrimp(a, x, opt = {}) {
    const bob = Math.sin(time * 2) * 1.5;
    ctx.save(); ctx.translate(0, bob);
    // 尾巴和身體（一節一節）
    const segs = 5;
    for (let i = segs; i >= 0; i--) {
      const cx = -60 - i * 28, h = 40 - i * 2.2, y = 40 + Math.sin(time * 2 + i * 0.5) * 1.2;
      ctx.fillStyle = i % 2 ? '#2f9b62' : '#38b06f'; ctx.strokeStyle = '#1d6040'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(cx - 16, y - h / 2, 32, h, 9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffcf5a'; ctx.beginPath(); ctx.arc(cx, y - h / 2 + 6, 2.2, 0, 7); ctx.fill();
      if (i < 5) { ctx.strokeStyle = '#ff6a3d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 4, y + h / 2); ctx.lineTo(cx - 8 + Math.sin(time * 8 + i) * 3, y + h / 2 + 12); ctx.stroke(); }
    }
    // 尾扇
    const tx = -60 - segs * 28 - 18;
    for (const [d, col] of [[-1, '#ff7a45'], [0, '#3c7de0'], [1, '#ff7a45']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(tx - 10, 40 + d * 12, 18, 7, d * 0.5, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(tx - 18, 40, 3, 0, 7); ctx.fill();
    // 頭和背甲（有豹紋）
    ctx.fillStyle = '#3fbf78'; ctx.strokeStyle = '#1d6040'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(-34, 30, 38, 24, -0.08, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1f6b43'; for (const [px, py] of [[-50, 22], [-38, 34], [-24, 20], [-14, 34], [-56, 36]]) { ctx.beginPath(); ctx.arc(px, py, 2.6, 0, 7); ctx.fill(); }
    // 觸角和粉紅色的觸角鱗片
    ctx.strokeStyle = '#ffb4a0'; ctx.lineWidth = 1.5;
    for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(-6, 12); ctx.quadraticCurveTo(30 + k * 20, -40 - k * 10, 70 + k * 30 + Math.sin(time * 2 + k) * 6, -60 - k * 18); ctx.stroke(); }
    ctx.fillStyle = '#ff7fa8'; for (const k of [0, 1]) { ctx.beginPath(); ctx.ellipse(6 + k * 6, 2 - k * 8, 12, 5, -0.7 - k * 0.3, 0, 7); ctx.fill(); }
    // 眼睛（在眼柄上，中間有一條「中帶」）
    for (const [ex, ey2, tilt] of [[-14, -24, -0.2], [-2, -20, 0.25]]) {
      ctx.strokeStyle = '#2f9b62'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-16, 10); ctx.lineTo(ex, ey2 + 8); ctx.stroke();
      ctx.save(); ctx.translate(ex, ey2); ctx.rotate(tilt + (opt.eyeRoll || 0));
      ctx.fillStyle = '#2ab3a8'; ctx.beginPath(); ctx.ellipse(0, 0, 8, 11, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#e5f3a8'; ctx.fillRect(-8, -2.5, 16, 5);
      ctx.strokeStyle = '#13443f'; ctx.lineWidth = 1; for (const yy of [-1.2, 0, 1.2]) { ctx.beginPath(); ctx.moveTo(-8, yy); ctx.lineTo(8, yy); ctx.stroke(); }
      ctx.fillStyle = '#0a1d24'; ctx.beginPath(); ctx.arc(2, -5.5, 2, 0, 7); ctx.arc(2, 5.5, 2, 0, 7); ctx.fill();
      ctx.restore();
    }
    // 上臂（長節）：上面的鞍形彈簧蓄力時會被壓彎
    const x2 = x || 0;
    ctx.strokeStyle = '#2a8a8f'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(SH.x, SH.y); ctx.lineTo(EL.x, EL.y); ctx.stroke();
    ctx.strokeStyle = `rgba(255,${180 - 120 * x2},${90 - 60 * x2},${0.25 + 0.6 * x2})`; ctx.lineWidth = 10 + 4 * x2; ctx.beginPath(); ctx.moveTo(SH.x + 8, SH.y - 3); ctx.lineTo(EL.x - 14, EL.y + 4); ctx.stroke();
    ctx.lineCap = 'butt';
    // 鞍形彈簧（像馬鞍的小弧形），壓越緊越彎、越紅
    ctx.save(); ctx.translate(EL.x - 12, EL.y - 9); ctx.rotate(-0.45);
    const bend = 3 + x2 * 9;
    ctx.strokeStyle = x2 > 0.05 ? `rgb(255,${220 - 150 * x2},${90 - 70 * x2})` : '#ffe28a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-11, 0); ctx.quadraticCurveTo(0, -bend, 11, 0); ctx.stroke();
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-8, 4); ctx.quadraticCurveTo(0, 4 + bend * 0.6, 8, 4); ctx.stroke();
    ctx.restore();
    if (opt.latch) { ctx.fillStyle = '#ffd34d'; ctx.strokeStyle = '#5a4300'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(EL.x - 6, EL.y + 6, 12, 9, 2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(EL.x, EL.y + 6, 4, Math.PI, 0); ctx.stroke(); }
    // 前臂和拳頭
    const c = clubAt(a);
    if (opt.trail) {
      for (let k = 1; k <= 6; k++) { const aa = a - k * 0.16; if (aa < FOLD) break; const cc = clubAt(aa); ctx.fillStyle = `rgba(200,240,255,${0.32 - k * 0.045})`; ctx.beginPath(); ctx.arc(cc.x, cc.y, CLUB_R + 2, 0, 7); ctx.fill(); }
    }
    ctx.strokeStyle = '#2fa6a0'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(EL.x, EL.y); ctx.lineTo(mix(EL.x, c.x, 0.78), mix(EL.y, c.y, 0.78)); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = '#ffcf5a'; ctx.beginPath(); ctx.arc(EL.x, EL.y, 8, 0, 7); ctx.fill();
    if (!opt.broken) {
      const g = ctx.createRadialGradient(c.x - 4, c.y - 4, 2, c.x, c.y, CLUB_R + 2);
      g.addColorStop(0, '#fff6ef'); g.addColorStop(0.6, '#ffc2d2'); g.addColorStop(1, '#e05a86');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y, CLUB_R, 0, 7); ctx.fill();
      ctx.strokeStyle = '#a63a62'; ctx.lineWidth = 1.5; ctx.stroke();
      if (opt.wear > 0) { ctx.strokeStyle = '#3a1020'; ctx.lineWidth = 1.4; ctx.beginPath(); const n = Math.ceil(opt.wear / 25); for (let i = 0; i < n; i++) { const an = i * 1.7; ctx.moveTo(c.x + Math.cos(an) * 3, c.y + Math.sin(an) * 3); ctx.lineTo(c.x + Math.cos(an + 0.4) * 9, c.y + Math.sin(an + 0.4) * 9); ctx.lineTo(c.x + Math.cos(an - 0.1) * 13, c.y + Math.sin(an - 0.1) * 13); } ctx.stroke(); }
    } else { ctx.fillStyle = '#a63a62'; ctx.beginPath(); ctx.arc(c.x, c.y, 6, 0, 7); ctx.fill(); }
    ctx.restore();
    return c;
  }

  // ---------- 畫獵物 ----------
  const PREY_R = { snail: 26, crab: 24, turban: 30, clam: 30, lab: 26 };
  const PREY_COL = { snail: '#d9a566', crab: '#e2543a', turban: '#7f8f5a', clam: '#c9b9a0', lab: '#d9a566' };
  function cracks(x, y, r, n) {
    ctx.strokeStyle = '#2a1a0c'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const a0 = -2.6 + i * 0.75; ctx.beginPath(); ctx.moveTo(x + Math.cos(a0) * r, y + Math.sin(a0) * r);
      let px = x + Math.cos(a0) * r, py = y + Math.sin(a0) * r;
      for (let k = 1; k <= 3; k++) { px += (x - px) * 0.35 + (k % 2 ? 5 : -5); py += (y - py) * 0.35 + (k % 2 ? -3 : 4); ctx.lineTo(px, py); }
      ctx.stroke();
    }
  }
  function drawPrey(kind, x, n, opt = {}) {
    const r = PREY_R[kind], y = 70 - r + (kind === 'lab' ? -18 : 0);
    const wob = opt.hit > 0 ? Math.sin(opt.hit * 60) * opt.hit * 10 : 0;
    ctx.save(); ctx.translate(x + wob, y);
    if (opt.open) { ctx.globalAlpha = clamp(1 - opt.open * 0.8, 0, 1); }
    if (kind === 'lab') {
      // 測力計：金屬台子、電線、顯示器
      ctx.fillStyle = '#8b96a5'; ctx.fillRect(-30, r - 4, 60, 22); ctx.fillStyle = '#5b6573'; ctx.fillRect(-30, r + 14, 60, 4);
      ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(28, r + 8); ctx.quadraticCurveTo(60, r + 20, 80, r + 26); ctx.stroke();
      ctx.fillStyle = '#28313d'; ctx.fillRect(-24, r + 1, 20, 9); ctx.fillStyle = '#6dff9c'; ctx.fillRect(-22, r + 3, 16 * Math.min(1, (opt.meter || 0)), 5);
    }
    if (kind === 'crab') {
      const walk = Math.sin(time * 14) * (opt.walking ? 4 : 0.5);
      ctx.strokeStyle = '#b8381f'; ctx.lineWidth = 3;
      for (const d of [-1, 1]) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(d * 10, 6); ctx.lineTo(d * (24 + k * 4), 10 + k * 3 + (k % 2 ? walk : -walk)); ctx.lineTo(d * (30 + k * 4), 24); ctx.stroke(); }
      ctx.fillStyle = PREY_COL.crab; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.72, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a2412'; ctx.lineWidth = 1.5; ctx.stroke();
      for (const d of [-1, 1]) { ctx.fillStyle = '#e2543a'; ctx.beginPath(); ctx.ellipse(d * 30, -14, 10, 7, d * 0.6, 0, 7); ctx.fill(); ctx.strokeStyle = '#8a2412'; ctx.stroke(); ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.arc(d * 7, -16, 3, 0, 7); ctx.fill(); }
    } else if (kind === 'snail' || kind === 'lab') {
      if (!opt.hide) { ctx.fillStyle = '#9fb59a'; ctx.beginPath(); ctx.ellipse(-r * 0.7, r * 0.75, r * 0.7, 7, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#9fb59a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-r * 1.1, r * 0.6); ctx.lineTo(-r * 1.35, r * 0.1); ctx.stroke(); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(-r * 1.35, r * 0.08, 2.5, 0, 7); ctx.fill(); }
      ctx.fillStyle = PREY_COL.snail; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
      ctx.strokeStyle = '#8a5a26'; ctx.lineWidth = 3; ctx.beginPath(); for (let k = 0; k < 40; k++) { const an = k * 0.32, rr = r * (1 - k / 44); ctx[k ? 'lineTo' : 'moveTo'](Math.cos(an) * rr, Math.sin(an) * rr); } ctx.stroke();
    } else if (kind === 'turban') {
      ctx.fillStyle = PREY_COL.turban; ctx.beginPath(); ctx.moveTo(-r, r * 0.9); ctx.quadraticCurveTo(-r * 1.1, -r * 0.4, 0, -r); ctx.quadraticCurveTo(r * 1.1, -r * 0.4, r, r * 0.9); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#4c5732'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#5c6a3c'; for (let k = 0; k < 6; k++) { const an = -2.7 + k * 0.5; ctx.beginPath(); ctx.moveTo(Math.cos(an) * r * 0.85, Math.sin(an) * r * 0.85 + 4); ctx.lineTo(Math.cos(an) * r * 1.25, Math.sin(an) * r * 1.25 + 2); ctx.lineTo(Math.cos(an + 0.2) * r * 0.85, Math.sin(an + 0.2) * r * 0.85 + 4); ctx.fill(); }
      ctx.strokeStyle = '#a9b882'; ctx.lineWidth = 2; for (const yy of [-8, 6, 18]) { ctx.beginPath(); ctx.moveTo(-r * 0.8, yy); ctx.quadraticCurveTo(0, yy - 8, r * 0.8, yy); ctx.stroke(); }
    } else if (kind === 'clam') {
      ctx.fillStyle = PREY_COL.clam; ctx.beginPath(); ctx.moveTo(-r * 1.1, r * 0.8); ctx.quadraticCurveTo(-r * 1.1, -r, 0, -r); ctx.quadraticCurveTo(r * 1.1, -r, r * 1.1, r * 0.8); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#7d6c52'; ctx.lineWidth = 2; ctx.stroke();
      for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(0, r * 0.8); ctx.lineTo(k * r * 0.33, -r * 0.92 + Math.abs(k) * 4); ctx.stroke(); }
    }
    if (n > 0) cracks(0, 0, r, n);
    ctx.restore();
    return { x, y, r };
  }

  // ---------- 玩法一：蝦拳出擊 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(pg.lv);
  const hints = {};
  function resetLevel() {
    Object.assign(pg, { s: { ...M.start(pg.lv), armor }, stage: 'ready', endT: 0, noteT: 0, demo: false, auto: false, anim: null, acc: 0, stars: 0, newBest: false, why: null, chart: null });
    pg.held = { btn: false, cv: false }; pg.key = false; parts.length = 0; stopHum();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || pg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); pg.lv = i; pg.tries = 1; pg.showRec = null; resetLevel(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startLevel(demo = false) {
    if (pg.stage === 'play') return;
    ac(); if (pg.stage !== 'ready') resetLevel();
    pg.demo = !!demo; pg.stage = 'play'; pg.showRec = null; pg.s = { ...pg.s, armor: demo ? 'spiral' : armor };
    tone('sine', 300, 700, 0.3, 0.1); renderPanel(); scrollToGame();
  }
  function retry() { if (pg.stage === 'play') return; pg.tries++; resetLevel(); startLevel(); }
  function demo() { if (pg.stage === 'play') return; resetLevel(); startLevel(true); }
  function setArmor(a) { if (!M.ARMOR[a] || pg.stage === 'play') return; armor = a; save('kidsci-shrimp-armor', armor); pg.s = { ...pg.s, armor }; pop(700, 0.08); renderPanel(); }
  const holding = () => pg.stage === 'play' && !pg.anim && (pg.demo || pg.auto ? pg.autoHold : pg.held.btn || pg.held.cv || pg.key);
  /** 放開＝出拳：先算結果，再用慢動作演出來。 */
  function strike() {
    if (pg.stage !== 'play' || pg.anim) return;
    const lv = lvNow(), before = pg.s;
    if (before.x < 0.05) return;
    const s = M.release(before, lv), p = s.last;
    pg.s = s; stopHum();
    const pr = PREY_R[lv.prey], px = p.px, py = 70 - pr + (lv.prey === 'lab' ? -18 : 0);
    const reach = p.kind !== 'whiff';
    const aEnd = reach ? contactAngle(px, pr, py) : OPEN + 0.12;
    pg.anim = { t: 0, p, x0: before.x, aEnd, hitAt: 0.2, bubAt: p.bubble ? 0.62 : null, end: p.bubble ? 1.25 : 0.85, did: {}, px, py, pr };
    latchClick(); whoosh();
  }
  function stepAnim(dt) {
    const A = pg.anim; if (!A) return;
    const lv = lvNow(), p = A.p;
    A.t += dt;
    const c = clubAt(curAngle());
    if (A.t >= A.hitAt && !A.did.hit) {
      A.did.hit = true;
      if (p.kind === 'whiff') {
        for (let i = 0; i < 16; i++) puff(c.x + rnd(-8, 8), c.y + rnd(-8, 8), rnd(-60, 80), rnd(-80, 20), 'bub', rnd(2, 5), rnd(0.6, 1.2));
        tone('sine', 300, 140, 0.3, 0.15);
        floatText(T('打到水了！', 'Just water!'), c.x, c.y - 40);
      } else {
        const power = clamp(p.hit / 1500, 0.2, 1);
        if (p.kind === 'crack') { smash(power); if (!reduce) shake = 0.35 + power * 0.25; for (let i = 0; i < 14; i++) puff(A.px - A.pr * 0.6 + rnd(-6, 6), A.py - A.pr * 0.4 + rnd(-6, 6), rnd(-40, 160), rnd(-200, -40), 'chip', rnd(3, 7), rnd(0.8, 1.4), PREY_COL[lv.prey]); }
        else { bonk(); if (!reduce) shake = 0.15; }
        for (let i = 0; i < 12; i++) { const an = rnd(6.28), v = rnd(60, 200); puff(c.x + 10, c.y, Math.cos(an) * v, Math.sin(an) * v, 'spark', rnd(1.5, 3), rnd(0.2, 0.45)); }
        A.flash = 1; A.preyHit = 1;
        floatText(T('砰！', 'Smack!'), A.px - 30, A.py - 60);
        pg.chart = { hit: p.hit, bub: p.bub, t: 0 };
      }
    }
    if (A.bubAt !== null && A.t >= A.bubAt && !A.did.bub) {
      A.did.bub = true; A.flash2 = 1;
      bubblePop(clamp(p.bub / 500, 0.3, 1));
      for (let i = 0; i < 22; i++) { const an = rnd(6.28), v = rnd(30, 140); puff(A.bx + Math.cos(an) * 6, A.by + Math.sin(an) * 6, Math.cos(an) * v, Math.sin(an) * v - 20, 'bub', rnd(1.5, 4), rnd(0.6, 1.3)); }
      if (p.kind !== 'whiff') { floatText(T('啵！第二擊', 'Pop! Hit 2'), A.px - 10, A.py - 20); A.preyHit = 1; if (!reduce) shake = Math.max(shake, 0.25); }
    }
    if (A.did.hit && !A.did.note && A.t >= (A.bubAt ?? A.hitAt) + 0.12) {
      A.did.note = true; pg.noteT = 2.4;
      if (p.kind === 'crack') { ding(); floatText(T('喀啦！', 'Crack!'), A.px, A.py - 100, true); }
      if (p.kind === 'weak') floatText(T('咚！', 'Bonk!'), A.px, A.py - 100, true);
      if (p.kind === 'nobub') floatText(T('殼太硬！', 'Too hard!'), A.px, A.py - 100, true);
    }
    A.flash = Math.max(0, (A.flash || 0) - dt * 4); A.flash2 = Math.max(0, (A.flash2 || 0) - dt * 4); A.preyHit = Math.max(0, (A.preyHit || 0) - dt * 2.5);
    if (A.t >= A.end) {
      pg.anim = null;
      if (pg.s.res) finish(); else updatePlay();
    }
  }
  /** 現在前臂的角度：蓄力時往後扳一點；出拳時用慢動作甩出去、停在獵物上，再收回來。 */
  function curAngle() {
    const A = pg.anim;
    if (!A) return FOLD + (pg.stage === 'play' ? pg.s.x * 0.12 : 0) + (pg.stage === 'win' ? Math.sin(time * 9) * 0.05 : 0);
    const k = clamp(A.t / A.hitAt, 0, 1), back = clamp((A.t - (A.end - 0.22)) / 0.22, 0, 1);
    const start = FOLD + A.x0 * 0.12;
    if (back > 0) return mix(A.aEnd, FOLD, ease(back));
    return mix(start, A.aEnd, k * k);
  }
  function finish() {
    const s = pg.s; stopHum(); pg.endT = 0; pg.fresh = null;
    pg.held = { btn: false, cv: false }; pg.key = false;
    if (s.res === 'win') {
      pg.stage = 'win';
      const lv = lvNow(), P = drawPreyPos();
      confetti(P.x, P.y - 30); ding(); setTimeout(ding, 240); tone('triangle', 520, 1040, 0.3, 0.12, 0.1);
      floatText(T('開飯了！😋', 'Dinner time! 😋'), 40, -40, true);
      if (!pg.demo) {
        pg.stars = M.stars(s, pg.lv);
        pg.newBest = pg.stars > (best[pg.lv] || 0);
        if (pg.newBest) { best[pg.lv] = pg.stars; save('kidsci-shrimp-stars', best); }
        const card = { snail: 'saddle', turban: 'bubble', armor: 'club', lab: 'force' }[lv.id];
        if (card) unlock(card);
      }
    } else {
      pg.stage = 'fail'; pg.fails++;
      pg.why = M.failWhy(s);
      if (!pg.demo) { hints[pg.lv] = true; unlock('molt'); }
      if (s.res === 'broke') { const c = clubAt(curAngle()); for (let i = 0; i < 16; i++) puff(c.x, c.y, rnd(-120, 120), rnd(-200, -40), 'chip', rnd(3, 6), rnd(0.9, 1.6), '#ffc2d2'); smash(0.7); if (!reduce) shake = 0.5; floatText(T('拳頭碎了！', 'Club broken!'), c.x, c.y - 60, true); }
      else { tone('sine', 520, 200, 0.5, 0.14); floatText(T('溜走了～', 'Got away!'), 120, 0, true); }
    }
    renderPanel();
  }
  function drawPreyPos() { const lv = lvNow(); return { x: M.preyX(lv, pg.s.t), y: 70 - PREY_R[lv.prey] }; }
  function stepPunch(dt) {
    stepParts(dt);
    pg.noteT = Math.max(0, pg.noteT - dt);
    if (pg.chart) pg.chart.t += dt;
    const lv = lvNow();
    if (pg.stage === 'play') {
      if (pg.anim) { stepAnim(reduce ? dt * 2 : dt); updatePlay(); return; }
      if (pg.demo || pg.auto) {
        const inp = M.autopilot(pg.s, lv); pg.autoHold = inp.hold;
        if (inp.release && pg.s.x > 0.05) { strike(); return; }
      }
      const h = holding();
      pg.acc += dt;
      while (pg.acc >= DT && pg.stage === 'play') {
        pg.acc -= DT;
        pg.s = M.step(pg.s, h, DT, lv);
        if (pg.s.res) { finish(); break; }
      }
      if (pg.stage === 'play') {
        if (h) setHum(0.03 + 0.09 * pg.s.x, 70 + 260 * pg.s.x); else stopHum();
        if (h && pg.s.x > 0.9 && Math.random() < dt * 20) { const c = clubAt(curAngle()); puff(c.x + rnd(-10, 10), c.y + rnd(-10, 10), rnd(-20, 20), rnd(-30, -10), 'spark', rnd(1, 2), 0.3); }
      }
    } else if (pg.stage === 'win' || pg.stage === 'fail') {
      pg.endT += dt;
      if (pg.anim) stepAnim(dt);
    }
    updatePlay();
  }
  /** 要放開的那一刻：蓄力有沒有過線、獵物在不在框框裡。 */
  function readyToStrike() {
    const lv = lvNow(), s = pg.s;
    return pg.stage === 'play' && !pg.anim && s.x >= M.NEED[pg.lv] && M.inReach(M.preyX(lv, s.t));
  }
  function drawPunch() {
    const lv = lvNow(), s = pg.s, A = pg.anim;
    sea(lv.p > 120 ? '#08385a' : '#0c4a6e', lv.p > 120 ? '#072a48' : '#0b3557', '#061a30');
    floor();
    // 拳頭打得到的範圍（綠色框框）
    const ok = readyToStrike();
    ctx.fillStyle = ok ? 'rgba(90,230,140,.22)' : 'rgba(120,230,160,.09)';
    ctx.fillRect(M.REACH0, -10, M.REACH1 - M.REACH0, 80);
    ctx.setLineDash([7, 5]); ctx.strokeStyle = ok ? '#6dff9c' : 'rgba(140,240,170,.75)'; ctx.lineWidth = ok ? 3 : 2; ctx.strokeRect(M.REACH0, -10, M.REACH1 - M.REACH0, 80); ctx.setLineDash([]);
    label(T('👊 打得到', '👊 In reach'), (M.REACH0 + M.REACH1) / 2, 84, { size: narrow ? 11 : 12.5, color: '#bfffd2' });
    // 獵物
    let px = M.preyX(lv, s.t), hide = false, open = 0;
    if (A) px = A.px;
    if (pg.stage === 'fail' && s.res === 'escape') { px += pg.endT * 160; hide = false; }
    if (pg.stage === 'win') open = clamp(pg.endT - 0.3, 0, 1);
    const walking = lv.prey === 'crab' && pg.stage === 'play';
    if (!(pg.stage === 'win' && open >= 1)) drawPrey(lv.prey, px, Math.min(s.cracks, 4), { hit: A ? A.preyHit : 0, hide, walking, open, meter: pg.chart ? clamp((pg.chart.hit + pg.chart.bub) / 2000, 0, 1) * Math.max(0, 1 - pg.chart.t / 2) : 0 });
    if (pg.stage === 'win') label('😋', -10 + Math.sin(time * 6) * 3, -40, { size: 30 });
    // 螳螂蝦
    const a = curAngle(), trail = A && A.t < A.hitAt + 0.05;
    const c = drawShrimp(a, pg.stage === 'play' && !A ? s.x : 0, { latch: pg.stage === 'play' && !A && s.x > 0.05, trail, broken: s.res === 'broke', wear: lv.armor ? 100 - s.club : 0 });
    // 空化泡：在拳頭和殼中間長大再塌掉
    if (A && A.bubAt !== null) {
      A.bx = c.x + CLUB_R * 0.6; A.by = c.y - 4;
      if (A.t >= A.hitAt - 0.05 && A.t < A.bubAt) {
        const k = clamp((A.t - (A.hitAt - 0.05)) / (A.bubAt - A.hitAt + 0.05), 0, 1), r = 4 + 18 * Math.sin(k * Math.PI * 0.85);
        const g = ctx.createRadialGradient(A.bx - r * 0.3, A.by - r * 0.3, 1, A.bx, A.by, r);
        g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.7, 'rgba(170,230,255,.35)'); g.addColorStop(1, 'rgba(120,200,255,.7)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(A.bx, A.by, r, 0, 7); ctx.fill();
        if (k > 0.35) label(T('🫧 空化泡', '🫧 Bubble'), A.bx, A.by - 34, { size: narrow ? 12 : 14, color: '#d9f6ff' });
      }
      if (A.flash2 > 0) {
        const r = 10 + (1 - A.flash2) * 70;
        ctx.strokeStyle = `rgba(200,240,255,${A.flash2})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(A.bx, A.by, r, 0, 7); ctx.stroke();
        ctx.fillStyle = `rgba(255,255,230,${A.flash2})`; ctx.beginPath(); ctx.arc(A.bx, A.by, 6 + 8 * A.flash2, 0, 7); ctx.fill();
        // 螺旋盔甲擋住震波（2025 年的發現）：震波碰到拳頭就變小
        if (lv.armor && (s.armor || armor) === 'spiral') { ctx.strokeStyle = `rgba(255,211,77,${A.flash2})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(c.x, c.y, CLUB_R + 5, 0, 7); ctx.stroke(); }
      }
    }
    if (A && A.t < 0.3) label(T('喀！', 'Click!'), EL.x - 10, EL.y - 34, { size: narrow ? 16 : 20, color: '#ffe066' });
    if (A && A.flash > 0) {
      const g = ctx.createRadialGradient(c.x + 8, c.y, 2, c.x + 8, c.y, 60);
      g.addColorStop(0, `rgba(255,255,240,${A.flash})`); g.addColorStop(1, 'rgba(255,255,240,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x + 8, c.y, 60, 0, 7); ctx.fill();
    }
    drawParts();
    // 文字
    label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${pg.lv + 1} 關：`, `Level ${pg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, 0, wy(18), { size: narrow ? 13.5 : 15 });
    const left = Math.max(0, lv.time - s.t);
    label(`🐚 ${s.cracks} / ${lv.need}　⏱ ${Math.ceil(left)} ${T('秒', 's')}`, 0, wy(40), { size: narrow ? 12.5 : 13.5, color: left < 6 && pg.stage === 'play' ? '#ff9a85' : '#ffe2b8' });
    if (A) label(T('🐢 慢動作播放（真的只有幾毫秒）', '🐢 Slow motion (really just a few ms)'), 0, wy(ch - 40), { size: narrow ? 11 : 12, color: '#bfe6ff' });
    if (pg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🦐 開始！」', 'Press “🦐 Start!”'), 40, -120, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (pg.stage === 'play' && !A && holding() && s.x >= M.NEED[pg.lv] && !M.inReach(M.preyX(lv, s.t))) label(T('等牠走進框框…', 'Wait for the zone…'), 186, -40, { size: 13, color: '#bfffd2' });
    if (pg.stage === 'play' && !A && ok && holding()) label(T('放開！', 'Let go!'), 60, -60, { size: narrow ? 20 : 24, color: '#fff3a0' });
    gauges();
    chart();
  }
  /** 左邊的蓄力表：橘色破殼線、藍色起泡線、速度。 */
  function gauges() {
    screen();
    const lv = lvNow(), s = pg.s, h = narrow ? clamp(ch * 0.22, 70, 100) : clamp(ch * 0.34, 96, 190), x0 = 8, y0 = narrow ? 56 : 58, w = narrow ? 64 : 76;
    const bx = x0 + 10, bw = narrow ? 18 : 22, by = y0 + 30;
    ctx.fillStyle = 'rgba(5,16,30,.75)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 54 + (lv.armor ? 30 : 0), 12); ctx.fill();
    const xNow = pg.anim ? pg.anim.x0 : s.x;
    ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, by, bw, h);
    const need = M.NEED[pg.lv], bubX = M.bubbleX(lv);
    const col = xNow >= need ? '#5be28a' : xNow >= need * 0.8 ? '#ffc34d' : '#ff8a3d';
    ctx.fillStyle = col; ctx.fillRect(bx, by + h - xNow * h, bw, xNow * h);
    // 線
    const line = (x, c, ico) => { if (x > 1) return; const yy = by + h - x * h; ctx.strokeStyle = c; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(bx - 4, yy); ctx.lineTo(bx + bw + 4, yy); ctx.stroke(); stext(ico, bx + bw + (narrow ? 13 : 16), yy, { size: narrow ? 12 : 14 }); };
    const showBub = lv.id === 'turban' || lv.id === 'armor' || lv.id === 'lab' || pg.lv > 2;
    if (showBub && Math.abs(bubX - need) < 0.03) { line(need, '#ff8a3d', '🫧'); const yy = by + h - need * h; ctx.strokeStyle = '#6fd3ff'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(bx - 4, yy); ctx.lineTo(bx + bw + 4, yy); ctx.stroke(); ctx.setLineDash([]); }
    else { if (showBub) line(bubX, '#6fd3ff', '🫧'); line(need, '#ff8a3d', '🐚'); }
    stext(`${Math.round(M.speed(xNow))}`, x0 + w / 2, y0 + 12, { size: narrow ? 15 : 17, weight: 800, color: xNow >= need ? '#7dffa6' : '#fff' });
    stext(T('公尺/秒', 'm/s'), x0 + w / 2, y0 + 25, { size: 10, color: '#c6d3e0', weight: 600 });
    stext(T('蓄力', 'Charge'), x0 + w / 2, by + h + 14, { size: narrow ? 11 : 12, color: '#c6d3e0' });
    if (lv.armor) {
      const cy = by + h + 28, cwid = w - 16;
      ctx.fillStyle = '#0b1626'; ctx.fillRect(x0 + 8, cy, cwid, 8);
      ctx.fillStyle = s.club > 50 ? '#ffc2d2' : s.club > 25 ? '#ffc34d' : '#ff6b5a'; ctx.fillRect(x0 + 8, cy, cwid * s.club / 100, 8);
      stext(`👊 ${T('拳頭', 'Club')}`, x0 + w / 2, cy + 18, { size: 10.5, color: '#ffd9e4' });
    }
    world();
  }
  /** 右下角的測力計：兩個力的高峰，相隔大約 0.4 毫秒。 */
  function chart() {
    if (!pg.chart) return;
    screen();
    const w = narrow ? 124 : 168, h = narrow ? 62 : 80, x0 = cw - w - 8, y0 = narrow ? 58 : 62;
    const a = clamp(3.5 - pg.chart.t, 0.35, 1);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(5,16,30,.8)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 10); ctx.fill();
    const px0 = x0 + 10, py0 = y0 + h - 14, pw = w - 20, ph = h - 34, scale = (f) => (f / 2000) * ph;
    ctx.strokeStyle = '#3b5068'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(px0 + pw, py0); ctx.stroke();
    const k = clamp(pg.chart.t / 0.6, 0, 1), p1 = px0 + pw * 0.22, p2 = px0 + pw * 0.66;
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px0, py0);
    for (let i = 0; i <= 60 * k; i++) { const x = px0 + (pw * i) / 60; const f = pg.chart.hit * Math.exp(-(((x - p1) / 5) ** 2)) + pg.chart.bub * Math.exp(-(((x - p2) / 4) ** 2)); ctx.lineTo(x, py0 - scale(f)); }
    ctx.stroke();
    stext(T('📈 測力計', '📈 Force meter'), x0 + w / 2, y0 + 9, { size: narrow ? 10 : 11, color: '#c6d3e0' });
    stext(`${fmt(pg.chart.hit)}`, p1, py0 - scale(pg.chart.hit) - 8, { size: narrow ? 10 : 11, color: '#ffe8a0' });
    if (pg.chart.bub) stext(`${fmt(pg.chart.bub)}`, p2, py0 - scale(pg.chart.bub) - 8, { size: narrow ? 10 : 11, color: '#bfeaff' });
    stext(pg.chart.bub ? T('↔ 0.4 毫秒', '↔ 0.4 ms') : T('沒有泡泡', 'no bubble'), (p1 + p2) / 2 + 6, py0 + 7, { size: 9.5, color: '#9fb0c8' });
    ctx.globalAlpha = 1;
    world();
  }

  // ---------- 玩法二：螳螂蝦眼鏡 ----------
  const LENS_R = 78;
  const SYMBOLS = [{ x: -175, y: -85, kind: 'fish' }, { x: 40, y: 95, kind: 'star' }, { x: 185, y: -70, kind: 'heart' }];
  const SHRIMPS = [{ x: -190, light: { un: true } }, { x: 0, light: { un: true } }, { x: 190, light: { circ: 1 } }];
  const CIRC = SHRIMPS.findIndex((s) => s.light.circ);
  const TUMORS = [{ x: -150, y: 60 }, { x: 70, y: -95 }, { x: 175, y: 85 }];
  const CELLS = Array.from({ length: 70 }, (_, i) => ({ x: -290 + ((i * 97) % 580), y: -190 + ((i * 53 + (i % 7) * 31) % 380), r: 14 + ((i * 7) % 9) }));
  const mission = () => MISSIONS[ey.m].id;
  /** 把亮度 0–1 換成「螳螂蝦眼鏡」的顏色（暗藍到亮黃綠）。 */
  const vis = (b) => `rgb(${Math.round(mix(14, 230, b))},${Math.round(mix(30, 255, b))},${Math.round(mix(60, 150, b))})`;
  function shapePath(kind, x, y, s = 1) {
    ctx.beginPath();
    if (kind === 'fish') { ctx.ellipse(x, y, 34 * s, 18 * s, 0, 0, 7); ctx.moveTo(x - 28 * s, y); ctx.lineTo(x - 52 * s, y - 16 * s); ctx.lineTo(x - 52 * s, y + 16 * s); ctx.closePath(); }
    else if (kind === 'star') { for (let k = 0; k < 10; k++) { const r = (k % 2 ? 15 : 36) * s, an = -Math.PI / 2 + (k * Math.PI) / 5; ctx[k ? 'lineTo' : 'moveTo'](x + Math.cos(an) * r, y + Math.sin(an) * r); } ctx.closePath(); }
    else { ctx.moveTo(x, y + 28 * s); ctx.bezierCurveTo(x - 46 * s, y - 2 * s, x - 22 * s, y - 38 * s, x, y - 14 * s); ctx.bezierCurveTo(x + 22 * s, y - 38 * s, x + 46 * s, y - 2 * s, x, y + 28 * s); }
  }
  const MS = 0.72, spotAt = (s) => ({ x: s.x + 50 - 184 * MS, y: 20 + 20 * MS });
  function miniShrimp(x, y, spotCol) {
    ctx.save(); ctx.translate(x, y); ctx.scale(MS, MS);
    for (let i = 5; i >= 0; i--) { ctx.fillStyle = i % 2 ? '#2f9b62' : '#38b06f'; ctx.beginPath(); ctx.roundRect(-40 - i * 26 - 14, 20 - (36 - i * 2) / 2, 28, 36 - i * 2, 8); ctx.fill(); }
    ctx.fillStyle = '#3fbf78'; ctx.beginPath(); ctx.ellipse(-20, 14, 34, 22, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2ab3a8'; for (const ex of [-6, 6]) { ctx.beginPath(); ctx.ellipse(ex, -22, 7, 10, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#e5f3a8'; ctx.fillRect(-13, -24, 26, 4);
    ctx.fillStyle = '#ff7fa8'; ctx.beginPath(); ctx.ellipse(16, 0, 12, 5, -0.6, 0, 7); ctx.fill();
    ctx.restore();
    // 尾巴上的斑點
    ctx.fillStyle = spotCol; ctx.beginPath(); ctx.arc(x - 184 * MS, y + 20 * MS, 16, 0, 7); ctx.fill();
  }
  function drawEye() {
    const m = mission(), A = ey.angle;
    if (m === 'cam') {
      sea('#3a1a2a', '#2a1222', '#1a0b16');
      ctx.fillStyle = '#e9a7b8'; ctx.beginPath(); ctx.roundRect(-290, -190, 580, 380, 30); ctx.fill();
      for (const c of CELLS) { ctx.fillStyle = '#f3c0cd'; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 7); ctx.fill(); ctx.fillStyle = '#b45d85'; ctx.beginPath(); ctx.arc(c.x + 2, c.y - 1, c.r * 0.32, 0, 7); ctx.fill(); }
    } else if (m === 'lin') {
      sea();
      ctx.fillStyle = '#6b7f8e'; ctx.beginPath(); ctx.roundRect(-290, -190, 580, 380, 40); ctx.fill();
      ctx.fillStyle = '#7d93a3'; for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.ellipse(-270 + ((i * 131) % 540), -170 + ((i * 71) % 340), 16 + (i % 4) * 6, 8 + (i % 3) * 4, i, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#e0607e'; for (const [x, y] of [[-250, 150], [-90, -160], [250, 140], [120, 30]]) { ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); }
    } else {
      sea(); floor();
      for (const [i, s] of SHRIMPS.entries()) { miniShrimp(s.x + 50, 20, '#ff9f5a'); label(`${i + 1}`, spotAt(s).x + 40, -30, { size: 16, color: '#fff3d6' }); }
    }
    // 找到的暗號：外面也畫出金色的框
    if (m === 'lin') SYMBOLS.forEach((s, i) => { if (ey.found.lin[i]) { ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); shapePath(s.kind, s.x, s.y); ctx.stroke(); ctx.setLineDash([]); } });
    if (m === 'cam') TUMORS.forEach((t, i) => { if (ey.found.cam[i]) { ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.arc(t.x, t.y, 34, 0, 7); ctx.stroke(); ctx.setLineDash([]); } });
    // 鏡片裡：偏振的世界
    const { x: lx, y: ly } = ey.lens;
    ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, LENS_R, 0, 7); ctx.clip();
    if (m === 'lin') {
      ctx.fillStyle = vis(M.seen({ lin: 0 }, A)); ctx.fillRect(lx - LENS_R, ly - LENS_R, LENS_R * 2, LENS_R * 2);
      for (const s of SYMBOLS) { ctx.fillStyle = vis(M.seen({ lin: 90 }, A)); shapePath(s.kind, s.x, s.y); ctx.fill(); }
    } else if (m === 'circ') {
      ctx.fillStyle = vis(0.5); ctx.fillRect(lx - LENS_R, ly - LENS_R, LENS_R * 2, LENS_R * 2);
      for (const s of SHRIMPS) { ctx.globalAlpha = 0.35; miniShrimp(s.x + 50, 20, 'transparent'); ctx.globalAlpha = 1; const sp = spotAt(s); ctx.fillStyle = vis(M.seen(s.light, A, ey.qwp)); ctx.beginPath(); ctx.arc(sp.x, sp.y, 16, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; ctx.stroke(); }
    } else {
      ctx.fillStyle = '#05060a'; ctx.fillRect(lx - LENS_R, ly - LENS_R, LENS_R * 2, LENS_R * 2);
      for (const c of CELLS) { ctx.strokeStyle = `rgba(120,140,200,${M.camera(0.9) * 2})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 7); ctx.stroke(); }
      for (const t of TUMORS) {
        const b = M.camera(0.1), g = ctx.createRadialGradient(t.x, t.y, 2, t.x, t.y, 34);
        g.addColorStop(0, `rgba(255,240,255,${b * 2})`); g.addColorStop(0.5, `rgba(255,120,230,${b * 1.6})`); g.addColorStop(1, 'rgba(255,80,200,0)');
        ctx.fillStyle = g; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(t.x + Math.cos(k * 1.3) * 12, t.y + Math.sin(k * 1.7) * 10, 16, 0, 7); ctx.fill(); }
      }
    }
    ctx.restore();
    // 鏡框和鏡片的方向線
    ctx.strokeStyle = m === 'cam' ? '#ffb4e0' : '#ffd34d'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(lx, ly, LENS_R, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#2a1a06'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(lx, ly, LENS_R + 3, 0, 7); ctx.stroke();
    if (m !== 'cam') {
      const r = Math.PI * A / 180;
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(lx - Math.cos(r) * LENS_R, ly - Math.sin(r) * LENS_R); ctx.lineTo(lx + Math.cos(r) * LENS_R, ly + Math.sin(r) * LENS_R); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(lx + Math.cos(r) * LENS_R, ly + Math.sin(r) * LENS_R, 8, 0, 7); ctx.fill();
      label(`${Math.round(((A % 180) + 180) % 180)}°`, lx, ly + LENS_R + 18, { size: 13, color: '#ffe8a0' });
      if (m === 'circ' && ey.qwp) label(T('＋四分之一波片', '+ quarter-wave plate'), lx, ly - LENS_R - 16, { size: 12, color: '#bfeaff' });
    } else label(T('📷 偏振相機', '📷 Polarisation camera'), lx, ly + LENS_R + 18, { size: 13, color: '#ffd0ee' });
    label(m === 'cam' ? T('🔬 組織切片（示意）', '🔬 Tissue sample (illustration)') : m === 'lin' ? T('🪨 礁岩牆', '🪨 Reef wall') : T('🦐 三隻螳螂蝦', '🦐 Three mantis shrimps'), 0, wy(18), { size: narrow ? 13.5 : 15 });
    const prog = m === 'lin' ? `${ey.found.lin.filter(Boolean).length} / 3` : m === 'cam' ? `${ey.found.cam.filter(Boolean).length} / 3` : eyeDone.circ ? '1 / 1' : '0 / 1';
    label(`${MISSIONS[ey.m].ico} ${T('找到', 'Found')} ${prog}`, 0, wy(40), { size: narrow ? 12.5 : 13.5, color: '#ffe2b8' });
    drawParts();
  }
  function stepEye(dt) {
    stepParts(dt);
    if (ey.rot) { ey.angle = (ey.angle + ey.rot * 75 * dt + 360) % 360; ey.turned += Math.abs(ey.rot) * 75 * dt; }
    const m = mission(), { x: lx, y: ly } = ey.lens;
    ey.near = false;
    if (m === 'lin') SYMBOLS.forEach((s, i) => {
      if (ey.found.lin[i]) return;
      const d = Math.hypot(lx - s.x, ly - s.y);
      if (d < 46) {
        ey.near = true;
        if (M.contrast({ lin: 0 }, { lin: 90 }, ey.angle) > 0.5) { ey.dwell[i] += dt; if (ey.dwell[i] > 0.45) foundOne('lin', i, s.x, s.y); }
      } else ey.dwell[i] = 0;
    });
    if (m === 'cam') TUMORS.forEach((t, i) => {
      if (ey.found.cam[i]) return;
      if (Math.hypot(lx - t.x, ly - t.y) < 50) { ey.dwell[i] += dt; if (ey.dwell[i] > 0.35) foundOne('cam', i, t.x, t.y); } else ey.dwell[i] = 0;
    });
    updateEye();
  }
  function foundOne(m, i, x, y) {
    ey.found[m][i] = true; ey.dwell[i] = 0;
    ding(); buzz(30); confetti(x, y);
    floatText(m === 'lin' ? T('找到暗號！', 'Message found!') : T('可疑的地方！', 'Suspicious spot!'), x, y - 50);
    if (ey.found[m].every(Boolean)) completeMission(m === 'lin' ? 'lin' : 'cam');
    renderPanel();
  }
  function completeMission(id) {
    const was = eyeDone[id]; eyeDone[id] = true; save('kidsci-shrimp-eye', eyeDone);
    pg.fresh = null; unlock({ lin: 'roll', circ: 'circ', cam: 'camera' }[id]);
    if (!was) { tone('triangle', 520, 1040, 0.3, 0.12); setTimeout(ding, 200); }
    if (['lin', 'circ', 'cam'].every((k) => eyeDone[k])) confetti(0, -100);
  }
  function pickShrimp(i) {
    if (mission() !== 'circ' || !SHRIMPS[i]) return;
    ac(); ey.picked = i;
    if (!ey.qwp) { ey.wrong = 'noqwp'; tone('sine', 300, 180, 0.3, 0.12); }
    else if (i === CIRC) { ey.wrong = null; confetti(SHRIMPS[i].x - 40, 0); floatText(T('就是牠！', 'That one!'), SHRIMPS[i].x, -60, true); completeMission('circ'); }
    else { ey.wrong = 'not'; tone('sine', 300, 180, 0.3, 0.12); }
    renderPanel();
  }
  function setMission(i) { if (!MISSIONS[i]) return; ac(); $('#float')?.replaceChildren(); ey.m = i; ey.dwell = [0, 0, 0]; ey.wrong = null; ey.picked = null; ey.lens = { x: -60, y: 0 }; if (i !== 1) ey.qwp = false; parts.length = 0; pop(600, 0.08); renderPanel(); }
  function toggleQwp() { ey.qwp = !ey.qwp; ey.wrong = null; ac(); pop(ey.qwp ? 900 : 500, 0.1); renderPanel(); }
  function resetEye() { eyeDone = {}; save('kidsci-shrimp-eye', eyeDone); ey.found = { lin: [false, false, false], cam: [false, false, false] }; setMission(0); }
  function moveLens(px, py) { ey.lens = { x: clamp(wx(px), -290, 290), y: clamp(wy(py), -190, 190) }; }

  // ---------- 版面 ----------
  function playTalk() {
    const lv = lvNow(), s = pg.s;
    if (pg.stage === 'ready') return L(READY[lv.id]) + (hints[pg.lv] && lv.armor ? T(' 提示：<b>🌀 螺旋</b>。', ' Hint: <b>🌀 spiral</b>.') : '');
    if (pg.stage === 'win') return pg.demo ? T('看到了嗎？<b>按住蓄力、超過線再放開</b>，獵物在框框裡才出拳。<b>換你試試看！</b>', 'See? <b>Hold to charge, pass the line, then let go</b>, and only strike when the prey is in the zone. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (pg.stage === 'fail') {
      if (pg.why === 'broke') return `${L(FAIL.broke)} ${L(BROKE[s.armor || armor])}${pg.fresh === 'molt' ? T(' 別擔心，你拿到一張<b>紀錄卡</b>！', ' Don’t worry, you got a <b>record card</b>!') : ''}`;
      const away = lv.prey === 'snail' || lv.prey === 'turban' ? T('（牠躲進石縫了）', ' (it hid in a crack in the rocks)') : '';
      return `${L(FAIL[pg.why])}${pg.why === 'slow' ? away : ''} ${L(FIX[pg.why])}${pg.fresh === 'molt' ? T(' 你拿到一張<b>紀錄卡</b>！', ' You got a <b>record card</b>!') : ''}`;
    }
    if (pg.demo) return T('看隊長示範：<b>按住蓄力，超過線再放開</b>，獵物在綠色框框裡才出拳。', 'Watch the Captain: <b>hold to charge, pass the line, let go</b>, and only when the prey is in the green zone.');
    if (pg.anim && pg.anim.did.note || pg.noteT > 0 && s.last && NOTE[s.last.kind]) {
      const k = s.last && s.last.kind;
      if (k === 'crack') return `${L(NOTE.crack)} ${T(`還要 ${lv.need - s.cracks} 塊。`, `${lv.need - s.cracks} more to go.`)}${s.last.bubble ? T(' 泡泡也幫你打了一下！', ' The bubble hit too!') : ''}`;
      if (NOTE[k]) return L(NOTE[k]);
    }
    if (pg.anim) return T('<b>卡榫打開！</b>彈簧一口氣把能量放出來……', '<b>Latch open!</b> The spring lets all its energy go at once…');
    const h = holding(), need = M.NEED[pg.lv];
    if (lv.armor && s.club < 35) return T('<b>拳頭快撐不住了！</b>別浪費拳頭。', '<b>Your club is nearly broken!</b> Don’t waste punches.');
    if (h && s.x < need) return s.x < need * 0.6 ? T('肌肉正在把彈簧<b>慢慢壓緊</b>……繼續按住！', 'Your muscles are <b>slowly squeezing the spring</b>… keep holding!') : T('快到了……要超過<b>橘色破殼線</b>！', 'Nearly there… get past the <b>orange crack line</b>!');
    if (h && !M.inReach(M.preyX(lv, s.t))) return T('彈簧壓緊、卡榫鎖住了！<b>等牠走進綠色框框</b>再放開。', 'Spring squeezed and latched! <b>Wait until it walks into the green zone</b>, then let go.');
    if (h) return T('<b>放開！出拳！</b>', '<b>Let go! Strike!</b>');
    return T('<b>按住「✊ 蓄力」</b>，放開就出拳！', '<b>Hold “✊ Charge”</b> and let go to strike!');
  }
  function eyeTalk() {
    const m = mission();
    if (m === 'lin') {
      if (ey.found.lin.every(Boolean)) return T('<b>3 個暗號都找到了！</b>偏振光只往一個方向振動。牆和暗號的光方向差 90°，鏡片轉到某些角度，一個亮、一個暗，就看得出來；轉到 45° 兩個一樣亮，就消失了。螳螂蝦也會轉眼睛，讓暗號最清楚！', '<b>All 3 messages found!</b> Polarised light vibrates in just one direction. The wall’s light and the message’s light are 90° apart, so at some angles one looks bright and the other dark. At 45° they look the same and the message vanishes. Mantis shrimps roll their eyes to see such messages best!');
      if (ey.near) return T('這裡好像有東西……<b>轉一轉鏡片</b>（↺ ↻）！', 'Something is here… <b>turn the lens</b> (↺ ↻)!');
      return T('牆上藏著別的螳螂蝦留下的<b>偏振光暗號</b>，我們的眼睛看不出來！<b>拖動鏡片</b>到牆上，再<b>轉動鏡片</b>，找出 3 個暗號。', 'Other mantis shrimps have left <b>polarised-light messages</b> on this wall that our eyes cannot see! <b>Drag the lens</b> over the wall and <b>turn it</b> to find 3 messages.');
    }
    if (m === 'circ') {
      if (eyeDone.circ && ey.picked === CIRC) return T('<b>就是 3 號！</b>牠的斑點發出圓偏振光：光的振動方向一邊前進、一邊轉圈圈。四分之一波片（螳螂蝦眼睛裡的 R8 細胞就像這個）把它變回一個方向，轉鏡片就看得出來了。', '<b>It’s number 3!</b> Its spot gives off circularly polarised light: the vibration direction spins round as the light travels. A quarter-wave plate (the R8 cells in a mantis shrimp’s eye work like one) turns it back into one direction, so turning the lens reveals it.');
      if (ey.wrong === 'noqwp') return T('還分不出來喔！圓偏振光的方向一直在轉，普通鏡片怎麼轉都只讓<b>一半</b>過去。先打開<b>四分之一波片</b>！', 'You can’t tell yet! Circular light keeps spinning, so an ordinary lens always lets through <b>half</b> of it, whichever way you turn it. Switch on the <b>quarter-wave plate</b> first!');
      if (ey.wrong === 'not') return T('這隻的斑點<b>怎麼轉都一樣亮</b>，不是牠。再找找看！', 'This one’s spot <b>looks the same at every angle</b>. Not this one. Keep looking!');
      if (ey.qwp) return T('現在把鏡片移到斑點上、<b>轉動鏡片</b>，看哪一隻的斑點會<b>忽亮忽暗</b>，就點牠的號碼！', 'Now move the lens over the spots and <b>turn it</b>. Whose spot <b>flashes bright and dark</b>? Tap that number!');
      if (ey.turned > 120) return T('怎麼轉都一樣？圓偏振光的方向一直在轉，普通鏡片永遠只讓<b>一半</b>過去。打開螳螂蝦的祕密武器：<b>四分之一波片</b>！', 'Always the same? Circular light keeps spinning, so an ordinary lens always lets through <b>half</b>. Switch on the mantis shrimp’s secret weapon: the <b>quarter-wave plate</b>!');
      return T('三隻螳螂蝦尾巴上都有斑點，其中一隻在用<b>圓偏振光</b>打暗號。把鏡片移到斑點上，<b>轉轉看</b>……', 'All three mantis shrimps have a spot on the tail, and one is signalling with <b>circularly polarised light</b>. Move the lens over the spots and <b>turn it</b>…');
    }
    if (ey.found.cam.every(Boolean)) return T('<b>3 個可疑的地方都找到了！</b>科學家學螳螂蝦的眼睛，做出又小又靈敏的偏振相機，可以裝在內視鏡上，幫醫生早一點找到癌細胞。', '<b>All 3 suspicious spots found!</b> Scientists copied the mantis shrimp eye to make a tiny, sensitive polarisation camera that can fit on an endoscope and help doctors find cancer earlier.');
    return T('這是學螳螂蝦眼睛做的<b>偏振相機</b>：健康的細胞排得整齊，光的方向不會亂，看起來<b>暗暗的</b>；癌細胞亂成一團，把光的方向打亂，看起來<b>亮亮的</b>。拖動相機，找出 3 個可疑的地方！', 'This is a <b>polarisation camera</b> inspired by mantis shrimp eyes. Healthy cells are neatly arranged and keep the light’s direction, so they look <b>dark</b>. Cancer cells are a jumble that scrambles the light, so they look <b>bright</b>. Drag the camera and find 3 suspicious spots!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('螳螂蝦紀錄卡', 'Mantis shrimp record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${pg.fresh === r.id ? ' fresh' : ''}${pg.showRec === r.id ? ' on' : ''}" aria-pressed="${pg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${r.year || T('換殼', 'Moult')}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${pg.showRec ? `<p class="fact">${REC[pg.showRec].ico} ${records.includes(pg.showRec) ? L(REC[pg.showRec].text) : T(`還沒拿到。${L(REC[pg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[pg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'punch' ? pg.stage === 'play' || pg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'punch') {
      const lv = lvNow(), top = unlockedLevel(), st = pg.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${lv.armor && st !== 'play' ? `<fieldset class="pick armor"><legend><i>🛡️</i>${T('拳頭裡的纖維怎麼排？', 'How are the fibres in your club arranged?')}</legend><div class="row">${Object.keys(M.ARMOR).map((k) => `<button type="button" data-armor="${k}" aria-pressed="${armor === k}"><span class="ico ply ${k}" aria-hidden="true"><i></i><i></i><i></i><i></i></span>${L(ARMOR_TEXT[k].name)}</button>`).join('')}</div></fieldset>` : ''}
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦐 ${T('開始！', 'Start!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<button class="cta hold charge" id="charge" type="button" ${pg.demo ? 'disabled' : ''}>✊ ${T('按住蓄力・放開出拳', 'Hold to charge · let go to strike')}</button>
          <p class="keys">${T('鍵盤：按住空白鍵或 ↑ 蓄力，放開出拳', 'Keyboard: hold Space or ↑ to charge, release to strike')}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${pg.demo ? '👀' : '🏆'}</span><h3>${pg.demo ? T('隊長示範完成', 'Captain demo done') : T('開飯了！', 'Dinner time!')}<small class="stars">${starsHtml(pg.demo ? 0 : pg.stars)}</small></h3></div>
            ${pg.demo ? '' : `<p class="small">${T(`★ 敲開　★ ${lv.par} 秒內（你用了 ${pg.s.t.toFixed(1)} 秒）　★ 每一拳都有用（浪費了 ${pg.s.weak + pg.s.nobub + pg.s.whiff} 拳）`, `★ Crack it　★ Within ${lv.par} s (you took ${pg.s.t.toFixed(1)} s)　★ No wasted punches (${pg.s.weak + pg.s.nobub + pg.s.whiff} wasted)`)}${pg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${pg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : pg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[pg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[pg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再打一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：戴上螳螂蝦眼鏡 →', 'Next: put on mantis shrimp lenses →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再打一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${!pg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${pg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startLevel());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(pg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('eye'));
      bindHold($('#charge'), (on) => { pg.held.btn = on; if (!on) strike(); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      panel.querySelectorAll('[data-armor]').forEach((b) => { b.onclick = () => setArmor(b.dataset.armor); });
      playKey = ''; updatePlay();
    } else {
      const m = mission(), all = ['lin', 'circ', 'cam'].every((k) => eyeDone[k]);
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="levels three" role="group" aria-label="${T('任務', 'Missions')}">${MISSIONS.map((x, i) => `<button type="button" data-m="${i}" class="${eyeDone[x.id] ? 'got' : ''}" aria-pressed="${ey.m === i}"><span class="big">${x.ico}</span><span>${i + 1}. ${L(x.name)}</span>${eyeDone[x.id] ? '<small class="stars"><i class="on">★</i></small>' : ''}</button>`).join('')}</div>
        ${m !== 'cam' ? `<div class="pad">
            <button class="pm hold" id="rotl" type="button" aria-label="${T('鏡片往左轉', 'Turn lens left')}"><span class="big">↺</span><span>${T('轉', 'Turn')}</span></button>
            <div class="angle"><b id="angle">${Math.round(((ey.angle % 180) + 180) % 180)}°</b><span>${T('鏡片角度', 'Lens angle')}</span></div>
            <button class="pm hold" id="rotr" type="button" aria-label="${T('鏡片往右轉', 'Turn lens right')}"><span class="big">↻</span><span>${T('轉', 'Turn')}</span></button>
          </div>` : ''}
        ${m === 'circ' ? `<button class="ghost wide toggle" id="qwp" type="button" aria-pressed="${ey.qwp}">🧿 ${T('四分之一波片（螳螂蝦的 R8 細胞）', 'Quarter-wave plate (mantis shrimp R8 cells)')}：${ey.qwp ? T('開', 'ON') : T('關', 'OFF')}</button>
          <fieldset class="pick shrimps"><legend><i>?</i>${T('哪一隻在打圓偏振暗號？', 'Who sends the circular signal?')}</legend><div class="row">${SHRIMPS.map((s, i) => `<button type="button" data-shrimp="${i}" aria-pressed="${ey.picked === i}" class="${ey.picked === i ? (i === CIRC && ey.qwp ? 'right' : 'wrong') : ''}"><span class="ico">🦐</span>${T(`${i + 1} 號`, `No. ${i + 1}`)}</button>`).join('')}</div></fieldset>` : ''}
        <p class="keys">${T('拖動畫面移動鏡片；鍵盤：方向鍵移動、Q／E 轉鏡片', 'Drag on the picture to move the lens. Keyboard: arrows move, Q / E turn the lens')}</p>
        ${all ? `<div class="badge"><span class="big">🏅</span><b>${T('偏振偵探', 'Polarisation detective')}</b><span>${T('三個任務都完成了！', 'All three missions done!')}</span></div><button class="ghost" id="eyeagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${eyeDone.lin ? 'done' : ''}">${T('用鏡片找出牆上的 3 個偏振光暗號', 'Use the lens to find 3 polarised messages on the wall')}<em>${ey.found.lin.filter(Boolean).length} / 3</em></li>
          <li class="${eyeDone.circ ? 'done' : ''}">${T('找出用圓偏振光打暗號的螳螂蝦', 'Find the mantis shrimp sending circular signals')}</li>
          <li class="${eyeDone.cam ? 'done' : ''}">${T('用偏振相機找出 3 個可疑的地方', 'Find 3 suspicious spots with the polarisation camera')}<em>${ey.found.cam.filter(Boolean).length} / 3</em></li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => setMission(+b.dataset.m); });
      panel.querySelectorAll('[data-shrimp]').forEach((b) => { b.onclick = () => pickShrimp(+b.dataset.shrimp); });
      // 長按連續轉；單點（不到 0.25 秒）補到剛好轉一個步進（15 度）
      const bindRot = (el, dir) => {
        let t0 = 0;
        bindHold(el, (on) => {
          if (on) { t0 = performance.now(); ey.rot = dir; return; }
          if (ey.rot === dir) ey.rot = 0;
          const dt = (performance.now() - t0) / 1000;
          if (dt < 0.25) { const extra = Math.max(0, 15 - 75 * dt); ey.angle = (ey.angle + dir * extra + 360) % 360; ey.turned += extra; }
        });
      };
      bindRot($('#rotl'), -1); bindRot($('#rotr'), 1);
      $('#qwp')?.addEventListener('click', toggleQwp);
      $('#eyeagain')?.addEventListener('click', resetEye);
      eyeKey = ''; updateEye();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { pg.showRec = pg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  function bindHold(el, set) {
    if (!el) return;
    let down = false;
    const on = (e) => { if (el.disabled) return; ac(); e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } down = true; set(true); el.classList.add('down'); };
    const off = () => { if (!down) return; down = false; set(false); el.classList.remove('down'); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); down = true; set(true); el.classList.add('down'); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); off(); } });
  }
  let playKey = '', eyeKey = '';
  function updatePlay() {
    if (tab !== 'punch' || !$('#talk')) return;
    const talk = playTalk(), ready = readyToStrike() && holding(), h = holding();
    const key = `${talk}|${ready}|${h}|${pg.stage}`;
    if (key === playKey) return; playKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#charge')?.classList.toggle('alert', ready);
    $('#charge')?.classList.toggle('on', h);
    const lv = lvNow();
    canvas?.setAttribute('aria-label', T(`海底。螳螂蝦和${L(LEVEL_TEXT[lv.id].prey)}。蓄力 ${Math.round(pg.s.x * 100)}%，敲破 ${pg.s.cracks} / ${lv.need} 塊，還有 ${Math.ceil(Math.max(0, lv.time - pg.s.t))} 秒。`, `Under the sea. A mantis shrimp and a ${L(LEVEL_TEXT[lv.id].prey)}. Charge ${Math.round(pg.s.x * 100)}%, ${pg.s.cracks} of ${lv.need} pieces cracked, ${Math.ceil(Math.max(0, lv.time - pg.s.t))} s left.`));
  }
  function updateEye() {
    if (tab !== 'eye' || !$('#talk')) return;
    const talk = eyeTalk(), ang = `${Math.round(((ey.angle % 180) + 180) % 180)}°`;
    if ($('#angle') && $('#angle').textContent !== ang) $('#angle').textContent = ang;
    const key = talk;
    if (key === eyeKey) return; eyeKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`螳螂蝦眼鏡：${L(MISSIONS[ey.m].name)}。鏡片角度 ${ang}。`, `Mantis shrimp lens: ${L(MISSIONS[ey.m].name)}. Lens angle ${ang}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (pg.stage === 'play') resetLevel();
    tab = next; stopHum(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    Object.assign(view, viewFor(tab)); fit();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('海底拳王', 'The undersea boxer')}</p>
          <h1>${T('螳螂蝦的<em>彈簧拳</em>', 'The mantis shrimp’s <em>spring punch</em>')}</h1>
          <p class="sub">${T('雀尾螳螂蝦先把手臂裡的彈簧慢慢壓緊、用卡榫鎖住，再一口氣放開：拳頭快到讓海水冒出泡泡！當一次螳螂蝦，敲開最硬的殼。', 'A peacock mantis shrimp slowly squeezes a spring in its arm, locks it with a latch, then lets go all at once: the club moves so fast the water bursts into bubbles! Be a mantis shrimp and crack the hardest shells.')}</p>
          <p class="safety" role="note">⚠️ ${T('螳螂蝦的拳頭打得破螃蟹殼，也可能打傷手指，<b>看到了不要用手抓</b>。小朋友也<b>不要自己用槌子敲貝殼或石頭</b>，碎片會噴到眼睛。在這裡用手指出拳就好！', 'A mantis shrimp’s club can smash crab shells and can hurt fingers too, so <b>never pick one up</b>. Kids should also <b>not smash shells or stones with a hammer</b>: flying bits can hit your eyes. Punch with your finger here instead!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="punch" aria-selected="${tab === 'punch'}"><span class="n">1</span><span class="t">🦐 ${T('蝦拳出擊', 'Shrimp strike')}<small>${T('蓄力、放開、泡泡第二擊', 'Charge, release, bubble hit')}</small></span></button>
          <button type="button" role="tab" data-tab="eye" aria-selected="${tab === 'eye'}"><span class="n">2</span><span class="t">👀 ${T('螳螂蝦眼鏡', 'Mantis shrimp lenses')}<small>${T('找出偏振光的祕密訊息', 'Find hidden polarised messages')}</small></span></button>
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
          <h2>${T('海底拳王的三個祕密', 'Three secrets of the undersea boxer')}</h2>
          <div class="steps">
            <article><div class="ico">🌀</div><h3>${T('彈簧和卡榫', 'A spring and a latch')}</h3><p>${T('肌肉很有力，卻動得不夠快。螳螂蝦先用肌肉把手臂上像馬鞍的<b>鞍形彈簧</b>慢慢壓緊，<b>卡榫</b>把它鎖住；卡榫一開，彈簧透過像<b>四連桿</b>的關節，把能量在幾毫秒內全部放出來，拳頭最快每秒 23 公尺。', 'Muscles are strong but not fast enough. A mantis shrimp first uses them to slowly squeeze a saddle-shaped <b>spring</b> in its arm while a <b>latch</b> holds it. When the latch opens, the spring releases all that energy in a few milliseconds through a <b>four-bar linkage</b> joint, and the club reaches up to 23 metres per second.')}</p></article>
            <article><div class="ico">🫧</div><h3>${T('泡泡第二擊', 'The bubble strikes twice')}</h3><p>${T('拳頭太快，前面的水壓力變得很低，水就「沸騰」成蒸氣泡（<b>空化</b>，不是因為熱）。泡泡馬上被周圍的水壓扁，破掉時又打一下——大約 0.4 毫秒後的<b>第二擊</b>。水壓越大（越深），要越快才冒得出泡泡。', 'The club is so fast that the water pressure in front of it drops very low and the water “boils” into vapour bubbles (<b>cavitation</b>, not heat). The surrounding water squashes the bubble, and as it collapses it hits again: a <b>second blow</b> about 0.4 milliseconds later. The higher the pressure (the deeper the water), the faster you must strike to make a bubble.')}</p></article>
            <article><div class="ico">🛡️</div><h3>${T('打不碎的拳頭', 'A club that won’t shatter')}</h3><p>${T('拳頭表面很硬，裡面的幾丁質纖維一層一層轉著排，像旋轉樓梯，叫<b>布立岡結構</b>：裂縫得一直轉彎，跑不遠。2025 年科學家又發現，這些層像<b>聲波過濾器</b>，會擋住泡泡破掉時的震波，保護螳螂蝦自己。', 'The club’s surface is very hard, and inside, chitin fibres are stacked in turning layers like a spiral staircase: a <b>Bouligand structure</b>. A crack has to keep turning, so it cannot get far. In 2025 scientists also found that these layers work like a <b>sound filter</b>, blocking shock waves from collapsing bubbles to protect the shrimp itself.')}</p></article>
          </div>
          <p class="more">${T('螳螂蝦的眼睛也很厲害：有 12 種看顏色的感光細胞（我們只有 3 種），還看得到紫外線和<b>偏振光</b>，連<b>圓偏振光</b>都看得到。不過研究發現，12 種細胞不代表牠比我們更會分辨顏色，牠可能是用很快「掃過去」的方式認顏色。科學家學牠的眼睛，做出能幫醫生找出癌細胞的偏振相機。', 'Mantis shrimp eyes are amazing too: they have 12 kinds of colour-sensing cells (we have 3), and can see ultraviolet and <b>polarised light</b>, even <b>circularly polarised light</b>. But research shows that 12 kinds of cells do not make them better than us at telling colours apart; they may recognise colours with a quick “scan”. Scientists copied their eyes to build a polarisation camera that helps doctors find cancer cells.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：美麗又危險的雀尾螳螂蝦、彈簧卡榫和四連桿、讓海水冒泡的空化、奈米級的布立岡盔甲和聲波過濾器、12 種感光細胞和圓偏振光，還有幫忙找癌細胞的相機。', 'This experiment game goes with this episode of Science Good Listen: the beautiful but dangerous peacock mantis shrimp, its spring, latch and four-bar linkage, cavitation that makes the sea bubble, nanoscale Bouligand armour and a sound filter, 12 kinds of light-sensing cells and circularly polarised light, and a camera that helps find cancer.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a><a class="link-btn alt" href="${C.podcast.island}">🌊 ${T('去深海島看看', 'Visit Ocean Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); playKey = ''; eyeKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopHum(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    let lensDrag = false;
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (tab === 'punch') {
        if (pg.stage === 'ready') { startLevel(); return; }
        if (pg.stage === 'play' && !pg.demo) { ac(); pg.held.cv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else {
        ac(); lensDrag = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
        // 任務 2：點到螳螂蝦就是選牠
        if (mission() === 'circ') { const x = wx(px), y = wy(py); const i = SHRIMPS.findIndex((s) => x > s.x - 95 && x < s.x + 85 && y > -40 && y < 70); if (i >= 0 && ey.qwp && Math.hypot(x - ey.lens.x, y - ey.lens.y) > LENS_R) { pickShrimp(i); lensDrag = false; return; } }
        moveLens(px, py);
      }
    };
    canvas.onpointermove = (e) => {
      if (tab !== 'eye') return;
      if (!lensDrag && e.pointerType !== 'mouse') return;
      const r = canvas.getBoundingClientRect(); moveLens(e.clientX - r.left, e.clientY - r.top);
    };
    canvas.onpointerup = canvas.onpointercancel = () => { lensDrag = false; if (pg.held.cv) { pg.held.cv = false; strike(); } };
    canvas.onwheel = (e) => { if (tab !== 'eye' || mission() === 'cam') return; e.preventDefault(); ey.angle = (ey.angle + Math.sign(e.deltaY) * 6 + 360) % 360; ey.turned += 6; };
    canvas.style.touchAction = 'none';
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：蝦拳出擊按住空白鍵或 ↑ 蓄力；螳螂蝦眼鏡用方向鍵移動、Q／E 轉
  const K_HOLD = [' ', 'ArrowUp', 'w', 'W'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], [data-armor], [data-m], [data-shrimp], #qwp, #go, #demo, #retry, #nextlv, #next, #eyeagain')) return;
    if (tab === 'punch') {
      if (pg.stage === 'play' && !pg.demo && K_HOLD.includes(e.key)) { if (!e.repeat) { ac(); pg.key = true; } e.preventDefault(); }
      else if (pg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startLevel(); e.preventDefault(); }
    } else {
      const step = 14;
      if (e.key === 'ArrowLeft') { ey.lens.x = clamp(ey.lens.x - step, -290, 290); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { ey.lens.x = clamp(ey.lens.x + step, -290, 290); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { ey.lens.y = clamp(ey.lens.y - step, -190, 190); e.preventDefault(); }
      else if (e.key === 'ArrowDown') { ey.lens.y = clamp(ey.lens.y + step, -190, 190); e.preventDefault(); }
      else if (e.key === 'q' || e.key === 'Q') { ey.rot = -1; }
      else if (e.key === 'e' || e.key === 'E') { ey.rot = 1; }
    }
  });
  window.addEventListener('keyup', (e) => {
    if (K_HOLD.includes(e.key) && pg.key) { pg.key = false; strike(); }
    if ('qQeE'.includes(e.key) && e.key.length === 1) ey.rot = 0;
  });
  window.addEventListener('blur', () => { pg.key = false; pg.held = { btn: false, cv: false }; ey.rot = 0; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'punch') { stepPunch(dt); drawPunch(); } else { stepEye(dt); drawEye(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  pg.lv = unlockedLevel(); resetLevel();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__shrimp = {
      pg, ey, M, startLevel, retry, demo, selectLevel, setTab, setArmor, strike, setMission, toggleQwp, pickShrimp, resetEye,
      hold(on) { pg.key = !!on; if (!on) strike(); },
      play(i) { if (i !== undefined) { pg.lv = i; } resetLevel(); pg.auto = true; startLevel(); pg.s = { ...pg.s, armor: 'spiral' }; },
      /** 自動找出眼鏡任務的答案（測試用）。 */
      solve(m) {
        setTab('eye'); setMission(m);
        if (m === 0) { ey.angle = 0; SYMBOLS.forEach((s, i) => foundOne('lin', i, s.x, s.y)); }
        if (m === 1) { ey.qwp = true; ey.lens = spotAt(SHRIMPS[CIRC]); pickShrimp(CIRC); }
        if (m === 2) TUMORS.forEach((t, i) => foundOne('cam', i, t.x, t.y));
      },
      get records() { return records; }, get best() { return best; }, get tab() { return tab; }, get armor() { return armor; },
    };
  }
})();
