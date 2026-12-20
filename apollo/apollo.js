'use strict';
// 登月大冒險——指揮農神 5 號三節火箭接力飛向月球（三節火箭接力賽），再到月球上過一天、平安回家（月球上的一天）。規則和數字來自 apollo-model.js。
(() => {
  const C = window.CONFIG, M = window.ApolloModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'launch';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const fmt = (n) => Math.round(n).toLocaleString(lang ? 'en-US' : 'zh-TW');
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };

  // ---------- 文字 ----------
  const STAGE_NAME = [['第一節', 'Stage 1'], ['第二節', 'Stage 2'], ['第三節', 'Stage 3']];
  const GRADE = {
    perfect: ['剛剛好！', 'Just right!'],
    early: ['太早了', 'Too early'],
    late: ['太晚了', 'Too late'],
  };
  const BADGES = [
    { id: 'stage', ico: '🚀', name: ['三節接力', 'Stage relay'], how: ['進入地球軌道', 'Reach Earth orbit'] },
    { id: 'tli', ico: '🌙', name: ['飛向月球', 'Off to the Moon'], how: ['對準點火', 'Fire on target'] },
    { id: 'earthrise', ico: '🌍', name: ['地出', 'Earthrise'], how: ['到月球軌道', 'Reach lunar orbit'] },
    { id: 'flag', ico: '🚩', name: ['插上國旗', 'Flag planted'], how: ['阿波羅 11 號', 'Apollo 11'] },
    { id: 'mirror', ico: '🪞', name: ['雷射反射鏡', 'Laser mirror'], how: ['放好反射鏡', 'Set it up'] },
    { id: 'rocks', ico: '🪨', name: ['月岩寶藏', 'Moon rocks'], how: ['撿到月岩', 'Collect rocks'] },
    { id: 'rover', ico: '🚙', name: ['月球車', 'Moon buggy'], how: ['阿波羅 15 號', 'Apollo 15'] },
    { id: 'home', ico: '🪂', name: ['平安回家', 'Safe home'], how: ['降落太平洋', 'Splash down'] },
  ];
  const SITE = {
    flag: { ico: '🚩', name: ['插國旗', 'Plant the flag'], done: ['國旗插好了！月球沒有風，所以旗子上面縫了一根橫桿把它撐開。', 'Flag planted! There is no wind on the Moon, so a bar sewn along the top holds it open.'] },
    foot: { ico: '👣', name: ['拍腳印', 'Photograph a bootprint'], done: ['喀嚓！月球沒有風也沒有雨，這個腳印可以留好幾百萬年。', 'Click! With no wind or rain on the Moon, this bootprint can last for millions of years.'] },
    seis: { ico: '📡', name: ['放月震儀', 'Set up the moonquake sensor'], done: ['月震儀放好了，它會「聽」月球有沒有在搖晃。', 'The moonquake sensor is set up. It “listens” for the Moon shaking.'] },
    mirror: { ico: '🪞', name: ['放雷射反射鏡', 'Set up the laser mirror'], done: ['反射鏡放好了！地球上的科學家把雷射打過來，再接收反彈回去的光，就量得出地球到月球有多遠。到現在還在用！', 'The mirror is set! Scientists on Earth fire a laser at it and catch the light that bounces back to measure how far away the Moon is. It is still used today!'] },
    rockA: { ico: '🪨', name: ['撿石頭（西邊）', 'Collect rocks (west)'], done: ['裝了一袋月岩！月球上的石頭沒有被風吹雨打過，保存了很久以前的祕密。', 'One bag of moon rocks! Moon rocks have never been worn by wind or rain, so they keep secrets from long ago.'] },
    rockB: { ico: '🪨', name: ['撿石頭（東邊）', 'Collect rocks (east)'], done: ['又裝了一袋月岩和月壤。', 'Another bag of moon rocks and soil.'] },
    crater: { ico: '🕳️', name: ['遠方的大隕石坑', 'The big crater far away'], done: ['大隕石坑邊的石頭是撞擊挖出來的，從月球比較深的地方來。裝了兩袋！', 'Rocks at the big crater were dug up by the impact from deeper in the Moon. Two bags!'] },
    rover: { ico: '🚙', name: ['放下月球車', 'Unpack the rover'], done: ['月球車打開了！它摺起來收在登月小艇旁邊，用電池開，比走路快好多。', 'The rover is unpacked! It was folded up on the side of the lander and runs on batteries, much faster than walking.'] },
    rockC: { ico: '🪨', name: ['撿石頭', 'Collect rocks'], done: ['裝了一袋月岩。', 'One bag of moon rocks.'] },
    rille: { ico: '🏞️', name: ['哈德利溪谷', 'Hadley Rille'], done: ['到了彎彎曲曲的哈德利溪谷！很久以前熔岩在這裡流過，挖出一條長長的谷。裝了兩袋！', 'You reached winding Hadley Rille! Long ago lava flowed here and carved a long valley. Two bags!'] },
    genesis: { ico: '🤍', name: ['山腳的白色石頭', 'The white rock at the mountain'], done: ['找到一顆白白的石頭！它大約 40 億歲，後來被叫做「創世岩」。', 'You found a white rock! It is about 4 billion years old and was later nicknamed the “Genesis Rock”.'] },
  };
  const HOME = {
    dock: { ico: '🔗', name: ['和指揮艙對接', 'Dock with the command module'], done: ['返航段飛回軌道，和在上面等的指揮艙接在一起。太空人帶著月岩爬回指揮艙，再把返航段丟掉。', 'The ascent stage flies back to orbit and joins the command module waiting there. The astronauts climb across with the moon rocks, then let the ascent stage go.'], hint: ['兩位太空人還在登月小艇的返航段裡，要先<b>和指揮艙對接</b>，大家才能一起回家。', 'Two astronauts are still in the ascent stage, so first <b>dock with the command module</b> so everyone can go home together.'] },
    burn: { ico: '🔥', name: ['服務艙點火回地球', 'Fire the engine for Earth'], done: ['服務艙的大引擎點火，離開月球軌道，飛了兩天多回到地球附近。', 'The big service module engine fires, leaving lunar orbit, and two and a bit days later you are back near the Earth.'], hint: ['還在月球旁邊呢！要先讓<b>服務艙點火</b>，飛回地球。', 'You are still next to the Moon! First <b>fire the service module engine</b> to fly back to Earth.'] },
    dropSM: { ico: '🛰️', name: ['丟掉服務艙', 'Drop the service module'], done: ['快到地球了，丟掉服務艙。只剩下圓錐形的指揮艙，裡面坐著三位太空人。', 'Nearly home, so the service module is let go. Only the cone-shaped command module is left, with the three astronauts inside.'], hint: ['服務艙擋在熱盾前面！要先<b>丟掉服務艙</b>，熱盾才能朝前。', 'The service module is in front of the heat shield! First <b>drop the service module</b> so the heat shield can face forward.'] },
    reentry: { ico: '☄️', name: ['熱盾朝前衝進大氣層', 'Heat shield first into the air'], done: ['指揮艙用底部的熱盾朝前衝進大氣層，空氣被擠得好燙，四周變得紅通通的。熱盾一層一層燒掉，把熱帶走。', 'The command module plunges into the atmosphere heat shield first. The squashed air gets so hot it glows red all around. The shield burns away layer by layer, carrying the heat off.'], hint: ['還在太空裡，要先<b>衝進大氣層</b>讓空氣幫忙減速。', 'You are still in space. First <b>plunge into the atmosphere</b> so the air can slow you down.'] },
    chute: { ico: '🪂', name: ['打開降落傘', 'Open the parachutes'], done: ['先打開小降落傘穩住，再打開三頂大降落傘，慢慢落進太平洋。撲通！', 'First small parachutes steady it, then three big ones open, and it drifts down into the Pacific. Splash!'], hint: ['最後才是降落傘！太空中沒有空氣，降落傘打開也沒有用。', 'Parachutes come last! There is no air in space, so a parachute would do nothing there.'] },
  };
  const HOME_ORDER = ['chute', 'dropSM', 'dock', 'reentry', 'burn'];   // 按鈕排列的順序（故意打亂）

  // ---------- 狀態 ----------
  let badges = load('kidsci-apollo-badges', []).filter((k) => BADGES.some((b) => b.id === k));
  let fresh = null;
  function award(id) {
    if (badges.includes(id)) return;
    badges.push(id); fresh = id; save('kidsci-apollo-badges', badges);
    setTimeout(() => { if (fresh === id) fresh = null; }, 2500);
    ding(); setTimeout(ding, 180);
    const b = BADGES.find((x) => x.id === id); showBanner(b);
  }
  const R = { phase: 'pad', t: 0, stage: 0, fuel: 1, late: 0, gap: 0, speed: 0, alt: 0, clock: 0, grades: [], debris: [], bottom: 0, les: true, s3: M.S3_FUEL, orbit: null, orbA: 0, best: 0, miss: null, tliT: 0, dockT: 0, coastT: 0, fail: null, note: '', noteT: 0, launches: 0 };
  const W = { ended: false, mission: 'a11', phase: 'walk', pos: [0, 70], target: null, doing: null, doT: 0, o2: 150, done: [], driving: false, recall: false, prints: [], step: 0, liftT: 0, homeDone: 0, homeT: 0, wrong: null, note: '', noteT: 0, first: true };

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
  const VIEW = { launch: { x0: -260, x1: 260, y0: -420, y1: 80 }, moon: { x0: -300, x1: 300, y0: -250, y1: 190 } };
  const view = { ...VIEW.launch };
  let cam = { s: 1, ox: 0, oy: 0 };
  const viewTarget = () => VIEW[tab];
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, ch / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: ch / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    narrow = cw < 360;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, viewTarget()); fit(); placeSpots(true);
  }
  function world() { const j = shake > 0 && !reduce ? 4 * Math.min(1, shake * 3) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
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
    el.textContent = text; el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 64, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  let bannerTimer = 0;
  function showBanner(b) {
    const el = $('#banner'); if (!el || !b) return;
    el.innerHTML = `<span class="bico">${b.ico}</span><b>${L(b.name)}</b><i>${T('新徽章！', 'New badge!')}</i>`;
    el.hidden = false; clearTimeout(bannerTimer); bannerTimer = setTimeout(() => { el.hidden = true; }, 2600);
  }
  const STARS = Array.from({ length: 150 }, () => ({ x: rnd(-420, 420), y: rnd(-460, 220), r: rnd(0.5, 1.7), w: rnd(6.28) }));
  function stars(alpha = 1) {
    if (alpha <= 0) return;
    for (const s of STARS) { ctx.globalAlpha = alpha * (0.55 + 0.45 * Math.sin(time * 1.6 + s.w)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  function fillScreen(top, bottom) {
    screen(); const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, top); g.addColorStop(1, bottom); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); world();
  }
  function earth(x, y, r, shade = true) {
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, '#7fd0ff'); g.addColorStop(0.7, '#2f7fd0'); g.addColorStop(1, '#1b4f96');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
    ctx.fillStyle = '#5bb36a';
    for (const [dx, dy, a, b, rot] of [[-0.35, -0.2, 0.32, 0.2, 0.6], [0.25, 0.25, 0.28, 0.36, -0.4], [0.45, -0.45, 0.2, 0.14, 0.2], [-0.2, 0.55, 0.22, 0.12, 0]]) { ctx.beginPath(); ctx.ellipse(x + dx * r, y + dy * r, a * r, b * r, rot, 0, 7); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (const [dx, dy, a] of [[-0.1, -0.55, 0.42], [0.35, 0.05, 0.3], [-0.55, 0.3, 0.28]]) { ctx.beginPath(); ctx.ellipse(x + dx * r + Math.sin(time * 0.2) * r * 0.05, y + dy * r, a * r, 0.07 * r, 0.2, 0, 7); ctx.fill(); }
    if (shade) { const s = ctx.createLinearGradient(x - r, y, x + r, y); s.addColorStop(0.55, 'rgba(0,0,20,0)'); s.addColorStop(1, 'rgba(0,0,20,.62)'); ctx.fillStyle = s; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(140,210,255,.45)'; ctx.lineWidth = Math.max(1.5, r * 0.06); ctx.beginPath(); ctx.arc(x, y, r + ctx.lineWidth / 2, 0, 7); ctx.stroke();
  }
  function moonBall(x, y, r) {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, '#f1efe8'); g.addColorStop(1, '#9d9a93');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(90,90,100,.35)';
    for (const [dx, dy, a] of [[-0.3, -0.2, 0.28], [0.2, 0.1, 0.22], [0.05, -0.45, 0.14], [-0.15, 0.4, 0.16]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, a * r, 0, 7); ctx.fill(); }
  }

  // ---------- 太空船的零件 ----------
  /** 指揮艙＋服務艙，朝 +x 方向。sm＝要不要畫服務艙。 */
  function csm(x, y, ang, s = 1, { sm = true, cm = true, fire = 0, shield = false } = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    if (sm) {
      if (fire > 0) { ctx.fillStyle = `rgba(150,200,255,${0.5 + 0.3 * Math.sin(time * 40)})`; ctx.beginPath(); ctx.moveTo(-30, -4); ctx.lineTo(-30 - 30 * fire - rnd(6), 0); ctx.lineTo(-30, 4); ctx.fill(); }
      ctx.fillStyle = '#7d8590'; ctx.beginPath(); ctx.moveTo(-24, -5); ctx.lineTo(-31, -8); ctx.lineTo(-31, 8); ctx.lineTo(-24, 5); ctx.fill();   // 引擎噴嘴
      ctx.fillStyle = '#d9dde2'; ctx.fillRect(-24, -12, 24, 24);
      ctx.fillStyle = '#aab1ba'; ctx.fillRect(-24, -12, 24, 3); ctx.fillRect(-24, 9, 24, 3);
      ctx.fillStyle = '#5c6570'; ctx.fillRect(-16, -12, 3, 24);
    }
    if (!cm) { ctx.restore(); return; }
    if (shield) { ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.ellipse(0, 0, 3.5, 12.5, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#eef1f4'; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(16, -3); ctx.lineTo(18, 0); ctx.lineTo(16, 3); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3c4e66'; ctx.beginPath(); ctx.arc(7, -3.5, 1.6, 0, 7); ctx.fill();
    ctx.restore();
  }
  /** 登月小艇：part＝'both'、'ascent'（返航段）、'descent'（登陸段） */
  function lunarModule(x, y, s = 1, part = 'both', fold = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (part !== 'ascent') {
      ctx.strokeStyle = '#c9ccd2'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 14, -14); ctx.lineTo(d * mix(16, 30, fold), mix(-8, 0, fold)); ctx.stroke(); ctx.beginPath(); ctx.moveTo(d * 14, -6); ctx.lineTo(d * mix(16, 30, fold), mix(-8, 0, fold)); ctx.stroke(); ctx.fillStyle = '#c9ccd2'; ctx.beginPath(); ctx.ellipse(d * mix(16, 30, fold), mix(-7, 0, fold), 5, 1.8, 0, 0, 7); ctx.fill(); }
      const g = ctx.createLinearGradient(-16, 0, 16, 0); g.addColorStop(0, '#b8862f'); g.addColorStop(0.5, '#f3cc63'); g.addColorStop(1, '#a5741f');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-17, -22); ctx.lineTo(17, -22); ctx.lineTo(15, -5); ctx.lineTo(-15, -5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(120,80,20,.4)'; for (const k of [-8, 2, 10]) ctx.fillRect(k, -21, 1.4, 15);
      ctx.fillStyle = '#6b6f76'; ctx.beginPath(); ctx.moveTo(-5, -5); ctx.lineTo(5, -5); ctx.lineTo(7, 0); ctx.lineTo(-7, 0); ctx.fill();
      if (part === 'both' || part === 'descent') { ctx.fillStyle = '#d7d9dd'; ctx.fillRect(-3, -14, 6, 2); }
    }
    if (part !== 'descent') {
      ctx.fillStyle = '#c4c8cf'; ctx.beginPath(); ctx.moveTo(-15, -22); ctx.lineTo(-17, -32); ctx.lineTo(-11, -42); ctx.lineTo(8, -44); ctx.lineTo(16, -36); ctx.lineTo(15, -22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2b2f36'; ctx.fillRect(-11, -24, 22, 3);
      ctx.fillStyle = '#9aa1ab'; ctx.fillRect(-4, -48, 8, 5);
      ctx.fillStyle = '#26364a'; ctx.beginPath(); ctx.moveTo(-12, -32); ctx.lineTo(-8, -38); ctx.lineTo(-3, -38); ctx.lineTo(-5, -31); ctx.fill(); ctx.beginPath(); ctx.moveTo(3, -31); ctx.lineTo(5, -38); ctx.lineTo(10, -38); ctx.lineTo(12, -32); ctx.fill();
      ctx.fillStyle = '#2f2f36'; ctx.fillRect(-3, -30, 6, 7);
    }
    ctx.restore();
  }
  function astronaut(x, y, s = 1, { hop = 0, bend = 0, face = 1 } = {}) {
    ctx.save(); ctx.translate(x, y - hop); ctx.scale(s * face, s);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, hop / s, 7, 2, 0, 0, 7); ctx.fill();
    ctx.rotate(bend * 0.5);
    ctx.fillStyle = '#e9ecef'; ctx.fillRect(-4, -10, 3.4, 10); ctx.fillRect(0.6, -10, 3.4, 10);   // 腳
    ctx.fillStyle = '#d4d8dd'; ctx.fillRect(-8.5, -24, 5, 11);    // 背包
    ctx.fillStyle = '#f4f6f8'; ctx.beginPath(); ctx.roundRect(-5, -25, 11, 16, 3); ctx.fill();
    ctx.fillStyle = '#c0392b'; ctx.fillRect(-1, -20, 5, 1.6);
    ctx.fillStyle = '#f4f6f8'; ctx.beginPath(); ctx.arc(1, -30, 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#e1a93c'; ctx.beginPath(); ctx.ellipse(3, -30, 3.6, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(2, -31.5, 1.1, 0, 7); ctx.fill();
    ctx.strokeStyle = '#f4f6f8'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(4, -21); ctx.lineTo(8 + bend * 3, -14 + bend * 8); ctx.stroke();
    ctx.restore();
  }
  function rover(x, y, s = 1, face = 1, crew = false) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * face, s);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 1, 26, 3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#b8bcc3'; ctx.fillRect(-22, -12, 44, 4);
    ctx.fillStyle = '#7a7f87'; ctx.fillRect(-15, -17, 9, 5); ctx.fillRect(4, -17, 9, 5);
    ctx.strokeStyle = '#d3d6db'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(16, -12); ctx.lineTo(18, -30); ctx.stroke();
    ctx.fillStyle = '#d3d6db'; ctx.beginPath(); ctx.arc(18, -32, 5, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    for (const wx of [-15, 15]) { ctx.fillStyle = '#4a4d53'; ctx.beginPath(); ctx.arc(wx, -5, 6, 0, 7); ctx.fill(); ctx.strokeStyle = '#a7abb2'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(wx, -5, 3, 0, 7); ctx.stroke(); }
    ctx.fillStyle = '#c99a3c'; ctx.fillRect(-21, -11, 6, 2);
    ctx.restore();
    if (crew) { astronaut(x - 9 * face * s, y - 12 * s, s * 0.8, { face }); astronaut(x + 2 * face * s, y - 12 * s, s * 0.8, { face }); }
  }

  // ---------- 農神 5 號 ----------
  // 由下往上：第一節、第二節、第三節（下面有收窄的連接段）、儀器環、登月小艇外罩、服務艙、指揮艙、逃生塔
  const PARTS = [
    { id: 's1', h: 112, w: 30 }, { id: 's2', h: 70, w: 30 }, { id: 's3', h: 54, w: 20 }, { id: 'iu', h: 4, w: 20 },
    { id: 'sla', h: 26, w: 20 }, { id: 'sm', h: 18, w: 14 }, { id: 'cm', h: 11, w: 14 }, { id: 'les', h: 26, w: 4 },
  ];
  function part(p, y) {
    // y＝這一段的底部，往上畫 p.h
    const top = y - p.h, w = p.w / 2;
    if (p.id === 's1') {
      ctx.fillStyle = '#9ba3ad'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * w, y - 22); ctx.lineTo(d * (w + 9), y + 2); ctx.lineTo(d * w, y + 2); ctx.fill(); }
      ctx.fillStyle = '#4f5660'; for (const ex of [-10, 0, 10]) { ctx.beginPath(); ctx.moveTo(ex - 3, y); ctx.lineTo(ex - 5.5, y + 10); ctx.lineTo(ex + 5.5, y + 10); ctx.lineTo(ex + 3, y); ctx.fill(); }
      ctx.fillStyle = '#f6f6f2'; ctx.fillRect(-w, top, 2 * w, p.h);
      ctx.fillStyle = '#1d2229'; ctx.fillRect(-w, y - 30, w, 30); ctx.fillRect(0, top, w, 10); ctx.fillRect(-w, top + 26, 2 * w, 3);
      ctx.fillStyle = '#c0392b'; ctx.font = '700 7px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; for (const [k, ch2] of [...'USA'].entries()) ctx.fillText(ch2, w * 0.45, top + 44 + k * 8);
    } else if (p.id === 's2') {
      ctx.fillStyle = '#f6f6f2'; ctx.fillRect(-w, top, 2 * w, p.h);
      ctx.fillStyle = '#1d2229'; ctx.fillRect(-w, y - 8, 2 * w, 2.5); ctx.fillRect(-w, top + 4, w, 9);
      ctx.fillStyle = '#4f5660'; ctx.fillRect(-6, y, 12, 4);
    } else if (p.id === 's3') {
      ctx.fillStyle = '#f6f6f2'; ctx.beginPath(); ctx.moveTo(-15, y); ctx.lineTo(15, y); ctx.lineTo(w, y - 12); ctx.lineTo(w, top); ctx.lineTo(-w, top); ctx.lineTo(-w, y - 12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1d2229'; ctx.fillRect(-w, y - 34, w, 22); ctx.fillRect(0, top + 4, w, 8);
      ctx.fillStyle = '#4f5660'; ctx.fillRect(-4, y, 8, 4);
    } else if (p.id === 'iu') {
      ctx.fillStyle = '#cfd3d8'; ctx.fillRect(-w, top, 2 * w, p.h);
    } else if (p.id === 'sla') {
      ctx.fillStyle = '#e3e5e8'; ctx.beginPath(); ctx.moveTo(-w, y); ctx.lineTo(w, y); ctx.lineTo(7, top); ctx.lineTo(-7, top); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(0, top); ctx.stroke();
    } else if (p.id === 'sm') {
      ctx.fillStyle = '#d9dde2'; ctx.fillRect(-7, top, 14, p.h); ctx.fillStyle = '#aab1ba'; ctx.fillRect(-7, top, 14, 2);
    } else if (p.id === 'cm') {
      ctx.fillStyle = '#eef1f4'; ctx.beginPath(); ctx.moveTo(-7, y); ctx.lineTo(7, y); ctx.lineTo(2, top); ctx.lineTo(-2, top); ctx.closePath(); ctx.fill();
    } else if (p.id === 'les') {
      ctx.strokeStyle = '#d9542c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-2, y); ctx.lineTo(0, y - 9); ctx.lineTo(2, y); ctx.moveTo(0, y - 9); ctx.lineTo(0, top + 5); ctx.stroke();
      ctx.fillStyle = '#d9542c'; ctx.fillRect(-2, top + 5, 4, 10); ctx.beginPath(); ctx.moveTo(-1.5, top + 5); ctx.lineTo(0, top); ctx.lineTo(1.5, top + 5); ctx.fill();
    }
  }
  const STACK_MID = -195;   // 火箭的中心放在畫面上的這個高度，下面留位置給火焰
  const stackParts = () => PARTS.slice(R.stage).filter((p) => p.id !== 'les' || R.les);
  const stackH = () => stackParts().reduce((n, p) => n + p.h, 0);
  function saturn(x, bottom) {
    ctx.save(); ctx.translate(x, 0);
    let y = bottom; for (const p of stackParts()) { part(p, y); y -= p.h; }
    ctx.restore();
  }
  function flame(x, y, big, power = 1) {
    const len = (big ? 96 : 56) * power * (0.9 + 0.12 * Math.sin(time * 37)), w = big ? 30 : 14;
    const g = ctx.createLinearGradient(0, y, 0, y + len);
    if (big) { g.addColorStop(0, '#fffbe0'); g.addColorStop(0.25, '#ffd36b'); g.addColorStop(0.6, 'rgba(255,120,40,.85)'); g.addColorStop(1, 'rgba(255,80,30,0)'); }
    else { g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, 'rgba(170,210,255,.85)'); g.addColorStop(1, 'rgba(120,160,255,0)'); }
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x - w * 0.7, y + len * 0.5, x + rnd(-2, 2), y + len); ctx.quadraticCurveTo(x + w * 0.7, y + len * 0.5, x + w / 2, y); ctx.fill();
  }

  // ---------- 三節火箭接力 ----------
  let clouds = Array.from({ length: 7 }, (_, i) => ({ x: rnd(-260, 260), y: -380 + i * 70, w: rnd(50, 110) }));
  let smoke = [];
  function resetLaunch() {
    Object.assign(R, { s3rate: 0, speedAfterS2: null, phase: 'pad', t: 0, stage: 0, fuel: 1, late: 0, gap: 0, speed: 0, alt: 0, clock: 0, grades: [], debris: [], les: true, s3: M.S3_FUEL, orbit: null, orbA: 0, miss: null, tliT: 0, dockT: 0, coastT: 0, fail: null, noteT: 0 });
    R.bottom = STACK_MID + stackH() / 2; smoke = []; stopRoar(); $('#float')?.replaceChildren(); renderPanel();
  }
  function act() {
    ac();
    if (R.phase === 'pad') { R.phase = 'count'; R.t = 0; R.launches++; pop(440, 0.12); renderPanel(); return; }
    if (R.phase === 'climb' && R.stage < 2 && R.gap <= 0) { separate(false); return; }
    if (R.phase === 'orbit') { fireTLI(); return; }
    if (R.phase === 'dock' && R.dockT === 0) { R.dockT = 0.0001; pop(560, 0.12); renderPanel(); return; }
    if (R.phase === 'fail') { resetLaunch(); }
  }
  function separate(auto) {
    const i = R.stage, res = M.separation(i, R.fuel, R.late);
    R.grades[i] = { ...res, auto };
    const p = PARTS[i];
    R.debris.push({ id: p.id, x: 0, y: R.bottom, vx: rnd(-14, 14), vy: 30, rot: 0, vr: rnd(-0.5, 0.5), t: 0 });
    burst('highpass', 2400, 600, 0.25, 0.32); pop(300, 0.14);
    if (!reduce) shake = 0.25;
    if (i === 1) { R.speedAfterS2 = R.speed; R.s3rate = clamp(M.toOrbit(R.speed).need, 30, M.S3_FUEL) / M.STAGES[2].burn; }
    R.stage++; R.fuel = 1; R.late = 0; R.gap = 0.45;
    R.note = res.grade; R.noteT = 3.4;
    floatText(L(GRADE[res.grade]), 0, R.bottom - 120);
    if (res.grade === 'perfect') ding(); else tone('sine', 320, 200, 0.3, 0.14);
    renderPanel();
  }
  function stepLaunch(dt) {
    R.noteT = Math.max(0, R.noteT - dt);
    for (const d of R.debris) { d.t += dt; d.vy += 140 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.rot += d.vr * dt; }
    R.debris = R.debris.filter((d) => d.y < 900);
    for (const c of clouds) { c.y += dt * clamp(R.speed / 30, 0, 260) * (R.alt < 25 ? 1 : 0); if (c.y > 140 && R.alt < 12) { c.y -= 600; c.x = rnd(-260, 260); } }
    const target = STACK_MID + stackH() / 2; R.bottom += (target - R.bottom) * Math.min(1, dt * 2.2);
    if (R.phase === 'count') {
      const before = Math.ceil(3 - R.t); R.t += dt; const now = Math.ceil(3 - R.t);
      if (now !== before && now > 0) { floatText(String(now), 0, -330); pop(660, 0.12); }
      if (R.t > 0.5) for (let k = 0; k < 2; k++) smoke.push({ x: rnd(-40, 40), y: R.bottom + 14, vx: rnd(-90, 90), vy: rnd(-10, 10), r: rnd(8, 16), t: 0 });
      if (R.t >= 3) { R.phase = 'climb'; R.t = 0; floatText(T('升空！', 'Liftoff!'), 0, -330); setRoar(0.9, 220); boom(0.5); renderPanel(); }
    } else if (R.phase === 'climb') {
      const s = M.STAGES[R.stage];
      if (R.gap > 0) { R.gap -= dt; if (R.gap <= 0) { pop(520, 0.08); setRoar(R.stage === 0 ? 0.9 : 0.5, R.stage === 0 ? 220 : 420); } }
      else if (R.stage < 2) {
        if (R.fuel > 0) {
          const df = Math.min(R.fuel, dt / s.burn); R.fuel -= df; R.speed += s.dv * df;
          if (R.fuel <= 0) { R.fuel = 0; setRoar(0.12, 120); tone('sine', 700, 500, 0.12, 0.1); }
        } else {
          R.late += dt; R.speed = Math.max(0, R.speed - M.COAST_LOSS * dt);
          if (R.late >= M.AUTO_SEP) separate(true);
        }
        if (R.stage === 1 && R.les && R.fuel < 0.9) { R.les = false; R.debris.push({ id: 'les', x: 0, y: R.bottom - stackH(), vx: 40, vy: -60, rot: 0, vr: 1.4, t: 0 }); }
        if (R.stage === 0 && R.alt < 3) for (let k = 0; k < 2; k++) smoke.push({ x: rnd(-12, 12), y: R.bottom + 80, vx: rnd(-50, 50), vy: rnd(10, 60), r: rnd(10, 20), t: 0 });
      } else {
        // 第三節：自動燒到進入地球軌道為止
        const rate = R.s3rate || 30 / s.burn, use = Math.min(R.s3, rate * dt, (M.ORBIT_SPEED - R.speed) / M.S3_RATE);
        R.s3 -= use; R.speed += use * M.S3_RATE; R.fuel = R.s3 / M.S3_FUEL;
        if (R.speed >= M.ORBIT_SPEED - 0.5) { R.speed = M.ORBIT_SPEED; reachOrbit(); }
        else if (R.s3 <= 0.0001) { R.fail = 'noOrbit'; R.phase = 'fail'; stopRoar(); tone('sawtooth', 260, 90, 0.7, 0.12); renderPanel(); }
      }
      if (R.phase === 'climb') {
        const frac = R.stage < 2 ? 1 - R.fuel : clamp((M.S3_FUEL - R.s3) / Math.max(30, (R.s3rate || 0) * s.burn), 0, 1);
        const st = Math.min(2, R.stage); R.clock = M.missionClock(st, frac); R.alt = M.altitude(st, frac);
      }
    } else if (R.phase === 'orbit') {
      R.orbA += (2 * Math.PI / M.ORBIT_LAP) * dt;
      if (R.miss) { R.miss.t += dt; if (R.miss.t > 2.2) R.miss = null; }
    } else if (R.phase === 'tli') {
      R.tliT += dt / 3; R.speed = mix(M.ORBIT_SPEED, M.MOON_SPEED, ease(R.tliT * 2)); R.s3 = Math.max(R.orbitLeft - M.TLI_FUEL, R.orbitLeft - M.TLI_FUEL * clamp(R.tliT * 2, 0, 1));
      if (R.tliT >= 1) { R.phase = 'dock'; R.dockT = 0; stopRoar(); renderPanel(); }
    } else if (R.phase === 'dock') {
      if (R.dockT > 0) { R.dockT += dt / 5.5; if (R.dockT >= 1) { R.dockT = 1; R.phase = 'coast'; R.coastT = 0; pop(400, 0.12); ding(); floatText(T('三天後……', 'Three days later…'), 0, -250); renderPanel(); } }
    } else if (R.phase === 'coast') {
      R.coastT += dt / 5;
      if (R.coastT >= 0.55 && !badges.includes('earthrise')) award('earthrise');
      if (R.coastT >= 1) { R.coastT = 1; if (R.phase !== 'done') { R.phase = 'done'; renderPanel(); } }
    }
    for (const p of smoke) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 18; }
    smoke = smoke.filter((p) => p.t < 2.4).slice(-160);
    updateLaunch();
  }
  function reachOrbit() {
    R.orbitLeft = R.s3; R.orbit = M.toOrbit(R.speedAfterS2 ?? M.idealSpeed());   // 和模型算的一樣：第三節還剩多少燃料
    stopRoar();
    if (R.s3 >= M.TLI_FUEL) {
      R.phase = 'orbit'; R.orbA = -Math.PI / 2; ding(); award('stage'); floatText(T('進入地球軌道！', 'In Earth orbit!'), 0, -200);
    } else { R.phase = 'fail'; R.fail = 'noMoon'; tone('sawtooth', 300, 140, 0.6, 0.12); }
    renderPanel();
  }
  // 地球軌道的畫面：地球、月球和最佳點火位置
  const OE = { x: -55, y: -110, r: 82, orbit: 124 }, OM = { x: 180, y: -345, r: 28 };
  const bestAngle = () => Math.atan2(OM.y - OE.y, OM.x - OE.x) + Math.PI;
  function craftAt(a) { return [OE.x + Math.cos(a) * OE.orbit, OE.y + Math.sin(a) * OE.orbit]; }
  function fireTLI() {
    if (R.phase !== 'orbit' || R.miss) return;
    if (M.tliAim(R.orbA, bestAngle())) {
      R.phase = 'tli'; R.tliT = 0; R.tliFrom = craftAt(R.orbA); R.tliA = R.orbA; setRoar(0.45, 420); boom(0.3); award('tli'); renderPanel();
    } else {
      R.miss = { t: 0, from: craftAt(R.orbA), a: R.orbA }; R.note = 'miss'; R.noteT = 3; tone('sine', 420, 260, 0.35, 0.14); renderPanel();
    }
  }
  /** 從軌道上的點火位置飛向月球的路線（二次曲線），miss＝沒對準時會偏到哪裡。 */
  function tliPath(from, a, miss) {
    const end = miss ? [from[0] + Math.cos(a + Math.PI / 2) * 380 + 60, from[1] + Math.sin(a + Math.PI / 2) * 380 - 120] : [OM.x - 22, OM.y + 22];
    const ctrl = [from[0] + Math.cos(a + Math.PI / 2) * 260, from[1] + Math.sin(a + Math.PI / 2) * 260];
    return (t) => [(1 - t) * (1 - t) * from[0] + 2 * t * (1 - t) * ctrl[0] + t * t * end[0], (1 - t) * (1 - t) * from[1] + 2 * t * (1 - t) * ctrl[1] + t * t * end[1]];
  }
  function drawLaunch() {
    if (R.phase === 'orbit' || R.phase === 'tli') return drawOrbit();
    if (R.phase === 'dock') return drawDock();
    if (R.phase === 'coast' || R.phase === 'done') return drawEarthrise();
    if (R.phase === 'fail' && R.fail === 'noMoon') return drawOrbit();
    const a = clamp(R.alt / 70, 0, 1);
    const top = `rgb(${mix(70, 2, a) | 0},${mix(150, 4, a) | 0},${mix(225, 14, a) | 0})`, bot = `rgb(${mix(190, 6, a) | 0},${mix(225, 14, a) | 0},${mix(245, 34, a) | 0})`;
    fillScreen(top, bot);
    stars(clamp((R.alt - 35) / 40, 0, 1));
    if (R.alt > 90) { const k = clamp((R.alt - 90) / 80, 0, 1); ctx.fillStyle = '#2f7fd0'; ctx.beginPath(); ctx.ellipse(0, mix(900, 520, k), 1400, 600, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(140,210,255,.6)'; ctx.lineWidth = 8; ctx.stroke(); }
    // 雲
    if (R.alt < 25) { ctx.fillStyle = `rgba(255,255,255,${0.85 * (1 - R.alt / 25)})`; for (const c of clouds) for (const [dx, dy, k] of [[0, 0, 1], [-0.45, 5, 0.7], [0.5, 4, 0.75]]) { ctx.beginPath(); ctx.ellipse(c.x + dx * c.w, c.y + dy, c.w * 0.5 * k, 13 * k, 0, 0, 7); ctx.fill(); } }
    // 地面和發射塔
    const gy = R.bottom + 12 + R.alt * 90;
    if (gy < 500) {
      ctx.fillStyle = '#5c8f4e'; ctx.fillRect(-2000, gy, 4000, 600);
      ctx.fillStyle = '#9a9a92'; ctx.fillRect(-90, gy - 6, 180, 8);
      ctx.fillStyle = '#c0392b'; ctx.fillRect(-78, gy - 330, 14, 324);
      ctx.strokeStyle = '#7a1f16'; ctx.lineWidth = 1.5; for (let y = gy - 320; y < gy; y += 16) { ctx.beginPath(); ctx.moveTo(-78, y); ctx.lineTo(-64, y + 16); ctx.moveTo(-64, y); ctx.lineTo(-78, y + 16); ctx.stroke(); }
      ctx.fillStyle = '#e0e4e8'; ctx.fillRect(-64, gy - 300, 20, 4); ctx.fillRect(-64, gy - 230, 20, 4);
    }
    for (const p of smoke) { ctx.fillStyle = `rgba(240,238,232,${0.7 * (1 - p.t / 2.4)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    // 丟掉的那幾節
    for (const d of R.debris) { const p = PARTS.find((q) => q.id === d.id); ctx.save(); ctx.translate(d.x, d.y - p.h / 2); ctx.rotate(d.rot); part(p, p.h / 2); ctx.restore(); }
    // 火焰
    const burning = R.phase === 'climb' && R.gap <= 0 && (R.stage === 2 || R.fuel > 0);
    if (burning) flame(0, R.bottom + (R.stage === 0 ? 10 : 4), R.stage === 0, R.stage === 2 ? 0.8 : 1);
    if (R.phase === 'count' && R.t > 2.2) flame(0, R.bottom + 10, true, (R.t - 2.2) * 0.6);
    saturn(0, R.bottom);
    // 標示：每一節的名字
    if (R.phase === 'pad' || R.phase === 'count') {
      let y = R.bottom; const names = [T('第一節', 'Stage 1'), T('第二節', 'Stage 2'), T('第三節', 'Stage 3'), '', T('登月小艇（藏在裡面）', 'Lunar module (inside)'), T('服務艙', 'Service module'), T('指揮艙', 'Command module'), T('逃生塔', 'Escape tower')];
      let ly = 1e9; const gap = narrow ? Math.max(17, 13 / cam.s) : 17; // 窄螢幕：名字之間至少隔 13 點，不要疊在一起
      stackParts().forEach((p, i) => { const mid = y - p.h / 2; y -= p.h; if (!names[i]) return; ly = Math.min(mid, ly - gap); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(p.w / 2 + 4, mid); ctx.lineTo(62, ly); ctx.lineTo(70, ly); ctx.stroke(); label(names[i], 76, ly, { align: 'left', size: narrow ? 11 : 12.5 }); });
      if (narrow) label(T('農神 5 號：111 公尺，比 30 層樓還高', 'Saturn V: 111 m, taller than 30 storeys'), (10 - cam.ox) / cam.s, -400, { size: 12, color: '#fff3d6', align: 'left' }); // 窄螢幕：靠左，讓開右上角的喇叭按鈕
      else label(T('農神 5 號：111 公尺，比 30 層樓還高', 'Saturn V: 111 m, taller than 30 storeys'), 0, -400, { size: 14, color: '#fff3d6' });
    }
    // 燃料表
    if (R.phase === 'climb' && R.stage < 2) {
      const gx = -200, gtop = -330, gh = 220, f = R.fuel, ready = R.gap <= 0 && (f <= M.PERFECT_LEFT && (f > 0 || R.late <= M.PERFECT_LATE));
      const lateBad = R.gap <= 0 && f <= 0 && R.late > M.PERFECT_LATE;
      ctx.fillStyle = 'rgba(8,20,36,.7)'; ctx.beginPath(); ctx.roundRect(gx - 22, gtop - 8, 44, gh + 16, 12); ctx.fill();
      ctx.fillStyle = ready ? '#4ade80' : lateBad ? '#ff5a4a' : f < 0.25 ? '#ffb347' : '#94dfe1';
      ctx.beginPath(); ctx.roundRect(gx - 12, gtop + gh * (1 - f), 24, Math.max(0.01, gh * f), 6); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(gx - 12, gtop, 24, gh, 6); ctx.stroke();
      ctx.fillStyle = 'rgba(74,222,128,.35)'; ctx.fillRect(gx - 12, gtop + gh * (1 - M.PERFECT_LEFT), 24, gh * M.PERFECT_LEFT);
      label(`⛽ ${Math.round(f * 100)}%`, gx, gtop + gh + 22, { size: 13 });
      label(L(STAGE_NAME[R.stage]), gx, gtop - 22, { size: 12.5 });
      if (ready && Math.sin(time * 14) > -0.3) label(T('✂️ 現在分離！', '✂️ Separate now!'), 0, -380, { size: 22, color: '#4ade80' });
      if (lateBad) label(T('引擎熄火，背著空殼越飛越慢！', 'Engines out, dragging an empty shell!'), 0, -380, { size: 16, color: '#ff8a7a' });
      if (R.stage === 0 && f > 0.1) label(T('🔥 每秒燒掉約 15 噸燃料', '🔥 About 15 tons of fuel a second'), narrow ? (cw - 8 - cam.ox) / cam.s : 160, narrow ? (84 - cam.oy) / cam.s : -315, { size: narrow ? 11 : 13, color: '#fff3d6', align: narrow ? 'right' : 'center' });
    }
    if (R.phase === 'climb' && R.stage === 2) label(T('第三節自動點火：衝進地球軌道', 'Stage 3 fires by itself: into Earth orbit'), 0, -380, { size: 15, color: '#cfe8ff' });
    if (R.phase === 'climb' || R.phase === 'fail') label(`T+ ${clockText(R.clock)} · ${fmt(R.alt)} ${T('公里高', 'km up')}`, narrow ? (cw - 8 - cam.ox) / cam.s : 160, narrow ? (67 - cam.oy) / cam.s : -340, { size: narrow ? 11.5 : 13, color: '#e6f0fa', align: narrow ? 'right' : 'center' }); // 窄螢幕：放到喇叭按鈕下面
    if (R.phase === 'fail') { screen(); ctx.fillStyle = 'rgba(120,20,20,.25)'; ctx.fillRect(0, 0, cw, ch); world(); }
  }
  const clockText = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  function drawOrbit() {
    fillScreen('#02040c', '#081430'); stars();
    // 月球（沒有照比例）
    moonBall(OM.x, OM.y, OM.r); label(T('月球（真的遠多了）', 'Moon (really much farther)'), OM.x - 20, OM.y + 50, { size: 12 });
    // 軌道和點火區
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.setLineDash([5, 7]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(OE.x, OE.y, OE.orbit, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    const b = bestAngle();
    if (R.phase === 'orbit') {
      ctx.strokeStyle = `rgba(74,222,128,${0.55 + 0.3 * Math.sin(time * 5)})`; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(OE.x, OE.y, OE.orbit, b - M.TLI_WINDOW, b + M.TLI_WINDOW); ctx.stroke();
      const [lx, ly] = [OE.x + Math.cos(b) * (OE.orbit + 34), OE.y + Math.sin(b) * (OE.orbit + 34)]; label(T('點火區', 'Fire zone'), lx, ly, { size: 13, color: '#86efac' });
    }
    earth(OE.x, OE.y, OE.r);
    if (R.miss) { const path = tliPath(R.miss.from, R.miss.a, true); ctx.strokeStyle = `rgba(255,120,100,${1 - R.miss.t / 2.2})`; ctx.setLineDash([6, 6]); ctx.lineWidth = 2.5; ctx.beginPath(); for (let t = 0; t <= 1; t += 0.05) ctx.lineTo(...path(t)); ctx.stroke(); ctx.setLineDash([]); label('✖', ...path(1), { size: 20, color: '#ff8a7a' }); }
    if (R.phase === 'tli') {
      const path = tliPath(R.tliFrom, R.tliA, false), u = ease(R.tliT);
      ctx.strokeStyle = 'rgba(255,220,120,.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let t = 0; t <= u; t += 0.02) ctx.lineTo(...path(t)); ctx.stroke();
      const [x, y] = path(u), [x2, y2] = path(Math.min(1, u + 0.02)); stackMini(x, y, Math.atan2(y2 - y, x2 - x), u < 0.5);
    } else if (R.phase === 'orbit' || R.fail === 'noMoon') {
      const [x, y] = craftAt(R.orbA); stackMini(x, y, R.orbA + Math.PI / 2, false);
    }
    label(T('地球', 'Earth'), OE.x, OE.y + OE.r + 18, { size: 13 });
    label(`🚀 ${fmt(R.speed)} ${T('公里／小時', 'km/h')}`, 140, 40, { size: 14, color: '#fff3d6' });
    if (R.phase === 'fail') { screen(); ctx.fillStyle = 'rgba(120,20,20,.25)'; ctx.fillRect(0, 0, cw, ch); world(); }
  }
  /** 小小的第三節＋阿波羅太空船（在軌道上）。 */
  function stackMini(x, y, ang, fire) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    if (fire) { ctx.fillStyle = 'rgba(180,215,255,.85)'; ctx.beginPath(); ctx.moveTo(-14, -3); ctx.lineTo(-30 - rnd(6), 0); ctx.lineTo(-14, 3); ctx.fill(); }
    ctx.fillStyle = '#f6f6f2'; ctx.fillRect(-14, -4.5, 16, 9); ctx.fillStyle = '#1d2229'; ctx.fillRect(-14, -4.5, 6, 4.5);
    ctx.fillStyle = '#e3e5e8'; ctx.beginPath(); ctx.moveTo(2, -4.5); ctx.lineTo(9, -3); ctx.lineTo(9, 3); ctx.lineTo(2, 4.5); ctx.fill();
    ctx.fillStyle = '#d9dde2'; ctx.fillRect(9, -3, 6, 6); ctx.fillStyle = '#eef1f4'; ctx.beginPath(); ctx.moveTo(15, -3); ctx.lineTo(20, 0); ctx.lineTo(15, 3); ctx.fill();
    ctx.restore();
  }
  const DOCK_GAP = 24 + 1.4 * 18 - 2;   // 小艇頂端到指揮艙尖端剛好碰在一起
  function drawDock() {
    fillScreen('#02040c', '#06102a'); stars();
    earth(-150, 30, 120);
    const t = R.dockT, cy = -200;
    // 第三節（左邊），外罩打開後漂走
    const drift = t > 0.78 ? (t - 0.78) / 0.22 : 0, sx3 = -40 - drift * 140, rot3 = drift * -0.3;
    ctx.save(); ctx.translate(sx3, cy); ctx.rotate(rot3);
    ctx.fillStyle = '#f6f6f2'; ctx.fillRect(-150, -20, 110, 40); ctx.fillStyle = '#1d2229'; ctx.fillRect(-150, -20, 44, 20); ctx.fillStyle = '#cfd3d8'; ctx.fillRect(-40, -20, 5, 40);
    ctx.fillStyle = '#4f5660'; ctx.beginPath(); ctx.moveTo(-150, -8); ctx.lineTo(-162, -12); ctx.lineTo(-162, 12); ctx.lineTo(-150, 8); ctx.fill();
    const open = clamp(t / 0.12, 0, 1);
    for (const d of [-1, 1]) { ctx.save(); ctx.translate(-35, d * 20); ctx.rotate(d * open * 1.0); ctx.fillStyle = '#e3e5e8'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(48, -d * 6); ctx.lineTo(48, -d * 1); ctx.lineTo(0, d * 3); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.restore();
    // 登月小艇：一開始在外罩裡，最後被指揮艙拉出來
    const lmPull = t > 0.72 ? ease((t - 0.72) / 0.28) : 0, lmX = mix(-49, 110, lmPull);
    ctx.save(); ctx.translate(lmX - 24, cy); ctx.rotate(Math.PI / 2); lunarModule(0, 0, 1, 'both', 0.15); ctx.restore();
    // 指揮艙＋服務艙：往前飛、掉頭、回來對接、拉出小艇
    let x, ang;
    if (t < 0.25) { x = mix(16, 160, ease(t / 0.25)); ang = 0; }
    else if (t < 0.45) { x = 160; ang = Math.PI * ease((t - 0.25) / 0.2); }
    else if (t < 0.72) { x = mix(160, -49 + DOCK_GAP, ease((t - 0.45) / 0.27)); ang = Math.PI; }
    else { x = lmX + DOCK_GAP; ang = Math.PI; }
    if (R.dockT === 0) { x = 16; ang = 0; }
    csm(x, cy, ang, 1.4);
    if (t >= 0.72 || R.dockT === 0) {
      const names = R.dockT === 0 ? [[T('指揮艙：3 位太空人住在這裡', 'Command module: home for 3 astronauts'), 40, cy - 45], [T('服務艙：引擎、氧氣、電', 'Service module: engine, oxygen, power'), 0, cy + 45], [T('登月小艇藏在外罩裡', 'Lunar module hidden inside'), -60, cy - 80]]
        : [[T('指揮艙', 'Command module'), x - 18, cy - 40], [T('服務艙', 'Service module'), x + 20, cy + 40], [T('登月小艇：2 人下到月球', 'Lunar module: takes 2 to the Moon'), lmX - 10, cy - 70]];
      for (const [s, lx, ly] of names) label(s, lx, ly, { size: 12.5 });
    }
    if (t > 0 && t < 0.72) label(T('掉頭……對準……接上！', 'Turn around… line up… dock!'), 0, -370, { size: 15, color: '#fff3d6' });
    if (t >= 0.95) label(T('三位一體，出發去月球！', 'All three together, off to the Moon!'), 0, -370, { size: 16, color: '#86efac' });
  }
  function drawEarthrise() {
    fillScreen('#000', '#050818'); stars();
    const k = ease(R.coastT);
    earth(60, mix(40, -210, k), 58);
    // 月球的地平線
    ctx.fillStyle = '#8c8a86'; ctx.beginPath(); ctx.ellipse(0, 640, 900, 640, 0, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(60,60,70,.35)'; for (const [x, y, r] of [[-180, 40, 40], [110, 60, 26], [-40, 20, 18], [220, 30, 34]]) { ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, 7); ctx.fill(); }
    // 太空船從畫面上方經過
    const fx = mix(-300, 300, (R.coastT * 0.9 + 0.05) % 1);
    ctx.save(); ctx.translate(fx, -320); csm(0, 0, 0, 1); lunarModule(30, 22, 0.55, 'both', 1); ctx.restore();
    if (R.coastT > 0.45) label(T('🌍 地出：地球從月球後面升起來', '🌍 Earthrise: Earth rising over the Moon'), 0, -100, { size: 15, color: '#fff3d6' });
  }

  // ---------- 月球上的一天 ----------
  const mis = () => M.mission(W.mission);
  const TASK_SEC = 1.6;
  function startMission(id) {
    Object.assign(W, { ended: false, mission: id, phase: 'walk', pos: [...M.mission(id).lm], target: null, doing: null, doT: 0, o2: M.mission(id).o2, done: [], driving: false, recall: false, prints: [], liftT: 0, homeDone: 0, homeT: 0, wrong: null, noteT: 0, first: true });
    $('#float')?.replaceChildren(); buildSpots(); renderPanel();
  }
  function goTo(id) {
    if (W.phase !== 'walk' || W.recall) return;
    ac();
    if (id !== 'lm' && (W.done.includes(id) || !mis().sites[id])) { pop(300, 0.08); return; }
    const cur = W.target || W.doing;
    if (id !== 'lm' && cur && cur !== id) { W.note = 'busy:' + cur; W.noteT = 3.5; pop(300, 0.08); renderPanel(); return; }
    if (id !== 'lm' && cur === id) return;
    if (id === 'rille' || id === 'genesis') { if (!W.driving && W.mission === 'a15') { W.note = 'far'; W.noteT = 3.5; } }
    if (W.first && id !== 'lm') { W.first = false; floatText(W.mission === 'a11' ? T('一小步……一大步！', 'One small step… one giant leap!') : T('出發！', "Let's go!"), W.pos[0], W.pos[1] - 60); }
    W.target = id; W.doing = null; pop(560, 0.1); renderPanel();
  }
  const siteAt = (id) => (id === 'lm' ? mis().lm : mis().sites[id].at);
  function stepMoon(dt) {
    W.noteT = Math.max(0, W.noteT - dt);
    if (W.phase === 'walk') {
      const m = mis();
      if (W.target) {
        const to = siteAt(W.target), d = Math.hypot(to[0] - W.pos[0], to[1] - W.pos[1]), v = (W.driving ? 300 : 150) * dt;
        const step = Math.min(d, v), next = d > 0 ? [W.pos[0] + ((to[0] - W.pos[0]) / d) * step, W.pos[1] + ((to[1] - W.pos[1]) / d) * step] : to;
        W.o2 -= M.travel(W.mission, W.pos, next, W.driving);
        const lastP = W.prints[W.prints.length - 1];
        if (!lastP || Math.hypot(next[0] - lastP[0], next[1] - lastP[1]) > (W.driving ? 7 : 11)) W.prints.push([next[0], next[1], W.driving ? 1 : 0, Math.atan2(to[1] - W.pos[1], to[0] - W.pos[0])]);
        if (W.prints.length > 900) W.prints.shift();
        W.pos = next;
        if (step >= d - 0.01) {
          W.pos = [...to];
          if (W.target === 'lm') { W.target = null; if (W.recall) { W.recall = false; W.note = 'recalled'; W.noteT = 4; } else pop(420, 0.1); renderPanel(); }
          else { W.doing = W.target; W.doT = 0; W.target = null; renderPanel(); }
        }
      } else if (W.doing) {
        const s = m.sites[W.doing]; W.doT += dt / TASK_SEC; W.o2 -= s.min * dt / TASK_SEC;
        if (Math.random() < dt * 6) pop(900 + rnd(300), 0.03);
        if (W.doT >= 1) finishTask(W.doing);
      }
      // 氧氣只夠走回小艇了：休士頓叫你回來
      const back = M.travel(W.mission, W.pos, m.lm, W.driving);
      if (!W.recall && (W.target || W.doing) && W.target !== 'lm' && W.o2 <= back + 0.6) {
        W.recall = true; W.doing = null; W.target = 'lm'; W.note = 'recall'; W.noteT = 99; tone('square', 660, 660, 0.15, 0.08); tone('square', 660, 660, 0.15, 0.08, 0.25); renderPanel();
      }
      W.o2 = Math.max(0, W.o2);
    } else if (W.phase === 'lift') {
      W.liftT += dt / 3;
      if (W.liftT >= 1) { W.phase = 'home'; W.homeDone = 0; W.homeT = 1; stopRoar(); renderPanel(); }
    } else if (W.phase === 'home') {
      W.homeT = Math.min(1, W.homeT + dt / 2.4);
      if (W.homeDone === 5 && W.homeT >= 1 && !W.ended) { W.ended = true; award('home'); renderPanel(); }
    }
    updateMoon();
  }
  function finishTask(id) {
    W.done.push(id); W.doing = null; W.doT = 0;
    if (id === 'rover') W.driving = true;
    ding(); floatText(`${SITE[id].ico} ✓`, ...mis().sites[id].at.map((v, i) => (i ? v - 50 : v)));
    W.note = 'did:' + id; W.noteT = 6;
    if (id === 'flag') award('flag');
    if (id === 'mirror') award('mirror');
    if (mis().sites[id].rock) award('rocks');
    if (W.mission === 'a15' && (id === 'rille' || id === 'genesis') && W.driving) award('rover');
    renderPanel();
  }
  const atLM = () => !W.target && !W.doing && Math.hypot(W.pos[0] - mis().lm[0], W.pos[1] - mis().lm[1]) < 1;
  function liftoff() {
    if (W.phase !== 'walk' || !atLM() || !M.missionDone(W.mission, W.done)) return;
    ac(); W.phase = 'lift'; W.liftT = 0; setRoar(0.5, 400); boom(0.45); renderPanel();
  }
  function homeStep(id) {
    if (W.phase !== 'home' || W.homeT < 1) return;
    ac();
    const need = M.nextStep(W.homeDone);
    if (id === need) {
      W.homeDone++; W.homeT = 0; W.wrong = null; W.note = 'home:' + id; W.noteT = 99;
      if (id === 'burn') { boom(0.3); } else if (id === 'reentry') { burst('lowpass', 1600, 200, 2.4, 0.5); if (!reduce) shake = 0.8; } else if (id === 'chute') { burst('bandpass', 900, 300, 0.5, 0.25); setTimeout(() => burst('lowpass', 1200, 120, 1, 0.5), 1700); } else pop(520, 0.12);
      renderPanel();
    } else if (W.homeDone < 5) {
      W.wrong = id; tone('sine', 330, 200, 0.3, 0.14); if (!reduce) shake = 0.15; renderPanel();
    }
  }

  function moonGround() {
    fillScreen('#000', '#06070d'); stars(0.9);
    const a15 = W.mission === 'a15', EARTH = a15 ? [-20, -212] : [225, -212];
    earth(...EARTH, 20);
    if (a15) {
      // 亞平寧山脈
      ctx.fillStyle = '#7d766d'; ctx.beginPath(); ctx.moveTo(40, -140); ctx.lineTo(110, -205); ctx.lineTo(160, -170); ctx.lineTo(230, -230); ctx.lineTo(320, -150); ctx.lineTo(320, -130); ctx.lineTo(40, -130); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.moveTo(110, -205); ctx.lineTo(130, -150); ctx.lineTo(96, -150); ctx.fill(); ctx.beginPath(); ctx.moveTo(230, -230); ctx.lineTo(250, -150); ctx.lineTo(205, -150); ctx.fill();
    }
    const g = ctx.createLinearGradient(0, -140, 0, 190); g.addColorStop(0, '#6e6b67'); g.addColorStop(1, '#b9b5ad');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-400, 400); ctx.lineTo(-400, -138); for (let x = -400; x <= 400; x += 20) ctx.lineTo(x, -140 + 3 * Math.sin(x * 0.05) + 2 * Math.sin(x * 0.13)); ctx.lineTo(400, 400); ctx.fill();
    if (a15) { ctx.strokeStyle = '#3e3c3a'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-320, -60); ctx.bezierCurveTo(-260, -100, -200, -70, -170, -120); ctx.bezierCurveTo(-150, -140, -110, -132, -80, -142); ctx.stroke(); ctx.strokeStyle = '#575350'; ctx.lineWidth = 6; ctx.stroke(); }
    const craters = W.mission === 'a11' ? [[-150, 160, 34], [160, 165, 24], [-260, 60, 26], [250, 40, 20], [-40, -40, 22], [10, -92, 46], [-200, -110, 18], [140, -70, 16]] : [[-160, 165, 28], [170, 168, 22], [-30, -30, 20], [80, -60, 14], [260, 60, 18], [-260, 80, 22]];
    for (const [x, y, r] of craters) { const sq = 0.32 + 0.1 * clamp((y + 140) / 330, 0, 1); ctx.fillStyle = 'rgba(60,58,56,.45)'; ctx.beginPath(); ctx.ellipse(x, y, r, r * sq, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(230,226,218,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y + 1, r, r * sq, 0, 0.1, Math.PI - 0.1); ctx.stroke(); }
    // 腳印和車輪痕
    for (const [x, y, car, a] of W.prints) {
      if (car) { ctx.fillStyle = 'rgba(70,66,62,.55)'; for (const o of [-6, 6]) { ctx.beginPath(); ctx.arc(x + Math.cos(a + Math.PI / 2) * o, y + Math.sin(a + Math.PI / 2) * o * 0.6, 1.8, 0, 7); ctx.fill(); } }
      else { ctx.fillStyle = 'rgba(70,66,62,.6)'; ctx.beginPath(); ctx.ellipse(x, y, 2.6, 1.4, a, 0, 7); ctx.fill(); }
    }
  }
  function drawSiteThings() {
    const m = mis(), done = (k) => W.done.includes(k);
    for (const [id, s] of Object.entries(m.sites)) {
      const [x, y] = s.at, k = W.doing === id ? W.doT : done(id) ? 1 : 0;
      if (id === 'flag' && k > 0) { const h = 46 * ease(k); ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke(); if (k > 0.6) { const fw = 30, fh = 18, fy = y - h; for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? '#fff' : '#c0392b'; ctx.fillRect(x + 1, fy + (i * fh) / 7, fw, fh / 7 + 0.3); } ctx.fillStyle = '#2c3e8f'; ctx.fillRect(x + 1, fy, 13, 10); ctx.strokeStyle = '#e8e8e8'; ctx.beginPath(); ctx.moveTo(x, fy); ctx.lineTo(x + fw + 1, fy); ctx.stroke(); } }
      if (id === 'foot' && k > 0) { ctx.fillStyle = 'rgba(60,56,52,.75)'; ctx.beginPath(); ctx.ellipse(x, y, 10, 5, 0.3, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(200,196,188,.5)'; ctx.lineWidth = 1; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(x + i * 2.6 - 2, y - 3.5); ctx.lineTo(x + i * 2.6 + 2, y + 3.5); ctx.stroke(); } if (W.doing === id && W.doT > 0.5 && W.doT < 0.7) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(x, y - 10, 40, 0, 7); ctx.fill(); } }
      if (id === 'seis' && k > 0) { ctx.globalAlpha = ease(k); ctx.fillStyle = '#d9b44a'; ctx.fillRect(x - 6, y - 14, 12, 14); ctx.fillStyle = '#28426e'; ctx.fillRect(x - 22, y - 12, 15, 9); ctx.fillRect(x + 7, y - 12, 15, 9); ctx.globalAlpha = 1; }
      if (id === 'mirror' && k > 0) {
        ctx.globalAlpha = ease(k); ctx.fillStyle = '#8c939c'; ctx.save(); ctx.translate(x, y - 10); ctx.rotate(-0.35); ctx.fillRect(-16, -8, 32, 16); ctx.fillStyle = '#c7e6ff'; for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.arc(-12 + i * 8, -4 + j * 8, 2.6, 0, 7); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1;
        if (done(id)) { const ph = (time * 0.7) % 1; if (ph < 0.45) { const e = W.mission === 'a15' ? [-20, -212] : [225, -212], u = ph / 0.45; ctx.strokeStyle = 'rgba(255,60,60,.9)'; ctx.lineWidth = 2; ctx.beginPath(); const a1 = Math.min(1, u * 2), a0 = Math.max(0, u * 2 - 1); ctx.moveTo(mix(e[0], x, a0), mix(e[1], y - 12, a0)); ctx.lineTo(mix(e[0], x, a1), mix(e[1], y - 12, a1)); ctx.stroke(); } }
      }
      if (s.rock) {
        const n = done(id) ? 0 : 4;
        for (let i = 0; i < n; i++) { ctx.fillStyle = id === 'genesis' && i === 0 ? '#f6f3ea' : '#5b5753'; ctx.beginPath(); ctx.ellipse(x - 14 + i * 9, y + (i % 2) * 4 - 2, 5 + (i % 3), 3.4, 0.3 * i, 0, 7); ctx.fill(); }
        if (id === 'genesis' && !done(id)) { const tw = Math.max(0, Math.sin(time * 4)); ctx.strokeStyle = `rgba(255,255,255,${tw})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - 14, y - 10); ctx.lineTo(x - 14, y + 4); ctx.moveTo(x - 21, y - 3); ctx.lineTo(x - 7, y - 3); ctx.stroke(); }
        if (done(id)) { ctx.fillStyle = '#e8e3d6'; ctx.beginPath(); ctx.roundRect(x - 6, y - 9, 12, 10, 3); ctx.fill(); }
      }
      if (id === 'rover' && !done(id) && W.doing !== id) { ctx.fillStyle = '#b8bcc3'; ctx.fillRect(x - 12, y - 16, 24, 14); ctx.strokeStyle = '#7a7f87'; ctx.lineWidth = 1.5; ctx.strokeRect(x - 12, y - 16, 24, 14); }
      if (W.doing === id) { ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y - 62, 11, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * W.doT); ctx.stroke(); }
    }
  }
  function drawMoon() {
    if (W.phase === 'home') return drawHome();
    moonGround();
    const m = mis();
    drawSiteThings();
    // 登月小艇
    const [lx, ly] = m.lm;
    if (W.phase === 'lift') {
      lunarModule(lx, ly, 1.5, 'descent');
      const h = ease(W.liftT) * 420; flame(lx, ly - 22 * 1.5 - h + 4, false, 0.7);
      lunarModule(lx, ly - h, 1.5, 'ascent');
      if (W.liftT > 0.25) label(T('登陸段留下來，當作發射台', 'The descent stage stays behind as a launch pad'), lx, ly + 22, { size: 13, color: '#fff3d6' });
      if (W.liftT > 0.25) label(T('返航段帶太空人回軌道', 'The ascent stage carries the crew to orbit'), lx, -200, { size: 13, color: '#cfe8ff' });
    } else lunarModule(lx, ly, 1.5, 'both');
    // 太空人（和月球車）
    if (W.phase === 'walk') {
      const moving = !!W.target, to = W.target ? siteAt(W.target) : null, face = to && to[0] < W.pos[0] ? -1 : 1;
      const hop = moving && !W.driving ? Math.abs(Math.sin(time * 7)) * 10 : 0, bend = W.doing ? 0.5 + 0.3 * Math.sin(time * 8) : 0;
      if (W.driving) rover(W.pos[0], W.pos[1], 1.15, face, true);
      else astronaut(W.pos[0], W.pos[1], 1.25, { hop, bend, face });
      if (W.mission === 'a11' && !W.driving) { const other = [lx + 34, ly + 6]; if (!(Math.abs(W.pos[0] - lx) < 1 && Math.abs(W.pos[1] - ly) < 1)) astronaut(other[0], other[1], 1.1, { face: -1, bend: 0.2 * Math.sin(time) }); }
      // 去程的預覽：從現在的位置走到目標
      if (W.target && W.target !== 'lm') { ctx.strokeStyle = 'rgba(255,243,214,.6)'; ctx.setLineDash([4, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W.pos[0], W.pos[1]); ctx.lineTo(...to); ctx.stroke(); ctx.setLineDash([]); }
      if (W.recall) label(T('📻 休士頓：馬上回小艇！', '📻 Houston: back to the lander now!'), 0, -225, { size: 17, color: '#ffb4a8' });
    }
    label(W.mission === 'a11' ? T('阿波羅 11 號・寧靜海・1969', 'Apollo 11 · Sea of Tranquility · 1969') : T('阿波羅 15 號・哈德利溪谷・1971', 'Apollo 15 · Hadley Rille · 1971'), -150, -235, { size: 13, color: '#e6f0fa' });
  }
  function drawHome() {
    const step = W.homeDone, k = ease(W.homeT);
    if (step < 2) {
      fillScreen('#000', '#050818'); stars();
      moonBall(0, 560, 520);
      const cx = 30, cy = -120;
      if (step === 0) { csm(cx + 70, cy, Math.PI, 2.2); lunarModule(cx - 60, cy + 90 - Math.sin(time * 0.8) * 6, 1.5, 'ascent'); label(T('返航段', 'Ascent stage'), cx - 60, cy + 115, { size: 12.5 }); label(T('指揮艙在月球軌道上等你', 'The command module waits in lunar orbit'), cx, cy - 70, { size: 13 }); }
      else { const dx = k * 140; csm(cx + 70, cy, Math.PI, 2.2); ctx.save(); ctx.translate(cx + 30 - dx, cy + dx * 0.4); ctx.rotate(-Math.PI / 2 - k * 0.6); lunarModule(0, 0, 1.5, 'ascent'); ctx.restore(); if (W.homeT >= 1) label(T('返航段被丟掉了，留在月球軌道', 'The ascent stage is let go in lunar orbit'), cx - 60, cy + 90, { size: 12.5 }); }
    } else if (step < 4) {
      fillScreen('#000', '#050818'); stars();
      const er = step === 2 ? mix(40, 150, k) : 150; earth(160, 140, er);
      if (step === 2) { moonBall(mix(-150, -330, k), mix(-280, -380, k), mix(60, 20, k)); csm(-40, -150, 0.5, 2.2, { fire: W.homeT < 0.6 ? 1 : 0 }); }
      else { const d = k * 90; csm(-80 - d, -170 - d * 0.5, 0.5 - k * 0.8, 2.2, { cm: false }); cmAlone(-10, -130, 0.5 + Math.PI * ease(clamp(W.homeT * 1.3, 0, 1)), 2.2, 0); if (W.homeT >= 1) label(T('熱盾（咖啡色）朝向地球', 'Heat shield (brown) facing Earth'), -20, -80, { size: 12.5 }); }
    } else {
      // 大氣層和海
      const sky = step === 4 ? k : 1;
      fillScreen(`rgb(${mix(5, 80, sky) | 0},${mix(8, 160, sky) | 0},${mix(24, 230, sky) | 0})`, `rgb(${mix(10, 190, sky) | 0},${mix(20, 225, sky) | 0},${mix(40, 245, sky) | 0})`);
      stars(1 - sky);
      if (step === 4) {
        const y = mix(-260, -60, k), glow = Math.sin(Math.PI * clamp(W.homeT * 1.1, 0, 1));
        const g = ctx.createRadialGradient(0, y + 20, 4, 0, y + 20, 80); g.addColorStop(0, `rgba(255,240,180,${glow})`); g.addColorStop(0.4, `rgba(255,120,40,${0.8 * glow})`); g.addColorStop(1, 'rgba(255,60,20,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, y - 10, 60, 90, 0, 0, 7); ctx.fill();
        cmAlone(0, y, Math.PI / 2 + Math.PI, 2.2, glow);
        if (glow > 0.3) label(T('🔥 熱盾表面大約 2,700°C！', '🔥 Heat shield surface about 2,700°C!'), 0, y + 90, { size: 15, color: '#fff3d6' });
      } else {
        // 海
        ctx.fillStyle = '#1f6fb2'; ctx.fillRect(-1000, 120, 2000, 600);
        ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -400; x <= 400; x += 14) ctx.lineTo(x, 120 + 2 * Math.sin(x * 0.05 + time * 2)); ctx.stroke();
        ctx.fillStyle = '#4b5966'; ctx.beginPath(); ctx.moveTo(150, 120); ctx.lineTo(290, 120); ctx.lineTo(280, 104); ctx.lineTo(160, 104); ctx.fill(); ctx.fillRect(250, 88, 14, 16);
        label(T('太平洋', 'Pacific Ocean'), -200, 160, { size: 14, color: '#e6f6fb' });
        const y = mix(-220, 110, k);
        if (W.homeT < 1) for (const [dx, col] of [[-62, '#e74c3c'], [0, '#fff'], [62, '#e74c3c']]) { const top = y - 130 + Math.abs(dx) * 0.25; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, y - 30); ctx.lineTo(dx - 34, top + 4); ctx.moveTo(0, y - 30); ctx.lineTo(dx + 34, top + 4); ctx.stroke(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(dx, top + 4, 36, 26, 0, Math.PI, 0); ctx.fill(); ctx.strokeStyle = '#e74c3c'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.strokeStyle = 'rgba(200,60,50,.6)'; ctx.lineWidth = 1; for (const k of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(dx + k * 36, top + 4); ctx.lineTo(dx + k * 20, top - 20); ctx.stroke(); } }
        cmAlone(0, Math.min(y, 112), -Math.PI / 2, 2.2, 0);
        if (W.homeT >= 1) { for (let i = 0; i < 3; i++) { const f = (time * 0.6 + i / 3) % 1; ctx.strokeStyle = `rgba(255,255,255,${1 - f})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 122, 20 + f * 90, (20 + f * 90) * 0.2, 0, 0, 7); ctx.stroke(); } label(T('撲通！平安回家！', 'Splash! Safely home!'), 0, -200, { size: 22, color: '#fff3d6' }); }
      }
    }
  }
  /** 只剩指揮艙：尖端朝 ang 方向，底部是熱盾。 */
  function cmAlone(x, y, ang, s, glow) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    ctx.fillStyle = glow > 0.2 ? `rgb(${mix(138, 255, glow) | 0},${mix(90, 150, glow) | 0},${mix(52, 60, glow) | 0})` : '#8a5a34'; ctx.beginPath(); ctx.ellipse(-1, 0, 4, 13, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#eef1f4'; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(16, -3); ctx.lineTo(18, 0); ctx.lineTo(16, 3); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3c4e66'; ctx.beginPath(); ctx.arc(7, -3.5, 1.6, 0, 7); ctx.fill();
    ctx.restore();
  }

  // ---------- 版面 ----------
  function launchTalk() {
    const g = R.noteT > 0 ? R.note : '';
    if (R.phase === 'pad') return T('這是<b>農神 5 號</b>，111 公尺高，比 30 層樓還高！它分成<b>三節</b>，像接力賽一樣：一節的燃料燒完，就要<b>丟掉</b>，換下一節推。按<b>發射</b>吧！', 'This is the <b>Saturn V</b>, 111 metres tall, taller than a 30-storey building! It comes in <b>three stages</b>, like a relay race: when one runs out of fuel it is <b>dropped</b> and the next one pushes. Press <b>launch</b>!');
    if (R.phase === 'count') return T('1969 年 7 月 16 日，美國佛羅里達……倒數！', '16 July 1969, Florida, USA… countdown!');
    if (R.phase === 'climb') {
      if (g === 'perfect') return T('<b>剛剛好！</b>空殼丟掉，火箭變輕，下一節接棒繼續加速。', '<b>Just right!</b> The empty shell drops away, the rocket gets lighter and the next stage takes the baton.');
      if (g === 'early') return T('<b>太早了！</b>那一節還有燃料就被丟掉，少加了好多速度。', '<b>Too early!</b> That stage still had fuel when it was dropped, so the rocket lost a lot of speed.');
      if (g === 'late') return T('<b>太晚了！</b>燃料燒完後還背著又大又重的空殼，引擎沒在推，地球一直把火箭往回拉。', '<b>Too late!</b> The stage burned out but the big heavy empty shell stayed on, with no engine pushing while the Earth kept pulling back.');
      if (R.stage === 2) return T('第三節自己點火了。它要燒到時速 <b>28,000 公里</b>，火箭才能繞著地球轉、不掉下來。燃料要<b>省著用</b>，還要留著飛向月球！', 'Stage 3 has lit by itself. It has to reach <b>28,000 km/h</b> so the rocket can circle the Earth without falling. It must <b>save fuel</b> for the trip to the Moon!');
      if (R.fuel <= 0 && R.gap <= 0) return T('<b>燃料燒完了，快按「分離！」</b>', '<b>Out of fuel, press “Separate!” now!</b>');
      if (R.stage === 0) return T('第一節的 5 具大引擎<b>每秒燒掉大約 15 噸燃料</b>！看左邊的燃料表，<b>快燒完、變綠色的時候</b>按「分離！」。', 'The 5 big engines of stage 1 burn <b>about 15 tons of fuel every second</b>! Watch the fuel gauge on the left and press “Separate!” <b>when it is nearly empty and turns green</b>.');
      return T('第二節接棒了！一樣，燃料表<b>變綠色</b>就分離。逃生塔已經用不到，自己飛走了。', 'Stage 2 has the baton! Same again: separate when the gauge <b>turns green</b>. The escape tower is not needed any more and has flown off.');
    }
    if (R.phase === 'orbit') {
      if (g === 'miss') return T('<b>沒對準！</b>這時候點火，會飛到月球旁邊去。等太空船轉到<b>綠色的點火區</b>再按。', '<b>Not lined up!</b> Firing now would miss the Moon. Wait until the spacecraft reaches the <b>green fire zone</b>.');
      return T(`進入地球軌道了！第三節還剩 <b>${Math.round(R.s3)} 份</b>燃料。等太空船轉到<b>綠色的點火區</b>，再點火飛向月球。`, `In Earth orbit! Stage 3 has <b>${Math.round(R.s3)} shares</b> of fuel left. Wait until the spacecraft reaches the <b>green fire zone</b>, then fire for the Moon.`);
    }
    if (R.phase === 'tli') return T('第三節再點火一次，加速到<b>時速大約 39,000 公里</b>，離開地球，往將近 40 萬公里外的月球出發！', 'Stage 3 fires once more, speeding up to <b>about 39,000 km/h</b> to leave the Earth for the Moon, nearly 400,000 km away!');
    if (R.phase === 'dock') return R.dockT === 0 ? T('阿波羅太空船是<b>三位一體</b>：指揮艙、服務艙，還有藏在外罩裡的<b>登月小艇</b>。讓指揮艙<b>掉頭</b>，把小艇接出來！', 'The Apollo spacecraft is <b>three in one</b>: command module, service module and the <b>lunar module</b> hidden in its cover. Turn the command module <b>around</b> and pull the lander out!') : T('外罩打開……指揮艙往前飛、掉頭，鼻子對鼻子接上登月小艇，再把它拉出來。', 'The cover opens… the command module flies ahead, turns around, docks nose to nose with the lander and pulls it out.');
    if (R.phase === 'coast' || R.phase === 'done') return T('飛了三天，到了月球！從月球軌道看，地球像從月亮的地平線<b>升起來</b>。1968 年平安夜，<b>阿波羅 8 號</b>第一次繞到月球背後，拍下這張有名的「地出」。接下來，<b>降落月球</b>吧！', 'Three days later, the Moon! From lunar orbit the Earth seems to <b>rise</b> over the Moon\'s horizon. On Christmas Eve 1968, <b>Apollo 8</b> first flew around the Moon and took the famous “Earthrise” photo. Next, <b>land on the Moon</b>!');
    if (R.phase === 'fail') {
      if (R.fail === 'noOrbit') return T('<b>第三節的燃料用光了，還不夠快，進不了地球軌道！</b>前面兩節浪費太多速度了。再試一次：燃料表變綠色才分離。', '<b>Stage 3 ran out of fuel before it was fast enough to reach orbit!</b> The first two stages wasted too much speed. Try again: separate when the gauge turns green.');
      return T(`<b>進入地球軌道了，可是第三節只剩 ${Math.round(R.s3)} 份燃料</b>，至少要 ${M.TLI_FUEL} 份才飛得到月球。前面分離得不夠準，第三節多燒了好多。再試一次！`, `<b>You reached Earth orbit, but stage 3 has only ${Math.round(R.s3)} shares of fuel left</b>, and it needs at least ${M.TLI_FUEL} to reach the Moon. The earlier separations were off, so stage 3 had to burn extra. Try again!`);
    }
    return '';
  }
  function moonTalk() {
    const n = W.noteT > 0 ? W.note : '';
    if (W.phase === 'lift') return T('起飛！<b>登陸段</b>留在月球當發射台，<b>返航段</b>帶著兩位太空人和月岩飛回軌道。', 'Liftoff! The <b>descent stage</b> stays on the Moon as a launch pad, and the <b>ascent stage</b> carries the two astronauts and the moon rocks back to orbit.');
    if (W.phase === 'home') {
      if (W.homeDone >= 5) return W.mission === 'a11' ? T('<b>平安回家！</b>1969 年 7 月 24 日，阿波羅 11 號降落在太平洋。從 1969 到 1972 年，阿波羅一共 <b>6 次登月、12 個人</b>在月球上走過，帶回 <b>382 公斤</b>的月岩和月壤。', '<b>Safely home!</b> On 24 July 1969, Apollo 11 splashed down in the Pacific. From 1969 to 1972 Apollo landed on the Moon <b>6 times</b>, <b>12 people</b> walked there, and they brought back <b>382 kilograms</b> of moon rocks and soil.') : T('<b>平安回家！</b>阿波羅 15 號是第一次帶月球車的任務，跑得比走路遠好多。阿波羅一共有 <b>12 個人</b>在月球上走過。', '<b>Safely home!</b> Apollo 15 was the first mission with a rover, which went much farther than walking. In all, <b>12 people</b> walked on the Moon during Apollo.');
      if (W.wrong) return T('<b>還不行！</b>', '<b>Not yet!</b> ') + HOME[M.nextStep(W.homeDone)].hint[lang];
      if (n.startsWith('home:')) return L(HOME[n.slice(5)].done) + (W.homeDone < 5 ? T(' 下一步是什麼？', ' What comes next?') : '');
      return T('回家有<b>五個步驟</b>，一定要照順序！想一想：哪一個要先做？', 'Going home takes <b>five steps</b>, in the right order! Think: which one comes first?');
    }
    if (W.recall) return T('<b>📻 休士頓呼叫：氧氣只夠走回小艇了，馬上回去！</b>真的太空人會一直盯著氧氣，絕對不冒險。', '<b>📻 Houston calling: there is only enough oxygen to get back, return now!</b> Real astronauts watch their oxygen all the time and never take chances.');
    if (n === 'recalled') return T('平安回到小艇了。剛剛那個任務沒做完。看看<b>還剩多少氧氣</b>，挑近一點的任務，或是按<b>⟲ 重來</b>換個順序。', 'Safely back at the lander. That last job did not get done. Check <b>how much oxygen is left</b> and pick a closer job, or press <b>⟲ Start over</b> to try another order.');
    if (n.startsWith('busy:')) { const c = n.slice(5); return T(`<b>先把現在的事做完喔！</b>正在${W.doing ? '做' : '前往'}「${L(c === 'lm' ? ['小艇', 'the lander'] : SITE[c].name)}」，到了、做完才能選下一個。`, `<b>Finish this one first!</b> You are ${W.doing ? 'working on' : 'heading to'} “${L(c === 'lm' ? ['小艇', 'the lander'] : SITE[c].name)}”. Pick the next job when it is done.`); }
    if (n === 'far') return T('走路去那麼遠，氧氣不夠來回喔！先<b>放下月球車</b>，開車去快多了。', 'Walking that far will use up the oxygen! <b>Unpack the rover</b> first; driving is much faster.');
    if (n.startsWith('did:')) return L(SITE[n.slice(4)].done);
    const done = M.missionDone(W.mission, W.done);
    if (atLM() && done) return T('必做的任務都完成了！可以再做別的，或按<b>🚀 起飛回家</b>。', 'All the must-do jobs are done! Do some more, or press <b>🚀 Lift off for home</b>.');
    if (W.mission === 'a11' && W.first) return T('1969 年 7 月 20 日，老鷹號降落在月球！阿姆斯壯踩下去說：「這是個人的一小步，卻是人類的一大步。」<b>點地圖上的圓圈</b>出發，氧氣有限，記得<b>走回小艇</b>！', 'On 20 July 1969 the Eagle landed on the Moon! Armstrong stepped down and said: “That\'s one small step for man, one giant leap for mankind.” <b>Tap a circle on the map</b> to set off. Oxygen is limited, so remember to <b>walk back to the lander</b>!');
    if (W.mission === 'a15' && W.first) return T('1971 年，阿波羅 15 號降落在山和溪谷旁邊。這次有<b>月球車</b>！先把它放下來，就能開到遠遠的哈德利溪谷和山腳。', 'In 1971 Apollo 15 landed between mountains and a valley. This time there is a <b>rover</b>! Unpack it first and you can drive to faraway Hadley Rille and the foot of the mountains.');
    if (W.target === 'lm') return T('走回小艇……', 'Heading back to the lander…');
    if (W.doing) return T('工作中……每件事都要花時間和氧氣。', 'Working… every job takes time and oxygen.');
    const miss = mis().need.filter((k) => !(k === 'rock' ? Object.keys(mis().sites).some((x) => mis().sites[x].rock && W.done.includes(x)) : W.done.includes(k)));
    if (miss.length && (atLM() || W.done.length)) return T('<b>還不能起飛！還差：</b>', '<b>Not ready to lift off! Still missing:</b> ') + miss.map((k) => k === 'rock' ? T('🪨 撿月岩', '🪨 Collect rocks') : SITE[k].ico + ' ' + L(SITE[k].name)).join(T('、', ', ')) + T('。點地圖上的圓圈或下面的按鈕去做。', '. Tap a circle on the map or a button below.');
    return W.mission === 'a11' ? T('<b>★ 必做</b>：插國旗、放反射鏡，石頭<b>撿一處</b>就好。氧氣不夠全部做完，要<b>挑一挑、排順序</b>，最後走回小艇！', '<b>★ Must do</b>: plant the flag, set up the mirror and collect rocks from <b>at least one</b> spot. There is not enough oxygen for everything, so <b>choose, plan the order</b> and walk back to the lander!') : T('<b>★ 必做</b>：放下月球車、去哈德利溪谷、找山腳的白色石頭，最後開回小艇！', '<b>★ Must do</b>: unpack the rover, visit Hadley Rille, find the white rock at the mountain, then drive back to the lander!');
  }
  const dexHTML = () => `<div class="dex"><h3>${T('任務徽章', 'Mission badges')}<span>${badges.length} / ${BADGES.length}</span></h3>
    <div class="row badges">${BADGES.map((b) => `<div class="badge ${badges.includes(b.id) ? 'got' : 'locked'}${fresh === b.id ? ' fresh' : ''}" title="${L(b.how)}"><span class="big">${b.ico}</span><span>${L(b.name)}</span></div>`).join('')}</div></div>`;
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id || document.activeElement?.dataset?.focus;
    if (tab === 'launch') {
      const done = R.phase === 'coast' || R.phase === 'done';
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        ${R.phase === 'done' ? `<button class="cta next" id="next" type="button">${T('下一步：月球上的一天 →', 'Next: a day on the Moon →')}</button><button class="ghost" id="again" type="button">⟲ ${T('再發射一次', 'Launch again')}</button>`
    : `<button class="cta" id="act" type="button"></button>`}
        <div class="meters">
          <div class="meter"><span>🚀 ${T('速度（公里／小時）', 'Speed (km/h)')}</span><b id="m-speed"></b><span class="bar"><i id="m-speedbar"></i></span></div>
          <div class="meter"><span>⏱️ ${T('任務時鐘', 'Mission clock')}</span><b id="m-clock"></b><span class="bar"><i id="m-s3bar"></i></span></div>
        </div>
        <ul class="stagelist" aria-label="${T('三節火箭', 'Three stages')}">
          ${[0, 1, 2].map((i) => `<li id="st-${i}"><span class="n">${i + 1}</span><span class="nm">${L(STAGE_NAME[i])}</span><span class="fb"><i id="st-bar-${i}"></i></span><b id="st-g-${i}"></b></li>`).join('')}
        </ul>
        <ul class="missions" aria-label="${T('任務', 'Missions')}">
          <li id="ms-orbit">${T('三節接力，進入地球軌道', 'Relay all three stages into Earth orbit')}</li><li id="ms-tli">${T('在點火區點火，飛向月球', 'Fire in the zone for the Moon')}</li><li id="ms-dock">${T('掉頭接出登月小艇', 'Turn around and pull out the lander')}</li>
        </ul>
        ${done ? dexHTML() : ''}`;
      $('#act')?.addEventListener('click', act);
      $('#next')?.addEventListener('click', () => setTab('moon'));
      $('#again')?.addEventListener('click', resetLaunch);
      launchKey = ''; updateLaunch();
    } else {
      const m = mis(), walk = W.phase === 'walk', a15ok = badges.includes('home');
      const siteBtns = Object.keys(m.sites).map((id) => `<button type="button" class="site" data-site="${id}" data-focus="site-${id}"></button>`).join('');
      panel.innerHTML = `
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>
        <div class="mis-pick" role="group" aria-label="${T('選任務', 'Choose a mission')}">
          <button type="button" id="pick-a11" aria-pressed="${W.mission === 'a11'}">🌕 ${T('阿波羅 11 號', 'Apollo 11')}<small>1969 · ${T('走路', 'on foot')}</small></button>
          <button type="button" id="pick-a15" aria-pressed="${W.mission === 'a15'}" ${a15ok ? '' : 'disabled'}>${a15ok ? '🚙' : '🔒'} ${T('阿波羅 15 號', 'Apollo 15')}<small>1971 · ${a15ok ? T('月球車', 'rover') : T('先平安回家一次', 'Get home once first')}</small></button>
        </div>
        ${walk ? `<div class="meters">
          <div class="meter"><span>🫁 ${T('氧氣', 'Oxygen')}</span><b id="m-o2"></b><span class="bar"><i id="m-o2bar"></i></span></div>
          <div class="meter"><span>🪨 ${T('月岩', 'Moon rocks')}</span><b id="m-rock"></b><span class="bar"><i id="m-backbar"></i></span></div>
        </div>
        <div class="sites" aria-label="${T('任務地點', 'Job sites')}">${siteBtns}</div>
        <div class="row2"><button class="cta" id="lift" type="button">🚀 ${T('起飛回家', 'Lift off for home')}</button><button class="cta home-btn" id="tolm" type="button">🏠 ${T('回小艇', 'Back to lander')}</button></div>
        <button class="ghost" id="restart" type="button">⟲ ${T('重來', 'Start over')}</button>` : ''}
        ${W.phase === 'home' ? `<div class="homesteps" role="group" aria-label="${T('回家的步驟', 'Steps home')}">${HOME_ORDER.map((id) => { const i = M.HOME_STEPS.indexOf(id), ok = i < W.homeDone; return `<button type="button" data-step="${id}" data-focus="step-${id}" class="${ok ? 'ok' : ''}${W.wrong === id ? ' bad' : ''}" ${ok ? 'disabled' : ''}><span class="big">${HOME[id].ico}</span><span>${L(HOME[id].name)}</span>${ok ? `<i>${i + 1}</i>` : ''}</button>`; }).join('')}</div>
          ${W.ended ? `<div class="result"><div class="head"><span class="big">🪂</span><h3>${T('任務完成！', 'Mission complete!')}<small>${W.mission === 'a11' ? T('阿波羅 11 號・1969 年 7 月 24 日', 'Apollo 11 · 24 July 1969') : T('阿波羅 15 號', 'Apollo 15')}</small></h3></div>
            <p>${T(`你帶回了 ${M.rocksOf(W.mission, W.done)} 袋月岩。`, `You brought back ${M.rocksOf(W.mission, W.done)} bags of moon rocks.`)}</p>
            <p class="walkers" aria-label="${T('12 位月球漫步者', '12 moonwalkers')}">${[11, 11, 12, 12, 14, 14, 15, 15, 16, 16, 17, 17].map((n) => `<span class="${n === (W.mission === 'a11' ? 11 : 15) ? 'me' : ''}" title="${T(`阿波羅 ${n} 號`, `Apollo ${n}`)}">👨‍🚀<small>${n}</small></span>`).join('')}</p>
            <p class="real">📍 ${T('每次登月有 2 位太空人走上月球，6 次一共 12 位；第三位留在指揮艙裡繞著月球等他們。', 'Each landing put 2 astronauts on the Moon, 12 across 6 landings; the third stayed in the command module, circling the Moon and waiting.')}</p></div>
            <button class="cta next" id="next15" type="button">${W.mission === 'a11' ? T('開月球車：阿波羅 15 號 →', 'Drive the rover: Apollo 15 →') : T('⟲ 再去一次阿波羅 11 號', '⟲ Apollo 11 again')}</button>` : ''}` : ''}
        ${dexHTML()}`;
      $('#pick-a11').onclick = () => startMission('a11');
      $('#pick-a15').onclick = () => { if (badges.includes('home')) startMission('a15'); };
      $('#lift')?.addEventListener('click', liftoff);
      $('#tolm')?.addEventListener('click', () => goTo('lm'));
      $('#restart')?.addEventListener('click', () => startMission(W.mission));
      $('#next15')?.addEventListener('click', () => startMission(W.mission === 'a11' ? 'a15' : 'a11'));
      panel.querySelectorAll('[data-site]').forEach((b) => { b.onclick = () => goTo(b.dataset.site); });
      panel.querySelectorAll('[data-step]').forEach((b) => { b.onclick = () => homeStep(b.dataset.step); });
      moonKey = ''; updateMoon();
    }
    if (focus) (document.getElementById(focus) || panel.querySelector(`[data-focus="${focus}"]`))?.focus({ preventScroll: true });
    placeSpots(true);
  }
  let launchKey = '';
  function updateLaunch() {
    if (tab !== 'launch' || !$('#m-speed')) return;
    const talk = launchTalk(), act2 = $('#act');
    const key = `${talk}|${Math.round(R.speed / 50)}|${Math.round(R.clock)}|${Math.round(R.fuel * 100)}|${R.phase}|${R.stage}|${R.gap > 0}|${Math.round(R.s3)}|${R.dockT > 0}|${!!R.miss}|${lang}`;
    if (key === launchKey) return; launchKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    $('#m-speed').innerHTML = `${fmt(R.speed)}`;
    $('#m-speedbar').style.width = `${clamp(R.speed / M.MOON_SPEED, 0, 1) * 100}%`;
    $('#m-clock').innerHTML = R.phase === 'pad' || R.phase === 'count' ? 'T− 00:0' + Math.max(0, Math.ceil(3 - (R.phase === 'count' ? R.t : 0))) : R.phase === 'climb' || R.phase === 'fail' ? `T+ ${clockText(R.clock)}` : R.phase === 'orbit' || R.phase === 'tli' ? T('地球軌道', 'Earth orbit') : T('第 3 天', 'Day 3');
    $('#m-s3bar').style.width = `${clamp(R.s3 / M.S3_FUEL, 0, 1) * 100}%`;
    $('#m-s3bar').title = T('第三節燃料', 'Stage 3 fuel');
    for (let i = 0; i < 3; i++) {
      const li = $(`#st-${i}`), g = R.grades[i];
      const fuel = i < R.stage ? 0 : i === R.stage ? (i === 2 ? R.s3 / M.S3_FUEL : R.fuel) : 1;
      $(`#st-bar-${i}`).style.width = `${clamp(fuel, 0, 1) * 100}%`;
      li.classList.toggle('on', i === R.stage && R.phase === 'climb');
      li.classList.toggle('gone', i < R.stage);
      let txt = '';
      if (g) txt = `${L(GRADE[g.grade])}${g.lost >= 50 ? ` −${fmt(g.lost)}` : ''}`;
      else if (i === 2 && R.stage === 2) txt = R.phase === 'climb' ? T('自動', 'Auto') : `${Math.round(R.s3)} / ${M.S3_FUEL}`;
      $(`#st-g-${i}`).textContent = txt;
      li.dataset.grade = g ? g.grade : '';
    }
    $('#ms-orbit').classList.toggle('done', ['orbit', 'tli', 'dock', 'coast', 'done'].includes(R.phase));
    $('#ms-tli').classList.toggle('done', ['dock', 'coast', 'done'].includes(R.phase) || (R.phase === 'tli'));
    $('#ms-dock').classList.toggle('done', ['coast', 'done'].includes(R.phase));
    if (act2) {
      let t = '', dis = false, alert = false;
      if (R.phase === 'pad') t = T('🚀 3、2、1，發射！', '🚀 3, 2, 1, launch!');
      else if (R.phase === 'count') { t = T('倒數中……', 'Counting down…'); dis = true; }
      else if (R.phase === 'climb') { if (R.stage < 2) { t = T('✂️ 分離！', '✂️ Separate!'); dis = R.gap > 0; alert = R.fuel <= M.PERFECT_LEFT && R.gap <= 0; } else { t = T('第三節推進中……', 'Stage 3 burning…'); dis = true; } }
      else if (R.phase === 'orbit') { t = T('🔥 點火，飛向月球！', '🔥 Fire for the Moon!'); dis = !!R.miss; }   // 沒對準的那一段路線還在畫的時候，按了也沒用：先變灰
      else if (R.phase === 'tli') { t = T('飛向月球……', 'Heading for the Moon…'); dis = true; }
      else if (R.phase === 'dock') { t = T('🔄 掉頭，接出登月小艇', '🔄 Turn around, pull out the lander'); dis = R.dockT > 0; }
      else if (R.phase === 'coast') { t = T('飛向月球……', 'Coasting to the Moon…'); dis = true; }
      else if (R.phase === 'fail') t = T('⟲ 再發射一次', '⟲ Launch again');
      act2.textContent = t; act2.disabled = dis; act2.classList.toggle('alert', alert);
    }
    canvas?.setAttribute('aria-label', T(`農神 5 號：${R.phase === 'climb' ? `${L(STAGE_NAME[Math.min(2, R.stage)])}推進中，燃料 ${Math.round(R.fuel * 100)}%，` : ''}速度每小時 ${fmt(R.speed)} 公里。`, `Saturn V: ${R.phase === 'climb' ? `${L(STAGE_NAME[Math.min(2, R.stage)])} burning, fuel ${Math.round(R.fuel * 100)}%, ` : ''}speed ${fmt(R.speed)} km/h.`));
  }
  let moonKey = '';
  function updateMoon() {
    if (tab !== 'moon' || !$('#talk')) return;
    const talk = moonTalk(), m = mis();
    const key = `${talk}|${Math.round(W.o2)}|${W.done.length}|${!!W.target}|${!!W.doing}|${W.phase}|${W.recall}|${atLM()}|${Math.round(W.pos[0] / 20)}|${Math.round(W.pos[1] / 20)}|${lang}`;
    if (key === moonKey) return; moonKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    if (W.phase !== 'walk' || !$('#m-o2')) return;
    const back = M.travel(W.mission, W.pos, m.lm, W.driving);
    $('#m-o2').innerHTML = `${Math.round(W.o2)} <small>${T('分鐘', 'min')}</small>`;
    $('#m-o2bar').style.width = `${clamp(W.o2 / m.o2, 0, 1) * 100}%`;
    $('#m-o2bar').style.background = W.o2 - back < 15 ? '#ff6b5a' : '';
    $('#m-rock').innerHTML = `${M.rocksOf(W.mission, W.done)} <small>${T('袋', 'bags')}</small>`;
    $('#m-backbar').style.width = `${clamp(back / m.o2, 0, 1) * 100}%`;
    $('#m-backbar').title = T('走回小艇要的氧氣', 'Oxygen needed to get back');
    const busy = !!W.target || !!W.doing || W.recall;
    document.querySelectorAll('#panel [data-site]').forEach((b) => {
      const id = b.dataset.site, s = m.sites[id], isDone = W.done.includes(id), need = m.need.includes(id) || (m.need.includes('rock') && s.rock);
      const cost = M.roundTrip(W.mission, W.pos, id, W.driving), tooFar = !isDone && cost > W.o2;
      b.className = `site${isDone ? ' got' : ''}${tooFar ? ' far' : ''}${W.doing === id || W.target === id ? ' on' : ''}`;
      b.disabled = isDone; b.classList.toggle('busy', busy && !isDone); b.setAttribute('aria-disabled', busy || isDone ? 'true' : 'false');
      b.innerHTML = `<span class="big">${SITE[id].ico}</span><span class="nm">${need ? '★ ' : ''}${L(SITE[id].name)}</span><span class="cost">${isDone ? '✓' : `${tooFar ? '⚠️ ' : ''}${T(`來回 ${Math.round(cost)} 分`, `${Math.round(cost)} min round trip`)}`}</span>`;
    });
    const lift = $('#lift'), tolm = $('#tolm');
    const ready = M.missionDone(W.mission, W.done);
    lift.disabled = !(atLM() && ready); lift.hidden = !ready;
    tolm.hidden = ready && atLM(); tolm.disabled = atLM() || W.target === 'lm';
  }
  function placeSpots(force) {
    const show = tab === 'moon' && W.phase === 'walk';
    const m = mis();
    document.querySelectorAll('.spot').forEach((el) => {
      const id = el.dataset.spot, s = id === 'lm' ? { at: [m.lm[0], m.lm[1] - 88] } : m.sites[id];
      el.hidden = !show || !s || (id !== 'lm' && W.done.includes(id)) || (id === 'lm' && atLM());
      if (el.hidden && !force) return;
      if (!s) return;
      el.style.left = `${sx(s.at[0])}px`; el.style.top = `${sy(s.at[1] - (id === 'lm' ? 0 : 30))}px`;
      el.classList.toggle('on', W.target === id || W.doing === id);
      el.disabled = W.recall || (id === 'lm' && atLM()); el.classList.toggle('busy', !!(W.target || W.doing) && W.target !== id && W.doing !== id);
    });
  }
  function setTab(next) {
    if (tab === next) return;
    tab = next; stopRoar(); $('#float').replaceChildren();
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    buildSpots(); renderPanel();
    if (matchMedia('(max-width: 860px)').matches) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  function buildSpots() {
    const box = $('#spots'); if (!box) return;
    const m = mis(), ids = [...Object.keys(m.sites), 'lm'];
    box.innerHTML = ids.map((id) => `<button type="button" class="spot${id === 'lm' ? ' lm' : ''}" data-spot="${id}" aria-label="${id === 'lm' ? T('回小艇', 'Back to the lander') : L(SITE[id].name)}" hidden><span>${id === 'lm' ? '🏠' : SITE[id].ico}</span></button>`).join('');
    box.querySelectorAll('.spot').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); goTo(b.dataset.spot); }; });
    placeSpots(true);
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
          <p class="eyebrow">🎧 EP.117・EP.118 · ${T('月亮島', 'Moon Island')}</p>
          <h1>${T('登月<em>大冒險</em>', 'Moon landing <em>adventure</em>')}</h1>
          <p class="sub">${T('1969 年，阿波羅 11 號載著三位太空人飛向月球。指揮三節火箭接力，再到月球上過一天，平安回家！', 'In 1969 Apollo 11 carried three astronauts to the Moon. Command the three-stage relay, spend a day on the Moon and get home safely!')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="launch" aria-selected="${tab === 'launch'}"><span class="n">1</span><span class="t">🚀 ${T('三節火箭接力賽', 'Three-stage relay')}<small>${T('在對的時候丟掉空殼', 'Drop each empty stage on time')}</small></span></button>
          <button type="button" role="tab" data-tab="moon" aria-selected="${tab === 'moon'}"><span class="n">2</span><span class="t">🌕 ${T('月球上的一天', 'A day on the Moon')}<small>${T('氧氣有限，還要平安回家', 'Limited oxygen, then home')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('太空', 'Space')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            <div id="spots"></div>
            <div id="float" aria-hidden="true"></div>
            <div id="banner" hidden aria-live="polite"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${T('示意圖，沒有照真實比例', 'Illustration, not to scale')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('登月的三個祕密', 'Three Moon-landing secrets')}</h2>
          <div class="steps">
            <article><div class="ico">🏃</div><h3>${T('火箭是三節接力賽', 'The rocket is a three-stage relay')}</h3><p>${T('農神 5 號有 111 公尺高。第一節每秒燒掉大約 15 噸燃料，燒大約 2 分半就丟掉，換第二節、第三節接棒。丟掉空殼，火箭變輕，才能越飛越快。', 'The Saturn V was 111 metres tall. Its first stage burned about 15 tons of fuel a second, and after about two and a half minutes it was dropped so stages 2 and 3 could take the baton. Dropping empty shells makes the rocket lighter, so it can go faster and faster.')}</p></article>
            <article><div class="ico">🍽️</div><h3>${T('在月球上吃什麼？', 'What did they eat on the Moon?')}</h3><p>${T('阿波羅 11 號在月球上的第一餐有培根丁、桃子、方塊糖餅乾和鳳梨葡萄柚汁。太空船上還帶了牛肉配馬鈴薯、燉牛肉和葡萄飲料，很多都是乾燥的，加水泡開就能吃。', 'The first meal on the Moon for Apollo 11 was bacon squares, peaches, sugar cookie cubes and pineapple-grapefruit drink. The spacecraft also carried beef and potatoes, beef stew and grape drink. Much of it was dried and eaten after adding water.')}</p></article>
            <article><div class="ico">👣</div><h3>${T('腳印可以留好久', 'Footprints last a very long time')}</h3><p>${T('月球沒有風也沒有雨，太空人的腳印到現在還在。只有掉下來的小隕石和太陽吹來的粒子會慢慢把它磨平，可能要好幾百萬年。', 'The Moon has no wind or rain, so the astronauts\' footprints are still there. Only tiny falling meteorites and particles from the Sun slowly wear them away, which may take millions of years.')}</p></article>
          </div>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》的兩集：EP.117 講阿波羅 11 號發射、農神 5 號和阿姆斯壯的一大步；EP.118〈登月全紀錄〉講太空芭蕾、登月小艇、月球車、382 公斤的月岩和怎麼回家。', 'This experiment game goes with two episodes of Science Good Listen: EP.117 on the Apollo 11 launch, the Saturn V and Armstrong\'s giant leap, and EP.118 on the space ballet, the lunar module, the rover, 382 kilograms of moon rocks and the way home.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的月亮島聽 EP.117', 'Listen to EP.117 on Moon Island')}</a><a class="link-btn alt" href="https://play.kidsci.app/ep/118/">${T('聽 EP.118：登月全紀錄', 'Listen to EP.118: the full Moon-landing story')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); launchKey = ''; moonKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    canvas.onclick = () => { if (tab === 'launch' && R.phase !== 'done' && R.phase !== 'coast') act(); };
    canvas.onkeydown = (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && tab === 'launch') { e.preventDefault(); act(); } };
    new ResizeObserver(resize).observe(canvas);
    buildSpots(); resize(); renderPanel();
  }

  function frame(now) {
    requestAnimationFrame(frame);   // 先排好下一格：這一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = viewTarget(), k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'launch') { stepLaunch(dt); drawLaunch(); } else { stepMoon(dt); drawMoon(); }
      screen(); placeSpots();
    }
  }
  render();
  R.bottom = STACK_MID + stackH() / 2;
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) {
    window.__apollo = {
      R, W, act, separate: () => separate(false), fireTLI, setTab, goTo, liftoff, homeStep, startMission, resetLaunch, award,
      get badges() { return badges; }, get cam() { return cam; }, bestAngle,
      /** 測試用：把軌道轉到點火區（或故意轉開） */
      aim(on = true) { R.orbA = bestAngle() + (on ? 0 : Math.PI); },
      /** 測試用：直接跳到某個階段的燃料量 */
      setFuel(f) { R.fuel = f; },
    };
  }
})();
