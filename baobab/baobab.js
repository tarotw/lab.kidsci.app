'use strict';
// 撐過旱季的猴麵包樹——雨季吸水（樹幹變胖）、看土壤濕度長葉子、旱季落葉省水、補回大象啃掉的樹皮、晚上開花等果蝠（撐過旱季），
// 再到猴麵包樹便利商店（猴麵包樹商店）。規則和數字來自 baobab-model.js。
(() => {
  const C = window.CONFIG, M = window.BaobabModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'tree';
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
    season: { ico: '🌧️', name: ['雨季和旱季', 'Rainy and dry seasons'], short: ['雨和旱', 'Seasons'] },
    false: { ico: '🌦️', name: ['假雨陷阱', 'The false start'], short: ['假雨', 'False rain'] },
    elephant: { ico: '🐘', name: ['大象來啃樹皮', 'Elephants strip the bark'], short: ['大象', 'Elephants'] },
    flower: { ico: '🦇', name: ['晚上開花', 'Flowers at night'], short: ['開花', 'Flowers'] },
    real: { ico: '🔥', name: ['大挑戰：越來越熱的南部非洲', 'Big challenge: a hotter southern Africa'], short: ['越來越熱', 'Hotter'] },
  };
  const SEASON = {
    dry: ['☀️ 旱季', '☀️ Dry season'], rain: ['🌧️ 雨季', '🌧️ Rainy season'], spr: ['🌦️ 毛毛雨', '🌦️ A little drizzle'], gap: ['☀️ 雨又停了', '☀️ The rain stopped'],
  };
  const READY = {
    season: ['你是一棵<b>猴麵包樹</b>！現在是旱季，你的葉子掉光了。<b>下大雨</b>的時候點<b>🍃 長葉子</b>做養分，根會把水吸進樹幹，樹幹會變胖；<b>旱季</b>一來就點<b>🍂 落葉子</b>省水，撐到下一個雨季！', 'You are a <b>baobab tree</b>! It is the dry season and your leaves have fallen. When <b>heavy rain</b> comes, press <b>🍃 Grow leaves</b> to make food while your roots pull water into your trunk and it gets fatter. When the <b>dry season</b> starts, press <b>🍂 Drop leaves</b> to save water. Last until the next rains!'],
    false: ['小心<b>假雨</b>！有時候只下一點毛毛雨，馬上又乾掉。長新葉子要花很多水，所以要看下面的<b>土壤濕度</b>：濕過<b>藍線</b>才是真的雨季，再長葉子！', 'Watch out for <b>false starts</b>! Sometimes there is only a little drizzle and then it dries up again. New leaves cost lots of water, so check the <b>soil</b> meter at the bottom: only when it passes the <b>blue line</b> is it really the rainy season. Then grow leaves!'],
    elephant: ['旱季大象口渴肚子餓，會來<b>啃你的樹皮</b>！傷口會一直<b>漏水</b>。<b>按住傷口</b>（或按住🩹 補樹皮），樹皮就會長回來。猴麵包樹很會修補自己！', 'In the dry season, thirsty, hungry elephants come to <b>strip your bark</b>! The wound keeps <b>leaking water</b>. <b>Hold on the wound</b> (or hold 🩹 Mend bark) and the bark grows back. Baobabs are great at healing themselves!'],
    flower: ['雨季要開花了！猴麵包樹的花<b>傍晚才開、只開一個晚上</b>。白天點開，花等不到晚上就謝了。<b>天快黑或黑了</b>再點花苞，<b>果蝠</b>會來喝花蜜、幫忙授粉，結出果子。要結 <b>2 顆果子</b>！', 'Time to flower! Baobab flowers open <b>in the evening and last just one night</b>. Open one in the morning and it fades before night comes. Tap a bud <b>at dusk or after dark</b>, and a <b>fruit bat</b> comes to drink the nectar and carry the pollen, so fruit can grow. Grow <b>2 fruits</b>!'],
    real: ['大挑戰！在南部非洲，最老、最大的猴麵包樹最近有好幾棵死了。科學家猜可能和<b>天氣變熱、雨變少</b>有關。這一關越來越熱，還有假雨和大象。撐過<b>兩年</b>！', 'The big challenge! In southern Africa, several of the oldest and biggest baobabs have died recently. Scientists suspect it may be linked to <b>hotter weather and less rain</b>. Here it gets hotter and hotter, with false starts and elephants too. Survive <b>two years</b>!'],
  };
  const FAIL = {
    dry: ['<b>樹乾掉了！</b>樹幹瘦巴巴，水用完了。葉子會一直把水蒸散到空氣裡，土乾的時候還留著葉子，就只能用樹幹裡的水。', '<b>The tree dried out!</b> The trunk shrank and the water ran out. Leaves keep losing water into the air, so keeping them when the soil is dry uses up the water in the trunk.'],
    starve: ['<b>沒有養分了！</b>葉子要曬太陽才能做養分（光合作用），一直光禿禿的，樹就餓扁了。', '<b>Out of food!</b> Leaves make food from sunlight (photosynthesis). With bare branches all the time, the tree starved.'],
    nofruit: ['<b>沒結到 2 顆果子！</b>花白天就打開，等不到晚上果蝠來就謝了。', '<b>Not 2 fruits!</b> The flowers opened in daylight and faded before the fruit bats came at night.'],
  };
  const FIX = {
    dry: ['改進：<b>旱季一來就落葉</b>；下毛毛雨時看<b>土壤濕度</b>，濕過藍線再長葉子；有傷口就<b>趕快補樹皮</b>。', 'Fix: <b>drop your leaves as soon as the dry season starts</b>. In a drizzle, check the <b>soil</b>: grow leaves only once it passes the blue line. <b>Mend wounds</b> quickly.'],
    starve: ['改進：<b>下大雨、土壤濕過藍線</b>，就點🍃 長葉子做養分。', 'Fix: when <b>heavy rain soaks the soil past the blue line</b>, press 🍃 Grow leaves to make food.'],
    nofruit: ['改進：看天空，<b>傍晚或天黑以後</b>（月亮出來）再點花苞。太晚也不行，天一亮果蝠就回家了。', 'Fix: watch the sky and tap buds <b>at dusk or after dark</b> (when the moon is out). Not too late either: at sunrise the bats go home.'],
  };
  const CLEAR = {
    season: ['<b>撐過來了！</b>雨季把水吸進樹幹、長葉子做養分；旱季讓葉子掉光，靠樹幹裡的水和養分撐過去。', '<b>You made it!</b> In the rains you soaked water into your trunk and grew leaves to make food. In the dry season you dropped your leaves and lived on what you had stored.'],
    false: ['<b>沒被假雨騙到！</b>研究發現，猴麵包樹會用樹幹裡存的水長出新葉子。如果長了葉子卻一直不下雨，就會白白浪費水。', '<b>The false start did not fool you!</b> Research found that baobabs use water stored in the trunk to grow new leaves. Grow leaves and then get no rain, and that water is wasted.'],
    elephant: ['<b>樹皮都補好了！</b>猴麵包樹被剝掉的樹皮會慢慢長回來，這在樹裡面很少見。不過大象啃得太兇，樹還是可能倒下。', '<b>All the bark is mended!</b> Baobab bark that has been stripped slowly grows back, which is unusual for trees. But if elephants damage it too badly, the tree can still fall.'],
    flower: ['<b>結出果子了！</b>花只開一個晚上：在西非和東非，果蝠晚上來喝花蜜，順便把花粉帶到別朵花；在南部非洲，來幫忙的是夜晚的蛾。', '<b>You grew fruit!</b> Each flower lasts one night. In West and East Africa, fruit bats come at night for nectar and carry pollen between flowers. In southern Africa, night-flying moths do the job.'],
    real: ['<b>你撐過來了！</b>可是在真實世界，2018 年的研究發現：南部非洲 13 棵最老的猴麵包樹，有 9 棵在 2005 年以後死掉或倒了一大部分。科學家懷疑可能和氣候變化有關，但<b>還不確定</b>。', '<b>You survived!</b> But in the real world, a 2018 study found that 9 of the 13 oldest baobabs in southern Africa had died, or lost large parts, since 2005. Scientists suspect it may be linked to climate change, but they are <b>not sure yet</b>.'],
  };
  const REC = {
    sponge: { ico: '🧽', name: ['海綿樹幹', 'Sponge trunk'], text: ['樹幹的木頭像海綿，含很多水，雨季變胖、旱季變瘦。科學家在 2006 年發現：存的水主要拿來在雨季前長出新葉子，不是讓葉子在旱季一直喝。', 'The wood of the trunk is like a sponge full of water: fatter in the rains, thinner in the dry season. In 2006 scientists found the stored water is mostly used to grow new leaves before the rains, not to keep leaves going through the dry season.'], how: ['樹乾掉一次，或過第 2 關', 'Dry out once, or clear level 2'], date: ['2006', '2006'] },
    bark: { ico: '🩹', name: ['會長回來的樹皮', 'Bark that grows back'], text: ['大象會剝猴麵包樹的樹皮來吃。被剝掉的地方會慢慢長出新的樹皮，很多樹做不到。在辛巴威的國家公園，科學家用鐵絲網圍住樹幹保護它們。', 'Elephants strip baobab bark to eat. The bare patch slowly grows new bark, which many trees cannot do. In a national park in Zimbabwe, scientists wrapped wire mesh around trunks to protect them.'], how: ['補好一塊樹皮', 'Mend the bark once'], date: ['', ''] },
    night: { ico: '🦇', name: ['一夜之花', 'One-night flower'], text: ['大大的白花傍晚打開，一天之內就掉了。西非和東非靠果蝠授粉；南部非洲的研究沒看到蝙蝠，是夜晚的蛾在幫忙。', 'The big white flowers open in the evening and fall within a day. In West and East Africa, fruit bats pollinate them; studies in southern Africa saw no bats, and night-flying moths do the job there.'], how: ['讓一朵花結出果子', 'Get one flower to set fruit'], date: ['', ''] },
    sunland: { ico: '🍹', name: ['樹洞酒吧', 'The bar in a tree'], text: ['南非的 Sunland 猴麵包樹很老，中間空了一個大洞，裡面開過酒吧！2016、2017 年樹幹裂開，倒下一大半，現在不開放了。', 'The ancient Sunland baobab in South Africa had a huge hollow with a bar inside! In 2016 and 2017 the trunk split and much of it fell, and it is now closed to visitors.'], how: ['過第 3 關', 'Clear level 3'], date: ['2016–2017', '2016–2017'] },
    panke: { ico: '🌳', name: ['大約 2,500 歲的 Panke', 'Panke, about 2,500 years old'], text: ['辛巴威的 Panke 是研究裡最老的猴麵包樹，用放射性碳定年大約 2,500 歲（也有科學家覺得方法可能低估）。它在 2010–2011 年倒下死掉。', 'Panke in Zimbabwe was the oldest baobab in the study, about 2,500 years old by radiocarbon dating (some scientists think the method may underestimate ages). It collapsed and died in 2010–2011.'], how: ['玩完第 5 關', 'Finish level 5'], date: ['2010–2011', '2010–2011'] },
    upside: { ico: '🙃', name: ['倒栽蔥的樹', 'The upside-down tree'], text: ['旱季葉子掉光時，光禿禿的樹枝看起來像根長在天上，所以非洲有「猴麵包樹被種反了」的傳說。', 'When the leaves fall in the dry season, the bare branches look like roots in the sky, which is why African legends say the baobab was planted upside down.'], how: ['商店服務完 8 位客人', 'Serve all 8 shop customers'], date: ['', ''] },
  };
  // 猴麵包樹商店
  const PART_TEXT = {
    fruit: { ico: '🍈', name: ['果實', 'Fruit'] }, leaf: { ico: '🍃', name: ['葉子', 'Leaves'] }, flower: { ico: '🌼', name: ['花', 'Flower'] },
    bark: { ico: '🪵', name: ['樹皮', 'Bark'] }, trunk: { ico: '🧽', name: ['海綿樹幹', 'Spongy trunk'] }, hollow: { ico: '🕳️', name: ['樹洞', 'Hollow'] }, seed: { ico: '🫘', name: ['種子', 'Seeds'] },
  };
  const CUST_TEXT = {
    kid: { ico: '🧒🏾', ask: ['我想要酸酸甜甜、粉粉的點心！', 'I want a sour, powdery snack!'], why: ['果實裡是乾乾的白色果肉，酸酸的，維生素 C 很多，可以直接吃或泡成飲料。', 'Inside the fruit is dry, white, powdery pulp. It tastes sour, has lots of vitamin C, and can be eaten or mixed into drinks.'] },
    cook: { ico: '👩🏾‍🍳', ask: ['我要煮湯，需要一把綠色的菜。', 'I am making soup and need some greens.'], why: ['在西非，大家把猴麵包樹的嫩葉當蔬菜，也會曬乾磨成粉煮成濃湯。', 'In West Africa, young baobab leaves are eaten as a vegetable, or dried and ground to thicken soups.'] },
    bat: { ico: '🦇', ask: ['晚上肚子好餓，想喝甜甜的花蜜！', 'I am hungry tonight and want sweet nectar!'], why: ['花傍晚才開、只開一夜。果蝠來喝花蜜時，順便把花粉帶到別朵花（南部非洲是夜晚的蛾來幫忙）。', 'The flowers open in the evening for one night. Fruit bats drink the nectar and carry pollen to other flowers (in southern Africa, night moths help instead).'] },
    rope: { ico: '🧺', ask: ['我要做繩子和籃子！', 'I need to make rope and baskets!'], why: ['內層樹皮的纖維很強韌，可以做繩子、籃子和網子。剝掉的樹皮會慢慢長回來，但一次不能剝太多。', 'Fibres from the inner bark are tough enough for rope, baskets and nets. Stripped bark slowly grows back, but you must not take too much at once.'] },
    elephant: { ico: '🐘', ask: ['好渴好渴，想咬濕濕的東西！', 'So thirsty! I want something juicy to chew!'], why: ['樹幹的木頭像海綿，含很多水。旱季大象會啃樹皮和木頭，有時把樹啃出大洞。', 'The trunk wood is like a sponge, full of water. In the dry season elephants chew the bark and wood, sometimes gouging big holes.'] },
    bird: { ico: '🦉', ask: ['我要找一個安全的家！', 'I need a safe place to live!'], why: ['很老的猴麵包樹中間常常會變空，鳥和蝙蝠會住在樹洞和樹枝間。', 'Very old baobabs often become hollow inside, and birds and bats make homes in the hollows and branches.'] },
    oil: { ico: '🧴', ask: ['我想做擦皮膚的油。', 'I want to make oil for my skin.'], why: ['種子可以榨油，用在保養品，也可以做菜。', 'The seeds can be pressed for oil, used in skin care and in cooking.'] },
    bar: { ico: '🍹', ask: ['我想在樹裡開一間酒吧！', 'I want to open a bar inside a tree!'], why: ['南非的 Sunland 猴麵包樹，樹洞裡真的開過酒吧！2016、2017 年樹幹裂開倒下一大半，現在不開放了。', 'The Sunland baobab in South Africa really had a bar in its hollow! In 2016 and 2017 the trunk split and much of it fell; it is now closed.'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-baobab-records', []).filter((k) => REC[k]);
  let best = load('kidsci-baobab-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let shopDone = load('kidsci-baobab-shop', 0) || 0;
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', leaf: false, repairHold: false, repairCv: -1, openReq: -1, tries: 1, demo: false, auto: false, endT: 0, acc: 0, stars: 0, newBest: false, showRec: null, fresh: null, result: null, seen: {}, flash: 0, slow: 1, falls: [] };
  const sh = { q: 0, picked: null, wrong: null, mistakes: 0, done: false, fly: null, hop: 0 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-baobab-records', records);
    return true;
  }

  // ---------- 聲音 ----------
  const audio = { on: true, ctx: null, out: null, noise: null, rain: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor();
        comp.threshold.value = -14; comp.ratio.value = 6;
        audio.out = a.createGain(); audio.out.gain.value = 0.6;
        audio.out.connect(comp).connect(a.destination);
        const n = a.sampleRate * 2, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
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
  const pop = (freq = 520, gain = 0.16) => tone('sine', freq, freq * 0.35, 0.2, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms = 60) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  /** 雨聲：level 0 就慢慢關掉。 */
  function setRain(level) {
    const a = level > 0 ? ac() : audio.ctx; if (!a || !audio.noise) return;
    if (!audio.rain) {
      if (level <= 0) return;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.4; g.gain.value = 0.0001;
      src.connect(f).connect(g).connect(audio.out); src.start();
      audio.rain = { src, f, g };
    }
    audio.rain.g.gain.setTargetAtTime(Math.max(0.0001, level), a.currentTime, 0.25);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) setRain(0); });

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  let cam = { s: 1, ox: 0, oy: 0 };
  const G = 150;              // 地面（世界座標，往下是正）
  const TX = -40;             // 樹幹中心
  const TRUNK_H = 250;        // 樹幹高
  const TOP = G - TRUNK_H;    // 樹幹頂
  const HUD_TOP = 82, HUD_BOT = 56;
  function fit() {
    const s = clamp(Math.min((ch - HUD_TOP - HUD_BOT) / 440, cw / 700), 0.3, 1.6);
    cam = { s, ox: cw * (tab === 'shop' ? 0.36 : narrow ? 0.4 : 0.42), oy: HUD_TOP + 270 * s };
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
  function world() { const j = shake > 0 ? 7 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  /** 螢幕座標的字（有外框）。 */
  function text(str, px, py, { size = 13, color = '#fff', align = 'center', weight = 700, max = 0, outline = 'rgba(20,14,4,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline;
    if (max) { ctx.strokeText(str, px, py, max); ctx.fillStyle = color; ctx.fillText(str, px, py, max); }
    else { ctx.strokeText(str, px, py); ctx.fillStyle = color; ctx.fillText(str, px, py); }
    world();
  }
  function emoji(ch1, x, y, size, flip = false, alpha = 1) {
    ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1); ctx.globalAlpha = alpha; ctx.fillStyle = "#000";
    ctx.font = `${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(ch1, 0, 0); ctx.restore();
  }
  function floatText(str, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span');
    el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 100, ch - 80) + live.length * 36}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-5, 5) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'leaf') { p.vy = Math.min(p.vy + 120 * dt, 90); p.vx = 40 * Math.sin(time * 3 + p.rot); if (p.y > G - 4) { p.y = G - 4; p.vx = 0; p.vy = 0; } }
      else if (p.kind === 'drip') { p.vy += 500 * dt; if (p.y > G) p.life = 0; }
      else if (p.kind === 'chip') p.vy += 600 * dt;
      else if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'sip') { /* 往上流的水滴 */ }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'leaf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 3); ctx.fillStyle = p.col || '#7cbf4a'; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.45, 0, 0, 7); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'drip' || p.kind === 'sip') { ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = '#7fd0ff'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 0.7, p.r, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (p.kind === 'chip') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = '#a58a76'; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3a0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      else if (p.kind === 'dust') { ctx.globalAlpha = a * 0.5; ctx.fillStyle = '#d9b77a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (2 - a), 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(150, 480); puff(x + rnd(-40, 40), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 8), rnd(1.5, 2.6), cols[i % cols.length]); }
    for (let i = 0; i < 24; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }

  // ---------- 樹的樣子 ----------
  /** 樹幹最胖的地方有多寬：水越多越胖。 */
  const trunkW = (W) => 92 + 70 * clamp(W, 0, 100) / 100;
  const BRANCHES = [[-1.05, 120, -0.2], [-0.62, 150, 0.15], [-0.25, 120, -0.1], [0.12, 140, 0.1], [0.5, 150, -0.12], [0.95, 120, 0.2]];
  /** 每一根樹枝的末端（世界座標），開花、結果、長葉子都在這裡。 */
  function tips(W) {
    const wt = trunkW(W) * 0.62;
    return BRANCHES.map(([a, len, bend], i) => {
      const bx = TX + (i - 2.5) / 2.5 * wt * 0.42, by = TOP + 6;
      const ang = -Math.PI / 2 + a;
      return { bx, by, x: bx + Math.cos(ang) * len, y: by + Math.sin(ang) * len, mx: bx + Math.cos(ang + bend) * len * 0.55, my: by + Math.sin(ang + bend) * len * 0.55 };
    });
  }
  const BUD_TIP = [1, 4, 2, 3];
  const woundPos = (slot, W) => ({ x: TX + trunkW(W) * (0.38 + 0.04 * (slot === 1)), y: G - 55 - slot * 62 });
  function drawTrunk(W, opts = {}) {
    const wb = trunkW(W), wt = wb * 0.62, x = TX;
    // 最瘦時的輪廓（比較用）
    if (opts.ghost) {
      ctx.setLineDash([8, 7]); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2.5;
      const w0 = trunkW(0); ctx.beginPath(); ctx.moveTo(x - w0 * 0.55, G); ctx.bezierCurveTo(x - w0 * 0.62, G - 120, x - w0 * 0.36, TOP + 40, x - w0 * 0.31, TOP); ctx.moveTo(x + w0 * 0.55, G); ctx.bezierCurveTo(x + w0 * 0.62, G - 120, x + w0 * 0.36, TOP + 40, x + w0 * 0.31, TOP); ctx.stroke(); ctx.setLineDash([]);
    }
    // 樹枝
    const tp = tips(W);
    ctx.lineCap = 'round';
    for (const t of tp) {
      ctx.strokeStyle = '#8d7566'; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(t.bx, t.by + 10); ctx.quadraticCurveTo(t.mx, t.my, t.x, t.y); ctx.stroke();
      ctx.strokeStyle = '#9c8373'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(t.x - 16, t.y - 22); ctx.moveTo(t.x, t.y); ctx.lineTo(t.x + 18, t.y - 18); ctx.stroke();
    }
    // 樹幹（像瓶子）
    const g = ctx.createLinearGradient(x - wb * 0.6, 0, x + wb * 0.6, 0);
    const blue = clamp(W / 100, 0, 1);
    g.addColorStop(0, `rgb(${mix(120, 104, blue)},${mix(98, 100, blue)},${mix(86, 104, blue)})`);
    g.addColorStop(0.45, `rgb(${mix(176, 168, blue)},${mix(150, 156, blue)},${mix(132, 160, blue)})`);
    g.addColorStop(1, `rgb(${mix(118, 100, blue)},${mix(96, 98, blue)},${mix(84, 104, blue)})`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - wb * 0.55, G + 4);
    ctx.bezierCurveTo(x - wb * 0.62, G - 120, x - wt * 0.58, TOP + 40, x - wt * 0.5, TOP);
    ctx.lineTo(x + wt * 0.5, TOP);
    ctx.bezierCurveTo(x + wt * 0.58, TOP + 40, x + wb * 0.62, G - 120, x + wb * 0.55, G + 4); ctx.closePath(); ctx.fill();
    // 樹皮的紋路
    ctx.strokeStyle = 'rgba(70,52,42,.25)'; ctx.lineWidth = 2;
    for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(x + k * wb * 0.13, G); ctx.quadraticCurveTo(x + k * wb * 0.16, G - 130, x + k * wt * 0.11, TOP + 6); ctx.stroke(); }
    // 水（海綿樹幹裡的水：藍色的小點點，越多越密）
    ctx.fillStyle = 'rgba(120,200,255,.28)';
    const n = Math.round(W / 6);
    for (let i = 0; i < n; i++) { const yy = G - 20 - ((i * 37) % 200), xx = x + Math.sin(i * 2.3) * wb * 0.3 * (1 - (G - yy) / 420); ctx.beginPath(); ctx.arc(xx, yy, 4 + (i % 3), 0, 7); ctx.fill(); }
  }
  /** 樹的臉：mood = happy / ok / thirsty / hungry / dead / sleep */
  function face(W, mood) {
    const x = TX, y = G - 140, k = trunkW(W) / 140;
    const blink = Math.sin(time * 1.7) > 0.985;
    ctx.fillStyle = '#2a1e16'; ctx.strokeStyle = '#2a1e16'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    for (const d of [-1, 1]) {
      const ex = x + d * 20 * k;
      if (mood === 'dead') { ctx.beginPath(); ctx.moveTo(ex - 7, y - 7); ctx.lineTo(ex + 7, y + 7); ctx.moveTo(ex + 7, y - 7); ctx.lineTo(ex - 7, y + 7); ctx.stroke(); }
      else if (mood === 'hungry') { ctx.beginPath(); for (let a = 0; a < 12; a += 0.4) { const r = a * 0.7; ctx.lineTo(ex + Math.cos(a + time * 6 * d) * r, y + Math.sin(a + time * 6 * d) * r); } ctx.stroke(); }
      else if (mood === 'sleep' || blink) { ctx.beginPath(); ctx.moveTo(ex - 7, y); ctx.quadraticCurveTo(ex, y + 5, ex + 7, y); ctx.stroke(); }
      else { ctx.beginPath(); ctx.ellipse(ex, y, 5.5, 7.5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + 1.8, y - 2.5, 1.8, 0, 7); ctx.fill(); ctx.fillStyle = '#2a1e16'; }
    }
    // 嘴巴
    ctx.beginPath();
    if (mood === 'happy') { ctx.arc(x, y + 14, 11, 0.15 * Math.PI, 0.85 * Math.PI); }
    else if (mood === 'thirsty' || mood === 'dead') { ctx.moveTo(x - 10, y + 22); for (let i = 0; i <= 4; i++) ctx.lineTo(x - 10 + i * 5, y + 22 + (i % 2 ? -4 : 0)); }
    else if (mood === 'hungry') { ctx.ellipse(x, y + 22, 6, 8, 0, 0, 7); }
    else { ctx.moveTo(x - 8, y + 20); ctx.lineTo(x + 8, y + 20); }
    ctx.stroke();
    if (mood === 'happy') { ctx.fillStyle = 'rgba(255,140,140,.35)'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + d * 34 * k, y + 12, 8, 5, 0, 0, 7); ctx.fill(); } }
    if (mood === 'thirsty') { ctx.fillStyle = '#9fd8ff'; const yy = y - 10 + ((time * 40) % 26); ctx.beginPath(); ctx.ellipse(x + 40 * k, yy, 4, 6, 0, 0, 7); ctx.fill(); }
  }
  function drawLeaves(W, Lv, wilt = 0) {
    if (Lv <= 0.01) return;
    const tp = tips(W);
    for (let i = 0; i < tp.length; i++) {
      const t = tp[i];
      for (let j = 0; j < 7; j++) {
        const a = (j / 7) * 6.28 + i, r = 30 * Lv;
        const lx = t.x + Math.cos(a) * r * 0.9, ly = t.y - 8 + Math.sin(a) * r * 0.6 + wilt * 20;
        ctx.fillStyle = j % 2 ? `rgba(${mix(92, 150, wilt)},${mix(170, 140, wilt)},${mix(72, 60, wilt)},.92)` : `rgba(${mix(120, 170, wilt)},${mix(196, 150, wilt)},${mix(90, 70, wilt)},.92)`;
        ctx.beginPath(); ctx.ellipse(lx, ly, 22 * Lv, 10 * Lv, a + Math.sin(time * 2 + j) * 0.08, 0, 7); ctx.fill();
      }
    }
  }
  const budXY = (k, W) => { const t = tips(W)[BUD_TIP[k % BUD_TIP.length]]; return { t, x: t.x + (k % 2 ? 26 : -26), y: t.y + 86 }; };
  function drawBud(b, W) {
    const { t, x, y } = budXY(b.k, W);
    if (b.st === 'wait' || b.st === 'gone') return null;
    ctx.strokeStyle = '#5e7a3c'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.quadraticCurveTo(x, t.y + 20, x, y - 12); ctx.stroke();
    ctx.lineWidth = 2.5;
    if (b.st === 'bud') {
      const p = 1 + 0.08 * Math.sin(time * 6);
      ctx.fillStyle = '#86b356'; ctx.strokeStyle = '#3e5a22'; ctx.beginPath(); ctx.ellipse(x, y, 14 * p, 19 * p, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(x - 4, y - 6, 3.5, 6, 0, 0, 7); ctx.fill();
    } else if (b.st === 'open' || b.st === 'wilt') {
      const w = b.st === 'wilt' ? 1 : 0, col = w ? '#8a6a46' : '#fffaf0';
      // 往上翻的白色花瓣，下面垂著一大球雄蕊
      for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.62; ctx.fillStyle = col; ctx.strokeStyle = w ? '#5a4024' : '#d8cfb8'; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 16, y + Math.sin(a) * 12 + w * 14, 18, 9 - w * 4, a, 0, 7); ctx.fill(); ctx.stroke(); }
      if (!w) { ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(x, y + 22, 15, 0, 7); ctx.fill(); ctx.fillStyle = '#e9c96a'; for (let k = 0; k < 18; k++) { const a = k / 18 * 6.28; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 13, y + 22 + Math.sin(a) * 13, 2.6, 0, 7); ctx.fill(); } }
    } else if (b.st === 'fruit') {
      ctx.fillStyle = '#a58a55'; ctx.strokeStyle = '#5c4420'; ctx.beginPath(); ctx.ellipse(x, y + 16, 16, 28, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,240,200,.3)'; ctx.beginPath(); ctx.ellipse(x - 5, y + 6, 4.5, 11, 0, 0, 7); ctx.fill();
    }
    return { x, y };
  }
  /** 卡通大象（面向左邊、往樹走）；flip＝轉身離開。strip＝正在用鼻子剝樹皮。 */
  function elephant(x, step, flip, strip) {
    ctx.save(); ctx.translate(x, G); if (flip) ctx.scale(-1, 1);
    const sw = Math.sin(step) * 6;
    ctx.fillStyle = '#7d7f8a';
    for (const [lx, ph] of [[-28, 0], [-4, Math.PI], [30, Math.PI], [52, 0]]) { ctx.fillRect(lx - 9 + Math.sin(step + ph) * 4, -52, 18, 52); }
    ctx.fillStyle = '#8e909b'; ctx.beginPath(); ctx.ellipse(16, -82, 64, 46, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7d7f8a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(78, -86); ctx.quadraticCurveTo(92, -70, 86, -52); ctx.stroke();
    ctx.fillStyle = '#8e909b'; ctx.beginPath(); ctx.arc(-46, -98, 32, 0, 7); ctx.fill();
    ctx.fillStyle = '#a3a5b0'; ctx.beginPath(); ctx.ellipse(-24, -96, 22, 30, 0.15, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8e909b'; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-70, -92);
    if (strip) ctx.quadraticCurveTo(-104, -100 + sw, -112, -128 + sw); else ctx.quadraticCurveTo(-92, -60, -84 + sw * 0.5, -22);
    ctx.stroke();
    ctx.strokeStyle = '#fbf4e2'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-62, -78); ctx.quadraticCurveTo(-76, -68, -84, -74); ctx.stroke();
    ctx.fillStyle = '#1e1e24'; ctx.beginPath(); ctx.arc(-56, -106, 4, 0, 7); ctx.fill();
    ctx.restore();
  }

  // ---------- 玩法一：撐過旱季 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  function resetTree() {
    cg.seen = {}; cg.falls = [];
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', endT: 0, demo: false, auto: false, acc: 0, stars: 0, newBest: false, leaf: false, repairHold: false, repairCv: -1, openReq: -1, result: null, flash: 0, slow: 1 });
    parts.length = 0; setRain(0);
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetTree(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startTree(demo = false) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetTree();
    cg.demo = !!demo; cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetTree(); startTree(); }
  function demo() { if (cg.stage === 'play') return; resetTree(); startTree(true); }
  function toggleLeaf() { if (cg.stage === 'ready') { startTree(); return; } if (cg.stage !== 'play' || cg.demo || cg.auto) return; ac(); cg.leaf = !cg.leaf; }
  function openBud(k) {
    if (cg.stage !== 'play' || cg.demo || cg.auto) return;
    const b = k >= 0 ? cg.s.buds.find((x) => x.k === k && x.st === 'bud') : cg.s.buds.find((x) => x.st === 'bud');
    if (b) { ac(); cg.openReq = b.k; }
  }
  function finish(res) {
    const s = cg.s; cg.endT = 0; setRain(0); cg.repairHold = false; cg.repairCv = -1;
    const lv = lvNow();
    if (res === 'win') {
      cg.stage = 'win'; cg.stars = M.stars(s, cg.lv);
      confetti(TX, TOP - 60); ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1560, 0.1), 480); buzz([40, 40, 80]);
      floatText(T('撐過來了！', 'You made it!'), TX, TOP - 120, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-baobab-stars', best); }
        if (lv.id === 'false') unlock('sponge');
        if (lv.id === 'elephant') unlock('sunland');
        if (lv.id === 'real') unlock('panke');
      }
    } else {
      cg.stage = 'fail'; cg.result = res; cg.slow = 0.25; cg.flash = 0.5; shake = 0.35;
      tone('sine', 520, 140, 0.8, 0.16); setTimeout(() => tone('triangle', 160, 70, 0.5, 0.18), 260); buzz([80, 50, 140]);
      if (res === 'dry') { for (const t of tips(s.W)) for (let i = 0; i < 5; i++) puff(t.x + rnd(-30, 30), t.y + rnd(-15, 15), 0, rnd(0, 30), 'leaf', rnd(7, 11), rnd(2.5, 4), i % 2 ? '#a8823a' : '#c6a44a'); for (let i = 0; i < 30; i++) puff(TX + rnd(-150, 150), G - rnd(0, 20), rnd(-80, 80), rnd(-60, -10), 'dust', rnd(6, 14), rnd(0.8, 1.6)); }
      floatText(res === 'dry' ? T('乾巴巴……', 'Dried up…') : res === 'starve' ? T('咕嚕咕嚕……好餓', 'Rumble… so hungry') : T('果蝠：咦？花呢？', 'Bat: huh? Where are the flowers?'), TX, TOP - 80, true);
      if (!cg.demo) { if (res === 'dry') unlock('sponge'); if (lv.id === 'real') unlock('panke'); }
    }
    cg.result = res; renderPanel();
  }
  function handleEvents(s, before) {
    for (const e of s.ev) {
      if (e === 'flush') { pop(660, 0.08); setTimeout(() => pop(990, 0.06), 90); }
      else if (e === 'drop') { tone('triangle', 500, 260, 0.3, 0.06); for (const t of tips(s.W)) for (let i = 0; i < 6; i++) puff(t.x + rnd(-30, 30), t.y + rnd(-15, 15), 0, rnd(0, 30), 'leaf', rnd(7, 11), rnd(2, 3.5), i % 2 ? '#c6a44a' : '#8fbf4a'); }
      else if (e === 'wound') {
        const w = s.wounds[s.wounds.length - 1], p = woundPos(w.slot, s.W);
        for (let i = 0; i < 14; i++) puff(p.x, p.y, rnd(40, 240), rnd(-220, -40), 'chip', rnd(4, 8), 1.2);
        tone('sawtooth', 220, 90, 0.25, 0.1); burst('lowpass', 900, 200, 0.3, 0.3); shake = 0.25; cg.flash = 0.25; buzz(90);
        floatText(T("🐘 樹皮被啃掉了！", "🐘 Bark stripped!"), p.x + 40, p.y - 150);
      } else if (e === 'fixed') { ding(); floatText(T('🩹 樹皮長回來了', '🩹 Bark grew back'), TX + 120, G - 160); if (!cg.demo) unlock('bark'); }
      else if (e === 'bud') { if (!cg.seen.bud) floatText(T('🌱 花苞！', '🌱 Buds!'), TX, TOP - 40); cg.seen.bud = true; pop(1200, 0.05); }
      else if (e === 'open') { pop(760, 0.08); }
      else if (e === 'fruit') { ding(); buzz(40); floatText(T('🦇 授粉了！要結果子囉', '🦇 Pollinated! Fruit is coming'), TX, TOP - 60); for (let i = 0; i < 16; i++) puff(TX + rnd(-160, 160), TOP - rnd(40, 140), rnd(-40, 40), rnd(-40, 40), 'spark', rnd(2, 4), rnd(0.4, 0.9)); if (!cg.demo) unlock('night'); }
      else if (e === 'wilt') { tone('triangle', 400, 180, 0.35, 0.07); floatText(T('🥀 花謝了……', '🥀 The flower faded…'), TX, TOP - 40); }
    }
    // 換季
    const seg = M.segAt(cg.lv, s.t), seg0 = M.segAt(cg.lv, before.t);
    if (seg !== seg0) {
      if (seg.k === 'rain') { floatText(T('🌧️ 下大雨了！', '🌧️ Heavy rain!'), TX + 160, TOP - 140); tone('sine', 300, 600, 0.3, 0.06); }
      else if (seg.k === 'spr') floatText(T('🌦️ 毛毛雨……', '🌦️ Drizzle…'), TX + 160, TOP - 140);
      else if (seg.k === 'dry' || seg.k === 'gap') { floatText(seg.k === 'gap' ? T('☀️ 雨停了！', '☀️ The rain stopped!') : T('☀️ 旱季來了', '☀️ The dry season'), TX + 160, TOP - 140); tone('triangle', 500, 300, 0.3, 0.05); }
    }
  }
  function stepTree(dt) {
    stepParts(dt);
    if (cg.stage === 'play') {
      const auto = cg.demo || cg.auto;
      const inp = auto ? M.autopilot(cg.s, cg.lv) : { leaf: cg.leaf, repair: cg.repairCv >= 0 ? cg.repairCv : cg.repairHold && cg.s.wounds.length ? cg.s.wounds[0].id : -1, open: cg.openReq };
      if (auto) cg.leaf = inp.leaf;
      cg.acc += dt;
      while (cg.acc >= DT && cg.stage === 'play') {
        cg.acc -= DT;
        const before = cg.s;
        cg.s = M.step(cg.s, inp, DT, cg.lv);
        if (inp.open >= 0) { inp.open = -1; cg.openReq = -1; }
        const s = cg.s;
        if (s.ev.length || M.segAt(cg.lv, s.t) !== M.segAt(cg.lv, before.t)) handleEvents(s, before);
        if (cg.repairCv >= 0 && !s.wounds.some((w) => w.id === cg.repairCv)) cg.repairCv = -1;
        // 雨滴、吸水、漏水
        const rain = M.rainAt(cg.lv, s.t);
        if (rain > 0 && Math.random() < DT * 90 * rain) puff(wx(rnd(cw)), wy(0) - 10, -40, rnd(700, 900), 'drip', rnd(2, 3), 1.2);
        if (s.S > 8 && s.W < 99 && Math.random() < DT * 16 * M.wetness(s.S)) puff(TX + rnd(-30, 30), G + 30, 0, -rnd(80, 130), 'sip', 3.5, 1.4);
        for (const w of s.wounds) if (Math.random() < DT * 6) { const p = woundPos(w.slot, s.W); puff(p.x + 8, p.y + 6, rnd(10, 40), 0, 'drip', 3, 1); }
        if (s.res) { finish(s.res); break; }
      }
      const rn = M.rainAt(cg.lv, cg.s.t); setRain(rn ? 0.05 + 0.12 * rn : 0);
    } else if (cg.stage === 'fail' || cg.stage === 'win') cg.endT += dt;
    updateTree();
  }

  // ---------- 畫撐過旱季 ----------
  function drawSky(s, lvI, dark) {
    screen();
    const k = M.segAt(lvI, s.t).k, heat = M.heatAt(lvI, s.t);
    const rainy = k === 'rain' ? 1 : k === 'spr' ? 0.5 : 0;
    let top = rainy ? [92, 112, 138] : [126 + 30 * (heat - 1), 178 - 20 * (heat - 1), 214 - 60 * (heat - 1)];
    let low = rainy ? [160, 170, 168] : [244, 214 - 30 * (heat - 1), 160 - 40 * (heat - 1)];
    top = top.map((v, i) => mix(v, [14, 18, 46][i], dark)); low = low.map((v, i) => mix(v, [40, 36, 70][i], dark));
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, `rgb(${top.map(Math.round)})`); g.addColorStop(1, `rgb(${low.map(Math.round)})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    if (dark > 0.05) { ctx.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { ctx.globalAlpha = dark * (0.4 + 0.6 * Math.abs(Math.sin(time + i))); ctx.beginPath(); ctx.arc((i * 97) % cw, 40 + (i * 53) % (ch * 0.5), 1.2, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    world();
    // 太陽／月亮
    const R = wx(cw) - 70;
    if (dark > 0.5) { ctx.fillStyle = '#f5f0d6'; ctx.beginPath(); ctx.arc(R, -200, 26, 0, 7); ctx.fill(); ctx.fillStyle = `rgb(${top.map(Math.round)})`; ctx.beginPath(); ctx.arc(R + 12, -208, 22, 0, 7); ctx.fill(); }
    else if (!rainy) {
      const pr = 34 + 4 * Math.sin(time * 3);
      ctx.fillStyle = `rgba(255,210,90,${0.25 * heat})`; ctx.beginPath(); ctx.arc(R, -200, pr * 1.8, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd55a'; ctx.beginPath(); ctx.arc(R, -200, pr, 0, 7); ctx.fill();
    }
    // 雲
    const nC = rainy ? 6 : 2;
    for (let i = 0; i < nC; i++) {
      const cx = ((i * 260 + time * (rainy ? 30 : 12)) % (wx(cw) - wx(0) + 400)) + wx(0) - 200, cy = -250 + (i % 2) * 30;
      ctx.fillStyle = rainy ? `rgba(${mix(110, 60, dark)},${mix(118, 64, dark)},${mix(130, 84, dark)},.9)` : 'rgba(255,255,255,.55)';
      for (const [dx, dy, r] of [[0, 0, 40], [-40, 10, 30], [42, 8, 32], [18, -18, 28]]) { ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, 7); ctx.fill(); }
    }
  }
  function drawGround(s) {
    const x0 = wx(0) - 20, x1 = wx(cw) + 20, wet = M.wetness(s.S);
    // 遠方的草原和樹
    ctx.fillStyle = `rgb(${mix(196, 120, wet)},${mix(170, 160, wet)},${mix(100, 80, wet)})`;
    ctx.beginPath(); ctx.moveTo(x0, G); for (let x = x0; x <= x1; x += 30) ctx.lineTo(x, G - 30 - 10 * Math.sin(x * 0.01)); ctx.lineTo(x1, G); ctx.fill();
    for (const ax of [x0 + 60, x1 - 120, x1 - 40]) { ctx.fillStyle = 'rgba(70,80,50,.6)'; ctx.fillRect(ax - 2, G - 56, 4, 24); ctx.beginPath(); ctx.ellipse(ax, G - 58, 30, 8, 0, 0, 7); ctx.fill(); }
    // 土壤：越濕越藍
    const g = ctx.createLinearGradient(0, G, 0, G + 200);
    g.addColorStop(0, `rgb(${mix(150, 96, wet)},${mix(112, 92, wet)},${mix(70, 96, wet)})`); g.addColorStop(1, `rgb(${mix(96, 50, wet)},${mix(70, 60, wet)},${mix(44, 82, wet)})`);
    ctx.fillStyle = g; ctx.fillRect(x0, G, x1 - x0, 400);
    // 草
    ctx.strokeStyle = `rgb(${mix(200, 90, wet)},${mix(170, 170, wet)},${mix(80, 60, wet)})`; ctx.lineWidth = 3;
    for (let x = x0; x < x1; x += 14) { const h = 10 + 8 * Math.abs(Math.sin(x * 0.37)) + 10 * wet; ctx.beginPath(); ctx.moveTo(x, G + 2); ctx.lineTo(x + 3 + Math.sin(time * 2 + x) * 2, G - h); ctx.stroke(); }
    // 根
    ctx.strokeStyle = '#7c6252'; ctx.lineCap = 'round';
    for (const [dx, len] of [[-1, 150], [-0.4, 90], [0.4, 100], [1, 160]]) { ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(TX + dx * 40, G + 4); ctx.quadraticCurveTo(TX + dx * 90, G + 30, TX + dx * len, G + 50 + Math.abs(dx) * 10); ctx.stroke(); }
  }
  function drawElephants(s) {
    for (const te of lvNow().elephants || []) {
      const d = s.t - te; if (d < -2.2 || d > 2.2) continue;
      const tw = trunkW(s.W), stop = TX + tw * 0.5 + 125, far = wx(cw) + 140;
      let x, flip = false;
      if (d < -0.3) x = mix(far, stop, ease(clamp((d + 2.2) / 1.9, 0, 1)));
      else if (d < 0.4) x = stop - 14 * Math.sin((d + 0.3) * 18) * (d < 0.1 ? 1 : 0.3);
      else { x = mix(stop, far, ease(clamp((d - 0.4) / 1.8, 0, 1))); flip = true; }
      elephant(x, time * 9, flip, d > -0.35 && d < 0.4);
    }
  }
  function drawBat(s, budPos) {
    // 果蝠：晚上有花開著就飛過去
    const night = M.darkAt(cg.lv, s.t);
    if (night < 0.3) return;
    for (const b of s.buds) {
      if (b.st !== 'open' || b.night <= 0) continue;
      const p = budPos[b.k]; if (!p) continue;
      const k = clamp(b.night / M.BAT_NEED, 0, 1), sx0 = wx(cw) + 40, sy0 = -260;
      const x = mix(sx0, p.x + 18, ease(k)), y = mix(sy0, p.y + 6, ease(k)) + Math.sin(time * 14) * 4;
      emoji('🦇', x, y, 44, x > p.x);
    }
  }
  function drawTree() {
    const s = cg.s, lvI = cg.lv, dark = M.darkAt(lvI, s.t);
    drawSky(s, lvI, dark);
    drawGround(s);
    // 樹
    let W = s.W, droop = 0;
    if (cg.stage === 'fail') droop = ease(clamp(cg.endT / 1.2, 0, 1));
    ctx.save();
    if (cg.result === 'dry' && cg.stage === 'fail') { ctx.translate(TX, G); ctx.rotate(-0.04 * droop); ctx.translate(-TX, -G); }
    drawTrunk(W, { ghost: cg.stage === 'play' || cg.stage === 'fail' });
    const mood = cg.stage === 'fail' ? (cg.result === 'starve' ? 'hungry' : cg.result === 'dry' ? 'dead' : 'thirsty') : cg.stage === 'win' ? 'happy' : dark > 0.6 && !s.buds.some((b) => b.st === 'bud' || b.st === 'open') ? 'sleep' : s.W < 22 ? 'thirsty' : s.E < 18 ? 'hungry' : s.L > 0.5 && M.wetness(s.S) > 0.6 ? 'happy' : 'ok';
    face(W, mood);
    drawLeaves(W, s.L, cg.result === 'dry' ? droop : 0);
    const budPos = {};
    for (const b of s.buds) { const p = drawBud(b, W); if (p) budPos[b.k] = p; }
    cg.budPos = budPos;
    // 傷口
    for (const w of s.wounds) {
      const p = woundPos(w.slot, W);
      ctx.fillStyle = '#f0d2a8'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 20, 26, 0.2, 0, 7); ctx.fill();
      ctx.strokeStyle = '#b98a5c'; ctx.lineWidth = 2; ctx.stroke();
      if (cg.stage === 'play') {
        const pulse = 0.5 + 0.5 * Math.sin(time * 8);
        ctx.strokeStyle = `rgba(255,211,77,${0.5 + 0.5 * pulse})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y, 34 + pulse * 6, 0, 7); ctx.stroke();
        if (w.fix > 0) { ctx.strokeStyle = '#5be28a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(p.x, p.y, 30, -Math.PI / 2, -Math.PI / 2 + w.fix * 6.283); ctx.stroke(); }
      }
    }
    ctx.restore();
    drawElephants(s);
    drawBat(s, budPos);
    drawParts();
    // 提示：要點的東西
    if (cg.stage === 'play') {
      const w0 = s.wounds[0];
      if (w0) { const p = woundPos(w0.slot, W); text(T('按住補樹皮', 'Hold to mend'), sx(p.x + 30), Math.min(sy(p.y) + 44, ch - HUD_BOT - 12), { size: narrow ? 12 : 13.5, color: '#ffe48a' }); }
      const night = M.nightAt(lvI, s.t);
      for (const b of s.buds) if (b.st === 'bud' && budPos[b.k]) { const p = budPos[b.k]; text(night ? T('👆 點我開花', '👆 Tap to bloom') : T('🌙 等天黑', '🌙 Wait for dark'), sx(p.x), sy(p.y) + 30 * cam.s + 4, { size: narrow ? 11 : 12.5, color: night ? '#fff3a0' : '#e8e2d0' }); break; }
    }
    if (cg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); text(T('👆 點一下開始', '👆 Tap to start'), sx(TX), sy(TOP - 150), { size: narrow ? 16 : 20, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (cg.flash > 0) { screen(); ctx.fillStyle = `rgba(255,255,255,${cg.flash * 0.9})`; ctx.fillRect(0, 0, cw, ch); world(); }
    hud();
  }
  /** 上面：關卡名稱、季節條；下面：樹幹的水、養分、土壤濕度。 */
  function hud() {
    const s = cg.s, lv = lvNow(), lvI = cg.lv;
    const maxW = cw - 116;
    text(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${cg.lv + 1} 關：`, `Level ${cg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, cw / 2, 17, { size: narrow ? 13.5 : 15, max: maxW });
    const seg = M.segAt(lvI, s.t), yr = Math.min(seg.year, M.years(lvI));
    const fruitTxt = lv.buds ? ` · 🍈 ${s.fruits}${lv.needFruit ? ` / ${lv.needFruit}` : ''}` : '';
    text(`${cg.demo ? T('👀 隊長示範 · ', '👀 Demo · ') : ''}${L(SEASON[seg.k])} · ${T(`第 ${yr} / ${M.years(lvI)} 年`, `Year ${yr} / ${M.years(lvI)}`)}${fruitTxt}`, cw / 2, 38, { size: 12.5, color: '#fff3d6', max: maxW });
    // 季節條
    screen();
    const x0 = 10, x1 = cw - 10, y = 61, h = 13, D = M.goal(lvI);
    ctx.fillStyle = 'rgba(20,14,4,.55)'; ctx.beginPath(); ctx.roundRect(x0 - 3, y - 3, x1 - x0 + 6, h + 6, 8); ctx.fill();
    const col = { dry: '#d6a650', rain: '#4f9be0', spr: '#9cc8ea', gap: '#e3bb6a' };
    for (const p of M.PLANS[lvI]) { if (p.t0 >= D) continue; const a = mix(x0, x1, p.t0 / D), b = mix(x0, x1, Math.min(p.t1, D) / D); ctx.fillStyle = col[p.k]; ctx.fillRect(a, y, Math.max(1, b - a), h); }
    for (const te of lv.elephants || []) { const a = mix(x0, x1, te / D); ctx.fillStyle = '#5b4a3a'; ctx.fillRect(a - 1, y, 2, h); }
    const px = mix(x0, x1, clamp(s.t / D, 0, 1));
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(px, y + h + 1); ctx.lineTo(px - 6, y + h + 9); ctx.lineTo(px + 6, y + h + 9); ctx.fill();
    ctx.fillRect(px - 1, y - 2, 2, h + 4);
    ctx.font = `13px ${FONT}`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText('🏁', x1 + 2, y + h / 2);
    // 下面三個量表
    const by = ch - 48, gap = 6, bw = (cw - 20 - gap * 2) / 3;
    const bars = [
      { ico: '💧', name: T('樹幹的水', 'Trunk water'), v: s.W, col: '#5fb6ff', warn: s.W < 22, line: 15 },
      { ico: '🍬', name: T('養分', 'Food'), v: s.E, col: '#ffd34d', warn: s.E < 18 },
      { ico: '🟫', name: T('土壤濕度', 'Soil'), v: s.S, col: '#3f7fd0', line: M.WET_LINE, lineCol: '#9fe0ff' },
    ];
    bars.forEach((b, i) => {
      const bx = 10 + i * (bw + gap);
      ctx.fillStyle = b.warn ? `rgba(120,20,10,${0.55 + 0.25 * Math.sin(time * 9)})` : 'rgba(20,14,4,.62)'; ctx.beginPath(); ctx.roundRect(bx, by, bw, 40, 10); ctx.fill();
      ctx.font = `700 ${narrow ? 11 : 12.5}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f3ead8';
      ctx.fillText(`${b.ico} ${b.name}`, bx + 7, by + 11, bw - 40);
      ctx.textAlign = 'right'; ctx.font = `800 ${narrow ? 12 : 13.5}px ${FONT}`; ctx.fillStyle = b.warn ? '#ffb4a8' : '#fff'; ctx.fillText(`${Math.round(b.v)}`, bx + bw - 7, by + 11);
      const tx = bx + 7, tw = bw - 14, ty = by + 24, th = 9;
      ctx.fillStyle = '#0d0a05'; ctx.fillRect(tx, ty, tw, th);
      ctx.fillStyle = b.col; ctx.fillRect(tx, ty, tw * clamp(b.v / 100, 0, 1), th);
      if (b.line) { const lx = tx + tw * b.line / 100; ctx.fillStyle = b.lineCol || 'rgba(255,90,70,.9)'; ctx.fillRect(lx - 1.5, ty - 4, 3, th + 8); }
    });
    world();
  }

  // ---------- 玩法二：猴麵包樹商店 ----------
  const SPOTS = {
    fruit: () => { const p = budXY(1, 80); return { x: p.x, y: p.y + 16 }; },
    leaf: () => { const t = tips(80)[5]; return { x: t.x, y: t.y - 10 }; },
    flower: () => { const p = budXY(2, 80); return { x: p.x, y: p.y + 6 }; },
    bark: () => ({ x: TX - trunkW(80) * 0.42, y: G - 70 }),
    trunk: () => ({ x: TX + trunkW(80) * 0.2, y: G - 70 }),
    hollow: () => ({ x: TX - 6, y: G - 200 }),
    seed: () => ({ x: TX + trunkW(80) * 0.62 + 50, y: G - 10 }),
  };
  const custX = () => Math.min(wx(cw) - 70, TX + 380);
  function serve(part) {
    if (tab !== 'shop' || sh.done || sh.picked) return;
    ac();
    const c = M.CUSTOMERS[sh.q];
    if (part === c.want) {
      sh.picked = part; sh.wrong = null; ding(); buzz(30);
      const p = SPOTS[part]();
      sh.fly = { ico: PART_TEXT[part].ico, x0: p.x, y0: p.y, t: 0 };
      setTimeout(() => { sh.hop = 1; pop(1320, 0.08); for (let i = 0; i < 18; i++) puff(custX(), G - 90, rnd(-160, 160), rnd(-260, -80), 'confetti', rnd(4, 7), 1.4, ['#ffd34d', '#9fe3b4', '#ed9fba'][i % 3]); }, 600);
    } else { sh.wrong = part; sh.mistakes++; tone('square', 200, 150, 0.18, 0.06); buzz(60); }
    renderPanel();
  }
  function nextCustomer() {
    if (!sh.picked) return;
    if (sh.q < M.CUSTOMERS.length - 1) { sh.q++; sh.picked = null; sh.wrong = null; sh.fly = null; pop(600, 0.08); }
    else { sh.done = true; sh.fly = null; shopDone = Math.max(shopDone, M.shopStars(sh.mistakes)); save('kidsci-baobab-shop', shopDone); unlock('upside'); confetti(TX, TOP - 40); ding(); setTimeout(ding, 220); }
    renderPanel();
  }
  function resetShop() { Object.assign(sh, { q: 0, picked: null, wrong: null, mistakes: 0, done: false, fly: null, hop: 0 }); parts.length = 0; renderPanel(); }
  function stepShop(dt) {
    stepParts(dt);
    if (sh.fly) sh.fly.t += dt;
    sh.hop = Math.max(0, sh.hop - dt * 2);
  }
  function drawShop() {
    // 雨季傍晚的草原
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#f3b46a'); g.addColorStop(0.6, '#f7d79a'); g.addColorStop(1, '#efe0b4');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(wx(cw) - 90, -170, 40, 0, 7); ctx.fill();
    drawGround({ S: 22 });
    drawTrunk(80);
    // 樹洞
    ctx.fillStyle = '#3a2a20'; ctx.beginPath(); ctx.ellipse(TX - 6, G - 200, 18, 26, 0, 0, 7); ctx.fill();
    // 剝過又長回來的樹皮（顏色比較淺）
    ctx.fillStyle = 'rgba(214,190,160,.7)'; ctx.beginPath(); ctx.ellipse(TX - trunkW(80) * 0.42, G - 70, 16, 24, -0.2, 0, 7); ctx.fill();
    face(80, sh.done ? 'happy' : 'ok');
    drawLeaves(80, 1);
    // 一朵花、一顆果
    drawBud({ k: 1, st: 'fruit' }, 80); drawBud({ k: 2, st: 'open', open: 0.2 }, 80);
    // 打開的果實和種子
    const sp = SPOTS.seed();
    ctx.fillStyle = '#8c9a6a'; ctx.beginPath(); ctx.ellipse(sp.x - 14, sp.y, 20, 11, 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = '#f2ead6'; ctx.beginPath(); ctx.ellipse(sp.x + 8, sp.y + 2, 14, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#4a2e1c'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(sp.x + 2 + (i % 3) * 6, sp.y - 2 + Math.floor(i / 3) * 6, 2.6, 2, 0, 0, 7); ctx.fill(); }
    // 熱點
    const c = M.CUSTOMERS[Math.min(sh.q, M.CUSTOMERS.length - 1)];
    for (const id of M.PARTS) {
      const p = SPOTS[id](), wrong = sh.wrong === id, right = sh.picked === id;
      const pulse = 0.5 + 0.5 * Math.sin(time * 4 + p.x);
      ctx.fillStyle = right ? 'rgba(91,226,138,.85)' : wrong ? 'rgba(255,122,98,.85)' : `rgba(255,255,255,${0.55 + 0.25 * pulse})`;
      const ox = wrong ? Math.sin(time * 40) * 4 : 0;
      ctx.beginPath(); ctx.arc(p.x + ox, p.y, 21, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(60,40,20,.5)'; ctx.lineWidth = 2; ctx.stroke();
      emoji(PART_TEXT[id].ico, p.x + ox, p.y + 1, 24);
    }
    // 客人
    if (!sh.done) {
      const cx = custX(), hop = Math.sin(sh.hop * Math.PI) * 30;
      ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(cx, G + 4, 40, 8, 0, 0, 7); ctx.fill();
      emoji(CUST_TEXT[c.id].ico, cx, G - 50 - hop, 86, c.id === 'elephant');
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(cx - 34, G - 160 - hop, 68, 46, 14); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - 6, G - 115 - hop); ctx.lineTo(cx + 6, G - 115 - hop); ctx.lineTo(cx, G - 102 - hop); ctx.fill();
      emoji(sh.picked ? '😋' : '❓', cx, G - 137 - hop, 28);
    }
    if (sh.fly) {
      const k = ease(clamp(sh.fly.t / 0.6, 0, 1)), x = mix(sh.fly.x0, custX(), k), y = mix(sh.fly.y0, G - 120, k) - Math.sin(k * Math.PI) * 90;
      if (k < 1) emoji(sh.fly.ico, x, y, 40);
    }
    drawParts();
    text(sh.done ? T('🏪 營業結束！謝謝光臨', '🏪 Closed! Thanks for coming') : T(`🏪 猴麵包樹商店 · 第 ${sh.q + 1} / ${M.CUSTOMERS.length} 位客人`, `🏪 Baobab shop · customer ${sh.q + 1} / ${M.CUSTOMERS.length}`), cw / 2, 18, { size: narrow ? 13.5 : 15, max: cw - 116 });
    if (!sh.done && !sh.picked) text(T('👆 點樹上的東西賣給客人', '👆 Tap a part of the tree to sell it'), cw / 2, 40, { size: 12.5, color: '#fff3d6', max: cw - 40 });
  }

  // ---------- 版面 ----------
  /** 改進的建議：只說這一關有的東西（第 1 關沒有假雨和大象）。 */
  function fixText(res) {
    if (res !== 'dry') return L(FIX[res]);
    const lv = lvNow(), hasSpr = lv.tl.some(([k]) => k === 'spr'), hasEle = !!(lv.elephants && lv.elephants.length);
    return T(`改進：<b>旱季一來、土一乾就落葉</b>${hasSpr ? '；下毛毛雨時看<b>土壤濕度</b>，濕過藍線再長葉子' : ''}${hasEle ? '；有傷口就<b>趕快補樹皮</b>' : ''}。`, `Fix: <b>drop your leaves as soon as the dry season dries the soil</b>.${hasSpr ? ' In a drizzle, check the <b>soil</b>: grow leaves only once it passes the blue line.' : ''}${hasEle ? ' <b>Mend wounds</b> quickly.' : ''}`);
  }
  function treeTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'win') return cg.demo ? T('看到了嗎？<b>土壤濕過藍線才長葉子、旱季一來就落葉、看到傷口就補、天黑再開花。</b>換你試試看！', 'See? <b>Grow leaves only when the soil passes the blue line, drop them when the dry season comes, mend wounds at once and bloom after dark.</b> Your turn!') : L(CLEAR[lv.id]);
    if (cg.stage === 'fail' && cg.result === 'dry' && M.segAt(cg.lv, cg.s.t).k === 'gap') return `${T('<b>被假雨騙了！</b>才下一點毛毛雨就長葉子，雨一停，葉子把樹幹裡的水都蒸散掉了。', '<b>Fooled by a false start!</b> You grew leaves after just a drizzle, and when the rain stopped the leaves lost all the water in your trunk.')} ${T('改進：看下面的<b>土壤濕度</b>，濕過<b>藍線</b>才是真的雨季，再長葉子。', 'Fix: watch the <b>soil</b> meter at the bottom. Only when it passes the <b>blue line</b> is it really the rainy season: then grow leaves.')}`;
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${fixText(cg.result)}${cg.fresh === 'sponge' ? T(' 你拿到一張<b>紀錄卡</b>：海綿樹幹！', ' You got a <b>record card</b>: the sponge trunk!') : ''}`;
    if (cg.demo) return T('看隊長示範：<b>土壤濕過藍線才長葉子、旱季一來就落葉、看到傷口就補、天黑再開花</b>。', 'Watch the Captain: <b>grow leaves once the soil passes the blue line, drop them when it dries, mend wounds at once and bloom after dark</b>.');
    const seg = M.segAt(cg.lv, s.t), wet = s.S >= M.WET_LINE;
    if (s.wounds.length) return T('大象把樹皮啃掉了！傷口一直<b>漏水</b>，<b>按住傷口</b>（或🩹 補樹皮）讓樹皮長回來！', 'An elephant stripped the bark! The wound is <b>leaking water</b>. <b>Hold on the wound</b> (or 🩹 Mend) so the bark grows back!');
    const bud = s.buds.some((b) => b.st === 'bud'), night = M.nightAt(cg.lv, s.t);
    if (bud && night) return T('天黑了！<b>快點花苞讓花打開</b>，果蝠晚上會來喝花蜜、幫忙授粉。', 'It is dark! <b>Tap a bud to open it</b>. Fruit bats come at night for nectar and carry the pollen.');
    if (bud) return T('有花苞了！猴麵包樹的花<b>傍晚才開、只開一夜</b>。<b>等天快黑</b>再點！', 'Buds! Baobab flowers <b>open in the evening for one night</b>. <b>Wait until it is nearly dark</b> to tap!');
    if (s.leaf && !wet && (seg.k === 'dry' || seg.k === 'gap') && s.S < 30) return T('<b>土乾了！快點🍂 落葉子！</b>葉子一直把水蒸散掉，樹幹越來越瘦！', '<b>The soil is dry! Press 🍂 Drop leaves!</b> The leaves keep losing water and the trunk is shrinking!');
    if (!s.leaf && seg.k === 'spr') return T('毛毛雨……看下面的<b>土壤濕度</b>，還沒濕過<b>藍線</b>，<b>先別長葉子</b>！', 'Drizzle… check the <b>soil</b> meter: it has not passed the <b>blue line</b>, so <b>do not grow leaves yet</b>!');
    if (!s.leaf && wet) return T('<b>土壤濕過藍線了！點🍃 長葉子</b>，曬太陽做養分！', '<b>The soil is past the blue line! Press 🍃 Grow leaves</b> and make food in the sun!');
    if (s.leaf && wet && s.W < 99) return T('葉子在做養分，根在把水吸進樹幹，<b>樹幹變胖了</b>！', 'Your leaves make food while your roots pull water into the trunk. <b>The trunk is getting fatter</b>!');
    if (s.leaf && wet) return T('樹幹吸飽了！雨季快結束時，看<b>土壤濕度</b>，土一乾就<b>落葉</b>。', 'Your trunk is full! When the rains end, watch the <b>soil</b>: as soon as it dries, <b>drop your leaves</b>.');
    if (s.W < 22) return T('<b>樹幹好瘦！</b>水快用完了，撐住，雨季快來了！', '<b>The trunk is so thin!</b> Water is running low. Hang on, the rains are coming!');
    if (s.E < 18) return T('<b>養分快沒了！</b>下大雨、土壤濕了就要長葉子做養分。', '<b>Food is running out!</b> When heavy rain soaks the soil, grow leaves to make food.');
    if (!s.leaf && (seg.k === 'dry' || seg.k === 'gap')) return T('葉子掉光了，靠<b>樹幹裡存的水</b>撐過旱季，樹幹會慢慢變瘦。光禿禿的樹枝像不像根？', 'Leaves gone: you live on the <b>water stored in your trunk</b> through the dry season, and the trunk slowly shrinks. Don’t the bare branches look like roots?');
    return T('看下面的<b>土壤濕度</b>：濕過藍線就長葉子，乾了就落葉。', 'Watch the <b>soil</b> meter: grow leaves when it passes the blue line, drop them when it dries.');
  }
  function shopTalk() {
    if (sh.done) return T(`<b>你是猴麵包樹店長！</b>一棵樹就有點心、蔬菜、繩子、油、房子，還有給動物的水和花蜜，難怪大家叫它「生命之樹」。${sh.mistakes ? `（點錯 ${sh.mistakes} 次）` : '（全部一次答對！）'}`, `<b>You are the baobab shopkeeper!</b> One tree gives snacks, greens, rope, oil and homes, plus water and nectar for animals. No wonder people call it the “tree of life”. ${sh.mistakes ? `(${sh.mistakes} wrong taps)` : '(All right first time!)'}`);
    const c = M.CUSTOMERS[sh.q], X = CUST_TEXT[c.id];
    if (sh.picked) return L(X.why);
    if (sh.wrong) return T(`嗯……${PART_TEXT[sh.wrong].ico} ${L(PART_TEXT[sh.wrong].name)}好像不是客人要的，再想想！`, `Hmm… ${PART_TEXT[sh.wrong].ico} ${L(PART_TEXT[sh.wrong].name)} is not what they want. Think again!`);
    return T('猴麵包樹像一間<b>便利商店</b>！聽聽客人要什麼，點樹上對的部位賣給他。', 'A baobab is like a <b>convenience store</b>! Listen to what each customer wants and tap the right part of the tree.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('猴麵包樹紀錄卡', 'Baobab record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span>${L(R.date) ? `<b>${L(R.date)}</b>` : ''}<span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() {
    const playing = tab === 'tree' ? cg.stage === 'play' || cg.stage === 'ready' : !sh.done;
    $('.lab')?.classList.toggle('free', !playing);
  }
  function starLine() {
    const lv = lvNow(), s = cg.s;
    const third = lv.fruitStar ? T(`結出 ${lv.fruitStar} 顆果子（你結了 ${s.fruits} 顆）`, `${lv.fruitStar} fruits (you grew ${s.fruits})`) : T(`做出 ${lv.made} 養分（你做了 ${Math.round(s.made)}）`, `Make ${lv.made} food (you made ${Math.round(s.made)})`);
    return T(`★ 撐過去　★ 樹幹的水一直在 15 以上（最低 ${Math.round(s.minW)}）　★ ${third}`, `★ Survive　★ Trunk water always above 15 (lowest ${Math.round(s.minW)})　★ ${third}`);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'tree') {
      const lv = lvNow(), top = unlockedLevel(), st = cg.stage;
      const hasEle = !!(lv.elephants && lv.elephants.length), hasBud = !!(lv.buds && lv.buds.length);
      const padCls = hasEle && hasBud ? '' : hasEle ? 'left' : hasBud ? 'right' : 'solo';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🌳 ${T('開始當猴麵包樹！', 'Be a baobab tree!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="pad ${padCls}">
            ${hasEle ? `<button class="pm" id="mend" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">🩹</span><span>${T('按住補樹皮', 'Hold: mend')}</span></button>` : ''}
            <button class="cta leaf" id="leaf" type="button" ${cg.demo ? 'disabled' : ''}></button>
            ${hasBud ? `<button class="pm" id="bloom" type="button" ${cg.demo ? 'disabled' : ''}><span class="big">🌼</span><span>${T('開花', 'Bloom')}</span></button>` : ''}
          </div>
          <p class="keys">${T(`鍵盤：空白鍵 長葉／落葉${hasEle ? '、按住 ← 補樹皮' : ''}${hasBud ? '、→ 開花' : ''}`, `Keyboard: Space to grow or drop leaves${hasEle ? ', hold ← to mend bark' : ''}${hasBud ? ', → to bloom' : ''}`)}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('撐過來了！', 'You made it!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${starLine()}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：猴麵包樹商店 →', 'Next: the baobab shop →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startTree());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('shop'));
      $('#leaf')?.addEventListener('click', toggleLeaf);
      $('#bloom')?.addEventListener('click', () => openBud(-1));
      bindHold($('#mend'), (on) => { cg.repairHold = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      treeKey = ''; updateTree();
    } else {
      const c = M.CUSTOMERS[Math.min(sh.q, M.CUSTOMERS.length - 1)], X = CUST_TEXT[c.id];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${shopTalk()}</p></div>
        ${!sh.done ? `<div class="customer"><span class="big">${X.ico}</span><div><small>${T(`第 ${sh.q + 1} / ${M.CUSTOMERS.length} 位客人說：`, `Customer ${sh.q + 1} / ${M.CUSTOMERS.length} says:`)}</small><b>「${L(X.ask)}」</b></div></div>
          <div class="parts" role="group" aria-label="${T('樹的部位', 'Parts of the tree')}">${M.PARTS.map((p) => `<button type="button" data-part="${p}" class="${sh.picked === p ? 'right' : sh.wrong === p ? 'wrong' : ''}" ${sh.picked ? 'disabled' : ''}><span class="big">${PART_TEXT[p].ico}</span><span>${L(PART_TEXT[p].name)}</span></button>`).join('')}</div>
          ${sh.picked ? `<button class="cta next" id="nextc" type="button">${sh.q < M.CUSTOMERS.length - 1 ? T('下一位客人 →', 'Next customer →') : T('打烊！ →', 'Close the shop! →')}</button>` : ''}` : ''}
        ${sh.done ? `<div class="badge"><span class="big">🏪</span><b>${T('猴麵包樹店長', 'Baobab shopkeeper')}</b><span class="stars">${starsHtml(M.shopStars(sh.mistakes))}</span></div>
          <button class="ghost" id="shopagain" type="button">⟲ ${T('再開一次店', 'Open the shop again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${sh.q > 0 || sh.done || shopDone ? 'done' : ''}">${T('賣出第一樣東西', 'Make your first sale')}</li>
          <li class="${sh.done || shopDone ? 'done' : ''}">${T('8 位客人都服務完', 'Serve all 8 customers')}<em>${sh.done ? M.CUSTOMERS.length : sh.q + (sh.picked ? 1 : 0)} / ${M.CUSTOMERS.length}</em></li>
          <li class="${(sh.done && sh.mistakes === 0) || shopDone >= 3 ? 'done' : ''}">${T('一次都沒點錯', 'No wrong taps')}</li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-part]').forEach((b) => { b.onclick = () => serve(b.dataset.part); });
      $('#nextc')?.addEventListener('click', nextCustomer);
      $('#shopagain')?.addEventListener('click', resetShop);
      canvas?.setAttribute('aria-label', sh.done ? T('猴麵包樹商店打烊了。', 'The baobab shop is closed.') : T(`猴麵包樹商店。客人說：${L(X.ask)}`, `The baobab shop. The customer says: ${L(X.ask)}`));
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
  let treeKey = '';
  function updateTree() {
    if (tab !== 'tree' || !$('#talk')) return;
    const s = cg.s, talk = treeTalk(), wet = s.S >= M.WET_LINE, seg = M.segAt(cg.lv, s.t).k;
    const needGrow = cg.stage === 'play' && !cg.leaf && wet;
    const needDrop = cg.stage === 'play' && cg.leaf && s.S < 30 && (seg === 'dry' || seg === 'gap');
    const bud = s.buds.some((b) => b.st === 'bud'), night = M.nightAt(cg.lv, s.t);
    const key = `${talk}|${cg.leaf}|${needGrow}|${needDrop}|${s.wounds.length}|${bud}|${night}|${cg.stage}|${lang}`;
    if (key === treeKey) return; treeKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const lb = $('#leaf');
    if (lb) { lb.textContent = cg.leaf ? `🍂 ${T('落葉子', 'Drop leaves')}` : `🍃 ${T('長葉子', 'Grow leaves')}`; lb.classList.toggle('drop', cg.leaf); lb.classList.toggle('grow', !cg.leaf); lb.classList.toggle('alert', needGrow || needDrop); lb.setAttribute('aria-pressed', String(cg.leaf)); }
    $('#mend')?.classList.toggle('alert', s.wounds.length > 0);
    $('#mend')?.classList.toggle('idle', !s.wounds.length);
    $('#bloom')?.classList.toggle('alert', bud && !!night);
    $('#bloom')?.classList.toggle('idle', !bud);
    canvas?.setAttribute('aria-label', T(`一棵猴麵包樹。${L(SEASON[seg])}，樹幹的水 ${Math.round(s.W)}、養分 ${Math.round(s.E)}、土壤濕度 ${Math.round(s.S)}，${cg.leaf ? '有葉子' : '沒有葉子'}。`, `A baobab tree. ${L(SEASON[seg])}; trunk water ${Math.round(s.W)}, food ${Math.round(s.E)}, soil ${Math.round(s.S)}; ${cg.leaf ? 'in leaf' : 'bare'}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetTree();
    tab = next; setRain(0); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('沙漠島 · 荒漠裡的變形金剛', 'Desert Island · the shape-shifter of the dry lands')}</p>
          <h1>${T('撐過旱季的<em>猴麵包樹</em>', 'The <em>baobab</em> that outlasts the drought')}</h1>
          <p class="sub">${T('猴麵包樹（節目裡叫「非洲麵包樹」）可以活兩千多年。雨季把水吸進胖胖的樹幹，旱季讓葉子掉光省水。換你當一棵猴麵包樹，撐過一年又一年！', 'The African baobab can live for more than two thousand years. In the rains it soaks water into its fat trunk; in the dry season it drops its leaves to save water. Now you are the baobab: survive year after year!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="tree" aria-selected="${tab === 'tree'}"><span class="n">1</span><span class="t">🌳 ${T('撐過旱季', 'Survive the drought')}<small>${T('吸水、落葉、補樹皮、晚上開花', 'Soak, drop leaves, mend bark, bloom at night')}</small></span></button>
          <button type="button" role="tab" data-tab="shop" aria-selected="${tab === 'shop'}"><span class="n">2</span><span class="t">🏪 ${T('猴麵包樹商店', 'The baobab shop')}<small>${T('果實、葉子、樹皮都有用', 'Fruit, leaves and bark are all useful')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，時間縮短了', 'Illustration, time sped up')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('猴麵包樹的三個生存祕技', 'Three survival secrets of the baobab')}</h2>
          <div class="steps">
            <article><div class="ico">🧽</div><h3>${T('海綿一樣的樹幹', 'A trunk like a sponge')}</h3><p>${T('猴麵包樹的木頭軟軟的、像海綿，含很多水。雨季吸飽水，樹幹會變胖；旱季慢慢變瘦。科學家發現，存的水主要拿來在雨季前<b>長出新葉子</b>。', 'Baobab wood is soft and spongy and holds lots of water. The trunk swells in the rains and slowly shrinks in the dry season. Scientists found the stored water is mostly used to <b>grow new leaves</b> before the rains.')}</p></article>
            <article><div class="ico">🍂</div><h3>${T('旱季落葉省水', 'Drop leaves to save water')}</h3><p>${T('葉子會把水<b>蒸散</b>到空氣裡。旱季土乾了，猴麵包樹就讓葉子掉光，光禿禿的樹枝像根長在天上，所以有「被種反的倒栽蔥樹」的傳說。', 'Leaves lose water into the air (<b>transpiration</b>). When the soil dries, the baobab drops all its leaves, and the bare branches look like roots in the sky: that is why legends call it the upside-down tree.')}</p></article>
            <article><div class="ico">🦇</div><h3>${T('會長回來的樹皮、一夜之花', 'Bark that regrows, flowers for one night')}</h3><p>${T('大象剝掉的樹皮會<b>慢慢長回來</b>。大白花傍晚才開、只開一夜，靠果蝠或夜晚的蛾來授粉，才會結出裝滿種子的果實。', 'Bark stripped by elephants <b>slowly grows back</b>. The big white flowers open in the evening for just one night and need fruit bats or night moths to pollinate them before fruit full of seeds can grow.')}</p></article>
          </div>
          <p class="more">${T('2018 年，科學家在《自然：植物》期刊發表：南部非洲 13 棵最老的猴麵包樹，有 9 棵在 2005 年以後死掉或倒了一大部分，6 棵最大的有 5 棵也是。最老的辛巴威 Panke 大約 2,500 歲，在 2010–2011 年倒下。科學家懷疑可能和氣候變化有關，但還需要更多研究才能確定。', 'In 2018 scientists reported in Nature Plants that since 2005, 9 of the 13 oldest African baobabs, and 5 of the 6 biggest, had died or lost large parts. The oldest, Panke in Zimbabwe, was about 2,500 years old and fell in 2010–2011. The scientists suspect a link to climate change, but more research is needed to be sure.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：倒栽蔥的神話、海綿一樣的祕密水庫、可以開餐廳的樹幹、大自然的便利商店、會自我修復的樹皮，還有千年巨樹面對的氣候挑戰。', 'This experiment game goes with this episode of Science Good Listen: the upside-down legend, the spongy water store, trunks big enough for a restaurant, nature’s convenience store, self-healing bark and the climate challenge facing ancient trees.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on the Universe Islands')}</a><a class="link-btn alt" href="${C.podcast.island}">🏜️ ${T('去沙漠島', 'Visit Desert Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); treeKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) setRain(0); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), x = wx(e.clientX - r.left), y = wy(e.clientY - r.top);
      if (tab === 'tree') {
        if (cg.stage === 'ready') { startTree(); return; }
        if (cg.stage !== 'play' || cg.demo || cg.auto) return;
        ac();
        // 先看有沒有點到傷口（按住補）或花苞（開花），都沒有就是長葉／落葉
        for (const w of cg.s.wounds) { const p = woundPos(w.slot, cg.s.W); if (Math.hypot(p.x - x, p.y - y) < 48) { cg.repairCv = w.id; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } return; } }
        for (const b of cg.s.buds) { const p = cg.budPos?.[b.k]; if (b.st === 'bud' && p && Math.hypot(p.x - x, p.y - y) < 44) { openBud(b.k); return; } }
        toggleLeaf();
      } else {
        let hit = null, bestD = 50;
        for (const id of M.PARTS) { const p = SPOTS[id](), d = Math.hypot(p.x - x, p.y - y); if (d < bestD) { bestD = d; hit = id; } }
        if (hit) serve(hit);
      }
    };
    canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = () => { cg.repairCv = -1; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], [data-part], .links')) return;
    if (tab !== 'tree') return;
    if (cg.stage === 'play' && !cg.demo) {
      if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
      if (e.key === ' ' || e.key === 'ArrowUp') { if (!e.repeat) toggleLeaf(); e.preventDefault(); }
      else if (['ArrowLeft', 'r', 'R'].includes(e.key)) { cg.repairHold = true; e.preventDefault(); }
      else if (['ArrowRight', 'f', 'F'].includes(e.key)) { if (!e.repeat) openBud(-1); e.preventDefault(); }
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startTree(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (['ArrowLeft', 'r', 'R'].includes(e.key)) cg.repairHold = false; });
  window.addEventListener('blur', () => { cg.repairHold = false; cg.repairCv = -1; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt); cg.flash = Math.max(0, cg.flash - dt * 2);
      fit(); world();
      if (tab === 'tree') { stepTree(dt); drawTree(); } else { stepShop(dt); drawShop(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetTree(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__baobab = { cg, sh, M, startTree, retry, demo, toggleLeaf, openBud, selectLevel, setTab, serve, nextCustomer, resetShop, play(i) { if (i !== undefined) cg.lv = i; resetTree(); cg.auto = true; startTree(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
