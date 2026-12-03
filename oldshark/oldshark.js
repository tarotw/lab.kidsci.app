'use strict';
// 400 歲的慢動作鯊魚——當格陵蘭鯊慢慢偷襲睡覺的海豹（慢動作獵人），再用眼睛水晶體的碳-14 排出年紀（眼睛裡的時鐘）。規則和數字來自 oldshark-model.js。
(() => {
  const C = window.CONFIG, M = window.OldsharkModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'hunt';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字：慢動作獵人 ----------
  const LEVEL_TEXT = {
    nap: { ico: '💤', name: ['打瞌睡的海豹', 'A dozing seal'], short: ['睡覺', 'Asleep'] },
    stir: { ico: '🔄', name: ['會翻身的海豹', 'A restless seal'], short: ['翻身', 'Restless'] },
    blind: { ico: '👃', name: ['眼睛上的房客', 'The lodger on your eye'], short: ['用鼻子', 'Smell'] },
    night: { ico: '🌌', name: ['北極冰下的長夜', 'Arctic night under the ice'], short: ['冰下長夜', 'Ice night'] },
  };
  const READY = {
    nap: ['你是一隻<b>格陵蘭鯊</b>，游得超級慢。前面有一隻海豹在<b>睡覺</b>！<b>點畫面</b>決定往哪裡游，點一下就<b>擺一次尾巴</b>。慢慢靠近，嘴巴前的圈圈變<b>綠色</b>時按<b>😮 吸！</b>', 'You are a <b>Greenland shark</b>, and you swim super slowly. A seal is <b>asleep</b> ahead! <b>Tap the picture</b> where you want to go: each tap is <b>one tail beat</b>. Creep closer, and when the circle in front of your mouth turns <b>green</b>, press <b>😮 Suck!</b>'],
    stir: ['這隻海豹睡得比較淺，常常<b>翻身</b>（🔄）。翻身的時候牠特別容易被吵醒，一吸還會躲開：<b>等牠睡沉了（💤）</b>再靠近、再吸。', 'This seal sleeps lightly and keeps <b>rolling over</b> (🔄). While it rolls it wakes more easily and dodges if you suck: <b>wait until it is fast asleep (💤)</b>, then move in and suck.'],
    blind: ['你的眼睛上住了一隻小房客：<b>寄生的橈足類</b>，看東西霧霧的，海裡又好黑。用<b>鼻子</b>！海流會把海豹的<b>味道</b>（粉紅色）帶過來，往<b>味道越來越濃</b>的地方游。', 'A little lodger lives on your eye: a <b>parasitic copepod</b>. Everything looks blurry and the sea is dark. Use your <b>nose</b>! The current carries the seal’s <b>smell</b> (pink) towards you. Swim to where the smell gets <b>stronger</b>.'],
    night: ['北極的冬天，冰下整天都是黑夜。這裡睡著三隻海豹，要抓到<b>兩隻</b>。海豹會輪流<b>游上冰洞換氣</b>：看到 🫧 泡泡，就<b>停下來別動</b>，像木頭人一樣，等牠回去睡。', 'In the Arctic winter it is night all day under the ice. Three seals are asleep here, and you need to catch <b>two</b>. The seals take turns to <b>swim up to an ice hole to breathe</b>: when you see 🫧 bubbles, <b>stop and keep still</b> like a statue until it goes back to sleep.'],
  };
  const FAIL = {
    woke: ['<b>海豹被吵醒了！</b>醒著的海豹游得比格陵蘭鯊快很多，一下子就溜走，追也追不上。', '<b>The seal woke up!</b> An awake seal swims much faster than a Greenland shark. It was gone in a flash, far too fast to chase.'],
    dodge: ['<b>海豹正在翻身，一吸就醒了！</b>淺眠的海豹一被水流拉到，馬上扭身逃走。', '<b>The seal was rolling over and woke the moment you sucked!</b> A lightly sleeping seal feels the pull of the water and wriggles away.'],
    spotted: ['<b>去換氣的海豹看到你在動！</b>牠嚇得大叫，大家都醒了。', '<b>The seal going up to breathe saw you moving!</b> It called out in fright and everyone woke up.'],
    tired: ['<b>游太久，沒力氣了。</b>冰冷的海水讓格陵蘭鯊很省力，可是也不能一直繞遠路。', '<b>You swam too long and ran out of strength.</b> Icy water helps a Greenland shark save energy, but it still cannot wander about forever.'],
  };
  const FIX = {
    woke: ['改進：等<b>速度條掉到白線以下</b>再擺下一次尾巴。慢，才是格陵蘭鯊的武器！', 'Fix: wait until the <b>speed bar drops below the white line</b> before the next tail beat. Slow is the Greenland shark’s secret weapon!'],
    dodge: ['改進：看到 🔄 翻身就<b>先停一下</b>，等 💤 睡沉了再吸。', 'Fix: when you see 🔄, <b>wait</b>. Suck only when 💤 shows it is fast asleep.'],
    spotted: ['改進：看到 🫧 泡泡就<b>不要點畫面</b>，讓自己慢慢停下來；離那隻海豹遠一點更安全。', 'Fix: when you see 🫧 bubbles, <b>stop tapping</b> and drift to a halt. Staying away from that seal is even safer.'],
    tired: ['改進：<b>直直朝海豹游</b>（看不見的時候，跟著味道最濃的方向），不要繞路。', 'Fix: <b>head straight for the seal</b> (when you cannot see, follow the strongest smell) and do not wander.'],
  };
  const WIN = {
    nap: ['<b>一口吸進來了！</b>格陵蘭鯊一張嘴，水和獵物就被吸進去。科學家在牠們胃裡找過完整又新鮮的海豹。', '<b>Gulped in one go!</b> When a Greenland shark opens its mouth, water and prey are sucked inside. Scientists have found whole, fresh seals in their stomachs.'],
    stir: ['<b>等到牠睡沉才出手，太厲害了！</b>科學家猜海豹常在水裡睡覺，慢吞吞的格陵蘭鯊就趁這時候偷襲。', '<b>You waited until it was fast asleep. Brilliant!</b> Scientists think seals often sleep in the water, and the slow Greenland shark sneaks up on them then.'],
    blind: ['<b>用鼻子也找得到！</b>很多格陵蘭鯊眼睛上都掛著寄生蟲，可是在黑暗的深海裡，牠們本來就很靠鼻子。', '<b>You found it by smell!</b> Many Greenland sharks have parasites hanging from their eyes, but in the dark deep sea they rely on their noses anyway.'],
    night: ['<b>你是北極的時間領主！</b>慢慢來、會等待、懂得停下來——游得最慢的鯊魚就是這樣吃飽的。', '<b>You are the time lord of the Arctic!</b> Go slowly, be patient, know when to stop: that is how the slowest shark gets a meal.'],
  };
  const REC_LIST = ['slow', 'stomach', 'copepod', 'night', 'woke', 'lens'];
  const REC = {
    slow: { ico: '🐢', name: ['最慢的魚', 'The slowest fish'], how: ['過第 1 關', 'Clear level 1'], text: ['科學家在格陵蘭鯊身上綁記錄器：平常每秒只游大約 34 公分，最快大約 74 公分，尾巴大約 7 秒才擺一次。以牠的體型來說，是量過最慢的魚。', 'Scientists strapped data loggers to Greenland sharks: they usually swim only about 34 cm a second, at most about 74 cm, and beat their tails only about once every 7 seconds. For its size, it is the slowest fish ever measured.'] },
    stomach: { ico: '🦭', name: ['胃裡的海豹', 'A seal in the stomach'], how: ['過第 2 關', 'Clear level 2'], text: ['有些格陵蘭鯊的胃裡有完整又新鮮的海豹。科學家猜牠們偷襲在水裡睡覺的海豹，可是還沒有人親眼拍到。', 'Some Greenland sharks have whole, fresh seals in their stomachs. Scientists suspect they sneak up on seals sleeping in the water, but nobody has filmed it yet.'] },
    copepod: { ico: '👁️', name: ['眼睛上的房客', 'The lodger on the eye'], how: ['過第 3 關', 'Clear level 3'], text: ['一種叫 Ommatokoita 的橈足類常常咬在格陵蘭鯊的眼角膜上，可能讓牠看不清楚。不過最新研究發現，牠的眼睛在暗暗的海裡還能感光。', 'A copepod called Ommatokoita often clings to the Greenland shark’s cornea and may blur its sight. But recent research found its eyes can still sense light in the dark sea.'] },
    night: { ico: '🌌', name: ['冰下的長夜', 'The long night under the ice'], how: ['過第 4 關', 'Clear level 4'], text: ['北極的冬天，太陽好幾個月不出來。格陵蘭鯊住在冰冷的深海，從北極到北大西洋；2022 年在加勒比海貝里斯外海的深處，也抓到一隻很像格陵蘭鯊的鯊魚。', 'In the Arctic winter the Sun stays away for months. Greenland sharks live in cold, deep water from the Arctic to the North Atlantic, and in 2022 a shark that looked very like one was caught deep off Belize in the Caribbean.'] },
    woke: { ico: '💨', name: ['追不上！', 'Too fast to chase!'], how: ['被海豹發現一次', 'Get noticed once'], text: ['醒著的海豹游得比格陵蘭鯊快多了。游得這麼慢的鯊魚想吃海豹，只能偷偷來。', 'An awake seal swims far faster than a Greenland shark. A shark this slow can only get a seal by stealth.'] },
    lens: { ico: '🕰️', name: ['眼睛裡的時鐘', 'The clock in the eye'], how: ['完成第 2 個玩法', 'Finish game 2'], text: ['2016 年，科學家量了 28 隻格陵蘭鯊眼睛水晶體核心的碳-14：最大的一隻大約 392 歲，可能在 272 到 512 歲之間。', 'In 2016 scientists measured carbon-14 in the eye-lens cores of 28 Greenland sharks: the biggest was about 392 years old, probably between 272 and 512.'] },
  };

  // ---------- 文字：眼睛裡的時鐘 ----------
  const AGE_WHY = {
    50: ['如果牠只有 50 歲，就是 1960 年代出生的，眼睛核心應該有<b>炸彈碳</b>才對。可是牠沒有！', 'If it were only 50, it would have been born in the 1960s and its lens core should have <b>bomb carbon</b>. But it has none!'],
    150: ['150 歲的母鯊魚，大約才剛長到 4 公尺。牠有 5 公尺，又一年長不到 1 公分……再想想！', 'A 150-year-old female is only just about 4 m long. This one is 5 m, and they grow less than 1 cm a year… think again!'],
    400: ['<b>答對了！</b>論文估計牠大約 <b>392 歲</b>，可能在 272 到 512 歲之間。', '<b>Right!</b> The study estimated about <b>392 years</b>, probably between 272 and 512.'],
  };

  // ---------- 狀態 ----------
  let records = load('kidsci-oldshark-records', []).filter((k) => REC[k]);
  let cleared = load('kidsci-oldshark-levels', []).filter((i) => Number.isInteger(i) && M.LEVELS[i]);
  let eyeDone = !!load('kidsci-oldshark-eye', false);
  const hg = { lv: 0, s: M.start(0), stage: 'ready', result: null, tries: 1, fails: 0, demo: false, auto: false, endT: 0, note: '', noteT: 0, showRec: null, fresh: null, acc: 0, beatQ: 0, suckQ: false, tailAmp: 0, tailPh: 0, suckT: 0, eatT: 0, flee: null, lastEat: null };
  const ey = { stage: 'measure', measured: {}, tape: null, tested: {}, testing: null, testT: 0, order: [], wrong: null, wrongWhy: null, guess: null, wrongGuess: [], reveal: 0, cardT: 0, mistakes: 0 };
  const hints = {};
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); hg.fresh = id; save('kidsci-oldshark-records', records);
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
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小
  const view = { x0: -20, x1: 1020, y0: -64, y1: 586 };
  let cam = { s: 1, ox: 0, oy: 0 };
  const wideEye = () => cw / Math.max(1, ch) > 1.3;
  function viewTarget() {
    const asp = cw / Math.max(1, ch);
    if (tab === 'hunt') {
      const y0 = -64, y1 = 586, w = (y1 - y0) * asp;
      if (w >= 1040) return { x0: 500 - w / 2, x1: 500 + w / 2, y0, y1 };
      // 窄畫布：左上角有儀表板，鏡頭往左多留一點，鯊魚才不會被蓋住
      const s = hg.s, sc = ch / (y1 - y0), hud = ((narrow ? 30 : 38) * (lvNow().dark ? 4 : 3) + 38) / sc;
      const c = clamp(Math.min(s.x + Math.cos(s.h) * 70, s.x + w / 2 - hud - 60), w / 2 - 80 - hud, 1020 - w / 2);
      return { x0: c - w / 2, x1: c + w / 2, y0, y1 };
    }
    return wideEye() ? { x0: -6, x1: 1010, y0: -6, y1: 630 } : { x0: -6, x1: 612, y0: -6, y1: 630 };
  }
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, viewTarget()); fit();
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
  // 飄出來的字：一樣的字合併成一個，不一樣的往下錯開，不會疊在一起
  const floats = [];
  function floatText(text, x, y, color) {
    const box = $('#float'); if (!box) return;
    for (let i = floats.length - 1; i >= 0; i--) if (!floats[i].el.isConnected) floats.splice(i, 1);
    const same = floats.find((f) => f.text === text);
    if (same) { same.el.remove(); floats.splice(floats.indexOf(same), 1); }
    const el = document.createElement('span');
    el.textContent = text;
    el.style.left = `${clamp(sx(x), 90, cw - 90)}px`;
    let top = clamp(sy(y), 70, ch - 50);
    for (let k = 0; k < 6 && floats.some((f) => Math.abs(f.top - top) < 44); k++) top += 46;
    el.style.top = `${top}px`;
    if (color) el.style.color = color;
    box.append(el);
    const f = { text, el, top }; floats.push(f);
    setTimeout(() => { el.remove(); const i = floats.indexOf(f); if (i >= 0) floats.splice(i, 1); }, 1600);
  }

  // ---------- 粒子：泡泡、閃光、吸進嘴巴的水流、海雪、味道 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, w: rnd(6.28) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      if (p.kind === 'bubble') { p.vy -= 40 * dt; p.w += dt * 6; p.x += Math.sin(p.w) * 12 * dt; }
      else if (p.kind === 'spark') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; }
      else if (p.kind === 'swirl') { const [mx, my] = M.mouth(hg.s); p.x += (mx - p.x) * Math.min(1, dt * 7); p.y += (my - p.y) * Math.min(1, dt * 7); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'bubble') { ctx.strokeStyle = `rgba(210,240,255,${0.8 * a})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); ctx.fillStyle = `rgba(255,255,255,${0.5 * a})`; ctx.beginPath(); ctx.arc(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.3, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.fillStyle = p.col ? `rgba(${p.col},${a})` : `rgba(255,236,150,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'swirl') { ctx.strokeStyle = `rgba(200,240,255,${0.7 * a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); const [mx, my] = M.mouth(hg.s); ctx.lineTo(p.x + (mx - p.x) * 0.25, p.y + (my - p.y) * 0.25); ctx.stroke(); }
    }
  }
  const SNOW = Array.from({ length: 120 }, () => ({ x: rnd(-300, 1300), y: rnd(0, 600), r: rnd(0.8, 2.2), v: rnd(4, 10) }));
  function drawSnow(dt, current, alpha) {
    ctx.fillStyle = `rgba(220,235,245,${alpha})`;
    for (const p of SNOW) {
      p.y += p.v * dt; p.x += (current * 2.2) * dt;
      if (p.y > 600) { p.y = -4; p.x = rnd(-300, 1300); }
      if (p.x < -300) p.x += 1600; if (p.x > 1300) p.x -= 1600;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
    }
  }
  // 味道：從睡覺的海豹身上冒出來，順著海流往下游飄、越飄越散（樣子照 M.smellAt 的形狀）
  const smells = [];
  const gauss = () => { let u = 0; for (let i = 0; i < 4; i++) u += Math.random(); return (u - 2) * 1.7; };
  function stepSmell(dt) {
    const lv = M.level(hg.lv);
    if (lv.dark && hg.stage !== 'ready') {
      for (const p of hg.s.seals) {
        if (p.state !== 'sleep') continue;
        const n = dt * 14 + (Math.random() < (dt * 14) % 1 ? 1 : 0);
        for (let i = 0; i < Math.floor(n) && smells.length < 700; i++) {
          const vx = lv.current * 7 * rnd(0.85, 1.15);
          smells.push({ x: p.x + rnd(-8, 8), y: p.y + gauss() * 14, vx, vy: gauss() * 0.3 * Math.abs(vx) * 0.75, life: 16, max: 16, r: rnd(2, 4) });
        }
      }
    }
    for (let i = smells.length - 1; i >= 0; i--) {
      const p = smells[i]; p.life -= dt;
      if (p.life <= 0 || p.x < -80) { smells.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt + Math.sin(time * 2 + i) * 4 * dt;
    }
  }
  function drawSmell() {
    const [nx, ny] = M.mouth(hg.s), R = 300;
    for (const p of smells) {
      const d = Math.hypot(p.x - nx, p.y - ny); if (d > R) continue;
      const a = (1 - d / R) * Math.min(1, p.life / 3) * 0.85;
      ctx.fillStyle = `rgba(255,140,200,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
    }
  }

  // ---------- 畫鯊魚和海豹 ----------
  /** 格陵蘭鯊：(0,0) 是身體中間，鼻子朝 +x。tail 是尾巴擺動（-1～1），mouth 是嘴巴張多大（0～1）。 */
  function drawShark(x, y, h, { sc = 1, tail = 0, mouth = 0, copepod = true, glow = 0, alpha = 1 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(h); if (Math.cos(h) < 0) ctx.scale(1, -1); ctx.scale(sc, sc);
    ctx.globalAlpha = alpha;
    if (glow > 0) { ctx.fillStyle = `rgba(120,230,255,${0.18 * glow})`; ctx.beginPath(); ctx.ellipse(-8, 0, 96, 36, 0, 0, 7); ctx.fill(); }
    const body = ctx.createLinearGradient(0, -22, 0, 20);
    body.addColorStop(0, '#3f4855'); body.addColorStop(0.55, '#5f6874'); body.addColorStop(1, '#9aa0a6');
    // 尾巴（會擺）
    ctx.save(); ctx.translate(-56, 0); ctx.rotate(tail * 0.45);
    ctx.fillStyle = '#4a535f'; ctx.beginPath(); ctx.moveTo(2, -7); ctx.quadraticCurveTo(-16, -12, -36, -27); ctx.quadraticCurveTo(-30, -10, -24, -1); ctx.quadraticCurveTo(-30, 8, -30, 14); ctx.quadraticCurveTo(-14, 10, 2, 7); ctx.closePath(); ctx.fill();
    ctx.restore();
    // 鰭
    ctx.fillStyle = '#48515d';
    ctx.beginPath(); ctx.moveTo(-6, -19); ctx.lineTo(3, -30); ctx.lineTo(12, -19); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-36, -13); ctx.lineTo(-29, -22); ctx.lineTo(-21, -15); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-24, 11); ctx.lineTo(-32, 21); ctx.lineTo(-16, 13); ctx.fill();
    // 身體：胖胖的、頭圓圓的
    ctx.fillStyle = body; ctx.beginPath(); ctx.moveTo(70, 3);
    ctx.bezierCurveTo(70, -10, 52, -18, 30, -19); ctx.bezierCurveTo(6, -21, -30, -15, -58, -6);
    ctx.lineTo(-58, 6); ctx.bezierCurveTo(-30, 13, 6, 20, 30, 18); ctx.bezierCurveTo(52, 16, 70, 13, 70, 3); ctx.fill();
    // 斑點、鰓
    ctx.fillStyle = 'rgba(30,36,46,.28)'; for (const [a, b, r] of [[10, -10, 2.4], [-14, -8, 2], [22, -4, 1.6], [-34, -4, 1.8], [-2, -2, 1.5], [36, -12, 1.4]]) { ctx.beginPath(); ctx.arc(a, b, r, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(28,32,40,.55)'; ctx.lineWidth = 1.1; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(36 - k * 3.6, -5); ctx.lineTo(35 - k * 3.6, 5); ctx.stroke(); }
    // 胸鰭
    ctx.fillStyle = '#525b67'; ctx.beginPath(); ctx.moveTo(30, 11); ctx.lineTo(16, 28); ctx.lineTo(38, 14); ctx.fill();
    // 嘴巴
    if (mouth > 0.02) { ctx.fillStyle = '#1b1012'; ctx.beginPath(); ctx.ellipse(60, 9, 5 + 5 * mouth, 2 + 6 * mouth, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#e9e3d6'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(60, 9, 4 + 5 * mouth, 1.4 + 5 * mouth, 0, 0, Math.PI); ctx.stroke(); }
    else { ctx.strokeStyle = 'rgba(25,20,24,.7)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(54, 9); ctx.quadraticCurveTo(60, 12, 66, 8); ctx.stroke(); }
    // 眼睛和眼睛上的寄生蟲（橈足類）
    ctx.fillStyle = '#152029'; ctx.beginPath(); ctx.arc(53, -6, 2.8, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(120,220,210,.8)'; ctx.beginPath(); ctx.arc(53.6, -6.6, 1, 0, 7); ctx.fill();
    if (copepod) {
      const wv = Math.sin(time * 3) * 2;
      ctx.fillStyle = '#f3e7b6'; ctx.beginPath(); ctx.ellipse(55, -5, 2.4, 1.6, 0.3, 0, 7); ctx.fill();
      ctx.strokeStyle = '#f3e7b6'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(54, -5); ctx.quadraticCurveTo(48, -4 + d * 2 + wv * 0.5, 41, -3 + d * 3 + wv); ctx.stroke(); }
    }
    ctx.restore();
  }
  /** 環斑海豹：(0,0) 是身體中間，頭朝 +x（dir -1 朝左）。 */
  function drawSeal(x, y, { dir = 1, mode = 'sleep', alert = 0, sc = 1, rot = 0 } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(dir * sc, sc);
    const wig = mode === 'stir' ? Math.sin(time * 10) * 0.12 : mode === 'awake' || mode === 'up' ? Math.sin(time * 14) * 0.2 : 0;
    ctx.rotate(wig * 0.4);
    // 後腳
    ctx.fillStyle = '#6c717a'; ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(-54, -8 + wig * 20); ctx.lineTo(-50, 1); ctx.lineTo(-54, 9 - wig * 20); ctx.closePath(); ctx.fill();
    // 身體
    const g = ctx.createLinearGradient(0, -16, 0, 16); g.addColorStop(0, '#7b818a'); g.addColorStop(1, '#c4c7cc');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 40, 15, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(225,230,235,.55)'; ctx.lineWidth = 1.3;
    for (const [a, b, r] of [[-20, -6, 4], [-6, -8, 3.5], [8, -6, 3], [-28, 2, 3], [18, -9, 2.6]]) { ctx.beginPath(); ctx.ellipse(a, b, r, r * 0.7, 0, 0, 7); ctx.stroke(); }
    // 頭
    ctx.fillStyle = '#868c95'; ctx.beginPath(); ctx.ellipse(36, -3, 14, 12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#9ea3aa'; ctx.beginPath(); ctx.ellipse(47, 0, 6, 5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#1d2128'; ctx.beginPath(); ctx.arc(52, -1, 1.8, 0, 7); ctx.fill();
    // 眼睛：睡覺閉著、翻身半開、醒著張大
    if (mode === 'sleep') { ctx.strokeStyle = '#1d2128'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(40, -6, 3, 0.2, Math.PI - 0.2); ctx.stroke(); }
    else if (mode === 'stir') { ctx.fillStyle = '#1d2128'; ctx.beginPath(); ctx.ellipse(40, -6, 3, 1.4 + Math.abs(Math.sin(time * 3)) * 1.2, 0, 0, 7); ctx.fill(); }
    else { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(40, -6, 4, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(41.5, -6, 2.3, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(240,240,240,.7)'; ctx.lineWidth = 0.8; for (const d of [-2, 1, 4]) { ctx.beginPath(); ctx.moveTo(49, d); ctx.lineTo(60, d - 2 + d * 0.6); ctx.stroke(); }
    // 前腳
    ctx.fillStyle = '#6c717a'; ctx.beginPath(); ctx.ellipse(16, 11, 9, 3.4, 0.5 + wig * 3, 0, 7); ctx.fill();
    ctx.restore();
    // 警覺：越高，頭上的驚嘆號越清楚
    if (alert > 0.25 && (mode === 'sleep' || mode === 'stir')) { ctx.globalAlpha = clamp((alert - 0.25) * 1.6, 0, 1); ctx.fillStyle = alert > 0.7 ? '#ff6b5a' : '#ffc34d'; ctx.font = `900 ${22 + alert * 10}px system-ui`; ctx.textAlign = 'center'; ctx.fillText('!', x + dir * 30, y - 26 - alert * 6); ctx.globalAlpha = 1; }
  }
  function zzz(x, y, k) {
    ctx.font = '700 15px system-ui'; ctx.textAlign = 'center';
    for (let i = 0; i < 3; i++) { const f = (time * 0.45 + i / 3 + k * 0.17) % 1; ctx.fillStyle = `rgba(220,235,255,${0.9 * Math.sin(f * Math.PI)})`; ctx.font = `700 ${11 + f * 9}px system-ui`; ctx.fillText('z', x + f * 18 + Math.sin(f * 6) * 3, y - f * 34); }
  }

  // ---------- 玩法一：慢動作獵人 ----------
  const DT = 1 / 60;
  const CARD_OF = { nap: 'slow', stir: 'stomach', blind: 'copepod', night: 'night' };
  const lvNow = () => M.level(hg.lv);
  let alarmT = 0;
  function resetHunt() {
    Object.assign(hg, { s: M.start(hg.lv), stage: 'ready', result: null, endT: 0, noteT: 0, demo: false, auto: false, acc: 0, beatQ: 0, suckQ: false, aimT: null, tailAmp: 0, suckT: 0, flee: null, lastEat: null });
    parts.length = 0; smells.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || hg.stage === 'swim' || !M.LEVELS[i]) return;
    ac(); hg.lv = i; hg.tries = 1; hg.fails = 0; hg.showRec = null; resetHunt(); pop(560, 0.1); renderPanel();
  }
  function startHunt(demo = false) {
    if (hg.stage === 'swim') return;
    ac(); if (hg.stage !== 'ready') resetHunt();
    hg.demo = !!demo; hg.stage = 'swim'; hg.showRec = null;
    if (lvNow().dark) for (let i = 0; i < 160; i++) stepSmell(0.1);   // 味道早就飄了一段時間
    tone('sine', 220, 440, 0.4, 0.08); setRoar(0.05, 140); renderPanel();
    // 手機：讓畫面和按鈕同時看得到
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (hg.stage === 'swim') return; hg.tries++; resetHunt(); startHunt(); }
  function demo() { if (hg.stage === 'swim') return; resetHunt(); startHunt(true); }
  /** 擺一次尾巴；aim 是想去的方向（弧度），不給就照原來的方向。 */
  function tailBeat(aim) {
    if (hg.stage === 'ready') { startHunt(); return; }
    if (hg.stage !== 'swim' || hg.demo) return;
    ac(); if (aim !== undefined) hg.aimT = aim; hg.beatQ = 1;
  }
  function turn(dir) {
    if (hg.stage !== 'swim' || hg.demo) return;
    const want = dir < 0 ? -Math.PI / 2 : Math.PI / 2, a = hg.aimT ?? hg.s.aim;
    const d = Math.atan2(Math.sin(want - a), Math.cos(want - a));
    hg.aimT = a + clamp(d, -0.5, 0.5); pop(dir < 0 ? 700 : 500, 0.05);
  }
  function suck() { if (hg.stage !== 'swim' || hg.demo) return; ac(); hg.suckQ = true; }
  function say(note) { hg.note = note; hg.noteT = 2.8; }
  function onEvents(ev) {
    const s = hg.s, [mx, my] = M.mouth(s);
    for (const e of ev) {
      if (e === 'beat') {
        hg.tailAmp = 1; burst('bandpass', 420, 160, 0.45, 0.16, 0, 1.2);
        for (let i = 0; i < 4; i++) puff(s.x - Math.cos(s.h) * 90 + rnd(-6, 6), s.y - Math.sin(s.h) * 90 + rnd(-6, 6), rnd(-10, 10), rnd(-10, 10), 'bubble', rnd(2, 4), rnd(0.8, 1.4));
      } else if (e === 'loud') {
        say('loud'); burst('highpass', 2600, 900, 0.35, 0.22); floatText(T('嘩啦！太快了', 'Splash! Too fast'), s.x, s.y - 70, '#ffd2c8');
        for (let i = 0; i < 10; i++) puff(s.x + rnd(-40, 40), s.y + rnd(-20, 20), rnd(-30, 30), rnd(-30, 10), 'bubble', rnd(2, 5), rnd(0.6, 1.2));
      } else if (e === 'gulp' || e === 'close') {
        say(e); tone('sine', 300, 90, 0.35, 0.2); burst('lowpass', 600, 120, 0.4, 0.25);
        floatText(e === 'close' ? T('差一點點！', 'So close!') : T('咕嚕！吸到海水', 'Glug! Just water'), mx, my - 50, '#c8f0ff');
      } else if (e === 'eat') {
        const p = s.seals.find((q) => q.state === 'eaten' && !q.shown); if (p) { p.shown = true; hg.lastEat = { x: p.x, y: p.y, t: 0, dir: p.hx > 500 ? -1 : 1 }; }
        tone('sine', 520, 70, 0.5, 0.25); burst('lowpass', 1400, 100, 0.6, 0.35); setTimeout(() => ding(), 300);
        for (let i = 0; i < 18; i++) puff(mx + rnd(-30, 30), my + rnd(-30, 30), 0, 0, 'spark', rnd(1.5, 3), rnd(0.4, 0.9), '200,240,255');
        floatText(T('吸進來了！🦭', 'Gulp! 🦭'), mx, my - 60);
        if (s.eaten < lvNow().need) say('eat');
      } else if (e === 'stir') {
        tone('triangle', 300, 360, 0.18, 0.04);
      } else if (e === 'up') {
        say('up'); for (let k = 0; k < 3; k++) setTimeout(() => pop(900 + k * 200, 0.05), k * 120);
      } else if (e === 'win') finish('win');
      else if (['woke', 'dodge', 'spotted', 'tired'].includes(e)) finish(e);
    }
  }
  function finish(r) {
    const lv = lvNow(); hg.result = r; hg.endT = 0; stopRoar(); hg.fresh = null;
    if (r === 'win') {
      hg.stage = 'win';
      ding(); setTimeout(() => ding(), 260); boom(0.25);
      const [mx, my] = M.mouth(hg.s);
      for (let i = 0; i < 40; i++) { const a = rnd(6.28), v = rnd(40, 160); puff(mx, my, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(2, 4), rnd(0.8, 1.6), ['255,211,77', '148,223,225', '237,159,186'][i % 3]); }
      for (let i = 0; i < 24; i++) puff(mx + rnd(-50, 50), my + rnd(-20, 30), rnd(-20, 20), rnd(-40, -10), 'bubble', rnd(2, 6), rnd(1, 2));
      floatText(T('抓到了！', 'Got it!'), mx, my - 100);
      if (!hg.demo) {
        if (!cleared.includes(hg.lv)) { cleared.push(hg.lv); save('kidsci-oldshark-levels', cleared); }
        unlock(CARD_OF[lv.id]);
      }
    } else {
      hg.stage = 'fail'; hg.fails++;
      if (!hg.demo) hints[hg.lv] = true;
      const s = hg.s;
      if (r === 'tired') tone('sine', 300, 120, 0.8, 0.15);
      else {
        tone('triangle', 700, 1300, 0.18, 0.16); setTimeout(() => tone('triangle', 900, 1500, 0.16, 0.12), 150); burst('highpass', 2000, 600, 0.5, 0.25);
        if (!reduce) shake = 0.3;
        hg.flee = s.seals.filter((p) => p.state !== 'eaten').map((p) => ({ p, vx: (p.x >= s.x ? 1 : -1) * rnd(200, 260), vy: rnd(-90, -30) }));
        for (const f of hg.flee) for (let i = 0; i < 8; i++) puff(f.p.x + rnd(-20, 20), f.p.y + rnd(-10, 10), rnd(-30, 30), rnd(-30, 10), 'bubble', rnd(2, 5), rnd(0.8, 1.5));
        floatText(r === 'tired' ? T('沒力了……', 'Too tired…') : T('溜走了！', 'It got away!'), s.x, s.y - 80, '#ffd2c8');
        if (!hg.demo) unlock('woke');
      }
      if (r === 'tired') floatText(T('沒力了……', 'Too tired…'), s.x, s.y - 80, '#ffd2c8');
    }
    renderPanel();
  }
  function stepHunt(dt) {
    stepParts(dt); stepSmell(dt);
    hg.noteT = Math.max(0, hg.noteT - dt);
    hg.tailAmp *= Math.exp(-dt * 1.4); hg.tailPh += dt * (1.2 + hg.s.v * 0.16);
    hg.suckT = Math.max(0, hg.suckT - dt);
    if (hg.lastEat) hg.lastEat.t += dt;
    const s = hg.s;
    if (hg.stage === 'swim') {
      hg.acc += dt;
      while (hg.acc >= DT && hg.stage === 'swim') {
        hg.acc -= DT;
        let inp;
        if (hg.demo || hg.auto) inp = M.autopilot(s);
        else { inp = { aim: hg.aimT, beat: hg.beatQ > 0, suck: hg.suckQ }; hg.beatQ = 0; hg.suckQ = false; }
        if (inp.suck && s.cd <= 0) { hg.suckT = 0.55; const [mx, my] = M.mouth(s); for (let i = 0; i < 14; i++) { const a = rnd(6.28), r = rnd(40, 80); puff(mx + Math.cos(a) * r, my + Math.sin(a) * r, 0, 0, 'swirl', 1, rnd(0.3, 0.5)); } burst('bandpass', 900, 200, 0.4, 0.18, 0, 2); }
        const ev = M.step(s, inp, DT);
        if (ev.length) onEvents(ev);
      }
      if (hg.stage === 'swim') {
        const a = Math.max(0, ...s.seals.filter((p) => p.state === 'sleep').map((p) => p.alert));
        alarmT -= dt; if (a > 0.6 && alarmT <= 0) { alarmT = 0.55 - a * 0.2; tone('sine', 140, 110, 0.14, 0.12); }
        setRoar(0.05 + s.loud * 0.12, 140 + s.v * 6);
      }
    } else if (hg.stage === 'fail' || hg.stage === 'win') {
      hg.endT += dt;
      if (hg.flee) for (const f of hg.flee) { f.p.x += f.vx * dt; f.p.y += f.vy * dt; f.vy += 30 * dt; if (Math.random() < dt * 20) puff(f.p.x - Math.sign(f.vx) * 40, f.p.y, 0, 0, 'bubble', rnd(2, 4), 1); }
      hg.s.v *= Math.exp(-dt * 1.5); hg.s.x += Math.cos(hg.s.h) * hg.s.v * dt; hg.s.y += Math.sin(hg.s.h) * hg.s.v * dt;
    }
    updateHunt();
  }
  /** 嘴巴前的圈圈：'ok' 綠色可以吸、'stir' 紅色（牠在翻身）、'near' 白色、null 不畫。 */
  function ringState() {
    const s = hg.s, lv = lvNow(), [mx, my] = M.mouth(s);
    let best = null, bd = 1e9;
    for (const p of s.seals) { if (p.state !== 'sleep' && p.state !== 'up') continue; const d = Math.hypot(mx - p.x, my - p.y); if (d < bd) { bd = d; best = p; } }
    if (!best || bd > M.SUCK_R * 3.2) return null;
    if (bd <= M.SUCK_R) return best.state === 'up' || M.stirring(best, s.t, lv) ? 'stir' : 'ok';
    return 'near';
  }
  const VIS = { blind: 140, night: 170 };
  function drawHunt(dt) {
    const lv = lvNow(), s = hg.s, dark = lv.dark;
    // 海水
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    if (dark) { g.addColorStop(0, '#13284a'); g.addColorStop(1, '#03070f'); } else { g.addColorStop(0, '#2f7aa6'); g.addColorStop(0.5, '#164a74'); g.addColorStop(1, '#071a33'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
    // 光線
    if (!dark) { for (let i = 0; i < 6; i++) { const x = 80 + i * 170 + Math.sin(time * 0.3 + i) * 20; const lg = ctx.createLinearGradient(0, 0, 0, 420); lg.addColorStop(0, 'rgba(200,240,255,.16)'); lg.addColorStop(1, 'rgba(200,240,255,0)'); ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(x - 20, 0); ctx.lineTo(x + 24, 0); ctx.lineTo(x + 90, 420); ctx.lineTo(x - 10, 420); ctx.fill(); } }
    drawSnow(dt, lv.current, dark ? 0.28 : 0.4);
    // 冰洞的月光（最後一關）
    if (lv.breathe) for (const p of s.seals) { const lg = ctx.createLinearGradient(0, 0, 0, p.hy + 60); lg.addColorStop(0, 'rgba(190,215,255,.32)'); lg.addColorStop(1, 'rgba(190,215,255,0)'); ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(p.hx - 22, 0); ctx.lineTo(p.hx + 22, 0); ctx.lineTo(p.hx + 50, p.hy + 60); ctx.lineTo(p.hx - 50, p.hy + 60); ctx.fill(); }
    // 海豹
    const sealMode = (p) => (p.state === 'up' || p.state === 'awake' ? p.state : M.stirring(p, s.t, lv) ? 'stir' : 'sleep');
    for (const p of s.seals) {
      if (p.state === 'eaten' || (p.state === 'up' && hg.stage === 'swim')) continue;
      const m = sealMode(p), bob = m === 'sleep' ? Math.sin(time * 1.2 + p.k) * 3 : 0;
      const dir = hg.flee && hg.flee.find((f) => f.p === p) ? Math.sign(hg.flee.find((f) => f.p === p).vx) : (p.hx > s.x ? 1 : -1) * (p.k % 2 ? -1 : 1);
      const rot = m === 'up' ? (p.upT < M.UP_TIME / 2 ? -1.2 : 1.2) * dir : 0;
      drawSeal(p.x, p.y + bob, { dir, mode: m, alert: p.alert, rot });
      if (m === 'sleep' && hg.stage !== 'fail') zzz(p.x + dir * 40, p.y - 20, p.k);
    }
    // 剛吸進去的海豹：縮小飛進嘴巴
    if (hg.lastEat && hg.lastEat.t < 0.45) { const k = hg.lastEat.t / 0.45, [mx, my] = M.mouth(s); drawSeal(mix(hg.lastEat.x, mx, ease(k)), mix(hg.lastEat.y, my, ease(k)), { dir: hg.lastEat.dir, mode: 'awake', sc: 1 - k * 0.8 }); }
    drawParts();
    // 鯊魚
    const mouth = hg.suckT > 0 ? Math.sin((1 - hg.suckT / 0.55) * Math.PI) : 0;
    drawShark(s.x, s.y, s.h, { tail: Math.sin(hg.tailPh * 2.2) * (0.25 + 0.75 * hg.tailAmp), mouth, glow: hg.stage === 'swim' && s.v <= M.CALM && !hg.demo ? 0.6 + 0.4 * Math.sin(time * 5) : 0 });
    // 黑暗：只看得到身邊（眼睛上有寄生蟲、海裡又黑）
    if (dark) {
      const [ex, ey2] = [s.x + Math.cos(s.h) * 50, s.y + Math.sin(s.h) * 50], R = VIS[lv.id] * cam.s;
      screen();
      const rg = ctx.createRadialGradient(sx(ex), sy(ey2), R * 0.35, sx(ex), sy(ey2), R);
      rg.addColorStop(0, 'rgba(1,4,12,0)'); rg.addColorStop(1, lv.id === 'blind' ? 'rgba(1,4,12,.97)' : 'rgba(1,4,12,.93)');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, cw, ch);
      world();
      drawSmell();
      // 最後一關：冰洞透下來的月光，看得到海豹淡淡的影子
      if (lv.breathe) for (const p of s.seals) { if (p.state === 'eaten' || p.state === 'up') continue; ctx.globalAlpha = 0.3; drawSeal(p.x, p.y, { dir: p.k % 2 ? -1 : 1, mode: sealMode(p) }); ctx.globalAlpha = 1; }
    }
    // 冰
    ctx.fillStyle = dark ? '#5d7593' : '#dff3fb';
    ctx.beginPath(); ctx.moveTo(-700, -200); ctx.lineTo(1200, -200); ctx.lineTo(1200, 4);
    for (let x = 1200; x >= -700; x -= 20) ctx.lineTo(x, 6 + 5 * Math.sin(x * 0.031) + 3 * Math.sin(x * 0.013 + 1));
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = dark ? '#8aa3c0' : '#ffffff'; ctx.fillRect(-700, -200, 1900, 140);
    if (lv.breathe) for (const p of s.seals) { ctx.fillStyle = '#0b1a33'; ctx.beginPath(); ctx.ellipse(p.hx, -6, 26, 16, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(200,220,255,.25)'; ctx.beginPath(); ctx.ellipse(p.hx, -10, 18, 6, 0, 0, 7); ctx.fill(); }
    // 要去換氣的海豹：泡泡提醒；換氣時畫出牠看得到的範圍
    const dz = M.danger(s);
    if (dz && hg.stage === 'swim') {
      const p = dz.p;
      if (!dz.now) { if (Math.random() < dt * 14) puff(p.x + rnd(-20, 20), p.y - 14, rnd(-8, 8), -30, 'bubble', rnd(2, 4), rnd(0.8, 1.4)); label(T(`🫧 ${Math.ceil(dz.inT)}`, `🫧 ${Math.ceil(dz.inT)}`), p.x, p.y - 46, { size: 18, color: '#bfe8ff' }); }
      else {
        ctx.setLineDash([8, 8]); ctx.strokeStyle = s.v > M.STILL ? 'rgba(255,110,90,.9)' : 'rgba(255,220,150,.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(p.x, p.y, M.SEE_R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        ctx.globalAlpha = 0.85; drawSeal(p.x, p.y, { dir: p.k % 2 ? -1 : 1, mode: 'up', rot: (p.upT < M.UP_TIME / 2 ? -1.2 : 1.2) * (p.k % 2 ? -1 : 1) }); ctx.globalAlpha = 1;
        label(T('👀 換氣中，別動！', '👀 Breathing: freeze!'), p.x, Math.max(40, p.y - 60), { size: 15, color: '#ffe2a8' });
      }
    }
    // 嘴巴前的圈圈
    const rs = hg.stage === 'swim' ? ringState() : null;
    if (rs) { const [mx, my] = M.mouth(s); ctx.setLineDash([6, 5]); ctx.strokeStyle = rs === 'ok' ? '#6dff9c' : rs === 'stir' ? '#ff7a62' : 'rgba(255,255,255,.6)'; ctx.lineWidth = rs === 'ok' ? 3.2 : 2; ctx.beginPath(); ctx.arc(mx, my, M.SUCK_R, 0, 7); ctx.stroke(); ctx.setLineDash([]); if (rs === 'ok') { ctx.fillStyle = 'rgba(90,230,140,.14)'; ctx.fill(); } }
    // 文字
    const L1 = `${LEVEL_TEXT[lv.id].ico} ${T(`第 ${hg.lv + 1} 關：`, `Level ${hg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`;
    label(L1, wx(cw / 2), wy(18), { size: narrow ? 13 : 15 });
    label(T(`第 ${hg.tries} 次`, `Try ${hg.tries}`) + (lv.need > 1 ? T(`　🦭 ${s.eaten} / ${lv.need}`, `   🦭 ${s.eaten} / ${lv.need}`) : ''), wx(cw / 2), wy(38), { size: 12.5, color: '#ffd9a8' });
    if (hg.stage === 'ready') {
      const k = 0.5 + 0.5 * Math.sin(time * 4);
      if (!dark) { const p = s.seals[0]; label(T('睡覺的海豹', 'Sleeping seal'), p.x, p.y + 40, { size: 13, color: '#fff3d6' }); }
      else if (lv.id === 'blind') label(T('👁️ 眼睛上的寄生蟲', '👁️ Parasite on the eye'), s.x + 40, s.y - 48, { size: 13, color: '#f3e7b6' });
      label(T('你：格陵蘭鯊', 'You: Greenland shark'), s.x, s.y + 44, { size: 13, color: '#bfe8ff' });
      label(T('按「🦈 開始潛行」', 'Press “🦈 Start”'), wx(cw / 2), wy(ch * 0.82), { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` });
    }
    gauges();
  }
  function gauges() {
    screen();
    const lv = lvNow(), s = hg.s, dark = lv.dark, n = dark ? 4 : 3;
    const h = clamp(ch * 0.22, 64, 110), x0 = 8, y0 = 50, bw = narrow ? 12 : 16, gap = narrow ? 30 : 38, w = 10 + n * gap;
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 46, 12); ctx.fill();
    const by = y0 + 24;
    const bar = (i, f, col, ico, name) => {
      const bx = x0 + 8 + i * gap + (gap - bw) / 2 - 4;
      ctx.fillStyle = '#0b1626'; ctx.fillRect(bx, by, bw, h);
      ctx.fillStyle = col; ctx.fillRect(bx, by + h - clamp(f, 0, 1) * h, bw, clamp(f, 0, 1) * h);
      ctx.font = `${narrow ? 13 : 15}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff'; ctx.fillText(ico, bx + bw / 2, y0 + 12);
      ctx.font = `700 ${narrow ? 10 : 11.5}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; ctx.fillStyle = '#c6d3e0'; ctx.fillText(name, bx + bw / 2, by + h + 12);
      return bx;
    };
    // 速度：綠色＝安靜，紅色＝太吵；白線＝隊長擺尾巴的時機
    const vf = s.v / M.VMAX, bx = bar(0, vf, s.v > M.QUIET ? '#ff6b5a' : s.v > M.CALM ? '#ffc34d' : '#5be28a', '🌊', T('速度', 'Speed'));
    ctx.fillStyle = 'rgba(90,230,140,.18)'; ctx.fillRect(bx, by + h - (M.QUIET / M.VMAX) * h, bw, (M.QUIET / M.VMAX) * h);
    ctx.fillStyle = '#ff6b5a'; ctx.fillRect(bx - 3, by + h - (M.QUIET / M.VMAX) * h - 1, bw + 6, 2);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(bx - 4, by + h - (M.CALM / M.VMAX) * h - 1.5, bw + 8, 3);
    const al = Math.max(0, ...s.seals.filter((p) => p.state === 'sleep' || p.state === 'awake').map((p) => (p.state === 'awake' ? 1 : p.alert)));
    bar(1, al, al > 0.7 ? '#ff6b5a' : al > 0.35 ? '#ffc34d' : '#94dfe1', '👂', T('海豹', 'Seal'));
    bar(2, s.energy, s.energy > 0.3 ? '#ed9fba' : '#ff6b5a', '⚡', T('力氣', 'Energy'));
    if (dark) { const [mx, my] = M.mouth(s); bar(3, M.smellAt(s, mx, my), '#ff8cc8', '👃', T('味道', 'Smell')); }
    world();
  }

  // ---------- 玩法二：眼睛裡的時鐘 ----------
  const ROWY = (k) => 112 + k * 114, TAILX = 64, PX = 0.8;   // 畫面上 1 公分＝0.8 格
  const rowOf = (id) => M.SHARKS.findIndex((k) => k.id === id);
  const num = (id) => rowOf(id) + 1;
  const scOf = (len) => (len * PX) / 162;
  /** 鯊魚的中心（畫的時候用）和眼睛的位置 */
  function sharkGeo(id) {
    const k = M.shark(id), sc = scOf(k.len), y = ROWY(rowOf(id)), cx = TAILX + 92 * sc;
    return { k, sc, y, cx, nose: TAILX + k.len * PX, ex: cx + 53 * sc, ey: y - 6 * sc };
  }
  const allDone = (obj) => M.SHARKS.every((k) => obj[k.id]);
  function tapShark(id) {
    if (!id || tab !== 'eye') return;
    ac();
    if (ey.stage === 'measure') {
      if (ey.measured[id] || ey.tape) return;
      ey.tape = { id, t: 0 }; tone('sine', 400, 900, 1.1, 0.05); renderPanel();
    } else if (ey.stage === 'lens') {
      if (ey.tested[id] || ey.testing) return;
      ey.testing = id; ey.testT = 0; ey.last = id; ey.cardT = 0; tone('sine', 300, 600, 0.3, 0.08); renderPanel();
    } else if (ey.stage === 'order') {
      if (ey.order.includes(id)) return;
      if (id === M.nextYoungest(ey.order)) {
        ey.order.push(id); ey.wrong = null; ding();
        const g = sharkGeo(id); floatText(`#${ey.order.length}`, g.nose, g.y - 30, '#7dffa6');
        if (ey.order.length === M.SHARKS.length) { ey.stage = 'age'; setTimeout(() => ding(), 220); }
      } else { ey.wrong = id; ey.wrongWhy = M.whyWrong(ey.order, id); ey.mistakes++; tone('sine', 300, 180, 0.3, 0.14); }
      renderPanel();
    }
  }
  function guessAge(a) {
    if (ey.stage !== 'age') return;
    ac(); ey.guess = a;
    if (a >= 400) {
      ey.stage = 'done'; ey.reveal = 0; eyeDone = true; save('kidsci-oldshark-eye', true); hg.fresh = null; unlock('lens');
      ding(); setTimeout(() => ding(), 240); boom(0.25);
      floatText(T('大約 392 歲！', 'About 392 years!'), wideEye() ? 815 : 300, 250);
    } else { if (!ey.wrongGuess.includes(a)) ey.wrongGuess.push(a); tone('sine', 300, 180, 0.3, 0.14); }
    renderPanel();
  }
  function resetEye() { Object.assign(ey, { stage: 'measure', measured: {}, tape: null, tested: {}, testing: null, testT: 0, order: [], wrong: null, wrongWhy: null, guess: null, wrongGuess: [], reveal: 0, cardT: 0, mistakes: 0, last: null }); parts.length = 0; renderPanel(); }
  function stepEye(dt) {
    stepParts(dt);
    ey.cardT += dt;
    if (ey.tape) {
      ey.tape.t += dt;
      if (ey.tape.t > 1.3) {
        const id = ey.tape.id; ey.measured[id] = true; ey.tape = null; pop(880, 0.1);
        const g = sharkGeo(id); floatText(T(`${g.k.len} 公分`, `${g.k.len} cm`), g.nose, g.y - 40);
        if (allDone(ey.measured)) { ey.stage = 'lens'; setTimeout(() => ding(), 200); }
        renderPanel();
      }
    }
    if (ey.testing) {
      const before = ey.testT; ey.testT += dt;
      if (before < 1.5 && ey.testT >= 1.5) { const b = M.shark(ey.testing).bomb; b ? (tone('square', 660, 880, 0.12, 0.08), setTimeout(() => tone('square', 880, 1100, 0.14, 0.08), 130)) : tone('sine', 420, 300, 0.3, 0.1); }
      if (ey.testT > 2.2) {
        ey.tested[ey.testing] = true; ey.testing = null; ey.cardT = 0;
        if (allDone(ey.tested)) { ey.stage = 'order'; setTimeout(() => ding(), 200); }
        renderPanel();
      }
    }
    if (ey.stage === 'done') ey.reveal = Math.min(1, ey.reveal + dt / 2.2);
  }
  /** 卡片要不要畫、畫在哪裡（寬螢幕在右邊，窄的時候蓋在鯊魚上面） */
  function cardBox() {
    const big = ey.stage === 'age' || ey.stage === 'done';
    if (wideEye()) return big ? { x0: 24, y0: 56, x1: 994, y1: 612, over: true } : { x0: 622, y0: 20, x1: 1002, y1: 610, over: false };
    if (big) return { x0: wx(4), y0: wy(4), x1: wx(cw - 4), y1: wy(ch - 4), over: true, px: true }; // 窄畫布：蓋滿整個畫布，字用螢幕點數排
    const show = ey.testing || (ey.stage === 'lens' && ey.last && ey.cardT < 2.6);
    return show ? { x0: 14, y0: 120, x1: 596, y1: 612, over: true } : null;
  }
  function drawLens(cx, cy, r, b, scan) {
    // 水晶體切開：一層一層像洋蔥，最中間是核心
    for (let i = 7; i >= 1; i--) { const f = i / 7; ctx.fillStyle = `rgba(${200 + 40 * (1 - f)},${225 + 20 * (1 - f)},255,${0.25 + 0.5 * (1 - f)})`; ctx.beginPath(); ctx.ellipse(cx, cy, r * f, r * f * 0.82, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(120,160,200,.45)'; ctx.lineWidth = 1; ctx.stroke(); }
    const core = r * 0.2;
    const col = scan >= 1 ? (b === 2 ? '#ff7a3d' : b === 1 ? '#ffc34d' : '#94dfe1') : '#e8f7ff';
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx, cy, core, core * 0.82, 0, 0, 7); ctx.fill();
    if (scan > 0 && scan < 1) { const yy = cy - r + scan * 2 * r; ctx.strokeStyle = 'rgba(120,255,180,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - r, yy); ctx.lineTo(cx + r, yy); ctx.stroke(); }
    if (scan >= 1 && b) for (let i = 0; i < 6; i++) { const a = time * 2 + i; ctx.fillStyle = 'rgba(255,170,80,.8)'; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * core * 1.6, cy + Math.sin(a) * core * 1.3, 2.4, 0, 7); ctx.fill(); }
  }
  function drawChart(x0, y0, w, h, mark) {
    // 碳-14 的「炸彈脈衝」：1950 年代以前平平的，1960 年代初突然變多（示意）
    ctx.fillStyle = 'rgba(11,22,38,.8)'; ctx.fillRect(x0, y0, w, h);
    const yr = (y) => x0 + ((y - 1900) / 120) * w, val = (v) => y0 + h - 10 - v * (h - 26);
    ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 3; ctx.beginPath();
    for (let y = 1900; y <= 2020; y += 1) { const X = yr(y), Y = val(M.bombPulse(y)); y === 1900 ? ctx.moveTo(X, Y) : ctx.lineTo(X, Y); }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,138,61,.15)'; ctx.fillRect(yr(1955), y0, yr(2020) - yr(1955), h);
    for (const y of [1900, 1950, 2000]) { ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(yr(y), y0 + h - 6, 1.5, 6); label(String(y), yr(y), y0 + h + 10, { size: 11, color: '#c6d3e0' }); }
    label(T('💣 1960 年代初最多', '💣 Peak: early 1960s'), yr(1963) + 6, val(1) + 4, { size: 11.5, color: '#ffc58a', align: 'left' });
    label(T('空氣裡的碳-14（示意）', 'Carbon-14 in the air (sketch)'), x0 + w / 2, y0 - 12, { size: 11.5, color: '#e6f2ff' });
    if (mark !== undefined && mark !== null) {
      const y = mark === 2 ? 1985 : mark === 1 ? 1962 : 1925, X = yr(y), Y = val(mark === 0 ? 0 : M.bombPulse(y));
      ctx.fillStyle = '#7dffa6'; ctx.beginPath(); ctx.arc(X, Y, 6, 0, 7); ctx.fill(); ctx.strokeStyle = '#06281a'; ctx.lineWidth = 2; ctx.stroke();
    }
  }
  function drawTimeline(x0, y0, w, rv) {
    const yr = (y) => x0 + ((y - 1480) / 560) * w, u = 1 / cam.s;   // u：螢幕上 1 點有多少格，字的間距用螢幕點數算
    ctx.strokeStyle = '#c6d3e0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + w, y0); ctx.stroke();
    for (const y of [1500, 1600, 1700, 1800, 1900, 2000]) { ctx.fillStyle = '#c6d3e0'; ctx.fillRect(yr(y) - 1, y0 - 6, 2, 12); label(String(y), yr(y), y0 + 14 * u, { size: 11, color: '#c6d3e0' }); }
    const ev = [[1600, T('🎭 莎士比亞寫劇本', '🎭 Shakespeare writes plays'), 1], [1903, T('✈️ 第一架飛機', '✈️ First aeroplane'), 2], [1969, T('🌕 登陸月球', '🌕 Moon landing'), 1]];
    for (const [y, t, row] of ev) { ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(yr(y), y0, 4, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,211,77,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(yr(y), y0); ctx.lineTo(yr(y), y0 - (row * 20 - 6) * u); ctx.stroke(); label(t, yr(y), y0 - (row * 20 + 2) * u, { size: narrow ? 10.5 : 12, color: '#fff3d6' }); }
    if (rv > 0) {
      const lo = M.SAMPLED - M.BIG.age - M.BIG.err, hi = M.SAMPLED - M.BIG.age + M.BIG.err, mid = M.SAMPLED - M.BIG.age;
      const k = ease(clamp(rv, 0, 1)), a = yr(mid) - (yr(mid) - yr(lo)) * k, b = yr(mid) + (yr(hi) - yr(mid)) * k, by = y0 + 26 * u, bh = 16 * u;
      ctx.fillStyle = 'rgba(125,255,166,.28)'; ctx.fillRect(a, by, b - a, bh); ctx.strokeStyle = '#7dffa6'; ctx.lineWidth = 2; ctx.strokeRect(a, by, b - a, bh);
      ctx.fillStyle = '#7dffa6'; ctx.fillRect(yr(mid) - 2, by - 4 * u, 4, bh + 8 * u);
      ctx.strokeStyle = 'rgba(125,255,166,.7)'; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(yr(mid), by + bh / 2); ctx.lineTo(yr(M.SAMPLED), by + bh / 2); ctx.lineTo(yr(M.SAMPLED), y0); ctx.stroke(); ctx.setLineDash([]);
      if (rv > 0.6) {
        label(T(`🦈 可能在這段時間出生：${lo}–${hi} 年`, `🦈 Probably born ${lo}–${hi}`), x0 + w / 2, by + bh + 14 * u, { size: narrow ? 11.5 : 13, color: '#7dffa6' });
        label(T(`最可能大約 ${mid} 年出生，${M.SAMPLED} 年被抓到時約 ${M.BIG.age} 歲`, `Most likely born about ${mid}: about ${M.BIG.age} when caught in ${M.SAMPLED}`), x0 + w / 2, by + bh + 34 * u, { size: narrow ? 10.5 : 12, color: '#e6f2ff' });
      }
    }
  }
  function drawEye() {
    sky2();
    // 尺
    ctx.fillStyle = '#e9dcc0'; ctx.fillRect(TAILX, 6, 510 * PX, 14); ctx.fillStyle = '#6b5a3c';
    for (let c = 0; c <= 500; c += 50) { ctx.fillRect(TAILX + c * PX - 1, 6, 2, c % 100 ? 6 : 10); if (c % 100 === 0) label(c === 500 ? T('5 公尺', '5 m') : String(c / 100), TAILX + c * PX + (c === 500 ? 10 : 0), 32, { size: narrow ? 10 : 11.5, color: '#e9dcc0' }); }
    const showAdult = ey.stage === 'done';
    for (const k of M.SHARKS) {
      const g = sharkGeo(k.id), row = rowOf(k.id);
      const sel = ey.testing === k.id || (ey.tape && ey.tape.id === k.id);
      const wrong = ey.wrong === k.id;
      ctx.fillStyle = sel ? 'rgba(148,223,225,.14)' : wrong ? 'rgba(255,107,90,.16)' : 'rgba(255,255,255,.035)'; ctx.fillRect(4, g.y - 54, 604, 108);
      drawShark(g.cx + (wrong ? Math.sin(time * 40) * 3 : 0), g.y + Math.sin(time * 1.3 + row) * 2, 0, { sc: g.sc, tail: Math.sin(time * 1.5 + row) * 0.4 });
      label(T(`${row + 1}號`, `#${row + 1}`), 8, g.y, { size: narrow ? 12 : 13.5, color: '#fff3d6', align: 'left' });
      // 量好的身長
      if (ey.measured[k.id]) { ctx.strokeStyle = 'rgba(233,220,192,.55)'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(TAILX, g.y + 44); ctx.lineTo(g.nose, g.y + 44); ctx.stroke(); ctx.setLineDash([]); label(T(`${k.len} 公分`, `${k.len} cm`), g.nose + 8, g.y + 44, { size: 12.5, color: '#e9dcc0', align: 'left' }); }
      // 碳-14 的檢查結果
      if (ey.tested[k.id]) label(k.bomb ? T('💣 有炸彈碳', '💣 Bomb carbon') : T('🕰️ 沒有炸彈碳', '🕰️ No bomb carbon'), g.nose + 8, g.y - 8, { size: 12.5, color: k.bomb ? '#ffc58a' : '#94dfe1', align: 'left' });
      const rank = ey.order.indexOf(k.id);
      if (rank >= 0) { ctx.fillStyle = '#7dffa6'; ctx.beginPath(); ctx.arc(g.nose + 22, g.y - 34, 13, 0, 7); ctx.fill(); label(String(rank + 1), g.nose + 22, g.y - 34, { size: 14, color: '#06281a', outline: 'rgba(0,0,0,0)' }); }
      if (showAdult && k.len >= M.MATURE.len) label(T('👑 大人了', '👑 Grown-up'), g.nose + 8, g.y + 22, { size: 12, color: '#ffd34d', align: 'left' });
      // 可以點的提示：眼睛一閃一閃
      if ((ey.stage === 'lens' && !ey.tested[k.id] && !ey.testing) || (ey.stage === 'measure' && !ey.measured[k.id] && !ey.tape)) { const a = 0.5 + 0.5 * Math.sin(time * 5 + row); if (ey.stage === 'lens') { ctx.strokeStyle = `rgba(255,211,77,${a})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(g.ex, g.ey, 9 + 4 * a, 0, 7); ctx.stroke(); } else label('👆', g.cx, g.y + 6 + a * 6, { size: 22 }); }
    }
    // 量身長的捲尺
    if (ey.tape) {
      const g = sharkGeo(ey.tape.id), k = ease(clamp(ey.tape.t / 1.1, 0, 1)), x = mix(TAILX, g.nose, k);
      ctx.fillStyle = '#ffd34d'; ctx.fillRect(TAILX, g.y + 38, x - TAILX, 10); ctx.fillStyle = '#6b5a3c'; for (let c = 0; c < (x - TAILX); c += 25) ctx.fillRect(TAILX + c, g.y + 38, 1.5, 5);
      label(T(`${Math.round(g.k.len * k)} 公分`, `${Math.round(g.k.len * k)} cm`), x + 6, g.y + 43, { size: 14, color: '#ffd34d', align: 'left' });
    }
    drawParts();
    // 卡片
    const cb = cardBox();
    canvas.parentElement.classList.toggle('cardup', !!(cb && cb.px)); // 卡片蓋滿畫布時，藏起「示意圖」小字
    if (!cb) return;
    const { x0, y0, x1, y1 } = cb, w = x1 - x0, cx = (x0 + x1) / 2;
    if (cb.px) { ctx.fillStyle = '#050b18'; ctx.fillRect(wx(0), wy(0), wx(cw) - wx(0), wy(ch) - wy(0)); } // 蓋住卡片外露出的字
    ctx.fillStyle = cb.over ? '#0a1424' : 'rgba(16,28,45,.9)'; ctx.strokeStyle = 'rgba(148,223,225,.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x0, y0, w, y1 - y0, 18); ctx.fill(); ctx.stroke();
    if (ey.stage === 'age' || ey.stage === 'done') {
      if (cb.px) {
        // 窄畫布（手機）：用螢幕點數往下排，空間夠才畫鯊魚
        const u = 1 / cam.s, H = (y1 - y0) / u, done = ey.stage === 'done' && ey.reveal > 0.8;
        label(T('🕰️ 最大的 3 號（502 公分）幾歲？', '🕰️ How old is #3, the biggest (502 cm)?'), wx((cw - 52) / 2), y0 + 22 * u, { size: narrow ? 13 : 15 });
        drawTimeline(x0 + 16 * u, y0 + 92 * u, w - 32 * u, ey.stage === 'done' ? ey.reveal : 0);
        const room = H - 200 - (done ? 56 : 0);
        if (room > 64) drawShark(cx, y0 + (196 + room / 2) * u, 0, { sc: Math.min(1.4, (room * 0.8 * u) / 60, (w - 60 * u) / 170), tail: Math.sin(time * 1.5) * 0.4 });
        if (done) {
          label(T(`👑 4 公尺以上才是大人：大約 ${M.MATURE.age} ± ${M.MATURE.err} 歲`, `👑 Grown-up once over 4 m: about ${M.MATURE.age} ± ${M.MATURE.err} years`), cx, y0 + (H - 44) * u, { size: narrow ? 11 : 13, color: '#ffd34d' });
          label(T(`${M.BIG.age} ± ${M.BIG.err} 歲：誤差很大`, `${M.BIG.age} ± ${M.BIG.err} years: a big error bar`), cx, y0 + (H - 22) * u, { size: narrow ? 11 : 12.5, color: '#c6d3e0' });
        }
        return;
      }
      label(T('🕰️ 最大的 3 號（502 公分）幾歲？', '🕰️ How old is #3, the biggest (502 cm)?'), cx, y0 + 26, { size: narrow ? 13 : 15 });
      drawTimeline(x0 + 26, y0 + 180, w - 52, ey.stage === 'done' ? ey.reveal : 0);
      drawShark(cx, y0 + (y1 - y0) * 0.72, 0, { sc: Math.min(1.4, (w - 60) / 170), tail: Math.sin(time * 1.5) * 0.4 });
      if (ey.stage === 'done' && ey.reveal > 0.8) {
        label(T(`👑 4 公尺以上才是大人：大約 ${M.MATURE.age} ± ${M.MATURE.err} 歲`, `👑 Grown-up once over 4 m: about ${M.MATURE.age} ± ${M.MATURE.err} years`), cx, y1 - 58, { size: narrow ? 11 : 13, color: '#ffd34d' });
        label(T(`${M.BIG.age} ± ${M.BIG.err} 歲：誤差很大`, `${M.BIG.age} ± ${M.BIG.err} years: a big error bar`), cx, y1 - 32, { size: narrow ? 11 : 12.5, color: '#c6d3e0' });
      }
      return;
    }
    const id = ey.testing || ey.last;
    if (ey.stage === 'measure' || !id) {
      label(T('👁️ 眼睛裡的時鐘', '👁️ The clock in the eye'), cx, y0 + 26, { size: 16 });
      drawLens(cx, y0 + 180, Math.min(110, w * 0.3), 0, 0);
      label(T('核心：出生前後就做好', 'Core: made around birth'), cx, y0 + 180, { size: 12.5, color: '#06262e', outline: 'rgba(255,255,255,.6)' });
      label(T('外層：長大時一層層包上去', 'Outer layers: added while growing'), cx, y0 + 310, { size: 12.5, color: '#e6f2ff' });
      drawChart(x0 + 24, y0 + 360, w - 48, 170, null);
      return;
    }
    const b = M.shark(id).bomb, scan = ey.testing ? clamp(ey.testT / 1.5, 0, 1) : 1;
    label(T(`${num(id)} 號的水晶體核心`, `Lens core of #${num(id)}`), cx, y0 + 26, { size: 16 });
    drawLens(cx, y0 + 170, Math.min(105, w * 0.28), b, scan);
    if (scan >= 1) {
      label(b === 2 ? T('💣 很多炸彈碳 → 1960 年代以後出生', '💣 Lots of bomb carbon → born after the 1960s') : b === 1 ? T('💣 一點點炸彈碳 → 1960 年代初出生', '💣 A little bomb carbon → born in the early 1960s') : T('🕰️ 沒有炸彈碳 → 1950 年代以前出生', '🕰️ No bomb carbon → born before the 1950s'), cx, y0 + 300, { size: narrow ? 12 : 13.5, color: b ? '#ffc58a' : '#94dfe1' });
    } else label(T('檢查碳-14……', 'Checking carbon-14…'), cx, y0 + 300, { size: 13.5, color: '#7dffa6' });
    drawChart(x0 + 24, y0 + 340, w - 48, 180, scan >= 1 ? b : null);
  }
  function sky2() {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#16304d'); g.addColorStop(1, '#0a1626');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
  }

  // ---------- 版面 ----------
  function huntTalk() {
    const lv = lvNow(), s = hg.s;
    if (hg.stage === 'ready') return L(READY[lv.id]) + (hints[hg.lv] ? T(' 記得：速度掉到<b>白線</b>以下再擺尾巴。', ' Remember: beat again only when the speed is below the <b>white line</b>.') : '');
    if (hg.stage === 'win') return hg.demo ? T('看到了嗎？<b>擺一下、等慢下來、再擺一下</b>；海豹翻身就等，睡沉了再吸。<b>換你試試看！</b>', 'See? <b>Beat once, wait to slow down, beat again</b>. Wait while the seal rolls over, and suck when it is fast asleep. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (hg.stage === 'fail') return `${L(FAIL[hg.result])} ${L(FIX[hg.result])}${hg.fresh === 'woke' ? T(' 你拿到一張<b>紀錄卡</b>！', ' You got a <b>record card</b>!') : ''}`;
    if (hg.demo) return T('看隊長示範：<b>擺一下、等慢下來、再擺一下</b>。海豹翻身就等，看到泡泡就停。', 'Watch the Captain: <b>beat once, slow down, beat again</b>. Wait while the seal rolls over, and freeze when you see bubbles.');
    const dz = M.danger(s);
    if (dz && dz.now) return T('🫧 <b>有海豹在換氣！別動！</b>不要點畫面，讓自己慢慢停下來。', '🫧 <b>A seal is breathing! Freeze!</b> Stop tapping and drift to a halt.');
    if (dz) return T(`🫧 有一隻海豹 ${Math.ceil(dz.inT)} 秒後要去換氣了，<b>準備停下來</b>。`, `🫧 A seal will go up to breathe in ${Math.ceil(dz.inT)} s. <b>Get ready to freeze.</b>`);
    if (hg.noteT > 0) {
      if (hg.note === 'loud') return T('<b>嘩啦！太快了</b>，水聲會吵到海豹。等速度慢下來再擺尾巴。', '<b>Splash! Too fast.</b> The noise disturbs the seal. Let the speed drop before the next beat.');
      if (hg.note === 'gulp') return T('<b>咕嚕！</b>吸到一大口海水。要等嘴巴前的圈圈變<b>綠色</b>才吸得到，吸空了還會發出聲音。', '<b>Glug!</b> Just a mouthful of water. Wait until the circle in front of your mouth is <b>green</b>; sucking at nothing makes a noise too.');
      if (hg.note === 'close') return T('<b>差一點點！</b>再靠近一點，圈圈變綠色再吸。', '<b>So close!</b> Get a little nearer and suck when the circle is green.');
      if (hg.note === 'eat') return T('<b>吸到一隻！</b>還要一隻。別急，慢慢來。', '<b>One down!</b> One more to go. No rush, take it slowly.');
    }
    const rs = ringState();
    if (rs === 'ok') return T('<b>就是現在！按「😮 吸！」</b>', '<b>Now! Press “😮 Suck!”</b>');
    if (rs === 'stir') return T('海豹在<b>翻身</b> 🔄，現在吸牠會躲開！<b>等一下</b>……', 'The seal is <b>rolling over</b> 🔄 and would dodge! <b>Wait</b>…');
    const near = s.seals.find((p) => p.state === 'sleep' && Math.hypot(p.x - s.x, p.y - s.y) < 220 && M.stirring(p, s.t, lv));
    if (near) return T('海豹在<b>翻身</b> 🔄，牠現在很容易醒，<b>先別動</b>。', 'The seal is <b>rolling over</b> 🔄 and wakes easily now. <b>Hold still.</b>');
    const al = Math.max(0, ...s.seals.filter((p) => p.state === 'sleep').map((p) => p.alert));
    if (al > 0.5) return T('海豹動了一下……<b>放慢</b>，讓牠再睡沉一點。', 'The seal twitched… <b>slow down</b> and let it fall back to sleep.');
    if (s.v > M.QUIET) return T('<b>太快了！</b>嘩啦嘩啦好吵！', '<b>Too fast!</b> All that splashing is noisy!');
    if (s.energy < 0.25) return T('<b>力氣快用完了！</b>直直朝海豹游。', '<b>Energy is running low!</b> Head straight for a seal.');
    if (lv.dark) { const [mx, my] = M.mouth(s), sm = M.smellAt(s, mx, my); return sm < 0.06 ? T('什麼都聞不到……試著<b>往上或往下</b>游，找粉紅色的味道。', 'Cannot smell a thing… try swimming <b>up or down</b> to find the pink smell.') : T(`聞到了！往<b>味道越來越濃</b>的地方游（👃 ${Math.round(sm * 100)}%）。`, `Got a whiff! Swim towards where the smell gets <b>stronger</b> (👃 ${Math.round(sm * 100)}%).`); }
    return s.v > M.CALM ? T('滑行中……速度掉到<b>白線</b>以下再擺下一次尾巴。', 'Gliding… wait until the speed is below the <b>white line</b> before the next beat.') : T('<b>點畫面</b>上想去的地方，擺一次尾巴。', '<b>Tap the picture</b> where you want to go to beat your tail once.');
  }
  function eyeTalk() {
    if (ey.stage === 'measure') return T('這是五隻格陵蘭鯊。牠們的骨頭軟軟的，沒有可以數的「年輪」……先<b>點每一隻鯊魚</b>，量量看有多長。', 'Here are five Greenland sharks. Their skeletons are soft, with no growth rings to count… First <b>tap each shark</b> to measure how long it is.');
    if (ey.stage === 'lens') {
      if (ey.testing) return T('檢查水晶體最中間的<b>核心</b>……', 'Checking the very centre of the lens, the <b>core</b>…');
      const id = ey.last;
      if (id) { const b = M.shark(id).bomb; const t = b === 2 ? T('<b>有很多炸彈碳！</b>1950、60 年代的核子試爆讓碳-14 突然變多，這隻是那之後才出生的。', '<b>Lots of bomb carbon!</b> Nuclear tests in the 1950s and 60s suddenly added carbon-14, and this shark was born after that.') : b === 1 ? T('<b>有一點點炸彈碳</b>：牠大概在 1960 年代初、碳-14 剛變多的時候出生。', '<b>A little bomb carbon</b>: it was probably born in the early 1960s, just as carbon-14 was rising.') : T('<b>沒有炸彈碳</b>：牠在 1950 年代以前就出生了，可能已經很老很老！', '<b>No bomb carbon</b>: it was born before the 1950s and may be very, very old!'); return allDone(ey.tested) ? t : `${t} ${T('<b>下一隻！</b>', '<b>Next one!</b>')}`; }
      return T('年紀藏在<b>眼睛</b>裡！水晶體最中間的<b>核心</b>，在鯊魚出生前後就做好，之後不會換新。<b>點閃閃的眼睛</b>，檢查核心有沒有<b>炸彈碳</b>。', 'The age is hidden in the <b>eye</b>! The <b>core</b> at the centre of the lens is made around birth and never replaced. <b>Tap a twinkling eye</b> to check the core for <b>bomb carbon</b>.');
    }
    if (ey.stage === 'order') {
      if (ey.wrong) { const got = M.shark(ey.wrong), want = M.shark(M.nextYoungest(ey.order)); return ey.wrongWhy === 'bomb' ? (want.bomb > 0 && got.bomb > 0 ? T('還不是牠！兩隻都有炸彈碳，<b>炸彈碳比較多的</b>出生得比較晚，比較年輕。', 'Not that one yet! Both have bomb carbon, and the one with <b>more</b> was born later, so it is younger.') : T('還不是牠！<b>有炸彈碳的</b>是 1960 年代以後出生的，一定比沒有炸彈碳的<b>年輕</b>。', 'Not that one yet! Sharks <b>with bomb carbon</b> were born after the 1960s, so they must be <b>younger</b> than ones without.')) : T('還不是牠！牠們都沒有炸彈碳，那就比身長：格陵蘭鯊<b>一年長不到 1 公分</b>，比較短的比較年輕。', 'Not that one yet! Neither has bomb carbon, so compare length: Greenland sharks grow <b>less than 1 cm a year</b>, so the shorter one is younger.'); }
      if (ey.order.length) return T(`對！第 ${ey.order.length} 年輕的是 ${num(ey.order[ey.order.length - 1])} 號。下一隻是誰？`, `Yes! Number ${ey.order.length} youngest is #${num(ey.order[ey.order.length - 1])}. Who is next?`);
      return T('把牠們<b>從最年輕排到最老</b>：一隻一隻點鯊魚（或下面的按鈕）。提示：先看<b>炸彈碳</b>，再看<b>身長</b>。', 'Put them <b>from youngest to oldest</b>: tap the sharks one by one (or the buttons below). Hint: look at <b>bomb carbon</b> first, then <b>length</b>.');
    }
    if (ey.stage === 'age') return ey.wrongGuess.length ? L(AGE_WHY[ey.wrongGuess[ey.wrongGuess.length - 1]]) : T('排好了！最老的是 <b>3 號</b>，有 502 公分。牠大約幾歲？', 'All in order! The oldest is <b>#3</b>, 502 cm long. About how old is it?');
    return T(`<b>你是時間偵探！</b>${L(AGE_WHY[400])}牠出生的時候，莎士比亞可能還在寫劇本！母鯊魚要長到 4 公尺以上才能生寶寶，大約 150 歲，所以只有 3 號和 5 號是大人。`, `<b>You are a time detective!</b> ${L(AGE_WHY[400])} When it was born, Shakespeare may still have been writing plays! Females can only have babies once they are over 4 m, at about 150, so only #3 and #5 are grown-ups.`);
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('格陵蘭鯊紀錄卡', 'Greenland shark record cards')}<span>${records.length} / ${REC_LIST.length}</span></h3>
      <div class="row recs">${REC_LIST.map((id) => { const R = REC[id], got = records.includes(id); return `<button type="button" data-rec="${id}" class="${got ? 'got' : 'locked'}${hg.fresh === id ? ' fresh' : ''}${hg.showRec === id ? ' on' : ''}" aria-pressed="${hg.showRec === id}"><span class="big">${got ? R.ico : '❔'}</span><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${hg.showRec ? `<p class="fact">${REC[hg.showRec].ico} ${records.includes(hg.showRec) ? L(REC[hg.showRec].text) : T(`還沒拿到。${L(REC[hg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[hg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'hunt') {
      const lv = lvNow(), top = unlockedLevel(), st = hg.stage, last = hg.lv === M.LEVELS.length - 1;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🦈 ${T('開始潛行！', 'Start sneaking!')}</button>` : ''}
        ${st === 'swim' ? `<div class="pad">
            <button class="pm" id="up" type="button" aria-label="${T('往上轉', 'Turn up')}" ${hg.demo ? 'disabled' : ''}>⤴</button>
            <button class="cta tail" id="tail" type="button" ${hg.demo ? 'disabled' : ''}>🌊 ${T('擺一下尾巴', 'Beat tail once')}</button>
            <button class="pm" id="down" type="button" aria-label="${T('往下轉', 'Turn down')}" ${hg.demo ? 'disabled' : ''}>⤵</button>
          </div>
          <button class="cta suck" id="suck" type="button" ${hg.demo ? 'disabled' : ''}>😮 ${T('吸！', 'Suck!')}</button>
          <p class="keys">${T('鍵盤：方向鍵選方向、空白鍵擺尾巴、Enter 或 S 吸；也可以直接點畫面', 'Keyboard: arrow keys to aim, Space to beat your tail, Enter or S to suck; or just tap the picture')}</p>` : ''}
        ${st === 'win' ? (hg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : !last ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[hg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[hg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再抓一次', 'Hunt again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：眼睛裡的時鐘 →', 'Next: the clock in the eye →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再抓一次', 'Hunt again')}</button>`) : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🦈 ${T('再偷偷試一次', 'Sneak again')}</button>${hg.fails >= 2 && !hg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${hg.lv === i}" ${i > top || st === 'swim' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${cleared.includes(i) ? '<i>★</i>' : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startHunt());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(hg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('eye'));
      $('#tail')?.addEventListener('click', () => tailBeat());
      $('#suck')?.addEventListener('click', suck);
      $('#up')?.addEventListener('click', () => turn(-1));
      $('#down')?.addEventListener('click', () => turn(1));
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      huntKey = ''; updateHunt();
      $('.lab')?.classList.toggle('loose', st === 'win' && last && !hg.demo);
    } else {
      const st = ey.stage, nM = Object.keys(ey.measured).length, nT = Object.keys(ey.tested).length;
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${eyeTalk()}</p></div>
        ${st !== 'age' && st !== 'done' ? `<div class="sharks" role="group" aria-label="${T('五隻鯊魚', 'Five sharks')}">${M.SHARKS.map((k) => { const r = ey.order.indexOf(k.id), m = ey.measured[k.id], t = ey.tested[k.id];
    const busy = !!(ey.tape || ey.testing), off = (st === 'measure' && (m || busy)) || (st === 'lens' && (t || busy)) || (st === 'order' && r >= 0);
    return `<button type="button" id="sh-${k.id}" data-shark="${k.id}" class="${r >= 0 ? 'pick' : ey.wrong === k.id ? 'wrong' : (st === 'measure' ? m : t) ? 'done' : ''}" ${off ? 'disabled' : ''}>${r >= 0 ? `<i>#${r + 1}</i>` : ''}<span class="big">${t ? (k.bomb ? '💣' : '🕰️') : m ? '📏' : '🦈'}</span><b>${T(`${num(k.id)} 號`, `#${num(k.id)}`)}</b><small>${m ? T(`${k.len} 公分`, `${k.len} cm`) : '? '}</small></button>`; }).join('')}</div>` : ''}
        ${st === 'age' ? `<div class="choices" role="group" aria-label="${T('大約幾歲', 'About how old')}">${M.AGE_CHOICES.map((a) => `<button type="button" data-age="${a}" class="${ey.wrongGuess.includes(a) ? 'wrong' : ''}" ${ey.wrongGuess.includes(a) ? 'disabled' : ''}><span class="big">${a === 50 ? '🧒' : a === 150 ? '🧑' : '👴'}</span>${T(`大約 ${a} 歲`, `About ${a}`)}</button>`).join('')}</div>` : ''}
        ${st === 'done' ? `<div class="result"><div class="head"><span class="big">🕰️</span><h3>${T(`大約 ${M.BIG.age} 歲`, `About ${M.BIG.age} years old`)}<small>${T(`可能在 ${M.BIG.age - M.BIG.err}–${M.BIG.age + M.BIG.err} 歲之間`, `Probably between ${M.BIG.age - M.BIG.err} and ${M.BIG.age + M.BIG.err}`)}</small></h3></div>
          <p>${T('科學家不是只看一隻：他們把 28 隻鯊魚的身長和碳-14 放在一起算，所以誤差很大，也有科學家覺得估得太高。可是不管怎麼算，牠都是已知最長壽的脊椎動物。', 'The scientists did not look at just one shark: they combined the length and carbon-14 of 28 sharks, so the error is large, and some scientists think the estimate is too high. Either way, it is the longest-lived vertebrate known.')}</p></div>
          <div class="badge"><span class="big">🔎</span><div><b>${T('時間偵探', 'Time detective')}</b><span>${ey.mistakes ? T(`排年紀錯了 ${ey.mistakes} 次，還是破案了！`, `${ey.mistakes} wrong guesses in the age order, and you still cracked it!`) : T('排年紀一次都沒錯！', 'Not a single mistake in the age order!')}</span></div></div>
          <button class="ghost" id="eyeagain" type="button">⟲ ${T('再當一次偵探', 'Be a detective again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${nM >= 5 ? 'done' : ''}">${T('量五隻鯊魚的身長', 'Measure five sharks')}<em>${nM} / 5</em></li>
          <li class="${nT >= 5 ? 'done' : ''}">${T('檢查眼睛核心的碳-14', 'Check carbon-14 in each lens core')}<em>${nT} / 5</em></li>
          <li class="${ey.order.length >= 5 ? 'done' : ''}">${T('從最年輕排到最老', 'Order them youngest to oldest')}<em>${ey.order.length} / 5</em></li>
          <li class="${st === 'done' || eyeDone ? 'done' : ''}">${T('猜出最大的一隻幾歲', 'Guess the age of the biggest')}</li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-shark]').forEach((b) => { b.onclick = () => tapShark(b.dataset.shark); });
      panel.querySelectorAll('[data-age]').forEach((b) => { b.onclick = () => guessAge(+b.dataset.age); });
      $('#eyeagain')?.addEventListener('click', resetEye);
      $('.lab')?.classList.toggle('loose', st === 'done');
      canvas?.setAttribute('aria-label', T(`五隻格陵蘭鯊排在尺的旁邊。已經量了 ${nM} 隻、檢查了 ${nT} 隻的眼睛、排好 ${ey.order.length} 隻。`, `Five Greenland sharks beside a ruler. ${nM} measured, ${nT} eyes checked, ${ey.order.length} put in order.`));
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { hg.showRec = hg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let huntKey = '';
  function updateHunt() {
    if (tab !== 'hunt' || !$('#talk')) return;
    const s = hg.s, talk = huntTalk(), rs = hg.stage === 'swim' ? ringState() : null, calm = s.v <= M.CALM;
    const key = `${talk}|${rs}|${calm}|${hg.stage}`;
    if (key === huntKey) return; huntKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#suck')?.classList.toggle('alert', rs === 'ok');
    const tb = $('#tail');
    if (tb) { tb.classList.toggle('wait', !calm); tb.innerHTML = calm ? `🌊 ${T('擺一下尾巴', 'Beat tail once')}` : `⏳ ${T('滑行中…', 'Gliding…')}`; }
    canvas?.setAttribute('aria-label', T(`冰下的海裡，格陵蘭鯊和睡覺的海豹。${L(LEVEL_TEXT[lvNow().id].name)}：速度 ${Math.round(s.v)}、力氣 ${Math.round(s.energy * 100)}%、抓到 ${s.eaten} 隻。`, `Under the ice, a Greenland shark and sleeping seals. ${L(LEVEL_TEXT[lvNow().id].name)}: speed ${Math.round(s.v)}, energy ${Math.round(s.energy * 100)}%, ${s.eaten} caught.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (hg.stage === 'swim') resetHunt();
    tab = next; stopRoar(); canvas.parentElement.classList.remove('cardup'); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'hunt' ? 'none' : 'manipulation';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('深海的時間領主', 'Time lord of the deep')}</p>
          <h1>${T('400 歲的<em>慢動作鯊魚</em>', 'The 400-year-old <em>slow-motion shark</em>')}</h1>
          <p class="sub">${T('格陵蘭鯊游得跟小寶寶爬一樣慢，卻抓得到海豹；牠的年紀，藏在眼睛裡。', 'The Greenland shark swims about as slowly as a baby crawls, yet it catches seals, and its age is hidden in its eyes.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="hunt" aria-selected="${tab === 'hunt'}"><span class="n">1</span><span class="t"><span class="e">🦈 </span>${T('慢動作獵人', 'Slow-motion hunter')}<small>${T('慢慢靠近、一口吸進來', 'Creep up, then gulp')}</small></span></button>
          <button type="button" role="tab" data-tab="eye" aria-selected="${tab === 'eye'}"><span class="n">2</span><span class="t"><span class="e">👁️ </span>${T('眼睛裡的時鐘', 'The clock in the eye')}<small>${T('用碳-14 排出年紀', 'Use carbon-14 to find ages')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('北極的海', 'Arctic sea')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('格陵蘭鯊的三個祕密', 'Three Greenland shark secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🕰️</div><h3>${T('眼睛裡的時鐘', 'A clock in the eye')}</h3><p>${T('水晶體最中間的核心，在鯊魚出生前後就做好，之後不會換新。1950、60 年代的核子試爆讓空氣裡的碳-14 突然變多，像蓋了一個時間印章：核心裡有這個印章的，就是那之後才出生的。', 'The core at the centre of the eye lens forms around birth and is never replaced. Nuclear tests in the 1950s and 60s suddenly added carbon-14 to the air, like a time stamp: a shark with that stamp in its lens core was born after the tests.')}</p></article>
            <article><div class="ico">🐢</div><h3>${T('150 歲才長大', 'Grown up at 150')}</h3><p>${T('格陵蘭鯊一年長不到 1 公分。母鯊魚要長到 4 公尺以上才能生寶寶，算起來大約要 150 歲（論文估計 156 ± 22 歲）。', 'Greenland sharks grow less than 1 cm a year. Females can only have babies once they are over 4 m long, at roughly 150 years old (the study estimated 156 ± 22).')}</p></article>
            <article><div class="ico">🧪</div><h3>${T('有毒的肉', 'Poisonous meat')}</h3><p>${T('牠的肉裡有很多 TMAO 和尿素，可能幫牠在又冷又深的海裡保護身體。新鮮的肉不能吃，據說會讓人和狗像喝醉一樣不舒服（「鯊魚醉」）；冰島人要把肉發酵、晾乾好幾個月才吃。', 'Its flesh is full of TMAO and urea, which may protect its body in the cold, deep sea. Fresh meat is poisonous and is said to make people and dogs ill as if drunk (“shark drunk”). In Iceland the meat is fermented and hung to dry for months before it is eaten.')}</p></article>
          </div>
          <p class="more">${T('格陵蘭鯊大多住在北極和北大西洋冰冷的深海，越往南住得越深。牠們要很久很久才能長大、生寶寶，被漁網誤抓太多就很難恢復；科學家也在研究牠的基因，想找出長壽的祕密。', 'Greenland sharks mostly live in the cold, deep water of the Arctic and North Atlantic, and the further south they are, the deeper they live. They take a very long time to grow up and have babies, so they recover slowly if too many are caught by mistake in fishing nets. Scientists are also studying their genes to learn the secret of their long lives.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：400 歲的壽命、眼睛裡的原子彈指紋、150 歲才長大、慢動作的睡夢殺手、眼睛上的寄生蟲，還有「鯊魚醉」。', 'This experiment game goes with this episode of Science Good Listen: a 400-year lifespan, the atomic-bomb fingerprint in its eyes, growing up at 150, the slow-motion sleep ambusher, the parasite on its eyes and “shark drunk”.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的深海島聽故事', 'Listen on Deep Sea Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); huntKey = '';
    canvas.style.touchAction = tab === 'hunt' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      const r = canvas.getBoundingClientRect(), x = wx(e.clientX - r.left), y = wy(e.clientY - r.top);
      if (tab === 'hunt') {
        if (hg.stage === 'ready') { startHunt(); return; }
        if (hg.stage === 'swim' && !hg.demo) tailBeat(Math.atan2(y - hg.s.y, x - hg.s.x));
      } else {
        // 點到哪一排的鯊魚（卡片蓋住的地方不算）
        const cb = cardBox(); if (cb && x >= cb.x0 && x <= cb.x1 && y >= cb.y0 && y <= cb.y1) return;
        const k = M.SHARKS.find((q) => { const g = sharkGeo(q.id); return Math.abs(y - g.y) < 58 && x > 0 && x < 610; });
        if (k) tapShark(k.id);
      }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：方向鍵選方向、空白鍵擺尾巴、Enter 或 S 吸
  const AIM_KEYS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const held = {};
  window.addEventListener('keydown', (e) => {
    if (tab !== 'hunt' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (hg.stage === 'swim' && !hg.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec], .pad button, #suck')) return;
      if (AIM_KEYS[e.key]) { held[e.key] = true; let ax = 0, ay = 0; for (const k in held) if (held[k]) { ax += AIM_KEYS[k][0]; ay += AIM_KEYS[k][1]; } if (ax || ay) hg.aimT = Math.atan2(ay, ax); e.preventDefault(); }
      else if (e.key === ' ') { if (!e.repeat) tailBeat(); e.preventDefault(); }
      else if (e.key === 'Enter' || e.key === 's' || e.key === 'S') { if (!e.repeat) suck(); e.preventDefault(); }
    } else if (hg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startHunt(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (AIM_KEYS[e.key]) held[e.key] = false; });
  window.addEventListener('blur', () => { for (const k in held) held[k] = false; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 5);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'hunt') { stepHunt(dt); drawHunt(dt); } else { stepEye(dt); drawEye(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared.length) { hg.lv = unlockedLevel(); hg.s = M.start(hg.lv); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__oldshark = { hg, ey, M, startHunt, retry, demo, tailBeat, turn, suck, selectLevel, setTab, tapShark, guessAge, resetEye, hints, play(i) { if (i !== undefined) hg.lv = i; resetHunt(); hg.auto = true; startHunt(); }, get records() { return records; }, get cleared() { return cleared; }, get cam() { return cam; } };
})();
