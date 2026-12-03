'use strict';
// 樹冠刺客角鵰——停下來豎起大餅臉聽、在樹枝間急轉、把獵物拔起來、回巢撕成小條餵寶寶（樹冠刺客角鵰），
// 再用眼鏡猴、水豚、霍加狓的怪本領過三個小任務（雨林怪咖檔案）。規則和數字來自 canopyhunt-model.js。
(() => {
  const C = window.CONFIG, M = window.CanopyModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'hunt';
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
    first: { ico: '🦥', name: ['第一次打獵', 'First hunt'], short: ['第一次', 'First'] },
    heavy: { ico: '⚖️', name: ['太重抓不動', 'Too heavy to lift'], short: ['太重', 'Heavy'] },
    weave: { ico: '🌿', name: ['樹枝迷宮', 'Branch maze'], short: ['樹枝', 'Branches'] },
    hop: { ico: '🐒', name: ['猴子會跳走', 'Jumpy monkeys'], short: ['猴子', 'Monkeys'] },
    half: { ico: '🌗', name: ['森林剩一半', 'Half the forest gone'], short: ['剩一半', 'Half'] },
  };
  const PREY_TEXT = { sloth: { ico: '🦥', name: ['樹懶', 'Sloth'] }, monkey: { ico: '🐒', name: ['捲尾猴', 'Capuchin'] }, capy: { ico: '🌊', name: ['水豚', 'Capybara'] } };
  const READY = {
    first: ['寶寶在巢裡餓了！雨林的葉子好密，<b>看不到</b>獵物。先<b>放開手指</b>讓角鵰停下來，牠會豎起<b>「大餅臉」</b>聽聲音；聽到了，<b>按住畫面</b>往記號飛過去，撞上去就抓住！', 'The chick in the nest is hungry! The rainforest leaves are so thick that you <b>can’t see</b> the prey. <b>Let go</b> so the eagle stops and raises its <b>“dish face”</b> to listen. When you hear something, <b>hold the screen</b> to fly to the mark and grab it!'],
    heavy: ['河邊有一隻動物<b>好吵</b>……先停下來<b>聽清楚是誰、有多重</b>。角鵰最多抓得起跟自己差不多重的獵物，大約 <b>9 公斤</b>。', 'Something by the river is <b>very noisy</b>… Stop and <b>listen to who it is and how heavy</b>. A harpy eagle can lift prey about as heavy as itself, around <b>9 kg</b>.'],
    weave: ['這片樹林<b>樹枝好多</b>！角鵰的翅膀<b>短短寬寬</b>，可以在樹枝之間急轉彎。<b>手指放近一點</b>就會飛慢一點，慢慢繞過去。', 'This patch of forest is <b>full of branches</b>! The harpy’s wings are <b>short and broad</b>, so it can turn sharply between them. <b>Keep your finger close</b> to fly slower and weave around.'],
    hop: ['猴子叫完常常<b>跳到別棵樹</b>！聽到就快出發；記號變成<b>灰色的「?」</b>就是牠跳走了，停下來再聽一次。', 'Monkeys often <b>jump to another tree</b> after calling! Set off as soon as you hear one. If the mark turns into a <b>grey “?”</b>, it has moved: stop and listen again.'],
    half: ['這裡的森林<b>被砍掉一半</b>，近的地方沒有獵物了，要飛過空地到<b>很遠的樹林</b>打獵。<b>天黑以前</b>要讓寶寶吃飽！', 'Half of this forest <b>has been cut down</b>. There is no prey nearby any more, so you must fly across the clearing to the <b>far forest</b>. Feed the chick <b>before dark</b>!'],
  };
  const FAIL = {
    dark: ['<b>天黑了，寶寶還餓著肚子……</b>', '<b>It got dark and the chick is still hungry…</b>'],
    crash: ['<b>撞傷羽毛了！</b>在樹枝之間飛太快，三根羽毛都受傷了。', '<b>Feathers damaged!</b> Flying too fast between the branches hurt all three feathers.'],
    heavy: ['<b>拉傷了！</b>一直硬拔太重的獵物，角鵰受傷了。', '<b>Strained!</b> Pulling and pulling at prey that was far too heavy hurt the eagle.'],
  };
  const FIX = {
    dark: ['改進：<b>先停下來聽</b>，挑<b>最近、抓得動</b>的獵物；抓到就直接回巢。', 'Fix: <b>stop and listen first</b>, pick the <b>nearest prey you can lift</b>, and fly straight home once you have it.'],
    crash: ['改進：靠近樹枝時<b>手指放在角鵰旁邊</b>，牠就會飛慢一點、轉彎繞過去。', 'Fix: near branches, <b>keep your finger close to the eagle</b> so it flies slower and turns around them.'],
    heavy: ['改進：看清楚記號上的<b>公斤數</b>，超過 9 公斤就按<b>✋ 放手</b>。', 'Fix: read the <b>kg</b> on the mark. Over 9 kg? Press <b>✋ Let go</b>.'],
  };
  const WIN = {
    first: ['<b>寶寶吃飽了！</b>兇猛的角鵰回到巢裡，把肉撕成<b>小條</b>，一口一口溫柔地餵寶寶。', '<b>The chick is full!</b> The fierce eagle tore the meat into <b>little strips</b> and gently fed the chick bite by bite.'],
    heavy: ['<b>你沒有被吵鬧的水豚騙到！</b>水豚大約 50 公斤，比角鵰重好幾倍，抓了也飛不起來。', '<b>The noisy capybara didn’t fool you!</b> At about 50 kg it is several times heavier than the eagle, so it could never be lifted.'],
    weave: ['<b>好會轉彎！</b>短短寬寬的翅膀加上長長的尾巴，像船舵一樣在樹枝之間急轉。', '<b>Great turning!</b> Short, broad wings and a long tail work like a rudder for sharp turns between branches.'],
    hop: ['<b>連跳來跳去的猴子都抓到了！</b>樹懶和猴子都是住在樹上的動物，也是角鵰最主要的食物。', '<b>You even caught jumpy monkeys!</b> Sloths and monkeys live up in the trees, and they are the harpy eagle’s main food.'],
    half: ['<b>你在天黑前餵飽寶寶了！</b>可是科學家發現：森林被砍掉<b>超過一半</b>的地方，角鵰爸媽常常帶不回足夠的食物，寶寶就長不大。', '<b>You fed the chick before dark!</b> But scientists found that where <b>more than half</b> of the forest is cut down, harpy parents often can’t bring back enough food, and chicks don’t make it.'],
  };
  const NOTE = {
    hop: ['猴子<b>跳走了</b>！灰色的「?」是牠剛剛的位置，停下來再聽一次。', 'The monkey <b>jumped away</b>! The grey “?” is where it was. Stop and listen again.'],
    escape: ['猴子<b>掙脫跑掉了</b>！下次要拔快一點。', 'The monkey <b>wriggled free</b>! Pull faster next time.'],
    bonk: ['<b>啪！撞到樹枝了！</b>飛太快了。手指放近一點，飛慢一點。', '<b>Whack! You hit a branch!</b> Too fast. Keep your finger closer to fly slower.'],
    heavy: ['<b>拉傷了，少一根羽毛！</b>水豚太重了，誰都抓不動。', '<b>Strained, one feather lost!</b> The capybara is far too heavy to lift.'],
    drop: ['放手了。挑一隻<b>抓得動</b>的吧！', 'Let go. Pick something you <b>can lift</b>!'],
  };
  const REC = {
    sloth: { ico: '🦥', name: ['樹懶獵人', 'Sloth hunter'], how: ['抓到樹懶', 'Catch a sloth'], text: ['角鵰的後爪最長大約 13 公分，比很多灰熊的爪子還長，能把緊緊勾住樹枝的樹懶整隻拔起來。', 'A harpy eagle’s back talons can grow to about 13 cm, longer than many grizzly bear claws, strong enough to pull a sloth that is hooked onto a branch right off it.'] },
    monkey: { ico: '🐒', name: ['猴子獵人', 'Monkey hunter'], how: ['抓到猴子', 'Catch a monkey'], text: ['樹懶和猴子是角鵰最主要的食物，牠們都住在高高的樹冠層，角鵰常常停在樹上聽、看，再突然衝出去。', 'Sloths and monkeys are the harpy eagle’s main food. They live high in the canopy, and the eagle often perches to watch and listen before it suddenly strikes.'] },
    heavy: { ico: '⚖️', name: ['太重了！', 'Too heavy!'], how: ['試著抓水豚', 'Try to grab the capybara'], text: ['雌角鵰大約 6–9 公斤，最多能抓起跟自己差不多重的獵物；水豚是世界上最大的囓齒動物，大約 50 公斤，抓不動。', 'A female harpy weighs about 6–9 kg and can lift prey about as heavy as itself. The capybara, the world’s largest rodent, weighs around 50 kg: far too heavy.'] },
    crash: { ico: '🪶', name: ['撞到樹枝', 'Branch bump'], how: ['失敗一次', 'Fail once'], text: ['真正的角鵰翅膀比較短、尾巴長，像船舵一樣在茂密的樹林裡轉彎，從一棵樹慢慢飛到另一棵樹。', 'Real harpy eagles have fairly short wings and long tails that steer like a rudder through dense forest, moving from tree to tree.'] },
    half: { ico: '🐣', name: ['森林剩一半', 'Half a forest'], how: ['過第 5 關', 'Clear level 5'], text: ['2021 年的研究：在森林被砍掉超過一半的地方，角鵰爸媽沒辦法把寶寶餵到長大獨立，有的幼鳥甚至餓死。', 'A 2021 study found that where more than half the forest was lost, harpy parents could not feed their young until they were independent, and some young eagles starved.'] },
  };
  const REC_ORDER = ['sloth', 'monkey', 'heavy', 'crash', 'half'];

  // ---------- 狀態 ----------
  let records = load('kidsci-canopyhunt-records', []).filter((k) => REC[k]);
  let best = load('kidsci-canopyhunt-levels', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let oddDone = load('kidsci-canopyhunt-odd', {}); if (typeof oddDone !== 'object' || !oddDone || Array.isArray(oddDone)) oddDone = {};
  const cleared = () => Object.keys(best).map(Number).filter((i) => M.LEVELS[i] && best[i] > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const hs = { lv: 0, s: M.start(0), stage: 'ready', tries: 1, fails: 0, demo: false, auto: false, ap: null, ptr: null, keys: { x: 0, y: 0 }, taps: 0, drop: false, endT: 0, fresh: null, showRec: null, camX: 0, note: '', noteT: 0, ripples: [], heardT: 0, flyT: 0, phaseKey: '', feedFx: 0, acc: 0, hint: false, disc: 1 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); hs.fresh = id; save('kidsci-canopyhunt-records', records);
    if (tab === 'hunt') setTimeout(renderPanel, 0);
    floatText(`${REC[id].ico} ${T('新卡片！', 'New card!')}`, null, 0.3);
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
  function screech() { tone('sawtooth', 1900, 900, 0.5, 0.05); tone('sine', 2300, 1300, 0.45, 0.04, 0.02); }
  function rustle(vol = 0.12) { burst('bandpass', 2600, 1800, 0.35, vol, 0, 1.2); burst('bandpass', 3400, 2200, 0.25, vol * 0.7, 0.12, 1.2); }
  function chatter(vol = 0.06) { for (let k = 0; k < 3; k++) tone('square', 1500 + k * 140, 1100, 0.07, vol, k * 0.09); }
  function capyCall(vol = 0.1) { tone('triangle', 520, 380, 0.16, vol); tone('triangle', 520, 380, 0.16, vol, 0.22); }
  function chirp(vol = 0.05) { for (let k = 0; k < 3; k++) tone('sine', 4200, 3900, 0.05, vol, k * 0.07); }
  function cheep() { tone('sine', 2400, 3200, 0.09, 0.07); tone('sine', 2600, 3400, 0.09, 0.07, 0.13); }
  function thud() { tone('sine', 160, 50, 0.25, 0.3); burst('lowpass', 900, 200, 0.25, 0.35); try { if (!reduce && navigator.vibrate) navigator.vibrate(60); } catch { /* 沒關係 */ } }
  function sad() { tone('sine', 440, 300, 0.35, 0.12); tone('sine', 330, 200, 0.5, 0.12, 0.3); }
  function splash(vol = 0.3) { burst('bandpass', 1400, 400, 0.5, vol, 0, 0.6); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false;
  let cam = { s: 1, ox: 0, oy: 0 };
  const ODD_VIEW = { x0: -400, x1: 400, y0: -280, y1: 280 };
  const TOP = 70;   // 樹頂上面多留一點天空，巢才不會被左上角的計分板蓋住
  const huntScale = () => ch / (M.H + TOP);
  function fitHunt() {
    const lv = M.level(hs.lv), s = huntScale(), visW = cw / s;
    if (visW >= lv.W) hs.camX = (lv.W - visW) / 2;
    cam = { s, ox: -hs.camX * s, oy: TOP * s };
  }
  function fitOdd() {
    const v = ODD_VIEW, w = v.x1 - v.x0, h = v.y1 - v.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (v.x0 + w / 2) * s, oy: ch / 2 - (v.y0 + h / 2) * s };
  }
  const fit = () => (tab === 'hunt' ? fitHunt() : fitOdd());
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
  /** 飄出來的字：一樣的字合併（重新跳一次），不一樣的字往下錯開。fx/fy 是畫布上的比例位置（null＝正中間）。 */
  function floatText(text, fx = null, fy = 0.35) {
    const box = $('#float'); if (!box) return;
    for (const el of box.children) if (el.textContent === text) { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; clearTimeout(el._t); el._t = setTimeout(() => el.remove(), 1600); return; }
    const el = document.createElement('span');
    el.textContent = text;
    el.style.left = `${clamp((fx ?? 0.5) * cw, 90, Math.max(90, cw - 90))}px`;
    el.style.top = `${clamp(fy * ch + box.children.length * 50, 50, ch - 30)}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'leaf' || p.kind === 'feather') { p.vy += (p.kind === 'leaf' ? 60 : 35) * dt; p.vx *= 1 - dt * 1.5; p.vx += Math.sin(time * 4 + p.rot) * 20 * dt; }
      else if (p.kind === 'confetti') { p.vy += 140 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'drop') p.vy += 420 * dt;
      else if (p.kind === 'spark') p.vy += 60 * dt;
      else if (p.kind === 'bubble') { p.vy -= 30 * dt; p.vx += Math.sin(time * 6 + p.rot) * 10 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = Math.min(1, (p.life / p.max) * 2);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = a;
      if (p.kind === 'leaf') { ctx.fillStyle = p.col || '#3f9b4a'; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.45, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-p.r, 0); ctx.lineTo(p.r, 0); ctx.stroke(); }
      else if (p.kind === 'feather') { ctx.fillStyle = p.col || '#e8ecef'; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.3, 0, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(0, 0, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'drop') { ctx.fillStyle = '#cdeefc'; ctx.beginPath(); ctx.arc(0, 0, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'bubble') { ctx.strokeStyle = 'rgba(220,245,255,.85)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'meat') { ctx.fillStyle = '#c8453a'; ctx.beginPath(); ctx.roundRect(-p.r, -p.r * 0.3, p.r * 2, p.r * 0.6, 2); ctx.fill(); }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y, n = 60) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 260); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.4, 2.4), cols[i % cols.length]); }
  }
  function leaves(x, y, n = 10) { for (let i = 0; i < n; i++) puff(x, y, rnd(-90, 90), rnd(-120, 10), 'leaf', rnd(4, 8), rnd(0.9, 1.6), ['#3f9b4a', '#5cb85c', '#2e7d3a', '#7cc46b'][i % 4]); }

  // ---------- 畫動物 ----------
  /** 角鵰（側面）：(0,0) 是身體中間，往右看。listen 0–1：面盤羽毛和冠羽豎起來的程度。 */
  function drawEagle(flap, listen, opts = {}) {
    const k = opts.scale || 1;
    ctx.save(); ctx.scale(k, k);
    // 尾巴：長長的、有黑白橫紋
    ctx.fillStyle = '#4b525c'; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-38, 4); ctx.lineTo(-38, 12); ctx.lineTo(-10, 8); ctx.fill();
    ctx.fillStyle = '#d9dde2'; for (const x of [-20, -30]) ctx.fillRect(x, 3, 4, 8);
    // 腳和爪子
    ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    for (const dx of [0, 7]) { ctx.beginPath(); ctx.moveTo(dx, 8); ctx.lineTo(dx + 1, 19); ctx.stroke(); }
    ctx.strokeStyle = '#1d1f24'; ctx.lineWidth = 2.2;
    for (const dx of [0, 7]) for (const [a, b] of [[5, 4], [-2, 6], [2, 7]]) { ctx.beginPath(); ctx.moveTo(dx + 1, 19); ctx.quadraticCurveTo(dx + 1 + a, 21, dx + 1 + a * 1.1, 19 + b); ctx.stroke(); }
    ctx.lineCap = 'butt';
    // 身體：灰背、白肚子、黑色胸帶
    ctx.fillStyle = '#f1f2ee'; ctx.beginPath(); ctx.ellipse(2, 3, 17, 11, 0.1, 0, 7); ctx.fill();
    ctx.fillStyle = '#5c636d'; ctx.beginPath(); ctx.ellipse(0, -2, 17, 8, 0.12, Math.PI, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = '#2a2d33'; ctx.beginPath(); ctx.ellipse(11, -3, 6, 7, 0.4, 0, 7); ctx.fill();
    // 翅膀：短、寬，有橫紋
    const wa = flap;
    ctx.save(); ctx.translate(-2, -4); ctx.rotate(-wa * 0.9);
    ctx.fillStyle = '#3d434c'; ctx.beginPath(); ctx.moveTo(8, 0); ctx.quadraticCurveTo(4, -30, -14, -32); ctx.lineTo(-22, -26); ctx.quadraticCurveTo(-22, -10, -14, 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8b939e'; ctx.lineWidth = 1.6; for (const t of [0.35, 0.65]) { ctx.beginPath(); ctx.moveTo(mix(6, -16, t), mix(-6, 0, t)); ctx.lineTo(mix(2, -20, t), mix(-28, -24, t)); ctx.stroke(); }
    ctx.restore();
    // 頭
    const hx = 14, hy = -10;
    if (listen > 0.02) { // 面盤羽毛豎起來：一圈收聲音的「大餅臉」
      ctx.fillStyle = `rgba(214,220,228,${0.9 * listen})`; ctx.beginPath(); ctx.arc(hx + 2, hy, 9 + 5 * listen, 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(120,130,145,${listen})`; ctx.lineWidth = 1.2; for (let a = 0; a < 6.28; a += 0.5) { ctx.beginPath(); ctx.moveTo(hx + 2 + Math.cos(a) * 8, hy + Math.sin(a) * 8); ctx.lineTo(hx + 2 + Math.cos(a) * (9 + 5 * listen), hy + Math.sin(a) * (9 + 5 * listen)); ctx.stroke(); }
    }
    ctx.fillStyle = '#b9c0c9'; ctx.beginPath(); ctx.arc(hx, hy, 8.5, 0, 7); ctx.fill();
    // 冠羽（兩撮）
    ctx.fillStyle = '#2a2d33';
    const up = 4 + 6 * listen;
    for (const [bx, lean] of [[hx - 4, -0.5], [hx - 1, -0.2]]) { ctx.beginPath(); ctx.moveTo(bx - 3, hy - 5); ctx.lineTo(bx + lean * 8 - 2, hy - 8 - up); ctx.lineTo(bx + 3, hy - 6); ctx.fill(); }
    // 嘴和眼睛
    ctx.fillStyle = '#25272c'; ctx.beginPath(); ctx.moveTo(hx + 6, hy - 3); ctx.quadraticCurveTo(hx + 14, hy - 2, hx + 12, hy + 4); ctx.lineTo(hx + 6, hy + 2); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(hx + 3, hy - 2, 2, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx + 3.6, hy - 2.6, 0.7, 0, 7); ctx.fill();
    ctx.restore();
  }
  /** 二趾樹懶：倒掛，(0,0) 是勾住樹枝的地方 */
  function drawSloth(sway = 0, scale = 1) {
    ctx.save(); ctx.scale(scale, scale); ctx.rotate(sway * 0.08);
    ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const x of [-10, 10]) { ctx.beginPath(); ctx.moveTo(x, 2); ctx.lineTo(x * 0.8, 14); ctx.stroke(); }
    ctx.strokeStyle = '#2f2a26'; ctx.lineWidth = 1.8; for (const x of [-10, 10]) { ctx.beginPath(); ctx.arc(x, 0, 3, Math.PI, 0); ctx.stroke(); }
    ctx.fillStyle = '#9a7a55'; ctx.beginPath(); ctx.ellipse(0, 20, 16, 11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#b8996f'; ctx.beginPath(); ctx.arc(14, 22, 8, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8d8b8'; ctx.beginPath(); ctx.ellipse(16, 23, 5.5, 4.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a2e24'; ctx.beginPath(); ctx.ellipse(15, 22, 4.5, 1.6, -0.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(14, 22, 1.2, 0, 7); ctx.arc(18.5, 23.5, 1, 0, 7); ctx.fill();
    ctx.restore(); ctx.lineCap = 'butt';
  }
  /** 捲尾猴：坐在樹枝上，(0,0) 是屁股 */
  function drawMonkey(t = 0, scale = 1) {
    ctx.save(); ctx.scale(scale, scale);
    ctx.strokeStyle = '#4a3324'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, 2); ctx.quadraticCurveTo(-18, 18, -10, 24 + Math.sin(t * 3) * 2); ctx.quadraticCurveTo(-4, 26, -6, 20); ctx.stroke();
    ctx.fillStyle = '#5a3d2a'; ctx.beginPath(); ctx.ellipse(0, -8, 9, 11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#efdcb8'; ctx.beginPath(); ctx.arc(2, -21, 7.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a2618'; ctx.beginPath(); ctx.arc(2, -24, 6, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0, -21, 1.2, 0, 7); ctx.arc(4.5, -21, 1.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#c99a7a'; ctx.beginPath(); ctx.ellipse(2.5, -17.5, 2.6, 1.6, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  /** 水豚：(0,0) 是背中間；頭在右邊。眼睛、耳朵、鼻孔排在頭頂同一條線上。 */
  function drawCapy(scale = 1, blink = 0) {
    ctx.save(); ctx.scale(scale, scale);
    ctx.fillStyle = '#8a5d3b'; ctx.beginPath(); ctx.ellipse(0, 18, 40, 18, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#9b6a45'; ctx.beginPath(); ctx.ellipse(-2, 12, 34, 11, 0, Math.PI, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = '#8a5d3b'; ctx.beginPath(); ctx.moveTo(24, 4); ctx.lineTo(30, -5); ctx.lineTo(56, -3); ctx.quadraticCurveTo(66, 2, 63, 14); ctx.lineTo(30, 26); ctx.fill();
    ctx.fillStyle = '#6e4a2f'; ctx.beginPath(); ctx.ellipse(32, -7, 4, 3.5, 0, 0, 7); ctx.fill();   // 耳朵
    ctx.fillStyle = '#1b130d'; ctx.beginPath(); ctx.ellipse(43, -3, 2.6, blink ? 0.6 : 2.4, 0, 0, 7); ctx.fill();   // 眼睛
    ctx.fillStyle = '#2b1e14'; ctx.beginPath(); ctx.ellipse(60, -1, 2, 1.4, 0, 0, 7); ctx.fill(); // 鼻孔
    ctx.fillStyle = '#5d3e27'; ctx.beginPath(); ctx.ellipse(50, 3, 5, 2.5, -0.1, 0, 7); ctx.fill();  // 鼻樑上的腺體
    ctx.restore();
  }
  /** 雛鳥：白白一團 */
  function drawChick(open, scale = 1) {
    ctx.save(); ctx.scale(scale, scale);
    ctx.fillStyle = '#fbfaf6'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(5, -10, 7.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(8, -11, 1.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a3c42'; ctx.beginPath(); ctx.moveTo(11, -11); ctx.lineTo(17, -10 - open * 3); ctx.lineTo(12, -8); ctx.fill();
    if (open > 0.2) { ctx.beginPath(); ctx.moveTo(11, -8); ctx.lineTo(17, -6 + open * 3); ctx.lineTo(12, -7); ctx.fill(); }
    ctx.restore();
  }

  // ---------- 玩法一：樹冠刺客角鵰 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(hs.lv);
  const kgOf = (k) => M.PREY[k].kg;
  function resetHunt() {
    Object.assign(hs, { s: M.start(hs.lv, 1 + Math.floor(Math.random() * 9999)), stage: 'ready', demo: false, auto: false, ap: null, ptr: null, taps: 0, drop: false, endT: 0, note: '', noteT: 0, heardT: 0, flyT: 0, phaseKey: '', feedFx: 0, acc: 0 });
    hs.keys = { x: 0, y: 0 }; hs.ripples.length = 0; parts.length = 0;
    hs.camX = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || hs.stage === 'play' || !M.LEVELS[i]) return;
    ac(); hs.lv = i; hs.tries = 1; hs.showRec = null; resetHunt(); pop(560, 0.1); renderPanel();
  }
  function startHunt(demo = false) {
    if (hs.stage === 'play') return;
    ac(); if (hs.stage !== 'ready') resetHunt();
    hs.demo = !!demo; hs.stage = 'play'; hs.showRec = null;
    if (hs.demo) hs.ap = M.makeAutopilot();
    screech(); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (hs.stage === 'play') return; hs.tries++; resetHunt(); startHunt(); }
  function demo() { if (hs.stage === 'play') return; resetHunt(); startHunt(true); }
  function tap() { if (hs.stage === 'play' && !hs.demo && (hs.s.phase === 'pull' || hs.s.phase === 'feed')) { ac(); hs.taps = Math.min(3, hs.taps + 1); } }
  function letGo() { if (hs.stage === 'play' && !hs.demo && hs.s.phase === 'pull') { ac(); hs.drop = true; } }
  function finishHunt() {
    const s = hs.s, lv = lvNow(); hs.endT = 0; stopRoar();
    hs.ptr = null; hs.keys = { x: 0, y: 0 }; hs.fresh = null;
    if (s.result === 'ok') {
      hs.stage = 'win';
      confetti(lv.nest.x, lv.nest.y - 30, 80); ding(); setTimeout(() => ding(), 260); setTimeout(cheep, 400);
      floatText(T('寶寶吃飽了！', 'Chick is full!'), null, 0.3);
      if (!hs.demo) {
        const st = M.stars(s); if (!(best[hs.lv] >= st)) { best[hs.lv] = st; save('kidsci-canopyhunt-levels', best); }
        if (lv.id === 'half') unlock('half');
      }
    } else {
      hs.stage = 'fail'; hs.fails++; sad();
      if (!hs.demo) { hs.hint = true; unlock('crash'); }
      if (s.result === 'crash') for (let i = 0; i < 14; i++) puff(s.x, s.y, rnd(-80, 80), rnd(-80, 20), 'feather', rnd(4, 8), rnd(1.2, 2.2), i % 2 ? '#e8ecef' : '#5c636d');
    }
    renderPanel();
  }
  function handleEvents() {
    const s = hs.s, lv = lvNow();
    for (const e of s.ev) {
      if (e.e === 'call') {
        const p = s.prey[e.id];
        if (e.heard) {
          hs.ripples.push({ x: e.x, y: e.y, t: 0, k: p.k, clear: s.listen });
          hs.heardT = 0;
          const near = 1 - clamp(Math.hypot(e.x - s.x, e.y - s.y) / M.HEAR_LISTEN, 0, 0.8);
          if (p.k === 'sloth') rustle(0.1 * near + 0.03); else if (p.k === 'monkey') chatter(0.05 * near + 0.02); else capyCall(0.07 * near + 0.03);
        }
      } else if (e.e === 'bonk') { thud(); leaves(e.x, e.y, 12); for (let i = 0; i < 4; i++) puff(s.x, s.y, rnd(-60, 60), rnd(-60, 0), 'feather', rnd(4, 7), rnd(1, 1.8), '#dfe3e7'); if (!reduce) shake = 0.35; note('bonk'); floatText(T('啪！🪶', 'Whack! 🪶'), (sx(s.x)) / cw, 0.25); }
      else if (e.e === 'grab') { pop(300, 0.2); tone('square', 220, 120, 0.12, 0.08); leaves(s.x, s.y, 8); floatText(T('抓住了！', 'Got it!'), sx(s.x) / cw, 0.25); }
      else if (e.e === 'tug') { pop(380 + rnd(80), 0.12); }
      else if (e.e === 'lift') { ding(); screech(); leaves(s.x, s.y - 10, 10); floatText(T('拔起來了！', 'Pulled free!'), sx(s.x) / cw, 0.25); if (!hs.demo) unlock(e.k === 'sloth' ? 'sloth' : 'monkey'); }
      else if (e.e === 'heavy') { thud(); sad(); note('heavy'); floatText(T('太重了！', 'Too heavy!'), sx(s.x) / cw, 0.25); if (!hs.demo) unlock('heavy'); }
      else if (e.e === 'escape') { chatter(0.08); note('escape'); }
      else if (e.e === 'hop') { if (s.marks[e.id]) note('hop'); }
      else if (e.e === 'drop') { pop(260, 0.1); note('drop'); }
      else if (e.e === 'home') { cheep(); }
      else if (e.e === 'strip') { pop(900 + rnd(200), 0.1); cheep(); hs.feedFx = 1; for (let i = 0; i < 3; i++) puff(lv.nest.x + 6, lv.nest.y + 6, rnd(10, 50), rnd(-70, -30), 'meat', rnd(3, 5), 0.5); floatText(`🍖 ${s.food} / ${lv.goal}`, sx(lv.nest.x) / cw, 0.3); }
      else if (e.e === 'fed') { ding(); for (let i = 0; i < 12; i++) puff(lv.nest.x, lv.nest.y - 10, rnd(-60, 60), rnd(-90, -20), 'spark', rnd(1.5, 3), rnd(0.5, 0.9)); }
      else if (e.e === 'listen') { if (!hs.demo) tone('sine', 700, 900, 0.12, 0.03); }
    }
    s.ev.length = 0;
  }
  function note(k) { hs.note = k; hs.noteT = 3; }
  function huntInput() {
    const s = hs.s;
    if (hs.demo || hs.auto) { if (!hs.ap) hs.ap = M.makeAutopilot(); return null; }
    const inp = { tx: null, ty: null, tap: false, drop: false };
    if (hs.ptr) { inp.tx = wx(hs.ptr.px); inp.ty = wy(hs.ptr.py); }
    else if (hs.keys.x || hs.keys.y) { const d = Math.hypot(hs.keys.x, hs.keys.y); inp.tx = s.x + (hs.keys.x / d) * 200; inp.ty = s.y + (hs.keys.y / d) * 200; }
    return inp;
  }
  function stepHunt(dt) {
    stepParts(dt);
    hs.noteT = Math.max(0, hs.noteT - dt);
    hs.feedFx = Math.max(0, hs.feedFx - dt * 3);
    for (let i = hs.ripples.length - 1; i >= 0; i--) { hs.ripples[i].t += dt; if (hs.ripples[i].t > 1.6) hs.ripples.splice(i, 1); }
    const lv = lvNow();
    if (hs.stage === 'play') {
      const base = huntInput();
      hs.acc += dt;
      while (hs.acc >= DT && hs.stage === 'play') {
        hs.acc -= DT;
        const inp = base || hs.ap(hs.s, DT);
        if (!base) { /* 隊長示範 */ } else { inp.tap = hs.taps > 0; inp.drop = hs.drop; if (inp.tap) hs.taps--; hs.drop = false; }
        M.step(hs.s, inp, DT, lv);
        if (hs.s.result) break;
      }
      handleEvents();
      if (hs.s.result) { finishHunt(); }
      const s = hs.s;
      hs.heardT += dt; hs.flyT = s.listen ? 0 : hs.flyT + dt;
      hs.disc += ((s.phase === 'fly' && s.listen ? 1 : s.phase === 'pull' ? 0.3 : 0) - hs.disc) * Math.min(1, dt * (reduce ? 60 : 7));
      const v = Math.hypot(s.vx, s.vy);
      if (s.phase === 'fly' && v > 60) { setRoar(clamp(v / 900, 0.04, 0.22), 380); } else setRoar(0, 200, 0.25);
    } else if (hs.stage === 'win' || hs.stage === 'fail') { hs.endT += dt; handleEvents(); }
    // 鏡頭跟著角鵰
    const s = hs.s, visW = cw / huntScale();
    if (visW < lv.W) {
      const want = clamp(s.x + s.vx * 0.5 - visW * 0.45, 0, lv.W - visW);
      hs.camX += (want - hs.camX) * (reduce ? 1 : Math.min(1, dt * 4));
      hs.camX = clamp(hs.camX, 0, lv.W - visW);
    }
    updatePlay();
  }

  // 背景的遠山樹影（固定的亂數）
  const FAR = Array.from({ length: 40 }, (_, i) => ({ x: i * 120 + rnd(-30, 30), r: rnd(50, 90), h: rnd(0, 60) }));
  const NEAR = Array.from({ length: 30 }, (_, i) => ({ x: i * 160 + rnd(-40, 40), r: rnd(70, 110), h: rnd(0, 50) }));
  const STARS = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random() * 0.5, r: rnd(0.6, 1.6), w: rnd(6.28) }));
  function skyColors(p) {
    // p：一天過了多少（0 早上 → 1 天黑）
    const stops = [[0, ['#7cc8f0', '#c9ecf7', '#e6f6e0']], [0.6, ['#7cc8f0', '#c9ecf7', '#e6f6e0']], [0.82, ['#e98a5a', '#f6c27a', '#f9e0a8']], [1, ['#1b2350', '#4b3c6e', '#8a5a6a']]];
    let a = stops[0], b = stops[stops.length - 1];
    for (let i = 0; i < stops.length - 1; i++) if (p >= stops[i][0] && p <= stops[i + 1][0]) { a = stops[i]; b = stops[i + 1]; break; }
    const t = b[0] > a[0] ? (p - a[0]) / (b[0] - a[0]) : 0;
    const lerp = (c1, c2) => { const h = (c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)); const x = h(c1), y = h(c2); return `rgb(${x.map((v, k) => Math.round(mix(v, y[k], t))).join(',')})`; };
    return a[1].map((c, k) => lerp(c, b[1][k]));
  }
  function drawTree(lv, ti, tr) {
    const [x, top, brs, kind] = tr;
    const w = kind === 'kapok' ? 22 : 14;
    // 板根
    ctx.fillStyle = kind === 'kapok' ? '#8a7666' : '#6d5340';
    ctx.beginPath(); ctx.moveTo(x - w / 2, M.GROUND - 40); ctx.quadraticCurveTo(x - w * 2.2, M.GROUND - 4, x - w * 2.6, M.GROUND + 4); ctx.lineTo(x + w * 2.6, M.GROUND + 4); ctx.quadraticCurveTo(x + w * 2.2, M.GROUND - 4, x + w / 2, M.GROUND - 40); ctx.fill();
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, kind === 'kapok' ? '#7d6a5c' : '#5c4535'); g.addColorStop(0.5, kind === 'kapok' ? '#a8927f' : '#8a6a50'); g.addColorStop(1, kind === 'kapok' ? '#6e5b4e' : '#4e3a2c');
    ctx.fillStyle = g; ctx.fillRect(x - w / 2, top, w, M.GROUND - top + 4);
    // 藤蔓
    ctx.strokeStyle = 'rgba(60,110,50,.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + w / 2, top + 30); ctx.bezierCurveTo(x + w + 6, top + 120, x - w, top + 200, x + w / 2 + 2, M.GROUND - 60); ctx.stroke();
    for (const [d, y, len, dy] of brs) {
      ctx.strokeStyle = '#5a4332'; ctx.lineCap = 'round';
      ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + d * len * 0.5, y + dy * 0.5 - 6, x + d * len, y + dy); ctx.stroke();
      ctx.strokeStyle = 'rgba(160,130,100,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 3); ctx.quadraticCurveTo(x + d * len * 0.5, y + dy * 0.5 - 9, x + d * len, y + dy - 3); ctx.stroke();
      ctx.lineCap = 'butt';
    }
  }
  /** 林下：蕨類和灌木，還有從樹上垂下來的藤 */
  function drawUnder(lv) {
    for (let x = 30; x < lv.W; x += 70) {
      if (lv.cut && x > lv.cut[0] && x < lv.cut[1]) continue;
      if (lv.river && x > lv.river[0] - 20 && x < lv.river[1] + 20) continue;
      const h = 30 + ((x * 7919) % 23), sw = reduce ? 0 : Math.sin(time * 1.5 + x) * 2;
      ctx.fillStyle = (x / 70) % 2 ? '#2f6b34' : '#3b7f3d';
      for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(x, M.GROUND + 2); ctx.quadraticCurveTo(x + k * 9 + sw, M.GROUND - h * 0.7, x + k * 16 + sw, M.GROUND - h + Math.abs(k) * 5); ctx.quadraticCurveTo(x + k * 6, M.GROUND - h * 0.4, x + 3, M.GROUND + 2); ctx.fill(); }
    }
    ctx.strokeStyle = 'rgba(70,120,55,.8)'; ctx.lineWidth = 2;
    lv.segs.forEach((g, n) => { if (g.trunk || n % 2) return; const x = (g.x1 + g.x2) / 2, y = (g.y1 + g.y2) / 2, len = 50 + (n * 37) % 60, sw = reduce ? 0 : Math.sin(time + n) * 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sw, y + len * 0.6, x + sw * 1.5, y + len); ctx.stroke(); ctx.fillStyle = '#4f9a4a'; ctx.beginPath(); ctx.ellipse(x + sw * 1.5, y + len, 4, 2.5, 0.5, 0, 7); ctx.fill(); });
  }
  const LEAF_COLS = ['#2f7a3b', '#3e9447', '#2a6b34', '#56a957'];
  function drawLeaves(lv) {
    for (const [n, f] of lv.leaves.entries()) {
      const sway = reduce ? 0 : Math.sin(time * 1.2 + n) * 1.5;
      for (let k = 0; k < 5; k++) {
        const a = k * 1.3 + n, rr = f.r * (k === 0 ? 1 : 0.62);
        const cx = f.x + (k ? Math.cos(a) * f.r * 0.5 : 0) + sway, cy = f.y + (k ? Math.sin(a) * f.r * 0.35 : 0);
        ctx.fillStyle = LEAF_COLS[(n + k) % 4]; ctx.beginPath(); ctx.ellipse(cx, cy, rr, rr * 0.72, 0, 0, 7); ctx.fill();
      }
      ctx.fillStyle = 'rgba(190,240,150,.22)'; ctx.beginPath(); ctx.ellipse(f.x - f.r * 0.25 + sway, f.y - f.r * 0.3, f.r * 0.45, f.r * 0.22, -0.3, 0, 7); ctx.fill();
    }
  }
  function drawNest(lv, s) {
    const { x, y } = lv.nest;
    ctx.fillStyle = '#6b4f33'; ctx.beginPath(); ctx.ellipse(x, y + 22, 46, 12, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 2.5; for (let k = -40; k <= 40; k += 9) { ctx.beginPath(); ctx.moveTo(x + k, y + 14); ctx.lineTo(x + k * 0.8 + 6, y + 30); ctx.stroke(); }
    ctx.save(); ctx.translate(x - 22, y + 10); ctx.scale(-1, 1);
    const open = s.phase === 'feed' || hs.feedFx > 0 ? 0.6 + 0.4 * Math.sin(time * 12) : (Math.sin(time * 2) > 0.85 ? 0.5 : 0);
    drawChick(open, 1.15); ctx.restore();
    // 寶寶的肚子
    const f = clamp(s.food / lv.goal, 0, 1);
    ctx.fillStyle = 'rgba(8,20,36,.6)'; ctx.beginPath(); ctx.roundRect(x - 44, y + 38, 88, 9, 5); ctx.fill();
    ctx.fillStyle = f >= 1 ? '#7dffa6' : '#ffb45c'; ctx.beginPath(); ctx.roundRect(x - 44, y + 38, 88 * f, 9, 5); ctx.fill();
  }
  function drawPreyAt(p, s, alpha) {
    if (alpha <= 0.01) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(p.x, p.y);
    if (p.k === 'sloth') { ctx.translate(0, -16); drawSloth(Math.sin(time + p.id), 1); }
    else if (p.k === 'monkey') { ctx.translate(0, 15); drawMonkey(time + p.id, 1); }
    else { ctx.translate(-30, 4); drawCapy(0.75, Math.sin(time * 1.7 + 1) > 0.95); }
    ctx.restore();
  }
  function drawHunt() {
    const lv = lvNow(), s = hs.s, p = clamp(s.t / lv.time, 0, 1);
    // 天空
    screen();
    const [c0, c1, c2] = skyColors(p);
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    if (p > 0.85) { for (const st of STARS) { ctx.globalAlpha = (p - 0.85) / 0.15 * (0.5 + 0.5 * Math.abs(Math.sin(time + st.w))); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(st.x * cw, st.y * ch, st.r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    // 太陽往下沉
    const sunY = mix(0.12, 0.75, p) * ch; ctx.fillStyle = p > 0.8 ? 'rgba(255,170,90,.85)' : 'rgba(255,250,215,.9)'; ctx.beginPath(); ctx.arc(cw * 0.82, sunY, 18, 0, 7); ctx.fill();
    // 遠方樹影（視差）
    const k = cam.s;
    for (const [list, f, base, col] of [[FAR, 0.25, 0.52, '#9fc9b0'], [NEAR, 0.5, 0.64, '#7aae8c']]) {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(0, ch);
      for (const t of list) { const xx = (t.x - 200 - hs.camX * f) * k; if (xx < -t.r * k * 2 || xx > cw + t.r * k * 2) continue; ctx.moveTo(xx + t.r * k, base * ch + t.h * k); ctx.arc(xx, base * ch + t.h * k, t.r * k, 0, 7); }
      ctx.fill();
      ctx.fillRect(0, (base * ch) + 40 * k, cw, ch);
    }
    world();
    // 地面
    ctx.fillStyle = '#3c5a2e'; ctx.fillRect(-500, M.GROUND, lv.W + 1000, 60);
    ctx.fillStyle = '#2f4a24'; for (let x = -100; x < lv.W + 100; x += 26) { ctx.beginPath(); ctx.moveTo(x, M.GROUND + 2); ctx.quadraticCurveTo(x + 6, M.GROUND - 18, x + 13, M.GROUND + 2); ctx.fill(); }
    if (lv.river) { const [a, b] = lv.river; ctx.fillStyle = '#3e86a8'; ctx.fillRect(a, M.GROUND - 6, b - a, 60); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = a; x <= b; x += 12) ctx.lineTo(x, M.GROUND - 6 + 2 * Math.sin(x * 0.08 + time * 2)); ctx.stroke(); }
    if (lv.cut) {
      const [a, b] = lv.cut;
      ctx.fillStyle = '#a58a5a'; ctx.fillRect(a, M.GROUND - 4, b - a, 60);
      for (let x = a + 40; x < b - 20; x += 95) { ctx.fillStyle = '#8b6a48'; ctx.fillRect(x - 9, M.GROUND - 22, 18, 22); ctx.fillStyle = '#d8b98a'; ctx.beginPath(); ctx.ellipse(x, M.GROUND - 22, 9, 3.5, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#a88660'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, M.GROUND - 22, 4.5, 1.8, 0, 0, 7); ctx.stroke(); }
      label(T('森林被砍掉的空地', 'Cleared forest'), (a + b) / 2, M.GROUND - 150, { size: 13, color: '#ffe7c2' });
    }
    // 樹幹、樹枝
    lv.trees.forEach((tr, ti) => drawTree(lv, ti, tr));
    drawUnder(lv);
    // 獵物：藏在樹葉後面；很近、抓住或被看到才看得見
    for (const pr of s.prey) {
      if (!pr.alive) continue;
      const d = Math.hypot(pr.x - s.x, pr.y - s.y);
      const a = pr.k === 'capy' ? 1 : hs.stage === 'win' || hs.stage === 'fail' ? 0.9 : clamp((M.SEE_R + 30 - d) / 40, 0, 1);
      drawPreyAt(pr, s, a);
    }
    drawLeaves(lv);
    drawNest(lv, s);
    // 天黑
    if (p > 0.55) { screen(); ctx.fillStyle = `rgba(16,18,48,${clamp((p - 0.55) / 0.45, 0, 1) * 0.42})`; ctx.fillRect(0, 0, cw, ch); world(); }
    // 聲音：一圈一圈
    for (const r of hs.ripples) {
      const a = 1 - r.t / 1.6;
      ctx.strokeStyle = r.k === 'capy' ? `rgba(130,210,255,${a})` : r.k === 'monkey' ? `rgba(255,214,120,${a})` : `rgba(200,255,170,${a})`;
      ctx.lineWidth = 3; for (const off of [0, 0.35, 0.7]) { const t = r.t - off; if (t < 0) continue; ctx.beginPath(); ctx.arc(r.x, r.y, 14 + t * 70, 0, 7); ctx.stroke(); }
    }
    // 記號
    for (const id in s.marks) {
      const mk = s.marks[id], pr = s.prey[id]; if (!pr || !pr.alive || (s.phase === 'pull' && s.grab === pr.id)) continue;   // 抓住了就不再畫記號，免得壓在角鵰身上
      const bob = reduce ? 0 : Math.sin(time * 3 + +id) * 3;
      if (mk.stale) { ctx.globalAlpha = 0.55; ctx.fillStyle = '#9aa3ad'; ctx.beginPath(); ctx.arc(mk.x, mk.y - 34 + bob, 14, 0, 7); ctx.fill(); ctx.globalAlpha = 1; label('?', mk.x, mk.y - 34 + bob, { size: 16, color: '#2a2e34', outline: 'rgba(255,255,255,.6)' }); continue; }
      const heavy = mk.k && kgOf(mk.k) > M.LIFT;
      ctx.strokeStyle = heavy ? '#ff7a62' : mk.clear ? '#ffe066' : '#ffffffaa'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.arc(mk.x, mk.y, mk.clear ? 22 : 46, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = heavy ? '#ff7a62' : '#ffe066'; ctx.beginPath(); ctx.moveTo(mk.x, mk.y - 22 + bob); ctx.lineTo(mk.x - 7, mk.y - 32 + bob); ctx.lineTo(mk.x + 7, mk.y - 32 + bob); ctx.fill();
      const txt = mk.clear && mk.k ? `${PREY_TEXT[mk.k].ico} ${L(PREY_TEXT[mk.k].name)} ${kgOf(mk.k)} kg${heavy ? ' ⚠️' : ''}` : T('? 聽不清楚', '? Not clear');
      label(txt, mk.x, mk.y - 44 + bob, { size: narrow ? 12 : 14, color: heavy ? '#ffc2b5' : '#fff6c8' });
    }
    // 聽得到的範圍
    if (hs.stage === 'play' && s.phase === 'fly') {
      const R = s.listen ? M.HEAR_LISTEN : M.HEAR_FLY;
      ctx.strokeStyle = s.listen ? 'rgba(255,240,170,.38)' : 'rgba(255,255,255,.22)'; ctx.lineWidth = 2; ctx.setLineDash([10, 10]); ctx.lineDashOffset = -time * 20;
      ctx.beginPath(); ctx.arc(s.x, s.y, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      if (s.listen) { for (let i = 0; i < 3; i++) { const t = (time * 0.8 + i / 3) % 1; ctx.strokeStyle = `rgba(255,240,170,${0.5 * (1 - t)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(s.x + 14 * s.face, s.y - 10, 60 * (1 - t) + 10, 0, 7); ctx.stroke(); } }
    }
    // 角鵰
    const v = Math.hypot(s.vx, s.vy);
    ctx.save(); ctx.translate(s.x, s.y); ctx.scale(s.face, 1);
    if (hs.stage === 'fail' && s.result === 'crash') ctx.rotate(0.6);
    if (s.stun > 0) ctx.rotate(Math.sin(time * 30) * 0.15);
    if (s.carry) { ctx.save(); ctx.translate(4, 32); if (s.carry.k === 'sloth') { ctx.translate(-2, -6); drawSloth(Math.sin(time * 6) * 0.5, 0.75); } else { ctx.translate(0, 22); ctx.rotate(0.3); drawMonkey(time, 0.75); } ctx.restore(); }
    if (s.phase === 'pull') { const pr = s.prey[s.grab]; ctx.rotate(Math.sin(time * 18) * 0.06); if (pr) { /* 正在拔 */ } }
    const flap = s.phase === 'fly' && (v > 40 || s.carry) ? Math.sin(time * (s.carry ? 14 : 11)) : s.phase === 'pull' ? Math.sin(time * 22) : -0.3;
    drawEagle(flap, hs.disc, { scale: 1.6 });
    ctx.restore();
    drawParts();
    // 拔的力氣
    if (s.phase === 'pull') {
      const pr = s.prey[s.grab], heavy = kgOf(pr.k) > M.LIFT, bx = s.x - 40, by = s.y - 64;
      ctx.fillStyle = 'rgba(8,20,36,.75)'; ctx.beginPath(); ctx.roundRect(bx, by, 80, 12, 6); ctx.fill();
      ctx.fillStyle = heavy ? '#ff6b5a' : '#7dffa6'; ctx.beginPath(); ctx.roundRect(bx, by, 80 * clamp(heavy ? (s.pullT / M.HEAVY_T) * 0.15 : s.pull, 0, 1), 12, 6); ctx.fill();
      label(heavy ? T('拔不動！', 'Won’t budge!') : T('💪 拔！', '💪 Pull!'), s.x, by - 12, { size: 15, color: heavy ? '#ffc2b5' : '#e9ffe9' });
    }
    if (s.phase === 'feed') label(T(`🍖 撕成小條：${s.fed} / ${s.strips}`, `🍖 Strips: ${s.fed} / ${s.strips}`), lv.nest.x + 70, lv.nest.y + 64, { size: 15, color: '#ffe7c2' });
    // 畫面外的記號：邊上的箭頭
    for (const id in s.marks) {
      const mk = s.marks[id], pr = s.prey[id]; if (!pr || !pr.alive || mk.stale) continue;
      const px = sx(mk.x); if (px > 0 && px < cw) continue;
      const left = px <= 0, ex = left ? 18 : cw - 18, ey = clamp(sy(mk.y), 70, ch - 30);
      screen(); ctx.fillStyle = '#ffe066'; ctx.beginPath(); if (left) { ctx.moveTo(ex - 10, ey); ctx.lineTo(ex + 6, ey - 10); ctx.lineTo(ex + 6, ey + 10); } else { ctx.moveTo(ex + 10, ey); ctx.lineTo(ex - 6, ey - 10); ctx.lineTo(ex - 6, ey + 10); } ctx.fill(); world();
      label(mk.clear && mk.k ? PREY_TEXT[mk.k].ico : '?', wx(left ? ex + 22 : ex - 22), wy(ey), { size: 16 });
    }
    // 巢在畫面外：箭頭
    if (s.carry) { const px = sx(lv.nest.x); if (px < 0) { label(T('◀ 巢', '◀ Nest'), wx(30), wy(ch * 0.3), { size: 15, color: '#ffe7c2' }); } }
    hud(lv, s, p);
  }
  function hud(lv, s, p) {
    screen();
    const pad = 10, w = narrow ? 150 : 190;
    ctx.fillStyle = 'rgba(7,14,28,.62)'; ctx.beginPath(); ctx.roundRect(pad, pad, w, 50, 12); ctx.fill();
    ctx.font = `800 ${narrow ? 13 : 14}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff'; ctx.fillText(`🐣 ${s.food} / ${lv.goal}`, pad + 10, pad + 15);
    ctx.fillText(Array.from({ length: M.HP }, (_, i) => (i < s.hp ? '🪶' : '·')).join(''), pad + (narrow ? 72 : 90), pad + 15);
    // 太陽計時
    const bx = pad + 10, by = pad + 34, bw = w - 20;
    ctx.fillStyle = '#0b1626'; ctx.beginPath(); ctx.roundRect(bx, by - 5, bw, 10, 5); ctx.fill();
    const left = 1 - p;
    ctx.fillStyle = left > 0.35 ? '#ffd34d' : left > 0.15 ? '#ff9a4d' : '#ff6b5a'; ctx.beginPath(); ctx.roundRect(bx, by - 5, bw * left, 10, 5); ctx.fill();
    ctx.font = "13px system-ui, sans-serif"; ctx.fillText('☀️', bx + bw * left - 8, by);
    world();
    const head = `${LEVEL_TEXT[lv.id].ico} ${T(`第 ${hs.lv + 1} 關`, `Level ${hs.lv + 1}`)}${narrow ? '' : `：${L(LEVEL_TEXT[lv.id].name)}`}`;
    label(head, wx(narrow ? pad + w + 8 : cw / 2), wy(narrow ? 26 : 22), { size: narrow ? 13 : 15, align: narrow ? 'left' : 'center' });
    if (hs.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🦅 開始打獵」', 'Press “🦅 Start”'), wx(cw / 2), wy(ch * 0.55), { size: narrow ? 16 : 20, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (hs.demo && hs.stage === 'play') label(T('👀 隊長示範中', '👀 Captain’s demo'), wx(cw / 2), wy(ch - 36), { size: 14, color: '#bfe9ff' });
  }

  // ---------- 玩法二：雨林怪咖檔案 ----------
  const ODD = [
    { id: 'tarsier', ico: '👀', name: ['眼鏡猴', 'Tarsier'], task: ['轉頭找蟋蟀，一跳抓住', 'Turn your head, find crickets, leap'], ep: 'EP.232' },
    { id: 'capy', ico: '🌊', name: ['水豚', 'Capybara'], task: ['潛望鏡臉：躲美洲豹', 'Periscope face: hide from the jaguar'], ep: 'EP.206' },
    { id: 'okapi', ico: '🦒', name: ['霍加狓', 'Okapi'], task: ['條紋隱身、次聲波叫寶寶', 'Stripes hide you, infrasound calls the calf'], ep: 'EP.212' },
  ];
  const od = { m: 'tarsier', fresh: null,
    ta: null, cp: null, ok: null };
  function newTarsier() { return { head: 0, aim: null, turn: 0, i: 0, caught: 0, jump: null, bugs: M.TARSIER.BUGS.map((b) => ({ ...b, gone: false })), chirpT: 0.4, miss: 0, done: false, msg: '' }; }
  function newCapy() { return { depth: 0, show: 0, jag: 'walk', jt: 0, jx: -300, jdir: 1, breath: M.CAPY.BREATH, dodged: 0, birds: 0, birdT: 0, onBack: 0, spotted: 0, seenNow: false, msg: 'start', done: false, pounce: 0, gasp: 0 }; }
  function newOkapi() { return { step: 'hide', fx: 0.1, moving: 0, mv: 0, t: 0, leo: -1, res: null, call: null, ct: 0, calf: 0, done: false, tries: 0 }; }
  od.ta = newTarsier(); od.cp = newCapy(); od.ok = newOkapi();
  function oddFinish(id) {
    const first = !oddDone[id]; oddDone[id] = true; save('kidsci-canopyhunt-odd', oddDone);
    ding(); setTimeout(() => ding(), 240); confetti(0, -40, 70); od.fresh = id;
    floatText(T('任務完成！', 'Mission complete!'), null, 0.3);
    if (first && ODD.every((o) => oddDone[o.id])) setTimeout(() => { floatText(T('🏅 雨林怪咖調查員', '🏅 Rainforest oddball expert'), null, 0.45); boom(0.2); }, 700);
    renderPanel();
  }
  function pickOdd(id) { if (!ODD.find((o) => o.id === id)) return; ac(); od.m = id; od.fresh = null; parts.length = 0; $('#float')?.replaceChildren(); if (id === 'tarsier') od.ta = newTarsier(); if (id === 'capy') od.cp = newCapy(); if (id === 'okapi') od.ok = newOkapi(); pop(620, 0.1); renderPanel(); }

  // 眼鏡猴
  const RING = 230;
  const bugPos = (b) => { const r = 70 + (b.bl / 40) * (RING - 70), a = (b.a - 90) * Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r + 20]; };
  function stepTarsier(dt) {
    const ta = od.ta; if (ta.done && !ta.jump) return;
    let dir = ta.turn;
    if (ta.aim !== null && !dir) { const d = M.angDiff(ta.aim, ta.head); const want = clamp(ta.aim, -M.TARSIER.HEAD_MAX, M.TARSIER.HEAD_MAX); const dd = want - ta.head; dir = Math.abs(dd) < 2 ? 0 : Math.sign(dd); if (Math.abs(d) < 2) dir = 0; }
    if (dir && !ta.jump) ta.head = M.turnHead(ta.head, dir, dt);
    const b = ta.bugs[ta.i];
    if (b && !ta.jump) {
      ta.chirpT -= dt;
      if (ta.chirpT <= 0) { ta.chirpT = 1.3; chirp(0.04); const [x, y] = bugPos(b); od.notes = od.notes || []; od.notes.push({ x, y, t: 0 }); }
    }
    if (od.notes) for (let i = od.notes.length - 1; i >= 0; i--) { od.notes[i].t += dt; if (od.notes[i].t > 1.2) od.notes.splice(i, 1); }
    if (ta.jump) {
      ta.jump.t += dt;
      if (ta.jump.t >= 0.45 && !ta.jump.hit) {
        ta.jump.hit = true;
        if (ta.jump.ok) { const bb = ta.bugs[ta.i]; bb.gone = true; ta.caught++; ding(); const [x, y] = bugPos(bb); for (let i = 0; i < 10; i++) puff(x, y, rnd(-60, 60), rnd(-60, 60), 'spark', rnd(1.5, 3), rnd(0.4, 0.8), '#c8ff9a'); floatText(T(`跳了 ${bb.bl} 倍身長！🦗`, `Leapt ${bb.bl}× its body length! 🦗`), null, 0.3); }
        else { pop(240, 0.12); floatText(T('跳空了！', 'Missed!'), null, 0.3); }
      }
      if (ta.jump.t >= 1) {
        const ok = ta.jump.ok; ta.jump = null;
        if (ok) { ta.i++; ta.msg = 'got'; if (ta.i >= ta.bugs.length) { ta.done = true; oddFinish('tarsier'); } else renderPanel(); }
        else { const bb = ta.bugs[ta.i]; bb.a = ((bb.a + (Math.random() < 0.5 ? -50 : 50) + 540) % 360) - 180; ta.msg = 'miss'; ta.miss++; renderPanel(); }
      }
    }
  }
  function tarsierJump() {
    const ta = od.ta; if (ta.done || ta.jump || !ta.bugs[ta.i]) return;
    ac(); const b = ta.bugs[ta.i]; const ok = M.inSight(ta.head, b.a);
    ta.jump = { t: 0, ok, a: ok ? b.a : ta.head, bl: b.bl, hit: false };
    tone('sine', 300, 900, 0.25, 0.1);
  }
  function drawTarsier() {
    const ta = od.ta;
    screen(); const g = ctx.createRadialGradient(cw / 2, ch / 2, 10, cw / 2, ch / 2, Math.max(cw, ch) * 0.7); g.addColorStop(0, '#1f3046'); g.addColorStop(1, '#070d18'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    for (const st of STARS) { ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(time + st.w)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(st.x * cw, st.y * ch * 2, st.r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(cw - 60, 60, 18, 0, 7); ctx.fill(); ctx.fillStyle = '#16243a'; ctx.beginPath(); ctx.arc(cw - 52, 54, 16, 0, 7); ctx.fill(); world();
    // 一圈樹枝（從上面看）
    ctx.strokeStyle = '#3a2c22'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let k = 0; k < 12; k++) { const a = k * 0.5236 + 0.2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 60, Math.sin(a) * 60 + 20); ctx.lineTo(Math.cos(a) * (RING + 40), Math.sin(a) * (RING + 40) + 20); ctx.stroke(); }
    ctx.lineCap = 'butt';
    for (let k = 0; k < 26; k++) { const a = k * 0.2417; ctx.fillStyle = k % 2 ? 'rgba(40,80,50,.55)' : 'rgba(30,64,40,.55)'; ctx.beginPath(); ctx.arc(Math.cos(a) * (RING + 30), Math.sin(a) * (RING + 30) + 20, 36, 0, 7); ctx.fill(); }
    // 視線：頭正前方的窄扇形
    const ha = (ta.head - 90) * Math.PI / 180, cone = M.TARSIER.CONE * Math.PI / 180;
    const grd = ctx.createRadialGradient(0, 20, 20, 0, 20, RING + 30); grd.addColorStop(0, 'rgba(255,240,170,.42)'); grd.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = grd; ctx.beginPath(); ctx.moveTo(0, 20); ctx.arc(0, 20, RING + 30, ha - cone, ha + cone); ctx.closePath(); ctx.fill();
    // 頭可以轉的範圍
    ctx.strokeStyle = 'rgba(148,223,225,.35)'; ctx.lineWidth = 3; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.arc(0, 20, 52, -Math.PI / 2 - Math.PI + 0.02, -Math.PI / 2 + Math.PI - 0.02); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 4; ctx.beginPath(); const h0 = -Math.PI / 2; ctx.arc(0, 20, 52, Math.min(h0, ha), Math.max(h0, ha)); ctx.stroke();
    // 蟋蟀
    for (const [k, b] of ta.bugs.entries()) {
      if (b.gone) continue;
      const [x, y] = bugPos(b), seen = M.inSight(ta.head, b.a), cur = k === ta.i;
      ctx.save(); ctx.translate(x, y); ctx.rotate((b.a) * Math.PI / 180);
      ctx.globalAlpha = seen ? 1 : cur ? 0.12 : 0.06;
      if (seen) { ctx.fillStyle = 'rgba(200,255,150,.35)'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill(); }
      ctx.fillStyle = seen ? '#7ac943' : '#555'; ctx.beginPath(); ctx.ellipse(0, 0, 6, 12, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.5; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 3, -10); ctx.lineTo(d * 10, -24); ctx.moveTo(d * 4, 6); ctx.lineTo(d * 12, 14); ctx.stroke(); }
      ctx.restore(); ctx.globalAlpha = 1;
      if (seen && cur) label(T('看到了！按跳', 'Seen! Leap'), x, y - 30, { size: 13, color: '#d6ffb0' });
    }
    for (const n of od.notes || []) { const a = 1 - n.t / 1.2; ctx.strokeStyle = `rgba(255,233,168,${a * 0.8})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(n.x, n.y, 10 + n.t * 40, 0, 7); ctx.stroke(); ctx.globalAlpha = a; label('♪', n.x + n.t * 10, n.y - 18 - n.t * 30, { size: 24, color: '#ffe9a8' }); ctx.globalAlpha = 1; }
    // 眼鏡猴（從上面看）：身體不動，頭轉
    let tx = 0, ty = 20;
    if (ta.jump) { const b = ta.bugs[ta.i], [bx, by] = ta.jump.ok ? bugPos(b) : [Math.cos(ha) * 140, Math.sin(ha) * 140 + 20]; const u = ta.jump.t < 0.45 ? ease(ta.jump.t / 0.45) : 1 - ease((ta.jump.t - 0.45) / 0.55); tx = bx * u; ty = 20 + (by - 20) * u; }
    ctx.save(); ctx.translate(tx, ty); ctx.scale(1.45, 1.45);
    ctx.strokeStyle = '#8a6a50'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 30); ctx.quadraticCurveTo(12, 80, 0, 120); ctx.stroke();
    ctx.fillStyle = '#3a2c22'; ctx.beginPath(); ctx.ellipse(0, 122, 4, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#b08866'; ctx.beginPath(); ctx.ellipse(0, 24, 20, 28, 0, 0, 7); ctx.fill();
    for (const d of [-1, 1]) { ctx.strokeStyle = '#a07a5a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(d * 14, 40); ctx.lineTo(d * 30, 66); ctx.stroke(); ctx.fillStyle = '#d8b090'; ctx.beginPath(); ctx.arc(d * 31, 68, 5, 0, 7); ctx.fill(); }
    ctx.save(); ctx.rotate(ta.head * Math.PI / 180);
    ctx.fillStyle = '#c49a75'; ctx.beginPath(); ctx.arc(0, -4, 24, 0, 7); ctx.fill();
    for (const d of [-1, 1]) { ctx.fillStyle = '#a07a5a'; ctx.beginPath(); ctx.ellipse(d * 22, 2, 7, 11, d * 0.4, 0, 7); ctx.fill(); }
    for (const d of [-1, 1]) { ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(d * 10, -16, 11, 0, 7); ctx.fill(); ctx.fillStyle = '#6b4a14'; ctx.beginPath(); ctx.arc(d * 10, -18, 7.5, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(d * 10, -19, 4, 0, 7); ctx.fill(); }
    ctx.restore(); ctx.restore();
    drawParts();
    const deg = Math.round(Math.abs(ta.head));
    label(T(`頭轉了 ${deg}°${deg > 90 ? '（快到背後了！）' : ''}`, `Head turned ${deg}°${deg > 90 ? ' (nearly behind!)' : ''}`), 0, 196, { size: 15, color: deg > 150 ? '#ffe066' : '#d7f4ff' });
    label(T(`🦗 ${ta.caught} / ${ta.bugs.length}`, `🦗 ${ta.caught} / ${ta.bugs.length}`), -340, -250, { size: 16, align: 'left' });
    label(T('（從上面看）', '(seen from above)'), 380, 250, { size: 12, color: '#a9bacb', align: 'right' });
  }

  // 水豚
  const WATER = 30;
  function setDepth(d) { const cp = od.cp; if (cp.done && cp.msg === 'done') return; if (cp.gasp > 0 && d === 2) return; const nd = clamp(d, 0, 2); if (nd === cp.depth) return; ac(); cp.depth = nd; splash(0.12); for (let i = 0; i < 6; i++) puff(120 + rnd(-40, 40), WATER, rnd(-40, 40), rnd(-120, -40), 'drop', rnd(2, 3.5), 0.6); updateOdd(); }
  function stepCapy(dt) {
    const cp = od.cp, C2 = M.CAPY;
    cp.show += (cp.depth - cp.show) * Math.min(1, dt * 6);
    cp.gasp = Math.max(0, cp.gasp - dt); cp.pounce = Math.max(0, cp.pounce - dt);
    // 呼吸
    if (cp.depth === 2) { cp.breath -= dt; if (Math.random() < dt * 4) puff(150 + rnd(-10, 10), WATER + 40, rnd(-5, 5), -30, 'bubble', rnd(2, 4), 1.2); if (cp.breath <= 0) { cp.breath = 0; cp.depth = 0; cp.gasp = 1.2; cp.msg = 'gasp'; tone('sine', 300, 600, 0.3, 0.1); renderPanel(); } }
    else cp.breath = Math.min(C2.BREATH, cp.breath + dt * 1.5);
    if (cp.done) { cp.jag = 'walk'; }
    // 美洲豹：走、警告、盯著看
    cp.jt += dt;
    if (cp.jag === 'walk') {
      cp.jx += cp.jdir * 60 * dt; if (cp.jx > -110) cp.jdir = -1; if (cp.jx < -360) cp.jdir = 1;
      if (cp.depth === 0 && !cp.done) { cp.birdT += dt; if (cp.birdT >= C2.LAND && cp.onBack < 2) { cp.birdT = 0; cp.onBack++; cp.birds++; cheep(); floatText(T('🐦 鳥坐上來了！', '🐦 A bird hopped on!'), 0.62, 0.42); if (cp.birds >= C2.BIRDS && cp.dodged >= C2.PATROL) { cp.done = true; cp.msg = 'done'; oddFinish('capy'); } else updateOdd(); } }
      else if (cp.depth > 0) { if (cp.onBack) { cp.onBack = 0; pop(900, 0.05); } cp.birdT = 0; }
      if (cp.jt > C2.WALK && !cp.done) { cp.jag = 'warn'; cp.jt = 0; tone('sawtooth', 120, 90, 0.4, 0.05); if (cp.onBack) { cp.onBack = 0; } cp.msg = 'warn'; updateOdd(); }
    } else if (cp.jag === 'warn') {
      if (cp.jt > C2.WARN) { cp.jag = 'look'; cp.jt = 0; cp.seenNow = false; cp.msg = 'look'; updateOdd(); }
    } else if (cp.jag === 'look') {
      if (M.capySeen(cp.depth) && !cp.seenNow) {
        cp.seenNow = true; cp.spotted++; cp.pounce = 1; boom(0.3); splash(0.4); cp.msg = 'seen';
        for (let i = 0; i < 16; i++) puff(120 + rnd(-50, 50), WATER, rnd(-80, 80), rnd(-200, -60), 'drop', rnd(2, 4), 0.8);
        cp.depth = 2; updateOdd();
      }
      if (cp.jt > C2.LOOK) {
        cp.jag = 'walk'; cp.jt = 0;
        if (!cp.seenNow) { cp.dodged++; ding(); floatText(T(`躲過了！${cp.dodged} / ${C2.PATROL}`, `Hidden! ${cp.dodged} / ${C2.PATROL}`), 0.6, 0.3); cp.msg = 'dodged'; if (cp.dodged >= C2.PATROL && cp.birds >= C2.BIRDS) { cp.done = true; cp.msg = 'done'; oddFinish('capy'); return; } }
        else cp.msg = 'again';
        updateOdd();
      }
    }
  }
  function drawCapyScene() {
    const cp = od.cp;
    screen(); const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#9fd8f0'); g.addColorStop(0.5, '#d8f0e0'); g.addColorStop(1, '#6aa0a8'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    // 遠方樹林
    ctx.fillStyle = '#4f8f5a'; for (let x = -900; x < 900; x += 70) { ctx.beginPath(); ctx.arc(x, -150 + (x % 3) * 6, 60, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#3f7a4a'; ctx.fillRect(-900, -150, 1800, 60);
    // 岸
    ctx.fillStyle = '#7d6a43'; ctx.beginPath(); ctx.moveTo(-900, -80); ctx.lineTo(-60, -80); ctx.quadraticCurveTo(-10, -40, 20, WATER + 6); ctx.lineTo(20, 700); ctx.lineTo(-900, 700); ctx.fill();
    ctx.fillStyle = '#6a5838'; for (const [x, y] of [[-300, -20], [-180, 10], [-380, 60], [-120, 120], [-260, 160]]) { ctx.beginPath(); ctx.ellipse(x, y, 26, 9, 0, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#5d8a3a'; ctx.lineWidth = 3; for (let x = -440; x < -70; x += 18) { ctx.beginPath(); ctx.moveTo(x, -82); ctx.lineTo(x + 4 + Math.sin(time * 2 + x) * 2, -104); ctx.stroke(); }
    ctx.fillStyle = '#5d8a3a'; ctx.fillRect(-900, -90, 850, 12);
    // 美洲豹
    const jy = -96, look = cp.jag === 'look', warn = cp.jag === 'warn', murky = cp.show > 1.5;
    ctx.save(); ctx.globalAlpha = murky ? 0.25 : 1; ctx.translate(cp.jx + (cp.pounce > 0 ? (1 - cp.pounce) * 60 : 0), jy); ctx.scale(look || warn ? 1 : cp.jdir, 1);
    ctx.fillStyle = '#e0a63c'; ctx.beginPath(); ctx.ellipse(0, 0, 44, 16, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e0a63c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-40, -4); ctx.quadraticCurveTo(-64, -16, -70, 4); ctx.stroke();
    for (const x of [-30, -20, 22, 32]) { ctx.fillStyle = '#d4982f'; ctx.fillRect(x - 3, 10, 7, 20); }
    ctx.fillStyle = '#e0a63c'; ctx.beginPath(); ctx.arc(44, -8, 14, 0, 7); ctx.fill();
    ctx.fillStyle = '#3b2a14'; for (const [x, y] of [[-24, -4], [-10, 4], [6, -6], [20, 3], [-32, 6], [30, -4], [-2, -10], [14, 8]]) { ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill(); }
    for (const d of [-1, 1]) { ctx.fillStyle = '#c88a2a'; ctx.beginPath(); ctx.arc(44 + d * 9, -20, 5, 0, 7); ctx.fill(); }
    ctx.fillStyle = look ? '#fff16a' : '#2b2010'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(48 + d * 5, -10, look ? 3.2 : 2, 0, 7); ctx.fill(); }
    ctx.restore();
    if (warn && !murky) label('❗', cp.jx + 40, jy - 46, { size: 26 });
    if (look && !murky) { ctx.fillStyle = 'rgba(255,240,120,.18)'; ctx.beginPath(); ctx.moveTo(cp.jx + 50, jy - 10); ctx.lineTo(380, WATER - 30); ctx.lineTo(380, WATER + 20); ctx.lineTo(-20, WATER + 20); ctx.closePath(); ctx.fill(); }
    // 水
    ctx.fillStyle = 'rgba(60,130,160,.92)'; ctx.fillRect(-40, WATER, 900, 700);
    // 水豚：show 0 浮著、1 潛望鏡、2 潛下去
    const sh = cp.show, cy = WATER - 26 + (sh <= 1 ? sh * 28 : 28 + (sh - 1) * 60);
    ctx.save(); ctx.beginPath(); ctx.rect(-40, -300, 520, 700); ctx.clip();
    ctx.save(); ctx.translate(120, cy); drawCapy(1.4, Math.sin(time * 1.3) > 0.97); ctx.restore();
    // 背上的鳥
    for (let k = 0; k < cp.onBack; k++) { ctx.save(); ctx.translate(100 + k * 30, cy - 8); ctx.fillStyle = '#8a7a4a'; ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, -0.2, 0, 7); ctx.fill(); ctx.fillStyle = '#f2d24b'; ctx.beginPath(); ctx.ellipse(1, 3, 6, 4, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#8a7a4a'; ctx.beginPath(); ctx.arc(8, -5, 4.5, 0, 7); ctx.fill(); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(9.5, -6, 1, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.restore();
    // 水面（蓋在水豚身上，讓水下的部分看起來在水裡）
    ctx.fillStyle = 'rgba(52,128,165,.72)'; ctx.fillRect(-40, WATER, 900, 700);
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -40; x <= 900; x += 10) ctx.lineTo(x, WATER + 2 * Math.sin(x * 0.06 + time * 2)); ctx.stroke();
    if (murky) { screen(); ctx.fillStyle = 'rgba(20,70,90,.35)'; ctx.fillRect(0, 0, cw, ch); world(); label(T('在水裡看不到岸上……', 'Underwater: you can’t see the bank…'), 120, -200, { size: 14, color: '#dff6ff' }); }
    drawParts();
    // 呼吸表
    const bw = 140, bx = 50, by = 220;
    ctx.fillStyle = 'rgba(7,14,28,.6)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, 14, 7); ctx.fill();
    ctx.fillStyle = cp.breath > 1.5 ? '#94dfe1' : '#ff6b5a'; ctx.beginPath(); ctx.roundRect(bx, by, bw * cp.breath / M.CAPY.BREATH, 14, 7); ctx.fill();
    label(T('🫧 空氣', '🫧 Air'), bx - 8, by + 7, { size: 13, align: 'right' });
    if (sh > 0.6 && sh < 1.4) label(T('👀👂👃 一條線露出水面', '👀👂👃 one line above water'), 120, WATER - 44, { size: 13, color: '#fff6c8' });
    const nb = Math.min(cp.birds, M.CAPY.BIRDS), nd = Math.min(cp.dodged, M.CAPY.PATROL);
    label(T(`🐆 躲過 ${nd} / ${M.CAPY.PATROL}　🐦 ${nb} / ${M.CAPY.BIRDS}`, `🐆 ${nd} / ${M.CAPY.PATROL} hidden  🐦 ${nb} / ${M.CAPY.BIRDS}`), -380, -250, { size: 15, align: 'left' });
  }

  // 霍加狓
  const OKX = (fx) => -380 + fx * 760;
  function stepOkapi(dt) {
    const ok = od.ok, O = M.OKAPI;
    if (ok.step === 'hide') {
      ok.t += dt;
      if (ok.mv && !ok.res) { ok.fx = clamp(ok.fx + ok.mv * 0.16 * dt, 0.03, 0.97); ok.moving = 0.35; }
      ok.moving = Math.max(0, ok.moving - dt);
      if (ok.t > O.LEOPARD_T && ok.leo < 0) { ok.leo = 0; tone('sawtooth', 110, 80, 0.5, 0.05); }
      if (ok.leo >= 0 && !ok.res) {
        ok.leo += dt / 4.5;
        const lx = mix(1.1, -0.1, ok.leo);
        if (Math.abs(lx - ok.fx) < 0.05 && !ok.checked) {
          ok.checked = true;
          if (M.okapiSeen(ok.fx, ok.moving > 0)) { ok.res = 'seen'; ok.why = M.zoneAt(ok.fx) === 'open' ? 'open' : 'moving'; sad(); ok.tries++; renderPanel(); }
        }
        if (ok.leo >= 1 && !ok.res) { ok.res = 'hidden'; ding(); floatText(T('豹沒看到你！', 'The leopard missed you!'), 0.5, 0.3); setTimeout(() => { if (od.ok === ok) { ok.step = 'call'; ok.res = null; ok.leo = 0.5; renderPanel(); } }, 1400); renderPanel(); }
      }
    } else if (ok.step === 'call') {
      if (ok.call) {
        ok.ct += dt;
        if (ok.call.leopard) { ok.leoUp = Math.min(1, (ok.leoUp || 0) + dt); }
        else if (ok.ct > 0.8) { ok.calf = Math.min(1, ok.calf + dt / 2.2); if (ok.calf >= 1 && !ok.done) { ok.done = true; ok.step = 'done'; oddFinish('okapi'); } }
        if (ok.call.leopard && ok.ct > 2.2 && !ok.failShown) { ok.failShown = true; sad(); renderPanel(); }
      }
    }
  }
  function okapiCall(id) {
    const ok = od.ok; if (ok.step !== 'call' || (ok.call && !ok.call.leopard) || (ok.call && ok.ct < 2.2)) return;
    ac(); ok.call = { id, ...M.okapiCall(id) }; ok.ct = 0; ok.leoUp = 0; ok.failShown = false;
    if (id === 'bleat') tone('triangle', 600, 560, 0.5, 0.12); else if (id === 'grunt') tone('sawtooth', 130, 110, 0.6, 0.1);
    else { try { if (!reduce && navigator.vibrate) navigator.vibrate([80, 80, 80]); } catch { /* 沒關係 */ } }
    renderPanel();
  }
  function retryOkapi() { const ok = od.ok; if (ok.step === 'hide') { Object.assign(ok, { fx: 0.1, t: 0, leo: -1, res: null, checked: false, moving: 0, mv: 0 }); } else { ok.call = null; ok.leoUp = 0; } renderPanel(); }
  function drawOkapiAnimal(stripe) {
    ctx.fillStyle = '#4a2e22'; ctx.beginPath(); ctx.ellipse(0, -60, 46, 22, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(30, -70); ctx.lineTo(54, -112); ctx.lineTo(66, -108); ctx.lineTo(48, -60); ctx.fill();
    ctx.beginPath(); ctx.ellipse(66, -114, 16, 9, 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#d9c3a8'; ctx.beginPath(); ctx.ellipse(74, -110, 8, 6, 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#4a2e22'; ctx.beginPath(); ctx.ellipse(56, -126, 4, 8, -0.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(66, -118, 1.8, 0, 7); ctx.fill();
    // 腿和屁股：黑白條紋
    for (const x of [-34, -22, 24, 34]) {
      ctx.fillStyle = '#efe6da'; ctx.fillRect(x - 4, -48, 8, 48);
      ctx.fillStyle = '#2a1a14'; for (let y = -46; y < 0; y += 8) ctx.fillRect(x - 4, y, 8, 4 * stripe + 1);
    }
    ctx.fillStyle = '#efe6da'; ctx.beginPath(); ctx.ellipse(-36, -58, 12, 18, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a1a14'; for (let y = -72; y < -40; y += 7) { ctx.fillRect(-48, y, 22, 3.5 * stripe + 0.5); }
  }
  function drawOkapiScene() {
    const ok = od.ok, O = M.OKAPI;
    screen(); const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#1e3d2a'); g.addColorStop(1, '#3d5a32'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    // 光：空地亮亮的、斑駁區有一條一條的光
    for (const z of O.ZONES) {
      const x0 = OKX(z.x0), x1 = OKX(z.x1);
      const xa = z.x0 === 0 ? -900 : x0, xb = z.x1 === 1 ? 900 : x1;
      if (z.id === 'open') { ctx.fillStyle = 'rgba(255,236,160,.55)'; ctx.fillRect(xa, -700, xb - xa, 1400); }
      else { for (let x = x0 + 6; x < x1; x += 22) { ctx.fillStyle = 'rgba(255,236,160,.28)'; ctx.beginPath(); ctx.moveTo(x, -700); ctx.lineTo(x + 10, -700); ctx.lineTo(x + 18, 160); ctx.lineTo(x + 6, 160); ctx.fill(); } ctx.fillStyle = 'rgba(20,40,20,.35)'; ctx.fillRect(xa, -700, xb - xa, 1400); for (let x = x0 + 20; x < x1 - 10; x += 70) { ctx.fillStyle = '#2b1d14'; ctx.fillRect(x, -700, 16, 860); } for (let k = 0; k < 8; k++) { const lx = x0 + ((k * 53) % Math.max(1, x1 - x0)), ly = -200 + k * 47; ctx.fillStyle = 'rgba(255,240,170,.22)'; ctx.beginPath(); ctx.ellipse(lx, ly, 12, 7, 0, 0, 7); ctx.fill(); } }
    }
    ctx.fillStyle = '#3a4a26'; ctx.fillRect(-900, 160, 1800, 600); ctx.fillStyle = '#2f3e1f'; for (let x = -420; x < 420; x += 34) { ctx.beginPath(); ctx.moveTo(x, 162); ctx.quadraticCurveTo(x + 8, 140, x + 16, 162); ctx.fill(); }
    for (const z of O.ZONES) if (z.id === 'dapple') label(T('斑駁光影', 'Dappled light'), (OKX(z.x0) + OKX(z.x1)) / 2, 190, { size: 13, color: '#e8f5d0' }); else label(T('空地', 'Open'), (OKX(z.x0) + OKX(z.x1)) / 2, 190, { size: 13, color: '#fff3c0' });
    // 豹
    let leoX = null;
    if (ok.step === 'hide' && ok.leo >= 0) leoX = OKX(mix(1.1, -0.1, Math.min(ok.leo, 1)));
    if (ok.step !== 'hide') leoX = 300;
    if (leoX !== null) {
      const lying = ok.step !== 'hide', up = ok.leoUp || 0;
      ctx.save(); ctx.translate(leoX + (ok.call?.leopard ? -up * 120 : 0), 150 - (lying ? 0 : 30)); ctx.scale(-1.3, 1.3);
      ctx.fillStyle = '#d8b35a'; ctx.beginPath(); ctx.ellipse(0, lying && !up ? 4 : 0, 40, lying && !up ? 12 : 15, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(40, lying && !up ? -2 : -10, 12, 0, 7); ctx.fill();
      ctx.fillStyle = '#3b2a14'; for (const [x, y] of [[-20, -3], [-6, 4], [8, -5], [20, 4], [-28, 5]]) { ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill(); }
      if (!lying || up) for (const x of [-26, -16, 18, 28]) { ctx.fillStyle = '#c9a44e'; ctx.fillRect(x - 3, 10, 6, 16); }
      ctx.restore();
      if (ok.call?.leopard && up > 0.2) label('❗', leoX - up * 120, 96, { size: 26 });
    }
    // 小寶寶（叫的那一步）
    if (ok.step !== 'hide') {
      const cx = mix(-310, OKX(ok.fx) - 90, ok.calf);
      ctx.fillStyle = 'rgba(40,80,30,.95)'; for (const [dx, r] of [[-30, 26], [0, 32], [30, 24]]) { ctx.beginPath(); ctx.arc(-310 + dx, 150, r, Math.PI, 0); ctx.fill(); }
      ctx.save(); ctx.translate(cx, 160); ctx.scale(0.55, 0.55); drawOkapiAnimal(1); ctx.restore();
      if (ok.calf <= 0) label(T('寶寶躲在這裡', 'Calf hiding here'), -310, 96, { size: 13, color: '#e8f5d0' });
    }
    // 霍加狓：在斑駁光影裡站著不動，條紋把輪廓拆開
    const x = OKX(ok.fx), dapple = M.zoneAt(ok.fx) === 'dapple';
    ctx.save(); ctx.translate(x, 160); ctx.scale(1.35, 1.35); ctx.globalAlpha = dapple && !ok.moving ? 0.55 : 1; drawOkapiAnimal(1); ctx.restore();
    if (dapple && !ok.moving) { for (let k = -80; k < 110; k += 22) { ctx.fillStyle = 'rgba(255,236,160,.25)'; ctx.fillRect(x + k, -20, 9, 180); } }
    // 叫聲的波
    if (ok.call) {
      const infra = ok.call.id === 'infra', n = infra ? 3 : 6;
      for (let i = 0; i < n; i++) { const t = ((ok.ct * (infra ? 0.5 : 1.4)) + i / n) % 1; ctx.strokeStyle = infra ? `rgba(150,200,255,${0.6 * (1 - t)})` : `rgba(255,200,120,${0.7 * (1 - t)})`; ctx.lineWidth = infra ? 8 : 3; ctx.beginPath(); ctx.arc(x + 85, 0, 20 + t * (infra ? 420 : 260), 0, 7); ctx.stroke(); }
      label(infra ? T('🔇 人聽不到（低於 20 赫茲）', '🔇 Too low for people to hear (under 20 Hz)') : T('🔊 大家都聽得到', '🔊 Everyone can hear this'), x + 60, -110, { size: 14, color: infra ? '#cfe6ff' : '#ffe1b0' });
    }
    if (ok.step === 'hide') {
      const left = Math.max(0, M.OKAPI.LEOPARD_T - ok.t);
      if (ok.leo < 0) label(T(`🐆 豹 ${Math.ceil(left)} 秒後經過`, `🐆 Leopard in ${Math.ceil(left)} s`), -380, -250, { size: 15, align: 'left' });
      else label(T('🐆 豹經過了……不要動！', '🐆 Leopard passing… freeze!'), -380, -250, { size: 15, align: 'left', color: '#ffe066' });
    }
    drawParts();
  }

  // ---------- 版面 ----------
  function huntTalk() {
    const lv = lvNow(), s = hs.s;
    if (hs.stage === 'ready') return L(READY[lv.id]) + (hs.hint && hs.lv === 0 ? '' : '');
    if (hs.stage === 'win') return hs.demo ? T('看到了嗎？<b>停下來聽</b>、挑抓得動的、<b>慢慢繞過樹枝</b>、連按拔、回巢撕小條。<b>換你試試看！</b>', 'See? <b>Stop and listen</b>, choose prey you can lift, <b>weave slowly</b>, pull hard, then tear strips at home. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (hs.stage === 'fail') return `${L(FAIL[s.result] || FAIL.dark)} ${L(FIX[s.result] || FIX.dark)}${hs.fresh === 'crash' ? T(' 你拿到一張<b>紀錄卡</b>！', ' You got a <b>record card</b>!') : ''}`;
    if (hs.demo) return T('看隊長示範：<b>停下來聽</b>、挑抓得動的、<b>慢慢繞過樹枝</b>、連按拔、回巢撕小條。', 'Watch the Captain: <b>stop and listen</b>, pick prey you can lift, <b>weave slowly</b>, pull hard, tear strips at home.');
    if (s.phase === 'pull') {
      const pr = s.prey[s.grab];
      if (kgOf(pr.k) > M.LIFT) return T(`<b>拔不起來！</b>水豚大約 ${kgOf(pr.k)} 公斤，比角鵰重好幾倍。快按<b>✋ 放手</b>！`, `<b>It won’t lift!</b> The capybara is about ${kgOf(pr.k)} kg, several times heavier than the eagle. Press <b>✋ Let go</b>!`);
      return pr.k === 'sloth' ? T('樹懶用彎彎的爪子<b>緊緊勾住樹枝</b>！<b>連按 💪 拔！</b>', 'The sloth is <b>hooked onto the branch</b> with its curved claws! <b>Tap 💪 Pull! fast</b>') : T('猴子在掙扎！<b>快連按 💪 拔！</b>不然牠會溜走。', 'The monkey is struggling! <b>Tap 💪 Pull! fast</b> or it will wriggle free.');
    }
    if (s.phase === 'feed') return T(`回到巢了！寶寶的嘴巴很小，<b>點 🍖 把肉撕成小條</b>，一條一條餵。（還要 ${s.strips - s.fed} 條）`, `Home! The chick’s mouth is tiny, so <b>tap 🍖 to tear the meat into strips</b> and feed it one at a time. (${s.strips - s.fed} to go)`);
    if (hs.noteT > 0 && NOTE[hs.note]) return L(NOTE[hs.note]);
    if (s.carry) return T('抓到了！帶回左邊大木棉樹上的<b>巢</b>。抓著東西飛比較慢，小心樹枝。', 'Got it! Take it back to the <b>nest</b> in the big kapok tree on the left. You fly slower while carrying, so mind the branches.');
    const marks = Object.entries(s.marks).filter(([id, m]) => s.prey[id].alive && !m.stale);
    const clear = marks.filter(([, m]) => m.clear);
    if (s.listen) {
      if (clear.length) return clear.some(([, m]) => m.k && kgOf(m.k) > M.LIFT) && clear.length === 1 ? T('聽到了……是<b>水豚</b>，有 50 公斤！那麼重抓得動嗎？再聽聽看還有誰。', 'You hear… a <b>capybara</b>, 50 kg! Could you lift that? Listen for someone else.') : T('<b>聽到了！</b>按住畫面，往<b>記號</b>飛過去，撞上去就抓住。', '<b>Heard it!</b> Hold the screen and fly to the <b>mark</b>. Fly into it to grab.');
      if (hs.heardT > 5) return T('這裡<b>聽不到</b>……飛到別的地方，<b>再停下來</b>聽一次。', 'Nothing to hear <b>here</b>… fly somewhere else and <b>stop</b> to listen again.');
      return T('<b>豎起大餅臉，仔細聽……</b>（臉上那圈羽毛像接收器，把聲音收進耳朵）', '<b>Dish face up, listen carefully…</b> (the ring of face feathers works like a receiver, guiding sound into the ears)');
    }
    if (marks.length && !clear.length) return T('有聲音，可是<b>聽不清楚是誰</b>（飛的時候聽的）。停下來再聽一次。', 'You heard something but <b>can’t tell who</b> (you were flying). Stop and listen again.');
    if (marks.length) return T('往記號飛！很近的時候就看得到牠，<b>直接撞上去抓</b>。', 'Fly to the mark! You’ll see it when you get close. <b>Fly right into it</b> to grab.');
    if (hs.flyT > 1.5) return T('飛的時候<b>風聲很吵</b>，面盤羽毛也壓平了，只聽得到很近的聲音。<b>放開手指停下來聽</b>。', 'While flying, the <b>wind is noisy</b> and the face feathers lie flat, so you only hear sounds very close by. <b>Let go to stop and listen</b>.');
    return T('<b>按住畫面</b>＝往手指的地方飛；<b>放開</b>＝停下來聽。', '<b>Hold the screen</b> = fly towards your finger. <b>Let go</b> = stop and listen.');
  }
  function oddTalk() {
    if (od.m === 'tarsier') {
      const ta = od.ta;
      if (ta.done) return T('<b>三隻蟋蟀都抓到了！</b>眼鏡猴的<b>每一顆眼球都跟腦子差不多大</b>，大到在眼眶裡轉不動，所以要轉頭；長長的腳踝骨讓牠一跳超過身長 40 倍。', '<b>All three crickets caught!</b> Each of a tarsier’s <b>eyeballs is about as big as its brain</b>, too big to move in their sockets, so it turns its head instead. Long ankle bones let it leap more than 40 times its body length.');
      if (ta.msg === 'miss') return T('<b>跳空了！</b>蟋蟀不在視線裡。眼鏡猴的眼睛<b>轉不動</b>，要把<b>頭</b>轉過去，讓蟋蟀亮起來再跳。', '<b>Missed!</b> The cricket wasn’t in view. A tarsier’s eyes <b>can’t move</b>: turn your <b>head</b> until the cricket lights up, then leap.');
      if (ta.i === 2) return T('最後一隻在<b>背後</b>！眼鏡猴的頭可以轉大約 <b>180 度</b>，像貓頭鷹一樣看到正後方。', 'The last one is <b>behind you</b>! A tarsier can turn its head about <b>180 degrees</b>, like an owl, to look right behind it.');
      if (ta.msg === 'got') return T('<b>抓到了！</b>眼鏡猴只吃動物，蟋蟀、蜥蜴、青蛙都是菜單。聽，下一隻在哪裡叫？', '<b>Got it!</b> Tarsiers eat only animals: crickets, lizards and frogs are all on the menu. Listen: where is the next one?');
      return T('天黑了，眼鏡猴肚子餓！聽「♪」在哪裡叫，用 <b>↺ ↻</b> 或在畫面上拖，<b>轉頭</b>讓蟋蟀進到亮亮的視線裡，再按<b>🦘 跳！</b>', 'Night falls and the tarsier is hungry! Find the “♪”, then use <b>↺ ↻</b> or drag on the picture to <b>turn its head</b> until the cricket is in the bright beam. Then press <b>🦘 Leap!</b>');
    }
    if (od.m === 'capy') {
      const cp = od.cp, msg = cp.msg;
      if (cp.done) return T('<b>任務完成！</b>水豚的眼睛、耳朵、鼻孔都排在頭頂一條線上，只露出這一條就能<b>看、聽、呼吸</b>，身體卻藏在水裡。真的水豚還可以潛水大約 5 分鐘！', '<b>Mission complete!</b> A capybara’s eyes, ears and nostrils sit in a line on top of its head, so with only that line showing it can <b>see, hear and breathe</b> while its body hides underwater. Real capybaras can stay under for about 5 minutes!');
      if (msg === 'seen') return T('<b>被看到了！</b>浮著的時候整個背都露出來。美洲豹轉頭前會出現「❗」，那時就按<b>▼ 潛望鏡</b>。', '<b>Spotted!</b> Floating shows your whole back. When the “❗” appears, press <b>▼</b> to go periscope.');
      if (msg === 'gasp') return T('<b>沒氣了，只好浮上來！</b>全部潛下去不能呼吸。用<b>潛望鏡</b>那一格，鼻孔還在水面上。', '<b>Out of air, you had to pop up!</b> Fully under, you can’t breathe. In <b>periscope</b> mode your nostrils stay above water.');
      if (cp.jag === 'warn') return T('<b>❗ 美洲豹要轉頭了！</b>快潛下去，只露出頭頂！', '<b>❗ The jaguar is about to look!</b> Sink down so only the top of your head shows!');
      if (cp.jag === 'look') return cp.depth === 1 ? T('只露出<b>眼睛、耳朵、鼻孔</b>：美洲豹看不出來，你卻還看得到牠、也能呼吸。', 'Only your <b>eyes, ears and nostrils</b> show: the jaguar can’t tell you’re there, but you can still watch it and breathe.') : T('躲在水裡……可是<b>空氣</b>會用完，也看不到岸上。', 'Hiding underwater… but your <b>air</b> runs out, and you can’t see the bank.');
      if (cp.dodged >= M.CAPY.PATROL && cp.birds < M.CAPY.BIRDS) return T('躲夠了！現在<b>▲ 浮上來</b>，靜靜待著，讓小鳥停到背上吃蟲。', 'Hidden enough! Now <b>▲ float up</b> and stay calm so birds can land on your back and eat bugs.');
      if (msg === 'dodged') return T('<b>躲過了！</b>美洲豹走開了，可以<b>▲ 浮上來</b>換氣、讓小鳥停到背上。', '<b>Hidden!</b> The jaguar walked off. <b>▲ Float up</b> to breathe and let birds land on your back.');
      return T('你是一隻水豚！美洲豹在岸上走來走去。牠出現「❗」時按<b>▼</b>潛到「潛望鏡」，走開了再<b>▲</b>浮上來，讓小鳥坐到背上。', 'You are a capybara! A jaguar prowls the bank. When it shows “❗”, press <b>▼</b> to go periscope; when it walks away, <b>▲</b> float up and let birds sit on your back.');
    }
    const ok = od.ok;
    if (ok.step === 'done') return T('<b>寶寶回來了！</b>霍加狓媽媽用<b>人聽不到的超低音</b>（次聲波）跟寶寶說話，科學家認為這樣比較不會引來豹。', '<b>The calf came!</b> Okapi mothers talk to their calves with sounds <b>too low for people to hear</b> (infrasound), which scientists think helps keep leopards from noticing.');
    if (ok.step === 'hide') {
      if (ok.res === 'seen') return ok.why === 'open' ? T('<b>被豹看到了！</b>站在亮亮的空地上，身體輪廓一下就被看出來。躲到<b>斑駁光影</b>裡，條紋會跟光影混在一起。', '<b>The leopard saw you!</b> In the bright open patch your outline stands out. Hide in the <b>dappled light</b>, where your stripes blend with the patches of light.') : T('<b>被豹看到了！</b>你在動。豹經過的時候要<b>站著不動</b>，條紋才有隱身的效果。', '<b>The leopard saw you!</b> You were moving. <b>Freeze</b> as it passes so your stripes can do their job.');
      if (ok.res === 'hidden') return T('<b>豹沒看到你！</b>腿上的條紋在一條一條的光影裡，把身體的輪廓拆開了。', '<b>The leopard didn’t see you!</b> The stripes on your legs broke up your outline among the stripes of light.');
      return T('你是一隻霍加狓！豹快來了。用 <b>◀ ▶</b> 或拖曳，走到<b>斑駁光影</b>裡，豹經過的時候<b>不要動</b>。', 'You are an okapi! A leopard is coming. Use <b>◀ ▶</b> or drag to walk into the <b>dappled light</b>, and <b>freeze</b> while it passes.');
    }
    if (ok.call?.leopard) return T('<b>豹聽到了，抬起頭來！</b>這個聲音豹也聽得到。換一種叫法，用<b>人和豹都很難聽到</b>的聲音。', '<b>The leopard heard it and looked up!</b> It can hear this sound too. Try a sound that people and leopards can hardly hear.');
    if (ok.call) return T('寶寶聽到了，正在走過來……', 'The calf heard you and is on its way…');
    return T('寶寶躲在左邊的草叢裡，豹在右邊休息。要怎麼叫寶寶，<b>又不讓豹聽到</b>？', 'The calf is hiding in the ferns on the left and a leopard is resting on the right. How can you call the calf <b>without the leopard hearing</b>?');
  }
  function dexHtml() {
    const show = hs.showRec;
    return `<div class="dex"><h3>${T('角鵰紀錄卡', 'Harpy record cards')}<span>${records.length} / ${REC_ORDER.length}</span></h3>
      <div class="row recs five">${REC_ORDER.map((id) => { const R = REC[id], got = records.includes(id); return `<button type="button" data-rec="${id}" class="${got ? 'got' : 'locked'}${hs.fresh === id ? ' fresh' : ''}${show === id ? ' on' : ''}" aria-pressed="${show === id}"><span class="big">${got ? R.ico : '❔'}</span><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${show ? `<p class="fact">${REC[show].ico} ${records.includes(show) ? L(REC[show].text) : T(`還沒拿到。${L(REC[show].how)}就會得到這張卡。`, `Not yet. ${L(REC[show].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function oddDexHtml() {
    const all = ODD.every((o) => oddDone[o.id]);
    return `<div class="dex"><h3>${T('怪咖檔案', 'Oddball files')}<span>${ODD.filter((o) => oddDone[o.id]).length} / ${ODD.length}</span></h3>
      <div class="row recs">${ODD.map((o) => `<button type="button" data-odd="${o.id}" class="${oddDone[o.id] ? 'got' : 'locked'}${od.fresh === o.id ? ' fresh' : ''}${od.m === o.id ? ' on' : ''}" aria-pressed="${od.m === o.id}"><span class="big">${oddDone[o.id] ? o.ico : '❔'}</span><b>${o.ep}</b><span>${L(o.name)}</span></button>`).join('')}
      <button type="button" class="${all ? 'got' : 'locked'}" disabled><span class="big">${all ? '🏅' : '🔒'}</span><b>${T('徽章', 'Badge')}</b><span>${T('雨林怪咖調查員', 'Oddball expert')}</span></button></div></div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'hunt') {
      const lv = lvNow(), top = unlockedLevel(), st = hs.stage;
      hs.phaseKey = `${st}|${hs.s.phase}`;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦅 ${T('開始打獵！', 'Start hunting!')}</button>` : ''}
        ${st === 'play' ? `<div class="meters three"><div class="meter"><span>🐣 ${T('寶寶', 'Chick')}</span><b id="m-food">0 / ${lv.goal}</b></div><div class="meter"><span>🪶 ${T('羽毛', 'Feathers')}</span><b id="m-hp"></b></div><div class="meter"><span>☀️ ${T('天黑前', 'Till dark')}</span><b id="m-time"></b></div></div>
          <div class="acts"><button class="cta hold act" id="act" type="button" ${hs.demo ? 'disabled' : ''}>🦅</button><button class="ghost drop" id="drop" type="button" ${hs.demo ? 'disabled' : ''}>✋ ${T('放手', 'Let go')}</button></div>
          <p class="keys">${T('👆 按住畫面：往那裡飛　✋ 放開：停下來聽　鍵盤：方向鍵飛、空白鍵拔／撕、X 放手', '👆 Hold the picture: fly there · ✋ Let go: stop and listen · Keys: arrows fly, Space pulls/tears, X lets go')}</p>` : ''}
        ${st === 'win' ? (hs.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : `<div class="stars" aria-label="${T('星星', 'Stars')}">${[1, 2, 3].map((k) => `<span class="${M.stars(hs.s) >= k ? 'on' : ''}">★</span>`).join('')}</div>${hs.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[hs.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[hs.lv + 1].id].name)} →`)}</button>` : `<button class="cta next" id="next" type="button">${T('下一步：雨林怪咖檔案 →', 'Next: rainforest oddballs →')}</button>`}<button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`) : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${hs.fails >= 2 && !hs.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels five" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${hs.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${best[i] ? `<i>${'★'.repeat(best[i])}</i>` : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startHunt());
      panel.querySelectorAll('#retry').forEach((b) => b.addEventListener('click', retry));
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(hs.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('odd'));
      const act = $('#act');
      if (act) { act.addEventListener('pointerdown', (e) => { e.preventDefault(); tap(); act.classList.add('down'); }); act.addEventListener('pointerup', () => act.classList.remove('down')); act.addEventListener('pointerleave', () => act.classList.remove('down')); act.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); tap(); } }); }
      $('#drop')?.addEventListener('click', letGo);
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { hs.showRec = hs.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
      talkKey = ''; updatePlay();
    } else {
      const m = od.m;
      let ctl = '';
      if (m === 'tarsier') {
        const ta = od.ta;
        ctl = ta.done ? `<button class="ghost" id="oddagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : `<div class="pad"><button class="pm hold" id="tl" type="button" aria-label="${T('頭往左轉', 'Turn head left')}">↺</button><button class="cta grab" id="leap" type="button">🦘 ${T('跳！', 'Leap!')}</button><button class="pm hold" id="tr" type="button" aria-label="${T('頭往右轉', 'Turn head right')}">↻</button></div><p class="keys">${T('鍵盤：← → 轉頭、空白鍵跳', 'Keys: ← → turn head, Space to leap')}</p>`;
      } else if (m === 'capy') {
        const cp = od.cp;
        ctl = cp.done ? `<button class="ghost" id="oddagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : `<div class="depth" role="group" aria-label="${T('深度', 'Depth')}">${[[0, '🐹', ['浮著', 'Float']], [1, '👀', ['潛望鏡', 'Periscope']], [2, '🫧', ['潛下去', 'Dive']]].map(([d, i, t]) => `<button type="button" data-depth="${d}" aria-pressed="${cp.depth === d}"><span class="big">${i}</span>${L(t)}</button>`).join('')}</div><p class="keys">${T('鍵盤：↑ 浮上來、↓ 潛下去', 'Keys: ↑ float up, ↓ dive')}</p>`;
      } else {
        const ok = od.ok;
        if (ok.step === 'hide') ctl = ok.res === 'seen' ? `<button class="cta" id="okretry" type="button">🔁 ${T('再躲一次', 'Hide again')}</button>` : `<div class="pad"><button class="pm hold" id="ol" type="button" aria-label="${T('往左走', 'Walk left')}">◀</button><div class="padnote">${T('走到斑駁光影裡，<b>不要動</b>', 'Walk into the dappled light and <b>freeze</b>')}</div><button class="pm hold" id="or" type="button" aria-label="${T('往右走', 'Walk right')}">▶</button></div>`;
        else if (ok.step === 'call') ctl = ok.call?.leopard && ok.ct >= 2.2 ? `<button class="cta" id="okretry" type="button">🔁 ${T('換一種叫法', 'Try another call')}</button>` : `<div class="choices">${[['bleat', '🐐', ['高高的「咩～」', 'High “meh!”']], ['grunt', '🗣️', ['普通的叫聲', 'Ordinary call']], ['infra', '🌊', ['超低音（次聲波）', 'Very low (infrasound)']]].map(([id, i, t]) => `<button type="button" data-call="${id}" ${ok.call ? 'disabled' : ''}><span class="big">${i}</span>${L(t)}</button>`).join('')}</div>`;
        else ctl = `<button class="ghost" id="oddagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`;
      }
      const all = ODD.every((o) => oddDone[o.id]);
      panel.innerHTML = `
        <div class="oddpick" role="group" aria-label="${T('三個任務', 'Three missions')}">${ODD.map((o) => `<button type="button" data-pick="${o.id}" aria-pressed="${od.m === o.id}" class="${oddDone[o.id] ? 'done' : ''}"><span class="big">${o.ico}</span><b>${L(o.name)}</b><small>${L(o.task)}</small>${oddDone[o.id] ? '<i>★</i>' : ''}</button>`).join('')}</div>
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${oddTalk()}</p></div>
        ${ctl}
        ${all ? `<div class="badge"><span class="big">🏅</span><div><b>${T('雨林怪咖調查員', 'Rainforest oddball expert')}</b><span>${T('三個任務都完成了！', 'All three missions done!')}</span></div></div>` : ''}
        ${oddDexHtml()}`;
      panel.querySelectorAll('[data-pick],[data-odd]').forEach((b) => { b.onclick = () => pickOdd(b.dataset.pick || b.dataset.odd); });
      $('#leap')?.addEventListener('click', tarsierJump);
      bindHold($('#tl'), (on) => { od.ta.turn = on ? -1 : od.ta.turn === -1 ? 0 : od.ta.turn; if (on) od.ta.aim = null; });
      bindHold($('#tr'), (on) => { od.ta.turn = on ? 1 : od.ta.turn === 1 ? 0 : od.ta.turn; if (on) od.ta.aim = null; });
      bindHold($('#ol'), (on) => { od.ok.mv = on ? -1 : od.ok.mv === -1 ? 0 : od.ok.mv; });
      bindHold($('#or'), (on) => { od.ok.mv = on ? 1 : od.ok.mv === 1 ? 0 : od.ok.mv; });
      panel.querySelectorAll('[data-depth]').forEach((b) => { b.onclick = () => setDepth(+b.dataset.depth); });
      panel.querySelectorAll('[data-call]').forEach((b) => { b.onclick = () => okapiCall(b.dataset.call); });
      $('#okretry')?.addEventListener('click', retryOkapi);
      $('#oddagain')?.addEventListener('click', () => pickOdd(od.m));
      oddKey = oddTalk();
    }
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
  let talkKey = '', oddKey = '';
  function updatePlay() {
    if (tab !== 'hunt' || !$('#talk')) return;
    const s = hs.s, lv = lvNow();
    if (hs.stage === 'play' && `${hs.stage}|${s.phase}` !== hs.phaseKey) { hs.phaseKey = `${hs.stage}|${s.phase}`; }
    const talk = huntTalk();
    if (talk !== talkKey) { talkKey = talk; $('#talk').innerHTML = talk; }
    if (hs.stage === 'play') {
      const f = $('#m-food'), h = $('#m-hp'), t = $('#m-time'), a = $('#act'), d = $('#drop');
      if (f) f.textContent = `${s.food} / ${lv.goal}`;
      if (h) h.textContent = '🪶'.repeat(Math.max(0, s.hp)) + '·'.repeat(M.HP - Math.max(0, s.hp));
      if (t) { const left = Math.max(0, Math.ceil(lv.time - s.t)); t.textContent = T(`${left} 秒`, `${left} s`); t.classList.toggle('low', left <= 12); }
      if (a) {
        const txt = s.phase === 'pull' ? (kgOf(s.prey[s.grab].k) > M.LIFT ? T('💪 拔不動……', '💪 Won’t budge…') : T('💪 拔！（連按）', '💪 Pull! (tap fast)')) : s.phase === 'feed' ? T('🍖 撕一條餵寶寶', '🍖 Tear a strip') : s.carry ? T('🦅 帶回巢', '🦅 Take it home') : T('🦅 找獵物', '🦅 Find prey');
        if (a.textContent !== txt) a.textContent = txt;
        const live = !hs.demo && (s.phase === 'pull' || s.phase === 'feed');
        a.disabled = !live; a.classList.toggle('alert', live);
      }
      if (d) d.disabled = hs.demo || s.phase !== 'pull';
    }
    canvas?.setAttribute('aria-label', T(`雨林樹冠。${L(LEVEL_TEXT[lv.id].name)}：寶寶吃了 ${s.food} / ${lv.goal}，羽毛 ${s.hp}，還有 ${Math.max(0, Math.ceil(lv.time - s.t))} 秒天黑。`, `Rainforest canopy. ${L(LEVEL_TEXT[lv.id].name)}: chick fed ${s.food} / ${lv.goal}, ${s.hp} feathers, ${Math.max(0, Math.ceil(lv.time - s.t))} s until dark.`));
  }
  function updateOdd() {
    if (tab !== 'odd' || !$('#talk')) return;
    const t = oddTalk();
    if (t !== oddKey) { oddKey = t; $('#talk').innerHTML = t; }
    if (od.m === 'capy') document.querySelectorAll('[data-depth]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.depth === od.cp.depth)));
  }
  function setTab(next) {
    if (tab === next) return;
    if (hs.stage === 'play') resetHunt();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    fit(); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  function render() {
    document.documentElement.lang = lang ? 'en' : 'zh-Hant';
    document.title = `${L(C.title)}｜${T('科學好好聽實驗遊戲', 'Science Good Listen experiment game')}`;
    const open = $('#grown')?.open;
    const eps = [['EP.232', ['雨林中的尤達大師：眼鏡猴的超能力與玻璃般脆弱的靈魂', 'The Yoda of the rainforest: the tarsier’s superpowers and fragile soul'], 'https://play.kidsci.app/ep/232/'], ['EP.206', ['水豚君的佛系哲學：揭開「世界上最大的老鼠」稱霸地球的秘密', 'The chilled-out capybara: secrets of the world’s biggest rodent'], 'https://play.kidsci.app/ep/206/'], ['EP.212', ['穿著斑馬褲的長頸鹿：揭開非洲獨角獸「霍加狓」的神祕面紗', 'The giraffe in zebra trousers: the mysterious okapi'], 'https://play.kidsci.app/ep/212/']];
    $('#app').innerHTML = `
      <header class="topbar">
        <a class="brand" href="../catalog/" aria-label="${T('全部實驗遊戲', 'All experiment games')}"><img src="logo.png" alt="${T('科學好好聽', 'Science Good Listen')}" width="116" height="46"></a><span class="gamepill">🎮 ${T('實驗遊戲', 'Experiment game')}</span>
        <div class="switch" role="group" aria-label="${T('語言', 'Language')}"><button type="button" id="zh" aria-pressed="${!lang}">中文</button><button type="button" id="en" aria-pressed="${!!lang}">EN</button></div>
      </header>
      <main class="wrap">
        <section class="hero">
          <p class="eyebrow">🎧 EP.216・232・206・212 · ${T('雨林島', 'Rainforest Island')}</p>
          <h1>${T('樹冠<em>刺客</em>角鵰', 'The harpy eagle, <em>canopy</em> assassin')}</h1>
          <p class="sub">${T('雨林的樹葉這麼密，看不到獵物怎麼打獵？當一隻角鵰：停下來豎起「大餅臉」聽聲音、在樹枝間急轉、把樹懶拔下來，再回巢撕成小條餵寶寶。', 'How do you hunt when the leaves are too thick to see through? Be a harpy eagle: stop and raise your “dish face” to listen, twist between branches, pull a sloth off its branch, then tear the meat into strips for your chick.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="hunt" aria-selected="${tab === 'hunt'}"><span class="n">1</span><span class="t">🦅 ${T('樹冠刺客角鵰', 'Canopy hunter')}<small>${T('聽、飛、拔、餵', 'Listen, fly, pull, feed')}</small></span></button>
          <button type="button" role="tab" data-tab="odd" aria-selected="${tab === 'odd'}"><span class="n">2</span><span class="t">🔎 ${T('雨林怪咖檔案', 'Rainforest oddballs')}<small>${T('眼鏡猴・水豚・霍加狓', 'Tarsier · capybara · okapi')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('雨林', 'Rainforest')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('角鵰的三個祕密', 'Three secrets of the harpy eagle')}</h2>
          <div class="steps">
            <article><div class="ico">🎧</div><h3>${T('大餅臉是收音器', 'A dish for sound')}</h3><p>${T('角鵰正面看起來像呆萌的大叔，臉上那圈羽毛叫「面盤」。科學家認為牠豎起這圈羽毛，可以像衛星接收器一樣把聲音收進耳朵，在看不清楚的茂密雨林裡靠聽找獵物。', 'From the front a harpy eagle looks like a goofy uncle. The ring of feathers around its face is called a facial disc. Scientists think that when it raises these feathers they guide sound to its ears like a satellite dish, so it can hunt by ear in thick forest where it can’t see far.')}</p></article>
            <article><div class="ico">🦅</div><h3>${T('比熊還長的爪子', 'Claws longer than a bear’s')}</h3><p>${T('角鵰的後爪最長大約 13 公分，比很多灰熊的爪子還長。雌鳥大約 6–9 公斤，比雄鳥大，能把跟自己差不多重的樹懶和猴子從樹上拔起來帶走。', 'A harpy eagle’s back talons can grow to about 13 cm, longer than many grizzly bear claws. Females weigh about 6–9 kg, bigger than males, and can pull sloths and monkeys about their own weight off branches and carry them away.')}</p></article>
            <article><div class="ico">🐣</div><h3>${T('兇猛又溫柔', 'Fierce and gentle')}</h3><p>${T('打獵毫不留情，回巢卻溫柔地把肉撕成小條餵寶寶。一對角鵰大約兩三年才養大一隻寶寶；森林被砍掉超過一半，爸媽就很難帶回夠多的食物。', 'Ruthless when hunting, it tears meat into little strips to feed its chick at home. A pair raises only one chick about every two to three years, and where more than half the forest is cut down, parents struggle to bring back enough food.')}</p></article>
          </div>
          <p class="more">${T('雨林島上還住著其他怪咖：眼睛比腦子還大、頭可以轉到背後的<b>眼鏡猴</b>；眼睛、耳朵、鼻孔排成一條線的<b>水豚</b>；穿著斑馬褲、用人聽不到的超低音跟寶寶說話的<b>霍加狓</b>。到第 2 個玩法認識牠們！', 'Rainforest Island has other oddballs too: the <b>tarsier</b>, whose eyes are as big as its brain and who can turn its head to look behind; the <b>capybara</b>, with eyes, ears and nostrils in a line; and the <b>okapi</b> in zebra trousers, who talks to its calf in sounds too low for us to hear. Meet them in the second game!')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》雨林島的四集：角鵰的大餅臉和大爪子、眼鏡猴的大眼睛、水豚的潛望鏡臉、霍加狓的條紋和超低音。', 'This experiment game goes with four Science Good Listen episodes from Rainforest Island: the harpy eagle’s dish face and huge talons, the tarsier’s giant eyes, the capybara’s periscope face, and the okapi’s stripes and secret low calls.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的雨林島聽故事', 'Listen on Rainforest Island')}</a>${eps.map(([ep, t, u]) => `<a class="link-btn alt" href="${u}">🎧 ${ep}｜${L(t)}</a>`).join('')}</div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); talkKey = ''; oddKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const local = (e) => { const r = canvas.getBoundingClientRect(); return { px: e.clientX - r.left, py: e.clientY - r.top }; };
    canvas.onpointerdown = (e) => {
      ac();
      if (tab === 'hunt') {
        if (hs.stage === 'ready') { startHunt(); return; }
        if (hs.stage !== 'play' || hs.demo) return;
        if (hs.s.phase === 'pull' || hs.s.phase === 'feed') { tap(); return; }
        hs.ptr = local(e); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      } else {
        const p = local(e), x = wx(p.px), y = wy(p.py);
        if (od.m === 'tarsier') { od.ta.aim = clamp(Math.atan2(y - 20, x) * 180 / Math.PI + 90, -180, 180); if (od.ta.aim > 180) od.ta.aim -= 360; od.ta.drag = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
        else if (od.m === 'capy') setDepth(y < WATER - 10 ? Math.max(0, od.cp.depth - 1) : Math.min(2, od.cp.depth + 1));
        else if (od.m === 'okapi' && od.ok.step === 'hide' && !od.ok.res) { od.ok.drag = true; od.ok.dragX = x; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      }
    };
    canvas.onpointermove = (e) => {
      if (tab === 'hunt') { if (hs.ptr) hs.ptr = local(e); return; }
      const p = local(e), x = wx(p.px), y = wy(p.py);
      if (od.m === 'tarsier' && od.ta.drag) { let a = Math.atan2(y - 20, x) * 180 / Math.PI + 90; if (a > 180) a -= 360; od.ta.aim = a; }
      if (od.m === 'okapi' && od.ok.drag) { od.ok.dragX = x; }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { hs.ptr = null; if (od.ta) od.ta.drag = false; if (od.ok) { od.ok.drag = false; od.ok.mv = od.ok.mvKey || 0; } };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const isKey = (e, list) => list.includes(e.key);
  const K_UP = ['ArrowUp', 'w', 'W'], K_DOWN = ['ArrowDown', 's', 'S'], K_LEFT = ['ArrowLeft', 'a', 'A'], K_RIGHT = ['ArrowRight', 'd', 'D'], K_ACT = [' ', 'Enter'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], [data-pick], [data-odd], [data-depth], [data-call], #retry, #go, #nextlv, #next, #demo, #drop, #okretry, #oddagain')) return;
    if (tab === 'hunt') {
      if (hs.stage === 'play' && !hs.demo) {
        if (isKey(e, K_LEFT)) hs.keys.x = -1; else if (isKey(e, K_RIGHT)) hs.keys.x = 1; else if (isKey(e, K_UP)) hs.keys.y = -1; else if (isKey(e, K_DOWN)) hs.keys.y = 1;
        else if (isKey(e, K_ACT)) { if (!e.repeat) tap(); } else if (e.key === 'x' || e.key === 'X' || e.key === 'Escape') letGo(); else return;
        e.preventDefault();
      } else if (hs.stage === 'ready' && onBody && isKey(e, K_ACT)) { startHunt(); e.preventDefault(); }
    } else if (od.m === 'tarsier') {
      if (isKey(e, K_LEFT)) { od.ta.turn = -1; od.ta.aim = null; e.preventDefault(); } else if (isKey(e, K_RIGHT)) { od.ta.turn = 1; od.ta.aim = null; e.preventDefault(); } else if (isKey(e, K_ACT) && onBody) { if (!e.repeat) tarsierJump(); e.preventDefault(); }
    } else if (od.m === 'capy') {
      if (isKey(e, K_UP)) { setDepth(od.cp.depth - 1); e.preventDefault(); } else if (isKey(e, K_DOWN)) { setDepth(od.cp.depth + 1); e.preventDefault(); }
    } else if (od.m === 'okapi') {
      if (isKey(e, K_LEFT)) { od.ok.mv = -1; od.ok.mvKey = -1; e.preventDefault(); } else if (isKey(e, K_RIGHT)) { od.ok.mv = 1; od.ok.mvKey = 1; e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => {
    if (isKey(e, K_LEFT) && hs.keys.x === -1) hs.keys.x = 0; if (isKey(e, K_RIGHT) && hs.keys.x === 1) hs.keys.x = 0;
    if (isKey(e, K_UP) && hs.keys.y === -1) hs.keys.y = 0; if (isKey(e, K_DOWN) && hs.keys.y === 1) hs.keys.y = 0;
    if ((isKey(e, K_LEFT) || isKey(e, K_RIGHT)) && od.ta) od.ta.turn = 0;
    if ((isKey(e, K_LEFT) || isKey(e, K_RIGHT)) && od.ok) { od.ok.mv = 0; od.ok.mvKey = 0; }
  });
  window.addEventListener('blur', () => { hs.keys = { x: 0, y: 0 }; hs.ptr = null; if (od.ta) od.ta.turn = 0; if (od.ok) od.ok.mv = 0; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      if (tab === 'hunt') { stepHunt(dt); fitHunt(); world(); drawHunt(); }
      else {
        stepParts(dt); fitOdd();
        if (od.m === 'tarsier') stepTarsier(dt); else if (od.m === 'capy') stepCapy(dt); else {
          const ok = od.ok; if (ok.drag && ok.step === 'hide' && !ok.res) { const d = ok.dragX - OKX(ok.fx); ok.mv = Math.abs(d) < 8 ? 0 : Math.sign(d); }
          stepOkapi(dt);
        }
        updateOdd();
        world();
        if (od.m === 'tarsier') drawTarsier(); else if (od.m === 'capy') drawCapyScene(); else drawOkapiScene();
      }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { hs.lv = unlockedLevel(); hs.s = M.start(hs.lv); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__canopyhunt = { hs, od, M, startHunt, retry, demo, tap, letGo, selectLevel, setTab, pickOdd, tarsierJump, setDepth, okapiCall, retryOkapi, play(i) { if (i !== undefined) hs.lv = i; resetHunt(); hs.auto = true; startHunt(); }, get records() { return records; }, get best() { return best; }, get oddDone() { return oddDone; }, toScreen: (x, y) => [sx(x), sy(y)] };
})();
