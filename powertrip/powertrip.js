'use strict';
// 電力小精靈大冒險——當電網調度員，讓發電跟著用電走（電網調度員）；再把電從發電廠送到家（電的旅程）。規則和數字來自 powertrip-model.js。
(() => {
  const C = window.CONFIG, M = window.PowertripModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'grid';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const fmt = (n) => Math.round(n).toLocaleString(lang ? 'en-US' : 'zh-TW');
  const clock = (h) => { const m = Math.round(h * 60); return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    morning: { ico: '🌅', name: ['早安城市', 'Good morning, city'], short: ['早上', 'Morning'] },
    noon: { ico: '❄️', name: ['中午冷氣全開', 'Noon air-con rush'], short: ['中午', 'Noon'] },
    sunset: { ico: '🌇', name: ['太陽下山了', 'The sun goes down'], short: ['傍晚', 'Sunset'] },
    d815: { ico: '⚠️', name: ['真實事件：815 大停電', 'True story: the 815 blackout'], short: ['815', '815'] },
  };
  const READY = {
    morning: ['天亮了，大家起床刷牙、煮早餐、搭捷運，<b>用電會越來越多</b>！看上面的<b>預報線</b>，按 <b>🔥＋</b> 開大火力，讓 <b>⚡發電</b> 和 <b>🏠用電</b> 兩根柱子一樣高。火力反應慢，要<b>早一點</b>按喔！', 'Morning! Everyone wakes up, brushes their teeth, cooks breakfast and takes the metro, so <b>more and more electricity is used</b>! Watch the <b>forecast line</b> at the top and press <b>🔥+</b> to turn up the power plant, so the <b>⚡ Made</b> and <b>🏠 Used</b> bars stay the same height. Fire plants are slow, so press <b>early</b>!'],
    noon: ['中午好熱，學校和辦公室的冷氣會<b>一下子全開</b>！火力來不及變大的時候，<b>按住 💧 放水</b>：水力反應超快，會剛好補上不夠的電。水庫的水有限，要省著用。', 'It is a hot noon and the air conditioners in schools and offices will <b>all switch on at once</b>! When the fire plant is too slow, <b>hold 💧 Release water</b>: hydropower is super fast and fills exactly the gap. The reservoir is not endless, so use it wisely.'],
    sunset: ['下午有<b>太陽能</b>和<b>風力</b>幫忙，可是太陽<b>傍晚會下山</b>，大家回家又要煮飯、開燈。太陽下山<b>之前</b>就要把火力開大！電太多的時候，<b>按住 ⤴️ 抽水</b>把水抽回山上，晚上再放出來。', 'In the afternoon <b>solar</b> and <b>wind</b> help out, but the sun <b>sets in the evening</b> just as everyone gets home to cook and switch on lights. Turn up the fire plant <b>before</b> sunset! When there is too much electricity, <b>hold ⤴️ Pump</b> to push water back up the mountain and use it tonight.'],
    d815: ['2017 年 8 月 15 日，好熱的下午。<b>小心</b>：下午 4 點 51 分，一座大電廠會突然停下來！那時候<b>按住 💧 放水</b>、<b>按 ✂️ 輪流停電</b>讓一區先暫停，再把 🔥 開到最大，保住整個電網。', 'A very hot afternoon on 15 August 2017. <b>Watch out</b>: at 4:51 pm a big power plant will suddenly stop! Then <b>hold 💧 Release water</b>, <b>press ✂️ Rolling cut</b> so one area pauses for a while, and turn 🔥 all the way up to save the whole grid.'],
  };
  const FAIL = {
    short: ['<b>電不夠，停電了！</b>用電比發電多，電網撐不住，保護裝置只好把電切掉。', '<b>Not enough power: blackout!</b> More electricity was used than made, the grid could not hold on, and the safety switches cut the power.'],
    over: ['<b>電太多，跳電了！</b>發的電比用的多，電網的「心跳」（頻率）跑太快，發電機的保護開關跳開了。', '<b>Too much power: it tripped!</b> More electricity was made than used, the grid’s “heartbeat” (frequency) raced, and the generators’ safety switches tripped.'],
    dry: ['<b>水庫的水用光了！</b>水力是救急用的，一直放水，水很快就沒了，電就不夠了。', '<b>The reservoir ran dry!</b> Hydropower is for emergencies. Releasing water all the time empties it fast, and then there is not enough power.'],
    sunset: ['<b>太陽下山，太陽能板就不發電了！</b>火力來不及變大，電不夠，停電了。', '<b>The sun went down and the solar panels stopped!</b> The fire plant could not grow fast enough, so the power ran out.'],
    trip: ['<b>大電廠一停，少了好多電，全部停電了！</b>', '<b>A big power plant stopped, a huge amount of power vanished and everything went dark!</b>'],
  };
  const FIX = {
    short: ['改進：看上面的<b>預報線</b>，用電要往上爬<b>之前</b>就按 🔥＋；橘色<b>建議線</b>會幫你。', 'Fix: watch the <b>forecast line</b> and press 🔥+ <b>before</b> the use climbs. The orange <b>advice line</b> will help.'],
    over: ['改進：用電變少、或太陽很大的時候，按 <b>🔥－</b> 把火力調小；多出來的電也可以<b>抽水</b>存起來。', 'Fix: when less is used or the sun is strong, press <b>🔥−</b> to turn the fire plant down. Extra power can also <b>pump water</b> up to store it.'],
    dry: ['改進：平常靠<b>火力</b>，只在突然不夠的時候放水；要先把火力開大。', 'Fix: rely on the <b>fire plant</b> and release water only for sudden gaps. Turn the fire plant up first.'],
    sunset: ['改進：太陽還在的時候，就跟著橘色<b>建議線</b>慢慢把火力開大。', 'Fix: while the sun is still up, follow the orange <b>advice line</b> and turn the fire plant up bit by bit.'],
    trip: ['改進：一跳機就<b>按住 💧</b>，再按 <b>✂️ 輪流停電</b>，同時把 🔥 開到最大；火力追上來以後再恢復供電。', 'Fix: the moment it trips, <b>hold 💧</b>, press <b>✂️ Rolling cut</b> and turn 🔥 all the way up. Switch everyone back on once the fire plant has caught up.'],
  };
  const CLEAR = {
    morning: ['<b>城市醒來了，燈都亮著！</b>你讓發電一路跟上用電。真的電力調度員也是這樣，看著預報提早開機。', '<b>The city is awake and every light is on!</b> You kept the power made in step with the power used. Real grid controllers do this too, starting plants early by watching the forecast.'],
    noon: ['<b>冷氣全開也撐住了！</b>水力像救火隊，幾秒鐘就能補上；火力是大力士，力氣大但起步慢。', '<b>You held on through the air-con rush!</b> Hydropower is like a fire brigade that fills a gap in seconds; the fire plant is a strongman, powerful but slow to start.'],
    sunset: ['<b>天黑了，家家戶戶還亮著！</b>太陽能只在白天發電、風忽大忽小，所以電網要有能調整的發電廠，還要能把電存起來（像抽水上山）。', '<b>Night has fallen and every home is still lit!</b> Solar works only in daytime and wind comes and goes, so a grid needs plants it can adjust and ways to store energy (like pumping water uphill).'],
    d815: ['<b>你保住了電網！</b>真的 815 那天，大潭電廠 6 部機組一起停下來，台電只好分區輪流停電，668 萬戶受影響，到晚上 9 點 40 分才全部恢復。', '<b>You saved the grid!</b> On the real 15 August, all six units at the Datan power plant stopped together. Taipower had to cut areas in turn; 6.68 million households were affected and power was fully back only at 9:40 pm.'],
  };
  const EVENTS = {
    morning: [[6.6, ['⏰ 大家起床了！', '⏰ Everyone is up!']], [7.4, ['🚇 上學上班！', '🚇 Off to school and work!']]],
    noon: [[12.0, ['❄️ 冷氣全開！', '❄️ Air-con on!']], [13.5, ['🥵 更熱了！', '🥵 Even hotter!']]],
    sunset: [[15.35, ['☁️ 雲來了', '☁️ Clouds!']], [17.9, ['🌇 太陽下山', '🌇 Sunset']], [18.45, ['🍳 回家煮飯', '🍳 Dinner time']]],
    d815: [[16.85, ['⚠️ 大電廠跳機！', '⚠️ Big plant tripped!']]],
  };
  const CARDS = ['fire', 'hydro', 'sunwind', 'd513', 'd815', 'volt'];
  const REC = {
    fire: { ico: '🔥', tag: ['發電廠', 'Plant'], name: ['火力發電廠', 'Thermal power plant'], text: ['燒煤或天然氣，把水煮成蒸氣，推動渦輪讓發電機轉起來。力氣大、白天晚上都能發電，可是要慢慢加熱，反應比較慢。', 'It burns coal or gas to boil water into steam, which spins turbines and generators. It is strong and works day and night, but it has to heat up slowly, so it reacts slowly.'], how: ['過第 1 關', 'Clear level 1'] },
    hydro: { ico: '💧', tag: ['發電廠', 'Plant'], name: ['水力發電廠', 'Hydropower'], text: ['水從高處衝下來推動水輪機。打開閘門幾秒就能發電，最適合救急。台灣的日月潭還有「抽蓄」電廠：白天電多的時候把水抽上去，晚上再放下來發電。', 'Water rushing down from high up turns a water turbine. Open the gate and it makes power within seconds, perfect for emergencies. Taiwan’s Sun Moon Lake also has pumped-storage plants: they pump water up when there is spare power in the day and let it down to make power at night.'], how: ['過第 2 關', 'Clear level 2'] },
    sunwind: { ico: '☀️', tag: ['發電廠', 'Plant'], name: ['太陽能和風力', 'Solar and wind'], text: ['不用燒東西、很乾淨，可是太陽晚上不在、風忽大忽小，人沒辦法決定它們發多少電。台灣還有用地底熱水的地熱發電。', 'They burn nothing and are clean, but the sun is gone at night and the wind comes and goes, so people cannot choose how much they make. Taiwan also has geothermal power from hot water underground.'], how: ['過第 3 關', 'Clear level 3'] },
    d513: { ico: '🔌', date: '2021-05-13', name: ['513 停電', 'The 513 outage'], text: ['2021 年 5 月 13 日下午，高雄路竹的超高壓變電所出了問題，興達電廠的電一下子送不出去，台電緊急分區輪流停電，大約 400 萬戶受影響。', 'On the afternoon of 13 May 2021, a fault at an extra-high-voltage substation in Luzhu, Kaohsiung, suddenly stopped power from the Hsinta plant getting out. Taipower cut areas in turn; about 4 million households were affected.'], how: ['失敗一次', 'Fail once'] },
    d815: { ico: '⚠️', date: '2017-08-15', name: ['815 大停電', 'The 815 blackout'], text: ['2017 年 8 月 15 日下午 4 點 51 分，桃園大潭電廠的天然氣突然斷了，6 部機組一起停下來，少了大約 400 萬瓩的電，668 萬戶分區輪流停電。', 'At 4:51 pm on 15 August 2017, the gas supply to the Datan power plant in Taoyuan suddenly stopped. All six units shut down at once, about 4 million kilowatts vanished, and 6.68 million households had rolling blackouts.'], how: ['過第 4 關', 'Clear level 4'] },
    volt: { ico: '🗼', tag: ['電網', 'Grid'], name: ['345,000 伏特高速公路', 'The 345,000-volt highway'], text: ['台灣電網的骨幹是 345,000 伏特的超高壓電線。電壓越高，電流越小，電線越不會發熱，電就能送得又遠又省。', 'The backbone of Taiwan’s grid is a 345,000-volt line. The higher the voltage, the smaller the current, the less the wires heat up, so power can travel far without much loss.'], how: ['完成「電的旅程」', 'Finish “Power journey”'] },
  };
  const PIECE_TEXT = {
    up: { ico: '⏫', name: ['升壓站', 'Step-up station'], hint: ['變大：2 萬 → 34.5 萬伏特', 'Up: 20,000 → 345,000 V'] },
    sub: { ico: '🔽', name: ['變電所', 'Substation'], hint: ['大變身：降到 22,800 伏特', 'Big change: down to 22,800 V'] },
    pole: { ico: '🛢️', name: ['巷口變壓器', 'Pole transformer'], hint: ['小變身：降到 110 伏特', 'Small change: down to 110 V'] },
  };
  const SLOT_TEXT = [['發電廠旁', 'By the plant'], ['城市外面', 'City edge'], ['巷口電線桿', 'Lane pole']];
  const MISSIONS = [
    { id: 'route', ico: '🏠', name: ['送電回家', 'Power home'] },
    { id: 'far', ico: '🗼', name: ['遠方的城市', 'The far city'] },
    { id: 'safe', ico: '⚠️', name: ['高壓電安全巡邏', 'Safety patrol'] },
  ];
  const HAZ = {
    kite: { ico: '🪁', x: -330, y: -40, text: ['<b>危險！</b>風箏線碰到電線，電會順著線跑到手上。要到空曠、沒有電線的地方放風箏。', '<b>Danger!</b> If a kite string touches a power line, electricity can run down it into your hand. Fly kites in open places with no power lines.'] },
    climb: { ico: '🧗', x: -40, y: 70, text: ['<b>危險！</b>高壓電塔絕對不能爬！靠近電線就可能被電到，就算沒碰到也很危險。', '<b>Danger!</b> Never climb a pylon! Getting close to the wires can give you a shock even without touching them.'] },
    wire: { ico: '⚡', x: 300, y: 150, text: ['<b>危險！</b>掉在地上的電線可能還有電！不要靠近、不要碰，馬上告訴大人通知台電。', '<b>Danger!</b> A power line on the ground may still be live! Stay away, never touch it, and tell a grown-up to call the power company.'] },
    balloon: { ico: '🎈', x: 150, y: -70, text: ['<b>危險！</b>氣球卡在電線上，不要自己拿竹竿去弄！請大人通知台電來處理。', '<b>Danger!</b> A balloon is stuck on the line. Never poke it with a pole! Ask a grown-up to call the power company.'] },
  };
  const SAFE = {
    ball: { ico: '⚽', x: -190, y: 150, text: ['在離電線很遠的公園踢球，<b>沒問題</b>！', 'Playing football in a park far from the wires: <b>that’s fine</b>!'] },
    dog: { ico: '🐕', x: 430, y: 150, text: ['在人行道上散步，<b>沒問題</b>。', 'Walking the dog on the pavement: <b>that’s fine</b>.'] },
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-powertrip-records', []).filter((k) => REC[k]);
  let best = load('kidsci-powertrip-levels', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let tripDone = load('kidsci-powertrip-trip', {}); if (typeof tripDone !== 'object' || !tripDone || Array.isArray(tripDone)) tripDone = {};
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => best[i] >= 1);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  const cg = { lv: 0, s: M.start(0), stage: 'ready', fireT: M.level(0).fire0, held: { hydro: false, pump: false }, keys: { hydro: false, pump: false }, cut: false, result: null, tries: 1, fails: 0, demo: false, auto: false, acc: 0, endT: 0, hist: [], histT: 0, evDone: 0, stars: 0, fresh: null, showRec: null };
  const tj = { m: 0, slots: [null, null, null], sel: null, stage: 'build', res: null, mistake: null, p: 0, farV: null, tried: tripDone.tried || [], found: [], note: null, sprites: [] };
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-powertrip-records', records);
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
  /** 電流的「嗡」聲 */
  function zap(gain = 0.08) { tone('sawtooth', 120, 60, 0.25, gain); burst('bandpass', 2400, 900, 0.18, gain * 1.5, 0, 3); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, hudH = 100;
  const VIEW = { grid: { x0: -420, x1: 420, y0: -50, y1: 256 }, trip: { x0: -500, x1: 500, y0: -196, y1: 200 } };
  const view = { ...VIEW.grid };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0;
    if (tab === 'grid') {
      // 場景被寬度限制的時候（手機），把多出來的高度給上面的圖表
      hudH = clamp(Math.max(ch * 0.3, ch - (cw / w) * h - 18), 86, Math.max(86, Math.min(ch * 0.46, 210)));
      const top = hudH + 10, s = Math.min(cw / w, (ch - top) / h);
      cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch - view.y1 * s };
    } else {
      const s = Math.min(cw / w, (ch - 20) / h);
      cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 + 6 - (view.y0 + h / 2) * s };
    }
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wy = (py) => (py - cam.oy) / cam.s;   // 螢幕上第 py 點對應的世界座標
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, VIEW[tab]); fit(); placeSpots();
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
  /** 直接用螢幕座標寫字（上方的圖表、儀表用） */
  function text(t, px, py, { size = 12, color = '#fff', align = 'center', weight = 700 } = {}) {
    ctx.font = `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(t, px, py);
  }
  function floatText(t, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = t; el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 70, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  const STARS = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() * 0.6, r: rnd(0.6, 1.7), w: rnd(6.28) }));

  // ---------- 粒子：煙、火花、彩帶、水花、熱氣 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'smoke' || p.kind === 'heat') { p.vy -= 14 * dt; p.vx *= 1 - dt * 0.8; p.r += dt * 12; }
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark' || p.kind === 'drop') { p.vy += 260 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'smoke') { ctx.fillStyle = `rgba(${p.col || '200,196,205'},${0.45 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'heat') { ctx.fillStyle = `rgba(255,${120 + 80 * a | 0},60,${0.55 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,${200 + 55 * a | 0},120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'drop') { ctx.fillStyle = `rgba(200,236,255,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function sparks(x, y, n = 30) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(60, 240); puff(x, y, Math.cos(a) * v, Math.sin(a) * v - 60, 'spark', rnd(1.5, 3.2), rnd(0.4, 0.9)); } }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-40, 40), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
  }

  // ---------- 電力小精靈 ----------
  /** 一隻小精靈：r 是大小；big 的時候穿上「高壓裝」（藍白色的光和披風）。 */
  function sprite(x, y, r, col, big = false, alpha = 1) {
    ctx.globalAlpha = alpha;
    if (big) {
      const g = ctx.createRadialGradient(x, y, 1, x, y, r * 2.4);
      g.addColorStop(0, 'rgba(190,240,255,.9)'); g.addColorStop(1, 'rgba(120,200,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, 7); ctx.fill();
      ctx.fillStyle = '#4e7dff'; ctx.beginPath(); ctx.moveTo(x - r * 0.6, y - r * 0.3); ctx.lineTo(x - r * 2.1, y + r * 0.9 + Math.sin(time * 14 + x) * 2); ctx.lineTo(x - r * 0.2, y + r * 0.6); ctx.fill();
    }
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    // 小閃電的頭髮
    ctx.beginPath(); ctx.moveTo(x - r * 0.2, y - r * 0.9); ctx.lineTo(x + r * 0.15, y - r * 1.6); ctx.lineTo(x + r * 0.05, y - r * 1.15); ctx.lineTo(x + r * 0.45, y - r * 1.5); ctx.lineTo(x + r * 0.35, y - r * 0.8); ctx.fill();
    if (r >= 3.2) {
      ctx.fillStyle = '#1d2433'; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.1, r * 0.17, 0, 7); ctx.arc(x + r * 0.35, y - r * 0.1, r * 0.17, 0, 7); ctx.fill();
      ctx.strokeStyle = '#1d2433'; ctx.lineWidth = Math.max(0.8, r * 0.12); ctx.beginPath(); ctx.arc(x, y + r * 0.2, r * 0.35, 0.3, Math.PI - 0.3); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  /** 折線上走 d 的位置 */
  function along(path, d) {
    for (let k = 1; k < path.length; k++) {
      const [x0, y0] = path[k - 1], [x1, y1] = path[k], len = Math.hypot(x1 - x0, y1 - y0);
      if (d <= len) return [x0 + (x1 - x0) * d / len, y0 + (y1 - y0) * d / len, k - 1];
      d -= len;
    }
    const e = path[path.length - 1]; return [e[0], e[1], path.length - 2];
  }
  const pathLen = (path) => path.reduce((a, p, k) => (k ? a + Math.hypot(p[0] - path[k - 1][0], p[1] - path[k - 1][1]) : 0), 0);
  function pylon(x, top, base, w = 26) {
    ctx.strokeStyle = '#8e99a8'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(x - w, base); ctx.lineTo(x - 5, top); ctx.lineTo(x + 5, top); ctx.lineTo(x + w, base); ctx.stroke();
    ctx.lineWidth = 1.2; const n = 5;
    for (let k = 0; k < n; k++) { const y0 = mix(base, top, k / n), y1 = mix(base, top, (k + 1) / n), a = mix(w, 5, k / n), b = mix(w, 5, (k + 1) / n); ctx.beginPath(); ctx.moveTo(x - a, y0); ctx.lineTo(x + b, y1); ctx.moveTo(x + a, y0); ctx.lineTo(x - b, y1); ctx.stroke(); }
    ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x - 24, top + 10); ctx.lineTo(x + 24, top + 10); ctx.moveTo(x - 16, top + 24); ctx.lineTo(x + 16, top + 24); ctx.stroke();
  }

  // ---------- 玩法一：電網調度員 ----------
  const DT = 1 / 60;
  const GROUND = 192;
  const lvNow = () => M.level(cg.lv);
  const hints = {};
  const has = (tool) => lvNow().tools.includes(tool);
  // 小精靈從各個發電廠出發，經過電塔到城市
  const MAIN = [[-10, 92], [44, 0], [118, 0], [172, 76]];
  const FEED = { fire: [[-330, 80], [-200, 92]], hydro: [[-218, 128], [-160, 98]], wind: [[-128, 132], [-80, 104]], solar: [[-40, 170], [-34, 110]] };
  const PATHS = Object.fromEntries(Object.entries(FEED).map(([k, p]) => [k, [...p, ...MAIN]]));
  const PLEN = Object.fromEntries(Object.entries(PATHS).map(([k, p]) => [k, pathLen(p)]));
  const SRC_COL = { fire: '#ffb15c', hydro: '#8fd8ff', wind: '#c9f7d4', solar: '#ffe866' };
  const flow = [];
  const spawnAcc = { fire: 0, hydro: 0, wind: 0, solar: 0 };
  const DISTRICTS = [175, 232, 289, 346];
  function resetDay() {
    const lv = lvNow();
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', fireT: lv.fire0, result: null, demo: false, auto: false, acc: 0, endT: 0, hist: [], histT: 0, evDone: 0, stars: 0, cut: false });
    cg.held = { hydro: false, pump: false }; cg.keys = { hydro: false, pump: false };
    parts.length = 0; flow.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'play' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetDay(); pop(560, 0.1); renderPanel();
  }
  function startDay(demo = false) {
    if (cg.stage === 'play') return;
    ac(); if (cg.stage !== 'ready') resetDay();
    cg.demo = !!demo; cg.stage = 'play'; cg.showRec = null;
    tone('sine', 300, 700, 0.35, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (cg.stage === 'play') return; cg.tries++; resetDay(); startDay(); }
  function demo() { if (cg.stage === 'play') return; resetDay(); startDay(true); }
  function fireUp(d) {
    if (cg.stage !== 'play' || cg.demo) return;
    ac(); const before = cg.fireT;
    cg.fireT = clamp(cg.fireT + d * M.STEP, 0, cg.s.fireMax);
    if (cg.fireT !== before) { tone('square', d > 0 ? 260 : 200, d > 0 ? 340 : 150, 0.12, 0.08); if (d > 0) burst('lowpass', 500, 120, 0.5, 0.18); }
    else tone('sine', 160, 140, 0.15, 0.06);
    updatePlay(true);
  }
  function toggleCut() {
    if (cg.stage !== 'play' || cg.demo || !has('cut')) return;
    ac(); cg.cut = !cg.cut; tone('square', cg.cut ? 400 : 250, cg.cut ? 200 : 500, 0.15, 0.1); updatePlay(true);
  }
  function finishDay(r) {
    const lv = lvNow(); cg.result = r; cg.endT = 0; stopRoar(); cg.fresh = null; $('#float')?.replaceChildren();
    cg.held = { hydro: false, pump: false }; cg.keys = { hydro: false, pump: false };
    if (r === 'win') {
      cg.stage = 'win'; cg.stars = M.stars(cg.s.low);
      confetti(290, 40); ding(); setTimeout(() => ding(), 260); setTimeout(() => pop(1560, 0.1), 520);
      floatText(T('撐過一天了！', 'You made it!'), 120, -40);
      if (!cg.demo) {
        best[cg.lv] = Math.max(best[cg.lv] || 0, cg.stars); save('kidsci-powertrip-levels', best);
        unlock(['fire', 'hydro', 'sunwind', 'd815'][cg.lv]);
      }
    } else {
      cg.stage = 'fail'; cg.fails++;
      if (!cg.demo) { hints[cg.lv] = true; unlock('d513'); }
      if (r === 'over') { boom(0.5); sparks(-330, 60, 40); sparks(-10, 92, 20); if (!reduce) shake = 0.4; }
      else { tone('sawtooth', 220, 40, 0.9, 0.12); burst('lowpass', 600, 60, 1.2, 0.3); for (const x of DISTRICTS) sparks(x + 25, 120, 6); }
      floatText(r === 'over' ? T('跳電了！', 'Tripped!') : T('停電了！', 'Blackout!'), 120, -40);
    }
    renderPanel();
  }
  function stepGrid(dt) {
    stepParts(dt);
    const lv = lvNow();
    if (cg.stage === 'play') {
      const inp = cg.demo || cg.auto ? M.autopilot(cg.s, lv) : { fireT: cg.fireT, hydro: cg.held.hydro || cg.keys.hydro, pump: cg.held.pump || cg.keys.pump, cut: cg.cut };
      if (cg.demo || cg.auto) { cg.fireT = inp.fireT; cg.cut = inp.cut; }
      cg.input = inp;
      cg.acc += dt;
      while (cg.acc >= DT && cg.stage === 'play') {
        cg.acc -= DT;
        const was = cg.s.tripped;
        cg.s = M.step(cg.s, inp, DT, lv);
        if (!was && cg.s.tripped) { boom(0.9); if (!reduce) shake = 0.8; sparks(-330, 60, 50); for (let i = 0; i < 30; i++) puff(-330 + rnd(-40, 40), 100 + rnd(-30, 30), rnd(-40, 40), rnd(-60, -10), 'smoke', rnd(8, 16), rnd(1.5, 3), '60,56,64'); cg.fireT = Math.min(cg.fireT, cg.s.fireMax); }
        cg.fireT = Math.min(cg.fireT, cg.s.fireMax);
        cg.histT += DT;
        if (cg.histT >= 0.2) { cg.histT = 0; cg.hist.push([cg.s.h, cg.s.supply, cg.s.load]); }
        if (cg.s.done) { finishDay(cg.s.done); break; }
      }
      // 事件提示
      const ev = EVENTS[lv.id];
      while (cg.evDone < ev.length && cg.s.h >= ev[cg.evDone][0]) { floatText(L(ev[cg.evDone][1]), 120, -20); pop(700, 0.08); cg.evDone++; }
      // 聲音：火力越大隆隆越響；不在綠色區就有警告聲
      setRoar(0.08 + 0.25 * cg.s.fire / 100, 120 + cg.s.fire * 2);
      if (!M.inGreen(cg.s, lv) && Math.floor(time * 3) !== Math.floor((time - dt) * 3)) tone('square', cg.s.bal < 0 ? 330 : 660, cg.s.bal < 0 ? 300 : 700, 0.08, 0.05);
      // 煙、水花、小精靈
      const s = cg.s;
      if (Math.random() < dt * (2 + s.fire / 8)) puff(-385 + (Math.random() < 0.5 ? 0 : 32) + rnd(-3, 3), -8, rnd(-6, 10), rnd(-40, -25), 'smoke', rnd(5, 9), rnd(1.4, 2.6));
      if (s.hydro > 1 && Math.random() < dt * 30) puff(-218 + rnd(-8, 8), 182, rnd(-50, 50), rnd(-90, -40), 'drop', rnd(1.5, 3), rnd(0.4, 0.8));
      const out = { fire: s.fire, hydro: s.hydro, wind: s.wind, solar: s.solar };
      for (const k in out) {
        spawnAcc[k] += dt * out[k] * 0.09;
        while (spawnAcc[k] >= 1) { spawnAcc[k] -= 1; if (flow.length < 90) flow.push({ k, d: rnd(0, 8), v: rnd(150, 190) }); }
      }
    } else if (cg.stage === 'win' || cg.stage === 'fail') cg.endT += dt;
    for (let i = flow.length - 1; i >= 0; i--) { const f = flow[i]; f.d += f.v * dt * (cg.s.slow > 0 ? 0.35 : 1); if (f.d >= PLEN[f.k]) flow.splice(i, 1); }
    updatePlay();
  }
  function skyCols(h) {
    // 夜、清晨、白天、傍晚
    const keys = [[4.5, ['#060b24', '#121a45', '#1d2350']], [6.2, ['#2a3a7a', '#c97a7a', '#f6c58a']], [8, ['#4f86c6', '#8fc0e6', '#d8ecf5']], [16, ['#4f86c6', '#8fc0e6', '#d8ecf5']], [17.8, ['#3b3f80', '#d9757a', '#f8b36b']], [19.2, ['#0b1236', '#2a2a64', '#3c3466']], [24, ['#060b24', '#121a45', '#1d2350']]];
    let a = keys[0], b = keys[keys.length - 1];
    for (let k = 1; k < keys.length; k++) if (h <= keys[k][0]) { a = keys[k - 1]; b = keys[k]; break; }
    const t = clamp((h - a[0]) / (b[0] - a[0] || 1), 0, 1);
    const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    return a[1].map((c, i) => { const p = hex(c), q = hex(b[1][i]); return `rgb(${p.map((v, j) => Math.round(mix(v, q[j], t))).join(',')})`; });
  }
  function drawGrid() {
    const lv = lvNow(), s = cg.s, h = s.h;
    const night = h < 5.9 || h > 18.6 ? 1 : h < 6.6 ? (6.6 - h) / 0.7 : h > 17.9 ? (h - 17.9) / 0.7 : 0;
    screen();
    const [c0, c1, c2] = skyCols(h);
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, c0); g.addColorStop(0.6, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    for (const st of STARS) { ctx.globalAlpha = night * (0.45 + 0.55 * Math.abs(Math.sin(time * 1.3 + st.w))); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(st.x * cw, st.y * ch, st.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    world();
    // 太陽（6 點升起、18 點半下山）和月亮
    const sunK = (h - 6) / 12.5;
    if (sunK > -0.05 && sunK < 1.05) {
      const x = mix(-380, 380, sunK), y = 90 - Math.sin(Math.PI * clamp(sunK, 0, 1)) * 190;
      const sg = ctx.createRadialGradient(x, y, 4, x, y, 60); sg.addColorStop(0, 'rgba(255,240,180,.95)'); sg.addColorStop(0.35, 'rgba(255,214,110,.6)'); sg.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, 60, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(x, y, 20, 0, 7); ctx.fill();
    }
    if (night > 0.2) { ctx.globalAlpha = night; ctx.fillStyle = '#f4f1dc'; ctx.beginPath(); ctx.arc(300, -110, 15, 0, 7); ctx.fill(); ctx.fillStyle = c0; ctx.beginPath(); ctx.arc(307, -114, 13, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    // 雲（第 3 關的雲會擋太陽）
    for (const [a, b] of lv.clouds || []) if (h > a - 0.3 && h < b + 0.3) { const k = (h - a + 0.3) / (b - a + 0.6); ctx.fillStyle = 'rgba(120,130,150,.85)'; for (const [dx, dy, r] of [[0, 0, 34], [-30, 8, 24], [32, 6, 26]]) { ctx.beginPath(); ctx.arc(mix(-420, 260, k) + dx, -60 + dy, r, 0, 7); ctx.fill(); } }
    // 遠山
    ctx.fillStyle = night > 0.5 ? '#1c2a3e' : '#4f7a6a';
    ctx.beginPath(); ctx.moveTo(-460, GROUND); ctx.lineTo(-420, 90); ctx.lineTo(-300, 130); ctx.lineTo(-250, 70); ctx.lineTo(-150, 140); ctx.lineTo(-60, 110); ctx.lineTo(20, 150); ctx.lineTo(460, 150); ctx.lineTo(460, GROUND); ctx.fill();
    // 地面
    ctx.fillStyle = night > 0.5 ? '#22382c' : '#6aa25a'; ctx.fillRect(-2000, GROUND, 4000, 400);
    ctx.fillStyle = night > 0.5 ? '#1a2c22' : '#58904b'; ctx.fillRect(-2000, GROUND + 10, 4000, 400);
    drawFirePlant(s, lv);
    if (has('hydro')) drawDam(s);
    if (lv.wind) drawWind(s);
    if (lv.solar) drawSolar(s, lv);
    // 電塔和電線
    pylon(44, -10, GROUND, 24); pylon(118, -10, GROUND, 24);
    ctx.strokeStyle = 'rgba(30,36,48,.85)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); for (const [k, p] of MAIN.entries()) { if (k) ctx.lineTo(p[0], p[1] + 10); else ctx.moveTo(p[0], p[1] + 10); } ctx.stroke();
    for (const k of Object.keys(FEED)) { if ((k === 'hydro' && !has('hydro')) || (k === 'wind' && !lv.wind) || (k === 'solar' && !lv.solar)) continue; ctx.beginPath(); FEED[k].forEach((p, i) => (i ? ctx.lineTo(p[0], p[1] + 10) : ctx.moveTo(p[0], p[1] + 10))); ctx.lineTo(MAIN[0][0], MAIN[0][1] + 10); ctx.stroke(); }
    for (const f of flow) { const [x, y] = along(PATHS[f.k], f.d); sprite(x, y + 10, 4, SRC_COL[f.k]); }
    drawCity(s, lv);
    drawParts();
    // 文字
    const fireLabel = `🔥 ${Math.round(s.fire)}${cg.fireT !== Math.round(s.fire) && cg.stage === 'play' ? ` → ${cg.fireT}` : ''}`;
    label(fireLabel, -350, 206, { size: 13, color: '#ffd9a8' });
    if (has('hydro')) label(`💧 ${Math.round(s.hydro)}${s.pump > 0.5 ? ` ⤴️${Math.round(s.pump)}` : ''}`, -218, 206, { size: 13, color: '#bfe8ff' });
    if (lv.wind) label(`🌬️ ${Math.round(s.wind)}`, -112, 206, { size: 13, color: '#dff7e6' });
    if (lv.solar) label(`☀️ ${Math.round(s.solar)}`, -40, 206, { size: 13, color: '#fff1a8' });
    if (s.tripped && cg.stage === 'play' && s.slow > 0) label(T('⚠️ 慢動作：快救電網！', '⚠️ Slow motion: save the grid!'), 0, -40, { size: 17, color: '#ffd34d' });
    if (cg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「▶ 開始上班！」', 'Press “▶ Start shift!”'), 0, -20, { size: 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    hud(s, lv);
  }
  function drawFirePlant(s, lv) {
    const dead = s.tripped && cg.stage === 'play';
    // 廠房
    ctx.fillStyle = '#5b5f6e'; ctx.fillRect(-410, 112, 112, GROUND - 112);
    ctx.fillStyle = '#6c7080'; ctx.fillRect(-300, 140, 40, GROUND - 140);
    for (const x of [-385, -353]) { ctx.fillStyle = '#8a8f9e'; ctx.beginPath(); ctx.moveTo(x - 10, 112); ctx.lineTo(x - 6, -6); ctx.lineTo(x + 6, -6); ctx.lineTo(x + 10, 112); ctx.fill(); ctx.fillStyle = '#d24b3b'; ctx.fillRect(x - 6.5, -2, 13, 7); ctx.fillRect(x - 7, 20, 14, 6); }
    // 爐火：火力越大越亮
    const k = s.fire / 100;
    for (let i = 0; i < 4; i++) { const on = k * 4 - i; ctx.fillStyle = on > 0 ? `rgba(255,${150 + 60 * Math.sin(time * 9 + i) | 0},60,${0.35 + 0.65 * clamp(on, 0, 1)})` : '#2a2d36'; ctx.fillRect(-400 + i * 25, 150, 18, 22); }
    if (lv.trip) { // 815：大潭電廠的那一半
      ctx.fillStyle = s.tripped ? '#3a3d48' : '#6c7080'; ctx.fillRect(-300, 140, 40, GROUND - 140);
      ctx.fillStyle = s.tripped ? '#ff5b4a' : '#9fe3b4'; ctx.beginPath(); ctx.arc(-280, 152, 4, 0, 7); ctx.fill();
      label(s.tripped ? T('大潭 ✖', 'Datan ✖') : T('大潭', 'Datan'), -280, 128, { size: 11.5, color: s.tripped ? '#ff9b8a' : '#e4f0ff' });
    }
    if (dead && Math.random() < 0.3) puff(-280 + rnd(-15, 15), 140, rnd(-10, 10), rnd(-40, -20), 'smoke', rnd(5, 9), rnd(1, 2), '60,56,64');
  }
  function drawDam(s) {
    // 水庫（水位＝還能放多久）、壩、溢流
    const w = clamp(s.water / 12, 0, 1);
    ctx.fillStyle = '#3c6c88'; ctx.beginPath(); ctx.moveTo(-262, 128); ctx.lineTo(-262, mix(128, 92, w)); ctx.lineTo(-232, mix(128, 92, w)); ctx.lineTo(-232, 128); ctx.fill();
    ctx.fillStyle = '#9aa3ad'; ctx.beginPath(); ctx.moveTo(-234, 88); ctx.lineTo(-222, 88); ctx.lineTo(-206, GROUND); ctx.lineTo(-240, GROUND); ctx.fill();
    ctx.fillStyle = '#7b848f'; ctx.fillRect(-212, 166, 30, GROUND - 166);
    if (s.hydro > 0.5) {
      const ww = 3 + s.hydro / 25 * 8;
      const gg = ctx.createLinearGradient(0, 120, 0, GROUND); gg.addColorStop(0, 'rgba(200,240,255,.95)'); gg.addColorStop(1, 'rgba(120,200,255,.6)');
      ctx.fillStyle = gg; ctx.fillRect(-228 - ww / 2 + Math.sin(time * 20) * 0.8, 118, ww, GROUND - 120);
    }
    if (s.pump > 0.5) { ctx.fillStyle = '#ffe866'; for (let i = 0; i < 3; i++) { const y = GROUND - ((time * 60 + i * 25) % 75); ctx.beginPath(); ctx.moveTo(-197, y - 7); ctx.lineTo(-191, y); ctx.lineTo(-203, y); ctx.fill(); } }
    // 水位刻度
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1; ctx.strokeRect(-262, 92, 30, 36);
  }
  function drawWind(s) {
    const k = s.wind / (lvNow().wind || 1);
    for (const [x, top] of [[-140, 58], [-100, 74]]) {
      ctx.strokeStyle = '#e8edf2'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, GROUND); ctx.lineTo(x, top); ctx.stroke();
      const a = time * (0.5 + 7 * k) + x;
      ctx.fillStyle = '#f5f7fa';
      for (let i = 0; i < 3; i++) { const b = a + i * 2.094; ctx.save(); ctx.translate(x, top); ctx.rotate(b); ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(34, -3.5); ctx.lineTo(34, 0); ctx.lineTo(0, 3); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = '#c7cfd8'; ctx.beginPath(); ctx.arc(x, top, 3, 0, 7); ctx.fill();
    }
  }
  function drawSolar(s, lv) {
    const k = s.solar / lv.solar;
    for (let i = 0; i < 3; i++) {
      const x = -66 + i * 20;
      ctx.fillStyle = '#5a6472'; ctx.fillRect(x + 7, 178, 2, 14);
      ctx.fillStyle = `rgb(${40 + 60 * k | 0},${70 + 80 * k | 0},${130 + 90 * k | 0})`;
      ctx.beginPath(); ctx.moveTo(x, 182); ctx.lineTo(x + 6, 166); ctx.lineTo(x + 22, 166); ctx.lineTo(x + 16, 182); ctx.fill();
      if (k > 0.3) { ctx.fillStyle = `rgba(255,255,255,${0.5 * k * (0.5 + 0.5 * Math.sin(time * 3 + i))})`; ctx.fillRect(x + 10, 169, 6, 3); }
    }
  }
  function drawCity(s, lv) {
    const playing = cg.stage === 'play', dark = cg.stage === 'fail' && cg.result !== 'over' ? clamp(cg.endT * 2, 0, 1) : cg.stage === 'fail' ? 1 : 0;
    const dev = s.bal, band = lv.band;
    // 不夠：燈變暗、閃；太多：燈太亮、閃
    const flick = playing && Math.abs(dev) > band ? (Math.sin(time * 30) > 0 ? 1 : 0) : 0;
    const bright = dev < -band ? 0.55 - 0.25 * flick : dev > band ? 1 : 1;
    const cutIdx = Math.floor(time / 3) % 4;   // 輪流停電：每 3 秒換一區
    DISTRICTS.forEach((x0, d) => {
      const off = (s.cut && playing && d === cutIdx) || dark >= 1;
      const lit = off ? 0 : (1 - dark) * bright;
      // 兩棟房子和一棟大樓
      const shapes = [[x0, 156, 22, 36, 'house'], [x0 + 26, 70 + d % 2 * 22, 26, 122, 'tower'], [x0 + 6, 176, 18, 16, 'shop']];
      for (const [x, y, w, hh, kind] of shapes) {
        ctx.fillStyle = ['#c8a27a', '#8d9bb0', '#b77b6a', '#9aa8a0'][d];
        ctx.fillRect(x, y, w, GROUND - y);
        if (kind === 'house') { ctx.fillStyle = '#8e3f34'; ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x + w / 2, y - 12); ctx.lineTo(x + w + 3, y); ctx.fill(); }
        for (let wy2 = y + 6; wy2 < GROUND - 8; wy2 += 12) for (let wx = x + 4; wx < x + w - 5; wx += 8) {
          ctx.fillStyle = lit > 0.05 ? `rgba(255,${222 + 20 * (dev > band && flick ? 1 : 0)},${dev > band && flick ? 255 : 130},${0.25 + 0.75 * lit})` : '#2a3140';
          ctx.fillRect(wx, wy2, 4, 6);
        }
      }
      if (off && playing) label(T(`${'ABCD'[d]} 區暫停`, `Area ${'ABCD'[d]} paused`), x0 + 26, 56, { size: 11.5, color: '#ffc58a' });
    });
    if (cg.stage === 'win') { for (let i = 0; i < 2; i++) if (Math.random() < 0.04) { const x = rnd(180, 400); for (let k = 0; k < 18; k++) { const a = rnd(6.28), v = rnd(40, 110); puff(x, rnd(-40, 20), Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 2.6), rnd(0.6, 1.1)); } pop(rnd(900, 1400), 0.04); } }
    label(T('城市', 'City'), 290, 214, { size: 12.5, color: '#fff3d6' });
  }
  /** 上方：用電和發電的柱子、穩定度、一天的預報圖 */
  function hud(s, lv) {
    screen();
    const top = 8, H = hudH - 8, gx = 8, gw = 92;
    ctx.fillStyle = 'rgba(7,14,28,.78)'; ctx.beginPath(); ctx.roundRect(gx, top, gw, H, 12); ctx.fill();
    const bh = H - 54, by = top + 20, max = 120;
    const yOf = (v) => by + bh - clamp(v / max, 0, 1) * bh;
    // 🏠 用電
    ctx.fillStyle = '#0b1626'; ctx.fillRect(gx + 12, by, 26, bh); ctx.fillRect(gx + 54, by, 26, bh);
    ctx.fillStyle = '#ed9fba'; ctx.fillRect(gx + 12, yOf(s.load), 26, by + bh - yOf(s.load));
    // ⚡ 發電：綠色區畫在用電的高度
    ctx.fillStyle = 'rgba(90,230,140,.28)'; ctx.fillRect(gx + 50, yOf(s.load + lv.band), 34, yOf(s.load - lv.band) - yOf(s.load + lv.band));
    const ok = M.inGreen(s, lv);
    ctx.fillStyle = ok ? '#5be28a' : s.bal < 0 ? '#ff6b5a' : '#ffc34d'; ctx.fillRect(gx + 54, yOf(s.supply), 26, by + bh - yOf(s.supply));
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(gx + 10, yOf(s.load)); ctx.lineTo(gx + 84, yOf(s.load)); ctx.stroke(); ctx.setLineDash([]);
    text(`${Math.round(s.load)}`, gx + 25, top + 10, { size: 12.5, color: '#ffd1e0' });
    text(`${Math.round(s.supply)}`, gx + 67, top + 10, { size: 12.5, color: ok ? '#7dffa6' : '#fff' });
    text(T('🏠用電', '🏠Used'), gx + 25, by + bh + 9, { size: 10.5, color: '#c6d3e0' });
    text(T('⚡發電', '⚡Made'), gx + 67, by + bh + 9, { size: 10.5, color: '#c6d3e0' });
    // ❤️ 穩定度
    const hy = by + bh + 19, hw = gw - 30;
    text('❤️', gx + 12, hy + 4, { size: 11 });
    ctx.fillStyle = '#0b1626'; ctx.fillRect(gx + 22, hy, hw, 8);
    ctx.fillStyle = s.health > 50 ? '#5be28a' : s.health > 25 ? '#ffc34d' : '#ff6b5a'; ctx.fillRect(gx + 22, hy, hw * s.health / 100, 8);
    // 預報圖
    const px = gx + gw + 8, pw = Math.max(60, cw - px - 62), py = top, ph = H;
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 12); ctx.fill();
    const X = (hh) => px + 8 + (hh - lv.h0) / (lv.h1 - lv.h0) * (pw - 16), Y = (v) => py + ph - 14 - clamp(v / max, 0, 1.05) * (ph - 32);
    // 綠色區（預報）
    ctx.fillStyle = 'rgba(90,230,140,.16)'; ctx.beginPath();
    for (let k = 0; k <= 60; k++) { const hh = mix(lv.h0, lv.h1, k / 60); ctx.lineTo(X(hh), Y(M.demandAt(lv, hh) + lv.band)); }
    for (let k = 60; k >= 0; k--) { const hh = mix(lv.h0, lv.h1, k / 60); ctx.lineTo(X(hh), Y(M.demandAt(lv, hh) - lv.band)); }
    ctx.fill();
    // 用電預報線
    ctx.strokeStyle = 'rgba(255,209,224,.9)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath();
    for (let k = 0; k <= 60; k++) { const hh = mix(lv.h0, lv.h1, k / 60); ctx.lineTo(X(hh), Y(M.demandAt(lv, hh))); }
    ctx.stroke(); ctx.setLineDash([]);
    // 建議線（失敗過一次才出現）：火力大概要開多大
    if (hints[cg.lv] || cg.demo) {
      ctx.strokeStyle = 'rgba(255,150,60,.95)'; ctx.lineWidth = 2; ctx.setLineDash([2, 4]); ctx.beginPath();
      for (let k = 0; k <= 60; k++) { const hh = mix(lv.h0, lv.h1, k / 60); ctx.lineTo(X(hh), Y(M.fireAdvice(lv, hh))); }
      ctx.stroke(); ctx.setLineDash([]);
    }
    // 太陽＋風（預報）
    if (lv.solar) { ctx.fillStyle = 'rgba(255,232,102,.22)'; ctx.beginPath(); ctx.moveTo(X(lv.h0), Y(0)); for (let k = 0; k <= 60; k++) { const hh = mix(lv.h0, lv.h1, k / 60); ctx.lineTo(X(hh), Y(M.solarAt(lv, hh))); } ctx.lineTo(X(lv.h1), Y(0)); ctx.fill(); }
    // 實際發電
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2.5; ctx.beginPath();
    cg.hist.forEach(([hh, sup], i) => (i ? ctx.lineTo(X(hh), Y(sup)) : ctx.moveTo(X(hh), Y(sup)))); ctx.stroke();
    if (lv.trip) { const tx = X(lv.trip.h); ctx.strokeStyle = 'rgba(255,107,90,.8)'; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(tx, py + 18); ctx.lineTo(tx, py + ph - 14); ctx.stroke(); ctx.setLineDash([]); text('⚠️', tx, py + 26, { size: 12 }); }
    // 現在
    const nx = X(s.h); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(nx, py + 16); ctx.lineTo(nx, py + ph - 14); ctx.stroke();
    ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(nx, Y(s.supply), 4, 0, 7); ctx.fill();
    text(`🕘 ${clock(s.h)}`, px + 10, py + 11, { size: 12.5, align: 'left', color: '#fff' });
    if (pw > 200) text(T('┅ 用電預報', '┅ forecast'), px + pw - 8, py + 11, { size: 11, align: 'right', color: '#ffd1e0' });
    text(clock(lv.h0), px + 8, py + ph - 6, { size: 10, align: 'left', color: '#a9bacb', weight: 600 });
    text(clock(lv.h1), px + pw - 8, py + ph - 6, { size: 10, align: 'right', color: '#a9bacb', weight: 600 });
    world();
  }

  // ---------- 玩法二：電的旅程 ----------
  // 路線：發電廠 → [位置 1] → 高壓電塔 → [位置 2 變電所] → 工廠／電線桿 → [位置 3 巷口] → 家
  const SLOT_POS = [[-352, 120], [40, 120], [300, 40]];
  const J_PATH = [[-420, 70], [-352, 70], [-290, -40], [-170, -40], [-50, -40], [40, 70], [130, 40], [214, 40], [300, 40], [360, 96], [430, 130]];
  const J_SEG = [1, 1, 1, 1, 2, 2, 2, 2, 3, 3];   // 每一小段屬於第幾段（1 高壓、2 城市、3 家裡）；第 0 段是發電廠到位置 1
  const F_PATH = [[40, 70], [130, 40], [150, 110]];   // 分給工廠的路
  const J_LEN = pathLen(J_PATH), F_LEN = pathLen(F_PATH);
  const J_JOIN = pathLen(J_PATH.slice(0, 6));   // 走到變電所（工廠的路分出去的地方）
  const segOf = (d) => { const [, , k] = along(J_PATH, d); return k === 0 ? 0 : J_SEG[k - 1] ?? 3; };
  /** 小精靈走了 d 的位置和在哪一段；已經到家（或到工廠）就回傳 null。 */
  function spritePos(sp, d) {
    if (sp.toF && d >= J_JOIN) { const dd = d - J_JOIN; if (dd >= F_LEN) return null; const [x, y] = along(F_PATH, dd); return [x, y, 2]; }
    if (d >= J_LEN) return null;
    const [x, y] = along(J_PATH, d); return [x, y, segOf(d)];
  }
  function tripRes() {
    if (tj.m === 1) {
      const V = tj.farV || M.V_GEN, a1 = M.farArrive(V);
      return { v: [M.V_GEN, V, M.V_MID, M.V_HOME], arrive: [1, a1, a1 * 0.97, a1 * 0.96], factory: 'ok', home: a1 < 0.5 ? 'lost' : a1 < 0.9 ? 'dim' : 'ok', ok: a1 >= 0.9 };
    }
    return M.journey(tj.slots);
  }
  function selectMission(i) {
    if (tj.stage === 'run' || !MISSIONS[i] || i > missionUnlocked()) return;
    ac(); tj.m = i; tj.stage = 'build'; tj.res = null; tj.note = null; tj.sel = null; tj.sprites = []; parts.length = 0; $('#float')?.replaceChildren(); pop(560, 0.1); renderPanel(); placeSpots();
  }
  const missionUnlocked = () => (tripDone.far || tripDone.safe ? 2 : tripDone.route ? 1 : 0);
  function pickPiece(id) { if (tj.stage === 'run') return; ac(); tj.sel = id; pop(700, 0.07); if (tj.stage === 'result') { tj.stage = 'build'; tj.res = null; } renderPanel(); placeSpots(); }
  function placeAt(i) {
    if (tj.stage === 'run' || tj.m !== 0) return;
    ac();
    if (tj.stage === 'result') { tj.stage = 'build'; tj.res = null; }
    if (tj.sel) {
      const old = tj.slots.indexOf(tj.sel); if (old >= 0) tj.slots[old] = null;
      tj.slots[i] = tj.sel; tj.sel = tj.slots.includes(null) ? Object.keys(PIECE_TEXT).find((k) => !tj.slots.includes(k)) || null : null;
      tone('square', 300, 520, 0.1, 0.08); sparks(SLOT_POS[i][0], SLOT_POS[i][1] - 20, 8);
    } else if (tj.slots[i]) { tj.sel = tj.slots[i]; tj.slots[i] = null; pop(400, 0.08); }
    renderPanel(); placeSpots();
  }
  function clearSlots() { if (tj.stage === 'run') return; tj.slots = [null, null, null]; tj.sel = 'up'; tj.stage = 'build'; tj.res = null; renderPanel(); placeSpots(); }
  function send(v) {
    if (tj.stage === 'run') return;
    ac();
    if (tj.m === 1) { tj.farV = v; if (!tj.tried.includes(v)) { tj.tried.push(v); tripDone.tried = tj.tried; save('kidsci-powertrip-trip', tripDone); } }
    tj.res = tripRes(); tj.mistake = tj.m === 0 ? M.journeyMistake(tj.slots) : null;
    tj.stage = 'run'; tj.p = 0; tj.sprites = []; parts.length = 0;
    zap(0.12); setRoar(0.18, 300);
    // 小精靈：每一隻有自己的出發時間；在損失大的那一段，有些會累倒變成熱
    const r = tj.res;
    for (let i = 0; i < 26; i++) {
      const toF = tj.m === 0 && i % 4 === 1;
      const lose = [0, 1 - r.arrive[1], 1 - r.arrive[2] / Math.max(1e-6, r.arrive[1]), 1 - r.arrive[3] / Math.max(1e-6, r.arrive[2])];
      let die = Infinity;
      for (let seg = 1; seg <= (toF ? 2 : 3); seg++) if (Math.random() < lose[seg]) { die = seg; break; }
      tj.sprites.push({ t0: i * 0.085, toF, die, dieAt: rnd(0.2, 0.85), gone: false });
    }
    renderPanel(); placeSpots();
  }
  const SPEED = 330, RUN_TIME = 25 * 0.085 + J_LEN / SPEED + 0.3;   // 最後一隻小精靈到家就結束
  function stepTrip(dt) {
    stepParts(dt);
    if (tj.stage !== 'run') { updateTrip(); return; }
    tj.p += dt;
    for (const sp of tj.sprites) {
      if (sp.gone) continue;
      const d = (tj.p - sp.t0) * SPEED;
      if (d < 0) continue;
      const pos = spritePos(sp, d); if (!pos) continue;
      const [x, y, seg] = pos;
      if (sp.die === seg && (seg !== 1 || d > 90 + sp.dieAt * 400)) {
        sp.gone = true; for (let k = 0; k < 4; k++) puff(x + rnd(-4, 4), y, rnd(-10, 10), rnd(-40, -20), 'heat', rnd(3, 6), rnd(0.6, 1.1));
        if (Math.random() < 0.3) burst('bandpass', 1400, 600, 0.12, 0.04, 0, 2);
      }
    }
    if (tj.p >= RUN_TIME) finishTrip();
    updateTrip();
  }
  function finishTrip() {
    const r = tj.res; tj.stage = 'result'; stopRoar();
    const bad = [r.factory, r.home].some((x) => x === 'burn' || x === 'hot');
    if (r.ok) {
      ding(); setTimeout(() => ding(), 240); confetti(400, 60);
      floatText(tj.m === 0 ? T('燈亮了！', 'Lights on!') : T('全城都亮了！', 'The whole city is lit!'), 300, -40);
      if (tj.m === 0 && !tripDone.route) { tripDone.route = true; save('kidsci-powertrip-trip', tripDone); }
      if (tj.m === 1 && !tripDone.far) { tripDone.far = true; save('kidsci-powertrip-trip', tripDone); }
      checkAll();
    } else if (bad) {
      boom(0.45); if (!reduce) shake = 0.35;
      if (r.factory === 'burn' || r.factory === 'hot') sparks(170, 120, 40);
      if (r.home === 'burn' || r.home === 'hot') { sparks(400, 120, 40); for (let i = 0; i < 16; i++) puff(400 + rnd(-30, 30), 110, rnd(-10, 10), rnd(-40, -10), 'smoke', rnd(6, 10), rnd(1.2, 2.2), '60,56,64'); }
      floatText(T('燒壞了！', 'Burned out!'), 300, -40);
    } else { tone('sine', 300, 150, 0.5, 0.12); floatText(r.home === 'lost' ? T('送不到！', 'Didn’t arrive!') : T('太暗了！', 'Too dim!'), 300, -40); }
    renderPanel(); placeSpots();
  }
  function tapHazard(id) {
    if (tj.m !== 2) return;
    ac();
    if (HAZ[id]) {
      if (!tj.found.includes(id)) { tj.found.push(id); ding(); sparks(HAZ[id].x, HAZ[id].y, 16); }
      tj.note = id;
      if (tj.found.length === M.HAZARDS.length && !tripDone.safe) {
        tripDone.safe = true; save('kidsci-powertrip-trip', tripDone);
        setTimeout(() => { confetti(0, 0); ding(); }, 300);
      }
    } else { tj.note = id; pop(500, 0.08); }
    checkAll();
    renderPanel(); placeSpots();
  }
  function checkAll() { if (tripDone.route && tripDone.far && tripDone.safe && unlock('volt')) setTimeout(() => { boom(0.25); ding(); }, 500); }
  function wireCol(loss) {
    if (tj.stage === 'build') return '#2b3240';
    return loss > 0.5 ? `rgb(255,${90 + 40 * Math.sin(time * 12) | 0},50)` : loss > 0.15 ? '#ff9a4a' : '#3a4456';
  }
  function costume(V) { return V >= 100000 ? { r: 8, col: '#dff6ff', big: true, n: 1 } : V >= 5000 ? { r: 5, col: '#ffcf66', big: false, n: 3 } : V >= 600 ? { r: 3.4, col: '#ffe866', big: false, n: 5 } : { r: 4.4, col: '#fff3a8', big: false, n: 2 }; }
  function drawTrip() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#4f86c6'); g.addColorStop(0.6, '#9cc8e8'); g.addColorStop(1, '#e8f0dc');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    ctx.fillStyle = 'rgba(255,255,255,.75)'; for (const [x, y, w] of [[-300, -150, 70], [120, -170, 60], [380, -130, 50]]) { const cx = x + ((time * 8) % 200) - 100; ctx.beginPath(); ctx.ellipse(cx, y, w, 14, 0, 0, 7); ctx.ellipse(cx - w * 0.4, y + 4, w * 0.5, 11, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#7fa66a'; ctx.beginPath(); ctx.moveTo(-520, 160); ctx.lineTo(-450, 60); ctx.lineTo(-360, 120); ctx.lineTo(-240, 30); ctx.lineTo(-120, 110); ctx.lineTo(0, 70); ctx.lineTo(120, 140); ctx.lineTo(520, 140); ctx.lineTo(520, 400); ctx.lineTo(-520, 400); ctx.fill();
    ctx.fillStyle = '#6aa25a'; ctx.fillRect(-2000, 150, 4000, 400);
    ctx.fillStyle = '#58904b'; ctx.fillRect(-2000, 166, 4000, 400);
    if (tj.m === 2) { drawSafety(); return; }
    const r = tripRes(), run = tj.stage !== 'build';
    // 發電廠
    ctx.fillStyle = '#5b5f6e'; ctx.fillRect(-490, 70, 70, 86); ctx.fillStyle = '#8a8f9e'; ctx.fillRect(-478, 10, 14, 62); ctx.fillStyle = '#d24b3b'; ctx.fillRect(-478, 16, 14, 5);
    if (Math.random() < 0.06) puff(-471, 8, rnd(-4, 6), rnd(-30, -20), 'smoke', rnd(5, 8), rnd(1.2, 2));
    label(T('發電廠', 'Power plant'), -455, 184, { size: cam.s < 0.55 ? 10.5 : 12.5, color: '#fff' });
    // 電塔和高壓線
    for (const x of [-290, -170, -50]) pylon(x, -50, 156, 26);
    const loss1 = 1 - r.arrive[1], loss2 = 1 - r.arrive[2] / Math.max(1e-6, r.arrive[1]);
    const drawPath = (pts, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); };
    drawPath(J_PATH.slice(0, 2), '#3a4456', 2);
    drawPath(J_PATH.slice(1, 6), run ? wireCol(loss1) : '#2b3240', run && loss1 > 0.5 ? 3.5 : 2);
    if (run && loss1 > 0.5 && Math.random() < 0.2) { const [x, y] = along(J_PATH.slice(1, 6), rnd(0, 440)); puff(x, y, 0, -20, 'heat', 4, 0.8); }
    // 變電所（城市外面）、工廠、電線桿、家
    ctx.fillStyle = '#c3c9d2'; ctx.fillRect(10, 96, 60, 60); ctx.strokeStyle = '#7b848f'; ctx.lineWidth = 1; for (let x = 10; x <= 70; x += 6) { ctx.beginPath(); ctx.moveTo(x, 96); ctx.lineTo(x, 156); ctx.stroke(); }
    drawPath(J_PATH.slice(5, 9), run ? wireCol(loss2) : '#2b3240', 2);
    if (tj.m === 0) {
      drawPath(F_PATH, run ? wireCol(loss2) : '#2b3240', 2);
      ctx.fillStyle = '#9b725c'; ctx.fillRect(118, 104, 74, 52); ctx.fillStyle = '#7d5b4a'; ctx.beginPath(); ctx.moveTo(118, 104); for (let k = 0; k < 3; k++) { ctx.lineTo(118 + k * 25 + 12, 88); ctx.lineTo(118 + (k + 1) * 25, 104); } ctx.fill();
      ctx.fillStyle = '#5b4034'; ctx.fillRect(178, 66, 9, 38);
      const fOk = run && tj.stage === 'result' && r.factory === 'ok';
      ctx.fillStyle = fOk ? '#ffe08a' : '#3a3140'; for (const x of [126, 146, 166]) ctx.fillRect(x, 120, 12, 10);
      if (fOk) { const a = time * 6; ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(155, 142, 7, a, a + 4); ctx.stroke(); if (Math.random() < 0.08) puff(182, 64, rnd(-4, 4), rnd(-30, -20), 'smoke', rnd(4, 7), rnd(1, 1.6)); }
      label(T('工廠', 'Factory'), 155, 172, { size: 12.5, color: '#fff' });
    } else label(T('🗼 送到 200 公里外的城市', '🗼 To a city 200 km away'), -170, -112, { size: 14, color: '#fff3d6' });
    for (const x of [214, 300]) { ctx.fillStyle = '#7b5a3a'; ctx.fillRect(x - 3, 34, 6, 122); ctx.fillRect(x - 14, 34, 28, 4); }
    drawPath(J_PATH.slice(8), '#2b3240', 1.6);
    // 家：一排房子
    const hOk = tj.stage === 'result' && (r.home === 'ok' || r.home === 'dim'), dim = r.home === 'dim', burnt = tj.stage === 'result' && (r.home === 'burn' || r.home === 'hot');
    [[352, 104], [392, 112], [432, 98], [472, 110], [350, 132], [430, 128]].slice(0, 4).forEach(([x, y], i) => {
      ctx.fillStyle = ['#c8a27a', '#b77b6a', '#9aa8a0', '#d2b48c'][i]; ctx.fillRect(x - 16, y, 32, 156 - y);
      ctx.fillStyle = '#8e3f34'; ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x, y - 16); ctx.lineTo(x + 20, y); ctx.fill();
      const on = hOk && i < (tj.m === 1 ? Math.round(r.arrive[1] * 4) : 4), dimNow = dim && tj.m === 0;
      ctx.fillStyle = on ? (dimNow ? 'rgba(255,220,130,.45)' : `rgba(255,236,150,${0.85 + 0.15 * Math.sin(time * 5 + i)})`) : burnt ? '#1b1b22' : '#3a4050';
      ctx.fillRect(x - 10, y + 10, 8, 9); ctx.fillRect(x + 2, y + 10, 8, 9);
      if (on && !dimNow) { ctx.fillStyle = 'rgba(255,236,150,.18)'; ctx.beginPath(); ctx.arc(x, y + 14, 26, 0, 7); ctx.fill(); }
    });
    label(T('你家', 'Your home'), 410, 172, { size: 12.5, color: '#fff' });
    // 三個位置：放好的零件
    SLOT_POS.forEach(([x, y], i) => {
      const id = tj.m === 1 ? (i === 0 ? 'far' : i === 1 ? 'sub' : 'pole') : tj.slots[i];
      if (!id) { ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.strokeRect(x - 22, y - 22, 44, 44); ctx.setLineDash([]); return; }
      drawPiece(id, x, y);
    });
    // 每一段的電壓牌子
    if (run || tj.m === 1) {
      const vs = r.v, spots = [[-230, -70, vs[1]], [170, 20, vs[2]], [380, 76, vs[3]]];
      if (tj.m === 0 || tj.stage !== 'build') for (const [x, y, v] of spots) label(`${fmt(v)} V`, x, y, { size: 12.5, color: v > 200000 ? '#bfe8ff' : v > 2000 ? '#ffd9a8' : '#fff3a8' });
    }
    // 小精靈
    for (const sp of tj.sprites) {
      if (sp.gone) continue;
      const d = (tj.p - sp.t0) * SPEED;
      if (d < 0) continue;
      const pos = spritePos(sp, d); if (!pos) continue;
      const [x, y, seg] = pos;
      const c = costume(r.v[seg]);
      const n = c.n;
      for (let k = 0; k < n; k++) sprite(x + (k - (n - 1) / 2) * c.r * 1.6, y - 6 + (k % 2) * 3, c.r, c.col, c.big);
    }
    drawParts();
    legend();
    if (tj.stage === 'build' && tj.m === 0) label(T('👇 把零件放進白色虛線框', '👇 Put the parts in the dashed boxes'), 0, -108, { size: 15, color: '#fff' });
  }
  /** 上方的圖例：小精靈在不同電壓穿的衣服 */
  function legend() {
    const narrow = cw < 560;
    const items = narrow ? [[M.V_HIGH, '345,000 V'], [M.V_MID, '22,800 V'], [M.V_HOME, '110 V']]
      : [[M.V_HIGH, T('高壓裝：34.5 萬伏特', 'Armour: 345,000 V')], [M.V_MID, T('工作服：2 萬多伏特', 'Overalls: 20,000+ V')], [M.V_HOME, T('家居服：110 伏特', 'Pyjamas: 110 V')]];
    screen();
    const w = Math.min(cw - 68, 540), x0 = 8 + (cw - 68 - w) / 2, y0 = 10, cell = w / 3;
    ctx.fillStyle = 'rgba(7,14,28,.62)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, 40, 12); ctx.fill();
    items.forEach(([V, t], i) => {
      const c = costume(V), cx = x0 + cell * i + 22;
      const k = c.big ? 0.8 : 1;
      for (let j = 0; j < Math.min(c.n, 3); j++) sprite(cx + (j - (Math.min(c.n, 3) - 1) / 2) * c.r * 1.5 * k, y0 + 22, c.r * k, c.col, c.big);
      text(t, cx + 16, y0 + 21, { size: narrow ? 11 : 12, align: 'left', color: '#fff' });
    });
    world();
  }
  function drawPiece(id, x, y) {
    ctx.save(); ctx.translate(x, y);
    if (id === 'up' || id === 'far') {
      const V = id === 'far' ? (tj.farV || 0) : M.V_HIGH;
      ctx.fillStyle = '#c3c9d2'; ctx.fillRect(-24, -14, 48, 36); ctx.fillStyle = '#6c7a8c'; ctx.fillRect(-16, -26, 12, 20); ctx.fillRect(4, -26, 12, 20);
      ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(10, 10); ctx.lineTo(-10, 10); ctx.fill();
      ctx.restore();
      label(id === 'far' ? (V ? `⏫ ${fmt(V)} V` : T('⏫ 選電壓', '⏫ Pick a voltage')) : T('⏫ 升壓站', '⏫ Step-up'), x, y + 34, { size: cam.s < 0.55 ? 10 : 11.5, color: '#fff3d6' });
      return;
    }
    if (id === 'sub') {
      ctx.fillStyle = '#6c7a8c'; ctx.fillRect(-20, -24, 16, 26); ctx.fillRect(4, -24, 16, 26); ctx.fillStyle = '#94dfe1'; ctx.fillRect(-20, -6, 40, 4);
      ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.moveTo(0, 22); ctx.lineTo(10, 10); ctx.lineTo(-10, 10); ctx.fill();
      ctx.restore(); label(T('🔽 變電所', '🔽 Substation'), x, y + 34, { size: cam.s < 0.55 ? 10 : 11.5, color: '#fff3d6' }); return;
    }
    if (id === 'pole') {
      ctx.fillStyle = '#6f7d8c'; ctx.beginPath(); ctx.roundRect(-10, -14, 20, 26, 5); ctx.fill(); ctx.fillStyle = '#4a5563'; ctx.fillRect(-10, -6, 20, 2); ctx.fillRect(-10, 2, 20, 2);
      ctx.restore(); label(T('🛢️ 變壓器', '🛢️ Transformer'), x, y - 26, { size: cam.s < 0.55 ? 10 : 11.5, color: '#fff3d6' }); return;
    }
    ctx.restore();
  }
  function drawSafety() {
    // 公園和高壓電塔
    pylon(-40, -110, 156, 34); pylon(260, -110, 156, 34);
    ctx.strokeStyle = '#2b3240'; ctx.lineWidth = 2;
    for (const dy of [-100, -86]) { ctx.beginPath(); ctx.moveTo(-520, dy + 18); ctx.quadraticCurveTo(-280, dy + 50, -40, dy); ctx.quadraticCurveTo(110, dy + 34, 260, dy); ctx.quadraticCurveTo(400, dy + 30, 520, dy + 10); ctx.stroke(); }
    // 電塔的圍籬和警告牌
    for (const x of [-40, 260]) { ctx.strokeStyle = '#9aa3ad'; ctx.lineWidth = 1.5; for (let k = -40; k <= 40; k += 8) { ctx.beginPath(); ctx.moveTo(x + k, 130); ctx.lineTo(x + k, 158); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(x - 40, 134); ctx.lineTo(x + 40, 134); ctx.stroke(); ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.moveTo(x + 18, 120); ctx.lineTo(x + 30, 140); ctx.lineTo(x + 6, 140); ctx.fill(); ctx.fillStyle = '#1d2433'; ctx.fillRect(x + 17, 127, 2, 7); }
    // 風箏線
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-345, 136); ctx.quadraticCurveTo(-360, 40, -330, -40); ctx.stroke();
    // 掉下來的電線
    ctx.strokeStyle = '#2b3240'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(380, -70); ctx.quadraticCurveTo(360, 80, 300, 156); ctx.stroke();
    if (Math.random() < 0.15) for (let k = 0; k < 3; k++) puff(300 + rnd(-6, 6), 154, rnd(-60, 60), rnd(-80, -20), 'spark', rnd(1, 2), rnd(0.2, 0.4));
    // 人物（用表情符號）
    for (const [id, o] of [...Object.entries(HAZ), ...Object.entries(SAFE)]) {
      const found = tj.found.includes(id);
      const ico = id === 'kite' ? '🧒' : id === 'climb' ? '🧗' : id === 'balloon' ? '🧒' : id === 'wire' ? '' : id === 'ball' ? '⚽' : '🐕';
      if (id === 'kite') { label('🪁', o.x, o.y, { size: 26 }); label('🧒', -345, 140, { size: 26 }); }
      else if (id === 'balloon') { label('🎈', o.x, o.y, { size: 24 }); label('🧒', 120, 140, { size: 26 }); ctx.strokeStyle = '#a0702a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(128, 136); ctx.lineTo(146, -40); ctx.stroke(); }
      else if (id === 'wire') { /* 電線本身 */ }
      else if (id === 'climb') label(ico, o.x - 16, o.y + 8 + Math.sin(time * 3) * 2, { size: 26 });
      else if (id === 'ball') { label('🧒', o.x - 26, 140, { size: 24 }); label('⚽', o.x, 150 + Math.abs(Math.sin(time * 4)) * -10, { size: 18 }); }
      else { label('🚶', o.x - 26, 140, { size: 24 }); label('🐕', o.x, 148, { size: 20 }); }
      if (found) label('✅', o.x + 16, o.y - 18, { size: 18 });
    }
    drawParts();
    label(T(`找出 ${M.HAZARDS.length} 個危險！（${tj.found.length} / ${M.HAZARDS.length}）`, `Find ${M.HAZARDS.length} dangers! (${tj.found.length} / ${M.HAZARDS.length})`), 0, -180, { size: 16, color: '#fff' });
  }

  // ---------- 畫布上的按鈕（放零件的位置、危險的地方） ----------
  function placeSpots() {
    const box = $('#spots'); if (!box) return;
    let want = [];
    if (tab === 'trip' && tj.m === 0 && tj.stage !== 'run') want = SLOT_POS.map(([x, y], i) => ({ key: `s${i}`, x, y, ico: tj.slots[i] ? '' : tj.sel ? '➕' : '', aria: T(`位置 ${i + 1}：${L(SLOT_TEXT[i])}${tj.slots[i] ? `，放了${L(PIECE_TEXT[tj.slots[i]].name)}` : '，空的'}`, `Spot ${i + 1}: ${L(SLOT_TEXT[i])}${tj.slots[i] ? `, has ${L(PIECE_TEXT[tj.slots[i]].name)}` : ', empty'}`), on: () => placeAt(i), cls: tj.slots[i] ? 'filled' : tj.sel ? 'want' : '' }));
    if (tab === 'trip' && tj.m === 2) want = [...Object.entries(HAZ), ...Object.entries(SAFE)].map(([id, o]) => ({ key: id, x: id === 'wire' ? 320 : o.x, y: id === 'wire' ? 120 : o.y, ico: '', aria: T(`看看這裡（${o.ico}）`, `Check here (${o.ico})`), on: () => tapHazard(id), cls: `ring${tj.found.includes(id) ? ' done' : ''}` }));
    const key = want.map((w) => `${w.key}${w.ico}${w.cls}`).join('|') + lang;
    if (box.dataset.key !== key) {
      box.dataset.key = key;
      box.replaceChildren(...want.map((w) => { const b = document.createElement('button'); b.type = 'button'; b.className = `spot ${w.cls}`; b.textContent = w.ico; b.setAttribute('aria-label', w.aria); b.dataset.k = w.key; b.dataset.x = w.x; b.dataset.y = w.y; b.onclick = w.on; return b; }));
    }
    for (const b of box.children) { b.style.left = `${sx(+b.dataset.x)}px`; b.style.top = `${sy(+b.dataset.y)}px`; }
  }

  // ---------- 版面 ----------
  function gridTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]) + (hints[cg.lv] ? T(' 圖上的橘色<b>建議線</b>告訴你火力大概要開多大。', ' The orange <b>advice line</b> on the chart shows roughly how high to set the fire plant.') : '');
    if (cg.stage === 'win') return cg.demo ? T('看到了嗎？<b>看預報、提早開火力</b>，突然不夠就<b>放水</b>，太多就<b>抽水</b>。<b>換你試試看！</b>', 'See? <b>Watch the forecast and start the fire plant early</b>, <b>release water</b> for sudden gaps and <b>pump</b> when there is too much. <b>Your turn!</b>') : L(CLEAR[lv.id]);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${L(FIX[cg.result])}${cg.fresh === 'd513' ? T(' 真的台灣也停過電，你拿到一張<b>紀錄卡</b>！', ' Taiwan has had real blackouts too. You got a <b>record card</b>!') : ''}`;
    if (cg.demo) return T('看隊長示範：眼睛看著<b>預報線</b>，提早一點按 🔥＋，讓兩根柱子一樣高。', 'Watch the Captain: keep an eye on the <b>forecast line</b> and press 🔥+ a little early so the two bars match.');
    if (s.tripped && s.slow > 0) return T('<b>大潭電廠跳機了！</b>快<b>按住 💧</b>、按 <b>✂️ 輪流停電</b>、把 🔥 開到最大！', '<b>The Datan plant tripped!</b> Quick: <b>hold 💧</b>, press <b>✂️ Rolling cut</b> and turn 🔥 all the way up!');
    if (s.tripped && cg.cut && s.bal > lv.band) return T('火力追上來了！按 <b>✂️ 恢復供電</b>，讓暫停的那一區亮回來。', 'The fire plant has caught up! Press <b>✂️ Power back</b> so the paused area lights up again.');
    if (has('hydro') && s.water <= 0.05 && s.bal < 0) return T('<b>水庫沒水了！</b>只能靠火力了，快按 🔥＋。', '<b>The reservoir is empty!</b> Only the fire plant is left. Press 🔥+!');
    if (s.bal < -lv.band) return has('hydro') && s.water > 0 ? T('<b>電不夠！</b>按住 <b>💧 放水</b>先補上，再按 <b>🔥＋</b>。', '<b>Not enough!</b> Hold <b>💧 Release water</b> to fill the gap, then press <b>🔥+</b>.') : T('<b>電不夠！燈在閃了！</b>快按 <b>🔥＋</b>。', '<b>Not enough! The lights are flickering!</b> Press <b>🔥+</b>!');
    if (s.bal > lv.band) return has('pump') ? T('<b>電太多了！</b>按 <b>🔥－</b> 調小，或按住 <b>⤴️ 抽水</b>把多的電存起來。', '<b>Too much!</b> Press <b>🔥−</b>, or hold <b>⤴️ Pump</b> to store the extra.') : T('<b>電太多了！</b>按 <b>🔥－</b> 把火力調小。', '<b>Too much!</b> Press <b>🔥−</b> to turn the fire plant down.');
    if (lv.solar && s.h > 16.3 && s.h < 18.2) return T('太陽越來越低，太陽能越來越少了，<b>火力要慢慢加</b>！', 'The sun is getting low and solar is dropping. <b>Turn the fire plant up bit by bit</b>!');
    return T('<b>剛剛好！</b>兩根柱子一樣高。眼睛看著上面的<b>預報線</b>，準備下一步。', '<b>Just right!</b> The two bars match. Keep an eye on the <b>forecast line</b> for what comes next.');
  }
  function tripTalk() {
    const r = tj.res;
    if (tj.m === 2) {
      if (tj.found.length === M.HAZARDS.length && tj.note && HAZ[tj.note]) return `${L(HAZ[tj.note].text)} ${T('<b>四個危險都找到了！</b>你是高壓電安全巡邏員。', '<b>You found all four dangers!</b> You are a safety patroller.')}`;
      if (tj.note) return L((HAZ[tj.note] || SAFE[tj.note]).text);
      return T('高壓電非常危險！公園裡有幾個小朋友正在做危險的事，<b>點點看</b>哪裡不對。', 'High voltage is very dangerous! Some children in the park are doing risky things. <b>Tap</b> to find what is wrong.');
    }
    if (tj.m === 1) {
      if (tj.stage === 'build') return T('城市在 200 公里外。同樣多的電，用<b>不同的電壓</b>送過去，會送到多少？<b>三種都試試看！</b>', 'The city is 200 km away. If we send the same power at <b>different voltages</b>, how much arrives? <b>Try all three!</b>');
      if (tj.stage === 'run') return T('電力小精靈出發了！看看它們穿什麼衣服、電線熱不熱……', 'The power sprites are off! Watch their costumes and whether the wires get hot…');
      const V = tj.farV;
      if (V === M.V_GEN) return T(`<b>不升壓：電全部在半路變成熱了！</b>同樣多的電，電壓低就要 ${Math.round(M.currentTimes(V))} 倍的電流，好多小精靈擠在電線裡，電線熱到發紅。`, `<b>No step-up: all the power turned into heat on the way!</b> For the same power, low voltage needs ${Math.round(M.currentTimes(V))} times the current. Crowds of sprites jam the wire and it glows red hot.`);
      if (V === 69000) return T(`<b>69,000 伏特：只送到 ${Math.round(M.farArrive(V) * 100)}%</b>，城市還有一些房子是暗的。電流還是太大，電線一路發熱。`, `<b>69,000 volts: only ${Math.round(M.farArrive(V) * 100)}% arrives</b> and some homes stay dark. The current is still big and the wire heats up all the way.`);
      return T(`<b>345,000 伏特：${Math.round(M.farArrive(V) * 100)}% 都送到了！</b>電壓越高，電流越小，電線越不會發熱。所以台灣電網的骨幹用 345,000 伏特。`, `<b>345,000 volts: ${Math.round(M.farArrive(V) * 100)}% arrives!</b> The higher the voltage, the smaller the current and the cooler the wire. That is why the backbone of Taiwan’s grid runs at 345,000 volts.`);
    }
    if (tj.stage === 'build') return tj.slots.includes(null)
      ? T('電力小精靈要從發電廠走到你家！先點下面的<b>零件</b>，再點畫面上的<b>白色虛線框</b>放進去。放好了按 <b>⚡ 送電！</b>', 'The power sprites need to travel from the plant to your home! Tap a <b>part</b> below, then tap a <b>dashed box</b> on the picture to place it. Then press <b>⚡ Send power!</b>')
      : T('三個都放好了！按 <b>⚡ 送電！</b>看看小精靈能不能平安到家。', 'All three are placed! Press <b>⚡ Send power!</b> and see if the sprites get home safely.');
    if (tj.stage === 'run') return T('出發！看小精靈在每個零件<b>變裝</b>：變大的穿上高壓裝，變小的就溫柔多了。', 'Off they go! Watch the sprites <b>change costume</b> at each part: big armour for high voltage, gentle and small for low.');
    if (r.ok) return T('<b>燈亮了，工廠也開工了！</b>電力小精靈在發電廠<b>變大</b>，坐高壓電塔的高速公路；到了城市，先在變電所<b>大變身</b>給工廠用，再在巷口<b>小變身</b>成 110 伏特，溫柔地進到你家。', '<b>Lights on, and the factory is running!</b> The sprites got <b>bigger</b> at the plant and rode the pylon highway; in town they had a <b>big change</b> at the substation for the factory, then a <b>small change</b> on the lane pole to a gentle 110 volts for your home.');
    const m = tj.mistake;
    if (r.arrive[1] < 0.5) return T('<b>電在半路就累倒了！</b>電壓太低，要好多好多電流擠在電線裡，電線熱到發紅，電都變成熱跑掉了。改進：在<b>發電廠旁</b>放<b>升壓站</b>。', '<b>The power fainted on the way!</b> The voltage was too low, so a huge current crammed the wire, it glowed red hot, and the energy turned into heat. Fix: put the <b>step-up station</b> <b>by the plant</b>.');
    if (r.factory === 'burn' || r.factory === 'hot') return T('<b>工廠和家裡的機器燒壞了！</b>超高壓直接衝進城市，太強了！改進：在<b>城市外面</b>放<b>變電所</b>，先降一次。', '<b>Machines in the factory and homes burned out!</b> Extra-high voltage rushed straight into town. Fix: put the <b>substation</b> at the <b>city edge</b> to bring it down first.');
    if (r.arrive[2] < 0.5) return T('<b>城市裡的電線又熱又擠，電送不到！</b>電壓降得太早、太低了。順序是：<b>升壓站 → 變電所 → 巷口變壓器</b>。', '<b>The town wires were hot and jammed, and the power never arrived!</b> The voltage was lowered too early and too far. The order is: <b>step-up → substation → pole transformer</b>.');
    if (r.home === 'burn' || r.home === 'hot') return T(`<b>家裡的電視和電燈燒壞了！</b>${fmt(r.v[3])} 伏特對家電還是太強。改進：在<b>巷口電線桿</b>放<b>巷口變壓器</b>，降到 110 伏特。`, `<b>The TV and lights at home burned out!</b> ${fmt(r.v[3])} volts is still far too strong. Fix: put the <b>pole transformer</b> on the <b>lane pole</b> to bring it down to 110 volts.`);
    if (r.home === 'weak' || r.home === 'dim' || r.factory === 'weak' || r.factory === 'dim') return T('<b>電太弱了，燈只亮一點點，工廠的機器也轉不動。</b>順序是：<b>升壓站 → 變電所 → 巷口變壓器</b>。', '<b>The power is too weak: the lights barely glow and the factory machines won’t turn.</b> The order is: <b>step-up → substation → pole transformer</b>.');
    return m === 'ok' ? '' : T('順序不太對，再試試看！', 'The order is not quite right. Try again!');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('電力紀錄卡', 'Power record cards')}<span>${records.length} / ${CARDS.length}</span></h3>
      <div class="row recs">${CARDS.map((id) => { const R = REC[id], got = records.includes(id), d = R.date ? R.date.split('-') : null; return `<button type="button" data-rec="${id}" class="${got ? 'got' : 'locked'}${cg.fresh === id ? ' fresh' : ''}${cg.showRec === id ? ' on' : ''}" aria-pressed="${cg.showRec === id}"><span class="big">${got ? R.ico : '❔'}</span><b>${d ? `${d[0]}/${+d[1]}/${+d[2]}` : L(R.tag)}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  const starStr = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'grid') {
      const lv = lvNow(), top = unlockedLevel(), st = cg.stage, dis = cg.demo ? 'disabled' : '';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">▶ ${T('開始上班！', 'Start shift!')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        ${st === 'play' ? `<div class="ctrl">
            <div class="firebox"><span class="lbl">🔥 ${T('火力', 'Fire plant')}</span>
              <button class="pm" id="fdown" type="button" aria-label="${T('火力調小', 'Fire plant down')}" ${dis}>－</button>
              <b id="fval">${cg.fireT}</b>
              <button class="pm" id="fup" type="button" aria-label="${T('火力調大', 'Fire plant up')}" ${dis}>＋</button></div>
            ${has('hydro') ? `<button class="cta hold water" id="hydro" type="button" ${dis}>💧 ${T('按住放水', 'Hold: release water')}<i class="tank"><i id="tank"></i></i></button>` : ''}
            ${has('pump') ? `<button class="cta hold pump" id="pump" type="button" ${dis}>⤴️ ${T('按住抽水', 'Hold: pump up')}</button>` : ''}
            ${has('cut') ? `<button class="cta cut" id="cut" type="button" aria-pressed="${cg.cut}" ${dis}>✂️ ${cg.cut ? T('恢復供電', 'Power back') : T('輪流停電', 'Rolling cut')}</button>` : ''}
          </div>
          <p class="keys">${T('鍵盤：↑ ↓ 調火力', 'Keyboard: ↑ ↓ fire plant')}${has('hydro') ? T('、空白鍵按住放水', ', hold Space to release water') : ''}${has('pump') ? T('、Z 按住抽水', ', hold Z to pump') : ''}${has('cut') ? T('、X 輪流停電', ', X rolling cut') : ''}</p>` : ''}
        ${st === 'win' ? `<div class="result"><div class="head"><span class="big">${LEVEL_TEXT[lv.id].ico}</span><h3>${T('撐過一天了！', 'You made it through!')}<small class="stars" aria-label="${T(`${cg.stars} 顆星`, `${cg.stars} stars`)}">${starStr(cg.stars)}</small></h3></div>
            <p>${T(`穩定度最低掉到 ${Math.round(cg.s.low)}。`, `Lowest grid health: ${Math.round(cg.s.low)}.`)}${cg.stars < 3 ? T(' 掉得越少，星星越多！', ' Lose less to earn more stars!') : T(' 完美的調度員！', ' A perfect controller!')}</p></div>
          ${cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：電的旅程 →', 'Next: power journey →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`}` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔧 ${T('改好了，再試一次', 'Fixed it, try again')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${best[i] ? `<i>${starStr(best[i])}</i>` : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startDay());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('trip'));
      $('#fup')?.addEventListener('click', () => fireUp(1));
      $('#fdown')?.addEventListener('click', () => fireUp(-1));
      $('#cut')?.addEventListener('click', toggleCut);
      bindHold($('#hydro'), (on) => { cg.held.hydro = on; if (on) { burst('lowpass', 1200, 300, 0.5, 0.2); } });
      bindHold($('#pump'), (on) => { cg.held.pump = on; if (on) tone('triangle', 200, 420, 0.4, 0.08); });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      playKey = ''; updatePlay(true);
    } else {
      const r = tj.res, st = tj.stage, mu = missionUnlocked();
      const all = tripDone.route && tripDone.far && tripDone.safe;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${tripTalk()}</p></div>
        <div class="levels" role="group" aria-label="${T('任務', 'Missions')}">${MISSIONS.map((m, i) => `<button type="button" data-ms="${i}" class="${tripDone[m.id] ? 'got' : ''}" aria-pressed="${tj.m === i}" ${i > mu || st === 'run' ? 'disabled' : ''}><span class="big">${i > mu ? '🔒' : m.ico}</span><span>${i + 1}. ${L(m.name)}</span>${tripDone[m.id] ? '<i>★</i>' : ''}</button>`).join('')}</div>
        ${tj.m === 0 ? `<div class="tray" role="group" aria-label="${T('零件', 'Parts')}">${Object.entries(PIECE_TEXT).map(([id, p]) => `<button type="button" data-piece="${id}" aria-pressed="${tj.sel === id}" class="${tj.slots.includes(id) ? 'used' : ''}" ${st === 'run' ? 'disabled' : ''}><span class="big">${p.ico}</span><b>${L(p.name)}</b><small>${L(p.hint)}</small></button>`).join('')}</div>
          <div class="row2"><button class="cta" id="send" type="button" ${st === 'run' ? 'disabled' : ''}>⚡ ${T('送電！', 'Send power!')}</button><button class="ghost" id="clear" type="button" ${st === 'run' ? 'disabled' : ''}>⟲ ${T('清空', 'Clear')}</button></div>
          ${st === 'result' && r.ok ? `<button class="cta next" id="nextm" type="button">${T('下一個任務：遠方的城市 →', 'Next mission: the far city →')}</button>` : ''}` : ''}
        ${tj.m === 1 ? `<div class="choices">${M.FAR_CHOICES.map((v) => `<button type="button" data-v="${v}" aria-pressed="${tj.farV === v}" ${st === 'run' ? 'disabled' : ''}><span class="big">${v === M.V_GEN ? '🐢' : v === 69000 ? '🚗' : '🚄'}</span>${v === M.V_GEN ? T('不升壓', 'No step-up') : ''}<b>${fmt(v)} V</b></button>`).join('')}</div>
          <div class="cmp" aria-label="${T('比一比', 'Compare')}">${M.FAR_CHOICES.map((v) => { const t = tj.tried.includes(v), a = M.farArrive(v); return `<div class="${t ? 'on' : ''}"><span>${fmt(v)} V</span><i class="bar"><i style="width:${t ? Math.round(a * 100) : 0}%"></i></i><b>${t ? `${Math.round(a * 100)}%` : '?'}</b><small>${t ? T(`電流 ×${Math.round(M.currentTimes(v))}`, `current ×${Math.round(M.currentTimes(v))}`) : ''}</small></div>`; }).join('')}<p class="small">${T('送到的電（%）和要用的電流（跟 345,000 伏特比）', 'Power that arrives (%) and current needed (compared with 345,000 V)')}</p></div>
          ${tripDone.far && st !== 'run' ? `<button class="cta next" id="nextm" type="button">${T('下一個任務：安全巡邏 →', 'Next mission: safety patrol →')}</button>` : ''}` : ''}
        ${all ? `<div class="badge"><span class="big">🏅</span><b>${T('電力小精靈導遊', 'Power sprite guide')}</b><span>${T('三個任務都完成了！', 'All three missions done!')}</span></div>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${tripDone.route ? 'done' : ''}">${T('把電平安送到工廠和你家', 'Get power safely to the factory and your home')}</li>
          <li class="${tripDone.far ? 'done' : ''}">${T('點亮 200 公里外的城市', 'Light up a city 200 km away')}</li>
          <li class="${tj.tried.length >= 3 ? 'done' : ''}">${T('三種電壓都試試看', 'Try all three voltages')}<em>${tj.tried.length} / 3</em></li>
          <li class="${tripDone.safe ? 'done' : ''}">${T('找出公園裡的 4 個高壓電危險', 'Find the 4 high-voltage dangers in the park')}<em>${tripDone.safe ? 4 : tj.found.length} / 4</em></li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-ms]').forEach((b) => { b.onclick = () => selectMission(+b.dataset.ms); });
      panel.querySelectorAll('[data-piece]').forEach((b) => { b.onclick = () => pickPiece(b.dataset.piece); });
      panel.querySelectorAll('[data-v]').forEach((b) => { b.onclick = () => send(+b.dataset.v); });
      $('#send')?.addEventListener('click', () => send());
      $('#clear')?.addEventListener('click', clearSlots);
      $('#nextm')?.addEventListener('click', () => selectMission(tj.m + 1));
      updateTrip();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  function bindHold(el, set) {
    if (!el) return;
    const on = (e) => { if (el.disabled) return; ac(); e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } set(true); el.classList.add('down'); };
    const off = () => { if (!el.classList.contains('down')) return; set(false); el.classList.remove('down'); };
    el.addEventListener('pointerdown', on);
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); e.stopPropagation(); set(true); el.classList.add('down'); } });
    el.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); off(); } });
  }
  let playKey = '';
  function updatePlay(force = false) {
    if (tab !== 'grid' || !$('#talk')) return;
    const s = cg.s, talk = gridTalk();
    const hy = !!(cg.input && cg.input.hydro && cg.stage === 'play'), pu = !!(cg.input && cg.input.pump && cg.stage === 'play');
    const key = `${talk}|${cg.fireT}|${hy}|${pu}|${cg.cut}|${cg.stage}|${Math.round(s.water * 4)}`;
    if (key === playKey && !force) return; playKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    const fv = $('#fval'); if (fv) fv.textContent = cg.fireT;
    $('#fup')?.toggleAttribute('disabled', cg.demo || cg.fireT >= s.fireMax);
    $('#fdown')?.toggleAttribute('disabled', cg.demo || cg.fireT <= 0);
    $('#hydro')?.classList.toggle('on', hy);
    $('#pump')?.classList.toggle('on', pu);
    const tank = $('#tank'); if (tank) tank.style.width = `${Math.round(s.water / 12 * 100)}%`;
    const cut = $('#cut'); if (cut) { cut.setAttribute('aria-pressed', String(cg.cut)); cut.innerHTML = `✂️ ${cg.cut ? T('恢復供電', 'Power back') : T('輪流停電', 'Rolling cut')}`; cut.classList.toggle('alert', s.tripped && !cg.cut && s.bal < -s.load * 0.05); }
    canvas?.setAttribute('aria-label', T(`電網：${clock(s.h)}，用電 ${Math.round(s.load)}、發電 ${Math.round(s.supply)}、穩定度 ${Math.round(s.health)}。`, `Power grid at ${clock(s.h)}: used ${Math.round(s.load)}, made ${Math.round(s.supply)}, grid health ${Math.round(s.health)}.`));
  }
  function updateTrip() {
    if (tab !== 'trip') return;
    canvas?.setAttribute('aria-label', T('從發電廠經過高壓電塔、變電所、電線桿到家裡的電的旅程。', 'The journey of electricity from the power plant over pylons, through the substation and pole transformer to your home.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'play') resetDay();
    if (tj.stage === 'run') { tj.stage = 'build'; tj.sprites = []; }
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    $('.stage').dataset.tab = tab;
    if (tab === 'trip' && !tj.sel && tj.m === 0 && tj.slots.every((x) => !x)) tj.sel = 'up';
    renderPanel(); placeSpots();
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
          <p class="eyebrow">🎧 EP.91 · EP.92 · ${T('電力小精靈的大冒險', 'The great adventure of the power sprites')}</p>
          <h1>${T('電力小精靈<em>大冒險</em>', 'Power sprites’ <em>big trip</em>')}</h1>
          <p class="sub">${T('按下開關燈就亮，電是從哪裡來的？當一次電網調度員，讓發電跟上全城的用電；再帶電力小精靈從發電廠一路變裝，平安回到你家。', 'Flip a switch and the light comes on, but where does the electricity come from? Be the grid controller and keep power in step with a whole city, then guide the power sprites from the plant to your home, changing costume on the way.')}</p>
          <p class="safety" role="note">⚠️ ${T('高壓電非常危險：<b>遠離高壓電塔和電線</b>，不要爬電塔、不要在電線附近放風箏；電線掉在地上不要碰，請大人通知台電。', 'High voltage is extremely dangerous: <b>stay away from pylons and power lines</b>, never climb a pylon or fly a kite near wires, and never touch a fallen line. Tell a grown-up to call the power company.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="grid" aria-selected="${tab === 'grid'}"><span class="n">1</span><span class="t">⚡ ${T('電網調度員', 'Grid controller')}<small>${T('讓發電跟上用電', 'Keep power in step')}</small></span></button>
          <button type="button" role="tab" data-tab="trip" aria-selected="${tab === 'trip'}"><span class="n">2</span><span class="t">🗼 ${T('電的旅程', 'Power journey')}<small>${T('升壓、降壓、送到家', 'Step up, step down, home')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" data-tab="${tab}" aria-label="${T('電網', 'Power grid')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="spots"></div>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('電力小精靈的三個祕密', 'Three secrets of the power sprites')}</h2>
          <div class="steps">
            <article><div class="ico">⚖️</div><h3>${T('發電要剛好等於用電', 'Made must match used')}</h3><p>${T('電很難大量存起來，所以電網每一秒都要「發多少、用多少」。不夠就停電，太多也會跳電。調度員看著預報，開關火力、水力，配合會變的太陽能和風力。', 'Electricity is hard to store in large amounts, so every second the grid must make as much as is used. Too little causes blackouts, and too much trips the system. Controllers watch forecasts and adjust fire and water plants around the changing sun and wind.')}</p></article>
            <article><div class="ico">⏫</div><h3>${T('為什麼要升到超高壓', 'Why step up to extra-high voltage')}</h3><p>${T('同樣多的電，電壓越高、電流就越小，電線越不會發熱、損失越少。所以發電廠先把電升到 345,000 伏特，坐高壓電塔的「電力高速公路」跑遠路。', 'For the same power, higher voltage means smaller current, so the wires heat up less and less energy is lost. So the plant steps the power up to 345,000 volts to ride the pylon “power highway” over long distances.')}</p></article>
            <article><div class="ico">🔽</div><h3>${T('兩次變身才進家門', 'Two changes before your door')}</h3><p>${T('到了城市，變電所把電壓降下來，大工廠可以直接用；再經過電線桿上的變壓器變成 110 或 220 伏特，才溫柔地進到你家。', 'In town, a substation lowers the voltage for big factories; then a transformer on a pole turns it into 110 or 220 volts, gentle enough for your home.')}</p></article>
          </div>
          <p class="more">${T('電力小精靈的家有很多種：燒煤和天然氣的火力、從高處衝下來的水力、轉呀轉的風力、曬太陽的太陽能，還有用地底熱水的地熱。每一種都有自己的脾氣！', 'The power sprites have many homes: fire plants burning coal and gas, water rushing down for hydropower, spinning wind turbines, sunbathing solar panels, and geothermal plants using hot water underground. Each one has its own temper!')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》兩集：EP.91 電力從哪裡來、為什麼要升壓、高壓電塔和安全提醒；EP.92 變電所和巷口變壓器的兩次變身，最後變成 110 伏特進到你家。', 'This experiment game goes with two episodes of Science Good Listen: EP.91 on where electricity comes from, why it is stepped up, pylons and staying safe; and EP.92 on the two costume changes at the substation and the pole transformer, ending as 110 volts in your home.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的光與電島聽 EP.91', 'Listen to EP.91 on Light & Electricity Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/92/">${T('聽 EP.92 變裝派對', 'Listen to EP.92, the costume party')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); playKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = () => { if (tab === 'grid' && cg.stage === 'ready') startDay(); };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：↑ ↓ 調火力、空白鍵按住放水、Z 按住抽水、X 輪流停電
  window.addEventListener('keydown', (e) => {
    if (tab !== 'grid' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (cg.stage === 'play' && !cg.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .hold')) return;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { if (!e.repeat) fireUp(1); e.preventDefault(); }
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { if (!e.repeat) fireUp(-1); e.preventDefault(); }
      else if (e.key === ' ' && has('hydro')) { cg.keys.hydro = true; e.preventDefault(); }
      else if ((e.key === 'z' || e.key === 'Z') && has('pump')) { cg.keys.pump = true; e.preventDefault(); }
      else if ((e.key === 'x' || e.key === 'X') && has('cut')) { if (!e.repeat) toggleCut(); e.preventDefault(); }
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startDay(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === ' ') cg.keys.hydro = false;
    if (e.key === 'z' || e.key === 'Z') cg.keys.pump = false;
  });
  window.addEventListener('blur', () => { cg.keys = { hydro: false, pump: false }; cg.held = { hydro: false, pump: false }; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'grid') { stepGrid(dt); drawGrid(); } else { stepTrip(dt); drawTrip(); }
      screen(); placeSpots();
    }
    requestAnimationFrame(frame);
  }
  if (cleared().length) { cg.lv = unlockedLevel(); resetDay(); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__powertrip = { cg, tj, M, startDay, retry, demo, fireUp, toggleCut, selectLevel, setTab, selectMission, pickPiece, placeAt, send, tapHazard, clearSlots, hints, play(i) { if (i !== undefined) cg.lv = i; resetDay(); cg.auto = true; startDay(); }, get records() { return records; }, get best() { return best; }, get tripDone() { return tripDone; }, get cam() { return cam; } };
})();
