'use strict';
// 候鳥大遷徙——變成一隻候鳥，看太陽、星星、地磁和河流找到過冬的濕地（候鳥大遷徙），再到蜂巢讀懂蜜蜂的搖擺舞（蜜蜂搖擺舞）。規則和數字來自 birdnav-model.js。
(() => {
  const C = window.CONFIG, M = window.BirdnavModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'fly';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const D2R = Math.PI / 180;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const vib = (p) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(p); } catch { /* 沒有震動也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    sun: { ico: '☀️', name: ['太陽羅盤', 'The sun compass'], short: ['太陽', 'Sun'] },
    star: { ico: '🌟', name: ['星星羅盤', 'The star compass'], short: ['星星', 'Stars'] },
    mag: { ico: '🧲', name: ['陰天＋側風', 'Clouds and a crosswind'], short: ['地磁', 'Magnetic'] },
    storm: { ico: '⚡', name: ['磁暴＋半路吃飯', 'Magnetic storm and a food stop'], short: ['磁暴', 'Storm'] },
    godwit: { ico: '🪶', name: ['斑尾鷸 B6：11 天不停飛', 'Godwit B6: 11 days nonstop'], short: ['斑尾鷸', 'Godwit'] },
  };
  const READY = {
    sun: ['秋天到了，要往<b>南</b>飛去過冬！按住 <b>◀ ▶</b>（或按住畫面左右邊）轉彎。把 <b>☀️ 太陽</b>放進<b>橘色框框</b>就是往南。太陽會移動，<b>框框也會跟著走</b>喔！最後沿著<b>河流</b>找到濕地。', 'Autumn is here, so fly <b>south</b> for the winter! Hold <b>◀ ▶</b> (or hold the left or right side of the screen) to turn. Keep the <b>☀️ sun</b> in the <b>orange frame</b> and you are flying south. The sun moves, so <b>the frame moves too</b>! At the end, follow the <b>river</b> to the wetland.'],
    star: ['晚上沒有太陽，很多小鳥在夜裡遷徙。所有星星都繞著<b>北極星</b>轉，它幾乎不動。讓北極星待在<b>你背後的橘色框框</b>。小心，<b>最亮的那顆不是北極星</b>！', 'There is no sun at night, and many small birds migrate in the dark. All the stars wheel around the <b>North Star</b>, which hardly moves. Keep the North Star in the <b>orange frame behind you</b>. Careful: <b>the brightest star is not the North Star</b>!'],
    mag: ['陰天，太陽和星星都看不到！你還有<b>地磁感覺</b>：紫色的線是地球的<b>磁力線</b>，<b>🧲</b> 指向北方。還有<b>側風</b>會把你吹歪：看白色的<b>航跡</b>，機頭要往風吹來的方向偏一點。', 'Clouds hide the sun and stars! But you can still <b>sense the magnetic field</b>: the purple lines are Earth’s <b>magnetic field lines</b>, and <b>🧲</b> points north. A <b>crosswind</b> will push you sideways too: watch your white <b>track</b> and point your beak a little into the wind.'],
    storm: ['今天要飛很遠，<b>體力不夠一次飛到底</b>。半路有一片<b>濕地</b>，飛過去按 <b>🛬</b> 降落吃東西。後面會有<b>磁暴</b>，🧲 會亂跳，那時候要等<b>太陽從雲縫露臉</b>再對方向。', 'A long flight today, and <b>you do not have enough energy to do it in one go</b>. Halfway there is a <b>wetland</b>: fly over it and press <b>🛬</b> to land and eat. Later comes a <b>magnetic storm</b> that makes 🧲 jump around, so wait for the <b>sun to peek through the clouds</b> to check your direction.'],
    godwit: ['真實紀錄！2022 年 10 月，出生才幾個月的<b>斑尾鷸 B6</b>，從<b>阿拉斯加</b>不停飛到<b>澳洲的塔斯馬尼亞</b>：11 天、大約 13,560 公里，大海上<b>沒地方降落</b>。白天看太陽、晚上看星星、陰天靠地磁，避開 <b>⛈️ 雷雨雲</b>，順風會幫你省力！', 'A real record! In October 2022 a <b>bar-tailed godwit called B6</b>, only a few months old, flew nonstop from <b>Alaska</b> to <b>Tasmania in Australia</b>: 11 days and about 13,560 km, with <b>nowhere to land</b> on the ocean. Use the sun by day, the stars by night and the magnetic sense under clouds, dodge the <b>⛈️ thunderstorms</b>, and let tailwinds save your energy!'],
  };
  const FAIL = {
    east: ['<b>迷路了！</b>你飛到東邊太遠的地方，找不到航線了。', '<b>Lost!</b> You drifted too far east and lost the route.'],
    west: ['<b>迷路了！</b>你飛到西邊太遠的地方，找不到航線了。', '<b>Lost!</b> You drifted too far west and lost the route.'],
    north: ['<b>你往北飛回去了！</b>冬天要來了，北邊好冷 🥶', '<b>You flew back north!</b> Winter is coming and it is freezing up there 🥶'],
    tired: ['<b>飛不動了！</b>體力用完，只好找地方降落……', '<b>Out of energy!</b> Your wings are too tired, so you have to come down…'],
    over: ['<b>飛過頭了！</b>錯過了要降落的濕地。', '<b>You overshot!</b> You flew right past the wetland.'],
  };
  function fixText(res, id) {
    if (res === 'north') return T('改進：一起飛就先找線索，把它放進<b>框框</b>再往前飛。', 'Fix: as soon as you take off, find your cue and put it in its <b>frame</b> before flying on.');
    if (res === 'over') return T('改進：快到時看<b>河流</b>，沿著河找到<b>發光的濕地</b>。', 'Fix: near the end, look for the <b>river</b> and follow it to the <b>glowing wetland</b>.');
    if (res === 'tired') return id === 'storm' ? T('改進：飛到<b>濕地</b>上面按 <b>🛬</b> 降落，吃飽再飛。', 'Fix: fly over the <b>wetland</b> and press <b>🛬</b> to land, then take off again when you are full.')
      : id === 'godwit' ? T('改進：不要繞路，<b>避開 ⛈️ 雷雨雲</b>（在裡面很耗力）。', 'Fix: do not wander, and <b>steer around the ⛈️ thunderstorms</b> (they drain your energy).')
        : T('改進：直直飛，不要繞路。', 'Fix: fly straight and do not wander.');
    return {
      sun: T('改進：太陽會移動！<b>一直把 ☀️ 留在橘色框框裡</b>，框框動了你也要跟著轉。', 'Fix: the sun moves! <b>Keep ☀️ inside the orange frame all the time</b>, and turn with it when the frame moves.'),
      star: T('改進：北極星是<b>不會動</b>的那顆，其他星星都繞著它轉（最亮那顆也在繞圈）。', 'Fix: the North Star is the one that <b>does not move</b>; all the others circle around it, even the brightest one.'),
      mag: T('改進：看白色的航跡。風從西邊吹來，機頭就<b>往西多偏一點</b>，讓航跡沿著磁力線往南。', 'Fix: watch your white track. The wind blows from the west, so point your beak <b>a bit further west</b> to keep your track going south along the field lines.'),
      storm: T('改進：磁暴時 🧲 會亂跳，<b>等 ☀️ 露臉</b>再對方向，中間盡量直直飛。', 'Fix: in a magnetic storm 🧲 jumps around, so <b>wait for ☀️ to show</b> and line up with it, flying straight in between.'),
      godwit: T('改進：天空換了就換線索：白天 ☀️、晚上 ✦、陰天 🧲。信風往西吹的時候，機頭要往東偏一點。', 'Fix: when the sky changes, switch cues: ☀️ by day, ✦ at night, 🧲 under clouds. When the trade winds push you west, point your beak a bit east.'),
    }[id];
  }
  const CLEAR = {
    sun: ['<b>到了！</b>你用的是<b>太陽羅盤</b>：太陽一直在移動，所以要配合時間調整角度。鳥和帝王斑蝶身體裡都有<b>生理時鐘</b>來幫忙。', '<b>You made it!</b> You used a <b>sun compass</b>: the sun keeps moving, so the angle has to change with the time of day. Birds and monarch butterflies have a <b>body clock</b> to help.'],
    star: ['<b>到了！</b>星星整晚都繞著北極星轉。科學家發現，小靛藍彩鵐會看<b>夜空轉的中心</b>，學會哪邊是北方。', '<b>You made it!</b> All night the stars turn around the North Star. Scientists found that young indigo buntings watch the <b>centre the night sky turns around</b> to learn where north is.'],
    mag: ['<b>到了！</b>地球像一塊大磁鐵。很多動物可以感覺<b>磁場</b>，陰天也能找方向；有風的時候還要修正被吹歪的航線。', '<b>You made it!</b> Earth is like a giant magnet. Many animals can sense the <b>magnetic field</b> and find their way under clouds, but in wind they must also correct for being blown sideways.'],
    storm: ['<b>到了！</b>科學家用氣象雷達發現，太空天氣很糟（磁暴）的時候，晚上遷徙的鳥比較少。一個線索壞了，就換另一個！', '<b>You made it!</b> Using weather radar, scientists found fewer birds migrating at night during severe space weather (magnetic storms). When one cue fails, switch to another!'],
    godwit: ['<b>你完成了斑尾鷸 B6 的大旅程！</b>2022 年 10 月中，B6 從阿拉斯加出發，11 天後降落在塔斯馬尼亞東北邊的安森斯灣，中間一次都沒停。', '<b>You finished godwit B6’s great journey!</b> In mid-October 2022, B6 left Alaska and 11 days later landed at Ansons Bay in north-east Tasmania without stopping once.'],
  };
  const CARD = {
    monarch: { ico: '🦋', name: ['帝王斑蝶接力', 'The monarch relay'], date: ['好幾代', 'Generations'], how: ['過第 1 關', 'Clear level 1'],
      text: ['北美的帝王斑蝶秋天往南飛到墨西哥，用的也是<b>會看時間的太陽羅盤</b>，時鐘藏在<b>觸角</b>裡。夏天的斑蝶只活幾週，要好幾代接力往北；秋天出生的「超級世代」可以活到大約 8 個月，一口氣飛到墨西哥過冬。', 'North American monarch butterflies fly south to Mexico in autumn with a <b>time-keeping sun compass</b> too, and the clock sits in their <b>antennae</b>. Summer monarchs live only a few weeks, so several generations relay northwards; the autumn “super generation” can live about 8 months and makes the whole trip to Mexico.'] },
    bunting: { ico: '✨', name: ['學會北極星', 'Learning the pole star'], date: ['1970', '1970'], how: ['過第 2 關', 'Clear level 2'],
      text: ['科學家艾姆倫把小靛藍彩鵐養在天文館的星空下。牠們會看<b>星空繞著哪一點轉</b>，學會那裡是北方；天文館改成繞著別顆星轉，牠們就把那顆星當成北方。', 'Scientist Stephen Emlen raised young indigo buntings under a planetarium sky. They learned that <b>the point the sky turns around</b> is north; when the planetarium sky turned around a different star, they treated that star as north.'] },
    robin: { ico: '🔮', name: ['知更鳥的量子羅盤？', 'A quantum compass?'], date: ['2021', '2021'], how: ['過第 3 關', 'Clear level 3'],
      text: ['歐洲知更鳥（歐亞鴝）的眼睛裡有一種感光的蛋白質<b>隱花色素 CRY4</b>。2021 年的實驗發現，它照到光時的化學反應會被磁場影響。<b>科學家認為可能</b>這就是鳥「看見」磁場的方法（有點像鋼鐵人頭盔裡的畫面），但還沒有在活的鳥眼睛裡證實。', 'European robins have a light-sensing protein called <b>cryptochrome 4 (CRY4)</b> in their eyes. In 2021, experiments found that its chemistry under light is affected by magnetic fields. <b>Scientists think it may be</b> how birds “see” the magnetic field (a bit like Iron Man’s helmet display), but this has not yet been shown inside a living bird’s eye.'] },
    turtle: { ico: '🐢', name: ['海龜和鯨魚', 'Turtles and whales'], date: ['磁地圖', 'Magnetic map'], how: ['過第 4 關', 'Clear level 4'],
      text: ['剛孵出來、還沒去過大海的小蠵龜，就會把不同地方的<b>磁場</b>當成地圖記號，決定往哪邊游。鯨魚呢？科學家發現，太陽風暴帶來很多無線電雜訊的日子，<b>灰鯨比較常擱淺</b>，懷疑牠們的磁感被干擾；但這只是兩件事常常一起發生，<b>還沒證實</b>。', 'Loggerhead hatchlings that have never been in the ocean already treat the <b>magnetic field</b> of different places as map signs that tell them which way to swim. And whales? Scientists found that <b>grey whales strand more often</b> on days when solar storms bring lots of radio noise, and suspect their magnetic sense is disturbed. But the two only happen together; it is <b>not proven</b>.'] },
    godwit: { ico: '🪶', name: ['斑尾鷸 B6', 'Godwit B6'], date: ['2022/10', '2022/10'], how: ['過第 5 關', 'Clear level 5'],
      text: ['2022 年 10 月，出生才幾個月的斑尾鷸 B6 背著衛星追蹤器，從阿拉斯加不停飛到塔斯馬尼亞，11 天大約 13,560 公里，創下鳥類不停飛最遠的紀錄。牠出發前吃得胖胖的，脂肪就是燃料。', 'In October 2022 godwit B6, only a few months old and wearing a satellite tag, flew nonstop from Alaska to Tasmania: about 13,560 km in 11 days, a record for the longest nonstop bird flight. It fattened up before leaving, and the fat was its fuel.'] },
    pigeon: { ico: '🕊️', name: ['信鴿走公路', 'Pigeons follow roads'], date: ['2004', '2004'], how: ['迷路一次', 'Get lost once'],
      text: ['牛津大學用 GPS 追蹤信鴿，發現牠們飛熟悉的路線回家時，常常<b>沿著公路、鐵路和河流</b>飛，到了圓環還會跟著轉彎！記住地標，也是一種找路的方法。', 'Oxford scientists tracked homing pigeons with GPS and found that on familiar trips they often follow <b>roads, railways and rivers</b>, even turning at roundabouts! Remembering landmarks is another way to find the way.'] },
    crow: { ico: '🐦‍⬛', name: ['烏鴉記得臉', 'Crows remember faces'], date: ['2006 起', 'From 2006'], how: ['失敗過，再過同一關', 'Clear a level you failed before'],
      text: ['華盛頓大學的科學家戴著一個「危險面具」抓烏鴉、套上腳環再放走。好幾年以後，烏鴉看到這個面具還是會大叫、圍過來罵，<b>連沒被抓過的烏鴉也學會了</b>。跟你一樣：記得上次哪裡出錯！', 'University of Washington scientists wore a “dangerous” mask while catching crows to put rings on their legs, then let them go. Years later the crows still screamed and mobbed anyone wearing that mask, and <b>even crows that were never caught learned to do it</b>. Just like you: remember what went wrong last time!'] },
    bee: { ico: '🐝', name: ['蜜蜂的舞', 'The bee dance'], date: ['1973', '1973'], how: ['完成蜜蜂搖擺舞', 'Finish the bee dance'],
      text: ['奧地利科學家<b>馮·弗里施</b>解開了蜜蜂搖擺舞的祕密：舞的方向告訴同伴「花在太陽的哪一邊」，搖擺多久告訴同伴「花有多遠」。他在 1973 年得到諾貝爾獎。', 'Austrian scientist <b>Karl von Frisch</b> cracked the secret of the waggle dance: the direction of the dance tells nestmates which side of the sun the flowers are, and how long the bee waggles tells them how far. He won a Nobel Prize in 1973.'] },
  };

  // ---------- 狀態 ----------
  let cards = load('kidsci-birdnav-cards', []).filter((k) => CARD[k]);
  let best = load('kidsci-birdnav-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let beeSave = load('kidsci-birdnav-bee', {}); if (typeof beeSave !== 'object' || !beeSave || Array.isArray(beeSave)) beeSave = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => (best[i] || 0) > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const fg = { lv: 0, s: M.start(0), stage: 'ready', held: { L: false, R: false, cv: 0 }, keys: { L: false, R: false }, landReq: false, demo: false, auto: false, tries: 1, failed: {}, result: null, stars: 0, newBest: false, trail: [], trailT: 0, acc: 0, endT: 0, fresh: null, showCard: null, lastSky: '', lastPolaris: true, said: {} };
  const bz = { r: Math.min(M.ROUNDS.length - 1, beeSave.r || 0), stage: 'play', pin: null, ok: null, honey: beeSave.honey || 0, set: { angle: 0, sec: 0 }, waggling: false, wagT: 0, anim: 0, fly: null, t0: 0, blooms: [], done: !!beeSave.done, rot: false };
  function unlock(id) {
    if (cards.includes(id)) return false;
    cards.push(id); fg.fresh = id; save('kidsci-birdnav-cards', cards);
    return true;
  }

  // ---------- 聲音 ----------
  const audio = { on: true, ctx: null, out: null, noise: null, roar: null, buzz: null };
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
        for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; lo = (lo + 0.02 * w) / 1.02; d[i] = lo * 3.2 + w * 0.25; }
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
  const pop = (f = 520, g = 0.14) => tone('sine', f, f * 0.35, 0.2, g);
  const ding = () => { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); };
  /** 小鳥叫：兩三聲往上滑的口哨。 */
  function chirp(k = 1) { for (let i = 0; i < 2 + (k > 1 ? 2 : 0); i++) tone('sine', 2200 + rnd(400), 3600 + rnd(600), 0.09, 0.06, i * 0.13); }
  const flap = () => burst('bandpass', 700, 300, 0.12, 0.08, 0, 1.2);
  /** 持續的風聲：level 0 就關掉。 */
  function setRoar(level, cutoff = 400) {
    const a = level > 0 ? ac() : audio.ctx; if (!a || !audio.noise) return;
    const t = a.currentTime;
    if (!audio.roar) {
      if (level <= 0) return;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'lowpass'; g.gain.value = 0.0001;
      src.connect(f).connect(g).connect(audio.out); src.start();
      audio.roar = { src, f, g };
    }
    audio.roar.g.gain.setTargetAtTime(Math.max(0.0001, level), t, 0.2);
    audio.roar.f.frequency.setTargetAtTime(cutoff, t, 0.2);
  }
  /** 蜜蜂嗡嗡聲（搖擺的時候）。 */
  function setBuzz(on) {
    const a = on ? ac() : audio.ctx; if (!a) return;
    if (!audio.buzz) {
      if (!on) return;
      const o = a.createOscillator(), g = a.createGain(), lfo = a.createOscillator(), dg = a.createGain();
      o.type = 'sawtooth'; o.frequency.value = 230; g.gain.value = 0.0001; lfo.frequency.value = 14; dg.gain.value = 0;
      lfo.connect(dg).connect(g.gain); o.connect(g).connect(audio.out); o.start(); lfo.start();
      audio.buzz = { o, g, dg };
    }
    const t = a.currentTime;
    audio.buzz.g.gain.setTargetAtTime(on ? 0.035 : 0.0001, t, 0.03);
    audio.buzz.dg.gain.setTargetAtTime(on ? 0.025 : 0, t, 0.03);
  }
  let buzzing = false;
  function buzz(on) { if (on !== buzzing) { buzzing = on; setBuzz(on); } }
  function stopSounds() { setRoar(0); setBuzz(false); buzzing = false; }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopSounds(); });

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height); narrow = cw < 420;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
  }
  const screen = () => ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  function text(t, x, y, { size = 13, color = '#fff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)', base = 'middle' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = base; ctx.lineJoin = 'round';
    if (outline) { ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(t, x, y); }
    ctx.fillStyle = color; ctx.fillText(t, x, y);
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
  function floatText(t, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const live = [...box.children];
    const same = live.find((el) => el.dataset.t === t);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; clearTimeout(same._t); same._t = setTimeout(() => same.remove(), 1600); return; }
    const el = document.createElement('span');
    el.dataset.t = t; el.textContent = t; if (big) el.className = 'big';
    el.style.left = `${clamp(x, 100, cw - 100)}px`; el.style.top = `${clamp(y, 70, ch - 60) + live.length * 38}px`;
    box.append(el); el._t = setTimeout(() => el.remove(), 1600);
  }
  // 粒子（螢幕座標）
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 400) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 260 * dt; p.vx *= 1 - dt * 1.5; } else if (p.kind === 'snow') { p.vx += rnd(-20, 20) * dt; } else if (p.kind === 'feather') { p.vy += 30 * dt; p.vx *= 1 - dt; }
    }
  }
  function drawParts() {
    screen();
    for (const p of parts) {
      const a = p.life / p.max;
      ctx.globalAlpha = Math.min(1, a * 2);
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
      else if (p.kind === 'snow') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'feather') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col || '#f3e6cf'; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.35, 0, 0, 7); ctx.fill(); ctx.restore(); }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col || '#ffe27a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y, n = 90) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0), v = rnd(120, 420); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
    for (let i = 0; i < 24; i++) { const a = rnd(6.28), v = rnd(60, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.8)); }
  }

  // ---------- 玩法一：候鳥大遷徙 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(fg.lv);
  let world = null;   // 這一關的地圖（樹林、湖、山、城鎮、河流、海岸）
  function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function makeWorld(i) {
    const l = M.level(i), R = mulberry(1234 + i * 77), g = M.goal(l), ocean = l.id === 'godwit';
    const blobs = [];
    const span = ocean ? [-180, 110] : [-110, 110];
    for (let k = 0; k < (ocean ? 50 : 230); k++) {
      const y = 30 - R() * (l.len + 90), x = span[0] + R() * (span[1] - span[0]);
      if (Math.hypot(x - g.x, y - g.y) < 12) continue;
      if (ocean) { if (y < 8 && y > -l.len + 16) blobs.push({ x, y, r: 0.8 + R() * 2.4, kind: 'island' }); continue; }
      if (y < -l.len - 10) continue;
      const u = R(), kind = u < 0.36 ? 'forest' : u < 0.62 ? 'field' : u < 0.74 ? 'lake' : u < 0.88 ? 'mount' : 'town';
      blobs.push({ x, y, r: kind === 'town' ? 1.6 + R() * 1.8 : kind === 'lake' ? 1.5 + R() * 3 : kind === 'mount' ? 1.8 + R() * 2.4 : 2.2 + R() * 4, kind, a: R() * 6.28, s: R() });
    }
    // 河流：從北邊彎彎曲曲流到目的地的濕地，再流進海
    const river = [];
    if (!ocean) {
      const side = l.goalX >= 0 ? 1 : -1;
      for (let k = 0; k <= 40; k++) {
        const f = k / 40, y = -l.len * 0.68 + (-l.len - 12 - -l.len * 0.68) * f;
        const base = g.x + side * 26 * (1 - Math.min(1, f / 0.82)) ** 1.5;
        river.push({ x: base + Math.sin(f * 17 + i) * 2.4 * (1 - f * 0.6), y });
      }
    }
    return { blobs, river, ocean, coastY: -l.len - 10, R };
  }
  const STARS_BG = Array.from({ length: 150 }, (_, k) => ({ rho: 0.05 + Math.sqrt(Math.random()) * 2.1, phi: Math.random() * 6.28, m: Math.random() }));
  // 北斗七星（指極星的延長線指向北極星）、仙后座 W；座標是「以北極星為中心」的極座標（倍數×環半徑、角度）
  const DIPPER = [[0.42, 0], [0.55, 0.12], [0.64, 0.33], [0.72, 0.46], [0.86, 0.5], [0.98, 0.56], [1.08, 0.68]].map(([r, a]) => ({ r, a }));
  const CASS = [[0.5, Math.PI], [0.58, Math.PI + 0.22], [0.52, Math.PI + 0.42], [0.62, Math.PI + 0.6], [0.56, Math.PI + 0.82]].map(([r, a]) => ({ r, a }));
  const DECOY = { r: 0.62, a: 2.0 };   // 很亮的星（不是北極星），也繞著北極星轉
  const CROSS = [[0.32, 0], [0.18, 0.05], [0.25, -0.45], [0.25, 0.5]].map(([r, a]) => ({ r, a }));   // 南十字星：長的那條指向南天極
  let roarOn = false;
  function resetFly() {
    world = makeWorld(fg.lv);
    Object.assign(fg, { s: M.start(fg.lv), stage: 'ready', endT: 0, demo: false, auto: false, acc: 0, stars: 0, newBest: false, landReq: false, trail: [], trailT: 0, said: {}, lastSky: '', lastPolaris: true });
    fg.held = { L: false, R: false, cv: 0 }; fg.keys = { L: false, R: false };
    parts.length = 0; setRoar(0); roarOn = false; $('#float')?.replaceChildren();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || fg.stage === 'fly' || !M.LEVELS[i]) return;
    ac(); fg.lv = i; fg.tries = 1; fg.showCard = null; resetFly(); pop(560, 0.1); renderPanel();
  }
  function scrollToGame() { const r = $('.tabs').getBoundingClientRect(), st = $('.stage').getBoundingClientRect(); if (matchMedia('(max-width: 860px)').matches ? Math.abs(r.top) > 4 : st.bottom > innerHeight + 2 && r.top > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }   // 桌機：畫面下面被切掉時也捲上來
  function startFly(demo = false) {
    if (fg.stage === 'fly') return;
    ac(); if (fg.stage !== 'ready') resetFly();
    fg.demo = !!demo; fg.stage = 'fly'; fg.showCard = null; fg.fresh = null;
    chirp(); flap(); renderPanel(); scrollToGame();
  }
  function retry() { if (fg.stage === 'fly') return; fg.tries++; resetFly(); startFly(); }
  function demo() { if (fg.stage === 'fly') return; resetFly(); startFly(true); }
  function landBtn() { if (fg.stage !== 'fly' || fg.demo || fg.auto) return; ac(); fg.landReq = true; }
  function finish(res) {
    const s = fg.s; fg.endT = 0; setRoar(0); roarOn = false;
    fg.held = { L: false, R: false, cv: 0 }; fg.keys = { L: false, R: false };
    if (res === 'home') {
      fg.stage = 'home'; fg.stars = M.stars(s, fg.lv);
      confetti(cw / 2, ch * 0.5); ding(); chirp(2); setTimeout(() => ding(), 240); setTimeout(() => chirp(2), 600); vib([60, 40, 60, 40, 160]);
      floatText(T('到家了！', 'Home at last!'), cw / 2, ch * 0.3, true);
      if (!fg.demo) {
        fg.newBest = fg.stars > (best[fg.lv] || 0);
        if (fg.newBest) { best[fg.lv] = fg.stars; save('kidsci-birdnav-stars', best); }
        const id = M.CARDS.find((c) => c.how === `lv${fg.lv}`)?.id;
        if (id) unlock(id);
        if (fg.failed[fg.lv] && !fg.auto) unlock('crow');   // 失敗過、再過同一關：像烏鴉一樣記得上次哪裡出錯
      }
    } else {
      fg.stage = 'fail'; fg.result = res;
      tone('triangle', 600, 180, 0.6, 0.14); setTimeout(() => tone('sine', 300, 140, 0.35, 0.12), 320); vib([80, 50, 120]);
      if (res === 'north') for (let i = 0; i < 70; i++) puff(rnd(cw), rnd(-40, ch * 0.4), rnd(-20, 20), rnd(30, 80), 'snow', rnd(1.5, 3.5), rnd(2, 4));
      else for (let i = 0; i < 12; i++) puff(cw / 2, ch * 0.56, rnd(-90, 90), rnd(-120, -20), 'feather', rnd(4, 8), rnd(1.2, 2.2));
      floatText(res === 'tired' ? T('😵‍💫 飛不動了…', '😵‍💫 Too tired…') : res === 'north' ? T('🥶 好冷！', '🥶 Brrr!') : res === 'over' ? T('🌊 飛過頭了！', '🌊 Overshot!') : T('❓ 這裡是哪裡？', '❓ Where am I?'), cw / 2, ch * 0.3, true);
      if (!fg.demo && !fg.auto) { fg.failed[fg.lv] = true; unlock('pigeon'); }
    }
    fg.result = res; renderPanel();
  }
  function stepFly(dt) {
    stepParts(dt);
    const l = lvNow();
    if (fg.stage === 'fly') {
      const held = fg.held, keys = fg.keys;
      const turn = (held.L || keys.L || held.cv < 0 ? -1 : 0) + (held.R || keys.R || held.cv > 0 ? 1 : 0);
      const inp = fg.demo || fg.auto ? M.autopilot(fg.s, fg.lv) : { turn, land: fg.landReq };
      fg.landReq = false;
      fg.acc += dt;
      let first = true;
      while (fg.acc >= DT && fg.stage === 'fly') {
        fg.acc -= DT;
        const before = fg.s;
        fg.s = M.step(fg.s, first ? inp : { ...inp, land: false }, DT, fg.lv); first = false;
        if (fg.s.rest !== before.rest) { if (fg.s.rest) { ding(); chirp(); floatText(T('🛬 降落吃東西！', '🛬 Landed to eat!'), cw / 2, ch * 0.4); } else { flap(); floatText(T('🛫 起飛！', '🛫 Take off!'), cw / 2, ch * 0.4); } renderPanel(); }
        if (fg.s.inStorm && !before.inStorm) { shake = 0.4; burst('lowpass', 300, 60, 1, 0.4); vib(60); }
        if (fg.s.res) { finish(fg.s.res); break; }
      }
      const s = fg.s;
      fg.trailT += dt;
      if (fg.trailT > 0.12 && !s.rest) { fg.trailT = 0; fg.trail.push({ x: s.x, y: s.y }); if (fg.trail.length > 90) fg.trail.shift(); }
      if (Math.random() < dt * 1.3 && !s.rest) flap();
      // 天空變了：提醒換線索
      const c = M.cues(l, s), key = `${c.kind}${c.storm ? 's' : ''}`;
      if (key !== fg.lastSky) {
        if (fg.lastSky) {
          const msg = c.storm ? T('⚡ 磁暴！🧲 亂跳了', '⚡ Storm! 🧲 is jumpy') : c.kind === 'sun' ? T('☀️ 天亮了：看太陽', '☀️ Day: use the sun') : c.kind === 'night' ? (c.cross ? T('🌌 晚上：找南十字星', '🌌 Night: find the Cross') : T('🌙 晚上：找北極星', '🌙 Night: North Star')) : T('☁️ 陰天：用地磁', '☁️ Cloudy: use 🧲');
          floatText(msg, cw / 2, ch * 0.36, true); pop(700, 0.1);
        }
        fg.lastSky = key;
      }
      if (l.id === 'godwit' && c.kind === 'night' && fg.lastPolaris && c.cross) { fg.lastPolaris = false; floatText(T('過了赤道，北極星不見了！', 'No North Star past the equator!'), cw / 2, ch * 0.3); }
      const wind = M.windAt(l, s.x, s.y, s.t), wv = Math.hypot(wind.x, wind.y);
      if (wv > 1 && !s.rest) { if (!roarOn) roarOn = true; setRoar(0.04 + wv * 0.03, 300 + wv * 120); } else if (roarOn) { roarOn = false; setRoar(0); }
    } else if (fg.stage === 'home' || fg.stage === 'fail') fg.endT += dt;
    updateFly();
  }

  // 世界座標 → 螢幕：鳥在 (bx, by)，鳥頭朝上（地圖跟著鳥轉）
  let FC = { cx: 0, cy: 0, U: 8, R: 100 };
  function flyFrame() {
    const U = clamp(Math.min(cw, ch) / 46, 6, 15);
    FC = { cx: cw / 2, cy: ch * 0.55, U, R: Math.min(cw * 0.42, ch * 0.36) };
  }
  function worldXf(bx, by, h) {
    const j = shake > 0 ? 5 * Math.min(1, shake * 3) : 0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.translate(FC.cx + rnd(-j, j), FC.cy + rnd(-j, j)); ctx.rotate(-h * D2R); ctx.scale(FC.U, -FC.U); ctx.translate(-bx, -by);
  }
  /** 天空的方位角 az 在環上的螢幕位置。 */
  function ringPos(az, h, R = FC.R) { const r = (az - h) * D2R; return { x: FC.cx + Math.sin(r) * R, y: FC.cy - Math.cos(r) * R }; }
  function blob(b, night) {
    const { x, y, r } = b;
    if (b.kind === 'forest') { ctx.fillStyle = night ? '#16301e' : '#2f6b3a'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(x + Math.cos(b.a + k * 1.3) * r * 0.45, y + Math.sin(b.a + k * 1.3) * r * 0.45, r * 0.55, 0, 7); ctx.fill(); } }
    else if (b.kind === 'field') { ctx.save(); ctx.translate(x, y); ctx.rotate(b.a); ctx.fillStyle = night ? '#3a4423' : b.s > 0.5 ? '#c9b46a' : '#a6c25e'; ctx.fillRect(-r, -r * 0.6, r * 2, r * 1.2); ctx.restore(); }
    else if (b.kind === 'lake') { ctx.fillStyle = night ? '#1d3a5a' : '#4f8fc0'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.65, b.a, 0, 7); ctx.fill(); }
    else if (b.kind === 'mount') {
      ctx.fillStyle = night ? '#3a342c' : '#8a7a66'; ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, 7); ctx.fill();
      ctx.fillStyle = night ? '#6c7480' : '#eef3f6'; ctx.beginPath(); ctx.arc(x + r * 0.08, y + r * 0.08, r * 0.3, 0, 7); ctx.fill();
    } else if (b.kind === 'town') { ctx.fillStyle = night ? '#ffd27a' : '#9aa0a6'; for (let k = 0; k < 6; k++) ctx.fillRect(x + Math.cos(b.a + k) * r * 0.6 - 0.5, y + Math.sin(b.a + k * 1.7) * r * 0.6 - 0.5, 1, 1); }
    else if (b.kind === 'island') { ctx.fillStyle = night ? '#2e4a2a' : '#d9c38a'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = night ? '#1f3a20' : '#4f8f45'; ctx.beginPath(); ctx.arc(x, y, r * 0.6, 0, 7); ctx.fill(); }
  }
  function drawFly() {
    const l = lvNow(), s = fg.s, c = M.cues(l, s), night = c.kind === 'night', cloud = c.kind === 'cloud';
    flyFrame();
    const viewR = Math.hypot(cw, ch) / FC.U * 0.75;
    // 地面
    screen(); ctx.fillStyle = world.ocean ? (night ? '#0b2238' : '#1f5f8f') : (night ? '#1c2c1a' : '#6f9a4f'); ctx.fillRect(0, 0, cw, ch);
    worldXf(s.x, s.y, s.h);
    const g = M.goal(l);
    if (world.ocean) {
      // 阿拉斯加的海岸（起點北邊）、塔斯馬尼亞（終點南邊）
      ctx.fillStyle = night ? '#24361f' : '#7c9b5a';
      ctx.beginPath(); ctx.moveTo(-220, 12); for (let x = -220; x <= 140; x += 6) ctx.lineTo(x, 10 + Math.sin(x * 0.2) * 2.5); ctx.lineTo(140, 80); ctx.lineTo(-220, 80); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-220, -l.len - 3); for (let x = -220; x <= 140; x += 4) { const d = Math.abs(x - g.x); ctx.lineTo(x, -l.len - 3 + Math.sin(x * 0.3) * 1.5 + (d < 7 ? (7 - d) * 0.9 : 0)); } ctx.lineTo(140, -l.len - 120); ctx.lineTo(-220, -l.len - 120); ctx.fill();
      // 白色的浪
      ctx.strokeStyle = night ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.22)'; ctx.lineWidth = 0.25;
      for (let k = 0; k < 40; k++) { const wx = Math.floor(s.x / 12) * 12 + ((k * 37) % 120) - 60, wy = Math.floor(s.y / 12) * 12 + ((k * 53) % 120) - 60; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + 1.2, wy + 0.8, wx + 2.4, wy); ctx.stroke(); }
    } else {
      // 終點南邊的海
      ctx.fillStyle = night ? '#0b2238' : '#2f78ad';
      ctx.beginPath(); ctx.moveTo(-200, world.coastY); for (let x = -200; x <= 200; x += 5) ctx.lineTo(x, world.coastY + Math.sin(x * 0.25) * 1.6); ctx.lineTo(200, world.coastY - 200); ctx.lineTo(-200, world.coastY - 200); ctx.fill();
    }
    for (const b of world.blobs) if (Math.abs(b.x - s.x) < viewR + 8 && Math.abs(b.y - s.y) < viewR + 8) blob(b, night);
    // 河流
    if (world.river.length) {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = night ? '#24486e' : '#d9e8c8'; ctx.lineWidth = 2.4; ctx.beginPath(); world.river.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
      ctx.strokeStyle = night ? '#3c6fa3' : '#3f8fd0'; ctx.lineWidth = 1.3; ctx.stroke();
    }
    // 半路的濕地（第 4 關）
    const st = M.stopAt(l);
    if (st) wetland(st.x, st.y, st.r, night, s.rests === 0);
    wetland(g.x, g.y, g.r + 1, night, true, true);
    // 雷雨雲
    for (const [pp, sx, r] of l.storms || []) {
      const sy = -pp * l.len; if (Math.hypot(sx - s.x, sy - s.y) > viewR + r) continue;
      for (let k = 0; k < 7; k++) { const a = time * 0.4 + k * 0.9; ctx.fillStyle = `rgba(${night ? '40,44,60' : '70,76,92'},.8)`; ctx.beginPath(); ctx.arc(sx + Math.cos(a) * r * 0.45, sy + Math.sin(a) * r * 0.45, r * 0.6, 0, 7); ctx.fill(); }
      if (Math.sin(time * 7 + sx) > 0.96) { ctx.strokeStyle = '#fff6a8'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(sx, sy + 3); ctx.lineTo(sx + 1.5, sy); ctx.lineTo(sx - 0.5, sy - 1); ctx.lineTo(sx + 1, sy - 4); ctx.stroke(); }
    }
    // 航跡
    if (fg.trail.length > 1) {
      ctx.setLineDash([0.9, 0.9]); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 0.35; ctx.beginPath();
      fg.trail.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.lineTo(s.x, s.y); ctx.stroke(); ctx.setLineDash([]);
    }
    // 風（白色的線往下風處飄）
    const w = M.windAt(l, s.x, s.y, s.t), wv = Math.hypot(w.x, w.y);
    if (wv > 0.5) {
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 0.22;
      for (let k = 0; k < 26; k++) {
        const ph = ((time * 0.6 + k * 0.37) % 1), bx = s.x + ((k * 41) % 60) - 30 + w.x * ph * 6, by = s.y + ((k * 67) % 60) - 30 + w.y * ph * 6;
        ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + w.x * 1.4, by + w.y * 1.4); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    // 夜晚、陰天的天色
    screen();
    if (night) { ctx.fillStyle = 'rgba(6,10,32,.5)'; ctx.fillRect(0, 0, cw, ch); }
    if (cloud) {
      ctx.fillStyle = 'rgba(160,170,185,.32)'; ctx.fillRect(0, 0, cw, ch);
      worldXf(s.x, s.y, s.h);
      for (let k = 0; k < 22; k++) {
        const cx = Math.floor(s.x / 50) * 50 + ((k * 29) % 100) - 50 + (time * 0.8 % 50), cy = Math.floor(s.y / 50) * 50 + ((k * 47) % 100) - 50;
        ctx.fillStyle = 'rgba(230,235,242,.42)'; for (const [dx, dy, rr] of [[0, 0, 5], [4, 1, 4], [-4, 1, 3.5], [1, -2.5, 3.5]]) { ctx.beginPath(); ctx.arc(cx + dx, cy + dy, rr, 0, 7); ctx.fill(); }
      }
      screen();
    }
    if (c.mag) magLines(l, s, c);
    sky(l, s, c);
    drawBird(s, l);
    drawParts();
    hud(l, s, c);
  }
  function wetland(x, y, r, night, glow, home = false) {
    ctx.fillStyle = night ? '#1f4a52' : '#6fc0b4'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.7, 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = night ? '#2c6a5a' : '#8fd6a4'; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.arc(x + Math.cos(k * 2.4) * r * 0.75, y + Math.sin(k * 2.4) * r * 0.5, r * 0.18, 0, 7); ctx.fill(); }
    if (glow) { ctx.strokeStyle = home ? `rgba(255,214,90,${0.5 + 0.4 * Math.sin(time * 4)})` : `rgba(148,223,225,${0.5 + 0.4 * Math.sin(time * 4)})`; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(x, y, r + 1.5 + Math.sin(time * 3), 0, 7); ctx.stroke(); }
    if (home) { // 等你的同伴
      for (let k = 0; k < 7; k++) { const a = time * 1.2 + k * 0.9, bx = x + Math.cos(a) * r * 0.9, by = y + Math.sin(a) * r * 0.6; ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.ellipse(bx, by, 0.6, 0.25, a, 0, 7); ctx.fill(); }
    }
  }
  /** 地磁：紫色的磁力線（箭頭指向北方）。磁暴時整片跟著亂轉。 */
  function magLines(l, s, c) {
    const err = M.magError(l, s), h = s.h, a = (err - h) * D2R;   // 螢幕上「磁北」的方向
    const sp = 70, strong = c.kind === 'cloud' ? 1 : 0.45;
    const e = M.dir(err), off = (s.x * e.y - s.y * e.x) * FC.U, along = (s.x * e.x + s.y * e.y) * FC.U;
    ctx.save(); ctx.translate(FC.cx, FC.cy); ctx.rotate(a);
    const ext = Math.hypot(cw, ch);
    ctx.strokeStyle = `rgba(200,140,255,${0.35 * strong + (c.storm ? 0.15 * Math.sin(time * 20) : 0)})`; ctx.lineWidth = 2;
    for (let k = -8; k <= 8; k++) {
      const x = k * sp - (((off % sp) + sp) % sp);
      ctx.beginPath(); ctx.moveTo(x, -ext); ctx.lineTo(x, ext); ctx.stroke();
      ctx.fillStyle = `rgba(220,170,255,${0.6 * strong})`;
      for (let m = -6; m <= 6; m++) {
        const y = m * 60 + (((along % 60) + 60) % 60);
        ctx.beginPath(); ctx.moveTo(x, y - 7); ctx.lineTo(x - 5, y + 3); ctx.lineTo(x + 5, y + 3); ctx.fill();
      }
    }
    ctx.restore();
  }
  /** 天空環：太陽、北極星、南十字星、🧲，還有「應該在哪裡」的橘色框框。 */
  function sky(l, s, c) {
    screen();
    const h = s.h, rb = M.routeBearing(l), R = FC.R;
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 7]); ctx.beginPath(); ctx.arc(FC.cx, FC.cy, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    const slots = [];
    // 夜空：所有星星繞著北極星（或南天極）轉
    if (c.kind === 'night') {
      const rot = -M.skyRot(c.hour) * D2R, pole = c.cross ? 180 : 0, P = ringPos(pole, h);
      ctx.save(); ctx.translate(P.x, P.y); ctx.rotate((pole - h) * D2R);
      for (const st of STARS_BG) { const x = Math.cos(st.phi + rot) * st.rho * R, y = Math.sin(st.phi + rot) * st.rho * R; ctx.globalAlpha = 0.35 + 0.5 * st.m * (0.7 + 0.3 * Math.sin(time * 2 + st.phi * 9)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 0.7 + st.m, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
      const pt = (q) => ({ x: Math.cos(q.a + rot) * q.r * R, y: Math.sin(q.a + rot) * q.r * R });
      if (!c.cross) {
        const dp = DIPPER.map(pt), cs = CASS.map(pt);
        ctx.strokeStyle = 'rgba(180,200,255,.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); dp.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
        ctx.beginPath(); cs.forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
        if (l.id === 'star') { ctx.setLineDash([3, 5]); ctx.strokeStyle = 'rgba(255,190,110,.55)'; ctx.beginPath(); ctx.moveTo(dp[1].x, dp[1].y); ctx.lineTo(0, 0); ctx.stroke(); ctx.setLineDash([]); }
        for (const p of [...dp, ...cs]) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, 7); ctx.fill(); }
        if (l.decoy) { const d = pt(DECOY); const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, 16); g.addColorStop(0, '#fff'); g.addColorStop(0.3, '#cfe4ff'); g.addColorStop(1, 'rgba(160,200,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(d.x, d.y, 16, 0, 7); ctx.fill(); }
        // 北極星
        ctx.fillStyle = '#fff6d8'; star5(0, 0, 6.5, 2.6); ctx.restore();
        if (slotFar(0, h, rb, P)) text(T('北極星', 'North Star'), P.x, P.y + 15, { size: 11, color: '#fff6d8' });
        slots.push({ az: 0, ico: '✦', col: '#ffb45c' });
      } else {
        const cp = CROSS.map((q) => { const p = pt({ r: q.r, a: q.a + Math.PI / 2 }); return p; });
        ctx.strokeStyle = 'rgba(180,200,255,.5)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cp[0].x, cp[0].y); ctx.lineTo(cp[1].x, cp[1].y); ctx.moveTo(cp[2].x, cp[2].y); ctx.lineTo(cp[3].x, cp[3].y); ctx.stroke();
        ctx.setLineDash([3, 5]); ctx.strokeStyle = 'rgba(255,190,110,.55)'; ctx.beginPath(); ctx.moveTo(cp[0].x, cp[0].y); ctx.lineTo(0, 0); ctx.stroke(); ctx.setLineDash([]);
        for (const p of cp) { ctx.fillStyle = '#fff6d8'; star5(p.x, p.y, 4.5, 1.8); }
        ctx.restore();
        if (slotFar(180, h, rb, P)) text(T('南十字星', 'Southern Cross'), P.x, P.y + 16, { size: 11, color: '#fff6d8' });
        slots.push({ az: 180, ico: '✚', col: '#ffb45c' });
      }
    }
    // 太陽（陰天時躲在雲後面）
    const sunP = ringPos(c.sunAz, h);
    if (c.sun) {
      const g = ctx.createRadialGradient(sunP.x, sunP.y, 0, sunP.x, sunP.y, 34); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.35, '#ffd34d'); g.addColorStop(1, 'rgba(255,200,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sunP.x, sunP.y, 34, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffe680'; ctx.beginPath(); ctx.arc(sunP.x, sunP.y, 12, 0, 7); ctx.fill();
      slots.push({ az: c.sunAz, ico: '☀', col: '#ff8a3d', sun: true });
    } else if (c.kind === 'cloud' && c.storm) { ctx.fillStyle = 'rgba(255,240,180,.25)'; ctx.beginPath(); ctx.arc(sunP.x, sunP.y, 14, 0, 7); ctx.fill(); }
    // 🧲 地磁感覺指的北方
    if (c.mag && !c.polaris) {   // 看得到北極星時就不畫 🧲（兩個都在北方，會疊在一起）
      const err = M.magError(l, s), mp = ringPos(err, h, R - 4);
      ctx.fillStyle = c.storm ? `rgba(230,170,255,${0.55 + 0.45 * Math.sin(time * 18)})` : '#e2b8ff';
      ctx.beginPath(); ctx.arc(mp.x, mp.y, 13, 0, 7); ctx.fill();
      text('🧲', mp.x, mp.y + 1, { size: 15, outline: null });
      if (!slots.some((q) => q.az === 0)) slots.push({ az: 0, ico: 'N', col: '#c98bff', mag: true });
    }
    // 橘色框框：照著航線飛的時候，線索應該在環上的哪裡
    for (const q of slots) {
      const rel = (q.az - rb) * D2R, sx = FC.cx + Math.sin(rel) * R, sy = FC.cy - Math.cos(rel) * R;   // 鳥頭對準航線時，線索在環上的位置
      ctx.strokeStyle = q.col; ctx.lineWidth = 3; ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.arc(sx, sy, 19 + Math.sin(time * 5) * 1.5, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      const lab = q.sun ? T('太陽', 'Sun') : q.mag ? T('🧲北', '🧲 N') : q.ico === '✚' ? T('南十字', 'Cross') : T('北極星', 'N. Star');
      const ly = sy + (Math.cos(rel) > 0 ? 31 : -31);   // 名字寫在框框靠圓心那一邊，不會跑出畫面
      text(lab, sx, ly, { size: 11, color: '#ffd9a8' });
    }
  }
  /** 星星離它的框框夠遠，才另外寫名字（不然兩個字疊在一起）。 */
  function slotFar(az, h, rb, P) { const rel = (az - rb) * D2R; return Math.hypot(FC.cx + Math.sin(rel) * FC.R - P.x, FC.cy - Math.cos(rel) * FC.R - P.y) > 46; }
  function star5(x, y, R, r) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r : R; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
  /** 主角：一隻往上飛的候鳥（最後一關是長嘴的斑尾鷸）。 */
  function drawBird(s, l) {
    screen();
    const k = clamp(FC.U / 9, 0.8, 1.4), godwit = l.id === 'godwit';
    let x = FC.cx, y = FC.cy, rot = 0, sc = 1;
    if (fg.stage === 'fail') { rot = fg.endT * (fg.result === 'tired' ? 1.5 : 6); sc = Math.max(0.55, 1 - fg.endT * 0.2); if (fg.result === 'tired') y += Math.min(30, fg.endT * 25); }
    if (fg.stage === 'home') { sc = Math.max(0.7, 1 - fg.endT * 0.2); rot = Math.sin(fg.endT * 4) * 0.2; }
    if (s.rest) sc = 0.85;
    const flapA = s.rest || fg.stage === 'home' ? 0.15 : Math.sin(time * (fg.stage === 'fly' ? 14 : 6));
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k * sc, k * sc);
    // 影子
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(8, 12, 9, 13, 0, 0, 7); ctx.fill();
    // 翅膀
    ctx.fillStyle = godwit ? '#a07850' : '#6d5a46';
    for (const sd of [-1, 1]) { ctx.save(); ctx.scale(sd, 1); ctx.beginPath(); ctx.moveTo(3, -2); ctx.quadraticCurveTo(20, -8 - flapA * 6, 30, 2 + flapA * 4); ctx.quadraticCurveTo(18, 4, 3, 6); ctx.fill(); ctx.restore(); }
    // 身體
    ctx.fillStyle = godwit ? '#c79a6a' : '#8a7058'; ctx.beginPath(); ctx.ellipse(0, 2, 6, 13, 0, 0, 7); ctx.fill();
    ctx.fillStyle = godwit ? '#e7c9a0' : '#e7d2b4'; ctx.beginPath(); ctx.ellipse(0, 4, 3.5, 8, 0, 0, 7); ctx.fill();
    // 尾巴
    ctx.fillStyle = godwit ? '#8a6440' : '#5b4a3a'; ctx.beginPath(); ctx.moveTo(-4, 12); ctx.lineTo(0, 20); ctx.lineTo(4, 12); ctx.fill();
    // 頭和嘴
    ctx.fillStyle = godwit ? '#b48a5e' : '#7a6350'; ctx.beginPath(); ctx.arc(0, -11, 4.6, 0, 7); ctx.fill();
    ctx.fillStyle = godwit ? '#e9a46a' : '#f2c04a'; ctx.beginPath(); ctx.moveTo(-1.3, -14); ctx.lineTo(0, godwit ? -27 : -19); ctx.lineTo(1.3, -14); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(-2.2, -12, 1, 0, 7); ctx.arc(2.2, -12, 1, 0, 7); ctx.fill();
    ctx.restore();
    if (fg.stage === 'fail' && fg.result !== 'tired') text('？？？', x, y - 40, { size: 18, color: '#ffe27a' });
    if (fg.stage === 'fail' && fg.result === 'tired') text('z z z', x + 22, y - 10 - (fg.endT * 10 % 20), { size: 14, color: '#d4e6ff' });
  }
  function bar(x, y, w, h, f, col, warn) {
    rrect(x, y, w, h, h / 2); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fill();
    rrect(x, y, Math.max(h, w * clamp(f, 0, 1)), h, h / 2); ctx.fillStyle = warn ? (Math.sin(time * 12) > 0 ? '#ff6b5a' : '#ffb45c') : col; ctx.fill();
  }
  function clockStr(hr) { const hh = ((Math.floor(hr) % 24) + 24) % 24, mm = Math.floor((hr % 1) * 60 / 10) * 10; return `${hh}:${String(mm).padStart(2, '0')}`; }
  function hud(l, s, c) {
    screen();
    const p = M.progress(l, s.y), bw = clamp(cw * 0.42, 140, 220), x = 10, y = 10;
    rrect(x - 4, y - 4, bw + 8, 66, 12); ctx.fillStyle = 'rgba(8,16,30,.72)'; ctx.fill();
    const l1 = `⚡ ${T('體力', 'Energy')}`, l2 = `📍 ${T('旅程', 'Trip')}`;
    ctx.font = `700 12px ${FONT}`; const lw = Math.max(ctx.measureText(l1).width, ctx.measureText(l2).width) + 10;   // 字多寬，計量條就從哪裡開始
    text(l1, x + 2, y + 8, { size: 12, align: 'left', outline: null });
    bar(x + 2 + lw, y + 3, bw - 4 - lw, 10, s.energy / 100, '#7be38f', s.energy < 25);
    text(l2, x + 2, y + 27, { size: 12, align: 'left', outline: null });
    bar(x + 2 + lw, y + 22, bw - 4 - lw, 10, p, '#94dfe1');
    const sky = c.kind === 'night' ? '🌙' : c.kind === 'cloud' ? (c.storm ? '⚡' : '☁️') : '☀️';
    const info = l.id === 'godwit'
      ? `${sky} ${T(`第 ${Math.min(l.days, 1 + Math.floor(p * l.days))} 天`, `Day ${Math.min(l.days, 1 + Math.floor(p * l.days))}`)} · ${Math.abs(Math.round(c.lat))}°${c.lat >= 0 ? 'N' : 'S'}`
      : `${sky} ${c.kind === 'cloud' && !l.sky.some((q) => q.hour0 !== undefined) ? T('陰天', 'Cloudy') : clockStr(c.hour)}`;
    text(info, x + 2, y + 47, { size: 13, align: 'left', outline: null, color: '#fff3d6' });
    // 偏離航線、風、休息的警告（下面中間）
    const dev = M.deviation(l, s), warn = [];
    if (fg.stage === 'fly') {
      if (Math.abs(dev) > l.W * 0.55) warn.push(dev > 0 ? T('⚠️ 偏到東邊了！', '⚠️ Drifting east!') : T('⚠️ 偏到西邊了！', '⚠️ Drifting west!'));
      if (s.inStorm) warn.push(T('⛈️ 雷雨雲好耗力！', '⛈️ Storm cloud: draining!'));
      const st = M.stopAt(l);
      if (st && !s.rest && Math.hypot(s.x - st.x, s.y - st.y) < st.r) warn.push(T('🛬 濕地！可以降落', '🛬 Wetland! You can land'));
      if (s.rest) warn.push(T(`🍽️ 吃東西中… 時間過了 ${Math.round(s.extraH * 10) / 10} 小時`, `🍽️ Eating… ${Math.round(s.extraH * 10) / 10} h have passed`));
    }
    warn.forEach((t, k) => {
      ctx.font = `800 14px ${FONT}`; const tw = ctx.measureText(t).width + 22, yy = ch - 54 - k * 30;
      rrect(cw / 2 - tw / 2, yy - 13, tw, 26, 13); ctx.fillStyle = t.startsWith('⚠️') || t.startsWith('⛈️') ? 'rgba(120,30,20,.85)' : 'rgba(20,60,70,.85)'; ctx.fill();
      text(t, cw / 2, yy, { size: 14, weight: 800, outline: null });
    });
  }

  // ---------- 玩法二：蜜蜂搖擺舞 ----------
  const roundNow = () => M.ROUNDS[bz.r];
  let BL = null;   // 版面：巢片和地圖的位置
  function beeLayout() {
    const side = cw >= 560;
    if (side) { const cr = Math.min(ch * 0.38, cw * 0.2); BL = { comb: { x: cw * 0.25, y: ch * 0.53, r: cr }, map: { x: cw * 0.7, y: ch * 0.53, r: Math.min(ch * 0.37, cw * 0.21) } }; }
    else { const cr = Math.min(ch * 0.18, cw * 0.36); BL = { comb: { x: cw / 2, y: cr + 32, r: cr }, map: { x: cw / 2, y: ch * 0.69, r: Math.min(ch * 0.22, cw * 0.38) } }; }
  }
  const MAP_M = 2000;   // 地圖半徑代表 2 公里
  function beeReset(keepHoney = true) {
    Object.assign(bz, { stage: 'play', pin: null, ok: null, waggling: false, wagT: 0, fly: null, t0: time, blooms: [] });
    const r = roundNow(); bz.set = { angle: r.mode === 'encode' ? 0 : 0, sec: 0 }; bz.rot = false;
    if (!keepHoney) bz.honey = 0;
  }
  function beeSend() {
    const r = roundNow(); if (bz.stage !== 'play') return;
    ac();
    let guess;
    if (r.mode === 'decode') { if (!bz.pin) return; guess = bz.pin; }
    else { if (bz.set.sec <= 0.05) return; guess = M.decode(r.sun, bz.set.angle, bz.set.sec); }
    const fl = M.roundFlower(r);
    const ok = r.mode === 'decode' ? M.close(fl, guess).ok : M.closeDance(M.encode(r.sun, fl.bearing, fl.dist), bz.set).ok;
    bz.stage = 'fly'; bz.fly = { t: 0, guess, ok }; bz.ok = ok;
    tone('sine', 500, 900, 0.3, 0.08); buzz(true); setTimeout(() => buzz(false), 1100);
    renderPanel();
  }
  function beeLand() {
    const ok = bz.fly.ok; bz.stage = 'result';
    if (ok) {
      bz.honey++; ding(); setTimeout(() => ding(), 200); vib([40, 30, 80]);
      const p = mapXY(M.roundFlower(roundNow()));
      for (let k = 0; k < 9; k++) bz.blooms.push({ x: p.x + rnd(-22, 22), y: p.y + rnd(-22, 22), t: time + k * 0.06 });
      confetti(p.x, p.y, 40); floatText(T('🌸 找到花了！', '🌸 Found the flowers!'), p.x, p.y - 40, true);
      beeSave.r = Math.max(beeSave.r || 0, Math.min(M.ROUNDS.length - 1, bz.r + 1)); beeSave.honey = bz.honey;
      if (bz.r === M.ROUNDS.length - 1) { beeSave.done = true; bz.done = true; unlock('bee'); }
      save('kidsci-birdnav-bee', beeSave);
    } else { tone('triangle', 400, 160, 0.5, 0.12); vib([60, 40, 60]); const p = mapXY(bz.fly.guess); floatText(T('嗡？沒有花…', 'Bzz? No flowers…'), p.x, p.y - 30, true); }
    renderPanel();
  }
  function beeNext() { if (bz.r < M.ROUNDS.length - 1) { bz.r++; beeReset(); pop(600, 0.1); renderPanel(); } else { bz.stage = 'done'; renderPanel(); } }
  function beeAgain() { beeReset(); pop(500, 0.08); renderPanel(); }
  function beeRestart() { bz.r = 0; bz.honey = 0; beeReset(); renderPanel(); }
  function rotateDance(d) { const r = roundNow(); if (r.mode !== 'encode' || bz.stage !== 'play') return; bz.set.angle = M.wrap180(bz.set.angle + d); bz.rot = true; pop(820, 0.04); }
  /** 地圖上：方位、距離 → 螢幕座標。 */
  function mapXY(f) { const m = BL.map, v = M.toXY(f.bearing, Math.min(f.dist, MAP_M * 1.05)); return { x: m.x + v.x / MAP_M * m.r, y: m.y - v.y / MAP_M * m.r }; }
  function setPin(px, py) {
    const m = BL.map, dx = (px - m.x) / m.r * MAP_M, dy = -(py - m.y) / m.r * MAP_M;
    const dist = clamp(Math.round(Math.hypot(dx, dy) / 50) * 50, 0, MAP_M), bearing = Math.round(M.bearingOf(dx, dy));
    bz.pin = dist < 100 ? null : { bearing, dist };
  }
  function setDanceAngle(px, py) {
    const c = BL.comb, dx = px - c.x, dy = py - c.y;
    if (Math.hypot(dx, dy) < 8) return;
    bz.set.angle = Math.round(M.wrap180(Math.atan2(dx, -dy) / D2R) / 5) * 5; bz.rot = true;
  }
  const sideWord = (a) => (Math.abs(a) < 3 ? T('正上方', 'straight up') : Math.abs(a) > 177 ? T('正下方', 'straight down') : a > 0 ? T(`往右 ${Math.round(a)}°`, `${Math.round(a)}° right`) : T(`往左 ${Math.round(-a)}°`, `${Math.round(-a)}° left`));
  const sideMap = (a) => (Math.abs(a) < 3 ? T('朝著太陽', 'towards the sun') : Math.abs(a) > 177 ? T('背對太陽', 'away from the sun') : a > 0 ? T(`太陽右邊 ${Math.round(a)}°`, `${Math.round(a)}° right of the sun`) : T(`太陽左邊 ${Math.round(-a)}°`, `${Math.round(-a)}° left of the sun`));
  const kmStr = (m) => (lang ? `${(m / 1000).toFixed(1)} km` : `${(m / 1000).toFixed(1)} 公里`);
  /** 舞蹈的動畫：搖擺段（沿著舞角直走、身體左右搖）＋繞回來（左右輪流）。 */
  function dancePos(angle, sec, t) {
    const run = Math.max(0.2, sec), back = 0.9, cyc = run + back, k = Math.floor(t / cyc), u = t - k * cyc, L = BL.comb.r * 0.62;
    const a = angle * D2R, dx = Math.sin(a), dy = -Math.cos(a), px = Math.cos(a), py = Math.sin(a);   // 舞的方向、往右的垂直方向
    if (u < run) { const f = u / run, wob = Math.sin(u * 2 * Math.PI * 13) * 4; return { x: BL.comb.x + dx * L * (f - 0.5) + px * wob, y: BL.comb.y + dy * L * (f - 0.5) + py * wob, dir: a, wag: true, u }; }
    // 繞半圈回到起點：一次從右邊、一次從左邊
    const ph = Math.PI * (u - run) / back, side = k % 2 ? -1 : 1, rr = L / 2;
    const x = BL.comb.x + (dx * Math.cos(ph) + px * side * Math.sin(ph)) * rr, y = BL.comb.y + (dy * Math.cos(ph) + py * side * Math.sin(ph)) * rr;
    const vx = -dx * Math.sin(ph) + px * side * Math.cos(ph), vy = -dy * Math.sin(ph) + py * side * Math.cos(ph);
    return { x, y, dir: Math.atan2(vx, -vy), wag: false, u };
  }
  function beeShape(x, y, dir, sc = 1, wag = false) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(dir); ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(220,240,255,.75)'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 6, 0, 5, 3, sd * (0.5 + (wag ? Math.sin(time * 90) * 0.4 : 0)), 0, 7); ctx.fill(); }
    ctx.fillStyle = '#f4b63a'; ctx.beginPath(); ctx.ellipse(0, 2, 4, 7, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#2a1a0a'; ctx.fillRect(-4, 1, 8, 1.8); ctx.fillRect(-3.6, 4.4, 7.2, 1.6);
    ctx.beginPath(); ctx.arc(0, -6, 3, 0, 7); ctx.fill();
    ctx.restore();
  }
  const BK = () => clamp(BL.comb.r / 70, 1.1, 2);   // 跳舞那隻蜜蜂畫大一點
  function drawBee() {
    beeLayout(); screen();
    const r = roundNow(), c = BL.comb, m = BL.map;
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#1a2c1e'); g.addColorStop(1, '#0d1a14'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 巢片（垂直的）：六角形
    ctx.save(); ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 7); ctx.clip();
    ctx.fillStyle = '#c98a1e'; ctx.fillRect(c.x - c.r, c.y - c.r, c.r * 2, c.r * 2);
    const hx = 11; ctx.strokeStyle = 'rgba(255,220,140,.55)'; ctx.lineWidth = 1.4;
    for (let row = -14; row <= 14; row++) for (let col = -12; col <= 12; col++) {
      const x = c.x + col * hx * 1.73 + (row % 2 ? hx * 0.865 : 0), y = c.y + row * hx * 1.5;
      if (Math.hypot(x - c.x, y - c.y) > c.r + hx) continue;
      ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; ctx.lineTo(x + Math.cos(a) * hx, y + Math.sin(a) * hx); } ctx.closePath(); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = '#7a4c10'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 7); ctx.stroke();
    // 「上＝太陽」
    ctx.strokeStyle = 'rgba(255,240,180,.8)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x, c.y - c.r); ctx.stroke(); ctx.setLineDash([]);
    text(T('↑ 上＝太陽的方向', '↑ Up = towards the sun'), c.x, c.y - c.r - 12, { size: 12, color: '#ffe680' });
    text(T('垂直的巢片', 'Vertical comb'), c.x, c.y + c.r + 12, { size: 11, color: '#e8d6a8' });
    // 跳舞的蜜蜂
    let ang = 0, sec = 0;
    if (r.mode === 'decode') { ang = r.angle; sec = r.sec; }
    else { ang = bz.set.angle; sec = bz.waggling ? 99 : 0; }
    const showArc = r.mode === 'decode' || bz.rot;
    if (showArc && Math.abs(ang) > 2) {
      ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 3; ctx.beginPath();
      const a0 = -Math.PI / 2, a1 = -Math.PI / 2 + ang * D2R; ctx.arc(c.x, c.y, c.r * 0.28, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
    }
    // 舞的方向（橘色箭頭）
    if (showArc) {
      ctx.strokeStyle = 'rgba(255,138,61,.75)'; ctx.lineWidth = 2.5; const a = ang * D2R, L = c.r * 0.7;
      ctx.beginPath(); ctx.moveTo(c.x - Math.sin(a) * L * 0.5, c.y + Math.cos(a) * L * 0.5); ctx.lineTo(c.x + Math.sin(a) * L * 0.55, c.y - Math.cos(a) * L * 0.55); ctx.stroke();
      text(sideWord(ang), c.x + (narrow ? 0 : 0), c.y + c.r * 0.45, { size: 13, color: '#ffd9a8' });
    }
    // 跟著看的蜜蜂
    for (let k = 0; k < 5; k++) { const a = k * 1.25 + time * 0.2; beeShape(c.x + Math.cos(a) * c.r * 0.55, c.y + Math.sin(a) * c.r * 0.55, a + Math.PI / 2, 0.8); }
    if (r.mode === 'decode') {
      const t = time - bz.t0, d = dancePos(ang, sec, t);
      beeShape(d.x, d.y, d.dir, BK(), d.wag);
      if (d.wag) text(T(`搖擺 ${d.u.toFixed(1)} 秒`, `Waggle ${d.u.toFixed(1)} s`), c.x, c.y - c.r * 0.45, { size: 13, color: '#fff' });
      else text(T(`剛剛搖了 ${sec.toFixed(1)} 秒`, `Last waggle: ${sec.toFixed(1)} s`), c.x, c.y - c.r * 0.45, { size: 12, color: '#e8d6a8' });
      buzz(d.wag && bz.stage === 'play');
    } else {
      const a = ang * D2R, L = c.r * 0.62, f = bz.waggling ? (bz.wagT % 1.6) / 1.6 : 0.5, wob = bz.waggling ? Math.sin(time * 2 * Math.PI * 13) * 4 : 0;
      const dx = Math.sin(a), dy = -Math.cos(a);
      beeShape(c.x + dx * L * (f - 0.5) + Math.cos(a) * wob, c.y + dy * L * (f - 0.5) + Math.sin(a) * wob, a, BK(), bz.waggling);
      text(bz.waggling || bz.set.sec > 0 ? T(`搖擺 ${(bz.waggling ? bz.wagT : bz.set.sec).toFixed(1)} 秒`, `Waggle ${(bz.waggling ? bz.wagT : bz.set.sec).toFixed(1)} s`) : T('拖一拖：轉舞的方向', 'Drag to turn the dance'), c.x, c.y - c.r * 0.45, { size: 13, color: '#fff' });
    }
    // 地圖（北朝上）
    ctx.fillStyle = '#3f6a36'; ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, 7); ctx.clip();
    for (let k = 0; k < 22; k++) { const a = k * 2.4, rr = m.r * (0.2 + (k * 0.37 % 0.8)); ctx.fillStyle = k % 3 ? '#4d7a40' : '#365e2f'; ctx.beginPath(); ctx.arc(m.x + Math.cos(a) * rr, m.y + Math.sin(a) * rr, m.r * 0.09, 0, 7); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1;
    for (let k = 1; k <= 4; k++) { ctx.beginPath(); ctx.arc(m.x, m.y, m.r * k / 4, 0, 7); ctx.stroke(); }
    text(T('0.5 公里', '0.5 km'), m.x + 3, m.y - m.r / 4 + 8, { size: 10, color: '#dfe', align: 'left' });
    text(T('1 公里', '1 km'), m.x + 3, m.y - m.r / 2 + 8, { size: 10, color: '#dfe', align: 'left' });
    text(T('2 公里', '2 km'), m.x + 3, m.y - m.r + 9, { size: 10, color: '#dfe', align: 'left' });
    text(T('北 ↑', 'N ↑'), m.x - m.r + 14, m.y - m.r + 6, { size: 12, color: '#fff' });
    // 太陽方向
    const sv = M.dir(r.sun), sp = { x: m.x + sv.x * m.r * 1.08, y: m.y - sv.y * m.r * 1.08 };
    ctx.strokeStyle = 'rgba(255,220,90,.8)'; ctx.setLineDash([5, 5]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(sp.x, sp.y); ctx.stroke(); ctx.setLineDash([]);
    const sg = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, 22); sg.addColorStop(0, '#fffbe0'); sg.addColorStop(0.4, '#ffd34d'); sg.addColorStop(1, 'rgba(255,200,60,0)'); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sp.x, sp.y, 22, 0, 7); ctx.fill();
    text(`${r.hour}:00`, sp.x, sp.y + 22, { size: 11, color: '#ffe680' });
    // 花（編碼題一開始就看得到；解碼題答完才看得到）
    const fl = M.roundFlower(r), fp = mapXY(fl);
    if (r.mode === 'encode' || bz.stage === 'result' || bz.stage === 'done') {
      text('🌸', fp.x, fp.y, { size: 24, outline: null });
      if (r.mode === 'encode') { arcFromSun(r.sun, fl.bearing, m, '#ff8a3d'); }
    }
    for (const b of bz.blooms) { const k = clamp((time - b.t) * 3, 0, 1); if (k > 0) text('🌼', b.x, b.y, { size: 10 + 10 * k, outline: null }); }
    // 猜的位置
    if (r.mode === 'decode' && bz.pin) {
      const p = mapXY(bz.pin);
      arcFromSun(r.sun, bz.pin.bearing, m, '#94dfe1');
      ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 2; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(p.x, p.y); ctx.stroke(); ctx.setLineDash([]);
      text('📍', p.x, p.y - 8, { size: 22, outline: null });
      const lab = `${sideMap(M.wrap180(bz.pin.bearing - r.sun))} · ${kmStr(bz.pin.dist)}`;
      text(lab, clamp(p.x, 90, cw - 90), clamp(p.y + 18, 20, ch - 12), { size: 12, color: '#d8fbff' });
    }
    if (r.mode === 'decode' && !bz.pin && bz.stage === 'play') text(T('點地圖：花在哪裡？', 'Tap the map: where are the flowers?'), m.x, m.y + m.r * 0.62, { size: 13, color: '#fff' });
    // 蜂巢
    text('🏠', m.x, m.y, { size: 20, outline: null });
    // 派出去的蜜蜂
    if (bz.fly) {
      const f = clamp(bz.fly.t / 1.1, 0, 1), to = mapXY(bz.fly.guess);
      for (let k = 0; k < 5; k++) {
        const ff = clamp(f - k * 0.04, 0, 1), x = m.x + (to.x - m.x) * ff + Math.sin(time * 9 + k) * 4, y = m.y + (to.y - m.y) * ff + Math.cos(time * 8 + k) * 4;
        const lost = bz.stage === 'result' && !bz.fly.ok;
        beeShape(lost ? to.x + Math.cos(time * 3 + k * 1.3) * 18 : x, lost ? to.y + Math.sin(time * 3 + k * 1.3) * 12 : y, Math.atan2(to.x - m.x, -(to.y - m.y)), 0.7);
      }
    }
    drawParts();
  }
  function arcFromSun(sun, bearing, m, col) {
    const rel = M.wrap180(bearing - sun); if (Math.abs(rel) < 2) return;
    const a0 = (sun - 90) * D2R, a1 = (sun + rel - 90) * D2R;
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 0.22, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
  }
  function stepBee(dt) {
    stepParts(dt);
    if (bz.waggling) bz.wagT += dt;
    if (bz.fly && bz.stage === 'fly') { bz.fly.t += dt; if (bz.fly.t >= 1.15) beeLand(); }
    updateBee();
  }

  // ---------- 版面 ----------
  function flyTalk() {
    const l = lvNow(), s = fg.s, st = fg.stage;
    if (st === 'ready') return L(READY[l.id]);
    if (st === 'home') return fg.demo ? T('看到了嗎？<b>一直把線索留在框框裡</b>，天空變了就<b>換線索</b>，快到時<b>沿著河流</b>找濕地。換你試試看！', 'See? <b>Keep your cue in its frame</b>, <b>switch cues</b> when the sky changes, and <b>follow the river</b> to the wetland at the end. Your turn!') : L(CLEAR[l.id]);
    if (st === 'fail') return `${L(FAIL[fg.result])} ${fixText(fg.result, l.id)}${fg.fresh === 'pigeon' ? T(' 你拿到一張<b>收集卡</b>：信鴿迷路時怎麼辦？', ' You got a <b>card</b>: what do pigeons do to find their way?') : ''}`;
    if (fg.demo) return T('看隊長示範：<b>把線索放進橘色框框</b>，風大就<b>往風來的方向偏</b>，最後沿著河流找濕地。', 'Watch the Captain: <b>put the cue in the orange frame</b>, <b>point into the wind</b> when it is windy, and follow the river at the end.');
    const c = M.cues(l, s), dev = M.deviation(l, s), stp = M.stopAt(l);
    if (s.rest) return s.energy < l.energy + 15 ? T('<b>吃東西補體力！</b>可是時間在走，<b>太陽也在移動</b>，起飛後框框會在新的位置。', '<b>Eating to refuel!</b> But time passes and <b>the sun moves</b>, so the frame will be somewhere new when you take off.') : T('吃飽了！按 <b>🛫 起飛</b>，再把 ☀️ 對進框框。', 'Full! Press <b>🛫 Take off</b>, then line ☀️ up with its frame again.');
    if (stp && s.rests === 0 && Math.hypot(s.x - stp.x, s.y - stp.y) < stp.r) return T('<b>濕地到了！</b>按 <b>🛬 降落吃東西</b>！', '<b>The wetland!</b> Press <b>🛬 Land and eat</b>!');
    if (stp && s.rests === 0 && s.y > stp.y && s.y < stp.y + 40) return T('前面有<b>發亮的濕地</b>，飛過去降落吃東西，不然體力不夠！', 'There is a <b>glowing wetland</b> ahead. Fly over it and land to eat, or you will run out of energy!');
    if (s.energy < 25) return T('<b>體力快沒了！</b>直直飛，不要繞路。', '<b>Energy is low!</b> Fly straight and do not wander.');
    if (s.inStorm) return T('<b>在雷雨雲裡好耗力！</b>快飛出去！', '<b>Storm clouds drain your energy!</b> Get out fast!');
    if (Math.abs(dev) > l.W * 0.55) return dev > 0 ? T('<b>偏到東邊了！</b>看看線索，往西轉回航線。', '<b>You are drifting east!</b> Check your cue and turn back west.') : T('<b>偏到西邊了！</b>看看線索，往東轉回航線。', '<b>You are drifting west!</b> Check your cue and turn back east.');
    if (c.land) return world.ocean ? T('看到<b>塔斯馬尼亞的海岸線</b>了！找<b>發亮的海灣</b>降落！', 'There is the <b>coast of Tasmania</b>! Find the <b>glowing bay</b> and land!') : T('看到<b>河流</b>了！沿著河往下游飛，找到<b>發亮的濕地</b>！', 'There is the <b>river</b>! Follow it downstream to the <b>glowing wetland</b>!');
    if (c.storm) return c.sun ? T('<b>太陽露臉了！</b>趕快把 ☀️ 放進框框，<b>不要相信亂跳的 🧲</b>。', '<b>The sun is out!</b> Quick, put ☀️ in its frame, and <b>do not trust the jumpy 🧲</b>.') : T('<b>磁暴！</b>🧲 一直亂跳。先<b>直直飛</b>，等太陽從雲縫露臉。', '<b>Magnetic storm!</b> 🧲 keeps jumping. <b>Fly straight</b> and wait for the sun to peek out.');
    if (c.kind === 'night' && c.cross) return T('過了赤道，<b>北極星沉到地平線下</b>了！改看<b>南十字星</b>：它長的那條指向南方，讓它待在<b>前面</b>的框框。', 'Past the equator, <b>the North Star has sunk below the horizon</b>! Use the <b>Southern Cross</b> instead: its long bar points south, so keep it in the frame <b>in front</b>.');
    if (c.kind === 'night') return l.decoy && s.t < 20 ? T('所有星星都繞著<b>北極星</b>轉。<b>最亮那顆也在繞圈</b>，不要跟著它！讓北極星待在<b>你背後</b>的框框。', 'Every star turns around the <b>North Star</b>. <b>Even the brightest one is circling</b>, so do not follow it! Keep the North Star in the frame <b>behind you</b>.') : T('讓<b>北極星</b>待在<b>你背後</b>的框框，就是往南。星星在轉，北極星不動。', 'Keep the <b>North Star</b> in the frame <b>behind you</b> and you are flying south. The stars turn; the North Star stays.');
    if (c.kind === 'cloud') return l.wind === 'cross' ? T('把 <b>🧲</b> 放進「北」的框框。<b>側風從西邊吹</b>，看白色航跡：被吹歪就<b>往西多偏一點</b>。', 'Put <b>🧲</b> in the “N” frame. <b>A crosswind blows from the west</b>, so watch the white track and <b>point a little further west</b> if it bends.') : T('陰天看不到太陽，用<b>地磁</b>：把 <b>🧲</b> 放進「北」的框框（在你背後）。', 'Clouds hide the sun, so use the <b>magnetic sense</b>: put <b>🧲</b> in the “N” frame behind you.');
    if (l.id === 'godwit' && c.lat < -12) return T('在南半球，<b>中午的太陽在北邊</b>！框框會告訴你太陽該在哪裡。', 'In the southern hemisphere <b>the midday sun is in the north</b>! The frame shows where the sun should be.');
    if (l.id === 'godwit' && s.t < 12) return T('從阿拉斯加出發！<b>北邊吹來的風</b>推著你往南，省好多力氣。把 ☀️ 放進框框。', 'Leaving Alaska! <b>Winds from the north</b> push you south and save lots of energy. Put ☀️ in its frame.');
    return T(`把 <b>☀️</b> 留在<b>橘色框框</b>裡。現在 ${clockStr(c.hour)}，太陽會往西移，<b>框框也會跟著走</b>！`, `Keep <b>☀️</b> in the <b>orange frame</b>. It is ${clockStr(c.hour)} and the sun is moving west, so <b>the frame moves too</b>!`);
  }
  function beeTalk() {
    const r = roundNow(), fl = M.roundFlower(r);
    if (bz.stage === 'done') return T('<b>你是蜜蜂翻譯官！</b>舞往上跳＝朝太陽飛；往右偏幾度，花就在太陽右邊幾度；搖得越久，花越遠。', '<b>You are a bee translator!</b> Dancing up means “fly towards the sun”; tilted right by some degrees means the flowers are that many degrees right of the sun; the longer the waggle, the farther away.');
    if (bz.stage === 'fly') return T('小蜜蜂出發了……', 'The bees are on their way…');
    if (bz.stage === 'result') {
      if (bz.ok) {
        if (bz.r === 3) return T('<b>找到了！</b>這朵花跟第 2 題是<b>同一朵</b>，花沒有搬家。是<b>太陽移動了</b>，所以舞的角度跟著變。', '<b>Found it!</b> This is <b>the same flower patch</b> as in round 2: the flowers did not move. <b>The sun moved</b>, so the dance angle changed.');
        if (r.mode === 'encode') return T('<b>跳得好！</b>同伴照著你的舞飛，找到花了。', '<b>Great dancing!</b> Your nestmates followed your dance and found the flowers.');
        return T('<b>找到花了！</b>舞的角度＝花和太陽差幾度；搖擺的時間＝距離。', '<b>Flowers found!</b> The dance angle is how far the flowers are from the sun’s direction; the waggle time is the distance.');
      }
      if (r.mode === 'decode') { const want = sideMap(r.angle); return T(`不對喔！舞是<b>${sideWord(r.angle)}</b>，所以花在<b>${want}</b>；搖 ${r.sec.toFixed(1)} 秒＝大約 <b>${kmStr(fl.dist)}</b>。看看地圖上的 🌸。`, `Not quite! The dance is <b>${sideWord(r.angle)}</b>, so the flowers are <b>${want}</b>; a ${r.sec.toFixed(1)} s waggle means about <b>${kmStr(fl.dist)}</b>. Look for 🌸 on the map.`); }
      const want = M.encode(r.sun, fl.bearing, fl.dist);
      return T(`同伴找不到花！花在<b>${sideMap(want.angle)}</b>，所以要<b>${sideWord(want.angle)}</b>跳；距離 ${kmStr(fl.dist)}，要搖大約 <b>${want.sec.toFixed(1)} 秒</b>。`, `Your nestmates could not find it! The flowers are <b>${sideMap(want.angle)}</b>, so dance <b>${sideWord(want.angle)}</b>; ${kmStr(fl.dist)} away means a waggle of about <b>${want.sec.toFixed(1)} s</b>.`);
    }
    const intro = [
      T('蜜蜂在黑黑的蜂巢裡、垂直的巢片上跳舞。<b>往正上方跳＝朝著太陽飛</b>。搖 1 秒大約是 1 公里。點地圖告訴大家花在哪裡！', 'Bees dance on a vertical comb in the dark hive. <b>Dancing straight up means “fly towards the sun”</b>. About 1 second of waggling means about 1 km. Tap the map to show where the flowers are!'),
      T('這次舞<b>往右偏</b>了。花就在<b>太陽右邊</b>同樣的角度！', 'This dance <b>tilts right</b>, so the flowers are the same angle <b>to the right of the sun</b>!'),
      T('這次<b>往左偏</b>，而且搖得比較久，花比較<b>遠</b>。', 'This one <b>tilts left</b> and waggles longer, so the flowers are <b>farther</b>.'),
      T('下午了，<b>太陽移到西邊</b>。蜜蜂的舞角也變了。花在哪裡？', 'It is afternoon and <b>the sun has moved west</b>. The dance angle has changed too. Where are the flowers?'),
      T('換你跳舞！花在<b>太陽的反方向</b>。在巢片上<b>拖一拖</b>轉舞的方向，再<b>按住 🐝 搖擺</b>，搖到距離對了就放開。', 'Your turn to dance! The flowers are <b>away from the sun</b>. <b>Drag on the comb</b> to turn the dance, then <b>hold 🐝 Waggle</b> and let go when the time matches the distance.'),
      T('最後一題！花在太陽的<b>右邊</b>，比較遠。轉好方向，按住搖擺。', 'Last one! The flowers are to the <b>right of the sun</b> and farther away. Set the direction, then hold to waggle.'),
    ];
    return intro[bz.r];
  }
  function cardsHtml() {
    return `<div class="dex"><h3>${T('動物導航收集卡', 'Animal navigator cards')}<span>${cards.length} / ${M.CARDS.length}</span></h3>
      <div class="row recs">${M.CARDS.map((r) => { const R = CARD[r.id], got = cards.includes(r.id); return `<button type="button" data-card="${r.id}" class="${got ? 'got' : 'locked'}${fg.fresh === r.id ? ' fresh' : ''}${fg.showCard === r.id ? ' on' : ''}" aria-pressed="${fg.showCard === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${L(R.date)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${fg.showCard ? `<p class="fact">${CARD[fg.showCard].ico} ${cards.includes(fg.showCard) ? L(CARD[fg.showCard].text) : T(`還沒拿到。${L(CARD[fg.showCard].how)}就會得到這張卡。`, `Not yet. ${L(CARD[fg.showCard].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() {
    const playing = tab === 'fly' ? fg.stage === 'fly' || fg.stage === 'ready' : false;   // 蜜蜂分頁的畫面比較高，手機上不黏在上面
    $('.lab')?.classList.toggle('free', !playing);
    $('.lab')?.classList.toggle('bee', tab === 'bee');
  }
  function landLabel() {
    const l = lvNow(), s = fg.s, st = M.stopAt(l);
    if (s.rest) return ['🛫', T('起飛', 'Take off'), true];
    if (st && s.rests === 0 && Math.hypot(s.x - st.x, s.y - st.y) < st.r) return ['🛬', T('降落吃東西', 'Land and eat'), true];
    const c = M.cues(l, s);
    const ico = c.storm && c.sun ? '☀️' : c.kind === 'night' ? (c.cross ? '✚' : '✦') : c.kind === 'cloud' ? '🧲' : '☀️';
    return [ico, T('看框框', 'Watch the frame'), false];
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'fly') {
      const top = unlockedLevel(), st = fg.stage, [li, lt, lon] = landLabel();
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🕊️ ${T('起飛！', 'Take off!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'fly' ? `<div class="pad">
            <button class="pm hold" id="left" type="button" ${fg.demo ? 'disabled' : ''}><span class="big">◀</span><span>${T('左轉', 'Left')}</span></button>
            <button class="cta land${lon ? '' : ' idle'}" id="land" type="button" ${fg.demo || !lon ? 'disabled' : ''}><span id="land-ico">${li}</span> <span id="land-txt">${lt}</span></button>
            <button class="pm hold" id="right" type="button" ${fg.demo ? 'disabled' : ''}><span class="big">▶</span><span>${T('右轉', 'Right')}</span></button>
          </div>
          <p class="keys">${T('鍵盤：← → 轉彎、空白鍵降落／起飛；也可以按住畫面左邊或右邊', 'Keyboard: ← → to turn, Space to land or take off; or hold the left or right side of the screen')}</p>` : ''}
        ${st === 'home' ? `<div class="result win"><div class="head"><span class="big">${fg.demo ? '👀' : '🏆'}</span><h3>${fg.demo ? T('隊長示範完成', 'Captain demo done') : T('到家了！', 'You made it!')}<small class="stars">${starsHtml(fg.demo ? 0 : fg.stars)}</small></h3></div>
            ${fg.demo ? '' : `<p class="small">${T(`★ 飛到濕地　★ 沒有偏離航線太遠　★ 體力剩 ${M.ENERGY_STAR} 以上（剩 ${Math.round(fg.s.energy)}）`, `★ Reach the wetland　★ Never stray far from the route　★ Energy ${M.ENERGY_STAR}+ left (${Math.round(fg.s.energy)} left)`)}${fg.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${fg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : fg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[fg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[fg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再飛一次', 'Fly again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：蜜蜂搖擺舞 →', 'Next: the bee dance →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再飛一次', 'Fly again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再飛一次', 'Fly again')}</button>${!fg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${fg.lv === i}" ${i > top || st === 'fly' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${cardsHtml()}`;
      $('#go')?.addEventListener('click', () => startFly());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(fg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('bee'));
      $('#land')?.addEventListener('click', landBtn);
      bindHold($('#left'), (on) => { fg.held.L = on; });
      bindHold($('#right'), (on) => { fg.held.R = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      flyKey = ''; updateFly();
    } else {
      const r = roundNow(), st = bz.stage;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st !== 'done' ? `<div class="case"><span class="big">${r.mode === 'decode' ? '👀' : '💃'}</span><div><small>${T(`第 ${bz.r + 1} / ${M.ROUNDS.length} 題 · 🍯 ${bz.honey}`, `Round ${bz.r + 1} / ${M.ROUNDS.length} · 🍯 ${bz.honey}`)}</small><b>${r.mode === 'decode' ? T('看舞，找出花在哪裡', 'Read the dance and find the flowers') : T('自己跳舞，告訴同伴花在哪裡', 'Dance to tell your nestmates where the flowers are')}</b></div></div>` : ''}
        ${st === 'play' && r.mode === 'decode' ? `<button class="cta" id="send" type="button" ${bz.pin ? '' : 'disabled'}>🐝 ${T('派蜜蜂去採蜜！', 'Send the bees!')}</button>` : ''}
        ${st === 'play' && r.mode === 'encode' ? `<div class="pad bee">
            <button class="pm" id="rotl" type="button"><span class="big">⟲</span><span>${T('往左轉', 'Turn left')}</span></button>
            <button class="cta hold wag" id="wag" type="button">🐝 ${T('按住搖擺', 'Hold to waggle')}</button>
            <button class="pm" id="rotr" type="button"><span class="big">⟳</span><span>${T('往右轉', 'Turn right')}</span></button>
          </div><p class="keys">${T('鍵盤：← → 轉方向、按住空白鍵搖擺', 'Keyboard: ← → to turn, hold Space to waggle')}</p>` : ''}
        ${st === 'result' ? (bz.ok ? `<button class="cta next" id="bnext" type="button">${bz.r < M.ROUNDS.length - 1 ? T('下一題 →', 'Next round →') : T('完成！ →', 'Finish! →')}</button>` : `<button class="cta" id="bagain" type="button">🔁 ${T('再試一次', 'Try again')}</button>`) : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🐝</span><b>${T('蜜蜂翻譯官', 'Bee translator')}</b><span>${T(`六題都完成！🍯 ${bz.honey}`, `All six rounds done! 🍯 ${bz.honey}`)}</span></div>
          <button class="ghost" id="brestart" type="button">⟲ ${T('從第 1 題再玩一次', 'Play again from round 1')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${bz.r > 0 || bz.done ? 'done' : ''}">${T('看懂「往上跳＝朝太陽飛」', 'Learn that dancing up means “towards the sun”')}</li>
          <li class="${bz.r > 2 || bz.done ? 'done' : ''}">${T('讀出往左、往右偏和遠近', 'Read left, right and how far')}</li>
          <li class="${bz.r > 3 || bz.done ? 'done' : ''}">${T('太陽移動了，舞角也跟著變', 'When the sun moves, the angle changes')}</li>
          <li class="${bz.done ? 'done' : ''}">${T('自己跳舞，讓同伴找到花', 'Dance so your nestmates find the flowers')}<em>${bz.done ? 2 : Math.max(0, bz.r - 4)} / 2</em></li>
        </ul>
        ${cardsHtml()}`;
      $('#send')?.addEventListener('click', beeSend);
      $('#bnext')?.addEventListener('click', beeNext);
      $('#bagain')?.addEventListener('click', beeAgain);
      $('#brestart')?.addEventListener('click', beeRestart);
      $('#rotl')?.addEventListener('click', () => rotateDance(-15));
      $('#rotr')?.addEventListener('click', () => rotateDance(15));
      bindHold($('#wag'), (on) => wagHold(on));
      beeKey = ''; updateBee();
    }
    panel.querySelectorAll('[data-card]').forEach((b) => { b.onclick = () => { fg.showCard = fg.showCard === b.dataset.card ? null : b.dataset.card; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    setFree();
  }
  function wagHold(on) {
    const r = roundNow(); if (r.mode !== 'encode' || bz.stage !== 'play') return;
    if (on && !bz.waggling) { ac(); bz.waggling = true; bz.wagT = 0; buzz(true); }
    else if (!on && bz.waggling) { bz.waggling = false; buzz(false); bz.set.sec = Math.round(bz.wagT * 10) / 10; if (bz.set.sec >= 0.1) beeSend(); }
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
  let flyKey = '', beeKey = '';
  function updateFly() {
    if (tab !== 'fly' || !$('#talk')) return;
    const talk = flyTalk(), [li, lt, lon] = fg.stage === 'fly' ? landLabel() : ['', '', false];
    const key = `${talk}|${li}|${lon}|${fg.stage}|${lang}`;
    if (key === flyKey) return; flyKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const lb = $('#land');
    if (lb) { $('#land-ico').textContent = li; $('#land-txt').textContent = lt; lb.disabled = fg.demo || !lon; lb.classList.toggle('idle', !lon); lb.classList.toggle('alert', lon); }
    const l = lvNow();
    canvas?.setAttribute('aria-label', T(`候鳥飛行地圖，鳥頭朝上。${L(LEVEL_TEXT[l.id].name)}：體力 ${Math.round(fg.s.energy)}，旅程 ${Math.round(M.progress(l, fg.s.y) * 100)}%。`, `Bird flight map, beak pointing up. ${L(LEVEL_TEXT[l.id].name)}: energy ${Math.round(fg.s.energy)}, trip ${Math.round(M.progress(l, fg.s.y) * 100)}%.`));
  }
  function updateBee() {
    if (tab !== 'bee' || !$('#talk')) return;
    const talk = beeTalk(), key = `${talk}|${bz.stage}|${!!bz.pin}|${lang}`;
    if (key === beeKey) return; beeKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const sb = $('#send'); if (sb) sb.disabled = !bz.pin;
    canvas?.setAttribute('aria-label', T('左邊是垂直的巢片，蜜蜂在跳搖擺舞；右邊是北朝上的地圖，有蜂巢和太陽的方向。', 'On one side a vertical comb with a dancing bee; on the other a north-up map with the hive and the sun’s direction.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (fg.stage === 'fly') resetFly();
    tab = next; stopSounds(); roarOn = false; $('#float').replaceChildren(); parts.length = 0; bz.waggling = false;
    if (tab === 'bee') { if (bz.stage === 'fly') beeReset(); bz.t0 = time; }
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('動物的神奇第六感', 'Animals’ amazing sixth sense')}</p>
          <h1>${T('候鳥<em>大遷徙</em>', 'The great <em>bird migration</em>')}</h1>
          <p class="sub">${T('沒有地圖、沒有 GPS，候鳥怎麼飛幾千公里，找到過冬的地方？牠們看太陽、看星星、感覺地球的磁場，快到了再認河流和海岸線。變成一隻小候鳥飛飛看！再到蜂巢，讀懂蜜蜂的搖擺舞。', 'With no map and no GPS, how do migrating birds fly thousands of kilometres to their winter home? They read the sun and the stars, sense Earth’s magnetic field, and near the end recognise rivers and coastlines. Become a young migrating bird and try it! Then visit the hive and learn to read the honeybee’s waggle dance.')}</p>
          <p class="safety" role="note">⚠️ ${T('想看太陽在哪裡，<b>只看方向就好，千萬不要直接盯著太陽看</b>，也不要用望遠鏡或放大鏡看太陽，會傷眼睛！', 'To find the sun, <b>just notice which way it is. Never stare at the sun</b>, and never look at it through binoculars or a magnifying glass: it can hurt your eyes!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="fly" aria-selected="${tab === 'fly'}"><span class="n">1</span><span class="t">🕊️ ${T('候鳥大遷徙', 'Bird migration')}<small>${T('太陽、星星、地磁、河流', 'Sun, stars, magnetism, rivers')}</small></span></button>
          <button type="button" role="tab" data-tab="bee" aria-selected="${tab === 'bee'}"><span class="n">2</span><span class="t">🐝 ${T('蜜蜂搖擺舞', 'The bee dance')}<small>${T('舞的角度和搖多久', 'Dance angle and waggle time')}</small></span></button>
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
          <h2>${T('動物的三種導航祕技', 'Three animal navigation tricks')}</h2>
          <div class="steps">
            <article><div class="ico">☀️</div><h3>${T('天上的羅盤', 'Compasses in the sky')}</h3><p>${T('太陽從東邊走到西邊，所以鳥要配合<b>生理時鐘</b>調整角度，這叫「時間校正的太陽羅盤」。晚上，星星都繞著<b>北極星</b>轉；小鳥看星空轉的中心，學會哪邊是北方。', 'The sun moves from east to west, so birds use their <b>body clock</b> to adjust the angle: a “time-compensated sun compass”. At night every star turns around the <b>North Star</b>, and young birds learn where north is by watching the centre the sky turns around.')}</p></article>
            <article><div class="ico">🧲</div><h3>${T('看不見的指南針', 'An invisible compass')}</h3><p>${T('地球像一塊大磁鐵。候鳥、小海龜都能感覺<b>磁場</b>，陰天也能找方向。知更鳥眼睛裡的<b>隱花色素</b>可能讓牠「看見」磁場，這個「量子羅盤」<b>科學家認為可能</b>，還在研究。磁暴和電器雜訊會讓磁羅盤失靈。', 'Earth is like a giant magnet. Migrating birds and baby sea turtles can sense the <b>magnetic field</b> even under clouds. A protein in robins’ eyes called <b>cryptochrome</b> might let them “see” it; scientists think this “quantum compass” is possible and are still testing it. Magnetic storms and electrical noise can upset the magnetic compass.')}</p></article>
            <article><div class="ico">🐝</div><h3>${T('記住地標，還會告訴同伴', 'Remember landmarks and tell friends')}</h3><p>${T('快到家時，動物會認<b>河流、海岸線</b>這些熟悉的地標。蜜蜂更厲害：用<b>搖擺舞</b>告訴同伴花在太陽的哪一邊、有多遠。烏鴉會記得危險的人臉，還會「告訴」別的烏鴉。', 'Near home, animals recognise familiar landmarks like <b>rivers and coastlines</b>. Bees go further: a <b>waggle dance</b> tells nestmates which side of the sun the flowers are and how far. Crows remember dangerous human faces and even “tell” other crows.')}</p></article>
          </div>
          <p class="more">${T('這一集還聊到：剛出生的蜘蛛不用學就會結網（這是<b>本能</b>）；海豚能看懂人用手勢比出來的句子；日本幸島的獼猴會把番薯拿到水裡洗，其他猴子跟著學，變成猴群的<b>文化</b>。', 'This episode also covers spiders that spin webs without being taught (that is <b>instinct</b>), dolphins that understand sentences signed with hand gestures, and macaques on Japan’s Koshima Island that wash sweet potatoes in water, a habit others copied until it became the troop’s <b>culture</b>.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：動物的超級大腦與本能、蜜蜂的舞蹈、候鳥看太陽和星星導航、海龜和鯨魚的生物羅盤、帝王斑蝶的接力遷徙、烏鴉認臉，還有知更鳥眼睛裡可能的量子羅盤。', 'This experiment game goes with this episode of Science Good Listen: animal brains and instincts, the bee dance, birds navigating by the sun and stars, the biological compasses of turtles and whales, the monarch butterfly relay, crows that recognise faces, and the possible quantum compass in a robin’s eye.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的動物大觀園島聽故事', 'Listen on Animal Park Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); flyKey = ''; beeKey = '';
    canvas.style.touchAction = 'none';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopSounds(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    let dragging = null;
    const local = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    canvas.onpointerdown = (e) => {
      const p = local(e);
      if (tab === 'fly') {
        if (fg.stage === 'ready') { startFly(); return; }
        if (fg.stage === 'fly' && !fg.demo) { ac(); fg.held.cv = p.x < cw / 2 ? -1 : 1; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
        return;
      }
      if (!BL) return;
      const r = roundNow();
      if (bz.stage !== 'play') return;
      ac();
      if (r.mode === 'decode' && Math.hypot(p.x - BL.map.x, p.y - BL.map.y) < BL.map.r * 1.1) { setPin(p.x, p.y); dragging = 'pin'; pop(760, 0.05); }
      else if (r.mode === 'encode' && Math.hypot(p.x - BL.comb.x, p.y - BL.comb.y) < BL.comb.r * 1.15) { setDanceAngle(p.x, p.y); dragging = 'dance'; }
      if (dragging) try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      updateBee();
    };
    canvas.onpointermove = (e) => {
      const p = local(e);
      if (tab === 'fly' && fg.held.cv) fg.held.cv = p.x < cw / 2 ? -1 : 1;
      if (tab === 'bee' && dragging === 'pin') { setPin(p.x, p.y); updateBee(); }
      if (tab === 'bee' && dragging === 'dance') setDanceAngle(p.x, p.y);
    };
    canvas.onpointerup = canvas.onpointercancel = () => { fg.held.cv = 0; dragging = null; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-card], .links')) return;
    if (tab === 'fly') {
      if (fg.stage === 'fly' && !fg.demo) {
        if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
        if (['ArrowLeft', 'a', 'A'].includes(e.key)) { fg.keys.L = true; e.preventDefault(); }
        else if (['ArrowRight', 'd', 'D'].includes(e.key)) { fg.keys.R = true; e.preventDefault(); }
        else if ([' ', 'ArrowDown', 's', 'S'].includes(e.key)) { if (!e.repeat) landBtn(); e.preventDefault(); }
      } else if (fg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startFly(); e.preventDefault(); }
    } else if (roundNow().mode === 'encode' && bz.stage === 'play') {
      if (t.closest && t.closest('.pad') && (e.key === ' ' || e.key === 'Enter')) return;
      if (e.key === 'ArrowLeft') { rotateDance(-5); e.preventDefault(); }
      else if (e.key === 'ArrowRight') { rotateDance(5); e.preventDefault(); }
      else if (e.key === ' ' && !e.repeat) { wagHold(true); e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => {
    if (['ArrowLeft', 'a', 'A'].includes(e.key)) fg.keys.L = false;
    if (['ArrowRight', 'd', 'D'].includes(e.key)) fg.keys.R = false;
    if (e.key === ' ' && tab === 'bee') wagHold(false);
  });
  window.addEventListener('blur', () => { fg.keys = { L: false, R: false }; fg.held = { L: false, R: false, cv: 0 }; if (bz.waggling) wagHold(false); });

  function frame(now) {
    requestAnimationFrame(frame);   // 一開始就排下一格：某一格出錯也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (!ctx || cw <= 1) return;
    shake = Math.max(0, shake - dt);
    if (tab === 'fly') { stepFly(dt); drawFly(); } else { stepBee(dt); drawBee(); }
    screen();
  }
  if (cleared().length) fg.lv = unlockedLevel();
  world = makeWorld(fg.lv);
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__birdnav = { fg, bz, M, startFly, retry, demo, selectLevel, setTab, beeSend, beeNext, beeAgain, setPin: (b, d) => { bz.pin = { bearing: b, dist: d }; updateBee(); }, play(i) { if (i !== undefined) fg.lv = i; resetFly(); fg.auto = true; startFly(); }, get cards() { return cards; }, get best() { return best; }, get tab() { return tab; }, get BL() { return BL; } };
})();
