'use strict';
// 甩出去！轉圈圈和月亮的拔河——按住轉圈、抓時機放手，球沿切線飛進目標（轉圈圈大挑戰），
// 再拖著月亮繞地球，讓海水在兩邊鼓起來，完成漲潮、大潮、小潮的任務（潮汐指揮家）。規則和數字來自 tidespin-model.js。
(() => {
  const C = window.CONFIG, M = window.TidespinModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'spin';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const TAU = Math.PI * 2;
  const fmt1 = (n) => (Math.round(n * 10) / 10).toLocaleString(lang ? 'en-US' : 'zh-TW', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字：轉圈圈大挑戰 ----------
  const LEVEL_TEXT = {
    ball: { ico: '🥎', name: ['甩球進籃子', 'Sling it into the basket'], short: ['小球', 'Ball'], target: ['籃子', 'Basket'] },
    iron: { ico: '⚫', name: ['重重的鐵球', 'The heavy iron ball'], short: ['鐵球', 'Iron ball'], target: ['水桶', 'Bucket'] },
    skate: { ico: '⛸️', name: ['冰上收繩轉更快', 'Pull in, spin faster'], short: ['滑冰', 'Skating'], target: ['冰壺圈', 'Curling ring'] },
    station: { ico: '🛰️', name: ['旋轉太空站', 'The spinning space station'], short: ['太空站', 'Station'] },
  };
  const READY = {
    ball: ['小球綁在繩子上。<b>按住 🌀</b> 轉快一點，等白色虛線（「現在放手」球會走的路）碰到<b>籃子</b>，就按<b>✋ 放手！</b>猜猜看：球會往外飛嗎？', 'A ball is tied to a rope. <b>Hold 🌀</b> to spin faster, and when the white dashed line (the path the ball would take if you let go now) touches the <b>basket</b>, press <b>✋ Let go!</b> Guess: will the ball fly outwards?'],
    iron: ['這次是<b>重重的鐵球</b>：一樣快，繩子卻要拉得更用力！看左邊的<b>拉力表</b>，別讓它碰到紅線。虛線不見了，自己抓時機。', 'This time it is a <b>heavy iron ball</b>: at the same speed, the rope has to pull much harder! Watch the <b>pull meter</b> on the left and keep it off the red line. No dashed line now, so time it yourself.'],
    skate: ['在<b>冰上</b>沒辦法再推了！<b>按住 🤏 收繩</b>，把繩子收短，球會<b>越轉越快</b>，就像花式滑冰選手把手收回來。速度變綠就放手！', 'On the <b>ice</b> you cannot push any more! <b>Hold 🤏 Pull in</b> to shorten the rope and the ball <b>spins faster and faster</b>, just like a figure skater pulling in their arms. Let go when the speed turns green!'],
    station: ['最後一關是真的構想：<b>旋轉太空站</b>！轉起來以後，地板會一直推住太空人，就像重力。<b>🔥 加速、🧯 減速</b>，讓體重計停在<b>綠色</b>（跟在地球上一樣重），穩穩撐 3 秒！', 'The last level is a real idea: a <b>spinning space station</b>! Once it spins, the floor keeps pushing on the astronauts, just like gravity. <b>🔥 Speed up, 🧯 slow down</b>, get the scales into the <b>green</b> (as heavy as on Earth) and hold it steady for 3 seconds!'],
  };
  const FAIL = {
    snap: ['<b>啪！繩子斷了！</b>轉得太快，繩子要用好大的力氣才拉得住球，結果撐不住。', '<b>Snap! The rope broke!</b> It was spinning so fast that the rope had to pull really hard to hold the ball, and it could not.'],
    snapPull: ['<b>啪！繩子斷了！</b>收得太短，球一下子轉超快，繩子的拉力變得超級大。', '<b>Snap! The rope broke!</b> You pulled it in too short, the ball suddenly spun super fast and the pull on the rope became huge.'],
    short: ['<b>方向對了，可是不夠快！</b>球在半路就停下來了。', '<b>Right direction, but not fast enough!</b> The ball stopped halfway.'],
    early: ['<b>放太早了！</b>球沿著<b>放手那一刻</b>的方向直直跑，從目標旁邊溜過去。', '<b>Too early!</b> The ball went straight in the direction it was moving <b>at the moment you let go</b>, and slipped past the target.'],
    late: ['<b>放太晚了！</b>球沿著放手那一刻的方向直直跑，飛過頭了。', '<b>Too late!</b> The ball went straight in the direction it was moving when you let go, and overshot.'],
    heavy: ['<b>轉太快了！</b>地板推得太用力，大家被壓得好重，頭也好暈。', '<b>Too fast!</b> The floor pushes so hard that everyone feels squashed and dizzy.'],
    fuel: ['<b>燃料用完了！</b>太空中沒有摩擦，太空站會一直用這個速度轉下去，改不了了。', '<b>Out of fuel!</b> There is no friction in space, so the station keeps spinning at this speed for ever.'],
  };
  const FIX = {
    snap: ['改進：看左邊的<b>拉力表</b>，快到紅線就<b>放開 🌀</b>，讓它慢一點。', 'Fix: watch the <b>pull meter</b> and <b>let go of 🌀</b> before it reaches the red line.'],
    snapPull: ['改進：<b>慢慢收</b>，速度表一變<b>綠色</b>就停手。', 'Fix: <b>pull in slowly</b> and stop as soon as the speed meter turns <b>green</b>.'],
    short: ['改進：等<b>速度表</b>進到綠色再放手。', 'Fix: wait until the <b>speed meter</b> is in the green before letting go.'],
    shortPull: ['改進：<b>多收一點繩子</b>，球轉快一點再放手。', 'Fix: <b>pull the rope in a bit more</b> so the ball goes faster, then let go.'],
    early: ['改進：再<b>晚一點點</b>放手，等白色虛線碰到目標。', 'Fix: let go <b>a tiny bit later</b>, when the white dashed line touches the target.'],
    late: ['改進：<b>早一點點</b>放手。球不是往外飛，是往「前面」飛！', 'Fix: let go <b>a tiny bit earlier</b>. The ball does not fly outwards, it flies <b>forwards</b>!'],
    heavy: ['改進：快到綠色就<b>放開 🔥</b>；太快了就按 <b>🧯</b>。', 'Fix: <b>let go of 🔥</b> as you get near the green, and press <b>🧯</b> if it is too fast.'],
    fuel: ['改進：<b>短短地按</b>，不要一直按著，燃料要省著用。', 'Fix: use <b>short presses</b>, not long ones, to save fuel.'],
  };
  const WIN = {
    ball: ['<b>進了！</b>你看，球<b>不是往外飛</b>，是沿著放手那一刻的方向直直跑，這條線叫<b>切線</b>。是繩子一直把球往中間拉（<b>向心力</b>），球才會轉圈圈。', '<b>In!</b> See? The ball did <b>not fly outwards</b>. It went straight in the direction it was moving when you let go, along a line called the <b>tangent</b>. The rope keeps pulling the ball towards the middle (the <b>centripetal force</b>), and that is what makes it go round.'],
    iron: ['<b>鐵球也進了！</b>球越重、轉越快，繩子就要拉得越用力。', '<b>The iron ball is in too!</b> The heavier the ball and the faster it spins, the harder the rope has to pull.'],
    skate: ['<b>好厲害！</b>繩子收短，球就轉得更快。花式滑冰選手把手收回來，也是這樣越轉越快！', '<b>Brilliant!</b> Shorten the rope and the ball spins faster. A figure skater who pulls in their arms speeds up in exactly the same way!'],
    station: ['<b>太空站穩住了！</b>1975 年，NASA 和史丹佛大學的科學家設計了一座甜甜圈太空城，直徑一公里多、大約<b>一分鐘轉一圈</b>，就是靠轉圈圈做出重力。', '<b>The station is steady!</b> In 1975, scientists at NASA and Stanford designed a doughnut-shaped space city more than a kilometre across that turns about <b>once a minute</b>, making gravity by spinning.'],
  };
  // ---------- 文字：潮汐指揮家 ----------
  const MI = {
    boat: { ico: '⛵', name: ['漲潮出港', 'High tide, boats out'],
      task: ['漁船卡在泥巴上了！<b>拖著月亮</b>繞地球，讓<b>港口 🏠</b> 漲潮，船就浮起來了。', 'The fishing boat is stuck in the mud! <b>Drag the Moon</b> around the Earth to bring high tide to the <b>harbour 🏠</b> and float the boat.'],
      win: ['<b>漲潮了，漁船出港！</b>月亮的引力把海水拉過來，港口的水就變深了。', '<b>High tide, the boat sails out!</b> The Moon’s gravity pulls the sea towards it, and the harbour fills up.'] },
    twice: { ico: '🕰️', name: ['一天漲潮幾次？', 'High tides in a day?'],
      task: ['地球每天自己轉一圈。<b>先猜猜看</b>：港口一天會漲潮幾次？', 'The Earth spins round once a day. <b>Guess first</b>: how many high tides does the harbour get in a day?'],
      win: ['<b>一天漲潮兩次！</b>海水在地球<b>面向月亮</b>和<b>背對月亮</b>的兩邊都鼓起來，地球轉一圈，港口就經過兩個鼓包。真的潮汐大約每 12 小時 25 分漲一次。', '<b>Two high tides a day!</b> The sea bulges on the side <b>facing the Moon</b> and on the side <b>facing away</b>. As the Earth turns once, the harbour passes through both bulges. Real high tides come about every 12 hours 25 minutes.'] },
    crab: { ico: '🦀', name: ['大潮找螃蟹', 'Spring tide crab hunt'],
      task: ['螃蟹躲在海灘最遠的地方！要<b>退潮退最遠</b>才看得到。先把<b>月亮和太陽排成一直線</b>，再<b>按住 ⏩</b> 讓時間走到退潮。', 'The crabs hide at the far end of the beach! You only see them when the tide goes <b>out further than ever</b>. Line up the <b>Moon and the Sun</b>, then <b>hold ⏩</b> to run time to low tide.'],
      win: ['<b>大潮！找到螃蟹了！</b>月亮和太陽排成一直線（新月、滿月）的時候，兩個一起拉：漲得最高、退得最遠。', '<b>A spring tide! You found the crabs!</b> When the Moon and Sun line up (new moon or full moon) they pull together: the highest highs and the lowest lows.'] },
    castle: { ico: '🏰', name: ['小潮保護沙堡', 'Neap tide sandcastle'],
      task: ['沙堡蓋在海灘上。讓時間走<b>一整天</b>，漲潮都不能淹到它！月亮放在哪裡，漲潮才最小？放好再<b>按住 ⏩</b>。', 'A sandcastle stands on the beach. Run time for <b>a whole day</b> without the tide reaching it! Where should the Moon go to make the smallest high tide? Place it, then <b>hold ⏩</b>.'],
      win: ['<b>沙堡保住了！</b>月亮和太陽差一個直角（半月）的時候，太陽抵掉一些月亮的拉力，這叫<b>小潮</b>。', '<b>The sandcastle survived!</b> When the Moon and Sun are at a right angle (half moon), the Sun cancels part of the Moon’s pull. That is a <b>neap tide</b>.'] },
    fundy: { ico: '🌊', name: ['芬迪灣 16 公尺', 'Bay of Fundy, 16 m'],
      task: ['真實的地方：加拿大的<b>芬迪灣</b>，潮差是世界最大的。讓一整天的潮差超過 <b>15 公尺</b>！放好月亮再<b>按住 ⏩</b>。', 'A real place: Canada’s <b>Bay of Fundy</b>, with the biggest tides in the world. Make the tide range over one day more than <b>15 metres</b>! Place the Moon, then <b>hold ⏩</b>.'],
      win: ['芬迪灣又長又窄，海水在灣裡越推越高，加上大潮，最大可以到<b>大約 16 公尺</b>，差不多五層樓高！', 'The Bay of Fundy is long and narrow, so the water piles up higher and higher, and with a spring tide it can reach <b>about 16 metres</b>, roughly five storeys high!'] },
    nomoon: { ico: '🌑', name: ['如果沒有月亮？', 'What if there were no Moon?'],
      task: ['課後挑戰！按<b>🌑 拿走月亮</b>，再<b>按住 ⏩</b> 讓時間走半天，看看海會怎樣。', 'Bonus challenge! Press <b>🌑 Take the Moon away</b>, then <b>hold ⏩</b> for half a day and see what the sea does.'],
      win: ['沒有月亮，只剩<b>太陽</b>拉海水，漲退潮變得好小！潮間帶的螃蟹、藤壺都要搬家了。月亮是地球最重要的潮汐好朋友。', 'Without the Moon, only the <b>Sun</b> pulls on the sea, and the tides become tiny! Crabs and barnacles on the shore would have to move. The Moon is the Earth’s best tide friend.'] },
  };
  const REC = {
    tangent: { ico: '🎯', name: ['切線', 'The tangent'], text: ['繩子拉著球轉圈；一放手，沒有東西拉了，球就沿著那一刻的方向直直跑。這條和圓圈只碰一下的線叫「切線」。', 'The rope pulls the ball round in a circle. Let go and nothing pulls any more, so the ball runs straight on in the direction it had at that moment. A line that just touches the circle like this is called a tangent.'], how: ['過第 1 關', 'Clear level 1'] },
    washer: { ico: '🧺', name: ['洗衣機脫水', 'The spin cycle'], text: ['洗衣機轉得飛快，桶子推著衣服轉圈，可是水滴沒被抓住，就沿著切線直直飛出桶子的小洞，衣服就乾了！', 'In the spin cycle, the drum pushes the clothes round and round, but nothing holds on to the water drops, so they fly straight out along the tangent through the little holes, and the clothes get dry!'], how: ['失敗一次', 'Fail once'] },
    skater: { ico: '⛸️', name: ['滑冰選手轉更快', 'The skater’s spin'], text: ['花式滑冰選手旋轉時把手臂收回來會轉得更快，把手伸開就慢下來。科學家說這是「角動量守恆」。', 'A spinning figure skater speeds up by pulling their arms in and slows down by stretching them out. Scientists call this conservation of angular momentum.'], how: ['過第 3 關', 'Clear level 3'] },
    torus: { ico: '🛰️', name: ['甜甜圈太空城', 'The doughnut space city'], text: ['1975 年 NASA 和史丹佛大學的夏季研究，設計了甜甜圈形狀的太空城：直徑一公里多、大約一分鐘轉一圈，可以住一萬人。轉圈讓地板推住大家，就像有重力。到現在還只是設計圖。', 'A 1975 summer study by NASA and Stanford designed a doughnut-shaped space city more than a kilometre across, turning about once a minute, for 10,000 people. The spin makes the floor push on everyone, like gravity. It is still only a design.'], how: ['過第 4 關', 'Clear level 4'] },
    spring: { ico: '🌕', name: ['大潮和小潮', 'Spring and neap tides'], text: ['新月和滿月時，太陽、月亮、地球排成一直線，兩個一起拉：大潮。半月時差一個直角，互相抵掉一些：小潮。每個月各有兩次。', 'At new moon and full moon the Sun, Moon and Earth line up and pull together: a spring tide. At half moon they are at a right angle and partly cancel: a neap tide. Each happens twice a month.'], how: ['完成任務 3', 'Finish mission 3'] },
    fundy: { ico: '🌊', name: ['芬迪灣', 'Bay of Fundy'], text: ['加拿大的芬迪灣潮差是世界最大的，最大可以到大約 16 公尺。漲潮時船浮在高高的碼頭邊，退潮時整片海底都露出來。', 'Canada’s Bay of Fundy has the biggest tides in the world, up to about 16 metres. At high tide boats float high by the wharf; at low tide the whole sea floor is uncovered.'], how: ['完成任務 5', 'Finish mission 5'] },
  };
  const GUESS = [[1, '1️⃣'], [2, '2️⃣'], [4, '4️⃣']];

  // ---------- 狀態 ----------
  let records = load('kidsci-tidespin-records', []).filter((k) => REC[k]);
  let best = load('kidsci-tidespin-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let tdDone = load('kidsci-tidespin-tides', []).filter((k) => M.MISSIONS.some((m) => m.id === k));
  const cleared = () => Object.keys(best).map(Number).filter((i) => M.LEVELS[i] && best[i] > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const sg = { lv: 0, s: M.start(0), stage: 'ready', input: { hold: false, brake: false }, keys: { hold: false, brake: false }, held: { btn: false, cv: false, brake: false }, result: null, rel: null, fly: null, tries: 1, fails: 0, demo: false, auto: false, endT: 0, stars: 0, newBest: false, trail: [], showRec: null, fresh: null, acc: 0, lap: 0, ghostT: 0, snapT: 0, astro: null, slow: 1 };
  const td = { mi: 0, thM: Math.PI / 2, E: 0, E0: 0, psi0: M.HARBOR, moon: true, moonFade: 1, stage: 'play', guess: null, highs: 0, lastH: null, lastDh: 0, hMin: Infinity, hMax: -Infinity, run: { btn: false, cv: false, key: false }, mkey: 0, mbtn: 0, drag: false, dragged: false, hist: [], result: null, boatX: 0, sail: 0, washT: 0, lockT: 0, crabT: 0, endT: 0 };
  const hints = {};
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); sg.fresh = id; save('kidsci-tidespin-records', records);
    return true;
  }
  const lvNow = () => M.level(sg.lv);
  const tdUnlocked = (i) => i === 0 || tdDone.includes(M.MISSIONS[i - 1].id) || tdDone.includes(M.MISSIONS[i].id);
  const miNow = () => M.MISSIONS[td.mi];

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
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  const VIEW = { x0: -400, x1: 460, y0: -300, y1: 300 };
  const view = { ...VIEW };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    if (tab === 'tide') { cam = { s: 1, ox: 0, oy: 0 }; return; }
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fit();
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
  const STARS = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(0.5, 1.6), w: rnd(6.28) }));
  function stars(alpha, maxY = 1) {
    screen();
    for (const s of STARS) { if (s.y > maxY) continue; ctx.globalAlpha = alpha * (0.45 + 0.55 * Math.abs(Math.sin(time * 1.3 + s.w))); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * cw, s.y * ch, s.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; world();
  }

  // ---------- 粒子：彩帶、火花、水花、碎片 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark' || p.kind === 'flame') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; }
      else if (p.kind === 'drop' || p.kind === 'chip') { p.vx *= 1 - dt * 2.5; p.vy *= 1 - dt * 2.5; }
      else if (p.kind === 'fall') p.vy += 260 * dt;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,230,120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'flame') { ctx.fillStyle = a > 0.5 ? `rgba(255,236,170,${a})` : `rgba(255,140,60,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.5 + a), 0, 7); ctx.fill(); }
      else if (p.kind === 'drop' || p.kind === 'fall') { ctx.fillStyle = `rgba(190,232,255,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'chip') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col || `rgba(230,200,140,${a})`; ctx.globalAlpha = Math.min(1, a * 2); ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
    }
  }
  function confetti(x, y, n = 70) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(60, 260); puff(x + rnd(-20, 20), y + rnd(-20, 20), Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.2, 2.2), cols[i % cols.length]); }
    for (let i = 0; i < 20; i++) { const a = rnd(TAU), v = rnd(40, 160); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.7)); }
  }
  function splash(x, y, n = 26) { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(40, 200); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'drop', rnd(2, 4.5), rnd(0.4, 0.9)); } }

  // ================= 玩法一：轉圈圈大挑戰 =================
  const DT = 1 / 120;
  const STATION_C = { x: 30, y: 0 }, RING = 200, TUBE = 46;
  const showAim = () => sg.lv === 0 || hints[sg.lv] || sg.demo;
  function resetSpin() {
    Object.assign(sg, { s: M.start(sg.lv), stage: 'ready', result: null, rel: null, fly: null, endT: 0, demo: false, auto: false, acc: 0, trail: [], stars: 0, newBest: false, ghostT: 0, snapT: 0, slow: 1, lap: 0 });
    sg.keys = { hold: false, brake: false }; sg.held = { btn: false, cv: false, brake: false }; sg.input = { hold: false, brake: false };
    sg.astro = Array.from({ length: 5 }, (_, i) => ({ a: (i / 5) * TAU + 0.3, r: rnd(RING - 18, RING + 10), spin: rnd(TAU), vs: rnd(-1.5, 1.5), k: 0 }));
    parts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || sg.stage === 'spin' || sg.stage === 'fly' || !M.LEVELS[i]) return;
    ac(); sg.lv = i; sg.tries = 1; sg.fails = 0; sg.showRec = null; resetSpin(); pop(560, 0.1); renderPanel();
  }
  function startSpin(demo = false) {
    if (sg.stage === 'spin' || sg.stage === 'fly') return;
    ac(); if (sg.stage !== 'ready') resetSpin();
    sg.demo = !!demo; sg.stage = 'spin'; sg.showRec = null;
    tone('sine', 300, 700, 0.3, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (sg.stage === 'spin' || sg.stage === 'fly') return; sg.tries++; resetSpin(); startSpin(); }
  function demo() { if (sg.stage === 'spin' || sg.stage === 'fly') return; resetSpin(); startSpin(true); }
  /** 放手：球從這一點沿切線滑出去 */
  function letGo() {
    const lv = lvNow();
    if (sg.stage !== 'spin' || lv.kind === 'station') return;
    ac();
    const rel = M.release(sg.s, lv);
    launch(rel.result, rel);
    tone('triangle', 520, 260, 0.18, 0.12); burst('bandpass', 2600, 900, 0.25, 0.12, 0, 1.2);
  }
  function launch(result, rel) {
    const lv = lvNow();
    const stop = result === 'hit' ? Math.max(rel.enter + 4, Math.min(rel.d, rel.along)) : rel.d;
    sg.rel = rel; sg.result = result; sg.stage = 'fly'; sg.ghostT = sg.lv === 0 || sg.lv === 2 || sg.demo ? 2.2 : 0;
    sg.fly = { x: rel.B.x, y: rel.B.y, ux: rel.u.x, uy: rel.u.y, v: rel.v, dist: 0, stop, t: 0, path: [{ x: rel.B.x, y: rel.B.y }] };
    sg.held = { btn: false, cv: false, brake: false }; sg.keys = { hold: false, brake: false };
    stopRoar(); renderPanel();
  }
  function finish(r) {
    const lv = lvNow(); sg.result = r; sg.endT = 0; stopRoar(); sg.fresh = null; sg.slow = 1;
    sg.held = { btn: false, cv: false, brake: false }; sg.keys = { hold: false, brake: false };
    if (r === 'hit' || r === 'ok') {
      sg.stage = 'win';
      sg.stars = r === 'ok' ? M.stationStars(sg.s.fuel, lv) : M.throwStars(sg.rel.acc);
      const p = r === 'ok' ? { x: STATION_C.x, y: STATION_C.y } : { x: lv.target.x, y: lv.target.y };
      confetti(p.x, p.y); ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1560, 0.1), 480);
      if (r === 'hit') { splash(p.x, p.y, lv.id === 'iron' ? 40 : 16); burst('lowpass', 1400, 300, 0.35, 0.3); }
      floatText('★'.repeat(sg.stars) + '☆'.repeat(3 - sg.stars), r === 'ok' ? p.x : 60, r === 'ok' ? p.y + 120 : 170);
      if (!sg.demo) {
        sg.newBest = (best[sg.lv] || 0) < sg.stars;
        if (sg.newBest) { best[sg.lv] = sg.stars; save('kidsci-tidespin-stars', best); }
        if (lv.id === 'ball') unlock('tangent');
        if (lv.id === 'skate') unlock('skater');
        if (lv.id === 'station') unlock('torus');
      }
    } else {
      sg.stage = 'fail'; sg.fails++;
      if (!sg.demo) { hints[sg.lv] = true; unlock('washer'); }
      tone('sine', 330, 150, 0.45, 0.14); setTimeout(() => tone('sine', 250, 110, 0.5, 0.12), 180);
      if (r === 'heavy' || r === 'fuel') { if (!reduce) shake = 0.4; boom(0.3); }
    }
    renderPanel();
  }
  function snapRope() {
    const lv = lvNow();
    const B = M.ballPos(sg.s), u = M.tangent(sg.s), v = M.speed(sg.s);
    for (let i = 0; i < 18; i++) puff(B.x * 0.6, B.y * 0.6, rnd(-120, 120), rnd(-120, 120), 'chip', rnd(2, 5), rnd(0.4, 0.9), '#e8d6b0');
    burst('highpass', 3000, 900, 0.12, 0.6, 0, 0.6); boom(0.35); if (!reduce) shake = 0.35;
    sg.snapT = 1;
    launch('snap', { B, u, v, d: M.slideDist(v), along: 0, off: 0, acc: 1 });
    if (lv.kind === 'pull') sg.result = 'snapPull';
  }
  function stepSpin(dt) {
    stepParts(dt);
    sg.ghostT = Math.max(0, sg.ghostT - dt); sg.snapT = Math.max(0, sg.snapT - dt);
    const lv = lvNow();
    if (sg.stage === 'spin') {
      const auto = sg.demo || sg.auto;
      const inp = auto ? M.autopilot(sg.s, lv) : { hold: sg.held.btn || sg.held.cv || sg.keys.hold, brake: sg.held.brake || sg.keys.brake };
      sg.input = inp;
      sg.acc += dt;
      while (sg.acc >= DT && sg.stage === 'spin') {
        sg.acc -= DT;
        const before = sg.s.th;
        sg.s = M.step(sg.s, inp, DT, lv);
        if (Math.floor(sg.s.th / TAU) !== Math.floor(before / TAU)) whoosh();
        const end = M.checkSpin(sg.s, lv);
        if (end === 'snap') { snapRope(); break; }
        if (end) { finish(end); break; }
        if (auto && inp.release) { letGo(); break; }
      }
      if (sg.stage === 'spin') {
        if (lv.kind !== 'station') {
          const b = M.ballPos(sg.s); sg.trail.push({ x: b.x, y: b.y }); if (sg.trail.length > 40) sg.trail.shift();
          const ratio = M.tension(sg.s, lv) / lv.strength;
          setRoar(Math.min(0.35, M.speed(sg.s) / 1400), 200 + M.speed(sg.s) * 2);
          if (ratio > 0.8 && Math.random() < dt * 9) tone('square', 120 + ratio * 60, 90, 0.05, 0.05);
        } else {
          setRoar(sg.s.hold || sg.s.brake ? 0.4 : 0, 300);
          if (sg.s.hold || sg.s.brake) stationJets();
        }
      }
    } else if (sg.stage === 'fly') {
      const f = sg.fly;
      const remain = f.stop - f.dist;
      sg.slow = !reduce && sg.result === 'hit' && remain < 110 ? 0.35 : !reduce && sg.result === 'short' && remain < 50 ? 0.5 : 1;
      const k = dt * sg.slow * (sg.result === 'early' || sg.result === 'late' || sg.result === 'snap' || sg.result === 'snapPull' ? 1.4 : 1);
      f.t += k;
      const v = Math.max(0, f.v - M.SLIDE * f.t);
      f.dist = Math.min(f.stop, f.v * f.t - (M.SLIDE * f.t * f.t) / 2);
      f.x = f.path[0].x + f.ux * f.dist; f.y = f.path[0].y + f.uy * f.dist;
      f.path.push({ x: f.x, y: f.y }); if (f.path.length > 400) f.path.splice(1, 1);
      if (Math.random() < dt * 30 && lvNow().kind === 'pull') puff(f.x, f.y, rnd(-20, 20), rnd(-20, 20), 'drop', rnd(1, 2), rnd(0.3, 0.6));
      const off = f.x < VIEW.x0 - 60 || f.x > VIEW.x1 + 60 || f.y < VIEW.y0 - 60 || f.y > VIEW.y1 + 60;
      if (f.dist >= f.stop - 0.01 || v <= 0 || off) {
        finish(sg.result);
      }
    } else sg.endT += dt;
    if (sg.stage === 'win' && lv.kind === 'station') { sg.s = { ...sg.s, th: sg.s.th + sg.s.w * dt }; }
    if (lv.kind === 'station') stepAstro(dt);
    updateSpin();
  }
  function whoosh() {
    const v = M.speed(sg.s);
    if (lvNow().kind === 'station' || v < 30) return;
    burst('bandpass', 500 + v * 2.2, 300 + v, 0.22, Math.min(0.22, 0.05 + v / 2200), 0, 1.4);
  }
  function stationJets() {
    const s = sg.s, dir = s.hold ? 1 : -1;
    for (let k = 0; k < 4; k++) {
      const a = s.th + k * (TAU / 4) + 0.4, x = STATION_C.x + Math.cos(a) * (RING + TUBE / 2), y = STATION_C.y + Math.sin(a) * (RING + TUBE / 2);
      if (Math.random() < 0.5) puff(x, y, Math.sin(a) * 90 * dir + rnd(-15, 15), -Math.cos(a) * 90 * dir + rnd(-15, 15), 'flame', rnd(3, 6), rnd(0.2, 0.4));
    }
  }
  function stepAstro(dt) {
    const lv = lvNow(), g = M.gForce(sg.s, lv), k = clamp((g - 0.15) / 0.55, 0, 1);
    for (const a of sg.astro) {
      a.k += (k - a.k) * Math.min(1, dt * 3);
      a.a += sg.s.w * a.k * dt;                                  // 站在地板上就跟著轉；飄著的時候太空站在你下面轉
      a.spin += a.vs * (1 - a.k) * dt;
      const floatR = RING - 8 + Math.sin(time * 0.9 + a.spin) * 10;
      a.r = mix(floatR, RING + TUBE / 2 - 19, a.k);
    }
  }

  // ---------- 畫：轉圈圈 ----------
  function grass() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#3f8f4c'); g.addColorStop(1, '#2d6e3a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    ctx.fillStyle = 'rgba(255,255,255,.05)'; for (let x = -800; x < 900; x += 80) ctx.fillRect(x, -400, 40, 800);
    ctx.fillStyle = 'rgba(255,240,140,.8)';
    for (const [x, y] of [[-330, -230], [-250, 200], [180, 230], [420, -250], [-120, -260], [400, 250]]) { for (let k = 0; k < 5; k++) { const a = k * 1.256; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3, 0, 7); ctx.fill(); } }
    // 投擲圈
    ctx.fillStyle = '#c9a46c'; ctx.beginPath(); ctx.arc(0, 0, 44, 0, 7); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
  }
  function ice() {
    screen();
    const g = ctx.createLinearGradient(0, 0, cw, ch); g.addColorStop(0, '#dff3ff'); g.addColorStop(1, '#b8dcf2');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    ctx.strokeStyle = 'rgba(120,170,210,.35)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-60 + i * 40, 30 - i * 10, 120 + i * 30, 0.3 + i * 0.4, 1.4 + i * 0.4); ctx.stroke(); }
    ctx.strokeStyle = '#d94a4a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-60, -300); ctx.lineTo(-60, 300); ctx.stroke();
    ctx.strokeStyle = '#3d77c7'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(200, -300); ctx.lineTo(200, 300); ctx.stroke();
  }
  function space() {
    screen();
    const g = ctx.createRadialGradient(cw * 0.2, ch * 0.9, 10, cw * 0.4, ch * 0.5, Math.max(cw, ch));
    g.addColorStop(0, '#1d2f5e'); g.addColorStop(1, '#03060f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
    stars(0.9);
    // 遠方的地球
    ctx.save(); ctx.beginPath(); ctx.arc(-380, 330, 170, 0, 7); ctx.clip();
    ctx.fillStyle = '#2b6fb8'; ctx.fillRect(-560, 150, 360, 360);
    ctx.fillStyle = '#4d9a58'; ctx.beginPath(); ctx.ellipse(-330, 230, 70, 34, 0.5, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-420, 210, 60, 12, -0.3, 0, 7); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(140,200,255,.5)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(-380, 330, 172, -1.6, -0.2); ctx.stroke();
  }
  function drawKid(lv, s) {
    const ang = s.th, skate = lv.kind === 'pull';
    ctx.save(); ctx.rotate(ang);
    if (skate) {
      const flare = clamp(s.w / 3, 0, 1);
      ctx.fillStyle = '#ed9fba'; ctx.beginPath(); for (let k = 0; k <= 12; k++) { const a = (k / 12) * TAU, rr = 26 + (k % 2 ? 4 + flare * 6 : 0); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.fill();
      ctx.fillStyle = '#c95c86'; ctx.beginPath(); ctx.arc(0, 0, 17, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.ellipse(0, 0, 16, 24, 0, 0, 7); ctx.fill();
    }
    // 手臂伸向繩子
    const reach = skate ? clamp((s.r - 40) / 120, 0.25, 1) * 26 + 6 : 26;
    ctx.strokeStyle = '#f3c9a4'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(reach, -3); ctx.moveTo(0, 12); ctx.lineTo(reach, 3); ctx.stroke();
    ctx.fillStyle = '#f3c9a4'; ctx.beginPath(); ctx.arc(reach + 2, 0, 5, 0, 7); ctx.fill();
    // 頭（從上面看）
    ctx.fillStyle = skate ? '#5a3a24' : '#2e2420'; ctx.beginPath(); ctx.arc(-2, 0, 12, 0, 7); ctx.fill();
    if (skate) { ctx.fillStyle = '#5a3a24'; ctx.beginPath(); ctx.arc(-14, 0, 6, 0, 7); ctx.fill(); ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(-9, 0, 2.5, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  function drawBall(lv, x, y) {
    if (lv.id === 'iron') {
      const g = ctx.createRadialGradient(x - 5, y - 6, 2, x, y, 17); g.addColorStop(0, '#d9dee6'); g.addColorStop(0.35, '#6b717b'); g.addColorStop(1, '#25292f');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.fill();
    } else if (lv.kind === 'pull') {
      const g = ctx.createRadialGradient(x - 4, y - 5, 2, x, y, 14); g.addColorStop(0, '#ffd6d6'); g.addColorStop(0.4, '#e84a4a'); g.addColorStop(1, '#8e1f2a');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = '#d9f04a'; ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x - 9, y, 10, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 9, y, 10, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
    }
  }
  function drawTarget(lv) {
    const t = lv.target, win = sg.stage === 'win', pulse = 1 + (win ? 0.08 * Math.sin(time * 10) : 0);
    ctx.save(); ctx.translate(t.x, t.y); ctx.scale(pulse, pulse);
    if (lv.id === 'ball') {
      ctx.fillStyle = '#7a4a22'; ctx.beginPath(); ctx.arc(0, 0, t.r, 0, 7); ctx.fill();
      ctx.strokeStyle = '#b97a3e'; ctx.lineWidth = 5; for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(0, 0, t.r * (k / 3.4), 0, 7); ctx.stroke(); }
      ctx.strokeStyle = '#d99a56'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, t.r - 3, 0, 7); ctx.stroke();
    } else if (lv.id === 'iron') {
      ctx.fillStyle = '#5b6b7a'; ctx.beginPath(); ctx.arc(0, 0, t.r, 0, 7); ctx.fill();
      ctx.fillStyle = '#4fa8e0'; ctx.beginPath(); ctx.arc(0, 0, t.r - 7, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, (t.r - 12) * (0.6 + 0.4 * Math.sin(time * 2)), 0, 7); ctx.stroke();
    } else {
      for (const [k, c] of [[1, '#3d77c7'], [0.68, '#ffffff'], [0.4, '#d94a4a'], [0.14, '#ffffff']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, t.r * k, 0, 7); ctx.fill(); }
    }
    ctx.restore();
    label(`🎯 ${L(LEVEL_TEXT[lv.id].target)}`, t.x, t.y - t.r - 16, { size: 13 });
  }
  function aimLine(lv, s, fresh) {
    const rel = M.release(s, lv), len = Math.min(rel.d, 700);
    const good = rel.result === 'hit';
    ctx.setLineDash([9, 8]); ctx.lineDashOffset = -time * 40;
    ctx.strokeStyle = good ? 'rgba(110,255,160,.95)' : 'rgba(255,255,255,.75)'; ctx.lineWidth = good ? 4 : 2.5;
    ctx.beginPath(); ctx.moveTo(rel.B.x, rel.B.y); ctx.lineTo(rel.B.x + rel.u.x * len, rel.B.y + rel.u.y * len); ctx.stroke();
    ctx.setLineDash([]); ctx.lineDashOffset = 0;
    // 滑得到的地方：一個小圈
    ctx.strokeStyle = good ? '#6dff9c' : 'rgba(255,255,255,.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(rel.B.x + rel.u.x * len, rel.B.y + rel.u.y * len, 7, 0, 7); ctx.stroke();
    return good && fresh;
  }
  function drawThrow() {
    const lv = lvNow(), s = sg.s;
    if (lv.kind === 'pull') ice(); else grass();
    drawTarget(lv);
    // 轉圈的軌跡（圓）
    if (sg.stage === 'ready' || sg.stage === 'spin') {
      ctx.strokeStyle = lv.kind === 'pull' ? 'rgba(60,110,160,.25)' : 'rgba(255,255,255,.18)'; ctx.lineWidth = 2; ctx.setLineDash([4, 8]);
      ctx.beginPath(); ctx.arc(0, 0, s.r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    // 球留下的尾巴
    if (sg.trail.length > 1) {
      for (let i = 1; i < sg.trail.length; i++) { const a = i / sg.trail.length; ctx.strokeStyle = lv.kind === 'pull' ? `rgba(220,80,90,${a * 0.5})` : `rgba(255,255,220,${a * 0.55})`; ctx.lineWidth = 2 + a * 6; ctx.beginPath(); ctx.moveTo(sg.trail[i - 1].x, sg.trail[i - 1].y); ctx.lineTo(sg.trail[i].x, sg.trail[i].y); ctx.stroke(); }
    }
    if (sg.stage === 'spin' && showAim()) aimLine(lv, s, true);
    // 放手後：直直的路線，還有「你以為的方向」
    if (sg.fly) {
      const f = sg.fly, p0 = f.path[0];
      if (sg.ghostT > 0 && sg.result !== 'snap' && sg.result !== 'snapPull') {
        const a = Math.min(1, sg.ghostT), len = Math.hypot(p0.x, p0.y) || 1, ox = p0.x / len, oy = p0.y / len;
        ctx.globalAlpha = a; ctx.setLineDash([6, 6]); ctx.strokeStyle = '#ff7a62'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p0.x + ox * 100, p0.y + oy * 100); ctx.stroke(); ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        label(T('✖ 往外飛？', '✖ Outwards?'), p0.x + ox * 118, clamp(p0.y + oy * 118, wy(64), wy(ch - 30)), { size: 14, color: `rgba(255,180,165,${a})` });
        label(T('✔ 直直往前！', '✔ Straight on!'), p0.x + f.ux * 110 + f.uy * 26, p0.y + f.uy * 110 - f.ux * 26, { size: 14, color: `rgba(160,255,190,${a})` });
      }
      ctx.strokeStyle = 'rgba(255,240,170,.75)'; ctx.lineWidth = 4; ctx.setLineDash([2, 7]); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(f.x, f.y); ctx.stroke(); ctx.setLineDash([]);
    }
    // 繩子和球
    const B = M.ballPos(s);
    if (sg.stage === 'ready' || sg.stage === 'spin') {
      const ratio = clamp(M.tension(s, lv) / lv.strength, 0, 1.2), hand = { x: Math.cos(s.th) * 30, y: Math.sin(s.th) * 30 };
      ctx.strokeStyle = ratio > 0.8 ? `rgb(${lv.kind === 'pull' ? 220 : 255},${Math.round(220 - (ratio - 0.8) * 500)},${Math.round(200 - (ratio - 0.8) * 500)})` : lv.kind === 'pull' ? '#7a5a3a' : '#f4ead2';
      ctx.lineWidth = lv.id === 'iron' ? 3 : 2.5;
      const wob = ratio > 0.85 && !reduce ? rnd(-2, 2) : 0;
      ctx.beginPath(); ctx.moveTo(hand.x, hand.y); ctx.lineTo(B.x + wob, B.y + wob); ctx.stroke();
      drawBall(lv, B.x, B.y);
    } else if (sg.fly || sg.stage === 'fail' || sg.stage === 'win') {
      const f = sg.fly;
      if (f) { const sc = sg.stage === 'win' ? Math.max(0.5, 1 - sg.endT) : 1; ctx.save(); ctx.translate(f.x, f.y); ctx.scale(sc, sc); drawBall(lv, 0, 0); ctx.restore(); }
      if (sg.snapT > 0) { // 斷掉的繩子甩開
        const a = sg.snapT, p0 = f ? f.path[0] : B;
        ctx.strokeStyle = `rgba(244,234,210,${a})`; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(Math.cos(s.th) * 30, Math.sin(s.th) * 30); ctx.quadraticCurveTo(p0.x * 0.4 + rnd(-8, 8), p0.y * 0.4 + rnd(-8, 8), p0.x * 0.55, p0.y * 0.55 + 20 * (1 - a)); ctx.stroke();
      }
    }
    drawKid(lv, s);
    drawParts();
    if (sg.stage === 'win') label(T('進了！', 'In!'), lv.target.x, lv.target.y + lv.target.r + 20, { size: 18, color: '#ffe08a' });
  }
  function drawStation() {
    const lv = lvNow(), s = sg.s, g = M.gForce(s, lv);
    space();
    ctx.save(); ctx.translate(STATION_C.x, STATION_C.y);
    // 旋轉的甜甜圈
    ctx.rotate(s.th);
    for (let k = 0; k < 4; k++) { ctx.save(); ctx.rotate(k * TAU / 4); ctx.fillStyle = '#5d6676'; ctx.fillRect(28, -7, RING - TUBE / 2 - 28, 14); ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(28, -7, RING - TUBE / 2 - 28, 4); ctx.restore(); }
    ctx.fillStyle = '#9aa3b2'; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill(); ctx.fillStyle = '#c9d0db'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fill();
    ctx.lineWidth = TUBE; ctx.strokeStyle = '#3a4252'; ctx.beginPath(); ctx.arc(0, 0, RING, 0, 7); ctx.stroke();
    ctx.lineWidth = TUBE - 10; ctx.strokeStyle = '#1b2333'; ctx.beginPath(); ctx.arc(0, 0, RING, 0, 7); ctx.stroke();
    ctx.lineWidth = 6; ctx.strokeStyle = g >= lv.band[0] && g <= lv.band[1] ? '#5be28a' : '#a7b2c3'; ctx.beginPath(); ctx.arc(0, 0, RING + TUBE / 2 - 5, 0, 7); ctx.stroke();   // 地板（外圈）
    ctx.fillStyle = '#ffe08a'; for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * (RING - TUBE / 2 + 3), Math.sin(a) * (RING - TUBE / 2 + 3), 2.2, 0, 7); ctx.fill(); }
    ctx.restore();
    // 太空人（自己的角度，站在地板上才跟著轉）
    for (const a of sg.astro) {
      const x = STATION_C.x + Math.cos(a.a) * a.r, y = STATION_C.y + Math.sin(a.a) * a.r;
      ctx.save(); ctx.translate(x, y); ctx.rotate(mix(a.spin, a.a + Math.PI / 2, a.k) + (sg.stage === 'win' ? Math.sin(time * 12 + a.a) * 0.15 : 0)); ctx.scale(1.6, sg.stage === 'fail' && sg.result === 'heavy' ? 1.1 : 1.6);
      ctx.fillStyle = '#f2f4f8'; ctx.beginPath(); ctx.roundRect(-6, -2, 12, 14, 4); ctx.fill();
      ctx.fillStyle = '#f2f4f8'; ctx.beginPath(); ctx.arc(0, -7, 7, 0, 7); ctx.fill();
      ctx.fillStyle = '#2b4a7a'; ctx.beginPath(); ctx.arc(0, -7, 4.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#ff8a3d'; ctx.fillRect(-6, 4, 12, 3);
      ctx.restore();
    }
    drawParts();
    if (g < 0.3 && sg.stage !== 'fail') label(T('太空人飄來飄去……', 'The astronauts are floating…'), STATION_C.x, STATION_C.y + 70, { size: 14, color: '#cfe3f1' });
    if (sg.stage === 'spin' && g >= lv.band[0] && g <= lv.band[1]) label(T(`穩住！${Math.max(0, lv.hold - s.inBand).toFixed(1)} 秒`, `Hold it! ${Math.max(0, lv.hold - s.inBand).toFixed(1)} s`), STATION_C.x, STATION_C.y - 70, { size: 18, color: '#9dffbf' });
    if (sg.stage === 'win') label(T('跟在地球上一樣重！', 'Just as heavy as on Earth!'), STATION_C.x, STATION_C.y - 70, { size: 18, color: '#ffe08a' });
    label(T('↓ 這一邊是「地板」', '↓ This side is the “floor”'), STATION_C.x, STATION_C.y + RING + TUBE / 2 + 18, { size: 12, color: '#c6d3e0' });
  }
  function drawSpin() {
    const lv = lvNow();
    if (lv.kind === 'station') drawStation(); else drawThrow();
    const narrow = cw < 440;
    label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${sg.lv + 1} 關：`, `Level ${sg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id][narrow && lang ? 'short' : 'name'])}`, wx(narrow ? (cw - 50) / 2 : cw / 2), wy(18), { size: narrow ? 14 : 15 });
    label(T(`第 ${sg.tries} 次`, `Try ${sg.tries}`), wx(narrow ? (cw - 50) / 2 : cw / 2), wy(38), { size: 12.5, color: '#ffd9a8' });
    if (sg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🌀 開始」', 'Press “🌀 Start”'), lv.kind === 'station' ? STATION_C.x : 40, lv.kind === 'station' ? STATION_C.y + 110 : 150, { size: 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (sg.slow < 1) label(T('慢動作……', 'Slow motion…'), 30, wy(ch - 22), { size: 14, color: '#ffe08a' });
    gauges();
  }
  /** 左上角的表：速度（綠色＝飛得到、紅色＝繩子會斷）、拉力；太空站是體重和燃料 */
  function gauges() {
    screen();
    const lv = lvNow(), s = sg.s, narrow = cw < 520, h = clamp(ch * 0.34, 80, 200), x0 = 8, y0 = 52, w = narrow ? 74 : 88, bw = narrow ? 18 : 22;
    const c1 = x0 + w * 0.27, c2 = x0 + w * 0.73;
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 64, 12); ctx.fill();
    const by = y0 + 26;
    const bar = (cx, frac, col, bands = []) => {
      ctx.fillStyle = '#0b1626'; ctx.fillRect(cx - bw / 2, by, bw, h);
      for (const [a, b, c] of bands) { ctx.fillStyle = c; ctx.fillRect(cx - bw / 2, by + h - clamp(b, 0, 1) * h, bw, (clamp(b, 0, 1) - clamp(a, 0, 1)) * h); }
      const f = clamp(frac, 0, 1); ctx.fillStyle = col; ctx.fillRect(cx - bw / 2 + 4, by + h - f * h, bw - 8, f * h);
    };
    const txt = (t, x, y, size = 14, col = '#fff') => { ctx.font = `800 ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(t, x, y); };
    if (lv.kind === 'station') {
      const g = M.gForce(s, lv), gmax = 1.7, inBand = g >= lv.band[0] && g <= lv.band[1];
      bar(c1, g / gmax, inBand ? '#5be28a' : g > lv.heavy ? '#ff6b5a' : '#ffc34d', [[lv.band[0] / gmax, lv.band[1] / gmax, 'rgba(80,220,120,.4)'], [lv.heavy / gmax, 1, 'rgba(255,90,70,.4)']]);
      bar(c2, s.fuel / lv.fuel, s.fuel / lv.fuel > 0.25 ? '#94dfe1' : '#ff6b5a');
      txt(`${Math.round(30 * g)}`, c1, y0 + 13, 14, inBand ? '#7dffa6' : '#fff'); txt(`${Math.ceil(s.fuel)}`, c2, y0 + 13, 14, '#cfe9f1');
      txt(T('體重', 'Weight'), c1, by + h + 13, 12, '#c6d3e0'); txt(T('燃料', 'Fuel'), c2, by + h + 13, 12, '#c6d3e0');
      txt(T('公斤', 'kg'), c1, by + h + 29, 10.5, '#8fa3b8');
    } else {
      const v = M.speed(s), need = M.needSpeed(lv, s.r), snap = M.snapSpeed(lv, s.r), vmax = Math.max(500, snap * 1.15);
      const ok = v >= need && v < snap;
      bar(c1, v / vmax, ok ? '#5be28a' : v >= snap * 0.92 ? '#ff6b5a' : '#ffc34d', [[need / vmax, snap / vmax, 'rgba(80,220,120,.38)'], [snap / vmax, 1, 'rgba(255,90,70,.45)']]);
      const tr = M.tension(s, lv) / lv.strength;
      bar(c2, tr / 1.15, tr > 0.85 ? '#ff6b5a' : tr > 0.6 ? '#ffc34d' : '#94dfe1', [[1 / 1.15, 1, 'rgba(255,90,70,.45)']]);
      txt(`${Math.round(v / 10)}`, c1, y0 + 13, 14, ok ? '#7dffa6' : '#fff'); txt(`${Math.round(Math.min(tr, 9.99) * 100)}%`, c2, y0 + 13, narrow ? 11 : 13, tr > 0.85 ? '#ff9a8a' : '#cfe9f1');
      txt(T('速度', 'Speed'), c1, by + h + 13, 12, '#c6d3e0'); txt(T('拉力', 'Pull'), c2, by + h + 13, 12, '#c6d3e0');
      txt(T('會斷↑', 'snaps↑'), c2, by + h + 29, 10.5, '#ff9a8a');
    }
    world();
  }

  // ================= 玩法二：潮汐指揮家 =================
  const tdRunning = () => td.run.btn || td.run.cv || td.run.key;
  const tdProg = () => (td.E - td.E0) / TAU;
  const harborAng = () => td.psi0 - td.E;
  const hAt = (a) => M.tide(a, td.thM, false) + td.moonFade * Math.cos(2 * (a - td.thM));   // 月亮拿走時慢慢變小
  const hNow = () => hAt(harborAng());
  const needsDay = () => ['twice', 'castle', 'fundy'].includes(miNow().id);
  const moonLocked = () => (miNow().id === 'castle' || miNow().id === 'fundy') && td.stage === 'play' && tdProg() > 0.001;
  function selectMission(i) {
    if (!tdUnlocked(i) || !M.MISSIONS[i]) return;
    ac(); td.mi = i; resetMission(); pop(560, 0.1); renderPanel();
  }
  function resetMission() {
    const m = miNow();
    Object.assign(td, { thM: m.moon0 ?? Math.PI / 2, E: 0, E0: 0, psi0: m.id === 'fundy' ? M.FUNDY_AT : M.HARBOR, moon: true, stage: m.id === 'twice' ? 'guess' : 'play', guess: null, highs: 0, lastH: null, lastDh: 0, hMin: Infinity, hMax: -Infinity, hist: [], result: null, sail: 0, washT: 0, lockT: 0, crabT: 0, endT: 0 });
    td.run = { btn: false, cv: false, key: false };
    parts.length = 0; stopRoar();
  }
  function tdGuess(n) { if (td.stage !== 'guess') return; ac(); td.guess = n; td.stage = 'play'; pop(640, 0.1); renderPanel(); }
  function tdRetry() { ac(); const keep = td.guess; resetMission(); if (miNow().id === 'twice' && keep) { td.guess = keep; td.stage = 'play'; } pop(520, 0.08); renderPanel(); }
  function toggleMoon() { if (miNow().id !== 'nomoon' || td.stage !== 'play') return; ac(); td.moon = !td.moon; td.E0 = td.E; tone('sine', td.moon ? 300 : 600, td.moon ? 600 : 200, 0.5, 0.1); renderPanel(); }
  function tdWin() {
    const m = miNow(); td.stage = 'done'; td.endT = 0; stopRoar();
    if (!tdDone.includes(m.id)) { tdDone.push(m.id); save('kidsci-tidespin-tides', tdDone); }
    sg.fresh = null;
    if (m.id === 'crab') unlock('spring');
    if (m.id === 'fundy') unlock('fundy');
    const L0 = tideLayout();
    const cx0 = L0.ins.x + L0.ins.w * (m.id === 'crab' ? xAtLevel(-1.35) : m.id === 'castle' ? castleX() : 0.5), cy0 = L0.ins.y + L0.ins.h * (m.id === 'crab' ? yOf(-1.35) : 0.45);
    confetti(cx0, cy0, 60); ding(); setTimeout(() => ding(), 250);
    floatText(m.id === 'crab' ? T('🦀 找到了！', '🦀 Found them!') : m.id === 'castle' ? T('🏰 保住了！', '🏰 Saved!') : m.id === 'boat' ? T('⛵ 出港！', '⛵ Away!') : '🌊', cx0, cy0 - 40);
    if (m.id === 'boat') { tone('sawtooth', 150, 146, 0.6, 0.08); tone('sawtooth', 190, 186, 0.6, 0.06, 0.05); }
    renderPanel();
  }
  function tdFail(r) {
    td.stage = 'fail'; td.result = r; td.endT = 0; stopRoar();
    tone('sine', 330, 150, 0.45, 0.14); setTimeout(() => tone('sine', 250, 110, 0.5, 0.12), 180);
    if (r === 'washed') { const L0 = tideLayout(); splash(L0.ins.x + L0.ins.w * castleX(), L0.ins.y + L0.ins.h * 0.42, 40); burst('lowpass', 1500, 200, 0.8, 0.4); td.washT = 1; }
    renderPanel();
  }
  function stepTide(dt) {
    stepParts(dt);
    td.lockT = Math.max(0, td.lockT - dt); td.washT = Math.max(0, td.washT - dt * 0.6); td.endT += dt;
    td.moonFade += ((td.moon ? 1 : 0) - td.moonFade) * Math.min(1, dt * 4);
    const m = miNow(), dir = clamp(td.mkey + td.mbtn, -1, 1);
    if (dir && td.stage !== 'done') { if (moonLocked()) td.lockT = 1.2; else { td.thM = M.wrap(td.thM + dir * 1.6 * dt); td.dragged = true; } }
    const canRun = td.stage === 'play';
    const run = canRun && tdRunning();
    const before = hNow();
    if (run) td.E += (TAU / M.DAY_SEC) * dt;
    const h = hNow();
    setRoar(run ? 0.16 : 0, 520, 0.4);
    if (run) {
      td.hist.push(h); if (td.hist.length > 300) td.hist.shift();
      td.hMin = Math.min(td.hMin, h); td.hMax = Math.max(td.hMax, h);
      const dh = h - before;
      if (td.lastDh > 0 && dh <= 0 && h > 0.15) { td.highs++; if (m.id === 'twice') { floatText(T(`🌊 第 ${td.highs} 次漲潮！`, `🌊 High tide ${td.highs}!`), tideLayout().ins.x + tideLayout().ins.w / 2, tideLayout().ins.y + tideLayout().ins.h * 0.3); ding(); } }
      if (dh !== 0) td.lastDh = dh;
    } else if (td.stage === 'play' && td.hist.length && Math.random() < dt * 3) { td.hist.push(h); if (td.hist.length > 300) td.hist.shift(); }
    if (td.stage === 'play') {
      const p = tdProg();
      if (m.id === 'boat' && h >= m.high) tdWin();
      else if (m.id === 'twice' && p >= 1.02) tdWin();
      else if (m.id === 'crab' && h <= m.low) { td.crabT += dt; if (td.crabT > 0.5) tdWin(); }
      else if (m.id === 'castle' && run && h >= m.castle) tdFail('washed');
      else if (m.id === 'castle' && p >= 1) tdWin();
      else if (m.id === 'fundy' && p >= 1) { const r = (td.hMax - td.hMin) * M.FUNDY; if (r >= m.range) tdWin(); else tdFail('small'); }
      else if (m.id === 'nomoon' && !td.moon && p >= 0.5) tdWin();
    }
    if (td.stage === 'done' && m.id === 'boat') td.sail = Math.min(1, td.sail + dt * 0.35);
    updateTide();
  }

  // ---------- 畫：潮汐 ----------
  function tideLayout() {
    const side = cw >= ch * 1.3;
    const sp = side ? { x: 0, y: 0, w: cw * 0.58, h: ch } : { x: 0, y: 0, w: cw, h: ch * 0.58 };
    const ins = side ? { x: cw * 0.58, y: 0, w: cw * 0.42, h: ch } : { x: 0, y: ch * 0.58, w: cw, h: ch * 0.42 };
    const m = Math.min(sp.w, sp.h);
    return { side, sp, ins, cx: sp.x + sp.w * 0.55, cy: sp.y + sp.h * (side ? 0.52 : 0.56), Re: m * 0.15, Ro: m * (side ? 0.36 : 0.34) };
  }
  const LAND = [[0.4, 0.55, 0.42, 0.28], [2.1, 0.5, 0.5, 0.3], [3.6, 0.6, 0.35, 0.45], [5.0, 0.45, 0.3, 0.22]];
  function drawEarth(Lo) {
    const { cx, cy, Re, Ro } = Lo, E = td.E;
    // 太陽（左邊）
    const sunX = Lo.sp.x - Re * 0.6, g = ctx.createRadialGradient(sunX, cy, 4, sunX, cy, Re * 3.2);
    g.addColorStop(0, '#fff6c8'); g.addColorStop(0.25, '#ffd34d'); g.addColorStop(0.5, 'rgba(255,170,60,.35)'); g.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sunX, cy, Re * 3.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(sunX, cy, Re * 1.25, 0, 7); ctx.fill();
    label(T('☀️ 太陽', '☀️ Sun'), Lo.sp.x + 34, cy + Re * 1.55, { size: 12.5, color: '#ffe08a' });
    // 月亮的軌道
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 7]); ctx.beginPath(); ctx.arc(cx, cy, Ro, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    const ph = M.phase(td.thM), mx = cx + Math.cos(td.thM) * Ro, my = cy + Math.sin(td.thM) * Ro;
    // 排成一直線／直角的提示
    if (td.moon && ph === 'spring') { ctx.strokeStyle = 'rgba(255,214,90,.55)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(sunX, cy); ctx.lineTo(cx + (mx - cx) * 1.15, cy + (my - cy) * 1.15); ctx.stroke(); ctx.setLineDash([]); }
    if (td.moon && ph === 'neap') { ctx.strokeStyle = 'rgba(160,200,255,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - Re * 1.6, cy); ctx.lineTo(cx, cy); ctx.lineTo(mx, my); ctx.stroke(); const s = Re * 0.35, ux = Math.cos(td.thM), uy = Math.sin(td.thM); ctx.beginPath(); ctx.moveTo(cx - s, cy); ctx.lineTo(cx - s + ux * s, cy + uy * s); ctx.lineTo(cx + ux * s, cy + uy * s); ctx.stroke(); }
    // 海水鼓起來（誇張畫法）
    ctx.beginPath();
    for (let k = 0; k <= 96; k++) { const a = (k / 96) * TAU, R = Re * (1.05 + 0.09 * (hAt(a) + 1.5)); ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); }
    ctx.closePath();
    const wg = ctx.createRadialGradient(cx, cy, Re, cx, cy, Re * 1.35); wg.addColorStop(0, 'rgba(110,200,255,.95)'); wg.addColorStop(1, 'rgba(60,150,240,.65)');
    ctx.fillStyle = wg; ctx.fill(); ctx.strokeStyle = 'rgba(220,245,255,.8)'; ctx.lineWidth = 1.5; ctx.stroke();
    // 地球
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, Re, 0, 7); ctx.clip();
    ctx.fillStyle = '#2f73c4'; ctx.fillRect(cx - Re, cy - Re, Re * 2, Re * 2);
    ctx.fillStyle = '#4fa35c';
    for (const [a, rf, w, hgt] of LAND) { const aa = a - E, x = cx + Math.cos(aa) * Re * rf, y = cy + Math.sin(aa) * Re * rf; ctx.beginPath(); ctx.ellipse(x, y, Re * w, Re * hgt, aa, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(cx, cy, Re * 0.16, 0, 7); ctx.fill();   // 北極（從上面看）
    ctx.fillStyle = 'rgba(4,10,30,.5)'; ctx.fillRect(cx, cy - Re, Re, Re * 2);   // 背對太陽是晚上
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, Re, 0, 7); ctx.stroke();
    // 港口
    const ha = harborAng(), px = cx + Math.cos(ha) * Re, py = cy + Math.sin(ha) * Re, fundy = miNow().id === 'fundy';
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(cx + Math.cos(ha) * Re * 1.55, cy + Math.sin(ha) * Re * 1.55); ctx.stroke();
    ctx.fillStyle = fundy ? '#ff8a3d' : '#ffd34d'; ctx.beginPath(); ctx.arc(cx + Math.cos(ha) * Re * 1.55, cy + Math.sin(ha) * Re * 1.55, 6, 0, 7); ctx.fill();
    label(fundy ? T('芬迪灣', 'Fundy') : T('🏠 港口', '🏠 Harbour'), clamp(cx + Math.cos(ha) * Re * 1.95, Lo.sp.x + 40, Lo.sp.x + Lo.sp.w - 40), cy + Math.sin(ha) * Re * 1.95, { size: 12.5, color: '#fff3d6' });
    // 月亮：面向太陽（左邊）的那半邊是亮的
    if (td.moonFade > 0.02) {
      const mr = Math.max(9, Re * 0.32);
      ctx.globalAlpha = td.moonFade;
      ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.setLineDash([3, 6]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(mx, my); ctx.stroke(); ctx.setLineDash([]);
      if (!td.dragged && td.stage === 'play') { ctx.strokeStyle = `rgba(255,224,138,${0.5 + 0.5 * Math.sin(time * 5)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mx, my, mr + 8 + 3 * Math.sin(time * 5), 0, 7); ctx.stroke(); }
      ctx.fillStyle = '#3c4150'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.fill();
      ctx.fillStyle = '#e8e6df'; ctx.beginPath(); ctx.arc(mx, my, mr, Math.PI / 2, Math.PI * 1.5); ctx.fill();
      ctx.fillStyle = 'rgba(150,150,160,.6)'; for (const [dx, dy, r] of [[-0.4, -0.2, 0.18], [-0.2, 0.4, 0.12], [-0.55, 0.25, 0.1]]) { ctx.beginPath(); ctx.arc(mx + dx * mr, my + dy * mr, r * mr, 0, 7); ctx.fill(); }
      if (moonLocked()) label('🔒', mx, my, { size: 14 });
      ctx.globalAlpha = 1;
      const pn = ph === 'spring' ? (Math.cos(td.thM) < 0 ? T('🌑 新月：大潮', '🌑 New moon: spring tide') : T('🌕 滿月：大潮', '🌕 Full moon: spring tide')) : ph === 'neap' ? T('🌓 半月：小潮', '🌓 Half moon: neap tide') : T('🌙 月亮', '🌙 Moon');
      if (td.moon && !Lo.side && Lo.Re < 40) label(pn, Lo.sp.x + Lo.sp.w - 8, Lo.sp.y + Lo.sp.h - 12, { size: 12, align: 'right', color: ph === 'spring' ? '#ffe08a' : ph === 'neap' ? '#bcd8ff' : '#e6eef7' });
      else if (td.moon) label(pn, clamp(mx, Lo.sp.x + 70, Lo.sp.x + Lo.sp.w - 70), my + (my > cy && my + mr + 22 < Lo.sp.y + Lo.sp.h ? mr + 15 : -mr - 14), { size: 12.5, color: ph === 'spring' ? '#ffe08a' : ph === 'neap' ? '#bcd8ff' : '#e6eef7' });
    }
  }
  // 海岸側面圖：用比例（0～1）畫，yOf 把潮高換成高度
  const yOf = (h) => 0.56 - h * 0.15;
  const BEACH = [[0, 0.95], [0.2, 0.9], [0.74, 0.36], [1, 0.3]];
  function groundY(x) { for (let i = 1; i < BEACH.length; i++) { const [x0, y0] = BEACH[i - 1], [x1, y1] = BEACH[i]; if (x <= x1) return mix(y0, y1, (x - x0) / (x1 - x0)); } return BEACH[BEACH.length - 1][1]; }
  function xAtLevel(h) { const y = yOf(h), [x0, y0] = BEACH[1], [x1, y1] = BEACH[2]; return clamp(x0 + ((y0 - y) / (y0 - y1)) * (x1 - x0), x0, x1); }
  const castleX = () => xAtLevel(0.75) + 0.035;
  const boatX = () => xAtLevel(0.86);
  function drawShore(Lo) {
    const { ins } = Lo, W = ins.w, H = ins.h, m = miNow(), h = hNow(), fundy = m.id === 'fundy';
    const day = Math.cos(harborAng() - M.SUN_ANGLE) > 0;
    ctx.save(); ctx.translate(ins.x, ins.y);
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    const sk = ctx.createLinearGradient(0, 0, 0, H * 0.6);
    if (day) { sk.addColorStop(0, '#6fb5e8'); sk.addColorStop(1, '#cfe9f7'); } else { sk.addColorStop(0, '#0d1a3a'); sk.addColorStop(1, '#2d3f6e'); }
    ctx.fillStyle = sk; ctx.fillRect(0, 0, W, H);
    if (!day) { ctx.fillStyle = '#fff'; for (let i = 0; i < 14; i++) { ctx.globalAlpha = 0.4 + 0.4 * Math.sin(time * 2 + i); ctx.beginPath(); ctx.arc(((i * 97) % 100) / 100 * W, ((i * 37) % 30) / 100 * H, 1.1, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    const wy0 = yOf(h) * H;
    // 海水
    const sea = ctx.createLinearGradient(0, wy0, 0, H); sea.addColorStop(0, '#3d9be0'); sea.addColorStop(1, '#1b4f8a');
    ctx.fillStyle = sea; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 6) ctx.lineTo(x, wy0 + Math.sin(x * 0.06 + time * 3) * 2); ctx.lineTo(W, H); ctx.fill();
    // 沙灘、陸地
    ctx.fillStyle = fundy ? '#8a6a4e' : '#e4c98e'; ctx.beginPath(); ctx.moveTo(0, H); for (const [x, y] of BEACH) ctx.lineTo(x * W, y * H); ctx.lineTo(W, H); ctx.fill();
    ctx.fillStyle = fundy ? '#5e8a3e' : '#6aa84f'; ctx.beginPath(); ctx.moveTo(0.74 * W, 0.36 * H); ctx.lineTo(W, 0.3 * H); ctx.lineTo(W, 0.36 * H); ctx.lineTo(0.8 * W, 0.4 * H); ctx.fill();
    // 量潮的柱子
    const poleX = fundy ? 0.16 * W : 0.1 * W;
    ctx.fillStyle = '#f4ead2'; ctx.fillRect(poleX - 3, yOf(1.7) * H, 6, (yOf(-1.7) - yOf(1.7)) * H);
    if (fundy) {
      ctx.font = `700 ${Math.max(9.5, Math.min(12, H * 0.035))}px system-ui, sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      for (let mtr = 0; mtr <= 16; mtr += 4) { const y = yOf(mtr / M.FUNDY - 1.5) * H; ctx.fillStyle = '#ff8a3d'; ctx.fillRect(poleX - 3, y - 1, 12, 2.5); ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(8,20,36,.8)'; ctx.lineWidth = 3; ctx.strokeText(`${mtr}m`, poleX + 11, y); ctx.fillText(`${mtr}m`, poleX + 11, y); }
      // 五層樓：和 16 公尺比一比
      const bx = 0.025 * W, bw = Math.max(16, W * 0.07), top = yOf(1.5) * H, bot = yOf(-1.5) * H;
      ctx.fillStyle = 'rgba(255,240,210,.85)'; ctx.fillRect(bx, top, bw, bot - top);
      ctx.strokeStyle = '#8a6a4e'; ctx.lineWidth = 1.5; for (let k = 1; k < 5; k++) { const y = mix(top, bot, k / 5); ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx + bw, y); ctx.stroke(); }
      ctx.fillStyle = '#6fb5e8'; for (let k = 0; k < 5; k++) { const y = mix(top, bot, (k + 0.3) / 5); ctx.fillRect(bx + bw * 0.25, y, bw * 0.5, (bot - top) / 5 * 0.4); }
    } else for (let k = -1; k <= 1; k++) { ctx.fillStyle = '#d94a4a'; ctx.fillRect(poleX - 3, yOf(k) * H - 1, 9, 2.5); }
    // 螃蟹（露出來才會跑出來）
    if (m.id === 'crab' || m.id === 'nomoon') {
      for (let k = 0; k < 3; k++) {
        const xx = xAtLevel(-1.42 + k * 0.05) - 0.01 + k * 0.012, gy = groundY(xx) * H, out = gy < wy0 - 1;
        const big = Math.max(1.1, Math.min(2.2, H / 210)), sc = big * (out ? 1 + 0.15 * Math.sin(time * 8 + k) : 0.6), x = xx * W + (out ? Math.sin(time * 2 + k * 2) * 4 * big : 0);
        ctx.save(); ctx.translate(x, gy - 4 * sc); ctx.scale(sc, sc); ctx.globalAlpha = out ? 1 : 0.35;
        ctx.fillStyle = '#e2542a'; ctx.beginPath(); ctx.ellipse(0, 0, 7, 4.5, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = '#e2542a'; ctx.lineWidth = 1.5; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 5, -2); ctx.lineTo(d * 9, -7); ctx.stroke(); for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.moveTo(d * 4, 1 + j * 2); ctx.lineTo(d * 9, 4 + j * 2); ctx.stroke(); } }
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-2, -4, 1.4, 0, 7); ctx.arc(2, -4, 1.4, 0, 7); ctx.fill();
        ctx.restore();
      }
    }
    // 沙堡
    if (m.id === 'castle') {
      const cx = castleX() * W, gy = groundY(castleX()) * H, s = Math.max(0.7, H / 300), gone = td.stage === 'fail' && td.result === 'washed';
      ctx.save(); ctx.translate(cx, gy); ctx.scale(s, gone ? s * Math.max(0.2, 1 - (1 - td.washT) * 0.8) : s);
      ctx.fillStyle = '#d9b26c'; ctx.fillRect(-14, -18, 28, 18); ctx.fillRect(-18, -28, 10, 28); ctx.fillRect(8, -28, 10, 28);
      for (const x of [-18, -14, 8, 12]) ctx.fillRect(x, -32, 4, 4);
      ctx.fillStyle = '#7a5a2a'; ctx.beginPath(); ctx.arc(0, -4, 4, Math.PI, 0); ctx.fill();
      if (!gone) { ctx.fillStyle = '#ff5a5a'; ctx.fillRect(12, -44, 1.5, 14); ctx.beginPath(); ctx.moveTo(13.5, -44); ctx.lineTo(22, -40); ctx.lineTo(13.5, -37); ctx.fill(); }
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(poleX, yOf(m.castle) * H); ctx.lineTo(cx - 20, yOf(m.castle) * H); ctx.stroke(); ctx.setLineDash([]);
    }
    // 漁船
    if (m.id === 'boat' || m.id === 'twice' || fundy) {
      const bx0 = (fundy ? 0.42 : boatX()) * W, sail = td.sail, bx = bx0 - ease(sail) * W * 0.75;
      const gx = bx / W, gy = groundY(clamp(gx, 0, 1)) * H, floatY = wy0 + Math.sin(time * 2.4) * 1.5;
      const grounded = floatY > gy - 3, by = grounded ? gy - 3 : floatY, tilt = grounded ? 0.18 : Math.sin(time * 2) * 0.04;
      const s = Math.max(0.75, H / 280);
      ctx.save(); ctx.translate(bx, by); ctx.rotate(tilt); ctx.scale(s, s);
      ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(-22, -8); ctx.lineTo(22, -8); ctx.lineTo(16, 2); ctx.lineTo(-16, 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(-8, -18, 14, 10); ctx.fillStyle = '#6fb5e8'; ctx.fillRect(-5, -15, 4, 4); ctx.fillRect(1, -15, 4, 4);
      ctx.strokeStyle = '#5b4034'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(12, -8); ctx.lineTo(12, -30); ctx.stroke();
      ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(12, -30); ctx.lineTo(24, -26); ctx.lineTo(12, -22); ctx.fill();
      ctx.restore();
      if (grounded && H >= 170 && td.stage === 'play' && (m.id === 'boat' || fundy)) label(T('卡住了！', 'Stuck!'), ins.x + bx, ins.y + by - 34 * s, { size: 12, color: '#ffd9a8' });
    }
    ctx.restore();
    // 標題和水位
    const title = fundy ? T('🌊 芬迪灣（側面）', '🌊 Bay of Fundy (side view)') : T('🏠 港口（側面）', '🏠 Harbour (side view)');
    const lvl = h > 0.45 ? T('漲潮', 'High tide') : h < -0.45 ? T('退潮', 'Low tide') : T('不高不低', 'Mid tide');
    const sub = fundy ? T(`水位 ${fmt1(M.fundyMeters(h))} 公尺`, `Water ${fmt1(M.fundyMeters(h))} m`) : `${lvl}${day ? ' ☀️' : ' 🌙'}`;
    if (H < 170) label(`${title.replace(/（.*）|\(.*\)/, '').trim()} · ${sub}`, ins.x + W / 2, ins.y + 14, { size: 12.5 });
    else { label(title, ins.x + W / 2, ins.y + 14, { size: 13 }); label(sub, ins.x + W / 2, ins.y + 32, { size: 12.5, color: '#fff3d6' }); }
    if (fundy && td.hMax > -Infinity) label(T(`今天的潮差：${fmt1((td.hMax - td.hMin) * M.FUNDY)} 公尺`, `Range today: ${fmt1((td.hMax - td.hMin) * M.FUNDY)} m`), ins.x + W - 8, ins.y + H - 14, { size: 12.5, color: '#ffe08a', align: 'right' });
    // 一天的水位小圖
    if (td.hist.length > 2 && H > 150) {
      const gw = Math.min(150, W * 0.42), right = fundy || !Lo.side, gx0 = right ? ins.x + W - gw - 10 : ins.x + 10, gy0 = ins.y + (right && Lo.side ? 64 : 50), gh = Math.min(48, H * 0.16);
      ctx.fillStyle = 'rgba(7,14,28,.55)'; ctx.beginPath(); ctx.roundRect(gx0 - 4, gy0 - 4, gw + 8, gh + 8, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx0, gy0 + gh / 2); ctx.lineTo(gx0 + gw, gy0 + gh / 2); ctx.stroke();
      ctx.strokeStyle = '#94dfe1'; ctx.lineWidth = 2; ctx.beginPath();
      td.hist.forEach((v, i) => { const x = gx0 + (i / 299) * gw, y = gy0 + gh / 2 - (v / 1.6) * (gh / 2); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
    }
  }
  function drawTide() {
    const Lo = tideLayout(), m = miNow();
    screen();
    const g = ctx.createRadialGradient(Lo.cx, Lo.cy, 10, Lo.cx, Lo.cy, Math.max(cw, ch)); g.addColorStop(0, '#16244a'); g.addColorStop(1, '#03060f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    stars(0.8);
    screen();
    drawEarth(Lo);
    drawShore(Lo);
    drawParts();
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 2; ctx.beginPath(); if (Lo.side) { ctx.moveTo(Lo.ins.x, 0); ctx.lineTo(Lo.ins.x, ch); } else { ctx.moveTo(0, Lo.ins.y); ctx.lineTo(cw, Lo.ins.y); } ctx.stroke();
    label(`${MI[m.id].ico} ${T(`任務 ${td.mi + 1}：`, `Mission ${td.mi + 1}: `)}${L(MI[m.id].name)}`, Lo.sp.x + Lo.sp.w / 2, 16, { size: 14 });
    if (needsDay() || m.id === 'nomoon') {
      const p = clamp(tdProg(), 0, 1);
      label(T(`⏱ 過了 ${Math.round(p * M.DAY)} 小時`, `⏱ ${Math.round(p * M.DAY)} hours`), Lo.sp.x + Lo.sp.w / 2, 35, { size: 12.5, color: '#cfe3f1' });
    }
    if (td.lockT > 0) label(T('🔒 一天開始了，月亮先不能動', '🔒 The day has started, the Moon stays put'), Lo.cx, Lo.cy - Lo.Ro - 4 > 30 ? Lo.cy - Lo.Ro - 4 : 36, { size: 13, color: '#ffd9a8' });
    if (td.stage === 'play' && !td.dragged && m.id !== 'twice' && Lo.Re >= 34) label(T('👆 拖月亮', '👆 Drag the Moon'), Lo.cx + Math.cos(td.thM) * Lo.Ro, Lo.cy + Math.sin(td.thM) * Lo.Ro - Math.max(9, Lo.Re * 0.32) - 30, { size: 13, color: '#ffe08a' });
  }

  // ---------- 版面 ----------
  function spinTalk() {
    const lv = lvNow(), s = sg.s, st = sg.stage;
    if (st === 'ready') return L(READY[lv.id]) + (hints[sg.lv] && sg.lv > 0 && lv.kind !== 'station' ? T(' 白色虛線回來幫你了！', ' The white dashed line is back to help you!') : '');
    if (st === 'win') return sg.demo ? T('看到了嗎？<b>先轉到綠色，等虛線碰到目標再放手。</b>換你試試看！', 'See? <b>Get into the green, then let go when the dashed line touches the target.</b> Your turn!') : L(WIN[lv.id]);
    if (st === 'fail') {
      const r = sg.result, fix = r === 'short' && lv.kind === 'pull' ? FIX.shortPull : FIX[r] || FIX.snap;
      return `${L(FAIL[r] || FAIL.snap)} ${L(fix)}${sg.fresh === 'washer' ? T(' 你拿到一張<b>洗衣機脫水</b>卡！', ' You got the <b>spin cycle</b> card!') : ''}`;
    }
    if (st === 'fly') return sg.ghostT > 0 && sg.result !== 'snap' && sg.result !== 'snapPull' ? T('看！球<b>沒有往外飛</b>，沿著放手那一刻的方向<b>直直跑</b>！', 'Look! The ball does <b>not fly outwards</b>. It goes <b>straight on</b> in the direction it had when you let go!') : sg.result === 'snap' || sg.result === 'snapPull' ? T('<b>啪！</b>', '<b>Snap!</b>') : T('飛呀……', 'Off it goes…');
    if (sg.demo) return T('看隊長示範：<b>先轉到綠色，等虛線碰到目標再放手。</b>', 'Watch the Captain: <b>get into the green, then let go when the dashed line touches the target.</b>');
    if (lv.kind === 'station') {
      const g = M.gForce(s, lv);
      if (g >= lv.band[0] && g <= lv.band[1]) return T('<b>就是這樣！</b>放開按鈕，穩住 3 秒。地板推住太空人，就像地球的重力。', '<b>That’s it!</b> Let go of the buttons and hold it for 3 seconds. The floor pushes on the astronauts, just like Earth’s gravity.');
      if (g > lv.band[1]) return T('有點太重了，按 <b>🧯 減速</b>！', 'A bit too heavy, press <b>🧯 Slow down</b>!');
      if (g < 0.3) return T('太空站轉太慢，太空人都<b>飄起來</b>了。按住 <b>🔥 加速</b>！', 'The station spins too slowly, so the astronauts <b>float</b>. Hold <b>🔥 Speed up</b>!');
      return T('越轉越快，地板推得越用力，太空人就<b>站穩</b>了。', 'The faster it spins, the harder the floor pushes, and the astronauts <b>stand firm</b>.');
    }
    const v = M.speed(s), need = M.needSpeed(lv, s.r), snap = M.snapSpeed(lv, s.r);
    if (v >= snap * 0.9) return T('<b>拉力快到紅線了！</b>繩子撐不住了！', '<b>The pull is nearly at the red line!</b> The rope can’t take much more!');
    if (v < need) return lv.kind === 'pull' ? T('<b>按住 🤏 收繩</b>，球會越轉越快！', '<b>Hold 🤏 Pull in</b> and the ball spins faster and faster!') : T('還不夠快，<b>按住 🌀</b>！', 'Not fast enough yet, <b>hold 🌀</b>!');
    if (showAim() && M.release(s, lv).result === 'hit') return T('<b>就是現在！按「✋ 放手」</b>', '<b>Now! Press “✋ Let go”</b>');
    return T('速度<b>綠色</b>了！等球轉到對的地方再<b>放手</b>。', 'The speed is <b>green</b>! Wait for the right moment, then <b>let go</b>.');
  }
  function tideTalk() {
    const m = miNow(), h = hNow(), ph = M.phase(td.thM);
    if (td.stage === 'guess') return L(MI.twice.task);
    if (td.stage === 'done') {
      if (m.id === 'boat') return L(MI.boat.win) + (Math.abs(M.diff(td.thM, harborAng())) > Math.PI / 2 ? T(' 咦？月亮在地球<b>另一邊</b>，港口也漲潮了！', ' Wait, the Moon is on the <b>other side</b> of the Earth and the harbour still got a high tide!') : '');
      if (m.id === 'twice') return (td.guess === 2 ? T('<b>你猜對了！</b>', '<b>You guessed right!</b> ') : T(`你猜 ${td.guess} 次，`, `You guessed ${td.guess}. `)) + L(MI.twice.win);
      if (m.id === 'fundy') return T(`<b>潮差 ${fmt1((td.hMax - td.hMin) * M.FUNDY)} 公尺！</b>`, `<b>A ${fmt1((td.hMax - td.hMin) * M.FUNDY)} m tide range!</b> `) + L(MI.fundy.win) + (sg.fresh === 'fundy' ? T(' 拿到<b>芬迪灣</b>卡！', ' You got the <b>Bay of Fundy</b> card!') : '');
      return L(MI[m.id].win) + (m.id === 'crab' && sg.fresh === 'spring' ? T(' 拿到<b>大潮和小潮</b>卡！', ' You got the <b>spring and neap tides</b> card!') : '');
    }
    if (td.stage === 'fail') {
      if (td.result === 'washed') return T('<b>嘩啦！沙堡被沖走了！</b>月亮和太陽一起拉，漲得太高。改進：把月亮放到和太陽<b>差一個直角</b>的地方（地球的上面或下面）。', '<b>Splash! The sandcastle washed away!</b> The Moon and Sun pulled together and the tide came too high. Fix: put the Moon at a <b>right angle</b> to the Sun (above or below the Earth).');
      return T(`<b>潮差只有 ${fmt1((td.hMax - td.hMin) * M.FUNDY)} 公尺</b>，還不夠大。改進：月亮和太陽要<b>排成一直線</b>，才是大潮。`, `<b>The range was only ${fmt1((td.hMax - td.hMin) * M.FUNDY)} m</b>, not big enough. Fix: the Moon and Sun must <b>line up</b> for a spring tide.`);
    }
    const intro = L(MI[m.id].task);
    if (m.id === 'boat') {
      if (!td.dragged) return T('<b>地球的引力</b>像看不見的繩子，拉著月亮轉圈；月亮也拉著海水！', '<b>Earth’s gravity</b> is an invisible rope that swings the Moon round, and the Moon pulls on the sea too! ') + intro;
      return h > 0.3 ? T('水變深了，<b>再對準一點</b>！', 'The water is rising, <b>line it up a bit more</b>!') : intro;
    }
    if (m.id === 'twice') return tdRunning() ? T(`數數看……已經漲潮 <b>${td.highs}</b> 次。`, `Count them… <b>${td.highs}</b> high tide${td.highs === 1 ? '' : 's'} so far.`) : T(`你猜一天 <b>${td.guess}</b> 次。<b>按住 ⏩</b>，讓地球轉一整圈，數數看！`, `You guessed <b>${td.guess}</b>. <b>Hold ⏩</b> to turn the Earth once and count!`);
    if (m.id === 'crab') {
      if (ph !== 'spring' && h < -0.8 * M.amplitude(td.thM)) return T('退潮了，可是<b>退得不夠遠</b>，螃蟹躲在更遠的地方。試試把月亮和太陽<b>排成一直線</b>！', 'Low tide, but <b>not far enough out</b>. The crabs are further away. Try <b>lining up</b> the Moon and the Sun!');
      if (ph === 'spring') return T('<b>排成一直線了！</b>現在<b>按住 ⏩</b>，等港口退到最低。', '<b>Lined up!</b> Now <b>hold ⏩</b> until the harbour reaches its lowest tide.');
      return intro;
    }
    if (m.id === 'castle') {
      if (tdProg() > 0.001) return T('一天過去中……海水<b>不要碰到虛線</b>！', 'The day goes by… the water <b>must not reach the dashed line</b>!');
      if (ph === 'neap') return T('<b>差一個直角！</b>現在按住 ⏩ 過一整天。', '<b>A right angle!</b> Now hold ⏩ for a whole day.');
      return intro;
    }
    if (m.id === 'fundy') return tdProg() > 0.001 ? T('看柱子上的公尺數，<b>水升得好快！</b>', 'Watch the metres on the post, <b>the water rises so fast!</b>') : intro;
    if (m.id === 'nomoon') return !td.moon ? T('<b>月亮不見了！</b>按住 ⏩ 看看海水還鼓不鼓得起來。', '<b>The Moon is gone!</b> Hold ⏩ and see if the sea still bulges.') : intro;
    return intro;
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('轉圈圈和潮汐紀錄卡', 'Spin & tide cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((id) => { const R = REC[id], got = records.includes(id); return `<button type="button" data-rec="${id}" class="${got ? 'got' : 'locked'}${sg.fresh === id ? ' fresh' : ''}${sg.showRec === id ? ' on' : ''}" aria-pressed="${sg.showRec === id}"><span class="big">${got ? R.ico : '❔'}</span><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${sg.showRec ? `<p class="fact">${REC[sg.showRec].ico} ${records.includes(sg.showRec) ? L(REC[sg.showRec].text) : T(`還沒拿到。${L(REC[sg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[sg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starHtml = (n) => `<div class="stars" aria-label="${T(`${n} 顆星`, `${n} stars`)}">${[1, 2, 3].map((k) => `<i class="${k <= n ? 'on' : ''}">★</i>`).join('')}</div>`;
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    $('.lab')?.classList.toggle('tide', tab === 'tide');
    if (tab === 'spin') {
      const lv = lvNow(), top = unlockedLevel(), st = sg.stage, kind = lv.kind;
      const holdTxt = kind === 'pull' ? T('🤏 按住收繩', '🤏 Hold to pull in') : kind === 'station' ? T('🔥 按住加速', '🔥 Hold to speed up') : T('🌀 按住轉快', '🌀 Hold to spin');
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🌀 ${T('開始！', 'Start!')}</button>` : ''}
        ${st === 'spin' || st === 'fly' ? `<div class="pad">
            <button class="cta hold spin" id="hold" type="button" ${sg.demo || st === 'fly' ? 'disabled' : ''}>${holdTxt}</button>
            ${kind === 'station' ? `<button class="cta hold brake" id="brake" type="button" ${sg.demo ? 'disabled' : ''}>🧯 ${T('按住減速', 'Hold to slow')}</button>` : `<button class="cta let" id="let" type="button" ${sg.demo || st === 'fly' ? 'disabled' : ''}>✋ ${T('放手！', 'Let go!')}</button>`}
          </div>
          <p class="keys">${kind === 'station' ? T('鍵盤：空白鍵或 ↑ 加速、↓ 減速', 'Keyboard: Space or ↑ to speed up, ↓ to slow down') : T(`鍵盤：空白鍵或 ↑ ${kind === 'pull' ? '收繩' : '轉快'}、Enter 或 ↓ 放手`, `Keyboard: Space or ↑ to ${kind === 'pull' ? 'pull in' : 'spin'}, Enter or ↓ to let go`)}</p>` : ''}
        ${st === 'win' ? `${starHtml(sg.stars)}${sg.newBest && !sg.demo ? `<p class="keys" style="text-align:center;margin:0">${T('新紀錄！', 'New best!')}</p>` : ''}${sg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : sg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[sg.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[sg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次，拿更多星星', 'Play again for more stars')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：潮汐指揮家 →', 'Next: Tide conductor →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再試一次', 'Try again')}</button>${sg.fails >= 2 && !sg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" aria-pressed="${sg.lv === i}" ${i > top || st === 'spin' || st === 'fly' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><em>${best[i] ? '★'.repeat(best[i]) + '☆'.repeat(3 - best[i]) : ''}</em></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startSpin());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(sg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('tide'));
      $('#let')?.addEventListener('click', letGo);
      bindHold($('#hold'), (on) => { sg.held.btn = on; });
      bindHold($('#brake'), (on) => { sg.held.brake = on; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      spinKey = ''; updateSpin();
    } else {
      const m = miNow(), st = td.stage, allDone = M.MISSIONS.every((x) => tdDone.includes(x.id));
      const prog = needsDay() || m.id === 'nomoon' ? clamp(tdProg() / (m.id === 'nomoon' ? 0.5 : 1), 0, 1) : null;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${tideTalk()}</p></div>
        ${prog !== null && st !== 'guess' ? `<div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(prog * 100)}" aria-label="${T('一天的進度', 'Progress through the day')}"><i id="progbar" style="width:${prog * 100}%"></i></div>` : ''}
        ${st === 'guess' ? `<div class="choices">${GUESS.map(([n, ico]) => `<button type="button" data-guess="${n}"><span class="big">${ico}</span>${T(`${n} 次`, `${n} time${n > 1 ? 's' : ''}`)}</button>`).join('')}</div>` : ''}
        ${st === 'play' ? `<div class="pad" style="grid-template-columns:60px 1fr 60px">
            <button class="ghost wide hold" id="mleft" type="button" aria-label="${T('月亮往回轉', 'Move the Moon back')}">↺</button>
            <button class="cta hold spin" id="run" type="button">⏩ ${T('按住讓時間走', 'Hold to run time')}</button>
            <button class="ghost wide hold" id="mright" type="button" aria-label="${T('月亮往前轉', 'Move the Moon on')}">↻</button>
          </div>
          ${m.id === 'nomoon' ? `<button class="ghost wide" id="moon" type="button" aria-pressed="${!td.moon}">${td.moon ? T('🌑 拿走月亮', '🌑 Take the Moon away') : T('🌕 月亮回來', '🌕 Bring the Moon back')}</button>` : ''}
          <p class="keys">${T('鍵盤：← → 移動月亮、按住空白鍵讓時間走', 'Keyboard: ← → move the Moon, hold Space to run time')}</p>` : ''}
        <div class="mission-now"><span class="big">${MI[m.id].ico}</span><div><b>${T(`任務 ${td.mi + 1}：`, `Mission ${td.mi + 1}: `)}${L(MI[m.id].name)}</b><span>${st === 'done' ? T('完成！', 'Done!') : m.id === 'boat' ? T('拖月亮 → 港口漲潮', 'Drag the Moon → high tide') : m.id === 'twice' ? T('讓地球轉一圈', 'Turn the Earth once') : m.id === 'crab' ? T('排成一直線 → 等退潮', 'Line up → wait for low tide') : m.id === 'castle' ? T('一整天都不淹到沙堡', 'Keep it dry for a day') : m.id === 'fundy' ? T('一天的潮差 ≥ 15 公尺', 'Range ≥ 15 m in a day') : T('拿走月亮，過半天', 'Remove the Moon, wait half a day')}</span></div></div>
        ${st === 'done' ? (td.mi < M.MISSIONS.length - 1 ? `<button class="cta next" id="nextmi" type="button">${T(`下一個任務：${L(MI[M.MISSIONS[td.mi + 1].id].name)} →`, `Next: ${L(MI[M.MISSIONS[td.mi + 1].id].name)} →`)}</button>` : '') + `<button class="ghost" id="tdagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        ${st === 'fail' ? `<button class="cta" id="tdagain" type="button">🔁 ${T('再試一次', 'Try again')}</button>` : ''}
        ${allDone ? `<div class="badge"><span class="big">🏅</span><div><b>${T('潮汐指揮家', 'Tide conductor')}</b><span>${T('六個任務都完成了！', 'All six missions done!')}</span></div></div>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">${M.MISSIONS.map((x, i) => `<li class="${tdDone.includes(x.id) ? 'done' : ''}"><button type="button" class="mi" data-mi="${i}" aria-pressed="${td.mi === i}" ${tdUnlocked(i) ? '' : 'disabled'}><span class="ico">${tdUnlocked(i) ? MI[x.id].ico : '🔒'}</span>${i + 1}. ${L(MI[x.id].name)}</button></li>`).join('')}</ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-guess]').forEach((b) => { b.onclick = () => tdGuess(+b.dataset.guess); });
      panel.querySelectorAll('[data-mi]').forEach((b) => { b.onclick = () => selectMission(+b.dataset.mi); });
      bindHold($('#run'), (on) => { td.run.btn = on; if (on) ac(); });
      bindHold($('#mleft'), (on) => { td.mbtn = on ? -1 : td.mbtn === -1 ? 0 : td.mbtn; });
      bindHold($('#mright'), (on) => { td.mbtn = on ? 1 : td.mbtn === 1 ? 0 : td.mbtn; });
      $('#moon')?.addEventListener('click', toggleMoon);
      $('#nextmi')?.addEventListener('click', () => selectMission(td.mi + 1));
      $('#tdagain')?.addEventListener('click', tdRetry);
      tideKey = ''; updateTide();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { sg.showRec = sg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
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
  let spinKey = '', tideKey = '';
  function updateSpin() {
    if (tab !== 'spin' || !$('#talk')) return;
    const lv = lvNow(), s = sg.s, talk = spinTalk();
    const aimOk = sg.stage === 'spin' && lv.kind !== 'station' && showAim() && M.release(s, lv).result === 'hit' && M.speed(s) >= M.needSpeed(lv, s.r);
    const key = `${talk}|${aimOk}|${sg.input.hold}|${sg.input.brake}|${sg.stage}`;
    if (key === spinKey) return; spinKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#let')?.classList.toggle('alert', aimOk);
    $('#hold')?.classList.toggle('on', !!sg.input.hold && sg.stage === 'spin');
    $('#brake')?.classList.toggle('on', !!sg.input.brake && sg.stage === 'spin');
    canvas?.setAttribute('aria-label', lv.kind === 'station'
      ? T(`旋轉太空站：體重 ${Math.round(30 * M.gForce(s, lv))} 公斤（地球上 30 公斤），燃料 ${Math.ceil(s.fuel)} 秒。`, `Spinning station: weight ${Math.round(30 * M.gForce(s, lv))} kg (30 kg on Earth), fuel ${Math.ceil(s.fuel)} s.`)
      : T(`${L(LEVEL_TEXT[lv.id].name)}：小朋友用繩子甩球轉圈，速度 ${Math.round(M.speed(s) / 10)}，繩子拉力 ${Math.round((M.tension(s, lv) / lv.strength) * 100)}%。`, `${L(LEVEL_TEXT[lv.id].name)}: a child swings a ball on a rope, speed ${Math.round(M.speed(s) / 10)}, rope pull ${Math.round((M.tension(s, lv) / lv.strength) * 100)}%.`));
  }
  function updateTide() {
    if (tab !== 'tide' || !$('#talk')) return;
    const talk = tideTalk(), run = tdRunning() && td.stage === 'play';
    const pb = $('#progbar'); if (pb) { const m = miNow(); pb.style.width = `${clamp(tdProg() / (m.id === 'nomoon' ? 0.5 : 1), 0, 1) * 100}%`; }
    const key = `${talk}|${run}|${td.stage}`;
    if (key === tideKey) return; tideKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#run')?.classList.toggle('on', run);
    canvas?.setAttribute('aria-label', T(`地球和月亮（從北極上面往下看），太陽在左邊。月亮${M.phase(td.thM) === 'spring' ? '和太陽排成一直線' : M.phase(td.thM) === 'neap' ? '和太陽差一個直角' : ''}。港口現在${hNow() > 0.45 ? '漲潮' : hNow() < -0.45 ? '退潮' : '在中間'}。`, `The Earth and Moon seen from above the North Pole, with the Sun on the left. The Moon is ${M.phase(td.thM) === 'spring' ? 'lined up with the Sun' : M.phase(td.thM) === 'neap' ? 'at a right angle to the Sun' : 'between'}. The harbour has ${hNow() > 0.45 ? 'high tide' : hNow() < -0.45 ? 'low tide' : 'mid tide'}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (sg.stage === 'spin' || sg.stage === 'fly') resetSpin();
    td.run = { btn: false, cv: false, key: false }; td.mbtn = 0; td.mkey = 0;
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    renderPanel(); requestAnimationFrame(resize);
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }

  function render() {
    document.documentElement.lang = lang ? 'en' : 'zh-Hant';
    document.title = `${L(C.title)}｜${T('科學好好聽實驗遊戲', 'Science Good Listen experiment game')}`;
    const open = $('#grown')?.open;
    $('#app').innerHTML = `
      <header class="topbar">
        <a class="brand" href="../catalog/" aria-label="${T('全部實驗遊戲', 'All experiment games')}"><img src="logo.png" alt="${T('科學好好聽', 'Science Good Listen')}" width="116" height="46"></a><span class="gamepill">🎮 ${T('實驗遊戲', '<span class="lg">Experiment game</span><span class="sh">Game</span>')}</span>
        <div class="switch" role="group" aria-label="${T('語言', 'Language')}"><button type="button" id="zh" aria-pressed="${!lang}">中文</button><button type="button" id="en" aria-pressed="${!!lang}">EN</button></div>
      </header>
      <main class="wrap">
        <section class="hero">
          <p class="eyebrow">🎧 ${C.podcast.ep} · C.14 · ${T('看不見的拔河', 'The invisible tug of war')}</p>
          <h1>${T('甩出去！<em>轉圈圈</em>和月亮的拔河', 'Let go! <em>Spinning</em>, the Moon and the tides')}</h1>
          <p class="sub">${T('繩子拉著球轉圈，一放手，球會往外飛嗎？地球拉著月亮轉圈，月亮又拉著大海跳舞。抓準時機放手，再當潮汐指揮家！', 'A rope pulls a ball round in a circle. Let go, and does it fly outwards? The Earth pulls the Moon round, and the Moon makes the sea dance. Time your throw, then become the tide conductor!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="spin" aria-selected="${tab === 'spin'}"><span class="n">1</span><span class="t">🌀 ${T('轉圈圈大挑戰', 'Spin challenge')}<small>${T('抓時機放手，甩進目標', 'Time it, let go, hit it')}</small></span></button>
          <button type="button" role="tab" data-tab="tide" aria-selected="${tab === 'tide'}"><span class="n">2</span><span class="t">🌊 ${T('潮汐指揮家', 'Tide conductor')}<small>${T('拖月亮，指揮大海', 'Drag the Moon, move the sea')}</small></span></button>
        </div>
        <div class="lab${tab === 'tide' ? ' tide' : ''}">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game picture')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('轉圈圈和潮汐的三個祕密', 'Three secrets of spinning and tides')}</h2>
          <div class="steps">
            <article><div class="ico">🎯</div><h3>${T('放手後，球往前直直跑', 'Let go, and it runs straight on')}</h3><p>${T('球會轉圈，是因為繩子一直把它往中間拉，這叫<b>向心力</b>。一放手就沒有人拉，球沿著那一刻的方向（切線）直直跑。坐車轉彎覺得被「甩出去」，其實是身體想直直走，這個「離心力」是轉圈的人才感覺得到的假想力。', 'A ball goes round because the rope keeps pulling it towards the middle: the <b>centripetal force</b>. Let go and nothing pulls, so it runs straight on along the tangent. When a car turns and you feel “thrown out”, your body is really just trying to go straight. That “centrifugal force” is only felt by someone going round, so scientists call it a fictitious force.')}</p></article>
            <article><div class="ico">⛸️</div><h3>${T('收手轉更快、轉圈做重力', 'Arms in, spin faster; spin to make gravity')}</h3><p>${T('花式滑冰選手把手臂收回來就轉得更快。洗衣機脫水時，水滴沒被抓住，就沿切線飛出小洞。太空站如果轉起來，地板會一直推住太空人，就像有了重力。', 'Figure skaters spin faster when they pull their arms in. In the spin cycle, nothing holds on to the water drops, so they fly out through the holes along the tangent. If a space station spins, its floor keeps pushing on the astronauts, just like gravity.')}</p></article>
            <article><div class="ico">🌊</div><h3>${T('海水兩邊鼓起來', 'The sea bulges on both sides')}</h3><p>${T('月亮的引力讓海水在地球面向月亮和背對月亮的兩邊鼓起來，地球轉一圈，海邊就漲潮兩次。太陽也會拉，力量大約是月亮的一半：排成一直線是大潮，差一個直角是小潮。', 'The Moon’s gravity makes the sea bulge on the side of the Earth facing the Moon and on the side facing away, so as the Earth turns, the shore gets two high tides. The Sun pulls too, about half as strongly: lined up makes a spring tide, a right angle makes a neap tide.')}</p></article>
          </div>
          <p class="more">${T('月亮和地球也在拔河：潮汐像煞車一樣，讓地球轉得越來越慢（一天非常非常慢地變長），月亮也每年離我們大約 4 公分。如果沒有月亮，地球的潮汐會小很多。', 'The Moon and Earth are in a tug of war too: tides act like a brake that slowly slows the Earth’s spin (the day gets longer, very, very slowly), and the Moon drifts about 4 cm further away each year. Without the Moon, Earth’s tides would be much smaller.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》的兩集：EP.72 講月亮怎麼「拉勾勾」讓海水漲退、大潮小潮和芬迪灣；VIP 的 C.14 講向心力和離心力的隱形拔河，從洗衣機、花式滑冰到太空站的人造重力。', 'This experiment game goes with two Science Good Listen episodes: EP.72 on how the Moon “hooks pinkies” with the sea to make tides, spring and neap tides and the Bay of Fundy; and the VIP episode C.14 on the invisible tug of war between centripetal and centrifugal force, from washing machines and figure skating to artificial gravity in space.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的力與能量島聽故事（EP.72）', 'Listen on Force & Energy Island (EP.72)')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/c14/">${T('也聽 C.14 轉圈圈的魔法（VIP）', 'Also hear C.14 (VIP)')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); spinKey = ''; tideKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      ac();
      if (tab === 'spin') {
        if (sg.stage === 'ready') { startSpin(); return; }
        if (sg.stage === 'spin' && !sg.demo) { sg.held.cv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
        return;
      }
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, Lo = tideLayout();
      const inSpace = Lo.side ? x < Lo.ins.x : y < Lo.ins.y, d = Math.hypot(x - Lo.cx, y - Lo.cy);
      try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
      if (!inSpace || d < Lo.Re * 1.35) { td.run.cv = true; return; }
      if (td.stage === 'done' || td.stage === 'guess') return;
      if (moonLocked()) { td.lockT = 1.5; return; }
      td.drag = true; td.dragged = true; td.thM = M.wrap(Math.atan2(y - Lo.cy, x - Lo.cx)); pop(420, 0.05);
    };
    canvas.onpointermove = (e) => {
      if (tab !== 'tide' || !td.drag) return;
      if (moonLocked()) { td.drag = false; return; }
      const r = canvas.getBoundingClientRect(), Lo = tideLayout();
      td.thM = M.wrap(Math.atan2(e.clientY - r.top - Lo.cy, e.clientX - r.left - Lo.cx));
    };
    canvas.onpointerup = canvas.onpointercancel = () => { sg.held.cv = false; td.run.cv = false; td.drag = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  const isKey = (e, list) => list.includes(e.key);
  const K_HOLD = [' ', 'ArrowUp', 'w', 'W'], K_LET = ['ArrowDown', 'Enter', 's', 'S'], K_LEFT = ['ArrowLeft', 'a', 'A'], K_RIGHT = ['ArrowRight', 'd', 'D'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], [data-mi], [data-guess], #moon, #tdagain, #nextmi, #retry, #nextlv, #next, #demo, #go')) return;
    if (tab === 'spin') {
      const lv = lvNow();
      if (sg.stage === 'spin' && !sg.demo) {
        if (isKey(e, K_HOLD)) { sg.keys.hold = true; e.preventDefault(); }
        else if (isKey(e, K_LET)) { if (lv.kind === 'station') sg.keys.brake = true; else if (!e.repeat) letGo(); e.preventDefault(); }
      } else if (sg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startSpin(); e.preventDefault(); }
    } else {
      if (isKey(e, K_HOLD)) { td.run.key = true; ac(); e.preventDefault(); }
      else if (isKey(e, K_LEFT)) { td.mkey = -1; e.preventDefault(); }
      else if (isKey(e, K_RIGHT)) { td.mkey = 1; e.preventDefault(); }
    }
  });
  window.addEventListener('keyup', (e) => {
    if (isKey(e, K_HOLD)) { sg.keys.hold = false; td.run.key = false; }
    if (isKey(e, K_LET)) sg.keys.brake = false;
    if (isKey(e, K_LEFT) && td.mkey === -1) td.mkey = 0;
    if (isKey(e, K_RIGHT) && td.mkey === 1) td.mkey = 0;
  });
  window.addEventListener('blur', () => { sg.keys = { hold: false, brake: false }; sg.held = { btn: false, cv: false, brake: false }; td.run = { btn: false, cv: false, key: false }; td.mkey = 0; td.mbtn = 0; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'spin') { stepSpin(dt); drawSpin(); } else { stepTide(dt); drawTide(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { sg.lv = unlockedLevel(); }
  { let i = 0; while (i < M.MISSIONS.length - 1 && tdDone.includes(M.MISSIONS[i].id)) i++; td.mi = i; }
  resetSpin(); resetMission();
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__tidespin = { sg, td, M, startSpin, retry, demo, letGo, selectLevel, setTab, selectMission, tdGuess, tdRetry, toggleMoon, hNow, tideLayout,
    play(i) { if (i !== undefined) sg.lv = i; resetSpin(); sg.auto = true; startSpin(); },
    setMoon(a) { td.thM = M.wrap(a); td.dragged = true; },
    runDay(days = 1) { td.run.key = true; return new Promise((res) => setTimeout(() => { td.run.key = false; res(); }, days * M.DAY_SEC * 1000 + 150)); },
    get records() { return records; }, get best() { return best; }, get tdDone() { return tdDone; }, get cam() { return cam; } };
})();
