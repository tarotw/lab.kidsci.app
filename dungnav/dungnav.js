'use strict';
// 糞金龜的星空導航——倒著推糞球，看太陽、月光偏振、銀河滾直線，甩掉搶球的小偷（滾球回家）；再到糞金龜研究站看寶石光、氮點搬家、無人機和角（研究站）。
// 規則和數字來自 dungnav-model.js。
(() => {
  const C = window.CONFIG, M = window.DungnavModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'roll';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const D2R = Math.PI / 180;

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    sun: { ico: '☀️', name: ['白天：看太陽', 'Daytime: follow the Sun'], short: ['太陽', 'Sun'] },
    moon: { ico: '🌙', name: ['晚上：月光的條紋', 'Night: moonlight stripes'], short: ['月光', 'Moon'] },
    milky: { ico: '🌌', name: ['沒有月亮：看銀河', 'No Moon: the Milky Way'], short: ['銀河', 'Milky Way'] },
    cloud: { ico: '☁️', name: ['雲飄過來了', 'Here come the clouds'], short: ['雲', 'Clouds'] },
    dome: { ico: '🔭', name: ['2013 南非天文館', '2013 planetarium, South Africa'], short: ['天文館', 'Planetarium'] },
  };
  const CUE_NAME = { sun: ['☀️ 太陽', '☀️ Sun'], pol: ['🌙 月光條紋', '🌙 Moonlight stripes'], mw: ['🌌 銀河', '🌌 Milky Way'], full: ['✨ 整片星空', '✨ Whole starry sky'], stars: ['⭐ 只剩 18 顆亮星', '⭐ Only 18 bright stars'] };
  const READY = {
    sun: ['糞金龜<b>倒著推</b>糞球，頭朝下，看不到前面！牠先爬上球<b>跳一支舞</b>，把天空「拍」下來（金色虛線）。出發後，球會一直歪掉：<b>拖動畫面上的天空</b>，或按 ↺ ↻，讓<b>太陽一直對準金色虛線</b>，就能滾成直線，甩掉搶球的小偷！', 'A dung beetle pushes its ball <b>backwards</b>, head down, so it cannot see ahead! First it climbs on the ball and <b>dances</b> to “photograph” the sky (the gold dashed mark). Once you set off the ball keeps veering: <b>drag the sky</b> on the screen, or press ↺ ↻, to keep <b>the Sun on the gold mark</b>. Then you roll in a straight line and leave the ball thieves behind!'],
    moon: ['晚上了，月亮躲在樹後面。月光有看不見的<b>條紋（偏振光）</b>，糞金龜的眼睛看得到！讓<b>藍色條紋和金色虛線對齊</b>，亮的那一邊朝月亮。這裡石頭比較多，小偷也比較快。', 'Night has fallen and the Moon is hiding behind the trees. Moonlight has invisible <b>stripes (polarised light)</b>, and dung beetle eyes can see them! Line the <b>blue stripes up with the gold dashes</b>, bright side towards the Moon. More rocks here, and faster thieves.'],
    milky: ['今晚沒有月亮。糞金龜看不清一顆一顆的星星，但看得到<b>銀河那一條亮亮的光帶</b>！讓光帶對準金色虛線（亮的那頭朝同一邊）。小心<b>大石頭</b>：撞到會從球上摔下來，要再跳一次舞。', 'No Moon tonight. Dung beetles cannot make out single stars, but they can see <b>the bright band of the Milky Way</b>! Keep the band on the gold dashes (bright end on the same side). Watch out for <b>big rocks</b>: hit one and you tumble off the ball and must dance again.'],
    cloud: ['雲會飄過來<b>遮住銀河</b>，這時候什麼線索都沒有，球會越滾越歪！雲來之前先<b>對準</b>，雲走了<b>馬上修正</b>。科學家發現，陰天的糞金龜要花好幾倍時間才滾得出去。', 'Clouds will drift over and <b>hide the Milky Way</b>. Then you have no clue at all and the ball veers more and more! <b>Line up</b> before the clouds come and <b>correct at once</b> when they pass. Scientists found that on cloudy nights dung beetles take several times longer to get out.'],
    dome: ['真實實驗！2013 年，科學家把糞金龜帶進南非約翰尼斯堡的<b>天文館</b>，在圓頂放不同的星空：先是整片星空，再<b>只留銀河</b>，再<b>只留 18 顆亮星</b>。要在 30 秒內滾出圓形場地，不然就跟<b>戴著小帽子、看不到天空</b>的糞金龜一樣慢了！', 'A real experiment! In 2013 scientists took dung beetles into a <b>planetarium</b> in Johannesburg, South Africa, and showed different skies on the dome: first the whole starry sky, then <b>only the Milky Way</b>, then <b>only 18 bright stars</b>. Roll out of the round arena within 30 seconds, or you are as slow as a beetle wearing <b>a little cap that hides the sky</b>!'],
  };
  const FAIL = {
    lost: ['<b>滾偏了！</b>球一路歪，最後跑到完全不同的方向，沒有朝著天空快照的方向離開。不操作的話，球不圓、地不平，會自己偏掉。', '<b>Off course!</b> The ball kept veering and left in a completely different direction from the sky snapshot. If you do not steer, a bumpy ball and uneven ground push it off line.'],
    thief: ['<b>糞球被搶走了！</b>你滾得歪歪扭扭，繞了一大圈，從糞堆跑出來的小偷抄近路追上你。', '<b>Your ball got stolen!</b> You wobbled round in a big curve, and a thief from the dung pile took a shortcut and caught up.'],
    time: ['<b>超過 30 秒了！</b>你跟戴著小帽子、看不到天空的糞金龜一樣，在場地裡繞來繞去。', '<b>Over 30 seconds!</b> Like a beetle wearing a little cap that hides the sky, you wandered round and round the arena.'],
  };
  const FIX = {
    lost: ['改進：出發後<b>天空一歪就拖回金色虛線</b>（或按 ↺ ↻），要朝金色虛線的方向滾出去。', 'Fix: after setting off, <b>drag the sky back onto the gold mark</b> (or press ↺ ↻) and leave in the direction of the gold mark.'],
    thief: ['改進：<b>直線是最快的逃跑路線</b>。天空一離開金色虛線就馬上拖回來；看到石頭就先繞開。', 'Fix: <b>a straight line is the quickest escape</b>. The moment the sky slides off the gold mark, drag it back, and steer round rocks you can see.'],
    time: ['改進：亮星很難認的時候別亂轉，<b>等銀河回來再修正</b>；大石頭要早一點繞開。', 'Fix: when only the hard-to-see bright stars are showing, do not turn wildly. <b>Correct when the Milky Way comes back</b>, and steer round big rocks early.'],
  };
  const CLEAR = {
    sun: ['<b>滾出去了！</b>白天的糞金龜看<b>太陽</b>（還有藍天上的偏振光）當指南針。滾直線，離糞堆最快，搶球的小偷就追不上。', '<b>You got away!</b> By day dung beetles use <b>the Sun</b> (and the polarised light of the blue sky) as a compass. A straight line takes you away from the pile fastest, so the thieves cannot catch you.'],
    moon: ['<b>月光也能當指南針！</b>2003 年科學家發現，糞金龜看得到月光的<b>偏振條紋</b>。用濾鏡把條紋轉 90 度，糞金龜就跟著轉 90 度！', '<b>Moonlight works as a compass too!</b> In 2003 scientists found that dung beetles can see the <b>polarisation stripes</b> of moonlight. When a filter turned the stripes by 90 degrees, the beetles turned by 90 degrees too!'],
    milky: ['<b>看銀河也能滾直線！</b>摔下來的時候，你爬回球上又跳了一次舞，對照剛才拍的「天空快照」，找回原本的方向。', '<b>The Milky Way works too!</b> When you tumbled off, you climbed back up and danced again, matching the sky to your “sky snapshot” to find your direction again.'],
    cloud: ['<b>雲也擋不住你！</b>看不到天空的時候，真的糞金龜也會滾歪。科學家給糞金龜戴上<b>小紙帽</b>遮住天空，牠們就繞來繞去，要花好幾倍的時間。', '<b>Not even clouds could stop you!</b> Real beetles veer too when they cannot see the sky. Scientists put <b>little cardboard caps</b> on beetles to hide the sky, and they wandered about and took several times longer.'],
    dome: ['<b>你重現了 2013 年的發現！</b>在天文館裡，只放銀河的時候，糞金龜滾出去的時間跟看整片星空差不多；只放 18 顆亮星就慢很多。糞金龜是第一種被發現<b>用銀河認方向</b>的動物！', '<b>You recreated the 2013 discovery!</b> In the planetarium, beetles shown only the Milky Way got out about as fast as with the whole starry sky, but with only 18 bright stars they were much slower. Dung beetles were the first animals found to <b>use the Milky Way for direction</b>!'],
  };
  const REC = {
    sun: { ico: '☀️', name: ['太陽指南針', 'Sun compass'], text: ['白天的滾糞蟲看太陽和天空的偏振光決定方向。中午太陽太高的時候，有的糞金龜還會改用<b>風向</b>。', 'By day ball-rollers use the Sun and the polarised light of the sky. Around noon, when the Sun is too high, some even switch to <b>the wind direction</b>.'], how: ['過第 1 關', 'Clear level 1'], date: ['白天', 'Daytime'] },
    moon: { ico: '🌙', name: ['偏振月光', 'Polarised moonlight'], text: ['2003 年《自然》期刊：非洲的一種糞金龜用月光的偏振條紋走直線，是第一種被發現會這樣做的動物。月光比陽光暗大約一百萬倍。', 'Nature, 2003: an African dung beetle uses the polarisation pattern of moonlight to keep a straight line, the first animal found to do so. Moonlight is about a million times dimmer than sunlight.'], how: ['過第 2 關', 'Clear level 2'], date: ['2003', '2003'] },
    dance: { ico: '💃', name: ['球上跳舞', 'The ball dance'], text: ['糞金龜爬上球頂轉一圈，就是在「拍天空快照」。球被撞歪、掉下來，或天空的線索變了，牠就會再跳一次舞（2012、2016 年的研究）。', 'A dung beetle climbs on top of its ball and turns round to take a “sky snapshot”. When the ball is knocked off course, it falls off, or the sky cues change, it dances again (studies from 2012 and 2016).'], how: ['過第 3 關', 'Clear level 3'], date: ['2012', '2012'] },
    cap: { ico: '🧢', name: ['戴小帽子', 'The little cap'], text: ['科學家給糞金龜戴上遮住天空的小紙帽，牠們就滾不直，要花大約 2 分鐘才離開場地；看得到星空時大約 40 秒。陰天也一樣。', 'Scientists gave beetles little cardboard caps that hid the sky. They could no longer roll straight and took about 2 minutes to leave the arena, compared with about 40 seconds under the stars. Cloudy nights did the same.'], how: ['過第 4 關', 'Clear level 4'], date: ['2013', '2013'] },
    milky: { ico: '🌌', name: ['銀河導航', 'Milky Way navigation'], text: ['2013 年，Dacke 團隊在南非發現：沒有月亮的晚上，糞金龜看銀河的光帶滾直線。這是第一次發現昆蟲用銀河認方向。', 'In 2013 Dacke’s team in South Africa found that on moonless nights dung beetles roll straight by the band of the Milky Way: the first insect known to use the Milky Way for direction.'], how: ['過第 5 關', 'Clear level 5'], date: ['2013', '2013'] },
    fight: { ico: '🥊', name: ['搶球大戰', 'Ball fights'], text: ['糞堆旁邊擠滿了糞金龜，有的不自己做球，專門搶別人的！所以做好球就要<b>用最快的路線離開</b>：直線。', 'The dung pile is crowded, and some beetles do not make their own balls but steal other beetles’ balls! So once the ball is made, leave by <b>the quickest route</b>: a straight line.'], how: ['被搶走一次（失敗也能拿到）', 'Get robbed once (you get this even for failing)'], date: ['糞堆', 'Dung pile'] },
    gold: { ico: '🌈', name: ['寶石光', 'Jewel shine'], text: ['金屬光澤的甲蟲（例如金龜子家族的「黃金寶石金龜」）不是靠色素：外殼裡有一層層很薄的透明構造，把光反射出顏色，這叫<b>結構色</b>。', 'Metallic beetles, such as the golden jewel scarabs of the scarab family, do not use pigment: layers of thin, clear structures in the shell reflect light as colour. This is called <b>structural colour</b>.'], how: ['研究站：寶石光', 'Lab: jewel shine'], date: ['結構色', 'Structure'] },
    clean: { ico: '♻️', name: ['清道夫', 'The clean-up crew'], text: ['糞金龜把糞滾走、埋進土裡，糞裡的<b>養分（例如氮）</b>就進到土壤，讓植物長大；雨水也比較不會把它沖走。氮沒有變多，只是搬家了。', 'Dung beetles roll dung away and bury it, so <b>nutrients such as nitrogen</b> go into the soil and help plants grow, and less is washed away by rain. The nitrogen does not increase: it just moves house.'], how: ['研究站：清道夫', 'Lab: clean-up crew'], date: ['生態系', 'Ecosystem'] },
    drone: { ico: '🛸', name: ['銀河感測器', 'Milky Way sensor'], text: ['2024 年，南澳大學和瑞典隆德大學的科學家學糞金龜，做出在晃動中也能從照片量出銀河方向的電腦視覺方法，希望以後幫無人機、衛星在夜裡認方向。', 'In 2024, scientists from the University of South Australia and Lund University in Sweden learned from dung beetles to build a computer-vision method that measures the Milky Way’s direction from photos even while moving, hoping to help drones and satellites find their way at night.'], how: ['研究站：無人機', 'Lab: drones'], date: ['2024', '2024'] },
    horn: { ico: '🦄', name: ['角來自翅膀', 'Horns from wings'], text: ['2019 年《科學》期刊：糞金龜<b>胸前的角</b>，是用做翅膀的那一組基因做出來的。把那些基因關掉，角就長不出來，有時還變成像小翅膀的東西。', 'Science, 2019: the horns on a dung beetle’s <b>thorax</b> are built with the same set of genes that make wings. Switch those genes off and the horn does not grow, and sometimes a little wing-like flap appears instead.'], how: ['研究站：角從哪裡來', 'Lab: where horns come from'], date: ['2019', '2019'] },
  };
  const ST_TEXT = {
    gold: { ico: '🌈', name: ['寶石光', 'Jewel shine'] },
    clean: { ico: '♻️', name: ['清道夫', 'Clean-up'] },
    drone: { ico: '🛸', name: ['無人機', 'Drones'] },
    horn: { ico: '🦄', name: ['角', 'Horns'] },
  };
  const STATIONS = ['gold', 'clean', 'drone', 'horn'];

  // ---------- 狀態 ----------
  let records = load('kidsci-dungnav-records', []).filter((k) => REC[k]);
  let best = load('kidsci-dungnav-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-dungnav-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', held: { l: false, r: false }, keys: { l: false, r: false }, drag: 0, dragging: null, demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, flash: 0, seed: 1, hintT: 0 };
  const rs = { st: 'gold', tilt: 0, found: {}, goldQ: null, ground: 0, n: M.nStart(), nRun: false, nT: 0, nEnd: false, cleanQ: null, shake: false, shakeT: 0, droneQ: null, hornQ: null, genesOff: false, hornT: 0, drag: null, anim: [] };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-dungnav-records', records);
    return true;
  }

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
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function hiss(f0, f1, dur, gain, delay = 0) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.Q.value = 0.8;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(audio.out); src.start(t); src.stop(t + dur + 0.05);
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.4, 0.18, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  function thud(big) { tone('sine', big ? 150 : 220, 50, big ? 0.4 : 0.22, big ? 0.4 : 0.22); hiss(900, 200, 0.15, 0.12); buzz(big ? [80, 40, 80] : 40); }
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); setTimeout(() => ding(), 520); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }
  function shutter() { hiss(5000, 2500, 0.06, 0.12); hiss(3000, 1500, 0.08, 0.1, 0.07); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 400;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function text(str, x, y, { size = 14, color = '#fff', align = 'center', weight = 800, outline = 'rgba(8,14,24,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = Math.max(3, size / 4); ctx.strokeStyle = outline; ctx.strokeText(str, x, y); }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function floatText(str, px, py, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === str);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span'); el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    el.style.left = `${clamp(px, 100, cw - 100)}px`; el.style.top = `${clamp(py, tab === 'roll' ? 122 : 60, Math.max(122, ch - 50)) + live.length * 36}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  // 粒子（螢幕座標）：彩帶、塵土、閃光
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 400) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.2; } else if (p.kind === 'dust') { p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3; p.r += dt * 10; } else if (p.kind === 'rain') { /* 直直落 */ }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'dust') { ctx.globalAlpha = 0.5 * a; ctx.fillStyle = p.col || '#d8b78a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'rain') { ctx.globalAlpha = 0.6 * a; ctx.strokeStyle = '#9fd0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 2, p.y + 10); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd56a', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }

  // ---------- 玩法一：滾球回家 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(cg.lv);
  const night = () => lvNow().cue !== 'sun';
  // 天上的星星（固定在天空，糞金龜轉身時一起轉）
  const SKY = (() => { const r = M.rng(246), out = []; for (let i = 0; i < 160; i++) out.push({ az: r() * Math.PI * 2, d: Math.sqrt(r()), b: r() }); return out; })();
  const BRIGHT = (() => { const r = M.rng(18), out = []; for (let i = 0; i < 18; i++) out.push({ az: r() * Math.PI * 2, d: 0.25 + r() * 0.7, b: 0.6 + r() * 0.4 }); return out; })();
  function resetRoll() {
    cg.seed = (cg.seed * 1103515245 + 12345 + Date.now()) >>> 0;
    Object.assign(cg, { s: M.start(cg.lv, cg.auto ? cg.lv * 7919 + 11 : cg.seed), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, drag: 0, dragging: null, flash: 0, hintT: 0, demo: false, auto: false });
    cg.held = { l: false, r: false }; cg.keys = { l: false, r: false };
    parts.length = 0;
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'roll' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetRoll(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startRoll(mode) {
    if (cg.stage === 'roll') return;
    ac(); if (cg.stage !== 'ready') resetRoll();
    if (mode === 'auto') { cg.auto = true; cg.s = M.start(cg.lv, cg.lv * 7919 + 11); }
    cg.demo = mode === 'demo'; if (cg.demo) cg.s = M.start(cg.lv, cg.lv * 7919 + 11);
    cg.stage = 'roll'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'roll') return; cg.tries++; resetRoll(); startRoll(); }
  function demo() { if (cg.stage === 'roll') return; resetRoll(); startRoll('demo'); }
  function finish(res) {
    const s = cg.s; cg.endT = 0; cg.held = { l: false, r: false }; cg.keys = { l: false, r: false }; cg.dragging = null;
    cg.result = res;
    if (res === 'top') {
      cg.stage = 'top'; cg.stars = M.stars(s, cg.lv);
      confetti(cw / 2, ch * 0.45); fanfare();
      floatText(T('安全了！', 'Safe!'), cw / 2, ch * 0.3, true);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest) { best[cg.lv] = cg.stars; save('kidsci-dungnav-stars', best); }
        unlock(['sun', 'moon', 'dance', 'cap', 'milky'][cg.lv]);
      }
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.4;
      floatText(res === 'thief' ? T('🥊 被搶走了！', '🥊 Stolen!') : res === 'lost' ? T('🧭 滾偏了！', '🧭 Off course!') : T('⏰ 太慢了！', '⏰ Too slow!'), cw / 2, ch * 0.3, true);
      if (!cg.demo && res === 'thief') unlock('fight');
    }
    renderPanel();
  }
  function stepRoll(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt);
    if (cg.stage !== 'roll') { if (cg.stage !== 'ready') cg.endT += dt; return; }
    const auto = cg.demo || cg.auto;
    const base = auto ? M.autopilot(cg.s, cg.lv) : { turn: (cg.held.r || cg.keys.r ? 1 : 0) - (cg.held.l || cg.keys.l ? 1 : 0) };
    let drag = auto ? 0 : cg.drag; cg.drag = 0;
    cg.acc += dt;
    while (cg.acc >= DT && cg.stage === 'roll') {
      cg.acc -= DT;
      const b = cg.s;
      cg.s = M.step(b, { turn: base.turn, drag }, DT, cg.lv); drag = 0;
      const s = cg.s;
      if (b.dance > 0 && s.dance === 0 && s.danceN === 1) { shutter(); cg.flash = 0.35; floatText(T('📸 拍下天空了！', '📸 Sky snapshot taken!'), cw / 2, ch * 0.22); }
      if (s.lastHit && s.lastHit !== b.lastHit) {
        thud(s.lastHit.big); shake = s.lastHit.big ? 0.35 : 0.18;
        for (let i = 0; i < 14; i++) puff(cw / 2 + rnd(-20, 20), ch * 0.58 - 30 + rnd(-10, 10), rnd(-90, 90), rnd(-90, 40), 'dust', rnd(3, 6), rnd(0.4, 0.8));
        floatText(s.lastHit.big ? T('💥 摔下來了！再跳一次舞', '💥 Tumbled off! Dance again') : T('咚！球歪了', 'Bonk! Knocked off course'), cw / 2, ch * 0.25);
      }
      if (s.dance > 0 && b.dance === 0) pop(700, 0.08);
      if (s.res) { finish(s.res); break; }
    }
    // 雲飄過來／天文館換星空的時候說一聲
    const c = M.cue(cg.lv, cg.s.t), key = c.kind + (c.see < 0.3 ? 'x' : '');
    if (cg.lastCue && key !== cg.lastCue && cg.stage === 'roll') { pop(c.see < 0.3 ? 300 : 900, 0.07); floatText(c.see < 0.3 ? T('☁️ 看不到天空了！', '☁️ The sky is hidden!') : L(CUE_NAME[c.kind]), cw / 2, ch * 0.2); }
    cg.lastCue = key;
    if (Math.floor(cg.s.t * 3) !== Math.floor((cg.s.t - dt) * 3) && cg.s.dance === 0 && cg.stage === 'roll') tone('triangle', 140 + (cg.s.t * 3 % 2) * 30, 90, 0.07, 0.04);
    updateRoll();
  }

  // ---------- 畫「滾球回家」 ----------
  let U = 50, CX = 0, CY = 0;
  /** 世界座標 → 螢幕：糞金龜一直在畫面中間、往上滾（畫面跟著牠轉）。 */
  function toScreen(wx, wy) {
    const s = cg.s, dx = wx - s.x, dy = wy - s.y, sh = Math.sin(s.h), chh = Math.cos(s.h);
    const f = dx * sh + dy * chh, r = dx * chh - dy * sh;
    return [CX + r * U, CY - f * U];
  }
  /** 天空的方位 az（世界方向）在畫面上的角度：0 = 正上方，順時針為正。 */
  const relAng = (az, h) => az - h;
  function drawGround() {
    const s = cg.s, nt = night();
    const g = ctx.createRadialGradient(CX, CY, 10, CX, CY, Math.hypot(cw, ch) * 0.7);
    if (nt) { g.addColorStop(0, '#3a3020'); g.addColorStop(1, '#0f0c08'); } else { g.addColorStop(0, '#d6ae73'); g.addColorStop(1, '#a37744'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 地上的小石子和草（固定在地上，轉身時一起轉）
    const span = Math.hypot(cw, ch) / U / 2 + 1, cell = 0.7;
    const i0 = Math.floor((s.x - span) / cell), i1 = Math.ceil((s.x + span) / cell), j0 = Math.floor((s.y - span) / cell), j1 = Math.ceil((s.y + span) / cell);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const hsh = ((i * 73856093) ^ (j * 19349663)) >>> 0, u1 = (hsh % 1000) / 1000, u2 = ((hsh >>> 10) % 1000) / 1000, u3 = ((hsh >>> 20) % 1000) / 1000;
      const [px, py] = toScreen((i + u1) * cell, (j + u2) * cell);
      if (px < -20 || py < -20 || px > cw + 20 || py > ch + 20) continue;
      if (u3 < 0.35) { ctx.fillStyle = nt ? '#5b6a3a' : '#7f9a45'; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(px + k * 3, py); ctx.lineTo(px + k * 5, py - 9 - u1 * 6); ctx.lineTo(px + k * 3 + 2, py); ctx.fill(); } }
      else { ctx.fillStyle = nt ? 'rgba(160,140,110,.35)' : 'rgba(120,85,45,.45)'; ctx.beginPath(); ctx.arc(px, py, 1.5 + u2 * 2, 0, 7); ctx.fill(); }
    }
  }
  function drawPileAndRing() {
    const L0 = lvNow(), [ox, oy] = toScreen(0, 0);
    // 安全圈（終點）：一圈高高的草
    ctx.save();
    ctx.lineWidth = Math.max(6, U * 0.35); ctx.strokeStyle = night() ? 'rgba(120,200,140,.35)' : 'rgba(90,160,70,.55)';
    ctx.setLineDash([U * 0.3, U * 0.18]); ctx.beginPath(); ctx.arc(ox, oy, L0.R * U, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.lineWidth = 2; ctx.strokeStyle = L0.dome ? '#cfd8e6' : '#ffe08a'; ctx.beginPath(); ctx.arc(ox, oy, L0.R * U - ctx.lineWidth, 0, 7); ctx.stroke();
    ctx.restore();
    // 最靠近的那一點寫「安全」
    const s = cg.s, rr = Math.hypot(s.x, s.y) || 1, gx = s.x / rr * L0.R, gy = s.y / rr * L0.R, [gpx, gpy] = toScreen(gx, gy);
    if (gpx > 30 && gpx < cw - 30 && gpy > 70 && gpy < ch - 30 && Math.hypot(gpx - CX, gpy - CY) > U * 1.6) text(L0.dome ? T('🏁 場地邊緣', '🏁 Arena edge') : T('🏁 安全了', '🏁 Safe'), gpx, gpy, { size: 14, color: '#fff3c4' });
    // 糞堆
    if (ox > -U * 3 && oy > -U * 3 && ox < cw + U * 3 && oy < ch + U * 3) {
      const g = ctx.createRadialGradient(ox - U * 0.3, oy - U * 0.3, 2, ox, oy, U * 1.1);
      g.addColorStop(0, '#8a5a2b'); g.addColorStop(1, '#4b2f15');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(ox, oy, U * 1.1, U * 0.95, 0.3, 0, 7); ctx.fill();
      for (let i = 0; i < 7; i++) { const a = time * 0.8 + i * 0.9, r = U * (0.45 + (i % 3) * 0.2); beetle(ox + Math.cos(a) * r, oy + Math.sin(a) * r, a + 1.6, U * 0.32, '#1d1a14', false, time * 8 + i); }
      if (!night()) for (let i = 0; i < 3; i++) text('·', ox + Math.cos(time * 5 + i * 2) * U, oy - U * 0.8 + Math.sin(time * 7 + i) * U * 0.3, { size: 18, color: '#222', outline: null });
    }
  }
  function drawRocks() {
    for (const o of M.WORLDS[cg.lv]) {
      const [px, py] = toScreen(o.x, o.y), r = o.r * U;
      if (px < -r || py < -r || px > cw + r || py > ch + r) continue;
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(px + r * 0.2, py + r * 0.25, r * 1.05, r * 0.8, 0, 0, 7); ctx.fill();
      const g = ctx.createRadialGradient(px - r * 0.35, py - r * 0.35, 1, px, py, r);
      g.addColorStop(0, night() ? '#8b8f96' : '#c9c6bf'); g.addColorStop(1, night() ? '#3d4046' : '#7c766c');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.86, 0.4, 0, 7); ctx.fill();
      if (o.big) { ctx.strokeStyle = 'rgba(255,120,80,.6)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(px, py, r + 6, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    }
  }
  /** 一隻糞金龜（俯視）：ang 是頭朝的方向（畫面上，0 = 朝上）。 */
  function beetle(x, y, ang, size, col, gold, walk, back = false) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    const w = size * 0.42, h = size * 0.55;
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, size * 0.06); ctx.lineCap = 'round';
    for (let k = -1; k <= 1; k++) for (const side of [-1, 1]) {
      const sw = Math.sin(walk + k * 2 + (side > 0 ? 0 : Math.PI)) * size * 0.1;
      ctx.beginPath(); ctx.moveTo(side * w * 0.7, k * h * 0.35); ctx.lineTo(side * w * 1.45, k * h * 0.5 + sw); ctx.stroke();
    }
    if (back) { // 翻肚子：腳在空中亂踢
      ctx.fillStyle = '#6b4a2a'; ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, 0, 7); ctx.fill();
      ctx.restore(); return;
    }
    const g = ctx.createLinearGradient(-w, -h, w, h);
    if (gold) { g.addColorStop(0, '#fff2a8'); g.addColorStop(0.5, '#e2a72a'); g.addColorStop(1, '#7a4c0e'); } else { g.addColorStop(0, '#4a4a52'); g.addColorStop(1, col); }
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, h * 0.15, w, h * 0.8, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -h * 0.4); ctx.lineTo(0, h * 0.95); ctx.stroke();
    ctx.fillStyle = gold ? '#c48a1c' : '#2a2a30'; ctx.beginPath(); ctx.ellipse(0, -h * 0.62, w * 0.75, h * 0.32, 0, 0, 7); ctx.fill();
    // 鋸齒狀的頭（鏟子）
    ctx.beginPath(); for (let k = 0; k <= 6; k++) { const a = Math.PI + k / 6 * Math.PI, rr = (k % 2 ? 0.9 : 1.1) * w * 0.7; ctx.lineTo(Math.cos(a) * rr, -h * 0.85 + Math.sin(a) * rr * 0.6); } ctx.fill();
    ctx.restore();
  }
  function ball(x, y, r, roll) {
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x + r * 0.25, y + r * 0.3, r, r * 0.75, 0, 0, 7); ctx.fill();
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, 1, x, y, r);
    g.addColorStop(0, '#a77745'); g.addColorStop(1, '#4e321a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(40,24,10,.6)'; ctx.lineWidth = 1.5;
    for (let k = 0; k < 5; k++) { const yy = ((roll * 0.8 + k / 5) % 1) * 2 - 1; if (Math.abs(yy) > 0.9) continue; const wv = Math.sqrt(1 - yy * yy) * r; ctx.beginPath(); ctx.moveTo(x - wv * 0.8, y + yy * r); ctx.lineTo(x - wv * 0.2, y + yy * r + 2); ctx.lineTo(x + wv * 0.5, y + yy * r - 1); ctx.stroke(); }
  }
  /** 天空：太陽、月光條紋、銀河、星星。ghost = 金色虛線（跳舞時拍下的天空快照）。 */
  function drawSky(c) {
    const s = cg.s, rel = relAng((lvNow().az) * D2R, s.h), rel0 = relAng(lvNow().az * D2R, s.h0), Rs = Math.min(cw, ch) * 0.4, big = Math.hypot(cw, ch);
    const see = c.see, snap = !(s.danceN === 1 && s.dance > 0);
    const at = (a, d) => [CX + Math.sin(a) * d, CY - Math.cos(a) * d];
    ctx.save();
    if (night()) { // 夜空的星星（一顆一顆很暗，糞金龜看不清楚）
      const show = c.kind === 'stars' ? 0 : c.kind === 'full' ? 1 : 0.45;
      for (const st of SKY) { if (!show) break; const [px, py] = at(st.az - s.h, st.d * big * 0.55); ctx.globalAlpha = see * show * (0.25 + 0.5 * st.b) * (0.6 + 0.4 * Math.sin(time * 2 + st.az * 9)); ctx.fillStyle = '#fff'; ctx.fillRect(px, py, 1.6, 1.6); }
      ctx.globalAlpha = 1;
    }
    if (c.kind === 'sun') {
      if (snap) { const [gx, gy] = at(rel0, Rs); ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.arc(gx, gy, 30, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      const [px, py] = at(rel, Rs), g = ctx.createRadialGradient(px, py, 4, px, py, 70);
      g.addColorStop(0, 'rgba(255,250,210,1)'); g.addColorStop(0.3, 'rgba(255,214,90,.9)'); g.addColorStop(1, 'rgba(255,200,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 70, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(px, py, 20, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,230,140,.9)'; ctx.lineWidth = 3;
      for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + time * 0.3; ctx.beginPath(); ctx.moveTo(px + Math.cos(a) * 26, py + Math.sin(a) * 26); ctx.lineTo(px + Math.cos(a) * 36, py + Math.sin(a) * 36); ctx.stroke(); }
    }
    if (c.kind === 'pol') {
      // 偏振條紋：跟月亮的方向垂直；月亮那一邊比較亮
      ctx.save(); ctx.translate(CX, CY); ctx.rotate(rel);
      ctx.globalAlpha = 0.22 * see; ctx.strokeStyle = '#9fe0ff'; ctx.lineWidth = 3;
      for (let y = -big; y <= big; y += 26) { ctx.beginPath(); ctx.moveTo(-big, y); ctx.lineTo(big, y); ctx.stroke(); }
      const gm = ctx.createLinearGradient(0, -big * 0.5, 0, big * 0.3); gm.addColorStop(0, 'rgba(180,220,255,.35)'); gm.addColorStop(1, 'rgba(180,220,255,0)');
      ctx.globalAlpha = see; ctx.fillStyle = gm; ctx.fillRect(-big, -big * 0.5, big * 2, big * 0.8);
      ctx.restore();
      // 月亮躲在樹後面：只看得到一點光
      const [mx, my] = at(rel, Rs * 1.15), gmn = ctx.createRadialGradient(mx, my, 2, mx, my, 50);
      gmn.addColorStop(0, 'rgba(235,245,255,.8)'); gmn.addColorStop(1, 'rgba(200,225,255,0)');
      ctx.globalAlpha = see; ctx.fillStyle = gmn; ctx.beginPath(); ctx.arc(mx, my, 50, 0, 7); ctx.fill();
      ctx.fillStyle = '#0c1a10'; for (let k = -2; k <= 2; k++) { const tx = mx + k * 14, ty = my + 22 - Math.abs(k) * 3; ctx.beginPath(); ctx.moveTo(tx, ty - 34); ctx.lineTo(tx - 11, ty + 6); ctx.lineTo(tx + 11, ty + 6); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (snap) {
        ctx.save(); ctx.translate(CX, CY); ctx.rotate(rel0); ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
        for (const y of [-52, 52]) { ctx.beginPath(); ctx.moveTo(-Rs * 1.1, y); ctx.lineTo(Rs * 1.1, y); ctx.stroke(); }
        ctx.beginPath(); ctx.arc(0, -Rs, 22, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
        const [bx, by] = at(rel, Rs); ctx.fillStyle = 'rgba(200,235,255,.9)'; ctx.beginPath(); ctx.arc(bx, by, 9 * see, 0, 7); ctx.fill();
      }
    }
    if (c.kind === 'mw' || c.kind === 'full') {
      ctx.save(); ctx.translate(CX, CY); ctx.rotate(rel);
      const wB = Math.min(cw, ch) * 0.17, gb = ctx.createLinearGradient(-wB, 0, wB, 0);
      gb.addColorStop(0, 'rgba(190,200,255,0)'); gb.addColorStop(0.5, 'rgba(215,220,255,.42)'); gb.addColorStop(1, 'rgba(190,200,255,0)');
      ctx.globalAlpha = see; ctx.fillStyle = gb; ctx.fillRect(-wB, -big, wB * 2, big * 2);
      // 銀河中心比較亮（亮的那一頭）
      const gc = ctx.createRadialGradient(0, -Rs, 4, 0, -Rs, wB * 1.4); gc.addColorStop(0, 'rgba(255,240,220,.75)'); gc.addColorStop(1, 'rgba(255,230,200,0)');
      ctx.fillStyle = gc; ctx.beginPath(); ctx.ellipse(0, -Rs, wB * 1.1, wB * 1.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(20,16,30,.22)'; ctx.beginPath(); ctx.ellipse(wB * 0.12, -Rs * 0.45, wB * 0.08, Rs * 0.4, 0.05, 0, 7); ctx.fill();   // 暗帶
      ctx.restore(); ctx.globalAlpha = 1;
      if (snap) {
        ctx.save(); ctx.translate(CX, CY); ctx.rotate(rel0); ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]);
        for (const x of [-wB * 0.55, wB * 0.55]) { ctx.beginPath(); ctx.moveTo(x, -Rs * 1.5); ctx.lineTo(x, Rs * 1.5); ctx.stroke(); }
        ctx.beginPath(); ctx.arc(0, -Rs, 24, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      }
    }
    if (c.kind === 'stars') {
      for (const st of BRIGHT) { const [px, py] = at(st.az + rel - 1, st.d * Rs * 1.3); const tw = 0.5 + 0.5 * Math.sin(time * 6 + st.az * 7); ctx.globalAlpha = (0.35 + 0.45 * tw) * st.b; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, 1.6 + st.b * 1.4, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (snap) { ctx.strokeStyle = 'rgba(255,213,106,.8)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); for (const st of BRIGHT.slice(0, 5)) { const [gx, gy] = at(st.az + rel0 - 1, st.d * Rs * 1.3); ctx.beginPath(); ctx.arc(gx, gy, 10, 0, 7); ctx.stroke(); } ctx.setLineDash([]); }
    }
    // 雲
    if (lvNow().clouds) {
      const cov = M.cloudCover(s.t);
      if (cov > 0) { ctx.fillStyle = `rgba(28,32,42,${cov * 0.7})`; ctx.fillRect(0, 0, cw, ch); ctx.globalAlpha = cov * 0.5; for (let k = 0; k < 9; k++) { const x = ((k * 0.17 + s.t * 0.06) % 1.3 - 0.15) * cw, y = (k % 3) * ch * 0.33 + ch * 0.12; ctx.fillStyle = '#4a5162'; ctx.beginPath(); ctx.ellipse(x, y, cw * 0.28, ch * 0.16, 0, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    }
    ctx.restore();
  }
  /** 轉彎提示：天空離開金色虛線，就畫一個彎彎的箭頭告訴你往哪裡拖。 */
  function drawHint(c) {
    const s = cg.s, rel = relAng(lvNow().az * D2R, s.h), rel0 = relAng(lvNow().az * D2R, s.h0), Rs = Math.min(cw, ch) * 0.4, see = c.see, snap = !(s.danceN === 1 && s.dance > 0);
    const at = (a, d) => [CX + Math.sin(a) * d, CY - Math.cos(a) * d];
    ctx.save();
    const off = M.wrap(s.h0 - s.h);
    if (snap && see > 0.3 && Math.abs(off) > 0.2 && cg.stage === 'roll') {
      const a0 = rel, a1 = rel0, dir = Math.sign(M.wrap(a1 - a0)), span = Math.abs(M.wrap(a1 - a0));
      ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 8);
      ctx.beginPath(); ctx.arc(CX, CY, Rs * 0.78, a0 - Math.PI / 2, a0 - Math.PI / 2 + dir * span, dir < 0); ctx.stroke();
      const ae = a0 + dir * span, [ex, ey] = at(ae, Rs * 0.78), tang = ae + (dir > 0 ? Math.PI / 2 : -Math.PI / 2);
      ctx.fillStyle = '#ffd56a'; ctx.beginPath(); ctx.moveTo(ex + Math.sin(tang) * 12, ey - Math.cos(tang) * 12); ctx.lineTo(ex + Math.sin(tang + 2.4) * 12, ey - Math.cos(tang + 2.4) * 12); ctx.lineTo(ex + Math.sin(tang - 2.4) * 12, ey - Math.cos(tang - 2.4) * 12); ctx.fill();
      ctx.globalAlpha = 1;
      if (cg.lv === 0 && cg.s.t < 12 && !cg.demo && !cg.auto) { const [tx, ty] = at(a0 + dir * span / 2, Rs * 0.62); text(T('拖回來！', 'Drag it back!'), tx, ty, { size: 15, color: '#ffd56a' }); }
    }
    ctx.restore();
  }
  function drawThieves() {
    for (const o of cg.s.thieves) {
      const [px, py] = toScreen(o.x, o.y);
      if (px < -40 || py < -40 || px > cw + 40 || py > ch + 40) continue;
      beetle(px, py, o.h - cg.s.h, U * 0.5, '#151318', false, time * 14);
      if (!o.quit) text('😠', px, py - U * 0.45, { size: 14, outline: null });
    }
  }
  function drawPlayer() {
    const s = cg.s, br = U * 0.38, by = CY - U * 0.42;
    // 小小的尾巴（最近 1.5 秒滾過的痕跡）
    const P = s.path, n = P.length;
    ctx.lineCap = 'round';
    for (let i = Math.max(1, n - 14); i < n; i++) { const [ax, ay] = toScreen(P[i - 1][0], P[i - 1][1]), [bx, by2] = toScreen(P[i][0], P[i][1]); ctx.strokeStyle = `rgba(90,55,25,${0.5 * (i - n + 14) / 14})`; ctx.lineWidth = br * 1.1; ctx.beginPath(); ctx.moveTo(ax, ay - U * 0.42); ctx.lineTo(bx, by2 - U * 0.42); ctx.stroke(); }
    if (cg.stage === 'fail' && cg.result === 'thief') {
      // 小偷推著你的球跑走，你翻肚子
      const k = Math.min(1, cg.endT / 1.5);
      ball(CX + k * U * 2.5, by - k * U * 1.2, br, time * 3);
      beetle(CX + k * U * 2.5 - br * 0.2, by - k * U * 1.2 + br * 1.1, Math.PI * 0.85, U * 0.5, '#151318', false, time * 16);
      beetle(CX, CY + U * 0.2, Math.sin(time * 9) * 0.3, U * 0.5, '#2a2a30', true, time * 20, true);
      for (let k2 = 0; k2 < 6; k2++) { const a = time * 10 + k2; ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(CX, CY + U * 0.2); ctx.lineTo(CX + Math.cos(a) * U * 0.4, CY + U * 0.2 + Math.sin(a * 1.3) * U * 0.35); ctx.stroke(); }
      return;
    }
    if (cg.stage === 'top') { // 挖洞，把球埋起來
      const k = Math.min(1, cg.endT / 1.2);
      ctx.fillStyle = '#3a2412'; ctx.beginPath(); ctx.ellipse(CX, by + U * 0.1, br * 1.4, br * 0.7, 0, 0, 7); ctx.fill();
      ball(CX, by + k * U * 0.2, br * (1 - 0.5 * k), 0);
      beetle(CX, CY + U * 0.05, Math.PI + Math.sin(time * 12) * 0.2, U * 0.5, '#2a2a30', false, time * 18);
      return;
    }
    const dancing = s.dance > 0;
    ball(CX, by, br, s.len * 1.3);
    if (dancing) { // 爬到球上跳舞：轉圈圈
      beetle(CX, by, time * 7, U * 0.44, '#2a2a30', false, time * 20);
      text('💃', CX + br * 1.4, by - br * 1.2, { size: 18, outline: null });
    } else beetle(CX, CY + U * 0.02, Math.PI, U * 0.5, '#2a2a30', false, s.len * 6);   // 倒著推：頭朝後
    if (!night() && !dancing) { // 太陽下的影子
      const a = relAng(lvNow().az * D2R, s.h) + Math.PI;
      ctx.fillStyle = 'rgba(60,35,10,.25)'; ctx.beginPath(); ctx.ellipse(CX + Math.sin(a) * U * 0.5, by - Math.cos(a) * U * 0.5, br * 0.9, br * 0.6, a, 0, 7); ctx.fill();
    }
  }
  function drawHud(c) {
    const s = cg.s, L0 = lvNow(), pad = 10, w = cw - pad * 2 - 54, prog = clamp(Math.hypot(s.x, s.y) / L0.R, 0, 1);
    // 第一行：離糞堆多遠（進度條）
    ctx.fillStyle = 'rgba(8,14,26,.72)'; rrect(pad, pad, w, 26, 13); ctx.fill();
    ctx.fillStyle = '#3b2a18'; rrect(pad + 4, pad + 4, w - 8, 18, 9); ctx.fill();
    const gg = ctx.createLinearGradient(pad, 0, pad + w, 0); gg.addColorStop(0, '#c98a4b'); gg.addColorStop(1, '#ffd56a');
    ctx.fillStyle = gg; rrect(pad + 4, pad + 4, Math.max(18, (w - 8) * prog), 18, 9); ctx.fill();
    text('💩', pad + 14, pad + 13, { size: 13, outline: null }); text('🏁', pad + w - 14, pad + 13, { size: 13, outline: null });
    text('🪲', pad + 4 + Math.max(9, (w - 8) * prog - 9), pad + 13, { size: 14, outline: null });
    // 第二行：時間、直直度、天上看得到什麼
    const y2 = pad + 60;
    ctx.fillStyle = 'rgba(8,14,26,.72)'; rrect(pad, y2 - 13, narrow ? 92 : 112, 26, 13); ctx.fill();
    const lim = L0.limit ? ` / ${L0.limit}` : '';
    text(`⏱ ${s.t.toFixed(1)}${lim}${T(' 秒', 's')}`, pad + 10, y2, { size: narrow ? 12.5 : 14, align: 'left', color: L0.limit && s.t > L0.limit - 6 ? '#ff9a7a' : '#fff' });
    const cueTxt = c.see < 0.3 ? T('☁️ 看不到天空', '☁️ Sky hidden') : L(CUE_NAME[c.kind]);
    ctx.font = `800 ${narrow ? 12.5 : 14}px ${FONT}`; const tw = ctx.measureText(cueTxt).width + 20;
    const x2 = cw - pad - tw;
    ctx.fillStyle = c.see < 0.3 ? 'rgba(80,30,30,.8)' : 'rgba(8,14,26,.72)'; rrect(x2, y2 - 13, tw, 26, 13); ctx.fill();
    text(cueTxt, x2 + 10, y2, { size: narrow ? 12.5 : 14, align: 'left' });
    // 直直度（第三行，左邊）
    if (s.len > 0.5) {
      const st = M.straightness(s), y3 = y2 + 30;
      ctx.fillStyle = 'rgba(8,14,26,.72)'; rrect(pad, y3 - 13, narrow ? 92 : 112, 26, 13); ctx.fill();
      text(`${T('直直度', 'Straight')} ${Math.round(st * 100)}%`, pad + 10, y3, { size: narrow ? 12.5 : 14, align: 'left', color: st >= 0.8 ? '#9fe3b4' : '#ffcf8a' });
    }
  }
  /** 結束後：從上面看整條路線（北在上）。 */
  function drawMap() {
    const s = cg.s, L0 = lvNow(), k = Math.min(1, cg.endT / 0.6);
    if (k <= 0) return;
    const size = Math.min(cw * (narrow ? 0.5 : 0.36), ch * 0.5), x0 = cw - size - 10, y0 = ch - size - 10, sc = size / (L0.R * 2.3), mx = x0 + size / 2, my = y0 + size / 2;
    ctx.globalAlpha = k;
    ctx.fillStyle = 'rgba(8,14,26,.85)'; rrect(x0, y0, size, size, 14); ctx.fill();
    ctx.strokeStyle = '#ffd56a88'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mx, my, L0.R * sc, 0, 7); ctx.stroke();
    ctx.fillStyle = '#6b4520'; ctx.beginPath(); ctx.arc(mx, my, Math.max(4, sc * 0.9), 0, 7); ctx.fill();
    for (const o of M.WORLDS[cg.lv]) { ctx.fillStyle = o.big ? '#b9837a' : '#888'; ctx.beginPath(); ctx.arc(mx + o.x * sc, my - o.y * sc, Math.max(1.5, o.r * sc), 0, 7); ctx.fill(); }
    // 直線（理想路線）
    const a0 = s.h0; ctx.setLineDash([4, 4]); ctx.strokeStyle = '#9fe3b4aa'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(mx + s.x0 * sc, my - s.y0 * sc); ctx.lineTo(mx + (s.x0 + Math.sin(a0) * L0.R) * sc, my - (s.y0 + Math.cos(a0) * L0.R) * sc); ctx.stroke(); ctx.setLineDash([]);
    const P = s.path, nShow = Math.floor(P.length * Math.min(1, cg.endT / 1.4));
    ctx.strokeStyle = '#ffd56a'; ctx.lineWidth = 2.5; ctx.beginPath();
    for (let i = 0; i < nShow; i++) { const px = mx + P[i][0] * sc, py = my - P[i][1] * sc; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
    ctx.stroke();
    if (nShow > 0) { const q = P[nShow - 1]; text(cg.result === 'top' ? '🪲' : cg.result === 'thief' ? '🥊' : cg.result === 'lost' ? '🧭' : '⏰', mx + q[0] * sc, my - q[1] * sc, { size: 14, outline: null }); }
    text(T('你的路線', 'Your route'), x0 + size / 2, y0 + 14, { size: 12.5, color: '#ffd56a' });
    text(`${T('直直度', 'Straight')} ${Math.round(M.straightness(s) * 100)}%`, x0 + size / 2, y0 + size - 13, { size: 12.5 });
    ctx.globalAlpha = 1;
  }
  function drawRoll() {
    screen();
    U = clamp(Math.min(cw, ch) / 8.2, 34, 80); CX = cw / 2; CY = ch * 0.6;
    const j = shake > 0 && !reduce ? 7 * Math.min(1, shake * 3) : 0;
    ctx.save(); if (j) ctx.translate(rnd(-j, j), rnd(-j, j));
    const c = M.cue(cg.lv, cg.s.t);
    drawGround();
    if (night()) { // 夜晚：四周暗暗的
      const v = ctx.createRadialGradient(CX, CY, U * 1.5, CX, CY, Math.hypot(cw, ch) * 0.6); v.addColorStop(0, 'rgba(5,8,20,0)'); v.addColorStop(1, 'rgba(5,8,20,.65)');
      ctx.fillStyle = v; ctx.fillRect(0, 0, cw, ch);
    }
    drawSky(c); drawPileAndRing(); drawRocks(); drawThieves(); drawPlayer(); drawHint(c);
    ctx.restore();
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${cg.flash * 2})`; ctx.fillRect(0, 0, cw, ch); }
    if (cg.stage === 'ready') {
      ctx.fillStyle = 'rgba(8,14,26,.55)'; ctx.fillRect(0, 0, cw, ch);
      text(`${LEVEL_TEXT[lvNow().id].ico} ${cg.lv + 1}. ${L(LEVEL_TEXT[lvNow().id].name)}`, cw / 2, ch * 0.36, { size: narrow ? 20 : 26 });
      text(T('👆 點一下開始', '👆 Tap to start'), cw / 2, ch * 0.36 + 40, { size: narrow ? 16 : 19, color: '#ffd56a' });
    } else drawHud(c);
    if (cg.stage === 'top' || cg.stage === 'fail') drawMap();
    drawParts();
  }

  // ---------- 玩法二：研究站 ----------
  const VIEW = { w: 1000, h: 640 };
  let vs = 1, vx = 0, vy = 0;
  function fitView() { vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  const toView = (px, py) => [(px - vx) / vs, (py - vy) / vs];
  function vtext(str, x, y, o = {}) {
    // 字不能比畫布小太多，也不能跑出畫布左右兩邊
    const size = (o.size || 14) * clamp(vs, 0.62, 1.2); screen();
    ctx.font = `${o.weight || 800} ${size}px ${FONT}`; const half = ctx.measureText(str).width / 2 + 6;
    text(str, clamp(vx + x * vs, half, Math.max(half, cw - half)), vy + y * vs, { ...o, size }); view();
  }
  /** 波長（奈米）→ 顏色 */
  function lamRGB(l) {
    // 450 nm 藍（色相 220）→ 520 綠（135）→ 580 金（44）
    const hue = l < 520 ? 220 - (l - 450) / 70 * 85 : 135 - (l - 520) / 60 * 91, H = clamp(hue, 40, 230) / 60, S = 0.85, V = 0.95;
    const i = Math.floor(H) % 6, f = H - Math.floor(H), p = V * (1 - S), q = V * (1 - S * f), t = V * (1 - S * (1 - f));
    const [r, g, b] = [[V, t, p], [q, V, p], [p, V, t], [p, q, V], [t, p, V], [V, p, q]][i];
    return [r, g, b].map((v) => Math.round(v * 255));
  }
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; rs.nRun = false; parts.length = 0; pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-dungnav-lab', labDone); } unlock(id); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  // 寶石光
  function setTilt(v) {
    rs.tilt = clamp(v, 0, 80);
    const name = M.colorName(M.lambdaAt(rs.tilt));
    if (!rs.found[name]) { rs.found[name] = true; ding(); floatText({ gold: T('✨ 金色！', '✨ Gold!'), green: T('✨ 綠色！', '✨ Green!'), blue: T('✨ 藍色！', '✨ Blue!') }[name], cw / 2, ch * 0.25); renderPanel(); }
  }
  function goldAnswer(i) { if (rs.goldQ === 1) return; rs.goldQ = i; if (i === 1) { rs.ground = 0.001; hiss(400, 120, 0.8, 0.2); setTimeout(() => labCard('gold'), 900); } else { tone('square', 220, 160, 0.2, 0.05); } renderPanel(); }
  function drawGold() {
    view();
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, '#13202f'); g.addColorStop(1, '#0a1119'); ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    const lam = M.lambdaAt(rs.tilt), [r, gg, b] = lamRGB(lam), col = `rgb(${r},${gg},${b})`;
    // 燈 → 甲蟲 → 眼睛
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(130, 110, 26, 0, 7); ctx.fill(); vtext('💡', 130, 110, { size: 26, outline: null });
    ctx.strokeStyle = 'rgba(255,255,240,.7)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(150, 130); ctx.lineTo(500, 330); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(500, 330); ctx.lineTo(860, 120); ctx.stroke();
    vtext('👀', 870, 110, { size: 34, outline: null });
    if (rs.ground > 0) { // 磨成粉：變成灰褐色
      const k = Math.min(1, rs.ground);
      ctx.fillStyle = '#5b5048'; ctx.beginPath(); ctx.ellipse(500, 420, 200, 60, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#3a3330'; ctx.beginPath(); ctx.ellipse(500, 400, 170, 40, 0, 0, 7); ctx.fill();
      for (let i = 0; i < 90; i++) { const a = i * 2.4, rr = (i % 13) * 12; ctx.fillStyle = i % 3 ? '#7d6a5a' : '#8c7b68'; ctx.beginPath(); ctx.arc(500 + Math.cos(a) * rr * k, 400 + Math.sin(a) * rr * 0.25 * k, 5, 0, 7); ctx.fill(); }
      vtext(T('磨成粉：變成灰褐色了！', 'Ground up: now it is greyish brown!'), 500, 540, { size: 22, color: '#ffd56a' });
      return;
    }
    ctx.save(); ctx.translate(500, 330); const sy = Math.cos(rs.tilt * D2R) * 0.55 + 0.45; ctx.scale(1, sy);
    for (const sd of [-1, 1]) for (let k = -1; k <= 1; k++) { ctx.strokeStyle = '#2a1d10'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(sd * 70, k * 60); ctx.lineTo(sd * 150, k * 80 + 30); ctx.stroke(); }
    const bg = ctx.createLinearGradient(-110, -160, 110, 160);
    bg.addColorStop(0, '#fff'); bg.addColorStop(0.25, col); bg.addColorStop(0.7, `rgb(${r * 0.55 | 0},${gg * 0.55 | 0},${b * 0.55 | 0})`); bg.addColorStop(1, col);
    ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, 30, 120, 150, 0, 0, 7); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, -130, 80, 50, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -85); ctx.lineTo(0, 178); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(-50, -20 + rs.tilt, 22, 60, 0.3, 0, 7); ctx.fill();
    ctx.restore();
    // 放大鏡：一層一層的薄片
    ctx.fillStyle = 'rgba(8,14,26,.8)'; rrect(720, 400, 250, 210, 18); ctx.fill();
    for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? `rgba(${r},${gg},${b},.75)` : 'rgba(255,255,255,.15)'; ctx.fillRect(745, 450 + i * 18, 200, 12); }
    vtext(T('🔍 外殼裡一層層薄片', '🔍 Thin layers in the shell'), 845, 425, { size: 16 });
    vtext(`${T('反射的光', 'Reflected')}: ${Math.round(lam)} nm`, 845, 590, { size: 16, color: col });
    vtext(T('👈 左右拖動，把甲蟲斜過來 👉', '👈 Drag sideways to tilt the beetle 👉'), 330, 600, { size: 20, color: '#ffd56a' });
    vtext(`${T('傾斜', 'Tilt')} ${Math.round(rs.tilt)}°`, 500, 80, { size: 20 });
  }
  // 清道夫：100 個氮點
  const POOL = [{ k: 's', col: '#d9a067' }, { k: 'b', col: '#f0c27a' }, { k: 'm', col: '#b6e07a' }, { k: 'p', col: '#6be39a' }, { k: 'l', col: '#7fb6ff' }];
  const mk = Array.from({ length: M.N_TOTAL }, () => ({ x: 300, y: 250, tx: 300, ty: 250 }));
  function slot(pool, id) {
    const u = M.uniform(7, pool, id), v = M.uniform(9, pool, id);
    if (pool === 0) { const a = u * 6.28, r = Math.sqrt(v) * 1; return [250 + Math.cos(a) * 80 * r, 245 + Math.sin(a) * 22 * r]; }
    if (pool === 1) { const a = u * 6.28, r = Math.sqrt(v); return [250 + Math.cos(a) * 44 * r, 450 + Math.sin(a) * 40 * r]; }
    if (pool === 2) return [400 + u * 330, 330 + v * 250];
    if (pool === 3) return [800 + (u - 0.5) * 60 * (1 - v * 0.6), 260 - v * Math.max(30, plantH())];
    return [910 + u * 80, 300 + v * 60];
  }
  function plantH() { const n = M.nCount(rs.n); return 40 + n[3] * 3.2; }
  function placeMarkers(snap) { rs.n.loc.forEach((p, id) => { const [x, y] = slot(p, id); mk[id].tx = x; mk[id].ty = y; if (snap) { mk[id].x = x; mk[id].y = y; } }); }
  function cleanStart() { ac(); rs.n = M.nStart(); rs.nRun = true; rs.nT = 0; rs.nEnd = false; rs.cleanQ = null; rs.anim = []; placeMarkers(true); pop(500, 0.1); renderPanel(); }
  function cleanBury() {
    if (!rs.nRun || rs.nEnd) return;
    const before = rs.n.buried; rs.n = M.nBury(rs.n, 5);
    if (rs.n.buried > before) { pop(300 + rs.n.buried * 5, 0.08); rs.anim.push({ t: 0 }); placeMarkers(false); for (let i = 0; i < 6; i++) puff(vx + 250 * vs + rnd(-30, 30), vy + 250 * vs, rnd(-80, 80), rnd(-120, -20), 'dust', rnd(3, 6), 0.6, '#b98a55'); }
    updateLab();
  }
  function cleanAnswer(i) { if (rs.cleanQ === 1) return; rs.cleanQ = i; if (i === 1) setTimeout(() => labCard('clean'), 400); else tone('square', 220, 160, 0.2, 0.05); renderPanel(); }
  function stepClean(dt) {
    for (const m of mk) { m.x += (m.tx - m.x) * Math.min(1, dt * 5); m.y += (m.ty - m.y) * Math.min(1, dt * 5); }
    for (const a of rs.anim) a.t += dt; rs.anim = rs.anim.filter((a) => a.t < 1);
    if (!rs.nRun || rs.nEnd) return;
    rs.nT += dt;
    if (rs.nT >= 0.9) {
      rs.nT = 0; rs.n = M.nDay(rs.n); placeMarkers(false);
      if (rs.n.rain) { hiss(3000, 1500, 0.8, 0.05); for (let i = 0; i < 40; i++) puff(vx + rnd(0, 1000) * vs, vy + rnd(0, 120) * vs, 0, rnd(300, 420), 'rain', 2, rnd(0.4, 0.7)); }
      else tone('triangle', 500, 520, 0.06, 0.03);
      if (rs.n.day >= M.N_DAYS) { rs.nEnd = true; const n = M.nCount(rs.n); if (n[3] >= M.N_GOAL) { fanfare(); confetti(vx + 800 * vs, vy + 200 * vs); } else sadTrombone(); renderPanel(); }
      else updateLab();
    }
  }
  function drawClean() {
    view();
    const day = rs.n.day, rainNow = rs.nRun && M.RAIN.includes(day + 1) && !rs.nEnd;
    ctx.fillStyle = rainNow ? '#33404f' : '#7fb3d8'; ctx.fillRect(0, 0, VIEW.w, 260);
    ctx.fillStyle = '#6a4a2c'; ctx.fillRect(0, 260, VIEW.w, VIEW.h - 260);
    ctx.fillStyle = '#7da34a'; ctx.fillRect(0, 252, VIEW.w, 12);
    if (rainNow) for (let k = 0; k < 4; k++) { ctx.fillStyle = '#566270'; ctx.beginPath(); ctx.ellipse(150 + k * 240, 60, 140, 45, 0, 0, 7); ctx.fill(); }
    else { ctx.fillStyle = '#ffe58a'; ctx.beginPath(); ctx.arc(900, 70, 36, 0, 7); ctx.fill(); }
    // 地上的糞、洞、土、植物、流走
    ctx.fillStyle = '#5a3a1c'; ctx.beginPath(); ctx.ellipse(250, 250, 100, 26, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#3c2612'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(250, 262); ctx.quadraticCurveTo(220, 360, 250, 430); ctx.stroke();
    ctx.fillStyle = '#3c2612'; ctx.beginPath(); ctx.arc(250, 450, 58, 0, 7); ctx.fill();
    const h = plantH(); ctx.strokeStyle = '#3f8a3a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(800, 262); ctx.lineTo(800, 262 - h); ctx.stroke();
    ctx.fillStyle = '#58b54f'; for (let k = 0; k < Math.min(8, 1 + h / 40); k++) { const y = 250 - k * 34, sd = k % 2 ? 1 : -1; ctx.beginPath(); ctx.ellipse(800 + sd * 34, y - 10, 34, 13, sd * 0.5, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#9cc8ff'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(880, 300); ctx.lineTo(990, 330); ctx.stroke(); ctx.setLineDash([]);
    for (const a of rs.anim) { const k = a.t; beetleView(250 + Math.sin(k * 3) * 20, 250 + k * 190, 22); }
    for (let id = 0; id < M.N_TOTAL; id++) { const p = rs.n.loc[id], m = mk[id]; ctx.fillStyle = POOL[p].col; ctx.beginPath(); ctx.arc(m.x, m.y, 6, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 1; ctx.stroke(); }
    vtext(T('💩 地上的糞', '💩 Dung on top'), 250, 200, { size: 15 });
    vtext(T('🕳️ 埋進洞', '🕳️ Buried'), 250, 530, { size: 15 });
    vtext(T('🟫 土裡的養分', '🟫 Soil nutrients'), 565, 600, { size: 15 });
    vtext(T('🌱 植物', '🌱 Plant'), 800, 290, { size: 15 });
    vtext(T('💧 被雨沖走', '💧 Washed away'), 930, 380, { size: 14 });
    vtext(`${T('第', 'Day ')}${day}${T(' 天', '')} / ${M.N_DAYS}${rainNow ? T('　🌧️ 下雨了！', '　🌧️ Rain!') : ''}`, 500, 30, { size: 20, color: rainNow ? '#9fd0ff' : '#fff' });
    if (rs.nRun && !rs.nEnd && rs.n.buried < 20) vtext(T('👆 點糞堆，叫糞金龜把糞埋起來！', '👆 Tap the dung so beetles bury it!'), 330, 150, { size: 19, color: '#ffd56a' });
    if (rs.nEnd) { const base = M.nRunNoBeetles(); vtext(`${T('沒有糞金龜的話，植物只有', 'With no beetles the plant gets only')} ${base[3]}`, 600, 150, { size: 17, color: '#ffcf8a' }); }
  }
  function beetleView(x, y, s) { ctx.fillStyle = '#1d1a14'; ctx.beginPath(); ctx.ellipse(x, y, s * 0.6, s * 0.4, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#5a3a1c'; ctx.beginPath(); ctx.arc(x + s * 0.8, y, s * 0.5, 0, 7); ctx.fill(); }
  // 無人機
  function droneAnswer(i) { if (rs.droneQ === 1) return; rs.droneQ = i; if (i === 1) setTimeout(() => labCard('drone'), 400); else tone('square', 220, 160, 0.2, 0.05); renderPanel(); }
  function drawDrone() {
    view();
    ctx.fillStyle = '#060a16'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    const sh = rs.shake ? 1 : 0, jx = sh * Math.sin(time * 31) * 14, jy = sh * Math.cos(time * 27) * 10;
    for (const [x0, kind] of [[40, 'stars'], [520, 'band']]) {
      ctx.save(); rrect(x0, 110, 440, 400, 20); ctx.clip();
      ctx.fillStyle = '#0b1328'; ctx.fillRect(x0, 110, 440, 400);
      ctx.translate(jx, jy);
      if (kind === 'band') { ctx.save(); ctx.translate(x0 + 220, 310); ctx.rotate(0.6); const gb = ctx.createLinearGradient(-70, 0, 70, 0); gb.addColorStop(0, 'rgba(190,200,255,0)'); gb.addColorStop(0.5, 'rgba(220,225,255,.6)'); gb.addColorStop(1, 'rgba(190,200,255,0)'); ctx.fillStyle = gb; ctx.fillRect(-70, -320, 140, 640); ctx.restore(); }
      const r = M.rng(kind === 'band' ? 5 : 3);
      for (let i = 0; i < 60; i++) { const x = x0 + r() * 440, y = 110 + r() * 400, b = r(); ctx.strokeStyle = `rgba(255,255,255,${0.4 + b * 0.6})`; ctx.lineWidth = 1.5 + b * 2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.01 + sh * 22 * Math.sin(time * 31), y + sh * 16 * Math.cos(time * 27)); ctx.stroke(); }
      ctx.restore();
      ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 3; rrect(x0, 110, 440, 400, 20); ctx.stroke();
      vtext(kind === 'band' ? T('📷 B：看銀河光帶', '📷 B: the Milky Way band') : T('📷 A：看一顆一顆星星', '📷 A: single stars'), x0 + 220, 545, { size: 19 });
    }
    vtext(rs.shake ? T('🛸 無人機在晃！星星都糊成一條條了', '🛸 The drone is shaking! The stars smear into streaks') : T('🛸 按「搖晃相機」，看看哪一張還認得出方向', '🛸 Press “Shake the camera” and see which photo still shows the direction'), 500, 60, { size: 19, color: '#ffd56a' });
  }
  // 角
  function hornAnswer(i) { if (rs.hornQ === 1) return; rs.hornQ = i; if (i === 1) { ding(); } else tone('square', 220, 160, 0.2, 0.05); renderPanel(); }
  function genesOff() { if (rs.genesOff) return; rs.genesOff = true; rs.hornT = 0; hiss(800, 2000, 0.6, 0.08); setTimeout(() => labCard('horn'), 1300); renderPanel(); }
  function drawHorn(dt) {
    view();
    ctx.fillStyle = '#16231a'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    if (rs.genesOff) rs.hornT = Math.min(1, rs.hornT + dt);
    const k = rs.genesOff ? rs.hornT : 0;
    // 側面的糞金龜（頭朝左）
    ctx.save(); ctx.translate(500, 360);
    ctx.strokeStyle = '#120d08'; ctx.lineWidth = 10;
    for (const x of [-90, 0, 90]) { ctx.beginPath(); ctx.moveTo(x, 50); ctx.lineTo(x - 30, 140); ctx.lineTo(x - 50, 150); ctx.stroke(); }
    ctx.fillStyle = '#2b2418'; ctx.beginPath(); ctx.ellipse(70, 0, 190, 110, 0, 0, 7); ctx.fill();   // 翅鞘
    ctx.fillStyle = '#3a3122'; ctx.beginPath(); ctx.ellipse(-140, -10, 90, 80, 0, 0, 7); ctx.fill();  // 前胸
    ctx.fillStyle = '#2b2418'; ctx.beginPath(); ctx.ellipse(-240, 20, 55, 40, 0, 0, 7); ctx.fill();   // 頭
    // 前胸的角：關掉翅膀基因就縮小，冒出像小翅膀的東西
    const hornLen = 150 * (1 - k);
    ctx.fillStyle = '#4a3d29'; ctx.beginPath(); ctx.moveTo(-170, -70); ctx.quadraticCurveTo(-200, -70 - hornLen * 0.6, -230 - hornLen * 0.3, -70 - hornLen); ctx.lineTo(-130, -80); ctx.fill();
    if (k > 0) { ctx.globalAlpha = k * 0.8; ctx.fillStyle = '#cfe8ff'; ctx.beginPath(); ctx.ellipse(-150, -95, 50 * k, 22 * k, -0.5, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.beginPath(); ctx.ellipse(40, -50, 120, 30, 0, 0, 7); ctx.fill();
    ctx.restore();
    vtext(k > 0.5 ? T('角不見了，冒出像小翅膀的東西！', 'The horn is gone and a little wing-like flap appears!') : T('糞金龜胸前的角（前胸角）', 'The horn on the beetle’s thorax'), 500, 90, { size: 22, color: '#ffd56a' });
    vtext(T('翅鞘（硬翅膀）', 'Wing cases'), 600, 330, { size: 16 });
  }

  // ---------- 版面 ----------
  function rollTalk() {
    const lv = lvNow(), s = cg.s, c = M.cue(cg.lv, s.t);
    if (cg.stage === 'ready') return L(READY[lv.id]);
    if (cg.stage === 'top') return cg.demo ? T('看到了嗎？<b>天空一歪就拖回金色虛線</b>，看到石頭先繞開，雲來的時候先別亂轉。換你！', 'See? <b>When the sky slips, drag it back onto the gold mark</b>, steer round rocks you can see, and hold steady when clouds come. Your turn!') : L(CLEAR[lv.id]);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${L(FIX[cg.result])}${cg.fresh === 'fight' ? T(' 你拿到一張<b>收集卡</b>：搶球大戰是真的！', ' You got a <b>collector card</b>: ball fights are real!') : ''}`;
    if (cg.demo) return T('看隊長示範：<b>天空一離開金色虛線，就把它轉回來</b>。', 'Watch the Captain: <b>whenever the sky slides off the gold mark, turn it back</b>.');
    if (s.dance > 0 && s.danceN === 1) return T('<b>在球上跳舞</b>……這時可以先轉身，選要往哪裡滾。跳完就會<b>拍下天空</b>！', '<b>Dancing on the ball</b>… you can turn now to pick a direction. When the dance ends the <b>sky snapshot</b> is taken!');
    if (s.dance > 0) return T('<b>摔下來了！</b>爬回球上再跳一次舞，把天空對回金色虛線。', '<b>You tumbled off!</b> Climb back up and dance again, matching the sky to the gold mark.');
    if (c.see < 0.3) return T('<b>雲遮住了！</b>什麼都看不到，先別亂轉，等雲走了馬上修正。', '<b>Clouds!</b> You cannot see anything, so do not turn wildly. Correct as soon as they pass.');
    if (c.kind === 'stars') return T('<b>只剩 18 顆亮星</b>，又暗又會閃，很難認！慢慢對，等銀河回來。', '<b>Only 18 bright stars</b>: dim and twinkly, hard to use! Go gently until the Milky Way returns.');
    const off = M.offDeg(s);
    if (off > 25) return T('<b>歪掉了！</b>把天空<b>拖回金色虛線</b>（跟著黃色箭頭），或按 ↺ ↻。', '<b>Off course!</b> <b>Drag the sky back onto the gold mark</b> (follow the yellow arrow), or press ↺ ↻.');
    if (s.thieves.some((o) => !o.quit && Math.hypot(o.x - s.x, o.y - s.y) < 2.2)) return T('<b>小偷追來了！</b>保持直線，牠就追不上。', '<b>A thief is coming!</b> Keep straight and it cannot catch you.');
    return T('很好！天空對準金色虛線，<b>直直往外滾</b>。', 'Great! Keep the sky on the gold mark and <b>roll straight out</b>.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'gold') {
      if (rs.goldQ === 1) return T('<b>答對了！</b>磨成粉，一層層的薄片被打碎，顏色就不見了。這種顏色叫<b>結構色</b>，不是色素。', '<b>Right!</b> Grinding it smashes the thin layers, so the colour disappears. This is <b>structural colour</b>, not pigment.');
      if (rs.goldQ === 0) return T('再想想：如果顏色是從一層層<b>薄片的構造</b>來的，磨碎了構造還在嗎？', 'Think again: if the colour comes from <b>thin layered structures</b>, are they still there after grinding?');
      if (Object.keys(rs.found).length >= 3) return T('你找到三種顏色了！同一隻甲蟲，<b>換角度就換顏色</b>。那如果把外殼<b>磨成粉</b>呢？', 'You found three colours! The same beetle <b>changes colour with the angle</b>. So what if we <b>grind the shell into powder</b>?');
      return T('金屬光澤的甲蟲像寶石一樣亮，但牠<b>沒有金色的顏料</b>！<b>左右拖動畫面</b>，把甲蟲斜過來，找出<b>金、綠、藍</b>三種顏色。', 'Metallic beetles shine like jewels, but they have <b>no gold paint</b>! <b>Drag sideways</b> to tilt the beetle and find <b>gold, green and blue</b>.');
    }
    if (st === 'clean') {
      const n = M.nCount(rs.n);
      if (!rs.nRun && !rs.nEnd) return T('一坨糞裡有<b>100 個氮點</b>（植物的養分）。糞金龜把糞<b>埋進土裡</b>，養分就給植物用；放在地上，<b>下雨</b>會沖走。14 天內讓植物吃到 30 個以上！', 'A dung pat holds <b>100 nitrogen dots</b> (plant food). When dung beetles <b>bury</b> it, plants can use it; left on top, <b>rain</b> washes it away. Get at least 30 into the plant in 14 days!');
      if (rs.nEnd) {
        if (n[3] < M.N_GOAL) return T(`植物只吃到 ${n[3]} 個。<b>要在下雨前（第 4 天）</b>趕快點糞堆，把糞埋起來！`, `The plant only got ${n[3]}. <b>Tap the dung quickly before the rain on day 4</b> to bury it!`);
        if (rs.cleanQ === 1) return T('<b>沒錯！</b>氮點一個都沒有變多或變少，加起來<b>一直是 100</b>，只是從糞<b>搬家</b>到土裡、植物，或被雨沖走。', '<b>Exactly!</b> Not one nitrogen dot was made or destroyed: they <b>always add up to 100</b>. They just <b>moved</b> from the dung to the soil, the plant, or away with the rain.');
        if (rs.cleanQ === 0) return T('數數看下面五格加起來是多少？分解會讓氮<b>變多</b>嗎？', 'Add up the five boxes below. Does breaking down dung <b>make</b> more nitrogen?');
        return T(`<b>植物長大了！</b>吃到 ${n[3]} 個氮點。問題來了：糞被分解以後，氮<b>變多</b>了嗎？`, `<b>The plant grew!</b> It got ${n[3]} nitrogen dots. Question: after the dung broke down, is there <b>more</b> nitrogen?`);
      }
      if (rs.n.buried < 30 && rs.n.day < 4) return T('<b>快點糞堆！</b>第 4 天會下雨。', '<b>Tap the dung fast!</b> Rain comes on day 4.');
      return T('看氮點搬家：埋進洞→土裡→植物。下雨時，<b>地上的糞</b>會被沖走。', 'Watch the dots move: buried → soil → plant. When it rains, <b>dung left on top</b> is washed away.');
    }
    if (st === 'drone') {
      if (rs.droneQ === 1) return T('<b>答對了！</b>2024 年，科學家學糞金龜：照片晃動時，一顆顆星星會糊掉，但<b>銀河的光帶</b>還是看得出方向。以後可能幫無人機在夜裡認路！', '<b>Right!</b> In 2024 scientists learned from dung beetles: when a photo shakes, single stars smear, but <b>the band of the Milky Way</b> still shows the direction. One day it may help drones find their way at night!');
      if (rs.droneQ === 0) return T('再看一次：搖晃的時候，一顆一顆的星星變成什麼樣子？', 'Look again: what happens to single stars when the camera shakes?');
      if (rs.shake) return T('看！一顆一顆的星星<b>糊成一條條</b>了。那<b>銀河的光帶</b>呢？還看得出往哪個方向斜嗎？', 'Look! The single stars <b>smear into streaks</b>. What about <b>the Milky Way band</b>? Can you still tell which way it leans?');
      return T('科學家想讓<b>無人機</b>也學糞金龜看天空認方向。可是飛行的時候相機一直晃……按<b>📳 搖晃相機</b>，比一比兩張照片。', 'Scientists want <b>drones</b> to find direction from the sky like dung beetles. But the camera shakes in flight… Press <b>📳 Shake the camera</b> and compare the two photos.');
    }
    if (rs.genesOff) return T('<b>角縮回去了，還冒出像小翅膀的東西！</b>2019 年的研究發現，糞金龜<b>胸前的角</b>是用做翅膀的基因做出來的。演化常常把舊零件拿來做新東西。', '<b>The horn shrank and a little wing-like flap appeared!</b> A 2019 study found that the <b>horns on a dung beetle’s thorax</b> are made with wing genes. Evolution often reuses old parts to build new things.');
    if (rs.hornQ === 1) return T('<b>答對了，是翅膀！</b>按「關掉翅膀基因」看看會發生什麼事。', '<b>Right, wings!</b> Press “Switch off the wing genes” and see what happens.');
    if (rs.hornQ !== null) return T('不是喔！提示：這個角長在胸部，就在翅膀的前面一節。', 'Not quite! Hint: this horn grows on the thorax, one segment in front of the wings.');
    return T('有的糞金龜胸前長了<b>角</b>，可以打架、搶洞。猜猜看：做出這個角的基因，原本是做什麼用的？', 'Some dung beetles have a <b>horn</b> on the thorax for fighting over burrows. Guess: what did the genes that build this horn originally make?');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('糞金龜收集卡', 'Dung beetle cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'roll' ? cg.stage === 'roll' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'roll') {
      const top = unlockedLevel(), st = cg.stage, auto = cg.demo || cg.auto;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🪲 ${T('做好糞球，出發！', 'Ball ready. Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'roll' ? `<div class="pad steer">
            <button class="pm hold" id="left" type="button" ${auto ? 'disabled' : ''}><span class="big">↺</span><span>${T('往左轉', 'Turn left')}</span></button>
            <button class="pm hold" id="right" type="button" ${auto ? 'disabled' : ''}><span class="big">↻</span><span>${T('往右轉', 'Turn right')}</span></button>
          </div>
          <p class="steer-note">${T('也可以<b>在畫面上拖動天空</b>，把它拖回金色虛線。<span class="kb">鍵盤：← →</span>', 'You can also <b>drag the sky on the screen</b> back onto the gold mark. <span class="kb">Keyboard: ← →</span>')}</p>` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('安全滾出去了！', 'Safely away!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${T(`★ 滾到安全的地方　★ ${M.PAR[cg.lv]} 秒內（你用了 ${cg.s.t.toFixed(1)} 秒）　★ 直直度 80% 以上（你是 ${Math.round(M.straightness(cg.s) * 100)}%）`, `★ Reach safety　★ Within ${M.PAR[cg.lv]} s (you took ${cg.s.t.toFixed(1)} s)　★ At least 80% straight (you got ${Math.round(M.straightness(cg.s) * 100)}%)`)}${cg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再滾一次', 'Roll again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：糞金龜研究站 →', 'Next: the dung beetle lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再滾一次', 'Roll again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再滾一次', 'Roll again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'roll' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startRoll());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      bindHold($('#left'), (on) => { cg.held.l = on; });
      bindHold($('#right'), (on) => { cg.held.r = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      rollKey = ''; updateRoll();
    } else {
      const st = rs.st, n = M.nCount(rs.n), done = (id) => labDone[id];
      let body = '';
      if (st === 'gold') {
        body = `<div class="chips">${['gold', 'green', 'blue'].map((k) => `<span class="${k}${rs.found[k] ? ' on' : ''}">${{ gold: T('金', 'Gold'), green: T('綠', 'Green'), blue: T('藍', 'Blue') }[k]}</span>`).join('')}</div>
          <div class="two-btn"><button class="ghost wide" id="tl" type="button">◀ ${T('斜少一點', 'Less tilt')}</button><button class="ghost wide" id="tr" type="button">${T('斜多一點', 'More tilt')} ▶</button></div>
          ${Object.keys(rs.found).length >= 3 ? `<fieldset class="quiz"><legend><i>?</i>${T('把金色的外殼磨成粉，粉會是什麼顏色？', 'Grind the golden shell into powder. What colour is the powder?')}</legend>
            <button type="button" data-q="gold" data-i="0" class="${rs.goldQ === 0 ? 'wrong' : ''}" ${rs.goldQ === 1 ? 'disabled' : ''}>✨ ${T('還是金色亮晶晶', 'Still shiny gold')}</button>
            <button type="button" data-q="gold" data-i="1" class="${rs.goldQ === 1 ? 'right' : ''}" ${rs.goldQ === 1 ? 'disabled' : ''}>🟤 ${T('變成灰灰褐褐的', 'Dull greyish brown')}</button></fieldset>` : ''}`;
      } else if (st === 'clean') {
        body = `${!rs.nRun || rs.nEnd ? `<button class="cta small" id="nstart" type="button">${rs.nEnd ? '🔁 ' + T('再來一次', 'Play again') : '▶ ' + T('開始 14 天', 'Start 14 days')}</button>` : `<button class="cta" id="bury" type="button">🪲 ${T('埋起來！', 'Bury it!')}</button>`}
          <div class="ledger" role="group" aria-label="${T('氮點帳本', 'Nitrogen ledger')}">${[['s', T('地上', 'Top')], ['b', T('洞裡', 'Buried')], ['m', T('土裡', 'Soil')], ['p', T('植物', 'Plant')], ['l', T('沖走', 'Lost')]].map(([k, t], i) => `<div class="${k}"><span>${t}</span><b id="led-${k}">${n[i]}</b></div>`).join('')}</div>
          <p class="sum">${T('加起來', 'Total')}：<b id="led-sum">${n.reduce((a, b) => a + b, 0)}</b> ${T('個氮點（每個 = 1 毫克）', 'nitrogen dots (1 mg each)')}</p>
          ${rs.nEnd && n[3] >= M.N_GOAL ? `<fieldset class="quiz"><legend><i>?</i>${T('糞被分解以後，氮變多了嗎？', 'After the dung broke down, is there more nitrogen?')}</legend>
            <button type="button" data-q="clean" data-i="0" class="${rs.cleanQ === 0 ? 'wrong' : ''}" ${rs.cleanQ === 1 ? 'disabled' : ''}>📈 ${T('變多了，分解會生出氮', 'More: breaking down makes nitrogen')}</button>
            <button type="button" data-q="clean" data-i="1" class="${rs.cleanQ === 1 ? 'right' : ''}" ${rs.cleanQ === 1 ? 'disabled' : ''}>🏠 ${T('一樣是 100，只是搬家了', 'Still 100: it just moved')}</button></fieldset>` : ''}`;
      } else if (st === 'drone') {
        body = `<button class="cta small" id="shake" type="button" aria-pressed="${rs.shake}">📳 ${rs.shake ? T('停止搖晃', 'Stop shaking') : T('搖晃相機', 'Shake the camera')}</button>
          ${rs.shakeT > 1 ? `<fieldset class="quiz"><legend><i>?</i>${T('相機在晃的時候，哪一張比較看得出方向？', 'While the camera shakes, which photo shows the direction better?')}</legend>
            <button type="button" data-q="drone" data-i="0" class="${rs.droneQ === 0 ? 'wrong' : ''}" ${rs.droneQ === 1 ? 'disabled' : ''}>A ${T('一顆一顆的星星', 'Single stars')}</button>
            <button type="button" data-q="drone" data-i="1" class="${rs.droneQ === 1 ? 'right' : ''}" ${rs.droneQ === 1 ? 'disabled' : ''}>B ${T('銀河的光帶', 'The Milky Way band')}</button></fieldset>` : ''}`;
      } else {
        body = `<fieldset class="quiz"><legend><i>?</i>${T('做出「胸前的角」的基因，原本是做什麼的？', 'The genes that build the thorax horn originally make…')}</legend>
            ${[T('🦵 腳', '🦵 Legs'), T('🪽 翅膀', '🪽 Wings'), T('👄 嘴巴', '👄 Mouthparts')].map((t, i) => `<button type="button" data-q="horn" data-i="${i}" class="${rs.hornQ === i ? (i === 1 ? 'right' : 'wrong') : ''}" ${rs.hornQ === 1 ? 'disabled' : ''}>${t}</button>`).join('')}</fieldset>
          ${rs.hornQ === 1 ? `<button class="cta small" id="genes" type="button" ${rs.genesOff ? 'disabled' : ''}>🧬 ${T('關掉翅膀基因', 'Switch off the wing genes')}</button>` : ''}`;
      }
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('gold') ? 'done' : ''}">${T('找出寶石光的祕密', 'Discover the secret of the jewel shine')}</li>
          <li class="${done('clean') ? 'done' : ''}">${T('讓植物吃到 30 個氮點', 'Get 30 nitrogen dots into the plant')}</li>
          <li class="${done('drone') ? 'done' : ''}">${T('幫無人機選出夜裡的指南針', 'Pick a night compass for the drone')}</li>
          <li class="${done('horn') ? 'done' : ''}">${T('找出角是從哪裡來的', 'Find out where the horn came from')}</li>
        </ul>
        ${STATIONS.every(done) ? `<p class="fact">🎧 ${T(`四站都完成了！你是<b>糞金龜博士</b>。<a href="${C.podcast.url}">聽 EP.246</a> 聽更多黃金滾糞蟲的故事。`, `All four stations done! You are a <b>dung beetle doctor</b>. <a href="${C.podcast.url}">Listen to EP.246</a> for more.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      panel.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => { const i = +b.dataset.i; ({ gold: goldAnswer, clean: cleanAnswer, drone: droneAnswer, horn: hornAnswer })[b.dataset.q](i); }; });
      $('#tl')?.addEventListener('click', () => { ac(); setTilt(rs.tilt - 10); });
      $('#tr')?.addEventListener('click', () => { ac(); setTilt(rs.tilt + 10); });
      $('#nstart')?.addEventListener('click', cleanStart);
      $('#bury')?.addEventListener('click', cleanBury);
      $('#shake')?.addEventListener('click', () => { ac(); rs.shake = !rs.shake; if (rs.shake) hiss(200, 400, 0.6, 0.08); renderPanel(); });
      $('#genes')?.addEventListener('click', genesOff);
      labKey = ''; updateLab();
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
  let rollKey = '', labKey = '';
  function updateRoll() {
    if (tab !== 'roll' || !$('#talk')) return;
    const talk = rollTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === rollKey) return; rollKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const s = cg.s;
    canvas?.setAttribute('aria-label', T(`${L(LEVEL_TEXT[lvNow().id].name)}：糞金龜推著糞球，離糞堆 ${Math.round(M.radius(s) * 10) / 10}，終點 ${lvNow().R}；偏了 ${Math.round(M.offDeg(s))} 度。`, `${L(LEVEL_TEXT[lvNow().id].name)}: the beetle pushes its ball, ${Math.round(M.radius(s) * 10) / 10} from the pile, goal ${lvNow().R}; ${Math.round(M.offDeg(s))} degrees off course.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const n = M.nCount(rs.n);
    for (const [i, k] of ['s', 'b', 'm', 'p', 'l'].entries()) { const el = $(`#led-${k}`); if (el && el.textContent !== String(n[i])) el.textContent = n[i]; }
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`糞金龜研究站：${L(ST_TEXT[rs.st].name)}`, `Dung beetle lab: ${L(ST_TEXT[rs.st].name)}`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'roll') resetRoll();
    tab = next; $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    if (tab === 'lab') placeMarkers(true);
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('仰望星空的滾糞蟲', 'The stargazing dung roller')}</p>
          <h1>${T('糞金龜的<em>星空導航</em>', 'The dung beetle’s <em>star compass</em>')}</h1>
          <p class="sub">${T('糞金龜倒著推糞球，看不到前面，卻能滾出一條直線！牠看的是天上的太陽、月光，還有銀河。換你當糞金龜，甩掉搶球的小偷！', 'Dung beetles push their balls backwards and cannot see ahead, yet they roll in a straight line! They steer by the Sun, the Moon and even the Milky Way. Be the beetle and leave the ball thieves behind!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="roll" aria-selected="${tab === 'roll'}"><span class="n">1</span><span class="t">🪲 ${T('滾球回家', 'Roll it home')}<small>${T('太陽、月光、銀河指南針', 'Sun, Moon and Milky Way compass')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('糞金龜研究站', 'Dung beetle lab')}<small>${T('寶石光、清道夫、無人機、角', 'Jewel shine, clean-up, drones, horns')}</small></span></button>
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
          <h2>${T('滾糞蟲的三個祕密', 'Three secrets of the dung roller')}</h2>
          <div class="steps">
            <article><div class="ico">💃</div><h3>${T('倒著推，先跳舞', 'Push backwards, dance first')}</h3><p>${T('滾糞蟲用後腳推球、頭朝下，看不到前面。牠先爬上球頂<b>轉圈跳舞</b>，把天空的樣子記下來（天空快照），再對照著滾。糞堆旁邊有很多<b>搶球的</b>，滾<b>直線</b>離開最快。', 'A ball-roller pushes with its back legs, head down, so it cannot see ahead. First it climbs on top and <b>dances in a circle</b> to memorise the sky (a sky snapshot), then rolls by matching it. The dung pile is full of <b>ball thieves</b>, and a <b>straight line</b> is the quickest way out.')}</p></article>
            <article><div class="ico">🌌</div><h3>${T('太陽、月光、銀河', 'Sun, Moon, Milky Way')}</h3><p>${T('白天看<b>太陽</b>；晚上看月光的<b>偏振條紋</b>（2003 年發現）；沒有月亮就看<b>銀河的光帶</b>（2013 年在南非發現，第一次發現昆蟲用銀河認方向）。戴上遮住天空的小帽子，或遇到陰天，牠們就滾不直了。', 'By day, <b>the Sun</b>; at night, the <b>polarisation stripes</b> of moonlight (found in 2003); with no Moon, <b>the band of the Milky Way</b> (found in South Africa in 2013, the first insect known to use it). With a little cap hiding the sky, or on cloudy nights, they cannot roll straight.')}</p></article>
            <article><div class="ico">♻️</div><h3>${T('清道夫和寶石', 'Clean-up crew and jewels')}</h3><p>${T('糞金龜把糞埋進土裡，養分回到土壤、讓植物長大。有些金龜子家族的甲蟲閃著金屬光澤，靠的是外殼裡一層層的<b>結構色</b>；糞金龜胸前的角，竟然是用<b>做翅膀的基因</b>做的！', 'Dung beetles bury dung, returning nutrients to the soil so plants grow. Some beetles in the scarab family shine like metal thanks to layered <b>structural colour</b> in their shells, and the horns on a dung beetle’s thorax are built with <b>wing genes</b>!')}</p></article>
          </div>
          <p class="more">${T('2024 年，南澳大學和瑞典隆德大學的科學家學糞金龜，用電腦從晃動的照片裡量出銀河的方向，想幫無人機和衛星在夜裡認路。觀察野外的糞金龜時，不要用手摸糞便，看完要洗手。', 'In 2024, scientists from the University of South Australia and Lund University learned from dung beetles to measure the Milky Way’s direction in shaky photos by computer, hoping to help drones and satellites find their way at night. When watching wild dung beetles, do not touch the dung, and wash your hands afterwards.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：閃閃發亮的黃金滾糞蟲、生態系的清道夫、看著銀河認路的導航大師，還有學糞金龜的無人機導航，以及從翅膀來的角。', 'This experiment game goes with this episode of Science Good Listen: shining golden dung rollers, nature’s clean-up crew, a navigator that steers by the Milky Way, drone navigation inspired by beetles, and horns that came from wings.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的動物大觀園島聽故事', 'Listen on Animal Park Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); rollKey = ''; labKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const angOf = (e) => { const r = canvas.getBoundingClientRect(); return Math.atan2(e.clientX - r.left - CX, -(e.clientY - r.top - CY)); };
    canvas.onpointerdown = (e) => {
      ac();
      if (tab === 'roll') {
        if (cg.stage === 'ready') { startRoll(); return; }
        if (cg.stage === 'roll' && !cg.demo && !cg.auto) { cg.dragging = { a: angOf(e), id: e.pointerId }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else if (rs.st === 'gold' && rs.goldQ !== 1) { rs.drag = { x: e.clientX, t: rs.tilt }; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      else if (rs.st === 'clean') {
        const r = canvas.getBoundingClientRect(), [x, y] = toView(e.clientX - r.left, e.clientY - r.top);
        if (rs.nRun && !rs.nEnd && Math.hypot(x - 250, (y - 240) * 2) < 200) cleanBury();
        else if (!rs.nRun || rs.nEnd) cleanStart();
      }
    };
    canvas.onpointermove = (e) => {
      if (tab === 'roll' && cg.dragging && cg.stage === 'roll') { const a = angOf(e), d = M.wrap(a - cg.dragging.a); cg.dragging.a = a; cg.drag -= clamp(d, -0.5, 0.5); }
      else if (tab === 'lab' && rs.drag) setTilt(rs.drag.t + (e.clientX - rs.drag.x) / Math.max(120, cw) * 120);
    };
    canvas.onpointerup = canvas.onpointercancel = () => { cg.dragging = null; rs.drag = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links, .stations')) return;
    if (tab === 'roll') {
      if (cg.stage === 'roll' && !cg.demo && !cg.auto) {
        if (['ArrowLeft', 'a', 'A'].includes(e.key)) { cg.keys.l = true; e.preventDefault(); }
        else if (['ArrowRight', 'd', 'D'].includes(e.key)) { cg.keys.r = true; e.preventDefault(); }
      } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startRoll(); e.preventDefault(); }
    } else if (rs.st === 'gold' && onBody) {
      if (e.key === 'ArrowLeft') { setTilt(rs.tilt - 5); e.preventDefault(); } else if (e.key === 'ArrowRight') { setTilt(rs.tilt + 5); e.preventDefault(); }
    } else if (rs.st === 'clean' && onBody && e.key === ' ') { if (rs.nRun && !rs.nEnd) cleanBury(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (['ArrowLeft', 'a', 'A'].includes(e.key)) cg.keys.l = false;
    if (['ArrowRight', 'd', 'D'].includes(e.key)) cg.keys.r = false;
  });
  window.addEventListener('blur', () => { cg.keys = { l: false, r: false }; cg.held = { l: false, r: false }; cg.dragging = null; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'roll') { stepRoll(dt); drawRoll(); }
    else {
      stepParts(dt); fitView(); screen(); ctx.fillStyle = '#07101e'; ctx.fillRect(0, 0, cw, ch);
      if (rs.st === 'drone' && rs.shake) { rs.shakeT += dt; if (rs.shakeT > 1 && rs.shakeT - dt <= 1) renderPanel(); }
      stepClean(dt);
      if (rs.st === 'gold') { if (rs.ground > 0) rs.ground += dt; drawGold(); } else if (rs.st === 'clean') drawClean(); else if (rs.st === 'drone') drawDrone(); else drawHorn(dt);
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetRoll(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__dungnav = { cg, rs, M, startRoll, retry, demo, selectLevel, setTab, setStation, setTilt, cleanStart, cleanBury, play(i) { if (cg.stage === 'roll') resetRoll(); if (tab !== 'roll') setTab('roll'); if (i !== undefined) cg.lv = i; resetRoll(); startRoll('auto'); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
