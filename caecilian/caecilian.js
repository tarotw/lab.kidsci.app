'use strict';
// 蚓螈媽媽的地底育嬰房——把寶寶拖到營養皮上刮來吃、輪流分、趕走蛇、寶寶喀喀叫時給奶（育嬰房），
// 再拖 X 光放大鏡分出蚓螈、蚯蚓和蛇（地底偵探）。規則和數字來自 caecilian-model.js。
(() => {
  const C = window.CONFIG, M = window.CaecilianModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'nest';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const DEG = Math.PI / 180;

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    first: { ico: '🍼', name: ['寶寶的第一餐', "The babies' first meal"], short: ['第一餐', 'First meal'] },
    share: { ico: '🤝', name: ['大哥別搶！輪流吃', 'No hogging! Take turns'], short: ['輪流吃', 'Take turns'] },
    visit: { ico: '🕳️', name: ['誰溜進來了？', 'Who is coming in?'], short: ['誰來了', 'Visitors'] },
    milk: { ico: '🥛', name: ['喀喀！討奶時間', 'Click click! Milk time'], short: ['討奶', 'Milk'] },
    brazil: { ico: '🇧🇷', name: ['大挑戰：巴西蚓螈的兩個月', 'Big challenge: two months in Brazil'], short: ['兩個月', '2 months'] },
  };
  const READY = {
    first: ['蚓螈媽媽捲成一圈，護著剛孵出來的寶寶。媽媽皮膚最外面長出一層<b>白白的營養皮</b>。<b>把寶寶拖到白白的地方</b>，寶寶會用特別的牙齒刮下來吃！', 'The caecilian mum curls around her new babies. The outside of her skin has grown a <b>white, nutritious layer</b>. <b>Drag a baby onto the white part</b> and it scrapes it off with special teeth!'],
    share: ['四隻寶寶！比較大的<b>大哥</b>會自己去搶最厚的營養皮，一吃就吃光。刮掉的皮要<b>過一陣子才長回來</b>。大哥吃飽了就<b>把牠拖開</b>，讓弟弟妹妹也吃得到！', 'Four babies! The bigger <b>big brother</b> crawls to the thickest patch by himself and eats it all. Scraped skin takes <b>a while to grow back</b>. When he is full, <b>drag him away</b> so his brothers and sisters get some too!'],
    visit: ['地道會有東西鑽進來！🐍 <b>蛇</b>：點一下讓媽媽擋住。🪱 <b>蚯蚓</b>：點一下給媽媽當點心。還有一隻<b>迷路的寶寶</b>要回家：牠有<b>眼睛點點和觸手</b>，千萬<b>別點牠</b>！', 'Things crawl in through the tunnel! 🐍 <b>Snake</b>: tap it and mum blocks it. 🪱 <b>Earthworm</b>: tap it for mum to snack on. And a <b>lost baby</b> is coming home: it has <b>tiny eyes and tentacles</b>, so <b>do not tap it</b>!'],
    milk: ['巴西的環紋蚓螈媽媽還會<b>給奶</b>！營養皮長得慢，有點餓的寶寶會爬到媽媽<b>尾巴的出口</b>，摸摸、<b>喀喀</b>叫。好幾隻在叫的時候，<b>按住「🥛 給奶」</b>。沒人在那裡，奶就流到土裡了！', "Brazil's ringed caecilian mums even make <b>milk</b>! Skin grows back slowly, so hungry babies crawl to the <b>opening at mum's tail</b>, nuzzle it and go <b>click click</b>. When several are clicking, <b>hold “🥛 Milk”</b>. If nobody is there, the milk soaks into the soil!"],
    brazil: ['大挑戰！2024 年科學家在巴西觀察環紋蚓螈：媽媽照顧寶寶<b>大約兩個月</b>，給皮又給奶。六隻寶寶、會搶的大哥、地道的訪客，<b>8 週</b>內把寶寶都養大，媽媽也要撐住！', 'The big challenge! In 2024 scientists in Brazil watched ringed caecilians: the mum cared for her babies for <b>about two months</b>, giving skin and milk. Six babies, a greedy big brother and tunnel visitors: raise them all within <b>8 weeks</b>, and keep mum going too!'],
  };
  const FAIL = {
    starve: ['<b>有一隻寶寶餓昏了！</b>😵 寶寶一直在消化，肚子很快又空了。', '<b>A baby fainted from hunger!</b> 😵 Babies digest fast and soon get hungry again.'],
    snake: ['<b>蛇鑽進育嬰房了！</b>寶寶嚇得到處亂鑽，媽媽只好帶著寶寶搬家。', '<b>A snake got into the nursery!</b> The babies wriggled off in a panic, and mum had to move house.'],
    thin: ['<b>媽媽太瘦，撐不住了！</b>長新的營養皮、做奶都要用媽媽的力氣。', '<b>Mum got too thin to keep going!</b> Growing new skin and making milk both use up her energy.'],
    late: ['<b>時間到了，還有寶寶沒長大。</b>', '<b>Time is up and some babies have not grown yet.</b>'],
  };
  const FIX = {
    starve: ['改進：看寶寶頭上的<b>飽足條</b>，變黃就先把<b>最餓的</b>拖到最厚的營養皮。大哥搶吃的時候把牠拖開。', 'Fix: watch the <b>fullness bars</b>. When one turns yellow, drag the <b>hungriest</b> baby to the thickest patch first, and pull the big brother away when he hogs.'],
    snake: ['改進：一看到 🐍<b>（有鱗片、分叉的舌頭）</b>就<b>點牠</b>，媽媽會用頭擋住地道。', 'Fix: as soon as you see 🐍 <b>(scales and a forked tongue)</b>, <b>tap it</b> and mum blocks the tunnel with her head.'],
    thin: ['改進：沒有寶寶在出口<b>喀喀叫</b>就別給奶；路過的<b>蚯蚓</b>點一下給媽媽補力氣；別讓大哥一直吃。', 'Fix: do not give milk unless babies are <b>clicking</b> at the opening, tap passing <b>earthworms</b> so mum can refuel, and do not let the big brother eat all the time.'],
    late: ['改進：營養皮一長好就馬上讓寶寶去吃，<b>每片都不要空著</b>。有奶的關卡，寶寶喀喀叫就給奶。', 'Fix: send a baby as soon as a patch grows back so <b>no patch sits unused</b>. In milk levels, give milk when the babies click.'],
  };
  const CLEAR = {
    first: ['<b>寶寶吃飽長大了！</b>蚓螈寶寶剛孵出來就有<b>特別的寶寶牙</b>，可以把媽媽皮膚最外層刮下來。這叫<b>膚食性</b>（吃皮）。', '<b>The babies ate and grew!</b> Caecilian babies hatch with <b>special baby teeth</b> for scraping off the outer layer of mum\'s skin. This is called <b>skin feeding</b>.'],
    share: ['<b>大家都吃到了！</b>媽媽的營養皮被刮掉之後，要<b>過幾天</b>才長回新的一層，所以要好好分配。', '<b>Everyone got some!</b> After the skin is scraped off, it takes <b>a few days</b> for a new layer to grow, so it has to be shared well.'],
    visit: ['<b>育嬰房安全了！</b>蛇有鱗片和叉舌頭；蚯蚓沒有眼睛、沒有骨頭；蚓螈寶寶有小眼睛、觸手和脊椎骨。長得像，其實差很多！', '<b>The nursery is safe!</b> Snakes have scales and a forked tongue; earthworms have no eyes and no bones; caecilian babies have tiny eyes, tentacles and a backbone. They look alike but are very different!'],
    milk: ['<b>寶寶喝到奶了！</b>環紋蚓螈的奶是媽媽<b>輸卵管壁上的腺體</b>做的，油油的、有脂肪和醣類。寶寶摸摸、喀喀叫，奶就出來了。', '<b>The babies got their milk!</b> Ringed caecilian milk is made by <b>glands in the wall of the oviduct</b>. It is rich in fats and sugars. The babies nuzzle and click, and out comes the milk.'],
    brazil: ['<b>兩個月，寶寶都長大了！</b>2024 年巴西的研究錄到寶寶在媽媽身後摸摸、發出<b>高頻的聲音</b>，奶出來前叫得最熱烈。蚓螈是第一種被發現會給奶的生蛋兩棲類！', '<b>Two months, and every baby grew!</b> In 2024 researchers in Brazil recorded the babies nuzzling mum\'s rear and making <b>high-pitched sounds</b>, loudest just before the milk came. Caecilians are the first egg-laying amphibians known to make milk!'],
  };
  const REC = {
    teeth: { ico: '🦷', name: ['寶寶的特別牙齒', 'Special baby teeth'], text: ['蚓螈寶寶剛孵出來就有一套特別的牙齒，專門用來刮媽媽的營養皮；長大以後，會換成比較尖的大人牙齒。', 'Caecilian babies hatch with a special set of teeth made for scraping mum\'s nutritious skin. As they grow, these are replaced by pointier adult teeth.'], how: ['失敗一次就拿到', 'Lose a level once'], date: ['寶寶期', 'Babyhood'] },
    kenya: { ico: '🇰🇪', name: ['肯亞的吃皮寶寶', 'Skin-eaters of Kenya'], text: ['2006 年，科學家在肯亞的泰塔山發現 Boulengerula taitanus：媽媽的皮膚外層變厚、充滿脂肪，寶寶把它剝下來吃。寶寶孵化後一週，媽媽少了大約七分之一的體重。', 'In 2006 scientists in the Taita Hills of Kenya found that Boulengerula taitanus mums grow a thick, fatty outer skin that the babies peel off and eat. In the week after hatching, the mums lost about a seventh of their weight.'], how: ['過第 2 關', 'Clear level 2'], date: ['2006', '2006'] },
    brazil08: { ico: '🌎', name: ['南美也有', 'South America too'], text: ['2008 年，研究發現南美的環紋蚓螈也會讓寶寶吃媽媽的皮。牠和肯亞的蚓螈親戚關係很遠，科學家猜這個習慣可能非常古老。', 'In 2008 researchers found that the South American ringed caecilian also feeds its babies on skin. It is only distantly related to the Kenyan one, so scientists think the habit may be very old.'], how: ['過第 3 關', 'Clear level 3'], date: ['2008', '2008'] },
    guiana: { ico: '🔍', name: ['名字叫「吃皮的」', 'Named “skin eater”'], text: ['2013 年，法屬圭亞那的新種蚓螈被取名 Microcaecilia dermatophaga，dermatophaga 的意思就是「吃皮的」，因為牠的寶寶也吃媽媽的皮。', 'In 2013 a new caecilian from French Guiana was named Microcaecilia dermatophaga. Dermatophaga means “skin eater”, because its babies eat their mother\'s skin too.'], how: ['完成地底偵探', 'Finish the detective game'], date: ['2013', '2013'] },
    milk: { ico: '🥛', name: ['蚓螈會給奶', 'Caecilian milk'], text: ['2024 年《Science》：巴西的環紋蚓螈媽媽會從身體後端流出油油的「奶」，寶寶摸摸、發出高頻的聲音討奶，大約持續兩個月。寶寶第一週體重就多了一倍以上！', '2024, Science: ringed caecilian mums in Brazil release a fatty “milk” from the rear of the body. The babies nuzzle and make high-pitched sounds to beg, for about two months, and more than double their weight in the first week!'], how: ['過第 5 關', 'Clear level 5'], date: ['2024', '2024'] },
  };
  // 地底偵探
  const ANIMAL_TEXT = {
    taita: { name: ['泰塔山蚓螈（肯亞）', 'Taita caecilian (Kenya)'], fact: ['牠就是 2006 年被發現會讓寶寶吃皮的蚓螈！沒有腳，可是有頭骨、脊椎骨，皮膚濕濕滑滑，是<b>兩棲類</b>，跟青蛙比較親。', 'This is the caecilian found in 2006 to feed its babies on skin! No legs, but it has a skull and a backbone and moist skin. It is an <b>amphibian</b>, a closer relative of frogs.'] },
    worm: { name: ['蚯蚓', 'Earthworm'], fact: ['蚯蚓<b>沒有骨頭</b>，是無脊椎動物；沒有眼睛，身體一節一節，還有一圈比較粗的<b>環帶</b>。', 'Earthworms have <b>no bones</b>, so they are invertebrates. They have no eyes, a body made of segments and a thicker band called the <b>clitellum</b>.'] },
    snake: { name: ['小蛇', 'Small snake'], fact: ['蛇是<b>爬蟲類</b>：乾乾的鱗片、分叉的舌頭，身體裡有好多長長的肋骨。', 'Snakes are <b>reptiles</b>: dry scales, a forked tongue and lots of long ribs inside.'] },
    blind: { name: ['盲蛇', 'Blind snake'], fact: ['盲蛇小小的、亮亮的，很像蚯蚓，可是<b>有鱗片和骨頭</b>，是真的蛇！台灣也常看到鉤盲蛇。', 'Blind snakes are small and shiny and look like earthworms, but they <b>have scales and bones</b>: real snakes! The brahminy blind snake is common in Taiwan.'] },
    ringed: { name: ['環紋蚓螈（巴西）', 'Ringed caecilian (Brazil)'], fact: ['藍黑色的身體、白色的環紋。2024 年科學家發現牠的媽媽會<b>給寶寶喝奶</b>！', 'A blue-black body with white rings. In 2024 scientists found that its mothers <b>feed their babies milk</b>!'] },
    bigworm: { name: ['大蚯蚓', 'Big earthworm'], fact: ['再長再粗也是蚯蚓：<b>沒有眼睛、沒有骨頭</b>。', 'However long and fat, it is still an earthworm: <b>no eyes and no bones</b>.'] },
  };
  const CLUE_TEXT = {
    head: { ico: '👀', name: ['頭', 'Head'], v: { tent: ['小眼睛＋觸手', 'Tiny eyes + tentacles'], none: ['沒有眼睛', 'No eyes'], tongue: ['叉舌頭＋眼睛', 'Forked tongue + eyes'], tiny: ['舌頭＋眼睛藏在鱗片下', 'Tongue + eyes under scales'] } },
    bone: { ico: '🦴', name: ['骨頭（X 光）', 'Bones (X-ray)'], v: { spine: ['頭骨＋脊椎骨', 'Skull + backbone'], ribs: ['脊椎骨＋好多肋骨', 'Backbone + many ribs'], none: ['沒有骨頭', 'No bones'] } },
    skin: { ico: '✋', name: ['皮膚', 'Skin'], v: { rings: ['濕濕滑滑＋環紋', 'Moist + rings'], segs: ['一節一節＋環帶', 'Segments + band'], scales: ['乾乾的鱗片', 'Dry scales'], shiny: ['亮亮的小鱗片', 'Shiny little scales'] } },
  };
  const KIND_TEXT = { caecilian: { ico: '🤱', name: ['蚓螈', 'Caecilian'], sub: ['兩棲類', 'amphibian'] }, worm: { ico: '🪱', name: ['蚯蚓', 'Earthworm'], sub: ['無脊椎動物', 'invertebrate'] }, snake: { ico: '🐍', name: ['蛇', 'Snake'], sub: ['爬蟲類', 'reptile'] } };

  // ---------- 狀態 ----------
  let records = load('kidsci-caecilian-records', []).filter((k) => REC[k]);
  let best = load('kidsci-caecilian-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let detDone = load('kidsci-caecilian-detective', {}); if (typeof detDone !== 'object' || !detDone || Array.isArray(detDone)) detDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const ng = { lv: 0, s: M.start(0), stage: 'ready', tries: 1, demo: false, auto: false, acc: 0, think: 0, autoMilk: false, endT: 0, stars: 0, newBest: false, showRec: null, fresh: null, milkBtn: false, milkCv: false, milkKey: false, drag: null, sel: -1, bv: [], vv: [], seen: {}, sndT: {} };
  const dt2 = { q: 0, clues: {}, dwell: {}, lens: { x: 190, y: 185, tx: 190, ty: 185 }, dragging: false, answered: null, wrong: null, done: false, xray: false, tentSeen: false, correct: 0 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); ng.fresh = id; save('kidsci-caecilian-records', records);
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
        audio.out = a.createGain(); audio.out.gain.value = 0.62;
        audio.out.connect(comp).connect(a.destination);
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
    const a = ac(); if (!a || !audio.noise) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.16) => tone('sine', freq, freq * 0.35, 0.2, gain);
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  const buzz = (p) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(p); } catch { /* 沒有震動也沒關係 */ } };
  // 刮刮（寶寶刮皮）、喀喀（討奶的高頻聲音）、咕嚕（喝奶）、嘶（蛇）
  const scrape = () => burst('bandpass', 2600, 1700, 0.07, 0.05, 0, 2.5);
  const click = () => { tone('square', 3400, 3100, 0.018, 0.025); tone('square', 3600, 3300, 0.018, 0.022, 0.06); };
  const slurp = () => tone('sine', rnd(420, 520), rnd(760, 900), 0.12, 0.06);
  const hiss = () => burst('highpass', 5200, 4200, 0.7, 0.07, 0, 0.6);

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const VIEW = { x0: -300, x1: 300, y0: -320, y1: 300 };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = VIEW.x1 - VIEW.x0, h = VIEW.y1 - VIEW.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (VIEW.x0 + w / 2) * s, oy: ch / 2 - (VIEW.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
  }
  function world() { const j = shake > 0 && !reduce ? 7 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(20,12,8,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(sx(x), lo, Math.max(lo, hi)), py = clamp(sy(y), size, ch - size);
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, py);
    ctx.fillStyle = color; ctx.fillText(text, px, py);
    world();
  }
  function floatText(text, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === text);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span');
    el.dataset.t = text; el.textContent = text; if (big) el.className = 'big';
    el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 80, ch - 60) + live.length * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子：營養皮碎屑、奶滴、彩帶 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'flake') { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; }
      else if (p.kind === 'milk') { p.vy += 160 * dt; }
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vy += 60 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'flake') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 1.6); ctx.fillStyle = '#fff1cf'; ctx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); ctx.restore(); }
      else if (p.kind === 'milk') { ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = '#fffdf6'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 0.8, p.r, 0, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#ffe68a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'dirt') { ctx.globalAlpha = a; ctx.fillStyle = '#7a5434'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
  }
  function confetti(x, y, k = 1) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#c9a8ff', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(120, 360) * k; puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 8), rnd(1.4, 2.6), cols[i % cols.length]); }
    for (let i = 0; i < 24; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }

  // ---------- 育嬰房的位置 ----------
  const NEST = { x: 0, y: 40, R: 200, W: 46 };
  const A_TAIL = -62 * DEG, A_HEAD = 242 * DEG;               // 媽媽的尾巴（右上）和頭（左上），中間上面是地道口
  const PATCH_A = [-26, 22, 70, 118, 166, 214].map((d) => d * DEG);
  const R_IN = NEST.R - NEST.W / 2;
  const at = (a, r) => ({ x: NEST.x + Math.cos(a) * r, y: NEST.y + Math.sin(a) * r });
  const VENT = at(A_TAIL + 7 * DEG, R_IN - 6);
  const HEADP = at(A_HEAD - 4 * DEG, NEST.R);
  const TUN = { top: -322, end: -128, start: -245 };
  const visPos = (v) => { const y = mix(TUN.start, TUN.end, v.prog); return { x: Math.sin(v.prog * 9 + (v.kind === 'snake' ? 1 : 0)) * 12, y }; };
  const lvNow = () => M.level(ng.lv);
  const babyScale = (b) => 0.78 + 0.4 * clamp(b.grow / lvNow().need, 0, 1);

  function resetNest() {
    Object.assign(ng, { s: M.start(ng.lv), stage: 'ready', demo: false, auto: false, acc: 0, think: 0, autoMilk: false, endT: 0, stars: 0, newBest: false, drag: null, sel: -1, seen: {}, sndT: {} });
    ng.milkBtn = ng.milkCv = ng.milkKey = false;
    ng.bv = ng.s.babies.map((b, k) => { const a = rnd(6.28), r = rnd(20, 80); const p = { x: NEST.x + Math.cos(a) * r, y: NEST.y + Math.sin(a) * r }; return { x: p.x, y: p.y, ang: rnd(6.28), tx: p.x, ty: p.y, wT: rnd(1, 3), eat: 0, bounce: 0, flee: 0 }; });
    ng.vv = []; parts.length = 0;
    // 迷路的寶寶一開始在地道口外面（看不到）
    ng.s.babies.forEach((b, k) => { if (!b.home) Object.assign(ng.bv[k], { x: 0, y: TUN.top, tx: 0, ty: TUN.top }); });
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || ng.stage === 'play' || !M.LEVELS[i]) return;
    ac(); ng.lv = i; ng.tries = 1; ng.showRec = null; resetNest(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startNest(demo = false) {
    if (ng.stage === 'play') return;
    ac(); if (ng.stage !== 'ready') resetNest();
    ng.demo = !!demo; ng.stage = 'play'; ng.showRec = null; ng.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (ng.stage === 'play') return; ng.tries++; resetNest(); startNest(); }
  function demo() { if (ng.stage === 'play') return; resetNest(); startNest(true); }
  const ctrl = () => ng.stage === 'play' && !ng.demo && !ng.auto;
  function finish(res) {
    const s = ng.s; ng.endT = 0; ng.drag = null; ng.milkBtn = ng.milkCv = ng.milkKey = false;
    if (res === 'grown') {
      ng.stage = 'win'; ng.stars = M.stars(s, ng.lv);
      confetti(NEST.x, NEST.y - 60); ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1560, 0.1), 480); buzz([40, 40, 80]);
      ng.bv.forEach((v) => { v.bounce = 1.2; });
      floatText(T('🎉 寶寶都長大了！', '🎉 All the babies grew!'), 0, NEST.y - 40, true);
      if (!ng.demo) {
        ng.newBest = ng.stars > (best[ng.lv] || 0);
        if (ng.newBest) { best[ng.lv] = ng.stars; save('kidsci-caecilian-stars', best); }
        const id = lvNow().id;
        if (id === 'share') unlock('kenya');
        if (id === 'visit') unlock('brazil08');
        if (id === 'brazil') unlock('milk');
      }
    } else {
      ng.stage = 'fail'; ng.result = res; shake = 0.4;
      tone('sine', 640, 200, 0.55, 0.14); setTimeout(() => tone('triangle', 170, 110, 0.3, 0.16), 260); buzz([70, 40, 110]);
      const txt = { starve: T('😵 餓昏了！', '😵 Fainted!'), snake: T('🐍 蛇鑽進來了！', '🐍 Snake inside!'), thin: T('😩 媽媽撐不住了', '😩 Mum is worn out'), late: T('⌛ 時間到', "⌛ Time's up") }[res];
      floatText(txt, 0, NEST.y - 40, true);
      if (res === 'snake') ng.bv.forEach((v) => { v.flee = 1; });
      if (!ng.demo) unlock('teeth');
    }
    ng.result = res; renderPanel();
  }
  /** 找一片空著、最厚的營養皮（給點一下寶寶、鍵盤用）。 */
  function bestPatch(s) { let bp = -1; for (let p = 0; p < M.PATCHES; p++) if (!M.taken(s, p) && (bp < 0 || s.patches[p] > s.patches[bp])) bp = p; return bp; }
  function sendBaby(k, walk = true) {
    const p = bestPatch(ng.s); if (p < 0) { ng.s = M.drop(ng.s, k, null); floatText(T('都有人在吃了', 'All patches busy'), 0, NEST.y); return; }
    if (ng.s.patches[p] < 0.15) floatText(T('營養皮還沒長好', 'The skin is not grown back yet'), at(PATCH_A[p], R_IN - 40).x, at(PATCH_A[p], R_IN - 40).y);
    ng.s = M.drop(ng.s, k, { kind: 'skin', p }, walk); pop(700, 0.06);
  }
  function tapVisitor(vi) {
    const before = ng.s, v = before.visitors[vi]; if (!v || v.gone) return;
    ng.s = M.tap(ng.s, vi); const p = visPos(v);
    if (v.kind === 'snake') { tone('triangle', 220, 90, 0.22, 0.22); pop(300, 0.12); buzz(60); shake = 0.25; floatText(T('🛡️ 媽媽擋住了！', '🛡️ Mum blocked it!'), p.x, p.y); for (let i = 0; i < 14; i++) puff(p.x + rnd(-20, 20), p.y + rnd(-10, 10), rnd(-120, 120), rnd(-160, -20), 'dirt', rnd(3, 6), rnd(0.4, 0.8)); }
    else if (v.kind === 'worm') { tone('sine', 320, 110, 0.26, 0.16); setTimeout(() => pop(900, 0.07), 160); floatText(T('😋 點心！力氣 +10', '😋 Snack! Energy +10'), p.x, p.y); }
    else { tone('sine', 900, 1500, 0.16, 0.09); setTimeout(() => tone('sine', 1300, 700, 0.2, 0.07), 120); floatText(T('😢 那是自己的寶寶！', '😢 That is her own baby!'), p.x, p.y); buzz([30, 30, 30]); }
  }
  function stepNest(dt) {
    stepParts(dt); shake = Math.max(0, shake - dt);
    const lv = ng.lv, L0 = lvNow();
    if (ng.stage === 'play') {
      // 隊長示範／自動：每 0.3 秒想一次
      if (ng.demo || ng.auto) {
        ng.think -= dt;
        if (ng.think <= 0) {
          ng.think = 0.3; const d = M.autopilot(ng.s, lv);
          for (const a of d.acts) { if (a.type === 'tap') tapVisitor(a.vi); else ng.s = M.drop(ng.s, a.k, a.target, true); }
          ng.autoMilk = !!d.milk;
        }
      }
      const milk = ng.demo || ng.auto ? ng.autoMilk : (ng.milkBtn || ng.milkCv || ng.milkKey);
      ng.acc += dt;
      const DT = 1 / 60;
      while (ng.acc >= DT && ng.stage === 'play') {
        ng.acc -= DT;
        const before = ng.s;
        ng.s = M.step(ng.s, { milk }, DT, lv);
        events(before, ng.s);
        if (ng.s.res) { finish(ng.s.res); break; }
      }
    } else if (ng.stage === 'fail' || ng.stage === 'win') ng.endT += dt;
    moveBabies(dt);
    updateNest();
  }
  /** 比較前後兩個狀態，做聲音、碎屑、飄字。 */
  function events(a, b) {
    const t = time;
    b.babies.forEach((nb, k) => {
      const ob = a.babies[k], v = ng.bv[k];
      if (nb.at && nb.at.kind === 'skin' && nb.wait <= 0 && b.patches[nb.at.p] < a.patches[nb.at.p] - 1e-6) {
        v.eat = 0.25;
        if (!ng.sndT['s' + k] || t - ng.sndT['s' + k] > 0.2) { ng.sndT['s' + k] = t; scrape(); }
        if (Math.random() < 0.35) { const h = headPos(k); puff(h.x + rnd(-6, 6), h.y + rnd(-6, 6), rnd(-60, 60), rnd(-60, 60), 'flake', rnd(2, 4), rnd(0.4, 0.8)); }
      }
      if (ob.at && !nb.at && nb.why) {
        const h = headPos(k);
        if (nb.why === 'full') floatText(T('😋 飽了！', '😋 Full!'), h.x, h.y - 30);
        else if (nb.why === 'milkfull') floatText(T('🥛 喝飽了', '🥛 Full of milk'), h.x, h.y - 30);
        nb.why = null;
      }
      if (ob.grow < lvNow().need && nb.grow >= lvNow().need) { v.bounce = 1; ding(); const h = headPos(k); floatText(T('⭐ 長大了！', '⭐ Grown!'), h.x, h.y - 40); for (let i = 0; i < 12; i++) puff(h.x, h.y, rnd(-140, 140), rnd(-160, 20), 'spark', rnd(2, 4), rnd(0.3, 0.7)); }
      if (!ob.home && nb.home) { ding(); floatText(T('🏠 寶寶回家了！', '🏠 Baby is home!'), 0, TUN.end + 40); }
    });
    // 奶
    if (b.milking) {
      if (Math.random() < 0.5) puff(VENT.x + rnd(-4, 4), VENT.y + rnd(-4, 4), rnd(-80, 30), rnd(-40, 40), 'milk', rnd(3, 5), rnd(0.4, 0.7));
      if (!ng.sndT.m || t - ng.sndT.m > 0.13) { ng.sndT.m = t; slurp(); }
      if (b.spilled > a.spilled + 1e-6 && (!ng.sndT.sp || t - ng.sndT.sp > 1.2)) { ng.sndT.sp = t; floatText(T('💧 沒人喝，流到土裡了', '💧 Nobody drinking: it soaks away'), VENT.x - 40, VENT.y + 60); }
    }
    // 喀喀聲（寶寶在出口討奶）
    const clickers = b.babies.filter((x) => x.home && x.at && x.at.kind === 'vent' && x.wait <= 0).length;
    if (clickers && Math.random() < clickers * 0.018 && !b.milking) click();
    // 地道的訪客
    b.visitors.forEach((v, vi) => {
      if (!a.visitors[vi]) { const p = visPos(v); if (v.kind === 'snake') { hiss(); floatText(T('🐍 有蛇！點牠！', '🐍 Snake! Tap it!'), p.x + 60, p.y + 30); } else if (v.kind === 'worm') pop(380, 0.06); else tone('sine', 1100, 1400, 0.12, 0.05); }
      else if (!a.visitors[vi].gone && v.gone === 'home') { /* 寶寶回家：上面處理 */ }
    });
    if (b.lastEvent === 'block') { /* 已經在 tapVisitor 處理 */ }
  }
  /** 寶寶的頭在哪裡（世界座標）。 */
  function headPos(k) { const v = ng.bv[k]; return { x: v.x, y: v.y }; }
  function moveBabies(dt) {
    const s = ng.s, k6 = reduce ? 1 : Math.min(1, dt * 6);
    const ventK = s.babies.filter((b) => b.home && b.at && b.at.kind === 'vent').map((b) => b.id);
    s.babies.forEach((b, k) => {
      const v = ng.bv[k]; if (!v) return;
      v.eat = Math.max(0, v.eat - dt); v.bounce = Math.max(0, v.bounce - dt * 1.4);
      if (ng.drag && ng.drag.k === k) { v.x = ng.drag.x; v.y = ng.drag.y; return; }
      let tx = v.tx, ty = v.ty, ta = v.ang;
      if (!b.home) {
        const vis = s.visitors.find((w) => w.baby === k && !w.gone);
        if (vis) { const p = visPos(vis); tx = p.x; ty = p.y + 18; ta = Math.PI / 2 + (vis.scared > 0 ? Math.PI : 0); v.x = tx; v.y = ty; v.ang = ta; return; }
        v.x = 0; v.y = TUN.top; return;
      }
      if (ng.stage === 'fail' && ng.result === 'snake') {
        const a = Math.atan2(v.y - NEST.y, v.x - NEST.x) || k; tx = NEST.x + Math.cos(a) * 150; ty = NEST.y + Math.sin(a) * 150; ta = a + Math.PI;
      } else if (b.at && b.at.kind === 'skin') {
        const a = PATCH_A[b.at.p], p = at(a, R_IN - 12 - 7 * babyScale(b)); tx = p.x; ty = p.y; ta = a;
      } else if (b.at && b.at.kind === 'vent') {
        const j = ventK.indexOf(k), n = ventK.length, base = Math.atan2(NEST.y - VENT.y, NEST.x - VENT.x), phi = base + (j - (n - 1) / 2) * 0.5;
        tx = VENT.x + Math.cos(phi) * 40; ty = VENT.y + Math.sin(phi) * 40; ta = phi + Math.PI;
      } else {
        v.wT -= dt;
        if (v.wT <= 0 || Math.hypot(v.tx - NEST.x, v.ty - NEST.y) > 110) { const a = rnd(6.28), r = rnd(10, 95); v.tx = NEST.x + Math.cos(a) * r; v.ty = NEST.y + Math.sin(a) * r; v.wT = rnd(2, 4); }
        tx = v.tx; ty = v.ty;
        const dx = tx - v.x, dy = ty - v.y, d = Math.hypot(dx, dy);
        if (d > 2) { const sp = Math.min(d, 45 * dt); v.x += (dx / d) * sp; v.y += (dy / d) * sp; ta = Math.atan2(dy, dx); }
        let da = ((ta - v.ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI; v.ang += da * Math.min(1, dt * 4);
        return;
      }
      const kk = b.wait > 0 ? Math.min(1, dt * 3.5) : k6;
      v.x += (tx - v.x) * kk; v.y += (ty - v.y) * kk;
      let da = ((ta - v.ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI; v.ang += da * kk;
    });
  }

  // ---------- 畫育嬰房 ----------
  const PEBBLES = Array.from({ length: 70 }, () => ({ x: rnd(-420, 420), y: rnd(-330, 320), r: rnd(3, 9), c: Math.random() }));
  const ROOTS = Array.from({ length: 7 }, (_, i) => ({ x: -380 + i * 125 + rnd(-30, 30), len: rnd(60, 140), w: rnd(0.4, 1) }));
  function soil(dark = false) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, dark ? '#2a1d14' : '#4a3222'); g.addColorStop(0.5, dark ? '#22170f' : '#3b2719'); g.addColorStop(1, '#1c120b');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 地表：草
    ctx.fillStyle = '#4f7a3a'; ctx.fillRect(-900, -380, 1800, 64);
    ctx.fillStyle = '#6aa04b'; for (let x = -900; x < 900; x += 14) { ctx.beginPath(); ctx.moveTo(x, -316); ctx.lineTo(x + 5, -332 - (Math.abs(Math.sin(x)) * 10)); ctx.lineTo(x + 10, -316); ctx.fill(); }
    ctx.fillStyle = '#3a2618'; ctx.fillRect(-900, -318, 1800, 6);
    for (const p of PEBBLES) { ctx.fillStyle = p.c < 0.5 ? 'rgba(140,105,75,.35)' : 'rgba(90,64,44,.5)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 1.3, p.r, p.c * 3, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(160,120,80,.35)'; ctx.lineCap = 'round';
    for (const r of ROOTS) { ctx.lineWidth = 4 * r.w; ctx.beginPath(); ctx.moveTo(r.x, -316); ctx.quadraticCurveTo(r.x + 20, -316 + r.len * 0.6, r.x - 10, -316 + r.len); ctx.stroke(); }
  }
  function nestChamber() {
    // 地道和育嬰房的洞
    ctx.fillStyle = '#1a100a';
    ctx.beginPath(); ctx.roundRect(-38, TUN.top + 4, 76, TUN.end - TUN.top + 30, 30); ctx.fill();
    const g = ctx.createRadialGradient(NEST.x, NEST.y, 40, NEST.x, NEST.y, NEST.R + 40);
    g.addColorStop(0, '#2d1d13'); g.addColorStop(1, '#170e08');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(NEST.x, NEST.y, NEST.R + 34, NEST.R + 30, 0, 0, 7); ctx.fill();
    // 蛋殼（剛孵出來）
    ctx.fillStyle = 'rgba(255,245,220,.18)';
    for (const [x, y, r] of [[-60, 120, 14], [-36, 132, 11], [70, 130, 12], [40, 140, 9]]) { ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.fill(); }
  }
  /** 一條蚓螈的身體：從頭 (x, y) 往 ang 的反方向畫一條會扭的身體。 */
  function caeBody(x, y, ang, len, r, col, ringCol, wig, phase) {
    const pts = [], N = 14;
    for (let i = 0; i <= N; i++) {
      const f = i / N, d = f * len, w = Math.sin(phase - f * 5) * wig * f;
      pts.push({ x: x - Math.cos(ang) * d + Math.cos(ang + Math.PI / 2) * w, y: y - Math.sin(ang) * d + Math.sin(ang + Math.PI / 2) * w });
    }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = col; ctx.lineWidth = r * 2;
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (const p of pts) ctx.lineTo(p.x, p.y); ctx.stroke();
    // 尾巴細一點
    ctx.lineWidth = r * 1.4; ctx.beginPath(); ctx.moveTo(pts[N - 3].x, pts[N - 3].y); ctx.lineTo(pts[N].x, pts[N].y); ctx.stroke();
    // 環紋
    ctx.strokeStyle = ringCol; ctx.lineWidth = Math.max(1, r * 0.18);
    for (let i = 1; i < N; i++) {
      const p = pts[i], q = pts[i + 1], a = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2, rr = r * (i > N - 3 ? 0.65 : 0.92);
      ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr); ctx.lineTo(p.x - Math.cos(a) * rr, p.y - Math.sin(a) * rr); ctx.stroke();
    }
    // 濕濕亮亮的反光
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = r * 0.35;
    ctx.beginPath(); for (let i = 1; i < N - 2; i++) { const p = pts[i], a = ang + Math.PI / 2; const px = p.x + Math.cos(a) * r * 0.45, py = p.y + Math.sin(a) * r * 0.45; if (i === 1) ctx.moveTo(px, py); else ctx.lineTo(px, py); } ctx.stroke();
    return pts;
  }
  /** 蚓螈的頭：小眼睛、觸手、嘴巴（吃的時候張開，露出小小的寶寶牙）。 */
  function caeHead(x, y, ang, r, col, { eating = false, mood = 'ok', big = false } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.25, r * 1.05, 0, 0, 7); ctx.fill();
    // 眼睛（兩邊各一個小點）、觸手（眼睛前面的小點）
    for (const sgn of [-1, 1]) {
      ctx.fillStyle = mood === 'faint' ? '#3a3040' : '#14101c';
      if (mood === 'faint') { ctx.strokeStyle = '#14101c'; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.moveTo(r * 0.1, sgn * r * 0.55 - r * 0.15); ctx.lineTo(r * 0.4, sgn * r * 0.55 + r * 0.15); ctx.moveTo(r * 0.4, sgn * r * 0.55 - r * 0.15); ctx.lineTo(r * 0.1, sgn * r * 0.55 + r * 0.15); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(r * 0.25, sgn * r * 0.55, r * 0.17, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r * 0.3, sgn * r * 0.5, r * 0.06, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#ffd9a8'; ctx.beginPath(); ctx.arc(r * 0.85, sgn * r * 0.62, r * 0.12, 0, 7); ctx.fill();
    }
    // 嘴巴
    if (eating) {
      const o = 0.35 + 0.25 * Math.sin(time * 30);
      ctx.fillStyle = '#5a2234'; ctx.beginPath(); ctx.ellipse(r * 1.05, 0, r * 0.32, r * o, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; for (const yy of [-0.22, 0, 0.22]) { ctx.beginPath(); ctx.moveTo(r * 1.0, yy * r - r * 0.07); ctx.lineTo(r * 1.22, yy * r); ctx.lineTo(r * 1.0, yy * r + r * 0.07); ctx.fill(); }
    } else {
      ctx.strokeStyle = '#3a2030'; ctx.lineWidth = r * 0.1; ctx.beginPath();
      if (mood === 'sad' || mood === 'faint') ctx.arc(r * 1.25, 0, r * 0.25, Math.PI * 0.6, Math.PI * 1.4); else ctx.arc(r * 0.8, 0, r * 0.32, -0.8, 0.8);
      ctx.stroke();
    }
    if (big) { ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(-r * 0.5, -r * 0.35); ctx.lineTo(-r * 0.2, -r * 0.65); ctx.lineTo(-r * 0.05, -r * 0.2); ctx.lineTo(r * 0.1, -r * 0.55); ctx.lineTo(r * 0.25, -r * 0.15); ctx.lineTo(-r * 0.5, -r * 0.15); ctx.fill(); }
    ctx.restore();
  }
  function drawMom() {
    const s = ng.s, e = s.energy / 100, w = NEST.W * (0.5 + 0.5 * e) * (ng.stage === 'fail' && ng.result === 'thin' ? 0.8 : 1);
    const col = '#5d5a8c', ring = 'rgba(235,230,255,.45)';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#3b3866'; ctx.lineWidth = w + 6; ctx.beginPath(); ctx.arc(NEST.x, NEST.y, NEST.R, A_TAIL, A_HEAD); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(NEST.x, NEST.y, NEST.R, A_TAIL, A_HEAD); ctx.stroke();
    // 呼吸（身體輕輕起伏）、環紋
    ctx.strokeStyle = ring; ctx.lineWidth = 2;
    for (let a = A_TAIL + 5 * DEG; a < A_HEAD - 6 * DEG; a += 6.5 * DEG) { const p = at(a, NEST.R - w / 2 + 2), q = at(a, NEST.R + w / 2 - 2); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = w * 0.18; ctx.beginPath(); ctx.arc(NEST.x, NEST.y, NEST.R + w * 0.22, A_TAIL + 0.1, A_HEAD - 0.1); ctx.stroke();
    // 營養皮（在身體內側）：白白的一層，越厚越寬
    for (let p = 0; p < M.PATCHES; p++) {
      const r = s.patches[p], a = PATCH_A[p], span = 19 * DEG;
      const eating = s.babies.some((b) => b.home && b.at && b.at.kind === 'skin' && b.at.p === p && b.wait <= 0);
      const thick = 3 + 13 * r;
      ctx.strokeStyle = `rgba(255,241,207,${0.25 + 0.75 * r})`; ctx.lineWidth = thick; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(NEST.x, NEST.y, NEST.R - w / 2 - thick / 2 + 3, a - span, a + span); ctx.stroke();
      if (r > 0.6) { ctx.fillStyle = 'rgba(255,250,232,.9)'; for (let k = -2; k <= 2; k++) { const q = at(a + k * 7 * DEG, NEST.R - w / 2 - thick + 4); ctx.beginPath(); ctx.arc(q.x, q.y, 2.6 * r, 0, 7); ctx.fill(); } }
      if (r >= 0.98 && ng.stage === 'play') { const q = at(a + Math.sin(time * 2 + p) * 12 * DEG, NEST.R - w / 2 - thick - 4); ctx.fillStyle = `rgba(255,255,255,${0.5 + 0.5 * Math.sin(time * 5 + p)})`; ctx.beginPath(); ctx.arc(q.x, q.y, 2.5, 0, 7); ctx.fill(); }
      if (eating) { const q = at(a, NEST.R - w / 2 - thick); ctx.fillStyle = 'rgba(255,200,120,.25)'; ctx.beginPath(); ctx.arc(q.x, q.y, 22 + 3 * Math.sin(time * 20), 0, 7); ctx.fill(); }
    }
    // 頭（左上）
    const h = HEADP, ha = A_HEAD + Math.PI / 2;
    caeHead(h.x, h.y, ha, w * 0.62, col, { mood: ng.stage === 'fail' && ng.result === 'thin' ? 'faint' : 'ok' });
    // 尾巴和出口（右上）
    const tp = at(A_TAIL, NEST.R);
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(tp.x, tp.y, w / 2, 0, 7); ctx.fill();
    if (lvNow().milk) {
      const g = s.gland, glow = 0.3 + 0.7 * g;
      ctx.fillStyle = `rgba(255,253,240,${glow})`; ctx.beginPath(); ctx.arc(VENT.x, VENT.y, 6 + 5 * g, 0, 7); ctx.fill();
      // 奶腺有多滿：小小的一圈
      ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(tp.x, tp.y, w / 2 + 9, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#fffdf0'; ctx.beginPath(); ctx.arc(tp.x, tp.y, w / 2 + 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * g); ctx.stroke();
    }
    if (ng.stage === 'fail' && ng.result === 'thin') for (let i = 0; i < 2; i++) { ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.ellipse(h.x + 30 + i * 10, h.y - 10 + ((time * 40 + i * 20) % 30), 3, 5, 0, 0, 7); ctx.fill(); }
  }
  function drawBaby(k) {
    const b = ng.s.babies[k], v = ng.bv[k]; if (!b || !v) return;
    if (!b.home && !ng.s.visitors.some((w) => w.baby === k && !w.gone)) return;
    const sc = babyScale(b) * (1 + 0.15 * Math.sin(v.bounce * 10) * (v.bounce > 0 ? 1 : 0)), r = 10 * sc * (b.big ? 1.18 : 1), len = 68 * sc * (b.big ? 1.15 : 1);
    const faint = ng.stage === 'fail' && ng.result === 'starve' && b.full <= 0.5;
    const col = faint ? '#8f8a96' : b.big ? '#9a7fbf' : '#b48fc4', ringC = 'rgba(255,255,255,.5)';
    const held = ng.drag && ng.drag.k === k;
    if (held) { ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(v.x + 6, v.y + 10, r * 2, r * 1.2, 0, 0, 7); ctx.fill(); }
    if (ng.sel === k && ng.stage === 'play') { ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.arc(v.x, v.y, r * 2.6, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    const wig = faint ? 0 : b.at && b.at.kind === 'skin' ? 5 : b.at ? 7 : 9;
    caeBody(v.x, v.y, v.ang, len, r, col, ringC, wig * sc, time * (b.at && b.at.kind === 'vent' ? 9 : 5) + k);
    caeHead(v.x, v.y, v.ang, r, col, { eating: v.eat > 0, mood: faint ? 'faint' : b.full < 25 ? 'sad' : 'ok', big: b.big });
    // 討奶：喀喀
    if (b.home && b.at && b.at.kind === 'vent' && b.wait <= 0 && ng.stage === 'play' && !ng.s.milking) {
      const ph = (time * 2 + k * 0.37) % 1;
      ctx.strokeStyle = `rgba(255,236,170,${1 - ph})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(v.x + Math.cos(v.ang) * r, v.y + Math.sin(v.ang) * r, 8 + ph * 18, v.ang - 0.7, v.ang + 0.7); ctx.stroke();
    }
  }
  /** 寶寶頭上的飽足條（螢幕座標，大小固定，不會太小）。 */
  function babyBars() {
    screen();
    const s = ng.s;
    s.babies.forEach((b, k) => {
      if (!b.home) return;
      const v = ng.bv[k], x = sx(v.x), y = sy(v.y) - (narrow ? 20 : 24), w = narrow ? 26 : 32, h = 6;
      const f = b.full / 100, low = b.full < 25;
      ctx.fillStyle = 'rgba(12,8,6,.75)'; ctx.beginPath(); ctx.roundRect(x - w / 2 - 2, y - h / 2 - 2, w + 4, h + 4, 4); ctx.fill();
      ctx.fillStyle = b.full > 50 ? '#5be28a' : b.full > 25 ? '#ffc34d' : `rgba(255,90,74,${0.6 + 0.4 * Math.sin(time * 12)})`;
      ctx.fillRect(x - w / 2, y - h / 2, w * f, h);
      // 長大多少：下面一條細細的紫色
      const g = clamp(b.grow / lvNow().need, 0, 1);
      ctx.fillStyle = '#2a1f3a'; ctx.fillRect(x - w / 2, y + h / 2 + 1, w, 3); ctx.fillStyle = '#d6b8ff'; ctx.fillRect(x - w / 2, y + h / 2 + 1, w * g, 3);
      if (g >= 1) { ctx.font = `700 ${narrow ? 11 : 13}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('⭐', x + w / 2 + 3, y); }
      else if (low && ng.stage === 'play') { ctx.font = `700 ${narrow ? 12 : 14}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('😢', x + w / 2 + 3, y); }
    });
    world();
  }
  function drawVisitor(v) {
    if (v.gone && v.gone !== 'in') return;
    const p = v.gone === 'in' ? { x: Math.sin(time * 3) * 30, y: mix(TUN.end, NEST.y - 20, Math.min(1, ng.endT * 1.5)) } : visPos(v), ang = Math.PI / 2 + (v.scared > 0 ? Math.PI : 0);
    if (v.kind === 'snake') {
      const pts = [], N = 18, len = 120;
      for (let i = 0; i <= N; i++) { const f = i / N; pts.push({ x: p.x + Math.sin(time * 6 - f * 7) * 14 * f, y: p.y - f * len }); }
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (let i = 0; i < N; i++) { const f = i / N; ctx.strokeStyle = '#5d8a3a'; ctx.lineWidth = 15 * (1 - f * 0.75); ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[i + 1].x, pts[i + 1].y); ctx.stroke(); }
      ctx.fillStyle = '#e8d36a'; for (let i = 1; i < N - 2; i += 2) { const q = pts[i]; ctx.beginPath(); ctx.moveTo(q.x, q.y - 4); ctx.lineTo(q.x + 4, q.y); ctx.lineTo(q.x, q.y + 4); ctx.lineTo(q.x - 4, q.y); ctx.fill(); }
      // 鱗片的小格子
      ctx.strokeStyle = 'rgba(20,40,10,.35)'; ctx.lineWidth = 1; for (let i = 1; i < N - 3; i++) { const q = pts[i]; ctx.beginPath(); ctx.arc(q.x, q.y, 5, 0.3, 2.8); ctx.stroke(); }
      ctx.fillStyle = '#4a7a2c'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 4, 11, 14, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd34d'; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(p.x + sg * 6, p.y + 6, 3.2, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.fillRect(p.x + sg * 6 - 0.8, p.y + 3.5, 1.6, 5); ctx.fillStyle = '#ffd34d'; }
      if (Math.sin(time * 9) > 0) { ctx.strokeStyle = '#e2384a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y + 17); ctx.lineTo(p.x, p.y + 27); ctx.lineTo(p.x - 4, p.y + 32); ctx.moveTo(p.x, p.y + 27); ctx.lineTo(p.x + 4, p.y + 32); ctx.stroke(); }
      if (!v.gone && ng.stage === 'play') { ctx.strokeStyle = `rgba(255,90,74,${0.5 + 0.5 * Math.sin(time * 10)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y - 20, 46, 0, 7); ctx.stroke(); }
    } else if (v.kind === 'worm') {
      const pts = [], N = 14, len = 80;
      for (let i = 0; i <= N; i++) { const f = i / N; pts.push({ x: p.x + Math.sin(time * 4 - f * 5) * 6 * f, y: p.y - f * len * (0.9 + 0.1 * Math.sin(time * 3)) }); }
      ctx.lineCap = 'round'; ctx.strokeStyle = '#d9778a'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (const q of pts) ctx.lineTo(q.x, q.y); ctx.stroke();
      ctx.strokeStyle = 'rgba(120,40,60,.45)'; ctx.lineWidth = 1.2; for (let i = 1; i < N; i++) { const q = pts[i]; ctx.beginPath(); ctx.moveTo(q.x - 5, q.y); ctx.lineTo(q.x + 5, q.y); ctx.stroke(); }
      ctx.strokeStyle = '#f2a7b0'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(pts[3].x, pts[3].y); ctx.lineTo(pts[5].x, pts[5].y); ctx.stroke();   // 環帶
      ctx.fillStyle = '#d9778a'; ctx.beginPath(); ctx.arc(p.x, p.y + 2, 5.5, 0, 7); ctx.fill();   // 尖尖的頭，沒有眼睛
    } else {
      // 迷路的寶寶：跟其他寶寶一樣畫（在 drawBaby），加一個問號泡泡
      if (!v.gone && ng.stage === 'play') label(v.scared > 0 ? '😢' : T('媽媽～', 'Mum~'), p.x + 40, p.y + 10, { size: narrow ? 11 : 13, color: '#ffe8f4' });
    }
  }
  /** 畫面上的操作提示：把餓的寶寶拖到最厚的營養皮（虛線箭頭）、出口喀喀叫時給奶。 */
  function hints() {
    if (ng.stage !== 'play' || ng.drag) return;
    const s = ng.s, lv = lvNow();
    const free = s.babies.filter((b) => b.home && !b.at && !b.held && !b.big && b.grow < lv.need).sort((a, b) => a.full - b.full)[0];
    const show = ng.demo ? false : (lv.id === 'first' || (free && free.full < 40));
    if (free && show) {
      const p = bestPatch(s);
      if (p >= 0 && s.patches[p] > 0.4) {
        const v = ng.bv[free.id], q = at(PATCH_A[p], R_IN - 26), k = (time * 0.8) % 1;
        ctx.strokeStyle = 'rgba(255,243,214,.85)'; ctx.lineWidth = 4; ctx.setLineDash([10, 9]); ctx.lineDashOffset = -time * 40;
        ctx.beginPath(); ctx.moveTo(v.x, v.y); ctx.quadraticCurveTo((v.x + q.x) / 2 + 30, (v.y + q.y) / 2 - 30, q.x, q.y); ctx.stroke(); ctx.setLineDash([]);
        const hx = mix(v.x, q.x, k), hy = mix(v.y, q.y, k);
        label('👆', hx, hy + 14, { size: narrow ? 22 : 28 });
        if (lv.id === 'first' && s.t < 8) label(T('拖過去！', 'Drag it!'), q.x, q.y + 34, { size: narrow ? 13 : 15, color: '#fff3d6' });
      }
    }
    if (lv.milk) {
      const n = s.babies.filter((b) => b.home && b.at && b.at.kind === 'vent' && b.wait <= 0).length;
      if (n >= 2 && s.gland > 0.25 && !s.milking) label(T(`♪ 喀喀 ×${n}　按住給奶`, `♪ Click ×${n}  hold Milk`), VENT.x - 70, VENT.y + 58, { size: narrow ? 12 : 14, color: '#fff3c4' });
    }
  }
  function hud() {
    screen();
    const s = ng.s, lv = lvNow(), y0 = 8, h = narrow ? 32 : 36, rightEnd = cw - 60, stack = cw < 600;   // 畫布窄的時候兩個框疊在左邊，中間的地道才看得到訪客
    // 左邊：媽媽的力氣
    const lw = stack ? clamp(cw * 0.4, 118, 160) : clamp(cw * 0.42, 128, 230);
    ctx.fillStyle = 'rgba(14,9,6,.78)'; ctx.beginPath(); ctx.roundRect(8, y0, lw, h, 12); ctx.fill();
    ctx.font = `800 ${narrow ? 11.5 : 13}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f0e6ff';
    const tl = stack ? '🤱' : T('🤱 媽媽', '🤱 Mum'); ctx.fillText(tl, 16, y0 + h / 2);
    const bx = 16 + ctx.measureText(tl).width + 8, bw = Math.max(30, 8 + lw - bx - 8 - (narrow ? 24 : 30));
    ctx.fillStyle = '#2a1f1a'; ctx.beginPath(); ctx.roundRect(bx, y0 + h / 2 - 6, bw, 12, 6); ctx.fill();
    const e = s.energy / 100; ctx.fillStyle = e > 0.5 ? '#c9a8ff' : e > 0.25 ? '#ffc34d' : '#ff6b5a'; ctx.beginPath(); ctx.roundRect(bx, y0 + h / 2 - 6, Math.max(6, bw * e), 12, 6); ctx.fill();
    if (lv.starE) { const mx = bx + bw * lv.starE / 100; ctx.fillStyle = '#ffd34d'; ctx.fillRect(mx - 1, y0 + h / 2 - 9, 2, 18); }
    ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.fillText(`${Math.round(s.energy)}`, 8 + lw - 8, y0 + h / 2);
    // 右邊：時間（最後一關用週）、長大了幾隻
    const left = Math.max(0, lv.time - s.t), total = s.babies.length, grown = s.babies.filter((b) => b.home && b.grow >= lv.need).length;
    const tt = lv.weeks && stack ? T(`📅 ${Math.min(lv.weeks, Math.floor(s.t / lv.time * lv.weeks) + 1)}/${lv.weeks} 週`, `📅 Wk ${Math.min(lv.weeks, Math.floor(s.t / lv.time * lv.weeks) + 1)}/${lv.weeks}`) : lv.weeks ? T(`📅 第 ${Math.min(lv.weeks, Math.floor(s.t / lv.time * lv.weeks) + 1)}/${lv.weeks} 週`, `📅 Week ${Math.min(lv.weeks, Math.floor(s.t / lv.time * lv.weeks) + 1)}/${lv.weeks}`) : `⏱ ${Math.ceil(left)}${T(' 秒', 's')}`;
    const gt = `🐣 ${grown}/${total}`;
    ctx.font = `800 ${narrow ? 11.5 : 13}px ${FONT}`;
    const rw = ctx.measureText(tt).width + ctx.measureText(gt).width + 34, rx = stack ? 8 : Math.max(8 + lw + 6, rightEnd - rw), ry = stack ? y0 + h + 5 : y0;
    ctx.fillStyle = 'rgba(14,9,6,.78)'; ctx.beginPath(); ctx.roundRect(rx, ry, rw, h, 12); ctx.fill();
    ctx.textAlign = 'left'; ctx.fillStyle = left < 10 && ng.stage === 'play' ? `rgba(255,${150 + 100 * Math.sin(time * 8)},120,1)` : '#fff3d6'; ctx.fillText(tt, rx + 10, ry + h / 2);
    ctx.fillStyle = '#d6b8ff'; ctx.fillText(gt, rx + 10 + ctx.measureText(tt).width + 14, ry + h / 2);
    world();
  }
  function drawNest() {
    soil();
    nestChamber();
    drawMom();
    for (const v of ng.s.visitors) if (v.kind !== 'lost') drawVisitor(v);
    ng.s.babies.forEach((_, k) => { if (!(ng.drag && ng.drag.k === k)) drawBaby(k); });
    for (const v of ng.s.visitors) if (v.kind === 'lost') drawVisitor(v);
    hints();
    drawParts();
    if (ng.drag) drawBaby(ng.drag.k);
    if (ng.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('👆 拖寶寶去吃營養皮', '👆 Drag babies to the skin'), 0, NEST.y + 20, { size: narrow ? 14 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (ng.demo && ng.stage === 'play') label(T('👀 隊長示範', '👀 Captain demo'), 0, NEST.y + 120, { size: narrow ? 12 : 14, color: '#fff3d6' });
    babyBars();
    hud();
  }

  // ---------- 地底偵探 ----------
  const DET = { y: 20, x0: -250, x1: 240 };
  const animal = () => M.ANIMALS[Math.min(dt2.q, M.ANIMALS.length - 1)];
  function detPath(an) {
    const len = an.look === 'blind' ? 0.75 : an.look === 'bigworm' ? 1.05 : 1, N = 24, pts = [];
    const x0 = DET.x0 + (1 - len) * 120, x1 = DET.x1;
    for (let i = 0; i <= N; i++) { const f = i / N; pts.push({ x: mix(x0, x1, f), y: DET.y + Math.sin(f * 5 + time * (an.kind === 'snake' ? 1.6 : 0.8)) * 26 }); }
    return pts;
  }
  const ZONE = { head: 0.04, bone: 0.42, skin: 0.75 };
  const zonePt = (z) => { const pts = detPath(animal()); const i = Math.round(ZONE[z] * (pts.length - 1)); return pts[i]; };
  const LOOK = {
    taita: { col: '#c48fa6', ring: 'rgba(255,240,245,.55)', r: 22 },
    ringed: { col: '#34405e', ring: 'rgba(240,246,255,.9)', r: 23 },
    worm: { col: '#d9778a', ring: 'rgba(110,30,50,.45)', r: 17 },
    bigworm: { col: '#9a5f72', ring: 'rgba(60,20,30,.5)', r: 23 },
    snake: { col: '#6b8f3e', ring: 'rgba(30,50,15,.4)', r: 19 },
    blind: { col: '#3b2f2c', ring: 'rgba(255,255,255,.18)', r: 12 },
  };
  function drawAnimal(an, xray = false) {
    const pts = detPath(an), lk = LOOK[an.look], N = pts.length - 1;
    const width = (f) => lk.r * (an.kind === 'snake' ? (1 - 0.75 * Math.pow(f, 2)) : an.kind === 'worm' ? (0.7 + 0.3 * Math.sin(Math.PI * Math.min(1, f * 1.1 + 0.05))) : (f > 0.92 ? 0.8 : 1));
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < N; i++) { const f = i / N; ctx.strokeStyle = xray ? 'rgba(150,200,255,.22)' : lk.col; ctx.lineWidth = width(f) * 2; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[i + 1].x, pts[i + 1].y); ctx.stroke(); }
    if (xray) {
      // X 光：骨頭
      if (an.bone !== 'none') {
        ctx.strokeStyle = '#e8f6ff'; ctx.fillStyle = '#e8f6ff';
        for (let i = 1; i < N; i++) { const p = pts[i], q = pts[i + 1], a = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2, f = i / N, rib = an.bone === 'ribs' ? width(f) * 0.95 : width(f) * 0.45;
          ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, 7); ctx.fill();
          ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a) * rib, p.y + Math.sin(a) * rib); ctx.lineTo(p.x - Math.cos(a) * rib, p.y - Math.sin(a) * rib); ctx.stroke(); }
        const h = pts[0]; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(h.x - 2, h.y, width(0) * 1.0, width(0) * 0.8, 0, 0, 7); ctx.stroke();
        ctx.beginPath(); ctx.arc(h.x - 4, h.y - 4, 2.5, 0, 7); ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(255,200,160,.5)'; ctx.lineWidth = 3; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (const p of pts) ctx.lineTo(p.x, p.y); ctx.stroke(); ctx.setLineDash([]);
      }
      return;
    }
    // 皮膚花紋
    for (let i = 1; i < N; i++) {
      const p = pts[i], q = pts[i + 1], a = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2, f = i / N, rr = width(f) * 0.95;
      if (an.skin === 'rings' || an.skin === 'segs') { ctx.strokeStyle = lk.ring; ctx.lineWidth = an.skin === 'rings' ? 2.2 : 1; for (const o of [0, 0.5]) { const x = mix(p.x, q.x, o), y = mix(p.y, q.y, o); ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); ctx.lineTo(x - Math.cos(a) * rr, y - Math.sin(a) * rr); ctx.stroke(); } }
      else { ctx.fillStyle = an.skin === 'shiny' ? 'rgba(255,255,255,.16)' : 'rgba(20,40,10,.35)'; for (const o of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * rr * o, p.y + Math.sin(a) * rr * o, rr * 0.28, 0, Math.PI); ctx.fill(); } }
      if (an.skin === 'scales' && i % 3 === 0) { ctx.fillStyle = '#d9c25a'; ctx.beginPath(); ctx.arc(p.x, p.y, rr * 0.3, 0, 7); ctx.fill(); }
    }
    if (an.skin === 'segs') { const p = pts[Math.round(N * 0.28)], q = pts[Math.round(N * 0.36)]; ctx.strokeStyle = an.look === 'bigworm' ? '#c98a98' : '#f2a7b0'; ctx.lineWidth = width(0.3) * 2.3; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
    if (an.skin === 'rings' || an.skin === 'shiny') { ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 1; i < N - 1; i++) { const p = pts[i]; if (i === 1) ctx.moveTo(p.x, p.y - width(i / N) * 0.5); else ctx.lineTo(p.x, p.y - width(i / N) * 0.5); } ctx.stroke(); }
    // 頭（左邊）
    const h = pts[0], r = width(0);
    ctx.fillStyle = an.kind === 'worm' ? lk.col : lk.col; ctx.beginPath(); ctx.ellipse(h.x - 2, h.y, r * (an.kind === 'worm' ? 0.85 : 1.15), r * (an.kind === 'worm' ? 0.85 : 1), 0, 0, 7); ctx.fill();
    if (an.head === 'tent') { for (const sg of [-1, 1]) { ctx.fillStyle = '#120c18'; ctx.beginPath(); ctx.arc(h.x - 3, h.y + sg * r * 0.5, r * 0.13, 0, 7); ctx.fill(); ctx.fillStyle = '#ffd9a8'; ctx.beginPath(); ctx.arc(h.x - r * 0.75, h.y + sg * r * 0.55, r * 0.11, 0, 7); ctx.fill(); } }
    else if (an.head === 'tongue') { for (const sg of [-1, 1]) { ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(h.x - 2, h.y + sg * r * 0.5, r * 0.25, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.fillRect(h.x - 2.5, h.y + sg * r * 0.5 - r * 0.2, 1.5, r * 0.4); } if (Math.sin(time * 8) > 0) { ctx.strokeStyle = '#e2384a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(h.x - r, h.y); ctx.lineTo(h.x - r - 12, h.y); ctx.lineTo(h.x - r - 17, h.y - 4); ctx.moveTo(h.x - r - 12, h.y); ctx.lineTo(h.x - r - 17, h.y + 4); ctx.stroke(); } }
    else if (an.head === 'tiny') { for (const sg of [-1, 1]) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.beginPath(); ctx.arc(h.x - 1, h.y + sg * r * 0.45, r * 0.16, 0, 7); ctx.fill(); } if (Math.sin(time * 6) > 0.3) { ctx.strokeStyle = '#d0485a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(h.x - r, h.y); ctx.lineTo(h.x - r - 7, h.y); ctx.lineTo(h.x - r - 10, h.y - 2); ctx.moveTo(h.x - r - 7, h.y); ctx.lineTo(h.x - r - 10, h.y + 2); ctx.stroke(); } }
  }
  function drawDetective() {
    soil(true);
    // 地道
    ctx.fillStyle = '#140c07'; ctx.beginPath(); ctx.roundRect(-290, DET.y - 70, 580, 140, 70); ctx.fill();
    const an = animal();
    if (!dt2.done) {
      // 在土裡看不清楚：先畫動物，再蓋一層土
      drawAnimal(an);
      ctx.fillStyle = 'rgba(40,26,16,.8)'; ctx.beginPath(); ctx.roundRect(-290, DET.y - 70, 580, 140, 70); ctx.fill();
      for (let i = 0; i < 28; i++) { const x = -270 + i * 20, y = DET.y + Math.sin(i * 2.3) * 40; ctx.fillStyle = 'rgba(90,62,40,.6)'; ctx.beginPath(); ctx.ellipse(x, y, 9, 6, i, 0, 7); ctx.fill(); }
      // 已經找到的線索
      for (const z of ['head', 'bone', 'skin']) {
        const p = zonePt(z), got = dt2.clues[z];
        if (got) label(`${CLUE_TEXT[z].ico} ${L(CLUE_TEXT[z].v[an[z]])}`, p.x, p.y + (z === 'bone' ? -100 : 100), { size: narrow ? 11.5 : 14, color: '#d8f4ff' });
        else if (!dt2.answered) { ctx.strokeStyle = `rgba(148,223,225,${0.35 + 0.3 * Math.sin(time * 4 + ZONE[z] * 9)})`; ctx.lineWidth = 2.5; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(p.x, p.y, 42, 0, 7); ctx.stroke(); ctx.setLineDash([]); label('❔', p.x, p.y - 62, { size: narrow ? 14 : 18 }); }
      }
      if (dt2.answered) { // 答對了：整隻看清楚
        ctx.save(); ctx.globalAlpha = 0.95; drawAnimal(an); ctx.restore();
        label(`${KIND_TEXT[an.kind].ico} ${L(ANIMAL_TEXT[an.id].name)}`, 0, DET.y + 150, { size: narrow ? 15 : 19, color: '#fff3d6' });
      }
      // 放大鏡（X 光）
      const lz = dt2.lens, R = 88;
      ctx.save(); ctx.beginPath(); ctx.arc(lz.x, lz.y, R, 0, 7); ctx.clip();
      ctx.fillStyle = '#0b1830'; ctx.fillRect(lz.x - R, lz.y - R, R * 2, R * 2);
      ctx.translate(lz.x, lz.y); ctx.scale(1.7, 1.7); ctx.translate(-lz.x, -lz.y);
      ctx.globalAlpha = 0.95; drawAnimal(an); ctx.globalAlpha = 1;
      ctx.globalAlpha = 0.85; drawAnimal(an, true); ctx.globalAlpha = 1;
      ctx.restore();
      ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(lz.x, lz.y, R, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#c79a5a'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lz.x + R * 0.72, lz.y + R * 0.72); ctx.lineTo(lz.x + R * 1.25, lz.y + R * 1.25); ctx.stroke();
      if (!dt2.dragging && !Object.keys(dt2.clues).length) label(T('👆 拖放大鏡', '👆 Drag the lens'), lz.x - 20, lz.y - R - 18, { size: narrow ? 13 : 15, color: '#fff3d6' });
    } else {
      // 全部完成：六隻排排站
      M.ANIMALS.forEach((a, i) => { label(`${KIND_TEXT[a.kind].ico}`, -225 + i * 90, DET.y - 20, { size: narrow ? 26 : 38 }); label(L(ANIMAL_TEXT[a.id].name).replace(/（.*）|\s*\(.*\)/, ''), -225 + i * 90, DET.y + 30, { size: narrow ? 10 : 12.5, color: '#fff3d6' }); });
      label(T('🔍 地底偵探：六隻都分對了！', '🔍 Detective: all six sorted!'), 0, DET.y - 110, { size: narrow ? 15 : 20, color: '#ffd34d' });
    }
    label(T(`第 ${Math.min(dt2.q + 1, 6)} / 6 隻 · 牠是誰？`, `Animal ${Math.min(dt2.q + 1, 6)} / 6 · Who is it?`), 0, -270, { size: narrow ? 14 : 17 });
    drawParts();
  }
  function stepDet(dt) {
    stepParts(dt);
    const lz = dt2.lens;
    if (!dt2.dragging) { lz.x += (lz.tx - lz.x) * Math.min(1, dt * 6); lz.y += (lz.ty - lz.y) * Math.min(1, dt * 6); }
    if (dt2.done || dt2.answered) return;
    const an = animal();
    for (const z of ['head', 'bone', 'skin']) {
      if (dt2.clues[z]) continue;
      const p = zonePt(z);
      if (Math.hypot(p.x - lz.x, p.y - lz.y) < 72) { dt2.dwell[z] = (dt2.dwell[z] || 0) + dt; if (dt2.dwell[z] > 0.3) reveal(z, an); }
      else dt2.dwell[z] = Math.max(0, (dt2.dwell[z] || 0) - dt);
    }
  }
  function reveal(z, an) {
    dt2.clues[z] = an[z]; ding(); pop(900 + Object.keys(dt2.clues).length * 160, 0.06);
    if (z === 'bone') dt2.xray = true;
    if (z === 'head' && an.head === 'tent') dt2.tentSeen = true;
    const p = zonePt(z); for (let i = 0; i < 12; i++) puff(p.x, p.y, rnd(-120, 120), rnd(-120, 60), 'spark', rnd(2, 4), rnd(0.3, 0.7), '#94dfe1');
    renderPanel();
  }
  function lensTo(z) { if (dt2.done || dt2.answered) return; ac(); const p = zonePt(z); dt2.lens.tx = p.x; dt2.lens.ty = p.y; }
  function answer(kind) {
    if (dt2.done || dt2.answered || Object.keys(dt2.clues).length < 2) return;
    ac(); const an = animal();
    if (kind === an.kind) {
      dt2.answered = kind; dt2.wrong = null; dt2.correct++; ding(); setTimeout(() => pop(1320, 0.08), 160);
      confetti(0, DET.y - 40, 0.7); dt2.lens.tx = 190; dt2.lens.ty = 185;
    } else { dt2.wrong = kind; tone('sine', 300, 180, 0.3, 0.12); buzz(40); }
    renderPanel();
  }
  function nextAnimal() {
    if (!dt2.answered) return;
    dt2.q++; dt2.clues = {}; dt2.dwell = {}; dt2.answered = null; dt2.wrong = null;
    if (dt2.q >= M.ANIMALS.length) { dt2.done = true; detDone.done = true; save('kidsci-caecilian-detective', detDone); unlock('guiana'); confetti(0, -60); ding(); setTimeout(() => ding(), 220); }
    pop(600, 0.08); renderPanel();
  }
  function resetDet() { Object.assign(dt2, { q: 0, clues: {}, dwell: {}, answered: null, wrong: null, done: false, correct: 0 }); dt2.lens.tx = 190; dt2.lens.ty = 185; parts.length = 0; renderPanel(); }

  // ---------- 版面 ----------
  function nestTalk() {
    const lv = lvNow(), s = ng.s;
    if (ng.stage === 'ready') return L(READY[lv.id]);
    if (ng.stage === 'win') return ng.demo ? T('看到了嗎？<b>最餓的先吃、大哥吃飽就拉開、蛇一來就點、寶寶喀喀叫才給奶。</b>換你試試看！', 'See? <b>Hungriest first, pull the big brother away when he is full, tap snakes at once, and give milk when the babies click.</b> Your turn!') : L(CLEAR[lv.id]);
    if (ng.stage === 'fail') return `${L(FAIL[ng.result])} ${L(FIX[ng.result])}${ng.fresh === 'teeth' ? T(' 你拿到一張<b>紀錄卡</b>：寶寶的特別牙齒！', ' You got a <b>record card</b>: special baby teeth!') : ''}`;
    if (ng.demo) return T('看隊長示範：<b>最餓的寶寶先拖到最厚的營養皮</b>，大哥吃飽就拉開。', 'Watch the Captain: <b>drag the hungriest baby to the thickest patch</b>, and pull the big brother away when he is full.');
    const vis = s.visitors.filter((v) => !v.gone);
    if (vis.some((v) => v.kind === 'snake')) return T('<b>🐍 蛇來了！快點牠！</b>看：<b>鱗片</b>和<b>分叉的舌頭</b>。', '<b>🐍 A snake! Tap it now!</b> Look: <b>scales</b> and a <b>forked tongue</b>.');
    if (vis.some((v) => v.kind === 'lost')) return T('那隻是<b>迷路的蚓螈寶寶</b>：有<b>眼睛點點、觸手</b>，跟兄弟姊妹一樣的環紋。<b>別點牠</b>，讓牠自己回家。', 'That is a <b>lost caecilian baby</b>: <b>tiny eyes, tentacles</b> and the same rings as its siblings. <b>Do not tap it</b>; let it come home.');
    if (vis.some((v) => v.kind === 'worm')) return T('<b>🪱 蚯蚓！</b>沒有眼睛、一節一節的。點一下給媽媽當<b>點心</b>，補力氣。', '<b>🪱 An earthworm!</b> No eyes, lots of segments. Tap it for a mum <b>snack</b> to get energy back.');
    const hungry = s.babies.filter((b) => b.home && b.full < 25);
    if (hungry.length) return T('<b>有寶寶好餓（😢）！</b>快把牠拖到最厚的<b>營養皮</b>。', '<b>A baby is starving (😢)!</b> Drag it to the thickest <b>skin patch</b> now.');
    const big = s.babies.find((b) => b.big && b.at && b.at.kind === 'skin');
    if (big && big.full > 85 && s.babies.some((b) => !b.big && b.home && b.full < 50)) return T('<b>大哥吃飽了還在搶！</b>把牠拖到中間，讓弟弟妹妹吃。', '<b>Big brother is full but still hogging!</b> Drag him to the middle so the others can eat.');
    if (lvNow().milk) {
      const n = s.babies.filter((b) => b.home && b.at && b.at.kind === 'vent' && b.wait <= 0).length;
      if (s.milking && !n) return T('<b>沒有寶寶在喝！</b>奶流到土裡浪費掉了，媽媽白白用掉力氣。', '<b>Nobody is drinking!</b> The milk soaks into the soil and mum wastes energy.');
      if (n >= 2 && s.gland > 0.25) return T(`<b>喀喀喀！</b>${n} 隻寶寶在尾巴的出口討奶，<b>按住「🥛 給奶」</b>！`, `<b>Click click!</b> ${n} babies are begging at the tail opening: <b>hold “🥛 Milk”</b>!`);
      if (s.gland < 0.15) return T('奶用完了，媽媽的腺體要<b>慢慢再做</b>。先讓寶寶吃<b>營養皮</b>。', 'The milk is used up and mum\'s glands need <b>time to make more</b>. Use the <b>skin</b> for now.');
    }
    if (s.patches.every((p) => p < 0.4)) return T('營養皮都被刮光了，<b>要等它慢慢長回來</b>。媽媽長新皮要用力氣喔。', 'All the skin has been scraped off. <b>Wait for it to grow back</b>; growing new skin costs mum energy.');
    if (lv.id === 'first') return T('<b>把寶寶拖到白白的營養皮</b>，牠會用寶寶牙刮下來吃。頭上的<b>綠條</b>是飽足、<b>紫條</b>是長大。', '<b>Drag a baby onto the white skin</b> and it scrapes it with its baby teeth. The <b>green bar</b> is fullness and the <b>purple bar</b> is growth.');
    return T('看寶寶頭上的<b>飽足條</b>：變黃的先吃。也可以<b>點一下寶寶</b>，牠會自己爬去最厚的營養皮。', 'Watch the <b>fullness bars</b>: yellow ones eat first. You can also <b>tap a baby</b> and it crawls to the thickest patch.');
  }
  function detTalk() {
    if (dt2.done) return T('<b>你是地底偵探！</b>記住：<b>沒有骨頭→蚯蚓</b>；<b>有鱗片、叉舌頭→蛇</b>；<b>有骨頭、濕濕滑滑的環紋皮膚和觸手→蚓螈</b>。蚓螈是兩棲類，跟青蛙、山椒魚是親戚！', '<b>You are an underground detective!</b> Remember: <b>no bones → earthworm</b>; <b>scales and a forked tongue → snake</b>; <b>bones, moist ringed skin and tentacles → caecilian</b>. Caecilians are amphibians, cousins of frogs and salamanders!');
    const an = animal(), n = Object.keys(dt2.clues).length;
    if (dt2.answered) return L(ANIMAL_TEXT[an.id].fact);
    if (dt2.wrong) {
      const w = dt2.wrong;
      if (w === 'worm') return T('不是喔！蚯蚓<b>沒有骨頭、沒有眼睛</b>。看看 X 光和頭的線索。', 'Not quite! Earthworms have <b>no bones and no eyes</b>. Check the X-ray and the head.');
      if (w === 'snake') return T('不是喔！蛇有<b>乾乾的鱗片</b>和<b>分叉的舌頭</b>。看看皮膚和頭。', 'Not quite! Snakes have <b>dry scales</b> and a <b>forked tongue</b>. Check the skin and the head.');
      return T('不是喔！蚓螈有<b>骨頭</b>、<b>濕濕滑滑的環紋皮膚</b>和<b>觸手</b>，沒有鱗片和叉舌頭。', 'Not quite! Caecilians have <b>bones</b>, <b>moist ringed skin</b> and <b>tentacles</b>, but no dry scales or forked tongue.');
    }
    if (n === 0) return T('土裡躲著一隻長長、沒有腳的動物。<b>拖放大鏡</b>到牠的<b>頭、身體中間、身體後面</b>，找三個線索（X 光看得到骨頭）。', 'A long, legless animal is hiding in the soil. <b>Drag the lens</b> over its <b>head, middle and rear</b> to find three clues (the X-ray shows bones).');
    if (n === 1) return T('找到一個線索了！<b>再找一個</b>，就可以猜猜看。', 'One clue found! <b>Find one more</b> and you can make a guess.');
    return T('線索夠了！牠是<b>蚓螈、蚯蚓還是蛇</b>？', 'Enough clues! Is it a <b>caecilian, an earthworm or a snake</b>?');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('蚓螈紀錄卡', 'Caecilian record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${ng.fresh === r.id ? ' fresh' : ''}${ng.showRec === r.id ? ' on' : ''}" aria-pressed="${ng.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${ng.showRec ? `<p class="fact">${REC[ng.showRec].ico} ${records.includes(ng.showRec) ? L(REC[ng.showRec].text) : T(`還沒拿到。${L(REC[ng.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[ng.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() {
    const playing = tab === 'nest' ? ng.stage === 'play' || ng.stage === 'ready' : !dt2.done;
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'nest') {
      const lv = lvNow(), top = unlockedLevel(), st = ng.stage, s = ng.s;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐣 ${T('開始照顧寶寶！', 'Start caring for the babies!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="pad nurse${lv.milk ? ' milk' : ''}">
            <p class="hint"><span class="big">👆</span><span>${T('拖寶寶到白白的營養皮；點地道裡的訪客', 'Drag babies to the white skin; tap tunnel visitors')}</span></p>
            ${lv.milk ? `<button class="cta milk" id="milk" type="button" ${ng.demo ? 'disabled' : ''}>🥛 ${T('按住給奶', 'Hold: milk')}</button>` : ''}
          </div>
          <p class="keys">${T('鍵盤：1–6 選寶寶、Enter 送去最厚的營養皮、X 點地道最前面的訪客', 'Keyboard: 1–6 pick a baby, Enter sends it to the thickest patch, X taps the first tunnel visitor')}${lv.milk ? T('、按住空白鍵給奶', ', hold Space for milk') : ''}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${ng.demo ? '👀' : '🏆'}</span><h3>${ng.demo ? T('隊長示範完成', 'Captain demo done') : T('寶寶都長大了！', 'All the babies grew!')}<small class="stars">${starsHtml(ng.demo ? 0 : ng.stars)}</small></h3></div>
            ${ng.demo ? '' : `<p class="small">${T(`★ 寶寶都長大（${s.t.toFixed(1)} 秒）　★ 沒有寶寶餓哭（最低 ${Math.round(s.minFull)}）　★ 媽媽還有 ${lv.starE} 以上的力氣（剩 ${Math.round(s.energy)}）`, `★ Every baby grew (${s.t.toFixed(1)} s)　★ No baby cried with hunger (lowest ${Math.round(s.minFull)})　★ Mum kept ${lv.starE}+ energy (${Math.round(s.energy)} left)`)}${ng.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${ng.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : ng.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[ng.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[ng.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：地底偵探 →', 'Next: underground detective →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${!ng.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${ng.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startNest());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(ng.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('det'));
      bindHold($('#milk'), (on) => { ng.milkBtn = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      nestKey = ''; updateNest();
    } else {
      const an = animal(), n = Object.keys(dt2.clues).length;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${!dt2.done ? `<div class="clues" role="group" aria-label="${T('線索', 'Clues')}">${['head', 'bone', 'skin'].map((z) => `<button type="button" data-clue="${z}" class="${dt2.clues[z] ? 'got' : ''}" ${dt2.answered ? 'disabled' : ''}><span class="big">${dt2.clues[z] ? CLUE_TEXT[z].ico : '❔'}</span><span>${L(CLUE_TEXT[z].name)}</span>${dt2.clues[z] ? `<span>${L(CLUE_TEXT[z].v[an[z]])}</span>` : ''}</button>`).join('')}</div>
          <div class="answers" role="group" aria-label="${T('牠是誰？', 'Who is it?')}">${M.KINDS.map((k) => `<button type="button" data-kind="${k}" class="${dt2.answered === k ? 'right' : dt2.wrong === k ? 'wrong' : ''}" ${dt2.answered || n < 2 ? 'disabled' : ''}><span class="big">${KIND_TEXT[k].ico}</span>${L(KIND_TEXT[k].name)}<small>${L(KIND_TEXT[k].sub)}</small></button>`).join('')}</div>
          ${dt2.answered ? `<button class="cta next" id="nextan" type="button">${dt2.q < M.ANIMALS.length - 1 ? T('下一隻 →', 'Next animal →') : T('完成！ →', 'Finish! →')}</button>` : ''}
          <p class="rule">${T('🔍 偵探守則：<b>沒有骨頭</b>→蚯蚓；<b>鱗片＋叉舌頭</b>→蛇；<b>骨頭＋濕濕的環紋皮膚＋觸手</b>→蚓螈', '🔍 Detective rule: <b>no bones</b> → earthworm; <b>scales + forked tongue</b> → snake; <b>bones + moist ringed skin + tentacles</b> → caecilian')}</p>` : ''}
        ${dt2.done ? `<div class="badge"><span class="big">🔍</span><b>${T('地底偵探', 'Underground detective')}</b><span>${T('六隻都分對了！', 'All six sorted!')}</span></div>
          <button class="ghost" id="detagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${dt2.xray || detDone.done ? 'done' : ''}">${T('用 X 光看到骨頭', 'See the bones with the X-ray')}</li>
          <li class="${dt2.tentSeen || detDone.done ? 'done' : ''}">${T('找到蚓螈的觸手', "Find a caecilian's tentacles")}</li>
          <li class="${dt2.done || detDone.done ? 'done' : ''}">${T('分出蚓螈、蚯蚓和蛇', 'Tell caecilians, earthworms and snakes apart')}<em>${dt2.done ? 6 : dt2.correct} / 6</em></li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-clue]').forEach((b) => { b.onclick = () => lensTo(b.dataset.clue); });
      panel.querySelectorAll('[data-kind]').forEach((b) => { b.onclick = () => answer(b.dataset.kind); });
      $('#nextan')?.addEventListener('click', nextAnimal);
      $('#detagain')?.addEventListener('click', resetDet);
      detKey = ''; updateDet();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { ng.showRec = ng.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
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
  let nestKey = '', detKey = '';
  function updateNest() {
    if (tab !== 'nest' || !$('#talk')) return;
    const s = ng.s, talk = nestTalk();
    const n = s.babies.filter((b) => b.home && b.at && b.at.kind === 'vent' && b.wait <= 0).length;
    const needMilk = ng.stage === 'play' && lvNow().milk && n >= 2 && s.gland > 0.25;
    const key = `${talk}|${needMilk}|${ng.stage}|${lang}`;
    if (key === nestKey) return; nestKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#milk')?.classList.toggle('alert', needMilk);
    const grown = s.babies.filter((b) => b.home && b.grow >= lvNow().need).length;
    canvas?.setAttribute('aria-label', T(`地底的育嬰房。${L(LEVEL_TEXT[lvNow().id].name)}：${s.babies.length} 隻寶寶，${grown} 隻長大了，媽媽的力氣 ${Math.round(s.energy)}。`, `The underground nursery. ${L(LEVEL_TEXT[lvNow().id].name)}: ${s.babies.length} babies, ${grown} grown, mum's energy ${Math.round(s.energy)}.`));
  }
  function updateDet() {
    if (tab !== 'det' || !$('#talk')) return;
    const talk = detTalk(), key = `${talk}|${lang}`;
    if (key === detKey) return; detKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T('土裡的神祕動物和 X 光放大鏡。', 'A mystery animal in the soil and an X-ray lens.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (ng.stage === 'play') resetNest();
    tab = next; $('#float').replaceChildren(); parts.length = 0; ng.milkBtn = ng.milkCv = ng.milkKey = false; ng.drag = null; dt2.dragging = false;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  // ---------- 指標：拖寶寶、點訪客、按住出口給奶、拖放大鏡 ----------
  function ptr(e) { const r = canvas.getBoundingClientRect(); return { px: e.clientX - r.left, py: e.clientY - r.top, x: wx(e.clientX - r.left), y: wy(e.clientY - r.top) }; }
  function hitBaby(x, y) {
    let bestK = -1, bd = 1e9;
    ng.s.babies.forEach((b, k) => {
      if (!b.home) return; const v = ng.bv[k], sc = babyScale(b);
      const mid = { x: v.x - Math.cos(v.ang) * 22 * sc, y: v.y - Math.sin(v.ang) * 22 * sc };
      const d = Math.min(Math.hypot(v.x - x, v.y - y), Math.hypot(mid.x - x, mid.y - y));
      if (d < Math.max(34, 26 / cam.s) && d < bd) { bd = d; bestK = k; }
    });
    return bestK;
  }
  function hitVisitor(x, y) {
    let bi = -1, bd = 1e9;
    ng.s.visitors.forEach((v, vi) => { if (v.gone) return; const p = visPos(v), d = Math.hypot(p.x - x, (p.y - (v.kind === 'lost' ? -15 : 30)) - y); if (d < Math.max(58, 34 / cam.s) && d < bd) { bd = d; bi = vi; } });
    return bi;
  }
  /** 放下寶寶：靠近媽媽身體內側＝那一片營養皮；靠近尾巴出口＝討奶；其他＝放在中間。 */
  function dropTarget(x, y) {
    const dx = x - NEST.x, dy = y - NEST.y, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    if (lvNow().milk && Math.hypot(x - VENT.x, y - VENT.y) < 75) return { kind: 'vent' };
    if (r > R_IN - 95 && r < NEST.R + 40) {
      let bp = -1, bd = 1e9;
      PATCH_A.forEach((pa, p) => { const d = Math.abs(((a - pa + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (d < bd) { bd = d; bp = p; } });
      if (bd < 30 * DEG) return { kind: 'skin', p: bp };
    }
    return null;
  }
  function onDown(e) {
    const p = ptr(e);
    if (tab === 'nest') {
      if (ng.stage === 'ready') { startNest(); return; }
      if (!ctrl()) return;
      ac();
      const vi = hitVisitor(p.x, p.y);
      if (vi >= 0) { tapVisitor(vi); return; }
      const k = hitBaby(p.x, p.y);
      if (k >= 0) {
        ng.s = M.pick(ng.s, k); ng.sel = k;
        ng.drag = { k, x: ng.bv[k].x, y: ng.bv[k].y, ox: ng.bv[k].x - p.x, oy: ng.bv[k].y - p.y, sx: p.px, sy: p.py, moved: false, id: e.pointerId };
        try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
        pop(620, 0.05); return;
      }
      if (lvNow().milk && Math.hypot(p.x - VENT.x, p.y - VENT.y) < 70) { ng.milkCv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
    } else if (!dt2.done && !dt2.answered) {
      ac(); dt2.dragging = true; dt2.lens.x = p.x; dt2.lens.y = p.y - (e.pointerType === 'touch' ? 40 : 0); dt2.lens.tx = dt2.lens.x; dt2.lens.ty = dt2.lens.y;
      try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
    }
  }
  function onMove(e) {
    const p = ptr(e);
    if (tab === 'nest' && ng.drag) {
      ng.drag.x = clamp(p.x + ng.drag.ox, -260, 260); ng.drag.y = clamp(p.y + ng.drag.oy, -150, 270);
      if (Math.hypot(p.px - ng.drag.sx, p.py - ng.drag.sy) > 8) ng.drag.moved = true;
      const v = ng.bv[ng.drag.k]; const a = Math.atan2(ng.drag.y - v.y, ng.drag.x - v.x); if (Math.hypot(ng.drag.y - v.y, ng.drag.x - v.x) > 1) v.ang = a;
    } else if (tab === 'det' && dt2.dragging) { dt2.lens.x = clamp(p.x, -280, 280); dt2.lens.y = clamp(p.y - (e.pointerType === 'touch' ? 40 : 0), -220, 240); dt2.lens.tx = dt2.lens.x; dt2.lens.ty = dt2.lens.y; }
  }
  function onUp() {
    ng.milkCv = false;
    if (tab === 'nest' && ng.drag) {
      const d = ng.drag; ng.drag = null;
      if (ng.stage !== 'play') return;
      if (!d.moved) { sendBaby(d.k, true); return; }   // 點一下：自己爬去最厚的那片
      const tgt = dropTarget(d.x, d.y);
      ng.s = M.drop(ng.s, d.k, tgt, false);
      const v = ng.bv[d.k]; v.x = d.x; v.y = d.y; v.tx = d.x; v.ty = d.y;
      if (tgt && tgt.kind === 'skin') { pop(760, 0.08); buzz(15); } else if (tgt) pop(980, 0.06); else pop(420, 0.05);
    }
    dt2.dragging = false;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('動物媽媽', 'Animal mums')}</p>
          <h1>${T('蚓螈媽媽的<em>地底育嬰房</em>', "The caecilian mum's <em>underground nursery</em>")}</h1>
          <p class="sub">${T('蚓螈長得像大蚯蚓，其實是沒有腳的兩棲類。寶寶用特別的牙齒刮媽媽的營養皮來吃，還會喀喀叫討奶！換你幫媽媽把一窩寶寶養大。', 'Caecilians look like giant earthworms but are really legless amphibians. The babies scrape their mum\'s nutritious skin with special teeth and even click to beg for milk! Help a mum raise her brood.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="nest" aria-selected="${tab === 'nest'}"><span class="n">1</span><span class="t">🐣 ${T('地底育嬰房', 'The nursery')}<small>${T('刮皮、輪流吃、喀喀討奶', 'Skin, sharing and milk')}</small></span></button>
          <button type="button" role="tab" data-tab="det" aria-selected="${tab === 'det'}"><span class="n">2</span><span class="t">🔍 ${T('地底偵探', 'Detective')}<small>${T('蚓螈、蚯蚓還是蛇？', 'Caecilian, worm or snake?')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例和顏色', 'Illustration, not to scale')}</p>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('蚓螈媽媽的三個祕密', "Three secrets of the caecilian mum")}</h2>
          <div class="steps">
            <article><div class="ico">🦴</div><h3>${T('不是蚯蚓，也不是蛇', 'Not a worm, not a snake')}</h3><p>${T('蚓螈有<b>頭骨和脊椎骨</b>，皮膚濕濕滑滑、有一圈一圈的環紋，頭的兩邊有<b>觸手</b>，是沒有腳的<b>兩棲類</b>，跟青蛙、山椒魚是親戚。蚯蚓沒有骨頭；蛇是有乾乾鱗片的爬蟲類。', 'Caecilians have a <b>skull and a backbone</b>, moist skin with rings and a <b>tentacle</b> on each side of the head. They are legless <b>amphibians</b>, cousins of frogs and salamanders. Earthworms have no bones; snakes are reptiles with dry scales.')}</p></article>
            <article><div class="ico">🦷</div><h3>${T('吃媽媽的皮', "Eating mum's skin")}</h3><p>${T('有些蚓螈媽媽生蛋之後，皮膚最外層會變厚、充滿<b>脂肪</b>。寶寶孵出來就有一套<b>特別的寶寶牙</b>，把這層皮刮下來吃，這叫<b>膚食性</b>。被刮掉的皮會再長回來，但媽媽會越來越瘦。', 'After laying eggs, some caecilian mums grow a thick, <b>fat-rich</b> outer skin. The babies hatch with <b>special baby teeth</b> and scrape it off to eat: <b>skin feeding</b>. The skin grows back, but mum gets thinner.')}</p></article>
            <article><div class="ico">🥛</div><h3>${T('喀喀叫討奶', 'Clicking for milk')}</h3><p>${T('2024 年，科學家發現巴西的環紋蚓螈媽媽還會<b>給奶</b>：輸卵管壁上的腺體做出油油的奶，從身體後端流出來。寶寶會摸摸那裡、發出<b>高頻的聲音</b>，奶出來前叫得最熱烈，大約持續兩個月。', 'In 2024 scientists found that ringed caecilian mums in Brazil also make <b>milk</b>: glands in the oviduct wall produce a fatty milk that comes out at the rear of the body. The babies nuzzle there and make <b>high-pitched sounds</b>, loudest just before the milk appears, for about two months.')}</p></article>
          </div>
          <p class="more">${T('蚓螈大多住在熱帶的土裡或水裡，眼睛很小，靠觸手聞味道找東西吃。世界上大約有兩百種，台灣沒有野生的蚓螈。在野外看到像蛇、蚯蚓或蚓螈的動物，不要用手抓，請大人幫忙。', 'Most caecilians live in tropical soil or water. Their eyes are tiny, and they use their tentacles to smell out food. There are about two hundred species, but none live wild in Taiwan. If you see an animal like a snake, worm or caecilian outdoors, do not pick it up; ask a grown-up for help.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：蚓螈的神祕身分、膚食性和特別的乳牙、媽媽重新長出新皮、2024 年發現的蚓螈「乳汁」和寶寶的高頻討奶聲。', 'This experiment game goes with this episode of Science Good Listen: who caecilians really are, skin feeding and special baby teeth, mum growing new skin, and the caecilian “milk” and high-pitched begging calls discovered in 2024.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a><a class="link-btn alt" href="${C.podcast.island}">🏝️ ${T('去濕地島逛逛', 'Visit Wetland Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); nestKey = ''; detKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = onDown; canvas.onpointermove = onMove; canvas.onpointerup = onUp; canvas.onpointercancel = onUp;
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .answers, .clues, .links')) return;
    if (tab === 'nest') {
      if (ctrl()) {
        if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
        const n = ng.s.babies.length;
        if (/^[1-6]$/.test(e.key) && +e.key <= n) { ng.sel = +e.key - 1; pop(640, 0.05); e.preventDefault(); }
        else if (e.key === 'Enter' && ng.sel >= 0) { ac(); if (ng.s.babies[ng.sel].home) sendBaby(ng.sel, true); e.preventDefault(); }
        else if (e.key === 'x' || e.key === 'X') { ac(); let bi = -1, bp = -1; ng.s.visitors.forEach((v, vi) => { if (!v.gone && v.prog > bp) { bp = v.prog; bi = vi; } }); if (bi >= 0) tapVisitor(bi); e.preventDefault(); }
        else if (e.key === ' ' && lvNow().milk) { ac(); ng.milkKey = true; e.preventDefault(); }
      } else if (ng.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startNest(); e.preventDefault(); }
    } else if (!dt2.done && !dt2.answered && onBody) {
      const z = { h: 'head', b: 'bone', s: 'skin' }[e.key.toLowerCase()];
      if (z) { lensTo(z); e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => { if (e.key === ' ') ng.milkKey = false; });
  window.addEventListener('blur', () => { ng.milkBtn = ng.milkCv = ng.milkKey = false; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      fit();
      if (tab === 'nest') { stepNest(dt); world(); drawNest(); } else { stepDet(dt); updateDet(); world(); drawDetective(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { ng.lv = unlockedLevel(); }
  resetNest();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__caecilian = { ng, dt2, M, startNest, retry, demo, selectLevel, setTab, sendBaby, tapVisitor, answer, nextAnimal, lensTo, resetDet, play(i) { if (i !== undefined) ng.lv = i; resetNest(); ng.auto = true; startNest(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
