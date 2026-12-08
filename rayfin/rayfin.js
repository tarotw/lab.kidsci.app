'use strict';
// 魟魚貼著海床飛——抬頭抵消海底吸力、躲在海底找點心、用力拍飛過珊瑚礁（貼著海床飛），
// 再翻過來看臉、看馬賽克骨板長大、跟著鬼蝠魟深潛（魟魚大解密）。規則和數字來自 rayfin-model.js。
(() => {
  const C = window.CONFIG, M = window.RayfinModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'fly';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const fmt = (n) => Math.round(n).toLocaleString(lang ? 'en-US' : 'zh-TW');
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";

  // ---------- 文字：貼著海床飛 ----------
  const LEVEL_TEXT = {
    sand: { ico: '🦐', name: ['沙地點心', 'Snacks in the sand'], short: ['沙地', 'Sand'] },
    shark: { ico: '🦈', name: ['躲開雙髻鯊', 'Hide from the hammerhead'], short: ['鯊魚', 'Shark'] },
    reef: { ico: '🪸', name: ['飛過珊瑚礁', 'Over the reef'], short: ['珊瑚礁', 'Reef'] },
    robot: { ico: '🤖', name: ['機器魟魚出任務', 'Robot ray mission'], short: ['機器魟魚', 'Robot ray'] },
  };
  const READY = {
    sand: ['你是一隻魟魚，要貼著海底找<b>埋在沙裡的小蝦</b>。<b>按住「抬頭」</b>就往上，放開就往下沉。小心！越靠近海底，<b>藍色的吸力</b>越會把你往下拉。', 'You are a ray hunting for <b>shrimp buried in the sand</b>. <b>Hold “Nose up”</b> to rise and let go to sink. Careful! The closer you get to the bottom, the harder the <b>blue suction</b> pulls you down.'],
    shark: ['上面有一隻<b>雙髻鯊</b>在巡邏，牠最愛吃魟魚！待在<b>綠色躲藏區</b>，游太高、碰到紅色的線，牠就會看到你。', 'A <b>hammerhead shark</b> is patrolling above, and rays are its favourite food! Stay in the <b>green hiding zone</b>. Swim up into the red zone and it will spot you.'],
    reef: ['前面有<b>高高的珊瑚礁</b>，光抬頭爬不上去。按住<b>🦋 用力拍</b>就能衝上去，可是<b>貼著海底拍，會越拍越被吸下去</b>！先抬頭爬過黃色的<b>拍翅膀線</b>，再用力拍。', 'There is a <b>tall reef</b> ahead, too steep to climb with your nose up alone. Hold <b>🦋 Flap</b> to shoot upwards, but <b>flap close to the bottom and you only get sucked down</b>! Tilt up above the yellow <b>flap line</b> first, then flap hard.'],
    robot: ['2026 年，科學家用<b>機器魟魚鰭</b>發現了海底吸力。現在你來開一台<b>仿魟鰭水下機器人</b>：鑽過<b>漁網</b>下面、飛過礁石，拍下 7 種海底生物。它游得比較快，吸力也比較強喔！', 'In 2026, scientists discovered the ground suction with a <b>robotic ray fin</b>. Now you pilot a <b>ray-inspired underwater robot</b>: slip under the <b>fishing nets</b>, fly over the rocks and photograph 7 sea-floor animals. It is faster, so the suction is stronger too!'],
  };
  const FAIL = {
    sand: ['<b>噗！一頭栽進沙裡，吃了一嘴沙！</b>貼著海底時，鰭會被往下吸，放開太久就被吸到底了。', '<b>Pfff! You ploughed into the sand and got a mouthful of it!</b> Near the bottom the fins are sucked down, and you let go for too long.'],
    flap: ['<b>越拍越往下！</b>貼著海底用力上下拍，海底的吸力比往上的力還大，一下子就被吸到沙裡了。', '<b>The harder you flapped, the faster you sank!</b> Flapping close to the bottom makes the suction stronger than the lift, so you were sucked into the sand.'],
    rock: ['<b>咚！撞到礁石了！</b>珊瑚礁太高，來不及爬上去。', '<b>Bonk! You hit the reef!</b> It was too tall to climb in time.'],
    net: ['<b>卡在漁網上了！</b>網子垂得很低，要壓低才鑽得過去。', '<b>Stuck in the fishing net!</b> It hangs low, so you have to stay down to slip underneath.'],
    shark: ['<b>被雙髻鯊發現了！</b>游太高、離海底太遠，鯊魚一眼就看到你，你只好逃走。', '<b>The hammerhead spotted you!</b> You swam too high above the bottom, so the shark saw you and you had to flee.'],
    high: ['<b>游到太上面了！</b>離海底太遠，找不到埋在沙裡的點心。', '<b>You swam up too high!</b> Too far from the bottom to find the snacks buried in the sand.'],
    hungry: ['<b>游到終點了，可是肚子還好餓……</b>點心都埋在沙裡，要貼近海底才吃得到。', '<b>You made it to the end, but you are still hungry…</b> The snacks are buried in the sand, so you have to stay close to the bottom.'],
  };
  const FIX = {
    sand: ['改進：快碰到沙的時候<b>按住抬頭</b>，抬幾度就能把吸力抵消。', 'Fix: <b>hold Nose up</b> before you touch the sand. A few degrees cancels the suction.'],
    flap: ['改進：在黃色<b>拍翅膀線</b>下面只<b>抬頭</b>，爬過線再用力拍。', 'Fix: below the yellow <b>flap line</b> just <b>tilt up</b>. Flap hard only above it.'],
    rock: ['改進：看到礁石就<b>早一點抬頭</b>，爬過拍翅膀線後<b>按住用力拍</b>衝上去。', 'Fix: <b>tilt up early</b> when you see the reef, then <b>hold Flap</b> once you are above the flap line.'],
    net: ['改進：網子前面<b>放開</b>往下沉，貼著海底輕輕抬頭鑽過去。', 'Fix: <b>let go</b> before the net to sink, then tilt gently to skim under it.'],
    shark: ['改進：放開讓自己<b>低頭滑回綠色躲藏區</b>，眼睛盯著紅色的線。', 'Fix: let go so you <b>glide back down into the green zone</b>, and watch the red line.'],
    high: ['改進：不要一直按住，<b>點一下、放一下</b>，貼著海底游。', 'Fix: do not hold all the time. <b>Tap and release</b> to skim the bottom.'],
    hungry: ['改進：看到沙裡的點心，<b>放開</b>往下一點點，再抬頭。', 'Fix: when you see a snack, <b>let go</b> to dip down a little, then tilt up again.'],
  };
  const WIN = {
    sand: ['<b>吃飽了！</b>你學會了魟魚的祕密：<b>頭抬幾度</b>，就能把海底的吸力抵消，穩穩貼著海底飛。', '<b>Full!</b> You learned the ray’s secret: <b>tilt your nose up a few degrees</b> to cancel the ground suction and skim the bottom steadily.'],
    shark: ['<b>鯊魚都沒發現你！</b>貼著海底的魟魚很難被看到，很多魟魚還會把自己埋進沙裡躲起來。', '<b>The shark never saw you!</b> Rays close to the bottom are hard to spot, and many even bury themselves in the sand.'],
    reef: ['<b>飛過珊瑚礁了！</b>用力上下拍很有力（大洋裡的鬼蝠魟就這樣游），可是貼近海底時要換成<b>抬頭和波浪鰭</b>。', '<b>Over the reef!</b> Flapping hard is powerful (that is how oceanic mantas swim), but near the bottom you switch to <b>tilting up and rippling your fins</b>.'],
    robot: ['<b>任務完成！</b>2026 年的研究就是這樣：機器魟魚鰭靠近底部會被吸下去，抬幾度就好了。將來的水下機器人，也許就不會撞到海底了。', '<b>Mission complete!</b> That is what the 2026 study found: a robotic ray fin near the bottom gets sucked down, and a few degrees of tilt fixes it. Future underwater robots may never hit the sea floor.'],
  };

  // ---------- 文字：魟魚大解密 ----------
  const FACE_TEXT = {
    nose: { name: ['鼻孔', 'Nostrils'], fake: ['「眼睛」', '“Eyes”'], fact: ['<b>這不是眼睛，是鼻孔！</b>魟魚用它聞味道，找埋在沙裡的小蝦和螃蟹。', '<b>These are not eyes, they are nostrils!</b> The ray smells with them to find shrimp and crabs buried in the sand.'] },
    mouth: { name: ['嘴巴', 'Mouth'], fake: ['「笑容」', '“Smile”'], fact: ['<b>笑容是嘴巴！</b>嘴巴在肚子下面，剛好可以把沙裡的點心吸進去。', '<b>The smile is the mouth!</b> It is underneath, just right for sucking snacks out of the sand.'] },
    gill: { name: ['鰓裂（5 對）', 'Gill slits (5 pairs)'], fake: ['「鬍子」', '“Whiskers”'], fact: ['<b>這 5 對小縫是鰓裂。</b>水從這裡流出去，就像鯊魚的鰓，只是魟魚的鰓開在肚子下面。', '<b>These 5 pairs of slits are gill slits.</b> Water flows out here, like a shark’s gills, but a ray’s are underneath.'] },
    eye: { name: ['真正的眼睛', 'Real eyes'], fake: ['', ''], fact: ['<b>真正的眼睛在背上！</b>埋在沙裡的時候，只露出眼睛偷看上面有沒有危險。', '<b>The real eyes are on top!</b> When the ray hides in the sand, only its eyes peek out to watch for danger.'] },
    spiracle: { name: ['噴水孔', 'Spiracles'], fake: ['', ''], fact: ['<b>眼睛後面的小洞叫噴水孔。</b>埋在沙裡時從這裡吸乾淨的水來呼吸，嘴巴就不會吸進沙子。', '<b>The holes behind the eyes are spiracles.</b> When the ray is buried, it breathes in clean water through them so it does not suck in sand.'] },
  };
  const STATIONS = [['face', '🙂', ['翻過來看臉', 'Flip and look']], ['tiles', '🧩', ['馬賽克骨板', 'Mosaic tiles']], ['dive', '🌑', ['深潛 1,246 公尺', 'Dive 1,246 m']]];

  // ---------- 收集卡 ----------
  const REC = {
    bury: { ico: '🏖️', name: ['埋進沙裡', 'Buried in sand'], text: ['撞進沙裡不一定是壞事：很多魟魚會故意把自己埋進沙裡躲起來，只露出眼睛和噴水孔。', 'Ending up in the sand is not always bad: many rays bury themselves on purpose, with only their eyes and spiracles showing.'], how: ['失敗一次', 'Fail once'] },
    romeo: { ico: '🎭', name: ['羅密歐假面魟', 'Fiji maskray'], text: ['2025 年在斐濟描述的新物種，背上有藍色斑點，像戴了面具。名字是紀念研究者過世的爸爸 Romeo。', 'A new species described from Fiji in 2025, with blue spots and a mask-like face. It is named after the lead researcher’s late father, Romeo.'], how: ['過第 1 關', 'Clear level 1'] },
    rubio: { ico: '🐟', name: ['長鼻太平洋魟', 'Longnose Pacific stingray'], text: ['2025 年在哥倫比亞的太平洋岸描述的新物種，鼻子又尖又長，尾巴很長，身體可以寬到 125 公分。', 'A new species described in 2025 from the Pacific coast of Colombia, with a long pointed snout, a very long tail and a body up to 125 cm wide.'], how: ['過第 2 關', 'Clear level 2'] },
    manta: { ico: '🦋', name: ['拍動和波浪', 'Flap or ripple'], text: ['大洋裡的鬼蝠魟整片鰭上下拍，像鳥一樣「飛」；貼著海底的魟魚讓波浪從頭傳到尾。研究發現波浪式在海底比較穩。', 'Oceanic mantas flap their whole fins like a bird’s wings; bottom-living rays send ripples from front to back. Rippling turns out to be steadier near the bottom.'], how: ['過第 3 關', 'Clear level 3'] },
    robot: { ico: '🤖', name: ['機器魟魚鰭', 'Robotic ray fin'], text: ['加州大學河濱分校用機器鰭做實驗：靠近底部不是被往上推，而是被往下吸；鰭往上抬幾度，吸力就不見了。', 'UC Riverside tested a robotic fin: near the bottom it was sucked down instead of pushed up, and tilting it up a few degrees made the suction vanish.'], how: ['過第 4 關', 'Clear level 4'] },
    face: { ico: '🙂', name: ['笑臉的真相', 'The smiling face'], text: ['魟魚肚子上的「笑臉」：眼睛是鼻孔、笑容是嘴巴。真正的眼睛和噴水孔在背上。', 'The “smiling face” under a ray: the eyes are nostrils and the smile is the mouth. The real eyes and spiracles are on top.'], how: ['找到臉上 5 個地方', 'Find all 5 face parts'] },
    tiles: { ico: '🧩', name: ['馬賽克骨板', 'Mosaic tiles'], text: ['魟魚的軟骨外面包著小骨板。長大時骨板數量不變，大塊的長得比較快，所以不會裂開（香港城市大學等，2024）。', 'Tiny tiles cover a ray’s cartilage. As it grows the number stays the same and bigger tiles grow faster, so nothing cracks (City University of Hong Kong and others, 2024).'], how: ['兩種長法都試過', 'Try both ways of growing'] },
    deep: { ico: '🌑', name: ['深潛 1,246 公尺', 'Dive to 1,246 m'], text: ['大洋鬼蝠魟最深潛到 1,246 公尺，比兩座台北 101 疊起來還深。牠們可能是去深海「看地圖」找路。', 'An oceanic manta has dived to 1,246 metres, deeper than two Taipei 101 towers stacked up. The dives may help them find their way.'], how: ['潛到紀錄再回來', 'Reach the record and come back'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-rayfin-records', []).filter((k) => REC[k]);
  let best = load('kidsci-rayfin-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labSave = load('kidsci-rayfin-lab', {}); if (typeof labSave !== 'object' || !labSave || Array.isArray(labSave)) labSave = {};
  const sessionClear = new Set();   // 自動過關（測試、分享圖）不存星星，但這一次打開頁面時下一關要能玩
  const cleared = () => [...Object.keys(best).map(Number).filter((i) => M.LEVELS[i] && best[i] > 0), ...sessionClear];
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const fg = { lv: 0, s: M.start(0), stage: 'ready', held: { tiltBtn: false, tiltCv: false, flapBtn: false }, keys: { tilt: false, flap: false }, input: { tilt: false, flap: false }, tries: 1, fails: 0, demo: false, auto: false, endT: 0, result: null, stars: 0, newBest: false, showRec: null, fresh: null, acc: 0, ang: 0, flapPh: 0, camX: -120, shark: { x: 400, dir: 1, y: 205 }, lastEat: -1, slow: 0 };
  const lab = { st: 'face', side: 'belly', found: new Set((labSave.found || []).filter((k) => FACE_TEXT[k])), note: null, rule: null, s: 1, growing: false, tilesDone: { same: !!labSave.same, prop: !!labSave.prop }, crackT: 0, d: 0, dHeld: 0, dMax: 0, record: false, back: !!labSave.back, divePassed: labSave.dive || 0, said: null };
  function saveLab() { save('kidsci-rayfin-lab', { found: [...lab.found], same: lab.tilesDone.same, prop: lab.tilesDone.prop, back: lab.back, dive: lab.divePassed }); }
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); fg.fresh = id; save('kidsci-rayfin-records', records);
    return true;
  }

  // ---------- 聲音（可以關）：水泡、咻、咚、鯊魚來了 ----------
  const audio = { on: true, ctx: null, out: null, noise: null, hum: null };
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
        let lo = 0;
        for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; lo = (lo + 0.02 * w) / 1.02; d[i] = lo * 3 + w * 0.2; }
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
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.35, 0.18, gain);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  const bubble = () => { tone('sine', 380, 1100, 0.12, 0.12); tone('sine', 620, 1500, 0.1, 0.07, 0.07); };
  const whoosh = () => burst('bandpass', 500, 1400, 0.28, 0.2, 0, 1.4);
  function thud(power = 1) {
    tone('sine', 120, 38, 0.6, 0.9 * power); burst('lowpass', 700, 80, 0.9, 0.7 * power);
    try { if (!reduce && navigator.vibrate) navigator.vibrate(power > 0.7 ? [160, 50, 120] : 80); } catch { /* 沒有震動也沒關係 */ }
  }
  function sharkSting() { tone('sawtooth', 110, 104, 0.32, 0.18); tone('sawtooth', 117, 110, 0.32, 0.18, 0.36); tone('sawtooth', 110, 60, 0.6, 0.22, 0.72); }
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.26, 0.14, i * 0.11)); try { if (!reduce && navigator.vibrate) navigator.vibrate([40, 40, 40, 40, 90]); } catch { /* 沒關係 */ } }
  /** 游泳時持續的水流聲：level 0 關掉。 */
  function setHum(level, cutoff = 300) {
    const a = level > 0 ? ac() : audio.ctx; if (!a || !audio.noise) return;
    if (!audio.hum) {
      if (level <= 0) return;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'lowpass'; g.gain.value = 0.0001;
      src.connect(f).connect(g).connect(audio.out); src.start();
      audio.hum = { f, g };
    }
    const t = a.currentTime;
    audio.hum.g.gain.setTargetAtTime(Math.max(0.0001, level), t, 0.15);
    audio.hum.f.frequency.setTargetAtTime(cutoff, t, 0.15);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) setHum(0); });

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  // 貼著海床飛：世界座標 y 往上是正的；畫面顯示 y = -50 … 250
  const Y_TOP = 250, Y_BOT = -48;
  let ws = 1;   // 一格世界等於幾個畫面點
  const px = (x) => (x - fg.camX) * ws;
  const py = (y) => (Y_TOP - y) * ws;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 420;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    ws = ch / (Y_TOP - Y_BOT);
  }
  function scr() { const j = shake > 0 ? 7 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr, 0, 0, dpr, j ? dpr * rnd(-j, j) : 0, j ? dpr * rnd(-j, j) : 0); }
  function text(str, x, y, { size = 13, color = '#fff', align = 'center', weight = 700, outline = 'rgba(4,18,34,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(str, x, y); }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  function floatText(str, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = str; el.style.left = `${clamp(x, 70, cw - 70)}px`; el.style.top = `${clamp(y, 60, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }

  // ---------- 粒子：水泡、沙、彩帶 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'bubble') { p.vy += 30 * dt; p.vx *= 1 - dt; }
      else if (p.kind === 'sand') { p.vx *= 1 - dt * 1.6; p.vy *= 1 - dt * 1.6; p.r += dt * 14; }
      else if (p.kind === 'confetti') { p.vy -= 70 * dt; p.vx *= 1 - dt * 1.4; }
    }
  }
  /** 粒子用世界座標（貼著海床飛）或畫面座標（魟魚大解密） */
  function drawParts(world) {
    for (const p of parts) {
      const a = p.life / p.max, X = world ? px(p.x) : p.x, Y = world ? py(p.y) : p.y, R = world ? p.r * ws : p.r;
      if (p.kind === 'bubble') { ctx.strokeStyle = `rgba(210,245,255,${0.8 * a})`; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(X, Y, R, 0, 7); ctx.stroke(); }
      else if (p.kind === 'sand') { ctx.fillStyle = `rgba(${p.col || '226,204,150'},${0.55 * a})`; ctx.beginPath(); ctx.arc(X, Y, R, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(X, Y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-R, -R * 0.5, R * 2, R); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(150,255,240,${a})`; ctx.beginPath(); ctx.arc(X, Y, R, 0, 7); ctx.fill(); }
    }
  }
  function sandBurst(x, y, n = 40) { for (let i = 0; i < n; i++) { const a = rnd(0.1, Math.PI - 0.1), v = rnd(20, 140); puff(x + rnd(-30, 30), y + rnd(0, 6), Math.cos(a) * v, Math.sin(a) * v * 0.8, 'sand', rnd(4, 10), rnd(0.8, 2.2)); } }
  function confetti(x, y, world = true) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    const k = world ? 1 : 1.4;
    for (let i = 0; i < 70; i++) { const a = rnd(0, Math.PI), v = rnd(80, 260) * k; puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v * (world ? 1 : -1), 'confetti', rnd(3, 6), rnd(1.4, 2.4), cols[i % cols.length]); }
  }

  // ---------- 畫魟魚 ----------
  /** 魟魚（側上方看過去）：鼻子朝右，(0,0) 是身體中心；len 身長（畫面點）。mode：'wave' 波浪、'flap' 拍動。robot 是機器魟魚。 */
  function drawRay(len, mode, flapPh, { robot = false, alpha = 1, scared = 0 } = {}) {
    const rx = len / 2, ry = len * 0.2, t = time;
    ctx.globalAlpha = alpha;
    // 尾巴
    ctx.strokeStyle = robot ? '#6c7685' : '#5b4630'; ctx.lineWidth = Math.max(1.5, len * 0.035); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-rx * 0.8, 0);
    for (let k = 1; k <= 10; k++) { const u = k / 10; ctx.lineTo(-rx * 0.8 - u * len * 0.75, Math.sin(t * 5 - u * 5) * len * 0.04 * u); }
    ctx.stroke();
    if (!robot) { ctx.strokeStyle = '#c9b48a'; ctx.lineWidth = Math.max(1, len * 0.02); ctx.beginPath(); ctx.moveTo(-rx * 1.05, len * 0.01); ctx.lineTo(-rx * 1.3, -len * 0.04); ctx.stroke(); }
    // 鰭（上下兩片：遠的那片在上、近的那片在下）
    const flapA = mode === 'flap' ? Math.sin(flapPh) : 0;
    const edge = (side) => {
      const pts = [];
      for (let k = 0; k <= 24; k++) {
        const u = k / 24, x = rx - u * 2 * rx;           // 從鼻子到尾巴
        const w = Math.sin(Math.PI * Math.pow(u, 0.8));   // 鰭最寬在前半
        let off = ry * w * (side < 0 ? 1.15 : 0.95);
        if (mode === 'wave') off += Math.sin(u * 9 - t * 10) * len * 0.035 * w;      // 波浪從頭往尾傳
        else off += flapA * len * 0.24 * w * (side < 0 ? 1 : -0.6);                    // 整片上下拍
        pts.push([x, side * off]);
      }
      return pts;
    };
    const top = edge(-1), bot = edge(1);
    const g = ctx.createLinearGradient(0, -ry * 1.6, 0, ry * 1.6);
    if (robot) { g.addColorStop(0, '#d9dee6'); g.addColorStop(0.5, '#9aa4b2'); g.addColorStop(1, '#56606e'); }
    else { g.addColorStop(0, '#a68a5d'); g.addColorStop(0.55, '#7a603c'); g.addColorStop(1, '#4b3a24'); }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]);
    for (const p of top) ctx.lineTo(p[0], p[1]);
    for (let k = bot.length - 1; k >= 0; k--) ctx.lineTo(bot[k][0], bot[k][1]);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = robot ? '#3e4652' : '#3a2c1a'; ctx.lineWidth = 1.2; ctx.stroke();
    // 花紋：藍色斑點（像假面魟）或機器的黃色條紋
    if (robot) {
      ctx.fillStyle = '#ffcf3d'; ctx.fillRect(-rx * 0.3, -ry * 0.5, rx * 0.12, ry); ctx.fillRect(rx * 0.05, -ry * 0.5, rx * 0.12, ry);
      ctx.fillStyle = `rgba(160,240,255,${0.7 + 0.3 * Math.sin(t * 8)})`; ctx.beginPath(); ctx.arc(rx * 0.86, ry * 0.1, len * 0.045, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(90,190,255,.85)';
      for (const [u, v] of [[0.15, -0.35], [-0.1, 0.2], [-0.35, -0.4], [0.35, 0.25], [-0.55, 0.1], [0.05, -0.75]]) { ctx.beginPath(); ctx.arc(u * rx, v * ry, len * 0.022, 0, 7); ctx.fill(); }
    }
    // 背上的眼睛和噴水孔
    const ex = rx * 0.5;
    ctx.fillStyle = robot ? '#27303b' : '#3a2c1a'; ctx.beginPath(); ctx.ellipse(ex, -ry * 0.55, len * 0.05, len * 0.04, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + len * 0.012, -ry * 0.6, len * 0.024, 0, 7); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(ex + len * 0.016 + scared * len * 0.01, -ry * 0.6, len * (0.012 + scared * 0.006), 0, 7); ctx.fill();
    if (!robot) { ctx.fillStyle = '#2d2215'; ctx.beginPath(); ctx.ellipse(ex - len * 0.09, -ry * 0.5, len * 0.022, len * 0.012, 0, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  /** 雙髻鯊：頭朝 dir（1 往右），(0,0) 是身體中心 */
  function drawShark(len, dir, alert) {
    ctx.save(); ctx.scale(dir, 1);
    const t = time, sw = Math.sin(t * 6) * len * 0.04;
    ctx.fillStyle = '#5d7389';
    ctx.beginPath(); ctx.moveTo(len * 0.42, 0); ctx.quadraticCurveTo(len * 0.1, -len * 0.13, -len * 0.3, -len * 0.04 + sw * 0.3); ctx.lineTo(-len * 0.5, -len * 0.16 + sw); ctx.lineTo(-len * 0.44, 0 + sw * 0.5); ctx.lineTo(-len * 0.52, len * 0.1 + sw); ctx.lineTo(-len * 0.3, len * 0.04 + sw * 0.3); ctx.quadraticCurveTo(len * 0.1, len * 0.1, len * 0.42, 0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(len * 0.05, -len * 0.08); ctx.lineTo(-len * 0.06, -len * 0.25); ctx.lineTo(-len * 0.12, -len * 0.07); ctx.fill();   // 背鰭
    ctx.beginPath(); ctx.moveTo(len * 0.1, len * 0.05); ctx.lineTo(-len * 0.02, len * 0.17); ctx.lineTo(-len * 0.04, len * 0.05); ctx.fill();    // 胸鰭
    ctx.fillStyle = '#4e6377'; ctx.fillRect(len * 0.36, -len * 0.11, len * 0.06, len * 0.22);   // 錘子頭
    ctx.fillStyle = alert ? '#ffef6e' : '#e8f2f8'; for (const v of [-1, 1]) { ctx.beginPath(); ctx.arc(len * 0.39, v * len * 0.1, len * 0.018, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#dbe6ee'; ctx.beginPath(); ctx.ellipse(len * 0.05, len * 0.045, len * 0.28, len * 0.03, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  // ---------- 玩法一：貼著海床飛 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(fg.lv);
  const ICON = { sand: ['🦐', '🦀'], shark: ['🦐', '🦀', '🐚'], reef: ['🦐', '🦀', '🐚'], robot: ['⭐', '🦀', '🐙', '🐚', '🪸'] };
  const hints = {};
  function resetFly() {
    Object.assign(fg, { s: M.start(fg.lv), stage: 'ready', result: null, endT: 0, demo: false, auto: false, acc: 0, stars: 0, newBest: false, ang: 0, lastEat: -1, slow: 0 });
    fg.keys = { tilt: false, flap: false }; fg.held = { tiltBtn: false, tiltCv: false, flapBtn: false }; fg.input = { tilt: false, flap: false };
    fg.camX = fg.s.x - camLead(); fg.shark = { x: fg.s.x + 420, dir: -1, y: 205 };
    parts.length = 0; setHum(0);
  }
  const camLead = () => (cw / ws) * (narrow ? 0.24 : 0.28);
  function selectLevel(i) {
    if (i > unlockedLevel() || fg.stage === 'fly' || !M.LEVELS[i]) return;
    ac(); fg.lv = i; fg.tries = 1; fg.fails = 0; fg.showRec = null; resetFly(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startFly(demo = false) {
    if (fg.stage === 'fly') return;
    ac(); if (fg.stage !== 'ready') resetFly();
    fg.demo = !!demo; fg.stage = 'fly'; fg.showRec = null; fg.fresh = null;
    bubble(); renderPanel(); scrollToGame();
  }
  function retry() { if (fg.stage === 'fly') return; fg.tries++; resetFly(); startFly(); }
  function demo() { if (fg.stage === 'fly') return; resetFly(); startFly(true); }
  function finish(r) {
    const lv = lvNow(); fg.result = r; fg.endT = 0; setHum(0);
    fg.held = { tiltBtn: false, tiltCv: false, flapBtn: false }; fg.keys = { tilt: false, flap: false };
    const X = px(fg.s.x), Y = py(fg.s.y);
    if (r === 'ok') {
      fg.stage = 'win'; fg.stars = M.stars(fg.s, lv);
      confetti(fg.s.x, fg.s.y + 30); fanfare();
      floatText(T('過關！', 'Cleared!'), X + 60, Y - 50);
      if (fg.auto) sessionClear.add(fg.lv);
      else if (!fg.demo) {
        fg.newBest = fg.stars > (best[fg.lv] || 0);
        if (fg.newBest) { best[fg.lv] = fg.stars; save('kidsci-rayfin-stars', best); }
        unlock(['romeo', 'rubio', 'manta', 'robot'][fg.lv]);
      }
    } else {
      fg.stage = 'fail'; fg.fails++;
      if (!fg.demo && !fg.auto) hints[fg.lv] = true;
      if (r === 'sand' || r === 'flap' || r === 'rock') { sandBurst(fg.s.x + 20, M.floorAt(lv, fg.s.x)); thud(1); if (!reduce) shake = 0.5; fg.slow = 0.7; }
      else if (r === 'net') { thud(0.6); if (!reduce) shake = 0.3; }
      else if (r === 'shark') { sharkSting(); fg.shark.dir = fg.shark.x < fg.s.x ? 1 : -1; }
      else { tone('sine', 600, 220, 0.5, 0.12); }
      floatText(r === 'shark' ? T('被發現了！', 'Spotted!') : r === 'hungry' ? T('好餓……', 'So hungry…') : r === 'high' ? T('迷路了！', 'Lost!') : r === 'net' ? T('卡住了！', 'Stuck!') : T('噗！', 'Pfff!'), X + 40, Y - 50);
      if (!fg.demo && !fg.auto) unlock('bury');
    }
    renderPanel();
  }
  function stepFly(dt) {
    stepParts(dt);
    const lv = lvNow();
    if (fg.slow > 0) { fg.slow -= dt; dt *= 0.35; }
    if (fg.stage === 'fly') {
      const inp = fg.demo || fg.auto ? M.autopilot(fg.s, lv) : { tilt: fg.held.tiltBtn || fg.held.tiltCv || fg.keys.tilt, flap: lv.flap && (fg.held.flapBtn || fg.keys.flap) };
      if (inp.flap && !fg.input.flap) whoosh();
      fg.input = inp;
      fg.acc += dt;
      while (fg.acc >= DT && fg.stage === 'fly') {
        fg.acc -= DT;
        const n0 = fg.s.eaten.length;
        fg.s = M.step(fg.s, inp, DT, lv);
        if (fg.s.eaten.length > n0) { const k = fg.s.eaten[fg.s.eaten.length - 1]; fg.lastEat = k; bubble(); pop(980, 0.08); for (let i = 0; i < 8; i++) puff(lv.snacks[k] + rnd(-10, 10), M.snackY(lv, k) + rnd(0, 10), rnd(-20, 20), rnd(30, 70), 'bubble', rnd(2, 5), rnd(0.6, 1.2)); floatText(lv.id === 'robot' ? '📸' : '+1', px(lv.snacks[k]), py(M.snackY(lv, k)) - 30); }
        const end = M.checkEnd(fg.s, lv);
        if (end) { finish(end); break; }
      }
      if (fg.stage === 'fly') {
        const s = fg.s, f = M.forces(lv, s, inp);
        setHum(0.05 + (inp.flap ? 0.1 : 0), 260 + lv.u * 120);
        if (f.h < 14 && Math.random() < dt * 30) puff(s.x - 10 + rnd(-20, 20), M.floorAt(lv, s.x) + 2, rnd(-60, -20), rnd(5, 25), 'sand', rnd(3, 6), rnd(0.6, 1.2));
        if (Math.random() < dt * 4) puff(s.x - 30, s.y + 10, rnd(-20, 0), rnd(20, 40), 'bubble', rnd(1.5, 3.5), rnd(0.8, 1.6));
      }
    } else if (fg.stage === 'win' || fg.stage === 'fail') {
      fg.endT += dt;
      if (fg.stage === 'win') { fg.s = { ...fg.s, x: fg.s.x + M.speed(lv) * dt * Math.max(0, 1 - fg.endT * 0.6), y: fg.s.y + (40 + M.floorAt(lv, fg.s.x) - fg.s.y) * Math.min(1, dt * 2) }; }
      if (fg.result === 'shark') fg.s = { ...fg.s, x: fg.s.x + 160 * dt, y: fg.s.y + (M.floorAt(lv, fg.s.x) + 4 - fg.s.y) * Math.min(1, dt * 3) };
      if (fg.result === 'high' || fg.result === 'hungry') fg.s = { ...fg.s, x: fg.s.x + 50 * dt * Math.max(0, 1 - fg.endT * 0.5) };
    }
    // 鯊魚：巡邏；計量漲起來就轉頭游過來
    if (lv.shark) {
      const sh = fg.shark, s = fg.s;
      if (fg.stage === 'fail' && fg.result === 'shark') { sh.x += sh.dir * 240 * dt; sh.y += (s.y + 40 - sh.y) * Math.min(1, dt * 2); }
      else if (s.seen > 0.15 && fg.stage === 'fly') { sh.dir = sh.x < s.x ? 1 : -1; sh.x += sh.dir * 90 * dt; sh.y += (Math.max(170, s.y + 60) - sh.y) * dt; }
      else {
        sh.x += sh.dir * 45 * dt; sh.y += (205 + Math.sin(time * 0.7) * 10 - sh.y) * dt;
        const view = cw / ws;
        if (sh.x < fg.camX - 60) sh.dir = 1; else if (sh.x > fg.camX + view + 60) sh.dir = -1;
      }
    }
    // 攝影機跟著魟魚
    const want = fg.s.x - camLead();
    fg.camX += (want - fg.camX) * Math.min(1, dt * 6);
    // 頭抬起來的角度（畫面用，誇大）
    const angT = fg.stage === 'fly' ? (fg.input.tilt || fg.input.flap ? -0.2 : M.forces(lv, fg.s, {}).dive ? 0.18 : 0.05) : fg.stage === 'fail' && fg.result !== 'shark' && fg.result !== 'high' && fg.result !== 'hungry' ? 0.35 : 0;
    fg.ang += (angT - fg.ang) * Math.min(1, dt * 8);
    fg.flapPh += dt * (fg.input.flap && fg.stage === 'fly' ? 13 : 4);
    updateFly();
  }
  function drawFly() {
    const lv = lvNow(), s = fg.s, view = cw / ws, x0 = fg.camX - 40, x1 = fg.camX + view + 40;
    // 水
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#2b8fb3'); g.addColorStop(0.5, '#155f86'); g.addColorStop(1, '#0b3553');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 光束
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const bx = ((i * 260 - fg.camX * ws * 0.3) % (cw + 400) + cw + 400) % (cw + 400) - 200;
      const a = 0.05 + 0.03 * Math.sin(time * 0.8 + i);
      const lg = ctx.createLinearGradient(0, 0, 0, ch); lg.addColorStop(0, `rgba(200,250,255,${a})`); lg.addColorStop(1, 'rgba(200,250,255,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx + 60, 0); ctx.lineTo(bx + 220, ch); ctx.lineTo(bx + 120, ch); ctx.fill();
    }
    ctx.restore();
    // 遠方的礁石剪影
    ctx.fillStyle = 'rgba(8,40,64,.55)';
    ctx.beginPath(); ctx.moveTo(0, ch);
    for (let X = 0; X <= cw + 20; X += 20) { const wx = (X / ws + fg.camX) * 0.4; ctx.lineTo(X, py(30 + 22 * Math.sin(wx * 0.012) + 14 * Math.sin(wx * 0.031 + 1))); }
    ctx.lineTo(cw, ch); ctx.fill();
    // 鯊魚看得到的紅色區
    if (lv.shark) {
      ctx.fillStyle = `rgba(255,70,60,${0.07 + 0.1 * s.seen})`;
      ctx.beginPath(); ctx.moveTo(px(x0), 0);
      for (let x = x0; x <= x1; x += 12) ctx.lineTo(px(x), py(M.floorAt(lv, x) + M.SEEN));
      ctx.lineTo(px(x1), 0); ctx.fill();
      ctx.setLineDash([9, 7]); ctx.strokeStyle = 'rgba(255,120,100,.85)'; ctx.lineWidth = 2;
      ctx.beginPath(); for (let x = x0; x <= x1; x += 12) { const X = px(x), Y = py(M.floorAt(lv, x) + M.SEEN); if (x === x0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); } ctx.stroke(); ctx.setLineDash([]);
    }
    // 綠色躲藏區
    ctx.fillStyle = 'rgba(110,240,160,.08)';
    ctx.beginPath(); ctx.moveTo(px(x0), py(M.floorAt(lv, x0)));
    for (let x = x0; x <= x1; x += 12) ctx.lineTo(px(x), py(M.floorAt(lv, x) + M.BAND));
    for (let x = x1; x >= x0; x -= 12) ctx.lineTo(px(x), py(M.floorAt(lv, x)));
    ctx.fill();
    ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(140,250,180,.55)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); for (let x = x0; x <= x1; x += 12) { const X = px(x), Y = py(M.floorAt(lv, x) + M.BAND); if (x === x0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); } ctx.stroke(); ctx.setLineDash([]);
    // 海底吸力：沙地上方藍色的區域（魟魚在裡面就變亮；遊戲裡只有沙地會吸）
    const inSuck = fg.stage === 'fly' && s.y < M.NEAR;
    const sg = ctx.createLinearGradient(0, py(M.NEAR), 0, py(0));
    sg.addColorStop(0, 'rgba(60,140,255,0)'); sg.addColorStop(1, `rgba(60,140,255,${inSuck ? 0.32 : 0.16})`);
    ctx.fillStyle = sg; ctx.fillRect(0, py(M.NEAR), cw, py(0) - py(M.NEAR));
    // 拍翅膀線（離沙地固定的高度）
    if (lv.flap) {
      const Y = py(M.flapLine(lv));
      ctx.setLineDash([12, 6]); ctx.strokeStyle = 'rgba(255,214,80,.9)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, Y); ctx.lineTo(cw, Y); ctx.stroke(); ctx.setLineDash([]);
    }
    // 漁網
    for (const [nx, nw, yb] of lv.nets) {
      if (nx + nw < x0 || nx > x1) continue;
      const L0 = px(nx), R0 = px(nx + nw), B = py(yb);
      ctx.fillStyle = 'rgba(230,220,190,.12)'; ctx.fillRect(L0, 0, R0 - L0, B);
      ctx.strokeStyle = 'rgba(240,230,200,.6)'; ctx.lineWidth = 1.2;
      const step = 14 * ws;
      for (let X = L0; X <= R0 + 0.1; X += step) { ctx.beginPath(); ctx.moveTo(X, 0); ctx.lineTo(X + Math.sin(time * 2 + X) * 2, B); ctx.stroke(); }
      for (let Y = B; Y >= 0; Y -= step) { ctx.beginPath(); ctx.moveTo(L0, Y); ctx.lineTo(R0, Y); ctx.stroke(); }
      ctx.strokeStyle = '#e8d9a8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(L0, B); ctx.lineTo(R0, B); ctx.stroke();
      ctx.fillStyle = '#ff7a4a'; for (let X = L0; X <= R0; X += step * 3) { ctx.beginPath(); ctx.arc(X, B + 4, 4.5, 0, 7); ctx.fill(); }
    }
    // 終點
    if (lv.len > x0 && lv.len < x1) {
      const X = px(lv.len);
      ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X, py(0)); ctx.lineTo(X, py(200)); ctx.stroke(); ctx.setLineDash([]);
      text('🏁', X, py(212), { size: 26, outline: null });
    }
    // 海床：沙、礁石
    const sand = ctx.createLinearGradient(0, py(130), 0, ch);
    sand.addColorStop(0, '#e2c98f'); sand.addColorStop(0.5, '#c9ab6c'); sand.addColorStop(1, '#8f7446');
    ctx.fillStyle = sand;
    ctx.beginPath(); ctx.moveTo(px(x0), ch);
    for (let x = x0; x <= x1; x += 8) ctx.lineTo(px(x), py(M.floorAt(lv, x)));
    ctx.lineTo(px(x1), ch); ctx.fill();
    for (const [rx0, rw, rh] of lv.rocks) {   // 礁石畫成灰紫色，再加珊瑚
      if (rx0 + rw < x0 || rx0 > x1) continue;
      ctx.fillStyle = rh > 60 ? '#6d5f7d' : '#9b8a6a';
      ctx.beginPath(); ctx.moveTo(px(rx0), py(0));
      for (let x = rx0; x <= rx0 + rw; x += 8) ctx.lineTo(px(x), py(M.floorAt(lv, x)));
      ctx.lineTo(px(rx0 + rw), py(0)); ctx.fill();
      if (rh > 60) for (let k = 1; k < 6; k++) {
        const x = rx0 + (rw * k) / 6, X = px(x), Y = py(M.floorAt(lv, x));
        ctx.fillStyle = ['#ff8a8a', '#ffb86b', '#ff7ab8', '#ffd86b', '#9fe3b4'][k - 1];
        ctx.beginPath(); ctx.ellipse(X, Y - 3 * ws, 9 * ws, 6 * ws, 0, Math.PI, 0); ctx.fill();
        ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 2.5 * ws; ctx.beginPath(); ctx.moveTo(X - 4 * ws, Y - 6 * ws); ctx.lineTo(X - 7 * ws, Y - 16 * ws); ctx.moveTo(X + 3 * ws, Y - 6 * ws); ctx.lineTo(X + 6 * ws, Y - 18 * ws); ctx.stroke();
      }
    }
    // 沙紋和海草
    ctx.strokeStyle = 'rgba(150,120,70,.4)'; ctx.lineWidth = 1.4;
    for (let x = Math.floor(x0 / 60) * 60; x < x1; x += 60) { if (M.floorAt(lv, x) > 1) continue; const X = px(x), Y = py(-14 - (x % 120 ? 12 : 0)); ctx.beginPath(); ctx.moveTo(X - 14 * ws, Y); ctx.quadraticCurveTo(X, Y - 5 * ws, X + 14 * ws, Y); ctx.stroke(); }
    ctx.strokeStyle = '#3f9a6a'; ctx.lineWidth = 3 * ws; ctx.lineCap = 'round';
    for (let x = Math.floor(x0 / 170) * 170 + 40; x < x1; x += 170) { if (M.floorAt(lv, x) > 1 || M.floorAt(lv, x + 30) > 1) continue; for (let k = 0; k < 3; k++) { const X = px(x + k * 8), Y = py(0); ctx.beginPath(); ctx.moveTo(X, Y); ctx.quadraticCurveTo(X + Math.sin(time * 1.6 + k + x) * 8 * ws, Y - 18 * ws, X + Math.sin(time * 1.6 + k + x + 1) * 5 * ws, Y - (30 + k * 7) * ws); ctx.stroke(); } }
    // 點心
    const icons = ICON[lv.id];
    for (let k = 0; k < lv.snacks.length; k++) {
      if (fg.s.eaten.includes(k)) continue;
      const x = lv.snacks[k]; if (x < x0 || x > x1) continue;
      const X = px(x), Y = py(M.snackY(lv, k) - 6);
      ctx.fillStyle = 'rgba(255,255,200,.22)'; ctx.beginPath(); ctx.arc(X, Y, (13 + 2 * Math.sin(time * 5 + k)) * ws, 0, 7); ctx.fill();
      text(icons[k % icons.length], X, Y, { size: Math.max(16, 22 * ws), outline: null });
      if (lv.id === 'robot') { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.5; const r = 15 * ws; ctx.strokeRect(X - r, Y - r, r * 2, r * 2); }
    }
    // 鯊魚
    if (lv.shark) { const sh = fg.shark; ctx.save(); ctx.translate(px(sh.x), py(sh.y)); drawShark(130 * ws, sh.dir, s.seen > 0.3 || fg.result === 'shark'); ctx.restore(); if (s.seen > 0.3 && fg.stage === 'fly') text('❗', px(sh.x), py(sh.y + 34), { size: 24, outline: null }); }
    // 魟魚
    const robot = lv.id === 'robot', len = 72 * ws;
    if (!(fg.stage === 'fail' && (fg.result === 'sand' || fg.result === 'flap') && fg.endT > 0.25)) {
      ctx.save(); ctx.translate(px(s.x), py(s.y + 9)); ctx.rotate(fg.ang);
      drawRay(len, fg.input.flap && fg.stage === 'fly' ? 'flap' : 'wave', fg.flapPh, { robot, scared: fg.stage === 'fly' ? s.seen : fg.stage === 'fail' ? 1 : 0 });
      ctx.restore();
    } else {
      // 埋在沙裡：只露出眼睛
      const X = px(s.x + 10), Y = py(M.floorAt(lv, s.x + 10));
      ctx.fillStyle = '#c9ab6c'; ctx.beginPath(); ctx.ellipse(X, Y, len * 0.55, len * 0.1, 0, Math.PI, 0); ctx.fill();
      for (const d of [-1, 1]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X + d * len * 0.07 + len * 0.15, Y - len * 0.06, len * 0.035, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(X + d * len * 0.07 + len * 0.155, Y - len * 0.06, len * 0.017, 0, 7); ctx.fill(); }
    }
    // 力的箭頭：往上（抬頭／拍）綠色，往下（吸力）藍色
    if (fg.stage === 'fly') {
      const f = M.forces(lv, s, fg.input), X = px(s.x), Yb = py(s.y), k = 0.16 * ws;
      if (f.suck > 6) arrow(X - 6, Yb + 4, Math.min(80, f.suck * k), '#6fb6ff', fg.input.flap && s.y < M.flapLine(lv) ? T('超大吸力！', 'Huge suction!') : T('吸力', 'Suction'), 1);
      const up = f.tilt + f.flap;
      if (up > 0) arrow(X + 8, py(s.y + 18), Math.min(80, up * k), fg.input.flap ? '#ffd650' : '#7dffa6', fg.input.flap ? T('拍！', 'Flap!') : T('抬頭', 'Nose up'), -1);
    }
    drawParts(true);
    hud();
  }
  function arrow(x, y, len, col, label, dir) {
    if (len < 6) return;
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + dir * len); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 8, y + dir * (len - 6)); ctx.lineTo(x, y + dir * (len + 6)); ctx.lineTo(x + 8, y + dir * (len - 6)); ctx.fill();
    if (len > 22) text(label, x + (dir > 0 ? -14 : 14), y + dir * len * 0.55, { size: 12, color: col, align: dir > 0 ? 'right' : 'left' });
  }
  function hud() {
    const lv = lvNow(), s = fg.s;
    // 第一排：進度條（右邊留給聲音按鈕）
    const x0 = 10, x1 = cw - 62, y = 16;
    ctx.fillStyle = 'rgba(4,18,34,.62)'; ctx.beginPath(); ctx.roundRect(x0, y - 9, x1 - x0, 18, 9); ctx.fill();
    const p = clamp(s.x / lv.len, 0, 1);
    ctx.fillStyle = '#94dfe1'; ctx.beginPath(); ctx.roundRect(x0 + 3, y - 6, Math.max(12, (x1 - x0 - 6) * p), 12, 6); ctx.fill();
    for (const k of lv.snacks.keys()) { const X = x0 + 3 + (x1 - x0 - 6) * (lv.snacks[k] / lv.len); ctx.fillStyle = s.eaten.includes(k) ? '#ffd34d' : 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(X, y, 3, 0, 7); ctx.fill(); }
    text('🏁', x1 - 2, y, { size: 13, outline: null, align: 'right' });
    // 第二排：點心數（左）、被看見的計量（右）
    const icon = lv.id === 'robot' ? '📸' : ICON[lv.id][0];
    const got = s.eaten.length, ok = got >= lv.need;
    const pill = ok ? `${icon} ${got} / ${lv.snacks.length} ✓` : `${icon} ${got} / ${lv.snacks.length}${T(`（要 ${lv.need}）`, ` (need ${lv.need})`)}`;
    ctx.font = `800 ${narrow ? 14 : 16}px ${FONT}`;
    const pw = ctx.measureText(pill).width + 22;
    ctx.fillStyle = ok ? 'rgba(30,110,60,.85)' : 'rgba(4,18,34,.72)'; ctx.beginPath(); ctx.roundRect(x0, 34, pw, 28, 14); ctx.fill();
    text(pill, x0 + pw / 2, 48, { size: narrow ? 14 : 16, color: ok ? '#bfffd2' : '#fff', outline: null, weight: 800 });
    if (lv.shark) {
      const mw = narrow ? 96 : 140, mx = x1 - mw;
      if (mx > x0 + pw + 8) {
        ctx.fillStyle = 'rgba(4,18,34,.72)'; ctx.beginPath(); ctx.roundRect(mx, 34, mw, 28, 14); ctx.fill();
        text('👀', mx + 15, 48, { size: 15, outline: null });
        ctx.fillStyle = '#1b2c40'; ctx.beginPath(); ctx.roundRect(mx + 30, 43, mw - 40, 10, 5); ctx.fill();
        ctx.fillStyle = s.seen > 0.6 ? '#ff6b5a' : s.seen > 0.2 ? '#ffc34d' : '#5be28a';
        ctx.beginPath(); ctx.roundRect(mx + 30, 43, Math.max(6, (mw - 40) * s.seen), 10, 5); ctx.fill();
      }
    }
    // 點心數下面：離海底多高（小朋友看得懂的幾種狀態）
    if (fg.stage === 'fly') {
      const h = s.y - M.floorAt(lv, s.x);
      const st = h < 14 ? [T('⚠️ 快碰到沙了', '⚠️ Nearly in the sand'), '#ffb3a6'] : h > (lv.shark ? M.SEEN : 200) ? [T('⚠️ 太高了', '⚠️ Too high'), '#ffb3a6'] : h <= M.BAND ? [T('✅ 躲好了', '✅ Hidden'), '#bfffd2'] : [T('有點高', 'A bit high'), '#ffe7a8'];
      text(st[0], 12, 78, { size: narrow ? 13 : 14, color: st[1], align: 'left' });
    }
    if (fg.stage === 'ready') {
      const k = 0.5 + 0.5 * Math.sin(time * 4);
      text(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${fg.lv + 1} 關：`, `Level ${fg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, cw / 2, ch * 0.36, { size: narrow ? 17 : 22, color: '#fff' });
      text(T('按「🐟 出發」', 'Press “🐟 Go”'), cw / 2, ch * 0.36 + 30, { size: narrow ? 14 : 16, color: `rgba(255,243,214,${0.55 + 0.45 * k})` });
      // 標示：畫面上的線是什麼
      const X = Math.min(cw - 90, px(fg.s.x + 230));
      text(T('躲藏區', 'Hiding zone'), X, py(M.BAND) + 12, { size: 12, color: '#bfffd2' });
      text(T('藍色＝海底吸力', 'Blue = ground suction'), X, py(14), { size: 12, color: '#cfe6ff' });
      if (lv.shark) text(T('🦈 紅線以上會被看見', '🦈 Above the red line you are seen'), X, py(M.SEEN) - 12, { size: 12, color: '#ffc9bf' });
      if (lv.flap) text(T('🦋 拍翅膀線', '🦋 Flap line'), X, py(M.flapLine(lv)) - 12, { size: 12, color: '#ffe48a' });
    }
  }

  // ---------- 玩法二：魟魚大解密 ----------
  // 畫面座標；每一站自己算版面
  let faceHits = [];
  function drawLabBg(top, bottom) {
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, top); g.addColorStop(1, bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
  }
  function drawFace() {
    drawLabBg('#1d6f93', '#0b3553');
    const cx = cw / 2, cy = ch * 0.5 + 8, R = Math.min(cw * 0.36, ch * 0.36);
    const belly = lab.side === 'belly';
    faceHits = [];
    ctx.save(); ctx.translate(cx, cy);
    // 尾巴往下
    ctx.strokeStyle = belly ? '#d9d2c3' : '#5b4630'; ctx.lineWidth = R * 0.06; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, R * 0.7); ctx.quadraticCurveTo(R * 0.15 * Math.sin(time * 1.5), R * 1.2, R * 0.05, R * 1.6); ctx.stroke();
    // 身體（菱形圓盤），翅膀尖慢慢擺動
    const wv = Math.sin(time * 2) * R * 0.04;
    ctx.beginPath(); ctx.moveTo(0, -R * 0.82);
    ctx.bezierCurveTo(R * 0.5, -R * 0.78, R * 0.95, -R * 0.2 + wv, R * 1.05, R * 0.05 + wv);
    ctx.bezierCurveTo(R * 0.8, R * 0.45, R * 0.35, R * 0.75, 0, R * 0.78);
    ctx.bezierCurveTo(-R * 0.35, R * 0.75, -R * 0.8, R * 0.45, -R * 1.05, R * 0.05 + wv);
    ctx.bezierCurveTo(-R * 0.95, -R * 0.2 + wv, -R * 0.5, -R * 0.78, 0, -R * 0.82);
    const g = ctx.createRadialGradient(0, -R * 0.1, R * 0.1, 0, 0, R * 1.1);
    if (belly) { g.addColorStop(0, '#fbf6ee'); g.addColorStop(1, '#d8cdbb'); } else { g.addColorStop(0, '#9a7d52'); g.addColorStop(1, '#5e4628'); }
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = belly ? '#b7a98f' : '#3a2c1a'; ctx.lineWidth = 2; ctx.stroke();
    const found = (id) => lab.found.has(id);
    const glow = (x, y, r, id) => { if (!found(id)) { ctx.strokeStyle = `rgba(255,240,120,${0.35 + 0.35 * Math.sin(time * 4)})`; ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.setLineDash([]); } faceHits.push({ id, x: cx + x, y: cy + y, r: Math.max(r, 26) }); };
    if (belly) {
      // 鼻孔（像眼睛）
      for (const d of [-1, 1]) {
        ctx.fillStyle = '#4a3b33'; ctx.beginPath(); ctx.ellipse(d * R * 0.2, -R * 0.32, R * 0.075, R * 0.05, d * 0.3, 0, 7); ctx.fill();
        ctx.strokeStyle = '#4a3b33'; ctx.lineWidth = R * 0.02; ctx.beginPath(); ctx.moveTo(d * R * 0.13, -R * 0.3); ctx.quadraticCurveTo(d * R * 0.08, -R * 0.2, d * R * 0.1, -R * 0.14); ctx.stroke();
      }
      glow(0, -R * 0.31, R * 0.27, 'nose');
      // 嘴巴（笑容）
      ctx.strokeStyle = '#4a3b33'; ctx.lineWidth = R * 0.035;
      ctx.beginPath(); ctx.moveTo(-R * 0.16, -R * 0.06); ctx.quadraticCurveTo(0, R * 0.06 + Math.sin(time * 3) * R * 0.01, R * 0.16, -R * 0.06); ctx.stroke();
      glow(0, -R * 0.03, R * 0.2, 'mouth');
      // 5 對鰓裂
      ctx.strokeStyle = '#8b7a6a'; ctx.lineWidth = R * 0.018;
      for (const d of [-1, 1]) for (let k = 0; k < 5; k++) { const y = R * (0.08 + k * 0.08), x = d * R * (0.3 - k * 0.012); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + d * R * 0.09, y - R * 0.01); ctx.stroke(); }
      glow(R * 0.34, R * 0.24, R * 0.2, 'gill'); faceHits.push({ id: 'gill', x: cx - R * 0.34, y: cy + R * 0.24, r: Math.max(R * 0.2, 26) });
    } else {
      ctx.fillStyle = 'rgba(90,190,255,.9)';
      for (const [u, v] of [[-0.4, 0.1], [0.45, 0.05], [-0.15, 0.4], [0.2, 0.35], [0.6, 0.25], [-0.62, 0.28], [0, 0.15]]) { ctx.beginPath(); ctx.arc(u * R, v * R, R * 0.035, 0, 7); ctx.fill(); }
      for (const d of [-1, 1]) {
        ctx.fillStyle = '#3a2c1a'; ctx.beginPath(); ctx.ellipse(d * R * 0.13, -R * 0.42, R * 0.08, R * 0.065, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(d * R * 0.13, -R * 0.43, R * 0.045, 0, 7); ctx.fill();
        ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(d * R * 0.13, -R * 0.43, R * 0.012, R * 0.035, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#2a1f12'; ctx.beginPath(); ctx.ellipse(d * R * 0.17, -R * 0.26, R * 0.05, R * 0.03, d * 0.4, 0, 7); ctx.fill();
      }
      glow(0, -R * 0.43, R * 0.26, 'eye');
      glow(0, -R * 0.25, R * 0.12, 'spiracle'); faceHits[faceHits.length - 1].r = Math.max(R * 0.14, 22);
    }
    faceHits.reverse();   // 後畫的（比較小的：嘴巴、噴水孔）先判斷
    ctx.restore();
    // 標籤
    const tag = (id, x, y) => { if (found(id)) { const F = FACE_TEXT[id]; text(`${L(F.fake) ? `${L(F.fake)} → ` : ''}${L(F.name)}`, x, y, { size: narrow ? 13 : 15, color: '#fff3a8' }); } };
    if (belly) { tag('nose', cx, cy - R * 0.62); tag('mouth', cx, cy + R * 0.12 - 4); tag('gill', cx, cy + R * 0.62); }
    else { tag('eye', cx, cy - R * 0.68); tag('spiracle', cx, cy - R * 0.05); }
    text(belly ? T('肚子這一面', 'Belly side') : T('背這一面', 'Back side'), cw / 2, 22, { size: 15, color: '#d8f2ff' });
    text(T(`找到 ${lab.found.size} / 5`, `Found ${lab.found.size} / 5`), cw / 2, 44, { size: 13, color: '#ffe48a' });
    drawParts(false);
  }
  function faceTap(x, y) {
    for (const h of faceHits) {
      if (Math.hypot(x - h.x, y - h.y) <= h.r) {
        const fresh = !lab.found.has(h.id);
        lab.found.add(h.id); lab.note = h.id; saveLab();
        if (fresh) { ding(); for (let i = 0; i < 14; i++) puff(h.x, h.y, rnd(-60, 60), rnd(-60, 60), 'spark', rnd(1.5, 3.5), rnd(0.4, 0.9)); } else pop(700, 0.08);
        if (lab.found.size >= 5 && unlock('face')) { fanfare(); confetti(cw / 2, ch * 0.2, false); }
        renderPanel(); return;
      }
    }
    pop(300, 0.06);
  }
  function drawTiles() {
    drawLabBg('#24476b', '#101f33');
    const rule = lab.rule || 'prop', s = lab.s;
    // 左上角：一隻魟魚跟著長大
    const R = Math.min(cw, ch) * 0.03 * s, rx = 16 + Math.min(cw, ch) * 0.075, ry = 30 + Math.min(cw, ch) * 0.06;
    ctx.save(); ctx.translate(rx, ry); ctx.fillStyle = '#9a7d52';
    ctx.beginPath(); ctx.moveTo(0, -R); ctx.lineTo(R * 1.25, 0); ctx.lineTo(0, R * 0.9); ctx.lineTo(-R * 1.25, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5b4630'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, R * 0.9); ctx.lineTo(0, R * 2); ctx.stroke(); ctx.restore();
    text(T(`× ${s.toFixed(1)}`, `× ${s.toFixed(1)}`), rx, ry + Math.min(cw, ch) * 0.06 * 1.2 + 8, { size: 13, color: '#ffe48a' });
    // 骨板：五排，最大長到 2 倍剛好放得下
    const { rows, seams } = M.tileLayout(s, rule);
    const top = Math.max(72, ry + Math.min(cw, ch) * 0.06 * 1.2 + 22), avail = ch - top - 52;
    const k = Math.min((cw - 40) / (M.TILE_W * 2), avail / (5 * 30 * 2)), rowH = 30 * k * s;
    const ox = (cw - M.TILE_W * s * k) / 2, oy = top + (avail - 5 * rowH) / 2;
    // 底下的軟骨
    ctx.fillStyle = '#c6e3f0'; ctx.beginPath(); ctx.roundRect(ox - 4, oy - 4, M.TILE_W * s * k + 8, rows.length * rowH + 8, 10); ctx.fill();
    let si = 0;
    rows.forEach((row, ri) => {
      const y = oy + ri * rowH;
      row.forEach(([a, b], ti) => {
        const hue = 32 + ((ri * 7 + ti * 13) % 5) * 4;
        ctx.fillStyle = `hsl(${hue} 55% ${52 + (ti % 2) * 6}%)`; ctx.strokeStyle = '#6b4a1f'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect(ox + a * k + 1, y + 2, Math.max(2, (b - a) * k - 2), rowH - 4, Math.min(6, rowH * 0.2)); ctx.fill(); ctx.stroke();
        if (ti < row.length - 1) {
          const gap = seams[si++], X = ox + b * k;
          if (gap > 1.5) { ctx.fillStyle = `rgba(255,60,60,${0.6 + 0.3 * Math.sin(time * 8)})`; ctx.fillRect(X, y + 1, gap * k, rowH - 2); }
          else if (gap < -1.5) { ctx.strokeStyle = '#ff9d2e'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let j = 0; j <= 4; j++) ctx.lineTo(X + gap * k / 2 + (j % 2 ? 4 : -4), y + 2 + (rowH - 4) * j / 4); ctx.stroke(); }
        }
      });
    });
    const tr = M.tileTrouble(s, rule);
    const ok = tr.gaps === 0 && tr.squeeze === 0;
    text(lab.rule ? (rule === 'prop' ? T('大塊長比較快', 'Big ones grow faster') : T('每塊長一樣多', 'All grow the same')) : T('先選一種長法', 'Pick a way to grow first'), cw / 2, 22, { size: 15, color: '#d8f2ff' });
    text(ok ? T('✅ 沒有裂縫', '✅ No cracks') : T(`❌ 裂縫 ${tr.gaps} 條、擠在一起 ${tr.squeeze} 處`, `❌ ${tr.gaps} cracks, ${tr.squeeze} crowded`), cw / 2, 44, { size: 14, color: ok ? '#bfffd2' : '#ffb3a6' });
    text(T('一塊一塊的小骨板，包在軟骨外面', 'Tiny tiles covering the cartilage'), cw / 2, oy + rows.length * rowH + 18, { size: 12, color: '#bcd3e6' });
    drawParts(false);
  }
  function stepTiles(dt) {
    if (lab.growing && lab.rule) {
      lab.s = Math.min(2, lab.s + dt * 0.45);
      if (Math.random() < dt * 8) tone('sine', 300 + lab.s * 200, 340 + lab.s * 200, 0.06, 0.03);
      if (lab.s >= 2) {
        lab.growing = false;
        const fresh = !lab.tilesDone[lab.rule];
        lab.tilesDone[lab.rule] = true; saveLab();
        if (lab.rule === 'same') { thud(0.5); burst('highpass', 2400, 800, 0.25, 0.3); if (!reduce) shake = 0.3; } else { ding(); if (fresh) confetti(cw / 2, ch * 0.4, false); }
        if (lab.tilesDone.same && lab.tilesDone.prop && unlock('tiles')) fanfare();
        renderPanel();
      }
    }
  }
  function drawDive() {
    const top = 58, bot = ch - 26, H = bot - top, Y = (d) => top + (d / M.DIVE_MAX) * H;
    // 越深越暗
    const g = ctx.createLinearGradient(0, top, 0, bot);
    for (let d = 0; d <= M.DIVE_MAX; d += 100) { const l = M.light(d); g.addColorStop(d / M.DIVE_MAX, `rgb(${Math.round(10 + 50 * l)},${Math.round(16 + 140 * l)},${Math.round(34 + 160 * l)})`); }
    ctx.fillStyle = '#7fd0f0'; ctx.fillRect(0, 0, cw, top);
    ctx.fillStyle = g; ctx.fillRect(0, top, cw, H + 30);
    ctx.fillStyle = '#e9f8ff'; ctx.fillRect(0, top - 2, cw, 3);
    // 海洋分層
    for (const [d0, d1, zh, en] of [[0, 200, '陽光層', 'Sunlight zone'], [200, 1000, '微光層', 'Twilight zone'], [1000, M.DIVE_MAX, '午夜層', 'Midnight zone']]) {
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(0, Y(d1)); ctx.lineTo(cw, Y(d1)); ctx.stroke(); ctx.setLineDash([]);
      text(lang ? en : zh, cw - 10, Y(d0) + 14, { size: 12, color: 'rgba(220,240,255,.75)', align: 'right' });
    }
    // 深海的小亮點
    for (let i = 0; i < 26; i++) { const d = 700 + ((i * 97) % 700), x = ((i * 137) % 100) / 100 * cw; ctx.fillStyle = `rgba(120,255,230,${0.3 + 0.3 * Math.sin(time * 2 + i)})`; ctx.beginPath(); ctx.arc(x, Y(d), 1.6, 0, 7); ctx.fill(); }
    // 兩座台北 101 當尺
    const bx = narrow ? 34 : 60, bw = narrow ? 30 : 40;
    for (let k = 0; k < 2; k++) {
      const y0 = Y(k * M.TAIPEI101), y1 = Y((k + 1) * M.TAIPEI101), h = y1 - y0;
      ctx.fillStyle = `rgba(160,220,200,${lab.dMax >= (k + 1) * M.TAIPEI101 ? 0.55 : 0.28})`;
      for (let j = 0; j < 8; j++) { const sy = y0 + h * 0.12 + (h * 0.8 * j) / 8, w = bw * (0.7 + 0.3 * ((j % 2) ? 1 : 0.85)); ctx.beginPath(); ctx.moveTo(bx - w / 2, sy); ctx.lineTo(bx + w / 2, sy); ctx.lineTo(bx + w * 0.42, sy + h * 0.1); ctx.lineTo(bx - w * 0.42, sy + h * 0.1); ctx.fill(); }
      ctx.fillRect(bx - 2, y0, 4, h * 0.12);
      text(T(`101 × ${k + 1}`, `101 × ${k + 1}`), bx, y1 - 8, { size: 11, color: '#e6fff6' });
    }
    // 紀錄線
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2; ctx.setLineDash([10, 6]); ctx.beginPath(); ctx.moveTo(bx + bw, Y(M.RECORD)); ctx.lineTo(cw, Y(M.RECORD)); ctx.stroke(); ctx.setLineDash([]);
    text(T('紀錄 1,246 公尺', 'Record 1,246 m'), cw - 10, Y(M.RECORD) - 11, { size: 13, color: '#ffe48a', align: 'right' });
    // 鬼蝠魟（從上面看）
    const mx = cw * 0.56, my = Y(lab.d), R = Math.max(18, Math.min(34, cw * 0.06)), fl = Math.sin(time * (lab.dHeld ? 7 : 2.5)) * 0.28;
    ctx.save(); ctx.translate(mx, my);
    ctx.fillStyle = '#1e2733';
    ctx.beginPath(); ctx.moveTo(0, -R * 0.55); ctx.quadraticCurveTo(R * 0.9, -R * (0.5 + fl), R * 1.6, R * (0.05 - fl)); ctx.quadraticCurveTo(R * 0.7, R * 0.2, 0, R * 0.6); ctx.quadraticCurveTo(-R * 0.7, R * 0.2, -R * 1.6, R * (0.05 - fl)); ctx.quadraticCurveTo(-R * 0.9, -R * (0.5 + fl), 0, -R * 0.55); ctx.fill();
    ctx.fillStyle = '#eef3f7'; ctx.beginPath(); ctx.ellipse(0, -R * 0.05, R * 0.35, R * 0.2, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#1e2733'; ctx.lineWidth = R * 0.12; ctx.lineCap = 'round'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * R * 0.18, -R * 0.5); ctx.lineTo(d * R * 0.3, -R * 0.78); ctx.stroke(); }
    ctx.lineWidth = R * 0.06; ctx.beginPath(); ctx.moveTo(0, R * 0.55); ctx.lineTo(0, R * 1.1); ctx.stroke();
    ctx.restore();
    // 深度
    text(`${fmt(lab.d)} ${T('公尺', 'm')}`, mx, Math.max(top + 16, my - R - 14), { size: narrow ? 16 : 19, color: '#fff', weight: 800 });
    text(T(`最深 ${fmt(lab.dMax)} 公尺`, `Deepest ${fmt(lab.dMax)} m`), cw / 2, 20, { size: 14, color: '#06324a', outline: 'rgba(255,255,255,.6)' });
    text(T('海面', 'Surface'), 10, top - 16, { size: 12, color: '#06324a', align: 'left', outline: null });
    drawParts(false);
  }
  function stepDive(dt) {
    const v = lab.dHeld > 0 ? 190 : lab.dHeld < 0 ? -260 : -6;
    lab.d = clamp(lab.d + v * dt, 0, M.DIVE_MAX);
    if (lab.dHeld && Math.random() < dt * 10) puff(cw * 0.56 + rnd(-20, 20), 58 + (lab.d / M.DIVE_MAX) * (ch - 84), rnd(-10, 10), lab.dHeld > 0 ? rnd(-60, -30) : rnd(20, 50), 'bubble', rnd(1.5, 3), rnd(0.5, 1));
    const before = lab.dMax;
    lab.dMax = Math.max(lab.dMax, lab.d);
    for (const [mark, n] of [[M.TAIPEI101, 1], [M.TAIPEI101 * 2, 2]]) if (before < mark && lab.dMax >= mark) { ding(); lab.divePassed = Math.max(lab.divePassed, n); saveLab(); renderPanel(); }
    if (!lab.record && lab.d >= M.RECORD) { lab.record = true; fanfare(); confetti(cw * 0.56, 58 + (lab.d / M.DIVE_MAX) * (ch - 84), false); lab.divePassed = 3; saveLab(); renderPanel(); }
    if (lab.record && !lab.back && lab.d < 200) { lab.back = true; saveLab(); ding(); if (unlock('deep')) fanfare(); renderPanel(); }
  }

  // ---------- 版面 ----------
  function flyTalk() {
    const lv = lvNow(), s = fg.s;
    if (fg.stage === 'ready') return L(READY[lv.id]) + (hints[fg.lv] && lv.flap ? T(' 記得：<b>黃線下面只抬頭</b>，黃線上面才用力拍。', ' Remember: <b>below the yellow line just tilt up</b>, flap only above it.') : '');
    if (fg.stage === 'win') return fg.demo ? T('看到了嗎？<b>快碰到沙就抬頭，太高就放開</b>，看到礁石先爬過黃線再拍。<b>換你試試看！</b>', 'See? <b>Tilt up before the sand, let go when too high</b>, and before a reef climb above the yellow line, then flap. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (fg.stage === 'fail') return `${L(FAIL[fg.result])} ${L(FIX[fg.result])}${fg.fresh === 'bury' ? T(' 你拿到一張<b>收集卡</b>：其實魟魚很會把自己埋進沙裡！', ' You got a <b>card</b>: real rays are great at burying themselves in sand!') : ''}`;
    if (fg.demo) return T('看隊長示範：<b>點一下、放一下</b>，讓魟魚一直貼著海底。', 'Watch the Captain: <b>tap and release</b> to keep the ray skimming the bottom.');
    const f = M.forces(lv, s, fg.input), h = f.h;
    if (fg.input.flap && s.y < M.flapLine(lv)) return T('<b>貼著海底拍，越拍越往下！放開「用力拍」，先抬頭！</b>', '<b>Flapping by the bottom sucks you down! Let go of Flap and tilt up first!</b>');
    if (lv.shark && s.seen > 0.25) return T('<b>鯊魚在看你！</b>放開，滑回綠色躲藏區！', '<b>The shark is watching!</b> Let go and glide back into the green zone!');
    const ahead = lv.rocks.find(([x0, w, rh]) => rh > 60 && x0 - s.x > 0 && x0 - s.x < M.speed(lv) * 2.2);
    if (ahead) return s.y < M.flapLine(lv) + 4 ? T('<b>前面有礁石！</b>先按住抬頭，爬過黃色的拍翅膀線……', '<b>Reef ahead!</b> Hold Nose up to climb above the yellow flap line…') : T('<b>現在按住「🦋 用力拍」衝上去！</b>', '<b>Now hold “🦋 Flap” and shoot up!</b>');
    const net = lv.nets.find(([x0, w]) => x0 - s.x > -w && x0 - s.x < M.speed(lv) * 1.6);
    if (net) return T('<b>漁網！</b>壓低一點，從下面鑽過去。', '<b>A fishing net!</b> Stay low and slip underneath.');
    if (h < 16) return T('<b>快碰到沙了！按住抬頭！</b>', '<b>Nearly in the sand! Hold Nose up!</b>');
    if (h > M.BAND + 20) return T('有點高了，<b>放開</b>讓魟魚低頭滑下去。', 'A bit high. <b>Let go</b> so the ray glides down.');
    return T('很好！<b>點一下、放一下</b>，貼著海底找點心。藍色箭頭是<b>海底吸力</b>，綠色箭頭是<b>抬頭</b>的力。', 'Nice! <b>Tap and release</b> to skim the bottom for snacks. The blue arrow is the <b>ground suction</b>, the green one is your <b>nose-up</b> lift.');
  }
  function labTalk() {
    if (lab.st === 'face') {
      if (lab.note) return L(FACE_TEXT[lab.note].fact) + (lab.found.size >= 5 ? T(' <b>5 個都找到了！</b>', ' <b>You found all 5!</b>') : lab.side === 'belly' && ['nose', 'mouth', 'gill'].every((k) => lab.found.has(k)) ? T(' 按<b>「🔄 翻過來」</b>看背上。', ' Press <b>“🔄 Flip”</b> to see the back.') : '');
      return lab.side === 'belly' ? T('把魟魚翻過來，肚子上好像有一張<b>笑臉</b>！點點看：那對「眼睛」、那個「笑容」和那些「鬍子」，到底是什麼？', 'Turn a ray over and its belly seems to have a <b>smiling face</b>! Tap the “eyes”, the “smile” and the “whiskers”. What are they really?') : T('這是背上。點點看：<b>真正的眼睛</b>在哪裡？眼睛後面的小洞又是什麼？', 'This is the back. Tap to find the <b>real eyes</b>. And what are the little holes behind them?');
    }
    if (lab.st === 'tiles') {
      if (!lab.rule) return T('魟魚的骨頭是軟骨，外面包著一塊一塊的<b>小骨板</b>，像馬賽克磁磚。魟魚長大時，骨板要怎麼長才不會裂開？<b>選一種長法</b>，再按住「長大」。', 'A ray’s skeleton is cartilage covered with tiny <b>tiles</b>, like a mosaic. When the ray grows, how must the tiles grow so nothing cracks? <b>Pick a way to grow</b>, then hold “Grow”.');
      if (lab.s >= 2) return lab.rule === 'same' ? T('<b>裂開了！</b>每塊都長一樣多，<b>大塊旁邊裂開縫</b>、小塊旁邊擠在一起，盔甲就壞掉了。換另一種試試！', '<b>It cracked!</b> When every tile grows the same amount, <b>gaps open next to big tiles</b> and small ones get crowded, so the armour breaks. Try the other way!') : T('<b>完美！</b>骨板的數量不變，<b>大塊的長得比較快</b>，每一塊都跟著等比例長大，一條縫都沒有。這就是 2024 年科學家發現的祕密。', '<b>Perfect!</b> The number of tiles stays the same and <b>big tiles grow faster</b>, each in proportion, so not a single crack appears. That is the secret scientists found in 2024.');
      return T('按住<b>「🌱 長大」</b>，看骨板之間有沒有裂縫……', 'Hold <b>“🌱 Grow”</b> and watch the seams between the tiles…');
    }
    if (lab.back) return T('<b>你跟著鬼蝠魟潛到 1,246 公尺，又回來了！</b>科學家猜，牠們偶爾潛到深海，不是去吃東西，可能是在<b>感覺溫度、氧氣或磁場</b>，像看地圖一樣找路。', '<b>You followed the manta to 1,246 metres and back!</b> Scientists suspect these rare deep dives are not for food: the mantas may be <b>sensing temperature, oxygen or magnetic fields</b> to read a kind of map and find their way.');
    if (lab.record) return T('<b>到紀錄了！1,246 公尺，比兩座台北 101 還深！</b>這裡一片漆黑、很冷。按住<b>「⬆ 往上游」</b>回到陽光層。', '<b>Record reached: 1,246 metres, deeper than two Taipei 101s!</b> It is pitch dark and cold here. Hold <b>“⬆ Swim up”</b> to return to the sunlight zone.');
    if (lab.dMax >= M.TAIPEI101 * 2) return T('<b>過了兩座台北 101！</b>再往下一點，就是鬼蝠魟的紀錄。', '<b>Past two Taipei 101s!</b> A little deeper is the manta record.');
    if (lab.dMax >= M.TAIPEI101) return T('<b>過了一座台北 101（508 公尺）！</b>陽光已經照不到了，繼續往下。', '<b>Past one Taipei 101 (508 m)!</b> Sunlight cannot reach here. Keep going.');
    return T('<b>大洋鬼蝠魟</b>是最大的魟魚，兩片鰭張開可以超過 5 公尺。按住<b>「⬇ 往下潛」</b>，跟牠一起潛到最深的紀錄！', 'The <b>oceanic manta</b> is the biggest ray, more than 5 metres from fin tip to fin tip. Hold <b>“⬇ Dive”</b> and follow it to its deepest record!');
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function dexHtml() {
    return `<div class="dex"><h3>${T('魟魚收集卡', 'Ray cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${fg.fresh === r.id ? ' fresh' : ''}${fg.showRec === r.id ? ' on' : ''}" aria-pressed="${fg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span>${r.year ? `<b>${r.year}</b>` : ''}<span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${fg.showRec ? `<p class="fact">${REC[fg.showRec].ico} ${records.includes(fg.showRec) ? L(REC[fg.showRec].text) : T(`還沒拿到。${L(REC[fg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[fg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'fly') {
      const lv = lvNow(), top = unlockedLevel(), st = fg.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐟 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'fly' ? `<div class="pad${lv.flap ? ' two' : ''}">
            <button class="cta hold tilt" id="tilt" type="button" ${fg.demo ? 'disabled' : ''}>⬆ ${T('按住抬頭', 'Hold: nose up')}</button>
            ${lv.flap ? `<button class="cta hold flap" id="flap" type="button" ${fg.demo ? 'disabled' : ''}>🦋 ${T('按住用力拍', 'Hold: flap')}</button>` : ''}
          </div>
          <p class="keys">${lv.flap ? T('鍵盤：空白鍵或 ↑ 抬頭、→ 或 F 用力拍；也可以按住畫面抬頭', 'Keyboard: Space or ↑ to tilt up, → or F to flap. You can also hold the picture to tilt up') : T('鍵盤：空白鍵或 ↑ 抬頭；也可以按住畫面', 'Keyboard: Space or ↑ to tilt up. You can also hold the picture')}</p>` : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${fg.demo ? '👀' : '🏆'}</span><h3>${fg.demo ? T('隊長示範完成', 'Captain demo done') : T('過關了！', 'Level cleared!')}${fg.newBest && !fg.demo ? `<span class="new">${T('新紀錄', 'New best')}</span>` : ''}<small class="stars">${starsHtml(fg.demo ? 0 : fg.stars)}</small></h3></div>
            ${fg.demo ? '' : `<p class="real">${T(`${lv.id === 'robot' ? '📸 拍到' : '🦐 吃到'} ${fg.s.eaten.length} / ${lv.snacks.length}　🙈 躲好 ${Math.round(100 * fg.s.hidden / Math.max(0.01, fg.s.t))}%`, `${lv.id === 'robot' ? '📸 Photos' : '🦐 Snacks'} ${fg.s.eaten.length} / ${lv.snacks.length}   🙈 Hidden ${Math.round(100 * fg.s.hidden / Math.max(0.01, fg.s.t))}%`)}</p>
            <p class="real">${lv.id === 'robot' ? T('★ 游到終點　★ 全部拍到　★ 四分之三的時間躲好', '★ Reach the end  ★ Photograph them all  ★ Stay hidden ¾ of the time') : T('★ 游到終點　★ 全部吃到　★ 四分之三的時間躲好', '★ Reach the end  ★ Get every snack  ★ Stay hidden ¾ of the time')}</p>`}</div>
          ${fg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : fg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[fg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[fg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再游一次', 'Swim again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：魟魚大解密 →', 'Next: ray secrets →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再游一次', 'Swim again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再游一次', 'Swim again')}</button>${fg.fails >= 2 ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${fg.lv === i}" ${i > top || st === 'fly' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startFly());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(fg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      bindHold($('#tilt'), (on) => { fg.held.tiltBtn = on; });
      bindHold($('#flap'), (on) => { fg.held.flapBtn = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      flyKey = ''; updateFly();
    } else {
      const st = lab.st;
      const missions = st === 'face'
        ? M.FACE.map((p) => `<li class="${lab.found.has(p.id) ? 'done' : ''}">${p.side === 'belly' ? T('肚子：', 'Belly: ') : T('背上：', 'Back: ')}${lab.found.has(p.id) ? L(FACE_TEXT[p.id].name) : L(FACE_TEXT[p.id].fake) || T('？？？', '???')}</li>`).join('')
        : st === 'tiles'
          ? `<li class="${lab.tilesDone.same ? 'done' : ''}">${T('試試「每塊長一樣多」長到 2 倍', 'Grow 2× with “same amount”')}</li><li class="${lab.tilesDone.prop ? 'done' : ''}">${T('試試「大塊長比較快」長到 2 倍', 'Grow 2× with “big ones faster”')}</li>`
          : `<li class="${lab.divePassed >= 1 ? 'done' : ''}">${T('潛過一座台北 101（508 公尺）', 'Dive past one Taipei 101 (508 m)')}</li><li class="${lab.divePassed >= 2 ? 'done' : ''}">${T('潛過兩座台北 101（1,016 公尺）', 'Dive past two Taipei 101s (1,016 m)')}</li><li class="${lab.divePassed >= 3 ? 'done' : ''}">${T('碰到紀錄 1,246 公尺', 'Touch the 1,246 m record')}</li><li class="${lab.back ? 'done' : ''}">${T('回到陽光層', 'Come back to the sunlight zone')}</li>`;
      panel.innerHTML = `
        <div class="stations" role="group" aria-label="${T('三個小站', 'Three stations')}">${STATIONS.map(([id, ico, name]) => `<button type="button" id="st-${id}" aria-pressed="${st === id}"><span class="big">${ico}</span>${L(name)}${(id === 'face' && records.includes('face')) || (id === 'tiles' && records.includes('tiles')) || (id === 'dive' && records.includes('deep')) ? '<i>★</i>' : ''}</button>`).join('')}</div>
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${labTalk()}</p></div>
        ${st === 'face' ? `<button class="cta next" id="flip" type="button">🔄 ${lab.side === 'belly' ? T('翻過來看背上', 'Flip to the back') : T('翻回肚子', 'Flip to the belly')}</button><p class="keys">${T('直接點畫面上的魟魚', 'Tap the ray in the picture')}</p>` : ''}
        ${st === 'tiles' ? `<div class="rules" role="group" aria-label="${T('骨板怎麼長', 'How the tiles grow')}">
            <button type="button" id="rule-same" aria-pressed="${lab.rule === 'same'}"><span class="big">📏</span>${T('每塊長一樣多', 'All grow the same amount')}</button>
            <button type="button" id="rule-prop" aria-pressed="${lab.rule === 'prop'}"><span class="big">🔍</span>${T('大塊長比較快', 'Big ones grow faster')}</button></div>
          <button class="cta hold" id="grow" type="button" ${!lab.rule || lab.s >= 2 ? 'disabled' : ''}>🌱 ${T('按住長大', 'Hold to grow')}</button>
          <button class="ghost" id="shrink" type="button">↺ ${T('變回小時候', 'Back to baby size')}</button>` : ''}
        ${st === 'dive' ? `<div class="pad two"><button class="cta hold" id="down" type="button">⬇ ${T('按住往下潛', 'Hold: dive')}</button><button class="cta hold next" id="up" type="button">⬆ ${T('按住往上游', 'Hold: swim up')}</button></div>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">${missions}</ul>
        ${dexHtml()}`;
      for (const [id] of STATIONS) $(`#st-${id}`).onclick = () => { lab.st = id; lab.note = null; lab.growing = false; lab.dHeld = 0; parts.length = 0; pop(600, 0.08); renderPanel(); };
      $('#flip')?.addEventListener('click', () => { lab.side = lab.side === 'belly' ? 'back' : 'belly'; lab.note = null; whoosh(); renderPanel(); });
      for (const r of ['same', 'prop']) $(`#rule-${r}`)?.addEventListener('click', () => { lab.rule = r; lab.s = 1; lab.growing = false; pop(640, 0.08); renderPanel(); });
      $('#shrink')?.addEventListener('click', () => { lab.s = 1; lab.growing = false; pop(420, 0.08); renderPanel(); });
      bindHold($('#grow'), (on) => { lab.growing = on && !!lab.rule && lab.s < 2; if (!on) renderTalkOnly(); });
      bindHold($('#down'), (on) => { lab.dHeld = on ? 1 : lab.dHeld === 1 ? 0 : lab.dHeld; });
      bindHold($('#up'), (on) => { lab.dHeld = on ? -1 : lab.dHeld === -1 ? 0 : lab.dHeld; });
      updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { fg.showRec = fg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  function renderTalkOnly() { const t = $('#talk'); if (t && tab === 'lab') { const h = labTalk(); if (t.innerHTML !== h) t.innerHTML = h; } }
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
  let flyKey = '';
  function updateFly() {
    if (tab !== 'fly' || !$('#talk')) return;
    const talk = flyTalk(), key = `${talk}|${fg.input.tilt}|${fg.input.flap}|${fg.stage}`;
    if (key === flyKey) return; flyKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#tilt')?.classList.toggle('on', !!fg.input.tilt && fg.stage === 'fly');
    $('#flap')?.classList.toggle('on', !!fg.input.flap && fg.stage === 'fly');
    const s = fg.s, h = Math.round(s.y - M.floorAt(lvNow(), s.x));
    canvas?.setAttribute('aria-label', T(`魟魚在海底附近游，離海底 ${h} 格，吃到 ${s.eaten.length} 個點心。`, `A ray swimming near the sea floor, ${h} units above the bottom, ${s.eaten.length} snacks eaten.`));
  }
  let labKey = '';
  function updateLab() {
    if (tab !== 'lab') return;
    const key = `${lab.st}|${lab.side}|${lab.found.size}|${lab.rule}|${lab.s >= 2}|${lab.record}|${lab.back}|${lab.divePassed}`;
    if (key !== labKey) { labKey = key; renderTalkOnly(); }
    canvas?.setAttribute('aria-label', lab.st === 'face' ? T('魟魚的肚子和背：鼻孔、嘴巴、鰓裂、眼睛、噴水孔', 'A ray’s belly and back: nostrils, mouth, gill slits, eyes and spiracles') : lab.st === 'tiles' ? T('一排排的小骨板跟著軟骨長大', 'Rows of tiny tiles growing with the cartilage') : T(`鬼蝠魟在 ${Math.round(lab.d)} 公尺深`, `The manta is ${Math.round(lab.d)} metres deep`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (fg.stage === 'fly') resetFly();
    tab = next; setHum(0); $('#float').replaceChildren(); parts.length = 0; lab.growing = false; lab.dHeld = 0;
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('海床上的飛毯', 'Flying carpets of the sea floor')}</p>
          <h1>${T('魟魚<em>貼著海床</em>飛', 'Fly a ray <em>along the seabed</em>')}</h1>
          <p class="sub">${T('魟魚在海底慢動作「飛行」。可是科學家發現：越靠近海底，鰭越會被往下吸！魟魚怎麼不撞進沙裡？', 'Rays “fly” in slow motion over the sea floor. But scientists found that the closer the fins get to the bottom, the more they are sucked down! So how do rays avoid ploughing into the sand?')}</p>
          <p class="safety" role="note">⚠️ ${T('魟魚的尾巴有<b>毒刺</b>。在海邊淺水的沙地要<b>拖著腳慢慢走</b>，讓躲在沙裡的魟魚先游開；看到魟魚<b>不要用手摸</b>。', 'A ray’s tail has a <b>venomous spine</b>. In shallow sandy water, <b>shuffle your feet</b> so rays hiding in the sand can swim away, and <b>never touch</b> a ray.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="fly" aria-selected="${tab === 'fly'}"><span class="n">1</span><span class="t">🐟 ${T('貼著海床飛', 'Seabed flyer')}<small>${T('抬頭、躲好、飛過礁石', 'Tilt up, hide, clear the reef')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔍 ${T('魟魚大解密', 'Ray secrets')}<small>${T('笑臉、骨板、深潛', 'Face, tiles, deep dive')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('海底', 'Sea floor')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('魟魚的三個祕密', 'Three ray secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🌊</div><h3>${T('海底有吸力', 'The bottom sucks')}</h3><p>${T('2026 年，加州大學河濱分校用機器魟魚鰭做實驗：本來以為靠近海底會被往上推，結果鰭反而被往下吸！把鰭往上抬幾度，吸力就不見了；讓波浪從頭傳到尾的游法，也比整片上下拍更穩。', 'In 2026, a University of California, Riverside team tested a robotic ray fin. They expected the bottom to push it up, but the fin was sucked down! Tilting it up a few degrees made the suction vanish, and sending waves from front to back was steadier than flapping the whole fin.')}</p></article>
            <article><div class="ico">🙂</div><h3>${T('笑臉和馬賽克', 'Smile and mosaic')}</h3><p>${T('魟魚肚子上的「笑臉」，眼睛其實是鼻孔、笑容是嘴巴，真正的眼睛在背上。牠的骨頭是軟骨，外面包著一塊塊小骨板；長大時骨板數量不變，大塊的長得比較快，所以不會裂開。', 'The “smiling face” on a ray’s belly has nostrils for eyes and a mouth for a smile; the real eyes are on top. Its skeleton is cartilage covered with tiny tiles. As it grows, the number of tiles stays the same and bigger tiles grow faster, so nothing cracks.')}</p></article>
            <article><div class="ico">🌑</div><h3>${T('深潛和新朋友', 'Deep dives and new friends')}</h3><p>${T('大洋鬼蝠魟最深潛到 1,246 公尺，比兩座台北 101 還深。2025 年，科學家又描述了兩種新的魟魚：斐濟的羅密歐假面魟，和東太平洋的長鼻太平洋魟。', 'An oceanic manta has dived to 1,246 metres, deeper than two Taipei 101s. In 2025 scientists described two new rays: the Fiji maskray and the Longnose Pacific stingray from the eastern Pacific.')}</p></article>
          </div>
          <p class="more">${T('魟魚和鯊魚是近親，都是骨頭軟軟的軟骨魚。可是全世界超過三分之一的鯊魚和魟魚都面臨滅絕的威脅，最大的原因是被捕撈太多。少吃魚翅、選擇永續的海鮮、保護海草床和珊瑚礁，都能幫上忙。研究用的是機器鰭，不一定每一種魟魚都一樣，這是科學家還在研究的問題。', 'Rays are close relatives of sharks: both are cartilaginous fish with soft, bendy skeletons. But more than a third of the world’s sharks and rays are threatened with extinction, mostly from overfishing. Skipping shark-fin soup, choosing sustainable seafood and protecting seagrass and reefs all help. The study used a robot fin, and not every ray may behave the same way; scientists are still finding out.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：魟魚和鯊魚的關係、肚子上的神祕笑臉、骨頭裡的馬賽克、對抗海底吸力的流體力學，還有潛到深海的鬼蝠魟和新發現的魟魚。', 'This experiment game goes with this episode of Science Good Listen: how rays are related to sharks, the mysterious smile on their bellies, the mosaic in their bones, the fluid dynamics of beating the ground suction, deep-diving mantas and newly discovered rays.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('聽這一集', 'Listen to this episode')}</a><a class="link-btn alt" href="${C.podcast.island}">🐋 ${T('到宇宙島的深海島', 'Visit Deep Sea Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); flyKey = ''; labKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) setHum(0); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      ac();
      if (tab === 'fly') {
        if (fg.stage === 'ready') { startFly(); return; }
        if (fg.stage === 'fly' && !fg.demo) { fg.held.tiltCv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else if (lab.st === 'face') {
        const r = canvas.getBoundingClientRect(); faceTap(e.clientX - r.left, e.clientY - r.top);
      }
    };
    canvas.onpointerup = canvas.onpointercancel = () => { fg.held.tiltCv = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：空白鍵或 ↑ 抬頭、→ 或 F 用力拍
  const K_TILT = [' ', 'ArrowUp', 'w', 'W'], K_FLAP = ['ArrowRight', 'f', 'F', 'd', 'D'];
  window.addEventListener('keydown', (e) => {
    if (tab !== 'fly' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (fg.stage === 'fly' && !fg.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], #tilt, #flap')) return;
      if (K_TILT.includes(e.key)) { fg.keys.tilt = true; e.preventDefault(); }
      else if (K_FLAP.includes(e.key)) { fg.keys.flap = true; e.preventDefault(); }
    } else if (fg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startFly(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (K_TILT.includes(e.key)) fg.keys.tilt = false;
    if (K_FLAP.includes(e.key)) fg.keys.flap = false;
  });
  window.addEventListener('blur', () => { fg.keys = { tilt: false, flap: false }; fg.held = { tiltBtn: false, tiltCv: false, flapBtn: false }; lab.growing = false; lab.dHeld = 0; });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排好下一格：這一格出錯也不會讓遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    scr();
    if (tab === 'fly') { stepFly(dt); drawFly(); }
    else {
      stepParts(dt);
      if (lab.st === 'tiles') { stepTiles(dt); drawTiles(); }
      else if (lab.st === 'dive') { stepDive(dt); drawDive(); }
      else drawFace();
      updateLab();
    }
  }
  { const top = unlockedLevel(); if (Object.keys(best).length) { fg.lv = top; fg.s = M.start(top); } }
  render();
  resetFly();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__rayfin = { fg, lab, M, startFly, retry, demo, selectLevel, setTab, faceTap, play(i) { if (i !== undefined) fg.lv = i; resetFly(); fg.auto = true; startFly(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
