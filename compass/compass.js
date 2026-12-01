'use strict';
// 磁鐵的隱形手——拖著磁鐵吸、翻面推，讓磁浮列車衝刺（磁力闖關），再自己做一個會找北方的指南針（做一個指南針）。規則和數字來自 compass-model.js。
(() => {
  const C = window.CONFIG, M = window.CompassModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'play';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const fmt = (n) => Math.round(n).toLocaleString(lang ? 'en-US' : 'zh-TW');
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const poleName = (p) => (p > 0 ? 'N' : 'S');

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    iron: { ico: '🔩', name: ['鐵珠回家', 'Steel ball home'], short: ['鐵珠', 'Steel ball'] },
    push: { ico: '🧲', name: ['把磁鐵球推進車庫', 'Push the magnet ball in'], short: ['推推看', 'Push it'] },
    both: { ico: '⏱️', name: ['兩顆一起，限時 90 秒', 'Both balls in 90 seconds'], short: ['兩顆', 'Both'] },
    maglev: { ico: '🚄', name: ['磁浮列車衝刺', 'Maglev sprint'], short: ['磁浮列車', 'Maglev'] },
  };
  const READY = {
    iron: ['<b>按住畫面</b>，磁鐵就放到桌上；拖著它走，鐵珠會跟過來。把鐵珠帶進<b>金色的洞</b>，別掉進黑洞！<b>放開手指</b>＝把磁鐵拿起來。', '<b>Press on the picture</b> to put the magnet down, then drag it and the steel ball follows. Lead it into the <b>gold hole</b> and keep it out of the black holes! <b>Lift your finger</b> to pick the magnet up.'],
    push: ['這次的球<b>本身就是磁鐵</b>，上面是 <b>N 極</b>。車庫有<b>玻璃罩</b>，磁鐵進不去，只能從外面<b>推</b>它進去。按<b>🔄 翻面</b>換 N、S 試試看！', 'This ball <b>is a magnet</b> with its <b>N pole</b> on top. The garage has a <b>glass cover</b> your magnet cannot enter, so you have to <b>push</b> the ball in from outside. Press <b>🔄 Flip</b> to swap N and S!'],
    both: ['<b>鐵珠和磁鐵球一起來</b>，90 秒內都要回家！小心：你用 N 極吸鐵珠的時候，磁鐵球會被推開喔。', '<b>The steel ball and the magnet ball together</b>, both home within 90 seconds! Careful: when you pull the steel ball with N, the magnet ball gets pushed away.'],
    maglev: ['<b>真的磁浮列車！</b>軌道上的線圈一個 N、一個 S。列車的磁鐵是 N：<b>後面的 N 推、前面的 S 吸</b>，它就往前衝。列車的磁鐵一<b>越過線圈中間的虛線</b>，就按<b>🔄 翻面</b>！衝到時速 500 公里！', '<b>A real maglev!</b> The coils on the track go N, S, N, S. The train’s magnet is N: <b>the N behind pushes and the S ahead pulls</b>, so it races forward. Each time the train’s magnet <b>crosses the dashed line in the middle of a coil</b>, press <b>🔄 Flip</b>! Reach 500 km/h!'],
  };
  const FAIL = {
    snapIron: ['<b>啪！鐵珠黏在磁鐵上了！</b>靠太近，磁力突然變得超大，鐵珠就跳上來了。', '<b>Snap! The steel ball stuck to the magnet!</b> Too close, the pull suddenly gets huge and the ball jumps up.'],
    snapMag: ['<b>啪！兩塊磁鐵抱在一起了！</b>你用的是<b>不同的極</b>（N 對 S），異極會互相吸。', '<b>Snap! The two magnets hugged!</b> You used <b>opposite poles</b> (N and S), and opposite poles pull together.'],
    hole: ['<b>咕咚，掉進洞裡了！</b>球滾太快，停不下來。', '<b>Plop, it fell into a hole!</b> The ball rolled too fast to stop.'],
    time: ['<b>時間到了！</b>還有球沒回家。', '<b>Time is up!</b> A ball is still not home.'],
    slow: ['<b>軌道跑完了，還不到時速 500 公里！</b>線圈翻面太慢，常常變成「後面吸、前面推」，把列車往後拉。', '<b>Out of track before 500 km/h!</b> The coils flipped too late, so they often pulled from behind and pushed from ahead, dragging the train back.'],
    stall: ['<b>列車停住了！</b>線圈的方向一直不對，推和吸都把列車往後拉。', '<b>The train stopped!</b> The coils kept facing the wrong way, so the pushing and pulling dragged it back.'],
  };
  const FIX = {
    snapIron: ['改進：磁鐵<b>走在球前面一點點</b>，球快追上就再往前移，不要停在球旁邊。', 'Fix: keep the magnet <b>a little ahead</b> of the ball, and move on as it catches up. Do not stop right next to it.'],
    snapMag: ['改進：要<b>推</b>，就翻成<b>一樣的極</b>（N 對 N）。同極相斥！', 'Fix: to <b>push</b>, flip to the <b>same pole</b> (N to N). Like poles push apart!'],
    hole: ['改進：<b>放開手指</b>把磁鐵拿起來，球就會慢下來；或把磁鐵移到前面擋一下。', 'Fix: <b>lift your finger</b> to pick the magnet up and the ball slows down, or move the magnet ahead to hold it back.'],
    time: ['改進：先帶<b>鐵珠</b>，再翻面去推<b>磁鐵球</b>。', 'Fix: bring the <b>steel ball</b> first, then flip and push the <b>magnet ball</b>.'],
    slow: ['改進：盯著列車上的<b>黃色線</b>，碰到線圈的虛線就<b>馬上按</b>，跟著節奏按。', 'Fix: watch the <b>yellow line</b> on the train, and <b>press straight away</b> when it reaches a coil’s dashed line. Keep the rhythm.'],
    stall: ['改進：看到<b>紅色的「翻面！」</b>就按一下，不要一直亂按。', 'Fix: press once when you see the <b>red “Flip!”</b>, and do not mash the button.'],
  };
  const WIN = {
    iron: ['<b>回家了！</b>磁鐵隔著空氣就能吸鐵，N 極和 S 極都吸得動鐵珠。下一關，球自己也是磁鐵喔！', '<b>Home!</b> A magnet pulls iron through the air, and both N and S pull the steel ball. Next level, the ball is a magnet too!'],
    push: ['<b>推進去了！</b>N 對 N、S 對 S：<b>同極相斥</b>；N 對 S：<b>異極相吸</b>。磁鐵的兩隻小手，一隻推、一隻拉！', '<b>Pushed in!</b> N to N or S to S: <b>like poles push apart</b>. N to S: <b>opposite poles pull together</b>. A magnet’s two hands, one pushes and one pulls!'],
    both: ['<b>兩顆都回家了！</b>你已經會用吸和推了。最後一關：真的磁浮列車，也是靠同樣的道理跑的！', '<b>Both are home!</b> You can pull and push now. Last level: a real maglev train runs on exactly the same idea!'],
    maglev: ['<b>衝過時速 500 公里！</b>日本的磁浮列車就是這樣：線圈不停換 N、S，前面吸、後面推。2015 年 4 月 21 日，L0 系列跑出<b>時速 603 公里</b>的世界紀錄！', '<b>Over 500 km/h!</b> That is how Japan’s maglev works: the coils keep swapping N and S, pulling ahead and pushing behind. On 21 April 2015 the L0 Series set a world record of <b>603 km/h</b>!'],
  };
  const REC = {
    stone: { ico: '🪨', name: ['會吸鐵的黑石頭', 'The stone that grabs iron'], text: ['很久很久以前，人們發現有一種黑石頭（天然磁石，是一種磁鐵礦）會把鐵吸過去。這就是人類最早認識的磁鐵！', 'Long, long ago people found a black stone (lodestone, a kind of magnetite) that pulls iron towards it. It was the first magnet people knew about!'], how: ['失敗一次', 'Fail once'] },
    sea: { ico: '⛵', name: ['陰天看指南針', 'A compass for cloudy days'], text: ['大約 1119 年，宋朝的朱彧在《萍洲可談》寫下：船夫晚上看星星、白天看太陽，陰天就看指南針。這是目前知道最早的航海指南針紀錄。', 'Around 1119, Zhu Yu of the Song dynasty wrote that sailors steered by the stars at night and the Sun by day, and on cloudy days by the compass. It is the earliest known record of a compass used at sea.'], how: ['讓針找到北方', 'Make the needle find north'] },
    gilbert: { ico: '🌍', name: ['地球是一塊大磁鐵', 'The Earth is a big magnet'], text: ['1600 年，英國的吉爾伯特寫了《論磁》：他做了一顆圓圓的磁石「小地球」，發現小指南針在上面的表現和在地球上一樣，所以說地球本身就是一塊大磁鐵。', 'In 1600, William Gilbert of England wrote “On the Magnet”. He made a little round lodestone Earth, saw that small compass needles behaved on it just as they do on the Earth, and said that the Earth itself is a giant magnet.'], how: ['答對指南針問題', 'Answer the compass question'] },
    curie: { ico: '🔥', name: ['燒到 770 度', 'Heated to 770 °C'], text: ['鐵加熱到攝氏 770 度左右，小磁區被熱得亂跳，排不整齊，磁性就不見了。這個溫度叫「居禮溫度」。', 'Heat iron to about 770 °C and its tiny magnetic domains jiggle so much that they cannot stay lined up, so the magnetism disappears. This temperature is called the Curie point.'], how: ['把針加熱', 'Heat the needle'] },
    l0: { ico: '🚄', name: ['時速 603 公里', '603 km/h'], text: ['2015 年 4 月 21 日，日本的 L0 系列超導磁浮列車在山梨實驗線跑出時速 603 公里，是目前跑最快的列車紀錄。', 'On 21 April 2015, Japan’s L0 Series superconducting maglev reached 603 km/h on the Yamanashi test line, the fastest any train has gone.'], how: ['過第 4 關', 'Clear level 4'] },
  };
  const ITEM_TEXT = {
    nail: { name: ['鐵釘', 'Iron nail'], why: ['鐵釘是<b>鐵</b>做的，一下就被吸上來！', 'The nail is made of <b>iron</b>, so it jumps right up!'] },
    clip: { name: ['迴紋針', 'Paper clip'], why: ['迴紋針是<b>鋼</b>做的，鋼裡面大部分是鐵，所以會被吸。', 'A paper clip is <b>steel</b>, which is mostly iron, so it is pulled.'] },
    can: { name: ['鋁罐', 'Aluminium can'], why: ['<b>鋁罐不理磁鐵！</b>鋁也是金屬，可是它不會被磁鐵吸起來。', '<b>The aluminium can ignores the magnet!</b> Aluminium is a metal, but a magnet cannot lift it.'] },
    coin: { name: ['銅片', 'Copper disc'], why: ['<b>銅也不會被吸。</b>不是所有金屬都會被磁鐵吸喔！', '<b>Copper is not pulled either.</b> Not every metal sticks to a magnet!'] },
    nickel: { name: ['鎳片', 'Nickel disc'], why: ['<b>鎳</b>會被吸！鐵、鈷、鎳是會被磁鐵吸的三個好朋友。', '<b>Nickel</b> is pulled! Iron, cobalt and nickel are the three friends that magnets pull.'] },
    block: { name: ['塑膠積木', 'Plastic brick'], why: ['塑膠不是金屬，磁鐵當然吸不動。', 'Plastic is not a metal, so of course the magnet cannot move it.'] },
  };
  const QUIZ = { q: ['浮在水上的針，紅色的 N 極最後指向哪裡？', 'Floating on water, where does the red N end of the needle end up pointing?'],
    a: [['⬆️ 北方', '⬆️ North'], ['⬇️ 南方', '⬇️ South'], ['➡️ 東方', '➡️ East']], ok: 0,
    why: [['對！地球是一塊大磁鐵，<b>北方那頭藏著磁鐵的 S 極</b>。針的 N 極被它吸過去：<b>異極相吸</b>！', 'Yes! The Earth is a giant magnet, and <b>the magnet’s S pole is hidden up in the north</b>. The needle’s N end is pulled towards it: <b>opposite poles attract</b>!'], ['再看看水碗：紅色那頭停在「北」的那一邊喔。', 'Look at the bowl again: the red end stops on the “North” side.'], ['再看看水碗：針是南北方向，不是東西方向。', 'Look at the bowl again: the needle lies north–south, not east–west.']] };

  // ---------- 狀態 ----------
  let records = load('kidsci-compass-records', []).filter((k) => REC[k]);
  let best = load('kidsci-compass-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let makeDone = load('kidsci-compass-make', {}); if (typeof makeDone !== 'object' || !makeDone || Array.isArray(makeDone)) makeDone = {};
  const cleared = () => Object.keys(best).map(Number).filter((i) => M.LEVELS[i] && best[i] > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const tg = { lv: 0, s: null, train: null, stage: 'ready', result: null, tries: 1, fails: 0, demo: false, memo: {}, endT: 0, target: { x: -120, y: -150 }, ptr: false, keyDown: false, keys: { x: 0, y: 0 }, showRec: null, fresh: null, stars: 0, newBest: false, acc: 0, liftY: 0, flipT: 0, goalT: 0 };
  const mk = { step: 'test', tested: {}, stuck: {}, wob: {}, ds: M.domains(7), shown: null, strokes: 0, back: 0, stroke: null, needle: { angle: 1.9, w: 0 }, grab: null, spins: 0, away: false, quiz: null, wrong: null, temp: 25, fire: false, fireBtn: false, fireCv: false, peak: 25, item: null, fall: [], mag: { x: 0, y: -160, down: false } };
  mk.shown = mk.ds.slice();
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); tg.fresh = id; save('kidsci-compass-records', records);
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
  const VIEW = { x0: -322, x1: 322, y0: -232, y1: 208 };
  let cam = { s: 1, ox: 0, oy: 0 };
  const narrow = () => cw < 560;
  function fit() {
    const y0 = narrow() ? -266 : VIEW.y0;   // 手機：上面多留一行給關卡名稱
    const w = VIEW.x1 - VIEW.x0, h = VIEW.y1 - y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (VIEW.x0 + w / 2) * s, oy: ch / 2 - (y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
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
  /** 畫在世界座標裡、跟著縮放的字（磁鐵上的 N、S）。 */
  function glyph(text, x, y, size, color = '#fff') {
    ctx.font = `900 ${size}px system-ui, -apple-system, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = color; ctx.fillText(text, x, y + size * 0.04);
  }
  function floatText(text, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; el.style.left = `${clamp(sx(x), 80, cw - 80)}px`; el.style.top = `${clamp(sy(y), 60, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left - cam.ox) / cam.s, y: (e.clientY - r.top - cam.oy) / cam.s }; };
  function arrow(x, y, ang, len, col, w = 5) {
    if (len < 4) return;
    const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len, hd = Math.min(14, len * 0.5);
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex - Math.cos(ang) * hd * 0.6, ey - Math.sin(ang) * hd * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex - Math.cos(ang - 0.5) * hd, ey - Math.sin(ang - 0.5) * hd); ctx.lineTo(ex - Math.cos(ang + 0.5) * hd, ey - Math.sin(ang + 0.5) * hd); ctx.closePath(); ctx.fill();
  }

  // ---------- 粒子：火花、彩帶、灰塵 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vy += 200 * dt; }
      else if (p.kind === 'dust') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 14; }
      else if (p.kind === 'ring') { p.r += dt * 140; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col ? `rgba(${p.col},${a})` : `rgba(255,230,120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'dust') { ctx.fillStyle = `rgba(${p.col || '230,235,240'},${0.45 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'ring') { ctx.strokeStyle = `rgba(${p.col || '255,220,120'},${a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff', '#e5483b', '#3b78e7'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function sparks(x, y, n = 16, col) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(40, 170); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.7), col); } }

  // ---------- 共用的圖：磁鐵、球 ----------
  const POLE_COL = { 1: '#e5483b', '-1': '#3b78e7' };
  function ironBall(x, y, r) {
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 4, r, r * 0.8, 0, 0, 7); ctx.fill();
    const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#d5dbe2'); g.addColorStop(1, '#5d6670');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  function magBall(x, y, r, pole) {
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x + 3, y + 4, r, r * 0.8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = POLE_COL[-pole]; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r * 0.78);
    g.addColorStop(0, pole > 0 ? '#ff9d8a' : '#9cc2ff'); g.addColorStop(1, POLE_COL[pole]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 0.78, 0, 7); ctx.fill();
    glyph(poleName(pole), x, y, r * 1.05);
  }
  /** 你手上的磁鐵（從上面看）。down：放在桌上；沒放下時浮高一點、影子變大。 */
  function handMagnet(x, y, pole, down, pulse = 0) {
    const R = M.MAG_R, lift = down ? 0 : 12;
    ctx.fillStyle = `rgba(0,0,0,${down ? 0.35 : 0.18})`; ctx.beginPath(); ctx.ellipse(x + (down ? 4 : 14), y + (down ? 5 : 18), R * (down ? 1 : 1.2), R * (down ? 0.85 : 1), 0, 0, 7); ctx.fill();
    if (down && !reduce) for (let k = 0; k < 3; k++) { const ph = (time * 0.8 + k / 3) % 1; ctx.strokeStyle = pole > 0 ? `rgba(255,120,100,${0.4 * (1 - ph)})` : `rgba(120,170,255,${0.4 * (1 - ph)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, R + 6 + ph * 70, 0, 7); ctx.stroke(); }
    ctx.save(); ctx.translate(x, y - lift); const k = 1 + pulse * 0.25 + (down ? 0 : 0.08); ctx.scale(k, k);
    ctx.globalAlpha = down ? 1 : 0.85;
    ctx.fillStyle = '#e9edf2'; ctx.beginPath(); ctx.arc(0, 0, R + 4, 0, 7); ctx.fill();
    const g = ctx.createRadialGradient(-6, -7, 2, 0, 0, R);
    g.addColorStop(0, pole > 0 ? '#ffa08f' : '#a4c6ff'); g.addColorStop(1, POLE_COL[pole]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
    glyph(poleName(pole), 0, 0, 22);
    ctx.restore(); ctx.globalAlpha = 1;
  }

  // ---------- 玩法一：磁力闖關 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(tg.lv);
  const FILINGS = []; for (let x = -284; x <= 284; x += 24) for (let y = -166; y <= 166; y += 24) FILINGS.push({ x: x + rnd(-5, 5), y: y + rnd(-5, 5), a: rnd(6.28) });
  let bumpT = 0, coilSeen = 0;
  function resetLevel() {
    const lv = lvNow();
    Object.assign(tg, { stage: 'ready', result: null, demo: false, auto: false, memo: {}, endT: 0, ptr: false, keyDown: false, acc: 0, liftY: 0, flipT: 0, stars: 0, newBest: false, autoWrong: 0 });
    tg.keys = { x: 0, y: 0 };
    if (lv.kind === 'train') { tg.train = M.trainStart(); tg.s = null; coilSeen = 0; }
    else { tg.s = M.startTable(tg.lv); tg.train = null; tg.target = { x: tg.s.mag.x, y: tg.s.mag.y }; tg.doneN = 0; }
    parts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || tg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); tg.lv = i; tg.tries = 1; tg.fails = 0; tg.showRec = null; resetLevel(); pop(560, 0.1); renderPanel();
  }
  function start(demo = false) {
    if (tg.stage === 'play') return;
    ac(); if (tg.stage !== 'ready') resetLevel();
    tg.demo = !!demo; tg.stage = 'play'; tg.showRec = null;
    tone('sine', 300, 700, 0.3, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (tg.stage === 'play') return; tg.tries++; resetLevel(); start(); }
  function demo() { if (tg.stage === 'play') return; resetLevel(); start(true); }
  function flip() {
    if (tg.stage !== 'play' || tab !== 'play') return;
    ac(); tg.flipT = 0.35;
    if (lvNow().kind === 'train') {
      M.flip(tg.train);
      const ok = M.rightWay(tg.train);
      tone('square', ok ? 620 : 240, ok ? 820 : 180, 0.09, 0.07);
    } else {
      tg.s.mag.pole *= -1;
      tone('triangle', tg.s.mag.pole > 0 ? 520 : 390, tg.s.mag.pole > 0 ? 700 : 300, 0.16, 0.12);
      for (let k = 0; k < 2; k++) puff(tg.s.mag.x, tg.s.mag.y, 0, 0, 'ring', 20, 0.45, tg.s.mag.pole > 0 ? '255,120,100' : '120,170,255');
    }
    updatePlay(true);
  }
  function starsOf(r) {
    const lv = lvNow();
    if (lv.kind === 'train') { const top = tg.train.top; return top >= M.RECORD_KMH ? 3 : top >= 550 ? 2 : 1; }
    return M.starsFor(lv, tg.s.t);
  }
  function finish(r) {
    const lv = lvNow(); tg.result = r; tg.endT = 0; stopRoar();
    tg.ptr = false; tg.keyDown = false; tg.fresh = null;
    if (r === 'ok') {
      tg.stage = 'win'; tg.stars = starsOf(r);
      const cx = lv.kind === 'train' ? 0 : lv.goals[lv.goals.length - 1].x, cy = lv.kind === 'train' ? -60 : lv.goals[lv.goals.length - 1].y;
      confetti(cx, cy); ding(); setTimeout(() => ding(), 260); setTimeout(() => pop(1560, 0.08), 520);
      floatText('★'.repeat(tg.stars), cx, cy - 40);
      if (!tg.demo) {
        const prev = best[tg.lv] || 0;
        if (tg.stars > prev) { best[tg.lv] = tg.stars; tg.newBest = prev > 0; save('kidsci-compass-stars', best); }
        if (lv.id === 'maglev') unlock('l0');
      }
    } else {
      tg.stage = 'fail'; tg.fails++;
      if (r === 'snap') { burst('highpass', 2600, 900, 0.08, 0.5, 0, 0.6); tone('square', 180, 90, 0.18, 0.2); if (!reduce) shake = 0.35; const b = tg.s.balls[tg.s.culprit]; sparks(b.x, b.y, 22); try { if (!reduce && navigator.vibrate) navigator.vibrate(90); } catch { /* 沒關係 */ } }
      else if (r === 'hole') { tone('sine', 600, 90, 0.7, 0.2); const b = tg.s.balls[tg.s.culprit]; for (let i = 0; i < 12; i++) puff(b.x, b.y, rnd(-40, 40), rnd(-40, 40), 'dust', rnd(3, 6), rnd(0.5, 1), '20,30,36'); }
      else if (r === 'time') { tone('square', 300, 200, 0.25, 0.12); tone('square', 240, 160, 0.4, 0.12, 0.28); }
      else { boom(0.3); }
      if (!tg.demo) unlock('stone');
    }
    renderPanel();
  }
  function moveMag(x, y, maxStep) {
    const m = tg.s.mag, dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy);
    const c = M.clampMagnet(d > maxStep ? m.x + dx / d * maxStep : x, d > maxStep ? m.y + dy / d * maxStep : y, lvNow());
    m.x = c.x; m.y = c.y;
  }
  function stepTableGame(dt) {
    const lv = lvNow(), s = tg.s;
    bumpT = Math.max(0, bumpT - dt);
    if (tg.stage === 'play') {
      if (tg.demo || tg.auto) {
        const p = M.autopilot(s, lv, tg.memo);
        moveMag(p.x, p.y, 520 * dt);
        if (p.pole !== s.mag.pole) flip();
        s.mag.down = p.down;
      } else {
        if (tg.keys.x || tg.keys.y) { const c = M.clampMagnet(tg.target.x + tg.keys.x * 300 * dt, tg.target.y + tg.keys.y * 300 * dt, lv); tg.target = c; }
        moveMag(tg.target.x, tg.target.y, 3000 * dt);
        s.mag.down = tg.ptr || tg.keyDown;
      }
      tg.acc += dt;
      while (tg.acc >= DT && !s.result) {
        tg.acc -= DT; M.stepTable(s, DT, lv);
        if (s.fx.includes('bump') && bumpT <= 0) { bumpT = 0.12; tone('triangle', 260, 160, 0.06, 0.06); }
      }
      const done = s.balls.filter((b) => b.done).length;
      if (done > tg.doneN) { tg.doneN = done; const b = s.balls.filter((x) => x.done).pop(); ding(); sparks(b.x, b.y, 24); for (let k = 0; k < 2; k++) puff(b.x, b.y, 0, 0, 'ring', 14, 0.6); if (!s.result) floatText(T('回家了！', 'Home!'), b.x, b.y - 30); }
      // 磁鐵放下時，輕輕的嗡嗡聲：越近越大聲
      let near = 0; if (s.mag.down) for (const b of s.balls) if (!b.done && !b.gone) near = Math.max(near, M.strength(Math.hypot(b.x - s.mag.x, b.y - s.mag.y)) / M.PULL);
      if (near > 0.08) setRoar(0.05 + near * 0.2, 180 + near * 500, 0.2); else setRoar(0, 200, 0.2);
      if (s.result) { finish(s.result); return; }
    } else if (tg.stage !== 'ready') {
      tg.endT += dt;
      if (tg.result === 'snap') { const b = s.balls[s.culprit]; b.x = s.mag.x; b.y = s.mag.y; }
    }
  }
  function stepTrainGame(dt) {
    const tr = tg.train;
    tg.liftY += ((M.kmh(tr.v) >= M.LIFT_KMH ? -12 : 0) - tg.liftY) * Math.min(1, dt * 4);
    if (tg.stage === 'play') {
      if (tg.demo || tg.auto) {
        if (!M.rightWay(tr)) { tg.autoWrong += dt; if (tg.autoWrong > 0.04) { flip(); tg.autoWrong = 0; } } else tg.autoWrong = 0;
      }
      tg.acc += dt;
      while (tg.acc >= DT && !tr.result) { tg.acc -= DT; M.stepTrain(tr, DT); }
      const k = Math.floor(tr.x);
      if (k > coilSeen) { coilSeen = k; burst('bandpass', 900 + tr.v * 300, 500, 0.08, 0.05 + tr.v * 0.02, 0, 2); }
      const f = clamp(M.kmh(tr.v) / 700, 0, 1);
      setRoar(0.06 + f * 0.3, 140 + f * 700, 0.3);
      if (tr.result) { finish(tr.result); return; }
    } else if (tg.stage !== 'ready') {
      tg.endT += dt;
      tr.v = Math.max(0, tr.v - dt * 1.1); tr.x += tr.v * dt;
    }
  }
  function stepPlay(dt) {
    stepParts(dt); tg.flipT = Math.max(0, tg.flipT - dt);
    if (lvNow().kind === 'train') stepTrainGame(dt); else stepTableGame(dt);
    updatePlay();
  }

  function drawTable() {
    const lv = lvNow(), s = tg.s, mag = s.mag, W = M.W, H = M.H;
    screen(); const bg = ctx.createLinearGradient(0, 0, 0, ch); bg.addColorStop(0, '#1b2a44'); bg.addColorStop(1, '#0c1424'); ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch); world();
    // 木框和桌面
    const wood = ctx.createLinearGradient(0, -H - 18, 0, H + 18); wood.addColorStop(0, '#a8743e'); wood.addColorStop(1, '#6e4521');
    ctx.fillStyle = wood; ctx.beginPath(); ctx.roundRect(-W - 18, -H - 18, 2 * W + 36, 2 * H + 36, 22); ctx.fill();
    const felt = ctx.createRadialGradient(0, -40, 40, 0, 0, 420); felt.addColorStop(0, '#2c7a7f'); felt.addColorStop(1, '#174b58');
    ctx.fillStyle = felt; ctx.beginPath(); ctx.roundRect(-W, -H, 2 * W, 2 * H, 12); ctx.fill();
    // 鐵粉：排成磁力線的方向
    ctx.lineCap = 'round'; ctx.lineWidth = 2;
    for (const f of FILINGS) {
      let a = f.a, al = 0.13;
      if (mag.down) { const dx = mag.x - f.x, dy = mag.y - f.y, d = Math.hypot(dx, dy); a = Math.atan2(dy, dx); al = clamp(M.strength(d) / M.PULL * 2.6, 0.13, 0.8); }
      ctx.strokeStyle = `rgba(214,228,236,${al})`; ctx.beginPath(); ctx.moveTo(f.x - Math.cos(a) * 5, f.y - Math.sin(a) * 5); ctx.lineTo(f.x + Math.cos(a) * 5, f.y + Math.sin(a) * 5); ctx.stroke();
    }
    // 陷阱洞
    for (const [hx, hy] of lv.holes) {
      const g = ctx.createRadialGradient(hx, hy, 2, hx, hy, M.HOLE_R); g.addColorStop(0, '#000'); g.addColorStop(0.75, '#0b1216'); g.addColorStop(1, '#24343c');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, M.HOLE_R, 0, 7); ctx.fill();
      ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(255,110,90,.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(hx, hy, M.HOLE_R + 5, time * 0.8, time * 0.8 + 6.28); ctx.stroke(); ctx.setLineDash([]);
    }
    // 終點
    lv.goals.forEach((g, i) => {
      const done = s.balls.some((b) => b.goal === i && b.done), pul = 0.5 + 0.5 * Math.sin(time * 4 + i);
      ctx.fillStyle = `rgba(255,211,77,${done ? 0.25 : 0.18 + pul * 0.2})`; ctx.beginPath(); ctx.arc(g.x, g.y, M.GOAL_R + 10, 0, 7); ctx.fill();
      const gg = ctx.createRadialGradient(g.x, g.y, 2, g.x, g.y, M.GOAL_R); gg.addColorStop(0, '#2a1a06'); gg.addColorStop(1, '#6b4a12');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(g.x, g.y, M.GOAL_R, 0, 7); ctx.fill();
      ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(g.x, g.y, M.GOAL_R, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(g.x + 16, g.y - 4); ctx.lineTo(g.x + 16, g.y - 40); ctx.stroke();
      ctx.fillStyle = g.kind === 'iron' ? '#c9d1da' : '#e5483b'; ctx.beginPath(); ctx.moveTo(g.x + 17, g.y - 40); ctx.lineTo(g.x + 40, g.y - 33 + Math.sin(time * 5) * 2); ctx.lineTo(g.x + 17, g.y - 26); ctx.fill();
    });
    // 木頭牆
    for (const [x1, y1, x2, y2] of lv.walls) {
      ctx.lineCap = 'round'; ctx.strokeStyle = '#5b3a1c'; ctx.lineWidth = M.WALL_T + 4; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = '#c38a4f'; ctx.lineWidth = M.WALL_T; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,230,190,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1 - 1, y1 - 2); ctx.lineTo(x2 - 1, y2 - 2); ctx.stroke();
    }
    // 球
    for (const b of s.balls) {
      let r = M.BALL_R + 1;
      if (b.gone) r *= Math.max(0, 1 - tg.endT * 1.6);
      if (b.done) r *= 0.75;
      if (r < 1) continue;
      if (b.kind === 'iron') ironBall(b.x, b.y, r); else magBall(b.x, b.y, r, b.pole);
    }
    // 力的箭頭：吸＝綠色、推＝橘色
    if (tg.stage === 'play' && mag.down) for (const b of s.balls) {
      if (b.done || b.gone) continue;
      const f = M.forceOn(b, mag), mgn = Math.hypot(f.ax, f.ay); if (mgn < 25) continue;
      const ang = Math.atan2(f.ay, f.ax), len = clamp(Math.sqrt(mgn) * 2.2, 14, 64), col = f.sign > 0 ? '#7dffa6' : '#ffb45c';
      arrow(b.x + Math.cos(ang) * 15, b.y + Math.sin(ang) * 15, ang, len, col, 4.5);
      label(f.sign > 0 ? T('吸', 'pull') : T('推', 'push'), b.x + Math.cos(ang) * (len + 30), b.y + Math.sin(ang) * (len + 30), { size: 13, color: col });
    }
    // 玻璃罩
    if (lv.glass) {
      const g = lv.glass, x0 = g.x0 - 8, y0 = g.y0 - 8, w = Math.min(W, g.x1) - x0, h = g.y1 - g.y0 + 16;
      ctx.fillStyle = 'rgba(180,230,255,.16)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 10); ctx.fill();
      ctx.strokeStyle = 'rgba(200,240,255,.7)'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 10); ctx.clip();
      ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 10; for (let k = 0; k < 3; k++) { const o = ((time * 30 + k * 70) % 260) - 60; ctx.beginPath(); ctx.moveTo(x0 + o, y0 + h); ctx.lineTo(x0 + o + 50, y0); ctx.stroke(); }
      ctx.restore();
      label(T('🚫 玻璃罩', '🚫 Glass'), (x0 + x0 + w) / 2, y0 - 12, { size: 12, color: '#dff6ff' });
    }
    // 手上的磁鐵
    const showMag = tg.stage === 'play' || (tg.stage !== 'ready' && tg.result === 'snap');
    if (showMag || tg.stage === 'ready') handMagnet(mag.x, mag.y, mag.pole, mag.down && tg.stage !== 'ready', tg.flipT);
    if (tg.stage === 'fail' && tg.result === 'snap') { const b = s.balls[s.culprit]; if (b.kind === 'iron') ironBall(b.x + 10, b.y + 8, M.BALL_R); else magBall(b.x + 10, b.y + 8, M.BALL_R, b.pole); }
    drawParts();
    // 文字
    label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${tg.lv + 1} 關：`, `Level ${tg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, narrow() ? 0 : 30, cw < 360 ? (13 - cam.oy) / cam.s : narrow() ? -H - 64 : -H - 34, { size: cw < 360 ? 13.5 : 15 }); // 很窄（iPhone SE）：標題和下面那行拉開
    const t = s.t, tries = T(`第 ${tg.tries} 次`, `Try ${tg.tries}`);
    if (lv.time) { const left = Math.max(0, lv.time - t); label(`⏱️ ${Math.ceil(left)}  ·  ${tries}`, -W + 2, cw < 360 ? (31 - cam.oy) / cam.s : -H - 34, { size: cw < 360 ? 13 : 15, align: 'left', color: left < 15 ? '#ff8a7a' : '#fff3d6' }); }
    else label(`⏱️ ${t.toFixed(1)}  ·  ${tries}`, -W + 2, cw < 360 ? (31 - cam.oy) / cam.s : -H - 34, { size: cw < 360 ? 12 : 13.5, align: 'left', color: '#fff3d6' });
    if (tg.stage === 'play' && !mag.down && !tg.demo) label(T('👆 按住畫面放下磁鐵', '👆 Press to put the magnet down'), 0, H - 16, { size: 14, color: '#fff3d6' });
    if (tg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🧲 開始」', 'Press “🧲 Start”'), 0, 0, { size: 20, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (tg.flipT > 0 && lv.kind !== 'train') label(T(`翻面：${poleName(mag.pole)} 極朝下`, `Flipped: ${poleName(mag.pole)} down`), mag.x, mag.y - 44, { size: 14, color: mag.pole > 0 ? '#ffb4a8' : '#b4d0ff' });
  }

  // 磁浮列車：從側面看（剖面圖）。列車的磁鐵中心固定在畫面 TX，線圈往左跑。
  const SP = 150, TX = -70, CY = 92;
  function drawTrain() {
    const tr = tg.train, k0 = Math.floor(tr.x), kmh = M.kmh(tr.v), right = M.rightWay(tr), lift = tg.liftY;
    screen(); const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#6aa7dd'); g.addColorStop(0.6, '#bfe0f2'); g.addColorStop(1, '#f3e6cc'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    // 太陽、富士山、山丘（越遠動得越慢）
    ctx.fillStyle = 'rgba(255,244,200,.9)'; ctx.beginPath(); ctx.arc(230, -170, 26, 0, 7); ctx.fill();
    const far = ((tr.x * SP * 0.03) % 900 + 900) % 900;
    for (const base of [-far + 60, -far + 960]) {
      ctx.fillStyle = '#7f95b8'; ctx.beginPath(); ctx.moveTo(base - 260, 40); ctx.lineTo(base - 40, -120); ctx.lineTo(base + 20, -120); ctx.lineTo(base + 250, 40); ctx.fill();
      ctx.fillStyle = '#f4f7fb'; ctx.beginPath(); ctx.moveTo(base - 40, -120); ctx.lineTo(base + 20, -120); ctx.lineTo(base + 62, -86); ctx.lineTo(base + 30, -94); ctx.lineTo(base + 8, -80); ctx.lineTo(base - 18, -96); ctx.lineTo(base - 80, -88); ctx.fill();
    }
    const mid = ((tr.x * SP * 0.25) % 400 + 400) % 400;
    ctx.fillStyle = '#6fa86a'; ctx.beginPath(); ctx.moveTo(-400, 60); for (let x = -400; x <= 440; x += 20) ctx.lineTo(x, 22 + 16 * Math.sin((x + mid) * 0.016) + 8 * Math.sin((x + mid) * 0.041)); ctx.lineTo(440, 60); ctx.fill();
    // 速度線
    if (kmh > 250 && !reduce) { ctx.strokeStyle = `rgba(255,255,255,${clamp((kmh - 250) / 400, 0, 0.6)})`; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { const y = -150 + i * 22, x = (((-tr.x * SP * 1.6 + i * 157) % 700) + 700) % 700 - 350; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40 + kmh * 0.08, y); ctx.stroke(); } }
    // 導軌
    ctx.fillStyle = '#b9bec7'; ctx.fillRect(-400, CY + 18, 800, 120);
    ctx.fillStyle = '#9aa0aa'; ctx.fillRect(-400, CY + 18, 800, 6);
    ctx.fillStyle = '#d7dbe1'; ctx.fillRect(-400, 58, 800, 12);
    ctx.fillStyle = '#5b616c'; ctx.fillRect(-400, 72, 800, 3);
    for (let k = k0 - 4; k <= k0 + 4; k++) {
      const x = TX + (k - tr.x) * SP; if (x < -380 || x > 380) continue;
      if (k < 0 || k > M.TRACK) { ctx.fillStyle = '#8d939c'; ctx.fillRect(x - 26, CY - 18, 52, 36); continue; }
      const p = M.coilPole(k, tr.phase), active = k === k0 || k === k0 + 1;
      if (active) { ctx.fillStyle = p > 0 ? 'rgba(255,90,70,.35)' : 'rgba(80,140,255,.35)'; ctx.beginPath(); ctx.roundRect(x - 34, CY - 26, 68, 52, 12); ctx.fill(); }
      ctx.fillStyle = POLE_COL[p]; ctx.beginPath(); ctx.roundRect(x - 26, CY - 18, 52, 36, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; for (let j = -1; j <= 1; j++) { ctx.beginPath(); ctx.ellipse(x, CY, 18 + j * 4, 12 + j * 3, 0, 0, 7); ctx.stroke(); }
      glyph(poleName(p), x, CY, 22);
      ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, CY - 36); ctx.lineTo(x, CY + 34); ctx.stroke(); ctx.setLineDash([]);
    }
    // 減速區的終點擋板
    const endX = TX + (M.TRACK + 5 - tr.x) * SP; if (endX < 400) { ctx.fillStyle = '#e8c34a'; ctx.fillRect(endX, -20, 18, CY + 40); ctx.fillStyle = '#2a2e38'; for (let y = -20; y < CY + 20; y += 20) ctx.fillRect(endX, y, 18, 10); }
    const goalX = TX + (M.TRACK - tr.x) * SP; if (goalX < 400) { ctx.fillStyle = '#fff'; ctx.fillRect(goalX - 2, -60, 4, 130); label(T('加速段結束', 'End of boost'), goalX, -72, { size: 12, color: '#1d2433', outline: 'rgba(255,255,255,.9)' }); }
    // 列車
    ctx.save(); ctx.translate(0, lift);
    if (lift > -6) for (const x of [TX - 200, TX - 130, TX + 70, TX + 140]) { ctx.fillStyle = '#2a2e38'; ctx.beginPath(); ctx.arc(x, 64, 9, 0, 7); ctx.fill(); ctx.fillStyle = '#9aa1ab'; ctx.beginPath(); ctx.arc(x, 64, 3.5, 0, 7); ctx.fill(); }
    const body = ctx.createLinearGradient(0, -40, 0, 70); body.addColorStop(0, '#ffffff'); body.addColorStop(0.7, '#e4e8ee'); body.addColorStop(1, '#b9c0ca');
    ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(-420, -30); ctx.lineTo(TX + 30, -30); ctx.bezierCurveTo(TX + 120, -28, TX + 200, 20, TX + 250, 62); ctx.lineTo(-420, 62); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8f98a6'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#1f4f9e'; ctx.beginPath(); ctx.moveTo(-420, 30); ctx.lineTo(TX + 160, 30); ctx.lineTo(TX + 190, 42); ctx.lineTo(-420, 42); ctx.fill();
    ctx.fillStyle = '#25344d'; for (let x = -400; x < TX - 10; x += 34) { ctx.beginPath(); ctx.roundRect(x, -14, 20, 16, 4); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(TX + 40, -24); ctx.bezierCurveTo(TX + 90, -22, TX + 118, -6, TX + 132, 6); ctx.lineTo(TX + 50, 6); ctx.closePath(); ctx.fill();
    // 列車上的磁鐵（N）和黃色提示線
    ctx.fillStyle = '#3d424c'; ctx.fillRect(TX - 34, 60, 68, 14);
    ctx.fillStyle = POLE_COL[1]; ctx.beginPath(); ctx.roundRect(TX - 24, CY - 42, 48, 24, 6); ctx.fill();
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2.5; ctx.stroke();
    glyph('N', TX, CY - 30, 16);
    ctx.restore();
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(TX, CY - 52 + lift); ctx.lineTo(TX, CY + 40); ctx.stroke();
    // 力：後面推、前面吸
    if (tg.stage === 'play' || tg.stage === 'ready') {
      const xb = TX + (k0 - tr.x) * SP, xa = xb + SP, col = right ? '#2fd36f' : '#ff5a4a';
      if (right) { arrow(xb + 30, CY - 60, 0, Math.max(10, TX - xb - 40), col, 5); arrow(TX + 30, CY - 60, 0, Math.max(10, xa - TX - 60), col, 5); }
      else { arrow(TX - 30, CY - 60, Math.PI, Math.max(10, TX - xb - 40), col, 5); arrow(xa - 30, CY - 60, Math.PI, Math.max(10, xa - TX - 60), col, 5); }
      label(right ? T('推 →', 'push →') : T('← 吸', '← pull'), (xb + TX) / 2, CY - 78, { size: 13, color: col, outline: 'rgba(255,255,255,.85)' });
      label(right ? T('吸 →', 'pull →') : T('← 推', '← push'), (xa + TX) / 2, CY - 78, { size: 13, color: col, outline: 'rgba(255,255,255,.85)' });
      if (!right && tg.stage === 'play') { const k = 0.5 + 0.5 * Math.sin(time * 18); label(T('🔄 翻面！', '🔄 Flip!'), TX, -110, { size: 30, color: `rgba(255,${70 + 80 * k},70,1)`, outline: 'rgba(255,255,255,.95)' }); }
    }
    drawParts();
    // 速度表
    screen();
    const bx = 10, by = 10, bw = Math.min(230, cw * 0.5), bh = 64;
    ctx.fillStyle = 'rgba(7,14,28,.78)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 12); ctx.fill();
    ctx.font = "900 26px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = kmh >= M.RECORD_KMH ? '#ffd34d' : kmh >= M.GOAL_KMH ? '#7dffa6' : '#fff'; ctx.fillText(`${Math.round(kmh)}`, bx + 12, by + 22);
    const nw = ctx.measureText(`${Math.round(kmh)}`).width; ctx.font = "700 12px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = '#c6d3e0'; ctx.fillText(T('公里／小時', 'km/h'), bx + 18 + nw, by + 25);
    const gx = bx + 12, gy = by + 42, gw = bw - 24, vmax = 800;
    ctx.fillStyle = '#0b1626'; ctx.fillRect(gx, gy, gw, 10);
    ctx.fillStyle = kmh >= M.GOAL_KMH ? '#5be28a' : '#94dfe1'; ctx.fillRect(gx, gy, gw * clamp(kmh / vmax, 0, 1), 10);
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(gx + gw * Math.min(1, tr.top / vmax) - 1, gy - 2, 2, 14);
    for (const [v, c] of [[M.LIFT_KMH, '#ffffff'], [M.GOAL_KMH, '#7dffa6'], [M.RECORD_KMH, '#ffd34d']]) { ctx.fillStyle = c; ctx.fillRect(gx + gw * v / vmax - 1, gy - 4, 3, 18); }
    ctx.font = "700 10.5px system-ui, sans-serif"; ctx.textAlign = 'center'; ctx.fillStyle = '#ffd34d'; ctx.fillText('603', gx + gw * M.RECORD_KMH / vmax, by + bh - 2 + 0); ctx.fillStyle = '#7dffa6'; ctx.fillText('500', gx + gw * M.GOAL_KMH / vmax, by + bh - 2);
    // 進度
    const px = Math.max(bx + bw + 10, cw - 230), pw = cw - px - 64;
    if (pw > 60) { ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(px, by, pw, 30, 10); ctx.fill(); ctx.fillStyle = '#0b1626'; ctx.fillRect(px + 10, by + 12, pw - 20, 6); ctx.fillStyle = '#ffd34d'; ctx.fillRect(px + 10, by + 12, (pw - 20) * clamp(tr.x / M.TRACK, 0, 1), 6); ctx.font = '14px system-ui'; ctx.fillText('🏁', px + pw - 12, by + 15); }
    world();
    label(`${LEVEL_TEXT.maglev.ico} ${T('第 4 關：', 'Level 4: ')}${L(LEVEL_TEXT.maglev.name)}`, 0, 186, { size: 15, color: '#1d2433', outline: 'rgba(255,255,255,.9)' });
    if (lift < -6 && tg.stage === 'play') label(T('浮起來了！', 'Floating!'), TX - 170, -50, { size: 14, color: '#1f4f9e', outline: 'rgba(255,255,255,.9)' });
    if (tg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🚄 出發」', 'Press “🚄 Go”'), 60, -150, { size: 20, color: `rgba(29,36,51,${0.55 + 0.45 * k})`, outline: 'rgba(255,255,255,.9)' }); }
  }

  // ---------- 玩法二：做一個指南針 ----------
  const STEPS = ['test', 'rub', 'float', 'heat'];
  const ITEM_POS = { nail: [-200, -70], clip: [0, -70], can: [200, -70], coin: [-200, 90], nickel: [0, 90], block: [200, 90] };
  const itemPos = {}; for (const id in ITEM_POS) itemPos[id] = { x: ITEM_POS[id][0], y: ITEM_POS[id][1], a: 0 };
  const NEEDLE = { x0: -230, x1: 230, y: -30, h: 50 };
  const stepUnlocked = (st) => { const i = STEPS.indexOf(st); return i === 0 || STEPS.slice(0, i).every((k) => makeDone[k]) || (i > 0 && mk.step === STEPS[i - 1] && stepDone(STEPS[i - 1])); };
  function stepDone(st) {
    if (st === 'test') return M.ITEMS.every((it) => mk.tested[it.id]);
    if (st === 'rub') return M.order(mk.ds).m >= M.MAGNET_AT;
    if (st === 'float') return mk.quiz === QUIZ.ok;
    if (st === 'heat') return mk.peak >= M.CURIE && M.order(mk.ds).m < 0.35;
    return false;
  }
  function goStep(st) {
    if (!stepUnlocked(st)) return;
    ac(); mk.step = st; mk.mag.down = false; mk.stroke = null; mk.grab = null; mk.fire = false; mk.fireBtn = false; mk.fireCv = false;
    if (st === 'test') { mk.tested = {}; mk.stuck = {}; mk.item = null; }
    if (st === 'rub' && makeDone.rub && M.order(mk.ds).m >= M.MAGNET_AT) { mk.ds = M.domains(Math.floor(rnd(2, 99))); mk.shown = mk.ds.slice(); mk.strokes = 0; mk.back = 0; }
    if ((st === 'float' || st === 'heat') && M.order(mk.ds).m < M.MAGNET_AT) { let d = M.domains(5); for (let i = 0; i < 6; i++) d = M.stroke(d, 1); mk.ds = d; mk.shown = d.slice(); mk.helped = true; } else mk.helped = false;
    if (st === 'float') { mk.needle = { angle: 1.9, w: 0 }; mk.spins = 0; mk.away = true; mk.quiz = null; mk.wrong = null; }
    if (st === 'heat') { mk.temp = 25; mk.peak = 25; mk.fall = []; mk.lost = false; mk.held = M.clips(M.order(mk.ds).m); }
    pop(600, 0.08); renderPanel();
  }
  function markDone(st) {
    if (makeDone[st]) return;
    makeDone[st] = true; save('kidsci-compass-make', makeDone);
    ding(); setTimeout(() => ding(), 220); confetti(0, -60);
    renderPanel();
  }
  function testItem(id, fromButton = false) {
    if (mk.step !== 'test') return;
    const it = M.ITEMS.find((x) => x.id === id); if (!it) return;
    ac(); const first = mk.tested[id] === undefined, changed = first || mk.item !== id;
    mk.tested[id] = it.magnetic; mk.item = id;
    if (fromButton) { mk.mag.x = ITEM_POS[id][0] - 6; mk.mag.y = ITEM_POS[id][1] - 40; mk.mag.down = true; mk.demoT = 0.9; }
    if (it.magnetic) { if (!mk.stuck[id]) { mk.stuck[id] = true; tone('square', 900, 1400, 0.06, 0.08); sparks(itemPos[id].x, itemPos[id].y, 10); } }
    else if (changed) { mk.wob[id] = 0.8; tone('sine', 240, 200, 0.18, 0.08); }
    if (first && M.ITEMS.every((x) => mk.tested[x.id] !== undefined)) setTimeout(() => markDone('test'), 500);
    if (changed) renderPanel();
  }
  function rub(dir) {
    if (mk.step !== 'rub') return;
    ac(); const before = M.order(mk.ds).m;
    mk.ds = M.stroke(mk.ds, dir); mk.strokes++; if (dir < 0) mk.back++;
    const m = M.order(mk.ds).m;
    tone('triangle', 300 + m * 600, 500 + m * 700, 0.14, 0.09);
    if (M.clips(m) > M.clips(before)) { setTimeout(() => pop(1200, 0.08), 120); floatText(`📎 × ${M.clips(m)}`, NEEDLE.x1 - 40, NEEDLE.y + 120); }
    if (dir < 0) floatText(T('亂掉了！', 'Scrambled!'), 0, NEEDLE.y - 50);
    mk.lastDir = dir;
    if (m >= M.MAGNET_AT && before < M.MAGNET_AT) setTimeout(() => markDone('rub'), 300);
    renderPanel();
  }
  function spin(amount) {
    if (mk.step !== 'float') return;
    ac(); const a = amount ?? (rnd() < 0.5 ? -1 : 1) * rnd(1.4, 2.8);
    mk.needle = { angle: M.wrapA(mk.needle.angle + a), w: 0 }; mk.away = true;
    burst('bandpass', 700, 300, 0.3, 0.06, 0, 1.5); renderPanel();
  }
  function answer(i) {
    if (mk.step !== 'float' || mk.spins < 3 || mk.quiz === QUIZ.ok) return;
    ac();
    if (i === QUIZ.ok) { mk.quiz = i; mk.wrong = null; tg.fresh = null; unlock('sea'); unlock('gilbert'); tg.fresh = 'gilbert'; markDone('float'); }
    else { mk.wrong = i; tone('sine', 300, 180, 0.3, 0.14); renderPanel(); }
  }
  function setFire(on) { mk.fireBtn = !!on; }
  function resetMake() {
    Object.assign(mk, { step: 'test', tested: {}, stuck: {}, wob: {}, ds: M.domains(Math.floor(rnd(2, 99))), strokes: 0, back: 0, stroke: null, needle: { angle: 1.9, w: 0 }, grab: null, spins: 0, away: false, quiz: null, wrong: null, temp: 25, fire: false, fireBtn: false, fireCv: false, peak: 25, item: null, fall: [] });
    mk.shown = mk.ds.slice(); parts.length = 0; pop(600, 0.08); renderPanel();
  }
  function stepMake(dt) {
    stepParts(dt);
    // 顯示的磁區慢慢轉到真的方向
    for (let i = 0; i < mk.ds.length; i++) mk.shown[i] = M.wrapA(mk.shown[i] + M.wrapA(mk.ds[i] - mk.shown[i]) * Math.min(1, dt * (mk.step === 'heat' ? 14 : 6)));
    if (mk.step === 'test') {
      if (mk.demoT > 0) { mk.demoT -= dt; if (mk.demoT <= 0) mk.mag.down = false; }
      for (const it of M.ITEMS) {
        const p = itemPos[it.id], home = ITEM_POS[it.id];
        if (mk.mag.down && Math.hypot(mk.mag.x - p.x, mk.mag.y - p.y) < 64 && !mk.stuck[it.id]) testItem(it.id);
        if (mk.stuck[it.id] && mk.mag.down) { const off = Object.keys(mk.stuck).indexOf(it.id); p.x += (mk.mag.x + 14 + off * 8 - p.x) * Math.min(1, dt * 16); p.y += (mk.mag.y + 18 + off * 6 - p.y) * Math.min(1, dt * 16); p.a = 0.5 + off * 0.3; }
        else { if (mk.stuck[it.id]) mk.stuck[it.id] = false; p.x += (home[0] - p.x) * Math.min(1, dt * 7); p.y += (home[1] - p.y) * Math.min(1, dt * 7); p.a *= 1 - Math.min(1, dt * 7); }
        if (mk.wob[it.id] > 0) mk.wob[it.id] = Math.max(0, mk.wob[it.id] - dt);
      }
    } else if (mk.step === 'float') {
      const m = M.order(mk.ds).m;
      if (!mk.grab) { for (let k = 0; k < 4; k++) mk.needle = M.needleStep(mk.needle, m, dt / 4); }
      if (mk.away && !mk.grab && Math.abs(mk.needle.angle) < 0.1 && Math.abs(mk.needle.w) < 0.25) {
        mk.away = false; mk.spins++; ding(); floatText(T('⬆️ 北！', '⬆️ North!'), 0, -140);
        if (mk.spins === 3) { tg.fresh = null; }
        renderPanel();
      }
    } else if (mk.step === 'heat') {
      mk.fire = mk.fireBtn || mk.fireCv;
      mk.temp = clamp(mk.temp + (mk.fire ? 230 : -150) * dt, 25, 950);
      mk.peak = Math.max(mk.peak, mk.temp);
      mk.ds = M.heat(mk.ds, mk.temp, dt);
      if (mk.fire) { setRoar(0.12, 500, 0.2); if (Math.random() < dt * 30) puff(rnd(-30, 30), 130, rnd(-10, 10), rnd(-80, -40), 'spark', rnd(1.5, 3), rnd(0.3, 0.6), '255,170,60'); } else setRoar(0, 300, 0.3);
      const c = M.clips(M.order(mk.ds).m);
      while (mk.held > c) { mk.held--; mk.fall.push({ x: NEEDLE.x1 - 30 - mk.held * 4, y: NEEDLE.y + 40 + mk.held * 16, vy: 0, vx: rnd(-90, 40), a: 0, va: rnd(-8, 8) }); tone('triangle', 1300, 900, 0.08, 0.05); }
      for (const f of mk.fall) { if (f.y < 170) { f.vy += 600 * dt; f.y = Math.min(170, f.y + f.vy * dt); f.x += f.vx * dt; f.a += f.va * dt; } }
      if (!mk.lost && stepDone('heat')) { mk.lost = true; unlock('curie'); markDone('heat'); }
      updateMakeTalk();
    }
  }
  function drawItem(id, x, y, a, wob) {
    ctx.save(); ctx.translate(x + (wob > 0 ? Math.sin(time * 40) * 4 * wob : 0), y); ctx.rotate(a);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(4, 22, 36, 8, 0, 0, 7); ctx.fill();
    if (id === 'nail') { ctx.fillStyle = '#8a929c'; ctx.fillRect(-40, -4, 72, 8); ctx.beginPath(); ctx.moveTo(32, -4); ctx.lineTo(46, 0); ctx.lineTo(32, 4); ctx.fill(); ctx.fillStyle = '#6b737d'; ctx.fillRect(-46, -12, 7, 24); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-38, -3, 68, 2); }
    else if (id === 'clip') { ctx.strokeStyle = '#c6ccd4'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-10, 10); ctx.lineTo(28, 10); ctx.arc(28, 0, 10, Math.PI / 2, -Math.PI / 2, true); ctx.lineTo(-24, -10); ctx.arc(-24, -2, 8, -Math.PI / 2, Math.PI / 2, true); ctx.lineTo(18, 6); ctx.stroke(); }
    else if (id === 'can') { const g = ctx.createLinearGradient(-22, 0, 22, 0); g.addColorStop(0, '#9aa4b0'); g.addColorStop(0.4, '#f1f4f7'); g.addColorStop(1, '#8a94a0'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-22, -32, 44, 62, 6); ctx.fill(); ctx.fillStyle = '#3b78e7'; ctx.fillRect(-22, -10, 44, 18); glyph('Al', 0, -1, 14); }
    else if (id === 'coin') { ctx.fillStyle = '#8a4a22'; ctx.beginPath(); ctx.ellipse(0, 4, 26, 24, 0, 0, 7); ctx.fill(); const g = ctx.createRadialGradient(-8, -8, 2, 0, 0, 26); g.addColorStop(0, '#ffc59a'); g.addColorStop(1, '#c46a32'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 24, 0, 7); ctx.fill(); glyph('Cu', 0, 0, 15, '#5a2a10'); }
    else if (id === 'nickel') { ctx.fillStyle = '#7d858f'; ctx.beginPath(); ctx.ellipse(0, 4, 26, 24, 0, 0, 7); ctx.fill(); const g = ctx.createRadialGradient(-8, -8, 2, 0, 0, 26); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#9aa3ad'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 24, 0, 7); ctx.fill(); glyph('Ni', 0, 0, 15, '#3d434b'); }
    else if (id === 'block') { ctx.fillStyle = '#e24b3b'; ctx.beginPath(); ctx.roundRect(-28, -16, 56, 34, 5); ctx.fill(); ctx.fillStyle = '#ff7a6a'; for (const x of [-14, 14]) { ctx.beginPath(); ctx.ellipse(x, -18, 9, 4, 0, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
  function drawNeedle(cx, y, x0, x1, h, ds, hot = 0) {
    // 放大的鐵針：左邊針眼、右邊針尖；裡面的小箭頭是磁區
    const g = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    g.addColorStop(0, `rgb(${mix(215, 255, hot)},${mix(222, 120, hot)},${mix(230, 50, hot)})`); g.addColorStop(0.5, `rgb(${mix(150, 255, hot)},${mix(158, 80, hot)},${mix(168, 30, hot)})`); g.addColorStop(1, `rgb(${mix(95, 190, hot)},${mix(102, 50, hot)},${mix(112, 20, hot)})`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0, y - h / 2 + 6); ctx.quadraticCurveTo(x0, y - h / 2, x0 + 10, y - h / 2); ctx.lineTo(x1 - 60, y - h / 2); ctx.lineTo(x1, y); ctx.lineTo(x1 - 60, y + h / 2); ctx.lineTo(x0 + 10, y + h / 2); ctx.quadraticCurveTo(x0, y + h / 2, x0, y + h / 2 - 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a3342'; ctx.beginPath(); ctx.ellipse(x0 + 24, y, 11, 6, 0, 0, 7); ctx.fill();
    const cols = 12, step = (x1 - 80 - (x0 + 46)) / (cols - 1);
    ds.forEach((a, i) => {
      const c = i % cols, r = Math.floor(i / cols), x = x0 + 46 + c * step, yy = y + (r ? 11 : -11), al = Math.cos(a);
      ctx.save(); ctx.translate(x, yy); ctx.rotate(a);
      ctx.strokeStyle = al > 0.9 ? '#ffd34d' : '#ffffff'; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(5, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(3, -4.5); ctx.lineTo(3, 4.5); ctx.fill();
      ctx.restore();
    });
  }
  function clipChain(x, y, n) { for (let i = 0; i < n; i++) { ctx.strokeStyle = '#d4dae2'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(x - 5 - i * 2, y + i * 16, 10, 18, 5); ctx.stroke(); } }
  function drawMake() {
    screen(); const bg = ctx.createLinearGradient(0, 0, 0, ch); bg.addColorStop(0, '#2b2030'); bg.addColorStop(1, '#151a28'); ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch); world();
    const wood = ctx.createLinearGradient(0, -200, 0, 200); wood.addColorStop(0, '#9a6a3c'); wood.addColorStop(1, '#6a4322');
    ctx.fillStyle = wood; ctx.beginPath(); ctx.roundRect(-316, -200, 632, 400, 22); ctx.fill();
    ctx.strokeStyle = 'rgba(60,35,15,.35)'; ctx.lineWidth = 2; for (let y = -180; y < 200; y += 34) { ctx.beginPath(); ctx.moveTo(-310, y + 6 * Math.sin(y)); ctx.bezierCurveTo(-100, y - 8, 100, y + 10, 310, y); ctx.stroke(); }
    const m = M.order(mk.ds).m;
    if (mk.step === 'test') {
      for (const it of M.ITEMS) {
        const p = itemPos[it.id], tested = mk.tested[it.id];
        if (!mk.stuck[it.id]) drawItem(it.id, p.x, p.y, p.a, mk.wob[it.id] || 0);
        label(L(ITEM_TEXT[it.id].name), ITEM_POS[it.id][0], ITEM_POS[it.id][1] + 46, { size: 13.5, color: '#fff3d6' });
        if (tested !== undefined) label(tested ? T('✓ 會被吸', '✓ Pulled') : T('✗ 不會', '✗ Not pulled'), ITEM_POS[it.id][0], ITEM_POS[it.id][1] + 66, { size: 13, color: tested ? '#7dffa6' : '#ff9d8a' });
      }
      handMagnet(mk.mag.x, mk.mag.y, 1, mk.mag.down);
      for (const it of M.ITEMS) if (mk.stuck[it.id]) drawItem(it.id, itemPos[it.id].x, itemPos[it.id].y, itemPos[it.id].a, 0);
      label(T('拖著磁鐵去碰碰每一樣東西', 'Drag the magnet over each thing'), 0, -182, { size: 14, color: '#fff3d6' });
    } else if (mk.step === 'rub') {
      drawNeedle(0, NEEDLE.y, NEEDLE.x0, NEEDLE.x1, NEEDLE.h, mk.shown);
      label(T('針眼', 'Eye'), NEEDLE.x0 + 24, NEEDLE.y + 46, { size: 13, color: '#fff3d6' });
      label(T('針尖', 'Tip'), NEEDLE.x1 - 20, NEEDLE.y - 42, { size: 13, color: '#fff3d6' });
      clipChain(NEEDLE.x1 - 28, NEEDLE.y + 20, M.clips(m));
      // 怎麼磨的提示
      ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(255,211,77,.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(NEEDLE.x0 + 20, NEEDLE.y - 74); ctx.lineTo(NEEDLE.x1 - 40, NEEDLE.y - 74); ctx.stroke(); ctx.setLineDash([]);
      arrow(NEEDLE.x1 - 60, NEEDLE.y - 74, 0, 24, 'rgba(255,211,77,.95)', 3);
      label(T('按住磁鐵，從針眼一路磨到針尖 →', 'Hold the magnet and rub from eye to tip →'), 0, NEEDLE.y - 100, { size: 14, color: '#ffe08a' });
      // 磁力表
      const bw = 300; ctx.fillStyle = 'rgba(7,14,28,.7)'; ctx.beginPath(); ctx.roundRect(-bw / 2 - 12, 92, bw + 24, 56, 12); ctx.fill();
      ctx.fillStyle = '#0b1626'; ctx.fillRect(-bw / 2, 124, bw, 12);
      ctx.fillStyle = m >= M.MAGNET_AT ? '#5be28a' : '#ffc34d'; ctx.fillRect(-bw / 2, 124, bw * m, 12);
      ctx.fillStyle = '#fff'; ctx.fillRect(-bw / 2 + bw * M.MAGNET_AT - 1, 118, 3, 24);
      label(T(`排整齊：${Math.round(m * 100)}%`, `Lined up: ${Math.round(m * 100)}%`), 0, 106, { size: 14, color: '#fff' });
      if (mk.mag.down || mk.stroke) handMagnet(mk.mag.x, mk.mag.y, 1, true);
      else handMagnet(NEEDLE.x0 - 40 + Math.sin(time * 2) * 6, NEEDLE.y - 74, 1, false);
    } else if (mk.step === 'float') {
      // 方位
      label(T('北 N', 'N'), 0, -186, { size: 16, color: '#ff9d8a' }); label(T('南 S', 'S'), 0, 182, { size: 15, color: '#cfe3f1' });
      label(T('東 E', 'E'), 196, 4, { size: 15, color: '#cfe3f1' }); label(T('西 W', 'W'), -196, 4, { size: 15, color: '#cfe3f1' });
      // 小地球：北邊藏著磁鐵的 S 極
      const ex = 252, ey = -118;
      ctx.strokeStyle = 'rgba(160,220,255,.45)'; ctx.lineWidth = 1.5; for (const k of [30, 44, 58]) { ctx.beginPath(); ctx.ellipse(ex - k * 0.55, ey, k * 0.55, k, 0, -Math.PI / 2, Math.PI / 2, true); ctx.stroke(); ctx.beginPath(); ctx.ellipse(ex + k * 0.55, ey, k * 0.55, k, 0, Math.PI / 2, -Math.PI / 2, true); ctx.stroke(); }
      const eg = ctx.createRadialGradient(ex - 8, ey - 8, 3, ex, ey, 26); eg.addColorStop(0, '#7fd0ff'); eg.addColorStop(1, '#1f5fa8'); ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, ey, 26, 0, 7); ctx.fill();
      ctx.fillStyle = '#4caf6a'; ctx.beginPath(); ctx.ellipse(ex - 6, ey - 4, 9, 13, 0.4, 0, 7); ctx.fill();
      ctx.fillStyle = POLE_COL[-1]; ctx.fillRect(ex - 5, ey - 18, 10, 18); ctx.fillStyle = POLE_COL[1]; ctx.fillRect(ex - 5, ey, 10, 18);
      glyph('S', ex, ey - 9, 10); glyph('N', ex, ey + 9, 10);
      label(T('地球大磁鐵', 'Earth magnet'), ex, ey + 46, { size: 12, color: '#cfe3f1' });
      // 水碗
      const bx = 0, by = 0;
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(bx + 8, by + 12, 162, 160, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#e9edf2'; ctx.beginPath(); ctx.arc(bx, by, 160, 0, 7); ctx.fill();
      const wg = ctx.createRadialGradient(bx - 40, by - 40, 10, bx, by, 145); wg.addColorStop(0, '#7fd3e8'); wg.addColorStop(1, '#2c7fa8'); ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(bx, by, 145, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { const r = ((time * 18 + k * 45) % 135) + 10; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.stroke(); }
      ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,157,138,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -145); ctx.lineTo(0, -60); ctx.stroke(); ctx.setLineDash([]);
      // 葉子和針
      ctx.save(); ctx.translate(bx, by); ctx.rotate(mk.needle.angle);
      ctx.fillStyle = '#4f9a4a'; ctx.beginPath(); ctx.ellipse(0, 0, 34, 96, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#2f6a2c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(0, 90); ctx.stroke();
      ctx.fillStyle = '#c9d1da'; ctx.beginPath(); ctx.moveTo(-5, 100); ctx.lineTo(5, 100); ctx.lineTo(4, -40); ctx.lineTo(-4, -40); ctx.fill();
      ctx.fillStyle = '#e5483b'; ctx.beginPath(); ctx.moveTo(-4, -40); ctx.lineTo(4, -40); ctx.lineTo(0, -112); ctx.fill();
      ctx.restore();
      if (mk.helped) label(T('（隊長先幫你把針磨好了）', '(The Captain magnetised the needle for you)'), -180, 182, { size: 11.5, color: '#cfe3f1' });
      label(T(`轉了 ${mk.spins} / 3 次`, `Spun ${mk.spins} / 3`), -230, -186, { size: 13, color: '#fff3d6' });
    } else if (mk.step === 'heat') {
      const hot = clamp((mk.temp - 200) / 700, 0, 1);
      drawNeedle(0, NEEDLE.y, NEEDLE.x0, NEEDLE.x1, NEEDLE.h, mk.shown, hot);
      clipChain(NEEDLE.x1 - 28, NEEDLE.y + 20, mk.held);
      for (const f of mk.fall) { ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a); ctx.strokeStyle = '#d4dae2'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(-5, -9, 10, 18, 5); ctx.stroke(); ctx.restore(); }
      // 爐子
      ctx.fillStyle = '#3a3f47'; ctx.fillRect(-60, 150, 120, 30); ctx.fillStyle = '#23272f'; ctx.fillRect(-14, 120, 28, 32);
      if (mk.fire) { const fl = 60 + rnd(20); const g = ctx.createLinearGradient(0, 120, 0, 120 - fl); g.addColorStop(0, 'rgba(120,180,255,.95)'); g.addColorStop(0.3, 'rgba(255,214,110,.95)'); g.addColorStop(1, 'rgba(255,90,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-16, 120); ctx.quadraticCurveTo(-20, 120 - fl * 0.5, 0, 120 - fl - 40); ctx.quadraticCurveTo(20, 120 - fl * 0.5, 16, 120); ctx.fill(); }
      // 溫度計
      const tx = 270, ty0 = -150, th = 260;
      ctx.fillStyle = 'rgba(7,14,28,.75)'; ctx.beginPath(); ctx.roundRect(tx - 22, ty0 - 16, 44, th + 52, 14); ctx.fill();
      ctx.fillStyle = '#0b1626'; ctx.fillRect(tx - 7, ty0, 14, th);
      const tf = clamp(mk.temp / 950, 0, 1); ctx.fillStyle = mk.temp >= M.CURIE ? '#ff5a4a' : '#ffb45c'; ctx.fillRect(tx - 7, ty0 + th * (1 - tf), 14, th * tf);
      ctx.beginPath(); ctx.arc(tx, ty0 + th + 14, 13, 0, 7); ctx.fill();
      const cy = ty0 + th * (1 - M.CURIE / 950); ctx.fillStyle = '#fff'; ctx.fillRect(tx - 18, cy - 1.5, 36, 3);
      label('770°C', tx - 30, cy, { size: 12, align: 'right', color: '#fff3d6' });
      label(`${Math.round(mk.temp)}°C`, tx, ty0 - 30, { size: 15, color: mk.temp >= M.CURIE ? '#ff9d8a' : '#fff' });
      label(T(`排整齊：${Math.round(m * 100)}%`, `Lined up: ${Math.round(m * 100)}%`), -170, 110, { size: 14, color: m < 0.5 ? '#ff9d8a' : '#7dffa6' });
      label(T('⚠️ 真的火要大人陪著', '⚠️ Real flames need a grown-up'), -296, -182, { size: 12.5, align: 'left', color: '#ffd9a8' });
    }
    drawParts();
  }

  // ---------- 版面 ----------
  function nearestBall() {
    const s = tg.s; let bb = null, bd = Infinity;
    for (const b of s.balls) { if (b.done || b.gone) continue; const d = Math.hypot(b.x - s.mag.x, b.y - s.mag.y); if (d < bd) { bd = d; bb = b; } }
    return bb;
  }
  function playTalk() {
    const lv = lvNow();
    if (tg.stage === 'ready') return L(READY[lv.id]) + (tg.fails >= 2 ? T(' 卡住了嗎？可以先<b>看隊長示範一次</b>。', ' Stuck? <b>Watch the Captain</b> do it first.') : '');
    if (tg.stage === 'win') {
      if (tg.demo) return lv.kind === 'train' ? T('看到了嗎？黃色線一碰到虛線就<b>翻面</b>，綠色箭頭一直往前。<b>換你試試看！</b>', 'See? Each time the yellow line meets a dashed line, <b>flip</b>, and the green arrows keep pointing forward. <b>Your turn!</b>') : T('看到了嗎？磁鐵<b>走在球前面</b>拉著它；要推的時候先<b>拿起來</b>、繞到後面、<b>翻成同一極</b>。<b>換你試試看！</b>', 'See? The magnet <b>walks ahead</b> of the ball to pull it; to push, it <b>lifts up</b>, goes behind and <b>flips to the same pole</b>. <b>Your turn!</b>');
      const extra = lv.kind === 'train' ? T(` 最高時速 <b>${fmt(tg.train.top)} 公里</b>${tg.train.top >= M.RECORD_KMH ? '，<b>追平世界紀錄了！</b>' : '。衝過 603 就能拿三顆星！'}`, ` Top speed <b>${fmt(tg.train.top)} km/h</b>${tg.train.top >= M.RECORD_KMH ? ', <b>a world-record run!</b>' : '. Beat 603 for three stars!'}`) : T(` 用了 <b>${tg.s.t.toFixed(1)} 秒</b>。`, ` You took <b>${tg.s.t.toFixed(1)} s</b>.`);
      return L(WIN[lv.id]) + extra;
    }
    if (tg.stage === 'fail') {
      const key = tg.result === 'snap' ? (tg.s.balls[tg.s.culprit].kind === 'iron' ? 'snapIron' : 'snapMag') : tg.result;
      return `${L(FAIL[key])} ${L(FIX[key])}${tg.fresh === 'stone' ? T(' 你拿到一張<b>紀錄卡</b>：會吸鐵的黑石頭！', ' You got a <b>record card</b>: the stone that grabs iron!') : ''}`;
    }
    if (lv.kind === 'train') {
      const tr = tg.train, v = M.kmh(tr.v);
      if (tg.demo) return T('看隊長示範：黃色線一碰到線圈的虛線，就<b>翻面</b>。', 'Watch the Captain: each time the yellow line meets a coil’s dashed line, <b>flip</b>.');
      if (!M.rightWay(tr)) return T('<b>翻面！</b>現在是後面吸、前面推，列車被往後拉！', '<b>Flip!</b> Right now the coil behind pulls and the one ahead pushes, so the train is dragged back!');
      if (v < M.LIFT_KMH) return T('後面的 <b>N 推</b>、前面的 <b>S 吸</b>，列車往前跑！還在用輪子跑，到時速 150 公里就會<b>浮起來</b>。', 'The <b>N behind pushes</b> and the <b>S ahead pulls</b>, so the train moves! It is still on wheels; at 150 km/h it will <b>float</b>.');
      if (v < M.GOAL_KMH) return T('<b>浮起來了！</b>不碰軌道，就沒有輪子的摩擦。保持節奏，衝到 500！', '<b>Floating!</b> Off the track there is no wheel friction. Keep the rhythm and reach 500!');
      return T('<b>超過 500 了！</b>再快一點，挑戰 603 的世界紀錄！', '<b>Over 500!</b> A bit faster and you can match the 603 world record!');
    }
    const s = tg.s, b = nearestBall();
    if (tg.demo) return T('看隊長示範：磁鐵<b>走在球前面一點點</b>；要推的時候，先拿起來、繞到後面、<b>翻成同一極</b>。', 'Watch the Captain: the magnet <b>walks a little ahead</b> of the ball; to push, it lifts up, goes behind and <b>flips to the same pole</b>.');
    if (lv.time && lv.time - s.t < 15) return T(`<b>快！只剩 ${Math.ceil(lv.time - s.t)} 秒！</b>`, `<b>Hurry! ${Math.ceil(lv.time - s.t)} seconds left!</b>`);
    if (!s.mag.down) return T('<b>按住畫面</b>把磁鐵放下來；放開手指，磁鐵就拿起來了。', '<b>Press on the picture</b> to put the magnet down; lift your finger to pick it up.');
    if (!b) return T('好！', 'Nice!');
    const f = M.forceOn(b, s.mag);
    if (f.sign > 0 && f.d < 50) return T('<b>太近了！</b>快往前移，不然會黏住！', '<b>Too close!</b> Move on or it will stick!');
    if (b.kind === 'mag' && f.sign > 0 && f.d < 110) return T(`你是 <b>${poleName(s.mag.pole)}</b>、球是 <b>${poleName(b.pole)}</b>：<b>異極相吸</b>，球被吸過來了！`, `You are <b>${poleName(s.mag.pole)}</b> and the ball is <b>${poleName(b.pole)}</b>: <b>opposite poles attract</b>, so it comes to you!`);
    if (b.kind === 'mag' && f.sign < 0 && f.d < 140) return T(`<b>${poleName(s.mag.pole)} 對 ${poleName(b.pole)}：同極相斥！</b>球被推開了。`, `<b>${poleName(s.mag.pole)} meets ${poleName(b.pole)}: like poles repel!</b> The ball is pushed away.`);
    if (f.d > 170) return T('磁鐵離太遠了，<b>吸不到</b>。磁力離遠一點就變得好小！', 'The magnet is too far away to <b>pull</b>. Magnetism fades fast with distance!');
    if (b.kind === 'iron' && lv.id === 'both' && s.balls.some((x) => x.kind === 'mag' && !x.done)) return T('鐵珠 N、S 都會被吸。磁鐵球就要看你用哪一極了！', 'Both N and S pull the steel ball. For the magnet ball, it depends which pole you use!');
    return b.kind === 'iron' ? T('很好！鐵珠跟著磁鐵走。綠色箭頭就是<b>吸</b>的方向。', 'Good! The steel ball follows the magnet. The green arrow shows the <b>pull</b>.') : T('要進玻璃車庫，就得從外面<b>推</b>。按 <b>🔄 翻面</b> 換成同一極！', 'To get into the glass garage you must <b>push</b> from outside. Press <b>🔄 Flip</b> to use the same pole!');
  }
  function makeTalk() {
    const m = M.order(mk.ds).m;
    if (mk.step === 'test') {
      const n = Object.keys(mk.tested).length;
      if (n >= M.ITEMS.length) return T('<b>全部試完了！</b>鐵、鎳會被吸（還有<b>鈷</b>也會），鋁和銅不會。磁鐵只挑這幾種金屬當好朋友！', '<b>All tested!</b> Iron and nickel are pulled (and so is <b>cobalt</b>), but aluminium and copper are not. Magnets only make friends with a few metals!');
      if (mk.item) return L(ITEM_TEXT[mk.item].why) + T(` 還有 ${M.ITEMS.length - n} 樣。`, ` ${M.ITEMS.length - n} to go.`);
      return T('磁鐵會吸哪些東西？<b>按住畫面拖著磁鐵</b>去碰碰這 6 樣東西。猜猜看，鋁罐和銅片會不會被吸？', 'What does a magnet pull? <b>Press and drag the magnet</b> over these 6 things. Guess first: will the aluminium can and copper disc be pulled?');
    }
    if (mk.step === 'rub') {
      if (m >= M.MAGNET_AT) return T('<b>鐵針變成磁鐵了！</b>裡面的小磁區（像一群小舞者）都轉向同一邊，力量加在一起，就能吸起迴紋針！', '<b>The needle is a magnet now!</b> Its tiny magnetic domains (like a crowd of little dancers) all face the same way, and together they can lift paper clips!');
      if (mk.lastDir < 0) return T('<b>磨回來，小箭頭又亂了！</b>要拿起磁鐵、回到針眼，再往針尖磨，<b>只能同一個方向</b>。', '<b>Rubbing back scrambles the arrows!</b> Lift the magnet, go back to the eye and rub towards the tip again: <b>one direction only</b>.');
      if (mk.strokes) return T(`磨了 ${mk.strokes} 次，黃色的小箭頭越來越多。<b>再磨幾次！</b>`, `${mk.strokes} strokes, and more arrows are turning gold. <b>Keep going!</b>`);
      return T('鐵針裡有好多<b>小磁區</b>（白色小箭頭），本來亂七八糟、互相抵消。拿磁鐵<b>從針眼磨到針尖</b>，看它們排隊！', 'The needle is full of tiny <b>magnetic domains</b> (white arrows), all jumbled up so they cancel out. Rub the magnet <b>from the eye to the tip</b> and watch them line up!');
    }
    if (mk.step === 'float') {
      if (mk.quiz === QUIZ.ok) return L(QUIZ.why[QUIZ.ok]) + T(' 你拿到兩張<b>紀錄卡</b>！', ' You got two <b>record cards</b>!');
      if (mk.wrong !== null) return L(QUIZ.why[mk.wrong]);
      if (mk.spins >= 3) return T('每次都轉回來了！現在回答隊長的問題。', 'It came back every time! Now answer the Captain’s question.');
      if (mk.grab) return T('放手看看它會停在哪裡……', 'Let go and see where it stops…');
      if (mk.spins) return T(`它又轉回來了！再轉轉看（${mk.spins} / 3）。`, `It turned back again! Spin it some more (${mk.spins} / 3).`);
      return T('把磁化的針放在葉子上，浮在水面就能自由轉動。<b>用手指撥它轉一圈</b>，放手看看它停在哪裡！', 'Put the magnetised needle on a leaf so it floats and can turn freely. <b>Spin it with your finger</b>, then let go and see where it stops!');
    }
    if (mk.step === 'heat') {
      if (mk.lost) return T('<b>磁性不見了！</b>超過攝氏 770 度，小磁區熱得亂跳，排不整齊，迴紋針都掉了。冷卻後再磨，它又能變成磁鐵。', '<b>The magnetism is gone!</b> Above 770 °C the domains jiggle so much they cannot line up, and the paper clips drop. Once it cools, rub it again and it becomes a magnet again.');
      if (mk.temp >= M.CURIE) return T('<b>超過 770 度了！</b>看小箭頭亂成一團！', '<b>Over 770 °C!</b> Look at the arrows scramble!');
      if (mk.fire) return T('越熱，小磁區就抖得越厲害……', 'The hotter it gets, the more the domains jiggle…');
      if (mk.peak > 200) return T('火一停，溫度就降下來。要<b>一直按住</b>，燒到 770 度！', 'When the flame stops, the needle cools. <b>Keep holding</b> until it reaches 770 °C!');
      return T('磁鐵怕熱！<b>按住 🔥 加熱</b>，看看鐵針裡的小磁區會怎樣。', 'Magnets do not like heat! <b>Hold 🔥 Heat</b> and watch what happens to the domains.');
    }
    return '';
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('磁力紀錄卡', 'Magnet record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${tg.fresh === r.id ? ' fresh' : ''}${tg.showRec === r.id ? ' on' : ''}" aria-pressed="${tg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${recTag(r.tag)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${tg.showRec ? `<p class="fact">${REC[tg.showRec].ico} ${records.includes(tg.showRec) ? L(REC[tg.showRec].text) : T(`還沒拿到。${L(REC[tg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[tg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const recTag = (t) => (t === 'stone' ? T('很久以前', 'Long ago') : t === '770' ? '770°C' : t.includes('-') ? t.split('-').map((x, i) => (i ? +x : x)).join('/') : t);
  const starRow = (n) => `<span class="stars" aria-label="${T(`${n} 顆星`, `${n} stars`)}">${[1, 2, 3].map((k) => `<i class="${k <= n ? 'on' : ''}">★</i>`).join('')}</span>`;
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'play') {
      const lv = lvNow(), top = unlockedLevel(), st = tg.stage, train = lv.kind === 'train';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">${train ? `🚄 ${T('出發！', 'Go!')}` : `🧲 ${T('開始！', 'Start!')}`}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<button class="cta flip" id="flip" type="button" ${tg.demo ? 'disabled' : ''}></button>
          ${train ? '' : `<p class="howto">${T('👆 按住畫面＝放下磁鐵、拖著走；放開＝拿起來', '👆 Press = put the magnet down and drag; let go = pick it up')}</p>`}
          <p class="keys">${train ? T('鍵盤：空白鍵、F 或 ↑ 翻面', 'Keyboard: Space, F or ↑ to flip') : T('鍵盤：方向鍵移動、Enter 放下／拿起、空白鍵或 F 翻面', 'Keyboard: arrows to move, Enter to put down or pick up, Space or F to flip')}</p>` : ''}
        ${st === 'win' ? `<div class="result"><div class="head"><span class="big">${tg.demo ? '👀' : LEVEL_TEXT[lv.id].ico}</span><h3>${tg.demo ? T('隊長示範完成', 'Demo done') : T('過關！', 'Cleared!')}${tg.demo ? '' : starRow(tg.stars)}<small>${train ? T(`最高時速 ${fmt(tg.train.top)} 公里`, `Top speed ${fmt(tg.train.top)} km/h`) : T(`${tg.s.t.toFixed(1)} 秒`, `${tg.s.t.toFixed(1)} s`)}${tg.newBest ? T('・新紀錄！', ' · New best!') : ''}</small></h3></div></div>
          ${tg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : tg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[tg.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[tg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次，拿更多星星', 'Play again for more stars')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：做一個指南針 →', 'Next: make a compass →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再衝一次', 'Sprint again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${tg.fails >= 2 && !tg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${tg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${best[i] ? starRow(best[i]) : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => start());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(tg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('make'));
      $('#flip')?.addEventListener('pointerdown', (e) => { e.preventDefault(); flip(); });
      $('#flip')?.addEventListener('click', (e) => { if (e.detail === 0) flip(); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      playKey = ''; updatePlay(true);
    } else {
      const st = mk.step, done = stepDone(st), m = M.order(mk.ds).m;
      const idx = STEPS.indexOf(st);
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${makeTalk()}</p></div>
        <div class="levels four" role="group" aria-label="${T('步驟', 'Steps')}">${STEPS.map((k, i) => `<button type="button" data-step="${k}" class="${makeDone[k] ? 'got' : ''}" aria-pressed="${st === k}" ${stepUnlocked(k) ? '' : 'disabled'}><span class="big">${stepUnlocked(k) ? ['🧲', '🪡', '💧', '🔥'][i] : '🔒'}</span><span>${i + 1}. ${L([['誰會被吸', 'What sticks'], ['磨針', 'Rub'], ['找北方', 'Find north'], ['加熱', 'Heat']][i])}</span>${makeDone[k] ? '<i>★</i>' : ''}</button>`).join('')}</div>
        ${st === 'test' ? `<div class="items" role="group" aria-label="${T('用磁鐵碰碰看', 'Touch with the magnet')}">${M.ITEMS.map((it) => `<button type="button" data-item="${it.id}" class="${mk.tested[it.id] === true ? 'yes' : mk.tested[it.id] === false ? 'no' : ''}">${L(ITEM_TEXT[it.id].name)}<small>${mk.tested[it.id] === undefined ? '🧲 ?' : mk.tested[it.id] ? T('✓ 會被吸', '✓ Pulled') : T('✗ 不會', '✗ Not')}</small></button>`).join('')}</div>` : ''}
        ${st === 'rub' ? `<div class="pad two"><button class="ghost wide" id="rubback" type="button">⬅️ ${T('磨回來', 'Rub back')}</button><button class="cta" id="rubfwd" type="button">➡️ ${T('往針尖磨一下', 'Rub to the tip')}</button></div>
          <div class="meters"><div class="meter"><span>${T('排整齊', 'Lined up')}</span><b>${Math.round(m * 100)}%</b></div><div class="meter"><span>${T('吸起迴紋針', 'Paper clips lifted')}</span><b>📎 ${M.clips(m)}</b></div></div>` : ''}
        ${st === 'float' ? `${mk.spins < 3 ? `<button class="cta" id="spin" type="button">🌀 ${T('撥它轉一下', 'Give it a spin')}</button>` : ''}
          ${mk.spins >= 3 ? `<fieldset class="quiz"><legend><i>?</i>${L(QUIZ.q)}</legend>${QUIZ.a.map((a, i) => `<button type="button" data-ans="${i}" class="${mk.quiz === i ? 'right' : mk.wrong === i ? 'wrong' : ''}" ${mk.quiz === QUIZ.ok ? 'disabled' : ''}>${L(a)}</button>`).join('')}</fieldset>` : ''}` : ''}
        ${st === 'heat' ? `<button class="cta hold burn" id="fire" type="button">🔥 ${T('按住加熱', 'Hold to heat')}</button>
          <div class="meters"><div class="meter"><span>${T('溫度', 'Temperature')}</span><b id="m-temp">${Math.round(mk.temp)}°C</b></div><div class="meter"><span>${T('排整齊', 'Lined up')}</span><b id="m-ord">${Math.round(m * 100)}%</b></div></div>` : ''}
        ${done && idx < STEPS.length - 1 ? `<button class="cta next" id="nextstep" type="button">${T('下一步', 'Next')}：${L([['誰會被吸', 'What sticks'], ['把鐵針變磁鐵', 'Magnetise a needle'], ['浮在水上找北方', 'Float it and find north'], ['加熱會怎樣？', 'What does heat do?']][idx + 1])} →</button>` : ''}
        ${STEPS.every((k) => makeDone[k]) && st === 'heat' && mk.lost ? `<div class="badge"><span class="big">🧭</span><b>${T('指南針工匠', 'Compass maker')}</b><span>${T('四個任務都完成了！', 'All four missions done!')}</span></div><button class="ghost" id="again" type="button">⟲ ${T('再做一次', 'Make another')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${makeDone.test ? 'done' : ''}">${T('用磁鐵碰碰 6 樣東西', 'Touch 6 things with the magnet')}<em>${Object.keys(mk.tested).length} / ${M.ITEMS.length}</em></li>
          <li class="${makeDone.rub ? 'done' : ''}">${T('把鐵針磨成磁鐵', 'Rub a needle into a magnet')}<em>${Math.round(m * 100)}%</em></li>
          <li class="${makeDone.float ? 'done' : ''}">${T('讓針浮在水上找北方', 'Float the needle and find north')}<em>${Math.min(3, mk.spins)} / 3</em></li>
          <li class="${makeDone.heat ? 'done' : ''}">${T('加熱到 770°C，看磁性消失', 'Heat it to 770 °C and watch the magnetism go')}</li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-step]').forEach((b) => { b.onclick = () => goStep(b.dataset.step); });
      panel.querySelectorAll('[data-item]').forEach((b) => { b.onclick = () => testItem(b.dataset.item, true); });
      panel.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => answer(+b.dataset.ans); });
      $('#rubfwd')?.addEventListener('click', () => rub(1));
      $('#rubback')?.addEventListener('click', () => rub(-1));
      $('#spin')?.addEventListener('click', () => spin());
      $('#nextstep')?.addEventListener('click', () => goStep(STEPS[idx + 1]));
      $('#again')?.addEventListener('click', resetMake);
      bindHold($('#fire'), setFire);
      makeKey = '';
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { tg.showRec = tg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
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
  let playKey = '', makeKey = '';
  function updatePlay(force) {
    if (tab !== 'play' || !$('#talk')) return;
    const talk = playTalk(), lv = lvNow(), train = lv.kind === 'train';
    const pole = train ? (M.rightWay(tg.train) ? 1 : -1) : tg.s.mag.pole;
    const key = `${talk}|${pole}|${tg.stage}`;
    if (key === playKey && !force) return; playKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const fb = $('#flip');
    if (fb) {
      if (train) { fb.innerHTML = `🔄 ${T('翻面！', 'Flip!')}`; fb.classList.toggle('alert', !M.rightWay(tg.train)); fb.classList.remove('pn', 'ps'); }
      else { fb.innerHTML = `🔄 ${T('翻面', 'Flip')} <span class="pole ${pole > 0 ? 'n' : 's'}">${T(`現在 ${poleName(pole)} 極朝下`, `${poleName(pole)} pole down`)}</span>`; fb.classList.toggle('pn', pole > 0); fb.classList.toggle('ps', pole < 0); }
    }
    if (train) canvas?.setAttribute('aria-label', T(`磁浮列車側面圖：時速 ${Math.round(M.kmh(tg.train.v))} 公里，線圈方向${M.rightWay(tg.train) ? '正確' : '要翻面'}。`, `Side view of the maglev: ${Math.round(M.kmh(tg.train.v))} km/h, coils ${M.rightWay(tg.train) ? 'facing the right way' : 'need flipping'}.`));
    else canvas?.setAttribute('aria-label', T(`桌面由上往下看：你的磁鐵 ${poleName(tg.s.mag.pole)} 極朝下，${tg.s.mag.down ? '放在桌上' : '拿在手上'}。${tg.s.balls.map((b) => `${b.kind === 'iron' ? '鐵珠' : '磁鐵球'}${b.done ? '已經回家' : ''}`).join('、')}。`, `Table seen from above: your magnet has ${poleName(tg.s.mag.pole)} facing down and is ${tg.s.mag.down ? 'on the table' : 'lifted'}. ${tg.s.balls.map((b) => `${b.kind === 'iron' ? 'Steel ball' : 'Magnet ball'}${b.done ? ' home' : ''}`).join(', ')}.`));
  }
  function updateMakeTalk() {
    if (tab !== 'make' || !$('#talk')) return;
    const talk = makeTalk(), key = `${talk}|${Math.round(mk.temp / 10)}`;
    if (key === makeKey) return; makeKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const t = $('#m-temp'); if (t) t.textContent = `${Math.round(mk.temp)}°C`;
    const o = $('#m-ord'); if (o) o.textContent = `${Math.round(M.order(mk.ds).m * 100)}%`;
    canvas?.setAttribute('aria-label', makeTalk().replace(/<[^>]+>/g, ''));
  }
  function setTab(next) {
    if (tab === next) return;
    if (tg.stage === 'play') resetLevel();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    if (next === 'make') mk.held = M.clips(M.order(mk.ds).m);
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
          <p class="eyebrow">🎧 EP.64 · EP.69 · ${T('看不見的力', 'The invisible force')}</p>
          <h1>${T('磁鐵的<em>隱形手</em>', 'The magnet’s <em>invisible hand</em>')}</h1>
          <p class="sub">${T('磁鐵不用碰到東西，就能吸、也能推！N 極和 S 極是它的兩隻小手：同極相斥、異極相吸。', 'A magnet can pull and push without touching anything! Its N and S poles are its two hands: like poles push apart, opposite poles pull together.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="play" aria-selected="${tab === 'play'}"><span class="n">1</span><span class="t">🧲 ${T('磁力闖關', 'Magnet challenge')}<small>${T('拖著吸、翻面推！', 'Drag to pull, flip to push!')}</small></span></button>
          <button type="button" role="tab" data-tab="make" aria-selected="${tab === 'make'}"><span class="n">2</span><span class="t">🧭 ${T('做一個指南針', 'Make a compass')}<small>${T('磨針、浮水、找北方', 'Rub, float, find north')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('磁力實驗桌', 'Magnet table')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('磁鐵的三個祕密', 'Three secrets of magnets')}</h2>
          <div class="steps">
            <article><div class="ico">🧲</div><h3>${T('兩隻小手：N 和 S', 'Two hands: N and S')}</h3><p>${T('每塊磁鐵都有 N 極和 S 極。N 對 N、S 對 S 會互相推開（同極相斥）；N 對 S 會緊緊抱在一起（異極相吸）。冰箱貼、磁浮列車都靠這兩隻小手。', 'Every magnet has an N pole and an S pole. N meets N or S meets S and they push apart (like poles repel); N meets S and they hug tight (opposite poles attract). Fridge magnets and maglev trains both use these two hands.')}</p></article>
            <article><div class="ico">💃</div><h3>${T('鐵裡面的小舞者', 'Little dancers inside iron')}</h3><p>${T('鐵裡有很多小磁區，平常亂七八糟、互相抵消。用磁鐵往同一個方向磨，它們就排整齊，鐵也變成磁鐵；加熱到攝氏 770 度左右，它們又亂掉了。鐵、鈷、鎳會被吸，鋁罐和銅板不會。', 'Iron is full of tiny magnetic domains that are usually jumbled and cancel out. Rub it with a magnet in one direction and they line up, so the iron becomes a magnet; heat it to about 770 °C and they scramble again. Iron, cobalt and nickel are pulled; aluminium cans and copper coins are not.')}</p></article>
            <article><div class="ico">🌍</div><h3>${T('地球是一塊大磁鐵', 'The Earth is a big magnet')}</h3><p>${T('指南針的針就是一根小磁鐵。地球北邊藏著大磁鐵的 S 極，把針的 N 極吸過去，所以指南針會指北。大約 1119 年的宋朝書上就寫著：陰天，船夫看指南針航海。', 'A compass needle is a little magnet. Up in the north, the Earth hides the S pole of its giant magnet, which pulls the needle’s N end, so the compass points north. A Song-dynasty book from around 1119 already says that on cloudy days sailors steered by the compass.')}</p></article>
          </div>
          <p class="more">${T('磁浮列車的線圈是「電磁鐵」：通電就變成磁鐵，電流換方向，N、S 也跟著換——電和磁是一對好朋友！日本的 L0 系列在 2015 年跑出時速 603 公里，超過時速 150 公里就會浮起來，大約離開軌道 10 公分。', 'A maglev’s coils are electromagnets: switch the current on and they become magnets, reverse it and N and S swap. Electricity and magnetism are best friends! Japan’s L0 Series reached 603 km/h in 2015, and above 150 km/h it floats about 10 cm off the track.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》兩集：EP.64 磁鐵的 N 極和 S 極、地球磁場和磁浮列車；EP.69 天然磁石、指南針和古代航海、鐵裡面的小磁區，還有哪些東西會被磁鐵吸。', 'This experiment game goes with two Science Good Listen episodes: EP.64 on N and S poles, the Earth’s magnetic field and maglev trains, and EP.69 on lodestones, compasses and ancient sailors, the tiny domains inside iron and what magnets can pull.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的光與電島聽故事（EP.69）', 'Listen on Light & Electricity Island (EP.69)')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/64/">${T('也聽 EP.64 隱形的吸引力法則', 'Also hear EP.64')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); playKey = ''; makeKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const p = toWorld(e);
      if (tab === 'play') {
        const train = lvNow().kind === 'train';
        if (tg.stage === 'ready') { start(); if (train) return; }
        if (tg.stage !== 'play' || tg.demo) return;
        if (train) { flip(); return; }
        ac(); tg.ptr = true; tg.target = M.clampMagnet(p.x, p.y, lvNow());
        try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      } else {
        ac(); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
        if (mk.step === 'test' || mk.step === 'rub') { mk.mag.down = true; mk.mag.x = p.x; mk.mag.y = p.y; if (mk.step === 'rub') mk.stroke = { x0: p.x, last: p.x }; }
        else if (mk.step === 'float' && mk.spins < 3) { mk.grab = { off: M.wrapA(Math.atan2(p.x, -p.y) - mk.needle.angle) }; mk.needle.w = 0; }
        else if (mk.step === 'heat') { mk.fireCv = true; }
      }
    };
    canvas.onpointermove = (e) => {
      const p = toWorld(e);
      if (tab === 'play') { if (tg.ptr) tg.target = M.clampMagnet(p.x, p.y, lvNow()); return; }
      if (mk.step === 'test' && mk.mag.down) { mk.mag.x = p.x; mk.mag.y = p.y; }
      if (mk.step === 'rub' && mk.stroke) {
        mk.mag.x = clamp(p.x, -300, 300); mk.mag.y = p.y;
        const st = mk.stroke, near = Math.abs(p.y - NEEDLE.y) < 120;
        // 換方向就從這裡重新算；同一個方向一口氣走夠長（300 格）才算磨一次
        if (p.x < st.last - 2 && st.dir !== -1) { st.dir = -1; st.x0 = st.last; } else if (p.x > st.last + 2 && st.dir !== 1) { st.dir = 1; st.x0 = st.last; }
        if (!near) st.x0 = p.x;
        else if (st.dir === 1 && p.x - st.x0 > 300) { rub(1); st.x0 = p.x; }
        else if (st.dir === -1 && st.x0 - p.x > 300) { rub(-1); st.x0 = p.x; }
        st.last = p.x;
      }
      if (mk.step === 'float' && mk.grab) { mk.needle = { angle: M.wrapA(Math.atan2(p.x, -p.y) - mk.grab.off), w: 0 }; if (Math.abs(mk.needle.angle) > 0.6) mk.away = true; }
    };
    canvas.onpointerup = canvas.onpointercancel = () => {
      tg.ptr = false;
      if (mk.step === 'float' && mk.grab) { mk.grab = null; renderPanel(); }
      mk.mag.down = false; mk.stroke = null; mk.fireCv = false;
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：玩法一方向鍵移動、Enter 放下／拿起、空白鍵或 F 翻面
  window.addEventListener('keydown', (e) => {
    if (tab !== 'play' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], #go, #retry, #demo, #nextlv, #next')) return;
    const train = lvNow().kind === 'train';
    if (tg.stage === 'play' && !tg.demo) {
      if (train) { if ([' ', 'f', 'F', 'ArrowUp', 'Enter'].includes(e.key)) { if (!e.repeat) flip(); e.preventDefault(); } return; }
      const k = e.key;
      if (k === 'ArrowLeft') { tg.keys.x = -1; e.preventDefault(); } else if (k === 'ArrowRight') { tg.keys.x = 1; e.preventDefault(); }
      else if (k === 'ArrowUp') { tg.keys.y = -1; e.preventDefault(); } else if (k === 'ArrowDown') { tg.keys.y = 1; e.preventDefault(); }
      else if (k === 'Enter' && t.id !== 'flip') { if (!e.repeat) { tg.keyDown = !tg.keyDown; pop(tg.keyDown ? 420 : 640, 0.06); } e.preventDefault(); }
      else if ((k === ' ' || k === 'f' || k === 'F') && t.id !== 'flip') { if (!e.repeat) flip(); e.preventDefault(); }
    } else if (tg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { start(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' && tg.keys.x === -1) tg.keys.x = 0;
    if (e.key === 'ArrowRight' && tg.keys.x === 1) tg.keys.x = 0;
    if (e.key === 'ArrowUp' && tg.keys.y === -1) tg.keys.y = 0;
    if (e.key === 'ArrowDown' && tg.keys.y === 1) tg.keys.y = 0;
  });
  window.addEventListener('blur', () => { tg.keys = { x: 0, y: 0 }; tg.ptr = false; mk.fireBtn = false; mk.fireCv = false; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'play') { stepPlay(dt); if (lvNow().kind === 'train') drawTrain(); else drawTable(); }
      else { stepMake(dt); drawMake(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) tg.lv = unlockedLevel();
  resetLevel();
  mk.held = M.clips(M.order(mk.ds).m);
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__compass = { tg, mk, M, start, retry, demo, flip, selectLevel, setTab, goStep, testItem, rub, spin, answer, setFire, resetMake, play(i) { if (i !== undefined) { tg.lv = i; } resetLevel(); tg.auto = true; start(); tg.auto = true; }, get records() { return records; }, get best() { return best; }, get makeDone() { return makeDone; }, get cam() { return cam; } };
})();
