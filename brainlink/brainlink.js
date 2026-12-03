'use strict';
// 大腦接線員——把訊號從「看到」送到「想起來」，常走的路變成高速公路，繞過斑塊和糾結（記憶接線員），
// 再調小小 AI 的連線粗細（權重），讓它分對水果、找出斷掉的線（教小小 AI）。規則和數字來自 brainlink-model.js。
(() => {
  const C = window.CONFIG, M = window.BrainlinkModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'link';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    first: { ico: '🎂', name: ['第一次想起來', 'The first memory'], short: ['想起來', 'Remember'] },
    practice: { ico: '🛣️', name: ['練出高速公路', 'Build a highway'], short: ['高速公路', 'Highway'] },
    plaque: { ico: '🟡', name: ['斑塊和糾結', 'Plaques and tangles'], short: ['斑塊', 'Plaques'] },
    rescue: { ico: '🚑', name: ['記憶大救援', 'Memory rescue'], short: ['大救援', 'Rescue'] },
  };
  const CUE_NAME = [['蛋糕', 'cake'], ['小狗', 'puppy'], ['音樂', 'music']];
  const MEM_NAME = [['生日派對', 'the birthday party'], ['去公園散步', 'the walk in the park'], ['一起跳舞', 'dancing together']];
  const READY = {
    first: ['眼睛看到<b>蛋糕</b>，大腦要把訊號一站一站送到「<b>生日派對</b>」的記憶！<b>用手指從發亮的 🎂 畫到 🎉</b>，經過中間的神經元。<b>粗的路</b>跑得快，太細的路訊號會熄掉。', 'Your eyes see <b>cake</b>, and the brain has to pass a signal, stop by stop, to the memory of the <b>birthday party</b>! <b>Draw with your finger from the glowing 🎂 to 🎉</b>, through the neurons in between. <b>Thick paths</b> are fast; on paths that are too thin the signal fades out.'],
    practice: ['這次有<b>兩個記憶</b>要顧！走過的路會<b>變粗、變快</b>，練成高速公路；<b>不用的路</b>會慢慢變細。', 'This time there are <b>two memories</b> to look after! Paths you use get <b>thicker and faster</b> and become highways, and <b>paths you stop using</b> slowly get thinner.'],
    plaque: ['大腦裡開始長出<b>斑塊</b>（黃黃黏黏的一團）和<b>糾結</b>（打結的線團），會把路擋住！看到了就<b>繞路</b>——新的路多走幾次就會變粗。', 'Things are starting to grow in this brain: <b>plaques</b> (sticky yellow lumps) and <b>tangles</b> (knotted balls of thread) that block the way! When you see one, <b>find a way around</b>. A new path gets thicker every time you use it.'],
    rescue: ['最後一關：<b>記憶大救援</b>！三個記憶要顧，斑塊和糾結會<b>越長越多</b>，常走的路最容易被擋住。想起 <b>8 次</b>就過關！', 'Last level: <b>memory rescue</b>! Three memories to look after, and the plaques and tangles <b>keep growing</b>, often right on your favourite paths. Remember <b>8 times</b> to win!'],
  };
  const OOPS = {
    fizzle: ['訊號<b>在半路熄掉了</b>！這條路太細、太長。走<b>粗一點、近一點</b>的路；剛剛走過的地方已經變粗一點了，再試一次也可以。', 'The signal <b>faded out halfway</b>! That path is too thin and too long. Take a <b>thicker, shorter</b> path. The part it travelled is already a bit thicker, so trying again works too.'],
    plaque: ['撞到<b>斑塊</b>了！黃黃的斑塊卡在神經元之間，訊號過不去。<b>換一條路</b>！', 'It hit a <b>plaque</b>! The sticky yellow lump sits between the neurons and the signal cannot get past. <b>Take another path</b>!'],
    tangle: ['這個神經元裡面<b>打結了</b>，訊號傳不出去。<b>繞過它</b>！', 'This neuron is <b>tangled up inside</b> and cannot pass the signal on. <b>Go around it</b>!'],
    wrong: ['想到別的事了！要接到<b>發亮的那個</b>記憶。', 'That is a different memory! Connect to the one that is <b>glowing</b>.'],
    timeout: ['啊……<b>想不起來</b>，時間到了。下一次快一點，走粗的路！', 'Oh no… <b>could not remember</b> in time. Next time be quicker and take a thick path!'],
  };
  const LOSE_FIX = {
    fizzle: ['改進：訊號一直熄掉，代表路太細。<b>挑亮亮的粗路</b>，或同一條路多練幾次讓它變粗。', 'Fix: the signal kept fading because the paths were too thin. <b>Pick the bright thick paths</b>, or practise one path until it gets thicker.'],
    plaque: ['改進：看到<b>黃色斑塊</b>就不要走那段路，<b>從旁邊的神經元繞過去</b>。', 'Fix: when you see a <b>yellow plaque</b>, avoid that part and <b>go around through a neighbouring neuron</b>.'],
    tangle: ['改進：<b>打結的神經元</b>傳不出訊號，畫的時候繞過它。', 'Fix: a <b>tangled neuron</b> cannot pass a signal on, so draw around it.'],
    wrong: ['改進：要接到<b>一閃一閃的那個記憶</b>。', 'Fix: connect to the memory that is <b>flashing</b>.'],
    timeout: ['改進：<b>看到發亮的圖就馬上畫</b>，走粗的路，訊號跑得比較快。', 'Fix: <b>start drawing as soon as a picture lights up</b>, and use thick paths so the signal is quicker.'],
  };
  const WIN = {
    first: ['<b>想起來了！</b>看到了嗎？每走一次，那條路就<b>變粗一點</b>。科學家說：<b>一起用的連結會變強</b>，這叫「突觸可塑性」。', '<b>You remembered!</b> Did you see? Every time a signal used the path it got <b>a bit thicker</b>. Scientists say <b>connections that are used together get stronger</b>. This is called synaptic plasticity.'],
    practice: ['你練出了<b>高速公路</b>！常練習的事會變得又快又自然，就像學會騎腳踏車；很久不用的路，會慢慢變細。', 'You built a <b>highway</b>! Things you practise become fast and easy, like riding a bike, and paths you stop using slowly get thinner.'],
    plaque: ['<b>你繞過了斑塊和糾結！</b>阿茲海默症就是大腦裡出現這些東西，讓神經元之間的<b>訊息傳不過去</b>，所以有些爺爺奶奶會忘記事情。', '<b>You got around the plaques and tangles!</b> In Alzheimer’s disease these things build up in the brain and <b>messages between neurons stop getting through</b>. That is why some grandmas and grandpas forget things.'],
    rescue: ['<b>記憶救援成功！</b>可是真的阿茲海默症沒辦法這樣繞一繞就好。所以科學家正在用 <b>AI</b> 研究大腦，想找出更早發現、更好幫忙的方法。', '<b>Memory rescued!</b> Real Alzheimer’s disease cannot be fixed just by going around, though. That is why scientists are using <b>AI</b> to study the brain, looking for ways to spot it earlier and help better.'],
  };
  const REC = {
    alz: { ico: '🔬', name: ['阿茲海默醫師的發現', 'Dr Alzheimer’s discovery'], text: ['1906 年，德國的阿茲海默醫師報告：一位越來越會忘記事情的病人，大腦在顯微鏡下有<b>兩種奇怪的東西</b>——就是現在說的斑塊和糾結。這種病後來就用他的名字命名。', 'In 1906 the German doctor Alois Alzheimer reported that the brain of a patient who had become more and more forgetful showed <b>two strange things</b> under the microscope: what we now call plaques and tangles. The disease was later named after him.'], how: ['想不起來一次', 'Forget once'] },
    hebb: { ico: '🛣️', name: ['赫布的想法', 'Hebb’s idea'], text: ['1949 年，加拿大科學家赫布寫書提出：兩個神經元<b>常常一起工作，它們之間的連結就會變強</b>。這就是「常走的路變高速公路」。', 'In 1949 the Canadian scientist Donald Hebb wrote that when two neurons <b>often work together, the connection between them gets stronger</b>. That is the idea behind “the path you use becomes a highway”.'], how: ['過第 2 關', 'Clear level 2'] },
    perceptron: { ico: '🤖', name: ['感知器', 'The Perceptron'], text: ['1958 年，美國康乃爾大學的羅森布拉特展示「感知器」：一台模仿神經元的機器，每條連線有一個<b>權重</b>，看越多例子就自己調整，學會分辨東西。', 'In 1958 Frank Rosenblatt of Cornell showed off the Perceptron, a machine that copied neurons. Every connection had a <b>weight</b> that it adjusted by itself as it saw more examples, so it learned to tell things apart.'], how: ['教會小小 AI 三種水果', 'Teach the tiny AI three fruits'] },
    nobel: { ico: '🏅', name: ['AI 得到諾貝爾獎', 'A Nobel Prize for AI'], text: ['2024 年，霍普菲爾德和辛頓因為<b>類神經網路</b>的研究得到諾貝爾物理獎。現在，科學家也用這類 AI 分析腦部影像和資料，研究阿茲海默症。', 'In 2024 John Hopfield and Geoffrey Hinton won the Nobel Prize in Physics for work on <b>artificial neural networks</b>. Today scientists also use this kind of AI to study brain scans and data about Alzheimer’s disease.'], how: ['過第 4 關', 'Clear level 4'] },
  };
  // 教小小 AI
  const FEAT = { red: { ico: '🔴', name: ['紅色', 'red'] }, yellow: { ico: '🟡', name: ['黃色', 'yellow'] }, round: { ico: '⚪', name: ['圓圓的', 'round'] }, long: { ico: '📏', name: ['長長的', 'long'] } };
  const FRUIT = { apple: { ico: '🍎', name: ['蘋果', 'apple'] }, banana: { ico: '🍌', name: ['香蕉', 'banana'] }, lemon: { ico: '🍋', name: ['檸檬', 'lemon'] } };
  const MISSION_TEXT = [
    { name: ['分蘋果和香蕉', 'Apple or banana'], intro: ['小小 AI 有兩個「眼睛」：🔴 看紅色、🟡 看黃色。<b>點連線讓它變粗</b>，越粗代表越重要，這個粗細叫做<b>權重</b>。接好了就按「🧪 考考它」！', 'The tiny AI has two “eyes”: 🔴 sees red and 🟡 sees yellow. <b>Tap a line to make it thicker</b>. The thicker it is, the more it counts: this is called a <b>weight</b>. Then press “🧪 Test it”!'] },
    { name: ['加上檸檬', 'Add a lemon'], intro: ['來了一顆 🍋！檸檬也是<b>黃色</b>的，只看顏色會跟香蕉搞混。小小 AI 多了兩個眼睛：⚪ 圓圓的、📏 長長的。每種水果要接哪幾條線？', 'Here comes a 🍋! A lemon is <b>yellow</b> too, so colour alone mixes it up with the banana. The tiny AI now has two more eyes: ⚪ round and 📏 long. Which lines should each fruit get?'] },
    { name: ['修好斷掉的線', 'Fix the broken lines'], intro: ['這個小小 AI 本來教好了，可是<b>有線斷掉了</b>（權重變成 0）。先<b>考考它</b>，看它把什麼認錯，再找出斷掉的線接回去！', 'This tiny AI was already trained, but <b>some lines have broken</b> (their weight is now 0). <b>Test it</b> first, see what it gets wrong, then find the broken lines and reconnect them!'] },
  ];

  // ---------- 狀態 ----------
  let records = load('kidsci-brainlink-records', []).filter((k) => REC[k]);
  let cleared = load('kidsci-brainlink-levels', []).filter((i) => Number.isInteger(i) && M.LEVELS[i]);
  let aiDone = load('kidsci-brainlink-ai', {}); if (typeof aiDone !== 'object' || !aiDone) aiDone = {};
  const cg = { lv: 0, st: M.create(0), stage: 'ready', path: [], drawing: false, demo: false, auto: false, plan: null, tries: 1, fails: 0, note: '', noteT: 0, last: null, kbd: false, endT: 0, fresh: null, showRec: null, flash: {}, trail: [], hint: false };
  const ai = { m: aiDone.three ? 2 : aiDone.two ? 1 : 0, round: 0, w: {}, stage: 'build', i: 0, t: 0, rows: [], exam: null, tested: false, swirl: 0 };
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-brainlink-records', records);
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
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小
  const VIEW = { link: { x0: -8, x1: 768, y0: -4, y1: 604 }, ai: { x0: -8, x1: 768, y0: -4, y1: 604 } };
  const view = { ...VIEW.link };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    // 多出來的高度大多留在下面：放聲音按鈕和說明文字，不會蓋住神經元
    const spare = ch - h * s;
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: -view.y0 * s + Math.min(spare / 2, 8) };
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
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(14,8,30,.88)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(sx(x), lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, sy(y));
    ctx.fillStyle = color; ctx.fillText(text, px, sy(y));
    world();
  }
  /** 畫布上的表情符號（用世界座標的大小）。 */
  function emoji(ch2, x, y, size) {
    ctx.font = `${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch2, x, y + size * 0.04);
  }
  // 飄出來的字：一樣的字合併（重新跳一次），不一樣的字往下錯開，不會疊在一起
  function floatText(text, x, y, tone = '') {
    const box = $('#float'); if (!box) return;
    const same = [...box.children].find((el) => el.dataset.t === text);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const n = box.children.length;
    const el = document.createElement('span');
    el.dataset.t = text; el.textContent = text; if (tone) el.className = tone;
    el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y) + n * 44, 60, ch - 40)}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  const DOTS = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(1, 3.2), w: rnd(6.28), s: rnd(0.2, 0.7) }));
  function backdrop(top, low, tint) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 會飄的小光點（膠質細胞和腦脊髓液的示意）
    for (const d of DOTS) {
      const y = ((d.y * ch - time * 8 * d.s) % ch + ch) % ch;
      ctx.globalAlpha = 0.18 + 0.18 * Math.sin(time * d.s * 3 + d.w);
      ctx.fillStyle = tint; ctx.beginPath(); ctx.arc(d.x * cw + Math.sin(time * 0.5 + d.w) * 6, y, d.r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1; world();
  }

  // ---------- 粒子：火花、煙、彩帶 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'smoke') { p.vy -= 10 * dt; p.vx *= 1 - dt; p.r += dt * 14; }
      else if (p.kind === 'confetti') { p.vy += 140 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vx *= 1 - dt * 2.5; p.vy *= 1 - dt * 2.5; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'smoke') { ctx.fillStyle = `rgba(${p.col || '150,140,170'},${0.45 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col ? `rgba(${p.col},${a})` : `rgba(255,236,150,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.5 + a * 0.5), 0, 7); ctx.fill(); }
    }
  }
  function confetti(x, y, n = 60) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#b58cff', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.4, 2.4), cols[i % cols.length]); }
  }
  function sparks(x, y, n, col, speed = 140) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(speed * 0.3, speed); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4.5), rnd(0.3, 0.8), col); } }

  // ---------- 玩法一：記憶接線員 ----------
  const lvNow = () => M.level(cg.lv);
  const st = () => cg.st;
  const curves = {};
  function curve(e) {
    if (curves[e.k]) return curves[e.k];
    const A = st().nodes[e.a], B = st().nodes[e.b];
    let h = 0; for (const c of e.k) h = (h * 31 + c.charCodeAt(0)) % 997;
    const bend = ((h % 9) - 4) * 3.2, len = Math.hypot(B.x - A.x, B.y - A.y) || 1;
    const nx = -(B.y - A.y) / len, ny = (B.x - A.x) / len;
    return (curves[e.k] = { ax: A.x, ay: A.y, bx: B.x, by: B.y, cx: (A.x + B.x) / 2 + nx * bend, cy: (A.y + B.y) / 2 + ny * bend });
  }
  function bez(c, t) { const u = 1 - t; return [u * u * c.ax + 2 * u * t * c.cx + t * t * c.bx, u * u * c.ay + 2 * u * t * c.cy + t * t * c.by]; }
  /** 訊號在路線上第 seg 段、走了 pos 格的位置。 */
  function along(path, seg, pos) {
    const a = path[seg], b = path[seg + 1];
    if (!b) { const n = st().nodes[a]; return [n.x, n.y]; }
    const e = M.edge(st(), a, b), t = clamp(pos / e.len, 0, 1);
    return bez(curve(e), e.a === a ? t : 1 - t);
  }
  function resetLevel() {
    for (const k in curves) delete curves[k];
    Object.assign(cg, { st: M.create(cg.lv), stage: 'ready', path: [], drawing: false, demo: false, auto: false, plan: null, note: '', noteT: 0, last: null, endT: 0, flash: {}, trail: [] });
    parts.length = 0; $('#float')?.replaceChildren();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.fails = 0; cg.showRec = null; resetLevel(); pop(560, 0.1); renderPanel();
  }
  function startLevel(demo = false) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetLevel();
    cg.demo = !!demo; cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 300, 760, 0.35, 0.1); renderPanel();
    // 手機：讓畫面和按鈕同時看得到
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetLevel(); startLevel(); }
  function demo() { if (cg.stage === 'play') return; resetLevel(); startLevel(true); }
  function note(text, t = 2.8) { cg.note = text; cg.noteT = t; }
  /** 路線加一個神經元（畫的時候、點的時候、鍵盤選的時候都用這個）。 */
  function extend(id) {
    const S = st();
    if (cg.stage !== 'play' || S.sig || !S.req || cg.demo) return false;
    if (!cg.path.length || cg.path[0] !== S.req.cue) cg.path = [S.req.cue];
    if (cg.path.length >= 2 && cg.path[cg.path.length - 2] === id) { cg.path.pop(); tone('sine', 520, 380, 0.08, 0.05); return true; }
    if (!M.canAppend(S, cg.path, id)) return false;
    cg.path.push(id);
    const n = S.nodes[id];
    cg.flash[id] = 0.5;
    tone('sine', 420 + cg.path.length * 90, 520 + cg.path.length * 110, 0.09, 0.07);
    if (n.kind === 'mem' && !cg.drawing) fireNow();
    updateLink();
    return true;
  }
  function undo() { if (cg.path.length > 1 && !st().sig) { cg.path.pop(); tone('sine', 520, 380, 0.08, 0.05); updateLink(); } }
  function clearPath() { if (!st().sig) { cg.path = st().req ? [st().req.cue] : []; updateLink(); } }
  function fireNow() {
    const S = st();
    if (!M.fire(S, cg.path)) return false;
    cg.trail = [];
    return true;
  }
  /** 鍵盤／畫面上數字：下一步可以去的神經元，從上到下排。 */
  function choices() {
    const S = st(); if (cg.stage !== 'play' || !S.req || S.sig) return [];
    const path = cg.path.length && cg.path[0] === S.req.cue ? cg.path : [S.req.cue];
    const end = path[path.length - 1];
    return S.adj[end].filter((id) => M.canAppend(S, path, id)).sort((a, b) => S.nodes[a].y - S.nodes[b].y || S.nodes[a].x - S.nodes[b].x);
  }
  function snapR() { return Math.max(44, 24 / cam.s); }
  function nodeAt(x, y, r = snapR()) {
    let best = null, bd = r;
    for (const id in st().nodes) { const n = st().nodes[id]; const d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; best = id; } }
    return best;
  }
  let lastPt = null;
  function trace(x, y) {
    // 手指很快滑過去也不會漏掉：把上一點到這一點切成小段一個一個檢查
    const from = lastPt || [x, y], steps = Math.max(1, Math.ceil(Math.hypot(x - from[0], y - from[1]) / 10));
    for (let k = 1; k <= steps; k++) {
      const px = mix(from[0], x, k / steps), py = mix(from[1], y, k / steps);
      const id = nodeAt(px, py);
      if (id && id !== cg.path[cg.path.length - 1]) extend(id);
    }
    lastPt = [x, y];
  }
  function linkDown(e) {
    if (cg.stage === 'ready') { startLevel(); return; }
    const S = st();
    if (cg.stage !== 'play' || cg.demo || !S.req || S.sig) return;
    ac(); cg.drawing = true; cg.kbd = false;
    try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
    const x = wx(e.offsetX), y = wy(e.offsetY);
    if (!cg.path.length || cg.path[0] !== S.req.cue) cg.path = [S.req.cue];
    const id = nodeAt(x, y);
    if (id === S.req.cue) cg.path = [S.req.cue];
    lastPt = null; trace(x, y);
  }
  function linkMove(e) { if (cg.drawing) trace(wx(e.offsetX), wy(e.offsetY)); }
  function linkUp() {
    if (!cg.drawing) return;
    cg.drawing = false; lastPt = null;
    const S = st(), end = cg.path[cg.path.length - 1];
    if (end && S.nodes[end].kind === 'mem') fireNow();
    updateLink();
  }

  function finish(win) {
    const lv = lvNow(); cg.stage = win ? 'win' : 'lose'; cg.endT = 0; cg.drawing = false; cg.path = []; stopRoar();
    if (win) {
      const S = st(), m = S.nodes.m0; confetti(m.x - 60, m.y, 90); ding(); setTimeout(() => ding(), 260); setTimeout(() => pop(1320, 0.1), 520);
      floatText(T('過關！', 'Level clear!'), 380, 240);
      if (!cg.demo) {
        if (!cleared.includes(cg.lv)) { cleared.push(cg.lv); save('kidsci-brainlink-levels', cleared); }
        if (lv.id === 'practice') unlock('hebb');
        if (lv.id === 'rescue') unlock('nobel');
      }
    } else {
      cg.fails++; boom(0.35); if (!reduce) shake = 0.4;
      if (!cg.demo) unlock('alz');
    }
    renderPanel();
  }
  function handle(ev) {
    const S = st();
    for (const e of ev) {
      if (e.type === 'request') {
        cg.path = [S.req.cue]; cg.flash[S.req.cue] = 0.8; pop(760, 0.08);
      } else if (e.type === 'fire') {
        tone('triangle', 260, 980, 0.32, 0.12); cg.path = [];
      } else if (e.type === 'hop') {
        cg.flash[e.at] = 0.6; tone('sine', 900, 1300, 0.06, 0.05);
        const n = S.nodes[e.at]; sparks(n.x, n.y, 6, '190,240,255', 90);
      } else if (e.type === 'recall') {
        const n = S.nodes[e.mem]; cg.flash[e.mem] = 1;
        for (let p = 1; p < e.path.length; p++) M.edge(S, e.path[p - 1], e.path[p]).glow = 1.6;
        confetti(n.x - 20, n.y - 10, 36); ding();
        floatText(T('想起來了！', 'Remembered!'), n.x - 120, n.y - 50, 'good');
        cg.last = null; note('recall', 2.4);
        if (S.edges && Object.values(S.edges).some((x) => x.w >= 0.99) && cg.lv === 0) cg.hint = true;
      } else if (['fizzle', 'plaque', 'tangle', 'wrong'].includes(e.type)) {
        const [x, y] = e.type === 'wrong' ? [S.nodes[e.mem].x, S.nodes[e.mem].y] : e.type === 'tangle' ? [S.nodes[e.at].x, S.nodes[e.at].y] : along(e.path, e.seg, e.pos);
        cg.last = e.type; note(e.type, 3.4);
        if (e.type === 'fizzle') { for (let i = 0; i < 14; i++) puff(x + rnd(-6, 6), y + rnd(-6, 6), rnd(-30, 30), rnd(-40, 0), 'smoke', rnd(4, 9), rnd(0.8, 1.5)); tone('sine', 520, 120, 0.5, 0.12); floatText(T('熄掉了…', 'Faded out…'), x, y - 40, 'bad'); }
        else if (e.type === 'plaque') { sparks(x, y, 16, '255,200,90', 160); tone('square', 150, 70, 0.22, 0.12); burst('lowpass', 600, 120, 0.3, 0.3); floatText(T('被斑塊擋住！', 'Blocked by a plaque!'), x, y - 40, 'bad'); if (!reduce) shake = 0.25; }
        else if (e.type === 'tangle') { sparks(x, y, 14, '255,120,150', 140); tone('sawtooth', 220, 90, 0.3, 0.08); floatText(T('卡在糾結！', 'Stuck in a tangle!'), x, y - 44, 'bad'); }
        else { tone('sine', 400, 260, 0.3, 0.1); floatText(T('想錯了！', 'Wrong memory!'), x - 80, y - 40, 'bad'); }
        cg.path = S.req ? [S.req.cue] : [];
      } else if (e.type === 'timeout') {
        cg.last = 'timeout'; note('timeout', 3);
        tone('sawtooth', 300, 110, 0.5, 0.1);
        floatText(T('想不起來…', 'Can’t remember…'), 380, 300, 'bad');
        if (!reduce) shake = 0.3;
        if (!cg.demo && unlock('alz')) renderPanel();
        cg.path = [];
      } else if (e.type === 'block') {
        const [x, y] = e.kind === 'plaque' ? bez(curve(S.edges[e.at]), 0.5) : [S.nodes[e.at].x, S.nodes[e.at].y];
        tone('sine', 140, 60, 0.6, 0.18); burst('lowpass', 400, 80, 0.5, 0.2);
        floatText(e.kind === 'plaque' ? T('長出斑塊！', 'A plaque grew!') : T('打結了！', 'A tangle!'), x, y - 46, 'warn');
        note('block', 2.6);
      } else if (e.type === 'win') finish(true);
      else if (e.type === 'lose') finish(false);
    }
    if (ev.length) updateLink(true);
  }
  function stepLink(dt) {
    stepParts(dt);
    cg.noteT = Math.max(0, cg.noteT - dt);
    for (const k in cg.flash) { cg.flash[k] -= dt; if (cg.flash[k] <= 0) delete cg.flash[k]; }
    const S = st();
    if (cg.stage === 'play') {
      // 隊長示範：一個一個點神經元，再發射
      if ((cg.demo || cg.auto) && S.req && !S.sig) {
        if (!cg.plan || cg.plan.req !== S.req.id) { const p = M.autopilot(S); cg.plan = p ? { ...p, req: S.req.id, t: 0 } : null; }
        if (cg.plan) {
          cg.plan.t += dt;
          const n = clamp(1 + Math.floor((cg.plan.t - 0.45) / 0.16), 1, cg.plan.path.length);
          cg.path = cg.plan.path.slice(0, n);
          if (cg.plan.t >= cg.plan.delay) { M.fire(S, cg.plan.path); cg.plan = null; }
        }
      }
      M.step(S, dt);
      handle(M.popEvents(S));
      if (S.sig) {
        const p = along(S.sig.path, S.sig.seg, S.sig.pos);
        cg.trail.push([p[0], p[1], S.sig.energy]); if (cg.trail.length > 16) cg.trail.shift();
        if (Math.random() < dt * 30) puff(p[0], p[1], rnd(-20, 20), rnd(-20, 20), 'spark', rnd(1.5, 3), rnd(0.2, 0.4), '200,250,255');
      } else if (cg.trail.length) cg.trail.shift();
      updateLink();
    } else cg.endT += dt;
  }
  function edgeColor(w, a = 1) {
    const k = clamp((w - 0.1) / 0.9, 0, 1);
    return `hsla(${mix(268, 186, k)},${mix(55, 95, k)}%,${mix(58, 66, k)}%,${a * mix(0.42, 1, k)})`;
  }
  function drawNeuron(n, lit, pulse) {
    const R = 16;
    ctx.save(); ctx.translate(n.x, n.y);
    // 樹突：從細胞本體長出去的小樹枝
    ctx.strokeStyle = lit ? '#bff6ff' : '#c9a2ff'; ctx.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      const a = k * 1.047 + 0.3 + Math.sin(time * 0.8 + k + n.x) * 0.06, r1 = R + 7, r2 = R + 13;
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (R - 2), Math.sin(a) * (R - 2)); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
      ctx.lineWidth = 2; for (const d of [-0.35, 0.35]) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.lineTo(Math.cos(a + d) * r2, Math.sin(a + d) * r2); ctx.stroke(); }
    }
    const g = ctx.createRadialGradient(-5, -6, 2, 0, 0, R + 2);
    g.addColorStop(0, lit ? '#ffffff' : '#f3dcff'); g.addColorStop(0.5, lit ? '#8cf3ff' : '#b07cf0'); g.addColorStop(1, lit ? '#2aa6d6' : '#6a3fb4');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R + pulse * 4, 0, 7); ctx.fill();
    ctx.fillStyle = lit ? '#1b5f86' : '#4b2a86'; ctx.beginPath(); ctx.arc(1, 1, 5.5, 0, 7); ctx.fill(); // 細胞核
    ctx.restore();
  }
  function drawTangle(n) {
    const k = clamp(n.tangleT / 0.6, 0, 1), wob = Math.sin(time * 3) * 2;
    ctx.save(); ctx.translate(n.x, n.y); ctx.scale(k, k);
    ctx.fillStyle = 'rgba(60,10,30,.55)'; ctx.beginPath(); ctx.arc(0, 0, 25, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ff6f91'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let t = 0; t <= 6.28 * 3; t += 0.18) { const r = 9 + 9 * Math.sin(t * 1.7 + time) + wob; const x = Math.cos(t) * r, y = Math.sin(t * 1.3) * r; if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
    ctx.strokeStyle = '#ffd1dc'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-14, -10); ctx.quadraticCurveTo(0, 14, 14, -8); ctx.quadraticCurveTo(-4, -16, -12, 10); ctx.stroke();
    ctx.restore();
  }
  function drawPlaque(e) {
    const [x, y] = bez(curve(e), 0.5), k = clamp(e.plaqueT / 0.6, 0, 1), r = 17 * (k < 1 ? 1.25 * Math.sin(k * 2.2) : 1);
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(time * 0.8 + x) * 0.1);
    ctx.fillStyle = 'rgba(80,50,0,.35)'; ctx.beginPath(); ctx.ellipse(2, 4, r * 1.15, r * 0.95, 0, 0, 7); ctx.fill();
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r * 1.2);
    g.addColorStop(0, '#fff3b0'); g.addColorStop(0.5, '#f0c043'); g.addColorStop(1, '#b07818');
    ctx.fillStyle = g; ctx.beginPath();
    for (let a = 0; a <= 6.3; a += 0.45) { const rr = r * (1 + 0.16 * Math.sin(a * 3 + time * 2)); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.86); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(140,90,10,.6)'; for (const [dx, dy, rr] of [[-5, 2, 3], [5, -4, 2.4], [3, 6, 2]]) { ctx.beginPath(); ctx.arc(dx, dy, rr, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawLink() {
    const S = st(), lv = lvNow();
    backdrop('#1a0f33', '#0c1730', '#c89bff');
    // 大腦的輪廓（淡淡的）
    ctx.strokeStyle = 'rgba(214,170,255,.10)'; ctx.lineWidth = 26;
    ctx.beginPath(); ctx.ellipse(380, 302, 360, 284, 0, 0, 7); ctx.stroke();
    // 欄位標題
    label(T('👀 看到', '👀 See'), M.COLX[0], 26, { size: narrow ? 12 : 14, color: '#ffe7b0' });
    label(T('💭 想起來', '💭 Remember'), M.COLX[4], 26, { size: narrow ? 12 : 14, color: '#ffe7b0' });
    const req = S.req, path = cg.path;
    // 連線
    for (const k in S.edges) {
      const e = S.edges[k], c = curve(e);
      const lw = 2 + e.w * 12;
      ctx.lineCap = 'round';
      if (e.glow > 0 || e.w >= 0.8) { ctx.strokeStyle = `rgba(140,240,255,${0.18 + 0.25 * Math.min(1, e.glow)})`; ctx.lineWidth = lw + 10; ctx.beginPath(); ctx.moveTo(c.ax, c.ay); ctx.quadraticCurveTo(c.cx, c.cy, c.bx, c.by); ctx.stroke(); }
      ctx.strokeStyle = e.plaque ? `rgba(150,140,120,${0.25 + 0.5 * e.w})` : edgeColor(e.w); ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(c.ax, c.ay); ctx.quadraticCurveTo(c.cx, c.cy, c.bx, c.by); ctx.stroke();
      // 高速公路：上面有跑來跑去的小光點
      if (e.w >= 0.8 && !e.plaque) {
        ctx.fillStyle = 'rgba(235,255,255,.85)';
        for (let q = 0; q < 2; q++) { const t = ((time * 0.5 + q * 0.5 + (e.len % 7) * 0.1) % 1); const [px, py] = bez(c, t); ctx.beginPath(); ctx.arc(px, py, 2.6, 0, 7); ctx.fill(); }
      }
    }
    // 正在畫的路線
    if (path.length > 1) {
      ctx.setLineDash([12, 9]); ctx.lineDashOffset = -time * 40; ctx.strokeStyle = '#fff6c9'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let p = 1; p < path.length; p++) { const e = M.edge(S, path[p - 1], path[p]), c = curve(e); const fwd = e.a === path[p - 1]; if (p === 1) ctx.moveTo(fwd ? c.ax : c.bx, fwd ? c.ay : c.by); ctx.quadraticCurveTo(c.cx, c.cy, fwd ? c.bx : c.ax, fwd ? c.by : c.ay); }
      ctx.stroke(); ctx.setLineDash([]);
      // 這條路的亮度夠不夠（夠就是綠色的，太細是橘色的）
      const end = path[path.length - 1];
      if (S.nodes[end].kind === 'mem' || cg.drawing) {
        const loss = M.pathLoss(S, path);
        if (Number.isFinite(loss) && loss >= 1) label(T('⚠ 路太細，可能會熄掉', '⚠ Too thin, it may fade'), S.nodes[end].x - 70, S.nodes[end].y + 52, { size: narrow ? 11 : 13, color: '#ffc58a' });
      }
    }
    // 下一步可以去哪裡：淡淡的圈圈（鍵盤的時候有數字）
    if (cg.stage === 'play' && !cg.demo && !S.sig && req) {
      const ch2 = choices();
      ch2.forEach((id, k) => {
        const n = S.nodes[id];
        ctx.strokeStyle = `rgba(255,246,201,${0.35 + 0.25 * Math.sin(time * 5)})`; ctx.lineWidth = 2; ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.arc(n.x, n.y, n.kind === 'n' ? 27 : 38, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        if (cg.kbd && k < 9) label(String(k + 1), n.x + 22, n.y - 24, { size: 14, color: '#fff6c9' });
      });
    }
    // 神經元
    for (const id in S.nodes) {
      const n = S.nodes[id], f = cg.flash[id] || 0;
      const onPath = path.includes(id) || (S.sig && S.sig.path.slice(0, S.sig.seg + 1).includes(id));
      if (n.kind === 'n') drawNeuron(n, onPath || f > 0, Math.max(0, f));
    }
    // 看到、想起來
    for (const id in S.nodes) {
      const n = S.nodes[id]; if (n.kind === 'n') continue;
      const isCue = n.kind === 'cue', active = req && (isCue ? req.cue === id : req.mem === id), f = cg.flash[id] || 0;
      const R = 30 + f * 6 + (active ? 2 * Math.sin(time * 6) : 0);
      ctx.fillStyle = active ? (isCue ? '#3b2a14' : '#173a3a') : '#1d1838';
      ctx.strokeStyle = active ? (isCue ? '#ffd34d' : '#6dfcd0') : 'rgba(200,170,255,.5)'; ctx.lineWidth = active ? 4 : 2;
      ctx.beginPath(); ctx.arc(n.x, n.y, R, 0, 7); ctx.fill(); ctx.stroke();
      if (!isCue) { ctx.fillStyle = ctx.strokeStyle; for (const [dx, dy, r] of [[-30, 26, 5], [-38, 36, 3]]) { ctx.beginPath(); ctx.arc(n.x + dx, n.y + dy, r, 0, 7); ctx.fill(); } }
      ctx.globalAlpha = active || cg.stage !== 'play' ? 1 : 0.55;
      emoji(isCue ? M.CUE_ICO[n.k] : M.MEM_ICO[n.k], n.x, n.y, 30);
      ctx.globalAlpha = 1;
      if (active && isCue) {
        // 倒數的圈圈
        const k = clamp(req.left / req.max, 0, 1);
        ctx.strokeStyle = k > 0.5 ? '#6dff9c' : k > 0.25 ? '#ffc34d' : '#ff6b5a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(n.x, n.y, R + 8, -Math.PI / 2, -Math.PI / 2 + k * 6.283); ctx.stroke();
      }
      if (active && !isCue) { ctx.setLineDash([8, 6]); ctx.lineDashOffset = time * 30; ctx.strokeStyle = '#6dfcd0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(n.x, n.y, R + 10, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    }
    // 斑塊、糾結
    for (const k in S.edges) if (S.edges[k].plaque) drawPlaque(S.edges[k]);
    for (const id in S.nodes) if (S.nodes[id].tangle) drawTangle(S.nodes[id]);
    // 訊號
    if (cg.trail.length) {
      cg.trail.forEach(([x, y, en], i) => { const a = (i + 1) / cg.trail.length; ctx.fillStyle = `rgba(150,240,255,${0.35 * a * (0.3 + en)})`; ctx.beginPath(); ctx.arc(x, y, 3 + 7 * a * (0.4 + en * 0.6), 0, 7); ctx.fill(); });
      if (S.sig) {
        const [x, y] = cg.trail[cg.trail.length - 1], en = S.sig.energy, r = 7 + 8 * en;
        const g = ctx.createRadialGradient(x, y, 1, x, y, r * 2.2);
        g.addColorStop(0, `rgba(255,255,255,${0.6 + 0.4 * en})`); g.addColorStop(0.35, `rgba(255,236,140,${0.5 + 0.5 * en})`); g.addColorStop(1, 'rgba(120,230,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, 7); ctx.fill();
        // 亮度條：訊號還剩多少力氣
        ctx.fillStyle = 'rgba(10,6,30,.7)'; ctx.fillRect(x - 20, y - r - 16, 40, 7);
        ctx.fillStyle = en > 0.4 ? '#6dff9c' : en > 0.2 ? '#ffc34d' : '#ff6b5a'; ctx.fillRect(x - 19, y - r - 15, 38 * en, 5);
      }
    }
    drawParts();
    // 標示
    if (lv.cues.length && (S.blocks > 0)) {
      const pl = Object.values(S.edges).find((e) => e.plaque), tg = Object.values(S.nodes).find((n) => n.tangle);
      if (pl) { const [x, y] = bez(curve(pl), 0.5); label(T('斑塊', 'Plaque'), x, y + 30, { size: narrow ? 10.5 : 12, color: '#ffe08a' }); }
      if (tg) label(T('糾結', 'Tangle'), tg.x, tg.y + 36, { size: narrow ? 10.5 : 12, color: '#ffb3c6' });
    }
    // 上方：愛心和進度
    const hearts = '❤️'.repeat(Math.max(0, S.hearts)) + '🤍'.repeat(M.HEARTS - Math.max(0, S.hearts));
    label(`${hearts}  🧠 ${S.done} / ${lv.need}`, 380, 26, { size: narrow ? 13 : 16, color: '#fff' });
    if (cg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🧠 開始接線」', 'Press “🧠 Start”'), 380, 300, { size: narrow ? 16 : 20, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (cg.stage === 'play' && req && !S.sig && !cg.demo && path.length <= 1) label(T(`從 ${M.CUE_ICO[S.nodes[req.cue].k]} 畫到 ${M.MEM_ICO[S.nodes[req.mem].k]}！`, `Draw from ${M.CUE_ICO[S.nodes[req.cue].k]} to ${M.MEM_ICO[S.nodes[req.mem].k]}!`), 380, 580, { size: narrow ? 13 : 16, color: '#fff6c9' });
    if (cg.demo && cg.stage === 'play') label(T('👀 隊長示範中', '👀 Captain’s demo'), 380, 580, { size: narrow ? 13 : 15, color: '#9ff6ff' });
  }

  // ---------- 玩法二：教小小 AI ----------
  const CARD_T = 1.8;
  const mis = () => M.MISSIONS[ai.m];
  const spread = (n, a, b) => Array.from({ length: n }, (_, i) => (n === 1 ? (a + b) / 2 : a + ((b - a) * i) / (n - 1)));
  function aiLayout() {
    const m = mis(), fy = m.feats.length === 2 ? [210, 400] : spread(4, 110, 500), oy = m.outs.length === 2 ? [210, 400] : spread(3, 150, 460);
    const F = {}, O = {};
    m.feats.forEach((f, i) => { F[f] = { x: 232, y: fy[i] }; });
    m.outs.forEach((o, i) => { O[o] = { x: 470, y: oy[i] }; });
    return { F, O };
  }
  function aiStart(m, round = 0) {
    const keep = ai.m === 0 && m === 1 ? { ...ai.w } : null;
    ai.m = m; ai.round = round; ai.stage = 'build'; ai.i = 0; ai.t = 0; ai.rows = []; ai.exam = null; ai.tested = false; ai.swirl = 0;
    ai.w = m === 2 ? M.brokenWeights(round) : keep || {};
    parts.length = 0; renderPanel();
  }
  function tapWeight(f, o) {
    if (ai.stage === 'test') return;
    ac();
    const k = M.wkey(f, o), v = M.cycle(ai.w[k] || 0);
    ai.w[k] = v; ai.exam = null; ai.stage = 'build';
    if (v === 0) tone('sine', 360, 200, 0.12, 0.08); else tone('sine', 440 + v * 160, 560 + v * 200, 0.1, 0.08);
    const { F, O } = aiLayout(); const a = F[f], b = O[o];
    if (a && b && v > 0) sparks(mix(a.x, b.x, 0.5), mix(a.y, b.y, 0.5), 6 + v * 3, '160,240,255', 80);
    renderPanel();
  }
  function runTest() {
    if (ai.stage === 'test') return;
    ac(); ai.exam = M.exam(ai.w, ai.m); ai.rows = []; ai.stage = 'test'; ai.i = 0; ai.t = 0; ai.tested = true;
    tone('triangle', 300, 700, 0.25, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function finishTest() {
    ai.stage = 'result';
    const ex = ai.exam;
    if (ex.pass) {
      ding(); setTimeout(() => ding(), 220); confetti(470, 120, 70);
      floatText(T('全部答對！', 'All correct!'), 380, 200, 'good');
      if (ai.m === 0) aiDone.two = true;
      if (ai.m === 1) { aiDone.three = true; unlock('perceptron'); }
      if (ai.m === 2) { ai.round++; aiDone.round = Math.max(aiDone.round || 0, ai.round); if (ai.round >= M.BREAKS.length) { aiDone.fix = true; boom(0.2); } }
      save('kidsci-brainlink-ai', aiDone);
    } else { tone('sawtooth', 260, 120, 0.4, 0.08); if (ai.m === 2) ai.swirl = 1; }
    renderPanel();
  }
  function stepAi(dt) {
    stepParts(dt);
    ai.swirl = Math.max(0, ai.swirl - dt * 0.15);
    if (ai.stage !== 'test') return;
    const before = ai.t; ai.t += dt * (reduce ? 1.4 : 1);
    const row = ai.exam.rows[ai.i];
    if (before < 1.2 && ai.t >= 1.2) {
      ai.rows.push(row);
      if (row.ok) { pop(990, 0.1); setTimeout(() => pop(1320, 0.08), 90); }
      else { tone('square', 220, 140, 0.25, 0.08); if (ai.m === 2 || !row.sure) ai.swirl = 1; }
      renderPanel();
    }
    if (before < 0.35 && ai.t >= 0.35) tone('sine', 600, 900, 0.08, 0.05);
    if (ai.t >= CARD_T) { ai.i++; ai.t = 0; if (ai.i >= ai.exam.rows.length) finishTest(); }
  }
  function lineHit(x, y) {
    if (tab !== 'ai') return null;
    const { F, O } = aiLayout(), m = mis(), R = Math.max(16, 14 / cam.s);
    let best = null, bd = R;
    for (const f of m.feats) for (const o of m.outs) {
      const a = F[f], b = O[o], ax = a.x + 30, bx = b.x - 30;
      const vx = bx - ax, vy = b.y - a.y, t = clamp(((x - ax) * vx + (y - a.y) * vy) / (vx * vx + vy * vy), 0.08, 0.92);
      const d = Math.hypot(ax + vx * t - x, a.y + vy * t - y);
      if (d < bd) { bd = d; best = [f, o]; }
    }
    return best;
  }
  function drawRobot(x, y, ok, mood) {
    ctx.save(); ctx.translate(x, y + Math.sin(time * 2) * 3);
    // 天線
    ctx.strokeStyle = '#9aa7c7'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(0, -70); ctx.stroke();
    ctx.fillStyle = mood === 'bad' ? '#ff6b5a' : mood === 'good' ? '#6dff9c' : `rgba(255,211,77,${0.6 + 0.4 * Math.sin(time * 5)})`; ctx.beginPath(); ctx.arc(0, -74, 7, 0, 7); ctx.fill();
    // 頭
    ctx.fillStyle = '#d7deef'; ctx.beginPath(); ctx.roundRect(-54, -46, 108, 84, 22); ctx.fill();
    ctx.fillStyle = '#0f1630'; ctx.beginPath(); ctx.roundRect(-44, -36, 88, 62, 14); ctx.fill();
    // 眼睛
    ctx.strokeStyle = ctx.fillStyle = mood === 'bad' ? '#ffb3c6' : '#7df9ff'; ctx.lineWidth = 3;
    for (const d of [-1, 1]) {
      if (ai.swirl > 0.05) { ctx.beginPath(); for (let t = 0; t < 12; t += 0.3) { const r = t * 1.1; ctx.lineTo(d * 18 + Math.cos(t + time * 6) * r, -10 + Math.sin(t + time * 6) * r); } ctx.stroke(); }
      else if (mood === 'good') { ctx.beginPath(); ctx.arc(d * 18, -6, 9, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
      else { const blink = (time % 3.2) < 0.12 ? 0.15 : 1; ctx.beginPath(); ctx.ellipse(d * 18, -8, 7, 9 * blink, 0, 0, 7); ctx.fill(); }
    }
    ctx.beginPath(); if (mood === 'bad') ctx.arc(0, 18, 9, Math.PI * 1.15, Math.PI * 1.85); else ctx.arc(0, 8, 10, 0.2, Math.PI - 0.2); ctx.stroke();
    // 身體
    ctx.fillStyle = '#aeb9d6'; ctx.beginPath(); ctx.roundRect(-36, 42, 72, 62, 16); ctx.fill();
    ctx.fillStyle = '#3b4670'; ctx.font = `800 20px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('AI', 0, 74);
    ctx.strokeStyle = '#aeb9d6'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 36, 56); ctx.lineTo(d * 54, 82 + (ok && d > 0 ? -30 : 0)); ctx.stroke(); }
    ctx.restore();
  }
  function bubble(text, x, y, col, tail = true) {
    screen();
    const size = narrow ? 12.5 : 16;
    ctx.font = `800 ${size}px ${FONT}`;
    const w = ctx.measureText(text).width + 24, h = size + 18;
    const px = clamp(sx(x) - w / 2, 6, cw - w - 6), py = sy(y) - h;
    ctx.fillStyle = col; ctx.strokeStyle = '#1d2433'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(px, py, w, h, 12); ctx.fill(); ctx.stroke();
    if (tail) { ctx.beginPath(); ctx.moveTo(clamp(sx(x), px + 14, px + w - 14) - 8, py + h - 1); ctx.lineTo(clamp(sx(x), px + 14, px + w - 14) + 4, py + h + 10); ctx.lineTo(clamp(sx(x), px + 14, px + w - 14) + 8, py + h - 1); ctx.fill(); }
    ctx.fillStyle = '#1d2433'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, px + 12, py + h / 2 + 1);
    world();
  }
  function drawAi() {
    backdrop('#0d2033', '#121633', '#7df9ff');
    const m = mis(), { F, O } = aiLayout();
    const testing = ai.stage === 'test', row = testing ? ai.exam.rows[ai.i] : null, t = ai.t;
    const card = row ? row.card : null, has = card ? M.FRUITS[card] : [];
    // 電路板的底
    ctx.fillStyle = 'rgba(20,50,70,.55)'; ctx.strokeStyle = 'rgba(125,249,255,.25)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(170, 60, 360, 490, 26); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(125,249,255,.08)'; ctx.lineWidth = 1;
    for (let gx = 190; gx < 530; gx += 24) { ctx.beginPath(); ctx.moveTo(gx, 70); ctx.lineTo(gx, 540); ctx.stroke(); }
    label(T('小小 AI 的連線', 'The tiny AI’s wires'), 350, 40, { size: narrow ? 12 : 14, color: '#bff6ff' });
    // 連線
    for (const f of m.feats) for (const o of m.outs) {
      const a = F[f], b = O[o], w = ai.w[M.wkey(f, o)] || 0, ax = a.x + 30, bx = b.x - 30;
      if (w === 0) { ctx.setLineDash([3, 8]); ctx.strokeStyle = 'rgba(160,190,220,.28)'; ctx.lineWidth = 2; }
      else { ctx.strokeStyle = `hsla(${mix(220, 186, w / 3)},90%,${mix(62, 70, w / 3)}%,${0.45 + w * 0.18})`; ctx.lineWidth = 1.5 + w * 4.5; }
      ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ax, a.y); ctx.lineTo(bx, b.y); ctx.stroke(); ctx.setLineDash([]);
      // 考試：訊號從亮起來的眼睛沿著線跑到水果
      if (testing && has.includes(f) && w > 0 && t > 0.35 && t < 0.95) {
        const u = (t - 0.35) / 0.6; const px = mix(ax, bx, u), py = mix(a.y, b.y, u);
        ctx.fillStyle = 'rgba(255,246,200,.95)'; ctx.beginPath(); ctx.arc(px, py, 3 + w * 2.2, 0, 7); ctx.fill();
      }
      if (w > 0) { const px = mix(ax, bx, 0.72), py = mix(a.y, b.y, 0.72); ctx.fillStyle = '#0b1626'; ctx.beginPath(); ctx.arc(px, py, 10, 0, 7); ctx.fill(); ctx.fillStyle = '#ffe58a'; ctx.font = `800 13px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(w), px, py + 1); }
    }
    // 特徵（眼睛）
    for (const f of m.feats) {
      const p = F[f], lit = testing && has.includes(f) && t > 0.3;
      ctx.fillStyle = lit ? '#fff6c9' : '#13243a'; ctx.strokeStyle = lit ? '#ffd34d' : 'rgba(125,249,255,.5)'; ctx.lineWidth = lit ? 4 : 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, 30, 0, 7); ctx.fill(); ctx.stroke();
      emoji(FEAT[f].ico, p.x, p.y, 28);
      label(L(FEAT[f].name), p.x, p.y + 44, { size: narrow ? 10.5 : 12, color: '#d8ecff' });
    }
    // 水果（答案）和分數條
    const maxS = 6;
    m.outs.forEach((o, i) => {
      const p = O[o], s = row ? row.s[i] : 0, fill = testing ? clamp((t - 0.9) / 0.35, 0, 1) : ai.stage === 'result' && ai.exam ? 1 : 0;
      const shown = testing ? s * fill : ai.stage === 'result' && ai.exam ? 0 : 0;
      const win = testing && t >= 1.2 && row.pick === o;
      ctx.fillStyle = win ? (row.ok ? '#173a2a' : '#3a1a20') : '#1b1f3a'; ctx.strokeStyle = win ? (row.ok ? '#6dff9c' : '#ff7a62') : 'rgba(255,211,77,.5)'; ctx.lineWidth = win ? 4 : 2;
      ctx.beginPath(); ctx.arc(p.x, p.y, 32, 0, 7); ctx.fill(); ctx.stroke();
      emoji(FRUIT[o].ico, p.x, p.y, 32);
      if (testing) {
        ctx.fillStyle = 'rgba(11,22,38,.8)'; ctx.beginPath(); ctx.roundRect(p.x + 38, p.y - 8, 52, 16, 6); ctx.fill();
        ctx.fillStyle = win ? (row.ok ? '#6dff9c' : '#ff7a62') : '#ffd34d'; ctx.beginPath(); ctx.roundRect(p.x + 38, p.y - 8, Math.max(0.1, 52 * clamp(shown / maxS, 0, 1)), 16, 6); ctx.fill();
      }
      if (testing && fill > 0) label(String(Math.round(shown)), p.x + 64, p.y - 20, { size: narrow ? 11 : 13, color: '#ffe58a' });
    });
    // 水果卡
    const cardX = testing ? mix(-80, 74, clamp(t / 0.3, 0, 1)) : 74;
    ctx.save(); ctx.translate(cardX, 300); ctx.rotate(testing ? Math.sin(time * 3) * 0.04 : 0);
    ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(-52, -70, 104, 140, 16); ctx.fill(); ctx.stroke();
    if (card) emoji(FRUIT[card].ico, 0, -6, 58);
    else { ctx.fillStyle = '#c9b892'; ctx.font = `800 48px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, -4); }
    if (testing && t >= 1.2) { ctx.font = `40px ${FONT}`; ctx.fillText(row.ok ? '✅' : '❌', 30, 46); }
    ctx.restore();
    label(T('水果卡', 'Fruit card'), 74, 392, { size: narrow ? 11 : 13, color: '#fff3d6' });
    // 機器人
    const mood = testing && t >= 1.2 ? (row.ok ? 'good' : 'bad') : ai.stage === 'result' ? (ai.exam.pass ? 'good' : 'bad') : '';
    drawRobot(660, 340, mood === 'good', mood);
    const by = narrow ? 612 : 248, tail = !narrow; // 窄螢幕：泡泡放到機器人下面，才不會蓋住水果
    if (testing && t >= 1.2) bubble(row.ok ? T(`是${FRUIT[row.pick].ico}！`, `It’s a ${FRUIT[row.pick].ico}!`) : T(`是${FRUIT[row.pick].ico}！我很確定！`, `It’s a ${FRUIT[row.pick].ico}! I’m sure!`), 660, by, row.ok ? '#d9ffe6' : '#ffe1dc', tail);
    else if (ai.stage === 'build') bubble(T('接好線，考考我！', 'Wire me up and test me!'), 660, by, '#f6efe2', tail);
    else if (ai.stage === 'result') bubble(ai.exam.pass ? T('我學會了！', 'I learned it!') : T('咦？我答錯了嗎？', 'Huh? Did I get it wrong?'), 660, by, ai.exam.pass ? '#d9ffe6' : '#ffe1dc', tail);
    drawParts();
    if (ai.m === 2) label(T(`修理第 ${Math.min(ai.round + 1, M.BREAKS.length)} / ${M.BREAKS.length} 個`, `Repair ${Math.min(ai.round + 1, M.BREAKS.length)} / ${M.BREAKS.length}`), 660, narrow ? 40 : 470, { size: narrow ? 12 : 14, color: '#ffd9a8' });
    if (ai.stage === 'build' && !ai.tested && Object.values(ai.w).every((v) => !v)) { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('👆 點連線讓它變粗', '👆 Tap a line to thicken it'), 350, 575, { size: narrow ? 13 : 16, color: `rgba(255,243,214,${0.6 + 0.4 * k})` }); }
  }

  // ---------- 版面 ----------
  function linkTalk() {
    const lv = lvNow(), S = st();
    if (cg.stage === 'ready') return L(READY[lv.id]) + (cg.fails >= 1 && cg.last ? ` ${L(LOSE_FIX[cg.last] || LOSE_FIX.timeout)}` : '');
    if (cg.stage === 'win') return cg.demo ? T('看到了嗎？<b>挑最粗、最亮的路</b>，避開黃色斑塊和打結的神經元。<b>換你試試看！</b>', 'See? <b>Pick the thickest, brightest path</b> and avoid yellow plaques and tangled neurons. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (cg.stage === 'lose') return `${T('<b>三次都想不起來</b>，這一關沒過。', '<b>Forgot three times</b>, so this level is not cleared.')} ${L(LOSE_FIX[cg.last] || LOSE_FIX.timeout)}${cg.fresh === 'alz' ? T(' 你拿到一張<b>紀錄卡</b>：1906 年，阿茲海默醫師的發現。', ' You got a <b>record card</b>: Dr Alzheimer’s discovery in 1906.') : ''}`;
    if (cg.demo) return T('看隊長示範：<b>挑最粗、最亮的路</b>，避開黃色斑塊和打結的神經元。', 'Watch the Captain: <b>pick the thickest, brightest path</b>, avoiding yellow plaques and tangled neurons.');
    if (cg.noteT > 0) {
      if (cg.note === 'recall') return S.done === 1 && cg.lv === 0 ? T('<b>想起來了！</b>你看，剛剛走過的路<b>變粗了</b>！下一次訊號會跑得更快。', '<b>Remembered!</b> Look, the path you used just got <b>thicker</b>! Next time the signal will be faster.') : T('<b>想起來了！</b>走過的路又變粗一點。', '<b>Remembered!</b> The path got a bit thicker again.');
      if (cg.note === 'block') return T('有新的<b>斑塊</b>或<b>糾結</b>長出來了！畫之前先看看路有沒有被擋住。', 'A new <b>plaque</b> or <b>tangle</b> just grew! Check whether your path is blocked before you draw.');
      if (OOPS[cg.note]) return L(OOPS[cg.note]);
    }
    if (S.sig) return S.sig.energy < 0.3 ? T('訊號<b>快沒力了</b>……', 'The signal is <b>running out of strength</b>…') : T('訊號出發了！<b>路越粗，跑得越快。</b>', 'The signal is off! <b>The thicker the path, the faster it goes.</b>');
    if (!S.req) return T('準備……', 'Get ready…');
    const k = S.nodes[S.req.cue].k;
    const ask = T(`看到<b>${M.CUE_ICO[k]} ${L(CUE_NAME[k])}</b>了！把訊號送到「<b>${M.MEM_ICO[k]} ${L(MEM_NAME[k])}</b>」！`, `You see the <b>${M.CUE_ICO[k]} ${L(CUE_NAME[k])}</b>! Send the signal to <b>${M.MEM_ICO[k]} ${L(MEM_NAME[k])}</b>!`);
    if (S.req.left < 3.5) return T('<b>快想起來！</b>時間快到了！', '<b>Quick, remember!</b> Time is nearly up!');
    return ask;
  }
  function aiTalk() {
    const m = mis();
    if (ai.stage === 'test') return T('考試中……小小 AI 看到水果的特徵，<b>沿著連線把分數加起來</b>，分數最高的就是它的答案。', 'Testing… the tiny AI looks at the fruit’s features and <b>adds up the scores along the wires</b>. The highest score is its answer.');
    if (ai.stage === 'result' && ai.exam) {
      if (ai.exam.pass) {
        if (ai.m === 0) return T('<b>答對了！</b>你調的就是<b>權重</b>：線越粗，那個特徵越重要。類神經網路就是用很多很多權重，模仿大腦裡連結的強弱。', '<b>Correct!</b> What you just set are <b>weights</b>: the thicker the wire, the more that feature counts. Artificial neural networks use lots and lots of weights to copy how strong the brain’s connections are.');
        if (ai.m === 1) return T('<b>三種都分對了！</b>只看一個特徵會搞混，<b>把好幾個特徵加起來</b>才分得清楚。你拿到一張紀錄卡：1958 年的感知器！', '<b>All three right!</b> One feature alone gets confusing, but <b>adding several features together</b> sorts them out. You got a record card: the 1958 Perceptron!');
        if (ai.round < M.BREAKS.length) return T('<b>修好了！</b>線接回去，小小 AI 就不再亂講。下一個壞掉的 AI 來了！', '<b>Fixed!</b> With the wire reconnected, the tiny AI stops making things up. Here comes the next broken AI!');
        return T('<b>三個都修好了！</b>大腦的路被斑塊擋住，記憶就找不到；AI 的線斷了，它就會很有自信地亂講。兩個都告訴我們：<b>連結最重要</b>！（不過大腦和 AI 其實很不一樣喔。）', '<b>All three repaired!</b> When plaques block the brain’s paths, memories cannot be found; when an AI’s wires break, it confidently makes things up. Both show that <b>connections matter most</b>! (But brains and AIs are really very different.)');
      }
      const bad = ai.exam.rows.find((r) => !r.ok), c = FRUIT[bad.card], p = FRUIT[bad.pick], feats = M.FRUITS[bad.card].map((f) => `${FEAT[f].ico} ${L(FEAT[f].name)}`).join(T('、', ' and '));
      if (ai.m === 2) return T(`它很肯定地說 ${c.ico} 是 ${p.ico}——<b>說錯了還很有自信</b>！AI 說出聽起來很像真的、其實是錯的答案，叫做 AI 的「<b>幻覺</b>」。${c.ico} 是${feats}，哪一條線斷了？`, `It says the ${c.ico} is a ${p.ico}, and it is sure! <b>Wrong, but confident</b>. When an AI says something that sounds right but is wrong, people call it an AI “<b>hallucination</b>”. The ${c.ico} is ${feats}: which wire is broken?`);
      if (!bad.sure && bad.pick === bad.card) return T(`${c.ico} 和別的水果<b>分數一樣高</b>，它只好用猜的。讓 ${c.ico} 的線再粗一點！`, `The ${c.ico} <b>scored the same</b> as another fruit, so it had to guess. Make the ${c.ico}’s wires a bit thicker!`);
      return T(`它把 ${c.ico} 認成 ${p.ico} 了${bad.sure ? '' : '（分數一樣高，用猜的）'}。${c.ico} 是${feats}：讓這些線接到 ${c.ico} <b>粗一點</b>，接到 ${p.ico} 的細一點。`, `It thought the ${c.ico} was a ${p.ico}${bad.sure ? '' : ' (a tie, so it guessed)'}. The ${c.ico} is ${feats}: make those wires to the ${c.ico} <b>thicker</b>, and the ones to the ${p.ico} thinner.`);
    }
    return L(MISSION_TEXT[ai.m].intro);
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('科學紀錄卡', 'Science record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${r.year}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function statusHtml() {
    const S = st(), lv = lvNow();
    return `<div class="status" id="status"><span class="hearts" aria-label="${T(`還有 ${S.hearts} 顆愛心`, `${S.hearts} hearts left`)}">${'❤️'.repeat(Math.max(0, S.hearts))}${'🤍'.repeat(M.HEARTS - Math.max(0, S.hearts))}</span><span class="prog"><i style="width:${(100 * S.done) / lv.need}%"></i></span><b>🧠 ${S.done} / ${lv.need}</b></div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    $('.stage')?.classList.toggle('free', tab === 'link' ? cg.stage !== 'play' : ai.stage === 'result' && !!ai.exam?.pass); // 手機：不在玩的時候畫布不黏在上面，捲到下面的清單不會被蓋住
    if (tab === 'link') {
      const lv = lvNow(), top = unlockedLevel(), stg = cg.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <p class="lvname">${LEVEL_TEXT[lv.id].ico} ${T(`第 ${cg.lv + 1} 關：`, `Level ${cg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}<small>${T(`想起 ${lv.need} 次・每次 ${lv.patience} 秒`, `Remember ${lv.need} times · ${lv.patience} s each`)}</small></p>
        ${stg === 'ready' ? `<button class="cta" id="go" type="button">🧠 ${T('開始接線！', 'Start wiring!')}</button>${cg.fails >= 2 ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${stg === 'play' ? `${statusHtml()}
          <div class="pad2"><button class="ghost wide" id="undo" type="button" ${cg.demo ? 'disabled' : ''}>↩ ${T('退一步', 'Back one')}</button><button class="ghost wide" id="clear" type="button" ${cg.demo ? 'disabled' : ''}>🧽 ${T('擦掉重畫', 'Rub out')}</button></div>
          <p class="keys">${T('用手指畫，或一個一個點神經元。鍵盤：數字鍵選下一個神經元、Backspace 退一步、Enter 送出', 'Draw with your finger, or tap the neurons one by one. Keyboard: number keys pick the next neuron, Backspace goes back, Enter sends')}</p>` : ''}
        ${stg === 'win' ? (cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：教小小 AI →', 'Next: teach the tiny AI →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`) : ''}
        ${stg === 'lose' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${cg.fails >= 2 && !cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels four" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || stg === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${cleared.includes(i) ? '<i>★</i>' : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startLevel());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('ai'));
      $('#undo')?.addEventListener('click', undo);
      $('#clear')?.addEventListener('click', clearPath);
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      linkKey = ''; updateLink(true);
    } else {
      const m = mis(), stg = ai.stage, ex = ai.exam;
      const done = [aiDone.two, aiDone.three, aiDone.fix];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${aiTalk()}</p></div>
        <p class="lvname">🤖 ${T(`任務 ${ai.m + 1}：`, `Mission ${ai.m + 1}: `)}${L(MISSION_TEXT[ai.m].name)}${ai.m === 2 ? `<small>${T(`修好 ${Math.min(ai.round, M.BREAKS.length)} / ${M.BREAKS.length} 個`, `${Math.min(ai.round, M.BREAKS.length)} / ${M.BREAKS.length} repaired`)}</small>` : ''}</p>
        <div class="wgrid" role="group" aria-label="${T('連線的粗細（權重），點一下變粗，到 3 再點變回 0', 'Wire thickness (weights): tap to thicken, after 3 it goes back to 0')}" style="--n:${m.feats.length}">
          <span></span>${m.feats.map((f) => `<span class="wh" title="${L(FEAT[f].name)}">${FEAT[f].ico}<small>${L(FEAT[f].name)}</small></span>`).join('')}
          ${m.outs.map((o) => `<span class="wo">${FRUIT[o].ico}</span>${m.feats.map((f) => { const v = ai.w[M.wkey(f, o)] || 0; return `<button type="button" class="w${v}" data-f="${f}" data-o="${o}" aria-label="${T(`${L(FEAT[f].name)}接到${L(FRUIT[o].name)}，粗細 ${v}`, `${L(FEAT[f].name)} to ${L(FRUIT[o].name)}, weight ${v}`)}" ${stg === 'test' ? 'disabled' : ''}><i style="--v:${v}"></i><b>${v}</b></button>`; }).join('')}`).join('')}
        </div>
        ${stg !== 'result' || !ex?.pass ? `<button class="cta" id="test" type="button" ${stg === 'test' ? 'disabled' : ''}>🧪 ${T('考考小小 AI', 'Test the tiny AI')}</button>` : ''}
        ${ai.rows.length ? `<div class="chips" aria-label="${T('考試結果', 'Test results')}">${ai.rows.map((r) => `<span class="${r.ok ? 'ok' : 'no'}">${r.ok ? '✅' : '❌'} ${FRUIT[r.card].ico}→${FRUIT[r.pick].ico}${r.sure ? '' : ' 🤔'}</span>`).join('')}</div>` : ''}
        ${stg === 'result' && ex?.pass ? (ai.m < 2 ? `<button class="cta next" id="nextm" type="button">${T(`下一個任務：${L(MISSION_TEXT[ai.m + 1].name)} →`, `Next mission: ${L(MISSION_TEXT[ai.m + 1].name)} →`)}</button>`
    : ai.round < M.BREAKS.length ? `<button class="cta next" id="nextr" type="button">${T('下一個壞掉的 AI →', 'Next broken AI →')}</button>`
      : `<div class="badge"><span class="big">🏅</span><b>${T('AI 修理師', 'AI repairer')}</b><span>${T('三個任務都完成了！', 'All three missions done!')}</span></div><button class="ghost" id="again" type="button">⟲ ${T('從任務 1 再玩', 'Play again from mission 1')}</button>`) : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">${MISSION_TEXT.map((t2, i) => `<li class="${done[i] ? 'done' : ''}">${L(t2.name)}${i === 2 ? `<em>${Math.min(aiDone.round || 0, M.BREAKS.length)} / ${M.BREAKS.length}</em>` : ''}</li>`).join('')}</ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => tapWeight(b.dataset.f, b.dataset.o); });
      $('#test')?.addEventListener('click', runTest);
      $('#nextm')?.addEventListener('click', () => aiStart(ai.m + 1));
      $('#nextr')?.addEventListener('click', () => aiStart(2, ai.round));
      $('#again')?.addEventListener('click', () => aiStart(0));
      updateAi();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let linkKey = '';
  function updateLink(force = false) {
    if (tab !== 'link' || !$('#talk')) return;
    const S = st(), talk = linkTalk();
    const key = `${talk}|${S.hearts}|${S.done}|${cg.stage}|${cg.path.length}`;
    if (key === linkKey && !force) return; linkKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const s2 = $('#status'); if (s2 && cg.stage === 'play') s2.outerHTML = statusHtml();
    canvas?.setAttribute('aria-label', T(`大腦的神經元網路。${L(LEVEL_TEXT[lvNow().id].name)}：想起來 ${S.done} 次，共要 ${lvNow().need} 次，還有 ${S.hearts} 顆愛心。`, `A network of neurons in the brain. ${L(LEVEL_TEXT[lvNow().id].name)}: remembered ${S.done} of ${lvNow().need} times, ${S.hearts} hearts left.`));
  }
  function updateAi() {
    if (tab !== 'ai') return;
    canvas?.setAttribute('aria-label', T(`小小 AI 的連線圖：左邊是特徵，右邊是水果，線越粗權重越大。任務 ${ai.m + 1}。`, `The tiny AI’s wiring: features on the left, fruits on the right; thicker wires have bigger weights. Mission ${ai.m + 1}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') { resetLevel(); }
    if (ai.stage === 'test') { ai.stage = 'build'; ai.rows = []; }
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('腦袋裡的雲端硬碟', 'The cloud drive in your head')}</p>
          <h1>${T('大腦<em>接線員</em>', 'Brain <em>switchboard</em>')}</h1>
          <p class="sub">${T('看到蛋糕就想起生日派對，是因為大腦裡的神經元把訊號一個傳一個！常走的路會變成高速公路；路被堵住，記憶就找不到。', 'You see a cake and remember a birthday party because the neurons in your brain pass a signal along, one to the next! Paths you use a lot become highways; when a path is blocked, the memory cannot be found.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="link" aria-selected="${tab === 'link'}"><span class="n">1</span><span class="t">🧠 ${T('記憶接線員', 'Memory switchboard')}<small>${T('把訊號送到「想起來」', 'Send the signal to the memory')}</small></span></button>
          <button type="button" role="tab" data-tab="ai" aria-selected="${tab === 'ai'}"><span class="n">2</span><span class="t">🤖 ${T('教小小 AI', 'Teach the tiny AI')}<small>${T('調整連線的權重', 'Adjust the weights')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖：真的大腦大約有 860 億個神經元', 'Illustration: a real brain has about 86 billion neurons')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('大腦連結的三個祕密', 'Three secrets of brain connections')}</h2>
          <div class="steps">
            <article><div class="ico">🌳</div><h3>${T('神經元像一棵小樹', 'A neuron is like a little tree')}</h3><p>${T('神經元的<b>樹突</b>像樹枝，負責收訊號；<b>軸突</b>像長長的電線，把訊號送出去；兩個神經元碰頭的小縫叫<b>突觸</b>。你的大腦大約有 860 億個神經元！', 'A neuron’s <b>dendrites</b> are like branches that collect signals; its <b>axon</b> is like a long wire that sends the signal on; the tiny gap where two neurons meet is a <b>synapse</b>. Your brain has about 86 billion neurons!')}</p></article>
            <article><div class="ico">🛣️</div><h3>${T('常走的路變高速公路', 'Busy paths become highways')}</h3><p>${T('常常一起工作的神經元，連結會變強；很久不用的連結會變弱。所以多練習的事會越來越快。類神經網路 AI 用<b>權重</b>這個數字，模仿連結的強弱。', 'Neurons that often work together build stronger connections, and connections that go unused grow weaker. That is why practice makes things quicker. Neural-network AIs use numbers called <b>weights</b> to copy how strong a connection is.')}</p></article>
            <article><div class="ico">🧩</div><h3>${T('路被堵住，記憶就找不到', 'Blocked paths, lost memories')}</h3><p>${T('阿茲海默症的大腦裡，<b>類澱粉蛋白</b>在神經元外面黏成斑塊，<b>Tau 蛋白</b>在神經元裡面纏成糾結，神經元之間的訊息就傳不好。最早受影響的，常是管記憶的地方。', 'In a brain with Alzheimer’s disease, <b>amyloid</b> sticks together into plaques outside neurons and <b>tau</b> twists into tangles inside them, so messages between neurons do not get through well. The parts that handle memory are often affected first.')}</p></article>
          </div>
          <p class="more">${T('有些爺爺奶奶會忘記事情，是因為腦袋裡的路被堵住了，這不是他們的錯。多陪他們聊天、有耐心，就是很棒的幫忙。科學家也正在用 AI 分析腦部影像和資料，想更早發現、找出更好的辦法。', 'Some grandmas and grandpas forget things because paths in their brains are blocked. It is not their fault. Chatting with them and being patient is a great way to help. Scientists are also using AI to study brain scans and data, hoping to spot the disease earlier and find better ways to help.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：神經元怎麼傳訊息、AI 怎麼模仿大腦、AI 為什麼會「幻覺」，還有阿茲海默症的記憶為什麼找不到。', 'This experiment game goes with this episode of Science Good Listen: how neurons pass messages, how AI copies the brain, why AI “hallucinates”, and why memories get lost in Alzheimer’s disease.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的身體樂園島聽故事', 'Listen on Body Park Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); linkKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      if (tab === 'link') linkDown(e);
      else { const hit = lineHit(wx(e.offsetX), wy(e.offsetY)); if (hit) tapWeight(hit[0], hit[1]); else if (ai.stage !== 'test') { ac(); } }
    };
    canvas.onpointermove = (e) => { if (tab === 'link') linkMove(e); };
    canvas.onpointerup = canvas.onpointercancel = () => { if (tab === 'link') linkUp(); };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤（玩法一）：數字鍵選下一個神經元、Backspace 退一步、Esc 擦掉、Enter 送出或開始
  window.addEventListener('keydown', (e) => {
    if (tab !== 'link' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (cg.stage === 'play' && !cg.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], button') && !onBody) { if (!/^[1-9]$/.test(e.key)) return; }
      if (/^[1-9]$/.test(e.key)) { const list = choices(), id = list[+e.key - 1]; cg.kbd = true; if (id) extend(id); e.preventDefault(); }
      else if (e.key === 'Backspace') { cg.kbd = true; undo(); e.preventDefault(); }
      else if (e.key === 'Escape') { clearPath(); e.preventDefault(); }
      else if (e.key === 'Enter' && onBody) { const end = cg.path[cg.path.length - 1]; if (end && st().nodes[end].kind === 'mem') fireNow(); e.preventDefault(); }
      else if (onBody && /^Arrow|Tab/.test(e.key) === false && e.key.length === 1) cg.kbd = true;
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startLevel(); e.preventDefault(); }
  });
  window.addEventListener('blur', () => { if (cg.drawing) linkUp(); });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'link') { stepLink(dt); drawLink(); } else { stepAi(dt); drawAi(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared.length) { cg.lv = unlockedLevel(); cg.st = M.create(cg.lv); }
  if (ai.m > 0) aiStart(ai.m, 0);
  render();
  requestAnimationFrame(frame);
  // 手機：捲到紀錄卡時畫布不再黏在上面，才不會蓋住卡片
  function unstickNearDex() {
    const stage = $('.stage'), dex = $('.dex'); if (!stage) return;
    stage.classList.toggle('past', !!dex && dex.getBoundingClientRect().top < stage.offsetHeight + 24);
  }
  addEventListener('scroll', unstickNearDex, { passive: true });
  addEventListener('resize', unstickNearDex);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__brainlink = { cg, ai, M, startLevel, retry, demo, selectLevel, setTab, extend, undo, clearPath, fireNow, choices, tapWeight, runTest, aiStart, finishTest, get st() { return cg.st; }, play(i) { if (i !== undefined) { cg.lv = i; } resetLevel(); cg.auto = true; startLevel(); }, solve(w) { Object.assign(ai.w, w); ai.exam = null; ai.stage = 'build'; renderPanel(); }, get records() { return records; }, get cleared() { return cleared; }, get aiDone() { return aiDone; }, get cam() { return cam; } };
})();
