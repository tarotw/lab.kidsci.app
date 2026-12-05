'use strict';
// 牛頓抓偽幣——在皇家鑄幣廠用秤、放大鏡、水槽、敲敲聽分出真假硬幣（抓偽幣），再磨一面凹面鏡做出牛頓的反射望遠鏡（磨鏡片）。規則和數字來自 coinhunt-model.js。
(() => {
  const C = window.CONFIG, M = window.CoinhuntModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'mint';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const C25 = 'https://play.kidsci.app/ep/c25/', C26 = 'https://play.kidsci.app/ep/c26/';

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    clip: { ico: '✂️', name: ['抓剪邊幣', 'Catch the clippers'], short: ['剪邊', 'Clipped'] },
    edge: { ico: '🔍', name: ['齒痕防偽', 'The milled edge'], short: ['齒痕', 'Edges'] },
    water: { ico: '💧', name: ['阿基米德的水槽', 'Archimedes’ water tank'], short: ['水槽', 'Water'] },
    rush: { ico: '⏩', name: ['輸送帶加速', 'Speed-up belt'], short: ['加速', 'Rush'] },
    chaloner: { ico: '🎩', name: ['大挑戰：偽幣之王', 'Big case: the King of Coiners'], short: ['偽幣之王', 'Chaloner'] },
  };
  const TOOL_TEXT = {
    scale: { ico: '⚖️', name: ['秤重', 'Weigh'], key: '1' },
    edge: { ico: '🔍', name: ['看邊', 'Edge'], key: '2' },
    tank: { ico: '💧', name: ['泡水', 'Water'], key: '3' },
    ring: { ico: '🔔', name: ['敲敲', 'Ring'], key: '4' },
  };
  const KIND_TEXT = { shilling: ['一先令銀幣', 'silver shilling'], guinea: ['一基尼金幣', 'gold guinea'] };
  const TYPE_TEXT = {
    real: { name: ['真幣', 'Genuine coin'] },
    clip: { name: ['剪邊幣', 'Clipped coin'], why: ['有人把邊剪下一圈銀子拿去賣，所以<b>比較輕</b>、邊缺了一塊。<b>⚖️ 秤一下</b>就知道！', 'Someone snipped silver off the edge to sell, so it is <b>lighter</b> and the rim is cut. <b>⚖️ Weigh it</b> and you will see!'] },
    shave: { name: ['磨邊幣', 'Filed coin'], why: ['只磨掉一點點，重量還在誤差裡，秤不出來；可是邊上的<b>齒痕被磨平</b>了。要用<b>🔍 看邊</b>！', 'Only a tiny bit was filed off, so the scale cannot tell, but the <b>milled edge is worn smooth</b>. Use <b>🔍 Edge</b>!'] },
    cast: { name: ['錫鉛假幣', 'Cast pewter fake'], why: ['用便宜的錫鉛倒進模子做的：一樣大，可是<b>輕很多</b>，敲起來「咚」<b>悶悶的</b>。<b>⚖️ 秤重</b>或<b>🔔 敲敲聽</b>！', 'Poured into a mould from cheap tin and lead: the same size but <b>much lighter</b>, and it goes “thunk” when tapped. <b>⚖️ Weigh</b> it or <b>🔔 ring</b> it!'] },
    plated: { name: ['銅心鍍銀幣', 'Silver-plated copper'], why: ['裡面是銅、外面薄薄一層銀。重量做得一樣，但銅比銀輕，只好做得<b>比較胖</b>，放進水裡<b>排開的水比較多</b>。要用<b>💧 泡水</b>！', 'Copper inside, a thin skin of silver outside. It weighs the same, but copper is less dense than silver, so the coin is <b>fatter</b> and <b>pushes away more water</b>. Use <b>💧 Water</b>!'] },
    gilt: { name: ['鍍金假基尼', 'Gilded fake guinea'], why: ['裡面是銀、外面鍍金。銀比金輕很多，一樣重就要<b>大很多</b>，水位一下子衝過紅線。要用<b>💧 泡水</b>！', 'Silver inside, a coat of gold outside. Silver is far less dense than gold, so to weigh the same it must be <b>much bigger</b>, and the water shoots past the red line. Use <b>💧 Water</b>!'] },
  };
  const castName = (c) => (c.type === 'cast' && c.kind === 'guinea' ? ['鍍金鉛幣', 'Gilded lead fake'] : TYPE_TEXT[c.type].name);
  const READY = {
    clip: ['1690 年代，英國的銀幣常被人<b>剪邊</b>：偷偷剪下一圈銀子，硬幣就變輕了。你是牛頓的鑄幣廠助手！把硬幣<b>拖到 ⚖️ 秤上</b>，指針在<b>綠色</b>才是對的重量。真的拖進 <b>💰 國庫</b>，假的丟進 <b>🚔 沒收</b>。', 'In the 1690s, English silver coins were often <b>clipped</b>: people secretly snipped silver off the edge, so the coins got lighter. You are Newton’s assistant at the Mint! <b>Drag the coin onto the ⚖️ scale</b>; only a needle in the <b>green</b> means the right weight. Drag genuine coins into the <b>💰 Treasury</b> and fakes into <b>🚔 Seize</b>.'],
    edge: ['1696 年牛頓進鑄幣廠，把舊錢全換成邊上有<b>齒痕</b>的新硬幣。壞人學聰明了：只<b>磨掉一點點</b>，秤不出來！把硬幣拖到 <b>🔍 放大鏡</b>看邊：齒痕被磨平就是假的。', 'Newton joined the Mint in 1696, when all the old money was being replaced with new coins with a <b>milled edge</b>. The crooks got clever: they file off <b>just a tiny bit</b>, too little for the scale! Drag the coin to the <b>🔍 magnifier</b>: a smooth edge means a fake.'],
    water: ['新騙術：<b>銅心鍍銀</b>！重量一樣，齒痕也有。可是銅比銀輕，要一樣重就得做得比較<b>胖</b>。像阿基米德一樣把它放進 <b>💧 水槽</b>：水位超過紅線就是假的！', 'A new trick: <b>silver-plated copper</b>! Same weight, milled edge too. But copper is less dense than silver, so the coin must be <b>fatter</b> to weigh the same. Like Archimedes, drop it in the <b>💧 water tank</b>: if the water rises past the red line, it is a fake!'],
    rush: ['輸送帶變快了，每一枚只有幾秒鐘！新工具：<b>點一下硬幣敲敲聽</b>，銀幣「叮～」很清脆，錫鉛假幣「咚」悶悶的。挑最快的檢查，不要每一種都做！', 'The belt is faster: only a few seconds per coin! New tool: <b>tap the coin to ring it</b>. Silver goes “ting~”, a tin-and-lead fake goes “thunk”. Pick the quickest checks; you do not have time for all of them!'],
    chaloner: ['1698 年，牛頓追查<b>偽幣之王威廉·查洛納</b>。他的假<b>基尼金幣</b>和假銀幣混在一起！金幣的標準不一樣，看清楚<b>綠色範圍</b>和<b>水位線</b>。抓到假幣當證據，把他送上法庭！', 'In 1698 Newton was hunting the <b>King of Coiners, William Chaloner</b>. His fake <b>gold guineas</b> are mixed in with fake shillings! Gold coins have a different standard, so watch the <b>green zone</b> and the <b>water line</b>. Seize the fakes as evidence and take him to court!'],
  };
  const CLEAR = {
    clip: ['<b>剪邊幣都抓到了！</b>被剪過的硬幣銀子變少，所以比較輕。到 1695 年，英國市面上的銀幣差不多少了快一半的銀子！', '<b>You caught every clipped coin!</b> Clipping removes silver, so the coin gets lighter. By 1695, the silver coins in England had lost nearly half their silver!'],
    edge: ['<b>齒痕立大功！</b>邊上有一圈齒痕，只要被剪、被磨一點點，一眼就看得出來。1696 年開始的<b>大改幣</b>，把舊錢換成這種機器壓的新硬幣。', '<b>The milled edge saves the day!</b> If the rim is clipped or filed even a little, you can see it at once. The <b>Great Recoinage</b> from 1696 swapped the old money for machine-made coins like this.'],
    water: ['<b>你跟阿基米德一樣聰明！</b>一樣重的時候，<b>密度</b>小的東西體積比較大，排開的水比較多。重量 ÷ 體積＝密度：銀大約 10.4，銅只有 9 左右。', '<b>As clever as Archimedes!</b> At the same weight, something with a lower <b>density</b> is bigger and pushes away more water. Weight ÷ volume = density: silver is about 10.4, copper only about 9.'],
    rush: ['<b>又快又準！</b>不用每種檢查都做：敲一下聽聲音、看邊、泡水，三下就能抓到每一種假幣。科學家也會先挑最有用的實驗。', '<b>Fast and accurate!</b> You do not need every check: ring it, look at the edge and dunk it, and three quick tests catch every kind of fake. Scientists also pick the most useful experiments first.'],
    chaloner: ['<b>偽幣之王落網！</b>牛頓找了很多證人、收集證據，1699 年 3 月，查洛納被判有罪。牛頓那時候是鑄幣廠的督察（Warden），1699 年底升為局長（Master）。', '<b>The King of Coiners is caught!</b> Newton questioned many witnesses and gathered evidence, and in March 1699 Chaloner was found guilty. Newton was Warden of the Mint then, and became its Master at the end of 1699.'],
  };
  const FAIL = {
    pass: ['<b>假幣流進市場了！</b>麵包店老闆收到假錢，氣得跳腳。', '<b>A fake got into the market!</b> The baker was paid with false money and is hopping mad.'],
    late: ['<b>來不及檢查！</b>輸送帶把假幣推進國庫了。', '<b>Too slow!</b> The belt pushed a fake into the Treasury.'],
    wrong: ['<b>冤枉好人了！</b>那是一枚真的硬幣，商人哭著說：「我的錢是真的啦！」', '<b>You blamed an honest person!</b> That coin was genuine, and the merchant wails, “My money is real!”'],
  };
  const REAL_FIX = ['每一種檢查都在<b>綠色範圍</b>、齒痕完整、聲音清脆，就是真幣，放進 <b>💰 國庫</b>。', 'If every check is in the <b>green</b>, the edge is milled and it rings clear, it is genuine: put it in the <b>💰 Treasury</b>.'];
  const REC = {
    clippers: { ico: '✂️', name: ['剪幣狂潮', 'The clipping craze'], text: ['以前的銀幣是用鐵鎚敲出來的，邊不整齊，很多人偷偷剪下一圈銀子。到 1695 年，英國市面上的銀幣差不多少了快一半的銀。', 'Old silver coins were struck by hammer and had uneven rims, so many people secretly clipped silver off. By 1695 the silver coins in England had lost nearly half their silver.'], how: ['抓錯一次就拿到', 'Make a mistake once'], date: ['1690 年代', '1690s'] },
    recoin: { ico: '🔁', name: ['大改幣', 'The Great Recoinage'], text: ['英國把剪壞的舊錢全部收回、熔掉，重做成機器壓的、邊上有齒痕的新硬幣。牛頓 1696 年進鑄幣廠當督察，讓工廠做得又快又好。', 'England called in all the clipped old money, melted it down and remade it as machine-struck coins with milled edges. Newton became Warden of the Mint in 1696 and sped up the work.'], how: ['過第 2 關', 'Clear level 2'], date: ['1696–1699', '1696–1699'] },
    archimedes: { ico: '👑', name: ['阿基米德的皇冠', 'Archimedes’ crown'], text: ['古羅馬作家維特魯威寫過：阿基米德把皇冠和一樣重的金塊、銀塊放進裝滿水的盆子，比較溢出來的水，發現皇冠裡摻了銀。', 'The Roman writer Vitruvius tells how Archimedes put the crown, and lumps of gold and silver of the same weight, into a full bowl of water, compared the water that spilled out, and found silver mixed into the crown.'], how: ['過第 3 關', 'Clear level 3'], date: ['約 2200 年前', 'c. 2,200 years ago'] },
    chaloner: { ico: '⛓️', name: ['偽幣之王落網', 'The King of Coiners caught'], text: ['查洛納做過假基尼金幣、假法國金幣和假銀幣，還假裝要幫鑄幣廠抓壞人。牛頓親自問了很多證人，1699 年 3 月他被判有罪。', 'Chaloner forged guineas, French pistoles and silver coins, and even pretended to help the Mint catch crooks. Newton questioned many witnesses himself, and in March 1699 Chaloner was found guilty.'], how: ['過第 5 關', 'Clear level 5'], date: ['1699/3', 'March 1699'] },
    telescope: { ico: '🔭', name: ['牛頓的反射望遠鏡', 'Newton’s reflector'], text: ['牛頓自己調合金、磨鏡子，做出大約 15 公分長的望遠鏡，能放大大約 40 倍，看得到木星的衛星和彎彎的金星。', 'Newton mixed the metal and ground the mirror himself, making a telescope about 15 cm long that magnified about 40 times and showed Jupiter’s moons and crescent Venus.'], how: ['完成磨鏡片', 'Finish the mirror workshop'], date: ['1668', '1668'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-coinhunt-records', []).filter((k) => REC[k]);
  let best = load('kidsci-coinhunt-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let scopeDone = load('kidsci-coinhunt-scope', {}); if (typeof scopeDone !== 'object' || !scopeDone || Array.isArray(scopeDone)) scopeDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  let seedN = 1;
  const cg = { lv: 0, s: M.start(0, 1), stage: 'ready', demo: false, auto: false, think: 0, stars: 0, newBest: false, showRec: null, fresh: null, tries: 1,
    coin: { x: 0, y: 0, tx: 0, ty: 0, at: 'belt', drag: null, wob: 0, fly: null }, flies: [], marks: [], mood: [], endT: 0, lastMsg: null, slow: 0 };
  const sc = { stage: 'lens', eye: 330, sag: 0, holding: false, found: 0, rubSnd: 0, held: 0, lastY: null, auto: false, view: 'star', drag: false };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-coinhunt-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null, grind: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor();
        comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.3;
        audio.out = a.createGain(); audio.out.gain.value = 0.62;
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
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(type, f0, f1, dur, gain, delay = 0, q = 0.7) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  function pop(freq = 520, gain = 0.16) { tone('sine', freq, freq * 0.35, 0.2, gain); }
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  /** 銀幣的「叮～」：幾個不成倍數的高音，拖很長。 */
  function clink(gold = false) { const b = gold ? 2100 : 2650; tone('sine', b, b * 0.995, 1.1, 0.12); tone('sine', b * 1.53, b * 1.52, 0.8, 0.07); tone('sine', b * 2.41, b * 2.4, 0.5, 0.04); burst('highpass', 6000, 4000, 0.05, 0.08); }
  /** 錫鉛假幣的「咚」：短、低、悶。 */
  function thunk() { tone('triangle', 420, 160, 0.12, 0.2); burst('lowpass', 900, 200, 0.09, 0.2); }
  function coinDrop() { tone('sine', 3200, 3000, 0.12, 0.05); tone('sine', 2500, 2400, 0.18, 0.05, 0.06); }
  function splash() { burst('bandpass', 1600, 400, 0.4, 0.25, 0, 1.2); tone('sine', 900, 300, 0.15, 0.06, 0.05); }
  function stamp() { tone('sine', 140, 50, 0.3, 0.6); burst('lowpass', 700, 90, 0.25, 0.5); try { if (!reduce && navigator.vibrate) navigator.vibrate(40); } catch { /* 沒關係 */ } }
  function buzz() { tone('square', 160, 120, 0.35, 0.12); tone('square', 150, 110, 0.35, 0.1, 0.18); try { if (!reduce && navigator.vibrate) navigator.vibrate([80, 50, 120]); } catch { /* 沒關係 */ } }
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.28, 0.12, i * 0.12)); setTimeout(() => clink(true), 520); }
  function tick() { tone('square', 1800, 1700, 0.03, 0.04); }
  function setGrind(on) {
    const a = on ? ac() : audio.ctx; if (!a || !audio.noise) return;
    if (!audio.grind) {
      if (!on) return;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.8; g.gain.value = 0.0001;
      src.connect(f).connect(g).connect(audio.out); src.start(); audio.grind = { g, f };
    }
    const t = a.currentTime; audio.grind.g.gain.setTargetAtTime(on ? 0.09 : 0.0001, t, 0.04);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) setGrind(false); });

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, flash = 0;
  let narrow = false;
  let cam = { s: 1, ox: 0, oy: 0 }, VW = 1000, VH = 640;
  // 虛擬畫面最小要多大：抓偽幣 720×640，磨鏡片 1000×640；多出來的地方讓畫面填滿畫布
  const MIN = { mint: [720, 640], scope: [1000, 640] };
  function fit() {
    const [mw, mh] = MIN[tab], s = Math.min(cw / mw, ch / mh);
    VW = cw / s; VH = Math.min(ch / s, tab === 'scope' ? 980 : 900);
    cam = { s, ox: cw / 2, oy: ch / 2 };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 420;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
  }
  function world() { const j = shake > 0 ? 7 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  /** 在世界座標 (x, y) 寫字（字的大小用螢幕的點，不會因為縮放變太小）。 */
  function label(text, x, y, { size = 14, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)', maxW = 0 } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    let px = sx(x);
    const w = ctx.measureText(text).width;
    if (maxW && w > maxW) { ctx.font = `${weight} ${Math.max(9, size * maxW / w)}px ${FONT}`; }
    const w2 = ctx.measureText(text).width;
    if (align === 'center') px = clamp(px, w2 / 2 + 4, cw - w2 / 2 - 4);
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, sy(y));
    ctx.fillStyle = color; ctx.fillText(text, px, sy(y));
    world();
  }
  function floatText(text, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === text);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    if (live.length > 2) live[0].remove();
    const el = document.createElement('span');
    el.dataset.t = text; el.textContent = text; if (big) el.className = 'big';
    el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 60, ch - 50) + Math.min(2, live.length) * 34}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function emoji(ch, x, y, size) { ctx.font = `${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch, x, y); }

  // ---------- 粒子：彩帶、水花、火花、磨屑 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'drop' || p.kind === 'grit') p.vy += 700 * dt;
      else if (p.kind === 'spark') p.vy += 200 * dt;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      ctx.globalAlpha = Math.min(1, a * 2);
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'drop') { ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 0.7, p.r, 0, 0, 7); ctx.fill(); }
      else { ctx.fillStyle = p.col || '#ffe27a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
  }
  function confetti(x, y, k = 1) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(180, 520) * k; puff(x + rnd(-40, 40), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(5, 10), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 26; i++) { const a = rnd(6.28), v = rnd(80, 260); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }

  // ---------- 玩法一：抓偽幣 ----------
  const lvNow = () => M.level(cg.lv);
  const hasTool = (t) => lvNow().tools.includes(t);
  /** 畫面上每個地方的位置（跟著畫布大小算）。 */
  function layout() {
    const top = -VH / 2, bot = VH / 2, side = Math.min(VW * 0.33, 300), bx = Math.min(VW * 0.3, 270);
    const tray = { x: 0, y: top + 150, r: 68 }, toolY = top + VH * 0.505;
    return {
      beltY: tray.y, beltX0: -VW / 2, beltX1: -70, queueX: -150,
      tray,
      scale: { x: -side, y: toolY, r: 90 }, edge: { x: 0, y: toolY, r: 82 }, tank: { x: side, y: toolY, r: 90 },
      accept: { x: -bx, y: bot - 74, r: 74 }, reject: { x: bx, y: bot - 74, r: 74 },
    };
  }
  const COIN_R = 44;
  function resetMint() {
    seedN++;
    Object.assign(cg, { s: M.start(cg.lv, seedN), stage: 'ready', demo: false, auto: false, think: 0.6, stars: 0, newBest: false, endT: 0, slow: 0, lastMsg: null });
    cg.flies = []; cg.marks = []; cg.mood = []; parts.length = 0;
    const P = layout(); Object.assign(cg.coin, { x: P.beltX0, y: P.beltY, at: 'belt', drag: null, fly: null, wob: 0 });
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetMint(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startMint(demo = false) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetMint();
    cg.demo = !!demo; cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetMint(); startMint(); }
  function demo() { if (cg.stage === 'play') return; resetMint(); startMint(true); }
  const playerCan = () => cg.stage === 'play' && !cg.demo && !cg.auto;
  /** 玩家的動作：做一種檢查，或把硬幣分到國庫／沒收。 */
  function doTest(tool) {
    if (!playerCan()) return;
    ac();
    const s = cg.s;
    if (!hasTool(tool)) { floatText(T('這一關還沒有這個工具', 'Not unlocked yet'), 0, -60); return; }
    if (s.tests[tool]) { floatText(T('這個已經檢查過了', 'Already checked'), 0, -60); return; }
    if (s.busy) return;
    M.act(s, { test: tool });
  }
  function doSort(choice) { if (!playerCan() || !M.canAct(cg.s)) return; ac(); M.act(cg.s, { sort: choice }); }
  function toolPos(tool) { const P = layout(); return tool === 'ring' ? P.tray : P[tool]; }
  /** 讀數的事件：畫面、聲音、隊長的話。 */
  function onEvent(ev) {
    const P = layout(), s = cg.s;
    if (ev.e === 'arrive') { coinDrop(); cg.coin.at = 'tray'; cg.coin.wob = 0.5; }
    else if (ev.e === 'testStart') {
      if (ev.tool !== 'ring') cg.coin.at = ev.tool;
      if (ev.tool === 'tank') setTimeout(() => splash(), 180);
      if (ev.tool === 'ring') { const c = M.coinNow(s); if (c.ring === 'clear') clink(c.kind === 'guinea'); else thunk(); cg.coin.wob = 1; }
      if (ev.tool === 'scale') tone('triangle', 300, 260, 0.08, 0.08);
    } else if (ev.e === 'test') {
      const p = toolPos(ev.tool), ok = ev.read.ok;
      if (ev.tool !== 'ring') tone('sine', ok ? 980 : 360, ok ? 980 : 300, 0.12, 0.07);
      if (!ok && ev.tool !== 'ring') floatText(ev.tool === 'scale' ? T('⚖️ 重量不對！', '⚖️ Wrong weight!') : ev.tool === 'tank' ? T('💧 水位不對！', '💧 Wrong water level!') : T('🔍 邊不對！', '🔍 Bad edge!'), p.x, p.y - 20);
      if (ev.tool !== 'ring') cg.coin.at = ev.tool;
    } else if (ev.e === 'sort') {
      const bin = ev.choice === 'accept' ? P.accept : P.reject, c = ev.coin;
      cg.coin.fly = { x0: cg.coin.x, y0: cg.coin.y, x1: bin.x, y1: bin.y - 10, t: 0, coin: c };
      cg.coin.at = 'gone';
      if (ev.correct) {
        if (ev.fake) { setTimeout(() => { stamp(); }, 260); cg.marks.push({ x: bin.x, y: bin.y - 60, t: 0, text: T('🚔 抓到了！', '🚔 Caught!'), good: true }); shake = Math.max(shake, 0.12); }
        else { setTimeout(() => clink(c.kind === 'guinea'), 250); cg.marks.push({ x: bin.x, y: bin.y - 60, t: 0, text: '✓', good: true }); }
      } else {
        cg.lastMsg = { coin: c, reason: ev.fake ? (ev.timeout ? 'late' : 'pass') : 'wrong' };
        setTimeout(() => { buzz(); shake = 0.5; flash = 0.4; }, 260);
        const face = ev.fake ? '😡' : '😭';
        cg.mood.push({ x: bin.x + (ev.fake ? 0 : 0), y: bin.y - 40, t: 0, face });
        cg.marks.push({ x: bin.x, y: bin.y - 70, t: 0, text: ev.fake ? (ev.timeout ? T('⏰ 來不及！假幣溜走了', '⏰ Too late! A fake slipped by') : T('😡 這是假錢！', '😡 That was fake!')) : T('😭 我的錢是真的！', '😭 My coin was real!'), good: false });
        if (!cg.demo) unlock('clippers');
      }
      if (ev.timeout && !ev.correct) floatText(T('⏰ 時間到', '⏰ Time up'), 0, P.tray.y);
    } else if (ev.e === 'win') finishMint('win');
    else if (ev.e === 'fail') finishMint('fail');
  }
  function finishMint(res) {
    const s = cg.s; cg.endT = 0;
    if (res === 'win') {
      cg.stage = 'win'; cg.stars = M.stars(s);
      setTimeout(() => { confetti(0, layout().tray.y, 1); fanfare(); }, 350);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-coinhunt-stars', best); }
        if (lvNow().id === 'edge') unlock('recoin');
        if (lvNow().id === 'water') unlock('archimedes');
        if (lvNow().id === 'chaloner') unlock('chaloner');
      }
    } else {
      cg.stage = 'fail';
      setTimeout(() => { tone('sawtooth', 300, 90, 0.8, 0.12); try { if (!reduce && navigator.vibrate) navigator.vibrate([120, 60, 200]); } catch { /* 沒關係 */ } }, 500);
    }
    renderPanel();
  }
  function stepMint(dt) {
    stepParts(dt);
    const s = cg.s, P = layout();
    if (cg.stage === 'play') {
      if (cg.demo || cg.auto) {
        cg.think -= dt;
        if (cg.think <= 0) { const a = M.autopilot(s); if (a) { M.act(s, a); cg.think = cg.demo ? 0.75 : 0.45; } }
      }
      const before = s.ct;
      M.step(s, dt);
      const left = lvNow().patience - s.ct;
      if (s.gap <= 0 && left < 1.6 && Math.floor(left * 4) !== Math.floor((lvNow().patience - before) * 4)) tick();
      for (const ev of s.events.splice(0)) onEvent(ev);
    } else if (cg.stage === 'win' || cg.stage === 'fail') cg.endT += dt;
    // 硬幣跟著動作移動
    const k = cg.coin;
    if (k.fly) {
      k.fly.t += dt / 0.32;
      if (k.fly.t >= 1) { k.fly = null; }
    }
    if (s.gap > 0 && !s.res) {   // 下一枚從輸送帶滑進來
      const t = 1 - s.gap / M.ARRIVE;
      k.x = mix(P.queueX, P.tray.x, ease(clamp(t, 0, 1))); k.y = P.tray.y;
      k.at = 'belt';
    } else if (!k.drag && k.at !== 'gone') {
      const target = k.at === 'scale' ? { x: P.scale.x, y: P.scale.y - 34 } : k.at === 'edge' ? { x: P.edge.x, y: P.edge.y + 2 } : k.at === 'tank' ? { x: P.tank.x, y: P.tank.y + 30 } : P.tray;
      const f = reduce ? 1 : Math.min(1, dt * 14);
      k.x += (target.x - k.x) * f; k.y += (target.y - k.y) * f;
    }
    k.wob = Math.max(0, k.wob - dt);
    for (const m of cg.marks) m.t += dt; cg.marks = cg.marks.filter((m) => m.t < 1.6);
    for (const m of cg.mood) m.t += dt; cg.mood = cg.mood.filter((m) => m.t < 2.2);
    updateMint();
  }

  // ---------- 畫抓偽幣 ----------
  function drawCoin(c, x, y, r, { alpha = 1, side = true } = {}) {
    if (!c) return;
    const gold = c.kind === 'guinea';
    const R = r * c.dia;
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y);
    // 厚度：底下的影子（胖的假幣比較厚）
    if (side) { const th = 4 + 6 * (c.thick - 1) * 2.2; ctx.fillStyle = gold ? '#8a6418' : '#5d6670'; ctx.beginPath(); ctx.ellipse(0, Math.max(3, th), R, R, 0, 0, 7); ctx.fill(); }
    // 輪廓
    const path = () => {
      ctx.beginPath();
      if (c.edge === 'clipped') {
        const n = 26;
        for (let i = 0; i <= n; i++) { const a = (i / n) * 6.283; const bite = Math.sin(a * 3 + c.id) > 0.55 ? 0.86 : Math.sin(a * 5 + c.id * 2) > 0.8 ? 0.9 : 1; const rr2 = R * bite; i ? ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2) : ctx.moveTo(Math.cos(a) * rr2, Math.sin(a) * rr2); }
        ctx.closePath();
      } else ctx.arc(0, 0, R, 0, 7);
    };
    let c0 = gold ? '#fff1b0' : '#f7f9fb', c1 = gold ? '#e1b74a' : '#c3cad2', c2 = gold ? '#a77a1c' : '#87909b';
    if (c.tint < 0) { c0 = gold ? '#efe0a8' : '#dcdcd6'; c1 = gold ? '#c9a44e' : '#a9aaa3'; c2 = gold ? '#8c7130' : '#777a74'; }   // 錫鉛：比較灰、比較暗
    const g = ctx.createRadialGradient(-R * 0.35, -R * 0.4, R * 0.1, 0, 0, R * 1.05);
    g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, c2);
    path(); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = gold ? '#7a5510' : '#5e6670'; ctx.stroke();
    // 邊上的齒痕
    if (c.edge === 'reeded') { ctx.strokeStyle = gold ? '#8a6418aa' : '#6b7480aa'; ctx.lineWidth = 1.4; for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.283; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.stroke(); } }
    // 內圈和頭像（簡單的側臉＋假髮）
    ctx.strokeStyle = gold ? '#a77a1c88' : '#7d868f88'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, 0, R * 0.78, 0, 7); ctx.stroke();
    ctx.fillStyle = gold ? '#c9952e' : '#9aa3ad';
    ctx.beginPath(); ctx.ellipse(R * 0.06, -R * 0.08, R * 0.26, R * 0.32, 0, 0, 7); ctx.fill();
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-R * 0.14 + Math.sin(i) * R * 0.04, -R * 0.24 + i * R * 0.12, R * 0.12, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(R * 0.3, -R * 0.08); ctx.lineTo(R * 0.4, R * 0.02); ctx.lineTo(R * 0.28, R * 0.06); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-R * 0.35, R * 0.48); ctx.quadraticCurveTo(0, R * 0.2, R * 0.32, R * 0.48); ctx.fill();
    // 亮光
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-R * 0.4, -R * 0.45, R * 0.22, R * 0.1, -0.7, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawRoom() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#2a1f1a'); g.addColorStop(0.5, '#3a2a1e'); g.addColorStop(1, '#22170f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 石牆（倫敦塔裡的鑄幣廠）
    ctx.fillStyle = 'rgba(255,240,220,.04)';
    for (let r = 0; r < 12; r++) for (let c = -8; c < 8; c++) { const x = c * 130 + (r % 2) * 65, y = -VH / 2 + r * 60; rr(x + 3, y + 3, 124, 54, 6); ctx.fill(); }
    // 窗戶的光
    ctx.fillStyle = 'rgba(255,220,150,.06)'; ctx.beginPath(); ctx.moveTo(VW * 0.18, -VH / 2); ctx.lineTo(VW * 0.32, -VH / 2); ctx.lineTo(VW * 0.12, VH / 2); ctx.lineTo(-VW * 0.08, VH / 2); ctx.fill();
    // 木頭桌子
    const P = layout(), ty = P.tray.y + 40;
    const tg = ctx.createLinearGradient(0, ty, 0, VH / 2); tg.addColorStop(0, '#6b4524'); tg.addColorStop(1, '#3d2513');
    ctx.fillStyle = tg; ctx.fillRect(-VW / 2, ty, VW, VH / 2 - ty);
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 2; for (let y = ty + 40; y < VH / 2; y += 46) { ctx.beginPath(); ctx.moveTo(-VW / 2, y); ctx.lineTo(VW / 2, y + 6); ctx.stroke(); }
    ctx.fillStyle = '#7c5530'; ctx.fillRect(-VW / 2, ty - 6, VW, 10);
  }
  function drawBelt() {
    const P = layout(), y = P.beltY, s = cg.s;
    ctx.fillStyle = '#2b2b30'; rr(P.beltX0 - 20, y + 18, P.beltX1 - P.beltX0 + 20, 40, 20); ctx.fill();
    ctx.fillStyle = '#44444c'; rr(P.beltX0 - 20, y + 14, P.beltX1 - P.beltX0 + 20, 14, 7); ctx.fill();
    // 會動的條紋（輸送帶在跑）
    const run = (cg.stage === 'play' ? time * 90 : 0) % 40;
    ctx.strokeStyle = '#5d5d68'; ctx.lineWidth = 3;
    for (let x = P.beltX0 - 20 + run; x < P.beltX1 - 10; x += 40) { ctx.beginPath(); ctx.moveTo(x, y + 16); ctx.lineTo(x - 8, y + 26); ctx.stroke(); }
    for (const xx of [P.beltX0, P.beltX1 - 20]) { ctx.fillStyle = '#6a6a74'; ctx.beginPath(); ctx.arc(xx, y + 40, 15, 0, 7); ctx.fill(); ctx.fillStyle = '#2b2b30'; ctx.beginPath(); ctx.arc(xx, y + 40, 5, 0, 7); ctx.fill(); }
    // 排隊的硬幣（下一枚、再下一枚……），下一枚滑進來的時候大家往前一格
    const shift = s.gap > 0 && !s.res ? ease(clamp(1 - s.gap / M.ARRIVE, 0, 1)) * 80 : 0;
    for (let k = 0; k < 5; k++) {
      const c = s.coins[s.i + 1 + k]; if (!c) break;
      const x = P.queueX - (k + 1) * 80 + shift;
      if (x < P.beltX0 - 40) break;
      drawCoin(c, x, y, COIN_R * 0.72, { alpha: 0.95 });
    }
  }
  function drawTray() {
    const P = layout(), t = P.tray, s = cg.s;
    ctx.fillStyle = '#5b1a22'; ctx.beginPath(); ctx.ellipse(t.x, t.y + 8, t.r + 6, t.r * 0.9 + 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7d2530'; ctx.beginPath(); ctx.ellipse(t.x, t.y, t.r, t.r * 0.9, 0, 0, 7); ctx.fill();
    // 輸送帶的時間：圈圈慢慢變短，快沒了就變紅
    if (cg.stage === 'play' && s.gap <= 0 && !s.res) {
      const f = clamp(1 - s.ct / lvNow().patience, 0, 1);
      ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(t.x, t.y, t.r + 14, 0, 7); ctx.stroke();
      ctx.strokeStyle = f > 0.5 ? '#7be495' : f > 0.25 ? '#ffd34d' : '#ff5a4a';
      ctx.beginPath(); ctx.arc(t.x, t.y, t.r + 14, -Math.PI / 2, -Math.PI / 2 + f * 6.283); ctx.stroke(); ctx.lineCap = 'butt';
    }
    // 密度（秤和水槽都量過才知道）
    if (s.tests.scale && s.tests.tank) {
      const c = M.coinNow(s), d = M.density(c), std = M.STD[c.kind].rho, ok = Math.abs(d / std - 1) < 0.05;
      label(T(`密度 ${d.toFixed(1)}（標準 ${std}）`, `Density ${d.toFixed(1)} (std ${std})`), t.x + t.r + 20, t.y + t.r - 6, { size: narrow ? 11.5 : 13, color: ok ? '#bff5cf' : '#ffb4a8', align: 'left' });
    }
  }
  function station(x, y, r, title, active, locked) {
    ctx.fillStyle = active ? 'rgba(148,223,225,.16)' : 'rgba(0,0,0,.18)';
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.setLineDash([8, 8]); ctx.lineWidth = 2.5; ctx.strokeStyle = active ? '#94dfe1' : 'rgba(255,255,255,.18)'; ctx.stroke(); ctx.setLineDash([]);
    if (locked) { ctx.globalAlpha = 0.6; emoji('🔒', x, y, 40); ctx.globalAlpha = 1; }
  }
  function drawScale(P) {
    const p = P.scale, s = cg.s, rd = s.tests.scale, busy = s.busy?.tool === 'scale', on = hasTool('scale');
    station(p.x, p.y, p.r, '', cg.coin.drag && on, !on); if (!on) return;
    const c = M.coinNow(s), std = M.STD[c.kind].mass;
    // 指針錶：-30% 到 +30%
    const gx = p.x, gy = p.y + 40, R = 62;
    ctx.fillStyle = '#efe6d2'; ctx.beginPath(); ctx.arc(gx, gy, R, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3d2a18'; ctx.lineWidth = 3; ctx.stroke();
    const ang = (dev) => Math.PI * 1.5 + clamp(dev / 0.3, -1, 1) * (Math.PI / 2) * 0.92;
    ctx.strokeStyle = '#3fbf68'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(gx, gy, R - 10, ang(-M.TOL.scale), ang(M.TOL.scale)); ctx.stroke();
    ctx.strokeStyle = '#e8553e'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(gx, gy, R - 10, ang(-0.3), ang(-0.08)); ctx.stroke(); ctx.beginPath(); ctx.arc(gx, gy, R - 10, ang(0.08), ang(0.3)); ctx.stroke();
    let dev = -0.3;
    if (busy) { const k = 1 - s.busy.t / s.busy.max; dev = mix(-0.3, c.mass / std - 1, ease(k)) + Math.sin(time * 30) * 0.03 * (1 - k); }
    else if (rd) dev = rd.dev;
    const a = ang(dev);
    ctx.strokeStyle = '#1e1208'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(a) * (R - 6), gy + Math.sin(a) * (R - 6)); ctx.stroke();
    ctx.fillStyle = '#1e1208'; ctx.beginPath(); ctx.arc(gx, gy, 6, 0, 7); ctx.fill();
    // 秤盤
    ctx.fillStyle = '#b9822f'; ctx.fillRect(gx - 4, p.y - 26, 8, 30);
    ctx.fillStyle = '#d9a441'; ctx.beginPath(); ctx.ellipse(gx, p.y - 26, 64, 13, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7a5214'; ctx.lineWidth = 2; ctx.stroke();
    label(rd ? `${rd.v.toFixed(2)} g ${rd.ok ? '✓' : '✗'}` : `⚖️ ${T('秤重', 'Weigh')}`, p.x, p.y + p.r + 16, { size: narrow ? 13 : 15, color: rd ? (rd.ok ? '#bff5cf' : '#ffb4a8') : '#fff3d6' });
    label(T(`標準 ${std.toFixed(1)} g`, `standard ${std.toFixed(1)} g`), p.x, p.y + p.r + 16 + (narrow ? 15 : 17) / cam.s, { size: narrow ? 10.5 : 12, color: '#d8c7a8', weight: 600 });
  }
  function drawEdge(P) {
    const p = P.edge, s = cg.s, rd = s.tests.edge, busy = s.busy?.tool === 'edge', on = hasTool('edge');
    station(p.x, p.y, p.r, '', cg.coin.drag && on, !on); if (!on) return;
    const c = M.coinNow(s), gold = c.kind === 'guinea';
    // 放大鏡的鏡片：裡面放大看硬幣的邊
    const lx = p.x, ly = p.y - 6, R = 58;
    ctx.strokeStyle = '#3d2a18'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lx + R * 0.7, ly + R * 0.7); ctx.lineTo(lx + R * 1.25, ly + R * 1.25); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, R, 0, 7); ctx.clip();
    ctx.fillStyle = '#1c2a38'; ctx.fillRect(lx - R, ly - R, R * 2, R * 2);
    if (rd || busy) {
      const k = busy ? ease(1 - s.busy.t / s.busy.max) : 1;
      ctx.globalAlpha = k;
      // 硬幣的側面：一條寬寬的金屬帶
      const gg = ctx.createLinearGradient(0, ly - 24, 0, ly + 24); gg.addColorStop(0, gold ? '#fff1b0' : '#f2f4f7'); gg.addColorStop(0.5, gold ? '#d9ad44' : '#b9c1ca'); gg.addColorStop(1, gold ? '#8f6618' : '#7d868f');
      ctx.fillStyle = gg; ctx.fillRect(lx - R, ly - 24, R * 2, 48);
      if (c.edge === 'reeded') { ctx.strokeStyle = gold ? '#7a5510' : '#4f5761'; ctx.lineWidth = 3; for (let x = lx - R; x < lx + R; x += 9) { ctx.beginPath(); ctx.moveTo(x, ly - 24); ctx.lineTo(x, ly + 24); ctx.stroke(); } }
      else if (c.edge === 'smooth') { ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1; for (let x = lx - R; x < lx + R; x += 5) { ctx.beginPath(); ctx.moveTo(x, ly - 24); ctx.lineTo(x + 30, ly + 24); ctx.stroke(); } }
      else { // 被剪掉：齒痕只剩一半，還有一個缺口
        ctx.strokeStyle = gold ? '#7a5510' : '#4f5761'; ctx.lineWidth = 3; for (let x = lx - R; x < lx - 6; x += 9) { ctx.beginPath(); ctx.moveTo(x, ly - 24); ctx.lineTo(x, ly + 24); ctx.stroke(); }
        ctx.fillStyle = '#1c2a38'; ctx.beginPath(); ctx.moveTo(lx - 4, ly - 26); ctx.lineTo(lx + R, ly - 26); ctx.lineTo(lx + R, ly + 4); ctx.lineTo(lx + 18, ly + 10); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ff7a62'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx - 4, ly - 24); ctx.lineTo(lx + 18, ly + 10); ctx.lineTo(lx + R, ly + 4); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else { ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.ellipse(lx - 18, ly - 22, 26, 12, -0.6, 0, 7); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = '#c89b3c'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(lx, ly, R, 0, 7); ctx.stroke();
    const txt = rd ? (rd.v === 'reeded' ? T('齒痕完整 ✓', 'Milled edge ✓') : rd.v === 'smooth' ? T('齒痕被磨平 ✗', 'Filed smooth ✗') : T('邊被剪掉 ✗', 'Clipped ✗')) : `🔍 ${T('看邊', 'Edge')}`;
    label(txt, p.x, p.y + p.r + 16, { size: narrow ? 13 : 15, color: rd ? (rd.ok ? '#bff5cf' : '#ffb4a8') : '#fff3d6' });
  }
  function drawTank(P) {
    const p = P.tank, s = cg.s, rd = s.tests.tank, busy = s.busy?.tool === 'tank', on = hasTool('tank');
    station(p.x, p.y, p.r, '', cg.coin.drag && on, !on); if (!on) return;
    const c = M.coinNow(s), v0 = M.vol0(c.kind);
    const x0 = p.x - 40, w = 80, top = p.y - 78, bot = p.y + 62;
    // 水位：放大很多倍，標準硬幣的水位在紅線（vol/v0＝1）
    // 放大很多倍的量筒：還沒放硬幣時水在 startY；放進硬幣後升高，真幣剛好停在紅線，每多 1% 體積多升 2.2 格
    const lineY = p.y - 14, startY = p.y + 40;
    const lvl = (ratio) => lineY - (ratio - 1) * 220;
    let wy = startY;
    if (busy) { const k = ease(clamp((1 - s.busy.t / s.busy.max) * 1.4, 0, 1)); wy = mix(startY, lvl(c.vol / v0), k) + Math.sin(time * 18) * 3 * (1 - k); }
    else if (rd) wy = lvl(c.vol / v0);
    if (wy < top + 4 && (rd || busy) && Math.random() < 0.3) puff(x0 + rnd(w), top, rnd(-60, 60), rnd(-120, -40), 'drop', rnd(3, 6), 0.7);   // 水滿出來了！
    wy = clamp(wy, top + 4, bot);
    ctx.fillStyle = 'rgba(120,200,255,.42)'; ctx.fillRect(x0, wy, w, bot - wy);
    ctx.fillStyle = 'rgba(200,240,255,.7)'; ctx.fillRect(x0, wy - 2, w, 4);
    // 綠色範圍＋紅線（真幣應該停在這裡）
    const y1 = lvl(1 + M.TOL.tank), y2 = lvl(1 - M.TOL.tank), yr = lvl(1);
    ctx.fillStyle = 'rgba(63,191,104,.35)'; ctx.fillRect(x0 - 10, y1, w + 20, y2 - y1);
    ctx.strokeStyle = '#ff5a4a'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(x0 - 14, yr); ctx.lineTo(x0 + w + 14, yr); ctx.stroke(); ctx.setLineDash([]);
    // 玻璃杯
    ctx.strokeStyle = 'rgba(230,245,255,.85)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x0, bot); ctx.lineTo(x0 + w, bot); ctx.lineTo(x0 + w, top); ctx.stroke();
    ctx.strokeStyle = 'rgba(230,245,255,.5)'; ctx.lineWidth = 1.5; for (let k = 0; k < 7; k++) { const yy = bot - 12 - k * 16; ctx.beginPath(); ctx.moveTo(x0 + w - 14, yy); ctx.lineTo(x0 + w, yy); ctx.stroke(); }
    label(rd ? `${rd.v.toFixed(2)} cm³ ${rd.ok ? '✓' : '✗'}` : `💧 ${T('泡水', 'Water')}`, p.x, p.y + p.r + 16, { size: narrow ? 13 : 15, color: rd ? (rd.ok ? '#bff5cf' : '#ffb4a8') : '#fff3d6' });
    label(T(`紅線＝真幣 ${v0.toFixed(2)} cm³`, `red line = genuine ${v0.toFixed(2)} cm³`), p.x, p.y + p.r + 16 + (narrow ? 15 : 17) / cam.s, { size: narrow ? 10.5 : 12, color: '#d8c7a8', weight: 600 });
  }
  function drawBins(P) {
    const s = cg.s, drag = !!cg.coin.drag;
    // 國庫：木箱＋金幣
    const a = P.accept;
    station(a.x, a.y, a.r, '', drag, false);
    ctx.fillStyle = '#7a4a1c'; rr(a.x - 62, a.y - 30, 124, 70, 10); ctx.fill();
    ctx.fillStyle = '#8f5a25'; rr(a.x - 66, a.y - 46, 132, 22, 8); ctx.fill();
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 4; ctx.strokeRect(a.x - 62, a.y - 30, 124, 70);
    ctx.fillStyle = '#d9a441'; ctx.fillRect(a.x - 8, a.y - 30, 16, 22);
    label(T('💰 放行（國庫）', '💰 Pass (Treasury)'), a.x, a.y - 66, { size: narrow ? 12.5 : 14.5, color: '#fff3d6' });
    // 沒收：鐵籠
    const r = P.reject;
    station(r.x, r.y, r.r, '', drag, false);
    ctx.fillStyle = '#2e3640'; rr(r.x - 60, r.y - 44, 120, 84, 8); ctx.fill();
    ctx.strokeStyle = '#8e9aa7'; ctx.lineWidth = 5; for (let x = r.x - 44; x <= r.x + 44; x += 22) { ctx.beginPath(); ctx.moveTo(x, r.y - 44); ctx.lineTo(x, r.y + 40); ctx.stroke(); }
    ctx.strokeRect(r.x - 60, r.y - 44, 120, 84);
    const caught = s.caught;
    for (let k = 0; k < Math.min(caught, 8); k++) { ctx.fillStyle = '#c3cad2'; ctx.beginPath(); ctx.ellipse(r.x - 36 + (k % 4) * 24, r.y + 28 - Math.floor(k / 4) * 10, 10, 5, 0, 0, 7); ctx.fill(); }
    label(T('🚔 沒收（假幣）', '🚔 Seize (fake)'), r.x, r.y - 66, { size: narrow ? 12.5 : 14.5, color: '#fff3d6' });
    // 分好的時候跳出來的字和表情
    for (const m of cg.marks) { const k = m.t / 1.6; ctx.globalAlpha = 1 - k; label(m.text, m.x, m.y - k * 60, { size: narrow ? 15 : 19, color: m.good ? '#bff5cf' : '#ffb4a8', weight: 900 }); ctx.globalAlpha = 1; }
    for (const m of cg.mood) { const k = m.t / 2.2, b = Math.abs(Math.sin(m.t * 10)) * 14 * (1 - k); ctx.globalAlpha = 1 - k * k; emoji(m.face, m.x + Math.sin(m.t * 12) * 8, m.y - 40 - b, 54); ctx.globalAlpha = 1; }
  }
  function drawHud() {
    screen();
    const s = cg.s, lv = lvNow(), f = narrow ? 13 : 15, y = 22;
    ctx.font = `800 ${f}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
    const put = (text, x, col = '#fff3d6') => { ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(8,10,20,.85)'; ctx.strokeText(text, x, y); ctx.fillStyle = col; ctx.fillText(text, x, y); return x + ctx.measureText(text).width + (narrow ? 10 : 16); };
    let x = 10;
    x = put('❤️'.repeat(Math.max(0, s.hearts)) + '🖤'.repeat(M.HEARTS - Math.max(0, s.hearts)), x);
    x = put(`🪙 ${Math.min(s.i, s.coins.length)}/${s.coins.length}`, x);
    x = put(`🚔 ${s.caught}/${M.fakesIn(s)}`, x);
    if (x + 60 < cw - 56) put(`⏱ ${s.t.toFixed(1)}${T('秒', 's')}`, x, s.t > lv.par ? '#ffb4a8' : '#cfe3f1');
    world();
  }
  function drawMint() {
    drawRoom();
    const P = layout();
    drawBelt(); drawTray(); drawScale(P); drawEdge(P); drawTank(P); drawBins(P);
    // 現在的硬幣
    const s = cg.s, k = cg.coin;
    if (k.fly) { const t = ease(clamp(k.fly.t, 0, 1)); drawCoin(k.fly.coin, mix(k.fly.x0, k.fly.x1, t), mix(k.fly.y0, k.fly.y1, t) - Math.sin(t * Math.PI) * 90, COIN_R * (1 - t * 0.5)); }
    if (!s.res && k.at !== 'gone' && (cg.stage === 'play' || cg.stage === 'ready')) {
      const c = s.coins[s.i], wob = k.wob > 0 ? Math.sin(time * 40) * 4 * k.wob : 0;
      if (k.at === 'tank' && (s.busy?.tool === 'tank' || s.tests.tank)) { ctx.save(); ctx.beginPath(); ctx.rect(P.tank.x - 40, P.tank.y - 60, 80, 122); ctx.clip(); ctx.globalAlpha = 0.85; drawCoin(c, k.x + wob, k.y, COIN_R * 0.62, { side: false }); ctx.restore(); }
      else if (k.at === 'edge' && (s.busy?.tool === 'edge' || s.tests.edge)) drawCoin(c, k.x - 66 + wob, k.y + 52, COIN_R * 0.5);
      else drawCoin(c, k.x + wob, k.y, k.drag ? COIN_R * 1.12 : COIN_R);
      // 敲敲聽：聲波
      if (s.busy?.tool === 'ring' || (s.tests.ring && k.wob > 0)) { const clr = c.ring === 'clear'; ctx.strokeStyle = clr ? 'rgba(255,240,170,.8)' : 'rgba(170,170,170,.7)'; ctx.lineWidth = 3; for (let n = 0; n < (clr ? 3 : 1); n++) { const rr2 = COIN_R + 14 + ((time * 120 + n * 26) % 70); ctx.globalAlpha = 1 - (rr2 - COIN_R) / 90; ctx.beginPath(); ctx.arc(k.x, k.y, rr2, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(k.x, k.y, rr2, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke(); } ctx.globalAlpha = 1; }
      if (s.tests.ring && !k.drag) label(s.tests.ring.ok ? T('🔔 叮～清脆 ✓', '🔔 Ting~ clear ✓') : T('🔔 咚，悶悶的 ✗', '🔔 Thunk, dull ✗'), P.tray.x + P.tray.r + 20, P.tray.y - 30, { size: narrow ? 13 : 15, color: s.tests.ring.ok ? '#bff5cf' : '#ffb4a8', align: 'left' });
      // 提示：第一關第一枚，畫一個手指往秤拖
      if (cg.stage === 'play' && !cg.demo && cg.lv === 0 && s.i === 0 && !s.busy && !s.tests.scale && s.gap <= 0 && !k.drag) {
        const t = (time % 1.6) / 1.6, hx = mix(P.tray.x, P.scale.x, ease(t)), hy = mix(P.tray.y, P.scale.y - 30, ease(t));
        ctx.globalAlpha = 1 - t * 0.6; emoji('👆', hx + 14, hy + 30, 44); ctx.globalAlpha = 1;
      }
      if (cg.stage === 'play' && hasTool('ring') && !s.tests.ring && s.gap <= 0 && !k.drag && k.at === 'tray' && cg.lv === 3 && s.i < 2) label(T('👆 點一下敲敲聽', '👆 Tap to ring'), P.tray.x, P.tray.y - COIN_R - 22, { size: narrow ? 12 : 14, color: '#ffe27a' });
    }
    // 結束畫面
    if (cg.stage === 'fail') {
      const k2 = clamp(cg.endT / 0.6, 0, 1);
      screen(); ctx.fillStyle = `rgba(60,10,10,${0.35 * k2})`; ctx.fillRect(0, 0, cw, ch); world();
      for (let i = 0; i < 9; i++) { const x = -VW / 2 + 60 + i * (VW - 120) / 8, b = Math.abs(Math.sin(time * 9 + i)) * 26; ctx.globalAlpha = k2; emoji(['😡', '😠', '🤬', '😭', '🥖'][i % 5], x, VH / 2 - 60 - b, 46); }
      ctx.globalAlpha = 1;
      label(T('市場大亂！', 'Chaos in the market!'), 0, P.tray.y - 30, { size: narrow ? 26 : 36, color: '#ffd1c4', weight: 900 });
    }
    if (cg.stage === 'win') {
      const k2 = clamp(cg.endT / 0.5, 0, 1);
      ctx.globalAlpha = k2;
      if (lvNow().id === 'chaloner') {
        ctx.fillStyle = '#1b2230'; rr(-120, P.tray.y - 110, 240, 170, 14); ctx.fill();
        emoji('🎩', 0, P.tray.y - 58, 50); emoji('😩', 0, P.tray.y - 10, 60);
        ctx.strokeStyle = '#9aa7b3'; ctx.lineWidth = 7; for (let x = -100; x <= 100; x += 33) { ctx.beginPath(); ctx.moveTo(x, P.tray.y - 110); ctx.lineTo(x, P.tray.y + 60); ctx.stroke(); }
        label(T('⛓️ 偽幣之王落網！', '⛓️ King of Coiners caught!'), 0, P.tray.y + 86, { size: narrow ? 20 : 28, color: '#ffe27a', weight: 900 });
      } else label(T('✔ 結案！', '✔ Case closed!'), 0, P.tray.y, { size: narrow ? 28 : 40, color: '#ffe27a', weight: 900 });
      ctx.globalAlpha = 1;
    }
    drawParts();
    if (flash > 0) { screen(); ctx.fillStyle = `rgba(255,60,40,${flash * 0.5})`; ctx.fillRect(0, 0, cw, ch); world(); }
    drawHud();
  }

  // ---------- 玩法二：磨鏡片 ----------
  function scopeLayout() {
    const portrait = VH >= 800;
    return portrait ? { view: { x: 0, y: -VH / 2 + 170, r: 140 }, tubeY: VH / 2 - 210, portrait } : { view: { x: VW / 2 - 150, y: -VH / 2 + 140, r: 112 }, tubeY: 150, portrait };
  }
  const LENS_X = -440;   // 透鏡在畫面上的位置（模型的 x＝0）
  const eyeMin = () => (sc.stage === 'long' ? 1400 : 330), eyeMax = () => (sc.stage === 'long' ? 1760 : 560);
  const lensF0 = () => (sc.stage === 'long' ? M.LENS.long : M.LENS.short);
  /** 長鏡筒放不進畫面：縮小畫。 */
  const lensScale = () => (sc.stage === 'long' ? (VW * 0.45 + 440 - 40) / 1800 : 1);
  const eyeScreenX = () => LENS_X + sc.eye * lensScale();
  function scopeBlur() {
    if (sc.stage === 'lens' || sc.stage === 'long') return M.lensBlur(sc.eye, lensF0());
    const b = M.mirrorBlur(sc.sag); return { r: b, g: b, b };
  }
  function setScopeStage(st) {
    sc.stage = st; sc.found = 0; sc.view = 'star'; parts.length = 0;
    if (st === 'lens') sc.eye = 340; if (st === 'long') sc.eye = 1420;
    if (st === 'mirror') { sc.sag = 0; }
    pop(640, 0.1); renderPanel();
  }
  function nudgeEye(d) { if (sc.stage !== 'lens' && sc.stage !== 'long') return; sc.eye = clamp(sc.eye + d, eyeMin(), eyeMax()); }
  function recast() { sc.sag = 0; setGrind(false); burst('lowpass', 600, 80, 0.8, 0.4); tone('sine', 120, 60, 0.5, 0.3); for (let i = 0; i < 30; i++) puff(M.TUBE.mirrorX + 20, scopeLayout().tubeY, rnd(-200, 60), rnd(-260, -40), 'spark', rnd(2, 5), rnd(0.4, 1), i % 2 ? '#ff9a3d' : '#ffe27a'); sc.found = 0; renderPanel(); }
  function lookJupiter() { if (sc.stage !== 'mirror' || M.mirrorState(sc.sag) !== 'ok') return; sc.stage = 'sky'; sc.view = 'jupiter'; ding(); setTimeout(() => fanfare(), 200); confetti(scopeLayout().view.x, scopeLayout().view.y, 0.8); scopeDone.done = true; save('kidsci-coinhunt-scope', scopeDone); unlock('telescope'); renderPanel(); }
  function scopeDemo() {
    if (sc.stage === 'sky' || sc.stage === 'done') return;
    sc.auto = true; renderPanel();
  }
  function grindBy(dist) {
    if (sc.stage !== 'mirror') return;
    const was = M.mirrorState(sc.sag);
    sc.sag = M.grind(sc.sag, dist);
    const now = M.mirrorState(sc.sag);
    if (Math.random() < Math.min(1, dist / 30)) { const L2 = scopeLayout(); puff(M.TUBE.mirrorX + 14, L2.tubeY + rnd(-50, 50), rnd(20, 140), rnd(-120, 0), 'grit', rnd(1.5, 3), rnd(0.3, 0.7), '#d8c09a'); }
    if (was !== now) { if (now === 'ok') { ding(); floatText(T('對焦了！', 'In focus!'), scopeLayout().view.x, scopeLayout().view.y); } else if (now === 'over') { buzz(); floatText(T('磨過頭了！', 'Too deep!'), M.TUBE.mirrorX - 200, scopeLayout().tubeY - 120); } renderPanel(); }
  }
  function stepScope(dt) {
    stepParts(dt);
    if (sc.auto) {
      if (sc.stage === 'lens' || sc.stage === 'long') {
        const bx = M.lensBest(lensF0()).x; sc.eye += clamp(bx - sc.eye, -dt * 160, dt * 160);
      } else if (sc.stage === 'mirror') {
        if (M.mirrorState(sc.sag) === 'over') recast();
        else if (M.mirrorFocus(sc.sag) > M.FOCUS_TARGET) { const d = dt * 420 * (M.mirrorFocus(sc.sag) > M.FOCUS_TARGET + 120 ? 1 : 0.4); grindBy(d); setGrind(true); }
        else { setGrind(false); }
      }
    }
    if (sc.holding && sc.stage === 'mirror') { const was = M.mirrorState(sc.sag); sc.sag = M.grindHold(sc.sag, dt); if (Math.random() < dt * 20) puff(M.TUBE.mirrorX + 14, scopeLayout().tubeY + rnd(-50, 50), rnd(20, 140), rnd(-120, 0), 'grit', rnd(1.5, 3), rnd(0.3, 0.7), '#d8c09a'); const now = M.mirrorState(sc.sag); if (was !== now) { if (now === 'ok') { ding(); floatText(T('對焦了！', 'In focus!'), scopeLayout().view.x, scopeLayout().view.y); } else if (now === 'over') { buzz(); floatText(T('磨過頭了！', 'Too deep!'), M.TUBE.mirrorX - 200, scopeLayout().tubeY - 120); } renderPanel(); } }
    // 找最清楚的位置：停在最好的地方附近 0.6 秒就算找到
    if (sc.stage === 'lens' || sc.stage === 'long') {
      const bx = M.lensBest(lensF0()).x, near = Math.abs(sc.eye - bx) < (sc.stage === 'long' ? 14 : 8);
      if (near) { sc.found += dt; if (sc.found >= 0.6 && sc.found - dt < 0.6) { ding(); floatText(sc.stage === 'lens' ? T('最清楚了……可是有彩色的邊！', 'Sharpest… but with coloured fringes!') : T('彩色的邊變小了！', 'The fringes got smaller!'), 0, scopeLayout().tubeY - 140); if (sc.stage === 'lens') scopeDone.lens = true; else scopeDone.long = true; save('kidsci-coinhunt-scope', scopeDone); if (sc.auto) sc.auto = false; renderPanel(); } }
      else if (sc.found < 0.6) sc.found = 0;
    }
    if (sc.auto && sc.stage === 'mirror' && M.mirrorState(sc.sag) === 'ok') { sc.auto = false; setGrind(false); renderPanel(); }
    updateScope();
  }
  // ---------- 畫磨鏡片 ----------
  const RGB = { r: '#ff4d4d', g: '#5dff7a', b: '#5b8cff' };
  function drawView(L2) {
    const v = L2.view, b = scopeBlur(), wob = sc.stage === 'long' ? Math.sin(time * 2.3) * 9 + Math.sin(time * 5.1) * 4 : 0;
    ctx.save();
    ctx.fillStyle = '#05070d'; ctx.beginPath(); ctx.arc(v.x, v.y, v.r, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(v.x, v.y, v.r, 0, 7); ctx.clip();
    for (let i = 0; i < 26; i++) { ctx.fillStyle = `rgba(255,255,255,${0.2 + (i % 3) * 0.15})`; ctx.fillRect(v.x - v.r + ((i * 97) % (v.r * 2)), v.y - v.r + ((i * 53) % (v.r * 2)), 1.6, 1.6); }
    ctx.globalCompositeOperation = 'lighter';
    const cx = v.x + wob, cy = v.y + wob * 0.6;
    if (sc.view === 'jupiter') {
      // 木星和四顆伽利略衛星
      const jg = ctx.createRadialGradient(cx - 8, cy - 8, 4, cx, cy, 30); jg.addColorStop(0, '#fff1d6'); jg.addColorStop(1, '#c79a6a');
      ctx.fillStyle = jg; ctx.beginPath(); ctx.arc(cx, cy, 28, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(150,90,50,.6)'; ctx.fillRect(cx - 27, cy - 8, 54, 5); ctx.fillRect(cx - 26, cy + 6, 52, 4);
      ctx.fillStyle = '#fff'; for (const [dx, r] of [[-92, 3], [-55, 3.4], [48, 3], [100, 3.6]]) { ctx.beginPath(); ctx.arc(cx + dx, cy + Math.sin(dx) * 4, r, 0, 7); ctx.fill(); }
    } else {
      const k = sc.stage === 'mirror' || sc.stage === 'sky' ? 1.2 : 1.6;
      for (const c of M.COLORS) { const r = 3 + b[c] * k; const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, RGB[c]); g.addColorStop(0.7, RGB[c] + 'aa'); g.addColorStop(1, RGB[c] + '00'); ctx.fillStyle = g; ctx.globalAlpha = Math.min(1, 9 / r + 0.25); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    ctx.strokeStyle = '#c89b3c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(v.x, v.y, v.r, 0, 7); ctx.stroke();
    label(sc.view === 'jupiter' ? T('🪐 木星和 4 顆衛星', '🪐 Jupiter and 4 moons') : T('👁️ 從目鏡看到的星星', '👁️ The star in the eyepiece'), v.x, v.y + v.r + 18, { size: narrow ? 12 : 14, color: '#fff3d6' });
  }
  function drawLensScope(L2) {
    const y = L2.tubeY, ks = lensScale(), f0 = lensF0(), D = M.LENS.D, x0 = LENS_X;
    // 鏡筒
    const len = (eyeMax() + 60) * ks, wob = sc.stage === 'long' ? Math.sin(time * 2.3) * 0.018 : 0;
    ctx.save(); ctx.translate(x0, y); ctx.rotate(wob);
    ctx.fillStyle = '#3a2a1c'; rr(-10, -D / 2 - 18, len, D + 36, 12); ctx.fill();
    ctx.fillStyle = '#4b3524'; rr(-10, -D / 2 - 18, len, 14, 7); ctx.fill();
    ctx.fillStyle = '#120d0a'; ctx.fillRect(-4, -D / 2 - 4, len - 12, D + 8);
    // 光線：每條光通過透鏡後，紅綠藍各走到自己的焦點
    ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      const yi = (i / 2) * (D / 2 - 6);
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.moveTo(-260, yi); ctx.lineTo(0, yi); ctx.stroke();
      for (const c of M.COLORS) {
        const f = M.lensFocus(f0, c) * ks, ex = sc.eye * ks, endY = yi * (1 - ex / f);
        ctx.strokeStyle = RGB[c] + 'aa'; ctx.beginPath(); ctx.moveTo(0, yi); ctx.lineTo(ex, endY); ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    // 焦點的小點
    for (const c of M.COLORS) { ctx.fillStyle = RGB[c]; ctx.beginPath(); ctx.arc(M.lensFocus(f0, c) * ks, 0, 4, 0, 7); ctx.fill(); }
    // 透鏡
    ctx.fillStyle = 'rgba(170,220,255,.55)'; ctx.beginPath(); ctx.ellipse(0, 0, 14, D / 2 + 6, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#d6efff'; ctx.lineWidth = 2; ctx.stroke();
    // 目鏡（可以拖）
    const ex = sc.eye * ks;
    ctx.fillStyle = '#c89b3c'; rr(ex - 9, -D / 2 - 40, 18, D + 80, 6); ctx.fill();
    ctx.restore();
    const sx2 = x0 + ex, glow = 0.5 + 0.5 * Math.sin(time * 5);
    ctx.fillStyle = `rgba(255,226,122,${0.25 + glow * 0.3})`; ctx.beginPath(); ctx.arc(sx2, y - D / 2 - 60, 26, 0, 7); ctx.fill();
    emoji('👁️', sx2, y - D / 2 - 60, 30);
    label('◀ ▶', sx2, y + D / 2 + 58, { size: 16, color: '#ffe27a' });
    label(T('🔍 玻璃透鏡', '🔍 Glass lens'), x0, y + D / 2 + 58, { size: narrow ? 12 : 14 });
    if (sc.stage === 'long') label(T('鏡筒好長、會晃！', 'A long, wobbly tube!'), x0 + 380, y - D / 2 - 40, { size: narrow ? 12 : 14, color: '#ffd1c4' });
    // 星光從左邊進來
    emoji('⭐', -VW / 2 + 34, y - 40 + Math.sin(time) * 4, 30);
  }
  function drawMirrorScope(L2) {
    const y = L2.tubeY, mx = M.TUBE.mirrorX, fx = M.TUBE.flatX, r = M.TUBE.r, f = M.mirrorFocus(sc.sag), st = M.mirrorState(sc.sag);
    const front = -420;
    ctx.fillStyle = '#3a2a1c'; rr(front, y - r - 22, mx - front + 40, 2 * r + 44, 12); ctx.fill();
    ctx.fillStyle = '#120d0a'; ctx.fillRect(front + 6, y - r - 8, mx - front + 20, 2 * r + 16);
    // 目鏡（在鏡筒的旁邊，副鏡把光往上送）
    ctx.fillStyle = '#c89b3c'; rr(fx - 16, y - r - 70, 32, 56, 6); ctx.fill();
    emoji('👁️', fx, y - r - 96, 30);
    // 光線：平行的星光 → 主鏡 → 反射到焦點
    const sagDraw = Math.min(60, sc.sag * 14);
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      const yi = (i / 2) * (r - 8), mxi = mx - sagDraw * (1 - (yi / r) ** 2);
      ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.moveTo(front - 120, y + yi); ctx.lineTo(mxi, y + yi); ctx.stroke();
      // 反射：往焦點走，到副鏡的位置
      const k = isFinite(f) ? (mx - fx) / f : 0, yAtFlat = yi * (1 - k);
      const hit = Math.abs(yAtFlat) < 26;
      ctx.strokeStyle = hit ? 'rgba(255,240,170,.85)' : 'rgba(255,255,255,.35)';
      ctx.beginPath(); ctx.moveTo(mxi, y + yi); ctx.lineTo(fx, y + yAtFlat); ctx.stroke();
      if (hit) { ctx.beginPath(); ctx.moveTo(fx, y + yAtFlat); ctx.lineTo(fx + yAtFlat * 0.3, y - r - 20); ctx.stroke(); }
    }
    if (isFinite(f) && f < 2000) { const px = mx - f; ctx.fillStyle = st === 'ok' ? '#7be495' : '#ffe27a'; ctx.beginPath(); ctx.arc(px, y, 6, 0, 7); ctx.fill(); if (px > front - 40) label(T('焦點', 'focus'), px, y + r + 8 + 10 / cam.s, { size: 12, color: st === 'ok' ? '#bff5cf' : '#ffe27a' }); }
    // 平面副鏡（45 度）
    ctx.strokeStyle = '#d6efff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(fx - 18, y + 18); ctx.lineTo(fx + 18, y - 18); ctx.stroke();
    // 主鏡：磨過的凹面（深度畫得很誇張）
    ctx.fillStyle = '#b08d57';
    ctx.beginPath(); ctx.moveTo(mx + 30, y - r - 6); ctx.lineTo(mx - 2, y - r - 6); ctx.quadraticCurveTo(mx - sagDraw * 2, y, mx - 2, y + r + 6); ctx.lineTo(mx + 30, y + r + 6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx - 2, y - r - 6); ctx.quadraticCurveTo(mx - sagDraw * 2, y, mx - 2, y + r + 6); ctx.stroke();
    // 磨鏡的手（提示可以來回拖）
    if (sc.stage === 'mirror' && st !== 'ok') { const t = Math.sin(time * 4); ctx.globalAlpha = 0.85; emoji('✋', mx + 60, y + t * 40, 40); ctx.globalAlpha = 1; label(T('↕ 來回磨', '↕ Rub to grind'), mx + 60, y + r + 50, { size: narrow ? 12 : 14, color: '#ffe27a' }); }
    label(T('🪞 金屬凹面鏡', '🪞 Metal mirror'), mx - 20, y - r - 44, { size: narrow ? 12 : 14 });
    label(T(`焦距 ${isFinite(f) && f < 5000 ? (f * M.CM_PER_UNIT).toFixed(1) : '∞'} 公分（目標 15）`, `Focal length ${isFinite(f) && f < 5000 ? (f * M.CM_PER_UNIT).toFixed(1) : '∞'} cm (aim: 15)`), -60, y + r + 8 + 32 / cam.s, { size: narrow ? 13 : 15, color: st === 'ok' ? '#bff5cf' : st === 'over' ? '#ffb4a8' : '#fff3d6' });
    emoji('⭐', -VW / 2 + 34, y - r - 30 + Math.sin(time) * 4, 30);
  }
  function drawScope() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#0b1230'); g.addColorStop(1, '#1a1426'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    const L2 = scopeLayout();
    if (sc.stage === 'lens' || sc.stage === 'long') drawLensScope(L2); else drawMirrorScope(L2);
    drawView(L2);
    drawParts();
    // 左上角：現在在做什麼
    screen();
    const step = { lens: 1, long: 2, mirror: 3, sky: 4 }[sc.stage] || 4;
    ctx.font = `800 ${narrow ? 13 : 15}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(8,10,20,.85)';
    const tt = `${T('任務', 'Task')} ${step}/4`; ctx.strokeText(tt, 10, 22); ctx.fillStyle = '#ffe27a'; ctx.fillText(tt, 10, 22);
    world();
  }

  // ---------- 版面 ----------
  const whyFake = (c) => `${T('那是', 'It was a')} <b>${lang ? L(castName(c)).toLowerCase() : L(castName(c))}</b>${T('：', ': ')}${L(TYPE_TEXT[c.type].why)}`;
  function mintTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'win') return cg.demo ? T('看到了嗎？<b>一項不對就沒收，該做的檢查都過了才放行。</b>換你！', 'See? <b>If any check fails, seize it; pass it only when every check you need is fine.</b> Your turn!') : L(CLEAR[lv.id]);
    if (cg.stage === 'fail') {
      const m = cg.lastMsg, base = m ? L(FAIL[m.reason]) : '';
      const why = m ? (m.reason === 'wrong' ? L(REAL_FIX) : whyFake(m.coin)) : '';
      return `${base} ${why}${cg.fresh === 'clippers' ? T(' 你拿到一張<b>收集卡</b>：剪幣狂潮！', ' You got a <b>card</b>: the clipping craze!') : ''}`;
    }
    if (cg.demo) return T('看隊長示範：<b>先做最快、最有用的檢查，有一項不對就沒收。</b>', 'Watch the Captain: <b>do the quickest, most useful checks first, and seize the coin if any check fails.</b>');
    const m = cg.lastMsg;
    if (m && m.fresh) return `${L(FAIL[m.reason])} ${m.reason === 'wrong' ? L(REAL_FIX) : whyFake(m.coin)}`;
    if (s.gap > 0) return T('下一枚來了……', 'Here comes the next coin…');
    const c = M.coinNow(s);
    if (s.busy) return s.busy.tool === 'tank' ? T('撲通！看水位停在哪裡……', 'Splash! Watch where the water stops…') : s.busy.tool === 'scale' ? T('看指針……', 'Watch the needle…') : s.busy.tool === 'edge' ? T('放大看邊緣……', 'Zooming in on the edge…') : T('仔細聽……', 'Listen carefully…');
    const bad = Object.values(s.tests).find((r) => !r.ok);
    if (bad) return T('有一項不對！快把它丟進 <b>🚔 沒收</b>！', 'Something is wrong! Throw it into <b>🚔 Seize</b>!');
    const need = M.plan(cg.lv).filter((t) => !s.tests[t]);
    if (Object.keys(s.tests).length && !need.length) return T('全部都對！拖進 <b>💰 國庫</b>放行。', 'All good! Drag it into the <b>💰 Treasury</b>.');
    const kindTxt = L(KIND_TEXT[c.kind]);
    if (lv.id === 'chaloner' && c.kind === 'guinea' && !Object.keys(s.tests).length) return T(`金色的是<b>${kindTxt}</b>：標準 8.4 公克，比銀幣重、體積小，綠色範圍和紅線都會換！`, `The gold one is a <b>${kindTxt}</b>: 8.4 g, heavier than a shilling but smaller, so the green zone and red line change!`);
    if (lvNow().patience - s.ct < 1.8) return T('<b>快一點！</b>輸送帶要把它推走了！', '<b>Hurry!</b> The belt is about to push it on!');
    if (Object.keys(s.tests).length) return T(`這一項過了。還要檢查別的嗎？（${need.map((t) => TOOL_TEXT[t].ico).join(' ')}）`, `That one passed. Check anything else? (${need.map((t) => TOOL_TEXT[t].ico).join(' ')})`);
    return T(`一枚<b>${kindTxt}</b>。把它拖到工具上檢查！`, `A <b>${kindTxt}</b>. Drag it onto a tool to check it!`);
  }
  function scopeTalk() {
    const st = sc.stage;
    if (st === 'lens') return scopeDone.lens && sc.found >= 0.6 ? T('最清楚的地方，星星還是有<b>紅紅藍藍的邊</b>！因為玻璃讓每種顏色的光<b>折射得不一樣</b>，焦點不在同一個地方，這叫<b>色差</b>。', 'Even at the sharpest spot the star has <b>red and blue fringes</b>! Glass bends each colour of light by a <b>different amount</b>, so the colours focus in different places. This is <b>chromatic aberration</b>.') : T('這是用<b>玻璃透鏡</b>做的望遠鏡。<b>左右拖 👁️ 目鏡</b>，找到星星最清楚的地方！看看紅、綠、藍三種光的焦點。', 'This telescope uses a <b>glass lens</b>. <b>Drag the 👁️ eyepiece left and right</b> to find where the star is sharpest! Look at the red, green and blue focus points.');
    if (st === 'long') return sc.found >= 0.6 ? T('彩色的邊變小了，可是鏡筒<b>超長、一吹風就晃</b>！以前的天文學家真的做過幾十公尺長的望遠鏡。牛頓想：<b>能不能不用透鏡？</b>', 'The fringes are smaller, but the tube is <b>huge and wobbles in the wind</b>! Astronomers really built telescopes tens of metres long. Newton wondered: <b>what if we skip the lens?</b>') : T('以前的人把<b>鏡筒拉得很長</b>，彩色的邊看起來會小一點。再<b>拖目鏡</b>找最清楚的地方！', 'People used to make the <b>tube very long</b> so the fringes look smaller. <b>Drag the eyepiece</b> to find the sharpest spot again!');
    if (st === 'mirror') {
      const ms = M.mirrorState(sc.sag);
      if (ms === 'over') return T('<b>磨過頭了！</b>鏡子太凹，光還沒到小平面鏡就聚在一起了。只好重新鑄一個鏡坯（熔化金屬很燙很危險，小朋友不要自己做）。', '<b>Too deep!</b> The mirror is too curved, so the light meets before it reaches the small flat mirror. Time to cast a new blank (molten metal is dangerously hot: kids, never try this).');
      if (ms === 'ok') return T('<b>對焦了！</b>反射的時候，每種顏色的光角度都一樣，聚在<b>同一個點</b>，星星又小又白，<b>沒有彩色的邊</b>！', '<b>In focus!</b> When light reflects, every colour bounces at the same angle and meets at <b>one point</b>: a tiny white star with <b>no coloured fringes</b>!');
      const f = M.mirrorFocus(sc.sag);
      if (f < M.FOCUS_TARGET + 160) return T('快到了！<b>慢慢磨</b>，現在換細砂了，焦點快落在小平面鏡上。', 'Nearly there! <b>Grind gently</b>: fine grit now, and the focus is almost on the small flat mirror.');
      return T('牛頓的辦法：用<b>金屬凹面鏡</b>反射光。<b>在鏡子上來回拖</b>（或按住「磨鏡子」），把它磨凹，讓焦點剛好落在 45 度的<b>小平面鏡</b>上。', 'Newton’s idea: <b>reflect</b> the light with a <b>curved metal mirror</b>. <b>Rub back and forth on the mirror</b> (or hold “Grind”) to hollow it until the focus lands right on the small <b>45° flat mirror</b>.');
    }
    return T('<b>看到木星的衛星了！</b>牛頓 1668 年做的望遠鏡大約 15 公分長，卻能放大大約 40 倍。今天的哈伯、韋伯太空望遠鏡也是用<b>反射鏡</b>。⚠️ 千萬不要用望遠鏡看太陽！', '<b>You can see Jupiter’s moons!</b> Newton’s 1668 telescope was about 15 cm long yet magnified about 40 times. Today’s Hubble and Webb space telescopes also use <b>mirrors</b>. ⚠️ Never look at the Sun through a telescope!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('牛頓收集卡', 'Newton cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() {
    const playing = tab === 'mint' ? cg.stage === 'play' || cg.stage === 'ready' : sc.stage !== 'sky';
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'mint') {
      const lv = lvNow(), top = unlockedLevel(), st = cg.stage, s = cg.s;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🔍 ${T('開工！抓偽幣', 'Start! Catch the fakes')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="tools" role="group" aria-label="${T('檢查工具', 'Checking tools')}">${M.TOOLS.map((t) => `<button type="button" class="pm" data-tool="${t}" ${!hasTool(t) || cg.demo ? 'disabled' : ''}><span class="big">${hasTool(t) ? TOOL_TEXT[t].ico : '🔒'}</span><span>${L(TOOL_TEXT[t].name)}</span></button>`).join('')}</div>
          <div class="sorts"><button type="button" class="cta pass" id="accept" ${cg.demo ? 'disabled' : ''}>💰 ${T('放行', 'Pass')}</button><button type="button" class="cta seize" id="reject" ${cg.demo ? 'disabled' : ''}>🚔 ${T('沒收', 'Seize')}</button></div>
          <p class="keys">${T('也可以把硬幣直接拖到畫面上的工具和箱子。鍵盤：1 秤重、2 看邊、3 泡水、4 敲敲，← 放行、→ 沒收', 'You can also drag the coin onto the tools and boxes. Keyboard: 1 weigh, 2 edge, 3 water, 4 ring, ← pass, → seize')}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : lv.id === 'chaloner' ? '⛓️' : '🏅'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('結案！', 'Case closed!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 過關　★ 一次都沒抓錯　★ ${lv.par} 秒內（你用了 ${s.t.toFixed(1)} 秒）`, `★ Clear it　★ No mistakes　★ Within ${lv.par} s (you took ${s.t.toFixed(1)} s)`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：磨鏡片 →', 'Next: grind a mirror →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再來一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startMint());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('scope'));
      $('#accept')?.addEventListener('click', () => doSort('accept'));
      $('#reject')?.addEventListener('click', () => doSort('reject'));
      panel.querySelectorAll('[data-tool]').forEach((b) => { b.onclick = () => doTest(b.dataset.tool); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      mintKey = ''; updateMint();
    } else {
      const st = sc.stage, ms = M.mirrorState(sc.sag);
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'lens' || st === 'long' ? `<div class="pad two"><button class="pm" id="eyeL" type="button"><span class="big">◀</span><span>${T('目鏡往前', 'Eyepiece in')}</span></button><button class="pm" id="eyeR" type="button"><span class="big">▶</span><span>${T('目鏡往後', 'Eyepiece out')}</span></button></div>` : ''}
        ${st === 'lens' && sc.found >= 0.6 ? `<button class="cta next" id="tolong" type="button">📏 ${T('把鏡筒拉長試試看 →', 'Try a longer tube →')}</button>` : ''}
        ${st === 'long' && sc.found >= 0.6 ? `<button class="cta next" id="tomirror" type="button">🪞 ${T('換牛頓的辦法：凹面鏡 →', 'Newton’s way: a curved mirror →')}</button>` : ''}
        ${st === 'mirror' && ms !== 'ok' ? `<button class="cta hold" id="grind" type="button" ${ms === 'over' ? 'disabled' : ''}>🪨 ${T('按住磨鏡子', 'Hold to grind')}</button>` : ''}
        ${st === 'mirror' && ms === 'over' ? `<button class="cta" id="recast" type="button">🔥 ${T('重新鑄一個鏡坯', 'Cast a new blank')}</button>` : ''}
        ${st === 'mirror' && ms === 'ok' ? `<button class="cta next" id="jupiter" type="button">🔭 ${T('對準木星！', 'Point it at Jupiter!')}</button>` : ''}
        ${st === 'sky' ? `<div class="badge"><span class="big">🔭</span><b>${T('磨鏡大師', 'Mirror maker')}</b><span>${T('做出沒有彩色邊的望遠鏡！', 'A telescope with no colour fringes!')}</span></div>
          <p class="fact">🎧 ${T(`牛頓用三稜鏡把白光分成彩虹，才知道玻璃會讓顏色分開：聽 <a href="${C26}">C.26</a>；萬有引力在 <a href="${C25}">C.25</a>。`, `Newton split white light into a rainbow with a prism, which showed him that glass separates colours: listen to <a href="${C26}">C.26</a>. Gravity is in <a href="${C25}">C.25</a>.`)}</p>
          <button class="ghost" id="scopeagain" type="button">⟲ ${T('再磨一次', 'Grind again')}</button>` : ''}
        ${st !== 'sky' && !sc.auto ? `<button class="ghost wide" id="sdemo" type="button">👀 ${T('看隊長示範這一步', 'Watch the Captain do this step')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${scopeDone.lens ? 'done' : ''}">${T('玻璃透鏡：找到最清楚的地方（看見彩色的邊）', 'Glass lens: find the sharpest spot (and see the fringes)')}</li>
          <li class="${scopeDone.long ? 'done' : ''}">${T('把鏡筒拉長：彩色的邊變小，但好笨重', 'Longer tube: smaller fringes, but clumsy')}</li>
          <li class="${scopeDone.done || ms === 'ok' || st === 'sky' ? 'done' : ''}">${T('磨出凹面鏡，讓光聚在小平面鏡上', 'Grind a curved mirror to focus on the small flat mirror')}</li>
          <li class="${scopeDone.done ? 'done' : ''}">${T('用牛頓望遠鏡看木星的衛星', 'See Jupiter’s moons with Newton’s telescope')}</li>
        </ul>
        ${dexHtml()}`;
      bindHold($('#eyeL'), (on) => { sc.held = on ? -1 : 0; });
      bindHold($('#eyeR'), (on) => { sc.held = on ? 1 : 0; });
      bindHold($('#grind'), (on) => { sc.holding = on; setGrind(on); });
      $('#tolong')?.addEventListener('click', () => setScopeStage('long'));
      $('#tomirror')?.addEventListener('click', () => setScopeStage('mirror'));
      $('#recast')?.addEventListener('click', recast);
      $('#jupiter')?.addEventListener('click', lookJupiter);
      $('#scopeagain')?.addEventListener('click', () => setScopeStage('lens'));
      $('#sdemo')?.addEventListener('click', scopeDemo);
      scopeKey = ''; updateScope();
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
  let mintKey = '', scopeKey = '';
  function updateMint() {
    if (tab !== 'mint' || !$('#talk')) return;
    const s = cg.s;
    // 抓錯之後，隊長的解釋留到下一枚檢查完
    if (cg.lastMsg && !cg.lastMsg.fresh && cg.lastMsg.seenAt === undefined) { cg.lastMsg.fresh = true; cg.lastMsg.seenAt = s.i; }
    if (cg.lastMsg && cg.lastMsg.fresh && (s.i > cg.lastMsg.seenAt || Object.keys(s.tests).length)) cg.lastMsg.fresh = false;
    const talk = mintTalk();
    const key = `${talk}|${cg.stage}|${s.busy?.tool}|${Object.keys(s.tests).join()}|${lang}|${s.hearts}`;
    if (key === mintKey) return; mintKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const can = playerCan() && M.canAct(s);
    document.querySelectorAll('[data-tool]').forEach((b) => { const t = b.dataset.tool; b.classList.toggle('used', !!s.tests[t]); b.classList.toggle('bad', !!s.tests[t] && !s.tests[t].ok); b.classList.toggle('busy', s.busy?.tool === t); b.toggleAttribute('aria-disabled', !can || !!s.tests[t]); });
    const bad = Object.values(s.tests).some((r) => !r.ok);
    $('#reject')?.classList.toggle('alert', bad);
    canvas?.setAttribute('aria-label', T(`皇家鑄幣廠的檢查台。${L(LEVEL_TEXT[lvNow().id].name)}：第 ${Math.min(s.i + 1, s.coins.length)} / ${s.coins.length} 枚，信用還有 ${s.hearts}。`, `The Royal Mint checking table. ${L(LEVEL_TEXT[lvNow().id].name)}: coin ${Math.min(s.i + 1, s.coins.length)} of ${s.coins.length}, ${s.hearts} hearts left.`));
  }
  function updateScope() {
    if (tab !== 'scope' || !$('#talk')) return;
    const talk = scopeTalk();
    const key = `${talk}|${sc.stage}|${M.mirrorState(sc.sag)}|${sc.found >= 0.6}|${lang}`;
    if (key === scopeKey) return; scopeKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', sc.stage === 'mirror' || sc.stage === 'sky' ? T('牛頓的反射望遠鏡：凹面鏡把星光反射到小平面鏡，再送到目鏡。', 'Newton’s reflector: the curved mirror sends starlight to a small flat mirror and on to the eyepiece.') : T('玻璃透鏡的望遠鏡：紅、綠、藍光的焦點不在同一個地方。', 'A glass-lens telescope: red, green and blue light focus in different places.'));
  }
  function noteVis() { const n = $('.stage-note'); if (n) n.hidden = tab === 'mint'; }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetMint();
    tab = next; $('#float').replaceChildren(); parts.length = 0; sc.holding = false; sc.held = 0; setGrind(false);
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    fit(); renderPanel(); noteVis();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  // ---------- 拖拉 ----------
  const ptr = { id: null, x0: 0, y0: 0, moved: 0, mode: null, lastY: 0, lastX: 0 };
  function evPos(e) { const r = canvas.getBoundingClientRect(); return { x: wx(e.clientX - r.left), y: wy(e.clientY - r.top) }; }
  const near = (p, q, r) => Math.hypot(p.x - q.x, p.y - q.y) < r;
  /** 在畫面上某個位置放開／點一下，對應到哪個工具或箱子。 */
  function zoneAt(p) {
    const P = layout();
    for (const z of ['scale', 'edge', 'tank', 'accept', 'reject']) if (near(p, P[z], P[z].r + 10)) return z;
    return null;
  }
  function useZone(z) { if (!z) return false; if (z === 'accept' || z === 'reject') doSort(z); else doTest(z); return true; }
  function onDown(e) {
    ac();
    const p = evPos(e);
    ptr.id = e.pointerId; ptr.x0 = p.x; ptr.y0 = p.y; ptr.moved = 0; ptr.mode = null; ptr.lastX = p.x; ptr.lastY = p.y;
    if (tab === 'mint') {
      if (cg.stage === 'ready') { startMint(); return; }
      if (!playerCan() || !M.canAct(cg.s)) return;
      const k = cg.coin;
      if (k.at !== 'gone' && near(p, k, COIN_R * 1.5)) { ptr.mode = 'coin'; k.drag = { dx: k.x - p.x, dy: k.y - p.y }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      else ptr.mode = 'zone';
    } else {
      const L2 = scopeLayout();
      if (sc.stage === 'lens' || sc.stage === 'long') { ptr.mode = 'eye'; sc.auto = false; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } moveEye(p); }
      else if (sc.stage === 'mirror' && M.mirrorState(sc.sag) !== 'over' && p.x > M.TUBE.mirrorX - 180 && Math.abs(p.y - L2.tubeY) < 160) { ptr.mode = 'rub'; sc.auto = false; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
    }
  }
  function moveEye(p) { sc.eye = clamp((p.x - LENS_X) / lensScale(), eyeMin(), eyeMax()); }
  function onMove(e) {
    if (ptr.id !== e.pointerId) return;
    const p = evPos(e);
    ptr.moved += Math.hypot(p.x - ptr.lastX, p.y - ptr.lastY);
    if (ptr.mode === 'coin' && cg.coin.drag) { cg.coin.x = p.x + cg.coin.drag.dx; cg.coin.y = p.y + cg.coin.drag.dy; }
    else if (ptr.mode === 'eye') moveEye(p);
    else if (ptr.mode === 'rub') { const d = Math.hypot(p.x - ptr.lastX, p.y - ptr.lastY); grindBy(d); setGrind(true); clearTimeout(ptr.rubT); ptr.rubT = setTimeout(() => setGrind(false), 120); }
    ptr.lastX = p.x; ptr.lastY = p.y;
  }
  function onUp(e) {
    if (ptr.id !== e.pointerId) return;
    const p = evPos(e), k = cg.coin;
    if (ptr.mode === 'coin') {
      k.drag = null;
      if (ptr.moved < 14) { if (hasTool('ring') && !cg.s.tests.ring) doTest('ring'); else { k.wob = 0.4; if (!hasTool('ring')) floatText(T('把我拖到工具上！', 'Drag me onto a tool!'), k.x, k.y - 70); } }
      else if (!useZone(zoneAt({ x: k.x, y: k.y }))) { /* 放在空的地方：回到原來的位置 */ }
    } else if (ptr.mode === 'zone' && ptr.moved < 14) useZone(zoneAt(p));
    else if (ptr.mode === 'rub') setGrind(false);
    ptr.id = null; ptr.mode = null;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('牛頓的跨界神操作', 'Newton the all-rounder')}</p>
          <h1>${T('牛頓<em>抓偽幣</em>', 'Newton’s <em>coin hunt</em>')}</h1>
          <p class="sub">${T('牛頓晚年當上皇家鑄幣廠的督察，抓剪邊幣、抓偽幣集團。用秤、放大鏡和阿基米德的水槽，分出真假硬幣！再磨一面鏡子，做出牛頓的反射望遠鏡。', 'Late in life, Newton became Warden of the Royal Mint and hunted clippers and coiners. Use a scale, a magnifier and Archimedes’ water tank to tell real coins from fakes! Then grind a mirror and build Newton’s reflecting telescope.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="mint" aria-selected="${tab === 'mint'}"><span class="n">1</span><span class="t">🪙 ${T('抓偽幣', 'Catch the fakes')}<small>${T('重量、齒痕、排開的水', 'Weight, edges and water')}</small></span></button>
          <button type="button" role="tab" data-tab="scope" aria-selected="${tab === 'scope'}"><span class="n">2</span><span class="t">🔭 ${T('磨鏡片', 'Grind a mirror')}<small>${T('透鏡的彩色邊 vs 反射鏡', 'Lens fringes vs a mirror')}</small></span></button>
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
          <h2>${T('牛頓的三個跨界神操作', 'Three of Newton’s other big ideas')}</h2>
          <div class="steps">
            <article><div class="ico">🔭</div><h3>${T('反射望遠鏡', 'The reflecting telescope')}</h3><p>${T('玻璃透鏡讓每種顏色的光折射得不一樣，星星會有彩色的邊（<b>色差</b>），以前只好把望遠鏡做得好長好長。牛頓改用<b>金屬凹面鏡</b>反射光：反射時每種顏色的角度都一樣，就沒有彩色的邊。1668 年他自己調合金、磨鏡子，做出大約 15 公分長的小望遠鏡。', 'A glass lens bends each colour of light by a different amount, so stars get coloured fringes (<b>chromatic aberration</b>), and telescopes had to be made very long. Newton used a <b>curved metal mirror</b> instead: every colour reflects at the same angle, so there are no fringes. In 1668 he mixed the metal and ground the mirror himself, making a little telescope about 15 cm long.')}</p></article>
            <article><div class="ico">📈</div><h3>${T('微積分', 'Calculus')}</h3><p>${T('行星的速度每一瞬間都在變，舊的數學算不出來。牛頓發明了「流數術」：<b>微分</b>像放大鏡，把變化切成很小很小的片段，算出這一瞬間有多快；<b>積分</b>反過來，把所有小片段加起來，算出一共走了多遠。德國的萊布尼茲也在差不多的時候想出了微積分。', 'A planet’s speed changes every instant, and the old maths could not handle it. Newton invented his “method of fluxions”: <b>differentiation</b> is like a magnifier that slices change into tiny pieces to find how fast something is going at one instant, and <b>integration</b> adds all the pieces back up to find how far it went. Leibniz in Germany came up with calculus at about the same time.')}</p></article>
            <article><div class="ico">🪙</div><h3>${T('鑄幣廠神探', 'Detective at the Mint')}</h3><p>${T('1696 年牛頓當上皇家鑄幣廠的督察，那時舊銀幣被剪得很嚴重，英國把舊錢全收回來，重做成機器壓、邊上有<b>齒痕</b>的新硬幣（<b>大改幣</b>）。牛頓親自問證人、追查偽幣集團，1699 年把「偽幣之王」查洛納送上法庭。真幣和假幣可以用<b>重量</b>、<b>邊緣</b>和<b>密度</b>（重量 ÷ 體積）分出來。', 'In 1696 Newton became Warden of the Royal Mint. Old silver coins were badly clipped, so England called in all the old money and remade it as machine-struck coins with <b>milled edges</b> (the <b>Great Recoinage</b>). Newton questioned witnesses and chased counterfeit gangs himself, and in 1699 brought the “King of Coiners”, William Chaloner, to trial. Real and fake coins can be told apart by <b>weight</b>, <b>edge</b> and <b>density</b> (weight ÷ volume).')}</p></article>
          </div>
          <p class="more">${T('牛頓說過：「如果我看得比別人更遠，那是因為我站在巨人的肩膀上。」他也說自己像在海邊玩耍的孩子，偶爾撿到漂亮的貝殼，眼前還有一大片沒發現的真理之海。好奇、動手做、保持謙虛，就是科學家的祕密。', 'Newton wrote: “If I have seen further, it is by standing on the shoulders of giants.” He also said he felt like a child playing on the seashore, finding the odd pretty shell while the great ocean of truth lay undiscovered before him. Curiosity, hands-on work and humility: that is the scientist’s secret.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：反射望遠鏡和色差、微積分的放大鏡和拼圖、皇家鑄幣廠的剪幣狂潮和偽幣之王，還有硬幣邊上的齒痕。', 'This experiment game goes with this episode of Science Good Listen: the reflecting telescope and chromatic aberration, the magnifier and jigsaw of calculus, the clipping craze and the King of Coiners at the Royal Mint, and the milled edges on coins.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島聽這一集', 'Listen on Universe Island')}</a><a class="link-btn alt" href="${C.podcast.island}">🍎 ${T('科學家小鎮', 'Scientists’ Town')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); mintKey = ''; scopeKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) setGrind(false); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel(); noteVis();
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .links')) return;
    if (tab === 'mint') {
      if (cg.stage === 'play') {
        if (t.closest && t.closest('.tools, .sorts') && (e.key === ' ' || e.key === 'Enter')) return;
        const tool = M.TOOLS.find((k) => TOOL_TEXT[k].key === e.key);
        if (tool) { doTest(tool); e.preventDefault(); }
        else if (['ArrowLeft', 'a', 'A'].includes(e.key)) { doSort('accept'); e.preventDefault(); }
        else if (['ArrowRight', 'd', 'D'].includes(e.key)) { doSort('reject'); e.preventDefault(); }
      } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startMint(); e.preventDefault(); }
    } else {
      if (t.closest && t.closest('.pad, .panel button') && (e.key === ' ' || e.key === 'Enter')) return;
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) { sc.held = -1; e.preventDefault(); }
      else if (['ArrowRight', 'd', 'D'].includes(e.key)) { sc.held = 1; e.preventDefault(); }
      else if (e.key === ' ' && sc.stage === 'mirror' && M.mirrorState(sc.sag) !== 'over') { if (!e.repeat) { sc.holding = true; setGrind(true); } e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => {
    if (['ArrowLeft', 'a', 'A', 'ArrowRight', 'd', 'D'].includes(e.key)) sc.held = 0;
    if (e.key === ' ') { if (sc.holding) setGrind(false); sc.holding = false; }
  });
  window.addEventListener('blur', () => { sc.held = 0; sc.holding = false; setGrind(false); if (cg.coin.drag) cg.coin.drag = null; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt); flash = Math.max(0, flash - dt);
      fit(); world();
      if (tab === 'mint') { stepMint(dt); fit(); world(); drawMint(); }
      else { if (sc.held) nudgeEye(sc.held * dt * (sc.stage === 'long' ? 120 : 60)); if (sc.holding && M.mirrorState(sc.sag) === 'over') { sc.holding = false; setGrind(false); } stepScope(dt); world(); drawScope(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetMint(); } else resetMint();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__coinhunt = { cg, sc, M, startMint, retry, demo, selectLevel, setTab, doTest, doSort, setScopeStage, grindBy, recast, lookJupiter, scopeDemo, layout, play(i) { if (i !== undefined) cg.lv = i; resetMint(); cg.auto = true; startMint(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
