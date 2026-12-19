'use strict';
// 鴕鳥快跑——當一隻草原上的鴕鳥，被獅子追的時候左右腳輪流踩著節奏逃跑：速度＝步幅 × 步頻；
// 踩太快會腳打結、一直衝最快會累、沙地要小步快跑、獅子撲過來時用翅膀急轉彎、先用高高的眼睛發現獅子；
// 再當鴕鳥媽媽守一窩混著別人的蛋（自己的放中間、看準了再踢）。最後挑戰真實的數字：時速 70 公里。
// 第二個分頁是鴕鳥研究站：步幅×步頻（舊實驗）、抗體口罩、頭埋沙迷思、索馬利鴕鳥。規則和數字來自 stridel-model.js。
(() => {
  const C = window.CONFIG, M = window.StridelModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'game';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    run: { ico: '🦶', name: ['雙腳快跑', 'Two-leg sprint'], short: ['快跑', 'Run'] },
    wing: { ico: '🪽', name: ['翅膀急轉彎', 'Wing turns'], short: ['翅膀', 'Wings'] },
    eyes: { ico: '👀', name: ['高高的眼睛', 'Eyes up high'], short: ['眼睛', 'Eyes'] },
    nest: { ico: '🥚', name: ['守護一窩蛋', 'Guard the nest'], short: ['守巢', 'Nest'] },
    record: { ico: '🏆', name: ['真實數字：時速 70 公里', 'Real numbers: 70 km/h'], short: ['70 km/h', '70 km/h'] },
  };
  const READY = {
    run: ['你是草原上的<b>鴕鳥</b>，後面有<b>獅子</b>！<b>左腳、右腳輪流按</b>，跑回鴕鳥群。看畫面下面的<b>節奏條</b>：前腳擺到<b>綠色</b>再踩下一步，<b>速度＝步幅 × 步頻</b>。', 'You are an <b>ostrich</b> on the savanna, and a <b>lion</b> is behind you! Press <b>left foot, right foot, in turn</b> to run back to your flock. Watch the <b>rhythm bar</b> at the bottom: step again when the swinging foot reaches <b>green</b>. <b>Speed = stride length × steps per second</b>.'],
    wing: ['這隻獅子<b>衝得很快</b>，一下子就追上來了！看到牠<b>跳起來</b>的那一刻，按 <b>🪽 急轉彎</b>：鴕鳥把翅膀張開當<b>方向舵</b>，一個急轉彎讓獅子撲空。太早轉也不行喔！', 'This lion <b>sprints fast</b> and will catch up quickly! The moment it <b>leaps</b>, press <b>🪽 Wing turn</b>: an ostrich spreads its wings like a <b>rudder</b> and swerves so the lion lands on nothing. Too early does not work either!'],
    eyes: ['你正在<b>低頭吃草</b>，獅子躲在草叢裡偷偷靠近。鴕鳥的頭有 <b>2 公尺多高</b>，眼睛是陸地動物裡<b>最大的</b>：看到<b>耳朵從草裡冒出來</b>就<b>點獅子</b>（或按 👀）。前面還有<b>鬆軟的沙地</b>！', 'You are <b>grazing with your head down</b> while a lion creeps closer through the grass. An ostrich’s head is <b>over 2 metres up</b> and its eyes are the <b>biggest of any land animal</b>: when you see <b>ears pop out of the grass</b>, <b>tap the lion</b> (or press 👀). There is <b>soft sand</b> ahead too!'],
    nest: ['你是<b>鴕鳥媽媽</b>。好幾隻母鴕鳥把蛋下在<b>同一個巢</b>裡！先把<b>你的蛋</b>（黃黃、有斑點）點到<b>中間</b>，別人的蛋放外圈。然後胡狼和鬣狗來偷蛋：等牠們走進<b>橘色區</b>再按 <b>🦵 踢</b>！', 'You are the <b>mother ostrich</b>. Several hens laid their eggs in <b>one shared nest</b>! First tap <b>your eggs</b> (creamy with speckles) into the <b>middle</b>, with the other hens’ eggs around the edge. Then jackals and hyenas come for the eggs: wait until they step into the <b>orange zone</b>, then press <b>🦵 Kick</b>!'],
    record: ['<b>真實數字！</b>動物園的資料：鴕鳥短距離衝刺可以到<b>時速 70 公里</b>，也可以一直用<b>時速 50 公里</b>跑。先找到獅子，衝刺甩開牠；獅子跑累了還會一直跟，<b>累了就用時速 50 跑</b>、喘口氣。跑 900 公尺！', '<b>Real numbers!</b> Zoo data: an ostrich can sprint at <b>70 km/h</b> over short distances and keep up <b>50 km/h</b> for a long time. Spot the lion, sprint to shake it off; the lion keeps following even when tired, so <b>when you tire, cruise at 50</b> and catch your breath. Run 900 metres!'],
  };
  const FAIL_BIG = { caught: ['🦁 被獅子抓到了！', '🦁 Caught by the lion!'], egg: ['🥚 你的蛋被叼走了！', '🥚 Your egg was stolen!'] };
  const REC = {
    run: { ico: '🦶', name: ['步幅 × 步頻', 'Stride × steps'], text: ['<b>速度＝步幅 × 步頻</b>：一步跨更遠，或每秒踩更多步，都會變快。鴕鳥一步可以跨 <b>3～5 公尺</b>，每隻腳只有<b>兩根腳趾</b>（鳥類裡只有鴕鳥這樣），像跑鞋一樣用腳趾著地。', '<b>Speed = stride length × steps per second</b>: a longer step or more steps per second both make you faster. An ostrich covers <b>3–5 metres</b> in one stride and has only <b>two toes</b> on each foot (the only bird like that), running on its toes like a sprinter.'], how: ['過第 1 關', 'Clear level 1'], date: ['3–5 m', '3–5 m'] },
    wing: { ico: '🪽', name: ['翅膀方向舵', 'Wing rudders'], text: ['鴕鳥不會飛，可是翅膀很有用！2010 年德國的研究發現：鴕鳥跑步時會張開翅膀當<b>方向舵</b>，幫忙<b>急轉彎、剎車和走 Z 字形</b>，讓追的動物撲空。', 'Ostriches cannot fly, but their wings are still useful! A 2010 German study found that running ostriches spread their wings as <b>rudders</b> for <b>sharp turns, braking and zigzags</b>, so a chasing predator misses.'], how: ['過第 2 關', 'Clear level 2'], date: ['方向舵', 'Rudder'] },
    eyes: { ico: '👀', name: ['草原雷達', 'Savanna radar'], text: ['鴕鳥的眼睛大約 <b>5 公分</b>寬，是陸地動物裡<b>最大的眼睛</b>，比牠的腦還大！頭在 2 公尺多的高處，可以從草上面看得很遠。<b>先發現危險，就能先跑</b>。', 'An ostrich’s eye is about <b>5 cm</b> across, the <b>largest eye of any land animal</b>, bigger than its brain! With its head over 2 metres up it can see far over the grass. <b>Spot danger first and you can run first</b>.'], how: ['過第 3 關', 'Clear level 3'], date: ['5 cm', '5 cm'] },
    nest: { ico: '🥚', name: ['別人的蛋放外圈', 'Others’ eggs outside'], text: ['好幾隻母鴕鳥會把蛋下在<b>同一個巢</b>，由一隻主要的媽媽孵蛋。科學家發現她<b>認得自己的蛋</b>，會把多出來的別人的蛋推出去；科普資料說她把自己的蛋放<b>中間</b>，外圈的蛋比較容易被吃掉。一顆鴕鳥蛋大約 <b>1.4 公斤</b>，像 20 多顆雞蛋！', 'Several hens lay in <b>one shared nest</b>, and one main mother incubates. Scientists found she <b>recognises her own eggs</b> and pushes extra eggs from other hens out; popular accounts say she keeps hers in the <b>middle</b>, where they are safer than eggs at the edge. One ostrich egg weighs about <b>1.4 kg</b>, like 20-odd chicken eggs!'], how: ['過第 4 關', 'Clear level 4'], date: ['1.4 kg', '1.4 kg'] },
    record: { ico: '🏆', name: ['時速 70 公里', '70 km/h'], text: ['鴕鳥是<b>跑得最快的鳥</b>：短距離衝刺<b>時速 70 公里</b>，比市區的機車還快，還可以一直用<b>時速 50 公里</b>跑。科學家讓鴕鳥在跑步機上跑：跑得越快，越會出現<b>兩腳都離地</b>（騰空）的一刻。', 'The ostrich is the <b>fastest bird on land</b>: it sprints at <b>70 km/h</b> over short distances, faster than a scooter in town, and can keep up <b>50 km/h</b>. Scientists studying ostriches on a treadmill found that at faster speeds there is a moment when <b>both feet are off the ground</b> (an aerial phase).'], how: ['過第 5 關', 'Clear level 5'], date: ['70 km/h', '70 km/h'] },
    oops: { ico: '🦵', name: ['先跑，再踢', 'Run first, then kick'], text: ['遇到危險，鴕鳥的<b>第一招是快跑</b>；跑不掉的時候，才用有大爪子的腳<b>往前踢</b>。牠的踢擊非常強，可以踢傷甚至踢死獅子，對人也很危險，所以看到鴕鳥<b>不要靠近</b>。', 'When in danger, an ostrich’s <b>first move is to run</b>; only when it cannot get away does it <b>kick forward</b> with its big-clawed feet. The kick is strong enough to injure or even kill a lion and is dangerous to people too, so <b>never go near</b> an ostrich.'], how: ['失敗一次（失敗也能拿到）', 'Fail once (you get this even for failing)'], date: ['踢', 'Kick'] },
    gait: { ico: '📏', name: ['兩腳的節奏', 'Two-foot rhythm'], text: ['舊實驗「鴕鳥快跑：兩腳的節奏」：<b>步幅一樣、步頻加倍，速度也加倍</b>；步頻一樣、步幅加倍，速度也加倍。步子大過腳能踩住的長度，就會<b>兩腳一起離地</b>（騰空）。', 'From the old “ostrich stepping rhythm” experiment: <b>same stride, twice the steps per second = twice the speed</b>; same steps, twice the stride = twice the speed too. When a stride is longer than the foot can stay on the ground for, <b>both feet leave the ground</b> (an aerial phase).'], how: ['研究站：步幅×步頻', 'Lab: stride × steps'], date: ['× 2', '× 2'] },
    mask: { ico: '😷', name: ['鴕鳥抗體口罩', 'Ostrich antibody mask'], text: ['日本京都府立大學的<b>塚本康浩</b>團隊，給鴕鳥打沒有活性的病毒，從<b>蛋黃</b>裡取出大量<b>抗體</b>。2021 年他們把抗體做成口罩濾片：噴上藥水、用紫外線照，沾到新冠病毒的地方會<b>發光</b>。這還是研究，不能代替醫院的檢驗。', 'At Kyoto Prefectural University in Japan, <b>Yasuhiro Tsukamoto</b>’s team injects ostriches with inactivated virus and collects lots of <b>antibodies</b> from the <b>egg yolk</b>. In 2021 they put the antibodies on mask filters: sprayed with dye and lit with ultraviolet, spots with the COVID virus <b>glow</b>. It is still research and does not replace a proper test.'], how: ['研究站：抗體口罩', 'Lab: antibody mask'], date: ['蛋黃', 'Yolk'] },
    myth: { ico: '🙈', name: ['沒有把頭埋進沙', 'No head in the sand'], text: ['鴕鳥<b>不會</b>把頭埋進沙子裡，那樣會沒辦法呼吸！牠們在地上挖淺淺的洞當巢，一天好幾次把頭伸進去<b>用嘴翻蛋</b>，讓蛋均勻受熱。從遠遠看，就像把頭埋進沙子。', 'Ostriches <b>do not</b> bury their heads in the sand; they could not breathe! They dig a shallow hole as a nest and several times a day put their heads in to <b>turn the eggs with their beaks</b>, keeping them evenly warm. From far away it looks like a buried head.'], how: ['研究站：頭埋沙？', 'Lab: head in the sand?'], date: ['翻蛋', 'Turning'] },
    somali: { ico: '🔵', name: ['索馬利鴕鳥', 'Somali ostrich'], text: ['以前大家以為只有一種鴕鳥。<b>2014 年</b>，住在非洲之角（衣索比亞、索馬利亞、肯亞、吉布地）的<b>索馬利鴕鳥</b>被認定是<b>另一種</b>：脖子和腿是<b>藍灰色</b>，沒有白色的頸圈。牠們因為被獵捕、蛋被撿走、棲地變少，名列<b>易危</b>。', 'People used to think there was only one kind of ostrich. In <b>2014</b> the <b>Somali ostrich</b> of the Horn of Africa (Ethiopia, Somalia, Kenya, Djibouti) was recognised as a <b>separate species</b>: its neck and legs are <b>blue-grey</b> with no white neck ring. Hunting, egg collecting and habitat loss make it <b>Vulnerable</b>.'], how: ['研究站：索馬利鴕鳥', 'Lab: Somali ostrich'], date: ['2014', '2014'] },
  };
  const ST_TEXT = {
    gait: { ico: '📏', name: ['步幅×步頻', 'Stride × steps'] },
    mask: { ico: '😷', name: ['抗體口罩', 'Antibody mask'] },
    myth: { ico: '🙈', name: ['頭埋沙？', 'Head in sand?'] },
    somali: { ico: '🔵', name: ['索馬利鴕鳥', 'Somali ostrich'] },
  };
  const STATIONS = ['gait', 'mask', 'myth', 'somali'];
  const TARGET_TEXT = { jog: ['慢跑', 'Jog'], cruise: ['長跑', 'Cruise'], sprint: ['衝刺', 'Sprint'] };
  const MASK_TEXT = {
    vaccine: { ico: '💉', t: ['給鴕鳥打「沒有活性的病毒」', 'Give the ostrich inactivated virus'] },
    egg: { ico: '🥚', t: ['鴕鳥媽媽把抗體放進蛋黃', 'The hen puts antibodies into her egg yolk'] },
    extract: { ico: '🧪', t: ['從蛋黃取出抗體', 'Collect the antibodies from the yolk'] },
    filter: { ico: '😷', t: ['把抗體塗在口罩的濾片上', 'Coat a mask filter with the antibodies'] },
    glow: { ico: '🔦', t: ['噴藥水、照紫外線：有病毒就發光', 'Spray dye and shine UV: virus glows'] },
  };
  const MASK_ORDER = ['extract', 'vaccine', 'glow', 'egg', 'filter'];
  const MYTH_TEXT = {
    bury: { q: ['鴕鳥害怕的時候，會把頭埋進沙子裡', 'When scared, an ostrich buries its head in the sand'], why: [['<b>對！</b>這是錯的。頭埋進沙子就不能呼吸了。害怕時鴕鳥會<b>快跑</b>。', '<b>Right!</b> That is false. With its head in the sand it could not breathe. A scared ostrich <b>runs</b>.'], ['再想一想：頭埋進沙子還能呼吸嗎？', 'Think again: could it breathe with its head in the sand?']] },
    turn: { q: ['鴕鳥會把頭伸進地上的巢，用嘴巴翻蛋', 'An ostrich puts its head into its ground nest to turn the eggs with its beak'], why: [['<b>對！</b>一天翻好幾次，讓每顆蛋都暖暖的。遠遠看就像把頭埋進沙子。', '<b>Right!</b> Several times a day, so every egg stays warm. From far away it looks like a buried head.'], ['再看一次望遠鏡：牠的嘴巴在做什麼？', 'Look through the telescope again: what is its beak doing?']] },
    run: { q: ['遇到危險，鴕鳥的第一招是快跑，跑不掉才用腳踢', 'In danger, an ostrich runs first and kicks only if it cannot get away'], why: [['<b>對！</b>跑是第一招，踢是最後一招，踢起來連獅子都怕。', '<b>Right!</b> Running is the first move and kicking the last, and even lions fear that kick.'], ['再想一想：你在遊戲裡是先跑還是先踢？', 'Think again: in the game, did you run first or kick first?']] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-stridel-records', []).filter((k) => REC[k]);
  let best = load('kidsci-stridel-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let labDone = load('kidsci-stridel-lab', {}); if (typeof labDone !== 'object' || !labDone || Array.isArray(labDone)) labDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const autoUnlocked = new Set();
  const unlockedLevel = () => { const c = cleared(); let top = Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); for (const i of autoUnlocked) top = Math.max(top, Math.min(M.LEVELS.length - 1, i)); return top; };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', q: { step: null, wing: false, spot: false, tap: null, ready: false, kick: null }, demo: false, auto: false, endT: 0, stars: 0, newBest: false, tries: 1, fresh: null, showRec: null, acc: 0, result: null, flash: 0, slow: 1, comboSaid: false, zoom: 1 };
  const rs = { st: 'gait', gs: 3, gf: 2, gx: 0, gHit: {}, gQuiz: null, mStep: 0, mWrong: null, mLit: {}, mFound: false, zoomOn: false, z: 0, myth: {}, mythSel: null, bi: 0, bWrong: null, bLast: null, t: 0 };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-stridel-records', records);
    return true;
  }

  // ---------- 聲音（可以關） ----------
  const audio = { on: true, ctx: null, out: null, noise: null, wind: null };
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
  /** 跑步的風聲：越快越大聲。 */
  function windSound(on, v = 0) {
    const a = audio.on ? audio.ctx : null;
    if (!a) return;
    try {
      if (on && !audio.wind) {
        const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
        src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.Q.value = 0.6; f.frequency.value = 600; g.gain.value = 0.0001;
        src.connect(f).connect(g).connect(audio.out); src.start();
        audio.wind = { src, f, g };
      }
      if (audio.wind) {
        const t = a.currentTime, k = on ? clamp(v / 20, 0, 1) : 0;
        audio.wind.g.gain.setTargetAtTime(on ? 0.004 + 0.06 * k * k : 0.0001, t, 0.1);
        audio.wind.f.frequency.setTargetAtTime(400 + 1400 * k, t, 0.1);
        if (!on) { const w = audio.wind; audio.wind = null; setTimeout(() => { try { w.src.stop(); } catch { /* 已經停了 */ } }, 300); }
      }
    } catch { /* 沒有聲音也沒關係 */ }
  }
  const pop = (freq = 520, gain = 0.14) => tone('sine', freq, freq * 0.4, 0.18, gain);
  const buzz = (ms) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(ms); } catch { /* 沒有震動也沒關係 */ } };
  const chirp = () => { for (let i = 0; i < 3; i++) tone('sine', 2400, 3400, 0.09, 0.05, i * 0.12); };
  function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.01, 0.32, 0.12, i * 0.11)); setTimeout(chirp, 520); buzz([40, 30, 40, 30, 120]); }
  function sadTrombone() { [392, 370, 349, 294].forEach((f, i) => tone('sawtooth', f, f * 0.97, i === 3 ? 0.7 : 0.28, 0.06, i * 0.3)); buzz([90, 50, 160]); }
  const thump = (k) => { tone('sine', k ? 150 : 125, 55, 0.11, 0.16); hiss(900, 300, 0.06, 0.03); };
  const squish = () => hiss(500, 200, 0.12, 0.07);
  const whoosh = () => hiss(500, 2600, 0.4, 0.13);
  const roar = () => { tone('sawtooth', 110, 70, 0.7, 0.09); hiss(300, 120, 0.7, 0.12); };
  const kickS = () => { tone('square', 220, 90, 0.12, 0.12); tone('sine', 90, 40, 0.25, 0.2); };
  const yelp = () => { tone('triangle', 900, 1500, 0.12, 0.07); tone('triangle', 1500, 700, 0.18, 0.06, 0.12); };
  const crunch = () => { hiss(2400, 900, 0.15, 0.12); tone('square', 300, 120, 0.1, 0.05); };
  const tick = () => tone('triangle', 900, 600, 0.04, 0.03);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 560;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function text(str, x, y, { size = 14, color = '#fff', align = 'center', weight = 800, outline = 'rgba(20,14,6,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = Math.max(3, size / 4); ctx.strokeStyle = outline; ctx.strokeText(str, x, y); }
    ctx.fillStyle = color; ctx.fillText(str, x, y);
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function chip(str, x, y, { align = 'left', size = 13, color = '#fff', bg = 'rgba(20,14,6,.72)' } = {}) {
    ctx.font = `800 ${size}px ${FONT}`; const w = ctx.measureText(str).width + 16, h = size + 10;
    const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
    ctx.fillStyle = bg; rrect(x0, y, w, h, h / 2); ctx.fill();
    text(str, x0 + w / 2, y + h / 2 + 0.5, { size, color, outline: null });
    return w;
  }
  function ell(x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, 7); }
  /** 飄出來的字：大字還在時不出小字；新的字排在舊的下面，不會疊在一起。 */
  function floatText(str, px, py, big = false) {
    const box = $('#float'); if (!box) return;
    let live = [...box.children];
    if (big) { live.filter((el) => !el.classList.contains('big')).forEach((el) => el.remove()); live = [...box.children]; }
    else if (live.some((el) => el.classList.contains('big'))) return;
    if (live.find((el) => el.dataset.t === str)) return;
    if (live.length >= 2) { live[0].remove(); live = live.slice(1); }
    const el = document.createElement('span'); el.dataset.t = str; el.textContent = str; if (big) el.className = 'big';
    const top = clamp(py, narrow ? 150 : 175, Math.max(175, ch - 90));
    const used = live.map((e) => parseFloat(e.style.top));
    let y = top; while (used.some((u) => Math.abs(u - y) < 46)) y += 48;
    el.style.left = `${clamp(px, 120, cw - 120)}px`; el.style.top = `${Math.min(y, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1500);
  }
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.2; }
      else if (p.kind === 'dust') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 14; }
      else if (p.kind === 'shell') { p.vy += 500 * dt; }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.globalAlpha = a; ctx.fillStyle = p.col || '#fff3b0'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'dust') { ctx.globalAlpha = a * 0.55; ctx.fillStyle = p.col || '#e8cf98'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'shell') { ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col || '#f6efdc'; ctx.fillRect(p.x, p.y, p.r, p.r * 0.7); }
      else if (p.kind === 'ring') { const k = 1 - a; ctx.globalAlpha = a * 0.9; ctx.strokeStyle = p.col || '#ffd56a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.3 + k * 1.4), 0, 7); ctx.stroke(); }
      else if (p.kind === 'emoji') { ctx.globalAlpha = Math.min(1, a * 2); text(p.col, p.x, p.y, { size: p.r, outline: null }); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y) {
    const cols = ['#ffd56a', '#ff9ad5', '#94dfe1', '#ff8a3d', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 90; i++) { const a = rnd(-Math.PI, 0), v = rnd(160, 460); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(4, 7), rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 30; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.3, 0.8)); }
  }

  // ---------- 畫一隻鴕鳥 ----------
  // (x, y)＝髖關節正下方的地面；u＝每公尺幾個像素；面向右邊。feet：{ L: [往前幾公尺, 抬高幾公尺], R: [...] }。
  const PLUME = {
    male: { body: '#1f1c22', fluff: '#f4f0e6', neck: '#e8a7a0', leg: '#e6a399', head: '#dba49c', ring: '#f4f0e6' },
    female: { body: '#7e6c59', fluff: '#c4b199', neck: '#cdb7a0', leg: '#c9a58f', head: '#c6ab92', ring: null },
    somali: { body: '#1f1c22', fluff: '#f4f0e6', neck: '#7f93ad', leg: '#7f93ad', head: '#8ea1b9', ring: null },
  };
  function legIK(hx, hy, fx, fy, a, b) {
    const dx = fx - hx, dy = fy - hy; let d = Math.hypot(dx, dy); d = Math.min(d, a + b - 0.001); d = Math.max(d, Math.abs(a - b) + 0.001);
    const base = Math.atan2(dy, dx), al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    const j1 = [hx + a * Math.cos(base + al), hy + a * Math.sin(base + al)], j2 = [hx + a * Math.cos(base - al), hy + a * Math.sin(base - al)];
    return j1[0] < j2[0] ? j1 : j2;   // 鴕鳥的「膝蓋」（其實是腳踝）往後彎
  }
  function ostrich(x, y, u, o = {}) {
    const c = PLUME[o.fur || 'male'], feet = o.feet || { L: [0.2, 0], R: [-0.2, 0] };
    const P = (mx, my) => [mx * u, -my * u];
    ctx.save(); ctx.translate(x, y);
    if (o.flip) ctx.scale(-1, 1);
    if (o.rot) { ctx.translate(0, -1.2 * u); ctx.rotate(o.rot); ctx.translate(0, 1.2 * u); }
    const bob = o.bob || 0, lean = o.lean || 0;
    const hip = [0.02, 1.2 + bob];
    function leg(k, dark) {
      const f = feet[k]; if (!f) return;
      const [hx, hy] = P(hip[0], hip[1]), [fx, fy] = P(f[0], f[1]);
      const [jx, jy] = legIK(hx, hy, fx, fy, 0.62 * u, 0.62 * u);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = dark ? shade(c.leg, -0.25) : c.leg;
      ctx.lineWidth = Math.max(3, 0.16 * u); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(jx, jy); ctx.stroke();
      ctx.lineWidth = Math.max(2, 0.08 * u); ctx.beginPath(); ctx.moveTo(jx, jy); ctx.lineTo(fx, fy); ctx.stroke();
      // 兩根腳趾：大的往前（有大爪子），小的在外側
      const droop = f[1] > 0.05 ? 0.7 : 0;
      ctx.lineWidth = Math.max(2, 0.075 * u); ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(droop) * 0.2 * u, fy + Math.sin(droop) * 0.2 * u); ctx.stroke();
      ctx.lineWidth = Math.max(1.5, 0.05 * u); ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(droop + 0.35) * 0.12 * u, fy + Math.sin(droop + 0.35) * 0.12 * u); ctx.stroke();
      ctx.fillStyle = '#3a2a22'; ctx.beginPath(); ctx.arc(fx + Math.cos(droop) * 0.21 * u, fy + Math.sin(droop) * 0.21 * u, Math.max(1.2, 0.035 * u), 0, 7); ctx.fill();
      // 大腿的羽毛
      ctx.fillStyle = dark ? shade(c.body, 0.1) : c.body; ell(hx, hy - 0.03 * u, 0.17 * u, 0.24 * u, 0.3); ctx.fill();
    }
    leg('R', true);
    // 尾巴和身體
    const bodyRot = -lean * 0.18;
    ctx.save(); ctx.translate(...P(-0.05, 1.45 + bob)); ctx.rotate(bodyRot);
    ctx.fillStyle = c.fluff; ell(-0.62 * u, -0.1 * u, 0.24 * u, 0.17 * u, -0.4); ctx.fill();
    ctx.fillStyle = c.body; ell(0, 0, 0.62 * u, 0.37 * u); ctx.fill();
    // 翅膀：平常收起來（白色的羽毛），急轉彎時張開
    const w = o.wing || 0;
    if (w > 0.02) {
      ctx.save(); ctx.translate(0.05 * u, -0.2 * u);
      for (let i = 0; i < 5; i++) { const a = -0.3 - w * (0.4 + i * 0.32); ctx.fillStyle = i % 2 ? c.fluff : shade(c.fluff, -0.08); ell(Math.cos(a) * 0.45 * u, Math.sin(a) * 0.45 * u, 0.42 * u, 0.12 * u, a); ctx.fill(); }
      ctx.fillStyle = c.body; ell(0, 0, 0.22 * u, 0.14 * u, -0.6); ctx.fill();
      ctx.restore();
    } else { ctx.fillStyle = c.fluff; ell(-0.28 * u, -0.06 * u, 0.36 * u, 0.17 * u, -0.15); ctx.fill(); ctx.fillStyle = shade(c.fluff, -0.1); ell(-0.38 * u, -0.02 * u, 0.2 * u, 0.09 * u, -0.15); ctx.fill(); }
    ctx.restore();
    leg('L', false);
    // 脖子和頭
    const nb = P(0.42, 1.62 + bob);
    let hd;
    if (o.neck === 'down') hd = P(1.0 + Math.sin(time * 6) * 0.05, 0.22 + Math.abs(Math.sin(time * 3)) * 0.18);
    else if (o.neck === 'run') hd = P(0.82 + lean * 0.2, 2.25 - lean * 0.15 + bob);
    else if (o.neck === 'nest') hd = P(0.85, 0.15);
    else hd = P(0.55, 2.45 + bob);
    ctx.strokeStyle = c.neck; ctx.lineWidth = Math.max(3, 0.13 * u); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(nb[0], nb[1]); ctx.quadraticCurveTo(nb[0] + 0.2 * u, (nb[1] + hd[1]) / 2, hd[0], hd[1]); ctx.stroke();
    if (c.ring) { ctx.strokeStyle = c.ring; ctx.lineWidth = Math.max(2, 0.09 * u); ctx.beginPath(); ctx.moveTo(nb[0] - 0.04 * u, nb[1] - 0.12 * u); ctx.lineTo(nb[0] + 0.12 * u, nb[1] - 0.16 * u); ctx.stroke(); }
    ctx.fillStyle = c.body; ell(nb[0] - 0.02 * u, nb[1] + 0.02 * u, 0.13 * u, 0.1 * u); ctx.fill();
    const down = o.neck === 'down' || o.neck === 'nest';
    ctx.save(); ctx.translate(hd[0], hd[1]); if (down) ctx.rotate(1.1);
    ctx.fillStyle = c.head; ell(0, 0, 0.14 * u, 0.1 * u); ctx.fill();
    ctx.fillStyle = '#e9c9a0'; ctx.beginPath(); ctx.moveTo(0.08 * u, -0.03 * u); ctx.lineTo(0.3 * u, 0.0); ctx.lineTo(0.08 * u, 0.05 * u); ctx.closePath(); ctx.fill();
    // 大眼睛（陸地動物裡最大的）
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0.01 * u, -0.015 * u, Math.max(2.2, 0.058 * u), 0, 7); ctx.fill();
    ctx.fillStyle = '#1a1210'; ctx.beginPath(); ctx.arc(0.02 * u, -0.015 * u, Math.max(1.6, 0.042 * u), 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0.035 * u, -0.03 * u, Math.max(0.7, 0.012 * u), 0, 7); ctx.fill();
    ctx.strokeStyle = '#1a1210'; ctx.lineWidth = Math.max(1, 0.012 * u); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo((-0.02 + i * 0.025) * u, -0.07 * u); ctx.lineTo((-0.03 + i * 0.03) * u, -0.1 * u); ctx.stroke(); }
    if (o.dizzy) text('💫', 0, -0.25 * u, { size: Math.max(12, 0.3 * u), outline: null });
    ctx.restore();
    ctx.restore();
  }
  function shade(hex, k) {
    const n = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    return `rgb(${n.map((v) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))).join(',')})`;
  }
  // ---------- 獅子、胡狼、鬣狗 ----------
  function lion(x, y, u, o = {}) {
    ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1);
    if (o.rot) { ctx.translate(0, -0.6 * u); ctx.rotate(o.rot); ctx.translate(0, 0.6 * u); }
    const ph = o.phase || 0, low = o.low || 0, str = o.stretch || 0;
    const fur = '#d49a52', dark = '#a8692e';
    const by = -(0.78 - low * 0.35) * u;
    // 尾巴
    ctx.strokeStyle = fur; ctx.lineWidth = Math.max(2, 0.07 * u); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.9 * u, by); ctx.quadraticCurveTo(-1.4 * u, by - 0.1 * u + Math.sin(time * 5) * 0.1 * u, -1.55 * u, by + 0.25 * u); ctx.stroke();
    ctx.fillStyle = '#4a2e18'; ell(-1.57 * u, by + 0.3 * u, 0.08 * u, 0.1 * u); ctx.fill();
    // 腿
    const legs = [[-0.6, 0], [-0.45, Math.PI], [0.55, Math.PI * 0.5], [0.7, Math.PI * 1.5]];
    ctx.lineWidth = Math.max(3, 0.15 * u);
    legs.forEach(([lx, off], i) => {
      const sw = o.run ? Math.sin(ph + off) * 0.42 : 0, ext = str * (i < 2 ? -0.5 : 0.6);
      ctx.strokeStyle = i % 2 ? dark : fur;
      ctx.beginPath(); ctx.moveTo(lx * u, by + 0.1 * u); ctx.lineTo((lx + sw * 0.6 + ext) * u, -Math.max(0, (o.run ? Math.max(0, -Math.cos(ph + off)) * 0.2 : 0) + (str ? 0.25 : 0)) * u - low * 0.05 * u); ctx.stroke();
    });
    // 身體
    ctx.fillStyle = fur; ell(0, by, (0.95 + str * 0.25) * u, (0.33 - str * 0.04) * u, low * 0.08); ctx.fill();
    ctx.fillStyle = '#e8bd7f'; ell(0.1 * u, by + 0.15 * u, 0.6 * u, 0.12 * u); ctx.fill();
    // 頭
    const hx = (1.0 + str * 0.2) * u, hy = by - (0.2 - low * 0.15) * u + (o.peek || 0) * -0.25 * u;
    ctx.fillStyle = fur; ell(hx, hy, 0.27 * u, 0.24 * u); ctx.fill();
    ctx.fillStyle = dark; for (const k of [-1, 1]) { ell(hx - 0.08 * u + k * 0.1 * u, hy - 0.22 * u, 0.07 * u, 0.08 * u); ctx.fill(); }
    ctx.fillStyle = '#f0d3a3'; ell(hx + 0.2 * u, hy + 0.07 * u, 0.12 * u, 0.09 * u); ctx.fill();
    ctx.fillStyle = '#3a2210'; ctx.beginPath(); ctx.arc(hx + 0.29 * u, hy + 0.03 * u, Math.max(1.2, 0.035 * u), 0, 7); ctx.fill();
    ctx.fillStyle = '#1a1208'; ctx.beginPath(); ctx.arc(hx + 0.1 * u, hy - 0.06 * u, Math.max(1.3, 0.035 * u), 0, 7); ctx.fill();
    if (o.mouth) { ctx.fillStyle = '#7a1e1e'; ell(hx + 0.2 * u, hy + 0.15 * u, 0.09 * u, 0.06 * u); ctx.fill(); }
    if (o.dizzy) text('💫', hx, hy - 0.45 * u, { size: Math.max(12, 0.35 * u), outline: null });
    ctx.restore();
  }
  function canid(x, y, u, o = {}) {
    const hy = o.kind === 'hyena';
    ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1);
    if (o.rot) { ctx.translate(0, -0.4 * u); ctx.rotate(o.rot); ctx.translate(0, 0.4 * u); }
    const fur = hy ? '#b59d6e' : '#c08e55', dark = hy ? '#5d4a32' : '#3e3024', ph = o.phase || 0;
    const len = hy ? 0.62 : 0.45, h0 = hy ? 0.62 : 0.45;
    ctx.strokeStyle = fur; ctx.lineWidth = Math.max(2, (hy ? 0.1 : 0.08) * u); ctx.lineCap = 'round';
    [[-len * 0.8, 0], [-len * 0.6, Math.PI], [len * 0.7, Math.PI * 0.5], [len * 0.85, Math.PI * 1.5]].forEach(([lx, off], i) => {
      const sw = o.run ? Math.sin(ph + off) * 0.3 : 0, top = i >= 2 && hy ? h0 + 0.08 : h0;
      ctx.strokeStyle = i % 2 ? dark : fur; ctx.beginPath(); ctx.moveTo(lx * u, -top * u); ctx.lineTo((lx + sw * 0.5) * u, 0); ctx.stroke();
    });
    ctx.strokeStyle = dark; ctx.lineWidth = Math.max(2, 0.06 * u); ctx.beginPath(); ctx.moveTo(-len * u, -h0 * u); ctx.quadraticCurveTo(-(len + 0.3) * u, -(h0 - 0.05) * u, -(len + 0.35) * u, -(h0 - 0.28) * u); ctx.stroke();
    ctx.fillStyle = fur; ctx.beginPath(); ctx.moveTo(-len * u, -(h0 + 0.12) * u); ctx.quadraticCurveTo(0, -(h0 + (hy ? 0.3 : 0.2)) * u, len * u, -(h0 + (hy ? 0.22 : 0.12)) * u); ctx.lineTo(len * u, -(h0 - 0.12) * u); ctx.quadraticCurveTo(0, -(h0 - 0.18) * u, -len * u, -(h0 - 0.1) * u); ctx.closePath(); ctx.fill();
    if (hy) { ctx.fillStyle = dark; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc((-0.4 + i * 0.16) * u, -(h0 + 0.02 + (i % 2) * 0.06) * u, Math.max(1.2, 0.035 * u), 0, 7); ctx.fill(); } }
    else { ctx.fillStyle = dark; ell(-0.05 * u, -(h0 + 0.1) * u, 0.32 * u, 0.07 * u); ctx.fill(); }
    const hx = (len + 0.18) * u, hY = -(h0 + (hy ? 0.25 : 0.18)) * u;
    ctx.fillStyle = fur; ell(hx, hY, 0.17 * u, 0.13 * u); ctx.fill();
    ctx.beginPath(); ctx.moveTo(hx + 0.08 * u, hY - 0.02 * u); ctx.lineTo(hx + 0.32 * u, hY + 0.05 * u); ctx.lineTo(hx + 0.08 * u, hY + 0.1 * u); ctx.closePath(); ctx.fill();
    ctx.fillStyle = dark; for (const k of [0, 1]) { ctx.beginPath(); ctx.moveTo(hx - (0.1 - k * 0.08) * u, hY - 0.08 * u); ctx.lineTo(hx - (0.06 - k * 0.08) * u, hY - (hy ? 0.24 : 0.3) * u); ctx.lineTo(hx + (0.0 + k * 0.08) * u, hY - 0.08 * u); ctx.fill(); }
    ctx.fillStyle = '#1a1208'; ctx.beginPath(); ctx.arc(hx + 0.05 * u, hY - 0.02 * u, Math.max(1, 0.025 * u), 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(hx + 0.32 * u, hY + 0.05 * u, Math.max(1, 0.025 * u), 0, 7); ctx.fill();
    if (o.egg) { ctx.fillStyle = o.egg === 'own' ? '#f1d9a6' : '#f6f2ea'; ell(hx + 0.3 * u, hY + 0.14 * u, 0.1 * u, 0.13 * u, 0.4); ctx.fill(); }
    if (o.dizzy) text('💫', hx, hY - 0.4 * u, { size: Math.max(12, 0.3 * u), outline: null });
    ctx.restore();
  }
  function egg(x, y, r, own, o = {}) {
    ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
    ctx.fillStyle = 'rgba(60,40,20,.28)'; ell(0, r * 1.15, r * 0.95, r * 0.28); ctx.fill();
    const g = ctx.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.1, 0, 0, r * 1.3);
    if (own) { g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#e8c98a'); } else { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d9d6cf'); }
    ctx.fillStyle = g; ell(0, 0, r * 0.88, r * 1.1); ctx.fill();
    if (own) { ctx.fillStyle = '#b8874a'; for (const [dx, dy, rr] of [[-0.3, -0.2, 0.09], [0.25, 0.1, 0.11], [-0.05, 0.45, 0.08], [0.35, -0.45, 0.07], [-0.4, 0.3, 0.06]]) { ctx.beginPath(); ctx.arc(dx * r, dy * r, rr * r, 0, 7); ctx.fill(); } }
    if (o.ring) { ctx.strokeStyle = o.ring; ctx.lineWidth = 3; ell(0, 0, r * 1.15, r * 1.35); ctx.stroke(); }
    ctx.restore();
  }

  // ---------- 鏡頭（跑步：公尺 → 像素） ----------
  const cam = { x: 0, k: 30, ready: false };
  const lvNow = () => M.level(cg.lv);
  const grazing = () => !cg.s.nest && cg.s.phase === 'graze';
  const groundY = () => ch * (narrow ? 0.68 : 0.72);
  const anchorX = () => cw * (narrow ? 0.66 : 0.62);
  const SX = (wx) => anchorX() + (wx - cam.x) * cam.k;
  function moveCam(dt, snap = false) {
    const s = cg.s; if (s.nest) return;
    const Wm = narrow ? 12 : 17, k = cw / Wm;
    const tx = s.x + s.v * 0.09; // 往前看一點：跑快時鴕鳥不會被甩到畫面邊邊
    const a = snap || !cam.ready ? 1 : 1 - Math.exp(-dt * 8);
    cam.x = lerp(cam.x, tx, a); cam.k = lerp(cam.k, k, snap || !cam.ready ? 1 : 1 - Math.exp(-dt * 4)); cam.ready = true;
  }

  // ---------- 玩法一：草原快跑 ----------
  function resetGame() {
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', endT: 0, stars: 0, newBest: false, acc: 0, demo: false, auto: false, flash: 0, result: null, slow: 1, comboSaid: false, zoom: 1 });
    cg.q = { step: null, wing: false, spot: false, tap: null, ready: false, kick: null };
    parts.length = 0; windSound(false); cam.ready = false;
    document.querySelectorAll('.pm.down, .cta.down').forEach((b) => b.classList.remove('down'));
  }
  function selectLevel(i) {
    if (i > unlockedLevel()) return;
    if (cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetGame(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startGame(mode) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetGame();
    cg.auto = mode === 'auto'; cg.demo = mode === 'demo';
    cg.stage = 'play'; cg.showRec = null; cg.fresh = null;
    tone('sine', 400, 800, 0.25, 0.08); renderPanel(); scrollToGame();
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame(); }
  function demo() { if (cg.stage === 'play') return; cg.tries++; resetGame(); startGame('demo'); }
  function finish() {
    const s = cg.s; cg.endT = 0; cg.result = s.res === 'done' ? 'done' : s.why;
    $('#float')?.replaceChildren();
    document.querySelectorAll('.pm.down, .cta.down').forEach((b) => b.classList.remove('down'));
    windSound(false);
    if (s.res === 'done') {
      cg.stage = 'top'; cg.stars = M.stars(s);
      confetti(cw / 2, ch * 0.45); fanfare(); cg.flash = 0.5;
      const Lv = lvNow();
      floatText(Lv.nest ? T('🥚 守住了！', '🥚 Nest saved!') : Lv.id === 'record' ? T(`🏆 最快時速 ${Math.round(M.kmh(s.vmax))} 公里！`, `🏆 Top speed ${Math.round(M.kmh(s.vmax))} km/h!`) : T('🐦 回到鴕鳥群了！', '🐦 Back with the flock!'), cw / 2, ch * 0.3, true);
      if (cg.auto) autoUnlocked.add(cg.lv + 1);
      if (!cg.demo) {
        cg.newBest = cg.stars > (best[cg.lv] || 0);
        if (cg.newBest && !cg.auto) { best[cg.lv] = cg.stars; save('kidsci-stridel-stars', best); }
        if (!cg.auto) unlock(['run', 'wing', 'eyes', 'nest', 'record'][cg.lv]);
      }
    } else {
      cg.stage = 'fail'; sadTrombone(); shake = 0.45;
      floatText(L(FAIL_BIG[s.why === 'egg' ? 'egg' : 'caught']), cw / 2, ch * 0.42, true);
      if (!cg.demo && !cg.auto) unlock('oops');
    }
    renderPanel();
  }
  /** 玩家的輸入：按鈕、鍵盤、點畫面都先放進 cg.q，下一小步再交給規則。 */
  function press(kind, val) {
    ac();
    if (tab !== 'game') return;
    if (cg.stage === 'ready') { startGame(); if (kind !== 'tap') return; }
    if (cg.stage !== 'play' || cg.demo || cg.auto) return;
    const s = cg.s;
    if (s.nest) {
      if (kind === 'kick' && s.phase === 'guard') cg.q.kick = val;
      else if (kind === 'act' && s.phase === 'arrange') cg.q.ready = true;
      else if (kind === 'tap' && s.phase === 'arrange') cg.q.tap = val;
      return;
    }
    if (kind === 'step') { if (s.phase !== 'graze') cg.q.step = val; }
    else if (kind === 'act') { if (s.phase === 'graze') cg.q.spot = true; else cg.q.wing = true; }
    else if (kind === 'spot') cg.q.spot = true;
  }
  function takeInput() { const q = cg.q; cg.q = { step: null, wing: false, spot: false, tap: null, ready: false, kick: null }; return q; }
  function stepGame(dt) {
    stepParts(dt);
    cg.flash = Math.max(0, cg.flash - dt);
    if (cg.stage !== 'play') { if (cg.stage !== 'ready') cg.endT += dt; return; }
    const auto = cg.demo || cg.auto, s0 = cg.s, Lv = lvNow();
    // 獅子要撲的時候畫面加框提醒（不放慢時間：放慢的話小朋友照原本的節奏踩會變成「太快」而跌倒）
    const slowNow = !s0.nest && s0.lion && (s0.lion.mode === 'leap' || s0.lion.mode === 'crouch');
    cg.slow = lerp(cg.slow, slowNow ? 0.45 : 1, 1 - Math.exp(-dt * 12));
    cg.acc += dt;
    let n = 0, first = true;
    while (cg.acc >= M.DT && cg.stage === 'play' && n++ < 600) {
      cg.acc -= M.DT;
      const inp = auto ? M.autopilot(cg.s) : first ? takeInput() : {};
      first = false;
      M.step(cg.s, inp, M.DT);
      handleEvents(cg.s);
      if (cg.s.res) { finish(); break; }
    }
    if (cg.stage !== 'play') return;
    const s = cg.s;
    windSound(!s.nest && s.phase === 'run', s.v || 0);
    if (!s.nest && s.phase === 'run' && s.v > 3 && Math.random() < dt * s.v * 0.6) puff(SX(s.x) - rnd(10, 30), groundY() - rnd(0, 6), -rnd(20, 60), -rnd(5, 25), 'dust', rnd(3, 6), 0.7, M.sandAt(Lv, s.x) ? '#f3e2b4' : '#d8bf8a');
    updatePlay();
  }
  function handleEvents(s) {
    if (!s.ev.length) return;
    const Lv = lvNow();
    if (s.nest) {
      for (const e of s.ev) {
        const fx = cw / 2;
        if (e === 'tap:swap') { pop(700, 0.1); }
        else if (e === 'tap:allset') { ding(); floatText(T('👍 你的蛋都在中間了！', '👍 All your eggs are in the middle!'), fx, ch * 0.3); }
        else if (e === 'tap:notmine') { tone('square', 260, 180, 0.15, 0.05); floatText(T('那是別人的蛋', 'That’s another hen’s egg'), fx, ch * 0.3); }
        else if (e === 'tap:already') { tick(); }
        else if (e === 'guard') { roar(); floatText(T('🐺 有誰來偷蛋了！', '🐺 Egg thieves coming!'), fx, ch * 0.3, true); }
        else if (e === 'jackal' || e === 'hyena') tick();
        else if (e === 'growl') { tone('sawtooth', 160, 120, 0.4, 0.06); }
        else if (e === 'kick' || e === 'perfect') {
          kickS(); yelp(); buzz(40); shake = 0.25;
          const side = s.kick?.side === 'L' ? -1 : 1, px = cw / 2 + side * M.KMID * nestK(), py = groundY() - 0.5 * nestK();
          for (let i = 0; i < 12; i++) puff(px, py, rnd(-120, 120), rnd(-160, 0), 'dust', rnd(3, 6), 0.6);
          puff(px, py, 0, 0, 'ring', 40, 0.5, e === 'perfect' ? '#ffd56a' : '#fff');
          floatText(e === 'perfect' ? T('💥 完美一踢！', '💥 Perfect kick!') : T('🦵 踢中了！', '🦵 Got it!'), px, py - 60);
        }
        else if (e === 'whiff') { hiss(800, 300, 0.2, 0.06); floatText(T('踢空了…', 'Missed…'), cw / 2, ch * 0.3); }
        else if (e === 'grab') { crunch(); floatText(T('外圈的蛋被叼走了', 'An edge egg was taken'), cw / 2, ch * 0.3); }
        else if (e === 'grabown') { crunch(); }
      }
      return;
    }
    const px = SX(s.x), gy = groundY();
    for (const e of s.ev) {
      if (e === 'step') { thump(s.last === 'L'); if (s.combo >= M.CMAX && !cg.comboSaid) { cg.comboSaid = true; floatText(T('🔥 好節奏！步子越跨越大', '🔥 Great rhythm! Longer strides'), px - 40, ch * 0.3); } if (s.combo < 2) cg.comboSaid = false; for (let i = 0; i < 3; i++) puff(px + 10, gy, rnd(-40, 10), -rnd(10, 40), 'dust', 3, 0.5); }
      else if (e === 'sand') { squish(); }
      else if (e === 'fast') { tone('square', 500, 300, 0.06, 0.04); floatText(T('腳打結！太快了', 'Tangled feet! Too fast'), px, ch * 0.32); }
      else if (e === 'same') { tone('square', 300, 200, 0.1, 0.05); floatText(T('同一隻腳？要左右輪流！', 'Same foot? Take turns!'), px, ch * 0.32); }
      else if (e === 'fall') { thump(0); tone('sawtooth', 300, 80, 0.4, 0.08); shake = 0.5; buzz([60, 40, 90]); floatText(T('🤕 跌倒了！', '🤕 Tumble!'), px, ch * 0.3, true); for (let i = 0; i < 16; i++) puff(px, gy - 10, rnd(-100, 100), rnd(-100, 0), 'dust', rnd(4, 8), 0.9); }
      else if (e === 'up') { tick(); }
      else if (e === 'tired') { tone('sine', 300, 200, 0.4, 0.06); floatText(T('😮‍💨 喘不過氣，步子變小了', '😮‍💨 Out of breath: shorter strides'), px, ch * 0.32); }
      else if (e === 'rested') { tick(); floatText(T('🫁 喘過氣了！', '🫁 Got your breath back!'), px, ch * 0.32); }
      else if (e === 'wing') { whoosh(); buzz(30); for (let i = 0; i < 8; i++) puff(px, gy - 60, rnd(-200, -60), rnd(-60, 60), 'spark', 2.5, 0.4, '#fff'); }
      else if (e === 'spot') { roar(); cg.flash = 0.25; floatText(T('👀 發現獅子了！快跑！', '👀 Lion spotted! Run!'), cw / 2, ch * 0.28, true); }
      else if (e === 'false') { tone('square', 260, 200, 0.12, 0.04); floatText(T('那裡沒有獅子…', 'No lion there…'), cw / 2, ch * 0.32); }
      else if (e === 'ambush') { roar(); shake = 0.4; floatText(T('😱 獅子衝出來了！', '😱 The lion charges!'), cw / 2, ch * 0.28, true); }
      else if (e === 'roar') { roar(); }
      else if (e === 'crouch') { tone('sawtooth', 140, 90, 0.35, 0.07); }
      else if (e === 'leap') { roar(); }
      else if (e === 'miss') { cg.flash = 0.2; tone('triangle', 600, 1200, 0.2, 0.1); buzz([30, 20, 30]); floatText(T('🪽 閃過了！獅子撲空', '🪽 Dodged! The lion missed'), cw / 2, ch * 0.28, true); for (let i = 0; i < 14; i++) puff(SX(s.lion.x), gy - 10, rnd(-80, 80), rnd(-120, 0), 'dust', rnd(4, 8), 0.9); }
      else if (e === 'short') { tick(); }
      else if (e === 'liontired') { floatText(T('🦁 獅子跑累了', '🦁 The lion is tiring'), cw * 0.3, ch * 0.34); }
      else if (e === 'giveup') { ding(); floatText(T('🦁 獅子放棄了！', '🦁 The lion gave up!'), cw * 0.35, ch * 0.34); }
      else if (e === 'caught') { roar(); }
      void Lv;
    }
  }

  // ---------- 畫「草原快跑」 ----------
  function drawSavanna(Lv) {
    const gy = groundY(), hz = ch * 0.5;
    const sky = ctx.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, '#5fb3dc'); sky.addColorStop(1, '#f7dca2');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, cw, hz + 2);
    ctx.fillStyle = '#fff4c9'; ctx.beginPath(); ctx.arc(cw * 0.82, hz * 0.32, Math.min(cw, ch) * 0.06, 0, 7); ctx.fill();
    // 遠山（視差）
    const off1 = (cam.x * cam.k * 0.08) % 400;
    ctx.fillStyle = '#c7a873';
    ctx.beginPath(); ctx.moveTo(0, hz + 2);
    for (let x = -400; x <= cw + 400; x += 40) { const wx = x + off1; ctx.lineTo(x - off1 + 0, hz - 18 - 14 * Math.sin(wx * 0.011) - 10 * Math.sin(wx * 0.027)); }
    ctx.lineTo(cw, hz + 2); ctx.closePath(); ctx.fill();
    // 地面
    const gr = ctx.createLinearGradient(0, hz, 0, ch);
    gr.addColorStop(0, '#d8b46f'); gr.addColorStop(1, '#b88d4a');
    ctx.fillStyle = gr; ctx.fillRect(0, hz, cw, ch - hz);
    // 合歡樹（視差 0.35）
    const par = 0.35, step = 46;
    const i0 = Math.floor((cam.x * par - 40) / step), i1 = i0 + Math.ceil(cw / cam.k / par / step * 1.2) + 4;
    for (let i = i0; i <= i1; i++) {
      const wx = i * step + ((i * 37) % 17), sx = anchorX() + (wx - cam.x * par) * cam.k * 0.5;
      if (sx < -80 || sx > cw + 80) continue;
      const ty = hz + (gy - hz) * 0.25, s = cam.k * 0.5;
      ctx.strokeStyle = '#5a4630'; ctx.lineWidth = Math.max(2, s * 0.25); ctx.beginPath(); ctx.moveTo(sx, ty); ctx.lineTo(sx, ty - s * 3.2); ctx.stroke();
      ctx.fillStyle = '#5f7334'; ell(sx, ty - s * 3.4, s * 2.4, s * 0.55); ctx.fill(); ctx.fillStyle = '#6f8540'; ell(sx - s * 0.6, ty - s * 3.6, s * 1.4, s * 0.4); ctx.fill();
    }
    // 跑道上的沙地
    for (const [a, b] of Lv.sand || []) {
      const x0 = SX(a), x1 = SX(b); if (x1 < -10 || x0 > cw + 10) continue;
      ctx.fillStyle = '#f0dba6'; ctx.fillRect(x0, gy - 6, x1 - x0, ch - gy + 6);
      ctx.strokeStyle = 'rgba(190,150,90,.5)'; ctx.lineWidth = 2;
      for (let y = gy + 6; y < ch; y += 10) { ctx.beginPath(); for (let x = x0; x <= x1; x += 12) ctx.lineTo(x, y + Math.sin((x + cam.x * cam.k) * 0.08 + y) * 2); ctx.stroke(); }
      chip(T('⚠️ 鬆軟的沙地', '⚠️ Soft sand'), clamp(x0 + 6, 6, cw - 140), gy + 10, { size: narrow ? 11 : 12, color: '#5a3a10', bg: 'rgba(255,240,200,.9)' });
    }
    ctx.fillStyle = 'rgba(80,55,20,.18)'; ctx.fillRect(0, gy, cw, 3);
    // 距離標記
    for (let m = 50; m < (Lv.dist || 0); m += 50) { const x = SX(m); if (x < -20 || x > cw + 20) continue; ctx.fillStyle = '#7a5a30'; ctx.fillRect(x - 2, gy - 22, 4, 24); chip(`${m} m`, x, gy - 40, { align: 'center', size: 11, bg: 'rgba(60,40,15,.7)' }); }
    // 草叢（近景）
    const gstep = 1.7, g0 = Math.floor((cam.x - cw / cam.k) / gstep), g1 = g0 + Math.ceil(cw / cam.k / gstep * 1.6) + 4;
    ctx.strokeStyle = '#9a7a3c'; ctx.lineWidth = 2;
    for (let i = g0; i <= g1; i++) { const wx = i * gstep, x = SX(wx); if (x < -10 || x > cw + 10 || M.sandAt(Lv, wx)) continue; const h = (6 + ((i * 7) % 5) * 2) * (cam.k / 30); ctx.beginPath(); ctx.moveTo(x, gy + 4); ctx.lineTo(x - 3, gy + 4 - h); ctx.moveTo(x, gy + 4); ctx.lineTo(x + 3, gy + 4 - h * 0.8); ctx.stroke(); }
  }
  function drawFinish(Lv) {
    const x = SX(Lv.dist), gy = groundY(), u = cam.k;
    if (x > cw + 200 || x < -200) return;
    ctx.fillStyle = '#6b4a22'; ctx.fillRect(x - 2, gy - 3.2 * u, 4, 3.2 * u);
    ctx.fillStyle = '#ff5a3d'; ctx.beginPath(); ctx.moveTo(x + 2, gy - 3.2 * u); ctx.lineTo(x + 1.2 * u, gy - 2.9 * u); ctx.lineTo(x + 2, gy - 2.6 * u); ctx.fill();
    for (let i = 0; i < 3; i++) ostrich(x + (1.6 + i * 1.6) * u, gy - (i % 2) * 0.15 * u, u * 0.85, { fur: i === 1 ? 'female' : 'male', feet: { L: [0.15, 0], R: [-0.15, 0] }, neck: i === 2 ? 'down' : 'up' });
    chip(T('🐦 鴕鳥群＝安全', '🐦 Flock = safe'), x, gy - 3.9 * u, { align: 'center', size: narrow ? 11 : 13, bg: 'rgba(30,90,40,.85)' });
  }
  function drawPrints(s) {
    const gy = groundY(), u = cam.k;
    const pr = s.prints;
    for (let i = 0; i < pr.length; i++) {
      const p = pr[i], x = SX(p.x); if (x < -20 || x > cw + 20) continue;
      ctx.fillStyle = p.sand ? 'rgba(150,110,60,.55)' : 'rgba(100,70,30,.45)';
      ell(x + 0.1 * u, gy + 3 + (p.f === 'L' ? 4 : -1), 0.12 * u, 0.04 * u); ctx.fill();
      ell(x + 0.07 * u, gy + 3 + (p.f === 'L' ? 8 : 3), 0.07 * u, 0.03 * u); ctx.fill();
    }
    // 最後兩步的步幅
    if (pr.length >= 2 && s.phase === 'run') {
      const a = pr[pr.length - 2], b = pr[pr.length - 1], xa = SX(a.x), xb = SX(b.x), y = gy + (narrow ? 16 : 22);
      if (xb - xa > 18) {
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.moveTo(xa, y - 5); ctx.lineTo(xa, y + 5); ctx.moveTo(xb, y - 5); ctx.lineTo(xb, y + 5); ctx.stroke();
        text(`${(b.x - a.x).toFixed(1)} m`, (xa + xb) / 2, y + (narrow ? 11 : 13), { size: narrow ? 11 : 13, color: '#fff' });
      }
    }
  }
  /** 鴕鳥兩隻腳現在在哪裡（相對髖關節，公尺）。 */
  function feetOf(s) {
    if (s.phase === 'graze' || s.last === null) return { L: [0.22, 0], R: [-0.22, 0] };
    const since = s.t - s.lastT, other = s.last === 'L' ? 'R' : 'L', out = {};
    let rx = s.plant[s.last] - s.x, ry = 0;
    if (rx < -0.95) { ry = Math.min(0.45, (-0.95 - rx) * 0.6); rx = -0.95 - Math.min(0.15, (-0.95 - rx) * 0.2); }
    out[s.last] = [rx, ry];
    const p = clamp(since / M.TSW, 0, 1), still = s.v < 0.6 && since > 0.6;
    out[other] = still ? [-0.22, 0] : [lerp(-1.0, 0.75, M.ease(p)), Math.sin(Math.PI * p) * 0.5];
    if (still) out[s.last] = [0.22, 0];
    return out;
  }
  function drawOstrichRun(s) {
    const gy = groundY(), u = cam.k, x = SX(s.x);
    const lane = s.swerve > 0 ? Math.sin(Math.PI * (1 - s.swerve / M.SWERVE_T)) * 0.5 * u : 0;
    ctx.fillStyle = 'rgba(60,40,15,.3)'; ell(x, gy + 2 + lane, 0.8 * u, 0.12 * u); ctx.fill();
    if (s.fallT > 0) { ostrich(x, gy + lane, u, { rot: Math.min(1.4, (M.FALL_T - s.fallT) * 6), feet: { L: [0.6, 0.6], R: [0.9, 0.3] }, neck: 'run', dizzy: true }); return; }
    const lean = clamp(s.v / 20, 0, 1), bob = s.v > 2 ? Math.abs(Math.sin(Math.PI * clamp((s.t - s.lastT) / Math.max(0.15, s.lastD), 0, 1))) * 0.08 : 0;
    const wing = s.swerve > 0 ? Math.sin(Math.PI * (1 - s.swerve / M.SWERVE_T)) : 0;
    ostrich(x, gy + lane, u, { feet: feetOf(s), lean, bob, wing, neck: s.phase === 'graze' ? (Math.sin(cg.s.t * 0.9) > -0.3 ? 'down' : 'up') : 'run', rot: wing * -0.15 });
    if (s.tired && s.phase === 'run') text('💦', x - 0.4 * u, gy - 2.6 * u, { size: Math.max(14, 0.4 * u), outline: null });
    // 速度線
    if (s.v > 12 && !reduce) { ctx.strokeStyle = `rgba(255,255,255,${(s.v - 12) / 25})`; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { const yy = gy - (0.6 + i * 0.45) * u, o = ((time * 600 + i * 90) % 140); ctx.beginPath(); ctx.moveTo(x - 1 * u - o, yy); ctx.lineTo(x - 1 * u - o - 30, yy); ctx.stroke(); } }
  }
  function drawLion(s, Lv) {
    const L0 = s.lion, gy = groundY(), u = cam.k;
    if (s.phase === 'graze') {
      // 躲在草叢裡：越遠越小、越靠近地平線
      const gap = -L0.x, far = clamp(gap / 60, 0, 1), hz = ch * 0.5;
      const x = anchorX() - (narrow ? cw * 0.58 : cw * 0.55) * far - 1.6 * u * (1 - far), y = lerp(gy, hz + (gy - hz) * 0.35, far), uu = u * lerp(1, 0.38, far);
      const pk = M.peeking(Lv, s.t), pe = pk ? Math.min(1, ((s.t - Lv.hide.first) % Lv.hide.period) / 0.15) : 0;
      lion(x, y, uu, { low: 1, peek: pe, run: false });
      // 草叢擋在前面
      for (let i = -8; i <= 8; i++) {
        const gx = x + i * uu * 0.35, h = uu * (0.95 + 0.12 * Math.sin(i * 1.7 + time * 2));
        ctx.strokeStyle = i % 2 ? '#b89a50' : '#a5873f'; ctx.lineWidth = Math.max(2, uu * 0.09); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(gx, y + 2); ctx.quadraticCurveTo(gx + Math.sin(time * 1.5 + i) * uu * 0.1, y - h * 0.6, gx + Math.sin(time * 1.5 + i) * uu * 0.22, y - h); ctx.stroke();
      }
      cg.lionHit = { x: x + 0.8 * uu, y: y - 0.8 * uu, r: Math.max(34, uu * 1.4) };
      if (pk && (cg.demo || cg.auto || cg.tries <= 2 || cg.lv === 2)) { ctx.strokeStyle = 'rgba(255,90,61,.9)'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(x + 0.9 * uu, y - 0.9 * uu, uu * 0.9 + 6 * Math.sin(time * 10), 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      // 眼睛高高的：視線越過草叢
      const ex = SX(s.x) + 0.6 * u, ey = gy - 2.4 * u;
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.setLineDash([4, 7]); ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(x + 0.9 * uu, y - 1.0 * uu); ctx.stroke(); ctx.setLineDash([]);
      return;
    }
    cg.lionHit = null;
    const x = SX(L0.x);
    if (x < -2 * u) { // 在畫面外：左邊的箭頭
      const gap = s.x - L0.x;
      chip(`◀ 🦁 ${Math.round(gap)} m`, 8, gy - 1.4 * u - 14, { size: narrow ? 12 : 14, bg: gap < 15 ? 'rgba(200,40,20,.88)' : 'rgba(60,30,10,.8)' });
      return;
    }
    ctx.fillStyle = 'rgba(60,40,15,.3)'; ell(x, gy + 2, 1.1 * u, 0.13 * u); ctx.fill();
    const ph = L0.x * 1.6;
    if (L0.mode === 'crouch') { lion(x, gy, u, { low: 0.8, run: false, mouth: true }); text('❗', x + 1.0 * u, gy - 1.9 * u, { size: Math.max(20, 0.8 * u), outline: null }); }
    else if (L0.mode === 'leap') { const k = clamp(L0.t / M.LEAP_T, 0, 1); lion(x, gy - Math.sin(Math.PI * k) * 1.5 * u, u, { stretch: 1, mouth: true, rot: -0.25 + k * 0.4 }); }
    else if (L0.mode === 'tumble') lion(x, gy, u, { rot: Math.min(Math.PI, L0.t * 5), dizzy: true });
    else if (L0.mode === 'gone') lion(x, gy, u, { run: L0.v > 1, phase: ph, flip: true });
    else lion(x, gy, u, { run: L0.mode === 'chase' && L0.v > 0.5, phase: ph, mouth: s.x - L0.x < 9 });
    if (L0.mode === 'chase' || L0.mode === 'wait') { const gap = s.x - L0.x; chip(`🦁 ${Math.max(0, Math.round(gap))} m`, x + 0.3 * u, gy - 2.3 * u, { align: 'center', size: narrow ? 11 : 13, bg: gap < 8 ? 'rgba(200,40,20,.88)' : 'rgba(60,30,10,.75)' }); }
  }
  function drawRunHud(Lv, s) {
    const x = 10, y = 10, bw = narrow ? 168 : 230;
    // 速度表：0～75 km/h，50＝長跑、70＝衝刺
    ctx.fillStyle = 'rgba(20,14,6,.78)'; rrect(x, y, bw, narrow ? 50 : 56, 14); ctx.fill();
    const kv = M.kmh(s.v || 0);
    text(`🚀 ${Math.round(kv)} km/h`, x + 10, y + (narrow ? 13 : 15), { size: narrow ? 14 : 17, align: 'left', color: kv >= 69.5 ? '#ffd56a' : '#fff', outline: null });
    const bx = x + 10, by = y + (narrow ? 26 : 30), bwi = bw - 20, zx = (k) => bx + bwi * clamp(k / 75, 0, 1);
    ctx.fillStyle = '#3a2c18'; rrect(bx, by, bwi, 9, 4.5); ctx.fill();
    ctx.fillStyle = kv >= 50 ? '#ff9a3d' : '#7cd67a'; rrect(bx, by, Math.max(4, zx(kv) - bx), 9, 4.5); ctx.fill();
    for (const [k, lab] of [[50, T('長跑', 'cruise')], [70, T('衝刺', 'sprint')]]) { ctx.fillStyle = '#fff'; ctx.fillRect(zx(k) - 1, by - 3, 2, 15); text(`${k}`, zx(k), by + (narrow ? 17 : 19), { size: 10, outline: null, color: '#f6e7c8' }); void lab; }
    // 體力
    const sy = y + (narrow ? 56 : 62);
    ctx.fillStyle = 'rgba(20,14,6,.78)'; rrect(x, sy, bw, 22, 11); ctx.fill();
    text('🫁', x + 12, sy + 11.5, { size: 12, outline: null });
    ctx.fillStyle = '#3a2c18'; rrect(x + 24, sy + 7, bw - 34, 8, 4); ctx.fill();
    ctx.fillStyle = s.tired ? '#ff6a4a' : s.stam < 0.3 ? '#ffd34d' : '#7fd6e0'; rrect(x + 24, sy + 7, Math.max(3, (bw - 34) * s.stam), 8, 4); ctx.fill();
    // 右上：距離、獅子
    const rx = cw - 60;
    if (s.phase === 'run') chip(`🏁 ${Math.min(Lv.dist, Math.round(s.x))}/${Lv.dist} m`, rx, y + 2, { align: 'right', size: narrow ? 12 : 14 });
    else chip(T('🌾 吃草中…', '🌾 Grazing…'), rx, y + 2, { align: 'right', size: narrow ? 12 : 14 });
    // 速度 = 步幅 × 步頻
    if (s.phase === 'run') {
      const str = s.last === null || s.steps < 2 ? T('👣 步幅 × 步頻 ＝ 速度', '👣 stride × steps/s = speed') : `👣 ${s.stride.toFixed(1)} m × ${s.freq.toFixed(1)} ${T('步/秒', '/s')} = ${(s.stride * s.freq).toFixed(1)} m/s`;
      chip(str, x, sy + 28, { align: 'left', size: narrow ? 11.5 : 14, color: '#fff3d6', bg: 'rgba(90,50,10,.78)' });
    }
  }
  /** 節奏條：前腳擺到哪裡了。綠色＝現在踩最好。 */
  function drawRhythm(s) {
    if (s.phase !== 'run' || s.fallT > 0) return;
    const w = narrow ? Math.min(250, cw - 40) : 320, h = 16, x = cw / 2 - w / 2, y = ch - (narrow ? 52 : 40); // 窄畫面讓開右下角的「示意圖」小字
    const span = 1.5, X = (p) => x + w * clamp(p / span, 0, 1);
    ctx.fillStyle = 'rgba(20,14,6,.72)'; rrect(x - 8, y - 20, w + 16, h + 28, 12); ctx.fill();
    const seg = (a, b, col) => { ctx.fillStyle = col; ctx.fillRect(X(a), y, X(b) - X(a), h); };
    seg(0, M.FAST, '#d9534f'); seg(M.FAST, M.GOOD0, '#e8b04a'); seg(M.GOOD0, M.GOOD1, '#5bd46e'); seg(M.GOOD1, M.SLOW, '#8a7a5e'); seg(M.SLOW, span, '#5a4c3a');
    const sz = narrow ? 10 : 11;
    text(T('太快', 'too fast'), (X(0) + X(M.FAST)) / 2, y - 9, { size: sz, outline: null, color: '#ffb4a8' });
    text(T('踩！', 'step!'), (X(M.GOOD0) + X(M.GOOD1)) / 2, y - 9, { size: sz + 1, outline: null, color: '#9cffad' });
    text(T('太慢', 'slow'), (X(M.SLOW) + X(span)) / 2, y - 9, { size: sz, outline: null, color: '#d8c8a8' });
    const p = s.last === null ? 0 : (s.t - s.lastT) / M.TSW;
    const mx = X(p);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(mx, y - 3); ctx.lineTo(mx - 6, y - 10); ctx.lineTo(mx + 6, y - 10); ctx.fill(); ctx.fillRect(mx - 1.5, y - 2, 3, h + 4);
    text(s.last === 'L' ? T('下一步：右腳', 'next: right') : s.last === 'R' ? T('下一步：左腳', 'next: left') : T('左右輪流', 'take turns'), cw / 2, y + h + 8, { size: narrow ? 10 : 11, outline: null, color: '#f6e7c8' });
  }
  function drawRunHint(Lv, s) {
    if (cg.stage === 'ready') return;
    if (cg.stage !== 'play') return;
    if (s.phase === 'graze') {
      const a = 0.65 + 0.35 * Math.sin(time * 5); ctx.globalAlpha = a;
      text(T('👀 獅子的耳朵冒出來時，點牠！', '👀 When the lion’s ears pop up, tap it!'), cw / 2, ch - (narrow ? 44 : 36), { size: narrow ? 13 : 17, color: '#ffd56a' });
      ctx.globalAlpha = 1;
    }
  }
  function drawRunGame() {
    screen(); const s = cg.s, Lv = lvNow();
    const shx = shake > 0 ? rnd(-6, 6) * shake : 0, shy = shake > 0 ? rnd(-6, 6) * shake : 0;
    ctx.save(); ctx.translate(shx, shy);
    drawSavanna(Lv);
    drawPrints(s);
    if (Lv.dist) drawFinish(Lv);
    const lionFront = s.lion.mode === 'leap';
    if (!lionFront) drawLion(s, Lv);
    drawOstrichRun(s);
    if (lionFront) drawLion(s, Lv);
    const gap = s.x - s.lion.x;
    if (s.phase === 'run' && gap < 8 && s.lion.mode !== 'gone' && s.lion.mode !== 'tumble') { const g = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.3, cw / 2, ch / 2, Math.max(cw, ch) * 0.7); g.addColorStop(0, 'rgba(200,20,0,0)'); g.addColorStop(1, `rgba(200,20,0,${0.35 * (1 - gap / 8)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); }
    ctx.restore();
    drawParts();
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${cg.flash * 0.7})`; ctx.fillRect(0, 0, cw, ch); }
    if (cg.slow < 0.8 && cg.stage === 'play') { ctx.strokeStyle = `rgba(255,213,106,${(1 - cg.slow) * 0.8})`; ctx.lineWidth = 8; ctx.strokeRect(4, 4, cw - 8, ch - 8); text(s.lion.mode === 'leap' ? T('🪽 現在！急轉彎！', '🪽 Now! Wing turn!') : T('❗ 獅子要撲了…', '❗ The lion is about to pounce…'), cw / 2, ch * 0.5, { size: narrow ? 18 : 24, color: s.lion.mode === 'leap' ? '#9cffad' : '#ffd56a' }); }
    drawRunHud(Lv, s); drawRhythm(s); drawRunHint(Lv, s);
    if (cg.stage === 'ready') readyOverlay(Lv);
  }
  function readyOverlay(Lv) {
    ctx.fillStyle = 'rgba(20,14,6,.38)'; ctx.fillRect(0, 0, cw, ch);
    text(L(LEVEL_TEXT[Lv.id].name), cw / 2, ch * 0.34, { size: narrow ? 20 : 30, color: '#fff3d6' });
    text(T('按「出發」或點畫面開始', 'Press Go or tap the screen'), cw / 2, ch * 0.34 + (narrow ? 28 : 38), { size: narrow ? 13 : 16, color: '#ffe9c0' });
    if (!Lv.nest) text(T('⬅ 左腳　右腳 ➡　輪流按', '⬅ Left foot · right foot ➡ in turn'), cw / 2, ch * 0.34 + (narrow ? 52 : 70), { size: narrow ? 13 : 17, color: '#ffd56a' });
  }

  // ---------- 畫「守護一窩蛋」 ----------
  const nestK = () => cw / (cg.s.phase === 'arrange' ? (narrow ? 6 : 7.8) : (narrow ? 11.5 : 18));
  const CENTER_SLOTS = [[-0.42, 0.06], [0, 0.12], [0.42, 0.06], [-0.22, -0.16], [0.22, -0.16]];
  const OUTER_SLOTS = Array.from({ length: M.N_OUTER }, (_, i) => { const a = Math.PI * (0.08 + i * (1.84 / (M.N_OUTER - 1))); return [Math.cos(a) * 1.15, Math.sin(a) * 0.42 * (i % 2 ? 0.8 : 1)]; });
  function eggPos(e, k, cx, gy) {
    const [dx, dy] = e.ring === 'c' ? CENTER_SLOTS[e.slot] : OUTER_SLOTS[e.slot];
    return [cx + dx * k, gy + dy * k * 0.9 - 0.12 * k];
  }
  function drawNestGame() {
    screen(); const s = cg.s;
    const kt = nestK(); cg.zoom = lerp(cg.zoom || kt, kt, 0.08); const k = cg.zoom;
    const gy = ch * (s.phase === 'arrange' ? 0.64 : 0.74), cx = cw / 2;
    const shx = shake > 0 ? rnd(-6, 6) * shake : 0, shy = shake > 0 ? rnd(-6, 6) * shake : 0;
    ctx.save(); ctx.translate(shx, shy);
    const hz = gy - k * 2.6;
    const sky = ctx.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, s.phase === 'guard' ? '#f2a35e' : '#6cb8de'); sky.addColorStop(1, '#f7dca2');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, cw, Math.max(0, hz) + 2);
    const gr = ctx.createLinearGradient(0, hz, 0, ch); gr.addColorStop(0, '#d8b46f'); gr.addColorStop(1, '#b88d4a'); ctx.fillStyle = gr; ctx.fillRect(0, hz, cw, ch - hz);
    // 踢的範圍（橘色）
    if (s.phase === 'guard') {
      for (const side of [-1, 1]) {
        const a = cx + side * M.KMIN * k, b = cx + side * M.KMAX * k, pa = cx + side * (M.KMID - M.KPERF) * k, pb = cx + side * (M.KMID + M.KPERF) * k;
        const hot = s.foes.some((f) => (f.side === 'L' ? -1 : 1) === side && (f.mode === 'walk' || f.mode === 'feint') && f.d >= M.KMIN && f.d <= M.KMAX);
        ctx.fillStyle = hot ? `rgba(255,138,61,${0.45 + 0.2 * Math.sin(time * 14)})` : 'rgba(255,138,61,.28)'; ctx.fillRect(Math.min(a, b), gy - 4, Math.abs(b - a), 0.5 * k);
        ctx.fillStyle = 'rgba(255,213,106,.55)'; ctx.fillRect(Math.min(pa, pb), gy - 4, Math.abs(pb - pa), 0.5 * k);
        if (hot) text(T('🦵 踢！', '🦵 Kick!'), cx + side * M.KMID * k, gy + 0.85 * k, { size: narrow ? 15 : 19, color: '#ffd56a' });
      }
    }
    // 巢（地上淺淺的坑）
    ctx.fillStyle = '#a7844a'; ell(cx, gy - 0.05 * k, 1.55 * k, 0.6 * k); ctx.fill();
    ctx.fillStyle = '#946f39'; ell(cx, gy - 0.02 * k, 1.2 * k, 0.42 * k); ctx.fill();
    if (s.phase === 'arrange') { ctx.strokeStyle = 'rgba(255,213,106,.9)'; ctx.lineWidth = 3; ctx.setLineDash([7, 6]); ell(cx, gy - 0.12 * k, 0.72 * k, 0.32 * k); ctx.stroke(); ctx.setLineDash([]); text(T('中間', 'middle'), cx, gy - 0.12 * k - 0.45 * k, { size: narrow ? 12 : 14, color: '#ffd56a' }); }
    const live = s.eggs.filter((e) => !e.gone);
    const er = (s.phase === 'arrange' ? 0.19 : 0.15) * k;
    cg.eggHits = [];
    const drawEggs = (back) => live.filter((e) => (eggPos(e, k, cx, gy)[1] < gy - 0.12 * k) === back).sort((a, b) => eggPos(a, k, cx, gy)[1] - eggPos(b, k, cx, gy)[1]).forEach((e) => {
      const [x, y] = eggPos(e, k, cx, gy);
      egg(x + Math.sin(time * 40) * e.wob * 6, y, er, e.own, { ring: s.phase === 'arrange' && (cg.demo || cg.auto || cg.tries <= 1) && e.own && e.ring === 'o' ? `rgba(255,213,106,${0.5 + 0.5 * Math.sin(time * 6)})` : null });
      cg.eggHits.push({ id: e.id, x, y, r: Math.max(22, er * 1.6) });
    });
    drawEggs(true);
    // 鴕鳥媽媽
    const face = s.kick ? s.kick.side : (s.foes.find((f) => f.mode === 'walk' || f.mode === 'feint')?.side || 'R');
    const kk = s.kick ? Math.sin(Math.PI * clamp(s.kick.t / 0.3, 0, 1)) : 0;
    const arr = s.phase === 'arrange';
    ostrich(cx + (arr ? (narrow ? 1.6 : 1.95) * k : 0), gy - 0.3 * k, k, { fur: 'female', flip: arr || face === 'L', feet: { L: [lerp(0.2, 1.1, kk), lerp(0, 0.75, kk)], R: [-0.25, 0] }, neck: s.phase === 'arrange' ? 'nest' : 'up', lean: kk * 0.5, wing: s.phase === 'guard' && s.foes.some((f) => f.mode === 'walk' && f.d < 6) ? 0.5 : 0 });
    drawEggs(false);
    // 小偷
    for (const f of s.foes) {
      const side = f.side === 'L' ? -1 : 1, x = cx + side * f.d * k, y = gy + 0.15 * k - (f.y || 0) * k;
      canid(x, y, k, { kind: f.kind, flip: (f.mode === 'flee' || f.mode === 'kicked') ? side < 0 : side > 0, run: f.mode === 'walk' || f.mode === 'flee', phase: time * 14, rot: f.mode === 'kicked' ? f.t * 9 * -side : 0, egg: f.egg, dizzy: f.mode === 'kicked' });
      if (f.mode === 'feint') text('❗', x, y - 1.3 * k, { size: narrow ? 18 : 24, outline: null });
      if (x < 0 && (f.mode === 'walk' || f.mode === 'feint')) chip(`◀ ${f.kind === 'hyena' ? '🐾' : '🐺'} ${f.d.toFixed(0)} m`, 8, gy - 1.6 * k, { size: narrow ? 12 : 13, bg: 'rgba(200,80,20,.85)' });
      if (x > cw && (f.mode === 'walk' || f.mode === 'feint')) chip(`${f.kind === 'hyena' ? '🐾' : '🐺'} ${f.d.toFixed(0)} m ▶`, cw - 8, gy - 1.6 * k, { align: 'right', size: narrow ? 12 : 13, bg: 'rgba(200,80,20,.85)' });
    }
    ctx.restore();
    drawParts();
    if (cg.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${cg.flash * 0.7})`; ctx.fillRect(0, 0, cw, ch); }
    // 上面的資訊
    const own = s.eggs.filter((e) => e.own && !e.gone).length, all = s.eggs.filter((e) => !e.gone).length;
    chip(`🥚 ${T('你的蛋', 'Yours')} ${own}/4 · ${T('全部', 'All')} ${all}/12`, 10, 12, { size: narrow ? 12 : 14 });
    if (s.phase === 'arrange') {
      chip(`⏱ ${Math.max(0, Math.ceil(M.ARRANGE_T - s.t))} ${T('秒', 's')}`, cw - 60, 12, { align: 'right', size: narrow ? 12 : 14 });
      // 樣本：你的蛋 vs 別人的蛋
      const y0 = narrow ? 48 : 52, sr = narrow ? 10 : 12;
      ctx.fillStyle = 'rgba(20,14,6,.72)'; rrect(10, y0, narrow ? 196 : 250, sr * 2 + 16, 12); ctx.fill();
      egg(10 + sr + 10, y0 + sr + 8, sr, true); text(T('你的', 'yours'), 10 + sr * 2 + 16, y0 + sr + 8, { size: narrow ? 12 : 13, align: 'left', outline: null, color: '#ffe3a6' });
      const x2 = 10 + (narrow ? 100 : 128);
      egg(x2, y0 + sr + 8, sr, false); text(T('別人的', 'others'), x2 + sr + 6, y0 + sr + 8, { size: narrow ? 12 : 13, align: 'left', outline: null, color: '#e8eef2' });
      if (cg.stage === 'play') { const a = 0.65 + 0.35 * Math.sin(time * 5); ctx.globalAlpha = a; text(T('點外圈「你的蛋」，把它換到中間', 'Tap your eggs on the edge to swap them into the middle'), cw / 2, ch - (narrow ? 42 : 30), { size: narrow ? 12.5 : 16, color: '#ffd56a' }); ctx.globalAlpha = 1; }
    } else {
      chip(`🌞 ${Math.max(0, Math.ceil(M.GUARD_T - s.gt))} ${T('秒', 's')}`, cw - 60, 12, { align: 'right', size: narrow ? 12 : 14 });
      if (cg.stage === 'play') text(T('⬅ 左踢　右踢 ➡　等牠走進橘色區', '⬅ Kick left · kick right ➡ when it enters the orange'), cw / 2, ch - (narrow ? 40 : 22), { size: narrow ? 12 : 15, color: '#ffd56a' });
    }
    if (cg.stage === 'ready') readyOverlay(lvNow());
  }

  // ---------- 玩法二：鴕鳥研究站（畫面用 1000×640 的座標） ----------
  const VIEW = { w: 1000, h: 640 }; let vs = 1, vx = 0, vy = 0;
  function fitView() { VIEW.w = cw < 560 ? 620 : 1000; vs = Math.min(cw / VIEW.w, ch / VIEW.h); vx = (cw - VIEW.w * vs) / 2; vy = (ch - VIEW.h * vs) / 2; }
  function view() { ctx.setTransform(dpr * vs, 0, 0, dpr * vs, dpr * vx, dpr * vy); }
  const NV = () => VIEW.w;
  function toView(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - vx) / vs, (e.clientY - r.top - vy) / vs]; }
  function setStation(id) { if (!ST_TEXT[id] || rs.st === id) return; rs.st = id; parts.length = 0; pop(600, 0.08); renderPanel(); }
  function labCard(id) { if (!labDone[id]) { labDone[id] = true; save('kidsci-stridel-lab', labDone); } unlock(id); confetti(cw / 2, ch * 0.4); fanfare(); renderPanel(); }
  function wrong() { tone('square', 220, 160, 0.2, 0.05); buzz(30); }
  function labBg(top = '#6cb8de') {
    const g = ctx.createLinearGradient(0, 0, 0, VIEW.h); g.addColorStop(0, top); g.addColorStop(0.55, '#f7dca2'); g.addColorStop(0.56, '#d8b46f'); g.addColorStop(1, '#b88d4a');
    ctx.fillStyle = g; ctx.fillRect(-vx / vs - 2, -vy / vs - 2, cw / vs + 4, ch / vs + 4); // 蓋滿整個畫面，上下不留黑邊
  }
  function vfit(str, x, y, maxW, o = {}) { let size = o.size || 18; ctx.font = `800 ${size}px ${FONT}`; const w = ctx.measureText(str).width; if (w > maxW) size = Math.max(10, size * maxW / w); text(str, x, y, { ...o, size }); }

  // 步幅 × 步頻（舊實驗）
  const GS = () => M.GAIT.s[rs.gs], GF = () => M.GAIT.f[rs.gf];
  function gaitSet(which, d) {
    if (which === 's') rs.gs = clamp(rs.gs + d, 0, M.GAIT.s.length - 1); else rs.gf = clamp(rs.gf + d, 0, M.GAIT.f.length - 1);
    tick();
    for (const t of M.GAIT_TARGETS) if (!rs.gHit[t.id] && M.gaitHit(GS(), GF(), t.v)) { rs.gHit[t.id] = true; ding(); confetti(cw / 2, ch * 0.3); floatText(`🎯 ${L(TARGET_TEXT[t.id])}！`, cw / 2, ch * 0.3); }
    renderPanel();
  }
  function gaitQuiz(i) { if (rs.gQuiz === 0) return; rs.gQuiz = i; if (i === 0) setTimeout(() => labCard('gait'), 300); else wrong(); renderPanel(); }
  function drawGait(dt) {
    labBg(); const W0 = NV(), s = GS(), f = GF(), v = s * f, u = W0 < 700 ? 52 : 62, gy = 400, x0 = W0 * 0.42;
    rs.gx += v * dt;
    const phi = rs.gx / s, LC = 2.2;
    // 腳印
    const n0 = Math.floor(phi) - 6, n1 = Math.floor(phi) + 6;
    for (let n = n0; n <= n1; n++) { const wx = n * s + 1.0, X = x0 + (wx - rs.gx) * u; if (X < -20 || X > W0 + 20 || n > Math.floor(phi)) continue; ctx.fillStyle = 'rgba(100,70,30,.5)'; ell(X + 8, gy + 6 + (n % 2 ? 5 : 0), 9, 4); ctx.fill(); }
    // 兩個腳印之間的步幅
    { const n = Math.floor(phi), xa = x0 + ((n - 1) * s + 1.0 - rs.gx) * u, xb = x0 + (n * s + 1.0 - rs.gx) * u, y = gy + 34;
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.moveTo(xa, y - 6); ctx.lineTo(xa, y + 6); ctx.moveTo(xb, y - 6); ctx.lineTo(xb, y + 6); ctx.stroke();
      text(`${T('步幅', 'stride')} ${s} m`, (xa + xb) / 2, y + 18, { size: 17 }); }
    // 兩隻腳
    const feet = {};
    for (const [k, par] of [['L', 0], ['R', 1]]) {
      let nl = Math.floor(phi); if ((nl % 2 + 2) % 2 !== par) nl -= 1;
      const e = phi - nl, e0 = Math.min(LC / s, 1.6);
      if (e < e0) feet[k] = [1.0 - e * s, 0];
      else { const p = (e - e0) / (2 - e0); feet[k] = [lerp(1.0 - e0 * s, 1.0, M.ease(p)), Math.sin(Math.PI * p) * 0.5]; }
    }
    const air = !Object.values(feet).some((q) => q[1] === 0);
    ctx.fillStyle = 'rgba(60,40,15,.3)'; ell(x0, gy + 2, 0.8 * u, 0.12 * u); ctx.fill();
    ostrich(x0, gy - (air ? 0.12 * u : 0), u, { feet, lean: clamp(v / 20, 0, 1), neck: 'run', bob: 0 });
    if (air) text(T('騰空！', 'Airborne!'), x0, gy - 3.0 * u, { size: 20, color: '#9cffad' });
    // 公式
    const nw = W0 < 700, fw = W0 - 32 - (nw ? 84 : 0); // 窄畫面右上角有聲音按鈕，公式讓開
    ctx.fillStyle = 'rgba(20,14,6,.78)'; rrect(16, 14, fw, 62, 16); ctx.fill();
    vfit(`${s} m × ${f} ${T('步/秒', 'steps/s')} = ${(v).toFixed(1)} m/s ≈ ${Math.round(v * 3.6)} km/h`, 16 + fw / 2, 45, fw - 24, { size: 28, color: '#ffe9b0' });
    // 目標
    const tw = (W0 - 40) / 3;
    M.GAIT_TARGETS.forEach((t, i) => {
      const x = 20 + i * tw, hit = rs.gHit[t.id]; ctx.fillStyle = hit ? 'rgba(120,90,20,.9)' : 'rgba(20,14,6,.6)';
      if (nw) {
        rrect(x + 4, 86, tw - 8, 64, 12); ctx.fill();
        vfit(`${hit ? '✅' : '🎯'} ${L(TARGET_TEXT[t.id])}`, x + tw / 2, 105, tw - 16, { size: 22, color: hit ? '#ffd56a' : '#fff', outline: null });
        vfit(`${t.v} m/s · ${Math.round(t.v * 3.6)} km/h`, x + tw / 2, 133, tw - 16, { size: 18, color: hit ? '#ffd56a' : '#f6e7c8', outline: null });
      } else { rrect(x + 4, 86, tw - 8, 40, 12); ctx.fill(); vfit(`${hit ? '✅' : '🎯'} ${L(TARGET_TEXT[t.id])} ${t.v} m/s（${Math.round(t.v * 3.6)} km/h）`, x + tw / 2, 106, tw - 20, { size: 16, color: hit ? '#ffd56a' : '#fff', outline: null }); }
    });
    // 接地時間條（兩個完整週期）
    const bx = 60, bw = W0 - 120, by = 480, cyc = 4;
    ctx.fillStyle = 'rgba(20,14,6,.7)'; rrect(bx - 50, by - 12, bw + 70, 96, 14); ctx.fill();
    const e0 = Math.min(LC / s, 1.6);
    for (const [k, par, yy] of [['L', 0, by], ['R', 1, by + 30]]) {
      text(k === 'L' ? T('左', 'L') : T('右', 'R'), bx - 24, yy + 10, { size: 15, outline: null });
      ctx.fillStyle = '#3a2c18'; ctx.fillRect(bx, yy, bw, 20);
      ctx.fillStyle = k === 'L' ? '#ff9a3d' : '#7fd6e0';
      for (let n = par; n < cyc + 2; n += 2) { const a = n / cyc, b = (n + e0) / cyc; ctx.fillRect(bx + bw * clamp(a, 0, 1), yy, bw * (clamp(b, 0, 1) - clamp(a, 0, 1)), 20); }
    }
    const cur = (phi % cyc) / cyc; ctx.fillStyle = '#fff'; ctx.fillRect(bx + bw * cur - 1.5, by - 4, 3, 58);
    const aer = M.aerial(s);
    if (nw) vfit(aer > 0 ? T(`有色＝腳在地上，空白＝騰空 ${Math.round(aer * 100)}%`, `Colour = foot down, gap = airborne ${Math.round(aer * 100)}%`) : T('有色＝腳在地上，沒有騰空', 'Colour = foot down, never airborne'), W0 / 2, by + 70, W0 - 70, { size: 21, outline: null, color: '#f6e7c8' });
    else vfit(aer > 0 ? T(`有色＝腳踩在地上。空白的地方兩腳都離地（騰空），占 ${Math.round(aer * 100)}%`, `Coloured = foot on the ground. Gaps = both feet in the air (aerial), ${Math.round(aer * 100)}%`) : T('有色＝腳踩在地上。步子小，總有一隻腳在地上（沒有騰空）', 'Coloured = foot on the ground. Short strides: one foot is always down (no aerial phase)'), W0 / 2, by + 70, W0 - 100, { size: 15, outline: null, color: '#f6e7c8' });
  }
  // 抗體口罩
  function maskStep(id) {
    if (rs.mStep >= M.MASK_STEPS.length) return;
    if (M.MASK_STEPS[rs.mStep] === id) { rs.mStep++; rs.mWrong = null; pop(700, 0.1); if (rs.mStep >= M.MASK_STEPS.length) ding(); }
    else { rs.mWrong = id; wrong(); }
    renderPanel();
  }
  function maskLight(id) {
    if (rs.mStep < M.MASK_STEPS.length) return;
    rs.mLit[id] = true; const f = M.MASK_FILTERS.find((q) => q.id === id);
    if (f.virus) { tone('sine', 900, 1800, 0.3, 0.08); if (!rs.mFound) { rs.mFound = true; setTimeout(() => labCard('mask'), 500); } } else tick();
    renderPanel();
  }
  function drawMask() {
    labBg('#3a4a6a'); const W0 = NV(), n = M.MASK_STEPS.length, w = (W0 - 40) / n;
    ctx.fillStyle = 'rgba(20,14,6,.55)'; rrect(12, 16, W0 - 24, 250, 18); ctx.fill();
    M.MASK_STEPS.forEach((id, i) => {
      const x = 20 + i * w, done = i < rs.mStep, cur = i === rs.mStep;
      ctx.fillStyle = done ? '#f6efe2' : cur ? 'rgba(255,213,106,.25)' : 'rgba(255,255,255,.08)'; rrect(x + 4, 30, w - 8, 222, 14); ctx.fill();
      if (cur) { ctx.strokeStyle = `rgba(255,213,106,${0.6 + 0.4 * Math.sin(time * 6)})`; ctx.lineWidth = 3; rrect(x + 4, 30, w - 8, 222, 14); ctx.stroke(); }
      text(`${i + 1}`, x + 22, 50, { size: 16, color: done ? '#c2410c' : '#fff', outline: null });
      if (done) {
        const T0 = MASK_TEXT[id];
        if (id === 'vaccine' || id === 'egg') { ostrich(x + w / 2 - 10, W0 < 700 ? 172 : 190, W0 < 700 ? 26 : 38, { fur: id === 'egg' ? 'female' : 'male', feet: { L: [0.15, 0], R: [-0.15, 0] } }); text(T0.ico, x + w / 2 + (W0 < 700 ? 30 : 46), W0 < 700 ? 105 : 120, { size: W0 < 700 ? 28 : 38, outline: null }); }
        else text(T0.ico, x + w / 2, W0 < 700 ? 128 : 140, { size: W0 < 700 ? 50 : 70, outline: null });
        const lines = L(T0.t); ctx.font = `800 ${W0 < 700 ? 16 : 14}px ${FONT}`;
        wrapText(lines, x + w / 2, W0 < 700 ? 206 : 214, w - (W0 < 700 ? 12 : 18), W0 < 700 ? 19 : 17, { size: W0 < 700 ? 16 : 14, color: '#2a1406' });
      } else text('❔', x + w / 2, 140, { size: 40, outline: null });
    });
    // 三片濾網
    const fy = 300, fw = W0 < 700 ? 160 : 220, gap = (W0 - 3 * fw) / 4, ready = rs.mStep >= M.MASK_STEPS.length;
    cg.filterHits = [];
    M.MASK_FILTERS.forEach((f, i) => {
      const x = gap + i * (fw + gap), lit = rs.mLit[f.id];
      ctx.fillStyle = lit ? '#2a1a52' : '#e9eef2'; rrect(x, fy, fw, 200, 18); ctx.fill();
      ctx.strokeStyle = lit ? '#b388ff' : '#9fb0bf'; ctx.lineWidth = 3; rrect(x, fy, fw, 200, 18); ctx.stroke();
      ctx.strokeStyle = lit ? 'rgba(180,140,255,.4)' : 'rgba(120,140,160,.4)'; ctx.lineWidth = 1; for (let k = 1; k < 8; k++) { ctx.beginPath(); ctx.moveTo(x + 10, fy + k * 25); ctx.lineTo(x + fw - 10, fy + k * 25); ctx.stroke(); }
      if (lit && f.virus) { const gl = ctx.createRadialGradient(x + fw / 2, fy + 100, 4, x + fw / 2, fy + 100, 80); gl.addColorStop(0, `rgba(140,255,150,${0.85 + 0.15 * Math.sin(time * 6)})`); gl.addColorStop(1, 'rgba(140,255,150,0)'); ctx.fillStyle = gl; ctx.fillRect(x, fy, fw, 200); }
      text(`${['A', 'B', 'C'][i]}`, x + fw / 2, fy + 230, { size: 22 });
      if (lit) text(f.virus ? T('發光！有病毒', 'Glows! Virus') : T('沒有發光', 'No glow'), x + fw / 2, fy + 262, { size: 16, color: f.virus ? '#9cffad' : '#e8eef2' });
      if (!ready) { ctx.fillStyle = 'rgba(20,14,6,.55)'; rrect(x, fy, fw, 200, 18); ctx.fill(); text('🔒', x + fw / 2, fy + 100, { size: 30, outline: null }); }
      cg.filterHits.push({ id: f.id, x, y: fy, w: fw, h: 200 });
    });
  }
  function wrapText(str, x, y, maxW, lh, o) {
    // 中文一個字一個字斷，英文一個字（word）一個字斷；超過三行就把字縮小一點
    const toks = str.match(/[\u2e80-\u9fff\uff00-\uffef]|[^\s\u2e80-\u9fff\uff00-\uffef]+\s*|\s+/g) || [];
    let size = o.size, lines;
    for (;;) {
      ctx.font = `800 ${size}px ${FONT}`; lines = []; let cur = '';
      for (const t of toks) { if (ctx.measureText((cur + t).trimEnd()).width > maxW && cur.trim()) { lines.push(cur.trimEnd()); cur = t.trimStart(); } else cur += t; }
      if (cur.trim()) lines.push(cur.trimEnd());
      if (lines.length <= 3 || size <= o.size * 0.7) break;
      size -= 1;
    }
    const k = size / o.size;
    lines.slice(0, 3).forEach((ln, i) => text(ln, x, y + (i - (Math.min(3, lines.length) - 1) / 2) * lh * k, { ...o, size, outline: null }));
  }
  // 頭埋沙？
  function mythAnswer(id, ans) {
    const m = M.MYTH.find((q) => q.id === id); if (!m || rs.myth[id] === 1) return;
    rs.mythSel = id; rs.myth[id] = ans === m.truth ? 1 : 0;
    if (rs.myth[id] === 1) { pop(760, 0.1); if (M.MYTH.every((q) => rs.myth[q.id] === 1)) setTimeout(() => labCard('myth'), 400); } else wrong();
    renderPanel();
  }
  function drawMyth(dt) {
    rs.z = lerp(rs.z, rs.zoomOn ? 1 : 0, 1 - Math.exp(-dt * 3));
    labBg(); const W0 = NV(), z = rs.z, gy = 360;
    const k = lerp(22, 150, z), cx = W0 / 2 + lerp(120, 0, z), hole = cx + 0.95 * k;
    // 遠方的合歡樹
    ctx.globalAlpha = 1 - z; ctx.fillStyle = '#5f7334'; ell(W0 * 0.18, 300, 90, 20); ctx.fill(); ctx.fillStyle = '#5a4630'; ctx.fillRect(W0 * 0.18 - 4, 300, 8, 60); ctx.globalAlpha = 1;
    // 巢的坑和蛋
    ctx.fillStyle = '#8d6a35'; ell(hole, gy + 0.05 * k, 0.75 * k, 0.22 * k); ctx.fill();
    ostrich(cx, gy, k, { fur: 'female', feet: { L: [0.3, 0], R: [-0.1, 0] }, neck: 'nest' });
    // 蛋（放大才看得到），嘴巴在翻蛋
    if (z > 0.3) { ctx.globalAlpha = (z - 0.3) / 0.7; for (let i = 0; i < 4; i++) egg(hole - 0.35 * k + i * 0.24 * k, gy + 0.04 * k, 0.1 * k, i !== 2, { rot: i === 1 ? Math.sin(time * 3) * 0.8 : 0 }); ctx.globalAlpha = 1; }
    // 坑邊的沙擋住頭
    ctx.fillStyle = '#c9a35e'; ell(hole, gy + 0.12 * k, 0.8 * k, 0.12 * k); ctx.fill();
    if (z < 0.5) { ctx.fillStyle = 'rgba(20,14,6,.7)'; rrect(W0 / 2 - 190, 60, 380, 48, 14); ctx.fill(); text(T('遠遠看：牠把頭埋進沙子了？', 'From afar: is its head buried?'), W0 / 2, 84, { size: 20, outline: null }); }
    else { const ly = VIEW.h - 110; ctx.fillStyle = 'rgba(20,14,6,.7)'; rrect(W0 / 2 - Math.min(220, W0 / 2 - 20), ly, Math.min(440, W0 - 40), 48, 14); ctx.fill(); vfit(T('靠近看：牠在用嘴巴翻蛋！', 'Up close: it’s turning its eggs!'), W0 / 2, ly + 24, Math.min(420, W0 - 60), { size: 20, outline: null, color: '#ffd56a' }); }
    // 望遠鏡的圈
    if (z > 0.05) { ctx.strokeStyle = `rgba(20,14,6,${z * 0.9})`; ctx.lineWidth = 40 * z; ctx.beginPath(); ctx.arc(W0 / 2, VIEW.h / 2, Math.max(W0, VIEW.h) * 0.62, 0, 7); ctx.stroke(); }
  }
  // 索馬利鴕鳥
  function birdAnswer(sp) {
    const b = M.BIRDS[rs.bi]; if (!b) return;
    if (b.sp === sp) { rs.bLast = b.sp; rs.bWrong = null; rs.bi++; pop(760, 0.1); if (rs.bi >= M.BIRDS.length) setTimeout(() => labCard('somali'), 300); }
    else { rs.bWrong = sp; wrong(); }
    renderPanel();
  }
  function drawSomali() {
    labBg('#5aa7cf'); const W0 = NV(), narrowV = W0 < 700;
    const b = M.BIRDS[Math.min(rs.bi, M.BIRDS.length - 1)];
    // 參考卡
    const cards = [['common', T('普通鴕鳥', 'Common ostrich'), T('粉紅的脖子和腿、白色頸圈', 'Pink neck and legs, white neck ring')], ['somali', T('索馬利鴕鳥', 'Somali ostrich'), T('藍灰色的脖子和腿、沒有白圈', 'Blue-grey neck and legs, no ring')]];
    cards.forEach(([sp, name, hint], i) => {
      const w = narrowV ? 280 : 300, x = i === 0 ? 14 : W0 - w - 14, y = 14;
      ctx.fillStyle = 'rgba(20,14,6,.7)'; rrect(x, y, w, narrowV ? 110 : 120, 14); ctx.fill();
      ostrich(x + 46, y + (narrowV ? 102 : 112), narrowV ? 34 : 38, { fur: sp === 'somali' ? 'somali' : 'male', feet: { L: [0.15, 0], R: [-0.15, 0] } });
      vfit(name, x + 90, y + 34, w - 100, { size: 18, align: 'left', color: sp === 'somali' ? '#a9c4ff' : '#ffb7c0' });
      wrapText(hint, x + 90 + (w - 100) / 2, y + 74, w - 104, 20, { size: 14, color: '#f6e7c8' });
    });
    if (rs.bi >= M.BIRDS.length) { text(T('🎉 全部分對了！', '🎉 All sorted!'), W0 / 2, 380, { size: 34, color: '#ffd56a' }); return; }
    // 現在這隻：大大的
    const u = narrowV ? 120 : 140, x = W0 / 2 - 0.2 * u, gy = 620;
    const c = { ...PLUME.male, neck: b.neck, leg: b.neck, head: shade(b.neck, 0.15), ring: b.ring ? '#f4f0e6' : null };
    PLUME.quiz = c;
    ostrich(x, gy, u * 0.95, { fur: 'quiz', feet: { L: [0.15, 0], R: [-0.15, 0] } });
    ctx.fillStyle = 'rgba(20,14,6,.7)'; rrect(W0 / 2 - 70, narrowV ? 140 : 150, 140, 36, 12); ctx.fill();
    text(`${T('第', 'No. ')}${rs.bi + 1}${T(' 隻', '')} / ${M.BIRDS.length}`, W0 / 2, (narrowV ? 140 : 150) + 18, { size: 16, outline: null });
  }

  // ---------- 面板 ----------
  function gameTalk() {
    const s = cg.s, Lv = lvNow(), st = cg.stage;
    if (st === 'ready') return L(READY[Lv.id]);
    if (st === 'top') {
      if (cg.demo) return T('<b>示範完成！</b>左右腳輪流、看節奏條在綠色時踩；獅子跳起來才轉彎。換你試試看！', '<b>Demo done!</b> Left, right, in turn, stepping when the rhythm bar is green; turn only when the lion leaps. Your turn!');
      return clearTalk(Lv.id);
    }
    if (st === 'fail') return `${failWhy()} ${fixTalk()}`;
    if (cg.demo) return Lv.nest ? T('看隊長示範：先把<b>黃黃有斑點</b>的蛋換到中間，胡狼走進<b>橘色區的中間</b>再踢。', 'Watch the Captain: first swap the <b>creamy, speckled</b> eggs into the middle, then kick when a jackal reaches the <b>middle of the orange zone</b>.') : T('看隊長示範：左右腳<b>輪流</b>，每次在節奏條<b>綠色</b>的時候踩；獅子<b>跳起來</b>才按 🪽。', 'Watch the Captain: feet <b>in turn</b>, stepping each time the rhythm bar is <b>green</b>; press 🪽 only when the lion <b>leaps</b>.');
    if (s.nest) {
      if (s.phase === 'arrange') return M.ownInCenter(s) ? T('<b>你的蛋都在中間了！</b>按「✅ 排好了」開始守巢。外圈是別的媽媽的蛋，敵人來了會先叼走外圈的。', '<b>All your eggs are in the middle!</b> Press “✅ Ready”. The edge eggs belong to other hens; thieves grab the edge first.') : T('找出<b>你的蛋</b>（黃黃的、有咖啡色斑點），點外圈的它，就會跟中間的<b>別人的蛋</b>交換。', 'Find <b>your eggs</b> (creamy with brown speckles) and tap one on the edge to swap it with <b>another hen’s egg</b> in the middle.');
      if (s.foes.some((f) => f.mode === 'feint')) return T('<b>鬣狗停下來了！</b>牠在騙你先踢。等牠<b>再衝過來、走進橘色區</b>再踢！', '<b>The hyena stopped!</b> It wants you to kick too early. Wait until it <b>dashes in and reaches the orange zone</b>!');
      return T('胡狼走進<b>橘色區</b>（黃色的中間最好）再按 <b>🦵 踢</b>。太早踢會踢空，要等一下才能再踢！', 'Kick with <b>🦵</b> when a thief is in the <b>orange zone</b> (the yellow middle is best). Kick too early and you miss, and must wait to kick again!');
    }
    if (s.phase === 'graze') return T('<b>低頭吃草中…</b>鴕鳥的頭很高、眼睛很大，可以從草上面看得很遠。看到<b>獅子的耳朵</b>冒出來，就點牠（或按 👀）！', '<b>Grazing…</b> An ostrich’s head is high and its eyes are huge, so it sees far over the grass. When the <b>lion’s ears</b> pop up, tap it (or press 👀)!');
    if (s.fallT > 0) return T('<b>跌倒了！</b>按太快，兩隻腳打結。要等前腳擺出去再踩下一步。', '<b>You tumbled!</b> Pressing too fast tangled your feet. Wait for the swinging foot before the next step.');
    if (s.lion.mode === 'leap') return T('<b>獅子跳起來了！現在按 🪽 急轉彎！</b>', '<b>The lion leaps! Press 🪽 Wing turn now!</b>');
    if (s.lion.mode === 'crouch') return T('<b>獅子蹲低要撲了…</b>等牠<b>跳起來</b>再轉彎，太早轉沒有用！', '<b>The lion crouches to pounce…</b> Wait until it <b>leaps</b>; turning too early is no use!');
    if (s.tired) return T('<b>喘不過氣了！</b>一直用比時速 50 公里還快的速度跑會累。先用<b>時速 50 以下</b>跑一下，體力（🫁）就會回來。', '<b>Out of breath!</b> Running faster than 50 km/h all the time is tiring. Cruise <b>below 50</b> for a bit and your stamina (🫁) comes back.');
    if (M.sandAt(Lv, s.x) || M.sandAt(Lv, s.x + 6)) return T('<b>鬆軟的沙地！</b>大步會陷下去、往後滑。<b>小步一點、快一點</b>踩（節奏條黃綠交界的地方）。', '<b>Soft sand!</b> Long strides sink and slip back. Take <b>shorter, quicker steps</b> (where yellow meets green on the rhythm bar).');
    if (s.lion.mode === 'gone') return T('<b>獅子放棄了！</b>繼續跑回鴕鳥群。', '<b>The lion gave up!</b> Keep running to the flock.');
    if (s.rh === 'fast') return T('<b>太快了！</b>前腳還沒擺出去就踩，一步很短，還會<b>腳打結</b>。等節奏條到綠色再踩。', '<b>Too fast!</b> Stepping before the foot has swung makes tiny steps and <b>tangles your feet</b>. Wait for green.');
    if (s.rh === 'slow' || s.rh === 'long') return T('<b>步子很大，可是太慢了。</b>一步最大就那麼長，等太久只會變慢。在<b>綠色</b>的時候就踩！', '<b>Big strides, but too slow.</b> A stride can only be so long, so waiting just slows you down. Step while it is <b>green</b>!');
    if (Lv.id === 'record') return T(`速度＝步幅 × 步頻。衝到<b>時速 70</b> 拿星星！獅子跑累後還會跟著，<b>體力少了就用時速 50 跑</b>。`, 'Speed = stride × steps per second. Hit <b>70 km/h</b> for a star! The lion keeps following even when tired, so <b>cruise at 50 when your stamina runs low</b>.');
    return T('<b>好節奏！</b>速度＝<b>步幅 × 步頻</b>：連續踩在綠色，步子會越跨越大。', '<b>Good rhythm!</b> Speed = <b>stride × steps per second</b>: keep hitting green and your strides grow longer.');
  }
  function clearTalk(id) {
    return {
      run: T('<b>回到鴕鳥群了！</b>你用兩隻腳跑贏獅子。<b>速度＝步幅 × 步頻</b>：一步跨更遠、或每秒踩更多步都會變快；可是踩太快一步很短，還會腳打結。', '<b>Back with the flock!</b> You outran the lion on two legs. <b>Speed = stride × steps per second</b>: longer steps or more steps both help, but stepping too fast makes tiny steps and tangles your feet.'),
      wing: T('<b>閃過了！</b>鴕鳥不會飛，可是翅膀是很好的<b>方向舵</b>：張開翅膀急轉彎，獅子就撲空。獅子衝刺很快，但<b>只能衝一下子</b>，鴕鳥可以一直跑。', '<b>Dodged!</b> Ostriches cannot fly, but their wings make great <b>rudders</b>: spread them for a sharp turn and the lion misses. Lions sprint fast but <b>only briefly</b>, while ostriches keep going.'),
      eyes: T('<b>好眼力！</b>鴕鳥的眼睛是<b>陸地動物裡最大的</b>（大約 5 公分），頭又在 2 公尺多的高處，常常<b>最先發現危險</b>。在沙地上換成小步快跑，也是好辦法。', '<b>Sharp eyes!</b> An ostrich has the <b>biggest eyes of any land animal</b> (about 5 cm) and its head is over 2 metres up, so it often <b>spots danger first</b>. Switching to short quick steps on sand was smart too.'),
      nest: T('<b>守住你的蛋了！</b>好幾隻母鴕鳥把蛋下在同一個巢，主要的媽媽<b>認得自己的蛋</b>。自己的放中間、別人的在外圈，小偷先叼走的是外圈的蛋。鴕鳥的<b>踢</b>非常強，連獅子都怕！', '<b>Your eggs are safe!</b> Several hens lay in one nest, and the main mother <b>knows her own eggs</b>. Hers sit in the middle and the others at the edge, so thieves take edge eggs first. An ostrich <b>kick</b> is so strong that even lions fear it!'),
      record: T(`<b>真實的鴕鳥速度！</b>你最快跑到<b>時速 ${Math.round(M.kmh(cg.s.vmax || 0))} 公里</b>。動物園的資料：鴕鳥衝刺時速 70 公里、可以一直用時速 50 公里跑，是<b>跑得最快的鳥</b>。`, `<b>Real ostrich speed!</b> Your top speed was <b>${Math.round(M.kmh(cg.s.vmax || 0))} km/h</b>. Zoo data: ostriches sprint at 70 km/h and can keep up 50 km/h, the <b>fastest birds on land</b>.`),
    }[id];
  }
  function failWhy() {
    const w = cg.result;
    if (w === 'egg') return T('<b>你的蛋被叼走了！</b>', '<b>One of your eggs was stolen!</b>');
    if (w === 'pounce') return T('<b>被獅子撲到了！</b>', '<b>The lion pounced on you!</b>');
    if (w === 'ambush') return T('<b>獅子從草叢衝出來了！</b>太晚發現，來不及跑。', '<b>The lion burst out of the grass!</b> Spotted too late to get away.');
    return T('<b>被獅子追上了！</b>', '<b>The lion caught up!</b>');
  }
  function fixTalk() {
    const w = cg.result;
    if (w === 'egg') return T('改進：先把<b>你的蛋（黃黃有斑點）</b>都換到中間；小偷走進<b>橘色區</b>再踢，鬣狗停下來的時候<b>不要先踢</b>。', 'Fix: first swap <b>your eggs (creamy, speckled)</b> into the middle; kick only when a thief is <b>in the orange zone</b>, and <b>do not kick</b> while the hyena pauses.');
    if (w === 'pounce') return T('改進：看到獅子<b>跳起來</b>（不是蹲下的時候）再按 <b>🪽 急轉彎</b>。太早轉，轉完了牠才落地。', 'Fix: press <b>🪽 Wing turn</b> when the lion <b>leaps</b> (not while it crouches). Turn too early and you are done turning before it lands.');
    if (w === 'ambush') return T('改進：一直盯著草叢，<b>耳朵一冒出來就點獅子</b>，越早發現、越早跑。', 'Fix: keep watching the grass and <b>tap the lion as soon as its ears appear</b>: spot it sooner, run sooner.');
    if (w === 'fall') return T('改進：<b>步頻太快會跌倒！</b>不要亂按，左右輪流，等節奏條到<b>綠色</b>再踩。', 'Fix: <b>stepping too fast makes you fall!</b> Don’t mash: alternate feet and step when the rhythm bar is <b>green</b>.');
    if (w === 'tired') return T('改進：一直衝最快會累，步子會變小。獅子遠的時候用<b>時速 50 以下</b>跑，讓 🫁 恢復，牠靠近再衝刺。', 'Fix: sprinting flat out tires you and shrinks your strides. When the lion is far, cruise <b>below 50 km/h</b> so 🫁 recovers, then sprint when it gets close.');
    return T('改進：<b>左右腳輪流</b>，在節奏條<b>綠色</b>的時候踩下一步：步幅大、步頻也夠快，速度才會快。', 'Fix: <b>alternate feet</b> and step while the rhythm bar is <b>green</b>: long strides and quick steps together make you fast.');
  }
  function labTalk() {
    const st = rs.st;
    if (st === 'gait') {
      const all = M.GAIT_TARGETS.every((t) => rs.gHit[t.id]);
      if (all) {
        if (rs.gQuiz === 0) return L(REC.gait.text);
        if (rs.gQuiz !== null) return T('再試一次：把步幅固定，步頻從 2 調到 4，看看速度變成多少？', 'Try again: keep the stride fixed and change steps per second from 2 to 4. What happens to the speed?');
        return T('<b>三個目標都達成！</b>這是舊實驗「兩腳的節奏」的問題：', '<b>All three targets reached!</b> Here is the question from the old “stepping rhythm” experiment:');
      }
      return T(`這是舊實驗「鴕鳥快跑：兩腳的節奏」：<b>速度＝步幅 × 步頻</b>。用按鈕改步幅和步頻，讓速度剛好碰到上面的三個目標。步子很大的時候，看看下面的條：會有<b>兩腳都離地</b>的時候！`, 'This was the old “ostrich stepping rhythm” experiment: <b>speed = stride × steps per second</b>. Use the buttons to hit each of the three target speeds exactly. With big strides, watch the bar below: there are moments with <b>both feet off the ground</b>!');
    }
    if (st === 'mask') {
      if (rs.mFound) return L(REC.mask.text);
      if (rs.mStep >= M.MASK_STEPS.length) return T('<b>口罩做好了！</b>三個人戴過口罩，濾片拿下來噴藥水。點濾片（或按按鈕）用<b>紫外線</b>照照看，哪一片沾到病毒？', '<b>The mask is ready!</b> Three people wore masks and the filters were sprayed with dye. Tap a filter (or a button) to shine <b>ultraviolet</b> on it. Which one caught the virus?');
      if (rs.mWrong) return T('不是這一步喔。想一想：要先有<b>抗體</b>，才能放到口罩上。', 'Not that step. Think: you need the <b>antibodies</b> first before they can go on a mask.');
      return T('鴕鳥的<b>免疫系統</b>很強，打了沒有活性的病毒，就會做出很多<b>抗體</b>，還會放進<b>蛋黃</b>裡給寶寶。照順序按下面的步驟，做出<b>鴕鳥抗體口罩</b>！', 'An ostrich has a strong <b>immune system</b>: injected with inactivated virus it makes lots of <b>antibodies</b> and even puts them in the <b>egg yolk</b> for its chicks. Press the steps below in order to make an <b>ostrich antibody mask</b>!');
    }
    if (st === 'myth') {
      if (M.MYTH.every((q) => rs.myth[q.id] === 1)) return L(REC.myth.text);
      if (rs.mythSel) { const v = rs.myth[rs.mythSel]; return L(MYTH_TEXT[rs.mythSel].why[v === 1 ? 0 : 1]); }
      return T('大家都說「鴕鳥會把頭埋進沙子」。按 <b>🔭 靠近一點看</b>，再判斷下面三句話是對（⭕）還是錯（❌）。', 'Everyone says ostriches bury their heads in the sand. Press <b>🔭 Look closer</b>, then decide whether each sentence below is true (⭕) or false (❌).');
    }
    if (rs.bi >= M.BIRDS.length) return L(REC.somali.text);
    if (rs.bWrong) return T('再看一次：看<b>脖子和腿的顏色</b>，還有脖子下面有沒有<b>白色的圈圈</b>。', 'Look again: check the <b>colour of the neck and legs</b>, and whether there is a <b>white ring</b> at the base of the neck.');
    if (rs.bLast) return T('答對了！下一隻是哪一種？', 'Right! What about the next one?');
    return T('2014 年，科學家認定<b>索馬利鴕鳥</b>是另一種鴕鳥。看這隻公鴕鳥的<b>脖子、腿</b>和有沒有<b>白色頸圈</b>，牠是哪一種？', 'In 2014 scientists recognised the <b>Somali ostrich</b> as a separate species. Look at this male’s <b>neck, legs</b> and whether it has a <b>white neck ring</b>. Which one is it?');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('鴕鳥收集卡', 'Ostrich cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() { const playing = tab === 'game' ? cg.stage === 'play' || cg.stage === 'ready' : true; $('.lab')?.classList.toggle('free', !playing); }
  function starRule(Lv, s) {
    const sl = M.starList(s);
    if (Lv.nest) return T(`★ 過關　★ 一顆蛋都沒少（少了 ${s.lost} 顆）　★ 一開始就把你的蛋都放中間${sl[2] ? '' : '（沒有）'}`, `★ Clear　★ No eggs lost (lost ${s.lost})　★ All your eggs in the middle from the start${sl[2] ? '' : ' (not this time)'}`);
    if (Lv.id === 'record') return T(`★ 過關　★ 衝到時速 70（你 ${Math.round(M.kmh(s.vmax))}）　★ 沒有跌倒（跌倒 ${s.falls} 次）`, `★ Clear　★ Hit 70 km/h (you: ${Math.round(M.kmh(s.vmax))})　★ No tumbles (${s.falls})`);
    return T(`★ 過關　★ 沒有跌倒（跌倒 ${s.falls} 次）　★ ${Lv.par} 秒內（你 ${s.runT.toFixed(1)} 秒）`, `★ Clear　★ No tumbles (${s.falls})　★ Within ${Lv.par} s (you: ${s.runT.toFixed(1)} s)`);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'game') {
      const top = unlockedLevel(), st = cg.stage, auto = cg.demo || cg.auto, Lv = lvNow(), s = cg.s;
      const nextOk = cg.lv < M.LEVELS.length - 1;
      const pad = Lv.nest
        ? `<div class="pad feet"><button class="pm hold" id="fl" type="button" ${auto ? 'disabled' : ''}><span class="big">🦵</span><span>${T('⬅ 左踢', '⬅ Kick')}</span></button><button class="cta hold climb" id="act" type="button" ${auto ? 'disabled' : ''}>✅ ${T('排好了', 'Ready')}</button><button class="pm hold" id="fr" type="button" ${auto ? 'disabled' : ''}><span class="big">🦵</span><span>${T('右踢 ➡', 'Kick ➡')}</span></button></div>`
        : `<div class="pad feet"><button class="pm hold" id="fl" type="button" ${auto ? 'disabled' : ''}><span class="big">🦶</span><span>${T('左腳', 'Left')}</span></button><button class="cta hold climb" id="act" type="button" ${auto ? 'disabled' : ''}>🪽</button><button class="pm hold" id="fr" type="button" ${auto ? 'disabled' : ''}><span class="big">🦶</span><span>${T('右腳', 'Right')}</span></button></div>`;
      panel.classList.toggle('playing', st === 'play');
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🐦 ${T('出發！', 'Go!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="meters">${Lv.nest
          ? `<div class="meter"><span>🥚 ${T('你的蛋', 'Your eggs')}</span><b id="m-a">4/4</b></div><div class="meter"><span>🦵 ${T('踢中', 'Kicks')}</span><b id="m-b">0</b></div>`
          : `<div class="meter"><span>👣 ${T('步幅', 'Stride')}</span><b id="m-a">-</b></div><div class="meter"><span>⏱ ${T('步頻', 'Steps/s')}</span><b id="m-b">-</b></div><div class="meter"><span>🚀 ${T('速度', 'Speed')}</span><b id="m-c">0</b></div><div class="meter"><span>🫁 ${T('體力', 'Stamina')}</span><b id="m-d">100%</b></div>`}</div>
          ${pad}
          <p class="keys">${Lv.nest ? T('鍵盤：← 左踢、→ 右踢、空白鍵 排好了。排蛋時點畫面上的蛋；守巢時也可以點畫面左邊／右邊踢。', 'Keyboard: ← kick left, → kick right, Space ready. Tap the eggs to arrange them; while guarding you can also tap the left or right of the screen to kick.') : T('鍵盤：← 或 A 左腳、→ 或 D 右腳、空白鍵 翅膀／發現獅子。也可以點畫面左半邊、右半邊。', 'Keyboard: ← or A left foot, → or D right foot, Space wings / spot the lion. You can also tap the left or right half of the screen.')}</p>` : ''}
        ${st === 'top' ? `<div class="result win"><div class="head"><span class="big">${cg.demo ? '👀' : '🏆'}</span><h3>${cg.demo ? T('隊長示範完成', 'Captain demo done') : T('過關了！', 'Level cleared!')}<small class="stars">${starsHtml(cg.demo ? 0 : cg.stars)}</small></h3></div>
            ${cg.demo ? '' : `<p class="small">${starRule(Lv, s)}${cg.newBest && !cg.auto ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : nextOk ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：鴕鳥研究站 →', 'Next: the ostrich lab →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再一次', 'Try again')}</button>${!cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startGame());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('lab'));
      bindTap($('#fl'), () => (Lv.nest ? press('kick', 'L') : press('step', 'L')));
      bindTap($('#fr'), () => (Lv.nest ? press('kick', 'R') : press('step', 'R')));
      bindTap($('#act'), () => press('act'));
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gameKey = ''; padKey = ''; updatePlay();
    } else {
      const st = rs.st, done = (id) => labDone[id];
      let body = '';
      if (st === 'gait') {
        const all = M.GAIT_TARGETS.every((t) => rs.gHit[t.id]);
        body = `<div class="gaitctl">
            <div class="ctl"><span>👣 ${T('步幅', 'Stride')}</span><button class="pm" id="gs-dn" type="button" aria-label="${T('步幅變小', 'Shorter stride')}">−</button><b>${GS()} m</b><button class="pm" id="gs-up" type="button" aria-label="${T('步幅變大', 'Longer stride')}">+</button></div>
            <div class="ctl"><span>⏱ ${T('步頻', 'Steps/s')}</span><button class="pm" id="gf-dn" type="button" aria-label="${T('步頻變慢', 'Fewer steps')}">−</button><b>${GF()} ${T('步/秒', '/s')}</b><button class="pm" id="gf-up" type="button" aria-label="${T('步頻變快', 'More steps')}">+</button></div></div>
          ${all ? `<fieldset class="quiz"><legend><i>?</i>${T('步幅一樣，步頻加倍，速度會怎麼樣？', 'Same stride, twice the steps per second: what happens to the speed?')}</legend>
            ${[[0, T('🚀 也加倍', '🚀 It doubles')], [1, T('😐 不變', '😐 No change')], [2, T('🐢 變一半', '🐢 It halves')]].map(([i, tx]) => `<button type="button" data-gq="${i}" class="${rs.gQuiz === i ? (i === 0 ? 'right' : 'wrong') : ''}" ${rs.gQuiz === 0 ? 'disabled' : ''}>${tx}</button>`).join('')}</fieldset>` : ''}`;
      } else if (st === 'mask') {
        body = rs.mStep < M.MASK_STEPS.length
          ? `<div class="steps-pick">${MASK_ORDER.map((id) => { const doneS = M.MASK_STEPS.indexOf(id) < rs.mStep; return `<button type="button" data-ms="${id}" class="${doneS ? 'right' : rs.mWrong === id ? 'wrong' : ''}" ${doneS ? 'disabled' : ''}>${MASK_TEXT[id].ico} ${L(MASK_TEXT[id].t)}</button>`; }).join('')}</div>`
          : `<div class="scenes" role="group" aria-label="${T('紫外線', 'Ultraviolet')}">${M.MASK_FILTERS.map((f, i) => `<button type="button" data-mf="${f.id}" class="${rs.mLit[f.id] ? 'done' : ''}" aria-pressed="${!!rs.mLit[f.id]}"><span class="big">🔦</span><span>${T('照', 'Shine')} ${['A', 'B', 'C'][i]}</span></button>`).join('')}</div>`;
      } else if (st === 'myth') {
        body = `<button class="cta small" id="zoom" type="button" aria-pressed="${rs.zoomOn}">🔭 ${rs.zoomOn ? T('退遠一點', 'Step back') : T('靠近一點看', 'Look closer')}</button>
          <div class="decide">${M.MYTH.map((m) => { const v = rs.myth[m.id]; return `<div class="row${v === 1 ? ' ok' : ''}"><b>${L(MYTH_TEXT[m.id].q)}</b><div class="two">${[[true, '⭕ ' + T('對', 'True')], [false, '❌ ' + T('錯', 'False')]].map(([a, tx]) => `<button type="button" data-my="${m.id}" data-ma="${a ? 1 : 0}" class="${v !== undefined && rs.mythSel === m.id && (a === m.truth) === (v === 1) && v !== undefined ? (v === 1 ? 'right' : 'wrong') : v === 1 && a === m.truth ? 'right' : ''}" ${v === 1 ? 'disabled' : ''}>${tx}</button>`).join('')}</div></div>`; }).join('')}</div>`;
      } else {
        body = rs.bi < M.BIRDS.length ? `<div class="two-btn"><button class="cta small no" id="bc" type="button">🩷 ${T('普通鴕鳥', 'Common')}</button><button class="cta small yes" id="bs" type="button">🔵 ${T('索馬利鴕鳥', 'Somali')}</button></div>` : '';
      }
      panel.classList.remove('playing');
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="stations" role="group" aria-label="${T('研究站', 'Lab stations')}">${STATIONS.map((id) => `<button type="button" data-st="${id}" aria-pressed="${st === id}" class="${done(id) ? 'done' : ''}"><span class="big">${ST_TEXT[id].ico}</span><span>${L(ST_TEXT[id].name)}</span></button>`).join('')}</div>
        ${body}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${done('gait') ? 'done' : ''}">${T('調步幅和步頻，碰到三個速度目標', 'Tune stride and steps to hit three speeds')}</li>
          <li class="${done('mask') ? 'done' : ''}">${T('做出鴕鳥抗體口罩，找出沾到病毒的濾片', 'Make an antibody mask and find the virus')}</li>
          <li class="${done('myth') ? 'done' : ''}">${T('破解「鴕鳥把頭埋進沙子」', 'Bust the “head in the sand” myth')}</li>
          <li class="${done('somali') ? 'done' : ''}">${T('分出普通鴕鳥和索馬利鴕鳥', 'Tell common and Somali ostriches apart')}</li>
        </ul>
        ${STATIONS.every(done) ? `<p class="fact">🎧 ${T(`四站都完成了！你是<b>鴕鳥博士</b>。<a href="${C.podcast.url}">聽 EP.223</a>，認識這位被嚴重低估的現代恐龍。`, `All four stations done! You are an <b>ostrich expert</b>. <a href="${C.podcast.url}">Listen to EP.223</a> to meet this underrated modern dinosaur.`)}</p>` : ''}
        ${dexHtml()}`;
      panel.querySelectorAll('[data-st]').forEach((b) => { b.onclick = () => setStation(b.dataset.st); });
      $('#gs-dn')?.addEventListener('click', () => gaitSet('s', -1)); $('#gs-up')?.addEventListener('click', () => gaitSet('s', 1));
      $('#gf-dn')?.addEventListener('click', () => gaitSet('f', -1)); $('#gf-up')?.addEventListener('click', () => gaitSet('f', 1));
      panel.querySelectorAll('[data-gq]').forEach((b) => { b.onclick = () => gaitQuiz(+b.dataset.gq); });
      panel.querySelectorAll('[data-ms]').forEach((b) => { b.onclick = () => maskStep(b.dataset.ms); });
      panel.querySelectorAll('[data-mf]').forEach((b) => { b.onclick = () => maskLight(b.dataset.mf); });
      $('#zoom')?.addEventListener('click', () => { rs.zoomOn = !rs.zoomOn; pop(600, 0.08); renderPanel(); });
      panel.querySelectorAll('[data-my]').forEach((b) => { b.onclick = () => mythAnswer(b.dataset.my, b.dataset.ma === '1'); });
      $('#bc')?.addEventListener('click', () => birdAnswer('common'));
      $('#bs')?.addEventListener('click', () => birdAnswer('somali'));
      labKey = ''; updateLab();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  /** 一按下去就算（不用等放開）：腳和踢要很快。 */
  function bindTap(el, fn) {
    if (!el) return;
    el.addEventListener('pointerdown', (e) => { if (el.disabled) return; e.preventDefault(); el.classList.add('down'); fn(); });
    const off = () => el.classList.remove('down');
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); if (!el.disabled) { el.classList.add('down'); fn(); } } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); off(); } });
  }
  let gameKey = '', labKey = '', padKey = '';
  function updatePlay() {
    if (tab !== 'game' || !$('#talk')) return;
    const s = cg.s, Lv = lvNow();
    const set = (id, v, cls) => { const el = $(id); if (!el) return; if (el.textContent !== v) el.textContent = v; if (cls !== undefined && el.className !== cls) el.className = cls; };
    if (s.nest) {
      set('#m-a', `${s.eggs.filter((e) => e.own && !e.gone).length}/4`);
      set('#m-b', `${s.kicks}${s.perfect ? ` (★${s.perfect})` : ''}`);
    } else {
      set('#m-a', s.steps > 1 ? `${s.stride.toFixed(1)} m` : '-');
      set('#m-b', s.steps > 1 ? `${s.freq.toFixed(1)}` : '-', s.rh === 'fast' ? 'hot' : s.rh === 'good' ? 'ok' : '');
      set('#m-c', `${Math.round(M.kmh(s.v))} km/h`, M.kmh(s.v) >= 69.5 ? 'ok' : '');
      set('#m-d', `${Math.round(s.stam * 100)}%`, s.tired ? 'hot' : '');
    }
    // 中間的按鈕跟著現在在做什麼改字
    const auto = cg.demo || cg.auto;
    const mode = s.nest ? s.phase : s.phase === 'graze' ? 'graze' : Lv.wing ? (s.lion.mode === 'leap' ? 'leap' : 'wing') : 'none';
    const pk = `${mode}|${lang}|${auto}`;
    if (pk !== padKey) {
      padKey = pk;
      const act = $('#act'), fl = $('#fl'), fr = $('#fr');
      if (act) {
        act.disabled = auto || mode === 'none' || mode === 'guard';
        act.textContent = { graze: `👀 ${T('發現獅子！', 'Lion!')}`, wing: `🪽 ${T('急轉彎', 'Turn')}`, leap: `🪽 ${T('現在轉！', 'Turn now!')}`, none: T('⬅ 輪流 ➡', '⬅ turns ➡'), arrange: `✅ ${T('排好了', 'Ready')}`, guard: `🌞 ${T('撐住！', 'Hold on!')}` }[mode];
        act.classList.toggle('alert', mode === 'leap' || mode === 'graze');
      }
      for (const b of [fl, fr]) if (b) b.disabled = auto || mode === 'arrange' || mode === 'graze';
    }
    const talk = gameTalk(), key = `${talk}|${cg.stage}|${lang}`;
    if (key === gameKey) return; gameKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', s.nest ? T(`${L(LEVEL_TEXT[Lv.id].name)}：你的蛋還有 ${s.eggs.filter((e) => e.own && !e.gone).length} 顆。`, `${L(LEVEL_TEXT[Lv.id].name)}: ${s.eggs.filter((e) => e.own && !e.gone).length} of your eggs left.`) : T(`${L(LEVEL_TEXT[Lv.id].name)}：跑了 ${Math.round(s.x)} 公尺，時速 ${Math.round(M.kmh(s.v))} 公里。`, `${L(LEVEL_TEXT[Lv.id].name)}: ${Math.round(s.x)} m run, ${Math.round(M.kmh(s.v))} km/h.`));
  }
  function updateLab() {
    if (tab !== 'lab' || !$('#talk')) return;
    const talk = labTalk(), key = `${talk}|${lang}`;
    if (key === labKey) return; labKey = key;
    $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T(`鴕鳥研究站：${L(ST_TEXT[rs.st].name)}`, `Ostrich lab: ${L(ST_TEXT[rs.st].name)}`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetGame();
    tab = next; $('#float').replaceChildren(); parts.length = 0; windSound(false);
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('鴕鳥逆襲', 'The ostrich strikes back')}</p>
          <h1>${T('鴕鳥<em>草原快跑</em>', 'Ostrich <em>savanna sprint</em>')}</h1>
          <p class="sub">${T('被獅子追了！左腳、右腳踩著節奏逃跑：一步跨更遠，或每秒多踩幾步，速度會怎麼變？再用翅膀急轉彎、守護一窩混著別人的蛋。', 'A lion is after you! Run on a left-right rhythm: does a longer stride or more steps per second make you faster? Then swerve with your wings and guard a nest full of other hens’ eggs.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="game" aria-selected="${tab === 'game'}"><span class="n">1</span><span class="t">🐦 ${T('草原快跑', 'Savanna sprint')}<small>${T('步幅×步頻、翅膀急轉彎、守巢、時速 70', 'Stride × steps, wing turns, nest, 70 km/h')}</small></span></button>
          <button type="button" role="tab" data-tab="lab" aria-selected="${tab === 'lab'}"><span class="n">2</span><span class="t">🔬 ${T('鴕鳥研究站', 'Ostrich lab')}<small>${T('兩腳的節奏、抗體口罩、頭埋沙、索馬利鴕鳥', 'Rhythm, antibody mask, head in sand, Somali ostrich')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，動物畫得比較大', 'Illustration; animals enlarged')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('鴕鳥的三個秘密', 'Three ostrich secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🦶</div><h3>${T('雙腳跑車', 'A two-legged racer')}</h3><p>${T('<b>速度＝步幅 × 步頻</b>。鴕鳥一步可以跨 3～5 公尺，每隻腳只有<b>兩根腳趾</b>，衝刺<b>時速 70 公里</b>，還能一直用時速 50 公里跑。跑步時張開<b>翅膀當方向舵</b>急轉彎；跑不掉才用強壯的腳往前<b>踢</b>。', '<b>Speed = stride × steps per second</b>. An ostrich covers 3–5 m per stride on feet with only <b>two toes</b>, sprints at <b>70 km/h</b> and can keep up 50 km/h. It spreads its <b>wings as rudders</b> to turn sharply, and only <b>kicks</b> forward with its powerful legs when it cannot get away.')}</p></article>
            <article><div class="ico">👀</div><h3>${T('草原雷達和共同的巢', 'Savanna radar and a shared nest')}</h3><p>${T('鴕鳥的眼睛大約 5 公分，是<b>陸地動物最大的眼睛</b>。好幾隻母鴕鳥把蛋下在<b>同一個巢</b>，主要的媽媽認得自己的蛋，把別人多的蛋推出去。鴕鳥<b>不會</b>把頭埋進沙子，那是在用嘴<b>翻蛋</b>。', 'An ostrich’s eye is about 5 cm across, the <b>largest of any land animal</b>. Several hens lay in <b>one shared nest</b>, and the main mother knows her own eggs and pushes extra eggs out. Ostriches <b>do not</b> bury their heads in sand; they are <b>turning their eggs</b>.')}</p></article>
            <article><div class="ico">😷</div><h3>${T('抗體口罩和新物種', 'Antibody masks and a new species')}</h3><p>${T('日本科學家從<b>鴕鳥蛋黃</b>取出大量抗體，做成會讓新冠病毒<b>發光</b>的口罩濾片（2021）。2014 年，脖子藍灰色的<b>索馬利鴕鳥</b>被認定是另一種鴕鳥，現在是<b>易危</b>物種。', 'Japanese scientists collected lots of antibodies from <b>ostrich egg yolk</b> and made mask filters that make the COVID virus <b>glow</b> (2021). In 2014 the blue-grey-necked <b>Somali ostrich</b> was recognised as a separate species; it is now <b>Vulnerable</b>.')}</p></article>
          </div>
          <p class="more">${T('⚠️ 鴕鳥的踢非常危險，在動物園或牧場<b>不要靠近、不要餵牠</b>；遊戲裡的踢只是遊戲，<b>不要踢人或動物</b>。', '⚠️ An ostrich kick is very dangerous: at a zoo or farm <b>keep your distance and do not feed them</b>. The kicking is only a game: <b>never kick people or animals</b>.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：你也以為鴕鳥只會把頭埋進沙子裡嗎？牠們其實是草原上的格鬥家，跑得比機車還快，還能幫人類做出對抗病毒的口罩！', 'This experiment game goes with this episode of Science Good Listen: do you think ostriches just bury their heads in the sand? They are actually savanna fighters that outrun scooters and even help people make virus-fighting masks!')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的莽原島聽故事', 'Listen on Savanna Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); gameKey = ''; labKey = ''; padKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); else windSound(false); };
    canvas.onpointerdown = (e) => {
      ac();
      const r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (tab === 'game') {
        if (cg.stage === 'ready') { startGame(); return; }
        if (cg.stage !== 'play' || cg.demo || cg.auto) return;
        const s = cg.s;
        if (s.nest) {
          if (s.phase === 'arrange') { const hit = (cg.eggHits || []).map((h) => ({ h, d: Math.hypot(h.x - px, h.y - py) })).filter((q) => q.d < q.h.r).sort((a, b) => a.d - b.d)[0]; if (hit) press('tap', hit.h.id); }
          else press('kick', px < cw / 2 ? 'L' : 'R');
          return;
        }
        if (s.phase === 'graze') { const h = cg.lionHit; if (h && Math.hypot(h.x - px, h.y - py) < h.r * 1.6) press('spot'); else { cg.q.spot = false; floatText(T('那裡沒有獅子…', 'No lion there…'), px, py); tone('square', 260, 200, 0.12, 0.04); } return; }
        press('step', px < cw / 2 ? 'L' : 'R');
        return;
      }
      const [vx2, vy2] = toView(e);
      if (rs.st === 'mask') { const f = (cg.filterHits || []).find((q) => vx2 >= q.x && vx2 <= q.x + q.w && vy2 >= q.y && vy2 <= q.y + q.h); if (f) maskLight(f.id); }
      else if (rs.st === 'myth') { rs.zoomOn = !rs.zoomOn; pop(600, 0.08); renderPanel(); }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：← → 左右腳（守巢：左右踢）、空白鍵 翅膀／發現獅子／排好了
  const KEY_L = ['ArrowLeft', 'a', 'A', 'f', 'F'], KEY_R = ['ArrowRight', 'd', 'D', 'j', 'J'], KEY_A = [' ', 'Enter', 'ArrowUp', 'w', 'W'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (tab !== 'game') return;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, .levels, .dex, details')) return;
    const isBtn = t.closest && t.closest('button');
    if (cg.stage === 'play' && !cg.demo && !cg.auto) {
      const nest = cg.s.nest;
      if (KEY_L.includes(e.key)) { e.preventDefault(); if (!e.repeat) press(nest ? 'kick' : 'step', 'L'); }
      else if (KEY_R.includes(e.key)) { e.preventDefault(); if (!e.repeat) press(nest ? 'kick' : 'step', 'R'); }
      else if (KEY_A.includes(e.key) && (onBody || !isBtn || e.key === 'ArrowUp')) { e.preventDefault(); if (!e.repeat) press('act'); }
    } else if (cg.stage === 'ready' && onBody && KEY_A.includes(e.key)) { startGame(); e.preventDefault(); }
  });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'game') { stepGame(dt); if (cg.s.nest) drawNestGame(); else { moveCam(dt); drawRunGame(); } }
    else {
      rs.t += dt; stepParts(dt); fitView(); screen(); ctx.fillStyle = '#1a1408'; ctx.fillRect(0, 0, cw, ch);
      view();
      if (rs.st === 'gait') drawGait(dt); else if (rs.st === 'mask') drawMask(); else if (rs.st === 'myth') drawMyth(dt); else drawSomali();
      drawParts(); updateLab();
    }
    screen();
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetGame(); }
  const qlang = /[?&]lang=en\b/.test(location.search); if (qlang) lang = 1;
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__stridel = { cg, rs, M, startGame, retry, demo, selectLevel, setTab, setStation, press, gaitSet, gaitQuiz, maskStep, maskLight, mythAnswer, birdAnswer,
    play(i) { if (tab !== 'game') setTab('game'); if (cg.stage === 'play') resetGame(); if (i !== undefined && M.LEVELS[i]) { cg.lv = i; for (let j = 0; j <= i; j++) autoUnlocked.add(j); } resetGame(); startGame('auto'); renderPanel(); }, get records() { return records; }, get best() { return best; }, get tab() { return tab; } };
})();
