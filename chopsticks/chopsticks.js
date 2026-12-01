'use strict';
// 用筷子夾火箭——點火減速、對準、夾！（筷子夾火箭），再比一比用一次就丟和回收再飛（丟掉還是回收）。規則和數字來自 chopsticks-model.js。
(() => {
  const C = window.CONFIG, M = window.ChopsticksModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'catch';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const fmt = (n) => Math.round(n).toLocaleString(lang ? 'en-US' : 'zh-TW');
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    booster: { ico: '🚀', name: ['助推器回家', 'Booster home'], short: ['助推器', 'Booster'] },
    wind: { ico: '💨', name: ['有側風', 'Crosswind'], short: ['有風', 'Windy'] },
    ship: { ico: '🛸', name: ['星艦從太空回來', 'Starship from space'], short: ['星艦', 'Starship'] },
  };
  const READY = {
    booster: ['超重型助推器把星艦送上天，現在要回家了！<b>按住 🔥 點火</b>讓它慢下來，等上面的黃色小釘子掉進<b>綠框</b>，再按<b>🥢 夾！</b>', 'The Super Heavy booster has sent Starship on its way and is coming home! <b>Hold 🔥 Fire</b> to slow it down, and when the yellow pins near the top drop into the <b>green box</b>, press <b>🥢 Catch!</b>'],
    wind: ['今天有<b>側風</b>，會把火箭吹歪。用 <b>◀ ▶</b> 小噴嘴把它推回兩支筷子的正中間。', 'There is a <b>crosswind</b> today that pushes the rocket sideways. Use the <b>◀ ▶</b> side jets to push it back into the middle of the chopsticks.'],
    ship: ['這次是<b>星艦</b>，剛繞地球回來！它會先<b>躺著</b>往下掉，讓空氣幫忙減速。快到的時候<b>點火</b>，它會翻身站直，再夾！', 'This time it is <b>Starship</b>, back from going around the Earth! It falls <b>lying flat</b> first so the air slows it down. Near the bottom, <b>fire the engines</b> and it flips upright. Then catch it!'],
  };
  const FAIL = {
    fast: ['<b>太快了，撞壞了！</b>筷子只接得住慢慢來的火箭。', '<b>Too fast, it smashed!</b> The chopsticks can only catch a rocket that comes in slowly.'],
    fuel: ['<b>燃料用完了！</b>太早點火，還在高高的地方就把燃料燒光，最後只好掉下來。', '<b>Out of fuel!</b> The engines fired too early and burned all the fuel high up, so in the end it fell.'],
    miss: ['<b>沒對準，擦過去了！</b>火箭要在兩支筷子的正中間才夾得住。', '<b>Not lined up, it scraped past!</b> The rocket has to be right between the two chopsticks.'],
    late: ['<b>錯過時機了！</b>火箭已經慢下來，卻從筷子中間滑下去。', '<b>Missed the moment!</b> The rocket had slowed down but slid between the chopsticks.'],
    away: ['<b>又飛上去了！</b>一直點火，往上推的力量比重力大，火箭就往上飛。', '<b>It flew back up!</b> Firing all the time pushes up harder than gravity pulls down, so the rocket climbs.'],
    flat: ['<b>星艦還躺著！</b>躺著是夾不住的，要先點火讓它翻身站直。', '<b>Starship is still lying flat!</b> It cannot be caught like that. Fire the engines so it flips upright first.'],
  };
  const FIX = {
    fast: ['改進：<b>早一點點火、按久一點</b>，等速度變綠色再夾。', 'Fix: <b>fire earlier and for longer</b>, and wait until the speed turns green.'],
    fuel: ['改進：等火箭掉到橘色的<b>點火線</b>附近再點火。', 'Fix: wait until the rocket reaches the orange <b>fire line</b> before firing.'],
    miss: ['改進：用 <b>◀ ▶</b> 把火箭推到綠框中間，再夾。', 'Fix: use <b>◀ ▶</b> to push the rocket into the middle of the green box, then catch.'],
    late: ['改進：小釘子一進綠框，<b>馬上按「夾！」</b>。', 'Fix: as soon as the pins enter the green box, <b>press “Catch!” straight away</b>.'],
    away: ['改進：速度變慢就<b>放開</b>，掉一點再點一下。', 'Fix: <b>let go</b> once it is slow, let it drop a little, then tap again.'],
    flat: ['改進：快到點火線的時候<b>按住點火</b>，看它翻身。', 'Fix: <b>hold Fire</b> as it reaches the fire line and watch it flip.'],
  };
  const CAUGHT = {
    booster: ['<b>夾住了！</b>就像 2024 年 10 月 13 日，發射塔第一次用筷子夾住助推器。不用伸腳、直接放回發射台，很快又能再飛！', '<b>Caught!</b> Just like 13 October 2024, when the launch tower caught a booster with its chopsticks for the first time. No legs needed, and it goes straight back on the launch mount to fly again soon!'],
    wind: ['<b>有風也夾得住！</b>你是真正的發射指揮。最後一關：夾住從太空回來的星艦。', '<b>Caught, even in the wind!</b> You are real launch control. Last level: catch Starship coming home from space.'],
    ship: ['<b>你夾住星艦了！</b>2026 年 11 月 14 日，星艦繞地球 14 圈、飛了大約 22 小時回來，第一次被筷子夾住。', '<b>You caught Starship!</b> On 14 November 2026, Starship came back after going around the Earth 14 times in about 22 hours and was caught by the chopsticks for the first time.'],
  };
  const LOOP = [['🚀', '飛', 'Fly'], ['💥', '出問題', 'Problem'], ['🔍', '找原因', 'Find why'], ['🔧', '改', 'Fix'], ['🔁', '再飛', 'Fly again']];
  const REC = {
    f9: { ico: '🛬', name: ['獵鷹九號回到地面', 'Falcon 9 lands'], text: ['送東西上太空的火箭，第一次讓第一節飛回地面、站好降落。', 'For the first time, the first stage of a rocket that carried satellites to orbit flew back and landed standing up.'], how: ['飛滿 10 次', 'Fly 10 times'] },
    ift1: { ico: '💥', name: ['星艦第一次試飛', "Starship's first flight"], text: ['起飛後不到四分鐘就在空中炸掉。工程師找原因、改好，再飛。', 'It blew up in the sky less than four minutes after liftoff. The engineers found out why, fixed it and flew again.'], how: ['失敗一次', 'Fail once'] },
    booster: { ico: '🥢', name: ['第一次夾住助推器', 'First booster catch'], text: ['第五次試飛，發射塔「機甲哥吉拉」用筷子把超重型助推器夾在半空中。', 'On the fifth test flight, the launch tower nicknamed “Mechazilla” caught the Super Heavy booster in mid-air with its chopsticks.'], how: ['過第 1 關', 'Clear level 1'] },
    ship: { ico: '🛸', name: ['第一次夾住星艦', 'First Starship catch'], text: ['第十五次試飛，星艦繞地球 14 圈、大約 22 小時後回家，被筷子夾住。同一次的助推器卻沒能回到發射塔，工程師又有新功課了。', 'On the fifteenth test flight, Starship came home after 14 trips around the Earth in about 22 hours and was caught. The booster from that flight did not make it back to the tower, so the engineers have new homework.'], how: ['過第 3 關', 'Clear level 3'] },
  };
  const QUIZ = [
    { q: ['不伸腳、改用筷子夾，可以省下什麼？', 'Catching instead of landing on legs saves what?'],
      a: [['🦵 腳的重量：不用帶又大又重的腳，就能多載東西', '🦵 The weight of legs: no big heavy legs to carry, so it can carry more'], ['⛽ 燃料：回來的時候完全不用點火', '⛽ Fuel: it does not need to fire its engines on the way back'], ['🎨 油漆：不用替腳上漆', '🎨 Paint: no legs to paint']],
      ok: 0, why: [['沒錯！降落的腳又大又重，每次都要跟著飛上太空。不帶腳，火箭就能多載一點東西。', 'Right! Landing legs are big and heavy and would have to fly to space every time. Without them the rocket can carry a bit more.'], ['回來的時候還是要點火減速，不然會撞壞——你在第 1 個玩法試過了！', 'It still has to fire its engines to slow down, or it smashes. You tried that in the first game!'], ['不是油漆喔。想想看，腳很大、很重……', 'Not paint! Think about it: legs are big and heavy…']] },
    { q: ['被筷子夾住之後，火箭可以……', 'Once the chopsticks catch it, the rocket can…'],
      a: [['🏗️ 直接放回發射台，加燃料、檢查，很快再飛', '🏗️ Go straight back on the launch mount, refuel, get checked and fly again soon'], ['🚢 等大船從海上拖回來', '🚢 Wait for a ship to bring it back from the sea'], ['🏛️ 只能放進博物館', '🏛️ Only go into a museum']],
      ok: 0, why: [['對！發射塔就在發射台旁邊，夾住後直接放回去，省下搬運的時間。', 'Yes! The tower stands right next to the launch mount, so the rocket goes straight back on it and no time is wasted moving it.'], ['被筷子夾住就已經在發射台旁邊了，不用船去海上載。', 'When the chopsticks catch it, it is already next to the launch mount. No ship needed.'], ['它還要再飛很多次呢！', 'It still has lots more flying to do!']] },
    { q: ['2023 年星艦第一次試飛就在空中炸掉。SpaceX 怎麼做？', "In 2023 Starship blew up on its very first test flight. What did SpaceX do?"],
      a: [['🔧 找出原因、改好，再飛一次', '🔧 Find out why, fix it and fly again'], ['🛑 放棄，不做火箭了', '🛑 Give up on rockets'], ['🙈 假裝沒發生', '🙈 Pretend it never happened']],
      ok: 0, why: [['就是這樣：飛、出問題、找原因、改、再飛。2024 年夾住助推器，2026 年夾住從太空回來的星艦。', 'Exactly: fly, find the problem, work out why, fix it, fly again. In 2024 they caught a booster, and in 2026 a Starship back from space.'], ['他們沒有放棄喔！每次失敗都會找出原因。', 'They did not give up! Every failure taught them something.'], ['假裝沒發生，就學不到東西了。', 'Pretending it never happened means learning nothing.']] },
  ];
  const GUESS = [['throw', '🗑️', ['用一次就丟比較省', 'Throwing away is cheaper']], ['reuse', '♻️', ['回收再飛比較省', 'Reusing is cheaper']], ['same', '🤷', ['差不多', 'About the same']]];

  // ---------- 狀態 ----------
  let records = load('kidsci-chopsticks-records', []).filter((k) => REC[k]);
  let cleared = load('kidsci-chopsticks-levels', []).filter((i) => Number.isInteger(i) && M.LEVELS[i]);
  let costDone = load('kidsci-chopsticks-cost', {}); if (typeof costDone !== 'object' || !costDone) costDone = {};
  const cg = { lv: 0, s: M.start(0), stage: 'ready', input: { burn: false, side: 0 }, keys: { burn: false, side: 0 }, held: { burn: false, side: 0 }, result: null, tries: 1, fails: 0, hint: false, demo: false, auto: false, arm: 0, armTo: 0, armHold: 0, endT: 0, note: '', noteT: 0, showRec: null, fresh: null, gone: false, acc: 0 };
  const cost = { stage: 'guess', guess: null, n: 0, p: 1, fast: false, queue: 0, q: 0, wrong: null, picked: null, coinsT: 0, coinsR: 0, builtT: 0, builtR: 0 };
  const unlockedLevel = () => Math.min(M.LEVELS.length - 1, cleared.length ? Math.max(...cleared) + 1 : 0);
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); cg.fresh = id; save('kidsci-chopsticks-records', records);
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
  let narrow = false; // 畫布很窄（iPhone SE 320 寬）時，畫布上的字縮小、換位置
  // 畫面座標往下是正的；火箭的高度 y 往上是正的，所以畫的時候用 -y
  const VIEW = { catch: { x0: -300, x1: 300, y0: -478, y1: 250 }, cost: { x0: -500, x1: 500, y0: -300, y1: 330 } };
  const view = { ...VIEW.catch };
  let cam = { s: 1, ox: 0, oy: 0 };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wy = (py) => (py - cam.oy) / cam.s;   // 螢幕上第 py 點對應的世界座標
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, VIEW[tab]); fit();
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
  const STARS = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() * 0.55, r: rnd(0.6, 1.7), w: rnd(6.28) }));
  function sky(top, mid, low) {
    screen();
    const g = ctx.createLinearGradient(0, 0, 0, ch);
    g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
    world();
  }
  function stars(alpha) {
    screen();
    for (const s of STARS) { ctx.globalAlpha = alpha * (0.45 + 0.55 * Math.abs(Math.sin(time * 1.3 + s.w))); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * cw, s.y * ch, s.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; world();
  }
  function clouds(list, speed, alpha = 0.8) {
    ctx.fillStyle = `rgba(255,236,220,${alpha})`;
    for (const [x, y, w] of list) { const cx = ((x + time * speed + 1600) % 1600) - 800; for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 5, 0.7], [0.5, 4, 0.75]]) { ctx.beginPath(); ctx.ellipse(cx + dx * w, y + dy, w * 0.5 * k, 11 * k, 0, 0, 7); ctx.fill(); } }
  }

  // ---------- 粒子：火焰、煙、碎片、彩帶、水花 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 600) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'smoke') { p.vy -= 14 * dt; p.vx *= 1 - dt * 0.8; p.r += dt * 16; }
      else if (p.kind === 'fire') { p.vx *= 1 - dt * 2; p.vy *= 1 - dt * 2; p.r += dt * 10; }
      else if (p.kind === 'debris' || p.kind === 'drop') p.vy += 340 * dt;
      else if (p.kind === 'confetti') { p.vy += 120 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'spark') { p.vy += 200 * dt; }
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'smoke') { ctx.fillStyle = `rgba(${p.col || '200,196,205'},${0.5 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'fire') { ctx.fillStyle = a > 0.6 ? `rgba(255,244,190,${a})` : a > 0.3 ? `rgba(255,170,60,${a})` : `rgba(220,70,40,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'debris') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = `rgba(190,196,206,${Math.min(1, a * 2)})`; ctx.fillRect(-p.r, -p.r * 0.4, p.r * 2, p.r * 0.8); ctx.restore(); }
      else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,230,120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'drop') { ctx.fillStyle = `rgba(200,236,255,${Math.min(1, a * 2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function explode(x, y) {
    for (let i = 0; i < 70; i++) { const a = rnd(6.28), v = rnd(30, 230); puff(x + rnd(-14, 14), y + rnd(-40, 40), Math.cos(a) * v, Math.sin(a) * v, 'fire', rnd(5, 14), rnd(0.5, 1.2)); }
    for (let i = 0; i < 40; i++) { const a = rnd(6.28), v = rnd(10, 90); puff(x, y + rnd(-50, 50), Math.cos(a) * v, Math.sin(a) * v - 20, 'smoke', rnd(10, 22), rnd(1.6, 3.4), '70,64,72'); }
    for (let i = 0; i < 18; i++) { const a = rnd(-3.0, -0.1), v = rnd(120, 300); puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'debris', rnd(3, 8), rnd(1.4, 2.4)); }
    boom(1); if (!reduce) shake = 0.7;
  }
  function confetti(x, y) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 70; i++) { const a = rnd(-Math.PI, 0), v = rnd(80, 280); puff(x + rnd(-30, 30), y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(3, 6), rnd(1.5, 2.6), cols[i % cols.length]); }
    for (let i = 0; i < 20; i++) { const a = rnd(6.28), v = rnd(40, 140); puff(x + (i % 2 ? 21 : -21), y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(1.5, 3), rnd(0.3, 0.7)); }
  }

  // ---------- 畫火箭 ----------
  function flame(x, y, w, len) {
    const g = ctx.createLinearGradient(0, y, 0, y + len);
    g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(0.25, 'rgba(255,214,110,.95)'); g.addColorStop(0.6, 'rgba(255,128,48,.75)'); g.addColorStop(1, 'rgba(230,60,40,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x - w * 0.55, y + len * 0.45, x, y + len); ctx.quadraticCurveTo(x + w * 0.55, y + len * 0.45, x + w / 2, y); ctx.fill();
    ctx.fillStyle = 'rgba(170,220,255,.9)'; ctx.beginPath(); ctx.ellipse(x, y + 5, w * 0.32, 6, 0, 0, 7); ctx.fill();
  }
  function steel(x0, x1) {
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, '#8d949e'); g.addColorStop(0.35, '#eef1f4'); g.addColorStop(0.6, '#c9ced5'); g.addColorStop(1, '#7c838d');
    return g;
  }
  function pins() { for (const d of [-1, 1]) { ctx.fillStyle = '#ffd34d'; ctx.strokeStyle = '#7a5a0a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(d * 21, 2, 4.6, 0, 7); ctx.fill(); ctx.stroke(); } }
  function sideJet(side) {
    if (!side) return;
    const d = -side, len = 14 + rnd(8);
    ctx.fillStyle = 'rgba(235,245,255,.85)'; ctx.beginPath(); ctx.moveTo(d * 18, 20); ctx.lineTo(d * (18 + len), 14); ctx.lineTo(d * (18 + len), 26); ctx.fill();
  }
  /** 超重型助推器：(0,0) 是夾的小釘子的位置，身體往下 150 */
  function drawBooster(burn, side, flameLen) {
    ctx.fillStyle = steel(-18, 18); ctx.fillRect(-18, -22, 36, 172);
    ctx.fillStyle = '#4e545e'; ctx.fillRect(-18, -24, 36, 9);
    ctx.strokeStyle = 'rgba(90,96,106,.35)'; ctx.lineWidth = 1; for (let y = 14; y < 150; y += 17) { ctx.beginPath(); ctx.moveTo(-18, y); ctx.lineTo(18, y); ctx.stroke(); }
    for (const d of [-1, 1]) { ctx.fillStyle = '#6b717b'; ctx.fillRect(d > 0 ? 18 : -32, -12, 14, 12); ctx.strokeStyle = '#3d424a'; ctx.lineWidth = 1; for (let k = 1; k < 4; k++) { const gx = d > 0 ? 18 + k * 3.5 : -32 + k * 3.5; ctx.beginPath(); ctx.moveTo(gx, -12); ctx.lineTo(gx, 0); ctx.stroke(); } }
    ctx.fillStyle = '#3a3f47'; for (const x of [-11, 0, 11]) { ctx.beginPath(); ctx.moveTo(x - 4, 150); ctx.lineTo(x + 4, 150); ctx.lineTo(x + 6, 160); ctx.lineTo(x - 6, 160); ctx.fill(); }
    pins(); sideJet(side);
    if (burn) flame(0, 160, 30, flameLen);
  }
  /** 星艦：(0,0) 是小釘子，鼻子往上、身體往下 128；左半邊是黑色的隔熱瓦 */
  function drawShip(burn, side, flameLen) {
    ctx.fillStyle = steel(-18, 18);
    ctx.beginPath(); ctx.moveTo(-18, 128); ctx.lineTo(-18, -12); ctx.quadraticCurveTo(-16, -50, 0, -64); ctx.quadraticCurveTo(16, -50, 18, -12); ctx.lineTo(18, 128); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#20232a';
    ctx.beginPath(); ctx.moveTo(-18, 128); ctx.lineTo(-18, -12); ctx.quadraticCurveTo(-16, -50, 0, -64); ctx.lineTo(-3, -12); ctx.lineTo(-3, 128); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,96,106,.35)'; ctx.lineWidth = 1; for (let y = 16; y < 128; y += 17) { ctx.beginPath(); ctx.moveTo(-3, y); ctx.lineTo(18, y); ctx.stroke(); }
    for (const d of [-1, 1]) {
      ctx.fillStyle = d < 0 ? '#2c3038' : '#9aa1ab';
      ctx.beginPath(); ctx.moveTo(d * 17, -38); ctx.lineTo(d * 30, -22); ctx.lineTo(d * 30, -12); ctx.lineTo(d * 17, -16); ctx.fill();
      ctx.beginPath(); ctx.moveTo(d * 18, 92); ctx.lineTo(d * 34, 108); ctx.lineTo(d * 34, 126); ctx.lineTo(d * 18, 124); ctx.fill();
    }
    ctx.fillStyle = '#3a3f47'; for (const x of [-8, 8]) { ctx.beginPath(); ctx.moveTo(x - 4, 128); ctx.lineTo(x + 4, 128); ctx.lineTo(x + 6, 137); ctx.lineTo(x - 6, 137); ctx.fill(); }
    pins(); sideJet(side);
    if (burn) flame(0, 137, 26, flameLen);
  }

  // ---------- 玩法一：筷子夾火箭 ----------
  const DT = 1 / 120;
  const TOWER_X = 150, MOUNT_Y = 176, GROUND = 222;
  const lvNow = () => M.level(cg.lv);
  const hints = {};
  const ignY = M.LEVELS.map((_, i) => M.ignitionHeight(i));
  let hissT = 0;
  function resetFlight() {
    Object.assign(cg, { s: M.start(cg.lv), stage: 'ready', result: null, arm: 0, armTo: 0, armHold: 0, endT: 0, noteT: 0, demo: false, auto: false, gone: false, acc: 0 });
    cg.keys = { burn: false, side: 0 }; cg.held = { burnBtn: false, burnCv: false, side: 0 }; cg.input = { burn: false, side: 0 };
    parts.length = 0; stopRoar();
  }
  function selectLevel(i) {
    if (i > unlockedLevel() || cg.stage === 'fly' || !M.LEVELS[i]) return;
    ac(); cg.lv = i; cg.tries = 1; cg.showRec = null; resetFlight(); pop(560, 0.1); renderPanel();
  }
  function startFlight(demo = false) {
    if (cg.stage === 'fly') return;
    ac(); if (cg.stage !== 'ready') resetFlight();
    cg.demo = !!demo; cg.stage = 'fly'; cg.showRec = null;
    tone('sine', 300, 700, 0.35, 0.1); renderPanel();
    // 手機：讓畫面和按鈕同時看得到
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (cg.stage === 'fly') return; cg.tries++; resetFlight(); startFlight(); }
  function demo() { if (cg.stage === 'fly') return; resetFlight(); startFlight(true); }
  function grab() {
    if (cg.stage !== 'fly' || cg.armHold > 0) return;
    ac(); const r = M.tryCatch(cg.s); cg.armTo = 1;
    tone('square', 190, 120, 0.14, 0.12);
    if (r === 'air') { cg.armHold = 0.9; cg.note = 'air'; cg.noteT = 2.6; updateCatch(); return; }
    finish(r);
  }
  function finish(r) {
    const lv = lvNow(); cg.result = r; cg.endT = 0; stopRoar();
    cg.held = { burnBtn: false, burnCv: false, side: 0 }; cg.keys = { burn: false, side: 0 };
    cg.fresh = null;
    if (r === 'ok') {
      cg.stage = 'caught'; cg.armTo = 1; cg.s = { ...cg.s, vx: 0, vy: 0, burn: false };
      confetti(cg.s.x, -cg.s.y); ding(); setTimeout(() => ding(), 260); tone('square', 150, 90, 0.2, 0.16);
      floatText(T('夾住了！', 'Caught!'), 0, -150);
      if (!cg.demo) {
        if (!cleared.includes(cg.lv)) { cleared.push(cg.lv); save('kidsci-chopsticks-levels', cleared); }
        if (lv.id === 'booster') unlock('booster');
        if (lv.id === 'ship') unlock('ship');
      }
    } else {
      cg.stage = 'fail'; cg.fails++;
      if (!cg.demo) hints[cg.lv] = true;
      if (r === 'away') { tone('sine', 500, 1200, 0.6, 0.1); }
      else { cg.gone = true; explode(cg.s.x, -cg.s.y + 50); }
      if (!cg.demo) unlock('ift1');
    }
    renderPanel();
  }
  function stepCatch(dt) {
    stepParts(dt);
    cg.arm += (cg.armTo - cg.arm) * Math.min(1, dt * 9);
    if (cg.armHold > 0) { cg.armHold -= dt; if (cg.armHold <= 0) cg.armTo = 0; }
    cg.noteT = Math.max(0, cg.noteT - dt);
    const lv = lvNow();
    if (cg.stage === 'fly') {
      const inp = cg.demo || cg.auto ? M.autopilot(cg.s, lv) : { burn: cg.held.burnBtn || cg.held.burnCv || cg.keys.burn, side: clamp(cg.held.side + cg.keys.side, -1, 1) };
      cg.input = inp;
      cg.acc += dt;
      while (cg.acc >= DT && cg.stage === 'fly') {
        cg.acc -= DT;
        cg.s = M.step(cg.s, inp, DT, lv);
        const end = M.checkEnd(cg.s, lv);
        if (end) { finish(end); break; }
        if ((cg.demo || cg.auto) && inp.catch && cg.armHold <= 0) { grab(); break; }
      }
      if (cg.stage === 'fly') {
        const s = cg.s, ang = -Math.PI / 2 * (1 - s.up);
        if (s.burn) {
          setRoar(0.55, 260);
          const bx = s.x + Math.sin(-ang) * (lv.kind === 'ship' ? 100 : 120), by = -s.y + 40 + Math.cos(ang) * (lv.kind === 'ship' ? 100 : 120);
          if (Math.random() < dt * 40) puff(bx + rnd(-8, 8), by + rnd(20, 50), rnd(-30, 30), rnd(40, 90), 'smoke', rnd(6, 12), rnd(0.8, 1.6));
        } else setRoar(0, 200, 0.25);
        if (inp.side) { hissT -= dt; if (hissT <= 0) { hissT = 0.16; burst('highpass', 3200, 2200, 0.1, 0.035); } }
        if (lv.kind === 'ship' && s.up < 0.05 && s.t < 2.6 && Math.random() < dt * 30) puff(s.x + rnd(-70, 60), -s.y + 66 + rnd(8), rnd(-30, 30), rnd(-25, 5), 'fire', rnd(3, 6), rnd(0.2, 0.4));
      }
    } else if (cg.stage === 'caught' || cg.stage === 'fail') {
      cg.endT += dt;
      if (cg.stage === 'caught') cg.s = { ...cg.s, y: cg.s.y + (4 - cg.s.y) * Math.min(1, dt * 6) };
      if (cg.result === 'away') { cg.s = { ...cg.s, vy: Math.max(cg.s.vy, 40) + 60 * dt, burn: true }; cg.s.y += cg.s.vy * dt; }
    }
    updateCatch();
  }
  function drawTower() {
    // 發射塔（機甲哥吉拉）：鋼架、避雷針
    const top = -340;
    ctx.fillStyle = '#353a46'; ctx.fillRect(TOWER_X, top, 46, GROUND - top);
    ctx.strokeStyle = '#596173'; ctx.lineWidth = 2;
    for (let y = top; y < GROUND; y += 30) { ctx.beginPath(); ctx.moveTo(TOWER_X, y); ctx.lineTo(TOWER_X + 46, y + 30); ctx.moveTo(TOWER_X + 46, y); ctx.lineTo(TOWER_X, y + 30); ctx.moveTo(TOWER_X, y); ctx.lineTo(TOWER_X + 46, y); ctx.stroke(); }
    ctx.strokeStyle = '#2a2e38'; ctx.lineWidth = 3; ctx.strokeRect(TOWER_X, top, 46, GROUND - top);
    ctx.fillStyle = '#2a2e38'; ctx.fillRect(TOWER_X + 20, top - 46, 5, 46);
    ctx.fillStyle = `rgba(255,70,60,${0.5 + 0.5 * Math.sin(time * 4)})`; ctx.beginPath(); ctx.arc(TOWER_X + 22.5, top - 48, 4, 0, 7); ctx.fill();
    const lv = lvNow();
    if (lv.wind) { // 風向袋
      const d = Math.sign(lv.wind), flap = Math.sin(time * 8) * 3;
      ctx.fillStyle = '#ff8a3d'; ctx.beginPath(); ctx.moveTo(TOWER_X + 25, top - 30); ctx.lineTo(TOWER_X + 25 + d * 40, top - 26 + flap); ctx.lineTo(TOWER_X + 25 + d * 40, top - 20 + flap); ctx.lineTo(TOWER_X + 25, top - 16); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(TOWER_X + 25 + d * 12, top - 28, 6 * d, 10);
    }
  }
  function arm(py, open, closed) {
    const tipX = mix(-74, -58, cg.arm), tipY = mix(open, closed, cg.arm);
    const red = cg.stage === 'fail' && cg.result !== 'away' && cg.result !== 'late' ? Math.max(0, 1 - cg.endT) : 0;
    ctx.fillStyle = red ? `rgb(${200 + 55 * red},${207 - 120 * red},${216 - 140 * red})` : '#c9cfd8';
    ctx.beginPath(); ctx.moveTo(TOWER_X, py - 7); ctx.lineTo(tipX, tipY - 4); ctx.lineTo(tipX, tipY + 4); ctx.lineTo(TOWER_X, py + 7); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7b828e'; ctx.lineWidth = 1.2;
    for (let k = 0; k < 9; k++) { const u = k / 9, v = (k + 0.5) / 9, x0 = mix(TOWER_X, tipX, u), x1 = mix(TOWER_X, tipX, v), y0 = mix(py, tipY, u), y1 = mix(py, tipY, v); ctx.beginPath(); ctx.moveTo(x0, y0 - 5 * (1 - u * 0.4)); ctx.lineTo(x1, y1 + 5 * (1 - v * 0.4)); ctx.stroke(); }
    ctx.fillStyle = '#f4c26f'; ctx.beginPath(); ctx.roundRect(tipX - 6, tipY - 5, 30, 10, 4); ctx.fill();
  }
  function drawCatch() {
    const lv = lvNow(), s = cg.s;
    sky('#0a1236', '#3d3f80', '#f2a268');
    stars(0.9);
    clouds([[-500, -60, 140], [120, -20, 110], [480, -110, 90]], 6, 0.25);
    // 遠方：海和地面
    ctx.fillStyle = '#2d5d8f'; ctx.fillRect(-2000, 196, 4000, 30);
    ctx.fillStyle = 'rgba(255,220,170,.5)'; ctx.fillRect(-2000, 196, 4000, 2);
    ctx.fillStyle = '#c9a46c'; ctx.beginPath(); ctx.moveTo(-2000, 400); ctx.lineTo(-2000, GROUND + 4); for (let x = -400; x <= 400; x += 40) ctx.lineTo(x, GROUND + 2 * Math.sin(x * 0.05)); ctx.lineTo(2000, GROUND); ctx.lineTo(2000, 400); ctx.fill();
    ctx.fillStyle = '#a8865a'; ctx.fillRect(-2000, GROUND + 14, 4000, 300);
    // 遠方的儲存槽
    ctx.fillStyle = '#2b2f3c'; for (const [x, w, h] of [[226, 22, 46], [252, 16, 34], [272, 22, 56], [-250, 18, 30], [-228, 26, 40]]) { ctx.fillRect(x, GROUND - h, w, h); ctx.beginPath(); ctx.ellipse(x + w / 2, GROUND - h, w / 2, 4, 0, 0, 7); ctx.fill(); }
    // 側風
    if (lv.wind) { ctx.strokeStyle = 'rgba(220,240,255,.32)'; ctx.lineWidth = 2; const d = Math.sign(lv.wind); for (let i = 0; i < 16; i++) { const y = -440 + i * 40 + (i % 3) * 9, x = (((i * 137 + time * 170 * d) % 700) + 700) % 700 - 350; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 46 * d, y); ctx.stroke(); } }
    drawTower();
    // 發射台
    ctx.fillStyle = '#4a505c'; ctx.fillRect(-46, MOUNT_Y, 92, 10); ctx.fillStyle = '#3b404b'; for (const x of [-42, -14, 6, 34]) ctx.fillRect(x, MOUNT_Y + 10, 8, GROUND - MOUNT_Y - 10);
    ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, MOUNT_Y, 30, 4, 0, 0, 7); ctx.stroke();
    // 後面那支筷子
    arm(-8, -40, -9);
    // 點火線（失敗過一次就出現）
    if (hints[cg.lv] || cg.demo) {
      const y = -ignY[cg.lv];
      ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(255,150,60,.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-290, y); ctx.lineTo(TOWER_X - 4, y); ctx.stroke(); ctx.setLineDash([]);
      label(T('🔥 點火線', '🔥 Fire line'), 96, y - 14, { size: 13, color: '#ffc58a' });
    }
    // 綠框
    const ready = cg.stage === 'fly' && M.inBox(s) && s.up >= 0.98 && Math.abs(s.x) <= M.CATCH_X && Math.abs(s.vy) <= M.CATCH_V;
    const bad = cg.stage === 'fly' && M.inBox(s) && !ready;
    const bw = M.CATCH_X + 30, bh = M.CATCH_Y;
    ctx.fillStyle = ready ? 'rgba(90,230,140,.22)' : bad ? 'rgba(255,90,70,.16)' : 'rgba(120,230,160,.08)';
    ctx.fillRect(-bw, -bh, bw * 2, bh * 2);
    ctx.setLineDash([7, 5]); ctx.strokeStyle = ready ? '#6dff9c' : bad ? '#ff7a62' : 'rgba(140,240,170,.8)'; ctx.lineWidth = ready ? 3.5 : 2.2; ctx.strokeRect(-bw, -bh, bw * 2, bh * 2); ctx.setLineDash([]);
    // 火箭
    if (!cg.gone) {
      const ang = -Math.PI / 2 * (1 - s.up), flameLen = 48 + rnd(26);
      ctx.save(); ctx.translate(s.x, -s.y + 40); ctx.rotate(ang); ctx.translate(0, -40);
      if (lv.kind === 'ship' && s.up < 0.2 && s.t < 2.8) {
        const a = (1 - s.t / 2.8) * (1 - s.up * 5);
        const g = ctx.createRadialGradient(-30, 40, 4, -30, 40, 110);
        g.addColorStop(0, `rgba(255,190,140,${0.9 * a})`); g.addColorStop(0.4, `rgba(255,90,160,${0.5 * a})`); g.addColorStop(1, 'rgba(255,60,120,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(-34, 40, 40, 120, 0, 0, 7); ctx.fill();
      }
      const burn = s.burn && cg.stage !== 'caught';
      if (lv.kind === 'ship') drawShip(burn, cg.stage === 'fly' ? cg.input.side : 0, flameLen); else drawBooster(burn, cg.stage === 'fly' ? cg.input.side : 0, flameLen);
      ctx.restore();
    }
    // 前面那支筷子和夾具
    arm(8, 40, 11);
    ctx.fillStyle = '#262a33'; ctx.fillRect(TOWER_X - 6, -20, 58, 40); ctx.fillStyle = '#f4c26f'; ctx.fillRect(TOWER_X - 6, -20, 58, 5);
    drawParts();
    // 文字
    label(`${LEVEL_TEXT[lv.id].ico} ${T(`第 ${cg.lv + 1} 關：`, `Level ${cg.lv + 1}: `)}${L(LEVEL_TEXT[lv.id].name)}`, 0, wy(18), { size: 15 });
    label(T(`試飛第 ${cg.tries} 次`, `Test flight ${cg.tries}`), 0, wy(38), { size: 12.5, color: '#ffd9a8' });
    label(T('筷子', 'Chopsticks'), -100, 62, { size: 12.5, color: '#fff3d6' });
    label(T('發射塔', 'Launch tower'), TOWER_X + 23, narrow ? -352 + 10 / cam.s : -360 + 8, { size: narrow ? 11 : 12, color: '#d7dde6' }); // 窄螢幕：小一點、低一點，不要碰到「試飛第 N 次」
    if (lv.wind) label(lv.wind > 0 ? T('💨 側風 →', '💨 Wind →') : T('← 側風 💨', '← Wind 💨'), -170, -300, { size: 13, color: '#dff3ff' });
    if (cg.stage === 'ready') { const k = 0.5 + 0.5 * Math.sin(time * 4); label(T('按「🚀 開始降落」', 'Press “🚀 Start”'), narrow ? 12 : -40, -120, { size: narrow ? 15 : 18, color: `rgba(255,243,214,${0.55 + 0.45 * k})` }); }
    if (cg.stage === 'fly' && lv.kind === 'ship' && s.up < 0.98 && s.up > 0) label(T('翻身中……', 'Flipping…'), s.x, -s.y - 90, { size: 14, color: '#ffd9a8' });
    gauges();
  }
  function gauges() {
    screen();
    const lv = lvNow(), s = cg.s, h = clamp(ch * 0.36, 96, 210), x0 = 10, y0 = 52, w = narrow ? 70 : 88;
    const b1 = narrow ? 10 : 12, b2 = narrow ? 44 : 54, bw = narrow ? 16 : 22; // 兩支表的位置（窄螢幕縮窄）
    ctx.fillStyle = 'rgba(7,14,28,.72)'; ctx.beginPath(); ctx.roundRect(x0, y0, w, h + 52, 12); ctx.fill();
    const v = Math.abs(s.vy), vmax = 80, by = y0 + 26;
    // 速度表
    ctx.fillStyle = '#0b1626'; ctx.fillRect(x0 + b1, by, bw, h);
    ctx.fillStyle = 'rgba(80,220,120,.35)'; ctx.fillRect(x0 + b1, by + h - (M.CATCH_V / vmax) * h, bw, (M.CATCH_V / vmax) * h);
    const vf = Math.min(1, v / vmax);
    ctx.fillStyle = v <= M.CATCH_V ? '#5be28a' : v <= 30 ? '#ffc34d' : '#ff6b5a';
    ctx.fillRect(x0 + b1, by + h - vf * h, bw, vf * h);
    // 燃料表
    const ff = s.fuel / lv.fuel;
    ctx.fillStyle = '#0b1626'; ctx.fillRect(x0 + b2, by, bw, h);
    ctx.fillStyle = ff > 0.3 ? '#94dfe1' : '#ff6b5a'; ctx.fillRect(x0 + b2, by + h - ff * h, bw, ff * h);
    ctx.font = `800 ${narrow ? 13 : 15}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const c1 = x0 + b1 + bw / 2, c2 = x0 + b2 + bw / 2;
    ctx.fillStyle = v <= M.CATCH_V ? '#7dffa6' : '#fff'; ctx.fillText(`${Math.round(v)}${s.vy < -0.5 ? '↓' : s.vy > 0.5 ? '↑' : ''}`, c1, y0 + 13);
    ctx.fillStyle = '#cfe9f1'; ctx.fillText(`${Math.ceil(s.fuel)}`, c2, y0 + 13);
    ctx.font = "700 12px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif"; ctx.fillStyle = '#c6d3e0';
    if (narrow) ctx.font = "700 11px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif";
    ctx.fillText(T('速度', 'Speed'), c1, by + h + 14); ctx.fillText(T('燃料', 'Fuel'), c2, by + h + 14);
    world();
  }

  // ---------- 玩法二：丟掉還是回收 ----------
  const LAND = 150, PAD_T = -240, PAD_R = 170, FACTORY = -100, RT_X = 228;
  function miniRocket(x, bottom, ang = 0, burn = false, h = 168) {
    ctx.save(); ctx.translate(x, bottom - h / 2); ctx.rotate(ang); ctx.translate(0, h / 2);
    if (burn) flame(0, 2, 24, 46 + rnd(20));
    ctx.fillStyle = steel(-12, 12); ctx.fillRect(-12, -h + 30, 24, h - 30);
    ctx.beginPath(); ctx.moveTo(-12, -h + 30); ctx.quadraticCurveTo(-11, -h + 6, 0, -h); ctx.quadraticCurveTo(11, -h + 6, 12, -h + 30); ctx.fill();
    ctx.fillStyle = '#4e545e'; ctx.fillRect(-12, -h * 0.42, 24, 6);
    ctx.fillStyle = '#ffd34d'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * 13, -h * 0.42 - 8, 3.2, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#8e2f2a'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 12, -26); ctx.lineTo(d * 23, 0); ctx.lineTo(d * 12, 0); ctx.fill(); }
    ctx.restore();
  }
  function coinStack(x0, count, dir) {
    for (let i = 0; i < count; i++) {
      const col = Math.floor(i / 10), row = i % 10, x = x0 + dir * col * 34, y = 312 - row * 8;
      ctx.fillStyle = '#b8862a'; ctx.beginPath(); ctx.ellipse(x, y + 3, 14, 5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.ellipse(x, y, 14, 5, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#e0a93a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y, 8, 2.6, 0, 0, 7); ctx.stroke();
    }
  }
  function launch() {
    if (cost.stage !== 'fly' || cost.p < 1 || cost.n >= M.FLIGHTS) return false;
    ac(); cost.n++; cost.p = 0; cost.splashed = false; cost.caught = false; cost.sat = false;
    cost.coinsT = M.throwawayCost(cost.n); cost.coinsR = M.reuseCost(cost.n);
    cost.builtT = M.rocketsBuilt('throw', cost.n); cost.builtR = M.rocketsBuilt('reuse', cost.n);
    tone('sine', 120, 60, cost.fast ? 0.4 : 1.2, 0.3); burst('lowpass', 700, 90, cost.fast ? 0.5 : 1.6, 0.45);
    pop(980, 0.06); setTimeout(() => pop(1180, 0.06), 120);
    renderPanel();
    return true;
  }
  function launchAll() {
    if (cost.stage !== 'fly' || cost.n >= M.FLIGHTS) return;
    cost.fast = true; cost.queue = M.FLIGHTS - cost.n;
    if (cost.p >= 1) { cost.queue--; launch(); } else renderPanel();
  }
  function guess(id) { if (cost.stage !== 'guess') return; ac(); cost.guess = id; cost.stage = 'fly'; pop(640, 0.1); renderPanel(); }
  function finishFlights() {
    cost.stage = 'quiz'; cost.fast = false; cost.queue = 0;
    costDone.flights = true; save('kidsci-chopsticks-cost', costDone);
    cg.fresh = null; unlock('f9'); ding(); setTimeout(() => ding(), 240);
    floatText(T(`便宜了大約 ${M.times(M.FLIGHTS)} 倍！`, `About ${M.times(M.FLIGHTS)}× cheaper!`), 0, -120);
    renderPanel();
  }
  function answer(i) {
    if (cost.stage !== 'quiz' || cost.picked === QUIZ[cost.q].ok) return;
    ac(); cost.picked = i;
    if (i === QUIZ[cost.q].ok) { ding(); cost.wrong = null; }
    else { cost.wrong = i; tone('sine', 300, 180, 0.3, 0.14); }
    renderPanel();
  }
  function nextQuestion() {
    if (cost.stage !== 'quiz' || cost.picked !== QUIZ[cost.q].ok) return;
    cost.q++; cost.picked = null; cost.wrong = null;
    if (cost.q >= QUIZ.length) { cost.stage = 'done'; costDone.quiz = true; save('kidsci-chopsticks-cost', costDone); boom(0.25); ding(); confetti(0, -60); }
    pop(600, 0.08); renderPanel();
  }
  function resetCost() { Object.assign(cost, { stage: 'guess', guess: null, n: 0, p: 1, fast: false, queue: 0, q: 0, wrong: null, picked: null, coinsT: 0, coinsR: 0, builtT: 0, builtR: 0 }); parts.length = 0; renderPanel(); }
  function stepCost(dt) {
    stepParts(dt);
    if (cost.p >= 1) return;
    const before = cost.p;
    cost.p = Math.min(1, cost.p + dt / (cost.fast ? 0.75 : 2.8));
    const cross = (k) => before < k && cost.p >= k;
    if (cross(0.3) && !cost.fast) { floatText('🛰️', PAD_T, -250); floatText('🛰️', PAD_R, -250); pop(1320, 0.06); }
    if (cross(0.7)) { for (let i = 0; i < 26; i++) puff(-420 + rnd(-10, 10), LAND - 4, rnd(-110, 110), rnd(-260, -90), 'drop', rnd(2, 4), rnd(0.6, 1.1)); burst('bandpass', 900, 200, 0.5, 0.25); }
    if (cross(0.8)) { tone('square', 190, 120, 0.12, 0.1); for (let i = 0; i < 10; i++) puff(PAD_R + rnd(-12, 12), -8, rnd(-90, 90), rnd(-90, 20), 'spark', rnd(1.5, 3), rnd(0.3, 0.6)); }
    if (cost.p >= 1) {
      if (cost.queue > 0) { cost.queue--; launch(); }
      else if (cost.n >= M.FLIGHTS) finishFlights();
      else renderPanel();
    }
    updateCost();
  }
  function drawCost() {
    const p = cost.p, flying = p < 1;
    sky('#4f86c6', '#9cc8e8', '#f5e2c4');
    clouds([[-600, -230, 120], [-80, -180, 90], [380, -250, 110]], 8, 0.8);
    // 海和陸地
    ctx.fillStyle = '#2e78b8'; ctx.fillRect(-520, LAND - 6, 190, 40);
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -520; x <= -330; x += 10) ctx.lineTo(x, LAND - 6 + 2 * Math.sin(x * 0.08 + time * 3)); ctx.stroke();
    ctx.fillStyle = '#c9a46c'; ctx.fillRect(-330, LAND, 860, 26);
    ctx.fillStyle = '#152338'; ctx.fillRect(-2000, LAND + 26, 4000, 2000);
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.setLineDash([8, 8]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -340); ctx.lineTo(0, 330); ctx.stroke(); ctx.setLineDash([]);
    // 左邊：工廠
    ctx.fillStyle = '#7d5b4a'; ctx.fillRect(FACTORY - 40, LAND - 58, 92, 58);
    ctx.fillStyle = '#9b725c'; ctx.beginPath(); ctx.moveTo(FACTORY - 40, LAND - 58); for (let k = 0; k < 4; k++) { ctx.lineTo(FACTORY - 40 + k * 23, LAND - 78); ctx.lineTo(FACTORY - 40 + (k + 1) * 23, LAND - 58); } ctx.fill();
    ctx.fillStyle = '#5b4034'; ctx.fillRect(FACTORY + 30, LAND - 104, 12, 46);
    ctx.fillStyle = '#ffe08a'; for (const x of [-30, -8, 14]) ctx.fillRect(FACTORY + x, LAND - 40, 14, 12);
    if (flying && p > 0.72 && Math.random() < 0.3) puff(FACTORY + 36, LAND - 106, rnd(-6, 6), rnd(-50, -30), 'smoke', rnd(6, 10), rnd(1, 1.8));
    label(T('火箭工廠', 'Rocket factory'), FACTORY + 6, LAND - 122, { size: 12, color: '#fff3d6' });
    // 左邊：發射台和火箭
    ctx.fillStyle = '#4a505c'; ctx.fillRect(PAD_T - 26, LAND - 8, 52, 8); ctx.fillRect(PAD_R - 26, LAND - 8, 52, 8);
    const rise = (k) => LAND - 8 - 560 * Math.pow(clamp(k / 0.3, 0, 1), 2);
    if (!flying) miniRocket(PAD_T, LAND - 8);
    else {
      if (p < 0.32) miniRocket(PAD_T, rise(p), 0, true);
      if (p > 0.42 && p < 0.72) { const k = (p - 0.42) / 0.3; miniRocket(-420, mix(-440, LAND + 30, k * k), k * 5, false); }
      if (p > 0.74) { const k = ease(clamp((p - 0.74) / 0.24, 0, 1)); miniRocket(mix(FACTORY, PAD_T, k), LAND - 8 * k); }
    }
    // 右邊：發射塔和筷子
    ctx.fillStyle = '#353a46'; ctx.fillRect(RT_X, -200, 30, LAND - 8 + 200);
    ctx.fillStyle = '#2a2e38'; ctx.fillRect(RT_X + 13, -232, 4, 32);
    ctx.strokeStyle = '#596173'; ctx.lineWidth = 1.5; for (let y = -200; y < LAND; y += 20) { ctx.beginPath(); ctx.moveTo(RT_X, y); ctx.lineTo(RT_X + 30, y + 20); ctx.moveTo(RT_X + 30, y); ctx.lineTo(RT_X, y + 20); ctx.stroke(); }
    let rY = LAND - 8, rBurn = false, armClosed = 0;
    if (flying) {
      if (p < 0.32) { rY = rise(p); rBurn = true; }
      else if (p < 0.42) rY = -999;
      else if (p < 0.8) { const k = (p - 0.42) / 0.38; rY = mix(-440, LAND - 40, 1 - (1 - k) * (1 - k)); rBurn = true; }
      else if (p < 0.88) { rY = LAND - 40; armClosed = 1; }
      else { rY = mix(LAND - 40, LAND - 8, ease((p - 0.88) / 0.12)); armClosed = 1 - ease((p - 0.88) / 0.12); }
    }
    const armY = (rY > -900 ? rY : LAND - 8) - 168 * 0.42 - 2;
    ctx.fillStyle = '#c9cfd8'; ctx.beginPath(); ctx.moveTo(RT_X, armY - (6 + 10 * (1 - armClosed))); ctx.lineTo(PAD_R - 22, armY - 4 - 12 * (1 - armClosed)); ctx.lineTo(PAD_R - 22, armY - 12 * (1 - armClosed)); ctx.lineTo(RT_X, armY + 2 - 10 * (1 - armClosed)); ctx.fill();
    if (rY > -900) miniRocket(PAD_R, rY, 0, rBurn);
    ctx.fillStyle = '#c9cfd8'; ctx.beginPath(); ctx.moveTo(RT_X, armY + (6 + 10 * (1 - armClosed))); ctx.lineTo(PAD_R - 22, armY + 4 + 12 * (1 - armClosed)); ctx.lineTo(PAD_R - 22, armY + 10 + 12 * (1 - armClosed)); ctx.lineTo(RT_X, armY + 12 + 10 * (1 - armClosed)); ctx.fill();
    // 加油車
    ctx.fillStyle = '#e8e2d4'; ctx.beginPath(); ctx.roundRect(330, LAND - 34, 64, 26, 8); ctx.fill(); ctx.fillStyle = '#e24b3b'; ctx.fillRect(394, LAND - 30, 26, 22); ctx.fillStyle = '#7ec8ea'; ctx.fillRect(404, LAND - 27, 12, 9);
    ctx.fillStyle = '#23272f'; for (const x of [346, 378, 408]) { ctx.beginPath(); ctx.arc(x, LAND - 6, 7, 0, 7); ctx.fill(); }
    if (flying && p > 0.88) { label('⛽', PAD_R + 40, LAND - 70, { size: 22 }); label('✅', PAD_R + 40, LAND - 104, { size: 20 }); }
    drawParts();
    // 錢
    coinStack(-470, Math.ceil(cost.coinsT / 10), 1);
    coinStack(40, Math.ceil(cost.coinsR / 10), 1);
    const top = Math.max(0, sy(-300));
    label(T('🗑️ 用一次就丟', '🗑️ Throw away'), -250, wy(top + 22), { size: 17, color: '#fff' });
    label(T('♻️ 回收再飛', '♻️ Catch & reuse'), 250, wy(top + 22), { size: 17, color: '#fff' });
    label(T(`做了 ${cost.builtT} 枚火箭`, `${cost.builtT} rocket${cost.builtT === 1 ? '' : 's'} built`), -250, wy(top + 45), { size: 13, color: '#fff3d6' });
    label(T(`做了 ${cost.builtR} 枚火箭`, `${cost.builtR} rocket${cost.builtR === 1 ? '' : 's'} built`), 250, wy(top + 45), { size: 13, color: '#fff3d6' });
    label(`🪙 ${fmt(cost.coinsT)}`, -250, 206, { size: 18, color: '#ffd34d' });
    label(`🪙 ${fmt(cost.coinsR)}`, 250, 206, { size: 18, color: '#ffd34d' });
    label(T(`第 ${cost.n} / ${M.FLIGHTS} 次`, `Flight ${cost.n} / ${M.FLIGHTS}`), 0, wy(top + 72), { size: 13, color: '#e6f2ff' });
  }

  // ---------- 版面 ----------
  function catchTalk() {
    const lv = lvNow(), s = cg.s;
    if (cg.stage === 'ready') return L(READY[lv.id]) + (hints[cg.lv] ? T(' 橘色的<b>點火線</b>會幫你。', ' The orange <b>fire line</b> will help you.') : '');
    if (cg.stage === 'caught') return cg.demo ? T('看到了嗎？<b>點火、放開、再點火</b>，速度一直保持慢慢的，對準了再夾。<b>換你試試看！</b>', 'See? <b>Fire, let go, fire again</b> so it stays slow, line it up, then catch. <b>Your turn!</b>') : L(CAUGHT[lv.id]);
    if (cg.stage === 'fail') return `${L(FAIL[cg.result])} ${L(FIX[cg.result])}${cg.fresh === 'ift1' ? T(' 真的星艦第一次試飛也炸掉了，你拿到一張<b>紀錄卡</b>！', ' The real Starship blew up on its first test flight too. You got a <b>record card</b>!') : ''}`;
    if (cg.noteT > 0 && cg.note === 'air') return T('還太高，<b>夾到空氣了</b>！等黃色小釘子進了綠框再夾。', 'Too high, <b>you grabbed thin air</b>! Wait until the yellow pins are in the green box.');
    if (cg.demo) return T('看隊長示範：<b>點火、放開、再點火</b>，讓速度一直保持慢慢的，對準了再夾。', 'Watch the Captain: <b>fire, let go, fire again</b> to keep it slow, line it up, then catch.');
    const ok = M.inBox(s) && s.up >= 0.98 && Math.abs(s.x) <= M.CATCH_X && Math.abs(s.vy) <= M.CATCH_V;
    if (ok) return T('<b>就是現在！按「🥢 夾！」</b>', '<b>Now! Press “🥢 Catch!”</b>');
    if (lv.kind === 'ship' && s.up < 0.98) return s.y > ignY[cg.lv] + 40 ? T('星艦正<b>躺著</b>往下掉，空氣在幫它減速。等它掉低一點再<b>點火翻身</b>！', 'Starship is falling <b>flat</b> and the air is slowing it down. Wait a bit, then <b>fire to flip it</b>!') : T('<b>快點火</b>，讓星艦翻身站直！', '<b>Fire now</b> to flip Starship upright!');
    if (s.fuel <= 0) return T('<b>燃料用完了……</b>', '<b>Out of fuel…</b>');
    if (s.fuel < 1.6) return T('<b>燃料快用完了！</b>省著點用。', '<b>Fuel is nearly gone!</b> Use it carefully.');
    if (Math.abs(s.vy) > 30 && s.y < ignY[cg.lv] + 10 && !s.burn) return T('<b>太快了！按住點火！</b>', '<b>Too fast! Hold Fire!</b>');
    if (Math.abs(s.x) > M.CATCH_X && s.y < 220) return s.x < 0 ? T('往<b>右</b>一點 ▶', 'A bit to the <b>right</b> ▶') : T('◀ 往<b>左</b>一點', '◀ A bit to the <b>left</b>');
    if (s.vy > 2) return T('在往上飛了，<b>放開點火</b>！', 'It is going up, <b>let go of Fire</b>!');
    return T('看左上角的<b>速度表</b>：要慢到<b>綠色</b>才夾得住。', 'Watch the <b>speed meter</b> on the left: it must slow down to <b>green</b> to be caught.');
  }
  function costTalk() {
    if (cost.stage === 'guess') return T('火箭很貴！來比一比：<b>用一次就丟</b>和<b>回收再飛</b>，各飛 10 次，哪一邊花的錢比較少？<b>先猜猜看！</b>', 'Rockets are expensive! Let’s compare <b>throwing away</b> with <b>catching and reusing</b>, 10 flights each. Which costs less? <b>Make a guess first!</b>');
    if (cost.stage === 'fly') {
      if (cost.n === 0) return T('就像搭飛機：要是每飛一次就把飛機丟掉，機票會貴得嚇人！按<b>🚀 發射</b>，看看兩邊的錢怎麼變。', 'Think of a plane: if it were thrown away after every flight, tickets would cost a fortune! Press <b>🚀 Launch</b> and watch the coins.');
      return T('左邊的火箭掉進海裡，工廠要<b>再做一枚新的</b>；右邊的被筷子夾住，只要<b>加燃料、檢查</b>就能再飛。', 'On the left the rocket falls into the sea, so the factory must <b>build a new one</b>. On the right the chopsticks catch it, and it only needs <b>fuel and a check</b> to fly again.');
    }
    if (cost.stage === 'quiz') {
      const Q = QUIZ[cost.q];
      if (cost.picked === Q.ok) return L(Q.why[Q.ok]);
      if (cost.wrong !== null) return L(Q.why[cost.wrong]);
      return cost.q === 0 ? T(`算出來了！<b>回收再飛便宜了大約 ${M.times(M.FLIGHTS)} 倍。</b>那為什麼要用筷子夾，不伸腳降落呢？答答看。`, `Done! <b>Reusing is about ${M.times(M.FLIGHTS)} times cheaper.</b> So why catch it with chopsticks instead of landing on legs? Try these.`) : T('下一題！', 'Next question!');
    }
    return T('<b>你是回收工程師了！</b>火箭能一直重複使用，上太空就可能變便宜很多。NASA 還打算用改造過的星艦，把太空人送上月球。', '<b>You are a recycling engineer!</b> If rockets can fly again and again, going to space could become much cheaper. NASA also plans to use a modified Starship to land astronauts on the Moon.');
  }
  function dexHtml() {
    return `<div class="dex"><h3>${T('試飛紀錄卡', 'Test-flight record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id), d = r.date.split('-'); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${cg.fresh === r.id ? ' fresh' : ''}${cg.showRec === r.id ? ' on' : ''}" aria-pressed="${cg.showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${d[0]}/${+d[1]}/${+d[2]}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${cg.showRec ? `<p class="fact">${REC[cg.showRec].ico} ${records.includes(cg.showRec) ? L(REC[cg.showRec].text) : T(`還沒拿到。${L(REC[cg.showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[cg.showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'catch') {
      const lv = lvNow(), top = unlockedLevel(), st = cg.stage;
      const loopOn = st === 'fail' ? [1, 2] : cg.tries > 1 ? [3, 4] : [0];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${st === 'ready' ? `<button class="cta" id="go" type="button">🚀 ${T('開始降落！', 'Start the landing!')}</button>` : ''}
        ${st === 'fly' ? `<div class="pad">
            <button class="pm hold" id="left" type="button" aria-label="${T('往左推', 'Push left')}" ${cg.demo ? 'disabled' : ''}>◀</button>
            <button class="cta hold burn" id="burn" type="button" ${cg.demo ? 'disabled' : ''}>🔥 ${T('按住點火', 'Hold to fire')}</button>
            <button class="pm hold" id="right" type="button" aria-label="${T('往右推', 'Push right')}" ${cg.demo ? 'disabled' : ''}>▶</button>
          </div>
          <button class="cta grab" id="grab" type="button" ${cg.demo ? 'disabled' : ''}>🥢 ${T('夾！', 'Catch!')}</button>
          <p class="keys">${T('鍵盤：空白鍵或 ↑ 點火、← → 左右、↓ 或 Enter 夾', 'Keyboard: Space or ↑ to fire, ← → to steer, ↓ or Enter to catch')}</p>` : ''}
        ${st === 'caught' ? (cg.demo ? `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`
    : cg.lv < M.LEVELS.length - 1 ? `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`, `Next level: ${L(LEVEL_TEXT[M.LEVELS[cg.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再夾一次', 'Catch again')}</button>`
      : `<button class="cta next" id="next" type="button">${T('下一步：丟掉還是回收？ →', 'Next: throw away or reuse? →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再夾一次', 'Catch again')}</button>`) : ''}
        ${st === 'fail' || cg.tries > 1 ? `<ol class="loop" aria-label="${T('工程師的方法', "The engineers' method")}">${LOOP.map((l, i) => `<li class="${loopOn.includes(i) ? 'on' : ''}"><span>${l[0]}</span>${lang ? l[2] : l[1]}</li>`).join('')}</ol>` : ''}
        ${st === 'fail' ? `<button class="cta" id="retry" type="button">🔧 ${T('改好了，再飛一次', 'Fixed it, fly again')}</button>${cg.fails >= 2 && !cg.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}` : ''}
        <div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${cleared.includes(i) ? 'got' : ''}" aria-pressed="${cg.lv === i}" ${i > top || st === 'fly' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${cleared.includes(i) ? '<i>★</i>' : ''}</button>`).join('')}</div>
        ${dexHtml()}`;
      $('#go')?.addEventListener('click', () => startFlight());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(cg.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('cost'));
      $('#grab')?.addEventListener('click', grab);
      bindHold($('#burn'), (on) => { cg.held.burnBtn = on; });
      bindHold($('#left'), (on) => { cg.held.side = on ? -1 : cg.held.side === -1 ? 0 : cg.held.side; });
      bindHold($('#right'), (on) => { cg.held.side = on ? 1 : cg.held.side === 1 ? 0 : cg.held.side; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      catchKey = ''; updateCatch();
    } else {
      const st = cost.stage, Q = QUIZ[cost.q];
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${costTalk()}</p></div>
        ${st === 'guess' ? `<div class="choices">${GUESS.map(([id, ico, t]) => `<button type="button" data-guess="${id}"><span class="big">${ico}</span>${L(t)}</button>`).join('')}</div>` : ''}
        ${st === 'fly' ? `<button class="cta" id="launch" type="button" ${cost.p < 1 || cost.queue ? 'disabled' : ''}>🚀 ${T(`兩邊一起發射！（第 ${Math.min(M.FLIGHTS, cost.n + 1)} 次）`, `Launch both! (flight ${Math.min(M.FLIGHTS, cost.n + 1)})`)}</button>
          ${cost.n >= 2 ? `<button class="ghost wide" id="all" type="button" ${cost.queue ? 'disabled' : ''}>⏩ ${T('一口氣飛完 10 次', 'Fly all 10 at once')}</button>` : ''}` : ''}
        <div class="meters">
          <div class="meter"><span>🗑️ ${T('用一次就丟', 'Throw away')}</span><b id="m-t">🪙 ${fmt(cost.coinsT)}</b><span class="small">${T(`做了 ${cost.builtT} 枚火箭`, `${cost.builtT} rockets built`)}</span></div>
          <div class="meter"><span>♻️ ${T('回收再飛', 'Catch & reuse')}</span><b id="m-r">🪙 ${fmt(cost.coinsR)}</b><span class="small">${T(`做了 ${cost.builtR} 枚火箭`, `${cost.builtR} rockets built`)}</span></div>
        </div>
        ${st === 'quiz' || st === 'done' ? `<div class="result"><div class="head"><span class="big">✈️</span><h3>${T(`飛 10 次，回收便宜了大約 ${M.times(M.FLIGHTS)} 倍`, `10 flights: reusing is about ${M.times(M.FLIGHTS)}× cheaper`)}<small>${cost.guess === 'reuse' ? T('你猜對了！', 'You guessed right!') : T('跟你猜的不一樣吧？', 'Not what you guessed?')}</small></h3></div>
          <p>${T(`用一次就丟：🪙 ${fmt(M.throwawayCost(M.FLIGHTS))}（做了 ${M.FLIGHTS} 枚）；回收再飛：🪙 ${fmt(M.reuseCost(M.FLIGHTS))}（只做 1 枚）。`, `Throw away: 🪙 ${fmt(M.throwawayCost(M.FLIGHTS))} (${M.FLIGHTS} rockets built). Catch & reuse: 🪙 ${fmt(M.reuseCost(M.FLIGHTS))} (just 1 built).`)}</p>
          <p class="real">✈️ ${T(`就像搭飛機飛一次就把飛機丟掉，太浪費了！就算有一次沒夾到、要重做一枚，回收也只要 🪙 ${fmt(M.reuseCost(M.FLIGHTS, 1))}。`, `Like throwing a plane away after one flight: such a waste! Even if one catch failed and a new rocket were needed, reusing would cost only 🪙 ${fmt(M.reuseCost(M.FLIGHTS, 1))}.`)}</p></div>` : ''}
        ${st === 'quiz' ? `<fieldset class="quiz"><legend><i>${cost.q + 1}</i>${L(Q.q)}</legend>${Q.a.map((a, i) => `<button type="button" data-ans="${i}" class="${cost.picked === i ? (i === Q.ok ? 'right' : 'wrong') : cost.wrong !== null && i === cost.wrong ? 'wrong' : ''}" ${cost.picked === Q.ok ? 'disabled' : ''}>${L(a)}</button>`).join('')}</fieldset>
          ${cost.picked === Q.ok ? `<button class="cta next" id="nextq" type="button">${cost.q < QUIZ.length - 1 ? T('下一題 →', 'Next question →') : T('完成！ →', 'Finish! →')}</button>` : ''}` : ''}
        ${st === 'done' ? `<div class="badge"><span class="big">🏅</span><b>${T('回收工程師', 'Recycling engineer')}</b><span>${T('三題都答對了！', 'All three answers right!')}</span></div><button class="ghost" id="costagain" type="button">⟲ ${T('再算一次', 'Count again')}</button>` : ''}
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li class="${cost.guess || costDone.flights ? 'done' : ''}">${T('猜猜看哪一邊比較省', 'Guess which is cheaper')}</li>
          <li class="${cost.n >= M.FLIGHTS || costDone.flights ? 'done' : ''}">${T('兩邊都飛滿 10 次', 'Fly 10 times on each side')}<em>${cost.n} / ${M.FLIGHTS}</em></li>
          <li class="${st === 'done' || costDone.quiz ? 'done' : ''}">${T('答對「為什麼用筷子夾」三題', 'Answer the three “why chopsticks” questions')}</li>
        </ul>
        ${dexHtml()}`;
      panel.querySelectorAll('[data-guess]').forEach((b) => { b.onclick = () => guess(b.dataset.guess); });
      panel.querySelectorAll('[data-ans]').forEach((b) => { b.onclick = () => answer(+b.dataset.ans); });
      $('#launch')?.addEventListener('click', launch);
      $('#all')?.addEventListener('click', launchAll);
      $('#nextq')?.addEventListener('click', nextQuestion);
      $('#costagain')?.addEventListener('click', resetCost);
      updateCost();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { cg.showRec = cg.showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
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
  let catchKey = '';
  function updateCatch() {
    if (tab !== 'catch' || !$('#talk')) return;
    const s = cg.s, talk = catchTalk();
    const ready = cg.stage === 'fly' && M.inBox(s) && s.up >= 0.98 && Math.abs(s.x) <= M.CATCH_X && Math.abs(s.vy) <= M.CATCH_V;
    const burn = !!cg.input.burn && cg.stage === 'fly';
    const key = `${talk}|${ready}|${burn}|${cg.stage}`;
    if (key === catchKey) return; catchKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#grab')?.classList.toggle('alert', ready);
    $('#burn')?.classList.toggle('on', burn);
    canvas?.setAttribute('aria-label', T(`發射塔和兩支筷子。${L(LEVEL_TEXT[lvNow().id].name)}：高度 ${Math.round(s.y)}、速度 ${Math.round(Math.abs(s.vy))}、燃料 ${Math.ceil(s.fuel)} 秒。`, `Launch tower with two chopsticks. ${L(LEVEL_TEXT[lvNow().id].name)}: height ${Math.round(s.y)}, speed ${Math.round(Math.abs(s.vy))}, fuel ${Math.ceil(s.fuel)} s.`));
  }
  function updateCost() {
    if (tab !== 'cost') return;
    canvas?.setAttribute('aria-label', T(`左邊用一次就丟，花了 ${cost.coinsT} 遊戲幣；右邊回收再飛，花了 ${cost.coinsR} 遊戲幣。飛了 ${cost.n} 次。`, `Left, thrown away: ${cost.coinsT} coins. Right, caught and reused: ${cost.coinsR} coins. ${cost.n} flights.`));
  }
  function setTab(next) {
    if (tab === next) return;
    if (cg.stage === 'fly') resetFlight();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    canvas.style.touchAction = tab === 'catch' ? 'none' : 'manipulation';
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('太空大夾娃娃', 'The great space claw machine')}</p>
          <h1>${T('用<em>筷子</em>夾火箭', 'Catch a rocket with <em>chopsticks</em>')}</h1>
          <p class="sub">${T('火箭用一次就丟太浪費了！SpaceX 讓火箭飛回來，再用發射塔的兩支機械手臂把它夾在半空中。', 'Throwing a rocket away after one flight is such a waste! SpaceX flies its rockets back and grabs them in mid-air with two mechanical arms on the launch tower.')}</p>
          <p class="safety" role="note">⚠️ ${T('火箭燃料和引擎非常危險，小朋友<b>不要自己點火</b>做會噴火的火箭。在這裡用手指點火就好！', 'Rocket fuel and engines are extremely dangerous. Kids must <b>never light or build</b> a rocket that shoots out fire. Fire your engines here, with your finger!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="catch" aria-selected="${tab === 'catch'}"><span class="n">1</span><span class="t">🥢 ${T('筷子夾火箭', 'Catch the rocket')}<small>${T('點火減速、對準、夾！', 'Slow down, line up, catch!')}</small></span></button>
          <button type="button" role="tab" data-tab="cost" aria-selected="${tab === 'cost'}"><span class="n">2</span><span class="t">🪙 ${T('丟掉還是回收？', 'Throw away or reuse?')}<small>${T('飛 10 次要花多少', 'What do 10 flights cost?')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('星艦基地', 'Starbase')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('筷子夾火箭的三個祕密', 'Three secrets of the rocket catch')}</h2>
          <div class="steps">
            <article><div class="ico">♻️</div><h3>${T('火箭為什麼要回收', 'Why bring rockets back')}</h3><p>${T('火箭用一次就丟，就像搭飛機飛一次就把飛機丟掉，太貴了！2015 年 12 月，獵鷹九號第一次讓第一節飛回地面降落；星艦想讓上下兩節都能一直重複使用。', 'Throwing a rocket away after one flight is like throwing away a plane after one trip: far too expensive! In December 2015 a Falcon 9 first stage flew back and landed for the first time. Starship aims to reuse both of its stages again and again.')}</p></article>
            <article><div class="ico">🥢</div><h3>${T('筷子為什麼比腳好', 'Why chopsticks beat legs')}</h3><p>${T('降落的腳又大又重，每次都要跟著飛上太空。用發射塔的筷子夾，火箭就不用帶腳，可以多載東西；夾住後還能直接放回發射台，很快再飛。', 'Landing legs are big and heavy and would fly to space every time. If the tower’s chopsticks catch the rocket, it needs no legs and can carry more, and it goes straight back on the launch mount to fly again soon.')}</p></article>
            <article><div class="ico">💥</div><h3>${T('失敗也是功課', 'Failing is homework')}</h3><p>${T('2023 年 4 月 20 日，星艦第一次試飛就在空中炸掉。工程師找原因、改、再飛：2024 年 10 月第一次夾住助推器，2026 年 11 月第一次夾住從太空回來的星艦。', 'On 20 April 2023 Starship blew up on its very first test flight. The engineers found out why, fixed it and flew again: in October 2024 they caught a booster, and in November 2026 a Starship back from space.')}</p></article>
          </div>
          <p class="more">${T('星艦是兩節疊起來的：下面是超重型助推器，上面是星艦太空船。第三代疊起來大約 124 公尺，比 40 層樓還高！NASA 還打算用改造過的星艦，把太空人送上月球。', 'Starship is two stages stacked up: the Super Heavy booster below and the Starship spacecraft on top. The third version is about 124 metres tall when stacked, taller than a 40-storey building! NASA also plans to use a modified Starship to land astronauts on the Moon.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：星艦有多大、為什麼要回收、筷子怎麼夾、失敗了怎麼辦，還有登上月球和火星的夢想。', 'This experiment game goes with this episode of Science Good Listen: how big Starship is, why rockets are reused, how the chopsticks catch, what to do when things fail, and dreams of the Moon and Mars.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的月亮島聽故事', 'Listen on Moon Island')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); catchKey = '';
    canvas.style.touchAction = tab === 'catch' ? 'none' : 'manipulation';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onpointerdown = (e) => {
      if (tab === 'catch') {
        if (cg.stage === 'ready') { startFlight(); return; }
        if (cg.stage === 'fly' && !cg.demo) { ac(); cg.held.burnCv = true; try { canvas.setPointerCapture(e.pointerId); } catch { /* 沒關係 */ } }
      } else if (cost.stage === 'fly') launch();
    };
    canvas.onpointerup = canvas.onpointercancel = () => { cg.held.burnCv = false; };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }
  // 鍵盤：空白鍵或 ↑ 點火、← → 左右、↓ 或 Enter 夾
  const isKey = (e, list) => list.includes(e.key);
  const K_BURN = [' ', 'ArrowUp', 'w', 'W'], K_LEFT = ['ArrowLeft', 'a', 'A'], K_RIGHT = ['ArrowRight', 'd', 'D'], K_GRAB = ['ArrowDown', 'Enter', 's', 'S'];
  window.addEventListener('keydown', (e) => {
    if (tab !== 'catch' || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, onBody = t === document.body || t === canvas;
    if (cg.stage === 'fly' && !cg.demo) {
      if (t.closest && t.closest('a, summary, [role=tab], .switch, [data-lv], [data-rec]')) return;
      if (isKey(e, K_BURN)) { cg.keys.burn = true; e.preventDefault(); }
      else if (isKey(e, K_LEFT)) { cg.keys.side = -1; e.preventDefault(); }
      else if (isKey(e, K_RIGHT)) { cg.keys.side = 1; e.preventDefault(); }
      else if (isKey(e, K_GRAB)) { if (!e.repeat) grab(); e.preventDefault(); }
    } else if (cg.stage === 'ready' && onBody && (e.key === ' ' || e.key === 'Enter')) { startFlight(); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => {
    if (isKey(e, K_BURN)) cg.keys.burn = false;
    if (isKey(e, K_LEFT) && cg.keys.side === -1) cg.keys.side = 0;
    if (isKey(e, K_RIGHT) && cg.keys.side === 1) cg.keys.side = 0;
  });
  window.addEventListener('blur', () => { cg.keys = { burn: false, side: 0 }; cg.held = { burnBtn: false, burnCv: false, side: 0 }; });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEW[tab], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'catch') { stepCatch(dt); drawCatch(); } else { stepCost(dt); drawCost(); }
      screen();
    }
    requestAnimationFrame(frame);
  }
  if (cleared.length) { cg.lv = unlockedLevel(); cg.s = M.start(cg.lv); }
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__chopsticks = { cg, cost, M, startFlight, retry, demo, grab, selectLevel, setTab, guess, launch, launchAll, answer, nextQuestion, resetCost, QUIZ, ignY, hints, play(i) { if (i !== undefined) cg.lv = i; resetFlight(); cg.auto = true; startFlight(); }, get records() { return records; }, get cleared() { return cleared; }, get cam() { return cam; } };
})();
