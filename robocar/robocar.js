'use strict';
// 當自駕車的大腦——戴上攝影機、雷達、光達三副眼鏡看路，煞車、換車道、停讓行人（當自駕車的大腦），
// 再讓紅綠燈和車子講話，排出一路綠燈（綠波大挑戰）。規則和數字來自 robocar-model.js。
(() => {
  const C = window.CONFIG, M = window.RobocarModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'drive';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const FONT = "system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    sunny: { ico: '☀️', name: ['晴天上學', 'Sunny school run'], short: ['晴天', 'Sunny'] },
    night: { ico: '🌙', name: ['夜晚回家', 'Driving at night'], short: ['夜晚', 'Night'] },
    fog: { ico: '🌫️', name: ['大霧', 'Thick fog'], short: ['大霧', 'Fog'] },
    rain: { ico: '🌧️', name: ['雨天怪事', 'Strange things in the rain'], short: ['雨天怪事', 'Rain'] },
    exam: { ico: '🏁', name: ['綜合大考', 'The big test'], short: ['大考', 'Big test'] },
  };
  const VIEW = {
    cam: { ico: '📷', name: ['攝影機', 'Camera'], key: '1' },
    radar: { ico: '📡', name: ['雷達', 'Radar'], key: '2' },
    lidar: { ico: '🔦', name: ['光達', 'Lidar'], key: '3' },
  };
  const READY = {
    sunny: ['今天天氣很好！車子會自己往前開，你是它的 <b>AI 大腦</b>：看到紅燈、行人就<b>按住 🛑 煞車</b>，車道被擋住就用 <b>◀ ▶ 換車道</b>。晴天戴 <b>📷 攝影機</b>看得最清楚。', 'Lovely weather! The car drives itself and you are its <b>AI brain</b>: <b>hold 🛑 Brake</b> for red lights and people, and use <b>◀ ▶</b> to <b>change lanes</b> when the lane is blocked. On a sunny day the <b>📷 camera</b> sees best.'],
    night: ['天黑了。<b>📷 攝影機</b>只看得到車燈照到的地方（紅綠燈會發光，還看得到）。暗處的人和東西，要換 <b>🔦 光達</b>：它自己射出雷射，不怕黑！', 'It is dark. The <b>📷 camera</b> only sees where the headlights shine (traffic lights glow, so it still sees those). For people and things in the dark, switch to <b>🔦 lidar</b>: it sends out its own laser light, so darkness does not bother it!'],
    fog: ['起大霧了！<b>📷</b> 和 <b>🔦</b> 都看不遠。<b>📡 雷達</b>的電波不怕霧，看得到遠方的東西有多遠、多快——可是看不懂紅綠燈的顏色喔。', 'Thick fog! The <b>📷</b> and <b>🔦</b> cannot see far. <b>📡 Radar</b> waves go through fog and show how far away things are and how fast they move, but radar cannot read traffic-light colours.'],
    rain: ['下雨天，路上還有<b>怪事</b>！攝影機的 AI 會把奇怪的東西當成危險，<b>亂煞車會被後面的車撞</b>。看到「<b>？</b>」就換 <b>🔦</b> 或 <b>📡</b> 查一查是真是假。', 'Rain, and <b>strange things</b> on the road! The camera’s AI can mistake odd things for danger, and <b>braking for nothing gets you bumped from behind</b>. When you see a “<b>?</b>”, switch to <b>🔦</b> or <b>📡</b> to check whether it is real.'],
    exam: ['<b>綜合大考！</b>隧道、刺眼的太陽、大霧、下雨的晚上一次來。天氣一變就<b>換眼鏡</b>，一路平安開到學校！', '<b>The big test!</b> A tunnel, dazzling sun, thick fog and a rainy night, all in one trip. <b>Switch goggles</b> whenever the weather changes and get safely to school!'],
  };
  const FAIL = {
    crash: ['<b>砰！撞到了！</b>擋在車道上的東西，太晚才看見。', '<b>Bang! A crash!</b> The thing blocking the lane was seen too late.'],
    person: ['<b>危險！差一點撞到人！</b>人要過馬路，車子要停下來讓他。', '<b>Danger! You nearly hit someone!</b> People crossing the road come first: the car must stop.'],
    ducks: ['<b>危險！差一點撞到鴨子一家！</b>', '<b>Danger! You nearly hit the duck family!</b>'],
    red: ['<b>闖紅燈了！</b>', '<b>You ran a red light!</b>'],
    phantom: ['<b>咚！後面的車撞上來了！</b>前面明明沒有危險，車子卻突然急煞——這叫「<b>幽靈煞車</b>」。', '<b>Bump! The car behind ran into you!</b> There was no real danger ahead, but the car braked hard anyway. That is called <b>phantom braking</b>.'],
    stuck: ['<b>叭叭叭！</b>沒有理由停在路中間，後面大塞車了。', '<b>Honk honk!</b> Stopping in the road for no reason caused a huge traffic jam.'],
  };
  const FIX = {
    crash: ['改進：戴看得遠的眼鏡（大霧用 📡、晚上用 🔦），早點看見，再用 ◀ ▶ 換車道。', 'Fix: wear goggles that see far (📡 in fog, 🔦 at night), spot it early, then use ◀ ▶ to change lanes.'],
    person: ['改進：🔮 <b>預測</b>——人走向馬路，就是要過馬路！早點按住煞車，等他走過去。', 'Fix: 🔮 <b>predict</b>! Someone walking towards the road is about to cross. Brake early and wait until they are across.'],
    ducks: ['改進：雨天 📡 雷達幾乎看不到小鴨子，📷 和 🔦 看得到。早點停下來等牠們。', 'Fix: in the rain, 📡 radar barely sees little ducks, but 📷 and 🔦 can. Stop early and wait for them.'],
    red: ['改進：只有 <b>📷 攝影機</b>看得懂紅綠燈的顏色。快到路口就換 📷，黃燈、紅燈要停。', 'Fix: only the <b>📷 camera</b> can read traffic-light colours. Switch to 📷 near a junction and stop for amber and red.'],
    phantom: ['改進：攝影機說「<b>？</b>」的時候，換 <b>🔦 光達</b>看看有沒有真的形狀、用 <b>📡 雷達</b>看它是不是在動。假的就不要煞車。', 'Fix: when the camera shows a “<b>?</b>”, switch to <b>🔦 lidar</b> to see if there is a real shape, or <b>📡 radar</b> to see whether it is moving. If it is not real, do not brake.'],
    stuck: ['改進：沒有危險就放開煞車。停在紅綠燈前，要戴 <b>📷</b> 才看得到變綠燈。', 'Fix: let go of the brake when there is no danger. Waiting at a light, you need <b>📷</b> to see it turn green.'],
  };
  const DONE = {
    sunny: ['<b>平安到學校！</b>晴天的時候攝影機最厲害：看得懂紅綠燈、斑馬線和行人。拿到 📷 攝影機卡！下一關：天黑了……', '<b>Safely at school!</b> On a sunny day the camera is the star: it reads traffic lights, zebra crossings and people. You got the 📷 camera card! Next: it gets dark…'],
    night: ['<b>夜晚也沒問題！</b>光達自己射出看不見的雷射，量光「飛出去再彈回來」的時間，就知道東西有多遠——黑漆漆也不怕。拿到 🔦 光達卡！', '<b>Night driving done!</b> Lidar sends out invisible laser light and times how long it takes to fly out and bounce back, so it knows how far away things are, even in pitch darkness. You got the 🔦 lidar card!'],
    fog: ['<b>穿過大霧了！</b>雷達的電波不怕霧，還量得出前面的車子開多快。拿到 📡 雷達卡！', '<b>Through the fog!</b> Radar waves are not stopped by fog, and radar even measures how fast the car ahead is going. You got the 📡 radar card!'],
    rain: ['<b>怪事都過關了！</b>載著紅綠燈的卡車、飄來飄去的塑膠袋、追球的小朋友、過馬路的鴨子……很少見的「怪奇場景」叫做<b>長尾</b>，是自駕車最難的地方。拿到 🦆 長尾卡！', '<b>You handled the strange things!</b> A truck carrying traffic lights, a floating plastic bag, a child chasing a ball, ducks crossing… Rare, odd situations are called the <b>long tail</b>, and they are the hardest part for self-driving cars. You got the 🦆 long-tail card!'],
    exam: ['<b>大考通過！</b>你會換眼鏡、會預測、會規劃，是真正的自駕車大腦！真的自駕車會把三種感測器<b>一起用</b>（感測器融合），還會跟紅綠燈講話——到第 2 個玩法試試看！', '<b>Big test passed!</b> You switch goggles, predict and plan like a real self-driving brain! Real self-driving cars use all three sensors <b>together</b> (sensor fusion) and can even talk to traffic lights. Try that in the second game!'],
  };
  const LOOP = [['🚗', '開', 'Drive'], ['💥', '出錯', 'Oops'], ['🔍', '找原因', 'Find why'], ['🧠', '學起來', 'Learn'], ['🔁', '再開', 'Again']];
  const REC = {
    cam: { ico: '📷', name: ['攝影機', 'Camera'], how: ['過第 1 關', 'Clear level 1'], text: ['看得懂顏色、紅綠燈、斑馬線和號誌，最像人的眼睛。可是它要靠光：怕黑、怕霧，太陽直射（逆光）時會什麼都看不清。', 'It reads colours, traffic lights, zebra crossings and signs, much like a human eye. But it needs light: darkness and fog defeat it, and with the sun shining straight in (glare) it can barely see anything.'] },
    lidar: { ico: '🔦', name: ['光達', 'Lidar'], how: ['過第 2 關', 'Clear level 2'], text: ['射出看不見的雷射，量光飛出去再彈回來的時間，畫出 3D 點點圖。光跑得超快：到 30 公尺外再回來只要大約 0.0000002 秒！常用 905 或 1550 奈米的光；1550 奈米大多在眼睛前面就被吸收，照不到視網膜，所以可以用比較強的光。', 'It sends out invisible laser light and times how long it takes to fly out and bounce back, building a 3D picture out of dots. Light is incredibly fast: a trip to something 30 m away and back takes only about 0.0000002 seconds! Lidars often use 905 or 1550 nanometre light; 1550 nm is mostly absorbed in the front of the eye before reaching the retina, so stronger pulses can be used.'] },
    radar: { ico: '📡', name: ['毫米波雷達', 'mm-wave radar'], how: ['過第 3 關', 'Clear level 3'], text: ['用大約 77 GHz 的電波（一種無線電波），不怕霧和雨，量得出東西多遠、開多快。可是它看不清形狀，也看不到顏色。', 'It uses radio waves at about 77 GHz. Fog and rain hardly bother it, and it measures how far away things are and how fast they move. But it cannot see shapes clearly, and it cannot see colour at all.'] },
    tail: { ico: '🦆', name: ['長尾：怪奇場景', 'The long tail'], how: ['過第 4 關', 'Clear level 4'], text: ['天天遇到的事很好學；很少遇到的怪事（卡車載紅綠燈、鴨子過馬路、大雨大霧）種類多到數不完，最難教會 AI。這就是「最後的 10%」。', 'Everyday things are easy to learn. Rare, odd things (a truck carrying traffic lights, ducks crossing, storms and fog) come in endless variety and are the hardest to teach an AI. This is “the last 10%”.'] },
    exam: { ico: '🏁', name: ['自駕分級', 'Levels of automation'], how: ['過第 5 關', 'Clear level 5'], text: ['第 2 級：車子幫忙轉方向盤和控制速度，但人要一直盯著、隨時接手。第 3 到 5 級才是自動駕駛系統；第 5 級是任何地方、任何天氣都不用人開。', 'Level 2: the car helps steer and control speed, but the driver must watch all the time and be ready to take over. Only Levels 3 to 5 are automated driving systems, and Level 5 means no human driver is needed anywhere, in any weather.'] },
    oops: { ico: '💥', name: ['從錯誤學習', 'Learning from mistakes'], how: ['失敗一次', 'Fail once'], text: ['撞到了、被後車撞了……沒關係！工程師會把出錯的情況找出來，讓 AI 再練習，下一次就會做得更好。', 'Crashed? Bumped from behind? That is OK! Engineers collect the situations where things went wrong and let the AI practise them, so it does better next time.'] },
    wave: { ico: '🟢', name: ['綠波', 'Green wave'], how: ['玩法 2 第 1 關', 'Game 2, round 1'], text: ['一串紅綠燈互相配合，車子照設定的速度開，就會一路綠燈，像衝浪一樣。', 'When a row of traffic lights works together, cars at the planned speed get green after green, like surfing a wave.'] },
    v2x: { ico: '🚑', name: ['V2X 車聯網', 'V2X'], how: ['玩法 2 第 2 關', 'Game 2, round 2'], text: ['車子和紅綠燈用無線電講悄悄話：紅綠燈告訴車子「我還有幾秒變色」，救護車可以請紅綠燈先變綠燈。', 'Cars and traffic lights whisper to each other by radio: a light tells cars how many seconds until it changes, and an ambulance can ask lights to turn green first.'] },
  };
  const ROUND_TEXT = {
    convoy: { ico: '🚗', name: ['車隊一路綠', 'Green all the way'] },
    ambulance: { ico: '🚑', name: ['救護車 V2X', 'Ambulance V2X'] },
    auto: { ico: '🌊', name: ['自動綠波', 'Automatic wave'] },
  };
  const KIND = {
    light: ['🚦 紅綠燈', '🚦 Traffic light'], walker: ['🚶 行人', '🚶 Person'], kid: ['🧒 小朋友', '🧒 Child'], ball: ['⚽ 球', '⚽ Ball'], ducks: ['🦆 鴨子', '🦆 Ducks'],
    stalled: ['🚗 停著的車', '🚗 Stopped car'], cones: ['🚧 三角錐', '🚧 Cones'], slow: ['🚙 很慢的車', '🚙 Slow car'], traffic: ['🚗 車子', '🚗 Car'], ltruck: ['🚚 卡車', '🚚 Truck'],
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-robocar-records', []).filter((k) => REC[k]);
  let cleared = load('kidsci-robocar-levels', []).filter((i) => Number.isInteger(i) && M.LEVELS[i]);
  let best = load('kidsci-robocar-stars', {}); if (typeof best !== 'object' || !best) best = {};
  let waveDone = load('kidsci-robocar-wave', {}); if (typeof waveDone !== 'object' || !waveDone) waveDone = {};
  const dg = { lv: 0, s: M.start(0), view: 'cam', stage: 'ready', keys: { brake: false }, held: { btn: false, cv: false }, result: null, tries: 1, fails: 0, demo: false, auto: false, endT: 0, fresh: null, showRec: null, acc: 0, envNow: 'day', envSaid: null, swT: 0, rear: 0, note: '', stars: 0 };
  const wv = { r: 0, stage: 'ready', w: M.wStart(0), why: {}, tapped: {}, a: null, q: 0, pick: null, wrong: null, ok: {}, auto: false, endT: 0 };
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  const unlockedRound = () => (waveDone.ambulance ? 2 : waveDone.convoy ? 1 : 0);
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); dg.fresh = id; dg.freshAt = performance.now(); save('kidsci-robocar-records', records);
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
  // 這個實驗多的聲音：煞車吱吱、喇叭、警察哨子、眼鏡切換
  function screech(len = 0.5) { burst('bandpass', 2600, 1800, len, 0.18, 0, 8); burst('bandpass', 3400, 2400, len * 0.8, 0.1, 0.03, 10); }
  function horn(delay = 0) { tone('square', 392, 380, 0.32, 0.07, delay); tone('square', 494, 480, 0.32, 0.06, delay); }
  function whistle() { for (let i = 0; i < 3; i++) { tone('sine', 2900, 2800, 0.16, 0.08, i * 0.2); tone('sine', 2300, 2250, 0.08, 0.06, i * 0.2 + 0.1); } }
  function click(view) { const f = view === 'cam' ? 1100 : view === 'radar' ? 700 : 1500; tone('square', f, f * 1.4, 0.06, 0.05); tone('sine', f * 0.5, f * 2, 0.18, 0.05, 0.04); }

  // ---------- 畫布 ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0, flash = 0, flashCol = '255,255,255';
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小、換位置
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    fitRoad();
  }
  function screen() { const j = shake > 0 ? 7 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr, 0, 0, dpr, dpr * rnd(-j, j), dpr * rnd(-j, j)); }
  /** 畫布上的字（螢幕座標），會自動留在畫布裡面 */
  function label(text, x, y, { size = 13, color = '#ffffff', align = 'center', weight = 700, outline = 'rgba(8,20,36,.85)', bg = null } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(text).width, lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = cw - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    const px = clamp(x, lo, Math.max(lo, hi)), py = clamp(y, size / 2 + 2, ch - size / 2 - 2);
    if (bg) { const l = align === 'left' ? px : align === 'right' ? px - w : px - w / 2; ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(l - 5, py - size / 2 - 3, w + 10, size + 6, 6); ctx.fill(); }
    else { ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(text, px, py); }
    ctx.fillStyle = color; ctx.fillText(text, px, py);
    return w;
  }
  /** 飄出來的字：一樣的字合併（重新開始動畫），不一樣的字往下錯開，不會疊在一起 */
  function floatText(text, x, y, cls = '') {
    const box = $('#float'); if (!box) return;
    const same = [...box.children].find((e) => e.textContent === text);
    if (same) { same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; return; }
    const el = document.createElement('span');
    const n = box.children.length;
    el.textContent = text; if (cls) el.className = cls;
    el.style.left = `${clamp(x, 90, cw - 90)}px`; el.style.top = `${clamp(y + n * 44, 60, ch - 30)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }

  // ---------- 路的透視：d＝在車頭前面幾公尺，x＝左右（公尺，右邊是正的） ----------
  const P = { H0: 0, yCar: 0, k: 1, cx: 0, D0: 24 };
  let camX = 0;
  function fitRoad() {
    P.H0 = Math.round(ch * (narrow ? 0.27 : 0.29));
    P.yCar = (ch - 6 + 0.237 * P.H0) / 1.237;
    P.k = Math.min(cw * 0.105, (P.yCar - P.H0) * 0.3);
    P.cx = cw / 2;
  }
  const zf = (d) => P.D0 / (d + P.D0);
  const py = (d) => P.yCar - (P.yCar - P.H0) * d / (d + P.D0);
  const kk = (d) => P.k * zf(d);
  const px = (x, d) => P.cx + (x - camX) * kk(d);
  const hy = (d, h) => py(d) - h * kk(d);   // 高度 h 公尺的地方在螢幕上的 y
  function quad(pts, fill) { ctx.fillStyle = fill; ctx.beginPath(); pts.forEach(([x, d, h = 0], i) => { const X = px(x, d), Y = hy(d, h); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.closePath(); ctx.fill(); }

  // ---------- 玩法一：當自駕車的大腦 ----------
  const DT = 1 / 120;
  const lvNow = () => M.level(dg.lv);
  const hints = {};
  function resetDrive() {
    const lv = lvNow();
    Object.assign(dg, { s: M.start(dg.lv), stage: 'ready', result: null, endT: 0, demo: false, auto: false, acc: 0, envNow: lv.env, envSaid: null, rear: 0, note: '', stars: 0, crashT: 0 });
    dg.view = 'cam'; dg.keys = { brake: false }; dg.held = { btn: false, cv: false };
    parts.length = 0; stopRoar(); talkKey = ''; $('#float')?.replaceChildren();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || dg.stage === 'fly' || !M.LEVELS[i]) return;
    ac(); dg.lv = i; dg.tries = 1; dg.showRec = null; resetDrive(); pop(560, 0.1); renderPanel();
  }
  function startDrive(demo = false) {
    if (dg.stage === 'fly') return;
    ac(); if (dg.stage !== 'ready') { const v = dg.view; resetDrive(); dg.view = v; }
    dg.demo = !!demo; dg.stage = 'fly'; dg.showRec = null; dg.fresh = null;
    tone('sine', 300, 700, 0.35, 0.1); renderPanel();
    // 手機：讓畫面和按鈕同時看得到
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (dg.stage === 'fly') return; dg.tries++; resetDrive(); startDrive(); }
  function demo() { if (dg.stage === 'fly') return; resetDrive(); startDrive(true); }
  function setView(v) {
    if (!VIEW[v] || dg.view === v || dg.demo) return;
    ac(); dg.view = v; dg.swT = 0.3; click(v);
    renderViews(); talkKey = ''; updateDrive();
  }
  function changeLane(dir) {
    if (dg.stage !== 'fly' || dg.demo) return;
    const want = clamp(dg.s.lane + dir, 0, 1);
    if (want === dg.s.lane) { tone('sine', 220, 180, 0.12, 0.06); return; }
    ac(); dg.s = { ...dg.s, lane: want }; tone('triangle', 520, 760, 0.12, 0.06); tone('triangle', 520, 760, 0.12, 0.05, 0.14);
  }
  function finish(r) {
    const lv = lvNow(); dg.result = r; dg.endT = 0; stopRoar();
    dg.held = { btn: false, cv: false }; dg.keys = { brake: false }; dg.fresh = null;
    if (r === 'ok') {
      dg.stage = 'done'; dg.stars = M.stars(dg.s);
      confetti(cw / 2, P.yCar - 40); ding(); setTimeout(() => ding(), 260); setTimeout(() => tone('triangle', 660, 990, 0.3, 0.1), 520);
      floatText(T('到了！', 'Made it!'), cw / 2, ch * 0.35);
      if (!dg.demo) {
        if (!cleared.includes(dg.lv)) { cleared.push(dg.lv); save('kidsci-robocar-levels', cleared); }
        best[lv.id] = Math.max(best[lv.id] || 0, dg.stars); save('kidsci-robocar-stars', best);
        unlock(['cam', 'lidar', 'radar', 'tail', 'exam'][dg.lv]);
      }
    } else {
      dg.stage = 'fail'; dg.fails++;
      if (!dg.demo) { hints[dg.lv] = true; unlock('oops'); }
      const s = dg.s;
      if (r === 'crash') { boom(0.55); screech(0.35); smoke(cw / 2 + (s.x - camX) * kk(0), py(0) - 20); floatText(T('砰！', 'Bang!'), cw / 2, ch * 0.42, 'bad'); if (!reduce) shake = 0.5; }
      else if (r === 'person' || r === 'ducks') { screech(0.7); boom(0.25); floatText(T('危險！', 'Danger!'), cw / 2, ch * 0.4, 'bad'); if (!reduce) shake = 0.3; flash = 0.6; flashCol = '255,80,60'; }
      else if (r === 'red') { whistle(); floatText(T('闖紅燈！', 'Red light!'), cw / 2, ch * 0.4, 'bad'); flash = 0.9; flashCol = '255,40,40'; }
      else if (r === 'phantom') { screech(0.4); setTimeout(() => { boom(0.4); if (!reduce) shake = 0.45; floatText(T('咚！', 'Bump!'), cw / 2, ch - 60, 'bad'); }, 380); }
      else if (r === 'stuck') { horn(0); horn(0.4); horn(0.8); floatText(T('叭叭！', 'Honk!'), cw / 2, ch * 0.4, 'bad'); }
      // 差一點撞到人：畫面上讓車子停在人的前面一點點（不畫撞到）
      dg.s = { ...dg.s, v: 0, S: r === 'person' || r === 'ducks' ? dg.s.S - 2.2 : dg.s.S };
    }
    renderPanel();
  }
  function stepDrive(dt) {
    stepParts(dt);
    dg.swT = Math.max(0, dg.swT - dt); flash = Math.max(0, flash - dt);
    const lv = lvNow();
    if (dg.stage === 'fly') {
      let inp;
      if (dg.demo || dg.auto) { inp = M.autopilot(dg.s, lv); if (inp.view !== dg.view && !dg.lockView) { dg.view = inp.view; dg.swT = 0.3; click(inp.view); renderViews(); } }
      else inp = { brake: dg.held.btn || dg.held.cv || dg.keys.brake, lane: dg.s.lane };
      dg.acc += dt;
      const wasV = dg.s.v;
      while (dg.acc >= DT && dg.stage === 'fly') {
        dg.acc -= DT;
        dg.s = M.step(dg.s, inp, DT, lv);
        M.markSeen(dg.s, dg.view, lv);
        if (dg.s.fail) { finish(dg.s.fail); break; }
        if (dg.s.done) { finish('ok'); break; }
      }
      if (dg.stage === 'fly') {
        const env = M.envAt(lv, dg.s.S);
        if (env !== dg.envNow) { dg.envNow = env; talkKey = ''; tone('sine', 440, 330, 0.25, 0.06); }
        setRoar(0.12 + 0.22 * dg.s.v / M.CRUISE, 90 + 120 * dg.s.v / M.CRUISE);
        if (inp.brake && wasV > 6 && !dg.braking) screech(0.25);
        dg.braking = inp.brake && dg.s.v > 0.3;
        // 球滾出來的那一刻：叮一聲提醒
        for (const o of dg.s.objs) if (o.k === 'ball' && o.go && !o.beeped) { o.beeped = true; pop(1200, 0.08); }
      }
    } else if (dg.stage === 'fail' || dg.stage === 'done') {
      dg.endT += dt;
      if (dg.stage === 'done' && dg.s.v > 0) dg.s = { ...dg.s, v: Math.max(0, dg.s.v - 9 * dt), S: dg.s.S + dg.s.v * dt };
    }
    // 後照鏡裡的車：幽靈煞車的時候衝上來
    const want = dg.stage === 'fail' && dg.result === 'phantom' ? clamp(dg.endT / 0.38, 0, 1) : dg.braking && dg.stage === 'fly' ? 0.35 : 0;
    dg.rear += (want - dg.rear) * Math.min(1, dt * 8);
    camX += (dg.s.x * 0.55 - camX) * Math.min(1, dt * 6);
    updateDrive();
  }

  // ---------- 粒子：煙、彩帶、火花、雨 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'smoke') { p.vy -= 14 * dt; p.vx *= 1 - dt * 0.8; p.r += dt * 16; }
      else if (p.kind === 'confetti') { p.vy += 220 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vy += 200 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'smoke') { ctx.fillStyle = `rgba(${p.col || '200,196,205'},${0.55 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,230,120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function smoke(x, y) { for (let i = 0; i < 30; i++) { const a = rnd(-3.0, -0.1), v = rnd(20, 90); puff(x + rnd(-30, 30), y + rnd(-10, 10), Math.cos(a) * v, Math.sin(a) * v, 'smoke', rnd(8, 16), rnd(1.2, 2.4), '120,116,126'); } for (let i = 0; i < 16; i++) { const a = rnd(6.28), v = rnd(60, 160); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.6)); } }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 80; i++) { const a = rnd(-Math.PI, 0), v = rnd(120, 340); puff(x + rnd(-40, 40), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.4, 2.4), cols[i % cols.length]); }
  }

  // ---------- 畫：路、天空、隧道、路邊 ----------
  const SKY = {
    day: ['#5aa4e8', '#bfe2f7', '#e9f4ea'], night: ['#050a1c', '#101a3a', '#20284a'], fog: ['#b9c1c8', '#cfd4d8', '#dde1e3'],
    rain: ['#4f5d6e', '#7d8a98', '#9aa5ae'], nightrain: ['#060a16', '#121b2e', '#1d2638'], tunnel: ['#14100c', '#2a2016', '#3a2a18'], glare: ['#ffe9a8', '#fff6d8', '#ffffff'],
  };
  const DARK = { night: 1, nightrain: 1 };
  function sky(env) {
    const c = SKY[env] || SKY.day, g = ctx.createLinearGradient(0, 0, 0, P.H0 + 4);
    g.addColorStop(0, c[0]); g.addColorStop(0.7, c[1]); g.addColorStop(1, c[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, P.H0 + 4);
    if (DARK[env]) { for (let i = 0; i < 40; i++) { const x = (i * 97.3) % cw, y = (i * 53.7) % (P.H0 * 0.8); ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(time + i)); ctx.fillStyle = '#fff'; ctx.fillRect(x, y, 1.6, 1.6); } ctx.globalAlpha = 1; ctx.fillStyle = '#fff6cc'; ctx.beginPath(); ctx.arc(cw * 0.8, P.H0 * 0.35, 10, 0, 7); ctx.fill(); }
    if (env === 'day') { ctx.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, y, w] of [[0.15, 0.4, 50], [0.62, 0.25, 70], [0.85, 0.55, 40]]) { const cx = ((x * cw + time * 6) % (cw + 140)) - 70; ctx.beginPath(); ctx.ellipse(cx, y * P.H0, w, w * 0.28, 0, 0, 7); ctx.ellipse(cx + w * 0.5, y * P.H0 + 4, w * 0.6, w * 0.22, 0, 0, 7); ctx.fill(); } }
    if (env === 'glare') { const g2 = ctx.createRadialGradient(cw * 0.5, P.H0 * 0.9, 4, cw * 0.5, P.H0 * 0.9, cw * 0.5); g2.addColorStop(0, '#ffffff'); g2.addColorStop(0.3, '#fff3b0'); g2.addColorStop(1, 'rgba(255,230,160,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, cw, P.H0 + 4); }
    // 遠方的城市
    const far = DARK[env] ? '#141c33' : env === 'fog' ? '#c3c9cd' : env === 'rain' ? '#5e6a78' : '#7d9bb6';
    ctx.fillStyle = far;
    for (let i = 0; i < 14; i++) { const w = cw / 14, h = (18 + ((i * 37) % 30)) * (ch / 400); ctx.fillRect(i * w, P.H0 - h, w * 0.86, h + 2); }
    if (DARK[env]) { ctx.fillStyle = 'rgba(255,214,120,.6)'; for (let i = 0; i < 26; i++) ctx.fillRect((i * 61.7) % cw, P.H0 - 4 - ((i * 13) % 26) * (ch / 400), 2, 2); }
  }
  function groundCol(env) {
    if (DARK[env]) return ['#0c1424', '#1a2133', '#22293b', '#3b4256'];
    if (env === 'fog') return ['#a9b3a6', '#b6bcbe', '#8d9498', '#c9cfd2'];
    if (env === 'rain') return ['#4d6650', '#78838f', '#4a525d', '#a3acb6'];
    if (env === 'tunnel') return ['#2a2218', '#4b4538', '#3a3630', '#7a6c55'];
    return ['#6fae5e', '#c8c2b4', '#5b6270', '#d8d3c6'];   // 草地、人行道、馬路、路緣
  }
  function road(env, S) {
    const [grass, walk, asphalt, curb] = groundCol(env);
    ctx.fillStyle = grass; ctx.fillRect(0, P.H0, cw, ch - P.H0);
    const far = 220, near = -20;
    quad([[-7.5, near], [-3.5, near], [-3.5, far], [-7.5, far]], walk);
    quad([[3.5, near], [7.5, near], [7.5, far], [3.5, far]], walk);
    quad([[-3.5, near], [3.5, near], [3.5, far], [-3.5, far]], asphalt);
    if (env === 'rain' || env === 'nightrain') { ctx.fillStyle = 'rgba(160,190,220,.10)'; for (let i = 0; i < 9; i++) { const w = Math.floor(S / 13) * 13 + i * 13 - S + 6; if (w < -4 || w > 120) continue; ctx.beginPath(); ctx.ellipse(px(((i * 37) % 5) - 2.5, w), py(w), 1.6 * kk(w), 0.3 * kk(w), 0, 0, 7); ctx.fill(); } }
    for (const x of [-3.5, 3.5]) quad([[x - 0.12, near], [x + 0.12, near], [x + 0.12, far], [x - 0.12, far]], curb);
    // 中間的虛線
    const lineCol = DARK[env] ? '#e8e2c8' : '#f4efe0';
    for (let n = -1; n < 26; n++) { const w = Math.floor(S / 9) * 9 + n * 9 - S; if (w + 3 < -6 || w > far) continue; quad([[-0.09, w], [0.09, w], [0.09, w + 3], [-0.09, w + 3]], lineCol); }
  }
  function crosswalk(d, col = '#f2eee2') { if (d < -10 || d > 130) return; for (let x = -3.2; x < 3.3; x += 0.9) quad([[x, d], [x + 0.5, d], [x + 0.5, d + 3], [x, d + 3]], col); }
  // 路邊的樹、路燈、房子：照世界的位置固定，車子往前開就會往後退
  function decorList(S, lv, env) {
    const out = [];
    for (let n = 0; n < 12; n++) {
      const w = Math.floor(S / 16) * 16 + n * 16, d = w - S;
      if (d < -6 || d > 150) continue;
      // 隧道裡面和隧道後面的路邊不畫（會穿過隧道的牆）
      if ((lv.zones || []).some((z) => z.env === 'tunnel' && z.s1 > S && w + 8 > z.s0)) continue;
      const side = n % 2 ? 1 : -1, seed = Math.floor(w / 16);
      out.push({ d, kind: (seed % 3 === 0) ? 'lamp' : 'tree', x: side * (seed % 3 === 0 ? 4.1 : 6.2), seed });
      out.push({ d: d + 6, kind: 'house', x: -side * 10.5, seed });
    }
    return out;
  }
  function drawDecor(o, env) {
    const d = o.d, k = kk(d), X = px(o.x, d), Y = py(d), dark = DARK[env];
    if (o.kind === 'tree') {
      ctx.fillStyle = dark ? '#2a2016' : '#6b4a2e'; ctx.fillRect(X - 0.15 * k, Y - 2.2 * k, 0.3 * k, 2.2 * k);
      ctx.fillStyle = dark ? '#13291c' : env === 'fog' ? '#8fa596' : '#3f8f4a'; ctx.beginPath(); ctx.arc(X, Y - 2.8 * k, 1.3 * k, 0, 7); ctx.fill();
      ctx.fillStyle = dark ? '#18321f' : env === 'fog' ? '#9cb0a2' : '#58a85f'; ctx.beginPath(); ctx.arc(X - 0.4 * k, Y - 3.1 * k, 0.8 * k, 0, 7); ctx.fill();
    } else if (o.kind === 'lamp') {
      ctx.fillStyle = '#5b6372'; ctx.fillRect(X - 0.07 * k, Y - 5 * k, 0.14 * k, 5 * k);
      const dir = o.x > 0 ? -1 : 1; ctx.fillRect(X, Y - 5 * k, dir * 1.2 * k, 0.12 * k);
      ctx.fillStyle = dark ? '#fff1b8' : '#e7e2cf'; ctx.beginPath(); ctx.ellipse(X + dir * 1.2 * k, Y - 4.9 * k, 0.3 * k, 0.12 * k, 0, 0, 7); ctx.fill();
      if (dark) { const g = ctx.createRadialGradient(X + dir * 1.2 * k, Y - 4.8 * k, 1, X + dir * 1.2 * k, Y - 4.8 * k, 1.6 * k); g.addColorStop(0, 'rgba(255,230,150,.55)'); g.addColorStop(1, 'rgba(255,230,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X + dir * 1.2 * k, Y - 4.8 * k, 1.6 * k, 0, 7); ctx.fill(); }
    } else {
      const cols = dark ? ['#1d2438', '#232a40', '#1a2030'] : env === 'fog' ? ['#c4c9cc', '#bcc2c6', '#c9cdd0'] : ['#e7c7a2', '#a9c6df', '#f0d6d0'];
      const h = 6 + (o.seed * 7) % 9, w = 7;
      ctx.fillStyle = cols[o.seed % 3]; ctx.fillRect(X - w / 2 * k, Y - h * k, w * k, h * k);
      ctx.fillStyle = dark ? 'rgba(255,214,120,.75)' : 'rgba(60,80,110,.35)';
      for (let r = 1; r < h - 1; r += 2) for (let c = -2; c <= 2; c += 2) if (!dark || (o.seed + r + c) % 3) ctx.fillRect(X + (c - 0.4) * k, Y - (r + 1.2) * k, 0.8 * k, 0.9 * k);
    }
  }
  function drawTunnel(lv, S) {
    for (const z of lv.zones || []) {
      if (z.env !== 'tunnel') continue;
      const d0 = z.s0 - S, d1 = z.s1 - S;
      if (d1 < -10 || d0 > 160) continue;
      const a = Math.max(-12, d0), b = Math.min(200, d1);
      quad([[-4.2, a, 0], [-4.2, b, 0], [-4.2, b, 5.4], [-4.2, a, 5.4]], '#8a6a3c');
      quad([[4.2, a, 0], [4.2, b, 0], [4.2, b, 5.4], [4.2, a, 5.4]], '#7a5c34');
      quad([[-4.2, a, 5.4], [4.2, a, 5.4], [4.2, b, 5.4], [-4.2, b, 5.4]], '#3b2c1c');
      // 天花板的燈
      for (let n = 0; n < 30; n++) { const w = Math.floor(S / 8) * 8 + n * 8 - S; if (w < a || w > b) continue; ctx.fillStyle = '#ffd88a'; const X = px(0, w), Y = hy(w, 5.35); ctx.fillRect(X - 0.6 * kk(w), Y, 1.2 * kk(w), Math.max(1, 0.15 * kk(w))); }
      if (d0 > 0) { // 隧道口
        ctx.fillStyle = '#5b4a36'; const X0 = px(-6, d0), X1 = px(6, d0), Y0 = hy(d0, 7.5), Y1 = py(d0);
        ctx.fillRect(X0, Y0, X1 - X0, hy(d0, 5.4) - Y0); ctx.fillRect(X0, Y0, px(-4.2, d0) - X0, Y1 - Y0); ctx.fillRect(px(4.2, d0), Y0, X1 - px(4.2, d0), Y1 - Y0);
        label(T('隧道', 'Tunnel'), px(0, d0), Y0 + (hy(d0, 5.4) - Y0) / 2, { size: Math.max(9, Math.min(14, kk(d0) * 1.2)), color: '#ffe9b8' });
      }
    }
  }

  // ---------- 畫：路上的東西（攝影機看到的樣子） ----------
  function carRear(X, Y, k, body, { lit = false, brake = false, hazard = false, dark = false, w = 1.8, h = 1.35 } = {}) {
    const W = w * k, H = h * k;
    ctx.fillStyle = '#16181d'; ctx.fillRect(X - W * 0.46, Y - H * 0.12, W * 0.2, H * 0.14); ctx.fillRect(X + W * 0.26, Y - H * 0.12, W * 0.2, H * 0.14);
    ctx.fillStyle = body; ctx.beginPath(); ctx.roundRect(X - W / 2, Y - H * 0.7, W, H * 0.62, H * 0.1); ctx.fill();
    ctx.beginPath(); ctx.roundRect(X - W * 0.38, Y - H, W * 0.76, H * 0.36, H * 0.12); ctx.fill();
    ctx.fillStyle = dark ? '#0c1220' : '#2b3a52'; ctx.beginPath(); ctx.roundRect(X - W * 0.32, Y - H * 0.95, W * 0.64, H * 0.26, H * 0.08); ctx.fill();
    ctx.fillStyle = '#e8e4d8'; ctx.fillRect(X - W * 0.14, Y - H * 0.3, W * 0.28, H * 0.1);
    const blink = hazard && Math.sin(time * 9) > 0;
    const tl = brake ? '#ff3b30' : hazard ? (blink ? '#ffb020' : '#6b3b16') : lit ? '#d8302a' : '#7a2a26';
    ctx.fillStyle = tl; ctx.fillRect(X - W * 0.48, Y - H * 0.58, W * 0.16, H * 0.12); ctx.fillRect(X + W * 0.32, Y - H * 0.58, W * 0.16, H * 0.12);
    if (brake || blink || (lit && DARK[dg.envNow])) { const g = ctx.createRadialGradient(X, Y - H * 0.52, 1, X, Y - H * 0.52, W * 0.8); g.addColorStop(0, brake ? 'rgba(255,60,40,.35)' : blink ? 'rgba(255,170,40,.35)' : 'rgba(255,60,40,.2)'); g.addColorStop(1, 'rgba(255,60,40,0)'); ctx.fillStyle = g; ctx.fillRect(X - W, Y - H * 1.3, W * 2, H * 1.6); }
  }
  function truckRear(X, Y, k, body, lights = false) {
    const W = 2.4 * k;
    ctx.fillStyle = '#16181d'; ctx.fillRect(X - W * 0.45, Y - 0.35 * k, W * 0.22, 0.38 * k); ctx.fillRect(X + W * 0.23, Y - 0.35 * k, W * 0.22, 0.38 * k);
    if (lights) { // 平板卡車，上面載著三座紅綠燈
      ctx.fillStyle = '#5c6470'; ctx.fillRect(X - W / 2, Y - 1.2 * k, W, 0.5 * k);
      ctx.fillStyle = '#b8bec8'; ctx.fillRect(X - W * 0.32, Y - 3.3 * k, W * 0.64, 1.1 * k); // 駕駛座的背面
      for (const dx of [-0.75, 0, 0.75]) { const x = X + dx * k; ctx.fillStyle = '#2b2f36'; ctx.fillRect(x - 0.22 * k, Y - 2.7 * k, 0.44 * k, 1.4 * k); for (let j = 0; j < 3; j++) { ctx.fillStyle = j === 0 ? '#ff4136' : j === 1 ? '#5a4a1a' : '#1e4a2a'; ctx.beginPath(); ctx.arc(x, Y - (2.5 - j * 0.45) * k, 0.15 * k, 0, 7); ctx.fill(); } }
      const g = ctx.createRadialGradient(X, Y - 2.5 * k, 1, X, Y - 2.5 * k, 1.5 * k); g.addColorStop(0, 'rgba(255,60,40,.4)'); g.addColorStop(1, 'rgba(255,60,40,0)'); ctx.fillStyle = g; ctx.fillRect(X - 1.6 * k, Y - 4 * k, 3.2 * k, 3 * k);
    } else { ctx.fillStyle = body; ctx.fillRect(X - W / 2, Y - 3.2 * k, W, 2.8 * k); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = Math.max(1, 0.05 * k); ctx.beginPath(); ctx.moveTo(X, Y - 3.1 * k); ctx.lineTo(X, Y - 0.5 * k); ctx.stroke(); }
    ctx.fillStyle = '#c8302a'; ctx.fillRect(X - W * 0.48, Y - 0.6 * k, W * 0.12, 0.18 * k); ctx.fillRect(X + W * 0.36, Y - 0.6 * k, W * 0.12, 0.18 * k);
  }
  function person(X, Y, k, { kid = false, dark = false, phase = 0, startle = 0 } = {}) {
    const s = kid ? 0.7 : 1, sw = Math.sin(phase) * 0.22, jump = startle * 0.3;
    const skin = '#f2c39a', shirt = dark ? '#262a36' : kid ? '#ff7a59' : '#3f86d6', pants = dark ? '#1c1f28' : '#33415c';
    Y -= jump * k;
    ctx.strokeStyle = pants; ctx.lineWidth = Math.max(1.5, 0.16 * k * s); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(X, Y - 0.85 * k * s); ctx.lineTo(X - sw * k, Y); ctx.moveTo(X, Y - 0.85 * k * s); ctx.lineTo(X + sw * k, Y); ctx.stroke();
    ctx.fillStyle = shirt; ctx.beginPath(); ctx.roundRect(X - 0.22 * k * s, Y - 1.45 * k * s, 0.44 * k * s, 0.65 * k * s, 0.1 * k * s); ctx.fill();
    ctx.strokeStyle = shirt; ctx.beginPath(); ctx.moveTo(X - 0.2 * k * s, Y - 1.35 * k * s); ctx.lineTo(X - (0.32 + (startle ? 0.2 : 0)) * k * s, Y - (startle ? 1.75 : 0.95) * k * s); ctx.moveTo(X + 0.2 * k * s, Y - 1.35 * k * s); ctx.lineTo(X + (0.32 + (startle ? 0.2 : 0)) * k * s, Y - (startle ? 1.75 : 0.95) * k * s); ctx.stroke();
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(X, Y - 1.62 * k * s, 0.16 * k * s, 0, 7); ctx.fill();
    ctx.fillStyle = kid ? '#ffd34d' : '#3a2a1e'; ctx.beginPath(); ctx.arc(X, Y - 1.68 * k * s, 0.16 * k * s, Math.PI, 0); ctx.fill();
    if (startle) label('!!', X, Y - 2.1 * k * s, { size: Math.max(12, 0.5 * k), color: '#ffdf5a' });
  }
  function duck(X, Y, k, big, phase) {
    const s = big ? 1 : 0.6, b = Math.abs(Math.sin(phase)) * 0.04 * k;
    ctx.fillStyle = big ? '#f5f1e6' : '#ffd84a'; ctx.beginPath(); ctx.ellipse(X, Y - 0.2 * k * s - b, 0.26 * k * s, 0.17 * k * s, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(X + 0.16 * k * s, Y - 0.42 * k * s - b, 0.11 * k * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff9a2e'; ctx.beginPath(); ctx.moveTo(X + 0.25 * k * s, Y - 0.44 * k * s - b); ctx.lineTo(X + 0.36 * k * s, Y - 0.41 * k * s - b); ctx.lineTo(X + 0.25 * k * s, Y - 0.38 * k * s - b); ctx.fill();
  }
  function cone(X, Y, k) {
    ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.moveTo(X - 0.22 * k, Y); ctx.lineTo(X, Y - 0.75 * k); ctx.lineTo(X + 0.22 * k, Y); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(X - 0.12 * k, Y - 0.42 * k, 0.24 * k, 0.1 * k);
    ctx.fillStyle = '#3a3f47'; ctx.fillRect(X - 0.3 * k, Y - 0.06 * k, 0.6 * k, 0.06 * k);
  }
  function trafficLight(o, d, env, colour = true) {
    const k = kk(d), X = px(4.3, d), Y = py(d), headX = px(1.4, d), headY = hy(d, 5.3);
    ctx.fillStyle = '#4a515c'; ctx.fillRect(X - 0.1 * k, hy(d, 5.6), 0.2 * k, 5.6 * k);
    ctx.fillRect(headX, hy(d, 5.65), X - headX, 0.16 * k);
    ctx.fillStyle = '#20242b'; ctx.beginPath(); ctx.roundRect(headX - 0.3 * k, headY - 0.2 * k, 0.6 * k, 1.5 * k, 0.12 * k); ctx.fill();
    const cols = { r: '#ff3b30', y: '#ffc21a', g: '#36e07a' };
    ['r', 'y', 'g'].forEach((c, j) => {
      const on = colour && o.st === c;
      ctx.fillStyle = !colour ? '#3a3f47' : on ? cols[c] : c === 'r' ? '#4a1c1a' : c === 'y' ? '#4a3d12' : '#173a24';
      ctx.beginPath(); ctx.arc(headX, headY + (0.22 + j * 0.45) * k, 0.17 * k, 0, 7); ctx.fill();
      if (on) { const g = ctx.createRadialGradient(headX, headY + (0.22 + j * 0.45) * k, 1, headX, headY + (0.22 + j * 0.45) * k, 0.9 * k); g.addColorStop(0, cols[c] + 'aa'); g.addColorStop(1, cols[c] + '00'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(headX, headY + (0.22 + j * 0.45) * k, 0.9 * k, 0, 7); ctx.fill(); }
    });
    // 停止線
    quad([[-3.4, d - 1.4], [3.4, d - 1.4], [3.4, d - 1.1], [-3.4, d - 1.1]], DARK[env] ? '#d9d4c0' : '#fbf7ea');
  }
  /** 一個東西在世界裡的位置和大小（畫框框、點點用）：回傳 {X, Y, W, H}（螢幕） */
  function objBox(o, d) {
    const k = kk(d);
    if (o.k === 'light') { const X = px(1.4, d), Y = hy(d, 5.3); return { X, Y: Y - 0.3 * k, W: 0.9 * k, H: 1.9 * k, cx: X }; }
    let w = 0.6, h = 1.75;
    if (o.k === 'kid') { w = 0.5; h = 1.25; } else if (o.k === 'ball') { w = 0.4; h = 0.4; } else if (o.k === 'ducks') { w = 1.9; h = 0.55; }
    else if (o.k === 'cones') { w = 2.2; h = 0.8; } else if (o.k === 'bag') { w = 0.6; h = 0.6; } else if (o.k === 'shadow') { w = 2.8; h = 0.3; }
    else if (o.k === 'ltruck' || (o.k === 'stalled' && o.truck)) { w = 2.4; h = 3.3; } else if (M.BOX[o.k]) { w = 1.8; h = 1.4; }
    const X = px(o.x, d), lift = o.k === 'bag' ? (0.6 + 0.25 * Math.sin(time * 3 + o.id)) * k : 0, Y = py(d) - lift;
    return { X: X - w / 2 * k, Y: Y - h * k, W: w * k, H: h * k, cx: X, base: Y };
  }
  function drawObjCam(o, d, env) {
    const k = kk(d), X = px(o.x, d), Y = py(d), dark = DARK[env];
    switch (o.k) {
      case 'light': trafficLight(o, d, env, true); break;
      case 'walker': case 'kid': person(X, Y, k, { kid: o.k === 'kid', dark: o.dark, phase: o.go && !o.done ? time * 7 : 0, startle: dg.stage === 'fail' && dg.s.hit === o.id ? 1 : 0 }); break;
      case 'ducks': for (let j = 0; j < 4; j++) duck(X + (j - 1.5) * 0.48 * k * Math.sign(-o.side), Y, k, j === 0, time * 8 + j); break;
      case 'ball': { const r = 0.18 * k, bx = X, by = Y - r; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill(); ctx.fillStyle = '#e23b3b'; ctx.beginPath(); ctx.arc(bx, by, r, time * 12, time * 12 + 2); ctx.lineTo(bx, by); ctx.fill(); break; }
      case 'cones': for (const dx of [-0.7, 0, 0.7]) cone(px(o.x + dx, d), Y, k); break;
      case 'stalled': if (o.truck) truckRear(X, Y, k, '#c9ced6'); else carRear(X, Y, k, dark ? '#2e3a52' : '#4f7fd0', { hazard: !!o.lit, dark }); break;
      case 'slow': carRear(X, Y, k, '#f1c24a', { lit: true, brake: false }); break;
      case 'traffic': carRear(X, Y, k, '#7bc96f', { lit: true }); break;
      case 'ltruck': truckRear(X, Y, k, '#c9ced6', true); break;
      case 'shadow': { ctx.fillStyle = 'rgba(20,28,24,.55)'; ctx.beginPath(); ctx.ellipse(X, Y, 1.6 * k, 0.5 * k * zf(d) + 2, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(X - 0.9 * k, Y - 1, 1.0 * k, 0.4 * k * zf(d) + 1, 0, 0, 7); ctx.fill(); break; }
      case 'bag': { const b = objBox(o, d); ctx.fillStyle = 'rgba(245,245,240,.92)'; ctx.beginPath(); ctx.moveTo(b.cx - 0.25 * k, b.base - 0.15 * k); ctx.quadraticCurveTo(b.cx - 0.35 * k, b.base - 0.55 * k, b.cx - 0.1 * k, b.base - 0.6 * k); ctx.lineTo(b.cx + 0.12 * k, b.base - 0.62 * k); ctx.quadraticCurveTo(b.cx + 0.35 * k, b.base - 0.5 * k, b.cx + 0.25 * k, b.base - 0.12 * k); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(150,150,150,.6)'; ctx.lineWidth = 1; ctx.stroke(); break; }
    }
  }
  // 影子要有一棵樹，才知道它是從哪裡來的
  function shadowTree(o, d) { drawDecor({ d: d + 1, kind: 'tree', x: 5.6, seed: 1 }, dg.envNow); }

  // ---------- 三副眼鏡 ----------
  function visList(view, env) {
    const out = [];
    for (const o of dg.s.objs) {
      const d = o.p - dg.s.S, v = M.vis(view, o, d, env);
      if (v) out.push({ o, d, v });
    }
    return out;
  }
  /** 預測：會走的東西畫出它接下來要走的路 */
  function predict(o, d, col) {
    if (!(M.CROSS[o.k] || o.k === 'ball') || !o.go || o.done || d < 0) return;
    const dir = -Math.sign(o.side), y = py(d) - 0.15 * kk(d);
    ctx.setLineDash([6, 5]); ctx.strokeStyle = col; ctx.lineWidth = 2.2;
    const x0 = px(o.x, d), x1 = px(o.x + dir * 3.2, d);
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x1 + dir * 8, y); ctx.lineTo(x1 - dir * 2, y - 6); ctx.lineTo(x1 - dir * 2, y + 6); ctx.fill();
  }
  function ghostKid(env) {
    const b = dg.s.objs.find((o) => o.k === 'ball' && o.go); if (!b) return;
    const kidO = dg.s.objs.find((o) => o.k === 'kid' && o.s === b.s); if (!kidO || !kidO.hidden) return;
    const d = kidO.p - dg.s.S; if (d < 2) return;
    ctx.globalAlpha = 0.35 + 0.25 * Math.sin(time * 6); person(px(kidO.x, d), py(d), kk(d), { kid: true }); ctx.globalAlpha = 1;
    label(T('🔮 可能有小朋友？', '🔮 A child, maybe?'), px(kidO.x, d), hy(d, 1.8) - 8, { size: narrow ? 11 : 12.5, color: '#ffd9a8' });
  }
  function aiBox(o, d, text, col, warn = false) {
    const b = objBox(o, d), c = Math.max(5, Math.min(b.W, b.H) * 0.3);
    ctx.strokeStyle = col; ctx.lineWidth = warn ? 2.6 : 2;
    const x0 = b.X - 3, y0 = b.Y - 3, x1 = b.X + b.W + 3, y1 = b.Y + b.H + 3;
    ctx.beginPath();
    ctx.moveTo(x0, y0 + c); ctx.lineTo(x0, y0); ctx.lineTo(x0 + c, y0); ctx.moveTo(x1 - c, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + c);
    ctx.moveTo(x1, y1 - c); ctx.lineTo(x1, y1); ctx.lineTo(x1 - c, y1); ctx.moveTo(x0 + c, y1); ctx.lineTo(x0, y1); ctx.lineTo(x0, y1 - c); ctx.stroke();
    if ((d < 70 || warn) && d > 1) label(text, b.cx, y0 - 9, { size: narrow ? 10.5 : 12, color: '#0b1220', bg: col });
  }
  function lightWord(o) { return o.st === 'r' ? T('🔴 紅燈', '🔴 Red') : o.st === 'y' ? T('🟡 黃燈', '🟡 Amber') : T('🟢 綠燈', '🟢 Green'); }
  function drawCamView(lv, env) {
    const S = dg.s.S;
    sky(env); road(env, S);
    for (const o of dg.s.objs) if (o.k === 'light' || o.k === 'walker') { const d = o.p - S; if (o.k === 'walker' || !lv.objs.some((q) => q.k === 'walker' && Math.abs(q.s - o.s) < 6)) crosswalk(d + (o.k === 'light' ? 0.2 : -1.5), DARK[env] ? '#bdb7a2' : '#f2eee2'); }
    drawTunnel(lv, S);
    finishLine(lv, S, env);
    const E = M.ENV[env];
    const items = decorList(S, lv, env).map((q) => ({ d: q.d, decor: q }));
    for (const o of dg.s.objs) { const d = o.p - S; if (d < -8 || d > M.RANGE + 10 || o.done || o.hidden) continue; items.push({ d, o }); if (o.k === 'shadow') items.push({ d: d + 1, tree: o }); }
    items.sort((a, b) => b.d - a.d);
    for (const it of items) {
      const vis = it.o ? M.vis('cam', it.o, it.d, env) : null;
      const range = it.o && (M.LIT[it.o.k] || it.o.lit) ? E.camLit : E.cam;
      const a = it.d <= range ? clamp((range - it.d) / Math.max(4, range * 0.25), 0, 1) : 0;
      ctx.globalAlpha = it.decor ? clamp((E.cam * 1.4 - it.d) / 20, DARK[env] ? 0.5 : 0, 1) : it.tree ? 1 : vis ? Math.max(0.15, a) : 0;
      if (ctx.globalAlpha > 0.01) { if (it.decor) drawDecor(it.decor, env); else if (it.tree) shadowTree(it.tree, it.d); else drawObjCam(it.o, it.d, env); }
      ctx.globalAlpha = 1;
    }
    weatherCam(env);
    ourCar('cam');
    // 攝影機的 AI 框框
    for (const { o, d } of visList('cam', env)) {
      if (o.k === 'shadow' || o.k === 'bag') aiBox(o, d, T('⚠️ 障礙物？', '⚠️ Obstacle?'), Math.sin(time * 8) > 0 ? '#ffb347' : '#ff7a3d', true);
      else if (o.k === 'ltruck') aiBox(o, d, T('🔴 紅燈？', '🔴 Red light?'), Math.sin(time * 8) > 0 ? '#ffb347' : '#ff7a3d', true);
      else if (o.k === 'light') aiBox(o, d, lightWord(o), o.st === 'g' ? '#7dffa6' : o.st === 'y' ? '#ffd34d' : '#ff7a62');
      else aiBox(o, d, L(KIND[o.k]), M.CROSS[o.k] || o.k === 'ball' ? '#ffd34d' : '#94dfe1');
      predict(o, d, '#ffd34d');
    }
    if (visList('cam', env).some((q) => q.o.k === 'ball')) ghostKid(env);
  }
  function weatherCam(env) {
    if (DARK[env]) {
      // 只有車燈照到的地方亮：用一塊有洞的黑布蓋住
      const x = dg.s.x, a = [[x - 1.1, 0], [x + 1.1, 0], [x + 3.4, 26], [x - 3.4, 26]];
      ctx.fillStyle = 'rgba(2,6,18,.62)'; ctx.beginPath(); ctx.rect(0, 0, cw, ch);
      a.forEach(([X, d], i) => { const sx = px(X, d), sy = py(d); i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); }); ctx.closePath(); ctx.fill('evenodd');
      const g = ctx.createLinearGradient(0, py(0), 0, py(26)); g.addColorStop(0, 'rgba(255,244,200,.16)'); g.addColorStop(1, 'rgba(255,244,200,0)');
      ctx.fillStyle = g; ctx.beginPath(); a.forEach(([X, d], i) => { const sx = px(X, d), sy = py(d); i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy); }); ctx.fill();
      // 會發光的東西在黑暗裡還是看得到：紅綠燈、車燈
      for (const o of dg.s.objs) { const d = o.p - dg.s.S; if (o.done || d < 0 || d > 100) continue; if (o.k === 'light') { const k = kk(d), hx = px(1.4, d), hy0 = hy(d, 5.3); const j = o.st === 'r' ? 0 : o.st === 'y' ? 1 : 2; ctx.fillStyle = ['#ff3b30', '#ffc21a', '#36e07a'][j]; ctx.beginPath(); ctx.arc(hx, hy0 + (0.22 + j * 0.45) * k, Math.max(2, 0.2 * k), 0, 7); ctx.fill(); } else if (M.LIT[o.k] || o.lit) { const k = kk(d), X = px(o.x, d), Y = py(d); ctx.fillStyle = o.k === 'ltruck' ? '#ff4136' : '#ff3b30'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(X + s * 0.7 * k, Y - (o.k === 'ltruck' ? 2.5 : 0.75) * k, Math.max(1.5, 0.12 * k), 0, 7); ctx.fill(); } } }
    }
    if (env === 'fog') {
      const g = ctx.createLinearGradient(0, P.H0 - 30, 0, ch); g.addColorStop(0, 'rgba(222,226,228,1)'); g.addColorStop((py(20) - P.H0 + 30) / (ch - P.H0 + 30), 'rgba(222,226,228,.94)'); g.addColorStop(1, 'rgba(222,226,228,.28)');
      ctx.fillStyle = g; ctx.fillRect(0, P.H0 - 30, cw, ch);
    }
    if (env === 'rain' || env === 'nightrain') {
      ctx.strokeStyle = env === 'rain' ? 'rgba(220,235,255,.45)' : 'rgba(180,200,230,.35)'; ctx.lineWidth = 1.2; ctx.beginPath();
      for (let i = 0; i < 70; i++) { const x = (i * 53.3 + time * 90) % cw, y = (i * 37.1 + time * 620) % ch; ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 13); } ctx.stroke();
      ctx.fillStyle = 'rgba(200,220,255,.12)'; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.arc((i * 97) % cw, (i * 61) % ch, 6 + (i % 3) * 4, 0, 7); ctx.fill(); } // 鏡頭上的水珠
      if (env === 'rain') { ctx.fillStyle = 'rgba(120,140,160,.18)'; ctx.fillRect(0, 0, cw, ch); }
    }
    if (env === 'glare') {
      const g = ctx.createRadialGradient(cw / 2, P.H0, 10, cw / 2, P.H0, Math.max(cw, ch) * 0.95);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,250,225,.97)'); g.addColorStop(1, 'rgba(255,240,200,.9)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
      for (const [f, r, c] of [[0.3, 22, 'rgba(255,200,120,.35)'], [0.55, 12, 'rgba(160,220,255,.35)'], [0.8, 30, 'rgba(255,170,200,.25)']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(mix(cw / 2, cw * 0.2, f), mix(P.H0, ch * 0.85, f), r, 0, 7); ctx.fill(); }
      label(T('☀️ 好刺眼！', '☀️ Dazzled!'), cw / 2, ch * 0.45, { size: narrow ? 17 : 22, color: '#a35a00', outline: 'rgba(255,255,255,.9)' });
    }
    if (env === 'tunnel') { ctx.fillStyle = 'rgba(255,180,90,.06)'; ctx.fillRect(0, 0, cw, ch); }
  }
  function finishLine(lv, S, env) {
    const d = lv.len - S; if (d < -4 || d > 110) return;
    const k = kk(d), x0 = px(-4.3, d), x1 = px(4.3, d), y = hy(d, 5);
    ctx.fillStyle = '#5b6372'; ctx.fillRect(x0 - 0.15 * k, y, 0.3 * k, py(d) - y); ctx.fillRect(x1 - 0.15 * k, y, 0.3 * k, py(d) - y);
    const sq = (x1 - x0) / 16;
    for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { ctx.fillStyle = (i + j) % 2 ? '#111' : '#fff'; ctx.fillRect(x0 + i * sq, y - 0.6 * k + j * 0.3 * k, sq, 0.3 * k); }
    label(lv.id === 'night' ? T('🏠 到家', '🏠 Home') : T('🏫 學校', '🏫 School'), (x0 + x1) / 2, y - 0.6 * k - 10, { size: Math.max(10, Math.min(16, k * 0.9)), color: '#fff3d6' });
  }
  function ourCar(view) {
    const d = -M.CAR_LEN, k = kk(d), X = px(dg.s.x, d), Y = py(d);
    const brake = dg.braking || dg.stage === 'fail';
    if (view === 'cam') { carRear(X, Y, k, '#e8483b', { brake, lit: true }); ctx.fillStyle = '#20242b'; ctx.beginPath(); ctx.roundRect(X - 0.22 * k, Y - 1.48 * k, 0.44 * k, 0.16 * k, 0.05 * k); ctx.fill(); ctx.fillStyle = '#94dfe1'; ctx.beginPath(); ctx.arc(X, Y - 1.45 * k, 0.07 * k, 0, 7); ctx.fill(); }
    else {
      const col = view === 'radar' ? '#7dffb0' : '#94dfe1', W = 1.8 * k, H = 1.35 * k;
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.roundRect(X - W / 2, Y - H * 0.7, W, H * 0.62, H * 0.1); ctx.roundRect(X - W * 0.38, Y - H, W * 0.76, H * 0.36, H * 0.12); ctx.stroke(); ctx.globalAlpha = 1;
      if (brake) { ctx.fillStyle = '#ff3b30'; ctx.fillRect(X - W * 0.48, Y - H * 0.58, W * 0.16, H * 0.12); ctx.fillRect(X + W * 0.32, Y - H * 0.58, W * 0.16, H * 0.12); }
    }
    // 感測器裝在車上的位置：鏡頭（擋風玻璃上面）、雷達（保險桿）、光達（車頂）
    const pulse = 0.5 + 0.5 * Math.sin(time * 6);
    if (view === 'lidar') { ctx.fillStyle = `rgba(148,223,225,${0.5 + 0.5 * pulse})`; ctx.beginPath(); ctx.arc(X, Y - 1.45 * k, 0.1 * k, 0, 7); ctx.fill(); }
  }
  function drawRadarView(lv, env) {
    const S = dg.s.S, g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, '#010b06'); g.addColorStop(1, '#042417');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    // 距離線
    ctx.lineWidth = 1;
    for (const d of [20, 40, 60, 80, 100]) { const y = py(d); ctx.strokeStyle = 'rgba(80,220,140,.22)'; ctx.beginPath(); ctx.moveTo(px(-16, d), y); ctx.lineTo(px(16, d), y); ctx.stroke(); label(`${d}m`, px(-9, d), y - 7, { size: 10, color: 'rgba(140,240,180,.75)', outline: 'rgba(0,0,0,.6)' }); }
    // 扇形
    const ox = px(dg.s.x, 0), oy = py(0);
    ctx.strokeStyle = 'rgba(80,220,140,.18)';
    for (const a of [-1, -0.5, 0, 0.5, 1]) { ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(px(dg.s.x + a * 22, 110), py(110)); ctx.stroke(); }
    // 地圖上的路邊（雷達自己看不到線，是地圖告訴它的）
    ctx.setLineDash([4, 6]); ctx.strokeStyle = 'rgba(120,200,160,.25)';
    for (const x of [-3.5, 0, 3.5]) { ctx.beginPath(); ctx.moveTo(px(x, -10), py(-10)); ctx.lineTo(px(x, 120), py(120)); ctx.stroke(); }
    ctx.setLineDash([]);
    // 掃描線
    const sw = Math.sin(time * 2.2), sx = px(dg.s.x + sw * 22, 110);
    const gr = ctx.createLinearGradient(ox, oy, sx, py(110)); gr.addColorStop(0, 'rgba(120,255,170,.5)'); gr.addColorStop(1, 'rgba(120,255,170,0)');
    ctx.strokeStyle = gr; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(sx, py(110)); ctx.stroke();
    finishLineRadar(lv, S);
    for (const { o, d } of visList('radar', env).sort((a, b) => b.d - a.d)) {
      const b = objBox(o, d), X = o.k === 'light' ? px(4.3, d) : b.cx, Y = o.k === 'light' ? py(d) - 6 : b.base - Math.min(b.H * 0.5, 14);
      const r = Math.max(5, Math.min(30, (o.k === 'ltruck' || o.truck ? 1.6 : M.BOX[o.k] ? 1.2 : o.k === 'light' ? 0.5 : 0.45) * kk(d)));
      const ping = 0.6 + 0.4 * Math.max(0, 1 - Math.abs(((X - sx) / cw) * 6));
      const gg = ctx.createRadialGradient(X, Y, 1, X, Y, r * 1.8); gg.addColorStop(0, `rgba(170,255,200,${ping})`); gg.addColorStop(0.5, `rgba(80,230,140,${0.55 * ping})`); gg.addColorStop(1, 'rgba(60,200,120,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(X, Y, r * 1.8, r * 1.1, 0, 0, 7); ctx.fill();
      // 會動的東西：速度箭頭
      let move = T('停著不動', 'not moving');
      if (M.CROSS[o.k] || o.k === 'ball') { if (o.go && !o.done) { const dir = -Math.sign(o.side); move = dir > 0 ? T('往右走 →', 'moving right →') : T('← 往左走', '← moving left'); ctx.strokeStyle = '#d8ffe6'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + dir * 26, Y); ctx.stroke(); ctx.fillStyle = '#d8ffe6'; ctx.beginPath(); ctx.moveTo(X + dir * 32, Y); ctx.lineTo(X + dir * 24, Y - 5); ctx.lineTo(X + dir * 24, Y + 5); ctx.fill(); } }
      else if (o.v) { const kmh = Math.round(o.v * 3.6); move = Math.abs(o.v - dg.s.v) < 2.5 ? T('跟我們一樣往前', 'moving with us') : o.v < 6 ? T(`往前，很慢（${kmh} km/h）`, `ahead, very slow (${kmh} km/h)`) : T(`往前開（${kmh} km/h）`, `driving ahead (${kmh} km/h)`); ctx.strokeStyle = '#d8ffe6'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X, Y - 18); ctx.stroke(); ctx.fillStyle = '#d8ffe6'; ctx.beginPath(); ctx.moveTo(X, Y - 24); ctx.lineTo(X - 5, Y - 16); ctx.lineTo(X + 5, Y - 16); ctx.fill(); }
      const txt = o.k === 'light' ? T(`${Math.round(d)}m · 柱子（顏色？）`, `${Math.round(d)}m · a pole (colour?)`) : `${Math.round(d)}m · ${move}`;
      if (d < 75 && d > 2) label(txt, X, Y - r - 10, { size: narrow ? 10 : 11.5, color: '#0b1a12', bg: 'rgba(150,255,190,.88)' });
    }
    if (visList('radar', env).some((q) => q.o.k === 'ball')) ghostKid(env);
    ourCar('radar');
  }
  function finishLineRadar(lv, S) { const d = lv.len - S; if (d < 0 || d > 100) return; ctx.strokeStyle = 'rgba(255,240,170,.5)'; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.moveTo(px(-3.5, d), py(d)); ctx.lineTo(px(3.5, d), py(d)); ctx.stroke(); ctx.setLineDash([]); label('🏁', px(0, d), py(d) - 10, { size: 14 }); }
  // 光達的點點：用高度上色（低的藍、高的黃）
  const hcol = (h) => (h < 0.25 ? '#3d7dff' : h < 0.9 ? '#2fd6e8' : h < 1.6 ? '#7dff8a' : h < 3 ? '#ffd34d' : '#ff9a4a');
  const SHAPES = {};
  function shapePts(kind) {
    if (SHAPES[kind]) return SHAPES[kind];
    const pts = [], add = (x, h) => pts.push([x, h]);
    if (kind === 'walker' || kind === 'kid') { const s = kind === 'kid' ? 0.7 : 1; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.28; add(Math.cos(a) * 0.15 * s, (1.62 + Math.sin(a) * 0.15) * s); } for (let h = 0.85; h < 1.45; h += 0.08) for (let x = -0.2; x <= 0.21; x += 0.1) add(x * s, h * s); for (let h = 0; h < 0.85; h += 0.09) { add(-0.1 * s, h * s); add(0.1 * s, h * s); } }
    else if (kind === 'car') { for (let h = 0.2; h < 0.85; h += 0.12) for (let x = -0.9; x <= 0.91; x += 0.15) add(x, h); for (let h = 0.85; h < 1.35; h += 0.12) for (let x = -0.68; x <= 0.69; x += 0.17) add(x, h); }
    else if (kind === 'truck') { for (let h = 0.4; h < 3.2; h += 0.22) for (let x = -1.2; x <= 1.21; x += 0.2) add(x, h); }
    else if (kind === 'cones') { for (const cx of [-0.7, 0, 0.7]) for (let h = 0; h < 0.75; h += 0.1) { const w = 0.22 * (1 - h / 0.75); add(cx - w, h); add(cx + w, h); add(cx, h); } }
    else if (kind === 'ducks') { for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28, s = j ? 0.6 : 1; add((j - 1.5) * 0.48 + Math.cos(a) * 0.22 * s, (0.2 + Math.sin(a) * 0.13) * s); } }
    else if (kind === 'ball') { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; add(Math.cos(a) * 0.17, 0.18 + Math.sin(a) * 0.17); } }
    else if (kind === 'bag') { for (let i = 0; i < 6; i++) add(rnd(-0.25, 0.25), rnd(0, 0.5)); }
    else if (kind === 'light') { for (let h = 0; h < 5.6; h += 0.25) add(2.9, h); for (let x = 0; x < 2.9; x += 0.25) add(x, 5.6); for (let h = 4.0; h < 5.4; h += 0.18) { add(-0.25, h); add(0.25, h); add(0, h); } }
    else if (kind === 'ltruck') { for (let h = 0.4; h < 1.2; h += 0.2) for (let x = -1.2; x <= 1.21; x += 0.2) add(x, h); for (let h = 1.3; h < 3.3; h += 0.2) for (let x = -0.75; x <= 0.76; x += 0.75) add(x, h); }
    return (SHAPES[kind] = pts);
  }
  function drawLidarView(lv, env) {
    const S = dg.s.S, E = M.ENV[env];
    ctx.fillStyle = '#02040a'; ctx.fillRect(0, 0, cw, ch);
    // 地面的一圈一圈（雷射打到路面），車道線反光比較強
    const rings = [3, 5.5, 8.5, 12, 16, 21, 27, 34, 42, 51, 61, 72, 84];
    for (const d of rings) {
      if (d > E.lidar) break;
      const fade = clamp(1.15 - d / E.lidar, 0.25, 1), k = kk(d);
      for (let x = -7; x <= 7.01; x += 0.45) {
        const wx = x, onLine = Math.abs(Math.abs(wx) - 3.5) < 0.25 || (Math.abs(wx) < 0.25 && ((S + d) % 9) < 3);
        ctx.fillStyle = onLine ? `rgba(230,240,255,${fade})` : `rgba(61,125,255,${0.55 * fade})`;
        const r = Math.max(0.8, 0.05 * k);
        ctx.fillRect(px(wx, d) - r, py(d) - r * 0.6, r * 2, r * 1.2);
      }
    }
    // 雨、霧：很多假點點
    if (E.noise) {
      const n = Math.round(90 * E.noise);
      for (let i = 0; i < n; i++) { const d = rnd(1.5, Math.min(30, E.lidar)), x = rnd(-5, 5), h = rnd(0, 2.2); ctx.fillStyle = `rgba(200,230,255,${rnd(0.2, 0.7)})`; ctx.fillRect(px(x, d), hy(d, h), 1.6, 1.6); }
      if (env === 'rain' || env === 'nightrain') for (let c = 0; c < 2; c++) { const seed = Math.floor(time * 0.8) + c * 7, d = 10 + (seed * 13) % 20, x = ((seed * 7) % 6) - 3; if (Math.sin(time * 3 + c) < 0) continue; for (let i = 0; i < 14; i++) { ctx.fillStyle = 'rgba(200,230,255,.6)'; ctx.fillRect(px(x + rnd(-0.5, 0.5), d), hy(d, rnd(0.2, 1.2)), 2, 2); } }
    }
    const list = visList('lidar', env).sort((a, b) => b.d - a.d);
    for (const { o, d } of list) {
      const kind = o.k === 'stalled' ? (o.truck ? 'truck' : 'car') : o.k === 'slow' || o.k === 'traffic' ? 'car' : o.k;
      const pts = shapePts(kind === 'bag' ? (SHAPES.bag = null, 'bag') : kind), keep = clamp(1.25 - d / E.lidar, 0.3, 1);
      const k = kk(d), lift = o.k === 'bag' ? 0.6 + 0.25 * Math.sin(time * 3 + o.id) : 0;
      const baseX = o.k === 'light' ? 1.4 : o.x;
      pts.forEach(([x, h], i) => {
        if ((i * 7919 % 100) / 100 > keep) return;
        const jx = rnd(-0.03, 0.03), X = px(baseX + x + jx, d), Y = hy(d, h + lift);
        ctx.fillStyle = hcol(h + lift); const r = clamp(0.05 * k, 1, 3.2); ctx.fillRect(X - r, Y - r, r * 2, r * 2);
      });
      const b = objBox(o, d);
      const name = o.k === 'light' ? T('🚦 燈（顏色？）', '🚦 Light (colour?)') : o.k === 'bag' ? T('很小、很輕的東西', 'something small and light') : o.k === 'ltruck' ? T('🚚 卡車＋柱子', '🚚 Truck + poles') : o.k === 'walker' ? T('🚶 人的形狀', '🚶 Person shape') : L(KIND[o.k]);
      if (d < 70 && d > 2) label(`${name} ${Math.round(d)}m`, o.k === 'light' ? px(1.4, d) : b.cx, b.Y - 10, { size: narrow ? 10 : 11.5, color: '#04121a', bg: 'rgba(148,223,225,.9)' });
      predict(o, d, '#94dfe1');
    }
    if (list.some((q) => q.o.k === 'ball')) ghostKid(env);
    const fd = lv.len - S; if (fd > 0 && fd < E.lidar) { for (let x = -4.3; x <= 4.3; x += 0.3) { ctx.fillStyle = hcol(5); ctx.fillRect(px(x, fd), hy(fd, 5), 2, 2); } }
    ourCar('lidar');
  }
  function hud(lv, env) {
    const s = dg.s, V = VIEW[dg.view];
    // 現在戴的眼鏡
    label(`${V.ico} ${L(V.name)}`, 10, 22, { size: narrow ? 13 : 15, align: 'left', color: '#0b1220', bg: dg.view === 'cam' ? '#ffd34d' : dg.view === 'radar' ? '#7dffb0' : '#94dfe1' });
    label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${dg.lv + 1} 關`, `Level ${dg.lv + 1}`)}${narrow ? '' : `：${L(LEVEL_TEXT[lv.id].name)}`}`, 10, 48, { size: narrow ? 11 : 12.5, align: 'left', color: '#fff3d6' });
    // 進度
    const x0 = narrow ? 120 : 160, x1 = cw - 62, y = 22, f = clamp(s.S / lv.len, 0, 1);
    if (x1 - x0 > 60) {
      ctx.fillStyle = 'rgba(7,14,28,.6)'; ctx.beginPath(); ctx.roundRect(x0, y - 5, x1 - x0, 10, 5); ctx.fill();
      ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.roundRect(x0, y - 5, Math.max(10, (x1 - x0) * f), 10, 5); ctx.fill();
      for (const z of lv.zones || []) { const a = clamp(z.s0 / lv.len, 0, 1), b = clamp(z.s1 / lv.len, 0, 1); ctx.fillStyle = z.env === 'fog' ? 'rgba(220,220,220,.5)' : z.env === 'glare' ? 'rgba(255,240,150,.7)' : z.env === 'tunnel' ? 'rgba(160,110,60,.6)' : 'rgba(60,80,160,.6)'; ctx.fillRect(x0 + (x1 - x0) * a, y + 6, (x1 - x0) * (b - a), 3); }
      label('🚗', x0 + (x1 - x0) * f, y, { size: 14 }); label('🏁', x1 + 2, y, { size: 13 });
    }
    // 速度
    const kmh = Math.round(s.v * 3.6);
    label(T(`時速 ${kmh}`, `${kmh} km/h`), cw - 10, ch - 18, { size: narrow ? 12.5 : 14, align: 'right', color: s.v < 1 ? '#ffb4a6' : '#e6f2ff', bg: 'rgba(7,14,28,.7)' });
    // 後照鏡：後面的車
    const mw = narrow ? 64 : 84, mh = narrow ? 26 : 32, mx = cw - mw - 58, my = 40;
    if (mx > (narrow ? 96 : 220)) {
      ctx.fillStyle = 'rgba(10,16,28,.82)'; ctx.strokeStyle = '#9aa4b4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(mx, my, mw, mh, 10); ctx.fill(); ctx.stroke();
      const sc = 0.45 + dg.rear * 0.9, cx = mx + mw / 2, cy = my + mh * 0.62;
      ctx.save(); ctx.beginPath(); ctx.roundRect(mx + 2, my + 2, mw - 4, mh - 4, 8); ctx.clip();
      ctx.fillStyle = '#5a6a86'; ctx.beginPath(); ctx.roundRect(cx - 16 * sc, cy - 8 * sc, 32 * sc, 16 * sc, 5 * sc); ctx.fill();
      ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(cx - 10 * sc, cy, 3.2 * sc, 0, 7); ctx.arc(cx + 10 * sc, cy, 3.2 * sc, 0, 7); ctx.fill();
      if (dg.stage === 'fail' && dg.result === 'phantom' && dg.endT > 0.4) label('😵', cx, cy - 4, { size: 16 });
      ctx.restore();
      label(T('後面的車', 'Car behind'), cx, my + mh + 10, { size: 10.5, color: '#c6d3e0' });
    }
    // 換眼鏡的閃光
    if (dg.swT > 0) { const k = dg.swT / 0.3; ctx.fillStyle = `rgba(255,255,255,${0.35 * k})`; ctx.fillRect(0, 0, cw, ch); ctx.fillStyle = 'rgba(148,223,225,.5)'; ctx.fillRect(0, ch * (1 - k) - 3, cw, 3); }
    if (flash > 0) { ctx.strokeStyle = `rgba(${flashCol},${Math.min(1, flash) * (0.5 + 0.5 * Math.sin(time * 30))})`; ctx.lineWidth = 12; ctx.strokeRect(0, 0, cw, ch); }
    if (dg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🚗 出發！」', 'Press “🚗 Go!”'), cw / 2, ch * 0.5, { size: narrow ? 16 : 19, color: `rgba(255,243,214,${0.6 + 0.4 * k})` }); }
    if (dg.stage === 'done') { const n = dg.stars; label('★'.repeat(n) + '☆'.repeat(3 - n), cw / 2, ch * 0.36, { size: narrow ? 30 : 40, color: '#ffd34d' }); }
  }
  function drawDrive() {
    const lv = lvNow(), env = M.envAt(lv, dg.s.S);
    screen();
    if (dg.view === 'cam') drawCamView(lv, env); else if (dg.view === 'radar') drawRadarView(lv, env); else drawLidarView(lv, env);
    drawParts();
    hud(lv, env);
  }

  // ---------- 隊長說的話、AI 大腦三步驟 ----------
  function nearest(env) {
    const s = dg.s, list = visList(dg.view, env).filter((q) => q.d > -2 && (q.o.k !== 'light' || q.d < 70)).sort((a, b) => a.d - b.d);
    return list[0] || null;
  }
  function driveTalk() {
    const lv = lvNow(), s = dg.s, env = M.envAt(lv, s.S);
    if (dg.stage === 'ready') return L(READY[lv.id]) + (hints[dg.lv] ? T(` 發亮的眼鏡按鈕是隊長的建議。`, ' The glowing goggles button is the Captain’s tip.') : '');
    if (dg.stage === 'done') return dg.demo ? T('看到了嗎？天氣一變就<b>換眼鏡</b>，看到危險<b>早點慢下來</b>，車道被擋住就<b>換車道</b>。<b>換你試試看！</b>', 'See? <b>Switch goggles</b> when the weather changes, <b>slow down early</b> for danger and <b>change lanes</b> when blocked. <b>Your turn!</b>') : L(DONE[lv.id]);
    if (dg.stage === 'fail') return `${L(FAIL[dg.result])} ${L(FIX[dg.result])}${dg.fresh === 'oops' ? T(' 你拿到一張<b>紀錄卡</b>！', ' You got a <b>record card</b>!') : ''}`;
    if (dg.demo) return T('看隊長示範：<b>天氣一變就換眼鏡</b>，早點慢下來、換車道。', 'Watch the Captain: <b>switch goggles when the weather changes</b>, slow down early and change lanes.');
    const look = (o) => o.p - s.S;
    // 球：預測
    const ball = s.objs.find((o) => o.k === 'ball' && o.go && !o.done && look(o) > 0 && look(o) < 50);
    if (ball && M.vis(dg.view, ball, look(ball), env)) return T('⚽ <b>球滾出來了！</b>🔮 預測：後面可能有小朋友追出來——<b>先慢下來！</b>', '⚽ <b>A ball rolled out!</b> 🔮 Predict: a child may run after it. <b>Slow down now!</b>');
    const kid = s.objs.find((o) => o.k === 'kid' && o.go && !o.done && look(o) > 0 && look(o) < 40);
    if (kid) return T('🧒 <b>真的有小朋友追球！</b>停下來讓他！', '🧒 <b>A child is chasing the ball!</b> Stop for them!');
    // 紅綠燈
    const lt = s.objs.find((o) => o.k === 'light' && look(o) > -1 && look(o) < 60);
    if (lt) {
      const v = M.vis(dg.view, lt, look(lt), env);
      if (v && v !== 'full') return dg.view === 'radar' ? T('前面有紅綠燈，可是 📡 雷達只看到一根柱子，<b>看不到顏色！</b>快換 <b>📷</b>。', 'A traffic light ahead, but 📡 radar only sees a pole and <b>no colour!</b> Switch to <b>📷</b>.') : T('前面有紅綠燈，可是 🔦 光達只看得到形狀，<b>看不到顏色！</b>快換 <b>📷</b>。', 'A traffic light ahead, but 🔦 lidar only sees its shape, <b>not its colour!</b> Switch to <b>📷</b>.');
      if (v === 'full') { if (lt.st === 'r') return s.v < 1 ? T('🔴 紅燈，等一下……看到<b>綠燈</b>再放開煞車。', '🔴 Red light, wait… let go of the brake when it turns <b>green</b>.') : T('🔴 <b>紅燈！按住煞車</b>，停在白線前面！', '🔴 <b>Red light! Hold the brake</b> and stop before the white line!'); if (lt.st === 'y') return T('🟡 <b>黃燈</b>，快要變紅燈了，準備停！', '🟡 <b>Amber</b>: it is about to turn red. Get ready to stop!'); if (s.v < 3) return T('🟢 <b>綠燈了，放開煞車！</b>', '🟢 <b>Green! Let go of the brake!</b>'); }
    }
    // 攝影機被騙
    if (dg.view === 'cam') {
      const fk = s.objs.find((o) => M.FAKE[o.k] && M.vis('cam', o, look(o), env) && look(o) > -2 && look(o) < 50);
      if (fk) return fk.k === 'ltruck' ? T('攝影機的 AI 說「<b>紅燈？</b>」……可是它<b>一直在動</b>耶！用 <b>📡 雷達</b>看看它的速度。', 'The camera’s AI says “<b>red light?</b>” …but it <b>keeps moving</b>! Use <b>📡 radar</b> to check its speed.') : T('攝影機的 AI 說「<b>障礙物？</b>」是真的嗎？換 <b>🔦 光達</b>看看有沒有真的形狀！', 'The camera’s AI says “<b>obstacle?</b>” Is it real? Switch to <b>🔦 lidar</b> to see if there is a real shape!');
    }
    // 過馬路的人、鴨子
    const cr = s.objs.find((o) => M.CROSS[o.k] && o.k !== 'kid' && o.go && !o.done && look(o) > -1 && look(o) < 55 && M.vis(dg.view, o, look(o), env));
    if (cr) return cr.k === 'ducks' ? T('🦆 <b>鴨子一家要過馬路！</b>停下來，等牠們走過去。', '🦆 <b>A duck family is crossing!</b> Stop and wait for them.') : T('🔮 預測：這個人<b>要過馬路</b>，會走到我們的車道！<b>停下來讓他。</b>', '🔮 Predict: this person is <b>crossing</b> and will walk into our lane! <b>Stop for them.</b>');
    // 擋路的東西
    const bl = s.objs.find((o) => M.BOX[o.k] && o.k !== 'ltruck' && Math.abs(o.x - s.x) < 1.6 && look(o) > 0 && look(o) < 70 && M.vis(dg.view, o, look(o), env));
    if (bl) return bl.k === 'slow' ? T('📡 前面的車<b>開得好慢</b>！看看旁邊的車道，用 <b>◀ ▶ 換車道</b>超過去。', '📡 The car ahead is <b>very slow</b>! Check the other lane and <b>change lanes</b> with <b>◀ ▶</b> to pass.') : T('前面的車道<b>被擋住了</b>！用 <b>◀ ▶ 換車道</b>。', 'The lane ahead is <b>blocked</b>! <b>Change lanes</b> with <b>◀ ▶</b>.');
    // 天氣
    if (env === 'glare') return dg.view === 'cam' ? T('☀️ <b>出隧道被太陽照到，攝影機什麼都看不到！</b>快換 <b>🔦</b> 或 <b>📡</b>！', '☀️ <b>The sun is shining straight in. The camera is blinded!</b> Quick, switch to <b>🔦</b> or <b>📡</b>!') : T('太陽很刺眼，可是你的眼鏡不怕！', 'The sun is dazzling, but your goggles do not mind!');
    if (env === 'tunnel') return T('進隧道了：燈很亮，<b>📷</b> 看得清楚。', 'In the tunnel: the lights are bright, so <b>📷</b> sees well.');
    if (env === 'fog') return dg.view === 'radar' ? T('📡 雷達的電波穿過大霧，看得到 100 公尺外的東西！', '📡 Radar waves pass through the fog and see things 100 m away!') : T('🌫️ <b>霧好濃</b>，看不遠……換 <b>📡 雷達</b>！', '🌫️ <b>The fog is thick</b> and you cannot see far… switch to <b>📡 radar</b>!');
    if (env === 'nightrain') return dg.view === 'lidar' ? T('🔦 天黑又下雨：光達看得到暗處，但雨滴會多出一些<b>假點點</b>，別被騙了。', '🔦 Dark and rainy: lidar sees in the dark, but raindrops add some <b>fake dots</b>. Do not be fooled.') : T('🌧️🌙 <b>又黑又下雨</b>，📷 看不清楚，換 <b>🔦 光達</b>！', '🌧️🌙 <b>Dark and rainy</b>: 📷 cannot see well. Switch to <b>🔦 lidar</b>!');
    if (env === 'night') return dg.view === 'cam' ? T('🌙 📷 只看得到車燈照到的地方。暗處要換 <b>🔦 光達</b>。', '🌙 📷 only sees where the headlights shine. Switch to <b>🔦 lidar</b> for the dark.') : T('🔦 光達自己射出雷射，晚上也看得清清楚楚。快到紅綠燈要換回 📷。', '🔦 Lidar sends out its own laser light, so it sees clearly at night. Switch back to 📷 near traffic lights.');
    if (env === 'rain') return dg.view === 'lidar' ? T('🌧️ 下雨天，光達看到好多雨滴的<b>假點點</b>。', '🌧️ In the rain, lidar sees lots of <b>fake dots</b> from raindrops.') : dg.view === 'radar' ? T('📡 雷達不怕雨，可是看不到小東西（球、鴨子）要很近才看得到。', '📡 Radar does not mind rain, but small things (a ball, ducks) only show up very close.') : T('🌧️ 下雨天 📷 還看得到，可是要小心它的 AI 被奇怪的東西騙。', '🌧️ 📷 still works in the rain, but watch out: its AI can be fooled by strange things.');
    return dg.view === 'cam' ? T('☀️ 路上看起來沒問題。注意紅綠燈、行人、擋路的東西！', '☀️ The road looks clear. Watch for traffic lights, people and things in the way!') : T('也可以換回 <b>📷</b>：晴天攝影機看得最清楚。', 'You can switch back to <b>📷</b>: on a sunny day the camera sees best.');
  }
  /** AI 大腦三步驟：感知（那是什麼）→ 預測（它要去哪）→ 規劃（我該怎麼走） */
  function brainText() {
    const lv = lvNow(), s = dg.s, env = M.envAt(lv, s.S);
    if (dg.stage === 'ready') return [T('準備好了', 'Ready'), T('—', '—'), T('等你出發', 'Waiting to go')];
    const n = nearest(env);
    let see = T('路上沒看到東西', 'Nothing on the road'), guess = T('—', '—');
    if (!n && ((env === 'fog' && dg.view !== 'radar') || (env === 'glare' && dg.view === 'cam'))) see = T('看不清楚……', 'Cannot see…');
    if (n) {
      const o = n.o, v = n.v;
      if (v === 'blob') see = o.k === 'light' ? T('一根柱子', 'A pole') : T(`一團東西 ${Math.round(n.d)}m`, `Something, ${Math.round(n.d)}m`);
      else if (v === 'shape') see = o.k === 'light' ? T('紅綠燈（顏色？）', 'Traffic light (colour?)') : o.k === 'bag' ? T('很輕的小東西', 'Something small and light') : L(KIND[o.k]);
      else see = o.k === 'light' ? lightWord(o) : M.FAKE[o.k] ? (o.k === 'ltruck' ? T('紅燈？', 'Red light?') : T('障礙物？', 'Obstacle?')) : L(KIND[o.k]);
      if (M.CROSS[o.k] || o.k === 'ball') guess = o.go && !o.done ? T('要過馬路！', 'Crossing!') : T('站在路邊', 'At the kerb');
      else if (o.k === 'light') guess = v === 'full' ? (o.st === 'g' ? T('可能會變色', 'Might change') : T('要停下來', 'Must stop')) : T('不知道顏色', 'Colour unknown');
      else if (o.k === 'bag') guess = T('被風吹著飄', 'Blowing in the wind');
      else if (o.k === 'shadow') guess = T('一直在同一個地方', 'Staying put');
      else if (o.v) guess = Math.abs(o.v - s.v) < 2.5 ? T('跟我們一起往前', 'Moving with us') : T('慢慢往前', 'Creeping ahead');
      else guess = T('停著不動', 'Not moving');
    }
    const plan = dg.stage === 'done' ? T('到了！', 'Arrived!') : dg.stage === 'fail' ? T('出錯了', 'Oops') : Math.abs(s.x - M.LANE_X[s.lane]) > 0.2 ? T('換車道', 'Changing lane') : dg.braking ? (s.v < 0.5 ? T('停下來等', 'Waiting') : T('煞車', 'Braking')) : T('照常開', 'Keep driving');
    return [see, guess, plan];
  }

  // ---------- 玩法二：綠波大挑戰 ----------
  const WX0 = -40, WX1 = M.W_END + 30;
  const wsx = (x) => 14 + (x - WX0) / (WX1 - WX0) * (cw - 28);
  const isAuto = () => wv.r === 2;
  function wReset() {
    Object.assign(wv, { stage: 'ready', w: M.wStart(Math.min(1, wv.r)), why: {}, endT: 0, auto: false, a: null, tapped: {} });
    parts.length = 0; talkKey = '';
  }
  function selectRound(r) { if (r > unlockedRound() || wv.stage === 'run') return; ac(); wv.r = r; wv.q = 0; wv.pick = null; wv.wrong = null; wReset(); pop(560, 0.1); renderPanel(); }
  function wGo(auto = false) {
    if (isAuto() || wv.stage === 'run') return;
    ac(); if (wv.stage !== 'ready') wReset();
    wv.stage = 'run'; wv.auto = !!auto; tone('sine', 300, 700, 0.3, 0.1); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function tapLight(i) {
    if (wv.stage !== 'run' || isAuto()) return;
    ac();
    if (M.wTap(wv.w, i, wv.r)) { wv.tapped[i] = true; tone('square', 660, 880, 0.08, 0.06); tone('sine', 880, 1320, 0.14, 0.06, 0.05); for (let k = 0; k < 10; k++) puff(wsx(M.W_LIGHTS[i]), wvY() - 40, rnd(-80, 80), rnd(-80, 20), 'spark', rnd(1.5, 3), rnd(0.3, 0.6)); }
    else { tone('sine', 240, 200, 0.12, 0.06); }
    renderLightBtns();
  }
  const wvY = () => ch * 0.56;
  function wFinish() {
    const R = M.ROUNDS[wv.r], w = wv.w;
    wv.stage = 'result'; wv.endT = 0;
    if (w.stops === 0) {
      ding(); setTimeout(() => ding(), 240); confetti(wsx(M.W_END), wvY() - 30);
      floatText(T('一路綠燈！', 'Green all the way!'), cw / 2, ch * 0.3);
      if (!wv.auto) { waveDone[R.id] = Math.max(waveDone[R.id] || 0, w.waste === 0 ? 3 : 2); save('kidsci-robocar-wave', waveDone); dg.fresh = null; unlock(R.id === 'convoy' ? 'wave' : 'v2x'); }
    } else { tone('sine', 300, 180, 0.4, 0.12); horn(0.1); }
    renderPanel();
  }
  function stepWave(dt) {
    stepParts(dt);
    if (isAuto()) { if (wv.a && !wv.a.done) { let k = 0; wv.acc = (wv.acc || 0) + dt; while (wv.acc >= DT && k++ < 20) { wv.acc -= DT; wv.a = M.autoStep(wv.a, DT); } if (wv.a.done) { if (wv.stage === 'done') { wv.endT = 0; if (!wv.a.stops) { ding(); confetti(cw / 2, wvY() - 30); floatText(T('一路綠燈！', 'Green all the way!'), cw / 2, ch * 0.3); } } else autoDone(); } } else if (wv.a) { wv.endT += dt; if (wv.stage === 'done' && wv.endT > 2.5) { wv.a = M.autoStart(wv.a.delay, wv.a.v); wv.acc = 0; wv.endT = 0; } } return; }
    if (wv.stage !== 'run') { wv.endT += dt; return; }
    const before = wv.w.stops;
    if (wv.auto) { const i = M.wAuto(wv.w, wv.r); if (i >= 0) tapLight(i); }
    wv.acc = (wv.acc || 0) + dt;
    let k = 0;
    while (wv.acc >= DT && k++ < 20) {
      wv.acc -= DT;
      const prev = wv.w;
      wv.w = M.wStep(wv.w, DT, wv.r);
      // 為什麼停：這個燈之前點過（太早，綠燈已經結束）還是根本還沒點（太晚）
      wv.w.cars.forEach((c, ci) => Object.keys(c.stopped).forEach((j) => { if (!prev.cars[ci].stopped[j]) { wv.why[j] = wv.tapped[j] ? 'early' : 'late'; screech(0.3); floatText(wv.tapped[j] ? T('太早了！', 'Too early!') : T('太晚了！', 'Too late!'), wsx(M.W_LIGHTS[j]), wvY() - 70, 'bad'); } }));
      if (wv.w.waste > prev.waste) floatText(T('白白綠燈 😠', 'Wasted green 😠'), cw / 2, wvY() + 60, 'bad');
      if (wv.w.done) { wFinish(); break; }
    }
    if (wv.w.stops !== before) renderLightBtns();
    setRoar(0.1, 120);
    renderLightBtns(true);
  }
  function pickDelay(dsec) {
    if (!isAuto() || !M.AUTO_Q[wv.q] || (wv.a && !wv.a.done) || wv.pick === M.AUTO_Q[wv.q].ok) return;
    ac(); wv.pick = dsec; wv.a = M.autoStart(dsec, M.AUTO_Q[wv.q].v); wv.acc = 0; wv.endT = 0; pop(640, 0.1); renderPanel();
  }
  function autoDone() {
    const Q = M.AUTO_Q[wv.q];
    if (wv.a.stops === 0 && wv.pick === Q.ok) { ding(); setTimeout(() => ding(), 240); confetti(cw / 2, wvY() - 30); floatText(T('綠波！', 'Green wave!'), cw / 2, ch * 0.3); wv.wrong = null; }
    else { tone('sine', 300, 180, 0.35, 0.12); wv.wrong = wv.pick; }
    renderPanel();
  }
  function nextQ() {
    if (!isAuto() || !M.AUTO_Q[wv.q] || wv.pick !== M.AUTO_Q[wv.q].ok || (wv.a && !wv.a.done)) return;
    wv.q++; wv.pick = null; wv.wrong = null; wv.a = null;
    if (wv.q >= M.AUTO_Q.length) { const Q0 = M.AUTO_Q[0]; wv.pick = Q0.ok; wv.a = M.autoStart(Q0.ok, Q0.v); wv.acc = 0; wv.endT = 0; wv.stage = 'done'; waveDone.auto = 3; save('kidsci-robocar-wave', waveDone); boom(0.25); ding(); confetti(cw / 2, ch * 0.4); }
    pop(600, 0.08); renderPanel();
  }
  function topCar(X, Y, len, wid, body, { amb = false, braking = false } = {}) {
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.roundRect(X - len + 2, Y - wid / 2 + 3, len, wid, wid * 0.3); ctx.fill();
    ctx.fillStyle = body; ctx.beginPath(); ctx.roundRect(X - len, Y - wid / 2, len, wid, wid * 0.3); ctx.fill();
    ctx.fillStyle = '#2b3a52'; ctx.fillRect(X - len * 0.42, Y - wid * 0.36, len * 0.2, wid * 0.72); ctx.fillRect(X - len * 0.85, Y - wid * 0.32, len * 0.12, wid * 0.64);
    ctx.fillStyle = '#fff6c8'; ctx.fillRect(X - 2, Y - wid * 0.42, 2, wid * 0.2); ctx.fillRect(X - 2, Y + wid * 0.22, 2, wid * 0.2);
    if (braking) { ctx.fillStyle = '#ff3b30'; ctx.fillRect(X - len, Y - wid * 0.42, 2.5, wid * 0.24); ctx.fillRect(X - len, Y + wid * 0.18, 2.5, wid * 0.24); }
    if (amb) { ctx.fillStyle = '#e23b3b'; ctx.fillRect(X - len * 0.65, Y - wid * 0.1, len * 0.24, wid * 0.2); ctx.fillRect(X - len * 0.58, Y - wid * 0.3, len * 0.1, wid * 0.6); const on = Math.sin(time * 14) > 0; ctx.fillStyle = on ? '#ff4b4b' : '#4b8bff'; ctx.fillRect(X - len * 0.45, Y - wid * 0.5, 4, wid); const g = ctx.createRadialGradient(X - len * 0.45, Y, 1, X - len * 0.45, Y, wid * 1.4); g.addColorStop(0, on ? 'rgba(255,70,70,.45)' : 'rgba(70,130,255,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X - len * 0.45, Y, wid * 1.4, 0, 7); ctx.fill(); }
  }
  function drawWave() {
    screen();
    const auto = isAuto(), Y = wvY(), rw = Math.max(26, Math.min(46, ch * 0.11));
    const lights = auto ? M.AUTO.lights : M.W_LIGHTS, end = auto ? M.AUTO.end : M.W_END;
    // 城市
    ctx.fillStyle = '#1b2a3d'; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#2a3b2c'; ctx.fillRect(0, Y - rw / 2 - 10, cw, rw + 20);
    for (let i = 0; i < 26; i++) { const x = (i / 26) * cw, w = cw / 26 - 4; for (const top of [true, false]) { const h = 14 + ((i * (top ? 37 : 53)) % 26); ctx.fillStyle = ['#3d4f6b', '#4a5d7a', '#35465e'][i % 3]; const y = top ? Y - rw / 2 - 14 - h : Y + rw / 2 + 14; ctx.fillRect(x + 2, y, w, h); ctx.fillStyle = 'rgba(255,220,140,.35)'; for (let r = 4; r < h - 4; r += 7) ctx.fillRect(x + 5, y + r, Math.max(2, w - 6), 2); } }
    // 十字路口的路
    lights.forEach((lx) => { const X = auto ? 14 + (lx - WX0) / (end + 30 - WX0) * (cw - 28) : wsx(lx); ctx.fillStyle = '#4a515c'; ctx.fillRect(X - rw * 0.45, 0, rw * 0.9, ch); });
    ctx.fillStyle = '#4a515c'; ctx.fillRect(0, Y - rw / 2, cw, rw);
    ctx.strokeStyle = '#f4efe0'; ctx.setLineDash([10, 10]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, Y); ctx.lineTo(cw, Y); ctx.stroke(); ctx.setLineDash([]);
    const X = (x) => (auto ? 14 + (x - WX0) / (end + 30 - WX0) * (cw - 28) : wsx(x));
    // 醫院、學校
    const ex = X(end);
    ctx.fillStyle = '#f2efe6'; ctx.fillRect(ex - 8, Y - rw / 2 - 52, 40, 40); ctx.fillStyle = '#e23b3b'; ctx.fillRect(ex + 7, Y - rw / 2 - 46, 10, 28); ctx.fillRect(ex - 2, Y - rw / 2 - 37, 28, 10);
    label(wv.r === 1 ? T('🏥 醫院', '🏥 Hospital') : '🏁', ex + 12, Y - rw / 2 - 62, { size: 12, color: '#fff3d6' });
    // 紅綠燈和十字路口的車
    lights.forEach((lx, i) => {
      const x = X(lx), st = auto ? (wv.a ? (M.autoGreen(i, wv.a.t, wv.a.delay, wv.a.v) ? 'g' : 'r') : 'r') : wv.w.lights[i].st;
      const green = st === 'g' || st === 'y';
      // 十字路口在等的車（大馬路綠燈時，它們要等）
      const queue = green ? 3 : 1;
      for (let q = 0; q < queue; q++) { ctx.save(); ctx.translate(x - rw * 0.2, Y - rw / 2 - 14 - q * 20); ctx.rotate(Math.PI / 2); topCar(8, 0, 16, 10, ['#9fe3b4', '#ed9fba', '#94dfe1'][q % 3]); ctx.restore(); }
      if (!green) { const yy = (time * 60 + i * 40) % (ch + 40) - 20; ctx.save(); ctx.translate(x + rw * 0.2, yy); ctx.rotate(-Math.PI / 2); topCar(8, 0, 16, 10, '#ffd34d'); ctx.restore(); }
      // 號誌
      const hx = x + rw * 0.62, hy0 = Y - rw / 2 - 48, r = Math.max(7, Math.min(11, cw / 70));
      ctx.fillStyle = '#20242b'; ctx.beginPath(); ctx.roundRect(hx - r - 3, hy0 - r * 3.2, r * 2 + 6, r * 6.4, 6); ctx.fill();
      ['r', 'y', 'g'].forEach((c, j) => { const on = st === c; ctx.fillStyle = on ? { r: '#ff3b30', y: '#ffc21a', g: '#36e07a' }[c] : '#3a3f47'; ctx.beginPath(); ctx.arc(hx, hy0 + (j - 1) * r * 2.1, r, 0, 7); ctx.fill(); if (on) { ctx.fillStyle = { r: 'rgba(255,59,48,.25)', y: 'rgba(255,194,26,.25)', g: 'rgba(54,224,122,.3)' }[c]; ctx.beginPath(); ctx.arc(hx, hy0 + (j - 1) * r * 2.1, r * 2.2, 0, 7); ctx.fill(); } });
      ctx.fillStyle = '#5b6372'; ctx.fillRect(hx - 1.5, hy0 + r * 3.2, 3, Y - rw / 2 - (hy0 + r * 3.2));
      label(`${i + 1}`, hx, hy0 + r * 3.2 + 10, { size: 12, color: '#fff3d6' });
      // 綠燈剩幾秒
      if (!auto && st === 'g') { const L0 = wv.w.lights[i]; ctx.strokeStyle = '#36e07a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(hx, hy0 + r * 2.1, r * 1.7, -Math.PI / 2, -Math.PI / 2 + 6.283 * L0.timer / M.ROUNDS[wv.r].green); ctx.stroke(); }
      // V2X：救護車告訴紅綠燈「我還有幾秒到」
      if (!auto && M.ROUNDS[wv.r].v2x && wv.stage === 'run') { const e = M.wEta(wv.w, i, wv.r); if (e !== null && e < 9 && e > -0.2) label(`🚑 ${Math.max(0, e).toFixed(1)}${T('秒', 's')}`, hx, Y + rw / 2 + 18, { size: narrow ? 11 : 12.5, color: '#0b1220', bg: e < 3.5 && e > 0.6 ? '#7dffa6' : '#ffd34d' }); }
      if (auto) { const v = M.AUTO_Q[wv.q] ? M.AUTO_Q[wv.q].v : 12, dl = wv.a ? wv.a.delay : (wv.pick ?? 0); label(T(`+${i * dl} 秒`, `+${i * dl}s`), hx, Y + rw / 2 + 18, { size: 11.5, color: '#c6d3e0' }); void v; }
    });
    // V2X 電波
    const cars = auto ? (wv.a ? wv.a.cars : []) : wv.w.cars;
    if (!auto && M.ROUNDS[wv.r].v2x && wv.stage === 'run' && cars[0]) { const cx = X(cars[0].x); for (let k = 0; k < 3; k++) { const rr = ((time * 60 + k * 25) % 75); ctx.strokeStyle = `rgba(148,223,225,${1 - rr / 75})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx - 6, Y, rr, -1.2, 1.2); ctx.stroke(); } }
    // 車子
    const len = clamp((X(24) - X(0)) * 0.7, 12, 30), wid = len * 0.5;
    cars.forEach((c, i) => topCar(X(c.x), Y + (wv.r === 1 && !auto ? 0 : rw * 0.25), len, wid, wv.r === 1 && !auto ? '#f5f5f5' : ['#e8483b', '#4f7fd0', '#f1c24a'][i % 3], { amb: wv.r === 1 && !auto, braking: c.v < (auto ? wv.a.v : M.ROUNDS[wv.r].v) - 1 }));
    // 自動綠波：綠燈像波浪一樣往前跑
    if (auto && wv.a) { const t = wv.a.t, v = wv.a.v, d = wv.a.delay, xs = M.AUTO.lights.map((lx, i) => [X(lx), M.autoGreen(i, t, d, v)]); xs.forEach(([x, g]) => { if (g) { ctx.fillStyle = 'rgba(54,224,122,.18)'; ctx.fillRect(x - 30, Y - rw / 2, 60, rw); } }); }
    drawParts();
    // 上面的字
    const R = auto ? ROUND_TEXT.auto : ROUND_TEXT[M.ROUNDS[wv.r].id];
    label(`${R.ico} ${T(`第 ${wv.r + 1} 關`, `Round ${wv.r + 1}`)}：${L(R.name)}`, 10, 20, { size: narrow ? 13 : 15, align: 'left' });
    if (!auto) { const w = wv.w; label(T(`停車 ${w.stops} 次 · 白白綠燈 ${w.waste} 次`, narrow ? `Stops ${w.stops} · Wasted ${w.waste}` : `Stops ${w.stops} · Wasted greens ${w.waste}`), 10, 42, { size: narrow ? 11 : 12.5, align: 'left', color: w.stops ? '#ffb4a6' : '#c6f6d5' }); if (wv.r === 1) label(T(`⏱ ${w.t.toFixed(1)} 秒`, `⏱ ${w.t.toFixed(1)} s`), cw - 60, 20, { size: 13, align: 'right', color: '#fff3d6' }); }
    else if (wv.a) label(T(`每個燈晚 ${wv.a.delay} 秒 · 停車 ${wv.a.stops} 次`, narrow ? `+${wv.a.delay}s each · Stops ${wv.a.stops}` : `Each light ${wv.a.delay}s later · Stops ${wv.a.stops}`), 10, 42, { size: narrow ? 11 : 12.5, align: 'left', color: wv.a.stops ? '#ffb4a6' : '#c6f6d5' });
    if (!auto && wv.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「▶ 出發」，再點紅綠燈', 'Press “▶ Go”, then tap the lights'), cw / 2, ch * 0.88, { size: narrow ? 13 : 16, color: `rgba(255,243,214,${0.6 + 0.4 * k})` }); }
    if (!auto && wv.stage === 'run') label(T('👆 點紅綠燈讓它變綠燈', '👆 Tap a light to turn it green'), cw / 2, ch - (narrow ? 38 : 14), { size: narrow ? 11.5 : 13, color: '#e6f2ff' });
  }
  function waveTalk() {
    const R = M.ROUNDS[wv.r];
    if (isAuto()) {
      if (wv.stage === 'done') return T(`<b>你是綠波工程師了！</b>綠波的祕密：每個燈要晚「<b>距離 ÷ 車速</b>」秒變綠。所以只要車子照設定的速度開，就能一路綠燈——開太快、太慢都會遇到紅燈。看畫面：燈相距 120 公尺、車子每秒 12 公尺，四個燈就是 <b>+0、+10、+20、+30 秒</b>。`, `<b>You are a green-wave engineer!</b> The secret: each light turns green later by <b>distance ÷ speed</b> seconds. Cars at the planned speed get green all the way; drive too fast or too slow and you hit red lights. Look: lights 120 m apart and cars at 12 m a second give <b>+0, +10, +20, +30 s</b>.`);
      const Q = M.AUTO_Q[wv.q];
      if (wv.a && !wv.a.done) return T(`每個燈比前一個晚 <b>${wv.a.delay} 秒</b>變綠……看看車子會不會停！`, `Each light turns green <b>${wv.a.delay} s</b> after the one before… will the cars stop?`);
      if (wv.pick === Q.ok) return wv.q === 0 ? T(`<b>一路綠燈！</b>兩個燈相距 120 公尺，車子每秒開 12 公尺，開到下一個燈要 120 ÷ 12 ＝ <b>10 秒</b>，所以下一個燈就晚 10 秒變綠。`, `<b>Green all the way!</b> The lights are 120 m apart and the cars go 12 m a second, so reaching the next light takes 120 ÷ 12 = <b>10 seconds</b>. That is why each light turns green 10 seconds later.`) : T(`<b>對！</b>車子快一倍，到下一個燈只要 120 ÷ 24 ＝ <b>5 秒</b>。`, `<b>Right!</b> Twice as fast means reaching the next light takes only 120 ÷ 24 = <b>5 seconds</b>.`);
      if (wv.wrong !== null && wv.a) return wv.a.stops ? (wv.pick < Q.ok ? T(`停了 ${wv.a.stops} 次：下一個燈<b>太早</b>變綠，車子還沒到就又變紅燈了。`, `${wv.a.stops} stops: the next light turned green <b>too early</b> and was red again before the cars arrived.`) : T(`停了 ${wv.a.stops} 次：下一個燈<b>太晚</b>變綠，車子到了還是紅燈。`, `${wv.a.stops} stops: the next light turned green <b>too late</b>, so it was still red when the cars arrived.`)) : T('差一點！再想想看。', 'Close! Think again.');
      return wv.q === 0 ? T('讓紅綠燈<b>自己</b>排好！四個燈每個相距 <b>120 公尺</b>，車隊每秒開 <b>12 公尺</b>。第一個燈變綠以後，下一個燈要<b>晚幾秒</b>變綠，車子才會一路綠燈？', 'Let the lights sort themselves out! The four lights are <b>120 m</b> apart and the convoy drives <b>12 m a second</b>. After the first light turns green, how many seconds <b>later</b> should the next one turn green so the cars get green all the way?') : T('如果車子開<b>快一倍</b>（每秒 24 公尺），每個燈要晚幾秒變綠？', 'What if the cars go <b>twice as fast</b> (24 m a second)? How much later should each light turn green?');
    }
    if (wv.stage === 'ready') return R.id === 'convoy' ? T('三台車要開過四個路口。大馬路平常是<b>紅燈</b>（讓十字路口的車先走）。<b>點一下紅綠燈</b>，它就綠燈 6.5 秒：太早點，車子還沒到又變紅燈；太晚點，車子已經停下來了。讓三台車都<b>不用停</b>！', 'Three cars must pass four junctions. The avenue is normally on <b>red</b> so the side streets can go. <b>Tap a light</b> and it turns green for 6.5 seconds: tap too early and it is red again before the cars arrive; too late and they have already stopped. Get all three cars through <b>without stopping</b>!') : T('<b>救護車要趕去醫院！</b>它用 <b>V2X</b> 告訴每個紅綠燈「我還有幾秒到」。這次綠燈只有 3.5 秒，看著倒數，在對的時候點！', '<b>The ambulance must reach the hospital!</b> It uses <b>V2X</b> to tell each light how many seconds until it arrives. This time a green lasts only 3.5 seconds, so watch the countdown and tap at the right moment!');
    if (wv.stage === 'run') { if (wv.auto) return T('看隊長示範：車子<b>還有 2 秒左右</b>到的時候點。', 'Watch the Captain: tap when the car is <b>about 2 seconds</b> away.'); return R.v2x ? T('看燈下面的 <b>🚑 倒數</b>：大約剩 <b>1 到 3 秒</b>的時候點！', 'Watch the <b>🚑 countdown</b> under each light: tap when it shows about <b>1 to 3 seconds</b>!') : T('車子快到的時候<b>點紅綠燈</b>！三台車都要過完才能讓它變回紅燈。', '<b>Tap each light</b> just before the cars arrive! It must stay green until all three are through.'); }
    const w = wv.w;
    if (w.stops === 0) return R.id === 'convoy' ? T(`<b>一路綠燈！</b>你點的時間連起來，就像一道綠色的波浪跟著車子往前跑，這叫「<b>綠波</b>」。${w.waste ? T(`可是有 ${w.waste} 次綠燈沒有車經過，十字路口的車白等了。`, '') : ''}`, `<b>Green all the way!</b> Your taps form a wave of green moving along with the cars. That is a <b>green wave</b>.${w.waste ? ` But ${w.waste} green${w.waste > 1 ? 's were' : ' was'} wasted with no car passing, and the side streets waited for nothing.` : ''}`) : T(`<b>救護車 ${w.t.toFixed(1)} 秒趕到醫院，一次都沒停！</b>真的 V2X 可以讓紅綠燈自己聽救護車的話，提早變綠燈。`, `<b>The ambulance reached the hospital in ${w.t.toFixed(1)} s without stopping once!</b> With real V2X, lights can listen to the ambulance and turn green early by themselves.`);
    const early = Object.values(wv.why).filter((x) => x === 'early').length, late = Object.values(wv.why).filter((x) => x === 'late').length;
    return T(`停了 ${w.stops} 次。`, `${w.stops} stop${w.stops > 1 ? 's' : ''}.`) + (early ? T(' 有的燈<b>點太早</b>：車子還沒到，綠燈就結束了。', ' Some lights were <b>tapped too early</b>: the green ended before the cars arrived.') : '') + (late ? T(' 有的燈<b>點太晚</b>：車子已經停下來等了。', ' Some lights were <b>tapped too late</b>: the cars had already stopped.') : '') + T(' 再試一次！', ' Try again!');
  }

  // ---------- 版面 ----------
  function dexHtml() {
    return `<div class="dex"><h3>${T('紀錄卡', 'Record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((id) => { const R = REC[id], got = records.includes(id); return `<button type="button" data-rec="${id}" class="${got ? 'got' : 'locked'}${dg.fresh === id && performance.now() - (dg.freshAt || 0) < 700 ? ' fresh' : ''}${dg.showRec === id ? ' on' : ''}" aria-pressed="${dg.showRec === id}"><span class="big">${got ? R.ico : '❔'}</span><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${dg.showRec ? `<p class="fact">${REC[dg.showRec].ico} ${records.includes(dg.showRec) ? L(REC[dg.showRec].text) : T(`還沒拿到。${L(REC[dg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[dg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function viewsHtml() {
    const lv = lvNow(), tip = hints[dg.lv] && dg.stage !== 'done' ? M.bestView(dg.s, lv) : null;
    return `<div class="views" role="group" aria-label="${T('三副眼鏡', 'Three pairs of goggles')}">${M.VIEWS.map((v) => `<button type="button" data-view="${v}" aria-pressed="${dg.view === v}" class="${tip === v && dg.view !== v ? 'tip' : ''}" ${dg.demo ? 'disabled' : ''}><span class="big">${VIEW[v].ico}</span><span>${L(VIEW[v].name)}</span><kbd>${VIEW[v].key}</kbd></button>`).join('')}</div>`;
  }
  function renderViews() { const el = $('.views'); if (el) { el.outerHTML = viewsHtml(); bindViews(); tipKey = ''; } }
  function bindViews() { document.querySelectorAll('[data-view]').forEach((b) => { b.onclick = () => setView(b.dataset.view); }); }
  function lightBtnsHtml() {
    return `<div class="lights" role="group" aria-label="${T('紅綠燈', 'Traffic lights')}">${M.W_LIGHTS.map((_, i) => { const L0 = wv.w.lights[i]; return `<button type="button" data-light="${i}" class="st-${L0.st}" ${wv.auto ? 'disabled' : ''}><span class="lamp"></span>${T(`燈 ${i + 1}`, `Light ${i + 1}`)}<kbd>${i + 1}</kbd></button>`; }).join('')}</div>`;
  }
  let lbKey = '';
  function renderLightBtns(cheap = false) {
    const el = $('.lights'); if (!el) return;
    const key = wv.w.lights.map((L0) => L0.st).join('') + wv.auto;
    if (cheap && key === lbKey) return; lbKey = key;
    el.querySelectorAll('[data-light]').forEach((b) => { b.className = `st-${wv.w.lights[+b.dataset.light].st}`; });
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id || (document.activeElement?.dataset?.view ? `v-${document.activeElement.dataset.view}` : '');
    if (tab === 'drive') {
      const lv = lvNow(), top = unlockedLevel(), st = dg.stage;
      const loopOn = st === 'fail' ? [1, 2] : dg.tries > 1 ? [3, 4] : [0];
      const talk = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>`;
      const brain = `<ol class="brain" aria-label="${T('AI 大腦三步驟', 'Three steps of the AI brain')}"><li><b>👀 ${T('感知', 'Perceive')}</b><span id="b0"></span></li><li><b>🔮 ${T('預測', 'Predict')}</b><span id="b1"></span></li><li><b>🧭 ${T('規劃', 'Plan')}</b><span id="b2"></span></li></ol>`;
      const pad = `<div class="pad">
            <button class="pm" id="left" type="button" aria-label="${T('換到左車道', 'Move to the left lane')}" ${dg.demo ? 'disabled' : ''}>◀</button>
            <button class="cta hold brake" id="brake" type="button" ${dg.demo ? 'disabled' : ''}>🛑 ${T('按住煞車', 'Hold to brake')}</button>
            <button class="pm" id="right" type="button" aria-label="${T('換到右車道', 'Move to the right lane')}" ${dg.demo ? 'disabled' : ''}>▶</button>
          </div><p class="keys">${T('鍵盤：1 2 3 換眼鏡、空白鍵或 ↓ 煞車、← → 換車道', 'Keyboard: 1 2 3 goggles, Space or ↓ to brake, ← → to change lanes')}</p>`;
      panel.innerHTML = `
        ${st === 'fly' ? viewsHtml() + pad + talk + brain : talk}
        ${st === 'ready' ? `${viewsHtml()}<button class="cta" id="go" type="button">🚗 ${T('出發！', 'Go!')}</button>` : ''}
        ${st === 'done' ? (dg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : `<div class="starsrow" aria-label="${T(`${dg.stars} 顆星`, `${dg.stars} stars`)}"><span class="${dg.stars >= 1 ? 'on' : ''}">★<small>${T('到終點', 'Arrived')}</small></span><span class="${dg.stars >= 2 && dg.s.objs.filter((o) => !M.FAKE[o.k] && o.k !== 'ball' && o.k !== 'kid').every((o) => o.seen) ? 'on' : ''}">★<small>${T('早早看見', 'Saw it early')}</small></span><span class="${dg.s.minGap >= M.SAFE_GAP ? 'on' : ''}">★<small>${T('穩穩停', 'Smooth stops')}</small></span></div>
          ${dg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[dg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[dg.lv + 1].id].name)} →`)}</button>` : `<button class="cta next" id="next" type="button">${T('下一步：綠波大挑戰 →', 'Next: the green-wave challenge →')}</button>`}<button class="ghost" id="retry" type="button">⟲ ${T('再開一次', 'Drive again')}</button>`) : ''}
        ${st === 'fail' || dg.tries > 1 ? `<ol class="loop" aria-label="${T('AI 從錯誤學習', 'How the AI learns from mistakes')}">${LOOP.map((l, i) => `<li class="${loopOn.includes(i) ? 'on' : ''}"><span>${l[0]}</span>${lang ? l[2] : l[1]}</li>`).join('')}</ol>` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔧 ${T('學起來了，再開一次', 'Learned it, drive again')}</button>${dg.fails >= 2 && !dg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        ${st !== 'fly' && st !== 'ready' ? brain : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${dg.lv === i}" ${i > top || st === 'fly' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${best[l.id] ? `<i>${'★'.repeat(best[l.id])}</i>` : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startDrive());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(dg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('wave'));
      $('#left')?.addEventListener('click', () => changeLane(-1));
      $('#right')?.addEventListener('click', () => changeLane(1));
      bindHold($('#brake'), (on) => { dg.held.btn = on; });
      bindViews();
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      talkKey = ''; tipKey = ''; updateDrive();
    } else {
      const st = wv.stage, auto = isAuto(), top = unlockedRound();
      const Q = M.AUTO_Q[Math.min(wv.q, M.AUTO_Q.length - 1)];
      panel.innerHTML = `
        ${!auto && st === 'run' ? lightBtnsHtml() : ''}
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${waveTalk()}</p></div>
        ${!auto && st === 'ready' ? `<button class="cta" id="wgo" type="button">▶ ${T('出發', 'Go')}</button>` : ''}
        ${!auto && st === 'result' ? (wv.w.stops === 0 && !wv.auto ? `${wv.r < 1 ? `<button class="cta next" id="wnext" type="button">${T('下一關：救護車 V2X →', 'Next: ambulance V2X →')}</button>` : `<button class="cta next" id="wnext" type="button">${T('下一關：自動綠波 →', 'Next: automatic green wave →')}</button>`}<button class="ghost" id="wagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>`
    : `<button class="cta" id="wagain" type="button">🔁 ${T('再試一次', 'Try again')}</button><button class="ghost wide" id="wdemo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>`) : ''}
        ${auto && st !== 'done' ? `<fieldset class="quiz"><legend><i>${wv.q + 1}</i>${wv.q === 0 ? T('每個燈要比前一個晚幾秒變綠？', 'How many seconds later should each light turn green?') : T('車子快一倍（每秒 24 公尺），要晚幾秒？', 'Twice as fast (24 m a second): how many seconds later?')}</legend>
            <div class="delays">${Q.choices.map((c) => `<button type="button" data-delay="${c}" class="${wv.pick === c ? (c === Q.ok && wv.a && wv.a.done ? 'right' : wv.a && wv.a.done ? 'wrong' : 'on') : wv.wrong === c ? 'wrong' : ''}" ${(wv.a && !wv.a.done) || wv.pick === Q.ok ? 'disabled' : ''}>⏱ ${c} ${T('秒', 's')}</button>`).join('')}</div></fieldset>
          ${wv.pick === Q.ok && wv.a && wv.a.done ? `<button class="cta next" id="nextq" type="button">${wv.q < M.AUTO_Q.length - 1 ? T('下一題 →', 'Next question →') : T('完成！ →', 'Finish! →')}</button>` : ''}` : ''}
        ${auto && st === 'done' ? `<div class="badge"><span class="big">🌊</span><b>${T('綠波工程師', 'Green-wave engineer')}</b><span>${T('晚的秒數 ＝ 距離 ÷ 車速', 'Delay = distance ÷ speed')}</span></div><button class="ghost" id="qagain" type="button">⟲ ${T('再玩一次', 'Play again')}</button>` : ''}
        <div class="levels rounds" role="group" aria-label="${T('關卡', 'Rounds')}">${['convoy', 'ambulance', 'auto'].map((id, i) => `<button type="button" data-round="${i}" class="${waveDone[id] ? 'got' : ''}" aria-pressed="${wv.r === i}" ${i > top || st === 'run' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : ROUND_TEXT[id].ico}</span><span>${i + 1}. ${L(ROUND_TEXT[id].name)}</span>${waveDone[id] ? `<i>${'★'.repeat(waveDone[id])}</i>` : ''}</button>`).join('')}</div>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${waveDone.convoy ? 'done' : ''}">${T('讓車隊一路綠燈，一次都不停', 'Get the convoy through without a single stop')}</li>
          <li class="${waveDone.ambulance ? 'done' : ''}">${T('用 V2X 讓救護車不停車趕到醫院', 'Use V2X to get the ambulance to hospital without stopping')}</li>
          <li class="${waveDone.auto ? 'done' : ''}">${T('找出綠波的祕密（晚幾秒變綠）', 'Find the green-wave secret (how many seconds later)')}</li>
        </ul>
        ${dexHtml()}`;
      $('#wgo')?.addEventListener('click', () => wGo());
      $('#wagain')?.addEventListener('click', () => { wReset(); wGo(); });
      $('#wdemo')?.addEventListener('click', () => { wReset(); wGo(true); });
      $('#wnext')?.addEventListener('click', () => selectRound(wv.r + 1));
      $('#nextq')?.addEventListener('click', nextQ);
      $('#qagain')?.addEventListener('click', () => { wv.stage = 'ready'; wv.q = 0; wv.pick = null; wv.wrong = null; wv.a = null; renderPanel(); });
      panel.querySelectorAll('[data-light]').forEach((b) => { b.onclick = () => tapLight(+b.dataset.light); });
      panel.querySelectorAll('[data-delay]').forEach((b) => { b.onclick = () => pickDelay(+b.dataset.delay); });
      panel.querySelectorAll('[data-round]').forEach((b) => { b.onclick = () => selectRound(+b.dataset.round); });
      lbKey = ''; renderLightBtns();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { dg.showRec = dg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) (document.getElementById(focus) || (focus.startsWith('v-') ? document.querySelector(`[data-view="${focus.slice(2)}"]`) : null))?.focus({ preventScroll: true });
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
  let talkKey = '', brainKey = '', tipKey = '';
  function updateDrive() {
    if (tab !== 'drive' || !$('#talk')) return;
    const talk = driveTalk();
    if (talk !== talkKey) { talkKey = talk; $('#talk').innerHTML = talk; }
    const b = brainText(), key = b.join('|');
    if (key !== brainKey || !$('#b0')?.textContent) { brainKey = key; b.forEach((t, i) => { const el = $(`#b${i}`); if (el) el.textContent = t; }); }
    $('#brake')?.classList.toggle('on', !!dg.braking && dg.stage === 'fly');
    // 失敗過一次以後：隊長建議的眼鏡會發亮
    const tip = hints[dg.lv] && (dg.stage === 'fly' || dg.stage === 'ready') && !dg.demo ? M.bestView(dg.s, lvNow()) : null;
    if (tip !== tipKey) { tipKey = tip; document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('tip', b.dataset.view === tip && dg.view !== tip)); }
    canvas?.setAttribute('aria-label', T(`自駕車的${L(VIEW[dg.view].name)}畫面。時速 ${Math.round(dg.s.v * 3.6)} 公里，已經開了 ${Math.round(dg.s.S)} 公尺，還有 ${Math.max(0, Math.round(lvNow().len - dg.s.S))} 公尺到終點。看到：${b[0]}。`, `The self-driving car's ${L(VIEW[dg.view].name).toLowerCase()} view. ${Math.round(dg.s.v * 3.6)} km/h, ${Math.round(dg.s.S)} m driven, ${Math.max(0, Math.round(lvNow().len - dg.s.S))} m to the finish. Seeing: ${b[0]}.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (dg.stage === 'fly') resetDrive();
    if (wv.stage === 'run') wReset();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    canvas.style.touchAction = tab === 'drive' ? 'none' : 'manipulation';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('無人車的黑科技', 'Self-driving secrets')}</p>
          <h1>${T('當<em>自駕車</em>的大腦', 'Be the brain of a <em>self-driving car</em>')}</h1>
          <p class="sub">${T('沒有人開的車子，要靠攝影機、雷達、光達「看」路，再由 AI 大腦決定怎麼開。今天，你就是那個大腦！', 'A car with no driver “sees” the road with cameras, radar and lidar, and an AI brain decides how to drive. Today, you are that brain!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="drive" aria-selected="${tab === 'drive'}"><span class="n">1</span><span class="t">🚗 ${T('當自駕車的大腦', 'Drive like an AI')}<small>${T('換眼鏡、煞車、換車道', 'Goggles, brake, change lanes')}</small></span></button>
          <button type="button" role="tab" data-tab="wave" aria-selected="${tab === 'wave'}"><span class="n">2</span><span class="t">🚦 ${T('綠波大挑戰', 'Green-wave challenge')}<small>${T('讓紅綠燈和車子講話', 'Lights and cars talk')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('道路', 'The road')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('自駕車的三個祕密', 'Three secrets of self-driving cars')}</h2>
          <div class="steps">
            <article><div class="ico">📷📡🔦</div><h3>${T('三種眼睛，各有強弱', 'Three kinds of eyes')}</h3><p>${T('攝影機看得懂顏色和號誌，但怕黑、怕霧、怕逆光；毫米波雷達（大約 77 GHz）不怕霧雨，量得出距離和速度，但看不清形狀；光達量雷射「飛出去再彈回來」的時間，畫出 3D 點點圖，大雨大霧會變差。真的車子會三種一起用。', 'Cameras read colours and signs but struggle in the dark, in fog and in glare. Millimetre-wave radar (about 77 GHz) copes with fog and rain and measures distance and speed, but cannot make out shapes. Lidar times laser light flying out and bouncing back to build a 3D picture of dots, and heavy rain and fog make it worse. Real cars use all three together.')}</p></article>
            <article><div class="ico">🧠</div><h3>${T('AI 大腦三步驟', 'Three steps of the AI brain')}</h3><p>${T('👀 感知：那是什麼？🔮 預測：它要去哪裡？🧭 規劃：我該怎麼走？球滾到馬路上，聰明的大腦會預測「後面可能有小朋友」，先慢下來。', '👀 Perceive: what is that? 🔮 Predict: where is it going? 🧭 Plan: what should I do? When a ball rolls into the road, a smart brain predicts “a child may follow” and slows down first.')}</p></article>
            <article><div class="ico">🦆</div><h3>${T('最難的 10%', 'The hardest 10%')}</h3><p>${T('天天遇到的事很好學，很少見的怪事（長尾）和壞天氣最難。自駕分級從第 0 級到第 5 級：第 2 級人要一直注意、隨時接手；第 5 級是任何地方、任何天氣都不用人開。', 'Everyday situations are easy to learn; rare, odd ones (the long tail) and bad weather are the hardest. The levels of driving automation go from 0 to 5: at Level 2 the driver must watch all the time and be ready to take over; Level 5 needs no driver anywhere, in any weather.')}</p></article>
          </div>
          <p class="more">${T('V2X 是「車子和萬物講話」：紅綠燈可以告訴車子「我還有幾秒變色」，救護車可以請紅綠燈先變綠燈。一串紅綠燈互相配合，照設定的速度開就會一路綠燈，叫做「綠波」。', 'V2X means vehicles talking to everything: a traffic light can tell cars how many seconds until it changes, and an ambulance can ask lights to turn green first. When a row of lights works together, cars at the planned speed get green after green: a “green wave”.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：無人車怎麼「看」路、不怕黑的雷射眼、AI 大腦怎麼想、自駕分級，還有車子和紅綠燈講悄悄話的祕密。', 'This experiment game goes with this episode of Science Good Listen: how driverless cars “see” the road, laser eyes that are not afraid of the dark, how the AI brain thinks, the levels of driving automation, and how cars whisper to traffic lights.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的未來城市島聽故事', 'Listen on Future City Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); talkKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    // 畫布：按住＝煞車，左右滑＝換車道；第 2 個玩法：點紅綠燈
    let down = null;
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (tab === 'drive') {
        if (dg.stage === 'ready') { startDrive(); return; }
        if (dg.stage === 'fly' && !dg.demo) { ac(); down = { x, y }; dg.held.cv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else if (!isAuto()) {
        if (wv.stage === 'ready') { wGo(); return; }
        let bestI = -1, bd = 1e9; M.W_LIGHTS.forEach((lx, i) => { const dx = Math.abs(wsx(lx) + 20 - x); if (dx < bd) { bd = dx; bestI = i; } });
        if (bd < Math.max(40, cw / 10)) tapLight(bestI);
      }
    };
    canvas.onpointermove = (e) => { if (!down || tab !== 'drive') return; const r = canvas.getBoundingClientRect(), dx = e.clientX - r.left - down.x; if (Math.abs(dx) > 36) { changeLane(Math.sign(dx)); dg.held.cv = false; down = null; } };
    canvas.onpointerup = canvas.onpointercancel = () => { dg.held.cv = false; down = null; };
    canvas.style.touchAction = tab === 'drive' ? 'none' : 'manipulation';
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel(); unstick();
  }
  // 鍵盤：1 2 3 換眼鏡、空白鍵或 ↓ 煞車、← → 換車道；第 2 個玩法 1–4 點紅綠燈
  const K_BRAKE = [' ', 'ArrowDown', 's', 'S'], K_LEFT = ['ArrowLeft', 'a', 'A'], K_RIGHT = ['ArrowRight', 'd', 'D'];
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], [data-round]')) return;
    if (tab === 'drive') {
      if (['1', '2', '3'].includes(e.key) && (dg.stage === 'fly' || dg.stage === 'ready')) { setView(M.VIEWS[+e.key - 1]); e.preventDefault(); return; }
      if (dg.stage === 'fly' && !dg.demo) {
        if (K_BRAKE.includes(e.key)) { dg.keys.brake = true; e.preventDefault(); }
        else if (K_LEFT.includes(e.key)) { if (!e.repeat) changeLane(-1); e.preventDefault(); }
        else if (K_RIGHT.includes(e.key)) { if (!e.repeat) changeLane(1); e.preventDefault(); }
      } else if (dg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startDrive(); e.preventDefault(); }
    } else if (wv.stage === 'run' && ['1', '2', '3', '4'].includes(e.key)) { tapLight(+e.key - 1); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (K_BRAKE.includes(e.key)) dg.keys.brake = false; });
  window.addEventListener('blur', () => { dg.keys = { brake: false }; dg.held = { btn: false, cv: false }; });
  // 手機：捲到紀錄卡時畫布不再黏在上面，才不會蓋住卡片
  function unstick() {
    const stage = $('.stage'), dex = $('.dex'); if (!stage) return;
    stage.classList.toggle('past', !!dex && dex.getBoundingClientRect().top < stage.offsetHeight + 24);
  }
  addEventListener('scroll', unstick, { passive: true });
  addEventListener('resize', unstick);

  function frame(now) {
    requestAnimationFrame(frame);   // 先排好下一格：就算這一格出錯，遊戲也不會整個停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      shake = Math.max(0, shake - dt);
      if (tab === 'drive') { stepDrive(dt); drawDrive(); } else { stepWave(dt); drawWave(); if (wv.stage === 'run' || isAuto()) updateWaveTalk(); }
      screen();
    }
  }
  let waveKey = '';
  function updateWaveTalk() { const t = waveTalk(); if (t !== waveKey && $('#talk')) { waveKey = t; $('#talk').innerHTML = t; } }
  if (cleared.length) { dg.lv = unlockedLevel(); dg.s = M.start(dg.lv); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__robocar = { dg, wv, M, startDrive, retry, demo, selectLevel, setTab, setView, changeLane, brake(on) { dg.held.btn = !!on; }, selectRound, wGo, tapLight, pickDelay, nextQ, play(i) { if (i !== undefined) dg.lv = i; resetDrive(); dg.auto = true; startDrive(); }, wplay(r) { if (r !== undefined) wv.r = r; wReset(); wGo(true); }, get records() { return records; }, get cleared() { return cleared; } };
})();
