'use strict';
// 牛羚大遷徙——帶一群牛羚跟著雨找新草、躲獅子、一起衝過馬拉河（大遷徙），再當一年莽原的管理員（莽原的除草機）。規則和數字來自 gnutrek-model.js。
(() => {
  const C = window.CONFIG, M = window.GnutrekModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'trek';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const hash = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LV = {
    rain: { ico: '🌧️', name: ['跟著雨走', 'Follow the rain'], short: ['跟著雨', 'Rain'] },
    lion: { ico: '🦁', name: ['草叢裡的獅子', 'Lions in the grass'], short: ['獅子', 'Lions'] },
    river: { ico: '🐊', name: ['渡過馬拉河', 'Cross the Mara'], short: ['過河', 'River'] },
    dry: { ico: '🌵', name: ['乾季找雨', 'Dry-season search'], short: ['乾季', 'Dry'] },
    great: { ico: '🐃', name: ['大遷徙', 'The Great Migration'], short: ['大遷徙', 'Migration'] },
  };
  const READY = {
    rain: ['這裡的草都被吃光、曬乾了！<b>點一下畫面</b>，帶牛羚往<b>綠色的新草</b>走。下過雨的地方才有新草。吃到 🌿 滿格就過關，可是 💚 體力用完就輸了。', 'The grass here has been eaten and dried out! <b>Tap the picture</b> to lead the herd to <b>fresh green grass</b>. New grass only grows where it has rained. Fill 🌿 to win, but if 💚 energy runs out you lose.'],
    lion: ['新草就在東北邊，可是草叢裡<b>躲著獅子</b>！獅子專抓<b>落單</b>的。看到獅子衝出來，馬上按 <b>🫂 擠在一起</b>！', 'Fresh grass lies to the north-east, but <b>lions are hiding</b> in the tall grass! They pick on <b>stragglers</b>. When a lion charges, press <b>🫂 Bunch up</b> straight away!'],
    river: ['新草在<b>馬拉河的另一邊</b>，河裡有<b>鱷魚</b>。沿著河岸找<b>水淺、流得慢、岸不陡</b>的地方，大家<b>擠在一起</b>，再按 <b>🌊 一起過河！</b>', 'The fresh grass is <b>across the Mara River</b>, and the river has <b>crocodiles</b>. Find a spot where the water is <b>shallow and slow and the bank is not steep</b>, <b>bunch up</b>, then press <b>🌊 Cross together!</b>'],
    dry: ['乾季到了，到處都是枯草，連雨都<b>看不到</b>！跟著<b>雨的味道</b>（味道線）和畫面邊邊的 <b>⚡ 雷聲</b>找雨。小心獅子！', 'The dry season is here: dead grass everywhere and no rain <b>in sight</b>! Follow the <b>smell of rain</b> (the scent lines) and the <b>⚡ thunder</b> at the edge of the picture. Watch out for lions!'],
    great: ['<b>真正的大遷徙！</b>從南邊的塞倫蓋提出發，先跟著雨吃草、躲開獅子，再找到淺灘<b>大家一起衝過馬拉河</b>，到北邊的新草地。至少要有 44 頭到得了！', '<b>The real Great Migration!</b> Start in the southern Serengeti, follow the rain, dodge the lions, then find the ford and <b>cross the Mara together</b> to the fresh grass in the north. At least 44 must make it!'],
  };
  const FAIL = {
    hungry: ['<b>體力用完了……</b>這裡的草不夠吃，牛羚走不動了。', '<b>Out of energy…</b> There was not enough grass here and the herd could not go on.'],
    lions: ['<b>被獅子抓走太多頭了！</b>散開的時候，邊邊落單的最容易被抓。', '<b>The lions took too many!</b> When the herd is spread out, the stragglers at the edge are easy to catch.'],
    deep: ['<b>水太深、太急了！</b>好多牛羚被水沖走。', '<b>The water was too deep and fast!</b> Many were swept away.'],
    steep: ['<b>河岸太陡了！</b>大家擠下去，跌倒、爬不上來。', '<b>The bank was too steep!</b> They tumbled down in a crowd and could not climb out.'],
    trickle: ['<b>零零星星地過河，鱷魚一頭接一頭地抓！</b>過河拖太久，鱷魚有時間一直抓。', '<b>Crossing a few at a time let the crocodiles catch one after another!</b> The crossing took so long that they had time to keep grabbing.'],
    crocs: ['<b>鱷魚太多了！</b>在河岸走來走去，鱷魚都游過來等你。', '<b>Too many crocodiles!</b> While you wandered along the bank, they all swam over to wait for you.'],
  };
  const FIX = {
    hungry: ['改進：<b>往綠色</b>或<b>味道線</b>的方向走；停下來吃比邊走邊吃飽。', 'Fix: head for <b>green grass</b> or follow the <b>scent lines</b>; standing still to eat fills you up faster.'],
    lions: ['改進：獅子一衝出來就按 <b>🫂 擠在一起</b>；也可以<b>繞開</b>有耳朵的草叢。', 'Fix: press <b>🫂 Bunch up</b> as soon as a lion charges, or <b>go around</b> the grass where you see ears.'],
    deep: ['改進：沿著河岸找<b>有石頭、水是淺藍色</b>的淺灘。', 'Fix: walk along the bank to find the ford, where there are <b>stones and the water is pale blue</b>.'],
    steep: ['改進：找<b>岸邊平平的沙灘</b>，不要從咖啡色的陡壁衝下去。', 'Fix: find a <b>flat sandy bank</b>, not the brown cliffs.'],
    trickle: ['改進：先按 <b>🫂 擠在一起</b>，擠好了再過河，大家一起衝。', 'Fix: press <b>🫂 Bunch up</b> first, then cross when everyone is close together.'],
    crocs: ['改進：<b>直接走到淺灘</b>，擠好就馬上過河，不要讓鱷魚等太久。', 'Fix: <b>go straight to the ford</b> and cross as soon as you are bunched up, before more crocodiles arrive.'],
  };
  const WON = {
    rain: ['<b>吃飽了！</b>下雨的地方長出新草，牛羚就跟著雨走。草吃完了就再搬家，一年繞一大圈。', '<b>Full!</b> New grass grows where it rains, so wildebeest follow the rain. When the grass runs out they move on, in a big loop every year.'],
    lion: ['<b>你保護了整群牛羚！</b>擠在一起，獅子就找不到落單、跟不上的那一頭。', '<b>You protected the herd!</b> Bunched together, there was no straggler for the lions to pick out.'],
    river: ['<b>渡河成功！</b>鱷魚一下子只能抓幾頭，大家一起衝，每一頭被抓到的機會就小很多。', '<b>Across!</b> The crocodiles could only grab a few at once, so when everyone charges together, each one has a much smaller chance of being caught.'],
    dry: ['<b>找到雨了！</b>就算看不到，牛羚也能循著遠方的雨找到新草。', '<b>You found the rain!</b> Even when it is out of sight, wildebeest can find the fresh grass that distant rain brings.'],
    great: ['<b>大遷徙完成！</b>每年一百多萬頭牛羚跟著雨，在坦尚尼亞的塞倫蓋提和肯亞的馬賽馬拉之間繞一大圈。', '<b>The Great Migration is done!</b> Every year more than a million wildebeest follow the rain in a big loop between the Serengeti in Tanzania and the Maasai Mara in Kenya.'],
  };
  const KIND = { shallow: ['淺灘', 'Ford'], deep: ['深水急流', 'Deep & fast'], steep: ['陡岸', 'Steep bank'] };
  const REC = {
    rain: { ico: '🌧️', name: ['跟著雨走', 'Follow the rain'], text: ['牛羚吃的草要下雨才長。雨季在南邊的塞倫蓋提平原生寶寶，草乾了就往北走到肯亞的馬賽馬拉，再繞回來。', 'The grass wildebeest eat only grows after rain. They have their calves on the southern Serengeti plains in the wet season, head north to the Maasai Mara in Kenya when the grass dries, then loop back.'], how: ['過第 1 關', 'Clear level 1'] },
    lion: { ico: '🦁', name: ['落單最危險', 'Stragglers beware'], text: ['獅子、鬣狗常常挑落單、跟不上的動物下手。大家擠在一起，比較不容易被挑中。', 'Lions and hyenas often go after the animal that is alone or falling behind. Staying close together makes it harder to be picked out.'], how: ['失敗一次', 'Fail once'] },
    mara: { ico: '🐊', name: ['馬拉河', 'The Mara River'], text: ['科學家調查發現，2011 到 2015 年，馬拉河平均每年大約有 6,250 頭牛羚淹死。牠們的身體變成魚、鳥和整條河的養分，骨頭還能慢慢養好幾年。', 'Scientists found that from 2011 to 2015 an average of about 6,250 wildebeest drowned in the Mara River each year. Their bodies feed fish, birds and the whole river, and the bones release nutrients for years.'], how: ['過第 3 關', 'Clear level 3'] },
    million: { ico: '🐃', name: ['一百多萬頭', 'Over a million'], text: ['1950 年代末只剩大約 20 萬頭；牛瘟被控制、又有人保護之後，1970 年代末增加到大約 150 萬頭，現在還有一百多萬頭。', 'There were only about 200,000 in the late 1950s. After the cattle disease rinderpest was controlled and the herds were protected, they grew to about 1.5 million by the late 1970s, and today there are still more than a million.'], how: ['過第 5 關', 'Clear level 5'] },
    fire: { ico: '🔥', name: ['吃草的消防隊', 'Grazing firefighters'], text: ['科學家分析塞倫蓋提快 50 年的資料：牛羚變多以後，草被吃短，野火燒的地方變少，樹也變多了。', 'Scientists studied almost 50 years of Serengeti records: as wildebeest numbers grew, the grass was grazed short, less land burned and more trees grew.'], how: ['讓野火燒掉的地不超過 2 塊', 'Keep the fire to 2 plots or fewer'] },
    beetle: { ico: '🪲', name: ['糞金龜', 'Dung beetles'], text: ['糞金龜把新鮮的便便滾走、埋進土裡，便便裡的養分回到土壤，草根就有東西吃。', 'Dung beetles roll fresh dung away and bury it, so its nutrients go back into the soil where grass roots can use them.'], how: ['埋 8 坨便便', 'Bury 8 dung piles'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-gnutrek-records', []).filter((k) => REC[k]);
  let cleared = load('kidsci-gnutrek-levels', []).filter((i) => Number.isInteger(i) && M.LEVELS[i]);
  let yearDone = load('kidsci-gnutrek-year', {}); if (typeof yearDone !== 'object' || !yearDone) yearDone = {};
  const cg = { lv: 0, s: M.start(0), stage: 'ready', tries: 1, fails: 0, demo: false, auto: false, target: null, tight: false, crossReq: false, hint: {}, fresh: null, showRec: null, endT: 0, bankT: 0, acc: 0, seen: {} };
  const yr = { stage: 'ready', y: M.yearStart(true), cmp: null, cmpRes: null, res: null, auto: false, acc: 0, note: '', noteT: 0 };
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-gnutrek-records', records);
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
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, flash = 0;
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小
  let cam = { s: 1, ox: 0, oy: 0 };
  const camv = { cx: 0, cy: 0, s: 0 };       // 現在的鏡頭（會慢慢跟上目標）
  const YVIEW = { x0: -470, x1: 470, y0: -270, y1: 290 };
  function camTarget() {
    if (tab === 'mower') { const w = YVIEW.x1 - YVIEW.x0, h = YVIEW.y1 - YVIEW.y0; return { cx: (YVIEW.x0 + YVIEW.x1) / 2, cy: (YVIEW.y0 + YVIEW.y1) / 2, s: Math.min(cw / w, ch / h) }; }
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return { cx: lv.W / 2, cy: lv.H / 2, s: Math.min(cw / lv.W, ch / lv.H) * 0.98 };
    const small = cw < 520, sc = Math.min(cw / (small ? 540 : 760), ch / (small ? 370 : 520)), hw = cw / 2 / sc, hh = ch / 2 / sc;
    let cx = s.phase === 'cross' ? s.cross.x : s.x, cy = s.phase === 'cross' ? (lv.river.y0 + lv.river.y1) / 2 : s.y;
    cx = lv.W > hw * 2 ? clamp(cx, hw, lv.W - hw) : lv.W / 2;
    cy = lv.H > hh * 2 ? clamp(cy, hh, lv.H - hh) : lv.H / 2;
    return { cx, cy, s: sc };
  }
  function fit() { cam = { s: camv.s, ox: cw / 2 - camv.cx * camv.s, oy: ch / 2 - camv.cy * camv.s }; }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(camv, camTarget()); fit();
  }
  function world() { const j = shake > 0 ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    screen();
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 8 : align === 'right' ? w + 8 : w / 2 + 8, hi = cw - (align === 'right' ? 8 : align === 'left' ? w + 8 : w / 2 + 8);
    const px = clamp(sx(x), lo, Math.max(lo, hi));
    ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, sy(y));
    ctx.fillStyle = color; ctx.fillText(text, px, sy(y));
    world();
  }
  /** 飄出來的字：一樣的字合併（重新開始），不一樣的字往下排，不會疊在一起。 */
  function floatText(text, x, y, cls = '') {
    const box = $('#float'); if (!box) return;
    const live = [...box.children], same = live.find((e) => e.dataset.t === text);
    let top = clamp(sy(y), 56, ch - 60);
    if (same) { top = parseFloat(same.style.top); same.remove(); }
    else if (live.length) { const tops = live.map((e) => parseFloat(e.style.top)); top = Math.max(top, Math.max(...tops) + 50); if (top > ch - 36) top = Math.max(40, Math.min(...tops) - 50); }
    const el = document.createElement('span');
    el.dataset.t = text; el.textContent = text; if (cls) el.className = cls;
    el.style.top = `${top}px`;
    box.append(el);
    const half = Math.min(cw / 2, el.offsetWidth / 2 + 8);
    el.style.left = `${clamp(sx(x), half, cw - half)}px`;
    setTimeout(() => el.remove(), 1500);
  }

  // ---------- 粒子：塵土、水花、彩帶、火花、煙 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 700) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'dust' || p.kind === 'smoke') { p.vx *= 1 - dt * 1.5; p.vy *= 1 - dt * 1.5; p.r += dt * (p.kind === 'smoke' ? 18 : 10); if (p.kind === 'smoke') p.vy -= 10 * dt; }
      else if (p.kind === 'drop') p.vy += 300 * dt;
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vy -= 40 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'dust') { ctx.fillStyle = `rgba(${p.col || '214,190,140'},${0.45 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'smoke') { ctx.fillStyle = `rgba(${p.col || '90,84,80'},${0.5 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'drop') { ctx.fillStyle = `rgba(215,240,255,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = a > 0.5 ? `rgba(255,220,120,${a})` : `rgba(255,120,50,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function confetti(x, y, spread = 40) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 260); puff(x + rnd(-spread, spread), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.4, 2.4), cols[i % cols.length]); }
  }
  function splash(x, y, k = 14) { for (let i = 0; i < k; i++) puff(x + rnd(-8, 8), y, rnd(-70, 70), rnd(-160, -60), 'drop', rnd(1.5, 3.2), rnd(0.5, 0.9)); }
  function dust(x, y, k = 6) { for (let i = 0; i < k; i++) puff(x + rnd(-10, 10), y + rnd(-3, 3), rnd(-30, 30), rnd(-14, 4), 'dust', rnd(3, 7), rnd(0.5, 1.1)); }

  // ---------- 畫動物 ----------
  /** 牛羚（側面）：(0,0) 是腳底，面向 dir（1 右、-1 左）。swim：只露出頭和背。 */
  function drawGnu(x, y, dir, ph, sc = 1, moving = false, swim = false, alpha = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * sc, sc); ctx.globalAlpha = alpha;
    if (!swim) {
      ctx.fillStyle = 'rgba(30,22,10,.22)'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 2.6, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#2b2522'; ctx.lineWidth = 1.7; ctx.lineCap = 'round';
      const sw = moving ? Math.sin(ph) * 3 : 0;
      for (const [lx, s] of [[-6, 1], [-4, -1], [4, -1], [6, 1]]) { ctx.beginPath(); ctx.moveTo(lx, -6); ctx.lineTo(lx + sw * s, 0); ctx.stroke(); }
    }
    const lift = swim ? 4 : 0;
    // 身體：前高後低
    ctx.fillStyle = '#5d554f';
    ctx.beginPath(); ctx.moveTo(-9, -7 + lift); ctx.quadraticCurveTo(-9, -12 + lift, -3, -12 + lift); ctx.quadraticCurveTo(4, -15 + lift, 8, -12 + lift); ctx.lineTo(8, -6 + lift); ctx.quadraticCurveTo(0, -4 + lift, -9, -7 + lift); ctx.fill();
    ctx.strokeStyle = 'rgba(30,26,24,.55)'; ctx.lineWidth = 0.8; for (const k of [-4, -1, 2, 5]) { ctx.beginPath(); ctx.moveTo(k, -12.5 + lift); ctx.lineTo(k - 1, -7 + lift); ctx.stroke(); }
    // 鬃毛和尾巴
    ctx.fillStyle = '#211c1a'; ctx.beginPath(); ctx.moveTo(2, -14 + lift); ctx.lineTo(8, -16 + lift); ctx.lineTo(9, -12 + lift); ctx.lineTo(3, -12.5 + lift); ctx.fill();
    if (!swim) { ctx.strokeStyle = '#211c1a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-9, -9); ctx.quadraticCurveTo(-12, -6, -11, -3); ctx.stroke(); }
    // 頭：長長的、往下
    ctx.fillStyle = '#2f2926'; ctx.beginPath(); ctx.moveTo(7, -15 + lift); ctx.lineTo(11, -15 + lift); ctx.lineTo(14, -7.5 + lift); ctx.lineTo(11.5, -6.5 + lift); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#1a1614'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(10, -9 + lift); ctx.lineTo(9.5, -4.5 + lift); ctx.moveTo(11.5, -8 + lift); ctx.lineTo(11, -4 + lift); ctx.stroke();
    ctx.strokeStyle = '#d8cfbf'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(8.5, -15 + lift); ctx.quadraticCurveTo(6, -18 + lift, 8, -19.5 + lift); ctx.moveTo(10.5, -15 + lift); ctx.quadraticCurveTo(13, -18 + lift, 11, -19.5 + lift); ctx.stroke();
    if (swim) { ctx.strokeStyle = 'rgba(230,245,255,.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(1, -3, 12, 2.4, 0, 0, 7); ctx.stroke(); }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  /** 母獅（側面）：(0,0) 是腳底。mode：run 跑、sit 坐著、eat 趴著吃。 */
  function drawLion(x, y, dir, ph, mode = 'run', sc = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * sc, sc);
    ctx.fillStyle = 'rgba(30,22,10,.25)'; ctx.beginPath(); ctx.ellipse(0, 0, 15, 3, 0, 0, 7); ctx.fill();
    const low = mode === 'eat' ? 5 : 0;
    ctx.strokeStyle = '#b9822f'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    const sw = mode === 'run' ? Math.sin(ph) * 6 : 0;
    if (mode !== 'eat') for (const [lx, s] of [[-9, 1], [-6, -1], [7, -1], [10, 1]]) { ctx.beginPath(); ctx.moveTo(lx, -8); ctx.lineTo(lx + sw * s, 0); ctx.stroke(); }
    ctx.fillStyle = '#dca756'; ctx.beginPath(); ctx.ellipse(0, -12 + low, 14, 5.5, mode === 'run' ? -0.05 : 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f0d39c'; ctx.beginPath(); ctx.ellipse(1, -9 + low, 9, 2.2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c68e3c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-13, -13 + low); ctx.quadraticCurveTo(-20, -16 + low + Math.sin(time * 4) * 2, -22, -10 + low); ctx.stroke();
    ctx.fillStyle = '#4a3118'; ctx.beginPath(); ctx.arc(-22, -10 + low, 2.2, 0, 7); ctx.fill();
    const hy = mode === 'run' ? -15 : -17 + low * 1.2;
    ctx.fillStyle = '#dca756'; ctx.beginPath(); ctx.ellipse(15, hy, 5.5, 4.6, 0.2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(19.5, hy + 2, 3, 2.4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c68e3c'; ctx.beginPath(); ctx.arc(12.5, hy - 4, 1.9, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a1a0c'; ctx.beginPath(); ctx.arc(17, hy - 1, 0.9, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(21.5, hy + 1.6, 0.9, 0, 7); ctx.fill();
    ctx.restore();
  }
  /** 躲在高草叢裡的獅子：只看得到耳朵和眼睛。 */
  function drawBush(x, y, peek, alert) {
    ctx.fillStyle = 'rgba(30,22,10,.2)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 34, 7, 0, 0, 7); ctx.fill();
    if (peek) {
      const b = Math.sin(time * 0.9 + x) > 0.96 ? 0.2 : 1;
      ctx.fillStyle = '#c99247'; ctx.beginPath(); ctx.ellipse(x + 2, y - 22, 7, 5, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x - 3, y - 27, 2.4, 0, 7); ctx.arc(x + 7, y - 27, 2.4, 0, 7); ctx.fill();
      ctx.fillStyle = alert ? '#fff36a' : '#ffe08a'; ctx.beginPath(); ctx.ellipse(x - 0.5, y - 23, 1.6, 1.4 * b, 0, 0, 7); ctx.ellipse(x + 4.5, y - 23, 1.6, 1.4 * b, 0, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = '#d9b562'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let i = 0; i < 15; i++) { const bx = x - 30 + i * 4.3, h = 18 + 10 * hash(i, x), sway = Math.sin(time * 1.6 + i) * 2; ctx.beginPath(); ctx.moveTo(bx, y + 2); ctx.quadraticCurveTo(bx + sway, y - h * 0.6, bx + sway * 2 + (i % 2 ? 3 : -3), y - h); ctx.stroke(); }
  }
  function drawCroc(x, y, dir, open = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * 1.3, 1.3);
    ctx.fillStyle = 'rgba(10,40,50,.35)'; ctx.beginPath(); ctx.ellipse(0, 2, 28, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#4b5a2c'; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-10, -7, 8, -5); ctx.lineTo(24, -3 - open * 6); ctx.lineTo(25, -1); ctx.lineTo(8, 1); ctx.quadraticCurveTo(-10, 4, -26, 0); ctx.fill();
    if (open > 0.05) { ctx.fillStyle = '#e8a6a0'; ctx.beginPath(); ctx.moveTo(8, -3); ctx.lineTo(24, -3 - open * 6); ctx.lineTo(24, 0); ctx.fill(); }
    ctx.fillStyle = '#39461f'; for (let k = -18; k < 6; k += 5) { ctx.beginPath(); ctx.arc(k, -4.5, 1.3, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#d9e05a'; ctx.beginPath(); ctx.arc(9, -6, 1.6, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(220,240,255,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, 1, 30, 4, 0, 0, 7); ctx.stroke();
    ctx.restore();
  }
  function drawAcacia(x, y, k) {
    ctx.fillStyle = 'rgba(30,40,10,.22)'; ctx.beginPath(); ctx.ellipse(x + 8, y + 2, 34 * k, 7 * k, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 3.5 * k; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 24 * k); ctx.lineTo(x - 14 * k, y - 38 * k); ctx.moveTo(x, y - 24 * k); ctx.lineTo(x + 16 * k, y - 37 * k); ctx.stroke();
    ctx.fillStyle = '#4c7a36'; ctx.beginPath(); ctx.ellipse(x, y - 40 * k, 36 * k, 9 * k, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#6a9a46'; ctx.beginPath(); ctx.ellipse(x - 4 * k, y - 43 * k, 28 * k, 6 * k, 0, 0, 7); ctx.fill();
  }

  // ---------- 玩法一：大遷徙 ----------
  const DT = 1 / 60;
  const lvNow = () => M.level(cg.lv);
  const GRASS = Array.from({ length: 33 }, (_, i) => {
    const g = i / 32, a = [178, 138, 84], b = [206, 182, 104], c = [96, 160, 66], d = [70, 140, 54];
    const col = g < 0.3 ? a.map((v, j) => mix(v, b[j], g / 0.3)) : g < 0.75 ? b.map((v, j) => mix(v, c[j], (g - 0.3) / 0.45)) : c.map((v, j) => mix(v, d[j], (g - 0.75) / 0.25));
    return `rgb(${col.map(Math.round).join(',')})`;
  });
  const herd = { list: [], trees: [], storms: {} };
  function makeHerd() {
    const lv = lvNow();
    herd.list = Array.from({ length: lv.n }, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / lv.n); return { ox: Math.cos(a) * r, oy: Math.sin(a) * r, ph: rnd(6.28), w: rnd(6.28), alive: true, dead: null, dir: 1, order: 0, x: 0, y: 0 }; });
    herd.trees = [];
    for (let i = 0; i < 40 && herd.trees.length < Math.round(lv.W * lv.H / 110000); i++) {
      const x = 60 + hash(i, cg.lv + 3) * (lv.W - 120), y = 60 + hash(cg.lv + 7, i) * (lv.H - 120);
      if (lv.river && y > lv.river.y0 - 70 && y < lv.river.y1 + 90) continue;
      if (Math.hypot(x - lv.start[0], y - lv.start[1]) < 160 || lv.lions.some(([a, b]) => Math.hypot(a - x, b - y) < 90)) continue;
      herd.trees.push([x, y, 0.8 + 0.5 * hash(i, 9)]);
    }
    herd.storms = {};
  }
  function resetRun() {
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', demo: false, auto: false, target: null, tight: false, crossReq: false, endT: 0, bankT: 0, acc: 0, seen: {} });
    parts.length = 0; stopRoar(); makeHerd(); $('#float')?.replaceChildren();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetRun(); pop(560, 0.1); renderPanel();
  }
  function startRun(demo = false) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetRun();
    cg.demo = !!demo; cg.stage = 'play'; cg.showRec = null;
    tone('sine', 300, 600, 0.3, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetRun(); startRun(); }
  function demo() { if (cg.stage === 'play') return; resetRun(); startRun(true); }
  function setTarget(x, y) { if (cg.stage !== 'play' || cg.demo || cg.auto) return; cg.target = { x, y, t: time }; }
  function stopHere() { if (cg.stage !== 'play' || cg.demo) return; ac(); cg.target = null; pop(500, 0.08); updateTrek(true); }
  function toggleTight() { if (cg.stage !== 'play' || cg.demo) return; ac(); cg.tight = !cg.tight; pop(cg.tight ? 700 : 420, 0.1); updateTrek(true); }
  function cross() { if (cg.stage !== 'play' || cg.demo) return; ac(); if (M.canCross(cg.s, lvNow())) cg.crossReq = true; }

  function stepTrek(dt) {
    stepParts(dt);
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'play') {
      cg.acc += dt;
      while (cg.acc >= DT && cg.stage === 'play') {
        cg.acc -= DT;
        let inp;
        if (cg.demo || cg.auto) inp = M.autopilot(s, lv) || {};
        else { inp = { tx: cg.target ? cg.target.x : null, ty: cg.target ? cg.target.y : null, tight: cg.tight, cross: cg.crossReq }; cg.crossReq = false; }
        if (cg.demo || cg.auto) cg.tight = !!inp.tight;
        const before = s.phase;
        M.step(s, inp, DT, lv);
        if (before === 'walk' && s.phase === 'cross') setupCross();
        handleEvents();
        if (cg.target && Math.hypot(cg.target.x - s.x, cg.target.y - s.y) < 10) cg.target = null;
      }
      if (lv.river && !s.crossed && M.canCross(s, lv)) cg.bankT += dt; else cg.bankT = 0;
      // 聲音：走路的隆隆聲
      setRoar(s.phase === 'cross' ? 0.35 : s.moving ? 0.22 : 0, s.phase === 'cross' ? 380 : 140, 0.5);
      for (const st of lv.storms) {
        const k = lv.storms.indexOf(st), H = herd.storms[k] || (herd.storms[k] = { a: 0, bolt: rnd(1, 3), flash: 0 });
        const on = M.raining(st, s.t);
        H.a = clamp(H.a + (on ? dt : -dt * 0.5), 0, 1);
        if (on) {
          if (!cg.seen['st' + k] && st.t0 >= 0) { cg.seen['st' + k] = 1; floatText(T('⛈️ 遠方下雨了！', '⛈️ Rain in the distance!'), s.x, s.y - 90); }
          H.bolt -= dt;
          if (H.bolt <= 0) { H.bolt = rnd(2.2, 4.5); H.flash = 0.35; H.bx = st.x + rnd(-st.r * 0.5, st.r * 0.5); const d = Math.hypot(st.x - s.x, st.y - s.y); burst('lowpass', 420, 60, 1.6, clamp(0.5 - d / 2600, 0.08, 0.45), 0.1 + d / 2500); }
        }
        H.flash = Math.max(0, H.flash - dt);
      }
    } else if (cg.stage === 'won' || cg.stage === 'lost') {
      cg.endT += dt;
      for (const st of lv.storms) { const H = herd.storms[lv.storms.indexOf(st)]; if (H) H.flash = Math.max(0, H.flash - dt); }
    }
    placeHerd(dt);
    updateTrek();
  }
  function setupCross() {
    const X = cg.s.cross, alive = herd.list.filter((a) => a.alive).sort((a, b) => a.oy - b.oy);
    alive.forEach((a, j) => { a.order = j / Math.max(1, alive.length); });
    X.swim = 1.1; floatText(T('🌊 衝啊！', '🌊 Charge!'), X.x, (lvNow().river.y0 + lvNow().river.y1) / 2 - 40);
    burst('lowpass', 900, 200, 1.2, 0.4);
  }
  /** 挑一頭牛羚：pred 是條件，score 越大越先被挑。 */
  function pick(pred, score) { let best = null, bs = -Infinity; for (const a of herd.list) if (a.alive && pred(a)) { const v = score(a); if (v > bs) { bs = v; best = a; } } return best; }
  function crossP(a) { const X = cg.s.cross; return X ? clamp((X.t - a.order * (X.T - X.swim)) / X.swim, 0, 1) : 1; }
  function handleEvents() {
    const s = cg.s, lv = lvNow();
    for (const e of s.ev) {
      if (e.type === 'roar') {
        floatText(T('🦁 獅子衝出來了！', '🦁 A lion charges!'), e.L.x, e.L.y - 50);
        tone('sawtooth', 150, 70, 0.9, 0.16); burst('lowpass', 500, 90, 1.0, 0.35);
        if (!reduce && navigator.vibrate) try { navigator.vibrate(80); } catch { /* 沒關係 */ }
      } else if (e.type === 'pounce') {
        dust(e.x, e.y, 14);
        if (e.got) {
          for (let k = 0; k < e.got; k++) { const a = pick(() => true, (b) => (b.ox * (e.L.x - s.x) + b.oy * (e.L.y - s.y)) / 100 + Math.hypot(b.ox, b.oy)); if (a) { a.alive = false; a.dead = { t: 0, kind: 'lion', x: a.x, y: a.y }; } }
          floatText(T(`被抓走 ${e.got} 頭！`, `${e.got} taken!`), e.x, e.y - 50);
          boom(0.25); if (!reduce) shake = 0.25;
          if (!cg.demo) cg.hint.lion = true;
        } else { floatText(T('撲空了！找不到落單的', 'Missed! No stragglers'), e.x, e.y - 50); ding(); }
      } else if (e.type === 'croc') {
        const a = pick((b) => { const p = crossP(b); return p > 0 && p < 1; }, (b) => -Math.abs(b.x - e.x)) || pick((b) => crossP(b) < 1, (b) => -Math.abs(b.x - e.x));
        if (a) { a.alive = false; a.dead = { t: 0, kind: 'croc', x: a.x, y: a.y }; splash(a.x, a.y, 18); }
        floatText(T('🐊 鱷魚！', '🐊 Croc!'), e.x, lv.river.y0 - 30);
        burst('bandpass', 700, 200, 0.4, 0.3); tone('square', 120, 60, 0.15, 0.12);
      } else if (e.type === 'drown') {
        for (let k = 0; k < e.m; k++) { const a = pick((b) => { const p = crossP(b); return p > 0.1 && p < 1; }, () => Math.random()) || pick((b) => crossP(b) < 1, () => Math.random()); if (a) { a.alive = false; a.dead = { t: 0, kind: e.kind, x: a.x, y: a.y }; splash(a.x, a.y, 8); } }
        floatText(e.kind === 'deep' ? T('被急流沖走了！', 'Swept away!') : T('陡岸擠倒了！', 'Tumbled down the bank!'), s.cross.x + 60, (lv.river.y0 + lv.river.y1) / 2 + 30);
        burst('lowpass', 600, 120, 0.6, 0.3);
      } else if (e.type === 'crossed') {
        floatText(e.lost ? T(`過河了！少了 ${e.lost} 頭`, `Across! ${e.lost} lost`) : T('全部過河了！', 'All across!'), s.x, s.y - 60);
        ding();
        if (!cg.demo && e.kind !== 'shallow') cg.hint.river = true;
      } else if (e.type === 'won') finish(true);
      else if (e.type === 'lost') finish(false);
    }
    s.ev.length = 0;
  }
  function finish(win) {
    const lv = lvNow(); cg.endT = 0; stopRoar(); cg.fresh = null; cg.target = null;
    if (win) {
      cg.stage = 'won'; confetti(cg.s.x, cg.s.y - 40, 70); ding(); setTimeout(() => ding(), 260);
      floatText(T('過關！', 'Cleared!'), cg.s.x, cg.s.y - 80);
      if (!cg.demo) {
        if (!cleared.includes(cg.lv)) { cleared.push(cg.lv); save('kidsci-gnutrek-levels', cleared); }
        if (lv.id === 'rain') unlock('rain');
        if (lv.id === 'river') unlock('mara');
        if (lv.id === 'great') unlock('million');
      }
    } else {
      cg.stage = 'lost'; cg.fails++;
      tone('sine', 420, 140, 0.8, 0.14);
      if (!cg.demo) { unlock('lion'); if (cg.s.reason === 'lions') cg.hint.lion = true; if (['deep', 'steep', 'trickle', 'crocs'].includes(cg.s.reason)) cg.hint.river = true; }
    }
    renderPanel();
  }
  /** 每一頭牛羚在畫面上的位置：散開時圍成一大圈，擠在一起時縮成一小團；過河時一頭一頭游過去。 */
  function placeHerd(dt) {
    const s = cg.s, lv = lvNow(), R = M.rad(s), moving = s.moving && cg.stage === 'play';
    const dir = s.dir || 1;
    for (const a of herd.list) {
      if (!a.alive) { if (a.dead) a.dead.t += dt; continue; }
      a.ph += dt * (moving ? 14 : s.phase === 'cross' ? 10 : 0);
      let x, y, swim = false;
      if (s.phase === 'cross') {
        const X = s.cross, p = crossP(a), rr = M.R_TIGHT * 1.3;
        const y1 = lv.river.y1 + 14 + (a.oy + 1) * 18, y0 = lv.river.y0 - 14 - (1 - a.oy) * 14;
        x = X.x + a.ox * rr * 1.6 + Math.sin(a.w + time) * 2; y = mix(y1, y0, ease(p)); swim = p > 0.12 && p < 0.88;
        if (swim && Math.random() < dt * 3) puff(x, y, rnd(-10, 10), rnd(-30, -10), 'drop', 1.6, 0.4);
        a.dir = Math.cos(a.w) > 0 ? 1 : -1;
      } else {
        const lag = moving ? (1 - s.k) * 14 * Math.max(0, -(a.ox * dir)) : 0;
        x = s.x + a.ox * R * 1.05 - dir * lag + Math.sin(time * 0.7 + a.w) * (moving ? 1 : 4) * (1 - s.k);
        y = s.y + a.oy * R * 0.75 + Math.cos(time * 0.6 + a.w) * (moving ? 1 : 3) * (1 - s.k);
        if (moving) a.dir = dir; else if (Math.random() < dt * 0.3) a.dir = -a.dir;
        if (moving && Math.random() < dt * 1.2) dust(x - dir * 8, y, 1);
      }
      a.x = x; a.y = y; a.swim = swim;
    }
  }

  function drawGround(lv, s) {
    const C0 = Math.max(0, Math.floor(wx(0) / M.CELL)), C1 = Math.min(s.cols - 1, Math.floor(wx(cw) / M.CELL));
    const R0 = Math.max(0, Math.floor(wy(0) / M.CELL)), R1 = Math.min(s.rows - 1, Math.floor(wy(ch) / M.CELL));
    const big = M.CELL * cam.s > 14;
    for (let r = R0; r <= R1; r++) for (let c = C0; c <= C1; c++) {
      const g = s.g[r * s.cols + c];
      ctx.fillStyle = GRASS[Math.round(clamp(g, 0, 1) * 32)];
      ctx.fillRect(c * M.CELL - 0.5, r * M.CELL - 0.5, M.CELL + 1, M.CELL + 1);
    }
    if (big) {
      ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      for (let r = R0; r <= R1; r++) for (let c = C0; c <= C1; c++) {
        const g = s.g[r * s.cols + c];
        if (g < 0.22) { if (hash(c, r) > 0.7) { ctx.fillStyle = 'rgba(120,90,50,.35)'; ctx.beginPath(); ctx.ellipse(c * M.CELL + hash(r, c) * 40 + 5, r * M.CELL + hash(c + 1, r) * 40 + 5, 4, 1.6, 0, 0, 7); ctx.fill(); } continue; }
        ctx.strokeStyle = g > 0.6 ? 'rgba(40,100,30,.75)' : 'rgba(140,120,50,.6)';
        for (let k = 0; k < 4; k++) {
          const x = c * M.CELL + 6 + hash(c * 4 + k, r) * 38, y = r * M.CELL + 10 + hash(r * 4 + k, c) * 36, h = 3 + g * 9;
          ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.lineTo(x - 3, y - h * 0.8); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.moveTo(x + 2, y); ctx.lineTo(x + 3.5, y - h * 0.75); ctx.stroke();
        }
      }
    }
    // 世界的邊
    ctx.strokeStyle = 'rgba(60,40,20,.6)'; ctx.lineWidth = 6; ctx.strokeRect(0, 0, lv.W, lv.H);
  }
  function drawRiver(lv, s) {
    const R = lv.river, mid = (R.y0 + R.y1) / 2, hint = cg.hint.river || cg.demo;
    for (const [a, b, kind] of R.segs) {
      ctx.fillStyle = kind === 'shallow' ? '#7cc3d4' : kind === 'deep' ? '#2c6b98' : '#3d7ea3';
      ctx.fillRect(a, R.y0, b - a, R.y1 - R.y0);
      if (kind === 'shallow') {
        ctx.fillStyle = '#e3cf9a'; ctx.fillRect(a, R.y0 - 10, b - a, 12); ctx.fillRect(a, R.y1 - 2, b - a, 12);
        ctx.fillStyle = '#9b9488';
        for (let i = 0; i < (b - a) / 12; i++) { const x = a + 6 + i * 12 + hash(i, a) * 6, y = R.y0 + 10 + hash(a, i) * (R.y1 - R.y0 - 20); ctx.beginPath(); ctx.ellipse(x, y, 4 + 3 * hash(i, 3), 2.6, 0, 0, 7); ctx.fill(); }
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5;
        for (let i = 0; i < 4; i++) { const y = R.y0 + 14 + i * 20, off = (time * 12) % 30; ctx.beginPath(); for (let x = a + off; x < b; x += 30) { ctx.moveTo(x, y); ctx.lineTo(x + 10, y); } ctx.stroke(); }
      } else if (kind === 'deep') {
        ctx.strokeStyle = 'rgba(200,235,255,.45)'; ctx.lineWidth = 2.2;
        for (let i = 0; i < 3; i++) { const y = R.y0 + 20 + i * 25, off = (time * 70 + i * 40) % 90; for (let x = a + off - 90; x < b; x += 90) { if (x < a) continue; ctx.beginPath(); ctx.arc(x, y, 7, Math.PI * 0.1, Math.PI * 1.4); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 14, y + 6); ctx.lineTo(x + 34, y + 6); ctx.lineTo(x + 28, y + 2); ctx.stroke(); } }
        ctx.fillStyle = '#8a6a42'; ctx.fillRect(a, R.y0 - 6, b - a, 6); ctx.fillRect(a, R.y1, b - a, 6);
      } else {
        ctx.fillStyle = '#6b4a2c'; ctx.fillRect(a, R.y0 - 18, b - a, 18); ctx.fillRect(a, R.y1, b - a, 20);
        ctx.fillStyle = '#4e331d';
        for (let x = a; x < b; x += 16) { ctx.beginPath(); ctx.moveTo(x, R.y0); ctx.lineTo(x + 8, R.y0 - 14); ctx.lineTo(x + 16, R.y0); ctx.fill(); ctx.beginPath(); ctx.moveTo(x, R.y1); ctx.lineTo(x + 8, R.y1 + 16); ctx.lineTo(x + 16, R.y1); ctx.fill(); }
        ctx.strokeStyle = 'rgba(200,235,255,.35)'; ctx.lineWidth = 2; const off = (time * 40) % 60;
        ctx.beginPath(); for (let x = a + off; x < b; x += 60) { ctx.moveTo(x, mid); ctx.lineTo(x + 18, mid); } ctx.stroke();
      }
      const va = Math.max(a, wx(0)), vb = Math.min(b, wx(cw));
      if (hint && (vb - va) * cam.s > 96) label(`${kind === 'shallow' ? '✅' : '⚠️'} ${L(KIND[kind])}`, (va + vb) / 2, mid, { size: narrow ? 11 : 12.5, color: kind === 'shallow' ? '#d9ffe1' : '#ffd2c4' });
    }
    const X = s.cross;
    for (const c of s.crocs) {
      let open = 0, cx = c.x;
      if (X) { const b = X.crocs.find((q) => q.c === c); if (b) { const since = X.t - (M.CROC_FIRST + (b.bites - 1) * M.CROC_EVERY); open = b.bites && since < 0.5 ? 1 - since * 2 : 0; cx = mix(c.x, X.x, 0.3); } }
      drawCroc(cx, mid + Math.sin(time * 0.8 + c.home) * 12, Math.sin(time * 0.3 + c.home) > 0 ? 1 : -1, clamp(open, 0, 1));
    }
  }
  function drawStorms(lv, s) {
    lv.storms.forEach((st, k) => {
      const H = herd.storms[k]; if (!H || H.a <= 0) return;
      const a = H.a;
      const g = ctx.createRadialGradient(st.x, st.y, 10, st.x, st.y, st.r);
      g.addColorStop(0, `rgba(40,60,90,${0.25 * a})`); g.addColorStop(1, 'rgba(40,60,90,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 7); ctx.fill();
      ctx.strokeStyle = `rgba(200,220,255,${0.5 * a})`; ctx.lineWidth = 1.4;
      for (let i = 0; i < 26; i++) { const x = st.x - st.r * 0.7 + hash(i, k) * st.r * 1.4, y0 = st.y - 120 + ((time * 260 + i * 37) % 200); ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x - 4, y0 + 16); ctx.stroke(); }
      if (H.flash > 0) {
        ctx.strokeStyle = `rgba(255,255,210,${H.flash * 2.6})`; ctx.lineWidth = 3.5; ctx.beginPath();
        let x = H.bx, y = st.y - 150; ctx.moveTo(x, y); while (y < st.y + 10) { x += rnd(-16, 16); y += rnd(18, 30); ctx.lineTo(x, y); } ctx.stroke();
      }
      const PUFFS = [[-0.55, 0.05, 0.22], [-0.3, -0.12, 0.3], [0, -0.22, 0.34], [0.3, -0.1, 0.3], [0.55, 0.04, 0.22], [-0.15, 0.08, 0.3], [0.2, 0.08, 0.3]];
      const wob = Math.sin(time * 0.3 + k) * 6, cy = st.y - 150;
      for (const [layer, col] of [[8, `rgba(52,58,76,${0.92 * a})`], [0, `rgba(118,128,150,${0.9 * a})`], [-7, `rgba(176,186,204,${0.75 * a})`]]) {
        ctx.fillStyle = col;
        for (const [dx, dy, r] of PUFFS) { ctx.beginPath(); ctx.arc(st.x + dx * st.r * 1.2 + wob, cy + dy * 90 + layer, r * Math.min(st.r, 230) * (layer < 0 ? 0.7 : 1), 0, 7); ctx.fill(); }
      }
    });
  }
  /** 「雨的味道」：離下雨的地方夠近，就有幾條會動的味道線從雨飄過來；畫面外的雷聲在邊邊閃 ⚡。 */
  function drawCues(lv, s) {
    if (cg.stage !== 'play' || s.phase !== 'walk') return;
    const vx0 = wx(0), vx1 = wx(cw), vy0 = wy(0), vy1 = wy(ch);
    lv.storms.forEach((st, k) => {
      if (!M.raining(st, s.t)) return;
      if (lv.river && s.crossed && st.y > lv.river.y0) return;
      const dx = st.x - s.x, dy = st.y - s.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
      const inView = st.x > vx0 && st.x < vx1 && st.y > vy0 && st.y < vy1;
      if (d < M.SMELL + st.r && d > st.r * 0.5) {
        ctx.strokeStyle = 'rgba(210,245,255,.75)'; ctx.lineWidth = 2.2; ctx.setLineDash([6, 8]); ctx.lineDashOffset = time * 30;
        for (const off of [-26, 0, 26]) {
          ctx.beginPath();
          for (let t = 0; t <= 1.001; t += 0.05) { const px = mix(st.x, s.x + ux * 60, t) - uy * (off + Math.sin(t * 12 + time * 3) * 8), py = mix(st.y, s.y + uy * 60, t) + ux * (off + Math.sin(t * 12 + time * 3) * 8); if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
          ctx.stroke();
        }
        ctx.setLineDash([]);
        const R = M.rad(s), ax = s.x + ux * (R * 1.2 + 60), ay = s.y + uy * (R * 0.9 + 40);
        label(T('👃 雨的味道', '👃 Smell of rain'), ax, ay, { size: narrow ? 11.5 : 13, color: '#e0f6ff' });
      }
      if (!inView) {
        const H = herd.storms[k];
        const ex = clamp(s.x + ux * 2000, vx0, vx1), ey = clamp(s.y + uy * 2000, vy0, vy1);
        const bright = H && H.flash > 0;
        const px = clamp(sx(ex), 30, cw - 30), py = clamp(sy(ey), 64, ch - 26);
        screen();
        ctx.fillStyle = bright ? 'rgba(255,250,200,.95)' : 'rgba(12,24,40,.6)'; ctx.beginPath(); ctx.arc(px, py, 17, 0, 7); ctx.fill();
        ctx.font = `700 18px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(bright ? '⚡' : '⛈️', px, py + 1);
        world();
      }
    });
  }
  function drawTrek() {
    const lv = lvNow(), s = cg.s;
    screen(); ctx.fillStyle = '#6a5636'; ctx.fillRect(0, 0, cw, ch); world();
    drawGround(lv, s);
    if (lv.river) drawRiver(lv, s);
    // 獅子的範圍（輸給獅子以後出現）
    if (cg.hint.lion || cg.demo) for (const Lz of s.lions) if (Lz.st === 'wait') { ctx.setLineDash([8, 7]); ctx.strokeStyle = 'rgba(255,150,60,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(Lz.hx, Lz.hy, M.LION_SEE, M.LION_SEE * 0.75, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    // 會擋住牛羚的東西：樹、草叢、獅子、牛羚，依照 y 排好
    const items = [];
    for (const [x, y, k] of herd.trees) items.push([y, () => drawAcacia(x, y, k)]);
    s.lions.forEach((Lz) => {
      items.push([Lz.hy, () => drawBush(Lz.hx, Lz.hy, Lz.st === 'wait', Math.hypot(Lz.hx - s.x, Lz.hy - s.y) < M.LION_SEE + M.rad(s) + 80)]);
      if (Lz.st !== 'wait') items.push([Lz.st === 'charge' ? 1e9 : Lz.y + 1, () => drawLion(Lz.x, Lz.y, Lz.st === 'charge' ? (s.x > Lz.x ? 1 : -1) : (Lz.hx > Lz.x ? 1 : -1), time * 16, Lz.st === 'charge' ? 'run' : Lz.t < 2 ? 'eat' : 'run', 1.7)]);
    });
    for (const a of herd.list) {
      if (a.alive) items.push([a.y, () => drawGnu(a.x, a.y, a.dir, a.ph, 1.35, s.moving || s.phase === 'cross', a.swim)]);
      else if (a.dead && a.dead.t < 1.6) {
        const d = a.dead, f = 1 - d.t / 1.6;
        if (d.kind === 'deep') items.push([d.y, () => drawGnu(d.x + d.t * 70, d.y + d.t * 10, 1, 0, 1.35, false, true, f)]);
        else if (d.kind === 'lion') items.push([d.y, () => drawGnu(d.x, d.y, 1, 0, 1.35 * f, false, false, f)]);
      }
    }
    items.sort((p, q) => p[0] - q[0]); for (const [, f] of items) f();
    // 目標
    if (cg.target && cg.stage === 'play') {
      const k = (time * 1.5) % 1;
      ctx.strokeStyle = `rgba(255,243,214,${1 - k})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(cg.target.x, cg.target.y, 10 + k * 26, (10 + k * 26) * 0.6, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.moveTo(cg.target.x, cg.target.y); ctx.lineTo(cg.target.x, cg.target.y - 26); ctx.lineTo(cg.target.x + 14, cg.target.y - 20); ctx.lineTo(cg.target.x, cg.target.y - 15); ctx.fill();
      ctx.strokeStyle = '#4a2c12'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cg.target.x, cg.target.y); ctx.lineTo(cg.target.x, cg.target.y - 27); ctx.stroke();
    }
    // 牛羚群的圈：擠在一起時變綠
    if (cg.stage === 'play' && s.phase === 'walk') { const R = M.rad(s); ctx.strokeStyle = s.k >= M.SAFE_K ? 'rgba(110,255,160,.75)' : 'rgba(255,255,255,.28)'; ctx.lineWidth = 2; ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.ellipse(s.x, s.y - 6, R * 1.15 + 8, R * 0.85 + 6, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    drawParts();
    drawStorms(lv, s);
    drawCues(lv, s);
    hud(lv, s);
    if (cg.stage === 'ready') {
      const k = 0.5 + 0.5 * Math.sin(time * 4);
      label(T('按「🐃 出發！」', 'Press “🐃 Go!”'), lv.W / 2, lv.H / 2, { size: narrow ? 16 : 20, color: `rgba(255,243,214,${0.6 + 0.4 * k})` });
      lv.storms.forEach((st) => { if (st.t0 < 0) label(T('🌿 新草', '🌿 Fresh grass'), st.x, st.y, { size: narrow ? 11 : 13, color: '#e7ffd6' }); });
      label(T('🐃 你的牛羚', '🐃 Your herd'), lv.start[0], lv.start[1] + 70, { size: narrow ? 11 : 13, color: '#fff3d6' });
      if (lv.river) label(T('馬拉河', 'Mara River'), lv.W * 0.15, (lv.river.y0 + lv.river.y1) / 2, { size: narrow ? 11 : 13, color: '#dff3ff' });
    }
  }
  function bar(x, y, w, h, f, col, back = '#0b1626') {
    ctx.fillStyle = back; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
    if (f > 0) { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * clamp(f, 0, 1)), h, h / 2); ctx.fill(); }
  }
  function hud(lv, s) {
    screen();
    const f = narrow ? 11 : 12.5, w = narrow ? 118 : 150, x0 = 8, y0 = 8, rowH = narrow ? 19 : 22;
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, rowH * 3 + 10, 12); ctx.fill();
    ctx.font = `800 ${f + 1}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const okN = s.n >= lv.need;
    ctx.fillStyle = okN ? '#fff3d6' : '#ff8a7a'; ctx.fillText(`🐃 ${s.n}`, x0 + 8, y0 + 5 + rowH / 2);
    ctx.font = `700 ${f - 1}px ${FONT}`; ctx.fillStyle = '#b9c8d8'; ctx.fillText(T(`至少 ${lv.need}`, `need ${lv.need}`), x0 + (narrow ? 50 : 58), y0 + 5 + rowH / 2);
    const bx = x0 + 30, bw = w - 40;
    ctx.font = `700 ${f}px ${FONT}`; ctx.fillStyle = '#fff';
    ctx.fillText('💚', x0 + 7, y0 + 5 + rowH * 1.5); bar(bx, y0 + 5 + rowH * 1.5 - 5, bw, 10, s.F, s.F > 0.3 ? '#5be28a' : '#ff6b5a');
    ctx.fillText('🌿', x0 + 7, y0 + 5 + rowH * 2.5); bar(bx, y0 + 5 + rowH * 2.5 - 5, bw, 10, s.E / lv.goal, '#ffd34d');
    world();
    if (cg.stage !== 'ready') {
      const top = wy(narrow ? 92 : 20);
      if (!narrow) label(`${LV[lv.id].ico} ${T(`第 ${cg.lv + 1} 關：`, `Level ${cg.lv + 1}: `)}${L(LV[lv.id].name)}`, wx(cw / 2 + 40), top, { size: 15 });
    } else label(`${LV[lv.id].ico} ${T(`第 ${cg.lv + 1} 關：`, `Level ${cg.lv + 1}: `)}${L(LV[lv.id].name)}`, wx(cw / 2), wy(narrow ? ch - 40 : 22), { size: narrow ? 13 : 15 });
  }

  // ---------- 玩法二：莽原的除草機 ----------
  const PW = 150, GROUND_Y = 110, px = (i) => -375 + i * PW;
  const beetles = [];   // 糞金龜的動畫
  function resetYear() {
    Object.assign(yr, { stage: 'ready', y: M.yearStart(true), cmp: null, cmpRes: null, res: null, acc: 0, note: '', noteT: 0 });
    beetles.length = 0; parts.length = 0; $('#float')?.replaceChildren(); renderPanel();
  }
  function startYear() { if (yr.stage === 'play') return; ac(); if (yr.stage !== 'ready') { yr.y = M.yearStart(true); beetles.length = 0; } yr.stage = 'play'; yr.res = null; pop(640, 0.1); renderPanel(); if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  function goPlot(p) { if (yr.stage !== 'play') return; ac(); yr.goto = clamp(p, 0, M.PLOTS - 1); }
  function bury(p) {
    if (yr.stage !== 'play') return;
    const y = yr.y; if (p == null) { p = Math.round(y.hp); if (!y.plots[p] || !y.plots[p].dung) { let best = -1; y.plots.forEach((q, i) => { if (q.dung && (best < 0 || Math.abs(i - y.hp) < Math.abs(best - y.hp))) best = i; }); p = best; } }
    if (p < 0 || !y.plots[p] || !y.plots[p].dung) { yr.note = 'nodung'; yr.noteT = 2.5; updateYear(true); return; }
    ac(); yr.bury = p;
  }
  function compare() { if (yr.stage !== 'done') return; ac(); yr.cmp = M.yearStart(false); yr.stage = 'compare'; parts.length = 0; pop(600, 0.1); renderPanel(); }
  function stepYear(dt) {
    stepParts(dt);
    for (let i = beetles.length - 1; i >= 0; i--) { beetles[i].t += dt; if (beetles[i].t > 1.6) beetles.splice(i, 1); }
    yr.noteT = Math.max(0, yr.noteT - dt);
    const run = yr.stage === 'play' ? yr.y : yr.stage === 'compare' ? yr.cmp : null;
    if (run) {
      yr.acc += dt * (yr.stage === 'compare' ? 4 : 1);
      while (yr.acc >= DT && run && !run.done) {
        yr.acc -= DT;
        const inp = yr.stage === 'play' ? (yr.auto ? M.yearAuto(run) : { goto: yr.goto, bury: yr.bury }) : {};
        yr.goto = null; yr.bury = null;
        M.yearStep(run, inp, DT);
        for (const e of run.ev) yearEvent(e, run);
        run.ev.length = 0;
      }
      if (yr.stage === 'play') setRoar(run.plots.some((p) => p.fire) ? 0.4 : 0, 300, 0.4);
      if (run.done) {
        stopRoar();
        if (yr.stage === 'play') {
          yr.res = { burnt: M.burntCount(run), buried: run.buried }; yr.stage = 'done';
          if (yr.res.burnt <= M.GOAL_BURNT) { yearDone.fire = true; cg.fresh = null; unlock('fire'); confetti(0, -80, 200); ding(); setTimeout(ding, 250); } else tone('sine', 420, 160, 0.7, 0.12);
          if (yr.res.buried >= M.GOAL_BURY) yearDone.bury = true;
          save('kidsci-gnutrek-year', yearDone);
        } else { yr.cmpRes = { burnt: M.burntCount(run), buried: run.buried }; yr.stage = 'done'; yearDone.cmp = true; save('kidsci-gnutrek-year', yearDone); ding(); }
        renderPanel();
      }
    }
    updateYear();
  }
  function yearEvent(e, run) {
    const cx = (p) => px(p);
    if (e.type === 'dung') { pop(240, 0.06); }
    else if (e.type === 'bury') {
      beetles.push({ p: e.p, t: 0, k: run.plots[e.p].buried });
      pop(880, 0.08); setTimeout(() => pop(660, 0.07), 140);
      if (run.buried >= M.GOAL_BURY && !records.includes('beetle')) { yearDone.bury = true; save('kidsci-gnutrek-year', yearDone); cg.fresh = null; unlock('beetle'); floatText(T('🪲 糞金龜紀錄卡！', '🪲 Dung beetle card!'), cx(e.p), -40); ding(); renderPanel(); }
      else floatText(T(`埋好了！${run.buried} / ${M.GOAL_BURY}`, `Buried! ${run.buried} / ${M.GOAL_BURY}`), cx(e.p), 40);
    } else if (e.type === 'ignite' || e.type === 'fizzle') {
      flash = 0.4; boom(0.35); if (!reduce) shake = 0.3;
      if (e.type === 'fizzle' && e.burnt) { floatText(T('已經燒光了', 'Already burned'), cx(e.p), -60); }
      else if (e.type === 'fizzle') { floatText(T('草太短，燒不起來！', 'Too short to burn!'), cx(e.p), -60); yr.note = 'fizzle'; yr.noteT = 3; if (yr.stage === 'play') ding(); }
      else { floatText(T('🔥 起火了！', '🔥 Fire!'), cx(e.p), -60); yr.note = 'fire'; yr.noteT = 3; }
    } else if (e.type === 'spread') { floatText(T('火燒過去了！', 'The fire spreads!'), cx(e.p), -30); burst('lowpass', 900, 200, 0.6, 0.2); }
    else if (e.type === 'burnt') { for (let i = 0; i < 10; i++) puff(cx(e.p) + rnd(-60, 60), GROUND_Y - rnd(0, 30), rnd(-10, 10), rnd(-50, -20), 'smoke', rnd(10, 18), rnd(1.4, 2.4)); }
  }
  function drawYear() {
    const run = yr.stage === 'compare' ? yr.cmp : yr.y;
    const t = run.t, dryK = clamp((t - M.RAIN_END + 3) / 6, 0, 1);
    // 天空
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, `rgb(${mix(78, 120, dryK)},${mix(112, 150, dryK)},${mix(150, 196, dryK)})`); g.addColorStop(0.6, `rgb(${mix(170, 246, dryK)},${mix(196, 210, dryK)},${mix(206, 160, dryK)})`); g.addColorStop(1, '#5a3d24');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 遠山和雨
    ctx.fillStyle = `rgba(${mix(90, 150, dryK)},${mix(110, 120, dryK)},${mix(110, 90, dryK)},.6)`; ctx.beginPath(); ctx.moveTo(-600, GROUND_Y); for (let x = -600; x <= 600; x += 60) ctx.lineTo(x, GROUND_Y - 40 - 26 * hash(x, 1)); ctx.lineTo(600, GROUND_Y); ctx.fill();
    if (t < M.RAIN_END && yr.stage !== 'ready') { ctx.strokeStyle = 'rgba(220,235,255,.45)'; ctx.lineWidth = 1.3; for (let i = 0; i < 50; i++) { const x = -480 + hash(i, 2) * 960, y0 = -330 + ((time * 320 + i * 53) % 440); ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x - 5, y0 + 18); ctx.stroke(); } }
    // 土壤
    ctx.fillStyle = '#5b3c22'; ctx.fillRect(-600, GROUND_Y, 1200, 300);
    ctx.fillStyle = '#4a301b'; ctx.fillRect(-600, GROUND_Y + 80, 1200, 300);
    run.plots.forEach((p, i) => {
      const x0 = px(i) - PW / 2;
      // 土裡的碳（埋進去的便便）
      for (let k = 0; k < p.buried; k++) { const bx = x0 + 18 + hash(i, k) * (PW - 36), by = GROUND_Y + 30 + hash(k, i) * 120; ctx.fillStyle = 'rgba(140,255,170,.18)'; ctx.beginPath(); ctx.arc(bx, by, 13, 0, 7); ctx.fill(); ctx.fillStyle = '#24160b'; ctx.beginPath(); ctx.arc(bx, by, 8, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(140,255,170,.7)'; ctx.beginPath(); ctx.arc(bx - 2, by - 2, 2.6, 0, 7); ctx.fill(); }
      // 草
      if (p.burnt) {
        ctx.fillStyle = '#26201c'; ctx.fillRect(x0, GROUND_Y - 4, PW, 8);
        for (let k = 0; k < 6; k++) if (Math.sin(time * 5 + k + i) > 0.6) { ctx.fillStyle = '#ff7a3a'; ctx.beginPath(); ctx.arc(x0 + 12 + k * 24, GROUND_Y - 2, 2, 0, 7); ctx.fill(); }
      } else {
        const h = p.h * 190, col = dryK < 0.5 ? `rgb(${mix(70, 196, dryK * 0.6)},${mix(150, 170, dryK)},${mix(60, 70, dryK)})` : `rgb(${mix(150, 214, dryK)},${mix(160, 178, dryK)},${mix(70, 90, dryK)})`;
        ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round';
        for (let k = 0; k < 26; k++) { const bx = x0 + 4 + k * (PW - 8) / 25, hh = h * (0.7 + 0.3 * hash(k, i)) + 4, sw = Math.sin(time * 1.4 + k * 0.6 + i) * (3 + h * 0.04); ctx.beginPath(); ctx.moveTo(bx, GROUND_Y); ctx.quadraticCurveTo(bx + sw * 0.4, GROUND_Y - hh * 0.6, bx + sw, GROUND_Y - hh); ctx.stroke(); }
        if (p.h >= M.FIRE_H && dryK > 0.6) { ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(255,140,60,.8)'; ctx.lineWidth = 1.5; ctx.strokeRect(x0 + 3, GROUND_Y - h - 8, PW - 6, h + 8); ctx.setLineDash([]); }
      }
      if (p.fire) {
        for (let k = 0; k < 9; k++) { const fx = x0 + 10 + k * 16, fh = 40 + 50 * Math.abs(Math.sin(time * 9 + k)); const fg = ctx.createLinearGradient(0, GROUND_Y, 0, GROUND_Y - fh); fg.addColorStop(0, 'rgba(255,240,150,.95)'); fg.addColorStop(0.5, 'rgba(255,140,40,.85)'); fg.addColorStop(1, 'rgba(220,50,30,0)'); ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(fx - 10, GROUND_Y); ctx.quadraticCurveTo(fx - 8, GROUND_Y - fh * 0.5, fx, GROUND_Y - fh); ctx.quadraticCurveTo(fx + 8, GROUND_Y - fh * 0.5, fx + 10, GROUND_Y); ctx.fill(); }
        if (Math.random() < 0.4) puff(x0 + rnd(PW), GROUND_Y - 60, rnd(-10, 10), rnd(-60, -30), 'smoke', rnd(8, 14), rnd(1.2, 2));
        if (Math.random() < 0.5) puff(x0 + rnd(PW), GROUND_Y - 20, rnd(-20, 20), rnd(-80, -30), 'spark', rnd(1.5, 2.5), rnd(0.4, 0.8));
      }
      // 便便
      for (let k = 0; k < p.dung; k++) { const dx = x0 + 24 + k * 32, dy = GROUND_Y + 4; ctx.fillStyle = '#6b4423'; ctx.beginPath(); ctx.ellipse(dx, dy, 10, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#5a3819'; ctx.beginPath(); ctx.ellipse(dx, dy - 4, 6, 3.6, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.4; if (yr.stage === 'play' && Math.sin(time * 4 + k) > 0) { ctx.beginPath(); ctx.arc(dx, dy - 2, 14, 0, 7); ctx.stroke(); } }
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, GROUND_Y + 4); ctx.lineTo(x0, GROUND_Y + 200); ctx.stroke();
    });
    // 糞金龜：滾著便便球鑽進土裡
    for (const b of beetles) {
      const k = clamp(b.t / 1.4, 0, 1), bx = px(b.p) - 50 + k * 50, by = k < 0.5 ? GROUND_Y + 2 : mix(GROUND_Y + 2, GROUND_Y + 40, (k - 0.5) * 2);
      ctx.fillStyle = '#5a3819'; ctx.beginPath(); ctx.arc(bx + 9, by - 6, 6, 0, 7); ctx.fill();
      ctx.fillStyle = '#1d2a33'; ctx.beginPath(); ctx.ellipse(bx, by - 4, 6, 4, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#4f7f8c'; ctx.beginPath(); ctx.ellipse(bx - 1, by - 5.5, 3.5, 1.5, 0, 0, 7); ctx.fill();
    }
    // 牛羚群
    if (run.herd) {
      const hx = px(run.hp), eating = Math.abs(run.hp - run.to) < 0.05;
      for (let k = 0; k < 6; k++) { const ax = hx - 55 + k * 22 + hash(k, 1) * 6, ay = GROUND_Y + 2 + (k % 2) * 6; drawGnu(ax, ay, k % 3 ? 1 : -1, time * 12 + k, 2.4, !eating, false); }
    }
    // 雷雨雲和閃電
    const next = M.STRIKES[run.strikes];
    if (next && t >= next.t - M.WARN) {
      const cx = px(next.p), a = clamp((t - next.t + M.WARN) / 1.5, 0, 1);
      ctx.fillStyle = `rgba(52,56,72,${0.92 * a})`; for (const [dx, dy, r] of [[-50, 0, 40], [0, -16, 52], [52, 0, 40], [0, 10, 46]]) { ctx.beginPath(); ctx.ellipse(cx + dx, -160 + dy, r * 1.3, r * 0.7, 0, 0, 7); ctx.fill(); }
      label(T(`⚡ ${Math.ceil(next.t - t)}`, `⚡ ${Math.ceil(next.t - t)}`), cx, -158, { size: 16, color: '#fff36a' });
    }
    if (flash > 0) { ctx.strokeStyle = `rgba(255,255,220,${flash * 2.5})`; ctx.lineWidth = 5; const S = M.STRIKES[Math.max(0, run.strikes - 1)]; let x = px(S.p), y = -140; ctx.beginPath(); ctx.moveTo(x, y); while (y < GROUND_Y - 30) { x += rnd(-22, 22); y += rnd(24, 40); ctx.lineTo(x, y); } ctx.stroke(); }
    drawParts();
    // 一年的時間軸
    screen();
    const tx0 = 12, tw = cw - 24 - 52, ty = 12, rk = M.RAIN_END / M.YEAR;
    ctx.fillStyle = 'rgba(7,14,28,.6)'; ctx.beginPath(); ctx.roundRect(tx0 - 4, ty - 4, tw + 8, 34, 10); ctx.fill();
    ctx.fillStyle = '#4d86b8'; ctx.fillRect(tx0, ty + 14, tw * rk, 8); ctx.fillStyle = '#d6a64a'; ctx.fillRect(tx0 + tw * rk, ty + 14, tw * (1 - rk), 8);
    ctx.font = `700 ${narrow ? 10.5 : 12}px ${FONT}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = '#e6f2ff';
    ctx.fillText(T('🌧️ 雨季', '🌧️ Wet season'), tx0 + 2, ty + 5); ctx.fillText(T('☀️ 乾季', '☀️ Dry season'), tx0 + tw * rk + 4, ty + 5);
    for (const S of M.STRIKES) { ctx.textAlign = 'center'; ctx.fillText('⚡', tx0 + tw * S.t / M.YEAR, ty + 18); }
    const nx = tx0 + tw * clamp(t / M.YEAR, 0, 1); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(nx, ty + 12); ctx.lineTo(nx - 6, ty + 28); ctx.lineTo(nx + 6, ty + 28); ctx.fill();
    world();
    label(T(`🔥 燒掉 ${M.burntCount(run)} / ${M.PLOTS} 塊`, `🔥 Burnt ${M.burntCount(run)} / ${M.PLOTS}`), -250, wy(ch - 44), { size: narrow ? 12 : 14, color: '#ffd2b0' });
    label(T(`🪲 埋了 ${run.buried} 坨`, `🪲 Buried ${run.buried}`), 250, wy(ch - 44), { size: narrow ? 12 : 14, color: '#d9ffe1' });
    if (yr.stage === 'compare') label(T('🆚 沒有牛羚的一年', '🆚 A year with no wildebeest'), 0, wy(64), { size: narrow ? 14 : 17, color: '#fff3d6' });
    else if (yr.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「▶ 開始這一年」', 'Press “▶ Start the year”'), 0, -120, { size: narrow ? 15 : 19, color: `rgba(255,243,214,${0.6 + 0.4 * k})` }); }
  }

  // ---------- 版面 ----------
  function trekTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]) + (cg.hint.lion && lv.lions.length ? T(' 橘色虛線是<b>獅子會衝出來的範圍</b>。', ' The orange dashed rings show <b>where lions will charge</b>.') : '') + (cg.hint.river && lv.river ? T(' 河上會標出<b>淺灘 ✅</b>。', ' The <b>ford ✅</b> is now marked on the river.') : '');
    if (cg.stage === 'won') return cg.demo ? T('看到了嗎？<b>跟著雨走、獅子靠近就擠在一起、找淺灘大家一起衝</b>。<b>換你試試看！</b>', 'See? <b>Follow the rain, bunch up near lions, and charge across the ford together.</b> <b>Your turn!</b>') : L(WON[lv.id]);
    if (cg.stage === 'lost') return `${L(FAIL[s.reason] || FAIL.hungry)} ${L(FIX[s.reason] || FIX.hungry)}${cg.fresh === 'lion' ? T(' 失敗也有收穫：你拿到一張<b>紀錄卡</b>！', ' Failing still teaches you something: you got a <b>record card</b>!') : ''}`;
    if (cg.demo) return T('看隊長示範：<b>往綠草走</b>，獅子靠近就<b>擠在一起</b>，到河邊找<b>淺灘</b>，擠好了<b>大家一起衝</b>。', 'Watch the Captain: <b>head for green grass</b>, <b>bunch up</b> near lions, find the <b>ford</b> at the river and <b>charge across together</b>.');
    if (s.phase === 'cross') return s.cross.k > 0.6 ? T('<b>大家一起衝！</b>鱷魚一下子只抓得到幾頭。', '<b>Everyone together!</b> The crocodiles can only grab a few at once.') : T('<b>零零星星的……</b>鱷魚可以一頭接一頭地抓！', '<b>A few at a time…</b> the crocodiles can grab one after another!');
    const charging = s.lions.find((Lz) => Lz.st === 'charge');
    if (charging) return s.k >= M.SAFE_K ? T('擠得好緊！獅子<b>找不到落單的</b>。', 'Nice and tight! The lion <b>cannot find a straggler</b>.') : T('<b>獅子衝出來了！快按「🫂 擠在一起」！</b>', '<b>A lion is charging! Press “🫂 Bunch up” now!</b>');
    if (lv.river && !s.crossed && M.canCross(s, lv)) {
      const kind = M.segAt(lv.river, s.x);
      if (kind === 'deep') return T('這裡的水<b>又深又急</b>，會被沖走！沿著河岸找<b>有石頭、淺藍色</b>的淺灘。', 'The water here is <b>deep and fast</b>. You would be swept away! Walk along the bank to find the <b>pale blue ford with stones</b>.');
      if (kind === 'steep') return T('這裡的河岸<b>好陡</b>，大家擠下去會跌倒！找<b>岸邊平平的沙灘</b>。', 'The bank here is <b>too steep</b>. A crowd would tumble down it! Find a <b>flat sandy bank</b>.');
      if (s.k < 0.9) return T('這裡是<b>淺灘</b>：水淺、流得慢、岸不陡。先按 <b>🫂 擠在一起</b>，再按 <b>🌊 一起過河！</b>', 'This is the <b>ford</b>: shallow, slow and gently sloped. Press <b>🫂 Bunch up</b> first, then <b>🌊 Cross together!</b>');
      if (cg.bankT > 4) return T('<b>鱷魚越來越多了，快過河！</b>', '<b>More crocodiles keep coming. Cross now!</b>');
      return T('<b>擠好了！按「🌊 一起過河！」</b>', '<b>All bunched up! Press “🌊 Cross together!”</b>');
    }
    if (lv.river && !s.crossed && s.y - lv.river.y1 < 300) return T('鱷魚看到你們了，<b>往你們游過來</b>。快找<b>淺灘</b>！', 'The crocodiles have seen you and are <b>swimming over</b>. Find the <b>ford</b> quickly!');
    if (s.F < 0.25) return T('<b>體力快沒了！</b>快找<b>綠色的新草</b>，停下來吃。', '<b>Energy is running out!</b> Find <b>fresh green grass</b> and stop to eat.');
    if (s.k >= 0.5 && !M.lionNear(s, 140)) return T('附近沒有獅子了，按 <b>🫂</b> <b>散開</b>，大家才吃得到草。', 'No lions nearby. Press <b>🫂</b> to <b>spread out</b> so everyone can eat.');
    if (s.lions.some((Lz) => Lz.st === 'wait' && Math.hypot(Lz.hx - s.x, Lz.hy - s.y) < M.LION_SEE + M.rad(s) + 160)) return T('草叢裡<b>有耳朵</b>……是獅子！<b>擠在一起</b>，或是<b>繞開</b>。', '<b>Ears</b> in the tall grass… lions! <b>Bunch up</b> or <b>go around</b>.');
    const smell = lv.storms.some((st) => M.raining(st, s.t) && Math.hypot(st.x - s.x, st.y - s.y) < M.SMELL + st.r && Math.hypot(st.x - s.x, st.y - s.y) > st.r * 0.5);
    if ((s.rate || 0) > 3 && s.moving) return T('好多草！<b>按「🌿 停下來吃」</b>，站著吃比較飽。', 'Lots of grass! <b>Press “🌿 Stop and eat”</b>: standing still fills you up faster.');
    if ((s.rate || 0) > 3) return T('<b>好吃！</b>吃過的地方草會變短、變黃，吃完了就換個地方。', '<b>Yum!</b> The grass gets short and yellow where you graze. When it runs out, move on.');
    if (smell) return T('👃 <b>聞到雨的味道了！</b>往味道線的方向走。', '👃 <b>You can smell rain!</b> Follow the scent lines.');
    if (lv.id === 'dry' || lv.id === 'great') return T('這裡好乾……聽！畫面邊邊的 <b>⛈️ ⚡</b> 是遠方的雷雨。往那裡走走看。', 'So dry here… Listen! The <b>⛈️ ⚡</b> at the edge of the picture is a distant storm. Head that way.');
    return T('<b>點一下畫面</b>，帶牛羚去<b>綠色的草地</b>。吃到 🌿 滿格就過關！', '<b>Tap the picture</b> to lead the herd to <b>green grass</b>. Fill 🌿 to win!');
  }
  function yearTalk() {
    const y = yr.y;
    if (yr.stage === 'ready') return T('這是莽原的一年。<b>雨季</b>草長得又高又快；<b>乾季</b>高高的乾草碰到閃電就會燒起來！<b>點草地</b>帶牛羚去吃，<b>點 💩</b> 派糞金龜去埋。', 'This is one year on the savanna. In the <b>wet season</b> the grass grows tall and fast; in the <b>dry season</b> tall dry grass catches fire when lightning strikes! <b>Tap a plot</b> to send the herd there to graze, and <b>tap 💩</b> to send a dung beetle to bury it.');
    if (yr.stage === 'compare') return T('同樣的一年，<b>沒有牛羚</b>：草一直長、沒有人吃……', 'The same year with <b>no wildebeest</b>: the grass just keeps growing and nobody eats it…');
    if (yr.stage === 'done') {
      if (yr.cmpRes) return T(`比一比：有牛羚的莽原燒掉 <b>${yr.res ? yr.res.burnt : '?'} 塊</b>，沒有牛羚的燒掉 <b>${yr.cmpRes.burnt} 塊</b>！草被吃短，野火就燒不過去。少燒一點，碳就留在草和土裡。`, `Compare: with wildebeest <b>${yr.res ? yr.res.burnt : '?'} plots</b> burned, without them <b>${yr.cmpRes.burnt}</b>! Short grass stops the fire, and less burning keeps carbon in the grass and soil.`);
      const r = yr.res;
      return r.burnt <= M.GOAL_BURNT ? T(`<b>只燒掉 ${r.burnt} 塊！</b>被吃短的草地就像<b>防火線</b>。再按「🆚 比一比」看看沒有牛羚會怎樣。`, `<b>Only ${r.burnt} burned!</b> Grazed-down grass works like a <b>firebreak</b>. Press “🆚 Compare” to see what happens with no wildebeest.`) : T(`燒掉了 <b>${r.burnt} 塊</b>……雷雨雲出現時，<b>快帶牛羚去那塊</b>（或旁邊）把草吃短。`, `<b>${r.burnt} plots</b> burned… When the storm cloud appears, <b>take the herd to that plot</b> (or next to it) and graze it short.`);
    }
    if (yr.noteT > 0 && yr.note === 'fizzle') return T('閃電打下來了，可是草<b>太短</b>，燒不起來！', 'Lightning struck, but the grass was <b>too short</b> to burn!');
    if (yr.noteT > 0 && yr.note === 'nodung') return T('這裡還沒有便便。牛羚<b>邊吃邊拉</b>，等 💩 出現再派糞金龜。', 'No dung here yet. The herd <b>poops while it grazes</b>; wait for 💩 to appear.');
    if (y.plots.some((p) => p.fire)) return T('<b>起火了！</b>火會燒到旁邊<b>一樣高</b>的乾草，碰到<b>短草</b>就停下來。', '<b>Fire!</b> It spreads to <b>tall</b> dry grass next door and stops at <b>short grass</b>.');
    const next = M.STRIKES[y.strikes];
    if (next && y.t >= next.t - M.WARN) return T(`⛈️ <b>雷雨雲來了！</b>快帶牛羚去<b>第 ${next.p + 1} 塊</b>把草吃短（橘色框是燒得起來的高草）。`, `⛈️ <b>A storm cloud!</b> Take the herd to <b>plot ${next.p + 1}</b> and graze it short (orange boxes are tall enough to burn).`);
    if (y.t >= M.RAIN_END) return T('乾季到了，草<b>不長了、變乾了</b>。高高的乾草是野火的燃料，先把它<b>吃短</b>。', 'The dry season: the grass <b>stops growing and dries out</b>. Tall dry grass is fuel for fire, so <b>graze it down</b>.');
    if (y.buried < 2) return T('雨季！草一直長。牛羚吃到哪裡，哪裡的草就變短。看到 💩 就<b>點一下</b>，派糞金龜去埋。', 'Wet season! The grass keeps growing, and it gets short wherever the herd grazes. When you see 💩, <b>tap it</b> to send a dung beetle.');
    return T('糞金龜把便便<b>埋進土裡</b>，土裡的養分變多，這塊地的草就<b>長得更快</b>。', 'Dung beetles <b>bury the dung</b>, adding nutrients to the soil, so the grass there <b>grows faster</b>.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('莽原紀錄卡', 'Savanna record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function setStick() {
    const playing = tab === 'trek' ? cg.stage === 'play' : yr.stage === 'play' || yr.stage === 'compare';
    $('.stage')?.classList.toggle('stick', playing);
    $('.stage')?.classList.toggle('mow', tab === 'mower');
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'trek') {
      const lv = lvNow(), top = unlockedLevel(), st = cg.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐃 ${T('出發！', 'Go!')}</button>` : ''}
        ${st === 'play' ? `<div class="pad${lv.river ? ' three' : ''}">
            <button class="cta side" id="stop" type="button" ${cg.demo ? 'disabled' : ''}>🌿 ${T('停下來吃', 'Stop & eat')}</button>
            <button class="cta main" id="tight" type="button" aria-pressed="false" ${cg.demo ? 'disabled' : ''}></button>
            ${lv.river ? `<button class="cta riv" id="cross" type="button" disabled>🌊 ${T('一起過河！', 'Cross together!')}</button>` : ''}
          </div>
          <p class="keys">${T('鍵盤：方向鍵帶路、空白鍵＝擠在一起／散開、S＝停下來吃、Enter＝過河；也可以點畫面帶路', 'Keyboard: arrow keys to lead, Space = bunch up / spread out, S = stop and eat, Enter = cross; or tap the picture to lead')}</p>` : ''}
        ${st === 'won' ? (cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LV[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LV[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：莽原的除草機 →', 'Next: the savanna lawnmower →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`) : ''}
        ${st === 'won' && !cg.demo ? `<div class="result"><div class="head"><span class="big">${LV[lv.id].ico}</span><h3>${T(`${cg.s.n} 頭牛羚到了！`, `${cg.s.n} wildebeest made it!`)}<small>${T(`出發時 ${lv.n} 頭，至少要 ${lv.need} 頭`, `Started with ${lv.n}, needed ${lv.need}`)}</small></h3></div>
          ${cg.s.lost.croc || cg.s.lost.drown ? `<p class="real">🐊 ${T(`過河時鱷魚抓走 ${cg.s.lost.croc} 頭、水沖走 ${cg.s.lost.drown} 頭；${lv.n - cg.s.lost.lion} 頭裡有 ${cg.s.n} 頭平安過河。`, `At the river, crocodiles took ${cg.s.lost.croc} and the water took ${cg.s.lost.drown}; ${cg.s.n} of ${lv.n - cg.s.lost.lion} crossed safely.`)}</p>` : ''}</div>` : ''}
        ${st === 'lost' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${cg.fails >= 2 && !cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LV[l.id].ico}</span><span>${i + 1}. ${L(LV[l.id].short)}</span>${cleared.includes(i) ? '<i>★</i>' : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startRun());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('mower'));
      $('#stop')?.addEventListener('click', stopHere);
      $('#tight')?.addEventListener('click', toggleTight);
      $('#cross')?.addEventListener('click', cross);
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      trekKey = ''; updateTrek(true);
    } else {
      const st = yr.stage, r = yr.res;
      const allDone = yearDone.fire && yearDone.bury && yearDone.cmp;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="ystart" type="button">▶ ${T('開始這一年', 'Start the year')}</button>` : ''}
        ${st === 'play' ? `<div class="pad yp"><button class="cta side" id="yl" type="button" aria-label="${T('往左一塊', 'One plot left')}">◀</button><button class="cta main" id="ybury" type="button">🪲 ${T('派糞金龜', 'Send a beetle')}</button><button class="cta side" id="yr" type="button" aria-label="${T('往右一塊', 'One plot right')}">▶</button></div>
          <p class="keys">${T('鍵盤：← → 帶牛羚換草地、B＝派糞金龜；也可以點草地、點 💩', 'Keyboard: ← → to move the herd, B = send a beetle; or tap a plot or 💩')}</p>` : ''}
        ${st === 'done' && r ? `<div class="result"><div class="head"><span class="big">${r.burnt <= M.GOAL_BURNT ? '🛡️' : '🔥'}</span><h3>${T(`這一年燒掉 ${r.burnt} / ${M.PLOTS} 塊`, `${r.burnt} / ${M.PLOTS} plots burned this year`)}<small>${T(`糞金龜埋了 ${r.buried} 坨便便`, `Dung beetles buried ${r.buried} piles`)}</small></h3></div>
          ${yr.cmpRes ? `<div class="vs"><div><b>🐃 ${T('有牛羚', 'With wildebeest')}</b><span>🔥 ${r.burnt} / ${M.PLOTS}</span><span>🪲 ${r.buried}</span></div><div><b>🚫 ${T('沒有牛羚', 'No wildebeest')}</b><span>🔥 ${yr.cmpRes.burnt} / ${M.PLOTS}</span><span>🪲 ${yr.cmpRes.buried}</span></div></div>` : ''}</div>
          ${!yr.cmpRes ? `<button class="cta next" id="ycmp" type="button">🆚 ${T('比一比：沒有牛羚的一年', 'Compare: a year with no wildebeest')}</button>` : ''}
          <button class="ghost wide" id="yagain" type="button">⟲ ${T('再過一年', 'Play another year')}</button>` : ''}
        ${st === 'done' && !r ? `<button class="ghost wide" id="yagain" type="button">⟲ ${T('再過一年', 'Play another year')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${yearDone.fire ? 'done' : ''}">${T(`野火燒掉的地不超過 ${M.GOAL_BURNT} 塊`, `Keep the fire to ${M.GOAL_BURNT} plots or fewer`)}<em>${r ? `${r.burnt} / ${M.PLOTS}` : ''}</em></li>
          <li class="${yearDone.bury ? 'done' : ''}">${T(`派糞金龜埋 ${M.GOAL_BURY} 坨便便`, `Bury ${M.GOAL_BURY} dung piles`)}<em>${Math.min(M.GOAL_BURY, yr.y.buried)} / ${M.GOAL_BURY}</em></li>
          <li class="${yearDone.cmp ? 'done' : ''}">${T('比一比：沒有牛羚的一年', 'Compare: a year with no wildebeest')}</li>
        </ul>
        ${allDone ? `<div class="badge"><span class="big">🏅</span><b>${T('莽原守護者', 'Savanna guardian')}</b><span>${T('三個任務都完成了！', 'All three missions done!')}</span></div>` : ''}
        ${dexHtml()}`;
      $('#ystart')?.addEventListener('click', startYear);
      $('#yagain')?.addEventListener('click', () => { resetYear(); startYear(); });
      $('#ycmp')?.addEventListener('click', compare);
      $('#yl')?.addEventListener('click', () => goPlot(Math.round(yr.y.to) - 1));
      $('#yr')?.addEventListener('click', () => goPlot(Math.round(yr.y.to) + 1));
      $('#ybury')?.addEventListener('click', () => bury(null));
      yearKey = ''; updateYear(true);
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setStick();
  }
  let trekKey = '', yearKey = '';
  function updateTrek(force) {
    if (tab !== 'trek' || !$('#talk')) return;
    const s = cg.s, lv = lvNow(), talk = trekTalk(), can = lv.river && M.canCross(s, lv) && cg.stage === 'play' && !cg.demo;
    const key = `${talk}|${cg.tight}|${can}|${cg.stage}|${s.k >= 0.9}`;
    if (key === trekKey && !force) return; trekKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const tb = $('#tight');
    if (tb) { tb.innerHTML = cg.tight ? `🐃 ${T('散開吃草', 'Spread out')}` : `🫂 ${T('擠在一起', 'Bunch up')}`; tb.setAttribute('aria-pressed', String(cg.tight)); tb.classList.toggle('on', cg.tight); tb.classList.toggle('alert', !cg.tight && s.lions.some((Lz) => Lz.st === 'charge')); }
    const cb = $('#cross');
    if (cb) { cb.disabled = !can; cb.classList.toggle('alert', can && M.segAt(lv.river, s.x) === 'shallow' && s.k >= 0.9); }
    canvas?.setAttribute('aria-label', T(`莽原地圖。${L(LV[lv.id].name)}：還有 ${s.n} 頭牛羚（至少要 ${lv.need} 頭）、體力 ${Math.round(s.F * 100)}%、吃到的草 ${Math.round(Math.min(1, s.E / lv.goal) * 100)}%。`, `Savanna map. ${L(LV[lv.id].name)}: ${s.n} wildebeest (need ${lv.need}), energy ${Math.round(s.F * 100)}%, grass eaten ${Math.round(Math.min(1, s.E / lv.goal) * 100)}%.`));
  }
  function updateYear(force) {
    if (tab !== 'mower' || !$('#talk')) return;
    const talk = yearTalk(), key = `${talk}|${yr.stage}|${yr.y.buried}`;
    if (key === yearKey && !force) return; yearKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const em = $('.missions li:nth-child(2) em'); if (em) em.textContent = `${Math.min(M.GOAL_BURY, yr.y.buried)} / ${M.GOAL_BURY}`;
    canvas?.setAttribute('aria-label', T(`莽原的一年，六塊草地。燒掉 ${M.burntCount(yr.y)} 塊，埋了 ${yr.y.buried} 坨便便。`, `A year on the savanna, six plots. ${M.burntCount(yr.y)} burned, ${yr.y.buried} dung piles buried.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetRun();
    if (yr.stage === 'play' || yr.stage === 'compare') resetYear();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'trek' ? 'none' : 'manipulation';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('地表生存黑科技', 'Survival tech of the plains')}</p>
          <h1>${T('帶領<em>牛羚</em>大遷徙', 'Lead the great <em>wildebeest</em> trek')}</h1>
          <p class="sub">${T('一百多萬頭牛羚每年跟著雨，在塞倫蓋提和馬賽馬拉之間繞一大圈。找新草、躲獅子、衝過滿是鱷魚的馬拉河，全靠「大家一起」！', 'Every year more than a million wildebeest follow the rain in a great loop between the Serengeti and the Maasai Mara. Finding grass, dodging lions and charging across the crocodile-filled Mara River all depend on sticking together!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="trek" aria-selected="${tab === 'trek'}"><span class="n">1</span><span class="t">🐃 ${T('大遷徙', 'The great trek')}<small>${T('跟著雨走、一起過河', 'Follow the rain, cross together')}</small></span></button>
          <button type="button" role="tab" data-tab="mower" aria-selected="${tab === 'mower'}"><span class="n">2</span><span class="t">🔥 ${T('莽原的除草機', 'The savanna lawnmower')}<small>${T('吃短的草擋住野火', 'Short grass stops wildfire')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('莽原', 'The savanna')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('牛羚大遷徙的三個祕密', 'Three secrets of the wildebeest migration')}</h2>
          <div class="steps">
            <article><div class="ico">🌧️</div><h3>${T('跟著雨走', 'Follow the rain')}</h3><p>${T('牛羚吃的草要下雨才長。雨季在南邊的塞倫蓋提平原生寶寶，草乾了就往北走到肯亞的馬賽馬拉，再繞回來。科學家的電腦模型發現，牛羚要能感覺到大約四、五十公里外哪裡的草比較好，才會出現這樣的大遷徙；牠們是聞到、聽到還是看到遠方的雨，還在研究。', 'The grass wildebeest eat only grows after rain. They have their calves on the southern Serengeti plains in the wet season, walk north to the Maasai Mara in Kenya when the grass dries, then loop back. A scientists’ computer model found that the migration only appears if wildebeest can sense where the grass is better about 40–50 km away. Whether they smell, hear or see the distant rain is still being studied.')}</p></article>
            <article><div class="ico">🐊</div><h3>${T('大家一起過河', 'Cross together')}</h3><p>${T('一隻鱷魚一次只能抓一頭，吃飽了就不抓了。一大群一起衝，每一頭被抓到的機會就很小；零零星星地過，鱷魚就能一頭接一頭地抓。可是陡岸和急流也很危險：2011 到 2015 年，馬拉河平均每年大約有 6,250 頭牛羚淹死。', 'A crocodile can only grab one wildebeest at a time and stops when it is full. When a big herd charges across together, each one has only a small chance of being caught; crossing a few at a time lets the crocodiles grab one after another. Steep banks and fast water are dangerous too: from 2011 to 2015 about 6,250 wildebeest drowned in the Mara River each year on average.')}</p></article>
            <article><div class="ico">🔥</div><h3>${T('吃草的消防隊', 'Grazing firefighters')}</h3><p>${T('牛瘟被控制以後，牛羚從 1950 年代末的大約 20 萬頭，增加到 1970 年代末的大約 150 萬頭。草被吃短，野火變少、樹變多，科學家認為塞倫蓋提可能從「放出碳」變成「存下碳」。便便被踩進土裡、被糞金龜埋起來，養分也回到土裡。', 'After the cattle disease rinderpest was controlled, wildebeest grew from about 200,000 in the late 1950s to about 1.5 million by the late 1970s. With the grass grazed short there were fewer fires and more trees, and scientists think the Serengeti may have changed from giving off carbon to storing it. Dung trampled into the ground or buried by dung beetles puts nutrients back into the soil.')}</p></article>
          </div>
          <p class="more">${T('牛羚的長途旅行也有新的危險：2010 年有人計畫蓋一條穿過塞倫蓋提北邊的公路，科學家警告會擋住遷徙的路，後來這條路線被擱置。大遷徙要能一直走下去，路上就不能被擋住。', 'The long journey faces new dangers too: in 2010 a road was planned across the northern Serengeti, and scientists warned it would block the migration route. That route was later shelved. For the Great Migration to keep going, its path must stay open.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：牛羚奇怪的長相、找雨的本領、橫渡馬拉河的群體智慧，還有牠們怎麼幫忙守護地球的氣候。', 'This experiment game goes with this episode of Science Good Listen: the wildebeest’s odd looks, how it finds rain, the group smarts of crossing the Mara River, and how it helps protect the climate.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的莽原島聽故事', 'Listen on Savanna Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); trekKey = ''; yearKey = '';
    canvas.style.touchAction = tab === 'trek' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    let dragging = false;
    const at = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    canvas.onpointerdown = (e) => {
      const [x, y] = at(e);
      if (tab === 'trek') {
        if (cg.stage === 'ready') { startRun(); return; }
        if (cg.stage === 'play' && !cg.demo) { ac(); dragging = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } setTarget(wx(x), wy(y)); }
      } else if (yr.stage === 'ready') startYear();
      else if (yr.stage === 'play') {
        const Y = yr.y; let hit = -1;
        Y.plots.forEach((p, i) => { for (let k = 0; k < p.dung; k++) { const dx = sx(px(i) - PW / 2 + 24 + k * 32), dy = sy(GROUND_Y + 2); if (Math.hypot(dx - x, dy - y) < Math.max(24, 16 * cam.s)) hit = i; } });
        if (hit >= 0) bury(hit); else goPlot(clamp(Math.round((wx(x) + 375) / PW), 0, M.PLOTS - 1));
      }
    };
    canvas.onpointermove = (e) => { if (!dragging || tab !== 'trek') return; const [x, y] = at(e); setTarget(wx(x), wy(y)); };
    canvas.onpointerup = canvas.onpointercancel = () => { dragging = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const held = new Set();
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t.closest && t.closest('a, summary, input, [role=tab], .switch, [data-lv], [data-rec], .pad button, #retry, #nextlv, #next, #demo, #go, #ystart, #yagain, #ycmp, #sound')) return;
    const k = e.key;
    if (tab === 'trek') {
      if (cg.stage === 'ready' && (t === document.body || t === canvas) && (k === ' ' || k === 'Enter')) { startRun(); e.preventDefault(); return; }
      if (cg.stage !== 'play' || cg.demo) return;
      if (k.startsWith('Arrow')) { held.add(k); e.preventDefault(); }
      else if (k === ' ' && !e.repeat) { toggleTight(); e.preventDefault(); }
      else if ((k === 's' || k === 'S') && !e.repeat) { stopHere(); e.preventDefault(); }
      else if (k === 'Enter' && !e.repeat) { cross(); e.preventDefault(); }
    } else {
      if (yr.stage === 'ready' && (t === document.body || t === canvas) && (k === ' ' || k === 'Enter')) { startYear(); e.preventDefault(); return; }
      if (yr.stage !== 'play' || e.repeat) return;
      if (k === 'ArrowLeft') { goPlot(Math.round(yr.y.to) - 1); e.preventDefault(); }
      else if (k === 'ArrowRight') { goPlot(Math.round(yr.y.to) + 1); e.preventDefault(); }
      else if (k === 'b' || k === 'B' || k === ' ') { bury(null); e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => { held.delete(e.key); });
  window.addEventListener('blur', () => held.clear());
  function keySteer() {
    if (tab !== 'trek' || cg.stage !== 'play' || !held.size || cg.demo) return;
    let dx = 0, dy = 0;
    if (held.has('ArrowLeft')) dx--; if (held.has('ArrowRight')) dx++; if (held.has('ArrowUp')) dy--; if (held.has('ArrowDown')) dy++;
    if (dx || dy) { const d = Math.hypot(dx, dy); cg.target = { x: cg.s.x + dx / d * 120, y: cg.s.y + dy / d * 120, t: time }; }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0) * dbg.speed; last = now; time += dt;
    if (ctx && cw > 1) {
      const tg = camTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 5);
      if (!camv.s) Object.assign(camv, tg);
      camv.cx += (tg.cx - camv.cx) * k; camv.cy += (tg.cy - camv.cy) * k; camv.s += (tg.s - camv.s) * k;
      fit(); shake = Math.max(0, shake - dt); flash = Math.max(0, flash - dt);
      world();
      if (tab === 'trek') { keySteer(); stepTrek(dt); drawTrek(); } else { stepYear(dt); drawYear(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  const dbg = { speed: 1 };
  if (cleared.length) cg.lv = unlockedLevel();
  resetRun();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__gnutrek = { cg, yr, M, dbg, startRun, retry, demo, selectLevel, setTab, toggleTight, stopHere, cross, setTarget, startYear, goPlot, bury, compare, resetYear, renderPanel, play(i) { if (i !== undefined) cg.lv = i; resetRun(); cg.auto = true; startRun(); }, yearAuto(on = true) { yr.auto = on; }, get records() { return records; }, get cleared() { return cleared; }, get cam() { return cam; }, set lang(v) { lang = v; render(); } };
})();
