'use strict';
// 法拉第的發電魔術——拖磁鐵進出線圈發電、點亮燈泡（發電大挑戰），再開一台通電才有磁性的電磁鐵起重機（電磁鐵起重機）。規則和數字來自 faraday-model.js。
(() => {
  const C = window.CONFIG, M = window.FaradayModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'gen';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    one: { ico: '💡', name: ['點亮一顆燈', 'Light one bulb'], short: ['一顆燈', 'One bulb'] },
    row: { ico: '🔆', name: ['點亮一排燈', 'Light a row'], short: ['一排燈', 'A row'] },
    turns: { ico: '🌀', name: ['多繞幾圈', 'More turns'], short: ['繞幾圈', 'Turns'] },
    faraday: { ico: '📜', name: ['1831 年法拉第的實驗室', "Faraday's lab, 1831"], short: ['1831', '1831'] },
  };
  const READY = {
    one: ['這裡沒有電池，只有一塊<b>磁鐵</b>和一卷<b>線圈</b>！用手指在畫面上<b>左右拖</b>，把磁鐵推進、拉出線圈，讓<b>電量表</b>跑到<b>綠色區</b>，燈泡亮滿 5 秒就過關。', 'No battery here, just a <b>magnet</b> and a <b>coil</b> of wire! <b>Drag left and right</b> on the picture to push the magnet in and out of the coil. Get the <b>power meter</b> into the <b>green zone</b> and keep the bulb lit for 5 seconds.'],
    row: ['這次是<b>三顆燈泡</b>，要更多電！<b>搖快一點</b>，可是別太瘋狂，<b>保險絲</b>會燒斷喔。', 'Now there are <b>three bulbs</b>, so you need more electricity! <b>Move faster</b>, but not too wild, or the <b>fuse</b> will blow.'],
    turns: ['<b>八顆燈泡</b>！手再快也有極限……法拉第說：<b>線圈的圈數越多，電就越多。</b>先選要繞幾圈，再開始！', '<b>Eight bulbs</b>! Your hand can only go so fast… Faraday found that <b>more turns of wire make more electricity</b>. Choose how many turns, then start!'],
    faraday: ['回到 <b>1831 年</b>！法拉第把線圈接上<b>檢流計</b>，指針一動就是有電。完成三件事：<b>推進去</b>、<b>拉出來</b>、讓磁鐵<b>停在線圈裡</b>看指針。輕一點，指針很嬌貴！', 'Back to <b>1831</b>! Faraday joined the coil to a <b>galvanometer</b>: when the needle moves, there is electricity. Do three things: <b>push in</b>, <b>pull out</b> and <b>hold the magnet still</b> inside the coil. Gently, the needle is delicate!'],
  };
  const FAIL = {
    slow: ['<b>時間到，燈泡不夠亮！</b>磁鐵動得太慢，線圈裡的磁力線變得太慢，電就不夠。', '<b>Time is up, the bulbs were too dim!</b> The magnet moved too slowly, so the field through the coil changed too slowly to make enough electricity.'],
    fuse: ['<b>啪！保險絲燒斷了！</b>電太多，保險絲保護電線，自己先斷掉。', '<b>Pop! The fuse blew!</b> There was too much electricity, so the fuse broke first to protect the wires.'],
    bent: ['<b>哎呀，指針撞到底、彎掉了！</b>磁鐵猛推，電一下子太大。', '<b>Oops, the needle slammed into the end and bent!</b> Shoving the magnet hard makes a big jolt of electricity.'],
    time: ['<b>時間到！</b>法拉第的三件事還沒做完。', "<b>Time is up!</b> Faraday's three tasks are not finished yet."],
  };
  const FIX = {
    slow: ['改進：<b>來回搖快一點</b>，讓磁鐵一直穿過線圈口。', 'Fix: <b>shake faster</b> so the magnet keeps passing through the mouth of the coil.'],
    slowTurns: ['改進：手已經很快了，10 圈還是不夠。<b>多繞幾圈</b>，同樣的速度就有更多電！', 'Fix: your hand is already fast, but 10 turns is not enough. <b>Wind more turns</b> and the same speed makes more electricity!'],
    fuse: ['改進：<b>慢一點、穩一點</b>，看電量表停在綠色區就好。', 'Fix: <b>slower and steadier</b>. Just keep the meter in the green zone.'],
    fuseTurns: ['改進：圈數多，電就多。<b>輕輕慢慢地搖</b>就夠了，或改成少一點圈數。', 'Fix: more turns, more electricity. <b>Move slowly and gently</b>, or choose fewer turns.'],
    bent: ['改進：<b>慢慢推、慢慢拉</b>，指針擺一下就夠了。', 'Fix: <b>push and pull slowly</b>. A small swing of the needle is enough.'],
    time: ['改進：看下面的三件事，還沒打勾的先做。磁鐵要<b>停在線圈正中間</b>不要動。', 'Fix: check the three tasks below and do the unticked ones. Keep the magnet <b>still in the middle of the coil</b>.'],
  };
  const WIN = {
    one: ['<b>燈亮了！</b>你用磁鐵「變」出電了！這就是法拉第在 1831 年發現的<b>電磁感應</b>：磁鐵在線圈裡動，就有電。', '<b>It lit up!</b> You made electricity with a magnet! This is <b>electromagnetic induction</b>, which Faraday discovered in 1831: move a magnet in a coil and electricity flows.'],
    row: ['<b>一整排都亮了！</b>動得越快，線圈裡的磁力線變得越快，電就越多。', '<b>The whole row is lit!</b> The faster you move, the faster the field through the coil changes, and the more electricity you get.'],
    turns: ['<b>八顆全亮！</b>同樣的速度，<b>圈數越多、電越多</b>。發電廠的大發電機也是用很多很多圈的線圈。', '<b>All eight lit!</b> At the same speed, <b>more turns make more electricity</b>. The giant generators in power stations use coils with many, many turns too.'],
    faraday: ['<b>你就是法拉第！</b>推進去，指針往一邊擺；拉出來，往另一邊擺；磁鐵不動，指針就回到 0。<b>要「動」才有電！</b>那反過來，電能不能變出磁鐵呢？', '<b>You are Faraday!</b> Push in and the needle swings one way; pull out and it swings the other; keep still and it goes back to 0. <b>Only movement makes electricity!</b> So can electricity make a magnet the other way round?'],
  };
  const TASKS = [['in', '➡️', ['推進去：指針往右擺', 'Push in: needle swings right']], ['out', '⬅️', ['拉出來：指針往左擺', 'Pull out: needle swings left']], ['still', '✋', ['磁鐵停在線圈裡：指針回到 0', 'Magnet still in the coil: needle back to 0']]];
  const ROUND_TEXT = {
    lift: { ico: '🔩', name: ['吸起來、放下去', 'Grab and drop'], short: ['吸起來', 'Grab'] },
    sort: { ico: '🥫', name: ['罐子是鐵還是鋁？', 'Iron can or aluminium?'], short: ['分類', 'Sort'] },
    heavy: { ico: '⚙️', name: ['大鐵塊和趕時間', 'Big blocks, faster belt'], short: ['大鐵塊', 'Heavy'] },
  };
  const CREADY = {
    lift: ['這是一台<b>電磁鐵</b>起重機：<b>通電</b>才有磁性，<b>斷電</b>就放開。把輸送帶上的<b>鐵</b>吸起來，開到左邊的<b>鐵車</b>上面再斷電！', 'This crane has an <b>electromagnet</b>: it is magnetic only while the <b>current is on</b>, and lets go when it is <b>off</b>. Grab the <b>iron</b> off the belt, drive over the <b>iron truck</b> on the left and switch off!'],
    sort: ['回收場裡有各種罐子和金屬片。<b>猜猜看哪些吸得起來？</b>吸不起來的，就讓它滑進右邊的<b>鋁和銅</b>箱子。', 'The recycling yard has all sorts of cans and metal bits. <b>Which ones will stick?</b> Anything that will not, let it slide into the <b>aluminium and copper</b> bin on the right.'],
    heavy: ['輸送帶變快了，還有<b>大鐵塊</b>！電磁鐵一次最多吸 <b>3 份</b>，大鐵塊就占滿了，要先去倒掉再吸別的。', 'The belt is faster, and there are <b>big iron blocks</b>! The magnet holds at most <b>3 loads</b>, and a big block fills it up, so drop it off before grabbing more.'],
  };
  const NOTE = {
    grab: ['<b>吸住了！</b>電流流過線圈，鐵芯就變成磁鐵。開到<b>鐵車</b>上面，再<b>斷電</b>放下。', '<b>Got it!</b> Current flowing in the coil turns the iron core into a magnet. Drive over the <b>iron truck</b>, then <b>switch off</b>.'],
    nope: ['<b>吸不起來！</b>這是鋁或銅，磁鐵對它沒辦法。讓它滑進右邊的箱子就對了。', '<b>It will not stick!</b> That is aluminium or copper, and magnets cannot pull it. Let it slide into the bin on the right.'],
    full: ['<b>吸不下了！</b>一次最多 3 份，先去鐵車倒掉。', '<b>It is full!</b> At most 3 loads at a time. Go and drop them in the truck first.'],
    truck: ['<b>叮！</b>放進鐵車了。斷電，磁性就不見了，鐵就掉下去。', '<b>Clang!</b> Into the truck. Switch off and the magnetism disappears, so the iron falls.'],
    sorted: ['鋁和銅自己滑進箱子，<b>分好了！</b>', 'The aluminium and copper slid into their bin. <b>Sorted!</b>'],
    ground: ['<b>掉在地上了！</b>要在鐵車<b>正上方</b>才斷電。', '<b>It fell on the ground!</b> Switch off only when you are <b>right above</b> the truck.'],
    ironbin: ['<b>糟糕，鐵跑進鋁銅箱了！</b>要在它到盡頭之前吸起來。', '<b>Oh no, iron got into the aluminium and copper bin!</b> Grab it before it reaches the end.'],
    belt: ['掉回輸送帶上了，還有機會，<b>再吸一次</b>！', 'It fell back on the belt. There is still time, <b>grab it again</b>!'],
    scan: ['<b>咦，這個罐子吸得起來！</b>罐頭很多是鐵做的（外面鍍一層錫），汽水罐才是鋁做的。', '<b>Hey, this can sticks!</b> Many food cans are made of steel (iron with a thin coat of tin). Drink cans are aluminium.'],
  };
  const REC = {
    book: { ico: '📚', name: ['裝訂書的學徒', 'The bookbinder'], text: ['法拉第家裡窮，只上過很普通的學校。14 歲去當<b>裝訂書的學徒</b>，一邊裝訂一邊把書讀完，後來成了大科學家。失敗了也沒關係，繼續學！', 'Faraday’s family was poor and he had only basic schooling. At 14 he became a <b>bookbinder’s apprentice</b> and read the books he bound, and later became a great scientist. Failing is fine: keep learning!'], how: ['失敗一次', 'Fail once'] },
    ring: { ico: '⭕', name: ['法拉第的鐵環', "Faraday's iron ring"], text: ['在一個鐵環上繞兩組線圈：一邊接上電池或斷開的那一下，另一邊的指針就動了。這是第一次用磁「變」出電，也是第一個變壓器。', 'He wound two coils on an iron ring. The moment one side was connected to or disconnected from a battery, the needle on the other side moved. It was the first time magnetism made electricity, and the first transformer.'], how: ['過第 1 關', 'Clear level 1'] },
    coil: { ico: '🧲', name: ['磁鐵推進線圈', 'Magnet into a coil'], text: ['把磁鐵推進、拉出線圈，檢流計的指針就往兩邊擺；磁鐵不動，就沒有電。今天大部分的電，都是用這個原理發的。', 'Pushing a magnet in and out of a coil made the galvanometer needle swing both ways; when the magnet stood still, there was no electricity. Most of our electricity today is made this way.'], how: ['過第 4 關', 'Clear level 4'] },
    disc: { ico: '💿', name: ['轉銅盤發電', 'The spinning copper disc'], text: ['法拉第在大磁鐵的兩極之間用手轉一個銅盤，電就源源不斷地流出來。這是<b>發電機</b>的老祖宗。', 'Faraday turned a copper disc by hand between the poles of a big magnet, and current kept flowing out. It was the great-grandparent of the <b>generator</b>.'], how: ['過第 3 關', 'Clear level 3'] },
    crane: { ico: '🏗️', name: ['廢鐵場的電磁鐵', 'The scrapyard magnet'], text: ['回收場用巨大的電磁鐵吊車搬廢鐵：通電吸起來，斷電放下去。鋁和銅不會被吸，要用別的方法分開。', 'Recycling yards move scrap iron with giant electromagnet cranes: current on to grab, current off to drop. Aluminium and copper are not attracted, so they are sorted another way.'], how: ['起重機三關都過', 'Clear all 3 crane rounds'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-faraday-records', []).filter((k) => REC[k]);
  let best = load('kidsci-faraday-levels', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let cbest = load('kidsci-faraday-crane', {}); if (typeof cbest !== 'object' || !cbest || Array.isArray(cbest)) cbest = {};
  const cleared = () => Object.keys(best).map(Number).filter((i) => M.LEVELS[i]);
  const ccleared = () => Object.keys(cbest).map(Number).filter((i) => M.ROUNDS[i]);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const unlockedRound = () => { const c = ccleared(); return Math.min(M.ROUNDS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const gs = { lv: 0, s: M.start(0), stage: 'ready', result: null, turns: 10, demo: false, demoF: 1, tries: 1, fails: 0, keys: 0, drag: null, endT: 0, blown: false, stars: 0, fresh: null, showRec: null, flow: 0, acc: 0, noteT: 0 };
  const cs = { ri: 0, s: M.craneStart(0), stage: 'ready', result: null, demo: false, on: false, dir: 0, keys: 0, tx: null, note: null, noteT: 0, fails: 0, stars: 0, firstGrab: false, firstSort: false, seenScan: false, acc: 0, landed: [] };
  let craneMissions = load('kidsci-faraday-cmiss', {}); if (typeof craneMissions !== 'object' || !craneMissions) craneMissions = {};
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); gs.fresh = id; save('kidsci-faraday-records', records);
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
  // 電的「嗡——」聲：發電越多越響、越高；電磁鐵通電時是低低的嗡嗡聲
  const hum = { o: null, g: null, f: null };
  function setHum(level, freq = 90) {
    const a = level > 0 ? ac() : audio.ctx; if (!a) return;
    const t = a.currentTime;
    if (!hum.o) {
      if (level <= 0) return;
      hum.o = a.createOscillator(); hum.g = a.createGain(); hum.f = a.createBiquadFilter();
      hum.o.type = 'sawtooth'; hum.f.type = 'lowpass'; hum.f.frequency.value = 600; hum.g.gain.value = 0.0001;
      hum.o.connect(hum.f).connect(hum.g).connect(audio.out); hum.o.start();
    }
    hum.g.gain.setTargetAtTime(Math.max(0.0001, level), t, 0.06);
    hum.o.frequency.setTargetAtTime(freq, t, 0.08);
    hum.f.frequency.setTargetAtTime(300 + freq * 4, t, 0.1);
  }
  const stopSounds = () => { stopRoar(); setHum(0); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) setHum(0); });

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  // 兩個玩法的座標都是往下為正
  const VIEW = { gen: { x0: -330, x1: 330, y0: -300, y1: 200 }, crane: { x0: -336, x1: 336, y0: -300, y1: 112 } };
  // 很窄（iPhone SE）：發電的畫面往上縮，磁鐵和線圈才不會被下面的電量表蓋住
  const viewFor = (t) => (t === 'gen' && cw < 360 ? { ...VIEW.gen, y1: 330 } : VIEW[t]);
  const view = { ...VIEW.gen };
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
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, viewFor(tab)); fit();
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
  const FONT = (w, s) => `${w} ${s}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
  function sky(top, mid, low) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
  }

  // ---------- 粒子：火花、煙、彩帶 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'smoke') { p.vy -= 14 * dt; p.vx *= 1 - dt * 0.8; p.r += dt * 16; }
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vy += 260 * dt; }
      else if (p.kind === 'zap') { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'smoke') { ctx.fillStyle = `rgba(${p.col || '200,196,205'},${0.5 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,230,120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'zap') { ctx.strokeStyle = `rgba(160,240,255,${a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05); ctx.stroke(); }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-40, 40), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function sparks(x, y, n = 18, v = 160) { for (let i = 0; i < n; i++) { const a = rnd(6.28), s = rnd(v * 0.3, v); puff(x, y, Math.cos(a) * s, Math.sin(a) * s - 40, 'spark', rnd(1.4, 3), rnd(0.3, 0.8)); } }

  // ================= 玩法一：發電大挑戰 =================
  const DT = 1 / 120;
  const COIL_Y = 60, COIL_HALF = 60, COIL_R = 34, MAG_LEN = 170, MAG_H = 34, TABLE = 118, TOPWIRE = -128, FUSE_X = 150, KEY_V = 900;
  const lvNow = () => M.level(gs.lv);
  const turnsNow = () => (lvNow().choices ? gs.turns : lvNow().turns);
  const WIRE = [[-46, COIL_Y - COIL_R + 2], [-46, -56], [-262, -56], [-262, TOPWIRE], [262, TOPWIRE], [262, -56], [46, -56], [46, COIL_Y - COIL_R + 2]];
  const WIRE_LEN = WIRE.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - WIRE[i][0], p[1] - WIRE[i][1]), 0);
  function wireAt(u) {
    let d = ((u % 1) + 1) % 1 * WIRE_LEN;
    for (let i = 1; i < WIRE.length; i++) {
      const a = WIRE[i - 1], b = WIRE[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d <= l) return [mix(a[0], b[0], d / l), mix(a[1], b[1], d / l)];
      d -= l;
    }
    return WIRE[WIRE.length - 1];
  }
  function resetRound() {
    const lv = lvNow();
    if (!lv.choices) gs.turns = lv.turns;
    Object.assign(gs, { s: M.start(gs.lv, turnsNow()), stage: 'ready', result: null, demo: false, auto: false, autoShake: null, moved: false, endT: 0, blown: false, stars: 0, drag: null, keys: 0, acc: 0 });
    parts.length = 0; setHum(0);
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || gs.stage === 'play' || !M.LEVELS[i]) return;
    ac(); gs.lv = i; gs.tries = 1; gs.fails = 0; gs.showRec = null; gs.turns = M.LEVELS[i].turns; resetRound(); pop(560, 0.1); renderPanel();
  }
  function pickTurns(n) {
    const lv = lvNow(); if (!lv.choices || !lv.choices.includes(n) || gs.stage === 'play') return;
    ac(); gs.turns = n; gs.s = M.start(gs.lv, n); if (gs.stage !== 'ready') resetRound(); pop(420 + n * 6, 0.1); renderPanel();
  }
  function startRound(demo = false) {
    if (gs.stage === 'play') return;
    ac(); if (gs.stage !== 'ready') resetRound();
    gs.demo = !!demo; gs.showRec = null;
    if (demo) { gs.turns = M.demoTurns(gs.lv); gs.demoF = M.demoFreq(gs.lv, gs.turns); }
    gs.s = M.start(gs.lv, turnsNow()); gs.stage = 'play';
    tone('sine', 300, 700, 0.3, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (gs.stage === 'play') return; gs.tries++; resetRound(); startRound(); }
  function demo() { if (gs.stage === 'play') return; resetRound(); startRound(true); }
  function finishRound(r) {
    const lv = lvNow(); gs.result = r; gs.endT = 0; gs.drag = null; gs.keys = 0; gs.fresh = null; setHum(0);
    if (r === 'ok') {
      gs.stage = 'win'; gs.stars = M.stars(gs.s, lv);
      const top = lv.galvo ? [0, -170] : [0, TOPWIRE - 50];
      confetti(top[0], top[1]); ding(); setTimeout(() => ding(), 240); setTimeout(() => tone('triangle', 660, 1320, 0.35, 0.1), 420);
      floatText(lv.galvo ? T('法拉第！', 'Faraday!') : T('點亮了！', 'Lit up!'), 0, -40);
      if (!gs.demo) {
        best[gs.lv] = Math.max(best[gs.lv] || 0, gs.stars); save('kidsci-faraday-levels', best);
        if (lv.id === 'one') unlock('ring');
        if (lv.id === 'turns') unlock('disc');
        if (lv.id === 'faraday') unlock('coil');
      }
    } else {
      gs.stage = 'fail'; gs.fails++;
      if (r === 'fuse') { gs.blown = true; boom(0.45); sparks(FUSE_X, -56, 30, 220); for (let i = 0; i < 14; i++) puff(FUSE_X + rnd(-14, 14), -60, rnd(-20, 20), rnd(-50, -20), 'smoke', rnd(6, 12), rnd(1.2, 2.4), '90,86,96'); if (!reduce) shake = 0.4; }
      else if (r === 'bent') { tone('square', 900, 120, 0.4, 0.12); tone('sine', 220, 90, 0.5, 0.15, 0.05); if (!reduce) shake = 0.25; }
      else { tone('sine', 330, 110, 0.7, 0.16); }
      if (!gs.demo) unlock('book');
    }
    renderPanel();
  }
  function stepGen(dt) {
    stepParts(dt);
    const lv = lvNow();
    gs.noteT = Math.max(0, gs.noteT - dt);
    if (gs.stage === 'play') {
      gs.acc += dt;
      while (gs.acc >= DT && gs.stage === 'play') {
        gs.acc -= DT;
        let tx;
        if (gs.autoShake) tx = gs.autoShake.amp * Math.sin(2 * Math.PI * gs.autoShake.f * gs.s.t);
        else if (gs.demo || gs.auto) tx = M.autopilot(gs.s, lv, gs.demoF);
        else if (gs.keys) tx = gs.s.x + gs.keys * KEY_V * DT;
        else tx = gs.drag ? gs.drag.tx : gs.s.x;
        gs.s = M.step(gs.s, tx, DT, lv);
        if (gs.drag) gs.drag.tx = clamp(gs.drag.tx, -M.RANGE, M.RANGE);
        const end = M.checkEnd(gs.s, lv);
        if (end) { finishRound(end); break; }
      }
      if (gs.stage === 'play') {
        const s = gs.s;
        if (lv.galvo) setHum(Math.min(0.05, Math.abs(s.g) * 0.04), 70 + Math.abs(s.g) * 40);
        else setHum(Math.min(0.07, s.L / lv.fuse * 0.07), 70 + 90 * s.L / lv.fuse);
        if (!lv.galvo && s.heat > 0 && Math.random() < dt * 30) puff(FUSE_X + rnd(-12, 12), -62, rnd(-10, 10), rnd(-40, -20), 'smoke', rnd(3, 6), rnd(0.5, 1), '120,110,120');
        if (Math.abs(s.v) > 500 && Math.random() < dt * 30) puff(s.x + Math.sign(s.v) * rnd(-90, 90), COIL_Y + rnd(-14, 14), -s.v * 0.05, rnd(-20, 20), 'zap', 1, 0.3);
      }
    } else {
      // 停下來以後：電量和指針慢慢回到 0
      gs.s = { ...gs.s, L: gs.s.L * Math.max(0, 1 - dt * 3), g: gs.s.g * Math.max(0, 1 - dt * 6), v: 0 };
      gs.endT += dt;
      if (gs.stage === 'win' && gs.endT < 1.6 && Math.random() < dt * 6) sparks(rnd(-240, 240), TOPWIRE - 40, 6, 90);
    }
    gs.flow += gs.s.g * dt * 0.35;
    updateGen();
  }
  function bulb(x, y, r, b, flick) {
    const k = clamp(b, 0, 2), on = Math.min(1, k);
    if (k > 0.05) {
      const glow = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * (2.4 + k * 1.6));
      glow.addColorStop(0, `rgba(255,236,160,${0.55 * on * flick})`); glow.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, r * (2.4 + k * 1.6), 0, 7); ctx.fill();
    }
    // 燈座（螺紋）
    ctx.fillStyle = '#a7adb7'; ctx.fillRect(x - r * 0.42, y + r * 0.72, r * 0.84, r * 0.5);
    ctx.strokeStyle = '#6e747e'; ctx.lineWidth = 1.2; for (let k2 = 1; k2 < 4; k2++) { ctx.beginPath(); ctx.moveTo(x - r * 0.42, y + r * 0.72 + k2 * r * 0.12); ctx.lineTo(x + r * 0.42, y + r * 0.72 + k2 * r * 0.12); ctx.stroke(); }
    ctx.fillStyle = '#3a3f47'; ctx.beginPath(); ctx.arc(x, y + r * 1.26, r * 0.18, 0, 7); ctx.fill();
    // 玻璃
    ctx.fillStyle = `rgba(${Math.round(mix(200, 255, on))},${Math.round(mix(215, 246, on))},${Math.round(mix(230, 190, on))},${0.22 + 0.7 * on * flick})`;
    ctx.beginPath(); ctx.arc(x, y - r * 0.1, r, Math.PI * 0.78, Math.PI * 2.22); ctx.lineTo(x + r * 0.42, y + r * 0.74); ctx.lineTo(x - r * 0.42, y + r * 0.74); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
    // 燈絲
    ctx.strokeStyle = on > 0.05 ? `rgba(255,${Math.round(150 + 105 * on)},${Math.round(60 + 160 * Math.max(0, k - 1))},1)` : '#6b5a4a'; ctx.lineWidth = Math.max(1.2, r * 0.07);
    ctx.beginPath(); ctx.moveTo(x - r * 0.25, y + r * 0.7); ctx.lineTo(x - r * 0.25, y); for (let i = 0; i <= 6; i++) ctx.lineTo(x - r * 0.25 + i * r * 0.083, y - (i % 2 ? r * 0.16 : 0)); ctx.lineTo(x + r * 0.25, y + r * 0.7); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(x - r * 0.45, y - r * 0.45, r * 0.12, r * 0.25, -0.5, 0, 7); ctx.fill();
  }
  function drawMagnet(x, y) {
    const h = MAG_H, l = MAG_LEN;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.roundRect(-l / 2 + 3, -h / 2 + 5, l, h, 7); ctx.fill();
    ctx.fillStyle = '#e8453c'; ctx.beginPath(); ctx.roundRect(-l / 2, -h / 2, l / 2, h, [7, 0, 0, 7]); ctx.fill();
    ctx.fillStyle = '#3f7fe0'; ctx.beginPath(); ctx.roundRect(0, -h / 2, l / 2, h, [0, 7, 7, 0]); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(-l / 2 + 6, -h / 2 + 4, l - 12, 6);
    ctx.font = FONT(900, 20); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
    ctx.fillText('N', -l / 2 + 22, 2); ctx.fillText('S', l / 2 - 22, 2);
    ctx.restore();
  }
  function fieldLines(x, y, a) {
    if (a <= 0.02) return;
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = `rgba(148,223,225,${0.35 * a})`; ctx.lineWidth = 1.6; ctx.setLineDash([6, 7]); ctx.lineDashOffset = reduce ? 0 : -time * 30;
    for (const k of [1, 1.7, 2.5]) for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(0, 0, MAG_LEN * 0.5 + 18 * k, MAG_H * 0.5 + 22 * k, 0, d > 0 ? 0.1 : Math.PI + 0.1, d > 0 ? Math.PI - 0.1 : Math.PI * 2 - 0.1); ctx.stroke(); }
    ctx.setLineDash([]); ctx.restore();
  }
  function coil(half, turns) {
    const n = turns >= 60 ? 30 : turns >= 30 ? 20 : 10, w = COIL_HALF * 2 / n;
    const draw = (front) => {
      for (let i = 0; i < n; i++) {
        const x = -COIL_HALF + w * (i + 0.5);
        ctx.strokeStyle = front ? (i % 2 ? '#e8954f' : '#d27a35') : '#7a4320';
        ctx.lineWidth = Math.max(2.2, w * (front ? 0.78 : 0.6));
        ctx.beginPath(); ctx.ellipse(x, COIL_Y, 7, COIL_R, 0, front ? -Math.PI / 2 : Math.PI / 2, front ? Math.PI / 2 : Math.PI * 1.5); ctx.stroke();
      }
    };
    if (half === 'back') {
      ctx.fillStyle = '#5a3d22'; ctx.fillRect(-COIL_HALF, COIL_Y - COIL_R, COIL_HALF * 2, COIL_R * 2);
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(-COIL_HALF, COIL_Y - COIL_R, COIL_HALF * 2, COIL_R * 0.6);
      draw(false);
      ctx.fillStyle = '#2b1c10'; ctx.beginPath(); ctx.ellipse(-COIL_HALF, COIL_Y, 8, COIL_R, 0, 0, 7); ctx.fill();
    } else {
      draw(true);
      ctx.strokeStyle = '#c9a36a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(COIL_HALF, COIL_Y, 8, COIL_R + 1, 0, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-COIL_HALF, COIL_Y, 8, COIL_R + 1, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.fillStyle = '#6b4a2a'; for (const d of [-1, 1]) ctx.fillRect(d * 40 - 6, COIL_Y + COIL_R, 12, TABLE - COIL_Y - COIL_R);
    }
  }
  function fuse(heat, blown) {
    const x = FUSE_X, y = -56;
    ctx.fillStyle = '#9aa1ab'; ctx.fillRect(x - 32, y - 9, 10, 18); ctx.fillRect(x + 22, y - 9, 10, 18);
    ctx.fillStyle = 'rgba(220,240,255,.25)'; ctx.beginPath(); ctx.roundRect(x - 22, y - 9, 44, 18, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.2; ctx.stroke();
    const hot = clamp(heat / M.FUSE_HEAT, 0, 1);
    if (hot > 0 && !blown) { const g = ctx.createRadialGradient(x, y, 2, x, y, 40); g.addColorStop(0, `rgba(255,90,40,${0.7 * hot})`); g.addColorStop(1, 'rgba(255,90,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 40, 0, 7); ctx.fill(); }
    ctx.strokeStyle = blown ? '#2b2b2b' : `rgb(${Math.round(mix(190, 255, hot))},${Math.round(mix(190, 90, hot))},${Math.round(mix(200, 40, hot))})`; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(x - 22, y); if (blown) { ctx.lineTo(x - 5, y + 3); ctx.moveTo(x + 5, y - 3); } else ctx.lineTo(x, y + (hot > 0.3 ? Math.sin(time * 40) * 2 : 0)); ctx.lineTo(x + 22, y); ctx.stroke();
    if (blown) { ctx.fillStyle = 'rgba(30,30,30,.5)'; ctx.beginPath(); ctx.ellipse(x, y, 14, 7, 0, 0, 7); ctx.fill(); }
  }
  function galvanometer(g, bend, bent) {
    const cx = 0, cy = -150;
    ctx.fillStyle = '#5b3a22'; ctx.beginPath(); ctx.roundRect(cx - 118, cy - 112, 236, 140, 14); ctx.fill();
    ctx.fillStyle = '#3e2616'; ctx.fillRect(cx - 118, cy + 18, 236, 10);
    ctx.fillStyle = '#f1e4c4'; ctx.beginPath(); ctx.moveTo(cx - 100, cy + 8); ctx.arc(cx, cy + 8, 104, Math.PI * 1.1, Math.PI * 1.9); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c4a46a'; ctx.lineWidth = 3; ctx.stroke();
    // 刻度：中間是 0，兩邊紅色是「撞到底」
    const ang = (u) => -Math.PI / 2 + clamp(u, -1.25, 1.25) * 0.62;
    for (let k = -12; k <= 12; k++) {
      const u = k / 10, a = ang(u), r0 = k % 5 === 0 ? 76 : 84;
      ctx.strokeStyle = Math.abs(u) > 1 ? '#d2452f' : '#5a4630'; ctx.lineWidth = k % 5 === 0 ? 2.4 : 1.3;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + 8 + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * 94, cy + 8 + Math.sin(a) * 94); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(210,69,47,.5)'; ctx.lineWidth = 8;
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(cx, cy + 8, 89, ang(d * 1.0) + (d > 0 ? 0 : -0.16), ang(d * 1.0) + (d > 0 ? 0.16 : 0)); ctx.stroke(); }
    ctx.font = FONT(800, 15); ctx.fillStyle = '#3a2a1a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('0', cx, cy - 56);
    // 指針
    const u = g / bend, a = ang(u);
    ctx.strokeStyle = bent ? '#c0392b' : '#1d1d1d'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy + 8);
    if (bent) { const mid = [cx + Math.cos(a) * 50, cy + 8 + Math.sin(a) * 50]; ctx.lineTo(mid[0], mid[1]); ctx.lineTo(mid[0] + Math.cos(a + 0.9 * Math.sign(u || 1)) * 40, mid[1] + Math.sin(a + 0.9 * Math.sign(u || 1)) * 40); }
    else ctx.lineTo(cx + Math.cos(a) * 92, cy + 8 + Math.sin(a) * 92);
    ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = '#b48a3c'; ctx.beginPath(); ctx.arc(cx, cy + 8, 8, 0, 7); ctx.fill();
  }
  function drawGen() {
    const lv = lvNow(), s = gs.s, galvo = !!lv.galvo, turns = turnsNow();
    if (galvo) {
      sky('#24160d', '#3d2716', '#5a3a20');
      // 書架和燭光
      ctx.fillStyle = '#2a1a0f'; ctx.fillRect(-420, -330, 150, 450); ctx.fillRect(270, -330, 150, 450);
      const cols = ['#7a2f26', '#2f4a6b', '#6b5a2a', '#3e5a3a', '#5a3a5a'];
      for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) { ctx.fillStyle = cols[(r * 3 + k) % 5]; ctx.fillRect(-400 + k * 20, -300 + r * 100, 15, 70 + ((k * 7) % 15)); ctx.fillRect(285 + k * 20, -300 + r * 100, 15, 70 + ((k * 5) % 15)); }
      const fl = 1 + (reduce ? 0 : Math.sin(time * 9) * 0.06 + Math.sin(time * 23) * 0.04);
      const cg = ctx.createRadialGradient(-215, 70, 4, -215, 70, 160 * fl); cg.addColorStop(0, 'rgba(255,200,110,.38)'); cg.addColorStop(1, 'rgba(255,200,110,0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(-215, 70, 160 * fl, 0, 7); ctx.fill();
      ctx.fillStyle = '#efe3c8'; ctx.fillRect(-224, 76, 18, 42); ctx.fillStyle = '#ffcf6b'; ctx.beginPath(); ctx.ellipse(-215, 68, 5 * fl, 10 * fl, 0, 0, 7); ctx.fill();
      // 法拉第的筆記本
      ctx.fillStyle = '#e9dcb8'; ctx.save(); ctx.translate(200, 104); ctx.rotate(-0.12); ctx.fillRect(-40, -12, 80, 20); ctx.strokeStyle = '#8a7450'; ctx.lineWidth = 1; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-34, -8 + k * 4); ctx.lineTo(30, -8 + k * 4); ctx.stroke(); } ctx.restore();
    } else {
      sky('#0b1430', '#18264a', '#26355a');
      // 窗戶和夜空
      ctx.fillStyle = '#0a1020'; ctx.fillRect(-318, -262, 84, 100); ctx.strokeStyle = '#4a5a7a'; ctx.lineWidth = 6; ctx.strokeRect(-318, -262, 84, 100); ctx.beginPath(); ctx.moveTo(-276, -262); ctx.lineTo(-276, -162); ctx.moveTo(-318, -212); ctx.lineTo(-234, -212); ctx.stroke();
      ctx.fillStyle = '#fff'; for (const [x, y] of [[-305, -245], [-290, -225], [-262, -250], [-300, -190], [-248, -178]]) { ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(time * 1.5 + x)); ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1; ctx.fillStyle = '#f5e6b0'; ctx.beginPath(); ctx.arc(-252, -240, 9, 0, 7); ctx.fill();
      // 房間被燈照亮
      const lit = gs.stage === 'win' ? 1 : clamp(s.L / (lv.need || 1), 0, 1.4) * (gs.blown ? 0 : 1);
      if (lit > 0.05) { screen(); ctx.fillStyle = `rgba(255,214,140,${0.16 * Math.min(1, lit)})`; ctx.fillRect(0, 0, cw, ch); world(); }
    }
    // 桌子
    ctx.fillStyle = galvo ? '#6b4426' : '#7b5534'; ctx.fillRect(-2000, TABLE, 4000, 400);
    ctx.fillStyle = galvo ? '#86572f' : '#946a44'; ctx.fillRect(-2000, TABLE, 4000, 8);
    // 電線和流動的電
    ctx.strokeStyle = '#c8763a'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.beginPath(); WIRE.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,210,150,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
    const flowA = clamp(Math.abs(s.g) * 1.2, 0, 1) * (gs.blown ? 0 : 1);
    if (flowA > 0.03) {
      ctx.fillStyle = `rgba(255,248,170,${flowA})`;
      for (let k = 0; k < 26; k++) { const [x, y] = wireAt(gs.flow + k / 26); ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 7); ctx.fill(); }
    }
    // 燈泡或檢流計
    if (galvo) galvanometer(s.g, lv.bend, gs.result === 'bent');
    else {
      const n = lv.bulbs, r = n === 1 ? 34 : n === 3 ? 26 : 17, span = n === 1 ? 0 : n === 3 ? 300 : 440;
      const b = gs.blown ? 0 : gs.stage === 'win' ? Math.max(1.1, s.L / lv.need) : s.L / lv.need;
      const flick = b < 1 ? 0.75 + 0.25 * Math.sin(time * 30) : 1;
      const winFlash = gs.stage === 'win' && gs.endT < 1.6 ? 0.6 + 0.6 * Math.abs(Math.sin(gs.endT * 9)) : 0;
      for (let i = 0; i < n; i++) {
        const x = n === 1 ? 0 : -span / 2 + (span * i) / (n - 1);
        if (n > 1) { ctx.strokeStyle = '#3a3f47'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, TOPWIRE); ctx.lineTo(x, TOPWIRE - r * 0.1); ctx.stroke(); }
        bulb(x, TOPWIRE - r * 1.3, r, Math.max(b, winFlash), flick);
      }
      fuse(s.heat, gs.blown);
      label(gs.blown ? T('💥 保險絲斷了', '💥 Fuse blown') : T('保險絲', 'Fuse'), FUSE_X, -30, { size: 12, color: gs.blown ? '#ffb0a0' : '#d7dde6' });
    }
    // 線圈、磁鐵（從線圈裡穿過去）
    coil('back', turns);
    fieldLines(s.x, COIL_Y, gs.stage === 'ready' ? 0.6 : 1);
    if (Math.abs(s.v) > 300 && !reduce) { ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { const y = COIL_Y - 12 + k * 8, x0 = s.x - Math.sign(s.v) * (MAG_LEN / 2 + 6); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 - Math.sign(s.v) * (20 + Math.abs(s.v) * 0.04), y); ctx.stroke(); } }
    drawMagnet(s.x, COIL_Y);
    coil('front', turns);
    label(T(`線圈 ${turns} 圈`, `Coil: ${turns} turns`), 0, COIL_Y + COIL_R + 14, { size: 12.5, color: '#ffd9a8' });
    if (Math.abs(s.v) > 60) gs.moved = true;
    if (gs.stage === 'ready' || (gs.stage === 'play' && !gs.demo && !gs.moved)) {
      const k = reduce ? 0 : Math.sin(time * 4);
      label('👆', s.x + k * 40, COIL_Y + 6, { size: 30 });
      label('⟵  ⟶', s.x, COIL_Y - 40, { size: 20, color: '#fff3d6' });
    }
    drawParts();
    hud();
  }
  /** 上方：關卡名稱和倒數；下方（桌面上）：電量表和亮了幾秒，法拉第那關是三件事 */
  function hud() {
    const lv = lvNow(), s = gs.s;
    screen();
    const x0 = 12, x1 = cw - 62, w = cw - 24;
    label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${gs.lv + 1} 關：`, `Level ${gs.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}${gs.demo ? T('（隊長示範）', ' (Captain demo)') : ''}`, wx(x0), wy(18), { size: 15, align: 'left' });
    screen();
    const left = Math.max(0, lv.time - s.t);
    ctx.font = FONT(800, 14); ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillStyle = left < 6 && gs.stage === 'play' ? '#ff8a7a' : '#e6f2ff'; ctx.fillText(`⏱ ${Math.ceil(gs.stage === 'ready' ? lv.time : left)}${T(' 秒', 's')}`, x1, 18);
    const by = ch - 74;
    ctx.fillStyle = 'rgba(7,14,28,.78)'; ctx.beginPath(); ctx.roundRect(x0 - 4, by - 4, w + 8, 52, 10); ctx.fill();
    if (!lv.galvo) {
      const max = lv.fuse * 1.3, y = by + 2, h = 20, px = (v) => x0 + (clamp(v, 0, max) / max) * w;
      ctx.fillStyle = '#2a3546'; ctx.fillRect(x0, y, px(lv.need) - x0, h);
      ctx.fillStyle = '#1f6a3d'; ctx.fillRect(px(lv.need), y, px(lv.fuse) - px(lv.need), h);
      ctx.fillStyle = '#7a2a22'; ctx.fillRect(px(lv.fuse), y, x0 + w - px(lv.fuse), h);
      const z = M.zone(s, lv);
      ctx.fillStyle = z === 'over' ? '#ff6b5a' : z === 'ok' ? '#6dff9c' : '#ffd34d';
      ctx.fillRect(x0, y + h - 6, px(s.L) - x0, 6);
      ctx.fillStyle = '#fff'; ctx.fillRect(px(s.L) - 2, y - 3, 4, h + 6);
      ctx.font = FONT(800, 12); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#dfe7f2';
      if (px(lv.need) - x0 > 54) ctx.fillText(T('⚡ 電量', '⚡ Power'), (x0 + px(lv.need)) / 2, y + h / 2 - 3);
      ctx.fillStyle = '#c9ffdc'; ctx.fillText(T('剛剛好', 'Just right'), (px(lv.need) + px(lv.fuse)) / 2, y + h / 2 - 3);
      ctx.fillStyle = '#ffd0c8'; if (x0 + w - px(lv.fuse) > 40) ctx.fillText(T('燒斷！', 'Blow!'), (px(lv.fuse) + x0 + w) / 2, y + h / 2 - 3);
      // 亮了幾秒
      const py = by + 28, f = clamp(s.lit / lv.goal, 0, 1), bw = Math.min(w * 0.55, 260);
      ctx.fillStyle = '#0b1626'; ctx.beginPath(); ctx.roundRect(x0, py, bw, 12, 6); ctx.fill();
      ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.roundRect(x0, py, Math.max(12, bw * f), 12, 6); ctx.fill();
      ctx.font = FONT(700, 12); ctx.textAlign = 'left'; ctx.fillStyle = '#fff3d6'; ctx.fillText(T(`💡 亮了 ${s.lit.toFixed(1)} / ${lv.goal} 秒`, `💡 Lit ${s.lit.toFixed(1)} / ${lv.goal} s`), x0 + bw + 8, py + 6);
    } else {
      ctx.font = FONT(800, 13.5); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      const cell = w / 3;
      TASKS.forEach(([id, ico, t], i) => { const done = s.tasks[id]; ctx.fillStyle = done ? '#7dffa6' : '#c6d3e0'; ctx.fillText(`${done ? '✅' : '⬜'} ${ico} ${[T('推進去', 'Push in'), T('拉出來', 'Pull out'), T('停住', 'Hold still')][i]}`, x0 + 4 + i * cell, by + 22); });
    }
    world();
  }

  // ================= 玩法二：電磁鐵起重機 =================
  const DT2 = 1 / 120;
  const rNow = () => M.round(cs.ri);
  function resetCrane() {
    Object.assign(cs, { s: M.craneStart(cs.ri), stage: 'ready', result: null, demo: false, auto: false, on: false, dir: 0, keys: 0, tx: null, note: null, noteT: 0, stars: 0, acc: 0 });
    parts.length = 0; setHum(0);
  }
  function selectRound(i) {
    if (i > unlockedRound() || cs.stage === 'play' || !M.ROUNDS[i]) return;
    ac(); cs.ri = i; cs.fails = 0; resetCrane(); pop(560, 0.1); renderPanel();
  }
  function startCrane(demo = false) {
    if (cs.stage === 'play') return;
    ac(); if (cs.stage !== 'ready') resetCrane();
    cs.demo = !!demo; cs.stage = 'play'; gs.showRec = null;
    tone('sine', 260, 520, 0.3, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function craneRetry() { if (cs.stage === 'play') return; resetCrane(); startCrane(); }
  function craneDemo() { if (cs.stage === 'play') return; resetCrane(); startCrane(true); }
  function togglePower(v) {
    if (cs.stage !== 'play' || cs.demo) return;
    ac(); cs.on = v === undefined ? !cs.on : !!v;
    if (cs.on) tone('square', 120, 180, 0.12, 0.08); else tone('sine', 260, 120, 0.15, 0.08);
    renderPanel();
  }
  function craneEvent(e) {
    const say = (k) => { cs.note = k; cs.noteT = 3.2; };
    if (e.type === 'grab') {
      tone('square', 340, 200, 0.09, 0.1); sparks(e.x, M.MAG_Y + 10, 6, 80);
      if (!cs.firstGrab) { cs.firstGrab = true; craneMissions.grab = true; save('kidsci-faraday-cmiss', craneMissions); }
      if (e.kind === 'scan' && !cs.seenScan) { cs.seenScan = true; craneMissions.scan = true; save('kidsci-faraday-cmiss', craneMissions); say('scan'); } else say('grab');
    } else if (e.type === 'nope') { tone('triangle', 300, 260, 0.18, 0.08); tone('triangle', 260, 300, 0.18, 0.06, 0.12); say('nope'); }
    else if (e.type === 'full') { tone('sawtooth', 140, 120, 0.2, 0.06); say('full'); }
    else if (e.type === 'drop') { burst('bandpass', 1400, 500, 0.25, 0.08); }
    else if (e.type === 'truck') { tone('square', 220, 160, 0.12, 0.12); burst('bandpass', 2600, 1200, 0.18, 0.18, 0, 4); pop(980, 0.08); floatText('+1', e.x, -40); say('truck'); }
    else if (e.type === 'sorted') { pop(700, 0.08); if (!craneMissions.sort) { craneMissions.sort = true; save('kidsci-faraday-cmiss', craneMissions); } say('sorted'); }
    else if (e.type === 'ground' || e.type === 'ironbin' || e.type === 'wrongtruck') { tone('sawtooth', 160, 90, 0.35, 0.12); if (!reduce) shake = 0.2; floatText('❌', e.x, -10); say(e.type === 'wrongtruck' ? 'ground' : e.type); }
    else if (e.type === 'belt') { pop(300, 0.06); say('belt'); }
  }
  function finishCrane(r) {
    cs.result = r; cs.on = false; setHum(0); gs.fresh = null;
    if (r === 'ok') {
      cs.stage = 'win'; cs.stars = M.craneStars(cs.s);
      confetti(-235, -60); ding(); setTimeout(() => ding(), 240); boom(0.2);
      floatText(T('完成！', 'Done!'), 0, -120);
      if (!cs.demo) {
        cbest[cs.ri] = Math.max(cbest[cs.ri] || 0, cs.stars); save('kidsci-faraday-crane', cbest);
        if (ccleared().length >= M.ROUNDS.length) unlock('crane');
      }
    } else {
      cs.stage = 'fail'; cs.fails++; tone('sine', 330, 110, 0.7, 0.16);
      if (!cs.demo) unlock('book');
    }
    renderPanel();
  }
  function stepCrane(dt) {
    stepParts(dt);
    cs.noteT = Math.max(0, cs.noteT - dt);
    if (cs.stage === 'play') {
      cs.acc += dt;
      let changed = false;
      while (cs.acc >= DT2 && cs.stage === 'play') {
        cs.acc -= DT2;
        let inp;
        if (cs.demo || cs.auto) { inp = M.craneAuto(cs.s); if (inp.on !== cs.on) { cs.on = inp.on; changed = true; } }
        else inp = { tx: cs.dir || cs.keys ? null : cs.tx, dir: clamp(cs.dir + cs.keys, -1, 1), on: cs.on };
        const before = cs.s.score + cs.s.miss + cs.s.sorted;
        cs.s = M.craneStep(cs.s, inp, DT2, cs.ri);
        for (const e of cs.s.events) craneEvent(e);
        if (cs.s.score + cs.s.miss + cs.s.sorted !== before) changed = true;
        const end = M.craneEnd(cs.s);
        if (end) { finishCrane(end); changed = false; break; }
      }
      if (changed) renderPanel();
      if (cs.stage === 'play') setHum(cs.on ? 0.045 : 0, 60);
    }
    updateCrane();
  }
  function drawItem(it, x, bottom) {
    const k = M.KINDS[it.kind], h = k.h / 1.5, wob = it.wob > 0 && !reduce ? Math.sin(it.wob * 40) * 3 : 0;
    ctx.save(); ctx.translate(x + wob, bottom); ctx.scale(1.5, 1.5);
    switch (it.kind) {
      case 'bolt':
        ctx.fillStyle = '#7d848f'; ctx.fillRect(-15, -10, 22, 6);
        ctx.strokeStyle = '#5a616b'; ctx.lineWidth = 1; for (let i = -13; i < 7; i += 4) { ctx.beginPath(); ctx.moveTo(i, -10); ctx.lineTo(i + 2, -4); ctx.stroke(); }
        ctx.fillStyle = '#9aa1ab'; ctx.beginPath(); ctx.moveTo(7, -16); ctx.lineTo(17, -16); ctx.lineTo(19, -8); ctx.lineTo(17, 0); ctx.lineTo(7, 0); ctx.closePath(); ctx.fill(); break;
      case 'block':
        ctx.fillStyle = '#5b5f66'; ctx.fillRect(-17, -h, 34, h); ctx.fillStyle = '#787d85'; ctx.fillRect(-17, -h, 34, 5);
        ctx.fillStyle = 'rgba(160,80,40,.55)'; ctx.beginPath(); ctx.arc(-6, -8, 5, 0, 7); ctx.arc(9, -14, 3, 0, 7); ctx.fill(); break;
      case 'nail':
        ctx.fillStyle = '#9aa1ab'; ctx.fillRect(-18, -6, 34, 3); ctx.fillRect(-20, -9, 4, 9); ctx.beginPath(); ctx.moveTo(16, -6); ctx.lineTo(22, -4.5); ctx.lineTo(16, -3); ctx.fill(); break;
      case 'scan':
        ctx.fillStyle = '#c9ced5'; ctx.fillRect(-13, -h, 26, h);
        ctx.fillStyle = '#d94f3a'; ctx.fillRect(-13, -h + 8, 26, 14); ctx.fillStyle = '#fff'; ctx.font = FONT(900, 8); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🍅', 0, -h + 15);
        ctx.strokeStyle = '#8d949e'; ctx.lineWidth = 1; for (const y of [-h + 3, -4]) { ctx.beginPath(); ctx.moveTo(-13, y); ctx.lineTo(13, y); ctx.stroke(); } break;
      case 'heavy':
        ctx.fillStyle = '#4a4e55'; ctx.beginPath(); ctx.roundRect(-28, -h, 56, h, 4); ctx.fill();
        ctx.fillStyle = '#62666e'; for (let i = 0; i < 4; i++) ctx.fillRect(-22 + i * 12, -h - 6, 8, 8);
        ctx.fillStyle = 'rgba(170,90,40,.55)'; ctx.beginPath(); ctx.arc(-12, -14, 7, 0, 7); ctx.arc(14, -24, 5, 0, 7); ctx.fill();
        ctx.fillStyle = '#2f3237'; ctx.beginPath(); ctx.arc(0, -h / 2, 7, 0, 7); ctx.fill(); break;
      case 'acan': {
        const col = it.id % 2 ? '#3aa0e0' : '#e04a7a';
        ctx.fillStyle = col; ctx.fillRect(-11, -h + 3, 22, h - 6);
        ctx.fillStyle = '#d8dde3'; ctx.fillRect(-10, -h, 20, 4); ctx.fillRect(-10, -4, 20, 4);
        ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.fillRect(-7, -h + 6, 3, h - 12);
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(3, -h / 2, 4, 0, 7); ctx.fill(); break;
      }
      case 'cu':
        ctx.fillStyle = '#c56a30'; ctx.beginPath(); ctx.roundRect(-20, -h, 40, h, 3); ctx.fill();
        ctx.fillStyle = '#e8945a'; ctx.fillRect(-18, -h + 1, 36, 3); break;
      case 'foil':
        ctx.fillStyle = '#d9dee4'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28, r = 9 + ((i * 7) % 4); ctx.lineTo(Math.cos(a) * r, -8 + Math.sin(a) * r * 0.85); } ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#aab1ba'; ctx.lineWidth = 1; ctx.stroke(); break;
    }
    ctx.restore();
  }
  function drawCrane() {
    const s = cs.s;
    sky('#7fb2d9', '#c3dcec', '#e9dcc4');
    // 遠方的廢鐵山
    ctx.fillStyle = '#9a8e84'; ctx.beginPath(); ctx.moveTo(-500, 40); for (let x = -500; x <= 500; x += 50) ctx.lineTo(x, -40 - 40 * Math.abs(Math.sin(x * 0.013)) - 20 * Math.abs(Math.sin(x * 0.05))); ctx.lineTo(500, 40); ctx.fill();
    ctx.fillStyle = '#857a70'; for (let i = 0; i < 26; i++) { const x = -480 + i * 38, y = -30 - 25 * Math.abs(Math.sin(i * 1.7)); ctx.fillRect(x, y, 16 + (i % 3) * 6, 6); }
    // 地面
    ctx.fillStyle = '#6d6259'; ctx.fillRect(-2000, 44, 4000, 300); ctx.fillStyle = '#7f746a'; ctx.fillRect(-2000, 44, 4000, 6);
    // 吊車的大架子
    ctx.fillStyle = '#e0a52c';
    for (const x of [-332, 316]) { ctx.fillRect(x, -262, 16, 308); ctx.strokeStyle = '#a2731a'; ctx.lineWidth = 2; for (let y = -252; y < 40; y += 30) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 16, y + 30); ctx.stroke(); } }
    ctx.fillStyle = '#f0b83a'; ctx.fillRect(-340, -272, 680, 20);
    ctx.strokeStyle = '#a2731a'; ctx.lineWidth = 2; for (let x = -336; x < 330; x += 26) { ctx.beginPath(); ctx.moveTo(x, -272); ctx.lineTo(x + 13, -252); ctx.lineTo(x + 26, -272); ctx.stroke(); }
    // 鐵車
    const [t0, t1] = M.TRUCK;
    ctx.fillStyle = '#3c6e9e'; ctx.beginPath(); ctx.moveTo(t0, -6); ctx.lineTo(t1, -6); ctx.lineTo(t1 - 8, 30); ctx.lineTo(t0 + 8, 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2d5579'; ctx.fillRect(t0, -6, t1 - t0, 6);
    ctx.fillStyle = '#1e2329'; for (const x of [t0 + 30, t1 - 30]) { ctx.beginPath(); ctx.arc(x, 36, 10, 0, 7); ctx.fill(); }
    // 輸送帶和漏斗
    const [b0, b1] = M.BELT;
    ctx.fillStyle = '#3b3f46'; for (let x = b0 + 10; x < b1; x += 60) ctx.fillRect(x, 10, 8, 34);
    ctx.fillStyle = '#2b2e33'; ctx.beginPath(); ctx.roundRect(b0 - 6, 0, b1 - b0 + 12, 12, 6); ctx.fill();
    ctx.strokeStyle = '#555a62'; ctx.lineWidth = 2; const off = (time * rNow().speed) % 20;
    for (let x = b0 + off; x < b1; x += 20) { ctx.beginPath(); ctx.moveTo(x, 1); ctx.lineTo(x, 11); ctx.stroke(); }
    ctx.fillStyle = '#7a8088'; ctx.beginPath(); ctx.moveTo(b0 - 26, -190); ctx.lineTo(b0 + 46, -190); ctx.lineTo(b0 + 28, -120); ctx.lineTo(b0 - 8, -120); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d636b'; ctx.fillRect(b0 - 8, -120, 36, 10);
    // 鋁和銅的箱子（後面）
    const [n0, n1] = M.BIN;
    ctx.fillStyle = '#2f7a55'; ctx.beginPath(); ctx.moveTo(n0, 24); ctx.lineTo(n1, 24); ctx.lineTo(n1 - 6, 70); ctx.lineTo(n0 + 6, 70); ctx.closePath(); ctx.fill();
    // 東西
    let inTruck = 0, inBin = 0;
    const heldList = [];
    for (const it of s.items) {
      if (it.st === 'wait') continue;
      if (it.st === 'held' || it.st === 'fly') { heldList.push(it); continue; }
      let y = it.y;
      if (it.st === 'done') { const w = M.where(it.x); if (w === 'truck') y = 16 - (inTruck++ % 6) * 3; else if (w === 'bin') y = 40 - (inBin++ % 6) * 3; }
      drawItem(it, it.x, y);
    }
    ctx.fillStyle = 'rgba(47,122,85,.95)'; ctx.fillRect(n0 + 2, 34, n1 - n0 - 4, 36);
    ctx.fillStyle = 'rgba(60,110,158,.95)'; ctx.fillRect(t0 + 4, 14, t1 - t0 - 8, 16);
    label(T('🧲 鐵車', '🧲 Iron truck'), (t0 + t1) / 2, 22, { size: 14, color: '#fff' });
    label(T('鋁和銅', 'Aluminium & copper'), (n0 + n1) / 2, 52, { size: 12.5, color: '#fff' });
    label(T('輸送帶 →', 'Conveyor →'), 60, 30, { size: 12, color: '#e6e1da' });
    // 吊車和電磁鐵
    const x = s.x;
    ctx.fillStyle = '#c5862a'; ctx.beginPath(); ctx.roundRect(x - 34, -262, 68, 26, 5); ctx.fill();
    ctx.fillStyle = '#222'; for (const d of [-20, 20]) { ctx.beginPath(); ctx.arc(x + d, -262, 6, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 6, -236); ctx.lineTo(x - 6, M.MAG_Y - 34); ctx.moveTo(x + 6, -236); ctx.lineTo(x + 6, M.MAG_Y - 34); ctx.stroke();
    if (cs.on) {
      const a = 0.35 + 0.2 * Math.sin(time * 12);
      const g = ctx.createRadialGradient(x, M.MAG_Y, 6, x, M.MAG_Y + 20, 80); g.addColorStop(0, `rgba(255,230,90,${a})`); g.addColorStop(1, 'rgba(255,230,90,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, M.MAG_Y + 18, 70, 60, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(255,240,150,${a + 0.2})`; ctx.lineWidth = 2; ctx.setLineDash([5, 6]); ctx.lineDashOffset = reduce ? 0 : time * 30;
      for (const k of [1, 2]) { ctx.beginPath(); ctx.ellipse(x, M.MAG_Y, 40 + k * 10, 10 + k * 12, 0, 0.15, Math.PI - 0.15); ctx.stroke(); }
      ctx.setLineDash([]);
      // 正下方「吸得到」的範圍
      ctx.fillStyle = 'rgba(255,240,150,.12)'; ctx.fillRect(x - M.REACH, M.MAG_Y, M.REACH * 2, -M.MAG_Y + 2);
    }
    ctx.fillStyle = '#30343b'; ctx.beginPath(); ctx.roundRect(x - 54, M.MAG_Y - 36, 108, 36, [12, 12, 4, 4]); ctx.fill();
    ctx.fillStyle = '#b87333'; for (let k = 0; k < 9; k++) ctx.fillRect(x - 46 + k * 10.5, M.MAG_Y - 29, 7, 18);
    ctx.fillStyle = cs.on ? '#ffe46b' : '#5a5f68'; ctx.fillRect(x - 54, M.MAG_Y - 6, 108, 6);
    ctx.fillStyle = cs.on ? '#ffe46b' : '#6b717b'; ctx.beginPath(); ctx.arc(x + 40, M.MAG_Y - 42, 5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 40, M.MAG_Y - 38); ctx.quadraticCurveTo(x + 50, M.MAG_Y - 70, x + 6, M.MAG_Y - 120); ctx.stroke();
    for (const it of heldList) drawItem(it, it.x, it.y);
    drawParts();
    // 上方的資訊
    const r = rNow();
    label(`${ROUND_TEXT[r.id].ico} ${T(`第 ${cs.ri + 1} 關：`, `Round ${cs.ri + 1}: `)}${L(ROUND_TEXT[r.id].name)}${cs.demo ? T('（隊長示範）', ' (Captain demo)') : ''}`, wx(12), wy(18), { size: 15, align: 'left' });
    const total = M.ironCount(cs.ri);
    label(T(`🧲 鐵 ${s.score}/${total}   ♻️ 鋁銅 ${s.sorted}   ❌ ${s.miss}/${M.MAX_MISS}`, `🧲 Iron ${s.score}/${total}   ♻️ Al/Cu ${s.sorted}   ❌ ${s.miss}/${M.MAX_MISS}`), wx(12), wy(42), { size: 13.5, align: 'left', color: '#fff3d6' });
    label(cs.on ? T('⚡ 通電中：有磁性', '⚡ Current on: magnetic') : T('🔌 斷電：沒有磁性', '🔌 Current off: not magnetic'), x, M.MAG_Y - 52, { size: 13, color: cs.on ? '#ffe46b' : '#e6e9ee' });
    if (cs.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🧲 開工！」', 'Press “🧲 Start!”'), 0, -180, { size: 18, color: `rgba(40,30,20,${0.55 + 0.45 * k})`, outline: 'rgba(255,255,255,.85)' }); }
  }

  // ---------- 版面 ----------
  function genTalk() {
    const lv = lvNow(), s = gs.s;
    if (gs.stage === 'ready') {
      let t = L(READY[lv.id]);
      if (lv.choices) t += gs.turns === 10 ? T(' 現在是 <b>10 圈</b>。', ' Right now it is <b>10 turns</b>.') : T(` 現在是 <b>${gs.turns} 圈</b>。`, ` Right now it is <b>${gs.turns} turns</b>.`);
      return t;
    }
    if (gs.stage === 'win') return gs.demo ? T('看到了嗎？<b>穩穩地來回搖</b>，讓電量表一直待在綠色區。<b>換你試試看！</b>', 'See? <b>Shake steadily back and forth</b> so the meter stays in the green. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (gs.stage === 'fail') {
      const fix = gs.result === 'slow' && lv.choices && gs.turns === 10 ? FIX.slowTurns : gs.result === 'fuse' && lv.choices && gs.turns >= 30 ? FIX.fuseTurns : FIX[gs.result];
      return `${L(FAIL[gs.result])} ${L(fix)}${gs.fresh === 'book' ? T(' 你拿到一張<b>紀錄卡</b>：法拉第也是從學徒一路學起來的！', ' You got a <b>record card</b>: Faraday started out as an apprentice too!') : ''}`;
    }
    if (gs.demo) return lv.galvo ? T('看隊長：<b>慢慢推進去</b>，指針往右；<b>停住</b>，指針回到 0；<b>拉出來</b>，指針往左。', 'Watch: <b>push in slowly</b>, the needle goes right; <b>hold still</b>, it returns to 0; <b>pull out</b>, it goes left.') : T(`看隊長：選 <b>${turnsNow()} 圈</b>，<b>穩穩地來回搖</b>，電量就停在綠色區。`, `Watch: <b>${turnsNow()} turns</b>, and <b>steady shaking</b> keeps the power in the green.`);
    if (lv.galvo) {
      if (Math.abs(s.g) > lv.bend * 0.75) return T('<b>輕一點！</b>指針快撞到底了！', '<b>Gently!</b> The needle is about to slam into the end!');
      if (!s.tasks.in) return T('把磁鐵<b>慢慢推進線圈</b>，看指針往哪邊擺。', 'Push the magnet <b>slowly into the coil</b> and see which way the needle swings.');
      if (!s.tasks.still) return Math.abs(s.x) < 45 ? T('<b>停住不要動</b>……指針怎麼了？', '<b>Hold still</b>… what does the needle do?') : T('再把磁鐵推到<b>線圈正中間</b>，然後<b>停住不要動</b>。', 'Now push the magnet into the <b>middle of the coil</b> and <b>hold still</b>.');
      if (!s.tasks.out) return T('磁鐵不動，就沒有電！現在<b>慢慢拉出來</b>，指針會往哪邊？', 'No movement, no electricity! Now <b>pull it out slowly</b>. Which way will the needle go?');
      return T('<b>就快完成了！</b>', '<b>Almost there!</b>');
    }
    const z = M.zone(s, lv);
    if (z === 'over' || s.heat > 0.2) return T('<b>太大力了！</b>保險絲在發燙，<b>慢一點！</b>', '<b>Too much!</b> The fuse is getting hot. <b>Slow down!</b>');
    if (z === 'ok') return s.lit > lv.goal * 0.6 ? T('<b>快好了，保持住！</b>', '<b>Nearly there, keep it up!</b>') : T('<b>燈亮了！</b>就是這個速度，保持住！', '<b>It is lit!</b> Keep that speed!');
    if (Math.abs(s.v) < 30 && s.L < lv.need * 0.3) return Math.abs(s.x) < 45 ? T('磁鐵停在線圈裡<b>不動，就沒有電</b>！要一直<b>推進、拉出</b>。', 'A magnet resting in the coil <b>makes no electricity</b>! Keep <b>pushing in and pulling out</b>.') : T('用手指<b>左右拖</b>，把磁鐵<b>推進、拉出</b>線圈！', '<b>Drag left and right</b> to push the magnet <b>in and out</b> of the coil!');
    if (lv.choices && gs.turns === 10 && s.L > lv.need * 0.45) return T('手已經很快了還不夠……<b>10 圈</b>太少了吧？', 'You are fast, but it is still not enough… is <b>10 turns</b> too few?');
    return T('<b>再快一點！</b>電量還沒到綠色區。', '<b>Faster!</b> The power is not in the green yet.');
  }
  function craneTalk() {
    const r = rNow(), s = cs.s;
    if (cs.stage === 'ready') return L(CREADY[r.id]);
    if (cs.stage === 'win') {
      if (cs.demo) return T('看到了嗎？<b>通電吸、開過去、斷電放</b>。換你！', 'See? <b>Current on to grab, drive over, current off to drop.</b> Your turn!');
      return cs.ri < M.ROUNDS.length - 1 ? T(`<b>完成了！</b>鐵 ${s.score} 塊全部進鐵車，鋁和銅也分好了。`, `<b>Done!</b> All ${s.score} iron pieces are in the truck, and the aluminium and copper are sorted.`)
        : T('<b>你是電磁鐵起重機高手！</b>電可以變出磁鐵，想吸就吸、想放就放。廢鐵場、發電廠、馬達裡都有法拉第的魔術。', '<b>You are an electromagnet crane expert!</b> Electricity can make a magnet that grabs and lets go whenever you want. Scrapyards, power stations and motors all use Faraday’s magic.');
    }
    if (cs.stage === 'fail') return T('<b>錯了 3 次，這次先暫停。</b>記得：鐵要在到盡頭<b>之前</b>吸起來，在鐵車<b>正上方</b>才斷電。', '<b>Three mistakes, so we stop here.</b> Remember: grab iron <b>before</b> it reaches the end, and switch off only <b>right above</b> the truck.') + (gs.fresh === 'book' ? T(' 你拿到一張<b>紀錄卡</b>！', ' You got a <b>record card</b>!') : '');
    if (cs.noteT > 0 && cs.note) return L(NOTE[cs.note]);
    if (cs.demo) return T('看隊長：在鐵的正上方<b>通電</b>，吸住後開到鐵車上面，<b>斷電</b>放下。', 'Watch: <b>switch on</b> right above the iron, carry it over the truck and <b>switch off</b>.');
    const held = s.items.filter((it) => it.st === 'held').length;
    if (held && M.where(s.x) === 'truck') return cs.on ? T('<b>就是現在！按 ⚡ 斷電</b>，鐵就掉進車裡。', '<b>Now! Press ⚡ to switch off</b> and the iron drops in.') : '';
    if (held) return T('往左開到<b>鐵車</b>上面！', 'Drive left over the <b>iron truck</b>!');
    if (!cs.on) return T('開到鐵的正上方，按 <b>⚡ 通電</b>！', 'Drive right above some iron and press <b>⚡ Current on</b>!');
    return T('通電了！電磁鐵正下方的<b>鐵</b>會被吸上來。', 'Current on! <b>Iron</b> right below the magnet will jump up.');
  }
  function stars(n) { return `<span class="starline" aria-label="${T(`${n} 顆星`, `${n} stars`)}">${[0, 1, 2].map((i) => `<span class="${i < n ? '' : 'off'}">★</span>`).join('')}</span>`; }
  function dexHtml() {
    const date = (d) => (d ? d.split('-').map((v, i) => (i ? +v : v)).join('/') : T('現在', 'Today'));
    return `<div class="dex"><h3>${T('法拉第紀錄卡', 'Faraday record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${gs.fresh === r.id ? ' fresh' : ''}${gs.showRec === r.id ? ' on' : ''}" aria-pressed="${gs.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${date(r.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${gs.showRec ? `<p class="fact">${REC[gs.showRec].ico} ${records.includes(gs.showRec) ? L(REC[gs.showRec].text) : T(`還沒拿到。${L(REC[gs.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[gs.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'gen') {
      const lv = lvNow(), top = unlockedLevel(), st = gs.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${lv.choices && st !== 'play' && st !== 'win' ? `<fieldset class="turns"><legend>🌀 ${T('線圈要繞幾圈？', 'How many turns of wire?')}</legend><div class="row">${lv.choices.map((n) => `<button type="button" data-turns="${n}" aria-pressed="${gs.turns === n}"><span class="coil" style="background-size:${n >= 60 ? 2 : n >= 30 ? 3 : 6}px 100%;background:repeating-linear-gradient(90deg,#e0873e 0 ${n >= 60 ? 1 : n >= 30 ? 2 : 3}px,#7a3f16 ${n >= 60 ? 1 : n >= 30 ? 2 : 3}px ${n >= 60 ? 2 : n >= 30 ? 3 : 6}px)"></span>${T(`${n} 圈`, `${n} turns`)}</button>`).join('')}</div></fieldset>` : ''}
        ${st === 'ready' ? `<button class="cta" id="go" type="button">⚡ ${T('開始發電！', 'Start generating!')}</button>
          <div class="swipe"><span class="big" aria-hidden="true">👆</span><span>${T('在畫面上<b>左右拖</b>，把磁鐵推進、拉出線圈。', '<b>Drag left and right</b> on the picture to push the magnet in and out.')}</span></div>` : ''}
        ${st === 'play' && !gs.demo ? `<div class="pad">
            <button class="pm hold" id="left" type="button" aria-label="${T('往左拉', 'Move left')}">◀</button>
            <div class="swipe"><span class="big" aria-hidden="true">👆</span><span>${T('在畫面上<b>左右拖</b>！', '<b>Drag</b> on the picture!')}</span></div>
            <button class="pm hold" id="right" type="button" aria-label="${T('往右推', 'Move right')}">▶</button>
          </div><p class="keys">${T('鍵盤：按住 ← → 推拉磁鐵，換來換去要快', 'Keyboard: hold ← → to move the magnet, switch quickly')}</p>` : ''}
        ${lv.galvo ? `<ul class="tasks" aria-label="${T('法拉第的三件事', "Faraday's three tasks")}">${TASKS.map(([id, ico, t]) => `<li class="${gs.s.tasks[id] ? 'done' : ''}" data-task="${id}"><span class="big">${gs.s.tasks[id] ? '✅' : ico}</span>${L(t)}</li>`).join('')}</ul>` : ''}
        ${st === 'win' ? (gs.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : `<div class="result"><div class="head"><span class="big">${LEVEL_TEXT[lv.id].ico}</span><h3>${T('過關！', 'Cleared!')}<small>${T(`用了 ${gs.s.t.toFixed(1)} 秒`, `${gs.s.t.toFixed(1)} s`)}</small></h3>${stars(gs.stars)}</div></div>
          ${gs.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[gs.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[gs.lv + 1].id].name)} →`)}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：電磁鐵起重機 →', 'Next: the electromagnet crane →')}</button>`}<button class="ghost" id="retry" type="button">⟲ ${T('再玩一次，拿更多星星', 'Play again for more stars')}</button>`) : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔧 ${T('再試一次', 'Try again')}</button>${gs.fails >= 2 && !gs.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" aria-pressed="${gs.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><i>${best[i] ? '★'.repeat(best[i]) : ''}</i></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startRound());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(gs.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('crane'));
      bindHold($('#left'), (on) => { gs.keys = on ? -1 : gs.keys === -1 ? 0 : gs.keys; });
      bindHold($('#right'), (on) => { gs.keys = on ? 1 : gs.keys === 1 ? 0 : gs.keys; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      panel.querySelectorAll('[data-turns]').forEach((b) => { b.onclick = () => pickTurns(+b.dataset.turns); });
      genKey = ''; updateGen();
    } else {
      const top = unlockedRound(), st = cs.stage, s = cs.s;
      const allDone = ccleared().length >= M.ROUNDS.length;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="cgo" type="button">🧲 ${T('開工！', 'Start!')}</button>` : ''}
        ${st === 'play' ? `<div class="pad">
            <button class="pm hold" id="cleft" type="button" aria-label="${T('往左開', 'Drive left')}" ${cs.demo ? 'disabled' : ''}>◀</button>
            <button class="cta power" id="power" type="button" aria-pressed="${cs.on}" ${cs.demo ? 'disabled' : ''}>${cs.on ? `⚡ ${T('通電中（按一下斷電）', 'ON (tap for off)')}` : `🔌 ${T('按一下通電', 'Tap: current on')}`}</button>
            <button class="pm hold" id="cright" type="button" aria-label="${T('往右開', 'Drive right')}" ${cs.demo ? 'disabled' : ''}>▶</button>
          </div><p class="keys">${T('也可以在畫面上拖吊車。鍵盤：← → 開吊車、空白鍵通電／斷電', 'You can also drag the crane on the picture. Keyboard: ← → to drive, Space for current on/off')}</p>` : ''}
        ${st === 'win' ? (cs.demo ? `<button class="cta" id="cretry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : `<div class="result"><div class="head"><span class="big">${ROUND_TEXT[rNow().id].ico}</span><h3>${T('完成！', 'Done!')}<small>${T(`錯了 ${s.miss} 次`, `${s.miss} mistake${s.miss === 1 ? '' : 's'}`)}</small></h3>${stars(cs.stars)}</div></div>
          ${cs.ri < M.ROUNDS.length - 1 ? `<button class="cta next" id="nextr" type="button">${T(`下一關：${L(ROUND_TEXT[M.ROUNDS[cs.ri + 1].id].name)} →`, `Next: ${L(ROUND_TEXT[M.ROUNDS[cs.ri + 1].id].name)} →`)}</button>` : ''}<button class="ghost" id="cretry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`) : ''}
        ${st === 'fail' ? `<button class="cta" id="cretry" type="button">🔧 ${T('再試一次', 'Try again')}</button>${cs.fails >= 1 ? `<button class="ghost wide" id="cdemo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${allDone && st !== 'play' ? `<div class="badge"><span class="big">🏅</span><span><b>${T('電磁鐵起重機高手', 'Electromagnet crane expert')}</b><span>${T('三關都過了！', 'All three rounds cleared!')}</span></span></div>` : ''}
        <div class="levels three" role="group" aria-label="${T('關卡', 'Rounds')}">${M.ROUNDS.map((r, i) => `<button type="button" data-ri="${i}" aria-pressed="${cs.ri === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : ROUND_TEXT[r.id].ico}</span><span>${i + 1}. ${L(ROUND_TEXT[r.id].short)}</span><i>${cbest[i] ? '★'.repeat(cbest[i]) : ''}</i></button>`).join('')}</div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${craneMissions.grab ? 'done' : ''}">${T('通電，把第一塊鐵吸起來', 'Switch on and grab your first piece of iron')}</li>
          <li class="${craneMissions.sort ? 'done' : ''}">${T('讓鋁或銅滑進鋁銅箱', 'Let aluminium or copper slide into its bin')}</li>
          <li class="${craneMissions.scan ? 'done' : ''}">${T('發現「吸得起來的罐子」', 'Discover a can that sticks')}</li>
          <li class="${allDone ? 'done' : ''}">${T('三關都過', 'Clear all three rounds')}<em>${ccleared().length} / ${M.ROUNDS.length}</em></li>
        </ul>
        ${craneMissions.scan || allDone ? `<ul class="legend" aria-label="${T('吸得起來嗎', 'Does it stick?')}"><li class="yes">🧲 ${T('鐵塊、螺絲、釘子、罐頭（鐵）', 'Iron blocks, bolts, nails, food cans (steel)')}</li><li class="no">🚫 ${T('汽水罐、鋁箔（鋁）、銅片', 'Drink cans, foil (aluminium), copper')}</li></ul>` : ''}
        ${dexHtml()}`;
      $('#cgo')?.addEventListener('click', () => startCrane());
      $('#cretry')?.addEventListener('click', craneRetry);
      $('#cdemo')?.addEventListener('click', craneDemo);
      $('#nextr')?.addEventListener('click', () => selectRound(cs.ri + 1));
      $('#power')?.addEventListener('click', () => togglePower());
      bindHold($('#cleft'), (on) => { cs.dir = on ? -1 : cs.dir === -1 ? 0 : cs.dir; if (on) cs.tx = null; });
      bindHold($('#cright'), (on) => { cs.dir = on ? 1 : cs.dir === 1 ? 0 : cs.dir; if (on) cs.tx = null; });
      panel.querySelectorAll('[data-ri]').forEach((b) => { b.onclick = () => selectRound(+b.dataset.ri); });
      craneKey = ''; updateCrane();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { gs.showRec = gs.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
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
  let genKey = '', craneKey = '';
  function updateGen() {
    if (tab !== 'gen' || !$('#talk')) return;
    const s = gs.s, talk = genTalk(), lv = lvNow();
    const tasks = lv.galvo ? `${s.tasks.in}${s.tasks.out}${s.tasks.still}` : '';
    const key = `${talk}|${gs.stage}|${tasks}`;
    if (key === genKey) return; genKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    if (lv.galvo) for (const [id, ico] of TASKS) { const li = $(`[data-task="${id}"]`); if (li && li.classList.contains('done') !== s.tasks[id]) { li.classList.toggle('done', s.tasks[id]); li.querySelector('.big').textContent = s.tasks[id] ? '✅' : ico; if (s.tasks[id] && gs.stage === 'play') ding(); } }
    canvas?.setAttribute('aria-label', lv.galvo ? T(`法拉第的線圈和檢流計。指針 ${s.g > 0.1 ? '往右' : s.g < -0.1 ? '往左' : '在中間'}。`, `Faraday's coil and galvanometer. Needle ${s.g > 0.1 ? 'right' : s.g < -0.1 ? 'left' : 'in the middle'}.`)
      : T(`磁鐵和 ${turnsNow()} 圈的線圈，接著 ${lv.bulbs} 顆燈泡。電量 ${s.L.toFixed(1)}，綠色區 ${lv.need} 到 ${lv.fuse}；亮了 ${s.lit.toFixed(1)} 秒。`, `A magnet and a coil of ${turnsNow()} turns joined to ${lv.bulbs} bulb(s). Power ${s.L.toFixed(1)}, green zone ${lv.need} to ${lv.fuse}; lit for ${s.lit.toFixed(1)} s.`));
  }
  function updateCrane() {
    if (tab !== 'crane' || !$('#talk')) return;
    const talk = craneTalk() || $('#talk').innerHTML;
    const key = `${talk}|${cs.stage}|${cs.on}`;
    if (key === craneKey) return; craneKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const p = $('#power'); if (p) { p.setAttribute('aria-pressed', String(cs.on)); p.textContent = cs.on ? `⚡ ${T('通電中（按一下斷電）', 'ON (tap for off)')}` : `🔌 ${T('按一下通電', 'Tap: current on')}`; }
    const s = cs.s;
    canvas?.setAttribute('aria-label', T(`廢鐵場的電磁鐵起重機。${cs.on ? '通電中' : '斷電'}。鐵 ${s.score} 塊進鐵車，鋁銅 ${s.sorted} 個分好，錯 ${s.miss} 次。`, `Scrapyard electromagnet crane. Current ${cs.on ? 'on' : 'off'}. ${s.score} iron pieces in the truck, ${s.sorted} aluminium/copper sorted, ${s.miss} mistakes.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (gs.stage === 'play') resetRound();
    if (cs.stage === 'play') resetCrane();
    tab = next; stopSounds(); $('#float').replaceChildren(); parts.length = 0;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('電磁魔術秀', 'The electromagnet magic show')}</p>
          <h1>${T('法拉第的<em>發電</em>魔術', 'Faraday’s <em>power-up</em> magic')}</h1>
          <p class="sub">${T('沒有電池，只有磁鐵和一卷電線，能變出電嗎？1831 年，沒上過幾天學的法拉第做到了！', 'No battery, just a magnet and a coil of wire: can you make electricity? In 1831 Michael Faraday, who had hardly any schooling, did it!')}</p>
          <p class="safety" role="note">⚠️ ${T('插座的電很危險，<b>不要拆電器、不要把電線接到插座</b>。在家做電磁鐵用乾電池就好，通電一下就斷開，電線會發燙。', 'Wall sockets are dangerous: <b>never open appliances or connect wires to a socket</b>. Make an electromagnet with an ordinary battery only, and connect it just briefly, because the wire gets hot.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="gen" aria-selected="${tab === 'gen'}"><span class="n">1</span><span class="t">💡 ${T('發電大挑戰', 'Power-up challenge')}<small>${T('搖磁鐵，點亮燈泡', 'Shake a magnet, light the bulbs')}</small></span></button>
          <button type="button" role="tab" data-tab="crane" aria-selected="${tab === 'crane'}"><span class="n">2</span><span class="t">🏗️ ${T('電磁鐵起重機', 'Electromagnet crane')}<small>${T('通電吸、斷電放', 'Current on grabs, off drops')}</small></span></button>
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
          <h2>${T('法拉第魔術的三個祕密', 'Three secrets of Faraday’s magic')}</h2>
          <div class="steps">
            <article><div class="ico">🧲➡️⚡</div><h3>${T('磁鐵動，電就來', 'Move a magnet, get electricity')}</h3><p>${T('1831 年，法拉第把磁鐵推進、拉出線圈，接在線圈上的指針就擺動；磁鐵停住，指針就回到 0。要「動」才有電！今天大部分的電，都是發電廠用這個方法發的。', 'In 1831 Faraday pushed a magnet in and out of a coil, and the needle joined to it swung; when the magnet stopped, the needle went back to 0. Only movement makes electricity! Most of today’s electricity is made by power stations in this same way.')}</p></article>
            <article><div class="ico">🌀</div><h3>${T('越快、越多圈，電越多', 'Faster and more turns, more electricity')}</h3><p>${T('磁鐵動得越快，線圈裡的磁力線變得越快；線圈的圈數越多，每一圈的電加起來就越多。所以發電機裡有一大捆一大捆的線圈，一直轉個不停。', 'The faster the magnet moves, the faster the field through the coil changes, and every extra turn of wire adds more. That is why generators are packed with big coils that keep spinning.')}</p></article>
            <article><div class="ico">⚡➡️🧲</div><h3>${T('電也能變出磁鐵', 'Electricity can make a magnet')}</h3><p>${T('電流流過繞在鐵上的線圈，鐵就變成磁鐵；電一斷，磁性就不見。這就是「聽話的電磁鐵」。廢鐵場的大電磁鐵只吸含鐵的金屬，鋁罐和銅不會被吸。', 'Current flowing through a coil wound round iron turns the iron into a magnet; switch off and the magnetism is gone. That is the “obedient electromagnet”. Big scrapyard electromagnets pick up metals with iron in them, but not aluminium cans or copper.')}</p></article>
          </div>
          <p class="more">${T('法拉第家裡很窮，只上過很普通的學校，14 歲去當裝訂書的學徒，邊裝訂邊讀書，後來成了偉大的科學家。還有，鴿子飛很遠也找得到家，科學家認為牠們可能感覺得到地球的磁場，到現在還在研究。', 'Faraday’s family was poor and he had only basic schooling. At 14 he became a bookbinder’s apprentice, read the books he bound and grew up to be a great scientist. And pigeons find their way home from far away: scientists think they may sense the Earth’s magnetic field, and are still studying how.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：沒上過學的科學魔法師法拉第怎麼用磁鐵變出電、鴿子為什麼不會迷路，還有怎麼做一個想吸就吸、想停就停的電磁鐵。', 'This experiment game goes with this episode of Science Good Listen: how Michael Faraday, a science magician who hardly went to school, made electricity from a magnet, why pigeons do not get lost, and how to build an electromagnet that grabs and stops whenever you like.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的光與電島聽故事', 'Listen on Light & Electricity Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); genKey = ''; craneKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopSounds(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    let lastPx = 0;
    canvas.onpointerdown = (e) => {
      ac();
      try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left;
      if (tab === 'gen') {
        if (gs.stage === 'ready') startRound();
        if (gs.stage === 'play' && !gs.demo) { gs.drag = { tx: gs.s.x }; lastPx = px; }
      } else {
        if (cs.stage === 'ready') { startCrane(); return; }
        if (cs.stage === 'play' && !cs.demo) { cs.tx = wx(px); cs.dragging = true; }
      }
    };
    canvas.onpointermove = (e) => {
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left;
      if (tab === 'gen' && gs.drag) { gs.drag.tx = clamp(gs.drag.tx + (px - lastPx) / cam.s * 1.15, -M.RANGE, M.RANGE); lastPx = px; }
      else if (tab === 'crane' && cs.dragging && cs.stage === 'play') cs.tx = wx(px);
    };
    canvas.onpointerup = canvas.onpointercancel = () => { gs.drag = null; cs.dragging = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：發電——按住 ← → 推拉磁鐵；起重機——← → 開吊車、空白鍵通電／斷電
  const K_LEFT = ['ArrowLeft', 'a', 'A'], K_RIGHT = ['ArrowRight', 'd', 'D'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-ri], [data-rec], [data-turns], .cta:not(.hold):not(.power), .ghost')) return;
    const dir = K_LEFT.includes(e.key) ? -1 : K_RIGHT.includes(e.key) ? 1 : 0;
    if (tab === 'gen') {
      if (dir && gs.stage === 'ready' && onBody) startRound();
      if (dir && gs.stage === 'play' && !gs.demo) { gs.keys = dir; e.preventDefault(); }
      else if (gs.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startRound(); e.preventDefault(); }
    } else {
      if (cs.stage === 'play' && !cs.demo) {
        if (dir) { cs.keys = dir; cs.tx = null; e.preventDefault(); }
        else if (e.key === ' ' && !e.repeat && (onBody || t.id === 'power')) { if (t.id !== 'power') { togglePower(); e.preventDefault(); } }
      } else if (cs.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startCrane(); e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => {
    const dir = K_LEFT.includes(e.key) ? -1 : K_RIGHT.includes(e.key) ? 1 : 0;
    if (dir && gs.keys === dir) gs.keys = 0;
    if (dir && cs.keys === dir) cs.keys = 0;
  });
  window.addEventListener('blur', () => { gs.keys = 0; gs.drag = null; cs.keys = 0; cs.dir = 0; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = viewFor(tab), k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'gen') { stepGen(dt); drawGen(); } else { stepCrane(dt); drawCrane(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { gs.lv = unlockedLevel(); gs.turns = M.LEVELS[gs.lv].turns; gs.s = M.start(gs.lv, gs.turns); }
  if (ccleared().length) { cs.ri = unlockedRound(); cs.s = M.craneStart(cs.ri); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__faraday = { gs, cs, M, startRound, retry, demo, selectLevel, pickTurns, setTab, startCrane, craneRetry, craneDemo, selectRound, togglePower, finishRound,
    /** 自動玩一關：發電用隊長的方法（turns 可指定），起重機用自動駕駛。 */
    play(i, turns) { if (i !== undefined) { gs.lv = i; } resetRound(); if (turns) gs.turns = turns; startRound(); gs.auto = true; gs.demoF = M.demoFreq(gs.lv, turnsNow()); },
    shake(f, amp = 170) { gs.autoShake = { f, amp }; },
    playCrane(i) { if (i !== undefined) cs.ri = i; resetCrane(); startCrane(); cs.auto = true; },
    get records() { return records; }, get best() { return best; }, get cbest() { return cbest; }, get cam() { return cam; } };
})();
