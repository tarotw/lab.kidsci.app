'use strict';
// 快埋成化石！——趁生物爛掉、被吃掉之前，把牠拖進最上面那層新的泥巴（埋化石），再翻開一面懸崖比比看誰比較老（翻開地層書）。規則和數字來自 fossilbury-model.js。
(() => {
  const C = window.CONFIG, M = window.FossilburyModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'bury';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const SP = {
    dick: { ico: '🫓', name: ['狄更遜蟲', 'Dickinsonia'] },
    marrella: { ico: '🦐', name: ['馬瑞拉蟲', 'Marrella'] },
    trilo: { ico: '🪲', name: ['三葉蟲', 'trilobite'] },
    sacab: { ico: '🐟', name: ['莎卡班貝魚', 'Sacabambaspis'] },
    mega: { ico: '🪽', name: ['巨脈蜻蜓', 'giant griffinfly'] },
    lepido: { ico: '🌴', name: ['鱗木', 'scale tree'] },
    dimet: { ico: '🦎', name: ['異齒獸', 'Dimetrodon'] },
    dino: { ico: '🦖', name: ['最早的恐龍', 'early dinosaur'] },
    anomalo: { ico: '🦞', name: ['奇蝦', 'Anomalocaris'] },
    ortho: { ico: '🦑', name: ['直角石', 'nautiloid'] },
  };
  const KIND = { soft: ['軟', 'soft'], bone: ['骨', 'bone'], shell: ['殼', 'shell'], wood: ['木', 'wood'] };
  const ERA = {
    edia: { name: ['前寒武紀', 'Precambrian'], ago: ['約 5 億 5800 萬年前', 'about 558 million years ago'] },
    camb: { name: ['寒武紀', 'Cambrian'], ago: ['約 5 億 800 萬年前', 'about 508 million years ago'] },
    ordo: { name: ['奧陶紀', 'Ordovician'], ago: ['約 4 億 6000 萬年前', 'about 460 million years ago'] },
    carb: { name: ['石炭紀', 'Carboniferous'], ago: ['約 3 億年前', 'about 300 million years ago'] },
    perm: { name: ['二疊紀', 'Permian'], ago: ['約 2 億 8000 萬～2 億 5200 萬年前', 'about 280–252 million years ago'] },
    tri: { name: ['三疊紀', 'Triassic'], ago: ['約 2 億 3000 萬年前', 'about 230 million years ago'] },
    base: { name: ['更古老的岩石', 'even older rock'], ago: ['', ''] },
  };
  const LEVEL_TEXT = {
    edia: { ico: '🫓', short: ['前寒武紀', 'Precambrian'] },
    camb: { ico: '🦐', short: ['寒武紀', 'Cambrian'] },
    ordo: { ico: '🐟', short: ['奧陶紀', 'Ordovician'] },
    carb: { ico: '🌿', short: ['石炭紀', 'Carbonif.'] },
    perm: { ico: '🌋', short: ['大滅絕', 'Extinction'] },
  };
  const READY = {
    edia: ['這是前寒武紀的海底。軟軟扁扁的<b>狄更遜蟲</b>死掉以後會慢慢爛掉。趁圈圈變紅之前，<b>用手把牠拖進最上面那層發亮的新泥巴</b>！', 'This is the Precambrian sea floor. When a soft, flat <b>Dickinsonia</b> dies, it slowly rots. Before its ring turns red, <b>drag it down into the glowing fresh mud on top</b>!'],
    camb: ['寒武紀大爆發！<b>三葉蟲</b>有硬殼，<b>馬瑞拉蟲</b>軟軟的、爛得很快。小心，<b>奇蝦</b>會來吃屍體！', 'The Cambrian explosion! <b>Trilobites</b> have hard shells, but soft <b>Marrella</b> rot very fast. Watch out: <b>Anomalocaris</b> will come for the bodies!'],
    ordo: ['奧陶紀的海裡住著呆萌的<b>莎卡班貝魚</b>。小心，等一下會<b>一群一起死掉</b>，還有<b>直角石</b>來搶食物！', 'The Ordovician sea is home to the goofy-faced <b>Sacabambaspis</b>. Careful: soon <b>a whole group dies at once</b>, and a <b>nautiloid</b> comes for a meal!'],
    carb: ['石炭紀的大沼澤！<b>巨脈蜻蜓</b>和倒下的<b>鱗木</b>要是掉在<b>乾地</b>上，沒有泥沙會蓋住，很快就爛光。把牠們拖進<b>左邊沼澤</b>的泥巴裡！', 'A giant Carboniferous swamp! If a <b>griffinfly</b> or a fallen <b>scale tree</b> lands on <b>dry ground</b>, no mud covers it and it soon rots. Drag them into the <b>swamp mud on the left</b>!'],
    perm: ['最後一關，真實的大事件！先救<b>異齒獸</b>，接著地球會發生<b>大滅絕</b>。撐過去，翻到新的一頁，<b>最早的恐龍</b>就要登場！', 'Last level, a real event! First save the <b>Dimetrodon</b>, then the Earth suffers a <b>great extinction</b>. Get through it, turn the page, and <b>the first dinosaurs</b> arrive!'],
  };
  const FAIL = {
    rot: ['<b>爛掉了！</b>死掉的生物沒有很快被泥沙蓋住，細菌和小生物會把牠分解光光，什麼也留不下。', '<b>It rotted away!</b> If a body is not covered by mud quickly, bacteria and tiny creatures break it down until nothing is left.'],
    eaten: ['<b>被吃掉了！</b>躺在泥巴外面的屍體，是清道夫的大餐。', '<b>It got eaten!</b> A body lying out on the mud is a feast for scavengers.'],
    old: ['<b>埋錯層了！</b>下面那層是更早以前堆好的泥，已經被壓成岩石。新的泥沙只會蓋在最上面。', '<b>Wrong layer!</b> The layer below was laid down long ago and is already pressed into rock. New mud only settles on top.'],
  };
  const FIX = {
    rot: ['改進：先救<b>圈圈快變紅</b>的。軟軟的身體最急，硬殼和骨頭可以等一下。', 'Fix: save the ones whose <b>ring is nearly red</b> first. Soft bodies are most urgent; shells and bones can wait.'],
    eaten: ['改進：清道夫一出現，就<b>先埋牠游過去的那一隻</b>。泥沙蓋住，牠就吃不到。', 'Fix: when a scavenger appears, <b>bury the body it is heading for first</b>. Once mud covers it, it is safe.'],
    old: ['改進：拖到<b>發亮的那一層</b>就放開，不要再往下塞。', 'Fix: let go as soon as you reach <b>the glowing layer</b>. Don’t push any deeper.'],
  };
  const CLEAR = {
    edia: ['<b>變成化石了！</b>2018 年，科學家在真的狄更遜蟲化石裡找到膽固醇，證明 5 億 5800 萬年前的牠是動物。', '<b>Fossilised!</b> In 2018 scientists found cholesterol in real Dickinsonia fossils, showing that this 558-million-year-old creature was an animal.'],
    camb: ['<b>連軟軟的馬瑞拉蟲都留下來了！</b>加拿大的伯吉斯頁岩就是這樣：海底泥流很快把牠們埋住，人們已經挖到兩萬五千多隻馬瑞拉蟲。', '<b>Even soft Marrella made it!</b> That is what happened in Canada’s Burgess Shale: underwater mudflows buried them fast, and more than 25,000 Marrella have been dug up.'],
    ordo: ['<b>一整群都救到了！</b>在玻利維亞，莎卡班貝魚的化石擠在一小塊地方，科學家認為牠們可能是一起死掉、很快被埋住的。', '<b>You saved the whole group!</b> In Bolivia, Sacabambaspis fossils are crowded into one small patch, and scientists think they may have died together and been buried quickly.'],
    carb: ['<b>沼澤的泥巴救了牠們！</b>鱗木最高大約 40 公尺，倒在沼澤裡的大樹後來慢慢變成了煤。巨脈蜻蜓的翅膀張開大約 70 公分！', '<b>The swamp mud saved them!</b> Scale trees grew up to about 40 m tall, and fallen trunks in the swamps slowly turned into coal. A griffinfly’s wings spanned about 70 cm!'],
    perm: ['<b>地層書寫好了！</b>大約 2 億 5200 萬年前的大滅絕，海裡大部分的物種都消失了，三葉蟲也從此不見。最早的恐龍化石在三疊紀那一層——在二疊紀的<b>上面</b>。', '<b>The rock book is written!</b> In the great extinction about 252 million years ago, most sea species vanished, including the last trilobites. The first dinosaur fossils lie in the Triassic layer, <b>above</b> the Permian.'],
  };
  const REC = {
    dick: { ico: '🫓', when: ['5.58 億年前', '558 Ma'], name: ['狄更遜蟲', 'Dickinsonia'], text: ['在俄羅斯白海邊找到的化石，裡面還留著膽固醇。這種油油的分子幾乎只有動物會做，所以牠是很早很早的動物。', 'Fossils found by the White Sea in Russia still hold cholesterol, a fatty molecule made almost only by animals, so it was one of the very earliest animals.'], how: ['過第 1 關', 'Clear level 1'] },
    burgess: { ico: '🦐', when: ['5.08 億年前', '508 Ma'], name: ['伯吉斯頁岩', 'Burgess Shale'], text: ['加拿大洛磯山上的岩層。海底泥流很快埋住一大群動物，連軟軟的腳和鬚都看得到；最多的就是馬瑞拉蟲。', 'A rock layer high in the Canadian Rockies. Underwater mudflows buried crowds of animals so fast that even soft legs and feelers show. The most common is Marrella.'], how: ['過第 2 關', 'Clear level 2'] },
    sacab: { ico: '🐟', when: ['約 4.6 億年前', '~460 Ma'], name: ['莎卡班貝魚', 'Sacabambaspis'], text: ['住在奧陶紀海裡、沒有下巴的魚，頭上有骨頭盔甲，眼睛長在最前面、嘴巴開開的，大約 25 公分長。', 'A jawless fish of the Ordovician sea, with bony armour on its head, eyes right at the front and an open mouth, about 25 cm long.'], how: ['過第 3 關', 'Clear level 3'] },
    mega: { ico: '🪽', when: ['約 3 億年前', '~300 Ma'], name: ['巨脈蜻蜓', 'Meganeura'], text: ['超大的昆蟲，翅膀張開大約 65～75 公分。牠其實不是真正的蜻蜓，是蜻蜓的遠親。', 'A giant insect with wings about 65–75 cm across. It was not a true dragonfly but a distant relative, often called a griffinfly.'], how: ['過第 4 關', 'Clear level 4'] },
    great: { ico: '🌋', when: ['2.52 億年前', '252 Ma'], name: ['二疊紀末大滅絕', 'The Great Dying'], text: ['海洋物種大約八成到九成以上消失，三葉蟲也從此不見。很多科學家認為和西伯利亞超大規模的火山噴發有關。之後的三疊紀，恐龍登場。', 'Roughly 80 to over 90 percent of sea species vanished, including the last trilobites. Many scientists link it to huge volcanic eruptions in Siberia. In the Triassic that followed, the dinosaurs arrived.'], how: ['過第 5 關', 'Clear level 5'] },
    rot: { ico: '🦠', when: ['每個年代', 'every age'], name: ['沒變成化石的大多數', 'The ones that vanished'], text: ['大部分的生物死掉以後都爛光了，沒有留下化石。博物館裡的化石大多是骨頭和殼，因為它們比軟軟的身體撐得久。', 'Most living things rot away completely and leave no fossil. Museum fossils are mostly bones and shells, because they last much longer than soft bodies.'], how: ['失敗一次', 'Fail once'] },
    steno: { ico: '📖', when: ['1669 年', 'in 1669'], name: ['疊置原理', 'Superposition'], text: ['1669 年，丹麥科學家斯坦諾寫下：一層一層堆起來的岩層，下面的比較老、上面的比較新。', 'In 1669 the Danish scientist Nicolas Steno wrote it down: in rock layers laid one on another, the lower ones are older and the upper ones younger.'], how: ['翻完地層書', 'Finish the rock book'] },
  };
  const LEVEL_CARD = ['dick', 'burgess', 'sacab', 'mega', 'great'];

  // ---------- 狀態 ----------
  let records = load('kidsci-fossilbury-records', []).filter((k) => REC[k]);
  let cleared = load('kidsci-fossilbury-levels', []).filter((i) => Number.isInteger(i) && M.LEVELS[i]);
  let best = load('kidsci-fossilbury-stars', {}); if (typeof best !== 'object' || !best) best = {};
  let book = load('kidsci-fossilbury-book', {}); if (typeof book !== 'object' || !book) book = {};
  let cliffDone = load('kidsci-fossilbury-cliff', {}); if (typeof cliffDone !== 'object' || !cliffDone) cliffDone = {};
  const bg = { lv: 0, s: M.create(0), stage: 'ready', demo: false, auto: false, tries: 1, fails: 0, drag: null, hover: null, keySel: null, endT: 0, flash: 0, flashCol: '255,80,60', note: '', noteT: 0, showRec: null, fresh: null, hand: null, handWait: 0, acc: 0, speed: 1, buriedOnce: false, coverT: 0, extinctT: -1 };
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); bg.fresh = id; save('kidsci-fossilbury-records', records);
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
  // 這個遊戲多加的幾個聲音
  const sfx = {
    thud() { burst('lowpass', 420, 60, 0.35, 0.55); tone('sine', 140, 50, 0.3, 0.35); setTimeout(() => ding(), 140); },
    blorp() { tone('sine', 420, 90, 0.5, 0.2); tone('sine', 300, 70, 0.4, 0.12, 0.12); burst('bandpass', 600, 200, 0.4, 0.12); },
    chomp() { tone('square', 220, 90, 0.08, 0.14); tone('square', 200, 80, 0.08, 0.14, 0.13); tone('square', 180, 70, 0.1, 0.14, 0.26); },
    clunk() { tone('square', 160, 120, 0.12, 0.16); tone('sine', 900, 600, 0.12, 0.1, 0.02); },
    die() { tone('sine', 520, 260, 0.35, 0.07); },
    warn() { tone('triangle', 330, 330, 0.12, 0.1); tone('triangle', 330, 330, 0.12, 0.1, 0.2); },
    scrape() { burst('highpass', 2600, 1600, 0.08, 0.05); },
  };

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小
  // 世界座標：x 往右、y 往下都是正的（跟螢幕一樣）
  const VIEW = { bury: { x0: -340, x1: 340, y0: -250, y1: 250 }, cliff: { x0: -340, x1: 340, y0: -250, y1: 250 } };
  const view = { ...VIEW.bury };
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
    narrow = cw < 360;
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
    el.textContent = text; el.style.left = `${clamp(sx(x), 80, cw - 80)}px`; el.style.top = `${clamp(sy(y), 70, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子：泥沙、氣泡、碎屑、彩帶、火山灰 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 700) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'mud') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 14; }
      else if (p.kind === 'bubble') { p.vy -= 30 * dt; p.x += Math.sin(p.life * 9 + p.rot) * 0.4; }
      else if (p.kind === 'bit' || p.kind === 'confetti') { p.vy += (p.kind === 'bit' ? 260 : 120) * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vy += 80 * dt; }
      else if (p.kind === 'ash') { p.vx += Math.sin(p.life * 3 + p.rot) * 4 * dt; }
      else if (p.kind === 'dust') { p.vy += 160 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'mud') { ctx.fillStyle = `rgba(${p.col || '120,96,70'},${0.65 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'bubble') { ctx.strokeStyle = `rgba(${p.col || '170,230,140'},${a})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else if (p.kind === 'bit') { ctx.fillStyle = `rgba(${p.col || '200,180,150'},${Math.min(1, a * 2)})`; ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,236,150,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'ash') { ctx.fillStyle = `rgba(60,50,48,${0.6 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'dust') { ctx.fillStyle = `rgba(${p.col || '220,200,170'},${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }
  function mudPuff(x, y, n = 26, col) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(20, 110); puff(x + rnd(-14, 14), y + rnd(-8, 8), Math.cos(a) * v, Math.sin(a) * v * 0.6 - 20, 'mud', rnd(6, 13), rnd(0.6, 1.3), col); } }
  function sparkle(x, y, n = 16) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(30, 130); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3.2), rnd(0.4, 0.9)); } }

  // ---------- 顏色：活的、死掉變灰、變成化石變成石頭色 ----------
  const PAL = {};
  const rgb = (h) => { let v = PAL[h]; if (!v) { const n = parseInt(h.slice(1), 16); v = PAL[h] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; } return v; };
  const paint = { fade: 0, fossil: null, fmix: 1, alpha: 1 };
  function col(h, a = 1) {
    let [r, g, b] = rgb(h);
    if (paint.fossil) { const l = (0.3 * r + 0.59 * g + 0.11 * b) / 255, f = paint.fossil, k = 0.6 + 0.7 * l, m = paint.fmix; r = mix(r, f[0] * k, m); g = mix(g, f[1] * k, m); b = mix(b, f[2] * k, m); }
    else if (paint.fade) { const t = paint.fade; r = mix(r, 150, t); g = mix(g, 146, t); b = mix(b, 120, t); }
    return `rgba(${clamp(r, 0, 255) | 0},${clamp(g, 0, 255) | 0},${clamp(b, 0, 255) | 0},${a * paint.alpha})`;
  }
  const shade = (h, k) => { const [r, g, b] = rgb(h); return `rgb(${clamp(r * k, 0, 255) | 0},${clamp(g * k, 0, 255) | 0},${clamp(b * k, 0, 255) | 0})`; };

  // ---------- 畫生物（原點在身體中間，面向右邊） ----------
  function line(x0, y0, x1, y1) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
  const DRAW = {
    dick() { // 狄更遜蟲：扁扁的橢圓，有一節一節的肋紋
      ctx.fillStyle = col('#e7b08f'); ctx.strokeStyle = col('#a8664c'); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 26, 19, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 1.2;
      for (let k = -5; k <= 5; k++) { const x = k * 4.4, e = Math.sqrt(Math.max(0, 1 - (x / 26) ** 2)) * 18; ctx.beginPath(); ctx.moveTo(x, -e); ctx.quadraticCurveTo(x - 2, -e * 0.4, x + 1, 0); ctx.quadraticCurveTo(x - 2, e * 0.4, x, e); ctx.stroke(); }
      line(-24, 0, 24, 0);
    },
    trilo() { // 三葉蟲：從上面看，頭在右邊，三條縱向的「葉」
      ctx.fillStyle = col('#c08a55'); ctx.strokeStyle = col('#6e4422'); ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-24, 0); ctx.quadraticCurveTo(-22, -13, -6, -14); ctx.lineTo(8, -16); ctx.quadraticCurveTo(25, -15, 24, 0); ctx.quadraticCurveTo(25, 15, 8, 16); ctx.lineTo(-6, 14); ctx.quadraticCurveTo(-22, 13, -24, 0); ctx.fill(); ctx.stroke();
      line(9, -15, -8, -20); line(9, 15, -8, 20);
      ctx.fillStyle = col('#93602f'); ctx.beginPath(); ctx.ellipse(-4, 0, 19, 5.5, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(15, 0, 7, 6, 0, 0, 7); ctx.fill();
      ctx.lineWidth = 1.1; for (let x = -18; x <= 4; x += 3.7) line(x, -12, x, 12);
      line(8, -15, 8, 15);
      ctx.fillStyle = col('#3b2a1a'); for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(12, d * 9, 3, 1.8, 0, 0, 7); ctx.fill(); }
    },
    marrella(t) { // 馬瑞拉蟲：小小的身體，頭上兩對往後彎的長刺
      ctx.strokeStyle = col('#8cc7d8'); ctx.lineWidth = 1.2;
      for (let k = 0; k < 8; k++) { const x = -9 + k * 2.4, w = Math.sin(t * 12 + k) * 2; line(x, 3, x - 2, 9 + w); line(x, -3, x - 2, -9 - w); }
      ctx.fillStyle = col('#a9dbe8'); ctx.beginPath(); ctx.ellipse(-2, 0, 11, 4.5, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = col('#e98fb6'); ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(6, d * 2); ctx.quadraticCurveTo(-4, d * 16, -22, d * 15); ctx.stroke(); ctx.beginPath(); ctx.moveTo(5, d * 1); ctx.quadraticCurveTo(-6, d * 7, -18, d * 7); ctx.stroke(); }
      ctx.strokeStyle = col('#c9eef6'); ctx.lineWidth = 1; line(8, -1, 20, -6); line(8, 1, 20, 6);
      ctx.lineCap = 'butt';
    },
    sacab() { // 莎卡班貝魚：大大的骨頭頭盔、眼睛在最前面、嘴巴開開
      ctx.fillStyle = col('#d9c08a'); ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-46, -11); ctx.lineTo(-41, 0); ctx.lineTo(-46, 11); ctx.closePath(); ctx.fill();
      ctx.fillStyle = col('#cdb37f'); ctx.beginPath(); ctx.moveTo(2, -12); ctx.quadraticCurveTo(-18, -9, -32, -3); ctx.lineTo(-32, 3); ctx.quadraticCurveTo(-18, 9, 2, 12); ctx.fill();
      ctx.strokeStyle = col('#9c8456'); ctx.lineWidth = 1; for (let x = -26; x < 0; x += 5) { line(x, -8, x + 4, 8); line(x + 4, -8, x, 8); }
      ctx.fillStyle = col('#b0965f'); ctx.beginPath(); ctx.ellipse(12, 0, 21, 14, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = col('#7d6638'); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(12, 0, 21, 14, 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(6, 0, 10, -1.2, 1.2); ctx.stroke();
      for (const [ex, ey] of [[27, -5], [22, -6.5]]) { ctx.fillStyle = col('#ffffff'); ctx.beginPath(); ctx.arc(ex, ey, 4, 0, 7); ctx.fill(); ctx.fillStyle = col('#1d1a16'); ctx.beginPath(); ctx.arc(ex + 1, ey, 2, 0, 7); ctx.fill(); }
      ctx.fillStyle = col('#4a2a1c'); ctx.beginPath(); ctx.arc(31, 5, 3.6, 0, 7); ctx.fill(); ctx.strokeStyle = col('#e7d3a6'); ctx.lineWidth = 1.2; ctx.stroke();
    },
    ortho(t) { // 直角石：直直的長殼，前面有觸手
      ctx.fillStyle = col('#ecd8aa'); ctx.beginPath(); ctx.moveTo(-74, 0); ctx.lineTo(6, -13); ctx.lineTo(6, 13); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = col('#b65a34'); ctx.lineWidth = 2.2; for (let x = -60; x < 4; x += 9) { const h = 13 * (x + 74) / 80; ctx.beginPath(); ctx.moveTo(x, -h); ctx.lineTo(x + 3, 0); ctx.lineTo(x, h); ctx.stroke(); }
      ctx.strokeStyle = col('#d98a7a'); ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(16, k * 3); ctx.quadraticCurveTo(30, k * 5 + Math.sin(t * 5 + k) * 5, 44, k * 7 + Math.sin(t * 4 + k) * 4); ctx.stroke(); }
      ctx.lineCap = 'butt';
      ctx.fillStyle = col('#d98a7a'); ctx.beginPath(); ctx.ellipse(12, 0, 8, 10, 0, 0, 7); ctx.fill();
      ctx.fillStyle = col('#1d1a16'); ctx.beginPath(); ctx.arc(13, -4, 2.6, 0, 7); ctx.fill();
    },
    anomalo(t, chew = 0) { // 奇蝦：一節一節的身體、兩旁的鰭、前面兩隻有刺的大爪
      for (let k = 0; k < 9; k++) {
        const x = -36 + k * 7, w = Math.sin(t * 7 - k * 0.8) * 4;
        ctx.fillStyle = col('#e5845c'); for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x, d * (11 + w * 0.3), 6, 5 + w * d * 0.4, d * 0.3, 0, 7); ctx.fill(); }
      }
      ctx.fillStyle = col('#c8553d'); for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.ellipse(-36 + k * 7, 0, 5, 8, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = col('#e5845c'); for (const d of [-1, 0, 1]) { ctx.beginPath(); ctx.ellipse(-46, d * 6, 8, 3, d * 0.5, 0, 7); ctx.fill(); }
      ctx.fillStyle = col('#b54632'); ctx.beginPath(); ctx.ellipse(30, 0, 11, 9, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = col('#7a2c1e'); ctx.lineWidth = 2; for (const d of [-1, 1]) { line(30, d * 6, 32, d * 14); ctx.fillStyle = col('#1d1a16'); ctx.beginPath(); ctx.arc(32, d * 15, 3.5, 0, 7); ctx.fill(); }
      const open = 0.5 + chew * 0.5;
      ctx.strokeStyle = col('#d8693f'); ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(38, d * 3); ctx.quadraticCurveTo(54, d * (4 + 8 * open), 50, d * (14 * open)); ctx.stroke(); ctx.lineWidth = 1.5; for (let k = 0; k < 4; k++) line(42 + k * 3, d * (4 + k * 2 * open), 41 + k * 3, d * (8 + k * 2 * open)); ctx.lineWidth = 3.4; }
      ctx.lineCap = 'butt';
    },
    mega(t, alive) { // 巨脈蜻蜓：從上面看，四片大翅膀
      const f = alive ? 0.6 + 0.4 * Math.abs(Math.sin(t * 22)) : 1;
      for (const [x, d] of [[8, -1], [8, 1], [-2, -1], [-2, 1]]) {
        ctx.fillStyle = col('#d6ecff', 0.5); ctx.strokeStyle = col('#7fa8b8'); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(x - 2, d * 17 * f, 6, 17 * f, d * 0.12, 0, 7); ctx.fill(); ctx.stroke();
        line(x - 2, d * 2, x - 2, d * 32 * f); line(x - 5, d * 6, x - 4, d * 28 * f);
      }
      ctx.fillStyle = col('#3d7f66'); ctx.beginPath(); ctx.roundRect(-44, -2.6, 46, 5.2, 2.6); ctx.fill();
      ctx.strokeStyle = col('#24503f'); ctx.lineWidth = 1; for (let x = -40; x < 0; x += 5) line(x, -2.6, x, 2.6);
      ctx.fillStyle = col('#2f6a55'); ctx.beginPath(); ctx.ellipse(4, 0, 7, 5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = col('#5fd0a0'); for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(14, d * 3.6, 4, 0, 7); ctx.fill(); }
    },
    lepido(t, alive, h = 150) { // 鱗木：活著是一棵樹（原點在樹根），死掉是一根倒下的樹幹（原點在中間）
      if (alive) {
        ctx.fillStyle = col('#76703f'); ctx.fillRect(-7, -h, 14, h);
        ctx.strokeStyle = col('#4d4a2a'); ctx.lineWidth = 1; for (let y = -h + 6; y < 0; y += 9) for (const x of [-3.5, 3.5]) { ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x + 3, y); ctx.lineTo(x, y + 4); ctx.lineTo(x - 3, y); ctx.closePath(); ctx.stroke(); }
        ctx.strokeStyle = col('#76703f'); ctx.lineWidth = 5; ctx.lineCap = 'round';
        for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -h); ctx.quadraticCurveTo(d * 10, -h - 16, d * 22, -h - 26); ctx.stroke(); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(d * 22, -h - 26); ctx.lineTo(d * 34, -h - 34); ctx.moveTo(d * 22, -h - 26); ctx.lineTo(d * 18, -h - 42); ctx.stroke(); ctx.lineWidth = 5; }
        ctx.lineCap = 'butt';
        ctx.fillStyle = col('#5f9a3c'); const sway = Math.sin(t * 1.3) * 2;
        for (const [x, y] of [[-34, -34], [-18, -42], [18, -42], [34, -34], [0, -30]]) { ctx.beginPath(); ctx.ellipse(x + sway, -h + y, 9, 13, 0, 0, 7); ctx.fill(); }
        return;
      }
      ctx.fillStyle = col('#76703f'); ctx.beginPath(); ctx.moveTo(-58, -10); ctx.lineTo(-48, -7); ctx.lineTo(40, -6); ctx.lineTo(40, 6); ctx.lineTo(-48, 7); ctx.lineTo(-58, 10); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = col('#4d4a2a'); ctx.lineWidth = 1; for (let x = -44; x < 38; x += 9) for (const y of [-3, 3]) { ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x, y - 2.6); ctx.lineTo(x + 4, y); ctx.lineTo(x, y + 2.6); ctx.closePath(); ctx.stroke(); }
      ctx.fillStyle = col('#7a8a3c'); for (const [x, y] of [[48, -8], [56, 2], [46, 8]]) { ctx.beginPath(); ctx.ellipse(x, y, 10, 6, 0.4, 0, 7); ctx.fill(); }
    },
    dimet(t, alive) { // 異齒獸：背上有大帆（不是恐龍）
      const w = alive ? Math.sin(t * 6) * 3 : 0;
      ctx.strokeStyle = col('#6e5236'); ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (const [x, p] of [[-18, w], [-12, -w], [14, -w], [20, w]]) { ctx.beginPath(); ctx.moveTo(x, 4); ctx.lineTo(x - 5 + p, 12); ctx.lineTo(x + p, 19); ctx.stroke(); }
      ctx.lineCap = 'butt';
      ctx.fillStyle = col('#d4623a'); ctx.beginPath(); ctx.moveTo(-24, -6); ctx.quadraticCurveTo(-8, -58, 4, -44); ctx.quadraticCurveTo(14, -34, 20, -6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = col('#f2a360'); ctx.lineWidth = 1.6; for (let k = 0; k < 7; k++) { const x = -20 + k * 6.4; line(x, -6, x - 3 + k * 0.6, -18 - 30 * Math.sin((k + 0.6) / 7.4 * Math.PI)); }
      ctx.fillStyle = col('#8b6b4b'); ctx.beginPath(); ctx.moveTo(-26, -4); ctx.quadraticCurveTo(-48, 0, -68, 10); ctx.quadraticCurveTo(-46, 6, -26, 6); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-2, 0, 28, 10, 0, 0, 7); ctx.fill();
      ctx.fillStyle = col('#7a5a3e'); ctx.beginPath(); ctx.moveTo(22, -8); ctx.quadraticCurveTo(40, -12, 50, -3); ctx.lineTo(50, 3); ctx.quadraticCurveTo(38, 9, 24, 7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = col('#ffffff'); for (let x = 32; x < 49; x += 4) { ctx.beginPath(); ctx.moveTo(x, 1); ctx.lineTo(x + 1.5, 5); ctx.lineTo(x + 3, 1); ctx.fill(); }
      ctx.strokeStyle = col('#3b2a1a'); ctx.lineWidth = 1.2; line(30, 1, 50, 1);
      ctx.fillStyle = col('#1d1a16'); ctx.beginPath(); ctx.arc(36, -5, 2.4, 0, 7); ctx.fill();
    },
    dino(t, alive) { // 最早的恐龍：用兩隻腳走路、長尾巴
      const w = alive ? Math.sin(t * 8) * 4 : 0;
      ctx.strokeStyle = col('#557d3a'); ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (const [x, p] of [[-4, w], [4, -w]]) { ctx.beginPath(); ctx.moveTo(x, 2); ctx.lineTo(x - 4 + p, 14); ctx.lineTo(x + 3 + p, 24); ctx.stroke(); }
      ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(14, -2); ctx.lineTo(20, 6); ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.fillStyle = col('#6f9e4c'); ctx.beginPath(); ctx.moveTo(-12, -9); ctx.quadraticCurveTo(-36, -14, -62, -10); ctx.quadraticCurveTo(-36, -4, -12, 3); ctx.fill();
      ctx.beginPath(); ctx.ellipse(2, -4, 18, 10, -0.1, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(10, -12); ctx.quadraticCurveTo(18, -26, 28, -26); ctx.lineTo(42, -23); ctx.lineTo(42, -15); ctx.lineTo(28, -14); ctx.quadraticCurveTo(22, -8, 18, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = col('#c8d890'); ctx.beginPath(); ctx.ellipse(4, 1, 13, 4, -0.1, 0, 7); ctx.fill();
      ctx.strokeStyle = col('#3f6128'); ctx.lineWidth = 1.6; for (let x = -26; x < 10; x += 7) line(x, -10, x + 3, -5);
      ctx.lineWidth = 1.2; line(30, -18, 42, -18);
      ctx.fillStyle = col('#ffffff'); for (let x = 32; x < 42; x += 3.4) { ctx.beginPath(); ctx.moveTo(x, -18); ctx.lineTo(x + 1.2, -15.5); ctx.lineTo(x + 2.4, -18); ctx.fill(); }
      ctx.fillStyle = col('#1d1a16'); ctx.beginPath(); ctx.arc(31, -22, 2.2, 0, 7); ctx.fill();
    },
  };
  function strom(x, y, w, h) { // 疊層石：細菌一層一層堆起來的小土丘
    ctx.fillStyle = col('#7f8e66'); ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = col('#5f6c4a'); ctx.lineWidth = 1.2; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x, y, w * k / 4, h * k / 4, 0, Math.PI, 0); ctx.stroke(); }
  }
  /** 畫一個生物：sp、位置、比例、面向、活著或死掉（死掉肚子朝上、變灰）。 */
  function drawSp(sp, x, y, { scale = 1, dir = 1, alive = true, chew = 0, fade = 0, fossil = null, fmix = 1, alpha = 1, rot = 0, flip = !alive } = {}) {
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(scale * dir, scale);
    const side = sp === 'sacab' || sp === 'dimet' || sp === 'dino' || sp === 'ortho';
    if (flip && side) ctx.scale(1, -1);
    paint.fade = fade; paint.fossil = fossil; paint.fmix = fmix; paint.alpha = alpha;
    DRAW[sp](time, alive, chew);
    paint.fade = 0; paint.fossil = null; paint.fmix = 1; paint.alpha = 1;
    ctx.restore();
  }

  // ---------- 玩法一：快埋成化石 ----------
  const DT = 1 / 60;
  const lvNow = () => M.level(bg.lv);
  const hints = {};
  const SNOW = Array.from({ length: 60 }, () => ({ x: rnd(-360, 360), y: rnd(-250, 60), r: rnd(0.8, 2.2), v: rnd(4, 12) }));
  const LAND_LIFT = 0.42, BS = 1.3; // BS：畫面上的生物放大一點，比較好抓
  function liftOf(b) { const s = bg.s; return M.onLand(s, b) && !b.held && b.state !== 'buried' ? b.r * LAND_LIFT * BS : 0; }
  function resetLevel() {
    bg.s = M.create(bg.lv, book); bg.stage = 'ready'; bg.drag = null; bg.hover = null; bg.keySel = null; bg.endT = 0; bg.flash = 0; bg.noteT = 0; bg.demo = false; bg.auto = false; bg.hand = null; bg.handWait = 0.6; bg.acc = 0; bg.coverT = 0; bg.extinctT = -1;
    parts.length = 0; stopRoar(); canvas?.classList.remove('dragging');
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || bg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); bg.lv = i; bg.tries = 1; bg.fails = 0; bg.showRec = null; resetLevel(); pop(560, 0.1); renderPanel();
  }
  function startLevel(demo = false) {
    if (bg.stage === 'play') return;
    ac(); if (bg.stage !== 'ready' || bg.s.t > 0) resetLevel();
    bg.demo = !!demo; bg.stage = 'play'; bg.showRec = null; bg.fresh = null;
    tone('sine', 300, 700, 0.35, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (bg.stage === 'play') return; bg.tries++; resetLevel(); startLevel(); }
  function demo() { if (bg.stage === 'play') return; resetLevel(); startLevel(true); }
  function note(kind, t = 2.4) { bg.note = kind; bg.noteT = t; }
  /** 模型丟回來的事情：放音效、特效、隊長的話。 */
  function handle(evs) {
    for (const e of evs) {
      if (e.type === 'die') { sfx.die(); for (let i = 0; i < 6; i++) puff(e.x + rnd(-10, 10), e.y + rnd(-6, 6), rnd(-8, 8), rnd(-30, -10), 'bubble', rnd(1.5, 3), rnd(0.6, 1.2), '220,240,255'); if (e.sp === 'lepido') { burst('highpass', 1400, 300, 0.4, 0.2); for (let i = 0; i < 14; i++) puff(e.x + rnd(-30, 30), e.y - rnd(60, 160), rnd(-40, 40), rnd(-20, 40), 'bit', rnd(3, 5), rnd(0.8, 1.4), '110,160,70'); } }
      else if (e.type === 'bury') { sfx.thud(); mudPuff(e.x, M.FLOOR + 4, 28, eraMud()); sparkle(e.x, e.y); floatText(T('+1 化石', '+1 fossil'), e.x, e.y - 60); if (!reduce) shake = Math.max(shake, 0.15); bg.buriedOnce = true; }
      else if (e.type === 'rot') { sfx.blorp(); for (let i = 0; i < 22; i++) puff(e.x + rnd(-20, 20), e.y + rnd(-10, 10) - liftR(e), rnd(-20, 20), rnd(-50, -10), 'bubble', rnd(2, 5), rnd(0.8, 1.6)); floatText(T('爛掉了…', 'Rotted…'), e.x, e.y - 50); heartHit(); }
      else if (e.type === 'eaten') { sfx.chomp(); for (let i = 0; i < 16; i++) puff(e.x + rnd(-10, 10), e.y + rnd(-8, 8), rnd(-90, 90), rnd(-90, 20), 'bit', rnd(2, 4), rnd(0.6, 1.1)); floatText(T('被吃掉了！', 'Eaten!'), e.x, e.y - 50); heartHit(); }
      else if (e.type === 'old') { sfx.clunk(); bg.oldFlash = { era: e.era, t: 1 }; floatText(T('埋錯層！', 'Wrong layer!'), e.x, M.FLOOR - 70); heartHit(); note('old', 3); }
      else if (e.type === 'scav') { sfx.warn(); note('scav', 2.6); }
      else if (e.type === 'extinct') { boom(1); bg.extinctT = 0; bg.flash = 1; bg.flashCol = '255,90,40'; if (!reduce) shake = 0.8; setRoar(0.35, 120); note('extinct', 4.5); }
      else if (e.type === 'cover') { burst('lowpass', 500, 80, 2.2, 0.5); bg.coverT = 0.001; stopRoar(); note('cover', 3); }
      else if (e.type === 'page') { ding(); note('page', 4); }
      else if (e.type === 'clear') finish('clear');
      else if (e.type === 'fail') finish('fail');
    }
  }
  const liftR = (e) => (M.SPECIES[e.sp] && M.hasLand(lvNow()) && e.x > M.SHORE ? M.SPECIES[e.sp].r * LAND_LIFT * BS : 0);
  function heartHit() { bg.flash = 0.7; bg.flashCol = '255,80,60'; if (!reduce) shake = Math.max(shake, 0.3); try { if (!reduce && navigator.vibrate) navigator.vibrate(90); } catch { /* 沒關係 */ } }
  function finish(r) {
    const s = bg.s; bg.endT = 0; bg.drag = null; bg.hand = null; canvas?.classList.remove('dragging'); stopRoar();
    if (r === 'clear') {
      bg.stage = 'clear';
      if (!bg.demo) {
        if (!cleared.includes(bg.lv)) { cleared.push(bg.lv); save('kidsci-fossilbury-levels', cleared); }
        best[bg.lv] = Math.max(best[bg.lv] || 0, s.hearts); save('kidsci-fossilbury-stars', best);
        for (const pg of lvNow().pages) book[pg.era] = s.buried.filter((b) => b.era === pg.era).slice(0, 10).map((b) => ({ sp: b.sp, x: Math.round(b.x) }));
        save('kidsci-fossilbury-book', book);
        unlock(LEVEL_CARD[bg.lv]);
      }
      setTimeout(() => { if (bg.stage === 'clear') { ding(); setTimeout(() => ding(), 240); boom(0.25); confetti(0, M.FLOOR - 60); } }, reduce ? 0 : 1300);
    } else {
      bg.stage = 'fail'; bg.fails++;
      if (!bg.demo) { hints[bg.lv] = true; unlock('rot'); }
      boom(0.3); bg.flash = 1; bg.flashCol = '255,60,50';
    }
    renderPanel();
  }
  function stepBury(dt) {
    stepParts(dt);
    bg.noteT = Math.max(0, bg.noteT - dt); bg.flash = Math.max(0, bg.flash - dt * 1.6);
    if (bg.oldFlash) { bg.oldFlash.t -= dt; if (bg.oldFlash.t <= 0) bg.oldFlash = null; }
    if (bg.extinctT >= 0) bg.extinctT += dt;
    if (bg.coverT > 0) bg.coverT += dt;
    const s = bg.s;
    if (bg.stage === 'play') {
      bg.acc += dt * bg.speed;
      while (bg.acc >= DT && bg.stage === 'play') {
        bg.acc -= DT;
        const was = s.gap > 0;
        handle(M.step(s, DT));
        if (was && s.gap <= 0) bg.coverT = 0;
        if (bg.demo || bg.auto) stepHand(DT);
      }
      // 漂下來的泥沙雨（越往下越多）
      if (Math.random() < dt * 14) { const lv = lvNow(), x = M.hasLand(lv) ? rnd(-340, M.SHORE) : rnd(-340, 340); puff(x, M.FLOOR - rnd(10, 60), rnd(-6, 6), rnd(12, 22), 'dust', rnd(1, 2.2), rnd(1.5, 3), eraMudRgb()); }
      if (s.extinct && s.page === 0 && Math.random() < dt * 30) puff(rnd(-360, 360), -250, rnd(-10, 10), rnd(20, 50), 'ash', rnd(1.5, 3.5), rnd(4, 8));
      // 讓活著的生物被戳到時會躲一下
      if (s.gap > 0 && Math.random() < dt * 40) puff(rnd(-360, 360), rnd(-200, 40), rnd(-10, 10), rnd(30, 70), 'dust', rnd(2, 4), rnd(1, 2), eraMudRgb());
    } else bg.endT += dt;
    updateBury();
  }
  /** 隊長示範：一隻手移到最急的屍體、抓住、拖進新泥巴、放開。 */
  function stepHand(dt) {
    const s = bg.s;
    if (!bg.hand) {
      bg.handWait -= dt; if (bg.handWait > 0 || s.gap > 0) return;
      const p = M.autoPick(s); if (!p) return;
      const b = s.bodies.find((q) => q.id === p.id);
      bg.hand = { id: p.id, ph: 0, t: 0, x0: bg.handX ?? 0, y0: bg.handY ?? -120, bx: b.x, by: b.y - liftOf(b), tx: p.x, ty: p.y };
    }
    const h = bg.hand, b = s.bodies.find((q) => q.id === h.id);
    if (!b || b.state !== 'dead') { bg.hand = null; return; }
    h.t += dt;
    if (h.ph === 0) {
      const k = Math.min(1, h.t / 0.35); h.bx = b.x; h.by = b.y - liftOf(b);
      bg.handX = mix(h.x0, h.bx, ease(k)); bg.handY = mix(h.y0, h.by, ease(k));
      if (k >= 1) { if (M.grab(s, h.id) === 'ok') { h.ph = 1; h.t = 0; h.sx = b.x; h.sy = b.y; pop(700, 0.06); } else bg.hand = null; }
    } else {
      const k = Math.min(1, h.t / 0.55);
      const x = mix(h.sx, h.tx, ease(k)), y = mix(h.sy, h.ty, ease(k));
      M.move(s, h.id, x, y); bg.handX = x; bg.handY = y;
      if (k >= 1) { const r = M.drop(s, h.id, h.tx, h.ty); handle(r.ev); bg.hand = null; bg.handWait = 0.25; }
    }
  }
  // 年代的顏色
  const eraCol = (e) => (M.ERAS[e] ? M.ERAS[e].col : '#3b342e');
  const eraMud = () => { const [r, g, b] = rgb(eraCol(M.eraNow(bg.s))); return `${Math.min(255, r + 30)},${Math.min(255, g + 26)},${Math.min(255, b + 20)}`; };
  const eraMudRgb = () => { const [r, g, b] = rgb(eraCol(M.eraNow(bg.s))); return `${Math.min(255, r + 50)},${Math.min(255, g + 44)},${Math.min(255, b + 36)}`; };
  const FOSSIL_ON = { edia: [236, 226, 200], camb: [232, 226, 214], ordo: [70, 60, 46], carb: [226, 214, 186], perm: [250, 230, 200], tri: [92, 54, 30], base: [200, 190, 170] };
  /** 地底：最上面那層正在堆的泥、更下面的舊岩層（裡面有之前埋的化石）。 */
  function drawGround(s) {
    const lv = lvNow(), h = M.bandH(s), bot = M.FLOOR + h, land = M.hasLand(lv), era = M.eraNow(s);
    const list = M.oldLayers(s);
    let y = bot;
    list.forEach((e, k) => {
      const hgt = e === 'base' ? 400 : M.OLD_H, c = eraCol(e);
      ctx.fillStyle = shade(c, 0.82 - k * 0.04); ctx.fillRect(-2000, y, 4000, hgt);
      ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-2000, y, 4000, 1.5);
      ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(-400, y + 6 + i * 7); for (let x = -400; x <= 400; x += 40) ctx.lineTo(x, y + 6 + i * 7 + Math.sin(x * 0.03 + k) * 1.5); ctx.stroke(); }
      if (bg.oldFlash && (bg.oldFlash.era === e)) { ctx.fillStyle = `rgba(255,70,50,${0.45 * bg.oldFlash.t})`; ctx.fillRect(-2000, y, 4000, Math.min(hgt, M.OLD_H)); }
      if (bg.hover && bg.hover.zone === 'old' && bg.hover.era === e) { ctx.fillStyle = 'rgba(255,80,60,.35)'; ctx.fillRect(-2000, y, 4000, Math.min(hgt, M.OLD_H)); }
      // 之前埋的化石（小小的，石頭色）
      if (e !== 'base') {
        const fos = (s.done.includes(e) ? s.buried.filter((b) => b.era === e) : book[e] || []);
        for (const f of fos) drawSp(f.sp, f.x, y + M.OLD_H / 2, { scale: 0.3, alive: false, flip: false, fossil: FOSSIL_ON[e] || FOSSIL_ON.base, rot: f.sp === 'lepido' ? 0 : 0.2 });
        if (cam.s * M.OLD_H > 9) label(L(ERA[e].name), -336, y + M.OLD_H / 2, { size: Math.min(11, cam.s * M.OLD_H * 0.78), color: 'rgba(255,240,220,.8)', align: 'left', weight: 600 });
      } else if (!narrow && cam.s * 30 > 9 && y + 14 < 228) label(L(ERA.base.name), -336, y + 14, { size: narrow ? 10 : 11, color: 'rgba(255,240,220,.6)', align: 'left', weight: 600 });
      y += hgt;
    });
    // 正在堆的那一層
    const c = eraCol(era), x1 = land ? M.SHORE + 4 : 2000;
    const g = ctx.createLinearGradient(0, M.FLOOR, 0, bot);
    g.addColorStop(0, mixHex(c, '#c9a070', 0.55)); g.addColorStop(1, mixHex(c, '#8a6440', 0.5));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-2000, bot); ctx.lineTo(-2000, M.FLOOR);
    for (let x = -400; x <= x1; x += 20) ctx.lineTo(Math.min(x, x1), M.FLOOR + Math.sin(x * 0.05 + time * 0.6) * 1.6);
    ctx.lineTo(x1, bot); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 70; i++) { const px = ((i * 97) % 760) - 380, py = M.FLOOR + 5 + ((i * 37) % Math.max(4, h - 8)); ctx.fillStyle = i % 3 ? 'rgba(60,40,20,.25)' : 'rgba(255,240,210,.3)'; if (px < x1) ctx.fillRect(px, py, 2.4, 2); }
    ctx.strokeStyle = 'rgba(70,46,24,.55)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -400; x <= x1; x += 20) ctx.lineTo(Math.min(x, x1), M.FLOOR + Math.sin(x * 0.05 + time * 0.6) * 1.6); ctx.stroke();
    // 埋進去的生物（慢慢變成石頭色）
    for (const b of s.bodies) if (b.state === 'buried' && b.era === era) drawSp(b.sp, b.x, b.y, { scale: b.sp === 'lepido' ? 0.7 : 0.8, alive: false, flip: false, fossil: FOSSIL_ON[era], fmix: bg.stage === 'clear' ? clamp(bg.endT / 1.4, 0.35, 1) : 0.35, alpha: 0.95 });
    // 提示：拖的時候，這一層會發亮
    const showHint = bg.drag || bg.hand || hints[bg.lv] || bg.lv === 0 || bg.keySel;
    const hov = bg.hover && bg.hover.zone === 'band';
    if (bg.stage === 'play' && showHint) {
      const a = hov ? 0.9 : 0.45 + 0.3 * Math.sin(time * 5);
      ctx.setLineDash([9, 6]); ctx.strokeStyle = hov ? `rgba(110,255,150,${a})` : `rgba(255,200,90,${a})`; ctx.lineWidth = hov ? 4 : 2.6;
      ctx.strokeRect(-336, M.FLOOR + 1, Math.min(x1, 336) + 336, h - 2); ctx.setLineDash([]);
      if (hov) { ctx.fillStyle = 'rgba(110,255,150,.16)'; ctx.fillRect(-336, M.FLOOR, Math.min(x1, 336) + 336, h); }
    }
    label(T('✨ 現在的泥', '✨ Fresh mud'), -336, M.FLOOR + h / 2, { size: narrow ? 11 : 12.5, color: '#fff3c4', align: 'left' });
  }
  function drawLand(s) {
    const lv = lvNow(), h = M.bandH(s), bot = M.FLOOR + h, era = M.eraNow(s);
    const top = M.LAND_Y, sh = M.SHORE;
    const soil = era === 'carb' ? '#5d4a34' : era === 'tri' ? '#a8683c' : '#9a5a36';
    ctx.fillStyle = soil; ctx.beginPath(); ctx.moveTo(sh, bot); ctx.lineTo(sh, M.FLOOR); ctx.quadraticCurveTo(sh + 10, top + 8, sh + 34, top); ctx.lineTo(2000, top); ctx.lineTo(2000, bot); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 30; i++) ctx.fillRect(sh + 30 + ((i * 53) % 320), top + 10 + ((i * 29) % Math.max(8, bot - top - 16)), 3, 2);
    ctx.fillStyle = era === 'carb' ? '#4f8a3a' : era === 'tri' ? '#8a9a3a' : '#7a8a3a';
    ctx.beginPath(); ctx.moveTo(sh + 20, top + 4); ctx.quadraticCurveTo(sh + 30, top - 3, sh + 40, top - 2); ctx.lineTo(2000, top - 2); ctx.lineTo(2000, top + 5); ctx.lineTo(sh + 34, top + 5); ctx.closePath(); ctx.fill();
    if (bg.hover && bg.hover.zone === 'land') { ctx.fillStyle = 'rgba(255,190,80,.25)'; ctx.fillRect(sh, top - 4, 400, bot - top + 4); }
    if (bg.lv === 3 || bg.hover?.zone === 'land') label(T('☀️ 乾地：沒有泥沙會蓋住', '☀️ Dry land: no mud here'), sh + 150, top + (bot - top) / 2 + 4, { size: narrow ? 10.5 : 12, color: '#ffe3b8' });
  }
  function drawBackdrop(s) {
    const lv = lvNow(), era = M.eraNow(s), set = lv.setting, wTop = M.WATER[set];
    const ext = s.extinct && s.page === 0 ? clamp(bg.extinctT / 1.5, 0, 1) : 0;
    screen();
    let g = ctx.createLinearGradient(0, 0, 0, ch);
    if (set === 'sea') { g.addColorStop(0, '#bfe6f2'); g.addColorStop(0.12, '#bfe6f2'); }
    else if (era === 'carb') { g.addColorStop(0, '#9fc8a8'); g.addColorStop(0.5, '#dfe8bf'); }
    else if (era === 'tri') { g.addColorStop(0, '#f3b770'); g.addColorStop(0.5, '#f8dca0'); }
    else { g.addColorStop(0, mixHex('#e9a868', '#4a140c', ext)); g.addColorStop(0.5, mixHex('#f6d39a', '#a2381c', ext)); }
    g.addColorStop(1, '#0c2236');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 遠方：石炭紀的鱗木森林、二疊紀和三疊紀的火山
    if (era === 'carb') { for (let i = 0; i < 9; i++) { const x = -330 + i * 80 + (i % 2) * 20; ctx.save(); ctx.translate(x, M.LAND_Y + 4); ctx.scale(0.55, 0.55); paint.alpha = 0.35; DRAW.lepido(time + i, true, 120 + (i % 3) * 40); paint.alpha = 1; ctx.restore(); } }
    if (set === 'shore') {
      const vx = 250, vy = M.LAND_Y;
      ctx.fillStyle = ext ? mixHex('#7a5a4a', '#3a1a14', ext) : 'rgba(120,90,74,.55)'; ctx.beginPath(); ctx.moveTo(vx - 130, vy); ctx.lineTo(vx - 26, vy - 110); ctx.lineTo(vx + 20, vy - 110); ctx.lineTo(vx + 140, vy); ctx.fill();
      if (ext) {
        for (let i = 0; i < 3; i++) { ctx.fillStyle = `rgba(255,${120 + i * 40},40,${0.7 * ext})`; ctx.beginPath(); ctx.ellipse(vx - 3, vy - 116 - i * 6, 22 - i * 5, 8, 0, 0, 7); ctx.fill(); }
        ctx.fillStyle = `rgba(50,36,34,${0.55 * ext})`; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(vx - 3 + Math.sin(time * 0.7 + i) * 30, vy - 140 - i * 26 - (time * 12) % 26, 20 + i * 6, 0, 7); ctx.fill(); }
        ctx.strokeStyle = `rgba(255,120,40,${0.8 * ext})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(vx - 6, vy - 108); ctx.quadraticCurveTo(vx - 30, vy - 60, vx - 50, vy); ctx.stroke();
      }
      if (era === 'tri') for (const [x, k] of [[150, 1], [310, 0.8], [-10, 0.7]]) { if (x > M.SHORE) { ctx.fillStyle = 'rgba(60,90,40,.55)'; ctx.beginPath(); ctx.moveTo(x, M.LAND_Y - 90 * k); ctx.lineTo(x - 18 * k, M.LAND_Y); ctx.lineTo(x + 18 * k, M.LAND_Y); ctx.fill(); } }
    }
    // 水
    const wx1 = set === 'sea' ? 2000 : M.SHORE + 30;
    g = ctx.createLinearGradient(0, wTop, 0, M.FLOOR);
    const wc = set === 'sea' ? (era === 'edia' ? ['#3f9a9a', '#123a40'] : era === 'camb' ? ['#2f8fbf', '#0d3048'] : ['#2aa0a8', '#0b3a44']) : era === 'carb' ? ['#4b7a5a', '#1d3226'] : ext ? ['#7a4a3a', '#2a1410'] : ['#3c8fb0', '#123447'];
    g.addColorStop(0, wc[0]); g.addColorStop(1, wc[1]);
    ctx.fillStyle = g; ctx.fillRect(-2000, wTop, wx1 + 2000, M.FLOOR - wTop + 2);
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -400; x <= Math.min(400, wx1); x += 12) ctx.lineTo(x, wTop + Math.sin(x * 0.05 + time * 2) * 2); ctx.stroke();
    // 光束、海雪
    if (set === 'sea') { ctx.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 5; i++) { const x = -300 + i * 150 + Math.sin(time * 0.3 + i) * 20; ctx.beginPath(); ctx.moveTo(x, wTop); ctx.lineTo(x + 40, wTop); ctx.lineTo(x - 30, M.FLOOR); ctx.lineTo(x - 90, M.FLOOR); ctx.fill(); } }
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    for (const p of SNOW) { const y = wTop + ((p.y - wTop + time * p.v) % (M.FLOOR - wTop) + (M.FLOOR - wTop)) % (M.FLOOR - wTop); if (p.x < wx1) { ctx.beginPath(); ctx.arc(p.x + Math.sin(time + p.r * 3) * 4, y, p.r, 0, 7); ctx.fill(); } }
    // 海底的小裝飾
    if (era === 'edia') { strom(-260, M.FLOOR + 2, 26, 22); strom(-220, M.FLOOR + 2, 16, 14); strom(90, M.FLOOR + 2, 22, 18); strom(290, M.FLOOR + 2, 18, 16); if (cam.s > 0.45) label(T('疊層石', 'stromatolites'), -250, M.FLOOR - 32, { size: 11, color: 'rgba(230,255,220,.75)' }); }
    if (era === 'camb' || era === 'ordo') { ctx.strokeStyle = era === 'camb' ? 'rgba(120,200,140,.7)' : 'rgba(220,150,190,.6)'; ctx.lineWidth = 3; for (const x of [-290, -120, 60, 250]) { ctx.beginPath(); ctx.moveTo(x, M.FLOOR); for (let k = 1; k < 6; k++) ctx.lineTo(x + Math.sin(time * 1.5 + k + x) * 5, M.FLOOR - k * 12); ctx.stroke(); } }
  }
  function mixHex(a, b, t) { const A = rgb(a), B = rgb(b); return `rgb(${mix(A[0], B[0], t) | 0},${mix(A[1], B[1], t) | 0},${mix(A[2], B[2], t) | 0})`; }
  function drawBody(b) {
    const s = bg.s, sp = M.SPECIES[b.sp], alive = b.state === 'alive', land = M.onLand(s, b);
    if (alive && b.sp === 'lepido') { ctx.save(); ctx.translate(b.x, land ? M.LAND_Y : M.FLOOR); ctx.scale(0.9, 0.9); DRAW.lepido(time + b.ph, true, land ? 100 : 210); ctx.restore(); return; }
    const lift = liftOf(b), y = b.y - lift, f = alive ? 0 : M.rotFrac(b);
    const dir = alive ? (Math.cos(s.t * 0.9 + b.ph) >= 0 || sp.swim === 'tree' ? 1 : -1) * (b.sp === 'dick' || b.sp === 'trilo' ? 1 : 1) : (b.id % 2 ? 1 : -1);
    const scale = BS * (alive ? 1 : 1 - Math.max(0, f - 0.6) * 0.35);
    const held = b.held || (bg.hand && bg.hand.id === b.id && bg.hand.ph === 1);
    if (held) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(b.x, Math.min(M.FLOOR - 2, y + 40), b.r * 0.8, 6, 0, 0, 7); ctx.fill(); }
    const rot = !alive && (b.sp === 'dick' || b.sp === 'trilo' || b.sp === 'marrella' || b.sp === 'mega') ? (b.id % 3 - 1) * 0.35 : 0;
    drawSp(b.sp, b.x, y, { dir, alive, fade: alive ? 0 : 0.3 + 0.5 * f, scale: held ? scale * 1.08 : scale, rot });
    if (alive) return;
    // 爛掉的圈圈：綠 → 黃 → 紅；上面寫「軟／殼／骨／木」
    const R = Math.max(b.r * 0.9 * BS, 24) + 8, left = 1 - f;
    const cc = f < 0.5 ? '120,230,120' : f < 0.75 ? '255,200,70' : '255,80,60';
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.arc(b.x, y, R, 0, 7); ctx.stroke();
    ctx.strokeStyle = `rgba(${cc},${f > 0.75 ? 0.6 + 0.4 * Math.sin(time * 14) : 0.95})`; ctx.beginPath(); ctx.arc(b.x, y, R, -Math.PI / 2, -Math.PI / 2 + left * Math.PI * 2); ctx.stroke();
    const k = KIND[sp.kind];
    ctx.fillStyle = sp.kind === 'soft' ? '#ff9ec4' : sp.kind === 'shell' ? '#ffd27a' : sp.kind === 'bone' ? '#f3ead8' : '#c9b48a';
    const tx = b.x, ty = y - R - 9;
    ctx.beginPath(); ctx.roundRect(tx - 15, ty - 9, 30, 18, 9); ctx.fill();
    label(L(k), tx, ty, { size: narrow ? 10.5 : 11.5, color: '#2a1a10', outline: 'rgba(255,255,255,.0)' });
    // 臭味和蒼蠅
    if (f > 0.45 && !reduce) { ctx.strokeStyle = `rgba(150,210,90,${(f - 0.45) * 1.4})`; ctx.lineWidth = 2; for (let i = -1; i <= 1; i++) { ctx.beginPath(); for (let k2 = 0; k2 < 6; k2++) ctx.lineTo(b.x + i * 12 + Math.sin(time * 6 + k2 + i) * 3, y - 14 - k2 * 5 - (time * 20) % 6); ctx.stroke(); } }
    if (land && f > 0.2) { ctx.fillStyle = '#1d1a16'; for (let i = 0; i < 3; i++) { const a = time * (3 + i) + i * 2; ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * (18 + i * 6), y - 18 + Math.sin(a * 1.3) * 10, 1.8, 0, 7); ctx.fill(); } }
    if (bg.keySel === b.id) { ctx.setLineDash([5, 4]); ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(b.x, y, R + 7, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  }
  function drawBury() {
    const s = bg.s, lv = lvNow();
    drawBackdrop(s);
    drawGround(s);
    if (M.hasLand(lv)) drawLand(s);
    // 清道夫在後面一點
    for (const c of s.scav) drawSp(c.sp, c.x, c.y, { scale: 1.15, dir: c.dir, chew: c.eat > 0 ? Math.abs(Math.sin(time * 18)) : 0.3 });
    for (const b of s.bodies) if ((b.state === 'alive' || b.state === 'dead') && !b.held) drawBody(b);
    for (const b of s.bodies) if (b.state === 'dead' && b.held) drawBody(b);
    drawParts();
    // 教學：第一關還沒埋過的時候，畫一隻手往下指
    const first = s.bodies.find((b) => b.state === 'dead' && !b.held);
    if (bg.stage === 'play' && first && !bg.buriedOnce && !bg.drag && !bg.demo && bg.lv === 0) {
      const k = (time * 0.8) % 1, y0 = first.y, y1 = M.FLOOR + M.bandH(s) / 2;
      ctx.strokeStyle = 'rgba(255,220,120,.85)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 2.5; line(first.x + 30, y0, first.x + 30, y1); ctx.setLineDash([]);
      label('👆', first.x + 34, mix(y0, y1, ease(k)), { size: 30 });
      label(T('拖下來！', 'Drag down!'), first.x + 30, y0 - 46, { size: narrow ? 13 : 15, color: '#fff3c4' });
    }
    if ((bg.demo || bg.auto) && bg.handX !== undefined && bg.stage === 'play') label('👆', bg.handX + 10, bg.handY + 18, { size: 32 });
    // 換頁：新的泥沙蓋上來
    if (s.gap > 0) {
      const k = clamp(1 - s.gap / M.PAGE_GAP, 0, 1);
      ctx.fillStyle = `rgba(30,20,14,${0.5 * Math.sin(k * Math.PI)})`; ctx.fillRect(-2000, -2000, 4000, 4000);
      label(T('📖 時間一直流……新的泥沙把這一頁蓋起來了', '📖 Time flows… fresh mud covers this page'), 0, -60, { size: narrow ? 13 : 17, color: '#fff3d6' });
    }
    // 過關：幾百萬年後……
    if (bg.stage === 'clear' && bg.endT < 2.2) { const a = Math.sin(clamp(bg.endT / 2.2, 0, 1) * Math.PI); label(T('⏳ 幾百萬年後……泥巴變成了岩石', '⏳ Millions of years later… the mud turns to rock'), 0, -80, { size: narrow ? 13 : 17, color: `rgba(255,243,214,${a})` }); }
    if (bg.flash > 0) { screen(); ctx.fillStyle = `rgba(${bg.flashCol},${0.35 * Math.min(1, bg.flash)})`; ctx.fillRect(0, 0, cw, ch); world(); }
    hud(s);
  }
  function hud(s) {
    const era = M.eraNow(s);
    label(`${T(`第 ${bg.lv + 1} 關：`, `Level ${bg.lv + 1}: `)}${L(ERA[era].name)}`, 0, wy(20), { size: narrow ? 14 : 16 });
    label(L(ERA[era].ago), 0, wy(41), { size: narrow ? 11 : 12.5, color: '#ffe7b8' });
    const hearts = '❤️'.repeat(s.hearts) + '🤍'.repeat(M.HEARTS - s.hearts);
    label(hearts, wx(10), wy(narrow ? 66 : 20), { size: narrow ? 13 : 16, align: 'left' });
    label(`🦴 ${s.buried.length}`, wx(10), wy(narrow ? 88 : 44), { size: narrow ? 14 : 16, color: '#fff3c4', align: 'left' });
    if (bg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「⏳ 開始」，時間開始流動！', 'Press “⏳ Start” and time begins to flow!'), 0, narrow ? -40 : -120, { size: narrow ? 14 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (bg.demo && bg.stage === 'play') label(T('👀 隊長示範中', '👀 Captain’s demo'), 0, wy(narrow ? 110 : 112), { size: 13, color: '#bff4ff' });
  }

  // ---------- 玩法二：翻開地層書 ----------
  const CL = { top: -180, h: 70, cell: 20, x0: -340, cols: 34, rows: 21 };
  const layerTop = (i) => 240 - (i + 1) * CL.h;
  const CLIFF_SP = { dick: { s: 1, w: 60, h: 44 }, trilo: { s: 1.1, w: 58, h: 46 }, sacab: { s: 1, w: 90, h: 34 }, mega: { s: 0.85, w: 78, h: 56 }, lepido: { s: 1, w: 124, h: 28 }, dimet: { s: 0.72, w: 88, h: 52 }, dino: { s: 0.8, w: 88, h: 48 } };
  const cl = { stage: 'dig', dust: null, found: [], q: 0, picked: null, wrong: null, layerPick: null, dinoT: -1, idle: 0, brush: false, last: null, scrT: 0, newFind: null, glintT: 0 };
  function resetCliff() {
    cl.dust = new Float32Array(CL.cols * CL.rows).fill(1);
    Object.assign(cl, { stage: 'dig', found: [], q: 0, picked: null, wrong: null, layerPick: null, dinoT: -1, idle: 0, newFind: null });
  }
  resetCliff();
  const fosPos = (f) => ({ x: f.x, y: layerTop(f.layer) + CL.h / 2 });
  function cellsOf(f) {
    const p = fosPos(f), b = CLIFF_SP[f.sp], out = [];
    for (let r = 0; r < CL.rows; r++) for (let c = 0; c < CL.cols; c++) {
      const cx = CL.x0 + (c + 0.5) * CL.cell, cy = CL.top + (r + 0.5) * CL.cell;
      if (Math.abs(cx - p.x) < b.w / 2 && Math.abs(cy - p.y) < b.h / 2) out.push(r * CL.cols + c);
    }
    return out;
  }
  const CELLS = M.DIG.map(cellsOf);
  const cleanFrac = (i) => { const cs = CELLS[i]; let s = 0; for (const k of cs) s += 1 - cl.dust[k]; return cs.length ? s / cs.length : 0; };
  function brushAt(x, y, power = 0.5) {
    let any = false;
    for (let r = 0; r < CL.rows; r++) for (let c = 0; c < CL.cols; c++) {
      const k = r * CL.cols + c; if (cl.dust[k] <= 0) continue;
      const cx = CL.x0 + (c + 0.5) * CL.cell, cy = CL.top + (r + 0.5) * CL.cell;
      if (Math.hypot(cx - x, cy - y) < 30) { cl.dust[k] = Math.max(0, cl.dust[k] - power); any = true; if (Math.random() < 0.3) puff(cx, cy, rnd(-40, 40), rnd(-60, -10), 'dust', rnd(1.5, 3), rnd(0.4, 0.9), '230,214,186'); }
    }
    if (any) { cl.idle = 0; cl.scrT -= 1; if (cl.scrT <= 0) { sfx.scrape(); cl.scrT = 4; } }
    checkFinds();
  }
  function checkFinds() {
    M.DIG.forEach((f, i) => {
      if (cl.found.includes(i) || cleanFrac(i) < M.REVEAL) return;
      cl.found.push(i); for (const k of CELLS[i]) cl.dust[k] = 0;
      const p = fosPos(f); sparkle(p.x, p.y, 24); ding(); floatText(`${SP[f.sp].ico} ${L(SP[f.sp].name)}`, p.x, p.y - 40);
      cl.newFind = i;
      if (cl.found.length >= M.DIG.length && cl.stage === 'dig') { cl.stage = 'quiz'; cliffDone.dug = true; save('kidsci-fossilbury-cliff', cliffDone); setTimeout(() => ding(), 300); }
      renderPanel();
    });
  }
  /** 鍵盤或提示按鈕：自動把下一個還沒挖到的化石刷乾淨一點。 */
  function brushHelp() {
    const i = M.DIG.findIndex((_, k) => !cl.found.includes(k)); if (i < 0) return;
    const p = fosPos(M.DIG[i]); ac();
    for (let k = 0; k < 3; k++) brushAt(p.x + rnd(-24, 24), p.y + rnd(-12, 12), 0.45);
  }
  function answerOlder(sp) {
    if (cl.stage !== 'quiz') return;
    const Q = M.OLDER_Q[cl.q]; if (!Q.includes(sp) || cl.picked === M.older(...Q)) return;
    ac(); cl.picked = sp;
    if (sp === M.older(...Q)) { ding(); cl.wrong = null; const f = M.DIG.find((d) => d.sp === sp), p = fosPos(f); sparkle(p.x, p.y, 20); }
    else { cl.wrong = sp; tone('sine', 300, 180, 0.3, 0.14); }
    renderPanel();
  }
  function nextQ() {
    if (cl.stage !== 'quiz' || cl.picked !== M.older(...M.OLDER_Q[cl.q])) return;
    cl.q++; cl.picked = null; cl.wrong = null;
    if (cl.q >= M.OLDER_Q.length) { cl.stage = 'dino'; cliffDone.quiz = true; save('kidsci-fossilbury-cliff', cliffDone); }
    pop(600, 0.08); renderPanel();
  }
  function pickLayer(i) {
    if (cl.stage !== 'dino' || !M.CLIFF[i]) return;
    ac(); cl.layerPick = i;
    if (i === M.DINO_LAYER) {
      cl.stage = 'done'; cl.dinoT = 0; cliffDone.dino = true; save('kidsci-fossilbury-cliff', cliffDone);
      const y = layerTop(i) + CL.h / 2; sparkle(0, y, 30); confetti(0, y); ding(); setTimeout(() => ding(), 240); boom(0.25);
      bg.fresh = null; unlock('steno');
    } else tone('sine', 300, 180, 0.3, 0.14);
    renderPanel();
  }
  function stepCliff(dt) {
    stepParts(dt);
    cl.idle += dt; cl.glintT -= dt;
    if (cl.dinoT >= 0) cl.dinoT += dt;
    if (cl.stage === 'dig' && cl.idle > 4 && cl.glintT <= 0) {
      cl.glintT = 1.2;
      M.DIG.forEach((f, i) => { if (!cl.found.includes(i)) { const p = fosPos(f); puff(p.x + rnd(-20, 20), p.y + rnd(-10, 10), 0, -6, 'spark', rnd(2, 3.5), 0.7); } });
    }
    updateCliff();
  }
  const CLIFF_FOS = [234, 222, 196];
  function drawCliff() {
    sky2();
    // 地面上的草
    ctx.fillStyle = '#6aa04a'; ctx.fillRect(-2000, CL.top - 22, 4000, 24);
    ctx.fillStyle = '#4f8a3a'; for (let x = -400; x < 400; x += 14) { ctx.beginPath(); ctx.moveTo(x, CL.top - 20); ctx.lineTo(x + 5, CL.top - 32 - (x % 3) * 2); ctx.lineTo(x + 9, CL.top - 20); ctx.fill(); }
    // 挖開的岩層（暗一點），裡面的化石
    M.CLIFF.forEach((e, i) => {
      const y = layerTop(i);
      ctx.fillStyle = shade(eraCol(e), 0.62); ctx.fillRect(-2000, y, 4000, CL.h);
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(-2000, y, 4000, 2);
    });
    ctx.fillStyle = shade('#3b342e', 0.8); ctx.fillRect(-2000, 240, 4000, 300);
    M.DIG.forEach((f, i) => { const p = fosPos(f), b = CLIFF_SP[f.sp]; drawSp(f.sp, p.x, p.y, { scale: b.s, alive: false, flip: false, fossil: CLIFF_FOS, rot: f.sp === 'mega' ? -0.15 : 0 }); void i; });
    if (cl.dinoT >= 0) { const y = layerTop(M.DINO_LAYER) + CL.h / 2, k = clamp(cl.dinoT / 0.6, 0, 1); drawSp('dino', 0, y, { scale: 0.8 * (0.5 + 0.5 * ease(k)), alive: false, flip: false, fossil: CLIFF_FOS, alpha: k }); }
    // 還沒刷掉的灰塵：岩壁的顏色、有紋路
    for (let r = 0; r < CL.rows; r++) {
      const cy = CL.top + r * CL.cell, li = clamp(Math.floor((240 - cy - 0.01) / CL.h), 0, 5), base = rgb(eraCol(M.CLIFF[li]));
      for (let c = 0; c < CL.cols; c++) {
        const d = cl.dust[r * CL.cols + c]; if (d <= 0) continue;
        const cx = CL.x0 + c * CL.cell, n = ((r * 31 + c * 17) % 7) / 7, k = 1.1 + n * 0.025;
        ctx.fillStyle = `rgba(${Math.min(255, base[0] * k) | 0},${Math.min(255, base[1] * k) | 0},${Math.min(255, base[2] * k) | 0},${d})`;
        ctx.fillRect(cx - 0.5, cy - 0.5, CL.cell + 1, CL.cell + 1);
        if (d > 0.5 && (r * 7 + c * 3) % 5 === 0) { ctx.fillStyle = `rgba(0,0,0,${0.12 * d})`; ctx.fillRect(cx + 4 + n * 8, cy + 6, 3, 2); }
      }
    }
    // 層和層之間的線、層的名字
    M.CLIFF.forEach((e, i) => {
      const y = layerTop(i);
      ctx.strokeStyle = 'rgba(30,20,10,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-400, y + CL.h); for (let x = -400; x <= 400; x += 40) ctx.lineTo(x, y + CL.h + Math.sin(x * 0.04 + i) * 2); ctx.stroke();
      const known = M.DIG.some((f, k) => f.layer === i && cl.found.includes(k)) || (i === M.DINO_LAYER && cl.dinoT >= 0);
      const pickHi = cl.stage === 'dino' && cl.layerPick === i && i !== M.DINO_LAYER;
      if (pickHi) { ctx.fillStyle = 'rgba(255,80,60,.25)'; ctx.fillRect(-2000, y, 4000, CL.h); }
      if (cl.stage === 'dino' && bg.hoverLayer === i) { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(-2000, y, 4000, CL.h); }
      label(known ? L(ERA[e].name) : '？', -334, y + 14, { size: narrow ? 11 : 12.5, color: known ? '#fff3d6' : 'rgba(255,255,255,.6)', align: 'left' });
    });
    // 時間箭頭：越下面越老
    ctx.strokeStyle = 'rgba(255,240,210,.8)'; ctx.lineWidth = 3; line(322, CL.top + 20, 322, 220); ctx.beginPath(); ctx.moveTo(314, 206); ctx.lineTo(322, 222); ctx.lineTo(330, 206); ctx.stroke();
    label(T('新', 'new'), 322, CL.top + 8, { size: 12, color: '#fff3d6' }); label(T('老', 'old'), 322, 234, { size: 12, color: '#fff3d6' });
    // 問題：兩個化石發亮
    if (cl.stage === 'quiz') {
      const Q = M.OLDER_Q[cl.q];
      Q.forEach((sp) => { const f = M.DIG.find((d) => d.sp === sp), p = fosPos(f), b = CLIFF_SP[sp]; const ok = cl.picked === sp && sp === M.older(...Q), bad = cl.wrong === sp; ctx.strokeStyle = ok ? '#6dff9c' : bad ? '#ff7a62' : `rgba(255,211,77,${0.6 + 0.4 * Math.sin(time * 5)})`; ctx.lineWidth = 3; ctx.setLineDash([7, 5]); ctx.strokeRect(p.x - b.w / 2 - 6, p.y - b.h / 2 - 6, b.w + 12, b.h + 12); ctx.setLineDash([]); label(`${SP[sp].ico} ${L(SP[sp].name)}`, p.x, p.y - b.h / 2 - 16, { size: narrow ? 11.5 : 13, color: '#fff3d6' }); });
    }
    if (cl.stage === 'dig' && !cl.found.length && cl.idle > 0.2) { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('👆 用手指在岩壁上刷一刷！', '👆 Brush the rock with your finger!'), 0, -60, { size: narrow ? 14 : 18, color: `rgba(255,243,214,${0.6 + 0.4 * k})` }); }
    if (cl.stage === 'dino') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('🦖 點一下：恐龍化石在哪一層？', '🦖 Tap the layer for the dinosaur!'), 0, CL.top - 50, { size: narrow ? 13 : 16, color: `rgba(255,243,214,${0.6 + 0.4 * k})` }); }
    drawParts();
    label(`🦴 ${cl.found.length} / ${M.DIG.length}`, 10, wy(narrow ? 22 : 24), { size: narrow ? 14 : 16, align: 'left', color: '#fff3c4' });
  }
  function sky2() { screen(); const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#8fd0f0'); g.addColorStop(1, '#f6e2b8'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world(); }

  // ---------- 版面 ----------
  function buryTalk() {
    const s = bg.s, lv = lvNow();
    if (bg.stage === 'ready') return L(READY[lv.id]) + (hints[bg.lv] ? T(' 拖的時候，<b>發亮的那層</b>就是對的地方。', ' While you drag, <b>the glowing layer</b> is the right place.') : '');
    if (bg.stage === 'clear') return bg.demo ? T('看到了嗎？<b>先救最急的</b>，拖到發亮的泥巴層就放開。<b>換你試試看！</b>', 'See? <b>Save the most urgent one first</b> and let go on the glowing mud. <b>Your turn!</b>') : L(CLEAR[lv.id]);
    if (bg.stage === 'fail') { const c = s.cause || 'rot'; return `${L(FAIL[c])} ${L(FIX[c])}${bg.fresh === 'rot' ? T(' 你拿到一張<b>紀錄卡</b>：大部分的生物都沒變成化石喔！', ' You got a <b>record card</b>: most living things never become fossils!') : ''}`; }
    if (bg.demo) return T('看隊長示範：<b>先救最急的</b>（圈圈快變紅的、清道夫要吃的），拖到<b>發亮的泥巴層</b>就放開。', 'Watch the Captain: <b>save the most urgent first</b> (nearly red rings, or the one a scavenger wants) and let go on <b>the glowing mud</b>.');
    if (bg.drag || bg.keySel) {
      const z = bg.hover?.zone;
      if (z === 'band') return T('<b>就是這裡！放開</b>，讓新的泥巴把牠蓋起來。', '<b>Right here! Let go</b> and the fresh mud covers it.');
      if (z === 'old') return T('<b>太深了！</b>那是更早以前的岩層，新的泥沙只會蓋在<b>最上面</b>。', '<b>Too deep!</b> That is an older layer. New mud only settles <b>on top</b>.');
      if (z === 'land') return T('乾地上<b>沒有泥沙</b>會蓋住牠，會爛得更快！拖到<b>水裡的泥巴</b>。', 'No mud settles on <b>dry land</b>, so it rots even faster! Drag it to <b>the mud under the water</b>.');
      return T('往下拉，拉到<b>發亮的那一層泥巴</b>再放開。', 'Pull it down to <b>the glowing layer of mud</b>, then let go.');
    }
    if (s.gap > 0) return T('<b>翻到下一頁！</b>新的泥沙把二疊紀那一層蓋在下面了。', '<b>Turn the page!</b> Fresh mud covers the Permian layer below.');
    if (bg.noteT > 0) {
      if (bg.note === 'old') return `${L(FAIL.old)}`;
      if (bg.note === 'scav') return s.scav[0]?.sp === 'ortho' ? T('<b>直角石來了！</b>牠會去吃最近的屍體，快把那一隻埋起來！', '<b>A nautiloid is coming!</b> It goes for the nearest body, so bury that one fast!') : T('<b>奇蝦來了！</b>牠會去吃最近的屍體，快把那一隻埋起來！', '<b>Anomalocaris is coming!</b> It goes for the nearest body, so bury that one fast!');
      if (bg.note === 'extinct') return T('<b>超級火山大爆發！</b>天空變暗、海水變熱又缺氧，好多生物一下子死掉。這就是古生代末的<b>大滅絕</b>！', '<b>Super-volcano eruptions!</b> The sky darkens and the sea grows hot and short of oxygen, so lots of creatures die at once. This is the <b>great extinction</b> at the end of the Palaeozoic!');
      if (bg.note === 'cover') return T('撐過大滅絕了！<b>新的泥沙</b>把二疊紀那一層<b>蓋在下面</b>……', 'You got through the extinction! <b>Fresh mud</b> covers the Permian layer <b>underneath</b>…');
      if (bg.note === 'page') return T('<b>三疊紀！</b>二疊紀那層已經在下面了。<b>最早的恐龍</b>要埋在<b>最上面</b>的新泥巴，不要塞進二疊紀那層！', '<b>The Triassic!</b> The Permian layer is underneath now. The <b>first dinosaurs</b> belong in the fresh mud <b>on top</b>, not in the Permian layer!');
    }
    const dead = s.bodies.filter((b) => b.state === 'dead');
    if (!dead.length) return s.buried.length ? T(`已經埋了 <b>${s.buried.length}</b> 個化石。時間在流動，泥沙一點一點往上堆……`, `<b>${s.buried.length}</b> fossils buried. Time flows and the mud keeps piling up…`) : T('時間在流動，泥沙一點一點往上堆。等著看，誰會先死掉……', 'Time flows and the mud keeps piling up. Watch for the first one to die…');
    const urgent = dead.reduce((a, b) => (M.rotFrac(b) + (M.onLand(s, b) ? 0.2 : 0) > M.rotFrac(a) + (M.onLand(s, a) ? 0.2 : 0) ? b : a));
    const softs = dead.filter((b) => M.SPECIES[b.sp].kind === 'soft'), hards = dead.filter((b) => M.SPECIES[b.sp].kind !== 'soft');
    if (s.scav.some((c) => c.target)) return T('清道夫在找屍體！<b>先埋牠游過去的那一隻</b>！', 'A scavenger is hunting for a body! <b>Bury the one it is heading for first</b>!');
    if (M.rotFrac(urgent) > 0.6) return T(`<b>${L(SP[urgent.sp].name)}快爛掉了！</b>趕快拖進新泥巴！`, `<b>The ${L(SP[urgent.sp].name)} is about to rot!</b> Get it into the fresh mud!`);
    if (softs.length && hards.length) return T('<b>軟軟的先救！</b>軟的身體爛得快，硬殼和骨頭可以撐久一點。', '<b>Save the soft ones first!</b> Soft bodies rot fast; shells and bones last longer.');
    if (dead.some((b) => M.onLand(s, b))) return T('有一隻躺在<b>乾地</b>上，爛得很快！把牠拖進<b>水裡的泥巴</b>。', 'One is lying on <b>dry land</b> and rotting fast! Drag it into <b>the mud under the water</b>.');
    return T('<b>按住</b>死掉的生物，<b>拖到最上面那層發亮的新泥巴</b>再放開！', '<b>Hold</b> a dead creature and <b>drag it into the glowing fresh mud on top</b>, then let go!');
  }
  function cliffTalk() {
    if (cl.stage === 'dig') {
      if (cl.newFind !== null && cl.found.length) { const f = M.DIG[cl.newFind]; return T(`挖到<b>${L(SP[f.sp].name)}</b>了！牠在<b>${L(ERA[M.CLIFF[f.layer]].name)}</b>那一層。認得這種化石，就知道這層是哪個年代。`, `You found a <b>${L(SP[f.sp].name)}</b>! It is in the <b>${L(ERA[M.CLIFF[f.layer]].name)}</b> layer. Know the fossil and you know the age of the layer.`); }
      return T('這是一面切開的懸崖，像一本<b>橫著放的書</b>。用手指在岩壁上<b>刷一刷</b>，把藏在裡面的 6 個化石挖出來！', 'This cliff is cut open like a <b>book lying on its side</b>. <b>Brush</b> the rock with your finger to uncover the 6 hidden fossils!');
    }
    if (cl.stage === 'quiz') {
      const Q = M.OLDER_Q[cl.q], o = M.older(...Q), y = Q.find((x) => x !== o);
      if (cl.picked === o) return T(`<b>對！</b>${L(SP[o].name)}在比較<b>下面</b>那一層。泥沙先堆下面、再堆上面，所以<b>下面的比較老</b>。`, `<b>Right!</b> The ${L(SP[o].name)} is in the <b>lower</b> layer. Mud piles up from the bottom, so <b>lower is older</b>.`);
      if (cl.wrong) return T(`再想想：${L(SP[y].name)}在比較<b>上面</b>那一層，上面的泥沙是後來才蓋上去的。${y === 'lepido' ? '大的不一定比較新喔！' : ''}`, `Think again: the ${L(SP[y].name)} is in the <b>upper</b> layer, and upper mud was laid down later.${y === 'lepido' ? ' Bigger does not mean newer!' : ''}`);
      return T(`化石都挖出來了！<b>哪一個比較老？</b>點一點發亮的化石，或下面的按鈕。`, 'All the fossils are out! <b>Which one is older?</b> Tap a glowing fossil or a button below.');
    }
    if (cl.stage === 'dino') {
      if (cl.layerPick !== null && cl.layerPick !== M.DINO_LAYER) return cl.layerPick < M.DINO_LAYER ? T(`這是<b>${L(ERA[M.CLIFF[cl.layerPick]].name)}</b>那一層，那時候恐龍還沒出現。恐龍比異齒獸還晚，要在牠<b>上面</b>。`, `That is the <b>${L(ERA[M.CLIFF[cl.layerPick]].name)}</b> layer, before any dinosaurs. Dinosaurs came after Dimetrodon, so look <b>above</b> it.`) : '';
      return T('最後一題：<b>最早的恐龍化石</b>會在哪一層？恐龍比異齒獸晚出現喔！<b>點一下那一層</b>。', 'Last one: which layer holds <b>the first dinosaur fossils</b>? Dinosaurs came after Dimetrodon! <b>Tap that layer</b>.');
    }
    return T('<b>答對了！</b>最早的恐龍大約 2 億 3000 萬年前出現，化石在三疊紀那一層，就在二疊紀的上面。你是<b>地層偵探</b>了！', '<b>Correct!</b> The first dinosaurs appeared about 230 million years ago, so their fossils lie in the Triassic layer, right above the Permian. You are a <b>rock-layer detective</b>!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('化石紀錄卡', 'Fossil record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${bg.fresh === r.id ? ' fresh' : ''}${bg.showRec === r.id ? ' on' : ''}" aria-pressed="${bg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.when)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${bg.showRec ? `<p class="fact">${REC[bg.showRec].ico} ${records.includes(bg.showRec) ? `<b>${L(REC[bg.showRec].name)}</b>：${L(REC[bg.showRec].text)}` : T(`還沒拿到。${L(REC[bg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[bg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n) => `<div class="stars" aria-label="${T(`${n} 顆星`, `${n} stars`)}">${[0, 1, 2].map((k) => `<i class="${k < n ? 'on' : ''}">⭐</i>`).join('')}</div>`;
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'bury') {
      const top = unlockedLevel(), st = bg.stage, s = bg.s;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<ul class="rules" aria-label="${T('規則', 'Rules')}"><li><span>⏳</span>${T('時間在流動', 'Time flows')}</li><li><span>👇</span>${T('拖進最上面的新泥巴', 'Drag into the fresh mud on top')}</li><li><span>🍮</span>${T('軟的爛得快', 'Soft rots fast')}</li></ul>
          <button class="cta" id="go" type="button">⏳ ${T('開始！', 'Start!')}</button>
          <button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="hud"><div><span>${T('心', 'Hearts')}</span><b class="hearts" id="h-hearts">${'❤️'.repeat(s.hearts)}${'🤍'.repeat(M.HEARTS - s.hearts)}</b></div><div><span>${T('化石', 'Fossils')}</span><b id="h-fos">🦴 ${s.buried.length}</b></div><div><span>${T('年代', 'Age')}</span><b class="era" id="h-era">${L(ERA[M.eraNow(s)].name)}</b></div></div>
          <p class="keys">${T('鍵盤：← → 選一隻、↓ ↑ 往下往上拉、Enter 放開', 'Keyboard: ← → pick one, ↓ ↑ pull down or up, Enter to let go')}</p>` : ''}
        ${st === 'clear' ? `${bg.demo ? '' : starsHtml(s.hearts)}${bg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : bg.lv < M.LEVELS.length - 1 ? `<div class="btnrow"><button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[bg.lv + 1].id].short)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[bg.lv + 1].id].short)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩', 'Again')}</button></div>`
      : `<div class="btnrow"><button class="cta next" id="next" type="button">${T('下一步：翻開地層書 →', 'Next: open the rock book →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩', 'Again')}</button></div>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再來一次', 'Try again')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" aria-pressed="${bg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><i>${best[i] ? '★'.repeat(best[i]) : ''}</i></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startLevel());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(bg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('cliff'));
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      buryKey = ''; updateBury();
    } else {
      const st = cl.stage, Q = M.OLDER_Q[cl.q];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${cliffTalk()}</p></div>
        <div class="dig"><div class="bones">${M.DIG.map((f, i) => `<i class="${cl.found.includes(i) ? 'on' : ''}" title="${L(SP[f.sp].name)}">${SP[f.sp].ico}</i>`).join('')}</div><b>${cl.found.length} / ${M.DIG.length}</b></div>
        ${st === 'dig' ? `<button class="ghost wide" id="brush" type="button">🖌️ ${T('幫我刷一下（提示）', 'Help me brush (hint)')}</button>` : ''}
        ${st === 'quiz' ? `<fieldset class="quiz"><legend><i>${cl.q + 1}</i>${T('哪一個比較老？', 'Which one is older?')}</legend><div class="two">${Q.map((sp) => `<button type="button" data-old="${sp}" class="${cl.picked === sp && sp === M.older(...Q) ? 'right' : cl.wrong === sp ? 'wrong' : ''}" ${cl.picked === M.older(...Q) ? 'disabled' : ''}><span class="big">${SP[sp].ico}</span>${L(SP[sp].name)}</button>`).join('')}</div></fieldset>
          ${cl.picked === M.older(...Q) ? `<button class="cta next" id="nextq" type="button">${cl.q < M.OLDER_Q.length - 1 ? T('下一題 →', 'Next question →') : T('最後一題 →', 'Last question →')}</button>` : ''}` : ''}
        ${st === 'dino' ? `<fieldset class="quiz"><legend><i>🦖</i>${T('恐龍化石在哪一層？', 'Which layer for the dinosaur?')}</legend><div class="layers">${M.CLIFF.map((e, i) => i).reverse().map((i) => `<button type="button" data-layer="${i}" class="${cl.layerPick === i ? 'wrong' : ''}"><i style="background:${eraCol(M.CLIFF[i])}"></i>${M.DIG.some((f, k) => f.layer === i && cl.found.includes(k)) ? L(ERA[M.CLIFF[i]].name) : T('最上面那層', 'Top layer')}</button>`).join('')}</div></fieldset>` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🕵️</span><div><b>${T('地層偵探', 'Rock-layer detective')}</b><span>${T('懂了：下面的比較老！', 'Got it: lower is older!')}</span></div></div><button class="ghost" id="cliffagain" type="button">⟲ ${T('再挖一次', 'Dig again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${cl.found.length >= M.DIG.length || cliffDone.dug ? 'done' : ''}">${T('刷一刷，挖出 6 個化石', 'Brush out 6 fossils')}<em>${cl.found.length} / ${M.DIG.length}</em></li>
          <li class="${st === 'dino' || st === 'done' || cliffDone.quiz ? 'done' : ''}">${T('答對「哪一個比較老」', 'Answer “which is older”')}<em>${Math.min(cl.q, M.OLDER_Q.length)} / ${M.OLDER_Q.length}</em></li>
          <li class="${st === 'done' || cliffDone.dino ? 'done' : ''}">${T('找出最早的恐龍在哪一層', 'Find the first dinosaurs’ layer')}</li>
        </ul>
        ${dexHtml()}`;
      $('#brush')?.addEventListener('click', brushHelp);
      panel.querySelectorAll('[data-old]').forEach((b) => { b.onclick = () => answerOlder(b.dataset.old); });
      panel.querySelectorAll('[data-layer]').forEach((b) => { b.onclick = () => pickLayer(+b.dataset.layer); });
      $('#nextq')?.addEventListener('click', nextQ);
      $('#cliffagain')?.addEventListener('click', () => { resetCliff(); parts.length = 0; pop(600, 0.08); renderPanel(); });
      updateCliff();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { bg.showRec = bg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let buryKey = '';
  function updateBury() {
    if (tab !== 'bury' || !$('#talk')) return;
    const s = bg.s, talk = buryTalk();
    const key = `${talk}|${s.hearts}|${s.buried.length}|${s.page}|${bg.stage}`;
    if (key === buryKey) return; buryKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    if ($('#h-hearts')) $('#h-hearts').textContent = '❤️'.repeat(s.hearts) + '🤍'.repeat(M.HEARTS - s.hearts);
    if ($('#h-fos')) $('#h-fos').textContent = `🦴 ${s.buried.length}`;
    if ($('#h-era')) $('#h-era').textContent = L(ERA[M.eraNow(s)].name);
    canvas?.setAttribute('aria-label', T(`${L(ERA[M.eraNow(s)].name)}的水底和一層一層的岩層。還有 ${s.hearts} 顆心，埋了 ${s.buried.length} 個化石。`, `The ${L(ERA[M.eraNow(s)].name)} water and rock layers below. ${s.hearts} hearts left, ${s.buried.length} fossils buried.`));
  }
  function updateCliff() {
    if (tab !== 'cliff') return;
    const t = cliffTalk();
    if ($('#talk') && $('#talk').innerHTML !== t) $('#talk').innerHTML = t;
    canvas?.setAttribute('aria-label', T(`切開的懸崖，六層岩層。挖到 ${cl.found.length} 個化石。`, `A cut cliff with six rock layers. ${cl.found.length} fossils found.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (bg.stage === 'play') resetLevel();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  // ---------- 用手拖 ----------
  function pt(e) { const r = canvas.getBoundingClientRect(); return { x: wx(e.clientX - r.left), y: wy(e.clientY - r.top) }; }
  function hitBody(p) {
    const s = bg.s; let bestB = null, bd = Infinity;
    for (const b of s.bodies) {
      if (b.state !== 'alive' && b.state !== 'dead') continue;
      let cx = b.x, cy = b.y - liftOf(b);
      if (b.state === 'alive' && b.sp === 'lepido') cy = (M.onLand(s, b) ? M.LAND_Y : M.FLOOR) - 90;
      const d = Math.hypot(p.x - cx, p.y - cy) - (b.state === 'dead' ? 10 : 0), lim = Math.max(b.r * BS, 30 / cam.s) + 8;
      if (d < lim && d < bd) { bd = d; bestB = b; }
    }
    return bestB;
  }
  function onDown(e) {
    ac();
    if (tab === 'bury') {
      if (bg.stage === 'ready') { startLevel(); return; }
      if (bg.stage !== 'play' || bg.demo || bg.auto) return;
      const p = pt(e), b = hitBody(p); if (!b) return;
      const r = M.grab(bg.s, b.id);
      if (r === 'alive') { pop(980, 0.06); b.hx += (p.x < b.x ? 1 : -1) * 30; note('alive', 1.6); floatText(T('牠還活著！', 'Still alive!'), b.x, b.y - 40); return; }
      if (r !== 'ok') return;
      bg.drag = { id: b.id, ox: p.x - b.x, oy: p.y - b.y }; bg.keySel = null; pop(640, 0.08);
      canvas.classList.add('dragging');
      try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      bg.hover = M.zoneAt(bg.s, b.x, b.y);
    } else {
      const p = pt(e);
      if (cl.stage === 'dig') { cl.brush = true; brushAt(p.x, p.y); try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      else if (cl.stage === 'quiz') { const Q = M.OLDER_Q[cl.q]; for (const sp of Q) { const f = M.DIG.find((d) => d.sp === sp), q = fosPos(f), bb = CLIFF_SP[sp]; if (Math.abs(p.x - q.x) < bb.w / 2 + 14 && Math.abs(p.y - q.y) < bb.h / 2 + 14) { answerOlder(sp); return; } } }
      else if (cl.stage === 'dino') { const i = Math.floor((240 - p.y) / CL.h); if (i >= 0 && i < M.CLIFF.length) pickLayer(i); }
      else { cl.brush = true; brushAt(p.x, p.y); }
    }
  }
  function onMove(e) {
    if (tab === 'bury') {
      if (!bg.drag) return;
      const p = pt(e), d = bg.drag, x = p.x - d.ox, y = p.y - d.oy;
      M.move(bg.s, d.id, x, y);
      const b = bg.s.bodies.find((q) => q.id === d.id);
      if (!b || b.state !== 'dead') { bg.drag = null; canvas.classList.remove('dragging'); bg.hover = null; return; }
      bg.hover = M.zoneAt(bg.s, b.x, b.y);
    } else {
      const p = pt(e);
      if (cl.stage === 'dino') bg.hoverLayer = Math.floor((240 - p.y) / CL.h);
      if (cl.brush) brushAt(p.x, p.y);
    }
  }
  function onUp() {
    cl.brush = false;
    if (tab !== 'bury' || !bg.drag) return;
    const d = bg.drag, b = bg.s.bodies.find((q) => q.id === d.id);
    bg.drag = null; canvas.classList.remove('dragging'); bg.hover = null;
    if (!b || b.state !== 'dead') return;
    const r = M.drop(bg.s, d.id, b.x, b.y);
    handle(r.ev);
    if (r.result === 'water' || r.result === 'air') pop(420, 0.05);
    if (r.result === 'land') { tone('sine', 260, 200, 0.15, 0.08); note('land', 2); }
  }
  // 鍵盤：← → 選一隻死掉的、↓ ↑ 拉、Enter 放開
  function keyPick(dir) {
    const dead = bg.s.bodies.filter((b) => b.state === 'dead').sort((a, b) => a.x - b.x);
    if (!dead.length) { bg.keySel = null; return; }
    let i = dead.findIndex((b) => b.id === bg.keySel);
    if (i >= 0 && dead[i].held) M.drop(bg.s, dead[i].id, dead[i].x, Math.min(dead[i].y, M.FLOOR - 20));
    i = i < 0 ? 0 : (i + dir + dead.length) % dead.length;
    bg.keySel = dead[i].id; pop(700, 0.05);
  }
  function keyPull(dy) {
    const b = bg.s.bodies.find((q) => q.id === bg.keySel && q.state === 'dead');
    if (!b) { keyPick(1); return; }
    if (!b.held && M.grab(bg.s, b.id) !== 'ok') return;
    if (M.hasLand(lvNow()) && b.x > M.SHORE) b.x = M.SHORE - 40;
    M.move(bg.s, b.id, b.x, b.y + dy);
    bg.hover = M.zoneAt(bg.s, b.x, b.y);
  }
  function keyDrop() {
    const b = bg.s.bodies.find((q) => q.id === bg.keySel && q.state === 'dead' && q.held);
    if (!b) return;
    const r = M.drop(bg.s, b.id, b.x, b.y); handle(r.ev); bg.hover = null;
    if (r.result === 'bury') bg.keySel = null;
  }
  window.addEventListener('keydown', (e) => {
    if (tab !== 'bury' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (bg.stage === 'play' && !bg.demo && !bg.auto) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], button')) return;
      if (e.key === 'ArrowLeft') { keyPick(-1); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { keyPick(1); e.preventDefault(); }
      else if (e.key === 'ArrowDown') { keyPull(16); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { keyPull(-16); e.preventDefault(); }
      else if (e.key === 'Enter' || e.key === ' ') { keyDrop(); e.preventDefault(); }
    } else if (bg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startLevel(); e.preventDefault(); }
  });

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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('地球的時光機', 'Earth’s time machine')}</p>
          <h1>${T('快埋成<em>化石</em>！', 'Bury it into a <em>fossil</em>!')}</h1>
          <p class="sub">${T('岩層像一本書，化石是書裡的線索。可是不是每一隻生物都能變成化石——要趕在牠爛掉、被吃掉之前，被泥沙蓋起來才行！', 'Rock layers are like a book, and fossils are the clues inside. But not every living thing becomes a fossil: it has to be covered by mud before it rots or gets eaten!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="bury" aria-selected="${tab === 'bury'}"><span class="n">1</span><span class="t">🦴 ${T('快埋成化石', 'Bury it fast')}<small>${T('拖進新泥巴，別讓牠爛掉！', 'Into the fresh mud before it rots!')}</small></span></button>
          <button type="button" role="tab" data-tab="cliff" aria-selected="${tab === 'cliff'}"><span class="n">2</span><span class="t">📖 ${T('翻開地層書', 'Open the rock book')}<small>${T('挖化石，比一比誰比較老', 'Dig fossils, find the oldest')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('古代的水底和岩層', 'Ancient water and rock layers')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('變成化石的三個祕密', 'Three secrets of becoming a fossil')}</h2>
          <div class="steps">
            <article><div class="ico">📖</div><h3>${T('岩層是一本書', 'Rock layers are a book')}</h3><p>${T('泥沙一層一層蓋下來，新的蓋在舊的上面。所以越下面越老、越上面越新，這叫「疊置原理」，1669 年丹麥科學家斯坦諾把它寫了下來。', 'Mud settles layer by layer, each new one on top of the old. So the deeper you go the older it is, and the higher the younger. This is the law of superposition, written down by the Danish scientist Nicolas Steno in 1669.')}</p></article>
            <article><div class="ico">⏱️</div><h3>${T('要快快被埋', 'Get buried fast')}</h3><p>${T('死掉的生物躺在外面，會被吃掉、被細菌分解。很快被泥沙蓋住，才有機會變成化石。加拿大伯吉斯頁岩的動物被海底泥流一下子埋住，連軟軟的身體都留了下來。', 'A body left out in the open gets eaten or broken down by bacteria. Only if mud covers it quickly can it become a fossil. Animals of Canada’s Burgess Shale were buried suddenly by underwater mudflows, so even their soft bodies survived.')}</p></article>
            <article><div class="ico">🦴</div><h3>${T('硬的比較容易留下', 'Hard parts last')}</h3><p>${T('殼、骨頭比軟軟的身體慢爛很多，所以博物館裡的化石大多是骨頭和殼。大部分的生物都沒能變成化石，每一個化石都很珍貴！', 'Shells and bones rot far more slowly than soft bodies, so most museum fossils are bones and shells. Most living things never became fossils at all, which makes every fossil precious!')}</p></article>
          </div>
          <p class="more">${T('前寒武紀超級長：從大約 46 億年前地球形成，到大約 5 億 3880 萬年前寒武紀開始，大部分的時間地球上只有小小的單細胞生物。寒武紀一開始，有殼、有腳的各種動物一下子變多，叫做「寒武紀大爆發」。', 'The Precambrian was enormously long: from the Earth’s birth about 4.6 billion years ago to the start of the Cambrian about 538.8 million years ago, life was mostly tiny single cells. Then in the Cambrian all sorts of animals with shells and legs suddenly appeared: the “Cambrian explosion”.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：坐上地球的時光機，從單細胞、寒武紀大爆發、裝甲魚莎卡班貝魚、巨脈蜻蜓和鱗木森林，一路到異齒獸和恐龍登場。', 'This experiment game goes with this episode of Science Good Listen: ride the Earth’s time machine from single cells and the Cambrian explosion to the armoured fish Sacabambaspis, giant griffinflies, scale-tree forests, Dimetrodon and the arrival of the dinosaurs.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的恐龍化石島聽故事', 'Listen on Dinosaur Fossil Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); buryKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = onDown; canvas.onpointermove = onMove; canvas.onpointerup = onUp; canvas.onpointercancel = onUp;
    canvas.addEventListener('lostpointercapture', onUp);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  window.addEventListener('blur', onUp);

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'bury') { stepBury(dt); drawBury(); } else { stepCliff(dt); drawCliff(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared.length) { bg.lv = unlockedLevel(); bg.s = M.create(bg.lv, book); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__fossilbury = { bg, cl, M, startLevel, retry, demo, selectLevel, setTab, answerOlder, nextQ, pickLayer, brushHelp, brushAt, resetCliff, keyPick, keyPull, keyDrop, play(i, speed = 1) { if (i !== undefined) bg.lv = i; resetLevel(); bg.auto = true; bg.speed = speed; startLevel(); }, digAll() { M.DIG.forEach((f) => { const p = fosPos(f); for (let k = 0; k < 6; k++) brushAt(p.x + rnd(-30, 30), p.y + rnd(-14, 14), 1); }); }, get records() { return records; }, get cleared() { return cleared; }, get cam() { return cam; }, toScreen(x, y) { const r = canvas.getBoundingClientRect(); return { x: r.left + sx(x), y: r.top + sy(y) }; } };
})();
