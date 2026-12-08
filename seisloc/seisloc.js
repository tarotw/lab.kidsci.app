'use strict';
// 地震偵探：玩法一「地震預警」（趕在 S 波到城市之前找出震央、發警報），玩法二「讀地震儀」（在紙帶上找 P 波和 S 波）。
// 規則和數字來自 seisloc-model.js。
(() => {
  const C = window.CONFIG, M = window.SeislocModel;
  const $ = (s, el = document) => el.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 0, tab = 'warn';
  const T = (zh, en) => (lang ? en : zh);
  const L = (pair) => pair[lang];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
  const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
  const save = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 存不了也沒關係 */ } };
  const COLORS = ['#7fe0e3', '#f4c26f', '#f39ac0', '#a9e98c'];

  // ---------- 文字 ----------
  const LEVEL_TEXT = {
    first: { ico: '📡', name: ['三個測站', 'Three stations'], short: ['三測站', '3 stations'], goal: ['趕在 S 波到港口市之前發警報', 'Send the alert before the S wave reaches Harbor City'] },
    noise: { ico: '🚚', name: ['測站有雜訊', 'A noisy station'], short: ['雜訊', 'Noise'], goal: ['有一個測站被卡車吵到，別被它騙了', 'One station is fooled by a truck. Don’t let it trick you'] },
    double: { ico: '⚡', name: ['兩個地震', 'Two quakes'], short: ['兩個地震', 'Two quakes'], goal: ['兩個地震接著來，兩個警報都要發', 'Two quakes in a row: send two alerts'] },
    hualien: { ico: '🌏', name: ['0403 花蓮地震', 'Hualien, 3 April 2024'], short: ['花蓮地震', 'Hualien'], goal: ['真的速度！警報範圍要包住台北', 'Real speed! The alert area must reach Taipei'] },
  };
  const TOWN_NAME = {
    harbor: ['港口市', 'Harbor City'], west: ['西村', 'West Village'], cape: ['北角鎮', 'North Cape'],
    taipei: ['台北', 'Taipei'], yilan: ['宜蘭', 'Yilan'], taichung: ['台中', 'Taichung'], hualien: ['花蓮', 'Hualien'],
  };
  const READY = {
    first: ['你是<b>地震預警中心</b>的值班員！地震一來，S 波（會讓房子大搖晃的那個）就往<b>港口市</b>跑。等測站收到 S 波，<b>拉圈圈</b>找出震央，按 <b>🚨 發警報</b>，要比 S 波先到！', 'You are on duty at the <b>earthquake warning centre</b>! When a quake hits, the S wave (the one that shakes houses hard) races toward <b>Harbor City</b>. When the stations get the S wave, <b>drag the circles</b> to find the epicenter and press <b>🚨 Alert</b>, before the S wave gets there!'],
    noise: ['這次有<b>四個測站</b>，可是其中一個旁邊有<b>卡車</b>經過，它把卡車的震動當成 P 波了！有三個圈圈會交在同一點，<b>不合群的那個</b>不要相信。', 'This time there are <b>four stations</b>, but a <b>truck</b> is rumbling past one of them and it thinks the truck is the P wave! Three circles will meet at one point. <b>Don’t trust the odd one out.</b>'],
    double: ['小心！今天會有<b>兩個地震</b>接著來。第一個警報一發完，第二個地震就開始了，圈圈要<b>重新拉</b>！', 'Careful! Today <b>two earthquakes</b> come one after the other. As soon as you send the first alert, the second quake starts, and you have to <b>drag new circles</b>!'],
    hualien: ['<b>真實事件</b>：2024 年 4 月 3 日，花蓮外海的大地震。這關是<b>真的速度、真的距離</b>。這次地震很大，會搖到很遠的地方：放好 📍 以後，把 <b>📢 警報範圍</b>拉大，包住<b>台北、宜蘭、台中</b>！', '<b>A real event</b>: the big earthquake off Hualien on 3 April 2024. This level uses <b>real speeds and real distances</b>. The quake is huge and shakes places far away: after placing 📍, drag the <b>📢 alert area</b> out to cover <b>Taipei, Yilan and Taichung</b>!'],
  };
  const FAIL = {
    late: ['<b>來不及了！</b>S 波已經到了{town}，大家還不知道要躲。', '<b>Too late!</b> The S wave reached {town} before anyone was warned.'],
    wrong: ['<b>警報發錯地方了！</b>你說震央在 📍，可是真的震央離那裡 {km} 公里，{town}的人以為不會搖到這裡。', '<b>Wrong place!</b> Your 📍 was {km} km from the real epicenter, so people in {town} thought the shaking wouldn’t reach them.'],
    noise: ['<b>被卡車騙了！</b>你相信了被吵到的測站，📍 放錯地方，差了 {km} 公里。', '<b>Fooled by the truck!</b> You trusted the noisy station and your 📍 was {km} km off.'],
    small: ['<b>{town}沒收到警報！</b>警報範圍太小，沒有包到{town}，可是那裡也搖得很厲害。2024 年真的發生過一樣的事！', '<b>{town} got no alert!</b> The alert area was too small to reach {town}, but it shook hard there too. This really happened in 2024!'],
  };
  const FIX = {
    late: ['改進：測站一收到 S 波就<b>馬上拉圈圈</b>；三個圈圈交在一起，就<b>立刻點 📍、按 🚨</b>。', 'Fix: <b>drag each circle as soon as</b> its station gets the S wave. When three circles meet, <b>tap 📍 and press 🚨 straight away</b>.'],
    wrong: ['改進：📍 要放在<b>三個圈圈都經過的那一點</b>。只有兩個圈圈時有兩個可能，等第三個！', 'Fix: put 📍 where <b>all three circles cross</b>. With only two circles there are two possible points, so wait for the third!'],
    noise: ['改進：看哪<b>三個</b>圈圈交在同一點，有 🚚 的那個測站不要管它。', 'Fix: look for the <b>three</b> circles that meet at one point and ignore the station with the 🚚.'],
    small: ['改進：放好 📍 以後，拖 <b>📢</b> 把警報範圍拉大，<b>包住台北</b>再發警報。', 'Fix: after placing 📍, drag <b>📢</b> to make the alert area bigger, <b>covering Taipei</b>, then send the alert.'],
  };
  const WIN = {
    first: ['<b>警報比 S 波先到！</b>警報是用電波傳的，一眨眼就到；S 波每秒只跑 3.4 公里。港口市的人已經<b>趴下、掩護、穩住</b>。', '<b>The alert beat the S wave!</b> Alerts travel by radio in a blink, but the S wave only covers 3.4 km a second. Harbor City was ready to <b>drop, cover and hold on</b>.'],
    noise: ['<b>沒被騙！</b>多一個測站，就能抓出說錯話的那一個。真的預警系統也會用很多測站互相檢查。', '<b>Not fooled!</b> One extra station lets you catch the one that is wrong. Real warning systems also use many stations to check each other.'],
    double: ['<b>兩個警報都準時！</b>大地震之後常常還有餘震，預警中心要一直值班。', '<b>Both alerts were on time!</b> Big earthquakes are often followed by aftershocks, so the warning centre never stops watching.'],
    hualien: ['<b>台北、宜蘭、台中都收到警報了！</b>2024 年那一天，系統一開始把規模估得太小，台北沒收到國家級警報。後來氣象署改了規則，你剛剛就做對了！', '<b>Taipei, Yilan and Taichung all got the alert!</b> On that day in 2024 the system first guessed the quake was smaller, and Taipei got no national alert. The weather agency changed its rules afterwards, and you just got it right!'],
  };
  const REC = {
    speed: { ico: '🏃', name: ['P 波快、S 波慢', 'Fast P, slow S'], text: ['在地殼裡，P 波每秒大約跑 6 公里，S 波大約 3.4 公里。S 波每晚 1 秒到，震央大約就遠 8 公里。', 'In the crust, P waves travel about 6 km a second and S waves about 3.4. Each second the S wave arrives later means the epicenter is about 8 km farther away.'], how: ['過第 1 關', 'Clear level 1'] },
    japan: { ico: '📺', name: ['日本開始地震預警', 'Japan starts quake alerts'], text: ['2007 年 10 月 1 日，日本氣象廳開始用電視、廣播對所有人發布地震預警，讓大家在大搖晃前有幾秒鐘準備。', 'On 1 October 2007 the Japan Meteorological Agency began sending earthquake early warnings to everyone on TV and radio, giving people a few seconds before strong shaking.'], how: ['過第 3 關', 'Clear level 3'] },
    miss: { ico: '📵', name: ['台北沒收到警報', 'Taipei got no alert'], text: ['2024 年 4 月 3 日，預警系統一開始估規模 6.2、再來 6.8，比正式的 7.2 小，以為台北搖不到 4 級，所以台北、新北、基隆、桃園都沒收到國家級警報。氣象署後來調整了發警報的門檻。警報也會出錯，所以要一直改進！', 'On 3 April 2024 the warning system first estimated magnitude 6.2, then 6.8, smaller than the official 7.2. It expected less than level 4 shaking in Taipei, so Taipei, New Taipei, Keelung and Taoyuan got no national alert. The weather agency later adjusted its alert rules. Warnings can go wrong too, so they keep getting improved!'], how: ['失敗一次', 'Fail once'] },
    hualien: { ico: '🚨', name: ['0403 花蓮地震', 'Hualien, 3 April 2024'], text: ['2024 年 4 月 3 日早上 7 點 58 分，花蓮外海發生規模 7.2 的地震，是台灣將近 25 年來最強的地震。地震開始後大約 8 秒，氣象署就發出第一個國家級警報。', 'At 7:58 am on 3 April 2024, a magnitude 7.2 earthquake struck off Hualien, the strongest in Taiwan for nearly 25 years. About 8 seconds after it began, the weather agency sent the first national alert.'], how: ['過第 4 關', 'Clear level 4'] },
  };
  const RANKS = [['新手偵探', 'Rookie detective'], ['見習地震偵探', 'Junior quake detective'], ['地震偵探', 'Quake detective'], ['王牌地震偵探', 'Ace quake detective']];

  // ---------- 存檔 ----------
  let records = load('kidsci-seisloc-records', []); if (!Array.isArray(records)) records = []; records = records.filter((k) => REC[k]);
  let best = load('kidsci-seisloc-stars', {}); if (typeof best !== 'object' || !best || Array.isArray(best)) best = {};
  let lead = load('kidsci-seisloc-lead', {}); if (typeof lead !== 'object' || !lead || Array.isArray(lead)) lead = {};
  let rdSave = load('kidsci-seisloc-read', {}); if (typeof rdSave !== 'object' || !rdSave || Array.isArray(rdSave)) rdSave = {};
  rdSave.solved = Math.max(0, Number(rdSave.solved) || 0, Number(load('kidsci-seisloc-solved', 0)) || 0);
  const cleared = () => M.LEVELS.map((_, i) => i).filter((i) => best[i] > 0);
  const unlockedLevel = () => { const c = cleared(); return Math.min(M.LEVELS.length - 1, c.length ? Math.max(...c) + 1 : 0); };
  let freshRec = null, showRec = null;
  function unlock(id) {
    if (records.includes(id)) return false;
    records.push(id); freshRec = id; save('kidsci-seisloc-records', records);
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
  /** 警報聲：嗚—咿—嗚—咿 */
  function siren() { for (let k = 0; k < 4; k++) { tone('square', 960, 940, 0.2, 0.07, k * 0.42); tone('square', 720, 700, 0.2, 0.07, k * 0.42 + 0.21); } }
  function tick() { tone('square', 1500, 1400, 0.03, 0.025); }
  function thud() { tone('sine', 110, 40, 0.5, 0.35); burst('lowpass', 500, 80, 0.6, 0.3); }

  // ---------- 畫布（世界座標就是公里，y 往下） ----------
  let canvas, ctx, cw = 0, ch = 0, dpr = 1, time = 0, last = 0, shake = 0;
  let cam = { s: 1, ox: 0, oy: 0 };
  const VIEWS = { island: { x0: -4, y0: -2, x1: 104, y1: 104 }, taiwan: { x0: 46, y0: 6, x1: 234, y1: 248 } };
  const view = { ...VIEWS.island };
  function fit() {
    const w = view.x1 - view.x0, h = view.y1 - view.y0, s = Math.min(cw / w, (ch - 34) / h);
    cam = { s, ox: cw / 2 - (view.x0 + w / 2) * s, oy: 34 + (ch - 34) / 2 - (view.y0 + h / 2) * s };
  }
  const sx = (x) => cam.ox + x * cam.s, sy = (y) => cam.oy + y * cam.s;
  const wx = (px) => (px - cam.ox) / cam.s, wy = (py) => (py - cam.oy) / cam.s;
  const mapName = () => (tab === 'warn' ? M.level(g.lv).map : 'island');
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, r.width); ch = Math.max(1, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    Object.assign(view, VIEWS[mapName()]); fit();
  }
  function world() { const j = shake > 0 ? 6 * Math.min(1, shake * 2.5) : 0; ctx.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (cam.ox + rnd(-j, j)), dpr * (cam.oy + rnd(-j, j))); }
  function screen() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function font(size, weight = 800) { return `${weight} ${size}px system-ui, -apple-system, 'PingFang TC', 'Noto Sans TC', sans-serif`; }
  /** 螢幕座標的字（不會被縮放），超出畫面會往裡面推。 */
  function text(str, px, py, { size = 13, color = '#ffffff', align = 'center', weight = 800, outline = 'rgba(8,14,26,.85)' } = {}) {
    ctx.font = font(size, weight); ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const w = ctx.measureText(str).width, lo = align === 'left' ? 6 : align === 'right' ? w + 6 : w / 2 + 6, hi = cw - (align === 'right' ? 6 : align === 'left' ? w + 6 : w / 2 + 6);
    const x = clamp(px, lo, Math.max(lo, hi));
    if (outline) { ctx.lineWidth = 3.5; ctx.strokeStyle = outline; ctx.strokeText(str, x, py); }
    ctx.fillStyle = color; ctx.fillText(str, x, py);
  }
  /** 世界座標的標籤（範本的 label()）。 */
  function label(str, x, y, opt = {}) { screen(); text(str, sx(x), sy(y), opt); world(); }
  function tipText(str, small) {
    const tiny = cw < 360, size = tiny ? 12.5 : small ? 14 : 16, y = tiny ? ch - 62 : ch - 28;   // 很窄（iPhone SE）：往上移，不要蓋住下面的說明字和比例尺
    ctx.font = font(size); const w = ctx.measureText(str).width + 24;
    ctx.fillStyle = 'rgba(8,14,26,.92)'; rr(cw / 2 - w / 2, y - 16, w, 32, 14); ctx.fill();
    ctx.globalAlpha = 0.7 + 0.3 * Math.sin(time * 6); text(str, cw / 2, y, { size, color: '#ffc58a', outline: null }); ctx.globalAlpha = 1;
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function floatText(str, x, y) {
    const box = $('#float'); if (!box) return;
    const el = document.createElement('span');
    el.textContent = str; el.style.left = `${clamp(sx(x), 90, cw - 90)}px`; el.style.top = `${clamp(sy(y), 120, ch - 40)}px`;
    box.append(el); setTimeout(() => el.remove(), 1600);
  }
  function star(x, y, r, color) {
    ctx.fillStyle = color; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); }
    ctx.closePath(); ctx.fill();
  }

  // ---------- 粒子：彩帶、火花、灰塵 ----------
  const parts = [];
  function puff(x, y, vx, vy, kind, r, life, col) { if (parts.length < 500) parts.push({ x, y, vx, vy, kind, r, life, max: life, col, rot: rnd(6.28), vr: rnd(-6, 6) }); }
  function stepParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'confetti') { p.vy += 40 * dt; p.vx *= 1 - dt * 1.5; }
      else if (p.kind === 'dust') { p.vy -= 4 * dt; p.r += dt * 3; }
      else if (p.kind === 'spark') p.vy += 30 * dt;
    }
  }
  function drawParts() {
    for (const p of parts) {
      const a = p.life / p.max;
      if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); ctx.globalAlpha = 1; }
      else if (p.kind === 'dust') { ctx.fillStyle = `rgba(214,190,150,${0.5 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.kind === 'spark') { ctx.fillStyle = `rgba(255,230,120,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
  }
  function confetti(x, y, k = 1) {
    const cols = ['#ffd34d', '#ff8a3d', '#94dfe1', '#ed9fba', '#9fe3b4', '#ffffff'];
    for (let i = 0; i < 60; i++) { const a = rnd(-Math.PI, 0), v = rnd(18, 60) * k; puff(x + rnd(-4, 4) * k, y, Math.cos(a) * v, Math.sin(a) * v, 'confetti', rnd(0.7, 1.4) * k, rnd(1.4, 2.4), cols[i % cols.length]); }
    for (let i = 0; i < 16; i++) { const a = rnd(6.28), v = rnd(8, 30) * k; puff(x, y, Math.cos(a) * v, Math.sin(a) * v, 'spark', rnd(0.35, 0.8) * k, rnd(0.3, 0.7)); }
  }
  function dust(x, y, k = 1) { for (let i = 0; i < 18; i++) { const a = rnd(6.28), v = rnd(2, 10) * k; puff(x + rnd(-3, 3) * k, y + rnd(-2, 2) * k, Math.cos(a) * v, Math.sin(a) * v - 2 * k, 'dust', rnd(1, 2.4) * k, rnd(0.8, 1.6)); } }

  // ---------- 地圖 ----------
  // 一座虛構的小島（100 × 100 公里）
  const COAST = [[10, 30], [16, 14], [32, 8], [50, 12], [66, 6], [84, 12], [94, 28], [90, 46], [96, 62], [88, 80], [72, 92], [52, 94], [36, 90], [20, 94], [8, 78], [12, 58], [6, 44]];
  // 台灣（經緯度換成公里：x = (經度 − 120) × 101.7，y = (25.4 − 緯度) × 111；海岸大幅簡化）
  const TW = [[153.9, 11.1], [177, 28], [203.4, 43.3], [188, 61], [190, 88.8], [183, 104], [178, 122], [168, 141], [165, 158], [155, 200], [140.4, 255.3], [119, 294.2], [91.5, 338.6], [86.4, 388.5], [74.2, 385.2], [60, 336.3], [27.5, 308.6], [13.2, 266.4], [15.3, 224.2], [25.4, 183.2], [50.9, 125.4], [71.2, 88.8], [93.6, 61], [111.9, 36.6], [142.4, 24.4]];
  function smoothPath(pts) {
    ctx.beginPath();
    const n = pts.length, mid = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
    ctx.moveTo(...mid(0));
    for (let i = 1; i <= n; i++) ctx.quadraticCurveTo(pts[i % n][0], pts[i % n][1], ...mid(i));
    ctx.closePath();
  }
  function polyPath(pts) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); }
  function sea() {
    screen();
    const g2 = ctx.createLinearGradient(0, 0, 0, ch);
    g2.addColorStop(0, '#1f66a8'); g2.addColorStop(1, '#14406f');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, cw, ch);
    world();
  }
  function waves(k) {
    ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 0.35 * k; ctx.lineCap = 'round';
    for (let i = 0; i < 46; i++) { const x = view.x0 + ((i * 37.7 * k) % ((view.x1 - view.x0) * 1.2)) - 10 * k + Math.sin(time * 0.6 + i) * 0.8 * k, y = view.y0 + ((i * 23.3 * k) % ((view.y1 - view.y0) * 1.1)); ctx.beginPath(); ctx.arc(x, y, 1.6 * k, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
  }
  function drawIsland() {
    sea(); waves(1);
    smoothPath(COAST); ctx.strokeStyle = 'rgba(140,215,250,.35)'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke();
    smoothPath(COAST); ctx.fillStyle = '#86c16e'; ctx.fill(); ctx.strokeStyle = '#efe0a8'; ctx.lineWidth = 2; ctx.stroke();
    ctx.save(); smoothPath(COAST); ctx.clip();
    ctx.fillStyle = '#6fae5c'; for (const [x, y, rx, ry] of [[30, 40, 14, 9], [70, 66, 16, 11], [50, 22, 12, 6], [26, 72, 10, 8], [78, 32, 9, 7]]) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0.4, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#5aa9e0'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(58, 42); ctx.quadraticCurveTo(70, 52, 74, 66); ctx.quadraticCurveTo(76, 78, 90, 84); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.13)'; ctx.lineWidth = 0.22;
    for (let k = 0; k <= 100; k += 20) { ctx.beginPath(); ctx.moveTo(k, -20); ctx.lineTo(k, 120); ctx.moveTo(-20, k); ctx.lineTo(120, k); ctx.stroke(); }
    ctx.restore();
    for (const [x, y, h] of [[55, 40, 8], [62, 44, 10], [68, 40, 7], [50, 46, 6]]) { ctx.fillStyle = '#8a8f8a'; ctx.beginPath(); ctx.moveTo(x - h * 0.7, y); ctx.lineTo(x, y - h); ctx.lineTo(x + h * 0.7, y); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - h * 0.22, y - h * 0.68); ctx.lineTo(x, y - h); ctx.lineTo(x + h * 0.22, y - h * 0.68); ctx.fill(); }
    for (const [x, y] of [[28, 34], [31, 37], [25, 38], [72, 70], [76, 67], [68, 72], [46, 24], [22, 70], [80, 50], [58, 74], [38, 70]]) { ctx.fillStyle = '#2f6b45'; ctx.beginPath(); ctx.moveTo(x - 1.2, y); ctx.lineTo(x, y - 3.4); ctx.lineTo(x + 1.2, y); ctx.fill(); }
    scaleBar(20, 1);
  }
  function drawTaiwan() {
    sea(); waves(2.2);
    polyPath(TW); ctx.strokeStyle = 'rgba(140,215,250,.35)'; ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.stroke();
    polyPath(TW); ctx.fillStyle = '#86c16e'; ctx.fill(); ctx.strokeStyle = '#efe0a8'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); polyPath(TW); ctx.clip();
    ctx.fillStyle = '#6fae5c'; for (const [x, y, rx, ry] of [[120, 120, 40, 70], [150, 70, 22, 18], [100, 220, 30, 50]]) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, -0.35, 0, 7); ctx.fill(); }
    ctx.restore();
    // 中央山脈
    for (const [x, y, h] of [[150, 66, 12], [140, 84, 14], [133, 102, 16], [126, 120, 18], [120, 138, 19], [115, 156, 18], [111, 174, 17], [107, 192, 16], [103, 210, 16], [100, 228, 14], [96, 246, 12]]) {
      ctx.fillStyle = '#7f8a7c'; ctx.beginPath(); ctx.moveTo(x - h * 0.8, y); ctx.lineTo(x, y - h); ctx.lineTo(x + h * 0.8, y); ctx.fill();
      ctx.fillStyle = '#a3ad9e'; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.lineTo(x + h * 0.8, y); ctx.lineTo(x + h * 0.15, y); ctx.fill();
    }
    label(T('中央山脈', 'Central Range'), 98, 112, { size: 11, color: 'rgba(255,255,255,.75)', weight: 700 });
    label(T('太平洋', 'Pacific Ocean'), 214, 222, { size: 12, color: 'rgba(220,240,255,.7)', weight: 700 });
    label(T('台灣海峽', 'Taiwan Strait'), 62, 60, { size: 12, color: 'rgba(220,240,255,.7)', weight: 700 });
    scaleBar(50, 2.4);
  }
  function scaleBar(km, k) {
    const x1 = view.x1 - 6 * k, x0 = x1 - km, y = view.y1 - 5 * k;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.6 * k; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.moveTo(x0, y - k); ctx.lineTo(x0, y + k); ctx.moveTo(x1, y - k); ctx.lineTo(x1, y + k); ctx.stroke();
    label(T(`${km} 公里`, `${km} km`), (x0 + x1) / 2, y - 3 * k, { size: 11.5, weight: 700 });
  }
  /** 小城市：幾棟房子。state：'' 平常、'alert' 收到警報、'safe' 搖了但大家有躲好、'hit' 沒收到警報就搖了、'blind' 盲區。 */
  function drawTown(t, name, state, k, shakeAmt) {
    const j = shakeAmt > 0 && !reduce ? Math.sin(time * 40) * shakeAmt * 0.8 * k : 0;
    ctx.save(); ctx.translate(t.x + j, t.y);
    const glow = state === 'alert' || state === 'safe' ? 'rgba(120,255,170,' : state === 'hit' ? 'rgba(255,90,70,' : null;
    if (glow) { ctx.fillStyle = `${glow}${0.25 + 0.15 * Math.sin(time * 6)})`; ctx.beginPath(); ctx.arc(0, -2 * k, 7.5 * k, 0, 7); ctx.fill(); }
    const H = [[-4.2, 3.6, 4.2], [-1, 6.4, 3.2], [2.4, 4.6, 3.6]];
    H.forEach(([x, h, w], i) => {
      const tilt = state === 'hit' ? (i - 1) * 0.12 : 0;
      ctx.save(); ctx.translate(x * k, 1.5 * k); ctx.rotate(tilt);
      ctx.fillStyle = ['#f3e3c8', '#dfe8f0', '#f6d6c4'][i]; ctx.fillRect(-w / 2 * k, -h * k, w * k, h * k);
      ctx.fillStyle = '#c9523b'; ctx.beginPath(); ctx.moveTo(-w / 2 * k - 0.4 * k, -h * k); ctx.lineTo(0, -h * k - 1.8 * k); ctx.lineTo(w / 2 * k + 0.4 * k, -h * k); ctx.fill();
      ctx.fillStyle = '#5a7da0'; for (let yy = 1.2; yy < h - 0.6; yy += 1.6) ctx.fillRect(-w / 4 * k, -h * k + yy * k, w / 2 * k, 0.7 * k);
      ctx.restore();
    });
    ctx.restore();
    const tag = state === 'safe' ? '🛡️ ' : state === 'alert' ? '📢 ' : state === 'hit' ? '😱 ' : '';
    label(`${tag}${name}${state === 'blind' ? T('（盲區）', ' (blind zone)') : ''}`, t.x, t.y + 5.5 * k, { size: 13, color: state === 'hit' ? '#ffb3a8' : state === 'safe' || state === 'alert' ? '#bfffd2' : '#fff3d6' });
  }
  function drawStation(s, i, k, flash, kind, noisy) {
    if (flash > 0) { ctx.strokeStyle = kind === 'p' ? `rgba(120,200,255,${flash})` : `rgba(255,120,110,${flash})`; ctx.lineWidth = 1.2 * k; ctx.beginPath(); ctx.arc(s.x, s.y, (3 + (1 - flash) * 9) * k, 0, 7); ctx.stroke(); }
    ctx.strokeStyle = '#1a2d44'; ctx.lineWidth = 0.6 * k; ctx.beginPath(); ctx.moveTo(s.x, s.y - 2 * k); ctx.lineTo(s.x, s.y - 6.5 * k); ctx.stroke();
    ctx.fillStyle = COLORS[i]; ctx.beginPath(); ctx.arc(s.x, s.y - 6.8 * k, 1 * k, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1a2d44'; ctx.lineWidth = 0.5 * k; ctx.beginPath(); ctx.arc(s.x, s.y, 3.1 * k, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = COLORS[i]; ctx.beginPath(); ctx.arc(s.x, s.y, 2.4 * k, 0, 7); ctx.fill();
    label(s.id, s.x, s.y + 0.1 * k, { size: Math.max(11, 2.6 * k * cam.s), color: '#10233a', outline: null, weight: 900 });
    if (noisy) {
      const bob = Math.sin(time * 18) * 0.25 * k;
      label('🚚', s.x - 6.5 * k, s.y + 1 * k + bob, { size: Math.max(16, 4.2 * k * cam.s), outline: null });
    }
  }
  function epicenterStar(p, k, sub) {
    const pulse = 1 + Math.sin(time * 4) * 0.12;
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 0.7 * k; ctx.beginPath(); ctx.arc(p.x, p.y, 5.4 * pulse * k, 0, 7); ctx.stroke();
    star(p.x, p.y, 4.6 * pulse * k, '#ff5a3c'); star(p.x, p.y, 2.6 * pulse * k, '#ffe08a');
    label(T('震央', 'Epicenter') + (sub || ''), p.x, p.y - 8.5 * k, { size: 14 });
  }
  function pin(p, k, color = '#ff5a5a') {
    ctx.save(); ctx.translate(p.x, p.y);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0, 0, 2.2 * k, 0.9 * k, 0, 0, 7); ctx.fill();
    ctx.fillStyle = color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.6 * k;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-1.4 * k, -3 * k, -3.4 * k, -4.6 * k, -3.4 * k, -7 * k); ctx.arc(0, -7 * k, 3.4 * k, Math.PI, 0); ctx.bezierCurveTo(3.4 * k, -4.6 * k, 1.4 * k, -3 * k, 0, 0); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -7 * k, 1.3 * k, 0, 7); ctx.fill();
    ctx.restore();
  }
  function ring(s, r, color, locked, k, dashed) {
    ctx.strokeStyle = color; ctx.lineWidth = (locked ? 1.1 : 0.9) * k; ctx.setLineDash(dashed ? [2.4 * k, 1.8 * k] : []); ctx.lineDashOffset = dashed ? -time * 3 * k : 0;
    ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    if (locked) { ctx.fillStyle = `${color}1c`; ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.fill(); }
  }
  /** 地震波：P 波（藍）、S 波（紅、粗）從 src 往外跑；tl 是地震開始後幾秒。 */
  function quakeWaves(src, tl, k) {
    if (tl <= 0) return;
    for (const [v, col, w] of [[M.VP, '120,200,255', 0.8], [M.VS, '255,110,95', 1.6]]) {
      const r = v * tl;
      if (r > 400) continue;
      for (const d of [0, 2.5, 5]) if (r - d * k > 0) { ctx.strokeStyle = `rgba(${col},${0.9 - d * 0.14})`; ctx.lineWidth = w * k; ctx.beginPath(); ctx.arc(src.x, src.y, r - d * k, 0, 7); ctx.stroke(); }
    }
  }

  // =====================================================================
  // 玩法一：地震預警
  // =====================================================================
  const g = { lv: 0, su: null, stage: 'ready', t: 0, qi: 0, quakes: [], radii: [], locked: [], avail: [], flash: [], flashKind: [], marker: null, zoneR: 90, zoneTouched: false,
    result: null, failTown: null, failErr: 0, stars: 0, leadNow: 0, err: 0, tries: 1, fails: 0, demo: false, endT: 0, newBest: false, demoT: 0, pulses: [], speedUp: 1, lastTick: 0, touched: false };
  const hints = {};
  const lvNow = () => M.level(g.lv);
  const sc = () => (lvNow().map === 'taiwan' ? 2.4 : 1);   // 畫圖的大小比例（台灣的地圖比較大）
  function makeQuake(qi, t0) {
    const lv = lvNow(), src = g.su.srcs[qi];
    return { src, t0, started: t0 !== null, alarm: null, read: M.readings(lv, src, g.su.noisy, g.su.bias), need: M.needTowns(lv, qi, src, g.su.noisy).map((t) => t.id), safe: {}, hit: {}, sHit: {} };
  }
  function resetRings() {
    hAng.length = 0;
    const n = lvNow().stations.length;
    Object.assign(g, { radii: new Array(n).fill(0), locked: new Array(n).fill(false), avail: new Array(n).fill(false), flash: new Array(n).fill(0), flashKind: new Array(n).fill('p'), marker: null, zoneTouched: false });
    g.zoneR = lvNow().zone ? lvNow().zone.r0 : 0;
  }
  function resetLevel() {
    g.su = M.setup(g.lv);
    Object.assign(g, { stage: 'ready', t: 0, qi: 0, result: null, failTown: null, stars: 0, endT: 0, demo: false, newBest: false, demoT: 0, pulses: [], lastTick: 0 });
    g.quakes = lvNow().quakes.map((_, qi) => makeQuake(qi, qi === 0 ? 0 : null));
    resetRings(); parts.length = 0; stopRoar();
  }
  const Q = () => g.quakes[g.qi];
  const tl = (q = Q()) => g.t - q.t0;
  function selectLevel(i) {
    if (i > unlockedLevel() || g.stage === 'play' || !M.LEVELS[i]) return;
    ac(); g.lv = i; g.tries = 1; showRec = null; resetLevel(); resize(); pop(560, 0.1); renderPanel(); updateNote();
  }
  function updateNote() { const n = $('.stage-note'); if (n) n.textContent = tab === 'warn' && lvNow().map === 'taiwan' ? T('示意圖，海岸大幅簡化', 'Illustration, coast greatly simplified') : T('虛構的小島，不是真的地震', 'An invented island, not a real earthquake'); }
  function startPlay(demo = false) {
    if (g.stage === 'play') return;
    ac(); if (g.stage !== 'ready') resetLevel();
    g.demo = !!demo; g.stage = 'play'; showRec = null; freshRec = null;
    boom(0.45); if (!reduce) shake = 0.25; setRoar(0.08, 120, 0.6);
    renderPanel();
    if (matchMedia('(max-width: 860px)').matches) { const r = $('.tabs').getBoundingClientRect(); if (Math.abs(r.top) > 4) $('.tabs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }
  }
  function retry() { if (g.stage === 'play') return; g.tries++; resetLevel(); startPlay(); }
  function demo() { if (g.stage === 'play') return; resetLevel(); startPlay(true); }
  /** 拉圈圈：r 公里。離正確距離 snap 公里以內就「喀」一聲對準。 */
  function setRadius(i, r) {
    if (g.stage !== 'play' || !g.avail[i] || g.locked[i] || Q().alarm) return;
    g.touched = true; const lv = lvNow(), want = Q().read[i].km;
    g.radii[i] = clamp(r, 3, lv.map === 'taiwan' ? 240 : 120);
    if (Math.abs(g.radii[i] - want) <= lv.snap) { g.radii[i] = want; g.locked[i] = true; ding(); if (!reduce) shake = Math.max(shake, 0.06); }
    updateWarn(true);
  }
  function setMarker(x, y) {
    if (g.stage !== 'play' || Q().alarm) return;
    const v = view;
    g.marker = { x: clamp(x, v.x0 + 2, v.x1 - 2), y: clamp(y, v.y0 + 2, v.y1 - 2) };
    pop(760, 0.08); updateWarn(true);
  }
  function setZone(r) {
    const z = lvNow().zone; if (!z || g.stage !== 'play' || Q().alarm) return;
    g.zoneR = clamp(r, z.min, z.max); g.zoneTouched = true; updateWarn();
  }
  function alarm() {
    if (g.stage !== 'play' || !g.marker || Q().alarm) return;
    ac(); const q = Q(), lv = lvNow();
    q.alarm = { ta: tl(q), x: g.marker.x, y: g.marker.y, r: lv.zone ? g.zoneR : Infinity };
    siren(); if (!reduce) shake = Math.max(shake, 0.12);
    g.pulses.push({ x: g.marker.x, y: g.marker.y, t: 0, qi: g.qi });
    const err = M.dist(q.alarm, q.src);
    floatText(err <= lv.aim ? T('📢 警報發出！', '📢 Alert sent!') : T('📢 警報發出……', '📢 Alert sent…'), g.marker.x, g.marker.y - 10 * sc());
    if (g.qi < g.quakes.length - 1) {
      // 第二個地震：再過一下下就開始
      const next = g.quakes[g.qi + 1]; next.t0 = g.t + M.Q2_DELAY; next.started = false;
    }
    renderPanel();
  }
  function startNextQuake() {
    g.qi++; const q = Q(); q.started = true;
    resetRings(); boom(0.55); if (!reduce) shake = 0.3;
    floatText(T('又一個地震！', 'Another quake!'), (view.x0 + view.x1) / 2, (view.y0 + view.y1) / 2);
    renderPanel();
  }
  function finish(result, townId, qi) {
    const lv = lvNow();
    g.result = result; g.failTown = townId || null; g.endT = 0; stopRoar();
    if (result === 'ok') {
      g.stage = 'win';
      let ratio = Infinity, err = 0, minLead = Infinity;
      g.quakes.forEach((q, k) => {
        const need = q.need.map((id) => M.town(lv, id));
        const ld = Math.min(...need.map((t) => M.tS(M.dist(t, q.src)) - q.alarm.ta));
        minLead = Math.min(minLead, ld); ratio = Math.min(ratio, ld / M.bestLead(lv, k, q.src, g.su.noisy)); err = Math.max(err, M.dist(q.alarm, q.src));
      });
      g.stars = M.stars(ratio, err, lv); g.leadNow = minLead; g.err = err;
      ding(); setTimeout(() => ding(), 240); setTimeout(() => pop(1560, 0.1), 480);
      const tt = M.town(lv, g.quakes[g.quakes.length - 1].need[0]);
      confetti(tt.x, tt.y - 6 * sc(), sc());
      if (!g.demo) {
        g.newBest = g.stars > (best[g.lv] || 0) || (g.stars === (best[g.lv] || 0) && minLead > (lead[g.lv] || 0));
        if (g.stars > (best[g.lv] || 0)) { best[g.lv] = g.stars; save('kidsci-seisloc-stars', best); }
        if (minLead > (lead[g.lv] || 0)) { lead[g.lv] = Math.round(minLead * 10) / 10; save('kidsci-seisloc-lead', lead); }
        if (lv.id === 'first') unlock('speed');
        if (lv.id === 'double') unlock('japan');
        if (lv.id === 'hualien') unlock('hualien');
      }
    } else {
      g.stage = 'fail'; g.fails++;
      const q = g.quakes[qi ?? g.qi];
      g.failErr = q.alarm ? M.dist(q.alarm, q.src) : 0;
      if (result === 'wrong' && g.su.noisy >= 0 && q.alarm) {
        // 有沒有相信被吵到的測站：📍 離「錯的圈圈」很近，就是被卡車騙了
        const s = lv.stations[g.su.noisy], r = q.read[g.su.noisy];
        if (Math.abs(M.dist(s, q.alarm) - r.km) < lv.aim) g.result = 'noise';
      }
      boom(0.8); if (!reduce) shake = 0.6;
      const t = townId && M.town(lv, townId); if (t) dust(t.x, t.y, sc());
      tone('sawtooth', 420, 160, 0.7, 0.07, 0.3);
      if (!g.demo) { hints[g.lv] = true; unlock('miss'); }
    }
    g.quakes.forEach((q) => { if (q.started) q.revealed = true; });
    renderPanel();
  }
  // 隊長示範：S 波一到就把圈圈拉好（不理卡車測站），三個對準了就放 📍、拉大警報範圍、發警報
  function autopilot(dt) {
    const q = Q(); if (q.alarm || !q.started) return;
    const lv = lvNow(), speed = 70 * sc();
    g.avail.forEach((ok, i) => {
      if (!ok || g.locked[i] || i === g.su.noisy) return;
      const want = q.read[i].km, r = g.radii[i] || 4, next = r + Math.sign(want - r) * speed * dt;
      setRadius(i, Math.abs(next - want) < speed * dt ? want : next);
    });
    const good = g.locked.filter((v, i) => v && i !== g.su.noisy).length;
    if (good >= 3) {
      g.demoT += dt;
      if (!g.marker && g.demoT > 0.3) setMarker(q.src.x + 0.6 * sc(), q.src.y - 0.4 * sc());
      if (lv.zone && g.marker && g.zoneR < 170) setZone(g.zoneR + 160 * dt);
      if (g.marker && (!lv.zone || g.zoneR >= 170) && g.demoT > 0.8) { g.demoT = 0; alarm(); }
    } else g.demoT = 0;
  }
  function stepWarn(dt) {
    stepParts(dt);
    g.flash = g.flash.map((f) => Math.max(0, f - dt * 1.6));
    g.pulses.forEach((p) => { p.t += dt; }); g.pulses = g.pulses.filter((p) => p.t < 1.6);
    const lv = lvNow();
    if (g.stage === 'win' || g.stage === 'fail') { g.endT += dt; g.t += dt * lv.speed * 0.8; return; }
    if (g.stage !== 'play') return;
    const before = g.t; g.t += dt * lv.speed * g.speedUp;
    if (Math.floor(g.t) > Math.floor(before) && !Q().alarm) tick();
    // 第二個地震開始了沒
    const nx = g.quakes[g.qi + 1];
    if (nx && nx.t0 !== null && !nx.started && g.t >= nx.t0) startNextQuake();
    for (let qi = 0; qi < g.quakes.length; qi++) {
      const q = g.quakes[qi]; if (!q.started) continue;
      const a = before - q.t0, b = g.t - q.t0;
      // 測站：P 波、S 波到了（只看現在這個地震）
      if (qi === g.qi) q.read.forEach((r, i) => {
        if (a < r.tp && b >= r.tp) { g.flash[i] = 1; g.flashKind[i] = 'p'; pop(900 + i * 120, 0.07); }
        if (a < r.ts && b >= r.ts) { g.flash[i] = 1; g.flashKind[i] = 's'; thud(); if (!reduce) shake = Math.max(shake, 0.1); if (!q.alarm) { g.avail[i] = true; g.radii[i] = Math.max(g.radii[i], 11 * sc()); } }
      });
      // 城市：S 波到了
      for (const tw of lv.quakes[qi].towns) {
        const t = M.town(lv, tw), arrive = M.tS(M.dist(t, q.src));
        if (!(a < arrive && b >= arrive)) continue;
        q.sHit[tw] = g.t;
        if (!q.need.includes(tw)) { dust(t.x, t.y, sc()); thud(); continue; }   // 盲區
        const r = M.judgeTown(lv, q.src, q.alarm, t);
        if (r !== 'ok') { q.hit[tw] = true; finish(r, tw, qi); return; }
        q.safe[tw] = arrive - q.alarm.ta; dust(t.x, t.y, sc()); thud(); pop(1100, 0.08);
        floatText(T(`🛡️ 提早 ${f1(q.safe[tw])} 秒！`, `🛡️ ${f1(q.safe[tw])} s early!`), t.x, t.y - 10 * sc());
      }
    }
    if (g.demo) autopilot(dt * lv.speed * g.speedUp);
    // 全部都過了：所有地震都發了警報，而且每座要警告的城市都搖過了
    const allDone = g.quakes.every((q) => q.started && q.alarm && q.need.every((id) => q.safe[id] !== undefined));
    if (allDone) finish('ok');
    else updateWarn();
  }
  function townState(t) {
    let st = '', amt = 0;
    for (const q of g.quakes) {
      if (!q.started) continue;
      const blind = M.town(lvNow(), t.id) && !q.need.includes(t.id) && lvNow().quakes[g.quakes.indexOf(q)].towns.includes(t.id);
      if (q.hit[t.id]) st = 'hit';
      else if (q.safe[t.id] !== undefined && st !== 'hit') st = 'safe';
      else if (q.alarm && q.need.includes(t.id) && !st && (!lvNow().zone || M.dist(q.alarm, t) <= q.alarm.r)) st = 'alert';
      else if (blind && !st) st = 'blind';
      if (q.sHit[t.id] !== undefined) amt = Math.max(amt, clamp(1 - (g.t - q.sHit[t.id]) / 3, 0, 1));
    }
    return [st, amt];
  }
  function drawWarn() {
    const lv = lvNow(), k = sc();
    if (lv.map === 'taiwan') drawTaiwan(); else drawIsland();
    const q = Q();
    // 地震波：發了警報（或結束）才看得到
    g.quakes.forEach((qq, qi) => { if (qq.started && (qq.alarm || qq.revealed)) { ctx.globalAlpha = qi === g.qi || g.stage !== 'play' ? 1 : 0.4; quakeWaves(qq.src, g.t - qq.t0, k); ctx.globalAlpha = 1; } });
    // 警報範圍（第 4 關）
    if (lv.zone && (g.marker || q.alarm)) {
      const c = q.alarm || g.marker, r = q.alarm ? q.alarm.r : g.zoneR;
      ctx.fillStyle = 'rgba(255,200,80,.10)'; ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, 7); ctx.fill();
      ctx.setLineDash([5, 4]); ctx.strokeStyle = 'rgba(255,210,110,.95)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      const za = zoneAng(r), zr = Math.max(8, r - 16);
      label(T(`📢 警報範圍 ${Math.round(r)} 公里`, `📢 Alert area ${Math.round(r)} km`), c.x + Math.cos(za) * zr + 18, c.y + Math.sin(za) * zr + 8, { size: 13, color: '#ffe3a3' });
    }
    // 圈圈
    lv.stations.forEach((s, i) => {
      if (!g.avail[i] || (!g.radii[i] && !g.locked[i])) return;
      ring(s, g.radii[i], COLORS[i], g.locked[i], k, !g.locked[i]);
      if (g.stage !== 'play' || q.alarm || (g.locked[i] && g.locked.filter(Boolean).length >= 3)) return;
      const r = q.read[i], [hx, hy] = handlePos(i), d = Math.hypot(hx - s.x, hy - s.y) || 1, off = (g.locked[i] ? 0 : 34) / cam.s;
      label(g.locked[i] ? `✓ ${Math.round(r.km)} ${T('公里', 'km')}` : `${Math.round(g.radii[i])} ${T('公里', 'km')}`, hx + (hx - s.x) / d * off, hy + (hy - s.y) / d * off, { size: 14, color: COLORS[i] });
    });
    // 兩個圈圈的交點（失敗過或示範時才亮）
    if ((hints[g.lv] || g.demo) && g.stage === 'play' && !q.alarm) {
      const L2 = g.locked.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
      for (let a = 0; a < L2.length; a++) for (let b = a + 1; b < L2.length; b++) {
        for (const p of M.crossings(lv.stations[L2[a]], g.radii[L2[a]], lv.stations[L2[b]], g.radii[L2[b]])) { ctx.fillStyle = `rgba(255,255,255,${0.55 + 0.3 * Math.sin(time * 5)})`; ctx.beginPath(); ctx.arc(p.x, p.y, 1.3 * k, 0, 7); ctx.fill(); }
      }
    }
    // 城市
    lv.towns.forEach((t) => { if (!g.quakes.some((qq, qi) => lv.quakes[qi].towns.includes(t.id))) return; const [st, amt] = townState(t); drawTown(t, L(TOWN_NAME[t.id]), st, k, amt); });
    // 測站
    lv.stations.forEach((s, i) => drawStation(s, i, k, g.flash[i], g.flashKind[i], i === g.su.noisy && g.stage !== 'ready'));
    // 警報的電波：從 📍 一下子傳到城市
    for (const p of g.pulses) {
      const r = p.t * 160 * k, a = Math.max(0, 1 - p.t / 1.6);
      ctx.strokeStyle = `rgba(255,220,110,${a})`; ctx.lineWidth = 1.4 * k; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.stroke();
      ctx.strokeStyle = `rgba(255,240,170,${a})`; ctx.lineWidth = 0.6 * k; ctx.setLineDash([2 * k, 1.5 * k]);
      for (const id of g.quakes[p.qi].need) { const t = M.town(lv, id); if (lv.zone && M.dist(p, t) > g.quakes[p.qi].alarm.r) continue; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(t.x, t.y - 3 * k); ctx.stroke(); }
      ctx.setLineDash([]);
    }
    // 震央（發了警報才看得到）和 📍
    g.quakes.forEach((qq, qi) => {
      if (!qq.started || !(qq.alarm || qq.revealed)) return;
      if (qi !== g.qi && g.stage === 'play') { ctx.globalAlpha = 0.45; pin(qq.alarm, k, '#3fcf7a'); star(qq.src.x, qq.src.y, 3.6 * k, '#ff5a3c'); ctx.globalAlpha = 1; return; }
      if (qq.alarm) {
        const e = M.dist(qq.alarm, qq.src);
        ctx.strokeStyle = e <= lv.aim ? 'rgba(140,255,180,.9)' : 'rgba(255,120,100,.95)'; ctx.lineWidth = 0.7 * k; ctx.setLineDash([1.6 * k, 1.2 * k]);
        ctx.beginPath(); ctx.moveTo(qq.alarm.x, qq.alarm.y); ctx.lineTo(qq.src.x, qq.src.y); ctx.stroke(); ctx.setLineDash([]);
        pin(qq.alarm, k, e <= lv.aim ? '#3fcf7a' : '#ff5a5a');
        epicenterStar(qq.src, k, T(`（差 ${Math.round(e)} 公里）`, ` (${Math.round(e)} km off)`));
      } else epicenterStar(qq.src, k);
    });
    if (g.marker && !q.alarm && g.stage === 'play') pin(g.marker, k);
    drawParts();
    hud();
  }
  function hud() {
    screen();
    const lv = lvNow(), LT = LEVEL_TEXT[lv.id], small = cw < 520, q = Q();
    // 上方：關卡、計時
    ctx.fillStyle = 'rgba(7,14,28,.72)'; rr(8, 8, cw - 16, 30, 12); ctx.fill();
    text(`${LT.ico} ${T(`第 ${g.lv + 1} 關：`, small ? `L${g.lv + 1}: ` : `Level ${g.lv + 1}: `)}${L(small ? LT.short : LT.name)}`, 18, 23, { size: small ? 13 : 14.5, align: 'left', outline: null });
    const shown = g.stage === 'ready' ? 0 : Math.max(0, g.t);
    text(small ? T(`⏱ ${f1(shown)} 秒`, `⏱ ${f1(shown)} s`) : T(`⏱ 地震後 ${f1(shown)} 秒`, `⏱ ${f1(shown)} s after the quake`), cw - 62, 23, { size: small ? 13 : 14.5, align: 'right', color: '#ffe08a', outline: null });
    // S 波正在往城市跑（還沒發警報時）
    if (g.stage === 'play' && q.started && !q.alarm) {
      const need = q.need.map((id) => M.town(lv, id)).sort((a, b) => M.dist(a, q.src) - M.dist(b, q.src))[0];
      if (need) {
        const frac = clamp(tl(q) / M.tS(M.dist(need, q.src)), 0, 1), w = Math.min(320, cw - 40), x0 = cw / 2 - w / 2, y0 = cw < 520 ? 62 : 46; // 手機：往下一點，上面的「S 波 →」才不會壓到關卡列
        ctx.fillStyle = 'rgba(7,14,28,.72)'; rr(x0 - 8, y0 - 4, w + 16, 28, 10); ctx.fill();
        ctx.fillStyle = '#2a1416'; rr(x0 + 22, y0 + 7, w - 52, 8, 4); ctx.fill();
        const grad = ctx.createLinearGradient(x0 + 22, 0, x0 + w - 30, 0); grad.addColorStop(0, '#ffb45c'); grad.addColorStop(1, '#ff4d3d');
        ctx.fillStyle = grad; rr(x0 + 22, y0 + 7, Math.max(8, (w - 52) * frac), 8, 4); ctx.fill();
        text('〰️', x0 + 10, y0 + 11, { size: 15, outline: null });
        text('🏙️', x0 + w - 12, y0 + 11, { size: 15, outline: null });
        text(T(`S 波 → ${L(TOWN_NAME[need.id])}`, `S wave → ${L(TOWN_NAME[need.id])}`), x0 + 22 + Math.max(8, (w - 52) * frac), y0 - 9, { size: 12, color: frac > 0.75 ? '#ff8f86' : '#ffd9a8' });
      }
    }
    // 開始畫面
    if (g.stage === 'ready') {
      const k2 = 0.55 + 0.45 * Math.sin(time * 4), bw = Math.min(400, cw - 40);
      ctx.fillStyle = 'rgba(8,14,26,.88)'; rr(cw / 2 - bw / 2, ch * 0.5 - 34, bw, 68, 16); ctx.fill();
      text(`🎯 ${L(LT.goal)}`, cw / 2, ch * 0.5 - 12, { size: small ? 13 : 15, color: '#fff3d6' });
      text(T('▶ 點地圖，或按「🚨 開始值班」', '▶ Tap the map or press “🚨 Start the shift”'), cw / 2, ch * 0.5 + 14, { size: small ? 14 : 16, color: `rgba(255,197,138,${k2})` });
    }
    // 操作提示
    if (g.stage === 'play' && !g.demo && !q.alarm) {
      let tip = '';
      const anyAvail = g.avail.some((v, i) => v && !g.locked[i]), good = g.locked.filter((v, i) => v && i !== g.su.noisy).length;
      if (!g.avail.some(Boolean)) tip = T('👂 等測站收到 S 波……', '👂 Waiting for the S wave at the stations…');
      else if (anyAvail && good < 3 && !g.touched) tip = T('👆 拖圓點，把圈圈拉大！', '👆 Drag the dot to grow the circle!');
      else if (good >= 3 && !g.marker) tip = T('👆 點三個圈圈交會的地方', '👆 Tap where the three circles meet');
      else if (lv.zone && g.marker && !g.zoneTouched) tip = T('👆 拖 📢 把警報範圍拉大', '👆 Drag 📢 to grow the alert area');
      if (tip) tipText(tip, small);
    }
    // 結束
    if (g.stage === 'win' || g.stage === 'fail') { const bw = Math.min(360, cw - 40); ctx.fillStyle = `rgba(8,14,26,${0.62 * Math.min(1, g.endT * 3)})`; rr(cw / 2 - bw / 2, ch * 0.34 - 40, bw, 110, 18); ctx.fill(); }
    if (g.stage === 'win') {
      const n = g.stars;
      for (let i = 0; i < 3; i++) {
        const show = clamp(g.endT * 3 - i * 0.6, 0, 1), x = cw / 2 + (i - 1) * 46;
        text(i < n && show > 0 ? '★' : '☆', x, ch * 0.34 - (i === 1 ? 8 : 0), { size: 40 * (i < n ? 0.6 + 0.4 * show : 1), color: i < n && show > 0 ? '#ffd34d' : 'rgba(255,255,255,.45)', outline: 'rgba(60,30,0,.8)' });
      }
      ctx.globalAlpha = Math.min(1, g.endT * 2.5);
      text(g.demo ? T('隊長示範完成！', 'The Captain did it!') : T(`警報提早 ${f1(g.leadNow)} 秒！`, `Alert ${f1(g.leadNow)} s early!`), cw / 2, ch * 0.34 + 42, { size: small ? 20 : 26, color: '#fff3d6' });
      ctx.globalAlpha = 1;
    } else if (g.stage === 'fail') {
      ctx.globalAlpha = Math.min(1, g.endT * 3);
      text({ late: '😱', wrong: '🙃', noise: '🚚', small: '📵' }[g.result] || '❓', cw / 2, ch * 0.34, { size: 44, outline: null });
      text({ late: T('來不及了！', 'Too late!'), wrong: T('發錯地方了！', 'Wrong place!'), noise: T('被卡車騙了！', 'Fooled by a truck!'), small: T('範圍太小了！', 'Area too small!') }[g.result] || '', cw / 2, ch * 0.34 + 42, { size: small ? 20 : 24, color: '#ffd9a8' });
      ctx.globalAlpha = 1;
    }
    world();
  }
  // 把手的方向：一開始朝地圖中間；跟別的把手、測站太近或跑出畫面，就換一個方向（不會一直跳）
  const hAng = [];
  function handlePos(i, a = hAng[i]) {
    const lv = lvNow(), s = lv.stations[i];
    if (a === undefined) { const cx = (view.x0 + view.x1) / 2, cy = (view.y0 + view.y1) / 2; a = hAng[i] = Math.atan2(cy - s.y, cx - s.x) + [0.55, -0.55, 0.4, -0.4][i]; }
    const r = g.radii[i];
    return [s.x + Math.cos(a) * r, s.y + Math.sin(a) * r];
  }
  function fixHandles() {
    const lv = lvNow(), shown = [];
    const bad = (x, y, k) => {
      const px = sx(x), py = sy(y);
      let worst = px < 26 || px > cw - 26 || py < 76 || py > ch - 26 ? 1000 : 0;
      for (const [qx, qy] of shown) worst += Math.max(0, 60 - Math.hypot(px - qx, py - qy)) * 3;
      lv.stations.forEach((t, j) => { if (j !== k) worst += Math.max(0, 40 - Math.hypot(px - sx(t.x), py - sy(t.y))); });
      return worst;
    };
    lv.stations.forEach((st, i) => {
      if (!g.avail[i] || g.locked[i]) return;
      handlePos(i);
      const [x, y] = handlePos(i);
      if (bad(x, y, i) > 0) {
        let bestA = hAng[i], bestS = Infinity;
        for (let n = 0; n < 24; n++) { const a = hAng[i] + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * (Math.PI / 12); const [x2, y2] = handlePos(i, a); const sc2 = bad(x2, y2, i) + Math.ceil(n / 2) * 0.5; if (sc2 < bestS) { bestS = sc2; bestA = a; } }
        hAng[i] = bestA;
      }
      const [x3, y3] = handlePos(i); shown.push([sx(x3), sy(y3)]);
    });
  }
  /** 📢 把手放在警報範圍圈上、畫面裡看得到的地方（優先放左上，朝台北的方向）。 */
  function zoneAng(r = g.zoneR) {
    const c = g.marker || Q().alarm; if (!c) return -2.1;
    for (const a of [-2.1, -2.4, -1.8, -2.8, -1.5, 3.1, -1.2, 2.7, -0.8, 2.3, -0.3, 1.9]) { const px = sx(c.x + Math.cos(a) * r), py = sy(c.y + Math.sin(a) * r); if (px > 30 && px < cw - 30 && py > 84 && py < ch - 30) return a; }
    return -2.1;
  }
  function zonePos() { const c = g.marker, a = zoneAng(); return [c.x + Math.cos(a) * g.zoneR, c.y + Math.sin(a) * g.zoneR]; }
  function placeHandles() {
    const lv = lvNow(), play = tab === 'warn' && g.stage === 'play' && !Q().alarm && !g.demo;
    if (tab === 'warn' && g.stage === 'play') fixHandles();
    for (let i = 0; i < 4; i++) {
      const el = $(`#h-${i}`); if (!el) continue;
      el.hidden = !play || i >= lv.stations.length || !g.avail[i] || g.locked[i];
      if (el.hidden) continue;
      const [x, y] = handlePos(i);
      el.style.left = `${clamp(sx(x), 24, cw - 24)}px`; el.style.top = `${clamp(sy(y), 24, ch - 24)}px`;
      el.classList.toggle('hint', !g.touched);
    }
    const zh = $('#zoneh'); if (zh) {
      zh.hidden = !play || !lv.zone || !g.marker;
      if (!zh.hidden) { const [x, y] = zonePos(); zh.style.left = `${clamp(sx(x), 24, cw - 24)}px`; zh.style.top = `${clamp(sy(y), 24, ch - 24)}px`; zh.classList.toggle('hint', !g.zoneTouched); }
    }
    const fa = $('#salarm'); if (fa) fa.hidden = !(tab === 'warn' && g.stage === 'play' && g.marker && !Q().alarm && !g.demo);
  }

  // =====================================================================
  // 玩法二：讀地震儀
  // =====================================================================
  const SPEED = 3.2;   // 畫面上的 1 秒等於地震波跑 3.2 秒
  const rd = { src: M.newCase(), caseNo: 1, stage: 'idle', t: 0, picks: [], radii: [0, 0, 0], lenses: M.LENSES, wrongs: [0, 0, 0], marker: null, flash: [0, 0, 0], flashKind: ['p', 'p', 'p'], replay: -1, shakeStrip: [0, 0, 0], cursor: [2, 2, 2], miss: 0 };
  rd.read = M.STATIONS.map((s) => M.reading(s, rd.src));
  function rdReset(fresh) {
    if (fresh) { rd.src = M.newCase(); rd.caseNo++; }
    rd.read = M.STATIONS.map((s) => M.reading(s, rd.src));
    Object.assign(rd, { stage: 'idle', t: 0, picks: M.STATIONS.map(() => ({ p: null, s: null })), radii: [0, 0, 0], lenses: M.LENSES, wrongs: [0, 0, 0], marker: null, replay: -1, miss: 0, cursor: [2, 2, 2] });
    stopRoar(); renderPanel();
  }
  rd.picks = M.STATIONS.map(() => ({ p: null, s: null }));
  function rdListen() { if (rd.stage !== 'idle') return; ac(); Object.assign(rd, { stage: 'listen', t: 0 }); setRoar(0.1, 120, 0.4); renderPanel(); }
  function rdWant(k) { const p = rd.picks[k]; return p.p === null ? 'p' : p.s === null ? 's' : null; }
  function loseLens(x, y) {
    rd.lenses--; tone('sawtooth', 300, 160, 0.25, 0.06);
    if (rd.lenses <= 0) { rd.stage = 'lost'; boom(0.4); stopRoar(); }
    if (x !== undefined) floatText(T('不是這裡！', 'Not here!'), x, y);
  }
  /** 在第 k 條紙帶上點時間 t（秒）。 */
  function pickAt(k, t) {
    if (rd.stage !== 'pick') return;
    const want = rdWant(k); if (!want) return;
    ac(); const r = rd.read[k];
    if (M.pick(r, t, want)) {
      rd.picks[k][want] = want === 'p' ? r.tp : r.ts; ding();
      if (!rdSave.first && rd.picks[k].s !== null) { rdSave.first = true; save('kidsci-seisloc-read', rdSave); }
      if (rd.picks.every((p) => p.p !== null && p.s !== null)) { rd.stage = 'find'; pop(700, 0.1); }
    } else { rd.wrongs[k]++; rd.miss++; rd.shakeStrip[k] = 1; loseLens(); }
    renderPanel();
  }
  function rdFind(x, y) {
    if (rd.stage !== 'find') return;
    ac(); rd.marker = { x, y };
    const e = M.dist(rd.marker, rd.src);
    if (e <= M.FIND_TOL) {
      rd.stage = 'solved'; rd.replay = 0; rdSave.solved++;
      if (rd.miss === 0) rdSave.clean = true;
      save('kidsci-seisloc-read', rdSave);
      boom(0.35); if (!reduce) shake = 0.25; confetti(rd.src.x, rd.src.y - 4);
      floatText(T('破案！', 'Case closed!'), rd.src.x, rd.src.y - 12);
    } else { rd.miss++; loseLens(x, y - 8); }
    renderPanel();
  }
  function stepRead(dt) {
    stepParts(dt);
    rd.flash = rd.flash.map((f) => Math.max(0, f - dt * 1.6));
    rd.shakeStrip = rd.shakeStrip.map((f) => Math.max(0, f - dt * 3));
    if (rd.stage === 'listen') {
      const before = rd.t; rd.t += dt * SPEED;
      rd.read.forEach((r, i) => {
        if (before < r.tp && rd.t >= r.tp) { rd.flash[i] = 1; rd.flashKind[i] = 'p'; pop(900 + i * 120, 0.09); }
        if (before < r.ts && rd.t >= r.ts) { rd.flash[i] = 1; rd.flashKind[i] = 's'; thud(); if (!reduce) shake = Math.max(shake, 0.2); }
      });
      if (rd.t >= M.AXIS) { rd.stage = 'pick'; stopRoar(); renderPanel(); }
    }
    // 圈圈慢慢長到 P、S 差的秒數 × 8
    rd.picks.forEach((p, i) => { const want = p.p !== null && p.s !== null ? (p.s - p.p) * M.KM_PER_SECOND : 0; rd.radii[i] += (want - rd.radii[i]) * Math.min(1, dt * 4); });
    if (rd.replay >= 0) { rd.replay += dt * SPEED; if (M.VS * rd.replay > 150) rd.replay = -1; }
  }
  function drawRead() {
    drawIsland();
    if (rd.replay >= 0) quakeWaves(rd.src, rd.replay, 1);
    M.STATIONS.forEach((s, i) => { if (rd.radii[i] > 0.5) ring(s, rd.radii[i], COLORS[i], true, 1, false); });
    if (rd.stage === 'find' && rd.miss >= 2) {
      for (const [a, b] of [[0, 1], [0, 2], [1, 2]]) for (const p of M.crossings(M.STATIONS[a], rd.radii[a], M.STATIONS[b], rd.radii[b])) { ctx.fillStyle = `rgba(255,255,255,${0.55 + 0.3 * Math.sin(time * 5)})`; ctx.beginPath(); ctx.arc(p.x, p.y, 1.3, 0, 7); ctx.fill(); }
    }
    M.STATIONS.forEach((s, i) => drawStation(s, i, 1, rd.flash[i], rd.flashKind[i], false));
    if (rd.marker && rd.stage !== 'solved') pin(rd.marker, 1);
    if (rd.stage === 'solved') epicenterStar(rd.src, 1);
    if (rd.stage === 'idle' || rd.stage === 'listen') label('？', 50, 50, { size: 54 + Math.sin(time * 3) * 4, color: 'rgba(255,255,255,.9)', outline: 'rgba(10,30,60,.5)' });
    drawParts();
    screen();
    const small = cw < 520;
    ctx.fillStyle = 'rgba(7,14,28,.72)'; rr(8, 8, cw - 16, 30, 12); ctx.fill();
    text(`🔍 ${T(`案件 #${rd.caseNo}`, `Case #${rd.caseNo}`)}`, 18, 23, { size: small ? 13 : 14.5, align: 'left', outline: null });
    text(`${'🔎'.repeat(Math.max(0, rd.lenses))}${'·'.repeat(M.LENSES - Math.max(0, rd.lenses))}`, cw - 62, 23, { size: small ? 13 : 15, align: 'right', outline: null });
    if (rd.stage === 'find') tipText(T('👆 點三個圈圈交會的地方', '👆 Tap where the three circles meet'), small);
    if (rd.stage === 'pick') tipText(T('👇 在紙帶上點出 P 波和 S 波', '👇 Tap the P and S waves on the strips'), small);
    if (rd.stage === 'lost') { text('🗂️', cw / 2, ch * 0.36, { size: 44, outline: null }); text(T('放大鏡用完了！', 'Out of magnifiers!'), cw / 2, ch * 0.36 + 42, { size: small ? 18 : 22, color: '#ffd9a8' }); }
    world();
  }
  // 地震儀紙帶
  function wiggle(t, r, i, noisyT = -1) {
    let y = Math.sin(t * 23 + i * 2) * 0.5 + Math.sin(t * 11.3 + i) * 0.45;
    if (noisyT >= 0 && t > noisyT && t < noisyT + 3) { const u = t - noisyT; y += 5 * Math.sin(u * 30) * Math.exp(-u * 0.6) * (u < 2.4 ? 1 : (3 - u) / 0.6); }
    if (t > r.tp0) { const u = t - r.tp0; y += 6 * Math.exp(-u * 0.7) * Math.sin(u * 13); }
    if (t > r.ts) { const u = t - r.ts; y += 17 * Math.exp(-u * 0.28) * Math.sin(u * 7.5 + 1); }
    return y;
  }
  /** 畫一條紙帶。opt：now（記錄到第幾秒）、marks（要畫的 P/S 線）、cursor、noisyT（卡車開始的時間）、axis。 */
  function drawStrip(el, r, i, opt) {
    if (!el) return;
    const w = el.clientWidth, h = el.clientHeight; if (!w) return;
    if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) { el.width = Math.round(w * dpr); el.height = Math.round(h * dpr); }
    const c2 = el.getContext('2d'), axis = opt.axis, X = (t) => (t / axis) * w;
    const jx = opt.shake ? Math.sin(time * 60) * 4 * opt.shake : 0;
    c2.setTransform(dpr, 0, 0, dpr, jx * dpr, 0); c2.clearRect(-10, 0, w + 20, h);
    c2.strokeStyle = 'rgba(255,255,255,.08)'; c2.lineWidth = 1;
    for (let t = 0; t <= axis; t += 2) { c2.beginPath(); c2.moveTo(X(t), 0); c2.lineTo(X(t), h); c2.stroke(); }
    if (opt.glow) for (const t of opt.glow) { c2.fillStyle = 'rgba(255,224,138,.16)'; c2.fillRect(X(t - M.PICK_TOL), 0, X(2 * M.PICK_TOL), h); }
    if (opt.now > 0) {
      c2.strokeStyle = '#e9f3ff'; c2.lineWidth = 1.5; c2.lineJoin = 'round'; c2.beginPath();
      for (let x = 0; x <= X(Math.min(opt.now, axis)); x += 1) c2.lineTo(x, h / 2 + wiggle((x / w) * axis, r, i, opt.noisyT) * (h / 46));
      c2.stroke();
      c2.font = "800 12px system-ui, 'PingFang TC', sans-serif"; c2.textBaseline = 'top';
      for (const [t, name, col] of opt.marks) {
        if (t === null || opt.now < t) continue;
        c2.strokeStyle = col; c2.setLineDash([3, 3]); c2.beginPath(); c2.moveTo(X(t), 0); c2.lineTo(X(t), h); c2.stroke(); c2.setLineDash([]);
        c2.fillStyle = col; c2.textAlign = 'left'; c2.fillText(name, X(t) + 3, 2);
      }
      const [mp, ms] = [opt.marks[0]?.[0], opt.marks[1]?.[0]];
      if (mp != null && ms != null && opt.now >= ms) {
        c2.strokeStyle = '#ffe08a'; c2.lineWidth = 2; c2.beginPath(); c2.moveTo(X(mp), h - 6); c2.lineTo(X(ms), h - 6); c2.moveTo(X(mp), h - 10); c2.lineTo(X(mp), h - 2); c2.moveTo(X(ms), h - 10); c2.lineTo(X(ms), h - 2); c2.stroke();
        c2.fillStyle = '#ffe08a'; c2.textAlign = 'center'; c2.textBaseline = 'bottom'; c2.fillText(T(`${f1(ms - mp)} 秒`, `${f1(ms - mp)} s`), (X(mp) + X(ms)) / 2, h - 10);
      }
      if (opt.live) { c2.fillStyle = 'rgba(255,255,255,.5)'; c2.fillRect(X(opt.now), 0, 1.5, h); }
    }
    if (opt.cursor !== undefined && document.activeElement === el) { c2.strokeStyle = '#ffd34d'; c2.lineWidth = 2; c2.beginPath(); c2.moveTo(X(opt.cursor), 0); c2.lineTo(X(opt.cursor), h); c2.stroke(); }
  }
  function drawStripsWarn() {
    const lv = lvNow(), q = Q();
    lv.stations.forEach((s, i) => {
      const r = q.read[i], now = g.stage === 'ready' || !q.started ? 0 : tl(q);
      const r2 = { ...r, tp0: i === g.su.noisy ? r.tp + g.su.bias : r.tp };
      drawStrip($(`#ws-${i}`), r2, i, { axis: Math.max(16, Math.ceil(Math.max(...q.read.map((x) => x.ts)) + 3)), now, live: g.stage === 'play', noisyT: i === g.su.noisy ? r.tp - 0.3 : -1, marks: [[r.tp, i === g.su.noisy ? 'P?' : 'P', '#8fd0ff'], [r.ts, 'S', '#ff8f86']] });
    });
  }
  function drawStripsRead() {
    M.STATIONS.forEach((s, i) => {
      const r = { ...rd.read[i], tp0: rd.read[i].tp }, p = rd.picks[i];
      const now = rd.stage === 'idle' ? 0 : rd.stage === 'listen' ? rd.t : M.AXIS;
      const glow = rd.stage === 'pick' && rd.wrongs[i] >= 2 ? [rdWant(i) === 'p' ? r.tp : rdWant(i) === 's' ? r.ts : null].filter((v) => v !== null) : null;
      const marks = rd.stage === 'listen' ? [] : [[p.p, 'P', '#8fd0ff'], [p.s, 'S', '#ff8f86']];
      drawStrip($(`#rs-${i}`), r, i, { axis: M.AXIS, now, live: rd.stage === 'listen', marks, cursor: rd.stage === 'pick' ? rd.cursor[i] : undefined, glow, shake: rd.shakeStrip[i] });
    });
  }

  // ---------- 版面 ----------
  function fill(str, town, km) { return str.replaceAll('{town}', town).replaceAll('{km}', km); }
  function warnTalk() {
    const lv = lvNow(), q = Q();
    if (g.stage === 'ready') return L(READY[lv.id]) + (hints[g.lv] ? T(' 這次兩個圈圈的<b>交點會發光</b>，幫你找。', ' This time the points where two circles cross <b>will glow</b> to help you.') : '');
    if (g.stage === 'win') return g.demo ? T('看到了嗎？S 波<b>一到測站就拉圈圈</b>，三個圈圈交在一起就<b>馬上放 📍、按 🚨</b>。<b>換你試試看！</b>', 'See? <b>Drag each circle as soon as</b> the S wave reaches a station, and when three circles meet, <b>place 📍 and press 🚨 right away</b>. <b>Your turn!</b>') : L(WIN[lv.id]);
    if (g.stage === 'fail') {
      const town = g.failTown ? L(TOWN_NAME[g.failTown]) : '';
      return `${fill(L(FAIL[g.result]), town, Math.round(g.failErr))} ${L(FIX[g.result])}${freshRec === 'miss' ? T(' 真的預警系統也出錯過，你拿到一張<b>紀錄卡</b>！', ' Real warning systems have got it wrong too. You got a <b>record card</b>!') : ''}`;
    }
    if (g.demo) return T('看隊長示範：S 波一到，<b>馬上拉圈圈</b>；被卡車吵到的測站<b>不理它</b>。', 'Watch the Captain: as soon as the S wave arrives, <b>drag the circle</b>, and <b>ignore</b> any station a truck is shaking.');
    const nx = g.quakes[g.qi + 1];
    if (q.alarm && nx && !nx.started) return T('警報發出去了！可是……<b>地底又動了</b>，第二個地震要來了，準備重新拉圈圈！', 'Alert sent! But… <b>the ground is moving again</b>. A second quake is coming, so get ready to drag new circles!');
    if (q.alarm) return T('警報用<b>電波</b>傳，一眨眼就到城市；S 波每秒只跑 3.4 公里。看它追不追得上！', 'The alert travels by <b>radio</b> and arrives in a blink; the S wave only covers 3.4 km a second. Watch it try to catch up!');
    const good = g.locked.filter((v, i) => v && i !== g.su.noisy).length;
    const open = g.avail.map((v, i) => (v && !g.locked[i] ? i : -1)).filter((i) => i >= 0);
    if (g.su.noisy >= 0 && g.locked[g.su.noisy] && good >= 2) return T(`咦？<b>${lv.stations[g.su.noisy].id} 站</b>旁邊有 🚚，它的圈圈不合群，<b>不要相信它</b>！`, `Hmm? There is a 🚚 next to <b>station ${lv.stations[g.su.noisy].id}</b>. Its circle doesn’t fit, so <b>don’t trust it</b>!`);
    if (g.marker) return lv.zone && !g.zoneTouched ? T('這是<b>超大地震</b>，會搖到很遠！拖 <b>📢</b> 把範圍拉大包住台北，再按 <b>🚨</b>！', 'This is a <b>huge quake</b> that shakes far away! Drag <b>📢</b> to cover Taipei, then press <b>🚨</b>!') : T('<b>快按 🚨 發警報！</b>', '<b>Press 🚨 now!</b>');
    if (good >= 3) return T('三個圈圈交在一點！<b>點那裡放 📍</b>！', 'Three circles meet at one point! <b>Tap it to place 📍</b>!');
    if (open.length) { const i = open[0], r = q.read[i]; return T(`<b>${lv.stations[i].id} 站</b>：S 波晚了 <b>${f1(r.gap)} 秒</b> × 8 ＝ <b>${Math.round(r.km)} 公里</b>。拖圓點，把圈圈拉到那裡！`, `<b>Station ${lv.stations[i].id}</b>: S came <b>${f1(r.gap)} s</b> late × 8 = <b>${Math.round(r.km)} km</b>. Drag the dot out that far!`); }
    if (good === 2) return T('兩個圈圈交在<b>兩個地方</b>，第三個測站會告訴你是哪一個。等它！', 'Two circles cross at <b>two places</b>. The third station will tell you which. Wait for it!');
    if (good === 1) return T('震央在這個圈圈上的<b>某個地方</b>。等下一個測站！', 'The epicenter is <b>somewhere on this circle</b>. Wait for the next station!');
    return T('地震了！<b>P 波</b>先到測站，等 <b>S 波</b>也到，就知道離震央多遠。', 'Earthquake! The <b>P wave</b> reaches the stations first. When the <b>S wave</b> arrives too, you will know how far away the epicenter is.');
  }
  function readTalk() {
    if (rd.stage === 'idle') return T('這是<b>沒有時間壓力</b>的偵探練習。按<b>📡 接收地震波</b>，自己讀地震儀，找出 P 波和 S 波！', 'This is detective practice with <b>no clock ticking</b>. Press <b>📡 Record the waves</b>, then read the seismographs yourself to find the P and S waves!');
    if (rd.stage === 'listen') return T('先到的小抖動是 <b>P 波</b>，後到的大搖晃是 <b>S 波</b>。就像先看到閃電、後聽到雷聲。', 'The first small wiggle is the <b>P wave</b>; the big shaking that comes later is the <b>S wave</b>. Like seeing lightning before you hear thunder.');
    if (rd.stage === 'lost') return T('<b>放大鏡用完了</b>，這案變成懸案……沒關係，偵探也會失手。P 波是<b>第一個小抖動</b>，S 波是<b>後面突然變大</b>的地方。再查一次！', '<b>Out of magnifiers</b>, so this one is a cold case… That’s fine, detectives miss sometimes. The P wave is <b>the first small wiggle</b>; the S wave is <b>where it suddenly gets big</b>. Try again!');
    if (rd.stage === 'solved') return T(`<b>破案！</b>三個圈圈只會在一個地方相遇，那就是震央。${rd.miss === 0 ? '一個放大鏡都沒用掉，太厲害了！' : ''}`, `<b>Case closed!</b> Three circles meet at only one place: the epicenter.${rd.miss === 0 ? ' Not a single magnifier used. Amazing!' : ''}`);
    if (rd.stage === 'find') return T('S 波晚越久，震央就越遠（每晚 1 秒大約 8 公里）。三個圈圈都畫好了，<b>點它們交會的地方</b>！', 'The later the S wave, the farther the epicenter (about 8 km per second). All three circles are drawn: <b>tap where they meet</b>!');
    const k = rd.picks.findIndex((p) => p.p === null || p.s === null), want = rdWant(k);
    return want === 'p' ? T(`在 <b>${M.STATIONS[k].id} 站</b>的紙帶上，點 <b>P 波</b>開始的地方：線<b>第一次</b>抖起來。`, `On <b>station ${M.STATIONS[k].id}</b>’s strip, tap where the <b>P wave</b> starts: the <b>first</b> wiggle.`) : T(`再點 <b>S 波</b>開始的地方：線<b>突然變很大</b>。`, `Now tap where the <b>S wave</b> starts: where the line <b>suddenly gets big</b>.`);
  }
  function starsHtml(n) { return `<span class="stars" aria-label="${T(`${n} 顆星`, `${n} stars`)}">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('')}</span>`; }
  function dexHtml() {
    return `<div class="dex"><h3>${T('真實事件紀錄卡', 'Real-event record cards')}<span>${records.length} / ${M.RECORDS.length}</span></h3>
      <div class="row recs">${M.RECORDS.map((r) => { const R = REC[r.id], got = records.includes(r.id); return `<button type="button" data-rec="${r.id}" class="${got ? 'got' : 'locked'}${freshRec === r.id ? ' fresh' : ''}${showRec === r.id ? ' on' : ''}" aria-pressed="${showRec === r.id}"><span class="big">${got ? R.ico : '❔'}</span><b>${r.num}</b><span>${got ? L(R.name) : L(R.how)}</span></button>`; }).join('')}</div>
      ${showRec ? `<p class="fact">${REC[showRec].ico} ${records.includes(showRec) ? L(REC[showRec].text) : T(`還沒拿到。${L(REC[showRec].how)}就會得到這張卡。`, `Not yet. ${L(REC[showRec].how)} to get this card.`)}</p>` : ''}</div>`;
  }
  function stationRows(lv, kind) {
    return lv.stations.map((s, i) => `<div class="st" style="--c:${COLORS[i]}"><b class="tag">${s.id}</b><canvas class="seis${kind === 'r' ? ' pickable' : ''}" id="${kind}s-${i}" ${kind === 'r' ? 'tabindex="0"' : ''} role="img" aria-label="${T(`測站 ${s.id} 的地震儀`, `Seismograph at station ${s.id}`)}"></canvas>
        <p class="st-line" id="${kind}l-${i}"></p>${kind === 'w' ? `<input type="range" id="r-${i}" min="3" max="${lv.map === 'taiwan' ? 240 : 110}" step="1" aria-label="${T(`測站 ${s.id} 的圈圈有多大`, `Circle size for station ${s.id}`)}" hidden>` : ''}</div>`).join('');
  }
  function renderPanel() {
    const panel = $('#panel'); if (!panel) return;
    const focus = document.activeElement?.id;
    if (tab === 'warn') {
      const lv = lvNow(), top = unlockedLevel(), st = g.stage, LT = LEVEL_TEXT[lv.id];
      let body = `<div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite"></p></div>`;
      if (st === 'ready') body += `<div class="mission"><span class="big">${LT.ico}</span><div><small>${T(`第 ${g.lv + 1} 關`, `Level ${g.lv + 1}`)}${best[g.lv] ? ` · ${T('最佳', 'Best')} ${'★'.repeat(best[g.lv])}${lead[g.lv] ? T(`，提早 ${f1(lead[g.lv])} 秒`, `, ${f1(lead[g.lv])} s early`) : ''}` : ''}</small><b>${L(LT.goal)}</b></div></div>
        <button class="cta" id="go" type="button">🚨 ${T('開始值班', 'Start the shift')}</button><button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>`;
      if (st === 'play') {
        const q = Q(), good = g.locked.filter((v, i) => v && i !== g.su.noisy).length;
        body += `<ol class="steps3" aria-label="${T('步驟', 'Steps')}">
            <li class="${good >= 3 || q.alarm ? 'done' : ''}">⭕ ${T('圈圈', 'Rings')} <em>${Math.min(3, good)}/3</em></li>
            <li class="${g.marker || q.alarm ? 'done' : ''}">📍 ${T('點震央', 'Epicenter')}</li>
            ${lv.zone ? `<li class="${g.zoneTouched || q.alarm ? 'done' : ''}">📢 ${T('拉範圍', 'Area')}</li>` : ''}
            <li class="${q.alarm ? 'done' : ''}">🚨 ${T('發警報', 'Alert')}</li></ol>
          <button class="cta alarm" id="alarm" type="button" ${g.marker && !q.alarm && !g.demo ? '' : 'disabled'}>🚨 ${q.alarm ? T('警報已發出', 'Alert sent') : T('發警報！', 'Send the alert!')}</button>
          <p class="keys">${T('鍵盤：Tab 到地圖，方向鍵移動 📍、Enter 發警報；用下面的拉桿拉圈圈', 'Keyboard: Tab to the map, arrow keys move 📍, Enter sends the alert; use the sliders below for the circles')}</p>`;
      }
      if (st === 'win') {
        body += `<div class="result"><div class="head"><span class="big">${LT.ico}</span><h3>${g.demo ? T('隊長示範', 'Captain’s demo') : T('警報成功！', 'Alert on time!')}${!g.demo && g.newBest ? `<span class="new">${T('新紀錄！', 'New best!')}</span>` : ''}<small>${starsHtml(g.stars)}</small></h3></div>
          <p class="tall">⏱️ ${T(`最先被搖到的城市，提早 ${f1(g.leadNow)} 秒收到警報`, `The first town to shake was warned ${f1(g.leadNow)} s early`)}</p>
          <p>📍 ${T(`你放的震央差了 ${f1(g.err)} 公里`, `Your 📍 was ${f1(g.err)} km off`)}${g.stars < 3 && !g.demo ? T('。更快發警報、📍 放更準，就有三顆星！', '. Alert sooner and place 📍 more precisely for 3 stars!') : ''}</p></div>`;
        if (g.demo) body += `<button class="cta" id="retry" type="button">🙋 ${T('換我試試看', 'My turn')}</button>`;
        else if (g.lv < M.LEVELS.length - 1) body += `<button class="cta next" id="nextlv" type="button">${T(`下一關：${L(LEVEL_TEXT[M.LEVELS[g.lv + 1].id].name)} →`, `Next: ${L(LEVEL_TEXT[M.LEVELS[g.lv + 1].id].name)} →`)}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次，拿更多星星', 'Play again for more stars')}</button>`;
        else body += `<button class="cta next" id="next" type="button">${T('下一步：自己讀地震儀 →', 'Next: read the seismographs yourself →')}</button><button class="ghost" id="retry" type="button">⟲ ${T('再玩一次，拿更多星星', 'Play again for more stars')}</button>`;
      }
      if (st === 'fail') body += `<button class="cta" id="retry" type="button">🔧 ${T('知道了，再值班一次', 'Got it, try again')}</button>${g.fails >= 2 || g.demo ? `<button class="ghost wide" id="demo" type="button">👀 ${T('看隊長示範一次', 'Watch the Captain do it')}</button>` : ''}`;
      body += `<div class="strips">${stationRows(lv, 'w')}</div>`;
      body += `<div class="levels" role="group" aria-label="${T('關卡', 'Levels')}">${M.LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${best[i] ? 'got' : ''}" aria-pressed="${g.lv === i}" ${i > top || st === 'play' ? 'disabled' : ''}><span class="big">${i > top ? '🔒' : LEVEL_TEXT[l.id].ico}</span><span>${i + 1}. ${L(LEVEL_TEXT[l.id].short)}</span>${best[i] ? `<i>${'★'.repeat(best[i])}</i>` : ''}</button>`).join('')}</div>`;
      body += dexHtml();
      panel.innerHTML = body;
      $('#go')?.addEventListener('click', () => startPlay());
      $('#retry')?.addEventListener('click', retry);
      $('#demo')?.addEventListener('click', demo);
      $('#nextlv')?.addEventListener('click', () => selectLevel(g.lv + 1));
      $('#next')?.addEventListener('click', () => setTab('read'));
      $('#alarm')?.addEventListener('click', alarm);
      lv.stations.forEach((s, i) => { const el = $(`#r-${i}`); if (el) el.oninput = (e) => { ac(); setRadius(i, Number(e.target.value)); }; });
      panel.querySelectorAll('[data-lv]').forEach((b) => { b.onclick = () => selectLevel(+b.dataset.lv); });
      warnKey = ''; updateWarn(true);
    } else {
      const st = rd.stage, lvl = M.rank(rdSave.solved);
      const missions = [
        [rdSave.first, T('在紙帶上找到 P 波和 S 波', 'Find a P wave and an S wave on a strip')],
        [rdSave.solved >= 1, T('破第一案', 'Solve your first case')],
        [rdSave.clean, T('一個放大鏡都沒用掉就破案', 'Solve a case without losing a magnifier')],
        [rdSave.solved >= 3, T('破 3 案', 'Solve 3 cases'), `${Math.min(3, rdSave.solved)} / 3`],
      ];
      const all = missions.every((m) => m[0]);
      let body = `<div class="case"><span>🔍 ${T(`案件 #${rd.caseNo}`, `Case #${rd.caseNo}`)}</span><span>${T('已經破了', 'Solved')} <b>${rdSave.solved}</b> ${T('案', rdSave.solved === 1 ? 'case' : 'cases')} · <b>${L(RANKS[lvl])}</b></span></div>
        <div class="talk"><img src="captain.png" alt="${T('科學隊長', 'Science Captain')}" width="54" height="54"><p id="talk" aria-live="polite">${readTalk()}</p></div>`;
      if (st === 'idle') body += `<button class="cta" id="rgo" type="button">📡 ${T('接收地震波', 'Record the waves')}</button>`;
      if (st === 'listen') body += `<button class="cta" type="button" disabled>${T('地震波傳過來了……', 'The waves are arriving…')}</button>`;
      body += `<div class="strips big">${stationRows({ stations: M.STATIONS }, 'r')}</div>`;
      if (st === 'pick') body += `<p class="keys">${T('鍵盤：Tab 到紙帶，← → 移動黃線、Enter 標記', 'Keyboard: Tab to a strip, ← → move the yellow line, Enter marks it')}</p>`;
      if (st === 'find') body += `<p class="keys">${T('鍵盤：Tab 到地圖，方向鍵移動 📍、Enter 確定', 'Keyboard: Tab to the map, arrow keys move 📍, Enter confirms')}</p>`;
      if (st === 'solved') body += `<button class="cta next" id="rnext" type="button">🔍 ${T('下一個案件', 'Next case')}</button><button class="ghost" id="rreplay" type="button">▶ ${T('再看一次地震波怎麼跑', 'Watch the waves travel again')}</button>`;
      if (st === 'lost') body += `<button class="cta" id="rretry" type="button">🔎 ${T('拿新的放大鏡，再查一次', 'New magnifiers, try again')}</button>`;
      body += `<ul class="missions" aria-label="${T('任務', 'Missions')}">${missions.map((m) => `<li class="${m[0] ? 'done' : ''}">${m[1]}${m[2] ? `<em>${m[2]}</em>` : ''}</li>`).join('')}</ul>`;
      if (all) body += `<div class="badge"><span class="big">🕵️</span><b>${T('王牌地震偵探', 'Ace quake detective')}</b><span>${T('四個任務都完成了！', 'All four missions done!')}</span></div>`;
      body += dexHtml();
      panel.innerHTML = body;
      $('#rgo')?.addEventListener('click', rdListen);
      $('#rnext')?.addEventListener('click', () => { ac(); rdReset(true); });
      $('#rretry')?.addEventListener('click', () => { ac(); rdReset(false); });
      $('#rreplay')?.addEventListener('click', () => { ac(); rd.replay = 0; });
      M.STATIONS.forEach((s, i) => {
        const el = $(`#rs-${i}`); if (!el) return;
        el.onpointerdown = (e) => { const r = el.getBoundingClientRect(); pickAt(i, ((e.clientX - r.left) / r.width) * M.AXIS); };
        el.onkeydown = (e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { rd.cursor[i] = clamp(rd.cursor[i] + (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 1 : 0.25), 0, M.AXIS); e.preventDefault(); }
          else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickAt(i, rd.cursor[i]); setTimeout(() => $(`#rs-${i}`)?.focus(), 0); }
        };
      });
      updateRead();
    }
    panel.querySelectorAll('[data-rec]').forEach((b) => { b.onclick = () => { showRec = showRec === b.dataset.rec ? null : b.dataset.rec; pop(700, 0.06); renderPanel(); }; });
    if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  }
  let warnKey = '';
  function updateWarn(force) {
    if (tab !== 'warn' || !$('#talk')) return;
    const lv = lvNow(), q = Q(), talk = warnTalk();
    const lines = lv.stations.map((s, i) => {
      const r = q.read[i], t = g.stage === 'ready' || !q.started ? -1 : tl(q);
      if (t < 0) return T('還沒收到地震波', 'No waves yet');
      if (t < r.tp) return T('等待中……', 'Waiting…');
      const truck = i === g.su.noisy ? ' 🚚' : '';
      if (t < r.ts) return T(`<b style="color:#8fd0ff">P 波</b>到了！等 S 波……${truck}`, `<b style="color:#8fd0ff">P wave</b> here! Waiting for S…${truck}`);
      return T(`晚 ${f1(r.gap)} 秒 × 8 ＝ <b>${Math.round(r.km)} 公里</b>${g.locked[i] ? ' ✓' : ''}${truck}`, `${f1(r.gap)} s × 8 = <b>${Math.round(r.km)} km</b>${g.locked[i] ? ' ✓' : ''}${truck}`);
    });
    const key = `${talk}|${lines.join('|')}|${g.marker ? 1 : 0}|${g.stage}|${g.avail.join()}|${g.locked.join()}`;
    if (key === warnKey && !force) return; warnKey = key;
    if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    lines.forEach((line, i) => { const el = $(`#wl-${i}`); if (el && el.innerHTML !== line) el.innerHTML = line; });
    lv.stations.forEach((s, i) => {
      const sl = $(`#r-${i}`); if (!sl) return;
      sl.hidden = !(g.stage === 'play' && g.avail[i] && !q.alarm);
      if (document.activeElement !== sl) sl.value = Math.round(g.radii[i]);
      sl.disabled = g.locked[i] || g.demo;
      sl.setAttribute('aria-valuetext', T(`${Math.round(g.radii[i])} 公里`, `${Math.round(g.radii[i])} km`));
    });
    const al = $('#alarm'); if (al) { al.disabled = !(g.stage === 'play' && g.marker && !q.alarm && !g.demo); al.classList.toggle('ready', !al.disabled); }
    const steps = panel3();
    if (steps) { const good = g.locked.filter((v, i) => v && i !== g.su.noisy).length; const li = steps.querySelectorAll('li'); li[0].classList.toggle('done', good >= 3 || !!q.alarm); li[0].querySelector('em').textContent = `${Math.min(3, good)}/3`; li[1].classList.toggle('done', !!g.marker || !!q.alarm); if (lv.zone) li[2].classList.toggle('done', g.zoneTouched || !!q.alarm); li[li.length - 1].classList.toggle('done', !!q.alarm); }
    canvas?.setAttribute('aria-label', T(`地圖：${lv.stations.length} 個測站。${g.marker ? '已經放了 📍。' : ''}已經對準 ${g.locked.filter(Boolean).length} 個圈圈。`, `Map with ${lv.stations.length} stations. ${g.marker ? '📍 placed. ' : ''}${g.locked.filter(Boolean).length} circles in place.`));
  }
  const panel3 = () => $('.steps3');
  function updateRead() {
    if (tab !== 'read' || !$('#talk')) return;
    const talk = readTalk(); if ($('#talk').innerHTML !== talk) $('#talk').innerHTML = talk;
    M.STATIONS.forEach((s, i) => {
      const el = $(`#rl-${i}`); if (!el) return;
      const p = rd.picks[i], r = rd.read[i];
      let line;
      if (rd.stage === 'idle') line = T('還沒收到地震波', 'No waves yet');
      else if (rd.stage === 'listen') line = rd.t < r.tp ? T('等待中……', 'Waiting…') : rd.t < r.ts ? T('<b style="color:#8fd0ff">P 波</b>到了！', 'The <b style="color:#8fd0ff">P wave</b> is here!') : T('<b style="color:#ff8f86">S 波</b>也到了！', 'The <b style="color:#ff8f86">S wave</b> is here too!');
      else if (p.p === null) line = T('👆 點 <b style="color:#8fd0ff">P 波</b>開始的地方', '👆 Tap where the <b style="color:#8fd0ff">P wave</b> starts');
      else if (p.s === null) line = T('👆 點 <b style="color:#ff8f86">S 波</b>開始的地方', '👆 Tap where the <b style="color:#ff8f86">S wave</b> starts');
      else line = T(`✓ 晚 ${f1(p.s - p.p)} 秒 × 8 ＝ <b>${Math.round((p.s - p.p) * M.KM_PER_SECOND)} 公里</b>`, `✓ ${f1(p.s - p.p)} s × 8 = <b>${Math.round((p.s - p.p) * M.KM_PER_SECOND)} km</b>`);
      if (el.innerHTML !== line) el.innerHTML = line;
    });
    canvas?.setAttribute('aria-label', rd.stage === 'solved' ? T('島的地圖：三個圈圈交會在震央。', 'Island map: the three circles meet at the epicenter.') : T('島的地圖，有 A、B、C 三個測站。', 'Island map with stations A, B and C.'));
  }
  function setTab(next) {
    if (tab === next) return;
    if (g.stage === 'play') resetLevel();
    tab = next; stopRoar(); $('#float').replaceChildren(); parts.length = 0;
    document.querySelectorAll('[role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === tab)));
    resize(); renderPanel(); updateNote();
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
          <p class="eyebrow">🎧 ${C.podcast.ep} · ${T('地底偵探隊', 'Underground detectives')}</p>
          <h1>${T('地震偵探：找出<em>震央</em>', 'Earthquake detective: find the <em>epicenter</em>')}</h1>
          <p class="sub">${T('S 波正往城市跑！用 P 波和 S 波差的秒數畫圈圈，趕在大搖晃之前找出震央、發出警報。', 'The S wave is racing toward the city! Use the gap between the P and S waves to draw circles, find the epicenter and send the alert before the big shaking arrives.')}</p>
        </section>
        <div class="tabs" role="tablist" aria-label="${T('兩個玩法', 'Two activities')}">
          <button type="button" role="tab" data-tab="warn" aria-selected="${tab === 'warn'}"><span class="n">1</span><span class="t">🚨 ${T('地震預警', 'Quake alert')}<small>${T('趕在 S 波前面發警報', 'Beat the S wave')}</small></span></button>
          <button type="button" role="tab" data-tab="read" aria-selected="${tab === 'read'}"><span class="n">2</span><span class="t">🔍 ${T('讀地震儀', 'Read the seismograph')}<small>${T('找出 P 波和 S 波', 'Find the P and S waves')}</small></span></button>
        </div>
        <div class="lab">
          <section class="stage" aria-label="${T('地圖', 'Map')}">
            <canvas id="scene" role="img" tabindex="0"></canvas>
            ${[0, 1, 2, 3].map((i) => `<button type="button" class="ring-handle" id="h-${i}" style="--c:${COLORS[i]}" aria-hidden="true" tabindex="-1" hidden>↔</button>`).join('')}
            <button type="button" class="ring-handle zone" id="zoneh" aria-hidden="true" tabindex="-1" hidden>📢</button>
            <button type="button" class="salarm" id="salarm" hidden>🚨 ${T('發警報', 'Alert')}</button>
            <div id="float" aria-hidden="true"></div>
            <div class="stage-tools"><button type="button" class="round" id="sound" aria-pressed="${audio.on}" aria-label="${T('聲音開關', 'Sound on or off')}">${audio.on ? '🔊' : '🔇'}</button></div>
            <p class="stage-note">${tab === 'warn' && lvNow().map === 'taiwan' ? T('示意圖，海岸大幅簡化', 'Illustration, coast greatly simplified') : T('虛構的小島，不是真的地震', 'An invented island, not a real earthquake')}</p>
          </section>
          <aside class="panel" id="panel"></aside>
        </div>
        <section class="why">
          <h2>${T('地震偵探的三個祕密', 'Three secrets of the quake detective')}</h2>
          <div class="steps">
            <article><div class="ico">🏃</div><h3>${T('P 波快、S 波慢', 'Fast P, slow S')}</h3><p>${T('地震一發生，兩種波同時出發。P 波每秒大約跑 6 公里，搖得比較小；S 波只有 3.4 公里，卻搖得比較大。所以 P 波一定先到。', 'When an earthquake starts, two kinds of waves set off together. P waves travel about 6 km a second and shake less; S waves only manage 3.4 but shake harder. So the P wave always arrives first.')}</p></article>
            <article><div class="ico">⭕</div><h3>${T('晚幾秒，就知道多遠', 'The delay tells the distance')}</h3><p>${T('S 波每晚 1 秒到，震央大約就遠 8 公里，所以一個測站給你一個圈圈。兩個圈交在兩個點，三個圈只會交在一個點：那就是震央。', 'Each second the S wave is late means about 8 km farther away, so each station gives you a circle. Two circles cross at two points; three circles meet at just one: the epicenter.')}</p></article>
            <article><div class="ico">📢</div><h3>${T('警報跑得比地震快', 'Alerts outrun earthquakes')}</h3><p>${T('地震預警是測站收到地震波後，用電波把警報傳出去。電波比 S 波快很多，遠一點的地方就能提早幾秒知道。離震央太近的地方叫「盲區」，警報常常來不及。', 'Earthquake early warning sends an alert by radio as soon as the stations feel the quake. Radio is far faster than the S wave, so places farther away get a few seconds’ notice. Places very close to the epicenter are the “blind zone”, where alerts often come too late.')}</p></article>
          </div>
          <p class="more">${T('收到地震警報的時候：<b>趴下、掩護、穩住</b>，離開窗戶和會掉下來的東西。警報不能預測地震，只能在地震開始以後，搶先幾秒告訴你。', 'When you get an earthquake alert: <b>drop, cover and hold on</b>, away from windows and things that could fall. Alerts cannot predict earthquakes; they can only warn you a few seconds after one has started.')}</p>
        </section>
        <section class="listen">
          <img src="logo.png" alt="" width="132" height="53">
          <div><h2>🎧 ${C.podcast.ep}｜${L(C.podcast.title)}</h2>
            <p>${T('這個實驗遊戲來自《科學好好聽》這一集：P 波和 S 波怎麼幫科學家找到地震。', 'This experiment game goes with this episode of Science Good Listen: how P and S waves help scientists find earthquakes.')}</p>
            <div class="links"><a class="link-btn" href="${C.podcast.url}">${T('到宇宙島的火山島聽故事', 'Listen on Volcano Island')}</a><a class="link-btn alt" href="../plates/">${T('再玩：推一推板塊', 'Next: push the plates')}</a></div></div>
        </section>
        <details class="grown" id="grown"><summary>${T('給大人：這個實驗遊戲怎麼簡化、資料哪裡來', 'For grown-ups: how this game simplifies things, and sources')}</summary>
          <p>${L(C.limit)}</p><pre>${L(C.formula)}</pre>
          <ul>${C.sources.map((s) => `<li><a href="${s[0]}" target="_blank" rel="noopener">${lang ? s[2] : s[1]}</a></li>`).join('')}</ul>
        </details>
      </main>
      <footer><a href="../catalog/">${T('全部實驗遊戲', 'All experiment games')}</a> · ${T('科學好好聽實驗遊戲', 'Science Good Listen experiment games')}</footer>`;
    if (open) $('#grown').open = true;
    canvas = $('#scene'); ctx = canvas.getContext('2d'); warnKey = '';
    $('#zh').onclick = () => { if (lang) { lang = 0; render(); } };
    $('#en').onclick = () => { if (!lang) { lang = 1; render(); } };
    document.querySelectorAll('[role=tab]').forEach((b) => { b.onclick = () => setTab(b.dataset.tab); });
    $('#sound').onclick = () => { if (audio.on) stopRoar(); audio.on = !audio.on; $('#sound').textContent = audio.on ? '🔊' : '🔇'; $('#sound').setAttribute('aria-pressed', audio.on); if (audio.on) pop(600, 0.1); };
    $('#salarm').onclick = alarm;
    const toWorld = (e) => { const r = canvas.getBoundingClientRect(); return [wx(e.clientX - r.left), wy(e.clientY - r.top)]; };
    canvas.onpointerdown = (e) => {
      if (tab === 'warn') {
        if (g.stage === 'ready') { startPlay(); return; }
        if (g.stage === 'play' && !g.demo) setMarker(...toWorld(e));
      } else if (rd.stage === 'idle') rdListen();
      else if (rd.stage === 'find') rdFind(...toWorld(e));
    };
    // 拉圈圈：把手離測站多遠，圈圈就多大
    for (let i = 0; i < 4; i++) {
      const el = $(`#h-${i}`); let on = false;
      el.onpointerdown = (ev) => { ac(); on = true; el.setPointerCapture(ev.pointerId); ev.preventDefault(); ev.stopPropagation(); };
      el.onpointermove = (ev) => { if (!on) return; const s = lvNow().stations[i]; if (!s) return; const [x, y] = toWorld(ev); setRadius(i, Math.hypot(x - s.x, y - s.y)); };
      el.onpointerup = el.onpointercancel = () => { on = false; };
    }
    const zh = $('#zoneh'); let zon = false;
    zh.onpointerdown = (ev) => { ac(); zon = true; zh.setPointerCapture(ev.pointerId); ev.preventDefault(); ev.stopPropagation(); };
    zh.onpointermove = (ev) => { if (!zon || !g.marker) return; const [x, y] = toWorld(ev); setZone(Math.hypot(x - g.marker.x, y - g.marker.y)); };
    zh.onpointerup = zh.onpointercancel = () => { zon = false; };
    // 鍵盤：地圖上用方向鍵移動 📍、Enter 確定；第 4 關用 + − 調警報範圍
    canvas.onkeydown = (e) => {
      const step = (e.shiftKey ? 5 : 1) * (tab === 'warn' ? sc() : 1);
      const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (tab === 'warn') {
        if (g.stage === 'ready' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); startPlay(); return; }
        if (g.stage !== 'play' || g.demo) return;
        if (mv) { e.preventDefault(); const m = g.marker || { x: (view.x0 + view.x1) / 2, y: (view.y0 + view.y1) / 2 }; setMarker(m.x + mv[0] * step, m.y + mv[1] * step); }
        else if (e.key === '+' || e.key === '=') { e.preventDefault(); setZone(g.zoneR + 10); }
        else if (e.key === '-') { e.preventDefault(); setZone(g.zoneR - 10); }
        else if (e.key === 'Enter') { e.preventDefault(); alarm(); }
      } else {
        if (rd.stage === 'idle' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); rdListen(); return; }
        if (rd.stage !== 'find') return;
        if (mv) { e.preventDefault(); const m = rd.marker || { x: 50, y: 50 }; rd.marker = { x: clamp(m.x + mv[0] * step, 0, 100), y: clamp(m.y + mv[1] * step, 0, 100) }; }
        else if (e.key === 'Enter' && rd.marker) { e.preventDefault(); rdFind(rd.marker.x, rd.marker.y); }
      }
    };
    new ResizeObserver(resize).observe(canvas);
    resize(); renderPanel();
  }

  function frame(now) {
    requestAnimationFrame(frame);   // 先排好下一格：這一格出錯也不會讓整個遊戲停住
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
    if (ctx && cw > 1) {
      const target = VIEWS[mapName()], k = reduce ? 1 : 1 - Math.exp(-dt * 6);
      for (const key of ['x0', 'x1', 'y0', 'y1']) view[key] += (target[key] - view[key]) * k;
      fit(); shake = Math.max(0, shake - dt);
      world();
      if (tab === 'warn') { stepWarn(dt); drawWarn(); drawStripsWarn(); placeHandles(); }
      else { stepRead(dt); drawRead(); drawStripsRead(); placeHandles(); if (rd.stage === 'listen' || rd.stage === 'pick') updateRead(); }
      screen();
    }
  }
  if (cleared().length) g.lv = unlockedLevel();
  resetLevel();
  rdReset(false);
  render();
  requestAnimationFrame(frame);
  if (/[?&]debug\b/.test(location.search) || navigator.webdriver) window.__seisloc = { g, rd, M, startPlay, retry, demo, alarm, setRadius, setMarker, setZone, selectLevel, setTab, pickAt, rdFind, rdListen, rdReset, handlePos,
    play(i) { if (i !== undefined) { g.lv = i; } resetLevel(); resize(); updateNote(); startPlay(true); },
    fast(k = 4) { g.speedUp = k; }, get records() { return records; }, get best() { return best; }, get cam() { return cam; }, get view() { return view; }, get lang() { return lang; } };
})();
