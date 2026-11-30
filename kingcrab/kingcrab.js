'use strict';
// 深海霸主帝王蟹——脫殼求生（吸水撐殼、抓時機退出來、軟殼躲進石縫），再當偵探破兩個案子（假螃蟹、消失的雪蟹）。規則和數字來自 kingcrab-model.js。
(() => {
  const C = window.CONFIG, M = window.KingcrabModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'molt';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字：脫殼求生 ----------
  const LEVEL_TEXT = {
    shallow: { ico: '🌊', name: ['淺水練習', 'Shallow-water practice'], short: ['淺水', 'Shallow'] },
    octopus: { ico: '🐙', name: ['章魚巡邏', 'Octopus patrol'], short: ['章魚', 'Octopus'] },
    winter: { ico: '❄️', name: ['冬天食物少', 'Winter, little food'], short: ['冬天', 'Winter'] },
    heat2018: { ico: '🔥', name: ['2018 白令海熱浪', '2018 Bering Sea heatwave'], short: ['2018 熱浪', '2018 heat'] },
  };
  const READY = {
    shallow: ['帝王蟹長大了，可是盔甲<b>不會跟著長大</b>，要整套脫掉！<b>按住 💧</b> 吸水把舊殼撐開，再等指針到<b>綠色</b>按「拉！」退出來，最後<b>拖著牠躲進石縫</b>，等新殼變硬。', 'The king crab has grown, but its armour <b>cannot grow with it</b>, so it has to come off! <b>Hold 💧</b> to gulp water and split the old shell, press “Pull!” when the needle is in the <b>green</b> to back out, then <b>drag it into the rocks</b> until the new shell hardens.'],
    octopus: ['這裡有<b>章魚</b>在巡邏，牠最愛吃<b>剛脫完殼的軟蟹</b>。小撇步：脫殼前先<b>走到石縫旁邊</b>，離章魚遠一點！', 'An <b>octopus</b> patrols here, and it loves <b>freshly molted soft crabs</b>. Tip: <b>walk next to the rocks</b> before you molt, away from the octopus!'],
    winter: ['冬天的海底食物很少。要長大，得先<b>吃夠 4 份食物</b>存能量，能量用完就沒力氣了。這次<b>章魚和鱈魚</b>都在！', 'Winter: there is little food on the seafloor. To grow, first <b>eat 4 bits of food</b> to store energy. If the energy runs out, it is too weak to go on. This time there is an <b>octopus and a cod</b>!'],
    heat2018: ['真實事件：<b>2018 年白令海熱浪</b>。你是一隻小<b>雪蟹</b>，海底從 0°C 變成大約 3°C，冷水池不見了，<b>能量用掉的速度變兩倍</b>，還有好多雪蟹一起搶食物！', 'A real event: the <b>2018 Bering Sea heatwave</b>. You are a young <b>snow crab</b>. The seafloor warmed from 0°C to about 3°C, the cold pool vanished, you burn <b>energy twice as fast</b>, and lots of other snow crabs are grabbing the food!'],
  };
  const FAIL = {
    stuck: ['<b>卡在舊殼裡出不來，累壞了！</b>太急著拉，腳就卡住，力氣也一直用掉。', '<b>Stuck in the old shell and worn out!</b> Pulling in a rush jams the legs, and the strength keeps draining.'],
    octo: ['<b>哎呀，被章魚吃掉了！</b>剛脫完殼的帝王蟹軟得像果凍，就像沒穿盔甲。', '<b>Oh no, the octopus ate it!</b> A freshly molted crab is as soft as jelly, like a knight without armour.'],
    cod: ['<b>哎呀，被鱈魚一口吞了！</b>軟殼的時候在空地上亂跑，最危險。', '<b>Gulp, a cod swallowed it!</b> Wandering in the open with a soft shell is the most dangerous thing.'],
    starved: ['<b>能量用完，餓壞了！</b>還沒吃夠東西，就沒有力氣長大、脫殼。', '<b>Out of energy, starving!</b> Without enough food there is no strength to grow and molt.'],
    starvedHeat: ['<b>能量用完，餓壞了！</b>水變暖，雪蟹用掉能量的速度<b>變兩倍</b>，食物卻沒有變多，還被別的雪蟹搶走。', '<b>Out of energy, starving!</b> In warm water a snow crab burns energy <b>twice as fast</b>, but there is no extra food, and other crabs grab it too.'],
  };
  const FIX = {
    stuck: ['改進：等指針走到<b>綠色的中間</b>再按「拉！」，一格一格慢慢來。', 'Fix: wait until the needle is <b>in the middle of the green</b> before pressing “Pull!”, one step at a time.'],
    octo: ['改進：脫殼前先走到<b>石縫旁邊</b>；一出來就<b>拖進石縫</b>，殼變硬之前別出來。', 'Fix: walk <b>next to the rocks</b> before molting, then <b>drag it in</b> as soon as it is out, and stay until the shell is hard.'],
    cod: ['改進：看準鱈魚游走的方向，挑<b>遠離鱈魚的石縫</b>，一出來就躲好。', 'Fix: watch where the cod swims, pick the <b>rocks far from it</b> and hide as soon as you are out.'],
    starved: ['改進：食物一掉下來就<b>直直走過去吃</b>，不要繞遠路。', 'Fix: as soon as food lands, <b>walk straight to it</b>. No detours!'],
    starvedHeat: ['改進：<b>搶在別的雪蟹前面</b>，挑離你最近的食物吃。真的雪蟹沒辦法重來……', 'Fix: <b>beat the other crabs</b> to the food nearest you. Real snow crabs could not try again…'],
  };
  const WIN = {
    shallow: ['<b>新殼變硬了，長大一圈！</b>留在地上的空殼連腳、眼睛的形狀都有，是脫下來的<b>整套盔甲</b>。', '<b>The new shell is hard, one size bigger!</b> The empty shell on the floor even has the shape of the legs and eyes: a <b>whole suit of armour</b>.'],
    octopus: ['<b>躲過章魚了！</b>研究發現，小帝王蟹躲在有石頭、海藻的地方，比較不會被吃掉。', '<b>You dodged the octopus!</b> Studies found that young king crabs hiding among rocks and seaweed are less likely to be eaten.'],
    winter: ['<b>冬天也長大了！</b>先吃飽、找好石縫、再脫殼，你是脫殼高手。最後一關是真實事件……', '<b>Growing even in winter!</b> Eat first, pick your rocks, then molt: you are a molting master. The last level is a real event…'],
    heat2018: ['<b>你撐過熱浪了！</b>可是真的白令海，2018 到 2021 年大約有<b>一百億隻雪蟹</b>不見了。到「偵探任務」查查看為什麼！', '<b>You survived the heatwave!</b> But in the real Bering Sea, about <b>ten billion snow crabs</b> vanished between 2018 and 2021. Go to “Detective cases” to find out why!'],
  };
  const STEPS = [['eat', '🍤', ['吃東西', 'Eat']], ['swell', '💧', ['吸水', 'Swell']], ['back', '🔙', ['退出來', 'Back out']], ['soft', '🪨', ['躲好變硬', 'Hide & harden']]];

  // ---------- 文字：偵探任務 ----------
  const REL = {
    crab: ['🦀', ['真螃蟹', 'True crabs'], ['真螃蟹看得到 <b>10 隻腳</b>，肚子左右一樣，不像喔！再想想。', 'True crabs show <b>10 legs</b> and a belly that is the same on both sides. Not a match! Think again.']],
    hermit: ['🐚', ['寄居蟹', 'Hermit crabs'], ['', '']],
    lobster: ['🦞', ['龍蝦', 'Lobsters'], ['龍蝦有一條<b>直直的長尾巴</b>，肚子不會歪一邊。再想想！', 'A lobster has a <b>long straight tail</b>, and its belly is not lopsided. Think again!']],
  };
  const SUS = {
    fishing: ['🎣', ['捕蟹船抓太多', 'Too much fishing'], ['抓蟹船只抓<b>大隻的公雪蟹</b>。科學家算過，捕撈和不小心抓到的加起來，都解釋不了這麼多雪蟹不見。', 'Crab boats only keep <b>big male snow crabs</b>. Scientists worked it out: fishing, even counting crabs caught by accident, cannot explain so many missing crabs.']],
    moved: ['🧭', ['搬家到別的地方', 'They moved away'], ['調查船也到<b>北邊和更深的地方</b>找過，沒有找到那麼多雪蟹。牠們不是搬家了。', 'Survey ships also searched <b>farther north and deeper</b> and did not find that many crabs. They did not just move.']],
    cod: ['🐟', ['被大鱈魚吃光', 'Eaten by cod'], ['那幾年鱈魚吃掉的雪蟹，<b>和平常差不多</b>，不夠解釋一百億隻。', 'In those years cod ate <b>about as many</b> snow crabs as usual. Not nearly enough to explain ten billion.']],
    warm: ['🌡️', ['海水變暖、雪蟹餓壞了', 'Warm water left them starving'], ['', '']],
  };
  const SNOW_CLUE = {
    temp: ['🌡️', ['海底水溫：大約 0°C → 3°C', 'Seafloor: about 0°C → 3°C']],
    pool: ['🧊', ['冷水池：2018、2019 年幾乎不見', 'Cold pool: almost gone in 2018 and 2019']],
    energy: ['⚡', ['0→3°C，雪蟹需要的能量大約變兩倍', '0→3°C: crabs need about twice the energy']],
    crowd: ['🦀', ['2018 年前雪蟹特別多，擠在一起搶食物', 'Before 2018 there were lots of crabs, crowded together for food']],
  };
  const CLUE_TXT = { legs: ['🦵', ['只看得到 8 隻腳', 'Only 8 legs show']], hidden: ['🔦', ['2 隻小腳藏在殼裡', '2 tiny legs hidden inside']], belly: ['↪️', ['肚子歪一邊', 'Lopsided belly']] };
  const REC = {
    armor: { ico: '🛡️', tag: ['硬殼', 'Hard'], name: ['盔甲擋住了', 'Armour holds'], text: ['硬殼是帝王蟹的盔甲，上面還有很多尖刺，章魚、鱈魚都咬不動。', 'The hard shell is the king crab’s armour, covered in spikes. Octopuses and cod cannot bite through it.'], how: ['用硬殼擋住一次', 'Block a bite with a hard shell'] },
    softshell: { ico: '🍮', tag: ['軟殼', 'Soft'], name: ['軟殼危機', 'Soft-shell danger'], text: ['剛脫完殼、新殼還沒變硬的時候，是帝王蟹最容易被吃掉的時候。', 'Right after molting, before the new shell hardens, is when a king crab is most likely to be eaten.'], how: ['失敗一次', 'Fail once'] },
    hide: { ico: '🪨', tag: ['2012', '2012'], name: ['石縫救命', 'Rocks save lives'], text: ['2012 年的實驗：小帝王蟹躲在有石頭、海藻的複雜地方，比在光禿禿的沙地上更不容易被鱈魚吃掉。', 'A 2012 experiment: young king crabs hiding among rocks and seaweed were less likely to be eaten by cod than on bare sand.'], how: ['過第 2 關', 'Clear level 2'] },
    heat: { ico: '🔥', tag: ['2018', '2018'], name: ['白令海熱浪', 'Bering Sea heatwave'], text: ['2018、2019 年白令海變暖，海底的冷水池幾乎不見。2018 到 2021 年，雪蟹少了一百多億隻。', 'In 2018 and 2019 the Bering Sea warmed and the cold pool on the seafloor almost vanished. Between 2018 and 2021 more than ten billion snow crabs disappeared.'], how: ['挑戰第 4 關', 'Try level 4'] },
    hermit: { ico: '🐚', tag: ['1992', '1992'], name: ['寄居蟹的親戚', 'Hermit crab cousins'], text: ['1992 年科學家比對基因，發現帝王蟹是從寄居蟹演化來的，歪一邊的肚子就是證據。', 'In 1992 scientists compared genes and found king crabs evolved from hermit crabs. The lopsided belly is a clue.'], how: ['破第 1 案', 'Solve case 1'] },
    closed: { ico: '🚫', tag: ['2022', '2022'], name: ['雪蟹季取消', 'Season cancelled'], text: ['雪蟹太少了，2022 年阿拉斯加第一次取消白令海的雪蟹捕撈季。', 'With so few snow crabs left, Alaska cancelled the Bering Sea snow crab season for the first time in 2022.'], how: ['破第 2 案', 'Solve case 2'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-kingcrab-records', []).filter((k) => REC[k]);
  let best = load('kidsci-kingcrab-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let cases = load('kidsci-kingcrab-cases', {}); if (typeof cases !== 'object' || !cases || Array.isArray(cases)) cases = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => best[i] >= 1);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const g = { lv: 0, s: M.start(0), stage: 'ready', demo: false, tries: 1, fails: 0, target: null, keys: { dx: 0, dy: 0, hold: false }, held: { hold: false, crab: false }, tapQ: false, acc: 0, endT: 0, earned: 0, fresh: null, showRec: null, stuckT: 0, msg: '', msgT: 0 };
  const hints = {};
  let fresh = null;
  function unlock(id) {
    if (records.includes(id) || !REC[id]) return false;
    records.push(id); fresh = id; save('kidsci-kingcrab-records', records);
    return true;
  }
  // 偵探任務
  const KING = { x: 152, y: 4, s: 1.07 }, TRUE = { x: -236, y: 22, s: 1 };
  const det = { phase: 'count', tapped: [], trueN: 0, trueT: 0, lens: { x: -150, y: 190 }, lensMoved: false, found: false, flip: 0, belly: null, quiz: null, famT: 0, clues: [], wrong: 0, t: 0 };
  const sc = { phase: 'look', year: 1, warm: 1, clues: [], picked: null, wrongs: [], t: 0, sel: 0 };
  let caseNo = 0, freshClue = null;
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
  const VIEW = { x0: -400, x1: 400, y0: -300, y1: 300 };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = VIEW.x1 - VIEW.x0, h = VIEW.y1 - VIEW.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (VIEW.x0 + w / 2) * s, oy: ch / 2 - (VIEW.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
  }
  function world() { const j = shake > 0 ? 5 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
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
    box.replaceChildren();
    el.textContent = text; el.style.top = `${clamp(sy(y), 64, ch - 40)}px`;
    box.append(el); const w = el.offsetWidth || 160; el.style.left = `${clamp(sx(x), w / 2 + 8, Math.max(w / 2 + 8, cw - w / 2 - 8))}px`;
    setTimeout(() => el.remove(), 1600);
  }
  /** 會上下動的手指提示（畫在螢幕座標，大小固定）。 */
  function hand(x, y) {
    if (reduce) return;
    const t = (time * 0.9) % 1; screen();
    ctx.globalAlpha = Math.sin(t * Math.PI); ctx.font = '38px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText('👆', sx(x), sy(y) + 6 + t * 12); ctx.globalAlpha = 1; world();
  }
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  function lerpColor(a, b, t) { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], clamp(t, 0, 1)))).join(',')})`; }
  function segDist(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], u = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dy);
  }

  // ---------- 海底（從上面往下看） ----------
  const PEBBLES = Array.from({ length: 46 }, (_, i) => [((i * 197) % 860) - 430, ((i * 131) % 640) - 320, 4 + (i * 7) % 11, (i * 37) % 3]);
  const SNOWFLAKES = Array.from({ length: 34 }, (_, i) => ({ x: ((i * 173) % 820) - 410, y: ((i * 97) % 620) - 310, v: 6 + (i % 5) * 3 }));
  function seafloor() {
    screen();
    const g = ctx.createRadialGradient(cw * 0.45, ch * 0.3, 10, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.85);
    g.addColorStop(0, '#3d6f80'); g.addColorStop(0.55, '#24485d'); g.addColorStop(1, '#0e2236');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    for (const [x, y, r, k] of PEBBLES) { ctx.fillStyle = ['rgba(150,170,175,.22)', 'rgba(90,110,120,.3)', 'rgba(200,190,160,.16)'][k]; ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r, (x % 3) * 0.4, 0, 7); ctx.fill(); }
    // 水面透下來的光紋
    if (!reduce) {
      ctx.strokeStyle = 'rgba(190,240,255,.07)'; ctx.lineWidth = 6;
      for (let k = 0; k < 6; k++) { ctx.beginPath(); for (let x = -440; x <= 440; x += 20) ctx.lineTo(x, -280 + k * 110 + 14 * Math.sin(x * 0.02 + time * 0.8 + k)); ctx.stroke(); }
    }
    ctx.fillStyle = 'rgba(235,245,255,.5)';
    for (const p of SNOWFLAKES) { const y = ((p.y + time * p.v + 320) % 640) - 320; ctx.beginPath(); ctx.arc(p.x + Math.sin(time * 0.6 + p.y) * 6, y, 1.6, 0, 7); ctx.fill(); }
  }

  // ---------- 帝王蟹和真螃蟹（從上面看；belly＝翻過來看肚子） ----------
  function kingLegs() {
    const legs = [];
    for (const dir of [-1, 1]) legs.push({ dir, claw: true, big: dir > 0, pts: [[dir * 28, -40], [dir * 64, -80], [dir * 54, -122], [dir * 32, -146]] });
    for (let k = 0; k < 3; k++) for (const dir of [-1, 1]) {
      const b = [dir * 50, -24 + k * 21], p1 = [b[0] + dir * (96 - k * 6), b[1] - 44 + k * 30], p2 = [p1[0] + dir * 56, p1[1] + 40 + k * 18], p3 = [p2[0] + dir * 14, p2[1] + 44];
      legs.push({ dir, claw: false, pts: [b, p1, p2, p3] });
    }
    return legs;   // 順序：左螯、右螯、左 1、右 1、左 2、右 2、左 3、右 3
  }
  function trueLegs() {
    const legs = [];
    for (const dir of [-1, 1]) legs.push({ dir, claw: true, big: false, pts: [[dir * 40, -26], [dir * 74, -56], [dir * 64, -90], [dir * 44, -108]] });
    for (let k = 0; k < 4; k++) for (const dir of [-1, 1]) legs.push({ dir, claw: false, pts: [[dir * 60, -14 + k * 14], [dir * 112, -30 + k * 24], [dir * 146, -2 + k * 30], [dir * 154, 26 + k * 32]] });
    return legs;
  }
  const KLEGS = kingLegs(), TLEGS = trueLegs();
  function stretch(pts, k) { const b = pts[0]; return pts.map((p) => [b[0] + (p[0] - b[0]) * k, b[1] + (p[1] - b[1]) * k]); }
  function limb(pts, w, col, dark, spiky) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const pass of [0, 1]) for (let i = 0; i < pts.length - 1; i++) {
      const ww = w * (1 - i * 0.2); ctx.strokeStyle = pass ? col : dark; ctx.lineWidth = pass ? ww : ww + 4;
      ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i + 1][0], pts[i + 1][1]); ctx.stroke();
    }
    if (spiky) { ctx.fillStyle = dark; for (let i = 0; i < pts.length - 2; i++) for (const u of [0.3, 0.65]) { ctx.beginPath(); ctx.arc(mix(pts[i][0], pts[i + 1][0], u), mix(pts[i][1], pts[i + 1][1], u), w * 0.17, 0, 7); ctx.fill(); } }
  }
  function pincer(p, q, size, col, dark) {
    const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(a);
    ctx.fillStyle = col; ctx.strokeStyle = dark; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, 0, size * 1.15, size * 0.72, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(size * 0.8, -size * 0.5); ctx.quadraticCurveTo(size * 2.2, -size * 0.75, size * 2.35, -size * 0.06); ctx.quadraticCurveTo(size * 1.6, -size * 0.22, size * 0.9, -size * 0.06); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(size * 0.8, size * 0.5); ctx.quadraticCurveTo(size * 2, size * 0.72, size * 2.1, size * 0.14); ctx.quadraticCurveTo(size * 1.5, size * 0.26, size * 0.9, size * 0.1); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function kingShellPath() {
    ctx.beginPath(); ctx.moveTo(0, -72);
    ctx.bezierCurveTo(22, -68, 52, -42, 62, -6); ctx.bezierCurveTo(70, 22, 54, 52, 0, 60);
    ctx.bezierCurveTo(-54, 52, -70, 22, -62, -6); ctx.bezierCurveTo(-52, -42, -22, -68, 0, -72); ctx.closePath();
  }
  const KSPIKES = [[0, -50], [-20, -30], [20, -30], [-38, -8], [38, -8], [0, -18], [-26, 12], [26, 12], [-46, 22], [46, 22], [-14, 32], [14, 32], [0, 46], [-34, 40], [34, 40]];
  function kingColors(o) {
    if (o.ghost) return { col: 'rgba(250,215,200,.42)', dark: 'rgba(255,236,226,.8)', hi: 'rgba(255,255,255,.18)', spike: 'rgba(255,240,230,.7)' };
    const h = o.soft === undefined ? 1 : 1 - o.soft;
    return { col: lerpColor('#f8b9a6', '#c9412f', h), dark: lerpColor('#c8806f', '#6e1f17', h), hi: lerpColor('#ffe2d6', '#ef7a5f', h), spike: lerpColor('#e99a86', '#8e2a1f', h) };
  }
  function drawKing(x, y, s, o = {}) {
    const c = kingColors(o), lk = o.lenK ?? 1;
    ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(s * (o.sw || 1), s * (o.sh || 1));
    if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
    if (o.belly) {
      const bc = '#f2d7bd', bd = '#a0624a';
      KLEGS.forEach((l) => { limb(stretch(l.pts, lk), l.claw ? (l.big ? 16 : 12) : 11, bc, bd, false); if (l.claw) pincer(l.pts[2], l.pts[3], l.big ? 15 : 11, bc, bd); });
      ctx.fillStyle = bc; ctx.strokeStyle = bd; ctx.lineWidth = 3; kingShellPath(); ctx.fill(); ctx.stroke();
      // 胸部的板子（左右對稱）
      ctx.fillStyle = '#e9c4a4'; for (const [px, py] of [[-22, -36], [22, -36], [-34, -12], [34, -12], [-38, 12], [38, 12]]) { ctx.beginPath(); ctx.ellipse(px, py, 13, 9, 0, 0, 7); ctx.fill(); }
      // 腹部：摺在身體下面、歪向一邊（左邊的板子大、右邊的小）
      ctx.fillStyle = '#e48d68'; ctx.strokeStyle = '#8e3d26'; ctx.lineWidth = 2.5;
      for (const [px, py, rx, ry, a] of [[-22, 4, 26, 19, -0.35], [-28, 30, 24, 16, -0.2], [-6, 44, 20, 13, 0.1], [14, 22, 11, 9, 0.3], [18, 4, 9, 8, 0.2]]) { ctx.beginPath(); ctx.ellipse(px, py, rx, ry, a, 0, 7); ctx.fill(); ctx.stroke(); }
      if (o.mid) { ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(0, 66); ctx.stroke(); ctx.setLineDash([]); }
      ctx.restore(); return;
    }
    KLEGS.forEach((l, i) => {
      const hot = o.tapped && o.tapped.includes(i);
      const pts = stretch(l.pts, lk);
      limb(pts, l.claw ? (l.big ? 17 : 12) : 12, hot ? '#ffd166' : c.col, c.dark, !o.ghost);
      if (l.claw) pincer(pts[2], pts[3], (l.big ? 16 : 11) * (0.6 + 0.4 * lk), hot ? '#ffd166' : c.col, c.dark);
    });
    // 觸角和眼睛
    ctx.strokeStyle = c.dark; ctx.lineWidth = 2;
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 6, -70); ctx.quadraticCurveTo(d * 30, -120, d * 22 + Math.sin(time * 2 + d) * 4, -170); ctx.stroke(); }
    for (const d of [-1, 1]) { ctx.fillStyle = c.col; ctx.beginPath(); ctx.ellipse(d * 11, -76, 5, 8, d * 0.3, 0, 7); ctx.fill(); ctx.fillStyle = o.ghost ? 'rgba(255,255,255,.6)' : '#151515'; ctx.beginPath(); ctx.arc(d * 12, -82, 4.2, 0, 7); ctx.fill(); }
    ctx.fillStyle = c.col; ctx.strokeStyle = c.dark; ctx.lineWidth = 3.5; kingShellPath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c.hi; ctx.beginPath(); ctx.ellipse(-16, -26, 20, 14, -0.5, 0, 7); ctx.fill();
    ctx.strokeStyle = c.dark; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-26, -6); ctx.quadraticCurveTo(0, 6, 26, -6); ctx.moveTo(0, 2); ctx.lineTo(0, 34); ctx.stroke();
    ctx.fillStyle = c.spike; for (const [px, py] of KSPIKES) { ctx.beginPath(); ctx.moveTo(px - 4.5, py + 4); ctx.lineTo(px, py - 6); ctx.lineTo(px + 4.5, py + 4); ctx.closePath(); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-5, -70); ctx.lineTo(0, -88); ctx.lineTo(5, -70); ctx.closePath(); ctx.fill();
    // 背後的裂縫（脫殼時從這裡退出來）
    if (o.crack > 0) {
      ctx.strokeStyle = o.ghost ? 'rgba(40,20,20,.7)' : '#2a0d08'; ctx.lineWidth = 3.4; ctx.beginPath();
      const n = 9, w = 50 * o.crack; for (let k = 0; k <= n; k++) { const px = -w + (2 * w * k) / n; ctx.lineTo(px, 50 - Math.abs(px) * 0.25 + (k % 2 ? 4 : -3)); } ctx.stroke();
    }
    ctx.restore();
  }
  function drawTrue(x, y, s, o = {}) {
    const col = '#3f86a8', dark = '#173f56', hi = '#79bcd7';
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.sw || 1), s * (o.sh || 1));
    if (o.belly) {
      const bc = '#eef0ea', bd = '#6d7f86';
      TLEGS.forEach((l) => { limb(l.pts, l.claw ? 12 : 9, bc, bd, false); if (l.claw) pincer(l.pts[2], l.pts[3], 11, bc, bd); });
      ctx.fillStyle = bc; ctx.strokeStyle = bd; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, 80, 48, 0, 0, 7); ctx.fill(); ctx.stroke();
      // 腹部：窄窄的、左右一樣（對稱）
      ctx.fillStyle = '#dbe2dc'; ctx.strokeStyle = '#7b8b8f'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-15, -24); ctx.lineTo(15, -24); ctx.lineTo(22, 40); ctx.lineTo(-22, 40); ctx.closePath(); ctx.fill(); ctx.stroke();
      for (const yy of [-10, 4, 18, 30]) { ctx.beginPath(); ctx.moveTo(-17 - (yy + 24) * 0.08, yy); ctx.lineTo(17 + (yy + 24) * 0.08, yy); ctx.stroke(); }
      if (o.mid) { ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(40,60,70,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(0, 52); ctx.stroke(); ctx.setLineDash([]); }
      ctx.restore(); return;
    }
    TLEGS.forEach((l, i) => { const hot = o.count && i < o.count; limb(l.pts, l.claw ? 12 : 9, hot ? '#9be7ff' : col, dark, false); if (l.claw) pincer(l.pts[2], l.pts[3], 11, hot ? '#9be7ff' : col, dark); });
    ctx.fillStyle = col; ctx.strokeStyle = dark; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-82, -6);
    for (let k = 0; k <= 10; k++) { const a = Math.PI + (k / 10) * Math.PI; ctx.lineTo(Math.cos(a) * 82 + (k % 2 ? 0 : Math.cos(a) * 5), Math.sin(a) * 50 - (k % 2 ? 0 : 4)); }
    ctx.bezierCurveTo(80, 30, 40, 48, 0, 48); ctx.bezierCurveTo(-40, 48, -80, 30, -82, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = hi; ctx.beginPath(); ctx.ellipse(-24, -18, 24, 12, -0.3, 0, 7); ctx.fill();
    for (const d of [-1, 1]) { ctx.fillStyle = '#151515'; ctx.beginPath(); ctx.arc(d * 16, -50, 5, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  /** 放大鏡裡的 X 光：殼變透明，看得到鰓和藏在鰓室裡的第 5 對小腳。 */
  function drawXray(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = 'rgba(127,227,255,.8)'; ctx.lineWidth = 2.5; kingShellPath(); ctx.stroke();
    KLEGS.forEach((l) => { ctx.beginPath(); ctx.moveTo(...l.pts[0]); for (const p of l.pts.slice(1)) ctx.lineTo(...p); ctx.stroke(); });
    for (const d of [-1, 1]) {
      // 鰓：一片一片像羽毛
      ctx.strokeStyle = 'rgba(255,158,192,.85)'; ctx.lineWidth = 2;
      for (let k = 0; k < 8; k++) { const yy = -26 + k * 8; ctx.beginPath(); ctx.moveTo(d * 30, yy); ctx.lineTo(d * (52 - Math.abs(k - 3.5) * 2), yy + 3); ctx.stroke(); }
      // 第 5 對小腳：在鰓旁邊刷來刷去
      const w = reduce ? 0 : Math.sin(time * 7 + d) * 0.25;
      const pts = [[d * 22, 46], [d * 38, 36], [d * (44 + 6 * w), 16 + 10 * w]];
      limb(pts, 6, '#ffe58a', '#a8771c', false);
      ctx.strokeStyle = '#fff6c9'; ctx.lineWidth = 1.4; const tip = pts[2];
      for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.lineTo(tip[0] + d * 6 + k * 1.5, tip[1] - 7 + Math.abs(k)); ctx.stroke(); }
    }
    ctx.restore();
  }
  const XRAY_SPOTS = [-1, 1].map((d) => ({ x: KING.x + d * 42 * KING.s, y: KING.y + 26 * KING.s }));
  function hermit(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    // 螺殼
    ctx.fillStyle = '#c99a63'; ctx.strokeStyle = '#6d4724'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(30, 10, 62, 54, 0.3, 0, 7); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); for (let a = 0; a < 14; a += 0.2) { const r = 50 - a * 3.4; ctx.lineTo(36 + Math.cos(a) * r, 8 + Math.sin(a) * r * 0.85); } ctx.stroke();
    // 寄居蟹的前半身
    const bob = reduce ? 0 : Math.sin(time * 2) * 3;
    for (const [px, py, k] of [[-20, -6, 0], [-22, 8, 1], [-18, 22, 2]]) limb([[px, py], [px - 40, py - 14 + k * 12], [px - 58, py + 12 + k * 8]], 8, '#e0603f', '#7a2614', false);
    limb([[-22, -16], [-52, -40 + bob], [-70, -30 + bob]], 11, '#e0603f', '#7a2614', false); pincer([-52, -40 + bob], [-70, -30 + bob], 12, '#e0603f', '#7a2614');
    ctx.fillStyle = '#e0603f'; ctx.strokeStyle = '#7a2614'; ctx.beginPath(); ctx.ellipse(-24, 0, 22, 18, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#151515'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(-40, d * 9 - 4, 4, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function octopus(x, y, a, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
    for (let k = 0; k < 8; k++) {
      const base = Math.PI * (0.55 + k * 0.128), wob = reduce ? 0 : Math.sin(time * 3 + k) * 0.35;
      ctx.strokeStyle = '#8f3463'; ctx.lineWidth = 14 - (k % 2) * 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-6, 0);
      const ex = Math.cos(base) * 110, ey = Math.sin(base) * 110, cx = Math.cos(base + 0.5 + wob) * 70, cy = Math.sin(base + 0.5 + wob) * 70;
      ctx.quadraticCurveTo(cx, cy, ex, ey); ctx.stroke();
      ctx.strokeStyle = '#c96a96'; ctx.lineWidth = 5; ctx.stroke();
    }
    ctx.fillStyle = '#b24f7e'; ctx.strokeStyle = '#6e2147'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(-12, 0, 42, 32, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d985ad'; ctx.beginPath(); ctx.ellipse(-22, -8, 16, 9, -0.3, 0, 7); ctx.fill();
    for (const d of [-1, 1]) { ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.ellipse(18, d * 14, 8, 6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#151515'; ctx.fillRect(16, d * 14 - 1.5, 7, 3); }
    ctx.restore();
  }
  function rocks(front) {
    const list = front ? [[318, 110, 92, 64, '#566270'], [372, 30, 70, 90, '#4b5664'], [214, 150, 58, 34, '#606c7a']] : [[300, -10, 110, 80, '#3e4855'], [200, 0, 60, 46, '#46505d']];
    for (const [x, y, rx, ry, col] of list) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0.2, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.ellipse(x - rx * 0.3, y - ry * 0.35, rx * 0.45, ry * 0.3, 0.2, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(80,160,110,.35)'; ctx.beginPath(); ctx.ellipse(x + rx * 0.2, y + ry * 0.5, rx * 0.4, ry * 0.18, 0, 0, 7); ctx.fill();
    }
  }

  // ---------- 粒子：泡泡、墨汁、火花、彩帶、碎屑 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'bubble') { p.vy -= 30 * dt; p.vx += Math.sin(p.life * 9) * 8 * dt; }
      else if (p.kind === 'ink') { p.vx *= 1 - dt * 1.5; p.vy *= 1 - dt * 1.5; p.r += dt * 26; }
      else if (p.kind === 'confetti') { p.vy += 110 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark' || p.kind === 'chip') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'bubble') { ctx.strokeStyle = `rgba(220,245,255,${0.8 * a})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'ink') { ctx.fillStyle = `rgba(30,14,40,${0.55 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,236,150,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'chip') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = `rgba(${p.col},${Math.min(1, a * 2)})`; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
    }
  }
  function bubbles(x, y, n = 10) { for (let i = 0; i < n; i++) puff(x + rnd(-20, 20), y + rnd(-10, 10), rnd(-20, 20), rnd(-60, -20), 'bubble', rnd(2, 5), rnd(0.8, 1.6)); }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 260); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function sparks(x, y, n = 14) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3.2), rnd(0.25, 0.6)); } }

  // ---------- 畫：雪蟹（從上面看）、鱈魚、石縫、食物 ----------
  function drawSnowTop(x, y, k, o = {}) {
    const h = o.soft === undefined ? 1 : 1 - o.soft;
    const col = o.gray ? '#9aa0a6' : lerpColor('#f6d2b8', o.rival ? '#c97a4a' : '#e0783e', h), dark = o.gray ? '#5d6166' : lerpColor('#c8957a', '#7a3416', h);
    ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); ctx.scale(k, k);
    if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
    const lk = o.lenK ?? 1, wig = o.walk && !reduce ? Math.sin(time * 14) * 6 : 0;
    for (let i = 0; i < 4; i++) for (const d of [-1, 1]) {
      const b = [d * 34, -16 + i * 17], p1 = [b[0] + d * 70 * lk, b[1] - 34 + i * 18 + (i % 2 ? wig : -wig)], p2 = [p1[0] + d * 60 * lk, p1[1] + 34 + i * 12];
      limb([b, p1, p2], 10, col, dark, false);
    }
    for (const d of [-1, 1]) { const a = [d * 20, -40], b = [d * 36, -72 * (0.6 + 0.4 * lk)], c = [d * 24, -98 * (0.6 + 0.4 * lk)]; limb([a, b, c], 12, col, dark, false); pincer(b, c, 9, col, dark); }
    ctx.fillStyle = col; ctx.strokeStyle = dark; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, 0, 50, 48, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.ellipse(-14, -16, 18, 12, -0.4, 0, 7); ctx.fill();
    ctx.fillStyle = dark; for (const [px, py] of [[-20, 8], [20, 8], [0, 24], [-30, -10], [30, -10]]) { ctx.beginPath(); ctx.arc(px, py, 3.5, 0, 7); ctx.fill(); }
    for (const d of [-1, 1]) { ctx.fillStyle = '#151515'; ctx.beginPath(); ctx.arc(d * 10, -50, 5, 0, 7); ctx.fill(); }
    if (o.crack > 0) { ctx.strokeStyle = '#2a0d08'; ctx.lineWidth = 4; ctx.beginPath(); const n = 8, w = 40 * o.crack; for (let q = 0; q <= n; q++) { const px = -w + (2 * w * q) / n; ctx.lineTo(px, 36 - Math.abs(px) * 0.2 + (q % 2 ? 4 : -3)); } ctx.stroke(); }
    ctx.restore();
  }
  function drawCod(x, y, a, k, mouth = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(k, k);
    const sw = reduce ? 0 : Math.sin(time * 7) * 0.3;
    ctx.fillStyle = '#6f6a45'; ctx.beginPath(); ctx.moveTo(-58, 0); ctx.lineTo(-86, -20 + sw * 14); ctx.lineTo(-82, 20 + sw * 14); ctx.closePath(); ctx.fill();
    for (const d of [-1, 1]) { ctx.fillStyle = '#7d7650'; ctx.beginPath(); ctx.ellipse(12, d * 20, 16, 6, d * 0.7, 0, 7); ctx.fill(); }
    const gr = ctx.createLinearGradient(0, -18, 0, 18); gr.addColorStop(0, '#8b8455'); gr.addColorStop(0.5, '#b2ab78'); gr.addColorStop(1, '#8b8455');
    ctx.fillStyle = gr; ctx.strokeStyle = '#4b4729'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, 62, 18, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(70,60,30,.45)'; for (const [px, py] of [[-30, -6], [-12, 7], [6, -8], [-40, 5], [20, 6], [-22, -1]]) { ctx.beginPath(); ctx.arc(px, py, 3, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#d9d2a8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(40, 0); ctx.stroke();
    for (const d of [-1, 1]) { ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(40, d * 9, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#151515'; ctx.beginPath(); ctx.arc(42, d * 9, 2.6, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#4b4729'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(60, 0); ctx.quadraticCurveTo(70, 4, 72, 12); ctx.stroke();
    if (mouth > 0) { ctx.fillStyle = '#3a1a1a'; ctx.beginPath(); ctx.ellipse(60, 0, 6 * mouth, 9 * mouth, 0, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function denBack(x, y) {
    ctx.fillStyle = 'rgba(5,14,24,.75)'; ctx.beginPath(); ctx.ellipse(x, y + 4, 46, 34, 0, 0, 7); ctx.fill();
    for (const [dx, dy, rx, ry, col] of [[-54, -26, 44, 34, '#3e4855'], [48, -24, 40, 32, '#46505d'], [0, -52, 36, 22, '#4b5664']]) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x + dx, y + dy, rx, ry, 0.2, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.ellipse(x + dx - rx * 0.3, y + dy - ry * 0.35, rx * 0.45, ry * 0.3, 0.2, 0, 7); ctx.fill();
    }
  }
  function denFront(x, y, glow) {
    for (const [dx, dy, rx, ry, col] of [[-40, 36, 34, 22, '#566270'], [36, 40, 40, 20, '#606c7a']]) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x + dx, y + dy, rx, ry, -0.1, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(90,170,110,.45)'; ctx.beginPath(); ctx.ellipse(x + dx + rx * 0.2, y + dy + ry * 0.45, rx * 0.5, ry * 0.25, 0, 0, 7); ctx.fill();
    }
    // 海藻
    ctx.strokeStyle = '#4f9a62'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const [dx, h] of [[-70, 46], [70, 40], [-62, 34]]) { ctx.beginPath(); ctx.moveTo(x + dx, y + 30); ctx.quadraticCurveTo(x + dx + (reduce ? 6 : Math.sin(time * 1.6 + dx) * 12), y + 30 - h / 2, x + dx + 4, y + 30 - h); ctx.stroke(); }
    if (glow) { ctx.strokeStyle = `rgba(126,224,129,${0.45 + 0.35 * Math.sin(time * 5)})`; ctx.lineWidth = 3; ctx.setLineDash([8, 7]); ctx.beginPath(); ctx.arc(x, y, M.DEN_R + 6, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  }
  function drawFood(f) {
    const drop = f.fall > 0 ? f.fall / 0.7 : 0;
    ctx.fillStyle = `rgba(0,0,0,${0.25 * (1 - drop)})`; ctx.beginPath(); ctx.ellipse(f.x, f.y + 6, 12 * (1 - drop * 0.6), 4, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(f.x, f.y - drop * 90); ctx.scale(1.5, 1.5); ctx.globalAlpha = 1 - drop * 0.4;
    if (f.kind) { ctx.strokeStyle = '#ff9fb2'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-3, -8 + Math.sin(time * 6) * 3, 3, 0); ctx.quadraticCurveTo(7, 6, 11, -2); ctx.stroke(); }
    else { ctx.fillStyle = '#f6e3b4'; ctx.strokeStyle = '#9a7a45'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, 10, 7, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(6, -2); ctx.stroke(); }
    if (!drop && !reduce) { ctx.strokeStyle = `rgba(255,240,160,${0.35 + 0.3 * Math.sin(time * 5 + f.x)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.stroke(); }
    ctx.restore();
  }
  function arenaFloor(lv) {
    seafloor();
    const tint = lv.id === 'winter' ? 'rgba(170,215,255,.16)' : lv.id === 'heat2018' ? 'rgba(120,150,60,.2)' : null;
    if (tint) { screen(); ctx.fillStyle = tint; ctx.fillRect(0, 0, cw, ch); world(); }
    // 上面的資訊欄
    screen(); ctx.fillStyle = 'rgba(6,16,28,.55)'; ctx.fillRect(0, 0, cw, Math.max(70, sy(M.ARENA.y0 - 8))); world();
  }

  // ---------- 玩法一：脫殼求生 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(g.lv);
  const CRAB_K = 0.36;
  function resetRound() {
    Object.assign(g, { s: M.start(g.lv, (Date.now() & 0xffff) + 7), stage: 'ready', demo: false, auto: false, target: null, acc: 0, endT: 0, earned: 0, tapQ: false, msgT: 0 });
    g.keys = { dx: 0, dy: 0, hold: false }; g.held = { hold: false, crab: false };
    parts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || g.stage === 'play' || !M.LEVELS[i]) return;
    ac(); g.lv = i; g.tries = 1; g.showRec = null; resetRound(); pop(560, 0.1); renderPanel();
  }
  function startRound(demo = false) {
    if (g.stage === 'play') return;
    ac(); if (g.stage !== 'ready') resetRound();
    g.demo = !!demo; g.stage = 'play'; g.showRec = null; fresh = null;
    tone('sine', 300, 600, 0.3, 0.1); bubbles(g.s.x, g.s.y, 8); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (g.stage === 'play') return; g.tries++; resetRound(); startRound(); }
  function demo() { if (g.stage === 'play') return; resetRound(); startRound(true); }
  function tap() { if (g.stage === 'play' && g.s.stage === 'back' && !g.demo) { ac(); g.tapQ = true; } }
  function finish() {
    const s = g.s, lv = lvNow(); g.endT = 0; stopRoar(); g.target = null;
    g.keys = { dx: 0, dy: 0, hold: false }; g.held = { hold: false, crab: false };
    if (s.result === 'ok') {
      g.stage = 'win'; g.earned = M.stars(s);
      confetti(s.x, s.y - 40); ding(); setTimeout(() => ding(), 260); setTimeout(() => pop(1320, 0.1), 520);
      floatText(T('新殼變硬了！', 'Shell hardened!'), s.x, s.y - 90);
      if (!g.demo) {
        if (!(best[g.lv] >= g.earned)) { best[g.lv] = g.earned; save('kidsci-kingcrab-stars', best); }
        if (lv.id === 'octopus') unlock('hide');
        if (lv.id === 'heat2018') unlock('heat');
      }
    } else {
      g.stage = 'fail'; g.fails++;
      if (!g.demo) { hints[g.lv] = true; unlock('softshell'); if (lv.id === 'heat2018') unlock('heat'); }
      if (s.result === 'eaten') {
        if (s.by === 'octo') for (let i = 0; i < 40; i++) { const a = rnd(6.28), v = rnd(20, 120); puff(s.x, s.y, Math.cos(a) * v, Math.sin(a) * v, 'ink', rnd(8, 18), rnd(1.4, 2.6)); }
        else bubbles(s.x, s.y, 24);
        boom(0.45); if (!reduce) shake = 0.45;
        floatText(s.by === 'octo' ? T('咕嚕！', 'Gulp!') : T('啊嗚！', 'Chomp!'), s.x, s.y - 70);
      } else { tone('sine', 420, 150, 0.7, 0.16); tone('sine', 300, 110, 0.8, 0.1, 0.25); floatText(s.result === 'stuck' ? T('累壞了……', 'Worn out…') : T('餓壞了……', 'Starving…'), s.x, s.y - 70); }
    }
    renderPanel();
  }
  function onEvents(ev) {
    const s = g.s;
    for (const e of ev) {
      if (e === 'eat') { pop(760, 0.12); sparks(s.x, s.y, 8); floatText(`🍤 ${s.ate} / ${lvNow().eat}`, s.x, s.y - 60); }
      else if (e === 'steal') { tone('sine', 380, 260, 0.18, 0.07); g.msg = 'steal'; g.msgT = 1.6; }
      else if (e === 'full') { ding(); floatText(T('吃飽了！', 'Full!'), s.x, s.y - 90); renderPanel(); }
      else if (e === 'crack') { burst('highpass', 2600, 700, 0.22, 0.45); tone('square', 220, 90, 0.18, 0.12); if (!reduce) shake = 0.25; for (let i = 0; i < 12; i++) puff(s.x + rnd(-30, 30), s.y + rnd(-20, 20), rnd(-90, 90), rnd(-90, 90), 'chip', rnd(2, 4), rnd(0.5, 0.9), '201,65,47'); floatText(T('啪！', 'Crack!'), s.x, s.y - 90); renderPanel(); }
      else if (e === 'pull') { tone('triangle', 300 + s.pull * 110, 520 + s.pull * 130, 0.16, 0.14); bubbles(s.x, s.y, 4); }
      else if (e === 'stuck') { tone('square', 160, 90, 0.25, 0.14); burst('bandpass', 500, 200, 0.2, 0.2, 0, 2); if (!reduce) shake = 0.2; g.stuckT = 0.6; floatText(T('卡住！', 'Stuck!'), s.x, s.y - 90); try { if (!reduce) navigator.vibrate?.(60); } catch { /* 沒關係 */ } }
      else if (e === 'out') { ding(); bubbles(s.x, s.y, 14); floatText(T('出來了！', 'Out!'), s.x, s.y - 90); renderPanel(); }
      else if (e === 'spot') { tone('sawtooth', 520, 760, 0.16, 0.06); tone('sawtooth', 520, 760, 0.16, 0.06, 0.18); }
      else if (e === 'bonk') { tone('square', 1100, 700, 0.12, 0.12); tone('triangle', 1600, 1200, 0.2, 0.06); sparks(s.x, s.y, 16); floatText(T('鏘！', 'Clang!'), s.x, s.y - 90); if (!g.demo && unlock('armor')) renderPanel(); }
      else if (e === 'hard' || e === 'fail') finish();
    }
  }
  let hissT = 0;
  function stepGame(dt) {
    stepParts(dt);
    g.msgT = Math.max(0, g.msgT - dt); g.stuckT = Math.max(0, g.stuckT - dt);
    if (g.stage === 'play') {
      const s = g.s;
      let inp;
      if (g.demo || g.auto) inp = M.autopilot(s);
      else {
        inp = { hold: g.held.hold || g.held.crab || g.keys.hold };
        if (g.keys.dx || g.keys.dy) { inp.dx = g.keys.dx; inp.dy = g.keys.dy; g.target = null; }
        else if (g.target) { inp.tx = g.target.x; inp.ty = g.target.y; if (Math.hypot(g.target.x - s.x, g.target.y - s.y) < 4 && !dragging) g.target = null; }
      }
      const before = s.stage;
      g.acc += dt;
      while (g.acc >= DT && g.stage === 'play') {
        g.acc -= DT;
        const tapNow = g.tapQ; g.tapQ = false;
        M.step(s, tapNow ? { ...inp, tap: true } : inp, DT);
        if (s.ev.length) onEvents(s.ev);
      }
      if (g.stage === 'play') {
        if (s.stage === 'swell' && inp.hold && !s.cramped) { setRoar(0.22, 380); if (Math.random() < dt * 14) bubbles(s.x + rnd(-20, 20), s.y - 10, 1); } else setRoar(0, 200, 0.25);
        if (s.stage === 'swell' && s.cramped) { g.msg = 'cramped'; g.msgT = 0.4; }
        if (s.stage !== before) renderPanel();
        if (s.spotted && !reduce) { hissT -= dt; if (hissT <= 0) { hissT = 0.9; tone('sine', 220, 200, 0.2, 0.05); } }
      }
    } else if (g.stage === 'win' || g.stage === 'fail') g.endT += dt;
    updateLive();
  }
  function crabDraw(x, y, size, o) {
    const lv = lvNow(), k = CRAB_K * size;
    if (lv.crab === 'snow') drawSnowTop(x, y, k * 0.95, o); else drawKing(x, y, k, o);
  }
  function drawGame() {
    const lv = lvNow(), s = g.s;
    arenaFloor(lv);
    for (const [x, y] of lv.dens) denBack(x, y);
    // 脫下來的舊殼
    if (s.shell) crabDraw(s.shell.x, s.shell.y, s.shell.size, { rot: s.shell.a + Math.PI / 2, ghost: true, crack: 1, gray: lv.crab === 'snow', alpha: lv.crab === 'snow' ? 0.5 : undefined });
    for (const f of s.food) drawFood(f);
    // 提示：失敗過或示範時，畫出掠食者看得到的範圍和最安全的石縫
    const showHint = (hints[g.lv] || g.demo) && g.stage === 'play';
    if (showHint && (s.stage === 'soft' || s.stage === 'swell')) {
      for (const p of s.preds) { ctx.strokeStyle = 'rgba(255,107,90,.4)'; ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.arc(p.x, p.y, p.sense, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      const d = M.autopilot({ ...s, stage: 'soft' });
      if (d.tx !== undefined) { ctx.strokeStyle = 'rgba(126,224,129,.85)'; ctx.lineWidth = 4; ctx.setLineDash([12, 9]); ctx.lineDashOffset = reduce ? 0 : -time * 40; ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(d.tx, d.ty); ctx.stroke(); ctx.setLineDash([]); }
    }
    // 其他雪蟹（第 4 關：好擠）
    for (const r of s.rivals) drawSnowTop(r.x, r.y, CRAB_K * 0.9, { rot: r.a + Math.PI / 2, rival: true, walk: r.munch <= 0 });
    // 主角：腳下的光圈
    if (g.stage !== 'fail' || s.result !== 'eaten') {
      const r = 64 * s.size * (CRAB_K / 0.36);
      ctx.fillStyle = s.stage === 'soft' ? 'rgba(255,214,102,.16)' : 'rgba(127,214,255,.13)'; ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.fill();
      ctx.strokeStyle = s.stage === 'soft' ? 'rgba(255,214,102,.7)' : 'rgba(127,214,255,.6)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.stroke();
      if (lv.rivals) label(T('你', 'You'), s.x, s.y + r + 12, { size: 13, color: '#bfeaff' });
    }
    // 主角
    const failEaten = g.stage === 'fail' && s.result === 'eaten' && g.endT > 0.25;
    if (!failEaten) {
      const rot = s.a + Math.PI / 2, soft = s.stage === 'soft' ? 1 - s.hard : g.stage === 'win' ? 0 : undefined;
      if (s.stage === 'back' || (g.stage === 'fail' && s.result === 'stuck')) {
        const u = ease(s.pull / M.PULLS), back = M.BACK * s.size * u, jig = g.stuckT > 0 && !reduce ? Math.sin(time * 60) * 3 : 0;
        crabDraw(s.x - Math.cos(s.a) * back + jig, s.y - Math.sin(s.a) * back, s.size, { rot, soft: 1, lenK: 0.5 + 0.5 * u });
        crabDraw(s.x, s.y, s.size, { rot, crack: 1, alpha: 0.9 });
      } else {
        const pulse = s.stage === 'swell' ? 1 + 0.08 * s.water + (reduce ? 0 : 0.02 * Math.sin(time * 14) * s.water) : 1;
        crabDraw(s.x, s.y, s.size, { rot, soft, crack: s.stage === 'swell' ? s.water * 0.8 : 0, sw: pulse, sh: pulse, walk: s.stage === 'eat' || s.stage === 'soft', alpha: s.hidden ? 0.82 : undefined, gray: g.stage === 'fail' && s.result === 'starved' });
      }
    }
    for (const [x, y] of lv.dens) denFront(x, y, (s.stage === 'soft' || (s.stage === 'swell' && lv.id === 'octopus')) && g.stage === 'play' && !s.hidden);
    // 掠食者
    for (const p of s.preds) {
      if (p.kind === 'octo') octopus(p.x, p.y, p.a, p.mode === 'chase' ? 0.62 : 0.55);
      else drawCod(p.x, p.y, p.a, 0.9, p.mode === 'chase' ? 1 : 0);
      if (p.mode === 'chase' && g.stage === 'play') label('❗', p.x, p.y - 56, { size: 20 });
      if (p.cool > 0) label('💫', p.x, p.y - 50, { size: 16 });
    }
    drawParts();
    // 吸水的水圈
    if (s.stage === 'swell' && g.stage === 'play') {
      const r = 70 * s.size;
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#7fd6ff'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(s.x, s.y, r, -Math.PI / 2, -Math.PI / 2 + s.water * Math.PI * 2); ctx.stroke();
      if (s.water < 0.05 && !g.demo) { label(T('按住 💧', 'Hold 💧'), s.x, s.y + r + 22, { size: 15, color: '#bfeaff' }); }
      if (s.cramped) label(T('石縫太擠，撐不開！', 'Too cramped in here!'), s.x, s.y - r - 20, { size: 14, color: '#ffd166' });
    }
    // 退出來的時機條
    if (s.stage === 'back' && g.stage === 'play') needleBar(s, lv);
    if (s.hidden && g.stage === 'play') label(T('🪨 躲好了', '🪨 Hidden'), s.x, s.y - 58, { size: 14, color: '#c8f7c5' });
    if (g.msgT > 0 && g.msg === 'steal') label(T('食物被別的雪蟹搶走了！', 'Another crab grabbed it!'), 0, M.ARENA.y1 - 24, { size: 15, color: '#ffd166' });
    // 小手提示
    if (g.stage === 'play' && !g.demo && g.tries === 1) {
      if (s.stage === 'eat' && s.ate === 0 && s.food.length && s.t < 6) hand(s.food[0].x, s.food[0].y);
      if (s.stage === 'soft' && !s.hidden && s.hard < 0.4) { const d = M.autopilot({ ...s }); if (d.tx !== undefined) hand(d.tx, d.ty); }
    }
    hud(lv, s);
    if (g.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🦀 開始」', 'Press “🦀 Start”'), 0, 0, { size: 20, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
  }
  function needleBar(s, lv) {
    const w = 320, x0 = -w / 2, y = M.ARENA.y1 - 30, h = 22, pos = M.needle(s), win = lv.window;
    ctx.fillStyle = 'rgba(6,16,28,.8)'; ctx.beginPath(); ctx.roundRect(x0 - 10, y - h / 2 - 10, w + 20, h + 20, 14); ctx.fill();
    ctx.fillStyle = '#5a2730'; ctx.beginPath(); ctx.roundRect(x0, y - h / 2, w, h, 8); ctx.fill();
    const inWin = M.inWindow(s);
    ctx.fillStyle = inWin ? '#5be28a' : '#2f8a52'; ctx.fillRect(x0 + w * (0.5 - win / 2), y - h / 2, w * win, h);
    const nx = x0 + w * pos;
    ctx.fillStyle = g.stuckT > 0 ? '#ff6b5a' : '#ffffff'; ctx.beginPath(); ctx.moveTo(nx, y - h / 2 - 8); ctx.lineTo(nx - 7, y - h / 2 - 16); ctx.lineTo(nx + 7, y - h / 2 - 16); ctx.fill(); ctx.fillRect(nx - 2.5, y - h / 2 - 8, 5, h + 16);
    label(inWin ? T('拉！', 'Pull!') : T('等綠色……', 'Wait for green…'), 0, y - 34, { size: 15, color: inWin ? '#9dffbf' : '#ffd9c4' });
  }
  const wy = (py) => (py - cam.oy) / cam.s, wx = (px) => (px - cam.ox) / cam.s;   // 螢幕上的點對應的世界座標
  function hud(lv, s) {
    // 上面的資訊欄用螢幕像素排，手機上字才不會疊在一起
    const r1 = wy(16), r2 = wy(37), xl = wx(10);
    label(cw < 560 ? `${LEVEL_TEXT[lv.id].ico} ${g.lv + 1}. ${L(LEVEL_TEXT[lv.id].short)}` : `${LEVEL_TEXT[lv.id].ico} ${T(`第 ${g.lv + 1} 關：`, `Level ${g.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, 0, r1, { size: 15 });
    const stage = g.stage === 'play' ? s.stage : null;
    let bar = null;
    if (stage === 'eat') bar = { ico: '⚡', name: T(`能量 · 🍤 ${s.ate}/${lv.eat}`, `Energy · 🍤 ${s.ate}/${lv.eat}`), v: s.energy, col: s.energy > 0.35 ? '#ffd166' : '#ff6b5a' };
    else if (stage === 'swell') bar = { ico: '💧', name: T('吸進去的水', 'Water gulped'), v: s.water, col: '#7fd6ff' };
    else if (stage === 'back') bar = { ico: '💪', name: T(`力氣 · 拉 ${s.pull}/${M.PULLS}`, `Strength · pulls ${s.pull}/${M.PULLS}`), v: s.stamina, col: s.stamina > 0.35 ? '#9fe3b4' : '#ff6b5a' };
    else if (stage === 'soft') bar = { ico: '🛡️', name: T('新殼變硬', 'New shell hardening'), v: s.hard, col: '#f4c26f' };
    if (bar) {
      label(`${bar.ico} ${bar.name}`, 0, r2, { size: 13, color: '#e8f1f8' });
      screen();
      const w = Math.min(260, cw * 0.42), x0 = cw / 2 - w / 2, y = 52;
      ctx.fillStyle = 'rgba(11,22,38,.9)'; ctx.beginPath(); ctx.roundRect(x0, y, w, 11, 6); ctx.fill();
      ctx.fillStyle = bar.col; ctx.beginPath(); ctx.roundRect(x0, y, Math.max(4, w * clamp(bar.v, 0, 1)), 11, 6); ctx.fill();
      world();
    } else if (g.stage === 'ready') label(T(`★ 過關 · ★ 不卡住 · ★ ${lv.par} 秒內`, `★ clear · ★ never stuck · ★ under ${lv.par} s`), 0, r2, { size: 13, color: '#ffd9a8' });
    if (g.stage === 'play' || g.stage === 'win') label(`⏱ ${s.t.toFixed(1)}${T(' 秒', ' s')} / ${lv.par}`, xl, r1, { size: 13, color: s.t <= lv.par ? '#c8f7c5' : '#ffd9a8', align: 'left' });
    if (lv.id === 'winter' || lv.id === 'heat2018') label(lv.id === 'winter' ? '❄️ 0°C' : T('🔥 3°C ×2', '🔥 3°C ×2'), xl, wy(58), { size: 13, color: lv.id === 'winter' ? '#cfeeff' : '#ffc58a', align: 'left' });
  }

  // ---------- 偵探任務 1：假螃蟹 ----------
  function addClue(id) {
    if (det.clues.includes(id)) return;
    det.clues.push(id); ding(); freshClue = id; setTimeout(() => { freshClue = null; }, 900);
    renderPanel();
  }
  function wrongOne() { tone('square', 240, 140, 0.18, 0.12); if (!reduce) shake = 0.15; }
  function tapLeg(i) {
    if (det.phase !== 'count' || det.tapped.includes(i) || i < 0 || i >= KLEGS.length) return;
    ac(); det.tapped.push(i); pop(500 + det.tapped.length * 70, 0.12);
    if (det.tapped.length === M.LEGS.kingSeen) { det.phase = 'compare'; det.trueN = 0; det.trueT = 0.6; }
    renderPanel();
  }
  let drag = null, dragging = false;
  function lensTo(x, y) {
    if (det.phase !== 'xray') return;
    det.lens.x = clamp(x, -380, 380); det.lens.y = clamp(y, -280, 280); det.lensMoved = true;
    if (!det.found) {
      const hit = XRAY_SPOTS.find((p) => Math.hypot(p.x - det.lens.x, p.y - det.lens.y) < 40);
      if (hit) { det.found = true; det.lens.x = hit.x; det.lens.y = hit.y; drag = null; addClue('hidden'); floatText(T('找到了！', 'Found them!'), hit.x, hit.y - 175); }
    }
  }
  function flipOver() {
    if (det.phase !== 'xray' || !det.found) return;
    ac(); det.phase = 'belly'; det.flip = 0; tone('sine', 300, 700, 0.35, 0.12); renderPanel();
  }
  function pickBelly(who) {
    if (det.phase !== 'belly' || det.flip < 1) return;
    ac(); det.belly = who;
    if (who === 'king') { det.phase = 'quiz'; addClue('belly'); }
    else { det.wrong++; wrongOne(); renderPanel(); }
  }
  function answer(id) {
    if (det.phase !== 'quiz') return;
    ac(); det.quiz = id;
    if (M.relative(id).ok) { det.phase = 'family'; det.famT = 0; solveCase('fake', det.wrong); floatText(T('破案！', 'Case solved!'), 0, -160); }
    else { det.wrong++; wrongOne(); }
    renderPanel();
  }
  function solveCase(id, wrong) {
    const st = M.caseStars(wrong); ding(); setTimeout(ding, 260); confetti(0, -40);
    if (!(cases[id] >= st)) { cases[id] = st; save('kidsci-kingcrab-cases', cases); }
    unlock(id === 'fake' ? 'hermit' : 'closed');
  }
  function resetDet() { Object.assign(det, { phase: 'count', tapped: [], trueN: 0, trueT: 0, lens: { x: -150, y: 190 }, lensMoved: false, found: false, flip: 0, belly: null, quiz: null, famT: 0, clues: [], wrong: 0, t: 0 }); }
  function stepDetect(dt) {
    if (det.phase !== 'family') det.t += dt;
    if (det.phase === 'compare') {
      det.trueT -= dt;
      if (det.trueT <= 0 && det.trueN < M.LEGS.trueCrab) { det.trueN++; det.trueT = 0.2; pop(700 + det.trueN * 40, 0.08); }
      if (det.trueN >= M.LEGS.trueCrab && det.trueT <= -1.4) { det.phase = 'xray'; addClue('legs'); }
    }
    if (det.phase === 'belly' && det.flip < 1) { det.flip = Math.min(1, det.flip + dt * (reduce ? 10 : 1.3)); if (det.flip >= 1) renderPanel(); }
    if (det.phase === 'family') det.famT += dt;
  }
  function legBadges(legs, x, y, s, order, col) {
    order.forEach((i, n) => { const p = legs[i].pts[legs[i].claw ? 1 : 2], wx = x + p[0] * s, wy = y + p[1] * s - 18; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(wx, wy, 15, 0, 7); ctx.fill(); label(String(n + 1), wx, wy, { size: Math.max(12, 15 * cam.s * 1.6), color: '#1b1205', outline: 'rgba(255,255,255,.7)' }); });
  }
  function drawDetect() {
    seafloor();
    const ph = det.phase;
    if (ph === 'family' || ph === 'quiz') {
      if (ph === 'quiz') {
        drawKing(0, 20, 1.05, {});
        const b = reduce ? 0 : Math.sin(time * 3) * 6;
        ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(190, -170 + b, 40, 0, 7); ctx.fill();
        label('?', 190, -170 + b, { size: Math.max(26, 60 * cam.s), color: '#c2410c', outline: 'rgba(255,255,255,.4)' });
        label(T('我到底是誰的親戚？', 'Whose cousin am I?'), 0, 250, { size: 15 });
        return;
      }
      const k = clamp(det.famT / 1.2, 0, 1);
      ctx.globalAlpha = k; hermit(-200, 10, 1.3); ctx.globalAlpha = 1;
      drawKing(200, 10, 0.78, { alpha: clamp((det.famT - 0.8) / 1, 0, 1) });
      ctx.strokeStyle = `rgba(255,214,102,${clamp((det.famT - 0.4) / 1, 0, 1)})`; ctx.lineWidth = 6; ctx.setLineDash([14, 10]); ctx.lineDashOffset = reduce ? 0 : -time * 30;
      ctx.beginPath(); ctx.moveTo(-90, -120); ctx.quadraticCurveTo(0, -200, 90, -120); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(98, -110); ctx.lineTo(70, -116); ctx.lineTo(90, -138); ctx.fill();
      label(T('很久很久以前：寄居蟹', 'Long, long ago: hermit crab'), -210, 140, { size: 14, color: '#ffe2b0' });
      label(T('背著螺殼，肚子捲成一邊', 'Carries a shell, belly curled to one side'), -210, 140 + Math.max(25, 19 / cam.s), { size: 12.5 });
      label(T('現在：帝王蟹', 'Today: king crab'), 200, 170, { size: 14, color: '#ffe2b0' });
      label(T('不背殼了，肚子還是歪一邊', 'No shell, but the belly is still lopsided'), 200, 170 + Math.max(25, 19 / cam.s), { size: 12.5 });
      label(T('變成螃蟹的樣子', 'Grew a crab shape'), 0, -210, { size: 13, color: '#ffd166' });
      return;
    }
    const flipping = ph === 'belly';
    const f = flipping ? det.flip : 0, sh = flipping ? Math.max(0.04, Math.abs(Math.cos(f * Math.PI))) : 1, under = flipping && f > 0.5;
    drawTrue(TRUE.x, TRUE.y, TRUE.s, { count: ph === 'count' ? 0 : ph === 'compare' ? det.trueN : 10, belly: under, sh, mid: under && f >= 1 });
    drawKing(KING.x, KING.y, KING.s, { tapped: ph === 'count' || ph === 'compare' ? det.tapped : [], belly: under, sh, mid: under && f >= 1 });
    label(T('真螃蟹', 'True crab'), TRUE.x, TRUE.y + 170, { size: 15, color: '#bfeaff' });
    label(T('帝王蟹', 'King crab'), KING.x, KING.y + 222, { size: 15, color: '#ffc9b8' });
    if (ph === 'count' || ph === 'compare') {
      legBadges(KLEGS, KING.x, KING.y, KING.s, det.tapped, '#ffd166');
      if (ph === 'compare') legBadges(TLEGS, TRUE.x, TRUE.y, TRUE.s, Array.from({ length: det.trueN }, (_, i) => i), '#9be7ff');
      if (ph === 'count') { const next = KLEGS.findIndex((_, i) => !det.tapped.includes(i)); if (det.tapped.length < 2 && next >= 0) { const p = KLEGS[next].pts[2]; hand(KING.x + p[0] * KING.s, KING.y + p[1] * KING.s); } }
      label(T(`帝王蟹：${det.tapped.length} 隻`, `King crab: ${det.tapped.length}`), KING.x, -268, { size: 16, color: '#ffd166' });
      if (ph === 'compare') label(T(`真螃蟹：${det.trueN} 隻`, `True crab: ${det.trueN}`), TRUE.x, -268, { size: 16, color: '#9be7ff' });
    }
    if (ph === 'xray') {
      const { x, y } = det.lens, R = 86, Z = 1.8;
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.clip();
      ctx.fillStyle = '#04182a'; ctx.fillRect(x - R, y - R, 2 * R, 2 * R);
      ctx.translate(x, y); ctx.scale(Z, Z); ctx.translate(-x, -y);
      drawXray(KING.x, KING.y, KING.s);
      ctx.restore();
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + R * 0.72, y + R * 0.72); ctx.lineTo(x + R * 1.45, y + R * 1.45); ctx.stroke();
      ctx.strokeStyle = '#e3eef4'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke();
      if (det.found) { label(T('第 5 對小腳：幫鰓刷乾淨', '5th pair: gill brushes'), x, y + R + 24, { size: 14, color: '#ffe58a' }); }
      else {
        if (!det.lensMoved) hand(x, y + 30);
        label(T('拖動放大鏡', 'Drag the magnifier'), x, y + R + 30, { size: 13.5 });
        if (!reduce) for (const p of XRAY_SPOTS) { ctx.strokeStyle = `rgba(255,229,138,${0.25 + 0.25 * Math.sin(time * 4)})`; ctx.lineWidth = 3; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.arc(p.x, p.y, 26, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      }
    }
    if (ph === 'belly' && det.flip >= 1) {
      label(det.belly === 'true' ? T('左右一樣 ✓', 'Same on both sides ✓') : T('哪一個歪一邊？', 'Which one is lopsided?'), TRUE.x, -150, { size: 14, color: '#bfeaff' });
      label(T('點一下肚子', 'Tap a belly'), KING.x, -170, { size: 14, color: '#ffd166' });
    }
    label(`⏱ ${Math.floor(det.t)}${T(' 秒', ' s')} · ${'★'.repeat(M.caseStars(det.wrong))}${'☆'.repeat(3 - M.caseStars(det.wrong))}`, -392, -284, { size: 14, color: '#ffd9a8', align: 'left' });
  }

  // ---------- 偵探任務 2：百億雪蟹去哪裡了 ----------
  const FLOOR = 112;
  const SNOWCRABS = Array.from({ length: 12 }, (_, i) => ({ x: -300 + (i % 6) * 112 + (i >= 6 ? 46 : 0), y: i < 6 ? 170 : 252, sc: i < 6 ? 0.78 : 0.92, ph: i * 1.7, gone: [1, 3, 4, 7, 8, 10].includes(i) }));
  const HOT = { temp: { x: -360, y: -80, r: 70 }, pool: { x: 60, y: FLOOR - 36, r: 70 }, energy: { x: SNOWCRABS[5].x, y: 140, r: 60 }, crowd: { x: -150, y: 215, r: 80 } };
  function setYear(y) { if (sc.year === y) return; ac(); sc.year = y; pop(y ? 520 : 700, 0.1); renderPanel(); }
  function findClue(id) {
    if (sc.phase !== 'look' || sc.clues.includes(id) || !SNOW_CLUE[id]) return;
    ac(); sc.clues.push(id); ding(); freshClue = id; setTimeout(() => { freshClue = null; }, 900);
    floatText(SNOW_CLUE[id][0], HOT[id].x, HOT[id].y - 50);
    if (sc.clues.length >= M.SNOW_CLUES.length) sc.phase = 'suspect';
    renderPanel();
  }
  function pickSuspect(id) {
    if (sc.phase !== 'suspect') return;
    ac(); sc.picked = id;
    if (M.suspect(id).ok) { sc.phase = 'solved'; solveCase('snow', sc.wrongs.length); floatText(T('破案！', 'Case solved!'), 0, -120); }
    else { if (!sc.wrongs.includes(id)) sc.wrongs.push(id); wrongOne(); }
    renderPanel();
  }
  function resetSnow() { Object.assign(sc, { phase: 'look', year: 1, clues: [], picked: null, wrongs: [], t: 0, sel: 0 }); }
  function snowCrab(c) {
    const dead = c.gone && sc.warm > 0.5, k = clamp((sc.warm - 0.5) * 2, 0, 1) * (c.gone ? 1 : 0);
    const y = c.y - 22 * c.sc;
    ctx.save(); ctx.translate(c.x, y + 6 * k * c.sc); ctx.scale(c.sc, c.sc * (1 - 0.25 * k));
    const col = dead ? '#8d9196' : '#e7894f', dark = dead ? '#55595e' : '#7d3a17', step = dead || reduce ? 0 : Math.sin(time * 4 + c.ph) * 2;
    ctx.globalAlpha = dead ? 0.75 : 1;
    for (const d of [-1, 1]) for (let k2 = 0; k2 < 4; k2++) limb([[d * (8 + k2 * 6), 2], [d * (30 + k2 * 9), dead ? 6 : -16 - k2 * 2 + (k2 % 2 ? step : -step)], [d * (40 + k2 * 11), dead ? 18 : 22]], 4.5, col, dark, false);
    for (const d of [-1, 1]) limb([[d * 14, -2], [d * 26, -14], [d * 20, -24]], 5, col, dark, false);
    ctx.fillStyle = col; ctx.strokeStyle = dark; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, 24, 16, 0, Math.PI, 0); ctx.lineTo(24, 2); ctx.quadraticCurveTo(0, 10, -24, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dead ? '#55595e' : '#151515'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * 6, -18, 3, 0, 7); ctx.fill(); }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function stepSnow(dt) {
    sc.warm += ((sc.year ? 1 : 0) - sc.warm) * Math.min(1, dt * (reduce ? 20 : 2));
    if (sc.phase !== 'solved') sc.t += dt;
  }
  function drawSnow() {
    const w = sc.warm;
    screen();
    const gr = ctx.createLinearGradient(0, sy(-300), 0, sy(300));
    gr.addColorStop(0, lerpColor('#2b8fbf', '#3d9a8e', w)); gr.addColorStop(0.55, lerpColor('#145083', '#1f5f63', w)); gr.addColorStop(1, lerpColor('#0a2645', '#123a3c', w));
    ctx.fillStyle = gr; ctx.fillRect(0, 0, cw, ch);
    world();
    ctx.fillStyle = lerpColor('#b8c8d6', '#f2c58f', w); ctx.fillRect(-2000, -2000, 4000, 1740);
    if (w > 0.02) { ctx.globalAlpha = w; ctx.fillStyle = '#ffd95a'; ctx.beginPath(); ctx.arc(300, -290, 24, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let x = -1200; x <= 1200; x += 14) ctx.lineTo(x, -260 + 2 * Math.sin(x * 0.04 + time * 2)); ctx.stroke();
    if (w < 0.98) {
      ctx.globalAlpha = 1 - w;
      for (const [x, wd] of [[-360, 120], [-190, 150], [-10, 110], [150, 170], [340, 130]]) { ctx.fillStyle = '#f4fbff'; ctx.beginPath(); ctx.roundRect(x - wd / 2, -272, wd, 22, 6); ctx.fill(); ctx.fillStyle = 'rgba(140,200,120,.75)'; ctx.fillRect(x - wd / 2 + 6, -251, wd - 12, 5); }
      const cg = ctx.createLinearGradient(0, FLOOR - 70, 0, FLOOR); cg.addColorStop(0, 'rgba(150,215,255,0)'); cg.addColorStop(1, 'rgba(150,215,255,.42)');
      ctx.fillStyle = cg; ctx.fillRect(-2000, FLOOR - 70, 4000, 70);
      ctx.globalAlpha = 1;
    }
    const mg = ctx.createLinearGradient(0, FLOOR, 0, 300); mg.addColorStop(0, '#6f6450'); mg.addColorStop(1, '#3f382c');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.moveTo(-2000, 900); for (let x = -900; x <= 900; x += 30) ctx.lineTo(x, FLOOR + 4 * Math.sin(x * 0.03)); ctx.lineTo(2000, 900); ctx.fill();
    if (w < 0.98) { ctx.globalAlpha = (1 - w) * 0.9; ctx.fillStyle = 'rgba(150,215,255,.16)'; ctx.fillRect(-2000, FLOOR, 4000, 400); ctx.globalAlpha = 1; }
    label(w < 0.5 ? T('❄️ 冷水池：低於 2°C 的海底冷水', '❄️ Cold pool: seafloor water below 2°C') : T('冷水池不見了……', 'The cold pool is gone…'), 60, FLOOR - 40, { size: 14, color: '#e2f6ff' });
    // 溫度計
    const tx = -360, top = -196, bot = 20, temp = mix(0, 3, w), fillTo = mix(bot, top, clamp((temp + 1) / 5, 0, 1));
    ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.beginPath(); ctx.roundRect(tx - 11, top - 10, 22, bot - top + 20, 11); ctx.fill(); ctx.beginPath(); ctx.arc(tx, bot + 18, 20, 0, 7); ctx.fill();
    ctx.fillStyle = lerpColor('#3fa9de', '#ff6b4a', w); ctx.beginPath(); ctx.arc(tx, bot + 18, 14, 0, 7); ctx.fill(); ctx.fillRect(tx - 5, fillTo, 10, bot + 18 - fillTo);
    label(T(`海底大約 ${Math.round(temp)}°C`, `Seafloor ~${Math.round(temp)}°C`), tx - 20, bot + 18 + Math.max(36, 24 / cam.s), { size: 13.5, align: 'left' });
    for (const c of SNOWCRABS) snowCrab(c);
    // 能量條（看一隻雪蟹）
    const ec = SNOWCRABS[5], need = M.need(temp), ex = ec.x - 30, ey = 112;
    ctx.fillStyle = 'rgba(4,16,28,.8)'; ctx.beginPath(); ctx.roundRect(ex - 2, ey - 2, 64, 12, 5); ctx.fill();
    ctx.fillStyle = need > 1.5 ? '#ff6b5a' : '#7ee081'; ctx.beginPath(); ctx.roundRect(ex, ey, 60 * (1 / need), 8, 4); ctx.fill();
    label(`⚡ ×${need.toFixed(1)}`, ec.x, ey - 14, { size: 12.5, color: need > 1.5 ? '#ffc0b5' : '#c8f7c5' });
    label(`${sc.year ? 2018 : 2017} · ${sc.year ? T('熱浪年', 'Heatwave year') : T('冷水年', 'Cold year')}`, 0, wy(40), { size: 16, color: '#fff3d6' });
    // 還沒找到的線索：放大鏡
    if (sc.phase === 'look') for (const id of M.SNOW_CLUES) if (!sc.clues.includes(id)) {
      const h = HOT[id], k = reduce ? 0.5 : 0.5 + 0.5 * Math.sin(time * 4 + h.x);
      ctx.strokeStyle = `rgba(255,229,138,${0.4 + 0.4 * k})`; ctx.lineWidth = 3; ctx.setLineDash([7, 7]); ctx.beginPath(); ctx.arc(h.x, h.y, h.r * 0.6, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      label('🔍', h.x + h.r * 0.45, h.y - h.r * 0.45, { size: 18 });
      if (sc.sel === M.SNOW_CLUES.indexOf(id) && kbdCase) { ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(h.x, h.y, h.r * 0.72, 0, 7); ctx.stroke(); }
    }
    if (sc.year && w > 0.6) label(T('灰色＝餓壞了', 'Grey = starved'), 260, 296 - 14, { size: 12.5, color: '#dfe5ea' });
    label(`⏱ ${Math.floor(sc.t)}${T(' 秒', ' s')} · ${'★'.repeat(M.caseStars(sc.wrongs.length))}${'☆'.repeat(3 - M.caseStars(sc.wrongs.length))}`, 0, wy(16), { size: 14, color: '#5a2a0a', outline: 'rgba(255,255,255,.6)' });
  }
  let kbdCase = false;

  // ---------- 版面 ----------
  function gameTalk() {
    const lv = lvNow(), s = g.s;
    if (g.stage === 'ready') return L(READY[lv.id]) + (hints[g.lv] ? T(' 綠色虛線會帶你到<b>最安全的石縫</b>。', ' The green dashed line points to the <b>safest rocks</b>.') : '');
    if (g.stage === 'win') return g.demo ? T('看到了嗎？<b>先走到石縫旁邊、綠色時才拉、一出來就躲好</b>。<b>換你試試看！</b>', 'See? <b>Walk next to the rocks first, pull only on green, hide as soon as you are out.</b> <b>Your turn!</b>') : L(WIN[lv.id]);
    if (g.stage === 'fail') {
      const key = s.result === 'eaten' ? s.by : s.result === 'starved' && lv.id === 'heat2018' ? 'starvedHeat' : s.result;
      return `${L(FAIL[key])} ${L(FIX[key])}${fresh === 'softshell' ? T(' 你拿到一張<b>紀錄卡</b>！', ' You got a <b>record card</b>!') : ''}`;
    }
    if (g.demo) return T('看隊長示範：<b>先吃飽、走到石縫旁邊再脫殼，綠色時才拉，一出來就躲好</b>。', 'Watch the Captain: <b>eat first, walk next to the rocks, pull only on green, then hide straight away</b>.');
    switch (s.stage) {
      case 'eat': return g.msgT > 0 && g.msg === 'steal' ? T('食物被<b>別的雪蟹搶走</b>了！太擠了，快一點！', 'Another crab <b>grabbed the food</b>! It is crowded, hurry!')
        : s.energy < 0.3 ? T('<b>能量快用完了！</b>快去吃東西！', '<b>Energy is running out!</b> Go and eat!')
          : T(`要長大，先<b>吃夠 ${lv.eat} 份食物</b>：拖著牠走到發光的食物上。${lv.id === 'heat2018' ? '水變暖，能量掉得好快！' : '冬天食物掉得很慢……'}`, `To grow, first <b>eat ${lv.eat} bits of food</b>: drag it onto the glowing food. ${lv.id === 'heat2018' ? 'The water is warm, so energy drops fast!' : 'In winter food falls slowly…'}`);
      case 'swell': return s.cramped ? T('石縫裡<b>太擠了</b>，殼撐不開！走到<b>旁邊的空地</b>再吸水。', 'It is <b>too cramped</b> in the rocks to split the shell! Step out to <b>open ground nearby</b>, then gulp water.')
        : s.water > 0 ? T('<b>咕嚕咕嚕！</b>喝進海水讓身體膨脹，把舊殼從背後撐開。<b>不要放開！</b>', '<b>Gulp, gulp!</b> Seawater makes the body swell and pushes the old shell open at the back. <b>Keep holding!</b>')
          : lv.preds.length ? T('殼變緊了！小撇步：先<b>走到石縫旁邊</b>（不要進去），再<b>按住 💧</b> 吸水。', 'The shell is tight! Tip: <b>walk next to the rocks</b> (not inside), then <b>hold 💧</b> to gulp water.')
            : T('殼變緊了！<b>按住 💧</b>（或按住帝王蟹），喝水把舊殼撐開。', 'The shell is tight! <b>Hold 💧</b> (or hold the crab) to gulp water and split the old shell.');
      case 'back': return g.stuckT > 0 ? T('<b>卡住了！</b>太急了，腳被舊殼夾住。慢慢來，等綠色。', '<b>Stuck!</b> Too fast, a leg caught in the old shell. Slow down and wait for green.')
        : s.stamina < 0.3 ? T('<b>力氣快用完了！</b>綠色一到就拉！', '<b>Almost out of strength!</b> Pull as soon as it turns green!')
          : T('從背後的裂縫<b>往後退</b>！八隻腳、大螯，連眼睛的殼都要抽出來。指針到<b>綠色</b>才按「拉！」', '<b>Back out</b> through the crack! Eight legs, the claws, even the eye coverings slide out. Press “Pull!” only when the needle is in the <b>green</b>.');
      case 'soft': return s.hidden ? T(`躲好了！新殼正在變硬（${Math.round(s.hard * 100)}%）。<b>忍住別出去！</b>`, `Hidden! The new shell is hardening (${Math.round(s.hard * 100)}%). <b>Stay put!</b>`)
        : s.spotted ? T('<b>被發現了！</b>快拖進石縫！', '<b>Spotted!</b> Drag it into the rocks, quick!')
          : T('出來了，還<b>吸水變大一圈</b>！可是新殼<b>軟得像果凍</b>，快<b>拖進石縫</b>躲好！', 'Out it comes and <b>swells one size bigger</b>! But the new shell is <b>as soft as jelly</b>, so <b>drag it into the rocks</b>!');
      default: return '';
    }
  }
  function caseTalk() {
    if (caseNo === 0) {
      switch (det.phase) {
        case 'count': return T(`牠叫帝王蟹，可是科學家說牠是「<b>假螃蟹</b>」！<b>點帝王蟹的腳</b>，數數看有幾隻（大螯也算）。${det.tapped.length ? `已經數了 <b>${det.tapped.length}</b> 隻。` : ''}`, `It is called a king crab, but scientists say it is a <b>fake crab</b>! <b>Tap the king crab's legs</b> to count them (claws count too).${det.tapped.length ? ` Counted <b>${det.tapped.length}</b> so far.` : ''}`);
        case 'compare': return T('帝王蟹看得到 <b>8 隻腳</b>。旁邊的真螃蟹呢？一起數……', 'The king crab shows <b>8 legs</b>. What about the true crab next to it? Count along…');
        case 'xray': return det.found ? T('找到了！第 5 對腳<b>小小的，藏在殼裡的鰓旁邊</b>，像牙刷一樣幫鰓刷乾淨。下一個線索要<b>翻過來</b>看！', 'Found them! The 5th pair is <b>tiny and tucked inside the shell next to the gills</b>, brushing them clean like toothbrushes. For the next clue, <b>flip them over</b>!')
          : T('真螃蟹有 <b>10 隻腳</b>，帝王蟹少了 2 隻！<b>拖動放大鏡</b>，照照帝王蟹殼的<b>後面兩側</b>。', 'The true crab has <b>10 legs</b>, the king crab is missing 2! <b>Drag the magnifier</b> over the <b>back sides</b> of the king crab\'s shell.');
        case 'belly': return det.flip < 1 ? T('翻過來……', 'Flipping over…') : det.belly === 'true' ? T('<b>猜錯了，少一顆星！</b>這個肚子左右一樣，是真螃蟹的。看看另一隻！', '<b>Wrong, one star lost!</b> This belly is the same on both sides: a true crab. Look at the other one!') : T('翻過來了！哪一隻的<b>肚子歪一邊</b>？點點看。<b>猜錯會少一顆星喔！</b>', 'Flipped! Whose <b>belly is lopsided</b>? Tap it. <b>A wrong guess costs a star!</b>');
        case 'quiz': return det.quiz && !M.relative(det.quiz).ok ? `${T('<b>少一顆星！</b>', '<b>One star lost!</b>')} ${L(REL[det.quiz][2])}` : T('三個線索都到手了：<b>8 隻腳、藏起來的小腳、歪一邊的肚子</b>。帝王蟹其實是誰的親戚？', 'All three clues found: <b>8 legs, hidden tiny legs, a lopsided belly</b>. Whose cousin is the king crab really?');
        default: return T('破案！帝王蟹是<b>寄居蟹的親戚</b>。很久以前，牠的祖先背著螺殼過日子，肚子捲成一邊；後來不背殼了，身體變得像螃蟹，可是<b>歪肚子留了下來</b>。', 'Case solved! The king crab is a <b>cousin of hermit crabs</b>. Long ago its ancestors lived in snail shells with their bellies curled to one side. Later they gave up the shell and grew a crab shape, but <b>the lopsided belly stayed</b>.');
      }
    }
    if (sc.phase === 'look') return T(`白令海 2018 到 2021 年，大約有<b>一百億隻雪蟹</b>不見了！<b>點畫面上的 🔍</b> 找線索（已經找到 ${sc.clues.length} / 4），也可以切換 <b>2017 和 2018</b> 比一比。`, `Between 2018 and 2021 about <b>ten billion snow crabs</b> vanished from the Bering Sea! <b>Tap the 🔍 marks</b> to find clues (${sc.clues.length} / 4 found), and switch between <b>2017 and 2018</b> to compare.`);
    if (sc.phase === 'suspect') return sc.picked && !M.suspect(sc.picked).ok ? `${T('<b>少一顆星！</b>', '<b>One star lost!</b>')} ${L(SUS[sc.picked][2])}` : T('線索都找齊了！四個嫌疑犯裡，誰是<b>主要原因</b>？<b>猜錯會少一顆星。</b>', 'All the clues are in! Of the four suspects, which is the <b>main cause</b>? <b>A wrong guess costs a star.</b>');
    return T('破案！<b>海水變暖</b>，冷水池不見了，雪蟹需要的能量變兩倍，又擠在一起搶食物，研究推估牠們大量<b>餓死</b>。2022 年阿拉斯加<b>第一次取消</b>雪蟹捕撈季。', 'Case solved! <b>The water warmed</b>, the cold pool vanished, crabs needed twice the energy and were crowded together for food, and researchers estimate huge numbers <b>starved</b>. In 2022 Alaska <b>cancelled</b> the snow crab season for the first time.');
  }
  const starStr = (n) => `${'★'.repeat(n)}${'☆'.repeat(3 - n)}`;
  function dexHtml() {
    return `<div class="dex"><h3>${T('海底紀錄卡', 'Seafloor record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${fresh === r.id ? ' fresh' : ''}${g.showRec === r.id ? ' on' : ''}" aria-pressed="${g.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.tag)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${g.showRec ? `<p class="fact">${REC[g.showRec].ico} ${records.includes(g.showRec) ? L(REC[g.showRec].text) : T(`還沒拿到。${L(REC[g.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[g.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const talkBox = (html) => `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${html}</p></div>`;
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    let body = '';
    if (tab === 'molt') {
      const lv = lvNow(), top = unlockedLevel(), st = g.stage, s = g.s;
      const steps = STEPS.filter(([id]) => id !== 'eat' || lv.eat);
      const cur = steps.findIndex(([id]) => id === s.stage);
      let ctl = '';
      if (st === 'ready') ctl = `<button class="cta" id="go" type="button">🦀 ${T('開始脫殼！', 'Start molting!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>`;
      if (st === 'play') {
        if (s.stage === 'swell') ctl = `<button class="cta hold big" id="hold" type="button" ${g.demo ? 'disabled' : ''}>💧 ${T('按住吸水', 'Hold to gulp water')}</button>`;
        else if (s.stage === 'back') ctl = `<button class="cta pull big" id="pull" type="button" ${g.demo ? 'disabled' : ''}>🔙 ${T('拉！', 'Pull!')} <small>${s.pull} / ${M.PULLS}</small></button>`;
        else ctl = `<p class="hintline">👆 ${s.stage === 'eat' ? T('拖著（或點）海底，牠就走過去吃', 'Drag (or tap) the seafloor and your crab walks there') : T('拖著牠到<b>有綠圈的石縫</b>', 'Drag it to the <b>rocks with the green ring</b>')}</p>`;
        if (!g.demo) ctl += `<p class="keys">${T('鍵盤：方向鍵走路、空白鍵吸水／拉', 'Keyboard: arrow keys to walk, Space to gulp / pull')}</p>`;
      }
      if (st === 'win') {
        const n = g.demo ? 0 : g.earned;
        ctl = `${g.demo ? '' : `<div class="result win"><div class="head"><span class="big stars">${starStr(n)}</span><h3>${T('新殼變硬了！', 'Shell hardened!')}<small>${T(`⏱ ${g.s.t.toFixed(1)} 秒`, `⏱ ${g.s.t.toFixed(1)} s`)} · ${g.s.stuck ? T(`卡住 ${g.s.stuck} 次`, `stuck ${g.s.stuck}×`) : T('一次都沒卡住', 'never stuck')}</small></h3></div></div>`}
          ${g.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : g.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[g.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[g.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次拿更多星', 'Play again for more stars')}</button>`
      : `<button class="cta next" id="tocase" type="button">${T('下一步：偵探任務 →', 'Next: detective cases →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}`;
      }
      if (st === 'fail') ctl = `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${!g.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}`;
      const chips = `<ol class="chips" aria-label="${T('脫殼的步驟', 'Molting steps')}">${steps.map(([id, ico, name], i) => `<li class="${st === 'win' || (st === 'play' && i < cur) ? 'done' : st === 'play' && i === cur ? 'now' : ''}"><span>${st === 'win' || (st === 'play' && i < cur) ? '✓' : ico}</span>${L(name)}</li>`).join('')}</ol>`;
      const levels = `<div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${g.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><i>${best[i] ? starStr(best[i]) : ''}</i></button>`).join('')}</div>`;
      body = `${talkBox(gameTalk())}${ctl}${chips}${levels}`;
    } else {
      const caseBtns = `<div class="levels two" role="group" aria-label="${T('案件', 'Cases')}">${[['fake', '🦀', T('案件 1：假螃蟹', 'Case 1: fake crab')], ['snow', '❄️', T('案件 2：消失的雪蟹', 'Case 2: missing snow crabs')]].map(([id, ico, name], i) => `<button type="button" data-case="${i}" class="${cases[id] ? 'got' : ''}" aria-pressed="${caseNo === i}"><span class="big">${ico}</span><span>${name}</span><i>${cases[id] ? starStr(cases[id]) : ''}</i></button>`).join('')}</div>`;
      let act = '';
      if (caseNo === 0) {
        const ph = det.phase;
        const clues = `<div class="clues">${M.CLUES.map((id) => `<div class="clue ${det.clues.includes(id) ? 'got' : ''}${freshClue === id ? ' fresh' : ''}"><span class="big">${det.clues.includes(id) ? CLUE_TXT[id][0] : '❓'}</span><span>${det.clues.includes(id) ? L(CLUE_TXT[id][1]) : T('線索', 'Clue')}</span></div>`).join('')}</div>`;
        if (ph === 'xray') act = det.found ? `<button class="cta" id="flip" type="button">🔄 ${T('翻過來看肚子', 'Flip them over')}</button>` : `<button class="ghost" id="lens-help" type="button">🔦 ${T('幫我照一下', 'Show me')}</button>`;
        if (ph === 'belly') act = `<div class="choice two">${[['true', '🔵', T('左邊：真螃蟹的肚子', 'Left: true crab belly')], ['king', '🔴', T('右邊：帝王蟹的肚子', 'Right: king crab belly')]].map(([id, ico, txt]) => `<button type="button" id="belly-${id}" data-belly="${id}" class="${det.belly === id && id !== 'king' ? 'no' : ''}" ${det.flip < 1 ? 'disabled' : ''}><span class="big">${ico}</span>${txt}</button>`).join('')}</div>`;
        if (ph === 'quiz') act = `<div class="choice">${M.RELATIVES.map((r) => `<button type="button" id="rel-${r.id}" data-rel="${r.id}" class="${det.quiz === r.id ? 'no' : ''}"><span class="big">${REL[r.id][0]}</span>${L(REL[r.id][1])}</button>`).join('')}</div>`;
        if (ph === 'family') act = `<div class="result win"><div class="head"><span class="big stars">${starStr(M.caseStars(det.wrong))}</span><h3>${T('案件 1 破案！', 'Case 1 solved!')}<small>⏱ ${Math.floor(det.t)}${T(' 秒', ' s')} · ${det.wrong ? T(`猜錯 ${det.wrong} 次`, `${det.wrong} wrong`) : T('一次都沒猜錯', 'no wrong guesses')}</small></h3></div></div>
          <button class="cta next" id="to-snow" type="button">${T('下一案：消失的雪蟹 →', 'Next case: the missing snow crabs →')}</button><button class="ghost" id="fake-again" type="button">⟲ ${T('重新辦一次', 'Investigate again')}</button>`;
        act += clues;
      } else {
        const yr = `<div class="choice two years">${[0, 1].map((y) => `<button type="button" id="year-${y}" data-year="${y}" aria-pressed="${sc.year === y}"><span class="big">${y ? '🔥' : '❄️'}</span>${y ? T('2018 熱浪年', '2018 heatwave') : T('2017 冷水年', '2017 cold year')}</button>`).join('')}</div>`;
        const board = `<div class="clueboard"><h3>${T('🔎 線索板', '🔎 Clue board')} <small>${sc.clues.length} / 4</small></h3>${M.SNOW_CLUES.map((id) => `<p class="${sc.clues.includes(id) ? '' : 'locked'}${freshClue === id ? ' fresh' : ''}"><span>${sc.clues.includes(id) ? SNOW_CLUE[id][0] : '❓'}</span>${sc.clues.includes(id) ? L(SNOW_CLUE[id][1]) : T('還沒找到', 'Not found yet')}</p>`).join('')}</div>`;
        if (sc.phase === 'look') act = `${yr}${board}<button class="ghost" id="clue-help" type="button">🔦 ${T('幫我找一個', 'Find one for me')}</button>`;
        if (sc.phase === 'suspect') act = `${board}<div class="choice two">${M.SUSPECTS.map((x) => `<button type="button" id="sus-${x.id}" data-sus="${x.id}" class="${sc.wrongs.includes(x.id) ? 'no' : ''}"><span class="big">${SUS[x.id][0]}</span>${L(SUS[x.id][1])}</button>`).join('')}</div>`;
        if (sc.phase === 'solved') act = `<div class="result win"><div class="head"><span class="big stars">${starStr(M.caseStars(sc.wrongs.length))}</span><h3>${T('主要原因：海水變暖，雪蟹餓壞了', 'Main cause: warm water, starving crabs')}<small>⏱ ${Math.floor(sc.t)}${T(' 秒', ' s')}</small></h3></div>
          <p class="real">🚢 ${T('白令海的捕蟹人在冰冷的大浪裡工作，甲板上的蟹籠結冰會讓船變重、容易翻，是世界上很危險的工作之一。', 'Bering Sea crab crews work in icy, giant waves. Ice on the crab pots stacked on deck can make a boat top-heavy and roll it over, so it is one of the most dangerous jobs in the world.')}</p></div>
          ${yr}<button class="ghost" id="snow-again" type="button">⟲ ${T('重新辦一次', 'Investigate again')}</button>`;
      }
      body = `${caseBtns}${talkBox(caseTalk())}${act}`;
    }
    panel.innerHTML = body + dexHtml();
    const on = (id, fn) => { const el = $(`#${id}`); if (el) el.onclick = fn; };
    on('go', () => startRound()); on('retry', retry); on('demo', demo);
    on('nextlv', () => selectLevel(g.lv + 1)); on('tocase', () => setTab('case'));
    on('pull', tap);
    bindHold($('#hold'), (v) => { g.held.hold = v; });
    panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
    panel.querySelectorAll('[data-case]').forEach((b) => { b.onclick = () => { ac(); caseNo = +b.dataset.case; pop(560, 0.1); renderPanel(); }; });
    panel.querySelectorAll('[data-belly]').forEach((b) => { b.onclick = () => pickBelly(b.dataset.belly); });
    panel.querySelectorAll('[data-rel]').forEach((b) => { b.onclick = () => answer(b.dataset.rel); });
    panel.querySelectorAll('[data-sus]').forEach((b) => { b.onclick = () => pickSuspect(b.dataset.sus); });
    panel.querySelectorAll('[data-year]').forEach((b) => { b.onclick = () => setYear(+b.dataset.year); });
    on('flip', flipOver); on('lens-help', () => { ac(); const p = XRAY_SPOTS[1]; lensTo(p.x, p.y); });
    on('to-snow', () => { caseNo = 1; pop(600, 0.1); renderPanel(); });
    on('fake-again', () => { resetDet(); renderPanel(); });
    on('snow-again', () => { resetSnow(); renderPanel(); });
    on('clue-help', () => { const id = M.SNOW_CLUES.find((k) => !sc.clues.includes(k)); if (id) findClue(id); });
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { g.showRec = g.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    if (canvas) canvas.style.touchAction = tab === 'molt' ? (g.stage === 'play' ? 'none' : 'manipulation') : det.phase === 'xray' && !det.found && caseNo === 0 ? 'none' : 'manipulation';
    liveKey = ''; updateLive();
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
  let liveKey = '';
  function updateLive() {
    if (tab === 'molt' && $('#talk')) {
      const s = g.s, talk = gameTalk(), inWin = g.stage === 'play' && s.stage === 'back' && M.inWindow(s);
      const key = `${talk}|${inWin}|${s.pull}|${lang}`; if (key === liveKey) return; liveKey = key;
      if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
      const pb = $('#pull'); if (pb) { pb.classList.toggle('alert', inWin); const sm = pb.querySelector('small'); if (sm) sm.textContent = `${s.pull} / ${M.PULLS}`; }
      canvas?.setAttribute('aria-label', T(`海底的圖。${L(LEVEL_TEXT[lvNow().id].name)}：帝王蟹${s.stage === 'soft' ? '剛脫完殼，新殼軟軟的' : ''}${s.hidden ? '，躲在石縫裡' : ''}。可以拖著牠走，或用方向鍵和空白鍵。`, `Seafloor picture. ${L(LEVEL_TEXT[lvNow().id].name)}: the crab${s.stage === 'soft' ? ' has just molted and is soft' : ''}${s.hidden ? ', hidden in the rocks' : ''}. Drag it, or use the arrow keys and Space.`));
    } else if (tab === 'case' && canvas && !liveKey) {
      liveKey = 'case';
      canvas.setAttribute('aria-label', caseNo === 0 ? T('海底的圖：帝王蟹和真螃蟹。點帝王蟹的腳來數，或按 Enter。', 'Seafloor picture of a king crab and a true crab. Tap the king crab\'s legs to count them, or press Enter.') : T('白令海海底的剖面圖。點 🔍 找線索，或用左右鍵選、Enter 查看。', 'Cross-section of the Bering Sea floor. Tap the 🔍 marks, or use the arrow keys and Enter.'));
    }
  }
  function setTab(next) {
    if (tab === next) return;
    if (g.stage === 'play') resetRound();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0; fresh = null;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  // ---------- 手指和鍵盤 ----------
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - cam.ox) / cam.s, (e.clientY - r.top - cam.oy) / cam.s]; };
  function nearestLeg(p) {
    let bestI = -1, bd = Infinity;
    KLEGS.forEach((l, i) => { const pts = l.pts.map(([x, y]) => [KING.x + x * KING.s, KING.y + y * KING.s]); for (let k = 0; k < pts.length - 1; k++) { const d = segDist(p, pts[k], pts[k + 1]); if (d < bd) { bd = d; bestI = i; } } });
    return bd < Math.max(24, 26 / cam.s) ? bestI : -1;
  }
  function onDown(e) {
    const p = toWorld(e);
    if (tab === 'molt') {
      if (g.stage === 'ready') { startRound(); return; }
      if (g.stage !== 'play' || g.demo) return;
      ac(); const s = g.s;
      try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      if (s.stage === 'back') { tap(); return; }
      if (s.stage === 'swell' && Math.hypot(p[0] - s.x, p[1] - s.y) < 60 * s.size) { g.held.crab = true; return; }
      dragging = true; g.target = { x: p[0], y: p[1] };
      return;
    }
    if (caseNo === 0) {
      const ph = det.phase;
      if (ph === 'count') { const i = nearestLeg(p); if (i >= 0) { if (det.tapped.includes(i)) tone('sine', 400, 380, 0.08, 0.06); else tapLeg(i); } }
      else if (ph === 'xray' && !det.found) { ac(); drag = { lens: true }; canvas.setPointerCapture?.(e.pointerId); lensTo(p[0], p[1]); }
      else if (ph === 'belly') { if (Math.hypot(p[0] - KING.x, p[1] - KING.y) < 120) pickBelly('king'); else if (Math.hypot(p[0] - TRUE.x, p[1] - TRUE.y) < 110) pickBelly('true'); }
    } else if (sc.phase === 'look') {
      kbdCase = false;
      const id = M.SNOW_CLUES.find((k) => !sc.clues.includes(k) && Math.hypot(p[0] - HOT[k].x, p[1] - HOT[k].y) < Math.max(HOT[k].r, 40 / cam.s));
      if (id) findClue(id);
    }
  }
  function onMove(e) {
    if (drag && drag.lens) lensTo(...toWorld(e));
    if (dragging && tab === 'molt' && g.stage === 'play') { const p = toWorld(e); g.target = { x: p[0], y: p[1] }; }
  }
  function onUp() { drag = null; dragging = false; g.held.crab = false; }
  function caseKey(e) {
    const k = e.key;
    if (caseNo === 0) {
      if (k !== 'Enter' && k !== ' ') return;
      e.preventDefault();
      if (det.phase === 'count') tapLeg(KLEGS.findIndex((_, i) => !det.tapped.includes(i)));
      else if (det.phase === 'xray') { const p = XRAY_SPOTS[1]; lensTo(p.x, p.y); }
    } else if (sc.phase === 'look') {
      const left = M.SNOW_CLUES.filter((id) => !sc.clues.includes(id)); if (!left.length) return;
      if (k === 'ArrowRight' || k === 'ArrowLeft') { e.preventDefault(); kbdCase = true; sc.sel = (sc.sel + (k === 'ArrowRight' ? 1 : 3)) % 4; }
      else if (k === 'Enter' || k === ' ') { e.preventDefault(); kbdCase = true; const id = M.SNOW_CLUES[sc.sel]; if (sc.clues.includes(id)) findClue(left[0]); else findClue(id); }
    }
  }
  const DIRS = { ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0], ArrowRight: [1, 0], d: [1, 0], D: [1, 0], ArrowUp: [0, -1], w: [0, -1], W: [0, -1], ArrowDown: [0, 1], s: [0, 1], S: [0, 1] };
  const down = new Set();
  function keyDirs() { let dx = 0, dy = 0; for (const k of down) { const d = DIRS[k]; if (d) { dx += d[0]; dy += d[1]; } } g.keys.dx = clamp(dx, -1, 1); g.keys.dy = clamp(dy, -1, 1); }
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (tab === 'case') { if (t === canvas) caseKey(e); return; }
    const onBody = t === document.body || t === canvas;
    if (g.stage === 'play' && !g.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], #hold, #pull')) return;
      if (DIRS[e.key]) { down.add(e.key); keyDirs(); e.preventDefault(); }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (g.s.stage === 'back') { if (!e.repeat) tap(); } else g.keys.hold = true; }
    } else if (g.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startRound(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (DIRS[e.key]) { down.delete(e.key); keyDirs(); } if (e.key === ' ' || e.key === 'Enter') g.keys.hold = false; });
  window.addEventListener('blur', () => { down.clear(); g.keys = { dx: 0, dy: 0, hold: false }; g.held = { hold: false, crab: false }; dragging = false; });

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
          <p class="eyebrow">🎧 C.35–C.36 · ${T('深海霸主帝王蟹', 'King crab, ruler of the cold sea')}</p>
          <h1>${T('帝王蟹偵探：<em>假螃蟹</em>與消失的雪蟹', 'King crab detectives: the <em>fake crab</em> and the missing snow crabs')}</h1>
          <p class="sub">${T('帝王蟹長大，盔甲卻不會跟著長大，只好整套脫掉！幫牠吸水撐殼、從裂縫退出來，再趁新殼軟軟的時候躲過章魚和鱈魚。', 'A king crab grows, but its armour does not, so the whole suit has to come off! Help it swell, back out through the crack, and dodge octopuses and cod while its new shell is soft.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="molt" aria-selected="${tab === 'molt'}"><span class="n">1</span><span class="t">🦀 ${T('脫殼求生', 'Molt and survive')}<small>${T('吸水、退出來、快躲好！', 'Swell, back out, hide!')}</small></span></button>
          <button type="button" role="tab" data-tab="case" aria-selected="${tab === 'case'}"><span class="n">2</span><span class="t">🔍 ${T('偵探任務', 'Detective cases')}<small>${T('假螃蟹和消失的雪蟹', 'Fake crab, missing snow crabs')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('海底', 'Seafloor')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('帝王蟹的三個祕密', 'Three king crab secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🦀</div><h3>${T('長大要脫掉整套盔甲', 'Growing means shedding armour')}</h3><p>${T('硬殼不會長大。帝王蟹先在舊殼底下長好軟軟的新殼，再吸海水讓身體膨脹，把舊殼從背後撐開、退出來。新殼要好幾天才變硬，這段時間最容易被吃掉。', 'A hard shell cannot grow. The king crab first forms a soft new shell under the old one, then gulps seawater to swell, splits the old shell at the back and backs out. The new shell takes days to harden, and that is when it is most likely to be eaten.')}</p></article>
            <article><div class="ico">🐚</div><h3>${T('牠是寄居蟹的親戚', 'A cousin of hermit crabs')}</h3><p>${T('帝王蟹只看得到 8 隻腳，肚子還歪一邊。1992 年科學家比對基因，發現牠是從寄居蟹演化來的；牠的血靠含<b>銅</b>的血藍素運送氧氣，帶著氧氣時是淡藍色。', 'A king crab shows only 8 legs and its belly is lopsided. In 1992 scientists compared genes and found it evolved from hermit crabs. Its blood carries oxygen with copper-based hemocyanin, which looks pale blue when it carries oxygen.')}</p></article>
            <article><div class="ico">🌡️</div><h3>${T('雪蟹愛冰水', 'Snow crabs love icy water')}</h3><p>${T('雪蟹喜歡海底低於 2°C 的冷水池。2018、2019 年白令海變暖，冷水池幾乎不見，2018 到 2021 年大約一百億隻雪蟹消失；2022 年阿拉斯加第一次取消雪蟹捕撈季。', 'Snow crabs like the seafloor cold pool, below 2°C. In 2018 and 2019 the Bering Sea warmed and the cold pool almost vanished. About ten billion snow crabs disappeared between 2018 and 2021, and in 2022 Alaska cancelled the snow crab season for the first time.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}–C.36｜${T('深海霸主帝王蟹（上）（下）', 'King crab, ruler of the deep (parts 1 and 2)')}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》的兩集：上集講披著鎧甲的「假螃蟹」、八隻腳和脫殼大冒險；下集講白令海的捕蟹人，和百億雪蟹消失之謎。', 'This experiment game goes with two episodes of Science Good Listen: part 1 is about the armoured "fake crab", its eight legs and its big molt; part 2 is about Bering Sea crab crews and the mystery of ten billion missing snow crabs.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的深海島聽上集', 'Listen to part 1 on Deep Sea Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/c36/">${T('聽下集', 'Listen to part 2')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d');
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = onDown; canvas.onpointermove = onMove;
    canvas.onpointerup = canvas.onpointercancel = onUp;
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'molt') { stepGame(dt); drawGame(); }
      else { stepDetect(dt); stepSnow(dt); if (caseNo === 0) drawDetect(); else drawSnow(); drawParts(); stepParts(dt); updateLive(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  { const c = cleared(); if (c.length) { g.lv = unlockedLevel(); g.s = M.start(g.lv); } }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__kingcrab = {
      g, det, sc, M, setTab, startRound, retry, demo, tap, selectLevel, tapLeg, lensTo, flipOver, pickBelly, answer, findClue, setYear, pickSuspect, resetDet, resetSnow,
      XRAY_SPOTS, KING, HOT, get records() { return records; }, get best() { return best; }, get cases() { return cases; }, get cam() { return cam; },
      setCase(i) { caseNo = i; renderPanel(); }, hold(v) { g.held.hold = !!v; }, moveTo(x, y) { g.target = { x, y }; },
      /** 測試用：用隊長的玩法自動玩完這一關（不算示範，會存星星）。 */
      play(i) { if (i !== undefined) g.lv = i; resetRound(); startRound(); g.auto = true; },
    };
  }
})();
