'use strict';
// 材料英雄鍛造坊——排碳原子做鉛筆芯和鑽頭、敲金箔、做夾心擋風玻璃（材料鍛造坊），
// 再快轉時間追查瀝青、老教堂玻璃和冰川（慢遊行偵探）。規則和數字來自 matforge-model.js。
(() => {
  const C = window.CONFIG, M = window.MatforgeModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'forge';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const fmt = (n, d = 0) => Number(n).toLocaleString(lang ? 'en-US' : 'zh-TW', { maximumFractionDigits: d });

  // ---------- 文字：材料鍛造坊 ----------
  const LV = {
    pencil: { ico: '✏️', name: ['鉛筆芯', 'Pencil lead'], need: ['要能一層層滑開，留在紙上', 'Must slide off layer by layer onto paper'] },
    drill: { ico: '💎', name: ['超硬鑽頭', 'Super-hard drill'], need: ['要硬到鑽穿大石頭', 'Must be hard enough to drill through rock'] },
    gold: { ico: '🥇', name: ['金箔', 'Gold leaf'], need: ['要打得比紙還薄，不能破', 'Must be beaten thinner than paper without tearing'] },
    glass: { ico: '🚗', name: ['擋風玻璃', 'Windscreen'], need: ['撞了會裂，可是不能碎得到處飛', 'May crack when hit, but must not fly apart'] },
  };
  const BRIEF = {
    pencil: ['<b>任務一：做一支鉛筆芯！</b>寫字的時候，碳原子要<b>一層一層滑下來</b>留在紙上。可是現在，每一層都上下牽著手……', '<b>Job 1: make pencil lead!</b> When you write, carbon atoms must <b>slide off layer by layer</b> onto the paper. But right now every layer is holding hands with the next…'],
    drill: ['<b>任務二：做一支超硬鑽頭！</b>要鑽穿大石頭。這次碳原子一層一層鬆鬆的，你要在 <b>30 秒內</b>把它們牽成堅固城堡！', '<b>Job 2: make a super-hard drill!</b> It has to get through a big rock. This time the carbon layers are loose, and you have <b>30 seconds</b> to join them into a strong castle!'],
    gold: ['<b>任務三：打一張金箔！</b>要比紙還薄，而且不能破。先選一塊材料，放上鐵砧。', '<b>Job 3: beat out gold leaf!</b> Thinner than paper, without tearing. First pick a material for the anvil.'],
    glass: ['<b>最後一關：汽車的擋風玻璃！</b>小石頭撞上來，可以裂，可是<b>不能碎得到處飛</b>，還要<b>看得清楚</b>。1903 年，有位化學家不小心摔了一個燒瓶……', '<b>Last level: a car windscreen!</b> A stone will hit it. It may crack, but it <b>must not fly apart</b>, and you must still <b>see clearly</b>. In 1903 a chemist dropped a flask by accident…'],
  };
  const OK = {
    pencil: ['<b>寫出來了！</b>層和層之間鬆鬆的，一寫就一層一層滑到紙上。這就是<b>石墨</b>，鉛筆芯裡的黑色東西。鉛筆芯裡沒有鉛喔！', '<b>It writes!</b> The layers are loose, so they slide onto the paper one by one. This is <b>graphite</b>, the black stuff in pencils. There is no lead in pencil “lead”!'],
    drill: ['<b>鑽穿了！</b>每顆碳原子都和鄰居牢牢牽手，就是<b>鑽石</b>，最硬的天然材料。同樣是碳，排法不一樣，一個超軟、一個超硬！', '<b>Straight through!</b> Every carbon atom holds tight to its neighbours: that is <b>diamond</b>, the hardest natural material. Same carbon, different arrangement: one super soft, one super hard!'],
    gold: ['<b>好薄的金箔！</b>金原子泡在<b>電子大海</b>裡，一排滑過另一排也不會斷，所以能敲得比紙薄大約一千倍。', '<b>Gorgeous gold leaf!</b> Gold atoms sit in a <b>sea of electrons</b>, so one row can slide over another without breaking. That is how it gets about a thousand times thinner than paper.'],
    glass: ['<b>裂了，可是沒有散開！</b>中間的塑膠膜把碎片黏住，就像 1903 年那個摔不碎的燒瓶。1927 年起，汽車開始把這種夾心玻璃當擋風玻璃。', '<b>Cracked, but in one piece!</b> The plastic film in the middle holds the bits together, just like that flask in 1903. From 1927, cars began using this sandwich glass as windscreens.'],
  };
  const FAIL = {
    scratch: ['<b>沙沙沙……寫不出字，還把紙劃破了！</b>層和層牽得太緊，滑不下來。', '<b>Scritch scratch… no writing, and the paper ripped!</b> The layers are holding on too tight to slide off.'],
    shear: ['<b>啪！鑽頭斷掉了！</b>有一層沒有牽好手，一用力就從那裡滑開。', '<b>Snap! The drill broke!</b> One layer was not joined up, so it slid apart right there.'],
    time: ['<b>時間到！</b>城堡還沒蓋好，石頭等不及了。', '<b>Time is up!</b> The castle was not finished in time.'],
    diamond: ['<b>鏘！鑽石碎掉了！</b>鑽石最不怕刮，可是原子牽得死死的，用槌子一敲反而裂開。<b>硬，不等於敲不破。</b>', '<b>Clang! The diamond shattered!</b> Nothing scratches diamond, but its atoms are locked so tight that a hammer cracks it. <b>Hard does not mean unbreakable.</b>'],
    ceramic: ['<b>匡啷！陶瓷碎了一地！</b>陶瓷很硬又耐熱，可是原子不會滑，一敲就碎，敲不扁。', '<b>Crash! The ceramic broke!</b> Ceramic is hard and heat-proof, but its atoms cannot slide, so it breaks instead of flattening.'],
    tear: ['<b>嘶——金箔破了！</b>已經這麼薄了，還敲那麼大力。', '<b>Rrrip — the gold tore!</b> It was already so thin, and that hit was too hard.'],
    shards: ['<b>嘩啦！碎玻璃飛進車子裡了！</b>只有玻璃，一撞就碎成尖尖的碎片。', '<b>Smash! Glass flew into the car!</b> Glass alone breaks into sharp pieces.'],
    soft: ['<b>噗！整片凹進去了！</b>只有塑膠膜太軟，擋不住石頭，也看不清楚。', '<b>Boing! It caved in!</b> Plastic film alone is too soft to stop the stone, and too blurry to see through.'],
    smudge: ['<b>變得霧霧的！</b>塑膠膜露在外面，被沙子、石頭和雨刷刮花，看不清楚路。', '<b>All foggy!</b> The plastic film is on the outside, so sand, stones and wipers scratch it until you cannot see the road.'],
  };
  const FIX = {
    scratch: ['改進：把層和層中間的柱子<b>全部拆掉</b>，一根都不要留。', 'Fix: remove <b>every</b> pillar between the layers. Leave none.'],
    shear: ['改進：看鑽頭斷在哪一層，把那裡的空位<b>全部蓋滿</b>。', 'Fix: see where it snapped and <b>fill every gap</b> there.'],
    time: ['改進：用手指<b>一路畫過去</b>，一次蓋好一整排。', 'Fix: <b>drag your finger along</b> a row to fill it in one go.'],
    diamond: ['改進：換一塊原子<b>會滑</b>的材料試試。', 'Fix: try a material whose atoms <b>can slide</b>.'],
    ceramic: ['改進：換一塊原子<b>會滑</b>的材料試試。', 'Fix: try a material whose atoms <b>can slide</b>.'],
    tear: ['改進：越薄就要<b>越輕</b>，槌子停在<b>綠色</b>那一段就放開。', 'Fix: the thinner it gets, the <b>gentler</b> the hit. Let go while the hammer is in the <b>green</b>.'],
    shards: ['改進：在玻璃中間<b>夾一層塑膠膜</b>。', 'Fix: put a <b>plastic film</b> between layers of glass.'],
    soft: ['改進：外面和裡面都用<b>玻璃</b>，塑膠膜只要一層。', 'Fix: use <b>glass</b> outside and inside, with just one film.'],
    smudge: ['改進：把塑膠膜<b>夾在中間</b>，讓玻璃保護它。', 'Fix: put the film <b>in the middle</b> so the glass protects it.'],
  };
  const LUMP = {
    diamond: { ico: '💎', name: ['鑽石', 'Diamond'] },
    ceramic: { ico: '🏺', name: ['陶瓷', 'Ceramic'] },
    gold: { ico: '🥇', name: ['黃金', 'Gold'] },
  };
  const CARD = {
    flask: { ico: '⚗️', when: ['1903 年', '1903'], name: ['摔不碎的燒瓶', 'The flask that held together'], text: ['1903 年，法國化學家本內迪克特斯不小心摔了一個玻璃燒瓶。燒瓶裂了，碎片卻沒有散開：裡面有一層乾掉的塑膠膜把它黏住了。後來他做出了夾心安全玻璃。', 'In 1903 the French chemist Édouard Bénédictus dropped a glass flask. It cracked but did not fall apart: a dried film of plastic inside held it together. He went on to invent laminated safety glass.'], how: ['失敗一次', 'Fail once'] },
    pencil: { ico: '✏️', when: ['1795 年', '1795'], name: ['鉛筆芯的配方', 'The pencil-lead recipe'], text: ['1795 年，法國的孔特把石墨粉和黏土混在一起、放進窯裡燒，做出現在這種鉛筆芯。', 'In 1795 Nicolas-Jacques Conté in France mixed graphite powder with clay and baked it in a kiln, making pencil leads like ours.'], how: ['過第 1 關', 'Clear level 1'] },
    mohs: { ico: '💎', when: ['1812 年', '1812'], name: ['硬度排行榜', 'The hardness ladder'], text: ['1812 年，德國的摩斯把礦物從 1 排到 10：誰能刮傷誰，誰就比較硬。鑽石排第 10，最硬；石墨大約只有 1 到 2。', 'In 1812 Friedrich Mohs in Germany ranked minerals from 1 to 10 by which can scratch which. Diamond is 10, the hardest; graphite is only about 1 to 2.'], how: ['過第 2 關', 'Clear level 2'] },
    gold: { ico: '🏺', when: ['約公元前 1350 年', 'c. 1350 BC'], name: ['古埃及的金箔', 'Ancient Egyptian gold leaf'], text: ['三千多年前，古埃及人就會把金子敲成薄薄的金箔，貼在東西上閃閃發亮。柏林的博物館還收藏著阿瑪納城出土的金箔。', 'Over 3,000 years ago, Egyptians beat gold into thin leaf to make things shine. A museum in Berlin still keeps gold leaf found in the city of Amarna.'], how: ['過第 3 關', 'Clear level 3'] },
    windshield: { ico: '🚗', when: ['1927 年', '1927'], name: ['夾心擋風玻璃', 'Sandwich windscreen'], text: ['1927 年，福特汽車把夾層安全玻璃當成擋風玻璃的標準配備。現在的擋風玻璃，是兩片玻璃中間夾一層塑膠膜。', 'In 1927 Ford made laminated safety glass standard in its windscreens. Today a windscreen is two sheets of glass with a plastic film between them.'], how: ['過第 4 關', 'Clear level 4'] },
    pitch: { ico: '🛢️', when: ['1927 年', '1927'], name: ['世界最久的實驗', 'The longest experiment'], text: ['1927 年，帕奈爾教授把熱瀝青倒進漏斗，1930 年剪開漏斗口。到現在只滴了 9 滴，從來沒有人親眼看到它滴下來；2000 年那一滴，攝影機剛好停電。第十滴可能就在這幾年！', 'In 1927 Professor Parnell poured hot pitch into a funnel and in 1930 cut it open. Only 9 drops have fallen since, and nobody has ever seen one fall; in 2000 the camera lost power at the crucial moment. The tenth drop may come in the next few years!'], how: ['破第 1 案', 'Solve case 1'] },
    glass: { ico: '🪟', when: ['2017 年', '2017'], name: ['玻璃沒有在流', 'Glass is not flowing'], text: ['2017 年，科學家用西敏寺 1268 年的窗玻璃算了一算：在室溫下，十億年最多只會流大約 1 奈米。老窗戶下面比較厚，是因為做的時候就厚薄不均，工匠把厚的那邊裝在下面。', 'In 2017 scientists did the sums for glass like Westminster Abbey’s windows from 1268: at room temperature it would flow at most about 1 nanometre in a billion years. Old panes are thicker at the bottom because they were made uneven and fitted thick side down.'], how: ['破第 2 案', 'Solve case 2'] },
    glacier: { ico: '🏔️', when: ['1840 年代', '1840s'], name: ['冰川上的標竿', 'Stakes on a glacier'], text: ['1840 年代，科學家在瑞士的冰川上插了一排標竿。過了一陣子，中間的標竿走得比兩邊遠，差不多兩倍！因為兩邊被山谷的岩石拖住了。', 'In the 1840s scientists drove a line of stakes across a Swiss glacier. Later the middle stakes had moved about twice as far as those at the sides, because the valley walls hold the edges back.'], how: ['破第 3 案', 'Solve case 3'] },
  };
  const CASE = {
    pitch: { ico: '🛢️', name: ['會滴的瀝青', 'The dripping pitch'] },
    glass: { ico: '🪟', name: ['老教堂的玻璃', 'The old church glass'] },
    ice: { ico: '🏔️', name: ['會溜的冰川', 'The sliding glacier'] },
  };
  const CASES = ['pitch', 'glass', 'ice'];

  // ---------- 狀態 ----------
  let cards = load('kidsci-matforge-cards', []).filter((k) => CARD[k]);
  let best = load('kidsci-matforge-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let solved = load('kidsci-matforge-cases', {}); if (typeof solved !== 'object' || !solved || Array.isArray(solved)) solved = {};
  const fg = { lv: 0, stage: 'brief', tries: 1, fails: 0, links: [], cur: 0, timeLeft: 0, p: 0, holding: false, wasHolding: false, paint: null, result: null, gap: -1, lump: null, Lg: M.GOLD_START, power: 0, layers: ['g', 'g', 'g'], stone: null, pull: null, demo: false, dq: [], dqT: 0, endT: 0, offs: [], trail: [], tip: { x: 110, y: 150 }, drag: null, sheetW: 0, fresh: null, showCard: null, note: '', noteT: 0, keyCur: false };
  const det = {
    cs: 'pitch', held: false, holdT: 0,
    pitch: { stage: 'guess', guess: null, t: M.PITCH_OPEN, photos: [], missed: [], cool: 0, flash: 0, smashed: 0, falls: [], note: '', noteT: 0 },
    glass: { stage: 'guess', guess: null, e: 0, spin: 0, panes: [1, -1, -1], flips: 0 },
    ice: { stage: 'guess', guess: null, thick: 20, t: 0, note: '', noteT: 0 },
  };
  const lvNow = () => M.level(fg.lv);
  const unlockedLevel = () => { let i = 0; while (i < M.LEVELS.length - 1 && best[M.LEVELS[i].id]) i++; return i; };
  function unlock(id) {
    if (cards.includes(id)) return false;
    cards.push(id); fg.fresh = id; save('kidsci-matforge-cards', cards);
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
  const VIEW = { forge: { x0: -320, x1: 320, y0: -250, y1: 250 }, det: { x0: -320, x1: 320, y0: -260, y1: 260 } };
  const view = { ...VIEW.forge };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  const ly = (px) => px / cam.s;   // 螢幕上 px 點有多長（世界座標）
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, VIEW[tab]); fit();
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
    el.textContent = text; el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 70, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  // ---------- 粒子：碎片、彩帶、火花、石墨屑、雪 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'shard' || p.kind === 'chip' || p.kind === 'flake') p.vy += 420 * dt;
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') p.vy += 200 * dt;
      else if (p.kind === 'snow') { p.vx = Math.sin(time * 2 + p.rot) * 20; }
      else if (p.kind === 'dust') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 8; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      ctx.globalAlpha = Math.min(1, a * 2);
      if (p.kind === 'shard') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col || 'rgba(200,240,255,.9)'; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-p.r, -p.r * 0.4); ctx.lineTo(p.r, -p.r * 0.7); ctx.lineTo(p.r * 0.2, p.r); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
      else if (p.kind === 'chip' || p.kind === 'flake') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col || '#454a54'; ctx.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9); ctx.restore(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col || 'rgba(255,230,120,1)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'snow') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'dust') { ctx.fillStyle = `rgba(${p.col || '120,110,100'},${0.45 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
    for (let i = 0; i < 16; i++) { const a = rnd(6.28), v = rnd(40, 140); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.7)); }
  }
  function shatter(x, y, n, col, kind = 'shard', power = 1) {
    for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(60, 260) * power; puff(x + rnd(-10, 10), y + rnd(-10, 10), Math.cos(a) * v, Math.sin(a) * v - 80, kind, rnd(4, 11), rnd(0.9, 1.8), col); }
  }
  function crash() { burst('highpass', 4200, 1600, 0.35, 0.4, 0, 0.6); for (let i = 0; i < 6; i++) tone('triangle', rnd(2400, 4200), rnd(1800, 3000), 0.12, 0.05, i * 0.04); }
  function sad() { tone('sine', 420, 220, 0.35, 0.12); tone('sine', 300, 160, 0.4, 0.1, 0.18); }

  // ---------- 背景和小東西 ----------
  function workshop() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#2a1d3d'); g.addColorStop(0.7, '#3d2a3c'); g.addColorStop(1, '#4a3030');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    ctx.fillStyle = 'rgba(255,220,180,.06)';
    for (let x = -340; x <= 340; x += 34) for (let y = -260; y <= 160; y += 34) { ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#6b4730'; ctx.fillRect(-2000, 200, 4000, 400);
    ctx.fillStyle = '#835a3c'; ctx.fillRect(-2000, 196, 4000, 10);
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 2; for (let x = -320; x < 340; x += 90) { ctx.beginPath(); ctx.moveTo(x, 210); ctx.lineTo(x + 30, 260); ctx.stroke(); }
  }
  /** 原子放大鏡的框 */
  function lens(x0, y0, x1, y1, title) {
    ctx.fillStyle = '#0b1a2e'; rrect(x0, y0, x1 - x0, y1 - y0, 22); ctx.fill();
    const g = ctx.createRadialGradient((x0 + x1) / 2, (y0 + y1) / 2, 10, (x0 + x1) / 2, (y0 + y1) / 2, Math.max(x1 - x0, y1 - y0) * 0.7);
    g.addColorStop(0, 'rgba(90,160,230,.18)'); g.addColorStop(1, 'rgba(10,20,40,0)');
    ctx.fillStyle = g; rrect(x0, y0, x1 - x0, y1 - y0, 22); ctx.fill();
    ctx.strokeStyle = '#f4c26f'; ctx.lineWidth = 5; rrect(x0, y0, x1 - x0, y1 - y0, 22); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2; rrect(x0 + 7, y0 + 7, x1 - x0 - 14, y1 - y0 - 14, 16); ctx.stroke();
    if (title && cw >= 420) label(title, (x0 + x1) / 2, y0 + 16, { size: 12.5, color: '#ffe2a8' });
  }
  function atom(x, y, r, col, hi = '#ffffff') {
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, hi); g.addColorStop(0.35, col); g.addColorStop(1, 'rgba(0,0,0,.55)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }

  // ---------- 玩法一：碳原子 ----------
  const LCX = -145;
  const geo = (lv) => ({ dx: 58, dy: lv.layers === 5 ? 64 : 80, cy: 0 });
  const layerY = (lv, g) => { const G = geo(lv); return G.cy + (g - (lv.layers - 1) / 2) * G.dy; };
  const colX = (c) => LCX + (c - 2) * 58;
  function slotAt(x, y) {
    const lv = lvNow(); if (lv.kind !== 'carbon') return -1;
    let bestI = -1, bd = 34;
    for (let g = 0; g < lv.layers - 1; g++) for (let c = 0; c < lv.cols; c++) {
      const d = Math.hypot(x - colX(c), y - (layerY(lv, g) + layerY(lv, g + 1)) / 2);
      if (d < bd) { bd = d; bestI = g * lv.cols + c; }
    }
    return bestI;
  }
  function setSlot(i, val) {
    if (i < 0 || fg.links[i] === val) return;
    fg.links[i] = val; pop(val ? 760 : 420, 0.09);
    const lv = lvNow(), g = Math.floor(i / lv.cols), c = i % lv.cols, y = (layerY(lv, g) + layerY(lv, g + 1)) / 2;
    for (let k = 0; k < 5; k++) puff(colX(c), y, rnd(-60, 60), rnd(-60, 60), 'spark', rnd(1.2, 2.4), rnd(0.2, 0.4), val ? '#ffe08a' : '#9fd8ff');
    updateForge(true);
  }
  function drawLattice() {
    const lv = lvNow(), test = fg.stage === 'test' || fg.stage === 'ok' || fg.stage === 'fail';
    const castle = M.linkCount(fg.links) === M.slotCount(lv);
    // 窄螢幕：放大鏡的底邊停在畫布最下面那行「示意圖」小字的上方
    const lensB = narrow() ? Math.min(228, wy(ch - 30)) : 228;
    lens(-308, -228, 18, lensB, T('🔍 原子放大鏡', '🔍 Atom magnifier'));
    ctx.save(); ctx.beginPath(); ctx.roundRect(-304, -224, 318, lensB - 4 + 224, 20); ctx.clip();
    const offs = fg.offs;
    // 層和層之間：牽手的柱子，或鬆鬆的虛線
    for (let g = 0; g < lv.layers - 1; g++) {
      const y0 = layerY(lv, g), y1 = layerY(lv, g + 1);
      for (let c = 0; c < lv.cols; c++) {
        const i = g * lv.cols + c, x0 = colX(c) + (offs[g] || 0), x1 = colX(c) + (offs[g + 1] || 0);
        const z0 = y0 + (c % 2 ? -5 : 5), z1 = y1 + (c % 2 ? -5 : 5);
        if (fg.links[i] && fg.stage === 'fail' && fg.result === 'shear' && g === fg.gap) {
          ctx.strokeStyle = '#ff7a62'; ctx.lineWidth = 6; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(x0, z0); ctx.lineTo(x0 + (x1 - x0) * 0.25, z0 + (z1 - z0) * 0.3); ctx.moveTo(x1, z1); ctx.lineTo(x1 - (x1 - x0) * 0.25, z1 - (z1 - z0) * 0.3); ctx.stroke();
        } else if (fg.links[i]) {
          ctx.strokeStyle = '#f4c26f'; ctx.lineWidth = 8; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(x0, z0); ctx.lineTo(x1, z1); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0 - 2, z0 + 4); ctx.lineTo(x1 - 2, z1 - 4); ctx.stroke();
        } else {
          ctx.setLineDash([4, 7]); ctx.strokeStyle = 'rgba(160,200,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, z0); ctx.lineTo(x1, z1); ctx.stroke(); ctx.setLineDash([]);
          if (fg.stage === 'build' && lv.goal === 'castle') { ctx.strokeStyle = `rgba(255,224,138,${0.35 + 0.25 * Math.sin(time * 5 + i)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(colX(c), (y0 + y1) / 2, 11, 0, 7); ctx.stroke(); }
        }
        if (fg.keyCur && fg.cur === i && fg.stage === 'build') { ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(colX(c), (y0 + y1) / 2, 19, 0, 7); ctx.stroke(); }
      }
    }
    // 每一層：碳原子手牽手
    for (let g = 0; g < lv.layers; g++) {
      const y = layerY(lv, g), o = offs[g] || 0;
      ctx.strokeStyle = '#8b95a7'; ctx.lineWidth = 6; ctx.lineJoin = 'round';
      ctx.beginPath(); for (let c = 0; c < lv.cols; c++) ctx.lineTo(colX(c) + o, y + (c % 2 ? -5 : 5)); ctx.stroke();
      for (let c = 0; c < lv.cols; c++) atom(colX(c) + o, y + (c % 2 ? -5 : 5), 15, castle && test ? '#9fd8ff' : '#4b5363', castle && test ? '#ffffff' : '#c8d0dc');
    }
    ctx.restore();
    // 提示手指
    if (fg.stage === 'build' && !fg.demo) {
      const want = lv.goal === 'castle', i = fg.links.findIndex((v) => v !== want);
      if (i >= 0 && fg.links.filter((v) => v === want).length < 3) {
        const g = Math.floor(i / lv.cols), c = i % lv.cols, k = (time * 0.9) % 1;
        ctx.globalAlpha = Math.sin(k * Math.PI); ctx.font = '40px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('👆', colX(c) + 12, (layerY(lv, g) + layerY(lv, g + 1)) / 2 + 30 + k * 10); ctx.globalAlpha = 1;
      }
    }
    const n = M.linkCount(fg.links), all = M.slotCount(lv);
    const nar = cw < 420;
    label(n === 0 ? (nar ? T('🍰 千層蛋糕', '🍰 Layer cake') : T('🍰 千層蛋糕：層和層之間鬆鬆的', '🍰 Layer cake: loose between layers')) : n === all ? (nar ? T('🏰 堅固城堡', '🏰 Strong castle') : T('🏰 堅固城堡：上下都牽好手', '🏰 Strong castle: joined up and down')) : T(`柱子 ${n} / ${all}`, `Pillars ${n} / ${all}`), -145, nar ? lensB - Math.max(16, ly(14)) : 210, { size: 13, color: n === 0 ? '#bfe4ff' : n === all ? '#ffe08a' : '#ffffff' });
  }
  function drawPencilSide() {
    // 紙
    ctx.save(); ctx.translate(170, 132); ctx.rotate(-0.05);
    ctx.fillStyle = '#fbf6e9'; rrect(-140, -88, 280, 176, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(80,140,210,.35)'; ctx.lineWidth = 1.5; for (let y = -60; y < 88; y += 24) { ctx.beginPath(); ctx.moveTo(-136, y); ctx.lineTo(136, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(220,90,90,.45)'; ctx.beginPath(); ctx.moveTo(-108, -88); ctx.lineTo(-108, 88); ctx.stroke();
    ctx.restore();
    // 寫出來的線
    if (fg.trail.length > 1) {
      ctx.strokeStyle = fg.result === 'scratch' ? 'rgba(150,150,160,.5)' : '#3a3f48'; ctx.lineWidth = fg.result === 'scratch' ? 1.5 : 4.5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); fg.trail.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
    }
    if (fg.stage === 'fail' && fg.result === 'scratch') {
      ctx.strokeStyle = '#6b4730'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(60, 90); for (let k = 0; k < 9; k++) ctx.lineTo(60 + k * 22, 92 + (k % 2 ? -12 : 10)); ctx.stroke();
      ctx.fillStyle = '#2a1d3d'; ctx.beginPath(); ctx.moveTo(60, 92); for (let k = 0; k < 9; k++) ctx.lineTo(60 + k * 22, 92 + (k % 2 ? -6 : 6)); ctx.lineTo(236, 100); ctx.lineTo(60, 100); ctx.fill();
    }
    // 鉛筆
    const t = fg.tip, wob = fg.holding && fg.stage === 'test' ? Math.sin(time * 40) * 1.5 : 0;
    ctx.save(); ctx.translate(t.x + wob, t.y); ctx.rotate(0.42);
    ctx.fillStyle = '#3a3f48'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(8, -16); ctx.lineTo(-8, -16); ctx.fill();
    ctx.fillStyle = '#f2d2a2'; ctx.beginPath(); ctx.moveTo(-8, -16); ctx.lineTo(8, -16); ctx.lineTo(16, -46); ctx.lineTo(-16, -46); ctx.fill();
    ctx.fillStyle = '#f4b73d'; ctx.fillRect(-16, -200, 32, 154); ctx.fillStyle = '#e09b22'; ctx.fillRect(-16, -200, 10, 154); ctx.fillStyle = '#ffd36b'; ctx.fillRect(4, -200, 6, 154);
    ctx.fillStyle = '#c7c7cf'; ctx.fillRect(-16, -222, 32, 22); ctx.fillStyle = '#f08ca0'; rrect(-16, -246, 32, 26, 6); ctx.fill();
    ctx.restore();
    // 放大鏡連到筆尖
    ctx.strokeStyle = 'rgba(244,194,111,.45)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(18, -60); ctx.lineTo(t.x - 4, t.y - 6); ctx.moveTo(18, 140); ctx.lineTo(t.x - 4, t.y + 4); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#f4c26f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(t.x, t.y, 12, 0, 7); ctx.stroke();
    if (fg.stage === 'build' || (fg.stage === 'test' && !fg.holding && fg.p === 0)) label(T('✏️ 按住寫字', '✏️ Hold to write'), 170, 196, { size: 13, color: '#ffe2a8' });
  }
  function drawDrillSide() {
    const lv = lvNow(), p = fg.p, sheared = fg.stage === 'fail' && fg.result === 'shear', won = fg.stage === 'ok';
    // 石頭
    ctx.fillStyle = '#7d7167'; ctx.beginPath(); ctx.moveTo(40, 196); ctx.lineTo(46, 60); ctx.quadraticCurveTo(170, 36, 302, 64); ctx.lineTo(306, 196); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 3; for (const y of [92, 128, 162]) { ctx.beginPath(); ctx.moveTo(48, y); ctx.quadraticCurveTo(170, y - 12, 302, y + 4); ctx.stroke(); }
    const depth = won ? 150 : p * 120;
    ctx.fillStyle = '#3b332d'; rrect(156, 50, 28, depth + 8, 6); ctx.fill();
    if (won) { ctx.strokeStyle = '#2a221d'; ctx.lineWidth = 4; for (const [a, b] of [[[170, 60], [110, 150]], [[170, 80], [250, 170]], [[170, 120], [92, 196]], [[170, 140], [276, 196]]]) { ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); } }
    // 鑽頭
    const tipY = sheared ? 50 : 50 + depth, top = -150;
    ctx.fillStyle = '#5a6272'; rrect(120, -206, 100, 66, 14); ctx.fill(); ctx.fillStyle = '#ff8a3d'; rrect(128, -198, 84, 16, 6); ctx.fill();
    ctx.fillStyle = '#2c3240'; ctx.fillRect(162, -140, 16, 12);
    const spin = fg.holding && fg.stage === 'test' ? time * 30 : 0;
    ctx.save(); ctx.beginPath(); ctx.rect(150, top + 20, 40, tipY - top - 10); ctx.clip();
    ctx.fillStyle = '#9aa3b2'; ctx.fillRect(158, top + 20, 24, tipY - top);
    ctx.strokeStyle = '#5d6676'; ctx.lineWidth = 4; for (let y = top - 40; y < tipY + 20; y += 16) { const o = (spin * 4) % 16; ctx.beginPath(); ctx.moveTo(158, y + o); ctx.lineTo(182, y + o + 8); ctx.stroke(); }
    ctx.restore();
    // 鑽頭尖端：就是放大鏡裡的那塊碳
    const castle = M.linkCount(fg.links) === M.slotCount(lv);
    if (!sheared) {
      ctx.fillStyle = castle ? '#bfe8ff' : '#4b5363'; ctx.beginPath(); ctx.moveTo(156, tipY - 6); ctx.lineTo(184, tipY - 6); ctx.lineTo(170, tipY + 18); ctx.fill();
      if (castle) { ctx.fillStyle = `rgba(255,255,255,${0.5 + 0.5 * Math.sin(time * 6)})`; ctx.beginPath(); ctx.arc(166, tipY + 2, 2.5, 0, 7); ctx.fill(); }
    }
    ctx.strokeStyle = 'rgba(244,194,111,.45)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
    ctx.beginPath(); ctx.moveTo(18, -60); ctx.lineTo(160, tipY); ctx.moveTo(18, 140); ctx.lineTo(160, tipY + 12); ctx.stroke(); ctx.setLineDash([]);
    if (fg.stage === 'build') label(T(`⏱️ 還剩 ${Math.ceil(fg.timeLeft)} 秒`, `⏱️ ${Math.ceil(fg.timeLeft)} s left`), 175, 176, { size: 17, color: fg.timeLeft < 8 ? '#ff9b85' : '#ffe2a8' });
    if (fg.stage === 'test' && !fg.holding && fg.p === 0) label(T('🔩 按住鑽', '🔩 Hold to drill'), 240, 20, { size: 13, color: '#ffe2a8' });
  }
  function stepCarbon(dt) {
    const lv = lvNow();
    // 測試的時候，層會滑來滑去
    for (let g = 0; g < lv.layers; g++) {
      let target = 0;
      if (fg.stage === 'test' && fg.holding && lv.goal === 'cake' && fg.result === 'ok') target = Math.sin(time * 6 + g * 1.7) * 18;
      if (fg.stage === 'ok' && lv.goal === 'cake') target = (g % 2 ? 1 : -1) * 22;
      if (fg.stage === 'fail' && fg.result === 'shear' && g > fg.gap) target = 90 + (g - fg.gap) * 14;
      if (fg.stage === 'test' && fg.holding && fg.result !== 'ok') target = rnd(-2, 2);
      fg.offs[g] = (fg.offs[g] || 0) + (target - (fg.offs[g] || 0)) * Math.min(1, dt * 8);
    }
    if (fg.stage === 'build' && lv.time && !fg.demo) { fg.timeLeft -= dt; if (fg.timeLeft <= 0) { fg.timeLeft = 0; fail('time'); return; } }
    if (fg.stage !== 'test' || !fg.holding) return;
    if (lv.goal === 'cake') {
      fg.p = Math.min(1, fg.p + dt / 2.4);
      if (!fg.drag) { const u = fg.p; fg.tip = { x: 70 + u * 200, y: 120 + Math.sin(u * 26) * 18 + (u > 0.5 ? 28 : 0) }; }
      if (fg.result === 'ok') { fg.trail.push({ ...fg.tip }); if (Math.random() < dt * 14) puff(fg.tip.x, fg.tip.y, rnd(-30, 30), rnd(-60, -10), 'flake', rnd(1.5, 3), rnd(0.4, 0.8), '#3a3f48'); scribble(); }
      else { if (Math.random() < dt * 20) puff(fg.tip.x, fg.tip.y, rnd(-50, 50), rnd(-80, -20), 'chip', rnd(1, 2), rnd(0.3, 0.6), '#e8e0cc'); if (Math.random() < dt * 12) burst('highpass', 5000, 3000, 0.06, 0.06); if (fg.p > 0.22) fail('scratch'); }
      if (fg.p >= 1 && fg.result === 'ok') succeed();
    } else {
      fg.p = Math.min(1, fg.p + dt / 2.2);
      setRoar(0.3, 900);
      if (Math.random() < dt * 30) puff(170 + rnd(-14, 14), 50, rnd(-120, 120), rnd(-160, -40), 'chip', rnd(1.5, 3.5), rnd(0.4, 0.9), '#a89a8c');
      if (fg.result === 'shear' && fg.p >= 0.3) fail('shear');
      else if (fg.p >= 1 && fg.result === 'ok') succeed();
    }
  }
  let scribT = 0;
  function scribble() { scribT -= 1 / 60; if (scribT <= 0) { scribT = 0.09; burst('bandpass', rnd(1800, 2600), 1400, 0.08, 0.05, 0, 2); } }

  // ---------- 玩法一：金箔 ----------
  const ANVIL = { x: 160, y: 96 }, SHELF = { y: 150 };
  const LUMP_AT = { diamond: -250, ceramic: -160, gold: -70 };
  function lumpAt(x, y) { if (fg.stage !== 'build' || lvNow().kind !== 'hammer') return null; for (const k of M.LUMPS) if (Math.hypot(x - LUMP_AT[k], y - (SHELF.y - 22)) < 44) return k; return null; }
  function drawLump(k, x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (k === 'diamond') { ctx.fillStyle = '#bfe8ff'; ctx.beginPath(); ctx.moveTo(-26, -8); ctx.lineTo(-14, -26); ctx.lineTo(14, -26); ctx.lineTo(26, -8); ctx.lineTo(0, 24); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#7cb8de'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-26, -8); ctx.lineTo(26, -8); ctx.moveTo(-14, -26); ctx.lineTo(-6, -8); ctx.lineTo(0, 24); ctx.lineTo(6, -8); ctx.lineTo(14, -26); ctx.stroke(); ctx.fillStyle = `rgba(255,255,255,${0.6 + 0.4 * Math.sin(time * 5)})`; ctx.beginPath(); ctx.arc(-10, -16, 3, 0, 7); ctx.fill(); }
    if (k === 'ceramic') { ctx.fillStyle = '#f1ece2'; ctx.beginPath(); ctx.moveTo(-28, -18); ctx.quadraticCurveTo(0, -30, 28, -18); ctx.lineTo(22, 16); ctx.quadraticCurveTo(0, 24, -22, 16); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#4c79c8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-18, 0); ctx.quadraticCurveTo(0, -10, 18, 0); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 6, 5, 0, 7); ctx.stroke(); }
    if (k === 'gold') { const g = ctx.createLinearGradient(-26, -20, 26, 20); g.addColorStop(0, '#fff2a8'); g.addColorStop(0.45, '#f7c843'); g.addColorStop(1, '#b8811a'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-28, 14); ctx.lineTo(-18, -16); ctx.lineTo(20, -18); ctx.lineTo(28, 14); ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(-14, -12, 22, 4); }
    ctx.restore();
  }
  function drawHammerScene() {
    const lv = lvNow(), lk = fg.lump;
    // 架子
    ctx.fillStyle = '#5a3c28'; ctx.fillRect(-300, SHELF.y, 280, 12); ctx.fillStyle = '#3f2a1c'; ctx.fillRect(-290, SHELF.y + 12, 10, 40); ctx.fillRect(-40, SHELF.y + 12, 10, 40);
    for (const k of M.LUMPS) {
      if (k === lk) continue;
      const pick = fg.stage === 'build';
      drawLump(k, LUMP_AT[k], SHELF.y - 22, 1);
      if (pick) { ctx.strokeStyle = `rgba(255,224,138,${0.4 + 0.3 * Math.sin(time * 4 + LUMP_AT[k])})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(LUMP_AT[k], SHELF.y - 22, 38, 0, 7); ctx.stroke(); }
      if (!(narrow() && lang)) label(L(LUMP[k].name), LUMP_AT[k], SHELF.y + 26, { size: 12.5, color: '#fff3d6' });   // 窄螢幕的英文名字太長會疊在一起
    }
    // 鐵砧
    ctx.fillStyle = '#3b4250'; ctx.beginPath(); ctx.moveTo(70, ANVIL.y); ctx.lineTo(250, ANVIL.y); ctx.lineTo(276, ANVIL.y + 8); ctx.lineTo(232, ANVIL.y + 34); ctx.lineTo(210, ANVIL.y + 34); ctx.lineTo(214, 196); ctx.lineTo(106, 196); ctx.lineTo(110, ANVIL.y + 34); ctx.lineTo(90, ANVIL.y + 34); ctx.lineTo(40, ANVIL.y + 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5b6474'; ctx.fillRect(70, ANVIL.y, 180, 7);
    // 金子（或碎掉的東西）
    if (lk === 'gold' && !(fg.stage === 'fail' && fg.result === 'tear')) {
      const t = (M.GOLD_START - fg.Lg) / (M.GOLD_START - M.GOLD_GOAL), w = 56 + t * 230, h = Math.max(1.6, 26 * Math.pow(10, (fg.Lg - M.GOLD_START) / 1.6));
      const g = ctx.createLinearGradient(ANVIL.x - w / 2, 0, ANVIL.x + w / 2, 0); g.addColorStop(0, '#b8811a'); g.addColorStop(0.3, '#ffe27a'); g.addColorStop(0.55, '#fff6c8'); g.addColorStop(1, '#c99222');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(ANVIL.x, ANVIL.y - h / 2, w / 2, h / 2 + 1, 0, 0, 7); ctx.fill();
      if (fg.stage === 'ok') { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 4); ctx.fillStyle = '#fff'; for (const [x, y] of [[-80, -6], [20, -4], [90, -5]]) { ctx.beginPath(); ctx.arc(ANVIL.x + x, ANVIL.y + y, 2.5, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    } else if (lk === 'gold') {
      ctx.fillStyle = '#e9b93a'; for (const [x, w, r] of [[-90, 70, -0.2], [-10, 60, 0.15], [60, 70, -0.1]]) { ctx.save(); ctx.translate(ANVIL.x + x, ANVIL.y - 2); ctx.rotate(r); ctx.fillRect(-w / 2, -1.5, w, 3); ctx.restore(); }
    } else if (lk && fg.stage === 'build') drawLump(lk, ANVIL.x, ANVIL.y - 24);
    else if (lk && fg.stage === 'test') drawLump(lk, ANVIL.x, ANVIL.y - 24);
    // 槌子：舉越高敲越重
    if (lk && fg.stage !== 'ok') {
      const up = fg.power, ang = fg.swing > 0 ? mix(-1.05 * fg.swingFrom, 0.12, 1 - fg.swing) : -1.05 * up;
      ctx.save(); ctx.translate(300, ANVIL.y - 46); ctx.rotate(ang);
      ctx.fillStyle = '#8a5a34'; ctx.fillRect(-150, -6, 150, 12);
      ctx.fillStyle = '#4d5564'; rrect(-176, -30, 40, 60, 8); ctx.fill(); ctx.fillStyle = '#6b7484'; ctx.fillRect(-176, -30, 40, 10);
      ctx.restore();
      // 力氣表：綠色是現在敲了不會破的範圍
      if (lk === 'gold' && fg.stage === 'test') {
        // 窄螢幕：表從聲音按鈕下面一路拉到鐵砧旁邊，「力氣」寫在表的左邊，表才不會太短
        const nar = narrow(), x = 290, y0 = nar ? wy(62) : Math.max(-224, wy(70)), h = (nar ? 34 : -40) - y0, bw = Math.max(10, ly(5)), safe = M.safeMax(fg.Lg);
        ctx.fillStyle = 'rgba(7,14,28,.75)'; rrect(x - bw - 8, y0 - 8, 2 * bw + 16, h + 16, 10); ctx.fill();
        ctx.fillStyle = '#ff6b5a'; ctx.fillRect(x - bw, y0, 2 * bw, h * (1 - safe));
        ctx.fillStyle = '#5be28a'; ctx.fillRect(x - bw, y0 + h * (1 - safe), 2 * bw, h * safe);
        ctx.fillStyle = '#fff'; ctx.fillRect(x - bw - 6, y0 + h * (1 - up) - Math.max(2, ly(2)), 2 * bw + 12, Math.max(4, ly(4)));
        if (!nar) label(T('力氣', 'Power'), x, y0 + h + Math.max(20, ly(14)), { size: 12, color: '#ffe2a8' });
      }
    }
    // 原子放大鏡
    lens(-308, -228, -20, 92, T('🔍 原子放大鏡', '🔍 Atom magnifier'));
    ctx.save(); ctx.beginPath(); ctx.roundRect(-304, -224, 280, 312, 20); ctx.clip();
    const cx = -164, cy = -60, k = lk || 'gold', broken = fg.stage === 'fail' && (fg.result === 'diamond' || fg.result === 'ceramic');
    if (!lk) label(T('先選一塊材料', 'Pick a material first'), cx, cy, { size: 14, color: '#c6d3e0' });
    else if (k === 'gold') {
      for (let i = 0; i < 50; i++) { const ex = cx - 120 + ((i * 53 + time * 40 * (i % 2 ? 1 : -1)) % 240 + 240) % 240, ey = cy - 100 + ((i * 37) % 200); ctx.fillStyle = 'rgba(120,200,255,.55)'; ctx.beginPath(); ctx.arc(ex, ey, 2.4, 0, 7); ctx.fill(); }
      for (let r = 0; r < 4; r++) { const o = (fg.goldOff?.[r] || 0); for (let c = 0; c < 6; c++) atom(cx - 100 + c * 40 + o + (r % 2) * 20, cy - 66 + r * 44, 16, '#e9b93a', '#fff6c8'); }
      label(T('🌊 電子大海', '🌊 Sea of electrons'), cx, cy + 128, { size: 12.5, color: '#9fd8ff' });
    } else {
      const col = k === 'diamond' ? '#9fd8ff' : '#e9e0cf';
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
        const x = cx - 96 + c * 48 + (r % 2) * 18, y = cy - 66 + r * 44, bx = broken ? (c - 2) * 10 * fg.endT * 4 : 0, by = broken ? (r - 1.5) * 8 * fg.endT * 4 : 0;
        if (c < 4) { ctx.strokeStyle = broken && (c + r) % 2 ? 'rgba(255,120,100,.7)' : '#f4c26f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + bx, y + by); ctx.lineTo(x + 48 + bx, y + by); ctx.stroke(); }
        if (r < 3) { ctx.strokeStyle = '#f4c26f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + bx, y + by); ctx.lineTo(x + (r % 2 ? -18 : 18) + bx, y + 44 + by); ctx.stroke(); }
      }
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const bx = broken ? (c - 2) * 10 * fg.endT * 4 : 0, by = broken ? (r - 1.5) * 8 * fg.endT * 4 : 0; atom(cx - 96 + c * 48 + (r % 2) * 18 + bx, cy - 66 + r * 44 + by, 14, k === 'diamond' ? '#4b5363' : col, '#ffffff'); }
      label(k === 'diamond' ? T('碳原子牽得死死的', 'Carbon atoms locked tight') : T('原子不會滑', 'Atoms cannot slide'), cx, cy + 128, { size: 12.5, color: '#ffe2a8' });
    }
    ctx.restore();
    // 厚度
    if (lk === 'gold') {
      const um = M.microns(fg.Lg), txt = um >= 1000 ? T('1 公釐', '1 mm') : um >= 1 ? T(`${fmt(um, um < 10 ? 1 : 0)} 微米`, `${fmt(um, um < 10 ? 1 : 0)} µm`) : T(`${fmt(um, 2)} 微米`, `${fmt(um, 2)} µm`);
      const nar = cw < 420;
      label(nar ? T(`厚度：${txt}`, `${txt} thick`) : T(`厚度：${txt}`, `Thickness: ${txt}`), nar ? 123 : ANVIL.x - 10, -40, { size: nar ? 14 : 16, color: '#ffe27a' });
      const k2 = M.thinnerThanPaper(fg.Lg);
      label(k2 >= 1.05 ? T(`比紙薄 ${fmt(k2)} 倍`, nar ? `${fmt(k2)}× thinner` : `${fmt(k2)}× thinner than paper`) : T('比一張紙還厚', nar ? 'Thicker than paper' : 'Thicker than a sheet of paper'), nar ? 123 : ANVIL.x - 10, -40 + Math.max(22, ly(22)), { size: 13, color: '#fff3d6' });
    } else if (fg.stage === 'build') label(T('👈 選一塊放上鐵砧', '👈 Put one on the anvil'), ANVIL.x, 10, { size: 14, color: '#ffe2a8' });
  }
  function pickLump(k) {
    if (fg.stage !== 'build' || lvNow().kind !== 'hammer' || !LUMP[k]) return;
    ac(); fg.lump = k; fg.Lg = M.GOLD_START; fg.power = 0; fg.stage = 'test'; fg.goldOff = [0, 0, 0, 0]; pop(500, 0.12); tone('square', 160, 120, 0.08, 0.08);
    renderPanel();
  }
  function strike() {
    const pw = fg.power; fg.power = 0; fg.swing = 1; fg.swingFrom = pw;
    if (pw < 0.06) { pop(300, 0.05); return; }
    const r = M.hammer(fg.lump, fg.Lg, pw);
    tone('square', 900, 400, 0.05, 0.16 * (0.4 + pw)); burst('bandpass', 2600, 1200, 0.18, 0.25 * (0.3 + pw), 0, 3); tone('triangle', 1760, 1700, 0.5, 0.05 * (0.4 + pw));
    if (!reduce) shake = 0.12 + 0.2 * pw;
    for (let i = 0; i < 8; i++) puff(ANVIL.x + rnd(-30, 30), ANVIL.y - 8, rnd(-160, 160), rnd(-160, -40), 'spark', rnd(1.2, 2.6), rnd(0.2, 0.5));
    if (r.result === 'shatter') { crash(); shatter(ANVIL.x, ANVIL.y - 24, 34, fg.lump === 'diamond' ? 'rgba(190,232,255,.95)' : 'rgba(241,236,226,.95)', 'shard', 1.2); fail(fg.lump); return; }
    if (r.result === 'tear') { burst('highpass', 3000, 900, 0.5, 0.3); shatter(ANVIL.x, ANVIL.y - 6, 18, '#f2c84a', 'chip', 0.6); fail('tear'); return; }
    fg.Lg = r.L; fg.goldOff = fg.goldOff.map((o, i) => o + (i % 2 ? 1 : -1) * 12 * pw);
    if (r.result === 'ok') succeed();
    updateForge(true);
  }
  function stepHammer(dt) {
    if (fg.swing > 0) fg.swing = Math.max(0, fg.swing - dt * 7);
    fg.goldOff = (fg.goldOff || [0, 0, 0, 0]).map((o) => (o > 40 ? o - 40 : o < -40 ? o + 40 : o));
    if (fg.stage !== 'test' || fg.lump == null) return;
    if (fg.holding) { fg.power = Math.min(1, fg.power + dt / 1.4); }
    if (!fg.holding && fg.wasHolding) strike();
    fg.wasHolding = fg.holding;
  }

  // ---------- 玩法一：擋風玻璃 ----------
  const SLAB = { x0: -290, x1: -60, y0: -186, h: 52, gap: 10 };
  const narrow = () => cw < 420;
  const slabX0 = () => (narrow() ? -236 : SLAB.x0);   // 窄螢幕：板子往右縮，左邊留一欄寫「外面／中間／裡面」
  const slabY = (i) => SLAB.y0 + i * (SLAB.h + SLAB.gap);
  const SLING = { x: -170, y: 150 }, AIM = { x: 180, y: -70 };
  function slabAt(x, y) { if (lvNow().kind !== 'sandwich' || fg.stage !== 'build') return -1; for (let i = 0; i < 3; i++) if (x > slabX0() - 10 && x < SLAB.x1 + 10 && y > slabY(i) - 5 && y < slabY(i) + SLAB.h + 5) return i; return -1; }
  function flipSlab(i) {
    if (i < 0 || fg.stage !== 'build') return;
    ac(); fg.layers[i] = fg.layers[i] === 'g' ? 'p' : 'g'; pop(fg.layers[i] === 'g' ? 900 : 520, 0.1);
    updateForge(true); renderPanel();
  }
  function drawSandwich() {
    lens(-308, -228, -40, 30, '');
    if (cw >= 420) label(T('🔍 擋風玻璃切開來看', '🔍 Windscreen cut open'), -174, -212, { size: 12.5, color: '#ffe2a8' });
    const x0s = slabX0(), nar = narrow();
    const names = nar ? [T('外面', 'Out'), T('中間', 'Mid'), T('裡面', 'In')] : [T('外面 🌧️', 'Outside 🌧️'), T('中間', 'Middle'), T('裡面 🧸', 'Inside 🧸')];
    for (let i = 0; i < 3; i++) {
      const y = slabY(i), g = fg.layers[i] === 'g';
      if (g) { const gr = ctx.createLinearGradient(0, y, 0, y + SLAB.h); gr.addColorStop(0, 'rgba(200,240,255,.95)'); gr.addColorStop(1, 'rgba(120,190,220,.9)'); ctx.fillStyle = gr; }
      else ctx.fillStyle = 'rgba(255,196,140,.88)';
      rrect(x0s, y, SLAB.x1 - x0s, SLAB.h, 8); ctx.fill();
      if (g) { ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0s + 14, y + 10); ctx.lineTo(x0s + 60, y + 10); ctx.stroke(); }
      else { ctx.strokeStyle = 'rgba(190,110,60,.5)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = x0s + 6; x < SLAB.x1 - 6; x += 6) ctx.lineTo(x, y + SLAB.h / 2 + Math.sin(x * 0.2 + time * 2) * 6); ctx.stroke(); }
      if (fg.stage === 'build') { ctx.strokeStyle = `rgba(255,224,138,${0.3 + 0.25 * Math.sin(time * 4 + i)})`; ctx.lineWidth = 2; rrect(x0s - 3, y - 3, SLAB.x1 - x0s + 6, SLAB.h + 6, 10); ctx.stroke(); }
      if (fg.keyCur && fg.cur === i && fg.stage === 'build') { ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 3; rrect(x0s - 6, y - 6, SLAB.x1 - x0s + 12, SLAB.h + 12, 12); ctx.stroke(); }
      label(`${g ? '🪟' : '🧴'} ${g ? T('玻璃', 'Glass') : nar ? T('塑膠膜', 'Film') : T('塑膠膜', 'Plastic film')}`, (x0s + SLAB.x1) / 2, y + SLAB.h / 2, { size: nar ? 13 : 14, color: g ? '#0b2a3a' : '#3a1d06', outline: 'rgba(255,255,255,.6)' });
      if (nar) label(names[i], (-300 + x0s) / 2, y + SLAB.h / 2, { size: 11.5, color: '#ffe2a8' });
      else label(names[i], SLAB.x1 + 2, y - 2, { size: 11.5, color: '#c6d3e0', align: 'right' });
    }
  }
  function drawCar() {
    const r = fg.result, done = fg.stage === 'ok' || fg.stage === 'fail', hitT = done ? fg.endT : 0;
    ctx.save(); ctx.translate(180, 40);
    // 車身
    ctx.fillStyle = '#d8443a'; ctx.beginPath(); ctx.moveTo(-140, 40); ctx.quadraticCurveTo(-150, -10, -110, -30); ctx.lineTo(-96, -160); ctx.quadraticCurveTo(0, -178, 96, -160); ctx.lineTo(110, -30); ctx.quadraticCurveTo(150, -10, 140, 40); ctx.lineTo(140, 92); ctx.lineTo(-140, 92); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b3322b'; ctx.fillRect(-140, 60, 280, 32);
    ctx.fillStyle = '#ffe9a8'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 96, 24, 26, 15, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#23272f'; ctx.fillRect(-60, 30, 120, 26); ctx.fillStyle = '#ffd34d'; ctx.fillRect(-30, 64, 60, 18);
    ctx.fillStyle = '#23272f'; for (const d of [-1, 1]) ctx.fillRect(d * 120 - 18, 92, 36, 26);
    // 擋風玻璃
    const bulge = r === 'soft' ? Math.min(1, hitT * 4) * 14 : 0;
    ctx.save(); ctx.beginPath(); ctx.moveTo(-98, -34); ctx.lineTo(-84, -148); ctx.quadraticCurveTo(0, -162, 84, -148); ctx.lineTo(98, -34); ctx.quadraticCurveTo(0, -26 + bulge, -98, -34); ctx.closePath();
    const gone = r === 'shards' && hitT > 0.05;
    ctx.fillStyle = gone ? 'rgba(30,34,44,.9)' : r === 'smudge' && done ? 'rgba(220,225,230,.92)' : r === 'soft' && done ? 'rgba(255,200,150,.8)' : 'rgba(170,220,245,.85)';
    ctx.fill(); ctx.clip();
    // 駕駛：一隻小熊
    ctx.fillStyle = '#9a6a42'; ctx.beginPath(); ctx.arc(-34, -60, 24, 0, 7); ctx.fill(); for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(-34 + d * 18, -80, 8, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#1b2530'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(-34 + d * 8, -64, 3, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#e8c9a0'; ctx.beginPath(); ctx.ellipse(-34, -52, 9, 6, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#1b2530'; ctx.lineWidth = 2; ctx.beginPath();
    if (done && r !== 'ok') ctx.arc(-34, -44, 5, Math.PI * 1.1, Math.PI * 1.9); else ctx.arc(-34, -52, 5, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.strokeStyle = '#2b2f3a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(30, -40, 22, Math.PI, 0); ctx.stroke();
    if (!gone) { ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-70, -140); ctx.lineTo(-40, -60); ctx.stroke(); }
    if (r === 'smudge' && done) { ctx.strokeStyle = 'rgba(160,160,170,.8)'; ctx.lineWidth = 2; for (let i = 0; i < 26; i++) { const x = -90 + (i * 37) % 180, y = -150 + (i * 53) % 110; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30, y + 8); ctx.stroke(); } }
    if (r === 'ok' && done) {
      const k = Math.min(1, hitT * 3), cx0 = AIM.x - 180, cy0 = AIM.y - 40;
      ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1.6;
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + 0.2; ctx.beginPath(); ctx.moveTo(cx0, cy0); let x = cx0, y = cy0; for (let s = 1; s <= 4; s++) { x = cx0 + Math.cos(a + Math.sin(s * 3 + i) * 0.15) * s * 22 * k; y = cy0 + Math.sin(a + Math.sin(s * 3 + i) * 0.15) * s * 22 * k; ctx.lineTo(x, y); } ctx.stroke(); }
      for (const rr of [16, 34, 56]) { ctx.beginPath(); ctx.arc(cx0, cy0, rr * k, 0, 7); ctx.stroke(); }
    }
    ctx.restore();
    ctx.strokeStyle = '#a3362e'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-98, -34); ctx.lineTo(-84, -148); ctx.quadraticCurveTo(0, -162, 84, -148); ctx.lineTo(98, -34); ctx.stroke();
    ctx.restore();
    // 彈弓和石頭
    const st = fg.stone, pull = fg.pull;
    ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(SLING.x, SLING.y + 56); ctx.lineTo(SLING.x, SLING.y + 10); ctx.lineTo(SLING.x - 22, SLING.y - 22); ctx.moveTo(SLING.x, SLING.y + 10); ctx.lineTo(SLING.x + 22, SLING.y - 22); ctx.stroke();
    const rest = { x: SLING.x, y: SLING.y - 22 }, sp = pull ? { x: rest.x + pull.dx, y: rest.y + pull.dy } : rest;
    ctx.strokeStyle = '#3b2a20'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(SLING.x - 22, SLING.y - 22); ctx.lineTo(sp.x, sp.y); ctx.lineTo(SLING.x + 22, SLING.y - 22); ctx.stroke();
    if (pull) { ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(255,224,138,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.quadraticCurveTo((sp.x + AIM.x) / 2, Math.min(sp.y, AIM.y) - 120, AIM.x, AIM.y); ctx.stroke(); ctx.setLineDash([]); }
    const stoneXY = st ? st : fg.stage === 'build' ? sp : null;
    if (stoneXY) { ctx.fillStyle = '#7a7268'; ctx.beginPath(); ctx.ellipse(stoneXY.x, stoneXY.y, 15 * (st ? st.s : 1), 12 * (st ? st.s : 1), 0.3, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.arc(stoneXY.x - 3, stoneXY.y - 3, 3, 0, 7); ctx.fill(); }
    if (fg.stage === 'build' && !pull && !fg.demo) {
      const k = (time * 0.8) % 1; ctx.globalAlpha = Math.sin(k * Math.PI); ctx.font = '38px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', rest.x - 20 - k * 40, rest.y + 30 + k * 30); ctx.globalAlpha = 1;
      label(T('拉彈弓，射石頭！', 'Pull the slingshot!'), SLING.x + 10, narrow() ? Math.min(SLING.y + 76, 66) : SLING.y + 76, { size: 13, color: '#ffe2a8' });   // 窄螢幕放在彈弓上面，免得壓到「示意圖」
    }
  }
  function fire(dx = -70, dy = 60) {
    if (fg.stage !== 'build' || fg.stone) return;
    ac(); fg.pull = null; fg.stage = 'test';
    fg.stone = { x: SLING.x + dx, y: SLING.y - 22 + dy, x0: SLING.x + dx, y0: SLING.y - 22 + dy, t: 0, s: 1 };
    fg.result = M.sandwichTest(fg.layers);
    tone('sine', 300, 900, 0.2, 0.12); burst('bandpass', 800, 2400, 0.25, 0.12, 0, 2);
    renderPanel();
  }
  function stepCar(dt) {
    const st = fg.stone; if (!st || fg.stage !== 'test') return;
    st.t = Math.min(1, st.t + dt / 0.6);
    const u = st.t, mx = (st.x0 + AIM.x) / 2, my = Math.min(st.y0, AIM.y) - 140;
    st.x = (1 - u) * (1 - u) * st.x0 + 2 * u * (1 - u) * mx + u * u * AIM.x; st.y = (1 - u) * (1 - u) * st.y0 + 2 * u * (1 - u) * my + u * u * AIM.y; st.s = 1 - u * 0.4;
    if (u >= 1) {
      fg.stone = null; const r = fg.result;
      if (r === 'ok') { tone('square', 1500, 700, 0.08, 0.14); burst('highpass', 3400, 1800, 0.25, 0.22); if (!reduce) shake = 0.15; succeed(); }
      else if (r === 'shards') { crash(); shatter(AIM.x, AIM.y, 46, 'rgba(190,232,255,.95)', 'shard', 1.3); if (!reduce) shake = 0.45; boom(0.35); fail('shards'); }
      else if (r === 'soft') { tone('sine', 140, 60, 0.4, 0.3); burst('lowpass', 500, 90, 0.4, 0.3); fail('soft'); }
      else { burst('highpass', 5000, 2500, 0.4, 0.15); tone('sine', 700, 500, 0.2, 0.06); fail('smudge'); }
    }
  }

  // ---------- 玩法一：流程 ----------
  function resetLevel() {
    const lv = lvNow();
    Object.assign(fg, { stage: 'build', p: 0, holding: false, wasHolding: false, paint: null, result: null, gap: -1, lump: null, Lg: M.GOLD_START, power: 0, swing: 0, stone: null, pull: null, dq: [], dqT: 0, endT: 0, offs: [], trail: [], tip: { x: 74, y: 120 }, drag: null, noteT: 0, goldOff: [0, 0, 0, 0] });
    if (lv.kind === 'carbon') { fg.links = M.startLinks(lv); fg.timeLeft = lv.time || 0; fg.cur = 0; }
    if (lv.kind === 'sandwich') { fg.layers = ['g', 'g', 'g']; fg.cur = 0; }
    parts.length = 0; stopRoar(); $('#float')?.replaceChildren();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || !M.LEVELS[i] || fg.stage === 'test') return;
    ac(); fg.lv = i; fg.tries = 1; fg.fails = 0; fg.showCard = null; fg.demo = false; resetLevel(); fg.stage = 'brief'; pop(560, 0.1); renderPanel();
  }
  function begin() {
    if (fg.stage !== 'brief') return;
    ac(); resetLevel(); tone('sine', 300, 700, 0.3, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  /** 寫字或鑽：開始測試（之後就不能改了）。 */
  function startTest() {
    const lv = lvNow();
    if (lv.kind !== 'carbon' || fg.stage !== 'build') return fg.stage === 'test';
    ac(); fg.stage = 'test'; fg.p = 0;
    if (lv.goal === 'cake') fg.result = M.pencilTest(fg.links);
    else { const d = M.drillTest(fg.links, lv); fg.result = d.result; fg.gap = d.gap; }
    renderPanel(); return true;
  }
  function setHold(on) {
    const lv = lvNow();
    if (on) {
      if (lv.kind === 'carbon' && !startTest()) return;
      if (lv.kind === 'hammer' && (fg.stage !== 'test' || !fg.lump)) return;
      ac();
    }
    fg.holding = on;
    if (!on) setRoar(0, 200, 0.2);
  }
  function succeed() {
    const lv = lvNow(); fg.stage = 'ok'; fg.holding = false; fg.endT = 0; stopRoar(); fg.fresh = null;
    confetti(lv.kind === 'carbon' ? 170 : lv.kind === 'hammer' ? ANVIL.x : AIM.x, -40); ding(); setTimeout(() => ding(), 240);
    floatText(lv.kind === 'carbon' && lv.goal === 'cake' ? T('寫出來了！', 'It writes!') : lv.kind === 'carbon' ? T('鑽穿了！', 'Drilled through!') : lv.kind === 'hammer' ? T('好薄！', 'So thin!') : T('沒有碎開！', 'Held together!'), 120, -120);
    if (!fg.demo) {
      const s = M.stars(fg.tries); if (!best[lv.id] || s > best[lv.id]) { best[lv.id] = s; save('kidsci-matforge-stars', best); }
      unlock({ pencil: 'pencil', drill: 'mohs', gold: 'gold', glass: 'windshield' }[lv.id]);
    }
    renderPanel();
  }
  function fail(r) {
    fg.stage = 'fail'; fg.result = r; fg.holding = false; fg.endT = 0; stopRoar(); fg.fresh = null;
    if (!fg.demo) { fg.fails++; unlock('flask'); }
    if (r === 'scratch') { burst('highpass', 2000, 600, 0.5, 0.25); for (let i = 0; i < 14; i++) puff(150 + rnd(-40, 60), 96, rnd(-120, 120), rnd(-160, -40), 'chip', rnd(2, 5), rnd(0.6, 1.2), '#f3ecdc'); }
    if (r === 'shear') { tone('square', 300, 80, 0.3, 0.2); burst('highpass', 2200, 600, 0.3, 0.3); for (let i = 0; i < 30; i++) puff(170, 50, rnd(-140, 140), rnd(-200, -40), 'flake', rnd(2, 4), rnd(0.8, 1.6), '#2f343c'); if (!reduce) shake = 0.3; }
    if (r === 'time') sad();
    if (r !== 'time' && r !== 'shear') setTimeout(sad, 260); else if (r === 'shear') setTimeout(sad, 300);
    renderPanel();
  }
  function retry() { if (fg.stage === 'test') return; fg.tries++; fg.demo = false; resetLevel(); pop(600, 0.08); renderPanel(); }
  function demo() {
    if (fg.stage === 'test') return;
    ac(); resetLevel(); fg.demo = true;
    const lv = lvNow();
    if (lv.kind === 'carbon') { const want = lv.goal === 'castle'; fg.dq = fg.links.map((v, i) => (v !== want ? i : -1)).filter((i) => i >= 0); }
    if (lv.kind === 'hammer') fg.dq = ['pick'];
    if (lv.kind === 'sandwich') fg.dq = [1, 'fire'];
    fg.dqT = 0.5; renderPanel();
  }
  function stepDemo(dt) {
    if (!fg.demo) return;
    const lv = lvNow();
    fg.dqT -= dt; if (fg.dqT > 0) return;
    if (fg.dq.length) {
      const a = fg.dq.shift();
      if (lv.kind === 'carbon') { setSlot(a, lv.goal === 'castle'); fg.dqT = 0.1; if (!fg.dq.length) fg.dqT = 0.6; }
      else if (a === 'pick') { pickLump('gold'); fg.dqT = 0.5; }
      else if (a === 'fire') fire();
      else { flipSlab(a); fg.dqT = 0.7; }
      return;
    }
    if (lv.kind === 'carbon' && (fg.stage === 'build' || fg.stage === 'test')) setHold(true);
    if (lv.kind === 'hammer' && fg.stage === 'test') {
      if (!fg.holding && fg.swing <= 0) { fg.dqT = 0.35; fg.holding = true; }
      else if (fg.holding && fg.power >= M.safeMax(fg.Lg) * 0.8) { fg.power = Math.min(fg.power, M.safeMax(fg.Lg) * 0.9); fg.holding = false; }
    }
  }
  function stepForge(dt) {
    stepParts(dt);
    fg.noteT = Math.max(0, fg.noteT - dt);
    if (fg.stage === 'ok' || fg.stage === 'fail') fg.endT += dt;
    stepDemo(dt);
    const lv = lvNow();
    if (lv.kind === 'carbon') stepCarbon(dt);
    if (lv.kind === 'hammer') stepHammer(dt);
    if (lv.kind === 'sandwich') stepCar(dt);
    updateForge();
  }
  function drawForge() {
    workshop();
    const lv = lvNow();
    if (lv.kind === 'carbon') { drawLattice(); lv.goal === 'cake' ? drawPencilSide() : drawDrillSide(); }
    if (lv.kind === 'hammer') drawHammerScene();
    if (lv.kind === 'sandwich') { drawSandwich(); drawCar(); }
    drawParts();
    const top = Math.max(0, sy(-250));
    // 關卡標題：靠右放，不要碰到左邊放大鏡的框；太窄就只寫「第 N 關」，還是太擠就不畫（下面的關卡按鈕也看得到）
    const lensR = sx(lv.kind === 'carbon' ? 18 : lv.kind === 'hammer' ? -20 : -40) + 8, right = cw - 62, tsz = cw < 420 ? 13.5 : 15;
    ctx.font = `700 ${tsz}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    const full = `${LV[lv.id].ico} ${T(`第 ${fg.lv + 1} 關：`, `Level ${fg.lv + 1}: `)}${L(LV[lv.id].name)}`, short = `${LV[lv.id].ico} ${T(`第 ${fg.lv + 1} 關`, `Level ${fg.lv + 1}`)}`;
    const ttl = right - ctx.measureText(full).width > lensR ? full : right - ctx.measureText(short).width > lensR ? short : '';
    if (ttl) label(ttl, wx(right), wy(top + 18), { size: tsz, align: 'right' });
    if (fg.stage === 'brief') {
      screen(); ctx.fillStyle = 'rgba(8,14,28,.62)'; ctx.fillRect(0, 0, cw, ch); world();
      ctx.fillStyle = '#f6efe2'; rrect(-210, -110, 420, 210, 22); ctx.fill();
      ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 5; rrect(-210, -110, 420, 210, 22); ctx.stroke();
      ctx.font = '64px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(LV[lv.id].ico, 0, -50 + Math.sin(time * 3) * 4);
      label(T(`任務：${L(LV[lv.id].name)}`, `Job: ${L(LV[lv.id].name)}`), 0, 14, { size: cw < 420 ? 17 : 21, color: '#2a1206', outline: 'rgba(255,255,255,.9)' });
      label(L(LV[lv.id].need), 0, 14 + Math.max(36, ly(24)), { size: cw < 420 ? 12 : 14, color: '#7a3b12', outline: 'rgba(255,255,255,.9)' });
    }
  }

  // ---------- 玩法二：慢遊行偵探 ----------
  const P = () => det.pitch, G = () => det.glass, I = () => det.ice;
  function selectCase(id) { if (!CASE[id] || det.cs === id) return; ac(); det.cs = id; det.held = false; det.holdT = 0; parts.length = 0; pop(560, 0.1); renderPanel(); }
  function resetCase(id = det.cs) {
    if (id === 'pitch') Object.assign(det.pitch, { stage: 'guess', guess: null, t: M.PITCH_OPEN, photos: [], missed: [], cool: 0, flash: 0, smashed: 0, falls: [], noteT: 0 });
    if (id === 'glass') Object.assign(det.glass, { stage: 'guess', guess: null, e: 0, spin: 0, panes: [1, -1, -1], flips: 0 });
    if (id === 'ice') Object.assign(det.ice, { stage: 'guess', guess: null, thick: 20, t: 0, noteT: 0 });
    det.held = false; det.holdT = 0; parts.length = 0; renderPanel();
  }
  function guessCase(v) {
    const c = det[det.cs]; if (c.stage !== 'guess') return;
    ac(); c.guess = v; pop(640, 0.1);
    c.stage = det.cs === 'pitch' ? 'hit' : det.cs === 'glass' ? 'ff' : 'run';
    renderPanel();
  }
  function solve(id) {
    const c = det[id]; c.stage = 'done'; det.held = false; stopRoar();
    if (!solved[id]) { solved[id] = true; save('kidsci-matforge-cases', solved); }
    fg.fresh = null; unlock({ pitch: 'pitch', glass: 'glass', ice: 'glacier' }[id]);
    ding(); setTimeout(() => ding(), 240); confetti(0, -60);
    if (CASES.every((k) => solved[k])) setTimeout(() => boom(0.25), 300);
    renderPanel();
  }
  // 瀝青
  function smash() {
    const p = P(); if (p.stage !== 'hit' || p.smashed) return;
    ac(); p.smashed = 1; crash(); shatter(0, 120, 30, '#1d1a18', 'chip', 0.9); if (!reduce) shake = 0.2;
    renderPanel();
  }
  function startPitch() { const p = P(); if (p.stage !== 'hit' || !p.smashed) return; ac(); p.stage = 'run'; p.t = M.PITCH_OPEN; tone('sine', 300, 600, 0.3, 0.1); renderPanel(); }
  function snapPhoto() {
    const p = P(); if (p.stage !== 'run' || p.cool > 0) return;
    ac(); p.cool = 0.9; p.flash = 1; tone('square', 2400, 1800, 0.04, 0.08); burst('highpass', 6000, 3000, 0.08, 0.1);
    const r = M.snap(p.t);
    if (r >= 0 && !p.photos.includes(r)) {
      p.photos.push(r); ding(); confetti(0, 40); floatText(T('📸 拍到了！', '📸 Got it!'), 0, -40);
      p.note = 'got'; p.noteT = 2.4;
      if (p.photos.length >= M.NEED_PHOTOS) setTimeout(() => { if (p.stage === 'run') solve('pitch'); }, 700);
    } else if (r === -2) { p.note = 'outage'; p.noteT = 3; }
    else { p.note = M.growing(p.t) < M.DROPS.length && M.DROPS[M.growing(p.t)] - p.t < 1.5 ? 'soon' : 'early'; p.noteT = 2.2; }
    renderPanel();
  }
  function stepPitch(dt) {
    const p = P(); p.cool = Math.max(0, p.cool - dt); p.flash = Math.max(0, p.flash - dt * 3); p.noteT = Math.max(0, p.noteT - dt);
    for (const f of p.falls) f.y += (f.v += 900 * dt) * dt;
    p.falls = p.falls.filter((f) => f.y < 130);
    if (p.stage !== 'run') return;
    const before = p.t;
    p.t = Math.min(M.PITCH_NOW, p.t + M.ffSpeed(det.held ? det.holdT : 0) * dt);
    M.DROPS.forEach((d, i) => {
      if (before < d && p.t >= d) { p.falls.push({ y: -6, v: 0 }); pop(220, 0.1); if (i === M.OUTAGE) { p.note = 'outage'; p.noteT = 3.2; tone('sawtooth', 120, 60, 0.4, 0.06); } }
      if (before < d + M.SNAP_AFTER && p.t >= d + M.SNAP_AFTER && !p.photos.includes(i) && i !== M.OUTAGE) { p.missed.push(i); p.note = 'missed'; p.noteT = 2.6; floatText(T('錯過了！', 'Missed it!'), 0, 0); sad(); }
    });
    if (p.t >= M.PITCH_NOW && p.photos.length < M.NEED_PHOTOS) { p.stage = 'end'; det.held = false; sad(); renderPanel(); }
  }
  function drawPitch() {
    const p = P(), lit = 0.5 + 0.5 * Math.sin(p.t * Math.PI * 2 * 1.0);
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#1b2a44'); g.addColorStop(1, '#2d2a3a'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 窗戶：快轉的時候白天黑夜一直換
    const ff = p.stage === 'run' && det.held;
    ctx.fillStyle = ff ? `rgb(${mix(20, 140, lit)},${mix(30, 190, lit)},${mix(70, 240, lit)})` : '#3a5a8a'; rrect(-300, -230, 120, 110, 10); ctx.fill();
    ctx.strokeStyle = '#d9c8a8'; ctx.lineWidth = 6; rrect(-300, -230, 120, 110, 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-240, -230); ctx.lineTo(-240, -120); ctx.moveTo(-300, -175); ctx.lineTo(-180, -175); ctx.stroke();
    // 桌子
    ctx.fillStyle = '#6b4730'; ctx.fillRect(-2000, 186, 4000, 300); ctx.fillStyle = '#835a3c'; ctx.fillRect(-2000, 182, 4000, 8);
    if (p.stage === 'guess' || p.stage === 'hit') {
      // 一塊瀝青和槌子
      if (!p.smashed) { ctx.fillStyle = '#1d1a18'; ctx.beginPath(); ctx.ellipse(0, 150, 90, 34, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.beginPath(); ctx.ellipse(-30, 138, 30, 8, -0.2, 0, 7); ctx.fill(); }
      else { ctx.fillStyle = '#1d1a18'; for (const [x, y, r] of [[-60, 168, 22], [-10, 172, 16], [40, 166, 26], [80, 174, 12], [-90, 176, 10]]) { ctx.beginPath(); ctx.moveTo(x - r, y + 8); ctx.lineTo(x - r * 0.3, y - r * 0.7); ctx.lineTo(x + r, y - r * 0.2); ctx.lineTo(x + r * 0.6, y + 8); ctx.fill(); } }
      label(p.smashed ? T('碎了！看起來像石頭一樣硬', 'Shattered! It seems as hard as rock') : T('🔨 一塊黑黑的瀝青', '🔨 A lump of black pitch'), 0, 92, { size: 15, color: '#ffe2a8' });
      if (p.stage === 'hit' && !p.smashed) { const k = (time * 0.9) % 1; ctx.globalAlpha = Math.sin(k * Math.PI); ctx.font = '44px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('👆', 30, 120 + k * 14); ctx.globalAlpha = 1; }
      drawParts(); return;
    }
    // 漏斗、玻璃罩、燒杯
    ctx.fillStyle = 'rgba(200,230,255,.10)'; rrect(-120, -236, 240, 404, 60); ctx.fill(); ctx.strokeStyle = 'rgba(200,230,255,.35)'; ctx.lineWidth = 3; rrect(-120, -236, 240, 404, 60); ctx.stroke();
    ctx.fillStyle = '#9aa3b2'; ctx.fillRect(-110, -100, 220, 10); ctx.fillRect(-100, -90, 8, 270); ctx.fillRect(92, -90, 8, 270);
    ctx.fillStyle = 'rgba(210,235,255,.35)'; ctx.beginPath(); ctx.moveTo(-80, -200); ctx.lineTo(80, -200); ctx.lineTo(10, -100); ctx.lineTo(10, -40); ctx.lineTo(-10, -40); ctx.lineTo(-10, -100); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1d1a18'; ctx.beginPath(); ctx.moveTo(-70, -186); ctx.lineTo(70, -186); ctx.lineTo(8, -100); ctx.lineTo(8, -40); ctx.lineTo(-8, -40); ctx.lineTo(-8, -100); ctx.closePath(); ctx.fill();
    // 正在長的那一滴
    const sz = M.dropSize(p.t), neck = Math.max(0, (sz - 0.7) / 0.3);
    const r = 6 + 16 * sz, cy = -40 + r * 0.6 + neck * 30;
    ctx.fillStyle = '#1d1a18'; ctx.beginPath(); ctx.moveTo(-8, -42); ctx.quadraticCurveTo(-8 + neck * 5, cy - r, -r * 0.9, cy - r * 0.2); ctx.arc(0, cy, r, Math.PI, 0, true); ctx.quadraticCurveTo(8 - neck * 5, cy - r, 8, -42); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(-r * 0.35, cy - r * 0.3, r * 0.25, 0, 7); ctx.fill();
    if (neck > 0.5 && p.stage === 'run') { ctx.strokeStyle = `rgba(255,224,138,${0.4 + 0.4 * Math.sin(time * 8)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, cy, r + 10, 0, 7); ctx.stroke(); }
    for (const f of p.falls) { ctx.fillStyle = '#1d1a18'; ctx.beginPath(); ctx.ellipse(0, f.y, 12, 16, 0, 0, 7); ctx.fill(); }
    // 燒杯和掉下來的滴
    ctx.fillStyle = 'rgba(210,235,255,.25)'; ctx.fillRect(-56, 80, 112, 100); ctx.strokeStyle = 'rgba(220,240,255,.7)'; ctx.lineWidth = 3; ctx.strokeRect(-56, 80, 112, 100);
    const fallen = M.growing(p.t) - p.falls.length;
    ctx.fillStyle = '#1d1a18'; for (let i = 0; i < fallen; i++) { ctx.beginPath(); ctx.ellipse(-36 + (i % 4) * 24, 168 - Math.floor(i / 4) * 16, 12, 9, 0, 0, 7); ctx.fill(); }
    // 攝影機
    ctx.save(); ctx.translate(-230, 40);
    ctx.strokeStyle = '#5b6474'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 20); ctx.lineTo(-24, 140); ctx.moveTo(0, 20); ctx.lineTo(24, 140); ctx.moveTo(0, 20); ctx.lineTo(0, 140); ctx.stroke();
    ctx.fillStyle = '#2c3240'; rrect(-36, -24, 72, 44, 8); ctx.fill(); ctx.fillStyle = '#4b5363'; ctx.beginPath(); ctx.arc(36, -2, 16, 0, 7); ctx.fill(); ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.arc(36, -2, 8, 0, 7); ctx.fill();
    const out = p.noteT > 0 && p.note === 'outage';
    ctx.fillStyle = out ? '#555' : `rgba(255,60,60,${0.5 + 0.5 * Math.sin(time * 5)})`; ctx.beginPath(); ctx.arc(-24, -14, 4, 0, 7); ctx.fill();
    ctx.restore();
    if (out) label(T('⚡ 停電了！', '⚡ Power cut!'), -230, -10, { size: 15, color: '#ffd34d' });
    // 年份和照片
    const yr = Math.floor(p.t), mo = Math.min(12, Math.floor((p.t - yr) * 12) + 1);
    const y0 = Math.max(-200, wy(Math.max(0, sy(-260)) + 72));
    label(T(`${yr} 年 ${mo} 月`, `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][mo - 1]} ${yr}`), 220, y0, { size: cw < 420 ? 20 : 24, color: '#fff3d6' });
    label(ff ? T(`⏩ 快轉 ×${fmt(M.ffSpeed(det.holdT) / M.SLOW, 0)}`, `⏩ Fast ×${fmt(M.ffSpeed(det.holdT) / M.SLOW, 0)}`) : T('▶ 慢慢看', '▶ Slow'), 220, y0 + ly(28), { size: 13, color: ff ? '#ffb27a' : '#9fd8ff' });
    label(T(`掉了 ${M.growing(p.t)} 滴`, `${M.growing(p.t)} drop${M.growing(p.t) === 1 ? '' : 's'} fallen`), 220, y0 + ly(48), { size: 13, color: '#e6f2ff' });
    for (let i = 0; i < M.NEED_PHOTOS; i++) {
      const x = 170 + i * 50, y = Math.max(20, y0 + ly(48) + Math.max(44, ly(40))), got = p.photos[i];
      ctx.fillStyle = got !== undefined ? '#f6efe2' : 'rgba(255,255,255,.12)'; rrect(x - 20, y - 26, 40, 52, 4); ctx.fill();
      if (got !== undefined) { ctx.fillStyle = '#1d1a18'; ctx.beginPath(); ctx.ellipse(x, y - 2, 7, 10, 0, 0, 7); ctx.fill(); label(String(Math.floor(M.DROPS[got])), x, y + 32, { size: 11, color: '#fff3d6' }); }
      else label('📷', x, y, { size: 16 });
    }
    if (p.flash > 0) { screen(); ctx.fillStyle = `rgba(255,255,255,${p.flash * 0.8})`; ctx.fillRect(0, 0, cw, ch); world(); }
    drawParts();
  }
  // 老教堂的玻璃
  const glassYears = (e) => Math.pow(10, e);
  function stepGlass(dt) {
    const g = G();
    if (g.stage === 'ff' && det.held) { g.e = Math.min(9, g.e + dt * 1.25); if (g.e >= 9) { g.stage = 'verdict'; det.held = false; tone('sine', 600, 900, 0.3, 0.1); renderPanel(); } }
    if (g.stage === 'make' && g.spin < 1 && det.held) { g.spin = Math.min(1, g.spin + dt / 2.2); setRoar(0.12, 500); if (g.spin >= 1) { stopRoar(); ding(); g.panes = [1, -1, -1].sort(() => Math.random() - 0.5); if (g.panes.every((v) => v === 1)) g.panes[0] = -1; renderPanel(); } }
    if (!det.held) setRoar(0, 200, 0.2);
  }
  function flipPane(i) {
    const g = G(); if (g.stage !== 'make' || g.spin < 1 || !g.panes[i]) return;
    ac(); g.panes[i] *= -1; g.flips++; pop(g.panes[i] === 1 ? 760 : 460, 0.1);
    if (g.panes.every((v) => v === 1)) setTimeout(() => { if (g.stage === 'make') solve('glass'); }, 400);
    renderPanel();
  }
  const PANE_X = [-150, 0, 150];
  function paneAt(x, y) { if (G().stage !== 'make' || G().spin < 1) return -1; for (let i = 0; i < 3; i++) if (Math.abs(x - PANE_X[i]) < 60 && y > 30 && y < 200) return i; return -1; }
  function drawGlass() {
    const g = G();
    screen(); const bg = ctx.createLinearGradient(0, 0, 0, ch); bg.addColorStop(0, '#2a2342'); bg.addColorStop(1, '#433148'); ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch); world();
    if (g.stage === 'make' || (g.stage === 'done' && g.spin >= 1)) {
      // 玻璃工坊：轉一顆熱玻璃，變成圓盤，再切成窗玻璃
      ctx.fillStyle = '#6b4730'; ctx.fillRect(-2000, 200, 4000, 300);
      if (g.spin < 1 || g.stage === 'make') {
        const s = g.spin, rr = 26 + 120 * ease(s), ry = mix(26, 16, s), spinA = time * (det.held ? 14 : 1);
        ctx.strokeStyle = '#8a8f99'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-300, -110); ctx.lineTo(-rr * 0.2, -110); ctx.stroke();
        const glow = ctx.createRadialGradient(0, -110, 4, 0, -110, rr); glow.addColorStop(0, s < 1 ? '#fff1b0' : 'rgba(200,240,255,.9)'); glow.addColorStop(0.6, s < 1 ? '#ff9a3d' : 'rgba(150,210,235,.85)'); glow.addColorStop(1, s < 1 ? 'rgba(220,70,30,.8)' : 'rgba(120,190,220,.8)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.ellipse(0, -110, rr, ry + rr * 0.15, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { const a = spinA + k * 1.57; ctx.beginPath(); ctx.ellipse(0, -110, rr * 0.7, (ry + rr * 0.15) * 0.7, 0, a, a + 0.9); ctx.stroke(); }
        label(s < 1 ? T('🌀 按住轉，把熱玻璃甩成圓盤', '🌀 Hold to spin the hot glass into a disc') : T('轉好了！切下來的玻璃一邊厚一邊薄', 'Done! Each cut pane is thick on one side'), 0, -210, { size: 14, color: '#ffe2a8' });
      }
      if (g.spin >= 1) {
        for (let i = 0; i < 3; i++) {
          const x = PANE_X[i], down = g.panes[i] === 1;
          ctx.fillStyle = '#5a3c28'; ctx.fillRect(x - 56, 40, 112, 150);
          ctx.fillStyle = 'rgba(160,215,240,.85)'; ctx.beginPath();
          if (down) { ctx.moveTo(x - 6, 50); ctx.lineTo(x + 6, 50); ctx.lineTo(x + 20, 180); ctx.lineTo(x - 20, 180); } else { ctx.moveTo(x - 20, 50); ctx.lineTo(x + 20, 50); ctx.lineTo(x + 6, 180); ctx.lineTo(x - 6, 180); }
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.stroke();
          label(down ? T('✅ 厚的在下面', '✅ Thick side down') : T('🔄 點我翻過來', '🔄 Tap to flip'), x, 214, { size: 12.5, color: down ? '#9dffbf' : '#ffe2a8' });
        }
        label(T('側面看：玻璃有厚有薄', 'Side view: thick and thin edges'), 0, 18, { size: 13, color: '#c6d3e0' });
      }
      drawParts(); return;
    }
    // 老教堂的尖頂窗
    const W = 120, top = -230, bot = 170;
    ctx.fillStyle = '#5b5560'; ctx.beginPath(); ctx.moveTo(-W - 26, bot + 24); ctx.lineTo(-W - 26, top + 100); ctx.quadraticCurveTo(-W - 26, top - 30, 0, top - 40); ctx.quadraticCurveTo(W + 26, top - 30, W + 26, top + 100); ctx.lineTo(W + 26, bot + 24); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.moveTo(-W, bot); ctx.lineTo(-W, top + 100); ctx.quadraticCurveTo(-W, top - 14, 0, top - 22); ctx.quadraticCurveTo(W, top - 14, W, top + 100); ctx.lineTo(W, bot); ctx.closePath(); ctx.clip();
    const cols = ['#d9473a', '#3a6fd9', '#f2c443', '#3aa56b', '#9a4fd0', '#e3853a'];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { ctx.fillStyle = cols[(r * 3 + c * 2) % cols.length]; ctx.globalAlpha = 0.85; ctx.fillRect(-W + c * 60, top - 30 + r * 52, 60, 52); }
    ctx.globalAlpha = 1; ctx.strokeStyle = '#2b2730'; ctx.lineWidth = 5; for (let r = 0; r <= 8; r++) { ctx.beginPath(); ctx.moveTo(-W, top - 30 + r * 52); ctx.lineTo(W, top - 30 + r * 52); ctx.stroke(); } for (let c = 0; c <= 4; c++) { ctx.beginPath(); ctx.moveTo(-W + c * 60, top - 40); ctx.lineTo(-W + c * 60, bot); ctx.stroke(); }
    ctx.restore();
    // 放大鏡：最下面那一格的底部
    const mx = 220, my = 90, R = 86;
    ctx.strokeStyle = 'rgba(244,194,111,.6)'; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(60, 160); ctx.lineTo(mx - R * 0.7, my + R * 0.5); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#0b1a2e'; ctx.beginPath(); ctx.arc(mx, my, R, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(mx, my, R - 4, 0, 7); ctx.clip();
    ctx.fillStyle = 'rgba(120,180,230,.85)'; ctx.beginPath(); ctx.moveTo(mx - 20, my - R); ctx.lineTo(mx + 20, my - R); ctx.lineTo(mx + 34, my + 40); ctx.lineTo(mx - 34, my + 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2b2730'; ctx.fillRect(mx - R, my + 40, R * 2, 60);
    ctx.restore();
    ctx.strokeStyle = '#f4c26f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(mx, my, R, 0, 7); ctx.stroke();
    label(T('下面比較厚！', 'Thicker at the bottom!'), mx, my - R - 14, { size: 13, color: '#ffe2a8' });
    // 時間
    const yrs = glassYears(g.e);
    const txt = g.e <= 0.01 ? T(`${M.GLASS_YEAR} 年裝好的窗戶`, `A window made in ${M.GLASS_YEAR}`) : yrs < 1e4 ? T(`過了 ${fmt(yrs)} 年`, `${fmt(yrs)} years later`) : yrs < 1e8 ? T(`過了 ${fmt(yrs / 1e4)} 萬年`, `${fmt(yrs / 1e6, 1)} million years later`) : T(`過了 ${fmt(yrs / 1e8, 1)} 億年`, `${fmt(yrs / 1e9, 2)} billion years later`);
    // 窄螢幕：時間和流了多少放在案件標題下面、置中，不要擠在左上角
    const gnar = narrow(), gy = gnar ? wy(Math.max(0, sy(-260)) + 46) : -200, gx = gnar ? 0 : -200;
    label(txt, gx, gy, { size: gnar ? 15 : 18, color: '#fff3d6' });
    const nm = M.glassFlowNm(yrs);
    if (g.stage !== 'guess') label(T(`玻璃往下流了：${nm < 0.001 ? '0.00…' : fmt(nm, 3)} 奈米`, `Glass flowed down: ${nm < 0.001 ? '0.00…' : fmt(nm, 3)} nm`), gx, gy + Math.max(30, ly(21)), { size: gnar ? 12.5 : 14, color: nm >= 1 ? '#ffd34d' : '#9fd8ff' });
    if (det.held && g.stage === 'ff') { for (let i = 0; i < 3; i++) { const a = time * 9 + i * 2.1; ctx.fillStyle = i ? 'rgba(255,255,255,.7)' : '#ffd95a'; ctx.beginPath(); ctx.arc(-200 + Math.cos(a) * 60, -90 + Math.sin(a) * 26, i ? 5 : 9, 0, 7); ctx.fill(); } }
    drawParts();
  }
  // 冰川
  const FLAG_X = [-150, -75, 0, 75, 150], FLAG_Y = -110;
  function addSnow() {
    const c = I(); if (c.stage !== 'run') return;
    ac(); if (c.thick >= 90) { pop(300, 0.05); return; }
    c.thick = Math.min(90, c.thick + M.SNOW_STEP); pop(900 + c.thick * 5, 0.06);
    for (let i = 0; i < 26; i++) puff(rnd(-200, 200), -260 + rnd(-20, 20), 0, rnd(40, 90), 'snow', rnd(2, 4), rnd(1.6, 3));
    renderPanel();
  }
  function stepIce(dt) {
    const c = I(); c.noteT = Math.max(0, c.noteT - dt);
    if (c.stage !== 'run' || !det.held) return;
    const flow = c.thick >= M.ICE_FLOW;
    c.t = Math.min(1, c.t + dt / (flow ? 3.2 : 40));
    if (!flow && c.noteT <= 0) { c.note = 'thin'; c.noteT = 2.5; renderPanel(); }
    if (c.t >= 1) solve('ice');
  }
  function drawIce() {
    const c = I();
    screen(); const bg = ctx.createLinearGradient(0, 0, 0, ch); bg.addColorStop(0, '#5f7f9a'); bg.addColorStop(1, '#8aa4b8'); ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch); world();
    // 山谷（從上面往下看）
    ctx.fillStyle = '#6d6873'; ctx.fillRect(-400, -300, 200, 600); ctx.fillRect(200, -300, 200, 600);
    ctx.fillStyle = '#5a5560'; for (let y = -280; y < 300; y += 46) { ctx.beginPath(); ctx.arc(-214 + (y % 3) * 6, y, 22, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(214 - (y % 4) * 5, y + 20, 24, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#3e7d4c'; ctx.beginPath(); ctx.moveTo(-200, 300); ctx.lineTo(-200, 200); ctx.quadraticCurveTo(0, 170, 200, 200); ctx.lineTo(200, 300); ctx.fill();
    // 冰：越厚顏色越藍
    const th = c.thick / 90, sh = c.stage === 'done' || c.t > 0 ? c.t : 0, flow = c.thick >= M.ICE_FLOW;
    const ig = ctx.createLinearGradient(-200, 0, 200, 0); ig.addColorStop(0, mix(1, 0.7, th) > 0.85 ? '#e6f1f8' : '#cfe6f5'); ig.addColorStop(0.5, `rgb(${Math.round(mix(240, 190, th))},${Math.round(mix(248, 225, th))},255)`); ig.addColorStop(1, '#d6e9f6');
    ctx.fillStyle = ig; ctx.beginPath(); ctx.moveTo(-196, -300); ctx.lineTo(-196, 150); ctx.quadraticCurveTo(0, 190 + (flow ? sh * 20 : 0), 196, 150); ctx.lineTo(196, -300); ctx.fill();
    ctx.strokeStyle = 'rgba(90,140,190,.45)'; ctx.lineWidth = 3;
    for (const [x, y] of [[-120, -220], [60, -180], [-40, -20], [110, 40], [-150, 80], [20, 110]]) { const off = flow ? sh * 60 * M.iceSpeed(x / 175, c.thick) : 0; ctx.beginPath(); ctx.moveTo(x - 22, y + off); ctx.quadraticCurveTo(x, y + off + 10, x + 22, y + off); ctx.stroke(); }
    // 旗子
    const pts = FLAG_X.map((x) => ({ x, y: FLAG_Y + sh * 210 * M.iceSpeed(x / 175, c.thick) }));
    ctx.setLineDash([6, 6]); ctx.strokeStyle = 'rgba(255,90,70,.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-196, FLAG_Y); ctx.lineTo(196, FLAG_Y); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#e0453a'; ctx.lineWidth = 3; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
    for (const p of pts) { ctx.strokeStyle = '#3b2a20'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 34); ctx.stroke(); ctx.fillStyle = '#ff5a4a'; ctx.beginPath(); ctx.moveTo(p.x, p.y - 34); ctx.lineTo(p.x + 22, p.y - 27); ctx.lineTo(p.x, p.y - 20); ctx.fill(); }
    label(T('一開始插成一直線', 'Planted in a straight line'), 0, FLAG_Y - 50, { size: 12.5, color: '#2a3a4a', outline: 'rgba(255,255,255,.8)' });
    label(T('⬇ 冰川往下流', '⬇ Glacier flows down'), 0, narrow() ? 112 : -238, { size: 13, color: '#1b3a5a', outline: 'rgba(255,255,255,.85)' });
    // 冰有多厚
    const gx = -262, gy0 = -190, gh = 250;
    ctx.fillStyle = 'rgba(7,14,28,.7)'; rrect(gx - 34, gy0 - 30, 68, gh + 64, 12); ctx.fill();
    ctx.fillStyle = '#0b1626'; ctx.fillRect(gx - 16, gy0, 32, gh);
    const fh = gh * c.thick / 90; ctx.fillStyle = flow ? '#9fd8ff' : '#dfeaf2'; ctx.fillRect(gx - 16, gy0 + gh - fh, 32, fh);
    const ly = gy0 + gh - gh * M.ICE_FLOW / 90; ctx.setLineDash([4, 4]); ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx - 26, ly); ctx.lineTo(gx + 26, ly); ctx.stroke(); ctx.setLineDash([]);
    label(T(`${c.thick} 公尺`, `${c.thick} m`), gx, gy0 - 14, { size: 13, color: '#fff' });
    label(T('冰的厚度', 'Ice thickness'), gx, gy0 + gh + 18, { size: 11.5, color: '#c6d3e0' });
    label('50', gx + 30, ly, { size: 11, color: '#ffd34d', align: 'left' });
    drawParts();
  }
  function stepDet(dt) {
    stepParts(dt);
    det.holdT = det.held ? det.holdT + dt : 0;
    if (det.cs === 'pitch') stepPitch(dt);
    if (det.cs === 'glass') stepGlass(dt);
    if (det.cs === 'ice') stepIce(dt);
    updateDet();
  }
  function drawDet() {
    if (det.cs === 'pitch') drawPitch();
    if (det.cs === 'glass') drawGlass();
    if (det.cs === 'ice') drawIce();
    const top = Math.max(0, sy(-260));
    label(`${CASE[det.cs].ico} ${T(`第 ${CASES.indexOf(det.cs) + 1} 案：`, `Case ${CASES.indexOf(det.cs) + 1}: `)}${L(CASE[det.cs].name)}`, 0, wy(top + 18), { size: 15 });
  }

  // ---------- 版面 ----------
  function forgeTalk() {
    const lv = lvNow(), id = lv.id;
    if (fg.stage === 'brief') return L(BRIEF[id]);
    if (fg.stage === 'ok') return fg.demo ? T('看到了嗎？<b>排法對了，材料就對了。</b>換你試試看！', 'See? <b>Get the arrangement right and the material is right.</b> Your turn!') : L(OK[id]);
    if (fg.stage === 'fail') return `${L(FAIL[fg.result])} ${L(FIX[fg.result])}${fg.fresh === 'flask' ? T(' 失敗也是發現：你拿到一張<b>紀錄卡</b>！', ' Failing is discovering too: you got a <b>record card</b>!') : ''}`;
    if (fg.demo) return T('看隊長示範一次……', 'Watch the Captain do it…');
    if (lv.kind === 'carbon') {
      const n = M.linkCount(fg.links), all = M.slotCount(lv);
      if (fg.stage === 'test') return lv.goal === 'cake' ? T('繼續<b>按住</b>寫字……', 'Keep <b>holding</b> to write…') : T('繼續<b>按住</b>鑽……', 'Keep <b>holding</b> to drill…');
      if (lv.goal === 'cake') return n === 0 ? T('<b>全部拆掉了！</b>現在是鬆鬆的千層蛋糕。<b>按住「寫字」</b>試試看！', '<b>All gone!</b> Now it is a loose layer cake. <b>Hold “Write”</b> to try it!') : T(`點一點層和層中間的<b>金色柱子</b>，把它們<b>拆掉</b>。還有 <b>${n}</b> 根。`, `Tap the <b>gold pillars</b> between the layers to <b>remove</b> them. <b>${n}</b> left.`);
      return n === all ? T('<b>城堡蓋好了！</b>每顆碳原子都上下牽好手。<b>按住「鑽」</b>試試看！', '<b>The castle is built!</b> Every carbon atom is joined up and down. <b>Hold “Drill”</b> to try it!') : T(`點層和層中間的空位<b>蓋柱子</b>，手指可以<b>一路畫過去</b>。還差 <b>${all - n}</b> 根！`, `Tap the gaps between layers to <b>add pillars</b>, or <b>drag along</b> a row. <b>${all - n}</b> to go!`);
    }
    if (lv.kind === 'hammer') {
      if (fg.stage === 'build') return T('哪一塊可以敲得<b>扁扁的</b>、又不會碎？<b>點一塊</b>放上鐵砧。', 'Which one can be beaten <b>flat</b> without breaking? <b>Tap one</b> to put it on the anvil.');
      if (fg.lump === 'gold' && fg.Lg < 1) return T('<b>越來越薄了！</b>力氣表的綠色變短了，要<b>輕輕敲</b>。', '<b>Getting thinner!</b> The green part is shorter now, so <b>tap gently</b>.');
      return T('<b>按住舉高槌子，放開就敲下去！</b>舉越高敲越扁，可是槌子要停在<b>綠色</b>那一段。', '<b>Hold to raise the hammer, let go to strike!</b> Higher hits flatten more, but stop in the <b>green</b>.');
    }
    if (fg.stage === 'test') return T('石頭飛過去了……', 'Here comes the stone…');
    return T('點左邊的三層，換成<b>🪟 玻璃</b>或<b>🧴 塑膠膜</b>。排好了就<b>拉彈弓</b>射石頭測試！', 'Tap the three layers on the left to switch between <b>🪟 glass</b> and <b>🧴 plastic film</b>. Then <b>pull the slingshot</b> to test it!');
  }
  function detTalk() {
    if (det.cs === 'pitch') {
      const p = P();
      if (p.stage === 'guess') return T('偵探任務：馬路上黑黑的<b>瀝青</b>，是固體還是液體？先猜猜看：1930 年把它放進漏斗，到現在會滴下<b>幾滴</b>？', 'Detective job: is black road <b>pitch</b> a solid or a liquid? First guess: if it went into a funnel in 1930, <b>how many drops</b> would have fallen by now?');
      if (p.stage === 'hit') return p.smashed ? T('<b>碎掉了！</b>看起來就像石頭。可是……把它放進漏斗，等很久很久看看！', '<b>It shattered!</b> Just like rock. But… put it in a funnel and wait a very long time!') : T('先用槌子<b>敲一下</b>，看它是不是硬的。', 'First give it a <b>whack</b> with a hammer. Is it hard?');
      if (p.stage === 'end') return T(`<b>到 2026 年了！</b>你拍到 ${p.photos.length} 滴，還差一點。這就是為什麼<b>從來沒有人親眼看過</b>它滴下來！再試一次。`, `<b>We have reached 2026!</b> You caught ${p.photos.length}, not quite enough. That is why <b>nobody has ever seen</b> a drop fall! Try again.`);
      if (p.stage === 'done') return T(`<b>破案了！</b>瀝青其實是<b>非常非常黏的液體</b>，黏度是水的上百億倍。從 1930 年到現在只滴了 <b>9 滴</b>${p.guess === 9 ? '，你猜對了！' : '。'}第十滴還在長，可能就在這幾年！`, `<b>Case solved!</b> Pitch is really an <b>extremely thick liquid</b>, more than ten billion times thicker than water. Since 1930 only <b>9 drops</b> have fallen${p.guess === 9 ? '. You guessed right!' : '.'} The tenth is still growing and may fall any year now!`);
      if (p.noteT > 0) {
        if (p.note === 'got') return T('<b>拍到了！</b>瀝青真的在流，只是慢得不得了。', '<b>Got it!</b> The pitch really does flow, just incredibly slowly.');
        if (p.note === 'outage') return T('<b>2000 年 11 月，攝影機剛好停電！</b>這一滴真的沒有人拍到。', '<b>November 2000: the camera lost power!</b> Nobody really did film this drop.');
        if (p.note === 'missed') return T('<b>錯過了！</b>快轉太快就看不到。看到<b>液滴變長、脖子變細</b>，就放開快轉，按 📸！', '<b>Missed it!</b> Too fast to see. When the drop <b>gets long with a thin neck</b>, let go and press 📸!');
        if (p.note === 'soon') return T('<b>快了快了，還沒斷！</b>再等一下下。', '<b>Almost, not yet!</b> Wait a tiny bit more.');
        if (p.note === 'early') return T('還早呢，它還在慢慢長。先<b>按住快轉</b>吧！', 'Too early, it is still growing. <b>Hold fast-forward</b> first!');
      }
      return T(`<b>按住 ⏩ 快轉</b>，放開就變慢。在液滴<b>斷掉的那一刻</b>按 📸！拍到 ${M.NEED_PHOTOS} 滴就破案。`, `<b>Hold ⏩ to fast-forward</b>, let go to slow down. Press 📸 <b>the moment a drop breaks off</b>! Catch ${M.NEED_PHOTOS} to solve the case.`);
    }
    if (det.cs === 'glass') {
      const g = G();
      if (g.stage === 'guess') return T('有人說玻璃是「<b>凍僵的液體</b>」，老教堂的窗戶<b>下面比較厚</b>，是因為玻璃幾百年來慢慢往下流。真的嗎？先猜猜看！', 'Some say glass is a “<b>frozen liquid</b>”, and old church windows are <b>thicker at the bottom</b> because the glass has flowed down over the centuries. True? Make a guess!');
      if (g.stage === 'ff') return T('<b>按住 ⏩</b>，讓 1268 年的窗戶過上好多好多年，看看玻璃往下流了多少。', '<b>Hold ⏩</b> to send a window from 1268 far into the future and see how far the glass flows.');
      if (g.stage === 'verdict') return T('<b>十億年，最多只流 1 奈米</b>（1 公釐的一百萬分之一）！玻璃的原子雖然像液體一樣亂亂排，可是在室溫下動不了。那窗戶為什麼下面厚？', '<b>A billion years: at most 1 nanometre</b> (a millionth of a millimetre)! Glass atoms are jumbled like a liquid’s, but at room temperature they cannot move. So why is the bottom thicker?');
      if (g.stage === 'make') return g.spin < 1 ? T('以前的工匠把熱玻璃<b>轉成圓盤</b>再切成小片。<b>按住轉轉看！</b>', 'Long ago, glassmakers <b>spun hot glass into a disc</b> and cut it into panes. <b>Hold to spin!</b>') : T('切下來的玻璃<b>一邊厚一邊薄</b>。工匠通常把<b>厚的那邊裝在下面</b>，看起來比較穩。點玻璃把它翻好！', 'Each pane is <b>thick on one side</b>. Glaziers usually put the <b>thick side at the bottom</b> because it looks steadier. Tap to flip them!');
      return T(`<b>破案了！</b>玻璃沒有在流，窗戶下面厚，是<b>做的時候就不平均</b>，工匠把厚的裝在下面。${g.guess === 'made' ? '你猜對了！' : '「玻璃會流」是很有名的迷思喔！'}`, `<b>Case solved!</b> The glass is not flowing. The bottom is thicker because the panes <b>were made uneven</b> and fitted thick side down. ${g.guess === 'made' ? 'You guessed right!' : '“Glass flows” is a famous myth!'}`);
    }
    const c = I();
    if (c.stage === 'guess') return T('冰川是一條<b>會流的冰河</b>！我們在冰上插一排旗子，排成一直線。過幾年，旗子會變成什麼樣子？先猜猜看！', 'A glacier is a <b>river of ice that flows</b>! We plant a straight line of flags across it. After a few years, what will the line look like? Guess first!');
    if (c.stage === 'done') return T(`<b>破案了！</b>中間的旗子跑得比兩邊遠，大約兩倍！兩邊被山谷的岩石拖住了。冰夠厚，就會被自己的重量壓得慢慢變形、往下溜。${c.guess === M.ANSWER ? '你猜對了！' : ''}`, `<b>Case solved!</b> The middle flags moved about twice as far as the side ones, because the valley walls hold the edges back. Thick ice is squeezed by its own weight and slowly creeps downhill. ${c.guess === M.ANSWER ? 'You guessed right!' : ''}`);
    if (c.noteT > 0 && c.note === 'thin') return T('<b>冰太薄了，幾乎不動！</b>冰大約要比 <b>50 公尺</b>厚，重量才夠把它壓得流起來。按 ❄️ 多下點雪！', '<b>The ice is too thin and hardly moves!</b> It needs to be more than about <b>50 m</b> thick before its weight makes it flow. Press ❄️ for more snow!');
    return c.thick < M.ICE_FLOW ? T(`現在冰只有 <b>${c.thick} 公尺</b>厚。按 <b>❄️ 下雪</b>讓冰變厚，再<b>按住 ⏩</b> 快轉幾年。`, `The ice is only <b>${c.thick} m</b> thick. Press <b>❄️ Snow</b> to build it up, then <b>hold ⏩</b> to skip ahead a few years.`) : T('冰夠厚了！<b>按住 ⏩</b> 快轉，看旗子怎麼走。', 'The ice is thick enough! <b>Hold ⏩</b> and watch the flags move.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('材料紀錄卡', 'Material record cards')}<span>${cards.length} / ${M.CARDS.length}</span></h3>
      <div class="row recs">${M.CARDS.map((r) => { const R = CARD[r.id], got = cards.includes(r.id); return `<button type="button" data-card="${r.id}" class="${got ? 'got' : 'locked'}${fg.fresh === r.id ? ' fresh' : ''}${fg.showCard === r.id ? ' on' : ''}" aria-pressed="${fg.showCard === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.when)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${fg.showCard ? `<p class="fact">${CARD[fg.showCard].ico} ${cards.includes(fg.showCard) ? L(CARD[fg.showCard].text) : T(`還沒拿到。${L(CARD[fg.showCard].how)}就會得到這張卡。`, `Not yet. ${L(CARD[fg.showCard].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starTxt = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    const talk = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>`;
    if (tab === 'forge') {
      const lv = lvNow(), st = fg.stage, top = unlockedLevel(), last = fg.lv === M.LEVELS.length - 1;
      let act = '';
      if (st === 'brief') act = `<button class="cta" id="begin" type="button">⚒️ ${T('開始做！', 'Start making!')}</button>`;
      else if (lv.kind === 'carbon' && (st === 'build' || st === 'test')) act = `<button class="cta hold big" id="act" type="button" ${fg.demo ? 'disabled' : ''}>${lv.goal === 'cake' ? `✏️ ${T('按住寫字', 'Hold to write')}` : `🔩 ${T('按住鑽', 'Hold to drill')}`}</button>${st === 'build' ? `<p class="keys">${T('鍵盤：方向鍵移動、空白鍵拆或蓋、Enter 測試', 'Keyboard: arrows to move, Space to add or remove, Enter to test')}</p>` : ''}`;
      else if (lv.kind === 'hammer' && st === 'build') act = `<div class="choices">${M.LUMPS.map((k) => `<button type="button" data-lump="${k}" ${fg.demo ? 'disabled' : ''}><span class="big">${LUMP[k].ico}</span>${L(LUMP[k].name)}</button>`).join('')}</div>`;
      else if (lv.kind === 'hammer' && st === 'test') act = `<button class="cta hold big" id="act" type="button" ${fg.demo ? 'disabled' : ''}>🔨 ${T('按住舉高，放開敲！', 'Hold to raise, let go to strike!')}</button>`;
      else if (lv.kind === 'sandwich' && st === 'build') act = `<div class="choices slabs">${fg.layers.map((v, i) => `<button type="button" data-slab="${i}" ${fg.demo ? 'disabled' : ''}><span class="big">${v === 'g' ? '🪟' : '🧴'}</span>${[T('外面', 'Outside'), T('中間', 'Middle'), T('裡面', 'Inside')][i]}<small>${v === 'g' ? T('玻璃', 'Glass') : T('塑膠膜', 'Film')}</small></button>`).join('')}</div><button class="cta" id="fire" type="button" ${fg.demo ? 'disabled' : ''}>🪨 ${T('射石頭測試！', 'Fire a stone!')}</button>`;
      if (st === 'ok') act = fg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
        : `<div class="stars" aria-label="${T(`${M.stars(fg.tries)} 顆星`, `${M.stars(fg.tries)} stars`)}">${starTxt(M.stars(fg.tries))}</div>${last ? `<button class="cta next" id="next" type="button">${T('下一步：慢遊行偵探 →', 'Next: the slow-parade detective →')}</button>` : `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LV[M.LEVELS[fg.lv + 1].id].name)} →`, `Next level: ${L(LV[M.LEVELS[fg.lv + 1].id].name)} →`)}</button>`}<button class="ghost" id="retry" type="button">⟲ ${T('再做一次', 'Make it again')}</button>`;
      if (st === 'fail') act = `<button class="cta" id="retry" type="button">🔧 ${T('改好了，再試一次', 'Fixed it, try again')}</button>${!fg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}`;
      panel.innerHTML = `${talk}${act}
        <div class="levels four" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[l.id] ? 'got' : ''}" aria-pressed="${fg.lv === i}" ${i > top || st === 'test' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LV[l.id].ico}</span><span>${i + 1}. ${L(LV[l.id].name)}</span>${best[l.id] ? `<i>${starTxt(best[l.id])}</i>` : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#begin')?.addEventListener('click', begin);
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => { selectLevel(fg.lv + 1); });
      $('#next')?.addEventListener('click', () => setTab('det'));
      $('#fire')?.addEventListener('click', () => fire());
      bindHold($('#act'), (on) => setHold(on));
      panel.querySelectorAll('[data-lump]').forEach((b) => { b.onclick = () => pickLump(b.dataset.lump); });
      panel.querySelectorAll('[data-slab]').forEach((b) => { b.onclick = () => flipSlab(+b.dataset.slab); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      forgeKey = ''; updateForge(true);
    } else {
      const id = det.cs, c = det[id];
      let act = '';
      if (c.stage === 'guess') {
        const opts = id === 'pitch' ? [[9, '💧', ['9 滴', '9 drops']], [90, '💧💧', ['90 滴', '90 drops']], [900, '🌊', ['900 滴', '900 drops']]]
          : id === 'glass' ? [['flow', '🫠', ['玻璃慢慢往下流', 'The glass flowed down']], ['made', '🔨', ['做的時候就一邊厚', 'It was made uneven']]]
            : [['flat', '<svg viewBox="0 0 60 30" class="shape"><path d="M4 12H56"/></svg>', ['還是一直線', 'Still straight']], ['middle', '<svg viewBox="0 0 60 30" class="shape"><path d="M4 6Q30 40 56 6"/></svg>', ['中間跑最前面', 'Middle ahead']], ['edges', '<svg viewBox="0 0 60 30" class="shape"><path d="M4 26Q30 -8 56 26"/></svg>', ['兩邊跑最前面', 'Edges ahead']]];
        act = `<div class="choices${opts.length === 2 ? ' two' : ''}">${opts.map(([v, ico, t]) => `<button type="button" data-guess="${v}"><span class="big">${ico}</span>${L(t)}</button>`).join('')}</div>`;
      } else if (id === 'pitch') {
        if (c.stage === 'hit') act = c.smashed ? `<button class="cta" id="pgo" type="button">⏳ ${T('放進漏斗，開始觀察！', 'Into the funnel, start watching!')}</button>` : `<button class="cta" id="smash" type="button">🔨 ${T('敲一下！', 'Whack it!')}</button>`;
        if (c.stage === 'run') act = `<div class="duo"><button class="cta hold" id="ff" type="button">⏩ ${T('按住快轉', 'Hold to fast-forward')}</button><button class="cta snap" id="snap" type="button">📸 ${T('拍！', 'Snap!')}</button></div><ul class="missions"><li class="${c.photos.length >= M.NEED_PHOTOS ? 'done' : ''}">${T('拍到液滴落下的瞬間', 'Catch a drop falling')}<em>${c.photos.length} / ${M.NEED_PHOTOS}</em></li></ul>`;
        if (c.stage === 'end') act = `<button class="cta" id="again" type="button">🔁 ${T('回到 1930 年再看一次', 'Back to 1930, watch again')}</button>`;
      } else if (id === 'glass') {
        if (c.stage === 'ff') act = `<button class="cta hold" id="ff" type="button">⏩ ${T('按住快轉好多年', 'Hold to skip ahead')}</button>`;
        if (c.stage === 'verdict') act = `<button class="cta next" id="gmake" type="button">🔍 ${T('那到底為什麼？去玻璃工坊 →', 'So why? Visit the glassworks →')}</button>`;
        if (c.stage === 'make') act = c.spin < 1 ? `<button class="cta hold" id="ff" type="button">🌀 ${T('按住轉！', 'Hold to spin!')}</button>` : `<div class="choices">${c.panes.map((v, i) => `<button type="button" data-pane="${i}"><span class="big">${v === 1 ? '✅' : '🔄'}</span>${T(`第 ${i + 1} 片`, `Pane ${i + 1}`)}</button>`).join('')}</div>`;
      } else if (c.stage === 'run') act = `<div class="duo"><button class="cta hold" id="ff" type="button">⏩ ${T('按住快轉', 'Hold to fast-forward')}</button><button class="cta snow" id="snow" type="button" ${c.thick >= 90 ? 'disabled' : ''}>❄️ ${T('下雪', 'Snow')}</button></div>`;
      if (c.stage === 'done') act = `<div class="result"><div class="head"><span class="big">${CASE[id].ico}</span><h3>${T('破案了！', 'Case solved!')}<small>${L(CASE[id].name)}</small></h3></div></div>${CASES.indexOf(id) < 2 ? `<button class="cta next" id="nextcase" type="button">${T(`下一案：${L(CASE[CASES[CASES.indexOf(id) + 1]].name)} →`, `Next case: ${L(CASE[CASES[CASES.indexOf(id) + 1]].name)} →`)}</button>` : ''}<button class="ghost" id="again" type="button">⟲ ${T('再查一次', 'Investigate again')}</button>`;
      const all = CASES.every((k) => solved[k]);
      panel.innerHTML = `${talk}${act}
        <div class="levels" role="group" aria-label="${T('案件', 'Cases')}">${CASES.map((k, i) => `<button type="button" data-case="${k}" class="${solved[k] ? 'got' : ''}" aria-pressed="${det.cs === k}" ${det.held ? 'disabled' : ''}><span class="big">${CASE[k].ico}</span><span>${i + 1}. ${L(CASE[k].name)}</span>${solved[k] ? '<i>★</i>' : ''}</button>`).join('')}</div>
        ${all ? `<div class="badge"><span class="big">🕵️</span><b>${T('慢遊行偵探', 'Slow-parade detective')}</b><span>${T('三個案子都破了！', 'All three cases solved!')}</span></div>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-guess]').forEach((b) => { b.onclick = () => guessCase(id === 'pitch' ? +b.dataset.guess : b.dataset.guess); });
      panel.querySelectorAll('[data-case]').forEach((b) => { b.onclick = () => selectCase(b.dataset.case); });
      panel.querySelectorAll('[data-pane]').forEach((b) => { b.onclick = () => flipPane(+b.dataset.pane); });
      $('#smash')?.addEventListener('click', smash);
      $('#pgo')?.addEventListener('click', startPitch);
      $('#snap')?.addEventListener('click', snapPhoto);
      $('#snow')?.addEventListener('click', addSnow);
      $('#gmake')?.addEventListener('click', () => { G().stage = 'make'; pop(600, 0.1); renderPanel(); });
      $('#again')?.addEventListener('click', () => resetCase());
      $('#nextcase')?.addEventListener('click', () => selectCase(CASES[CASES.indexOf(id) + 1]));
      bindHold($('#ff'), (on) => { if (on) ac(); det.held = on; });
      detKey = ''; updateDet(true);
    }
    panel.querySelectorAll('[data-card]').forEach((b) => { b.onclick = () => { fg.showCard = fg.showCard === b.dataset.card ? null : b.dataset.card; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  // 按著的按鈕在手指還沒放開時被換掉（過關、失敗、下一步），放開的那一下不要變成按到剛好出現在同一個位置的新按鈕
  let heldEl = null, swallowT = null;
  document.addEventListener('pointerup', (e) => { if (heldEl && !heldEl.isConnected) swallowT = { t: performance.now(), x: e.clientX, y: e.clientY }; heldEl = null; }, true);
  document.addEventListener('pointercancel', () => { heldEl = null; }, true);
  document.addEventListener('click', (e) => { const s = swallowT; swallowT = null; if (s && performance.now() - s.t < 150 && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 12) { e.preventDefault(); e.stopPropagation(); } }, true);
  function bindHold(el, set) {
    if (!el) return;
    const on = (e) => { if (el.disabled) return; ac(); e.preventDefault(); heldEl = el; try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } set(true); el.classList.add('down'); };
    const off = () => { set(false); el.classList.remove('down'); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); set(true); el.classList.add('down'); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); off(); } });
  }
  let forgeKey = '', detKey = '';
  function updateForge(force) {
    if (tab !== 'forge' || !$('#talk')) return;
    const talk = forgeTalk(), key = `${talk}|${fg.holding}`;
    if (key === forgeKey && !force) return; forgeKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#act')?.classList.toggle('on', fg.holding);
    const lv = lvNow();
    canvas?.setAttribute('aria-label', lv.kind === 'carbon' ? T(`原子放大鏡：${lv.layers} 層碳原子，層和層之間有 ${M.linkCount(fg.links)} 根牽手的柱子（共 ${M.slotCount(lv)} 個位置）。`, `Atom magnifier: ${lv.layers} layers of carbon atoms with ${M.linkCount(fg.links)} of ${M.slotCount(lv)} pillars between the layers.`)
      : lv.kind === 'hammer' ? T(`鐵砧上是${fg.lump ? L(LUMP[fg.lump].name) : '空的'}，厚度 ${fmt(M.microns(fg.Lg), 2)} 微米。`, `On the anvil: ${fg.lump ? L(LUMP[fg.lump].name) : 'nothing'}, ${fmt(M.microns(fg.Lg), 2)} micrometres thick.`)
        : T(`擋風玻璃三層：${fg.layers.map((v) => (v === 'g' ? '玻璃' : '塑膠膜')).join('、')}。`, `Windscreen layers: ${fg.layers.map((v) => (v === 'g' ? 'glass' : 'plastic film')).join(', ')}.`));
  }
  function updateDet(force) {
    if (tab !== 'det' || !$('#talk')) return;
    const talk = detTalk(), key = `${talk}|${det.held}`;
    if (key === detKey && !force) return; detKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#ff')?.classList.toggle('on', det.held);
    panelDisable();
    const p = P();
    canvas?.setAttribute('aria-label', det.cs === 'pitch' ? T(`瀝青滴落實驗：現在是 ${Math.floor(p.t)} 年，已經掉了 ${M.growing(p.t)} 滴，你拍到 ${p.photos.length} 滴。`, `Pitch drop experiment: the year is ${Math.floor(p.t)}, ${M.growing(p.t)} drops have fallen and you have caught ${p.photos.length}.`)
      : det.cs === 'glass' ? T('老教堂的彩色玻璃窗，放大鏡看最下面的玻璃比較厚。', 'An old church window; the magnifier shows the glass is thicker at the bottom.')
        : T(`從上面往下看的冰川，冰厚 ${I().thick} 公尺，一排旗子。`, `A glacier seen from above, ${I().thick} m thick, with a line of flags.`));
  }
  function panelDisable() { document.querySelectorAll('[data-case]').forEach((b) => { b.disabled = det.held; }); }
  function setTab(next) {
    if (tab === next) return;
    if (fg.stage === 'test' && lvNow().kind !== 'sandwich') { fg.holding = false; }
    det.held = false; fg.holding = false;
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  // ---------- 畫布上的手指 ----------
  const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [wx(e.clientX - r.left), wy(e.clientY - r.top)]; };
  function down(e) {
    const [x, y] = toWorld(e);
    if (tab === 'forge') {
      const lv = lvNow();
      if (fg.stage === 'brief') { begin(); return; }
      if (fg.demo) return;
      if (lv.kind === 'carbon') {
        const i = fg.stage === 'build' ? slotAt(x, y) : -1;
        if (i >= 0) { ac(); fg.paint = !fg.links[i]; fg.keyCur = false; setSlot(i, fg.paint); capture(e); return; }
        if (x > 20 && (fg.stage === 'build' || fg.stage === 'test')) { setHold(true); if (lv.goal === 'cake' && fg.stage === 'test') { fg.drag = true; fg.tip = { x: clamp(x, 40, 300), y: clamp(y, 56, 210) }; } capture(e); }
        return;
      }
      if (lv.kind === 'hammer') {
        const k = lumpAt(x, y); if (k) { pickLump(k); return; }
        if (fg.stage === 'test') { setHold(true); capture(e); }
        return;
      }
      if (lv.kind === 'sandwich' && fg.stage === 'build') {
        const s = slabAt(x, y); if (s >= 0) { flipSlab(s); return; }
        if (Math.hypot(x - SLING.x, y - (SLING.y - 22)) < 80) { ac(); fg.pull = { dx: 0, dy: 0 }; capture(e); }
      }
    } else {
      if (det.cs === 'pitch' && P().stage === 'hit' && !P().smashed) { smash(); return; }
      if (det.cs === 'glass') { const i = paneAt(x, y); if (i >= 0) { flipPane(i); return; } }
      const c = det[det.cs];
      if (c.stage === 'run' || (det.cs === 'glass' && (c.stage === 'ff' || (c.stage === 'make' && c.spin < 1)))) { ac(); det.held = true; capture(e); }
    }
  }
  function capture(e) { try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
  function move(e) {
    if (tab !== 'forge') return;
    const [x, y] = toWorld(e), lv = lvNow();
    if (fg.paint !== null && lv.kind === 'carbon' && fg.stage === 'build') { const i = slotAt(x, y); if (i >= 0) setSlot(i, fg.paint); }
    if (fg.drag && fg.stage === 'test' && fg.holding) {
      const nx = clamp(x, 40, 300), ny = clamp(y, 56, 210), d = Math.hypot(nx - fg.tip.x, ny - fg.tip.y);
      fg.tip = { x: nx, y: ny }; fg.p = Math.min(1, fg.p + Math.min(0.03, d / 1400));
    }
    if (fg.pull) { const dx = clamp(x - SLING.x, -110, 40), dy = clamp(y - (SLING.y - 22), -30, 90); fg.pull = { dx, dy }; }
  }
  function up() {
    if (tab === 'forge') {
      fg.paint = null; fg.drag = null;
      if (fg.pull) { const { dx, dy } = fg.pull; if (Math.hypot(dx, dy) > 36) fire(dx, dy); else { fg.pull = null; pop(300, 0.05); } }
      if (fg.holding) setHold(false);
    } else det.held = false;
  }

  function render() {
    document.documentElement.lang = lang ? 'en' : 'zh-Hant';
    document.title = `${L(C.title)}｜${T('科學好好聽實驗遊戲', 'Science Good Listen experiment game')}`;
    const open = $('#grown')?.open;
    $('#app').innerHTML = `
      <header class="topbar">
        <a class="brand" href="../catalog/" aria-label="${T('全部實驗遊戲', 'All experiment games')}"><img src="logo.png" alt="${T('科學好好聽', 'Science Good Listen')}" width="116" height="46"></a><span class="gamepill">🎮 ${T('實驗遊戲', '<span class="gp-l">Experiment game</span><span class="gp-s">Game</span>')}</span>
        <div class="switch" role="group" aria-label="${T('語言', 'Language')}"><button type="button" id="zh" aria-pressed="${!lang}">中文</button><button type="button" id="en" aria-pressed="${!!lang}">EN</button></div>
      </header>
      <main class="wrap">
        <section class="hero">
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('碳的變身術', 'The carbon makeover')}</p>
          <h1>${T('材料英雄<em>鍛造坊</em>', 'The material hero <em>forge</em>')}</h1>
          <p class="sub">${T('同樣是碳原子，排成千層蛋糕是鉛筆芯，排成堅固城堡就是鑽石。排列決定一切！', 'The same carbon atoms make pencil lead as a layer cake and diamond as a strong castle. Arrangement is everything!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="forge" aria-selected="${tab === 'forge'}"><span class="n">1</span><span class="t">⚒️ ${T('材料鍛造坊', 'The material forge')}<small>${T('排原子、敲敲撞撞測試', 'Arrange atoms, then smash-test')}</small></span></button>
          <button type="button" role="tab" data-tab="det" aria-selected="${tab === 'det'}"><span class="n">2</span><span class="t">🐌 ${T('慢遊行偵探', 'Slow-parade detective')}<small>${T('快轉時間，抓偷偷流動的固體', 'Fast-forward time to catch creeping solids')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('實驗台', 'Workbench')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('材料英雄的三個祕密', 'Three secrets of material heroes')}</h2>
          <div class="steps">
            <article><div class="ico">🍰</div><h3>${T('千層蛋糕和堅固城堡', 'Layer cake and strong castle')}</h3><p>${T('鉛筆芯裡的石墨和鑽石，都是碳原子。石墨一層一層，層和層之間鬆鬆的，一寫就滑下來；鑽石的每顆碳原子都和四個鄰居牢牢牽手。摩氏硬度：鑽石 10，石墨只有 1 到 2。', 'The graphite in pencils and diamond are both made of carbon atoms. Graphite comes in layers that are only loosely held together, so they slide off when you write. In diamond every carbon atom holds tight to four neighbours. On the Mohs scale diamond is 10, graphite only 1 to 2.')}</p></article>
            <article><div class="ico">🌊</div><h3>${T('黃金的電子大海', 'Gold’s sea of electrons')}</h3><p>${T('金原子泡在一片自由跑來跑去的電子大海裡，一排原子滑過另一排也不會斷開。所以一公克的金子，可以敲成將近一平方公尺、大約 0.1 微米厚的金箔，比紙薄大約一千倍。', 'Gold atoms sit in a sea of electrons that roam freely, so one row of atoms can slide past another without coming apart. One gram of gold can be beaten into leaf nearly a square metre across and about 0.1 micrometres thick, roughly a thousand times thinner than paper.')}</p></article>
            <article><div class="ico">🐌</div><h3>${T('偷偷慢跑的固體', 'Solids that creep')}</h3><p>${T('瀝青一敲就碎，卻是非常黏的液體：澳洲的漏斗從 1930 年到現在只滴了 9 滴。冰夠厚，也會被自己的重量壓得慢慢往下溜。可是玻璃在室溫不會流，老窗戶下面厚是做的時候就不平均。', 'Pitch shatters when you hit it, yet it is an extremely thick liquid: a funnel in Australia has dripped only 9 times since 1930. Ice that is thick enough is squeezed by its own weight and creeps downhill. But glass does not flow at room temperature: old panes are thicker at the bottom because they were made that way.')}</p></article>
          </div>
          <p class="more">${T('想一想：排列不一樣，東西就不一樣。陶瓷耐熱卻怕摔，塑膠又輕又便宜，碳纖維要用樹脂黏在一起，才能做成又輕又硬的腳踏車。材料英雄，就是把對的原子排列放在對的任務上！', 'Think about it: change the arrangement and you change the stuff. Ceramics take the heat but hate being dropped, plastics are light and cheap, and carbon fibres need resin to glue them together before they make a light, stiff bicycle. A material hero is the right arrangement of atoms for the right job!')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這幾集：碳的變身術和黃金的電子大海（EP.61）、材料英雄裝備庫（EP.60），還有瀝青、玻璃和冰川的慢遊行（EP.62）。', 'This experiment game goes with these episodes of Science Good Listen: carbon’s makeover and gold’s sea of electrons (EP.61), the material hero kit (EP.60), and the slow parade of pitch, glass and glaciers (EP.62).')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的原子實驗島聽故事', 'Listen on Atom Lab Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/60/">EP.60</a><a class="link-btn alt" href="https://play.kidsci.app/ep/62/">EP.62</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); forgeKey = ''; detKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = down; canvas.onpointermove = move; canvas.onpointerup = up; canvas.onpointercancel = up;
    canvas.addEventListener('keydown', canvasKey); canvas.addEventListener('keyup', canvasKeyUp);
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：在畫布上用方向鍵選位置、空白鍵拆或蓋、Enter 測試；第二個玩法空白鍵快轉
  function canvasKey(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (tab === 'forge') {
      const lv = lvNow();
      if (fg.stage === 'brief' && (e.key === ' ' || e.key === 'Enter')) { begin(); e.preventDefault(); return; }
      if (lv.kind === 'carbon' && fg.stage === 'build') {
        const n = M.slotCount(lv), mv = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -lv.cols, ArrowDown: lv.cols }[e.key];
        if (mv) { fg.keyCur = true; fg.cur = clamp(fg.cur + mv, 0, n - 1); e.preventDefault(); return; }
        if (e.key === ' ') { fg.keyCur = true; setSlot(fg.cur, !fg.links[fg.cur]); e.preventDefault(); return; }
      }
      if (lv.kind === 'sandwich' && fg.stage === 'build') {
        const mv = { ArrowUp: -1, ArrowDown: 1 }[e.key];
        if (mv) { fg.keyCur = true; fg.cur = clamp(fg.cur + mv, 0, 2); e.preventDefault(); return; }
        if (e.key === ' ') { fg.keyCur = true; flipSlab(fg.cur); e.preventDefault(); return; }
        if (e.key === 'Enter') { fire(); e.preventDefault(); return; }
      }
      if ((lv.kind === 'carbon' || (lv.kind === 'hammer' && fg.stage === 'test')) && (e.key === 'Enter' || e.key === ' ') && !e.repeat) { setHold(true); e.preventDefault(); }
    } else if (e.key === ' ' && !e.repeat) { const c = det[det.cs]; if (c.stage === 'run' || c.stage === 'ff' || (c.stage === 'make' && c.spin < 1)) { det.held = true; e.preventDefault(); } }
    else if (e.key === 'Enter' && det.cs === 'pitch') { snapPhoto(); e.preventDefault(); }
  }
  function canvasKeyUp(e) { if (e.key === ' ' || e.key === 'Enter') { if (tab === 'forge') { if (fg.holding) setHold(false); } else det.held = false; } }
  window.addEventListener('blur', () => { if (fg.holding) setHold(false); det.held = false; });

  function frame(now) {
    requestAnimationFrame(frame); // 先排好下一格：這一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'forge') { stepForge(dt); drawForge(); } else { stepDet(dt); drawDet(); }
      screen();
    }
  }
  if (Object.keys(best).length) { fg.lv = unlockedLevel(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__matforge = { fg, det, M, begin, selectLevel, setSlot, setHold, startTest, pickLump, strike, fire, flipSlab, retry, demo, setTab, selectCase, guessCase, smash, startPitch, snapPhoto, addSnow, flipPane, resetCase, solve, get cards() { return cards; }, get best() { return best; }, get solved() { return solved; }, get cam() { return cam; } };
})();
