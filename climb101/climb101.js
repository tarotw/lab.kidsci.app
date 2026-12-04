'use strict';
// 攀上台北 101——抹止滑粉、指尖扣、凹角左右撐、往外傾貼近牆、在平台休息（攀上 101），再到大腦的害怕警報站（害怕警報站）。規則和數字來自 climb101-model.js。
(() => {
  const C = window.CONFIG, M = window.Climb101Model;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'climb';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const C11 = 'https://play.kidsci.app/ep/c11/';

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    base: { ico: '🏢', name: ['基座暖身', 'Warm-up on the base'], short: ['基座', 'Base'] },
    glass: { ico: '🪟', name: ['光滑的玻璃牆', 'Slippery glass'], short: ['玻璃', 'Glass'] },
    corner: { ico: '🦵', name: ['W 形凹角', 'The W-shaped corner'], short: ['凹角', 'Corner'] },
    over: { ico: '↗️', name: ['往外傾的竹節', 'The leaning bamboo box'], short: ['外傾', 'Leaning'] },
    tower: { ico: '🏙️', name: ['大挑戰：攀上 101', 'Big challenge: climb 101'], short: ['攀上 101', 'Climb 101'] },
  };
  const TER = {
    wall: { ico: '🪨', name: ['大凸角', 'Big ledges'] },
    glass: { ico: '🪟', name: ['光滑玻璃', 'Smooth glass'] },
    corner: { ico: '🦵', name: ['W 形凹角', 'W corner'] },
    over: { ico: '↗️', name: ['往外傾', 'Leans out'] },
    spire: { ico: '🗼', name: ['塔尖', 'Spire'] },
    ledge: { ico: '🪑', name: ['平台', 'Ledge'] },
  };
  const READY = {
    base: ['你綁好<b>安全繩</b>了！<b>按住「🖐 往上爬」</b>，一手一手往上。手掛在牆上會累，<b>握力</b>會越來越少；爬到<b>平台</b>就放開，站著讓手休息。', 'Your <b>safety rope</b> is clipped in! <b>Hold “🖐 Climb”</b> to go up hand over hand. Hanging on the wall tires your hands, so your <b>grip</b> goes down. When you reach a <b>ledge</b>, let go and rest standing up.'],
    glass: ['這段是<b>光滑的玻璃</b>，只能用<b>指尖扣住</b>窗框的小邊（Crimp）。手流汗就會滑！汗快碰到<b>紅線</b>之前，按<b>🧂 抹止滑粉</b>把汗吸乾。', 'This part is <b>smooth glass</b>, so you can only <b>pinch the tiny window edges with your fingertips</b> (a crimp). Sweaty fingers slip! Before the sweat reaches the <b>red line</b>, press <b>🧂 Chalk</b> to dry it.'],
    corner: ['你的手已經有點酸了。前面是<b>W 形凹角</b>，沒什麼地方抓。進到凹角就<b>按住「🦵 左右撐」</b>：兩隻腳往兩邊的牆推，手就能休息！', 'Your arms are already a bit tired. Ahead is a <b>W-shaped corner</b> with almost nothing to hold. In the corner, <b>hold “🦵 Stem”</b>: push your feet out against both walls and your hands can rest!'],
    over: ['台北 101 的竹節像<b>倒過來的梯形</b>，越往上越往外凸。在往外傾的牆上，身體會被往後拉！<b>按住「🧲 貼近牆」</b>，把重心拉回牆邊。', "Taipei 101's bamboo boxes are like <b>upside-down trapezoids</b> that stick out more as they go up. On a wall that leans out, your body gets pulled backwards! <b>Hold “🧲 Hug the wall”</b> to pull your weight back in."],
    tower: ['大挑戰！從地面爬到 <b>101 樓</b>再上塔尖：8 個竹節，每節都有玻璃、凹角和往外傾，越高<b>風越大</b>。把握力分配好，在每個平台<b>休息</b>！', 'The big challenge! From the ground to <b>floor 101</b> and up the spire: 8 bamboo boxes, each with glass, a corner and a part that leans out, and the higher you go the <b>windier</b> it gets. Plan your grip and <b>rest</b> on every ledge!'],
  };
  const FAIL = {
    pump: ['<b>手沒力了！</b>安全繩把你接住，晃來晃去～', '<b>Your arms ran out of grip!</b> The safety rope caught you and you swing to and fro!'],
    slip: ['<b>手滑了！</b>手指太濕，在光滑的玻璃上摩擦力不夠，安全繩接住你了。', '<b>Your fingers slipped!</b> They were too sweaty, so there was not enough friction on the smooth glass. The safety rope caught you.'],
    tip: ['<b>往後倒了！</b>牆往外傾，重心離牆太遠，就被往後拉開。還好有安全繩！', '<b>You tipped backwards!</b> The wall leans out and your weight was too far from it, so you were pulled off. Good thing you had a rope!'],
  };
  const FIX = {
    pump: ['改進：爬到<b>平台</b>放開按鈕、<b>站著休息</b>，握力回來再走；在凹角用<b>左右撐</b>讓手休息。', 'Fix: at each <b>ledge</b>, let go and <b>rest standing up</b> until your grip comes back. In corners, <b>stem</b> to rest your arms.'],
    slip: ['改進：汗快碰到<b>紅線</b>就按<b>🧂 抹止滑粉</b>，最好在上玻璃之前先抹。', 'Fix: press <b>🧂 Chalk</b> before the sweat reaches the <b>red line</b>, best of all just before the glass.'],
    tip: ['改進：一看到 <b>↗️ 往外傾</b>，就<b>按住「🧲 貼近牆」</b>，可以一邊貼一邊爬。', 'Fix: as soon as you see <b>↗️ leaning out</b>, <b>hold “🧲 Hug the wall”</b>. You can hug and climb at the same time.'],
  };
  const CLEAR = {
    base: ['<b>爬上去了！</b>手掛著會累，所以攀岩家會在能站的地方休息，讓握力回來。', '<b>You made it!</b> Hanging tires your arms, so climbers rest wherever they can stand and let their grip come back.'],
    glass: ['<b>玻璃也難不倒你！</b>手乾乾的，指尖和窗框之間的<b>摩擦力</b>才夠大。霍諾德爬 101 的時候也帶了一袋止滑粉。', '<b>Even glass could not stop you!</b> Dry fingers make enough <b>friction</b> against the window edge. Honnold carried a chalk bag when he climbed 101, too.'],
    corner: ['<b>撐住了！</b>兩隻腳往兩邊推，推得越用力，摩擦力越大，就算沒地方抓也掉不下去。這叫 <b>Stemming（側撐）</b>。', '<b>You held on!</b> Pushing out with both feet makes friction, and the harder you push, the more friction you get, so you stay up with nothing to grab. This is called <b>stemming</b>.'],
    over: ['<b>外傾的竹節也過了！</b>重心貼近牆，手就不用一直對抗往後倒的力量。', '<b>You beat the leaning box!</b> With your weight close to the wall, your arms do not have to fight being pulled backwards.'],
    tower: ['<b>你攀上台北 101 了！</b>2026 年 1 月 25 日，霍諾德沒有用繩子、大約一個半小時爬到塔尖，Netflix 全世界直播。他練了很多年，事前還綁著繩子練習過好幾次。', '<b>You climbed Taipei 101!</b> On 25 January 2026 Honnold reached the top of the spire without a rope in about an hour and a half, live on Netflix around the world. He had trained for years and practised several times with ropes first.'],
  };
  const REC = {
    rope: { ico: '🪢', name: ['先綁繩子練習', 'Practise with ropes'], text: ['正式爬台北 101 之前，霍諾德戴頭盔、綁安全吊帶和繩子，在外牆練習了好幾次。專業的人也是先練習、做好安全計畫。', 'Before the real climb of Taipei 101, Honnold practised on the outside several times wearing a helmet, a harness and a rope. Even experts practise first and plan for safety.'], how: ['被安全繩接住一次', 'Get caught by the rope once'], date: ['練習', 'Practice'] },
    brain: { ico: '🧠', name: ['大腦掃描', 'Brain scan'], text: ['科學家讓他看可怕的照片、掃描大腦，他的杏仁核（害怕警報）反應比一般人小。科學家猜，可能是他練習了很多年，大腦已經習慣了。', 'Scientists scanned his brain while he looked at scary pictures. His amygdala, the fear alarm, reacted less than most people’s. They think years of practice may have helped his brain get used to it.'], how: ['爬到攀岩館頂端', 'Reach the top of the climbing gym'], date: ['約 2016', 'c. 2016'] },
    elcap: { ico: '⛰️', name: ['酋長岩', 'El Capitan'], text: ['在美國優勝美地，他不用繩子爬上大約 900 公尺高的酋長岩，花了大約 3 小時 56 分。之前他在腦中預演、用繩子練了很久。', 'In Yosemite, USA, he climbed El Capitan, a wall roughly 900 metres high, without a rope in about 3 hours 56 minutes, after a long time visualising the moves and practising with ropes.'], how: ['過第 3 關', 'Clear level 3'], date: ['2017/6/3', '2017/6/3'] },
    taipei: { ico: '🏙️', name: ['攀上台北 101', 'Climbing Taipei 101'], text: ['他沿著大樓的一個角爬上 508 公尺高的台北 101，在竹節之間的平台休息，大約一個半小時到塔尖。Netflix 直播，畫面延遲 10 秒。', 'He climbed one corner of the 508-metre Taipei 101, rested on the ledges between the bamboo boxes and reached the top of the spire in about an hour and a half. Netflix showed it live with a 10-second delay.'], how: ['過第 5 關', 'Clear level 5'], date: ['2026/1/25', '2026/1/25'] },
  };
  // 害怕警報站：情境卡
  const CASE_TEXT = {
    bike: { ico: '🚲', q: ['騎腳踏車去公園', 'Riding a bike to the park'],
      a: [['⛑️ 戴好安全帽，慢慢騎', '⛑️ Wear a helmet and ride carefully'], ['🏎️ 騎快一點就不會跌倒', '🏎️ Ride faster so you will not fall'], ['🙈 不要想，就不怕了', '🙈 Do not think about it, then it is not scary']],
      why: ['安全帽不能讓你不跌倒，但跌倒時頭比較不會受傷：<b>後果變小了</b>！', 'A helmet will not stop you falling, but if you fall your head is protected: <b>the consequence gets smaller</b>!'] },
    road: { ico: '🚸', q: ['自己過馬路', 'Crossing the road'],
      a: [['🏃 用跑的衝過去', '🏃 Run across as fast as you can'], ['🚦 走斑馬線、等綠燈、左右看', '🚦 Use the crossing, wait for green, look both ways'], ['📱 邊走邊看手機', '📱 Look at a phone while walking']],
      why: ['被車撞的後果很嚴重，所以要讓它<b>很少發生</b>：等綠燈、左右看，<b>風險（機率）變小了</b>。', 'Being hit by a car is very serious, so make it <b>very unlikely</b>: wait for green and look both ways. <b>The risk (the chance) gets smaller</b>.'] },
    stage: { ico: '🎤', q: ['上台說故事', 'Telling a story on stage'],
      a: [['🙅 永遠都不要上台', '🙅 Never go on stage'], ['😴 前一天熬夜不睡', '😴 Stay up late the night before'], ['🎬 在家練習幾次、在腦中預演', '🎬 Practise at home and picture it in your head']],
      why: ['說錯一點點沒關係，<b>後果小小的</b>！多練習幾次，害怕警報就會變小。', 'Making a small mistake is fine: <b>the consequence is small</b>! Practise a few times and the fear alarm gets quieter.'] },
    swim: { ico: '🏊', q: ['第一次去游泳', 'Going swimming for the first time'],
      a: [['🛟 在淺水區，有救生員和大人陪', '🛟 Stay in the shallow end with a lifeguard and a grown-up'], ['🌊 直接跳進深水區', '🌊 Jump straight into the deep end'], ['🙈 自己偷偷去', '🙈 Sneak off on your own']],
      why: ['在水裡出事很嚴重，所以要做好準備：淺水區、救生員、大人陪，<b>出事的機率就小很多</b>。', 'Trouble in the water is serious, so prepare: the shallow end, a lifeguard and a grown-up make <b>trouble much less likely</b>.'] },
    climb: { ico: '🧗', q: ['想爬到好高的地方', 'Wanting to climb somewhere really high'],
      a: [['🦸 學霍諾德不用繩子', '🦸 Copy Honnold and skip the rope'], ['🧗 去攀岩館，有教練、繩子和安全吊帶', '🧗 Go to a climbing gym with a coach, a rope and a harness'], ['🌳 爬更高的樹', '🌳 Climb a taller tree']],
      why: ['從高處掉下來<b>後果非常嚴重</b>。霍諾德是練了很多年的專業攀岩家，還有團隊和安全計畫；小朋友要在攀岩館、有教練和繩子才可以爬。', 'Falling from high up is <b>extremely serious</b>. Honnold is a professional who trained for many years, with a team and a safety plan. Kids may only climb in a climbing gym with a coach and a rope.'],
      wrong: ['<b>千萬不要！</b>霍諾德練了很多年，還有團隊和安全計畫。小朋友絕對不能不用繩子爬高。', '<b>Never!</b> Honnold trained for many years and had a team and a safety plan. Kids must never climb high without a rope.'] },
    test: { ico: '📝', q: ['明天要考試，好緊張', 'A test tomorrow, feeling nervous'],
      a: [['📖 先複習、睡飽、深呼吸', '📖 Review, sleep well and breathe deeply'], ['🙈 不去想它', '🙈 Just do not think about it'], ['🎮 玩到半夜', '🎮 Play games until midnight']],
      why: ['考不好會難過，但<b>後果不嚴重</b>，下次還能再來。複習和睡飽讓你比較不會考差，深呼吸讓警報變小。', 'A bad mark feels sad but <b>the consequence is not serious</b>, and there is always next time. Reviewing and sleeping well make a bad mark less likely, and deep breaths quiet the alarm.'] },
  };
  const CHANCE0 = { bike: 0.62, road: 0.58, stage: 0.72, swim: 0.55, climb: 0.66, test: 0.6 };

  // ---------- 狀態 ----------
  let records = load('kidsci-climb101-records', []).filter((k) => REC[k]);
  let best = load('kidsci-climb101-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let fearDone = load('kidsci-climb101-fear', {}); if (typeof fearDone !== 'object' || !fearDone || Array.isArray(fearDone)) fearDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const cg = { lv: 0, s: M.start(0), stage: 'ready', held: { climbBtn: false, climbCv: false, tech: false }, keys: { climb: false, tech: false }, chalkReq: false, input: {}, tries: 1, fails: 0, demo: false, auto: false, endT: 0, swing: 0, dropY: 0, showRec: null, fresh: null, acc: 0, stars: 0, newBest: false, cam: 0, drone: { x: 3.2, y: 1.5, ty: 1.5 }, lastPiece: '', seen: {} };
  const fr = { stage: 'gym', day: 1, g: M.gymStart(fearDone.fam || []), holding: false, vision: null, lowerT: 0, bellT: 0, q: 0, step: 0, pickedC: null, pickedP: null, wrong: null, placed: [], token: null, auto: false };
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-climb101-records', records);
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
  // 畫面座標往下是正的；高度 y 往上是正的，所以畫的時候用 -y
  const VIEW = { x0: -500, x1: 500, y0: -320, y1: 320 };   // 害怕警報站用的虛擬畫面
  let cam = { s: 1, ox: 0, oy: 0 };
  let U = 60;   // 攀爬畫面：一格是幾點
  function fit() {
    if (tab === 'climb') {
      U = clamp(ch / 7.4, 30, 100);
      const c = Math.max(cg.cam, (ch * 0.3) / U);   // 在地面的時候，地面放在畫面下面一點
      cam = { s: U, ox: cw * (narrow ? 0.4 : 0.44), oy: ch * 0.62 + c * U };
      return;
    }
    const w = VIEW.x1 - VIEW.x0, h = VIEW.y1 - VIEW.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (VIEW.x0 + w / 2) * s, oy: ch / 2 - (VIEW.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;   // 螢幕上的點對應的世界座標
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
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
  /** 飄出來的字：一樣的字合併（重新開始），不一樣的字往下錯開，不會疊在一起。 */
  function floatText(text, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === text);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span');
    el.dataset.t = text; el.textContent = text; if (big) el.className = 'big';
    el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 70, ch - 60) + live.length * 38}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  const STARS = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random() * 0.6, r: rnd(0.6, 1.6), w: rnd(6.28) }));
  function sky(top, mid, low) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
  }
  function stars(alpha) {
    if (alpha <= 0) return;
    screen();
    for (const s of STARS) { ctx.globalAlpha = alpha * (0.45 + 0.55 * Math.abs(Math.sin(time * 1.3 + s.w))); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * cw, s.y * ch, s.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; world();
  }
  function cloud(x, y, w, alpha) {
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 0.1, 0.7], [0.5, 0.08, 0.75], [0.15, -0.18, 0.6]]) { ctx.beginPath(); ctx.ellipse(x + dx * w, y + dy * w * 0.4, w * 0.5 * k, w * 0.2 * k, 0, 0, 7); ctx.fill(); }
  }

  // ---------- 粒子：止滑粉、汗、彩帶、閃光 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt, g = 1) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'chalk') { p.vx *= 1 - dt * 1.5; p.vy *= 1 - dt * 1.5; p.r += dt * p.max * 0.6; }
      else if (p.kind === 'drop') p.vy += 9 * g * dt;
      else if (p.kind === 'confetti') { p.vy += 3 * g * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') p.vy += 4 * g * dt;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'chalk') { ctx.fillStyle = `rgba(255,255,255,${0.75 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'drop') { ctx.fillStyle = `rgba(150,215,255,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 0.7, p.r, 0, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col || `rgba(255,230,120,${a})`; ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    }
  }
  /** k：粒子大小的比例（攀爬畫面一格很大，害怕警報站一格很小）。 */
  function confetti(x, y, k = 1) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 80; i++) { const a = rnd(-Math.PI, 0), v = rnd(2, 7) * k; puff(x + rnd(-0.6, 0.6) * k, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(0.06, 0.12) * k, rnd(1.5, 2.6), cols[i % cols.length]); }
    for (let i = 0; i < 24; i++) { const a = rnd(6.28), v = rnd(1, 3.5) * k; puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(0.03, 0.06) * k, rnd(0.3, 0.8)); }
  }

  // ---------- 玩法一：攀上 101 ----------
  const DT = 1 / 120;
  const LEAN = 0.24;          // 畫面上往外傾的斜率（真的大約 7 度，畫面放大一點才看得出來）
  const BODY_W = 7;           // 大樓往左畫多寬
  const lvNow = () => M.level(cg.lv);
  const plan = () => M.PLANS[cg.lv];
  const pieceType = (y) => M.pieceAt(cg.lv, y).type;
  /** 牆邊在高度 y 的 x：往外傾的那段越高越往右，平台之後又縮回來。 */
  function wallX(y) { const p = M.pieceAt(cg.lv, y); return p.type === 'over' ? (y - p.y0) * LEAN : p.type === 'spire' ? -0.15 * clamp((y - p.y0) / (p.y1 - p.y0), 0, 1) : 0; }
  let stepSnd = 0, windOn = false;
  function resetClimb() {
    cg.seen = {}; Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', endT: 0, swing: 0, dropY: 0, demo: false, auto: false, acc: 0, stars: 0, newBest: false, chalkReq: false, lastPiece: pieceType(0) });
    cg.held = { climbBtn: false, climbCv: false, tech: false }; cg.keys = { climb: false, tech: false }; cg.input = {};
    cg.drone = { x: 3, y: 1.6, ty: 1.6 }; cg.cam = 0.8;
    parts.length = 0; stopRoar(); windOn = false;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'climb' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetClimb(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startClimb(demo = false) {
    if (cg.stage === 'climb') return;
    ac(); if (cg.stage !== 'ready') resetClimb();
    cg.demo = !!demo; cg.stage = 'climb'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'climb') return; cg.tries++; resetClimb(); startClimb(); }
  function demo() { if (cg.stage === 'climb') return; resetClimb(); startClimb(true); }
  function chalk() { if (cg.stage !== 'climb' || cg.demo || cg.auto) return; ac(); cg.chalkReq = true; }
  function finish(res) {
    const s = cg.s; cg.endT = 0; stopRoar(); windOn = false;
    cg.held = { climbBtn: false, climbCv: false, tech: false }; cg.keys = { climb: false, tech: false };
    if (res === 'top') {
      cg.stage = 'top'; cg.stars = M.stars(s, cg.lv);
      confetti(wallX(s.y) + 0.3, -s.y - 1.2, 1); ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1560, 0.1), 480);
      floatText(T('攀上去了！', 'You made it!'), 0.4, -s.y - 2, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-climb101-stars', best); }
        if (lvNow().id === 'corner') unlock('elcap');
        if (lvNow().id === 'tower') unlock('taipei');
      }
    } else {
      cg.stage = 'fail'; cg.fails++; cg.result = res; cg.dropY = s.y;
      tone('sine', 700, 220, 0.5, 0.14); setTimeout(() => { tone('triangle', 180, 120, 0.25, 0.18); try { if (!reduce && navigator.vibrate) navigator.vibrate([60, 40, 90]); } catch { /* 沒關係 */ } }, 300);
      setTimeout(() => { pop(420, 0.08); setTimeout(() => pop(520, 0.08), 180); }, 900);
      floatText(T('🪢 安全繩接住你了！', '🪢 The rope caught you!'), 0.6, -s.y - 2.2, true);
      if (!cg.demo) unlock('rope');
    }
    cg.result = res; renderPanel();
  }
  function stepClimb(dt) {
    stepParts(dt);
    const lv = cg.lv;
    if (cg.stage === 'climb') {
      const inp = cg.demo || cg.auto ? M.autopilot(cg.s, lv) : { climb: cg.held.climbBtn || cg.held.climbCv || cg.keys.climb, chalk: cg.chalkReq, tech: cg.held.tech || cg.keys.tech };
      cg.chalkReq = false; cg.input = inp;
      cg.acc += dt;
      let first = true;
      while (cg.acc >= DT && cg.stage === 'climb') {
        cg.acc -= DT;
        const before = cg.s;
        cg.s = M.step(cg.s, first ? inp : { ...inp, chalk: false }, DT, lv); first = false;
        const s = cg.s;
        if (s.chalks > before.chalks) { // 抹粉：白白的粉飛出來
          for (let i = 0; i < 18; i++) puff(wallX(s.y) + 0.45 + rnd(-0.1, 0.2), -s.y - 0.75 + rnd(-0.1, 0.1), rnd(-0.6, 1.2), rnd(-0.8, 0.4), 'chalk', rnd(0.04, 0.09), rnd(0.5, 1.1));
          burst('highpass', 2600, 1600, 0.35, 0.05); floatText(T('🧂 手乾了', '🧂 Dry hands'), 2.6, -s.y - 2.6);
        }
        if (before.chalk > 0 && s.chalk <= 0) pop(1100, 0.05);
        if (s.latch && !before.latch) { ding(); if (!cg.seen.ledge) floatText(T('🪑 平台！放開休息', '🪑 Ledge! Let go and rest'), 2.6, -s.y - 2.6); else floatText('👏👏', 2.6, -s.y - 2.6); cg.seen.ledge = true; }
        const pt = pieceType(s.y);
        if (pt !== cg.lastPiece) { cg.lastPiece = pt; if (pt !== 'ledge') { if (!cg.seen[pt]) floatText(`${TER[pt].ico} ${L(TER[pt].name)}`, 2.6, -s.y - 2.6); cg.seen[pt] = true; pop(pt === 'over' || pt === 'spire' ? 380 : 700, 0.06); } }
        if (s.moving && Math.floor(s.y * 3) !== Math.floor(before.y * 3)) { stepSnd++; tone('triangle', stepSnd % 2 ? 330 : 280, 200, 0.06, 0.05); }
        if (s.sweat > 45 && Math.random() < DT * (s.sweat / 30)) puff(wallX(s.y) + 0.55, -s.y - 1.05, rnd(-0.2, 0.4), rnd(-0.5, 0), 'drop', rnd(0.035, 0.06), 0.8);
        if (s.res) { finish(s.res); break; }
      }
      // 越高風越大（最後一關）
      if (lvNow().id === 'tower' && cg.stage === 'climb') { const h = cg.s.y / M.height(lv); setRoar(0.05 + h * 0.22, 500 + h * 700, 0.8); windOn = true; }
    } else if (cg.stage === 'fail' || cg.stage === 'top') cg.endT += dt;
    // 鏡頭跟著攀岩的人
    const target = cg.stage === 'fail' ? cg.dropY - 0.3 : cg.s.y + 0.8;
    cg.cam += (target - cg.cam) * (reduce ? 1 : Math.min(1, dt * 4));
    // 無人機：跳到前面等（蛙跳），攀岩的人快到了再往上跳
    const d = cg.drone;
    if (d.ty < cg.s.y + 0.3 || d.ty > cg.s.y + 3.6) d.ty = cg.s.y + rnd(1.8, 3.2);
    d.y += (d.ty - d.y) * Math.min(1, dt * 2.2);
    updateClimb();
  }

  // ---------- 畫攀爬的場景 ----------
  function cityLayer() {
    // 遠方的山（跟著鏡頭慢慢動）
    screen();
    const base = ch * 0.78 + cg.cam * U * 0.08;
    ctx.fillStyle = '#5a7fa0';
    ctx.beginPath(); ctx.moveTo(0, ch); ctx.lineTo(0, base); for (let x = 0; x <= cw; x += 20) ctx.lineTo(x, base - 40 - 26 * Math.sin(x * 0.012 + 1) - 14 * Math.sin(x * 0.031)); ctx.lineTo(cw, ch); ctx.fill();
    ctx.fillStyle = '#4d7093'; ctx.fillRect(0, base + 10, cw, ch);
    world();
    // 城市（在地面，爬高就看不到了）
    const g = 0;
    for (let i = -14; i < 14; i++) {
      const x = i * 0.9 + 0.2, h = 0.5 + (((i * 7919) % 13) + 13) % 13 / 13 * 1.3;
      if (x > -BODY_W && x < 1.6) continue;
      ctx.fillStyle = i % 3 ? '#6f8fae' : '#7c9bb8'; ctx.fillRect(x, g - h, 0.75, h);
      ctx.fillStyle = 'rgba(255,245,215,.5)'; for (let k = 0.25; k < h - 0.15; k += 0.3) ctx.fillRect(x + 0.12, g - h + k, 0.12, 0.08), ctx.fillRect(x + 0.45, g - h + k, 0.12, 0.08);
    }
    ctx.fillStyle = '#2b3a4a'; ctx.fillRect(-40, g, 80, 10);
    ctx.fillStyle = '#c9a46c'; ctx.fillRect(-40, g, 80, 0.12);
    // 人群
    if (lvNow().id === 'tower' || lvNow().id === 'base') for (let i = 0; i < 26; i++) { const x = 0.6 + i * 0.22, b = Math.abs(Math.sin(time * 6 + i)) * (cg.stage === 'top' ? 0.12 : 0.03); ctx.fillStyle = ['#ff8a3d', '#94dfe1', '#ed9fba', '#ffd34d'][i % 4]; ctx.beginPath(); ctx.arc(x, g - 0.16 - b, 0.08, 0, 7); ctx.fill(); ctx.fillRect(x - 0.06, g - 0.1 - b, 0.12, 0.1); }
  }
  function building(yTop, yBot) {
    const P = plan(), H = M.height(cg.lv), tower = lvNow().id === 'tower';
    for (const p of P) {
      if (p.y1 < yBot - 1 || p.y0 > yTop + 1) continue;
      const a = -p.y0, b = -p.y1;   // 畫面座標（往下是正）
      if (p.type === 'ledge') {
        // 平台：上面那一節比較窄，所以下面那一節的頂端露出來，可以站
        const prev = P[P.indexOf(p) - 1], out = prev && prev.type === 'over' ? (prev.y1 - prev.y0) * LEAN : 0.35;
        ctx.fillStyle = '#2f6f6b'; ctx.fillRect(-BODY_W, b, BODY_W, a - b);
        ctx.fillStyle = '#d8c48a'; ctx.fillRect(-BODY_W, a - 0.08, BODY_W + out + 0.1, 0.14);
        ctx.fillStyle = '#8a6d2a'; ctx.fillRect(-BODY_W, a + 0.06, BODY_W + out + 0.1, 0.06);
        if (tower) { // 金色的如意裝飾
          ctx.fillStyle = '#f4c26f'; ctx.beginPath(); ctx.arc(out - 0.05, a + 0.22, 0.14, 0, 7); ctx.fill();
          ctx.fillStyle = '#8a6d2a'; ctx.beginPath(); ctx.arc(out - 0.05, a + 0.22, 0.06, 0, 7); ctx.fill();
        }
        continue;
      }
      if (p.type === 'spire') {
        ctx.fillStyle = '#2d6a66'; ctx.fillRect(-BODY_W, a - 0.25, BODY_W + 0.2, 0.3);    // 屋頂
        const g2 = ctx.createLinearGradient(-0.7, 0, 0, 0); g2.addColorStop(0, '#9aa7b3'); g2.addColorStop(1, '#e8eef3');
        ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(-0.7, a - 0.2); ctx.lineTo(0, a - 0.2); ctx.lineTo(-0.15, b - 0.2); ctx.lineTo(-0.55, b - 0.2); ctx.fill();
        ctx.strokeStyle = 'rgba(60,70,80,.5)'; ctx.lineWidth = 0.03; for (let y = a - 0.4; y > b; y -= 0.3) { ctx.beginPath(); ctx.moveTo(-0.68, y); ctx.lineTo(-0.02, y); ctx.stroke(); }
        ctx.fillStyle = '#c7d0d8'; ctx.fillRect(-0.38, b - 1.4, 0.06, 1.2); ctx.fillStyle = '#b5c0ca'; ctx.fillRect(-0.62, b - 0.22, 0.54, 0.1);
        ctx.fillStyle = `rgba(255,70,60,${0.5 + 0.5 * Math.sin(time * 4)})`; ctx.beginPath(); ctx.arc(-0.35, b - 1.45, 0.08, 0, 7); ctx.fill();
        continue;
      }
      // 牆面
      ctx.save();
      ctx.beginPath(); ctx.moveTo(-BODY_W, a); ctx.lineTo(0, a);
      if (p.type === 'over') ctx.lineTo((p.y1 - p.y0) * LEAN, b); else ctx.lineTo(0, b);
      ctx.lineTo(-BODY_W, b); ctx.closePath();
      const gl = ctx.createLinearGradient(-3, 0, 0.4, 0);
      if (p.type === 'wall') { gl.addColorStop(0, '#5d7c78'); gl.addColorStop(1, '#8fb3ab'); }
      else if (p.type === 'corner') { gl.addColorStop(0, '#2e5f5c'); gl.addColorStop(1, '#4f8b85'); }
      else { gl.addColorStop(0, '#256e72'); gl.addColorStop(0.7, '#4fa6a3'); gl.addColorStop(1, '#8fd6cf'); }
      ctx.fillStyle = gl; ctx.fill(); ctx.clip();
      // 窗戶格子
      ctx.strokeStyle = p.type === 'wall' ? 'rgba(40,60,58,.35)' : 'rgba(210,245,240,.35)'; ctx.lineWidth = 0.025;
      for (let y = a; y > b - 0.01; y -= 0.35) { const xr = p.type === 'over' ? (-y - p.y0) * LEAN : 0; ctx.beginPath(); ctx.moveTo(-BODY_W, y); ctx.lineTo(xr, y); ctx.stroke(); }
      for (let x = -BODY_W; x < 0; x += 0.6) { ctx.beginPath(); ctx.moveTo(x, a); ctx.lineTo(x + (p.type === 'over' ? (p.y1 - p.y0) * LEAN * ((x + BODY_W) / BODY_W) : 0), b); ctx.stroke(); }
      if (p.type !== 'wall') { // 玻璃的反光
        ctx.fillStyle = 'rgba(255,255,255,.10)';
        for (let k = 0; k < 3; k++) { const y0 = a - (k * 1.3 + ((time * 0.15) % 1.3)); ctx.beginPath(); ctx.moveTo(-1.6, y0); ctx.lineTo(-1.1, y0); ctx.lineTo(-0.2, y0 - 0.9); ctx.lineTo(-0.7, y0 - 0.9); ctx.fill(); }
      }
      ctx.restore();
      // 牆邊：可以抓的地方
      if (p.type === 'wall') { ctx.fillStyle = '#c9d7cf'; for (let y = a - 0.25; y > b; y -= 0.5) { ctx.fillRect(0, y, 0.16, 0.06); ctx.fillRect(0.1, y - 0.12, 0.06, 0.18); } }
      else if (p.type === 'glass' || p.type === 'over') { ctx.fillStyle = '#d6eef0'; for (let y = a - 0.17; y > b; y -= 0.35) { const xr = p.type === 'over' ? (-y - p.y0) * LEAN : 0; ctx.fillRect(xr - 0.01, y, 0.07, 0.035); } }
      else if (p.type === 'corner') {
        // W 形凹角：牆邊凹進去兩個 V；另一面牆畫在攀岩的人右邊（半透明）
        ctx.fillStyle = '#1d3f3d';
        ctx.beginPath(); ctx.moveTo(0.02, a); for (let y = a; y > b; y -= 0.5) { ctx.lineTo(-0.35, y - 0.25); ctx.lineTo(0.02, y - 0.5); } ctx.lineTo(0.02, b); ctx.fill();
        ctx.fillStyle = 'rgba(46,95,92,.55)'; ctx.fillRect(1.05, b, 0.32, a - b);
        ctx.fillStyle = 'rgba(143,214,207,.6)'; ctx.fillRect(1.05, b, 0.05, a - b);
        ctx.fillStyle = 'rgba(20,50,48,.5)'; ctx.beginPath(); ctx.moveTo(1.37, a); for (let y = a; y > b; y -= 0.5) { ctx.lineTo(1.6, y - 0.25); ctx.lineTo(1.37, y - 0.5); } ctx.lineTo(1.37, b); ctx.fill();
      }
    }
    // 大樓頂端以上的天空、地面以下
    if (yBot < 0.1) { ctx.fillStyle = '#2f5e5a'; ctx.fillRect(-BODY_W, -0.6, BODY_W + 0.4, 0.6); }
    if (yTop > H && lvNow().id !== 'tower') { const e = wallX(H - 0.001); ctx.fillStyle = '#2f6f6b'; ctx.fillRect(-BODY_W, -H - 0.5, BODY_W + e, 0.4); ctx.fillStyle = '#d8c48a'; ctx.fillRect(-BODY_W, -H - 0.1, BODY_W + e + 0.2, 0.14); ctx.fillStyle = '#ff8a3d'; ctx.fillRect(e - 0.5, -H - 1.3, 0.05, 1.2); ctx.beginPath(); ctx.moveTo(e - 0.45, -H - 1.3); ctx.lineTo(e + 0.05, -H - 1.15); ctx.lineTo(e - 0.45, -H - 1.0); ctx.fill(); }
  }
  /** 攀岩的人：(hx, hy) 是腰（安全吊帶），ang 是身體往外倒的角度。 */
  function climber(hx, hy, ang, pose) {
    const s = cg.s, ph = s.y * 3 * Math.PI, sw = pose === 'climb' ? Math.sin(ph) : 0;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang);
    const limb = (x0, y0, x1, y1, x2, y2, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    const skin = '#f1c39b', shirt = '#ff8a3d', pants = '#2d4d7a';
    // 腳
    if (pose === 'stem') {
      limb(0, 0, -0.32, 0.25, -0.42, 0.42, pants, 0.13); limb(0, 0, 0.36, 0.2, 0.62, 0.36, pants, 0.13);
      ctx.fillStyle = '#333'; ctx.fillRect(-0.5, 0.38, 0.14, 0.08); ctx.fillRect(0.6, 0.32, 0.14, 0.08);
    } else if (pose === 'fail') {
      limb(0, 0, 0.12, 0.3, 0.02 + 0.1 * Math.sin(time * 9), 0.55, pants, 0.13); limb(0, 0, 0.2, 0.28, 0.26 + 0.1 * Math.sin(time * 9 + 2), 0.52, pants, 0.13);
    } else {
      const k = pose === 'rest' ? 0 : sw;
      limb(0, 0, -0.12 + 0.05 * k, 0.26 - 0.08 * k, -0.33, 0.48 - 0.12 * k, pants, 0.13);
      limb(0, 0, -0.05 - 0.05 * k, 0.28 + 0.08 * k, -0.33, 0.55 + 0.12 * k, pants, 0.13);
      ctx.fillStyle = '#333'; ctx.fillRect(-0.4, 0.44 - 0.12 * k, 0.12, 0.08); ctx.fillRect(-0.4, 0.51 + 0.12 * k, 0.12, 0.08);
    }
    // 身體
    ctx.fillStyle = shirt; ctx.beginPath(); ctx.roundRect(-0.14, -0.55, 0.28, 0.6, 0.1); ctx.fill();
    ctx.fillStyle = '#ffd34d'; ctx.fillRect(-0.15, -0.04, 0.3, 0.08);   // 安全吊帶
    ctx.fillStyle = '#c9cfd8'; ctx.beginPath(); ctx.arc(0.02, -0.02, 0.05, 0, 7); ctx.fill();
    // 止滑粉袋
    ctx.fillStyle = '#7fd6e0'; ctx.beginPath(); ctx.roundRect(0.1, -0.1, 0.12, 0.13, 0.03); ctx.fill();
    // 手
    const chalking = s.chalk > 0 && pose !== 'fail';
    if (pose === 'fail') { limb(0, -0.5, 0.25, -0.75, 0.15 + 0.12 * Math.sin(time * 10), -1.0, skin, 0.1); limb(0, -0.5, 0.3, -0.45, 0.5, -0.62 + 0.1 * Math.sin(time * 11), skin, 0.1); }
    else if (pose === 'stem') { limb(0, -0.5, -0.25, -0.75, -0.4, -0.95, skin, 0.1); limb(0, -0.5, 0.35, -0.7, 0.62, -0.82, skin, 0.1); }
    else if (pose === 'rest') { limb(0, -0.5, -0.2, -0.35, -0.38, -0.2, skin, 0.1); limb(0, -0.5, 0.15, -0.3, 0.12, -0.08, skin, 0.1); }
    else {
      limb(0, -0.5, -0.22, -0.78 - 0.08 * sw, -0.36, -1.06 - 0.16 * sw, skin, 0.1);
      if (chalking) limb(0, -0.5, 0.22, -0.3, 0.16, -0.06, skin, 0.1);
      else limb(0, -0.5, -0.2, -0.76 + 0.08 * sw, -0.36, -1.02 + 0.16 * sw, skin, 0.1);
    }
    // 頭和頭盔
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(0.02, -0.72, 0.17, 0, 7); ctx.fill();
    ctx.fillStyle = '#e24b3b'; ctx.beginPath(); ctx.arc(0.02, -0.76, 0.18, Math.PI, 0); ctx.fill(); ctx.fillRect(-0.18, -0.77, 0.4, 0.05);
    // 臉（朝向牆，左邊）
    ctx.fillStyle = '#222'; ctx.strokeStyle = '#222'; ctx.lineWidth = 0.025;
    if (pose === 'fail') { for (const ex of [-0.09, 0.03]) { ctx.beginPath(); ctx.arc(ex, -0.71, 0.03, time * 8, time * 8 + 5); ctx.stroke(); } ctx.beginPath(); ctx.ellipse(-0.04, -0.62, 0.04, 0.03, 0, 0, 7); ctx.fill(); }
    else {
      ctx.beginPath(); ctx.arc(-0.08, -0.72, 0.022, 0, 7); ctx.fill();
      if (cg.stage === 'top' || pose === 'rest') { ctx.beginPath(); ctx.arc(-0.06, -0.66, 0.05, 0.1, Math.PI - 0.1); ctx.stroke(); }
      else if (s.grip < 30) { ctx.beginPath(); ctx.moveTo(-0.12, -0.63); ctx.lineTo(-0.02, -0.64); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-0.13, -0.79); ctx.lineTo(-0.04, -0.77); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(-0.07, -0.65, 0.03, 0.2, Math.PI - 0.2); ctx.stroke(); }
    }
    if (s.sweat > 50 && pose !== 'fail') { ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.ellipse(0.15, -0.82, 0.03, 0.05, 0, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawClimb() {
    const s = cg.s, lv = lvNow(), H = M.height(cg.lv), frac = clamp(cg.cam / Math.max(12, H), 0, 1);
    sky(lv.id === 'tower' ? `rgb(${mix(110, 40, frac)},${mix(170, 90, frac)},${mix(225, 180, frac)})` : '#6fb2e6', '#a7d3f0', '#e9f1f2');
    stars(lv.id === 'tower' ? frac * 0.5 - 0.2 : 0);
    const camY = Math.max(cg.cam, (ch * 0.3) / U), yTop = camY + ch / U * 0.62, yBot = camY - ch / U * 0.4;
    if (yBot < 4) cityLayer();
    // 雲（越高越多）
    for (let i = 0; i < 7; i++) { const cy = 3 + i * 6.5, cx = ((i * 3.7 + time * 0.12 * (i % 2 ? 1 : -1)) % 14 + 14) % 14 - 4; if (cy > yBot - 2 && cy < yTop + 2) cloud(cx, -cy, 1.6 + (i % 3) * 0.4, 0.5); }
    building(yTop, yBot);
    // 平台上的提示
    for (const p of plan()) if (p.type === 'ledge' && p.y0 > s.y + 0.2 && sy(-p.y0 - 0.32) > 64) label(T('🪑 平台：可以休息', '🪑 Ledge: rest here'), cw < 600 ? 1.9 : -1.2, -p.y0 - 0.32, { size: narrow ? 11 : 12.5, color: '#fff3d6' });
    // 安全繩（一直往上連到頂端的固定點）
    let hx, hy, ang = 0, pose = 'climb';
    const pt = pieceType(s.y);
    if (cg.stage === 'fail') {
      const t = cg.endT, drop = Math.min(1, t / 0.35);
      const swingA = reduce ? 0.3 : Math.sin(t * 3.2) * Math.exp(-t * 0.5);
      hy = -(cg.dropY - 0.7 * ease(drop)) - 0.55; hx = wallX(cg.dropY) + 0.9 + 0.7 * swingA * (t > 0.35 ? 1 : 0); ang = -swingA * 0.35; pose = 'fail';
    } else {
      hx = wallX(s.y) + 0.42; hy = -s.y - 0.55;
      if (pt === 'over' || pt === 'spire') { ang = (pt === 'over' ? 0.24 : 0) - s.tilt * 0.7; hx += s.tilt * 0.45; }
      if (s.stem) { pose = 'stem'; hx += 0.18; }
      else if (s.latch || pt === 'ledge' || cg.stage === 'top') { pose = 'rest'; hx = cg.stage === 'top' ? (lvNow().id === 'tower' ? -0.2 : wallX(s.y - 0.001) - 0.15) : hx + 0.15; hy = -s.y - 0.55; ang = 0; }
    }
    ctx.strokeStyle = '#ffb45c'; ctx.lineWidth = 0.045; ctx.beginPath(); ctx.moveTo(hx + 0.02, hy - 0.02); ctx.lineTo(hx + 0.02 + (cg.stage === 'fail' ? 0 : 0.05 * Math.sin(time)), -yTop - 1); ctx.stroke();
    // 往外傾的時候，畫出「往後拉」的箭頭
    if (cg.stage === 'climb' && (pt === 'over' || pt === 'spire') && s.tilt > 0.05) {
      ctx.strokeStyle = `rgba(255,90,70,${0.4 + s.tilt * 0.6})`; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(hx + 0.3, hy - 0.3); ctx.lineTo(hx + 0.3 + 0.8 * s.tilt + 0.2, hy - 0.3); ctx.stroke();
      ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.moveTo(hx + 0.7 + 0.8 * s.tilt, hy - 0.3); ctx.lineTo(hx + 0.5 + 0.8 * s.tilt, hy - 0.42); ctx.lineTo(hx + 0.5 + 0.8 * s.tilt, hy - 0.18); ctx.fill();
    }
    if (cg.stage === 'climb' && s.lean) { ctx.strokeStyle = 'rgba(120,230,255,.8)'; ctx.lineWidth = 0.05; for (const k of [0, 1]) { ctx.beginPath(); ctx.arc(hx - 0.1, hy - 0.2, 0.55 + k * 0.18 + 0.05 * Math.sin(time * 10), Math.PI * 0.75, Math.PI * 1.25); ctx.stroke(); } }
    if (cg.stage === 'climb' && s.stem) { ctx.fillStyle = '#ffd34d'; for (const d of [-1, 1]) { const x = hx + (d < 0 ? -0.62 : 0.82), y = hy + 0.38; ctx.beginPath(); ctx.moveTo(x + d * 0.22, y); ctx.lineTo(x, y - 0.12); ctx.lineTo(x, y + 0.12); ctx.fill(); } }
    climber(hx, hy, ang, pose);
    // 無人機（FPV，一直跟著拍直播）
    if (lv.id === 'tower' || lv.id === 'over') {
      const d = cg.drone, x = hx + (cw < 600 ? 2.0 : 2.4) + 0.1 * Math.sin(time * 2), y = -d.y + 0.08 * Math.sin(time * 5);
      ctx.fillStyle = '#2b2f3c'; ctx.fillRect(x - 0.22, y - 0.04, 0.44, 0.08);
      ctx.fillStyle = 'rgba(220,230,240,.6)'; for (const dx of [-0.22, 0.22]) { ctx.beginPath(); ctx.ellipse(x + dx, y - 0.08, 0.16, 0.025 + 0.02 * Math.abs(Math.sin(time * 40)), 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = `rgba(255,60,60,${0.5 + 0.5 * Math.sin(time * 6)})`; ctx.beginPath(); ctx.arc(x - 0.08, y + 0.02, 0.04, 0, 7); ctx.fill();
      if (cw >= 600) label('📹 FPV', x, y + 0.25, { size: 10.5, color: '#e6f2ff' });
    }
    drawParts();
    // 文字
    label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${cg.lv + 1} 關：`, `Level ${cg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, wx(cw / 2), wy(18), { size: narrow ? 13.5 : 15 });
    label(cg.demo ? T('👀 隊長示範', '👀 Captain demo') : T(`第 ${cg.tries} 次練習 · 🪢 有安全繩`, `Practice ${cg.tries} · 🪢 on a safety rope`), wx(cw / 2), wy(38), { size: 12, color: '#fff3d6' });
    if (cg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按住「🖐 往上爬」', 'Hold “🖐 Climb”'), hx + (narrow ? 0.2 : 1.6), hy - 1.6, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (cg.stage === 'fail' && cg.endT > 0.4) label(T('晃來晃去～', 'Swinging~'), hx + 0.3, hy - 1.3, { size: 14, color: '#ffe2cc' });
    gauges(); routeBar();
  }
  /** 左上角：握力和汗水（汗水的紅線＝玻璃上會手滑的地方）。 */
  function gauges() {
    screen();
    const s = cg.s, h = clamp(ch * 0.3, 80, 190), x0 = 8, y0 = 54, w = narrow ? 68 : 92;
    const b1 = narrow ? 8 : 12, b2 = narrow ? 40 : 54, bw = narrow ? 18 : 24;
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 54, 12); ctx.fill();
    const by = y0 + 26;
    // 握力
    ctx.fillStyle = '#0b1626'; ctx.fillRect(x0 + b1, by, bw, h);
    const gf = s.grip / 100;
    ctx.fillStyle = s.grip > 50 ? '#5be28a' : s.grip > 25 ? '#ffc34d' : '#ff6b5a'; ctx.fillRect(x0 + b1, by + h - gf * h, bw, gf * h);
    // 汗水
    ctx.fillStyle = '#0b1626'; ctx.fillRect(x0 + b2, by, bw, h);
    const sf = s.sweat / 100;
    ctx.fillStyle = '#6fc3ff'; ctx.fillRect(x0 + b2, by + h - sf * h, bw, sf * h);
    const glassNear = ['glass'].includes(pieceType(s.y)) || ['glass'].includes(pieceType(Math.min(M.height(cg.lv) - 0.01, s.y + 1.5)));
    const ry = by + h - (M.TERRAIN.glass.slip / 100) * h;
    ctx.fillStyle = glassNear ? `rgba(255,80,60,${0.75 + 0.25 * Math.sin(time * 8)})` : 'rgba(255,120,100,.45)'; ctx.fillRect(x0 + b2 - 3, ry - 1.5, bw + 6, 3);
    ctx.font = `800 ${narrow ? 13 : 15}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const c1 = x0 + b1 + bw / 2, c2 = x0 + b2 + bw / 2;
    ctx.fillStyle = s.grip > 25 ? '#fff' : '#ff9b8a'; ctx.fillText(`${Math.round(s.grip)}`, c1, y0 + 13);
    ctx.fillStyle = s.sweat >= M.TERRAIN.glass.slip - 8 ? '#ff9b8a' : '#cfe9f1'; ctx.fillText(`${Math.round(s.sweat)}`, c2, y0 + 13);
    ctx.font = `700 ${narrow ? 11 : 12}px ${FONT}`; ctx.fillStyle = '#c6d3e0';
    ctx.fillText(T('握力', 'Grip'), c1, by + h + 14); ctx.fillText(T('汗水', 'Sweat'), c2, by + h + 14);
    // 往後倒（只有往外傾、塔尖才出現）
    const pt = pieceType(s.y);
    if (cg.stage === 'climb' && (pt === 'over' || pt === 'spire')) {
      const side = ch < 360, bx = side ? x0 + w + 6 : x0, r = narrow ? 22 : 30, cx = bx + w / 2, cy = side ? y0 + r + 12 : y0 + h + 54 + 40;
      ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(bx, cy - r - 12, w, r + 40, 12); ctx.fill();
      ctx.lineWidth = 7; ctx.lineCap = 'butt';
      ctx.strokeStyle = '#2a3f55'; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 0); ctx.stroke();
      ctx.strokeStyle = s.tilt > 0.6 ? '#ff6b5a' : s.tilt > 0.3 ? '#ffc34d' : '#5be28a'; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, Math.PI + Math.PI * s.tilt); ctx.stroke();
      ctx.fillStyle = '#c6d3e0'; ctx.font = `700 ${narrow ? 11 : 12}px ${FONT}`; ctx.fillText(T('往後倒', 'Tipping'), cx, cy + 16);
    }
    world();
  }
  /** 右邊：整條路線（每一段的顏色）和你在哪裡；最後一關加上樓層。 */
  function routeBar() {
    screen();
    const P = plan(), H = M.height(cg.lv), x = cw - (narrow ? 20 : 30), top = 56, bot = ch - 28, w = narrow ? 10 : 14;
    const col = { wall: '#8fb3ab', glass: '#6fd0d6', corner: '#2e7f78', over: '#ff9b5a', spire: '#e8eef3', ledge: '#f4c26f' };
    ctx.fillStyle = 'rgba(7,14,28,.6)'; ctx.beginPath(); ctx.roundRect(x - 4, top - 4, w + 8, bot - top + 8, 8); ctx.fill();
    for (const p of P) { const y0 = mix(bot, top, p.y0 / H), y1 = mix(bot, top, p.y1 / H); ctx.fillStyle = col[p.type]; ctx.fillRect(x, y1, w, Math.max(1.5, y0 - y1)); }
    const yy = mix(bot, top, cg.s.y / H);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 6, yy); ctx.lineTo(x - 14, yy - 6); ctx.lineTo(x - 14, yy + 6); ctx.fill();
    const fl = M.floorAt(cg.lv, cg.s.y);
    ctx.font = `800 ${narrow ? 11.5 : 13}px ${FONT}`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(8,20,36,.85)';
    const txt = fl ? (fl >= 101 && cg.s.y > M.PLANS[cg.lv][M.PLANS[cg.lv].length - 1].y0 + 0.01 ? T('塔尖', 'Spire') : `${fl}F`) : `${Math.round((cg.s.y / H) * 100)}%`;
    ctx.strokeText(txt, x - 17, yy); ctx.fillStyle = '#fff'; ctx.fillText(txt, x - 17, yy);
    world();
  }

  // ---------- 玩法二：害怕警報站 ----------
  const GYM = { x: 120, w: 300, bot: 200, top: -240 };     // 攀岩館的牆（虛擬畫面座標）
  const HEAD = { x: -290, y: 10 };
  const stepY = (k) => mix(GYM.bot - 40, GYM.top + 40, k / M.GYM_STEPS);
  const holdX = (k) => GYM.x + 60 + (k % 2 ? 70 : -10) + (k === M.GYM_STEPS ? 20 : 0);
  let bellSnd = 0;
  function gymAct(kind) {
    if (fr.stage !== 'gym' || fr.g.res || fr.vision) return;
    ac();
    if (kind === 'up') {
      const before = fr.g; fr.g = M.gymUp(fr.g);
      if (fr.g === before) return;
      const jump = fr.g.alarm - before.alarm;
      tone('triangle', 420, 640, 0.12, 0.08);
      if (jump > 0) { fr.bellT = Math.min(1.5, jump / 30); bell(jump / 60); }
      floatText(`🚨 +${Math.round(jump)}`, HEAD.x + 40, HEAD.y - 210);
      if (fr.g.res === 'freeze') { floatText(T('嚇到僵住了！', 'Frozen with fear!'), GYM.x + 50, -40); tone('sine', 300, 160, 0.6, 0.12); fr.lowerT = 0; }
      if (fr.g.res === 'top') topBell();
      saveFam(); renderPanel();
    } else if (kind === 'vision') {
      if (fr.g.vision || fr.g.k >= M.GYM_STEPS) return;
      fr.vision = { n: 0 }; pop(760, 0.08); renderPanel();
    }
  }
  function visionTap(i) {
    if (!fr.vision || i !== fr.vision.n) { if (fr.vision) tone('sine', 260, 200, 0.12, 0.06); return; }
    fr.vision.n++; pop(700 + i * 160, 0.08);
    if (fr.vision.n >= 3) { fr.vision = null; fr.g = M.gymVision(fr.g); floatText(T('🎬 預演好了！', '🎬 Pictured it!'), HEAD.x, HEAD.y - 150); ding(); renderPanel(); }
  }
  function saveFam() { fearDone.fam = fr.g.fam.map((v) => Math.round(v * 100) / 100); save('kidsci-climb101-fear', fearDone); }
  function bell(power) { bellSnd = 0.6; for (let i = 0; i < 4; i++) tone('square', 1320, 1250, 0.07, 0.035 + 0.04 * power, i * 0.09); }
  function topBell() {
    ding(); setTimeout(() => ding(), 200); setTimeout(() => tone('sine', 1760, 1700, 0.8, 0.12), 380);
    confetti(holdX(M.GYM_STEPS), stepY(M.GYM_STEPS) - 40, 40);
    floatText(T('🔔 噹！爬到頂了！', '🔔 Ding! You reached the top!'), GYM.x + 40, GYM.top + 40, true);
    fearDone.gym = true; save('kidsci-climb101-fear', fearDone); unlock('brain');
  }
  function nextDay() {
    if (fr.stage !== 'gym' || fr.g.res !== 'freeze') return;
    fr.day++; fr.g = M.gymStart(fr.g.fam); fr.vision = null; fr.holding = false; fr.auto = false; pop(600, 0.1); renderPanel();
  }
  function gymDemo() { if (fr.stage !== 'gym') return; fr.g = M.gymStart(fr.g.fam); fr.vision = null; fr.auto = true; renderPanel(); }
  function toSort() { fr.stage = 'sort'; fr.q = 0; fr.step = 0; fr.pickedC = null; fr.pickedP = null; fr.wrong = null; fr.token = null; parts.length = 0; pop(600, 0.1); renderPanel(); }
  function pickCons(v) {
    if (fr.stage !== 'sort' || fr.step !== 0) return;
    ac(); const c = M.CASES[fr.q];
    if (v === c.cons) { fr.pickedC = v; fr.step = 1; fr.wrong = null; ding(); fr.bellT = c.cons === 'big' ? 1.2 : 0.3; if (c.cons === 'big') bell(0.6); }
    else { fr.wrong = 'c'; tone('sine', 300, 180, 0.3, 0.12); }
    renderPanel();
  }
  function pickPrep(i) {
    if (fr.stage !== 'sort' || fr.step !== 1) return;
    ac(); const c = M.CASES[fr.q];
    if (i === c.ok) { fr.pickedP = i; fr.step = 2; fr.wrong = null; ding(); setTimeout(() => pop(1320, 0.08), 160); fr.placed.push(c.id); fr.placed = [...new Set(fr.placed)]; fr.tokenT = 0; }
    else { fr.wrong = i; tone('sine', 300, 180, 0.3, 0.12); }
    renderPanel();
  }
  function nextCase() {
    if (fr.stage !== 'sort' || fr.step !== 2) return;
    fr.q++; fr.step = 0; fr.pickedC = null; fr.pickedP = null; fr.wrong = null;
    if (fr.q >= M.CASES.length) { fr.stage = 'done'; fearDone.sort = true; save('kidsci-climb101-fear', fearDone); confetti(0, -60, 40); boom(0.2); ding(); setTimeout(() => ding(), 220); }
    pop(600, 0.08); renderPanel();
  }
  function resetFear() { Object.assign(fr, { stage: 'gym', day: 1, g: M.gymStart(fr.g.fam), holding: false, vision: null, q: 0, step: 0, placed: [], auto: false }); parts.length = 0; renderPanel(); }
  function stepFear(dt) {
    stepParts(dt, 40);
    fr.bellT = Math.max(0, fr.bellT - dt);
    if (fr.stage === 'gym') {
      let inp = { breathIn: fr.holding };
      if (fr.auto && !fr.g.res) {
        const a = M.gymAuto(fr.g, fr.holding);
        if (a.vision) { fr.g = M.gymVision(fr.g); floatText(T('🎬 預演好了！', '🎬 Pictured it!'), HEAD.x, HEAD.y - 150); }
        else if (a.up) gymAct('up');
        fr.holding = !!a.breathIn; inp = { breathIn: fr.holding };
      }
      const before = fr.g;
      fr.g = M.gymStep(fr.g, dt, inp);
      if (before.out <= 0 && fr.g.out > 0) { floatText(T('🌬️ 呼～', '🌬️ Whoosh~'), HEAD.x + 60, HEAD.y - 160); burst('lowpass', 900, 300, 2, 0.06); }
      if (before.breath > 0 && fr.g.breath === 0 && fr.g.out === 0 && !before.res) floatText(T('吸久一點', 'Breathe in longer'), HEAD.x + 60, HEAD.y - 160);
      if (before.breaths !== fr.g.breaths || before.visions !== fr.g.visions) renderPanel();
      if (fr.g.res === 'freeze') fr.lowerT = Math.min(1, fr.lowerT + dt / 2.5);
      if (fr.g.res && fr.auto) fr.auto = false;
    }
    if (fr.tokenT !== undefined) fr.tokenT = Math.min(1, fr.tokenT + dt * 1.5);
    updateFear();
  }
  // ---------- 畫害怕警報站 ----------
  function brain(x, y, k, alarm) {
    // 側面的頭和大腦，杏仁核（像杏仁的小東西）越害怕越紅
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = '#f1c39b'; ctx.beginPath(); ctx.ellipse(0, 0, 150, 170, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-150, 10); ctx.quadraticCurveTo(-175, 40, -150, 70); ctx.fill();   // 鼻子在左邊
    ctx.fillStyle = '#ed9fba'; ctx.beginPath(); ctx.ellipse(20, -40, 120, 95, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c97a98'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (const [a, b, c, d] of [[-80, -60, -20, -100], [-40, -10, 40, -70], [20, -110, 90, -60], [50, -10, 110, -40], [-70, 10, 0, 20]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo((a + c) / 2, b - 30, c, d); ctx.stroke(); }
    const r = 255, g = Math.round(200 - alarm * 1.6), glow = alarm / 100;
    if (glow > 0.05) { const gr = ctx.createRadialGradient(0, 30, 4, 0, 30, 70 + 40 * glow); gr.addColorStop(0, `rgba(255,70,50,${0.7 * glow})`); gr.addColorStop(1, 'rgba(255,70,50,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 30, 110, 0, 7); ctx.fill(); }
    ctx.fillStyle = `rgb(${r},${Math.max(60, g)},${Math.max(50, g - 40)})`; ctx.beginPath(); ctx.ellipse(0, 30, 22, 14, -0.5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7a2a2a'; ctx.lineWidth = 3; ctx.stroke();
    // 眼睛和嘴巴
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(-100, 20 - alarm * 0.05, 9 + alarm * 0.05, 0, 7); ctx.fill();
    ctx.strokeStyle = '#222'; ctx.lineWidth = 5; ctx.beginPath();
    if (alarm > 60) ctx.ellipse(-110, 100, 14, 10 + alarm * 0.08, 0, 0, 7); else ctx.arc(-110, 90, 22, 0.3 + (alarm > 30 ? 0.6 : 0), Math.PI - 0.3 - (alarm > 30 ? 0.6 : 0));
    ctx.stroke();
    ctx.restore();
  }
  function alarmBell(x, y, k, ring) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ring > 0 && !reduce ? Math.sin(time * 40) * 0.35 * Math.min(1, ring) : 0); ctx.scale(k, k);
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(-30, 20); ctx.quadraticCurveTo(-28, -30, 0, -34); ctx.quadraticCurveTo(28, -30, 30, 20); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b8862a'; ctx.fillRect(-36, 18, 72, 8); ctx.beginPath(); ctx.arc(0, 32, 7, 0, 7); ctx.fill();
    ctx.restore();
    if (ring > 0.05 && !reduce) { ctx.strokeStyle = `rgba(255,120,90,${Math.min(1, ring)})`; ctx.lineWidth = 4; for (const d of [-1, 1]) for (let i = 1; i <= 2; i++) { ctx.beginPath(); ctx.arc(x, y, 40 * k + i * 14, d < 0 ? Math.PI * 0.8 : -Math.PI * 0.2, d < 0 ? Math.PI * 1.2 : Math.PI * 0.2); ctx.stroke(); } }
  }
  function kid(x, y, k, mood, ang = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(k, k);
    const shake = mood === 'scared' && !reduce ? Math.sin(time * 50) * 2 : 0;
    ctx.translate(shake, 0);
    ctx.strokeStyle = '#2d4d7a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(-8, 48); ctx.moveTo(0, 20); ctx.lineTo(12, 46); ctx.stroke();
    ctx.fillStyle = '#7fd6e0'; ctx.beginPath(); ctx.roundRect(-12, -16, 24, 40, 8); ctx.fill();
    ctx.fillStyle = '#ffd34d'; ctx.fillRect(-13, 14, 26, 6);
    ctx.strokeStyle = '#f1c39b'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-6, -10); ctx.lineTo(-22, -36); ctx.moveTo(6, -10); ctx.lineTo(20, -32); ctx.stroke();
    ctx.fillStyle = '#f1c39b'; ctx.beginPath(); ctx.arc(0, -30, 14, 0, 7); ctx.fill();
    ctx.fillStyle = '#e24b3b'; ctx.beginPath(); ctx.arc(0, -33, 15, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(-5, -29, 2, 0, 7); ctx.arc(5, -29, 2, 0, 7); ctx.fill();
    ctx.strokeStyle = '#222'; ctx.lineWidth = 2; ctx.beginPath();
    if (mood === 'scared') ctx.ellipse(0, -21, 3, 4, 0, 0, 7); else ctx.arc(0, -24, 5, 0.3, Math.PI - 0.3);
    ctx.stroke();
    ctx.restore();
  }
  function drawGym() {
    const g = fr.g;
    sky('#1c2440', '#2b3156', '#3a3050');
    // 左邊：頭和大腦
    const alarm = g.alarm;
    // 呼吸的圈圈
    const br = g.out > 0 ? g.out / M.BREATH_OUT : g.breath / M.BREATH_IN;
    if (br > 0) { ctx.strokeStyle = g.out > 0 ? 'rgba(148,223,225,.8)' : 'rgba(159,227,180,.9)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(HEAD.x, HEAD.y, 120 + 90 * br, 0, 7); ctx.stroke(); }
    brain(HEAD.x, HEAD.y, 0.95, alarm);
    alarmBell(HEAD.x + 10, HEAD.y - 225, 1, fr.bellT + (alarm > 70 ? 0.4 : 0));
    // 警報表
    const mx = HEAD.x - 150, my = HEAD.y + 200, mw = 300;
    ctx.fillStyle = '#0b1626'; ctx.beginPath(); ctx.roundRect(mx, my, mw, 26, 13); ctx.fill();
    const ag = ctx.createLinearGradient(mx, 0, mx + mw, 0); ag.addColorStop(0, '#5be28a'); ag.addColorStop(0.55, '#ffc34d'); ag.addColorStop(1, '#ff5a4a');
    ctx.fillStyle = ag; ctx.beginPath(); ctx.roundRect(mx, my, Math.max(26, mw * alarm / 100), 26, 13); ctx.fill();
    label(T(`杏仁核的害怕警報 ${Math.round(alarm)}`, `Amygdala fear alarm ${Math.round(alarm)}`), HEAD.x, my + 44, { size: narrow ? 11 : 13 });
    if (br > 0) label(g.out > 0 ? T('慢慢吐氣～', 'Breathe out slowly~') : T('慢慢吸氣……', 'Breathe in slowly…'), HEAD.x, HEAD.y - 150, { size: narrow ? 13 : 16, color: '#bff5d0' });
    // 右邊：攀岩館
    ctx.fillStyle = '#4a3f66'; ctx.beginPath(); ctx.roundRect(GYM.x - 20, GYM.top - 30, GYM.w, GYM.bot - GYM.top + 110, 18); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 8; i++) ctx.fillRect(GYM.x - 20, GYM.top - 30 + i * 70, GYM.w, 2);
    const cols = ['#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffd34d', '#c59cff'];
    for (let k = 0; k <= M.GYM_STEPS; k++) { ctx.fillStyle = cols[k % cols.length]; ctx.beginPath(); ctx.ellipse(holdX(k) - 28, stepY(k) - 34, 13, 9, 0.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(holdX(k) + 8, stepY(k) + 44, 10, 7, -0.3, 0, 7); ctx.fill(); if (g.fam[k] > 0.05 && k > 0) { ctx.fillStyle = `rgba(255,255,255,${0.3 * g.fam[k]})`; ctx.beginPath(); ctx.arc(holdX(k) - 28, stepY(k) - 34, 18, 0, 7); ctx.fill(); } }
    // 頂端的鈴和固定點
    alarmBell(GYM.x + 180, GYM.top - 4, 0.6, 0);
    ctx.fillStyle = '#c9cfd8'; ctx.beginPath(); ctx.arc(GYM.x + 120, GYM.top - 24, 8, 0, 7); ctx.fill();
    // 小隊員（被教練放下來）
    const k = g.res === 'freeze' ? mix(g.k, 0, ease(fr.lowerT)) : g.k;
    const ky = mix(stepY(Math.floor(k)), stepY(Math.ceil(k)), k - Math.floor(k)), kx = holdX(Math.round(k)) - 10 + (g.res === 'freeze' ? 30 : 0);
    // 繩子：小隊員 → 頂端 → 教練
    const coach = { x: GYM.x + 250, y: GYM.bot + 30 };
    ctx.strokeStyle = '#ffb45c'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(kx, ky + 12); ctx.lineTo(GYM.x + 120, GYM.top - 24); ctx.lineTo(coach.x - 10, coach.y - 20); ctx.stroke();
    kid(kx, ky, 1.25, alarm > 70 || g.res === 'freeze' ? 'scared' : 'ok', g.res === 'freeze' ? Math.sin(time * 3) * 0.15 : 0);
    // 教練
    ctx.save(); ctx.translate(coach.x, coach.y);
    ctx.strokeStyle = '#3b3b55'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(-8, 50); ctx.moveTo(0, 10); ctx.lineTo(10, 50); ctx.stroke();
    ctx.fillStyle = '#5be28a'; ctx.beginPath(); ctx.roundRect(-15, -34, 30, 48, 9); ctx.fill();
    ctx.fillStyle = '#e8b48c'; ctx.beginPath(); ctx.arc(0, -48, 15, 0, 7); ctx.fill();
    ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.arc(0, -54, 15, Math.PI, 0); ctx.fill();
    ctx.restore();
    label(T('教練', 'Coach'), coach.x, coach.y + 70, { size: narrow ? 11 : 12.5, color: '#d7f5e0' });
    label(T(`第 ${fr.day} 天 · 攀岩館（有繩子和教練）`, `Day ${fr.day} · climbing gym (rope and coach)`), wx(cw / 2), wy(18), { size: narrow ? 12.5 : 14.5 });
    label(g.res === 'freeze' ? T('教練把你放下來了', 'The coach lowered you') : T(`高度 ${g.k} / ${M.GYM_STEPS}`, `Height ${g.k} / ${M.GYM_STEPS}`), GYM.x + 70, GYM.bot + 62, { size: narrow ? 11.5 : 13, color: '#fff3d6' });
    if (g.vision) label(T('🎬 下一步預演過了：警報只剩一半', '🎬 Next move pictured: half the alarm'), HEAD.x, HEAD.y + 270, { size: narrow ? 10.5 : 12.5, color: '#ffe8a8' });
    // 想像泡泡：在腦中預演接下來的三個點
    if (fr.vision) {
      const bx = HEAD.x + 120, by = HEAD.y - 120;
      ctx.fillStyle = 'rgba(255,255,255,.92)';
      for (const [dx, dy, r] of [[-60, 90, 10], [-40, 60, 16]]) { ctx.beginPath(); ctx.arc(bx + dx, by + dy, r, 0, 7); ctx.fill(); }
      ctx.beginPath(); ctx.roundRect(bx - 20, by - 150, 300, 200, 40); ctx.fill();
      for (let i = 0; i < 3; i++) {
        const p = visionPt(i), on = i === fr.vision.n, done = i < fr.vision.n;
        ctx.fillStyle = done ? '#5be28a' : on ? `rgba(255,138,61,${0.7 + 0.3 * Math.sin(time * 8)})` : '#c9cfd8';
        ctx.beginPath(); ctx.arc(p.x, p.y, on ? 30 : 24, 0, 7); ctx.fill();
        label(String(i + 1), p.x, p.y, { size: narrow ? 12 : 16, color: '#fff' });
      }
      label(T('在腦中預演：照順序點 1、2、3', 'Picture it: tap 1, 2, 3 in order'), bx + 130, by - 125, { size: narrow ? 10.5 : 13, color: '#3a2a10', outline: 'rgba(255,255,255,.9)' });
    }
    drawParts();
  }
  const visionPt = (i) => ({ x: HEAD.x + 170 + i * 85, y: HEAD.y - 140 + (i % 2 ? -50 : 20) + 30 });
  const FINAL = { bike: [0.66, 0.7], road: [0.1, 0.17], stage: [0.16, 0.7], swim: [0.34, 0.2], climb: [0.2, 0.38], test: [0.36, 0.86] };   // 準備好之後的位置（不重疊）
  function drawSort() {
    sky('#1c2440', '#28345a', '#33304e');
    const c = M.CASES[Math.min(fr.q, M.CASES.length - 1)];
    // 小小的頭和警鈴（左上）
    const curBig = fr.stage === 'sort' && fr.step >= 1 && c.cons === 'big';
    brain(-400, -160, 0.42, fr.stage === 'done' ? 10 : fr.step === 0 ? 45 : curBig ? (fr.step === 2 ? 40 : 75) : 25);
    alarmBell(-400, -265, 0.6, fr.bellT);
    // 格子：橫的是機率，直的是後果
    const G = { x0: -250, x1: 470, y0: -250, y1: 250 }, mx = (G.x0 + G.x1) / 2, my = (G.y0 + G.y1) / 2;
    const cells = [[G.x0, G.y0, mx, my, 'rgba(255,200,90,.14)'], [mx, G.y0, G.x1, my, 'rgba(255,90,70,.2)'], [G.x0, my, mx, G.y1, 'rgba(90,230,140,.16)'], [mx, my, G.x1, G.y1, 'rgba(148,223,225,.14)']];
    for (const [a, b, c2, d, col] of cells) { ctx.fillStyle = col; ctx.fillRect(a, b, c2 - a, d - b); }
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.strokeRect(G.x0, G.y0, G.x1 - G.x0, G.y1 - G.y0);
    ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(mx, G.y0); ctx.lineTo(mx, G.y1); ctx.moveTo(G.x0, my); ctx.lineTo(G.x1, my); ctx.stroke(); ctx.setLineDash([]);
    const fs = narrow ? 10.5 : 13;
    label(T('後果嚴重 😱', 'Serious 😱'), G.x0 + 70, G.y0 + 22, { size: fs, color: '#ffd0c4' });
    label(T('後果小小的 😌', 'Small 😌'), G.x0 + 76, G.y1 - 22, { size: fs, color: '#c8f5d6' });
    label(T('← 很少發生', '← Rarely'), G.x0 + 70, my + 22, { size: fs, color: '#e6f2ff' });
    label(T('常常發生 →', 'Often →'), G.x1 - 64, my + 22, { size: fs, color: '#e6f2ff' });
    label(T('機率（風險）', 'Chance (risk)'), mx, G.y1 + 28, { size: fs + 1 });
    if (!narrow) label(T('⚠️ 要好好準備', '⚠️ Prepare well'), G.x1 - 90, G.y0 + 22, { size: 12.5, color: '#ffb2a2' });
    // 已經放好的卡
    const pos = (id, after) => { const cs = M.CASES.find((q) => q.id === id), f = after ? FINAL[id] : [CHANCE0[id], cs.cons === 'big' ? 0.25 : 0.75]; return { x: mix(G.x0, G.x1, f[0]), y: mix(G.y0, G.y1, f[1]) }; };
    for (const id of fr.placed) {
      if (fr.stage === 'sort' && id === c.id) continue;
      const p = pos(id, true); label(CASE_TEXT[id].ico, p.x, p.y, { size: narrow ? 22 : 34 });
      label('🛡️', p.x + 22, p.y - 18, { size: narrow ? 11 : 14 });
    }
    if (fr.stage === 'sort') {
      const id = c.id;
      let p;
      if (fr.step === 0) p = { x: G.x1 + 0, y: G.y0 - 30 + 6 * Math.sin(time * 3) };
      else if (fr.step === 1) p = pos(id, false);
      else { const a = pos(id, false), b = pos(id, true), t = ease(fr.tokenT || 0); p = { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) }; if (t > 0.9) label('🛡️', p.x + 24, p.y - 20, { size: narrow ? 13 : 17 }); }
      if (fr.step === 0) { label(CASE_TEXT[id].ico, mx, my, { size: narrow ? 40 : 64 }); label('❔', mx + 40, my - 36, { size: narrow ? 18 : 26 }); }
      else label(CASE_TEXT[id].ico, p.x, p.y, { size: narrow ? 30 : 48 });
    }
    drawParts();
  }

  // ---------- 版面 ----------
  function techLabel(pt) {
    if (pt === 'corner') return ['🦵', T('左右撐', 'Stem')];
    if (pt === 'over' || pt === 'spire') return ['🧲', T('貼近牆', 'Hug wall')];
    return ['✋', T('技巧', 'Move')];
  }
  function climbTalk() {
    const lv = lvNow(), s = cg.s, pt = pieceType(s.y);
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'top') return cg.demo ? T('看到了嗎？<b>平台休息、玻璃前抹粉、凹角左右撐、外傾貼近牆。</b>換你試試看！', 'See? <b>Rest on ledges, chalk before glass, stem in corners, hug the wall where it leans out.</b> Your turn!') : L(CLEAR[lv.id]);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${L(FIX[cg.result])}${cg.fresh === 'rope' ? T(' 你拿到一張<b>紀錄卡</b>：霍諾德正式爬之前，也是綁著繩子練習的！', ' You got a <b>record card</b>: Honnold also practised on a rope before the real climb!') : ''}`;
    if (cg.demo) return T('看隊長示範：<b>平台休息、玻璃前抹粉、凹角左右撐、外傾貼近牆</b>。', 'Watch the Captain: <b>rest on ledges, chalk before glass, stem in corners, hug the wall where it leans out</b>.');
    if (s.chalk > 0) return T('抹粉中……止滑粉把汗吸乾，<b>摩擦力</b>就回來了。', 'Chalking… the chalk soaks up the sweat and the <b>friction</b> comes back.');
    if (s.latch || pt === 'ledge') return s.grip < 90 ? T('<b>在平台休息！</b>放開按鈕，看握力慢慢回來，汗也會乾。', '<b>Rest on the ledge!</b> Let go of the button and watch your grip come back and your sweat dry.') : T('休息好了！再<b>按住「🖐 往上爬」</b>出發。', 'Rested! <b>Hold “🖐 Climb”</b> again to set off.');
    if ((pt === 'over' || pt === 'spire') && !s.lean) return s.tilt > 0.4 ? T('<b>快按住「🧲 貼近牆」！</b>你在往後倒！', '<b>Hold “🧲 Hug the wall” now!</b> You are tipping back!') : T('牆往外傾！<b>按住「🧲 貼近牆」</b>，可以一邊貼一邊爬。', 'The wall leans out! <b>Hold “🧲 Hug the wall”</b>. You can hug and climb together.');
    if (pt === 'corner' && !s.stem) return T('<b>凹角到了！按住「🦵 左右撐」</b>，兩腳往兩邊推，手就能休息。', '<b>Corner! Hold “🦵 Stem”</b>: push both feet outwards and your hands can rest.');
    if (pt === 'corner') return s.grip < 95 ? T('撐住了！腳在出力，<b>握力在回來</b>。也可以趁現在<b>抹粉</b>。', 'Holding! Your legs do the work and your <b>grip comes back</b>. A good moment to <b>chalk</b>, too.') : T('手休息好了，<b>一邊撐一邊往上爬</b>！', 'Arms rested. <b>Keep stemming and climb</b>!');
    if (pt === 'glass' && s.sweat >= M.TERRAIN.glass.slip - 12) return T('<b>汗快碰到紅線了！快按「🧂 止滑粉」！</b>', '<b>Sweat is nearly at the red line! Press “🧂 Chalk”!</b>');
    if (pt === 'glass') return T('光滑玻璃：用<b>指尖扣住</b>窗框的小邊（Crimp）。手要乾乾的才不會滑。', 'Smooth glass: <b>pinch the tiny window edges</b> with your fingertips (a crimp). Keep your fingers dry so they do not slip.');
    if (s.grip < 30) return T('<b>手好酸！</b>撐到下一個平台就能休息。', '<b>Arms burning!</b> Hang on to the next ledge and rest.');
    const ahead = pieceType(Math.min(M.height(cg.lv) - 0.01, s.y + 1.5));
    if (ahead === 'glass' && s.sweat > 25) return T('前面是<b>光滑玻璃</b>，先按<b>🧂 抹止滑粉</b>！', '<b>Smooth glass</b> ahead. Press <b>🧂 Chalk</b> first!');
    if ((ahead === 'over' || ahead === 'spire') && s.sweat > 25 && M.canChalk(s, cg.lv)) return T('前面<b>往外傾</b>，到時候兩手都要抓牢、不能抹粉。<b>現在先抹！</b>', 'It <b>leans out</b> ahead and you will need both hands there, so no chalking. <b>Chalk now!</b>');
    if (!s.moving) return T('手掛著也會累！<b>按住「🖐 往上爬」</b>。', 'Even hanging tires your arms! <b>Hold “🖐 Climb”</b>.');
    return T('一手一手往上！看左上角的<b>握力</b>和<b>汗水</b>。', 'Hand over hand! Watch your <b>grip</b> and <b>sweat</b> at the top left.');
  }
  function fearTalk() {
    const g = fr.g;
    if (fr.stage === 'gym') {
      if (fr.auto) return T('看隊長示範：<b>先在腦中預演、警報太大就深呼吸</b>，再往上一步。', 'Watch the Captain: <b>picture the move first, breathe deeply if the alarm is loud</b>, then step up.');
      if (fr.vision) return T('<b>在腦中預演</b>：想像接下來怎麼爬，照順序點泡泡裡的 1、2、3。', '<b>Picture it in your head</b>: imagine the next moves and tap 1, 2, 3 in the bubble.');
      if (g.res === 'freeze') return T('<b>警報滿了，嚇到僵住！</b>沒關係，教練用繩子把你慢慢放下來。今天練過的高度，<b>明天警報會小一點</b>，這就是一點一點練習（暴露練習）。', '<b>The alarm is full and you froze!</b> That is OK: the coach lowers you gently on the rope. Heights you practised today <b>will ring less tomorrow</b>. That is step-by-step practice (exposure).');
      if (g.res === 'top') return T('<b>噹！爬到頂了！</b>害怕警報沒有不見，但你用準備讓它變小了。下一步：分清楚<b>風險</b>和<b>後果</b>。', '<b>Ding! You reached the top!</b> The fear alarm did not vanish, but you made it smaller by preparing. Next: tell <b>risk</b> from <b>consequence</b>.');
      if (g.breath > 0) return T('慢慢<b>吸氣</b>……吸滿兩秒再放開。', 'Breathe <b>in</b> slowly… hold for two seconds, then let go.');
      if (g.out > 0) return T('慢慢<b>吐氣</b>～警報在變小。', 'Breathe <b>out</b> slowly~ the alarm is shrinking.');
      if (g.k === 0 && fr.day === 1) return T('大腦裡的<b>杏仁核</b>是害怕警報器：一到高的地方就會響，保護你。往上一步，警報就會跳一下；<b>滿了會嚇到僵住</b>。用<b>深呼吸</b>和<b>腦中預演</b>讓它變小！', 'The <b>amygdala</b> in your brain is a fear alarm: it rings when you are up high, to protect you. Each step up makes it jump, and <b>if it fills up you freeze</b>. Use <b>deep breaths</b> and <b>picturing the moves</b> to keep it small!');
      if (g.alarm > 60) return T('<b>警報好大聲！</b>先停下來，<b>按住深呼吸</b>，或在這個高度<b>待一下</b>，警報會自己變小。', '<b>The alarm is loud!</b> Stop and <b>hold to breathe deeply</b>, or <b>stay here a moment</b>: the alarm calms down by itself.');
      if (fr.day > 1 && g.k === 0) return T(`第 ${fr.day} 天！昨天練過的高度（發亮的點）<b>警報會比較小</b>。`, `Day ${fr.day}! Heights you practised yesterday (the glowing holds) <b>ring less now</b>.`);
      return T('警報小一點了！可以<b>往上一步</b>，或先<b>在腦中預演</b>，讓下一步的警報只剩一半。', 'The alarm is quieter! <b>Step up</b>, or <b>picture the move</b> first so the next jump is only half as big.');
    }
    if (fr.stage === 'sort') {
      const c = M.CASES[fr.q], X = CASE_TEXT[c.id];
      if (fr.step === 0) return fr.wrong === 'c' ? T('再想想：如果真的出事了，<b>會傷得多重</b>？', 'Think again: if something did go wrong, <b>how badly could you get hurt</b>?') : T(`${X.ico} <b>${L(X.q)}</b>：如果出事，<b>後果</b>會很嚴重嗎？`, `${X.ico} <b>${L(X.q)}</b>: if something went wrong, would the <b>consequence</b> be serious?`);
      if (fr.step === 1) return fr.wrong !== null ? (X.wrong && fr.wrong === 0 ? L(X.wrong) : T('這樣做會讓出事更容易發生，或更嚴重喔！再選一次。', 'That would make trouble more likely, or worse! Try again.')) : T('答對了！那<b>最好的準備</b>是什麼？', 'Right! So what is the <b>best way to prepare</b>?');
      return L(X.why);
    }
    return T('<b>你是冷靜準備家！</b>霍諾德說，他會分清楚「出事的機率」和「出事有多嚴重」，用很多準備把機率降到很低。小朋友的準備就是：<b>護具、大人、教練和練習</b>。', '<b>You are a calm preparer!</b> Honnold separates “how likely is trouble” from “how bad would it be”, and prepares a lot to make the chance tiny. For kids, preparing means <b>safety gear, grown-ups, coaches and practice</b>.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('霍諾德紀錄卡', 'Honnold record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() {
    const playing = tab === 'climb' ? cg.stage === 'climb' || cg.stage === 'ready' : fr.stage === 'gym' || fr.stage === 'sort';
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'climb') {
      const lv = lvNow(), top = unlockedLevel(), st = cg.stage, pt = pieceType(cg.s.y), [tIco, tTxt] = techLabel(pt);
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🧗 ${T('綁好繩子，開始爬！', 'Rope on. Start climbing!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'climb' ? `<div class="pad">
            <button class="pm" id="chalk" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">🧂</span><span>${T('止滑粉', 'Chalk')}</span></button>
            <button class="cta hold climb" id="climb" type="button" ${cg.demo ? 'disabled' : ''}>🖐 ${T('按住往上爬', 'Hold to climb')}</button>
            <button class="pm hold tech" id="tech" type="button" ${cg.demo ? 'disabled' : ''}><span class="big" id="tech-ico">${tIco}</span><span id="tech-txt">${tTxt}</span></button>
          </div>
          <p class="keys">${T('鍵盤：空白鍵或 ↑ 往上爬、← 止滑粉、→ 按住左右撐／貼近牆', 'Keyboard: Space or ↑ to climb, ← to chalk, hold → to stem or hug the wall')}</p>` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('爬到頂了！', 'You reached the top!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 爬到頂　★ ${M.PAR[cg.lv]} 秒內（你用了 ${cg.s.t.toFixed(1)} 秒）　★ 握力一直在 25 以上（最低 ${Math.round(cg.s.minGrip)}）`, `★ Reach the top　★ Within ${M.PAR[cg.lv]} s (you took ${cg.s.t.toFixed(1)} s)　★ Grip always above 25 (lowest ${Math.round(cg.s.minGrip)})`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再爬一次', 'Climb again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：害怕警報站 →', 'Next: the fear alarm station →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再爬一次', 'Climb again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再爬一次', 'Climb again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'climb' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startClimb());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('fear'));
      $('#chalk')?.addEventListener('click', chalk);
      bindHold($('#climb'), (on) => { cg.held.climbBtn = on; });
      bindHold($('#tech'), (on) => { cg.held.tech = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      climbKey = ''; updateClimb();
    } else {
      const g = fr.g, st = fr.stage;
      const c = M.CASES[Math.min(fr.q, M.CASES.length - 1)], X = CASE_TEXT[c.id];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'gym' && !g.res && !fr.vision ? `<div class="pad fear">
            <button class="pm hold" id="breath" type="button" ${fr.auto ? 'disabled' : ''}><span class="big">🌬️</span><span>${T('按住吸氣', 'Hold: breathe')}</span></button>
            <button class="cta" id="up" type="button" ${fr.auto ? 'disabled' : ''}>🧗 ${T('往上一步', 'Step up')}</button>
            <button class="pm" id="vision" type="button" ${fr.auto || g.vision ? 'disabled' : ''}><span class="big">🎬</span><span>${T('腦中預演', 'Picture it')}</span></button>
          </div><p class="keys">${T('鍵盤：↑ 往上一步、按住空白鍵深呼吸、V 腦中預演', 'Keyboard: ↑ to step up, hold Space to breathe, V to picture it')}</p>` : ''}
        ${st === 'gym' && fr.vision ? `<button class="cta" id="vnext" type="button">👆 ${T(`點第 ${fr.vision.n + 1} 個點`, `Tap point ${fr.vision.n + 1}`)}</button>` : ''}
        ${st === 'gym' && g.res === 'freeze' ? `<button class="cta" id="day" type="button">🌙 ${T(`明天再練習（第 ${fr.day + 1} 天）`, `Practise again tomorrow (day ${fr.day + 1})`)}</button><button class="ghost wide" id="gdemo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'gym' && g.res === 'top' ? `<button class="cta next" id="tosort" type="button">${T('下一步：風險還是後果？ →', 'Next: risk or consequence? →')}</button>` : ''}
        ${st === 'sort' ? `<div class="case"><span class="big">${X.ico}</span><div><small>${T(`第 ${fr.q + 1} / ${M.CASES.length} 張`, `Card ${fr.q + 1} / ${M.CASES.length}`)}</small><b>${L(X.q)}</b></div></div>
          <fieldset class="quiz"><legend><i>1</i>${T('如果出事，後果……', 'If something went wrong, the consequence would be…')}</legend><div class="two">
            <button type="button" data-cons="light" class="${fr.pickedC === 'light' ? 'right' : fr.wrong === 'c' && c.cons !== 'light' ? '' : ''}" ${fr.step > 0 ? 'disabled' : ''}>😌 ${T('小小的，沒關係', 'Small, it is OK')}</button>
            <button type="button" data-cons="big" class="${fr.pickedC === 'big' ? 'right' : ''}" ${fr.step > 0 ? 'disabled' : ''}>😱 ${T('很嚴重', 'Serious')}</button></div></fieldset>
          ${fr.step >= 1 ? `<fieldset class="quiz"><legend><i>2</i>${T('最好的準備是？', 'The best way to prepare is…')}</legend>${X.a.map((a, i) => `<button type="button" data-prep="${i}" class="${fr.pickedP === i ? 'right' : fr.wrong === i ? 'wrong' : ''}" ${fr.step > 1 ? 'disabled' : ''}>${L(a)}</button>`).join('')}</fieldset>` : ''}
          ${fr.step === 2 ? `<p class="fact">${c.lower === 'cons' ? T('🛡️ 準備讓<b>後果</b>變小了（往下移）', '🛡️ Preparing made the <b>consequence</b> smaller (it moved down)') : T('🛡️ 準備讓<b>機率</b>變小了（往左移）', '🛡️ Preparing made the <b>chance</b> smaller (it moved left)')}</p><button class="cta next" id="nextcase" type="button">${fr.q < M.CASES.length - 1 ? T('下一張 →', 'Next card →') : T('完成！ →', 'Finish! →')}</button>` : ''}` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🧘</span><b>${T('冷靜準備家', 'Calm preparer')}</b><span>${T('六張卡都分好了！', 'All six cards sorted!')}</span></div>
          <p class="fact">🎧 ${T(`想知道霍諾德怎麼練習面對害怕？聽 <a href="${C11}">C.11〈垂直極限的哲學家〉</a>。`, `How did Honnold train himself to face fear? Listen to <a href="${C11}">C.11 “The philosopher of the vertical limit”</a>.`)}</p>
          <button class="ghost" id="fearagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${g.breaths > 0 || fearDone.gym ? 'done' : ''}">${T('深呼吸讓警報變小', 'Breathe deeply to quiet the alarm')}</li>
          <li class="${g.visions > 0 || fearDone.gym ? 'done' : ''}">${T('在腦中預演一次', 'Picture a move in your head')}</li>
          <li class="${g.res === 'top' || fearDone.gym ? 'done' : ''}">${T('爬到攀岩館頂端（有繩子和教練）', 'Reach the top of the gym (rope and coach)')}</li>
          <li class="${st === 'done' || fearDone.sort ? 'done' : ''}">${T('把六張卡分成「後果」大小，選出最好的準備', 'Sort six cards by consequence and pick the best preparation')}<em>${st === 'done' ? M.CASES.length : st === 'sort' ? fr.q : fearDone.sort ? M.CASES.length : 0} / ${M.CASES.length}</em></li>
        </ul>
        ${dexHtml()}`;
      bindHold($('#breath'), (on) => { fr.holding = on; });
      $('#up')?.addEventListener('click', () => gymAct('up'));
      $('#vision')?.addEventListener('click', () => gymAct('vision'));
      $('#vnext')?.addEventListener('click', () => fr.vision && visionTap(fr.vision.n));
      $('#day')?.addEventListener('click', nextDay);
      $('#gdemo')?.addEventListener('click', gymDemo);
      $('#tosort')?.addEventListener('click', toSort);
      $('#nextcase')?.addEventListener('click', nextCase);
      $('#fearagain')?.addEventListener('click', resetFear);
      panel.querySelectorAll('[data-cons]').forEach((b) => { b.onclick = () => pickCons(b.dataset.cons); });
      panel.querySelectorAll('[data-prep]').forEach((b) => { b.onclick = () => pickPrep(+b.dataset.prep); });
      fearKey = ''; updateFear();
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
  let climbKey = '', fearKey = '';
  function updateClimb() {
    if (tab !== 'climb' || !$('#talk')) return;
    const s = cg.s, talk = climbTalk(), pt = pieceType(s.y);
    const needTech = cg.stage === 'climb' && (pt === 'corner' || pt === 'over' || pt === 'spire');
    const needChalk = cg.stage === 'climb' && M.canChalk(s, cg.lv) && s.sweat > (pt === 'glass' ? M.TERRAIN.glass.slip - 15 : 35);
    const key = `${talk}|${pt}|${needTech}|${needChalk}|${s.moving}|${cg.stage}|${lang}`;
    if (key === climbKey) return; climbKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const tech = $('#tech');
    if (tech) { const [i, t] = techLabel(pt); $('#tech-ico').textContent = i; $('#tech-txt').textContent = t; tech.classList.toggle('alert', needTech && !s.stem && !s.lean); tech.classList.toggle('idle', !needTech); }
    $('#chalk')?.classList.toggle('alert', needChalk);
    $('#chalk')?.toggleAttribute('aria-disabled', !M.canChalk(s, cg.lv));
    $('#climb')?.classList.toggle('on', !!s.moving);
    canvas?.setAttribute('aria-label', T(`台北 101 的外牆。${L(LEVEL_TEXT[lvNow().id].name)}：現在在${L(TER[pt].name)}，握力 ${Math.round(s.grip)}、汗水 ${Math.round(s.sweat)}。`, `The outside of Taipei 101. ${L(LEVEL_TEXT[lvNow().id].name)}: now on ${L(TER[pt].name)}, grip ${Math.round(s.grip)}, sweat ${Math.round(s.sweat)}.`));
  }
  function updateFear() {
    if (tab !== 'fear' || !$('#talk')) return;
    const talk = fearTalk(), g = fr.g;
    const key = `${talk}|${Math.round(g.alarm / 10)}|${g.cool > 0}|${fr.stage}|${lang}`;
    if (key === fearKey) return; fearKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#up')?.classList.toggle('wait', g.cool > 0 || g.breath > 0 || g.out > 0);
    $('#breath')?.classList.toggle('alert', g.alarm > 60 && !g.res);
    canvas?.setAttribute('aria-label', fr.stage === 'gym' ? T(`攀岩館，第 ${fr.day} 天。高度 ${g.k} / ${M.GYM_STEPS}，害怕警報 ${Math.round(g.alarm)}。`, `Climbing gym, day ${fr.day}. Height ${g.k} of ${M.GYM_STEPS}, fear alarm ${Math.round(g.alarm)}.`) : T('風險和後果的格子：橫的是機率，直的是後果。', 'A risk and consequence grid: across is the chance, up is how serious.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'climb') resetClimb();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0; fr.holding = false;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'climb' ? 'none' : 'manipulation';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · C.11 · ${T('508 公尺的摩擦力', 'Friction at 508 metres')}</p>
          <h1>${T('攀上<em>台北 101</em>', 'Climb <em>Taipei 101</em>')}</h1>
          <p class="sub">${T('2026 年 1 月，攀岩家霍諾德沒有用繩子爬上台北 101。光滑的玻璃、往外傾的竹節，他靠的是摩擦力、技巧和好多年的準備。綁好安全繩，換你練習！', 'In January 2026, climber Alex Honnold climbed Taipei 101 without a rope. Slippery glass and leaning bamboo boxes: he relied on friction, technique and years of preparation. Clip in your safety rope and practise!')}</p>
          <p class="safety" role="note">⚠️ ${T('霍諾德是練了很多年的<b>專業攀岩家</b>，有團隊和安全計畫，正式爬之前也綁著繩子練習過。小朋友<b>只能在攀岩館、有教練和繩子</b>的時候爬，千萬不要模仿爬大樓！在這個遊戲裡，你一直綁著安全繩。', 'Honnold is a <b>professional climber</b> who trained for many years, with a team and a safety plan, and he practised on ropes before the real climb. Kids may climb <b>only in a climbing gym with a coach and a rope</b>. Never copy him on a building! In this game you are always on a safety rope.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="climb" aria-selected="${tab === 'climb'}"><span class="n">1</span><span class="t">🧗 ${T('攀上 101', 'Climb 101')}<small>${T('握力、止滑粉、左右撐', 'Grip, chalk and stemming')}</small></span></button>
          <button type="button" role="tab" data-tab="fear" aria-selected="${tab === 'fear'}"><span class="n">2</span><span class="t">🧠 ${T('害怕警報站', 'Fear alarm station')}<small>${T('讓警報變小、分清楚風險', 'Quiet the alarm, weigh the risk')}</small></span></button>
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
          <h2>${T('攀上 101 的三個祕密', 'Three secrets of climbing 101')}</h2>
          <div class="steps">
            <article><div class="ico">🧂</div><h3>${T('抓力來自摩擦力', 'Grip comes from friction')}</h3><p>${T('手指能掛在牆上，靠的是手和牆之間的<b>摩擦力</b>。手流汗會變滑，攀岩家用<b>止滑粉</b>（碳酸鎂）把汗吸乾；在光滑的玻璃上，只能用指尖扣住窗框的小邊，這叫 <b>Crimp</b>。', 'Your fingers stay on the wall thanks to <b>friction</b> between skin and wall. Sweat makes them slippery, so climbers use <b>chalk</b> (magnesium carbonate) to dry it. On smooth glass you can only pinch the tiny window edges with your fingertips: a <b>crimp</b>.')}</p></article>
            <article><div class="ico">🦵</div><h3>${T('左右撐、貼近牆', 'Stem and hug the wall')}</h3><p>${T('在凹進去的角落，兩隻腳往兩邊的牆推（<b>Stemming</b>），推得越用力摩擦力越大，手就能休息。台北 101 有 8 個竹節、每節 8 層樓，外牆往外傾大約 <b>7 度</b>，像倒過來的梯形：身體會被往後拉，要把重心貼近牆，再到竹節之間的平台休息。', 'In a corner, push your feet out against both walls (<b>stemming</b>): the harder you push, the more friction, so your arms can rest. Taipei 101 has 8 bamboo boxes of 8 floors each, and their walls lean out about <b>7 degrees</b>, like upside-down trapezoids. Your body gets pulled backwards, so keep your weight close to the wall, then rest on the ledges between the boxes.')}</p></article>
            <article><div class="ico">🧠</div><h3>${T('害怕警報和準備', 'The fear alarm and preparing')}</h3><p>${T(`大腦的<b>杏仁核</b>會發出害怕警報保護我們。一點一點練習、在腦中預演、深呼吸，能讓警報變小。也要分清楚<b>風險</b>（出事的機率）和<b>後果</b>（出事有多嚴重），用準備讓風險變小。<a href="${C11}">C.11 有更多故事</a>。`, `The brain’s <b>amygdala</b> sounds a fear alarm to protect us. Practising step by step, picturing the moves and breathing deeply make the alarm quieter. It also helps to separate <b>risk</b> (how likely trouble is) from <b>consequence</b> (how bad it would be), and to prepare so the risk gets smaller. <a href="${C11}">C.11 has more of the story</a>.`)}</p></article>
          </div>
          <p class="more">${T('2026 年 1 月 25 日，霍諾德沿著台北 101 的一個角，大約一個半小時爬到 508 公尺高的塔尖，Netflix 全世界直播（畫面延遲 10 秒）。原本前一天要爬，因為下雨延後 24 小時。他不是第一個爬上台北 101 的人，卻是第一個不用繩子的。', 'On 25 January 2026, Honnold climbed one corner of Taipei 101 to the top of the 508-metre spire in about an hour and a half, shown live on Netflix around the world with a 10-second delay. The climb had been planned for the day before but was put off 24 hours because of rain. He was not the first person to climb Taipei 101, but he was the first to do it without a rope.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：7 度傾角的重力陷阱、止滑粉和 Crimp、W 形凹角的側撐、把 500 多公尺拆成很多段，還有無人機直播。下一集 C.11 講霍諾德的大腦和勇氣。', 'This experiment game goes with this episode of Science Good Listen: the 7-degree gravity trap, chalk and crimps, stemming in the W-shaped corners, breaking more than 500 metres into sections, and the drone live stream. The next episode, C.11, is about Honnold’s brain and courage.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的未來城市島聽故事', 'Listen on Future City Island')}</a><a class="link-btn alt" href="${C11}">🎧 C.11 ${T('〈垂直極限的哲學家〉', '“The philosopher of the vertical limit”')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); climbKey = ''; fearKey = '';
    canvas.style.touchAction = tab === 'climb' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      if (tab === 'climb') {
        if (cg.stage === 'ready') { startClimb(); return; }
        if (cg.stage === 'climb' && !cg.demo) { ac(); cg.held.climbCv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else if (fr.stage === 'gym' && fr.vision) {
        const r = canvas.getBoundingClientRect(), x = wx(e.clientX - r.left), y = wy(e.clientY - r.top);
        let hit = -1; for (let i = 0; i < 3; i++) { const p = visionPt(i); if (Math.hypot(p.x - x, p.y - y) < 48) hit = i; }
        if (hit >= 0) visionTap(hit);
      }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { cg.held.climbCv = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const isKey = (e, list) => list.includes(e.key);
  const K_UP = [' ', 'ArrowUp', 'w', 'W'], K_CHALK = ['ArrowLeft', 'a', 'A', 'c', 'C'], K_TECH = ['ArrowRight', 'd', 'D', 'Shift'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links')) return;
    if (tab === 'climb') {
      if (cg.stage === 'climb' && !cg.demo) {
        if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
        if (isKey(e, K_UP)) { cg.keys.climb = true; e.preventDefault(); }
        else if (isKey(e, K_CHALK)) { if (!e.repeat) chalk(); e.preventDefault(); }
        else if (isKey(e, K_TECH)) { cg.keys.tech = true; e.preventDefault(); }
      } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startClimb(); e.preventDefault(); }
    } else if (fr.stage === 'gym' && !fr.auto) {
      if (t.closest && t.closest('.pad, #vnext') && (e.key === ' ' || e.key === 'Enter')) return;
      if (fr.vision && ['1', '2', '3'].includes(e.key)) { visionTap(+e.key - 1); e.preventDefault(); }
      else if (e.key === ' ') { if (!e.repeat) fr.holding = true; e.preventDefault(); }
      else if (isKey(e, ['ArrowUp', 'w', 'W']) && !e.repeat) { gymAct('up'); e.preventDefault(); }
      else if (isKey(e, ['v', 'V']) && !e.repeat) { gymAct('vision'); e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => {
    if (isKey(e, K_UP)) cg.keys.climb = false;
    if (isKey(e, K_TECH)) cg.keys.tech = false;
    if (e.key === ' ') fr.holding = false;
  });
  window.addEventListener('blur', () => { cg.keys = { climb: false, tech: false }; cg.held = { climbBtn: false, climbCv: false, tech: false }; fr.holding = false; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      if (tab === 'climb') { stepClimb(dt); fit(); world(); drawClimb(); } else { stepFear(dt); fit(); world(); if (fr.stage === 'gym') drawGym(); else drawSort(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetClimb(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__climb101 = { cg, fr, M, startClimb, retry, demo, chalk, selectLevel, setTab, gymAct, visionTap, nextDay, gymDemo, toSort, pickCons, pickPrep, nextCase, resetFear, play(i) { if (i !== undefined) cg.lv = i; resetClimb(); cg.auto = true; startClimb(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
