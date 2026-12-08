'use strict';
// GPS 偵探找小狗——聽衛星的「逼」、畫圈圈、找交點（GPS 偵探），再用通訊衛星把視訊接力送到地球另一邊（太空傳聲筒）。規則和數字來自 gpsfind-model.js。
(() => {
  const C = window.CONFIG, M = window.GpsfindModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'gps';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const EP79 = 'https://play.kidsci.app/ep/79/';
  const COLORS = ['#ffd166', '#7fd6ff', '#ff8fab', '#9be564', '#c9a7ff'];
  const fmtM = (m) => (m >= 1000 ? T(`${(m / 1000).toFixed(1)} 公里`, `${(m / 1000).toFixed(1)} km`) : T(`${Math.round(m)} 公尺`, `${Math.round(m)} m`));
  const fmtT = (t) => t.toFixed(6).replace(/(\d{3})(\d{3})$/, '$1 $2');

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    trio: { ico: '🐶', name: ['三位偵探', 'Three detectives'], short: ['三位偵探', 'Three sats'] },
    clock: { ico: '⏱️', name: ['手機時鐘不準', 'A sloppy phone clock'], short: ['時鐘不準', 'Clock'] },
    city: { ico: '🏙️', name: ['大樓反射', 'Bouncing off buildings'], short: ['大樓反射', 'City'] },
    einstein: { ico: '⚛️', name: ['愛因斯坦的時鐘（1977）', "Einstein's clock (1977)"], short: ['愛因斯坦', 'Einstein'] },
  };
  const READY = {
    trio: ['小狗 Lucky 走丟了，牠的項圈裡有 GPS！<b>點 🛰️ 衛星</b>聽它的「逼」：訊號跑多久，就知道 Lucky 離衛星多遠，畫成一個<b>圈圈</b>。圈圈交在哪裡，Lucky 就在哪裡！', 'Lucky the puppy is lost, and her collar has GPS! <b>Tap a 🛰️ satellite</b> to hear its “beep”. How long the signal takes tells you how far Lucky is from that satellite, drawn as a <b>circle</b>. Where the circles cross, that is where Lucky is!'],
    clock: ['這次項圈的<b>時鐘不準</b>：差百萬分之一秒，光就多跑 300 公尺，所有圈圈一起變太大！<b>拖一個圈圈的邊</b>，全部圈圈會一起變大變小，調到<b>交在同一點 ✨</b>。', 'This time the collar’s <b>clock is off</b>. One millionth of a second wrong means light travels 300 metres more, so every circle is too big! <b>Drag the edge of a circle</b> and all of them grow or shrink together. Make them <b>meet at one point ✨</b>.'],
    city: ['Lucky 跑進高樓大廈裡！有一顆<b>低低的衛星</b>被大樓擋住，聽到的是<b>撞到大樓反射</b>的回音，多繞了路，圈圈太大。找出怎麼調都對不上的圈圈，<b>再點一次那顆衛星</b>把它丟掉。', 'Lucky has run in among the skyscrapers! One <b>low satellite</b> is hidden behind a building, so you hear an echo that <b>bounced off a building</b> and took a longer path: its circle is too big. Find the circle that never fits and <b>tap that satellite again</b> to drop it.'],
    einstein: ['<b>1977 年真的量到了</b>：衛星在高高的太空，<b>時鐘每天會快大約 38 微秒</b>（愛因斯坦的相對論）。這些衛星還沒修正，有的已經在太空 3 天！先按 <b>⚛️ 相對論修正</b>，再調項圈的時鐘。', '<b>Measured for real in 1977</b>: high up in space, a satellite’s <b>clock runs about 38 microseconds a day fast</b> (Einstein’s relativity). These satellites have not been corrected, and some have been up for 3 days! Press <b>⚛️ Relativity fix</b> first, then set the collar’s clock.'],
  };
  const FOUND = {
    trio: ['<b>找到 Lucky 了！</b>一個圈圈不夠、兩個圈圈交在兩個點，三個圈圈只會交在一個點——這就是<b>三邊定位</b>。', '<b>You found Lucky!</b> One circle is not enough and two circles cross at two points, but three circles meet at just one point. That is <b>trilateration</b>.'],
    clock: ['<b>找到了！</b>項圈和手機的時鐘不夠準。真的 GPS 在立體的太空裡，3 顆衛星找位置、<b>第 4 顆</b>幫忙對時間，所以至少要聽到 4 顆。', '<b>Found her!</b> Collars and phones do not have perfect clocks. Real GPS works in 3-D space, so 3 satellites find the place and a <b>4th</b> fixes the time: you need at least 4.'],
    city: ['<b>找到了！</b>在高樓中間，訊號會撞到大樓反射，多繞路就多算了距離。手機會多聽幾顆衛星，把怪怪的丟掉。', '<b>Found her!</b> Among tall buildings, signals bounce off walls, and a longer path means a distance that is too long. Phones listen to extra satellites and throw out the odd one.'],
    einstein: ['<b>你修好愛因斯坦的時鐘了！</b>1977 年 NTS-2 衛星真的量到：太空裡的時鐘跑得比地面快。不修正，每天大約會差 10 公里！現在的 GPS 衛星上太空前，就先把時鐘調慢一點點。', '<b>You fixed Einstein’s clock!</b> In 1977 the NTS-2 satellite really measured it: clocks in orbit run faster than on the ground. Left alone, positions would drift by about 10 km a day! Today’s GPS clocks are set a tiny bit slow before launch.'],
  };
  const WHY = {
    none: ['還沒聽任何一顆衛星，無人機只能亂猜。', 'You did not listen to any satellite, so the drone just guessed.'],
    one: ['只有一個圈圈，Lucky 可能在圈圈上的任何地方。', 'With one circle, Lucky could be anywhere on it.'],
    two: ['兩個圈圈交在<b>兩個點</b>，你可能選到另一個了！', 'Two circles cross at <b>two points</b>, and you may have picked the wrong one!'],
    clock: ['圈圈沒有交在同一點：<b>時鐘不準</b>，每個圈圈都差了一樣多。', 'The circles do not meet at one point: <b>the clock is off</b>, so every circle is wrong by the same amount.'],
    bounce: ['有一顆衛星的訊號<b>撞到大樓反射</b>，多繞了路，它的圈圈太大。', 'One satellite’s signal <b>bounced off a building</b> and took a longer path, so its circle is too big.'],
    rel: ['衛星的時鐘<b>跑太快</b>了！沒有相對論修正，圈圈差了好幾公里。', 'The satellite clocks <b>run fast</b>! Without the relativity fix the circles are kilometres off.'],
    aim: ['圈圈都對了，可是 🔍 沒有放在交點上。', 'The circles were right, but the 🔍 was not on the crossing point.'],
    dark: ['<b>天黑了！</b>無人機的探照燈照不到 Lucky。', '<b>It got dark!</b> The drone’s searchlight could not find Lucky.'],
  };
  const FIX = {
    none: ['先點 🛰️ 衛星，聽它的「逼」。', 'Tap a 🛰️ satellite first and listen for its beep.'],
    one: ['再聽兩顆衛星，看圈圈交在哪裡。', 'Listen to two more satellites and see where the circles cross.'],
    two: ['聽第三顆衛星：三個圈圈只會交在一點。', 'Listen to a third: three circles meet at only one point.'],
    clock: ['<b>拖圈圈的邊</b>（或按 ⭕ 放大／縮小），調到全部交在一點 ✨。', '<b>Drag a circle’s edge</b> (or press ⭕ bigger / smaller) until they all meet at one point ✨.'],
    bounce: ['<b>再點一次</b>那顆低低的衛星，把它的圈圈丟掉。', '<b>Tap</b> that low satellite <b>again</b> to drop its circle.'],
    rel: ['先按 <b>⚛️ 相對論修正</b>，再調時鐘。', 'Press <b>⚛️ Relativity fix</b> first, then set the clock.'],
    aim: ['把 🔍 拖到 ✨，放手會自動吸過去。', 'Drag the 🔍 to the ✨; it snaps into place when you let go.'],
    dark: ['聽完衛星就快點放 🔍、出動！', 'Once you have listened, place the 🔍 and launch quickly!'],
  };
  const ODD = [['🐄', '一頭牛', 'a cow'], ['🦆', '一隻鴨子', 'a duck'], ['🐈', '一隻貓', 'a cat'], ['🗑️', '一個垃圾桶', 'a rubbish bin'], ['🐢', '一隻烏龜', 'a tortoise'], ['🦔', '一隻刺蝟', 'a hedgehog']];
  const REC = {
    sputnik: { ico: '📡', name: ['史普尼克一號', 'Sputnik 1'], text: ['第一顆人造衛星。科學家聽它的無線電訊號，算出它在哪裡；再反過來想：知道衛星在哪裡，就能算出自己在哪裡！', 'The first artificial satellite. Scientists listened to its radio signal and worked out where it was. Then they flipped the idea: if you know where the satellite is, you can work out where YOU are!'], how: ['過第 1 關', 'Clear level 1'] },
    earlybird: { ico: '🐦', name: ['晨鳥衛星', 'Early Bird'], text: ['第一顆商用的地球同步通訊衛星，可以同時傳 240 路電話或一個黑白電視頻道。1989 年起的 Intelsat VI 能傳 12 萬通電話！', 'The first commercial geostationary communications satellite: 240 phone circuits or one black-and-white TV channel at a time. Intelsat VI, from 1989, could carry 120,000 calls!'], how: ['完成三趟太空快遞', 'Finish three space deliveries'] },
    nts2: { ico: '⚛️', name: ['愛因斯坦的時鐘', "Einstein's clock"], text: ['NTS-2 衛星帶著原子鐘上太空。工程師先讓它照地面的速度走大約 20 天，真的量到它跑得比地面快，跟相對論算的一樣，才打開修正。', 'The NTS-2 satellite carried an atomic clock into orbit. Engineers let it run at the ground rate for about 20 days and measured it running fast, just as relativity predicted, before switching on the correction.'], how: ['過第 4 關', 'Clear level 4'] },
    navstar7: { ico: '💥', name: ['Navstar 7 沒上去', 'Navstar 7 lost'], text: ['這顆 GPS 衛星的火箭剛起飛就出問題，只好炸掉。工程師沒有放棄，繼續一顆一顆把 GPS 衛星送上去。', 'The rocket carrying this GPS satellite failed just after liftoff and had to be destroyed. The engineers did not give up and kept sending GPS satellites up one by one.'], how: ['找錯一次', 'Miss once'] },
    landsat: { ico: '📸', name: ['地球攝影師 Landsat 5', 'Landsat 5, Earth photographer'], text: ['原本只打算工作 3 年，結果拍了 29 年，傳回超過 250 萬張地球的照片。', 'It was built to work for 3 years but kept going for 29, sending back more than 2.5 million pictures of Earth.'], how: ['答對三題', 'Answer three questions'] },
    foc: { ico: '🛰️', name: ['24 位偵探到齊', 'All 24 detectives'], text: ['24 顆 GPS 衛星都到了自己的位置，宣布全世界隨時都能用。現在天上有 30 多顆。', 'All 24 GPS satellites were in their places and the system was declared fully working worldwide. Today there are more than 30.'], how: ['過第 2 關', 'Clear level 2'] },
    sa: { ico: '🎯', name: ['關掉故意的誤差', 'The fuzz switched off'], text: ['以前一般人用的 GPS 被故意加上誤差，可能差 100 公尺。2000 年 5 月 1 日半夜關掉之後，變成 10 公尺左右以內。', 'Civilian GPS used to have errors added on purpose, up to about 100 metres. After it was switched off around midnight on 1 May 2000, accuracy became about 10 metres or better.'], how: ['過第 3 關', 'Clear level 3'] },
  };
  const PLACE_TEXT = {
    taiwan: { ico: '🏠', name: ['台灣（你）', 'Taiwan (you)'], off: 48 },
    tokyo: { ico: '🗼', name: ['東京的阿姨', 'Auntie in Tokyo'], off: 14, left: true },
    london: { ico: '🎡', name: ['倫敦的表哥', 'Cousin in London'], off: 14 },
    station: { ico: '📡', name: ['地面站', 'Ground station'], off: 64 },
    saopaulo: { ico: '🦜', name: ['巴西的阿公阿嬤', 'Grandparents in Brazil'], off: 24 },
  };
  const SAT_TEXT = { pac: ['太平洋衛星', 'Pacific sat'], ind: ['印度洋衛星', 'Indian Ocean sat'], atl: ['大西洋衛星', 'Atlantic sat'] };
  const JOB_TEXT = {
    tokyo: { ico: '🗼', ask: ['第 1 趟：打視訊給<b>東京的阿姨</b>！點一顆<b>看得到台灣、也看得到日本</b>的 🛰️ 衛星。', 'Delivery 1: video-call <b>Auntie in Tokyo</b>! Tap a 🛰️ satellite that can <b>see both Taiwan and Japan</b>.'], name: ['東京', 'Tokyo'] },
    london: { ico: '🎡', ask: ['第 2 趟：打給<b>倫敦的表哥</b>！英國在地球的另一邊喔，哪一顆衛星兩邊都看得到？', 'Delivery 2: call <b>your cousin in London</b>! Britain is far round the Earth. Which satellite can see both places?'], name: ['倫敦', 'London'] },
    brazil: { ico: '🦜', ask: ['第 3 趟：打給<b>巴西的阿公阿嬤</b>！巴西幾乎在地球正對面，一顆衛星看不到兩邊，要<b>接力</b>！', 'Delivery 3: call <b>Grandma and Grandpa in Brazil</b>! Brazil is almost on the opposite side of the Earth. No single satellite sees both, so you need a <b>relay</b>!'], name: ['巴西', 'Brazil'] },
  };
  const QUIZ = [
    { q: ['在室內收不到 GPS 的時候，手機怎麼「猜」位置？', 'Indoors, where GPS is weak, how does a phone guess where it is?'],
      a: [['📶 看附近有哪些 WiFi 和基地台', '📶 It checks which Wi-Fi networks and phone towers are nearby'], ['🧲 用磁鐵吸地圖', '🧲 It uses a magnet to pull the map'], ['🌙 看月亮在哪裡', '🌙 It looks for the Moon']],
      why: [['對！WiFi 和基地台的位置是知道的，聽到哪幾個、訊號多強，就能猜出大概在哪裡。', 'Right! The positions of Wi-Fi hotspots and towers are known, so which ones the phone hears, and how strongly, gives a good guess.'], ['磁鐵沒辦法告訴手機在哪裡喔。', 'A magnet cannot tell a phone where it is.'], ['在室內看不到月亮，而且月亮不會告訴你在哪條街。', 'You cannot see the Moon indoors, and it would not tell you which street you are on.']] },
    { q: ['衛星在太空裡用的電從哪裡來？', 'Where does a satellite get its electricity in space?'],
      a: [['🔌 從地球拉一條很長的電線', '🔌 A very long cable from Earth'], ['☀️ 像翅膀的兩大片太陽能板', '☀️ Two big solar panels, like wings'], ['⛽ 每天加汽油', '⛽ Petrol every day']],
      why: [['電線拉不到太空啦！', 'No cable could reach space!'], ['沒錯！太陽能板把陽光變成電，還會充電池，轉到地球影子裡也有電用。', 'Yes! Solar panels turn sunlight into electricity and charge batteries, so there is still power in Earth’s shadow.'], ['太空裡沒有加油站喔。', 'There are no petrol stations in space.']] },
    { q: ['地球攝影師 Landsat 5 在太空拍了多久？', 'How long did Earth photographer Landsat 5 keep taking pictures?'],
      a: [['3 天', '3 days'], ['3 年', '3 years'], ['29 年，超過 250 萬張照片', '29 years: more than 2.5 million pictures']],
      why: [['比 3 天久太多了！', 'Much, much longer than 3 days!'], ['它原本只打算用 3 年，結果……再猜猜看！', 'It was only built to last 3 years, but… guess again!'], ['對！它工作了快 30 年，幫科學家看見森林、城市和冰河怎麼改變。', 'Right! It worked for almost 30 years, helping scientists see how forests, cities and glaciers change.']] },
  ];

  // ---------- 狀態 ----------
  let records = load('kidsci-gpsfind-records', []).filter((k) => REC[k]);
  let best = load('kidsci-gpsfind-best', []); if (!Array.isArray(best)) best = [];
  let relay = load('kidsci-gpsfind-relay', {}); if (typeof relay !== 'object' || !relay) relay = {};
  if (!Array.isArray(relay.jobs)) relay.jobs = [];
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => best[i] > 0);
  const unlockedLevel = () => { let i = 0; while (i < M.LEVELS.length - 1 && best[i] > 0) i++; return i; };
  const g = { lv: 0, r: M.round(0), tries: 0, stage: 'ready', heard: [], pulses: [], adj: { clock: 0, rel: false, ignore: [] }, pin: null, t: 0, demo: false, auto: false, plan: [], planI: 0, anim: {}, drag: null, fly: null, res: null, met: null, odd: 0, fails: 0, showRec: null, fresh: null, newBest: false, bounceShown: false, snapFx: 0, relFx: 0 };
  const cm = { stage: 'route', job: 0, path: ['taiwan'], seg: null, clock: 0, last: null, err: 0, note: null, q: 0, picked: null, wrong: null, done: [] };
  const lvNow = () => M.level(g.lv);
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); g.fresh = id; save('kidsci-gpsfind-records', records);
    return true;
  }

  // ---------- 聲音（可以關）----------
  const audio = { on: true, ctx: null, out: null, noise: null, roar: null };
  function ac() {
    if (!audio.on) return null;
    try {
      if (!audio.ctx) {
        const a = audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const comp = a.createDynamicsCompressor();
        comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.3;
        audio.out = a.createGain(); audio.out.gain.value = 0.6;
        audio.out.connect(comp).connect(a.destination);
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
    const o = a.createOscillator(), gn = a.createGain(), t = a.currentTime + delay;
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(gain, t + 0.012); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn).connect(audio.out); o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(type, f0, f1, dur, gain, delay = 0, q = 0.7) {
    const a = ac(); if (!a) return;
    const src = a.createBufferSource(), f = a.createBiquadFilter(), gn = a.createGain(), t = a.currentTime + delay;
    src.buffer = audio.noise; src.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(gain, t + 0.015); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(gn).connect(audio.out); src.start(t, Math.random()); src.stop(t + dur + 0.05);
  }
  function pop(freq = 520, gain = 0.16) { tone('sine', freq, freq * 0.35, 0.2, gain); }
  function ding() { pop(880, 0.1); setTimeout(() => pop(1320, 0.1), 110); }
  function beep() { for (let i = 0; i < 2; i++) tone('sine', 1046, 1040, 0.08, 0.12, i * 0.13); }
  function tick() { tone('square', 2400, 2300, 0.025, 0.025); }
  function chime() { [784, 988, 1175, 1568].forEach((f, i) => tone('triangle', f, f, 0.35, 0.09, i * 0.07)); }
  function fanfare() { [523, 659, 784, 1046].forEach((f, i) => tone('triangle', f, f * 1.01, 0.3, 0.14, i * 0.11)); tone('sine', 1046, 1046, 0.7, 0.1, 0.45); }
  function woof() { for (let i = 0; i < 2; i++) { tone('sawtooth', 520, 200, 0.14, 0.18, i * 0.2); burst('bandpass', 900, 400, 0.12, 0.3, i * 0.2, 2); } }
  function wahwah() { tone('triangle', 330, 300, 0.32, 0.16); tone('triangle', 280, 250, 0.32, 0.16, 0.34); tone('triangle', 240, 140, 0.7, 0.18, 0.68); }
  function boom(power = 0.6) {
    burst('highpass', 1800, 500, 0.14, 0.4 * power); tone('sine', 120, 35, 0.9, 0.9 * power); burst('lowpass', 800, 70, 1.2, 0.8 * power, 0.01);
    try { if (!reduce && navigator.vibrate) navigator.vibrate(power > 0.5 ? [120, 50, 160] : 60); } catch { /* 沒有震動也沒關係 */ }
  }
  function buzz(on) {
    const a = on ? ac() : audio.ctx; if (!a || !audio.noise) return;
    const t = a.currentTime;
    if (!audio.roar) {
      if (!on) return;
      const src = a.createBufferSource(), f = a.createBiquadFilter(), gn = a.createGain(), lfo = a.createOscillator(), depth = a.createGain();
      src.buffer = audio.noise; src.loop = true; f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 3; gn.gain.value = 0.0001;
      lfo.frequency.value = 38; depth.gain.value = 0; lfo.connect(depth).connect(gn.gain);
      src.connect(f).connect(gn).connect(audio.out); src.start(); lfo.start();
      audio.roar = { gn, depth };
    }
    audio.roar.gn.gain.setTargetAtTime(on ? 0.22 : 0.0001, t, 0.08); audio.roar.depth.gain.setTargetAtTime(on ? 0.08 : 0, t, 0.08);
  }
  const vib = (p) => { try { if (!reduce && navigator.vibrate) navigator.vibrate(p); } catch { /* 沒關係 */ } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) buzz(false); });

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, narrow = false;
  const VIEW = { gps: { x0: -330, x1: 330, y0: -262, y1: 262 }, gpsNarrow: { x0: -308, x1: 308, y0: -258, y1: 258 }, relay: { x0: -350, x1: 350, y0: -345, y1: 345 } };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const v = tab === 'gps' && cw / ch < 1.15 ? VIEW.gpsNarrow : VIEW[tab], w = v.x1 - v.x0, h = v.y1 - v.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (v.x0 + w / 2) * s, oy: ch / 2 - (v.y0 + h / 2) * s };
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
  function world() { const j = shake > 0 ? 6 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
  /** 在螢幕座標寫字（px, py 是螢幕上的點）。 */
  function stext(text, px, py, { size = 13, color = '#fff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)' } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = cw - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    const x = clamp(px, lo, Math.max(lo, hi));
    if (outline) { ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, x, py); }
    ctx.fillStyle = color; ctx.fillText(text, x, py);
    return w;
  }
  function label(text, x, y, opt) { screen(); stext(text, sx(x), sy(y), opt); world(); }
  function emoji(ch_, x, y, size) { ctx.fillStyle = '#000'; ctx.font = `${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ch_, x, y); }
  function floatText(text, x, y, big = false) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = text; if (big) el.className = 'big';
    el.style.top = `${clamp(sy(y), 70, ch - 50)}px`;
    box.append(el);
    const w = el.offsetWidth || 160; el.style.left = `${clamp(sx(x), w / 2 + 8, Math.max(w / 2 + 8, cw - w / 2 - 8))}px`;
    setTimeout(() => el.remove(), 1600);
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  // ---------- 粒子：彩帶、星星 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 400) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'conf') { p.vy += 260 * dt; p.vx *= 0.99; }
      else { p.vx *= 0.94; p.vy *= 0.94; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = clamp(p.life / p.max, 0, 1);
      ctx.globalAlpha = a; ctx.fillStyle = p.col;
      if (p.kind === 'conf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9); ctx.restore(); }
      else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1.4 - a * 0.4), 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
  }
  function confetti(x, y, k = 1) {
    if (reduce) return;
    const cols = ['#ffd166', '#ff8fab', '#7fd6ff', '#9be564', '#c9a7ff', '#ffffff'];
    for (let i = 0; i < 70 * k; i++) puff(x, y, rnd(-260, 260), rnd(-420, -120), 'conf', rnd(3, 6), rnd(1.2, 2.4), cols[i % cols.length]);
  }
  function sparkle(x, y, col = '#fff3b0', n = 16) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(60, 180); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'dot', rnd(1.5, 3.5), rnd(0.4, 0.9), col); } }

  // ---------- 玩法一：GPS 偵探 ----------
  const MAP = { x0: -300, x1: 300, y0: -230, y1: 230 };
  const BASE = { x: -262, y: 196 };
  const clampMap = (p) => ({ x: clamp(p.x, MAP.x0 + 8, MAP.x1 - 8), y: clamp(p.y, MAP.y0 + 8, MAP.y1 - 8) });
  const curRings = () => M.rings(g.r, g.heard, g.adj);
  const activeCount = () => g.heard.filter((k) => !g.adj.ignore.includes(k)).length;
  function resetRound() {
    buzz(false);
    g.r = M.round(g.lv, g.tries);
    Object.assign(g, { stage: 'ready', heard: [], pulses: [], adj: { clock: 0, rel: false, ignore: [] }, pin: null, t: 0, demo: false, auto: false, plan: [], planI: 0, anim: {}, drag: null, fly: null, res: null, met: null, newBest: false, bounceShown: false, warned: false });
    parts.length = 0; $('#float')?.replaceChildren();
    renderPanel();
  }
  function selectLevel(i) { if (g.stage === 'play' || g.stage === 'fly') return; g.lv = i; g.tries = 0; resetRound(); pop(600, 0.08); }
  function scrollToGame() { if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } }
  function startRound(demo = false) {
    if (g.stage === 'play' || g.stage === 'fly') return;
    if (g.stage !== 'ready') resetRound();
    ac();
    g.demo = demo; g.auto = demo;
    if (demo) { g.r = M.round(g.lv, 0); g.plan = M.autoPlan(g.r); g.planI = 0; }
    g.stage = 'play'; g.t = 0;
    pop(700, 0.1); scrollToGame(); renderPanel();
  }
  function retry() { if (g.stage === 'play' || g.stage === 'fly') return; g.tries++; resetRound(); startRound(); }
  function demo() { if (g.stage === 'play' || g.stage === 'fly') return; resetRound(); startRound(true); }
  /** 點衛星：還沒聽過就聽它的「逼」，聽過了就丟掉／撿回它的圈圈。 */
  function satTap(k) {
    if (g.stage !== 'play') return;
    const lv = lvNow(), s = lv.sats[k];
    if (!s) return;
    if (g.heard.includes(k)) {
      const ig = g.adj.ignore, i = ig.indexOf(k);
      if (i >= 0) { ig.splice(i, 1); pop(700, 0.08); floatText(T('撿回來', 'Back in'), s.x * 0.3, s.y * 0.3); }
      else { ig.push(k); pop(330, 0.1); floatText(s.bounce ? T('🚫 不聽反射的回音', '🚫 Echo dropped') : T('🚫 不聽這顆', '🚫 Dropped'), s.x * 0.3, s.y * 0.3); }
      g.met = null; renderPanel(); return;
    }
    if (g.pulses.some((p) => p.k === k)) return;
    const d0 = Math.max(0, distToMap(s) - 30), d1 = M.ringR(g.r, k, g.adj);
    g.pulses.push({ k, t: 0, dur: 1.15, d0: Math.max(0, Math.min(d0, d1 - 40)), d1 });
    beep(); vib(15);
    if (s.bounce) g.bounceShown = false;
    updateGps();
  }
  function distToMap(s) { const dx = Math.max(MAP.x0 - s.x, 0, s.x - MAP.x1), dy = Math.max(MAP.y0 - s.y, 0, s.y - MAP.y1); return Math.hypot(dx, dy); }
  function setClock(v, sound = true) {
    const lv = lvNow(); if (!lv.clock) return;
    const lim = lv.rel ? 20 : 12, prev = g.adj.clock;
    let c = clamp(Math.round(v * 10) / 10, -lim, lim);
    if (Math.abs(c - lv.bias) * M.unitsPerUs(lv) < 2.2) c = lv.bias;
    if (c === prev) return;
    g.adj.clock = c;
    if (sound && Math.abs(c - prev) >= 0.1) tick();
    for (const p of g.pulses) p.d1 = M.ringR(g.r, p.k, g.adj);
  }
  function stepClock(dir) { if (g.stage !== 'play' || g.auto) return; ac(); setClock(g.adj.clock + dir * 0.5); updateGps(); }
  function relFix() {
    if (g.stage !== 'play' || !lvNow().rel || g.adj.rel) return;
    ac(); g.adj.rel = true; g.relFx = 1.2; chime(); vib([30, 40, 30]);
    for (const p of g.pulses) p.d1 = M.ringR(g.r, p.k, g.adj);
    floatText(T('⚛️ 衛星時鐘撥慢了！', '⚛️ Satellite clocks slowed!'), 0, -120, true);
    renderPanel();
  }
  function go() {
    if (g.stage !== 'play' || !g.pin) return;
    ac(); g.stage = 'fly'; g.fly = { t: 0, from: { ...BASE }, to: { ...g.pin } }; buzz(true);
    g.drag = null; renderPanel();
  }
  function land() {
    buzz(false);
    const res = M.judge(g.r, { heard: g.heard, adj: g.adj, pin: g.pin, t: g.t });
    g.res = res;
    if (res.ok) {
      g.stage = 'win';
      if (!g.demo) {
        g.newBest = res.stars > (best[g.lv] || 0);
        if (g.newBest) { best[g.lv] = res.stars; save('kidsci-gpsfind-best', best); }
        unlock(['sputnik', 'foc', 'sa', 'nts2'][g.lv]);
      }
      woof(); setTimeout(fanfare, 380); confetti(g.r.dog.x, g.r.dog.y, 1.3); sparkle(g.r.dog.x, g.r.dog.y); vib([40, 50, 90]);
      floatText(T('找到了！', 'Found!'), g.r.dog.x, g.r.dog.y - 60, true);
    } else {
      g.stage = 'fail'; g.fails++; g.odd = (g.odd + 1) % ODD.length;
      if (!g.demo) unlock('navstar7');
      wahwah(); shake = 0.3; vib([60, 40, 60]);
    }
    renderPanel();
  }
  function fail(why) {
    if (g.stage !== 'play') return;
    buzz(false); g.stage = 'fail'; g.fails++; g.res = { ok: false, why, d: 0, meters: 0, stars: 0 }; g.odd = (g.odd + 1) % ODD.length;
    if (!g.demo) unlock('navstar7');
    wahwah(); renderPanel();
  }
  function autoStep() {
    while (g.planI < g.plan.length && g.plan[g.planI].t <= g.t) {
      const s = g.plan[g.planI++];
      if (s.act === 'listen') satTap(s.k);
      else if (s.act === 'ignore') { if (!g.adj.ignore.includes(s.k)) satTap(s.k); }
      else if (s.act === 'rel') relFix();
      else if (s.act === 'clock') g.anim.clock = { from: g.adj.clock, to: s.to, t: 0, dur: s.dur };
      else if (s.act === 'pin') { const p = M.meets(curRings()) || g.r.dog; g.anim.pin = { from: g.pin || { x: 0, y: 0 }, to: { x: p.x, y: p.y }, t: 0, dur: s.dur }; }
      else if (s.act === 'go') go();
    }
  }
  function stepGps(dt) {
    stepParts(dt);
    g.relFx = Math.max(0, g.relFx - dt); g.snapFx = Math.max(0, g.snapFx - dt);
    if (g.stage === 'play') {
      g.t += dt;
      if (g.auto) autoStep();
      for (const key of ['clock', 'pin']) {
        const a = g.anim[key]; if (!a) continue;
        a.t += dt; const k = ease(clamp(a.t / a.dur, 0, 1));
        if (key === 'clock') setClock(mix(a.from, a.to, k));
        else g.pin = { x: mix(a.from.x, a.to.x, k), y: mix(a.from.y, a.to.y, k) };
        if (a.t >= a.dur) delete g.anim[key];
      }
      for (let i = g.pulses.length - 1; i >= 0; i--) {
        const p = g.pulses[i]; p.t += dt;
        const s = lvNow().sats[p.k];
        if (s.bounce && !g.bounceShown && p.t > p.dur * 0.45) { g.bounceShown = true; floatText(T('碰！撞到大樓反射', 'Boing! Bounced off a building'), s.x * 0.33, s.y * 0.3); pop(240, 0.12); }
        if (p.t >= p.dur) {
          g.pulses.splice(i, 1); g.heard.push(p.k); ding(); vib(20);
          const rr = M.ringR(g.r, p.k, g.adj);
          if (!g.warned && rr + 30 < M.dist(s, { x: 0, y: 0 }) - 300 && (g.warned = true)) floatText(T('⚠️ 圈圈沒經過地圖！', '⚠️ Circle misses the map!'), s.x * 0.3, s.y * 0.28);
          renderPanel();
        }
      }
      const m = M.meets(curRings());
      if (m && !g.met) { g.met = m; chime(); sparkle(m.x, m.y, '#fff3b0', 22); vib(30); if (!g.auto) updateGps(); }
      else if (!m && g.met) g.met = null;
      else if (m) g.met = m;
      if (g.t >= lvNow().time) fail('dark');
    } else if (g.stage === 'fly') {
      const f = g.fly; f.t += dt;
      if (f.t >= 1.5 && !f.landed) { f.landed = true; land(); }
    }
    updateGps();
  }

  // ---------- 畫 GPS 偵探 ----------
  function seeded(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const decorCache = {};
  function decor(id) {
    if (decorCache[id]) return decorCache[id];
    const R = seeded({ trio: 7, clock: 21, city: 99, einstein: 123 }[id]), items = [];
    const free = (x, y, m = 22) => !items.some((q) => Math.hypot(q.x - x, q.y - y) < m) && Math.abs(y - 30) > 18 && Math.abs(x + 60) > 18;
    if (id === 'city') {
      for (let gx = -270; gx <= 270; gx += 62) for (let gy = -200; gy <= 200; gy += 62) {
        if (Math.abs(gy - 30) < 34 || Math.abs(gx + 60) < 34 || R() < 0.12) continue;
        items.push({ kind: 'bld', x: gx + R() * 10 - 5, y: gy + R() * 10 - 5, w: 34 + R() * 14, h: 30 + R() * 14, hi: 0.5 + R() * 0.8 });
      }
    } else if (id === 'einstein') {
      for (let gx = -280; gx <= 180; gx += 34) for (let gy = -210; gy <= 210; gy += 34) {
        if (Math.abs(gy - 30) < 18 || Math.abs(gx + 60) < 18 || R() < 0.25) continue;
        items.push({ kind: 'blk', x: gx, y: gy, w: 22 + R() * 6, h: 22 + R() * 6, c: R() });
      }
    } else {
      const em = ['🌳', '🌳', '🌲', '🏠', '🏡', '🌳', '🌷', '🏠'];
      for (let i = 0; i < 70; i++) {
        const x = -285 + R() * 570, y = -215 + R() * 430;
        if (free(x, y, 30)) items.push({ kind: 'em', x, y, e: em[Math.floor(R() * em.length)], s: 18 + R() * 8 });
      }
    }
    decorCache[id] = items; return items;
  }
  const mapCache = { key: '', cv: null };
  function drawMap() {
    const lv = lvNow(), id = lv.id;
    const night = g.stage === 'play' || g.stage === 'fly' ? clamp(g.t / lv.time, 0, 1) : 0;
    const key = `${id}|${cw}|${ch}|${dpr}|${lang}`;
    if (mapCache.key !== key) {
      mapCache.key = key;
      const cv = mapCache.cv || (mapCache.cv = document.createElement('canvas'));
      cv.width = canvas.width; cv.height = canvas.height;
      const real = ctx, sh = shake; ctx = cv.getContext('2d'); shake = 0;
      try { drawMapStatic(id); } finally { ctx = real; shake = sh; }
    }
    screen(); ctx.drawImage(mapCache.cv, 0, 0, cw, ch); world();
    if (night > 0) { ctx.save(); rrect(MAP.x0, MAP.y0, MAP.x1 - MAP.x0, MAP.y1 - MAP.y0, 18); ctx.clip(); ctx.fillStyle = `rgba(${Math.round(mix(255, 10, night))},${Math.round(mix(140, 20, night))},${Math.round(mix(60, 60, night))},${0.12 + night * 0.45})`; ctx.fillRect(MAP.x0, MAP.y0, 600, 460); ctx.restore(); }
  }
  function drawMapStatic(id) {
    screen();
    const bg = ctx.createLinearGradient(0, 0, 0, ch);
    bg.addColorStop(0, '#0b1a2e'); bg.addColorStop(1, '#06101e');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
    world();
    // 地圖本體
    ctx.save(); rrect(MAP.x0, MAP.y0, MAP.x1 - MAP.x0, MAP.y1 - MAP.y0, 18); ctx.clip();
    const city = id === 'city' || id === 'einstein';
    ctx.fillStyle = city ? '#3b4656' : id === 'clock' ? '#5c8a4a' : '#6aa84f'; ctx.fillRect(MAP.x0, MAP.y0, 600, 460);
    if (id === 'einstein') { ctx.fillStyle = '#2f6f9f'; ctx.beginPath(); ctx.moveTo(210, -230); ctx.bezierCurveTo(170, -80, 240, 60, 200, 230); ctx.lineTo(300, 230); ctx.lineTo(300, -230); ctx.fill(); label(T('海', 'Sea'), 255, -150, { size: 13, color: '#cfe8ff' }); }
    if (!city) { ctx.fillStyle = '#4f8fbf'; ctx.beginPath(); ctx.ellipse(170, 140, 70, 40, -0.3, 0, 7); ctx.fill(); ctx.fillStyle = '#7cc0ea55'; ctx.beginPath(); ctx.ellipse(160, 132, 40, 16, -0.3, 0, 7); ctx.fill(); }
    // 馬路
    ctx.strokeStyle = city ? '#262e3a' : '#c9c2ad'; ctx.lineWidth = city ? 26 : 18;
    ctx.beginPath(); ctx.moveTo(MAP.x0, 30); ctx.lineTo(MAP.x1, 30); ctx.moveTo(-60, MAP.y0); ctx.lineTo(-60, MAP.y1); ctx.stroke();
    ctx.strokeStyle = city ? '#e9d36a88' : '#ffffffaa'; ctx.lineWidth = 2; ctx.setLineDash([10, 10]);
    ctx.beginPath(); ctx.moveTo(MAP.x0, 30); ctx.lineTo(MAP.x1, 30); ctx.moveTo(-60, MAP.y0); ctx.lineTo(-60, MAP.y1); ctx.stroke(); ctx.setLineDash([]);
    for (const q of decor(id)) {
      if (q.kind === 'em') emoji(q.e, q.x, q.y, q.s);
      else if (q.kind === 'bld') {
        ctx.fillStyle = '#00000055'; ctx.fillRect(q.x - q.w / 2 + 6 * q.hi, q.y - q.h / 2 + 8 * q.hi, q.w, q.h);
        ctx.fillStyle = '#8b9bb0'; ctx.fillRect(q.x - q.w / 2, q.y - q.h / 2, q.w, q.h);
        ctx.fillStyle = '#c7d6e8'; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) ctx.fillRect(q.x - q.w / 2 + 5 + a * (q.w - 10) / 3, q.y - q.h / 2 + 5 + b * (q.h - 10) / 3, (q.w - 10) / 3 - 3, (q.h - 10) / 3 - 3);
      } else if (q.kind === 'blk') { ctx.fillStyle = q.c < 0.2 ? '#4f7f4a' : q.c < 0.6 ? '#7a8799' : '#8f8578'; ctx.fillRect(q.x - q.w / 2, q.y - q.h / 2, q.w, q.h); }
    }
    emoji('🏠', BASE.x, BASE.y - 4, 24); label(T('偵探基地', 'Base'), BASE.x, BASE.y + 18, { size: 11 });
    ctx.restore();
    ctx.strokeStyle = '#ffffff33'; ctx.lineWidth = 2 / cam.s; rrect(MAP.x0, MAP.y0, MAP.x1 - MAP.x0, MAP.y1 - MAP.y0, 18); ctx.stroke();
  }
  function badgePos(k) {
    const s = lvNow().sats[k], cx = cw / 2, cy = ch / 2, dx = sx(s.x) - cx, dy = sy(s.y) - cy;
    const L0 = 30, R0 = cw - 30, T0 = narrow ? 58 : 64, B0 = ch - 62;
    let t = Infinity;
    if (dx < 0) t = Math.min(t, (L0 - cx) / dx); if (dx > 0) t = Math.min(t, (R0 - cx) / dx);
    if (dy < 0) t = Math.min(t, (T0 - cy) / dy); if (dy > 0) t = Math.min(t, (B0 - cy) / dy);
    return { x: cx + dx * t, y: cy + dy * t };
  }
  function drawRings() {
    const lv = lvNow();
    ctx.save(); rrect(MAP.x0 - 12, MAP.y0 - 12, 624, 484, 22); ctx.clip();
    for (const k of g.heard) {
      const s = lv.sats[k], r = M.ringR(g.r, k, g.adj), off = g.adj.ignore.includes(k);
      ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7);
      if (off) { ctx.setLineDash([8, 10]); ctx.strokeStyle = '#ffffff44'; ctx.lineWidth = 2 / cam.s; ctx.stroke(); ctx.setLineDash([]); continue; }
      ctx.strokeStyle = COLORS[k] + '40'; ctx.lineWidth = 14 / cam.s; ctx.stroke();
      ctx.strokeStyle = COLORS[k]; ctx.lineWidth = 3.2 / cam.s; ctx.stroke();
    }
    // 正在跑的「逼」
    for (const p of g.pulses) {
      const s = lv.sats[p.k], k = clamp(p.t / p.dur, 0, 1), r = mix(p.d0, p.d1, k);
      for (let j = 0; j < 3; j++) {
        const rr = r - j * 14; if (rr <= 0) continue;
        ctx.beginPath(); ctx.arc(s.x, s.y, rr, 0, 7); ctx.strokeStyle = `rgba(255,255,255,${0.75 - j * 0.25})`; ctx.lineWidth = (5 - j * 1.5) / cam.s; ctx.stroke();
      }
    }
    ctx.restore();
    // 交點
    const rs = curRings();
    if (rs.length === 2 && !g.met) {
      for (const q of M.cross(rs[0], rs[1])) if (q.x > MAP.x0 && q.x < MAP.x1 && q.y > MAP.y0 && q.y < MAP.y1) { emoji('❓', q.x, q.y - 2, 20 / Math.max(0.7, cam.s)); }
    }
    if (g.met) {
      const pul = 1 + 0.15 * Math.sin(time * 6), k = 1 / Math.max(0.6, cam.s);
      if (g.stage === 'play') { ctx.strokeStyle = `rgba(255,243,176,${0.5 + 0.4 * Math.sin(time * 6)})`; ctx.lineWidth = 2.5 / cam.s; ctx.beginPath(); ctx.arc(g.met.x, g.met.y, (14 + 6 * pul) * k, 0, 7); ctx.stroke(); }
      ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 16;
      emoji('✨', g.met.x, g.met.y, 30 * pul * k); ctx.shadowBlur = 0;
    }
  }
  function drawPin() {
    if (!g.pin || g.stage === 'win') return;
    const p = g.pin, k = 1 / Math.max(0.6, cam.s);
    ctx.setLineDash([6, 6]); ctx.strokeStyle = '#ffffffaa'; ctx.lineWidth = 1.6 / cam.s;
    ctx.beginPath(); ctx.arc(p.x, p.y, M.R_FIND, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2 / cam.s;
    ctx.beginPath(); ctx.moveTo(p.x - 8, p.y); ctx.lineTo(p.x + 8, p.y); ctx.moveTo(p.x, p.y - 8); ctx.lineTo(p.x, p.y + 8); ctx.stroke();
    emoji('🔍', p.x + 14 * k, p.y - 16 * k, 26 * k);
  }
  function drawFly() {
    const f = g.fly; if (!f && g.stage !== 'win' && g.stage !== 'fail') return;
    const to = g.pin || BASE;
    let pos = g.stage === 'fly' ? to : { x: to.x + 26, y: to.y - 34 + Math.sin(time * 2) * 3 };
    if (g.stage === 'fly') { const k = ease(clamp(f.t / 1.2, 0, 1)); pos = { x: mix(f.from.x, f.to.x, k), y: mix(f.from.y, f.to.y, k) - Math.sin(k * Math.PI) * 30 }; }
    if (g.stage !== 'fly' || f.t > 1.2) {
      const k = g.stage === 'fly' ? clamp((f.t - 1.2) / 0.3, 0, 1) : 1;
      const grd = ctx.createRadialGradient(to.x, to.y, 0, to.x, to.y, M.R_FIND * k + 1);
      grd.addColorStop(0, '#fff7c855'); grd.addColorStop(1, '#fff7c811');
      ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(to.x, to.y, M.R_FIND * k, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#00000044'; ctx.beginPath(); ctx.ellipse(pos.x, pos.y + 22, 12, 4, 0, 0, 7); ctx.fill();
    emoji('🚁', pos.x, pos.y - 6 + Math.sin(time * 18) * 1.2, 28 / Math.max(0.7, cam.s));
  }
  function drawResult() {
    if (g.stage !== 'win' && g.stage !== 'fail') return;
    const d = g.r.dog, k = 1 / Math.max(0.7, cam.s);
    if (g.stage === 'win') {
      const hop = Math.abs(Math.sin(time * 6)) * 10;
      const halo = ctx.createRadialGradient(d.x, d.y, 2, d.x, d.y, 40 * k);
      halo.addColorStop(0, '#fff7c8cc'); halo.addColorStop(1, '#fff7c800');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(d.x, d.y, 40 * k, 0, 7); ctx.fill();
      emoji('🐶', d.x, d.y - hop, 44 * k);
      if (Math.sin(time * 3) > 0) emoji('💛', d.x + 20 * k, d.y - 28 * k - hop, 16 * k);
    } else {
      if (g.res?.why !== 'dark' && g.pin) {
        emoji(ODD[g.odd][0], g.pin.x, g.pin.y, 30 * k);
        ctx.setLineDash([7, 7]); ctx.strokeStyle = '#ffb27a'; ctx.lineWidth = 2.2 / cam.s; ctx.beginPath(); ctx.moveTo(g.pin.x, g.pin.y); ctx.lineTo(d.x, d.y); ctx.stroke(); ctx.setLineDash([]);
        label(T(`差了 ${fmtM(g.res.meters)}`, `${fmtM(g.res.meters)} off`), (g.pin.x + d.x) / 2, (g.pin.y + d.y) / 2 - 12, { size: 14, color: '#ffd9b8' });
      }
      emoji('🐶', d.x, d.y, 28 * k); emoji('❔', d.x + 16 * k, d.y - 22 * k, 16 * k);
    }
  }
  function drawBadges() {
    screen();
    const lv = lvNow();
    lv.sats.forEach((s, k) => {
      const b = badgePos(k), heard = g.heard.includes(k), off = g.adj.ignore.includes(k), going = g.pulses.find((p) => p.k === k);
      const want = g.stage === 'play' && !heard && !going;
      const r = narrow ? 19 : 22, pul = want ? 1 + 0.08 * Math.sin(time * 5 + k) : 1;
      ctx.globalAlpha = off ? 0.45 : 1;
      ctx.fillStyle = '#0b1626e6'; ctx.strokeStyle = COLORS[k]; ctx.lineWidth = want ? 3 : 2;
      ctx.beginPath(); ctx.arc(b.x, b.y, r * pul, 0, 7); ctx.fill(); ctx.stroke();
      emoji('🛰️', b.x, b.y - 1, narrow ? 19 : 22);
      ctx.fillStyle = COLORS[k]; ctx.beginPath(); ctx.arc(b.x + r * 0.72, b.y - r * 0.72, 8, 0, 7); ctx.fill();
      ctx.fillStyle = '#10202e'; ctx.font = `800 11px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s.id, b.x + r * 0.72, b.y - r * 0.72 + 0.5);
      const below = b.y < ch / 2, ty = b.y + (below ? r + 12 : -r - 12);
      const tiny = cw < 360;
      if (going && !tiny) stext(`⏱ ${fmtT(M.travelTime(g.r, k) * clamp(mix(going.d0, going.d1, clamp(going.t / going.dur, 0, 1)) / going.d1, 0, 1))}`, b.x, ty, { size: narrow ? 11 : 12, color: '#fff' });
      else if (heard && (!tiny || off)) stext(off ? T('🚫 不聽', '🚫 dropped') : `${lv.rel && !g.adj.rel && narrow ? '⏰' : ''}${fmtT(M.travelTime(g.r, k))} ${T('秒', 's')}`, b.x, ty, { size: narrow ? 11 : 12, color: off ? '#aab' : COLORS[k] });
      else if (want) stext(T('點我', 'Tap'), b.x, ty, { size: 12, color: '#fff' });
      if (lv.rel && heard && !g.adj.rel && !off && !narrow) stext(T(`⏰ 快 ${s.days * M.REL_US} 微秒`, `⏰ ${s.days * M.REL_US} µs fast`), b.x, ty + (below ? 15 : -15), { size: 11, color: '#ffb27a' });
      if (s.bounce && lv.city) stext('🏢', b.x + (b.x < cw / 2 ? r + 10 : -r - 10), b.y, { size: 18, outline: null });
      ctx.globalAlpha = 1;
    });
    world();
  }
  function drawHud() {
    screen();
    const lv = lvNow();
    if (g.stage !== 'ready') {
      const left = Math.max(0, lv.time - g.t), w = narrow ? 70 : 110, x = 12, y = 12;
      ctx.font = `700 13px ${FONT}`;
      const tw = ctx.measureText(`🌇 100${T('秒', 's')}`).width;
      ctx.fillStyle = '#0b1626d9'; rrect(x, y, tw + w + 30, 30, 15); ctx.fill();
      stext(`🌇 ${Math.ceil(left)}${T('秒', 's')}`, x + 10, y + 15, { size: 13, align: 'left', outline: null, color: left < 10 ? '#ff9b7a' : '#fff' });
      ctx.fillStyle = '#ffffff22'; rrect(x + tw + 18, y + 11, w, 8, 4); ctx.fill();
      ctx.fillStyle = left < 10 ? '#ff7a5c' : '#ffb45c'; rrect(x + tw + 18, y + 11, Math.max(4, w * left / lv.time), 8, 4); ctx.fill();
    }
    const parts_ = [];
    if (lv.clock) parts_.push(`⏱ ${T('時鐘', 'Clock')} ${g.adj.clock > 0 ? '−' : g.adj.clock < 0 ? '+' : '±'}${Math.abs(g.adj.clock).toFixed(1)} ${T('微秒', 'µs')} (${fmtM(Math.abs(g.adj.clock) * M.US_M)})`);
    if (lv.rel) parts_.push(`⚛️ ${g.adj.rel ? T('修正：開', 'fix: ON') : T('修正：關', 'fix: OFF')}`);
    if (parts_.length && g.stage !== 'ready') {
      const txt = parts_.join('  ·  ');
      ctx.font = `700 ${narrow ? 11.5 : 13}px ${FONT}`;
      const w = ctx.measureText(txt).width + 22, y = ch - 30;
      ctx.fillStyle = g.met ? '#1e4d33e6' : '#0b1626e0'; rrect(cw / 2 - w / 2, y - 13, w, 26, 13); ctx.fill();
      stext(txt, cw / 2, y, { size: narrow ? 11.5 : 13, outline: null, color: g.met ? '#b9ffd0' : '#fff' });
    }
    if (g.pulses.length) stext(T('慢動作：真的只要 0.07 秒', 'Slow motion: really just 0.07 s'), cw / 2, ch - (parts_.length ? 58 : 28), { size: 12, color: '#cfe8ff' });
    if (g.stage === 'ready') {
      ctx.fillStyle = '#06101ea8'; ctx.fillRect(0, 0, cw, ch);
      const s = Math.min(1.25, cw / 560);
      stext(`${LEVEL_TEXT[lv.id].ico} ${g.lv + 1}. ${L(LEVEL_TEXT[lv.id].name)}`, cw / 2, ch / 2 - 46 * s, { size: 24 * s, color: '#ffd166' });
      stext(T('🛰️ 聽「逼」→ ⭕ 畫圈圈 → 🔍 找交點 → 🚁 出動', '🛰️ Beep → ⭕ circle → 🔍 crossing → 🚁 go'), cw / 2, ch / 2 - 6 * s, { size: 15 * s });
      stext(T('點畫面開始', 'Tap to start'), cw / 2, ch / 2 + 32 * s, { size: 14 * s, color: '#cfe8ff' });
    }
    world();
  }
  function drawGps() {
    drawMap(); drawRings(); drawFly(); drawPin(); drawResult(); drawParts(); drawBadges(); drawHud();
  }

  // ---------- 玩法二：太空傳聲筒 ----------
  const E_R = 70, G_R = 290;   // 畫面上的地球和同步軌道（比例接近真的：同步軌道半徑大約是地球的 6.6 倍）
  const ang = (lon) => (lon - 121) * Math.PI / 180;
  const placeXY = (id, r = E_R) => { const a = ang(M.PLACES[id].lon); return { x: -r * Math.sin(a), y: -r * Math.cos(a) }; };
  const satXY = (id) => { const a = ang(M.GEO.find((q) => q.id === id).lon); return { x: -G_R * Math.sin(a), y: -G_R * Math.cos(a) }; };
  const jobNow = () => M.JOBS[Math.min(cm.job, M.JOBS.length - 1)];
  function hitEarth(a, b) {
    // 線段 a→b 第一次碰到地球的地方（不算起點）
    const dx = b.x - a.x, dy = b.y - a.y, A = dx * dx + dy * dy, B = 2 * (a.x * dx + a.y * dy), Cc = a.x * a.x + a.y * a.y - E_R * E_R, disc = B * B - 4 * A * Cc;
    if (disc < 0) return null;
    const s = Math.sqrt(disc), t1 = (-B - s) / (2 * A), t2 = (-B + s) / (2 * A);
    for (const t of [t1, t2]) if (t > 0.02 && t < 0.98) return t;
    return null;
  }
  function relayTap(id) {
    if (tab !== 'relay' || cm.stage !== 'route' || cm.seg) return;
    ac();
    const from = cm.path[cm.path.length - 1], a = placeXY(from), b = satXY(id);
    cm.note = null;
    if (!M.sees(from, id)) {
      const t = hitEarth(a, b) ?? 0.1;
      cm.seg = { a, b, t: 0, dur: 0.7, stop: Math.max(0.12, t * 0.9 + 0.1), kind: 'failup', sat: id, km: 0 };
    } else cm.seg = { a, b, t: 0, dur: 1.1, stop: 1, kind: 'up', sat: id, km: M.slant(from, id) };
    beep();
    renderPanel();
  }
  function relayArrive() {
    const s = cm.seg; cm.seg = null;
    if (s.kind === 'failup' || s.kind === 'faildown') {
      boom(0.5); shake = 0.25; cm.err++; sparkle(mix(s.a.x, s.b.x, s.stop), mix(s.a.y, s.b.y, s.stop), '#ffb27a', 20);
      cm.note = s.kind === 'failup' ? 'up' : 'down'; cm.failSat = s.sat;
      cm.path = ['taiwan']; cm.clock = 0; unlock('navstar7');
      renderPanel(); return;
    }
    if (s.kind === 'up') {
      cm.path.push(s.sat); ding();
      const target = jobNow().to, b = placeXY(target);
      if (M.sees(target, s.sat)) cm.seg = { a: s.b, b, t: 0, dur: 1.1, stop: 1, kind: 'down', to: target, km: M.slant(target, s.sat) };
      else if (!cm.path.includes('station') && M.sees('station', s.sat)) cm.seg = { a: s.b, b: placeXY('station'), t: 0, dur: 1.1, stop: 1, kind: 'down', to: 'station', km: M.slant('station', s.sat) };
      else { const t = hitEarth(s.b, b) ?? 0.9; cm.seg = { a: s.b, b, t: 0, dur: 1.0, stop: t, kind: 'faildown', sat: s.sat, km: 0 }; }
      return;
    }
    // 下來了
    cm.path.push(s.to); ding();
    if (s.to === 'station') { cm.note = 'relay'; floatText(T('📡 地面站接力！', '📡 Relay station!'), placeXY('station').x, placeXY('station').y - 40); renderPanel(); return; }
    const r = M.route(cm.path), job = jobNow();
    cm.last = { job: job.id, t: r.t, hops: r.hops };
    if (!relay.jobs.includes(job.id)) { relay.jobs.push(job.id); save('kidsci-gpsfind-relay', relay); }
    fanfare(); const p = placeXY(job.to, E_R + 30); confetti(p.x, p.y, 0.8); vib([30, 40, 60]);
    floatText(`${r.t.toFixed(2)} ${T('秒', 's')}`, p.x, p.y - 30, true);
    if (M.JOBS.every((j) => relay.jobs.includes(j.id))) unlock('earlybird');
    cm.stage = 'delivered'; renderPanel();
  }
  function nextJob() {
    const j = M.JOBS.findIndex((q) => !relay.jobs.includes(q.id));
    if (j < 0) { cm.stage = 'quiz'; cm.q = 0; cm.picked = null; cm.wrong = null; pop(600, 0.08); renderPanel(); return; }
    cm.job = j; cm.stage = 'route'; cm.path = ['taiwan']; cm.clock = 0; cm.note = null; cm.last = null; pop(600, 0.08); renderPanel();
  }
  function pickQuiz(i) {
    if (cm.picked !== null) return;
    ac();
    if (i === M.QUIZ[cm.q].ok) { cm.picked = i; cm.wrong = null; ding(); vib(25); }
    else { cm.wrong = i; pop(220, 0.12); vib(40); }
    renderPanel();
  }
  function nextQuiz() {
    if (cm.q < QUIZ.length - 1) { cm.q++; cm.picked = null; cm.wrong = null; pop(650, 0.08); renderPanel(); return; }
    cm.stage = 'done'; relay.quiz = true; save('kidsci-gpsfind-relay', relay); unlock('landsat'); fanfare(); confetti(0, -100, 1.2); renderPanel();
  }
  function resetRelay() { relay = { jobs: [], quiz: relay.quiz }; save('kidsci-gpsfind-relay', relay); Object.assign(cm, { stage: 'route', job: 0, path: ['taiwan'], seg: null, clock: 0, last: null, note: null, q: 0, picked: null, wrong: null }); renderPanel(); }
  function stepRelay(dt) {
    stepParts(dt);
    const s = cm.seg;
    if (s) {
      s.t += dt; const k = clamp(s.t / s.dur, 0, 1);
      cm.clock += (s.km / M.C_KM) * dt / s.dur * (k < 1 ? 1 : 0);
      if (s.t >= s.dur * s.stop) relayArrive();
    }
    updateRelay();
  }
  function drawRelay() {
    screen();
    const bg = ctx.createRadialGradient(cw / 2, ch / 2, 10, cw / 2, ch / 2, Math.max(cw, ch) * 0.7);
    bg.addColorStop(0, '#13243d'); bg.addColorStop(1, '#050b18');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
    for (let i = 0; i < 60; i++) { const x = (i * 97.3) % cw, y = (i * 57.1 + 13) % ch; ctx.globalAlpha = 0.3 + 0.4 * Math.abs(Math.sin(time + i)); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, 1.5, 1.5); }
    ctx.globalAlpha = 1; world();
    // 太陽的方向
    emoji('☀️', 300, -300, 34); label(T('陽光', 'Sunlight'), 300, -270, { size: 11, color: '#ffe08a' });
    // 同步軌道
    ctx.setLineDash([6, 8]); ctx.strokeStyle = '#7fd6ff55'; ctx.lineWidth = 1.5 / cam.s; ctx.beginPath(); ctx.arc(0, 0, G_R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    label(T('同步軌道 35,786 公里高', 'Geostationary orbit, 35,786 km up'), -205, 228, { size: narrow ? 11 : 12, color: '#9fd8ff' });
    // 衛星看得到的範圍（地球表面的一段弧）
    M.GEO.forEach((q, i) => {
      const a = ang(q.lon), sel = cm.seg && cm.seg.sat === q.id, w = M.VIEW_DEG * Math.PI / 180;
      ctx.strokeStyle = COLORS[i] + (sel ? 'cc' : '55'); ctx.lineWidth = (sel ? 9 : 6) / cam.s;
      ctx.beginPath(); ctx.arc(0, 0, E_R + 6 + i * 6, -Math.PI / 2 - a - w, -Math.PI / 2 - a + w); ctx.stroke();
    });
    // 地球
    const eg = ctx.createRadialGradient(-20, -20, 5, 0, 0, E_R);
    eg.addColorStop(0, '#5fb3ff'); eg.addColorStop(1, '#1d4f8f');
    ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(0, 0, E_R, 0, 7); ctx.fill();
    ctx.fillStyle = '#e8f4ff'; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffffff33'; ctx.lineWidth = 1 / cam.s; ctx.beginPath(); ctx.arc(0, 0, E_R * 0.55, 0, 7); ctx.stroke();
    // 夜晚那一半
    ctx.fillStyle = '#00000055'; ctx.beginPath(); ctx.arc(0, 0, E_R, Math.PI * 0.75, Math.PI * 1.75, true); ctx.fill();
    // 地點
    const job = jobNow();
    for (const id of Object.keys(M.PLACES)) {
      const P = PLACE_TEXT[id], p = placeXY(id), lp = placeXY(id, E_R + P.off);
      const on = id === 'taiwan' || id === job.to || (id === 'station' && job.id === 'brazil') || cm.path.includes(id);
      ctx.globalAlpha = on ? 1 : 0.4;
      ctx.fillStyle = id === 'taiwan' ? '#ffd166' : '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, 4 / Math.max(0.6, cam.s), 0, 7); ctx.fill();
      emoji(P.ico, lp.x, lp.y, 18 / Math.max(0.65, cam.s));
      if (on) { const tp = P.left ? { x: lp.x - (narrow ? 44 : 50) / Math.max(0.6, cam.s), y: lp.y + 4 } : placeXY(id, E_R + P.off + 26 / Math.max(0.6, cam.s)), nm = narrow ? L(P.name).replace(/（.*）|\(.*\)/, '') : L(P.name); label(nm, tp.x, tp.y, { size: narrow ? 10.5 : 11.5 }); }
      ctx.globalAlpha = 1;
    }
    // 衛星
    M.GEO.forEach((q, i) => {
      const p = satXY(q.id), pul = cm.stage === 'route' && !cm.seg ? 1 + 0.07 * Math.sin(time * 4 + i) : 1;
      ctx.fillStyle = '#0b1626e6'; ctx.strokeStyle = COLORS[i]; ctx.lineWidth = 2.5 / cam.s;
      ctx.beginPath(); ctx.arc(p.x, p.y, 26 * pul / Math.max(0.7, cam.s), 0, 7); ctx.fill(); ctx.stroke();
      emoji('🛰️', p.x, p.y, 26 / Math.max(0.7, cam.s));
      label(L(SAT_TEXT[q.id]), p.x, p.y + 38 / Math.max(0.7, cam.s), { size: narrow ? 10.5 : 12, color: COLORS[i] });
    });
    // 走過的路
    ctx.strokeStyle = '#ffffffaa'; ctx.lineWidth = 2 / cam.s; ctx.setLineDash([5, 6]);
    for (let i = 0; i + 1 < cm.path.length; i++) {
      const A = M.PLACES[cm.path[i]] ? placeXY(cm.path[i]) : satXY(cm.path[i]), B = M.PLACES[cm.path[i + 1]] ? placeXY(cm.path[i + 1]) : satXY(cm.path[i + 1]);
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
    }
    ctx.setLineDash([]);
    // 訊息
    const s = cm.seg;
    if (s) {
      const k = clamp(s.t / s.dur, 0, s.stop), x = mix(s.a.x, s.b.x, k), y = mix(s.a.y, s.b.y, k);
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3 / cam.s; ctx.beginPath(); ctx.moveTo(s.a.x, s.a.y); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = '#fff3b0'; ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      emoji('📨', x + 12, y - 12, 18);
    }
    drawParts();
    // 計時
    screen();
    if (cm.stage === 'route' || cm.stage === 'delivered') {
      ctx.fillStyle = '#0b1626d9'; rrect(12, 12, narrow ? 150 : 178, 30, 15); ctx.fill();
      stext(`⏱ ${(cm.last ? cm.last.t : cm.clock).toFixed(3)} ${T('秒', 's')}`, 24, 27, { size: 13, align: 'left', outline: null });
      if (s) stext(T('慢動作', 'Slow motion'), cw / 2, ch - 22, { size: 12, color: '#cfe8ff' });
    }
    world();
  }

  // ---------- 版面 ----------
  function gpsTalk() {
    const lv = lvNow(), st = g.stage, n = activeCount();
    if (st === 'ready') return L(READY[lv.id]);
    if (st === 'fly') return T('🚁 無人機出發！探照燈照得到 300 公尺以內……', '🚁 The drone is off! Its searchlight reaches about 300 m…').replace('300', String(M.R_FIND * lv.unit));
    if (st === 'win') return g.demo ? T('看到了嗎？<b>聽衛星 → 修好圈圈 → 找交點 → 出動</b>。換你試試看！', 'See? <b>Listen → fix the circles → find the crossing → launch</b>. Your turn!') : L(FOUND[lv.id]);
    if (st === 'fail') {
      const w = g.res?.why || 'aim', o = ODD[g.odd];
      const head = w === 'dark' ? '' : T(`<b>${o[0]} 無人機找到${o[1]}！</b>`, `<b>${o[0]} The drone found ${o[2]}!</b> `);
      return `${head}${L(WHY[w])}<br>${T('改進：', 'Fix: ')}${L(FIX[w])}`;
    }
    if (g.auto) return T('👀 隊長示範中：先把衛星都聽一遍……', '👀 The Captain is showing you: first listen to every satellite…');
    if (g.pulses.length && !g.heard.length) return T('「逼——」訊號用<b>光的速度</b>跑過來，一秒鐘可以繞地球 7 圈半！跑了多久，就知道多遠。', '“Beeeep!” The signal travels at <b>the speed of light</b>, fast enough to go round the Earth 7½ times in a second! How long it takes tells you how far.');
    if (n === 0) return T('點一顆 🛰️ 衛星，聽它的「逼」！', 'Tap a 🛰️ satellite and listen for its beep!');
    if (n === 1) return T('Lucky 就在這個圈圈上的<b>某個地方</b>……可是圈圈好大！再聽一顆。', 'Lucky is <b>somewhere</b> on this circle… but it is a big circle! Listen to another one.');
    if (n === 2 && !lv.clock) return T('兩個圈圈交在<b>兩個點 ❓</b>！Lucky 在哪一個？再聽第三顆就知道。', 'Two circles cross at <b>two points ❓</b>! Which one is Lucky at? A third satellite will tell you.');
    if (n === 2) return T('再多聽幾顆衛星！', 'Listen to more satellites!');
    if (g.met) return g.pin && M.dist(g.pin, g.met) < 2 ? T('<b>交在一點了！</b>按 <b>🚁 出動無人機</b>！', '<b>They meet at one point!</b> Press <b>🚁 Launch drone</b>!') : T('<b>交在一點了 ✨！</b>點一下或把 🔍 拖到 ✨，再按 <b>🚁 出動</b>。', '<b>They meet at one point ✨!</b> Tap or drag the 🔍 onto the ✨, then press <b>🚁 Launch</b>.');
    if (lv.rel && !g.adj.rel) return T('圈圈跑到地圖外面了！衛星的時鐘<b>每天快 38 微秒</b>，光就多跑 11 公里。按 <b>⚛️ 相對論修正</b>！', 'The circles have run off the map! The satellite clocks <b>gain 38 microseconds a day</b>, which is 11 km of light travel. Press <b>⚛️ Relativity fix</b>!');
    if (lv.city && g.heard.some((k) => lv.sats[k].bounce && !g.adj.ignore.includes(k)) && Math.abs(g.adj.clock - lv.bias) * M.unitsPerUs(lv) < 3) return T('其他圈圈都交在一起，只有一個<b>怎麼調都對不上</b>：它聽到的是大樓反射的回音！<b>再點一次那顆衛星</b>把它丟掉。', 'All the other circles meet, but one <b>never fits</b>: it heard an echo off a building! <b>Tap that satellite again</b> to drop it.');
    if (lv.clock) return T('圈圈沒有交在同一點？<b>時鐘不準！</b>拖一個圈圈的邊（或按 ⭕ 放大／縮小），全部圈圈會一起變，調到交在一點 ✨。', 'The circles do not meet? <b>The clock is off!</b> Drag a circle’s edge (or press ⭕ bigger / smaller): they all change together. Make them meet ✨.');
    return T('把 🔍 拖到圈圈交叉的地方，再按 <b>🚁 出動</b>。', 'Drag the 🔍 to where the circles cross, then press <b>🚁 Launch</b>.');
  }
  function relayTalk() {
    if (cm.stage === 'quiz') return T('三趟快遞都送到了！最後答答看：', 'All three deliveries made! Last, try these:');
    if (cm.stage === 'done') return T('<b>太空快遞員</b>就是你！通訊衛星像太空裡的傳聲筒，把聲音和影像變成<b>微波</b>，上去再下來。', 'You are a <b>space courier</b>! Communications satellites are like speaking tubes in space, turning voices and pictures into <b>microwaves</b> that go up and come back down.');
    const job = jobNow(), J = JOB_TEXT[job.id];
    if (cm.stage === 'delivered' && cm.last) {
      const t = cm.last.t;
      const base = T(`<b>送到了！</b>${cm.last.hops} 趟上去再下來，一共 <b>${t.toFixed(2)} 秒</b>。你說「嗨！」，${L(J.name)}要等 ${t.toFixed(2)} 秒才聽到；對方回答你，又要再等一樣久。`, `<b>Delivered!</b> ${cm.last.hops} trip${cm.last.hops > 1 ? 's' : ''} up and down, <b>${t.toFixed(2)} s</b> in all. When you say “Hi!”, ${L(J.name)} hears it ${t.toFixed(2)} s later, and the answer takes just as long to come back.`);
      if (job.id === 'tokyo') return base + T('日本很近，可是訊號要先跑到 3 萬 6 千公里高的衛星再下來！', ' Japan is close, but the signal still has to climb 36,000 km to the satellite and come back down!');
      return base;
    }
    if (cm.note === 'up') return T(`<b>💥 被地球擋住了！</b>${L(SAT_TEXT[cm.failSat])}在地球的另一邊，從${L(PLACE_TEXT[cm.path[cm.path.length - 1]].name).replace(/（.*）|\(.*\)/, '')}看不到它。訊號只能走直線，地球是圓的！`, `<b>💥 Blocked by the Earth!</b> The ${L(SAT_TEXT[cm.failSat])} is on the other side of the planet. Signals travel in straight lines, and the Earth is round!`);
    if (cm.note === 'down') return T(`<b>💥 送不下去！</b>${L(SAT_TEXT[cm.failSat])}看不到${L(J.name)}，訊號撞到地球了。看看彩色的弧線：那是每顆衛星<b>看得到的範圍</b>。`, `<b>💥 Could not get down!</b> The ${L(SAT_TEXT[cm.failSat])} cannot see ${L(J.name)}, so the signal hit the Earth. The coloured arcs show what each satellite <b>can see</b>.`);
    if (cm.note === 'relay') return T('這顆衛星看不到巴西，先送到<b>地面站</b>。現在點下一顆<b>看得到地面站和巴西</b>的衛星，接力！', 'This satellite cannot see Brazil, so the message went down to a <b>ground station</b>. Now tap the next satellite that <b>sees the station and Brazil</b> to pass it on!');
    if (cm.seg) return T('📨 訊息變成<b>微波</b>，用光的速度往上跑……', '📨 The message has become <b>microwaves</b>, racing up at the speed of light…');
    return L(J.ask);
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('衛星紀錄卡', 'Satellite record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${g.fresh === r.id ? ' fresh' : ''}${g.showRec === r.id ? ' on' : ''}" aria-pressed="${g.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${r.date.slice(0, 4)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${g.showRec ? `<p class="fact">${REC[g.showRec].ico} <b>${M.RECORDS.find((r) => r.id === g.showRec).date}</b> ${records.includes(g.showRec) ? L(REC[g.showRec].text) : T(`還沒拿到。${L(REC[g.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[g.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starsHtml = (n, of = 3) => Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('');
  function setFree() {
    const playing = tab === 'gps' ? g.stage === 'play' || g.stage === 'ready' || g.stage === 'fly' : cm.stage === 'route';
    $('.lab')?.classList.toggle('free', !playing);
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'gps') {
      const lv = lvNow(), top = unlockedLevel(), st = g.stage, res = g.res;
      const sats = lv.sats.map((s, k) => { const h = g.heard.includes(k), off = g.adj.ignore.includes(k); return `<button type="button" class="sat${h ? ' heard' : ''}${off ? ' off' : ''}" data-sat="${k}" style="--c:${COLORS[k]}" ${g.auto ? 'disabled' : ''} aria-label="${T(`衛星 ${s.id}`, `Satellite ${s.id}`)}${h ? (off ? T('（不聽）', ' (dropped)') : T('（聽過了，再點一次丟掉）', ' (heard; tap again to drop)')) : ''}"><span>🛰️</span><b>${s.id}</b></button>`; }).join('');
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🔍 ${T('開始找 Lucky！', 'Start searching for Lucky!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="sats" role="group" aria-label="${T('衛星', 'Satellites')}"><span class="lbl">${T('聽衛星', 'Listen')}</span>${sats}</div>
          ${lv.clock || lv.rel ? `<div class="pad">
            ${lv.clock ? `<button class="pm" id="cminus" type="button" ${g.auto ? 'disabled' : ''}><span class="big">⭕</span><span>${T('全部縮小', 'All smaller')}</span></button><button class="pm" id="cplus" type="button" ${g.auto ? 'disabled' : ''}><span class="big">⭕</span><span>${T('全部放大', 'All bigger')}</span></button>` : ''}
            ${lv.rel ? `<button class="pm rel${g.adj.rel ? ' done' : ''}" id="rel" type="button" ${g.auto || g.adj.rel ? 'disabled' : ''}><span class="big">⚛️</span><span>${g.adj.rel ? T('修正好了', 'Fixed') : T('相對論修正', 'Relativity fix')}</span></button>` : ''}
          </div>` : ''}
          <button class="cta launch" id="launch" type="button" ${!g.pin || g.auto ? 'disabled' : ''}>🚁 ${T('出動無人機！', 'Launch the drone!')}</button>
          <p class="keys">${T('鍵盤：數字鍵聽衛星、方向鍵移動 🔍', 'Keyboard: number keys for satellites, arrows move the 🔍')}${lv.clock ? T('、＋／－ 調時鐘', ', + / − set the clock') : ''}${lv.rel ? T('、R 相對論修正', ', R relativity fix') : ''}${T('、Enter 出動', ', Enter to launch')}</p>` : ''}
        ${st === 'fly' ? '<div class="flying" aria-hidden="true">🚁 💨</div>' : ''}
        ${st === 'win' ? `<div class="result win"><div class="head"><span class="big">${g.demo ? '👀' : '🐶'}</span><h3>${g.demo ? T('隊長示範完成', 'Captain demo done') : T('找到 Lucky 了！', 'You found Lucky!')}<small class="stars">${starsHtml(g.demo ? 0 : res.stars)}</small></h3></div>
            ${g.demo ? '' : `<p class="small">${T(`★ 找到　★ ${lv.par} 秒內（你用了 ${Math.round(g.t)} 秒）　★ 正中紅心：${fmtM(M.R_BULL * lv.unit)}以內（差 ${fmtM(res.meters)}）`, `★ Found　★ Within ${lv.par} s (you took ${Math.round(g.t)} s)　★ Bullseye: within ${fmtM(M.R_BULL * lv.unit)} (you were ${fmtM(res.meters)} off)`)}${g.newBest ? ` <b class="newbest">${T('新紀錄！', 'New best!')}</b>` : ''}</p>`}</div>
          ${g.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : g.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[g.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[g.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再找一次', 'Search again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：太空傳聲筒 →', 'Next: the space speaking tube →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再找一次', 'Search again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔁 ${T('再找一次', 'Search again')}</button>${!g.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${g.lv === i}" ${i > top || st === 'play' || st === 'fly' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span><small class="stars">${starsHtml(best[i] || 0)}</small></button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startRound());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(g.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('relay'));
      $('#launch')?.addEventListener('click', go);
      $('#rel')?.addEventListener('click', relFix);
      bindRepeat($('#cminus'), () => stepClock(1));
      bindRepeat($('#cplus'), () => stepClock(-1));
      panel.querySelectorAll('[data-sat]').forEach((b) => { b.onclick = () => { ac(); satTap(+b.dataset.sat); }; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      gpsKey = ''; updateGps();
    } else {
      const st = cm.stage, Q = QUIZ[cm.q];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'route' ? `<div class="sats geo" role="group" aria-label="${T('通訊衛星', 'Communications satellites')}">${M.GEO.map((q, i) => `<button type="button" class="sat wide" data-geo="${q.id}" style="--c:${COLORS[i]}"><span>🛰️</span><b>${L(SAT_TEXT[q.id])}</b></button>`).join('')}</div>
          <p class="keys">${T('點畫面上的衛星或上面的按鈕；鍵盤 1、2、3', 'Tap a satellite on the screen or above; keyboard 1, 2, 3')}</p>` : ''}
        ${st === 'delivered' ? `<div class="result win"><div class="head"><span class="big">${JOB_TEXT[cm.last.job].ico}</span><h3>${T('送到了！', 'Delivered!')} <small>${T(`${cm.last.hops} 段接力 · 一共 ${cm.last.t.toFixed(2)} 秒（一來一回 ${(cm.last.t * 2).toFixed(2)} 秒）`, `${cm.last.hops} hop${cm.last.hops > 1 ? 's' : ''} · ${cm.last.t.toFixed(2)} s in all (${(cm.last.t * 2).toFixed(2)} s there and back)`)}</small></h3></div></div>
          <button class="cta next" id="nextjob" type="button">${M.JOBS.every((j) => relay.jobs.includes(j.id)) ? T('下一步：答答看 →', 'Next: quick quiz →') : T('下一趟快遞 →', 'Next delivery →')}</button>` : ''}
        ${st === 'quiz' ? `<fieldset class="quiz"><legend><i>${cm.q + 1}</i>${L(Q.q)}</legend>${Q.a.map((a, i) => `<button type="button" data-q="${i}" class="${cm.picked === i ? 'right' : cm.wrong === i ? 'wrong' : ''}" ${cm.picked !== null ? 'disabled' : ''}>${L(a)}</button>`).join('')}</fieldset>
          ${cm.wrong !== null && cm.picked === null ? `<p class="fact">${L(Q.why[cm.wrong])}</p>` : ''}
          ${cm.picked !== null ? `<p class="fact">${L(Q.why[cm.picked])}</p><button class="cta next" id="nextq" type="button">${cm.q < QUIZ.length - 1 ? T('下一題 →', 'Next question →') : T('完成！ →', 'Finish! →')}</button>` : ''}` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">📦</span><b>${T('太空快遞員', 'Space courier')}</b><span>${T('三趟都送到、三題都答對！', 'Three deliveries, three right answers!')}</span></div>
          <p class="fact">🎧 ${T(`通訊衛星怎麼從 240 通電話進步到 12 萬通？聽 <a href="${EP79}">EP.79〈太空裡的傳聲筒〉</a>。`, `How did satellites go from 240 phone calls to 120,000? Listen to <a href="${EP79}">EP.79 “The speaking tube in space”</a>.`)}</p>
          <button class="ghost" id="relayagain" type="button">⟲ ${T('再送一次', 'Deliver again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          ${M.JOBS.map((j) => `<li class="${relay.jobs.includes(j.id) ? 'done' : ''}">${JOB_TEXT[j.id].ico} ${T(`把視訊送到${L(JOB_TEXT[j.id].name)}`, `Get a video call to ${L(JOB_TEXT[j.id].name)}`)}${j.id === 'brazil' ? T('（要接力）', ' (relay!)') : ''}</li>`).join('')}
          <li class="${relay.quiz ? 'done' : ''}">${T('答對三題：WiFi、太陽能板、Landsat 5', 'Answer three: Wi-Fi, solar panels, Landsat 5')}<em>${relay.quiz ? 3 : st === 'quiz' ? cm.q : 0} / 3</em></li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-geo]').forEach((b) => { b.onclick = () => relayTap(b.dataset.geo); });
      panel.querySelectorAll('[data-q]').forEach((b) => { b.onclick = () => pickQuiz(+b.dataset.q); });
      $('#nextjob')?.addEventListener('click', nextJob);
      $('#nextq')?.addEventListener('click', nextQuiz);
      $('#relayagain')?.addEventListener('click', resetRelay);
      relayKey = ''; updateRelay();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { g.showRec = g.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    g.fresh = null;
    setFree();
  }
  function bindRepeat(el, fn) {
    if (!el) return;
    let timer = null;
    const stop = () => { clearTimeout(timer); timer = null; el.classList.remove('down'); };
    el.addEventListener('pointerdown', (e) => { if (el.disabled) return; e.preventDefault(); el.classList.add('down'); fn(); const rep = (d) => { timer = setTimeout(() => { fn(); rep(Math.max(60, d * 0.8)); }, d); }; rep(380); });
    el.addEventListener('pointerup', stop); el.addEventListener('pointerleave', stop); el.addEventListener('pointercancel', stop);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); fn(); } });
  }
  let gpsKey = '', relayKey = '';
  function updateGps() {
    if (tab !== 'gps' || !$('#talk')) return;
    const talk = gpsTalk(), key = `${talk}|${g.stage}|${!!g.pin}|${lang}`;
    if (key === gpsKey) return; gpsKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const lb = $('#launch'); if (lb) { lb.disabled = !g.pin || g.auto; lb.classList.toggle('ready', !!g.met && !!g.pin && M.dist(g.pin, g.met) < 2); }
    const lv = lvNow();
    canvas?.setAttribute('aria-label', T(`小鎮地圖。${L(LEVEL_TEXT[lv.id].name)}：聽了 ${activeCount()} 顆衛星${g.met ? '，圈圈交在一點' : ''}。`, `Town map. ${L(LEVEL_TEXT[lv.id].name)}: ${activeCount()} satellites heard${g.met ? ', circles meet at one point' : ''}.`));
  }
  function updateRelay() {
    if (tab !== 'relay' || !$('#talk')) return;
    const talk = relayTalk(), key = `${talk}|${cm.stage}|${lang}`;
    if (key === relayKey) return; relayKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    canvas?.setAttribute('aria-label', T('從北極上空往下看的地球，外面一圈是地球同步軌道上的三顆通訊衛星。', 'The Earth seen from above the North Pole, with three communications satellites on the geostationary ring around it.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (g.stage === 'play' || g.stage === 'fly') resetRound();
    tab = next; buzz(false); $('#float').replaceChildren(); parts.length = 0; cm.seg = null;
    if (tab === 'relay' && cm.stage === 'route') { cm.path = ['taiwan']; cm.clock = 0; const j = M.JOBS.findIndex((q) => !relay.jobs.includes(q.id)); if (j < 0) { cm.job = 0; if (!relay.quiz) { cm.stage = 'quiz'; cm.q = 0; } } else cm.job = j; }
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · EP.79 · ${T('跟光一樣快的計時遊戲', 'A timing game as fast as light')}</p>
          <h1>${T('GPS <em>偵探</em>找小狗', 'GPS <em>detective</em>: find the puppy')}</h1>
          <p class="sub">${T('天上 2 萬公里高，有一群 GPS 衛星一直在「逼」。聽它們的訊號跑了多久，就知道離每顆衛星多遠；畫出圈圈、找到交點，走失的小狗就找到了！', 'Twenty thousand kilometres up, GPS satellites keep sending out “beeps”. Time how long each signal takes and you know how far away each satellite is. Draw the circles, find where they cross, and the lost puppy is found!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="gps" aria-selected="${tab === 'gps'}"><span class="n">1</span><span class="t">🛰️ ${T('GPS 偵探', 'GPS detective')}<small>${T('時間 × 光速 ＝ 距離', 'Time × light speed = distance')}</small></span></button>
          <button type="button" role="tab" data-tab="relay" aria-selected="${tab === 'relay'}"><span class="n">2</span><span class="t">📡 ${T('太空傳聲筒', 'Space speaking tube')}<small>${T('通訊衛星接力送視訊', 'Relay a video call')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('遊戲畫面', 'Game screen')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <p class="stage-note2">${T('示意圖：衛星其實在 2 萬公里外，畫面把它們拉近，圈圈才看得出是圓的。', 'Illustration: the satellites are really 20,000 km away; they are drawn closer so you can see the circles curve.')}</p>
        <section class="why">
          <h2>${T('GPS 偵探的三個祕密', 'Three secrets of the GPS detectives')}</h2>
          <div class="steps">
            <article><div class="ico">⏱️</div><h3>${T('時間 × 光速 ＝ 距離', 'Time × light speed = distance')}</h3><p>${T('就像看到閃電、數幾秒聽到雷聲，就知道閃電多遠。GPS 衛星的訊號用<b>光的速度</b>（每秒 30 萬公里）跑，從 2 萬公里高跑到你這裡大約 <b>0.07 秒</b>。差<b>百萬分之一秒</b>，就差 <b>300 公尺</b>！', 'Like counting the seconds from lightning to thunder to know how far the storm is. GPS signals travel at <b>the speed of light</b> (300,000 km a second) and take about <b>0.07 s</b> to come down from 20,000 km. Being <b>one millionth of a second</b> off means <b>300 metres</b> off!')}</p></article>
            <article><div class="ico">⭕</div><h3>${T('三個圈圈，加一位對時間的偵探', 'Three circles, plus a timekeeper')}</h3><p>${T('一顆衛星只知道你在一個大圈圈上；兩個圈圈交在兩個點；三個只交在一點，這叫<b>三邊定位</b>。真的世界是立體的，圈圈變成大球，要 3 顆找位置，手機時鐘不準，還要<b>第 4 顆</b>來對時間。', 'One satellite only tells you that you are somewhere on a big circle; two circles cross at two points; three meet at just one. That is <b>trilateration</b>. The real world is 3-D, so the circles become huge spheres: 3 satellites find the place and, because phone clocks are not perfect, a <b>4th</b> fixes the time.')}</p></article>
            <article><div class="ico">📡</div><h3>${T('太空裡的傳聲筒', 'Speaking tubes in space')}</h3><p>${T(`通訊衛星住在 <b>35,786 公里</b>高的同步軌道，跟著地球一起轉，看起來停在天上。聲音和影像變成<b>微波</b>，上去再下來大約 <b>0.24 秒</b>。衛星靠兩大片<b>太陽能板</b>發電。<a href="${EP79}">EP.79</a> 還有 Landsat 5 和氣象衛星的故事。`, `Communications satellites sit <b>35,786 km</b> up in geostationary orbit, turning with the Earth so they seem to hang still in the sky. Voices and pictures become <b>microwaves</b>, and going up and back down takes about <b>0.24 s</b>. Two big <b>solar panels</b> power each satellite. <a href="${EP79}">EP.79</a> also tells the stories of Landsat 5 and weather satellites.`)}</p></article>
          </div>
          <p class="more">${T('愛因斯坦說：跑得快的時鐘會變慢，重力小的地方時鐘會變快。GPS 衛星兩個都有：重力小讓時鐘每天快大約 45 微秒、跑得快讓它慢大約 7 微秒，加起來每天快 <b>38 微秒</b>。光走 38 微秒大約 11 公里，所以不修正的話，定位每天會差上 10 公里左右！', 'Einstein showed that fast-moving clocks run slow and clocks where gravity is weaker run fast. GPS satellites have both: weaker gravity makes them gain about 45 microseconds a day, their speed makes them lose about 7, so they gain <b>38 microseconds</b> a day. Light travels about 11 km in 38 microseconds, so without a fix, positions would drift by around 10 km every day!')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這兩集：EP.80 講 24 位住在 2 萬公里高空的「宇宙偵探」、像閃電和打雷一樣的計時遊戲、三個大球球的交點和第四位偵探；EP.79 講通訊衛星的超級快遞任務、微波、太陽能板和 Landsat 5。', 'This experiment game goes with two episodes of Science Good Listen: EP.80 is about the 24 “space detectives” 20,000 km up, a timing game like lightning and thunder, where three giant spheres meet, and the fourth detective; EP.79 is about the super delivery missions of communications satellites, microwaves, solar panels and Landsat 5.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的月亮島聽 EP.80', 'Listen to EP.80 on Moon Island')}</a><a class="link-btn alt" href="${EP79}">🎧 EP.79 ${T('〈太空裡的傳聲筒〉', '“The speaking tube in space”')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); gpsKey = ''; relayKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) buzz(false); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    const ptr = (e) => { const r = canvas.getBoundingClientRect(); return { px: e.clientX - r.left, py: e.clientY - r.top }; };
    canvas.onpointerdown = (e) => {
      const { px, py } = ptr(e);
      if (tab === 'gps') {
        if (g.stage === 'ready') { startRound(); return; }
        if (g.stage !== 'play' || g.auto) return;
        ac();
        const lv = lvNow();
        for (let k = 0; k < lv.sats.length; k++) { const b = badgePos(k); if (Math.hypot(px - b.x, py - b.y) < 30) { satTap(k); return; } }
        const p = { x: wx(px), y: wy(py) };
        try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ }
        if (g.pin && Math.hypot(sx(g.pin.x) - px, sy(g.pin.y) - py) < 34) { g.drag = { kind: 'pin' }; return; }
        // 點 ✨（圈圈交在一點的地方）就把 🔍 放上去；不然第 2 關以後這裡剛好在圈圈的邊上，會變成拖圈圈
        if (g.met && Math.hypot(sx(g.met.x) - px, sy(g.met.y) - py) < 30) { g.pin = { x: g.met.x, y: g.met.y }; g.drag = { kind: 'pin' }; pop(1100, 0.1); sparkle(g.met.x, g.met.y, '#ffffff', 8); vib(12); updateGps(); return; }
        if (lv.clock) {
          let bestK = -1, bd = 18;
          for (const q of curRings()) { const d = Math.abs(Math.hypot(p.x - q.x, p.y - q.y) - q.r) * cam.s; if (d < bd) { bd = d; bestK = q.k; } }
          if (bestK >= 0) { const s = lv.sats[bestK]; g.drag = { kind: 'clock', k: bestK, d0: M.dist(s, p), c0: g.adj.clock }; return; }
        }
        g.pin = clampMap(p); g.drag = { kind: 'pin' }; pop(800, 0.05); updateGps();
      } else {
        let hit = null;
        for (const q of M.GEO) { const s = satXY(q.id); if (Math.hypot(sx(s.x) - px, sy(s.y) - py) < 36) hit = q.id; }
        if (hit) relayTap(hit);
      }
    };
    canvas.onpointermove = (e) => {
      if (tab !== 'gps' || !g.drag || g.stage !== 'play') return;
      const { px, py } = ptr(e), p = { x: wx(px), y: wy(py) };
      if (g.drag.kind === 'pin') g.pin = clampMap(p);
      else { const lv = lvNow(), s = lv.sats[g.drag.k]; setClock(g.drag.c0 - (M.dist(s, p) - g.drag.d0) / M.unitsPerUs(lv)); }
    };
    canvas.onpointerup = canvas.onpointercancel = () => {
      if (tab === 'gps' && g.drag?.kind === 'pin' && g.pin && g.stage === 'play') {
        const sn = M.snapPoint(curRings(), g.pin, 18 / Math.max(0.5, cam.s));
        if (sn && sn.d > 0.01) { g.pin = { x: sn.x, y: sn.y }; pop(1100, 0.1); sparkle(sn.x, sn.y, '#ffffff', 8); vib(12); }
      }
      g.drag = null; updateGps();
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .quiz, .links')) return;
    if (tab === 'gps') {
      if (g.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startRound(); e.preventDefault(); return; }
      if (g.stage !== 'play' || g.auto) return;
      if (t.closest && t.closest('button') && (e.key === ' ' || e.key === 'Enter')) return;
      const n = +e.key;
      if (n >= 1 && n <= lvNow().sats.length) { ac(); satTap(n - 1); e.preventDefault(); return; }
      const step = e.shiftKey ? 16 : 4, mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
      if (mv) { g.pin = clampMap({ x: (g.pin?.x ?? 0) + mv[0], y: (g.pin?.y ?? 0) + mv[1] }); e.preventDefault(); updateGps(); return; }
      if (['+', '='].includes(e.key)) { stepClock(-1); e.preventDefault(); }
      else if (['-', '_'].includes(e.key)) { stepClock(1); e.preventDefault(); }
      else if (['r', 'R'].includes(e.key)) { relFix(); e.preventDefault(); }
      else if (e.key === 'Enter') { go(); e.preventDefault(); }
      else if (e.key === ' ') { if (g.pin) { const sn = M.snapPoint(curRings(), g.pin, 30); if (sn) g.pin = { x: sn.x, y: sn.y }; } e.preventDefault(); }
    } else if (cm.stage === 'route' && ['1', '2', '3'].includes(e.key)) { relayTap(M.GEO[+e.key - 1].id); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (tab === 'gps' && g.stage === 'play' && e.key.startsWith('Arrow') && g.pin) { const sn = M.snapPoint(curRings(), g.pin, 14); if (sn && sn.d > 0.01) { g.pin = { x: sn.x, y: sn.y }; pop(1100, 0.08); } }
  });

  function frame(now) {
    requestAnimationFrame(frame);   // 先排下一格：這一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      fit(); world();
      if (tab === 'gps') { stepGps(dt); drawGps(); } else { stepRelay(dt); drawRelay(); }
      screen();
    }
  }
  if (cleared().length) { g.lv = unlockedLevel(); g.r = M.round(g.lv, 0); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__gpsfind = { g, cm, M, startRound, retry, demo, selectLevel, setTab, satTap, setClock, relFix, go, relayTap, nextJob, pickQuiz, nextQuiz, resetRelay, setPin(x, y) { g.pin = { x, y }; }, scr(x, y) { return { x: sx(x), y: sy(y) }; }, badge: badgePos, geoScr(id) { const p = satXY(id); return { x: sx(p.x), y: sy(p.y) }; }, play(i) { if (i !== undefined) g.lv = i; g.stage = 'ready'; resetRound(); startRound(true); }, get records() { return records; }, get best() { return best; }, get relay() { return relay; }, get tab() { return tab; } };
})();
