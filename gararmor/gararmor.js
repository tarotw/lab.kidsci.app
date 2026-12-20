'use strict';
// 鱷雀鱔河底埋伏——像枯木一樣不動、抓時機側甩頭咬、游上水面用魚鰾吸空氣、硬鱗擋住短吻鱷、洪水來了去草地產卵（河底埋伏），
// 再到 DNA 時光機：分家多久還能生寶寶（分子時鐘）。規則和數字來自 gararmor-model.js。
(() => {
  const C = window.CONFIG, M = window.GararmorModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'hunt';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const ISLAND = C.podcast.island;

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    river: { ico: '🪵', name: ['像枯木一樣埋伏', 'Ambush like a log'], short: ['埋伏', 'Ambush'] },
    swamp: { ico: '🫧', name: ['悶熱的死水', 'Hot, still water'], short: ['死水', 'Still water'] },
    gator: { ico: '🐊', name: ['短吻鱷來巡邏', 'Alligator patrol'], short: ['短吻鱷', 'Alligator'] },
    flood: { ico: '🌊', name: ['大挑戰：洪水來產卵', 'Big challenge: flood spawning'], short: ['洪水', 'Flood'] },
  };
  const READY = {
    river: ['你是一條<b>鱷雀鱔</b>！小魚會被游來游去的大魚嚇跑。<b>停著不動</b>，你就像一根枯木，小魚會游過來躲在你旁邊；等牠游進嘴邊的<b>虛線圈</b>，按<b>「😬 甩頭咬」</b>！', 'You are an <b>alligator gar</b>! Little fish flee from a big fish that swims about. <b>Keep still</b> and you look like a log, so little fish come and hide next to you. When one swims into the <b>dotted ring</b> by your jaws, press <b>“😬 Snap”</b>!'],
    swamp: ['夏天好熱，這灘水又不流動，<b>水裡的氧氣好少</b>，用鰓呼吸不夠了！看<b>🫧 氧氣條</b>，快用完時就<b>游到水面</b>，用魚鰾大口吸空氣。', 'It is a hot summer and this water does not flow, so <b>there is very little oxygen in it</b> and your gills cannot get enough! Watch the <b>🫧 oxygen bar</b>. When it runs low, <b>swim up to the surface</b> and gulp air into your swim bladder.'],
    gator: ['小心！<b>短吻鱷</b>在水面巡邏。你全身有<b>琺瑯質硬鱗</b>，被咬到會「鏗」一聲擋住，但每被咬一次，🛡️ 就少一個。等短吻鱷<b>游遠了</b>再上去吸空氣！', 'Watch out! An <b>alligator</b> is patrolling the surface. Your body is covered in <b>ganoid scales</b>: a bite goes “clang” and bounces off, but each bite costs one 🛡️. Wait until the alligator is <b>far away</b> before you go up for air!'],
    flood: ['真實事件：2015 年春天，<b>德州三一河</b>的洪水淹了河邊的草地好久。先<b>吃 2 條魚</b>補充體力，再游到<b>淹水的草地</b>不動產卵，然後趁水還深，<b>游回左邊的河道</b>！', 'A true story: in spring 2015, floods on the <b>Trinity River in Texas</b> covered the riverside meadows for a long time. First <b>eat 2 fish</b> for energy, then swim to the <b>flooded grass</b> and keep still to lay your eggs. Then, while the water is still deep, <b>swim back to the river channel on the left</b>!'],
  };
  const FAIL = {
    hungry: ['<b>時間到，肚子還是扁扁的！</b>咕嚕咕嚕～', '<b>Time is up and your tummy is still empty!</b> Grumble, grumble!'],
    air: ['<b>氧氣用完了，頭昏眼花！</b>隊長把你撈到乾淨的水裡休息。', '<b>Out of oxygen, you feel dizzy!</b> The Captain scoops you into clean water to rest.'],
    gator: ['<b>被咬太多次了！</b>硬鱗擋住了三次，可是鱗片已經裂開，隊長趕快把你救走。', '<b>Bitten too many times!</b> Your scales blocked three bites, but now they are cracked, so the Captain whisks you away.'],
    stranded: ['<b>擱淺了！</b>洪水退了，你被困在淺淺的草地上，噗通噗通彈來彈去。', '<b>Stranded!</b> The flood went down and you are stuck flapping on the shallow grass.'],
    late: ['<b>洪水退太多了！</b>草地上的水太淺，來不及產卵。', '<b>The flood has gone down too far!</b> The water over the grass is too shallow to lay eggs now.'],
  };
  const FIX = {
    hungry: ['改進：<b>不要追</b>，游得快小魚會嚇跑。停下來等<b>🪵 偽裝</b>滿了，小魚自己會游過來；進到虛線圈再咬。', 'Fix: <b>do not chase</b>. Swimming fast scares little fish away. Stop and wait until <b>🪵 Camouflage</b> is full, and the fish will come to you. Snap when one is in the ring.'],
    air: ['改進：<b>🫧 氧氣條變黃</b>就游到水面（拖到上面，或按住「⬆ 上去」），嘴巴碰到水面就會吸空氣。', 'Fix: when the <b>🫧 oxygen bar turns yellow</b>, swim to the surface (drag upwards or hold “⬆ Up”). As soon as your snout touches the surface you gulp air.'],
    gator: ['改進：短吻鱷只在<b>水面附近</b>咬。看牠游到<b>另一邊</b>再上去吸氣，吸完馬上潛下來。', 'Fix: the alligator only bites <b>near the surface</b>. Wait until it is <b>on the other side</b> before you go up, then dive straight back down.'],
    stranded: ['改進：卵一產完就<b>馬上游回左邊的河道</b>，不要在草地上等。', 'Fix: as soon as your eggs are laid, <b>swim straight back to the channel on the left</b>. Do not wait on the grass.'],
    late: ['改進：洪水不會等你！快一點吃 2 條魚，<b>趁草地的水還深</b>去產卵。', 'Fix: the flood will not wait! Eat your 2 fish quickly and lay your eggs <b>while the water over the grass is deep</b>.'],
  };
  const CLEAR = {
    river: ['<b>咬到了！</b>鱷雀鱔是埋伏高手：慢慢靠近、停著不動，等獵物到嘴邊，再<b>往旁邊一甩頭</b>咬住。上顎有<b>兩排牙</b>，咬住了就跑不掉。', '<b>Got them!</b> Alligator gar are ambush experts: creep close, keep still, wait until prey is beside the jaws, then <b>snap the head sideways</b>. The upper jaw has <b>two rows of teeth</b>, so prey cannot wriggle free.'],
    swamp: ['<b>撐過死水了！</b>鱷雀鱔的<b>魚鰾</b>上有很多微血管，連著食道，可以像肺一樣吸空氣，所以在又熱又缺氧的水裡也活得下去。', '<b>You survived the still water!</b> An alligator gar’s <b>swim bladder</b> is full of tiny blood vessels and joined to its gut, so it can breathe air like a lung and live in hot water with little oxygen.'],
    gator: ['<b>鏗！硬鱗擋住了！</b>鱷雀鱔的鱗片外面是像牙齒琺瑯質一樣硬的<b>硬鱗質</b>，裡面是有膠原纖維的<b>骨頭</b>：外硬內韌，裂縫很難穿過去。大鱷雀鱔幾乎沒有天敵，只有短吻鱷和人類。', '<b>Clang! The scales held!</b> Each alligator gar scale has a hard outer layer of <b>ganoine</b>, like tooth enamel, over <b>bone</b> laced with collagen fibres: hard outside, tough inside, so cracks struggle to get through. Big gar have almost no enemies except alligators and people.'],
    flood: ['<b>你在洪水裡產卵成功了！</b>2015 年三一河的洪水淹得又廣又久，鱷雀鱔產卵的時間拉得很長，那年出生了很多小鱷雀鱔。洪水退太快，卵和小魚就會死掉，所以鱷雀鱔需要會淹水的河邊草地。', '<b>You spawned in the flood!</b> In 2015 the Trinity River flooded widely for a long time, so alligator gar spawned over a long season and lots of young gar hatched that year. If floods drain too fast, eggs and larvae die, so gar need riverside meadows that flood.'],
  };
  const REC = {
    teeth: { ico: '🦷', name: ['側甩頭＋雙排牙', 'Sideways snap'], text: ['芝加哥大學用高速攝影拍鱷雀鱔吃東西（2019）：牠往旁邊甩頭咬，張嘴時還會產生吸力，把獵物吸進嘴裡。上顎有兩排大牙，是雀鱔家族裡只有牠才有的。', 'The University of Chicago filmed alligator gar feeding with high-speed cameras (2019): they snap their heads sideways, and opening the jaws also sucks prey in. The upper jaw has two rows of big teeth, which only this gar has.'], how: ['過第 1 關', 'Clear level 1'], date: ['2019', '2019'] },
    lung: { ico: '🫧', name: ['魚鰾當肺', 'Bladder lung'], text: ['魚鰾裡有很多微血管，又跟食道相連。水裡氧氣不夠時，鱷雀鱔把嘴伸出水面吞一口空氣，氧氣就從魚鰾進到血液裡。', 'The swim bladder is full of tiny blood vessels and joined to the gut. When the water is short of oxygen, the gar pokes its snout out, gulps air, and oxygen passes from the bladder into its blood.'], how: ['過第 2 關', 'Clear level 2'], date: ['超能力', 'Superpower'] },
    scale: { ico: '🛡️', name: ['琺瑯質硬鱗', 'Ganoid armour'], text: ['加州大學聖地牙哥分校的邁爾斯團隊研究鱷雀鱔的鱗片（2013）：外層硬鱗質很硬，裡層的骨頭有膠原纖維、很韌。從前美洲原住民還用鱗片做箭頭。', 'Marc Meyers’ team at UC San Diego studied alligator gar scales (2013): the outer ganoine is very hard and the bone underneath, laced with collagen, is tough. Native Americans once made arrowheads from the scales.'], how: ['過第 3 關', 'Clear level 3'], date: ['2013', '2013'] },
    flood: { ico: '🌊', name: ['三一河的洪水', 'The Trinity flood'], text: ['德州的研究發現，春夏洪水把河邊草地淹得夠深（超過 1 公尺）、夠久（5 天以上），水溫在 20 到 30 度，鱷雀鱔才會產卵、小魚才長得大。2015 年就是這樣的好年。', 'Texas studies found that gar spawn, and their young survive, when spring–summer floods cover riverside meadows deep enough (over 1 metre) for long enough (5 days or more) with water at 20–30 °C. 2015 was one of those good years.'], how: ['過第 4 關', 'Clear level 4'], date: ['2015', '2015'] },
    clock: { ico: '🧬', name: ['最慢的分子時鐘', 'Slowest DNA clock'], text: ['耶魯大學的研究（2024）比了 481 種有頜脊椎動物，雀鱔的 DNA 改變得最慢。鱷雀鱔和長吻雀鱔分家超過一億年，混種寶寶在野外還能生寶寶。', 'A Yale study (2024) compared 481 kinds of jawed vertebrates and found that gar DNA changes the slowest of all. Alligator gar and longnose gar split over 100 million years ago, yet their wild hybrids can still have babies.'], how: ['完成 DNA 時光機', 'Finish the DNA time machine'], date: ['2024', '2024'] },
    egg: { ico: '🥚', name: ['有毒的卵', 'Toxic eggs'], text: ['鱷雀鱔的卵是綠色的，<b>有毒</b>，可以保護卵不被吃掉。人吃了大約一小時會噁心、嘔吐、肚子痛，沒有解毒劑。千萬不要吃！', 'Alligator gar eggs are green and <b>toxic</b>, which protects them from being eaten. People who eat them feel sick, vomit and get tummy aches about an hour later, and there is no antidote. Never eat them!'], how: ['失敗一次就拿到', 'Fail once to get it'], date: ['保命', 'Defence'] },
  };
  const PAIR_TEXT = {
    dog: { a: '🐺', b: '🐕', name: ['狼和狗', 'Wolf and dog'], when: ['大約幾萬年前', 'Some tens of thousands of years ago'], baby: ['狼狗混種', 'Wolf-dog hybrids'],
      why: ['狗是人從狼馴化來的，分家才幾萬年，DNA 幾乎一樣。狼和狗的寶寶<b>可以再生寶寶</b>。', 'People tamed dogs from wolves only some tens of thousands of years ago, so their DNA is almost the same. Wolf-dog pups <b>can have babies of their own</b>.'] },
    mule: { a: '🐴', b: '🐴', grayB: true, name: ['馬和驢', 'Horse and donkey'], when: ['大約 400 多萬年前', 'Over 4 million years ago'], baby: ['騾子', 'A mule'],
      why: ['馬和驢的共同祖先活在 400 多萬年前。牠們的寶寶叫<b>騾子</b>，很強壯，可是<b>通常不能再生寶寶</b>：DNA 已經差太多了。', 'Horses and donkeys shared an ancestor over 4 million years ago. Their baby is a <b>mule</b>: strong, but <b>usually unable to have babies</b>. Their DNA has drifted too far apart.'] },
    gar: { a: 'gar', b: 'lng', name: ['鱷雀鱔和長吻雀鱔', 'Alligator gar and longnose gar'], when: ['超過 1 億年前', 'Over 100 million years ago'], baby: ['雀鱔混種', 'Gar hybrids'],
      why: ['分家超過<b>一億年</b>，比人類和大象分家還久！可是雀鱔的分子時鐘走得超級慢，DNA 只差一點點，混種寶寶在野外<b>還能生寶寶</b>。', 'They split over <b>100 million years ago</b>, even longer ago than people and elephants! But the gar DNA clock ticks so slowly that their DNA barely differs, and wild hybrids <b>can still have babies</b>.'] },
  };

  // ---------- 狀態 ----------
  const KEY = 'kidsci-gararmor';
  let records = load(`${KEY}-records`, []).filter((k) => REC[k]);
  let best = load(`${KEY}-stars`, {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let clockDone = !!load(`${KEY}-clock`, false);
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const DEMO_SEED = [6, 5, 4, 6];
  const hg = { lv: 0, s: M.start(0, 1), stage: 'ready', demo: false, auto: false, ptr: null, keys: { l: 0, r: 0, u: 0, d: 0 }, hold: { up: false, down: false }, biteReq: false, acc: 0, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, slow: 0, flash: 0, camX: 0, hint: {}, result: null };
  const ck = { q: 0, stage: 'guess', p: 0, guess: null, holding: false, right: 0, seen: [], whatif: false, done: clockDone };
  function unlock(id) { if (records.includes(id)) return false; records.push(id); hg.fresh = id; save(`${KEY}-records`, records); return true; }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
        audio.out = a.createGain(); audio.out.gain.value = 0.6; audio.out.connect(comp).connect(a.destination);
        const n = a.sampleRate, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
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
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(type, f0, f1, dur, gain, delay = 0, q = 0.7) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  }
  const pop = (f = 520, g = 0.14) => tone('sine', f, f * 0.4, 0.18, g);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (p) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(p); } catch { /* 沒有震動也沒關係 */ } };
  const chomp = () => { burst('bandpass', 2400, 700, 0.09, 0.5, 0, 1.2); tone('square', 180, 70, 0.12, 0.16); buzz(35); };
  const whoosh = () => burst('bandpass', 500, 1800, 0.16, 0.22, 0, 0.8);
  const gulp = () => { for (let k = 0; k < 3; k++) tone('sine', 240 + k * 90, 620 + k * 120, 0.09, 0.12, k * 0.08); };
  const clang = () => { tone('triangle', 1250, 1180, 0.5, 0.22); tone('sine', 1870, 1800, 0.4, 0.12); burst('highpass', 3000, 2400, 0.12, 0.3); tone('sine', 120, 50, 0.3, 0.3); buzz([60, 30, 90]); };
  const wah = () => { tone('sawtooth', 330, 220, 0.3, 0.08); tone('sawtooth', 300, 150, 0.5, 0.08, 0.3); buzz([80, 50, 120]); };

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  let hudH = 70;   // 左上角資訊框的高度：水面放在它下面，鱷雀鱔浮上來吸氣時不會被擋住
  let cam = { s: 50, ox: 0, oy: 0 };
  const VIEW = { x0: -500, x1: 500, y0: -330, y1: 330 };   // DNA 時光機的虛擬畫面
  const VIEW_N = { x0: -315, x1: 315, y0: -330, y1: 330 }; // 手機（畫面比較窄）
  const tall = () => cw / ch < 1.3;
  function fit() {
    if (tab === 'hunt') {
      const top = Math.max(hudH + 14, ch * 0.12), U = clamp((ch - top) / (M.DEPTH + 0.25), 20, 90), viewW = cw / U;
      let ox;
      if (viewW >= M.W + 0.4) ox = (cw - M.W * U) / 2;
      else { const want = clamp(hg.s.x - viewW / 2, -0.2, M.W + 0.2 - viewW); hg.camX += (want - hg.camX) * (reduce ? 1 : 0.12); hg.camX = clamp(hg.camX, -0.2, M.W + 0.2 - viewW); ox = -hg.camX * U; }
      cam = { s: U, ox, oy: top };
      return;
    }
    const V = tall() ? VIEW_N : VIEW, w = V.x1 - V.x0, h = V.y1 - V.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (V.x0 + w / 2) * s, oy: ch / 2 - (V.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 420;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
  }
  function world() { const j = shake > 0 && !reduce ? 7 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function label(text, x, y, { size = 13, color = '#fff', align = 'center', weight = 800, outline = 'rgba(6,18,14,.88)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = cw - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    const px = clamp(sx(x), lo, Math.max(lo, hi)), py = clamp(sy(y), 12, ch - 12);
    ctx.lineWidth = 4; ctx.strokeStyle = outline; ctx.strokeText(text, px, py); ctx.fillStyle = color; ctx.fillText(text, px, py);
    world();
  }
  function floatText(text, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === text);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span');
    el.dataset.t = text; el.textContent = text; if (big) el.className = 'big';
    el.style.left = `${clamp(sx(x), 100, cw - 100)}px`; el.style.top = `${clamp(sy(y), 80, ch - 50) + live.length * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col, g = 1) { if (parts.length < 400) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, g, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'bubble') { p.vy -= 1.5 * dt; p.vx *= 1 - dt; if (p.y < M.waterY(hg.lv, hg.s.t) && tab === 'hunt') p.life = 0; }
      else if (p.kind === 'confetti') { p.vy += 2.5 * p.g * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vy += 3 * dt; }
      else if (p.kind === 'ring') p.r += dt * 1.6;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'bubble') { ctx.strokeStyle = `rgba(220,245,255,${0.8 * a})`; ctx.lineWidth = p.r * 0.25; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (p.kind === 'ring') { ctx.strokeStyle = `rgba(255,255,255,${0.6 * a})`; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.25, 0, 0, 7); ctx.stroke(); }
    }
  }
  function confetti(x, y, k = 1) {
    const cols = ['#ffd34d', '#ff8a3d', '#9fe3b4', '#94dfe1', '#ed9fba', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(2, 6) * k; puff(x + rnd(-0.5, 0.5) * k, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(0.06, 0.11) * k, rnd(1.4, 2.4), cols[i % cols.length], k); }
  }
  function bubbles(x, y, n = 8) { for (let i = 0; i < n; i++) puff(x + rnd(-0.25, 0.25), y + rnd(-0.1, 0.2), rnd(-0.3, 0.3), rnd(-1.2, -0.3), 'bubble', rnd(0.05, 0.12), rnd(0.8, 1.6)); }

  // ---------- 玩法一：河底埋伏 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(hg.lv);
  function resetHunt(seed) {
    Object.assign(hg, { s: M.start(hg.lv, seed ?? Math.floor(Math.random() * 1e9)), stage: 'ready', demo: false, auto: false, ptr: null, biteReq: false, acc: 0, endT: 0, stars: 0, newBest: false, slow: 0, flash: 0, hint: {}, result: null });
    hg.hold = { up: false, down: false }; hg.keys = { l: 0, r: 0, u: 0, d: 0 };
    hg.camX = clamp(hg.s.x - 4, 0, M.W); parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || hg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); hg.lv = i; hg.tries = 1; hg.showRec = null; resetHunt(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startHunt(demo = false) {
    if (hg.stage === 'play') return;
    ac(); if (hg.stage !== 'ready') resetHunt();
    hg.demo = !!demo; hg.stage = 'play'; hg.showRec = null; hg.fresh = null;
    whoosh(); renderPanel(); scrollToGame();
  }
  function retry() { if (hg.stage === 'play') return; hg.tries++; resetHunt(); startHunt(); }
  function demo() { if (hg.stage === 'play') return; resetHunt(DEMO_SEED[hg.lv]); startHunt(true); }
  function bite() { if (hg.stage !== 'play' || hg.demo || hg.auto) return; ac(); hg.biteReq = true; }
  function finish(res) {
    const s = hg.s; hg.endT = 0; hg.ptr = null; hg.hold = { up: false, down: false };
    hg.result = res;
    if (res === 'win') {
      hg.stage = 'win'; hg.stars = M.stars(s);
      confetti(s.x, s.y - 0.6, 1.1); ding(); setTimeout(ding, 240); setTimeout(() => pop(1560, 0.1), 480); buzz([40, 40, 80]);
      floatText(lvNow().flood ? T('產卵成功！', 'Eggs laid!') : T('吃飽了！', 'Full tummy!'), s.x, s.y - 1.5, true);
      if (!hg.demo) {
        hg.newBest = hg.stars > (best[hg.lv] || 0);
        if (hg.newBest) { best[hg.lv] = hg.stars; save(`${KEY}-stars`, best); }
        unlock(['teeth', 'lung', 'scale', 'flood'][hg.lv]);
      }
    } else {
      hg.stage = 'fail'; wah(); shake = 0.3;
      const FT = { hungry: ['😩 咕嚕咕嚕', '😩 Grumble!'], air: ['😵 頭昏昏', '😵 Dizzy!'], gator: ['💥 鱗片裂了', '💥 Scales cracked'], stranded: ['🐟 擱淺了', '🐟 Stranded!'], late: ['🌊 水退了', '🌊 Too shallow'] };
      floatText(L(FT[res]), s.x, s.y - 1.2, true);
      if (!hg.demo) unlock('egg');
    }
    renderPanel();
  }
  function inputNow() {
    if (hg.demo || hg.auto) return M.autopilot(hg.s);
    const inp = { bite: hg.biteReq };
    if (hg.ptr) { inp.tx = hg.ptr.x; inp.ty = hg.ptr.y; }
    else {
      const ax = hg.keys.r - hg.keys.l, ay = (hg.keys.d || hg.hold.down ? 1 : 0) - (hg.keys.u || hg.hold.up ? 1 : 0);
      if (ax || ay) { inp.ax = ax; inp.ay = ay; }
    }
    return inp;
  }
  function stepHunt(dt) {
    stepParts(dt);
    if (hg.stage === 'play') {
      hg.slow = Math.max(0, hg.slow - dt);
      const sdt = dt * (hg.slow > 0 && !reduce ? 0.35 : 1);
      hg.acc += sdt;
      let first = true;
      while (hg.acc >= DT && hg.stage === 'play') {
        hg.acc -= DT;
        const inp = inputNow();
        if (!first) inp.bite = false;
        if (inp.bite) hg.biteReq = false;
        first = false;
        const before = hg.s;
        hg.s = M.step(hg.s, inp, DT);
        const s = hg.s;
        for (const e of s.ev) onEvent(e, before, s);
        if (s.res) { finish(s.res); break; }
      }
      hg.biteReq = false;
      // 有時候冒泡泡（鰓）
      if (Math.random() < dt * 1.2) bubbles(hg.s.x + hg.s.dir * 0.6, hg.s.y - 0.1, 1);
    } else if (hg.stage === 'win' || hg.stage === 'fail') hg.endT += dt;
    hg.flash = Math.max(0, hg.flash - dt * 2.5);
    updateHunt();
  }
  function onEvent(e, before, s) {
    const b = M.biteCenter(s);
    if (e === 'catch' || e === 'catchbig') {
      chomp(); hg.slow = 0.35; hg.flash = 0.6; shake = 0.12;
      for (let i = 0; i < 14; i++) { const a = rnd(6.28), v = rnd(1, 3); puff(b.x, b.y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(0.03, 0.06), rnd(0.3, 0.7), i % 2 ? '#e8f4ff' : '#ffe27a'); }
      floatText(`${e === 'catchbig' ? '🐟🐟' : '🐟'} +1`, b.x, b.y - 1, false);
      if (!hg.hint.teeth) { hg.hint.teeth = true; setTimeout(() => floatText(T('🦷 雙排牙咬住了！', '🦷 Two rows of teeth!'), b.x, b.y + 1.5), 250); }
    } else if (e === 'miss') {
      whoosh(); tone('sine', 300, 160, 0.2, 0.08);
      floatText(T('咬空了！魚嚇跑了', 'Missed! They fled'), b.x, b.y - 1);
    } else if (e === 'scare') {
      if (!hg.hint.scare) { hg.hint.scare = true; floatText(T('😱 游太快，魚嚇跑了', '😱 Too fast, fish fled'), s.x, s.y - 1.4); }
    } else if (e === 'gulp') {
      gulp(); bubbles(b.x, M.waterY(hg.lv, s.t) + 0.2, 10); puff(b.x, M.waterY(hg.lv, s.t), 0, 0, 'ring', 0.2, 0.9);
      floatText(T('🫧 大口吸空氣！', '🫧 Gulp of air!'), b.x, s.y - 0.4);
    } else if (e === 'clang') {
      clang(); hg.slow = 0.5; hg.flash = 0.9; shake = 0.45;
      for (let i = 0; i < 24; i++) { const a = rnd(6.28), v = rnd(1.5, 4); puff(s.x, s.y - 0.2, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(0.03, 0.07), rnd(0.3, 0.8), i % 3 ? '#fff6c8' : '#9fe3ff'); }
      floatText(T('鏗！硬鱗擋住了！', 'CLANG! Scales held!'), s.x, s.y - 1.5, true);
    } else if (e === 'eggs') {
      ding(); buzz([30, 30, 30]); for (let i = 0; i < 18; i++) puff(s.x + rnd(-1, 1), s.y + rnd(0, 0.5), rnd(-0.5, 0.5), rnd(-0.4, 0.2), 'spark', 0.06, 1.2, '#7fe07a');
      floatText(T('🥚 卵黏在草上了！快回河道', '🥚 Eggs stuck on the grass! Back to the channel'), s.x, s.y - 1.4, true);
    }
  }

  // ---------- 畫河 ----------
  const THEME = {
    river: { sky: ['#8fd3f4', '#cdeefa'], water: ['#3f9fc4', '#155270', '#0b2d40'], ground: '#a08a5c', ground2: '#6e5c3a', haze: 0 },
    swamp: { sky: ['#f6d58a', '#f9ecc0'], water: ['#6f8a3e', '#3b5226', '#1d2c14'], ground: '#5e4f2c', ground2: '#3a3018', haze: 0.25 },
    gator: { sky: ['#f08a5d', '#f9c98a'], water: ['#4f7357', '#2a4434', '#12221a'], ground: '#5a4a2c', ground2: '#33291a', haze: 0.12 },
    flood: { sky: ['#9fb4c8', '#d8e2ea'], water: ['#9a8452', '#62522f', '#3a2f1a'], ground: '#6b7d3a', ground2: '#4a5626', haze: 0.18 },
  };
  function drawRiver() {
    const lv = lvNow(), th = THEME[lv.id], s = hg.s, wt = M.waterY(hg.lv, s.t);
    const x0 = wx(0) - 1, x1 = wx(cw) + 1;
    // 天空
    const skyTop = wy(0) - 0.5;
    let g = ctx.createLinearGradient(0, skyTop, 0, wt);
    g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]); ctx.fillStyle = g; ctx.fillRect(x0, skyTop, x1 - x0, wt - skyTop);
    // 遠方的樹（岸邊）
    ctx.fillStyle = lv.id === 'gator' ? '#3c4a2c' : lv.id === 'swamp' ? '#5d6b33' : '#4f7a4a';
    ctx.beginPath(); ctx.moveTo(x0, wt); for (let x = Math.floor(x0); x <= x1; x += 0.5) ctx.lineTo(x, wt - 0.35 - 0.25 * Math.abs(Math.sin(x * 1.7)) - 0.15 * Math.sin(x * 0.6)); ctx.lineTo(x1, wt); ctx.fill();
    if (lv.id === 'swamp' || lv.id === 'gator') { // 枯樹
      ctx.strokeStyle = '#3a2f1e'; ctx.lineWidth = 0.09;
      for (const tx of [2.2, 9.5, 14.2]) { ctx.beginPath(); ctx.moveTo(tx, wt); ctx.lineTo(tx + 0.1, wt - 0.95); ctx.lineTo(tx + 0.45, wt - 1.1); ctx.moveTo(tx + 0.08, wt - 0.6); ctx.lineTo(tx - 0.3, wt - 0.85); ctx.stroke(); }
    }
    if (lv.id === 'river' || lv.id === 'flood') { ctx.fillStyle = 'rgba(255,255,255,.8)'; for (const [cx, cy, w] of [[3, -0.75, 1.4], [11, -0.85, 1.8]]) { ctx.beginPath(); ctx.ellipse(cx + Math.sin(time * 0.1) * 0.5, cy, w * 0.5, 0.16, 0, 0, 7); ctx.ellipse(cx + 0.3, cy - 0.1, w * 0.3, 0.14, 0, 0, 7); ctx.fill(); } }
    if (lv.id === 'swamp') { ctx.fillStyle = 'rgba(255,240,170,.9)'; ctx.beginPath(); ctx.arc(13, -0.6, 0.3, 0, 7); ctx.fill(); }
    // 水
    g = ctx.createLinearGradient(0, wt, 0, M.DEPTH);
    g.addColorStop(0, th.water[0]); g.addColorStop(0.45, th.water[1]); g.addColorStop(1, th.water[2]);
    ctx.fillStyle = g; ctx.fillRect(x0, wt, x1 - x0, M.DEPTH + 1 - wt);
    // 光線
    if (lv.id === 'river') { ctx.fillStyle = 'rgba(255,255,255,.06)'; for (let k = 0; k < 6; k++) { const bx = k * 3 + Math.sin(time * 0.3 + k) * 0.4; ctx.beginPath(); ctx.moveTo(bx, wt); ctx.lineTo(bx + 0.8, wt); ctx.lineTo(bx + 2.2, M.DEPTH); ctx.lineTo(bx + 1.2, M.DEPTH); ctx.fill(); } }
    if (th.haze) { ctx.fillStyle = `rgba(80,90,40,${th.haze * (0.7 + 0.3 * Math.sin(time))})`; for (let k = 0; k < 14; k++) { ctx.beginPath(); ctx.arc((k * 1.37 + time * 0.08) % 17 - 0.5, wt + 0.8 + (k * 0.71) % 5, 0.03, 0, 7); ctx.fill(); } }
    // 水面的波浪
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 0.05; ctx.beginPath();
    for (let x = Math.floor(x0); x <= x1; x += 0.2) { const y = wt + 0.03 * Math.sin(x * 3 + time * 2); if (x === Math.floor(x0)) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
    // 河底
    ctx.fillStyle = th.ground; ctx.beginPath(); ctx.moveTo(x0, M.DEPTH + 2);
    for (let x = Math.floor(x0); x <= x1; x += 0.25) ctx.lineTo(x, M.groundY(hg.lv, clamp(x, 0, M.W)) + 0.06 * Math.sin(x * 2.3));
    ctx.lineTo(x1, M.DEPTH + 2); ctx.fill();
    ctx.fillStyle = th.ground2; for (let x = 0.3; x < M.W; x += 0.9) { const gy = M.groundY(hg.lv, x); ctx.beginPath(); ctx.ellipse(x, gy + 0.25, 0.22, 0.08, 0, 0, 7); ctx.fill(); }
    // 水草、沉木
    for (let k = 0; k < 9; k++) {
      const px = 0.8 + k * 1.83, gy = M.groundY(hg.lv, px);
      if (lv.flood && px > 6.5) continue;
      ctx.strokeStyle = lv.id === 'swamp' ? '#5c7a2a' : '#3f8a4c'; ctx.lineWidth = 0.07;
      for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.moveTo(px + j * 0.12, gy); ctx.quadraticCurveTo(px + j * 0.12 + 0.2 * Math.sin(time * 1.3 + k + j), gy - 0.5, px + j * 0.1 + 0.15 * Math.sin(time + k), gy - 0.9 - j * 0.15); ctx.stroke(); }
    }
    if (!lv.flood) { ctx.fillStyle = '#4b3a24'; ctx.save(); ctx.translate(11.6, M.DEPTH - 0.18); ctx.rotate(-0.08); ctx.fillRect(-1.1, -0.14, 2.2, 0.28); ctx.fillStyle = '#6b5434'; ctx.beginPath(); ctx.ellipse(1.1, 0, 0.08, 0.14, 0, 0, 7); ctx.fill(); ctx.restore(); }
    // 洪氾區的草
    if (lv.flood) {
      for (let x = 6.8; x < M.W + 0.5; x += 0.22) {
        const gy = M.groundY(hg.lv, clamp(x, 0, M.W)), inG = x >= M.GRASS[0] && x <= M.GRASS[1], hgt = inG ? 1.1 + 0.25 * Math.sin(x * 5) : 0.45;
        ctx.strokeStyle = inG ? '#6fae3d' : '#7f9a3e'; ctx.lineWidth = 0.06;
        ctx.beginPath(); ctx.moveTo(x, gy); ctx.quadraticCurveTo(x + 0.15 * Math.sin(time * 1.4 + x), gy - hgt * 0.6, x + 0.1 * Math.sin(time + x * 2), gy - hgt); ctx.stroke();
      }
      if (s.spawned || s.lay > 0) { // 黏在草上的卵（綠色的）
        const n = Math.round((s.spawned ? 1 : s.lay / M.LAY_T) * 26);
        for (let k = 0; k < n; k++) { const ex = 11.6 + (k * 0.137) % 2.4, ey = M.groundY(hg.lv, ex) - 0.2 - ((k * 0.31) % 0.8); ctx.fillStyle = '#9ae35b'; ctx.beginPath(); ctx.arc(ex, ey, 0.05, 0, 7); ctx.fill(); }
      }
      // 標示：淹水草地、河道
      if (hg.stage !== 'ready') {
        const gx = (M.GRASS[0] + M.GRASS[1]) / 2;
        if (!s.spawned) { ctx.setLineDash([0.15, 0.12]); ctx.strokeStyle = s.caught >= lv.goal ? `rgba(160,255,120,${0.6 + 0.4 * Math.sin(time * 5)})` : 'rgba(255,255,255,.35)'; ctx.lineWidth = 0.05; ctx.strokeRect(M.GRASS[0], M.groundY(hg.lv, gx) - 1.5, M.GRASS[1] - M.GRASS[0], 1.4); ctx.setLineDash([]); }
        label(T('🌾 淹水的草地', '🌾 Flooded grass'), gx, Math.max(wt + 0.35, M.groundY(hg.lv, gx) - 1.75), { size: narrow ? 12 : 13, color: '#e9ffd0' });
        label(T('⬅ 河道', '⬅ Channel'), 2.2, wt + 0.5, { size: narrow ? 12 : 13, color: s.spawned ? '#ffe27a' : '#d9eef8' });
      }
    }
  }
  /** 鱷雀鱔：側面，長長的身體、菱形的硬鱗、短吻鱷一樣的寬嘴。open 0–1 張嘴；k 大小。 */
  function drawGar(x, y, dir, { open = 0, cam = 0, k = 1, hurt = 0, slim = false } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * k, k);
    const bh = slim ? 0.75 : 1;   // 長吻雀鱔比較瘦
    // 尾鰭、背鰭、臀鰭
    ctx.fillStyle = '#4e4a26';
    ctx.beginPath(); ctx.moveTo(-1.02, -0.02); ctx.quadraticCurveTo(-1.45, -0.32 * bh, -1.42, 0.02); ctx.quadraticCurveTo(-1.45, 0.3 * bh, -1.02, 0.06); ctx.fill();
    const fl = Math.sin(time * 6) * 0.03;
    ctx.beginPath(); ctx.moveTo(-0.55, -0.19 * bh); ctx.quadraticCurveTo(-0.72, -0.42 * bh + fl, -0.92, -0.12 * bh); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-0.5, 0.2 * bh); ctx.quadraticCurveTo(-0.7, 0.42 * bh - fl, -0.9, 0.14 * bh); ctx.fill();
    // 身體
    const body = new Path2D();
    body.moveTo(-1.05, 0.0); body.quadraticCurveTo(-0.45, -0.3 * bh, 0.55, -0.2 * bh); body.lineTo(0.55, 0.17 * bh); body.quadraticCurveTo(-0.45, 0.3 * bh, -1.05, 0.06); body.closePath();
    const g = ctx.createLinearGradient(0, -0.3, 0, 0.3);
    g.addColorStop(0, hurt ? '#a06040' : '#5b5a30'); g.addColorStop(0.55, '#8d8a52'); g.addColorStop(1, '#d8d1a4');
    ctx.fillStyle = g; ctx.fill(body);
    // 菱形硬鱗（斜斜的格子）
    ctx.save(); ctx.clip(body); ctx.strokeStyle = 'rgba(40,36,14,.45)'; ctx.lineWidth = 0.018;
    for (let a = -1.6; a < 1.2; a += 0.11) { ctx.beginPath(); ctx.moveTo(a, -0.4); ctx.lineTo(a + 0.4, 0.4); ctx.moveTo(a + 0.4, -0.4); ctx.lineTo(a, 0.4); ctx.stroke(); }
    ctx.fillStyle = 'rgba(30,28,10,.55)'; for (const [px, py] of [[-0.85, -0.04], [-0.7, 0.08], [-0.55, -0.1], [-0.35, 0.05], [-0.15, -0.12], [0.05, 0.02], [0.25, -0.1]]) { ctx.beginPath(); ctx.arc(px, py * bh, 0.035, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,230,.18)'; ctx.fillRect(-1.1, -0.3, 1.7, 0.08);
    if (cam > 0) { ctx.fillStyle = `rgba(92,70,40,${0.35 * cam})`; ctx.fill(body); }
    ctx.restore();
    // 胸鰭
    ctx.fillStyle = '#6c6636'; ctx.beginPath(); ctx.moveTo(0.35, 0.12); ctx.quadraticCurveTo(0.2, 0.34 + fl, 0.05, 0.2); ctx.fill();
    // 嘴巴：上顎、下顎（張開的時候看到兩排牙）
    const snout = slim ? 1.75 : 1.3, sh = slim ? 0.07 : 1;
    const hinge = [0.55, 0.0];
    ctx.save(); ctx.translate(...hinge); ctx.rotate(-open * 0.45);
    ctx.fillStyle = '#5f5b2f'; ctx.beginPath(); ctx.moveTo(0, -0.2 * bh); ctx.quadraticCurveTo(0.35, -0.16 * (slim ? 0.5 : 1), snout - 0.55, -0.05 * (slim ? 0.6 : 1)); ctx.quadraticCurveTo(snout - 0.52, 0.0, snout - 0.55, 0.02); ctx.lineTo(0, 0.02); ctx.fill();
    if (open > 0.05) { // 兩排牙：外面一排大的，裡面一排小的
      ctx.fillStyle = '#fffbe8';
      for (let t = 0.08; t < snout - 0.62; t += 0.075) { ctx.beginPath(); ctx.moveTo(t, 0.015); ctx.lineTo(t + 0.025, 0.075); ctx.lineTo(t + 0.05, 0.015); ctx.fill(); }
      ctx.fillStyle = '#f0e6c0';
      for (let t = 0.12; t < snout - 0.7; t += 0.09) { ctx.beginPath(); ctx.moveTo(t, -0.02); ctx.lineTo(t + 0.018, 0.03); ctx.lineTo(t + 0.036, -0.02); ctx.fill(); }
    }
    ctx.restore();
    ctx.save(); ctx.translate(...hinge); ctx.rotate(open * 0.3);
    ctx.fillStyle = '#c9c095'; ctx.beginPath(); ctx.moveTo(0, 0.0); ctx.lineTo(snout - 0.57, 0.02); ctx.quadraticCurveTo(snout - 0.58, 0.06 * sh + 0.02, snout - 0.62, 0.06); ctx.quadraticCurveTo(0.3, 0.14 * bh, 0, 0.17 * bh); ctx.fill();
    if (open > 0.05) { ctx.fillStyle = '#fffbe8'; for (let t = 0.1; t < snout - 0.68; t += 0.09) { ctx.beginPath(); ctx.moveTo(t, 0.01); ctx.lineTo(t + 0.022, -0.045); ctx.lineTo(t + 0.044, 0.01); ctx.fill(); } }
    ctx.restore();
    if (open > 0.05) { ctx.fillStyle = '#7a2b22'; ctx.beginPath(); ctx.moveTo(0.55, 0.0); ctx.lineTo(0.55 + 0.6 * Math.cos(open * 0.45), -0.6 * Math.sin(open * 0.45)); ctx.lineTo(0.55 + 0.6 * Math.cos(open * 0.3), 0.6 * Math.sin(open * 0.3)); ctx.fill(); }
    // 眼睛
    ctx.fillStyle = '#f4e9a8'; ctx.beginPath(); ctx.arc(0.64, -0.1 * bh, 0.045, 0, 7); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(0.65, -0.1 * bh, 0.022, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawFish(f, glow) {
    const d = Math.sign(f.vx) || 1, L = f.r * 2.4, H = f.r * 1.05;
    ctx.save(); ctx.translate(f.x, f.y); ctx.scale(d, 1);
    if (glow) { ctx.fillStyle = `rgba(255,230,90,${0.35 + 0.25 * Math.sin(time * 14)})`; ctx.beginPath(); ctx.ellipse(0, 0, L * 0.75, H * 1.1, 0, 0, 7); ctx.fill(); }
    const wag = Math.sin(f.ph * 4) * 0.25;
    ctx.fillStyle = f.big ? '#a7b7c0' : '#c9dbe4';
    ctx.beginPath(); ctx.moveTo(-L * 0.42, 0); ctx.lineTo(-L * 0.75, -H * 0.6 + wag * H); ctx.lineTo(-L * 0.75, H * 0.6 + wag * H); ctx.fill();
    const g = ctx.createLinearGradient(0, -H / 2, 0, H / 2); g.addColorStop(0, f.big ? '#6f8794' : '#8fb0c2'); g.addColorStop(1, '#eef6fa');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, L / 2, H / 2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(L * 0.3, -H * 0.1, H * 0.12, 0, 7); ctx.fill();
    if (f.mode === 'flee') { ctx.fillStyle = '#fff'; ctx.font = `800 ${0.5}px ${FONT}`; ctx.scale(d, 1); ctx.fillText('!', 0, -H); }
    ctx.restore();
  }
  function drawGator(g) {
    const d = g.dir, bit = g.cd > M.GATOR_CD - 0.45 ? 1 : 0;
    ctx.save(); ctx.translate(g.x, g.y); ctx.scale(d, 1);
    ctx.fillStyle = '#2f3b22';
    ctx.beginPath(); ctx.moveTo(-2.6, 0.12); ctx.quadraticCurveTo(-1.6, 0.0, -0.9, 0.02); ctx.lineTo(-0.9, 0.38); ctx.quadraticCurveTo(-1.6, 0.3, -2.6, 0.16); ctx.fill();   // 尾巴
    ctx.beginPath(); ctx.ellipse(0, 0.2, 1.05, 0.26, 0, 0, 7); ctx.fill();    // 身體
    ctx.fillStyle = '#26301c'; for (let k = -0.8; k < 0.8; k += 0.22) { ctx.beginPath(); ctx.moveTo(k, -0.04); ctx.lineTo(k + 0.08, -0.12); ctx.lineTo(k + 0.16, -0.04); ctx.fill(); }
    ctx.fillStyle = '#2f3b22'; ctx.fillRect(-0.6, 0.35, 0.14, 0.28); ctx.fillRect(0.45, 0.35, 0.14, 0.28);   // 腳
    // 頭
    ctx.save(); ctx.translate(0.95, 0.12); ctx.rotate(-bit * 0.35);
    ctx.fillStyle = '#34432a'; ctx.beginPath(); ctx.moveTo(0, -0.12); ctx.quadraticCurveTo(0.5, -0.12, 0.8, -0.02); ctx.lineTo(0.8, 0.06); ctx.lineTo(0, 0.06); ctx.fill();
    if (bit) { ctx.fillStyle = '#fff'; for (let t = 0.1; t < 0.75; t += 0.09) { ctx.beginPath(); ctx.moveTo(t, 0.06); ctx.lineTo(t + 0.03, 0.12); ctx.lineTo(t + 0.06, 0.06); ctx.fill(); } }
    ctx.restore();
    ctx.save(); ctx.translate(0.95, 0.18); ctx.rotate(bit * 0.3); ctx.fillStyle = '#4a5a38'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0.78, 0.02); ctx.lineTo(0.7, 0.1); ctx.lineTo(0, 0.16); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#c9b84a'; ctx.beginPath(); ctx.arc(1.12, -0.04, 0.05, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.fillRect(1.11, -0.08, 0.02, 0.08);
    ctx.restore();
  }
  function drawHunt() {
    const s = hg.s, lv = lvNow(), wt = M.waterY(hg.lv, s.t);
    drawRiver();
    const b = M.biteCenter(s);
    const fishIn = s.fish.filter((f) => M.inZone(s, f));
    // 咬得到的範圍（虛線圈）
    if (hg.stage === 'play' || hg.stage === 'ready') {
      ctx.setLineDash([0.12, 0.1]); ctx.lineWidth = 0.045;
      ctx.strokeStyle = fishIn.length ? `rgba(255,226,90,${0.75 + 0.25 * Math.sin(time * 16)})` : 'rgba(255,255,255,.35)';
      ctx.beginPath(); ctx.arc(b.x, b.y, M.BITE_R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    for (const f of s.fish) drawFish(f, fishIn.includes(f) && hg.stage === 'play');
    if (s.gator) drawGator(s.gator);
    const open = s.bite > 0 ? Math.sin((1 - s.bite / M.BITE_TIME) * Math.PI) : hg.stage === 'win' ? 0.4 + 0.3 * Math.sin(time * 8) : 0;
    const roll = hg.stage === 'fail' && (hg.result === 'air' || hg.result === 'stranded') ? Math.min(1, hg.endT * 2) : 0;
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(roll * Math.PI * 0.9 * s.dir + (hg.stage === 'fail' ? 0 : s.vy * 0.06 * s.dir)); ctx.translate(-s.x, -s.y);
    drawGar(s.x, s.y + (hg.stage === 'fail' && hg.result === 'stranded' ? -Math.abs(Math.sin(time * 9)) * 0.25 : 0), s.dir, { open, cam: M.camo(s), hurt: hg.stage === 'fail' && hg.result === 'gator' });
    ctx.restore();
    if (hg.stage === 'fail' && (hg.result === 'air')) label('😵', s.x, s.y - 0.7, { size: 26 });
    drawParts();
    // 畫面上的提示
    if (hg.stage === 'play') {
      if (fishIn.length && !hg.demo) label(T('😬 咬！', '😬 Snap!'), b.x + s.dir * 0.2, b.y - M.BITE_R - 0.3, { size: narrow ? 17 : 20, color: '#ffe27a' });
      const needAir = lv.do < 0.5 && s.o2 < 40 && !s.atSurface && !(lv.flood && s.spawned);
      if (needAir) { const a = 0.6 + 0.4 * Math.sin(time * 8); ctx.fillStyle = `rgba(255,226,90,${a})`; ctx.beginPath(); ctx.moveTo(s.x, wt + 0.15); ctx.lineTo(s.x - 0.35, wt + 0.6); ctx.lineTo(s.x + 0.35, wt + 0.6); ctx.fill(); label(T('⬆ 上去吸空氣', '⬆ Up for air'), s.x, wt + 0.95, { size: narrow ? 13 : 15, color: '#ffe27a' }); }
      if (s.gator && Math.abs(s.gator.x - s.x) < 4 && s.y < 2.6) label('⚠️', s.gator.x + s.gator.dir * 1.5, s.gator.y - 0.5, { size: 20 });
      if (lv.flood && s.lay > 0 && !s.spawned) { ctx.strokeStyle = '#9ae35b'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.arc(s.x, s.y, 0.75, -Math.PI / 2, -Math.PI / 2 + 6.283 * (s.lay / M.LAY_T)); ctx.stroke(); }
      if (hg.ptr && !hg.demo) { ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.arc(hg.ptr.x, hg.ptr.y, 0.18, 0, 7); ctx.stroke(); }
    }
    if (hg.stage === 'ready') {
      // 開始前：教怎麼玩
      label(T('拖一拖：游過去　放開：像枯木不動', 'Drag to swim · let go to stay still like a log'), s.x, s.y + 1.25, { size: narrow ? 12.5 : 14, color: '#fff' });
      label(T('魚進到虛線圈 ➜ 😬 咬！', 'Fish in the ring ➜ 😬 Snap!'), b.x, b.y - M.BITE_R - 0.35, { size: narrow ? 12.5 : 14, color: '#ffe27a' });
    }
    hud();
    if (hg.flash > 0) { screen(); ctx.fillStyle = `rgba(255,255,255,${0.35 * hg.flash})`; ctx.fillRect(0, 0, cw, ch); world(); }
  }
  /** 左上角：氧氣、偽裝、魚、時間、硬鱗、卵（窄的時候換行，不會疊在一起）。 */
  function hud() {
    screen();
    const s = hg.s, lv = lvNow(), x0 = 8, y0 = 8, w = Math.min(cw - 66, 360), fs = narrow ? 12.5 : 14;
    ctx.font = `800 ${fs}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    const chips = [];
    chips.push({ t: `🐟 ${s.caught}/${lv.goal}`, c: s.caught >= lv.goal ? '#9fe3b4' : '#fff' });
    if (lv.limit) { const left = Math.max(0, lv.limit - s.t); chips.push({ t: `⏱ ${Math.ceil(left)}`, c: left < 10 ? '#ff9b8a' : '#fff' }); }
    else { const d = M.depthAt(hg.lv, M.GRASS[0], s.t); chips.push({ t: `🌊 ${Math.max(0, d).toFixed(1)}`, c: d < 1.6 ? '#ff9b8a' : '#cfe9f1' }); }
    if (lv.gator) chips.push({ t: '🛡️'.repeat(Math.max(0, s.armor)) + '▫️'.repeat(M.ARMOR - Math.max(0, s.armor)), c: '#fff' });
    if (lv.flood) chips.push({ t: `🥚 ${s.spawned ? '✔' : `${Math.round((s.lay / M.LAY_T) * 100)}%`}`, c: s.spawned ? '#9ae35b' : '#fff' });
    // 第一行：氧氣條；第二行：偽裝條＋小標籤（放不下就換行）
    const rowH = fs + 10, camW = narrow ? 64 : 84;
    const rows = [[]]; let rx = camW + 30;
    for (const c of chips) { const cwid = ctx.measureText(c.t).width + 12; if (rx + cwid > w - 8 && rows[rows.length - 1].length) { rows.push([]); rx = 0; } rows[rows.length - 1].push({ ...c, w: cwid }); rx += cwid + 5; }
    const h = 8 + 16 + 6 + rows.length * (rowH + 4) + 4;
    hudH = h + y0;
    ctx.fillStyle = 'rgba(6,20,16,.74)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 12); ctx.fill();
    const bx = x0 + 30, bw = w - 30 - 40, by = y0 + 8, bh = 16;
    ctx.fillText('🫧', x0 + 7, by + bh / 2);
    ctx.fillStyle = '#0b1a14'; ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = s.o2 > 50 ? '#5fd4f0' : s.o2 > 25 ? '#ffc34d' : `rgba(255,107,90,${0.7 + 0.3 * Math.sin(time * 10)})`; ctx.fillRect(bx, by, bw * (s.o2 / 100), bh);
    ctx.font = `700 ${narrow ? 10.5 : 11.5}px ${FONT}`; ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillText(T('氧氣', 'Oxygen'), bx + 5, by + bh / 2);
    ctx.font = `800 ${fs}px ${FONT}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.fillText(`${Math.round(s.o2)}`, x0 + w - 7, by + bh / 2); ctx.textAlign = 'left';
    const cm = M.camo(s);
    rows.forEach((row, r) => {
      let cx = x0 + 7; const yy = y0 + 30 + r * (rowH + 4);
      if (r === 0) { // 偽裝條
        ctx.fillText('🪵', cx, yy + rowH / 2); cx += 22;
        ctx.fillStyle = '#0b1a14'; ctx.fillRect(cx, yy + rowH / 2 - 5, camW, 10);
        ctx.fillStyle = cm >= 1 ? `rgba(230,180,110,${0.8 + 0.2 * Math.sin(time * 6)})` : '#8a7352'; ctx.fillRect(cx, yy + rowH / 2 - 5, camW * cm, 10);
        cx += camW + 8;
      }
      for (const c of row) { ctx.fillStyle = 'rgba(255,255,255,.09)'; ctx.beginPath(); ctx.roundRect(cx, yy, c.w, rowH, 8); ctx.fill(); ctx.fillStyle = c.c; ctx.fillText(c.t, cx + 6, yy + rowH / 2 + 0.5); cx += c.w + 5; }
    });
    world();
  }

  // ---------- 玩法二：DNA 時光機 ----------
  const LETTERS = 'ATCG';
  const COLS = { A: '#5be28a', T: '#ff8a7a', C: '#6fc3ff', G: '#ffd34d' };
  const baseDNA = Array.from({ length: M.STRIP }, (_, k) => LETTERS[(k * 7 + 3) % 4]);
  const pairNow = () => M.PAIRS[Math.min(ck.q, M.PAIRS.length - 1)];
  const clockNow = () => (ck.whatif ? 'fast' : pairNow().clock);
  function ckGuess(v) {
    if (ck.stage !== 'guess') return;
    ac(); ck.guess = v; ck.stage = 'run'; ck.p = 0; pop(640, 0.1); renderPanel();
  }
  function ckReveal() {
    ck.stage = 'reveal';
    const p = pairNow(), ok = ck.whatif ? null : ck.guess === M.canBreed(p);
    if (ok) { ck.right++; ding(); confetti(0, -60, 40); } else if (ok === false) tone('sine', 300, 180, 0.3, 0.1); else { wah(); shake = 0.3; }
    if (!ck.whatif && !ck.seen.includes(p.id)) ck.seen.push(p.id);
    renderPanel();
  }
  function ckNext() {
    if (ck.whatif) { ck.stage = 'done'; ck.done = true; clockDone = true; save(`${KEY}-clock`, true); unlock('clock'); confetti(0, -80, 50); ding(); setTimeout(ding, 260); renderPanel(); return; }
    if (ck.q < M.PAIRS.length - 1) { ck.q++; ck.stage = 'guess'; ck.p = 0; ck.guess = null; pop(600, 0.1); renderPanel(); return; }
    ck.stage = 'whatif'; ck.whatif = true; ck.p = 0; pop(600, 0.1); renderPanel();
  }
  function ckAgain() { Object.assign(ck, { q: 0, stage: 'guess', p: 0, guess: null, holding: false, right: 0, seen: [], whatif: false }); parts.length = 0; renderPanel(); }
  let tickT = 0;
  function stepClock(dt) {
    stepParts(dt);
    if ((ck.stage === 'run' || ck.stage === 'whatif') && ck.holding) {
      const before = shownDiffs();
      ck.p = Math.min(1, ck.p + dt / (ck.whatif ? 2.2 : 2.6));
      tickT -= dt; if (tickT <= 0) { tone('square', 900, 880, 0.03, 0.03); tickT = 0.12; }
      if (shownDiffs() > before) { tone('triangle', 520 + shownDiffs() * 25, 300, 0.1, 0.07); if (shownDiffs() >= M.LIMIT && before < M.LIMIT) { shake = 0.25; tone('sawtooth', 200, 120, 0.3, 0.08); } }
      if (ck.p >= 1) { ck.holding = false; $('#tm')?.classList.remove('down'); ckReveal(); }
    }
    updateClock();
  }
  const shownDiffs = () => Math.floor(M.diffs(pairNow(), pairNow().myr * ck.p, clockNow()) + 1e-9);
  function fmtYears(myr) {
    if (myr < 1) return T(`${Math.round(myr * 100)} 萬年`, `${Math.round(myr * 1e6).toLocaleString('en-US')} years`);
    if (myr >= 100) return T(`${(myr / 100).toFixed(myr % 100 ? 1 : 0)} 億年`, `${Math.round(myr)} million years`);
    return T(`${Math.round(myr * 100)} 萬年`, `${myr.toFixed(1)} million years`);
  }
  function animal(code, x, y, size, gray) {
    if (code === 'gar' || code === 'lng') { drawGar(x - 14, y, 1, { k: size / 40 * 38, slim: code === 'lng' }); return; }
    ctx.save(); ctx.font = `${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (gray) ctx.filter = 'grayscale(1) brightness(.8)'; ctx.fillText(code, x, y); ctx.restore();
  }
  function drawClock() {
    screen(); const g0 = ctx.createLinearGradient(0, 0, 0, ch); g0.addColorStop(0, '#0d2a2a'); g0.addColorStop(1, '#071512'); ctx.fillStyle = g0; ctx.fillRect(0, 0, cw, ch); world();
    const p = pairNow(), X = PAIR_TEXT[p.id], prog = ck.stage === 'guess' ? 0 : ck.stage === 'reveal' || ck.stage === 'done' ? 1 : ck.p;
    // 家譜樹：左邊是共同祖先，往右分成兩條，走到「現在」
    const nar = tall(), tx0 = nar ? -250 : -400, tx1 = nar ? 170 : 300, yA = -200, yB = -40, ym = -120;
    ctx.strokeStyle = '#2f5a52'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(tx0 - 60, ym); ctx.lineTo(tx0, ym); ctx.quadraticCurveTo(tx0 + 60, yA, tx0 + 140, yA); ctx.lineTo(tx1, yA); ctx.moveTo(tx0, ym); ctx.quadraticCurveTo(tx0 + 60, yB, tx0 + 140, yB); ctx.lineTo(tx1, yB); ctx.stroke();
    // 時光機走到哪裡
    const cx = mix(tx0, tx1, prog);
    ctx.strokeStyle = ck.whatif ? '#ff8a7a' : '#7fe0c8'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(tx0 - 60, ym); ctx.lineTo(tx0, ym);
    if (prog > 0) { ctx.moveTo(tx0, ym); ctx.quadraticCurveTo(tx0 + 60, yA, tx0 + 140, yA); ctx.lineTo(Math.max(tx0 + 140, cx), yA); ctx.moveTo(tx0, ym); ctx.quadraticCurveTo(tx0 + 60, yB, tx0 + 140, yB); ctx.lineTo(Math.max(tx0 + 140, cx), yB); }
    ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = '#e8fff6'; ctx.beginPath(); ctx.arc(tx0, ym, 13, 0, 7); ctx.fill();
    label(T('共同祖先', 'Common ancestor'), wx(sx(tx0)), ym + 38, { size: narrow ? 11 : 13, color: '#cfeee6' });
    label(`⏪ ${L(X.when)}`, tx0 + 120, -268, { size: narrow ? 12 : 14, color: '#ffe27a', align: 'left' });
    label(T('現在', 'Now'), tx1, -268, { size: narrow ? 12 : 14, color: '#cfeee6' });
    const ax = tx1 + (nar ? 62 : 90), az = nar ? 62 : 54;
    animal(X.a, ax, yA, az); animal(X.b, ax, yB, az, X.grayB);
    if (p.id === 'mule') { label(T('馬', 'Horse'), ax, yA + 42, { size: 12, color: '#cfeee6' }); label(T('驢', 'Donkey'), ax, yB + 42, { size: 12, color: '#cfeee6' }); }
    if (p.id === 'gar') { label(T('鱷雀鱔', 'Alligator gar'), ax, yA + 34, { size: 12, color: '#cfeee6' }); label(T('長吻雀鱔', 'Longnose gar'), ax, yB + 30, { size: 12, color: '#cfeee6' }); }
    // 時光機的指針
    if (prog > 0 && prog < 1) { ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.moveTo(cx, yA - 34); ctx.lineTo(cx - 12, yA - 54); ctx.lineTo(cx + 12, yA - 54); ctx.fill(); }
    if (p.id === 'gar' && !ck.whatif) label(T('👤🐘 人類和大象分家也差不多這麼久', '👤🐘 People and elephants split about this long ago, too'), (tx0 + tx1) / 2 + 40, ym, { size: narrow ? 11 : 13, color: '#9fd7c8' });
    // 兩條 DNA
    const n = shownDiffs(), order = M.mutOrder(p), changed = new Set(order.slice(0, Math.min(M.STRIP, n)));
    const cellW = nar ? 24 : 30, sx0 = -(M.STRIP * cellW) / 2 + (nar ? 8 : -40);
    for (let r = 0; r < 2; r++) {
      const y = 50 + r * 48;
      label(r ? T('下', 'B') : T('上', 'A'), sx0 - 24, y, { size: 12, color: '#9fd7c8' });
      for (let k = 0; k < M.STRIP; k++) {
        const x = sx0 + k * cellW, mut = changed.has(k) && (r === 1 ? order.indexOf(k) % 2 === 0 : order.indexOf(k) % 2 === 1);
        const letter = mut ? LETTERS[(LETTERS.indexOf(baseDNA[k]) + 1 + r) % 4] : baseDNA[k];
        ctx.fillStyle = changed.has(k) ? 'rgba(255,90,70,.28)' : 'rgba(255,255,255,.06)'; ctx.fillRect(x, y - 19, cellW - 4, 38);
        if (changed.has(k)) { ctx.strokeStyle = '#ff6b5a'; ctx.lineWidth = 2.5; ctx.strokeRect(x, y - 19, cellW - 4, 38); }
        ctx.fillStyle = COLS[letter]; ctx.font = `900 ${nar ? 19 : 22}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letter, x + (cellW - 4) / 2, y + 1);
      }
    }
    // 不一樣的字：量表
    const mx0 = nar ? -285 : -360, mx1 = -mx0, my = nar ? 188 : 210, full = 14, val = Math.min(full, M.diffs(p, p.myr * prog, clockNow()));
    ctx.fillStyle = '#0b1f1b'; ctx.fillRect(mx0, my - 16, mx1 - mx0, 32);
    ctx.fillStyle = val >= M.LIMIT ? '#ff6b5a' : '#5be28a'; ctx.fillRect(mx0, my - 16, (mx1 - mx0) * (val / full), 32);
    const lx = mix(mx0, mx1, M.LIMIT / full);
    ctx.fillStyle = '#ff3b2f'; ctx.fillRect(lx - 3, my - 30, 6, 60);
    label(T('差太多：寶寶不能再生寶寶', 'Too different: babies cannot breed'), lx + 6, my + (nar ? 36 : 46), { size: narrow ? 11 : 13, color: '#ffb0a5', align: 'left' });
    const shown = M.diffs(p, p.myr * prog, clockNow());
    label(T(`不一樣的字：${shown >= 100 ? Math.round(shown) : shown.toFixed(shown < 1 ? 2 : shown < 10 ? 1 : 0)}`, `Different letters: ${shown >= 100 ? Math.round(shown) : shown.toFixed(shown < 1 ? 2 : shown < 10 ? 1 : 0)}`), mx0, my - 40, { size: narrow ? 13 : 15, color: '#fff', align: 'left' });
    label(ck.whatif ? T('⏱ 快的時鐘（像馬）', '⏱ Fast clock (like a horse)') : p.clock === 'slow' ? T('⏱ 雀鱔的慢時鐘', '⏱ Slow gar clock') : T('⏱ 哺乳動物的時鐘', '⏱ Mammal clock'), mx1, my - 40, { size: narrow ? 12 : 14, color: ck.whatif ? '#ffb0a5' : '#9fd7c8', align: 'right' });
    if (ck.stage === 'reveal' || ck.stage === 'done') {
      const ok = M.canBreed(p, clockNow());
      label(ok ? `💞 ${L(X.baby)}：${T('可以再生寶寶', 'can breed')}` : `💔 ${ck.whatif ? T('如果時鐘很快：生不出能再生寶寶的寶寶', 'With a fast clock: no fertile babies') : `${L(X.baby)}：${T('通常不能再生寶寶', 'usually cannot breed')}`}`, 0, nar ? 262 : 290, { size: narrow ? 15 : 19, color: ok ? '#9fe3b4' : '#ffb0a5' });
    }
    drawParts();
  }

  // ---------- 版面 ----------
  function huntTalk() {
    const lv = lvNow(), s = hg.s;
    if (hg.stage === 'ready') return L(READY[lv.id]);
    if (hg.stage === 'win') return hg.demo ? T('看到了嗎？<b>停著不動、魚到嘴邊再咬；氧氣少了上去吸一口；短吻鱷遠了才上去。</b>換你試試看！', 'See? <b>Keep still, snap only when a fish is at your jaws, go up for air when it runs low, and only when the alligator is far away.</b> Your turn!') : L(CLEAR[lv.id]);
    if (hg.stage === 'fail') return `${L(FAIL[hg.result])} ${L(FIX[hg.result])}${hg.fresh === 'egg' ? T(' 你拿到一張<b>紀錄卡</b>：鱷雀鱔的卵有毒，千萬不要吃！', ' You got a <b>record card</b>: alligator gar eggs are toxic, never eat them!') : ''}`;
    if (hg.demo) return T('看隊長示範：<b>停著不動像枯木，魚進到虛線圈才甩頭咬。</b>', 'Watch the Captain: <b>keep still like a log and snap only when a fish is inside the ring.</b>');
    if (s.gator && s.y < 2.6 && Math.abs(s.gator.x - s.x) < 4) return T('<b>短吻鱷在旁邊！</b>快潛下去，牠只在水面附近咬。', '<b>The alligator is close!</b> Dive down: it only bites near the surface.');
    if (lv.flood && s.spawned) return T('<b>卵產好了！</b>洪水在退，<b>快游回左邊的河道</b>！', '<b>Eggs laid!</b> The flood is going down, so <b>swim back to the channel on the left</b>!');
    if (lv.do < 0.5 && s.o2 < 40 && !s.atSurface) return T('<b>氧氣快用完了！</b>游到水面，用魚鰾吸一大口空氣。', '<b>Oxygen is running out!</b> Swim to the surface and gulp air into your swim bladder.');
    if (s.atSurface && s.o2 < 95 && lv.do < 0.5) return T('<b>咕嘟咕嘟～</b>魚鰾在吸空氣，氧氣回來了！', '<b>Gulp, gulp~</b> Your swim bladder is breathing air and the oxygen is coming back!');
    if (lv.flood && s.caught >= lv.goal && !s.spawned) return s.lay > 0 ? T('<b>不要動</b>，卵正在黏到草上……', '<b>Keep still</b>, the eggs are sticking to the grass…') : T('吃飽了！游到右邊<b>淹水的草地</b>，停在草裡不動產卵。', 'Full! Swim right to the <b>flooded grass</b> and keep still in it to lay your eggs.');
    if (s.fish.some((f) => M.inZone(s, f))) return T('<b>小魚在嘴邊了，咬！</b>', '<b>A fish is at your jaws. Snap!</b>');
    if (M.speed(s) > M.SCARE_V) return T('游太快了，小魚會嚇跑！<b>放開手</b>，停下來當枯木。', 'Too fast, the fish will flee! <b>Let go</b> and stop like a log.');
    if (M.camo(s) >= 1) return T('🪵 <b>你現在像一根枯木</b>，小魚以為可以躲在你旁邊……等牠進到虛線圈。', '🪵 <b>You look just like a log</b>, so little fish think they can hide beside you… wait until one is in the ring.');
    return T('<b>停下來別動</b>，等 🪵 偽裝條滿了，小魚才會靠過來。', '<b>Stop and keep still</b>. When the 🪵 bar fills up, the fish will come closer.');
  }
  function clockTalk() {
    const p = pairNow(), X = PAIR_TEXT[p.id];
    if (ck.stage === 'guess') return ck.q === 0 ? T(`DNA 像一本說明書，每過一段時間就會<b>抄錯幾個字</b>，像時鐘一樣滴答走。兩種動物分家越久，說明書差越多，差太多就生不出能再生寶寶的寶寶。<b>${L(X.name)}</b>分家${L(X.when)}，你猜呢？`, `DNA is like an instruction book, and every so often a few letters get <b>copied wrong</b>, ticking along like a clock. The longer two animals have been apart, the more their books differ, and if they differ too much they cannot have babies that breed. <b>${L(X.name)}</b> split ${L(X.when).toLowerCase()}. What do you think?`) : T(`<b>${L(X.name)}</b>：分家${L(X.when)}。牠們的寶寶還能再生寶寶嗎？`, `<b>${L(X.name)}</b> split ${L(X.when).toLowerCase()}. Can their babies have babies?`);
    if (ck.stage === 'run') return T('<b>按住「⏩ 時光機」</b>，從分家那天快轉到現在，看 DNA 有幾個字變了。', '<b>Hold “⏩ Time machine”</b> to fast-forward from the split to today and watch how many DNA letters change.');
    if (ck.stage === 'reveal' && ck.whatif) return T('<b>哇，220 個字！</b>如果雀鱔的時鐘跟馬一樣快，一億年早就差太多了。', '<b>Wow, 220 letters!</b> If the gar clock ticked as fast as a horse’s, 100 million years would have changed far too much.');
    if (ck.stage === 'reveal') return `${ck.guess === M.canBreed(p) ? T('<b>猜對了！</b>', '<b>Right!</b> ') : T('<b>答案跟你想的不一樣！</b>', '<b>Not what you guessed!</b> ')}${L(X.why)}`;
    if (ck.stage === 'whatif') return ck.p > 0 ? T('時鐘走好快……字一直變！', 'The clock races… letters keep changing!') : T('<b>如果雀鱔的分子時鐘跟馬一樣快呢？</b>按住時光機，再跑一次一億年！', '<b>What if the gar DNA clock ticked as fast as a horse’s?</b> Hold the time machine and run 100 million years again!');
    return T('<b>就是這樣！</b>雀鱔的 DNA 改變得超級慢（耶魯大學 2024 年的研究），所以分家一億年還像親兄弟。科學家猜，牠們修 DNA 的本領特別好。', '<b>That is it!</b> Gar DNA changes extremely slowly (a 2024 Yale study), so after 100 million years apart they are still like close cousins. Scientists think gar may be extra good at repairing their DNA.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('鱷雀鱔紀錄卡', 'Alligator gar record cards')}<span>${records.length} / ${M.RECORDS.length + 1}</span></h3>
      <div class="row recs">${[...M.RECORDS.map((r) => r.id), 'egg'].map((id) => { const R = REC[id], got = records.includes(id); return `<button type="button" data-rec="${id}" class="${got ? 'got' : 'locked'}${hg.fresh === id ? ' fresh' : ''}${hg.showRec === id ? ' on' : ''}" aria-pressed="${hg.showRec === id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${hg.showRec ? `<p class="fact">${REC[hg.showRec].ico} ${records.includes(hg.showRec) ? L(REC[hg.showRec].text) : T(`還沒拿到。${L(REC[hg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[hg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'hunt' ? hg.stage === 'play' || hg.stage === 'ready' : ck.stage !== 'done'; $('.lab')?.classList.toggle('free', !playing); }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'hunt') {
      const lv = lvNow(), top = unlockedLevel(), st = hg.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐊 ${T('開始埋伏！', 'Start the ambush!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="pad">
            <button class="pm hold" id="up" type="button" ${hg.demo ? 'disabled' : ''}><span class="big">⬆</span><span>${T('上去', 'Up')}</span></button>
            <button class="cta bite" id="bite" type="button" ${hg.demo ? 'disabled' : ''}>😬 ${T('甩頭咬！', 'Snap!')}</button>
            <button class="pm hold" id="down" type="button" ${hg.demo ? 'disabled' : ''}><span class="big">⬇</span><span>${T('潛下', 'Down')}</span></button>
          </div>
          <p class="keys">${T('在畫面上拖一拖就會游過去。鍵盤：方向鍵游泳、空白鍵咬', 'Drag on the picture to swim. Keyboard: arrow keys to swim, Space to snap')}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${hg.demo ? '👀' : '🏆'}</span><h3>${hg.demo ? T('隊長示範完成', 'Captain demo done') : lv.flood ? T('產卵成功！', 'Eggs laid!') : T('吃飽了！', 'Full tummy!')}<small class="stars">${starsHtml(hg.demo ? 0 : hg.stars)}</small></h3></div>
            ${hg.demo ? '' : `<p class="small">${T(`★ 過關　★ ${lv.par} 秒內（你用了 ${hg.s.t.toFixed(1)} 秒）　★ 咬空不超過 1 次（${hg.s.misses} 次）`, `★ Clear it　★ Within ${lv.par} s (you took ${hg.s.t.toFixed(1)} s)　★ Miss no more than once (${hg.s.misses})`)}${hg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${hg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : hg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[hg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[hg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：DNA 時光機 →', 'Next: the DNA time machine →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${!hg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${hg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startHunt());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(hg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('clock'));
      const bb = $('#bite'); if (bb) { bb.addEventListener('pointerdown', (e) => { e.preventDefault(); bite(); bb.classList.add('down'); }); bb.addEventListener('pointerup', () => bb.classList.remove('down')); bb.addEventListener('pointercancel', () => bb.classList.remove('down')); bb.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); bite(); } }); bb.addEventListener('contextmenu', (e) => e.preventDefault()); }
      bindHold($('#up'), (on) => { hg.hold.up = on; if (on) hg.ptr = null; });
      bindHold($('#down'), (on) => { hg.hold.down = on; if (on) hg.ptr = null; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      huntKey = ''; updateHunt();
    } else {
      const p = pairNow(), X = PAIR_TEXT[p.id], st = ck.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st !== 'done' ? `<div class="case"><span class="big">${p.id === 'gar' ? '🐟' : X.a}</span><div><small>${ck.whatif ? T('如果……', 'What if…') : T(`第 ${ck.q + 1} / ${M.PAIRS.length} 組`, `Pair ${ck.q + 1} / ${M.PAIRS.length}`)}</small><b>${L(X.name)}</b><small>${T(`分家：${L(X.when)}`, `Split: ${L(X.when)}`)}</small></div></div>` : ''}
        ${st === 'guess' ? `<fieldset class="quiz"><legend><i>?</i>${T('牠們的寶寶還能再生寶寶嗎？', 'Can their babies have babies?')}</legend><div class="two">
            <button type="button" data-guess="1">💞 ${T('可以', 'Yes')}</button><button type="button" data-guess="0">💔 ${T('不行', 'No')}</button></div></fieldset>` : ''}
        ${st === 'run' || st === 'whatif' ? `<button class="cta hold tm" id="tm" type="button">⏩ ${T('按住：時光機', 'Hold: time machine')}</button>${st === 'run' ? `<p class="small">${T(`你猜：${ck.guess ? '💞 可以' : '💔 不行'}`, `Your guess: ${ck.guess ? '💞 Yes' : '💔 No'}`)}</p>` : ''}` : ''}
        ${st === 'reveal' ? `<p class="fact">${ck.whatif ? T('⏱ 如果時鐘很快，一億年會改掉好多好多字，早就生不出能再生寶寶的寶寶。<b>雀鱔的慢時鐘</b>，才讓牠們分家一億年還能一起生寶寶。', '⏱ With a fast clock, 100 million years would change a huge number of letters, and they could never have fertile babies. It is the <b>slow gar clock</b> that lets them still breed after 100 million years apart.') : `${M.canBreed(p) ? '💞' : '💔'} ${T(`不一樣的字：${M.diffs(p, p.myr).toFixed(M.diffs(p, p.myr) < 1 ? 2 : 1)} 個（紅線是 ${M.LIMIT} 個）`, `Different letters: ${M.diffs(p, p.myr).toFixed(M.diffs(p, p.myr) < 1 ? 2 : 1)} (the red line is ${M.LIMIT})`)}`}</p><button class="cta next" id="cknext" type="button">${ck.whatif ? T('完成！ →', 'Finish! →') : ck.q < M.PAIRS.length - 1 ? T('下一組 →', 'Next pair →') : T('最後一題：如果…… →', 'Last one: what if… →')}</button>` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🧬</span><b>${T('分子時鐘偵探', 'DNA clock detective')}</b><span>${T(`猜對 ${ck.right} / ${M.PAIRS.length} 組`, `${ck.right} / ${M.PAIRS.length} guessed right`)}</span></div>
          <p class="fact">🎧 ${T(`想聽更多鱷雀鱔的故事？到<a href="${ISLAND}">宇宙島的濕地島</a>聽 ${C.podcast.ep}。`, `Want more alligator gar stories? Listen to ${C.podcast.ep} on <a href="${ISLAND}">Wetland Island</a>.`)}</p>
          <button class="ghost" id="ckagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${ck.seen.length >= M.PAIRS.length || ck.done ? 'done' : ''}">${T('用時光機看三組親戚', 'Run the time machine for three pairs')}<em>${ck.done ? M.PAIRS.length : ck.seen.length} / ${M.PAIRS.length}</em></li>
          <li class="${ck.right >= 2 || ck.done ? 'done' : ''}">${T('至少猜對兩組', 'Guess at least two right')}<em>${ck.right} / ${M.PAIRS.length}</em></li>
          <li class="${ck.done ? 'done' : ''}">${T('試試「如果雀鱔的時鐘很快」', 'Try “what if the gar clock were fast”')}</li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-guess]').forEach((b) => { b.onclick = () => ckGuess(b.dataset.guess === '1'); });
      bindHold($('#tm'), (on) => { ck.holding = on; if (on) ac(); });
      $('#cknext')?.addEventListener('click', ckNext);
      $('#ckagain')?.addEventListener('click', ckAgain);
      clockKey = ''; updateClock();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { hg.showRec = hg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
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
  let huntKey = '', clockKey = '';
  function updateHunt() {
    if (tab !== 'hunt' || !$('#talk')) return;
    const s = hg.s, talk = huntTalk(), inZ = s.fish.some((f) => M.inZone(s, f));
    const key = `${talk}|${inZ}|${hg.stage}|${lang}|${s.o2 < 40}`;
    if (key === huntKey) return; huntKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#bite')?.classList.toggle('alert', inZ && hg.stage === 'play');
    $('#up')?.classList.toggle('alert', lvNow().do < 0.5 && s.o2 < 40 && !s.atSurface);
    canvas?.setAttribute('aria-label', T(`河底。${L(LEVEL_TEXT[lvNow().id].name)}：吃了 ${s.caught} / ${lvNow().goal} 條魚，氧氣 ${Math.round(s.o2)}。`, `Under the river. ${L(LEVEL_TEXT[lvNow().id].name)}: ${s.caught} of ${lvNow().goal} fish eaten, oxygen ${Math.round(s.o2)}.`));
  }
  function updateClock() {
    if (tab !== 'clock' || !$('#talk')) return;
    const talk = clockTalk(), key = `${talk}|${ck.stage}|${lang}`;
    if (key === clockKey) return; clockKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`DNA 時光機：${L(PAIR_TEXT[pairNow().id].name)}，不一樣的字 ${shownDiffs()} 個。`, `DNA time machine: ${L(PAIR_TEXT[pairNow().id].name)}, ${shownDiffs()} different letters.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (hg.stage === 'play') resetHunt();
    tab = next; $('#float').replaceChildren(); parts.length = 0; ck.holding = false; hg.ptr = null;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'hunt' ? 'none' : 'manipulation';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('一億年的水中裝甲車', 'The 100-million-year river tank')}</p>
          <h1>${T('鱷雀鱔<em>河底埋伏</em>', 'Alligator gar <em>river ambush</em>')}</h1>
          <p class="sub">${T('身披硬鱗、上顎兩排牙、還能用魚鰾吸空氣——鱷雀鱔從恐龍時代的家族一路活到今天。當一條鱷雀鱔，像枯木一樣埋伏抓魚吧！', 'Armoured scales, two rows of teeth and a swim bladder that breathes air: the gar family has survived since the age of dinosaurs. Be an alligator gar and ambush fish like a sunken log!')}</p>
          <p class="safety" role="note">⚠️ ${T('鱷雀鱔的<b>卵有毒</b>，千萬不能吃。鱷雀鱔在台灣是外來種：<b>不要把任何寵物魚放到河裡</b>，養不了可以找水族收容站。', 'Alligator gar <b>eggs are toxic</b>: never eat them. In Taiwan alligator gar are an introduced species, so <b>never release any pet fish into rivers</b>. If you cannot keep one, ask an aquarium rescue centre.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="hunt" aria-selected="${tab === 'hunt'}"><span class="n">1</span><span class="t">🐊 ${T('河底埋伏', 'River ambush')}<small>${T('埋伏、甩頭咬、吸空氣', 'Ambush, snap, breathe air')}</small></span></button>
          <button type="button" role="tab" data-tab="clock" aria-selected="${tab === 'clock'}"><span class="n">2</span><span class="t">🧬 ${T('DNA 時光機', 'DNA time machine')}<small>${T('分家一億年還能生寶寶？', 'Still breeding after 100 million years?')}</small></span></button>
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
          <h2>${T('鱷雀鱔的三個超能力', 'Three superpowers of the alligator gar')}</h2>
          <div class="steps">
            <article><div class="ico">🦷</div><h3>${T('枯木埋伏＋雙排牙', 'Log ambush and double teeth')}</h3><p>${T('鱷雀鱔看起來懶懶的，其實是<b>埋伏高手</b>：慢慢靠近、一動也不動，等魚游到嘴巴旁邊，再<b>往旁邊一甩頭</b>咬住。牠的上顎有<b>兩排大牙</b>，像短吻鱷一樣，所以叫「鱷」雀鱔。', 'Alligator gar look lazy but are <b>ambush experts</b>: they creep close, keep perfectly still, and when a fish is beside the jaws they <b>snap the head sideways</b>. The upper jaw has <b>two rows of big teeth</b>, like an alligator, which is how it got its name.')}</p></article>
            <article><div class="ico">🫧</div><h3>${T('魚鰾當肺', 'A swim bladder that breathes')}</h3><p>${T('一般的魚只用鰓。鱷雀鱔的<b>魚鰾</b>布滿微血管、連著食道，在又熱又不流動、<b>氧氣很少</b>的水裡，牠會游到水面<b>吞一口空氣</b>來呼吸。', 'Most fish breathe only with gills. An alligator gar’s <b>swim bladder</b> is full of tiny blood vessels and joined to its gut, so in hot, still water with <b>little oxygen</b> it swims up and <b>gulps air</b>.')}</p></article>
            <article><div class="ico">🛡️</div><h3>${T('琺瑯質硬鱗', 'Ganoid armour')}</h3><p>${T('菱形的鱗片一片扣一片，外層是像牙齒琺瑯質一樣硬的<b>硬鱗質</b>，裡層是有膠原纖維的骨頭：<b>外硬內韌</b>。科學家研究它，想做出又輕又耐撞的護具。', 'Its diamond-shaped scales lock together. The outside is <b>ganoine</b>, as hard as tooth enamel, over bone laced with collagen: <b>hard outside, tough inside</b>. Scientists study it to design light, tough protective gear.')}</p></article>
          </div>
          <p class="more">${T('鱷雀鱔住在北美洲南部的大河、湖泊和沼澤，最大的紀錄大約 2.5 公尺、148 公斤。雀鱔家族的化石可以追到大約 1.5 億年前的侏羅紀，長得跟現在幾乎一樣。從前牠被當成害魚大量撲殺，現在科學家知道牠是重要的大型掠食者，美國很多州都有保護規定。', 'Alligator gar live in big rivers, lakes and swamps in the southern part of North America. The largest on record was about 2.5 metres long and 148 kilograms. Gar fossils go back about 150 million years to the Jurassic and look almost the same as today’s gar. They were once killed in great numbers as “trash fish”, but scientists now know they are important top predators, and many US states protect them.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：防彈硬鱗、雙排利齒、用魚鰾呼吸、最慢的分子時鐘，還有為什麼不能把鱷雀鱔放生到台灣的河裡。', 'This experiment game goes with this episode of Science Good Listen: armoured scales, a double row of teeth, breathing with a swim bladder, the slowest DNA clock, and why alligator gar must never be released into Taiwan’s rivers.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('聽這一集', 'Listen to this episode')}</a><a class="link-btn alt" href="${ISLAND}">🏝️ ${T('到宇宙島的濕地島', 'Visit Wetland Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); huntKey = ''; clockKey = '';
    canvas.style.touchAction = tab === 'hunt' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return { x: wx(e.clientX - r.left), y: wy(e.clientY - r.top) }; };
    canvas.onpointerdown = (e) => {
      if (tab !== 'hunt') return;
      if (hg.stage === 'ready') { startHunt(); return; }
      if (hg.stage === 'play' && !hg.demo) { ac(); hg.ptr = toWorld(e); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
    };
    canvas.onpointermove = (e) => { if (hg.ptr && tab === 'hunt') hg.ptr = toWorld(e); };
    canvas.onpointerup = canvas.onpointercancel = () => { hg.ptr = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const KEYS = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ArrowDown: 'd', s: 'd', S: 'd' };
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links')) return;
    if (tab === 'hunt') {
      if (hg.stage === 'play' && !hg.demo) {
        if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
        if (KEYS[e.key]) { hg.keys[KEYS[e.key]] = 1; hg.ptr = null; e.preventDefault(); }
        else if (e.key === ' ' || e.key === 'Enter') { if (!e.repeat) bite(); e.preventDefault(); }
      } else if (hg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startHunt(); e.preventDefault(); }
    } else if ((ck.stage === 'run' || ck.stage === 'whatif') && e.key === ' ' && !(t.closest && t.closest('.panel button'))) { ck.holding = true; e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (KEYS[e.key]) hg.keys[KEYS[e.key]] = 0; if (e.key === ' ') ck.holding = false; });
  window.addEventListener('blur', () => { hg.keys = { l: 0, r: 0, u: 0, d: 0 }; hg.hold = { up: false, down: false }; hg.ptr = null; ck.holding = false; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      if (tab === 'hunt') { stepHunt(dt); fit(); world(); drawHunt(); } else { stepClock(dt); fit(); world(); drawClock(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { hg.lv = unlockedLevel(); }
  resetHunt(DEMO_SEED[hg.lv]);
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__gararmor = { hg, ck, M, startHunt, retry, demo, bite, selectLevel, setTab, ckGuess, ckNext, ckAgain, play(i) { if (i !== undefined) hg.lv = i; resetHunt(DEMO_SEED[hg.lv]); hg.auto = true; startHunt(); hg.auto = true; }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
